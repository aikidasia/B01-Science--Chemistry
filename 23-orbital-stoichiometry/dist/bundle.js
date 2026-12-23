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

  // ../tmp/pf-build-phaser-shim-nMYj7g/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-nMYj7g/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var AudioManager = class {
    ctx = null;
    bgm = null;
    muted = false;
    unlocked = false;
    // Continuous engine roar nodes
    roarSource = null;
    roarGain = null;
    roarFilter = null;
    roarSubOsc = null;
    roarSubGain = null;
    // Continuous RCS hiss nodes
    rcsSource = null;
    rcsGain = null;
    rcsActive = false;
    noiseBuffer = null;
    constructor(initialMuted = false) {
      this.muted = initialMuted;
    }
    isMuted() {
      return this.muted;
    }
    setMuted(muted) {
      this.muted = muted;
      if (this.bgm) {
        this.bgm.muted = muted;
      }
      if (muted) {
        this.stopRocketRoar();
        this.setRcsHiss(false);
      } else if (this.unlocked && this.bgm && this.bgm.paused) {
        this.bgm.play().catch(() => {
        });
      }
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    unlock() {
      if (this.unlocked) {
        if (this.ctx && this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {
          });
        }
        if (this.bgm && this.bgm.paused && !this.muted) {
          this.bgm.play().catch(() => {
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
          this.buildNoiseBuffer();
        }
      } catch {
        this.ctx = null;
      }
      try {
        this.bgm = new Audio("assets/audio/bgm_spaceport.mp3");
        this.bgm.loop = true;
        this.bgm.volume = 0.3;
        this.bgm.muted = this.muted;
        if (!this.muted) {
          this.bgm.play().catch(() => {
          });
        }
      } catch {
        this.bgm = null;
      }
    }
    buildNoiseBuffer() {
      if (!this.ctx) return;
      const sampleRate = this.ctx.sampleRate;
      const len = sampleRate * 2;
      const buffer = this.ctx.createBuffer(1, len, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }
    playClick() {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(680, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.045);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.05);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.055);
    }
    playPumpTick(normalizedLevel) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      const baseFreq = 180 + Math.max(0, Math.min(1, normalizedLevel)) * 260;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.15, now + 0.04);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.045);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
    }
    playRatioLock() {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 1046.5];
      notes.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        const t = now + idx * 0.055;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.11, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.24);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.26);
      });
    }
    playCountdownBeep(isIgnition = false) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = isIgnition ? "sawtooth" : "square";
      osc.frequency.setValueAtTime(isIgnition ? 880 : 440, now);
      const dur = isIgnition ? 0.35 : 0.14;
      gain.gain.setValueAtTime(isIgnition ? 0.12 : 0.07, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }
    startRocketRoar() {
      if (this.muted || !this.ctx || !this.noiseBuffer || this.roarSource) return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(420, now);
      filter.Q.setValueAtTime(1.2, now);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 0.35);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(now);
      const sub = this.ctx.createOscillator();
      sub.type = "sawtooth";
      sub.frequency.setValueAtTime(52, now);
      const subGain = this.ctx.createGain();
      subGain.gain.setValueAtTime(1e-3, now);
      subGain.gain.linearRampToValueAtTime(0.11, now + 0.35);
      sub.connect(subGain);
      subGain.connect(this.ctx.destination);
      sub.start(now);
      this.roarSource = src;
      this.roarFilter = filter;
      this.roarGain = gain;
      this.roarSubOsc = sub;
      this.roarSubGain = subGain;
    }
    setRocketRoarIntensity(intensity) {
      if (!this.ctx || !this.roarGain || !this.roarFilter || !this.roarSubGain) {
        return;
      }
      const clamped = Math.max(0, Math.min(1, intensity));
      const now = this.ctx.currentTime;
      this.roarGain.gain.setTargetAtTime(0.04 + clamped * 0.24, now, 0.06);
      this.roarFilter.frequency.setTargetAtTime(220 + clamped * 560, now, 0.08);
      this.roarSubGain.gain.setTargetAtTime(0.02 + clamped * 0.1, now, 0.06);
    }
    stopRocketRoar() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      try {
        if (this.roarGain) {
          this.roarGain.gain.cancelScheduledValues(now);
          this.roarGain.gain.setTargetAtTime(1e-4, now, 0.08);
        }
        if (this.roarSubGain) {
          this.roarSubGain.gain.cancelScheduledValues(now);
          this.roarSubGain.gain.setTargetAtTime(1e-4, now, 0.08);
        }
        const oldSrc = this.roarSource;
        const oldSub = this.roarSubOsc;
        setTimeout(() => {
          try {
            oldSrc?.stop();
            oldSub?.stop();
          } catch {
          }
        }, 260);
      } catch {
      }
      this.roarSource = null;
      this.roarGain = null;
      this.roarFilter = null;
      this.roarSubOsc = null;
      this.roarSubGain = null;
    }
    setRcsHiss(active) {
      if (this.muted || !this.ctx || !this.noiseBuffer) {
        active = false;
      }
      if (active === this.rcsActive) return;
      this.rcsActive = active;
      if (active && this.ctx && this.noiseBuffer) {
        const now = this.ctx.currentTime;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        src.loop = true;
        const hp = this.ctx.createBiquadFilter();
        hp.type = "bandpass";
        hp.frequency.setValueAtTime(2400, now);
        hp.Q.setValueAtTime(0.9, now);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(1e-3, now);
        gain.gain.linearRampToValueAtTime(0.08, now + 0.03);
        src.connect(hp);
        hp.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(now);
        this.rcsSource = src;
        this.rcsGain = gain;
      } else if (this.ctx) {
        const now = this.ctx.currentTime;
        if (this.rcsGain) {
          this.rcsGain.gain.setTargetAtTime(1e-4, now, 0.03);
        }
        const oldSrc = this.rcsSource;
        setTimeout(() => {
          try {
            oldSrc?.stop();
          } catch {
          }
        }, 120);
        this.rcsSource = null;
        this.rcsGain = null;
      }
    }
    playBounceWarning() {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      for (let i = 0; i < 2; i++) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sawtooth";
        const t = now + i * 0.16;
        osc.frequency.setValueAtTime(520, t);
        osc.frequency.linearRampToValueAtTime(340, t + 0.12);
        gain.gain.setValueAtTime(0.08, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.13);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.14);
      }
    }
    playDockingClunk() {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const thud = this.ctx.createOscillator();
      const thudGain = this.ctx.createGain();
      thud.type = "triangle";
      thud.frequency.setValueAtTime(145, now);
      thud.frequency.exponentialRampToValueAtTime(42, now + 0.16);
      thudGain.gain.setValueAtTime(0.32, now);
      thudGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.22);
      thud.connect(thudGain);
      thudGain.connect(this.ctx.destination);
      thud.start(now);
      thud.stop(now + 0.24);
      const ring = this.ctx.createOscillator();
      const ringGain = this.ctx.createGain();
      ring.type = "square";
      ring.frequency.setValueAtTime(790, now + 0.03);
      ring.frequency.exponentialRampToValueAtTime(510, now + 0.18);
      ringGain.gain.setValueAtTime(0.09, now + 0.03);
      ringGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.2);
      ring.connect(ringGain);
      ringGain.connect(this.ctx.destination);
      ring.start(now + 0.03);
      ring.stop(now + 0.22);
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "sine";
        const t = now + 0.18 + i * 0.07;
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(1e-3, t);
        g.gain.linearRampToValueAtTime(0.09, t + 0.02);
        g.gain.exponentialRampToValueAtTime(1e-3, t + 0.32);
        osc.connect(g);
        g.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.34);
      });
    }
    playFailTone() {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.45);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.48);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.5);
    }
  };

  // src/platform.ts
  var SAVE_KEY = "orbital_stoichiometry_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    records: {},
    lastMissionIndex: 0,
    muted: false
  };
  var memoryFallback = /* @__PURE__ */ new Map();
  function cloneDefault() {
    return {
      schemaVersion: DEFAULT_SAVE.schemaVersion,
      records: {},
      lastMissionIndex: 0,
      muted: false
    };
  }
  async function loadSaveData() {
    try {
      const storage = window.pillowfort?.storage;
      let raw = null;
      if (storage?.get) {
        raw = await Promise.race([
          storage.get(SAVE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
      } else {
        try {
          const ls = window.localStorage.getItem(SAVE_KEY);
          raw = ls ? JSON.parse(ls) : memoryFallback.get(SAVE_KEY) ?? null;
        } catch {
          raw = memoryFallback.get(SAVE_KEY) ?? null;
        }
      }
      if (!raw || typeof raw !== "object") return cloneDefault();
      const obj = raw;
      const records = {};
      if (obj.records && typeof obj.records === "object") {
        for (const [k, v] of Object.entries(obj.records)) {
          const id = Number(k);
          if (Number.isFinite(id) && v && typeof v === "object") {
            const rec = v;
            records[id] = {
              completed: Boolean(rec.completed),
              bestScore: Number.isFinite(rec.bestScore) ? Number(rec.bestScore) : 0,
              bestGrade: rec.bestGrade || ""
            };
          }
        }
      }
      return {
        schemaVersion: 1,
        records,
        lastMissionIndex: Number.isFinite(obj.lastMissionIndex) ? Math.max(0, Math.min(2, Number(obj.lastMissionIndex))) : 0,
        muted: Boolean(obj.muted)
      };
    } catch {
      return cloneDefault();
    }
  }
  async function persistSaveData(data) {
    memoryFallback.set(SAVE_KEY, data);
    try {
      const storage = window.pillowfort?.storage;
      if (storage?.set) {
        await storage.set(SAVE_KEY, data);
      } else {
        try {
          window.localStorage.setItem(SAVE_KEY, JSON.stringify(data));
        } catch {
        }
      }
    } catch {
    }
  }
  function registerAutoSave(getData) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({ [SAVE_KEY]: getData() }),
        { intervalMs: 12e3 }
      );
    }
    return () => {
    };
  }

  // src/scenes/SpaceScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/missions.ts
  var MISSIONS = [
    {
      id: 1,
      codeName: "MISSION 01",
      title: "ORBITAL RELAY SAT",
      shortTitle: "Relay Sat",
      rocketKey: "rocket_relay",
      equationDisplay: "2 H\u2082 + O\u2082 \u2192 2 H\u2082O",
      fuelName: "LIQUID HYDROGEN",
      fuelFormula: "H\u2082",
      fuelMolarMass: 2,
      fuelCoeff: 2,
      oxName: "LIQUID OXYGEN",
      oxFormula: "O\u2082",
      oxMolarMass: 32,
      oxCoeff: 1,
      targetBurnKg: 900,
      targetFuelKg: 100,
      targetOxKg: 800,
      maxFuelKg: 250,
      maxOxKg: 1400,
      fuelStep: 5,
      oxStep: 20,
      fuelBigStep: 25,
      oxBigStep: 100,
      targetAltitudeKm: 200,
      dryMassKg: 420,
      driftAccelX: 0,
      driftAccelY: 0,
      rcsAccel: 155,
      briefing: "Light orbital relay satellite. Balance liquid H\u2082 and O\u2082 (1:8 mass ratio) for 900 kg total propellant burn to reach 200 km orbit."
    },
    {
      id: 2,
      codeName: "MISSION 02",
      title: "ASYMMETRIC CARGO POD",
      shortTitle: "Cargo Pod",
      rocketKey: "rocket_cargo",
      equationDisplay: "2 H\u2082 + O\u2082 \u2192 2 H\u2082O",
      fuelName: "LIQUID HYDROGEN",
      fuelFormula: "H\u2082",
      fuelMolarMass: 2,
      fuelCoeff: 2,
      oxName: "LIQUID OXYGEN",
      oxFormula: "O\u2082",
      oxMolarMass: 32,
      oxCoeff: 1,
      targetBurnKg: 1350,
      targetFuelKg: 150,
      targetOxKg: 1200,
      maxFuelKg: 350,
      maxOxKg: 2e3,
      fuelStep: 5,
      oxStep: 25,
      fuelBigStep: 25,
      oxBigStep: 100,
      targetAltitudeKm: 320,
      dryMassKg: 640,
      driftAccelX: -8,
      driftAccelY: 22,
      rcsAccel: 135,
      briefing: "Side-mounted cargo pod adds orbital drift! Calculate exact hydrolox mass for a 1,350 kg burn and counteract asymmetric drift during docking."
    },
    {
      id: 3,
      codeName: "MISSION 03",
      title: "MULTI-STAGE HEAVY PAYLOAD",
      shortTitle: "Heavy Lift",
      rocketKey: "rocket_heavy",
      equationDisplay: "N\u2082H\u2084 + 2 H\u2082O\u2082 \u2192 N\u2082 + 4 H\u2082O",
      fuelName: "HYDRAZINE",
      fuelFormula: "N\u2082H\u2084",
      fuelMolarMass: 32,
      fuelCoeff: 1,
      oxName: "HYDROGEN PEROXIDE",
      oxFormula: "H\u2082O\u2082",
      oxMolarMass: 34,
      oxCoeff: 2,
      targetBurnKg: 2500,
      targetFuelKg: 800,
      targetOxKg: 1700,
      maxFuelKg: 1400,
      maxOxKg: 2800,
      fuelStep: 20,
      oxStep: 25,
      fuelBigStep: 100,
      oxBigStep: 100,
      targetAltitudeKm: 450,
      dryMassKg: 1150,
      driftAccelX: -12,
      driftAccelY: -18,
      rcsAccel: 118,
      briefing: "Hypergolic heavy-lift booster! Balance 1 mol N\u2082H\u2084 (32 g/mol) with 2 mol H\u2082O\u2082 (34 g/mol) for 2,500 kg total burn to reach 450 km station orbit."
    }
  ];
  function evaluateStoichiometry(mission, fuelKg, oxKg) {
    const fKg = Math.max(0, fuelKg);
    const oKg = Math.max(0, oxKg);
    const fuelMoles = fKg * 1e3 / mission.fuelMolarMass;
    const oxMoles = oKg * 1e3 / mission.oxMolarMass;
    const xiFuel = fuelMoles / mission.fuelCoeff;
    const xiOx = oxMoles / mission.oxCoeff;
    const xi = Math.min(xiFuel, xiOx);
    const burnedFuelKg = xi * mission.fuelCoeff * mission.fuelMolarMass / 1e3;
    const burnedOxKg = xi * mission.oxCoeff * mission.oxMolarMass / 1e3;
    const totalBurnedKg = burnedFuelKg + burnedOxKg;
    const excessFuelKg = Math.max(0, fKg - burnedFuelKg);
    const excessOxKg = Math.max(0, oKg - burnedOxKg);
    const excessTotalKg = excessFuelKg + excessOxKg;
    const idealOxPerFuel = mission.oxCoeff * mission.oxMolarMass / (mission.fuelCoeff * mission.fuelMolarMass);
    const actualOxPerFuel = fKg > 0 ? oKg / fKg : 0;
    let ratioErrorPct = 100;
    if (fKg > 0 && oKg > 0) {
      ratioErrorPct = Math.abs(actualOxPerFuel - idealOxPerFuel) / idealOxPerFuel * 100;
    }
    const isBalanced = fKg > 0 && oKg > 0 && ratioErrorPct <= 2.2;
    let limitingReactant = "none";
    if (fKg > 0 || oKg > 0) {
      if (isBalanced) {
        limitingReactant = "balanced";
      } else if (xiFuel < xiOx) {
        limitingReactant = "fuel";
      } else {
        limitingReactant = "oxidizer";
      }
    }
    let predictedApoapsisKm = 0;
    if (totalBurnedKg > 0) {
      const nominalWet = mission.dryMassKg + mission.targetBurnKg;
      const nominalRatio = Math.log(nominalWet / mission.dryMassKg);
      const effectiveDry = mission.dryMassKg + excessTotalKg * 1.35;
      const actualWet = effectiveDry + totalBurnedKg;
      const actualRatio = Math.log(actualWet / effectiveDry);
      const deltaVFraction = actualRatio / nominalRatio;
      predictedApoapsisKm = Math.max(
        0,
        Math.round(mission.targetAltitudeKm * Math.pow(deltaVFraction, 1.35))
      );
    }
    const excessPenalty = totalBurnedKg > 0 ? Math.min(55, excessTotalKg / mission.targetBurnKg * 95) : 55;
    const burnDeviationPenalty = Math.min(
      40,
      Math.abs(totalBurnedKg - mission.targetBurnKg) / mission.targetBurnKg * 55
    );
    const efficiencyScore = Math.max(
      0,
      Math.min(100, Math.round(100 - excessPenalty - burnDeviationPenalty))
    );
    let grade = "D";
    if (efficiencyScore >= 95) grade = "S";
    else if (efficiencyScore >= 85) grade = "A";
    else if (efficiencyScore >= 72) grade = "B";
    else if (efficiencyScore >= 55) grade = "C";
    else grade = "D";
    return {
      fuelKg: fKg,
      oxKg: oKg,
      fuelMoles,
      oxMoles,
      burnedFuelKg,
      burnedOxKg,
      totalBurnedKg,
      excessFuelKg,
      excessOxKg,
      excessTotalKg,
      limitingReactant,
      idealOxPerFuel,
      actualOxPerFuel,
      ratioErrorPct,
      isBalanced,
      predictedApoapsisKm,
      efficiencyScore,
      grade
    };
  }

  // src/scenes/SpaceScene.ts
  var SpaceScene = class extends import_phaser.default.Scene {
    ui;
    audio;
    saveData;
    phase = "title";
    missionIndex = 0;
    fuelKg = 0;
    oxKg = 0;
    score = 0;
    altitudeKm = 0;
    velocityMs = 0;
    apoapsisKm = 0;
    dockDistance = 0;
    evalData;
    // Scene display objects
    bgLaunch;
    bgOrbit;
    starfield;
    alignGuide;
    gantry;
    rocket;
    station;
    beaconGlow;
    engineGlow;
    particles = [];
    // Layout anchors
    viewW = 1280;
    viewH = 720;
    padX = 340;
    padY = 580;
    // Phase timers & physics state
    phaseTime = 0;
    lastCountdownStep = 4;
    propellantRemaining = 1;
    reserveFuel = 1;
    reserveHolding = false;
    usedReserveBurn = false;
    // Docking physics
    dockX = 240;
    dockY = 360;
    dockVx = 0;
    dockVy = 0;
    stationX = 960;
    stationY = 360;
    rcsFuel = 1;
    dockLockedTimer = 0;
    dockImpactSpeed = 0;
    // Controls
    keys;
    touchRcs = {
      up: false,
      down: false,
      left: false,
      right: false,
      brake: false
    };
    resizeHandler;
    cryoTimer = 0;
    sparkleTimer = 0;
    sceneReady = false;
    pendingPhase = null;
    constructor() {
      super({ key: "SpaceScene" });
    }
    injectDependencies(ui, audio, saveData) {
      this.ui = ui;
      this.audio = audio;
      this.saveData = saveData;
      this.missionIndex = saveData.lastMissionIndex || 0;
    }
    preload() {
      this.load.image("spaceport_launch", "assets/backgrounds/spaceport_launch.png");
      this.load.image("space_orbit", "assets/backgrounds/space_orbit.png");
      this.load.image("rocket_relay", "assets/sprites/rocket_relay.png");
      this.load.image("rocket_cargo", "assets/sprites/rocket_cargo.png");
      this.load.image("rocket_heavy", "assets/sprites/rocket_heavy.png");
      this.load.image("space_station", "assets/sprites/space_station.png");
      this.load.image("gantry_tower", "assets/sprites/gantry_tower.png");
    }
    create() {
      this.createParticleTextures();
      this.bgLaunch = this.add.image(0, 0, "spaceport_launch").setOrigin(0.5, 0.5).setDepth(0);
      this.bgOrbit = this.add.image(0, 0, "space_orbit").setOrigin(0.5, 0.5).setDepth(1).setAlpha(0);
      this.starfield = this.add.graphics().setDepth(2);
      this.alignGuide = this.add.graphics().setDepth(4);
      this.gantry = this.add.image(0, 0, "gantry_tower").setOrigin(0.5, 1).setDepth(5);
      this.beaconGlow = this.add.image(0, 0, "pf_glow").setTint(16755243).setBlendMode(import_phaser.default.BlendModes.ADD).setDepth(6).setScale(0.9);
      this.engineGlow = this.add.image(0, 0, "pf_glow").setTint(3729663).setBlendMode(import_phaser.default.BlendModes.ADD).setDepth(6).setVisible(false);
      const mission = this.getMission();
      this.rocket = this.add.image(0, 0, mission.rocketKey).setOrigin(0.5, 1).setDepth(8);
      this.station = this.add.image(0, 0, "space_station").setOrigin(0.5, 0.5).setFlipX(true).setDepth(7).setVisible(false);
      if (this.input.keyboard) {
        this.keys = {
          up: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.UP),
          down: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.DOWN),
          left: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.LEFT),
          right: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.RIGHT),
          w: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          s: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          a: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          d: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
          space: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE),
          shift: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SHIFT)
        };
      }
      this.applyLayout(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.applyLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        this.sceneReady = false;
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
        this.audio?.stopRocketRoar();
        this.audio?.setRcsHiss(false);
      });
      this.sceneReady = true;
      const initialPhase = this.pendingPhase ?? "title";
      this.pendingPhase = null;
      this.loadMission(this.missionIndex, initialPhase);
    }
    createParticleTextures() {
      if (!this.textures.exists("pf_glow")) {
        const c = this.textures.createCanvas("pf_glow", 64, 64);
        if (c) {
          const ctx = c.getContext();
          const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
          grad.addColorStop(0, "rgba(255,255,255,1)");
          grad.addColorStop(0.4, "rgba(255,255,255,0.45)");
          grad.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 64, 64);
          c.refresh();
        }
      }
      if (!this.textures.exists("pf_smoke")) {
        const c = this.textures.createCanvas("pf_smoke", 48, 48);
        if (c) {
          const ctx = c.getContext();
          const grad = ctx.createRadialGradient(24, 24, 4, 24, 24, 24);
          grad.addColorStop(0, "rgba(235,245,255,0.85)");
          grad.addColorStop(0.6, "rgba(180,205,230,0.35)");
          grad.addColorStop(1, "rgba(150,175,200,0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 48, 48);
          c.refresh();
        }
      }
    }
    applyLayout(w, h) {
      this.viewW = Math.max(320, w);
      this.viewH = Math.max(240, h);
      const scaleLaunch = Math.max(this.viewW / 2048, this.viewH / 1024);
      this.bgLaunch.setScale(scaleLaunch).setPosition(this.viewW * 0.5, this.viewH * 0.5);
      const scaleOrbit = Math.max(this.viewW / 2048, this.viewH / 1024);
      this.bgOrbit.setScale(scaleOrbit).setPosition(this.viewW * 0.5, this.viewH * 0.5);
      const isPortraitNarrow = this.viewW <= 640 && this.viewH > this.viewW;
      this.padX = isPortraitNarrow ? this.viewW * 0.5 : this.viewW * 0.25;
      this.padY = isPortraitNarrow ? this.viewH * 0.42 : this.viewH * 0.87;
      const rocketHeightTarget = Math.min(this.viewH * (isPortraitNarrow ? 0.34 : 0.54), 350);
      const rScale = rocketHeightTarget / 512;
      this.rocket.setScale(rScale);
      this.gantry.setScale(rScale * 0.98);
      const stationScale = Math.min(this.viewH * 0.54, this.viewW * 0.36) / 512;
      this.station.setScale(stationScale);
      this.stationX = this.viewW * 0.77;
      this.stationY = this.viewH * 0.5;
      if (this.phase === "title" || this.phase === "fueling") {
        this.positionLaunchpadActors(0);
      } else if (this.phase === "docking") {
        this.station.setPosition(this.stationX, this.stationY);
      }
    }
    positionLaunchpadActors(gantryRetractPx) {
      this.rocket.setOrigin(0.5, 1).setAngle(0).setPosition(this.padX, this.padY);
      const gantryOffset = this.rocket.displayWidth * 0.56 + gantryRetractPx;
      this.gantry.setVisible(true).setPosition(this.padX - gantryOffset, this.padY);
      this.beaconGlow.setVisible(true).setPosition(
        this.gantry.x - this.gantry.displayWidth * 0.16,
        this.gantry.y - this.gantry.displayHeight * 0.94
      );
    }
    getMission() {
      return MISSIONS[this.missionIndex] || MISSIONS[0];
    }
    getRocketScreenPos() {
      return { x: this.rocket?.x ?? 0, y: this.rocket?.y ?? 0 };
    }
    loadMission(index, targetPhase = "fueling") {
      this.missionIndex = Math.max(0, Math.min(MISSIONS.length - 1, index));
      if (!this.sceneReady) {
        this.pendingPhase = targetPhase;
        return;
      }
      this.saveData.lastMissionIndex = this.missionIndex;
      persistSaveData(this.saveData);
      const mission = this.getMission();
      this.audio.stopRocketRoar();
      this.audio.setRcsHiss(false);
      this.clearParticles();
      this.fuelKg = Math.round(mission.targetFuelKg * 0.6 / mission.fuelStep) * mission.fuelStep;
      this.oxKg = Math.round(mission.targetOxKg * 0.45 / mission.oxStep) * mission.oxStep;
      this.evalData = evaluateStoichiometry(mission, this.fuelKg, this.oxKg);
      this.altitudeKm = 0;
      this.velocityMs = 0;
      this.apoapsisKm = 0;
      this.propellantRemaining = 1;
      this.reserveFuel = 1;
      this.usedReserveBurn = false;
      this.reserveHolding = false;
      this.dockLockedTimer = 0;
      this.rocket.setTexture(mission.rocketKey).setVisible(true);
      this.station.setVisible(false);
      this.engineGlow.setVisible(false);
      this.alignGuide.clear();
      this.starfield.clear();
      this.bgLaunch.setAlpha(1).setY(this.viewH * 0.5);
      this.bgOrbit.setAlpha(0);
      this.setPhase(targetPhase);
      this.applyLayout(this.viewW, this.viewH);
      this.ui.configureMission(mission, this.fuelKg, this.oxKg);
      this.ui.updateStoichiometryDisplay(this.evalData);
      this.ui.renderMissionChips(this.missionIndex, this.saveData.records);
    }
    setPhase(next) {
      this.phase = next;
      this.phaseTime = 0;
      this.ui.setPhase(next);
    }
    setFuel(fuelKg, oxKg) {
      const mission = this.getMission();
      this.fuelKg = Math.max(0, Math.min(mission.maxFuelKg, fuelKg));
      this.oxKg = Math.max(0, Math.min(mission.maxOxKg, oxKg));
      this.evalData = evaluateStoichiometry(mission, this.fuelKg, this.oxKg);
      this.audio.playPumpTick(
        (this.fuelKg / mission.maxFuelKg + this.oxKg / mission.maxOxKg) * 0.5
      );
      this.ui.updateStoichiometryDisplay(this.evalData, () => {
        this.audio.playRatioLock();
      });
    }
    triggerLaunch() {
      if (this.phase !== "fueling") return;
      if (this.evalData.totalBurnedKg <= 0) {
        this.audio.playFailTone();
        return;
      }
      this.audio.playClick();
      this.lastCountdownStep = 4;
      this.setPhase("countdown");
      this.ui.updateCountdown("T-3", "UMBILICAL RETRACTION");
    }
    setReserveBurnHold(holding) {
      this.reserveHolding = holding;
    }
    setTouchRcs(dir, active) {
      this.touchRcs[dir] = active;
    }
    update(_time, delta) {
      const dt = Math.min(0.05, Math.max(1e-3, delta / 1e3));
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.phaseTime += dt;
      this.updateParticles(dt);
      if (this.phase === "title" || this.phase === "fueling") {
        this.updateLaunchpadIdle(dt);
      } else if (this.phase === "countdown") {
        this.updateCountdown(dt);
      } else if (this.phase === "ascent") {
        this.updateAscent(dt);
      } else if (this.phase === "bounce") {
        this.updateBounce(dt);
      } else if (this.phase === "docking") {
        this.updateDocking(dt);
      }
    }
    updateLaunchpadIdle(dt) {
      const pulse = 0.55 + 0.45 * Math.sin(this.phaseTime * 4.2);
      this.beaconGlow.setAlpha(pulse).setScale(0.65 + pulse * 0.45);
      this.cryoTimer += dt;
      if (this.cryoTimer >= 0.14) {
        this.cryoTimer = 0;
        const vx = 18 + Math.random() * 24;
        const vy = -14 - Math.random() * 14;
        this.spawnParticle(
          "pf_smoke",
          this.rocket.x + this.rocket.displayWidth * 0.16,
          this.rocket.y - this.rocket.displayHeight * 0.58,
          vx,
          vy,
          1.1,
          0.22,
          0.85,
          13430527,
          0.38
        );
      }
    }
    updateCountdown(dt) {
      const duration = 2.4;
      const remain = Math.max(0, duration - this.phaseTime);
      const step = Math.ceil(remain / duration * 3);
      if (step < this.lastCountdownStep && step >= 1) {
        this.lastCountdownStep = step;
        this.audio.playCountdownBeep(false);
        const subs = ["", "MAIN ENGINE IGNITION", "PRESSURIZING TANKS", "UMBILICAL RETRACTION"];
        this.ui.updateCountdown(`T-${step}`, subs[step] || "LAUNCH SEQUENCE");
      }
      const retract = import_phaser.default.Math.Clamp(this.phaseTime / duration, 0, 1) * 70;
      this.positionLaunchpadActors(retract);
      this.cryoTimer += dt;
      if (this.cryoTimer >= 0.04) {
        this.cryoTimer = 0;
        const dir = Math.random() < 0.5 ? -1 : 1;
        this.spawnParticle(
          "pf_smoke",
          this.rocket.x + (Math.random() - 0.5) * 28,
          this.rocket.y - 6,
          dir * (50 + Math.random() * 90),
          -12 - Math.random() * 25,
          0.95,
          0.4,
          1.45,
          15398655,
          0.55
        );
      }
      this.ui.updateAscentHud(0, 0, 0, this.getMission().targetAltitudeKm, 1);
      if (this.phaseTime >= duration) {
        this.audio.playCountdownBeep(true);
        this.audio.startRocketRoar();
        this.cameras.main.shake(260, 4e-3);
        this.setPhase("ascent");
      }
    }
    updateAscent(dt) {
      const mission = this.getMission();
      const burnDuration = 4.6;
      const t = Math.min(1, this.phaseTime / burnDuration);
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      this.propellantRemaining = Math.max(0, 1 - t);
      this.apoapsisKm = this.evalData.predictedApoapsisKm * ease;
      this.altitudeKm = this.apoapsisKm * (0.42 + 0.58 * t);
      this.velocityMs = (2400 + this.evalData.predictedApoapsisKm / mission.targetAltitudeKm * 5100) * Math.sin(t * Math.PI * 0.5);
      this.audio.setRocketRoarIntensity(0.45 + 0.55 * (1 - t * 0.35));
      const targetX = this.viewW * 0.5;
      const targetY = this.viewH * 0.58;
      const curX = import_phaser.default.Math.Linear(this.padX, targetX, Math.min(1, t * 1.4));
      const curY = import_phaser.default.Math.Linear(this.padY, targetY, Math.min(1, t * 1.3));
      const jitterX = (Math.random() - 0.5) * 3.5;
      const jitterY = (Math.random() - 0.5) * 2.5;
      this.rocket.setPosition(curX + jitterX, curY + jitterY);
      this.rocket.setAngle(import_phaser.default.Math.Linear(0, 18, t));
      this.gantry.y += 420 * dt;
      this.beaconGlow.setVisible(false);
      this.bgLaunch.y = this.viewH * 0.5 + t * this.viewH * 0.55;
      this.bgLaunch.setAlpha(Math.max(0, 1 - t * 1.35));
      this.bgOrbit.setAlpha(Math.min(1, Math.max(0, (t - 0.25) * 1.45)));
      const rad = import_phaser.default.Math.DegToRad(this.rocket.angle);
      const nozzleX = this.rocket.x - Math.sin(rad) * 10;
      const nozzleY = this.rocket.y + Math.cos(rad) * 4;
      this.engineGlow.setVisible(true).setPosition(nozzleX, nozzleY + 18).setScale(1.6 + Math.random() * 0.6).setTint(this.evalData.isBalanced ? 3729663 : 16750882);
      this.cryoTimer += dt;
      if (this.cryoTimer >= 0.018) {
        this.cryoTimer = 0;
        const spread = (Math.random() - 0.5) * 75;
        const speed = 260 + Math.random() * 190;
        const vx = -Math.sin(rad) * speed + spread;
        const vy = Math.cos(rad) * speed;
        this.spawnParticle(
          "pf_glow",
          nozzleX + (Math.random() - 0.5) * 14,
          nozzleY,
          vx * 0.7,
          vy * 0.7,
          0.34,
          0.65,
          1.5,
          this.evalData.isBalanced ? 8975615 : 16755251,
          0.92
        );
        this.spawnParticle(
          "pf_smoke",
          nozzleX + (Math.random() - 0.5) * 20,
          nozzleY + 12,
          vx * 0.55,
          vy * 0.55,
          0.75,
          0.55,
          2.2,
          16767411,
          0.48
        );
      }
      this.drawSpeedLines(t);
      this.ui.updateAscentHud(
        this.altitudeKm,
        this.velocityMs,
        this.apoapsisKm,
        mission.targetAltitudeKm,
        this.propellantRemaining
      );
      if (t >= 1) {
        this.audio.stopRocketRoar();
        this.engineGlow.setVisible(false);
        this.starfield.clear();
        if (this.evalData.predictedApoapsisKm >= mission.targetAltitudeKm * 0.98) {
          this.enterDockingPhase();
        } else if (this.evalData.predictedApoapsisKm >= mission.targetAltitudeKm * 0.58) {
          this.audio.playBounceWarning();
          this.reserveFuel = 1;
          this.setPhase("bounce");
        } else {
          this.audio.playFailTone();
          this.finishMission(false, "INSUFFICIENT DELTA-V \u2014 SUB-ORBITAL ABORT");
        }
      }
    }
    drawSpeedLines(intensity) {
      this.starfield.clear();
      if (intensity < 0.25) return;
      this.starfield.lineStyle(1.5, 10086655, 0.25 * intensity);
      for (let i = 0; i < 14; i++) {
        const seed = (i * 97 + Math.floor(this.phaseTime * 60) * 13) % 1e3;
        const sx = seed * 17 % this.viewW;
        const sy = (this.phaseTime * 900 + i * 110) % (this.viewH + 120) - 60;
        this.starfield.lineBetween(sx, sy, sx - 12, sy + 42);
      }
    }
    updateBounce(dt) {
      const mission = this.getMission();
      const spaceHeld = this.keys?.space?.isDown || false;
      const burning = (this.reserveHolding || spaceHeld) && this.reserveFuel > 0;
      this.rocket.setOrigin(0.5, 0.5);
      const bounceY = this.viewH * 0.62 + Math.sin(this.phaseTime * 2.6) * 28 - (burning ? 16 : 0);
      this.rocket.setPosition(this.viewW * 0.42, bounceY);
      this.rocket.setAngle(78 + Math.cos(this.phaseTime * 2.6) * 8);
      if (burning) {
        this.usedReserveBurn = true;
        this.audio.startRocketRoar();
        this.audio.setRocketRoarIntensity(0.75);
        this.reserveFuel = Math.max(0, this.reserveFuel - dt * 0.36);
        const boostRate = mission.targetAltitudeKm * 0.28;
        this.apoapsisKm += boostRate * dt;
        this.altitudeKm = Math.min(this.apoapsisKm, this.altitudeKm + boostRate * 0.7 * dt);
        this.velocityMs += 420 * dt;
        this.spawnParticle(
          "pf_glow",
          this.rocket.x - this.rocket.displayHeight * 0.45,
          this.rocket.y + 8,
          -260 - Math.random() * 140,
          (Math.random() - 0.5) * 60,
          0.35,
          0.55,
          1.4,
          16755243,
          0.9
        );
      } else {
        this.audio.stopRocketRoar();
        this.sparkleTimer += dt;
        if (this.sparkleTimer >= 0.05) {
          this.sparkleTimer = 0;
          this.spawnParticle(
            "pf_glow",
            this.rocket.x + 24,
            this.rocket.y + 18,
            -180 - Math.random() * 120,
            -20 + Math.random() * 40,
            0.45,
            0.3,
            0.8,
            16737843,
            0.75
          );
        }
      }
      this.ui.updateAscentHud(
        this.altitudeKm,
        this.velocityMs,
        this.apoapsisKm,
        mission.targetAltitudeKm,
        this.reserveFuel
      );
      this.ui.updateBounceHud(this.reserveFuel, this.apoapsisKm, mission.targetAltitudeKm);
      if (this.apoapsisKm >= mission.targetAltitudeKm) {
        this.audio.stopRocketRoar();
        this.enterDockingPhase();
        return;
      }
      if (this.phaseTime >= 6.5 || this.reserveFuel <= 0 && !burning && this.phaseTime >= 2) {
        this.audio.stopRocketRoar();
        this.audio.playFailTone();
        this.finishMission(false, "RESERVE DEPLETED \u2014 RE-ENTRY ABORT");
      }
    }
    enterDockingPhase() {
      this.clearParticles();
      this.bgLaunch.setAlpha(0);
      this.bgOrbit.setAlpha(1);
      this.gantry.setVisible(false);
      this.beaconGlow.setVisible(false);
      this.engineGlow.setVisible(false);
      this.station.setVisible(true).setPosition(this.stationX, this.stationY);
      const dockScale = Math.min(this.viewH * 0.36, 220) / 512;
      this.rocket.setOrigin(0.5, 0.5).setScale(dockScale).setAngle(90);
      this.dockX = this.viewW * 0.2;
      this.dockY = this.viewH * (0.44 + (Math.random() - 0.5) * 0.16);
      this.dockVx = 28;
      this.dockVy = (Math.random() - 0.5) * 14;
      this.rcsFuel = 1;
      this.dockLockedTimer = 0;
      this.rocket.setPosition(this.dockX, this.dockY);
      this.setPhase("docking");
    }
    readDockingInput() {
      let ax = 0;
      let ay = 0;
      let brake = false;
      if (this.keys) {
        if (this.keys.left.isDown || this.keys.a.isDown) ax -= 1;
        if (this.keys.right.isDown || this.keys.d.isDown) ax += 1;
        if (this.keys.up.isDown || this.keys.w.isDown) ay -= 1;
        if (this.keys.down.isDown || this.keys.s.isDown) ay += 1;
        if (this.keys.space.isDown || this.keys.shift.isDown) brake = true;
      }
      if (this.touchRcs.left) ax -= 1;
      if (this.touchRcs.right) ax += 1;
      if (this.touchRcs.up) ay -= 1;
      if (this.touchRcs.down) ay += 1;
      if (this.touchRcs.brake) brake = true;
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads?.[0];
      if (pad) {
        if (Math.abs(pad.axes[0] || 0) > 0.22) ax += pad.axes[0];
        if (Math.abs(pad.axes[1] || 0) > 0.22) ay += pad.axes[1];
        if (pad.buttons[0]?.pressed || pad.buttons[1]?.pressed) brake = true;
      }
      ax = import_phaser.default.Math.Clamp(ax, -1, 1);
      ay = import_phaser.default.Math.Clamp(ay, -1, 1);
      return { ax, ay, brake };
    }
    updateDocking(dt) {
      const mission = this.getMission();
      if (this.dockLockedTimer > 0) {
        this.dockLockedTimer -= dt;
        if (this.dockLockedTimer <= 0) {
          this.finishMission(true, "DOCKING CLAMPS LOCKED");
        }
        return;
      }
      const input = this.readDockingInput();
      const thrusting = this.rcsFuel > 0 && (Math.abs(input.ax) > 0.05 || Math.abs(input.ay) > 0.05 || input.brake);
      if (thrusting) {
        this.rcsFuel = Math.max(0, this.rcsFuel - dt * 0.032);
        if (input.brake) {
          const damp = Math.max(0, 1 - dt * 3.8);
          this.dockVx *= damp;
          this.dockVy *= damp;
        } else {
          this.dockVx += input.ax * mission.rcsAccel * dt;
          this.dockVy += input.ay * mission.rcsAccel * dt;
        }
        this.cryoTimer += dt;
        if (this.cryoTimer >= 0.04) {
          this.cryoTimer = 0;
          const puffVx = input.brake ? -this.dockVx * 2 : -input.ax * 140;
          const puffVy = input.brake ? -this.dockVy * 2 : -input.ay * 140;
          this.spawnParticle(
            "pf_smoke",
            this.dockX - input.ax * 16,
            this.dockY - input.ay * 16,
            puffVx + (Math.random() - 0.5) * 25,
            puffVy + (Math.random() - 0.5) * 25,
            0.32,
            0.22,
            0.75,
            13170431,
            0.75
          );
        }
      }
      this.audio.setRcsHiss(thrusting);
      this.dockVx += mission.driftAccelX * dt;
      this.dockVy += mission.driftAccelY * dt;
      this.dockVx = import_phaser.default.Math.Clamp(this.dockVx, -160, 160);
      this.dockVy = import_phaser.default.Math.Clamp(this.dockVy, -140, 140);
      this.dockX += this.dockVx * dt;
      this.dockY += this.dockVy * dt;
      const marginX = 56;
      const marginY = 74;
      if (this.dockX < marginX) {
        this.dockX = marginX;
        this.dockVx = Math.max(0, this.dockVx);
      }
      if (this.dockY < marginY) {
        this.dockY = marginY;
        this.dockVy = Math.max(0, this.dockVy);
      }
      if (this.dockY > this.viewH - marginY) {
        this.dockY = this.viewH - marginY;
        this.dockVy = Math.min(0, this.dockVy);
      }
      this.rocket.setPosition(this.dockX, this.dockY);
      const noseX = this.dockX + this.rocket.displayHeight * 0.48;
      const noseY = this.dockY;
      const portX = this.stationX - this.station.displayWidth * 0.34;
      const portY = this.stationY;
      const dx = portX - noseX;
      const dy = noseY - portY;
      const speedPx = Math.hypot(this.dockVx, this.dockVy);
      const speedMs = speedPx * 0.65;
      this.dockDistance = Math.max(0, Math.hypot(dx, dy) * 0.5);
      const aligned = Math.abs(dy) <= 28;
      const guideColor = aligned ? 4521864 : 3729663;
      this.alignGuide.clear();
      this.alignGuide.lineStyle(1.5, guideColor, aligned ? 0.55 : 0.28);
      this.alignGuide.lineBetween(portX, portY, Math.max(60, this.dockX - 30), portY);
      this.alignGuide.strokeCircle(portX, portY, aligned ? 18 : 22);
      this.ui.updateDockingHud(this.dockDistance, speedMs, dy * 0.5, this.rcsFuel);
      if (dx <= 14 && dx >= -32) {
        if (Math.abs(dy) <= 32) {
          if (speedMs <= 38) {
            this.audio.setRcsHiss(false);
            this.audio.playDockingClunk();
            this.cameras.main.shake(220, 6e-3);
            this.dockImpactSpeed = speedMs;
            this.dockX = portX - this.rocket.displayHeight * 0.46;
            this.dockY = portY;
            this.rocket.setPosition(this.dockX, this.dockY);
            this.dockLockedTimer = 0.75;
            for (let i = 0; i < 18; i++) {
              const ang = i / 18 * Math.PI * 2;
              const spd = 60 + Math.random() * 120;
              this.spawnParticle(
                "pf_glow",
                portX,
                portY,
                Math.cos(ang) * spd,
                Math.sin(ang) * spd,
                0.55,
                0.35,
                0.08,
                i % 2 === 0 ? 4521864 : 3729663,
                0.95
              );
            }
          } else {
            this.audio.playBounceWarning();
            this.cameras.main.shake(140, 4e-3);
            this.dockVx = -Math.max(38, Math.abs(this.dockVx) * 0.55);
            this.dockX = portX - this.rocket.displayHeight * 0.48 - 18;
          }
        } else if (dx <= -10) {
          this.dockX = portX - this.rocket.displayHeight * 0.48 + 10;
          this.dockVx = Math.min(0, this.dockVx);
        }
      }
    }
    finishMission(success, title) {
      const mission = this.getMission();
      let totalScore = this.evalData.efficiencyScore;
      if (this.usedReserveBurn) {
        totalScore = Math.max(0, totalScore - 10);
      }
      if (success && this.dockImpactSpeed <= 18) {
        totalScore = Math.min(100, totalScore + 3);
      }
      let grade = "D";
      if (!success) {
        grade = "F";
      } else if (totalScore >= 94) {
        grade = "S";
      } else if (totalScore >= 84) {
        grade = "A";
      } else if (totalScore >= 72) {
        grade = "B";
      } else if (totalScore >= 56) {
        grade = "C";
      }
      if (success) {
        this.score = totalScore;
        const prev = this.saveData.records[mission.id];
        if (!prev || totalScore >= prev.bestScore) {
          this.saveData.records[mission.id] = {
            completed: true,
            bestScore: totalScore,
            bestGrade: grade
          };
          persistSaveData(this.saveData);
        }
        this.ui.renderMissionChips(this.missionIndex, this.saveData.records);
      }
      const subtitle = success ? grade === "S" ? "Text-book stoichiometric ratio! Zero dead-weight excess and crisp orbital dock." : this.evalData.excessTotalKg > 25 ? "Docked safely, but leftover unburned propellant reduced launch efficiency." : "Orbital rendezvous complete! Fine-tune your reactant ratio for an S-rank." : "Check your mole-to-mass ratio in the Formula Reference and refuel for target apoapsis.";
      this.setPhase("result");
      this.ui.showResult({
        success,
        title,
        subtitle,
        grade,
        totalScore,
        evalData: this.evalData,
        usedReserveBurn: this.usedReserveBurn,
        dockSpeedMs: this.dockImpactSpeed,
        hasNextMission: this.missionIndex < MISSIONS.length - 1
      });
    }
    spawnParticle(key, x, y, vx, vy, maxLife, startScale, endScale, tint, alpha) {
      if (this.particles.length > 90) {
        const oldest = this.particles.shift();
        oldest?.sprite.destroy();
      }
      const img = this.add.image(x, y, key).setTint(tint).setAlpha(alpha).setScale(startScale).setDepth(key === "pf_glow" ? 9 : 6);
      if (key === "pf_glow") {
        img.setBlendMode(import_phaser.default.BlendModes.ADD);
      }
      this.particles.push({
        sprite: img,
        vx,
        vy,
        life: 0,
        maxLife,
        startScale,
        endScale
      });
    }
    updateParticles(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.sprite.destroy();
          this.particles.splice(i, 1);
          continue;
        }
        const u = p.life / p.maxLife;
        p.sprite.x += p.vx * dt;
        p.sprite.y += p.vy * dt;
        p.sprite.setScale(import_phaser.default.Math.Linear(p.startScale, p.endScale, u));
        p.sprite.setAlpha((1 - u) * 0.85);
      }
    }
    clearParticles() {
      for (const p of this.particles) {
        p.sprite.destroy();
      }
      this.particles = [];
    }
  };

  // src/ui/ConsoleUI.ts
  var ConsoleUI = class {
    callbacks;
    selectedMissionIdx = 0;
    currentMission = MISSIONS[0];
    fuelKg = 0;
    oxKg = 0;
    wasBalanced = false;
    formulaOpen = false;
    // DOM references
    titleOverlay = document.getElementById("title-overlay");
    titleMissionList = document.getElementById("title-mission-list");
    btnStartGame = document.getElementById("btn-start-game");
    topBar = document.getElementById("top-bar");
    hudMissionLabel = document.getElementById("hud-mission-label");
    btnMissions = document.getElementById("btn-missions");
    btnFormula = document.getElementById("btn-formula");
    btnMute = document.getElementById("btn-mute");
    fuelingLayout = document.getElementById("fueling-layout");
    eqTargetOrbit = document.getElementById("eq-target-orbit");
    eqFormula = document.getElementById("eq-formula");
    eqMolarMasses = document.getElementById("eq-molar-masses");
    eqReqBurn = document.getElementById("eq-req-burn");
    formulaDrawer = document.getElementById("formula-drawer");
    formulaSteps = document.getElementById("formula-steps");
    ringFuel = document.getElementById("ring-fuel");
    ringOx = document.getElementById("ring-ox");
    ringStatus = document.getElementById("ring-status");
    ringRatioNum = document.getElementById("ring-ratio-num");
    statBurned = document.getElementById("stat-burned");
    statExcess = document.getElementById("stat-excess");
    statLimiting = document.getElementById("stat-limiting");
    statApoapsis = document.getElementById("stat-apoapsis");
    fuelTankLabel = document.getElementById("fuel-tank-label");
    fuelTankKg = document.getElementById("fuel-tank-kg");
    fuelSlider = document.getElementById("fuel-slider");
    fuelMinusBig = document.getElementById("fuel-minus-big");
    fuelMinus = document.getElementById("fuel-minus");
    fuelPlus = document.getElementById("fuel-plus");
    fuelPlusBig = document.getElementById("fuel-plus-big");
    oxTankLabel = document.getElementById("ox-tank-label");
    oxTankKg = document.getElementById("ox-tank-kg");
    oxSlider = document.getElementById("ox-slider");
    oxMinusBig = document.getElementById("ox-minus-big");
    oxMinus = document.getElementById("ox-minus");
    oxPlus = document.getElementById("ox-plus");
    oxPlusBig = document.getElementById("ox-plus-big");
    btnLaunch = document.getElementById("btn-launch");
    flightHud = document.getElementById("flight-hud");
    fm1Label = document.getElementById("fm-1-label");
    fm1Val = document.getElementById("fm-1-val");
    fm2Label = document.getElementById("fm-2-label");
    fm2Val = document.getElementById("fm-2-val");
    fm3Label = document.getElementById("fm-3-label");
    fm3Val = document.getElementById("fm-3-val");
    fm4Label = document.getElementById("fm-4-label");
    fmFuelFill = document.getElementById("fm-fuel-fill");
    countdownBanner = document.getElementById("countdown-banner");
    countdownNum = document.getElementById("countdown-num");
    countdownSub = document.getElementById("countdown-sub");
    bouncePanel = document.getElementById("bounce-panel");
    bounceDesc = document.getElementById("bounce-desc");
    reserveBarFill = document.getElementById("reserve-bar-fill");
    btnReserveBurn = document.getElementById("btn-reserve-burn");
    dockingControls = document.getElementById("docking-controls");
    dockPromptText = document.getElementById("dock-prompt-text");
    resultOverlay = document.getElementById("result-overlay");
    resultCard = document.getElementById("result-card");
    resultTitle = document.getElementById("result-title");
    resultGrade = document.getElementById("result-grade");
    resultSubtitle = document.getElementById("result-subtitle");
    resultBreakdown = document.getElementById("result-breakdown");
    btnRetry = document.getElementById("btn-retry-mission");
    btnNext = document.getElementById("btn-next-mission");
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.bindEvents();
      this.updateDeviceAwarePrompts();
    }
    updateDeviceAwarePrompts() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      if (isCoarse) {
        this.btnReserveBurn.textContent = "HOLD TO BURN RESERVE";
        this.dockPromptText.innerHTML = "Use <strong>RCS Pad</strong> to align nose with station collar. Match speed (&lt; 35 m/s) to lock clamps.";
      }
    }
    bindEvents() {
      const unlock = () => this.callbacks.onUserGesture();
      this.btnStartGame.addEventListener("click", () => {
        unlock();
        this.callbacks.onStartMission(this.selectedMissionIdx);
      });
      this.btnMissions.addEventListener("click", () => {
        unlock();
        this.callbacks.onOpenMissionSelect();
      });
      this.btnFormula.addEventListener("click", () => {
        unlock();
        this.formulaOpen = !this.formulaOpen;
        this.formulaDrawer.classList.toggle("hidden", !this.formulaOpen);
        this.btnFormula.classList.toggle("active", this.formulaOpen);
      });
      this.btnMute.addEventListener("click", () => {
        unlock();
        const muted = this.callbacks.onToggleMute();
        this.setMuteLabel(muted);
      });
      this.fuelSlider.addEventListener("input", () => {
        unlock();
        this.fuelKg = Number(this.fuelSlider.value);
        this.callbacks.onFuelChange(this.fuelKg, this.oxKg);
      });
      this.oxSlider.addEventListener("input", () => {
        unlock();
        this.oxKg = Number(this.oxSlider.value);
        this.callbacks.onFuelChange(this.fuelKg, this.oxKg);
      });
      const adjustFuel = (delta) => {
        unlock();
        this.fuelKg = Math.max(
          0,
          Math.min(this.currentMission.maxFuelKg, this.fuelKg + delta)
        );
        this.fuelSlider.value = String(this.fuelKg);
        this.callbacks.onFuelChange(this.fuelKg, this.oxKg);
      };
      const adjustOx = (delta) => {
        unlock();
        this.oxKg = Math.max(
          0,
          Math.min(this.currentMission.maxOxKg, this.oxKg + delta)
        );
        this.oxSlider.value = String(this.oxKg);
        this.callbacks.onFuelChange(this.fuelKg, this.oxKg);
      };
      this.fuelMinusBig.addEventListener(
        "click",
        () => adjustFuel(-this.currentMission.fuelBigStep)
      );
      this.fuelMinus.addEventListener(
        "click",
        () => adjustFuel(-this.currentMission.fuelStep)
      );
      this.fuelPlus.addEventListener(
        "click",
        () => adjustFuel(this.currentMission.fuelStep)
      );
      this.fuelPlusBig.addEventListener(
        "click",
        () => adjustFuel(this.currentMission.fuelBigStep)
      );
      this.oxMinusBig.addEventListener(
        "click",
        () => adjustOx(-this.currentMission.oxBigStep)
      );
      this.oxMinus.addEventListener(
        "click",
        () => adjustOx(-this.currentMission.oxStep)
      );
      this.oxPlus.addEventListener(
        "click",
        () => adjustOx(this.currentMission.oxStep)
      );
      this.oxPlusBig.addEventListener(
        "click",
        () => adjustOx(this.currentMission.oxBigStep)
      );
      this.btnLaunch.addEventListener("click", () => {
        unlock();
        this.callbacks.onLaunch();
      });
      const startReserve = (e) => {
        e.preventDefault();
        unlock();
        this.callbacks.onReserveBurnHold(true);
      };
      const endReserve = () => {
        this.callbacks.onReserveBurnHold(false);
      };
      this.btnReserveBurn.addEventListener("pointerdown", startReserve);
      this.btnReserveBurn.addEventListener("pointerup", endReserve);
      this.btnReserveBurn.addEventListener("pointerleave", endReserve);
      this.btnReserveBurn.addEventListener("pointercancel", endReserve);
      const rcsButtons = this.dockingControls.querySelectorAll(".rcs-btn");
      rcsButtons.forEach((btn) => {
        const dir = btn.dataset.dir;
        const down = (e) => {
          e.preventDefault();
          unlock();
          btn.classList.add("pressed");
          this.callbacks.onRcsInput(dir, true);
        };
        const up = () => {
          btn.classList.remove("pressed");
          this.callbacks.onRcsInput(dir, false);
        };
        btn.addEventListener("pointerdown", down);
        btn.addEventListener("pointerup", up);
        btn.addEventListener("pointerleave", up);
        btn.addEventListener("pointercancel", up);
      });
      this.btnRetry.addEventListener("click", () => {
        unlock();
        this.callbacks.onRetry();
      });
      this.btnNext.addEventListener("click", () => {
        unlock();
        this.callbacks.onNextMission();
      });
    }
    setMuteLabel(muted) {
      this.btnMute.textContent = muted ? "SFX: OFF" : "SFX: ON";
    }
    renderMissionChips(selectedIndex, records) {
      this.selectedMissionIdx = selectedIndex;
      this.titleMissionList.innerHTML = "";
      MISSIONS.forEach((m, idx) => {
        const rec = records[m.id];
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = `mission-chip${idx === selectedIndex ? " selected" : ""}`;
        chip.innerHTML = `
        <div class="m-num">${m.codeName}</div>
        <div class="m-name">${m.shortTitle}</div>
        <div class="m-grade">${rec?.completed ? `BEST: ${rec.bestGrade}` : `${m.targetAltitudeKm} KM`}</div>
      `;
        chip.addEventListener("click", () => {
          this.callbacks.onUserGesture();
          this.selectedMissionIdx = idx;
          this.callbacks.onSelectMission(idx);
          this.renderMissionChips(idx, records);
        });
        this.titleMissionList.appendChild(chip);
      });
    }
    configureMission(mission, fuelKg, oxKg) {
      this.currentMission = mission;
      this.fuelKg = fuelKg;
      this.oxKg = oxKg;
      this.wasBalanced = false;
      this.hudMissionLabel.textContent = `${mission.codeName}: ${mission.title}`;
      this.eqTargetOrbit.textContent = `TARGET ORBIT: ${mission.targetAltitudeKm} KM`;
      this.eqFormula.textContent = mission.equationDisplay;
      this.eqMolarMasses.innerHTML = `Molar Mass: <strong>${mission.fuelFormula} = ${mission.fuelMolarMass} g/mol</strong> \xB7 <strong class="amber-val">${mission.oxFormula} = ${mission.oxMolarMass} g/mol</strong>`;
      this.eqReqBurn.textContent = `${mission.targetBurnKg.toLocaleString()} kg`;
      const fuelMassPart = mission.fuelCoeff * mission.fuelMolarMass;
      const oxMassPart = mission.oxCoeff * mission.oxMolarMass;
      const ratioStr = (oxMassPart / fuelMassPart).toFixed(
        Number.isInteger(oxMassPart / fuelMassPart) ? 0 : 3
      );
      this.formulaSteps.innerHTML = `
      <li><strong>Mole Ratio:</strong> ${mission.fuelCoeff} mol ${mission.fuelFormula} : ${mission.oxCoeff} mol ${mission.oxFormula}</li>
      <li><strong>Mass Ratio:</strong> (${mission.fuelCoeff} \xD7 ${mission.fuelMolarMass} g) : (${mission.oxCoeff} \xD7 ${mission.oxMolarMass} g) = <strong>${fuelMassPart} : ${oxMassPart}</strong> (1 : ${ratioStr})</li>
      <li><strong>Split Total Burn:</strong> Divide ${mission.targetBurnKg} kg into (${fuelMassPart} + ${oxMassPart} = ${fuelMassPart + oxMassPart}) equal mass parts.</li>
      <li><strong>Zero Dead-Weight:</strong> Any leftover unburned reactant adds dead mass and lowers apoapsis!</li>
    `;
      this.fuelTankLabel.textContent = `${mission.fuelName} (${mission.fuelFormula})`;
      this.oxTankLabel.textContent = `${mission.oxName} (${mission.oxFormula})`;
      this.fuelSlider.max = String(mission.maxFuelKg);
      this.fuelSlider.step = String(mission.fuelStep);
      this.fuelSlider.value = String(fuelKg);
      this.oxSlider.max = String(mission.maxOxKg);
      this.oxSlider.step = String(mission.oxStep);
      this.oxSlider.value = String(oxKg);
      this.fuelMinusBig.textContent = `-${mission.fuelBigStep}`;
      this.fuelMinus.textContent = `-${mission.fuelStep}`;
      this.fuelPlus.textContent = `+${mission.fuelStep}`;
      this.fuelPlusBig.textContent = `+${mission.fuelBigStep}`;
      this.oxMinusBig.textContent = `-${mission.oxBigStep}`;
      this.oxMinus.textContent = `-${mission.oxStep}`;
      this.oxPlus.textContent = `+${mission.oxStep}`;
      this.oxPlusBig.textContent = `+${mission.oxBigStep}`;
    }
    updateStoichiometryDisplay(evalData, onBalancedJustLocked) {
      this.fuelKg = evalData.fuelKg;
      this.oxKg = evalData.oxKg;
      this.fuelSlider.value = String(evalData.fuelKg);
      this.oxSlider.value = String(evalData.oxKg);
      this.fuelTankKg.textContent = `${Math.round(evalData.fuelKg)} kg`;
      this.oxTankKg.textContent = `${Math.round(evalData.oxKg)} kg`;
      const outerCirc = 314.16;
      const innerCirc = 238.76;
      const fuelFrac = Math.min(1, evalData.fuelKg / this.currentMission.maxFuelKg);
      const oxFrac = Math.min(1, evalData.oxKg / this.currentMission.maxOxKg);
      this.ringFuel.style.strokeDashoffset = String(outerCirc * (1 - Math.max(0.03, fuelFrac)));
      this.ringOx.style.strokeDashoffset = String(innerCirc * (1 - Math.max(0.03, oxFrac)));
      if (evalData.isBalanced) {
        this.ringFuel.setAttribute("stroke", "#44ff88");
        this.ringOx.setAttribute("stroke", "#44ff88");
        this.ringStatus.textContent = "LOCKED";
        this.ringStatus.classList.add("balanced");
        if (!this.wasBalanced) {
          this.wasBalanced = true;
          onBalancedJustLocked?.();
        }
      } else {
        this.wasBalanced = false;
        this.ringFuel.setAttribute("stroke", "#38e8ff");
        this.ringOx.setAttribute("stroke", "#ffaa2b");
        this.ringStatus.textContent = evalData.fuelKg === 0 && evalData.oxKg === 0 ? "EMPTY" : "OFF RATIO";
        this.ringStatus.classList.remove("balanced");
      }
      if (evalData.fuelKg > 0 && evalData.oxKg > 0) {
        this.ringRatioNum.textContent = `1 : ${evalData.actualOxPerFuel.toFixed(2)}`;
      } else {
        this.ringRatioNum.textContent = `TARGET 1:${evalData.idealOxPerFuel.toFixed(
          Number.isInteger(evalData.idealOxPerFuel) ? 0 : 2
        )}`;
      }
      this.statBurned.textContent = `${Math.round(evalData.totalBurnedKg)} / ${this.currentMission.targetBurnKg} kg`;
      this.statBurned.className = evalData.totalBurnedKg >= this.currentMission.targetBurnKg * 0.96 ? "stat-val good" : "stat-val warn";
      this.statExcess.textContent = `${Math.round(evalData.excessTotalKg)} kg`;
      this.statExcess.className = evalData.excessTotalKg <= 15 ? "stat-val good" : evalData.excessTotalKg <= 160 ? "stat-val warn" : "stat-val bad";
      if (evalData.limitingReactant === "balanced") {
        this.statLimiting.textContent = "BALANCED";
        this.statLimiting.className = "stat-val good";
      } else if (evalData.limitingReactant === "fuel") {
        this.statLimiting.textContent = `${this.currentMission.fuelFormula} LIMITS`;
        this.statLimiting.className = "stat-val warn";
      } else if (evalData.limitingReactant === "oxidizer") {
        this.statLimiting.textContent = `${this.currentMission.oxFormula} LIMITS`;
        this.statLimiting.className = "stat-val warn";
      } else {
        this.statLimiting.textContent = "NONE";
        this.statLimiting.className = "stat-val";
      }
      this.statApoapsis.textContent = `${evalData.predictedApoapsisKm} / ${this.currentMission.targetAltitudeKm} km`;
      this.statApoapsis.className = evalData.predictedApoapsisKm >= this.currentMission.targetAltitudeKm ? "stat-val good" : evalData.predictedApoapsisKm >= this.currentMission.targetAltitudeKm * 0.65 ? "stat-val warn" : "stat-val bad";
      const ready = evalData.isBalanced && evalData.predictedApoapsisKm >= this.currentMission.targetAltitudeKm;
      this.btnLaunch.classList.toggle("ready", ready);
      this.btnLaunch.textContent = ready ? "IGNITION / LAUNCH (OPTIMAL)" : "IGNITION / LAUNCH";
    }
    setPhase(phase) {
      this.titleOverlay.classList.toggle("hidden", phase !== "title");
      this.topBar.classList.toggle("hidden", phase === "title");
      this.fuelingLayout.classList.toggle("hidden", phase !== "fueling");
      this.btnFormula.classList.toggle("hidden", phase !== "fueling");
      this.flightHud.classList.toggle(
        "hidden",
        !(phase === "countdown" || phase === "ascent" || phase === "bounce" || phase === "docking")
      );
      this.countdownBanner.classList.toggle("hidden", phase !== "countdown");
      this.bouncePanel.classList.toggle("hidden", phase !== "bounce");
      this.dockingControls.classList.toggle("hidden", phase !== "docking");
      this.resultOverlay.classList.toggle("hidden", phase !== "result");
      if (phase === "docking") {
        this.fm1Label.textContent = "DISTANCE";
        this.fm2Label.textContent = "REL SPEED";
        this.fm3Label.textContent = "Y-ALIGN";
        this.fm4Label.textContent = "RCS FUEL";
      } else {
        this.fm1Label.textContent = "ALTITUDE";
        this.fm2Label.textContent = "VELOCITY";
        this.fm3Label.textContent = "APOAPSIS";
        this.fm4Label.textContent = "PROPELLANT";
      }
    }
    updateCountdown(label, subtitle) {
      this.countdownNum.textContent = label;
      this.countdownSub.textContent = subtitle;
    }
    updateAscentHud(altitudeKm, velocityMs, apoapsisKm, targetKm, propellantPct) {
      this.fm1Val.textContent = `${altitudeKm.toFixed(1)} km`;
      this.fm2Val.textContent = `${Math.round(velocityMs)} m/s`;
      this.fm3Val.textContent = `${Math.round(apoapsisKm)} / ${targetKm} km`;
      this.fm3Val.style.color = apoapsisKm >= targetKm ? "#44ff88" : "#ffaa2b";
      this.fmFuelFill.style.width = `${Math.max(0, Math.min(100, propellantPct * 100))}%`;
    }
    updateBounceHud(reservePct, apoapsisKm, targetKm) {
      this.reserveBarFill.style.width = `${Math.max(0, Math.min(100, reservePct * 100))}%`;
      const gap = Math.max(0, Math.round(targetKm - apoapsisKm));
      this.bounceDesc.textContent = gap > 0 ? `Short by ${gap} km! Hold SPACE or button to burn reserve boosters!` : "Target orbit achieved! Stabilizing trajectory...";
    }
    updateDockingHud(distanceM, speedMs, alignM, rcsPct) {
      this.fm1Val.textContent = `${Math.round(distanceM)} m`;
      this.fm2Val.textContent = `${Math.round(speedMs)} m/s`;
      this.fm2Val.style.color = speedMs <= 35 ? "#44ff88" : "#ffaa2b";
      this.fm3Val.textContent = `${alignM >= 0 ? "+" : ""}${Math.round(alignM)} m`;
      this.fm3Val.style.color = Math.abs(alignM) <= 14 ? "#44ff88" : "#38e8ff";
      this.fmFuelFill.style.width = `${Math.max(0, Math.min(100, rcsPct * 100))}%`;
    }
    showResult(summary) {
      this.resultCard.classList.toggle("abort", !summary.success);
      this.resultTitle.textContent = summary.title;
      this.resultGrade.textContent = summary.success ? summary.grade : "ABORT";
      this.resultSubtitle.textContent = summary.subtitle;
      const e = summary.evalData;
      const rows = [
        ["Effective Burned Propellant", `${Math.round(e.totalBurnedKg)} / ${this.currentMission.targetBurnKg} kg`],
        ["Excess Unburned Dead-Weight", `${Math.round(e.excessTotalKg)} kg`],
        ["Stoichiometric Ratio Error", `${e.ratioErrorPct.toFixed(1)}%`],
        ["Reserve Bounce Burn", summary.usedReserveBurn ? "YES (-10 pts)" : "NOT NEEDED"]
      ];
      if (summary.success) {
        rows.push(["Docking Contact Speed", `${Math.round(summary.dockSpeedMs)} m/s`]);
        rows.push(["Mission Efficiency Score", `${summary.totalScore} / 100`]);
      } else {
        rows.push([
          "Predicted vs Target Orbit",
          `${e.predictedApoapsisKm} / ${this.currentMission.targetAltitudeKm} km`
        ]);
      }
      this.resultBreakdown.innerHTML = rows.map(
        ([k, v]) => `<div class="rb-row"><span class="rb-k">${k}</span><span class="rb-v">${v}</span></div>`
      ).join("");
      this.btnNext.classList.toggle("hidden", !summary.success || !summary.hasNextMission);
      this.btnRetry.textContent = summary.success ? "REPLAY MISSION" : "RETURN TO CONSOLE";
    }
  };

  // src/main.ts
  function boot() {
    const saveData = {
      schemaVersion: 1,
      records: {},
      lastMissionIndex: 0,
      muted: false
    };
    const audio = new AudioManager(saveData.muted);
    const scene = new SpaceScene();
    const ui = new ConsoleUI({
      onUserGesture: () => {
        audio.unlock();
      },
      onStartMission: (missionIndex) => {
        audio.playClick();
        scene.loadMission(missionIndex, "fueling");
      },
      onSelectMission: (missionIndex) => {
        audio.playClick();
        scene.loadMission(missionIndex, "title");
      },
      onOpenMissionSelect: () => {
        audio.playClick();
        scene.loadMission(scene.missionIndex, "title");
      },
      onFuelChange: (fuelKg, oxKg) => {
        scene.setFuel(fuelKg, oxKg);
      },
      onLaunch: () => {
        scene.triggerLaunch();
      },
      onReserveBurnHold: (holding) => {
        scene.setReserveBurnHold(holding);
      },
      onRcsInput: (dir, active) => {
        scene.setTouchRcs(dir, active);
      },
      onRetry: () => {
        audio.playClick();
        scene.loadMission(scene.missionIndex, "fueling");
      },
      onNextMission: () => {
        audio.playClick();
        scene.loadMission(scene.missionIndex + 1, "fueling");
      },
      onToggleMute: () => {
        const muted = audio.toggleMute();
        saveData.muted = muted;
        persistSaveData(saveData);
        return muted;
      }
    });
    ui.setMuteLabel(saveData.muted);
    ui.renderMissionChips(0, saveData.records);
    scene.injectDependencies(ui, audio, saveData);
    loadSaveData().then((loaded) => {
      saveData.records = loaded.records;
      saveData.lastMissionIndex = loaded.lastMissionIndex;
      saveData.muted = loaded.muted;
      audio.setMuted(loaded.muted);
      ui.setMuteLabel(loaded.muted);
      ui.renderMissionChips(scene.missionIndex, saveData.records);
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#060a14",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        roundPixels: false
      },
      scene: [scene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    registerAutoSave(() => saveData);
    window.game = {
      get state() {
        const screen = scene.phase === "title" ? "title" : scene.phase === "result" ? "gameover" : "playing";
        return {
          screen,
          phase: scene.phase,
          missionIndex: scene.missionIndex,
          score: scene.score,
          lives: 1,
          fuelKg: scene.fuelKg,
          oxKg: scene.oxKg,
          altitudeKm: Math.round(scene.altitudeKm * 10) / 10,
          velocityMs: Math.round(scene.velocityMs),
          apoapsisKm: Math.round(scene.apoapsisKm),
          dockDistance: Math.round(scene.dockDistance),
          player: scene.getRocketScreenPos()
        };
      },
      sim(seconds) {
        const step = 1 / 60;
        const steps = Math.max(1, Math.round(seconds / step));
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(step);
        }
      },
      pause() {
        game.scene.pause("SpaceScene");
      },
      resume() {
        game.scene.resume("SpaceScene");
      },
      setFuel(fuelKg, oxKg) {
        scene.setFuel(fuelKg, oxKg);
      },
      triggerLaunch() {
        scene.triggerLaunch();
      },
      selectMission(index) {
        scene.loadMission(index, "fueling");
      }
    };
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLW5NWWo3Zy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NjZW5lcy9TcGFjZVNjZW5lLnRzIiwgIi4uL3NyYy9taXNzaW9ucy50cyIsICIuLi9zcmMvdWkvQ29uc29sZVVJLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEF1ZGlvTWFuYWdlciB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgbG9hZFNhdmVEYXRhLCBwZXJzaXN0U2F2ZURhdGEsIHJlZ2lzdGVyQXV0b1NhdmUgfSBmcm9tICcuL3BsYXRmb3JtJztcbmltcG9ydCB7IFNwYWNlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9TcGFjZVNjZW5lJztcbmltcG9ydCB7IEdhbWVIYW5kbGVTdGF0ZSwgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IENvbnNvbGVVSSB9IGZyb20gJy4vdWkvQ29uc29sZVVJJztcblxuZnVuY3Rpb24gYm9vdCgpOiB2b2lkIHtcbiAgY29uc3Qgc2F2ZURhdGE6IFNhdmVEYXRhID0ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgcmVjb3Jkczoge30sXG4gICAgbGFzdE1pc3Npb25JbmRleDogMCxcbiAgICBtdXRlZDogZmFsc2UsXG4gIH07XG4gIGNvbnN0IGF1ZGlvID0gbmV3IEF1ZGlvTWFuYWdlcihzYXZlRGF0YS5tdXRlZCk7XG4gIGNvbnN0IHNjZW5lID0gbmV3IFNwYWNlU2NlbmUoKTtcblxuICBjb25zdCB1aSA9IG5ldyBDb25zb2xlVUkoe1xuICAgIG9uVXNlckdlc3R1cmU6ICgpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9jaygpO1xuICAgIH0sXG4gICAgb25TdGFydE1pc3Npb246IChtaXNzaW9uSW5kZXgpID0+IHtcbiAgICAgIGF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgc2NlbmUubG9hZE1pc3Npb24obWlzc2lvbkluZGV4LCAnZnVlbGluZycpO1xuICAgIH0sXG4gICAgb25TZWxlY3RNaXNzaW9uOiAobWlzc2lvbkluZGV4KSA9PiB7XG4gICAgICBhdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHNjZW5lLmxvYWRNaXNzaW9uKG1pc3Npb25JbmRleCwgJ3RpdGxlJyk7XG4gICAgfSxcbiAgICBvbk9wZW5NaXNzaW9uU2VsZWN0OiAoKSA9PiB7XG4gICAgICBhdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHNjZW5lLmxvYWRNaXNzaW9uKHNjZW5lLm1pc3Npb25JbmRleCwgJ3RpdGxlJyk7XG4gICAgfSxcbiAgICBvbkZ1ZWxDaGFuZ2U6IChmdWVsS2csIG94S2cpID0+IHtcbiAgICAgIHNjZW5lLnNldEZ1ZWwoZnVlbEtnLCBveEtnKTtcbiAgICB9LFxuICAgIG9uTGF1bmNoOiAoKSA9PiB7XG4gICAgICBzY2VuZS50cmlnZ2VyTGF1bmNoKCk7XG4gICAgfSxcbiAgICBvblJlc2VydmVCdXJuSG9sZDogKGhvbGRpbmcpID0+IHtcbiAgICAgIHNjZW5lLnNldFJlc2VydmVCdXJuSG9sZChob2xkaW5nKTtcbiAgICB9LFxuICAgIG9uUmNzSW5wdXQ6IChkaXIsIGFjdGl2ZSkgPT4ge1xuICAgICAgc2NlbmUuc2V0VG91Y2hSY3MoZGlyLCBhY3RpdmUpO1xuICAgIH0sXG4gICAgb25SZXRyeTogKCkgPT4ge1xuICAgICAgYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICBzY2VuZS5sb2FkTWlzc2lvbihzY2VuZS5taXNzaW9uSW5kZXgsICdmdWVsaW5nJyk7XG4gICAgfSxcbiAgICBvbk5leHRNaXNzaW9uOiAoKSA9PiB7XG4gICAgICBhdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHNjZW5lLmxvYWRNaXNzaW9uKHNjZW5lLm1pc3Npb25JbmRleCArIDEsICdmdWVsaW5nJyk7XG4gICAgfSxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgc2F2ZURhdGEubXV0ZWQgPSBtdXRlZDtcbiAgICAgIHBlcnNpc3RTYXZlRGF0YShzYXZlRGF0YSk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgfSk7XG5cbiAgdWkuc2V0TXV0ZUxhYmVsKHNhdmVEYXRhLm11dGVkKTtcbiAgdWkucmVuZGVyTWlzc2lvbkNoaXBzKDAsIHNhdmVEYXRhLnJlY29yZHMpO1xuICBzY2VuZS5pbmplY3REZXBlbmRlbmNpZXModWksIGF1ZGlvLCBzYXZlRGF0YSk7XG5cbiAgLy8gSHlkcmF0ZSBzYXZlZCBwcm9ncmVzc2lvbiBhc3luY2hyb25vdXNseSB3aXRob3V0IGJsb2NraW5nIGJvb3RcbiAgbG9hZFNhdmVEYXRhKCkudGhlbigobG9hZGVkKSA9PiB7XG4gICAgc2F2ZURhdGEucmVjb3JkcyA9IGxvYWRlZC5yZWNvcmRzO1xuICAgIHNhdmVEYXRhLmxhc3RNaXNzaW9uSW5kZXggPSBsb2FkZWQubGFzdE1pc3Npb25JbmRleDtcbiAgICBzYXZlRGF0YS5tdXRlZCA9IGxvYWRlZC5tdXRlZDtcbiAgICBhdWRpby5zZXRNdXRlZChsb2FkZWQubXV0ZWQpO1xuICAgIHVpLnNldE11dGVMYWJlbChsb2FkZWQubXV0ZWQpO1xuICAgIHVpLnJlbmRlck1pc3Npb25DaGlwcyhzY2VuZS5taXNzaW9uSW5kZXgsIHNhdmVEYXRhLnJlY29yZHMpO1xuICB9KTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzA2MGExNCcsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICAgIHJvdW5kUGl4ZWxzOiBmYWxzZSxcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gc2F2ZURhdGEpO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGRlYnVnICYgcGxheXRlc3QgaGFuZGxlXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpOiBHYW1lSGFuZGxlU3RhdGUge1xuICAgICAgY29uc3Qgc2NyZWVuID1cbiAgICAgICAgc2NlbmUucGhhc2UgPT09ICd0aXRsZSdcbiAgICAgICAgICA/ICd0aXRsZSdcbiAgICAgICAgICA6IHNjZW5lLnBoYXNlID09PSAncmVzdWx0J1xuICAgICAgICAgID8gJ2dhbWVvdmVyJ1xuICAgICAgICAgIDogJ3BsYXlpbmcnO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2NyZWVuLFxuICAgICAgICBwaGFzZTogc2NlbmUucGhhc2UsXG4gICAgICAgIG1pc3Npb25JbmRleDogc2NlbmUubWlzc2lvbkluZGV4LFxuICAgICAgICBzY29yZTogc2NlbmUuc2NvcmUsXG4gICAgICAgIGxpdmVzOiAxLFxuICAgICAgICBmdWVsS2c6IHNjZW5lLmZ1ZWxLZyxcbiAgICAgICAgb3hLZzogc2NlbmUub3hLZyxcbiAgICAgICAgYWx0aXR1ZGVLbTogTWF0aC5yb3VuZChzY2VuZS5hbHRpdHVkZUttICogMTApIC8gMTAsXG4gICAgICAgIHZlbG9jaXR5TXM6IE1hdGgucm91bmQoc2NlbmUudmVsb2NpdHlNcyksXG4gICAgICAgIGFwb2Fwc2lzS206IE1hdGgucm91bmQoc2NlbmUuYXBvYXBzaXNLbSksXG4gICAgICAgIGRvY2tEaXN0YW5jZTogTWF0aC5yb3VuZChzY2VuZS5kb2NrRGlzdGFuY2UpLFxuICAgICAgICBwbGF5ZXI6IHNjZW5lLmdldFJvY2tldFNjcmVlblBvcygpLFxuICAgICAgfTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgIGNvbnN0IHN0ZXAgPSAxIC8gNjA7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAvIHN0ZXApKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzY2VuZS5zdGVwU2ltdWxhdGlvbihzdGVwKTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCk6IHZvaWQge1xuICAgICAgZ2FtZS5zY2VuZS5wYXVzZSgnU3BhY2VTY2VuZScpO1xuICAgIH0sXG4gICAgcmVzdW1lKCk6IHZvaWQge1xuICAgICAgZ2FtZS5zY2VuZS5yZXN1bWUoJ1NwYWNlU2NlbmUnKTtcbiAgICB9LFxuICAgIHNldEZ1ZWwoZnVlbEtnOiBudW1iZXIsIG94S2c6IG51bWJlcik6IHZvaWQge1xuICAgICAgc2NlbmUuc2V0RnVlbChmdWVsS2csIG94S2cpO1xuICAgIH0sXG4gICAgdHJpZ2dlckxhdW5jaCgpOiB2b2lkIHtcbiAgICAgIHNjZW5lLnRyaWdnZXJMYXVuY2goKTtcbiAgICB9LFxuICAgIHNlbGVjdE1pc3Npb24oaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgICAgc2NlbmUubG9hZE1pc3Npb24oaW5kZXgsICdmdWVsaW5nJyk7XG4gICAgfSxcbiAgfTtcbn1cblxuYm9vdCgpO1xuIiwgImV4cG9ydCBjbGFzcyBBdWRpb01hbmFnZXIge1xuICBwcml2YXRlIGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYmdtOiBIVE1MQXVkaW9FbGVtZW50IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuXG4gIC8vIENvbnRpbnVvdXMgZW5naW5lIHJvYXIgbm9kZXNcbiAgcHJpdmF0ZSByb2FyU291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSByb2FyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSByb2FyRmlsdGVyOiBCaXF1YWRGaWx0ZXJOb2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcm9hclN1Yk9zYzogT3NjaWxsYXRvck5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSByb2FyU3ViR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcblxuICAvLyBDb250aW51b3VzIFJDUyBoaXNzIG5vZGVzXG4gIHByaXZhdGUgcmNzU291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSByY3NHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHJjc0FjdGl2ZSA9IGZhbHNlO1xuXG4gIHByaXZhdGUgbm9pc2VCdWZmZXI6IEF1ZGlvQnVmZmVyIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoaW5pdGlhbE11dGVkID0gZmFsc2UpIHtcbiAgICB0aGlzLm11dGVkID0gaW5pdGlhbE11dGVkO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZWQ7XG4gICAgaWYgKHRoaXMuYmdtKSB7XG4gICAgICB0aGlzLmJnbS5tdXRlZCA9IG11dGVkO1xuICAgIH1cbiAgICBpZiAobXV0ZWQpIHtcbiAgICAgIHRoaXMuc3RvcFJvY2tldFJvYXIoKTtcbiAgICAgIHRoaXMuc2V0UmNzSGlzcyhmYWxzZSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnVubG9ja2VkICYmIHRoaXMuYmdtICYmIHRoaXMuYmdtLnBhdXNlZCkge1xuICAgICAgdGhpcy5iZ20ucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLnNldE11dGVkKCF0aGlzLm11dGVkKTtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2soKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5sb2NrZWQpIHtcbiAgICAgIGlmICh0aGlzLmN0eCAmJiB0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuYmdtICYmIHRoaXMuYmdtLnBhdXNlZCAmJiAhdGhpcy5tdXRlZCkge1xuICAgICAgICB0aGlzLmJnbS5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcblxuICAgIHRyeSB7XG4gICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgIHdpbmRvdy5BdWRpb0NvbnRleHQgfHxcbiAgICAgICAgKHdpbmRvdyBhcyB1bmtub3duIGFzIHsgd2Via2l0QXVkaW9Db250ZXh0OiB0eXBlb2YgQXVkaW9Db250ZXh0IH0pXG4gICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgIGlmIChBdWRpb0N0eCkge1xuICAgICAgICB0aGlzLmN0eCA9IG5ldyBBdWRpb0N0eCgpO1xuICAgICAgICBpZiAodGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgICAgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuYnVpbGROb2lzZUJ1ZmZlcigpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5jdHggPSBudWxsO1xuICAgIH1cblxuICAgIHRyeSB7XG4gICAgICB0aGlzLmJnbSA9IG5ldyBBdWRpbygnYXNzZXRzL2F1ZGlvL2JnbV9zcGFjZXBvcnQubXAzJyk7XG4gICAgICB0aGlzLmJnbS5sb29wID0gdHJ1ZTtcbiAgICAgIHRoaXMuYmdtLnZvbHVtZSA9IDAuMztcbiAgICAgIHRoaXMuYmdtLm11dGVkID0gdGhpcy5tdXRlZDtcbiAgICAgIGlmICghdGhpcy5tdXRlZCkge1xuICAgICAgICB0aGlzLmJnbS5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5iZ20gPSBudWxsO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGROb2lzZUJ1ZmZlcigpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4KSByZXR1cm47XG4gICAgY29uc3Qgc2FtcGxlUmF0ZSA9IHRoaXMuY3R4LnNhbXBsZVJhdGU7XG4gICAgY29uc3QgbGVuID0gc2FtcGxlUmF0ZSAqIDI7XG4gICAgY29uc3QgYnVmZmVyID0gdGhpcy5jdHguY3JlYXRlQnVmZmVyKDEsIGxlbiwgc2FtcGxlUmF0ZSk7XG4gICAgY29uc3QgZGF0YSA9IGJ1ZmZlci5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBkYXRhW2ldID0gTWF0aC5yYW5kb20oKSAqIDIgLSAxO1xuICAgIH1cbiAgICB0aGlzLm5vaXNlQnVmZmVyID0gYnVmZmVyO1xuICB9XG5cbiAgcHVibGljIHBsYXlDbGljaygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSB0aGlzLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg2ODAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDI0MCwgbm93ICsgMC4wNDUpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjA4LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA1KTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDU1KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5UHVtcFRpY2sobm9ybWFsaXplZExldmVsOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSB0aGlzLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBjb25zdCBiYXNlRnJlcSA9IDE4MCArIE1hdGgubWF4KDAsIE1hdGgubWluKDEsIG5vcm1hbGl6ZWRMZXZlbCkpICogMjYwO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoYmFzZUZyZXEsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGJhc2VGcmVxICogMS4xNSwgbm93ICsgMC4wNCk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDUsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDQ1KTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDUpO1xuICB9XG5cbiAgcHVibGljIHBsYXlSYXRpb0xvY2soKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMuY3R4KSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gdGhpcy5jdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgbm90ZXMgPSBbNTIzLjI1LCA2NTkuMjUsIDEwNDYuNV07XG4gICAgbm90ZXMuZm9yRWFjaCgoZnJlcSwgaWR4KSA9PiB7XG4gICAgICBpZiAoIXRoaXMuY3R4KSByZXR1cm47XG4gICAgICBjb25zdCBvc2MgPSB0aGlzLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaWR4ICogMC4wNTU7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjExLCB0ICsgMC4wMik7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMjQpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuMjYpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlDb3VudGRvd25CZWVwKGlzSWduaXRpb24gPSBmYWxzZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLmN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHRoaXMuY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IHRoaXMuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gaXNJZ25pdGlvbiA/ICdzYXd0b290aCcgOiAnc3F1YXJlJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGlzSWduaXRpb24gPyA4ODAgOiA0NDAsIG5vdyk7XG4gICAgY29uc3QgZHVyID0gaXNJZ25pdGlvbiA/IDAuMzUgOiAwLjE0O1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZShpc0lnbml0aW9uID8gMC4xMiA6IDAuMDcsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIGR1cik7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyBkdXIgKyAwLjAyKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydFJvY2tldFJvYXIoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMuY3R4IHx8ICF0aGlzLm5vaXNlQnVmZmVyIHx8IHRoaXMucm9hclNvdXJjZSkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHRoaXMuY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgc3JjID0gdGhpcy5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgc3JjLmJ1ZmZlciA9IHRoaXMubm9pc2VCdWZmZXI7XG4gICAgc3JjLmxvb3AgPSB0cnVlO1xuXG4gICAgY29uc3QgZmlsdGVyID0gdGhpcy5jdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgZmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg0MjAsIG5vdyk7XG4gICAgZmlsdGVyLlEuc2V0VmFsdWVBdFRpbWUoMS4yLCBub3cpO1xuXG4gICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMjQsIG5vdyArIDAuMzUpO1xuXG4gICAgc3JjLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgIHNyYy5zdGFydChub3cpO1xuXG4gICAgY29uc3Qgc3ViID0gdGhpcy5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIHN1Yi50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICBzdWIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDUyLCBub3cpO1xuICAgIGNvbnN0IHN1YkdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgc3ViR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIHN1YkdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjExLCBub3cgKyAwLjM1KTtcbiAgICBzdWIuY29ubmVjdChzdWJHYWluKTtcbiAgICBzdWJHYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgIHN1Yi5zdGFydChub3cpO1xuXG4gICAgdGhpcy5yb2FyU291cmNlID0gc3JjO1xuICAgIHRoaXMucm9hckZpbHRlciA9IGZpbHRlcjtcbiAgICB0aGlzLnJvYXJHYWluID0gZ2FpbjtcbiAgICB0aGlzLnJvYXJTdWJPc2MgPSBzdWI7XG4gICAgdGhpcy5yb2FyU3ViR2FpbiA9IHN1YkdhaW47XG4gIH1cblxuICBwdWJsaWMgc2V0Um9ja2V0Um9hckludGVuc2l0eShpbnRlbnNpdHk6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHggfHwgIXRoaXMucm9hckdhaW4gfHwgIXRoaXMucm9hckZpbHRlciB8fCAhdGhpcy5yb2FyU3ViR2Fpbikge1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgaW50ZW5zaXR5KSk7XG4gICAgY29uc3Qgbm93ID0gdGhpcy5jdHguY3VycmVudFRpbWU7XG4gICAgdGhpcy5yb2FyR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZSgwLjA0ICsgY2xhbXBlZCAqIDAuMjQsIG5vdywgMC4wNik7XG4gICAgdGhpcy5yb2FyRmlsdGVyLmZyZXF1ZW5jeS5zZXRUYXJnZXRBdFRpbWUoMjIwICsgY2xhbXBlZCAqIDU2MCwgbm93LCAwLjA4KTtcbiAgICB0aGlzLnJvYXJTdWJHYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKDAuMDIgKyBjbGFtcGVkICogMC4xLCBub3csIDAuMDYpO1xuICB9XG5cbiAgcHVibGljIHN0b3BSb2NrZXRSb2FyKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZTtcbiAgICB0cnkge1xuICAgICAgaWYgKHRoaXMucm9hckdhaW4pIHtcbiAgICAgICAgdGhpcy5yb2FyR2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcyhub3cpO1xuICAgICAgICB0aGlzLnJvYXJHYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKDAuMDAwMSwgbm93LCAwLjA4KTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnJvYXJTdWJHYWluKSB7XG4gICAgICAgIHRoaXMucm9hclN1YkdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXMobm93KTtcbiAgICAgICAgdGhpcy5yb2FyU3ViR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZSgwLjAwMDEsIG5vdywgMC4wOCk7XG4gICAgICB9XG4gICAgICBjb25zdCBvbGRTcmMgPSB0aGlzLnJvYXJTb3VyY2U7XG4gICAgICBjb25zdCBvbGRTdWIgPSB0aGlzLnJvYXJTdWJPc2M7XG4gICAgICBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgICAgdHJ5IHtcbiAgICAgICAgICBvbGRTcmM/LnN0b3AoKTtcbiAgICAgICAgICBvbGRTdWI/LnN0b3AoKTtcbiAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgLy8gaWdub3JlXG4gICAgICAgIH1cbiAgICAgIH0sIDI2MCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBpZ25vcmVcbiAgICB9XG4gICAgdGhpcy5yb2FyU291cmNlID0gbnVsbDtcbiAgICB0aGlzLnJvYXJHYWluID0gbnVsbDtcbiAgICB0aGlzLnJvYXJGaWx0ZXIgPSBudWxsO1xuICAgIHRoaXMucm9hclN1Yk9zYyA9IG51bGw7XG4gICAgdGhpcy5yb2FyU3ViR2FpbiA9IG51bGw7XG4gIH1cblxuICBwdWJsaWMgc2V0UmNzSGlzcyhhY3RpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy5jdHggfHwgIXRoaXMubm9pc2VCdWZmZXIpIHtcbiAgICAgIGFjdGl2ZSA9IGZhbHNlO1xuICAgIH1cbiAgICBpZiAoYWN0aXZlID09PSB0aGlzLnJjc0FjdGl2ZSkgcmV0dXJuO1xuICAgIHRoaXMucmNzQWN0aXZlID0gYWN0aXZlO1xuXG4gICAgaWYgKGFjdGl2ZSAmJiB0aGlzLmN0eCAmJiB0aGlzLm5vaXNlQnVmZmVyKSB7XG4gICAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZTtcbiAgICAgIGNvbnN0IHNyYyA9IHRoaXMuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgc3JjLmJ1ZmZlciA9IHRoaXMubm9pc2VCdWZmZXI7XG4gICAgICBzcmMubG9vcCA9IHRydWU7XG5cbiAgICAgIGNvbnN0IGhwID0gdGhpcy5jdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgICBocC50eXBlID0gJ2JhbmRwYXNzJztcbiAgICAgIGhwLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgyNDAwLCBub3cpO1xuICAgICAgaHAuUS5zZXRWYWx1ZUF0VGltZSgwLjksIG5vdyk7XG5cbiAgICAgIGNvbnN0IGdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4wOCwgbm93ICsgMC4wMyk7XG5cbiAgICAgIHNyYy5jb25uZWN0KGhwKTtcbiAgICAgIGhwLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgICAgc3JjLnN0YXJ0KG5vdyk7XG5cbiAgICAgIHRoaXMucmNzU291cmNlID0gc3JjO1xuICAgICAgdGhpcy5yY3NHYWluID0gZ2FpbjtcbiAgICB9IGVsc2UgaWYgKHRoaXMuY3R4KSB7XG4gICAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZTtcbiAgICAgIGlmICh0aGlzLnJjc0dhaW4pIHtcbiAgICAgICAgdGhpcy5yY3NHYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKDAuMDAwMSwgbm93LCAwLjAzKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IG9sZFNyYyA9IHRoaXMucmNzU291cmNlO1xuICAgICAgc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICAgIHRyeSB7XG4gICAgICAgICAgb2xkU3JjPy5zdG9wKCk7XG4gICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgIC8vIGlnbm9yZVxuICAgICAgICB9XG4gICAgICB9LCAxMjApO1xuICAgICAgdGhpcy5yY3NTb3VyY2UgPSBudWxsO1xuICAgICAgdGhpcy5yY3NHYWluID0gbnVsbDtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheUJvdW5jZVdhcm5pbmcoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMuY3R4KSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gdGhpcy5jdHguY3VycmVudFRpbWU7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyOyBpKyspIHtcbiAgICAgIGNvbnN0IG9zYyA9IHRoaXMuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaSAqIDAuMTY7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDUyMCwgdCk7XG4gICAgICBvc2MuZnJlcXVlbmN5LmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDM0MCwgdCArIDAuMTIpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDgsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjEzKTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjE0KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheURvY2tpbmdDbHVuaygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZTtcblxuICAgIC8vIDEuIEhlYXZ5IG1ldGFsbGljIHRodWRcbiAgICBjb25zdCB0aHVkID0gdGhpcy5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IHRodWRHYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgIHRodWQudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgdGh1ZC5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTQ1LCBub3cpO1xuICAgIHRodWQuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNDIsIG5vdyArIDAuMTYpO1xuICAgIHRodWRHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4zMiwgbm93KTtcbiAgICB0aHVkR2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMjIpO1xuICAgIHRodWQuY29ubmVjdCh0aHVkR2Fpbik7XG4gICAgdGh1ZEdhaW4uY29ubmVjdCh0aGlzLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgdGh1ZC5zdGFydChub3cpO1xuICAgIHRodWQuc3RvcChub3cgKyAwLjI0KTtcblxuICAgIC8vIDIuIE1ldGFsbGljIGxhdGNoIHJpbmdcbiAgICBjb25zdCByaW5nID0gdGhpcy5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IHJpbmdHYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgIHJpbmcudHlwZSA9ICdzcXVhcmUnO1xuICAgIHJpbmcuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDc5MCwgbm93ICsgMC4wMyk7XG4gICAgcmluZy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg1MTAsIG5vdyArIDAuMTgpO1xuICAgIHJpbmdHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wOSwgbm93ICsgMC4wMyk7XG4gICAgcmluZ0dhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjIpO1xuICAgIHJpbmcuY29ubmVjdChyaW5nR2Fpbik7XG4gICAgcmluZ0dhaW4uY29ubmVjdCh0aGlzLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgcmluZy5zdGFydChub3cgKyAwLjAzKTtcbiAgICByaW5nLnN0b3Aobm93ICsgMC4yMik7XG5cbiAgICAvLyAzLiBTdWNjZXNzIGNvbmZpcm1hdGlvbiB0cmlhZFxuICAgIFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCAxMDQ2LjVdLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgIGlmICghdGhpcy5jdHgpIHJldHVybjtcbiAgICAgIGNvbnN0IG9zYyA9IHRoaXMuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIGNvbnN0IHQgPSBub3cgKyAwLjE4ICsgaSAqIDAuMDc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQpO1xuICAgICAgZy5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0KTtcbiAgICAgIGcuZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjA5LCB0ICsgMC4wMik7XG4gICAgICBnLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMzIpO1xuICAgICAgb3NjLmNvbm5lY3QoZyk7XG4gICAgICBnLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuMzQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlGYWlsVG9uZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSB0aGlzLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgyODAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDk1LCBub3cgKyAwLjQ1KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xMSwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC40OCk7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjUpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgRWZmaWNpZW5jeUdyYWRlLCBNaXNzaW9uUmVjb3JkLCBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdvcmJpdGFsX3N0b2ljaGlvbWV0cnlfc2F2ZV92MSc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIHJlY29yZHM6IHt9LFxuICBsYXN0TWlzc2lvbkluZGV4OiAwLFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5jb25zdCBtZW1vcnlGYWxsYmFjayA9IG5ldyBNYXA8c3RyaW5nLCB1bmtub3duPigpO1xuXG5mdW5jdGlvbiBjbG9uZURlZmF1bHQoKTogU2F2ZURhdGEge1xuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IERFRkFVTFRfU0FWRS5zY2hlbWFWZXJzaW9uLFxuICAgIHJlY29yZHM6IHt9LFxuICAgIGxhc3RNaXNzaW9uSW5kZXg6IDAsXG4gICAgbXV0ZWQ6IGZhbHNlLFxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFNhdmVEYXRhKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgdHJ5IHtcbiAgICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gICAgbGV0IHJhdzogdW5rbm93biA9IG51bGw7XG4gICAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgICAgcmF3ID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgc3RvcmFnZS5nZXQoU0FWRV9LRVksIG51bGwpLFxuICAgICAgICBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA2MDApKSxcbiAgICAgIF0pO1xuICAgIH0gZWxzZSB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBscyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShTQVZFX0tFWSk7XG4gICAgICAgIHJhdyA9IGxzID8gSlNPTi5wYXJzZShscykgOiBtZW1vcnlGYWxsYmFjay5nZXQoU0FWRV9LRVkpID8/IG51bGw7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3ID0gbWVtb3J5RmFsbGJhY2suZ2V0KFNBVkVfS0VZKSA/PyBudWxsO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSByZXR1cm4gY2xvbmVEZWZhdWx0KCk7XG4gICAgY29uc3Qgb2JqID0gcmF3IGFzIFBhcnRpYWw8U2F2ZURhdGE+O1xuICAgIGNvbnN0IHJlY29yZHM6IFJlY29yZDxudW1iZXIsIE1pc3Npb25SZWNvcmQ+ID0ge307XG4gICAgaWYgKG9iai5yZWNvcmRzICYmIHR5cGVvZiBvYmoucmVjb3JkcyA9PT0gJ29iamVjdCcpIHtcbiAgICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKG9iai5yZWNvcmRzKSkge1xuICAgICAgICBjb25zdCBpZCA9IE51bWJlcihrKTtcbiAgICAgICAgaWYgKE51bWJlci5pc0Zpbml0ZShpZCkgJiYgdiAmJiB0eXBlb2YgdiA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgICBjb25zdCByZWMgPSB2IGFzIFBhcnRpYWw8TWlzc2lvblJlY29yZD47XG4gICAgICAgICAgcmVjb3Jkc1tpZF0gPSB7XG4gICAgICAgICAgICBjb21wbGV0ZWQ6IEJvb2xlYW4ocmVjLmNvbXBsZXRlZCksXG4gICAgICAgICAgICBiZXN0U2NvcmU6IE51bWJlci5pc0Zpbml0ZShyZWMuYmVzdFNjb3JlKSA/IE51bWJlcihyZWMuYmVzdFNjb3JlKSA6IDAsXG4gICAgICAgICAgICBiZXN0R3JhZGU6IChyZWMuYmVzdEdyYWRlIGFzIEVmZmljaWVuY3lHcmFkZSB8ICcnKSB8fCAnJyxcbiAgICAgICAgICB9O1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHtcbiAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICByZWNvcmRzLFxuICAgICAgbGFzdE1pc3Npb25JbmRleDogTnVtYmVyLmlzRmluaXRlKG9iai5sYXN0TWlzc2lvbkluZGV4KVxuICAgICAgICA/IE1hdGgubWF4KDAsIE1hdGgubWluKDIsIE51bWJlcihvYmoubGFzdE1pc3Npb25JbmRleCkpKVxuICAgICAgICA6IDAsXG4gICAgICBtdXRlZDogQm9vbGVhbihvYmoubXV0ZWQpLFxuICAgIH07XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBjbG9uZURlZmF1bHQoKTtcbiAgfVxufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gcGVyc2lzdFNhdmVEYXRhKGRhdGE6IFNhdmVEYXRhKTogUHJvbWlzZTx2b2lkPiB7XG4gIG1lbW9yeUZhbGxiYWNrLnNldChTQVZFX0tFWSwgZGF0YSk7XG4gIHRyeSB7XG4gICAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICAgIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICAgIGF3YWl0IHN0b3JhZ2Uuc2V0KFNBVkVfS0VZLCBkYXRhKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdHJ5IHtcbiAgICAgICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKFNBVkVfS0VZLCBKU09OLnN0cmluZ2lmeShkYXRhKSk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gc2FuZGJveGVkIGlmcmFtZSB3aXRob3V0IGxvY2FsU3RvcmFnZVxuICAgICAgfVxuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gbm9uLWZhdGFsXG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoZ2V0RGF0YTogKCkgPT4gU2F2ZURhdGEpOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoXG4gICAgICAoKSA9PiAoeyBbU0FWRV9LRVldOiBnZXREYXRhKCkgfSksXG4gICAgICB7IGludGVydmFsTXM6IDEyMDAwIH1cbiAgICApO1xuICB9XG4gIHJldHVybiAoKSA9PiB7fTtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBBdWRpb01hbmFnZXIgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBldmFsdWF0ZVN0b2ljaGlvbWV0cnksIE1JU1NJT05TIH0gZnJvbSAnLi4vbWlzc2lvbnMnO1xuaW1wb3J0IHsgcGVyc2lzdFNhdmVEYXRhIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHtcbiAgRWZmaWNpZW5jeUdyYWRlLFxuICBHYW1lUGhhc2UsXG4gIE1pc3Npb25Db25maWcsXG4gIFNhdmVEYXRhLFxuICBTdG9pY2hpb21ldHJ5RXZhbCxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgQ29uc29sZVVJIH0gZnJvbSAnLi4vdWkvQ29uc29sZVVJJztcblxuaW50ZXJmYWNlIEV4aGF1c3RQYXJ0aWNsZSB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgc3RhcnRTY2FsZTogbnVtYmVyO1xuICBlbmRTY2FsZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgU3BhY2VTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgdWkhOiBDb25zb2xlVUk7XG4gIHByaXZhdGUgYXVkaW8hOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgc2F2ZURhdGEhOiBTYXZlRGF0YTtcblxuICBwdWJsaWMgcGhhc2U6IEdhbWVQaGFzZSA9ICd0aXRsZSc7XG4gIHB1YmxpYyBtaXNzaW9uSW5kZXggPSAwO1xuICBwdWJsaWMgZnVlbEtnID0gMDtcbiAgcHVibGljIG94S2cgPSAwO1xuICBwdWJsaWMgc2NvcmUgPSAwO1xuICBwdWJsaWMgYWx0aXR1ZGVLbSA9IDA7XG4gIHB1YmxpYyB2ZWxvY2l0eU1zID0gMDtcbiAgcHVibGljIGFwb2Fwc2lzS20gPSAwO1xuICBwdWJsaWMgZG9ja0Rpc3RhbmNlID0gMDtcblxuICBwcml2YXRlIGV2YWxEYXRhITogU3RvaWNoaW9tZXRyeUV2YWw7XG5cbiAgLy8gU2NlbmUgZGlzcGxheSBvYmplY3RzXG4gIHByaXZhdGUgYmdMYXVuY2ghOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYmdPcmJpdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzdGFyZmllbGQhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYWxpZ25HdWlkZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBnYW50cnkhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcm9ja2V0ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHN0YXRpb24hOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYmVhY29uR2xvdyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBlbmdpbmVHbG93ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHBhcnRpY2xlczogRXhoYXVzdFBhcnRpY2xlW10gPSBbXTtcblxuICAvLyBMYXlvdXQgYW5jaG9yc1xuICBwcml2YXRlIHZpZXdXID0gMTI4MDtcbiAgcHJpdmF0ZSB2aWV3SCA9IDcyMDtcbiAgcHJpdmF0ZSBwYWRYID0gMzQwO1xuICBwcml2YXRlIHBhZFkgPSA1ODA7XG5cbiAgLy8gUGhhc2UgdGltZXJzICYgcGh5c2ljcyBzdGF0ZVxuICBwcml2YXRlIHBoYXNlVGltZSA9IDA7XG4gIHByaXZhdGUgbGFzdENvdW50ZG93blN0ZXAgPSA0O1xuICBwcml2YXRlIHByb3BlbGxhbnRSZW1haW5pbmcgPSAxO1xuICBwcml2YXRlIHJlc2VydmVGdWVsID0gMTtcbiAgcHJpdmF0ZSByZXNlcnZlSG9sZGluZyA9IGZhbHNlO1xuICBwcml2YXRlIHVzZWRSZXNlcnZlQnVybiA9IGZhbHNlO1xuXG4gIC8vIERvY2tpbmcgcGh5c2ljc1xuICBwcml2YXRlIGRvY2tYID0gMjQwO1xuICBwcml2YXRlIGRvY2tZID0gMzYwO1xuICBwcml2YXRlIGRvY2tWeCA9IDA7XG4gIHByaXZhdGUgZG9ja1Z5ID0gMDtcbiAgcHJpdmF0ZSBzdGF0aW9uWCA9IDk2MDtcbiAgcHJpdmF0ZSBzdGF0aW9uWSA9IDM2MDtcbiAgcHJpdmF0ZSByY3NGdWVsID0gMTtcbiAgcHJpdmF0ZSBkb2NrTG9ja2VkVGltZXIgPSAwO1xuICBwcml2YXRlIGRvY2tJbXBhY3RTcGVlZCA9IDA7XG5cbiAgLy8gQ29udHJvbHNcbiAgcHJpdmF0ZSBrZXlzIToge1xuICAgIHVwOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGRvd246IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgbGVmdDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICByaWdodDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICB3OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHM6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgYTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBkOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHNwYWNlOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHNoaWZ0OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICB9O1xuICBwcml2YXRlIHRvdWNoUmNzID0ge1xuICAgIHVwOiBmYWxzZSxcbiAgICBkb3duOiBmYWxzZSxcbiAgICBsZWZ0OiBmYWxzZSxcbiAgICByaWdodDogZmFsc2UsXG4gICAgYnJha2U6IGZhbHNlLFxuICB9O1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG4gIHByaXZhdGUgY3J5b1RpbWVyID0gMDtcbiAgcHJpdmF0ZSBzcGFya2xlVGltZXIgPSAwO1xuICBwcml2YXRlIHNjZW5lUmVhZHkgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwZW5kaW5nUGhhc2U6IEdhbWVQaGFzZSB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnU3BhY2VTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5qZWN0RGVwZW5kZW5jaWVzKFxuICAgIHVpOiBDb25zb2xlVUksXG4gICAgYXVkaW86IEF1ZGlvTWFuYWdlcixcbiAgICBzYXZlRGF0YTogU2F2ZURhdGFcbiAgKTogdm9pZCB7XG4gICAgdGhpcy51aSA9IHVpO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLnNhdmVEYXRhID0gc2F2ZURhdGE7XG4gICAgdGhpcy5taXNzaW9uSW5kZXggPSBzYXZlRGF0YS5sYXN0TWlzc2lvbkluZGV4IHx8IDA7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NwYWNlcG9ydF9sYXVuY2gnLCAnYXNzZXRzL2JhY2tncm91bmRzL3NwYWNlcG9ydF9sYXVuY2gucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzcGFjZV9vcmJpdCcsICdhc3NldHMvYmFja2dyb3VuZHMvc3BhY2Vfb3JiaXQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdyb2NrZXRfcmVsYXknLCAnYXNzZXRzL3Nwcml0ZXMvcm9ja2V0X3JlbGF5LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncm9ja2V0X2NhcmdvJywgJ2Fzc2V0cy9zcHJpdGVzL3JvY2tldF9jYXJnby5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JvY2tldF9oZWF2eScsICdhc3NldHMvc3ByaXRlcy9yb2NrZXRfaGVhdnkucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzcGFjZV9zdGF0aW9uJywgJ2Fzc2V0cy9zcHJpdGVzL3NwYWNlX3N0YXRpb24ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdnYW50cnlfdG93ZXInLCAnYXNzZXRzL3Nwcml0ZXMvZ2FudHJ5X3Rvd2VyLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmNyZWF0ZVBhcnRpY2xlVGV4dHVyZXMoKTtcblxuICAgIHRoaXMuYmdMYXVuY2ggPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc3BhY2Vwb3J0X2xhdW5jaCcpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5iZ09yYml0ID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3NwYWNlX29yYml0Jykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgxKS5zZXRBbHBoYSgwKTtcblxuICAgIHRoaXMuc3RhcmZpZWxkID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLmFsaWduR3VpZGUgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDQpO1xuXG4gICAgdGhpcy5nYW50cnkgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZ2FudHJ5X3Rvd2VyJykuc2V0T3JpZ2luKDAuNSwgMSkuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy5iZWFjb25HbG93ID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAncGZfZ2xvdycpXG4gICAgICAuc2V0VGludCgweGZmYWEyYilcbiAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKVxuICAgICAgLnNldERlcHRoKDYpXG4gICAgICAuc2V0U2NhbGUoMC45KTtcblxuICAgIHRoaXMuZW5naW5lR2xvdyA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ3BmX2dsb3cnKVxuICAgICAgLnNldFRpbnQoMHgzOGU4ZmYpXG4gICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERClcbiAgICAgIC5zZXREZXB0aCg2KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgY29uc3QgbWlzc2lvbiA9IHRoaXMuZ2V0TWlzc2lvbigpO1xuICAgIHRoaXMucm9ja2V0ID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgbWlzc2lvbi5yb2NrZXRLZXkpLnNldE9yaWdpbigwLjUsIDEpLnNldERlcHRoKDgpO1xuXG4gICAgdGhpcy5zdGF0aW9uID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnc3BhY2Vfc3RhdGlvbicpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldEZsaXBYKHRydWUpIC8vIGdsb3dpbmcgZG9ja2luZyBjb2xsYXIgZmFjZXMgbGVmdCB0b3dhcmQgYXBwcm9hY2hpbmcgcm9ja2V0XG4gICAgICAuc2V0RGVwdGgoNylcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIEtleWJvYXJkIGJpbmRpbmdzXG4gICAgaWYgKHRoaXMuaW5wdXQua2V5Ym9hcmQpIHtcbiAgICAgIHRoaXMua2V5cyA9IHtcbiAgICAgICAgdXA6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5VUCksXG4gICAgICAgIGRvd246IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5ET1dOKSxcbiAgICAgICAgbGVmdDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkxFRlQpLFxuICAgICAgICByaWdodDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlJJR0hUKSxcbiAgICAgICAgdzogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlcpLFxuICAgICAgICBzOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUyksXG4gICAgICAgIGE6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5BKSxcbiAgICAgICAgZDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkQpLFxuICAgICAgICBzcGFjZTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlNQQUNFKSxcbiAgICAgICAgc2hpZnQ6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TSElGVCksXG4gICAgICB9O1xuICAgIH1cblxuICAgIHRoaXMuYXBwbHlMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmFwcGx5TGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NlbmVSZWFkeSA9IGZhbHNlO1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuYXVkaW8/LnN0b3BSb2NrZXRSb2FyKCk7XG4gICAgICB0aGlzLmF1ZGlvPy5zZXRSY3NIaXNzKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2NlbmVSZWFkeSA9IHRydWU7XG4gICAgY29uc3QgaW5pdGlhbFBoYXNlID0gdGhpcy5wZW5kaW5nUGhhc2UgPz8gJ3RpdGxlJztcbiAgICB0aGlzLnBlbmRpbmdQaGFzZSA9IG51bGw7XG4gICAgdGhpcy5sb2FkTWlzc2lvbih0aGlzLm1pc3Npb25JbmRleCwgaW5pdGlhbFBoYXNlKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlUGFydGljbGVUZXh0dXJlcygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdwZl9nbG93JykpIHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygncGZfZ2xvdycsIDY0LCA2NCk7XG4gICAgICBpZiAoYykge1xuICAgICAgICBjb25zdCBjdHggPSBjLmdldENvbnRleHQoKTtcbiAgICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCgzMiwgMzIsIDIsIDMyLCAzMiwgMzIpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsMjU1LDI1NSwxKScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjQsICdyZ2JhKDI1NSwyNTUsMjU1LDAuNDUpJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1NSwyNTUsMjU1LDApJyk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgICBjdHguZmlsbFJlY3QoMCwgMCwgNjQsIDY0KTtcbiAgICAgICAgYy5yZWZyZXNoKCk7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3BmX3Ntb2tlJykpIHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygncGZfc21va2UnLCA0OCwgNDgpO1xuICAgICAgaWYgKGMpIHtcbiAgICAgICAgY29uc3QgY3R4ID0gYy5nZXRDb250ZXh0KCk7XG4gICAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoMjQsIDI0LCA0LCAyNCwgMjQsIDI0KTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjM1LDI0NSwyNTUsMC44NSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC42LCAncmdiYSgxODAsMjA1LDIzMCwwLjM1KScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgxNTAsMTc1LDIwMCwwKScpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIDQ4LCA0OCk7XG4gICAgICAgIGMucmVmcmVzaCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlMYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnZpZXdXID0gTWF0aC5tYXgoMzIwLCB3KTtcbiAgICB0aGlzLnZpZXdIID0gTWF0aC5tYXgoMjQwLCBoKTtcblxuICAgIC8vIENvdmVyLXNjYWxlIGJhY2tncm91bmRzXG4gICAgY29uc3Qgc2NhbGVMYXVuY2ggPSBNYXRoLm1heCh0aGlzLnZpZXdXIC8gMjA0OCwgdGhpcy52aWV3SCAvIDEwMjQpO1xuICAgIHRoaXMuYmdMYXVuY2guc2V0U2NhbGUoc2NhbGVMYXVuY2gpLnNldFBvc2l0aW9uKHRoaXMudmlld1cgKiAwLjUsIHRoaXMudmlld0ggKiAwLjUpO1xuXG4gICAgY29uc3Qgc2NhbGVPcmJpdCA9IE1hdGgubWF4KHRoaXMudmlld1cgLyAyMDQ4LCB0aGlzLnZpZXdIIC8gMTAyNCk7XG4gICAgdGhpcy5iZ09yYml0LnNldFNjYWxlKHNjYWxlT3JiaXQpLnNldFBvc2l0aW9uKHRoaXMudmlld1cgKiAwLjUsIHRoaXMudmlld0ggKiAwLjUpO1xuXG4gICAgY29uc3QgaXNQb3J0cmFpdE5hcnJvdyA9IHRoaXMudmlld1cgPD0gNjQwICYmIHRoaXMudmlld0ggPiB0aGlzLnZpZXdXO1xuICAgIC8vIFBsYWNlIHJvY2tldCBjbGVhbmx5IG9uIGxlZnQgc2lkZSBpbiBsYW5kc2NhcGUgc28gZnVlbGluZyBjb25zb2xlIG9uIHJpZ2h0IG5ldmVyIGNvdmVycyBpdFxuICAgIHRoaXMucGFkWCA9IGlzUG9ydHJhaXROYXJyb3cgPyB0aGlzLnZpZXdXICogMC41IDogdGhpcy52aWV3VyAqIDAuMjU7XG4gICAgdGhpcy5wYWRZID0gaXNQb3J0cmFpdE5hcnJvdyA/IHRoaXMudmlld0ggKiAwLjQyIDogdGhpcy52aWV3SCAqIDAuODc7XG5cbiAgICBjb25zdCByb2NrZXRIZWlnaHRUYXJnZXQgPSBNYXRoLm1pbih0aGlzLnZpZXdIICogKGlzUG9ydHJhaXROYXJyb3cgPyAwLjM0IDogMC41NCksIDM1MCk7XG4gICAgY29uc3QgclNjYWxlID0gcm9ja2V0SGVpZ2h0VGFyZ2V0IC8gNTEyO1xuICAgIHRoaXMucm9ja2V0LnNldFNjYWxlKHJTY2FsZSk7XG4gICAgdGhpcy5nYW50cnkuc2V0U2NhbGUoclNjYWxlICogMC45OCk7XG5cbiAgICBjb25zdCBzdGF0aW9uU2NhbGUgPSBNYXRoLm1pbih0aGlzLnZpZXdIICogMC41NCwgdGhpcy52aWV3VyAqIDAuMzYpIC8gNTEyO1xuICAgIHRoaXMuc3RhdGlvbi5zZXRTY2FsZShzdGF0aW9uU2NhbGUpO1xuICAgIHRoaXMuc3RhdGlvblggPSB0aGlzLnZpZXdXICogMC43NztcbiAgICB0aGlzLnN0YXRpb25ZID0gdGhpcy52aWV3SCAqIDAuNTtcblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAndGl0bGUnIHx8IHRoaXMucGhhc2UgPT09ICdmdWVsaW5nJykge1xuICAgICAgdGhpcy5wb3NpdGlvbkxhdW5jaHBhZEFjdG9ycygwKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdkb2NraW5nJykge1xuICAgICAgdGhpcy5zdGF0aW9uLnNldFBvc2l0aW9uKHRoaXMuc3RhdGlvblgsIHRoaXMuc3RhdGlvblkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcG9zaXRpb25MYXVuY2hwYWRBY3RvcnMoZ2FudHJ5UmV0cmFjdFB4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnJvY2tldC5zZXRPcmlnaW4oMC41LCAxKS5zZXRBbmdsZSgwKS5zZXRQb3NpdGlvbih0aGlzLnBhZFgsIHRoaXMucGFkWSk7XG4gICAgY29uc3QgZ2FudHJ5T2Zmc2V0ID0gdGhpcy5yb2NrZXQuZGlzcGxheVdpZHRoICogMC41NiArIGdhbnRyeVJldHJhY3RQeDtcbiAgICB0aGlzLmdhbnRyeS5zZXRWaXNpYmxlKHRydWUpLnNldFBvc2l0aW9uKHRoaXMucGFkWCAtIGdhbnRyeU9mZnNldCwgdGhpcy5wYWRZKTtcbiAgICB0aGlzLmJlYWNvbkdsb3cuc2V0VmlzaWJsZSh0cnVlKS5zZXRQb3NpdGlvbihcbiAgICAgIHRoaXMuZ2FudHJ5LnggLSB0aGlzLmdhbnRyeS5kaXNwbGF5V2lkdGggKiAwLjE2LFxuICAgICAgdGhpcy5nYW50cnkueSAtIHRoaXMuZ2FudHJ5LmRpc3BsYXlIZWlnaHQgKiAwLjk0XG4gICAgKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRNaXNzaW9uKCk6IE1pc3Npb25Db25maWcge1xuICAgIHJldHVybiBNSVNTSU9OU1t0aGlzLm1pc3Npb25JbmRleF0gfHwgTUlTU0lPTlNbMF07XG4gIH1cblxuICBwdWJsaWMgZ2V0Um9ja2V0U2NyZWVuUG9zKCk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgcmV0dXJuIHsgeDogdGhpcy5yb2NrZXQ/LnggPz8gMCwgeTogdGhpcy5yb2NrZXQ/LnkgPz8gMCB9O1xuICB9XG5cbiAgcHVibGljIGxvYWRNaXNzaW9uKGluZGV4OiBudW1iZXIsIHRhcmdldFBoYXNlOiBHYW1lUGhhc2UgPSAnZnVlbGluZycpOiB2b2lkIHtcbiAgICB0aGlzLm1pc3Npb25JbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKE1JU1NJT05TLmxlbmd0aCAtIDEsIGluZGV4KSk7XG4gICAgaWYgKCF0aGlzLnNjZW5lUmVhZHkpIHtcbiAgICAgIHRoaXMucGVuZGluZ1BoYXNlID0gdGFyZ2V0UGhhc2U7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuc2F2ZURhdGEubGFzdE1pc3Npb25JbmRleCA9IHRoaXMubWlzc2lvbkluZGV4O1xuICAgIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmVEYXRhKTtcblxuICAgIGNvbnN0IG1pc3Npb24gPSB0aGlzLmdldE1pc3Npb24oKTtcbiAgICB0aGlzLmF1ZGlvLnN0b3BSb2NrZXRSb2FyKCk7XG4gICAgdGhpcy5hdWRpby5zZXRSY3NIaXNzKGZhbHNlKTtcbiAgICB0aGlzLmNsZWFyUGFydGljbGVzKCk7XG5cbiAgICAvLyBTdGFydCB3aXRoIGEgbm9uLXplcm8gaW1iYWxhbmNlZCBiYXNlbGluZSBzbyBwbGF5ZXJzIGltbWVkaWF0ZWx5IHNlZSB0aGUgcmF0aW8gcmluZ3MgJiBzdG9pY2hpb21ldHJ5IG1hdGggaW4gYWN0aW9uXG4gICAgdGhpcy5mdWVsS2cgPSBNYXRoLnJvdW5kKG1pc3Npb24udGFyZ2V0RnVlbEtnICogMC42IC8gbWlzc2lvbi5mdWVsU3RlcCkgKiBtaXNzaW9uLmZ1ZWxTdGVwO1xuICAgIHRoaXMub3hLZyA9IE1hdGgucm91bmQobWlzc2lvbi50YXJnZXRPeEtnICogMC40NSAvIG1pc3Npb24ub3hTdGVwKSAqIG1pc3Npb24ub3hTdGVwO1xuICAgIHRoaXMuZXZhbERhdGEgPSBldmFsdWF0ZVN0b2ljaGlvbWV0cnkobWlzc2lvbiwgdGhpcy5mdWVsS2csIHRoaXMub3hLZyk7XG5cbiAgICB0aGlzLmFsdGl0dWRlS20gPSAwO1xuICAgIHRoaXMudmVsb2NpdHlNcyA9IDA7XG4gICAgdGhpcy5hcG9hcHNpc0ttID0gMDtcbiAgICB0aGlzLnByb3BlbGxhbnRSZW1haW5pbmcgPSAxO1xuICAgIHRoaXMucmVzZXJ2ZUZ1ZWwgPSAxO1xuICAgIHRoaXMudXNlZFJlc2VydmVCdXJuID0gZmFsc2U7XG4gICAgdGhpcy5yZXNlcnZlSG9sZGluZyA9IGZhbHNlO1xuICAgIHRoaXMuZG9ja0xvY2tlZFRpbWVyID0gMDtcblxuICAgIHRoaXMucm9ja2V0LnNldFRleHR1cmUobWlzc2lvbi5yb2NrZXRLZXkpLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5zdGF0aW9uLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuZW5naW5lR2xvdy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmFsaWduR3VpZGUuY2xlYXIoKTtcbiAgICB0aGlzLnN0YXJmaWVsZC5jbGVhcigpO1xuXG4gICAgdGhpcy5iZ0xhdW5jaC5zZXRBbHBoYSgxKS5zZXRZKHRoaXMudmlld0ggKiAwLjUpO1xuICAgIHRoaXMuYmdPcmJpdC5zZXRBbHBoYSgwKTtcblxuICAgIHRoaXMuc2V0UGhhc2UodGFyZ2V0UGhhc2UpO1xuICAgIHRoaXMuYXBwbHlMYXlvdXQodGhpcy52aWV3VywgdGhpcy52aWV3SCk7XG5cbiAgICB0aGlzLnVpLmNvbmZpZ3VyZU1pc3Npb24obWlzc2lvbiwgdGhpcy5mdWVsS2csIHRoaXMub3hLZyk7XG4gICAgdGhpcy51aS51cGRhdGVTdG9pY2hpb21ldHJ5RGlzcGxheSh0aGlzLmV2YWxEYXRhKTtcbiAgICB0aGlzLnVpLnJlbmRlck1pc3Npb25DaGlwcyh0aGlzLm1pc3Npb25JbmRleCwgdGhpcy5zYXZlRGF0YS5yZWNvcmRzKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQaGFzZShuZXh0OiBHYW1lUGhhc2UpOiB2b2lkIHtcbiAgICB0aGlzLnBoYXNlID0gbmV4dDtcbiAgICB0aGlzLnBoYXNlVGltZSA9IDA7XG4gICAgdGhpcy51aS5zZXRQaGFzZShuZXh0KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRGdWVsKGZ1ZWxLZzogbnVtYmVyLCBveEtnOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBtaXNzaW9uID0gdGhpcy5nZXRNaXNzaW9uKCk7XG4gICAgdGhpcy5mdWVsS2cgPSBNYXRoLm1heCgwLCBNYXRoLm1pbihtaXNzaW9uLm1heEZ1ZWxLZywgZnVlbEtnKSk7XG4gICAgdGhpcy5veEtnID0gTWF0aC5tYXgoMCwgTWF0aC5taW4obWlzc2lvbi5tYXhPeEtnLCBveEtnKSk7XG4gICAgdGhpcy5ldmFsRGF0YSA9IGV2YWx1YXRlU3RvaWNoaW9tZXRyeShtaXNzaW9uLCB0aGlzLmZ1ZWxLZywgdGhpcy5veEtnKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlQdW1wVGljayhcbiAgICAgICh0aGlzLmZ1ZWxLZyAvIG1pc3Npb24ubWF4RnVlbEtnICsgdGhpcy5veEtnIC8gbWlzc2lvbi5tYXhPeEtnKSAqIDAuNVxuICAgICk7XG4gICAgdGhpcy51aS51cGRhdGVTdG9pY2hpb21ldHJ5RGlzcGxheSh0aGlzLmV2YWxEYXRhLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlSYXRpb0xvY2soKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyTGF1bmNoKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnZnVlbGluZycpIHJldHVybjtcbiAgICBpZiAodGhpcy5ldmFsRGF0YS50b3RhbEJ1cm5lZEtnIDw9IDApIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUZhaWxUb25lKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgdGhpcy5sYXN0Q291bnRkb3duU3RlcCA9IDQ7XG4gICAgdGhpcy5zZXRQaGFzZSgnY291bnRkb3duJyk7XG4gICAgdGhpcy51aS51cGRhdGVDb3VudGRvd24oJ1QtMycsICdVTUJJTElDQUwgUkVUUkFDVElPTicpO1xuICB9XG5cbiAgcHVibGljIHNldFJlc2VydmVCdXJuSG9sZChob2xkaW5nOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5yZXNlcnZlSG9sZGluZyA9IGhvbGRpbmc7XG4gIH1cblxuICBwdWJsaWMgc2V0VG91Y2hSY3MoXG4gICAgZGlyOiAndXAnIHwgJ2Rvd24nIHwgJ2xlZnQnIHwgJ3JpZ2h0JyB8ICdicmFrZScsXG4gICAgYWN0aXZlOiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIHRoaXMudG91Y2hSY3NbZGlyXSA9IGFjdGl2ZTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMC4wMDEsIGRlbHRhIC8gMTAwMCkpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnBoYXNlVGltZSArPSBkdDtcbiAgICB0aGlzLnVwZGF0ZVBhcnRpY2xlcyhkdCk7XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3RpdGxlJyB8fCB0aGlzLnBoYXNlID09PSAnZnVlbGluZycpIHtcbiAgICAgIHRoaXMudXBkYXRlTGF1bmNocGFkSWRsZShkdCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnY291bnRkb3duJykge1xuICAgICAgdGhpcy51cGRhdGVDb3VudGRvd24oZHQpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ2FzY2VudCcpIHtcbiAgICAgIHRoaXMudXBkYXRlQXNjZW50KGR0KTtcbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdib3VuY2UnKSB7XG4gICAgICB0aGlzLnVwZGF0ZUJvdW5jZShkdCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnZG9ja2luZycpIHtcbiAgICAgIHRoaXMudXBkYXRlRG9ja2luZyhkdCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVMYXVuY2hwYWRJZGxlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBCbGlua2luZyBhbWJlciBnYW50cnkgd2FybmluZyBiZWFjb25cbiAgICBjb25zdCBwdWxzZSA9IDAuNTUgKyAwLjQ1ICogTWF0aC5zaW4odGhpcy5waGFzZVRpbWUgKiA0LjIpO1xuICAgIHRoaXMuYmVhY29uR2xvdy5zZXRBbHBoYShwdWxzZSkuc2V0U2NhbGUoMC42NSArIHB1bHNlICogMC40NSk7XG5cbiAgICAvLyBHZW50bGUgY3J5b2dlbmljIHZlbnRpbmcgc3RlYW0gZnJvbSByb2NrZXQgdXBwZXIgdGFua1xuICAgIHRoaXMuY3J5b1RpbWVyICs9IGR0O1xuICAgIGlmICh0aGlzLmNyeW9UaW1lciA+PSAwLjE0KSB7XG4gICAgICB0aGlzLmNyeW9UaW1lciA9IDA7XG4gICAgICBjb25zdCB2eCA9IDE4ICsgTWF0aC5yYW5kb20oKSAqIDI0O1xuICAgICAgY29uc3QgdnkgPSAtMTQgLSBNYXRoLnJhbmRvbSgpICogMTQ7XG4gICAgICB0aGlzLnNwYXduUGFydGljbGUoXG4gICAgICAgICdwZl9zbW9rZScsXG4gICAgICAgIHRoaXMucm9ja2V0LnggKyB0aGlzLnJvY2tldC5kaXNwbGF5V2lkdGggKiAwLjE2LFxuICAgICAgICB0aGlzLnJvY2tldC55IC0gdGhpcy5yb2NrZXQuZGlzcGxheUhlaWdodCAqIDAuNTgsXG4gICAgICAgIHZ4LFxuICAgICAgICB2eSxcbiAgICAgICAgMS4xLFxuICAgICAgICAwLjIyLFxuICAgICAgICAwLjg1LFxuICAgICAgICAweGNjZWVmZixcbiAgICAgICAgMC4zOFxuICAgICAgKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUNvdW50ZG93bihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHVyYXRpb24gPSAyLjQ7XG4gICAgY29uc3QgcmVtYWluID0gTWF0aC5tYXgoMCwgZHVyYXRpb24gLSB0aGlzLnBoYXNlVGltZSk7XG4gICAgY29uc3Qgc3RlcCA9IE1hdGguY2VpbCgocmVtYWluIC8gZHVyYXRpb24pICogMyk7XG5cbiAgICBpZiAoc3RlcCA8IHRoaXMubGFzdENvdW50ZG93blN0ZXAgJiYgc3RlcCA+PSAxKSB7XG4gICAgICB0aGlzLmxhc3RDb3VudGRvd25TdGVwID0gc3RlcDtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNvdW50ZG93bkJlZXAoZmFsc2UpO1xuICAgICAgY29uc3Qgc3VicyA9IFsnJywgJ01BSU4gRU5HSU5FIElHTklUSU9OJywgJ1BSRVNTVVJJWklORyBUQU5LUycsICdVTUJJTElDQUwgUkVUUkFDVElPTiddO1xuICAgICAgdGhpcy51aS51cGRhdGVDb3VudGRvd24oYFQtJHtzdGVwfWAsIHN1YnNbc3RlcF0gfHwgJ0xBVU5DSCBTRVFVRU5DRScpO1xuICAgIH1cblxuICAgIC8vIFJldHJhY3QgZ2FudHJ5IHNtb290aGx5IGxlZnR3YXJkXG4gICAgY29uc3QgcmV0cmFjdCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMucGhhc2VUaW1lIC8gZHVyYXRpb24sIDAsIDEpICogNzA7XG4gICAgdGhpcy5wb3NpdGlvbkxhdW5jaHBhZEFjdG9ycyhyZXRyYWN0KTtcblxuICAgIC8vIFByZS1pZ25pdGlvbiBzdGVhbSBiaWxsb3dcbiAgICB0aGlzLmNyeW9UaW1lciArPSBkdDtcbiAgICBpZiAodGhpcy5jcnlvVGltZXIgPj0gMC4wNCkge1xuICAgICAgdGhpcy5jcnlvVGltZXIgPSAwO1xuICAgICAgY29uc3QgZGlyID0gTWF0aC5yYW5kb20oKSA8IDAuNSA/IC0xIDogMTtcbiAgICAgIHRoaXMuc3Bhd25QYXJ0aWNsZShcbiAgICAgICAgJ3BmX3Ntb2tlJyxcbiAgICAgICAgdGhpcy5yb2NrZXQueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDI4LFxuICAgICAgICB0aGlzLnJvY2tldC55IC0gNixcbiAgICAgICAgZGlyICogKDUwICsgTWF0aC5yYW5kb20oKSAqIDkwKSxcbiAgICAgICAgLTEyIC0gTWF0aC5yYW5kb20oKSAqIDI1LFxuICAgICAgICAwLjk1LFxuICAgICAgICAwLjQsXG4gICAgICAgIDEuNDUsXG4gICAgICAgIDB4ZWFmNmZmLFxuICAgICAgICAwLjU1XG4gICAgICApO1xuICAgIH1cblxuICAgIHRoaXMudWkudXBkYXRlQXNjZW50SHVkKDAsIDAsIDAsIHRoaXMuZ2V0TWlzc2lvbigpLnRhcmdldEFsdGl0dWRlS20sIDEpO1xuXG4gICAgaWYgKHRoaXMucGhhc2VUaW1lID49IGR1cmF0aW9uKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDb3VudGRvd25CZWVwKHRydWUpO1xuICAgICAgdGhpcy5hdWRpby5zdGFydFJvY2tldFJvYXIoKTtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDI2MCwgMC4wMDQpO1xuICAgICAgdGhpcy5zZXRQaGFzZSgnYXNjZW50Jyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVBc2NlbnQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG1pc3Npb24gPSB0aGlzLmdldE1pc3Npb24oKTtcbiAgICBjb25zdCBidXJuRHVyYXRpb24gPSA0LjY7XG4gICAgY29uc3QgdCA9IE1hdGgubWluKDEsIHRoaXMucGhhc2VUaW1lIC8gYnVybkR1cmF0aW9uKTtcbiAgICBjb25zdCBlYXNlID0gdCA8IDAuNSA/IDIgKiB0ICogdCA6IDEgLSBNYXRoLnBvdygtMiAqIHQgKyAyLCAyKSAvIDI7XG5cbiAgICB0aGlzLnByb3BlbGxhbnRSZW1haW5pbmcgPSBNYXRoLm1heCgwLCAxIC0gdCk7XG4gICAgdGhpcy5hcG9hcHNpc0ttID0gdGhpcy5ldmFsRGF0YS5wcmVkaWN0ZWRBcG9hcHNpc0ttICogZWFzZTtcbiAgICB0aGlzLmFsdGl0dWRlS20gPSB0aGlzLmFwb2Fwc2lzS20gKiAoMC40MiArIDAuNTggKiB0KTtcbiAgICB0aGlzLnZlbG9jaXR5TXMgPVxuICAgICAgKDI0MDAgKyAodGhpcy5ldmFsRGF0YS5wcmVkaWN0ZWRBcG9hcHNpc0ttIC8gbWlzc2lvbi50YXJnZXRBbHRpdHVkZUttKSAqIDUxMDApICpcbiAgICAgIE1hdGguc2luKHQgKiBNYXRoLlBJICogMC41KTtcblxuICAgIHRoaXMuYXVkaW8uc2V0Um9ja2V0Um9hckludGVuc2l0eSgwLjQ1ICsgMC41NSAqICgxIC0gdCAqIDAuMzUpKTtcblxuICAgIC8vIE1vdmUgcm9ja2V0IHRvd2FyZCBjZW50ZXItdXBwZXIgdmlld3BvcnQgYW5kIHRpbHQgc2xpZ2h0bHkgaW50byBncmF2aXR5IHR1cm5cbiAgICBjb25zdCB0YXJnZXRYID0gdGhpcy52aWV3VyAqIDAuNTtcbiAgICBjb25zdCB0YXJnZXRZID0gdGhpcy52aWV3SCAqIDAuNTg7XG4gICAgY29uc3QgY3VyWCA9IFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLnBhZFgsIHRhcmdldFgsIE1hdGgubWluKDEsIHQgKiAxLjQpKTtcbiAgICBjb25zdCBjdXJZID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMucGFkWSwgdGFyZ2V0WSwgTWF0aC5taW4oMSwgdCAqIDEuMykpO1xuICAgIGNvbnN0IGppdHRlclggPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAzLjU7XG4gICAgY29uc3Qgaml0dGVyWSA9IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDIuNTtcbiAgICB0aGlzLnJvY2tldC5zZXRQb3NpdGlvbihjdXJYICsgaml0dGVyWCwgY3VyWSArIGppdHRlclkpO1xuICAgIHRoaXMucm9ja2V0LnNldEFuZ2xlKFBoYXNlci5NYXRoLkxpbmVhcigwLCAxOCwgdCkpO1xuXG4gICAgLy8gU2Nyb2xsIGdhbnRyeSBhbmQgbGF1bmNocGFkIGJhY2tncm91bmQgZG93bndhcmQsIGNyb3NzZmFkaW5nIHRvIHNwYWNlXG4gICAgdGhpcy5nYW50cnkueSArPSA0MjAgKiBkdDtcbiAgICB0aGlzLmJlYWNvbkdsb3cuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5iZ0xhdW5jaC55ID0gdGhpcy52aWV3SCAqIDAuNSArIHQgKiB0aGlzLnZpZXdIICogMC41NTtcbiAgICB0aGlzLmJnTGF1bmNoLnNldEFscGhhKE1hdGgubWF4KDAsIDEgLSB0ICogMS4zNSkpO1xuICAgIHRoaXMuYmdPcmJpdC5zZXRBbHBoYShNYXRoLm1pbigxLCBNYXRoLm1heCgwLCAodCAtIDAuMjUpICogMS40NSkpKTtcblxuICAgIC8vIEVuZ2luZSBnbG93ICYgYmlsbG93aW5nIGV4aGF1c3QgcGx1bWVzXG4gICAgY29uc3QgcmFkID0gUGhhc2VyLk1hdGguRGVnVG9SYWQodGhpcy5yb2NrZXQuYW5nbGUpO1xuICAgIGNvbnN0IG5venpsZVggPSB0aGlzLnJvY2tldC54IC0gTWF0aC5zaW4ocmFkKSAqIDEwO1xuICAgIGNvbnN0IG5venpsZVkgPSB0aGlzLnJvY2tldC55ICsgTWF0aC5jb3MocmFkKSAqIDQ7XG4gICAgdGhpcy5lbmdpbmVHbG93XG4gICAgICAuc2V0VmlzaWJsZSh0cnVlKVxuICAgICAgLnNldFBvc2l0aW9uKG5venpsZVgsIG5venpsZVkgKyAxOClcbiAgICAgIC5zZXRTY2FsZSgxLjYgKyBNYXRoLnJhbmRvbSgpICogMC42KVxuICAgICAgLnNldFRpbnQodGhpcy5ldmFsRGF0YS5pc0JhbGFuY2VkID8gMHgzOGU4ZmYgOiAweGZmOTkyMik7XG5cbiAgICB0aGlzLmNyeW9UaW1lciArPSBkdDtcbiAgICBpZiAodGhpcy5jcnlvVGltZXIgPj0gMC4wMTgpIHtcbiAgICAgIHRoaXMuY3J5b1RpbWVyID0gMDtcbiAgICAgIGNvbnN0IHNwcmVhZCA9IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDc1O1xuICAgICAgY29uc3Qgc3BlZWQgPSAyNjAgKyBNYXRoLnJhbmRvbSgpICogMTkwO1xuICAgICAgY29uc3QgdnggPSAtTWF0aC5zaW4ocmFkKSAqIHNwZWVkICsgc3ByZWFkO1xuICAgICAgY29uc3QgdnkgPSBNYXRoLmNvcyhyYWQpICogc3BlZWQ7XG5cbiAgICAgIC8vIEJyaWdodCBjb3JlIHBsYXNtYVxuICAgICAgdGhpcy5zcGF3blBhcnRpY2xlKFxuICAgICAgICAncGZfZ2xvdycsXG4gICAgICAgIG5venpsZVggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxNCxcbiAgICAgICAgbm96emxlWSxcbiAgICAgICAgdnggKiAwLjcsXG4gICAgICAgIHZ5ICogMC43LFxuICAgICAgICAwLjM0LFxuICAgICAgICAwLjY1LFxuICAgICAgICAxLjUsXG4gICAgICAgIHRoaXMuZXZhbERhdGEuaXNCYWxhbmNlZCA/IDB4ODhmNGZmIDogMHhmZmFhMzMsXG4gICAgICAgIDAuOTJcbiAgICAgICk7XG4gICAgICAvLyBCaWxsb3dpbmcgc21va2UgcGx1bWVcbiAgICAgIHRoaXMuc3Bhd25QYXJ0aWNsZShcbiAgICAgICAgJ3BmX3Ntb2tlJyxcbiAgICAgICAgbm96emxlWCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDIwLFxuICAgICAgICBub3p6bGVZICsgMTIsXG4gICAgICAgIHZ4ICogMC41NSxcbiAgICAgICAgdnkgKiAwLjU1LFxuICAgICAgICAwLjc1LFxuICAgICAgICAwLjU1LFxuICAgICAgICAyLjIsXG4gICAgICAgIDB4ZmZkOWIzLFxuICAgICAgICAwLjQ4XG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIFN0cmVhbWluZyBzcGVlZCBzdGFycyBpbiB1cHBlciBhdG1vc3BoZXJlXG4gICAgdGhpcy5kcmF3U3BlZWRMaW5lcyh0KTtcblxuICAgIHRoaXMudWkudXBkYXRlQXNjZW50SHVkKFxuICAgICAgdGhpcy5hbHRpdHVkZUttLFxuICAgICAgdGhpcy52ZWxvY2l0eU1zLFxuICAgICAgdGhpcy5hcG9hcHNpc0ttLFxuICAgICAgbWlzc2lvbi50YXJnZXRBbHRpdHVkZUttLFxuICAgICAgdGhpcy5wcm9wZWxsYW50UmVtYWluaW5nXG4gICAgKTtcblxuICAgIGlmICh0ID49IDEpIHtcbiAgICAgIHRoaXMuYXVkaW8uc3RvcFJvY2tldFJvYXIoKTtcbiAgICAgIHRoaXMuZW5naW5lR2xvdy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuc3RhcmZpZWxkLmNsZWFyKCk7XG5cbiAgICAgIGlmICh0aGlzLmV2YWxEYXRhLnByZWRpY3RlZEFwb2Fwc2lzS20gPj0gbWlzc2lvbi50YXJnZXRBbHRpdHVkZUttICogMC45OCkge1xuICAgICAgICB0aGlzLmVudGVyRG9ja2luZ1BoYXNlKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuZXZhbERhdGEucHJlZGljdGVkQXBvYXBzaXNLbSA+PSBtaXNzaW9uLnRhcmdldEFsdGl0dWRlS20gKiAwLjU4KSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUJvdW5jZVdhcm5pbmcoKTtcbiAgICAgICAgdGhpcy5yZXNlcnZlRnVlbCA9IDE7XG4gICAgICAgIHRoaXMuc2V0UGhhc2UoJ2JvdW5jZScpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5RmFpbFRvbmUoKTtcbiAgICAgICAgdGhpcy5maW5pc2hNaXNzaW9uKGZhbHNlLCAnSU5TVUZGSUNJRU5UIERFTFRBLVYgXHUyMDE0IFNVQi1PUkJJVEFMIEFCT1JUJyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3BlZWRMaW5lcyhpbnRlbnNpdHk6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc3RhcmZpZWxkLmNsZWFyKCk7XG4gICAgaWYgKGludGVuc2l0eSA8IDAuMjUpIHJldHVybjtcbiAgICB0aGlzLnN0YXJmaWVsZC5saW5lU3R5bGUoMS41LCAweDk5ZThmZiwgMC4yNSAqIGludGVuc2l0eSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNDsgaSsrKSB7XG4gICAgICBjb25zdCBzZWVkID0gKGkgKiA5NyArIE1hdGguZmxvb3IodGhpcy5waGFzZVRpbWUgKiA2MCkgKiAxMykgJSAxMDAwO1xuICAgICAgY29uc3Qgc3ggPSAoKHNlZWQgKiAxNykgJSB0aGlzLnZpZXdXKTtcbiAgICAgIGNvbnN0IHN5ID0gKCh0aGlzLnBoYXNlVGltZSAqIDkwMCArIGkgKiAxMTApICUgKHRoaXMudmlld0ggKyAxMjApKSAtIDYwO1xuICAgICAgdGhpcy5zdGFyZmllbGQubGluZUJldHdlZW4oc3gsIHN5LCBzeCAtIDEyLCBzeSArIDQyKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUJvdW5jZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgbWlzc2lvbiA9IHRoaXMuZ2V0TWlzc2lvbigpO1xuICAgIGNvbnN0IHNwYWNlSGVsZCA9IHRoaXMua2V5cz8uc3BhY2U/LmlzRG93biB8fCBmYWxzZTtcbiAgICBjb25zdCBidXJuaW5nID0gKHRoaXMucmVzZXJ2ZUhvbGRpbmcgfHwgc3BhY2VIZWxkKSAmJiB0aGlzLnJlc2VydmVGdWVsID4gMDtcblxuICAgIC8vIFJvY2tldCBza2ltcyBob3Jpem9udGFsbHkgYWxvbmcgZ2xvd2luZyB1cHBlciBhdG1vc3BoZXJlXG4gICAgdGhpcy5yb2NrZXQuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICBjb25zdCBib3VuY2VZID1cbiAgICAgIHRoaXMudmlld0ggKiAwLjYyICsgTWF0aC5zaW4odGhpcy5waGFzZVRpbWUgKiAyLjYpICogMjggLSAoYnVybmluZyA/IDE2IDogMCk7XG4gICAgdGhpcy5yb2NrZXQuc2V0UG9zaXRpb24odGhpcy52aWV3VyAqIDAuNDIsIGJvdW5jZVkpO1xuICAgIHRoaXMucm9ja2V0LnNldEFuZ2xlKDc4ICsgTWF0aC5jb3ModGhpcy5waGFzZVRpbWUgKiAyLjYpICogOCk7XG5cbiAgICBpZiAoYnVybmluZykge1xuICAgICAgdGhpcy51c2VkUmVzZXJ2ZUJ1cm4gPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5zdGFydFJvY2tldFJvYXIoKTtcbiAgICAgIHRoaXMuYXVkaW8uc2V0Um9ja2V0Um9hckludGVuc2l0eSgwLjc1KTtcbiAgICAgIHRoaXMucmVzZXJ2ZUZ1ZWwgPSBNYXRoLm1heCgwLCB0aGlzLnJlc2VydmVGdWVsIC0gZHQgKiAwLjM2KTtcbiAgICAgIGNvbnN0IGJvb3N0UmF0ZSA9IG1pc3Npb24udGFyZ2V0QWx0aXR1ZGVLbSAqIDAuMjg7XG4gICAgICB0aGlzLmFwb2Fwc2lzS20gKz0gYm9vc3RSYXRlICogZHQ7XG4gICAgICB0aGlzLmFsdGl0dWRlS20gPSBNYXRoLm1pbih0aGlzLmFwb2Fwc2lzS20sIHRoaXMuYWx0aXR1ZGVLbSArIGJvb3N0UmF0ZSAqIDAuNyAqIGR0KTtcbiAgICAgIHRoaXMudmVsb2NpdHlNcyArPSA0MjAgKiBkdDtcblxuICAgICAgdGhpcy5zcGF3blBhcnRpY2xlKFxuICAgICAgICAncGZfZ2xvdycsXG4gICAgICAgIHRoaXMucm9ja2V0LnggLSB0aGlzLnJvY2tldC5kaXNwbGF5SGVpZ2h0ICogMC40NSxcbiAgICAgICAgdGhpcy5yb2NrZXQueSArIDgsXG4gICAgICAgIC0yNjAgLSBNYXRoLnJhbmRvbSgpICogMTQwLFxuICAgICAgICAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA2MCxcbiAgICAgICAgMC4zNSxcbiAgICAgICAgMC41NSxcbiAgICAgICAgMS40LFxuICAgICAgICAweGZmYWEyYixcbiAgICAgICAgMC45XG4gICAgICApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF1ZGlvLnN0b3BSb2NrZXRSb2FyKCk7XG4gICAgICAvLyBBdG1vc3BoZXJpYyBkcmFnIHNwYXJrcyB3aGVuIHNraW1taW5nIHdpdGhvdXQgdGhydXN0XG4gICAgICB0aGlzLnNwYXJrbGVUaW1lciArPSBkdDtcbiAgICAgIGlmICh0aGlzLnNwYXJrbGVUaW1lciA+PSAwLjA1KSB7XG4gICAgICAgIHRoaXMuc3BhcmtsZVRpbWVyID0gMDtcbiAgICAgICAgdGhpcy5zcGF3blBhcnRpY2xlKFxuICAgICAgICAgICdwZl9nbG93JyxcbiAgICAgICAgICB0aGlzLnJvY2tldC54ICsgMjQsXG4gICAgICAgICAgdGhpcy5yb2NrZXQueSArIDE4LFxuICAgICAgICAgIC0xODAgLSBNYXRoLnJhbmRvbSgpICogMTIwLFxuICAgICAgICAgIC0yMCArIE1hdGgucmFuZG9tKCkgKiA0MCxcbiAgICAgICAgICAwLjQ1LFxuICAgICAgICAgIDAuMyxcbiAgICAgICAgICAwLjgsXG4gICAgICAgICAgMHhmZjY2MzMsXG4gICAgICAgICAgMC43NVxuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMudWkudXBkYXRlQXNjZW50SHVkKFxuICAgICAgdGhpcy5hbHRpdHVkZUttLFxuICAgICAgdGhpcy52ZWxvY2l0eU1zLFxuICAgICAgdGhpcy5hcG9hcHNpc0ttLFxuICAgICAgbWlzc2lvbi50YXJnZXRBbHRpdHVkZUttLFxuICAgICAgdGhpcy5yZXNlcnZlRnVlbFxuICAgICk7XG4gICAgdGhpcy51aS51cGRhdGVCb3VuY2VIdWQodGhpcy5yZXNlcnZlRnVlbCwgdGhpcy5hcG9hcHNpc0ttLCBtaXNzaW9uLnRhcmdldEFsdGl0dWRlS20pO1xuXG4gICAgaWYgKHRoaXMuYXBvYXBzaXNLbSA+PSBtaXNzaW9uLnRhcmdldEFsdGl0dWRlS20pIHtcbiAgICAgIHRoaXMuYXVkaW8uc3RvcFJvY2tldFJvYXIoKTtcbiAgICAgIHRoaXMuZW50ZXJEb2NraW5nUGhhc2UoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5waGFzZVRpbWUgPj0gNi41IHx8ICh0aGlzLnJlc2VydmVGdWVsIDw9IDAgJiYgIWJ1cm5pbmcgJiYgdGhpcy5waGFzZVRpbWUgPj0gMi4wKSkge1xuICAgICAgdGhpcy5hdWRpby5zdG9wUm9ja2V0Um9hcigpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5RmFpbFRvbmUoKTtcbiAgICAgIHRoaXMuZmluaXNoTWlzc2lvbihmYWxzZSwgJ1JFU0VSVkUgREVQTEVURUQgXHUyMDE0IFJFLUVOVFJZIEFCT1JUJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBlbnRlckRvY2tpbmdQaGFzZSgpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyUGFydGljbGVzKCk7XG4gICAgdGhpcy5iZ0xhdW5jaC5zZXRBbHBoYSgwKTtcbiAgICB0aGlzLmJnT3JiaXQuc2V0QWxwaGEoMSk7XG4gICAgdGhpcy5nYW50cnkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5iZWFjb25HbG93LnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuZW5naW5lR2xvdy5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMuc3RhdGlvbi5zZXRWaXNpYmxlKHRydWUpLnNldFBvc2l0aW9uKHRoaXMuc3RhdGlvblgsIHRoaXMuc3RhdGlvblkpO1xuXG4gICAgLy8gT3JpZW50IHJvY2tldCBob3Jpem9udGFsbHkgKG5vc2UgcG9pbnRpbmcgcmlnaHQgdG93YXJkIHN0YXRpb24gZG9ja2luZyBjb2xsYXIpXG4gICAgY29uc3QgZG9ja1NjYWxlID0gTWF0aC5taW4odGhpcy52aWV3SCAqIDAuMzYsIDIyMCkgLyA1MTI7XG4gICAgdGhpcy5yb2NrZXQuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXRTY2FsZShkb2NrU2NhbGUpLnNldEFuZ2xlKDkwKTtcblxuICAgIHRoaXMuZG9ja1ggPSB0aGlzLnZpZXdXICogMC4yO1xuICAgIHRoaXMuZG9ja1kgPSB0aGlzLnZpZXdIICogKDAuNDQgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjE2KTtcbiAgICB0aGlzLmRvY2tWeCA9IDI4O1xuICAgIHRoaXMuZG9ja1Z5ID0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTQ7XG4gICAgdGhpcy5yY3NGdWVsID0gMTtcbiAgICB0aGlzLmRvY2tMb2NrZWRUaW1lciA9IDA7XG5cbiAgICB0aGlzLnJvY2tldC5zZXRQb3NpdGlvbih0aGlzLmRvY2tYLCB0aGlzLmRvY2tZKTtcbiAgICB0aGlzLnNldFBoYXNlKCdkb2NraW5nJyk7XG4gIH1cblxuICBwcml2YXRlIHJlYWREb2NraW5nSW5wdXQoKTogeyBheDogbnVtYmVyOyBheTogbnVtYmVyOyBicmFrZTogYm9vbGVhbiB9IHtcbiAgICBsZXQgYXggPSAwO1xuICAgIGxldCBheSA9IDA7XG4gICAgbGV0IGJyYWtlID0gZmFsc2U7XG5cbiAgICBpZiAodGhpcy5rZXlzKSB7XG4gICAgICBpZiAodGhpcy5rZXlzLmxlZnQuaXNEb3duIHx8IHRoaXMua2V5cy5hLmlzRG93bikgYXggLT0gMTtcbiAgICAgIGlmICh0aGlzLmtleXMucmlnaHQuaXNEb3duIHx8IHRoaXMua2V5cy5kLmlzRG93bikgYXggKz0gMTtcbiAgICAgIGlmICh0aGlzLmtleXMudXAuaXNEb3duIHx8IHRoaXMua2V5cy53LmlzRG93bikgYXkgLT0gMTtcbiAgICAgIGlmICh0aGlzLmtleXMuZG93bi5pc0Rvd24gfHwgdGhpcy5rZXlzLnMuaXNEb3duKSBheSArPSAxO1xuICAgICAgaWYgKHRoaXMua2V5cy5zcGFjZS5pc0Rvd24gfHwgdGhpcy5rZXlzLnNoaWZ0LmlzRG93bikgYnJha2UgPSB0cnVlO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnRvdWNoUmNzLmxlZnQpIGF4IC09IDE7XG4gICAgaWYgKHRoaXMudG91Y2hSY3MucmlnaHQpIGF4ICs9IDE7XG4gICAgaWYgKHRoaXMudG91Y2hSY3MudXApIGF5IC09IDE7XG4gICAgaWYgKHRoaXMudG91Y2hSY3MuZG93bikgYXkgKz0gMTtcbiAgICBpZiAodGhpcy50b3VjaFJjcy5icmFrZSkgYnJha2UgPSB0cnVlO1xuXG4gICAgLy8gSGFyZHdhcmUgZ2FtZXBhZCBzdXBwb3J0XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcyA/IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpIDogW107XG4gICAgY29uc3QgcGFkID0gcGFkcz8uWzBdO1xuICAgIGlmIChwYWQpIHtcbiAgICAgIGlmIChNYXRoLmFicyhwYWQuYXhlc1swXSB8fCAwKSA+IDAuMjIpIGF4ICs9IHBhZC5heGVzWzBdO1xuICAgICAgaWYgKE1hdGguYWJzKHBhZC5heGVzWzFdIHx8IDApID4gMC4yMikgYXkgKz0gcGFkLmF4ZXNbMV07XG4gICAgICBpZiAocGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQgfHwgcGFkLmJ1dHRvbnNbMV0/LnByZXNzZWQpIGJyYWtlID0gdHJ1ZTtcbiAgICB9XG5cbiAgICBheCA9IFBoYXNlci5NYXRoLkNsYW1wKGF4LCAtMSwgMSk7XG4gICAgYXkgPSBQaGFzZXIuTWF0aC5DbGFtcChheSwgLTEsIDEpO1xuICAgIHJldHVybiB7IGF4LCBheSwgYnJha2UgfTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRG9ja2luZyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgbWlzc2lvbiA9IHRoaXMuZ2V0TWlzc2lvbigpO1xuXG4gICAgaWYgKHRoaXMuZG9ja0xvY2tlZFRpbWVyID4gMCkge1xuICAgICAgdGhpcy5kb2NrTG9ja2VkVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5kb2NrTG9ja2VkVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLmZpbmlzaE1pc3Npb24odHJ1ZSwgJ0RPQ0tJTkcgQ0xBTVBTIExPQ0tFRCcpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGlucHV0ID0gdGhpcy5yZWFkRG9ja2luZ0lucHV0KCk7XG4gICAgY29uc3QgdGhydXN0aW5nID1cbiAgICAgIHRoaXMucmNzRnVlbCA+IDAgJiYgKE1hdGguYWJzKGlucHV0LmF4KSA+IDAuMDUgfHwgTWF0aC5hYnMoaW5wdXQuYXkpID4gMC4wNSB8fCBpbnB1dC5icmFrZSk7XG5cbiAgICBpZiAodGhydXN0aW5nKSB7XG4gICAgICB0aGlzLnJjc0Z1ZWwgPSBNYXRoLm1heCgwLCB0aGlzLnJjc0Z1ZWwgLSBkdCAqIDAuMDMyKTtcbiAgICAgIGlmIChpbnB1dC5icmFrZSkge1xuICAgICAgICBjb25zdCBkYW1wID0gTWF0aC5tYXgoMCwgMSAtIGR0ICogMy44KTtcbiAgICAgICAgdGhpcy5kb2NrVnggKj0gZGFtcDtcbiAgICAgICAgdGhpcy5kb2NrVnkgKj0gZGFtcDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZG9ja1Z4ICs9IGlucHV0LmF4ICogbWlzc2lvbi5yY3NBY2NlbCAqIGR0O1xuICAgICAgICB0aGlzLmRvY2tWeSArPSBpbnB1dC5heSAqIG1pc3Npb24ucmNzQWNjZWwgKiBkdDtcbiAgICAgIH1cblxuICAgICAgLy8gU3Bhd24gUkNTIHRocnVzdGVyIHB1ZmZzIG9wcG9zaXRlIHRocnVzdCBkaXJlY3Rpb25cbiAgICAgIHRoaXMuY3J5b1RpbWVyICs9IGR0O1xuICAgICAgaWYgKHRoaXMuY3J5b1RpbWVyID49IDAuMDQpIHtcbiAgICAgICAgdGhpcy5jcnlvVGltZXIgPSAwO1xuICAgICAgICBjb25zdCBwdWZmVnggPSBpbnB1dC5icmFrZSA/IC10aGlzLmRvY2tWeCAqIDIgOiAtaW5wdXQuYXggKiAxNDA7XG4gICAgICAgIGNvbnN0IHB1ZmZWeSA9IGlucHV0LmJyYWtlID8gLXRoaXMuZG9ja1Z5ICogMiA6IC1pbnB1dC5heSAqIDE0MDtcbiAgICAgICAgdGhpcy5zcGF3blBhcnRpY2xlKFxuICAgICAgICAgICdwZl9zbW9rZScsXG4gICAgICAgICAgdGhpcy5kb2NrWCAtIGlucHV0LmF4ICogMTYsXG4gICAgICAgICAgdGhpcy5kb2NrWSAtIGlucHV0LmF5ICogMTYsXG4gICAgICAgICAgcHVmZlZ4ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjUsXG4gICAgICAgICAgcHVmZlZ5ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjUsXG4gICAgICAgICAgMC4zMixcbiAgICAgICAgICAwLjIyLFxuICAgICAgICAgIDAuNzUsXG4gICAgICAgICAgMHhjOGY2ZmYsXG4gICAgICAgICAgMC43NVxuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmF1ZGlvLnNldFJjc0hpc3ModGhydXN0aW5nKTtcblxuICAgIC8vIEFwcGx5IHN1YnRsZSBhc3ltbWV0cmljIGNhcmdvIG1vbWVudHVtIGRyaWZ0XG4gICAgdGhpcy5kb2NrVnggKz0gbWlzc2lvbi5kcmlmdEFjY2VsWCAqIGR0O1xuICAgIHRoaXMuZG9ja1Z5ICs9IG1pc3Npb24uZHJpZnRBY2NlbFkgKiBkdDtcblxuICAgIC8vIEdlbnRsZSBvcmJpdGFsIHZlbG9jaXR5IGNhcFxuICAgIHRoaXMuZG9ja1Z4ID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5kb2NrVngsIC0xNjAsIDE2MCk7XG4gICAgdGhpcy5kb2NrVnkgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmRvY2tWeSwgLTE0MCwgMTQwKTtcblxuICAgIHRoaXMuZG9ja1ggKz0gdGhpcy5kb2NrVnggKiBkdDtcbiAgICB0aGlzLmRvY2tZICs9IHRoaXMuZG9ja1Z5ICogZHQ7XG5cbiAgICAvLyBLZWVwIHJvY2tldCBpbnNpZGUgc2FmZSB2aWV3cG9ydCBjb3JyaWRvclxuICAgIGNvbnN0IG1hcmdpblggPSA1NjtcbiAgICBjb25zdCBtYXJnaW5ZID0gNzQ7XG4gICAgaWYgKHRoaXMuZG9ja1ggPCBtYXJnaW5YKSB7XG4gICAgICB0aGlzLmRvY2tYID0gbWFyZ2luWDtcbiAgICAgIHRoaXMuZG9ja1Z4ID0gTWF0aC5tYXgoMCwgdGhpcy5kb2NrVngpO1xuICAgIH1cbiAgICBpZiAodGhpcy5kb2NrWSA8IG1hcmdpblkpIHtcbiAgICAgIHRoaXMuZG9ja1kgPSBtYXJnaW5ZO1xuICAgICAgdGhpcy5kb2NrVnkgPSBNYXRoLm1heCgwLCB0aGlzLmRvY2tWeSk7XG4gICAgfVxuICAgIGlmICh0aGlzLmRvY2tZID4gdGhpcy52aWV3SCAtIG1hcmdpblkpIHtcbiAgICAgIHRoaXMuZG9ja1kgPSB0aGlzLnZpZXdIIC0gbWFyZ2luWTtcbiAgICAgIHRoaXMuZG9ja1Z5ID0gTWF0aC5taW4oMCwgdGhpcy5kb2NrVnkpO1xuICAgIH1cblxuICAgIHRoaXMucm9ja2V0LnNldFBvc2l0aW9uKHRoaXMuZG9ja1gsIHRoaXMuZG9ja1kpO1xuXG4gICAgLy8gQ29tcHV0ZSBub3NlIHBvc2l0aW9uIGFuZCBzdGF0aW9uIGRvY2tpbmcgcG9ydCBwb3NpdGlvblxuICAgIGNvbnN0IG5vc2VYID0gdGhpcy5kb2NrWCArIHRoaXMucm9ja2V0LmRpc3BsYXlIZWlnaHQgKiAwLjQ4O1xuICAgIGNvbnN0IG5vc2VZID0gdGhpcy5kb2NrWTtcbiAgICBjb25zdCBwb3J0WCA9IHRoaXMuc3RhdGlvblggLSB0aGlzLnN0YXRpb24uZGlzcGxheVdpZHRoICogMC4zNDtcbiAgICBjb25zdCBwb3J0WSA9IHRoaXMuc3RhdGlvblk7XG5cbiAgICBjb25zdCBkeCA9IHBvcnRYIC0gbm9zZVg7XG4gICAgY29uc3QgZHkgPSBub3NlWSAtIHBvcnRZO1xuICAgIGNvbnN0IHNwZWVkUHggPSBNYXRoLmh5cG90KHRoaXMuZG9ja1Z4LCB0aGlzLmRvY2tWeSk7XG4gICAgY29uc3Qgc3BlZWRNcyA9IHNwZWVkUHggKiAwLjY1O1xuICAgIHRoaXMuZG9ja0Rpc3RhbmNlID0gTWF0aC5tYXgoMCwgTWF0aC5oeXBvdChkeCwgZHkpICogMC41KTtcblxuICAgIC8vIERyYXcgbGFzZXIgZG9ja2luZyBhbGlnbm1lbnQgY29ycmlkb3JcbiAgICBjb25zdCBhbGlnbmVkID0gTWF0aC5hYnMoZHkpIDw9IDI4O1xuICAgIGNvbnN0IGd1aWRlQ29sb3IgPSBhbGlnbmVkID8gMHg0NGZmODggOiAweDM4ZThmZjtcbiAgICB0aGlzLmFsaWduR3VpZGUuY2xlYXIoKTtcbiAgICB0aGlzLmFsaWduR3VpZGUubGluZVN0eWxlKDEuNSwgZ3VpZGVDb2xvciwgYWxpZ25lZCA/IDAuNTUgOiAwLjI4KTtcbiAgICB0aGlzLmFsaWduR3VpZGUubGluZUJldHdlZW4ocG9ydFgsIHBvcnRZLCBNYXRoLm1heCg2MCwgdGhpcy5kb2NrWCAtIDMwKSwgcG9ydFkpO1xuICAgIHRoaXMuYWxpZ25HdWlkZS5zdHJva2VDaXJjbGUocG9ydFgsIHBvcnRZLCBhbGlnbmVkID8gMTggOiAyMik7XG5cbiAgICB0aGlzLnVpLnVwZGF0ZURvY2tpbmdIdWQodGhpcy5kb2NrRGlzdGFuY2UsIHNwZWVkTXMsIGR5ICogMC41LCB0aGlzLnJjc0Z1ZWwpO1xuXG4gICAgLy8gQ2hlY2sgY29udGFjdCB3aXRoIGRvY2tpbmcgY29sbGFyXG4gICAgaWYgKGR4IDw9IDE0ICYmIGR4ID49IC0zMikge1xuICAgICAgaWYgKE1hdGguYWJzKGR5KSA8PSAzMikge1xuICAgICAgICBpZiAoc3BlZWRNcyA8PSAzOCkge1xuICAgICAgICAgIC8vIFN1Y2Nlc3NmdWwgaGFyZCBsb2NrIVxuICAgICAgICAgIHRoaXMuYXVkaW8uc2V0UmNzSGlzcyhmYWxzZSk7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5RG9ja2luZ0NsdW5rKCk7XG4gICAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMjIwLCAwLjAwNik7XG4gICAgICAgICAgdGhpcy5kb2NrSW1wYWN0U3BlZWQgPSBzcGVlZE1zO1xuICAgICAgICAgIHRoaXMuZG9ja1ggPSBwb3J0WCAtIHRoaXMucm9ja2V0LmRpc3BsYXlIZWlnaHQgKiAwLjQ2O1xuICAgICAgICAgIHRoaXMuZG9ja1kgPSBwb3J0WTtcbiAgICAgICAgICB0aGlzLnJvY2tldC5zZXRQb3NpdGlvbih0aGlzLmRvY2tYLCB0aGlzLmRvY2tZKTtcbiAgICAgICAgICB0aGlzLmRvY2tMb2NrZWRUaW1lciA9IDAuNzU7XG5cbiAgICAgICAgICAvLyBEb2NraW5nIGNsYW1wIHNwYXJrIGJ1cnN0XG4gICAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxODsgaSsrKSB7XG4gICAgICAgICAgICBjb25zdCBhbmcgPSAoaSAvIDE4KSAqIE1hdGguUEkgKiAyO1xuICAgICAgICAgICAgY29uc3Qgc3BkID0gNjAgKyBNYXRoLnJhbmRvbSgpICogMTIwO1xuICAgICAgICAgICAgdGhpcy5zcGF3blBhcnRpY2xlKFxuICAgICAgICAgICAgICAncGZfZ2xvdycsXG4gICAgICAgICAgICAgIHBvcnRYLFxuICAgICAgICAgICAgICBwb3J0WSxcbiAgICAgICAgICAgICAgTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgICAgICAgTWF0aC5zaW4oYW5nKSAqIHNwZCxcbiAgICAgICAgICAgICAgMC41NSxcbiAgICAgICAgICAgICAgMC4zNSxcbiAgICAgICAgICAgICAgMC4wOCxcbiAgICAgICAgICAgICAgaSAlIDIgPT09IDAgPyAweDQ0ZmY4OCA6IDB4MzhlOGZmLFxuICAgICAgICAgICAgICAwLjk1XG4gICAgICAgICAgICApO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBUb28gZmFzdCBcdTIwMTQgbWFnbmV0aWMgYnVtcGVyIHJlYm91bmRcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlCb3VuY2VXYXJuaW5nKCk7XG4gICAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTQwLCAwLjAwNCk7XG4gICAgICAgICAgdGhpcy5kb2NrVnggPSAtTWF0aC5tYXgoMzgsIE1hdGguYWJzKHRoaXMuZG9ja1Z4KSAqIDAuNTUpO1xuICAgICAgICAgIHRoaXMuZG9ja1ggPSBwb3J0WCAtIHRoaXMucm9ja2V0LmRpc3BsYXlIZWlnaHQgKiAwLjQ4IC0gMTg7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZHggPD0gLTEwKSB7XG4gICAgICAgIC8vIFByZXZlbnQgZmx5aW5nIGJlaGluZCBzdGF0aW9uIGh1bGxcbiAgICAgICAgdGhpcy5kb2NrWCA9IHBvcnRYIC0gdGhpcy5yb2NrZXQuZGlzcGxheUhlaWdodCAqIDAuNDggKyAxMDtcbiAgICAgICAgdGhpcy5kb2NrVnggPSBNYXRoLm1pbigwLCB0aGlzLmRvY2tWeCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hNaXNzaW9uKHN1Y2Nlc3M6IGJvb2xlYW4sIHRpdGxlOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBtaXNzaW9uID0gdGhpcy5nZXRNaXNzaW9uKCk7XG4gICAgbGV0IHRvdGFsU2NvcmUgPSB0aGlzLmV2YWxEYXRhLmVmZmljaWVuY3lTY29yZTtcbiAgICBpZiAodGhpcy51c2VkUmVzZXJ2ZUJ1cm4pIHtcbiAgICAgIHRvdGFsU2NvcmUgPSBNYXRoLm1heCgwLCB0b3RhbFNjb3JlIC0gMTApO1xuICAgIH1cbiAgICBpZiAoc3VjY2VzcyAmJiB0aGlzLmRvY2tJbXBhY3RTcGVlZCA8PSAxOCkge1xuICAgICAgdG90YWxTY29yZSA9IE1hdGgubWluKDEwMCwgdG90YWxTY29yZSArIDMpO1xuICAgIH1cblxuICAgIGxldCBncmFkZTogRWZmaWNpZW5jeUdyYWRlID0gJ0QnO1xuICAgIGlmICghc3VjY2Vzcykge1xuICAgICAgZ3JhZGUgPSAnRic7XG4gICAgfSBlbHNlIGlmICh0b3RhbFNjb3JlID49IDk0KSB7XG4gICAgICBncmFkZSA9ICdTJztcbiAgICB9IGVsc2UgaWYgKHRvdGFsU2NvcmUgPj0gODQpIHtcbiAgICAgIGdyYWRlID0gJ0EnO1xuICAgIH0gZWxzZSBpZiAodG90YWxTY29yZSA+PSA3Mikge1xuICAgICAgZ3JhZGUgPSAnQic7XG4gICAgfSBlbHNlIGlmICh0b3RhbFNjb3JlID49IDU2KSB7XG4gICAgICBncmFkZSA9ICdDJztcbiAgICB9XG5cbiAgICBpZiAoc3VjY2Vzcykge1xuICAgICAgdGhpcy5zY29yZSA9IHRvdGFsU2NvcmU7XG4gICAgICBjb25zdCBwcmV2ID0gdGhpcy5zYXZlRGF0YS5yZWNvcmRzW21pc3Npb24uaWRdO1xuICAgICAgaWYgKCFwcmV2IHx8IHRvdGFsU2NvcmUgPj0gcHJldi5iZXN0U2NvcmUpIHtcbiAgICAgICAgdGhpcy5zYXZlRGF0YS5yZWNvcmRzW21pc3Npb24uaWRdID0ge1xuICAgICAgICAgIGNvbXBsZXRlZDogdHJ1ZSxcbiAgICAgICAgICBiZXN0U2NvcmU6IHRvdGFsU2NvcmUsXG4gICAgICAgICAgYmVzdEdyYWRlOiBncmFkZSxcbiAgICAgICAgfTtcbiAgICAgICAgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZURhdGEpO1xuICAgICAgfVxuICAgICAgdGhpcy51aS5yZW5kZXJNaXNzaW9uQ2hpcHModGhpcy5taXNzaW9uSW5kZXgsIHRoaXMuc2F2ZURhdGEucmVjb3Jkcyk7XG4gICAgfVxuXG4gICAgY29uc3Qgc3VidGl0bGUgPSBzdWNjZXNzXG4gICAgICA/IGdyYWRlID09PSAnUydcbiAgICAgICAgPyAnVGV4dC1ib29rIHN0b2ljaGlvbWV0cmljIHJhdGlvISBaZXJvIGRlYWQtd2VpZ2h0IGV4Y2VzcyBhbmQgY3Jpc3Agb3JiaXRhbCBkb2NrLidcbiAgICAgICAgOiB0aGlzLmV2YWxEYXRhLmV4Y2Vzc1RvdGFsS2cgPiAyNVxuICAgICAgICA/ICdEb2NrZWQgc2FmZWx5LCBidXQgbGVmdG92ZXIgdW5idXJuZWQgcHJvcGVsbGFudCByZWR1Y2VkIGxhdW5jaCBlZmZpY2llbmN5LidcbiAgICAgICAgOiAnT3JiaXRhbCByZW5kZXp2b3VzIGNvbXBsZXRlISBGaW5lLXR1bmUgeW91ciByZWFjdGFudCByYXRpbyBmb3IgYW4gUy1yYW5rLidcbiAgICAgIDogJ0NoZWNrIHlvdXIgbW9sZS10by1tYXNzIHJhdGlvIGluIHRoZSBGb3JtdWxhIFJlZmVyZW5jZSBhbmQgcmVmdWVsIGZvciB0YXJnZXQgYXBvYXBzaXMuJztcblxuICAgIHRoaXMuc2V0UGhhc2UoJ3Jlc3VsdCcpO1xuICAgIHRoaXMudWkuc2hvd1Jlc3VsdCh7XG4gICAgICBzdWNjZXNzLFxuICAgICAgdGl0bGUsXG4gICAgICBzdWJ0aXRsZSxcbiAgICAgIGdyYWRlLFxuICAgICAgdG90YWxTY29yZSxcbiAgICAgIGV2YWxEYXRhOiB0aGlzLmV2YWxEYXRhLFxuICAgICAgdXNlZFJlc2VydmVCdXJuOiB0aGlzLnVzZWRSZXNlcnZlQnVybixcbiAgICAgIGRvY2tTcGVlZE1zOiB0aGlzLmRvY2tJbXBhY3RTcGVlZCxcbiAgICAgIGhhc05leHRNaXNzaW9uOiB0aGlzLm1pc3Npb25JbmRleCA8IE1JU1NJT05TLmxlbmd0aCAtIDEsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduUGFydGljbGUoXG4gICAga2V5OiBzdHJpbmcsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB2eDogbnVtYmVyLFxuICAgIHZ5OiBudW1iZXIsXG4gICAgbWF4TGlmZTogbnVtYmVyLFxuICAgIHN0YXJ0U2NhbGU6IG51bWJlcixcbiAgICBlbmRTY2FsZTogbnVtYmVyLFxuICAgIHRpbnQ6IG51bWJlcixcbiAgICBhbHBoYTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhcnRpY2xlcy5sZW5ndGggPiA5MCkge1xuICAgICAgY29uc3Qgb2xkZXN0ID0gdGhpcy5wYXJ0aWNsZXMuc2hpZnQoKTtcbiAgICAgIG9sZGVzdD8uc3ByaXRlLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgY29uc3QgaW1nID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSh4LCB5LCBrZXkpXG4gICAgICAuc2V0VGludCh0aW50KVxuICAgICAgLnNldEFscGhhKGFscGhhKVxuICAgICAgLnNldFNjYWxlKHN0YXJ0U2NhbGUpXG4gICAgICAuc2V0RGVwdGgoa2V5ID09PSAncGZfZ2xvdycgPyA5IDogNik7XG4gICAgaWYgKGtleSA9PT0gJ3BmX2dsb3cnKSB7XG4gICAgICBpbWcuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERCk7XG4gICAgfVxuICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgc3ByaXRlOiBpbWcsXG4gICAgICB2eCxcbiAgICAgIHZ5LFxuICAgICAgbGlmZTogMCxcbiAgICAgIG1heExpZmUsXG4gICAgICBzdGFydFNjYWxlLFxuICAgICAgZW5kU2NhbGUsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBhcnRpY2xlcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLmxpZmUgKz0gZHQ7XG4gICAgICBpZiAocC5saWZlID49IHAubWF4TGlmZSkge1xuICAgICAgICBwLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBjb25zdCB1ID0gcC5saWZlIC8gcC5tYXhMaWZlO1xuICAgICAgcC5zcHJpdGUueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLnNwcml0ZS55ICs9IHAudnkgKiBkdDtcbiAgICAgIHAuc3ByaXRlLnNldFNjYWxlKFBoYXNlci5NYXRoLkxpbmVhcihwLnN0YXJ0U2NhbGUsIHAuZW5kU2NhbGUsIHUpKTtcbiAgICAgIHAuc3ByaXRlLnNldEFscGhhKCgxIC0gdSkgKiAwLjg1KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNsZWFyUGFydGljbGVzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhcnRpY2xlcykge1xuICAgICAgcC5zcHJpdGUuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgRWZmaWNpZW5jeUdyYWRlLCBNaXNzaW9uQ29uZmlnLCBTdG9pY2hpb21ldHJ5RXZhbCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgTUlTU0lPTlM6IE1pc3Npb25Db25maWdbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIGNvZGVOYW1lOiAnTUlTU0lPTiAwMScsXG4gICAgdGl0bGU6ICdPUkJJVEFMIFJFTEFZIFNBVCcsXG4gICAgc2hvcnRUaXRsZTogJ1JlbGF5IFNhdCcsXG4gICAgcm9ja2V0S2V5OiAncm9ja2V0X3JlbGF5JyxcbiAgICBlcXVhdGlvbkRpc3BsYXk6ICcyIEhcdTIwODIgKyBPXHUyMDgyIFx1MjE5MiAyIEhcdTIwODJPJyxcbiAgICBmdWVsTmFtZTogJ0xJUVVJRCBIWURST0dFTicsXG4gICAgZnVlbEZvcm11bGE6ICdIXHUyMDgyJyxcbiAgICBmdWVsTW9sYXJNYXNzOiAyLFxuICAgIGZ1ZWxDb2VmZjogMixcbiAgICBveE5hbWU6ICdMSVFVSUQgT1hZR0VOJyxcbiAgICBveEZvcm11bGE6ICdPXHUyMDgyJyxcbiAgICBveE1vbGFyTWFzczogMzIsXG4gICAgb3hDb2VmZjogMSxcbiAgICB0YXJnZXRCdXJuS2c6IDkwMCxcbiAgICB0YXJnZXRGdWVsS2c6IDEwMCxcbiAgICB0YXJnZXRPeEtnOiA4MDAsXG4gICAgbWF4RnVlbEtnOiAyNTAsXG4gICAgbWF4T3hLZzogMTQwMCxcbiAgICBmdWVsU3RlcDogNSxcbiAgICBveFN0ZXA6IDIwLFxuICAgIGZ1ZWxCaWdTdGVwOiAyNSxcbiAgICBveEJpZ1N0ZXA6IDEwMCxcbiAgICB0YXJnZXRBbHRpdHVkZUttOiAyMDAsXG4gICAgZHJ5TWFzc0tnOiA0MjAsXG4gICAgZHJpZnRBY2NlbFg6IDAsXG4gICAgZHJpZnRBY2NlbFk6IDAsXG4gICAgcmNzQWNjZWw6IDE1NSxcbiAgICBicmllZmluZzpcbiAgICAgICdMaWdodCBvcmJpdGFsIHJlbGF5IHNhdGVsbGl0ZS4gQmFsYW5jZSBsaXF1aWQgSFx1MjA4MiBhbmQgT1x1MjA4MiAoMTo4IG1hc3MgcmF0aW8pIGZvciA5MDAga2cgdG90YWwgcHJvcGVsbGFudCBidXJuIHRvIHJlYWNoIDIwMCBrbSBvcmJpdC4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgY29kZU5hbWU6ICdNSVNTSU9OIDAyJyxcbiAgICB0aXRsZTogJ0FTWU1NRVRSSUMgQ0FSR08gUE9EJyxcbiAgICBzaG9ydFRpdGxlOiAnQ2FyZ28gUG9kJyxcbiAgICByb2NrZXRLZXk6ICdyb2NrZXRfY2FyZ28nLFxuICAgIGVxdWF0aW9uRGlzcGxheTogJzIgSFx1MjA4MiArIE9cdTIwODIgXHUyMTkyIDIgSFx1MjA4Mk8nLFxuICAgIGZ1ZWxOYW1lOiAnTElRVUlEIEhZRFJPR0VOJyxcbiAgICBmdWVsRm9ybXVsYTogJ0hcdTIwODInLFxuICAgIGZ1ZWxNb2xhck1hc3M6IDIsXG4gICAgZnVlbENvZWZmOiAyLFxuICAgIG94TmFtZTogJ0xJUVVJRCBPWFlHRU4nLFxuICAgIG94Rm9ybXVsYTogJ09cdTIwODInLFxuICAgIG94TW9sYXJNYXNzOiAzMixcbiAgICBveENvZWZmOiAxLFxuICAgIHRhcmdldEJ1cm5LZzogMTM1MCxcbiAgICB0YXJnZXRGdWVsS2c6IDE1MCxcbiAgICB0YXJnZXRPeEtnOiAxMjAwLFxuICAgIG1heEZ1ZWxLZzogMzUwLFxuICAgIG1heE94S2c6IDIwMDAsXG4gICAgZnVlbFN0ZXA6IDUsXG4gICAgb3hTdGVwOiAyNSxcbiAgICBmdWVsQmlnU3RlcDogMjUsXG4gICAgb3hCaWdTdGVwOiAxMDAsXG4gICAgdGFyZ2V0QWx0aXR1ZGVLbTogMzIwLFxuICAgIGRyeU1hc3NLZzogNjQwLFxuICAgIGRyaWZ0QWNjZWxYOiAtOCxcbiAgICBkcmlmdEFjY2VsWTogMjIsXG4gICAgcmNzQWNjZWw6IDEzNSxcbiAgICBicmllZmluZzpcbiAgICAgICdTaWRlLW1vdW50ZWQgY2FyZ28gcG9kIGFkZHMgb3JiaXRhbCBkcmlmdCEgQ2FsY3VsYXRlIGV4YWN0IGh5ZHJvbG94IG1hc3MgZm9yIGEgMSwzNTAga2cgYnVybiBhbmQgY291bnRlcmFjdCBhc3ltbWV0cmljIGRyaWZ0IGR1cmluZyBkb2NraW5nLicsXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICBjb2RlTmFtZTogJ01JU1NJT04gMDMnLFxuICAgIHRpdGxlOiAnTVVMVEktU1RBR0UgSEVBVlkgUEFZTE9BRCcsXG4gICAgc2hvcnRUaXRsZTogJ0hlYXZ5IExpZnQnLFxuICAgIHJvY2tldEtleTogJ3JvY2tldF9oZWF2eScsXG4gICAgZXF1YXRpb25EaXNwbGF5OiAnTlx1MjA4MkhcdTIwODQgKyAyIEhcdTIwODJPXHUyMDgyIFx1MjE5MiBOXHUyMDgyICsgNCBIXHUyMDgyTycsXG4gICAgZnVlbE5hbWU6ICdIWURSQVpJTkUnLFxuICAgIGZ1ZWxGb3JtdWxhOiAnTlx1MjA4MkhcdTIwODQnLFxuICAgIGZ1ZWxNb2xhck1hc3M6IDMyLFxuICAgIGZ1ZWxDb2VmZjogMSxcbiAgICBveE5hbWU6ICdIWURST0dFTiBQRVJPWElERScsXG4gICAgb3hGb3JtdWxhOiAnSFx1MjA4Mk9cdTIwODInLFxuICAgIG94TW9sYXJNYXNzOiAzNCxcbiAgICBveENvZWZmOiAyLFxuICAgIHRhcmdldEJ1cm5LZzogMjUwMCxcbiAgICB0YXJnZXRGdWVsS2c6IDgwMCxcbiAgICB0YXJnZXRPeEtnOiAxNzAwLFxuICAgIG1heEZ1ZWxLZzogMTQwMCxcbiAgICBtYXhPeEtnOiAyODAwLFxuICAgIGZ1ZWxTdGVwOiAyMCxcbiAgICBveFN0ZXA6IDI1LFxuICAgIGZ1ZWxCaWdTdGVwOiAxMDAsXG4gICAgb3hCaWdTdGVwOiAxMDAsXG4gICAgdGFyZ2V0QWx0aXR1ZGVLbTogNDUwLFxuICAgIGRyeU1hc3NLZzogMTE1MCxcbiAgICBkcmlmdEFjY2VsWDogLTEyLFxuICAgIGRyaWZ0QWNjZWxZOiAtMTgsXG4gICAgcmNzQWNjZWw6IDExOCxcbiAgICBicmllZmluZzpcbiAgICAgICdIeXBlcmdvbGljIGhlYXZ5LWxpZnQgYm9vc3RlciEgQmFsYW5jZSAxIG1vbCBOXHUyMDgySFx1MjA4NCAoMzIgZy9tb2wpIHdpdGggMiBtb2wgSFx1MjA4Mk9cdTIwODIgKDM0IGcvbW9sKSBmb3IgMiw1MDAga2cgdG90YWwgYnVybiB0byByZWFjaCA0NTAga20gc3RhdGlvbiBvcmJpdC4nLFxuICB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGV2YWx1YXRlU3RvaWNoaW9tZXRyeShcbiAgbWlzc2lvbjogTWlzc2lvbkNvbmZpZyxcbiAgZnVlbEtnOiBudW1iZXIsXG4gIG94S2c6IG51bWJlclxuKTogU3RvaWNoaW9tZXRyeUV2YWwge1xuICBjb25zdCBmS2cgPSBNYXRoLm1heCgwLCBmdWVsS2cpO1xuICBjb25zdCBvS2cgPSBNYXRoLm1heCgwLCBveEtnKTtcblxuICAvLyBDb252ZXJ0IGtnIHRvIG1vbGVzICgxIGtnID0gMTAwMCBnKVxuICBjb25zdCBmdWVsTW9sZXMgPSAoZktnICogMTAwMCkgLyBtaXNzaW9uLmZ1ZWxNb2xhck1hc3M7XG4gIGNvbnN0IG94TW9sZXMgPSAob0tnICogMTAwMCkgLyBtaXNzaW9uLm94TW9sYXJNYXNzO1xuXG4gIC8vIFJlYWN0aW9uIGV4dGVudCAobW9sZXMgb2YgcmVhY3Rpb24gcG9zc2libGUgZnJvbSBlYWNoIHJlYWN0YW50KVxuICBjb25zdCB4aUZ1ZWwgPSBmdWVsTW9sZXMgLyBtaXNzaW9uLmZ1ZWxDb2VmZjtcbiAgY29uc3QgeGlPeCA9IG94TW9sZXMgLyBtaXNzaW9uLm94Q29lZmY7XG4gIGNvbnN0IHhpID0gTWF0aC5taW4oeGlGdWVsLCB4aU94KTtcblxuICBjb25zdCBidXJuZWRGdWVsS2cgPSAoeGkgKiBtaXNzaW9uLmZ1ZWxDb2VmZiAqIG1pc3Npb24uZnVlbE1vbGFyTWFzcykgLyAxMDAwO1xuICBjb25zdCBidXJuZWRPeEtnID0gKHhpICogbWlzc2lvbi5veENvZWZmICogbWlzc2lvbi5veE1vbGFyTWFzcykgLyAxMDAwO1xuICBjb25zdCB0b3RhbEJ1cm5lZEtnID0gYnVybmVkRnVlbEtnICsgYnVybmVkT3hLZztcblxuICBjb25zdCBleGNlc3NGdWVsS2cgPSBNYXRoLm1heCgwLCBmS2cgLSBidXJuZWRGdWVsS2cpO1xuICBjb25zdCBleGNlc3NPeEtnID0gTWF0aC5tYXgoMCwgb0tnIC0gYnVybmVkT3hLZyk7XG4gIGNvbnN0IGV4Y2Vzc1RvdGFsS2cgPSBleGNlc3NGdWVsS2cgKyBleGNlc3NPeEtnO1xuXG4gIGNvbnN0IGlkZWFsT3hQZXJGdWVsID1cbiAgICAobWlzc2lvbi5veENvZWZmICogbWlzc2lvbi5veE1vbGFyTWFzcykgL1xuICAgIChtaXNzaW9uLmZ1ZWxDb2VmZiAqIG1pc3Npb24uZnVlbE1vbGFyTWFzcyk7XG4gIGNvbnN0IGFjdHVhbE94UGVyRnVlbCA9IGZLZyA+IDAgPyBvS2cgLyBmS2cgOiAwO1xuXG4gIGxldCByYXRpb0Vycm9yUGN0ID0gMTAwO1xuICBpZiAoZktnID4gMCAmJiBvS2cgPiAwKSB7XG4gICAgcmF0aW9FcnJvclBjdCA9XG4gICAgICAoTWF0aC5hYnMoYWN0dWFsT3hQZXJGdWVsIC0gaWRlYWxPeFBlckZ1ZWwpIC8gaWRlYWxPeFBlckZ1ZWwpICogMTAwO1xuICB9XG5cbiAgY29uc3QgaXNCYWxhbmNlZCA9IGZLZyA+IDAgJiYgb0tnID4gMCAmJiByYXRpb0Vycm9yUGN0IDw9IDIuMjtcblxuICBsZXQgbGltaXRpbmdSZWFjdGFudDogU3RvaWNoaW9tZXRyeUV2YWxbJ2xpbWl0aW5nUmVhY3RhbnQnXSA9ICdub25lJztcbiAgaWYgKGZLZyA+IDAgfHwgb0tnID4gMCkge1xuICAgIGlmIChpc0JhbGFuY2VkKSB7XG4gICAgICBsaW1pdGluZ1JlYWN0YW50ID0gJ2JhbGFuY2VkJztcbiAgICB9IGVsc2UgaWYgKHhpRnVlbCA8IHhpT3gpIHtcbiAgICAgIGxpbWl0aW5nUmVhY3RhbnQgPSAnZnVlbCc7XG4gICAgfSBlbHNlIHtcbiAgICAgIGxpbWl0aW5nUmVhY3RhbnQgPSAnb3hpZGl6ZXInO1xuICAgIH1cbiAgfVxuXG4gIC8vIFBoeXNpY3MtaW5zcGlyZWQgYXBvYXBzaXMgbW9kZWw6XG4gIC8vIEV4YWN0IHRhcmdldEJ1cm5LZyB3aXRoIDAgZXhjZXNzIHJlYWNoZXMgdGFyZ2V0QWx0aXR1ZGVLbSAqIDEuMDMgY2xlYW5seS5cbiAgLy8gRXhjZXNzIHVuYnVybmVkIHByb3BlbGxhbnQgYWRkcyBkZWFkLXdlaWdodCBtYXNzIHBlbmFsdHkgdGhhdCBkcmFncyBkb3duIGFwb2Fwc2lzLlxuICBsZXQgcHJlZGljdGVkQXBvYXBzaXNLbSA9IDA7XG4gIGlmICh0b3RhbEJ1cm5lZEtnID4gMCkge1xuICAgIGNvbnN0IG5vbWluYWxXZXQgPSBtaXNzaW9uLmRyeU1hc3NLZyArIG1pc3Npb24udGFyZ2V0QnVybktnO1xuICAgIGNvbnN0IG5vbWluYWxSYXRpbyA9IE1hdGgubG9nKG5vbWluYWxXZXQgLyBtaXNzaW9uLmRyeU1hc3NLZyk7XG5cbiAgICBjb25zdCBlZmZlY3RpdmVEcnkgPSBtaXNzaW9uLmRyeU1hc3NLZyArIGV4Y2Vzc1RvdGFsS2cgKiAxLjM1O1xuICAgIGNvbnN0IGFjdHVhbFdldCA9IGVmZmVjdGl2ZURyeSArIHRvdGFsQnVybmVkS2c7XG4gICAgY29uc3QgYWN0dWFsUmF0aW8gPSBNYXRoLmxvZyhhY3R1YWxXZXQgLyBlZmZlY3RpdmVEcnkpO1xuXG4gICAgY29uc3QgZGVsdGFWRnJhY3Rpb24gPSBhY3R1YWxSYXRpbyAvIG5vbWluYWxSYXRpbztcbiAgICBwcmVkaWN0ZWRBcG9hcHNpc0ttID0gTWF0aC5tYXgoXG4gICAgICAwLFxuICAgICAgTWF0aC5yb3VuZChtaXNzaW9uLnRhcmdldEFsdGl0dWRlS20gKiBNYXRoLnBvdyhkZWx0YVZGcmFjdGlvbiwgMS4zNSkpXG4gICAgKTtcbiAgfVxuXG4gIC8vIEVmZmljaWVuY3kgc2NvcmUgKDAuLjEwMClcbiAgY29uc3QgZXhjZXNzUGVuYWx0eSA9XG4gICAgdG90YWxCdXJuZWRLZyA+IDBcbiAgICAgID8gTWF0aC5taW4oNTUsIChleGNlc3NUb3RhbEtnIC8gbWlzc2lvbi50YXJnZXRCdXJuS2cpICogOTUpXG4gICAgICA6IDU1O1xuICBjb25zdCBidXJuRGV2aWF0aW9uUGVuYWx0eSA9IE1hdGgubWluKFxuICAgIDQwLFxuICAgIChNYXRoLmFicyh0b3RhbEJ1cm5lZEtnIC0gbWlzc2lvbi50YXJnZXRCdXJuS2cpIC8gbWlzc2lvbi50YXJnZXRCdXJuS2cpICogNTVcbiAgKTtcbiAgY29uc3QgZWZmaWNpZW5jeVNjb3JlID0gTWF0aC5tYXgoXG4gICAgMCxcbiAgICBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoMTAwIC0gZXhjZXNzUGVuYWx0eSAtIGJ1cm5EZXZpYXRpb25QZW5hbHR5KSlcbiAgKTtcblxuICBsZXQgZ3JhZGU6IEVmZmljaWVuY3lHcmFkZSA9ICdEJztcbiAgaWYgKGVmZmljaWVuY3lTY29yZSA+PSA5NSkgZ3JhZGUgPSAnUyc7XG4gIGVsc2UgaWYgKGVmZmljaWVuY3lTY29yZSA+PSA4NSkgZ3JhZGUgPSAnQSc7XG4gIGVsc2UgaWYgKGVmZmljaWVuY3lTY29yZSA+PSA3MikgZ3JhZGUgPSAnQic7XG4gIGVsc2UgaWYgKGVmZmljaWVuY3lTY29yZSA+PSA1NSkgZ3JhZGUgPSAnQyc7XG4gIGVsc2UgZ3JhZGUgPSAnRCc7XG5cbiAgcmV0dXJuIHtcbiAgICBmdWVsS2c6IGZLZyxcbiAgICBveEtnOiBvS2csXG4gICAgZnVlbE1vbGVzLFxuICAgIG94TW9sZXMsXG4gICAgYnVybmVkRnVlbEtnLFxuICAgIGJ1cm5lZE94S2csXG4gICAgdG90YWxCdXJuZWRLZyxcbiAgICBleGNlc3NGdWVsS2csXG4gICAgZXhjZXNzT3hLZyxcbiAgICBleGNlc3NUb3RhbEtnLFxuICAgIGxpbWl0aW5nUmVhY3RhbnQsXG4gICAgaWRlYWxPeFBlckZ1ZWwsXG4gICAgYWN0dWFsT3hQZXJGdWVsLFxuICAgIHJhdGlvRXJyb3JQY3QsXG4gICAgaXNCYWxhbmNlZCxcbiAgICBwcmVkaWN0ZWRBcG9hcHNpc0ttLFxuICAgIGVmZmljaWVuY3lTY29yZSxcbiAgICBncmFkZSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBNSVNTSU9OUyB9IGZyb20gJy4uL21pc3Npb25zJztcbmltcG9ydCB7XG4gIEVmZmljaWVuY3lHcmFkZSxcbiAgR2FtZVBoYXNlLFxuICBNaXNzaW9uQ29uZmlnLFxuICBNaXNzaW9uUmVjb3JkLFxuICBTdG9pY2hpb21ldHJ5RXZhbCxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIENvbnNvbGVDYWxsYmFja3Mge1xuICBvblN0YXJ0TWlzc2lvbjogKG1pc3Npb25JbmRleDogbnVtYmVyKSA9PiB2b2lkO1xuICBvblNlbGVjdE1pc3Npb246IChtaXNzaW9uSW5kZXg6IG51bWJlcikgPT4gdm9pZDtcbiAgb25PcGVuTWlzc2lvblNlbGVjdDogKCkgPT4gdm9pZDtcbiAgb25GdWVsQ2hhbmdlOiAoZnVlbEtnOiBudW1iZXIsIG94S2c6IG51bWJlcikgPT4gdm9pZDtcbiAgb25MYXVuY2g6ICgpID0+IHZvaWQ7XG4gIG9uUmVzZXJ2ZUJ1cm5Ib2xkOiAoaG9sZGluZzogYm9vbGVhbikgPT4gdm9pZDtcbiAgb25SY3NJbnB1dDogKGRpcjogJ3VwJyB8ICdkb3duJyB8ICdsZWZ0JyB8ICdyaWdodCcgfCAnYnJha2UnLCBhY3RpdmU6IGJvb2xlYW4pID0+IHZvaWQ7XG4gIG9uUmV0cnk6ICgpID0+IHZvaWQ7XG4gIG9uTmV4dE1pc3Npb246ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gYm9vbGVhbjtcbiAgb25Vc2VyR2VzdHVyZTogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBSZXN1bHRTdW1tYXJ5IHtcbiAgc3VjY2VzczogYm9vbGVhbjtcbiAgdGl0bGU6IHN0cmluZztcbiAgc3VidGl0bGU6IHN0cmluZztcbiAgZ3JhZGU6IEVmZmljaWVuY3lHcmFkZTtcbiAgdG90YWxTY29yZTogbnVtYmVyO1xuICBldmFsRGF0YTogU3RvaWNoaW9tZXRyeUV2YWw7XG4gIHVzZWRSZXNlcnZlQnVybjogYm9vbGVhbjtcbiAgZG9ja1NwZWVkTXM6IG51bWJlcjtcbiAgaGFzTmV4dE1pc3Npb246IGJvb2xlYW47XG59XG5cbmV4cG9ydCBjbGFzcyBDb25zb2xlVUkge1xuICBwcml2YXRlIGNhbGxiYWNrczogQ29uc29sZUNhbGxiYWNrcztcbiAgcHJpdmF0ZSBzZWxlY3RlZE1pc3Npb25JZHggPSAwO1xuICBwcml2YXRlIGN1cnJlbnRNaXNzaW9uOiBNaXNzaW9uQ29uZmlnID0gTUlTU0lPTlNbMF07XG4gIHByaXZhdGUgZnVlbEtnID0gMDtcbiAgcHJpdmF0ZSBveEtnID0gMDtcbiAgcHJpdmF0ZSB3YXNCYWxhbmNlZCA9IGZhbHNlO1xuICBwcml2YXRlIGZvcm11bGFPcGVuID0gZmFsc2U7XG5cbiAgLy8gRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSB0aXRsZU1pc3Npb25MaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW1pc3Npb24tbGlzdCcpITtcbiAgcHJpdmF0ZSBidG5TdGFydEdhbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LWdhbWUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHRvcEJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b3AtYmFyJykhO1xuICBwcml2YXRlIGh1ZE1pc3Npb25MYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbWlzc2lvbi1sYWJlbCcpITtcbiAgcHJpdmF0ZSBidG5NaXNzaW9ucyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbWlzc2lvbnMnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Gb3JtdWxhID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1mb3JtdWxhJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZnVlbGluZ0xheW91dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmdWVsaW5nLWxheW91dCcpITtcbiAgcHJpdmF0ZSBlcVRhcmdldE9yYml0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VxLXRhcmdldC1vcmJpdCcpITtcbiAgcHJpdmF0ZSBlcUZvcm11bGEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXEtZm9ybXVsYScpITtcbiAgcHJpdmF0ZSBlcU1vbGFyTWFzc2VzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VxLW1vbGFyLW1hc3NlcycpITtcbiAgcHJpdmF0ZSBlcVJlcUJ1cm4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXEtcmVxLWJ1cm4nKSE7XG4gIHByaXZhdGUgZm9ybXVsYURyYXdlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmb3JtdWxhLWRyYXdlcicpITtcbiAgcHJpdmF0ZSBmb3JtdWxhU3RlcHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZm9ybXVsYS1zdGVwcycpITtcblxuICBwcml2YXRlIHJpbmdGdWVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JpbmctZnVlbCcpIGFzIHVua25vd24gYXMgU1ZHQ2lyY2xlRWxlbWVudDtcbiAgcHJpdmF0ZSByaW5nT3ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmluZy1veCcpIGFzIHVua25vd24gYXMgU1ZHQ2lyY2xlRWxlbWVudDtcbiAgcHJpdmF0ZSByaW5nU3RhdHVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jpbmctc3RhdHVzJykhO1xuICBwcml2YXRlIHJpbmdSYXRpb051bSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyaW5nLXJhdGlvLW51bScpITtcbiAgcHJpdmF0ZSBzdGF0QnVybmVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtYnVybmVkJykhO1xuICBwcml2YXRlIHN0YXRFeGNlc3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1leGNlc3MnKSE7XG4gIHByaXZhdGUgc3RhdExpbWl0aW5nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtbGltaXRpbmcnKSE7XG4gIHByaXZhdGUgc3RhdEFwb2Fwc2lzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtYXBvYXBzaXMnKSE7XG5cbiAgcHJpdmF0ZSBmdWVsVGFua0xhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Z1ZWwtdGFuay1sYWJlbCcpITtcbiAgcHJpdmF0ZSBmdWVsVGFua0tnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Z1ZWwtdGFuay1rZycpITtcbiAgcHJpdmF0ZSBmdWVsU2xpZGVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Z1ZWwtc2xpZGVyJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBmdWVsTWludXNCaWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZnVlbC1taW51cy1iaWcnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBmdWVsTWludXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZnVlbC1taW51cycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGZ1ZWxQbHVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Z1ZWwtcGx1cycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGZ1ZWxQbHVzQmlnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Z1ZWwtcGx1cy1iaWcnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIG94VGFua0xhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ294LXRhbmstbGFiZWwnKSE7XG4gIHByaXZhdGUgb3hUYW5rS2cgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3gtdGFuay1rZycpITtcbiAgcHJpdmF0ZSBveFNsaWRlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdveC1zbGlkZXInKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIG94TWludXNCaWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3gtbWludXMtYmlnJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgb3hNaW51cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdveC1taW51cycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIG94UGx1cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdveC1wbHVzJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgb3hQbHVzQmlnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ294LXBsdXMtYmlnJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBidG5MYXVuY2ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxhdW5jaCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZmxpZ2h0SHVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZsaWdodC1odWQnKSE7XG4gIHByaXZhdGUgZm0xTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZm0tMS1sYWJlbCcpITtcbiAgcHJpdmF0ZSBmbTFWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZm0tMS12YWwnKSE7XG4gIHByaXZhdGUgZm0yTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZm0tMi1sYWJlbCcpITtcbiAgcHJpdmF0ZSBmbTJWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZm0tMi12YWwnKSE7XG4gIHByaXZhdGUgZm0zTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZm0tMy1sYWJlbCcpITtcbiAgcHJpdmF0ZSBmbTNWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZm0tMy12YWwnKSE7XG4gIHByaXZhdGUgZm00TGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZm0tNC1sYWJlbCcpITtcbiAgcHJpdmF0ZSBmbUZ1ZWxGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZtLWZ1ZWwtZmlsbCcpITtcblxuICBwcml2YXRlIGNvdW50ZG93bkJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb3VudGRvd24tYmFubmVyJykhO1xuICBwcml2YXRlIGNvdW50ZG93bk51bSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb3VudGRvd24tbnVtJykhO1xuICBwcml2YXRlIGNvdW50ZG93blN1YiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb3VudGRvd24tc3ViJykhO1xuXG4gIHByaXZhdGUgYm91bmNlUGFuZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYm91bmNlLXBhbmVsJykhO1xuICBwcml2YXRlIGJvdW5jZURlc2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYm91bmNlLWRlc2MnKSE7XG4gIHByaXZhdGUgcmVzZXJ2ZUJhckZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzZXJ2ZS1iYXItZmlsbCcpITtcbiAgcHJpdmF0ZSBidG5SZXNlcnZlQnVybiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzZXJ2ZS1idXJuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBkb2NraW5nQ29udHJvbHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZG9ja2luZy1jb250cm9scycpITtcbiAgcHJpdmF0ZSBkb2NrUHJvbXB0VGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkb2NrLXByb21wdC10ZXh0JykhO1xuXG4gIHByaXZhdGUgcmVzdWx0T3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSByZXN1bHRDYXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC1jYXJkJykhO1xuICBwcml2YXRlIHJlc3VsdFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC10aXRsZScpITtcbiAgcHJpdmF0ZSByZXN1bHRHcmFkZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtZ3JhZGUnKSE7XG4gIHByaXZhdGUgcmVzdWx0U3VidGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LXN1YnRpdGxlJykhO1xuICBwcml2YXRlIHJlc3VsdEJyZWFrZG93biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtYnJlYWtkb3duJykhO1xuICBwcml2YXRlIGJ0blJldHJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXRyeS1taXNzaW9uJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTmV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC1taXNzaW9uJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBDb25zb2xlQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy51cGRhdGVEZXZpY2VBd2FyZVByb21wdHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRGV2aWNlQXdhcmVQcm9tcHRzKCk6IHZvaWQge1xuICAgIGNvbnN0IGlzQ29hcnNlID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICAgIGlmIChpc0NvYXJzZSkge1xuICAgICAgdGhpcy5idG5SZXNlcnZlQnVybi50ZXh0Q29udGVudCA9ICdIT0xEIFRPIEJVUk4gUkVTRVJWRSc7XG4gICAgICB0aGlzLmRvY2tQcm9tcHRUZXh0LmlubmVySFRNTCA9XG4gICAgICAgICdVc2UgPHN0cm9uZz5SQ1MgUGFkPC9zdHJvbmc+IHRvIGFsaWduIG5vc2Ugd2l0aCBzdGF0aW9uIGNvbGxhci4gTWF0Y2ggc3BlZWQgKCZsdDsgMzUgbS9zKSB0byBsb2NrIGNsYW1wcy4nO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICBjb25zdCB1bmxvY2sgPSAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblVzZXJHZXN0dXJlKCk7XG5cbiAgICB0aGlzLmJ0blN0YXJ0R2FtZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHVubG9jaygpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGFydE1pc3Npb24odGhpcy5zZWxlY3RlZE1pc3Npb25JZHgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NaXNzaW9ucy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHVubG9jaygpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25PcGVuTWlzc2lvblNlbGVjdCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Gb3JtdWxhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdW5sb2NrKCk7XG4gICAgICB0aGlzLmZvcm11bGFPcGVuID0gIXRoaXMuZm9ybXVsYU9wZW47XG4gICAgICB0aGlzLmZvcm11bGFEcmF3ZXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXRoaXMuZm9ybXVsYU9wZW4pO1xuICAgICAgdGhpcy5idG5Gb3JtdWxhLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRoaXMuZm9ybXVsYU9wZW4pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdW5sb2NrKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zZXRNdXRlTGFiZWwobXV0ZWQpO1xuICAgIH0pO1xuXG4gICAgLy8gU2xpZGVyc1xuICAgIHRoaXMuZnVlbFNsaWRlci5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHVubG9jaygpO1xuICAgICAgdGhpcy5mdWVsS2cgPSBOdW1iZXIodGhpcy5mdWVsU2xpZGVyLnZhbHVlKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uRnVlbENoYW5nZSh0aGlzLmZ1ZWxLZywgdGhpcy5veEtnKTtcbiAgICB9KTtcblxuICAgIHRoaXMub3hTbGlkZXIuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB1bmxvY2soKTtcbiAgICAgIHRoaXMub3hLZyA9IE51bWJlcih0aGlzLm94U2xpZGVyLnZhbHVlKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uRnVlbENoYW5nZSh0aGlzLmZ1ZWxLZywgdGhpcy5veEtnKTtcbiAgICB9KTtcblxuICAgIC8vIFN0ZXAgYnV0dG9uc1xuICAgIGNvbnN0IGFkanVzdEZ1ZWwgPSAoZGVsdGE6IG51bWJlcikgPT4ge1xuICAgICAgdW5sb2NrKCk7XG4gICAgICB0aGlzLmZ1ZWxLZyA9IE1hdGgubWF4KFxuICAgICAgICAwLFxuICAgICAgICBNYXRoLm1pbih0aGlzLmN1cnJlbnRNaXNzaW9uLm1heEZ1ZWxLZywgdGhpcy5mdWVsS2cgKyBkZWx0YSlcbiAgICAgICk7XG4gICAgICB0aGlzLmZ1ZWxTbGlkZXIudmFsdWUgPSBTdHJpbmcodGhpcy5mdWVsS2cpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25GdWVsQ2hhbmdlKHRoaXMuZnVlbEtnLCB0aGlzLm94S2cpO1xuICAgIH07XG5cbiAgICBjb25zdCBhZGp1c3RPeCA9IChkZWx0YTogbnVtYmVyKSA9PiB7XG4gICAgICB1bmxvY2soKTtcbiAgICAgIHRoaXMub3hLZyA9IE1hdGgubWF4KFxuICAgICAgICAwLFxuICAgICAgICBNYXRoLm1pbih0aGlzLmN1cnJlbnRNaXNzaW9uLm1heE94S2csIHRoaXMub3hLZyArIGRlbHRhKVxuICAgICAgKTtcbiAgICAgIHRoaXMub3hTbGlkZXIudmFsdWUgPSBTdHJpbmcodGhpcy5veEtnKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uRnVlbENoYW5nZSh0aGlzLmZ1ZWxLZywgdGhpcy5veEtnKTtcbiAgICB9O1xuXG4gICAgdGhpcy5mdWVsTWludXNCaWcuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PlxuICAgICAgYWRqdXN0RnVlbCgtdGhpcy5jdXJyZW50TWlzc2lvbi5mdWVsQmlnU3RlcClcbiAgICApO1xuICAgIHRoaXMuZnVlbE1pbnVzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT5cbiAgICAgIGFkanVzdEZ1ZWwoLXRoaXMuY3VycmVudE1pc3Npb24uZnVlbFN0ZXApXG4gICAgKTtcbiAgICB0aGlzLmZ1ZWxQbHVzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT5cbiAgICAgIGFkanVzdEZ1ZWwodGhpcy5jdXJyZW50TWlzc2lvbi5mdWVsU3RlcClcbiAgICApO1xuICAgIHRoaXMuZnVlbFBsdXNCaWcuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PlxuICAgICAgYWRqdXN0RnVlbCh0aGlzLmN1cnJlbnRNaXNzaW9uLmZ1ZWxCaWdTdGVwKVxuICAgICk7XG5cbiAgICB0aGlzLm94TWludXNCaWcuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PlxuICAgICAgYWRqdXN0T3goLXRoaXMuY3VycmVudE1pc3Npb24ub3hCaWdTdGVwKVxuICAgICk7XG4gICAgdGhpcy5veE1pbnVzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT5cbiAgICAgIGFkanVzdE94KC10aGlzLmN1cnJlbnRNaXNzaW9uLm94U3RlcClcbiAgICApO1xuICAgIHRoaXMub3hQbHVzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT5cbiAgICAgIGFkanVzdE94KHRoaXMuY3VycmVudE1pc3Npb24ub3hTdGVwKVxuICAgICk7XG4gICAgdGhpcy5veFBsdXNCaWcuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PlxuICAgICAgYWRqdXN0T3godGhpcy5jdXJyZW50TWlzc2lvbi5veEJpZ1N0ZXApXG4gICAgKTtcblxuICAgIHRoaXMuYnRuTGF1bmNoLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdW5sb2NrKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkxhdW5jaCgpO1xuICAgIH0pO1xuXG4gICAgLy8gUmVzZXJ2ZSBidXJuIGhvbGQgYnV0dG9uXG4gICAgY29uc3Qgc3RhcnRSZXNlcnZlID0gKGU6IEV2ZW50KSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB1bmxvY2soKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUmVzZXJ2ZUJ1cm5Ib2xkKHRydWUpO1xuICAgIH07XG4gICAgY29uc3QgZW5kUmVzZXJ2ZSA9ICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUmVzZXJ2ZUJ1cm5Ib2xkKGZhbHNlKTtcbiAgICB9O1xuICAgIHRoaXMuYnRuUmVzZXJ2ZUJ1cm4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBzdGFydFJlc2VydmUpO1xuICAgIHRoaXMuYnRuUmVzZXJ2ZUJ1cm4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgZW5kUmVzZXJ2ZSk7XG4gICAgdGhpcy5idG5SZXNlcnZlQnVybi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybGVhdmUnLCBlbmRSZXNlcnZlKTtcbiAgICB0aGlzLmJ0blJlc2VydmVCdXJuLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCBlbmRSZXNlcnZlKTtcblxuICAgIC8vIFJDUyBQYWQgYnV0dG9uc1xuICAgIGNvbnN0IHJjc0J1dHRvbnMgPSB0aGlzLmRvY2tpbmdDb250cm9scy5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnJjcy1idG4nKTtcbiAgICByY3NCdXR0b25zLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgY29uc3QgZGlyID0gYnRuLmRhdGFzZXQuZGlyIGFzICd1cCcgfCAnZG93bicgfCAnbGVmdCcgfCAncmlnaHQnIHwgJ2JyYWtlJztcbiAgICAgIGNvbnN0IGRvd24gPSAoZTogRXZlbnQpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB1bmxvY2soKTtcbiAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ3ByZXNzZWQnKTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25SY3NJbnB1dChkaXIsIHRydWUpO1xuICAgICAgfTtcbiAgICAgIGNvbnN0IHVwID0gKCkgPT4ge1xuICAgICAgICBidG4uY2xhc3NMaXN0LnJlbW92ZSgncHJlc3NlZCcpO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblJjc0lucHV0KGRpciwgZmFsc2UpO1xuICAgICAgfTtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIGRvd24pO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIHVwKTtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybGVhdmUnLCB1cCk7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIHVwKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmV0cnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB1bmxvY2soKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUmV0cnkoKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0bk5leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB1bmxvY2soKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uTmV4dE1pc3Npb24oKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlTGFiZWwobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdTRlg6IE9GRicgOiAnU0ZYOiBPTic7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyTWlzc2lvbkNoaXBzKFxuICAgIHNlbGVjdGVkSW5kZXg6IG51bWJlcixcbiAgICByZWNvcmRzOiBSZWNvcmQ8bnVtYmVyLCBNaXNzaW9uUmVjb3JkPlxuICApOiB2b2lkIHtcbiAgICB0aGlzLnNlbGVjdGVkTWlzc2lvbklkeCA9IHNlbGVjdGVkSW5kZXg7XG4gICAgdGhpcy50aXRsZU1pc3Npb25MaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIE1JU1NJT05TLmZvckVhY2goKG0sIGlkeCkgPT4ge1xuICAgICAgY29uc3QgcmVjID0gcmVjb3Jkc1ttLmlkXTtcbiAgICAgIGNvbnN0IGNoaXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGNoaXAudHlwZSA9ICdidXR0b24nO1xuICAgICAgY2hpcC5jbGFzc05hbWUgPSBgbWlzc2lvbi1jaGlwJHtpZHggPT09IHNlbGVjdGVkSW5kZXggPyAnIHNlbGVjdGVkJyA6ICcnfWA7XG4gICAgICBjaGlwLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cIm0tbnVtXCI+JHttLmNvZGVOYW1lfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibS1uYW1lXCI+JHttLnNob3J0VGl0bGV9PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtLWdyYWRlXCI+JHtyZWM/LmNvbXBsZXRlZCA/IGBCRVNUOiAke3JlYy5iZXN0R3JhZGV9YCA6IGAke20udGFyZ2V0QWx0aXR1ZGVLbX0gS01gfTwvZGl2PlxuICAgICAgYDtcbiAgICAgIGNoaXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVXNlckdlc3R1cmUoKTtcbiAgICAgICAgdGhpcy5zZWxlY3RlZE1pc3Npb25JZHggPSBpZHg7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2VsZWN0TWlzc2lvbihpZHgpO1xuICAgICAgICB0aGlzLnJlbmRlck1pc3Npb25DaGlwcyhpZHgsIHJlY29yZHMpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLnRpdGxlTWlzc2lvbkxpc3QuYXBwZW5kQ2hpbGQoY2hpcCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgY29uZmlndXJlTWlzc2lvbihtaXNzaW9uOiBNaXNzaW9uQ29uZmlnLCBmdWVsS2c6IG51bWJlciwgb3hLZzogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5jdXJyZW50TWlzc2lvbiA9IG1pc3Npb247XG4gICAgdGhpcy5mdWVsS2cgPSBmdWVsS2c7XG4gICAgdGhpcy5veEtnID0gb3hLZztcbiAgICB0aGlzLndhc0JhbGFuY2VkID0gZmFsc2U7XG5cbiAgICB0aGlzLmh1ZE1pc3Npb25MYWJlbC50ZXh0Q29udGVudCA9IGAke21pc3Npb24uY29kZU5hbWV9OiAke21pc3Npb24udGl0bGV9YDtcbiAgICB0aGlzLmVxVGFyZ2V0T3JiaXQudGV4dENvbnRlbnQgPSBgVEFSR0VUIE9SQklUOiAke21pc3Npb24udGFyZ2V0QWx0aXR1ZGVLbX0gS01gO1xuICAgIHRoaXMuZXFGb3JtdWxhLnRleHRDb250ZW50ID0gbWlzc2lvbi5lcXVhdGlvbkRpc3BsYXk7XG4gICAgdGhpcy5lcU1vbGFyTWFzc2VzLmlubmVySFRNTCA9IGBNb2xhciBNYXNzOiA8c3Ryb25nPiR7bWlzc2lvbi5mdWVsRm9ybXVsYX0gPSAke21pc3Npb24uZnVlbE1vbGFyTWFzc30gZy9tb2w8L3N0cm9uZz4gXHUwMEI3IDxzdHJvbmcgY2xhc3M9XCJhbWJlci12YWxcIj4ke21pc3Npb24ub3hGb3JtdWxhfSA9ICR7bWlzc2lvbi5veE1vbGFyTWFzc30gZy9tb2w8L3N0cm9uZz5gO1xuICAgIHRoaXMuZXFSZXFCdXJuLnRleHRDb250ZW50ID0gYCR7bWlzc2lvbi50YXJnZXRCdXJuS2cudG9Mb2NhbGVTdHJpbmcoKX0ga2dgO1xuXG4gICAgLy8gQnVpbGQgRm9ybXVsYSBSZWZlcmVuY2Ugc3RlcHNcbiAgICBjb25zdCBmdWVsTWFzc1BhcnQgPSBtaXNzaW9uLmZ1ZWxDb2VmZiAqIG1pc3Npb24uZnVlbE1vbGFyTWFzcztcbiAgICBjb25zdCBveE1hc3NQYXJ0ID0gbWlzc2lvbi5veENvZWZmICogbWlzc2lvbi5veE1vbGFyTWFzcztcbiAgICBjb25zdCByYXRpb1N0ciA9IChveE1hc3NQYXJ0IC8gZnVlbE1hc3NQYXJ0KS50b0ZpeGVkKFxuICAgICAgTnVtYmVyLmlzSW50ZWdlcihveE1hc3NQYXJ0IC8gZnVlbE1hc3NQYXJ0KSA/IDAgOiAzXG4gICAgKTtcbiAgICB0aGlzLmZvcm11bGFTdGVwcy5pbm5lckhUTUwgPSBgXG4gICAgICA8bGk+PHN0cm9uZz5Nb2xlIFJhdGlvOjwvc3Ryb25nPiAke21pc3Npb24uZnVlbENvZWZmfSBtb2wgJHttaXNzaW9uLmZ1ZWxGb3JtdWxhfSA6ICR7bWlzc2lvbi5veENvZWZmfSBtb2wgJHttaXNzaW9uLm94Rm9ybXVsYX08L2xpPlxuICAgICAgPGxpPjxzdHJvbmc+TWFzcyBSYXRpbzo8L3N0cm9uZz4gKCR7bWlzc2lvbi5mdWVsQ29lZmZ9IFx1MDBENyAke21pc3Npb24uZnVlbE1vbGFyTWFzc30gZykgOiAoJHttaXNzaW9uLm94Q29lZmZ9IFx1MDBENyAke21pc3Npb24ub3hNb2xhck1hc3N9IGcpID0gPHN0cm9uZz4ke2Z1ZWxNYXNzUGFydH0gOiAke294TWFzc1BhcnR9PC9zdHJvbmc+ICgxIDogJHtyYXRpb1N0cn0pPC9saT5cbiAgICAgIDxsaT48c3Ryb25nPlNwbGl0IFRvdGFsIEJ1cm46PC9zdHJvbmc+IERpdmlkZSAke21pc3Npb24udGFyZ2V0QnVybktnfSBrZyBpbnRvICgke2Z1ZWxNYXNzUGFydH0gKyAke294TWFzc1BhcnR9ID0gJHtmdWVsTWFzc1BhcnQgKyBveE1hc3NQYXJ0fSkgZXF1YWwgbWFzcyBwYXJ0cy48L2xpPlxuICAgICAgPGxpPjxzdHJvbmc+WmVybyBEZWFkLVdlaWdodDo8L3N0cm9uZz4gQW55IGxlZnRvdmVyIHVuYnVybmVkIHJlYWN0YW50IGFkZHMgZGVhZCBtYXNzIGFuZCBsb3dlcnMgYXBvYXBzaXMhPC9saT5cbiAgICBgO1xuXG4gICAgdGhpcy5mdWVsVGFua0xhYmVsLnRleHRDb250ZW50ID0gYCR7bWlzc2lvbi5mdWVsTmFtZX0gKCR7bWlzc2lvbi5mdWVsRm9ybXVsYX0pYDtcbiAgICB0aGlzLm94VGFua0xhYmVsLnRleHRDb250ZW50ID0gYCR7bWlzc2lvbi5veE5hbWV9ICgke21pc3Npb24ub3hGb3JtdWxhfSlgO1xuXG4gICAgdGhpcy5mdWVsU2xpZGVyLm1heCA9IFN0cmluZyhtaXNzaW9uLm1heEZ1ZWxLZyk7XG4gICAgdGhpcy5mdWVsU2xpZGVyLnN0ZXAgPSBTdHJpbmcobWlzc2lvbi5mdWVsU3RlcCk7XG4gICAgdGhpcy5mdWVsU2xpZGVyLnZhbHVlID0gU3RyaW5nKGZ1ZWxLZyk7XG5cbiAgICB0aGlzLm94U2xpZGVyLm1heCA9IFN0cmluZyhtaXNzaW9uLm1heE94S2cpO1xuICAgIHRoaXMub3hTbGlkZXIuc3RlcCA9IFN0cmluZyhtaXNzaW9uLm94U3RlcCk7XG4gICAgdGhpcy5veFNsaWRlci52YWx1ZSA9IFN0cmluZyhveEtnKTtcblxuICAgIHRoaXMuZnVlbE1pbnVzQmlnLnRleHRDb250ZW50ID0gYC0ke21pc3Npb24uZnVlbEJpZ1N0ZXB9YDtcbiAgICB0aGlzLmZ1ZWxNaW51cy50ZXh0Q29udGVudCA9IGAtJHttaXNzaW9uLmZ1ZWxTdGVwfWA7XG4gICAgdGhpcy5mdWVsUGx1cy50ZXh0Q29udGVudCA9IGArJHttaXNzaW9uLmZ1ZWxTdGVwfWA7XG4gICAgdGhpcy5mdWVsUGx1c0JpZy50ZXh0Q29udGVudCA9IGArJHttaXNzaW9uLmZ1ZWxCaWdTdGVwfWA7XG5cbiAgICB0aGlzLm94TWludXNCaWcudGV4dENvbnRlbnQgPSBgLSR7bWlzc2lvbi5veEJpZ1N0ZXB9YDtcbiAgICB0aGlzLm94TWludXMudGV4dENvbnRlbnQgPSBgLSR7bWlzc2lvbi5veFN0ZXB9YDtcbiAgICB0aGlzLm94UGx1cy50ZXh0Q29udGVudCA9IGArJHttaXNzaW9uLm94U3RlcH1gO1xuICAgIHRoaXMub3hQbHVzQmlnLnRleHRDb250ZW50ID0gYCske21pc3Npb24ub3hCaWdTdGVwfWA7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlU3RvaWNoaW9tZXRyeURpc3BsYXkoXG4gICAgZXZhbERhdGE6IFN0b2ljaGlvbWV0cnlFdmFsLFxuICAgIG9uQmFsYW5jZWRKdXN0TG9ja2VkPzogKCkgPT4gdm9pZFxuICApOiB2b2lkIHtcbiAgICB0aGlzLmZ1ZWxLZyA9IGV2YWxEYXRhLmZ1ZWxLZztcbiAgICB0aGlzLm94S2cgPSBldmFsRGF0YS5veEtnO1xuICAgIHRoaXMuZnVlbFNsaWRlci52YWx1ZSA9IFN0cmluZyhldmFsRGF0YS5mdWVsS2cpO1xuICAgIHRoaXMub3hTbGlkZXIudmFsdWUgPSBTdHJpbmcoZXZhbERhdGEub3hLZyk7XG5cbiAgICB0aGlzLmZ1ZWxUYW5rS2cudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKGV2YWxEYXRhLmZ1ZWxLZyl9IGtnYDtcbiAgICB0aGlzLm94VGFua0tnLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChldmFsRGF0YS5veEtnKX0ga2dgO1xuXG4gICAgLy8gVXBkYXRlIFNWRyBkdWFsLWNvbG9yIHJhdGlvIHJpbmdzXG4gICAgY29uc3Qgb3V0ZXJDaXJjID0gMzE0LjE2O1xuICAgIGNvbnN0IGlubmVyQ2lyYyA9IDIzOC43NjtcbiAgICBjb25zdCBmdWVsRnJhYyA9IE1hdGgubWluKDEsIGV2YWxEYXRhLmZ1ZWxLZyAvIHRoaXMuY3VycmVudE1pc3Npb24ubWF4RnVlbEtnKTtcbiAgICBjb25zdCBveEZyYWMgPSBNYXRoLm1pbigxLCBldmFsRGF0YS5veEtnIC8gdGhpcy5jdXJyZW50TWlzc2lvbi5tYXhPeEtnKTtcblxuICAgIHRoaXMucmluZ0Z1ZWwuc3R5bGUuc3Ryb2tlRGFzaG9mZnNldCA9IFN0cmluZyhvdXRlckNpcmMgKiAoMSAtIE1hdGgubWF4KDAuMDMsIGZ1ZWxGcmFjKSkpO1xuICAgIHRoaXMucmluZ094LnN0eWxlLnN0cm9rZURhc2hvZmZzZXQgPSBTdHJpbmcoaW5uZXJDaXJjICogKDEgLSBNYXRoLm1heCgwLjAzLCBveEZyYWMpKSk7XG5cbiAgICBpZiAoZXZhbERhdGEuaXNCYWxhbmNlZCkge1xuICAgICAgdGhpcy5yaW5nRnVlbC5zZXRBdHRyaWJ1dGUoJ3N0cm9rZScsICcjNDRmZjg4Jyk7XG4gICAgICB0aGlzLnJpbmdPeC5zZXRBdHRyaWJ1dGUoJ3N0cm9rZScsICcjNDRmZjg4Jyk7XG4gICAgICB0aGlzLnJpbmdTdGF0dXMudGV4dENvbnRlbnQgPSAnTE9DS0VEJztcbiAgICAgIHRoaXMucmluZ1N0YXR1cy5jbGFzc0xpc3QuYWRkKCdiYWxhbmNlZCcpO1xuICAgICAgaWYgKCF0aGlzLndhc0JhbGFuY2VkKSB7XG4gICAgICAgIHRoaXMud2FzQmFsYW5jZWQgPSB0cnVlO1xuICAgICAgICBvbkJhbGFuY2VkSnVzdExvY2tlZD8uKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMud2FzQmFsYW5jZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMucmluZ0Z1ZWwuc2V0QXR0cmlidXRlKCdzdHJva2UnLCAnIzM4ZThmZicpO1xuICAgICAgdGhpcy5yaW5nT3guc2V0QXR0cmlidXRlKCdzdHJva2UnLCAnI2ZmYWEyYicpO1xuICAgICAgdGhpcy5yaW5nU3RhdHVzLnRleHRDb250ZW50ID1cbiAgICAgICAgZXZhbERhdGEuZnVlbEtnID09PSAwICYmIGV2YWxEYXRhLm94S2cgPT09IDAgPyAnRU1QVFknIDogJ09GRiBSQVRJTyc7XG4gICAgICB0aGlzLnJpbmdTdGF0dXMuY2xhc3NMaXN0LnJlbW92ZSgnYmFsYW5jZWQnKTtcbiAgICB9XG5cbiAgICBpZiAoZXZhbERhdGEuZnVlbEtnID4gMCAmJiBldmFsRGF0YS5veEtnID4gMCkge1xuICAgICAgdGhpcy5yaW5nUmF0aW9OdW0udGV4dENvbnRlbnQgPSBgMSA6ICR7ZXZhbERhdGEuYWN0dWFsT3hQZXJGdWVsLnRvRml4ZWQoMil9YDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yaW5nUmF0aW9OdW0udGV4dENvbnRlbnQgPSBgVEFSR0VUIDE6JHtldmFsRGF0YS5pZGVhbE94UGVyRnVlbC50b0ZpeGVkKFxuICAgICAgICBOdW1iZXIuaXNJbnRlZ2VyKGV2YWxEYXRhLmlkZWFsT3hQZXJGdWVsKSA/IDAgOiAyXG4gICAgICApfWA7XG4gICAgfVxuXG4gICAgdGhpcy5zdGF0QnVybmVkLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChldmFsRGF0YS50b3RhbEJ1cm5lZEtnKX0gLyAke3RoaXMuY3VycmVudE1pc3Npb24udGFyZ2V0QnVybktnfSBrZ2A7XG4gICAgdGhpcy5zdGF0QnVybmVkLmNsYXNzTmFtZSA9XG4gICAgICBldmFsRGF0YS50b3RhbEJ1cm5lZEtnID49IHRoaXMuY3VycmVudE1pc3Npb24udGFyZ2V0QnVybktnICogMC45NlxuICAgICAgICA/ICdzdGF0LXZhbCBnb29kJ1xuICAgICAgICA6ICdzdGF0LXZhbCB3YXJuJztcblxuICAgIHRoaXMuc3RhdEV4Y2Vzcy50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoZXZhbERhdGEuZXhjZXNzVG90YWxLZyl9IGtnYDtcbiAgICB0aGlzLnN0YXRFeGNlc3MuY2xhc3NOYW1lID1cbiAgICAgIGV2YWxEYXRhLmV4Y2Vzc1RvdGFsS2cgPD0gMTVcbiAgICAgICAgPyAnc3RhdC12YWwgZ29vZCdcbiAgICAgICAgOiBldmFsRGF0YS5leGNlc3NUb3RhbEtnIDw9IDE2MFxuICAgICAgICA/ICdzdGF0LXZhbCB3YXJuJ1xuICAgICAgICA6ICdzdGF0LXZhbCBiYWQnO1xuXG4gICAgaWYgKGV2YWxEYXRhLmxpbWl0aW5nUmVhY3RhbnQgPT09ICdiYWxhbmNlZCcpIHtcbiAgICAgIHRoaXMuc3RhdExpbWl0aW5nLnRleHRDb250ZW50ID0gJ0JBTEFOQ0VEJztcbiAgICAgIHRoaXMuc3RhdExpbWl0aW5nLmNsYXNzTmFtZSA9ICdzdGF0LXZhbCBnb29kJztcbiAgICB9IGVsc2UgaWYgKGV2YWxEYXRhLmxpbWl0aW5nUmVhY3RhbnQgPT09ICdmdWVsJykge1xuICAgICAgdGhpcy5zdGF0TGltaXRpbmcudGV4dENvbnRlbnQgPSBgJHt0aGlzLmN1cnJlbnRNaXNzaW9uLmZ1ZWxGb3JtdWxhfSBMSU1JVFNgO1xuICAgICAgdGhpcy5zdGF0TGltaXRpbmcuY2xhc3NOYW1lID0gJ3N0YXQtdmFsIHdhcm4nO1xuICAgIH0gZWxzZSBpZiAoZXZhbERhdGEubGltaXRpbmdSZWFjdGFudCA9PT0gJ294aWRpemVyJykge1xuICAgICAgdGhpcy5zdGF0TGltaXRpbmcudGV4dENvbnRlbnQgPSBgJHt0aGlzLmN1cnJlbnRNaXNzaW9uLm94Rm9ybXVsYX0gTElNSVRTYDtcbiAgICAgIHRoaXMuc3RhdExpbWl0aW5nLmNsYXNzTmFtZSA9ICdzdGF0LXZhbCB3YXJuJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdGF0TGltaXRpbmcudGV4dENvbnRlbnQgPSAnTk9ORSc7XG4gICAgICB0aGlzLnN0YXRMaW1pdGluZy5jbGFzc05hbWUgPSAnc3RhdC12YWwnO1xuICAgIH1cblxuICAgIHRoaXMuc3RhdEFwb2Fwc2lzLnRleHRDb250ZW50ID0gYCR7ZXZhbERhdGEucHJlZGljdGVkQXBvYXBzaXNLbX0gLyAke3RoaXMuY3VycmVudE1pc3Npb24udGFyZ2V0QWx0aXR1ZGVLbX0ga21gO1xuICAgIHRoaXMuc3RhdEFwb2Fwc2lzLmNsYXNzTmFtZSA9XG4gICAgICBldmFsRGF0YS5wcmVkaWN0ZWRBcG9hcHNpc0ttID49IHRoaXMuY3VycmVudE1pc3Npb24udGFyZ2V0QWx0aXR1ZGVLbVxuICAgICAgICA/ICdzdGF0LXZhbCBnb29kJ1xuICAgICAgICA6IGV2YWxEYXRhLnByZWRpY3RlZEFwb2Fwc2lzS20gPj0gdGhpcy5jdXJyZW50TWlzc2lvbi50YXJnZXRBbHRpdHVkZUttICogMC42NVxuICAgICAgICA/ICdzdGF0LXZhbCB3YXJuJ1xuICAgICAgICA6ICdzdGF0LXZhbCBiYWQnO1xuXG4gICAgY29uc3QgcmVhZHkgPVxuICAgICAgZXZhbERhdGEuaXNCYWxhbmNlZCAmJlxuICAgICAgZXZhbERhdGEucHJlZGljdGVkQXBvYXBzaXNLbSA+PSB0aGlzLmN1cnJlbnRNaXNzaW9uLnRhcmdldEFsdGl0dWRlS207XG4gICAgdGhpcy5idG5MYXVuY2guY2xhc3NMaXN0LnRvZ2dsZSgncmVhZHknLCByZWFkeSk7XG4gICAgdGhpcy5idG5MYXVuY2gudGV4dENvbnRlbnQgPSByZWFkeVxuICAgICAgPyAnSUdOSVRJT04gLyBMQVVOQ0ggKE9QVElNQUwpJ1xuICAgICAgOiAnSUdOSVRJT04gLyBMQVVOQ0gnO1xuICB9XG5cbiAgcHVibGljIHNldFBoYXNlKHBoYXNlOiBHYW1lUGhhc2UpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBwaGFzZSAhPT0gJ3RpdGxlJyk7XG4gICAgdGhpcy50b3BCYXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgcGhhc2UgPT09ICd0aXRsZScpO1xuICAgIHRoaXMuZnVlbGluZ0xheW91dC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBwaGFzZSAhPT0gJ2Z1ZWxpbmcnKTtcbiAgICB0aGlzLmJ0bkZvcm11bGEuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgcGhhc2UgIT09ICdmdWVsaW5nJyk7XG4gICAgdGhpcy5mbGlnaHRIdWQuY2xhc3NMaXN0LnRvZ2dsZShcbiAgICAgICdoaWRkZW4nLFxuICAgICAgIShwaGFzZSA9PT0gJ2NvdW50ZG93bicgfHwgcGhhc2UgPT09ICdhc2NlbnQnIHx8IHBoYXNlID09PSAnYm91bmNlJyB8fCBwaGFzZSA9PT0gJ2RvY2tpbmcnKVxuICAgICk7XG4gICAgdGhpcy5jb3VudGRvd25CYW5uZXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgcGhhc2UgIT09ICdjb3VudGRvd24nKTtcbiAgICB0aGlzLmJvdW5jZVBhbmVsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHBoYXNlICE9PSAnYm91bmNlJyk7XG4gICAgdGhpcy5kb2NraW5nQ29udHJvbHMuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgcGhhc2UgIT09ICdkb2NraW5nJyk7XG4gICAgdGhpcy5yZXN1bHRPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHBoYXNlICE9PSAncmVzdWx0Jyk7XG5cbiAgICBpZiAocGhhc2UgPT09ICdkb2NraW5nJykge1xuICAgICAgdGhpcy5mbTFMYWJlbC50ZXh0Q29udGVudCA9ICdESVNUQU5DRSc7XG4gICAgICB0aGlzLmZtMkxhYmVsLnRleHRDb250ZW50ID0gJ1JFTCBTUEVFRCc7XG4gICAgICB0aGlzLmZtM0xhYmVsLnRleHRDb250ZW50ID0gJ1ktQUxJR04nO1xuICAgICAgdGhpcy5mbTRMYWJlbC50ZXh0Q29udGVudCA9ICdSQ1MgRlVFTCc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZm0xTGFiZWwudGV4dENvbnRlbnQgPSAnQUxUSVRVREUnO1xuICAgICAgdGhpcy5mbTJMYWJlbC50ZXh0Q29udGVudCA9ICdWRUxPQ0lUWSc7XG4gICAgICB0aGlzLmZtM0xhYmVsLnRleHRDb250ZW50ID0gJ0FQT0FQU0lTJztcbiAgICAgIHRoaXMuZm00TGFiZWwudGV4dENvbnRlbnQgPSAnUFJPUEVMTEFOVCc7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZUNvdW50ZG93bihsYWJlbDogc3RyaW5nLCBzdWJ0aXRsZTogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5jb3VudGRvd25OdW0udGV4dENvbnRlbnQgPSBsYWJlbDtcbiAgICB0aGlzLmNvdW50ZG93blN1Yi50ZXh0Q29udGVudCA9IHN1YnRpdGxlO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZUFzY2VudEh1ZChcbiAgICBhbHRpdHVkZUttOiBudW1iZXIsXG4gICAgdmVsb2NpdHlNczogbnVtYmVyLFxuICAgIGFwb2Fwc2lzS206IG51bWJlcixcbiAgICB0YXJnZXRLbTogbnVtYmVyLFxuICAgIHByb3BlbGxhbnRQY3Q6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICB0aGlzLmZtMVZhbC50ZXh0Q29udGVudCA9IGAke2FsdGl0dWRlS20udG9GaXhlZCgxKX0ga21gO1xuICAgIHRoaXMuZm0yVmFsLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZCh2ZWxvY2l0eU1zKX0gbS9zYDtcbiAgICB0aGlzLmZtM1ZhbC50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoYXBvYXBzaXNLbSl9IC8gJHt0YXJnZXRLbX0ga21gO1xuICAgIHRoaXMuZm0zVmFsLnN0eWxlLmNvbG9yID0gYXBvYXBzaXNLbSA+PSB0YXJnZXRLbSA/ICcjNDRmZjg4JyA6ICcjZmZhYTJiJztcbiAgICB0aGlzLmZtRnVlbEZpbGwuc3R5bGUud2lkdGggPSBgJHtNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIHByb3BlbGxhbnRQY3QgKiAxMDApKX0lYDtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVCb3VuY2VIdWQocmVzZXJ2ZVBjdDogbnVtYmVyLCBhcG9hcHNpc0ttOiBudW1iZXIsIHRhcmdldEttOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnJlc2VydmVCYXJGaWxsLnN0eWxlLndpZHRoID0gYCR7TWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCByZXNlcnZlUGN0ICogMTAwKSl9JWA7XG4gICAgY29uc3QgZ2FwID0gTWF0aC5tYXgoMCwgTWF0aC5yb3VuZCh0YXJnZXRLbSAtIGFwb2Fwc2lzS20pKTtcbiAgICB0aGlzLmJvdW5jZURlc2MudGV4dENvbnRlbnQgPVxuICAgICAgZ2FwID4gMFxuICAgICAgICA/IGBTaG9ydCBieSAke2dhcH0ga20hIEhvbGQgU1BBQ0Ugb3IgYnV0dG9uIHRvIGJ1cm4gcmVzZXJ2ZSBib29zdGVycyFgXG4gICAgICAgIDogJ1RhcmdldCBvcmJpdCBhY2hpZXZlZCEgU3RhYmlsaXppbmcgdHJhamVjdG9yeS4uLic7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlRG9ja2luZ0h1ZChcbiAgICBkaXN0YW5jZU06IG51bWJlcixcbiAgICBzcGVlZE1zOiBudW1iZXIsXG4gICAgYWxpZ25NOiBudW1iZXIsXG4gICAgcmNzUGN0OiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5mbTFWYWwudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKGRpc3RhbmNlTSl9IG1gO1xuICAgIHRoaXMuZm0yVmFsLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChzcGVlZE1zKX0gbS9zYDtcbiAgICB0aGlzLmZtMlZhbC5zdHlsZS5jb2xvciA9IHNwZWVkTXMgPD0gMzUgPyAnIzQ0ZmY4OCcgOiAnI2ZmYWEyYic7XG4gICAgdGhpcy5mbTNWYWwudGV4dENvbnRlbnQgPSBgJHthbGlnbk0gPj0gMCA/ICcrJyA6ICcnfSR7TWF0aC5yb3VuZChhbGlnbk0pfSBtYDtcbiAgICB0aGlzLmZtM1ZhbC5zdHlsZS5jb2xvciA9IE1hdGguYWJzKGFsaWduTSkgPD0gMTQgPyAnIzQ0ZmY4OCcgOiAnIzM4ZThmZic7XG4gICAgdGhpcy5mbUZ1ZWxGaWxsLnN0eWxlLndpZHRoID0gYCR7TWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCByY3NQY3QgKiAxMDApKX0lYDtcbiAgfVxuXG4gIHB1YmxpYyBzaG93UmVzdWx0KHN1bW1hcnk6IFJlc3VsdFN1bW1hcnkpOiB2b2lkIHtcbiAgICB0aGlzLnJlc3VsdENhcmQuY2xhc3NMaXN0LnRvZ2dsZSgnYWJvcnQnLCAhc3VtbWFyeS5zdWNjZXNzKTtcbiAgICB0aGlzLnJlc3VsdFRpdGxlLnRleHRDb250ZW50ID0gc3VtbWFyeS50aXRsZTtcbiAgICB0aGlzLnJlc3VsdEdyYWRlLnRleHRDb250ZW50ID0gc3VtbWFyeS5zdWNjZXNzID8gc3VtbWFyeS5ncmFkZSA6ICdBQk9SVCc7XG4gICAgdGhpcy5yZXN1bHRTdWJ0aXRsZS50ZXh0Q29udGVudCA9IHN1bW1hcnkuc3VidGl0bGU7XG5cbiAgICBjb25zdCBlID0gc3VtbWFyeS5ldmFsRGF0YTtcbiAgICBjb25zdCByb3dzOiBbc3RyaW5nLCBzdHJpbmddW10gPSBbXG4gICAgICBbJ0VmZmVjdGl2ZSBCdXJuZWQgUHJvcGVsbGFudCcsIGAke01hdGgucm91bmQoZS50b3RhbEJ1cm5lZEtnKX0gLyAke3RoaXMuY3VycmVudE1pc3Npb24udGFyZ2V0QnVybktnfSBrZ2BdLFxuICAgICAgWydFeGNlc3MgVW5idXJuZWQgRGVhZC1XZWlnaHQnLCBgJHtNYXRoLnJvdW5kKGUuZXhjZXNzVG90YWxLZyl9IGtnYF0sXG4gICAgICBbJ1N0b2ljaGlvbWV0cmljIFJhdGlvIEVycm9yJywgYCR7ZS5yYXRpb0Vycm9yUGN0LnRvRml4ZWQoMSl9JWBdLFxuICAgICAgWydSZXNlcnZlIEJvdW5jZSBCdXJuJywgc3VtbWFyeS51c2VkUmVzZXJ2ZUJ1cm4gPyAnWUVTICgtMTAgcHRzKScgOiAnTk9UIE5FRURFRCddLFxuICAgIF07XG4gICAgaWYgKHN1bW1hcnkuc3VjY2Vzcykge1xuICAgICAgcm93cy5wdXNoKFsnRG9ja2luZyBDb250YWN0IFNwZWVkJywgYCR7TWF0aC5yb3VuZChzdW1tYXJ5LmRvY2tTcGVlZE1zKX0gbS9zYF0pO1xuICAgICAgcm93cy5wdXNoKFsnTWlzc2lvbiBFZmZpY2llbmN5IFNjb3JlJywgYCR7c3VtbWFyeS50b3RhbFNjb3JlfSAvIDEwMGBdKTtcbiAgICB9IGVsc2Uge1xuICAgICAgcm93cy5wdXNoKFtcbiAgICAgICAgJ1ByZWRpY3RlZCB2cyBUYXJnZXQgT3JiaXQnLFxuICAgICAgICBgJHtlLnByZWRpY3RlZEFwb2Fwc2lzS219IC8gJHt0aGlzLmN1cnJlbnRNaXNzaW9uLnRhcmdldEFsdGl0dWRlS219IGttYCxcbiAgICAgIF0pO1xuICAgIH1cblxuICAgIHRoaXMucmVzdWx0QnJlYWtkb3duLmlubmVySFRNTCA9IHJvd3NcbiAgICAgIC5tYXAoXG4gICAgICAgIChbaywgdl0pID0+XG4gICAgICAgICAgYDxkaXYgY2xhc3M9XCJyYi1yb3dcIj48c3BhbiBjbGFzcz1cInJiLWtcIj4ke2t9PC9zcGFuPjxzcGFuIGNsYXNzPVwicmItdlwiPiR7dn08L3NwYW4+PC9kaXY+YFxuICAgICAgKVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgdGhpcy5idG5OZXh0LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzdW1tYXJ5LnN1Y2Nlc3MgfHwgIXN1bW1hcnkuaGFzTmV4dE1pc3Npb24pO1xuICAgIHRoaXMuYnRuUmV0cnkudGV4dENvbnRlbnQgPSBzdW1tYXJ5LnN1Y2Nlc3MgPyAnUkVQTEFZIE1JU1NJT04nIDogJ1JFVFVSTiBUTyBDT05TT0xFJztcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUNBWixNQUFNLGVBQU4sTUFBbUI7QUFBQSxJQUNoQixNQUEyQjtBQUFBLElBQzNCLE1BQStCO0FBQUEsSUFDL0IsUUFBUTtBQUFBLElBQ1IsV0FBVztBQUFBO0FBQUEsSUFHWCxhQUEyQztBQUFBLElBQzNDLFdBQTRCO0FBQUEsSUFDNUIsYUFBc0M7QUFBQSxJQUN0QyxhQUFvQztBQUFBLElBQ3BDLGNBQStCO0FBQUE7QUFBQSxJQUcvQixZQUEwQztBQUFBLElBQzFDLFVBQTJCO0FBQUEsSUFDM0IsWUFBWTtBQUFBLElBRVosY0FBa0M7QUFBQSxJQUUxQyxZQUFZLGVBQWUsT0FBTztBQUNoQyxXQUFLLFFBQVE7QUFBQSxJQUNmO0FBQUEsSUFFTyxVQUFtQjtBQUN4QixhQUFPLEtBQUs7QUFBQSxJQUNkO0FBQUEsSUFFTyxTQUFTLE9BQXNCO0FBQ3BDLFdBQUssUUFBUTtBQUNiLFVBQUksS0FBSyxLQUFLO0FBQ1osYUFBSyxJQUFJLFFBQVE7QUFBQSxNQUNuQjtBQUNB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
