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

  // ../tmp/pf-build-phaser-shim-G0ME71/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-G0ME71/phaser-global-shim.cjs"(exports, module) {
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
      const cx = width / 2;
      const cy = height / 2;
      const bg = this.add.rectangle(cx, cy, width, height, 463130);
      const barBg = this.add.rectangle(cx, cy + 16, 320, 14, 1123382).setStrokeStyle(2, 2282478, 0.7);
      const barFill = this.add.rectangle(cx - 156, cy + 16, 4, 8, 3462041).setOrigin(0, 0.5);
      const label = this.add.text(cx, cy - 18, "INITIALIZING REACTOR SCHEMATIC...", {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#67e8f9"
      }).setOrigin(0.5);
      this.load.on("progress", (value) => {
        barFill.width = Math.max(4, 312 * value);
      });
      this.load.on("complete", () => {
        bg.destroy();
        barBg.destroy();
        barFill.destroy();
        label.destroy();
      });
      this.load.image("reactor_bg", "assets/backgrounds/reactor_bg.png");
      this.load.image("strategist_portrait", "assets/sprites/strategist_portrait.png");
      this.load.image("valve_wheel", "assets/sprites/valve_wheel.png");
      this.load.image("piston_head", "assets/sprites/piston_head.png");
      this.load.image("catalyst_core", "assets/sprites/catalyst_core.png");
      this.load.audio("bgm_reactor", "assets/audio/bgm_reactor.mp3");
      this.load.audio("sfx_valve_hiss", "assets/audio/sfx_valve_hiss.wav");
      this.load.audio("sfx_piston_clunk", "assets/audio/sfx_piston_clunk.wav");
      this.load.audio("sfx_thermal", "assets/audio/sfx_thermal.wav");
      this.load.audio("sfx_catalyst", "assets/audio/sfx_catalyst.wav");
      this.load.audio("sfx_leak_alarm", "assets/audio/sfx_leak_alarm.wav");
      this.load.audio("sfx_seal_lock", "assets/audio/sfx_seal_lock.wav");
      this.load.audio("sfx_success", "assets/audio/sfx_success.wav");
      this.load.audio("sfx_click", "assets/audio/sfx_click.wav");
    }
    create() {
      const startMain = () => {
        this.scene.start("ReactorScene");
      };
      if (document.fonts && document.fonts.ready) {
        void Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]).then(startMain);
      } else {
        startMain();
      }
    }
  };

  // src/scenes/ReactorScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio/soundManager.ts
  var SoundManager = class {
    scene;
    bgm = null;
    muted = false;
    unlocked = false;
    constructor(scene) {
      this.scene = scene;
    }
    unlockAndStartBgm() {
      if (this.unlocked) {
        if (this.bgm && !this.bgm.isPlaying && !this.muted) {
          this.bgm.play();
        }
        return;
      }
      this.unlocked = true;
      try {
        const soundMgr = this.scene.sound;
        if (soundMgr?.context && soundMgr.context.state === "suspended") {
          void soundMgr.context.resume();
        }
      } catch {
      }
      if (!this.bgm && this.scene.cache.audio.exists("bgm_reactor")) {
        this.bgm = this.scene.sound.add("bgm_reactor", {
          loop: true,
          volume: 0.28
        });
        if (!this.muted) {
          this.bgm.play();
        }
      }
    }
    play(key, volume = 0.55) {
      if (this.muted) return;
      if (!this.scene.cache.audio.exists(key)) return;
      try {
        this.scene.sound.play(key, { volume });
      } catch {
      }
    }
    toggleMute() {
      this.muted = !this.muted;
      this.scene.sound.mute = this.muted;
      if (!this.muted && this.unlocked && this.bgm && !this.bgm.isPlaying) {
        this.bgm.play();
      }
      return this.muted;
    }
    isMuted() {
      return this.muted;
    }
    destroy() {
      if (this.bgm) {
        this.bgm.stop();
        this.bgm.destroy();
        this.bgm = null;
      }
    }
  };

  // src/platform.ts
  var memoryStore = /* @__PURE__ */ new Map();
  var HIGH_SCORE_KEY = "ieb_high_score_v1";
  async function safeGet(key) {
    try {
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage && typeof pfStorage.get === "function") {
        const result = await Promise.race([
          pfStorage.get(key),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        if (typeof result === "string") return result;
      }
    } catch {
    }
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        const val = window.localStorage.getItem(key);
        if (val !== null) return val;
      }
    } catch {
    }
    return memoryStore.get(key) ?? null;
  }
  async function safeSet(key, value) {
    memoryStore.set(key, value);
    try {
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage && typeof pfStorage.set === "function") {
        await pfStorage.set(key, value);
        return;
      }
    } catch {
    }
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        window.localStorage.setItem(key, value);
      }
    } catch {
    }
  }
  async function loadHighScore() {
    const raw = await safeGet(HIGH_SCORE_KEY);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }
  function saveHighScore(score) {
    const clean = Math.max(0, Math.floor(score));
    void safeSet(HIGH_SCORE_KEY, String(clean));
  }

  // src/data/phases.ts
  var PHASES = [
    {
      id: 1,
      code: "PHASE 01",
      title: "Ammonia Synthesis",
      subtitle: "Haber-Bosch Reactor",
      equationDisplay: "N\u2082(g) + 3 H\u2082(g)  \u21CC  2 NH\u2083(g) + Heat",
      enthalpyType: "exothermic",
      deltaHText: "EXOTHERMIC  (\u0394H = \u221292 kJ)",
      reactant1: {
        id: "N2",
        formula: "N\u2082",
        name: "Nitrogen",
        coeff: 1,
        color: 3718648,
        hex: "#38bdf8",
        atomCount: 2,
        radius: 10
      },
      reactant2: {
        id: "H2",
        formula: "H\u2082",
        name: "Hydrogen",
        coeff: 3,
        color: 10980346,
        hex: "#a78bfa",
        atomCount: 2,
        radius: 7
      },
      product: {
        id: "NH3",
        formula: "NH\u2083",
        name: "Ammonia",
        coeff: 2,
        color: 3462041,
        hex: "#34d399",
        atomCount: 4,
        radius: 11
      },
      reactantGasMoles: 4,
      productGasMoles: 2,
      targetYieldPct: 74,
      shiftDurationSec: 95,
      neutralTempC: 450,
      startTempC: 560,
      startPressureAtm: 1,
      leakIntervalSec: 17,
      hint: "4\u21922 gas moles & Exothermic: Squeeze pressure, cool reactor, spike N\u2082/H\u2082, and use Turbo Catalyst!"
    },
    {
      id: 2,
      code: "PHASE 02",
      title: "Industrial Dye Synthesis",
      subtitle: "Endothermic Chromophore Core",
      equationDisplay: "Ar(g) + Az(g) + Heat  \u21CC  Dye(g)",
      enthalpyType: "endothermic",
      deltaHText: "ENDOTHERMIC  (\u0394H = +64 kJ)",
      reactant1: {
        id: "Ar",
        formula: "Ar",
        name: "Aryl Base",
        coeff: 1,
        color: 2282478,
        hex: "#22d3ee",
        atomCount: 2,
        radius: 10
      },
      reactant2: {
        id: "Az",
        formula: "Az",
        name: "Diazo Salt",
        coeff: 1,
        color: 16020150,
        hex: "#f472b6",
        atomCount: 2,
        radius: 9
      },
      product: {
        id: "Dye",
        formula: "Dye",
        name: "Emerald Dye",
        coeff: 1,
        color: 1096065,
        hex: "#10b981",
        atomCount: 3,
        radius: 12
      },
      reactantGasMoles: 2,
      productGasMoles: 1,
      targetYieldPct: 77,
      shiftDurationSec: 95,
      neutralTempC: 420,
      startTempC: 240,
      startPressureAtm: 0.9,
      leakIntervalSec: 15,
      hint: "Endothermic (+Heat on left)! Raise temperature AND compress pressure (2\u21921 moles) to shift right!"
    },
    {
      id: 3,
      code: "PHASE 03",
      title: "Contact Process Reactor",
      subtitle: "Sulfur Trioxide Converter",
      equationDisplay: "2 SO\u2082(g) + O\u2082(g)  \u21CC  2 SO\u2083(g) + Heat",
      enthalpyType: "exothermic",
      deltaHText: "EXOTHERMIC  (\u0394H = \u2212198 kJ)",
      reactant1: {
        id: "SO2",
        formula: "SO\u2082",
        name: "Sulfur Dioxide",
        coeff: 2,
        color: 16498468,
        hex: "#fbbf24",
        atomCount: 3,
        radius: 10
      },
      reactant2: {
        id: "O2",
        formula: "O\u2082",
        name: "Oxygen",
        coeff: 1,
        color: 6333946,
        hex: "#60a5fa",
        atomCount: 2,
        radius: 8
      },
      product: {
        id: "SO3",
        formula: "SO\u2083",
        name: "Sulfur Trioxide",
        coeff: 2,
        color: 3462041,
        hex: "#34d399",
        atomCount: 4,
        radius: 12
      },
      reactantGasMoles: 3,
      productGasMoles: 2,
      targetYieldPct: 80,
      shiftDurationSec: 90,
      neutralTempC: 440,
      startTempC: 600,
      startPressureAtm: 0.9,
      leakIntervalSec: 13,
      hint: "Strongly Exothermic! Cool down for high K_eq, then toggle Catalyst so reaction rate stays blazing fast!"
    },
    {
      id: 4,
      code: "PHASE 04",
      title: "Methanol Synthesis Core",
      subtitle: "High-Pressure Syngas Plant",
      equationDisplay: "CO(g) + 2 H\u2082(g)  \u21CC  CH\u2083OH(g) + Heat",
      enthalpyType: "exothermic",
      deltaHText: "EXOTHERMIC  (\u0394H = \u221290 kJ)",
      reactant1: {
        id: "CO",
        formula: "CO",
        name: "Carbon Monoxide",
        coeff: 1,
        color: 3718648,
        hex: "#38bdf8",
        atomCount: 2,
        radius: 10
      },
      reactant2: {
        id: "H2",
        formula: "H\u2082",
        name: "Hydrogen",
        coeff: 2,
        color: 12616956,
        hex: "#c084fc",
        atomCount: 2,
        radius: 7
      },
      product: {
        id: "CH3OH",
        formula: "CH\u2083OH",
        name: "Methanol",
        coeff: 1,
        color: 3003583,
        hex: "#2dd4bf",
        atomCount: 4,
        radius: 12
      },
      reactantGasMoles: 3,
      productGasMoles: 1,
      targetYieldPct: 84,
      shiftDurationSec: 90,
      neutralTempC: 430,
      startTempC: 590,
      startPressureAtm: 0.85,
      leakIntervalSec: 11.5,
      hint: "3\u21921 gas moles! Maximize pressure, cool reactor, seal pipe leaks fast, and harvest product to surge yield!"
    }
  ];

  // src/sim/chemistry.ts
  var ChemistrySimulation = class {
    screen = "title";
    phaseIndex = 0;
    score = 0;
    highScore = 0;
    containmentPct = 100;
    timeRemainingSec = 95;
    r1Conc = 2;
    r2Conc = 2;
    prodConc = 1;
    pressureAtm = 1;
    tempC = 550;
    catalystActive = false;
    rateFwd = 0.5;
    rateRev = 0.5;
    seesawAngle = 0;
    // radians, + tilts right toward product
    yieldPct = 20;
    batchProgressPct = 0;
    yieldBonusCount = 0;
    isOptimalYield = false;
    leaks = [];
    calloutText = "Apply Le Chatelier stresses to maximize product yield!";
    calloutType = "info";
    nextLeakId = 1;
    leakCooldownSec = 9;
    yieldFlashTimer = 0;
    optimalStreak = 0;
    callbacks;
    constructor(callbacks = {}) {
      this.callbacks = callbacks;
      this.loadPhase(0, false);
    }
    get phase() {
      return PHASES[Math.min(this.phaseIndex, PHASES.length - 1)];
    }
    setHighScore(val) {
      if (val > this.highScore) {
        this.highScore = Math.floor(val);
      }
    }
    startNewGame() {
      this.score = 0;
      this.yieldBonusCount = 0;
      this.loadPhase(0, true);
      this.screen = "playing";
    }
    startNextPhase() {
      if (this.phaseIndex + 1 >= PHASES.length) {
        this.screen = "victory";
        this.callbacks.onVictory?.(this.score);
        return;
      }
      this.loadPhase(this.phaseIndex + 1, true);
      this.screen = "playing";
    }
    loadPhase(index, announce) {
      this.phaseIndex = Math.max(0, Math.min(PHASES.length - 1, index));
      const p = this.phase;
      this.pressureAtm = p.startPressureAtm;
      this.tempC = p.startTempC;
      this.catalystActive = false;
      this.r1Conc = 2.1;
      this.r2Conc = 2.1;
      this.prodConc = 0.9;
      this.batchProgressPct = 0;
      this.containmentPct = 100;
      this.timeRemainingSec = p.shiftDurationSec;
      this.leaks = [];
      this.leakCooldownSec = Math.max(6.5, p.leakIntervalSec * 0.58);
      this.yieldFlashTimer = 0;
      this.optimalStreak = 0;
      this.seesawAngle = 0;
      this.calloutText = p.hint;
      this.calloutType = "info";
      this.recomputeRates();
      this.recomputeYield();
      if (announce) {
        this.callbacks.onStressShift?.("right", `${p.code}: ${p.title}`);
      }
    }
    spikeReactant(which) {
      if (this.screen !== "playing") return;
      const p = this.phase;
      if (which === 1) {
        this.r1Conc = Math.min(6, this.r1Conc + 0.95);
        this.setCallout(
          `+${p.reactant1.formula} spiked! Forward rate surges \u2192 shifts RIGHT.`,
          "good"
        );
      } else {
        this.r2Conc = Math.min(6, this.r2Conc + 0.95);
        this.setCallout(
          `+${p.reactant2.formula} spiked! Forward rate surges \u2192 shifts RIGHT.`,
          "good"
        );
      }
      this.recomputeRates();
      this.recomputeYield();
      this.callbacks.onStressShift?.("right", this.calloutText);
    }
    extractProduct() {
      if (this.screen !== "playing") return;
      const p = this.phase;
      if (this.prodConc < 0.7) {
        this.setCallout(`Low ${p.product.formula} in chamber \u2014 build product first!`, "warn");
        return;
      }
      const harvested = Math.min(0.85, this.prodConc * 0.22);
      this.prodConc = Math.max(0.35, this.prodConc - harvested);
      this.r1Conc = Math.min(5.8, this.r1Conc + 0.28);
      this.r2Conc = Math.min(5.8, this.r2Conc + 0.28);
      const pts = Math.round(harvested * 110);
      this.addScore(pts);
      this.batchProgressPct = Math.min(100, this.batchProgressPct + harvested * 7.5);
      this.setCallout(
        `Harvested ${p.product.formula} (+${pts})! Lower [${p.product.formula}] pulls equilibrium RIGHT.`,
        "good"
      );
      this.recomputeRates();
      this.recomputeYield();
      this.callbacks.onStressShift?.("right", this.calloutText);
    }
    setPressure(atm) {
      const next = Math.max(0.5, Math.min(4, Math.round(atm * 20) / 20));
      const delta = next - this.pressureAtm;
      if (Math.abs(delta) < 0.01) return;
      this.pressureAtm = next;
      const p = this.phase;
      if (delta > 0) {
        if (p.reactantGasMoles > p.productGasMoles) {
          this.setCallout(
            `Pressure \u2191 (${next.toFixed(1)} atm): ${p.reactantGasMoles}\u2192${p.productGasMoles} gas moles shifts RIGHT!`,
            "good"
          );
          this.callbacks.onStressShift?.("right", this.calloutText);
        } else {
          this.setCallout(`Pressure \u2191 (${next.toFixed(1)} atm): Shifts toward fewer gas moles.`, "info");
        }
      } else {
        this.setCallout(
          `Pressure \u2193 (${next.toFixed(1)} atm): Expands toward MORE gas moles (${p.reactantGasMoles} mol, LEFT).`,
          "warn"
        );
        this.callbacks.onStressShift?.("left", this.calloutText);
      }
      this.recomputeRates();
    }
    setTemperature(tempC) {
      const next = Math.max(150, Math.min(700, Math.round(tempC)));
      const delta = next - this.tempC;
      if (Math.abs(delta) < 1) return;
      this.tempC = next;
      const p = this.phase;
      const isExo = p.enthalpyType === "exothermic";
      if (delta < 0) {
        if (isExo) {
          this.setCallout(
            `Cooled (${next}\xB0C): Exothermic reaction shifts RIGHT toward ${p.product.formula}!`,
            "good"
          );
          this.callbacks.onStressShift?.("right", this.calloutText);
        } else {
          this.setCallout(
            `Cooled (${next}\xB0C): Endothermic reaction shifts LEFT away from ${p.product.formula}!`,
            "warn"
          );
          this.callbacks.onStressShift?.("left", this.calloutText);
        }
      } else {
        if (!isExo) {
          this.setCallout(
            `Heated (${next}\xB0C): Endothermic reaction absorbs heat \u2192 shifts RIGHT!`,
            "good"
          );
          this.callbacks.onStressShift?.("right", this.calloutText);
        } else {
          this.setCallout(
            `Heated (${next}\xB0C): Exothermic reaction shifts LEFT toward reactants!`,
            "warn"
          );
          this.callbacks.onStressShift?.("left", this.calloutText);
        }
      }
      this.recomputeRates();
    }
    toggleCatalyst() {
      if (this.screen !== "playing") return;
      this.catalystActive = !this.catalystActive;
      if (this.catalystActive) {
        this.setCallout(
          "TURBO CATALYST ON: 2.8\xD7 faster forward & reverse rates \u2014 same final ratio!",
          "catalyst"
        );
        this.callbacks.onStressShift?.("catalyst", this.calloutText);
      } else {
        this.setCallout("Turbo Catalyst OFF: Reaction returns to baseline kinetic speed.", "info");
      }
      this.recomputeRates();
    }
    sealLeak(leakId) {
      const leak = this.leaks.find((l) => l.id === leakId && !l.sealed);
      if (!leak) return false;
      leak.sealed = true;
      this.leaks = this.leaks.filter((l) => !l.sealed);
      const bonus = 150;
      this.addScore(bonus);
      this.containmentPct = Math.min(100, this.containmentPct + 6);
      this.setCallout(`Pipe leak SEALED! +${bonus} safety bonus \u2014 pressure stabilized.`, "good");
      this.callbacks.onLeakSealed?.(leak, bonus);
      return true;
    }
    sealFirstActiveLeak() {
      const first = this.leaks.find((l) => !l.sealed);
      if (!first) return false;
      return this.sealLeak(first.id);
    }
    step(dtSec) {
      const dt = Math.min(0.1, Math.max(0, dtSec));
      if (dt <= 0) return;
      if (this.screen === "title") {
        this.recomputeRates();
        const targetAngle2 = Math.sin(performance.now() * 12e-4) * 0.12;
        this.seesawAngle += (targetAngle2 - this.seesawAngle) * Math.min(1, dt * 4);
        return;
      }
      if (this.screen !== "playing") return;
      const p = this.phase;
      this.timeRemainingSec = Math.max(0, this.timeRemainingSec - dt);
      if (this.timeRemainingSec <= 0) {
        this.screen = "gameover";
        this.callbacks.onGameOver?.("Shift time expired before batch quota completed.", this.score);
        return;
      }
      if (this.leaks.length < 2) {
        this.leakCooldownSec -= dt;
        if (this.leakCooldownSec <= 0) {
          this.spawnPipeLeak();
          this.leakCooldownSec = p.leakIntervalSec * (0.85 + Math.random() * 0.3);
        }
      }
      if (this.leaks.length > 0) {
        for (const leak of this.leaks) {
          leak.ageSec += dt;
          leak.severity = Math.min(1, 0.35 + leak.ageSec * 0.08);
        }
        const totalLeakDrag = this.leaks.length;
        this.pressureAtm = Math.max(0.5, this.pressureAtm - 0.28 * totalLeakDrag * dt);
        this.prodConc = Math.max(0.25, this.prodConc - 0.14 * totalLeakDrag * dt);
        this.r1Conc = Math.max(0.35, this.r1Conc - 0.08 * totalLeakDrag * dt);
        this.containmentPct = Math.max(0, this.containmentPct - 5.2 * totalLeakDrag * dt);
        if (this.containmentPct <= 0) {
          this.screen = "gameover";
          this.callbacks.onGameOver?.("Containment lost due to unsealed pipe leaks!", this.score);
          return;
        }
      }
      this.recomputeRates();
      const netRate = this.rateFwd - this.rateRev;
      const stepSpeed = 0.26;
      const dXi = netRate * stepSpeed * dt;
      const maxForward = Math.min(this.r1Conc - 0.12, this.r2Conc - 0.12);
      const maxReverse = this.prodConc - 0.12;
      const clampedDXi = dXi > 0 ? Math.min(dXi, Math.max(0, maxForward)) : Math.max(dXi, -Math.max(0, maxReverse));
      this.r1Conc = Math.max(0.12, Math.min(6.5, this.r1Conc - clampedDXi * 0.55));
      this.r2Conc = Math.max(0.12, Math.min(6.5, this.r2Conc - clampedDXi * 0.55));
      this.prodConc = Math.max(0.12, Math.min(8.5, this.prodConc + clampedDXi * 1.1));
      if (this.r1Conc + this.r2Conc + this.prodConc < 4.5) {
        this.r1Conc += 0.12 * dt;
        this.r2Conc += 0.12 * dt;
      }
      const rateSum = Math.max(0.15, this.rateFwd + this.rateRev);
      const imbalance = (this.rateFwd - this.rateRev) / rateSum;
      const targetAngle = Math.tanh(imbalance * 1.65) * 0.36;
      this.seesawAngle += (targetAngle - this.seesawAngle) * Math.min(1, dt * 6.5);
      this.recomputeYield();
      const wasOptimal = this.isOptimalYield;
      this.isOptimalYield = this.yieldPct >= p.targetYieldPct && this.leaks.length === 0;
      if (this.isOptimalYield) {
        const surplus = Math.max(0, this.yieldPct - p.targetYieldPct);
        const speedBonus = this.catalystActive ? 1.32 : 1;
        const fillRate = (9.5 + surplus * 0.45) * speedBonus;
        this.batchProgressPct = Math.min(100, this.batchProgressPct + fillRate * dt);
        this.addScore((18 + surplus * 1.5) * dt);
        this.yieldFlashTimer += dt;
        if (!wasOptimal || this.yieldFlashTimer >= 2.3) {
          this.yieldFlashTimer = 0;
          this.optimalStreak += 1;
          this.yieldBonusCount += 1;
          const bonusPts = 100 + Math.min(150, (this.optimalStreak - 1) * 25);
          this.addScore(bonusPts);
          this.callbacks.onYieldFlash?.(bonusPts, this.yieldBonusCount);
        }
        if (this.batchProgressPct >= 100) {
          const timeBonus = Math.round(this.timeRemainingSec * 15);
          this.addScore(350 + timeBonus);
          if (this.phaseIndex + 1 >= PHASES.length) {
            this.screen = "victory";
            this.callbacks.onVictory?.(this.score);
          } else {
            this.screen = "phase_clear";
            this.callbacks.onPhaseClear?.(this.phaseIndex, this.score);
          }
        }
      } else {
        this.yieldFlashTimer = Math.max(0, this.yieldFlashTimer - dt * 0.5);
        if (this.yieldPct < p.targetYieldPct - 8) {
          this.optimalStreak = 0;
        }
      }
    }
    spawnPipeLeak() {
      const usedPipes = new Set(this.leaks.map((l) => l.pipe));
      const pipe = usedPipes.has("top") ? "bottom" : usedPipes.has("bottom") ? "top" : Math.random() < 0.5 ? "top" : "bottom";
      const leak = {
        id: this.nextLeakId++,
        pipe,
        normX: 0.22 + Math.random() * 0.56,
        severity: 0.35,
        ageSec: 0,
        sealed: false
      };
      this.leaks.push(leak);
      this.setCallout("ALERT: Pipe leak detected! Tap the flashing valve to seal pressure!", "warn");
      this.callbacks.onLeakSpawn?.(leak);
    }
    recomputeRates() {
      const p = this.phase;
      const tempDelta = p.enthalpyType === "exothermic" ? p.neutralTempC - this.tempC : this.tempC - p.neutralTempC;
      const kEq = Math.max(0.14, Math.min(9.5, Math.exp(tempDelta / 138)));
      const normT = Math.max(0, (this.tempC - 150) / 550);
      const arrhenius = 0.3 + 1.55 * Math.pow(normT, 1.18);
      const pNorm = this.pressureAtm / 1.4;
      const fwdPress = Math.pow(pNorm, p.reactantGasMoles * 0.52);
      const revPress = Math.pow(pNorm, p.productGasMoles * 0.52);
      const catMult = this.catalystActive ? 2.8 : 1;
      const r1Act = Math.max(0.08, this.r1Conc);
      const r2Act = Math.max(0.08, this.r2Conc);
      const pAct = Math.max(0.08, this.prodConc);
      this.rateFwd = catMult * arrhenius * kEq * fwdPress * Math.pow(r1Act * r2Act, 0.55) * 0.42;
      this.rateRev = catMult * arrhenius * revPress * Math.pow(pAct, 1.1) * 0.65;
    }
    recomputeYield() {
      const total = this.r1Conc + this.r2Conc + this.prodConc;
      if (total <= 1e-3) {
        this.yieldPct = 0;
        return;
      }
      const raw = this.prodConc / total * 100;
      this.yieldPct = Math.max(0, Math.min(99, raw));
    }
    addScore(points) {
      this.score = Math.round(this.score + points);
      if (this.score > this.highScore) {
        this.highScore = this.score;
      }
    }
    setCallout(text, type) {
      this.calloutText = text;
      this.calloutType = type;
    }
    getSnapshot() {
      const p = this.phase;
      return {
        screen: this.screen,
        phaseIndex: this.phaseIndex,
        phaseTitle: p.title,
        score: Math.round(this.score),
        highScore: Math.round(this.highScore),
        lives: Math.max(0, Math.ceil(this.containmentPct / 34)),
        containmentPct: Math.round(this.containmentPct),
        timeRemainingSec: Math.round(this.timeRemainingSec * 10) / 10,
        r1Conc: Math.round(this.r1Conc * 100) / 100,
        r2Conc: Math.round(this.r2Conc * 100) / 100,
        prodConc: Math.round(this.prodConc * 100) / 100,
        yieldPct: Math.round(this.yieldPct * 10) / 10,
        targetYieldPct: p.targetYieldPct,
        batchProgressPct: Math.round(this.batchProgressPct * 10) / 10,
        yieldBonusCount: this.yieldBonusCount,
        pressureAtm: Math.round(this.pressureAtm * 100) / 100,
        tempC: Math.round(this.tempC),
        catalystActive: this.catalystActive,
        rateFwd: Math.round(this.rateFwd * 100) / 100,
        rateRev: Math.round(this.rateRev * 100) / 100,
        seesawAngle: Math.round(this.seesawAngle * 1e3) / 1e3,
        isOptimalYield: this.isOptimalYield,
        activeLeaks: this.leaks.length,
        calloutText: this.calloutText,
        calloutType: this.calloutType,
        player: {
          x: 0.5,
          y: 0.5,
          catalystActive: this.catalystActive,
          pressureAtm: Math.round(this.pressureAtm * 100) / 100,
          tempC: Math.round(this.tempC)
        }
      };
    }
  };

  // src/scenes/ReactorScene.ts
  var ReactorScene = class extends import_phaser2.default.Scene {
    sim;
    sfx;
    paused = false;
    isTouchDevice = false;
    // Background & dynamic graphics layers
    bgImage;
    schematicGfx;
    pipeGfx;
    moleculeGfx;
    seesawGfx;
    topHudGfx;
    fxGfx;
    flashOverlay;
    // Interactive sprites
    pistonSprite;
    pistonDragZone;
    draggingPiston = false;
    valveR1Sprite;
    valveR2Sprite;
    valveProdSprite;
    catalystSprite;
    catalystAura;
    // Interactive UI controls (hit zones + labels)
    valveR1Zone;
    valveR2Zone;
    valveProdZone;
    catalystZone;
    pressMinusZone;
    pressPlusZone;
    tempCoolZone;
    tempHeatZone;
    tempTrackZone;
    draggingTemp = false;
    muteBtnZone;
    muteBtnText;
    // HUD text & strategist portrait
    strategistPortrait;
    hudPhaseText;
    hudEqText;
    hudEnthalpyText;
    hudScoreText;
    hudBonusText;
    hudTimerText;
    hudContainText;
    valveR1Label;
    valveR1Count;
    valveR2Label;
    valveR2Count;
    valveProdLabel;
    valveProdCount;
    leftHeaderTxt;
    rightHeaderTxt;
    pressValueTxt;
    pressMinusTxt;
    pressPlusTxt;
    catalystTitleTxt;
    catalystSubTxt;
    chamberYieldTxt;
    chamberTargetTxt;
    seesawFwdTxt;
    seesawRevTxt;
    seesawLeftTrayTxt;
    seesawRightTrayTxt;
    tempCoolTxt;
    tempHeatTxt;
    tempValTxt;
    commsTxt;
    // Overlays
    titleContainer;
    titleStartZone;
    modalContainer;
    modalTitleTxt;
    modalBodyTxt;
    modalBtnTxt;
    modalBtnZone;
    // Dynamic pools
    molecules = [];
    sparks = [];
    popups = [];
    leakVisuals = /* @__PURE__ */ new Map();
    pipeFlowPhase = 0;
    greenFlashAlpha = 0;
    layout;
    boundResizeHandler;
    constructor() {
      super({ key: "ReactorScene" });
    }
    create() {
      this.paused = false;
      this.draggingPiston = false;
      this.draggingTemp = false;
      this.molecules = [];
      this.sparks = [];
      this.popups = [];
      this.leakVisuals.clear();
      this.isTouchDevice = typeof window !== "undefined" && (window.matchMedia?.("(pointer: coarse)").matches || "ontouchstart" in window);
      this.sfx = new SoundManager(this);
      this.sim = new ChemistrySimulation({
        onYieldFlash: (bonusPts, count) => {
          this.triggerGreenFlash(bonusPts, count);
        },
        onLeakSpawn: (leak) => {
          this.sfx.play("sfx_leak_alarm", 0.52);
          this.createLeakVisual(leak);
        },
        onLeakSealed: (leak, bonusPts) => {
          this.sfx.play("sfx_seal_lock", 0.62);
          this.removeLeakVisual(leak.id);
          this.spawnPopup(
            this.layout.chamberX + this.layout.chamberW * leak.normX,
            leak.pipe === "top" ? this.layout.topPipeY : this.layout.bottomPipeY,
            `SEALED! +${bonusPts}`,
            "#34d399"
          );
          if (navigator.vibrate) navigator.vibrate(15);
        },
        onPhaseClear: (_phaseIdx, totalScore) => {
          this.sfx.play("sfx_success", 0.7);
          saveHighScore(totalScore);
          this.showModal(
            `${this.sim.phase.code} COMPLETE!`,
            `${this.sim.phase.title} Quota Reached!
Yield Bonuses: \xD7${this.sim.yieldBonusCount}   \u2022   Total Score: ${Math.round(totalScore)}`,
            "NEXT PHASE \u2192"
          );
        },
        onVictory: (totalScore) => {
          this.sfx.play("sfx_success", 0.75);
          saveHighScore(totalScore);
          this.showModal(
            "PLANT MASTERED!",
            `All 4 Industrial Equilibrium Phases Completed!
Final Score: ${Math.round(totalScore)}   \u2022   Best: ${this.sim.highScore}`,
            "PLAY AGAIN"
          );
        },
        onGameOver: (reason, totalScore) => {
          this.sfx.play("sfx_leak_alarm", 0.6);
          saveHighScore(totalScore);
          this.showModal(
            "REACTOR SHUTDOWN",
            `${reason}
Final Score: ${Math.round(totalScore)}   \u2022   Best: ${this.sim.highScore}`,
            "RETRY SHIFT"
          );
        },
        onStressShift: (dir) => {
          if (dir === "catalyst") {
            this.spawnChamberBurst(16498468, 14);
          } else if (dir === "right") {
            this.spawnChamberBurst(3462041, 10);
          } else {
            this.spawnChamberBurst(16096779, 8);
          }
        }
      });
      void loadHighScore().then((hs) => {
        if (this.sim) this.sim.setHighScore(hs);
      });
      this.buildSceneObjects();
      this.bindInputs();
      this.layoutScene(this.scale.width, this.scale.height);
      this.syncMolecules(true);
      this.registerWindowHandle();
      this.boundResizeHandler = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.boundResizeHandler);
      this.events.once("shutdown", () => {
        if (this.boundResizeHandler) {
          this.scale.off("resize", this.boundResizeHandler);
          this.boundResizeHandler = void 0;
        }
        this.sfx.destroy();
      });
    }
    buildSceneObjects() {
      this.bgImage = this.add.image(0, 0, "reactor_bg").setOrigin(0.5);
      this.schematicGfx = this.add.graphics().setDepth(2);
      this.pipeGfx = this.add.graphics().setDepth(4);
      this.moleculeGfx = this.add.graphics().setDepth(6);
      this.seesawGfx = this.add.graphics().setDepth(8);
      this.topHudGfx = this.add.graphics().setDepth(10);
      this.fxGfx = this.add.graphics().setDepth(14);
      this.flashOverlay = this.add.rectangle(0, 0, 100, 100, 1096065, 0).setOrigin(0, 0).setDepth(18);
      this.pistonSprite = this.add.image(0, 0, "piston_head").setOrigin(0.5, 1).setDepth(7);
      this.pistonDragZone = this.add.zone(0, 0, 200, 60).setOrigin(0.5, 1).setDepth(12).setInteractive({ useHandCursor: true });
      this.valveR1Sprite = this.add.image(0, 0, "valve_wheel").setDepth(9);
      this.valveR1Zone = this.add.zone(0, 0, 96, 96).setDepth(12).setInteractive({ useHandCursor: true });
      this.valveR2Sprite = this.add.image(0, 0, "valve_wheel").setDepth(9);
      this.valveR2Zone = this.add.zone(0, 0, 96, 96).setDepth(12).setInteractive({ useHandCursor: true });
      this.valveProdSprite = this.add.image(0, 0, "valve_wheel").setDepth(9).setTint(7268279);
      this.valveProdZone = this.add.zone(0, 0, 96, 96).setDepth(12).setInteractive({ useHandCursor: true });
      this.catalystAura = this.add.circle(0, 0, 42, 1096065, 0).setDepth(8);
      this.catalystSprite = this.add.image(0, 0, "catalyst_core").setDepth(9);
      this.catalystZone = this.add.zone(0, 0, 110, 96).setDepth(12).setInteractive({ useHandCursor: true });
      this.pressMinusZone = this.add.zone(0, 0, 48, 44).setDepth(12).setInteractive({ useHandCursor: true });
      this.pressPlusZone = this.add.zone(0, 0, 48, 44).setDepth(12).setInteractive({ useHandCursor: true });
      this.tempCoolZone = this.add.zone(0, 0, 74, 44).setDepth(12).setInteractive({ useHandCursor: true });
      this.tempHeatZone = this.add.zone(0, 0, 74, 44).setDepth(12).setInteractive({ useHandCursor: true });
      this.tempTrackZone = this.add.zone(0, 0, 220, 44).setDepth(12).setInteractive({ useHandCursor: true });
      this.strategistPortrait = this.add.image(0, 0, "strategist_portrait").setDepth(11);
      const fontTitle = "Chakra Petch, sans-serif";
      const fontMono = "Space Mono, monospace";
      this.hudPhaseText = this.add.text(0, 0, "PHASE 01 \u2022 AMMONIA", {
        fontFamily: fontTitle,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#67e8f9"
      }).setDepth(11);
      this.hudEqText = this.add.text(0, 0, "", {
        fontFamily: fontTitle,
        fontSize: "20px",
        fontStyle: "bold",
        color: "#f0fdfa"
      }).setOrigin(0.5, 0).setDepth(11);
      this.hudEnthalpyText = this.add.text(0, 0, "", {
        fontFamily: fontMono,
        fontSize: "12px",
        fontStyle: "bold",
        color: "#fbbf24"
      }).setOrigin(0.5, 0).setDepth(11);
      this.hudScoreText = this.add.text(0, 0, "SCORE 0", {
        fontFamily: fontMono,
        fontSize: "15px",
        fontStyle: "bold",
        color: "#f8fafc"
      }).setOrigin(1, 0).setDepth(11);
      this.hudBonusText = this.add.text(0, 0, "YIELD BONUS \xD70", {
        fontFamily: fontMono,
        fontSize: "12px",
        fontStyle: "bold",
        color: "#34d399"
      }).setOrigin(1, 0).setDepth(11);
      this.hudTimerText = this.add.text(0, 0, "01:35", {
        fontFamily: fontMono,
        fontSize: "15px",
        fontStyle: "bold",
        color: "#38bdf8"
      }).setOrigin(1, 0).setDepth(11);
      this.hudContainText = this.add.text(0, 0, "SEAL 100%", {
        fontFamily: fontMono,
        fontSize: "12px",
        fontStyle: "bold",
        color: "#67e8f9"
      }).setOrigin(1, 0).setDepth(11);
      this.muteBtnText = this.add.text(0, 0, "SFX ON", {
        fontFamily: fontTitle,
        fontSize: "12px",
        fontStyle: "bold",
        color: "#67e8f9"
      }).setOrigin(0.5).setDepth(11);
      this.muteBtnZone = this.add.zone(0, 0, 58, 36).setDepth(12).setInteractive({ useHandCursor: true });
      this.leftHeaderTxt = this.add.text(0, 0, "CONCENTRATION", {
        fontFamily: fontTitle,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#94a3b8"
      }).setOrigin(0.5, 0).setDepth(10);
      this.valveR1Label = this.add.text(0, 0, "+N\u2082 INJECT", {
        fontFamily: fontTitle,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#38bdf8"
      }).setOrigin(0.5, 0).setDepth(10);
      this.valveR1Count = this.add.text(0, 0, "2.0 M", {
        fontFamily: fontMono,
        fontSize: "12px",
        fontStyle: "bold",
        color: "#e2e8f0"
      }).setOrigin(0.5, 0).setDepth(10);
      this.valveR2Label = this.add.text(0, 0, "+H\u2082 INJECT", {
        fontFamily: fontTitle,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#a78bfa"
      }).setOrigin(0.5, 0).setDepth(10);
      this.valveR2Count = this.add.text(0, 0, "2.0 M", {
        fontFamily: fontMono,
        fontSize: "12px",
        fontStyle: "bold",
        color: "#e2e8f0"
      }).setOrigin(0.5, 0).setDepth(10);
      this.rightHeaderTxt = this.add.text(0, 0, "PRESSURE & BOOST", {
        fontFamily: fontTitle,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#94a3b8"
      }).setOrigin(0.5, 0).setDepth(10);
      this.pressValueTxt = this.add.text(0, 0, "1.0 atm", {
        fontFamily: fontMono,
        fontSize: "15px",
        fontStyle: "bold",
        color: "#38bdf8"
      }).setOrigin(0.5).setDepth(10);
      this.pressMinusTxt = this.add.text(0, 0, "\u2212", {
        fontFamily: fontTitle,
        fontSize: "22px",
        fontStyle: "bold",
        color: "#e2e8f0"
      }).setOrigin(0.5).setDepth(11);
      this.pressPlusTxt = this.add.text(0, 0, "+", {
        fontFamily: fontTitle,
        fontSize: "22px",
        fontStyle: "bold",
        color: "#34d399"
      }).setOrigin(0.5).setDepth(11);
      this.valveProdLabel = this.add.text(0, 0, "HARVEST NH\u2083", {
        fontFamily: fontTitle,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#34d399"
      }).setOrigin(0.5, 0).setDepth(10);
      this.valveProdCount = this.add.text(0, 0, "1.0 M", {
        fontFamily: fontMono,
        fontSize: "12px",
        fontStyle: "bold",
        color: "#d1fae5"
      }).setOrigin(0.5, 0).setDepth(10);
      this.catalystTitleTxt = this.add.text(0, 0, "CATALYST: OFF", {
        fontFamily: fontTitle,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#cbd5e1"
      }).setOrigin(0.5, 0).setDepth(10);
      this.catalystSubTxt = this.add.text(0, 0, "2.8\xD7 RATE \u2022 SAME K", {
        fontFamily: fontMono,
        fontSize: "10px",
        fontStyle: "bold",
        color: "#94a3b8"
      }).setOrigin(0.5, 0).setDepth(10);
      this.chamberYieldTxt = this.add.text(0, 0, "YIELD 20%", {
        fontFamily: fontMono,
        fontSize: "16px",
        fontStyle: "bold",
        color: "#34d399"
      }).setOrigin(1, 0).setDepth(11);
      this.chamberTargetTxt = this.add.text(0, 0, "TARGET 74%", {
        fontFamily: fontMono,
        fontSize: "11px",
        fontStyle: "bold",
        color: "#94a3b8"
      }).setOrigin(1, 0).setDepth(11);
      this.seesawFwdTxt = this.add.text(0, 0, "FWD \u2192 0.5", {
        fontFamily: fontMono,
        fontSize: "12px",
        fontStyle: "bold",
        color: "#34d399"
      }).setOrigin(0.5).setDepth(10);
      this.seesawRevTxt = this.add.text(0, 0, "\u2190 REV 0.5", {
        fontFamily: fontMono,
        fontSize: "12px",
        fontStyle: "bold",
        color: "#fbbf24"
      }).setOrigin(0.5).setDepth(10);
      this.seesawLeftTrayTxt = this.add.text(0, 0, "REACTANTS", {
        fontFamily: fontTitle,
        fontSize: "12px",
        fontStyle: "bold",
        color: "#67e8f9"
      }).setOrigin(0.5).setDepth(10);
      this.seesawRightTrayTxt = this.add.text(0, 0, "PRODUCTS", {
        fontFamily: fontTitle,
        fontSize: "12px",
        fontStyle: "bold",
        color: "#34d399"
      }).setOrigin(0.5).setDepth(10);
      this.tempCoolTxt = this.add.text(0, 0, "\u2744 COOL", {
        fontFamily: fontTitle,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#38bdf8"
      }).setOrigin(0.5).setDepth(11);
      this.tempHeatTxt = this.add.text(0, 0, "\u{1F525} HEAT", {
        fontFamily: fontTitle,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#fb923c"
      }).setOrigin(0.5).setDepth(11);
      this.tempValTxt = this.add.text(0, 0, "560\xB0C", {
        fontFamily: fontMono,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#f8fafc"
      }).setOrigin(0.5).setDepth(11);
      this.commsTxt = this.add.text(0, 0, "", {
        fontFamily: fontTitle,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#e0f2fe"
      }).setOrigin(0, 0.5).setDepth(10);
      this.buildTitleOverlay();
      this.buildModalOverlay();
    }
    buildTitleOverlay() {
      this.titleContainer = this.add.container(0, 0).setDepth(30);
      const backdrop = this.add.rectangle(0, 0, 2200, 1400, 264978, 0.78).setName("backdrop");
      const frame = this.add.rectangle(0, 0, 620, 390, 727334, 0.96).setStrokeStyle(2.5, 2282478, 0.9).setName("frame");
      const portraitBg = this.add.circle(-215, -92, 54, 992568, 1).setStrokeStyle(2.5, 3462041, 0.9);
      const portrait = this.add.image(-215, -92, "strategist_portrait").setScale(0.38);
      const eyebrow = this.add.text(-135, -138, "HS CHEMISTRY \u2022 LE CHATELIER\u2019S PRINCIPLE", {
        fontFamily: "Space Mono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#34d399"
      }).setOrigin(0, 0.5);
      const title = this.add.text(-135, -94, "EQUILIBRIUM\nSEESAW", {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "36px",
        fontStyle: "bold",
        color: "#f0fdfa",
        lineSpacing: -4
      }).setOrigin(0, 0.5);
      const sub = this.add.text(0, -16, "Industrial Equilibrium Balancer \u2014 Maximize Ammonia & Dye Yield", {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#93c5fd"
      }).setOrigin(0.5);
      const controlHint = this.isTouchDevice ? "Tap valves \u2022 Drag piston & thermal slider \u2022 Tap leaks to seal" : "Click/Drag valves, piston & thermal slider \u2022 Catalyst speeds rate without shifting K";
      const bullets = this.add.text(
        0,
        40,
        `\u2022 Spike Reactants, Squeeze Pressure & Shift Temp to tilt the Seesaw RIGHT
\u2022 Engage Turbo Catalyst for 2.8\xD7 reaction speed with zero ratio shift
\u2022 ${controlHint}`,
        {
          fontFamily: "Chakra Petch, sans-serif",
          fontSize: "14px",
          color: "#cbd5e1",
          align: "center",
          lineSpacing: 6
        }
      ).setOrigin(0.5);
      const btnBg = this.add.rectangle(0, 134, 270, 56, 1096065, 1).setStrokeStyle(2, 11006928, 1);
      const btnText = this.add.text(0, 134, "START REACTOR", {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "22px",
        fontStyle: "bold",
        color: "#04120e"
      }).setOrigin(0.5);
      this.titleStartZone = this.add.zone(0, 134, 300, 68).setInteractive({ useHandCursor: true });
      this.titleStartZone.on("pointerover", () => btnBg.setFillStyle(3462041));
      this.titleStartZone.on("pointerout", () => btnBg.setFillStyle(1096065));
      this.titleStartZone.on("pointerdown", () => {
        this.startFromTitle();
      });
      this.titleContainer.add([
        backdrop,
        frame,
        portraitBg,
        portrait,
        eyebrow,
        title,
        sub,
        bullets,
        btnBg,
        btnText,
        this.titleStartZone
      ]);
    }
    buildModalOverlay() {
      this.modalContainer = this.add.container(0, 0).setDepth(35).setVisible(false);
      const backdrop = this.add.rectangle(0, 0, 2200, 1400, 264978, 0.78);
      const frame = this.add.rectangle(0, 0, 520, 270, 793385, 0.97).setStrokeStyle(2.5, 3462041, 0.95);
      this.modalTitleTxt = this.add.text(0, -78, "PHASE COMPLETE", {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "30px",
        fontStyle: "bold",
        color: "#34d399"
      }).setOrigin(0.5);
      this.modalBodyTxt = this.add.text(0, -10, "", {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "16px",
        color: "#e2e8f0",
        align: "center",
        lineSpacing: 8
      }).setOrigin(0.5);
      const btnBg = this.add.rectangle(0, 82, 240, 52, 1096065, 1).setStrokeStyle(2, 11006928, 1);
      this.modalBtnTxt = this.add.text(0, 82, "NEXT PHASE \u2192", {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "20px",
        fontStyle: "bold",
        color: "#04120e"
      }).setOrigin(0.5);
      this.modalBtnZone = this.add.zone(0, 82, 260, 62).setInteractive({ useHandCursor: true });
      this.modalBtnZone.on("pointerover", () => btnBg.setFillStyle(3462041));
      this.modalBtnZone.on("pointerout", () => btnBg.setFillStyle(1096065));
      this.modalBtnZone.on("pointerdown", () => {
        this.sfx.unlockAndStartBgm();
        this.sfx.play("sfx_click", 0.55);
        this.modalContainer.setVisible(false);
        if (this.sim.screen === "phase_clear") {
          this.clearAllLeakVisuals();
          this.sim.startNextPhase();
          this.syncMolecules(true);
        } else {
          this.clearAllLeakVisuals();
          this.sim.startNewGame();
          this.syncMolecules(true);
        }
      });
      this.modalContainer.add([
        backdrop,
        frame,
        this.modalTitleTxt,
        this.modalBodyTxt,
        btnBg,
        this.modalBtnTxt,
        this.modalBtnZone
      ]);
    }
    showModal(title, body, btnLabel) {
      this.modalTitleTxt.setText(title);
      this.modalTitleTxt.setColor(this.sim.screen === "gameover" ? "#f87171" : "#34d399");
      this.modalBodyTxt.setText(body);
      this.modalBtnTxt.setText(btnLabel);
      this.modalContainer.setVisible(true);
    }
    startFromTitle() {
      if (this.sim.screen !== "title") return;
      this.sfx.unlockAndStartBgm();
      this.sfx.play("sfx_click", 0.6);
      this.titleContainer.setVisible(false);
      this.clearAllLeakVisuals();
      this.sim.startNewGame();
      this.syncMolecules(true);
    }
    bindInputs() {
      this.input.on("pointerdown", () => {
        this.sfx.unlockAndStartBgm();
      });
      this.valveR1Zone.on("pointerdown", () => {
        if (this.sim.screen !== "playing") return;
        this.sim.spikeReactant(1);
        this.sfx.play("sfx_valve_hiss", 0.55);
        this.spinSprite(this.valveR1Sprite, 120);
        this.spawnPopup(this.valveR1Sprite.x, this.valveR1Sprite.y - 34, `+${this.sim.phase.reactant1.formula}`, this.sim.phase.reactant1.hex);
      });
      this.valveR2Zone.on("pointerdown", () => {
        if (this.sim.screen !== "playing") return;
        this.sim.spikeReactant(2);
        this.sfx.play("sfx_valve_hiss", 0.55);
        this.spinSprite(this.valveR2Sprite, 120);
        this.spawnPopup(this.valveR2Sprite.x, this.valveR2Sprite.y - 34, `+${this.sim.phase.reactant2.formula}`, this.sim.phase.reactant2.hex);
      });
      this.valveProdZone.on("pointerdown", () => {
        if (this.sim.screen !== "playing") return;
        this.sim.extractProduct();
        this.sfx.play("sfx_valve_hiss", 0.55);
        this.spinSprite(this.valveProdSprite, -135);
        this.spawnPopup(this.valveProdSprite.x, this.valveProdSprite.y - 34, `HARVEST ${this.sim.phase.product.formula}`, "#34d399");
      });
      this.catalystZone.on("pointerdown", () => {
        if (this.sim.screen !== "playing") return;
        this.sim.toggleCatalyst();
        this.sfx.play("sfx_catalyst", 0.6);
        this.tweens.add({
          targets: this.catalystSprite,
          scaleX: this.catalystSprite.scaleX * 1.14,
          scaleY: this.catalystSprite.scaleY * 1.14,
          duration: 110,
          yoyo: true
        });
      });
      this.pressMinusZone.on("pointerdown", () => {
        if (this.sim.screen !== "playing") return;
        this.sim.setPressure(this.sim.pressureAtm - 0.5);
        this.sfx.play("sfx_piston_clunk", 0.52);
      });
      this.pressPlusZone.on("pointerdown", () => {
        if (this.sim.screen !== "playing") return;
        this.sim.setPressure(this.sim.pressureAtm + 0.5);
        this.sfx.play("sfx_piston_clunk", 0.52);
      });
      this.pistonDragZone.on("pointerdown", () => {
        if (this.sim.screen !== "playing") return;
        this.draggingPiston = true;
        this.sfx.play("sfx_piston_clunk", 0.35);
      });
      this.tempCoolZone.on("pointerdown", () => {
        if (this.sim.screen !== "playing") return;
        this.sim.setTemperature(this.sim.tempC - 65);
        this.sfx.play("sfx_thermal", 0.5);
      });
      this.tempHeatZone.on("pointerdown", () => {
        if (this.sim.screen !== "playing") return;
        this.sim.setTemperature(this.sim.tempC + 65);
        this.sfx.play("sfx_thermal", 0.5);
      });
      this.tempTrackZone.on("pointerdown", (pointer) => {
        if (this.sim.screen !== "playing") return;
        this.draggingTemp = true;
        this.applyTempFromPointer(pointer.x);
        this.sfx.play("sfx_thermal", 0.4);
      });
      this.input.on("pointermove", (pointer) => {
        if (!pointer.isDown) {
          this.draggingPiston = false;
          this.draggingTemp = false;
          return;
        }
        if (this.draggingPiston && this.sim.screen === "playing") {
          const minY = this.layout.chamberY + this.layout.chamberH * 0.16;
          const maxY = this.layout.chamberY + this.layout.chamberH * 0.56;
          const t = import_phaser2.default.Math.Clamp((pointer.y - minY) / Math.max(1, maxY - minY), 0, 1);
          this.sim.setPressure(0.5 + t * 3.5);
        } else if (this.draggingTemp && this.sim.screen === "playing") {
          this.applyTempFromPointer(pointer.x);
        }
      });
      this.input.on("pointerup", () => {
        this.draggingPiston = false;
        this.draggingTemp = false;
      });
      this.muteBtnZone.on("pointerdown", () => {
        const muted = this.sfx.toggleMute();
        this.muteBtnText.setText(muted ? "SFX OFF" : "SFX ON");
        this.muteBtnText.setColor(muted ? "#f87171" : "#67e8f9");
      });
      this.input.keyboard?.on("keydown", (event) => {
        if (this.sim.screen === "title" && (event.code === "Space" || event.code === "Enter")) {
          this.startFromTitle();
          return;
        }
        if (this.sim.screen !== "playing") return;
        switch (event.code) {
          case "Digit1":
            this.sim.spikeReactant(1);
            this.sfx.play("sfx_valve_hiss", 0.5);
            this.spinSprite(this.valveR1Sprite, 120);
            break;
          case "Digit2":
            this.sim.spikeReactant(2);
            this.sfx.play("sfx_valve_hiss", 0.5);
            this.spinSprite(this.valveR2Sprite, 120);
            break;
          case "Digit3":
            this.sim.extractProduct();
            this.sfx.play("sfx_valve_hiss", 0.5);
            this.spinSprite(this.valveProdSprite, -135);
            break;
          case "ArrowUp":
          case "KeyW":
            this.sim.setPressure(this.sim.pressureAtm + 0.45);
            this.sfx.play("sfx_piston_clunk", 0.48);
            break;
          case "ArrowDown":
          case "KeyS":
            this.sim.setPressure(this.sim.pressureAtm - 0.45);
            this.sfx.play("sfx_piston_clunk", 0.48);
            break;
          case "KeyQ":
          case "ArrowLeft":
            this.sim.setTemperature(this.sim.tempC - 55);
            this.sfx.play("sfx_thermal", 0.45);
            break;
          case "KeyE":
          case "ArrowRight":
            this.sim.setTemperature(this.sim.tempC + 55);
            this.sfx.play("sfx_thermal", 0.45);
            break;
          case "KeyC":
            this.sim.toggleCatalyst();
            this.sfx.play("sfx_catalyst", 0.58);
            break;
          case "Space":
            this.sim.sealFirstActiveLeak();
            break;
        }
      });
    }
    applyTempFromPointer(px) {
      const t = import_phaser2.default.Math.Clamp(
        (px - this.layout.tempTrackX) / Math.max(1, this.layout.tempTrackW),
        0,
        1
      );
      this.sim.setTemperature(150 + t * 550);
    }
    spinSprite(sprite, deltaDeg) {
      this.tweens.add({
        targets: sprite,
        angle: sprite.angle + deltaDeg,
        duration: 240,
        ease: "Cubic.easeOut"
      });
    }
    layoutScene(w, h) {
      const compact = h < 480 || w < 860;
      const padX = Math.max(12, Math.round(w * 0.016));
      const padY = Math.max(8, Math.round(h * 0.015));
      const topHudH = compact ? Math.max(58, Math.round(h * 0.16)) : Math.max(76, Math.round(h * 0.13));
      const bottomBarH = compact ? Math.max(50, Math.round(h * 0.145)) : Math.max(62, Math.round(h * 0.11));
      const leftColW = Math.max(132, Math.min(220, Math.round(w * 0.19)));
      const rightColW = Math.max(148, Math.min(238, Math.round(w * 0.21)));
      const leftColX = padX;
      const rightColX = w - padX - rightColW;
      const midLeft = leftColX + leftColW + (compact ? 10 : 18);
      const midRight = rightColX - (compact ? 10 : 18);
      const chamberW = Math.max(220, midRight - midLeft);
      const chamberX = midLeft;
      const usableMidH = Math.max(180, h - topHudH - bottomBarH - padY * 2 - 12);
      const seesawH = compact ? Math.round(usableMidH * 0.29) : Math.round(usableMidH * 0.27);
      const chamberH = Math.max(115, usableMidH - seesawH - (compact ? 16 : 24));
      const chamberY = topHudH + padY + (compact ? 6 : 10);
      const topPipeY = chamberY + 14;
      const bottomPipeY = chamberY + chamberH - 14;
      const seesawCenterX = chamberX + chamberW / 2;
      const seesawCenterY = chamberY + chamberH + seesawH * 0.56 + (compact ? 6 : 10);
      const seesawW = Math.min(chamberW * 0.88, 480);
      const tempBtnW = compact ? 66 : 82;
      const tempTrackX = padX + tempBtnW + 14;
      const tempTrackW = Math.max(110, Math.min(260, Math.round(w * 0.23)));
      const tempTrackY = h - padY - bottomBarH * 0.5;
      this.layout = {
        w,
        h,
        compact,
        padX,
        padY,
        topHudH,
        bottomBarH,
        leftColX,
        leftColW,
        rightColX,
        rightColW,
        chamberX,
        chamberY,
        chamberW,
        chamberH,
        topPipeY,
        bottomPipeY,
        seesawCenterX,
        seesawCenterY,
        seesawW,
        tempTrackX,
        tempTrackY,
        tempTrackW
      };
      this.bgImage.setPosition(w / 2, h / 2);
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setScale(bgScale);
      this.flashOverlay.setSize(w, h);
      const portraitSafeOffset = compact && h < 450 ? 48 : 0;
      const portSize = compact ? 44 : 58;
      const portX = padX + portraitSafeOffset + portSize / 2 + 4;
      const portY = padY + topHudH * 0.5;
      this.strategistPortrait.setPosition(portX, portY).setScale(portSize / 256);
      this.hudPhaseText.setPosition(portX + portSize / 2 + 10, padY + (compact ? 8 : 12)).setFontSize(compact ? "12px" : "14px");
      const centerX = chamberX + chamberW / 2;
      this.hudEqText.setPosition(centerX, padY + (compact ? 4 : 8)).setFontSize(compact ? "15px" : "20px");
      this.hudEnthalpyText.setPosition(centerX, padY + (compact ? 23 : 33)).setFontSize(compact ? "10px" : "12px");
      const muteW = compact ? 54 : 62;
      const muteX = w - padX - muteW / 2;
      const muteY = padY + topHudH * 0.5;
      this.muteBtnText.setPosition(muteX, muteY).setFontSize(compact ? "11px" : "12px");
      this.muteBtnZone.setPosition(muteX, muteY).setSize(muteW, Math.max(36, topHudH * 0.65));
      const statsRightX = w - padX - muteW - 12;
      this.hudScoreText.setPosition(statsRightX, padY + (compact ? 4 : 8)).setFontSize(compact ? "13px" : "16px");
      this.hudBonusText.setPosition(statsRightX, padY + (compact ? 20 : 28)).setFontSize(compact ? "10px" : "12px");
      this.hudTimerText.setPosition(statsRightX - (compact ? 92 : 124), padY + (compact ? 4 : 8)).setFontSize(compact ? "13px" : "16px");
      this.hudContainText.setPosition(statsRightX - (compact ? 92 : 124), padY + (compact ? 20 : 28)).setFontSize(compact ? "10px" : "12px");
      const leftCx = leftColX + leftColW / 2;
      const colTop = chamberY;
      const colBot = chamberY + chamberH + seesawH * 0.85;
      const colSpan = colBot - colTop;
      const valveScale = compact ? 0.2 : 0.31;
      this.leftHeaderTxt.setPosition(leftCx, colTop + 4).setFontSize(compact ? "11px" : "13px");
      const v1Y = colTop + colSpan * (compact ? 0.29 : 0.31);
      this.valveR1Sprite.setPosition(leftCx, v1Y).setScale(valveScale);
      this.valveR1Zone.setPosition(leftCx, v1Y).setSize(Math.max(64, leftColW * 0.85), Math.max(60, colSpan * 0.36));
      this.valveR1Label.setPosition(leftCx, v1Y + (compact ? 25 : 42)).setFontSize(compact ? "11px" : "14px");
      this.valveR1Count.setPosition(leftCx, v1Y + (compact ? 38 : 59)).setFontSize(compact ? "10px" : "12px");
      const v2Y = colTop + colSpan * (compact ? 0.72 : 0.74);
      this.valveR2Sprite.setPosition(leftCx, v2Y).setScale(valveScale);
      this.valveR2Zone.setPosition(leftCx, v2Y).setSize(Math.max(64, leftColW * 0.85), Math.max(60, colSpan * 0.36));
      this.valveR2Label.setPosition(leftCx, v2Y + (compact ? 25 : 42)).setFontSize(compact ? "11px" : "14px");
      this.valveR2Count.setPosition(leftCx, v2Y + (compact ? 38 : 59)).setFontSize(compact ? "10px" : "12px");
      const rightCx = rightColX + rightColW / 2;
      this.rightHeaderTxt.setPosition(rightCx, colTop + 4).setFontSize(compact ? "11px" : "13px");
      const pressY = colTop + colSpan * (compact ? 0.16 : 0.18);
      const pBtnOff = Math.min(54, rightColW * 0.32);
      this.pressValueTxt.setPosition(rightCx, pressY).setFontSize(compact ? "13px" : "15px");
      this.pressMinusTxt.setPosition(rightCx - pBtnOff, pressY).setFontSize(compact ? "20px" : "24px");
      this.pressPlusTxt.setPosition(rightCx + pBtnOff, pressY).setFontSize(compact ? "20px" : "24px");
      this.pressMinusZone.setPosition(rightCx - pBtnOff, pressY).setSize(44, 44);
      this.pressPlusZone.setPosition(rightCx + pBtnOff, pressY).setSize(44, 44);
      const vProdY = colTop + colSpan * (compact ? 0.41 : 0.48);
      this.valveProdSprite.setPosition(rightCx, vProdY).setScale(compact ? 0.175 : valveScale * 0.92);
      this.valveProdZone.setPosition(rightCx, vProdY).setSize(Math.max(64, rightColW * 0.85), Math.max(52, colSpan * 0.27));
      this.valveProdLabel.setPosition(rightCx, vProdY + (compact ? 21 : 39)).setFontSize(compact ? "10px" : "13px");
      this.valveProdCount.setPosition(rightCx, vProdY + (compact ? 33 : 55)).setFontSize(compact ? "10px" : "12px");
      const catY = colTop + colSpan * (compact ? 0.77 : 0.81);
      const catScale = compact ? 0.185 : 0.31;
      this.catalystAura.setPosition(rightCx, catY).setRadius(compact ? 24 : 40);
      this.catalystSprite.setPosition(rightCx, catY).setScale(catScale);
      this.catalystZone.setPosition(rightCx, catY).setSize(Math.max(72, rightColW * 0.88), Math.max(58, colSpan * 0.3));
      this.catalystTitleTxt.setPosition(rightCx, catY + (compact ? 23 : 39)).setFontSize(compact ? "10px" : "13px");
      this.catalystSubTxt.setPosition(rightCx, catY + (compact ? 35 : 55)).setFontSize(compact ? "9px" : "10px");
      this.chamberYieldTxt.setPosition(chamberX + chamberW - 14, chamberY + (compact ? 25 : 28)).setFontSize(compact ? "14px" : "17px");
      this.chamberTargetTxt.setPosition(chamberX + chamberW - 14, chamberY + (compact ? 41 : 49)).setFontSize(compact ? "10px" : "11px");
      const coolX = padX + tempBtnW / 2;
      const heatX = tempTrackX + tempTrackW + 14 + tempBtnW / 2;
      this.tempCoolTxt.setPosition(coolX, tempTrackY).setFontSize(compact ? "12px" : "14px");
      this.tempCoolZone.setPosition(coolX, tempTrackY).setSize(tempBtnW, Math.max(40, bottomBarH * 0.72));
      this.tempHeatTxt.setPosition(heatX, tempTrackY).setFontSize(compact ? "12px" : "14px");
      this.tempHeatZone.setPosition(heatX, tempTrackY).setSize(tempBtnW, Math.max(40, bottomBarH * 0.72));
      this.tempTrackZone.setPosition(tempTrackX + tempTrackW / 2, tempTrackY).setSize(tempTrackW + 12, 44);
      const tempReadoutX = heatX + tempBtnW / 2 + (compact ? 32 : 42);
      this.tempValTxt.setPosition(tempReadoutX, tempTrackY).setFontSize(compact ? "12px" : "14px");
      const commsX = tempReadoutX + (compact ? 34 : 44);
      const commsMaxW = Math.max(120, w - padX - commsX - 10);
      this.commsTxt.setPosition(commsX, tempTrackY).setFontSize(compact ? "12px" : "14px").setWordWrapWidth(commsMaxW, true);
      const overlayScale = Math.min(1, (w - 32) / 640, (h - 24) / 420);
      this.titleContainer.setPosition(w / 2, h / 2).setScale(overlayScale);
      this.modalContainer.setPosition(w / 2, h / 2).setScale(Math.min(1, (w - 32) / 560, (h - 24) / 310));
      for (const leak of this.sim.leaks) {
        const vis = this.leakVisuals.get(leak.id);
        if (vis) {
          const lx = chamberX + chamberW * leak.normX;
          const ly = leak.pipe === "top" ? topPipeY : bottomPipeY;
          vis.container.setPosition(lx, ly);
        }
      }
    }
    getPistonBottomY() {
      const t = import_phaser2.default.Math.Clamp((this.sim.pressureAtm - 0.5) / 3.5, 0, 1);
      return this.layout.chamberY + this.layout.chamberH * (0.22 + t * 0.36);
    }
    syncMolecules(resetPositions) {
      const totalConc = Math.max(0.1, this.sim.r1Conc + this.sim.r2Conc + this.sim.prodConc);
      const targetTotal = this.layout.compact ? 30 : 42;
      const targetR1 = Math.max(2, Math.round(this.sim.r1Conc / totalConc * targetTotal));
      const targetR2 = Math.max(2, Math.round(this.sim.r2Conc / totalConc * targetTotal));
      const targetProd = Math.max(2, targetTotal - targetR1 - targetR2);
      const pistonY = this.getPistonBottomY();
      const minX = this.layout.chamberX + 18;
      const maxX = this.layout.chamberX + this.layout.chamberW - 18;
      const minY = pistonY + 14;
      const maxY = this.layout.chamberY + this.layout.chamberH - 18;
      if (resetPositions || this.molecules.length === 0) {
        this.molecules = [];
        const spawn = (kind, count) => {
          for (let i = 0; i < count; i++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 45 + Math.random() * 55;
            this.molecules.push({
              kind,
              x: import_phaser2.default.Math.FloatBetween(minX, maxX),
              y: import_phaser2.default.Math.FloatBetween(minY, Math.max(minY + 10, maxY)),
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              angle: Math.random() * Math.PI * 2,
              vAngle: import_phaser2.default.Math.FloatBetween(-2.2, 2.2),
              flash: 0
            });
          }
        };
        spawn("r1", targetR1);
        spawn("r2", targetR2);
        spawn("prod", targetProd);
        return;
      }
      const countKind = (k) => this.molecules.filter((m) => m.kind === k).length;
      const convertOne = (from, to) => {
        const m = this.molecules.find((item) => item.kind === from);
        if (m) {
          m.kind = to;
          m.flash = 1;
        }
      };
      const curProd = countKind("prod");
      if (curProd < targetProd) {
        const donor = countKind("r1") >= countKind("r2") ? "r1" : "r2";
        convertOne(donor, "prod");
      } else if (curProd > targetProd) {
        const dest = countKind("r1") <= countKind("r2") ? "r1" : "r2";
        convertOne("prod", dest);
      }
    }
    createLeakVisual(leak) {
      const lx = this.layout.chamberX + this.layout.chamberW * leak.normX;
      const ly = leak.pipe === "top" ? this.layout.topPipeY : this.layout.bottomPipeY;
      const container = this.add.container(lx, ly).setDepth(16);
      const ring = this.add.circle(0, 0, 28, 15680580, 0.22).setStrokeStyle(3, 16281969, 0.95);
      const wheel = this.add.image(0, 0, "valve_wheel").setScale(0.18).setTint(16557477);
      const badge = this.add.text(0, -34, "TAP TO SEAL!", {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#fef2f2",
        backgroundColor: "#b91c1c",
        padding: { x: 6, y: 2 }
      }).setOrigin(0.5);
      const hitZone = this.add.zone(0, 0, 74, 74).setInteractive({ useHandCursor: true });
      hitZone.on("pointerdown", () => {
        this.sim.sealLeak(leak.id);
      });
      container.add([ring, wheel, badge, hitZone]);
      this.leakVisuals.set(leak.id, { leakId: leak.id, container, ring, wheel, badge, hitZone });
    }
    removeLeakVisual(leakId) {
      const vis = this.leakVisuals.get(leakId);
      if (!vis) return;
      vis.container.destroy();
      this.leakVisuals.delete(leakId);
    }
    clearAllLeakVisuals() {
      for (const vis of this.leakVisuals.values()) {
        vis.container.destroy();
      }
      this.leakVisuals.clear();
    }
    triggerGreenFlash(bonusPts, count) {
      this.greenFlashAlpha = 0.34;
      this.sfx.play("sfx_success", 0.42);
      this.spawnChamberBurst(3462041, 18);
      const popupY = Math.min(
        this.layout.chamberY + this.layout.chamberH - 36,
        this.getPistonBottomY() + 34
      );
      this.spawnPopup(
        this.layout.chamberX + this.layout.chamberW / 2,
        popupY,
        `EQUILIBRIUM YIELD +${bonusPts} (\xD7${count})`,
        "#6ee7b7"
      );
      if (navigator.vibrate) navigator.vibrate(12);
    }
    spawnChamberBurst(color, count) {
      const cx = this.layout.chamberX + this.layout.chamberW / 2;
      const cy = this.layout.chamberY + this.layout.chamberH * 0.6;
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 45 + Math.random() * 130;
        this.sparks.push({
          x: cx + import_phaser2.default.Math.FloatBetween(-this.layout.chamberW * 0.3, this.layout.chamberW * 0.3),
          y: cy + import_phaser2.default.Math.FloatBetween(-25, 25),
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.35,
          color,
          radius: 2.5 + Math.random() * 3.5
        });
      }
    }
    spawnPopup(x, y, label, color) {
      const txt = this.add.text(x, y, label, {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: this.layout.compact ? "13px" : "16px",
        fontStyle: "bold",
        color,
        stroke: "#041019",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(22);
      this.popups.push({ text: txt, vy: -42, life: 0, maxLife: 1.05 });
    }
    update(_time, deltaMs) {
      if (this.paused) return;
      const dt = Math.min(0.05, deltaMs / 1e3);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.sim.step(dt);
      this.syncMolecules(false);
      const avgRate = Math.max(0.25, (this.sim.rateFwd + this.sim.rateRev) * 0.5);
      this.pipeFlowPhase += dt * (1.2 + Math.min(4.5, avgRate * 0.65));
      const pistonY = this.getPistonBottomY();
      const minX = this.layout.chamberX + 16;
      const maxX = this.layout.chamberX + this.layout.chamberW - 16;
      const minY = pistonY + 12;
      const maxY = this.layout.chamberY + this.layout.chamberH - 16;
      const thermalMult = 0.55 + (this.sim.tempC - 150) / 550 * 1.65;
      const catSpeedMult = this.sim.catalystActive ? 1.45 : 1;
      for (const m of this.molecules) {
        m.x += m.vx * thermalMult * catSpeedMult * dt;
        m.y += m.vy * thermalMult * catSpeedMult * dt;
        m.angle += m.vAngle * dt;
        if (m.flash > 0) m.flash = Math.max(0, m.flash - dt * 2.5);
        if (m.x < minX) {
          m.x = minX;
          m.vx = Math.abs(m.vx);
        } else if (m.x > maxX) {
          m.x = maxX;
          m.vx = -Math.abs(m.vx);
        }
        if (m.y < minY) {
          m.y = minY;
          m.vy = Math.abs(m.vy);
        } else if (m.y > maxY) {
          m.y = maxY;
          m.vy = -Math.abs(m.vy);
        }
      }
      for (const leak of this.sim.leaks) {
        const vis = this.leakVisuals.get(leak.id);
        if (vis) {
          vis.wheel.angle += dt * 160;
          const pulse = 1 + Math.sin(this.time.now * 0.015) * 0.22;
          vis.ring.setScale(pulse);
        }
        if (Math.random() < 0.45) {
          const lx = this.layout.chamberX + this.layout.chamberW * leak.normX;
          const ly = leak.pipe === "top" ? this.layout.topPipeY : this.layout.bottomPipeY;
          this.sparks.push({
            x: lx,
            y: ly,
            vx: import_phaser2.default.Math.FloatBetween(-35, 35),
            vy: leak.pipe === "top" ? import_phaser2.default.Math.FloatBetween(-95, -35) : import_phaser2.default.Math.FloatBetween(35, 95),
            life: 0,
            maxLife: 0.45,
            color: 16281969,
            radius: 3.5
          });
        }
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life += dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.life >= s.maxLife) {
          this.sparks.splice(i, 1);
        }
      }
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
      if (this.greenFlashAlpha > 0) {
        this.greenFlashAlpha = Math.max(0, this.greenFlashAlpha - dt * 0.9);
      }
      this.flashOverlay.setAlpha(this.greenFlashAlpha);
      const pistonScale = Math.min((this.layout.chamberW - 22) / 360, this.layout.compact ? 0.55 : 0.78);
      this.pistonSprite.setPosition(this.layout.chamberX + this.layout.chamberW / 2, pistonY + 4).setScale(pistonScale);
      this.pistonDragZone.setPosition(this.layout.chamberX + this.layout.chamberW / 2, pistonY + 14).setSize(this.layout.chamberW - 18, 56);
      if (this.sim.catalystActive) {
        const a = 0.25 + Math.sin(this.time.now * 9e-3) * 0.14;
        this.catalystAura.setFillStyle(1096065, a).setStrokeStyle(2, 16498468, 0.9);
        this.catalystSprite.setTint(13761253);
      } else {
        this.catalystAura.setFillStyle(988970, 0).setStrokeStyle(0, 0, 0);
        this.catalystSprite.clearTint();
      }
      this.renderSchematic();
      this.updateHudTexts();
    }
    renderSchematic() {
      const L = this.layout;
      const p = this.sim.phase;
      const sg = this.schematicGfx;
      sg.clear();
      const hg = this.topHudGfx;
      hg.clear();
      hg.fillStyle(463647, 0.97);
      hg.fillRoundedRect(L.padX, L.padY, L.w - L.padX * 2, L.topHudH, 10);
      hg.lineStyle(1.5, 2282478, 0.55);
      hg.strokeRoundedRect(L.padX, L.padY, L.w - L.padX * 2, L.topHudH, 10);
      hg.lineStyle(2, 3718648, 0.85);
      hg.strokeCircle(this.strategistPortrait.x, this.strategistPortrait.y, L.compact ? 23 : 30);
      const barW = Math.min(340, L.chamberW * 0.85);
      const barH = L.compact ? 8 : 10;
      const barX = L.chamberX + L.chamberW / 2 - barW / 2;
      const barY = L.padY + L.topHudH - barH - (L.compact ? 7 : 10);
      hg.fillStyle(992568, 1);
      hg.fillRoundedRect(barX, barY, barW, barH, 4);
      const fillW = Math.max(0, this.sim.batchProgressPct / 100 * barW);
      if (fillW > 1) {
        hg.fillStyle(this.sim.isOptimalYield ? 3462041 : 3718648, 1);
        hg.fillRoundedRect(barX, barY, fillW, barH, 4);
      }
      hg.lineStyle(1, 6809849, 0.45);
      hg.strokeRoundedRect(barX, barY, barW, barH, 4);
      hg.fillStyle(860467, 0.95);
      hg.fillRoundedRect(
        this.muteBtnZone.x - this.muteBtnZone.width / 2,
        this.muteBtnZone.y - this.muteBtnZone.height / 2,
        this.muteBtnZone.width,
        this.muteBtnZone.height,
        6
      );
      hg.lineStyle(1.5, this.sfx.isMuted() ? 16281969 : 3718648, 0.7);
      hg.strokeRoundedRect(
        this.muteBtnZone.x - this.muteBtnZone.width / 2,
        this.muteBtnZone.y - this.muteBtnZone.height / 2,
        this.muteBtnZone.width,
        this.muteBtnZone.height,
        6
      );
      const colH = L.h - L.topHudH - L.bottomBarH - L.padY * 2 - 14;
      sg.fillStyle(529699, 0.82);
      sg.fillRoundedRect(L.leftColX, L.chamberY, L.leftColW, colH, 10);
      sg.lineStyle(1.5, 3718648, 0.35);
      sg.strokeRoundedRect(L.leftColX, L.chamberY, L.leftColW, colH, 10);
      sg.fillStyle(529699, 0.82);
      sg.fillRoundedRect(L.rightColX, L.chamberY, L.rightColW, colH, 10);
      sg.lineStyle(1.5, 3462041, 0.35);
      sg.strokeRoundedRect(L.rightColX, L.chamberY, L.rightColW, colH, 10);
      for (const zone of [this.pressMinusZone, this.pressPlusZone]) {
        sg.fillStyle(1059134, 0.95);
        sg.fillRoundedRect(zone.x - 18, zone.y - 17, 36, 34, 6);
        sg.lineStyle(1.5, 3718648, 0.65);
        sg.strokeRoundedRect(zone.x - 18, zone.y - 17, 36, 34, 6);
      }
      const normT = import_phaser2.default.Math.Clamp((this.sim.tempC - 150) / 550, 0, 1);
      const chamberTint = normT > 0.55 ? 2495760 : normT < 0.35 ? 597808 : 728106;
      sg.fillStyle(chamberTint, 0.88);
      sg.fillRoundedRect(L.chamberX, L.chamberY, L.chamberW, L.chamberH, 12);
      const pistonY = this.getPistonBottomY();
      sg.fillStyle(this.sim.isOptimalYield ? 413243 : 795704, 0.38);
      sg.fillRect(
        L.chamberX + 4,
        pistonY,
        L.chamberW - 8,
        Math.max(0, L.chamberY + L.chamberH - pistonY - 4)
      );
      const rimColor = this.sim.leaks.length > 0 ? 15680580 : this.sim.isOptimalYield ? 3462041 : 2282478;
      sg.lineStyle(this.sim.isOptimalYield ? 3 : 2, rimColor, 0.9);
      sg.strokeRoundedRect(L.chamberX, L.chamberY, L.chamberW, L.chamberH, 12);
      const botY = L.h - L.padY - L.bottomBarH;
      sg.fillStyle(463647, 0.9);
      sg.fillRoundedRect(L.padX, botY, L.w - L.padX * 2, L.bottomBarH, 10);
      sg.lineStyle(1.5, 2282478, 0.4);
      sg.strokeRoundedRect(L.padX, botY, L.w - L.padX * 2, L.bottomBarH, 10);
      sg.fillStyle(797764, 0.95);
      sg.fillRoundedRect(
        this.tempCoolZone.x - this.tempCoolZone.width / 2,
        this.tempCoolZone.y - 18,
        this.tempCoolZone.width,
        36,
        7
      );
      sg.lineStyle(1.5, 3718648, 0.8);
      sg.strokeRoundedRect(
        this.tempCoolZone.x - this.tempCoolZone.width / 2,
        this.tempCoolZone.y - 18,
        this.tempCoolZone.width,
        36,
        7
      );
      sg.fillStyle(3808269, 0.95);
      sg.fillRoundedRect(
        this.tempHeatZone.x - this.tempHeatZone.width / 2,
        this.tempHeatZone.y - 18,
        this.tempHeatZone.width,
        36,
        7
      );
      sg.lineStyle(1.5, 16486972, 0.8);
      sg.strokeRoundedRect(
        this.tempHeatZone.x - this.tempHeatZone.width / 2,
        this.tempHeatZone.y - 18,
        this.tempHeatZone.width,
        36,
        7
      );
      sg.fillStyle(1254968, 1);
      sg.fillRoundedRect(L.tempTrackX, L.tempTrackY - 6, L.tempTrackW, 12, 6);
      const knobX = L.tempTrackX + normT * L.tempTrackW;
      sg.fillStyle(normT < 0.45 ? 3718648 : normT > 0.65 ? 16486972 : 16498468, 1);
      sg.fillRoundedRect(L.tempTrackX, L.tempTrackY - 6, Math.max(8, knobX - L.tempTrackX), 12, 6);
      sg.fillStyle(16317180, 1);
      sg.fillCircle(knobX, L.tempTrackY, 10);
      sg.lineStyle(2, 988970, 1);
      sg.strokeCircle(knobX, L.tempTrackY, 10);
      const pg = this.pipeGfx;
      pg.clear();
      const pipeLeft = L.leftColX + L.leftColW - 4;
      const pipeRight = L.rightColX + 4;
      const pipeSpan = pipeRight - pipeLeft;
      pg.fillStyle(992566, 0.95);
      pg.fillRect(pipeLeft, L.topPipeY - 7, pipeSpan, 14);
      pg.lineStyle(1.5, 3718648, 0.75);
      pg.strokeRect(pipeLeft, L.topPipeY - 7, pipeSpan, 14);
      pg.fillStyle(1841944, 0.95);
      pg.fillRect(pipeLeft, L.bottomPipeY - 7, pipeSpan, 14);
      pg.lineStyle(1.5, 16498468, 0.7);
      pg.strokeRect(pipeLeft, L.bottomPipeY - 7, pipeSpan, 14);
      const segCount = 12;
      const fwdAlpha = import_phaser2.default.Math.Clamp(0.35 + this.sim.rateFwd * 0.25, 0.35, 1);
      const revAlpha = import_phaser2.default.Math.Clamp(0.35 + this.sim.rateRev * 0.25, 0.35, 1);
      for (let i = 0; i < segCount; i++) {
        const fNorm = (i / segCount + this.pipeFlowPhase * 0.14) % 1;
        const fx = pipeLeft + fNorm * pipeSpan;
        pg.fillStyle(this.sim.catalystActive ? 7268279 : 3718648, fwdAlpha);
        pg.fillRoundedRect(fx - 10, L.topPipeY - 3, 20, 6, 3);
        const rNorm = 1 - (i / segCount + this.pipeFlowPhase * 0.12) % 1;
        const rx2 = pipeLeft + rNorm * pipeSpan;
        pg.fillStyle(16498468, revAlpha);
        pg.fillRoundedRect(rx2 - 9, L.bottomPipeY - 3, 18, 6, 3);
      }
      const mg = this.moleculeGfx;
      mg.clear();
      for (const m of this.molecules) {
        const spec = m.kind === "r1" ? p.reactant1 : m.kind === "r2" ? p.reactant2 : p.product;
        const r = L.compact ? spec.radius * 0.8 : spec.radius;
        mg.fillStyle(spec.color, m.flash > 0 ? 0.5 : 0.2);
        mg.fillCircle(m.x, m.y, r * (1.5 + m.flash * 0.7));
        if (spec.atomCount === 2) {
          const dx = Math.cos(m.angle) * (r * 0.55);
          const dy = Math.sin(m.angle) * (r * 0.55);
          mg.fillStyle(spec.color, 0.95);
          mg.fillCircle(m.x - dx, m.y - dy, r * 0.62);
          mg.fillCircle(m.x + dx, m.y + dy, r * 0.62);
          mg.fillStyle(16777215, 0.45);
          mg.fillCircle(m.x - dx - 1.5, m.y - dy - 1.5, r * 0.22);
        } else {
          mg.fillStyle(spec.color, 0.96);
          mg.fillCircle(m.x, m.y, r * 0.72);
          const satCount = Math.min(3, spec.atomCount - 1);
          for (let s = 0; s < satCount; s++) {
            const sa = m.angle + s * Math.PI * 2 / satCount;
            const sx = m.x + Math.cos(sa) * (r * 0.82);
            const sy = m.y + Math.sin(sa) * (r * 0.82);
            mg.fillStyle(14870768, 0.92);
            mg.fillCircle(sx, sy, r * 0.36);
          }
        }
      }
      const eg = this.seesawGfx;
      eg.clear();
      const cx = L.seesawCenterX;
      const cy = L.seesawCenterY;
      const halfW = L.seesawW * 0.5;
      const ang = this.sim.seesawAngle;
      eg.fillStyle(1981010, 0.95);
      eg.fillTriangle(cx, cy + 2, cx - 18, cy + 26, cx + 18, cy + 26);
      eg.lineStyle(1.5, 3718648, 0.85);
      eg.strokeTriangle(cx, cy + 2, cx - 18, cy + 26, cx + 18, cy + 26);
      const lx = cx - Math.cos(ang) * halfW;
      const ly = cy - Math.sin(ang) * halfW;
      const rx = cx + Math.cos(ang) * halfW;
      const ry = cy + Math.sin(ang) * halfW;
      eg.lineStyle(7, 3359061, 1);
      eg.lineBetween(lx, ly, rx, ry);
      eg.lineStyle(2.5, this.sim.isOptimalYield ? 3462041 : 3718648, 0.95);
      eg.lineBetween(lx, ly, rx, ry);
      eg.fillStyle(6809849, 1);
      eg.fillCircle(cx, cy, 6);
      eg.fillStyle(928322, 0.95);
      eg.fillRoundedRect(lx - 44, ly - 16, 88, 22, 5);
      eg.lineStyle(1.5, 3718648, 0.85);
      eg.strokeRoundedRect(lx - 44, ly - 16, 88, 22, 5);
      eg.fillStyle(732966, 0.95);
      eg.fillRoundedRect(rx - 44, ry - 16, 88, 22, 5);
      eg.lineStyle(1.5, 3462041, 0.9);
      eg.strokeRoundedRect(rx - 44, ry - 16, 88, 22, 5);
      this.seesawLeftTrayTxt.setPosition(lx, ly - 5);
      this.seesawRightTrayTxt.setPosition(rx, ry - 5);
      const fwdLen = import_phaser2.default.Math.Clamp(44 + this.sim.rateFwd * 32, 46, halfW * 0.78);
      const fwdThick = import_phaser2.default.Math.Clamp(3 + this.sim.rateFwd * 1.8, 3, 9);
      const fwdY = cy - (L.compact ? 22 : 26);
      eg.lineStyle(fwdThick, 3462041, 0.95);
      eg.lineBetween(cx - fwdLen * 0.5, fwdY, cx + fwdLen * 0.5 - 8, fwdY);
      eg.fillStyle(3462041, 1);
      eg.fillTriangle(
        cx + fwdLen * 0.5 + 4,
        fwdY,
        cx + fwdLen * 0.5 - 10,
        fwdY - 7,
        cx + fwdLen * 0.5 - 10,
        fwdY + 7
      );
      this.seesawFwdTxt.setPosition(cx, fwdY - (L.compact ? 11 : 13));
      const revLen = import_phaser2.default.Math.Clamp(44 + this.sim.rateRev * 32, 46, halfW * 0.78);
      const revThick = import_phaser2.default.Math.Clamp(3 + this.sim.rateRev * 1.8, 3, 9);
      const revY = cy + (L.compact ? 22 : 26);
      eg.lineStyle(revThick, 16498468, 0.95);
      eg.lineBetween(cx + revLen * 0.5, revY, cx - revLen * 0.5 + 8, revY);
      eg.fillStyle(16498468, 1);
      eg.fillTriangle(
        cx - revLen * 0.5 - 4,
        revY,
        cx - revLen * 0.5 + 10,
        revY - 7,
        cx - revLen * 0.5 + 10,
        revY + 7
      );
      this.seesawRevTxt.setPosition(cx, revY + (L.compact ? 11 : 13));
      const fg = this.fxGfx;
      fg.clear();
      for (const s of this.sparks) {
        const a = Math.max(0, 1 - s.life / s.maxLife);
        fg.fillStyle(s.color, a);
        fg.fillCircle(s.x, s.y, s.radius * a);
      }
    }
    updateHudTexts() {
      const p = this.sim.phase;
      const shortTitle = p.title.split(" ")[0].toUpperCase();
      this.hudPhaseText.setText(
        this.layout.compact ? `${p.code}
${shortTitle}` : `${p.code} \u2022 ${p.title.toUpperCase()}`
      );
      this.hudEqText.setText(p.equationDisplay);
      this.hudEnthalpyText.setText(`${p.deltaHText}  \u2022  BATCH ${Math.round(this.sim.batchProgressPct)}%`).setColor(p.enthalpyType === "exothermic" ? "#fbbf24" : "#38bdf8");
      this.hudScoreText.setText(`SCORE ${Math.round(this.sim.score)}`);
      this.hudBonusText.setText(`BONUS \xD7${this.sim.yieldBonusCount}`);
      const secs = Math.ceil(this.sim.timeRemainingSec);
      const mm = Math.floor(secs / 60);
      const ss = secs % 60;
      this.hudTimerText.setText(`${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`).setColor(secs <= 15 ? "#f87171" : "#38bdf8");
      this.hudContainText.setText(`SEAL ${Math.round(this.sim.containmentPct)}%`).setColor(this.sim.containmentPct < 45 ? "#f87171" : "#67e8f9");
      this.valveR1Label.setText(`+${p.reactant1.formula} SPIKE`).setColor(p.reactant1.hex);
      this.valveR1Count.setText(`${this.sim.r1Conc.toFixed(1)} M`);
      this.valveR2Label.setText(`+${p.reactant2.formula} SPIKE`).setColor(p.reactant2.hex);
      this.valveR2Count.setText(`${this.sim.r2Conc.toFixed(1)} M`);
      this.pressValueTxt.setText(`${this.sim.pressureAtm.toFixed(1)} atm`);
      this.valveProdLabel.setText(`HARVEST ${p.product.formula}`);
      this.valveProdCount.setText(`${this.sim.prodConc.toFixed(1)} M`);
      this.catalystTitleTxt.setText(this.sim.catalystActive ? "CATALYST: ON" : "CATALYST: OFF").setColor(this.sim.catalystActive ? "#34d399" : "#cbd5e1");
      this.catalystSubTxt.setColor(this.sim.catalystActive ? "#fbbf24" : "#94a3b8");
      this.chamberYieldTxt.setText(`YIELD ${Math.round(this.sim.yieldPct)}%`).setColor(this.sim.isOptimalYield ? "#34d399" : "#f8fafc");
      this.chamberTargetTxt.setText(`TARGET ${p.targetYieldPct}%`);
      this.seesawFwdTxt.setText(`FWD \u2192 ${this.sim.rateFwd.toFixed(2)}`);
      this.seesawRevTxt.setText(`\u2190 REV ${this.sim.rateRev.toFixed(2)}`);
      this.seesawLeftTrayTxt.setText(`R: ${(this.sim.r1Conc + this.sim.r2Conc).toFixed(1)}M`);
      this.seesawRightTrayTxt.setText(`P: ${this.sim.prodConc.toFixed(1)}M`);
      this.tempValTxt.setText(`${Math.round(this.sim.tempC)}\xB0C`).setColor(this.sim.tempC < 320 ? "#38bdf8" : this.sim.tempC > 500 ? "#fb923c" : "#fde047");
      const commsColor = this.sim.calloutType === "good" ? "#6ee7b7" : this.sim.calloutType === "warn" ? "#fca5a5" : this.sim.calloutType === "catalyst" ? "#fde047" : "#bae6fd";
      this.commsTxt.setText(this.sim.calloutText).setColor(commsColor);
    }
    registerWindowHandle() {
      const handle = {
        get state() {
          return sceneRef.sim.getSnapshot();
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
          this.startFromTitle();
        },
        nextPhase: () => {
          this.modalContainer.setVisible(false);
          this.clearAllLeakVisuals();
          this.sim.startNextPhase();
          this.syncMolecules(true);
        },
        restartGame: () => {
          this.titleContainer.setVisible(false);
          this.modalContainer.setVisible(false);
          this.clearAllLeakVisuals();
          this.sim.startNewGame();
          this.syncMolecules(true);
        },
        spikeReactant: (which) => {
          this.sim.spikeReactant(which);
        },
        extractProduct: () => {
          this.sim.extractProduct();
        },
        setPressure: (atm) => {
          this.sim.setPressure(atm);
        },
        setTemperature: (tempC) => {
          this.sim.setTemperature(tempC);
        },
        toggleCatalyst: () => {
          this.sim.toggleCatalyst();
        },
        sealActiveLeak: () => this.sim.sealFirstActiveLeak()
      };
      const sceneRef = this;
      window.game = handle;
    }
  };

  // src/main.ts
  var config = {
    type: import_phaser3.default.AUTO,
    parent: "game-container",
    width: window.innerWidth || 1280,
    height: window.innerHeight || 720,
    backgroundColor: "#07111a",
    scale: {
      mode: import_phaser3.default.Scale.RESIZE,
      autoCenter: import_phaser3.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR",
      roundPixels: false
    },
    scene: [BootScene, ReactorScene]
  };
  var game = new import_phaser3.default.Game(config);
  window.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
  });
  document.addEventListener(
    "touchmove",
    (e) => {
      if (e.target instanceof HTMLCanvasElement) {
        e.preventDefault();
      }
    },
    { passive: false }
  );
  var main_default = game;
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUcwTUU3MS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9zY2VuZXMvUmVhY3RvclNjZW5lLnRzIiwgIi4uL3NyYy9hdWRpby9zb3VuZE1hbmFnZXIudHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9kYXRhL3BoYXNlcy50cyIsICIuLi9zcmMvc2ltL2NoZW1pc3RyeS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBCb290U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Cb290U2NlbmUnO1xuaW1wb3J0IHsgUmVhY3RvclNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvUmVhY3RvclNjZW5lJztcblxuY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICB3aWR0aDogd2luZG93LmlubmVyV2lkdGggfHwgMTI4MCxcbiAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQgfHwgNzIwLFxuICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDcxMTFhJyxcbiAgc2NhbGU6IHtcbiAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gIH0sXG4gIHJlbmRlcjoge1xuICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgcm91bmRQaXhlbHM6IGZhbHNlLFxuICB9LFxuICBzY2VuZTogW0Jvb3RTY2VuZSwgUmVhY3RvclNjZW5lXSxcbn07XG5cbmNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuLy8gR3JhY2VmdWwgV2ViR0wgY29udGV4dCBsb3NzIGhhbmRsaW5nXG53aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChldmVudCkgPT4ge1xuICBldmVudC5wcmV2ZW50RGVmYXVsdCgpO1xufSk7XG5cbi8vIFByZXZlbnQgdW5oYW5kbGVkIHRvdWNoIGJvdW5jZSBvbiBtb2JpbGVcbmRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoXG4gICd0b3VjaG1vdmUnLFxuICAoZSkgPT4ge1xuICAgIGlmIChlLnRhcmdldCBpbnN0YW5jZW9mIEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgfVxuICB9LFxuICB7IHBhc3NpdmU6IGZhbHNlIH1cbik7XG5cbmV4cG9ydCBkZWZhdWx0IGdhbWU7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuXG5leHBvcnQgY2xhc3MgQm9vdFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdCb290U2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuICAgIGNvbnN0IGN4ID0gd2lkdGggLyAyO1xuICAgIGNvbnN0IGN5ID0gaGVpZ2h0IC8gMjtcblxuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQucmVjdGFuZ2xlKGN4LCBjeSwgd2lkdGgsIGhlaWdodCwgMHgwNzExMWEpO1xuICAgIGNvbnN0IGJhckJnID0gdGhpcy5hZGQucmVjdGFuZ2xlKGN4LCBjeSArIDE2LCAzMjAsIDE0LCAweDExMjQzNikuc2V0U3Ryb2tlU3R5bGUoMiwgMHgyMmQzZWUsIDAuNyk7XG4gICAgY29uc3QgYmFyRmlsbCA9IHRoaXMuYWRkLnJlY3RhbmdsZShjeCAtIDE1NiwgY3kgKyAxNiwgNCwgOCwgMHgzNGQzOTkpLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBjeSAtIDE4LCAnSU5JVElBTElaSU5HIFJFQUNUT1IgU0NIRU1BVElDLi4uJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhIFBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzY3ZThmOScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5sb2FkLm9uKCdwcm9ncmVzcycsICh2YWx1ZTogbnVtYmVyKSA9PiB7XG4gICAgICBiYXJGaWxsLndpZHRoID0gTWF0aC5tYXgoNCwgMzEyICogdmFsdWUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5sb2FkLm9uKCdjb21wbGV0ZScsICgpID0+IHtcbiAgICAgIGJnLmRlc3Ryb3koKTtcbiAgICAgIGJhckJnLmRlc3Ryb3koKTtcbiAgICAgIGJhckZpbGwuZGVzdHJveSgpO1xuICAgICAgbGFiZWwuZGVzdHJveSgpO1xuICAgIH0pO1xuXG4gICAgLy8gUmFzdGVyIGFydCBhc3NldHNcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JlYWN0b3JfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL3JlYWN0b3JfYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdHJhdGVnaXN0X3BvcnRyYWl0JywgJ2Fzc2V0cy9zcHJpdGVzL3N0cmF0ZWdpc3RfcG9ydHJhaXQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd2YWx2ZV93aGVlbCcsICdhc3NldHMvc3ByaXRlcy92YWx2ZV93aGVlbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Bpc3Rvbl9oZWFkJywgJ2Fzc2V0cy9zcHJpdGVzL3Bpc3Rvbl9oZWFkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2F0YWx5c3RfY29yZScsICdhc3NldHMvc3ByaXRlcy9jYXRhbHlzdF9jb3JlLnBuZycpO1xuXG4gICAgLy8gQXVkaW8gYXNzZXRzXG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdiZ21fcmVhY3RvcicsICdhc3NldHMvYXVkaW8vYmdtX3JlYWN0b3IubXAzJyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfdmFsdmVfaGlzcycsICdhc3NldHMvYXVkaW8vc2Z4X3ZhbHZlX2hpc3Mud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfcGlzdG9uX2NsdW5rJywgJ2Fzc2V0cy9hdWRpby9zZnhfcGlzdG9uX2NsdW5rLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3RoZXJtYWwnLCAnYXNzZXRzL2F1ZGlvL3NmeF90aGVybWFsLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2NhdGFseXN0JywgJ2Fzc2V0cy9hdWRpby9zZnhfY2F0YWx5c3Qud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfbGVha19hbGFybScsICdhc3NldHMvYXVkaW8vc2Z4X2xlYWtfYWxhcm0ud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfc2VhbF9sb2NrJywgJ2Fzc2V0cy9hdWRpby9zZnhfc2VhbF9sb2NrLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3N1Y2Nlc3MnLCAnYXNzZXRzL2F1ZGlvL3NmeF9zdWNjZXNzLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2NsaWNrJywgJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2Jyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJ0TWFpbiA9ICgpID0+IHtcbiAgICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1JlYWN0b3JTY2VuZScpO1xuICAgIH07XG5cbiAgICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICAgIHZvaWQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICAgIG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDYwMCkpLFxuICAgICAgXSkudGhlbihzdGFydE1haW4pO1xuICAgIH0gZWxzZSB7XG4gICAgICBzdGFydE1haW4oKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBTb3VuZE1hbmFnZXIgfSBmcm9tICcuLi9hdWRpby9zb3VuZE1hbmFnZXInO1xuaW1wb3J0IHsgUEhBU0VTIH0gZnJvbSAnLi4vZGF0YS9waGFzZXMnO1xuaW1wb3J0IHsgbG9hZEhpZ2hTY29yZSwgc2F2ZUhpZ2hTY29yZSB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7IENoZW1pc3RyeVNpbXVsYXRpb24gfSBmcm9tICcuLi9zaW0vY2hlbWlzdHJ5JztcbmltcG9ydCB0eXBlIHsgR2FtZUhhbmRsZSwgUGlwZUxlYWsgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBNb2xlY3VsZVBhcnRpY2xlIHtcbiAga2luZDogJ3IxJyB8ICdyMicgfCAncHJvZCc7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBhbmdsZTogbnVtYmVyO1xuICB2QW5nbGU6IG51bWJlcjtcbiAgZmxhc2g6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEdhc1NwYXJrIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEZsb2F0aW5nUG9wdXAge1xuICB0ZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBMZWFrVmlzdWFsIHtcbiAgbGVha0lkOiBudW1iZXI7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcmluZzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgd2hlZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgYmFkZ2U6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBoaXRab25lOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbn1cblxuaW50ZXJmYWNlIExheW91dE1ldHJpY3Mge1xuICB3OiBudW1iZXI7XG4gIGg6IG51bWJlcjtcbiAgY29tcGFjdDogYm9vbGVhbjtcbiAgcGFkWDogbnVtYmVyO1xuICBwYWRZOiBudW1iZXI7XG4gIHRvcEh1ZEg6IG51bWJlcjtcbiAgYm90dG9tQmFySDogbnVtYmVyO1xuICBsZWZ0Q29sWDogbnVtYmVyO1xuICBsZWZ0Q29sVzogbnVtYmVyO1xuICByaWdodENvbFg6IG51bWJlcjtcbiAgcmlnaHRDb2xXOiBudW1iZXI7XG4gIGNoYW1iZXJYOiBudW1iZXI7XG4gIGNoYW1iZXJZOiBudW1iZXI7XG4gIGNoYW1iZXJXOiBudW1iZXI7XG4gIGNoYW1iZXJIOiBudW1iZXI7XG4gIHRvcFBpcGVZOiBudW1iZXI7XG4gIGJvdHRvbVBpcGVZOiBudW1iZXI7XG4gIHNlZXNhd0NlbnRlclg6IG51bWJlcjtcbiAgc2Vlc2F3Q2VudGVyWTogbnVtYmVyO1xuICBzZWVzYXdXOiBudW1iZXI7XG4gIHRlbXBUcmFja1g6IG51bWJlcjtcbiAgdGVtcFRyYWNrWTogbnVtYmVyO1xuICB0ZW1wVHJhY2tXOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBSZWFjdG9yU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNpbSE6IENoZW1pc3RyeVNpbXVsYXRpb247XG4gIHByaXZhdGUgc2Z4ITogU291bmRNYW5hZ2VyO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIGlzVG91Y2hEZXZpY2UgPSBmYWxzZTtcblxuICAvLyBCYWNrZ3JvdW5kICYgZHluYW1pYyBncmFwaGljcyBsYXllcnNcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHNjaGVtYXRpY0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwaXBlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG1vbGVjdWxlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNlZXNhd0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0b3BIdWRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZmxhc2hPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcblxuICAvLyBJbnRlcmFjdGl2ZSBzcHJpdGVzXG4gIHByaXZhdGUgcGlzdG9uU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHBpc3RvbkRyYWdab25lITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG4gIHByaXZhdGUgZHJhZ2dpbmdQaXN0b24gPSBmYWxzZTtcblxuICBwcml2YXRlIHZhbHZlUjFTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdmFsdmVSMlNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB2YWx2ZVByb2RTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY2F0YWx5c3RTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY2F0YWx5c3RBdXJhITogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcblxuICAvLyBJbnRlcmFjdGl2ZSBVSSBjb250cm9scyAoaGl0IHpvbmVzICsgbGFiZWxzKVxuICBwcml2YXRlIHZhbHZlUjFab25lITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG4gIHByaXZhdGUgdmFsdmVSMlpvbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbiAgcHJpdmF0ZSB2YWx2ZVByb2Rab25lITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG4gIHByaXZhdGUgY2F0YWx5c3Rab25lITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG5cbiAgcHJpdmF0ZSBwcmVzc01pbnVzWm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICBwcml2YXRlIHByZXNzUGx1c1pvbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbiAgcHJpdmF0ZSB0ZW1wQ29vbFpvbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbiAgcHJpdmF0ZSB0ZW1wSGVhdFpvbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbiAgcHJpdmF0ZSB0ZW1wVHJhY2tab25lITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG4gIHByaXZhdGUgZHJhZ2dpbmdUZW1wID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBtdXRlQnRuWm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICBwcml2YXRlIG11dGVCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gSFVEIHRleHQgJiBzdHJhdGVnaXN0IHBvcnRyYWl0XG4gIHByaXZhdGUgc3RyYXRlZ2lzdFBvcnRyYWl0ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGh1ZFBoYXNlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZEVxVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZEVudGhhbHB5VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZFNjb3JlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZEJvbnVzVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZFRpbWVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZENvbnRhaW5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSB2YWx2ZVIxTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB2YWx2ZVIxQ291bnQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB2YWx2ZVIyTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB2YWx2ZVIyQ291bnQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB2YWx2ZVByb2RMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHZhbHZlUHJvZENvdW50ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBsZWZ0SGVhZGVyVHh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcmlnaHRIZWFkZXJUeHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBwcmVzc1ZhbHVlVHh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcHJlc3NNaW51c1R4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHByZXNzUGx1c1R4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGNhdGFseXN0VGl0bGVUeHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBjYXRhbHlzdFN1YlR4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgY2hhbWJlcllpZWxkVHh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY2hhbWJlclRhcmdldFR4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHNlZXNhd0Z3ZFR4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHNlZXNhd1JldlR4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHNlZXNhd0xlZnRUcmF5VHh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2Vlc2F3UmlnaHRUcmF5VHh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSB0ZW1wQ29vbFR4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRlbXBIZWF0VHh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdGVtcFZhbFR4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGNvbW1zVHh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gT3ZlcmxheXNcbiAgcHJpdmF0ZSB0aXRsZUNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgdGl0bGVTdGFydFpvbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbiAgcHJpdmF0ZSBtb2RhbENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbW9kYWxUaXRsZVR4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG1vZGFsQm9keVR4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG1vZGFsQnRuVHh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbW9kYWxCdG5ab25lITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG5cbiAgLy8gRHluYW1pYyBwb29sc1xuICBwcml2YXRlIG1vbGVjdWxlczogTW9sZWN1bGVQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgc3BhcmtzOiBHYXNTcGFya1tdID0gW107XG4gIHByaXZhdGUgcG9wdXBzOiBGbG9hdGluZ1BvcHVwW10gPSBbXTtcbiAgcHJpdmF0ZSBsZWFrVmlzdWFscyA9IG5ldyBNYXA8bnVtYmVyLCBMZWFrVmlzdWFsPigpO1xuXG4gIHByaXZhdGUgcGlwZUZsb3dQaGFzZSA9IDA7XG4gIHByaXZhdGUgZ3JlZW5GbGFzaEFscGhhID0gMDtcbiAgcHJpdmF0ZSBsYXlvdXQhOiBMYXlvdXRNZXRyaWNzO1xuICBwcml2YXRlIGJvdW5kUmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1JlYWN0b3JTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5kcmFnZ2luZ1Bpc3RvbiA9IGZhbHNlO1xuICAgIHRoaXMuZHJhZ2dpbmdUZW1wID0gZmFsc2U7XG4gICAgdGhpcy5tb2xlY3VsZXMgPSBbXTtcbiAgICB0aGlzLnNwYXJrcyA9IFtdO1xuICAgIHRoaXMucG9wdXBzID0gW107XG4gICAgdGhpcy5sZWFrVmlzdWFscy5jbGVhcigpO1xuICAgIHRoaXMuaXNUb3VjaERldmljZSA9XG4gICAgICB0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJlxuICAgICAgKHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcyB8fCAnb250b3VjaHN0YXJ0JyBpbiB3aW5kb3cpO1xuXG4gICAgdGhpcy5zZnggPSBuZXcgU291bmRNYW5hZ2VyKHRoaXMpO1xuXG4gICAgdGhpcy5zaW0gPSBuZXcgQ2hlbWlzdHJ5U2ltdWxhdGlvbih7XG4gICAgICBvbllpZWxkRmxhc2g6IChib251c1B0cywgY291bnQpID0+IHtcbiAgICAgICAgdGhpcy50cmlnZ2VyR3JlZW5GbGFzaChib251c1B0cywgY291bnQpO1xuICAgICAgfSxcbiAgICAgIG9uTGVha1NwYXduOiAobGVhaykgPT4ge1xuICAgICAgICB0aGlzLnNmeC5wbGF5KCdzZnhfbGVha19hbGFybScsIDAuNTIpO1xuICAgICAgICB0aGlzLmNyZWF0ZUxlYWtWaXN1YWwobGVhayk7XG4gICAgICB9LFxuICAgICAgb25MZWFrU2VhbGVkOiAobGVhaywgYm9udXNQdHMpID0+IHtcbiAgICAgICAgdGhpcy5zZngucGxheSgnc2Z4X3NlYWxfbG9jaycsIDAuNjIpO1xuICAgICAgICB0aGlzLnJlbW92ZUxlYWtWaXN1YWwobGVhay5pZCk7XG4gICAgICAgIHRoaXMuc3Bhd25Qb3B1cChcbiAgICAgICAgICB0aGlzLmxheW91dC5jaGFtYmVyWCArIHRoaXMubGF5b3V0LmNoYW1iZXJXICogbGVhay5ub3JtWCxcbiAgICAgICAgICBsZWFrLnBpcGUgPT09ICd0b3AnID8gdGhpcy5sYXlvdXQudG9wUGlwZVkgOiB0aGlzLmxheW91dC5ib3R0b21QaXBlWSxcbiAgICAgICAgICBgU0VBTEVEISArJHtib251c1B0c31gLFxuICAgICAgICAgICcjMzRkMzk5J1xuICAgICAgICApO1xuICAgICAgICBpZiAobmF2aWdhdG9yLnZpYnJhdGUpIG5hdmlnYXRvci52aWJyYXRlKDE1KTtcbiAgICAgIH0sXG4gICAgICBvblBoYXNlQ2xlYXI6IChfcGhhc2VJZHgsIHRvdGFsU2NvcmUpID0+IHtcbiAgICAgICAgdGhpcy5zZngucGxheSgnc2Z4X3N1Y2Nlc3MnLCAwLjcpO1xuICAgICAgICBzYXZlSGlnaFNjb3JlKHRvdGFsU2NvcmUpO1xuICAgICAgICB0aGlzLnNob3dNb2RhbChcbiAgICAgICAgICBgJHt0aGlzLnNpbS5waGFzZS5jb2RlfSBDT01QTEVURSFgLFxuICAgICAgICAgIGAke3RoaXMuc2ltLnBoYXNlLnRpdGxlfSBRdW90YSBSZWFjaGVkIVxcbllpZWxkIEJvbnVzZXM6IFx1MDBENyR7dGhpcy5zaW0ueWllbGRCb251c0NvdW50fSAgIFx1MjAyMiAgIFRvdGFsIFNjb3JlOiAke01hdGgucm91bmQodG90YWxTY29yZSl9YCxcbiAgICAgICAgICAnTkVYVCBQSEFTRSBcdTIxOTInXG4gICAgICAgICk7XG4gICAgICB9LFxuICAgICAgb25WaWN0b3J5OiAodG90YWxTY29yZSkgPT4ge1xuICAgICAgICB0aGlzLnNmeC5wbGF5KCdzZnhfc3VjY2VzcycsIDAuNzUpO1xuICAgICAgICBzYXZlSGlnaFNjb3JlKHRvdGFsU2NvcmUpO1xuICAgICAgICB0aGlzLnNob3dNb2RhbChcbiAgICAgICAgICAnUExBTlQgTUFTVEVSRUQhJyxcbiAgICAgICAgICBgQWxsIDQgSW5kdXN0cmlhbCBFcXVpbGlicml1bSBQaGFzZXMgQ29tcGxldGVkIVxcbkZpbmFsIFNjb3JlOiAke01hdGgucm91bmQodG90YWxTY29yZSl9ICAgXHUyMDIyICAgQmVzdDogJHt0aGlzLnNpbS5oaWdoU2NvcmV9YCxcbiAgICAgICAgICAnUExBWSBBR0FJTidcbiAgICAgICAgKTtcbiAgICAgIH0sXG4gICAgICBvbkdhbWVPdmVyOiAocmVhc29uLCB0b3RhbFNjb3JlKSA9PiB7XG4gICAgICAgIHRoaXMuc2Z4LnBsYXkoJ3NmeF9sZWFrX2FsYXJtJywgMC42KTtcbiAgICAgICAgc2F2ZUhpZ2hTY29yZSh0b3RhbFNjb3JlKTtcbiAgICAgICAgdGhpcy5zaG93TW9kYWwoXG4gICAgICAgICAgJ1JFQUNUT1IgU0hVVERPV04nLFxuICAgICAgICAgIGAke3JlYXNvbn1cXG5GaW5hbCBTY29yZTogJHtNYXRoLnJvdW5kKHRvdGFsU2NvcmUpfSAgIFx1MjAyMiAgIEJlc3Q6ICR7dGhpcy5zaW0uaGlnaFNjb3JlfWAsXG4gICAgICAgICAgJ1JFVFJZIFNISUZUJ1xuICAgICAgICApO1xuICAgICAgfSxcbiAgICAgIG9uU3RyZXNzU2hpZnQ6IChkaXIpID0+IHtcbiAgICAgICAgaWYgKGRpciA9PT0gJ2NhdGFseXN0Jykge1xuICAgICAgICAgIHRoaXMuc3Bhd25DaGFtYmVyQnVyc3QoMHhmYmJmMjQsIDE0KTtcbiAgICAgICAgfSBlbHNlIGlmIChkaXIgPT09ICdyaWdodCcpIHtcbiAgICAgICAgICB0aGlzLnNwYXduQ2hhbWJlckJ1cnN0KDB4MzRkMzk5LCAxMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5zcGF3bkNoYW1iZXJCdXJzdCgweGY1OWUwYiwgOCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgfSk7XG5cbiAgICAvLyBIeWRyYXRlIGhpZ2ggc2NvcmUgYXN5bmNocm9ub3VzbHkgd2l0aG91dCBibG9ja2luZyBib290XG4gICAgdm9pZCBsb2FkSGlnaFNjb3JlKCkudGhlbigoaHMpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbSkgdGhpcy5zaW0uc2V0SGlnaFNjb3JlKGhzKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnVpbGRTY2VuZU9iamVjdHMoKTtcbiAgICB0aGlzLmJpbmRJbnB1dHMoKTtcbiAgICB0aGlzLmxheW91dFNjZW5lKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnN5bmNNb2xlY3VsZXModHJ1ZSk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSByZXNpemUgbGlzdGVuZXIgKGNsZWFuZWQgdXAgb24gc2h1dGRvd24pXG4gICAgdGhpcy5ib3VuZFJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0U2NlbmUoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLmJvdW5kUmVzaXplSGFuZGxlcik7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmJvdW5kUmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5ib3VuZFJlc2l6ZUhhbmRsZXIpO1xuICAgICAgICB0aGlzLmJvdW5kUmVzaXplSGFuZGxlciA9IHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIHRoaXMuc2Z4LmRlc3Ryb3koKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTY2VuZU9iamVjdHMoKTogdm9pZCB7XG4gICAgLy8gMS4gQmFja2Ryb3BcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncmVhY3Rvcl9iZycpLnNldE9yaWdpbigwLjUpO1xuXG4gICAgLy8gMi4gTGF5ZXJlZCBHcmFwaGljc1xuICAgIHRoaXMuc2NoZW1hdGljR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLnBpcGVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDQpO1xuICAgIHRoaXMubW9sZWN1bGVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDYpO1xuICAgIHRoaXMuc2Vlc2F3R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg4KTtcbiAgICB0aGlzLnRvcEh1ZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTApO1xuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE0KTtcblxuICAgIC8vIEZ1bGwtc2NyZWVuIGdsb3dpbmcgZ3JlZW4gZmxhc2ggb3ZlcmxheVxuICAgIHRoaXMuZmxhc2hPdmVybGF5ID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMTAwLCAxMDAsIDB4MTBiOTgxLCAwKVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldERlcHRoKDE4KTtcblxuICAgIC8vIDMuIEludGVyYWN0aXZlIE1lY2hhbmljYWwgU3ByaXRlc1xuICAgIHRoaXMucGlzdG9uU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3Bpc3Rvbl9oZWFkJykuc2V0T3JpZ2luKDAuNSwgMSkuc2V0RGVwdGgoNyk7XG4gICAgdGhpcy5waXN0b25EcmFnWm9uZSA9IHRoaXMuYWRkXG4gICAgICAuem9uZSgwLCAwLCAyMDAsIDYwKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAuc2V0RGVwdGgoMTIpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgdGhpcy52YWx2ZVIxU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3ZhbHZlX3doZWVsJykuc2V0RGVwdGgoOSk7XG4gICAgdGhpcy52YWx2ZVIxWm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgOTYsIDk2KS5zZXREZXB0aCgxMikuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgdGhpcy52YWx2ZVIyU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3ZhbHZlX3doZWVsJykuc2V0RGVwdGgoOSk7XG4gICAgdGhpcy52YWx2ZVIyWm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgOTYsIDk2KS5zZXREZXB0aCgxMikuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgdGhpcy52YWx2ZVByb2RTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAndmFsdmVfd2hlZWwnKS5zZXREZXB0aCg5KS5zZXRUaW50KDB4NmVlN2I3KTtcbiAgICB0aGlzLnZhbHZlUHJvZFpvbmUgPSB0aGlzLmFkZC56b25lKDAsIDAsIDk2LCA5Nikuc2V0RGVwdGgoMTIpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIHRoaXMuY2F0YWx5c3RBdXJhID0gdGhpcy5hZGQuY2lyY2xlKDAsIDAsIDQyLCAweDEwYjk4MSwgMCkuc2V0RGVwdGgoOCk7XG4gICAgdGhpcy5jYXRhbHlzdFNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjYXRhbHlzdF9jb3JlJykuc2V0RGVwdGgoOSk7XG4gICAgdGhpcy5jYXRhbHlzdFpvbmUgPSB0aGlzLmFkZC56b25lKDAsIDAsIDExMCwgOTYpLnNldERlcHRoKDEyKS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICAvLyBQcmVzc3VyZSAmIFRlbXBlcmF0dXJlIGJ1dHRvbnNcbiAgICB0aGlzLnByZXNzTWludXNab25lID0gdGhpcy5hZGQuem9uZSgwLCAwLCA0OCwgNDQpLnNldERlcHRoKDEyKS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5wcmVzc1BsdXNab25lID0gdGhpcy5hZGQuem9uZSgwLCAwLCA0OCwgNDQpLnNldERlcHRoKDEyKS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy50ZW1wQ29vbFpvbmUgPSB0aGlzLmFkZC56b25lKDAsIDAsIDc0LCA0NCkuc2V0RGVwdGgoMTIpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLnRlbXBIZWF0Wm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgNzQsIDQ0KS5zZXREZXB0aCgxMikuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMudGVtcFRyYWNrWm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgMjIwLCA0NCkuc2V0RGVwdGgoMTIpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIC8vIDQuIFN0cmF0ZWdpc3QgUG9ydHJhaXQgJiBUb3AgSFVEXG4gICAgdGhpcy5zdHJhdGVnaXN0UG9ydHJhaXQgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc3RyYXRlZ2lzdF9wb3J0cmFpdCcpLnNldERlcHRoKDExKTtcblxuICAgIGNvbnN0IGZvbnRUaXRsZSA9ICdDaGFrcmEgUGV0Y2gsIHNhbnMtc2VyaWYnO1xuICAgIGNvbnN0IGZvbnRNb25vID0gJ1NwYWNlIE1vbm8sIG1vbm9zcGFjZSc7XG5cbiAgICB0aGlzLmh1ZFBoYXNlVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1BIQVNFIDAxIFx1MjAyMiBBTU1PTklBJywge1xuICAgICAgZm9udEZhbWlseTogZm9udFRpdGxlLFxuICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjNjdlOGY5JyxcbiAgICB9KS5zZXREZXB0aCgxMSk7XG5cbiAgICB0aGlzLmh1ZEVxVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJycsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnRUaXRsZSxcbiAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2YwZmRmYScsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMCkuc2V0RGVwdGgoMTEpO1xuXG4gICAgdGhpcy5odWRFbnRoYWxweVRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250TW9ubyxcbiAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2ZiYmYyNCcsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMCkuc2V0RGVwdGgoMTEpO1xuXG4gICAgdGhpcy5odWRTY29yZVRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdTQ09SRSAwJywge1xuICAgICAgZm9udEZhbWlseTogZm9udE1vbm8sXG4gICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNmOGZhZmMnLFxuICAgIH0pLnNldE9yaWdpbigxLCAwKS5zZXREZXB0aCgxMSk7XG5cbiAgICB0aGlzLmh1ZEJvbnVzVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1lJRUxEIEJPTlVTIFx1MDBENzAnLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250TW9ubyxcbiAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnIzM0ZDM5OScsXG4gICAgfSkuc2V0T3JpZ2luKDEsIDApLnNldERlcHRoKDExKTtcblxuICAgIHRoaXMuaHVkVGltZXJUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnMDE6MzUnLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250TW9ubyxcbiAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnIzM4YmRmOCcsXG4gICAgfSkuc2V0T3JpZ2luKDEsIDApLnNldERlcHRoKDExKTtcblxuICAgIHRoaXMuaHVkQ29udGFpblRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdTRUFMIDEwMCUnLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250TW9ubyxcbiAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnIzY3ZThmOScsXG4gICAgfSkuc2V0T3JpZ2luKDEsIDApLnNldERlcHRoKDExKTtcblxuICAgIHRoaXMubXV0ZUJ0blRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdTRlggT04nLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250VGl0bGUsXG4gICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyM2N2U4ZjknLFxuICAgIH0pLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDExKTtcbiAgICB0aGlzLm11dGVCdG5ab25lID0gdGhpcy5hZGQuem9uZSgwLCAwLCA1OCwgMzYpLnNldERlcHRoKDEyKS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICAvLyA1LiBMZWZ0ICYgUmlnaHQgQ29udHJvbCBDb2x1bW4gTGFiZWxzXG4gICAgdGhpcy5sZWZ0SGVhZGVyVHh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnQ09OQ0VOVFJBVElPTicsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnRUaXRsZSxcbiAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnIzk0YTNiOCcsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMCkuc2V0RGVwdGgoMTApO1xuXG4gICAgdGhpcy52YWx2ZVIxTGFiZWwgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcrTlx1MjA4MiBJTkpFQ1QnLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250VGl0bGUsXG4gICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyMzOGJkZjgnLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDApLnNldERlcHRoKDEwKTtcblxuICAgIHRoaXMudmFsdmVSMUNvdW50ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnMi4wIE0nLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250TW9ubyxcbiAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2UyZThmMCcsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMCkuc2V0RGVwdGgoMTApO1xuXG4gICAgdGhpcy52YWx2ZVIyTGFiZWwgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcrSFx1MjA4MiBJTkpFQ1QnLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250VGl0bGUsXG4gICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNhNzhiZmEnLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDApLnNldERlcHRoKDEwKTtcblxuICAgIHRoaXMudmFsdmVSMkNvdW50ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnMi4wIE0nLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250TW9ubyxcbiAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2UyZThmMCcsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMCkuc2V0RGVwdGgoMTApO1xuXG4gICAgdGhpcy5yaWdodEhlYWRlclR4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1BSRVNTVVJFICYgQk9PU1QnLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250VGl0bGUsXG4gICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyM5NGEzYjgnLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDApLnNldERlcHRoKDEwKTtcblxuICAgIHRoaXMucHJlc3NWYWx1ZVR4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJzEuMCBhdG0nLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250TW9ubyxcbiAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnIzM4YmRmOCcsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoMTApO1xuXG4gICAgdGhpcy5wcmVzc01pbnVzVHh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnXHUyMjEyJywge1xuICAgICAgZm9udEZhbWlseTogZm9udFRpdGxlLFxuICAgICAgZm9udFNpemU6ICcyMnB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjZTJlOGYwJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgxMSk7XG5cbiAgICB0aGlzLnByZXNzUGx1c1R4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJysnLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250VGl0bGUsXG4gICAgICBmb250U2l6ZTogJzIycHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyMzNGQzOTknLFxuICAgIH0pLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDExKTtcblxuICAgIHRoaXMudmFsdmVQcm9kTGFiZWwgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdIQVJWRVNUIE5IXHUyMDgzJywge1xuICAgICAgZm9udEZhbWlseTogZm9udFRpdGxlLFxuICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjMzRkMzk5JyxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwKS5zZXREZXB0aCgxMCk7XG5cbiAgICB0aGlzLnZhbHZlUHJvZENvdW50ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnMS4wIE0nLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250TW9ubyxcbiAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2QxZmFlNScsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMCkuc2V0RGVwdGgoMTApO1xuXG4gICAgdGhpcy5jYXRhbHlzdFRpdGxlVHh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnQ0FUQUxZU1Q6IE9GRicsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnRUaXRsZSxcbiAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2NiZDVlMScsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMCkuc2V0RGVwdGgoMTApO1xuXG4gICAgdGhpcy5jYXRhbHlzdFN1YlR4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJzIuOFx1MDBENyBSQVRFIFx1MjAyMiBTQU1FIEsnLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250TW9ubyxcbiAgICAgIGZvbnRTaXplOiAnMTBweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnIzk0YTNiOCcsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMCkuc2V0RGVwdGgoMTApO1xuXG4gICAgLy8gNi4gQ2hhbWJlciAmIFNlZXNhdyBSZWFkb3V0c1xuICAgIHRoaXMuY2hhbWJlcllpZWxkVHh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnWUlFTEQgMjAlJywge1xuICAgICAgZm9udEZhbWlseTogZm9udE1vbm8sXG4gICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyMzNGQzOTknLFxuICAgIH0pLnNldE9yaWdpbigxLCAwKS5zZXREZXB0aCgxMSk7XG5cbiAgICB0aGlzLmNoYW1iZXJUYXJnZXRUeHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdUQVJHRVQgNzQlJywge1xuICAgICAgZm9udEZhbWlseTogZm9udE1vbm8sXG4gICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyM5NGEzYjgnLFxuICAgIH0pLnNldE9yaWdpbigxLCAwKS5zZXREZXB0aCgxMSk7XG5cbiAgICB0aGlzLnNlZXNhd0Z3ZFR4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0ZXRCBcdTIxOTIgMC41Jywge1xuICAgICAgZm9udEZhbWlseTogZm9udE1vbm8sXG4gICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyMzNGQzOTknLFxuICAgIH0pLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDEwKTtcblxuICAgIHRoaXMuc2Vlc2F3UmV2VHh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnXHUyMTkwIFJFViAwLjUnLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250TW9ubyxcbiAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2ZiYmYyNCcsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoMTApO1xuXG4gICAgdGhpcy5zZWVzYXdMZWZ0VHJheVR4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1JFQUNUQU5UUycsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnRUaXRsZSxcbiAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnIzY3ZThmOScsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoMTApO1xuXG4gICAgdGhpcy5zZWVzYXdSaWdodFRyYXlUeHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdQUk9EVUNUUycsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnRUaXRsZSxcbiAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnIzM0ZDM5OScsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoMTApO1xuXG4gICAgLy8gNy4gQm90dG9tIFRoZXJtYWwgJiBDb21tcyBCYXJcbiAgICB0aGlzLnRlbXBDb29sVHh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnXHUyNzQ0IENPT0wnLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250VGl0bGUsXG4gICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyMzOGJkZjgnLFxuICAgIH0pLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDExKTtcblxuICAgIHRoaXMudGVtcEhlYXRUeHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdcdUQ4M0RcdUREMjUgSEVBVCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnRUaXRsZSxcbiAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2ZiOTIzYycsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoMTEpO1xuXG4gICAgdGhpcy50ZW1wVmFsVHh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnNTYwXHUwMEIwQycsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnRNb25vLFxuICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjZjhmYWZjJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgxMSk7XG5cbiAgICB0aGlzLmNvbW1zVHh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywge1xuICAgICAgZm9udEZhbWlseTogZm9udFRpdGxlLFxuICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjZTBmMmZlJyxcbiAgICB9KS5zZXRPcmlnaW4oMCwgMC41KS5zZXREZXB0aCgxMCk7XG5cbiAgICAvLyA4LiBUaXRsZSAmIE1vZGFsIE92ZXJsYXlzXG4gICAgdGhpcy5idWlsZFRpdGxlT3ZlcmxheSgpO1xuICAgIHRoaXMuYnVpbGRNb2RhbE92ZXJsYXkoKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRUaXRsZU92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZUNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgzMCk7XG5cbiAgICBjb25zdCBiYWNrZHJvcCA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCAyMjAwLCAxNDAwLCAweDA0MGIxMiwgMC43OCkuc2V0TmFtZSgnYmFja2Ryb3AnKTtcbiAgICBjb25zdCBmcmFtZSA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDYyMCwgMzkwLCAweDBiMTkyNiwgMC45NilcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLjUsIDB4MjJkM2VlLCAwLjkpXG4gICAgICAuc2V0TmFtZSgnZnJhbWUnKTtcblxuICAgIGNvbnN0IHBvcnRyYWl0QmcgPSB0aGlzLmFkZFxuICAgICAgLmNpcmNsZSgtMjE1LCAtOTIsIDU0LCAweDBmMjUzOCwgMSlcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLjUsIDB4MzRkMzk5LCAwLjkpO1xuICAgIGNvbnN0IHBvcnRyYWl0ID0gdGhpcy5hZGQuaW1hZ2UoLTIxNSwgLTkyLCAnc3RyYXRlZ2lzdF9wb3J0cmFpdCcpLnNldFNjYWxlKDAuMzgpO1xuXG4gICAgY29uc3QgZXllYnJvdyA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgtMTM1LCAtMTM4LCAnSFMgQ0hFTUlTVFJZIFx1MjAyMiBMRSBDSEFURUxJRVJcdTIwMTlTIFBSSU5DSVBMRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlIE1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMzNGQzOTknLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KC0xMzUsIC05NCwgJ0VRVUlMSUJSSVVNXFxuU0VFU0FXJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhIFBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICczNnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2YwZmRmYScsXG4gICAgICAgIGxpbmVTcGFjaW5nOiAtNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICBjb25zdCBzdWIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTE2LCAnSW5kdXN0cmlhbCBFcXVpbGlicml1bSBCYWxhbmNlciBcdTIwMTQgTWF4aW1pemUgQW1tb25pYSAmIER5ZSBZaWVsZCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYSBQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM5M2M1ZmQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGNvbnRyb2xIaW50ID0gdGhpcy5pc1RvdWNoRGV2aWNlXG4gICAgICA/ICdUYXAgdmFsdmVzIFx1MjAyMiBEcmFnIHBpc3RvbiAmIHRoZXJtYWwgc2xpZGVyIFx1MjAyMiBUYXAgbGVha3MgdG8gc2VhbCdcbiAgICAgIDogJ0NsaWNrL0RyYWcgdmFsdmVzLCBwaXN0b24gJiB0aGVybWFsIHNsaWRlciBcdTIwMjIgQ2F0YWx5c3Qgc3BlZWRzIHJhdGUgd2l0aG91dCBzaGlmdGluZyBLJztcblxuICAgIGNvbnN0IGJ1bGxldHMgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIDAsXG4gICAgICAgIDQwLFxuICAgICAgICBgXHUyMDIyIFNwaWtlIFJlYWN0YW50cywgU3F1ZWV6ZSBQcmVzc3VyZSAmIFNoaWZ0IFRlbXAgdG8gdGlsdCB0aGUgU2Vlc2F3IFJJR0hUXFxuXHUyMDIyIEVuZ2FnZSBUdXJibyBDYXRhbHlzdCBmb3IgMi44XHUwMEQ3IHJlYWN0aW9uIHNwZWVkIHdpdGggemVybyByYXRpbyBzaGlmdFxcblx1MjAyMiAke2NvbnRyb2xIaW50fWAsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhIFBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2NiZDVlMScsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIGxpbmVTcGFjaW5nOiA2LFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBidG5CZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDEzNCwgMjcwLCA1NiwgMHgxMGI5ODEsIDEpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHhhN2YzZDAsIDEpO1xuXG4gICAgY29uc3QgYnRuVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAxMzQsICdTVEFSVCBSRUFDVE9SJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhIFBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzA0MTIwZScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy50aXRsZVN0YXJ0Wm9uZSA9IHRoaXMuYWRkXG4gICAgICAuem9uZSgwLCAxMzQsIDMwMCwgNjgpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgdGhpcy50aXRsZVN0YXJ0Wm9uZS5vbigncG9pbnRlcm92ZXInLCAoKSA9PiBidG5CZy5zZXRGaWxsU3R5bGUoMHgzNGQzOTkpKTtcbiAgICB0aGlzLnRpdGxlU3RhcnRab25lLm9uKCdwb2ludGVyb3V0JywgKCkgPT4gYnRuQmcuc2V0RmlsbFN0eWxlKDB4MTBiOTgxKSk7XG4gICAgdGhpcy50aXRsZVN0YXJ0Wm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnN0YXJ0RnJvbVRpdGxlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnRpdGxlQ29udGFpbmVyLmFkZChbXG4gICAgICBiYWNrZHJvcCxcbiAgICAgIGZyYW1lLFxuICAgICAgcG9ydHJhaXRCZyxcbiAgICAgIHBvcnRyYWl0LFxuICAgICAgZXllYnJvdyxcbiAgICAgIHRpdGxlLFxuICAgICAgc3ViLFxuICAgICAgYnVsbGV0cyxcbiAgICAgIGJ0bkJnLFxuICAgICAgYnRuVGV4dCxcbiAgICAgIHRoaXMudGl0bGVTdGFydFpvbmUsXG4gICAgXSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkTW9kYWxPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMzUpLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgY29uc3QgYmFja2Ryb3AgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMCwgMjIwMCwgMTQwMCwgMHgwNDBiMTIsIDAuNzgpO1xuICAgIGNvbnN0IGZyYW1lID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgNTIwLCAyNzAsIDB4MGMxYjI5LCAwLjk3KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIuNSwgMHgzNGQzOTksIDAuOTUpO1xuXG4gICAgdGhpcy5tb2RhbFRpdGxlVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC03OCwgJ1BIQVNFIENPTVBMRVRFJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhIFBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICczMHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzM0ZDM5OScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5tb2RhbEJvZHlUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTEwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhIFBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgY29sb3I6ICcjZTJlOGYwJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICBsaW5lU3BhY2luZzogOCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBidG5CZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDgyLCAyNDAsIDUyLCAweDEwYjk4MSwgMSlcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweGE3ZjNkMCwgMSk7XG5cbiAgICB0aGlzLm1vZGFsQnRuVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDgyLCAnTkVYVCBQSEFTRSBcdTIxOTInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmEgUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMDQxMjBlJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLm1vZGFsQnRuWm9uZSA9IHRoaXMuYWRkXG4gICAgICAuem9uZSgwLCA4MiwgMjYwLCA2MilcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICB0aGlzLm1vZGFsQnRuWm9uZS5vbigncG9pbnRlcm92ZXInLCAoKSA9PiBidG5CZy5zZXRGaWxsU3R5bGUoMHgzNGQzOTkpKTtcbiAgICB0aGlzLm1vZGFsQnRuWm9uZS5vbigncG9pbnRlcm91dCcsICgpID0+IGJ0bkJnLnNldEZpbGxTdHlsZSgweDEwYjk4MSkpO1xuICAgIHRoaXMubW9kYWxCdG5ab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2Z4LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNmeC5wbGF5KCdzZnhfY2xpY2snLCAwLjU1KTtcbiAgICAgIHRoaXMubW9kYWxDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAncGhhc2VfY2xlYXInKSB7XG4gICAgICAgIHRoaXMuY2xlYXJBbGxMZWFrVmlzdWFscygpO1xuICAgICAgICB0aGlzLnNpbS5zdGFydE5leHRQaGFzZSgpO1xuICAgICAgICB0aGlzLnN5bmNNb2xlY3VsZXModHJ1ZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmNsZWFyQWxsTGVha1Zpc3VhbHMoKTtcbiAgICAgICAgdGhpcy5zaW0uc3RhcnROZXdHYW1lKCk7XG4gICAgICAgIHRoaXMuc3luY01vbGVjdWxlcyh0cnVlKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMubW9kYWxDb250YWluZXIuYWRkKFtcbiAgICAgIGJhY2tkcm9wLFxuICAgICAgZnJhbWUsXG4gICAgICB0aGlzLm1vZGFsVGl0bGVUeHQsXG4gICAgICB0aGlzLm1vZGFsQm9keVR4dCxcbiAgICAgIGJ0bkJnLFxuICAgICAgdGhpcy5tb2RhbEJ0blR4dCxcbiAgICAgIHRoaXMubW9kYWxCdG5ab25lLFxuICAgIF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93TW9kYWwodGl0bGU6IHN0cmluZywgYm9keTogc3RyaW5nLCBidG5MYWJlbDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbFRpdGxlVHh0LnNldFRleHQodGl0bGUpO1xuICAgIHRoaXMubW9kYWxUaXRsZVR4dC5zZXRDb2xvcih0aGlzLnNpbS5zY3JlZW4gPT09ICdnYW1lb3ZlcicgPyAnI2Y4NzE3MScgOiAnIzM0ZDM5OScpO1xuICAgIHRoaXMubW9kYWxCb2R5VHh0LnNldFRleHQoYm9keSk7XG4gICAgdGhpcy5tb2RhbEJ0blR4dC5zZXRUZXh0KGJ0bkxhYmVsKTtcbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLnNldFZpc2libGUodHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0RnJvbVRpdGxlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICd0aXRsZScpIHJldHVybjtcbiAgICB0aGlzLnNmeC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc2Z4LnBsYXkoJ3NmeF9jbGljaycsIDAuNik7XG4gICAgdGhpcy50aXRsZUNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmNsZWFyQWxsTGVha1Zpc3VhbHMoKTtcbiAgICB0aGlzLnNpbS5zdGFydE5ld0dhbWUoKTtcbiAgICB0aGlzLnN5bmNNb2xlY3VsZXModHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRJbnB1dHMoKTogdm9pZCB7XG4gICAgLy8gVW5sb2NrIGF1ZGlvIG9uIGFueSBwb2ludGVyZG93blxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zZngudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB9KTtcblxuICAgIC8vIFJlYWN0YW50IDEgVmFsdmVcbiAgICB0aGlzLnZhbHZlUjFab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy5zaW0uc3Bpa2VSZWFjdGFudCgxKTtcbiAgICAgIHRoaXMuc2Z4LnBsYXkoJ3NmeF92YWx2ZV9oaXNzJywgMC41NSk7XG4gICAgICB0aGlzLnNwaW5TcHJpdGUodGhpcy52YWx2ZVIxU3ByaXRlLCAxMjApO1xuICAgICAgdGhpcy5zcGF3blBvcHVwKHRoaXMudmFsdmVSMVNwcml0ZS54LCB0aGlzLnZhbHZlUjFTcHJpdGUueSAtIDM0LCBgKyR7dGhpcy5zaW0ucGhhc2UucmVhY3RhbnQxLmZvcm11bGF9YCwgdGhpcy5zaW0ucGhhc2UucmVhY3RhbnQxLmhleCk7XG4gICAgfSk7XG5cbiAgICAvLyBSZWFjdGFudCAyIFZhbHZlXG4gICAgdGhpcy52YWx2ZVIyWm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHRoaXMuc2ltLnNwaWtlUmVhY3RhbnQoMik7XG4gICAgICB0aGlzLnNmeC5wbGF5KCdzZnhfdmFsdmVfaGlzcycsIDAuNTUpO1xuICAgICAgdGhpcy5zcGluU3ByaXRlKHRoaXMudmFsdmVSMlNwcml0ZSwgMTIwKTtcbiAgICAgIHRoaXMuc3Bhd25Qb3B1cCh0aGlzLnZhbHZlUjJTcHJpdGUueCwgdGhpcy52YWx2ZVIyU3ByaXRlLnkgLSAzNCwgYCske3RoaXMuc2ltLnBoYXNlLnJlYWN0YW50Mi5mb3JtdWxhfWAsIHRoaXMuc2ltLnBoYXNlLnJlYWN0YW50Mi5oZXgpO1xuICAgIH0pO1xuXG4gICAgLy8gUHJvZHVjdCBIYXJ2ZXN0IFZhbHZlXG4gICAgdGhpcy52YWx2ZVByb2Rab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy5zaW0uZXh0cmFjdFByb2R1Y3QoKTtcbiAgICAgIHRoaXMuc2Z4LnBsYXkoJ3NmeF92YWx2ZV9oaXNzJywgMC41NSk7XG4gICAgICB0aGlzLnNwaW5TcHJpdGUodGhpcy52YWx2ZVByb2RTcHJpdGUsIC0xMzUpO1xuICAgICAgdGhpcy5zcGF3blBvcHVwKHRoaXMudmFsdmVQcm9kU3ByaXRlLngsIHRoaXMudmFsdmVQcm9kU3ByaXRlLnkgLSAzNCwgYEhBUlZFU1QgJHt0aGlzLnNpbS5waGFzZS5wcm9kdWN0LmZvcm11bGF9YCwgJyMzNGQzOTknKTtcbiAgICB9KTtcblxuICAgIC8vIFR1cmJvIENhdGFseXN0IFN3aXRjaFxuICAgIHRoaXMuY2F0YWx5c3Rab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy5zaW0udG9nZ2xlQ2F0YWx5c3QoKTtcbiAgICAgIHRoaXMuc2Z4LnBsYXkoJ3NmeF9jYXRhbHlzdCcsIDAuNik7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB0aGlzLmNhdGFseXN0U3ByaXRlLFxuICAgICAgICBzY2FsZVg6IHRoaXMuY2F0YWx5c3RTcHJpdGUuc2NhbGVYICogMS4xNCxcbiAgICAgICAgc2NhbGVZOiB0aGlzLmNhdGFseXN0U3ByaXRlLnNjYWxlWSAqIDEuMTQsXG4gICAgICAgIGR1cmF0aW9uOiAxMTAsXG4gICAgICAgIHlveW86IHRydWUsXG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIFByZXNzdXJlIGJ1dHRvbnNcbiAgICB0aGlzLnByZXNzTWludXNab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy5zaW0uc2V0UHJlc3N1cmUodGhpcy5zaW0ucHJlc3N1cmVBdG0gLSAwLjUpO1xuICAgICAgdGhpcy5zZngucGxheSgnc2Z4X3Bpc3Rvbl9jbHVuaycsIDAuNTIpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5wcmVzc1BsdXNab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy5zaW0uc2V0UHJlc3N1cmUodGhpcy5zaW0ucHJlc3N1cmVBdG0gKyAwLjUpO1xuICAgICAgdGhpcy5zZngucGxheSgnc2Z4X3Bpc3Rvbl9jbHVuaycsIDAuNTIpO1xuICAgIH0pO1xuXG4gICAgLy8gRHJhZ2dhYmxlIEh5ZHJhdWxpYyBQaXN0b25cbiAgICB0aGlzLnBpc3RvbkRyYWdab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy5kcmFnZ2luZ1Bpc3RvbiA9IHRydWU7XG4gICAgICB0aGlzLnNmeC5wbGF5KCdzZnhfcGlzdG9uX2NsdW5rJywgMC4zNSk7XG4gICAgfSk7XG5cbiAgICAvLyBUZW1wZXJhdHVyZSBidXR0b25zICYgZHJhZ2dhYmxlIHNsaWRlclxuICAgIHRoaXMudGVtcENvb2xab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy5zaW0uc2V0VGVtcGVyYXR1cmUodGhpcy5zaW0udGVtcEMgLSA2NSk7XG4gICAgICB0aGlzLnNmeC5wbGF5KCdzZnhfdGhlcm1hbCcsIDAuNSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnRlbXBIZWF0Wm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHRoaXMuc2ltLnNldFRlbXBlcmF0dXJlKHRoaXMuc2ltLnRlbXBDICsgNjUpO1xuICAgICAgdGhpcy5zZngucGxheSgnc2Z4X3RoZXJtYWwnLCAwLjUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy50ZW1wVHJhY2tab25lLm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLmRyYWdnaW5nVGVtcCA9IHRydWU7XG4gICAgICB0aGlzLmFwcGx5VGVtcEZyb21Qb2ludGVyKHBvaW50ZXIueCk7XG4gICAgICB0aGlzLnNmeC5wbGF5KCdzZnhfdGhlcm1hbCcsIDAuNCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCFwb2ludGVyLmlzRG93bikge1xuICAgICAgICB0aGlzLmRyYWdnaW5nUGlzdG9uID0gZmFsc2U7XG4gICAgICAgIHRoaXMuZHJhZ2dpbmdUZW1wID0gZmFsc2U7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmRyYWdnaW5nUGlzdG9uICYmIHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIGNvbnN0IG1pblkgPSB0aGlzLmxheW91dC5jaGFtYmVyWSArIHRoaXMubGF5b3V0LmNoYW1iZXJIICogMC4xNjtcbiAgICAgICAgY29uc3QgbWF4WSA9IHRoaXMubGF5b3V0LmNoYW1iZXJZICsgdGhpcy5sYXlvdXQuY2hhbWJlckggKiAwLjU2O1xuICAgICAgICBjb25zdCB0ID0gUGhhc2VyLk1hdGguQ2xhbXAoKHBvaW50ZXIueSAtIG1pblkpIC8gTWF0aC5tYXgoMSwgbWF4WSAtIG1pblkpLCAwLCAxKTtcbiAgICAgICAgdGhpcy5zaW0uc2V0UHJlc3N1cmUoMC41ICsgdCAqIDMuNSk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuZHJhZ2dpbmdUZW1wICYmIHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuYXBwbHlUZW1wRnJvbVBvaW50ZXIocG9pbnRlci54KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIHRoaXMuZHJhZ2dpbmdQaXN0b24gPSBmYWxzZTtcbiAgICAgIHRoaXMuZHJhZ2dpbmdUZW1wID0gZmFsc2U7XG4gICAgfSk7XG5cbiAgICAvLyBNdXRlIHRvZ2dsZVxuICAgIHRoaXMubXV0ZUJ0blpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLnNmeC50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLm11dGVCdG5UZXh0LnNldFRleHQobXV0ZWQgPyAnU0ZYIE9GRicgOiAnU0ZYIE9OJyk7XG4gICAgICB0aGlzLm11dGVCdG5UZXh0LnNldENvbG9yKG11dGVkID8gJyNmODcxNzEnIDogJyM2N2U4ZjknKTtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duJywgKGV2ZW50OiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAndGl0bGUnICYmIChldmVudC5jb2RlID09PSAnU3BhY2UnIHx8IGV2ZW50LmNvZGUgPT09ICdFbnRlcicpKSB7XG4gICAgICAgIHRoaXMuc3RhcnRGcm9tVGl0bGUoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBzd2l0Y2ggKGV2ZW50LmNvZGUpIHtcbiAgICAgICAgY2FzZSAnRGlnaXQxJzpcbiAgICAgICAgICB0aGlzLnNpbS5zcGlrZVJlYWN0YW50KDEpO1xuICAgICAgICAgIHRoaXMuc2Z4LnBsYXkoJ3NmeF92YWx2ZV9oaXNzJywgMC41KTtcbiAgICAgICAgICB0aGlzLnNwaW5TcHJpdGUodGhpcy52YWx2ZVIxU3ByaXRlLCAxMjApO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICdEaWdpdDInOlxuICAgICAgICAgIHRoaXMuc2ltLnNwaWtlUmVhY3RhbnQoMik7XG4gICAgICAgICAgdGhpcy5zZngucGxheSgnc2Z4X3ZhbHZlX2hpc3MnLCAwLjUpO1xuICAgICAgICAgIHRoaXMuc3BpblNwcml0ZSh0aGlzLnZhbHZlUjJTcHJpdGUsIDEyMCk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ0RpZ2l0Myc6XG4gICAgICAgICAgdGhpcy5zaW0uZXh0cmFjdFByb2R1Y3QoKTtcbiAgICAgICAgICB0aGlzLnNmeC5wbGF5KCdzZnhfdmFsdmVfaGlzcycsIDAuNSk7XG4gICAgICAgICAgdGhpcy5zcGluU3ByaXRlKHRoaXMudmFsdmVQcm9kU3ByaXRlLCAtMTM1KTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAnQXJyb3dVcCc6XG4gICAgICAgIGNhc2UgJ0tleVcnOlxuICAgICAgICAgIHRoaXMuc2ltLnNldFByZXNzdXJlKHRoaXMuc2ltLnByZXNzdXJlQXRtICsgMC40NSk7XG4gICAgICAgICAgdGhpcy5zZngucGxheSgnc2Z4X3Bpc3Rvbl9jbHVuaycsIDAuNDgpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICdBcnJvd0Rvd24nOlxuICAgICAgICBjYXNlICdLZXlTJzpcbiAgICAgICAgICB0aGlzLnNpbS5zZXRQcmVzc3VyZSh0aGlzLnNpbS5wcmVzc3VyZUF0bSAtIDAuNDUpO1xuICAgICAgICAgIHRoaXMuc2Z4LnBsYXkoJ3NmeF9waXN0b25fY2x1bmsnLCAwLjQ4KTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAnS2V5USc6XG4gICAgICAgIGNhc2UgJ0Fycm93TGVmdCc6XG4gICAgICAgICAgdGhpcy5zaW0uc2V0VGVtcGVyYXR1cmUodGhpcy5zaW0udGVtcEMgLSA1NSk7XG4gICAgICAgICAgdGhpcy5zZngucGxheSgnc2Z4X3RoZXJtYWwnLCAwLjQ1KTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAnS2V5RSc6XG4gICAgICAgIGNhc2UgJ0Fycm93UmlnaHQnOlxuICAgICAgICAgIHRoaXMuc2ltLnNldFRlbXBlcmF0dXJlKHRoaXMuc2ltLnRlbXBDICsgNTUpO1xuICAgICAgICAgIHRoaXMuc2Z4LnBsYXkoJ3NmeF90aGVybWFsJywgMC40NSk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ0tleUMnOlxuICAgICAgICAgIHRoaXMuc2ltLnRvZ2dsZUNhdGFseXN0KCk7XG4gICAgICAgICAgdGhpcy5zZngucGxheSgnc2Z4X2NhdGFseXN0JywgMC41OCk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ1NwYWNlJzpcbiAgICAgICAgICB0aGlzLnNpbS5zZWFsRmlyc3RBY3RpdmVMZWFrKCk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5VGVtcEZyb21Qb2ludGVyKHB4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB0ID0gUGhhc2VyLk1hdGguQ2xhbXAoXG4gICAgICAocHggLSB0aGlzLmxheW91dC50ZW1wVHJhY2tYKSAvIE1hdGgubWF4KDEsIHRoaXMubGF5b3V0LnRlbXBUcmFja1cpLFxuICAgICAgMCxcbiAgICAgIDFcbiAgICApO1xuICAgIHRoaXMuc2ltLnNldFRlbXBlcmF0dXJlKDE1MCArIHQgKiA1NTApO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGluU3ByaXRlKHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlLCBkZWx0YURlZzogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHNwcml0ZSxcbiAgICAgIGFuZ2xlOiBzcHJpdGUuYW5nbGUgKyBkZWx0YURlZyxcbiAgICAgIGR1cmF0aW9uOiAyNDAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dFNjZW5lKHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0ODAgfHwgdyA8IDg2MDtcbiAgICBjb25zdCBwYWRYID0gTWF0aC5tYXgoMTIsIE1hdGgucm91bmQodyAqIDAuMDE2KSk7XG4gICAgY29uc3QgcGFkWSA9IE1hdGgubWF4KDgsIE1hdGgucm91bmQoaCAqIDAuMDE1KSk7XG4gICAgY29uc3QgdG9wSHVkSCA9IGNvbXBhY3QgPyBNYXRoLm1heCg1OCwgTWF0aC5yb3VuZChoICogMC4xNikpIDogTWF0aC5tYXgoNzYsIE1hdGgucm91bmQoaCAqIDAuMTMpKTtcbiAgICBjb25zdCBib3R0b21CYXJIID0gY29tcGFjdCA/IE1hdGgubWF4KDUwLCBNYXRoLnJvdW5kKGggKiAwLjE0NSkpIDogTWF0aC5tYXgoNjIsIE1hdGgucm91bmQoaCAqIDAuMTEpKTtcblxuICAgIGNvbnN0IGxlZnRDb2xXID0gTWF0aC5tYXgoMTMyLCBNYXRoLm1pbigyMjAsIE1hdGgucm91bmQodyAqIDAuMTkpKSk7XG4gICAgY29uc3QgcmlnaHRDb2xXID0gTWF0aC5tYXgoMTQ4LCBNYXRoLm1pbigyMzgsIE1hdGgucm91bmQodyAqIDAuMjEpKSk7XG4gICAgY29uc3QgbGVmdENvbFggPSBwYWRYO1xuICAgIGNvbnN0IHJpZ2h0Q29sWCA9IHcgLSBwYWRYIC0gcmlnaHRDb2xXO1xuXG4gICAgY29uc3QgbWlkTGVmdCA9IGxlZnRDb2xYICsgbGVmdENvbFcgKyAoY29tcGFjdCA/IDEwIDogMTgpO1xuICAgIGNvbnN0IG1pZFJpZ2h0ID0gcmlnaHRDb2xYIC0gKGNvbXBhY3QgPyAxMCA6IDE4KTtcbiAgICBjb25zdCBjaGFtYmVyVyA9IE1hdGgubWF4KDIyMCwgbWlkUmlnaHQgLSBtaWRMZWZ0KTtcbiAgICBjb25zdCBjaGFtYmVyWCA9IG1pZExlZnQ7XG5cbiAgICBjb25zdCB1c2FibGVNaWRIID0gTWF0aC5tYXgoMTgwLCBoIC0gdG9wSHVkSCAtIGJvdHRvbUJhckggLSBwYWRZICogMiAtIDEyKTtcbiAgICBjb25zdCBzZWVzYXdIID0gY29tcGFjdCA/IE1hdGgucm91bmQodXNhYmxlTWlkSCAqIDAuMjkpIDogTWF0aC5yb3VuZCh1c2FibGVNaWRIICogMC4yNyk7XG4gICAgY29uc3QgY2hhbWJlckggPSBNYXRoLm1heCgxMTUsIHVzYWJsZU1pZEggLSBzZWVzYXdIIC0gKGNvbXBhY3QgPyAxNiA6IDI0KSk7XG4gICAgY29uc3QgY2hhbWJlclkgPSB0b3BIdWRIICsgcGFkWSArIChjb21wYWN0ID8gNiA6IDEwKTtcblxuICAgIGNvbnN0IHRvcFBpcGVZID0gY2hhbWJlclkgKyAxNDtcbiAgICBjb25zdCBib3R0b21QaXBlWSA9IGNoYW1iZXJZICsgY2hhbWJlckggLSAxNDtcbiAgICBjb25zdCBzZWVzYXdDZW50ZXJYID0gY2hhbWJlclggKyBjaGFtYmVyVyAvIDI7XG4gICAgY29uc3Qgc2Vlc2F3Q2VudGVyWSA9IGNoYW1iZXJZICsgY2hhbWJlckggKyBzZWVzYXdIICogMC41NiArIChjb21wYWN0ID8gNiA6IDEwKTtcbiAgICBjb25zdCBzZWVzYXdXID0gTWF0aC5taW4oY2hhbWJlclcgKiAwLjg4LCA0ODApO1xuXG4gICAgLy8gQm90dG9tIHRoZXJtYWwgc2xpZGVyIHRyYWNrXG4gICAgY29uc3QgdGVtcEJ0blcgPSBjb21wYWN0ID8gNjYgOiA4MjtcbiAgICBjb25zdCB0ZW1wVHJhY2tYID0gcGFkWCArIHRlbXBCdG5XICsgMTQ7XG4gICAgY29uc3QgdGVtcFRyYWNrVyA9IE1hdGgubWF4KDExMCwgTWF0aC5taW4oMjYwLCBNYXRoLnJvdW5kKHcgKiAwLjIzKSkpO1xuICAgIGNvbnN0IHRlbXBUcmFja1kgPSBoIC0gcGFkWSAtIGJvdHRvbUJhckggKiAwLjU7XG5cbiAgICB0aGlzLmxheW91dCA9IHtcbiAgICAgIHcsXG4gICAgICBoLFxuICAgICAgY29tcGFjdCxcbiAgICAgIHBhZFgsXG4gICAgICBwYWRZLFxuICAgICAgdG9wSHVkSCxcbiAgICAgIGJvdHRvbUJhckgsXG4gICAgICBsZWZ0Q29sWCxcbiAgICAgIGxlZnRDb2xXLFxuICAgICAgcmlnaHRDb2xYLFxuICAgICAgcmlnaHRDb2xXLFxuICAgICAgY2hhbWJlclgsXG4gICAgICBjaGFtYmVyWSxcbiAgICAgIGNoYW1iZXJXLFxuICAgICAgY2hhbWJlckgsXG4gICAgICB0b3BQaXBlWSxcbiAgICAgIGJvdHRvbVBpcGVZLFxuICAgICAgc2Vlc2F3Q2VudGVyWCxcbiAgICAgIHNlZXNhd0NlbnRlclksXG4gICAgICBzZWVzYXdXLFxuICAgICAgdGVtcFRyYWNrWCxcbiAgICAgIHRlbXBUcmFja1ksXG4gICAgICB0ZW1wVHJhY2tXLFxuICAgIH07XG5cbiAgICAvLyBTY2FsZSBiYWNrZHJvcCB0byBjb3ZlciB2aWV3cG9ydCBjbGVhbmx5XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMik7XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyAyMDQ4LCBoIC8gMTAyNCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgdGhpcy5mbGFzaE92ZXJsYXkuc2V0U2l6ZSh3LCBoKTtcblxuICAgIC8vIFRvcCBIVUQgcG9zaXRpb25pbmcgKGNsZWFyIG9mIG1vYmlsZSB0b3AtbGVmdCBob3N0IG1lbnUpXG4gICAgY29uc3QgcG9ydHJhaXRTYWZlT2Zmc2V0ID0gY29tcGFjdCAmJiBoIDwgNDUwID8gNDggOiAwO1xuICAgIGNvbnN0IHBvcnRTaXplID0gY29tcGFjdCA/IDQ0IDogNTg7XG4gICAgY29uc3QgcG9ydFggPSBwYWRYICsgcG9ydHJhaXRTYWZlT2Zmc2V0ICsgcG9ydFNpemUgLyAyICsgNDtcbiAgICBjb25zdCBwb3J0WSA9IHBhZFkgKyB0b3BIdWRIICogMC41O1xuICAgIHRoaXMuc3RyYXRlZ2lzdFBvcnRyYWl0LnNldFBvc2l0aW9uKHBvcnRYLCBwb3J0WSkuc2V0U2NhbGUocG9ydFNpemUgLyAyNTYpO1xuXG4gICAgdGhpcy5odWRQaGFzZVRleHRcbiAgICAgIC5zZXRQb3NpdGlvbihwb3J0WCArIHBvcnRTaXplIC8gMiArIDEwLCBwYWRZICsgKGNvbXBhY3QgPyA4IDogMTIpKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcpO1xuXG4gICAgLy8gQ2VudGVyIGVxdWF0aW9uIGJhbm5lclxuICAgIGNvbnN0IGNlbnRlclggPSBjaGFtYmVyWCArIGNoYW1iZXJXIC8gMjtcbiAgICB0aGlzLmh1ZEVxVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKGNlbnRlclgsIHBhZFkgKyAoY29tcGFjdCA/IDQgOiA4KSlcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzE1cHgnIDogJzIwcHgnKTtcbiAgICB0aGlzLmh1ZEVudGhhbHB5VGV4dFxuICAgICAgLnNldFBvc2l0aW9uKGNlbnRlclgsIHBhZFkgKyAoY29tcGFjdCA/IDIzIDogMzMpKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTBweCcgOiAnMTJweCcpO1xuXG4gICAgLy8gUmlnaHQgc3RhdHMgJiBtdXRlIGJ1dHRvblxuICAgIGNvbnN0IG11dGVXID0gY29tcGFjdCA/IDU0IDogNjI7XG4gICAgY29uc3QgbXV0ZVggPSB3IC0gcGFkWCAtIG11dGVXIC8gMjtcbiAgICBjb25zdCBtdXRlWSA9IHBhZFkgKyB0b3BIdWRIICogMC41O1xuICAgIHRoaXMubXV0ZUJ0blRleHQuc2V0UG9zaXRpb24obXV0ZVgsIG11dGVZKS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzEycHgnKTtcbiAgICB0aGlzLm11dGVCdG5ab25lLnNldFBvc2l0aW9uKG11dGVYLCBtdXRlWSkuc2V0U2l6ZShtdXRlVywgTWF0aC5tYXgoMzYsIHRvcEh1ZEggKiAwLjY1KSk7XG5cbiAgICBjb25zdCBzdGF0c1JpZ2h0WCA9IHcgLSBwYWRYIC0gbXV0ZVcgLSAxMjtcbiAgICB0aGlzLmh1ZFNjb3JlVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKHN0YXRzUmlnaHRYLCBwYWRZICsgKGNvbXBhY3QgPyA0IDogOCkpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxM3B4JyA6ICcxNnB4Jyk7XG4gICAgdGhpcy5odWRCb251c1RleHRcbiAgICAgIC5zZXRQb3NpdGlvbihzdGF0c1JpZ2h0WCwgcGFkWSArIChjb21wYWN0ID8gMjAgOiAyOCkpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMHB4JyA6ICcxMnB4Jyk7XG4gICAgdGhpcy5odWRUaW1lclRleHRcbiAgICAgIC5zZXRQb3NpdGlvbihzdGF0c1JpZ2h0WCAtIChjb21wYWN0ID8gOTIgOiAxMjQpLCBwYWRZICsgKGNvbXBhY3QgPyA0IDogOCkpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxM3B4JyA6ICcxNnB4Jyk7XG4gICAgdGhpcy5odWRDb250YWluVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKHN0YXRzUmlnaHRYIC0gKGNvbXBhY3QgPyA5MiA6IDEyNCksIHBhZFkgKyAoY29tcGFjdCA/IDIwIDogMjgpKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTBweCcgOiAnMTJweCcpO1xuXG4gICAgLy8gTGVmdCBDb2x1bW46IFJlYWN0YW50IFZhbHZlc1xuICAgIGNvbnN0IGxlZnRDeCA9IGxlZnRDb2xYICsgbGVmdENvbFcgLyAyO1xuICAgIGNvbnN0IGNvbFRvcCA9IGNoYW1iZXJZO1xuICAgIGNvbnN0IGNvbEJvdCA9IGNoYW1iZXJZICsgY2hhbWJlckggKyBzZWVzYXdIICogMC44NTtcbiAgICBjb25zdCBjb2xTcGFuID0gY29sQm90IC0gY29sVG9wO1xuICAgIGNvbnN0IHZhbHZlU2NhbGUgPSBjb21wYWN0ID8gMC4yIDogMC4zMTtcblxuICAgIHRoaXMubGVmdEhlYWRlclR4dC5zZXRQb3NpdGlvbihsZWZ0Q3gsIGNvbFRvcCArIDQpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpO1xuXG4gICAgY29uc3QgdjFZID0gY29sVG9wICsgY29sU3BhbiAqIChjb21wYWN0ID8gMC4yOSA6IDAuMzEpO1xuICAgIHRoaXMudmFsdmVSMVNwcml0ZS5zZXRQb3NpdGlvbihsZWZ0Q3gsIHYxWSkuc2V0U2NhbGUodmFsdmVTY2FsZSk7XG4gICAgdGhpcy52YWx2ZVIxWm9uZS5zZXRQb3NpdGlvbihsZWZ0Q3gsIHYxWSkuc2V0U2l6ZShNYXRoLm1heCg2NCwgbGVmdENvbFcgKiAwLjg1KSwgTWF0aC5tYXgoNjAsIGNvbFNwYW4gKiAwLjM2KSk7XG4gICAgdGhpcy52YWx2ZVIxTGFiZWwuc2V0UG9zaXRpb24obGVmdEN4LCB2MVkgKyAoY29tcGFjdCA/IDI1IDogNDIpKS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzE0cHgnKTtcbiAgICB0aGlzLnZhbHZlUjFDb3VudC5zZXRQb3NpdGlvbihsZWZ0Q3gsIHYxWSArIChjb21wYWN0ID8gMzggOiA1OSkpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTBweCcgOiAnMTJweCcpO1xuXG4gICAgY29uc3QgdjJZID0gY29sVG9wICsgY29sU3BhbiAqIChjb21wYWN0ID8gMC43MiA6IDAuNzQpO1xuICAgIHRoaXMudmFsdmVSMlNwcml0ZS5zZXRQb3NpdGlvbihsZWZ0Q3gsIHYyWSkuc2V0U2NhbGUodmFsdmVTY2FsZSk7XG4gICAgdGhpcy52YWx2ZVIyWm9uZS5zZXRQb3NpdGlvbihsZWZ0Q3gsIHYyWSkuc2V0U2l6ZShNYXRoLm1heCg2NCwgbGVmdENvbFcgKiAwLjg1KSwgTWF0aC5tYXgoNjAsIGNvbFNwYW4gKiAwLjM2KSk7XG4gICAgdGhpcy52YWx2ZVIyTGFiZWwuc2V0UG9zaXRpb24obGVmdEN4LCB2MlkgKyAoY29tcGFjdCA/IDI1IDogNDIpKS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzE0cHgnKTtcbiAgICB0aGlzLnZhbHZlUjJDb3VudC5zZXRQb3NpdGlvbihsZWZ0Q3gsIHYyWSArIChjb21wYWN0ID8gMzggOiA1OSkpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTBweCcgOiAnMTJweCcpO1xuXG4gICAgLy8gUmlnaHQgQ29sdW1uOiBQcmVzc3VyZSBDb250cm9scywgSGFydmVzdCBWYWx2ZSwgVHVyYm8gQ2F0YWx5c3RcbiAgICBjb25zdCByaWdodEN4ID0gcmlnaHRDb2xYICsgcmlnaHRDb2xXIC8gMjtcbiAgICB0aGlzLnJpZ2h0SGVhZGVyVHh0LnNldFBvc2l0aW9uKHJpZ2h0Q3gsIGNvbFRvcCArIDQpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpO1xuXG4gICAgLy8gUHJlc3N1cmUgcm93XG4gICAgY29uc3QgcHJlc3NZID0gY29sVG9wICsgY29sU3BhbiAqIChjb21wYWN0ID8gMC4xNiA6IDAuMTgpO1xuICAgIGNvbnN0IHBCdG5PZmYgPSBNYXRoLm1pbig1NCwgcmlnaHRDb2xXICogMC4zMik7XG4gICAgdGhpcy5wcmVzc1ZhbHVlVHh0LnNldFBvc2l0aW9uKHJpZ2h0Q3gsIHByZXNzWSkuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4Jyk7XG4gICAgdGhpcy5wcmVzc01pbnVzVHh0LnNldFBvc2l0aW9uKHJpZ2h0Q3ggLSBwQnRuT2ZmLCBwcmVzc1kpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMjBweCcgOiAnMjRweCcpO1xuICAgIHRoaXMucHJlc3NQbHVzVHh0LnNldFBvc2l0aW9uKHJpZ2h0Q3ggKyBwQnRuT2ZmLCBwcmVzc1kpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMjBweCcgOiAnMjRweCcpO1xuICAgIHRoaXMucHJlc3NNaW51c1pvbmUuc2V0UG9zaXRpb24ocmlnaHRDeCAtIHBCdG5PZmYsIHByZXNzWSkuc2V0U2l6ZSg0NCwgNDQpO1xuICAgIHRoaXMucHJlc3NQbHVzWm9uZS5zZXRQb3NpdGlvbihyaWdodEN4ICsgcEJ0bk9mZiwgcHJlc3NZKS5zZXRTaXplKDQ0LCA0NCk7XG5cbiAgICAvLyBQcm9kdWN0IEhhcnZlc3QgVmFsdmVcbiAgICBjb25zdCB2UHJvZFkgPSBjb2xUb3AgKyBjb2xTcGFuICogKGNvbXBhY3QgPyAwLjQxIDogMC40OCk7XG4gICAgdGhpcy52YWx2ZVByb2RTcHJpdGUuc2V0UG9zaXRpb24ocmlnaHRDeCwgdlByb2RZKS5zZXRTY2FsZShjb21wYWN0ID8gMC4xNzUgOiB2YWx2ZVNjYWxlICogMC45Mik7XG4gICAgdGhpcy52YWx2ZVByb2Rab25lLnNldFBvc2l0aW9uKHJpZ2h0Q3gsIHZQcm9kWSkuc2V0U2l6ZShNYXRoLm1heCg2NCwgcmlnaHRDb2xXICogMC44NSksIE1hdGgubWF4KDUyLCBjb2xTcGFuICogMC4yNykpO1xuICAgIHRoaXMudmFsdmVQcm9kTGFiZWwuc2V0UG9zaXRpb24ocmlnaHRDeCwgdlByb2RZICsgKGNvbXBhY3QgPyAyMSA6IDM5KSkuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMHB4JyA6ICcxM3B4Jyk7XG4gICAgdGhpcy52YWx2ZVByb2RDb3VudC5zZXRQb3NpdGlvbihyaWdodEN4LCB2UHJvZFkgKyAoY29tcGFjdCA/IDMzIDogNTUpKS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEwcHgnIDogJzEycHgnKTtcblxuICAgIC8vIFR1cmJvIENhdGFseXN0IENvcmVcbiAgICBjb25zdCBjYXRZID0gY29sVG9wICsgY29sU3BhbiAqIChjb21wYWN0ID8gMC43NyA6IDAuODEpO1xuICAgIGNvbnN0IGNhdFNjYWxlID0gY29tcGFjdCA/IDAuMTg1IDogMC4zMTtcbiAgICB0aGlzLmNhdGFseXN0QXVyYS5zZXRQb3NpdGlvbihyaWdodEN4LCBjYXRZKS5zZXRSYWRpdXMoY29tcGFjdCA/IDI0IDogNDApO1xuICAgIHRoaXMuY2F0YWx5c3RTcHJpdGUuc2V0UG9zaXRpb24ocmlnaHRDeCwgY2F0WSkuc2V0U2NhbGUoY2F0U2NhbGUpO1xuICAgIHRoaXMuY2F0YWx5c3Rab25lLnNldFBvc2l0aW9uKHJpZ2h0Q3gsIGNhdFkpLnNldFNpemUoTWF0aC5tYXgoNzIsIHJpZ2h0Q29sVyAqIDAuODgpLCBNYXRoLm1heCg1OCwgY29sU3BhbiAqIDAuMykpO1xuICAgIHRoaXMuY2F0YWx5c3RUaXRsZVR4dC5zZXRQb3NpdGlvbihyaWdodEN4LCBjYXRZICsgKGNvbXBhY3QgPyAyMyA6IDM5KSkuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMHB4JyA6ICcxM3B4Jyk7XG4gICAgdGhpcy5jYXRhbHlzdFN1YlR4dC5zZXRQb3NpdGlvbihyaWdodEN4LCBjYXRZICsgKGNvbXBhY3QgPyAzNSA6IDU1KSkuc2V0Rm9udFNpemUoY29tcGFjdCA/ICc5cHgnIDogJzEwcHgnKTtcblxuICAgIC8vIENoYW1iZXIgWWllbGQgT3ZlcmxheSAocG9zaXRpb25lZCBjbGVhbmx5IGJlbG93IHRoZSB0b3AgZmxvdyBwaXBlKVxuICAgIHRoaXMuY2hhbWJlcllpZWxkVHh0XG4gICAgICAuc2V0UG9zaXRpb24oY2hhbWJlclggKyBjaGFtYmVyVyAtIDE0LCBjaGFtYmVyWSArIChjb21wYWN0ID8gMjUgOiAyOCkpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxNHB4JyA6ICcxN3B4Jyk7XG4gICAgdGhpcy5jaGFtYmVyVGFyZ2V0VHh0XG4gICAgICAuc2V0UG9zaXRpb24oY2hhbWJlclggKyBjaGFtYmVyVyAtIDE0LCBjaGFtYmVyWSArIChjb21wYWN0ID8gNDEgOiA0OSkpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMHB4JyA6ICcxMXB4Jyk7XG5cbiAgICAvLyBCb3R0b20gVGhlcm1hbCAmIENvbW1zIEJhclxuICAgIGNvbnN0IGNvb2xYID0gcGFkWCArIHRlbXBCdG5XIC8gMjtcbiAgICBjb25zdCBoZWF0WCA9IHRlbXBUcmFja1ggKyB0ZW1wVHJhY2tXICsgMTQgKyB0ZW1wQnRuVyAvIDI7XG4gICAgdGhpcy50ZW1wQ29vbFR4dC5zZXRQb3NpdGlvbihjb29sWCwgdGVtcFRyYWNrWSkuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4Jyk7XG4gICAgdGhpcy50ZW1wQ29vbFpvbmUuc2V0UG9zaXRpb24oY29vbFgsIHRlbXBUcmFja1kpLnNldFNpemUodGVtcEJ0blcsIE1hdGgubWF4KDQwLCBib3R0b21CYXJIICogMC43MikpO1xuICAgIHRoaXMudGVtcEhlYXRUeHQuc2V0UG9zaXRpb24oaGVhdFgsIHRlbXBUcmFja1kpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcpO1xuICAgIHRoaXMudGVtcEhlYXRab25lLnNldFBvc2l0aW9uKGhlYXRYLCB0ZW1wVHJhY2tZKS5zZXRTaXplKHRlbXBCdG5XLCBNYXRoLm1heCg0MCwgYm90dG9tQmFySCAqIDAuNzIpKTtcbiAgICB0aGlzLnRlbXBUcmFja1pvbmUuc2V0UG9zaXRpb24odGVtcFRyYWNrWCArIHRlbXBUcmFja1cgLyAyLCB0ZW1wVHJhY2tZKS5zZXRTaXplKHRlbXBUcmFja1cgKyAxMiwgNDQpO1xuXG4gICAgY29uc3QgdGVtcFJlYWRvdXRYID0gaGVhdFggKyB0ZW1wQnRuVyAvIDIgKyAoY29tcGFjdCA/IDMyIDogNDIpO1xuICAgIHRoaXMudGVtcFZhbFR4dC5zZXRQb3NpdGlvbih0ZW1wUmVhZG91dFgsIHRlbXBUcmFja1kpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcpO1xuXG4gICAgY29uc3QgY29tbXNYID0gdGVtcFJlYWRvdXRYICsgKGNvbXBhY3QgPyAzNCA6IDQ0KTtcbiAgICBjb25zdCBjb21tc01heFcgPSBNYXRoLm1heCgxMjAsIHcgLSBwYWRYIC0gY29tbXNYIC0gMTApO1xuICAgIHRoaXMuY29tbXNUeHRcbiAgICAgIC5zZXRQb3NpdGlvbihjb21tc1gsIHRlbXBUcmFja1kpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JylcbiAgICAgIC5zZXRXb3JkV3JhcFdpZHRoKGNvbW1zTWF4VywgdHJ1ZSk7XG5cbiAgICAvLyBDZW50ZXIgb3ZlcmxheXMgJiBzY2FsZSB0byBmaXQgY2xlYW5seSBvbiBtb2JpbGVcbiAgICBjb25zdCBvdmVybGF5U2NhbGUgPSBNYXRoLm1pbigxLCAodyAtIDMyKSAvIDY0MCwgKGggLSAyNCkgLyA0MjApO1xuICAgIHRoaXMudGl0bGVDb250YWluZXIuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZShvdmVybGF5U2NhbGUpO1xuICAgIHRoaXMubW9kYWxDb250YWluZXIuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZShNYXRoLm1pbigxLCAodyAtIDMyKSAvIDU2MCwgKGggLSAyNCkgLyAzMTApKTtcblxuICAgIC8vIFJlcG9zaXRpb24gYWN0aXZlIGxlYWsgdmlzdWFsc1xuICAgIGZvciAoY29uc3QgbGVhayBvZiB0aGlzLnNpbS5sZWFrcykge1xuICAgICAgY29uc3QgdmlzID0gdGhpcy5sZWFrVmlzdWFscy5nZXQobGVhay5pZCk7XG4gICAgICBpZiAodmlzKSB7XG4gICAgICAgIGNvbnN0IGx4ID0gY2hhbWJlclggKyBjaGFtYmVyVyAqIGxlYWsubm9ybVg7XG4gICAgICAgIGNvbnN0IGx5ID0gbGVhay5waXBlID09PSAndG9wJyA/IHRvcFBpcGVZIDogYm90dG9tUGlwZVk7XG4gICAgICAgIHZpcy5jb250YWluZXIuc2V0UG9zaXRpb24obHgsIGx5KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldFBpc3RvbkJvdHRvbVkoKTogbnVtYmVyIHtcbiAgICBjb25zdCB0ID0gUGhhc2VyLk1hdGguQ2xhbXAoKHRoaXMuc2ltLnByZXNzdXJlQXRtIC0gMC41KSAvIDMuNSwgMCwgMSk7XG4gICAgcmV0dXJuIHRoaXMubGF5b3V0LmNoYW1iZXJZICsgdGhpcy5sYXlvdXQuY2hhbWJlckggKiAoMC4yMiArIHQgKiAwLjM2KTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY01vbGVjdWxlcyhyZXNldFBvc2l0aW9uczogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHRvdGFsQ29uYyA9IE1hdGgubWF4KDAuMSwgdGhpcy5zaW0ucjFDb25jICsgdGhpcy5zaW0ucjJDb25jICsgdGhpcy5zaW0ucHJvZENvbmMpO1xuICAgIGNvbnN0IHRhcmdldFRvdGFsID0gdGhpcy5sYXlvdXQuY29tcGFjdCA/IDMwIDogNDI7XG4gICAgY29uc3QgdGFyZ2V0UjEgPSBNYXRoLm1heCgyLCBNYXRoLnJvdW5kKCh0aGlzLnNpbS5yMUNvbmMgLyB0b3RhbENvbmMpICogdGFyZ2V0VG90YWwpKTtcbiAgICBjb25zdCB0YXJnZXRSMiA9IE1hdGgubWF4KDIsIE1hdGgucm91bmQoKHRoaXMuc2ltLnIyQ29uYyAvIHRvdGFsQ29uYykgKiB0YXJnZXRUb3RhbCkpO1xuICAgIGNvbnN0IHRhcmdldFByb2QgPSBNYXRoLm1heCgyLCB0YXJnZXRUb3RhbCAtIHRhcmdldFIxIC0gdGFyZ2V0UjIpO1xuXG4gICAgY29uc3QgcGlzdG9uWSA9IHRoaXMuZ2V0UGlzdG9uQm90dG9tWSgpO1xuICAgIGNvbnN0IG1pblggPSB0aGlzLmxheW91dC5jaGFtYmVyWCArIDE4O1xuICAgIGNvbnN0IG1heFggPSB0aGlzLmxheW91dC5jaGFtYmVyWCArIHRoaXMubGF5b3V0LmNoYW1iZXJXIC0gMTg7XG4gICAgY29uc3QgbWluWSA9IHBpc3RvblkgKyAxNDtcbiAgICBjb25zdCBtYXhZID0gdGhpcy5sYXlvdXQuY2hhbWJlclkgKyB0aGlzLmxheW91dC5jaGFtYmVySCAtIDE4O1xuXG4gICAgaWYgKHJlc2V0UG9zaXRpb25zIHx8IHRoaXMubW9sZWN1bGVzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy5tb2xlY3VsZXMgPSBbXTtcbiAgICAgIGNvbnN0IHNwYXduID0gKGtpbmQ6ICdyMScgfCAncjInIHwgJ3Byb2QnLCBjb3VudDogbnVtYmVyKSA9PiB7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgICAgIGNvbnN0IGFuZyA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgICAgICBjb25zdCBzcGQgPSA0NSArIE1hdGgucmFuZG9tKCkgKiA1NTtcbiAgICAgICAgICB0aGlzLm1vbGVjdWxlcy5wdXNoKHtcbiAgICAgICAgICAgIGtpbmQsXG4gICAgICAgICAgICB4OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4obWluWCwgbWF4WCksXG4gICAgICAgICAgICB5OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4obWluWSwgTWF0aC5tYXgobWluWSArIDEwLCBtYXhZKSksXG4gICAgICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkLFxuICAgICAgICAgICAgYW5nbGU6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgICAgIHZBbmdsZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0yLjIsIDIuMiksXG4gICAgICAgICAgICBmbGFzaDogMCxcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNwYXduKCdyMScsIHRhcmdldFIxKTtcbiAgICAgIHNwYXduKCdyMicsIHRhcmdldFIyKTtcbiAgICAgIHNwYXduKCdwcm9kJywgdGFyZ2V0UHJvZCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gU21vb3RobHkgY29udmVydCBtb2xlY3VsZXMgdG8gbWF0Y2ggY3VycmVudCBMZSBDaGF0ZWxpZXIgY291bnRzXG4gICAgY29uc3QgY291bnRLaW5kID0gKGs6ICdyMScgfCAncjInIHwgJ3Byb2QnKSA9PiB0aGlzLm1vbGVjdWxlcy5maWx0ZXIoKG0pID0+IG0ua2luZCA9PT0gaykubGVuZ3RoO1xuICAgIGNvbnN0IGNvbnZlcnRPbmUgPSAoZnJvbTogJ3IxJyB8ICdyMicgfCAncHJvZCcsIHRvOiAncjEnIHwgJ3IyJyB8ICdwcm9kJykgPT4ge1xuICAgICAgY29uc3QgbSA9IHRoaXMubW9sZWN1bGVzLmZpbmQoKGl0ZW0pID0+IGl0ZW0ua2luZCA9PT0gZnJvbSk7XG4gICAgICBpZiAobSkge1xuICAgICAgICBtLmtpbmQgPSB0bztcbiAgICAgICAgbS5mbGFzaCA9IDEuMDtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgY29uc3QgY3VyUHJvZCA9IGNvdW50S2luZCgncHJvZCcpO1xuICAgIGlmIChjdXJQcm9kIDwgdGFyZ2V0UHJvZCkge1xuICAgICAgY29uc3QgZG9ub3I6ICdyMScgfCAncjInID0gY291bnRLaW5kKCdyMScpID49IGNvdW50S2luZCgncjInKSA/ICdyMScgOiAncjInO1xuICAgICAgY29udmVydE9uZShkb25vciwgJ3Byb2QnKTtcbiAgICB9IGVsc2UgaWYgKGN1clByb2QgPiB0YXJnZXRQcm9kKSB7XG4gICAgICBjb25zdCBkZXN0OiAncjEnIHwgJ3IyJyA9IGNvdW50S2luZCgncjEnKSA8PSBjb3VudEtpbmQoJ3IyJykgPyAncjEnIDogJ3IyJztcbiAgICAgIGNvbnZlcnRPbmUoJ3Byb2QnLCBkZXN0KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUxlYWtWaXN1YWwobGVhazogUGlwZUxlYWspOiB2b2lkIHtcbiAgICBjb25zdCBseCA9IHRoaXMubGF5b3V0LmNoYW1iZXJYICsgdGhpcy5sYXlvdXQuY2hhbWJlclcgKiBsZWFrLm5vcm1YO1xuICAgIGNvbnN0IGx5ID0gbGVhay5waXBlID09PSAndG9wJyA/IHRoaXMubGF5b3V0LnRvcFBpcGVZIDogdGhpcy5sYXlvdXQuYm90dG9tUGlwZVk7XG5cbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIobHgsIGx5KS5zZXREZXB0aCgxNik7XG4gICAgY29uc3QgcmluZyA9IHRoaXMuYWRkLmNpcmNsZSgwLCAwLCAyOCwgMHhlZjQ0NDQsIDAuMjIpLnNldFN0cm9rZVN0eWxlKDMsIDB4Zjg3MTcxLCAwLjk1KTtcbiAgICBjb25zdCB3aGVlbCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICd2YWx2ZV93aGVlbCcpLnNldFNjYWxlKDAuMTgpLnNldFRpbnQoMHhmY2E1YTUpO1xuICAgIGNvbnN0IGJhZGdlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0zNCwgJ1RBUCBUTyBTRUFMIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYSBQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZWYyZjInLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjYjkxYzFjJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA2LCB5OiAyIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgaGl0Wm9uZSA9IHRoaXMuYWRkXG4gICAgICAuem9uZSgwLCAwLCA3NCwgNzQpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgaGl0Wm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNpbS5zZWFsTGVhayhsZWFrLmlkKTtcbiAgICB9KTtcblxuICAgIGNvbnRhaW5lci5hZGQoW3JpbmcsIHdoZWVsLCBiYWRnZSwgaGl0Wm9uZV0pO1xuICAgIHRoaXMubGVha1Zpc3VhbHMuc2V0KGxlYWsuaWQsIHsgbGVha0lkOiBsZWFrLmlkLCBjb250YWluZXIsIHJpbmcsIHdoZWVsLCBiYWRnZSwgaGl0Wm9uZSB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVtb3ZlTGVha1Zpc3VhbChsZWFrSWQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHZpcyA9IHRoaXMubGVha1Zpc3VhbHMuZ2V0KGxlYWtJZCk7XG4gICAgaWYgKCF2aXMpIHJldHVybjtcbiAgICB2aXMuY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICB0aGlzLmxlYWtWaXN1YWxzLmRlbGV0ZShsZWFrSWQpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckFsbExlYWtWaXN1YWxzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgdmlzIG9mIHRoaXMubGVha1Zpc3VhbHMudmFsdWVzKCkpIHtcbiAgICAgIHZpcy5jb250YWluZXIuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLmxlYWtWaXN1YWxzLmNsZWFyKCk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJHcmVlbkZsYXNoKGJvbnVzUHRzOiBudW1iZXIsIGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmdyZWVuRmxhc2hBbHBoYSA9IDAuMzQ7XG4gICAgdGhpcy5zZngucGxheSgnc2Z4X3N1Y2Nlc3MnLCAwLjQyKTtcbiAgICB0aGlzLnNwYXduQ2hhbWJlckJ1cnN0KDB4MzRkMzk5LCAxOCk7XG4gICAgY29uc3QgcG9wdXBZID0gTWF0aC5taW4oXG4gICAgICB0aGlzLmxheW91dC5jaGFtYmVyWSArIHRoaXMubGF5b3V0LmNoYW1iZXJIIC0gMzYsXG4gICAgICB0aGlzLmdldFBpc3RvbkJvdHRvbVkoKSArIDM0XG4gICAgKTtcbiAgICB0aGlzLnNwYXduUG9wdXAoXG4gICAgICB0aGlzLmxheW91dC5jaGFtYmVyWCArIHRoaXMubGF5b3V0LmNoYW1iZXJXIC8gMixcbiAgICAgIHBvcHVwWSxcbiAgICAgIGBFUVVJTElCUklVTSBZSUVMRCArJHtib251c1B0c30gKFx1MDBENyR7Y291bnR9KWAsXG4gICAgICAnIzZlZTdiNydcbiAgICApO1xuICAgIGlmIChuYXZpZ2F0b3IudmlicmF0ZSkgbmF2aWdhdG9yLnZpYnJhdGUoMTIpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkNoYW1iZXJCdXJzdChjb2xvcjogbnVtYmVyLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY3ggPSB0aGlzLmxheW91dC5jaGFtYmVyWCArIHRoaXMubGF5b3V0LmNoYW1iZXJXIC8gMjtcbiAgICBjb25zdCBjeSA9IHRoaXMubGF5b3V0LmNoYW1iZXJZICsgdGhpcy5sYXlvdXQuY2hhbWJlckggKiAwLjY7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzcGQgPSA0NSArIE1hdGgucmFuZG9tKCkgKiAxMzA7XG4gICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgeDogY3ggKyBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLXRoaXMubGF5b3V0LmNoYW1iZXJXICogMC4zLCB0aGlzLmxheW91dC5jaGFtYmVyVyAqIDAuMyksXG4gICAgICAgIHk6IGN5ICsgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0yNSwgMjUpLFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGQsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuNDUgKyBNYXRoLnJhbmRvbSgpICogMC4zNSxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHJhZGl1czogMi41ICsgTWF0aC5yYW5kb20oKSAqIDMuNSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Qb3B1cCh4OiBudW1iZXIsIHk6IG51bWJlciwgbGFiZWw6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCBsYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhIFBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IHRoaXMubGF5b3V0LmNvbXBhY3QgPyAnMTNweCcgOiAnMTZweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzA0MTAxOScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgyMik7XG4gICAgdGhpcy5wb3B1cHMucHVzaCh7IHRleHQ6IHR4dCwgdnk6IC00MiwgbGlmZTogMCwgbWF4TGlmZTogMS4wNSB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGFNczogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YU1zIC8gMTAwMCk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNpbS5zdGVwKGR0KTtcbiAgICB0aGlzLnN5bmNNb2xlY3VsZXMoZmFsc2UpO1xuXG4gICAgLy8gVXBkYXRlIGZsb3cgcHVsc2UgcGhhc2VcbiAgICBjb25zdCBhdmdSYXRlID0gTWF0aC5tYXgoMC4yNSwgKHRoaXMuc2ltLnJhdGVGd2QgKyB0aGlzLnNpbS5yYXRlUmV2KSAqIDAuNSk7XG4gICAgdGhpcy5waXBlRmxvd1BoYXNlICs9IGR0ICogKDEuMiArIE1hdGgubWluKDQuNSwgYXZnUmF0ZSAqIDAuNjUpKTtcblxuICAgIC8vIFVwZGF0ZSBtb2xlY3VsZSBwaHlzaWNzIGluc2lkZSBjb21wcmVzc2VkIGNoYW1iZXJcbiAgICBjb25zdCBwaXN0b25ZID0gdGhpcy5nZXRQaXN0b25Cb3R0b21ZKCk7XG4gICAgY29uc3QgbWluWCA9IHRoaXMubGF5b3V0LmNoYW1iZXJYICsgMTY7XG4gICAgY29uc3QgbWF4WCA9IHRoaXMubGF5b3V0LmNoYW1iZXJYICsgdGhpcy5sYXlvdXQuY2hhbWJlclcgLSAxNjtcbiAgICBjb25zdCBtaW5ZID0gcGlzdG9uWSArIDEyO1xuICAgIGNvbnN0IG1heFkgPSB0aGlzLmxheW91dC5jaGFtYmVyWSArIHRoaXMubGF5b3V0LmNoYW1iZXJIIC0gMTY7XG4gICAgY29uc3QgdGhlcm1hbE11bHQgPSAwLjU1ICsgKCh0aGlzLnNpbS50ZW1wQyAtIDE1MCkgLyA1NTApICogMS42NTtcbiAgICBjb25zdCBjYXRTcGVlZE11bHQgPSB0aGlzLnNpbS5jYXRhbHlzdEFjdGl2ZSA/IDEuNDUgOiAxLjA7XG5cbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tb2xlY3VsZXMpIHtcbiAgICAgIG0ueCArPSBtLnZ4ICogdGhlcm1hbE11bHQgKiBjYXRTcGVlZE11bHQgKiBkdDtcbiAgICAgIG0ueSArPSBtLnZ5ICogdGhlcm1hbE11bHQgKiBjYXRTcGVlZE11bHQgKiBkdDtcbiAgICAgIG0uYW5nbGUgKz0gbS52QW5nbGUgKiBkdDtcbiAgICAgIGlmIChtLmZsYXNoID4gMCkgbS5mbGFzaCA9IE1hdGgubWF4KDAsIG0uZmxhc2ggLSBkdCAqIDIuNSk7XG5cbiAgICAgIGlmIChtLnggPCBtaW5YKSB7XG4gICAgICAgIG0ueCA9IG1pblg7XG4gICAgICAgIG0udnggPSBNYXRoLmFicyhtLnZ4KTtcbiAgICAgIH0gZWxzZSBpZiAobS54ID4gbWF4WCkge1xuICAgICAgICBtLnggPSBtYXhYO1xuICAgICAgICBtLnZ4ID0gLU1hdGguYWJzKG0udngpO1xuICAgICAgfVxuICAgICAgaWYgKG0ueSA8IG1pblkpIHtcbiAgICAgICAgbS55ID0gbWluWTtcbiAgICAgICAgbS52eSA9IE1hdGguYWJzKG0udnkpO1xuICAgICAgfSBlbHNlIGlmIChtLnkgPiBtYXhZKSB7XG4gICAgICAgIG0ueSA9IG1heFk7XG4gICAgICAgIG0udnkgPSAtTWF0aC5hYnMobS52eSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3Bhd24gaGlzc2luZyBsZWFrIGdhcyBzcGFya3NcbiAgICBmb3IgKGNvbnN0IGxlYWsgb2YgdGhpcy5zaW0ubGVha3MpIHtcbiAgICAgIGNvbnN0IHZpcyA9IHRoaXMubGVha1Zpc3VhbHMuZ2V0KGxlYWsuaWQpO1xuICAgICAgaWYgKHZpcykge1xuICAgICAgICB2aXMud2hlZWwuYW5nbGUgKz0gZHQgKiAxNjA7XG4gICAgICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHRoaXMudGltZS5ub3cgKiAwLjAxNSkgKiAwLjIyO1xuICAgICAgICB2aXMucmluZy5zZXRTY2FsZShwdWxzZSk7XG4gICAgICB9XG4gICAgICBpZiAoTWF0aC5yYW5kb20oKSA8IDAuNDUpIHtcbiAgICAgICAgY29uc3QgbHggPSB0aGlzLmxheW91dC5jaGFtYmVyWCArIHRoaXMubGF5b3V0LmNoYW1iZXJXICogbGVhay5ub3JtWDtcbiAgICAgICAgY29uc3QgbHkgPSBsZWFrLnBpcGUgPT09ICd0b3AnID8gdGhpcy5sYXlvdXQudG9wUGlwZVkgOiB0aGlzLmxheW91dC5ib3R0b21QaXBlWTtcbiAgICAgICAgdGhpcy5zcGFya3MucHVzaCh7XG4gICAgICAgICAgeDogbHgsXG4gICAgICAgICAgeTogbHksXG4gICAgICAgICAgdng6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMzUsIDM1KSxcbiAgICAgICAgICB2eTogbGVhay5waXBlID09PSAndG9wJyA/IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtOTUsIC0zNSkgOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMzUsIDk1KSxcbiAgICAgICAgICBsaWZlOiAwLFxuICAgICAgICAgIG1heExpZmU6IDAuNDUsXG4gICAgICAgICAgY29sb3I6IDB4Zjg3MTcxLFxuICAgICAgICAgIHJhZGl1czogMy41LFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgc3BhcmtzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3BhcmtzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5zcGFya3NbaV07XG4gICAgICBzLmxpZmUgKz0gZHQ7XG4gICAgICBzLnggKz0gcy52eCAqIGR0O1xuICAgICAgcy55ICs9IHMudnkgKiBkdDtcbiAgICAgIGlmIChzLmxpZmUgPj0gcy5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMuc3BhcmtzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgcG9wdXBzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucG9wdXBzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wb3B1cHNbaV07XG4gICAgICBwLmxpZmUgKz0gZHQ7XG4gICAgICBwLnRleHQueSArPSBwLnZ5ICogZHQ7XG4gICAgICBwLnRleHQuc2V0QWxwaGEoTWF0aC5tYXgoMCwgMSAtIHAubGlmZSAvIHAubWF4TGlmZSkpO1xuICAgICAgaWYgKHAubGlmZSA+PSBwLm1heExpZmUpIHtcbiAgICAgICAgcC50ZXh0LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5wb3B1cHMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERlY2F5IGdyZWVuIHlpZWxkIGZsYXNoXG4gICAgaWYgKHRoaXMuZ3JlZW5GbGFzaEFscGhhID4gMCkge1xuICAgICAgdGhpcy5ncmVlbkZsYXNoQWxwaGEgPSBNYXRoLm1heCgwLCB0aGlzLmdyZWVuRmxhc2hBbHBoYSAtIGR0ICogMC45KTtcbiAgICB9XG4gICAgdGhpcy5mbGFzaE92ZXJsYXkuc2V0QWxwaGEodGhpcy5ncmVlbkZsYXNoQWxwaGEpO1xuXG4gICAgLy8gVXBkYXRlIHBpc3RvbiBzcHJpdGUgcG9zaXRpb25cbiAgICBjb25zdCBwaXN0b25TY2FsZSA9IE1hdGgubWluKCh0aGlzLmxheW91dC5jaGFtYmVyVyAtIDIyKSAvIDM2MCwgdGhpcy5sYXlvdXQuY29tcGFjdCA/IDAuNTUgOiAwLjc4KTtcbiAgICB0aGlzLnBpc3RvblNwcml0ZVxuICAgICAgLnNldFBvc2l0aW9uKHRoaXMubGF5b3V0LmNoYW1iZXJYICsgdGhpcy5sYXlvdXQuY2hhbWJlclcgLyAyLCBwaXN0b25ZICsgNClcbiAgICAgIC5zZXRTY2FsZShwaXN0b25TY2FsZSk7XG4gICAgdGhpcy5waXN0b25EcmFnWm9uZVxuICAgICAgLnNldFBvc2l0aW9uKHRoaXMubGF5b3V0LmNoYW1iZXJYICsgdGhpcy5sYXlvdXQuY2hhbWJlclcgLyAyLCBwaXN0b25ZICsgMTQpXG4gICAgICAuc2V0U2l6ZSh0aGlzLmxheW91dC5jaGFtYmVyVyAtIDE4LCA1Nik7XG5cbiAgICAvLyBDYXRhbHlzdCBhdXJhIGFuaW1hdGlvblxuICAgIGlmICh0aGlzLnNpbS5jYXRhbHlzdEFjdGl2ZSkge1xuICAgICAgY29uc3QgYSA9IDAuMjUgKyBNYXRoLnNpbih0aGlzLnRpbWUubm93ICogMC4wMDkpICogMC4xNDtcbiAgICAgIHRoaXMuY2F0YWx5c3RBdXJhLnNldEZpbGxTdHlsZSgweDEwYjk4MSwgYSkuc2V0U3Ryb2tlU3R5bGUoMiwgMHhmYmJmMjQsIDAuOSk7XG4gICAgICB0aGlzLmNhdGFseXN0U3ByaXRlLnNldFRpbnQoMHhkMWZhZTUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNhdGFseXN0QXVyYS5zZXRGaWxsU3R5bGUoMHgwZjE3MmEsIDAuMCkuc2V0U3Ryb2tlU3R5bGUoMCwgMHgwMDAwMDAsIDApO1xuICAgICAgdGhpcy5jYXRhbHlzdFNwcml0ZS5jbGVhclRpbnQoKTtcbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlclNjaGVtYXRpYygpO1xuICAgIHRoaXMudXBkYXRlSHVkVGV4dHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU2NoZW1hdGljKCk6IHZvaWQge1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBwID0gdGhpcy5zaW0ucGhhc2U7XG5cbiAgICAvLyAxLiBTdHJ1Y3R1cmFsIHBhbmVscyAmIGNoYW1iZXIgZnJhbWVcbiAgICBjb25zdCBzZyA9IHRoaXMuc2NoZW1hdGljR2Z4O1xuICAgIHNnLmNsZWFyKCk7XG5cbiAgICBjb25zdCBoZyA9IHRoaXMudG9wSHVkR2Z4O1xuICAgIGhnLmNsZWFyKCk7XG5cbiAgICAvLyBUb3AgSFVEIGJhY2tpbmcgcGxhdGUgKG9wYXF1ZSBlbm91Z2ggdG8gY2xlYW5seSBtYXNrIHBpc3RvbiByb2RzKVxuICAgIGhnLmZpbGxTdHlsZSgweDA3MTMxZiwgMC45Nyk7XG4gICAgaGcuZmlsbFJvdW5kZWRSZWN0KEwucGFkWCwgTC5wYWRZLCBMLncgLSBMLnBhZFggKiAyLCBMLnRvcEh1ZEgsIDEwKTtcbiAgICBoZy5saW5lU3R5bGUoMS41LCAweDIyZDNlZSwgMC41NSk7XG4gICAgaGcuc3Ryb2tlUm91bmRlZFJlY3QoTC5wYWRYLCBMLnBhZFksIEwudyAtIEwucGFkWCAqIDIsIEwudG9wSHVkSCwgMTApO1xuXG4gICAgLy8gU3RyYXRlZ2lzdCBwb3J0cmFpdCByaW5nXG4gICAgaGcubGluZVN0eWxlKDIsIDB4MzhiZGY4LCAwLjg1KTtcbiAgICBoZy5zdHJva2VDaXJjbGUodGhpcy5zdHJhdGVnaXN0UG9ydHJhaXQueCwgdGhpcy5zdHJhdGVnaXN0UG9ydHJhaXQueSwgTC5jb21wYWN0ID8gMjMgOiAzMCk7XG5cbiAgICAvLyBCYXRjaCBQcm9ncmVzcyBCYXIgaW5zaWRlIFRvcCBIVUQgY2VudGVyXG4gICAgY29uc3QgYmFyVyA9IE1hdGgubWluKDM0MCwgTC5jaGFtYmVyVyAqIDAuODUpO1xuICAgIGNvbnN0IGJhckggPSBMLmNvbXBhY3QgPyA4IDogMTA7XG4gICAgY29uc3QgYmFyWCA9IEwuY2hhbWJlclggKyBMLmNoYW1iZXJXIC8gMiAtIGJhclcgLyAyO1xuICAgIGNvbnN0IGJhclkgPSBMLnBhZFkgKyBMLnRvcEh1ZEggLSBiYXJIIC0gKEwuY29tcGFjdCA/IDcgOiAxMCk7XG4gICAgaGcuZmlsbFN0eWxlKDB4MGYyNTM4LCAxKTtcbiAgICBoZy5maWxsUm91bmRlZFJlY3QoYmFyWCwgYmFyWSwgYmFyVywgYmFySCwgNCk7XG4gICAgY29uc3QgZmlsbFcgPSBNYXRoLm1heCgwLCAodGhpcy5zaW0uYmF0Y2hQcm9ncmVzc1BjdCAvIDEwMCkgKiBiYXJXKTtcbiAgICBpZiAoZmlsbFcgPiAxKSB7XG4gICAgICBoZy5maWxsU3R5bGUodGhpcy5zaW0uaXNPcHRpbWFsWWllbGQgPyAweDM0ZDM5OSA6IDB4MzhiZGY4LCAxKTtcbiAgICAgIGhnLmZpbGxSb3VuZGVkUmVjdChiYXJYLCBiYXJZLCBmaWxsVywgYmFySCwgNCk7XG4gICAgfVxuICAgIGhnLmxpbmVTdHlsZSgxLCAweDY3ZThmOSwgMC40NSk7XG4gICAgaGcuc3Ryb2tlUm91bmRlZFJlY3QoYmFyWCwgYmFyWSwgYmFyVywgYmFySCwgNCk7XG5cbiAgICAvLyBNdXRlIGJ1dHRvbiBwbGF0ZVxuICAgIGhnLmZpbGxTdHlsZSgweDBkMjEzMywgMC45NSk7XG4gICAgaGcuZmlsbFJvdW5kZWRSZWN0KFxuICAgICAgdGhpcy5tdXRlQnRuWm9uZS54IC0gdGhpcy5tdXRlQnRuWm9uZS53aWR0aCAvIDIsXG4gICAgICB0aGlzLm11dGVCdG5ab25lLnkgLSB0aGlzLm11dGVCdG5ab25lLmhlaWdodCAvIDIsXG4gICAgICB0aGlzLm11dGVCdG5ab25lLndpZHRoLFxuICAgICAgdGhpcy5tdXRlQnRuWm9uZS5oZWlnaHQsXG4gICAgICA2XG4gICAgKTtcbiAgICBoZy5saW5lU3R5bGUoMS41LCB0aGlzLnNmeC5pc011dGVkKCkgPyAweGY4NzE3MSA6IDB4MzhiZGY4LCAwLjcpO1xuICAgIGhnLnN0cm9rZVJvdW5kZWRSZWN0KFxuICAgICAgdGhpcy5tdXRlQnRuWm9uZS54IC0gdGhpcy5tdXRlQnRuWm9uZS53aWR0aCAvIDIsXG4gICAgICB0aGlzLm11dGVCdG5ab25lLnkgLSB0aGlzLm11dGVCdG5ab25lLmhlaWdodCAvIDIsXG4gICAgICB0aGlzLm11dGVCdG5ab25lLndpZHRoLFxuICAgICAgdGhpcy5tdXRlQnRuWm9uZS5oZWlnaHQsXG4gICAgICA2XG4gICAgKTtcblxuICAgIC8vIExlZnQgJiBSaWdodCBDb250cm9sIENvbHVtbiBwbGF0ZXNcbiAgICBjb25zdCBjb2xIID0gTC5oIC0gTC50b3BIdWRIIC0gTC5ib3R0b21CYXJIIC0gTC5wYWRZICogMiAtIDE0O1xuICAgIHNnLmZpbGxTdHlsZSgweDA4MTUyMywgMC44Mik7XG4gICAgc2cuZmlsbFJvdW5kZWRSZWN0KEwubGVmdENvbFgsIEwuY2hhbWJlclksIEwubGVmdENvbFcsIGNvbEgsIDEwKTtcbiAgICBzZy5saW5lU3R5bGUoMS41LCAweDM4YmRmOCwgMC4zNSk7XG4gICAgc2cuc3Ryb2tlUm91bmRlZFJlY3QoTC5sZWZ0Q29sWCwgTC5jaGFtYmVyWSwgTC5sZWZ0Q29sVywgY29sSCwgMTApO1xuXG4gICAgc2cuZmlsbFN0eWxlKDB4MDgxNTIzLCAwLjgyKTtcbiAgICBzZy5maWxsUm91bmRlZFJlY3QoTC5yaWdodENvbFgsIEwuY2hhbWJlclksIEwucmlnaHRDb2xXLCBjb2xILCAxMCk7XG4gICAgc2cubGluZVN0eWxlKDEuNSwgMHgzNGQzOTksIDAuMzUpO1xuICAgIHNnLnN0cm9rZVJvdW5kZWRSZWN0KEwucmlnaHRDb2xYLCBMLmNoYW1iZXJZLCBMLnJpZ2h0Q29sVywgY29sSCwgMTApO1xuXG4gICAgLy8gUHJlc3N1cmUgLSAvICsgYnV0dG9uIHBsYXRlc1xuICAgIGZvciAoY29uc3Qgem9uZSBvZiBbdGhpcy5wcmVzc01pbnVzWm9uZSwgdGhpcy5wcmVzc1BsdXNab25lXSkge1xuICAgICAgc2cuZmlsbFN0eWxlKDB4MTAyOTNlLCAwLjk1KTtcbiAgICAgIHNnLmZpbGxSb3VuZGVkUmVjdCh6b25lLnggLSAxOCwgem9uZS55IC0gMTcsIDM2LCAzNCwgNik7XG4gICAgICBzZy5saW5lU3R5bGUoMS41LCAweDM4YmRmOCwgMC42NSk7XG4gICAgICBzZy5zdHJva2VSb3VuZGVkUmVjdCh6b25lLnggLSAxOCwgem9uZS55IC0gMTcsIDM2LCAzNCwgNik7XG4gICAgfVxuXG4gICAgLy8gUmVhY3RvciBDaGFtYmVyIEdsYXNzICYgVGhlcm1hbCBHbG93XG4gICAgY29uc3Qgbm9ybVQgPSBQaGFzZXIuTWF0aC5DbGFtcCgodGhpcy5zaW0udGVtcEMgLSAxNTApIC8gNTUwLCAwLCAxKTtcbiAgICBjb25zdCBjaGFtYmVyVGludCA9IG5vcm1UID4gMC41NSA/IDB4MjYxNTEwIDogbm9ybVQgPCAwLjM1ID8gMHgwOTFmMzAgOiAweDBiMWMyYTtcbiAgICBzZy5maWxsU3R5bGUoY2hhbWJlclRpbnQsIDAuODgpO1xuICAgIHNnLmZpbGxSb3VuZGVkUmVjdChMLmNoYW1iZXJYLCBMLmNoYW1iZXJZLCBMLmNoYW1iZXJXLCBMLmNoYW1iZXJILCAxMik7XG5cbiAgICAvLyBTdWJ0bGUgY29tcHJlc3NlZCB2b2x1bWUgdGludCBiZWxvdyBwaXN0b25cbiAgICBjb25zdCBwaXN0b25ZID0gdGhpcy5nZXRQaXN0b25Cb3R0b21ZKCk7XG4gICAgc2cuZmlsbFN0eWxlKHRoaXMuc2ltLmlzT3B0aW1hbFlpZWxkID8gMHgwNjRlM2IgOiAweDBjMjQzOCwgMC4zOCk7XG4gICAgc2cuZmlsbFJlY3QoXG4gICAgICBMLmNoYW1iZXJYICsgNCxcbiAgICAgIHBpc3RvblksXG4gICAgICBMLmNoYW1iZXJXIC0gOCxcbiAgICAgIE1hdGgubWF4KDAsIEwuY2hhbWJlclkgKyBMLmNoYW1iZXJIIC0gcGlzdG9uWSAtIDQpXG4gICAgKTtcblxuICAgIC8vIENoYW1iZXIgb3V0ZXIgcmltIChnbG93cyBlbWVyYWxkIHdoZW4gaGl0dGluZyB0YXJnZXQgeWllbGQhKVxuICAgIGNvbnN0IHJpbUNvbG9yID0gdGhpcy5zaW0ubGVha3MubGVuZ3RoID4gMCA/IDB4ZWY0NDQ0IDogdGhpcy5zaW0uaXNPcHRpbWFsWWllbGQgPyAweDM0ZDM5OSA6IDB4MjJkM2VlO1xuICAgIHNnLmxpbmVTdHlsZSh0aGlzLnNpbS5pc09wdGltYWxZaWVsZCA/IDMgOiAyLCByaW1Db2xvciwgMC45KTtcbiAgICBzZy5zdHJva2VSb3VuZGVkUmVjdChMLmNoYW1iZXJYLCBMLmNoYW1iZXJZLCBMLmNoYW1iZXJXLCBMLmNoYW1iZXJILCAxMik7XG5cbiAgICAvLyBCb3R0b20gQmFyIGJhY2tpbmcgcGxhdGVcbiAgICBjb25zdCBib3RZID0gTC5oIC0gTC5wYWRZIC0gTC5ib3R0b21CYXJIO1xuICAgIHNnLmZpbGxTdHlsZSgweDA3MTMxZiwgMC45KTtcbiAgICBzZy5maWxsUm91bmRlZFJlY3QoTC5wYWRYLCBib3RZLCBMLncgLSBMLnBhZFggKiAyLCBMLmJvdHRvbUJhckgsIDEwKTtcbiAgICBzZy5saW5lU3R5bGUoMS41LCAweDIyZDNlZSwgMC40KTtcbiAgICBzZy5zdHJva2VSb3VuZGVkUmVjdChMLnBhZFgsIGJvdFksIEwudyAtIEwucGFkWCAqIDIsIEwuYm90dG9tQmFySCwgMTApO1xuXG4gICAgLy8gQ29vbCAvIEhlYXQgYnV0dG9uc1xuICAgIHNnLmZpbGxTdHlsZSgweDBjMmM0NCwgMC45NSk7XG4gICAgc2cuZmlsbFJvdW5kZWRSZWN0KFxuICAgICAgdGhpcy50ZW1wQ29vbFpvbmUueCAtIHRoaXMudGVtcENvb2xab25lLndpZHRoIC8gMixcbiAgICAgIHRoaXMudGVtcENvb2xab25lLnkgLSAxOCxcbiAgICAgIHRoaXMudGVtcENvb2xab25lLndpZHRoLFxuICAgICAgMzYsXG4gICAgICA3XG4gICAgKTtcbiAgICBzZy5saW5lU3R5bGUoMS41LCAweDM4YmRmOCwgMC44KTtcbiAgICBzZy5zdHJva2VSb3VuZGVkUmVjdChcbiAgICAgIHRoaXMudGVtcENvb2xab25lLnggLSB0aGlzLnRlbXBDb29sWm9uZS53aWR0aCAvIDIsXG4gICAgICB0aGlzLnRlbXBDb29sWm9uZS55IC0gMTgsXG4gICAgICB0aGlzLnRlbXBDb29sWm9uZS53aWR0aCxcbiAgICAgIDM2LFxuICAgICAgN1xuICAgICk7XG5cbiAgICBzZy5maWxsU3R5bGUoMHgzYTFjMGQsIDAuOTUpO1xuICAgIHNnLmZpbGxSb3VuZGVkUmVjdChcbiAgICAgIHRoaXMudGVtcEhlYXRab25lLnggLSB0aGlzLnRlbXBIZWF0Wm9uZS53aWR0aCAvIDIsXG4gICAgICB0aGlzLnRlbXBIZWF0Wm9uZS55IC0gMTgsXG4gICAgICB0aGlzLnRlbXBIZWF0Wm9uZS53aWR0aCxcbiAgICAgIDM2LFxuICAgICAgN1xuICAgICk7XG4gICAgc2cubGluZVN0eWxlKDEuNSwgMHhmYjkyM2MsIDAuOCk7XG4gICAgc2cuc3Ryb2tlUm91bmRlZFJlY3QoXG4gICAgICB0aGlzLnRlbXBIZWF0Wm9uZS54IC0gdGhpcy50ZW1wSGVhdFpvbmUud2lkdGggLyAyLFxuICAgICAgdGhpcy50ZW1wSGVhdFpvbmUueSAtIDE4LFxuICAgICAgdGhpcy50ZW1wSGVhdFpvbmUud2lkdGgsXG4gICAgICAzNixcbiAgICAgIDdcbiAgICApO1xuXG4gICAgLy8gVGhlcm1hbCBzbGlkZXIgdHJhY2sgKyBrbm9iXG4gICAgc2cuZmlsbFN0eWxlKDB4MTMyNjM4LCAxKTtcbiAgICBzZy5maWxsUm91bmRlZFJlY3QoTC50ZW1wVHJhY2tYLCBMLnRlbXBUcmFja1kgLSA2LCBMLnRlbXBUcmFja1csIDEyLCA2KTtcbiAgICBjb25zdCBrbm9iWCA9IEwudGVtcFRyYWNrWCArIG5vcm1UICogTC50ZW1wVHJhY2tXO1xuICAgIHNnLmZpbGxTdHlsZShub3JtVCA8IDAuNDUgPyAweDM4YmRmOCA6IG5vcm1UID4gMC42NSA/IDB4ZmI5MjNjIDogMHhmYmJmMjQsIDEpO1xuICAgIHNnLmZpbGxSb3VuZGVkUmVjdChMLnRlbXBUcmFja1gsIEwudGVtcFRyYWNrWSAtIDYsIE1hdGgubWF4KDgsIGtub2JYIC0gTC50ZW1wVHJhY2tYKSwgMTIsIDYpO1xuICAgIHNnLmZpbGxTdHlsZSgweGY4ZmFmYywgMSk7XG4gICAgc2cuZmlsbENpcmNsZShrbm9iWCwgTC50ZW1wVHJhY2tZLCAxMCk7XG4gICAgc2cubGluZVN0eWxlKDIsIDB4MGYxNzJhLCAxKTtcbiAgICBzZy5zdHJva2VDaXJjbGUoa25vYlgsIEwudGVtcFRyYWNrWSwgMTApO1xuXG4gICAgLy8gMi4gRHVhbCBQdWxzaW5nIEZsb3cgUGlwZXMgKFRvcCA9IEZvcndhcmQgY3lhbi1lbWVyYWxkLCBCb3R0b20gPSBSZXZlcnNlIGFtYmVyKVxuICAgIGNvbnN0IHBnID0gdGhpcy5waXBlR2Z4O1xuICAgIHBnLmNsZWFyKCk7XG5cbiAgICBjb25zdCBwaXBlTGVmdCA9IEwubGVmdENvbFggKyBMLmxlZnRDb2xXIC0gNDtcbiAgICBjb25zdCBwaXBlUmlnaHQgPSBMLnJpZ2h0Q29sWCArIDQ7XG4gICAgY29uc3QgcGlwZVNwYW4gPSBwaXBlUmlnaHQgLSBwaXBlTGVmdDtcblxuICAgIC8vIFRvcCBwaXBlIGNhc2luZ1xuICAgIHBnLmZpbGxTdHlsZSgweDBmMjUzNiwgMC45NSk7XG4gICAgcGcuZmlsbFJlY3QocGlwZUxlZnQsIEwudG9wUGlwZVkgLSA3LCBwaXBlU3BhbiwgMTQpO1xuICAgIHBnLmxpbmVTdHlsZSgxLjUsIDB4MzhiZGY4LCAwLjc1KTtcbiAgICBwZy5zdHJva2VSZWN0KHBpcGVMZWZ0LCBMLnRvcFBpcGVZIC0gNywgcGlwZVNwYW4sIDE0KTtcblxuICAgIC8vIEJvdHRvbSBwaXBlIGNhc2luZ1xuICAgIHBnLmZpbGxTdHlsZSgweDFjMWIxOCwgMC45NSk7XG4gICAgcGcuZmlsbFJlY3QocGlwZUxlZnQsIEwuYm90dG9tUGlwZVkgLSA3LCBwaXBlU3BhbiwgMTQpO1xuICAgIHBnLmxpbmVTdHlsZSgxLjUsIDB4ZmJiZjI0LCAwLjcpO1xuICAgIHBnLnN0cm9rZVJlY3QocGlwZUxlZnQsIEwuYm90dG9tUGlwZVkgLSA3LCBwaXBlU3BhbiwgMTQpO1xuXG4gICAgLy8gQW5pbWF0ZWQgcHVsc2luZyBlbmVyZ3kgYmVhZHMgYWxvbmcgdG9wIHBpcGUgKGxlZnQgLT4gcmlnaHQpXG4gICAgY29uc3Qgc2VnQ291bnQgPSAxMjtcbiAgICBjb25zdCBmd2RBbHBoYSA9IFBoYXNlci5NYXRoLkNsYW1wKDAuMzUgKyB0aGlzLnNpbS5yYXRlRndkICogMC4yNSwgMC4zNSwgMS4wKTtcbiAgICBjb25zdCByZXZBbHBoYSA9IFBoYXNlci5NYXRoLkNsYW1wKDAuMzUgKyB0aGlzLnNpbS5yYXRlUmV2ICogMC4yNSwgMC4zNSwgMS4wKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNlZ0NvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGZOb3JtID0gKChpIC8gc2VnQ291bnQpICsgdGhpcy5waXBlRmxvd1BoYXNlICogMC4xNCkgJSAxO1xuICAgICAgY29uc3QgZnggPSBwaXBlTGVmdCArIGZOb3JtICogcGlwZVNwYW47XG4gICAgICBwZy5maWxsU3R5bGUodGhpcy5zaW0uY2F0YWx5c3RBY3RpdmUgPyAweDZlZTdiNyA6IDB4MzhiZGY4LCBmd2RBbHBoYSk7XG4gICAgICBwZy5maWxsUm91bmRlZFJlY3QoZnggLSAxMCwgTC50b3BQaXBlWSAtIDMsIDIwLCA2LCAzKTtcblxuICAgICAgY29uc3Qgck5vcm0gPSAxIC0gKCgoaSAvIHNlZ0NvdW50KSArIHRoaXMucGlwZUZsb3dQaGFzZSAqIDAuMTIpICUgMSk7XG4gICAgICBjb25zdCByeCA9IHBpcGVMZWZ0ICsgck5vcm0gKiBwaXBlU3BhbjtcbiAgICAgIHBnLmZpbGxTdHlsZSgweGZiYmYyNCwgcmV2QWxwaGEpO1xuICAgICAgcGcuZmlsbFJvdW5kZWRSZWN0KHJ4IC0gOSwgTC5ib3R0b21QaXBlWSAtIDMsIDE4LCA2LCAzKTtcbiAgICB9XG5cbiAgICAvLyAzLiBDb2xvci1jb2RlZCBNb2xlY3VsZSBDbG91ZHMgaW5zaWRlIGNoYW1iZXJcbiAgICBjb25zdCBtZyA9IHRoaXMubW9sZWN1bGVHZng7XG4gICAgbWcuY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tb2xlY3VsZXMpIHtcbiAgICAgIGNvbnN0IHNwZWMgPSBtLmtpbmQgPT09ICdyMScgPyBwLnJlYWN0YW50MSA6IG0ua2luZCA9PT0gJ3IyJyA/IHAucmVhY3RhbnQyIDogcC5wcm9kdWN0O1xuICAgICAgY29uc3QgciA9IEwuY29tcGFjdCA/IHNwZWMucmFkaXVzICogMC44IDogc3BlYy5yYWRpdXM7XG5cbiAgICAgIC8vIFNvZnQgZ2xvdyBoYWxvXG4gICAgICBtZy5maWxsU3R5bGUoc3BlYy5jb2xvciwgbS5mbGFzaCA+IDAgPyAwLjUgOiAwLjIpO1xuICAgICAgbWcuZmlsbENpcmNsZShtLngsIG0ueSwgciAqICgxLjUgKyBtLmZsYXNoICogMC43KSk7XG5cbiAgICAgIC8vIE11bHRpLWF0b20gYm9uZGVkIGdlb21ldHJ5XG4gICAgICBpZiAoc3BlYy5hdG9tQ291bnQgPT09IDIpIHtcbiAgICAgICAgY29uc3QgZHggPSBNYXRoLmNvcyhtLmFuZ2xlKSAqIChyICogMC41NSk7XG4gICAgICAgIGNvbnN0IGR5ID0gTWF0aC5zaW4obS5hbmdsZSkgKiAociAqIDAuNTUpO1xuICAgICAgICBtZy5maWxsU3R5bGUoc3BlYy5jb2xvciwgMC45NSk7XG4gICAgICAgIG1nLmZpbGxDaXJjbGUobS54IC0gZHgsIG0ueSAtIGR5LCByICogMC42Mik7XG4gICAgICAgIG1nLmZpbGxDaXJjbGUobS54ICsgZHgsIG0ueSArIGR5LCByICogMC42Mik7XG4gICAgICAgIG1nLmZpbGxTdHlsZSgweGZmZmZmZiwgMC40NSk7XG4gICAgICAgIG1nLmZpbGxDaXJjbGUobS54IC0gZHggLSAxLjUsIG0ueSAtIGR5IC0gMS41LCByICogMC4yMik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBDZW50cmFsIGF0b20gKyBzYXRlbGxpdGUgYm9uZGVkIGF0b21zIChOSDMsIFNPMywgRHllLCBDSDNPSClcbiAgICAgICAgbWcuZmlsbFN0eWxlKHNwZWMuY29sb3IsIDAuOTYpO1xuICAgICAgICBtZy5maWxsQ2lyY2xlKG0ueCwgbS55LCByICogMC43Mik7XG4gICAgICAgIGNvbnN0IHNhdENvdW50ID0gTWF0aC5taW4oMywgc3BlYy5hdG9tQ291bnQgLSAxKTtcbiAgICAgICAgZm9yIChsZXQgcyA9IDA7IHMgPCBzYXRDb3VudDsgcysrKSB7XG4gICAgICAgICAgY29uc3Qgc2EgPSBtLmFuZ2xlICsgKHMgKiBNYXRoLlBJICogMikgLyBzYXRDb3VudDtcbiAgICAgICAgICBjb25zdCBzeCA9IG0ueCArIE1hdGguY29zKHNhKSAqIChyICogMC44Mik7XG4gICAgICAgICAgY29uc3Qgc3kgPSBtLnkgKyBNYXRoLnNpbihzYSkgKiAociAqIDAuODIpO1xuICAgICAgICAgIG1nLmZpbGxTdHlsZSgweGUyZThmMCwgMC45Mik7XG4gICAgICAgICAgbWcuZmlsbENpcmNsZShzeCwgc3ksIHIgKiAwLjM2KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIEVxdWlsaWJyaXVtIFNlZXNhdyAmIEZvcndhcmQvUmV2ZXJzZSBSYXRlIEFycm93c1xuICAgIGNvbnN0IGVnID0gdGhpcy5zZWVzYXdHZng7XG4gICAgZWcuY2xlYXIoKTtcbiAgICBjb25zdCBjeCA9IEwuc2Vlc2F3Q2VudGVyWDtcbiAgICBjb25zdCBjeSA9IEwuc2Vlc2F3Q2VudGVyWTtcbiAgICBjb25zdCBoYWxmVyA9IEwuc2Vlc2F3VyAqIDAuNTtcbiAgICBjb25zdCBhbmcgPSB0aGlzLnNpbS5zZWVzYXdBbmdsZTtcblxuICAgIC8vIEZ1bGNydW0gdHJpYW5nbGVcbiAgICBlZy5maWxsU3R5bGUoMHgxZTNhNTIsIDAuOTUpO1xuICAgIGVnLmZpbGxUcmlhbmdsZShjeCwgY3kgKyAyLCBjeCAtIDE4LCBjeSArIDI2LCBjeCArIDE4LCBjeSArIDI2KTtcbiAgICBlZy5saW5lU3R5bGUoMS41LCAweDM4YmRmOCwgMC44NSk7XG4gICAgZWcuc3Ryb2tlVHJpYW5nbGUoY3gsIGN5ICsgMiwgY3ggLSAxOCwgY3kgKyAyNiwgY3ggKyAxOCwgY3kgKyAyNik7XG5cbiAgICAvLyBUaWx0aW5nIGJlYW0gZW5kcG9pbnRzXG4gICAgY29uc3QgbHggPSBjeCAtIE1hdGguY29zKGFuZykgKiBoYWxmVztcbiAgICBjb25zdCBseSA9IGN5IC0gTWF0aC5zaW4oYW5nKSAqIGhhbGZXO1xuICAgIGNvbnN0IHJ4ID0gY3ggKyBNYXRoLmNvcyhhbmcpICogaGFsZlc7XG4gICAgY29uc3QgcnkgPSBjeSArIE1hdGguc2luKGFuZykgKiBoYWxmVztcblxuICAgIC8vIEJlYW0gYmFyXG4gICAgZWcubGluZVN0eWxlKDcsIDB4MzM0MTU1LCAxKTtcbiAgICBlZy5saW5lQmV0d2VlbihseCwgbHksIHJ4LCByeSk7XG4gICAgZWcubGluZVN0eWxlKDIuNSwgdGhpcy5zaW0uaXNPcHRpbWFsWWllbGQgPyAweDM0ZDM5OSA6IDB4MzhiZGY4LCAwLjk1KTtcbiAgICBlZy5saW5lQmV0d2VlbihseCwgbHksIHJ4LCByeSk7XG5cbiAgICAvLyBGdWxjcnVtIHBpdm90IHBpblxuICAgIGVnLmZpbGxTdHlsZSgweDY3ZThmOSwgMSk7XG4gICAgZWcuZmlsbENpcmNsZShjeCwgY3ksIDYpO1xuXG4gICAgLy8gTGVmdCAoUmVhY3RhbnQpICYgUmlnaHQgKFByb2R1Y3QpIFRyYXkgUGxhdGVzXG4gICAgZWcuZmlsbFN0eWxlKDB4MGUyYTQyLCAwLjk1KTtcbiAgICBlZy5maWxsUm91bmRlZFJlY3QobHggLSA0NCwgbHkgLSAxNiwgODgsIDIyLCA1KTtcbiAgICBlZy5saW5lU3R5bGUoMS41LCAweDM4YmRmOCwgMC44NSk7XG4gICAgZWcuc3Ryb2tlUm91bmRlZFJlY3QobHggLSA0NCwgbHkgLSAxNiwgODgsIDIyLCA1KTtcblxuICAgIGVnLmZpbGxTdHlsZSgweDBiMmYyNiwgMC45NSk7XG4gICAgZWcuZmlsbFJvdW5kZWRSZWN0KHJ4IC0gNDQsIHJ5IC0gMTYsIDg4LCAyMiwgNSk7XG4gICAgZWcubGluZVN0eWxlKDEuNSwgMHgzNGQzOTksIDAuOSk7XG4gICAgZWcuc3Ryb2tlUm91bmRlZFJlY3QocnggLSA0NCwgcnkgLSAxNiwgODgsIDIyLCA1KTtcblxuICAgIHRoaXMuc2Vlc2F3TGVmdFRyYXlUeHQuc2V0UG9zaXRpb24obHgsIGx5IC0gNSk7XG4gICAgdGhpcy5zZWVzYXdSaWdodFRyYXlUeHQuc2V0UG9zaXRpb24ocngsIHJ5IC0gNSk7XG5cbiAgICAvLyBGb3J3YXJkIFJhdGUgQXJyb3cgKFRvcCwgcG9pbnRpbmcgUklHSFQgLT4pXG4gICAgY29uc3QgZndkTGVuID0gUGhhc2VyLk1hdGguQ2xhbXAoNDQgKyB0aGlzLnNpbS5yYXRlRndkICogMzIsIDQ2LCBoYWxmVyAqIDAuNzgpO1xuICAgIGNvbnN0IGZ3ZFRoaWNrID0gUGhhc2VyLk1hdGguQ2xhbXAoMyArIHRoaXMuc2ltLnJhdGVGd2QgKiAxLjgsIDMsIDkpO1xuICAgIGNvbnN0IGZ3ZFkgPSBjeSAtIChMLmNvbXBhY3QgPyAyMiA6IDI2KTtcbiAgICBlZy5saW5lU3R5bGUoZndkVGhpY2ssIDB4MzRkMzk5LCAwLjk1KTtcbiAgICBlZy5saW5lQmV0d2VlbihjeCAtIGZ3ZExlbiAqIDAuNSwgZndkWSwgY3ggKyBmd2RMZW4gKiAwLjUgLSA4LCBmd2RZKTtcbiAgICBlZy5maWxsU3R5bGUoMHgzNGQzOTksIDEpO1xuICAgIGVnLmZpbGxUcmlhbmdsZShcbiAgICAgIGN4ICsgZndkTGVuICogMC41ICsgNCxcbiAgICAgIGZ3ZFksXG4gICAgICBjeCArIGZ3ZExlbiAqIDAuNSAtIDEwLFxuICAgICAgZndkWSAtIDcsXG4gICAgICBjeCArIGZ3ZExlbiAqIDAuNSAtIDEwLFxuICAgICAgZndkWSArIDdcbiAgICApO1xuICAgIHRoaXMuc2Vlc2F3RndkVHh0LnNldFBvc2l0aW9uKGN4LCBmd2RZIC0gKEwuY29tcGFjdCA/IDExIDogMTMpKTtcblxuICAgIC8vIFJldmVyc2UgUmF0ZSBBcnJvdyAoQm90dG9tLCBwb2ludGluZyBMRUZUIDwtKVxuICAgIGNvbnN0IHJldkxlbiA9IFBoYXNlci5NYXRoLkNsYW1wKDQ0ICsgdGhpcy5zaW0ucmF0ZVJldiAqIDMyLCA0NiwgaGFsZlcgKiAwLjc4KTtcbiAgICBjb25zdCByZXZUaGljayA9IFBoYXNlci5NYXRoLkNsYW1wKDMgKyB0aGlzLnNpbS5yYXRlUmV2ICogMS44LCAzLCA5KTtcbiAgICBjb25zdCByZXZZID0gY3kgKyAoTC5jb21wYWN0ID8gMjIgOiAyNik7XG4gICAgZWcubGluZVN0eWxlKHJldlRoaWNrLCAweGZiYmYyNCwgMC45NSk7XG4gICAgZWcubGluZUJldHdlZW4oY3ggKyByZXZMZW4gKiAwLjUsIHJldlksIGN4IC0gcmV2TGVuICogMC41ICsgOCwgcmV2WSk7XG4gICAgZWcuZmlsbFN0eWxlKDB4ZmJiZjI0LCAxKTtcbiAgICBlZy5maWxsVHJpYW5nbGUoXG4gICAgICBjeCAtIHJldkxlbiAqIDAuNSAtIDQsXG4gICAgICByZXZZLFxuICAgICAgY3ggLSByZXZMZW4gKiAwLjUgKyAxMCxcbiAgICAgIHJldlkgLSA3LFxuICAgICAgY3ggLSByZXZMZW4gKiAwLjUgKyAxMCxcbiAgICAgIHJldlkgKyA3XG4gICAgKTtcbiAgICB0aGlzLnNlZXNhd1JldlR4dC5zZXRQb3NpdGlvbihjeCwgcmV2WSArIChMLmNvbXBhY3QgPyAxMSA6IDEzKSk7XG5cbiAgICAvLyA1LiBTcGFya3MgVkZYXG4gICAgY29uc3QgZmcgPSB0aGlzLmZ4R2Z4O1xuICAgIGZnLmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3BhcmtzKSB7XG4gICAgICBjb25zdCBhID0gTWF0aC5tYXgoMCwgMSAtIHMubGlmZSAvIHMubWF4TGlmZSk7XG4gICAgICBmZy5maWxsU3R5bGUocy5jb2xvciwgYSk7XG4gICAgICBmZy5maWxsQ2lyY2xlKHMueCwgcy55LCBzLnJhZGl1cyAqIGEpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlSHVkVGV4dHMoKTogdm9pZCB7XG4gICAgY29uc3QgcCA9IHRoaXMuc2ltLnBoYXNlO1xuICAgIGNvbnN0IHNob3J0VGl0bGUgPSBwLnRpdGxlLnNwbGl0KCcgJylbMF0udG9VcHBlckNhc2UoKTtcbiAgICB0aGlzLmh1ZFBoYXNlVGV4dC5zZXRUZXh0KFxuICAgICAgdGhpcy5sYXlvdXQuY29tcGFjdCA/IGAke3AuY29kZX1cXG4ke3Nob3J0VGl0bGV9YCA6IGAke3AuY29kZX0gXHUyMDIyICR7cC50aXRsZS50b1VwcGVyQ2FzZSgpfWBcbiAgICApO1xuICAgIHRoaXMuaHVkRXFUZXh0LnNldFRleHQocC5lcXVhdGlvbkRpc3BsYXkpO1xuICAgIHRoaXMuaHVkRW50aGFscHlUZXh0XG4gICAgICAuc2V0VGV4dChgJHtwLmRlbHRhSFRleHR9ICBcdTIwMjIgIEJBVENIICR7TWF0aC5yb3VuZCh0aGlzLnNpbS5iYXRjaFByb2dyZXNzUGN0KX0lYClcbiAgICAgIC5zZXRDb2xvcihwLmVudGhhbHB5VHlwZSA9PT0gJ2V4b3RoZXJtaWMnID8gJyNmYmJmMjQnIDogJyMzOGJkZjgnKTtcblxuICAgIHRoaXMuaHVkU2NvcmVUZXh0LnNldFRleHQoYFNDT1JFICR7TWF0aC5yb3VuZCh0aGlzLnNpbS5zY29yZSl9YCk7XG4gICAgdGhpcy5odWRCb251c1RleHQuc2V0VGV4dChgQk9OVVMgXHUwMEQ3JHt0aGlzLnNpbS55aWVsZEJvbnVzQ291bnR9YCk7XG5cbiAgICBjb25zdCBzZWNzID0gTWF0aC5jZWlsKHRoaXMuc2ltLnRpbWVSZW1haW5pbmdTZWMpO1xuICAgIGNvbnN0IG1tID0gTWF0aC5mbG9vcihzZWNzIC8gNjApO1xuICAgIGNvbnN0IHNzID0gc2VjcyAlIDYwO1xuICAgIHRoaXMuaHVkVGltZXJUZXh0XG4gICAgICAuc2V0VGV4dChgJHtTdHJpbmcobW0pLnBhZFN0YXJ0KDIsICcwJyl9OiR7U3RyaW5nKHNzKS5wYWRTdGFydCgyLCAnMCcpfWApXG4gICAgICAuc2V0Q29sb3Ioc2VjcyA8PSAxNSA/ICcjZjg3MTcxJyA6ICcjMzhiZGY4Jyk7XG4gICAgdGhpcy5odWRDb250YWluVGV4dFxuICAgICAgLnNldFRleHQoYFNFQUwgJHtNYXRoLnJvdW5kKHRoaXMuc2ltLmNvbnRhaW5tZW50UGN0KX0lYClcbiAgICAgIC5zZXRDb2xvcih0aGlzLnNpbS5jb250YWlubWVudFBjdCA8IDQ1ID8gJyNmODcxNzEnIDogJyM2N2U4ZjknKTtcblxuICAgIHRoaXMudmFsdmVSMUxhYmVsLnNldFRleHQoYCske3AucmVhY3RhbnQxLmZvcm11bGF9IFNQSUtFYCkuc2V0Q29sb3IocC5yZWFjdGFudDEuaGV4KTtcbiAgICB0aGlzLnZhbHZlUjFDb3VudC5zZXRUZXh0KGAke3RoaXMuc2ltLnIxQ29uYy50b0ZpeGVkKDEpfSBNYCk7XG4gICAgdGhpcy52YWx2ZVIyTGFiZWwuc2V0VGV4dChgKyR7cC5yZWFjdGFudDIuZm9ybXVsYX0gU1BJS0VgKS5zZXRDb2xvcihwLnJlYWN0YW50Mi5oZXgpO1xuICAgIHRoaXMudmFsdmVSMkNvdW50LnNldFRleHQoYCR7dGhpcy5zaW0ucjJDb25jLnRvRml4ZWQoMSl9IE1gKTtcblxuICAgIHRoaXMucHJlc3NWYWx1ZVR4dC5zZXRUZXh0KGAke3RoaXMuc2ltLnByZXNzdXJlQXRtLnRvRml4ZWQoMSl9IGF0bWApO1xuICAgIHRoaXMudmFsdmVQcm9kTGFiZWwuc2V0VGV4dChgSEFSVkVTVCAke3AucHJvZHVjdC5mb3JtdWxhfWApO1xuICAgIHRoaXMudmFsdmVQcm9kQ291bnQuc2V0VGV4dChgJHt0aGlzLnNpbS5wcm9kQ29uYy50b0ZpeGVkKDEpfSBNYCk7XG5cbiAgICB0aGlzLmNhdGFseXN0VGl0bGVUeHRcbiAgICAgIC5zZXRUZXh0KHRoaXMuc2ltLmNhdGFseXN0QWN0aXZlID8gJ0NBVEFMWVNUOiBPTicgOiAnQ0FUQUxZU1Q6IE9GRicpXG4gICAgICAuc2V0Q29sb3IodGhpcy5zaW0uY2F0YWx5c3RBY3RpdmUgPyAnIzM0ZDM5OScgOiAnI2NiZDVlMScpO1xuICAgIHRoaXMuY2F0YWx5c3RTdWJUeHQuc2V0Q29sb3IodGhpcy5zaW0uY2F0YWx5c3RBY3RpdmUgPyAnI2ZiYmYyNCcgOiAnIzk0YTNiOCcpO1xuXG4gICAgdGhpcy5jaGFtYmVyWWllbGRUeHRcbiAgICAgIC5zZXRUZXh0KGBZSUVMRCAke01hdGgucm91bmQodGhpcy5zaW0ueWllbGRQY3QpfSVgKVxuICAgICAgLnNldENvbG9yKHRoaXMuc2ltLmlzT3B0aW1hbFlpZWxkID8gJyMzNGQzOTknIDogJyNmOGZhZmMnKTtcbiAgICB0aGlzLmNoYW1iZXJUYXJnZXRUeHQuc2V0VGV4dChgVEFSR0VUICR7cC50YXJnZXRZaWVsZFBjdH0lYCk7XG5cbiAgICB0aGlzLnNlZXNhd0Z3ZFR4dC5zZXRUZXh0KGBGV0QgXHUyMTkyICR7dGhpcy5zaW0ucmF0ZUZ3ZC50b0ZpeGVkKDIpfWApO1xuICAgIHRoaXMuc2Vlc2F3UmV2VHh0LnNldFRleHQoYFx1MjE5MCBSRVYgJHt0aGlzLnNpbS5yYXRlUmV2LnRvRml4ZWQoMil9YCk7XG4gICAgdGhpcy5zZWVzYXdMZWZ0VHJheVR4dC5zZXRUZXh0KGBSOiAkeyh0aGlzLnNpbS5yMUNvbmMgKyB0aGlzLnNpbS5yMkNvbmMpLnRvRml4ZWQoMSl9TWApO1xuICAgIHRoaXMuc2Vlc2F3UmlnaHRUcmF5VHh0LnNldFRleHQoYFA6ICR7dGhpcy5zaW0ucHJvZENvbmMudG9GaXhlZCgxKX1NYCk7XG5cbiAgICB0aGlzLnRlbXBWYWxUeHRcbiAgICAgIC5zZXRUZXh0KGAke01hdGgucm91bmQodGhpcy5zaW0udGVtcEMpfVx1MDBCMENgKVxuICAgICAgLnNldENvbG9yKHRoaXMuc2ltLnRlbXBDIDwgMzIwID8gJyMzOGJkZjgnIDogdGhpcy5zaW0udGVtcEMgPiA1MDAgPyAnI2ZiOTIzYycgOiAnI2ZkZTA0NycpO1xuXG4gICAgY29uc3QgY29tbXNDb2xvciA9XG4gICAgICB0aGlzLnNpbS5jYWxsb3V0VHlwZSA9PT0gJ2dvb2QnXG4gICAgICAgID8gJyM2ZWU3YjcnXG4gICAgICAgIDogdGhpcy5zaW0uY2FsbG91dFR5cGUgPT09ICd3YXJuJ1xuICAgICAgICA/ICcjZmNhNWE1J1xuICAgICAgICA6IHRoaXMuc2ltLmNhbGxvdXRUeXBlID09PSAnY2F0YWx5c3QnXG4gICAgICAgID8gJyNmZGUwNDcnXG4gICAgICAgIDogJyNiYWU2ZmQnO1xuICAgIHRoaXMuY29tbXNUeHQuc2V0VGV4dCh0aGlzLnNpbS5jYWxsb3V0VGV4dCkuc2V0Q29sb3IoY29tbXNDb2xvcik7XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgICAgcmV0dXJuIHNjZW5lUmVmLnNpbS5nZXRTbmFwc2hvdCgpO1xuICAgICAgfSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zdGFydEZyb21UaXRsZSgpO1xuICAgICAgfSxcbiAgICAgIG5leHRQaGFzZTogKCkgPT4ge1xuICAgICAgICB0aGlzLm1vZGFsQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICB0aGlzLmNsZWFyQWxsTGVha1Zpc3VhbHMoKTtcbiAgICAgICAgdGhpcy5zaW0uc3RhcnROZXh0UGhhc2UoKTtcbiAgICAgICAgdGhpcy5zeW5jTW9sZWN1bGVzKHRydWUpO1xuICAgICAgfSxcbiAgICAgIHJlc3RhcnRHYW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMudGl0bGVDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHRoaXMubW9kYWxDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHRoaXMuY2xlYXJBbGxMZWFrVmlzdWFscygpO1xuICAgICAgICB0aGlzLnNpbS5zdGFydE5ld0dhbWUoKTtcbiAgICAgICAgdGhpcy5zeW5jTW9sZWN1bGVzKHRydWUpO1xuICAgICAgfSxcbiAgICAgIHNwaWtlUmVhY3RhbnQ6ICh3aGljaDogMSB8IDIpID0+IHtcbiAgICAgICAgdGhpcy5zaW0uc3Bpa2VSZWFjdGFudCh3aGljaCk7XG4gICAgICB9LFxuICAgICAgZXh0cmFjdFByb2R1Y3Q6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zaW0uZXh0cmFjdFByb2R1Y3QoKTtcbiAgICAgIH0sXG4gICAgICBzZXRQcmVzc3VyZTogKGF0bTogbnVtYmVyKSA9PiB7XG4gICAgICAgIHRoaXMuc2ltLnNldFByZXNzdXJlKGF0bSk7XG4gICAgICB9LFxuICAgICAgc2V0VGVtcGVyYXR1cmU6ICh0ZW1wQzogbnVtYmVyKSA9PiB7XG4gICAgICAgIHRoaXMuc2ltLnNldFRlbXBlcmF0dXJlKHRlbXBDKTtcbiAgICAgIH0sXG4gICAgICB0b2dnbGVDYXRhbHlzdDogKCkgPT4ge1xuICAgICAgICB0aGlzLnNpbS50b2dnbGVDYXRhbHlzdCgpO1xuICAgICAgfSxcbiAgICAgIHNlYWxBY3RpdmVMZWFrOiAoKSA9PiB0aGlzLnNpbS5zZWFsRmlyc3RBY3RpdmVMZWFrKCksXG4gICAgfTtcbiAgICBjb25zdCBzY2VuZVJlZiA9IHRoaXM7XG4gICAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ3NmeF92YWx2ZV9oaXNzJ1xuICB8ICdzZnhfcGlzdG9uX2NsdW5rJ1xuICB8ICdzZnhfdGhlcm1hbCdcbiAgfCAnc2Z4X2NhdGFseXN0J1xuICB8ICdzZnhfbGVha19hbGFybSdcbiAgfCAnc2Z4X3NlYWxfbG9jaydcbiAgfCAnc2Z4X3N1Y2Nlc3MnXG4gIHwgJ3NmeF9jbGljayc7XG5cbmV4cG9ydCBjbGFzcyBTb3VuZE1hbmFnZXIge1xuICBwcml2YXRlIHNjZW5lOiBQaGFzZXIuU2NlbmU7XG4gIHByaXZhdGUgYmdtOiBQaGFzZXIuU291bmQuQmFzZVNvdW5kIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKHNjZW5lOiBQaGFzZXIuU2NlbmUpIHtcbiAgICB0aGlzLnNjZW5lID0gc2NlbmU7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5sb2NrZWQpIHtcbiAgICAgIGlmICh0aGlzLmJnbSAmJiAhdGhpcy5iZ20uaXNQbGF5aW5nICYmICF0aGlzLm11dGVkKSB7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG5cbiAgICB0cnkge1xuICAgICAgY29uc3Qgc291bmRNZ3IgPSB0aGlzLnNjZW5lLnNvdW5kIGFzIFBoYXNlci5Tb3VuZC5XZWJBdWRpb1NvdW5kTWFuYWdlcjtcbiAgICAgIGlmIChzb3VuZE1ncj8uY29udGV4dCAmJiBzb3VuZE1nci5jb250ZXh0LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICB2b2lkIHNvdW5kTWdyLmNvbnRleHQucmVzdW1lKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgYXVkaW8gY29udGV4dCByZXN1bWUgZXJyb3JzXG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLmJnbSAmJiB0aGlzLnNjZW5lLmNhY2hlLmF1ZGlvLmV4aXN0cygnYmdtX3JlYWN0b3InKSkge1xuICAgICAgdGhpcy5iZ20gPSB0aGlzLnNjZW5lLnNvdW5kLmFkZCgnYmdtX3JlYWN0b3InLCB7XG4gICAgICAgIGxvb3A6IHRydWUsXG4gICAgICAgIHZvbHVtZTogMC4yOCxcbiAgICAgIH0pO1xuICAgICAgaWYgKCF0aGlzLm11dGVkKSB7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheShrZXk6IFNmeEtleSwgdm9sdW1lID0gMC41NSk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkKSByZXR1cm47XG4gICAgaWYgKCF0aGlzLnNjZW5lLmNhY2hlLmF1ZGlvLmV4aXN0cyhrZXkpKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIHRoaXMuc2NlbmUuc291bmQucGxheShrZXksIHsgdm9sdW1lIH0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIHBsYXliYWNrIGVycm9ycyBwcmlvciB0byB1bmxvY2tcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm11dGVkID0gIXRoaXMubXV0ZWQ7XG4gICAgdGhpcy5zY2VuZS5zb3VuZC5tdXRlID0gdGhpcy5tdXRlZDtcbiAgICBpZiAoIXRoaXMubXV0ZWQgJiYgdGhpcy51bmxvY2tlZCAmJiB0aGlzLmJnbSAmJiAhdGhpcy5iZ20uaXNQbGF5aW5nKSB7XG4gICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgZGVzdHJveSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5iZ20pIHtcbiAgICAgIHRoaXMuYmdtLnN0b3AoKTtcbiAgICAgIHRoaXMuYmdtLmRlc3Ryb3koKTtcbiAgICAgIHRoaXMuYmdtID0gbnVsbDtcbiAgICB9XG4gIH1cbn1cbiIsICJjb25zdCBtZW1vcnlTdG9yZSA9IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmc+KCk7XG5cbmNvbnN0IEhJR0hfU0NPUkVfS0VZID0gJ2llYl9oaWdoX3Njb3JlX3YxJztcblxuYXN5bmMgZnVuY3Rpb24gc2FmZUdldChrZXk6IHN0cmluZyk6IFByb21pc2U8c3RyaW5nIHwgbnVsbD4ge1xuICB0cnkge1xuICAgIGNvbnN0IHBmU3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICAgIGlmIChwZlN0b3JhZ2UgJiYgdHlwZW9mIHBmU3RvcmFnZS5nZXQgPT09ICdmdW5jdGlvbicpIHtcbiAgICAgIGNvbnN0IHJlc3VsdCA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHBmU3RvcmFnZS5nZXQoa2V5KSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgNjAwKSksXG4gICAgICBdKTtcbiAgICAgIGlmICh0eXBlb2YgcmVzdWx0ID09PSAnc3RyaW5nJykgcmV0dXJuIHJlc3VsdDtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIEZhbGwgdGhyb3VnaCB0byBzYWZlIGxvY2FsIGZhbGxiYWNrXG4gIH1cblxuICB0cnkge1xuICAgIGlmICh0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJiB3aW5kb3cubG9jYWxTdG9yYWdlKSB7XG4gICAgICBjb25zdCB2YWwgPSB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oa2V5KTtcbiAgICAgIGlmICh2YWwgIT09IG51bGwpIHJldHVybiB2YWw7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBTYW5kYm94ZWQgaWZyYW1lIHdpdGhvdXQgbG9jYWxTdG9yYWdlXG4gIH1cblxuICByZXR1cm4gbWVtb3J5U3RvcmUuZ2V0KGtleSkgPz8gbnVsbDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gc2FmZVNldChrZXk6IHN0cmluZywgdmFsdWU6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBtZW1vcnlTdG9yZS5zZXQoa2V5LCB2YWx1ZSk7XG4gIHRyeSB7XG4gICAgY29uc3QgcGZTdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gICAgaWYgKHBmU3RvcmFnZSAmJiB0eXBlb2YgcGZTdG9yYWdlLnNldCA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgYXdhaXQgcGZTdG9yYWdlLnNldChrZXksIHZhbHVlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2tcbiAgfVxuXG4gIHRyeSB7XG4gICAgaWYgKHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmIHdpbmRvdy5sb2NhbFN0b3JhZ2UpIHtcbiAgICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShrZXksIHZhbHVlKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBzdG9yYWdlIGVycm9ycyBpbiBzYW5kYm94ZWQgaWZyYW1lc1xuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkSGlnaFNjb3JlKCk6IFByb21pc2U8bnVtYmVyPiB7XG4gIGNvbnN0IHJhdyA9IGF3YWl0IHNhZmVHZXQoSElHSF9TQ09SRV9LRVkpO1xuICBjb25zdCBwYXJzZWQgPSByYXcgPyBOdW1iZXIucGFyc2VJbnQocmF3LCAxMCkgOiAwO1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHBhcnNlZCkgJiYgcGFyc2VkID4gMCA/IHBhcnNlZCA6IDA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzYXZlSGlnaFNjb3JlKHNjb3JlOiBudW1iZXIpOiB2b2lkIHtcbiAgY29uc3QgY2xlYW4gPSBNYXRoLm1heCgwLCBNYXRoLmZsb29yKHNjb3JlKSk7XG4gIHZvaWQgc2FmZVNldChISUdIX1NDT1JFX0tFWSwgU3RyaW5nKGNsZWFuKSk7XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBQaGFzZUNvbmZpZyB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFBIQVNFUzogUGhhc2VDb25maWdbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIGNvZGU6ICdQSEFTRSAwMScsXG4gICAgdGl0bGU6ICdBbW1vbmlhIFN5bnRoZXNpcycsXG4gICAgc3VidGl0bGU6ICdIYWJlci1Cb3NjaCBSZWFjdG9yJyxcbiAgICBlcXVhdGlvbkRpc3BsYXk6ICdOXHUyMDgyKGcpICsgMyBIXHUyMDgyKGcpICBcdTIxQ0MgIDIgTkhcdTIwODMoZykgKyBIZWF0JyxcbiAgICBlbnRoYWxweVR5cGU6ICdleG90aGVybWljJyxcbiAgICBkZWx0YUhUZXh0OiAnRVhPVEhFUk1JQyAgKFx1MDM5NEggPSBcdTIyMTI5MiBrSiknLFxuICAgIHJlYWN0YW50MToge1xuICAgICAgaWQ6ICdOMicsXG4gICAgICBmb3JtdWxhOiAnTlx1MjA4MicsXG4gICAgICBuYW1lOiAnTml0cm9nZW4nLFxuICAgICAgY29lZmY6IDEsXG4gICAgICBjb2xvcjogMHgzOGJkZjgsXG4gICAgICBoZXg6ICcjMzhiZGY4JyxcbiAgICAgIGF0b21Db3VudDogMixcbiAgICAgIHJhZGl1czogMTAsXG4gICAgfSxcbiAgICByZWFjdGFudDI6IHtcbiAgICAgIGlkOiAnSDInLFxuICAgICAgZm9ybXVsYTogJ0hcdTIwODInLFxuICAgICAgbmFtZTogJ0h5ZHJvZ2VuJyxcbiAgICAgIGNvZWZmOiAzLFxuICAgICAgY29sb3I6IDB4YTc4YmZhLFxuICAgICAgaGV4OiAnI2E3OGJmYScsXG4gICAgICBhdG9tQ291bnQ6IDIsXG4gICAgICByYWRpdXM6IDcsXG4gICAgfSxcbiAgICBwcm9kdWN0OiB7XG4gICAgICBpZDogJ05IMycsXG4gICAgICBmb3JtdWxhOiAnTkhcdTIwODMnLFxuICAgICAgbmFtZTogJ0FtbW9uaWEnLFxuICAgICAgY29lZmY6IDIsXG4gICAgICBjb2xvcjogMHgzNGQzOTksXG4gICAgICBoZXg6ICcjMzRkMzk5JyxcbiAgICAgIGF0b21Db3VudDogNCxcbiAgICAgIHJhZGl1czogMTEsXG4gICAgfSxcbiAgICByZWFjdGFudEdhc01vbGVzOiA0LFxuICAgIHByb2R1Y3RHYXNNb2xlczogMixcbiAgICB0YXJnZXRZaWVsZFBjdDogNzQsXG4gICAgc2hpZnREdXJhdGlvblNlYzogOTUsXG4gICAgbmV1dHJhbFRlbXBDOiA0NTAsXG4gICAgc3RhcnRUZW1wQzogNTYwLFxuICAgIHN0YXJ0UHJlc3N1cmVBdG06IDEuMCxcbiAgICBsZWFrSW50ZXJ2YWxTZWM6IDE3LFxuICAgIGhpbnQ6ICc0XHUyMTkyMiBnYXMgbW9sZXMgJiBFeG90aGVybWljOiBTcXVlZXplIHByZXNzdXJlLCBjb29sIHJlYWN0b3IsIHNwaWtlIE5cdTIwODIvSFx1MjA4MiwgYW5kIHVzZSBUdXJibyBDYXRhbHlzdCEnLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgY29kZTogJ1BIQVNFIDAyJyxcbiAgICB0aXRsZTogJ0luZHVzdHJpYWwgRHllIFN5bnRoZXNpcycsXG4gICAgc3VidGl0bGU6ICdFbmRvdGhlcm1pYyBDaHJvbW9waG9yZSBDb3JlJyxcbiAgICBlcXVhdGlvbkRpc3BsYXk6ICdBcihnKSArIEF6KGcpICsgSGVhdCAgXHUyMUNDICBEeWUoZyknLFxuICAgIGVudGhhbHB5VHlwZTogJ2VuZG90aGVybWljJyxcbiAgICBkZWx0YUhUZXh0OiAnRU5ET1RIRVJNSUMgIChcdTAzOTRIID0gKzY0IGtKKScsXG4gICAgcmVhY3RhbnQxOiB7XG4gICAgICBpZDogJ0FyJyxcbiAgICAgIGZvcm11bGE6ICdBcicsXG4gICAgICBuYW1lOiAnQXJ5bCBCYXNlJyxcbiAgICAgIGNvZWZmOiAxLFxuICAgICAgY29sb3I6IDB4MjJkM2VlLFxuICAgICAgaGV4OiAnIzIyZDNlZScsXG4gICAgICBhdG9tQ291bnQ6IDIsXG4gICAgICByYWRpdXM6IDEwLFxuICAgIH0sXG4gICAgcmVhY3RhbnQyOiB7XG4gICAgICBpZDogJ0F6JyxcbiAgICAgIGZvcm11bGE6ICdBeicsXG4gICAgICBuYW1lOiAnRGlhem8gU2FsdCcsXG4gICAgICBjb2VmZjogMSxcbiAgICAgIGNvbG9yOiAweGY0NzJiNixcbiAgICAgIGhleDogJyNmNDcyYjYnLFxuICAgICAgYXRvbUNvdW50OiAyLFxuICAgICAgcmFkaXVzOiA5LFxuICAgIH0sXG4gICAgcHJvZHVjdDoge1xuICAgICAgaWQ6ICdEeWUnLFxuICAgICAgZm9ybXVsYTogJ0R5ZScsXG4gICAgICBuYW1lOiAnRW1lcmFsZCBEeWUnLFxuICAgICAgY29lZmY6IDEsXG4gICAgICBjb2xvcjogMHgxMGI5ODEsXG4gICAgICBoZXg6ICcjMTBiOTgxJyxcbiAgICAgIGF0b21Db3VudDogMyxcbiAgICAgIHJhZGl1czogMTIsXG4gICAgfSxcbiAgICByZWFjdGFudEdhc01vbGVzOiAyLFxuICAgIHByb2R1Y3RHYXNNb2xlczogMSxcbiAgICB0YXJnZXRZaWVsZFBjdDogNzcsXG4gICAgc2hpZnREdXJhdGlvblNlYzogOTUsXG4gICAgbmV1dHJhbFRlbXBDOiA0MjAsXG4gICAgc3RhcnRUZW1wQzogMjQwLFxuICAgIHN0YXJ0UHJlc3N1cmVBdG06IDAuOSxcbiAgICBsZWFrSW50ZXJ2YWxTZWM6IDE1LFxuICAgIGhpbnQ6ICdFbmRvdGhlcm1pYyAoK0hlYXQgb24gbGVmdCkhIFJhaXNlIHRlbXBlcmF0dXJlIEFORCBjb21wcmVzcyBwcmVzc3VyZSAoMlx1MjE5MjEgbW9sZXMpIHRvIHNoaWZ0IHJpZ2h0IScsXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICBjb2RlOiAnUEhBU0UgMDMnLFxuICAgIHRpdGxlOiAnQ29udGFjdCBQcm9jZXNzIFJlYWN0b3InLFxuICAgIHN1YnRpdGxlOiAnU3VsZnVyIFRyaW94aWRlIENvbnZlcnRlcicsXG4gICAgZXF1YXRpb25EaXNwbGF5OiAnMiBTT1x1MjA4MihnKSArIE9cdTIwODIoZykgIFx1MjFDQyAgMiBTT1x1MjA4MyhnKSArIEhlYXQnLFxuICAgIGVudGhhbHB5VHlwZTogJ2V4b3RoZXJtaWMnLFxuICAgIGRlbHRhSFRleHQ6ICdFWE9USEVSTUlDICAoXHUwMzk0SCA9IFx1MjIxMjE5OCBrSiknLFxuICAgIHJlYWN0YW50MToge1xuICAgICAgaWQ6ICdTTzInLFxuICAgICAgZm9ybXVsYTogJ1NPXHUyMDgyJyxcbiAgICAgIG5hbWU6ICdTdWxmdXIgRGlveGlkZScsXG4gICAgICBjb2VmZjogMixcbiAgICAgIGNvbG9yOiAweGZiYmYyNCxcbiAgICAgIGhleDogJyNmYmJmMjQnLFxuICAgICAgYXRvbUNvdW50OiAzLFxuICAgICAgcmFkaXVzOiAxMCxcbiAgICB9LFxuICAgIHJlYWN0YW50Mjoge1xuICAgICAgaWQ6ICdPMicsXG4gICAgICBmb3JtdWxhOiAnT1x1MjA4MicsXG4gICAgICBuYW1lOiAnT3h5Z2VuJyxcbiAgICAgIGNvZWZmOiAxLFxuICAgICAgY29sb3I6IDB4NjBhNWZhLFxuICAgICAgaGV4OiAnIzYwYTVmYScsXG4gICAgICBhdG9tQ291bnQ6IDIsXG4gICAgICByYWRpdXM6IDgsXG4gICAgfSxcbiAgICBwcm9kdWN0OiB7XG4gICAgICBpZDogJ1NPMycsXG4gICAgICBmb3JtdWxhOiAnU09cdTIwODMnLFxuICAgICAgbmFtZTogJ1N1bGZ1ciBUcmlveGlkZScsXG4gICAgICBjb2VmZjogMixcbiAgICAgIGNvbG9yOiAweDM0ZDM5OSxcbiAgICAgIGhleDogJyMzNGQzOTknLFxuICAgICAgYXRvbUNvdW50OiA0LFxuICAgICAgcmFkaXVzOiAxMixcbiAgICB9LFxuICAgIHJlYWN0YW50R2FzTW9sZXM6IDMsXG4gICAgcHJvZHVjdEdhc01vbGVzOiAyLFxuICAgIHRhcmdldFlpZWxkUGN0OiA4MCxcbiAgICBzaGlmdER1cmF0aW9uU2VjOiA5MCxcbiAgICBuZXV0cmFsVGVtcEM6IDQ0MCxcbiAgICBzdGFydFRlbXBDOiA2MDAsXG4gICAgc3RhcnRQcmVzc3VyZUF0bTogMC45LFxuICAgIGxlYWtJbnRlcnZhbFNlYzogMTMsXG4gICAgaGludDogJ1N0cm9uZ2x5IEV4b3RoZXJtaWMhIENvb2wgZG93biBmb3IgaGlnaCBLX2VxLCB0aGVuIHRvZ2dsZSBDYXRhbHlzdCBzbyByZWFjdGlvbiByYXRlIHN0YXlzIGJsYXppbmcgZmFzdCEnLFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgY29kZTogJ1BIQVNFIDA0JyxcbiAgICB0aXRsZTogJ01ldGhhbm9sIFN5bnRoZXNpcyBDb3JlJyxcbiAgICBzdWJ0aXRsZTogJ0hpZ2gtUHJlc3N1cmUgU3luZ2FzIFBsYW50JyxcbiAgICBlcXVhdGlvbkRpc3BsYXk6ICdDTyhnKSArIDIgSFx1MjA4MihnKSAgXHUyMUNDICBDSFx1MjA4M09IKGcpICsgSGVhdCcsXG4gICAgZW50aGFscHlUeXBlOiAnZXhvdGhlcm1pYycsXG4gICAgZGVsdGFIVGV4dDogJ0VYT1RIRVJNSUMgIChcdTAzOTRIID0gXHUyMjEyOTAga0opJyxcbiAgICByZWFjdGFudDE6IHtcbiAgICAgIGlkOiAnQ08nLFxuICAgICAgZm9ybXVsYTogJ0NPJyxcbiAgICAgIG5hbWU6ICdDYXJib24gTW9ub3hpZGUnLFxuICAgICAgY29lZmY6IDEsXG4gICAgICBjb2xvcjogMHgzOGJkZjgsXG4gICAgICBoZXg6ICcjMzhiZGY4JyxcbiAgICAgIGF0b21Db3VudDogMixcbiAgICAgIHJhZGl1czogMTAsXG4gICAgfSxcbiAgICByZWFjdGFudDI6IHtcbiAgICAgIGlkOiAnSDInLFxuICAgICAgZm9ybXVsYTogJ0hcdTIwODInLFxuICAgICAgbmFtZTogJ0h5ZHJvZ2VuJyxcbiAgICAgIGNvZWZmOiAyLFxuICAgICAgY29sb3I6IDB4YzA4NGZjLFxuICAgICAgaGV4OiAnI2MwODRmYycsXG4gICAgICBhdG9tQ291bnQ6IDIsXG4gICAgICByYWRpdXM6IDcsXG4gICAgfSxcbiAgICBwcm9kdWN0OiB7XG4gICAgICBpZDogJ0NIM09IJyxcbiAgICAgIGZvcm11bGE6ICdDSFx1MjA4M09IJyxcbiAgICAgIG5hbWU6ICdNZXRoYW5vbCcsXG4gICAgICBjb2VmZjogMSxcbiAgICAgIGNvbG9yOiAweDJkZDRiZixcbiAgICAgIGhleDogJyMyZGQ0YmYnLFxuICAgICAgYXRvbUNvdW50OiA0LFxuICAgICAgcmFkaXVzOiAxMixcbiAgICB9LFxuICAgIHJlYWN0YW50R2FzTW9sZXM6IDMsXG4gICAgcHJvZHVjdEdhc01vbGVzOiAxLFxuICAgIHRhcmdldFlpZWxkUGN0OiA4NCxcbiAgICBzaGlmdER1cmF0aW9uU2VjOiA5MCxcbiAgICBuZXV0cmFsVGVtcEM6IDQzMCxcbiAgICBzdGFydFRlbXBDOiA1OTAsXG4gICAgc3RhcnRQcmVzc3VyZUF0bTogMC44NSxcbiAgICBsZWFrSW50ZXJ2YWxTZWM6IDExLjUsXG4gICAgaGludDogJzNcdTIxOTIxIGdhcyBtb2xlcyEgTWF4aW1pemUgcHJlc3N1cmUsIGNvb2wgcmVhY3Rvciwgc2VhbCBwaXBlIGxlYWtzIGZhc3QsIGFuZCBoYXJ2ZXN0IHByb2R1Y3QgdG8gc3VyZ2UgeWllbGQhJyxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHsgUEhBU0VTIH0gZnJvbSAnLi4vZGF0YS9waGFzZXMnO1xuaW1wb3J0IHR5cGUgeyBHYW1lU2NyZWVuLCBQaGFzZUNvbmZpZywgUGlwZUxlYWssIFJlYWN0b3JTbmFwc2hvdCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBTaW1DYWxsYmFja3Mge1xuICBvbllpZWxkRmxhc2g/OiAoYm9udXNQb2ludHM6IG51bWJlciwgYm9udXNDb3VudDogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkxlYWtTcGF3bj86IChsZWFrOiBQaXBlTGVhaykgPT4gdm9pZDtcbiAgb25MZWFrU2VhbGVkPzogKGxlYWs6IFBpcGVMZWFrLCBib251c1BvaW50czogbnVtYmVyKSA9PiB2b2lkO1xuICBvblBoYXNlQ2xlYXI/OiAocGhhc2VJbmRleDogbnVtYmVyLCB0b3RhbFNjb3JlOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uVmljdG9yeT86ICh0b3RhbFNjb3JlOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uR2FtZU92ZXI/OiAocmVhc29uOiBzdHJpbmcsIHRvdGFsU2NvcmU6IG51bWJlcikgPT4gdm9pZDtcbiAgb25TdHJlc3NTaGlmdD86IChkaXJlY3Rpb246ICdyaWdodCcgfCAnbGVmdCcgfCAnY2F0YWx5c3QnLCBtZXNzYWdlOiBzdHJpbmcpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBDaGVtaXN0cnlTaW11bGF0aW9uIHtcbiAgcHVibGljIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHB1YmxpYyBwaGFzZUluZGV4ID0gMDtcbiAgcHVibGljIHNjb3JlID0gMDtcbiAgcHVibGljIGhpZ2hTY29yZSA9IDA7XG4gIHB1YmxpYyBjb250YWlubWVudFBjdCA9IDEwMDtcbiAgcHVibGljIHRpbWVSZW1haW5pbmdTZWMgPSA5NTtcblxuICBwdWJsaWMgcjFDb25jID0gMi4wO1xuICBwdWJsaWMgcjJDb25jID0gMi4wO1xuICBwdWJsaWMgcHJvZENvbmMgPSAxLjA7XG5cbiAgcHVibGljIHByZXNzdXJlQXRtID0gMS4wO1xuICBwdWJsaWMgdGVtcEMgPSA1NTA7XG4gIHB1YmxpYyBjYXRhbHlzdEFjdGl2ZSA9IGZhbHNlO1xuXG4gIHB1YmxpYyByYXRlRndkID0gMC41O1xuICBwdWJsaWMgcmF0ZVJldiA9IDAuNTtcbiAgcHVibGljIHNlZXNhd0FuZ2xlID0gMDsgLy8gcmFkaWFucywgKyB0aWx0cyByaWdodCB0b3dhcmQgcHJvZHVjdFxuXG4gIHB1YmxpYyB5aWVsZFBjdCA9IDIwO1xuICBwdWJsaWMgYmF0Y2hQcm9ncmVzc1BjdCA9IDA7XG4gIHB1YmxpYyB5aWVsZEJvbnVzQ291bnQgPSAwO1xuICBwdWJsaWMgaXNPcHRpbWFsWWllbGQgPSBmYWxzZTtcblxuICBwdWJsaWMgbGVha3M6IFBpcGVMZWFrW10gPSBbXTtcbiAgcHVibGljIGNhbGxvdXRUZXh0ID0gJ0FwcGx5IExlIENoYXRlbGllciBzdHJlc3NlcyB0byBtYXhpbWl6ZSBwcm9kdWN0IHlpZWxkISc7XG4gIHB1YmxpYyBjYWxsb3V0VHlwZTogJ2luZm8nIHwgJ2dvb2QnIHwgJ3dhcm4nIHwgJ2NhdGFseXN0JyA9ICdpbmZvJztcblxuICBwcml2YXRlIG5leHRMZWFrSWQgPSAxO1xuICBwcml2YXRlIGxlYWtDb29sZG93blNlYyA9IDk7XG4gIHByaXZhdGUgeWllbGRGbGFzaFRpbWVyID0gMDtcbiAgcHJpdmF0ZSBvcHRpbWFsU3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IFNpbUNhbGxiYWNrcztcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IFNpbUNhbGxiYWNrcyA9IHt9KSB7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5sb2FkUGhhc2UoMCwgZmFsc2UpO1xuICB9XG5cbiAgcHVibGljIGdldCBwaGFzZSgpOiBQaGFzZUNvbmZpZyB7XG4gICAgcmV0dXJuIFBIQVNFU1tNYXRoLm1pbih0aGlzLnBoYXNlSW5kZXgsIFBIQVNFUy5sZW5ndGggLSAxKV07XG4gIH1cblxuICBwdWJsaWMgc2V0SGlnaFNjb3JlKHZhbDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHZhbCA+IHRoaXMuaGlnaFNjb3JlKSB7XG4gICAgICB0aGlzLmhpZ2hTY29yZSA9IE1hdGguZmxvb3IodmFsKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RhcnROZXdHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMueWllbGRCb251c0NvdW50ID0gMDtcbiAgICB0aGlzLmxvYWRQaGFzZSgwLCB0cnVlKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgfVxuXG4gIHB1YmxpYyBzdGFydE5leHRQaGFzZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZUluZGV4ICsgMSA+PSBQSEFTRVMubGVuZ3RoKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICd2aWN0b3J5JztcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVmljdG9yeT8uKHRoaXMuc2NvcmUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLmxvYWRQaGFzZSh0aGlzLnBoYXNlSW5kZXggKyAxLCB0cnVlKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgfVxuXG4gIHB1YmxpYyBsb2FkUGhhc2UoaW5kZXg6IG51bWJlciwgYW5ub3VuY2U6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnBoYXNlSW5kZXggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihQSEFTRVMubGVuZ3RoIC0gMSwgaW5kZXgpKTtcbiAgICBjb25zdCBwID0gdGhpcy5waGFzZTtcbiAgICB0aGlzLnByZXNzdXJlQXRtID0gcC5zdGFydFByZXNzdXJlQXRtO1xuICAgIHRoaXMudGVtcEMgPSBwLnN0YXJ0VGVtcEM7XG4gICAgdGhpcy5jYXRhbHlzdEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMucjFDb25jID0gMi4xO1xuICAgIHRoaXMucjJDb25jID0gMi4xO1xuICAgIHRoaXMucHJvZENvbmMgPSAwLjk7XG4gICAgdGhpcy5iYXRjaFByb2dyZXNzUGN0ID0gMDtcbiAgICB0aGlzLmNvbnRhaW5tZW50UGN0ID0gMTAwO1xuICAgIHRoaXMudGltZVJlbWFpbmluZ1NlYyA9IHAuc2hpZnREdXJhdGlvblNlYztcbiAgICB0aGlzLmxlYWtzID0gW107XG4gICAgdGhpcy5sZWFrQ29vbGRvd25TZWMgPSBNYXRoLm1heCg2LjUsIHAubGVha0ludGVydmFsU2VjICogMC41OCk7XG4gICAgdGhpcy55aWVsZEZsYXNoVGltZXIgPSAwO1xuICAgIHRoaXMub3B0aW1hbFN0cmVhayA9IDA7XG4gICAgdGhpcy5zZWVzYXdBbmdsZSA9IDA7XG4gICAgdGhpcy5jYWxsb3V0VGV4dCA9IHAuaGludDtcbiAgICB0aGlzLmNhbGxvdXRUeXBlID0gJ2luZm8nO1xuICAgIHRoaXMucmVjb21wdXRlUmF0ZXMoKTtcbiAgICB0aGlzLnJlY29tcHV0ZVlpZWxkKCk7XG4gICAgaWYgKGFubm91bmNlKSB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblN0cmVzc1NoaWZ0Py4oJ3JpZ2h0JywgYCR7cC5jb2RlfTogJHtwLnRpdGxlfWApO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzcGlrZVJlYWN0YW50KHdoaWNoOiAxIHwgMik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgY29uc3QgcCA9IHRoaXMucGhhc2U7XG4gICAgaWYgKHdoaWNoID09PSAxKSB7XG4gICAgICB0aGlzLnIxQ29uYyA9IE1hdGgubWluKDYuMCwgdGhpcy5yMUNvbmMgKyAwLjk1KTtcbiAgICAgIHRoaXMuc2V0Q2FsbG91dChcbiAgICAgICAgYCske3AucmVhY3RhbnQxLmZvcm11bGF9IHNwaWtlZCEgRm9yd2FyZCByYXRlIHN1cmdlcyBcdTIxOTIgc2hpZnRzIFJJR0hULmAsXG4gICAgICAgICdnb29kJ1xuICAgICAgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yMkNvbmMgPSBNYXRoLm1pbig2LjAsIHRoaXMucjJDb25jICsgMC45NSk7XG4gICAgICB0aGlzLnNldENhbGxvdXQoXG4gICAgICAgIGArJHtwLnJlYWN0YW50Mi5mb3JtdWxhfSBzcGlrZWQhIEZvcndhcmQgcmF0ZSBzdXJnZXMgXHUyMTkyIHNoaWZ0cyBSSUdIVC5gLFxuICAgICAgICAnZ29vZCdcbiAgICAgICk7XG4gICAgfVxuICAgIHRoaXMucmVjb21wdXRlUmF0ZXMoKTtcbiAgICB0aGlzLnJlY29tcHV0ZVlpZWxkKCk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25TdHJlc3NTaGlmdD8uKCdyaWdodCcsIHRoaXMuY2FsbG91dFRleHQpO1xuICB9XG5cbiAgcHVibGljIGV4dHJhY3RQcm9kdWN0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgY29uc3QgcCA9IHRoaXMucGhhc2U7XG4gICAgaWYgKHRoaXMucHJvZENvbmMgPCAwLjcpIHtcbiAgICAgIHRoaXMuc2V0Q2FsbG91dChgTG93ICR7cC5wcm9kdWN0LmZvcm11bGF9IGluIGNoYW1iZXIgXHUyMDE0IGJ1aWxkIHByb2R1Y3QgZmlyc3QhYCwgJ3dhcm4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgaGFydmVzdGVkID0gTWF0aC5taW4oMC44NSwgdGhpcy5wcm9kQ29uYyAqIDAuMjIpO1xuICAgIHRoaXMucHJvZENvbmMgPSBNYXRoLm1heCgwLjM1LCB0aGlzLnByb2RDb25jIC0gaGFydmVzdGVkKTtcbiAgICAvLyBSZXBsZW5pc2ggc2xpZ2h0IGZlZWQgc28gdG90YWwgcmVhY3RvciBtYXNzIHN0YXlzIGxpdmVseVxuICAgIHRoaXMucjFDb25jID0gTWF0aC5taW4oNS44LCB0aGlzLnIxQ29uYyArIDAuMjgpO1xuICAgIHRoaXMucjJDb25jID0gTWF0aC5taW4oNS44LCB0aGlzLnIyQ29uYyArIDAuMjgpO1xuICAgIGNvbnN0IHB0cyA9IE1hdGgucm91bmQoaGFydmVzdGVkICogMTEwKTtcbiAgICB0aGlzLmFkZFNjb3JlKHB0cyk7XG4gICAgdGhpcy5iYXRjaFByb2dyZXNzUGN0ID0gTWF0aC5taW4oMTAwLCB0aGlzLmJhdGNoUHJvZ3Jlc3NQY3QgKyBoYXJ2ZXN0ZWQgKiA3LjUpO1xuICAgIHRoaXMuc2V0Q2FsbG91dChcbiAgICAgIGBIYXJ2ZXN0ZWQgJHtwLnByb2R1Y3QuZm9ybXVsYX0gKCske3B0c30pISBMb3dlciBbJHtwLnByb2R1Y3QuZm9ybXVsYX1dIHB1bGxzIGVxdWlsaWJyaXVtIFJJR0hULmAsXG4gICAgICAnZ29vZCdcbiAgICApO1xuICAgIHRoaXMucmVjb21wdXRlUmF0ZXMoKTtcbiAgICB0aGlzLnJlY29tcHV0ZVlpZWxkKCk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25TdHJlc3NTaGlmdD8uKCdyaWdodCcsIHRoaXMuY2FsbG91dFRleHQpO1xuICB9XG5cbiAgcHVibGljIHNldFByZXNzdXJlKGF0bTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgbmV4dCA9IE1hdGgubWF4KDAuNSwgTWF0aC5taW4oNC4wLCBNYXRoLnJvdW5kKGF0bSAqIDIwKSAvIDIwKSk7XG4gICAgY29uc3QgZGVsdGEgPSBuZXh0IC0gdGhpcy5wcmVzc3VyZUF0bTtcbiAgICBpZiAoTWF0aC5hYnMoZGVsdGEpIDwgMC4wMSkgcmV0dXJuO1xuICAgIHRoaXMucHJlc3N1cmVBdG0gPSBuZXh0O1xuICAgIGNvbnN0IHAgPSB0aGlzLnBoYXNlO1xuICAgIGlmIChkZWx0YSA+IDApIHtcbiAgICAgIGlmIChwLnJlYWN0YW50R2FzTW9sZXMgPiBwLnByb2R1Y3RHYXNNb2xlcykge1xuICAgICAgICB0aGlzLnNldENhbGxvdXQoXG4gICAgICAgICAgYFByZXNzdXJlIFx1MjE5MSAoJHtuZXh0LnRvRml4ZWQoMSl9IGF0bSk6ICR7cC5yZWFjdGFudEdhc01vbGVzfVx1MjE5MiR7cC5wcm9kdWN0R2FzTW9sZXN9IGdhcyBtb2xlcyBzaGlmdHMgUklHSFQhYCxcbiAgICAgICAgICAnZ29vZCdcbiAgICAgICAgKTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TdHJlc3NTaGlmdD8uKCdyaWdodCcsIHRoaXMuY2FsbG91dFRleHQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zZXRDYWxsb3V0KGBQcmVzc3VyZSBcdTIxOTEgKCR7bmV4dC50b0ZpeGVkKDEpfSBhdG0pOiBTaGlmdHMgdG93YXJkIGZld2VyIGdhcyBtb2xlcy5gLCAnaW5mbycpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNldENhbGxvdXQoXG4gICAgICAgIGBQcmVzc3VyZSBcdTIxOTMgKCR7bmV4dC50b0ZpeGVkKDEpfSBhdG0pOiBFeHBhbmRzIHRvd2FyZCBNT1JFIGdhcyBtb2xlcyAoJHtwLnJlYWN0YW50R2FzTW9sZXN9IG1vbCwgTEVGVCkuYCxcbiAgICAgICAgJ3dhcm4nXG4gICAgICApO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TdHJlc3NTaGlmdD8uKCdsZWZ0JywgdGhpcy5jYWxsb3V0VGV4dCk7XG4gICAgfVxuICAgIHRoaXMucmVjb21wdXRlUmF0ZXMoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRUZW1wZXJhdHVyZSh0ZW1wQzogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgbmV4dCA9IE1hdGgubWF4KDE1MCwgTWF0aC5taW4oNzAwLCBNYXRoLnJvdW5kKHRlbXBDKSkpO1xuICAgIGNvbnN0IGRlbHRhID0gbmV4dCAtIHRoaXMudGVtcEM7XG4gICAgaWYgKE1hdGguYWJzKGRlbHRhKSA8IDEpIHJldHVybjtcbiAgICB0aGlzLnRlbXBDID0gbmV4dDtcbiAgICBjb25zdCBwID0gdGhpcy5waGFzZTtcbiAgICBjb25zdCBpc0V4byA9IHAuZW50aGFscHlUeXBlID09PSAnZXhvdGhlcm1pYyc7XG4gICAgaWYgKGRlbHRhIDwgMCkge1xuICAgICAgaWYgKGlzRXhvKSB7XG4gICAgICAgIHRoaXMuc2V0Q2FsbG91dChcbiAgICAgICAgICBgQ29vbGVkICgke25leHR9XHUwMEIwQyk6IEV4b3RoZXJtaWMgcmVhY3Rpb24gc2hpZnRzIFJJR0hUIHRvd2FyZCAke3AucHJvZHVjdC5mb3JtdWxhfSFgLFxuICAgICAgICAgICdnb29kJ1xuICAgICAgICApO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblN0cmVzc1NoaWZ0Py4oJ3JpZ2h0JywgdGhpcy5jYWxsb3V0VGV4dCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNldENhbGxvdXQoXG4gICAgICAgICAgYENvb2xlZCAoJHtuZXh0fVx1MDBCMEMpOiBFbmRvdGhlcm1pYyByZWFjdGlvbiBzaGlmdHMgTEVGVCBhd2F5IGZyb20gJHtwLnByb2R1Y3QuZm9ybXVsYX0hYCxcbiAgICAgICAgICAnd2FybidcbiAgICAgICAgKTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TdHJlc3NTaGlmdD8uKCdsZWZ0JywgdGhpcy5jYWxsb3V0VGV4dCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIGlmICghaXNFeG8pIHtcbiAgICAgICAgdGhpcy5zZXRDYWxsb3V0KFxuICAgICAgICAgIGBIZWF0ZWQgKCR7bmV4dH1cdTAwQjBDKTogRW5kb3RoZXJtaWMgcmVhY3Rpb24gYWJzb3JicyBoZWF0IFx1MjE5MiBzaGlmdHMgUklHSFQhYCxcbiAgICAgICAgICAnZ29vZCdcbiAgICAgICAgKTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TdHJlc3NTaGlmdD8uKCdyaWdodCcsIHRoaXMuY2FsbG91dFRleHQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zZXRDYWxsb3V0KFxuICAgICAgICAgIGBIZWF0ZWQgKCR7bmV4dH1cdTAwQjBDKTogRXhvdGhlcm1pYyByZWFjdGlvbiBzaGlmdHMgTEVGVCB0b3dhcmQgcmVhY3RhbnRzIWAsXG4gICAgICAgICAgJ3dhcm4nXG4gICAgICAgICk7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RyZXNzU2hpZnQ/LignbGVmdCcsIHRoaXMuY2FsbG91dFRleHQpO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLnJlY29tcHV0ZVJhdGVzKCk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlQ2F0YWx5c3QoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLmNhdGFseXN0QWN0aXZlID0gIXRoaXMuY2F0YWx5c3RBY3RpdmU7XG4gICAgaWYgKHRoaXMuY2F0YWx5c3RBY3RpdmUpIHtcbiAgICAgIHRoaXMuc2V0Q2FsbG91dChcbiAgICAgICAgJ1RVUkJPIENBVEFMWVNUIE9OOiAyLjhcdTAwRDcgZmFzdGVyIGZvcndhcmQgJiByZXZlcnNlIHJhdGVzIFx1MjAxNCBzYW1lIGZpbmFsIHJhdGlvIScsXG4gICAgICAgICdjYXRhbHlzdCdcbiAgICAgICk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblN0cmVzc1NoaWZ0Py4oJ2NhdGFseXN0JywgdGhpcy5jYWxsb3V0VGV4dCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2V0Q2FsbG91dCgnVHVyYm8gQ2F0YWx5c3QgT0ZGOiBSZWFjdGlvbiByZXR1cm5zIHRvIGJhc2VsaW5lIGtpbmV0aWMgc3BlZWQuJywgJ2luZm8nKTtcbiAgICB9XG4gICAgdGhpcy5yZWNvbXB1dGVSYXRlcygpO1xuICB9XG5cbiAgcHVibGljIHNlYWxMZWFrKGxlYWtJZDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbGVhayA9IHRoaXMubGVha3MuZmluZCgobCkgPT4gbC5pZCA9PT0gbGVha0lkICYmICFsLnNlYWxlZCk7XG4gICAgaWYgKCFsZWFrKSByZXR1cm4gZmFsc2U7XG4gICAgbGVhay5zZWFsZWQgPSB0cnVlO1xuICAgIHRoaXMubGVha3MgPSB0aGlzLmxlYWtzLmZpbHRlcigobCkgPT4gIWwuc2VhbGVkKTtcbiAgICBjb25zdCBib251cyA9IDE1MDtcbiAgICB0aGlzLmFkZFNjb3JlKGJvbnVzKTtcbiAgICB0aGlzLmNvbnRhaW5tZW50UGN0ID0gTWF0aC5taW4oMTAwLCB0aGlzLmNvbnRhaW5tZW50UGN0ICsgNik7XG4gICAgdGhpcy5zZXRDYWxsb3V0KGBQaXBlIGxlYWsgU0VBTEVEISArJHtib251c30gc2FmZXR5IGJvbnVzIFx1MjAxNCBwcmVzc3VyZSBzdGFiaWxpemVkLmAsICdnb29kJyk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25MZWFrU2VhbGVkPy4obGVhaywgYm9udXMpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHNlYWxGaXJzdEFjdGl2ZUxlYWsoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgZmlyc3QgPSB0aGlzLmxlYWtzLmZpbmQoKGwpID0+ICFsLnNlYWxlZCk7XG4gICAgaWYgKCFmaXJzdCkgcmV0dXJuIGZhbHNlO1xuICAgIHJldHVybiB0aGlzLnNlYWxMZWFrKGZpcnN0LmlkKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0U2VjOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMSwgTWF0aC5tYXgoMCwgZHRTZWMpKTtcbiAgICBpZiAoZHQgPD0gMCkgcmV0dXJuO1xuXG4gICAgLy8gRXZlbiBvbiB0aXRsZSBzY3JlZW4sIGtlZXAgZ2VudGxlIGtpbmV0aWMgbW90aW9uIGFsaXZlXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnJlY29tcHV0ZVJhdGVzKCk7XG4gICAgICBjb25zdCB0YXJnZXRBbmdsZSA9IE1hdGguc2luKHBlcmZvcm1hbmNlLm5vdygpICogMC4wMDEyKSAqIDAuMTI7XG4gICAgICB0aGlzLnNlZXNhd0FuZ2xlICs9ICh0YXJnZXRBbmdsZSAtIHRoaXMuc2Vlc2F3QW5nbGUpICogTWF0aC5taW4oMSwgZHQgKiA0KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgY29uc3QgcCA9IHRoaXMucGhhc2U7XG5cbiAgICAvLyAxLiBTaGlmdCB0aW1lclxuICAgIHRoaXMudGltZVJlbWFpbmluZ1NlYyA9IE1hdGgubWF4KDAsIHRoaXMudGltZVJlbWFpbmluZ1NlYyAtIGR0KTtcbiAgICBpZiAodGhpcy50aW1lUmVtYWluaW5nU2VjIDw9IDApIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uR2FtZU92ZXI/LignU2hpZnQgdGltZSBleHBpcmVkIGJlZm9yZSBiYXRjaCBxdW90YSBjb21wbGV0ZWQuJywgdGhpcy5zY29yZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gMi4gUGlwZSBsZWFrIHNwYXduaW5nICYgcHJlc3N1cmUgYmxlZWRcbiAgICBpZiAodGhpcy5sZWFrcy5sZW5ndGggPCAyKSB7XG4gICAgICB0aGlzLmxlYWtDb29sZG93blNlYyAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmxlYWtDb29sZG93blNlYyA8PSAwKSB7XG4gICAgICAgIHRoaXMuc3Bhd25QaXBlTGVhaygpO1xuICAgICAgICB0aGlzLmxlYWtDb29sZG93blNlYyA9IHAubGVha0ludGVydmFsU2VjICogKDAuODUgKyBNYXRoLnJhbmRvbSgpICogMC4zKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5sZWFrcy5sZW5ndGggPiAwKSB7XG4gICAgICBmb3IgKGNvbnN0IGxlYWsgb2YgdGhpcy5sZWFrcykge1xuICAgICAgICBsZWFrLmFnZVNlYyArPSBkdDtcbiAgICAgICAgbGVhay5zZXZlcml0eSA9IE1hdGgubWluKDEsIDAuMzUgKyBsZWFrLmFnZVNlYyAqIDAuMDgpO1xuICAgICAgfVxuICAgICAgY29uc3QgdG90YWxMZWFrRHJhZyA9IHRoaXMubGVha3MubGVuZ3RoO1xuICAgICAgLy8gQmxlZWQgcHJlc3N1cmUgJiBsb3NlIGNoZW1pY2Fsc1xuICAgICAgdGhpcy5wcmVzc3VyZUF0bSA9IE1hdGgubWF4KDAuNSwgdGhpcy5wcmVzc3VyZUF0bSAtIDAuMjggKiB0b3RhbExlYWtEcmFnICogZHQpO1xuICAgICAgdGhpcy5wcm9kQ29uYyA9IE1hdGgubWF4KDAuMjUsIHRoaXMucHJvZENvbmMgLSAwLjE0ICogdG90YWxMZWFrRHJhZyAqIGR0KTtcbiAgICAgIHRoaXMucjFDb25jID0gTWF0aC5tYXgoMC4zNSwgdGhpcy5yMUNvbmMgLSAwLjA4ICogdG90YWxMZWFrRHJhZyAqIGR0KTtcbiAgICAgIHRoaXMuY29udGFpbm1lbnRQY3QgPSBNYXRoLm1heCgwLCB0aGlzLmNvbnRhaW5tZW50UGN0IC0gNS4yICogdG90YWxMZWFrRHJhZyAqIGR0KTtcblxuICAgICAgaWYgKHRoaXMuY29udGFpbm1lbnRQY3QgPD0gMCkge1xuICAgICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uR2FtZU92ZXI/LignQ29udGFpbm1lbnQgbG9zdCBkdWUgdG8gdW5zZWFsZWQgcGlwZSBsZWFrcyEnLCB0aGlzLnNjb3JlKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIFJlYWN0aW9uIGtpbmV0aWNzIGludGVncmF0aW9uIChMZSBDaGF0ZWxpZXIncyBQcmluY2lwbGUpXG4gICAgdGhpcy5yZWNvbXB1dGVSYXRlcygpO1xuICAgIGNvbnN0IG5ldFJhdGUgPSB0aGlzLnJhdGVGd2QgLSB0aGlzLnJhdGVSZXY7XG4gICAgY29uc3Qgc3RlcFNwZWVkID0gMC4yNjsgLy8gVHVuZWQgZm9yIHNhdGlzZnlpbmcgfjItNHMgZXF1aWxpYnJhdGlvbiAob3IgfjFzIHdpdGggY2F0YWx5c3QpXG4gICAgY29uc3QgZFhpID0gbmV0UmF0ZSAqIHN0ZXBTcGVlZCAqIGR0O1xuXG4gICAgLy8gU3RvaWNoaW9tZXRyaWMgY29uc2VydmF0aW9uIHdpdGggZ2VudGxlIGNsYW1waW5nXG4gICAgY29uc3QgbWF4Rm9yd2FyZCA9IE1hdGgubWluKHRoaXMucjFDb25jIC0gMC4xMiwgdGhpcy5yMkNvbmMgLSAwLjEyKTtcbiAgICBjb25zdCBtYXhSZXZlcnNlID0gdGhpcy5wcm9kQ29uYyAtIDAuMTI7XG4gICAgY29uc3QgY2xhbXBlZERYaSA9XG4gICAgICBkWGkgPiAwID8gTWF0aC5taW4oZFhpLCBNYXRoLm1heCgwLCBtYXhGb3J3YXJkKSkgOiBNYXRoLm1heChkWGksIC1NYXRoLm1heCgwLCBtYXhSZXZlcnNlKSk7XG5cbiAgICB0aGlzLnIxQ29uYyA9IE1hdGgubWF4KDAuMTIsIE1hdGgubWluKDYuNSwgdGhpcy5yMUNvbmMgLSBjbGFtcGVkRFhpICogMC41NSkpO1xuICAgIHRoaXMucjJDb25jID0gTWF0aC5tYXgoMC4xMiwgTWF0aC5taW4oNi41LCB0aGlzLnIyQ29uYyAtIGNsYW1wZWREWGkgKiAwLjU1KSk7XG4gICAgdGhpcy5wcm9kQ29uYyA9IE1hdGgubWF4KDAuMTIsIE1hdGgubWluKDguNSwgdGhpcy5wcm9kQ29uYyArIGNsYW1wZWREWGkgKiAxLjEpKTtcblxuICAgIC8vIEdlbnRsZSBwYXNzaXZlIGZlZWQtbGluZSByZXBsZW5pc2htZW50IHNvIHJlYWN0b3IgbmV2ZXIgc3RhcnZlcyBjb21wbGV0ZWx5XG4gICAgaWYgKHRoaXMucjFDb25jICsgdGhpcy5yMkNvbmMgKyB0aGlzLnByb2RDb25jIDwgNC41KSB7XG4gICAgICB0aGlzLnIxQ29uYyArPSAwLjEyICogZHQ7XG4gICAgICB0aGlzLnIyQ29uYyArPSAwLjEyICogZHQ7XG4gICAgfVxuXG4gICAgLy8gNC4gU2Vlc2F3IHRpbHQgZHluYW1pY3M6IHRpbHRzIHJpZ2h0ICgrcmFkKSB3aGVuIHJfZndkID4gcl9yZXYsIGxldmVscyBhdCBlcXVpbGlicml1bVxuICAgIGNvbnN0IHJhdGVTdW0gPSBNYXRoLm1heCgwLjE1LCB0aGlzLnJhdGVGd2QgKyB0aGlzLnJhdGVSZXYpO1xuICAgIGNvbnN0IGltYmFsYW5jZSA9ICh0aGlzLnJhdGVGd2QgLSB0aGlzLnJhdGVSZXYpIC8gcmF0ZVN1bTsgLy8gWy0xLi4xXVxuICAgIGNvbnN0IHRhcmdldEFuZ2xlID0gTWF0aC50YW5oKGltYmFsYW5jZSAqIDEuNjUpICogMC4zNjsgLy8gdXAgdG8gfjIwIGRlZ1xuICAgIHRoaXMuc2Vlc2F3QW5nbGUgKz0gKHRhcmdldEFuZ2xlIC0gdGhpcy5zZWVzYXdBbmdsZSkgKiBNYXRoLm1pbigxLCBkdCAqIDYuNSk7XG5cbiAgICAvLyA1LiBSZWNvbXB1dGUgeWllbGQgJiBvcHRpbWFsIGJvbnVzIHByb2dyZXNzXG4gICAgdGhpcy5yZWNvbXB1dGVZaWVsZCgpO1xuICAgIGNvbnN0IHdhc09wdGltYWwgPSB0aGlzLmlzT3B0aW1hbFlpZWxkO1xuICAgIHRoaXMuaXNPcHRpbWFsWWllbGQgPSB0aGlzLnlpZWxkUGN0ID49IHAudGFyZ2V0WWllbGRQY3QgJiYgdGhpcy5sZWFrcy5sZW5ndGggPT09IDA7XG5cbiAgICBpZiAodGhpcy5pc09wdGltYWxZaWVsZCkge1xuICAgICAgY29uc3Qgc3VycGx1cyA9IE1hdGgubWF4KDAsIHRoaXMueWllbGRQY3QgLSBwLnRhcmdldFlpZWxkUGN0KTtcbiAgICAgIGNvbnN0IHNwZWVkQm9udXMgPSB0aGlzLmNhdGFseXN0QWN0aXZlID8gMS4zMiA6IDEuMDtcbiAgICAgIGNvbnN0IGZpbGxSYXRlID0gKDkuNSArIHN1cnBsdXMgKiAwLjQ1KSAqIHNwZWVkQm9udXM7XG4gICAgICB0aGlzLmJhdGNoUHJvZ3Jlc3NQY3QgPSBNYXRoLm1pbigxMDAsIHRoaXMuYmF0Y2hQcm9ncmVzc1BjdCArIGZpbGxSYXRlICogZHQpO1xuICAgICAgdGhpcy5hZGRTY29yZSgoMTggKyBzdXJwbHVzICogMS41KSAqIGR0KTtcblxuICAgICAgdGhpcy55aWVsZEZsYXNoVGltZXIgKz0gZHQ7XG4gICAgICBpZiAoIXdhc09wdGltYWwgfHwgdGhpcy55aWVsZEZsYXNoVGltZXIgPj0gMi4zKSB7XG4gICAgICAgIHRoaXMueWllbGRGbGFzaFRpbWVyID0gMDtcbiAgICAgICAgdGhpcy5vcHRpbWFsU3RyZWFrICs9IDE7XG4gICAgICAgIHRoaXMueWllbGRCb251c0NvdW50ICs9IDE7XG4gICAgICAgIGNvbnN0IGJvbnVzUHRzID0gMTAwICsgTWF0aC5taW4oMTUwLCAodGhpcy5vcHRpbWFsU3RyZWFrIC0gMSkgKiAyNSk7XG4gICAgICAgIHRoaXMuYWRkU2NvcmUoYm9udXNQdHMpO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbllpZWxkRmxhc2g/Lihib251c1B0cywgdGhpcy55aWVsZEJvbnVzQ291bnQpO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5iYXRjaFByb2dyZXNzUGN0ID49IDEwMCkge1xuICAgICAgICBjb25zdCB0aW1lQm9udXMgPSBNYXRoLnJvdW5kKHRoaXMudGltZVJlbWFpbmluZ1NlYyAqIDE1KTtcbiAgICAgICAgdGhpcy5hZGRTY29yZSgzNTAgKyB0aW1lQm9udXMpO1xuICAgICAgICBpZiAodGhpcy5waGFzZUluZGV4ICsgMSA+PSBQSEFTRVMubGVuZ3RoKSB7XG4gICAgICAgICAgdGhpcy5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3Mub25WaWN0b3J5Py4odGhpcy5zY29yZSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5zY3JlZW4gPSAncGhhc2VfY2xlYXInO1xuICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUGhhc2VDbGVhcj8uKHRoaXMucGhhc2VJbmRleCwgdGhpcy5zY29yZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy55aWVsZEZsYXNoVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnlpZWxkRmxhc2hUaW1lciAtIGR0ICogMC41KTtcbiAgICAgIGlmICh0aGlzLnlpZWxkUGN0IDwgcC50YXJnZXRZaWVsZFBjdCAtIDgpIHtcbiAgICAgICAgdGhpcy5vcHRpbWFsU3RyZWFrID0gMDtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduUGlwZUxlYWsoKTogdm9pZCB7XG4gICAgY29uc3QgdXNlZFBpcGVzID0gbmV3IFNldCh0aGlzLmxlYWtzLm1hcCgobCkgPT4gbC5waXBlKSk7XG4gICAgY29uc3QgcGlwZTogJ3RvcCcgfCAnYm90dG9tJyA9XG4gICAgICB1c2VkUGlwZXMuaGFzKCd0b3AnKSA/ICdib3R0b20nIDogdXNlZFBpcGVzLmhhcygnYm90dG9tJykgPyAndG9wJyA6IE1hdGgucmFuZG9tKCkgPCAwLjUgPyAndG9wJyA6ICdib3R0b20nO1xuICAgIGNvbnN0IGxlYWs6IFBpcGVMZWFrID0ge1xuICAgICAgaWQ6IHRoaXMubmV4dExlYWtJZCsrLFxuICAgICAgcGlwZSxcbiAgICAgIG5vcm1YOiAwLjIyICsgTWF0aC5yYW5kb20oKSAqIDAuNTYsXG4gICAgICBzZXZlcml0eTogMC4zNSxcbiAgICAgIGFnZVNlYzogMCxcbiAgICAgIHNlYWxlZDogZmFsc2UsXG4gICAgfTtcbiAgICB0aGlzLmxlYWtzLnB1c2gobGVhayk7XG4gICAgdGhpcy5zZXRDYWxsb3V0KCdBTEVSVDogUGlwZSBsZWFrIGRldGVjdGVkISBUYXAgdGhlIGZsYXNoaW5nIHZhbHZlIHRvIHNlYWwgcHJlc3N1cmUhJywgJ3dhcm4nKTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vbkxlYWtTcGF3bj8uKGxlYWspO1xuICB9XG5cbiAgcHJpdmF0ZSByZWNvbXB1dGVSYXRlcygpOiB2b2lkIHtcbiAgICBjb25zdCBwID0gdGhpcy5waGFzZTtcbiAgICAvLyB2YW4gJ3QgSG9mZiBlcXVpbGlicml1bSBjb25zdGFudCBLX2VxKFQpXG4gICAgY29uc3QgdGVtcERlbHRhID0gcC5lbnRoYWxweVR5cGUgPT09ICdleG90aGVybWljJyA/IHAubmV1dHJhbFRlbXBDIC0gdGhpcy50ZW1wQyA6IHRoaXMudGVtcEMgLSBwLm5ldXRyYWxUZW1wQztcbiAgICBjb25zdCBrRXEgPSBNYXRoLm1heCgwLjE0LCBNYXRoLm1pbig5LjUsIE1hdGguZXhwKHRlbXBEZWx0YSAvIDEzOCkpKTtcblxuICAgIC8vIEFycmhlbml1cyBraW5ldGljIHNwZWVkIGsoVCk6IGhpZ2hlciBUIHNwZWVkcyBCT1RIIGZvcndhcmQgJiByZXZlcnNlIHJhdGVzXG4gICAgY29uc3Qgbm9ybVQgPSBNYXRoLm1heCgwLCAodGhpcy50ZW1wQyAtIDE1MCkgLyA1NTApO1xuICAgIGNvbnN0IGFycmhlbml1cyA9IDAuMyArIDEuNTUgKiBNYXRoLnBvdyhub3JtVCwgMS4xOCk7XG5cbiAgICAvLyBQcmVzc3VyZSBjb21wcmVzc2lvbiBmYWN0b3I6IGZhdm9ycyBzaWRlIHdpdGggRkVXRVIgZ2FzIG1vbGVzXG4gICAgY29uc3QgcE5vcm0gPSB0aGlzLnByZXNzdXJlQXRtIC8gMS40O1xuICAgIGNvbnN0IGZ3ZFByZXNzID0gTWF0aC5wb3cocE5vcm0sIHAucmVhY3RhbnRHYXNNb2xlcyAqIDAuNTIpO1xuICAgIGNvbnN0IHJldlByZXNzID0gTWF0aC5wb3cocE5vcm0sIHAucHJvZHVjdEdhc01vbGVzICogMC41Mik7XG5cbiAgICAvLyBDYXRhbHlzdCBtdWx0aXBsaWVzIEJPVEggZm9yd2FyZCAmIHJldmVyc2UgcmF0ZXMgaWRlbnRpY2FsbHkgKDIuOHgpIC0+IHplcm8gZXF1aWxpYnJpdW0gc2hpZnQhXG4gICAgY29uc3QgY2F0TXVsdCA9IHRoaXMuY2F0YWx5c3RBY3RpdmUgPyAyLjggOiAxLjA7XG5cbiAgICBjb25zdCByMUFjdCA9IE1hdGgubWF4KDAuMDgsIHRoaXMucjFDb25jKTtcbiAgICBjb25zdCByMkFjdCA9IE1hdGgubWF4KDAuMDgsIHRoaXMucjJDb25jKTtcbiAgICBjb25zdCBwQWN0ID0gTWF0aC5tYXgoMC4wOCwgdGhpcy5wcm9kQ29uYyk7XG5cbiAgICB0aGlzLnJhdGVGd2QgPSBjYXRNdWx0ICogYXJyaGVuaXVzICoga0VxICogZndkUHJlc3MgKiBNYXRoLnBvdyhyMUFjdCAqIHIyQWN0LCAwLjU1KSAqIDAuNDI7XG4gICAgdGhpcy5yYXRlUmV2ID0gY2F0TXVsdCAqIGFycmhlbml1cyAqIHJldlByZXNzICogTWF0aC5wb3cocEFjdCwgMS4xKSAqIDAuNjU7XG4gIH1cblxuICBwcml2YXRlIHJlY29tcHV0ZVlpZWxkKCk6IHZvaWQge1xuICAgIGNvbnN0IHRvdGFsID0gdGhpcy5yMUNvbmMgKyB0aGlzLnIyQ29uYyArIHRoaXMucHJvZENvbmM7XG4gICAgaWYgKHRvdGFsIDw9IDAuMDAxKSB7XG4gICAgICB0aGlzLnlpZWxkUGN0ID0gMDtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgcmF3ID0gKHRoaXMucHJvZENvbmMgLyB0b3RhbCkgKiAxMDA7XG4gICAgdGhpcy55aWVsZFBjdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDk5LCByYXcpKTtcbiAgfVxuXG4gIHByaXZhdGUgYWRkU2NvcmUocG9pbnRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNjb3JlID0gTWF0aC5yb3VuZCh0aGlzLnNjb3JlICsgcG9pbnRzKTtcbiAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuaGlnaFNjb3JlKSB7XG4gICAgICB0aGlzLmhpZ2hTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZXRDYWxsb3V0KHRleHQ6IHN0cmluZywgdHlwZTogJ2luZm8nIHwgJ2dvb2QnIHwgJ3dhcm4nIHwgJ2NhdGFseXN0Jyk6IHZvaWQge1xuICAgIHRoaXMuY2FsbG91dFRleHQgPSB0ZXh0O1xuICAgIHRoaXMuY2FsbG91dFR5cGUgPSB0eXBlO1xuICB9XG5cbiAgcHVibGljIGdldFNuYXBzaG90KCk6IFJlYWN0b3JTbmFwc2hvdCB7XG4gICAgY29uc3QgcCA9IHRoaXMucGhhc2U7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBwaGFzZUluZGV4OiB0aGlzLnBoYXNlSW5kZXgsXG4gICAgICBwaGFzZVRpdGxlOiBwLnRpdGxlLFxuICAgICAgc2NvcmU6IE1hdGgucm91bmQodGhpcy5zY29yZSksXG4gICAgICBoaWdoU2NvcmU6IE1hdGgucm91bmQodGhpcy5oaWdoU2NvcmUpLFxuICAgICAgbGl2ZXM6IE1hdGgubWF4KDAsIE1hdGguY2VpbCh0aGlzLmNvbnRhaW5tZW50UGN0IC8gMzQpKSxcbiAgICAgIGNvbnRhaW5tZW50UGN0OiBNYXRoLnJvdW5kKHRoaXMuY29udGFpbm1lbnRQY3QpLFxuICAgICAgdGltZVJlbWFpbmluZ1NlYzogTWF0aC5yb3VuZCh0aGlzLnRpbWVSZW1haW5pbmdTZWMgKiAxMCkgLyAxMCxcbiAgICAgIHIxQ29uYzogTWF0aC5yb3VuZCh0aGlzLnIxQ29uYyAqIDEwMCkgLyAxMDAsXG4gICAgICByMkNvbmM6IE1hdGgucm91bmQodGhpcy5yMkNvbmMgKiAxMDApIC8gMTAwLFxuICAgICAgcHJvZENvbmM6IE1hdGgucm91bmQodGhpcy5wcm9kQ29uYyAqIDEwMCkgLyAxMDAsXG4gICAgICB5aWVsZFBjdDogTWF0aC5yb3VuZCh0aGlzLnlpZWxkUGN0ICogMTApIC8gMTAsXG4gICAgICB0YXJnZXRZaWVsZFBjdDogcC50YXJnZXRZaWVsZFBjdCxcbiAgICAgIGJhdGNoUHJvZ3Jlc3NQY3Q6IE1hdGgucm91bmQodGhpcy5iYXRjaFByb2dyZXNzUGN0ICogMTApIC8gMTAsXG4gICAgICB5aWVsZEJvbnVzQ291bnQ6IHRoaXMueWllbGRCb251c0NvdW50LFxuICAgICAgcHJlc3N1cmVBdG06IE1hdGgucm91bmQodGhpcy5wcmVzc3VyZUF0bSAqIDEwMCkgLyAxMDAsXG4gICAgICB0ZW1wQzogTWF0aC5yb3VuZCh0aGlzLnRlbXBDKSxcbiAgICAgIGNhdGFseXN0QWN0aXZlOiB0aGlzLmNhdGFseXN0QWN0aXZlLFxuICAgICAgcmF0ZUZ3ZDogTWF0aC5yb3VuZCh0aGlzLnJhdGVGd2QgKiAxMDApIC8gMTAwLFxuICAgICAgcmF0ZVJldjogTWF0aC5yb3VuZCh0aGlzLnJhdGVSZXYgKiAxMDApIC8gMTAwLFxuICAgICAgc2Vlc2F3QW5nbGU6IE1hdGgucm91bmQodGhpcy5zZWVzYXdBbmdsZSAqIDEwMDApIC8gMTAwMCxcbiAgICAgIGlzT3B0aW1hbFlpZWxkOiB0aGlzLmlzT3B0aW1hbFlpZWxkLFxuICAgICAgYWN0aXZlTGVha3M6IHRoaXMubGVha3MubGVuZ3RoLFxuICAgICAgY2FsbG91dFRleHQ6IHRoaXMuY2FsbG91dFRleHQsXG4gICAgICBjYWxsb3V0VHlwZTogdGhpcy5jYWxsb3V0VHlwZSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiAwLjUsXG4gICAgICAgIHk6IDAuNSxcbiAgICAgICAgY2F0YWx5c3RBY3RpdmU6IHRoaXMuY2F0YWx5c3RBY3RpdmUsXG4gICAgICAgIHByZXNzdXJlQXRtOiBNYXRoLnJvdW5kKHRoaXMucHJlc3N1cmVBdG0gKiAxMDApIC8gMTAwLFxuICAgICAgICB0ZW1wQzogTWF0aC5yb3VuZCh0aGlzLnRlbXBDKSxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUNBbkIsc0JBQW1CO0FBRVosTUFBTSxZQUFOLGNBQXdCLGNBQUFDLFFBQU8sTUFBTTtBQUFBLElBQzFDLGNBQWM7QUFDWixZQUFNLEVBQUUsS0FBSyxZQUFZLENBQUM7QUFBQSxJQUM1QjtBQUFBLElBRU8sVUFBZ0I7QUFDckIsWUFBTSxFQUFFLE9BQU8sT0FBTyxJQUFJLEtBQUs7QUFDL0IsWUFBTSxLQUFLLFFBQVE7QUFDbkIsWUFBTSxLQUFLLFNBQVM7QUFFcEIsWUFBTSxLQUFLLEtBQUssSUFBSSxVQUFVLElBQUksSUFBSSxPQUFPLFFBQVEsTUFBUTtBQUM3RCxZQUFNLFFBQVEsS0FBSyxJQUFJLFVBQVUsSUFBSSxLQUFLLElBQUksS0FBSyxJQUFJLE9BQVEsRUFBRSxlQUFlLEdBQUcsU0FBVSxHQUFHO0FBQ2hHLFlBQU0sVUFBVSxLQUFLLElBQUksVUFBVSxLQUFLLEtBQUssS0FBSyxJQUFJLEdBQUcsR0FBRyxPQUFRLEVBQUUsVUFBVSxHQUFHLEdBQUc7QUFDdEYsWUFBTSxRQUFRLEtBQUssSUFDaEIsS0FBSyxJQUFJLEtBQUssSUFBSSxxQ0FBcUM7QUFBQSxRQUN0RCxZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBRWhCLFdBQUssS0FBSyxHQUFHLFlBQVksQ0FBQyxVQUFrQjtBQUMxQyxnQkFBUSxRQUFRLEtBQUssSUFBSSxHQUFHLE1BQU0sS0FBSztBQUFBLE1BQ3pDLENBQUM7QUFFRCxXQUFLLEtBQUssR0FBRyxZQUFZLE1BQU07QUFDN0IsV0FBRyxRQUFRO0FBQ1gsY0FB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Q2hCO0FBQUEsRUFDRjs7O0FGanlEQSxNQUFNLFNBQXVDO0FBQUEsSUFDM0MsTUFBTSxlQUFBRSxRQUFPO0FBQUEsSUFDYixRQUFRO0FBQUEsSUFDUixPQUFPLE9BQU8sY0FBYztBQUFBLElBQzVCLFFBQVEsT0FBTyxlQUFlO0FBQUEsSUFDOUIsaUJBQWlCO0FBQUEsSUFDakIsT0FBTztBQUFBLE1BQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUNuQixZQUFZLGVBQUFBLFFBQU8sTUFBTTtBQUFBLElBQzNCO0FBQUEsSUFDQSxRQUFRO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxjQUFjO0FBQUEsTUFDZCxhQUFhO0FBQUEsSUFDZjtBQUFBLElBQ0EsT0FBTyxDQUFDLFdBQVcsWUFBWTtBQUFBLEVBQ2pDO0FBRUEsTUFBTSxPQUFPLElBQUksZUFBQUEsUUFBTyxLQUFLLE1BQU07QUFHbkMsU0FBTyxpQkFBaUIsb0JBQW9CLENBQUMsVUFBVTtBQUNyRCxVQUFNLGVBQWU7QUFBQSxFQUN2QixDQUFDO0FBR0QsV0FBUztBQUFBLElBQ1A7QUFBQSxJQUNBLENBQUMsTUFBTTtBQUNMLFVBQUksRUFBRSxrQkFBa0IsbUJBQW1CO0FBQ3pDLFVBQUUsZUFBZTtBQUFBLE1BQ25CO0FBQUEsSUFDRjtBQUFBLElBQ0EsRUFBRSxTQUFTLE1BQU07QUFBQSxFQUNuQjtBQUVBLE1BQU8sZUFBUTsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJ0YXJnZXRBbmdsZSIsICJQaGFzZXIiLCAicngiLCAiUGhhc2VyIl0KfQo=
