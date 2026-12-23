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

  // ../tmp/pf-build-phaser-shim-xfLdHA/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-xfLdHA/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/LabScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var LabAudio = class {
    scene;
    bgm = null;
    muted = false;
    unlocked = false;
    // Subtle procedural electric hum while circuit is actively running
    humOsc = null;
    humGain = null;
    constructor(scene, initialMuted = false) {
      this.scene = scene;
      this.muted = initialMuted;
    }
    unlockAndStartBgm() {
      if (this.unlocked) {
        if (this.bgm && !this.bgm.isPlaying && !this.muted) {
          this.bgm.play();
        }
        return;
      }
      this.unlocked = true;
      const mgr = this.scene.sound;
      if (mgr?.context && mgr.context.state === "suspended") {
        mgr.context.resume().catch(() => {
        });
      }
      if (this.scene.cache.audio.exists("lab_bgm")) {
        this.bgm = this.scene.sound.add("lab_bgm", {
          loop: true,
          volume: this.muted ? 0 : 0.28
        });
        if (!this.muted) {
          this.bgm.play();
        }
      }
      this.initHumOscillator();
    }
    initHumOscillator() {
      if (this.humOsc) return;
      const mgr = this.scene.sound;
      const ctx = mgr?.context;
      if (!ctx) return;
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.value = 110;
        gain.gain.value = 0;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        this.humOsc = osc;
        this.humGain = gain;
      } catch {
      }
    }
    setElectricHum(active, voltage, tempRatio) {
      if (!this.humOsc || !this.humGain) return;
      const mgr = this.scene.sound;
      const ctx = mgr?.context;
      if (!ctx) return;
      const now = ctx.currentTime;
      if (!active || this.muted || !this.unlocked) {
        this.humGain.gain.setTargetAtTime(0, now, 0.08);
        return;
      }
      const freq = 95 + Math.max(0, voltage) * 28 + tempRatio * 35;
      const vol = 0.025 + Math.min(0.035, Math.max(0, voltage) * 8e-3);
      this.humOsc.frequency.setTargetAtTime(freq, now, 0.08);
      this.humGain.gain.setTargetAtTime(vol, now, 0.08);
    }
    play(key, volume = 0.55) {
      if (this.muted || !this.unlocked) return;
      if (this.scene.cache.audio.exists(key)) {
        this.scene.sound.play(key, { volume });
      }
    }
    isMuted() {
      return this.muted;
    }
    setMuted(muted) {
      this.muted = muted;
      if (this.bgm && "setVolume" in this.bgm) {
        this.bgm.setVolume(muted ? 0 : 0.28);
        if (!muted && this.unlocked && !this.bgm.isPlaying) {
          this.bgm.play();
        }
      }
      if (muted) {
        this.setElectricHum(false, 0, 0);
      }
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    destroy() {
      if (this.bgm) {
        this.bgm.stop();
        this.bgm.destroy();
        this.bgm = null;
      }
      if (this.humOsc) {
        try {
          this.humOsc.stop();
          this.humOsc.disconnect();
        } catch {
        }
        this.humOsc = null;
      }
      if (this.humGain) {
        try {
          this.humGain.disconnect();
        } catch {
        }
        this.humGain = null;
      }
    }
  };

  // src/data/chemistry.ts
  var OVERCLOCK_MULTIPLIER = 1.25;
  var AMBIENT_TEMP_C = 24;
  var OVERHEAT_WARN_C = 64;
  var OVERHEAT_TRIP_C = 100;
  var METALS = {
    Mg: {
      id: "Mg",
      name: "Magnesium",
      ionFormula: "Mg\xB2\u207A",
      solutionFormula: "MgSO\u2084(aq)",
      e0: -2.37,
      stripColor: 14410988,
      stripHighlight: 16317180,
      stripDark: 9347250,
      solutionColor: 10090212,
      solutionAlpha: 0.28,
      ionColor: 14874869,
      oxidationHalf: "Mg(s) \u2192 Mg\xB2\u207A(aq) + 2e\u207B",
      reductionHalf: "Mg\xB2\u207A(aq) + 2e\u207B \u2192 Mg(s)",
      fieldNote: "Highly reactive alkaline-earth anode. Strongly negative E\xB0 produces huge cell voltages when paired with noble cathodes."
    },
    Zn: {
      id: "Zn",
      name: "Zinc",
      ionFormula: "Zn\xB2\u207A",
      solutionFormula: "ZnSO\u2084(aq)",
      e0: -0.76,
      stripColor: 10466248,
      stripHighlight: 14279404,
      stripDark: 6454680,
      solutionColor: 8246268,
      solutionAlpha: 0.3,
      ionColor: 12248829,
      oxidationHalf: "Zn(s) \u2192 Zn\xB2\u207A(aq) + 2e\u207B",
      reductionHalf: "Zn\xB2\u207A(aq) + 2e\u207B \u2192 Zn(s)",
      fieldNote: "Reliable field-standard anode. Forms the classic 1.10 V Daniell cell when paired with a Copper cathode."
    },
    Fe: {
      id: "Fe",
      name: "Iron",
      ionFormula: "Fe\xB2\u207A",
      solutionFormula: "FeSO\u2084(aq)",
      e0: -0.44,
      stripColor: 7041664,
      stripHighlight: 10265519,
      stripDark: 3621201,
      solutionColor: 4906624,
      solutionAlpha: 0.32,
      ionColor: 8843180,
      oxidationHalf: "Fe(s) \u2192 Fe\xB2\u207A(aq) + 2e\u207B",
      reductionHalf: "Fe\xB2\u207A(aq) + 2e\u207B \u2192 Fe(s)",
      fieldNote: "Pale sea-green Fe\xB2\u207A solution. Bridges mid-range potentials between Zinc and Copper in portable field rigs."
    },
    Cu: {
      id: "Cu",
      name: "Copper",
      ionFormula: "Cu\xB2\u207A",
      solutionFormula: "CuSO\u2084(aq)",
      e0: 0.34,
      stripColor: 14251842,
      stripHighlight: 16628340,
      stripDark: 10105874,
      solutionColor: 165063,
      solutionAlpha: 0.46,
      ionColor: 3718648,
      oxidationHalf: "Cu(s) \u2192 Cu\xB2\u207A(aq) + 2e\u207B",
      reductionHalf: "Cu\xB2\u207A(aq) + 2e\u207B \u2192 Cu(s)",
      fieldNote: "Distinctive azure CuSO\u2084 electrolyte. Plates bright metallic copper onto the cathode strip as Cu\xB2\u207A ions are reduced."
    },
    Ag: {
      id: "Ag",
      name: "Silver",
      ionFormula: "Ag\u207A",
      solutionFormula: "AgNO\u2083(aq)",
      e0: 0.8,
      stripColor: 15067115,
      stripHighlight: 16777215,
      stripDark: 10265519,
      solutionColor: 12891645,
      solutionAlpha: 0.25,
      ionColor: 15857145,
      oxidationHalf: "Ag(s) \u2192 Ag\u207A(aq) + e\u207B",
      reductionHalf: "Ag\u207A(aq) + e\u207B \u2192 Ag(s)",
      fieldNote: "Highest reduction potential in the kit (+0.80 V). Ideal cathode for high-voltage deep-field stations."
    }
  };
  var METAL_ORDER = ["Mg", "Zn", "Fe", "Cu", "Ag"];
  var OUTPOST_LEVELS = [
    {
      id: 1,
      code: "STN-01",
      name: "Weather Beacon",
      equipmentLabel: "METEOROLOGICAL BEACON",
      targetVoltage: 1.1,
      tolerance: 0.02,
      loadDuration: 6.5,
      heatRate: 5.5,
      requiresOverclock: false,
      description: "Wire a classic Daniell galvanic cell to energize the ridge weather beacon.",
      hint: "Need +1.10 V: pair Zn (\u22120.76 V) at Anode with Cu (+0.34 V) at Cathode."
    },
    {
      id: 2,
      code: "STN-02",
      name: "Radio Relay",
      equipmentLabel: "VHF TELEMETRY RELAY",
      targetVoltage: 1.56,
      tolerance: 0.02,
      loadDuration: 7.5,
      heatRate: 8.5,
      requiresOverclock: false,
      description: "Boost cell potential to bring the valley radio repeater online. Tap the cooling fan if heat rises.",
      hint: "Need +1.56 V: +0.80 \u2212 (\u22120.76) = +1.56 V (Zn Anode, Ag Cathode)."
    },
    {
      id: 3,
      code: "STN-03",
      name: "Seismic Sensor",
      equipmentLabel: "CRUSTAL SEISMOGRAPH",
      targetVoltage: 1.93,
      tolerance: 0.02,
      loadDuration: 8.5,
      heatRate: 10.5,
      requiresOverclock: false,
      description: "Power the fault-line seismograph. Completing this pair finishes all 5 Metal Data Notes!",
      hint: "Need +1.93 V: \u22120.44 \u2212 (\u22122.37) = +1.93 V (Mg Anode, Fe Cathode)."
    },
    {
      id: 4,
      code: "STN-04",
      name: "Ice Core Drill",
      equipmentLabel: "GLACIAL CORE MOTOR",
      targetVoltage: 2.71,
      tolerance: 0.02,
      loadDuration: 9.5,
      heatRate: 13,
      requiresOverclock: false,
      description: "Heavy inductive load! Keep the cooling fan spinning to maintain steady ion migration.",
      hint: "Need +2.71 V: +0.34 \u2212 (\u22122.37) = +2.71 V (Mg Anode, Cu Cathode)."
    },
    {
      id: 5,
      code: "STN-05",
      name: "Deep-Sea Sonar",
      equipmentLabel: "ABYSSAL SONAR ARRAY",
      targetVoltage: 3.17,
      tolerance: 0.02,
      loadDuration: 10,
      heatRate: 15,
      requiresOverclock: false,
      description: "Maximum standard single-cell potential required for the abyssal sonar buoy.",
      hint: "Need +3.17 V: +0.80 \u2212 (\u22122.37) = +3.17 V (Mg Anode, Ag Cathode)."
    },
    {
      id: 6,
      code: "STN-06",
      name: "Aurora Core Array",
      equipmentLabel: "OVERCLOCKED POLAR ARRAY",
      targetVoltage: 3.96,
      tolerance: 0.03,
      loadDuration: 11,
      heatRate: 19.5,
      requiresOverclock: true,
      description: "Exceeds standard single-cell limits! Engage the unlocked OVERCLOCK \xD71.25 circuit and manage thermal surge.",
      hint: "Need +3.96 V: Mg Anode + Ag Cathode (3.17 V) with OVERCLOCK \xD71.25 enabled!"
    }
  ];
  function formatVoltage(v) {
    const rounded = Math.round(v * 100) / 100;
    const sign = rounded > 0 ? "+" : rounded < 0 ? "\u2212" : "";
    return `${sign}${Math.abs(rounded).toFixed(2)} V`;
  }
  function computeRawVoltage(anode, cathode) {
    const eCell = METALS[cathode].e0 - METALS[anode].e0;
    return Math.round(eCell * 100) / 100;
  }
  function computeEffectiveVoltage(anode, cathode, overclocked) {
    const raw = computeRawVoltage(anode, cathode);
    const mult = overclocked && raw > 0 ? OVERCLOCK_MULTIPLIER : 1;
    return Math.round(raw * mult * 100) / 100;
  }
  function evaluateCircuit(anode, cathode, saltBridgeConnected, overclocked, level) {
    if (!anode || !cathode) {
      return {
        status: "incomplete",
        voltage: null,
        reason: "Place metal strips in both Anode (\u2212) and Cathode (+) beakers."
      };
    }
    const voltage = computeEffectiveVoltage(anode, cathode, overclocked);
    if (!saltBridgeConnected) {
      return {
        status: "incomplete",
        voltage,
        reason: "Connect the KNO\u2083 Salt Bridge to close the ion circuit."
      };
    }
    if (voltage <= 0) {
      return {
        status: "locked_reverse",
        voltage,
        reason: anode === cathode ? "CIRCUIT LOCKED: Identical electrodes produce 0.00 V. Swap one electrode!" : `CIRCUIT LOCKED: E\xB0cell = ${formatVoltage(voltage)} \u2264 0. Cathode E\xB0 must exceed Anode E\xB0!`
      };
    }
    if (Math.abs(voltage - level.targetVoltage) > level.tolerance) {
      const dir = voltage < level.targetVoltage ? "UNDER-VOLTAGE" : "OVER-VOLTAGE";
      return {
        status: "locked_mismatch",
        voltage,
        reason: `CIRCUIT LOCKED (${dir}): ${formatVoltage(voltage)} \u2260 ${formatVoltage(level.targetVoltage)}. Swap an electrode!`
      };
    }
    return {
      status: "running",
      voltage,
      reason: `CIRCUIT ACTIVE: ${formatVoltage(voltage)} powering ${level.name}!`
    };
  }

  // src/journal.ts
  var FieldJournalUI = class {
    overlay;
    body;
    progressEl;
    closeBtn;
    openState = false;
    onCloseCb;
    constructor(onClose) {
      this.overlay = document.getElementById("journal-overlay");
      this.body = document.getElementById("journal-body");
      this.progressEl = document.getElementById("journal-progress");
      this.closeBtn = document.getElementById("journal-close-btn");
      this.onCloseCb = onClose;
      this.closeBtn?.addEventListener("click", () => this.close());
      this.overlay?.addEventListener("click", (ev) => {
        if (ev.target === this.overlay) {
          this.close();
        }
      });
    }
    isOpen() {
      return this.openState;
    }
    open(unlockedNotes, overclockUnlocked) {
      this.render(unlockedNotes, overclockUnlocked);
      this.openState = true;
      this.overlay?.classList.add("open");
      this.overlay?.setAttribute("aria-hidden", "false");
    }
    close() {
      if (!this.openState) return;
      this.openState = false;
      this.overlay?.classList.remove("open");
      this.overlay?.setAttribute("aria-hidden", "true");
      this.onCloseCb?.();
    }
    toggle(unlockedNotes, overclockUnlocked) {
      if (this.openState) {
        this.close();
      } else {
        this.open(unlockedNotes, overclockUnlocked);
      }
    }
    render(unlockedNotes, overclockUnlocked) {
      if (!this.body || !this.progressEl) return;
      const unlockedSet = new Set(unlockedNotes);
      this.progressEl.textContent = `DATA NOTES: ${unlockedSet.size} / ${METAL_ORDER.length} COLLECTED`;
      const ocClass = overclockUnlocked ? "unlocked" : "locked";
      const ocText = overclockUnlocked ? "OVERCLOCK CIRCUIT (\xD71.25): UNLOCKED" : `OVERCLOCK CIRCUIT: COLLECT ${METAL_ORDER.length - unlockedSet.size} MORE NOTE${METAL_ORDER.length - unlockedSet.size === 1 ? "" : "S"}`;
      const cardsHtml = METAL_ORDER.map((id) => {
        const m = METALS[id];
        const unlocked = unlockedSet.has(id);
        if (!unlocked) {
          return `
          <div class="note-card locked">
            <div class="note-card-top">
              <span class="note-metal">${m.id} \u2014 ${m.name}</span>
              <span class="note-e0">E\xB0 = ${formatVoltage(m.e0)}</span>
            </div>
            <div class="note-rxn">Electrolyte: ${m.solutionFormula}</div>
            <div class="note-desc">Power an off-grid outpost using ${m.name} to unlock full half-reaction field data.</div>
          </div>
        `;
        }
        return `
        <div class="note-card">
          <div class="note-card-top">
            <span class="note-metal">${m.id} / ${m.ionFormula} \u2014 ${m.name}</span>
            <span class="note-e0">E\xB0 = ${formatVoltage(m.e0)}</span>
          </div>
          <div class="note-rxn">Oxidation (Anode \u2212): ${m.oxidationHalf}<br>Reduction (Cathode +): ${m.reductionHalf}</div>
          <div class="note-desc">${m.fieldNote}</div>
        </div>
      `;
      }).join("");
      this.body.innerHTML = `
      <div class="journal-formula-bar">
        <div class="journal-formula-eq">E\xB0cell = E\xB0cathode \u2212 E\xB0anode &nbsp;(Spontaneous when E\xB0cell &gt; 0)</div>
        <div class="journal-oc-badge ${ocClass}">${ocText}</div>
      </div>
      ${cardsHtml}
    `;
    }
  };

  // src/platform.ts
  var SAVE_KEY = "voltaic_circuit_lab_v1";
  var memoryFallback = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedNotes: [],
    completedLevels: [],
    overclockUnlocked: false,
    muted: false,
    bestScore: 0,
    currentLevelIndex: 0
  };
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return {
        ...DEFAULT_SAVE,
        unlockedNotes: [],
        completedLevels: []
      };
    }
    const obj = raw;
    const validMetals = new Set(METAL_ORDER);
    const unlockedNotes = Array.isArray(obj.unlockedNotes) ? obj.unlockedNotes.filter((m) => typeof m === "string" && validMetals.has(m)) : [];
    const completedLevels = Array.isArray(obj.completedLevels) ? obj.completedLevels.filter(
      (id) => typeof id === "number" && Number.isFinite(id) && id >= 1 && id <= OUTPOST_LEVELS.length
    ) : [];
    const currentLevelIndex = typeof obj.currentLevelIndex === "number" && Number.isFinite(obj.currentLevelIndex) ? Math.max(0, Math.min(OUTPOST_LEVELS.length - 1, Math.floor(obj.currentLevelIndex))) : 0;
    const bestScore = typeof obj.bestScore === "number" && Number.isFinite(obj.bestScore) && obj.bestScore >= 0 ? Math.floor(obj.bestScore) : 0;
    const overclockUnlocked = Boolean(obj.overclockUnlocked) || unlockedNotes.length >= METAL_ORDER.length;
    return {
      schemaVersion: 1,
      unlockedNotes: Array.from(new Set(unlockedNotes)),
      completedLevels: Array.from(new Set(completedLevels)),
      overclockUnlocked,
      muted: Boolean(obj.muted),
      bestScore,
      currentLevelIndex
    };
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        const raw = await Promise.race([
          storage.get(SAVE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 1200))
        ]);
        return sanitizeSave(raw);
      } catch {
        return sanitizeSave(null);
      }
    }
    try {
      const rawStr = window.localStorage.getItem(SAVE_KEY);
      if (rawStr) {
        return sanitizeSave(JSON.parse(rawStr));
      }
    } catch {
    }
    return sanitizeSave(memoryFallback.get(SAVE_KEY) ?? null);
  }
  async function writeSaveData(data) {
    const clean = sanitizeSave(data);
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        await storage.set(SAVE_KEY, clean);
        return;
      } catch {
      }
    }
    memoryFallback.set(SAVE_KEY, clean);
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(clean));
    } catch {
    }
  }
  function registerAutoSave(getData) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({
          [SAVE_KEY]: sanitizeSave(getData())
        }),
        { intervalMs: 1e4 }
      );
    }
    return () => {
    };
  }

  // src/scenes/LabScene.ts
  var LabScene = class extends import_phaser.default.Scene {
    // Persistent save & progression
    saveData = { ...DEFAULT_SAVE, unlockedNotes: [], completedLevels: [] };
    unsubscribeAutoSave = null;
    audio;
    journal;
    // Game screen & circuit state
    screen = "title";
    levelIndex = 0;
    score = 0;
    anode = null;
    cathode = null;
    saltBridgeConnected = false;
    overclockActive = false;
    selectedMetal = null;
    status = "incomplete";
    statusReason = "Place metal strips in both Anode (\u2212) and Cathode (+) beakers.";
    measuredVoltage = null;
    // Live simulation state
    chargeProgress = 0;
    // 0..1
    temperature = AMBIENT_TEMP_C;
    fanSpinSpeed = 0.6;
    // rad/sec
    fanBoostTimer = 0;
    anodeHealth = 1;
    // shrinks 1.0 -> 0.56 during oxidation
    cathodePlating = 0;
    // thickens 0.0 -> 1.0 during reduction
    lockFlashTimer = 0;
    simTime = 0;
    paused = false;
    hintVisible = false;
    lastNewlyUnlockedNotes = [];
    justUnlockedOverclock = false;
    // Particles
    electrons = [];
    ions = [];
    bridgeIons = [];
    windStreaks = [];
    sparkles = [];
    // Dragging state
    draggingMetal = null;
    dragGhost;
    dragGhostGfx;
    dragGhostText;
    // Layout cache
    layoutInfo;
    // Visual Display Objects
    bgImage;
    workbenchGfx;
    wireGfx;
    liquidGfx;
    stripGfx;
    particleGfx;
    leftBeakerSprite;
    rightBeakerSprite;
    saltBridgeSprite;
    bulbGlowGfx;
    bulbSprite;
    fanSprite;
    // Interactive hit zones
    leftBeakerZone;
    rightBeakerZone;
    saltBridgeZone;
    fanZone;
    ocZone;
    // Dynamic Labels & Meters
    topBarGfx;
    stationTitleText;
    targetVoltText;
    progressText;
    statusBannerGfx;
    statusBannerText;
    // Top HUD buttons
    notesBtn;
    notesBtnLabel;
    hintBtn;
    audioBtn;
    audioBtnLabel;
    resetBtn;
    // Voltmeter readout
    voltmeterGfx;
    voltMainText;
    voltFormulaText;
    voltStatusText;
    // Beaker labels
    leftSlotTitle;
    leftSlotSub;
    rightSlotTitle;
    rightSlotSub;
    bridgePromptText;
    // Outpost bulb & Charge bar
    bulbLabelText;
    chargeBarGfx;
    chargePctText;
    // Cooling fan & Thermal gauge
    fanLabelText;
    thermalGfx;
    thermalText;
    flowRateText;
    // Overclock panel
    ocGfx;
    ocTitleText;
    ocStateText;
    // Electrode tray
    trayGfx;
    trayCards = [];
    // Title Overlay (in-canvas over live workbench)
    titleOverlay;
    titleBg;
    titleHeader;
    titleSub;
    titleDesc;
    startBtn;
    startBtnBg;
    startBtnText;
    // Victory / Outpost Powered Overlay
    victoryOverlay;
    victoryBg;
    victoryTitle;
    victorySub;
    victoryNotesText;
    victoryBtn;
    victoryBtnBg;
    victoryBtnText;
    // Resize handler ref for cleanup
    boundResizeHandler;
    gamepadPollCooldown = 0;
    constructor() {
      super("LabScene");
    }
    init() {
      this.screen = "title";
      this.levelIndex = 0;
      this.score = 0;
      this.anode = null;
      this.cathode = null;
      this.saltBridgeConnected = false;
      this.overclockActive = false;
      this.selectedMetal = null;
      this.status = "incomplete";
      this.chargeProgress = 0;
      this.temperature = AMBIENT_TEMP_C;
      this.fanSpinSpeed = 0.6;
      this.fanBoostTimer = 0;
      this.anodeHealth = 1;
      this.cathodePlating = 0;
      this.lockFlashTimer = 0;
      this.simTime = 0;
      this.paused = false;
      this.hintVisible = false;
      this.draggingMetal = null;
      this.trayCards = [];
    }
    preload() {
      this.load.image("lab_workbench", "assets/backgrounds/lab_workbench.png");
      this.load.image("beaker", "assets/sprites/beaker.png");
      this.load.image("salt_bridge", "assets/sprites/salt_bridge.png");
      this.load.image("cooling_fan", "assets/sprites/cooling_fan.png");
      this.load.image("outpost_bulb", "assets/sprites/outpost_bulb.png");
      this.load.audio("lab_bgm", "assets/audio/lab_bgm.mp3");
      this.load.audio("beaker_clink", "assets/audio/beaker_clink.wav");
      this.load.audio("wire_snap", "assets/audio/wire_snap.wav");
      this.load.audio("fan_whirr", "assets/audio/fan_whirr.wav");
      this.load.audio("success_chime", "assets/audio/success_chime.wav");
      this.load.audio("lock_buzz", "assets/audio/lock_buzz.wav");
      this.load.audio("overclock_on", "assets/audio/overclock_on.wav");
      this.load.audio("ui_click", "assets/audio/ui_click.wav");
    }
    create() {
      this.audio = new LabAudio(this, false);
      this.journal = new FieldJournalUI(() => {
        this.audio.play("ui_click", 0.45);
      });
      this.initParticles();
      this.buildDisplayObjects();
      this.setupInputs();
      this.boundResizeHandler = (gameSize) => {
        if (!this.scene || !this.scene.isActive()) return;
        this.applyLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.boundResizeHandler);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.boundResizeHandler);
        this.unsubscribeAutoSave?.();
        this.unsubscribeAutoSave = null;
        this.audio?.destroy();
        this.journal?.close();
      });
      this.applyLayout(this.scale.width, this.scale.height);
      this.refreshUI();
      this.registerWindowHandle();
      loadSaveData().then((loaded) => {
        if (!this.scene || !this.scene.isActive()) return;
        this.saveData = loaded;
        this.score = loaded.bestScore;
        this.audio.setMuted(loaded.muted);
        if (this.screen === "title" && loaded.currentLevelIndex > 0) {
          this.levelIndex = Math.min(loaded.currentLevelIndex, OUTPOST_LEVELS.length - 1);
        }
        this.refreshUI();
        this.unsubscribeAutoSave = registerAutoSave(() => this.buildCurrentSaveData());
      });
    }
    initParticles() {
      this.electrons = [];
      for (let i = 0; i < 16; i++) {
        this.electrons.push({ t: i / 16, speed: 0.24 });
      }
      this.ions = [];
      for (let i = 0; i < 24; i++) {
        this.ions.push({
          side: i % 2 === 0 ? "anode" : "cathode",
          x: (Math.random() - 0.5) * 1.4,
          y: Math.random(),
          vx: (Math.random() - 0.5) * 0.25,
          vy: -0.15 - Math.random() * 0.2,
          alpha: 0.5 + Math.random() * 0.5
        });
      }
      this.bridgeIons = [];
      for (let i = 0; i < 10; i++) {
        this.bridgeIons.push({
          kind: i % 2 === 0 ? "cation" : "anion",
          t: i / 10 % 1
        });
      }
      this.windStreaks = [];
      this.sparkles = [];
    }
    buildDisplayObjects() {
      this.bgImage = this.add.image(0, 0, "lab_workbench").setOrigin(0.5, 0.5).setDepth(0);
      this.workbenchGfx = this.add.graphics().setDepth(1);
      this.wireGfx = this.add.graphics().setDepth(3);
      this.liquidGfx = this.add.graphics().setDepth(5);
      this.stripGfx = this.add.graphics().setDepth(6);
      this.leftBeakerSprite = this.add.image(0, 0, "beaker").setOrigin(0.5, 0.65).setAlpha(0.84).setDepth(8);
      this.rightBeakerSprite = this.add.image(0, 0, "beaker").setOrigin(0.5, 0.65).setAlpha(0.84).setDepth(8);
      this.saltBridgeSprite = this.add.image(0, 0, "salt_bridge").setOrigin(0.5, 0.72).setDepth(9);
      this.particleGfx = this.add.graphics().setDepth(11);
      this.bulbGlowGfx = this.add.graphics().setDepth(7);
      this.bulbSprite = this.add.image(0, 0, "outpost_bulb").setOrigin(0.5, 0.72).setDepth(8);
      this.fanSprite = this.add.image(0, 0, "cooling_fan").setOrigin(0.5, 0.5).setDepth(8);
      this.voltmeterGfx = this.add.graphics().setDepth(13);
      this.voltMainText = this.add.text(0, 0, "--- V", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "28px",
        fontStyle: "bold",
        color: "#38bdf8"
      }).setOrigin(0.5, 0.5).setDepth(14);
      this.voltFormulaText = this.add.text(0, 0, "E\xB0cell = E\xB0cath \u2212 E\xB0an", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "11px",
        color: "#94a3b8"
      }).setOrigin(0.5, 0.5).setDepth(14);
      this.voltStatusText = this.add.text(0, 0, "STANDBY", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#f59e0b"
      }).setOrigin(0.5, 0.5).setDepth(14);
      this.leftSlotTitle = this.add.text(0, 0, "ANODE (\u2212) OXIDATION", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "14px",
        fontStyle: "bold",
        color: "#7dd3fc",
        stroke: "#07111b",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5).setDepth(12);
      this.leftSlotSub = this.add.text(0, 0, "Drop or Tap Strip", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "11px",
        color: "#cbd5e1",
        stroke: "#07111b",
        strokeThickness: 2
      }).setOrigin(0.5, 0.5).setDepth(12);
      this.rightSlotTitle = this.add.text(0, 0, "CATHODE (+) REDUCTION", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "14px",
        fontStyle: "bold",
        color: "#fbbf24",
        stroke: "#07111b",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5).setDepth(12);
      this.rightSlotSub = this.add.text(0, 0, "Drop or Tap Strip", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "11px",
        color: "#cbd5e1",
        stroke: "#07111b",
        strokeThickness: 2
      }).setOrigin(0.5, 0.5).setDepth(12);
      this.bridgePromptText = this.add.text(0, 0, "TAP TO CONNECT SALT BRIDGE", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "11px",
        fontStyle: "bold",
        color: "#7dd3fc",
        backgroundColor: "#0b1c2cee",
        padding: { x: 6, y: 3 }
      }).setOrigin(0.5, 0.5).setDepth(13);
      this.bulbLabelText = this.add.text(0, 0, "OUTPOST LOAD", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#fde68a",
        stroke: "#07111b",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5).setDepth(12);
      this.chargeBarGfx = this.add.graphics().setDepth(12);
      this.chargePctText = this.add.text(0, 0, "CHARGE 0%", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "11px",
        color: "#e2e8f0"
      }).setOrigin(0.5, 0.5).setDepth(13);
      this.fanLabelText = this.add.text(0, 0, "COOLING FAN (TAP)", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#7dd3fc",
        stroke: "#07111b",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5).setDepth(12);
      this.thermalGfx = this.add.graphics().setDepth(12);
      this.thermalText = this.add.text(0, 0, "24\xB0C", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "12px",
        color: "#34d399"
      }).setOrigin(0.5, 0.5).setDepth(13);
      this.flowRateText = this.add.text(0, 0, "ION FLOW 100%", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "11px",
        fontStyle: "bold",
        color: "#a5f3fc"
      }).setOrigin(0.5, 0.5).setDepth(13);
      this.ocGfx = this.add.graphics().setDepth(10);
      this.ocTitleText = this.add.text(0, 0, "OVERCLOCK \xD71.25", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#94a3b8"
      }).setOrigin(0.5, 0.5).setDepth(12);
      this.ocStateText = this.add.text(0, 0, "LOCKED (0/5 NOTES)", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "10px",
        color: "#64748b"
      }).setOrigin(0.5, 0.5).setDepth(12);
      this.topBarGfx = this.add.graphics().setDepth(20);
      this.stationTitleText = this.add.text(0, 0, "STN-01: WEATHER BEACON", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "18px",
        fontStyle: "bold",
        color: "#e0f2fe"
      }).setOrigin(0, 0.5).setDepth(22);
      this.targetVoltText = this.add.text(0, 0, "TARGET: +1.10 V", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "16px",
        fontStyle: "bold",
        color: "#fbbf24"
      }).setOrigin(0.5, 0.5).setDepth(22);
      this.progressText = this.add.text(0, 0, "OUTPOST 1/6", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "12px",
        color: "#7dd3fc"
      }).setOrigin(0, 0.5).setDepth(22);
      const notesBtnBuilt = this.createHudButton("NOTES 0/5", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("ui_click", 0.45);
        this.journal.toggle(this.saveData.unlockedNotes, this.saveData.overclockUnlocked);
      });
      this.notesBtn = notesBtnBuilt.container;
      this.notesBtnLabel = notesBtnBuilt.label;
      const hintBtnBuilt = this.createHudButton("HINT", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("ui_click", 0.45);
        this.hintVisible = !this.hintVisible;
        this.refreshUI();
      });
      this.hintBtn = hintBtnBuilt.container;
      const audioBtnBuilt = this.createHudButton("SFX ON", () => {
        this.audio.unlockAndStartBgm();
        const muted = this.audio.toggleMute();
        this.saveData.muted = muted;
        writeSaveData(this.saveData);
        this.refreshUI();
      });
      this.audioBtn = audioBtnBuilt.container;
      this.audioBtnLabel = audioBtnBuilt.label;
      const resetBtnBuilt = this.createHudButton("CLEAR", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("ui_click", 0.45);
        this.clearBench();
      });
      this.resetBtn = resetBtnBuilt.container;
      this.statusBannerGfx = this.add.graphics().setDepth(18);
      this.statusBannerText = this.add.text(0, 0, this.statusReason, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "14px",
        fontStyle: "bold",
        color: "#e0f2fe"
      }).setOrigin(0.5, 0.5).setDepth(19);
      this.trayGfx = this.add.graphics().setDepth(15);
      this.buildElectrodeTray();
      this.leftBeakerZone = this.add.zone(0, 0, 140, 170).setInteractive({ useHandCursor: true }).setDepth(14);
      this.rightBeakerZone = this.add.zone(0, 0, 140, 170).setInteractive({ useHandCursor: true }).setDepth(14);
      this.saltBridgeZone = this.add.zone(0, 0, 150, 110).setInteractive({ useHandCursor: true }).setDepth(14);
      this.fanZone = this.add.zone(0, 0, 120, 120).setInteractive({ useHandCursor: true }).setDepth(14);
      this.ocZone = this.add.zone(0, 0, 140, 80).setInteractive({ useHandCursor: true }).setDepth(14);
      this.dragGhost = this.add.container(0, 0).setDepth(40).setVisible(false);
      this.dragGhostGfx = this.add.graphics();
      this.dragGhostText = this.add.text(0, 0, "", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "14px",
        fontStyle: "bold",
        color: "#0f172a"
      }).setOrigin(0.5, 0.5);
      this.dragGhost.add([this.dragGhostGfx, this.dragGhostText]);
      this.buildTitleOverlay();
      this.buildVictoryOverlay();
    }
    createHudButton(text, onClick) {
      const container = this.add.container(0, 0).setDepth(23);
      const bg = this.add.graphics();
      const label = this.add.text(0, 0, text, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "13px",
        fontStyle: "bold",
        color: "#e0f2fe"
      }).setOrigin(0.5, 0.5);
      container.add([bg, label]);
      container.setSize(88, 34);
      container.setInteractive({ useHandCursor: true });
      container.on("pointerdown", () => {
        if (this.screen === "title") return;
        onClick();
      });
      container.on("pointerover", () => {
        label.setColor("#38bdf8");
      });
      container.on("pointerout", () => {
        label.setColor("#e0f2fe");
      });
      return { container, bg, label };
    }
    buildElectrodeTray() {
      for (const metal of METAL_ORDER) {
        const spec = METALS[metal];
        const container = this.add.container(0, 0).setDepth(17);
        const bg = this.add.graphics();
        const stripGfx = this.add.graphics();
        const symbolText = this.add.text(0, -10, `${spec.id}`, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "18px",
          fontStyle: "bold",
          color: "#f8fafc"
        }).setOrigin(0.5, 0.5);
        const e0Text = this.add.text(0, 12, formatVoltage(spec.e0), {
          fontFamily: '"Space Mono", monospace',
          fontSize: "13px",
          fontStyle: "bold",
          color: spec.e0 >= 0 ? "#fbbf24" : "#7dd3fc"
        }).setOrigin(0.5, 0.5);
        const badgeText = this.add.text(0, 28, spec.ionFormula, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "11px",
          color: "#94a3b8"
        }).setOrigin(0.5, 0.5);
        container.add([bg, stripGfx, symbolText, e0Text, badgeText]);
        const card = {
          metal,
          container,
          bg,
          stripGfx,
          symbolText,
          e0Text,
          badgeText,
          w: 112,
          h: 72
        };
        container.setSize(card.w, card.h);
        container.setInteractive({ useHandCursor: true });
        container.on("pointerdown", (pointer) => {
          if (this.screen !== "playing" || this.status === "powered") return;
          this.audio.unlockAndStartBgm();
          this.audio.play("ui_click", 0.4);
          this.selectedMetal = metal;
          this.draggingMetal = metal;
          this.showDragGhost(metal, pointer.x, pointer.y);
          this.refreshTrayCards();
        });
        this.trayCards.push(card);
      }
    }
    buildTitleOverlay() {
      this.titleOverlay = this.add.container(0, 0).setDepth(50);
      this.titleBg = this.add.graphics();
      this.titleHeader = this.add.text(0, -76, "VOLTAIC CIRCUIT LAB", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "42px",
        fontStyle: "bold",
        color: "#e0f2fe",
        stroke: "#07131e",
        strokeThickness: 6
      }).setOrigin(0.5, 0.5);
      this.titleSub = this.add.text(0, -32, "OFF-GRID ELECTROCHEMISTRY WORKBENCH", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "15px",
        color: "#fbbf24"
      }).setOrigin(0.5, 0.5);
      this.titleDesc = this.add.text(
        0,
        14,
        "Pair metal half-cells (E\xB0cell = E\xB0cathode \u2212 E\xB0anode) & connect the KNO\u2083 salt bridge\nto power remote research outposts. Tap the cooling fan during thermal surges.",
        {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "15px",
          color: "#cbd5e1",
          align: "center",
          lineSpacing: 5
        }
      ).setOrigin(0.5, 0.5);
      this.startBtn = this.add.container(0, 86);
      this.startBtnBg = this.add.graphics();
      this.startBtnText = this.add.text(0, 0, "ENTER LAB", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "20px",
        fontStyle: "bold",
        color: "#07131e"
      }).setOrigin(0.5, 0.5);
      this.startBtn.add([this.startBtnBg, this.startBtnText]);
      this.startBtn.setSize(220, 54);
      this.startBtn.setInteractive({ useHandCursor: true });
      this.startBtn.on("pointerdown", () => this.startGame());
      this.startBtn.on("pointerover", () => this.drawStartButton(true));
      this.startBtn.on("pointerout", () => this.drawStartButton(false));
      this.drawStartButton(false);
      this.titleOverlay.add([this.titleBg, this.titleHeader, this.titleSub, this.titleDesc, this.startBtn]);
    }
    drawStartButton(hover) {
      this.startBtnBg.clear();
      this.startBtnBg.fillStyle(hover ? 8246268 : 3718648, 1);
      this.startBtnBg.fillRoundedRect(-110, -27, 220, 54, 8);
      this.startBtnBg.lineStyle(2, 14742270, 1);
      this.startBtnBg.strokeRoundedRect(-110, -27, 220, 54, 8);
    }
    buildVictoryOverlay() {
      this.victoryOverlay = this.add.container(0, 0).setDepth(45).setVisible(false);
      this.victoryBg = this.add.graphics();
      this.victoryTitle = this.add.text(0, -82, "OUTPOST POWERED!", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "32px",
        fontStyle: "bold",
        color: "#34d399"
      }).setOrigin(0.5, 0.5);
      this.victorySub = this.add.text(0, -40, "", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "15px",
        color: "#fde68a"
      }).setOrigin(0.5, 0.5);
      this.victoryNotesText = this.add.text(0, 12, "", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "15px",
        color: "#e0f2fe",
        align: "center",
        lineSpacing: 6
      }).setOrigin(0.5, 0.5);
      this.victoryBtn = this.add.container(0, 82);
      this.victoryBtnBg = this.add.graphics();
      this.victoryBtnText = this.add.text(0, 0, "NEXT OUTPOST", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "18px",
        fontStyle: "bold",
        color: "#062019"
      }).setOrigin(0.5, 0.5);
      this.victoryBtn.add([this.victoryBtnBg, this.victoryBtnText]);
      this.victoryBtn.setSize(220, 48);
      this.victoryBtn.setInteractive({ useHandCursor: true });
      this.victoryBtn.on("pointerdown", () => this.advanceToNextLevel());
      this.drawVictoryButton();
      this.victoryOverlay.add([
        this.victoryBg,
        this.victoryTitle,
        this.victorySub,
        this.victoryNotesText,
        this.victoryBtn
      ]);
    }
    drawVictoryButton() {
      this.victoryBtnBg.clear();
      this.victoryBtnBg.fillStyle(3462041, 1);
      this.victoryBtnBg.fillRoundedRect(-110, -24, 220, 48, 8);
      this.victoryBtnBg.lineStyle(2, 11006928, 1);
      this.victoryBtnBg.strokeRoundedRect(-110, -24, 220, 48, 8);
    }
    setupInputs() {
      this.leftBeakerZone.on("pointerdown", () => {
        if (this.screen !== "playing" || this.status === "powered") return;
        this.audio.unlockAndStartBgm();
        if (this.selectedMetal) {
          this.placeElectrode("anode", this.selectedMetal);
        } else if (this.anode) {
          this.statusReason = "Select a metal strip from the tray below, then tap or drag it into the Anode beaker.";
          this.refreshUI();
        }
      });
      this.rightBeakerZone.on("pointerdown", () => {
        if (this.screen !== "playing" || this.status === "powered") return;
        this.audio.unlockAndStartBgm();
        if (this.selectedMetal) {
          this.placeElectrode("cathode", this.selectedMetal);
        } else if (this.cathode) {
          this.statusReason = "Select a metal strip from the tray below, then tap or drag it into the Cathode beaker.";
          this.refreshUI();
        }
      });
      this.saltBridgeZone.on("pointerdown", () => {
        if (this.screen !== "playing" || this.status === "powered") return;
        this.audio.unlockAndStartBgm();
        this.toggleSaltBridge();
      });
      this.fanZone.on("pointerdown", () => {
        if (this.screen !== "playing") return;
        this.audio.unlockAndStartBgm();
        this.pulseFan();
      });
      this.ocZone.on("pointerdown", () => {
        if (this.screen !== "playing" || this.status === "powered") return;
        this.audio.unlockAndStartBgm();
        this.toggleOverclock();
      });
      this.input.on("pointermove", (pointer) => {
        if (this.draggingMetal && pointer.isDown) {
          this.dragGhost.setPosition(pointer.x, pointer.y);
        }
      });
      this.input.on("pointerup", (pointer) => {
        if (!this.draggingMetal) return;
        const metal = this.draggingMetal;
        this.draggingMetal = null;
        this.dragGhost.setVisible(false);
        const L = this.layoutInfo;
        const distLeft = import_phaser.default.Math.Distance.Between(pointer.x, pointer.y, L.leftBeakerX, L.beakerY);
        const distRight = import_phaser.default.Math.Distance.Between(pointer.x, pointer.y, L.rightBeakerX, L.beakerY);
        const dropRadius = 115 * L.beakerScale / 0.48;
        if (distLeft < dropRadius && distLeft <= distRight) {
          this.placeElectrode("anode", metal);
        } else if (distRight < dropRadius) {
          this.placeElectrode("cathode", metal);
        }
      });
      this.input.keyboard?.on("keydown", (ev) => {
        if (this.screen === "title") {
          if (ev.code === "Space" || ev.code === "Enter") {
            this.startGame();
          }
          return;
        }
        if (this.status === "powered" && (ev.code === "Space" || ev.code === "Enter")) {
          this.advanceToNextLevel();
          return;
        }
        if (ev.code === "Space" || ev.code === "KeyF") {
          this.audio.unlockAndStartBgm();
          this.pulseFan();
        } else if (ev.code === "KeyS") {
          this.audio.unlockAndStartBgm();
          this.toggleSaltBridge();
        } else if (ev.code === "KeyO") {
          this.audio.unlockAndStartBgm();
          this.toggleOverclock();
        } else if (ev.code === "KeyJ") {
          this.journal.toggle(this.saveData.unlockedNotes, this.saveData.overclockUnlocked);
        } else if (ev.code === "KeyM") {
          const muted = this.audio.toggleMute();
          this.saveData.muted = muted;
          writeSaveData(this.saveData);
          this.refreshUI();
        } else if (ev.code === "Digit1") {
          this.selectedMetal = "Mg";
          this.refreshTrayCards();
        } else if (ev.code === "Digit2") {
          this.selectedMetal = "Zn";
          this.refreshTrayCards();
        } else if (ev.code === "Digit3") {
          this.selectedMetal = "Fe";
          this.refreshTrayCards();
        } else if (ev.code === "Digit4") {
          this.selectedMetal = "Cu";
          this.refreshTrayCards();
        } else if (ev.code === "Digit5") {
          this.selectedMetal = "Ag";
          this.refreshTrayCards();
        } else if (ev.code === "KeyQ" && this.selectedMetal) {
          this.placeElectrode("anode", this.selectedMetal);
        } else if (ev.code === "KeyE" && this.selectedMetal) {
          this.placeElectrode("cathode", this.selectedMetal);
        }
      });
    }
    showDragGhost(metal, x, y) {
      const spec = METALS[metal];
      this.dragGhostGfx.clear();
      this.dragGhostGfx.fillStyle(spec.stripColor, 0.96);
      this.dragGhostGfx.fillRoundedRect(-22, -46, 44, 92, 5);
      this.dragGhostGfx.lineStyle(2, spec.stripHighlight, 1);
      this.dragGhostGfx.strokeRoundedRect(-22, -46, 44, 92, 5);
      this.dragGhostText.setText(spec.id);
      this.dragGhost.setPosition(x, y).setVisible(true);
    }
    startGame() {
      if (this.screen === "playing") return;
      this.audio.unlockAndStartBgm();
      this.audio.play("ui_click", 0.55);
      this.screen = "playing";
      this.titleOverlay.setVisible(false);
      this.victoryOverlay.setVisible(false);
      this.clearBench(true);
      this.refreshUI();
    }
    placeElectrode(side, metal) {
      if (this.status === "powered") return;
      if (side === "anode") {
        this.anode = metal;
      } else {
        this.cathode = metal;
      }
      this.anodeHealth = 1;
      this.cathodePlating = 0;
      this.chargeProgress = 0;
      this.temperature = Math.max(AMBIENT_TEMP_C, this.temperature - 10);
      this.audio.play("beaker_clink", 0.6);
      this.reevaluateCircuit(true);
    }
    toggleSaltBridge() {
      if (this.status === "powered") return;
      this.saltBridgeConnected = !this.saltBridgeConnected;
      this.audio.play("wire_snap", 0.55);
      if (!this.saltBridgeConnected) {
        this.chargeProgress = 0;
      }
      this.reevaluateCircuit(true);
    }
    toggleOverclock() {
      if (this.status === "powered") return;
      if (!this.saveData.overclockUnlocked) {
        this.audio.play("lock_buzz", 0.35);
        this.statusReason = `OVERCLOCK LOCKED: Collect all 5 Metal Data Notes (${this.saveData.unlockedNotes.length}/5) to unlock \xD71.25 boost!`;
        this.refreshUI();
        return;
      }
      this.overclockActive = !this.overclockActive;
      this.audio.play(this.overclockActive ? "overclock_on" : "ui_click", 0.6);
      this.chargeProgress = 0;
      this.reevaluateCircuit(true);
    }
    pulseFan() {
      this.fanBoostTimer = 1.35;
      this.fanSpinSpeed = Math.min(26, this.fanSpinSpeed + 12);
      this.temperature = Math.max(AMBIENT_TEMP_C, this.temperature - 16);
      this.audio.play("fan_whirr", 0.5);
      const L = this.layoutInfo;
      for (let i = 0; i < 6; i++) {
        this.windStreaks.push({
          x: L.fanX - 30 - Math.random() * 15,
          y: L.fanY + (Math.random() - 0.5) * 65,
          vx: -260 - Math.random() * 140,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.25
        });
      }
      if (this.status === "locked_overheat" && this.temperature < 55) {
        this.reevaluateCircuit(false);
      }
    }
    clearBench(silent = false) {
      this.anode = null;
      this.cathode = null;
      this.saltBridgeConnected = false;
      this.selectedMetal = null;
      this.chargeProgress = 0;
      this.temperature = AMBIENT_TEMP_C;
      this.anodeHealth = 1;
      this.cathodePlating = 0;
      this.status = "incomplete";
      this.measuredVoltage = null;
      this.statusReason = "Place metal strips in both Anode (\u2212) and Cathode (+) beakers.";
      if (!silent) {
        this.audio.setElectricHum(false, 0, 0);
      }
      this.refreshUI();
    }
    reevaluateCircuit(triggerSfx) {
      const level = OUTPOST_LEVELS[this.levelIndex];
      const result = evaluateCircuit(
        this.anode,
        this.cathode,
        this.saltBridgeConnected,
        this.overclockActive,
        level
      );
      this.status = result.status;
      this.measuredVoltage = result.voltage;
      this.statusReason = result.reason;
      if (triggerSfx) {
        if (result.status === "locked_reverse" || result.status === "locked_mismatch") {
          this.lockFlashTimer = 0.85;
          this.audio.play("lock_buzz", 0.6);
          this.cameras.main.shake(140, 4e-3);
        } else if (result.status === "running") {
          this.audio.play("wire_snap", 0.65);
        }
      }
      this.refreshUI();
    }
    completeCurrentOutpost() {
      const level = OUTPOST_LEVELS[this.levelIndex];
      this.status = "powered";
      this.chargeProgress = 1;
      this.audio.setElectricHum(false, 0, 0);
      this.audio.play("success_chime", 0.7);
      const thermalBonus = Math.round(Math.max(0, 100 - this.temperature) * 4);
      const levelPoints = 250 + level.id * 100 + thermalBonus;
      this.score += levelPoints;
      const newlyUnlocked = [];
      for (const m of [this.anode, this.cathode]) {
        if (m && !this.saveData.unlockedNotes.includes(m)) {
          this.saveData.unlockedNotes.push(m);
          newlyUnlocked.push(m);
        }
      }
      this.lastNewlyUnlockedNotes = newlyUnlocked;
      const wasOcUnlocked = this.saveData.overclockUnlocked;
      if (this.saveData.unlockedNotes.length >= METAL_ORDER.length) {
        this.saveData.overclockUnlocked = true;
      }
      this.justUnlockedOverclock = !wasOcUnlocked && this.saveData.overclockUnlocked;
      if (this.justUnlockedOverclock) {
        this.audio.play("overclock_on", 0.65);
      }
      if (!this.saveData.completedLevels.includes(level.id)) {
        this.saveData.completedLevels.push(level.id);
      }
      this.saveData.bestScore = Math.max(this.saveData.bestScore, this.score);
      this.saveData.currentLevelIndex = Math.min(this.levelIndex + 1, OUTPOST_LEVELS.length - 1);
      writeSaveData(this.saveData);
      const isFinal = this.levelIndex >= OUTPOST_LEVELS.length - 1;
      this.victoryTitle.setText(isFinal ? "ALL OUTPOSTS ENERGIZED!" : `${level.code}: ${level.name.toUpperCase()} ONLINE`);
      this.victorySub.setText(
        `CELL OUTPUT: ${formatVoltage(this.measuredVoltage ?? level.targetVoltage)}   \u2022   +${levelPoints} PTS`
      );
      const lines = [];
      if (newlyUnlocked.length > 0) {
        lines.push(
          `NEW FIELD NOTES UNLOCKED: ${newlyUnlocked.map((m) => `${m} (${formatVoltage(METALS[m].e0)})`).join(", ")}`
        );
      } else {
        lines.push(`FIELD JOURNAL: ${this.saveData.unlockedNotes.length} / ${METAL_ORDER.length} NOTES COLLECTED`);
      }
      if (this.justUnlockedOverclock) {
        lines.push("\u2605 OVERCLOCK CIRCUIT (\xD71.25) UNLOCKED! \u2605");
      } else if (isFinal) {
        lines.push("Master Field Electrochemist \u2014 all off-grid research stations powered!");
      }
      this.victoryNotesText.setText(lines.join("\n"));
      this.victoryBtnText.setText(isFinal ? "REPLAY CAMPAIGN" : "NEXT OUTPOST");
      this.victoryOverlay.setVisible(true);
      if (isFinal) {
        this.screen = "gameover";
      }
      this.refreshUI();
    }
    advanceToNextLevel() {
      this.audio.play("ui_click", 0.55);
      this.victoryOverlay.setVisible(false);
      if (this.levelIndex >= OUTPOST_LEVELS.length - 1) {
        this.levelIndex = 0;
        this.screen = "playing";
        this.overclockActive = false;
      } else {
        this.levelIndex += 1;
        this.screen = "playing";
        if (!OUTPOST_LEVELS[this.levelIndex].requiresOverclock) {
          this.overclockActive = false;
        }
      }
      this.hintVisible = false;
      this.clearBench(true);
      this.refreshUI();
    }
    stepSimulation(dt) {
      this.simTime += dt;
      if (this.lockFlashTimer > 0) {
        this.lockFlashTimer = Math.max(0, this.lockFlashTimer - dt);
      }
      if (this.fanBoostTimer > 0) {
        this.fanBoostTimer = Math.max(0, this.fanBoostTimer - dt);
        this.temperature = Math.max(AMBIENT_TEMP_C, this.temperature - 10 * dt);
      } else {
        this.fanSpinSpeed = import_phaser.default.Math.Linear(this.fanSpinSpeed, 0.7, Math.min(1, dt * 2.2));
      }
      this.fanSprite.rotation += this.fanSpinSpeed * dt;
      for (let i = this.windStreaks.length - 1; i >= 0; i--) {
        const w = this.windStreaks[i];
        w.life += dt;
        w.x += w.vx * dt;
        if (w.life >= w.maxLife) {
          this.windStreaks.splice(i, 1);
        }
      }
      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const s = this.sparkles[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          this.sparkles.splice(i, 1);
        }
      }
      const level = OUTPOST_LEVELS[this.levelIndex];
      const isRunning = this.screen === "playing" && this.status === "running";
      if (isRunning) {
        const tempRatio = import_phaser.default.Math.Clamp(
          (this.temperature - AMBIENT_TEMP_C) / (OVERHEAT_TRIP_C - AMBIENT_TEMP_C),
          0,
          1
        );
        const flowEfficiency = this.temperature <= OVERHEAT_WARN_C ? 1 : import_phaser.default.Math.Clamp(
          1 - (this.temperature - OVERHEAT_WARN_C) / (OVERHEAT_TRIP_C - OVERHEAT_WARN_C) * 0.58,
          0.42,
          1
        );
        const ocHeatMult = this.overclockActive ? 1.25 : 1;
        this.temperature = Math.min(
          OVERHEAT_TRIP_C,
          this.temperature + level.heatRate * ocHeatMult * dt
        );
        this.chargeProgress = Math.min(
          1,
          this.chargeProgress + dt * flowEfficiency / level.loadDuration
        );
        this.anodeHealth = 1 - this.chargeProgress * 0.42;
        this.cathodePlating = this.chargeProgress;
        const eSpeed = (0.28 + (this.measuredVoltage ?? 1) * 0.08) * flowEfficiency;
        for (const e of this.electrons) {
          e.t = (e.t + eSpeed * dt) % 1;
        }
        for (const bi of this.bridgeIons) {
          const dir = bi.kind === "cation" ? 1 : -1;
          bi.t = (bi.t + dir * 0.25 * flowEfficiency * dt + 1) % 1;
        }
        for (const ion of this.ions) {
          ion.y += ion.vy * flowEfficiency * dt;
          ion.x += Math.sin(this.simTime * 3 + ion.y * 8) * 0.15 * dt;
          if (ion.y < 0.05) {
            ion.y = 0.92;
            ion.x = (Math.random() - 0.5) * 1.25;
          }
        }
        if (Math.random() < dt * 10) {
          const L = this.layoutInfo;
          this.sparkles.push({
            x: L.rightBeakerX + (Math.random() - 0.5) * 34 * L.beakerScale / 0.48,
            y: L.beakerY + (Math.random() - 0.3) * 70 * L.beakerScale / 0.48,
            life: 0,
            maxLife: 0.45
          });
        }
        this.audio.setElectricHum(true, this.measuredVoltage ?? 1.1, tempRatio);
        if (this.temperature >= OVERHEAT_TRIP_C) {
          this.status = "locked_overheat";
          this.statusReason = "THERMAL SHUTDOWN (100\xB0C)! Tap Cooling Fan to cool cell below 55\xB0C.";
          this.lockFlashTimer = 1;
          this.audio.setElectricHum(false, 0, 0);
          this.audio.play("lock_buzz", 0.65);
          this.cameras.main.shake(180, 5e-3);
          this.refreshUI();
        } else if (this.chargeProgress >= 1) {
          this.completeCurrentOutpost();
        }
      } else {
        if (this.temperature > AMBIENT_TEMP_C) {
          this.temperature = Math.max(AMBIENT_TEMP_C, this.temperature - 6.5 * dt);
        }
        if (this.screen === "title") {
          for (const e of this.electrons) {
            e.t = (e.t + 0.14 * dt) % 1;
          }
        }
        this.audio.setElectricHum(false, 0, 0);
      }
      this.renderDynamicWorkbench();
    }
    update(_time, delta) {
      if (this.paused) return;
      const dt = Math.min(delta / 1e3, 0.05);
      this.pollHardwareGamepad(dt);
      this.stepSimulation(dt);
    }
    pollHardwareGamepad(dt) {
      if (this.gamepadPollCooldown > 0) {
        this.gamepadPollCooldown -= dt;
        return;
      }
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      for (const pad of pads) {
        if (!pad) continue;
        if (pad.buttons[0]?.pressed) {
          this.gamepadPollCooldown = 0.25;
          if (this.screen === "title") {
            this.startGame();
          } else if (this.status === "powered") {
            this.advanceToNextLevel();
          } else {
            this.pulseFan();
          }
        } else if (pad.buttons[1]?.pressed && this.screen === "playing") {
          this.gamepadPollCooldown = 0.28;
          this.toggleSaltBridge();
        } else if (pad.buttons[3]?.pressed && this.screen === "playing") {
          this.gamepadPollCooldown = 0.28;
          this.toggleOverclock();
        }
      }
    }
    computeLayout(w, h) {
      const compact = h < 500 || w < 880;
      const topBarH = compact ? 48 : 58;
      const trayH = compact ? 84 : 102;
      const trayY = h - trayH / 2 - (compact ? 6 : 10);
      const benchCenterX = w * 0.5;
      const playableTop = topBarH + (compact ? 26 : 34);
      const playableBottom = trayY - trayH / 2 - 12;
      const playableH = Math.max(200, playableBottom - playableTop);
      const beakerScale = import_phaser.default.Math.Clamp(
        Math.min(playableH * (compact ? 0.44 : 0.52) / 360, w * 0.16 / 280),
        0.24,
        0.56
      );
      const beakerSpacing = Math.min(w * 0.28, Math.max(145, 390 * beakerScale));
      const leftBeakerX = benchCenterX - beakerSpacing * 0.52;
      const rightBeakerX = benchCenterX + beakerSpacing * 0.52;
      const beakerY = playableTop + playableH * (compact ? 0.59 : 0.66);
      const voltmeterW = compact ? 168 : 224;
      const voltmeterH = compact ? 66 : 92;
      const voltmeterX = benchCenterX;
      const voltmeterY = playableTop + playableH * (compact ? 0.14 : 0.16);
      const bulbScale = beakerScale * (compact ? 0.88 : 0.92);
      const bulbX = compact ? Math.min(w - 172, rightBeakerX + beakerSpacing * 0.58) : Math.min(w - 108, rightBeakerX + beakerSpacing * 0.62);
      const bulbY = playableTop + playableH * (compact ? 0.36 : 0.24);
      const fanScale = import_phaser.default.Math.Clamp(beakerScale * 0.85, 0.24, 0.44);
      const fanX = compact ? Math.min(w - 64, bulbX + 112) : bulbX;
      const fanY = compact ? playableTop + playableH * 0.48 : beakerY + 8;
      const ocW = compact ? 116 : 148;
      const ocH = compact ? 66 : 82;
      const ocX = Math.max(ocW / 2 + 14, leftBeakerX - beakerSpacing * 0.62);
      const ocY = playableTop + playableH * 0.44;
      const bridgeX = benchCenterX;
      const bridgeSpanPx = rightBeakerX - leftBeakerX;
      const bridgeScaleX = import_phaser.default.Math.Clamp(bridgeSpanPx * 0.72 / 164, 0.55, 1.55);
      const bridgeScaleY = beakerScale * 1.02;
      const bridgeYConnected = beakerY - 38 * beakerScale;
      const bridgeYDisconnected = beakerY - 125 * beakerScale;
      return {
        w,
        h,
        compact,
        topBarH,
        trayY,
        trayH,
        benchCenterX,
        leftBeakerX,
        rightBeakerX,
        beakerY,
        beakerScale,
        voltmeterX,
        voltmeterY,
        voltmeterW,
        voltmeterH,
        bulbX,
        bulbY,
        bulbScale,
        fanX,
        fanY,
        fanScale,
        ocX,
        ocY,
        ocW,
        ocH,
        bridgeX,
        bridgeYConnected,
        bridgeYDisconnected,
        bridgeScaleX,
        bridgeScaleY
      };
    }
    applyLayout(w, h) {
      const L = this.computeLayout(w, h);
      this.layoutInfo = L;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);
      this.leftBeakerSprite.setPosition(L.leftBeakerX, L.beakerY).setScale(L.beakerScale);
      this.rightBeakerSprite.setPosition(L.rightBeakerX, L.beakerY).setScale(L.beakerScale);
      const beakerHitW = 280 * L.beakerScale;
      const beakerHitH = 360 * L.beakerScale;
      this.leftBeakerZone.setPosition(L.leftBeakerX, L.beakerY).setSize(beakerHitW, beakerHitH);
      this.rightBeakerZone.setPosition(L.rightBeakerX, L.beakerY).setSize(beakerHitW, beakerHitH);
      const labelY = L.beakerY + 190 * L.beakerScale + (L.compact ? 12 : 16);
      this.leftSlotTitle.setPosition(L.leftBeakerX, labelY).setFontSize(L.compact ? "12px" : "14px");
      this.leftSlotSub.setPosition(L.leftBeakerX, labelY + (L.compact ? 14 : 18)).setFontSize(L.compact ? "10px" : "11px");
      this.rightSlotTitle.setPosition(L.rightBeakerX, labelY).setFontSize(L.compact ? "12px" : "14px");
      this.rightSlotSub.setPosition(L.rightBeakerX, labelY + (L.compact ? 14 : 18)).setFontSize(L.compact ? "10px" : "11px");
      const bridgeY = this.saltBridgeConnected ? L.bridgeYConnected : L.bridgeYDisconnected;
      this.saltBridgeSprite.setPosition(L.bridgeX, bridgeY).setScale(L.bridgeScaleX, L.bridgeScaleY);
      this.saltBridgeZone.setPosition(L.bridgeX, (L.bridgeYConnected + L.bridgeYDisconnected) * 0.5).setSize(Math.max(120, (L.rightBeakerX - L.leftBeakerX) * 0.65), 110);
      this.bridgePromptText.setPosition(L.bridgeX, L.bridgeYDisconnected - 56 * L.beakerScale);
      this.voltMainText.setPosition(L.voltmeterX, L.voltmeterY - (L.compact ? 10 : 12)).setFontSize(L.compact ? "22px" : "28px");
      this.voltFormulaText.setPosition(L.voltmeterX, L.voltmeterY + (L.compact ? 12 : 16)).setFontSize(L.compact ? "10px" : "11px");
      this.voltStatusText.setPosition(L.voltmeterX, L.voltmeterY + (L.compact ? 26 : 33)).setFontSize(L.compact ? "10px" : "12px");
      this.bulbSprite.setPosition(L.bulbX, L.bulbY).setScale(L.bulbScale);
      this.bulbLabelText.setPosition(L.bulbX, L.bulbY + 94 * L.bulbScale + 10).setFontSize(L.compact ? "11px" : "12px");
      this.chargePctText.setPosition(L.bulbX, L.bulbY + 94 * L.bulbScale + 44).setFontSize(L.compact ? "10px" : "11px");
      this.fanSprite.setPosition(L.fanX, L.fanY).setScale(L.fanScale);
      this.fanZone.setPosition(L.fanX, L.fanY).setSize(Math.max(76, 240 * L.fanScale), Math.max(76, 240 * L.fanScale));
      this.fanLabelText.setPosition(L.fanX, L.fanY - 128 * L.fanScale - 12).setFontSize(L.compact ? "11px" : "12px");
      this.thermalText.setPosition(L.fanX, L.fanY + 128 * L.fanScale + 11);
      this.flowRateText.setPosition(L.fanX, L.fanY + 128 * L.fanScale + 44);
      this.ocZone.setPosition(L.ocX, L.ocY).setSize(L.ocW, L.ocH);
      this.ocTitleText.setPosition(L.ocX, L.ocY - 14).setFontSize(L.compact ? "11px" : "12px");
      this.ocStateText.setPosition(L.ocX, L.ocY + 12).setFontSize(L.compact ? "9px" : "10px");
      this.topBarGfx.clear();
      this.topBarGfx.fillStyle(595234, 0.92);
      this.topBarGfx.fillRect(0, 0, w, L.topBarH);
      this.topBarGfx.lineStyle(2, 1981023, 1);
      this.topBarGfx.lineBetween(0, L.topBarH, w, L.topBarH);
      const leftPad = L.compact ? 52 : 18;
      this.stationTitleText.setPosition(leftPad, L.topBarH * 0.36).setFontSize(L.compact ? "14px" : "18px");
      this.progressText.setPosition(leftPad, L.topBarH * 0.74).setFontSize(L.compact ? "10px" : "12px");
      this.targetVoltText.setPosition(w * 0.5, L.topBarH * 0.5).setFontSize(L.compact ? "14px" : "17px");
      const btnGap = L.compact ? 6 : 10;
      const btnW = L.compact ? 68 : 86;
      const btnH = L.compact ? 32 : 34;
      const btns = [this.notesBtn, this.hintBtn, this.audioBtn, this.resetBtn];
      let curX = w - 14 - btnW / 2;
      for (let i = btns.length - 1; i >= 0; i--) {
        const b = btns[i];
        b.setPosition(curX, L.topBarH * 0.5);
        b.setSize(btnW, btnH);
        const bg = b.list[0];
        bg.clear();
        bg.fillStyle(1256258, 0.95);
        bg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 5);
        bg.lineStyle(1.5, 3718648, 0.65);
        bg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 5);
        const lbl = b.list[1];
        lbl.setFontSize(L.compact ? "11px" : "12px");
        curX -= btnW + btnGap;
      }
      const bannerY = L.topBarH + (L.compact ? 14 : 18);
      this.statusBannerText.setPosition(w * 0.5, bannerY).setFontSize(L.compact ? "12px" : "14px");
      const cardGap = L.compact ? 8 : 14;
      const cardW = Math.min(L.compact ? 104 : 126, (w - 40 - cardGap * 4) / 5);
      const cardH = L.compact ? 68 : 80;
      const totalTrayW = cardW * 5 + cardGap * 4;
      const startX = (w - totalTrayW) / 2 + cardW / 2;
      this.trayGfx.clear();
      this.trayGfx.fillStyle(595491, 0.9);
      this.trayGfx.fillRoundedRect(startX - cardW / 2 - 12, L.trayY - cardH / 2 - 8, totalTrayW + 24, cardH + 16, 10);
      this.trayGfx.lineStyle(1.5, 2443627, 0.9);
      this.trayGfx.strokeRoundedRect(startX - cardW / 2 - 12, L.trayY - cardH / 2 - 8, totalTrayW + 24, cardH + 16, 10);
      this.trayCards.forEach((card, idx) => {
        card.w = cardW;
        card.h = cardH;
        card.container.setPosition(startX + idx * (cardW + cardGap), L.trayY);
        card.container.setSize(cardW, cardH);
        card.symbolText.setPosition(10, -cardH * 0.2).setFontSize(L.compact ? "15px" : "18px");
        card.e0Text.setPosition(10, cardH * 0.08).setFontSize(L.compact ? "11px" : "13px");
        card.badgeText.setPosition(10, cardH * 0.32).setFontSize(L.compact ? "10px" : "11px");
      });
      this.titleOverlay.setPosition(w / 2, h / 2);
      this.titleBg.clear();
      const tw = Math.min(620, w - 32);
      const th = Math.min(310, h - 40);
      this.titleBg.fillStyle(463646, 0.88);
      this.titleBg.fillRoundedRect(-tw / 2, -th / 2, tw, th, 12);
      this.titleBg.lineStyle(2, 3718648, 0.9);
      this.titleBg.strokeRoundedRect(-tw / 2, -th / 2, tw, th, 12);
      this.titleHeader.setFontSize(L.compact ? "28px" : "40px");
      this.titleSub.setFontSize(L.compact ? "12px" : "15px");
      this.titleDesc.setFontSize(L.compact ? "12px" : "14px");
      this.victoryOverlay.setPosition(w / 2, h / 2);
      this.victoryBg.clear();
      const vw = Math.min(620, w - 32);
      const vh = Math.min(286, h - 40);
      this.victoryBg.fillStyle(464674, 0.94);
      this.victoryBg.fillRoundedRect(-vw / 2, -vh / 2, vw, vh, 12);
      this.victoryBg.lineStyle(2, 3462041, 0.95);
      this.victoryBg.strokeRoundedRect(-vw / 2, -vh / 2, vw, vh, 12);
      this.victoryTitle.setFontSize(L.compact ? "21px" : "27px");
      this.victorySub.setFontSize(L.compact ? "12px" : "15px");
      this.victoryNotesText.setFontSize(L.compact ? "12px" : "14px");
      this.refreshTrayCards();
      this.renderDynamicWorkbench();
    }
    refreshTrayCards() {
      for (const card of this.trayCards) {
        const spec = METALS[card.metal];
        const isSelected = this.selectedMetal === card.metal;
        const inAnode = this.anode === card.metal;
        const inCathode = this.cathode === card.metal;
        card.bg.clear();
        card.bg.fillStyle(isSelected ? 1588316 : 992312, 0.96);
        card.bg.fillRoundedRect(-card.w / 2, -card.h / 2, card.w, card.h, 7);
        const borderCol = isSelected ? 3718648 : inAnode ? 8246268 : inCathode ? 16498468 : 2771818;
        card.bg.lineStyle(isSelected ? 2.5 : 1.5, borderCol, 1);
        card.bg.strokeRoundedRect(-card.w / 2, -card.h / 2, card.w, card.h, 7);
        card.stripGfx.clear();
        const sw = 14;
        const sh = card.h - 20;
        const sx = -card.w / 2 + 12;
        const sy = -sh / 2;
        card.stripGfx.fillStyle(spec.stripColor, 1);
        card.stripGfx.fillRoundedRect(sx, sy, sw, sh, 3);
        card.stripGfx.fillStyle(spec.stripHighlight, 0.65);
        card.stripGfx.fillRect(sx + 2, sy + 2, 4, sh - 4);
        card.stripGfx.lineStyle(1, spec.stripDark, 1);
        card.stripGfx.strokeRoundedRect(sx, sy, sw, sh, 3);
      }
    }
    refreshUI() {
      const level = OUTPOST_LEVELS[this.levelIndex];
      const L = this.layoutInfo;
      this.stationTitleText.setText(`${level.code}: ${level.name.toUpperCase()}`);
      this.targetVoltText.setText(
        `TARGET: ${formatVoltage(level.targetVoltage)}${level.requiresOverclock ? " [OC]" : ""}`
      );
      this.progressText.setText(
        `OUTPOST ${this.levelIndex + 1}/${OUTPOST_LEVELS.length}  \u2022  SCORE ${this.score}`
      );
      this.notesBtnLabel.setText(`NOTES ${this.saveData.unlockedNotes.length}/${METAL_ORDER.length}`);
      this.audioBtnLabel.setText(this.audio.isMuted() ? "SFX OFF" : "SFX ON");
      if (this.anode) {
        const m = METALS[this.anode];
        this.leftSlotSub.setText(`${m.id} (${formatVoltage(m.e0)}) \u2022 ${m.solutionFormula}`);
      } else {
        this.leftSlotSub.setText("Tap or Drag Metal Strip");
      }
      if (this.cathode) {
        const m = METALS[this.cathode];
        this.rightSlotSub.setText(`${m.id} (${formatVoltage(m.e0)}) \u2022 ${m.solutionFormula}`);
      } else {
        this.rightSlotSub.setText("Tap or Drag Metal Strip");
      }
      if (L) {
        const targetBridgeY = this.saltBridgeConnected ? L.bridgeYConnected : L.bridgeYDisconnected;
        this.saltBridgeSprite.setY(targetBridgeY);
        this.bridgePromptText.setVisible(!this.saltBridgeConnected && this.screen === "playing");
      }
      const msg = this.hintVisible ? `HINT: ${level.hint}` : this.statusReason;
      this.statusBannerText.setText(msg);
      const isLocked = this.status === "locked_reverse" || this.status === "locked_mismatch" || this.status === "locked_overheat";
      const bannerColor = this.hintVisible ? 1981023 : isLocked ? 8330525 : this.status === "running" || this.status === "powered" ? 413243 : 992570;
      const bannerStroke = this.hintVisible ? 3718648 : isLocked ? 16281969 : this.status === "running" || this.status === "powered" ? 3462041 : 2838643;
      if (L) {
        const bw = Math.min(L.w - 28, Math.max(320, this.statusBannerText.width + 32));
        const bh = L.compact ? 24 : 28;
        const by = L.topBarH + (L.compact ? 14 : 18);
        this.statusBannerGfx.clear();
        this.statusBannerGfx.fillStyle(bannerColor, 0.92);
        this.statusBannerGfx.fillRoundedRect(L.w / 2 - bw / 2, by - bh / 2, bw, bh, 6);
        this.statusBannerGfx.lineStyle(1.5, bannerStroke, 0.95);
        this.statusBannerGfx.strokeRoundedRect(L.w / 2 - bw / 2, by - bh / 2, bw, bh, 6);
      }
      if (this.measuredVoltage !== null) {
        this.voltMainText.setText(formatVoltage(this.measuredVoltage));
        const raw = this.anode && this.cathode ? computeRawVoltage(this.anode, this.cathode) : 0;
        const formula = this.anode && this.cathode ? `${formatVoltage(METALS[this.cathode].e0)} \u2212 (${formatVoltage(METALS[this.anode].e0)})${this.overclockActive && raw > 0 ? " \xD71.25" : ""}` : "E\xB0cell = E\xB0cath \u2212 E\xB0an";
        this.voltFormulaText.setText(formula);
      } else {
        this.voltMainText.setText("--- V");
        this.voltFormulaText.setText("E\xB0cell = E\xB0cath \u2212 E\xB0an");
      }
      if (isLocked) {
        this.voltMainText.setColor("#f87171");
        this.voltStatusText.setText("CIRCUIT LOCKED").setColor("#f87171");
      } else if (this.status === "running") {
        this.voltMainText.setColor("#34d399");
        this.voltStatusText.setText(this.overclockActive ? "OVERCLOCK ACTIVE" : "CIRCUIT ACTIVE").setColor("#34d399");
      } else if (this.status === "powered") {
        this.voltMainText.setColor("#34d399");
        this.voltStatusText.setText("OUTPOST ONLINE").setColor("#34d399");
      } else {
        this.voltMainText.setColor("#38bdf8");
        this.voltStatusText.setText("STANDBY").setColor("#fbbf24");
      }
      if (!this.saveData.overclockUnlocked) {
        this.ocTitleText.setColor("#94a3b8");
        this.ocStateText.setText(`LOCKED (${this.saveData.unlockedNotes.length}/5 NOTES)`).setColor("#64748b");
      } else if (this.overclockActive) {
        this.ocTitleText.setColor("#fbbf24");
        this.ocStateText.setText("ENGAGED (\xD71.25)").setColor("#34d399");
      } else {
        this.ocTitleText.setColor("#7dd3fc");
        this.ocStateText.setText("READY \u2014 TAP TO ENGAGE").setColor("#cbd5e1");
      }
      this.refreshTrayCards();
    }
    renderDynamicWorkbench() {
      const L = this.layoutInfo;
      if (!L) return;
      const isRunning = this.screen === "playing" && this.status === "running";
      const isPowered = this.status === "powered";
      const isLocked = this.status === "locked_reverse" || this.status === "locked_mismatch" || this.status === "locked_overheat";
      const anodeTopX = L.leftBeakerX - 28 * L.beakerScale;
      const anodeTopY = L.beakerY - 145 * L.beakerScale;
      const cathodeTopX = L.rightBeakerX + 28 * L.beakerScale;
      const cathodeTopY = L.beakerY - 145 * L.beakerScale;
      const wirePts = [
        new import_phaser.default.Math.Vector2(anodeTopX, anodeTopY),
        new import_phaser.default.Math.Vector2(anodeTopX, L.voltmeterY),
        new import_phaser.default.Math.Vector2(L.voltmeterX, L.voltmeterY),
        new import_phaser.default.Math.Vector2(L.bulbX, L.voltmeterY),
        new import_phaser.default.Math.Vector2(L.bulbX, L.bulbY + 40 * L.bulbScale),
        new import_phaser.default.Math.Vector2(cathodeTopX, L.bulbY + 40 * L.bulbScale),
        new import_phaser.default.Math.Vector2(cathodeTopX, cathodeTopY)
      ];
      this.wireGfx.clear();
      if (isRunning || isPowered) {
        this.wireGfx.lineStyle(10, this.overclockActive ? 16096779 : 3718648, 0.25 + Math.sin(this.simTime * 6) * 0.08);
        this.strokePolyline(this.wireGfx, wirePts);
      } else if (isLocked) {
        const pulse = 0.25 + Math.abs(Math.sin(this.simTime * 10)) * 0.4;
        this.wireGfx.lineStyle(10, 15680580, pulse);
        this.strokePolyline(this.wireGfx, wirePts);
      }
      this.wireGfx.lineStyle(5, isLocked ? 15680580 : 14251842, 1);
      this.strokePolyline(this.wireGfx, wirePts);
      this.wireGfx.lineStyle(2, isLocked ? 16557477 : 16628340, 0.85);
      this.strokePolyline(this.wireGfx, wirePts);
      this.liquidGfx.clear();
      this.drawBeakerLiquid(L.leftBeakerX, L.beakerY, L.beakerScale, this.anode);
      this.drawBeakerLiquid(L.rightBeakerX, L.beakerY, L.beakerScale, this.cathode);
      this.stripGfx.clear();
      if (this.anode) {
        this.drawElectrodeStrip(
          anodeTopX,
          L.beakerY,
          L.beakerScale,
          this.anode,
          "anode",
          this.anodeHealth,
          0
        );
      }
      if (this.cathode) {
        this.drawElectrodeStrip(
          cathodeTopX,
          L.beakerY,
          L.beakerScale,
          this.cathode,
          "cathode",
          1,
          this.cathodePlating
        );
      }
      this.voltmeterGfx.clear();
      const vx = L.voltmeterX - L.voltmeterW / 2;
      const vy = L.voltmeterY - L.voltmeterH / 2;
      this.voltmeterGfx.fillStyle(727335, 0.96);
      this.voltmeterGfx.fillRoundedRect(vx, vy, L.voltmeterW, L.voltmeterH, 8);
      const vmBorder = isLocked ? 15680580 : isRunning || isPowered ? 3462041 : 3718648;
      this.voltmeterGfx.lineStyle(2.5, vmBorder, 1);
      this.voltmeterGfx.strokeRoundedRect(vx, vy, L.voltmeterW, L.voltmeterH, 8);
      this.voltmeterGfx.fillStyle(397337, 1);
      this.voltmeterGfx.fillRoundedRect(vx + 8, vy + 7, L.voltmeterW - 16, L.voltmeterH * 0.52, 5);
      this.bulbGlowGfx.clear();
      const bulbLight = isPowered ? 1 : isRunning ? 0.35 + this.chargeProgress * 0.65 : this.screen === "title" ? 0.25 + Math.sin(this.simTime * 2) * 0.08 : 0;
      if (bulbLight > 0.02) {
        const glowY = L.bulbY - 30 * L.bulbScale;
        const r1 = 88 * L.bulbScale * (0.85 + bulbLight * 0.45);
        const r2 = 46 * L.bulbScale * (0.85 + bulbLight * 0.3);
        this.bulbGlowGfx.fillStyle(this.overclockActive ? 3718648 : 16498468, 0.16 * bulbLight);
        this.bulbGlowGfx.fillCircle(L.bulbX, glowY, r1);
        this.bulbGlowGfx.fillStyle(16707722, 0.38 * bulbLight);
        this.bulbGlowGfx.fillCircle(L.bulbX, glowY, r2);
      }
      this.chargeBarGfx.clear();
      const cbW = L.compact ? 94 : 118;
      const cbH = 12;
      const cbX = L.bulbX - cbW / 2;
      const cbY = L.bulbY + 94 * L.bulbScale + 22;
      this.chargeBarGfx.fillStyle(727335, 0.95);
      this.chargeBarGfx.fillRoundedRect(cbX, cbY, cbW, cbH, 4);
      this.chargeBarGfx.fillStyle(isPowered ? 3462041 : 16498468, 1);
      this.chargeBarGfx.fillRoundedRect(cbX + 2, cbY + 2, (cbW - 4) * this.chargeProgress, cbH - 4, 3);
      this.chargeBarGfx.lineStyle(1, 3718648, 0.7);
      this.chargeBarGfx.strokeRoundedRect(cbX, cbY, cbW, cbH, 4);
      this.chargePctText.setText(`CHARGE ${Math.round(this.chargeProgress * 100)}%`);
      this.thermalGfx.clear();
      const tgW = L.compact ? 94 : 118;
      const tgH = 11;
      const tgX = L.fanX - tgW / 2;
      const tgY = L.fanY + 128 * L.fanScale + 23;
      const tempPct = import_phaser.default.Math.Clamp(
        (this.temperature - AMBIENT_TEMP_C) / (OVERHEAT_TRIP_C - AMBIENT_TEMP_C),
        0,
        1
      );
      const tempColor = this.temperature >= 80 ? 15680580 : this.temperature >= OVERHEAT_WARN_C ? 16096779 : 3462041;
      this.thermalGfx.fillStyle(727335, 0.95);
      this.thermalGfx.fillRoundedRect(tgX, tgY, tgW, tgH, 4);
      this.thermalGfx.fillStyle(tempColor, 1);
      this.thermalGfx.fillRoundedRect(tgX + 2, tgY + 2, (tgW - 4) * tempPct, tgH - 4, 3);
      this.thermalGfx.lineStyle(1, tempColor, 0.8);
      this.thermalGfx.strokeRoundedRect(tgX, tgY, tgW, tgH, 4);
      const eff = this.temperature <= OVERHEAT_WARN_C ? 100 : Math.round(
        import_phaser.default.Math.Clamp(
          100 - (this.temperature - OVERHEAT_WARN_C) / (OVERHEAT_TRIP_C - OVERHEAT_WARN_C) * 58,
          42,
          100
        )
      );
      this.thermalText.setText(`${Math.round(this.temperature)}\xB0C`).setColor(this.temperature >= 80 ? "#f87171" : this.temperature >= OVERHEAT_WARN_C ? "#fbbf24" : "#34d399");
      this.flowRateText.setText(`ION FLOW ${eff}%`);
      this.ocGfx.clear();
      const ox = L.ocX - L.ocW / 2;
      const oy = L.ocY - L.ocH / 2;
      this.ocGfx.fillStyle(this.overclockActive ? 2890504 : 793902, 0.94);
      this.ocGfx.fillRoundedRect(ox, oy, L.ocW, L.ocH, 8);
      const ocBorder = !this.saveData.overclockUnlocked ? 4674921 : this.overclockActive ? 16096779 : 3718648;
      this.ocGfx.lineStyle(2, ocBorder, 1);
      this.ocGfx.strokeRoundedRect(ox, oy, L.ocW, L.ocH, 8);
      this.particleGfx.clear();
      if (isRunning || this.screen === "title") {
        for (const e of this.electrons) {
          const pt = this.samplePolyline(wirePts, e.t);
          this.particleGfx.fillStyle(this.overclockActive ? 16498468 : 3718648, 0.45);
          this.particleGfx.fillCircle(pt.x, pt.y, 7.5);
          this.particleGfx.fillStyle(14742270, 1);
          this.particleGfx.fillCircle(pt.x, pt.y, 3.6);
        }
      }
      if (isRunning) {
        for (const ion of this.ions) {
          const bx = ion.side === "anode" ? L.leftBeakerX : L.rightBeakerX;
          const metalId = ion.side === "anode" ? this.anode : this.cathode;
          if (!metalId) continue;
          const col = METALS[metalId].ionColor;
          const px = bx + ion.x * 78 * L.beakerScale;
          const py = L.beakerY - 20 * L.beakerScale + ion.y * 150 * L.beakerScale;
          this.particleGfx.fillStyle(col, ion.alpha * 0.85);
          this.particleGfx.fillCircle(px, py, 3.5);
        }
        if (this.saltBridgeConnected) {
          for (const bi of this.bridgeIons) {
            const angle = Math.PI * (1 - bi.t);
            const rx = (L.rightBeakerX - L.leftBeakerX) * 0.34;
            const ry = 82 * L.beakerScale;
            const px = L.bridgeX + Math.cos(angle) * rx;
            const py = L.bridgeYConnected + 12 * L.beakerScale - Math.sin(angle) * ry;
            this.particleGfx.fillStyle(bi.kind === "cation" ? 3718648 : 16498468, 0.95);
            this.particleGfx.fillCircle(px, py, 4);
          }
        }
      }
      for (const sp of this.sparkles) {
        const a = 1 - sp.life / sp.maxLife;
        this.particleGfx.fillStyle(16707722, a);
        this.particleGfx.fillCircle(sp.x, sp.y, 3.5 * a + 1.5);
      }
      for (const w of this.windStreaks) {
        const a = 1 - w.life / w.maxLife;
        this.particleGfx.lineStyle(2.5, 8246268, a * 0.85);
        this.particleGfx.lineBetween(w.x, w.y, w.x + 28, w.y);
      }
    }
    drawBeakerLiquid(cx, cy, scale, metal) {
      const liqW = 240 * scale;
      const liqH = 200 * scale;
      const x = cx - liqW / 2;
      const y = cy - 26 * scale;
      const color = metal ? METALS[metal].solutionColor : 3718648;
      const alpha = metal ? METALS[metal].solutionAlpha : 0.14;
      this.liquidGfx.fillStyle(color, alpha);
      this.liquidGfx.fillRoundedRect(x, y, liqW, liqH, { tl: 4, tr: 4, bl: 24 * scale, br: 24 * scale });
      const wave = Math.sin(this.simTime * 3.2) * 2 * scale;
      this.liquidGfx.lineStyle(2, 14742270, 0.48);
      this.liquidGfx.lineBetween(x + 6, y + wave, x + liqW - 6, y - wave);
    }
    drawElectrodeStrip(x, beakerY, scale, metal, side, health, plating) {
      const spec = METALS[metal];
      const baseW = 46 * scale;
      const w = side === "anode" ? baseW * health : baseW * (1 + plating * 0.34);
      const h = 270 * scale;
      const topY = beakerY - 140 * scale;
      this.stripGfx.fillStyle(spec.stripColor, 1);
      this.stripGfx.fillRoundedRect(x - w / 2, topY, w, h, 4);
      this.stripGfx.fillStyle(spec.stripHighlight, 0.55);
      this.stripGfx.fillRect(x - w / 2 + 4 * scale, topY + 6 * scale, w * 0.25, h - 12 * scale);
      if (side === "cathode" && plating > 0.05) {
        const subY = beakerY - 30 * scale;
        const subH = 155 * scale;
        this.stripGfx.lineStyle(3 + plating * 4, spec.stripHighlight, 0.85);
        this.stripGfx.strokeRoundedRect(x - w / 2 - 1, subY, w + 2, subH, 4);
      }
      this.stripGfx.lineStyle(2, spec.stripDark, 1);
      this.stripGfx.strokeRoundedRect(x - w / 2, topY, w, h, 4);
      this.stripGfx.fillStyle(14251842, 1);
      this.stripGfx.fillRoundedRect(x - 16 * scale, topY - 14 * scale, 32 * scale, 22 * scale, 3);
      this.stripGfx.lineStyle(1.5, 16628340, 1);
      this.stripGfx.strokeRoundedRect(x - 16 * scale, topY - 14 * scale, 32 * scale, 22 * scale, 3);
    }
    strokePolyline(gfx, pts) {
      if (pts.length < 2) return;
      gfx.beginPath();
      gfx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        gfx.lineTo(pts[i].x, pts[i].y);
      }
      gfx.strokePath();
    }
    samplePolyline(pts, t) {
      let totalLen = 0;
      const segLens = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const d = import_phaser.default.Math.Distance.Between(pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y);
        segLens.push(d);
        totalLen += d;
      }
      let target = import_phaser.default.Math.Clamp(t, 0, 1) * totalLen;
      for (let i = 0; i < segLens.length; i++) {
        if (target <= segLens[i] || i === segLens.length - 1) {
          const frac = segLens[i] > 0 ? target / segLens[i] : 0;
          return new import_phaser.default.Math.Vector2(
            import_phaser.default.Math.Linear(pts[i].x, pts[i + 1].x, frac),
            import_phaser.default.Math.Linear(pts[i].y, pts[i + 1].y, frac)
          );
        }
        target -= segLens[i];
      }
      return pts[pts.length - 1];
    }
    buildCurrentSaveData() {
      return {
        ...this.saveData,
        bestScore: Math.max(this.saveData.bestScore, this.score),
        currentLevelIndex: this.levelIndex
      };
    }
    buildStateSnapshot() {
      const level = OUTPOST_LEVELS[this.levelIndex];
      return {
        screen: this.screen,
        score: this.score,
        lives: 3,
        levelIndex: this.levelIndex,
        levelName: level.name,
        targetVoltage: level.targetVoltage,
        measuredVoltage: this.measuredVoltage,
        anode: this.anode,
        cathode: this.cathode,
        saltBridgeConnected: this.saltBridgeConnected,
        overclockUnlocked: this.saveData.overclockUnlocked,
        overclockActive: this.overclockActive,
        status: this.status,
        chargeProgress: Math.round(this.chargeProgress * 1e3) / 1e3,
        temperature: Math.round(this.temperature * 10) / 10,
        notesCollected: this.saveData.unlockedNotes.length,
        completedLevels: this.saveData.completedLevels.length,
        player: { x: this.layoutInfo?.benchCenterX ?? 0, y: this.layoutInfo?.beakerY ?? 0 }
      };
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.buildStateSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(stepDt);
          }
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        startGame() {
          self.startGame();
        },
        placeElectrode(side, metal) {
          self.placeElectrode(side, metal);
        },
        toggleSaltBridge() {
          self.toggleSaltBridge();
        },
        pulseFan() {
          self.pulseFan();
        },
        toggleOverclock() {
          self.toggleOverclock();
        }
      };
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 1500))
        ]);
      } catch {
      }
    }
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#0b1622",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [LabScene]
    };
    const game = new import_phaser2.default.Game(config);
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (ev) => {
        ev.preventDefault();
      });
    }
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXhmTGRIQS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvTGFiU2NlbmUudHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9kYXRhL2NoZW1pc3RyeS50cyIsICIuLi9zcmMvam91cm5hbC50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgTGFiU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9MYWJTY2VuZSc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgICAgbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgMTUwMCkpLFxuICAgICAgXSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBQcm9jZWVkIHdpdGggZmFsbGJhY2sgZm9udHMgaWYgZm9udCBsb2FkaW5nIGZhaWxzXG4gICAgfVxuICB9XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMGIxNjIyJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW0xhYlNjZW5lXSxcbiAgfTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbiAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gIGlmIChjYW52YXMpIHtcbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChldikgPT4ge1xuICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICB9KTtcbiAgfVxufVxuXG5ib290KCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgTGFiQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQge1xuICBBTUJJRU5UX1RFTVBfQyxcbiAgTUVUQUxfT1JERVIsXG4gIE1FVEFMUyxcbiAgT1VUUE9TVF9MRVZFTFMsXG4gIE9WRVJIRUFUX1RSSVBfQyxcbiAgT1ZFUkhFQVRfV0FSTl9DLFxuICBjb21wdXRlUmF3Vm9sdGFnZSxcbiAgZXZhbHVhdGVDaXJjdWl0LFxuICBmb3JtYXRWb2x0YWdlLFxufSBmcm9tICcuLi9kYXRhL2NoZW1pc3RyeSc7XG5pbXBvcnQgeyBGaWVsZEpvdXJuYWxVSSB9IGZyb20gJy4uL2pvdXJuYWwnO1xuaW1wb3J0IHsgREVGQVVMVF9TQVZFLCBsb2FkU2F2ZURhdGEsIHJlZ2lzdGVyQXV0b1NhdmUsIHdyaXRlU2F2ZURhdGEgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBDaXJjdWl0U3RhdHVzLCBHYW1lU3RhdGVTbmFwc2hvdCwgTWV0YWxJZCwgU2F2ZURhdGEsIFNsb3RTaWRlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgRWxlY3Ryb25QYXJ0aWNsZSB7XG4gIHQ6IG51bWJlcjsgLy8gMC4uMSBhbG9uZyBjb3BwZXIgd2lyZSBwYXRoXG4gIHNwZWVkOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBJb25QYXJ0aWNsZSB7XG4gIHNpZGU6IFNsb3RTaWRlO1xuICB4OiBudW1iZXI7IC8vIGxvY2FsIG9mZnNldCBpbnNpZGUgbGlxdWlkICgtMS4uMSlcbiAgeTogbnVtYmVyOyAvLyBsb2NhbCBvZmZzZXQgaW5zaWRlIGxpcXVpZCAoMC4uMSlcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEJyaWRnZUlvblBhcnRpY2xlIHtcbiAga2luZDogJ2NhdGlvbicgfCAnYW5pb24nOyAvLyBLKyBtb3ZlcyByaWdodCwgTk8zLSBtb3ZlcyBsZWZ0XG4gIHQ6IG51bWJlcjsgLy8gMC4uMSBhbG9uZyBVLXR1YmVcbn1cblxuaW50ZXJmYWNlIFdpbmRTdHJlYWsge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTcGFya2xlUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBUcmF5Q2FyZCB7XG4gIG1ldGFsOiBNZXRhbElkO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHN0cmlwR2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHN5bWJvbFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBlMFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBiYWRnZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB3OiBudW1iZXI7XG4gIGg6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEJlbmNoTGF5b3V0IHtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG4gIGNvbXBhY3Q6IGJvb2xlYW47XG4gIHRvcEJhckg6IG51bWJlcjtcbiAgdHJheVk6IG51bWJlcjtcbiAgdHJheUg6IG51bWJlcjtcbiAgYmVuY2hDZW50ZXJYOiBudW1iZXI7XG4gIGxlZnRCZWFrZXJYOiBudW1iZXI7XG4gIHJpZ2h0QmVha2VyWDogbnVtYmVyO1xuICBiZWFrZXJZOiBudW1iZXI7XG4gIGJlYWtlclNjYWxlOiBudW1iZXI7XG4gIHZvbHRtZXRlclg6IG51bWJlcjtcbiAgdm9sdG1ldGVyWTogbnVtYmVyO1xuICB2b2x0bWV0ZXJXOiBudW1iZXI7XG4gIHZvbHRtZXRlckg6IG51bWJlcjtcbiAgYnVsYlg6IG51bWJlcjtcbiAgYnVsYlk6IG51bWJlcjtcbiAgYnVsYlNjYWxlOiBudW1iZXI7XG4gIGZhblg6IG51bWJlcjtcbiAgZmFuWTogbnVtYmVyO1xuICBmYW5TY2FsZTogbnVtYmVyO1xuICBvY1g6IG51bWJlcjtcbiAgb2NZOiBudW1iZXI7XG4gIG9jVzogbnVtYmVyO1xuICBvY0g6IG51bWJlcjtcbiAgYnJpZGdlWDogbnVtYmVyO1xuICBicmlkZ2VZQ29ubmVjdGVkOiBudW1iZXI7XG4gIGJyaWRnZVlEaXNjb25uZWN0ZWQ6IG51bWJlcjtcbiAgYnJpZGdlU2NhbGVYOiBudW1iZXI7XG4gIGJyaWRnZVNjYWxlWTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgTGFiU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICAvLyBQZXJzaXN0ZW50IHNhdmUgJiBwcm9ncmVzc2lvblxuICBwcml2YXRlIHNhdmVEYXRhOiBTYXZlRGF0YSA9IHsgLi4uREVGQVVMVF9TQVZFLCB1bmxvY2tlZE5vdGVzOiBbXSwgY29tcGxldGVkTGV2ZWxzOiBbXSB9O1xuICBwcml2YXRlIHVuc3Vic2NyaWJlQXV0b1NhdmU6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGF1ZGlvITogTGFiQXVkaW87XG4gIHByaXZhdGUgam91cm5hbCE6IEZpZWxkSm91cm5hbFVJO1xuXG4gIC8vIEdhbWUgc2NyZWVuICYgY2lyY3VpdCBzdGF0ZVxuICBwcml2YXRlIHNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3ZlcicgPSAndGl0bGUnO1xuICBwcml2YXRlIGxldmVsSW5kZXggPSAwO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBhbm9kZTogTWV0YWxJZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGNhdGhvZGU6IE1ldGFsSWQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzYWx0QnJpZGdlQ29ubmVjdGVkID0gZmFsc2U7XG4gIHByaXZhdGUgb3ZlcmNsb2NrQWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgc2VsZWN0ZWRNZXRhbDogTWV0YWxJZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHN0YXR1czogQ2lyY3VpdFN0YXR1cyA9ICdpbmNvbXBsZXRlJztcbiAgcHJpdmF0ZSBzdGF0dXNSZWFzb24gPSAnUGxhY2UgbWV0YWwgc3RyaXBzIGluIGJvdGggQW5vZGUgKFx1MjIxMikgYW5kIENhdGhvZGUgKCspIGJlYWtlcnMuJztcbiAgcHJpdmF0ZSBtZWFzdXJlZFZvbHRhZ2U6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIC8vIExpdmUgc2ltdWxhdGlvbiBzdGF0ZVxuICBwcml2YXRlIGNoYXJnZVByb2dyZXNzID0gMDsgLy8gMC4uMVxuICBwcml2YXRlIHRlbXBlcmF0dXJlID0gQU1CSUVOVF9URU1QX0M7XG4gIHByaXZhdGUgZmFuU3BpblNwZWVkID0gMC42OyAvLyByYWQvc2VjXG4gIHByaXZhdGUgZmFuQm9vc3RUaW1lciA9IDA7XG4gIHByaXZhdGUgYW5vZGVIZWFsdGggPSAxLjA7IC8vIHNocmlua3MgMS4wIC0+IDAuNTYgZHVyaW5nIG94aWRhdGlvblxuICBwcml2YXRlIGNhdGhvZGVQbGF0aW5nID0gMC4wOyAvLyB0aGlja2VucyAwLjAgLT4gMS4wIGR1cmluZyByZWR1Y3Rpb25cbiAgcHJpdmF0ZSBsb2NrRmxhc2hUaW1lciA9IDA7XG4gIHByaXZhdGUgc2ltVGltZSA9IDA7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgaGludFZpc2libGUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0TmV3bHlVbmxvY2tlZE5vdGVzOiBNZXRhbElkW10gPSBbXTtcbiAgcHJpdmF0ZSBqdXN0VW5sb2NrZWRPdmVyY2xvY2sgPSBmYWxzZTtcblxuICAvLyBQYXJ0aWNsZXNcbiAgcHJpdmF0ZSBlbGVjdHJvbnM6IEVsZWN0cm9uUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIGlvbnM6IElvblBhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBicmlkZ2VJb25zOiBCcmlkZ2VJb25QYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgd2luZFN0cmVha3M6IFdpbmRTdHJlYWtbXSA9IFtdO1xuICBwcml2YXRlIHNwYXJrbGVzOiBTcGFya2xlUGFydGljbGVbXSA9IFtdO1xuXG4gIC8vIERyYWdnaW5nIHN0YXRlXG4gIHByaXZhdGUgZHJhZ2dpbmdNZXRhbDogTWV0YWxJZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdHaG9zdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZHJhZ0dob3N0R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGRyYWdHaG9zdFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBMYXlvdXQgY2FjaGVcbiAgcHJpdmF0ZSBsYXlvdXRJbmZvITogQmVuY2hMYXlvdXQ7XG5cbiAgLy8gVmlzdWFsIERpc3BsYXkgT2JqZWN0c1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgd29ya2JlbmNoR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHdpcmVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbGlxdWlkR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHN0cmlwR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBhcnRpY2xlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGxlZnRCZWFrZXJTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcmlnaHRCZWFrZXJTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc2FsdEJyaWRnZVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBidWxiR2xvd0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBidWxiU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGZhblNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcblxuICAvLyBJbnRlcmFjdGl2ZSBoaXQgem9uZXNcbiAgcHJpdmF0ZSBsZWZ0QmVha2VyWm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICBwcml2YXRlIHJpZ2h0QmVha2VyWm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICBwcml2YXRlIHNhbHRCcmlkZ2Vab25lITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG4gIHByaXZhdGUgZmFuWm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICBwcml2YXRlIG9jWm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuXG4gIC8vIER5bmFtaWMgTGFiZWxzICYgTWV0ZXJzXG4gIHByaXZhdGUgdG9wQmFyR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHN0YXRpb25UaXRsZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0YXJnZXRWb2x0VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHByb2dyZXNzVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN0YXR1c0Jhbm5lckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzdGF0dXNCYW5uZXJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gVG9wIEhVRCBidXR0b25zXG4gIHByaXZhdGUgbm90ZXNCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG5vdGVzQnRuTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBoaW50QnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBhdWRpb0J0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgYXVkaW9CdG5MYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHJlc2V0QnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICAvLyBWb2x0bWV0ZXIgcmVhZG91dFxuICBwcml2YXRlIHZvbHRtZXRlckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB2b2x0TWFpblRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB2b2x0Rm9ybXVsYVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB2b2x0U3RhdHVzVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIEJlYWtlciBsYWJlbHNcbiAgcHJpdmF0ZSBsZWZ0U2xvdFRpdGxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbGVmdFNsb3RTdWIhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSByaWdodFNsb3RUaXRsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHJpZ2h0U2xvdFN1YiE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGJyaWRnZVByb21wdFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBPdXRwb3N0IGJ1bGIgJiBDaGFyZ2UgYmFyXG4gIHByaXZhdGUgYnVsYkxhYmVsVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGNoYXJnZUJhckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjaGFyZ2VQY3RUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gQ29vbGluZyBmYW4gJiBUaGVybWFsIGdhdWdlXG4gIHByaXZhdGUgZmFuTGFiZWxUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdGhlcm1hbEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0aGVybWFsVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGZsb3dSYXRlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIE92ZXJjbG9jayBwYW5lbFxuICBwcml2YXRlIG9jR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG9jVGl0bGVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgb2NTdGF0ZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBFbGVjdHJvZGUgdHJheVxuICBwcml2YXRlIHRyYXlHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdHJheUNhcmRzOiBUcmF5Q2FyZFtdID0gW107XG5cbiAgLy8gVGl0bGUgT3ZlcmxheSAoaW4tY2FudmFzIG92ZXIgbGl2ZSB3b3JrYmVuY2gpXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB0aXRsZUJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRpdGxlSGVhZGVyITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdGl0bGVTdWIhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0aXRsZURlc2MhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdGFydEJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgc3RhcnRCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzdGFydEJ0blRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBWaWN0b3J5IC8gT3V0cG9zdCBQb3dlcmVkIE92ZXJsYXlcbiAgcHJpdmF0ZSB2aWN0b3J5T3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgdmljdG9yeUJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHZpY3RvcnlUaXRsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHZpY3RvcnlTdWIhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB2aWN0b3J5Tm90ZXNUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdmljdG9yeUJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgdmljdG9yeUJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHZpY3RvcnlCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gUmVzaXplIGhhbmRsZXIgcmVmIGZvciBjbGVhbnVwXG4gIHByaXZhdGUgYm91bmRSZXNpemVIYW5kbGVyITogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuICBwcml2YXRlIGdhbWVwYWRQb2xsQ29vbGRvd24gPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCdMYWJTY2VuZScpO1xuICB9XG5cbiAgcHVibGljIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMubGV2ZWxJbmRleCA9IDA7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5hbm9kZSA9IG51bGw7XG4gICAgdGhpcy5jYXRob2RlID0gbnVsbDtcbiAgICB0aGlzLnNhbHRCcmlkZ2VDb25uZWN0ZWQgPSBmYWxzZTtcbiAgICB0aGlzLm92ZXJjbG9ja0FjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuc2VsZWN0ZWRNZXRhbCA9IG51bGw7XG4gICAgdGhpcy5zdGF0dXMgPSAnaW5jb21wbGV0ZSc7XG4gICAgdGhpcy5jaGFyZ2VQcm9ncmVzcyA9IDA7XG4gICAgdGhpcy50ZW1wZXJhdHVyZSA9IEFNQklFTlRfVEVNUF9DO1xuICAgIHRoaXMuZmFuU3BpblNwZWVkID0gMC42O1xuICAgIHRoaXMuZmFuQm9vc3RUaW1lciA9IDA7XG4gICAgdGhpcy5hbm9kZUhlYWx0aCA9IDEuMDtcbiAgICB0aGlzLmNhdGhvZGVQbGF0aW5nID0gMC4wO1xuICAgIHRoaXMubG9ja0ZsYXNoVGltZXIgPSAwO1xuICAgIHRoaXMuc2ltVGltZSA9IDA7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmhpbnRWaXNpYmxlID0gZmFsc2U7XG4gICAgdGhpcy5kcmFnZ2luZ01ldGFsID0gbnVsbDtcbiAgICB0aGlzLnRyYXlDYXJkcyA9IFtdO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdsYWJfd29ya2JlbmNoJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9sYWJfd29ya2JlbmNoLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmVha2VyJywgJ2Fzc2V0cy9zcHJpdGVzL2JlYWtlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NhbHRfYnJpZGdlJywgJ2Fzc2V0cy9zcHJpdGVzL3NhbHRfYnJpZGdlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY29vbGluZ19mYW4nLCAnYXNzZXRzL3Nwcml0ZXMvY29vbGluZ19mYW4ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdvdXRwb3N0X2J1bGInLCAnYXNzZXRzL3Nwcml0ZXMvb3V0cG9zdF9idWxiLnBuZycpO1xuXG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdsYWJfYmdtJywgJ2Fzc2V0cy9hdWRpby9sYWJfYmdtLm1wMycpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnYmVha2VyX2NsaW5rJywgJ2Fzc2V0cy9hdWRpby9iZWFrZXJfY2xpbmsud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCd3aXJlX3NuYXAnLCAnYXNzZXRzL2F1ZGlvL3dpcmVfc25hcC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ2Zhbl93aGlycicsICdhc3NldHMvYXVkaW8vZmFuX3doaXJyLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc3VjY2Vzc19jaGltZScsICdhc3NldHMvYXVkaW8vc3VjY2Vzc19jaGltZS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ2xvY2tfYnV6eicsICdhc3NldHMvYXVkaW8vbG9ja19idXp6LndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnb3ZlcmNsb2NrX29uJywgJ2Fzc2V0cy9hdWRpby9vdmVyY2xvY2tfb24ud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCd1aV9jbGljaycsICdhc3NldHMvYXVkaW8vdWlfY2xpY2sud2F2Jyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgTGFiQXVkaW8odGhpcywgZmFsc2UpO1xuICAgIHRoaXMuam91cm5hbCA9IG5ldyBGaWVsZEpvdXJuYWxVSSgoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpX2NsaWNrJywgMC40NSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmluaXRQYXJ0aWNsZXMoKTtcbiAgICB0aGlzLmJ1aWxkRGlzcGxheU9iamVjdHMoKTtcbiAgICB0aGlzLnNldHVwSW5wdXRzKCk7XG5cbiAgICB0aGlzLmJvdW5kUmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgaWYgKCF0aGlzLnNjZW5lIHx8ICF0aGlzLnNjZW5lLmlzQWN0aXZlKCkpIHJldHVybjtcbiAgICAgIHRoaXMuYXBwbHlMYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLmJvdW5kUmVzaXplSGFuZGxlcik7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmJvdW5kUmVzaXplSGFuZGxlcik7XG4gICAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmU/LigpO1xuICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gbnVsbDtcbiAgICAgIHRoaXMuYXVkaW8/LmRlc3Ryb3koKTtcbiAgICAgIHRoaXMuam91cm5hbD8uY2xvc2UoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYXBwbHlMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMucmVmcmVzaFVJKCk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuXG4gICAgLy8gSHlkcmF0ZSBzYXZlZCBwcm9ncmVzc2lvbiBhc3luY2hyb25vdXNseSB3aXRob3V0IGJsb2NraW5nIGJvb3RcbiAgICBsb2FkU2F2ZURhdGEoKS50aGVuKChsb2FkZWQpID0+IHtcbiAgICAgIGlmICghdGhpcy5zY2VuZSB8fCAhdGhpcy5zY2VuZS5pc0FjdGl2ZSgpKSByZXR1cm47XG4gICAgICB0aGlzLnNhdmVEYXRhID0gbG9hZGVkO1xuICAgICAgdGhpcy5zY29yZSA9IGxvYWRlZC5iZXN0U2NvcmU7XG4gICAgICB0aGlzLmF1ZGlvLnNldE11dGVkKGxvYWRlZC5tdXRlZCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgbG9hZGVkLmN1cnJlbnRMZXZlbEluZGV4ID4gMCkge1xuICAgICAgICB0aGlzLmxldmVsSW5kZXggPSBNYXRoLm1pbihsb2FkZWQuY3VycmVudExldmVsSW5kZXgsIE9VVFBPU1RfTEVWRUxTLmxlbmd0aCAtIDEpO1xuICAgICAgfVxuICAgICAgdGhpcy5yZWZyZXNoVUkoKTtcbiAgICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gdGhpcy5idWlsZEN1cnJlbnRTYXZlRGF0YSgpKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdFBhcnRpY2xlcygpOiB2b2lkIHtcbiAgICB0aGlzLmVsZWN0cm9ucyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTY7IGkrKykge1xuICAgICAgdGhpcy5lbGVjdHJvbnMucHVzaCh7IHQ6IGkgLyAxNiwgc3BlZWQ6IDAuMjQgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5pb25zID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyNDsgaSsrKSB7XG4gICAgICB0aGlzLmlvbnMucHVzaCh7XG4gICAgICAgIHNpZGU6IGkgJSAyID09PSAwID8gJ2Fub2RlJyA6ICdjYXRob2RlJyxcbiAgICAgICAgeDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMS40LFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4yNSxcbiAgICAgICAgdnk6IC0wLjE1IC0gTWF0aC5yYW5kb20oKSAqIDAuMixcbiAgICAgICAgYWxwaGE6IDAuNSArIE1hdGgucmFuZG9tKCkgKiAwLjUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmJyaWRnZUlvbnMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEwOyBpKyspIHtcbiAgICAgIHRoaXMuYnJpZGdlSW9ucy5wdXNoKHtcbiAgICAgICAga2luZDogaSAlIDIgPT09IDAgPyAnY2F0aW9uJyA6ICdhbmlvbicsXG4gICAgICAgIHQ6IChpIC8gMTApICUgMSxcbiAgICAgIH0pO1xuICAgIH1cbiAgICB0aGlzLndpbmRTdHJlYWtzID0gW107XG4gICAgdGhpcy5zcGFya2xlcyA9IFtdO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZERpc3BsYXlPYmplY3RzKCk6IHZvaWQge1xuICAgIC8vIDEuIEJhY2tncm91bmQgaW1hZ2VcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnbGFiX3dvcmtiZW5jaCcpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyAyLiBXb3JrYmVuY2ggZGVjayAvIHN1YnRsZSBmcmFtaW5nIGdyYXBoaWNzXG4gICAgdGhpcy53b3JrYmVuY2hHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEpO1xuXG4gICAgLy8gMy4gQ29wcGVyIHdpcmVzICYgYW5pbWF0ZWQgZWxlY3Ryb24gcHVsc2VzXG4gICAgdGhpcy53aXJlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzKTtcblxuICAgIC8vIDQuIEVsZWN0cm9seXRlIGxpcXVpZCAmIHN0cmlwcyBiZWhpbmQgZnJvbnQgYmVha2VyIGdsYXNzXG4gICAgdGhpcy5saXF1aWRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUpO1xuICAgIHRoaXMuc3RyaXBHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDYpO1xuXG4gICAgLy8gNS4gR2xhc3MgYmVha2VycyAoc2VtaS10cmFuc3BhcmVudCBzbyBsaXF1aWQgJiBzdHJpcHMgc2hvdyBpbnNpZGUgY2xlYW5seSlcbiAgICB0aGlzLmxlZnRCZWFrZXJTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYmVha2VyJykuc2V0T3JpZ2luKDAuNSwgMC42NSkuc2V0QWxwaGEoMC44NCkuc2V0RGVwdGgoOCk7XG4gICAgdGhpcy5yaWdodEJlYWtlclNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdiZWFrZXInKS5zZXRPcmlnaW4oMC41LCAwLjY1KS5zZXRBbHBoYSgwLjg0KS5zZXREZXB0aCg4KTtcblxuICAgIC8vIDYuIFNhbHQgYnJpZGdlXG4gICAgdGhpcy5zYWx0QnJpZGdlU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3NhbHRfYnJpZGdlJykuc2V0T3JpZ2luKDAuNSwgMC43Mikuc2V0RGVwdGgoOSk7XG5cbiAgICAvLyA3LiBQYXJ0aWNsZSBvdmVybGF5IChpb25zLCBlbGVjdHJvbnMsIHNwYXJrcywgY29vbGluZyB3aW5kKVxuICAgIHRoaXMucGFydGljbGVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDExKTtcblxuICAgIC8vIDguIE91dHBvc3QgQnVsYiAmIEdsb3dcbiAgICB0aGlzLmJ1bGJHbG93R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg3KTtcbiAgICB0aGlzLmJ1bGJTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnb3V0cG9zdF9idWxiJykuc2V0T3JpZ2luKDAuNSwgMC43Mikuc2V0RGVwdGgoOCk7XG5cbiAgICAvLyA5LiBDb29saW5nIEZhblxuICAgIHRoaXMuZmFuU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2Nvb2xpbmdfZmFuJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCg4KTtcblxuICAgIC8vIDEwLiBWb2x0bWV0ZXIgcGFuZWwgKGFib3ZlIGNvcHBlciB3aXJlICYgZWxlY3Ryb24gcGFydGljbGVzIHNvIHdpcmVzIGVudGVyL2V4aXQgY2xlYW5seSlcbiAgICB0aGlzLnZvbHRtZXRlckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTMpO1xuICAgIHRoaXMudm9sdE1haW5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICctLS0gVicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzI4cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMzhiZGY4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDE0KTtcbiAgICB0aGlzLnZvbHRGb3JtdWxhVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnRVx1MDBCMGNlbGwgPSBFXHUwMEIwY2F0aCBcdTIyMTIgRVx1MDBCMGFuJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGNvbG9yOiAnIzk0YTNiOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgxNCk7XG4gICAgdGhpcy52b2x0U3RhdHVzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU1RBTkRCWScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjU5ZTBiJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDE0KTtcblxuICAgIC8vIDExLiBCZWFrZXIgbGFiZWxzICYgU2FsdCBCcmlkZ2UgcHJvbXB0XG4gICAgdGhpcy5sZWZ0U2xvdFRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdBTk9ERSAoXHUyMjEyKSBPWElEQVRJT04nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzdkZDNmYycsXG4gICAgICAgIHN0cm9rZTogJyMwNzExMWInLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMik7XG4gICAgdGhpcy5sZWZ0U2xvdFN1YiA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnRHJvcCBvciBUYXAgU3RyaXAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6ICcjY2JkNWUxJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA3MTExYicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDEyKTtcblxuICAgIHRoaXMucmlnaHRTbG90VGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0NBVEhPREUgKCspIFJFRFVDVElPTicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmJiZjI0JyxcbiAgICAgICAgc3Ryb2tlOiAnIzA3MTExYicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDEyKTtcbiAgICB0aGlzLnJpZ2h0U2xvdFN1YiA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnRHJvcCBvciBUYXAgU3RyaXAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6ICcjY2JkNWUxJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA3MTExYicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDEyKTtcblxuICAgIHRoaXMuYnJpZGdlUHJvbXB0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnVEFQIFRPIENPTk5FQ1QgU0FMVCBCUklER0UnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzdkZDNmYycsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMwYjFjMmNlZScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMyB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMTMpO1xuXG4gICAgLy8gMTIuIE91dHBvc3QgQnVsYiBsYWJlbCAmIENoYXJnZSBCYXJcbiAgICB0aGlzLmJ1bGJMYWJlbFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ09VVFBPU1QgTE9BRCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmRlNjhhJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA3MTExYicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDEyKTtcbiAgICB0aGlzLmNoYXJnZUJhckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTIpO1xuICAgIHRoaXMuY2hhcmdlUGN0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQ0hBUkdFIDAlJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGNvbG9yOiAnI2UyZThmMCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMyk7XG5cbiAgICAvLyAxMy4gQ29vbGluZyBGYW4gbGFiZWwgJiBUaGVybWFsIGdhdWdlXG4gICAgdGhpcy5mYW5MYWJlbFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0NPT0xJTkcgRkFOIChUQVApJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM3ZGQzZmMnLFxuICAgICAgICBzdHJva2U6ICcjMDcxMTFiJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMTIpO1xuICAgIHRoaXMudGhlcm1hbEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTIpO1xuICAgIHRoaXMudGhlcm1hbFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJzI0XHUwMEIwQycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyMzNGQzOTknLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMTMpO1xuICAgIHRoaXMuZmxvd1JhdGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdJT04gRkxPVyAxMDAlJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNhNWYzZmMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMTMpO1xuXG4gICAgLy8gMTQuIE92ZXJjbG9jayBDaXJjdWl0IE1vZHVsZVxuICAgIHRoaXMub2NHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEwKTtcbiAgICB0aGlzLm9jVGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdPVkVSQ0xPQ0sgXHUwMEQ3MS4yNScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjOTRhM2I4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDEyKTtcbiAgICB0aGlzLm9jU3RhdGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdMT0NLRUQgKDAvNSBOT1RFUyknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMHB4JyxcbiAgICAgICAgY29sb3I6ICcjNjQ3NDhiJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDEyKTtcblxuICAgIC8vIDE1LiBUb3AgSFVEIEJhclxuICAgIHRoaXMudG9wQmFyR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyMCk7XG4gICAgdGhpcy5zdGF0aW9uVGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTVE4tMDE6IFdFQVRIRVIgQkVBQ09OJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNlMGYyZmUnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldERlcHRoKDIyKTtcbiAgICB0aGlzLnRhcmdldFZvbHRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdUQVJHRVQ6ICsxLjEwIFYnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZiYmYyNCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgyMik7XG4gICAgdGhpcy5wcm9ncmVzc1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ09VVFBPU1QgMS82Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnIzdkZDNmYycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMjIpO1xuXG4gICAgLy8gVG9wIEhVRCBCdXR0b25zXG4gICAgY29uc3Qgbm90ZXNCdG5CdWlsdCA9IHRoaXMuY3JlYXRlSHVkQnV0dG9uKCdOT1RFUyAwLzUnLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpX2NsaWNrJywgMC40NSk7XG4gICAgICB0aGlzLmpvdXJuYWwudG9nZ2xlKHRoaXMuc2F2ZURhdGEudW5sb2NrZWROb3RlcywgdGhpcy5zYXZlRGF0YS5vdmVyY2xvY2tVbmxvY2tlZCk7XG4gICAgfSk7XG4gICAgdGhpcy5ub3Rlc0J0biA9IG5vdGVzQnRuQnVpbHQuY29udGFpbmVyO1xuICAgIHRoaXMubm90ZXNCdG5MYWJlbCA9IG5vdGVzQnRuQnVpbHQubGFiZWw7XG5cbiAgICBjb25zdCBoaW50QnRuQnVpbHQgPSB0aGlzLmNyZWF0ZUh1ZEJ1dHRvbignSElOVCcsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgndWlfY2xpY2snLCAwLjQ1KTtcbiAgICAgIHRoaXMuaGludFZpc2libGUgPSAhdGhpcy5oaW50VmlzaWJsZTtcbiAgICAgIHRoaXMucmVmcmVzaFVJKCk7XG4gICAgfSk7XG4gICAgdGhpcy5oaW50QnRuID0gaGludEJ0bkJ1aWx0LmNvbnRhaW5lcjtcblxuICAgIGNvbnN0IGF1ZGlvQnRuQnVpbHQgPSB0aGlzLmNyZWF0ZUh1ZEJ1dHRvbignU0ZYIE9OJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc2F2ZURhdGEubXV0ZWQgPSBtdXRlZDtcbiAgICAgIHdyaXRlU2F2ZURhdGEodGhpcy5zYXZlRGF0YSk7XG4gICAgICB0aGlzLnJlZnJlc2hVSSgpO1xuICAgIH0pO1xuICAgIHRoaXMuYXVkaW9CdG4gPSBhdWRpb0J0bkJ1aWx0LmNvbnRhaW5lcjtcbiAgICB0aGlzLmF1ZGlvQnRuTGFiZWwgPSBhdWRpb0J0bkJ1aWx0LmxhYmVsO1xuXG4gICAgY29uc3QgcmVzZXRCdG5CdWlsdCA9IHRoaXMuY3JlYXRlSHVkQnV0dG9uKCdDTEVBUicsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgndWlfY2xpY2snLCAwLjQ1KTtcbiAgICAgIHRoaXMuY2xlYXJCZW5jaCgpO1xuICAgIH0pO1xuICAgIHRoaXMucmVzZXRCdG4gPSByZXNldEJ0bkJ1aWx0LmNvbnRhaW5lcjtcblxuICAgIC8vIDE2LiBTdGF0dXMgRGlhZ25vc3RpYyBCYW5uZXJcbiAgICB0aGlzLnN0YXR1c0Jhbm5lckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTgpO1xuICAgIHRoaXMuc3RhdHVzQmFubmVyVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCB0aGlzLnN0YXR1c1JlYXNvbiwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNlMGYyZmUnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMTkpO1xuXG4gICAgLy8gMTcuIEJvdHRvbSBFbGVjdHJvZGUgVHJheVxuICAgIHRoaXMudHJheUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTUpO1xuICAgIHRoaXMuYnVpbGRFbGVjdHJvZGVUcmF5KCk7XG5cbiAgICAvLyAxOC4gSW50ZXJhY3RpdmUgWm9uZXMgKGJlYWtlcnMsIHNhbHQgYnJpZGdlLCBmYW4sIG92ZXJjbG9jaylcbiAgICB0aGlzLmxlZnRCZWFrZXJab25lID0gdGhpcy5hZGQuem9uZSgwLCAwLCAxNDAsIDE3MCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pLnNldERlcHRoKDE0KTtcbiAgICB0aGlzLnJpZ2h0QmVha2VyWm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgMTQwLCAxNzApLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KS5zZXREZXB0aCgxNCk7XG4gICAgdGhpcy5zYWx0QnJpZGdlWm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgMTUwLCAxMTApLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KS5zZXREZXB0aCgxNCk7XG4gICAgdGhpcy5mYW5ab25lID0gdGhpcy5hZGQuem9uZSgwLCAwLCAxMjAsIDEyMCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pLnNldERlcHRoKDE0KTtcbiAgICB0aGlzLm9jWm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgMTQwLCA4MCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pLnNldERlcHRoKDE0KTtcblxuICAgIC8vIDE5LiBEcmFnIEdob3N0XG4gICAgdGhpcy5kcmFnR2hvc3QgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNDApLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuZHJhZ0dob3N0R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmRyYWdHaG9zdFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMGYxNzJhJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLmRyYWdHaG9zdC5hZGQoW3RoaXMuZHJhZ0dob3N0R2Z4LCB0aGlzLmRyYWdHaG9zdFRleHRdKTtcblxuICAgIC8vIDIwLiBUaXRsZSBPdmVybGF5ICYgVmljdG9yeSBPdmVybGF5XG4gICAgdGhpcy5idWlsZFRpdGxlT3ZlcmxheSgpO1xuICAgIHRoaXMuYnVpbGRWaWN0b3J5T3ZlcmxheSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVIdWRCdXR0b24oXG4gICAgdGV4dDogc3RyaW5nLFxuICAgIG9uQ2xpY2s6ICgpID0+IHZvaWQsXG4gICk6IHsgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyOyBiZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzOyBsYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQgfSB7XG4gICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDIzKTtcbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgdGV4dCwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNlMGYyZmUnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIGNvbnRhaW5lci5hZGQoW2JnLCBsYWJlbF0pO1xuICAgIGNvbnRhaW5lci5zZXRTaXplKDg4LCAzNCk7XG4gICAgY29udGFpbmVyLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSByZXR1cm47XG4gICAgICBvbkNsaWNrKCk7XG4gICAgfSk7XG4gICAgY29udGFpbmVyLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgIGxhYmVsLnNldENvbG9yKCcjMzhiZGY4Jyk7XG4gICAgfSk7XG4gICAgY29udGFpbmVyLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgbGFiZWwuc2V0Q29sb3IoJyNlMGYyZmUnKTtcbiAgICB9KTtcbiAgICByZXR1cm4geyBjb250YWluZXIsIGJnLCBsYWJlbCB9O1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEVsZWN0cm9kZVRyYXkoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBtZXRhbCBvZiBNRVRBTF9PUkRFUikge1xuICAgICAgY29uc3Qgc3BlYyA9IE1FVEFMU1ttZXRhbF07XG4gICAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTcpO1xuICAgICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3Qgc3RyaXBHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3Qgc3ltYm9sVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIC0xMCwgYCR7c3BlYy5pZH1gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZjhmYWZjJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgICBjb25zdCBlMFRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAxMiwgZm9ybWF0Vm9sdGFnZShzcGVjLmUwKSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiBzcGVjLmUwID49IDAgPyAnI2ZiYmYyNCcgOiAnIzdkZDNmYycsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgICAgY29uc3QgYmFkZ2VUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMjgsIHNwZWMuaW9uRm9ybXVsYSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzk0YTNiOCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgICBjb250YWluZXIuYWRkKFtiZywgc3RyaXBHZngsIHN5bWJvbFRleHQsIGUwVGV4dCwgYmFkZ2VUZXh0XSk7XG4gICAgICBjb25zdCBjYXJkOiBUcmF5Q2FyZCA9IHtcbiAgICAgICAgbWV0YWwsXG4gICAgICAgIGNvbnRhaW5lcixcbiAgICAgICAgYmcsXG4gICAgICAgIHN0cmlwR2Z4LFxuICAgICAgICBzeW1ib2xUZXh0LFxuICAgICAgICBlMFRleHQsXG4gICAgICAgIGJhZGdlVGV4dCxcbiAgICAgICAgdzogMTEyLFxuICAgICAgICBoOiA3MixcbiAgICAgIH07XG4gICAgICBjb250YWluZXIuc2V0U2l6ZShjYXJkLncsIGNhcmQuaCk7XG4gICAgICBjb250YWluZXIuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgICBjb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc3RhdHVzID09PSAncG93ZXJlZCcpIHJldHVybjtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpX2NsaWNrJywgMC40KTtcbiAgICAgICAgdGhpcy5zZWxlY3RlZE1ldGFsID0gbWV0YWw7XG4gICAgICAgIHRoaXMuZHJhZ2dpbmdNZXRhbCA9IG1ldGFsO1xuICAgICAgICB0aGlzLnNob3dEcmFnR2hvc3QobWV0YWwsIHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgICAgdGhpcy5yZWZyZXNoVHJheUNhcmRzKCk7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy50cmF5Q2FyZHMucHVzaChjYXJkKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVGl0bGVPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDUwKTtcbiAgICB0aGlzLnRpdGxlQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMudGl0bGVIZWFkZXIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTc2LCAnVk9MVEFJQyBDSVJDVUlUIExBQicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzQycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZTBmMmZlJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA3MTMxZScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLnRpdGxlU3ViID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0zMiwgJ09GRi1HUklEIEVMRUNUUk9DSEVNSVNUUlkgV09SS0JFTkNIJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZiYmYyNCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy50aXRsZURlc2MgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIDAsXG4gICAgICAgIDE0LFxuICAgICAgICAnUGFpciBtZXRhbCBoYWxmLWNlbGxzIChFXHUwMEIwY2VsbCA9IEVcdTAwQjBjYXRob2RlIFx1MjIxMiBFXHUwMEIwYW5vZGUpICYgY29ubmVjdCB0aGUgS05PXHUyMDgzIHNhbHQgYnJpZGdlXFxudG8gcG93ZXIgcmVtb3RlIHJlc2VhcmNoIG91dHBvc3RzLiBUYXAgdGhlIGNvb2xpbmcgZmFuIGR1cmluZyB0aGVybWFsIHN1cmdlcy4nLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgICAgY29sb3I6ICcjY2JkNWUxJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgbGluZVNwYWNpbmc6IDUsXG4gICAgICAgIH0sXG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMuc3RhcnRCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoMCwgODYpO1xuICAgIHRoaXMuc3RhcnRCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5zdGFydEJ0blRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0VOVEVSIExBQicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMDcxMzFlJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLnN0YXJ0QnRuLmFkZChbdGhpcy5zdGFydEJ0bkJnLCB0aGlzLnN0YXJ0QnRuVGV4dF0pO1xuICAgIHRoaXMuc3RhcnRCdG4uc2V0U2l6ZSgyMjAsIDU0KTtcbiAgICB0aGlzLnN0YXJ0QnRuLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLnN0YXJ0QnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMuc3RhcnRHYW1lKCkpO1xuICAgIHRoaXMuc3RhcnRCdG4ub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4gdGhpcy5kcmF3U3RhcnRCdXR0b24odHJ1ZSkpO1xuICAgIHRoaXMuc3RhcnRCdG4ub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB0aGlzLmRyYXdTdGFydEJ1dHRvbihmYWxzZSkpO1xuICAgIHRoaXMuZHJhd1N0YXJ0QnV0dG9uKGZhbHNlKTtcblxuICAgIHRoaXMudGl0bGVPdmVybGF5LmFkZChbdGhpcy50aXRsZUJnLCB0aGlzLnRpdGxlSGVhZGVyLCB0aGlzLnRpdGxlU3ViLCB0aGlzLnRpdGxlRGVzYywgdGhpcy5zdGFydEJ0bl0pO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3RhcnRCdXR0b24oaG92ZXI6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJ0QnRuQmcuY2xlYXIoKTtcbiAgICB0aGlzLnN0YXJ0QnRuQmcuZmlsbFN0eWxlKGhvdmVyID8gMHg3ZGQzZmMgOiAweDM4YmRmOCwgMSk7XG4gICAgdGhpcy5zdGFydEJ0bkJnLmZpbGxSb3VuZGVkUmVjdCgtMTEwLCAtMjcsIDIyMCwgNTQsIDgpO1xuICAgIHRoaXMuc3RhcnRCdG5CZy5saW5lU3R5bGUoMiwgMHhlMGYyZmUsIDEpO1xuICAgIHRoaXMuc3RhcnRCdG5CZy5zdHJva2VSb3VuZGVkUmVjdCgtMTEwLCAtMjcsIDIyMCwgNTQsIDgpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFZpY3RvcnlPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMudmljdG9yeU92ZXJsYXkgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNDUpLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMudmljdG9yeUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnZpY3RvcnlUaXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtODIsICdPVVRQT1NUIFBPV0VSRUQhJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMzJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMzNGQzOTknLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMudmljdG9yeVN1YiA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtNDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjZmRlNjhhJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLnZpY3RvcnlOb3Rlc1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMTIsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjZTBmMmZlJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICBsaW5lU3BhY2luZzogNixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMudmljdG9yeUJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCA4Mik7XG4gICAgdGhpcy52aWN0b3J5QnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMudmljdG9yeUJ0blRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ05FWFQgT1VUUE9TVCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMDYyMDE5JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLnZpY3RvcnlCdG4uYWRkKFt0aGlzLnZpY3RvcnlCdG5CZywgdGhpcy52aWN0b3J5QnRuVGV4dF0pO1xuICAgIHRoaXMudmljdG9yeUJ0bi5zZXRTaXplKDIyMCwgNDgpO1xuICAgIHRoaXMudmljdG9yeUJ0bi5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy52aWN0b3J5QnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMuYWR2YW5jZVRvTmV4dExldmVsKCkpO1xuICAgIHRoaXMuZHJhd1ZpY3RvcnlCdXR0b24oKTtcblxuICAgIHRoaXMudmljdG9yeU92ZXJsYXkuYWRkKFtcbiAgICAgIHRoaXMudmljdG9yeUJnLFxuICAgICAgdGhpcy52aWN0b3J5VGl0bGUsXG4gICAgICB0aGlzLnZpY3RvcnlTdWIsXG4gICAgICB0aGlzLnZpY3RvcnlOb3Rlc1RleHQsXG4gICAgICB0aGlzLnZpY3RvcnlCdG4sXG4gICAgXSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdWaWN0b3J5QnV0dG9uKCk6IHZvaWQge1xuICAgIHRoaXMudmljdG9yeUJ0bkJnLmNsZWFyKCk7XG4gICAgdGhpcy52aWN0b3J5QnRuQmcuZmlsbFN0eWxlKDB4MzRkMzk5LCAxKTtcbiAgICB0aGlzLnZpY3RvcnlCdG5CZy5maWxsUm91bmRlZFJlY3QoLTExMCwgLTI0LCAyMjAsIDQ4LCA4KTtcbiAgICB0aGlzLnZpY3RvcnlCdG5CZy5saW5lU3R5bGUoMiwgMHhhN2YzZDAsIDEpO1xuICAgIHRoaXMudmljdG9yeUJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KC0xMTAsIC0yNCwgMjIwLCA0OCwgOCk7XG4gIH1cblxuICBwcml2YXRlIHNldHVwSW5wdXRzKCk6IHZvaWQge1xuICAgIC8vIEJlYWtlciB0YXAgcGxhY2VtZW50XG4gICAgdGhpcy5sZWZ0QmVha2VyWm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN0YXR1cyA9PT0gJ3Bvd2VyZWQnKSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zZWxlY3RlZE1ldGFsKSB7XG4gICAgICAgIHRoaXMucGxhY2VFbGVjdHJvZGUoJ2Fub2RlJywgdGhpcy5zZWxlY3RlZE1ldGFsKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5hbm9kZSkge1xuICAgICAgICAvLyBDeWNsZSBvciBjbGVhciBoaW50XG4gICAgICAgIHRoaXMuc3RhdHVzUmVhc29uID0gJ1NlbGVjdCBhIG1ldGFsIHN0cmlwIGZyb20gdGhlIHRyYXkgYmVsb3csIHRoZW4gdGFwIG9yIGRyYWcgaXQgaW50byB0aGUgQW5vZGUgYmVha2VyLic7XG4gICAgICAgIHRoaXMucmVmcmVzaFVJKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnJpZ2h0QmVha2VyWm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN0YXR1cyA9PT0gJ3Bvd2VyZWQnKSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zZWxlY3RlZE1ldGFsKSB7XG4gICAgICAgIHRoaXMucGxhY2VFbGVjdHJvZGUoJ2NhdGhvZGUnLCB0aGlzLnNlbGVjdGVkTWV0YWwpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLmNhdGhvZGUpIHtcbiAgICAgICAgdGhpcy5zdGF0dXNSZWFzb24gPSAnU2VsZWN0IGEgbWV0YWwgc3RyaXAgZnJvbSB0aGUgdHJheSBiZWxvdywgdGhlbiB0YXAgb3IgZHJhZyBpdCBpbnRvIHRoZSBDYXRob2RlIGJlYWtlci4nO1xuICAgICAgICB0aGlzLnJlZnJlc2hVSSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gU2FsdCBicmlkZ2UgdG9nZ2xlXG4gICAgdGhpcy5zYWx0QnJpZGdlWm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN0YXR1cyA9PT0gJ3Bvd2VyZWQnKSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnRvZ2dsZVNhbHRCcmlkZ2UoKTtcbiAgICB9KTtcblxuICAgIC8vIENvb2xpbmcgZmFuIHRhcFxuICAgIHRoaXMuZmFuWm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5wdWxzZUZhbigpO1xuICAgIH0pO1xuXG4gICAgLy8gT3ZlcmNsb2NrIHN3aXRjaCB0YXBcbiAgICB0aGlzLm9jWm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN0YXR1cyA9PT0gJ3Bvd2VyZWQnKSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnRvZ2dsZU92ZXJjbG9jaygpO1xuICAgIH0pO1xuXG4gICAgLy8gR2xvYmFsIHBvaW50ZXIgbW92ZSAmIHBvaW50ZXIgdXAgZm9yIGRyYWctYW5kLWRyb3BcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuZHJhZ2dpbmdNZXRhbCAmJiBwb2ludGVyLmlzRG93bikge1xuICAgICAgICB0aGlzLmRyYWdHaG9zdC5zZXRQb3NpdGlvbihwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5kcmFnZ2luZ01ldGFsKSByZXR1cm47XG4gICAgICBjb25zdCBtZXRhbCA9IHRoaXMuZHJhZ2dpbmdNZXRhbDtcbiAgICAgIHRoaXMuZHJhZ2dpbmdNZXRhbCA9IG51bGw7XG4gICAgICB0aGlzLmRyYWdHaG9zdC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgICAgY29uc3QgTCA9IHRoaXMubGF5b3V0SW5mbztcbiAgICAgIGNvbnN0IGRpc3RMZWZ0ID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbihwb2ludGVyLngsIHBvaW50ZXIueSwgTC5sZWZ0QmVha2VyWCwgTC5iZWFrZXJZKTtcbiAgICAgIGNvbnN0IGRpc3RSaWdodCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4ocG9pbnRlci54LCBwb2ludGVyLnksIEwucmlnaHRCZWFrZXJYLCBMLmJlYWtlclkpO1xuICAgICAgY29uc3QgZHJvcFJhZGl1cyA9IDExNSAqIEwuYmVha2VyU2NhbGUgLyAwLjQ4O1xuXG4gICAgICBpZiAoZGlzdExlZnQgPCBkcm9wUmFkaXVzICYmIGRpc3RMZWZ0IDw9IGRpc3RSaWdodCkge1xuICAgICAgICB0aGlzLnBsYWNlRWxlY3Ryb2RlKCdhbm9kZScsIG1ldGFsKTtcbiAgICAgIH0gZWxzZSBpZiAoZGlzdFJpZ2h0IDwgZHJvcFJhZGl1cykge1xuICAgICAgICB0aGlzLnBsYWNlRWxlY3Ryb2RlKCdjYXRob2RlJywgbWV0YWwpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24nLCAoZXY6IEtleWJvYXJkRXZlbnQpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICBpZiAoZXYuY29kZSA9PT0gJ1NwYWNlJyB8fCBldi5jb2RlID09PSAnRW50ZXInKSB7XG4gICAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnN0YXR1cyA9PT0gJ3Bvd2VyZWQnICYmIChldi5jb2RlID09PSAnU3BhY2UnIHx8IGV2LmNvZGUgPT09ICdFbnRlcicpKSB7XG4gICAgICAgIHRoaXMuYWR2YW5jZVRvTmV4dExldmVsKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKGV2LmNvZGUgPT09ICdTcGFjZScgfHwgZXYuY29kZSA9PT0gJ0tleUYnKSB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5wdWxzZUZhbigpO1xuICAgICAgfSBlbHNlIGlmIChldi5jb2RlID09PSAnS2V5UycpIHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnRvZ2dsZVNhbHRCcmlkZ2UoKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYuY29kZSA9PT0gJ0tleU8nKSB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy50b2dnbGVPdmVyY2xvY2soKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYuY29kZSA9PT0gJ0tleUonKSB7XG4gICAgICAgIHRoaXMuam91cm5hbC50b2dnbGUodGhpcy5zYXZlRGF0YS51bmxvY2tlZE5vdGVzLCB0aGlzLnNhdmVEYXRhLm92ZXJjbG9ja1VubG9ja2VkKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYuY29kZSA9PT0gJ0tleU0nKSB7XG4gICAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMuc2F2ZURhdGEubXV0ZWQgPSBtdXRlZDtcbiAgICAgICAgd3JpdGVTYXZlRGF0YSh0aGlzLnNhdmVEYXRhKTtcbiAgICAgICAgdGhpcy5yZWZyZXNoVUkoKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYuY29kZSA9PT0gJ0RpZ2l0MScpIHtcbiAgICAgICAgdGhpcy5zZWxlY3RlZE1ldGFsID0gJ01nJztcbiAgICAgICAgdGhpcy5yZWZyZXNoVHJheUNhcmRzKCk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdEaWdpdDInKSB7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRNZXRhbCA9ICdabic7XG4gICAgICAgIHRoaXMucmVmcmVzaFRyYXlDYXJkcygpO1xuICAgICAgfSBlbHNlIGlmIChldi5jb2RlID09PSAnRGlnaXQzJykge1xuICAgICAgICB0aGlzLnNlbGVjdGVkTWV0YWwgPSAnRmUnO1xuICAgICAgICB0aGlzLnJlZnJlc2hUcmF5Q2FyZHMoKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYuY29kZSA9PT0gJ0RpZ2l0NCcpIHtcbiAgICAgICAgdGhpcy5zZWxlY3RlZE1ldGFsID0gJ0N1JztcbiAgICAgICAgdGhpcy5yZWZyZXNoVHJheUNhcmRzKCk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdEaWdpdDUnKSB7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRNZXRhbCA9ICdBZyc7XG4gICAgICAgIHRoaXMucmVmcmVzaFRyYXlDYXJkcygpO1xuICAgICAgfSBlbHNlIGlmIChldi5jb2RlID09PSAnS2V5UScgJiYgdGhpcy5zZWxlY3RlZE1ldGFsKSB7XG4gICAgICAgIHRoaXMucGxhY2VFbGVjdHJvZGUoJ2Fub2RlJywgdGhpcy5zZWxlY3RlZE1ldGFsKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYuY29kZSA9PT0gJ0tleUUnICYmIHRoaXMuc2VsZWN0ZWRNZXRhbCkge1xuICAgICAgICB0aGlzLnBsYWNlRWxlY3Ryb2RlKCdjYXRob2RlJywgdGhpcy5zZWxlY3RlZE1ldGFsKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0RyYWdHaG9zdChtZXRhbDogTWV0YWxJZCwgeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzcGVjID0gTUVUQUxTW21ldGFsXTtcbiAgICB0aGlzLmRyYWdHaG9zdEdmeC5jbGVhcigpO1xuICAgIHRoaXMuZHJhZ0dob3N0R2Z4LmZpbGxTdHlsZShzcGVjLnN0cmlwQ29sb3IsIDAuOTYpO1xuICAgIHRoaXMuZHJhZ0dob3N0R2Z4LmZpbGxSb3VuZGVkUmVjdCgtMjIsIC00NiwgNDQsIDkyLCA1KTtcbiAgICB0aGlzLmRyYWdHaG9zdEdmeC5saW5lU3R5bGUoMiwgc3BlYy5zdHJpcEhpZ2hsaWdodCwgMSk7XG4gICAgdGhpcy5kcmFnR2hvc3RHZnguc3Ryb2tlUm91bmRlZFJlY3QoLTIyLCAtNDYsIDQ0LCA5MiwgNSk7XG4gICAgdGhpcy5kcmFnR2hvc3RUZXh0LnNldFRleHQoc3BlYy5pZCk7XG4gICAgdGhpcy5kcmFnR2hvc3Quc2V0UG9zaXRpb24oeCwgeSkuc2V0VmlzaWJsZSh0cnVlKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycsIDAuNTUpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMudmljdG9yeU92ZXJsYXkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5jbGVhckJlbmNoKHRydWUpO1xuICAgIHRoaXMucmVmcmVzaFVJKCk7XG4gIH1cblxuICBwdWJsaWMgcGxhY2VFbGVjdHJvZGUoc2lkZTogU2xvdFNpZGUsIG1ldGFsOiBNZXRhbElkKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhdHVzID09PSAncG93ZXJlZCcpIHJldHVybjtcbiAgICBpZiAoc2lkZSA9PT0gJ2Fub2RlJykge1xuICAgICAgdGhpcy5hbm9kZSA9IG1ldGFsO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNhdGhvZGUgPSBtZXRhbDtcbiAgICB9XG4gICAgdGhpcy5hbm9kZUhlYWx0aCA9IDEuMDtcbiAgICB0aGlzLmNhdGhvZGVQbGF0aW5nID0gMC4wO1xuICAgIHRoaXMuY2hhcmdlUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMudGVtcGVyYXR1cmUgPSBNYXRoLm1heChBTUJJRU5UX1RFTVBfQywgdGhpcy50ZW1wZXJhdHVyZSAtIDEwKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2JlYWtlcl9jbGluaycsIDAuNik7XG4gICAgdGhpcy5yZWV2YWx1YXRlQ2lyY3VpdCh0cnVlKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVTYWx0QnJpZGdlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXR1cyA9PT0gJ3Bvd2VyZWQnKSByZXR1cm47XG4gICAgdGhpcy5zYWx0QnJpZGdlQ29ubmVjdGVkID0gIXRoaXMuc2FsdEJyaWRnZUNvbm5lY3RlZDtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3dpcmVfc25hcCcsIDAuNTUpO1xuICAgIGlmICghdGhpcy5zYWx0QnJpZGdlQ29ubmVjdGVkKSB7XG4gICAgICB0aGlzLmNoYXJnZVByb2dyZXNzID0gMDtcbiAgICB9XG4gICAgdGhpcy5yZWV2YWx1YXRlQ2lyY3VpdCh0cnVlKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVPdmVyY2xvY2soKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhdHVzID09PSAncG93ZXJlZCcpIHJldHVybjtcbiAgICBpZiAoIXRoaXMuc2F2ZURhdGEub3ZlcmNsb2NrVW5sb2NrZWQpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnbG9ja19idXp6JywgMC4zNSk7XG4gICAgICB0aGlzLnN0YXR1c1JlYXNvbiA9IGBPVkVSQ0xPQ0sgTE9DS0VEOiBDb2xsZWN0IGFsbCA1IE1ldGFsIERhdGEgTm90ZXMgKCR7dGhpcy5zYXZlRGF0YS51bmxvY2tlZE5vdGVzLmxlbmd0aH0vNSkgdG8gdW5sb2NrIFx1MDBENzEuMjUgYm9vc3QhYDtcbiAgICAgIHRoaXMucmVmcmVzaFVJKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMub3ZlcmNsb2NrQWN0aXZlID0gIXRoaXMub3ZlcmNsb2NrQWN0aXZlO1xuICAgIHRoaXMuYXVkaW8ucGxheSh0aGlzLm92ZXJjbG9ja0FjdGl2ZSA/ICdvdmVyY2xvY2tfb24nIDogJ3VpX2NsaWNrJywgMC42KTtcbiAgICB0aGlzLmNoYXJnZVByb2dyZXNzID0gMDtcbiAgICB0aGlzLnJlZXZhbHVhdGVDaXJjdWl0KHRydWUpO1xuICB9XG5cbiAgcHVibGljIHB1bHNlRmFuKCk6IHZvaWQge1xuICAgIHRoaXMuZmFuQm9vc3RUaW1lciA9IDEuMzU7XG4gICAgdGhpcy5mYW5TcGluU3BlZWQgPSBNYXRoLm1pbigyNiwgdGhpcy5mYW5TcGluU3BlZWQgKyAxMik7XG4gICAgdGhpcy50ZW1wZXJhdHVyZSA9IE1hdGgubWF4KEFNQklFTlRfVEVNUF9DLCB0aGlzLnRlbXBlcmF0dXJlIC0gMTYpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnZmFuX3doaXJyJywgMC41KTtcblxuICAgIC8vIFNwYXduIGNvb2xpbmcgd2luZCBzdHJlYWtzIHRvd2FyZCB0aGUgYmVha2Vyc1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dEluZm87XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgIHRoaXMud2luZFN0cmVha3MucHVzaCh7XG4gICAgICAgIHg6IEwuZmFuWCAtIDMwIC0gTWF0aC5yYW5kb20oKSAqIDE1LFxuICAgICAgICB5OiBMLmZhblkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA2NSxcbiAgICAgICAgdng6IC0yNjAgLSBNYXRoLnJhbmRvbSgpICogMTQwLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuMjUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBJZiBvdmVyaGVhdGVkIGxvY2sgd2FzIGFjdGl2ZSwgY29vbGluZyBiZWxvdyA1NVx1MDBCMEMgbGV0cyBwbGF5ZXIgcmVzdW1lXG4gICAgaWYgKHRoaXMuc3RhdHVzID09PSAnbG9ja2VkX292ZXJoZWF0JyAmJiB0aGlzLnRlbXBlcmF0dXJlIDwgNTUpIHtcbiAgICAgIHRoaXMucmVldmFsdWF0ZUNpcmN1aXQoZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJCZW5jaChzaWxlbnQgPSBmYWxzZSk6IHZvaWQge1xuICAgIHRoaXMuYW5vZGUgPSBudWxsO1xuICAgIHRoaXMuY2F0aG9kZSA9IG51bGw7XG4gICAgdGhpcy5zYWx0QnJpZGdlQ29ubmVjdGVkID0gZmFsc2U7XG4gICAgdGhpcy5zZWxlY3RlZE1ldGFsID0gbnVsbDtcbiAgICB0aGlzLmNoYXJnZVByb2dyZXNzID0gMDtcbiAgICB0aGlzLnRlbXBlcmF0dXJlID0gQU1CSUVOVF9URU1QX0M7XG4gICAgdGhpcy5hbm9kZUhlYWx0aCA9IDEuMDtcbiAgICB0aGlzLmNhdGhvZGVQbGF0aW5nID0gMC4wO1xuICAgIHRoaXMuc3RhdHVzID0gJ2luY29tcGxldGUnO1xuICAgIHRoaXMubWVhc3VyZWRWb2x0YWdlID0gbnVsbDtcbiAgICB0aGlzLnN0YXR1c1JlYXNvbiA9ICdQbGFjZSBtZXRhbCBzdHJpcHMgaW4gYm90aCBBbm9kZSAoXHUyMjEyKSBhbmQgQ2F0aG9kZSAoKykgYmVha2Vycy4nO1xuICAgIGlmICghc2lsZW50KSB7XG4gICAgICB0aGlzLmF1ZGlvLnNldEVsZWN0cmljSHVtKGZhbHNlLCAwLCAwKTtcbiAgICB9XG4gICAgdGhpcy5yZWZyZXNoVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVldmFsdWF0ZUNpcmN1aXQodHJpZ2dlclNmeDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGxldmVsID0gT1VUUE9TVF9MRVZFTFNbdGhpcy5sZXZlbEluZGV4XTtcbiAgICBjb25zdCByZXN1bHQgPSBldmFsdWF0ZUNpcmN1aXQoXG4gICAgICB0aGlzLmFub2RlLFxuICAgICAgdGhpcy5jYXRob2RlLFxuICAgICAgdGhpcy5zYWx0QnJpZGdlQ29ubmVjdGVkLFxuICAgICAgdGhpcy5vdmVyY2xvY2tBY3RpdmUsXG4gICAgICBsZXZlbCxcbiAgICApO1xuICAgIHRoaXMuc3RhdHVzID0gcmVzdWx0LnN0YXR1cztcbiAgICB0aGlzLm1lYXN1cmVkVm9sdGFnZSA9IHJlc3VsdC52b2x0YWdlO1xuICAgIHRoaXMuc3RhdHVzUmVhc29uID0gcmVzdWx0LnJlYXNvbjtcblxuICAgIGlmICh0cmlnZ2VyU2Z4KSB7XG4gICAgICBpZiAocmVzdWx0LnN0YXR1cyA9PT0gJ2xvY2tlZF9yZXZlcnNlJyB8fCByZXN1bHQuc3RhdHVzID09PSAnbG9ja2VkX21pc21hdGNoJykge1xuICAgICAgICB0aGlzLmxvY2tGbGFzaFRpbWVyID0gMC44NTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdsb2NrX2J1enonLCAwLjYpO1xuICAgICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxNDAsIDAuMDA0KTtcbiAgICAgIH0gZWxzZSBpZiAocmVzdWx0LnN0YXR1cyA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnd2lyZV9zbmFwJywgMC42NSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5yZWZyZXNoVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVDdXJyZW50T3V0cG9zdCgpOiB2b2lkIHtcbiAgICBjb25zdCBsZXZlbCA9IE9VVFBPU1RfTEVWRUxTW3RoaXMubGV2ZWxJbmRleF07XG4gICAgdGhpcy5zdGF0dXMgPSAncG93ZXJlZCc7XG4gICAgdGhpcy5jaGFyZ2VQcm9ncmVzcyA9IDE7XG4gICAgdGhpcy5hdWRpby5zZXRFbGVjdHJpY0h1bShmYWxzZSwgMCwgMCk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdzdWNjZXNzX2NoaW1lJywgMC43KTtcblxuICAgIC8vIEF3YXJkIHNjb3JlIGJhc2VkIG9uIHRoZXJtYWwgY29udHJvbCAmIGxldmVsXG4gICAgY29uc3QgdGhlcm1hbEJvbnVzID0gTWF0aC5yb3VuZChNYXRoLm1heCgwLCAxMDAgLSB0aGlzLnRlbXBlcmF0dXJlKSAqIDQpO1xuICAgIGNvbnN0IGxldmVsUG9pbnRzID0gMjUwICsgbGV2ZWwuaWQgKiAxMDAgKyB0aGVybWFsQm9udXM7XG4gICAgdGhpcy5zY29yZSArPSBsZXZlbFBvaW50cztcblxuICAgIC8vIFVubG9jayBlbGVjdHJvY2hlbWljYWwgZGF0YSBub3RlcyBmb3IgdXNlZCBtZXRhbHNcbiAgICBjb25zdCBuZXdseVVubG9ja2VkOiBNZXRhbElkW10gPSBbXTtcbiAgICBmb3IgKGNvbnN0IG0gb2YgW3RoaXMuYW5vZGUsIHRoaXMuY2F0aG9kZV0pIHtcbiAgICAgIGlmIChtICYmICF0aGlzLnNhdmVEYXRhLnVubG9ja2VkTm90ZXMuaW5jbHVkZXMobSkpIHtcbiAgICAgICAgdGhpcy5zYXZlRGF0YS51bmxvY2tlZE5vdGVzLnB1c2gobSk7XG4gICAgICAgIG5ld2x5VW5sb2NrZWQucHVzaChtKTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5sYXN0TmV3bHlVbmxvY2tlZE5vdGVzID0gbmV3bHlVbmxvY2tlZDtcblxuICAgIC8vIENoZWNrIGlmIGNvbXBsZXRlIDUtbWV0YWwgc2V0IHVubG9ja2VkIE92ZXJjbG9jayBDaXJjdWl0XG4gICAgY29uc3Qgd2FzT2NVbmxvY2tlZCA9IHRoaXMuc2F2ZURhdGEub3ZlcmNsb2NrVW5sb2NrZWQ7XG4gICAgaWYgKHRoaXMuc2F2ZURhdGEudW5sb2NrZWROb3Rlcy5sZW5ndGggPj0gTUVUQUxfT1JERVIubGVuZ3RoKSB7XG4gICAgICB0aGlzLnNhdmVEYXRhLm92ZXJjbG9ja1VubG9ja2VkID0gdHJ1ZTtcbiAgICB9XG4gICAgdGhpcy5qdXN0VW5sb2NrZWRPdmVyY2xvY2sgPSAhd2FzT2NVbmxvY2tlZCAmJiB0aGlzLnNhdmVEYXRhLm92ZXJjbG9ja1VubG9ja2VkO1xuICAgIGlmICh0aGlzLmp1c3RVbmxvY2tlZE92ZXJjbG9jaykge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdvdmVyY2xvY2tfb24nLCAwLjY1KTtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMuc2F2ZURhdGEuY29tcGxldGVkTGV2ZWxzLmluY2x1ZGVzKGxldmVsLmlkKSkge1xuICAgICAgdGhpcy5zYXZlRGF0YS5jb21wbGV0ZWRMZXZlbHMucHVzaChsZXZlbC5pZCk7XG4gICAgfVxuICAgIHRoaXMuc2F2ZURhdGEuYmVzdFNjb3JlID0gTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5iZXN0U2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgIHRoaXMuc2F2ZURhdGEuY3VycmVudExldmVsSW5kZXggPSBNYXRoLm1pbih0aGlzLmxldmVsSW5kZXggKyAxLCBPVVRQT1NUX0xFVkVMUy5sZW5ndGggLSAxKTtcbiAgICB3cml0ZVNhdmVEYXRhKHRoaXMuc2F2ZURhdGEpO1xuXG4gICAgLy8gU2hvdyB2aWN0b3J5IG1vZGFsXG4gICAgY29uc3QgaXNGaW5hbCA9IHRoaXMubGV2ZWxJbmRleCA+PSBPVVRQT1NUX0xFVkVMUy5sZW5ndGggLSAxO1xuICAgIHRoaXMudmljdG9yeVRpdGxlLnNldFRleHQoaXNGaW5hbCA/ICdBTEwgT1VUUE9TVFMgRU5FUkdJWkVEIScgOiBgJHtsZXZlbC5jb2RlfTogJHtsZXZlbC5uYW1lLnRvVXBwZXJDYXNlKCl9IE9OTElORWApO1xuICAgIHRoaXMudmljdG9yeVN1Yi5zZXRUZXh0KFxuICAgICAgYENFTEwgT1VUUFVUOiAke2Zvcm1hdFZvbHRhZ2UodGhpcy5tZWFzdXJlZFZvbHRhZ2UgPz8gbGV2ZWwudGFyZ2V0Vm9sdGFnZSl9ICAgXHUyMDIyICAgKyR7bGV2ZWxQb2ludHN9IFBUU2AsXG4gICAgKTtcblxuICAgIGNvbnN0IGxpbmVzOiBzdHJpbmdbXSA9IFtdO1xuICAgIGlmIChuZXdseVVubG9ja2VkLmxlbmd0aCA+IDApIHtcbiAgICAgIGxpbmVzLnB1c2goXG4gICAgICAgIGBORVcgRklFTEQgTk9URVMgVU5MT0NLRUQ6ICR7bmV3bHlVbmxvY2tlZFxuICAgICAgICAgIC5tYXAoKG0pID0+IGAke219ICgke2Zvcm1hdFZvbHRhZ2UoTUVUQUxTW21dLmUwKX0pYClcbiAgICAgICAgICAuam9pbignLCAnKX1gLFxuICAgICAgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgbGluZXMucHVzaChgRklFTEQgSk9VUk5BTDogJHt0aGlzLnNhdmVEYXRhLnVubG9ja2VkTm90ZXMubGVuZ3RofSAvICR7TUVUQUxfT1JERVIubGVuZ3RofSBOT1RFUyBDT0xMRUNURURgKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuanVzdFVubG9ja2VkT3ZlcmNsb2NrKSB7XG4gICAgICBsaW5lcy5wdXNoKCdcdTI2MDUgT1ZFUkNMT0NLIENJUkNVSVQgKFx1MDBENzEuMjUpIFVOTE9DS0VEISBcdTI2MDUnKTtcbiAgICB9IGVsc2UgaWYgKGlzRmluYWwpIHtcbiAgICAgIGxpbmVzLnB1c2goJ01hc3RlciBGaWVsZCBFbGVjdHJvY2hlbWlzdCBcdTIwMTQgYWxsIG9mZi1ncmlkIHJlc2VhcmNoIHN0YXRpb25zIHBvd2VyZWQhJyk7XG4gICAgfVxuICAgIHRoaXMudmljdG9yeU5vdGVzVGV4dC5zZXRUZXh0KGxpbmVzLmpvaW4oJ1xcbicpKTtcbiAgICB0aGlzLnZpY3RvcnlCdG5UZXh0LnNldFRleHQoaXNGaW5hbCA/ICdSRVBMQVkgQ0FNUEFJR04nIDogJ05FWFQgT1VUUE9TVCcpO1xuICAgIHRoaXMudmljdG9yeU92ZXJsYXkuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgIGlmIChpc0ZpbmFsKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgfVxuICAgIHRoaXMucmVmcmVzaFVJKCk7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VUb05leHRMZXZlbCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpX2NsaWNrJywgMC41NSk7XG4gICAgdGhpcy52aWN0b3J5T3ZlcmxheS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICBpZiAodGhpcy5sZXZlbEluZGV4ID49IE9VVFBPU1RfTEVWRUxTLmxlbmd0aCAtIDEpIHtcbiAgICAgIHRoaXMubGV2ZWxJbmRleCA9IDA7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHRoaXMub3ZlcmNsb2NrQWN0aXZlID0gZmFsc2U7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubGV2ZWxJbmRleCArPSAxO1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICAvLyBBdXRvLWRpc2FibGUgb3ZlcmNsb2NrIG9uIG5vbi1vdmVyY2xvY2sgc3RhdGlvbnMgc28gcGxheWVyIHNlZXMgc3RhbmRhcmQgRVx1MDBCMCBmaXJzdFxuICAgICAgaWYgKCFPVVRQT1NUX0xFVkVMU1t0aGlzLmxldmVsSW5kZXhdLnJlcXVpcmVzT3ZlcmNsb2NrKSB7XG4gICAgICAgIHRoaXMub3ZlcmNsb2NrQWN0aXZlID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuaGludFZpc2libGUgPSBmYWxzZTtcbiAgICB0aGlzLmNsZWFyQmVuY2godHJ1ZSk7XG4gICAgdGhpcy5yZWZyZXNoVUkoKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zaW1UaW1lICs9IGR0O1xuICAgIGlmICh0aGlzLmxvY2tGbGFzaFRpbWVyID4gMCkge1xuICAgICAgdGhpcy5sb2NrRmxhc2hUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMubG9ja0ZsYXNoVGltZXIgLSBkdCk7XG4gICAgfVxuXG4gICAgLy8gRmFuIHNwaW4gJiBib29zdCBkZWNheVxuICAgIGlmICh0aGlzLmZhbkJvb3N0VGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmZhbkJvb3N0VGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmZhbkJvb3N0VGltZXIgLSBkdCk7XG4gICAgICB0aGlzLnRlbXBlcmF0dXJlID0gTWF0aC5tYXgoQU1CSUVOVF9URU1QX0MsIHRoaXMudGVtcGVyYXR1cmUgLSAxMCAqIGR0KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5mYW5TcGluU3BlZWQgPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5mYW5TcGluU3BlZWQsIDAuNywgTWF0aC5taW4oMSwgZHQgKiAyLjIpKTtcbiAgICB9XG4gICAgdGhpcy5mYW5TcHJpdGUucm90YXRpb24gKz0gdGhpcy5mYW5TcGluU3BlZWQgKiBkdDtcblxuICAgIC8vIFVwZGF0ZSBjb29saW5nIHdpbmQgc3RyZWFrc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLndpbmRTdHJlYWtzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCB3ID0gdGhpcy53aW5kU3RyZWFrc1tpXTtcbiAgICAgIHcubGlmZSArPSBkdDtcbiAgICAgIHcueCArPSB3LnZ4ICogZHQ7XG4gICAgICBpZiAody5saWZlID49IHcubWF4TGlmZSkge1xuICAgICAgICB0aGlzLndpbmRTdHJlYWtzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgY2F0aG9kZSBzcGFya2xlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnNwYXJrbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5zcGFya2xlc1tpXTtcbiAgICAgIHMubGlmZSArPSBkdDtcbiAgICAgIGlmIChzLmxpZmUgPj0gcy5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMuc3BhcmtsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEFjdGl2ZSBjaXJjdWl0IHNpbXVsYXRpb25cbiAgICBjb25zdCBsZXZlbCA9IE9VVFBPU1RfTEVWRUxTW3RoaXMubGV2ZWxJbmRleF07XG4gICAgY29uc3QgaXNSdW5uaW5nID0gdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnN0YXR1cyA9PT0gJ3J1bm5pbmcnO1xuXG4gICAgaWYgKGlzUnVubmluZykge1xuICAgICAgY29uc3QgdGVtcFJhdGlvID0gUGhhc2VyLk1hdGguQ2xhbXAoXG4gICAgICAgICh0aGlzLnRlbXBlcmF0dXJlIC0gQU1CSUVOVF9URU1QX0MpIC8gKE9WRVJIRUFUX1RSSVBfQyAtIEFNQklFTlRfVEVNUF9DKSxcbiAgICAgICAgMCxcbiAgICAgICAgMSxcbiAgICAgICk7XG4gICAgICAvLyBUaGVybWFsIGVmZmljaWVuY3kgZHJvcHMgYWJvdmUgNjRcdTAwQjBDXG4gICAgICBjb25zdCBmbG93RWZmaWNpZW5jeSA9XG4gICAgICAgIHRoaXMudGVtcGVyYXR1cmUgPD0gT1ZFUkhFQVRfV0FSTl9DXG4gICAgICAgICAgPyAxLjBcbiAgICAgICAgICA6IFBoYXNlci5NYXRoLkNsYW1wKFxuICAgICAgICAgICAgICAxLjAgLSAoKHRoaXMudGVtcGVyYXR1cmUgLSBPVkVSSEVBVF9XQVJOX0MpIC8gKE9WRVJIRUFUX1RSSVBfQyAtIE9WRVJIRUFUX1dBUk5fQykpICogMC41OCxcbiAgICAgICAgICAgICAgMC40MixcbiAgICAgICAgICAgICAgMS4wLFxuICAgICAgICAgICAgKTtcblxuICAgICAgLy8gSGVhdCBidWlsZHVwXG4gICAgICBjb25zdCBvY0hlYXRNdWx0ID0gdGhpcy5vdmVyY2xvY2tBY3RpdmUgPyAxLjI1IDogMS4wO1xuICAgICAgdGhpcy50ZW1wZXJhdHVyZSA9IE1hdGgubWluKFxuICAgICAgICBPVkVSSEVBVF9UUklQX0MsXG4gICAgICAgIHRoaXMudGVtcGVyYXR1cmUgKyBsZXZlbC5oZWF0UmF0ZSAqIG9jSGVhdE11bHQgKiBkdCxcbiAgICAgICk7XG5cbiAgICAgIC8vIENoYXJnZSBvdXRwb3N0IGxvYWRcbiAgICAgIHRoaXMuY2hhcmdlUHJvZ3Jlc3MgPSBNYXRoLm1pbihcbiAgICAgICAgMS4wLFxuICAgICAgICB0aGlzLmNoYXJnZVByb2dyZXNzICsgKGR0ICogZmxvd0VmZmljaWVuY3kpIC8gbGV2ZWwubG9hZER1cmF0aW9uLFxuICAgICAgKTtcblxuICAgICAgLy8gQW5vZGUgb3hpZGl6ZXMgJiBzaHJpbmtzOyBDYXRob2RlIHJlZHVjZXMgJiBwbGF0ZXNcbiAgICAgIHRoaXMuYW5vZGVIZWFsdGggPSAxLjAgLSB0aGlzLmNoYXJnZVByb2dyZXNzICogMC40MjtcbiAgICAgIHRoaXMuY2F0aG9kZVBsYXRpbmcgPSB0aGlzLmNoYXJnZVByb2dyZXNzO1xuXG4gICAgICAvLyBBZHZhbmNlIGVsZWN0cm9ucyBhbG9uZyBjb3BwZXIgd2lyZVxuICAgICAgY29uc3QgZVNwZWVkID0gKDAuMjggKyAodGhpcy5tZWFzdXJlZFZvbHRhZ2UgPz8gMSkgKiAwLjA4KSAqIGZsb3dFZmZpY2llbmN5O1xuICAgICAgZm9yIChjb25zdCBlIG9mIHRoaXMuZWxlY3Ryb25zKSB7XG4gICAgICAgIGUudCA9IChlLnQgKyBlU3BlZWQgKiBkdCkgJSAxO1xuICAgICAgfVxuXG4gICAgICAvLyBBZHZhbmNlIHNhbHQgYnJpZGdlIGlvbnNcbiAgICAgIGZvciAoY29uc3QgYmkgb2YgdGhpcy5icmlkZ2VJb25zKSB7XG4gICAgICAgIGNvbnN0IGRpciA9IGJpLmtpbmQgPT09ICdjYXRpb24nID8gMSA6IC0xO1xuICAgICAgICBiaS50ID0gKGJpLnQgKyBkaXIgKiAwLjI1ICogZmxvd0VmZmljaWVuY3kgKiBkdCArIDEpICUgMTtcbiAgICAgIH1cblxuICAgICAgLy8gQWR2YW5jZSBiZWFrZXIgaW9uc1xuICAgICAgZm9yIChjb25zdCBpb24gb2YgdGhpcy5pb25zKSB7XG4gICAgICAgIGlvbi55ICs9IGlvbi52eSAqIGZsb3dFZmZpY2llbmN5ICogZHQ7XG4gICAgICAgIGlvbi54ICs9IE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDMgKyBpb24ueSAqIDgpICogMC4xNSAqIGR0O1xuICAgICAgICBpZiAoaW9uLnkgPCAwLjA1KSB7XG4gICAgICAgICAgaW9uLnkgPSAwLjkyO1xuICAgICAgICAgIGlvbi54ID0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMS4yNTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBPY2Nhc2lvbmFsIGNhdGhvZGUgcGxhdGluZyBzcGFya2xlc1xuICAgICAgaWYgKE1hdGgucmFuZG9tKCkgPCBkdCAqIDEwKSB7XG4gICAgICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dEluZm87XG4gICAgICAgIHRoaXMuc3BhcmtsZXMucHVzaCh7XG4gICAgICAgICAgeDogTC5yaWdodEJlYWtlclggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAzNCAqIEwuYmVha2VyU2NhbGUgLyAwLjQ4LFxuICAgICAgICAgIHk6IEwuYmVha2VyWSArIChNYXRoLnJhbmRvbSgpIC0gMC4zKSAqIDcwICogTC5iZWFrZXJTY2FsZSAvIDAuNDgsXG4gICAgICAgICAgbGlmZTogMCxcbiAgICAgICAgICBtYXhMaWZlOiAwLjQ1LFxuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5hdWRpby5zZXRFbGVjdHJpY0h1bSh0cnVlLCB0aGlzLm1lYXN1cmVkVm9sdGFnZSA/PyAxLjEsIHRlbXBSYXRpbyk7XG5cbiAgICAgIC8vIFRoZXJtYWwgc2h1dGRvd24gY2hlY2tcbiAgICAgIGlmICh0aGlzLnRlbXBlcmF0dXJlID49IE9WRVJIRUFUX1RSSVBfQykge1xuICAgICAgICB0aGlzLnN0YXR1cyA9ICdsb2NrZWRfb3ZlcmhlYXQnO1xuICAgICAgICB0aGlzLnN0YXR1c1JlYXNvbiA9ICdUSEVSTUFMIFNIVVRET1dOICgxMDBcdTAwQjBDKSEgVGFwIENvb2xpbmcgRmFuIHRvIGNvb2wgY2VsbCBiZWxvdyA1NVx1MDBCMEMuJztcbiAgICAgICAgdGhpcy5sb2NrRmxhc2hUaW1lciA9IDEuMDtcbiAgICAgICAgdGhpcy5hdWRpby5zZXRFbGVjdHJpY0h1bShmYWxzZSwgMCwgMCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnbG9ja19idXp6JywgMC42NSk7XG4gICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE4MCwgMC4wMDUpO1xuICAgICAgICB0aGlzLnJlZnJlc2hVSSgpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLmNoYXJnZVByb2dyZXNzID49IDEuMCkge1xuICAgICAgICB0aGlzLmNvbXBsZXRlQ3VycmVudE91dHBvc3QoKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gUGFzc2l2ZSBjb29saW5nIHdoZW4gbm90IHJ1bm5pbmdcbiAgICAgIGlmICh0aGlzLnRlbXBlcmF0dXJlID4gQU1CSUVOVF9URU1QX0MpIHtcbiAgICAgICAgdGhpcy50ZW1wZXJhdHVyZSA9IE1hdGgubWF4KEFNQklFTlRfVEVNUF9DLCB0aGlzLnRlbXBlcmF0dXJlIC0gNi41ICogZHQpO1xuICAgICAgfVxuICAgICAgLy8gU3VidGxlIGFtYmllbnQgZWxlY3Ryb24gcHJldmlldyBvbiB0aXRsZSBzY3JlZW5cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICBmb3IgKGNvbnN0IGUgb2YgdGhpcy5lbGVjdHJvbnMpIHtcbiAgICAgICAgICBlLnQgPSAoZS50ICsgMC4xNCAqIGR0KSAlIDE7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMuYXVkaW8uc2V0RWxlY3RyaWNIdW0oZmFsc2UsIDAsIDApO1xuICAgIH1cblxuICAgIHRoaXMucmVuZGVyRHluYW1pY1dvcmtiZW5jaCgpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMucG9sbEhhcmR3YXJlR2FtZXBhZChkdCk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwcml2YXRlIHBvbGxIYXJkd2FyZUdhbWVwYWQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmdhbWVwYWRQb2xsQ29vbGRvd24gPiAwKSB7XG4gICAgICB0aGlzLmdhbWVwYWRQb2xsQ29vbGRvd24gLT0gZHQ7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHM/LigpO1xuICAgIGlmICghcGFkcykgcmV0dXJuO1xuICAgIGZvciAoY29uc3QgcGFkIG9mIHBhZHMpIHtcbiAgICAgIGlmICghcGFkKSBjb250aW51ZTtcbiAgICAgIC8vIEEgYnV0dG9uICgwKTogU3RhcnQgb3IgVGFwIENvb2xpbmcgRmFuXG4gICAgICBpZiAocGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQpIHtcbiAgICAgICAgdGhpcy5nYW1lcGFkUG9sbENvb2xkb3duID0gMC4yNTtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLnN0YXR1cyA9PT0gJ3Bvd2VyZWQnKSB7XG4gICAgICAgICAgdGhpcy5hZHZhbmNlVG9OZXh0TGV2ZWwoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnB1bHNlRmFuKCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAocGFkLmJ1dHRvbnNbMV0/LnByZXNzZWQgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICAvLyBCIGJ1dHRvbiAoMSk6IFRvZ2dsZSBTYWx0IEJyaWRnZVxuICAgICAgICB0aGlzLmdhbWVwYWRQb2xsQ29vbGRvd24gPSAwLjI4O1xuICAgICAgICB0aGlzLnRvZ2dsZVNhbHRCcmlkZ2UoKTtcbiAgICAgIH0gZWxzZSBpZiAocGFkLmJ1dHRvbnNbM10/LnByZXNzZWQgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICAvLyBZIGJ1dHRvbiAoMyk6IFRvZ2dsZSBPdmVyY2xvY2tcbiAgICAgICAgdGhpcy5nYW1lcGFkUG9sbENvb2xkb3duID0gMC4yODtcbiAgICAgICAgdGhpcy50b2dnbGVPdmVyY2xvY2soKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVMYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiBCZW5jaExheW91dCB7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA1MDAgfHwgdyA8IDg4MDtcbiAgICBjb25zdCB0b3BCYXJIID0gY29tcGFjdCA/IDQ4IDogNTg7XG4gICAgY29uc3QgdHJheUggPSBjb21wYWN0ID8gODQgOiAxMDI7XG4gICAgY29uc3QgdHJheVkgPSBoIC0gdHJheUggLyAyIC0gKGNvbXBhY3QgPyA2IDogMTApO1xuICAgIGNvbnN0IGJlbmNoQ2VudGVyWCA9IHcgKiAwLjU7XG4gICAgY29uc3QgcGxheWFibGVUb3AgPSB0b3BCYXJIICsgKGNvbXBhY3QgPyAyNiA6IDM0KTtcbiAgICBjb25zdCBwbGF5YWJsZUJvdHRvbSA9IHRyYXlZIC0gdHJheUggLyAyIC0gMTI7XG4gICAgY29uc3QgcGxheWFibGVIID0gTWF0aC5tYXgoMjAwLCBwbGF5YWJsZUJvdHRvbSAtIHBsYXlhYmxlVG9wKTtcblxuICAgIGNvbnN0IGJlYWtlclNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAoXG4gICAgICBNYXRoLm1pbigocGxheWFibGVIICogKGNvbXBhY3QgPyAwLjQ0IDogMC41MikpIC8gMzYwLCAodyAqIDAuMTYpIC8gMjgwKSxcbiAgICAgIDAuMjQsXG4gICAgICAwLjU2LFxuICAgICk7XG4gICAgY29uc3QgYmVha2VyU3BhY2luZyA9IE1hdGgubWluKHcgKiAwLjI4LCBNYXRoLm1heCgxNDUsIDM5MCAqIGJlYWtlclNjYWxlKSk7XG4gICAgY29uc3QgbGVmdEJlYWtlclggPSBiZW5jaENlbnRlclggLSBiZWFrZXJTcGFjaW5nICogMC41MjtcbiAgICBjb25zdCByaWdodEJlYWtlclggPSBiZW5jaENlbnRlclggKyBiZWFrZXJTcGFjaW5nICogMC41MjtcbiAgICBjb25zdCBiZWFrZXJZID0gcGxheWFibGVUb3AgKyBwbGF5YWJsZUggKiAoY29tcGFjdCA/IDAuNTkgOiAwLjY2KTtcblxuICAgIGNvbnN0IHZvbHRtZXRlclcgPSBjb21wYWN0ID8gMTY4IDogMjI0O1xuICAgIGNvbnN0IHZvbHRtZXRlckggPSBjb21wYWN0ID8gNjYgOiA5MjtcbiAgICBjb25zdCB2b2x0bWV0ZXJYID0gYmVuY2hDZW50ZXJYO1xuICAgIGNvbnN0IHZvbHRtZXRlclkgPSBwbGF5YWJsZVRvcCArIHBsYXlhYmxlSCAqIChjb21wYWN0ID8gMC4xNCA6IDAuMTYpO1xuXG4gICAgY29uc3QgYnVsYlNjYWxlID0gYmVha2VyU2NhbGUgKiAoY29tcGFjdCA/IDAuODggOiAwLjkyKTtcbiAgICBjb25zdCBidWxiWCA9IGNvbXBhY3RcbiAgICAgID8gTWF0aC5taW4odyAtIDE3MiwgcmlnaHRCZWFrZXJYICsgYmVha2VyU3BhY2luZyAqIDAuNTgpXG4gICAgICA6IE1hdGgubWluKHcgLSAxMDgsIHJpZ2h0QmVha2VyWCArIGJlYWtlclNwYWNpbmcgKiAwLjYyKTtcbiAgICBjb25zdCBidWxiWSA9IHBsYXlhYmxlVG9wICsgcGxheWFibGVIICogKGNvbXBhY3QgPyAwLjM2IDogMC4yNCk7XG5cbiAgICBjb25zdCBmYW5TY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKGJlYWtlclNjYWxlICogMC44NSwgMC4yNCwgMC40NCk7XG4gICAgY29uc3QgZmFuWCA9IGNvbXBhY3QgPyBNYXRoLm1pbih3IC0gNjQsIGJ1bGJYICsgMTEyKSA6IGJ1bGJYO1xuICAgIGNvbnN0IGZhblkgPSBjb21wYWN0ID8gcGxheWFibGVUb3AgKyBwbGF5YWJsZUggKiAwLjQ4IDogYmVha2VyWSArIDg7XG5cbiAgICBjb25zdCBvY1cgPSBjb21wYWN0ID8gMTE2IDogMTQ4O1xuICAgIGNvbnN0IG9jSCA9IGNvbXBhY3QgPyA2NiA6IDgyO1xuICAgIGNvbnN0IG9jWCA9IE1hdGgubWF4KG9jVyAvIDIgKyAxNCwgbGVmdEJlYWtlclggLSBiZWFrZXJTcGFjaW5nICogMC42Mik7XG4gICAgY29uc3Qgb2NZID0gcGxheWFibGVUb3AgKyBwbGF5YWJsZUggKiAwLjQ0O1xuXG4gICAgY29uc3QgYnJpZGdlWCA9IGJlbmNoQ2VudGVyWDtcbiAgICBjb25zdCBicmlkZ2VTcGFuUHggPSByaWdodEJlYWtlclggLSBsZWZ0QmVha2VyWDtcbiAgICAvLyBTYWx0IGJyaWRnZSBzcHJpdGUgaW5uZXIgVSB3aWR0aCBpcyB+MTY0cHggYXQgc2NhbGUgMVxuICAgIGNvbnN0IGJyaWRnZVNjYWxlWCA9IFBoYXNlci5NYXRoLkNsYW1wKChicmlkZ2VTcGFuUHggKiAwLjcyKSAvIDE2NCwgMC41NSwgMS41NSk7XG4gICAgY29uc3QgYnJpZGdlU2NhbGVZID0gYmVha2VyU2NhbGUgKiAxLjAyO1xuICAgIGNvbnN0IGJyaWRnZVlDb25uZWN0ZWQgPSBiZWFrZXJZIC0gMzggKiBiZWFrZXJTY2FsZTtcbiAgICBjb25zdCBicmlkZ2VZRGlzY29ubmVjdGVkID0gYmVha2VyWSAtIDEyNSAqIGJlYWtlclNjYWxlO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIHcsXG4gICAgICBoLFxuICAgICAgY29tcGFjdCxcbiAgICAgIHRvcEJhckgsXG4gICAgICB0cmF5WSxcbiAgICAgIHRyYXlILFxuICAgICAgYmVuY2hDZW50ZXJYLFxuICAgICAgbGVmdEJlYWtlclgsXG4gICAgICByaWdodEJlYWtlclgsXG4gICAgICBiZWFrZXJZLFxuICAgICAgYmVha2VyU2NhbGUsXG4gICAgICB2b2x0bWV0ZXJYLFxuICAgICAgdm9sdG1ldGVyWSxcbiAgICAgIHZvbHRtZXRlclcsXG4gICAgICB2b2x0bWV0ZXJILFxuICAgICAgYnVsYlgsXG4gICAgICBidWxiWSxcbiAgICAgIGJ1bGJTY2FsZSxcbiAgICAgIGZhblgsXG4gICAgICBmYW5ZLFxuICAgICAgZmFuU2NhbGUsXG4gICAgICBvY1gsXG4gICAgICBvY1ksXG4gICAgICBvY1csXG4gICAgICBvY0gsXG4gICAgICBicmlkZ2VYLFxuICAgICAgYnJpZGdlWUNvbm5lY3RlZCxcbiAgICAgIGJyaWRnZVlEaXNjb25uZWN0ZWQsXG4gICAgICBicmlkZ2VTY2FsZVgsXG4gICAgICBicmlkZ2VTY2FsZVksXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlMYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5jb21wdXRlTGF5b3V0KHcsIGgpO1xuICAgIHRoaXMubGF5b3V0SW5mbyA9IEw7XG5cbiAgICAvLyBDb3ZlciBiYWNrZ3JvdW5kIHByb3BvcnRpb25hbGx5XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyAyMDQ4LCBoIC8gMTAyNCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICAvLyBCZWFrZXJzXG4gICAgdGhpcy5sZWZ0QmVha2VyU3ByaXRlLnNldFBvc2l0aW9uKEwubGVmdEJlYWtlclgsIEwuYmVha2VyWSkuc2V0U2NhbGUoTC5iZWFrZXJTY2FsZSk7XG4gICAgdGhpcy5yaWdodEJlYWtlclNwcml0ZS5zZXRQb3NpdGlvbihMLnJpZ2h0QmVha2VyWCwgTC5iZWFrZXJZKS5zZXRTY2FsZShMLmJlYWtlclNjYWxlKTtcblxuICAgIGNvbnN0IGJlYWtlckhpdFcgPSAyODAgKiBMLmJlYWtlclNjYWxlO1xuICAgIGNvbnN0IGJlYWtlckhpdEggPSAzNjAgKiBMLmJlYWtlclNjYWxlO1xuICAgIHRoaXMubGVmdEJlYWtlclpvbmUuc2V0UG9zaXRpb24oTC5sZWZ0QmVha2VyWCwgTC5iZWFrZXJZKS5zZXRTaXplKGJlYWtlckhpdFcsIGJlYWtlckhpdEgpO1xuICAgIHRoaXMucmlnaHRCZWFrZXJab25lLnNldFBvc2l0aW9uKEwucmlnaHRCZWFrZXJYLCBMLmJlYWtlclkpLnNldFNpemUoYmVha2VySGl0VywgYmVha2VySGl0SCk7XG5cbiAgICAvLyBCZWFrZXIgTGFiZWxzXG4gICAgY29uc3QgbGFiZWxZID0gTC5iZWFrZXJZICsgMTkwICogTC5iZWFrZXJTY2FsZSArIChMLmNvbXBhY3QgPyAxMiA6IDE2KTtcbiAgICB0aGlzLmxlZnRTbG90VGl0bGUuc2V0UG9zaXRpb24oTC5sZWZ0QmVha2VyWCwgbGFiZWxZKS5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcpO1xuICAgIHRoaXMubGVmdFNsb3RTdWIuc2V0UG9zaXRpb24oTC5sZWZ0QmVha2VyWCwgbGFiZWxZICsgKEwuY29tcGFjdCA/IDE0IDogMTgpKS5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTBweCcgOiAnMTFweCcpO1xuXG4gICAgdGhpcy5yaWdodFNsb3RUaXRsZS5zZXRQb3NpdGlvbihMLnJpZ2h0QmVha2VyWCwgbGFiZWxZKS5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcpO1xuICAgIHRoaXMucmlnaHRTbG90U3ViLnNldFBvc2l0aW9uKEwucmlnaHRCZWFrZXJYLCBsYWJlbFkgKyAoTC5jb21wYWN0ID8gMTQgOiAxOCkpLnNldEZvbnRTaXplKEwuY29tcGFjdCA/ICcxMHB4JyA6ICcxMXB4Jyk7XG5cbiAgICAvLyBTYWx0IEJyaWRnZVxuICAgIGNvbnN0IGJyaWRnZVkgPSB0aGlzLnNhbHRCcmlkZ2VDb25uZWN0ZWQgPyBMLmJyaWRnZVlDb25uZWN0ZWQgOiBMLmJyaWRnZVlEaXNjb25uZWN0ZWQ7XG4gICAgdGhpcy5zYWx0QnJpZGdlU3ByaXRlLnNldFBvc2l0aW9uKEwuYnJpZGdlWCwgYnJpZGdlWSkuc2V0U2NhbGUoTC5icmlkZ2VTY2FsZVgsIEwuYnJpZGdlU2NhbGVZKTtcbiAgICB0aGlzLnNhbHRCcmlkZ2Vab25lXG4gICAgICAuc2V0UG9zaXRpb24oTC5icmlkZ2VYLCAoTC5icmlkZ2VZQ29ubmVjdGVkICsgTC5icmlkZ2VZRGlzY29ubmVjdGVkKSAqIDAuNSlcbiAgICAgIC5zZXRTaXplKE1hdGgubWF4KDEyMCwgKEwucmlnaHRCZWFrZXJYIC0gTC5sZWZ0QmVha2VyWCkgKiAwLjY1KSwgMTEwKTtcbiAgICB0aGlzLmJyaWRnZVByb21wdFRleHQuc2V0UG9zaXRpb24oTC5icmlkZ2VYLCBMLmJyaWRnZVlEaXNjb25uZWN0ZWQgLSA1NiAqIEwuYmVha2VyU2NhbGUpO1xuXG4gICAgLy8gVm9sdG1ldGVyXG4gICAgdGhpcy52b2x0TWFpblRleHQuc2V0UG9zaXRpb24oTC52b2x0bWV0ZXJYLCBMLnZvbHRtZXRlclkgLSAoTC5jb21wYWN0ID8gMTAgOiAxMikpLnNldEZvbnRTaXplKEwuY29tcGFjdCA/ICcyMnB4JyA6ICcyOHB4Jyk7XG4gICAgdGhpcy52b2x0Rm9ybXVsYVRleHQuc2V0UG9zaXRpb24oTC52b2x0bWV0ZXJYLCBMLnZvbHRtZXRlclkgKyAoTC5jb21wYWN0ID8gMTIgOiAxNikpLnNldEZvbnRTaXplKEwuY29tcGFjdCA/ICcxMHB4JyA6ICcxMXB4Jyk7XG4gICAgdGhpcy52b2x0U3RhdHVzVGV4dC5zZXRQb3NpdGlvbihMLnZvbHRtZXRlclgsIEwudm9sdG1ldGVyWSArIChMLmNvbXBhY3QgPyAyNiA6IDMzKSkuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gJzEwcHgnIDogJzEycHgnKTtcblxuICAgIC8vIE91dHBvc3QgQnVsYlxuICAgIHRoaXMuYnVsYlNwcml0ZS5zZXRQb3NpdGlvbihMLmJ1bGJYLCBMLmJ1bGJZKS5zZXRTY2FsZShMLmJ1bGJTY2FsZSk7XG4gICAgdGhpcy5idWxiTGFiZWxUZXh0LnNldFBvc2l0aW9uKEwuYnVsYlgsIEwuYnVsYlkgKyA5NCAqIEwuYnVsYlNjYWxlICsgMTApLnNldEZvbnRTaXplKEwuY29tcGFjdCA/ICcxMXB4JyA6ICcxMnB4Jyk7XG4gICAgdGhpcy5jaGFyZ2VQY3RUZXh0LnNldFBvc2l0aW9uKEwuYnVsYlgsIEwuYnVsYlkgKyA5NCAqIEwuYnVsYlNjYWxlICsgNDQpLnNldEZvbnRTaXplKEwuY29tcGFjdCA/ICcxMHB4JyA6ICcxMXB4Jyk7XG5cbiAgICAvLyBDb29saW5nIEZhblxuICAgIHRoaXMuZmFuU3ByaXRlLnNldFBvc2l0aW9uKEwuZmFuWCwgTC5mYW5ZKS5zZXRTY2FsZShMLmZhblNjYWxlKTtcbiAgICB0aGlzLmZhblpvbmUuc2V0UG9zaXRpb24oTC5mYW5YLCBMLmZhblkpLnNldFNpemUoTWF0aC5tYXgoNzYsIDI0MCAqIEwuZmFuU2NhbGUpLCBNYXRoLm1heCg3NiwgMjQwICogTC5mYW5TY2FsZSkpO1xuICAgIHRoaXMuZmFuTGFiZWxUZXh0LnNldFBvc2l0aW9uKEwuZmFuWCwgTC5mYW5ZIC0gMTI4ICogTC5mYW5TY2FsZSAtIDEyKS5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTFweCcgOiAnMTJweCcpO1xuICAgIHRoaXMudGhlcm1hbFRleHQuc2V0UG9zaXRpb24oTC5mYW5YLCBMLmZhblkgKyAxMjggKiBMLmZhblNjYWxlICsgMTEpO1xuICAgIHRoaXMuZmxvd1JhdGVUZXh0LnNldFBvc2l0aW9uKEwuZmFuWCwgTC5mYW5ZICsgMTI4ICogTC5mYW5TY2FsZSArIDQ0KTtcblxuICAgIC8vIE92ZXJjbG9jayBNb2R1bGVcbiAgICB0aGlzLm9jWm9uZS5zZXRQb3NpdGlvbihMLm9jWCwgTC5vY1kpLnNldFNpemUoTC5vY1csIEwub2NIKTtcbiAgICB0aGlzLm9jVGl0bGVUZXh0LnNldFBvc2l0aW9uKEwub2NYLCBMLm9jWSAtIDE0KS5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTFweCcgOiAnMTJweCcpO1xuICAgIHRoaXMub2NTdGF0ZVRleHQuc2V0UG9zaXRpb24oTC5vY1gsIEwub2NZICsgMTIpLnNldEZvbnRTaXplKEwuY29tcGFjdCA/ICc5cHgnIDogJzEwcHgnKTtcblxuICAgIC8vIFRvcCBIVUQgQmFyXG4gICAgdGhpcy50b3BCYXJHZnguY2xlYXIoKTtcbiAgICB0aGlzLnRvcEJhckdmeC5maWxsU3R5bGUoMHgwOTE1MjIsIDAuOTIpO1xuICAgIHRoaXMudG9wQmFyR2Z4LmZpbGxSZWN0KDAsIDAsIHcsIEwudG9wQmFySCk7XG4gICAgdGhpcy50b3BCYXJHZngubGluZVN0eWxlKDIsIDB4MWUzYTVmLCAxKTtcbiAgICB0aGlzLnRvcEJhckdmeC5saW5lQmV0d2VlbigwLCBMLnRvcEJhckgsIHcsIEwudG9wQmFySCk7XG5cbiAgICAvLyBMZWF2ZSB0b3AtbGVmdCBicmVhdGhpbmcgcm9vbSBvbiBjb21wYWN0IG1vYmlsZSBmb3IgaG9zdCBQbGF5IG1lbnVcbiAgICBjb25zdCBsZWZ0UGFkID0gTC5jb21wYWN0ID8gNTIgOiAxODtcbiAgICB0aGlzLnN0YXRpb25UaXRsZVRleHQuc2V0UG9zaXRpb24obGVmdFBhZCwgTC50b3BCYXJIICogMC4zNikuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gJzE0cHgnIDogJzE4cHgnKTtcbiAgICB0aGlzLnByb2dyZXNzVGV4dC5zZXRQb3NpdGlvbihsZWZ0UGFkLCBMLnRvcEJhckggKiAwLjc0KS5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTBweCcgOiAnMTJweCcpO1xuICAgIHRoaXMudGFyZ2V0Vm9sdFRleHQuc2V0UG9zaXRpb24odyAqIDAuNSwgTC50b3BCYXJIICogMC41KS5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTRweCcgOiAnMTdweCcpO1xuXG4gICAgLy8gUmlnaHQtYWxpZ25lZCBIVUQgYnV0dG9uc1xuICAgIGNvbnN0IGJ0bkdhcCA9IEwuY29tcGFjdCA/IDYgOiAxMDtcbiAgICBjb25zdCBidG5XID0gTC5jb21wYWN0ID8gNjggOiA4NjtcbiAgICBjb25zdCBidG5IID0gTC5jb21wYWN0ID8gMzIgOiAzNDtcbiAgICBjb25zdCBidG5zID0gW3RoaXMubm90ZXNCdG4sIHRoaXMuaGludEJ0biwgdGhpcy5hdWRpb0J0biwgdGhpcy5yZXNldEJ0bl07XG4gICAgbGV0IGN1clggPSB3IC0gMTQgLSBidG5XIC8gMjtcbiAgICBmb3IgKGxldCBpID0gYnRucy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgYiA9IGJ0bnNbaV07XG4gICAgICBiLnNldFBvc2l0aW9uKGN1clgsIEwudG9wQmFySCAqIDAuNSk7XG4gICAgICBiLnNldFNpemUoYnRuVywgYnRuSCk7XG4gICAgICBjb25zdCBiZyA9IGIubGlzdFswXSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gICAgICBiZy5jbGVhcigpO1xuICAgICAgYmcuZmlsbFN0eWxlKDB4MTMyYjQyLCAwLjk1KTtcbiAgICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtYnRuVyAvIDIsIC1idG5IIC8gMiwgYnRuVywgYnRuSCwgNSk7XG4gICAgICBiZy5saW5lU3R5bGUoMS41LCAweDM4YmRmOCwgMC42NSk7XG4gICAgICBiZy5zdHJva2VSb3VuZGVkUmVjdCgtYnRuVyAvIDIsIC1idG5IIC8gMiwgYnRuVywgYnRuSCwgNSk7XG4gICAgICBjb25zdCBsYmwgPSBiLmxpc3RbMV0gYXMgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gICAgICBsYmwuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gJzExcHgnIDogJzEycHgnKTtcbiAgICAgIGN1clggLT0gYnRuVyArIGJ0bkdhcDtcbiAgICB9XG5cbiAgICAvLyBTdGF0dXMgQmFubmVyIHJpZ2h0IGJlbmVhdGggdG9wIEhVRCBiYXJcbiAgICBjb25zdCBiYW5uZXJZID0gTC50b3BCYXJIICsgKEwuY29tcGFjdCA/IDE0IDogMTgpO1xuICAgIHRoaXMuc3RhdHVzQmFubmVyVGV4dC5zZXRQb3NpdGlvbih3ICogMC41LCBiYW5uZXJZKS5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcpO1xuXG4gICAgLy8gQm90dG9tIEVsZWN0cm9kZSBUcmF5XG4gICAgY29uc3QgY2FyZEdhcCA9IEwuY29tcGFjdCA/IDggOiAxNDtcbiAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKEwuY29tcGFjdCA/IDEwNCA6IDEyNiwgKHcgLSA0MCAtIGNhcmRHYXAgKiA0KSAvIDUpO1xuICAgIGNvbnN0IGNhcmRIID0gTC5jb21wYWN0ID8gNjggOiA4MDtcbiAgICBjb25zdCB0b3RhbFRyYXlXID0gY2FyZFcgKiA1ICsgY2FyZEdhcCAqIDQ7XG4gICAgY29uc3Qgc3RhcnRYID0gKHcgLSB0b3RhbFRyYXlXKSAvIDIgKyBjYXJkVyAvIDI7XG5cbiAgICB0aGlzLnRyYXlHZnguY2xlYXIoKTtcbiAgICB0aGlzLnRyYXlHZnguZmlsbFN0eWxlKDB4MDkxNjIzLCAwLjkpO1xuICAgIHRoaXMudHJheUdmeC5maWxsUm91bmRlZFJlY3Qoc3RhcnRYIC0gY2FyZFcgLyAyIC0gMTIsIEwudHJheVkgLSBjYXJkSCAvIDIgLSA4LCB0b3RhbFRyYXlXICsgMjQsIGNhcmRIICsgMTYsIDEwKTtcbiAgICB0aGlzLnRyYXlHZngubGluZVN0eWxlKDEuNSwgMHgyNTQ5NmIsIDAuOSk7XG4gICAgdGhpcy50cmF5R2Z4LnN0cm9rZVJvdW5kZWRSZWN0KHN0YXJ0WCAtIGNhcmRXIC8gMiAtIDEyLCBMLnRyYXlZIC0gY2FyZEggLyAyIC0gOCwgdG90YWxUcmF5VyArIDI0LCBjYXJkSCArIDE2LCAxMCk7XG5cbiAgICB0aGlzLnRyYXlDYXJkcy5mb3JFYWNoKChjYXJkLCBpZHgpID0+IHtcbiAgICAgIGNhcmQudyA9IGNhcmRXO1xuICAgICAgY2FyZC5oID0gY2FyZEg7XG4gICAgICBjYXJkLmNvbnRhaW5lci5zZXRQb3NpdGlvbihzdGFydFggKyBpZHggKiAoY2FyZFcgKyBjYXJkR2FwKSwgTC50cmF5WSk7XG4gICAgICBjYXJkLmNvbnRhaW5lci5zZXRTaXplKGNhcmRXLCBjYXJkSCk7XG4gICAgICBjYXJkLnN5bWJvbFRleHQuc2V0UG9zaXRpb24oMTAsIC1jYXJkSCAqIDAuMikuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gJzE1cHgnIDogJzE4cHgnKTtcbiAgICAgIGNhcmQuZTBUZXh0LnNldFBvc2l0aW9uKDEwLCBjYXJkSCAqIDAuMDgpLnNldEZvbnRTaXplKEwuY29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4Jyk7XG4gICAgICBjYXJkLmJhZGdlVGV4dC5zZXRQb3NpdGlvbigxMCwgY2FyZEggKiAwLjMyKS5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTBweCcgOiAnMTFweCcpO1xuICAgIH0pO1xuXG4gICAgLy8gQ2VudGVyIFRpdGxlICYgVmljdG9yeSBPdmVybGF5c1xuICAgIHRoaXMudGl0bGVPdmVybGF5LnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMik7XG4gICAgdGhpcy50aXRsZUJnLmNsZWFyKCk7XG4gICAgY29uc3QgdHcgPSBNYXRoLm1pbig2MjAsIHcgLSAzMik7XG4gICAgY29uc3QgdGggPSBNYXRoLm1pbigzMTAsIGggLSA0MCk7XG4gICAgdGhpcy50aXRsZUJnLmZpbGxTdHlsZSgweDA3MTMxZSwgMC44OCk7XG4gICAgdGhpcy50aXRsZUJnLmZpbGxSb3VuZGVkUmVjdCgtdHcgLyAyLCAtdGggLyAyLCB0dywgdGgsIDEyKTtcbiAgICB0aGlzLnRpdGxlQmcubGluZVN0eWxlKDIsIDB4MzhiZGY4LCAwLjkpO1xuICAgIHRoaXMudGl0bGVCZy5zdHJva2VSb3VuZGVkUmVjdCgtdHcgLyAyLCAtdGggLyAyLCB0dywgdGgsIDEyKTtcbiAgICB0aGlzLnRpdGxlSGVhZGVyLnNldEZvbnRTaXplKEwuY29tcGFjdCA/ICcyOHB4JyA6ICc0MHB4Jyk7XG4gICAgdGhpcy50aXRsZVN1Yi5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTJweCcgOiAnMTVweCcpO1xuICAgIHRoaXMudGl0bGVEZXNjLnNldEZvbnRTaXplKEwuY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4Jyk7XG5cbiAgICB0aGlzLnZpY3RvcnlPdmVybGF5LnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMik7XG4gICAgdGhpcy52aWN0b3J5QmcuY2xlYXIoKTtcbiAgICBjb25zdCB2dyA9IE1hdGgubWluKDYyMCwgdyAtIDMyKTtcbiAgICBjb25zdCB2aCA9IE1hdGgubWluKDI4NiwgaCAtIDQwKTtcbiAgICB0aGlzLnZpY3RvcnlCZy5maWxsU3R5bGUoMHgwNzE3MjIsIDAuOTQpO1xuICAgIHRoaXMudmljdG9yeUJnLmZpbGxSb3VuZGVkUmVjdCgtdncgLyAyLCAtdmggLyAyLCB2dywgdmgsIDEyKTtcbiAgICB0aGlzLnZpY3RvcnlCZy5saW5lU3R5bGUoMiwgMHgzNGQzOTksIDAuOTUpO1xuICAgIHRoaXMudmljdG9yeUJnLnN0cm9rZVJvdW5kZWRSZWN0KC12dyAvIDIsIC12aCAvIDIsIHZ3LCB2aCwgMTIpO1xuICAgIHRoaXMudmljdG9yeVRpdGxlLnNldEZvbnRTaXplKEwuY29tcGFjdCA/ICcyMXB4JyA6ICcyN3B4Jyk7XG4gICAgdGhpcy52aWN0b3J5U3ViLnNldEZvbnRTaXplKEwuY29tcGFjdCA/ICcxMnB4JyA6ICcxNXB4Jyk7XG4gICAgdGhpcy52aWN0b3J5Tm90ZXNUZXh0LnNldEZvbnRTaXplKEwuY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4Jyk7XG5cbiAgICB0aGlzLnJlZnJlc2hUcmF5Q2FyZHMoKTtcbiAgICB0aGlzLnJlbmRlckR5bmFtaWNXb3JrYmVuY2goKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaFRyYXlDYXJkcygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGNhcmQgb2YgdGhpcy50cmF5Q2FyZHMpIHtcbiAgICAgIGNvbnN0IHNwZWMgPSBNRVRBTFNbY2FyZC5tZXRhbF07XG4gICAgICBjb25zdCBpc1NlbGVjdGVkID0gdGhpcy5zZWxlY3RlZE1ldGFsID09PSBjYXJkLm1ldGFsO1xuICAgICAgY29uc3QgaW5Bbm9kZSA9IHRoaXMuYW5vZGUgPT09IGNhcmQubWV0YWw7XG4gICAgICBjb25zdCBpbkNhdGhvZGUgPSB0aGlzLmNhdGhvZGUgPT09IGNhcmQubWV0YWw7XG5cbiAgICAgIGNhcmQuYmcuY2xlYXIoKTtcbiAgICAgIGNhcmQuYmcuZmlsbFN0eWxlKGlzU2VsZWN0ZWQgPyAweDE4M2M1YyA6IDB4MGYyNDM4LCAwLjk2KTtcbiAgICAgIGNhcmQuYmcuZmlsbFJvdW5kZWRSZWN0KC1jYXJkLncgLyAyLCAtY2FyZC5oIC8gMiwgY2FyZC53LCBjYXJkLmgsIDcpO1xuICAgICAgY29uc3QgYm9yZGVyQ29sID0gaXNTZWxlY3RlZFxuICAgICAgICA/IDB4MzhiZGY4XG4gICAgICAgIDogaW5Bbm9kZVxuICAgICAgICAgID8gMHg3ZGQzZmNcbiAgICAgICAgICA6IGluQ2F0aG9kZVxuICAgICAgICAgICAgPyAweGZiYmYyNFxuICAgICAgICAgICAgOiAweDJhNGI2YTtcbiAgICAgIGNhcmQuYmcubGluZVN0eWxlKGlzU2VsZWN0ZWQgPyAyLjUgOiAxLjUsIGJvcmRlckNvbCwgMSk7XG4gICAgICBjYXJkLmJnLnN0cm9rZVJvdW5kZWRSZWN0KC1jYXJkLncgLyAyLCAtY2FyZC5oIC8gMiwgY2FyZC53LCBjYXJkLmgsIDcpO1xuXG4gICAgICAvLyBEcmF3IG1pbmkgbWV0YWwgc3RyaXAgc3dhdGNoIG9uIGxlZnQgc2lkZSBvZiBjYXJkXG4gICAgICBjYXJkLnN0cmlwR2Z4LmNsZWFyKCk7XG4gICAgICBjb25zdCBzdyA9IDE0O1xuICAgICAgY29uc3Qgc2ggPSBjYXJkLmggLSAyMDtcbiAgICAgIGNvbnN0IHN4ID0gLWNhcmQudyAvIDIgKyAxMjtcbiAgICAgIGNvbnN0IHN5ID0gLXNoIC8gMjtcbiAgICAgIGNhcmQuc3RyaXBHZnguZmlsbFN0eWxlKHNwZWMuc3RyaXBDb2xvciwgMSk7XG4gICAgICBjYXJkLnN0cmlwR2Z4LmZpbGxSb3VuZGVkUmVjdChzeCwgc3ksIHN3LCBzaCwgMyk7XG4gICAgICBjYXJkLnN0cmlwR2Z4LmZpbGxTdHlsZShzcGVjLnN0cmlwSGlnaGxpZ2h0LCAwLjY1KTtcbiAgICAgIGNhcmQuc3RyaXBHZnguZmlsbFJlY3Qoc3ggKyAyLCBzeSArIDIsIDQsIHNoIC0gNCk7XG4gICAgICBjYXJkLnN0cmlwR2Z4LmxpbmVTdHlsZSgxLCBzcGVjLnN0cmlwRGFyaywgMSk7XG4gICAgICBjYXJkLnN0cmlwR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KHN4LCBzeSwgc3csIHNoLCAzKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hVSSgpOiB2b2lkIHtcbiAgICBjb25zdCBsZXZlbCA9IE9VVFBPU1RfTEVWRUxTW3RoaXMubGV2ZWxJbmRleF07XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0SW5mbztcblxuICAgIHRoaXMuc3RhdGlvblRpdGxlVGV4dC5zZXRUZXh0KGAke2xldmVsLmNvZGV9OiAke2xldmVsLm5hbWUudG9VcHBlckNhc2UoKX1gKTtcbiAgICB0aGlzLnRhcmdldFZvbHRUZXh0LnNldFRleHQoXG4gICAgICBgVEFSR0VUOiAke2Zvcm1hdFZvbHRhZ2UobGV2ZWwudGFyZ2V0Vm9sdGFnZSl9JHtsZXZlbC5yZXF1aXJlc092ZXJjbG9jayA/ICcgW09DXScgOiAnJ31gLFxuICAgICk7XG4gICAgdGhpcy5wcm9ncmVzc1RleHQuc2V0VGV4dChcbiAgICAgIGBPVVRQT1NUICR7dGhpcy5sZXZlbEluZGV4ICsgMX0vJHtPVVRQT1NUX0xFVkVMUy5sZW5ndGh9ICBcdTIwMjIgIFNDT1JFICR7dGhpcy5zY29yZX1gLFxuICAgICk7XG5cbiAgICB0aGlzLm5vdGVzQnRuTGFiZWwuc2V0VGV4dChgTk9URVMgJHt0aGlzLnNhdmVEYXRhLnVubG9ja2VkTm90ZXMubGVuZ3RofS8ke01FVEFMX09SREVSLmxlbmd0aH1gKTtcbiAgICB0aGlzLmF1ZGlvQnRuTGFiZWwuc2V0VGV4dCh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdTRlggT0ZGJyA6ICdTRlggT04nKTtcblxuICAgIC8vIFVwZGF0ZSBCZWFrZXIgc3VibGFiZWxzXG4gICAgaWYgKHRoaXMuYW5vZGUpIHtcbiAgICAgIGNvbnN0IG0gPSBNRVRBTFNbdGhpcy5hbm9kZV07XG4gICAgICB0aGlzLmxlZnRTbG90U3ViLnNldFRleHQoYCR7bS5pZH0gKCR7Zm9ybWF0Vm9sdGFnZShtLmUwKX0pIFx1MjAyMiAke20uc29sdXRpb25Gb3JtdWxhfWApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmxlZnRTbG90U3ViLnNldFRleHQoJ1RhcCBvciBEcmFnIE1ldGFsIFN0cmlwJyk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuY2F0aG9kZSkge1xuICAgICAgY29uc3QgbSA9IE1FVEFMU1t0aGlzLmNhdGhvZGVdO1xuICAgICAgdGhpcy5yaWdodFNsb3RTdWIuc2V0VGV4dChgJHttLmlkfSAoJHtmb3JtYXRWb2x0YWdlKG0uZTApfSkgXHUyMDIyICR7bS5zb2x1dGlvbkZvcm11bGF9YCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucmlnaHRTbG90U3ViLnNldFRleHQoJ1RhcCBvciBEcmFnIE1ldGFsIFN0cmlwJyk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIFNhbHQgQnJpZGdlIHBvc2l0aW9uICYgcHJvbXB0XG4gICAgaWYgKEwpIHtcbiAgICAgIGNvbnN0IHRhcmdldEJyaWRnZVkgPSB0aGlzLnNhbHRCcmlkZ2VDb25uZWN0ZWQgPyBMLmJyaWRnZVlDb25uZWN0ZWQgOiBMLmJyaWRnZVlEaXNjb25uZWN0ZWQ7XG4gICAgICB0aGlzLnNhbHRCcmlkZ2VTcHJpdGUuc2V0WSh0YXJnZXRCcmlkZ2VZKTtcbiAgICAgIHRoaXMuYnJpZGdlUHJvbXB0VGV4dC5zZXRWaXNpYmxlKCF0aGlzLnNhbHRCcmlkZ2VDb25uZWN0ZWQgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIFN0YXR1cyBCYW5uZXJcbiAgICBjb25zdCBtc2cgPSB0aGlzLmhpbnRWaXNpYmxlID8gYEhJTlQ6ICR7bGV2ZWwuaGludH1gIDogdGhpcy5zdGF0dXNSZWFzb247XG4gICAgdGhpcy5zdGF0dXNCYW5uZXJUZXh0LnNldFRleHQobXNnKTtcblxuICAgIGNvbnN0IGlzTG9ja2VkID1cbiAgICAgIHRoaXMuc3RhdHVzID09PSAnbG9ja2VkX3JldmVyc2UnIHx8XG4gICAgICB0aGlzLnN0YXR1cyA9PT0gJ2xvY2tlZF9taXNtYXRjaCcgfHxcbiAgICAgIHRoaXMuc3RhdHVzID09PSAnbG9ja2VkX292ZXJoZWF0JztcbiAgICBjb25zdCBiYW5uZXJDb2xvciA9IHRoaXMuaGludFZpc2libGVcbiAgICAgID8gMHgxZTNhNWZcbiAgICAgIDogaXNMb2NrZWRcbiAgICAgICAgPyAweDdmMWQxZFxuICAgICAgICA6IHRoaXMuc3RhdHVzID09PSAncnVubmluZycgfHwgdGhpcy5zdGF0dXMgPT09ICdwb3dlcmVkJ1xuICAgICAgICAgID8gMHgwNjRlM2JcbiAgICAgICAgICA6IDB4MGYyNTNhO1xuICAgIGNvbnN0IGJhbm5lclN0cm9rZSA9IHRoaXMuaGludFZpc2libGVcbiAgICAgID8gMHgzOGJkZjhcbiAgICAgIDogaXNMb2NrZWRcbiAgICAgICAgPyAweGY4NzE3MVxuICAgICAgICA6IHRoaXMuc3RhdHVzID09PSAncnVubmluZycgfHwgdGhpcy5zdGF0dXMgPT09ICdwb3dlcmVkJ1xuICAgICAgICAgID8gMHgzNGQzOTlcbiAgICAgICAgICA6IDB4MmI1MDczO1xuXG4gICAgaWYgKEwpIHtcbiAgICAgIGNvbnN0IGJ3ID0gTWF0aC5taW4oTC53IC0gMjgsIE1hdGgubWF4KDMyMCwgdGhpcy5zdGF0dXNCYW5uZXJUZXh0LndpZHRoICsgMzIpKTtcbiAgICAgIGNvbnN0IGJoID0gTC5jb21wYWN0ID8gMjQgOiAyODtcbiAgICAgIGNvbnN0IGJ5ID0gTC50b3BCYXJIICsgKEwuY29tcGFjdCA/IDE0IDogMTgpO1xuICAgICAgdGhpcy5zdGF0dXNCYW5uZXJHZnguY2xlYXIoKTtcbiAgICAgIHRoaXMuc3RhdHVzQmFubmVyR2Z4LmZpbGxTdHlsZShiYW5uZXJDb2xvciwgMC45Mik7XG4gICAgICB0aGlzLnN0YXR1c0Jhbm5lckdmeC5maWxsUm91bmRlZFJlY3QoTC53IC8gMiAtIGJ3IC8gMiwgYnkgLSBiaCAvIDIsIGJ3LCBiaCwgNik7XG4gICAgICB0aGlzLnN0YXR1c0Jhbm5lckdmeC5saW5lU3R5bGUoMS41LCBiYW5uZXJTdHJva2UsIDAuOTUpO1xuICAgICAgdGhpcy5zdGF0dXNCYW5uZXJHZnguc3Ryb2tlUm91bmRlZFJlY3QoTC53IC8gMiAtIGJ3IC8gMiwgYnkgLSBiaCAvIDIsIGJ3LCBiaCwgNik7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIFZvbHRtZXRlciBSZWFkb3V0XG4gICAgaWYgKHRoaXMubWVhc3VyZWRWb2x0YWdlICE9PSBudWxsKSB7XG4gICAgICB0aGlzLnZvbHRNYWluVGV4dC5zZXRUZXh0KGZvcm1hdFZvbHRhZ2UodGhpcy5tZWFzdXJlZFZvbHRhZ2UpKTtcbiAgICAgIGNvbnN0IHJhdyA9IHRoaXMuYW5vZGUgJiYgdGhpcy5jYXRob2RlID8gY29tcHV0ZVJhd1ZvbHRhZ2UodGhpcy5hbm9kZSwgdGhpcy5jYXRob2RlKSA6IDA7XG4gICAgICBjb25zdCBmb3JtdWxhID1cbiAgICAgICAgdGhpcy5hbm9kZSAmJiB0aGlzLmNhdGhvZGVcbiAgICAgICAgICA/IGAke2Zvcm1hdFZvbHRhZ2UoTUVUQUxTW3RoaXMuY2F0aG9kZV0uZTApfSBcdTIyMTIgKCR7Zm9ybWF0Vm9sdGFnZShNRVRBTFNbdGhpcy5hbm9kZV0uZTApfSkke1xuICAgICAgICAgICAgICB0aGlzLm92ZXJjbG9ja0FjdGl2ZSAmJiByYXcgPiAwID8gJyBcdTAwRDcxLjI1JyA6ICcnXG4gICAgICAgICAgICB9YFxuICAgICAgICAgIDogJ0VcdTAwQjBjZWxsID0gRVx1MDBCMGNhdGggXHUyMjEyIEVcdTAwQjBhbic7XG4gICAgICB0aGlzLnZvbHRGb3JtdWxhVGV4dC5zZXRUZXh0KGZvcm11bGEpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnZvbHRNYWluVGV4dC5zZXRUZXh0KCctLS0gVicpO1xuICAgICAgdGhpcy52b2x0Rm9ybXVsYVRleHQuc2V0VGV4dCgnRVx1MDBCMGNlbGwgPSBFXHUwMEIwY2F0aCBcdTIyMTIgRVx1MDBCMGFuJyk7XG4gICAgfVxuXG4gICAgaWYgKGlzTG9ja2VkKSB7XG4gICAgICB0aGlzLnZvbHRNYWluVGV4dC5zZXRDb2xvcignI2Y4NzE3MScpO1xuICAgICAgdGhpcy52b2x0U3RhdHVzVGV4dC5zZXRUZXh0KCdDSVJDVUlUIExPQ0tFRCcpLnNldENvbG9yKCcjZjg3MTcxJyk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnN0YXR1cyA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICB0aGlzLnZvbHRNYWluVGV4dC5zZXRDb2xvcignIzM0ZDM5OScpO1xuICAgICAgdGhpcy52b2x0U3RhdHVzVGV4dFxuICAgICAgICAuc2V0VGV4dCh0aGlzLm92ZXJjbG9ja0FjdGl2ZSA/ICdPVkVSQ0xPQ0sgQUNUSVZFJyA6ICdDSVJDVUlUIEFDVElWRScpXG4gICAgICAgIC5zZXRDb2xvcignIzM0ZDM5OScpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zdGF0dXMgPT09ICdwb3dlcmVkJykge1xuICAgICAgdGhpcy52b2x0TWFpblRleHQuc2V0Q29sb3IoJyMzNGQzOTknKTtcbiAgICAgIHRoaXMudm9sdFN0YXR1c1RleHQuc2V0VGV4dCgnT1VUUE9TVCBPTkxJTkUnKS5zZXRDb2xvcignIzM0ZDM5OScpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnZvbHRNYWluVGV4dC5zZXRDb2xvcignIzM4YmRmOCcpO1xuICAgICAgdGhpcy52b2x0U3RhdHVzVGV4dC5zZXRUZXh0KCdTVEFOREJZJykuc2V0Q29sb3IoJyNmYmJmMjQnKTtcbiAgICB9XG5cbiAgICAvLyBPdmVyY2xvY2sgbW9kdWxlIHRleHRcbiAgICBpZiAoIXRoaXMuc2F2ZURhdGEub3ZlcmNsb2NrVW5sb2NrZWQpIHtcbiAgICAgIHRoaXMub2NUaXRsZVRleHQuc2V0Q29sb3IoJyM5NGEzYjgnKTtcbiAgICAgIHRoaXMub2NTdGF0ZVRleHRcbiAgICAgICAgLnNldFRleHQoYExPQ0tFRCAoJHt0aGlzLnNhdmVEYXRhLnVubG9ja2VkTm90ZXMubGVuZ3RofS81IE5PVEVTKWApXG4gICAgICAgIC5zZXRDb2xvcignIzY0NzQ4YicpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5vdmVyY2xvY2tBY3RpdmUpIHtcbiAgICAgIHRoaXMub2NUaXRsZVRleHQuc2V0Q29sb3IoJyNmYmJmMjQnKTtcbiAgICAgIHRoaXMub2NTdGF0ZVRleHQuc2V0VGV4dCgnRU5HQUdFRCAoXHUwMEQ3MS4yNSknKS5zZXRDb2xvcignIzM0ZDM5OScpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm9jVGl0bGVUZXh0LnNldENvbG9yKCcjN2RkM2ZjJyk7XG4gICAgICB0aGlzLm9jU3RhdGVUZXh0LnNldFRleHQoJ1JFQURZIFx1MjAxNCBUQVAgVE8gRU5HQUdFJykuc2V0Q29sb3IoJyNjYmQ1ZTEnKTtcbiAgICB9XG5cbiAgICB0aGlzLnJlZnJlc2hUcmF5Q2FyZHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRHluYW1pY1dvcmtiZW5jaCgpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXRJbmZvO1xuICAgIGlmICghTCkgcmV0dXJuO1xuXG4gICAgY29uc3QgaXNSdW5uaW5nID0gdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnN0YXR1cyA9PT0gJ3J1bm5pbmcnO1xuICAgIGNvbnN0IGlzUG93ZXJlZCA9IHRoaXMuc3RhdHVzID09PSAncG93ZXJlZCc7XG4gICAgY29uc3QgaXNMb2NrZWQgPVxuICAgICAgdGhpcy5zdGF0dXMgPT09ICdsb2NrZWRfcmV2ZXJzZScgfHxcbiAgICAgIHRoaXMuc3RhdHVzID09PSAnbG9ja2VkX21pc21hdGNoJyB8fFxuICAgICAgdGhpcy5zdGF0dXMgPT09ICdsb2NrZWRfb3ZlcmhlYXQnO1xuXG4gICAgLy8gMS4gQ29wcGVyIFdpcmUgUGF0aDogQW5vZGUgY2xhbXAgLT4gVm9sdG1ldGVyIC0+IE91dHBvc3QgQnVsYiAtPiBDYXRob2RlIGNsYW1wXG4gICAgY29uc3QgYW5vZGVUb3BYID0gTC5sZWZ0QmVha2VyWCAtIDI4ICogTC5iZWFrZXJTY2FsZTtcbiAgICBjb25zdCBhbm9kZVRvcFkgPSBMLmJlYWtlclkgLSAxNDUgKiBMLmJlYWtlclNjYWxlO1xuICAgIGNvbnN0IGNhdGhvZGVUb3BYID0gTC5yaWdodEJlYWtlclggKyAyOCAqIEwuYmVha2VyU2NhbGU7XG4gICAgY29uc3QgY2F0aG9kZVRvcFkgPSBMLmJlYWtlclkgLSAxNDUgKiBMLmJlYWtlclNjYWxlO1xuXG4gICAgY29uc3Qgd2lyZVB0cyA9IFtcbiAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKGFub2RlVG9wWCwgYW5vZGVUb3BZKSxcbiAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKGFub2RlVG9wWCwgTC52b2x0bWV0ZXJZKSxcbiAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKEwudm9sdG1ldGVyWCwgTC52b2x0bWV0ZXJZKSxcbiAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKEwuYnVsYlgsIEwudm9sdG1ldGVyWSksXG4gICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihMLmJ1bGJYLCBMLmJ1bGJZICsgNDAgKiBMLmJ1bGJTY2FsZSksXG4gICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihjYXRob2RlVG9wWCwgTC5idWxiWSArIDQwICogTC5idWxiU2NhbGUpLFxuICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoY2F0aG9kZVRvcFgsIGNhdGhvZGVUb3BZKSxcbiAgICBdO1xuXG4gICAgdGhpcy53aXJlR2Z4LmNsZWFyKCk7XG4gICAgLy8gT3V0ZXIgZ2xvdyB3aGVuIGFjdGl2ZSBvciBsb2NrZWRcbiAgICBpZiAoaXNSdW5uaW5nIHx8IGlzUG93ZXJlZCkge1xuICAgICAgdGhpcy53aXJlR2Z4LmxpbmVTdHlsZSgxMCwgdGhpcy5vdmVyY2xvY2tBY3RpdmUgPyAweGY1OWUwYiA6IDB4MzhiZGY4LCAwLjI1ICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogNikgKiAwLjA4KTtcbiAgICAgIHRoaXMuc3Ryb2tlUG9seWxpbmUodGhpcy53aXJlR2Z4LCB3aXJlUHRzKTtcbiAgICB9IGVsc2UgaWYgKGlzTG9ja2VkKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuMjUgKyBNYXRoLmFicyhNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAxMCkpICogMC40O1xuICAgICAgdGhpcy53aXJlR2Z4LmxpbmVTdHlsZSgxMCwgMHhlZjQ0NDQsIHB1bHNlKTtcbiAgICAgIHRoaXMuc3Ryb2tlUG9seWxpbmUodGhpcy53aXJlR2Z4LCB3aXJlUHRzKTtcbiAgICB9XG5cbiAgICAvLyBDb3BwZXIgY29yZSB3aXJlXG4gICAgdGhpcy53aXJlR2Z4LmxpbmVTdHlsZSg1LCBpc0xvY2tlZCA/IDB4ZWY0NDQ0IDogMHhkOTc3NDIsIDEpO1xuICAgIHRoaXMuc3Ryb2tlUG9seWxpbmUodGhpcy53aXJlR2Z4LCB3aXJlUHRzKTtcbiAgICB0aGlzLndpcmVHZngubGluZVN0eWxlKDIsIGlzTG9ja2VkID8gMHhmY2E1YTUgOiAweGZkYmE3NCwgMC44NSk7XG4gICAgdGhpcy5zdHJva2VQb2x5bGluZSh0aGlzLndpcmVHZngsIHdpcmVQdHMpO1xuXG4gICAgLy8gMi4gRWxlY3Ryb2x5dGUgTGlxdWlkcyBpbnNpZGUgYm90aCBiZWFrZXJzXG4gICAgdGhpcy5saXF1aWRHZnguY2xlYXIoKTtcbiAgICB0aGlzLmRyYXdCZWFrZXJMaXF1aWQoTC5sZWZ0QmVha2VyWCwgTC5iZWFrZXJZLCBMLmJlYWtlclNjYWxlLCB0aGlzLmFub2RlKTtcbiAgICB0aGlzLmRyYXdCZWFrZXJMaXF1aWQoTC5yaWdodEJlYWtlclgsIEwuYmVha2VyWSwgTC5iZWFrZXJTY2FsZSwgdGhpcy5jYXRob2RlKTtcblxuICAgIC8vIDMuIE1ldGFsIEVsZWN0cm9kZSBTdHJpcHMgaW5zaWRlIGJlYWtlcnMgKHdpdGggb3hpZGF0aW9uIHNocmluayAmIHJlZHVjdGlvbiBwbGF0aW5nISlcbiAgICB0aGlzLnN0cmlwR2Z4LmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuYW5vZGUpIHtcbiAgICAgIHRoaXMuZHJhd0VsZWN0cm9kZVN0cmlwKFxuICAgICAgICBhbm9kZVRvcFgsXG4gICAgICAgIEwuYmVha2VyWSxcbiAgICAgICAgTC5iZWFrZXJTY2FsZSxcbiAgICAgICAgdGhpcy5hbm9kZSxcbiAgICAgICAgJ2Fub2RlJyxcbiAgICAgICAgdGhpcy5hbm9kZUhlYWx0aCxcbiAgICAgICAgMCxcbiAgICAgICk7XG4gICAgfVxuICAgIGlmICh0aGlzLmNhdGhvZGUpIHtcbiAgICAgIHRoaXMuZHJhd0VsZWN0cm9kZVN0cmlwKFxuICAgICAgICBjYXRob2RlVG9wWCxcbiAgICAgICAgTC5iZWFrZXJZLFxuICAgICAgICBMLmJlYWtlclNjYWxlLFxuICAgICAgICB0aGlzLmNhdGhvZGUsXG4gICAgICAgICdjYXRob2RlJyxcbiAgICAgICAgMS4wLFxuICAgICAgICB0aGlzLmNhdGhvZGVQbGF0aW5nLFxuICAgICAgKTtcbiAgICB9XG5cbiAgICAvLyA0LiBWb2x0bWV0ZXIgSG91c2luZ1xuICAgIHRoaXMudm9sdG1ldGVyR2Z4LmNsZWFyKCk7XG4gICAgY29uc3QgdnggPSBMLnZvbHRtZXRlclggLSBMLnZvbHRtZXRlclcgLyAyO1xuICAgIGNvbnN0IHZ5ID0gTC52b2x0bWV0ZXJZIC0gTC52b2x0bWV0ZXJIIC8gMjtcbiAgICB0aGlzLnZvbHRtZXRlckdmeC5maWxsU3R5bGUoMHgwYjE5MjcsIDAuOTYpO1xuICAgIHRoaXMudm9sdG1ldGVyR2Z4LmZpbGxSb3VuZGVkUmVjdCh2eCwgdnksIEwudm9sdG1ldGVyVywgTC52b2x0bWV0ZXJILCA4KTtcbiAgICBjb25zdCB2bUJvcmRlciA9IGlzTG9ja2VkID8gMHhlZjQ0NDQgOiBpc1J1bm5pbmcgfHwgaXNQb3dlcmVkID8gMHgzNGQzOTkgOiAweDM4YmRmODtcbiAgICB0aGlzLnZvbHRtZXRlckdmeC5saW5lU3R5bGUoMi41LCB2bUJvcmRlciwgMSk7XG4gICAgdGhpcy52b2x0bWV0ZXJHZnguc3Ryb2tlUm91bmRlZFJlY3QodngsIHZ5LCBMLnZvbHRtZXRlclcsIEwudm9sdG1ldGVySCwgOCk7XG4gICAgLy8gSW5uZXIgTENEIHNjcmVlbiByZWNlc3NcbiAgICB0aGlzLnZvbHRtZXRlckdmeC5maWxsU3R5bGUoMHgwNjEwMTksIDEpO1xuICAgIHRoaXMudm9sdG1ldGVyR2Z4LmZpbGxSb3VuZGVkUmVjdCh2eCArIDgsIHZ5ICsgNywgTC52b2x0bWV0ZXJXIC0gMTYsIEwudm9sdG1ldGVySCAqIDAuNTIsIDUpO1xuXG4gICAgLy8gNS4gT3V0cG9zdCBCdWxiIEZpbGFtZW50IEdsb3cgJiBDaGFyZ2UgQmFyXG4gICAgdGhpcy5idWxiR2xvd0dmeC5jbGVhcigpO1xuICAgIGNvbnN0IGJ1bGJMaWdodCA9IGlzUG93ZXJlZFxuICAgICAgPyAxLjBcbiAgICAgIDogaXNSdW5uaW5nXG4gICAgICAgID8gMC4zNSArIHRoaXMuY2hhcmdlUHJvZ3Jlc3MgKiAwLjY1XG4gICAgICAgIDogdGhpcy5zY3JlZW4gPT09ICd0aXRsZSdcbiAgICAgICAgICA/IDAuMjUgKyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAyKSAqIDAuMDhcbiAgICAgICAgICA6IDA7XG4gICAgaWYgKGJ1bGJMaWdodCA+IDAuMDIpIHtcbiAgICAgIGNvbnN0IGdsb3dZID0gTC5idWxiWSAtIDMwICogTC5idWxiU2NhbGU7XG4gICAgICBjb25zdCByMSA9IDg4ICogTC5idWxiU2NhbGUgKiAoMC44NSArIGJ1bGJMaWdodCAqIDAuNDUpO1xuICAgICAgY29uc3QgcjIgPSA0NiAqIEwuYnVsYlNjYWxlICogKDAuODUgKyBidWxiTGlnaHQgKiAwLjMpO1xuICAgICAgdGhpcy5idWxiR2xvd0dmeC5maWxsU3R5bGUodGhpcy5vdmVyY2xvY2tBY3RpdmUgPyAweDM4YmRmOCA6IDB4ZmJiZjI0LCAwLjE2ICogYnVsYkxpZ2h0KTtcbiAgICAgIHRoaXMuYnVsYkdsb3dHZnguZmlsbENpcmNsZShMLmJ1bGJYLCBnbG93WSwgcjEpO1xuICAgICAgdGhpcy5idWxiR2xvd0dmeC5maWxsU3R5bGUoMHhmZWYwOGEsIDAuMzggKiBidWxiTGlnaHQpO1xuICAgICAgdGhpcy5idWxiR2xvd0dmeC5maWxsQ2lyY2xlKEwuYnVsYlgsIGdsb3dZLCByMik7XG4gICAgfVxuXG4gICAgdGhpcy5jaGFyZ2VCYXJHZnguY2xlYXIoKTtcbiAgICBjb25zdCBjYlcgPSBMLmNvbXBhY3QgPyA5NCA6IDExODtcbiAgICBjb25zdCBjYkggPSAxMjtcbiAgICBjb25zdCBjYlggPSBMLmJ1bGJYIC0gY2JXIC8gMjtcbiAgICBjb25zdCBjYlkgPSBMLmJ1bGJZICsgOTQgKiBMLmJ1bGJTY2FsZSArIDIyO1xuICAgIHRoaXMuY2hhcmdlQmFyR2Z4LmZpbGxTdHlsZSgweDBiMTkyNywgMC45NSk7XG4gICAgdGhpcy5jaGFyZ2VCYXJHZnguZmlsbFJvdW5kZWRSZWN0KGNiWCwgY2JZLCBjYlcsIGNiSCwgNCk7XG4gICAgdGhpcy5jaGFyZ2VCYXJHZnguZmlsbFN0eWxlKGlzUG93ZXJlZCA/IDB4MzRkMzk5IDogMHhmYmJmMjQsIDEpO1xuICAgIHRoaXMuY2hhcmdlQmFyR2Z4LmZpbGxSb3VuZGVkUmVjdChjYlggKyAyLCBjYlkgKyAyLCAoY2JXIC0gNCkgKiB0aGlzLmNoYXJnZVByb2dyZXNzLCBjYkggLSA0LCAzKTtcbiAgICB0aGlzLmNoYXJnZUJhckdmeC5saW5lU3R5bGUoMSwgMHgzOGJkZjgsIDAuNyk7XG4gICAgdGhpcy5jaGFyZ2VCYXJHZnguc3Ryb2tlUm91bmRlZFJlY3QoY2JYLCBjYlksIGNiVywgY2JILCA0KTtcbiAgICB0aGlzLmNoYXJnZVBjdFRleHQuc2V0VGV4dChgQ0hBUkdFICR7TWF0aC5yb3VuZCh0aGlzLmNoYXJnZVByb2dyZXNzICogMTAwKX0lYCk7XG5cbiAgICAvLyA2LiBUaGVybWFsIEdhdWdlIGJlbmVhdGggQ29vbGluZyBGYW5cbiAgICB0aGlzLnRoZXJtYWxHZnguY2xlYXIoKTtcbiAgICBjb25zdCB0Z1cgPSBMLmNvbXBhY3QgPyA5NCA6IDExODtcbiAgICBjb25zdCB0Z0ggPSAxMTtcbiAgICBjb25zdCB0Z1ggPSBMLmZhblggLSB0Z1cgLyAyO1xuICAgIGNvbnN0IHRnWSA9IEwuZmFuWSArIDEyOCAqIEwuZmFuU2NhbGUgKyAyMztcbiAgICBjb25zdCB0ZW1wUGN0ID0gUGhhc2VyLk1hdGguQ2xhbXAoXG4gICAgICAodGhpcy50ZW1wZXJhdHVyZSAtIEFNQklFTlRfVEVNUF9DKSAvIChPVkVSSEVBVF9UUklQX0MgLSBBTUJJRU5UX1RFTVBfQyksXG4gICAgICAwLFxuICAgICAgMSxcbiAgICApO1xuICAgIGNvbnN0IHRlbXBDb2xvciA9XG4gICAgICB0aGlzLnRlbXBlcmF0dXJlID49IDgwID8gMHhlZjQ0NDQgOiB0aGlzLnRlbXBlcmF0dXJlID49IE9WRVJIRUFUX1dBUk5fQyA/IDB4ZjU5ZTBiIDogMHgzNGQzOTk7XG4gICAgdGhpcy50aGVybWFsR2Z4LmZpbGxTdHlsZSgweDBiMTkyNywgMC45NSk7XG4gICAgdGhpcy50aGVybWFsR2Z4LmZpbGxSb3VuZGVkUmVjdCh0Z1gsIHRnWSwgdGdXLCB0Z0gsIDQpO1xuICAgIHRoaXMudGhlcm1hbEdmeC5maWxsU3R5bGUodGVtcENvbG9yLCAxKTtcbiAgICB0aGlzLnRoZXJtYWxHZnguZmlsbFJvdW5kZWRSZWN0KHRnWCArIDIsIHRnWSArIDIsICh0Z1cgLSA0KSAqIHRlbXBQY3QsIHRnSCAtIDQsIDMpO1xuICAgIHRoaXMudGhlcm1hbEdmeC5saW5lU3R5bGUoMSwgdGVtcENvbG9yLCAwLjgpO1xuICAgIHRoaXMudGhlcm1hbEdmeC5zdHJva2VSb3VuZGVkUmVjdCh0Z1gsIHRnWSwgdGdXLCB0Z0gsIDQpO1xuXG4gICAgY29uc3QgZWZmID1cbiAgICAgIHRoaXMudGVtcGVyYXR1cmUgPD0gT1ZFUkhFQVRfV0FSTl9DXG4gICAgICAgID8gMTAwXG4gICAgICAgIDogTWF0aC5yb3VuZChcbiAgICAgICAgICAgIFBoYXNlci5NYXRoLkNsYW1wKFxuICAgICAgICAgICAgICAxMDAgLSAoKHRoaXMudGVtcGVyYXR1cmUgLSBPVkVSSEVBVF9XQVJOX0MpIC8gKE9WRVJIRUFUX1RSSVBfQyAtIE9WRVJIRUFUX1dBUk5fQykpICogNTgsXG4gICAgICAgICAgICAgIDQyLFxuICAgICAgICAgICAgICAxMDAsXG4gICAgICAgICAgICApLFxuICAgICAgICAgICk7XG4gICAgdGhpcy50aGVybWFsVGV4dFxuICAgICAgLnNldFRleHQoYCR7TWF0aC5yb3VuZCh0aGlzLnRlbXBlcmF0dXJlKX1cdTAwQjBDYClcbiAgICAgIC5zZXRDb2xvcih0aGlzLnRlbXBlcmF0dXJlID49IDgwID8gJyNmODcxNzEnIDogdGhpcy50ZW1wZXJhdHVyZSA+PSBPVkVSSEVBVF9XQVJOX0MgPyAnI2ZiYmYyNCcgOiAnIzM0ZDM5OScpO1xuICAgIHRoaXMuZmxvd1JhdGVUZXh0LnNldFRleHQoYElPTiBGTE9XICR7ZWZmfSVgKTtcblxuICAgIC8vIDcuIE92ZXJjbG9jayBDaXJjdWl0IFBhbmVsXG4gICAgdGhpcy5vY0dmeC5jbGVhcigpO1xuICAgIGNvbnN0IG94ID0gTC5vY1ggLSBMLm9jVyAvIDI7XG4gICAgY29uc3Qgb3kgPSBMLm9jWSAtIEwub2NIIC8gMjtcbiAgICB0aGlzLm9jR2Z4LmZpbGxTdHlsZSh0aGlzLm92ZXJjbG9ja0FjdGl2ZSA/IDB4MmMxYjA4IDogMHgwYzFkMmUsIDAuOTQpO1xuICAgIHRoaXMub2NHZnguZmlsbFJvdW5kZWRSZWN0KG94LCBveSwgTC5vY1csIEwub2NILCA4KTtcbiAgICBjb25zdCBvY0JvcmRlciA9ICF0aGlzLnNhdmVEYXRhLm92ZXJjbG9ja1VubG9ja2VkXG4gICAgICA/IDB4NDc1NTY5XG4gICAgICA6IHRoaXMub3ZlcmNsb2NrQWN0aXZlXG4gICAgICAgID8gMHhmNTllMGJcbiAgICAgICAgOiAweDM4YmRmODtcbiAgICB0aGlzLm9jR2Z4LmxpbmVTdHlsZSgyLCBvY0JvcmRlciwgMSk7XG4gICAgdGhpcy5vY0dmeC5zdHJva2VSb3VuZGVkUmVjdChveCwgb3ksIEwub2NXLCBMLm9jSCwgOCk7XG5cbiAgICAvLyA4LiBQYXJ0aWNsZXM6IEVsZWN0cm9ucywgQmVha2VyIElvbnMsIFNhbHQgQnJpZGdlIElvbnMsIFNwYXJrbGVzLCBDb29saW5nIFdpbmRcbiAgICB0aGlzLnBhcnRpY2xlR2Z4LmNsZWFyKCk7XG5cbiAgICAvLyBFbGVjdHJvbnMgZmxvd2luZyBBbm9kZSAtPiBDYXRob2RlXG4gICAgaWYgKGlzUnVubmluZyB8fCB0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgZm9yIChjb25zdCBlIG9mIHRoaXMuZWxlY3Ryb25zKSB7XG4gICAgICAgIGNvbnN0IHB0ID0gdGhpcy5zYW1wbGVQb2x5bGluZSh3aXJlUHRzLCBlLnQpO1xuICAgICAgICB0aGlzLnBhcnRpY2xlR2Z4LmZpbGxTdHlsZSh0aGlzLm92ZXJjbG9ja0FjdGl2ZSA/IDB4ZmJiZjI0IDogMHgzOGJkZjgsIDAuNDUpO1xuICAgICAgICB0aGlzLnBhcnRpY2xlR2Z4LmZpbGxDaXJjbGUocHQueCwgcHQueSwgNy41KTtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZUdmeC5maWxsU3R5bGUoMHhlMGYyZmUsIDEpO1xuICAgICAgICB0aGlzLnBhcnRpY2xlR2Z4LmZpbGxDaXJjbGUocHQueCwgcHQueSwgMy42KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBCZWFrZXIgSW9uc1xuICAgIGlmIChpc1J1bm5pbmcpIHtcbiAgICAgIGZvciAoY29uc3QgaW9uIG9mIHRoaXMuaW9ucykge1xuICAgICAgICBjb25zdCBieCA9IGlvbi5zaWRlID09PSAnYW5vZGUnID8gTC5sZWZ0QmVha2VyWCA6IEwucmlnaHRCZWFrZXJYO1xuICAgICAgICBjb25zdCBtZXRhbElkID0gaW9uLnNpZGUgPT09ICdhbm9kZScgPyB0aGlzLmFub2RlIDogdGhpcy5jYXRob2RlO1xuICAgICAgICBpZiAoIW1ldGFsSWQpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBjb2wgPSBNRVRBTFNbbWV0YWxJZF0uaW9uQ29sb3I7XG4gICAgICAgIGNvbnN0IHB4ID0gYnggKyBpb24ueCAqIDc4ICogTC5iZWFrZXJTY2FsZTtcbiAgICAgICAgY29uc3QgcHkgPSBMLmJlYWtlclkgLSAyMCAqIEwuYmVha2VyU2NhbGUgKyBpb24ueSAqIDE1MCAqIEwuYmVha2VyU2NhbGU7XG4gICAgICAgIHRoaXMucGFydGljbGVHZnguZmlsbFN0eWxlKGNvbCwgaW9uLmFscGhhICogMC44NSk7XG4gICAgICAgIHRoaXMucGFydGljbGVHZnguZmlsbENpcmNsZShweCwgcHksIDMuNSk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNhbHQgQnJpZGdlIG1pZ3JhdGluZyBpb25zIChLKyBjeWFuIHJpZ2h0LCBOTzMtIGFtYmVyIGxlZnQpXG4gICAgICBpZiAodGhpcy5zYWx0QnJpZGdlQ29ubmVjdGVkKSB7XG4gICAgICAgIGZvciAoY29uc3QgYmkgb2YgdGhpcy5icmlkZ2VJb25zKSB7XG4gICAgICAgICAgY29uc3QgYW5nbGUgPSBNYXRoLlBJICogKDEgLSBiaS50KTtcbiAgICAgICAgICBjb25zdCByeCA9IChMLnJpZ2h0QmVha2VyWCAtIEwubGVmdEJlYWtlclgpICogMC4zNDtcbiAgICAgICAgICBjb25zdCByeSA9IDgyICogTC5iZWFrZXJTY2FsZTtcbiAgICAgICAgICBjb25zdCBweCA9IEwuYnJpZGdlWCArIE1hdGguY29zKGFuZ2xlKSAqIHJ4O1xuICAgICAgICAgIGNvbnN0IHB5ID0gTC5icmlkZ2VZQ29ubmVjdGVkICsgMTIgKiBMLmJlYWtlclNjYWxlIC0gTWF0aC5zaW4oYW5nbGUpICogcnk7XG4gICAgICAgICAgdGhpcy5wYXJ0aWNsZUdmeC5maWxsU3R5bGUoYmkua2luZCA9PT0gJ2NhdGlvbicgPyAweDM4YmRmOCA6IDB4ZmJiZjI0LCAwLjk1KTtcbiAgICAgICAgICB0aGlzLnBhcnRpY2xlR2Z4LmZpbGxDaXJjbGUocHgsIHB5LCA0KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENhdGhvZGUgcGxhdGluZyBzcGFya2xlc1xuICAgIGZvciAoY29uc3Qgc3Agb2YgdGhpcy5zcGFya2xlcykge1xuICAgICAgY29uc3QgYSA9IDEgLSBzcC5saWZlIC8gc3AubWF4TGlmZTtcbiAgICAgIHRoaXMucGFydGljbGVHZnguZmlsbFN0eWxlKDB4ZmVmMDhhLCBhKTtcbiAgICAgIHRoaXMucGFydGljbGVHZnguZmlsbENpcmNsZShzcC54LCBzcC55LCAzLjUgKiBhICsgMS41KTtcbiAgICB9XG5cbiAgICAvLyBDb29saW5nIGZhbiB3aW5kIHN0cmVha3NcbiAgICBmb3IgKGNvbnN0IHcgb2YgdGhpcy53aW5kU3RyZWFrcykge1xuICAgICAgY29uc3QgYSA9IDEgLSB3LmxpZmUgLyB3Lm1heExpZmU7XG4gICAgICB0aGlzLnBhcnRpY2xlR2Z4LmxpbmVTdHlsZSgyLjUsIDB4N2RkM2ZjLCBhICogMC44NSk7XG4gICAgICB0aGlzLnBhcnRpY2xlR2Z4LmxpbmVCZXR3ZWVuKHcueCwgdy55LCB3LnggKyAyOCwgdy55KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdCZWFrZXJMaXF1aWQoY3g6IG51bWJlciwgY3k6IG51bWJlciwgc2NhbGU6IG51bWJlciwgbWV0YWw6IE1ldGFsSWQgfCBudWxsKTogdm9pZCB7XG4gICAgY29uc3QgbGlxVyA9IDI0MCAqIHNjYWxlO1xuICAgIGNvbnN0IGxpcUggPSAyMDAgKiBzY2FsZTtcbiAgICBjb25zdCB4ID0gY3ggLSBsaXFXIC8gMjtcbiAgICBjb25zdCB5ID0gY3kgLSAyNiAqIHNjYWxlO1xuICAgIGNvbnN0IGNvbG9yID0gbWV0YWwgPyBNRVRBTFNbbWV0YWxdLnNvbHV0aW9uQ29sb3IgOiAweDM4YmRmODtcbiAgICBjb25zdCBhbHBoYSA9IG1ldGFsID8gTUVUQUxTW21ldGFsXS5zb2x1dGlvbkFscGhhIDogMC4xNDtcblxuICAgIHRoaXMubGlxdWlkR2Z4LmZpbGxTdHlsZShjb2xvciwgYWxwaGEpO1xuICAgIHRoaXMubGlxdWlkR2Z4LmZpbGxSb3VuZGVkUmVjdCh4LCB5LCBsaXFXLCBsaXFILCB7IHRsOiA0LCB0cjogNCwgYmw6IDI0ICogc2NhbGUsIGJyOiAyNCAqIHNjYWxlIH0pO1xuXG4gICAgLy8gU3VidGxlIG1lbmlzY3VzIGhpZ2hsaWdodCBsaW5lXG4gICAgY29uc3Qgd2F2ZSA9IE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDMuMikgKiAyICogc2NhbGU7XG4gICAgdGhpcy5saXF1aWRHZngubGluZVN0eWxlKDIsIDB4ZTBmMmZlLCAwLjQ4KTtcbiAgICB0aGlzLmxpcXVpZEdmeC5saW5lQmV0d2Vlbih4ICsgNiwgeSArIHdhdmUsIHggKyBsaXFXIC0gNiwgeSAtIHdhdmUpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RWxlY3Ryb2RlU3RyaXAoXG4gICAgeDogbnVtYmVyLFxuICAgIGJlYWtlclk6IG51bWJlcixcbiAgICBzY2FsZTogbnVtYmVyLFxuICAgIG1ldGFsOiBNZXRhbElkLFxuICAgIHNpZGU6IFNsb3RTaWRlLFxuICAgIGhlYWx0aDogbnVtYmVyLFxuICAgIHBsYXRpbmc6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY29uc3Qgc3BlYyA9IE1FVEFMU1ttZXRhbF07XG4gICAgY29uc3QgYmFzZVcgPSA0NiAqIHNjYWxlO1xuICAgIGNvbnN0IHcgPSBzaWRlID09PSAnYW5vZGUnID8gYmFzZVcgKiBoZWFsdGggOiBiYXNlVyAqICgxICsgcGxhdGluZyAqIDAuMzQpO1xuICAgIGNvbnN0IGggPSAyNzAgKiBzY2FsZTtcbiAgICBjb25zdCB0b3BZID0gYmVha2VyWSAtIDE0MCAqIHNjYWxlO1xuXG4gICAgLy8gTWV0YWwgYmFyIGJvZHlcbiAgICB0aGlzLnN0cmlwR2Z4LmZpbGxTdHlsZShzcGVjLnN0cmlwQ29sb3IsIDEpO1xuICAgIHRoaXMuc3RyaXBHZnguZmlsbFJvdW5kZWRSZWN0KHggLSB3IC8gMiwgdG9wWSwgdywgaCwgNCk7XG5cbiAgICAvLyBNZXRhbGxpYyBoaWdobGlnaHQgc3RyaXBlXG4gICAgdGhpcy5zdHJpcEdmeC5maWxsU3R5bGUoc3BlYy5zdHJpcEhpZ2hsaWdodCwgMC41NSk7XG4gICAgdGhpcy5zdHJpcEdmeC5maWxsUmVjdCh4IC0gdyAvIDIgKyA0ICogc2NhbGUsIHRvcFkgKyA2ICogc2NhbGUsIHcgKiAwLjI1LCBoIC0gMTIgKiBzY2FsZSk7XG5cbiAgICAvLyBJZiBjYXRob2RlIGlzIHBsYXRpbmcsIGRyYXcgZ2xlYW1pbmcgZnJlc2hseSByZWR1Y2VkIG1ldGFsbGljIGNydXN0IG9uIHN1Ym1lcmdlZCBwb3J0aW9uXG4gICAgaWYgKHNpZGUgPT09ICdjYXRob2RlJyAmJiBwbGF0aW5nID4gMC4wNSkge1xuICAgICAgY29uc3Qgc3ViWSA9IGJlYWtlclkgLSAzMCAqIHNjYWxlO1xuICAgICAgY29uc3Qgc3ViSCA9IDE1NSAqIHNjYWxlO1xuICAgICAgdGhpcy5zdHJpcEdmeC5saW5lU3R5bGUoMyArIHBsYXRpbmcgKiA0LCBzcGVjLnN0cmlwSGlnaGxpZ2h0LCAwLjg1KTtcbiAgICAgIHRoaXMuc3RyaXBHZnguc3Ryb2tlUm91bmRlZFJlY3QoeCAtIHcgLyAyIC0gMSwgc3ViWSwgdyArIDIsIHN1YkgsIDQpO1xuICAgIH1cblxuICAgIC8vIENyaXNwIG91dGxpbmVcbiAgICB0aGlzLnN0cmlwR2Z4LmxpbmVTdHlsZSgyLCBzcGVjLnN0cmlwRGFyaywgMSk7XG4gICAgdGhpcy5zdHJpcEdmeC5zdHJva2VSb3VuZGVkUmVjdCh4IC0gdyAvIDIsIHRvcFksIHcsIGgsIDQpO1xuXG4gICAgLy8gQ29wcGVyIGFsbGlnYXRvciBjbGlwIGF0IHRvcFxuICAgIHRoaXMuc3RyaXBHZnguZmlsbFN0eWxlKDB4ZDk3NzQyLCAxKTtcbiAgICB0aGlzLnN0cmlwR2Z4LmZpbGxSb3VuZGVkUmVjdCh4IC0gMTYgKiBzY2FsZSwgdG9wWSAtIDE0ICogc2NhbGUsIDMyICogc2NhbGUsIDIyICogc2NhbGUsIDMpO1xuICAgIHRoaXMuc3RyaXBHZngubGluZVN0eWxlKDEuNSwgMHhmZGJhNzQsIDEpO1xuICAgIHRoaXMuc3RyaXBHZnguc3Ryb2tlUm91bmRlZFJlY3QoeCAtIDE2ICogc2NhbGUsIHRvcFkgLSAxNCAqIHNjYWxlLCAzMiAqIHNjYWxlLCAyMiAqIHNjYWxlLCAzKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Ryb2tlUG9seWxpbmUoZ2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsIHB0czogUGhhc2VyLk1hdGguVmVjdG9yMltdKTogdm9pZCB7XG4gICAgaWYgKHB0cy5sZW5ndGggPCAyKSByZXR1cm47XG4gICAgZ2Z4LmJlZ2luUGF0aCgpO1xuICAgIGdmeC5tb3ZlVG8ocHRzWzBdLngsIHB0c1swXS55KTtcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8IHB0cy5sZW5ndGg7IGkrKykge1xuICAgICAgZ2Z4LmxpbmVUbyhwdHNbaV0ueCwgcHRzW2ldLnkpO1xuICAgIH1cbiAgICBnZnguc3Ryb2tlUGF0aCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzYW1wbGVQb2x5bGluZShwdHM6IFBoYXNlci5NYXRoLlZlY3RvcjJbXSwgdDogbnVtYmVyKTogUGhhc2VyLk1hdGguVmVjdG9yMiB7XG4gICAgbGV0IHRvdGFsTGVuID0gMDtcbiAgICBjb25zdCBzZWdMZW5zOiBudW1iZXJbXSA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcHRzLmxlbmd0aCAtIDE7IGkrKykge1xuICAgICAgY29uc3QgZCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4ocHRzW2ldLngsIHB0c1tpXS55LCBwdHNbaSArIDFdLngsIHB0c1tpICsgMV0ueSk7XG4gICAgICBzZWdMZW5zLnB1c2goZCk7XG4gICAgICB0b3RhbExlbiArPSBkO1xuICAgIH1cbiAgICBsZXQgdGFyZ2V0ID0gUGhhc2VyLk1hdGguQ2xhbXAodCwgMCwgMSkgKiB0b3RhbExlbjtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNlZ0xlbnMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmICh0YXJnZXQgPD0gc2VnTGVuc1tpXSB8fCBpID09PSBzZWdMZW5zLmxlbmd0aCAtIDEpIHtcbiAgICAgICAgY29uc3QgZnJhYyA9IHNlZ0xlbnNbaV0gPiAwID8gdGFyZ2V0IC8gc2VnTGVuc1tpXSA6IDA7XG4gICAgICAgIHJldHVybiBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihcbiAgICAgICAgICBQaGFzZXIuTWF0aC5MaW5lYXIocHRzW2ldLngsIHB0c1tpICsgMV0ueCwgZnJhYyksXG4gICAgICAgICAgUGhhc2VyLk1hdGguTGluZWFyKHB0c1tpXS55LCBwdHNbaSArIDFdLnksIGZyYWMpLFxuICAgICAgICApO1xuICAgICAgfVxuICAgICAgdGFyZ2V0IC09IHNlZ0xlbnNbaV07XG4gICAgfVxuICAgIHJldHVybiBwdHNbcHRzLmxlbmd0aCAtIDFdO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEN1cnJlbnRTYXZlRGF0YSgpOiBTYXZlRGF0YSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIC4uLnRoaXMuc2F2ZURhdGEsXG4gICAgICBiZXN0U2NvcmU6IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuYmVzdFNjb3JlLCB0aGlzLnNjb3JlKSxcbiAgICAgIGN1cnJlbnRMZXZlbEluZGV4OiB0aGlzLmxldmVsSW5kZXgsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTdGF0ZVNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBsZXZlbCA9IE9VVFBPU1RfTEVWRUxTW3RoaXMubGV2ZWxJbmRleF07XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgbGV2ZWxJbmRleDogdGhpcy5sZXZlbEluZGV4LFxuICAgICAgbGV2ZWxOYW1lOiBsZXZlbC5uYW1lLFxuICAgICAgdGFyZ2V0Vm9sdGFnZTogbGV2ZWwudGFyZ2V0Vm9sdGFnZSxcbiAgICAgIG1lYXN1cmVkVm9sdGFnZTogdGhpcy5tZWFzdXJlZFZvbHRhZ2UsXG4gICAgICBhbm9kZTogdGhpcy5hbm9kZSxcbiAgICAgIGNhdGhvZGU6IHRoaXMuY2F0aG9kZSxcbiAgICAgIHNhbHRCcmlkZ2VDb25uZWN0ZWQ6IHRoaXMuc2FsdEJyaWRnZUNvbm5lY3RlZCxcbiAgICAgIG92ZXJjbG9ja1VubG9ja2VkOiB0aGlzLnNhdmVEYXRhLm92ZXJjbG9ja1VubG9ja2VkLFxuICAgICAgb3ZlcmNsb2NrQWN0aXZlOiB0aGlzLm92ZXJjbG9ja0FjdGl2ZSxcbiAgICAgIHN0YXR1czogdGhpcy5zdGF0dXMsXG4gICAgICBjaGFyZ2VQcm9ncmVzczogTWF0aC5yb3VuZCh0aGlzLmNoYXJnZVByb2dyZXNzICogMTAwMCkgLyAxMDAwLFxuICAgICAgdGVtcGVyYXR1cmU6IE1hdGgucm91bmQodGhpcy50ZW1wZXJhdHVyZSAqIDEwKSAvIDEwLFxuICAgICAgbm90ZXNDb2xsZWN0ZWQ6IHRoaXMuc2F2ZURhdGEudW5sb2NrZWROb3Rlcy5sZW5ndGgsXG4gICAgICBjb21wbGV0ZWRMZXZlbHM6IHRoaXMuc2F2ZURhdGEuY29tcGxldGVkTGV2ZWxzLmxlbmd0aCxcbiAgICAgIHBsYXllcjogeyB4OiB0aGlzLmxheW91dEluZm8/LmJlbmNoQ2VudGVyWCA/PyAwLCB5OiB0aGlzLmxheW91dEluZm8/LmJlYWtlclkgPz8gMCB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICAgICAgcmV0dXJuIHNlbGYuYnVpbGRTdGF0ZVNuYXBzaG90KCk7XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gKDEgLyA2MCkpKTtcbiAgICAgICAgY29uc3Qgc3RlcER0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzZWxmLnN0ZXBTaW11bGF0aW9uKHN0ZXBEdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZSgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgICAgIHNlbGYuc3RhcnRHYW1lKCk7XG4gICAgICB9LFxuICAgICAgcGxhY2VFbGVjdHJvZGUoc2lkZTogU2xvdFNpZGUsIG1ldGFsOiBNZXRhbElkKTogdm9pZCB7XG4gICAgICAgIHNlbGYucGxhY2VFbGVjdHJvZGUoc2lkZSwgbWV0YWwpO1xuICAgICAgfSxcbiAgICAgIHRvZ2dsZVNhbHRCcmlkZ2UoKTogdm9pZCB7XG4gICAgICAgIHNlbGYudG9nZ2xlU2FsdEJyaWRnZSgpO1xuICAgICAgfSxcbiAgICAgIHB1bHNlRmFuKCk6IHZvaWQge1xuICAgICAgICBzZWxmLnB1bHNlRmFuKCk7XG4gICAgICB9LFxuICAgICAgdG9nZ2xlT3ZlcmNsb2NrKCk6IHZvaWQge1xuICAgICAgICBzZWxmLnRvZ2dsZU92ZXJjbG9jaygpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdiZWFrZXJfY2xpbmsnXG4gIHwgJ3dpcmVfc25hcCdcbiAgfCAnZmFuX3doaXJyJ1xuICB8ICdzdWNjZXNzX2NoaW1lJ1xuICB8ICdsb2NrX2J1enonXG4gIHwgJ292ZXJjbG9ja19vbidcbiAgfCAndWlfY2xpY2snO1xuXG5leHBvcnQgY2xhc3MgTGFiQXVkaW8ge1xuICBwcml2YXRlIHNjZW5lOiBQaGFzZXIuU2NlbmU7XG4gIHByaXZhdGUgYmdtOiBQaGFzZXIuU291bmQuQmFzZVNvdW5kIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuXG4gIC8vIFN1YnRsZSBwcm9jZWR1cmFsIGVsZWN0cmljIGh1bSB3aGlsZSBjaXJjdWl0IGlzIGFjdGl2ZWx5IHJ1bm5pbmdcbiAgcHJpdmF0ZSBodW1Pc2M6IE9zY2lsbGF0b3JOb2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaHVtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcihzY2VuZTogUGhhc2VyLlNjZW5lLCBpbml0aWFsTXV0ZWQgPSBmYWxzZSkge1xuICAgIHRoaXMuc2NlbmUgPSBzY2VuZTtcbiAgICB0aGlzLm11dGVkID0gaW5pdGlhbE11dGVkO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnVubG9ja2VkKSB7XG4gICAgICBpZiAodGhpcy5iZ20gJiYgIXRoaXMuYmdtLmlzUGxheWluZyAmJiAhdGhpcy5tdXRlZCkge1xuICAgICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuXG4gICAgY29uc3QgbWdyID0gdGhpcy5zY2VuZS5zb3VuZCBhcyBQaGFzZXIuU291bmQuV2ViQXVkaW9Tb3VuZE1hbmFnZXI7XG4gICAgaWYgKG1ncj8uY29udGV4dCAmJiBtZ3IuY29udGV4dC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIG1nci5jb250ZXh0LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY2VuZS5jYWNoZS5hdWRpby5leGlzdHMoJ2xhYl9iZ20nKSkge1xuICAgICAgdGhpcy5iZ20gPSB0aGlzLnNjZW5lLnNvdW5kLmFkZCgnbGFiX2JnbScsIHtcbiAgICAgICAgbG9vcDogdHJ1ZSxcbiAgICAgICAgdm9sdW1lOiB0aGlzLm11dGVkID8gMCA6IDAuMjgsXG4gICAgICB9KTtcbiAgICAgIGlmICghdGhpcy5tdXRlZCkge1xuICAgICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5pbml0SHVtT3NjaWxsYXRvcigpO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0SHVtT3NjaWxsYXRvcigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5odW1Pc2MpIHJldHVybjtcbiAgICBjb25zdCBtZ3IgPSB0aGlzLnNjZW5lLnNvdW5kIGFzIFBoYXNlci5Tb3VuZC5XZWJBdWRpb1NvdW5kTWFuYWdlcjtcbiAgICBjb25zdCBjdHggPSBtZ3I/LmNvbnRleHQ7XG4gICAgaWYgKCFjdHgpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS52YWx1ZSA9IDExMDtcbiAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IDA7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgb3NjLnN0YXJ0KCk7XG4gICAgICB0aGlzLmh1bU9zYyA9IG9zYztcbiAgICAgIHRoaXMuaHVtR2FpbiA9IGdhaW47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgaWYgQXVkaW9Db250ZXh0IGNhbm5vdCBiZSBjcmVhdGVkIGluIGhlYWRsZXNzIG1vZGVcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0RWxlY3RyaWNIdW0oYWN0aXZlOiBib29sZWFuLCB2b2x0YWdlOiBudW1iZXIsIHRlbXBSYXRpbzogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmh1bU9zYyB8fCAhdGhpcy5odW1HYWluKSByZXR1cm47XG4gICAgY29uc3QgbWdyID0gdGhpcy5zY2VuZS5zb3VuZCBhcyBQaGFzZXIuU291bmQuV2ViQXVkaW9Tb3VuZE1hbmFnZXI7XG4gICAgY29uc3QgY3R4ID0gbWdyPy5jb250ZXh0O1xuICAgIGlmICghY3R4KSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgaWYgKCFhY3RpdmUgfHwgdGhpcy5tdXRlZCB8fCAhdGhpcy51bmxvY2tlZCkge1xuICAgICAgdGhpcy5odW1HYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKDAsIG5vdywgMC4wOCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgZnJlcSA9IDk1ICsgTWF0aC5tYXgoMCwgdm9sdGFnZSkgKiAyOCArIHRlbXBSYXRpbyAqIDM1O1xuICAgIGNvbnN0IHZvbCA9IDAuMDI1ICsgTWF0aC5taW4oMC4wMzUsIE1hdGgubWF4KDAsIHZvbHRhZ2UpICogMC4wMDgpO1xuICAgIHRoaXMuaHVtT3NjLmZyZXF1ZW5jeS5zZXRUYXJnZXRBdFRpbWUoZnJlcSwgbm93LCAwLjA4KTtcbiAgICB0aGlzLmh1bUdhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUodm9sLCBub3csIDAuMDgpO1xuICB9XG5cbiAgcHVibGljIHBsYXkoa2V5OiBTZnhLZXksIHZvbHVtZSA9IDAuNTUpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnNjZW5lLmNhY2hlLmF1ZGlvLmV4aXN0cyhrZXkpKSB7XG4gICAgICB0aGlzLnNjZW5lLnNvdW5kLnBsYXkoa2V5LCB7IHZvbHVtZSB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZWQgPSBtdXRlZDtcbiAgICBpZiAodGhpcy5iZ20gJiYgJ3NldFZvbHVtZScgaW4gdGhpcy5iZ20pIHtcbiAgICAgICh0aGlzLmJnbSBhcyBQaGFzZXIuU291bmQuV2ViQXVkaW9Tb3VuZCkuc2V0Vm9sdW1lKG11dGVkID8gMCA6IDAuMjgpO1xuICAgICAgaWYgKCFtdXRlZCAmJiB0aGlzLnVubG9ja2VkICYmICF0aGlzLmJnbS5pc1BsYXlpbmcpIHtcbiAgICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAobXV0ZWQpIHtcbiAgICAgIHRoaXMuc2V0RWxlY3RyaWNIdW0oZmFsc2UsIDAsIDApO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuc2V0TXV0ZWQoIXRoaXMubXV0ZWQpO1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIGRlc3Ryb3koKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYmdtKSB7XG4gICAgICB0aGlzLmJnbS5zdG9wKCk7XG4gICAgICB0aGlzLmJnbS5kZXN0cm95KCk7XG4gICAgICB0aGlzLmJnbSA9IG51bGw7XG4gICAgfVxuICAgIGlmICh0aGlzLmh1bU9zYykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgdGhpcy5odW1Pc2Muc3RvcCgpO1xuICAgICAgICB0aGlzLmh1bU9zYy5kaXNjb25uZWN0KCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gaWdub3JlXG4gICAgICB9XG4gICAgICB0aGlzLmh1bU9zYyA9IG51bGw7XG4gICAgfVxuICAgIGlmICh0aGlzLmh1bUdhaW4pIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIHRoaXMuaHVtR2Fpbi5kaXNjb25uZWN0KCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gaWdub3JlXG4gICAgICB9XG4gICAgICB0aGlzLmh1bUdhaW4gPSBudWxsO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IENpcmN1aXRTdGF0dXMsIE1ldGFsSWQsIE1ldGFsU3BlYywgT3V0cG9zdExldmVsIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgT1ZFUkNMT0NLX01VTFRJUExJRVIgPSAxLjI1O1xuZXhwb3J0IGNvbnN0IEFNQklFTlRfVEVNUF9DID0gMjQ7XG5leHBvcnQgY29uc3QgT1ZFUkhFQVRfV0FSTl9DID0gNjQ7XG5leHBvcnQgY29uc3QgT1ZFUkhFQVRfVFJJUF9DID0gMTAwO1xuXG5leHBvcnQgY29uc3QgTUVUQUxTOiBSZWNvcmQ8TWV0YWxJZCwgTWV0YWxTcGVjPiA9IHtcbiAgTWc6IHtcbiAgICBpZDogJ01nJyxcbiAgICBuYW1lOiAnTWFnbmVzaXVtJyxcbiAgICBpb25Gb3JtdWxhOiAnTWdcdTAwQjJcdTIwN0EnLFxuICAgIHNvbHV0aW9uRm9ybXVsYTogJ01nU09cdTIwODQoYXEpJyxcbiAgICBlMDogLTIuMzcsXG4gICAgc3RyaXBDb2xvcjogMHhkYmU0ZWMsXG4gICAgc3RyaXBIaWdobGlnaHQ6IDB4ZjhmYWZjLFxuICAgIHN0cmlwRGFyazogMHg4ZWEwYjIsXG4gICAgc29sdXRpb25Db2xvcjogMHg5OWY2ZTQsXG4gICAgc29sdXRpb25BbHBoYTogMC4yOCxcbiAgICBpb25Db2xvcjogMHhlMmY4ZjUsXG4gICAgb3hpZGF0aW9uSGFsZjogJ01nKHMpIFx1MjE5MiBNZ1x1MDBCMlx1MjA3QShhcSkgKyAyZVx1MjA3QicsXG4gICAgcmVkdWN0aW9uSGFsZjogJ01nXHUwMEIyXHUyMDdBKGFxKSArIDJlXHUyMDdCIFx1MjE5MiBNZyhzKScsXG4gICAgZmllbGROb3RlOiAnSGlnaGx5IHJlYWN0aXZlIGFsa2FsaW5lLWVhcnRoIGFub2RlLiBTdHJvbmdseSBuZWdhdGl2ZSBFXHUwMEIwIHByb2R1Y2VzIGh1Z2UgY2VsbCB2b2x0YWdlcyB3aGVuIHBhaXJlZCB3aXRoIG5vYmxlIGNhdGhvZGVzLicsXG4gIH0sXG4gIFpuOiB7XG4gICAgaWQ6ICdabicsXG4gICAgbmFtZTogJ1ppbmMnLFxuICAgIGlvbkZvcm11bGE6ICdablx1MDBCMlx1MjA3QScsXG4gICAgc29sdXRpb25Gb3JtdWxhOiAnWm5TT1x1MjA4NChhcSknLFxuICAgIGUwOiAtMC43NixcbiAgICBzdHJpcENvbG9yOiAweDlmYjNjOCxcbiAgICBzdHJpcEhpZ2hsaWdodDogMHhkOWUyZWMsXG4gICAgc3RyaXBEYXJrOiAweDYyN2Q5OCxcbiAgICBzb2x1dGlvbkNvbG9yOiAweDdkZDNmYyxcbiAgICBzb2x1dGlvbkFscGhhOiAwLjMwLFxuICAgIGlvbkNvbG9yOiAweGJhZTZmZCxcbiAgICBveGlkYXRpb25IYWxmOiAnWm4ocykgXHUyMTkyIFpuXHUwMEIyXHUyMDdBKGFxKSArIDJlXHUyMDdCJyxcbiAgICByZWR1Y3Rpb25IYWxmOiAnWm5cdTAwQjJcdTIwN0EoYXEpICsgMmVcdTIwN0IgXHUyMTkyIFpuKHMpJyxcbiAgICBmaWVsZE5vdGU6ICdSZWxpYWJsZSBmaWVsZC1zdGFuZGFyZCBhbm9kZS4gRm9ybXMgdGhlIGNsYXNzaWMgMS4xMCBWIERhbmllbGwgY2VsbCB3aGVuIHBhaXJlZCB3aXRoIGEgQ29wcGVyIGNhdGhvZGUuJyxcbiAgfSxcbiAgRmU6IHtcbiAgICBpZDogJ0ZlJyxcbiAgICBuYW1lOiAnSXJvbicsXG4gICAgaW9uRm9ybXVsYTogJ0ZlXHUwMEIyXHUyMDdBJyxcbiAgICBzb2x1dGlvbkZvcm11bGE6ICdGZVNPXHUyMDg0KGFxKScsXG4gICAgZTA6IC0wLjQ0LFxuICAgIHN0cmlwQ29sb3I6IDB4NmI3MjgwLFxuICAgIHN0cmlwSGlnaGxpZ2h0OiAweDljYTNhZixcbiAgICBzdHJpcERhcms6IDB4Mzc0MTUxLFxuICAgIHNvbHV0aW9uQ29sb3I6IDB4NGFkZTgwLFxuICAgIHNvbHV0aW9uQWxwaGE6IDAuMzIsXG4gICAgaW9uQ29sb3I6IDB4ODZlZmFjLFxuICAgIG94aWRhdGlvbkhhbGY6ICdGZShzKSBcdTIxOTIgRmVcdTAwQjJcdTIwN0EoYXEpICsgMmVcdTIwN0InLFxuICAgIHJlZHVjdGlvbkhhbGY6ICdGZVx1MDBCMlx1MjA3QShhcSkgKyAyZVx1MjA3QiBcdTIxOTIgRmUocyknLFxuICAgIGZpZWxkTm90ZTogJ1BhbGUgc2VhLWdyZWVuIEZlXHUwMEIyXHUyMDdBIHNvbHV0aW9uLiBCcmlkZ2VzIG1pZC1yYW5nZSBwb3RlbnRpYWxzIGJldHdlZW4gWmluYyBhbmQgQ29wcGVyIGluIHBvcnRhYmxlIGZpZWxkIHJpZ3MuJyxcbiAgfSxcbiAgQ3U6IHtcbiAgICBpZDogJ0N1JyxcbiAgICBuYW1lOiAnQ29wcGVyJyxcbiAgICBpb25Gb3JtdWxhOiAnQ3VcdTAwQjJcdTIwN0EnLFxuICAgIHNvbHV0aW9uRm9ybXVsYTogJ0N1U09cdTIwODQoYXEpJyxcbiAgICBlMDogMC4zNCxcbiAgICBzdHJpcENvbG9yOiAweGQ5Nzc0MixcbiAgICBzdHJpcEhpZ2hsaWdodDogMHhmZGJhNzQsXG4gICAgc3RyaXBEYXJrOiAweDlhMzQxMixcbiAgICBzb2x1dGlvbkNvbG9yOiAweDAyODRjNyxcbiAgICBzb2x1dGlvbkFscGhhOiAwLjQ2LFxuICAgIGlvbkNvbG9yOiAweDM4YmRmOCxcbiAgICBveGlkYXRpb25IYWxmOiAnQ3UocykgXHUyMTkyIEN1XHUwMEIyXHUyMDdBKGFxKSArIDJlXHUyMDdCJyxcbiAgICByZWR1Y3Rpb25IYWxmOiAnQ3VcdTAwQjJcdTIwN0EoYXEpICsgMmVcdTIwN0IgXHUyMTkyIEN1KHMpJyxcbiAgICBmaWVsZE5vdGU6ICdEaXN0aW5jdGl2ZSBhenVyZSBDdVNPXHUyMDg0IGVsZWN0cm9seXRlLiBQbGF0ZXMgYnJpZ2h0IG1ldGFsbGljIGNvcHBlciBvbnRvIHRoZSBjYXRob2RlIHN0cmlwIGFzIEN1XHUwMEIyXHUyMDdBIGlvbnMgYXJlIHJlZHVjZWQuJyxcbiAgfSxcbiAgQWc6IHtcbiAgICBpZDogJ0FnJyxcbiAgICBuYW1lOiAnU2lsdmVyJyxcbiAgICBpb25Gb3JtdWxhOiAnQWdcdTIwN0EnLFxuICAgIHNvbHV0aW9uRm9ybXVsYTogJ0FnTk9cdTIwODMoYXEpJyxcbiAgICBlMDogMC44MCxcbiAgICBzdHJpcENvbG9yOiAweGU1ZTdlYixcbiAgICBzdHJpcEhpZ2hsaWdodDogMHhmZmZmZmYsXG4gICAgc3RyaXBEYXJrOiAweDljYTNhZixcbiAgICBzb2x1dGlvbkNvbG9yOiAweGM0YjVmZCxcbiAgICBzb2x1dGlvbkFscGhhOiAwLjI1LFxuICAgIGlvbkNvbG9yOiAweGYxZjVmOSxcbiAgICBveGlkYXRpb25IYWxmOiAnQWcocykgXHUyMTkyIEFnXHUyMDdBKGFxKSArIGVcdTIwN0InLFxuICAgIHJlZHVjdGlvbkhhbGY6ICdBZ1x1MjA3QShhcSkgKyBlXHUyMDdCIFx1MjE5MiBBZyhzKScsXG4gICAgZmllbGROb3RlOiAnSGlnaGVzdCByZWR1Y3Rpb24gcG90ZW50aWFsIGluIHRoZSBraXQgKCswLjgwIFYpLiBJZGVhbCBjYXRob2RlIGZvciBoaWdoLXZvbHRhZ2UgZGVlcC1maWVsZCBzdGF0aW9ucy4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IE1FVEFMX09SREVSOiBNZXRhbElkW10gPSBbJ01nJywgJ1puJywgJ0ZlJywgJ0N1JywgJ0FnJ107XG5cbmV4cG9ydCBjb25zdCBPVVRQT1NUX0xFVkVMUzogT3V0cG9zdExldmVsW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICBjb2RlOiAnU1ROLTAxJyxcbiAgICBuYW1lOiAnV2VhdGhlciBCZWFjb24nLFxuICAgIGVxdWlwbWVudExhYmVsOiAnTUVURU9ST0xPR0lDQUwgQkVBQ09OJyxcbiAgICB0YXJnZXRWb2x0YWdlOiAxLjEwLFxuICAgIHRvbGVyYW5jZTogMC4wMixcbiAgICBsb2FkRHVyYXRpb246IDYuNSxcbiAgICBoZWF0UmF0ZTogNS41LFxuICAgIHJlcXVpcmVzT3ZlcmNsb2NrOiBmYWxzZSxcbiAgICBkZXNjcmlwdGlvbjogJ1dpcmUgYSBjbGFzc2ljIERhbmllbGwgZ2FsdmFuaWMgY2VsbCB0byBlbmVyZ2l6ZSB0aGUgcmlkZ2Ugd2VhdGhlciBiZWFjb24uJyxcbiAgICBoaW50OiAnTmVlZCArMS4xMCBWOiBwYWlyIFpuIChcdTIyMTIwLjc2IFYpIGF0IEFub2RlIHdpdGggQ3UgKCswLjM0IFYpIGF0IENhdGhvZGUuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIGNvZGU6ICdTVE4tMDInLFxuICAgIG5hbWU6ICdSYWRpbyBSZWxheScsXG4gICAgZXF1aXBtZW50TGFiZWw6ICdWSEYgVEVMRU1FVFJZIFJFTEFZJyxcbiAgICB0YXJnZXRWb2x0YWdlOiAxLjU2LFxuICAgIHRvbGVyYW5jZTogMC4wMixcbiAgICBsb2FkRHVyYXRpb246IDcuNSxcbiAgICBoZWF0UmF0ZTogOC41LFxuICAgIHJlcXVpcmVzT3ZlcmNsb2NrOiBmYWxzZSxcbiAgICBkZXNjcmlwdGlvbjogJ0Jvb3N0IGNlbGwgcG90ZW50aWFsIHRvIGJyaW5nIHRoZSB2YWxsZXkgcmFkaW8gcmVwZWF0ZXIgb25saW5lLiBUYXAgdGhlIGNvb2xpbmcgZmFuIGlmIGhlYXQgcmlzZXMuJyxcbiAgICBoaW50OiAnTmVlZCArMS41NiBWOiArMC44MCBcdTIyMTIgKFx1MjIxMjAuNzYpID0gKzEuNTYgViAoWm4gQW5vZGUsIEFnIENhdGhvZGUpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICBjb2RlOiAnU1ROLTAzJyxcbiAgICBuYW1lOiAnU2Vpc21pYyBTZW5zb3InLFxuICAgIGVxdWlwbWVudExhYmVsOiAnQ1JVU1RBTCBTRUlTTU9HUkFQSCcsXG4gICAgdGFyZ2V0Vm9sdGFnZTogMS45MyxcbiAgICB0b2xlcmFuY2U6IDAuMDIsXG4gICAgbG9hZER1cmF0aW9uOiA4LjUsXG4gICAgaGVhdFJhdGU6IDEwLjUsXG4gICAgcmVxdWlyZXNPdmVyY2xvY2s6IGZhbHNlLFxuICAgIGRlc2NyaXB0aW9uOiAnUG93ZXIgdGhlIGZhdWx0LWxpbmUgc2Vpc21vZ3JhcGguIENvbXBsZXRpbmcgdGhpcyBwYWlyIGZpbmlzaGVzIGFsbCA1IE1ldGFsIERhdGEgTm90ZXMhJyxcbiAgICBoaW50OiAnTmVlZCArMS45MyBWOiBcdTIyMTIwLjQ0IFx1MjIxMiAoXHUyMjEyMi4zNykgPSArMS45MyBWIChNZyBBbm9kZSwgRmUgQ2F0aG9kZSkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIGNvZGU6ICdTVE4tMDQnLFxuICAgIG5hbWU6ICdJY2UgQ29yZSBEcmlsbCcsXG4gICAgZXF1aXBtZW50TGFiZWw6ICdHTEFDSUFMIENPUkUgTU9UT1InLFxuICAgIHRhcmdldFZvbHRhZ2U6IDIuNzEsXG4gICAgdG9sZXJhbmNlOiAwLjAyLFxuICAgIGxvYWREdXJhdGlvbjogOS41LFxuICAgIGhlYXRSYXRlOiAxMy4wLFxuICAgIHJlcXVpcmVzT3ZlcmNsb2NrOiBmYWxzZSxcbiAgICBkZXNjcmlwdGlvbjogJ0hlYXZ5IGluZHVjdGl2ZSBsb2FkISBLZWVwIHRoZSBjb29saW5nIGZhbiBzcGlubmluZyB0byBtYWludGFpbiBzdGVhZHkgaW9uIG1pZ3JhdGlvbi4nLFxuICAgIGhpbnQ6ICdOZWVkICsyLjcxIFY6ICswLjM0IFx1MjIxMiAoXHUyMjEyMi4zNykgPSArMi43MSBWIChNZyBBbm9kZSwgQ3UgQ2F0aG9kZSkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIGNvZGU6ICdTVE4tMDUnLFxuICAgIG5hbWU6ICdEZWVwLVNlYSBTb25hcicsXG4gICAgZXF1aXBtZW50TGFiZWw6ICdBQllTU0FMIFNPTkFSIEFSUkFZJyxcbiAgICB0YXJnZXRWb2x0YWdlOiAzLjE3LFxuICAgIHRvbGVyYW5jZTogMC4wMixcbiAgICBsb2FkRHVyYXRpb246IDEwLjAsXG4gICAgaGVhdFJhdGU6IDE1LjAsXG4gICAgcmVxdWlyZXNPdmVyY2xvY2s6IGZhbHNlLFxuICAgIGRlc2NyaXB0aW9uOiAnTWF4aW11bSBzdGFuZGFyZCBzaW5nbGUtY2VsbCBwb3RlbnRpYWwgcmVxdWlyZWQgZm9yIHRoZSBhYnlzc2FsIHNvbmFyIGJ1b3kuJyxcbiAgICBoaW50OiAnTmVlZCArMy4xNyBWOiArMC44MCBcdTIyMTIgKFx1MjIxMjIuMzcpID0gKzMuMTcgViAoTWcgQW5vZGUsIEFnIENhdGhvZGUpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogNixcbiAgICBjb2RlOiAnU1ROLTA2JyxcbiAgICBuYW1lOiAnQXVyb3JhIENvcmUgQXJyYXknLFxuICAgIGVxdWlwbWVudExhYmVsOiAnT1ZFUkNMT0NLRUQgUE9MQVIgQVJSQVknLFxuICAgIHRhcmdldFZvbHRhZ2U6IDMuOTYsXG4gICAgdG9sZXJhbmNlOiAwLjAzLFxuICAgIGxvYWREdXJhdGlvbjogMTEuMCxcbiAgICBoZWF0UmF0ZTogMTkuNSxcbiAgICByZXF1aXJlc092ZXJjbG9jazogdHJ1ZSxcbiAgICBkZXNjcmlwdGlvbjogJ0V4Y2VlZHMgc3RhbmRhcmQgc2luZ2xlLWNlbGwgbGltaXRzISBFbmdhZ2UgdGhlIHVubG9ja2VkIE9WRVJDTE9DSyBcdTAwRDcxLjI1IGNpcmN1aXQgYW5kIG1hbmFnZSB0aGVybWFsIHN1cmdlLicsXG4gICAgaGludDogJ05lZWQgKzMuOTYgVjogTWcgQW5vZGUgKyBBZyBDYXRob2RlICgzLjE3IFYpIHdpdGggT1ZFUkNMT0NLIFx1MDBENzEuMjUgZW5hYmxlZCEnLFxuICB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdFZvbHRhZ2UodjogbnVtYmVyKTogc3RyaW5nIHtcbiAgY29uc3Qgcm91bmRlZCA9IE1hdGgucm91bmQodiAqIDEwMCkgLyAxMDA7XG4gIGNvbnN0IHNpZ24gPSByb3VuZGVkID4gMCA/ICcrJyA6IHJvdW5kZWQgPCAwID8gJ1x1MjIxMicgOiAnJztcbiAgcmV0dXJuIGAke3NpZ259JHtNYXRoLmFicyhyb3VuZGVkKS50b0ZpeGVkKDIpfSBWYDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVSYXdWb2x0YWdlKGFub2RlOiBNZXRhbElkLCBjYXRob2RlOiBNZXRhbElkKTogbnVtYmVyIHtcbiAgY29uc3QgZUNlbGwgPSBNRVRBTFNbY2F0aG9kZV0uZTAgLSBNRVRBTFNbYW5vZGVdLmUwO1xuICByZXR1cm4gTWF0aC5yb3VuZChlQ2VsbCAqIDEwMCkgLyAxMDA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlRWZmZWN0aXZlVm9sdGFnZShcbiAgYW5vZGU6IE1ldGFsSWQsXG4gIGNhdGhvZGU6IE1ldGFsSWQsXG4gIG92ZXJjbG9ja2VkOiBib29sZWFuLFxuKTogbnVtYmVyIHtcbiAgY29uc3QgcmF3ID0gY29tcHV0ZVJhd1ZvbHRhZ2UoYW5vZGUsIGNhdGhvZGUpO1xuICBjb25zdCBtdWx0ID0gb3ZlcmNsb2NrZWQgJiYgcmF3ID4gMCA/IE9WRVJDTE9DS19NVUxUSVBMSUVSIDogMS4wO1xuICByZXR1cm4gTWF0aC5yb3VuZChyYXcgKiBtdWx0ICogMTAwKSAvIDEwMDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGV2YWx1YXRlQ2lyY3VpdChcbiAgYW5vZGU6IE1ldGFsSWQgfCBudWxsLFxuICBjYXRob2RlOiBNZXRhbElkIHwgbnVsbCxcbiAgc2FsdEJyaWRnZUNvbm5lY3RlZDogYm9vbGVhbixcbiAgb3ZlcmNsb2NrZWQ6IGJvb2xlYW4sXG4gIGxldmVsOiBPdXRwb3N0TGV2ZWwsXG4pOiB7IHN0YXR1czogQ2lyY3VpdFN0YXR1czsgdm9sdGFnZTogbnVtYmVyIHwgbnVsbDsgcmVhc29uOiBzdHJpbmcgfSB7XG4gIGlmICghYW5vZGUgfHwgIWNhdGhvZGUpIHtcbiAgICByZXR1cm4ge1xuICAgICAgc3RhdHVzOiAnaW5jb21wbGV0ZScsXG4gICAgICB2b2x0YWdlOiBudWxsLFxuICAgICAgcmVhc29uOiAnUGxhY2UgbWV0YWwgc3RyaXBzIGluIGJvdGggQW5vZGUgKFx1MjIxMikgYW5kIENhdGhvZGUgKCspIGJlYWtlcnMuJyxcbiAgICB9O1xuICB9XG5cbiAgY29uc3Qgdm9sdGFnZSA9IGNvbXB1dGVFZmZlY3RpdmVWb2x0YWdlKGFub2RlLCBjYXRob2RlLCBvdmVyY2xvY2tlZCk7XG5cbiAgaWYgKCFzYWx0QnJpZGdlQ29ubmVjdGVkKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHN0YXR1czogJ2luY29tcGxldGUnLFxuICAgICAgdm9sdGFnZSxcbiAgICAgIHJlYXNvbjogJ0Nvbm5lY3QgdGhlIEtOT1x1MjA4MyBTYWx0IEJyaWRnZSB0byBjbG9zZSB0aGUgaW9uIGNpcmN1aXQuJyxcbiAgICB9O1xuICB9XG5cbiAgaWYgKHZvbHRhZ2UgPD0gMCkge1xuICAgIHJldHVybiB7XG4gICAgICBzdGF0dXM6ICdsb2NrZWRfcmV2ZXJzZScsXG4gICAgICB2b2x0YWdlLFxuICAgICAgcmVhc29uOlxuICAgICAgICBhbm9kZSA9PT0gY2F0aG9kZVxuICAgICAgICAgID8gJ0NJUkNVSVQgTE9DS0VEOiBJZGVudGljYWwgZWxlY3Ryb2RlcyBwcm9kdWNlIDAuMDAgVi4gU3dhcCBvbmUgZWxlY3Ryb2RlISdcbiAgICAgICAgICA6IGBDSVJDVUlUIExPQ0tFRDogRVx1MDBCMGNlbGwgPSAke2Zvcm1hdFZvbHRhZ2Uodm9sdGFnZSl9IFx1MjI2NCAwLiBDYXRob2RlIEVcdTAwQjAgbXVzdCBleGNlZWQgQW5vZGUgRVx1MDBCMCFgLFxuICAgIH07XG4gIH1cblxuICBpZiAoTWF0aC5hYnModm9sdGFnZSAtIGxldmVsLnRhcmdldFZvbHRhZ2UpID4gbGV2ZWwudG9sZXJhbmNlKSB7XG4gICAgY29uc3QgZGlyID0gdm9sdGFnZSA8IGxldmVsLnRhcmdldFZvbHRhZ2UgPyAnVU5ERVItVk9MVEFHRScgOiAnT1ZFUi1WT0xUQUdFJztcbiAgICByZXR1cm4ge1xuICAgICAgc3RhdHVzOiAnbG9ja2VkX21pc21hdGNoJyxcbiAgICAgIHZvbHRhZ2UsXG4gICAgICByZWFzb246IGBDSVJDVUlUIExPQ0tFRCAoJHtkaXJ9KTogJHtmb3JtYXRWb2x0YWdlKHZvbHRhZ2UpfSBcdTIyNjAgJHtmb3JtYXRWb2x0YWdlKGxldmVsLnRhcmdldFZvbHRhZ2UpfS4gU3dhcCBhbiBlbGVjdHJvZGUhYCxcbiAgICB9O1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBzdGF0dXM6ICdydW5uaW5nJyxcbiAgICB2b2x0YWdlLFxuICAgIHJlYXNvbjogYENJUkNVSVQgQUNUSVZFOiAke2Zvcm1hdFZvbHRhZ2Uodm9sdGFnZSl9IHBvd2VyaW5nICR7bGV2ZWwubmFtZX0hYCxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBNRVRBTF9PUkRFUiwgTUVUQUxTLCBmb3JtYXRWb2x0YWdlIH0gZnJvbSAnLi9kYXRhL2NoZW1pc3RyeSc7XG5pbXBvcnQgeyBNZXRhbElkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBGaWVsZEpvdXJuYWxVSSB7XG4gIHByaXZhdGUgb3ZlcmxheTogSFRNTEVsZW1lbnQgfCBudWxsO1xuICBwcml2YXRlIGJvZHk6IEhUTUxFbGVtZW50IHwgbnVsbDtcbiAgcHJpdmF0ZSBwcm9ncmVzc0VsOiBIVE1MRWxlbWVudCB8IG51bGw7XG4gIHByaXZhdGUgY2xvc2VCdG46IEhUTUxFbGVtZW50IHwgbnVsbDtcbiAgcHJpdmF0ZSBvcGVuU3RhdGUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBvbkNsb3NlQ2I/OiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKG9uQ2xvc2U/OiAoKSA9PiB2b2lkKSB7XG4gICAgdGhpcy5vdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2pvdXJuYWwtb3ZlcmxheScpO1xuICAgIHRoaXMuYm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdqb3VybmFsLWJvZHknKTtcbiAgICB0aGlzLnByb2dyZXNzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnam91cm5hbC1wcm9ncmVzcycpO1xuICAgIHRoaXMuY2xvc2VCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnam91cm5hbC1jbG9zZS1idG4nKTtcbiAgICB0aGlzLm9uQ2xvc2VDYiA9IG9uQ2xvc2U7XG5cbiAgICB0aGlzLmNsb3NlQnRuPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2xvc2UoKSk7XG4gICAgdGhpcy5vdmVybGF5Py5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChldikgPT4ge1xuICAgICAgaWYgKGV2LnRhcmdldCA9PT0gdGhpcy5vdmVybGF5KSB7XG4gICAgICAgIHRoaXMuY2xvc2UoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBpc09wZW4oKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMub3BlblN0YXRlO1xuICB9XG5cbiAgcHVibGljIG9wZW4odW5sb2NrZWROb3RlczogTWV0YWxJZFtdLCBvdmVyY2xvY2tVbmxvY2tlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucmVuZGVyKHVubG9ja2VkTm90ZXMsIG92ZXJjbG9ja1VubG9ja2VkKTtcbiAgICB0aGlzLm9wZW5TdGF0ZSA9IHRydWU7XG4gICAgdGhpcy5vdmVybGF5Py5jbGFzc0xpc3QuYWRkKCdvcGVuJyk7XG4gICAgdGhpcy5vdmVybGF5Py5zZXRBdHRyaWJ1dGUoJ2FyaWEtaGlkZGVuJywgJ2ZhbHNlJyk7XG4gIH1cblxuICBwdWJsaWMgY2xvc2UoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLm9wZW5TdGF0ZSkgcmV0dXJuO1xuICAgIHRoaXMub3BlblN0YXRlID0gZmFsc2U7XG4gICAgdGhpcy5vdmVybGF5Py5jbGFzc0xpc3QucmVtb3ZlKCdvcGVuJyk7XG4gICAgdGhpcy5vdmVybGF5Py5zZXRBdHRyaWJ1dGUoJ2FyaWEtaGlkZGVuJywgJ3RydWUnKTtcbiAgICB0aGlzLm9uQ2xvc2VDYj8uKCk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlKHVubG9ja2VkTm90ZXM6IE1ldGFsSWRbXSwgb3ZlcmNsb2NrVW5sb2NrZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5vcGVuU3RhdGUpIHtcbiAgICAgIHRoaXMuY2xvc2UoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5vcGVuKHVubG9ja2VkTm90ZXMsIG92ZXJjbG9ja1VubG9ja2VkKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKHVubG9ja2VkTm90ZXM6IE1ldGFsSWRbXSwgb3ZlcmNsb2NrVW5sb2NrZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYm9keSB8fCAhdGhpcy5wcm9ncmVzc0VsKSByZXR1cm47XG4gICAgY29uc3QgdW5sb2NrZWRTZXQgPSBuZXcgU2V0PE1ldGFsSWQ+KHVubG9ja2VkTm90ZXMpO1xuICAgIHRoaXMucHJvZ3Jlc3NFbC50ZXh0Q29udGVudCA9IGBEQVRBIE5PVEVTOiAke3VubG9ja2VkU2V0LnNpemV9IC8gJHtNRVRBTF9PUkRFUi5sZW5ndGh9IENPTExFQ1RFRGA7XG5cbiAgICBjb25zdCBvY0NsYXNzID0gb3ZlcmNsb2NrVW5sb2NrZWQgPyAndW5sb2NrZWQnIDogJ2xvY2tlZCc7XG4gICAgY29uc3Qgb2NUZXh0ID0gb3ZlcmNsb2NrVW5sb2NrZWRcbiAgICAgID8gJ09WRVJDTE9DSyBDSVJDVUlUIChcdTAwRDcxLjI1KTogVU5MT0NLRUQnXG4gICAgICA6IGBPVkVSQ0xPQ0sgQ0lSQ1VJVDogQ09MTEVDVCAke01FVEFMX09SREVSLmxlbmd0aCAtIHVubG9ja2VkU2V0LnNpemV9IE1PUkUgTk9URSR7XG4gICAgICAgICAgTUVUQUxfT1JERVIubGVuZ3RoIC0gdW5sb2NrZWRTZXQuc2l6ZSA9PT0gMSA/ICcnIDogJ1MnXG4gICAgICAgIH1gO1xuXG4gICAgY29uc3QgY2FyZHNIdG1sID0gTUVUQUxfT1JERVIubWFwKChpZCkgPT4ge1xuICAgICAgY29uc3QgbSA9IE1FVEFMU1tpZF07XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IHVubG9ja2VkU2V0LmhhcyhpZCk7XG4gICAgICBpZiAoIXVubG9ja2VkKSB7XG4gICAgICAgIHJldHVybiBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm5vdGUtY2FyZCBsb2NrZWRcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJub3RlLWNhcmQtdG9wXCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibm90ZS1tZXRhbFwiPiR7bS5pZH0gXHUyMDE0ICR7bS5uYW1lfTwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJub3RlLWUwXCI+RVx1MDBCMCA9ICR7Zm9ybWF0Vm9sdGFnZShtLmUwKX08L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJub3RlLXJ4blwiPkVsZWN0cm9seXRlOiAke20uc29sdXRpb25Gb3JtdWxhfTwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm5vdGUtZGVzY1wiPlBvd2VyIGFuIG9mZi1ncmlkIG91dHBvc3QgdXNpbmcgJHttLm5hbWV9IHRvIHVubG9jayBmdWxsIGhhbGYtcmVhY3Rpb24gZmllbGQgZGF0YS48L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYDtcbiAgICAgIH1cbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJub3RlLWNhcmRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibm90ZS1jYXJkLXRvcFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJub3RlLW1ldGFsXCI+JHttLmlkfSAvICR7bS5pb25Gb3JtdWxhfSBcdTIwMTQgJHttLm5hbWV9PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJub3RlLWUwXCI+RVx1MDBCMCA9ICR7Zm9ybWF0Vm9sdGFnZShtLmUwKX08L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm5vdGUtcnhuXCI+T3hpZGF0aW9uIChBbm9kZSBcdTIyMTIpOiAke20ub3hpZGF0aW9uSGFsZn08YnI+UmVkdWN0aW9uIChDYXRob2RlICspOiAke20ucmVkdWN0aW9uSGFsZn08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibm90ZS1kZXNjXCI+JHttLmZpZWxkTm90ZX08L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgIH0pLmpvaW4oJycpO1xuXG4gICAgdGhpcy5ib2R5LmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJqb3VybmFsLWZvcm11bGEtYmFyXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJqb3VybmFsLWZvcm11bGEtZXFcIj5FXHUwMEIwY2VsbCA9IEVcdTAwQjBjYXRob2RlIFx1MjIxMiBFXHUwMEIwYW5vZGUgJm5ic3A7KFNwb250YW5lb3VzIHdoZW4gRVx1MDBCMGNlbGwgJmd0OyAwKTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiam91cm5hbC1vYy1iYWRnZSAke29jQ2xhc3N9XCI+JHtvY1RleHR9PC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgICR7Y2FyZHNIdG1sfVxuICAgIGA7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBNRVRBTF9PUkRFUiwgT1VUUE9TVF9MRVZFTFMgfSBmcm9tICcuL2RhdGEvY2hlbWlzdHJ5JztcbmltcG9ydCB7IE1ldGFsSWQsIFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ3ZvbHRhaWNfY2lyY3VpdF9sYWJfdjEnO1xuY29uc3QgbWVtb3J5RmFsbGJhY2sgPSBuZXcgTWFwPHN0cmluZywgdW5rbm93bj4oKTtcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIHVubG9ja2VkTm90ZXM6IFtdLFxuICBjb21wbGV0ZWRMZXZlbHM6IFtdLFxuICBvdmVyY2xvY2tVbmxvY2tlZDogZmFsc2UsXG4gIG11dGVkOiBmYWxzZSxcbiAgYmVzdFNjb3JlOiAwLFxuICBjdXJyZW50TGV2ZWxJbmRleDogMCxcbn07XG5cbmZ1bmN0aW9uIHNhbml0aXplU2F2ZShyYXc6IHVua25vd24pOiBTYXZlRGF0YSB7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIC4uLkRFRkFVTFRfU0FWRSxcbiAgICAgIHVubG9ja2VkTm90ZXM6IFtdLFxuICAgICAgY29tcGxldGVkTGV2ZWxzOiBbXSxcbiAgICB9O1xuICB9XG4gIGNvbnN0IG9iaiA9IHJhdyBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPjtcbiAgY29uc3QgdmFsaWRNZXRhbHMgPSBuZXcgU2V0PHN0cmluZz4oTUVUQUxfT1JERVIpO1xuICBjb25zdCB1bmxvY2tlZE5vdGVzID0gQXJyYXkuaXNBcnJheShvYmoudW5sb2NrZWROb3RlcylcbiAgICA/IChvYmoudW5sb2NrZWROb3Rlcy5maWx0ZXIoKG0pOiBtIGlzIE1ldGFsSWQgPT4gdHlwZW9mIG0gPT09ICdzdHJpbmcnICYmIHZhbGlkTWV0YWxzLmhhcyhtKSkpXG4gICAgOiBbXTtcbiAgY29uc3QgY29tcGxldGVkTGV2ZWxzID0gQXJyYXkuaXNBcnJheShvYmouY29tcGxldGVkTGV2ZWxzKVxuICAgID8gb2JqLmNvbXBsZXRlZExldmVscy5maWx0ZXIoXG4gICAgICAgIChpZCk6IGlkIGlzIG51bWJlciA9PlxuICAgICAgICAgIHR5cGVvZiBpZCA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKGlkKSAmJiBpZCA+PSAxICYmIGlkIDw9IE9VVFBPU1RfTEVWRUxTLmxlbmd0aCxcbiAgICAgIClcbiAgICA6IFtdO1xuICBjb25zdCBjdXJyZW50TGV2ZWxJbmRleCA9XG4gICAgdHlwZW9mIG9iai5jdXJyZW50TGV2ZWxJbmRleCA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKG9iai5jdXJyZW50TGV2ZWxJbmRleClcbiAgICAgID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oT1VUUE9TVF9MRVZFTFMubGVuZ3RoIC0gMSwgTWF0aC5mbG9vcihvYmouY3VycmVudExldmVsSW5kZXgpKSlcbiAgICAgIDogMDtcbiAgY29uc3QgYmVzdFNjb3JlID1cbiAgICB0eXBlb2Ygb2JqLmJlc3RTY29yZSA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKG9iai5iZXN0U2NvcmUpICYmIG9iai5iZXN0U2NvcmUgPj0gMFxuICAgICAgPyBNYXRoLmZsb29yKG9iai5iZXN0U2NvcmUpXG4gICAgICA6IDA7XG4gIGNvbnN0IG92ZXJjbG9ja1VubG9ja2VkID1cbiAgICBCb29sZWFuKG9iai5vdmVyY2xvY2tVbmxvY2tlZCkgfHwgdW5sb2NrZWROb3Rlcy5sZW5ndGggPj0gTUVUQUxfT1JERVIubGVuZ3RoO1xuXG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICB1bmxvY2tlZE5vdGVzOiBBcnJheS5mcm9tKG5ldyBTZXQodW5sb2NrZWROb3RlcykpLFxuICAgIGNvbXBsZXRlZExldmVsczogQXJyYXkuZnJvbShuZXcgU2V0KGNvbXBsZXRlZExldmVscykpLFxuICAgIG92ZXJjbG9ja1VubG9ja2VkLFxuICAgIG11dGVkOiBCb29sZWFuKG9iai5tdXRlZCksXG4gICAgYmVzdFNjb3JlLFxuICAgIGN1cnJlbnRMZXZlbEluZGV4LFxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFNhdmVEYXRhKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZSkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByYXcgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBzdG9yYWdlLmdldChTQVZFX0tFWSwgbnVsbCksXG4gICAgICAgIG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDEyMDApKSxcbiAgICAgIF0pO1xuICAgICAgcmV0dXJuIHNhbml0aXplU2F2ZShyYXcpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIHNhbml0aXplU2F2ZShudWxsKTtcbiAgICB9XG4gIH1cblxuICB0cnkge1xuICAgIGNvbnN0IHJhd1N0ciA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShTQVZFX0tFWSk7XG4gICAgaWYgKHJhd1N0cikge1xuICAgICAgcmV0dXJuIHNhbml0aXplU2F2ZShKU09OLnBhcnNlKHJhd1N0cikpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gU2FuZGJveGVkIGlmcmFtZSB3aXRob3V0IHBsYXRmb3JtIGJyaWRnZTogZmFsbCBiYWNrIHRvIG1lbW9yeSBtYXAuXG4gIH1cblxuICByZXR1cm4gc2FuaXRpemVTYXZlKG1lbW9yeUZhbGxiYWNrLmdldChTQVZFX0tFWSkgPz8gbnVsbCk7XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiB3cml0ZVNhdmVEYXRhKGRhdGE6IFNhdmVEYXRhKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IGNsZWFuID0gc2FuaXRpemVTYXZlKGRhdGEpO1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHN0b3JhZ2Uuc2V0KFNBVkVfS0VZLCBjbGVhbik7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBpZ25vcmUgdHJhbnNpZW50IHN0b3JhZ2UgZXJyb3JcbiAgICB9XG4gIH1cblxuICBtZW1vcnlGYWxsYmFjay5zZXQoU0FWRV9LRVksIGNsZWFuKTtcbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oU0FWRV9LRVksIEpTT04uc3RyaW5naWZ5KGNsZWFuKSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIGlnbm9yZSBTZWN1cml0eUVycm9yIGluIHNhbmRib3hlZCBpZnJhbWVzXG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoZ2V0RGF0YTogKCkgPT4gU2F2ZURhdGEpOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoXG4gICAgICAoKSA9PiAoe1xuICAgICAgICBbU0FWRV9LRVldOiBzYW5pdGl6ZVNhdmUoZ2V0RGF0YSgpKSxcbiAgICAgIH0pLFxuICAgICAgeyBpbnRlcnZhbE1zOiAxMDAwMCB9LFxuICAgICk7XG4gIH1cbiAgcmV0dXJuICgpID0+IHt9O1xufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUNBbkIsc0JBQW1COzs7QUNXWixNQUFNLFdBQU4sTUFBZTtBQUFBLElBQ1o7QUFBQSxJQUNBLE1BQXFDO0FBQUEsSUFDckMsUUFBUTtBQUFBLElBQ1IsV0FBVztBQUFBO0FBQUEsSUFHWCxTQUFnQztBQUFBLElBQ2hDLFVBQTJCO0FBQUEsSUFFbkMsWUFBWSxPQUFxQixlQUFlLE9BQU87QUFDckQsV0FBSyxRQUFRO0FBQ2IsV0FBSyxRQUFRO0FBQUEsSUFDZjtBQUFBLElBRU8sb0JBQTBCO0FBQy9CLFVBQUksS0FBSyxVQUFVO0FBQ2pCLFlBQUksS0FBSyxPQUFPLENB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
