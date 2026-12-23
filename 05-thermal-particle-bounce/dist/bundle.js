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

  // ../tmp/pf-build-phaser-shim-Uvlz45/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-Uvlz45/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/GameScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var SFX_FILES = {
    collide: "assets/audio/sfx_collide.wav",
    freeze_lock: "assets/audio/sfx_freeze_lock.wav",
    gate_hit: "assets/audio/sfx_gate_hit.wav",
    gate_break: "assets/audio/sfx_gate_break.wav",
    vent_warn: "assets/audio/sfx_vent_warn.wav",
    vent_burst: "assets/audio/sfx_vent_burst.wav",
    switch_lock: "assets/audio/sfx_switch_lock.wav",
    rainbow_exit: "assets/audio/sfx_rainbow_exit.wav",
    ui_click: "assets/audio/sfx_ui_click.wav"
  };
  var AudioEngine = class {
    ctx = null;
    masterGain = null;
    bgmAudio = null;
    buffers = /* @__PURE__ */ new Map();
    loadingStarted = false;
    unlocked = false;
    muted = false;
    lastPlayed = /* @__PURE__ */ new Map();
    // Continuous subtle thermal hum oscillator
    humOsc = null;
    humGain = null;
    isMuted() {
      return this.muted;
    }
    setMuted(muted) {
      this.muted = muted;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.85, this.ctx.currentTime, 0.03);
      }
      if (this.bgmAudio) {
        this.bgmAudio.muted = muted;
      }
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 0.85;
        this.masterGain.connect(this.ctx.destination);
        this.humOsc = this.ctx.createOscillator();
        this.humOsc.type = "sine";
        this.humOsc.frequency.value = 110;
        this.humGain = this.ctx.createGain();
        this.humGain.gain.value = 0;
        this.humOsc.connect(this.humGain);
        this.humGain.connect(this.masterGain);
        this.humOsc.start();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {
        });
      }
      if (!this.loadingStarted) {
        this.loadingStarted = true;
        void this.loadAllSfx();
      }
      if (!this.unlocked) {
        this.unlocked = true;
        this.startBgm();
      }
    }
    startBgm() {
      if (this.bgmAudio) {
        this.bgmAudio.play().catch(() => {
        });
        return;
      }
      try {
        const audio = new Audio("assets/audio/bgm_lab.mp3");
        audio.loop = true;
        audio.volume = 0.34;
        audio.muted = this.muted;
        this.bgmAudio = audio;
        audio.play().catch(() => {
        });
      } catch {
      }
    }
    async loadAllSfx() {
      if (!this.ctx) return;
      const entries = Object.entries(SFX_FILES);
      await Promise.all(
        entries.map(async ([key, url]) => {
          try {
            const res = await fetch(url);
            if (!res.ok) return;
            const arr = await res.arrayBuffer();
            if (!this.ctx) return;
            const decoded = await this.ctx.decodeAudioData(arr);
            this.buffers.set(key, decoded);
          } catch {
          }
        })
      );
    }
    updateThermalHum(temperature, active) {
      if (!this.ctx || !this.humOsc || !this.humGain) return;
      const now = this.ctx.currentTime;
      const targetFreq = 72 + temperature / 100 * 145;
      const targetGain = active && !this.muted ? 0.028 + temperature / 100 * 0.022 : 0;
      this.humOsc.frequency.setTargetAtTime(targetFreq, now, 0.08);
      this.humGain.gain.setTargetAtTime(targetGain, now, 0.12);
    }
    play(key, volume = 0.6, playbackRate = 1, minIntervalMs = 45) {
      if (this.muted || !this.ctx || !this.masterGain) return;
      const nowMs = performance.now();
      const prev = this.lastPlayed.get(key) ?? 0;
      if (nowMs - prev < minIntervalMs) return;
      this.lastPlayed.set(key, nowMs);
      const buf = this.buffers.get(key);
      if (!buf) return;
      try {
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.playbackRate.value = playbackRate;
        const g = this.ctx.createGain();
        g.gain.value = volume;
        src.connect(g);
        g.connect(this.masterGain);
        src.start();
      } catch {
      }
    }
  };

  // src/chambers.ts
  var WORLD_W = 1200;
  var WORLD_H = 680;
  var CHAMBER_BOUNDS = {
    left: 114,
    right: 1086,
    top: 90,
    bottom: 586
  };
  var CHAMBERS = [
    {
      index: 0,
      name: "CHAMBER 01: KINETIC BARRIER",
      subtitle: "THERMAL EXPANSION & PRESSURE",
      hint: "HEAT TO GAS + COMPRESS PISTON TO SHATTER THE PRESSURE GATE",
      atomCount: 34,
      targetCapture: 18,
      initialTemp: 42,
      initialPiston: 0,
      pistonMaxX: 520,
      spawnCenter: { x: 280, y: 338 },
      droneStart: { x: 380, y: 338 },
      walls: [
        { x: 640, y: 90, w: 28, h: 142 },
        { x: 640, y: 444, w: 28, h: 142 }
      ],
      gates: [
        { id: "g1", x: 642, y: 232, w: 24, h: 212, maxEnergy: 100 }
      ],
      chasms: [],
      switches: [],
      lasers: [],
      vents: [],
      exit: { x: 952, y: 338, radius: 56 }
    },
    {
      index: 1,
      name: "CHAMBER 02: CRYSTALLINE SPAN",
      subtitle: "PHASE TRANSITION TO SOLID LATTICE",
      hint: "COOL TO SOLID TO FORM A RIGID LATTICE BRIDGE OVER THE CHASM",
      atomCount: 34,
      targetCapture: 18,
      initialTemp: 52,
      initialPiston: 0,
      pistonMaxX: 390,
      spawnCenter: { x: 255, y: 338 },
      droneStart: { x: 355, y: 338 },
      walls: [
        { x: 495, y: 90, w: 24, h: 92 },
        { x: 495, y: 494, w: 24, h: 92 },
        { x: 755, y: 90, w: 24, h: 92 },
        { x: 755, y: 494, w: 24, h: 92 }
      ],
      gates: [],
      chasms: [
        { id: "c1", x: 519, y: 182, w: 236, h: 312 }
      ],
      switches: [],
      lasers: [],
      vents: [
        { id: "v1", x: 636, y: 228, radius: 34, blastRadius: 135, period: 5.4, phaseOffset: 1.5 }
      ],
      exit: { x: 956, y: 338, radius: 56 }
    },
    {
      index: 2,
      name: "CHAMBER 03: PHASE CONDUIT",
      subtitle: "HEAT TO BREACH, COOL TO STABILIZE",
      hint: "SHATTER GATE WITH GAS, THEN COOL TO SOLID FOR SWITCH & CHASM",
      atomCount: 36,
      targetCapture: 19,
      initialTemp: 46,
      initialPiston: 0,
      pistonMaxX: 390,
      spawnCenter: { x: 238, y: 338 },
      droneStart: { x: 338, y: 338 },
      walls: [
        { x: 460, y: 90, w: 26, h: 144 },
        { x: 460, y: 442, w: 26, h: 144 },
        { x: 720, y: 90, w: 24, h: 158 },
        { x: 720, y: 428, w: 24, h: 158 }
      ],
      gates: [
        { id: "g3", x: 462, y: 234, w: 22, h: 208, maxEnergy: 110 }
      ],
      chasms: [
        { id: "c3", x: 744, y: 248, w: 135, h: 180 }
      ],
      switches: [
        { id: "s3", x: 605, y: 464, radius: 44, unlocksLaserId: "l3" }
      ],
      lasers: [
        { id: "l3", x: 882, y: 236, w: 18, h: 204 }
      ],
      vents: [
        { id: "v3", x: 605, y: 215, radius: 32, blastRadius: 130, period: 5, phaseOffset: 0.8 }
      ],
      exit: { x: 978, y: 338, radius: 56 }
    },
    {
      index: 3,
      name: "CHAMBER 04: SUPERCRITICAL CORE",
      subtitle: "FULL THERMODYNAMIC MASTERY",
      hint: "COMPRESS GAS TO BREAK BARRIER, DODGE VENTS & LOCK SOLID SWITCH",
      atomCount: 38,
      targetCapture: 20,
      initialTemp: 48,
      initialPiston: 0,
      pistonMaxX: 385,
      spawnCenter: { x: 235, y: 338 },
      droneStart: { x: 335, y: 338 },
      walls: [
        { x: 445, y: 90, w: 26, h: 146 },
        { x: 445, y: 440, w: 26, h: 146 },
        { x: 725, y: 90, w: 24, h: 115 },
        { x: 725, y: 471, w: 24, h: 115 }
      ],
      gates: [
        { id: "g4", x: 447, y: 236, w: 22, h: 204, maxEnergy: 135 }
      ],
      chasms: [
        { id: "c4", x: 545, y: 252, w: 180, h: 174 }
      ],
      switches: [
        { id: "s4", x: 822, y: 196, radius: 44, unlocksLaserId: "l4" }
      ],
      lasers: [
        { id: "l4", x: 896, y: 226, w: 18, h: 224 }
      ],
      vents: [
        { id: "v4a", x: 635, y: 175, radius: 32, blastRadius: 132, period: 4.8, phaseOffset: 0 },
        { id: "v4b", x: 635, y: 498, radius: 32, blastRadius: 132, period: 4.8, phaseOffset: 2.4 }
      ],
      exit: { x: 984, y: 338, radius: 56 }
    }
  ];

  // src/physics.ts
  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0;
      a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function lerpColor(c1, c2, t) {
    const clamped = Math.max(0, Math.min(1, t));
    const r1 = c1 >> 16 & 255;
    const g1 = c1 >> 8 & 255;
    const b1 = c1 & 255;
    const r2 = c2 >> 16 & 255;
    const g2 = c2 >> 8 & 255;
    const b2 = c2 & 255;
    const r = Math.round(r1 + (r2 - r1) * clamped);
    const g = Math.round(g1 + (g2 - g1) * clamped);
    const b = Math.round(b1 + (b2 - b1) * clamped);
    return r << 16 | g << 8 | b;
  }
  function tempToColor(temp0to100) {
    const t = Math.max(0, Math.min(100, temp0to100));
    if (t <= 32) {
      return lerpColor(2680319, 5830655, t / 32);
    }
    if (t <= 66) {
      return lerpColor(5830655, 16758835, (t - 32) / 34);
    }
    return lerpColor(16758835, 16724855, (t - 66) / 34);
  }
  function getPhaseFromTemp(temp0to100) {
    if (temp0to100 <= 32) return "SOLID";
    if (temp0to100 < 68) return "LIQUID";
    return "GAS";
  }
  function tempToKelvin(temp0to100) {
    return Math.round(20 + Math.max(0, Math.min(100, temp0to100)) / 100 * 880);
  }
  var ParticleSimulation = class {
    config = CHAMBERS[0];
    atoms = [];
    bonds = [];
    walls = [];
    gates = [];
    chasms = [];
    switches = [];
    lasers = [];
    vents = [];
    exit = { x: 960, y: 324, radius: 56, targetCount: 18, capturedCount: 0 };
    sparks = [];
    rainbowRays = [];
    drone = { x: 380, y: 324 };
    droneVel = { x: 0, y: 0 };
    droneAngle = 0;
    temperature = 42;
    // 0..100
    piston = 0;
    // 0..100
    pistonX = CHAMBER_BOUNDS.left;
    pressureKpa = 101;
    phase = "LIQUID";
    elapsed = 0;
    chamberTime = 0;
    clearTriggered = false;
    clearTimer = 0;
    chasmHintTimer = 0;
    gateHintTimer = 0;
    prevPhase = "LIQUID";
    recentImpulse = 0;
    rng = mulberry32(1337);
    callbacks;
    constructor(callbacks = {}) {
      this.callbacks = callbacks;
      this.loadChamber(0);
    }
    loadChamber(index) {
      const safeIdx = (index % CHAMBERS.length + CHAMBERS.length) % CHAMBERS.length;
      const cfg = CHAMBERS[safeIdx];
      this.config = cfg;
      this.rng = mulberry32(1001 + safeIdx * 97);
      this.temperature = cfg.initialTemp;
      this.piston = cfg.initialPiston;
      this.pistonX = this.computeTargetPistonX();
      this.phase = getPhaseFromTemp(this.temperature);
      this.prevPhase = this.phase;
      this.drone = { x: cfg.droneStart.x, y: cfg.droneStart.y };
      this.droneVel = { x: 0, y: 0 };
      this.droneAngle = 0;
      this.walls = cfg.walls.map((w) => ({ ...w }));
      this.gates = cfg.gates.map((g) => ({
        ...g,
        energy: 0,
        broken: false,
        hitFlash: 0,
        breakAnim: 0
      }));
      this.chasms = cfg.chasms.map((c) => ({ ...c, repelFlash: 0 }));
      this.switches = cfg.switches.map((s) => ({ ...s, charge: 0, locked: false }));
      this.lasers = cfg.lasers.map((l) => ({ ...l, open: false, openAnim: 0 }));
      this.vents = cfg.vents.map((v) => ({
        ...v,
        timer: v.phaseOffset,
        state: "idle",
        stateProgress: 0
      }));
      this.exit = {
        x: cfg.exit.x,
        y: cfg.exit.y,
        radius: cfg.exit.radius,
        targetCount: cfg.targetCapture,
        capturedCount: 0
      };
      this.atoms = [];
      this.bonds = [];
      this.sparks = [];
      this.rainbowRays = [];
      this.chamberTime = 0;
      this.clearTriggered = false;
      this.clearTimer = 0;
      this.chasmHintTimer = 0;
      this.gateHintTimer = 0;
      this.recentImpulse = 0;
      const cols = Math.ceil(Math.sqrt(cfg.atomCount));
      const spacing = 27;
      const rows = Math.ceil(cfg.atomCount / cols);
      for (let i = 0; i < cfg.atomCount; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const ox = (col - (cols - 1) / 2) * spacing + (row % 2 === 1 ? spacing * 0.45 : 0);
        const oy = (row - (rows - 1) / 2) * (spacing * 0.9);
        const angle = this.rng() * Math.PI * 2;
        const speed = 60 + this.rng() * 70;
        const ax = Math.max(CHAMBER_BOUNDS.left + 20, Math.min(CHAMBER_BOUNDS.right - 20, cfg.spawnCenter.x + ox));
        const ay = Math.max(CHAMBER_BOUNDS.top + 20, Math.min(CHAMBER_BOUNDS.bottom - 20, cfg.spawnCenter.y + oy));
        this.atoms.push({
          id: i,
          x: ax,
          y: ay,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: 10.5,
          localHeat: 0,
          trail: [],
          bondCount: 0,
          latticeSupported: false,
          captured: false,
          captureT: 0
        });
      }
    }
    computeTargetPistonX() {
      const p = Math.max(0, Math.min(100, this.piston)) / 100;
      return CHAMBER_BOUNDS.left + p * (this.config.pistonMaxX - CHAMBER_BOUNDS.left);
    }
    getVolumePercent() {
      const fullW = CHAMBER_BOUNDS.right - CHAMBER_BOUNDS.left;
      const curW = CHAMBER_BOUNDS.right - this.pistonX;
      return Math.round(curW / fullW * 100);
    }
    setTemperature(value) {
      this.temperature = Math.max(0, Math.min(100, value));
      this.phase = getPhaseFromTemp(this.temperature);
      if (this.phase === "SOLID" && this.prevPhase !== "SOLID") {
        this.callbacks.onFreezeLock?.();
      }
      this.prevPhase = this.phase;
    }
    setPiston(value) {
      this.piston = Math.max(0, Math.min(100, value));
    }
    spawnSparks(x, y, color, count, speed = 170) {
      for (let i = 0; i < count; i++) {
        const a = this.rng() * Math.PI * 2;
        const sp = speed * (0.45 + this.rng() * 0.85);
        const maxLife = 0.25 + this.rng() * 0.35;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: maxLife,
          maxLife,
          color,
          size: 2 + this.rng() * 3.2
        });
      }
      if (this.sparks.length > 260) {
        this.sparks.splice(0, this.sparks.length - 260);
      }
    }
    triggerRainbowCascade() {
      if (this.clearTriggered) return;
      this.clearTriggered = true;
      this.clearTimer = 0;
      const spectrum = [16722541, 16743209, 16765243, 3735436, 2680319, 6061311, 13061119];
      this.rainbowRays = [];
      for (let i = 0; i < 24; i++) {
        this.rainbowRays.push({
          angle: i / 24 * Math.PI * 2 + (this.rng() - 0.5) * 0.08,
          color: spectrum[i % spectrum.length],
          width: 5 + this.rng() * 9,
          length: 60,
          speed: 520 + this.rng() * 340,
          alpha: 0.9
        });
      }
      for (let i = 0; i < spectrum.length; i++) {
        this.spawnSparks(this.exit.x, this.exit.y, spectrum[i], 12, 260);
      }
      this.callbacks.onChamberClear?.();
    }
    step(dt, inputDir, pointerTarget, isPlaying) {
      const clampedDt = Math.min(dt, 0.033);
      this.elapsed += clampedDt;
      if (isPlaying && !this.clearTriggered) {
        this.chamberTime += clampedDt;
      }
      if (this.chasmHintTimer > 0) this.chasmHintTimer = Math.max(0, this.chasmHintTimer - clampedDt);
      if (this.gateHintTimer > 0) this.gateHintTimer = Math.max(0, this.gateHintTimer - clampedDt);
      const targetPistonX = this.computeTargetPistonX();
      const prevPistonX = this.pistonX;
      this.pistonX += (targetPistonX - this.pistonX) * Math.min(1, clampedDt * 9);
      const pistonVelX = (this.pistonX - prevPistonX) / Math.max(clampedDt, 1e-3);
      if (isPlaying && !this.clearTriggered) {
        const droneMaxSpeed = 385;
        let targetVx = 0;
        let targetVy = 0;
        if (Math.hypot(inputDir.x, inputDir.y) > 0.08) {
          const len = Math.hypot(inputDir.x, inputDir.y);
          targetVx = inputDir.x / len * droneMaxSpeed;
          targetVy = inputDir.y / len * droneMaxSpeed;
        } else if (pointerTarget) {
          const dx = pointerTarget.x - this.drone.x;
          const dy = pointerTarget.y - this.drone.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 6) {
            const speed = Math.min(droneMaxSpeed, dist * 6.5);
            targetVx = dx / dist * speed;
            targetVy = dy / dist * speed;
          }
        }
        const accel = Math.min(1, clampedDt * 12);
        this.droneVel.x += (targetVx - this.droneVel.x) * accel;
        this.droneVel.y += (targetVy - this.droneVel.y) * accel;
        this.drone.x += this.droneVel.x * clampedDt;
        this.drone.y += this.droneVel.y * clampedDt;
        this.droneAngle += clampedDt * 1.4;
      } else if (!isPlaying) {
        this.drone.x = this.config.droneStart.x + Math.cos(this.elapsed * 0.8) * 55;
        this.drone.y = this.config.droneStart.y + Math.sin(this.elapsed * 1.6) * 42;
        this.droneAngle += clampedDt * 1.1;
      }
      const droneR = 24;
      this.drone.x = Math.max(this.pistonX + droneR, Math.min(CHAMBER_BOUNDS.right - droneR, this.drone.x));
      this.drone.y = Math.max(CHAMBER_BOUNDS.top + droneR, Math.min(CHAMBER_BOUNDS.bottom - droneR, this.drone.y));
      this.resolveCircleRects(this.drone, droneR, false);
      for (const vent of this.vents) {
        vent.timer = (vent.timer + clampedDt) % vent.period;
        const warnDuration = 1.25;
        const burstDuration = 0.45;
        const idleDuration = Math.max(1.2, vent.period - warnDuration - burstDuration);
        const prevState = vent.state;
        if (vent.timer < idleDuration) {
          vent.state = "idle";
          vent.stateProgress = vent.timer / idleDuration;
        } else if (vent.timer < idleDuration + warnDuration) {
          vent.state = "warning";
          vent.stateProgress = (vent.timer - idleDuration) / warnDuration;
          if (prevState !== "warning" && isPlaying) {
            this.callbacks.onVentWarn?.();
          }
        } else {
          vent.state = "burst";
          vent.stateProgress = (vent.timer - idleDuration - warnDuration) / burstDuration;
          if (prevState !== "burst" && isPlaying) {
            this.callbacks.onVentBurst?.();
            this.applyVentBurst(vent);
          }
        }
      }
      this.bonds = [];
      for (const a of this.atoms) {
        a.bondCount = 0;
        a.latticeSupported = false;
        a.localHeat = Math.max(0, a.localHeat - clampedDt * 58);
      }
      const canBondGlobal = this.temperature <= 34;
      const bondRange = 36;
      const eqDist = 25.5;
      if (canBondGlobal) {
        const adj = Array.from({ length: this.atoms.length }, () => []);
        for (let i = 0; i < this.atoms.length; i++) {
          const a = this.atoms[i];
          if (a.captured || a.localHeat > 22) continue;
          for (let j = i + 1; j < this.atoms.length; j++) {
            const b = this.atoms[j];
            if (b.captured || b.localHeat > 22) continue;
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist = Math.hypot(dx, dy);
            if (dist < bondRange && dist > 1e-3 && a.bondCount < 5 && b.bondCount < 5) {
              const strength = Math.max(0, Math.min(1, (34 - this.temperature) / 18)) * (1 - dist / (bondRange * 1.15));
              this.bonds.push({ a: i, b: j, strength });
              a.bondCount++;
              b.bondCount++;
              adj[i].push(j);
              adj[j].push(i);
              const stretch = dist - eqDist;
              const nx = dx / dist;
              const ny = dy / dist;
              const kSpring = 28 * (0.5 + strength);
              const fx = nx * stretch * kSpring;
              const fy = ny * stretch * kSpring;
              const rvx = b.vx - a.vx;
              const rvy = b.vy - a.vy;
              const relAlong = rvx * nx + rvy * ny;
              const damp = 5.5;
              const dfx = nx * relAlong * damp;
              const dfy = ny * relAlong * damp;
              a.vx += (fx + dfx) * clampedDt;
              a.vy += (fy + dfy) * clampedDt;
              b.vx -= (fx + dfx) * clampedDt;
              b.vy -= (fy + dfy) * clampedDt;
            }
          }
        }
        const visited = new Uint8Array(this.atoms.length);
        for (let i = 0; i < this.atoms.length; i++) {
          if (visited[i] || adj[i].length === 0) continue;
          const queue = [i];
          const comp = [];
          visited[i] = 1;
          while (queue.length > 0) {
            const u = queue.pop();
            comp.push(u);
            for (const v of adj[u]) {
              if (!visited[v]) {
                visited[v] = 1;
                queue.push(v);
              }
            }
          }
          if (comp.length >= 4) {
            for (const idx of comp) {
              this.atoms[idx].latticeSupported = true;
            }
          }
        }
      }
      const shepherdRadius = 205;
      const shepherdStrength = this.phase === "SOLID" ? 420 : this.phase === "LIQUID" ? 350 : 280;
      for (let i = 0; i < this.atoms.length; i++) {
        const a = this.atoms[i];
        if (a.captured) {
          a.captureT = Math.min(1, a.captureT + clampedDt * 2.2);
          const dx = this.exit.x - a.x;
          const dy = this.exit.y - a.y;
          a.x += dx * Math.min(1, clampedDt * 7);
          a.y += dy * Math.min(1, clampedDt * 7);
          continue;
        }
        const ddx = this.drone.x - a.x;
        const ddy = this.drone.y - a.y;
        const dDist = Math.hypot(ddx, ddy);
        if (dDist < shepherdRadius && dDist > 16) {
          const falloff = 1 - dDist / shepherdRadius;
          const pull = shepherdStrength * (0.35 + 0.65 * falloff);
          a.vx += ddx / dDist * pull * clampedDt;
          a.vy += ddy / dDist * pull * clampedDt;
        }
        const effTemp = Math.min(100, this.temperature + a.localHeat);
        const targetSpeed = effTemp <= 32 ? 14 + effTemp / 32 * 32 : effTemp <= 68 ? 46 + (effTemp - 32) / 36 * 140 : 186 + (effTemp - 68) / 32 * 265;
        const speed = Math.hypot(a.vx, a.vy);
        if (speed < 1e-3) {
          const ang = this.rng() * Math.PI * 2;
          a.vx = Math.cos(ang) * targetSpeed;
          a.vy = Math.sin(ang) * targetSpeed;
        } else {
          if (effTemp > 35) {
            const jitter = (effTemp - 35) * 4.2;
            a.vx += (this.rng() - 0.5) * jitter * clampedDt;
            a.vy += (this.rng() - 0.5) * jitter * clampedDt;
          }
          const relaxRate = effTemp <= 32 ? 4.2 : effTemp <= 68 ? 2.4 : 1.9;
          const newSpeed = speed + (targetSpeed - speed) * Math.min(1, clampedDt * relaxRate);
          const maxSpeed = 540;
          const clampedSpd = Math.min(maxSpeed, newSpeed);
          a.vx = a.vx / speed * clampedSpd;
          a.vy = a.vy / speed * clampedSpd;
        }
        a.x += a.vx * clampedDt;
        a.y += a.vy * clampedDt;
        a.trail.push({ x: a.x, y: a.y });
        const maxTrail = effTemp > 65 ? 11 : effTemp > 32 ? 7 : 4;
        while (a.trail.length > maxTrail) {
          a.trail.shift();
        }
      }
      const liquidCohesion = this.temperature > 32 && this.temperature < 68;
      for (let i = 0; i < this.atoms.length; i++) {
        const a = this.atoms[i];
        if (a.captured) continue;
        for (let j = i + 1; j < this.atoms.length; j++) {
          const b = this.atoms[j];
          if (b.captured) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const distSq = dx * dx + dy * dy;
          const minDist = a.radius + b.radius;
          if (distSq < minDist * minDist && distSq > 1e-4) {
            const dist = Math.sqrt(distSq);
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = (minDist - dist) * 0.5;
            a.x -= nx * overlap;
            a.y -= ny * overlap;
            b.x += nx * overlap;
            b.y += ny * overlap;
            const rvx = b.vx - a.vx;
            const rvy = b.vy - a.vy;
            const velAlongNormal = rvx * nx + rvy * ny;
            if (velAlongNormal < 0) {
              const restitution = this.phase === "SOLID" ? 0.45 : this.phase === "LIQUID" ? 0.85 : 0.99;
              const imp = -(1 + restitution) * velAlongNormal * 0.5;
              a.vx -= imp * nx;
              a.vy -= imp * ny;
              b.vx += imp * nx;
              b.vy += imp * ny;
              if (Math.abs(velAlongNormal) > 190 && isPlaying) {
                this.recentImpulse += Math.abs(velAlongNormal) * 0.03;
                this.callbacks.onCollide?.(Math.min(1, Math.abs(velAlongNormal) / 450));
              }
            }
          } else if (liquidCohesion && distSq < 54 * 54 && distSq > minDist * minDist) {
            const dist = Math.sqrt(distSq);
            const pull = 36 * clampedDt;
            const nx = dx / dist;
            const ny = dy / dist;
            a.vx += nx * pull;
            a.vy += ny * pull;
            b.vx -= nx * pull;
            b.vy -= ny * pull;
          }
        }
      }
      for (const a of this.atoms) {
        if (a.captured) continue;
        if (a.x - a.radius < this.pistonX) {
          a.x = this.pistonX + a.radius;
          a.vx = Math.abs(a.vx) * 0.96 + Math.max(0, pistonVelX * 0.8);
          this.recentImpulse += Math.abs(a.vx) * 0.04;
        }
        if (a.x + a.radius > CHAMBER_BOUNDS.right) {
          a.x = CHAMBER_BOUNDS.right - a.radius;
          a.vx = -Math.abs(a.vx) * 0.96;
          this.recentImpulse += Math.abs(a.vx) * 0.04;
        }
        if (a.y - a.radius < CHAMBER_BOUNDS.top) {
          a.y = CHAMBER_BOUNDS.top + a.radius;
          a.vy = Math.abs(a.vy) * 0.96;
          this.recentImpulse += Math.abs(a.vy) * 0.03;
        }
        if (a.y + a.radius > CHAMBER_BOUNDS.bottom) {
          a.y = CHAMBER_BOUNDS.bottom - a.radius;
          a.vy = -Math.abs(a.vy) * 0.96;
          this.recentImpulse += Math.abs(a.vy) * 0.03;
        }
        this.resolveAtomObstacles(a, isPlaying);
        for (const chasm of this.chasms) {
          if (!a.latticeSupported) {
            const hit = this.pushCircleOutOfRect(a, a.radius, chasm.x, chasm.y, chasm.w, chasm.h, 0.72);
            if (hit) {
              chasm.repelFlash = 1;
              if (this.chasmHintTimer <= 0 && isPlaying) {
                this.chasmHintTimer = 2.6;
              }
              this.spawnSparks(a.x, a.y, 3729663, 3, 95);
            }
          }
        }
        if (isPlaying && !this.clearTriggered) {
          const edx = this.exit.x - a.x;
          const edy = this.exit.y - a.y;
          const eDist = Math.hypot(edx, edy);
          if (eDist < this.exit.radius) {
            a.captured = true;
            a.captureT = 0;
            this.exit.capturedCount++;
            this.spawnSparks(a.x, a.y, tempToColor(this.temperature + a.localHeat), 6, 130);
            if (this.exit.capturedCount >= this.exit.targetCount) {
              this.triggerRainbowCascade();
            }
          }
        }
      }
      for (const sw of this.switches) {
        if (sw.locked) continue;
        let solidCount = 0;
        for (const a of this.atoms) {
          if (a.captured) continue;
          const d = Math.hypot(a.x - sw.x, a.y - sw.y);
          if (d < sw.radius + a.radius && this.phase === "SOLID" && a.localHeat < 25) {
            solidCount++;
          }
        }
        if (solidCount >= 4) {
          sw.charge = Math.min(1, sw.charge + clampedDt * 0.85);
          if (sw.charge >= 1) {
            sw.locked = true;
            this.callbacks.onSwitchLock?.();
            this.spawnSparks(sw.x, sw.y, 3729663, 22, 210);
            for (const laser of this.lasers) {
              if (laser.id === sw.unlocksLaserId) {
                laser.open = true;
              }
            }
          }
        } else {
          sw.charge = Math.max(0, sw.charge - clampedDt * 0.35);
        }
      }
      for (const g of this.gates) {
        g.hitFlash = Math.max(0, g.hitFlash - clampedDt * 4.5);
        if (g.broken) g.breakAnim = Math.min(1, g.breakAnim + clampedDt * 2.5);
      }
      for (const l of this.lasers) {
        if (l.open) l.openAnim = Math.min(1, l.openAnim + clampedDt * 3);
      }
      for (const c of this.chasms) {
        c.repelFlash = Math.max(0, c.repelFlash - clampedDt * 2.5);
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.x += s.vx * clampedDt;
        s.y += s.vy * clampedDt;
        s.vx *= 0.94;
        s.vy *= 0.94;
        s.life -= clampedDt;
        if (s.life <= 0) this.sparks.splice(i, 1);
      }
      if (this.clearTriggered) {
        this.clearTimer += clampedDt;
        for (const ray of this.rainbowRays) {
          ray.length = Math.min(1150, ray.length + ray.speed * clampedDt);
          ray.angle += clampedDt * 0.25;
        }
      }
      const volRatio = Math.max(0.35, this.getVolumePercent() / 100);
      const kelvin = tempToKelvin(this.temperature);
      const idealKpa = kelvin / 300 * (101 / volRatio);
      this.recentImpulse *= Math.pow(0.2, clampedDt);
      const targetPressure = Math.round(idealKpa + Math.min(180, this.recentImpulse * 1.4));
      this.pressureKpa += (targetPressure - this.pressureKpa) * Math.min(1, clampedDt * 6);
    }
    applyVentBurst(vent) {
      this.spawnSparks(vent.x, vent.y, 16734758, 20, 290);
      this.spawnSparks(vent.x, vent.y, 16765243, 12, 220);
      for (const a of this.atoms) {
        if (a.captured) continue;
        const dx = a.x - vent.x;
        const dy = a.y - vent.y;
        const dist = Math.hypot(dx, dy);
        if (dist < vent.blastRadius && dist > 1e-3) {
          const power = 1 - dist / vent.blastRadius;
          const boost = 240 + power * 300;
          a.vx += dx / dist * boost;
          a.vy += dy / dist * boost;
          a.localHeat = Math.min(100, a.localHeat + 75 + power * 35);
        }
      }
    }
    resolveCircleRects(pos, radius, _isAtom) {
      for (const w of this.walls) {
        this.pushPosOutOfRect(pos, radius, w.x, w.y, w.w, w.h);
      }
      for (const g of this.gates) {
        if (!g.broken) {
          this.pushPosOutOfRect(pos, radius, g.x, g.y, g.w, g.h);
        }
      }
      for (const l of this.lasers) {
        if (!l.open) {
          this.pushPosOutOfRect(pos, radius, l.x, l.y, l.w, l.h);
        }
      }
    }
    resolveAtomObstacles(a, isPlaying) {
      for (const w of this.walls) {
        this.pushCircleOutOfRect(a, a.radius, w.x, w.y, w.w, w.h, 0.94);
      }
      for (const g of this.gates) {
        if (g.broken) continue;
        const impactSpeed = Math.hypot(a.vx, a.vy);
        const hit = this.pushCircleOutOfRect(a, a.radius, g.x, g.y, g.w, g.h, 0.96);
        if (hit && isPlaying) {
          if (impactSpeed >= 180) {
            const volBoost = 100 / Math.max(45, this.getVolumePercent());
            const gain = (impactSpeed - 145) * 0.042 * volBoost;
            g.energy = Math.min(g.maxEnergy, g.energy + gain);
            g.hitFlash = 1;
            this.spawnSparks(a.x, a.y, 16728200, 4, 160);
            this.callbacks.onGateHit?.(g.energy / g.maxEnergy);
            if (g.energy >= g.maxEnergy) {
              g.broken = true;
              this.spawnSparks(g.x + g.w / 2, g.y + g.h / 2, 16728200, 22, 310);
              this.spawnSparks(g.x + g.w / 2, g.y + g.h / 2, 16765243, 16, 260);
              this.callbacks.onGateBreak?.();
            }
          } else if (this.gateHintTimer <= 0) {
            this.gateHintTimer = 2.6;
          }
        }
      }
      for (const l of this.lasers) {
        if (!l.open) {
          this.pushCircleOutOfRect(a, a.radius, l.x, l.y, l.w, l.h, 0.92);
        }
      }
    }
    pushPosOutOfRect(pos, r, rx, ry, rw, rh) {
      const cx = Math.max(rx, Math.min(pos.x, rx + rw));
      const cy = Math.max(ry, Math.min(pos.y, ry + rh));
      const dx = pos.x - cx;
      const dy = pos.y - cy;
      const distSq = dx * dx + dy * dy;
      if (distSq >= r * r) return false;
      if (distSq > 1e-4) {
        const dist = Math.sqrt(distSq);
        pos.x = cx + dx / dist * r;
        pos.y = cy + dy / dist * r;
      } else {
        const dLeft = Math.abs(pos.x - rx);
        const dRight = Math.abs(rx + rw - pos.x);
        if (dLeft < dRight) pos.x = rx - r;
        else pos.x = rx + rw + r;
      }
      return true;
    }
    pushCircleOutOfRect(a, r, rx, ry, rw, rh, restitution) {
      const cx = Math.max(rx, Math.min(a.x, rx + rw));
      const cy = Math.max(ry, Math.min(a.y, ry + rh));
      const dx = a.x - cx;
      const dy = a.y - cy;
      const distSq = dx * dx + dy * dy;
      if (distSq >= r * r) return false;
      let nx = 0;
      let ny = 0;
      if (distSq > 1e-4) {
        const dist = Math.sqrt(distSq);
        nx = dx / dist;
        ny = dy / dist;
        a.x = cx + nx * r;
        a.y = cy + ny * r;
      } else {
        const dLeft = Math.abs(a.x - rx);
        const dRight = Math.abs(rx + rw - a.x);
        const dTop = Math.abs(a.y - ry);
        const dBot = Math.abs(ry + rh - a.y);
        const m = Math.min(dLeft, dRight, dTop, dBot);
        if (m === dLeft) {
          nx = -1;
          a.x = rx - r;
        } else if (m === dRight) {
          nx = 1;
          a.x = rx + rw + r;
        } else if (m === dTop) {
          ny = -1;
          a.y = ry - r;
        } else {
          ny = 1;
          a.y = ry + rh + r;
        }
      }
      const dot = a.vx * nx + a.vy * ny;
      if (dot < 0) {
        a.vx -= (1 + restitution) * dot * nx;
        a.vy -= (1 + restitution) * dot * ny;
      }
      return true;
    }
  };

  // src/platform.ts
  var STORAGE_KEY = "thermal_particle_bounce_save_v1";
  var memoryStore = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    highestChamber: 0,
    bestScore: 0,
    muted: false
  };
  function readLocalFallback(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return memoryStore.get(key) ?? null;
    }
  }
  function writeLocalFallback(key, val) {
    memoryStore.set(key, val);
    try {
      window.localStorage.setItem(key, val);
    } catch {
    }
  }
  async function loadSaveData() {
    try {
      let raw = null;
      if (window.pillowfort?.storage?.getItem) {
        raw = await Promise.race([
          window.pillowfort.storage.getItem(STORAGE_KEY),
          new Promise((resolve) => setTimeout(() => resolve(null), 500))
        ]);
      } else {
        raw = readLocalFallback(STORAGE_KEY);
      }
      if (!raw) return { ...DEFAULT_SAVE };
      const parsed = JSON.parse(raw);
      return {
        highestChamber: typeof parsed.highestChamber === "number" ? parsed.highestChamber : 0,
        bestScore: typeof parsed.bestScore === "number" ? parsed.bestScore : 0,
        muted: Boolean(parsed.muted)
      };
    } catch {
      return { ...DEFAULT_SAVE };
    }
  }
  async function persistSaveData(data) {
    const serialized = JSON.stringify(data);
    try {
      if (window.pillowfort?.storage?.setItem) {
        await window.pillowfort.storage.setItem(STORAGE_KEY, serialized);
      } else {
        writeLocalFallback(STORAGE_KEY, serialized);
      }
    } catch {
      writeLocalFallback(STORAGE_KEY, serialized);
    }
  }

  // src/scenes/GameScene.ts
  var GameScene = class extends import_phaser.default.Scene {
    audio = new AudioEngine();
    sim;
    saveData = { highestChamber: 0, bestScore: 0, muted: false };
    screen = "title";
    currentChamberIdx = 0;
    score = 0;
    isPaused = false;
    clearOverlayShown = false;
    // World display objects (scaled & centered inside viewport)
    worldContainer;
    bgSprite;
    worldBackGfx;
    ventSprites = [];
    worldLabels = [];
    exitSprite;
    worldMidGfx;
    droneSprite;
    worldTopGfx;
    worldScale = 1;
    worldOffsetX = 0;
    worldOffsetY = 0;
    // Screen-space HUD display objects (scrollFactor 0)
    hudGfx;
    topChamberText;
    topTempText;
    topPhaseText;
    topPressureText;
    topSwarmText;
    objectiveText;
    hintBannerText;
    tempSliderLabel;
    tempSliderVal;
    pistonSliderLabel;
    pistonSliderVal;
    resetBtnRect = { x: 0, y: 0, w: 68, h: 32 };
    muteBtnRect = { x: 0, y: 0, w: 68, h: 32 };
    resetBtnText;
    muteBtnText;
    tempSliderRect = { x: 0, y: 0, w: 260, h: 44 };
    pistonSliderRect = { x: 0, y: 0, w: 260, h: 44 };
    // Overlays (Title, Chamber Clear, Victory)
    overlayContainer;
    overlayBgGfx;
    overlayTitle;
    overlaySub;
    overlayBody;
    overlayCtaText;
    overlayCtaRect = { x: 0, y: 0, w: 240, h: 52 };
    // Input state
    cursors;
    keys;
    activeDrag = "none";
    pointerWorldTarget = null;
    isCoarsePointer = false;
    resizeHandler;
    constructor() {
      super({ key: "GameScene" });
    }
    preload() {
      this.load.image("chamber_floor", "assets/backgrounds/chamber_floor.png");
      this.load.image("nano_drone", "assets/sprites/nano_drone.png");
      this.load.image("thermal_vent", "assets/sprites/thermal_vent.png");
      this.load.image("exit_prism", "assets/sprites/exit_prism.png");
    }
    create() {
      this.screen = "title";
      this.currentChamberIdx = 0;
      this.score = 0;
      this.isPaused = false;
      this.clearOverlayShown = false;
      this.activeDrag = "none";
      this.pointerWorldTarget = null;
      this.ventSprites = [];
      this.worldLabels = [];
      this.isCoarsePointer = window.matchMedia?.("(pointer: coarse)")?.matches ?? false;
      this.sim = new ParticleSimulation({
        onCollide: (intensity) => {
          this.audio.play("collide", 0.14 + intensity * 0.18, 0.85 + Math.random() * 0.4, 55);
        },
        onFreezeLock: () => {
          this.audio.play("freeze_lock", 0.45, 1, 220);
        },
        onGateHit: (prog) => {
          this.audio.play("gate_hit", 0.32, 0.85 + prog * 0.5, 65);
        },
        onGateBreak: () => {
          this.audio.play("gate_break", 0.65, 1, 150);
          this.cameras.main.shake(220, 8e-3);
          navigator.vibrate?.(25);
        },
        onVentWarn: () => {
          this.audio.play("vent_warn", 0.35, 1, 300);
        },
        onVentBurst: () => {
          this.audio.play("vent_burst", 0.55, 1, 200);
          this.cameras.main.shake(140, 4e-3);
        },
        onSwitchLock: () => {
          this.audio.play("switch_lock", 0.55, 1, 150);
          navigator.vibrate?.(18);
        },
        onChamberClear: () => {
          this.audio.play("rainbow_exit", 0.72, 1, 200);
          const timeBonus = Math.max(100, Math.round(600 - this.sim.chamberTime * 10));
          this.score += 500 + timeBonus;
          this.saveData.highestChamber = Math.max(this.saveData.highestChamber, this.currentChamberIdx + 1);
          this.saveData.bestScore = Math.max(this.saveData.bestScore, this.score);
          void persistSaveData(this.saveData);
        }
      });
      void loadSaveData().then((loaded) => {
        this.saveData = loaded;
        this.audio.setMuted(loaded.muted);
        this.updateMuteLabel();
      });
      this.worldContainer = this.add.container(0, 0);
      this.bgSprite = this.add.image(WORLD_W / 2, WORLD_H / 2, "chamber_floor");
      this.bgSprite.setDisplaySize(WORLD_W, WORLD_H);
      this.worldBackGfx = this.add.graphics();
      this.worldMidGfx = this.add.graphics();
      this.exitSprite = this.add.image(960, 324, "exit_prism");
      this.exitSprite.setScale(0.46);
      this.droneSprite = this.add.image(380, 324, "nano_drone");
      this.droneSprite.setScale(0.24);
      this.worldTopGfx = this.add.graphics();
      this.worldContainer.add([
        this.bgSprite,
        this.worldBackGfx,
        this.exitSprite,
        this.worldMidGfx,
        this.droneSprite,
        this.worldTopGfx
      ]);
      this.syncChamberSprites();
      this.hudGfx = this.add.graphics().setScrollFactor(0).setDepth(50);
      const font = "ChakraPetch, monospace";
      this.topChamberText = this.add.text(0, 0, "", {
        fontFamily: font,
        fontSize: "15px",
        fontStyle: "bold",
        color: "#e6f7ff"
      }).setScrollFactor(0).setDepth(55);
      this.topTempText = this.add.text(0, 0, "", {
        fontFamily: font,
        fontSize: "15px",
        fontStyle: "bold",
        color: "#ffb833"
      }).setScrollFactor(0).setDepth(55);
      this.topPhaseText = this.add.text(0, 0, "", {
        fontFamily: font,
        fontSize: "15px",
        fontStyle: "bold",
        color: "#38e8ff"
      }).setScrollFactor(0).setDepth(55);
      this.topPressureText = this.add.text(0, 0, "", {
        fontFamily: font,
        fontSize: "15px",
        fontStyle: "bold",
        color: "#9cd8ff"
      }).setScrollFactor(0).setDepth(55);
      this.topSwarmText = this.add.text(0, 0, "", {
        fontFamily: font,
        fontSize: "15px",
        fontStyle: "bold",
        color: "#70ffbb"
      }).setScrollFactor(0).setDepth(55);
      this.resetBtnText = this.add.text(0, 0, "RESET", {
        fontFamily: font,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#cceeff"
      }).setOrigin(0.5).setScrollFactor(0).setDepth(56);
      this.muteBtnText = this.add.text(0, 0, "SFX ON", {
        fontFamily: font,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#cceeff"
      }).setOrigin(0.5).setScrollFactor(0).setDepth(56);
      this.objectiveText = this.add.text(0, 0, "", {
        fontFamily: font,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#9ed6f5",
        stroke: "#040a12",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(55);
      this.hintBannerText = this.add.text(0, 0, "", {
        fontFamily: font,
        fontSize: "15px",
        fontStyle: "bold",
        color: "#ffffff",
        backgroundColor: "#0c1c30cc",
        padding: { x: 12, y: 5 }
      }).setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(58).setVisible(false);
      this.tempSliderLabel = this.add.text(0, 0, "", {
        fontFamily: font,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#d4f1ff"
      }).setScrollFactor(0).setDepth(55);
      this.tempSliderVal = this.add.text(0, 0, "", {
        fontFamily: font,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#ffb833"
      }).setOrigin(1, 0).setScrollFactor(0).setDepth(55);
      this.pistonSliderLabel = this.add.text(0, 0, "", {
        fontFamily: font,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#d4f1ff"
      }).setScrollFactor(0).setDepth(55);
      this.pistonSliderVal = this.add.text(0, 0, "", {
        fontFamily: font,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#38e8ff"
      }).setOrigin(1, 0).setScrollFactor(0).setDepth(55);
      this.overlayContainer = this.add.container(0, 0).setDepth(100);
      this.overlayBgGfx = this.add.graphics().setScrollFactor(0);
      this.overlayTitle = this.add.text(0, 0, "", {
        fontFamily: font,
        fontSize: "42px",
        fontStyle: "bold",
        color: "#ffffff",
        stroke: "#061322",
        strokeThickness: 6,
        align: "center"
      }).setOrigin(0.5).setScrollFactor(0);
      this.overlaySub = this.add.text(0, 0, "", {
        fontFamily: font,
        fontSize: "16px",
        fontStyle: "bold",
        color: "#38e8ff",
        align: "center"
      }).setOrigin(0.5).setScrollFactor(0);
      this.overlayBody = this.add.text(0, 0, "", {
        fontFamily: font,
        fontSize: "15px",
        color: "#cde7f8",
        align: "center",
        lineSpacing: 6
      }).setOrigin(0.5).setScrollFactor(0);
      this.overlayCtaText = this.add.text(0, 0, "", {
        fontFamily: font,
        fontSize: "19px",
        fontStyle: "bold",
        color: "#05111e"
      }).setOrigin(0.5).setScrollFactor(0);
      this.overlayContainer.add([
        this.overlayBgGfx,
        this.overlayTitle,
        this.overlaySub,
        this.overlayBody,
        this.overlayCtaText
      ]);
      this.overlayContainer.setScrollFactor(0, 0, true);
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keys = {
          w: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          a: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          s: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          d: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
          q: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.Q),
          e: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.E),
          z: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.Z),
          c: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.C),
          r: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.R),
          m: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.M),
          enter: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.ENTER),
          space: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE)
        };
        this.keys.r.on("down", () => {
          if (this.screen === "playing") {
            this.audio.unlock();
            this.audio.play("ui_click", 0.45);
            this.loadChamber(this.currentChamberIdx);
          }
        });
        this.keys.m.on("down", () => {
          this.audio.unlock();
          this.toggleMute();
        });
        const triggerCta = () => {
          if (this.screen === "title" || this.screen === "chamber_clear" || this.screen === "victory") {
            this.handleOverlayAction();
          }
        };
        this.keys.enter.on("down", triggerCta);
        this.keys.space.on("down", triggerCta);
      }
      this.input.on("pointerdown", (pointer) => {
        this.audio.unlock();
        if (pointer.wasTouch) {
          this.isCoarsePointer = true;
        }
        if (this.screen !== "playing") {
          this.handleOverlayAction();
          return;
        }
        if (this.hitRect(pointer.x, pointer.y, this.resetBtnRect)) {
          this.audio.play("ui_click", 0.45);
          this.loadChamber(this.currentChamberIdx);
          return;
        }
        if (this.hitRect(pointer.x, pointer.y, this.muteBtnRect)) {
          this.toggleMute();
          return;
        }
        if (this.hitRect(pointer.x, pointer.y, this.tempSliderRect)) {
          this.activeDrag = "temp";
          this.updateSliderFromPointer(pointer.x, this.tempSliderRect, "temp");
          return;
        }
        if (this.hitRect(pointer.x, pointer.y, this.pistonSliderRect)) {
          this.activeDrag = "piston";
          this.updateSliderFromPointer(pointer.x, this.pistonSliderRect, "piston");
          return;
        }
        this.activeDrag = "drone";
        this.pointerWorldTarget = this.screenToWorld(pointer.x, pointer.y);
      });
      this.input.on("pointermove", (pointer) => {
        if (!pointer.isDown) return;
        if (this.activeDrag === "temp") {
          this.updateSliderFromPointer(pointer.x, this.tempSliderRect, "temp");
        } else if (this.activeDrag === "piston") {
          this.updateSliderFromPointer(pointer.x, this.pistonSliderRect, "piston");
        } else if (this.activeDrag === "drone" && this.screen === "playing") {
          this.pointerWorldTarget = this.screenToWorld(pointer.x, pointer.y);
        }
      });
      this.input.on("pointerup", () => {
        this.activeDrag = "none";
        this.pointerWorldTarget = null;
      });
      this.resizeHandler = () => this.layout();
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.layout();
      this.refreshOverlay();
      this.registerWindowHandle();
    }
    registerWindowHandle() {
      window.game = {
        state: this.buildStateSnapshot(),
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.sim.step(dt, { x: 0, y: 0 }, null, this.screen === "playing");
          }
          this.syncWindowState();
        },
        pause: () => {
          this.isPaused = true;
        },
        resume: () => {
          this.isPaused = false;
        },
        setTemperature: (v) => {
          this.sim.setTemperature(v);
          this.syncWindowState();
        },
        setPiston: (v) => {
          this.sim.setPiston(v);
          this.syncWindowState();
        },
        loadChamber: (idx) => {
          this.loadChamber(idx);
          this.syncWindowState();
        },
        startGame: () => {
          if (this.screen !== "playing") {
            this.handleOverlayAction();
          }
        }
      };
    }
    buildStateSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        lives: 1,
        chamber: this.currentChamberIdx + 1,
        totalChambers: CHAMBERS.length,
        temperature: Math.round(this.sim.temperature),
        kelvin: tempToKelvin(this.sim.temperature),
        piston: Math.round(this.sim.piston),
        volumePercent: this.sim.getVolumePercent(),
        pressureKpa: Math.round(this.sim.pressureKpa),
        phase: this.sim.phase,
        captured: this.sim.exit.capturedCount,
        targetCapture: this.sim.exit.targetCount,
        player: { x: Math.round(this.sim.drone.x), y: Math.round(this.sim.drone.y) }
      };
    }
    syncWindowState() {
      if (window.game) {
        window.game.state = this.buildStateSnapshot();
      }
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      this.saveData.muted = muted;
      void persistSaveData(this.saveData);
      this.updateMuteLabel();
    }
    updateMuteLabel() {
      if (this.muteBtnText) {
        this.muteBtnText.setText(this.audio.isMuted() ? "SFX OFF" : "SFX ON");
      }
    }
    loadChamber(index) {
      this.currentChamberIdx = (index % CHAMBERS.length + CHAMBERS.length) % CHAMBERS.length;
      this.sim.loadChamber(this.currentChamberIdx);
      this.clearOverlayShown = false;
      this.syncChamberSprites();
    }
    syncChamberSprites() {
      for (const spr of this.ventSprites) {
        spr.destroy();
      }
      this.ventSprites = [];
      for (const lbl of this.worldLabels) {
        lbl.destroy();
      }
      this.worldLabels = [];
      const labelStyle = {
        fontFamily: "ChakraPetch, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#5ca9cc",
        align: "center"
      };
      for (const c of this.sim.chasms) {
        const lbl = this.add.text(c.x + c.w / 2, c.y + c.h - 18, "VOID CHASM \xB7 SOLID LATTICE ONLY", {
          ...labelStyle,
          color: "#46c6e8"
        }).setOrigin(0.5);
        this.worldContainer.addAt(lbl, 2);
        this.worldLabels.push(lbl);
      }
      for (const sw of this.sim.switches) {
        const lbl = this.add.text(sw.x, sw.y + sw.radius + 16, "SOLID SWITCH", {
          ...labelStyle,
          color: "#38e8ff"
        }).setOrigin(0.5);
        this.worldContainer.addAt(lbl, 2);
        this.worldLabels.push(lbl);
      }
      const exitLbl = this.add.text(this.sim.exit.x, this.sim.exit.y + this.sim.exit.radius + 20, "OPTICAL PRISM", {
        ...labelStyle,
        color: "#a3b8ff"
      }).setOrigin(0.5);
      this.worldContainer.addAt(exitLbl, 2);
      this.worldLabels.push(exitLbl);
      for (const vent of this.sim.vents) {
        const spr = this.add.image(vent.x, vent.y, "thermal_vent");
        spr.setScale(vent.radius * 2.15 / 256);
        this.worldContainer.addAt(spr, 2);
        this.ventSprites.push(spr);
      }
      this.exitSprite.setPosition(this.sim.exit.x, this.sim.exit.y);
      this.droneSprite.setPosition(this.sim.drone.x, this.sim.drone.y);
    }
    handleOverlayAction() {
      this.audio.unlock();
      this.audio.play("ui_click", 0.55);
      if (this.screen === "title") {
        this.screen = "playing";
        this.score = 0;
        this.loadChamber(0);
      } else if (this.screen === "chamber_clear") {
        this.screen = "playing";
        this.loadChamber(this.currentChamberIdx + 1);
      } else if (this.screen === "victory") {
        this.screen = "playing";
        this.score = 0;
        this.loadChamber(0);
      }
      this.refreshOverlay();
      this.syncWindowState();
    }
    hitRect(px, py, r) {
      return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
    }
    screenToWorld(sx, sy) {
      return {
        x: (sx - this.worldOffsetX) / this.worldScale,
        y: (sy - this.worldOffsetY) / this.worldScale
      };
    }
    updateSliderFromPointer(px, rect, which) {
      const pad = 16;
      const norm = Math.max(0, Math.min(1, (px - (rect.x + pad)) / Math.max(1, rect.w - pad * 2)));
      if (which === "temp") {
        this.sim.setTemperature(norm * 100);
      } else {
        this.sim.setPiston(norm * 100);
      }
    }
    layout() {
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 480 || w < 720;
      const topBarH = compact ? 44 : 52;
      const bottomBarH = compact ? 66 : 78;
      const availW = Math.max(200, w - 16);
      const availH = Math.max(160, h - topBarH - bottomBarH - 8);
      this.worldScale = Math.min(availW / WORLD_W, availH / WORLD_H);
      this.worldOffsetX = (w - WORLD_W * this.worldScale) * 0.5;
      this.worldOffsetY = topBarH + (availH - WORLD_H * this.worldScale) * 0.5 + 4;
      this.worldContainer.setPosition(this.worldOffsetX, this.worldOffsetY);
      this.worldContainer.setScale(this.worldScale);
      const leftSafe = compact ? 58 : 18;
      const topY = topBarH * 0.5;
      const fontSize = compact ? "13px" : "15px";
      for (const txt of [
        this.topChamberText,
        this.topTempText,
        this.topPhaseText,
        this.topPressureText,
        this.topSwarmText
      ]) {
        txt.setFontSize(fontSize);
        txt.setOrigin(0, 0.5);
      }
      const btnW = compact ? 58 : 68;
      const btnH = compact ? 30 : 32;
      this.muteBtnRect = { x: w - 14 - btnW, y: topY - btnH / 2, w: btnW, h: btnH };
      this.resetBtnRect = { x: this.muteBtnRect.x - 8 - btnW, y: topY - btnH / 2, w: btnW, h: btnH };
      this.resetBtnText.setPosition(this.resetBtnRect.x + btnW / 2, topY);
      this.muteBtnText.setPosition(this.muteBtnRect.x + btnW / 2, topY);
      const usableTopW = Math.max(280, this.resetBtnRect.x - leftSafe - 12);
      const colW = usableTopW / 5;
      this.topChamberText.setPosition(leftSafe, topY);
      this.topTempText.setPosition(leftSafe + colW * 1, topY);
      this.topPhaseText.setPosition(leftSafe + colW * 2, topY);
      this.topPressureText.setPosition(leftSafe + colW * 3.05, topY);
      this.topSwarmText.setPosition(leftSafe + colW * 4.1, topY);
      this.objectiveText.setPosition(w / 2, topBarH + (compact ? 11 : 14));
      this.objectiveText.setFontSize(compact ? "11px" : "13px");
      this.hintBannerText.setPosition(w / 2, topBarH + (compact ? 36 : 44));
      const dockPad = compact ? 16 : 36;
      const gap = compact ? 18 : 40;
      const sliderW = Math.min(420, Math.max(180, (w - dockPad * 2 - gap) / 2));
      const totalDockW = sliderW * 2 + gap;
      const dockStartX = (w - totalDockW) / 2;
      const sliderH = compact ? 44 : 46;
      const sliderY = h - bottomBarH + (compact ? 16 : 22);
      this.tempSliderRect = { x: dockStartX, y: sliderY, w: sliderW, h: sliderH };
      this.pistonSliderRect = { x: dockStartX + sliderW + gap, y: sliderY, w: sliderW, h: sliderH };
      this.tempSliderLabel.setPosition(this.tempSliderRect.x + 8, this.tempSliderRect.y - (compact ? 14 : 16));
      this.tempSliderVal.setPosition(this.tempSliderRect.x + sliderW - 8, this.tempSliderRect.y - (compact ? 14 : 16));
      this.pistonSliderLabel.setPosition(this.pistonSliderRect.x + 8, this.pistonSliderRect.y - (compact ? 14 : 16));
      this.pistonSliderVal.setPosition(this.pistonSliderRect.x + sliderW - 8, this.pistonSliderRect.y - (compact ? 14 : 16));
      this.refreshOverlay();
    }
    refreshOverlay() {
      const visible = this.screen !== "playing";
      this.overlayContainer.setVisible(visible);
      if (!visible) return;
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 480 || w < 720;
      const panelW = Math.min(w - 36, compact ? 580 : 640);
      const panelH = Math.min(h - 32, compact ? 296 : 350);
      const px = (w - panelW) / 2;
      const py = (h - panelH) / 2;
      this.overlayBody.setWordWrapWidth(panelW - 48, true);
      this.overlayBgGfx.clear();
      this.overlayBgGfx.fillStyle(330516, 0.62);
      this.overlayBgGfx.fillRect(0, 0, w, h);
      this.overlayBgGfx.fillStyle(594979, 0.92);
      this.overlayBgGfx.fillRoundedRect(px, py, panelW, panelH, 16);
      this.overlayBgGfx.lineStyle(2, 3729663, 0.8);
      this.overlayBgGfx.strokeRoundedRect(px, py, panelW, panelH, 16);
      this.overlayBgGfx.lineStyle(1, 16728200, 0.35);
      this.overlayBgGfx.strokeRoundedRect(px + 5, py + 5, panelW - 10, panelH - 10, 12);
      const ctaW = compact ? 220 : 260;
      const ctaH = compact ? 44 : 50;
      this.overlayCtaRect = {
        x: w / 2 - ctaW / 2,
        y: py + panelH - ctaH - (compact ? 18 : 24),
        w: ctaW,
        h: ctaH
      };
      const ctaColor = this.screen === "victory" ? 3735436 : 3729663;
      this.overlayBgGfx.fillStyle(ctaColor, 1);
      this.overlayBgGfx.fillRoundedRect(
        this.overlayCtaRect.x,
        this.overlayCtaRect.y,
        this.overlayCtaRect.w,
        this.overlayCtaRect.h,
        10
      );
      this.overlayTitle.setFontSize(compact ? "28px" : "38px");
      this.overlaySub.setFontSize(compact ? "13px" : "15px");
      this.overlayBody.setFontSize(compact ? "13px" : "15px");
      this.overlayCtaText.setFontSize(compact ? "16px" : "18px");
      this.overlayTitle.setPosition(w / 2, py + (compact ? 48 : 64));
      this.overlaySub.setPosition(w / 2, py + (compact ? 82 : 104));
      this.overlayBody.setPosition(w / 2, py + (compact ? 148 : 182));
      this.overlayCtaText.setPosition(w / 2, this.overlayCtaRect.y + ctaH / 2);
      if (this.screen === "title") {
        const ctrlText = this.isCoarsePointer ? "Drag inside chamber to steer Nano-Drone \xB7 Slide Heat & Piston below" : "WASD / Arrows or Drag to steer Drone \xB7 Q/E Heat \xB7 Z/C Piston";
        this.overlayTitle.setText("THERMAL PARTICLE BOUNCE");
        this.overlaySub.setText("PARTICLE MOTION & THERMAL ENERGY SANDBOX");
        this.overlayBody.setText(
          `Guide the atomic swarm to the Optical Exit Prism.
COOL (Solid) locks a crystalline lattice bridge across chasms.
HEAT (Gas) + COMPRESS shatters kinetic pressure gates.
` + ctrlText
        );
        this.overlayCtaText.setText("START EXPERIMENT");
      } else if (this.screen === "chamber_clear") {
        this.overlayTitle.setText("PRISM REFRACTION COMPLETE");
        this.overlaySub.setText(`${this.sim.config.name} CLEARED`);
        this.overlayBody.setText(
          `Swarm converted to spectral light in ${this.sim.chamberTime.toFixed(1)}s.
Chamber Score: ${this.score}
Prepare for ${CHAMBERS[this.currentChamberIdx + 1].name}`
        );
        this.overlayCtaText.setText("NEXT CHAMBER");
      } else {
        this.overlayTitle.setText("EXPERIMENT COMPLETE");
        this.overlaySub.setText("ALL 4 REACTION CHAMBERS MASTERED");
        this.overlayBody.setText(
          `Final Score: ${this.score}   \xB7   Best Score: ${this.saveData.bestScore}
You harnessed Solid Lattices, Liquid Flow, Gas Pressure,
and Optical Prism Refraction across every chamber!`
        );
        this.overlayCtaText.setText("PLAY AGAIN");
      }
    }
    update(_time, delta) {
      if (this.isPaused) return;
      const dt = Math.min(delta / 1e3, 0.033);
      const inputDir = { x: 0, y: 0 };
      if (this.screen === "playing") {
        if (this.cursors?.left.isDown || this.keys?.a.isDown) inputDir.x -= 1;
        if (this.cursors?.right.isDown || this.keys?.d.isDown) inputDir.x += 1;
        if (this.cursors?.up.isDown || this.keys?.w.isDown) inputDir.y -= 1;
        if (this.cursors?.down.isDown || this.keys?.s.isDown) inputDir.y += 1;
        const tempRate = 62;
        const pistonRate = 65;
        if (this.keys?.q.isDown) this.sim.setTemperature(this.sim.temperature - tempRate * dt);
        if (this.keys?.e.isDown) this.sim.setTemperature(this.sim.temperature + tempRate * dt);
        if (this.keys?.z.isDown) this.sim.setPiston(this.sim.piston - pistonRate * dt);
        if (this.keys?.c.isDown) this.sim.setPiston(this.sim.piston + pistonRate * dt);
        const pads = navigator.getGamepads?.();
        if (pads) {
          for (const pad of pads) {
            if (!pad) continue;
            if (Math.abs(pad.axes[0] ?? 0) > 0.15) inputDir.x += pad.axes[0];
            if (Math.abs(pad.axes[1] ?? 0) > 0.15) inputDir.y += pad.axes[1];
            if (pad.buttons[4]?.pressed) this.sim.setTemperature(this.sim.temperature - tempRate * dt);
            if (pad.buttons[5]?.pressed) this.sim.setTemperature(this.sim.temperature + tempRate * dt);
            if (pad.buttons[6]?.pressed) this.sim.setPiston(this.sim.piston - pistonRate * dt);
            if (pad.buttons[7]?.pressed) this.sim.setPiston(this.sim.piston + pistonRate * dt);
            break;
          }
        }
      }
      this.sim.step(dt, inputDir, this.pointerWorldTarget, this.screen === "playing");
      this.audio.updateThermalHum(this.sim.temperature, this.screen === "playing");
      if (this.screen === "playing" && this.sim.clearTriggered && !this.clearOverlayShown && this.sim.clearTimer >= 1.55) {
        this.clearOverlayShown = true;
        if (this.currentChamberIdx + 1 < CHAMBERS.length) {
          this.screen = "chamber_clear";
        } else {
          this.screen = "victory";
        }
        this.refreshOverlay();
      }
      this.droneSprite.setPosition(this.sim.drone.x, this.sim.drone.y);
      this.droneSprite.setRotation(this.sim.droneAngle);
      this.exitSprite.setRotation(-this.sim.elapsed * 0.55);
      this.renderWorld();
      this.renderHud();
      this.syncWindowState();
    }
    renderWorld() {
      const back = this.worldBackGfx;
      const mid = this.worldMidGfx;
      const top = this.worldTopGfx;
      back.clear();
      mid.clear();
      top.clear();
      for (const c of this.sim.chasms) {
        back.fillStyle(132620, 0.88);
        back.fillRoundedRect(c.x, c.y, c.w, c.h, 8);
        back.lineStyle(1, 1722470, 0.4);
        for (let sx = c.x + 16; sx < c.x + c.w; sx += 22) {
          back.lineBetween(sx, c.y + 4, sx, c.y + c.h - 4);
        }
        for (let sy = c.y + 16; sy < c.y + c.h; sy += 22) {
          back.lineBetween(c.x + 4, sy, c.x + c.w - 4, sy);
        }
        const rimColor = c.repelFlash > 0.1 ? 16728200 : 2680319;
        back.lineStyle(2.5, rimColor, 0.55 + c.repelFlash * 0.45);
        back.strokeRoundedRect(c.x, c.y, c.w, c.h, 8);
      }
      for (const sw of this.sim.switches) {
        const col = sw.locked ? 3735436 : 3729663;
        back.fillStyle(col, sw.locked ? 0.22 : 0.1);
        back.fillCircle(sw.x, sw.y, sw.radius);
        back.lineStyle(2, col, 0.75);
        back.strokeCircle(sw.x, sw.y, sw.radius);
        if (sw.charge > 0.01) {
          back.lineStyle(5, col, 0.95);
          back.beginPath();
          back.arc(sw.x, sw.y, sw.radius + 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * sw.charge);
          back.strokePath();
        }
      }
      for (const v of this.sim.vents) {
        if (v.state === "warning") {
          const pulse2 = 0.5 + 0.5 * Math.sin(this.sim.elapsed * 22);
          back.lineStyle(2.5, 16743209, 0.35 + pulse2 * 0.55);
          back.strokeCircle(v.x, v.y, v.radius + (v.blastRadius - v.radius) * v.stateProgress);
          back.fillStyle(16734758, 0.14 * pulse2);
          back.fillCircle(v.x, v.y, v.blastRadius * 0.85);
        } else if (v.state === "burst") {
          const fade = 1 - v.stateProgress;
          back.fillStyle(16730652, 0.32 * fade);
          back.fillCircle(v.x, v.y, v.blastRadius * (0.45 + 0.65 * v.stateProgress));
          back.lineStyle(4, 16765243, 0.9 * fade);
          back.strokeCircle(v.x, v.y, v.blastRadius * (0.35 + 0.75 * v.stateProgress));
        }
      }
      for (const w of this.sim.walls) {
        mid.fillStyle(1254973, 0.94);
        mid.fillRoundedRect(w.x, w.y, w.w, w.h, 5);
        mid.lineStyle(2, 3902648, 0.85);
        mid.strokeRoundedRect(w.x, w.y, w.w, w.h, 5);
      }
      for (const g of this.sim.gates) {
        if (g.broken) continue;
        const pct = g.energy / g.maxEnergy;
        const gateCol = g.hitFlash > 0.1 ? 16777215 : pct > 0.5 ? 16728200 : 16747563;
        mid.fillStyle(gateCol, 0.28 + pct * 0.35);
        mid.fillRoundedRect(g.x, g.y, g.w, g.h, 5);
        mid.lineStyle(2.5, gateCol, 0.95);
        mid.strokeRoundedRect(g.x, g.y, g.w, g.h, 5);
        const fillH = (g.h - 8) * pct;
        if (fillH > 1) {
          mid.fillStyle(16765243, 0.9);
          mid.fillRoundedRect(g.x + 4, g.y + g.h - 4 - fillH, g.w - 8, fillH, 3);
        }
      }
      for (const l of this.sim.lasers) {
        if (l.open) continue;
        const flicker = 0.75 + 0.25 * Math.sin(this.sim.elapsed * 18);
        mid.fillStyle(3729663, 0.22 * flicker);
        mid.fillRect(l.x, l.y, l.w, l.h);
        mid.lineStyle(3, 3729663, 0.9 * flicker);
        mid.lineBetween(l.x + l.w / 2, l.y, l.x + l.w / 2, l.y + l.h);
      }
      const px = this.sim.pistonX;
      if (px > CHAMBER_BOUNDS.left + 1) {
        mid.fillStyle(793390, 0.82);
        mid.fillRect(CHAMBER_BOUNDS.left, CHAMBER_BOUNDS.top, px - CHAMBER_BOUNDS.left, CHAMBER_BOUNDS.bottom - CHAMBER_BOUNDS.top);
        mid.lineStyle(6, 1981532, 0.9);
        mid.lineBetween(CHAMBER_BOUNDS.left, 200, px - 8, 200);
        mid.lineBetween(CHAMBER_BOUNDS.left, 448, px - 8, 448);
        mid.lineStyle(2, 3729663, 0.5);
        mid.lineBetween(CHAMBER_BOUNDS.left, 200, px - 8, 200);
        mid.lineBetween(CHAMBER_BOUNDS.left, 448, px - 8, 448);
      }
      const pGlow = this.sim.piston > 5 ? 3729663 : 2912148;
      mid.fillStyle(1454671, 0.96);
      mid.fillRoundedRect(px - 14, CHAMBER_BOUNDS.top, 14, CHAMBER_BOUNDS.bottom - CHAMBER_BOUNDS.top, 4);
      mid.lineStyle(3, pGlow, 0.95);
      mid.lineBetween(px, CHAMBER_BOUNDS.top + 2, px, CHAMBER_BOUNDS.bottom - 2);
      const ex = this.sim.exit;
      const capRatio = Math.min(1, ex.capturedCount / ex.targetCount);
      mid.lineStyle(3, 6061311, 0.45);
      mid.strokeCircle(ex.x, ex.y, ex.radius + 6);
      if (capRatio > 0) {
        mid.lineStyle(5, 3735436, 0.95);
        mid.beginPath();
        mid.arc(ex.x, ex.y, ex.radius + 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * capRatio);
        mid.strokePath();
      }
      const ringCol = tempToColor(this.sim.temperature);
      const pulse = 1 + 0.04 * Math.sin(this.sim.elapsed * 5);
      mid.lineStyle(1.5, ringCol, 0.25);
      mid.strokeCircle(this.sim.drone.x, this.sim.drone.y, 175 * pulse);
      mid.lineStyle(1.5, 3729663, 0.45);
      mid.strokeCircle(this.sim.drone.x, this.sim.drone.y, 38);
      for (const bond of this.sim.bonds) {
        const a = this.sim.atoms[bond.a];
        const b = this.sim.atoms[bond.b];
        const alpha = 0.35 + bond.strength * 0.65;
        mid.lineStyle(3.5, 3729663, alpha * 0.45);
        mid.lineBetween(a.x, a.y, b.x, b.y);
        mid.lineStyle(1.5, 12123135, alpha);
        mid.lineBetween(a.x, a.y, b.x, b.y);
      }
      for (const a of this.sim.atoms) {
        const effTemp = Math.min(100, this.sim.temperature + a.localHeat);
        const col = tempToColor(effTemp);
        if (a.trail.length > 1 && !a.captured) {
          for (let k = 1; k < a.trail.length; k++) {
            const frac = k / a.trail.length;
            mid.lineStyle(Math.max(1.2, a.radius * 0.72 * frac), col, frac * 0.42);
            mid.lineBetween(a.trail[k - 1].x, a.trail[k - 1].y, a.trail[k].x, a.trail[k].y);
          }
        }
        const drawR = a.captured ? a.radius * (1 - a.captureT * 0.55) : a.radius;
        mid.fillStyle(col, a.latticeSupported ? 0.34 : 0.22);
        mid.fillCircle(a.x, a.y, drawR * 1.55);
        mid.fillStyle(col, 0.95);
        mid.fillCircle(a.x, a.y, drawR);
        mid.fillStyle(16777215, 0.8);
        mid.fillCircle(a.x - drawR * 0.3, a.y - drawR * 0.3, drawR * 0.34);
        if (a.latticeSupported && !a.captured) {
          mid.lineStyle(1.6, 13958399, 0.85);
          mid.strokeCircle(a.x, a.y, drawR + 2.5);
        }
      }
      for (const s of this.sim.sparks) {
        const alpha = Math.max(0, s.life / s.maxLife);
        top.fillStyle(s.color, alpha);
        top.fillCircle(s.x, s.y, s.size * alpha);
      }
      if (this.sim.clearTriggered) {
        const flash = Math.max(0, 1 - this.sim.clearTimer * 1.4);
        if (flash > 0) {
          top.fillStyle(16777215, flash * 0.55);
          top.fillCircle(ex.x, ex.y, 40 + this.sim.clearTimer * 260);
        }
        for (const ray of this.sim.rainbowRays) {
          const x2 = ex.x + Math.cos(ray.angle) * ray.length;
          const y2 = ex.y + Math.sin(ray.angle) * ray.length;
          top.lineStyle(ray.width * 1.8, ray.color, 0.25);
          top.lineBetween(ex.x, ex.y, x2, y2);
          top.lineStyle(ray.width * 0.75, ray.color, 0.85);
          top.lineBetween(ex.x, ex.y, x2, y2);
          top.lineStyle(2, 16777215, 0.7);
          top.lineBetween(ex.x, ex.y, x2, y2);
        }
      }
      top.fillStyle(10283263, 0.03);
      top.beginPath();
      top.moveTo(CHAMBER_BOUNDS.left, CHAMBER_BOUNDS.top);
      top.lineTo(CHAMBER_BOUNDS.left + 260, CHAMBER_BOUNDS.top);
      top.lineTo(CHAMBER_BOUNDS.left + 90, CHAMBER_BOUNDS.bottom);
      top.lineTo(CHAMBER_BOUNDS.left, CHAMBER_BOUNDS.bottom);
      top.closePath();
      top.fillPath();
    }
    renderHud() {
      const g = this.hudGfx;
      g.clear();
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 480 || w < 720;
      const topBarH = compact ? 44 : 52;
      const bottomBarH = compact ? 66 : 78;
      g.fillStyle(463134, 0.92);
      g.fillRect(0, 0, w, topBarH);
      g.lineStyle(1.5, 2514046, 0.8);
      g.lineBetween(0, topBarH, w, topBarH);
      g.fillStyle(1057850, 0.95);
      g.fillRoundedRect(this.resetBtnRect.x, this.resetBtnRect.y, this.resetBtnRect.w, this.resetBtnRect.h, 6);
      g.lineStyle(1.2, 3729663, 0.65);
      g.strokeRoundedRect(this.resetBtnRect.x, this.resetBtnRect.y, this.resetBtnRect.w, this.resetBtnRect.h, 6);
      g.fillStyle(1057850, 0.95);
      g.fillRoundedRect(this.muteBtnRect.x, this.muteBtnRect.y, this.muteBtnRect.w, this.muteBtnRect.h, 6);
      g.lineStyle(1.2, this.audio.isMuted() ? 16728200 : 3729663, 0.65);
      g.strokeRoundedRect(this.muteBtnRect.x, this.muteBtnRect.y, this.muteBtnRect.w, this.muteBtnRect.h, 6);
      const phaseColor = this.sim.phase === "SOLID" ? "#38e8ff" : this.sim.phase === "LIQUID" ? "#ffb833" : "#ff4088";
      this.topChamberText.setText(`CHAMBER ${this.currentChamberIdx + 1}/${CHAMBERS.length}`);
      this.topTempText.setText(`TEMP ${tempToKelvin(this.sim.temperature)} K`).setColor(phaseColor);
      this.topPhaseText.setText(`PHASE: ${this.sim.phase}`).setColor(phaseColor);
      this.topPressureText.setText(`PRESSURE ${Math.round(this.sim.pressureKpa)} kPa`);
      this.topSwarmText.setText(`PRISM ${this.sim.exit.capturedCount}/${this.sim.exit.targetCount}`);
      this.objectiveText.setVisible(this.screen === "playing");
      this.objectiveText.setText(this.sim.config.hint);
      if (this.screen === "playing" && this.sim.chasmHintTimer > 0) {
        this.hintBannerText.setText("COOL TO SOLID (< 280 K) TO BRIDGE THE VOID CHASM").setColor("#38e8ff").setVisible(true);
      } else if (this.screen === "playing" && this.sim.gateHintTimer > 0) {
        this.hintBannerText.setText("HEAT TO GAS (> 620 K) + COMPRESS PISTON TO BREAK GATE").setColor("#ff6b8b").setVisible(true);
      } else {
        this.hintBannerText.setVisible(false);
      }
      g.fillStyle(463134, 0.94);
      g.fillRect(0, h - bottomBarH, w, bottomBarH);
      g.lineStyle(1.5, 2514046, 0.8);
      g.lineBetween(0, h - bottomBarH, w, h - bottomBarH);
      this.drawSlider(
        g,
        this.tempSliderRect,
        this.sim.temperature / 100,
        [2680319, 16758835, 16724855],
        tempToColor(this.sim.temperature)
      );
      const keyHintTemp = this.isCoarsePointer ? "" : " [Q / E]";
      this.tempSliderLabel.setText(`THERMAL ENERGY${keyHintTemp}`);
      this.tempSliderVal.setText(`${tempToKelvin(this.sim.temperature)} K \xB7 ${this.sim.phase}`).setColor(phaseColor);
      this.drawSlider(
        g,
        this.pistonSliderRect,
        this.sim.piston / 100,
        [1993610, 3729663, 16758835],
        this.sim.piston > 60 ? 16758835 : 3729663
      );
      const keyHintPiston = this.isCoarsePointer ? "" : " [Z / C]";
      this.pistonSliderLabel.setText(`PISTON COMPRESSION${keyHintPiston}`);
      this.pistonSliderVal.setText(`VOL ${this.sim.getVolumePercent()}%`);
    }
    drawSlider(g, rect, normValue, colors, handleCol) {
      const pad = 16;
      const trackX = rect.x + pad;
      const trackW = rect.w - pad * 2;
      const trackY = rect.y + rect.h * 0.52;
      const trackH = 10;
      g.fillStyle(925748, 1);
      g.fillRoundedRect(rect.x, rect.y + 6, rect.w, rect.h - 12, 10);
      g.lineStyle(1, 2379374, 0.7);
      g.strokeRoundedRect(rect.x, rect.y + 6, rect.w, rect.h - 12, 10);
      const segW = trackW / 3;
      g.fillStyle(colors[0], 0.55);
      g.fillRoundedRect(trackX, trackY - trackH / 2, segW + 2, trackH, 4);
      g.fillStyle(colors[1], 0.55);
      g.fillRect(trackX + segW, trackY - trackH / 2, segW + 2, trackH);
      g.fillStyle(colors[2], 0.55);
      g.fillRoundedRect(trackX + segW * 2, trackY - trackH / 2, segW, trackH, 4);
      const fillW = Math.max(4, trackW * normValue);
      g.fillStyle(handleCol, 0.95);
      g.fillRoundedRect(trackX, trackY - trackH / 2, fillW, trackH, 4);
      const kx = trackX + trackW * normValue;
      g.fillStyle(handleCol, 0.3);
      g.fillCircle(kx, trackY, 17);
      g.fillStyle(463649, 1);
      g.fillCircle(kx, trackY, 12);
      g.lineStyle(2.5, handleCol, 1);
      g.strokeCircle(kx, trackY, 12);
      g.fillStyle(16777215, 0.95);
      g.fillCircle(kx, trackY, 4);
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts?.ready) {
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]);
      } catch {
      }
    }
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      backgroundColor: "#060c15",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [GameScene]
    };
    const game = new import_phaser2.default.Game(config);
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    }
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVV2bHo0NS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvR2FtZVNjZW5lLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvY2hhbWJlcnMudHMiLCAiLi4vc3JjL3BoeXNpY3MudHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEdhbWVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0dhbWVTY2VuZSc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDYwMCkpLFxuICAgICAgXSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBQcm9jZWVkIGV2ZW4gaWYgZm9udCByZWFkaW5lc3MgcmVqZWN0c1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLXJvb3QnLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNjBjMTUnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW0dhbWVTY2VuZV0sXG4gIH07XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4gIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICBpZiAoY2FudmFzKSB7XG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIH0pO1xuICB9XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEF1ZGlvRW5naW5lIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgQ0hBTUJFUl9CT1VORFMsIENIQU1CRVJTLCBXT1JMRF9ILCBXT1JMRF9XIH0gZnJvbSAnLi4vY2hhbWJlcnMnO1xuaW1wb3J0IHsgUGFydGljbGVTaW11bGF0aW9uLCB0ZW1wVG9Db2xvciwgdGVtcFRvS2VsdmluIH0gZnJvbSAnLi4vcGh5c2ljcyc7XG5pbXBvcnQgeyBsb2FkU2F2ZURhdGEsIHBlcnNpc3RTYXZlRGF0YSB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7IEdhbWVIYW5kbGVTdGF0ZSwgR2FtZVNjcmVlbiwgU2F2ZURhdGEsIFZlYzIgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBTbGlkZXJSZWN0IHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBhdWRpbyA9IG5ldyBBdWRpb0VuZ2luZSgpO1xuICBwcml2YXRlIHNpbSE6IFBhcnRpY2xlU2ltdWxhdGlvbjtcbiAgcHJpdmF0ZSBzYXZlRGF0YTogU2F2ZURhdGEgPSB7IGhpZ2hlc3RDaGFtYmVyOiAwLCBiZXN0U2NvcmU6IDAsIG11dGVkOiBmYWxzZSB9O1xuXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBjdXJyZW50Q2hhbWJlcklkeCA9IDA7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGlzUGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgY2xlYXJPdmVybGF5U2hvd24gPSBmYWxzZTtcblxuICAvLyBXb3JsZCBkaXNwbGF5IG9iamVjdHMgKHNjYWxlZCAmIGNlbnRlcmVkIGluc2lkZSB2aWV3cG9ydClcbiAgcHJpdmF0ZSB3b3JsZENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgYmdTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgd29ybGRCYWNrR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHZlbnRTcHJpdGVzOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuICBwcml2YXRlIHdvcmxkTGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG4gIHByaXZhdGUgZXhpdFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB3b3JsZE1pZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkcm9uZVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB3b3JsZFRvcEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB3b3JsZFNjYWxlID0gMTtcbiAgcHJpdmF0ZSB3b3JsZE9mZnNldFggPSAwO1xuICBwcml2YXRlIHdvcmxkT2Zmc2V0WSA9IDA7XG5cbiAgLy8gU2NyZWVuLXNwYWNlIEhVRCBkaXNwbGF5IG9iamVjdHMgKHNjcm9sbEZhY3RvciAwKVxuICBwcml2YXRlIGh1ZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0b3BDaGFtYmVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRvcFRlbXBUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdG9wUGhhc2VUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdG9wUHJlc3N1cmVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdG9wU3dhcm1UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgb2JqZWN0aXZlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGhpbnRCYW5uZXJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSB0ZW1wU2xpZGVyTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0ZW1wU2xpZGVyVmFsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcGlzdG9uU2xpZGVyTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBwaXN0b25TbGlkZXJWYWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIHJlc2V0QnRuUmVjdDogU2xpZGVyUmVjdCA9IHsgeDogMCwgeTogMCwgdzogNjgsIGg6IDMyIH07XG4gIHByaXZhdGUgbXV0ZUJ0blJlY3Q6IFNsaWRlclJlY3QgPSB7IHg6IDAsIHk6IDAsIHc6IDY4LCBoOiAzMiB9O1xuICBwcml2YXRlIHJlc2V0QnRuVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG11dGVCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSB0ZW1wU2xpZGVyUmVjdDogU2xpZGVyUmVjdCA9IHsgeDogMCwgeTogMCwgdzogMjYwLCBoOiA0NCB9O1xuICBwcml2YXRlIHBpc3RvblNsaWRlclJlY3Q6IFNsaWRlclJlY3QgPSB7IHg6IDAsIHk6IDAsIHc6IDI2MCwgaDogNDQgfTtcblxuICAvLyBPdmVybGF5cyAoVGl0bGUsIENoYW1iZXIgQ2xlYXIsIFZpY3RvcnkpXG4gIHByaXZhdGUgb3ZlcmxheUNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgb3ZlcmxheUJnR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG92ZXJsYXlUaXRsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG92ZXJsYXlTdWIhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBvdmVybGF5Qm9keSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG92ZXJsYXlDdGFUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgb3ZlcmxheUN0YVJlY3Q6IFNsaWRlclJlY3QgPSB7IHg6IDAsIHk6IDAsIHc6IDI0MCwgaDogNTIgfTtcblxuICAvLyBJbnB1dCBzdGF0ZVxuICBwcml2YXRlIGN1cnNvcnMhOiBQaGFzZXIuVHlwZXMuSW5wdXQuS2V5Ym9hcmQuQ3Vyc29yS2V5cztcbiAgcHJpdmF0ZSBrZXlzIToge1xuICAgIHc6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgYTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBzOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgcTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBlOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHo6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgYzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICByOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIG06IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgZW50ZXI6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgc3BhY2U6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIH07XG4gIHByaXZhdGUgYWN0aXZlRHJhZzogJ25vbmUnIHwgJ3RlbXAnIHwgJ3Bpc3RvbicgfCAnZHJvbmUnID0gJ25vbmUnO1xuICBwcml2YXRlIHBvaW50ZXJXb3JsZFRhcmdldDogVmVjMiB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGlzQ29hcnNlUG9pbnRlciA9IGZhbHNlO1xuXG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdHYW1lU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjaGFtYmVyX2Zsb29yJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9jaGFtYmVyX2Zsb29yLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbmFub19kcm9uZScsICdhc3NldHMvc3ByaXRlcy9uYW5vX2Ryb25lLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndGhlcm1hbF92ZW50JywgJ2Fzc2V0cy9zcHJpdGVzL3RoZXJtYWxfdmVudC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2V4aXRfcHJpc20nLCAnYXNzZXRzL3Nwcml0ZXMvZXhpdF9wcmlzbS5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgc2luZ2xldG9uIHNjZW5lIHN0YXRlIGNsZWFubHkgb24gcmVzdGFydFxuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLmN1cnJlbnRDaGFtYmVySWR4ID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmlzUGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5jbGVhck92ZXJsYXlTaG93biA9IGZhbHNlO1xuICAgIHRoaXMuYWN0aXZlRHJhZyA9ICdub25lJztcbiAgICB0aGlzLnBvaW50ZXJXb3JsZFRhcmdldCA9IG51bGw7XG4gICAgdGhpcy52ZW50U3ByaXRlcyA9IFtdO1xuICAgIHRoaXMud29ybGRMYWJlbHMgPSBbXTtcblxuICAgIHRoaXMuaXNDb2Fyc2VQb2ludGVyID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKT8ubWF0Y2hlcyA/PyBmYWxzZTtcblxuICAgIHRoaXMuc2ltID0gbmV3IFBhcnRpY2xlU2ltdWxhdGlvbih7XG4gICAgICBvbkNvbGxpZGU6IChpbnRlbnNpdHkpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdjb2xsaWRlJywgMC4xNCArIGludGVuc2l0eSAqIDAuMTgsIDAuODUgKyBNYXRoLnJhbmRvbSgpICogMC40LCA1NSk7XG4gICAgICB9LFxuICAgICAgb25GcmVlemVMb2NrOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnZnJlZXplX2xvY2snLCAwLjQ1LCAxLjAsIDIyMCk7XG4gICAgICB9LFxuICAgICAgb25HYXRlSGl0OiAocHJvZykgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2dhdGVfaGl0JywgMC4zMiwgMC44NSArIHByb2cgKiAwLjUsIDY1KTtcbiAgICAgIH0sXG4gICAgICBvbkdhdGVCcmVhazogKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2dhdGVfYnJlYWsnLCAwLjY1LCAxLjAsIDE1MCk7XG4gICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDIyMCwgMC4wMDgpO1xuICAgICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDI1KTtcbiAgICAgIH0sXG4gICAgICBvblZlbnRXYXJuOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgndmVudF93YXJuJywgMC4zNSwgMS4wLCAzMDApO1xuICAgICAgfSxcbiAgICAgIG9uVmVudEJ1cnN0OiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgndmVudF9idXJzdCcsIDAuNTUsIDEuMCwgMjAwKTtcbiAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTQwLCAwLjAwNCk7XG4gICAgICB9LFxuICAgICAgb25Td2l0Y2hMb2NrOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnc3dpdGNoX2xvY2snLCAwLjU1LCAxLjAsIDE1MCk7XG4gICAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTgpO1xuICAgICAgfSxcbiAgICAgIG9uQ2hhbWJlckNsZWFyOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgncmFpbmJvd19leGl0JywgMC43MiwgMS4wLCAyMDApO1xuICAgICAgICBjb25zdCB0aW1lQm9udXMgPSBNYXRoLm1heCgxMDAsIE1hdGgucm91bmQoNjAwIC0gdGhpcy5zaW0uY2hhbWJlclRpbWUgKiAxMCkpO1xuICAgICAgICB0aGlzLnNjb3JlICs9IDUwMCArIHRpbWVCb251cztcbiAgICAgICAgdGhpcy5zYXZlRGF0YS5oaWdoZXN0Q2hhbWJlciA9IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuaGlnaGVzdENoYW1iZXIsIHRoaXMuY3VycmVudENoYW1iZXJJZHggKyAxKTtcbiAgICAgICAgdGhpcy5zYXZlRGF0YS5iZXN0U2NvcmUgPSBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmJlc3RTY29yZSwgdGhpcy5zY29yZSk7XG4gICAgICAgIHZvaWQgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZURhdGEpO1xuICAgICAgfSxcbiAgICB9KTtcblxuICAgIC8vIEh5ZHJhdGUgc2F2ZWQgc3RhdGUgYXN5bmNocm9ub3VzbHkgd2l0aG91dCBibG9ja2luZyBib290XG4gICAgdm9pZCBsb2FkU2F2ZURhdGEoKS50aGVuKChsb2FkZWQpID0+IHtcbiAgICAgIHRoaXMuc2F2ZURhdGEgPSBsb2FkZWQ7XG4gICAgICB0aGlzLmF1ZGlvLnNldE11dGVkKGxvYWRlZC5tdXRlZCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVMYWJlbCgpO1xuICAgIH0pO1xuXG4gICAgLy8gQnVpbGQgV29ybGQgQ29udGFpbmVyXG4gICAgdGhpcy53b3JsZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLmJnU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoV09STERfVyAvIDIsIFdPUkxEX0ggLyAyLCAnY2hhbWJlcl9mbG9vcicpO1xuICAgIHRoaXMuYmdTcHJpdGUuc2V0RGlzcGxheVNpemUoV09STERfVywgV09STERfSCk7XG4gICAgdGhpcy53b3JsZEJhY2tHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMud29ybGRNaWRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZXhpdFNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDk2MCwgMzI0LCAnZXhpdF9wcmlzbScpO1xuICAgIHRoaXMuZXhpdFNwcml0ZS5zZXRTY2FsZSgwLjQ2KTtcbiAgICB0aGlzLmRyb25lU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMzgwLCAzMjQsICduYW5vX2Ryb25lJyk7XG4gICAgdGhpcy5kcm9uZVNwcml0ZS5zZXRTY2FsZSgwLjI0KTtcbiAgICB0aGlzLndvcmxkVG9wR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkKFtcbiAgICAgIHRoaXMuYmdTcHJpdGUsXG4gICAgICB0aGlzLndvcmxkQmFja0dmeCxcbiAgICAgIHRoaXMuZXhpdFNwcml0ZSxcbiAgICAgIHRoaXMud29ybGRNaWRHZngsXG4gICAgICB0aGlzLmRyb25lU3ByaXRlLFxuICAgICAgdGhpcy53b3JsZFRvcEdmeCxcbiAgICBdKTtcblxuICAgIHRoaXMuc3luY0NoYW1iZXJTcHJpdGVzKCk7XG5cbiAgICAvLyBCdWlsZCBIVURcbiAgICB0aGlzLmh1ZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0U2Nyb2xsRmFjdG9yKDApLnNldERlcHRoKDUwKTtcbiAgICBjb25zdCBmb250ID0gJ0NoYWtyYVBldGNoLCBtb25vc3BhY2UnO1xuXG4gICAgdGhpcy50b3BDaGFtYmVyVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJycsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnQsIGZvbnRTaXplOiAnMTVweCcsIGZvbnRTdHlsZTogJ2JvbGQnLCBjb2xvcjogJyNlNmY3ZmYnLFxuICAgIH0pLnNldFNjcm9sbEZhY3RvcigwKS5zZXREZXB0aCg1NSk7XG5cbiAgICB0aGlzLnRvcFRlbXBUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywge1xuICAgICAgZm9udEZhbWlseTogZm9udCwgZm9udFNpemU6ICcxNXB4JywgZm9udFN0eWxlOiAnYm9sZCcsIGNvbG9yOiAnI2ZmYjgzMycsXG4gICAgfSkuc2V0U2Nyb2xsRmFjdG9yKDApLnNldERlcHRoKDU1KTtcblxuICAgIHRoaXMudG9wUGhhc2VUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywge1xuICAgICAgZm9udEZhbWlseTogZm9udCwgZm9udFNpemU6ICcxNXB4JywgZm9udFN0eWxlOiAnYm9sZCcsIGNvbG9yOiAnIzM4ZThmZicsXG4gICAgfSkuc2V0U2Nyb2xsRmFjdG9yKDApLnNldERlcHRoKDU1KTtcblxuICAgIHRoaXMudG9wUHJlc3N1cmVUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywge1xuICAgICAgZm9udEZhbWlseTogZm9udCwgZm9udFNpemU6ICcxNXB4JywgZm9udFN0eWxlOiAnYm9sZCcsIGNvbG9yOiAnIzljZDhmZicsXG4gICAgfSkuc2V0U2Nyb2xsRmFjdG9yKDApLnNldERlcHRoKDU1KTtcblxuICAgIHRoaXMudG9wU3dhcm1UZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywge1xuICAgICAgZm9udEZhbWlseTogZm9udCwgZm9udFNpemU6ICcxNXB4JywgZm9udFN0eWxlOiAnYm9sZCcsIGNvbG9yOiAnIzcwZmZiYicsXG4gICAgfSkuc2V0U2Nyb2xsRmFjdG9yKDApLnNldERlcHRoKDU1KTtcblxuICAgIHRoaXMucmVzZXRCdG5UZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnUkVTRVQnLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250LCBmb250U2l6ZTogJzEzcHgnLCBmb250U3R5bGU6ICdib2xkJywgY29sb3I6ICcjY2NlZWZmJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41KS5zZXRTY3JvbGxGYWN0b3IoMCkuc2V0RGVwdGgoNTYpO1xuXG4gICAgdGhpcy5tdXRlQnRuVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1NGWCBPTicsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnQsIGZvbnRTaXplOiAnMTNweCcsIGZvbnRTdHlsZTogJ2JvbGQnLCBjb2xvcjogJyNjY2VlZmYnLFxuICAgIH0pLnNldE9yaWdpbigwLjUpLnNldFNjcm9sbEZhY3RvcigwKS5zZXREZXB0aCg1Nik7XG5cbiAgICB0aGlzLm9iamVjdGl2ZVRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250LCBmb250U2l6ZTogJzEzcHgnLCBmb250U3R5bGU6ICdib2xkJywgY29sb3I6ICcjOWVkNmY1JyxcbiAgICAgIHN0cm9rZTogJyMwNDBhMTInLCBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXRTY3JvbGxGYWN0b3IoMCkuc2V0RGVwdGgoNTUpO1xuXG4gICAgdGhpcy5oaW50QmFubmVyVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJycsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnQsIGZvbnRTaXplOiAnMTVweCcsIGZvbnRTdHlsZTogJ2JvbGQnLCBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzBjMWMzMGNjJywgcGFkZGluZzogeyB4OiAxMiwgeTogNSB9LFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0U2Nyb2xsRmFjdG9yKDApLnNldERlcHRoKDU4KS5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMudGVtcFNsaWRlckxhYmVsID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywge1xuICAgICAgZm9udEZhbWlseTogZm9udCwgZm9udFNpemU6ICcxM3B4JywgZm9udFN0eWxlOiAnYm9sZCcsIGNvbG9yOiAnI2Q0ZjFmZicsXG4gICAgfSkuc2V0U2Nyb2xsRmFjdG9yKDApLnNldERlcHRoKDU1KTtcblxuICAgIHRoaXMudGVtcFNsaWRlclZhbCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJycsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnQsIGZvbnRTaXplOiAnMTRweCcsIGZvbnRTdHlsZTogJ2JvbGQnLCBjb2xvcjogJyNmZmI4MzMnLFxuICAgIH0pLnNldE9yaWdpbigxLCAwKS5zZXRTY3JvbGxGYWN0b3IoMCkuc2V0RGVwdGgoNTUpO1xuXG4gICAgdGhpcy5waXN0b25TbGlkZXJMYWJlbCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJycsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnQsIGZvbnRTaXplOiAnMTNweCcsIGZvbnRTdHlsZTogJ2JvbGQnLCBjb2xvcjogJyNkNGYxZmYnLFxuICAgIH0pLnNldFNjcm9sbEZhY3RvcigwKS5zZXREZXB0aCg1NSk7XG5cbiAgICB0aGlzLnBpc3RvblNsaWRlclZhbCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJycsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnQsIGZvbnRTaXplOiAnMTRweCcsIGZvbnRTdHlsZTogJ2JvbGQnLCBjb2xvcjogJyMzOGU4ZmYnLFxuICAgIH0pLnNldE9yaWdpbigxLCAwKS5zZXRTY3JvbGxGYWN0b3IoMCkuc2V0RGVwdGgoNTUpO1xuXG4gICAgLy8gQnVpbGQgT3ZlcmxheSBDb250YWluZXIgKFRpdGxlIC8gQ2hhbWJlciBDbGVhciAvIFZpY3RvcnkpXG4gICAgdGhpcy5vdmVybGF5Q29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDEwMCk7XG4gICAgdGhpcy5vdmVybGF5QmdHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldFNjcm9sbEZhY3RvcigwKTtcbiAgICB0aGlzLm92ZXJsYXlUaXRsZSA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJycsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnQsIGZvbnRTaXplOiAnNDJweCcsIGZvbnRTdHlsZTogJ2JvbGQnLCBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgc3Ryb2tlOiAnIzA2MTMyMicsIHN0cm9rZVRoaWNrbmVzczogNiwgYWxpZ246ICdjZW50ZXInLFxuICAgIH0pLnNldE9yaWdpbigwLjUpLnNldFNjcm9sbEZhY3RvcigwKTtcbiAgICB0aGlzLm92ZXJsYXlTdWIgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250LCBmb250U2l6ZTogJzE2cHgnLCBmb250U3R5bGU6ICdib2xkJywgY29sb3I6ICcjMzhlOGZmJywgYWxpZ246ICdjZW50ZXInLFxuICAgIH0pLnNldE9yaWdpbigwLjUpLnNldFNjcm9sbEZhY3RvcigwKTtcbiAgICB0aGlzLm92ZXJsYXlCb2R5ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywge1xuICAgICAgZm9udEZhbWlseTogZm9udCwgZm9udFNpemU6ICcxNXB4JywgY29sb3I6ICcjY2RlN2Y4JywgYWxpZ246ICdjZW50ZXInLCBsaW5lU3BhY2luZzogNixcbiAgICB9KS5zZXRPcmlnaW4oMC41KS5zZXRTY3JvbGxGYWN0b3IoMCk7XG4gICAgdGhpcy5vdmVybGF5Q3RhVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJycsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnQsIGZvbnRTaXplOiAnMTlweCcsIGZvbnRTdHlsZTogJ2JvbGQnLCBjb2xvcjogJyMwNTExMWUnLFxuICAgIH0pLnNldE9yaWdpbigwLjUpLnNldFNjcm9sbEZhY3RvcigwKTtcblxuICAgIHRoaXMub3ZlcmxheUNvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy5vdmVybGF5QmdHZngsXG4gICAgICB0aGlzLm92ZXJsYXlUaXRsZSxcbiAgICAgIHRoaXMub3ZlcmxheVN1YixcbiAgICAgIHRoaXMub3ZlcmxheUJvZHksXG4gICAgICB0aGlzLm92ZXJsYXlDdGFUZXh0LFxuICAgIF0pO1xuICAgIHRoaXMub3ZlcmxheUNvbnRhaW5lci5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG5cbiAgICAvLyBTZXR1cCBLZXlib2FyZCAmIFBvaW50ZXIgSW5wdXRcbiAgICBpZiAodGhpcy5pbnB1dC5rZXlib2FyZCkge1xuICAgICAgdGhpcy5jdXJzb3JzID0gdGhpcy5pbnB1dC5rZXlib2FyZC5jcmVhdGVDdXJzb3JLZXlzKCk7XG4gICAgICB0aGlzLmtleXMgPSB7XG4gICAgICAgIHc6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5XKSxcbiAgICAgICAgYTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkEpLFxuICAgICAgICBzOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUyksXG4gICAgICAgIGQ6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5EKSxcbiAgICAgICAgcTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlEpLFxuICAgICAgICBlOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRSksXG4gICAgICAgIHo6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5aKSxcbiAgICAgICAgYzogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkMpLFxuICAgICAgICByOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUiksXG4gICAgICAgIG06IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5NKSxcbiAgICAgICAgZW50ZXI6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5FTlRFUiksXG4gICAgICAgIHNwYWNlOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuU1BBQ0UpLFxuICAgICAgfTtcblxuICAgICAgdGhpcy5rZXlzLnIub24oJ2Rvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpX2NsaWNrJywgMC40NSk7XG4gICAgICAgICAgdGhpcy5sb2FkQ2hhbWJlcih0aGlzLmN1cnJlbnRDaGFtYmVySWR4KTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICB0aGlzLmtleXMubS5vbignZG93bicsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgICAgdGhpcy50b2dnbGVNdXRlKCk7XG4gICAgICB9KTtcbiAgICAgIGNvbnN0IHRyaWdnZXJDdGEgPSAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyB8fCB0aGlzLnNjcmVlbiA9PT0gJ2NoYW1iZXJfY2xlYXInIHx8IHRoaXMuc2NyZWVuID09PSAndmljdG9yeScpIHtcbiAgICAgICAgICB0aGlzLmhhbmRsZU92ZXJsYXlBY3Rpb24oKTtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHRoaXMua2V5cy5lbnRlci5vbignZG93bicsIHRyaWdnZXJDdGEpO1xuICAgICAgdGhpcy5rZXlzLnNwYWNlLm9uKCdkb3duJywgdHJpZ2dlckN0YSk7XG4gICAgfVxuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICBpZiAocG9pbnRlci53YXNUb3VjaCkge1xuICAgICAgICB0aGlzLmlzQ29hcnNlUG9pbnRlciA9IHRydWU7XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuaGFuZGxlT3ZlcmxheUFjdGlvbigpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIENoZWNrIHRvcCBIVUQgYnV0dG9uc1xuICAgICAgaWYgKHRoaXMuaGl0UmVjdChwb2ludGVyLngsIHBvaW50ZXIueSwgdGhpcy5yZXNldEJ0blJlY3QpKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgndWlfY2xpY2snLCAwLjQ1KTtcbiAgICAgICAgdGhpcy5sb2FkQ2hhbWJlcih0aGlzLmN1cnJlbnRDaGFtYmVySWR4KTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuaGl0UmVjdChwb2ludGVyLngsIHBvaW50ZXIueSwgdGhpcy5tdXRlQnRuUmVjdCkpIHtcbiAgICAgICAgdGhpcy50b2dnbGVNdXRlKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgYm90dG9tIHNsaWRlcnNcbiAgICAgIGlmICh0aGlzLmhpdFJlY3QocG9pbnRlci54LCBwb2ludGVyLnksIHRoaXMudGVtcFNsaWRlclJlY3QpKSB7XG4gICAgICAgIHRoaXMuYWN0aXZlRHJhZyA9ICd0ZW1wJztcbiAgICAgICAgdGhpcy51cGRhdGVTbGlkZXJGcm9tUG9pbnRlcihwb2ludGVyLngsIHRoaXMudGVtcFNsaWRlclJlY3QsICd0ZW1wJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmhpdFJlY3QocG9pbnRlci54LCBwb2ludGVyLnksIHRoaXMucGlzdG9uU2xpZGVyUmVjdCkpIHtcbiAgICAgICAgdGhpcy5hY3RpdmVEcmFnID0gJ3Bpc3Rvbic7XG4gICAgICAgIHRoaXMudXBkYXRlU2xpZGVyRnJvbVBvaW50ZXIocG9pbnRlci54LCB0aGlzLnBpc3RvblNsaWRlclJlY3QsICdwaXN0b24nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBPdGhlcndpc2Ugc3RlZXIgTmFuby1Ecm9uZSBpbnNpZGUgdGhlIGNoYW1iZXJcbiAgICAgIHRoaXMuYWN0aXZlRHJhZyA9ICdkcm9uZSc7XG4gICAgICB0aGlzLnBvaW50ZXJXb3JsZFRhcmdldCA9IHRoaXMuc2NyZWVuVG9Xb3JsZChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCFwb2ludGVyLmlzRG93bikgcmV0dXJuO1xuICAgICAgaWYgKHRoaXMuYWN0aXZlRHJhZyA9PT0gJ3RlbXAnKSB7XG4gICAgICAgIHRoaXMudXBkYXRlU2xpZGVyRnJvbVBvaW50ZXIocG9pbnRlci54LCB0aGlzLnRlbXBTbGlkZXJSZWN0LCAndGVtcCcpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLmFjdGl2ZURyYWcgPT09ICdwaXN0b24nKSB7XG4gICAgICAgIHRoaXMudXBkYXRlU2xpZGVyRnJvbVBvaW50ZXIocG9pbnRlci54LCB0aGlzLnBpc3RvblNsaWRlclJlY3QsICdwaXN0b24nKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5hY3RpdmVEcmFnID09PSAnZHJvbmUnICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5wb2ludGVyV29ybGRUYXJnZXQgPSB0aGlzLnNjcmVlblRvV29ybGQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgdGhpcy5hY3RpdmVEcmFnID0gJ25vbmUnO1xuICAgICAgdGhpcy5wb2ludGVyV29ybGRUYXJnZXQgPSBudWxsO1xuICAgIH0pO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSBMYXlvdXQgSG9va1xuICAgIHRoaXMucmVzaXplSGFuZGxlciA9ICgpID0+IHRoaXMubGF5b3V0KCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmxheW91dCgpO1xuICAgIHRoaXMucmVmcmVzaE92ZXJsYXkoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHRoaXMuYnVpbGRTdGF0ZVNuYXBzaG90KCksXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgdGhpcy5zaW0uc3RlcChkdCwgeyB4OiAwLCB5OiAwIH0sIG51bGwsIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy5pc1BhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuaXNQYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzZXRUZW1wZXJhdHVyZTogKHY6IG51bWJlcikgPT4ge1xuICAgICAgICB0aGlzLnNpbS5zZXRUZW1wZXJhdHVyZSh2KTtcbiAgICAgICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgICAgIH0sXG4gICAgICBzZXRQaXN0b246ICh2OiBudW1iZXIpID0+IHtcbiAgICAgICAgdGhpcy5zaW0uc2V0UGlzdG9uKHYpO1xuICAgICAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgICAgfSxcbiAgICAgIGxvYWRDaGFtYmVyOiAoaWR4OiBudW1iZXIpID0+IHtcbiAgICAgICAgdGhpcy5sb2FkQ2hhbWJlcihpZHgpO1xuICAgICAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0R2FtZTogKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgICAgIHRoaXMuaGFuZGxlT3ZlcmxheUFjdGlvbigpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU3RhdGVTbmFwc2hvdCgpOiBHYW1lSGFuZGxlU3RhdGUge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogMSxcbiAgICAgIGNoYW1iZXI6IHRoaXMuY3VycmVudENoYW1iZXJJZHggKyAxLFxuICAgICAgdG90YWxDaGFtYmVyczogQ0hBTUJFUlMubGVuZ3RoLFxuICAgICAgdGVtcGVyYXR1cmU6IE1hdGgucm91bmQodGhpcy5zaW0udGVtcGVyYXR1cmUpLFxuICAgICAga2VsdmluOiB0ZW1wVG9LZWx2aW4odGhpcy5zaW0udGVtcGVyYXR1cmUpLFxuICAgICAgcGlzdG9uOiBNYXRoLnJvdW5kKHRoaXMuc2ltLnBpc3RvbiksXG4gICAgICB2b2x1bWVQZXJjZW50OiB0aGlzLnNpbS5nZXRWb2x1bWVQZXJjZW50KCksXG4gICAgICBwcmVzc3VyZUtwYTogTWF0aC5yb3VuZCh0aGlzLnNpbS5wcmVzc3VyZUtwYSksXG4gICAgICBwaGFzZTogdGhpcy5zaW0ucGhhc2UsXG4gICAgICBjYXB0dXJlZDogdGhpcy5zaW0uZXhpdC5jYXB0dXJlZENvdW50LFxuICAgICAgdGFyZ2V0Q2FwdHVyZTogdGhpcy5zaW0uZXhpdC50YXJnZXRDb3VudCxcbiAgICAgIHBsYXllcjogeyB4OiBNYXRoLnJvdW5kKHRoaXMuc2ltLmRyb25lLngpLCB5OiBNYXRoLnJvdW5kKHRoaXMuc2ltLmRyb25lLnkpIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1dpbmRvd1N0YXRlKCk6IHZvaWQge1xuICAgIGlmICh3aW5kb3cuZ2FtZSkge1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUgPSB0aGlzLmJ1aWxkU3RhdGVTbmFwc2hvdCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlTXV0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHRoaXMuc2F2ZURhdGEubXV0ZWQgPSBtdXRlZDtcbiAgICB2b2lkIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmVEYXRhKTtcbiAgICB0aGlzLnVwZGF0ZU11dGVMYWJlbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlTGFiZWwoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZUJ0blRleHQpIHtcbiAgICAgIHRoaXMubXV0ZUJ0blRleHQuc2V0VGV4dCh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdTRlggT0ZGJyA6ICdTRlggT04nKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGxvYWRDaGFtYmVyKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRDaGFtYmVySWR4ID0gKChpbmRleCAlIENIQU1CRVJTLmxlbmd0aCkgKyBDSEFNQkVSUy5sZW5ndGgpICUgQ0hBTUJFUlMubGVuZ3RoO1xuICAgIHRoaXMuc2ltLmxvYWRDaGFtYmVyKHRoaXMuY3VycmVudENoYW1iZXJJZHgpO1xuICAgIHRoaXMuY2xlYXJPdmVybGF5U2hvd24gPSBmYWxzZTtcbiAgICB0aGlzLnN5bmNDaGFtYmVyU3ByaXRlcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jQ2hhbWJlclNwcml0ZXMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBzcHIgb2YgdGhpcy52ZW50U3ByaXRlcykge1xuICAgICAgc3ByLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy52ZW50U3ByaXRlcyA9IFtdO1xuICAgIGZvciAoY29uc3QgbGJsIG9mIHRoaXMud29ybGRMYWJlbHMpIHtcbiAgICAgIGxibC5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMud29ybGRMYWJlbHMgPSBbXTtcblxuICAgIGNvbnN0IGxhYmVsU3R5bGU6IFBoYXNlci5UeXBlcy5HYW1lT2JqZWN0cy5UZXh0LlRleHRTdHlsZSA9IHtcbiAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgbW9ub3NwYWNlJyxcbiAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnIzVjYTljYycsXG4gICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgfTtcblxuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLnNpbS5jaGFzbXMpIHtcbiAgICAgIGNvbnN0IGxibCA9IHRoaXMuYWRkLnRleHQoYy54ICsgYy53IC8gMiwgYy55ICsgYy5oIC0gMTgsICdWT0lEIENIQVNNIFx1MDBCNyBTT0xJRCBMQVRUSUNFIE9OTFknLCB7XG4gICAgICAgIC4uLmxhYmVsU3R5bGUsXG4gICAgICAgIGNvbG9yOiAnIzQ2YzZlOCcsXG4gICAgICB9KS5zZXRPcmlnaW4oMC41KTtcbiAgICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkQXQobGJsLCAyKTtcbiAgICAgIHRoaXMud29ybGRMYWJlbHMucHVzaChsYmwpO1xuICAgIH1cblxuICAgIGZvciAoY29uc3Qgc3cgb2YgdGhpcy5zaW0uc3dpdGNoZXMpIHtcbiAgICAgIGNvbnN0IGxibCA9IHRoaXMuYWRkLnRleHQoc3cueCwgc3cueSArIHN3LnJhZGl1cyArIDE2LCAnU09MSUQgU1dJVENIJywge1xuICAgICAgICAuLi5sYWJlbFN0eWxlLFxuICAgICAgICBjb2xvcjogJyMzOGU4ZmYnLFxuICAgICAgfSkuc2V0T3JpZ2luKDAuNSk7XG4gICAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZEF0KGxibCwgMik7XG4gICAgICB0aGlzLndvcmxkTGFiZWxzLnB1c2gobGJsKTtcbiAgICB9XG5cbiAgICBjb25zdCBleGl0TGJsID0gdGhpcy5hZGQudGV4dCh0aGlzLnNpbS5leGl0LngsIHRoaXMuc2ltLmV4aXQueSArIHRoaXMuc2ltLmV4aXQucmFkaXVzICsgMjAsICdPUFRJQ0FMIFBSSVNNJywge1xuICAgICAgLi4ubGFiZWxTdHlsZSxcbiAgICAgIGNvbG9yOiAnI2EzYjhmZicsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy53b3JsZENvbnRhaW5lci5hZGRBdChleGl0TGJsLCAyKTtcbiAgICB0aGlzLndvcmxkTGFiZWxzLnB1c2goZXhpdExibCk7XG5cbiAgICBmb3IgKGNvbnN0IHZlbnQgb2YgdGhpcy5zaW0udmVudHMpIHtcbiAgICAgIGNvbnN0IHNwciA9IHRoaXMuYWRkLmltYWdlKHZlbnQueCwgdmVudC55LCAndGhlcm1hbF92ZW50Jyk7XG4gICAgICBzcHIuc2V0U2NhbGUoKHZlbnQucmFkaXVzICogMi4xNSkgLyAyNTYpO1xuICAgICAgdGhpcy53b3JsZENvbnRhaW5lci5hZGRBdChzcHIsIDIpO1xuICAgICAgdGhpcy52ZW50U3ByaXRlcy5wdXNoKHNwcik7XG4gICAgfVxuICAgIHRoaXMuZXhpdFNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLnNpbS5leGl0LngsIHRoaXMuc2ltLmV4aXQueSk7XG4gICAgdGhpcy5kcm9uZVNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLnNpbS5kcm9uZS54LCB0aGlzLnNpbS5kcm9uZS55KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlT3ZlcmxheUFjdGlvbigpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgndWlfY2xpY2snLCAwLjU1KTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB0aGlzLnNjb3JlID0gMDtcbiAgICAgIHRoaXMubG9hZENoYW1iZXIoMCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2NoYW1iZXJfY2xlYXInKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHRoaXMubG9hZENoYW1iZXIodGhpcy5jdXJyZW50Q2hhbWJlcklkeCArIDEpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICd2aWN0b3J5Jykge1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB0aGlzLnNjb3JlID0gMDtcbiAgICAgIHRoaXMubG9hZENoYW1iZXIoMCk7XG4gICAgfVxuICAgIHRoaXMucmVmcmVzaE92ZXJsYXkoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoaXRSZWN0KHB4OiBudW1iZXIsIHB5OiBudW1iZXIsIHI6IFNsaWRlclJlY3QpOiBib29sZWFuIHtcbiAgICByZXR1cm4gcHggPj0gci54ICYmIHB4IDw9IHIueCArIHIudyAmJiBweSA+PSByLnkgJiYgcHkgPD0gci55ICsgci5oO1xuICB9XG5cbiAgcHJpdmF0ZSBzY3JlZW5Ub1dvcmxkKHN4OiBudW1iZXIsIHN5OiBudW1iZXIpOiBWZWMyIHtcbiAgICByZXR1cm4ge1xuICAgICAgeDogKHN4IC0gdGhpcy53b3JsZE9mZnNldFgpIC8gdGhpcy53b3JsZFNjYWxlLFxuICAgICAgeTogKHN5IC0gdGhpcy53b3JsZE9mZnNldFkpIC8gdGhpcy53b3JsZFNjYWxlLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVNsaWRlckZyb21Qb2ludGVyKHB4OiBudW1iZXIsIHJlY3Q6IFNsaWRlclJlY3QsIHdoaWNoOiAndGVtcCcgfCAncGlzdG9uJyk6IHZvaWQge1xuICAgIGNvbnN0IHBhZCA9IDE2O1xuICAgIGNvbnN0IG5vcm0gPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCAocHggLSAocmVjdC54ICsgcGFkKSkgLyBNYXRoLm1heCgxLCByZWN0LncgLSBwYWQgKiAyKSkpO1xuICAgIGlmICh3aGljaCA9PT0gJ3RlbXAnKSB7XG4gICAgICB0aGlzLnNpbS5zZXRUZW1wZXJhdHVyZShub3JtICogMTAwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zaW0uc2V0UGlzdG9uKG5vcm0gKiAxMDApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ4MCB8fCB3IDwgNzIwO1xuXG4gICAgY29uc3QgdG9wQmFySCA9IGNvbXBhY3QgPyA0NCA6IDUyO1xuICAgIGNvbnN0IGJvdHRvbUJhckggPSBjb21wYWN0ID8gNjYgOiA3ODtcbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgyMDAsIHcgLSAxNik7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTYwLCBoIC0gdG9wQmFySCAtIGJvdHRvbUJhckggLSA4KTtcblxuICAgIHRoaXMud29ybGRTY2FsZSA9IE1hdGgubWluKGF2YWlsVyAvIFdPUkxEX1csIGF2YWlsSCAvIFdPUkxEX0gpO1xuICAgIHRoaXMud29ybGRPZmZzZXRYID0gKHcgLSBXT1JMRF9XICogdGhpcy53b3JsZFNjYWxlKSAqIDAuNTtcbiAgICB0aGlzLndvcmxkT2Zmc2V0WSA9IHRvcEJhckggKyAoYXZhaWxIIC0gV09STERfSCAqIHRoaXMud29ybGRTY2FsZSkgKiAwLjUgKyA0O1xuXG4gICAgdGhpcy53b3JsZENvbnRhaW5lci5zZXRQb3NpdGlvbih0aGlzLndvcmxkT2Zmc2V0WCwgdGhpcy53b3JsZE9mZnNldFkpO1xuICAgIHRoaXMud29ybGRDb250YWluZXIuc2V0U2NhbGUodGhpcy53b3JsZFNjYWxlKTtcblxuICAgIC8vIFRvcCBIVUQgVGVsZW1ldHJ5IFBvc2l0aW9ucyAobGVhdmluZyB0b3AtbGVmdCBzYWZlIG1hcmdpbiBvbiBjb21wYWN0IHNjcmVlbnMpXG4gICAgY29uc3QgbGVmdFNhZmUgPSBjb21wYWN0ID8gNTggOiAxODtcbiAgICBjb25zdCB0b3BZID0gdG9wQmFySCAqIDAuNTtcbiAgICBjb25zdCBmb250U2l6ZSA9IGNvbXBhY3QgPyAnMTNweCcgOiAnMTVweCc7XG5cbiAgICBmb3IgKGNvbnN0IHR4dCBvZiBbXG4gICAgICB0aGlzLnRvcENoYW1iZXJUZXh0LFxuICAgICAgdGhpcy50b3BUZW1wVGV4dCxcbiAgICAgIHRoaXMudG9wUGhhc2VUZXh0LFxuICAgICAgdGhpcy50b3BQcmVzc3VyZVRleHQsXG4gICAgICB0aGlzLnRvcFN3YXJtVGV4dCxcbiAgICBdKSB7XG4gICAgICB0eHQuc2V0Rm9udFNpemUoZm9udFNpemUpO1xuICAgICAgdHh0LnNldE9yaWdpbigwLCAwLjUpO1xuICAgIH1cblxuICAgIGNvbnN0IGJ0blcgPSBjb21wYWN0ID8gNTggOiA2ODtcbiAgICBjb25zdCBidG5IID0gY29tcGFjdCA/IDMwIDogMzI7XG4gICAgdGhpcy5tdXRlQnRuUmVjdCA9IHsgeDogdyAtIDE0IC0gYnRuVywgeTogdG9wWSAtIGJ0bkggLyAyLCB3OiBidG5XLCBoOiBidG5IIH07XG4gICAgdGhpcy5yZXNldEJ0blJlY3QgPSB7IHg6IHRoaXMubXV0ZUJ0blJlY3QueCAtIDggLSBidG5XLCB5OiB0b3BZIC0gYnRuSCAvIDIsIHc6IGJ0blcsIGg6IGJ0bkggfTtcbiAgICB0aGlzLnJlc2V0QnRuVGV4dC5zZXRQb3NpdGlvbih0aGlzLnJlc2V0QnRuUmVjdC54ICsgYnRuVyAvIDIsIHRvcFkpO1xuICAgIHRoaXMubXV0ZUJ0blRleHQuc2V0UG9zaXRpb24odGhpcy5tdXRlQnRuUmVjdC54ICsgYnRuVyAvIDIsIHRvcFkpO1xuXG4gICAgY29uc3QgdXNhYmxlVG9wVyA9IE1hdGgubWF4KDI4MCwgdGhpcy5yZXNldEJ0blJlY3QueCAtIGxlZnRTYWZlIC0gMTIpO1xuICAgIGNvbnN0IGNvbFcgPSB1c2FibGVUb3BXIC8gNTtcbiAgICB0aGlzLnRvcENoYW1iZXJUZXh0LnNldFBvc2l0aW9uKGxlZnRTYWZlLCB0b3BZKTtcbiAgICB0aGlzLnRvcFRlbXBUZXh0LnNldFBvc2l0aW9uKGxlZnRTYWZlICsgY29sVyAqIDEuMCwgdG9wWSk7XG4gICAgdGhpcy50b3BQaGFzZVRleHQuc2V0UG9zaXRpb24obGVmdFNhZmUgKyBjb2xXICogMi4wLCB0b3BZKTtcbiAgICB0aGlzLnRvcFByZXNzdXJlVGV4dC5zZXRQb3NpdGlvbihsZWZ0U2FmZSArIGNvbFcgKiAzLjA1LCB0b3BZKTtcbiAgICB0aGlzLnRvcFN3YXJtVGV4dC5zZXRQb3NpdGlvbihsZWZ0U2FmZSArIGNvbFcgKiA0LjEsIHRvcFkpO1xuXG4gICAgLy8gT2JqZWN0aXZlICYgZHluYW1pYyBoaW50IGJhbm5lciBpbnNpZGUgdG9wIG9mIGNoYW1iZXIgdmlld1xuICAgIHRoaXMub2JqZWN0aXZlVGV4dC5zZXRQb3NpdGlvbih3IC8gMiwgdG9wQmFySCArIChjb21wYWN0ID8gMTEgOiAxNCkpO1xuICAgIHRoaXMub2JqZWN0aXZlVGV4dC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnKTtcbiAgICB0aGlzLmhpbnRCYW5uZXJUZXh0LnNldFBvc2l0aW9uKHcgLyAyLCB0b3BCYXJIICsgKGNvbXBhY3QgPyAzNiA6IDQ0KSk7XG5cbiAgICAvLyBCb3R0b20gQ29udHJvbCBEb2NrOiBUZW1wZXJhdHVyZSBTbGlkZXIgKGxlZnQpICsgUGlzdG9uIFZvbHVtZSBTbGlkZXIgKHJpZ2h0KVxuICAgIGNvbnN0IGRvY2tQYWQgPSBjb21wYWN0ID8gMTYgOiAzNjtcbiAgICBjb25zdCBnYXAgPSBjb21wYWN0ID8gMTggOiA0MDtcbiAgICBjb25zdCBzbGlkZXJXID0gTWF0aC5taW4oNDIwLCBNYXRoLm1heCgxODAsICh3IC0gZG9ja1BhZCAqIDIgLSBnYXApIC8gMikpO1xuICAgIGNvbnN0IHRvdGFsRG9ja1cgPSBzbGlkZXJXICogMiArIGdhcDtcbiAgICBjb25zdCBkb2NrU3RhcnRYID0gKHcgLSB0b3RhbERvY2tXKSAvIDI7XG4gICAgY29uc3Qgc2xpZGVySCA9IGNvbXBhY3QgPyA0NCA6IDQ2O1xuICAgIGNvbnN0IHNsaWRlclkgPSBoIC0gYm90dG9tQmFySCArIChjb21wYWN0ID8gMTYgOiAyMik7XG5cbiAgICB0aGlzLnRlbXBTbGlkZXJSZWN0ID0geyB4OiBkb2NrU3RhcnRYLCB5OiBzbGlkZXJZLCB3OiBzbGlkZXJXLCBoOiBzbGlkZXJIIH07XG4gICAgdGhpcy5waXN0b25TbGlkZXJSZWN0ID0geyB4OiBkb2NrU3RhcnRYICsgc2xpZGVyVyArIGdhcCwgeTogc2xpZGVyWSwgdzogc2xpZGVyVywgaDogc2xpZGVySCB9O1xuXG4gICAgdGhpcy50ZW1wU2xpZGVyTGFiZWwuc2V0UG9zaXRpb24odGhpcy50ZW1wU2xpZGVyUmVjdC54ICsgOCwgdGhpcy50ZW1wU2xpZGVyUmVjdC55IC0gKGNvbXBhY3QgPyAxNCA6IDE2KSk7XG4gICAgdGhpcy50ZW1wU2xpZGVyVmFsLnNldFBvc2l0aW9uKHRoaXMudGVtcFNsaWRlclJlY3QueCArIHNsaWRlclcgLSA4LCB0aGlzLnRlbXBTbGlkZXJSZWN0LnkgLSAoY29tcGFjdCA/IDE0IDogMTYpKTtcbiAgICB0aGlzLnBpc3RvblNsaWRlckxhYmVsLnNldFBvc2l0aW9uKHRoaXMucGlzdG9uU2xpZGVyUmVjdC54ICsgOCwgdGhpcy5waXN0b25TbGlkZXJSZWN0LnkgLSAoY29tcGFjdCA/IDE0IDogMTYpKTtcbiAgICB0aGlzLnBpc3RvblNsaWRlclZhbC5zZXRQb3NpdGlvbih0aGlzLnBpc3RvblNsaWRlclJlY3QueCArIHNsaWRlclcgLSA4LCB0aGlzLnBpc3RvblNsaWRlclJlY3QueSAtIChjb21wYWN0ID8gMTQgOiAxNikpO1xuXG4gICAgdGhpcy5yZWZyZXNoT3ZlcmxheSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoT3ZlcmxheSgpOiB2b2lkIHtcbiAgICBjb25zdCB2aXNpYmxlID0gdGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJztcbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIuc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgICBpZiAoIXZpc2libGUpIHJldHVybjtcblxuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ4MCB8fCB3IDwgNzIwO1xuXG4gICAgY29uc3QgcGFuZWxXID0gTWF0aC5taW4odyAtIDM2LCBjb21wYWN0ID8gNTgwIDogNjQwKTtcbiAgICBjb25zdCBwYW5lbEggPSBNYXRoLm1pbihoIC0gMzIsIGNvbXBhY3QgPyAyOTYgOiAzNTApO1xuICAgIGNvbnN0IHB4ID0gKHcgLSBwYW5lbFcpIC8gMjtcbiAgICBjb25zdCBweSA9IChoIC0gcGFuZWxIKSAvIDI7XG5cbiAgICB0aGlzLm92ZXJsYXlCb2R5LnNldFdvcmRXcmFwV2lkdGgocGFuZWxXIC0gNDgsIHRydWUpO1xuXG4gICAgdGhpcy5vdmVybGF5QmdHZnguY2xlYXIoKTtcbiAgICAvLyBTb2Z0IGRhcmtlbmVkIGdsYXNzIHZpZ25ldHRlIG92ZXIgbGl2ZSBhbmltYXRlZCBjaGFtYmVyXG4gICAgdGhpcy5vdmVybGF5QmdHZnguZmlsbFN0eWxlKDB4MDUwYjE0LCAwLjYyKTtcbiAgICB0aGlzLm92ZXJsYXlCZ0dmeC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIFNsZWVrIGxhYm9yYXRvcnkgZnJhbWUgY2FyZFxuICAgIHRoaXMub3ZlcmxheUJnR2Z4LmZpbGxTdHlsZSgweDA5MTQyMywgMC45Mik7XG4gICAgdGhpcy5vdmVybGF5QmdHZnguZmlsbFJvdW5kZWRSZWN0KHB4LCBweSwgcGFuZWxXLCBwYW5lbEgsIDE2KTtcbiAgICB0aGlzLm92ZXJsYXlCZ0dmeC5saW5lU3R5bGUoMiwgMHgzOGU4ZmYsIDAuOCk7XG4gICAgdGhpcy5vdmVybGF5QmdHZnguc3Ryb2tlUm91bmRlZFJlY3QocHgsIHB5LCBwYW5lbFcsIHBhbmVsSCwgMTYpO1xuICAgIHRoaXMub3ZlcmxheUJnR2Z4LmxpbmVTdHlsZSgxLCAweGZmNDA4OCwgMC4zNSk7XG4gICAgdGhpcy5vdmVybGF5QmdHZnguc3Ryb2tlUm91bmRlZFJlY3QocHggKyA1LCBweSArIDUsIHBhbmVsVyAtIDEwLCBwYW5lbEggLSAxMCwgMTIpO1xuXG4gICAgLy8gQ1RBIEJ1dHRvblxuICAgIGNvbnN0IGN0YVcgPSBjb21wYWN0ID8gMjIwIDogMjYwO1xuICAgIGNvbnN0IGN0YUggPSBjb21wYWN0ID8gNDQgOiA1MDtcbiAgICB0aGlzLm92ZXJsYXlDdGFSZWN0ID0ge1xuICAgICAgeDogdyAvIDIgLSBjdGFXIC8gMixcbiAgICAgIHk6IHB5ICsgcGFuZWxIIC0gY3RhSCAtIChjb21wYWN0ID8gMTggOiAyNCksXG4gICAgICB3OiBjdGFXLFxuICAgICAgaDogY3RhSCxcbiAgICB9O1xuXG4gICAgY29uc3QgY3RhQ29sb3IgPSB0aGlzLnNjcmVlbiA9PT0gJ3ZpY3RvcnknID8gMHgzOGZmOGMgOiAweDM4ZThmZjtcbiAgICB0aGlzLm92ZXJsYXlCZ0dmeC5maWxsU3R5bGUoY3RhQ29sb3IsIDEpO1xuICAgIHRoaXMub3ZlcmxheUJnR2Z4LmZpbGxSb3VuZGVkUmVjdChcbiAgICAgIHRoaXMub3ZlcmxheUN0YVJlY3QueCxcbiAgICAgIHRoaXMub3ZlcmxheUN0YVJlY3QueSxcbiAgICAgIHRoaXMub3ZlcmxheUN0YVJlY3QudyxcbiAgICAgIHRoaXMub3ZlcmxheUN0YVJlY3QuaCxcbiAgICAgIDEwXG4gICAgKTtcblxuICAgIHRoaXMub3ZlcmxheVRpdGxlLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMjhweCcgOiAnMzhweCcpO1xuICAgIHRoaXMub3ZlcmxheVN1Yi5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnKTtcbiAgICB0aGlzLm92ZXJsYXlCb2R5LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcpO1xuICAgIHRoaXMub3ZlcmxheUN0YVRleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxNnB4JyA6ICcxOHB4Jyk7XG5cbiAgICB0aGlzLm92ZXJsYXlUaXRsZS5zZXRQb3NpdGlvbih3IC8gMiwgcHkgKyAoY29tcGFjdCA/IDQ4IDogNjQpKTtcbiAgICB0aGlzLm92ZXJsYXlTdWIuc2V0UG9zaXRpb24odyAvIDIsIHB5ICsgKGNvbXBhY3QgPyA4MiA6IDEwNCkpO1xuICAgIHRoaXMub3ZlcmxheUJvZHkuc2V0UG9zaXRpb24odyAvIDIsIHB5ICsgKGNvbXBhY3QgPyAxNDggOiAxODIpKTtcbiAgICB0aGlzLm92ZXJsYXlDdGFUZXh0LnNldFBvc2l0aW9uKHcgLyAyLCB0aGlzLm92ZXJsYXlDdGFSZWN0LnkgKyBjdGFIIC8gMik7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIGNvbnN0IGN0cmxUZXh0ID0gdGhpcy5pc0NvYXJzZVBvaW50ZXJcbiAgICAgICAgPyAnRHJhZyBpbnNpZGUgY2hhbWJlciB0byBzdGVlciBOYW5vLURyb25lIFx1MDBCNyBTbGlkZSBIZWF0ICYgUGlzdG9uIGJlbG93J1xuICAgICAgICA6ICdXQVNEIC8gQXJyb3dzIG9yIERyYWcgdG8gc3RlZXIgRHJvbmUgXHUwMEI3IFEvRSBIZWF0IFx1MDBCNyBaL0MgUGlzdG9uJztcbiAgICAgIHRoaXMub3ZlcmxheVRpdGxlLnNldFRleHQoJ1RIRVJNQUwgUEFSVElDTEUgQk9VTkNFJyk7XG4gICAgICB0aGlzLm92ZXJsYXlTdWIuc2V0VGV4dCgnUEFSVElDTEUgTU9USU9OICYgVEhFUk1BTCBFTkVSR1kgU0FOREJPWCcpO1xuICAgICAgdGhpcy5vdmVybGF5Qm9keS5zZXRUZXh0KFxuICAgICAgICBgR3VpZGUgdGhlIGF0b21pYyBzd2FybSB0byB0aGUgT3B0aWNhbCBFeGl0IFByaXNtLlxcbmAgK1xuICAgICAgICBgQ09PTCAoU29saWQpIGxvY2tzIGEgY3J5c3RhbGxpbmUgbGF0dGljZSBicmlkZ2UgYWNyb3NzIGNoYXNtcy5cXG5gICtcbiAgICAgICAgYEhFQVQgKEdhcykgKyBDT01QUkVTUyBzaGF0dGVycyBraW5ldGljIHByZXNzdXJlIGdhdGVzLlxcbmAgK1xuICAgICAgICBjdHJsVGV4dFxuICAgICAgKTtcbiAgICAgIHRoaXMub3ZlcmxheUN0YVRleHQuc2V0VGV4dCgnU1RBUlQgRVhQRVJJTUVOVCcpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdjaGFtYmVyX2NsZWFyJykge1xuICAgICAgdGhpcy5vdmVybGF5VGl0bGUuc2V0VGV4dCgnUFJJU00gUkVGUkFDVElPTiBDT01QTEVURScpO1xuICAgICAgdGhpcy5vdmVybGF5U3ViLnNldFRleHQoYCR7dGhpcy5zaW0uY29uZmlnLm5hbWV9IENMRUFSRURgKTtcbiAgICAgIHRoaXMub3ZlcmxheUJvZHkuc2V0VGV4dChcbiAgICAgICAgYFN3YXJtIGNvbnZlcnRlZCB0byBzcGVjdHJhbCBsaWdodCBpbiAke3RoaXMuc2ltLmNoYW1iZXJUaW1lLnRvRml4ZWQoMSl9cy5cXG5gICtcbiAgICAgICAgYENoYW1iZXIgU2NvcmU6ICR7dGhpcy5zY29yZX1cXG5gICtcbiAgICAgICAgYFByZXBhcmUgZm9yICR7Q0hBTUJFUlNbdGhpcy5jdXJyZW50Q2hhbWJlcklkeCArIDFdLm5hbWV9YFxuICAgICAgKTtcbiAgICAgIHRoaXMub3ZlcmxheUN0YVRleHQuc2V0VGV4dCgnTkVYVCBDSEFNQkVSJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMub3ZlcmxheVRpdGxlLnNldFRleHQoJ0VYUEVSSU1FTlQgQ09NUExFVEUnKTtcbiAgICAgIHRoaXMub3ZlcmxheVN1Yi5zZXRUZXh0KCdBTEwgNCBSRUFDVElPTiBDSEFNQkVSUyBNQVNURVJFRCcpO1xuICAgICAgdGhpcy5vdmVybGF5Qm9keS5zZXRUZXh0KFxuICAgICAgICBgRmluYWwgU2NvcmU6ICR7dGhpcy5zY29yZX0gICBcdTAwQjcgICBCZXN0IFNjb3JlOiAke3RoaXMuc2F2ZURhdGEuYmVzdFNjb3JlfVxcbmAgK1xuICAgICAgICBgWW91IGhhcm5lc3NlZCBTb2xpZCBMYXR0aWNlcywgTGlxdWlkIEZsb3csIEdhcyBQcmVzc3VyZSxcXG5gICtcbiAgICAgICAgYGFuZCBPcHRpY2FsIFByaXNtIFJlZnJhY3Rpb24gYWNyb3NzIGV2ZXJ5IGNoYW1iZXIhYFxuICAgICAgKTtcbiAgICAgIHRoaXMub3ZlcmxheUN0YVRleHQuc2V0VGV4dCgnUExBWSBBR0FJTicpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmlzUGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDMzKTtcblxuICAgIC8vIENvbGxlY3QgZGlyZWN0aW9uYWwgaW5wdXQgKEtleWJvYXJkICsgSGFyZHdhcmUgR2FtZXBhZClcbiAgICBjb25zdCBpbnB1dERpcjogVmVjMiA9IHsgeDogMCwgeTogMCB9O1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBpZiAodGhpcy5jdXJzb3JzPy5sZWZ0LmlzRG93biB8fCB0aGlzLmtleXM/LmEuaXNEb3duKSBpbnB1dERpci54IC09IDE7XG4gICAgICBpZiAodGhpcy5jdXJzb3JzPy5yaWdodC5pc0Rvd24gfHwgdGhpcy5rZXlzPy5kLmlzRG93bikgaW5wdXREaXIueCArPSAxO1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycz8udXAuaXNEb3duIHx8IHRoaXMua2V5cz8udy5pc0Rvd24pIGlucHV0RGlyLnkgLT0gMTtcbiAgICAgIGlmICh0aGlzLmN1cnNvcnM/LmRvd24uaXNEb3duIHx8IHRoaXMua2V5cz8ucy5pc0Rvd24pIGlucHV0RGlyLnkgKz0gMTtcblxuICAgICAgLy8gS2V5Ym9hcmQgVGhlcm1hbCAmIFBpc3RvbiBzaG9ydGN1dHNcbiAgICAgIGNvbnN0IHRlbXBSYXRlID0gNjI7XG4gICAgICBjb25zdCBwaXN0b25SYXRlID0gNjU7XG4gICAgICBpZiAodGhpcy5rZXlzPy5xLmlzRG93bikgdGhpcy5zaW0uc2V0VGVtcGVyYXR1cmUodGhpcy5zaW0udGVtcGVyYXR1cmUgLSB0ZW1wUmF0ZSAqIGR0KTtcbiAgICAgIGlmICh0aGlzLmtleXM/LmUuaXNEb3duKSB0aGlzLnNpbS5zZXRUZW1wZXJhdHVyZSh0aGlzLnNpbS50ZW1wZXJhdHVyZSArIHRlbXBSYXRlICogZHQpO1xuICAgICAgaWYgKHRoaXMua2V5cz8uei5pc0Rvd24pIHRoaXMuc2ltLnNldFBpc3Rvbih0aGlzLnNpbS5waXN0b24gLSBwaXN0b25SYXRlICogZHQpO1xuICAgICAgaWYgKHRoaXMua2V5cz8uYy5pc0Rvd24pIHRoaXMuc2ltLnNldFBpc3Rvbih0aGlzLnNpbS5waXN0b24gKyBwaXN0b25SYXRlICogZHQpO1xuXG4gICAgICAvLyBIYXJkd2FyZSBHYW1lcGFkIHN1cHBvcnRcbiAgICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHM/LigpO1xuICAgICAgaWYgKHBhZHMpIHtcbiAgICAgICAgZm9yIChjb25zdCBwYWQgb2YgcGFkcykge1xuICAgICAgICAgIGlmICghcGFkKSBjb250aW51ZTtcbiAgICAgICAgICBpZiAoTWF0aC5hYnMocGFkLmF4ZXNbMF0gPz8gMCkgPiAwLjE1KSBpbnB1dERpci54ICs9IHBhZC5heGVzWzBdO1xuICAgICAgICAgIGlmIChNYXRoLmFicyhwYWQuYXhlc1sxXSA/PyAwKSA+IDAuMTUpIGlucHV0RGlyLnkgKz0gcGFkLmF4ZXNbMV07XG4gICAgICAgICAgLy8gTDEvUjEgb3IgTFQvUlQgZm9yIHRlbXBlcmF0dXJlICYgcGlzdG9uXG4gICAgICAgICAgaWYgKHBhZC5idXR0b25zWzRdPy5wcmVzc2VkKSB0aGlzLnNpbS5zZXRUZW1wZXJhdHVyZSh0aGlzLnNpbS50ZW1wZXJhdHVyZSAtIHRlbXBSYXRlICogZHQpO1xuICAgICAgICAgIGlmIChwYWQuYnV0dG9uc1s1XT8ucHJlc3NlZCkgdGhpcy5zaW0uc2V0VGVtcGVyYXR1cmUodGhpcy5zaW0udGVtcGVyYXR1cmUgKyB0ZW1wUmF0ZSAqIGR0KTtcbiAgICAgICAgICBpZiAocGFkLmJ1dHRvbnNbNl0/LnByZXNzZWQpIHRoaXMuc2ltLnNldFBpc3Rvbih0aGlzLnNpbS5waXN0b24gLSBwaXN0b25SYXRlICogZHQpO1xuICAgICAgICAgIGlmIChwYWQuYnV0dG9uc1s3XT8ucHJlc3NlZCkgdGhpcy5zaW0uc2V0UGlzdG9uKHRoaXMuc2ltLnBpc3RvbiArIHBpc3RvblJhdGUgKiBkdCk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTdGVwIFBoeXNpY3MgU2ltdWxhdGlvblxuICAgIHRoaXMuc2ltLnN0ZXAoZHQsIGlucHV0RGlyLCB0aGlzLnBvaW50ZXJXb3JsZFRhcmdldCwgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyk7XG4gICAgdGhpcy5hdWRpby51cGRhdGVUaGVybWFsSHVtKHRoaXMuc2ltLnRlbXBlcmF0dXJlLCB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKTtcblxuICAgIC8vIENoZWNrIHJhaW5ib3cgY2FzY2FkZSBmaW5pc2ggLT4gYWR2YW5jZSBvdmVybGF5XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5zaW0uY2xlYXJUcmlnZ2VyZWQgJiYgIXRoaXMuY2xlYXJPdmVybGF5U2hvd24gJiYgdGhpcy5zaW0uY2xlYXJUaW1lciA+PSAxLjU1KSB7XG4gICAgICB0aGlzLmNsZWFyT3ZlcmxheVNob3duID0gdHJ1ZTtcbiAgICAgIGlmICh0aGlzLmN1cnJlbnRDaGFtYmVySWR4ICsgMSA8IENIQU1CRVJTLmxlbmd0aCkge1xuICAgICAgICB0aGlzLnNjcmVlbiA9ICdjaGFtYmVyX2NsZWFyJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc2NyZWVuID0gJ3ZpY3RvcnknO1xuICAgICAgfVxuICAgICAgdGhpcy5yZWZyZXNoT3ZlcmxheSgpO1xuICAgIH1cblxuICAgIC8vIFN5bmMgU3ByaXRlcyAmIFJlbmRlciBMYXllcnNcbiAgICB0aGlzLmRyb25lU3ByaXRlLnNldFBvc2l0aW9uKHRoaXMuc2ltLmRyb25lLngsIHRoaXMuc2ltLmRyb25lLnkpO1xuICAgIHRoaXMuZHJvbmVTcHJpdGUuc2V0Um90YXRpb24odGhpcy5zaW0uZHJvbmVBbmdsZSk7XG4gICAgdGhpcy5leGl0U3ByaXRlLnNldFJvdGF0aW9uKC10aGlzLnNpbS5lbGFwc2VkICogMC41NSk7XG5cbiAgICB0aGlzLnJlbmRlcldvcmxkKCk7XG4gICAgdGhpcy5yZW5kZXJIdWQoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJXb3JsZCgpOiB2b2lkIHtcbiAgICBjb25zdCBiYWNrID0gdGhpcy53b3JsZEJhY2tHZng7XG4gICAgY29uc3QgbWlkID0gdGhpcy53b3JsZE1pZEdmeDtcbiAgICBjb25zdCB0b3AgPSB0aGlzLndvcmxkVG9wR2Z4O1xuICAgIGJhY2suY2xlYXIoKTtcbiAgICBtaWQuY2xlYXIoKTtcbiAgICB0b3AuY2xlYXIoKTtcblxuICAgIC8vIDEuIFZvaWQgQ2hhc21zIChkZWVwIGFieXNzYWwgem9uZSB3aXRoIGNyeXN0YWxsaW5lIHJpbSlcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5zaW0uY2hhc21zKSB7XG4gICAgICBiYWNrLmZpbGxTdHlsZSgweDAyMDYwYywgMC44OCk7XG4gICAgICBiYWNrLmZpbGxSb3VuZGVkUmVjdChjLngsIGMueSwgYy53LCBjLmgsIDgpO1xuXG4gICAgICAvLyBBYnlzc2FsIGRpYWdvbmFsIGhhemFyZCBzdHJpcGVzXG4gICAgICBiYWNrLmxpbmVTdHlsZSgxLCAweDFhNDg2NiwgMC40KTtcbiAgICAgIGZvciAobGV0IHN4ID0gYy54ICsgMTY7IHN4IDwgYy54ICsgYy53OyBzeCArPSAyMikge1xuICAgICAgICBiYWNrLmxpbmVCZXR3ZWVuKHN4LCBjLnkgKyA0LCBzeCwgYy55ICsgYy5oIC0gNCk7XG4gICAgICB9XG4gICAgICBmb3IgKGxldCBzeSA9IGMueSArIDE2OyBzeSA8IGMueSArIGMuaDsgc3kgKz0gMjIpIHtcbiAgICAgICAgYmFjay5saW5lQmV0d2VlbihjLnggKyA0LCBzeSwgYy54ICsgYy53IC0gNCwgc3kpO1xuICAgICAgfVxuXG4gICAgICBjb25zdCByaW1Db2xvciA9IGMucmVwZWxGbGFzaCA+IDAuMSA/IDB4ZmY0MDg4IDogMHgyOGU1ZmY7XG4gICAgICBiYWNrLmxpbmVTdHlsZSgyLjUsIHJpbUNvbG9yLCAwLjU1ICsgYy5yZXBlbEZsYXNoICogMC40NSk7XG4gICAgICBiYWNrLnN0cm9rZVJvdW5kZWRSZWN0KGMueCwgYy55LCBjLncsIGMuaCwgOCk7XG4gICAgfVxuXG4gICAgLy8gMi4gTGF0dGljZSBSZXNvbmFuY2UgU3dpdGNoZXNcbiAgICBmb3IgKGNvbnN0IHN3IG9mIHRoaXMuc2ltLnN3aXRjaGVzKSB7XG4gICAgICBjb25zdCBjb2wgPSBzdy5sb2NrZWQgPyAweDM4ZmY4YyA6IDB4MzhlOGZmO1xuICAgICAgYmFjay5maWxsU3R5bGUoY29sLCBzdy5sb2NrZWQgPyAwLjIyIDogMC4xKTtcbiAgICAgIGJhY2suZmlsbENpcmNsZShzdy54LCBzdy55LCBzdy5yYWRpdXMpO1xuICAgICAgYmFjay5saW5lU3R5bGUoMiwgY29sLCAwLjc1KTtcbiAgICAgIGJhY2suc3Ryb2tlQ2lyY2xlKHN3LngsIHN3LnksIHN3LnJhZGl1cyk7XG5cbiAgICAgIC8vIENoYXJnZSBwcm9ncmVzcyBhcmNcbiAgICAgIGlmIChzdy5jaGFyZ2UgPiAwLjAxKSB7XG4gICAgICAgIGJhY2subGluZVN0eWxlKDUsIGNvbCwgMC45NSk7XG4gICAgICAgIGJhY2suYmVnaW5QYXRoKCk7XG4gICAgICAgIGJhY2suYXJjKHN3LngsIHN3LnksIHN3LnJhZGl1cyArIDUsIC1NYXRoLlBJIC8gMiwgLU1hdGguUEkgLyAyICsgTWF0aC5QSSAqIDIgKiBzdy5jaGFyZ2UpO1xuICAgICAgICBiYWNrLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBUaGVybWFsIFZlbnQgVGVsZWdyYXBocyAmIFBsYXNtYSBCdXJzdHNcbiAgICBmb3IgKGNvbnN0IHYgb2YgdGhpcy5zaW0udmVudHMpIHtcbiAgICAgIGlmICh2LnN0YXRlID09PSAnd2FybmluZycpIHtcbiAgICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLnNpbS5lbGFwc2VkICogMjIpO1xuICAgICAgICBiYWNrLmxpbmVTdHlsZSgyLjUsIDB4ZmY3YjI5LCAwLjM1ICsgcHVsc2UgKiAwLjU1KTtcbiAgICAgICAgYmFjay5zdHJva2VDaXJjbGUodi54LCB2LnksIHYucmFkaXVzICsgKHYuYmxhc3RSYWRpdXMgLSB2LnJhZGl1cykgKiB2LnN0YXRlUHJvZ3Jlc3MpO1xuICAgICAgICBiYWNrLmZpbGxTdHlsZSgweGZmNWEyNiwgMC4xNCAqIHB1bHNlKTtcbiAgICAgICAgYmFjay5maWxsQ2lyY2xlKHYueCwgdi55LCB2LmJsYXN0UmFkaXVzICogMC44NSk7XG4gICAgICB9IGVsc2UgaWYgKHYuc3RhdGUgPT09ICdidXJzdCcpIHtcbiAgICAgICAgY29uc3QgZmFkZSA9IDEgLSB2LnN0YXRlUHJvZ3Jlc3M7XG4gICAgICAgIGJhY2suZmlsbFN0eWxlKDB4ZmY0YTFjLCAwLjMyICogZmFkZSk7XG4gICAgICAgIGJhY2suZmlsbENpcmNsZSh2LngsIHYueSwgdi5ibGFzdFJhZGl1cyAqICgwLjQ1ICsgMC42NSAqIHYuc3RhdGVQcm9ncmVzcykpO1xuICAgICAgICBiYWNrLmxpbmVTdHlsZSg0LCAweGZmZDEzYiwgMC45ICogZmFkZSk7XG4gICAgICAgIGJhY2suc3Ryb2tlQ2lyY2xlKHYueCwgdi55LCB2LmJsYXN0UmFkaXVzICogKDAuMzUgKyAwLjc1ICogdi5zdGF0ZVByb2dyZXNzKSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNC4gQ2hhbWJlciBJbnRlcmlvciBXYWxscyAoc2xlZWsgZ2xhc3Mtc2xhdGUgYmFmZmxlcylcbiAgICBmb3IgKGNvbnN0IHcgb2YgdGhpcy5zaW0ud2FsbHMpIHtcbiAgICAgIG1pZC5maWxsU3R5bGUoMHgxMzI2M2QsIDAuOTQpO1xuICAgICAgbWlkLmZpbGxSb3VuZGVkUmVjdCh3LngsIHcueSwgdy53LCB3LmgsIDUpO1xuICAgICAgbWlkLmxpbmVTdHlsZSgyLCAweDNiOGNiOCwgMC44NSk7XG4gICAgICBtaWQuc3Ryb2tlUm91bmRlZFJlY3Qody54LCB3LnksIHcudywgdy5oLCA1KTtcbiAgICB9XG5cbiAgICAvLyA1LiBLaW5ldGljIFByZXNzdXJlIEdhdGVzXG4gICAgZm9yIChjb25zdCBnIG9mIHRoaXMuc2ltLmdhdGVzKSB7XG4gICAgICBpZiAoZy5icm9rZW4pIGNvbnRpbnVlO1xuICAgICAgY29uc3QgcGN0ID0gZy5lbmVyZ3kgLyBnLm1heEVuZXJneTtcbiAgICAgIGNvbnN0IGdhdGVDb2wgPSBnLmhpdEZsYXNoID4gMC4xID8gMHhmZmZmZmYgOiBwY3QgPiAwLjUgPyAweGZmNDA4OCA6IDB4ZmY4YzJiO1xuICAgICAgbWlkLmZpbGxTdHlsZShnYXRlQ29sLCAwLjI4ICsgcGN0ICogMC4zNSk7XG4gICAgICBtaWQuZmlsbFJvdW5kZWRSZWN0KGcueCwgZy55LCBnLncsIGcuaCwgNSk7XG4gICAgICBtaWQubGluZVN0eWxlKDIuNSwgZ2F0ZUNvbCwgMC45NSk7XG4gICAgICBtaWQuc3Ryb2tlUm91bmRlZFJlY3QoZy54LCBnLnksIGcudywgZy5oLCA1KTtcblxuICAgICAgLy8gSW50ZXJuYWwga2luZXRpYyBlbmVyZ3kgY2hhcmdlIGJhclxuICAgICAgY29uc3QgZmlsbEggPSAoZy5oIC0gOCkgKiBwY3Q7XG4gICAgICBpZiAoZmlsbEggPiAxKSB7XG4gICAgICAgIG1pZC5maWxsU3R5bGUoMHhmZmQxM2IsIDAuOSk7XG4gICAgICAgIG1pZC5maWxsUm91bmRlZFJlY3QoZy54ICsgNCwgZy55ICsgZy5oIC0gNCAtIGZpbGxILCBnLncgLSA4LCBmaWxsSCwgMyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNi4gTGFzZXIgTG9ja3MgKGxpbmtlZCB0byBMYXR0aWNlIFN3aXRjaGVzKVxuICAgIGZvciAoY29uc3QgbCBvZiB0aGlzLnNpbS5sYXNlcnMpIHtcbiAgICAgIGlmIChsLm9wZW4pIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZmxpY2tlciA9IDAuNzUgKyAwLjI1ICogTWF0aC5zaW4odGhpcy5zaW0uZWxhcHNlZCAqIDE4KTtcbiAgICAgIG1pZC5maWxsU3R5bGUoMHgzOGU4ZmYsIDAuMjIgKiBmbGlja2VyKTtcbiAgICAgIG1pZC5maWxsUmVjdChsLngsIGwueSwgbC53LCBsLmgpO1xuICAgICAgbWlkLmxpbmVTdHlsZSgzLCAweDM4ZThmZiwgMC45ICogZmxpY2tlcik7XG4gICAgICBtaWQubGluZUJldHdlZW4obC54ICsgbC53IC8gMiwgbC55LCBsLnggKyBsLncgLyAyLCBsLnkgKyBsLmgpO1xuICAgIH1cblxuICAgIC8vIDcuIE1vdmFibGUgSHlkcmF1bGljIFBpc3RvbiBXYWxsIChsZWZ0IHNpZGUpXG4gICAgY29uc3QgcHggPSB0aGlzLnNpbS5waXN0b25YO1xuICAgIGlmIChweCA+IENIQU1CRVJfQk9VTkRTLmxlZnQgKyAxKSB7XG4gICAgICBtaWQuZmlsbFN0eWxlKDB4MGMxYjJlLCAwLjgyKTtcbiAgICAgIG1pZC5maWxsUmVjdChDSEFNQkVSX0JPVU5EUy5sZWZ0LCBDSEFNQkVSX0JPVU5EUy50b3AsIHB4IC0gQ0hBTUJFUl9CT1VORFMubGVmdCwgQ0hBTUJFUl9CT1VORFMuYm90dG9tIC0gQ0hBTUJFUl9CT1VORFMudG9wKTtcbiAgICAgIC8vIEh5ZHJhdWxpYyBzdHJ1dHNcbiAgICAgIG1pZC5saW5lU3R5bGUoNiwgMHgxZTNjNWMsIDAuOSk7XG4gICAgICBtaWQubGluZUJldHdlZW4oQ0hBTUJFUl9CT1VORFMubGVmdCwgMjAwLCBweCAtIDgsIDIwMCk7XG4gICAgICBtaWQubGluZUJldHdlZW4oQ0hBTUJFUl9CT1VORFMubGVmdCwgNDQ4LCBweCAtIDgsIDQ0OCk7XG4gICAgICBtaWQubGluZVN0eWxlKDIsIDB4MzhlOGZmLCAwLjUpO1xuICAgICAgbWlkLmxpbmVCZXR3ZWVuKENIQU1CRVJfQk9VTkRTLmxlZnQsIDIwMCwgcHggLSA4LCAyMDApO1xuICAgICAgbWlkLmxpbmVCZXR3ZWVuKENIQU1CRVJfQk9VTkRTLmxlZnQsIDQ0OCwgcHggLSA4LCA0NDgpO1xuICAgIH1cbiAgICAvLyBHbG93aW5nIHBpc3RvbiBjb21wcmVzc2lvbiBmYWNlXG4gICAgY29uc3QgcEdsb3cgPSB0aGlzLnNpbS5waXN0b24gPiA1ID8gMHgzOGU4ZmYgOiAweDJjNmY5NDtcbiAgICBtaWQuZmlsbFN0eWxlKDB4MTYzMjRmLCAwLjk2KTtcbiAgICBtaWQuZmlsbFJvdW5kZWRSZWN0KHB4IC0gMTQsIENIQU1CRVJfQk9VTkRTLnRvcCwgMTQsIENIQU1CRVJfQk9VTkRTLmJvdHRvbSAtIENIQU1CRVJfQk9VTkRTLnRvcCwgNCk7XG4gICAgbWlkLmxpbmVTdHlsZSgzLCBwR2xvdywgMC45NSk7XG4gICAgbWlkLmxpbmVCZXR3ZWVuKHB4LCBDSEFNQkVSX0JPVU5EUy50b3AgKyAyLCBweCwgQ0hBTUJFUl9CT1VORFMuYm90dG9tIC0gMik7XG5cbiAgICAvLyA4LiBPcHRpY2FsIEV4aXQgUHJpc20gUmluZyAmIENhcHR1cmUgUHJvZ3Jlc3NcbiAgICBjb25zdCBleCA9IHRoaXMuc2ltLmV4aXQ7XG4gICAgY29uc3QgY2FwUmF0aW8gPSBNYXRoLm1pbigxLCBleC5jYXB0dXJlZENvdW50IC8gZXgudGFyZ2V0Q291bnQpO1xuICAgIG1pZC5saW5lU3R5bGUoMywgMHg1YzdjZmYsIDAuNDUpO1xuICAgIG1pZC5zdHJva2VDaXJjbGUoZXgueCwgZXgueSwgZXgucmFkaXVzICsgNik7XG4gICAgaWYgKGNhcFJhdGlvID4gMCkge1xuICAgICAgbWlkLmxpbmVTdHlsZSg1LCAweDM4ZmY4YywgMC45NSk7XG4gICAgICBtaWQuYmVnaW5QYXRoKCk7XG4gICAgICBtaWQuYXJjKGV4LngsIGV4LnksIGV4LnJhZGl1cyArIDYsIC1NYXRoLlBJIC8gMiwgLU1hdGguUEkgLyAyICsgTWF0aC5QSSAqIDIgKiBjYXBSYXRpbyk7XG4gICAgICBtaWQuc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIDkuIE5hbm8tRHJvbmUgTWFnbmV0aWMgU2hlcGhlcmQgUmluZ1xuICAgIGNvbnN0IHJpbmdDb2wgPSB0ZW1wVG9Db2xvcih0aGlzLnNpbS50ZW1wZXJhdHVyZSk7XG4gICAgY29uc3QgcHVsc2UgPSAxICsgMC4wNCAqIE1hdGguc2luKHRoaXMuc2ltLmVsYXBzZWQgKiA1KTtcbiAgICBtaWQubGluZVN0eWxlKDEuNSwgcmluZ0NvbCwgMC4yNSk7XG4gICAgbWlkLnN0cm9rZUNpcmNsZSh0aGlzLnNpbS5kcm9uZS54LCB0aGlzLnNpbS5kcm9uZS55LCAxNzUgKiBwdWxzZSk7XG4gICAgbWlkLmxpbmVTdHlsZSgxLjUsIDB4MzhlOGZmLCAwLjQ1KTtcbiAgICBtaWQuc3Ryb2tlQ2lyY2xlKHRoaXMuc2ltLmRyb25lLngsIHRoaXMuc2ltLmRyb25lLnksIDM4KTtcblxuICAgIC8vIDEwLiBDcnlzdGFsbGluZSBMYXR0aWNlIEJvbmRzIChTb2xpZCBQaGFzZSlcbiAgICBmb3IgKGNvbnN0IGJvbmQgb2YgdGhpcy5zaW0uYm9uZHMpIHtcbiAgICAgIGNvbnN0IGEgPSB0aGlzLnNpbS5hdG9tc1tib25kLmFdO1xuICAgICAgY29uc3QgYiA9IHRoaXMuc2ltLmF0b21zW2JvbmQuYl07XG4gICAgICBjb25zdCBhbHBoYSA9IDAuMzUgKyBib25kLnN0cmVuZ3RoICogMC42NTtcbiAgICAgIG1pZC5saW5lU3R5bGUoMy41LCAweDM4ZThmZiwgYWxwaGEgKiAwLjQ1KTtcbiAgICAgIG1pZC5saW5lQmV0d2VlbihhLngsIGEueSwgYi54LCBiLnkpO1xuICAgICAgbWlkLmxpbmVTdHlsZSgxLjUsIDB4YjhmYmZmLCBhbHBoYSk7XG4gICAgICBtaWQubGluZUJldHdlZW4oYS54LCBhLnksIGIueCwgYi55KTtcbiAgICB9XG5cbiAgICAvLyAxMS4gQXRvbSBLaW5ldGljIFRyYWlscyAmIFRlbXBlcmF0dXJlLU1hcHBlZCBTcGhlcmVzXG4gICAgZm9yIChjb25zdCBhIG9mIHRoaXMuc2ltLmF0b21zKSB7XG4gICAgICBjb25zdCBlZmZUZW1wID0gTWF0aC5taW4oMTAwLCB0aGlzLnNpbS50ZW1wZXJhdHVyZSArIGEubG9jYWxIZWF0KTtcbiAgICAgIGNvbnN0IGNvbCA9IHRlbXBUb0NvbG9yKGVmZlRlbXApO1xuXG4gICAgICAvLyBLaW5ldGljIG1vdGlvbiB0cmFpbFxuICAgICAgaWYgKGEudHJhaWwubGVuZ3RoID4gMSAmJiAhYS5jYXB0dXJlZCkge1xuICAgICAgICBmb3IgKGxldCBrID0gMTsgayA8IGEudHJhaWwubGVuZ3RoOyBrKyspIHtcbiAgICAgICAgICBjb25zdCBmcmFjID0gayAvIGEudHJhaWwubGVuZ3RoO1xuICAgICAgICAgIG1pZC5saW5lU3R5bGUoTWF0aC5tYXgoMS4yLCBhLnJhZGl1cyAqIDAuNzIgKiBmcmFjKSwgY29sLCBmcmFjICogMC40Mik7XG4gICAgICAgICAgbWlkLmxpbmVCZXR3ZWVuKGEudHJhaWxbayAtIDFdLngsIGEudHJhaWxbayAtIDFdLnksIGEudHJhaWxba10ueCwgYS50cmFpbFtrXS55KTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBjb25zdCBkcmF3UiA9IGEuY2FwdHVyZWQgPyBhLnJhZGl1cyAqICgxIC0gYS5jYXB0dXJlVCAqIDAuNTUpIDogYS5yYWRpdXM7XG4gICAgICAvLyBPdXRlciBuZW9uIGhhbG9cbiAgICAgIG1pZC5maWxsU3R5bGUoY29sLCBhLmxhdHRpY2VTdXBwb3J0ZWQgPyAwLjM0IDogMC4yMik7XG4gICAgICBtaWQuZmlsbENpcmNsZShhLngsIGEueSwgZHJhd1IgKiAxLjU1KTtcbiAgICAgIC8vIE1haW4gc3BoZXJlIGJvZHlcbiAgICAgIG1pZC5maWxsU3R5bGUoY29sLCAwLjk1KTtcbiAgICAgIG1pZC5maWxsQ2lyY2xlKGEueCwgYS55LCBkcmF3Uik7XG4gICAgICAvLyBDcmlzcCBzcGVjdWxhciBoaWdobGlnaHRcbiAgICAgIG1pZC5maWxsU3R5bGUoMHhmZmZmZmYsIDAuOCk7XG4gICAgICBtaWQuZmlsbENpcmNsZShhLnggLSBkcmF3UiAqIDAuMywgYS55IC0gZHJhd1IgKiAwLjMsIGRyYXdSICogMC4zNCk7XG5cbiAgICAgIC8vIEhleGFnb25hbCBjcnlzdGFsIHJpbSB3aGVuIGxhdHRpY2UtbG9ja2VkXG4gICAgICBpZiAoYS5sYXR0aWNlU3VwcG9ydGVkICYmICFhLmNhcHR1cmVkKSB7XG4gICAgICAgIG1pZC5saW5lU3R5bGUoMS42LCAweGQ0ZmNmZiwgMC44NSk7XG4gICAgICAgIG1pZC5zdHJva2VDaXJjbGUoYS54LCBhLnksIGRyYXdSICsgMi41KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAxMi4gU3BhcmtzXG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc2ltLnNwYXJrcykge1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCBzLmxpZmUgLyBzLm1heExpZmUpO1xuICAgICAgdG9wLmZpbGxTdHlsZShzLmNvbG9yLCBhbHBoYSk7XG4gICAgICB0b3AuZmlsbENpcmNsZShzLngsIHMueSwgcy5zaXplICogYWxwaGEpO1xuICAgIH1cblxuICAgIC8vIDEzLiBSYWluYm93IExpZ2h0IFJlZnJhY3Rpb24gQ2FzY2FkZSBvbiBDaGFtYmVyIEV4aXQhXG4gICAgaWYgKHRoaXMuc2ltLmNsZWFyVHJpZ2dlcmVkKSB7XG4gICAgICBjb25zdCBmbGFzaCA9IE1hdGgubWF4KDAsIDEgLSB0aGlzLnNpbS5jbGVhclRpbWVyICogMS40KTtcbiAgICAgIGlmIChmbGFzaCA+IDApIHtcbiAgICAgICAgdG9wLmZpbGxTdHlsZSgweGZmZmZmZiwgZmxhc2ggKiAwLjU1KTtcbiAgICAgICAgdG9wLmZpbGxDaXJjbGUoZXgueCwgZXgueSwgNDAgKyB0aGlzLnNpbS5jbGVhclRpbWVyICogMjYwKTtcbiAgICAgIH1cbiAgICAgIGZvciAoY29uc3QgcmF5IG9mIHRoaXMuc2ltLnJhaW5ib3dSYXlzKSB7XG4gICAgICAgIGNvbnN0IHgyID0gZXgueCArIE1hdGguY29zKHJheS5hbmdsZSkgKiByYXkubGVuZ3RoO1xuICAgICAgICBjb25zdCB5MiA9IGV4LnkgKyBNYXRoLnNpbihyYXkuYW5nbGUpICogcmF5Lmxlbmd0aDtcbiAgICAgICAgdG9wLmxpbmVTdHlsZShyYXkud2lkdGggKiAxLjgsIHJheS5jb2xvciwgMC4yNSk7XG4gICAgICAgIHRvcC5saW5lQmV0d2VlbihleC54LCBleC55LCB4MiwgeTIpO1xuICAgICAgICB0b3AubGluZVN0eWxlKHJheS53aWR0aCAqIDAuNzUsIHJheS5jb2xvciwgMC44NSk7XG4gICAgICAgIHRvcC5saW5lQmV0d2VlbihleC54LCBleC55LCB4MiwgeTIpO1xuICAgICAgICB0b3AubGluZVN0eWxlKDIsIDB4ZmZmZmZmLCAwLjcpO1xuICAgICAgICB0b3AubGluZUJldHdlZW4oZXgueCwgZXgueSwgeDIsIHkyKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAxNC4gU3VidGxlIEdsYXNzIENoYW1iZXIgRGlhZ29uYWwgUmVmbGVjdGlvbiBTaGVlblxuICAgIHRvcC5maWxsU3R5bGUoMHg5Y2U4ZmYsIDAuMDMpO1xuICAgIHRvcC5iZWdpblBhdGgoKTtcbiAgICB0b3AubW92ZVRvKENIQU1CRVJfQk9VTkRTLmxlZnQsIENIQU1CRVJfQk9VTkRTLnRvcCk7XG4gICAgdG9wLmxpbmVUbyhDSEFNQkVSX0JPVU5EUy5sZWZ0ICsgMjYwLCBDSEFNQkVSX0JPVU5EUy50b3ApO1xuICAgIHRvcC5saW5lVG8oQ0hBTUJFUl9CT1VORFMubGVmdCArIDkwLCBDSEFNQkVSX0JPVU5EUy5ib3R0b20pO1xuICAgIHRvcC5saW5lVG8oQ0hBTUJFUl9CT1VORFMubGVmdCwgQ0hBTUJFUl9CT1VORFMuYm90dG9tKTtcbiAgICB0b3AuY2xvc2VQYXRoKCk7XG4gICAgdG9wLmZpbGxQYXRoKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckh1ZCgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5odWRHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDgwIHx8IHcgPCA3MjA7XG4gICAgY29uc3QgdG9wQmFySCA9IGNvbXBhY3QgPyA0NCA6IDUyO1xuICAgIGNvbnN0IGJvdHRvbUJhckggPSBjb21wYWN0ID8gNjYgOiA3ODtcblxuICAgIC8vIFRvcCBUZWxlbWV0cnkgUGxhdGVcbiAgICBnLmZpbGxTdHlsZSgweDA3MTExZSwgMC45Mik7XG4gICAgZy5maWxsUmVjdCgwLCAwLCB3LCB0b3BCYXJIKTtcbiAgICBnLmxpbmVTdHlsZSgxLjUsIDB4MjY1YzdlLCAwLjgpO1xuICAgIGcubGluZUJldHdlZW4oMCwgdG9wQmFySCwgdywgdG9wQmFySCk7XG5cbiAgICAvLyBUb3AgQWN0aW9uIEJ1dHRvbnMgKFJFU0VUICYgU0ZYKVxuICAgIGcuZmlsbFN0eWxlKDB4MTAyNDNhLCAwLjk1KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCh0aGlzLnJlc2V0QnRuUmVjdC54LCB0aGlzLnJlc2V0QnRuUmVjdC55LCB0aGlzLnJlc2V0QnRuUmVjdC53LCB0aGlzLnJlc2V0QnRuUmVjdC5oLCA2KTtcbiAgICBnLmxpbmVTdHlsZSgxLjIsIDB4MzhlOGZmLCAwLjY1KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHRoaXMucmVzZXRCdG5SZWN0LngsIHRoaXMucmVzZXRCdG5SZWN0LnksIHRoaXMucmVzZXRCdG5SZWN0LncsIHRoaXMucmVzZXRCdG5SZWN0LmgsIDYpO1xuXG4gICAgZy5maWxsU3R5bGUoMHgxMDI0M2EsIDAuOTUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHRoaXMubXV0ZUJ0blJlY3QueCwgdGhpcy5tdXRlQnRuUmVjdC55LCB0aGlzLm11dGVCdG5SZWN0LncsIHRoaXMubXV0ZUJ0blJlY3QuaCwgNik7XG4gICAgZy5saW5lU3R5bGUoMS4yLCB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/IDB4ZmY0MDg4IDogMHgzOGU4ZmYsIDAuNjUpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QodGhpcy5tdXRlQnRuUmVjdC54LCB0aGlzLm11dGVCdG5SZWN0LnksIHRoaXMubXV0ZUJ0blJlY3QudywgdGhpcy5tdXRlQnRuUmVjdC5oLCA2KTtcblxuICAgIC8vIFVwZGF0ZSBUZWxlbWV0cnkgVGV4dHNcbiAgICBjb25zdCBwaGFzZUNvbG9yID1cbiAgICAgIHRoaXMuc2ltLnBoYXNlID09PSAnU09MSUQnID8gJyMzOGU4ZmYnIDogdGhpcy5zaW0ucGhhc2UgPT09ICdMSVFVSUQnID8gJyNmZmI4MzMnIDogJyNmZjQwODgnO1xuXG4gICAgdGhpcy50b3BDaGFtYmVyVGV4dC5zZXRUZXh0KGBDSEFNQkVSICR7dGhpcy5jdXJyZW50Q2hhbWJlcklkeCArIDF9LyR7Q0hBTUJFUlMubGVuZ3RofWApO1xuICAgIHRoaXMudG9wVGVtcFRleHQuc2V0VGV4dChgVEVNUCAke3RlbXBUb0tlbHZpbih0aGlzLnNpbS50ZW1wZXJhdHVyZSl9IEtgKS5zZXRDb2xvcihwaGFzZUNvbG9yKTtcbiAgICB0aGlzLnRvcFBoYXNlVGV4dC5zZXRUZXh0KGBQSEFTRTogJHt0aGlzLnNpbS5waGFzZX1gKS5zZXRDb2xvcihwaGFzZUNvbG9yKTtcbiAgICB0aGlzLnRvcFByZXNzdXJlVGV4dC5zZXRUZXh0KGBQUkVTU1VSRSAke01hdGgucm91bmQodGhpcy5zaW0ucHJlc3N1cmVLcGEpfSBrUGFgKTtcbiAgICB0aGlzLnRvcFN3YXJtVGV4dC5zZXRUZXh0KGBQUklTTSAke3RoaXMuc2ltLmV4aXQuY2FwdHVyZWRDb3VudH0vJHt0aGlzLnNpbS5leGl0LnRhcmdldENvdW50fWApO1xuXG4gICAgdGhpcy5vYmplY3RpdmVUZXh0LnNldFZpc2libGUodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyk7XG4gICAgdGhpcy5vYmplY3RpdmVUZXh0LnNldFRleHQodGhpcy5zaW0uY29uZmlnLmhpbnQpO1xuXG4gICAgLy8gRHluYW1pYyBjb250ZXh0dWFsIGhpbnQgd2hlbiBoaXR0aW5nIGNoYXNtIG9yIGdhdGUgaW4gd3JvbmcgcGhhc2VcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnNpbS5jaGFzbUhpbnRUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuaGludEJhbm5lclRleHQuc2V0VGV4dCgnQ09PTCBUTyBTT0xJRCAoPCAyODAgSykgVE8gQlJJREdFIFRIRSBWT0lEIENIQVNNJykuc2V0Q29sb3IoJyMzOGU4ZmYnKS5zZXRWaXNpYmxlKHRydWUpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnNpbS5nYXRlSGludFRpbWVyID4gMCkge1xuICAgICAgdGhpcy5oaW50QmFubmVyVGV4dC5zZXRUZXh0KCdIRUFUIFRPIEdBUyAoPiA2MjAgSykgKyBDT01QUkVTUyBQSVNUT04gVE8gQlJFQUsgR0FURScpLnNldENvbG9yKCcjZmY2YjhiJykuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5oaW50QmFubmVyVGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG5cbiAgICAvLyBCb3R0b20gQ29udHJvbCBEb2NrIFBsYXRlXG4gICAgZy5maWxsU3R5bGUoMHgwNzExMWUsIDAuOTQpO1xuICAgIGcuZmlsbFJlY3QoMCwgaCAtIGJvdHRvbUJhckgsIHcsIGJvdHRvbUJhckgpO1xuICAgIGcubGluZVN0eWxlKDEuNSwgMHgyNjVjN2UsIDAuOCk7XG4gICAgZy5saW5lQmV0d2VlbigwLCBoIC0gYm90dG9tQmFySCwgdywgaCAtIGJvdHRvbUJhckgpO1xuXG4gICAgLy8gRHJhdyBUZW1wZXJhdHVyZSBTbGlkZXJcbiAgICB0aGlzLmRyYXdTbGlkZXIoXG4gICAgICBnLFxuICAgICAgdGhpcy50ZW1wU2xpZGVyUmVjdCxcbiAgICAgIHRoaXMuc2ltLnRlbXBlcmF0dXJlIC8gMTAwLFxuICAgICAgWzB4MjhlNWZmLCAweGZmYjgzMywgMHhmZjMzNzddLFxuICAgICAgdGVtcFRvQ29sb3IodGhpcy5zaW0udGVtcGVyYXR1cmUpXG4gICAgKTtcbiAgICBjb25zdCBrZXlIaW50VGVtcCA9IHRoaXMuaXNDb2Fyc2VQb2ludGVyID8gJycgOiAnIFtRIC8gRV0nO1xuICAgIHRoaXMudGVtcFNsaWRlckxhYmVsLnNldFRleHQoYFRIRVJNQUwgRU5FUkdZJHtrZXlIaW50VGVtcH1gKTtcbiAgICB0aGlzLnRlbXBTbGlkZXJWYWwuc2V0VGV4dChgJHt0ZW1wVG9LZWx2aW4odGhpcy5zaW0udGVtcGVyYXR1cmUpfSBLIFx1MDBCNyAke3RoaXMuc2ltLnBoYXNlfWApLnNldENvbG9yKHBoYXNlQ29sb3IpO1xuXG4gICAgLy8gRHJhdyBQaXN0b24gVm9sdW1lIFNsaWRlclxuICAgIHRoaXMuZHJhd1NsaWRlcihcbiAgICAgIGcsXG4gICAgICB0aGlzLnBpc3RvblNsaWRlclJlY3QsXG4gICAgICB0aGlzLnNpbS5waXN0b24gLyAxMDAsXG4gICAgICBbMHgxZTZiOGEsIDB4MzhlOGZmLCAweGZmYjgzM10sXG4gICAgICB0aGlzLnNpbS5waXN0b24gPiA2MCA/IDB4ZmZiODMzIDogMHgzOGU4ZmZcbiAgICApO1xuICAgIGNvbnN0IGtleUhpbnRQaXN0b24gPSB0aGlzLmlzQ29hcnNlUG9pbnRlciA/ICcnIDogJyBbWiAvIENdJztcbiAgICB0aGlzLnBpc3RvblNsaWRlckxhYmVsLnNldFRleHQoYFBJU1RPTiBDT01QUkVTU0lPTiR7a2V5SGludFBpc3Rvbn1gKTtcbiAgICB0aGlzLnBpc3RvblNsaWRlclZhbC5zZXRUZXh0KGBWT0wgJHt0aGlzLnNpbS5nZXRWb2x1bWVQZXJjZW50KCl9JWApO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U2xpZGVyKFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICByZWN0OiBTbGlkZXJSZWN0LFxuICAgIG5vcm1WYWx1ZTogbnVtYmVyLFxuICAgIGNvbG9yczogW251bWJlciwgbnVtYmVyLCBudW1iZXJdLFxuICAgIGhhbmRsZUNvbDogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHBhZCA9IDE2O1xuICAgIGNvbnN0IHRyYWNrWCA9IHJlY3QueCArIHBhZDtcbiAgICBjb25zdCB0cmFja1cgPSByZWN0LncgLSBwYWQgKiAyO1xuICAgIGNvbnN0IHRyYWNrWSA9IHJlY3QueSArIHJlY3QuaCAqIDAuNTI7XG4gICAgY29uc3QgdHJhY2tIID0gMTA7XG5cbiAgICAvLyBCYWNraW5nIHRyb3VnaFxuICAgIGcuZmlsbFN0eWxlKDB4MGUyMDM0LCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChyZWN0LngsIHJlY3QueSArIDYsIHJlY3QudywgcmVjdC5oIC0gMTIsIDEwKTtcbiAgICBnLmxpbmVTdHlsZSgxLCAweDI0NGU2ZSwgMC43KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHJlY3QueCwgcmVjdC55ICsgNiwgcmVjdC53LCByZWN0LmggLSAxMiwgMTApO1xuXG4gICAgLy8gMy1zZWdtZW50IG5lb24gY29sb3IgZ3JhZGllbnQgdHJhY2tcbiAgICBjb25zdCBzZWdXID0gdHJhY2tXIC8gMztcbiAgICBnLmZpbGxTdHlsZShjb2xvcnNbMF0sIDAuNTUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHRyYWNrWCwgdHJhY2tZIC0gdHJhY2tIIC8gMiwgc2VnVyArIDIsIHRyYWNrSCwgNCk7XG4gICAgZy5maWxsU3R5bGUoY29sb3JzWzFdLCAwLjU1KTtcbiAgICBnLmZpbGxSZWN0KHRyYWNrWCArIHNlZ1csIHRyYWNrWSAtIHRyYWNrSCAvIDIsIHNlZ1cgKyAyLCB0cmFja0gpO1xuICAgIGcuZmlsbFN0eWxlKGNvbG9yc1syXSwgMC41NSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QodHJhY2tYICsgc2VnVyAqIDIsIHRyYWNrWSAtIHRyYWNrSCAvIDIsIHNlZ1csIHRyYWNrSCwgNCk7XG5cbiAgICAvLyBBY3RpdmUgZmlsbFxuICAgIGNvbnN0IGZpbGxXID0gTWF0aC5tYXgoNCwgdHJhY2tXICogbm9ybVZhbHVlKTtcbiAgICBnLmZpbGxTdHlsZShoYW5kbGVDb2wsIDAuOTUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHRyYWNrWCwgdHJhY2tZIC0gdHJhY2tIIC8gMiwgZmlsbFcsIHRyYWNrSCwgNCk7XG5cbiAgICAvLyBEcmFnZ2FibGUgdGh1bWIga25vYlxuICAgIGNvbnN0IGt4ID0gdHJhY2tYICsgdHJhY2tXICogbm9ybVZhbHVlO1xuICAgIGcuZmlsbFN0eWxlKGhhbmRsZUNvbCwgMC4zKTtcbiAgICBnLmZpbGxDaXJjbGUoa3gsIHRyYWNrWSwgMTcpO1xuICAgIGcuZmlsbFN0eWxlKDB4MDcxMzIxLCAxKTtcbiAgICBnLmZpbGxDaXJjbGUoa3gsIHRyYWNrWSwgMTIpO1xuICAgIGcubGluZVN0eWxlKDIuNSwgaGFuZGxlQ29sLCAxKTtcbiAgICBnLnN0cm9rZUNpcmNsZShreCwgdHJhY2tZLCAxMik7XG4gICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDAuOTUpO1xuICAgIGcuZmlsbENpcmNsZShreCwgdHJhY2tZLCA0KTtcbiAgfVxufVxuIiwgImV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ2NvbGxpZGUnXG4gIHwgJ2ZyZWV6ZV9sb2NrJ1xuICB8ICdnYXRlX2hpdCdcbiAgfCAnZ2F0ZV9icmVhaydcbiAgfCAndmVudF93YXJuJ1xuICB8ICd2ZW50X2J1cnN0J1xuICB8ICdzd2l0Y2hfbG9jaydcbiAgfCAncmFpbmJvd19leGl0J1xuICB8ICd1aV9jbGljayc7XG5cbmNvbnN0IFNGWF9GSUxFUzogUmVjb3JkPFNmeEtleSwgc3RyaW5nPiA9IHtcbiAgY29sbGlkZTogJ2Fzc2V0cy9hdWRpby9zZnhfY29sbGlkZS53YXYnLFxuICBmcmVlemVfbG9jazogJ2Fzc2V0cy9hdWRpby9zZnhfZnJlZXplX2xvY2sud2F2JyxcbiAgZ2F0ZV9oaXQ6ICdhc3NldHMvYXVkaW8vc2Z4X2dhdGVfaGl0LndhdicsXG4gIGdhdGVfYnJlYWs6ICdhc3NldHMvYXVkaW8vc2Z4X2dhdGVfYnJlYWsud2F2JyxcbiAgdmVudF93YXJuOiAnYXNzZXRzL2F1ZGlvL3NmeF92ZW50X3dhcm4ud2F2JyxcbiAgdmVudF9idXJzdDogJ2Fzc2V0cy9hdWRpby9zZnhfdmVudF9idXJzdC53YXYnLFxuICBzd2l0Y2hfbG9jazogJ2Fzc2V0cy9hdWRpby9zZnhfc3dpdGNoX2xvY2sud2F2JyxcbiAgcmFpbmJvd19leGl0OiAnYXNzZXRzL2F1ZGlvL3NmeF9yYWluYm93X2V4aXQud2F2JyxcbiAgdWlfY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X3VpX2NsaWNrLndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgQXVkaW9FbmdpbmUge1xuICBwcml2YXRlIGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZ21BdWRpbzogSFRNTEF1ZGlvRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJ1ZmZlcnMgPSBuZXcgTWFwPFNmeEtleSwgQXVkaW9CdWZmZXI+KCk7XG4gIHByaXZhdGUgbG9hZGluZ1N0YXJ0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdFBsYXllZCA9IG5ldyBNYXA8U2Z4S2V5LCBudW1iZXI+KCk7XG5cbiAgLy8gQ29udGludW91cyBzdWJ0bGUgdGhlcm1hbCBodW0gb3NjaWxsYXRvclxuICBwcml2YXRlIGh1bU9zYzogT3NjaWxsYXRvck5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBodW1HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGVkO1xuICAgIGlmICh0aGlzLm1hc3RlckdhaW4gJiYgdGhpcy5jdHgpIHtcbiAgICAgIHRoaXMubWFzdGVyR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZShtdXRlZCA/IDAgOiAwLjg1LCB0aGlzLmN0eC5jdXJyZW50VGltZSwgMC4wMyk7XG4gICAgfVxuICAgIGlmICh0aGlzLmJnbUF1ZGlvKSB7XG4gICAgICB0aGlzLmJnbUF1ZGlvLm11dGVkID0gbXV0ZWQ7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zZXRNdXRlZCghdGhpcy5tdXRlZCk7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHgpIHtcbiAgICAgIGNvbnN0IEF1ZGlvQ3R4ID0gd2luZG93LkF1ZGlvQ29udGV4dCB8fCAod2luZG93IGFzIHVua25vd24gYXMgeyB3ZWJraXRBdWRpb0NvbnRleHQ6IHR5cGVvZiBBdWRpb0NvbnRleHQgfSkud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgaWYgKCFBdWRpb0N0eCkgcmV0dXJuO1xuICAgICAgdGhpcy5jdHggPSBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIHRoaXMubWFzdGVyR2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHRoaXMubWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gdGhpcy5tdXRlZCA/IDAgOiAwLjg1O1xuICAgICAgdGhpcy5tYXN0ZXJHYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuXG4gICAgICAvLyBTdWJ0bGUgY29udGludW91cyB0aGVybWFsIHJlc29uYW5jZSBodW1cbiAgICAgIHRoaXMuaHVtT3NjID0gdGhpcy5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgdGhpcy5odW1Pc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIHRoaXMuaHVtT3NjLmZyZXF1ZW5jeS52YWx1ZSA9IDExMDtcbiAgICAgIHRoaXMuaHVtR2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHRoaXMuaHVtR2Fpbi5nYWluLnZhbHVlID0gMC4wO1xuICAgICAgdGhpcy5odW1Pc2MuY29ubmVjdCh0aGlzLmh1bUdhaW4pO1xuICAgICAgdGhpcy5odW1HYWluLmNvbm5lY3QodGhpcy5tYXN0ZXJHYWluKTtcbiAgICAgIHRoaXMuaHVtT3NjLnN0YXJ0KCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cblxuICAgIGlmICghdGhpcy5sb2FkaW5nU3RhcnRlZCkge1xuICAgICAgdGhpcy5sb2FkaW5nU3RhcnRlZCA9IHRydWU7XG4gICAgICB2b2lkIHRoaXMubG9hZEFsbFNmeCgpO1xuICAgIH1cblxuICAgIGlmICghdGhpcy51bmxvY2tlZCkge1xuICAgICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgICB0aGlzLnN0YXJ0QmdtKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGFydEJnbSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5iZ21BdWRpbykge1xuICAgICAgdGhpcy5iZ21BdWRpby5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0cnkge1xuICAgICAgY29uc3QgYXVkaW8gPSBuZXcgQXVkaW8oJ2Fzc2V0cy9hdWRpby9iZ21fbGFiLm1wMycpO1xuICAgICAgYXVkaW8ubG9vcCA9IHRydWU7XG4gICAgICBhdWRpby52b2x1bWUgPSAwLjM0O1xuICAgICAgYXVkaW8ubXV0ZWQgPSB0aGlzLm11dGVkO1xuICAgICAgdGhpcy5iZ21BdWRpbyA9IGF1ZGlvO1xuICAgICAgYXVkaW8ucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBhdXRvcGxheSBlcnJvcnMgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRzXG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBsb2FkQWxsU2Z4KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICghdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBlbnRyaWVzID0gT2JqZWN0LmVudHJpZXMoU0ZYX0ZJTEVTKSBhcyBBcnJheTxbU2Z4S2V5LCBzdHJpbmddPjtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIGVudHJpZXMubWFwKGFzeW5jIChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgIHRyeSB7XG4gICAgICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2godXJsKTtcbiAgICAgICAgICBpZiAoIXJlcy5vaykgcmV0dXJuO1xuICAgICAgICAgIGNvbnN0IGFyciA9IGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgICAgICAgIGlmICghdGhpcy5jdHgpIHJldHVybjtcbiAgICAgICAgICBjb25zdCBkZWNvZGVkID0gYXdhaXQgdGhpcy5jdHguZGVjb2RlQXVkaW9EYXRhKGFycik7XG4gICAgICAgICAgdGhpcy5idWZmZXJzLnNldChrZXksIGRlY29kZWQpO1xuICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAvLyBHcmFjZWZ1bCBmYWxsYmFjayBpZiBhdWRpbyBkZWNvZGUgZmFpbHNcbiAgICAgICAgfVxuICAgICAgfSlcbiAgICApO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZVRoZXJtYWxIdW0odGVtcGVyYXR1cmU6IG51bWJlciwgYWN0aXZlOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN0eCB8fCAhdGhpcy5odW1Pc2MgfHwgIXRoaXMuaHVtR2FpbikgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHRoaXMuY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IHRhcmdldEZyZXEgPSA3MiArICh0ZW1wZXJhdHVyZSAvIDEwMCkgKiAxNDU7XG4gICAgY29uc3QgdGFyZ2V0R2FpbiA9IGFjdGl2ZSAmJiAhdGhpcy5tdXRlZCA/IDAuMDI4ICsgKHRlbXBlcmF0dXJlIC8gMTAwKSAqIDAuMDIyIDogMDtcbiAgICB0aGlzLmh1bU9zYy5mcmVxdWVuY3kuc2V0VGFyZ2V0QXRUaW1lKHRhcmdldEZyZXEsIG5vdywgMC4wOCk7XG4gICAgdGhpcy5odW1HYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKHRhcmdldEdhaW4sIG5vdywgMC4xMik7XG4gIH1cblxuICBwdWJsaWMgcGxheShrZXk6IFNmeEtleSwgdm9sdW1lID0gMC42LCBwbGF5YmFja1JhdGUgPSAxLjAsIG1pbkludGVydmFsTXMgPSA0NSk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLmN0eCB8fCAhdGhpcy5tYXN0ZXJHYWluKSByZXR1cm47XG4gICAgY29uc3Qgbm93TXMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBjb25zdCBwcmV2ID0gdGhpcy5sYXN0UGxheWVkLmdldChrZXkpID8/IDA7XG4gICAgaWYgKG5vd01zIC0gcHJldiA8IG1pbkludGVydmFsTXMpIHJldHVybjtcbiAgICB0aGlzLmxhc3RQbGF5ZWQuc2V0KGtleSwgbm93TXMpO1xuXG4gICAgY29uc3QgYnVmID0gdGhpcy5idWZmZXJzLmdldChrZXkpO1xuICAgIGlmICghYnVmKSByZXR1cm47XG5cbiAgICB0cnkge1xuICAgICAgY29uc3Qgc3JjID0gdGhpcy5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBzcmMuYnVmZmVyID0gYnVmO1xuICAgICAgc3JjLnBsYXliYWNrUmF0ZS52YWx1ZSA9IHBsYXliYWNrUmF0ZTtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBnLmdhaW4udmFsdWUgPSB2b2x1bWU7XG4gICAgICBzcmMuY29ubmVjdChnKTtcbiAgICAgIGcuY29ubmVjdCh0aGlzLm1hc3RlckdhaW4pO1xuICAgICAgc3JjLnN0YXJ0KCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgcGxheWJhY2sgcmFjZVxuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IENoYW1iZXJDb25maWcgfSBmcm9tICcuL3R5cGVzJztcblxuLy8gTG9naWNhbCB3b3JsZCBjb29yZGluYXRlIHNwYWNlIGZvciB0aGUgZ2xhc3MgcmVhY3Rpb24gY2hhbWJlclxuZXhwb3J0IGNvbnN0IFdPUkxEX1cgPSAxMjAwO1xuZXhwb3J0IGNvbnN0IFdPUkxEX0ggPSA2ODA7XG5cbi8vIEludGVyaW9yIHJlYWN0aW9uIGNoYW1iZXIgYm91bmRzIGluc2lkZSB0aGUgZ2xhc3MgZnJhbWVcbmV4cG9ydCBjb25zdCBDSEFNQkVSX0JPVU5EUyA9IHtcbiAgbGVmdDogMTE0LFxuICByaWdodDogMTA4NixcbiAgdG9wOiA5MCxcbiAgYm90dG9tOiA1ODYsXG59O1xuXG5leHBvcnQgY29uc3QgQ0hBTUJFUlM6IENoYW1iZXJDb25maWdbXSA9IFtcbiAge1xuICAgIGluZGV4OiAwLFxuICAgIG5hbWU6ICdDSEFNQkVSIDAxOiBLSU5FVElDIEJBUlJJRVInLFxuICAgIHN1YnRpdGxlOiAnVEhFUk1BTCBFWFBBTlNJT04gJiBQUkVTU1VSRScsXG4gICAgaGludDogJ0hFQVQgVE8gR0FTICsgQ09NUFJFU1MgUElTVE9OIFRPIFNIQVRURVIgVEhFIFBSRVNTVVJFIEdBVEUnLFxuICAgIGF0b21Db3VudDogMzQsXG4gICAgdGFyZ2V0Q2FwdHVyZTogMTgsXG4gICAgaW5pdGlhbFRlbXA6IDQyLFxuICAgIGluaXRpYWxQaXN0b246IDAsXG4gICAgcGlzdG9uTWF4WDogNTIwLFxuICAgIHNwYXduQ2VudGVyOiB7IHg6IDI4MCwgeTogMzM4IH0sXG4gICAgZHJvbmVTdGFydDogeyB4OiAzODAsIHk6IDMzOCB9LFxuICAgIHdhbGxzOiBbXG4gICAgICB7IHg6IDY0MCwgeTogOTAsIHc6IDI4LCBoOiAxNDIgfSxcbiAgICAgIHsgeDogNjQwLCB5OiA0NDQsIHc6IDI4LCBoOiAxNDIgfSxcbiAgICBdLFxuICAgIGdhdGVzOiBbXG4gICAgICB7IGlkOiAnZzEnLCB4OiA2NDIsIHk6IDIzMiwgdzogMjQsIGg6IDIxMiwgbWF4RW5lcmd5OiAxMDAgfSxcbiAgICBdLFxuICAgIGNoYXNtczogW10sXG4gICAgc3dpdGNoZXM6IFtdLFxuICAgIGxhc2VyczogW10sXG4gICAgdmVudHM6IFtdLFxuICAgIGV4aXQ6IHsgeDogOTUyLCB5OiAzMzgsIHJhZGl1czogNTYgfSxcbiAgfSxcbiAge1xuICAgIGluZGV4OiAxLFxuICAgIG5hbWU6ICdDSEFNQkVSIDAyOiBDUllTVEFMTElORSBTUEFOJyxcbiAgICBzdWJ0aXRsZTogJ1BIQVNFIFRSQU5TSVRJT04gVE8gU09MSUQgTEFUVElDRScsXG4gICAgaGludDogJ0NPT0wgVE8gU09MSUQgVE8gRk9STSBBIFJJR0lEIExBVFRJQ0UgQlJJREdFIE9WRVIgVEhFIENIQVNNJyxcbiAgICBhdG9tQ291bnQ6IDM0LFxuICAgIHRhcmdldENhcHR1cmU6IDE4LFxuICAgIGluaXRpYWxUZW1wOiA1MixcbiAgICBpbml0aWFsUGlzdG9uOiAwLFxuICAgIHBpc3Rvbk1heFg6IDM5MCxcbiAgICBzcGF3bkNlbnRlcjogeyB4OiAyNTUsIHk6IDMzOCB9LFxuICAgIGRyb25lU3RhcnQ6IHsgeDogMzU1LCB5OiAzMzggfSxcbiAgICB3YWxsczogW1xuICAgICAgeyB4OiA0OTUsIHk6IDkwLCB3OiAyNCwgaDogOTIgfSxcbiAgICAgIHsgeDogNDk1LCB5OiA0OTQsIHc6IDI0LCBoOiA5MiB9LFxuICAgICAgeyB4OiA3NTUsIHk6IDkwLCB3OiAyNCwgaDogOTIgfSxcbiAgICAgIHsgeDogNzU1LCB5OiA0OTQsIHc6IDI0LCBoOiA5MiB9LFxuICAgIF0sXG4gICAgZ2F0ZXM6IFtdLFxuICAgIGNoYXNtczogW1xuICAgICAgeyBpZDogJ2MxJywgeDogNTE5LCB5OiAxODIsIHc6IDIzNiwgaDogMzEyIH0sXG4gICAgXSxcbiAgICBzd2l0Y2hlczogW10sXG4gICAgbGFzZXJzOiBbXSxcbiAgICB2ZW50czogW1xuICAgICAgeyBpZDogJ3YxJywgeDogNjM2LCB5OiAyMjgsIHJhZGl1czogMzQsIGJsYXN0UmFkaXVzOiAxMzUsIHBlcmlvZDogNS40LCBwaGFzZU9mZnNldDogMS41IH0sXG4gICAgXSxcbiAgICBleGl0OiB7IHg6IDk1NiwgeTogMzM4LCByYWRpdXM6IDU2IH0sXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMixcbiAgICBuYW1lOiAnQ0hBTUJFUiAwMzogUEhBU0UgQ09ORFVJVCcsXG4gICAgc3VidGl0bGU6ICdIRUFUIFRPIEJSRUFDSCwgQ09PTCBUTyBTVEFCSUxJWkUnLFxuICAgIGhpbnQ6ICdTSEFUVEVSIEdBVEUgV0lUSCBHQVMsIFRIRU4gQ09PTCBUTyBTT0xJRCBGT1IgU1dJVENIICYgQ0hBU00nLFxuICAgIGF0b21Db3VudDogMzYsXG4gICAgdGFyZ2V0Q2FwdHVyZTogMTksXG4gICAgaW5pdGlhbFRlbXA6IDQ2LFxuICAgIGluaXRpYWxQaXN0b246IDAsXG4gICAgcGlzdG9uTWF4WDogMzkwLFxuICAgIHNwYXduQ2VudGVyOiB7IHg6IDIzOCwgeTogMzM4IH0sXG4gICAgZHJvbmVTdGFydDogeyB4OiAzMzgsIHk6IDMzOCB9LFxuICAgIHdhbGxzOiBbXG4gICAgICB7IHg6IDQ2MCwgeTogOTAsIHc6IDI2LCBoOiAxNDQgfSxcbiAgICAgIHsgeDogNDYwLCB5OiA0NDIsIHc6IDI2LCBoOiAxNDQgfSxcbiAgICAgIHsgeDogNzIwLCB5OiA5MCwgdzogMjQsIGg6IDE1OCB9LFxuICAgICAgeyB4OiA3MjAsIHk6IDQyOCwgdzogMjQsIGg6IDE1OCB9LFxuICAgIF0sXG4gICAgZ2F0ZXM6IFtcbiAgICAgIHsgaWQ6ICdnMycsIHg6IDQ2MiwgeTogMjM0LCB3OiAyMiwgaDogMjA4LCBtYXhFbmVyZ3k6IDExMCB9LFxuICAgIF0sXG4gICAgY2hhc21zOiBbXG4gICAgICB7IGlkOiAnYzMnLCB4OiA3NDQsIHk6IDI0OCwgdzogMTM1LCBoOiAxODAgfSxcbiAgICBdLFxuICAgIHN3aXRjaGVzOiBbXG4gICAgICB7IGlkOiAnczMnLCB4OiA2MDUsIHk6IDQ2NCwgcmFkaXVzOiA0NCwgdW5sb2Nrc0xhc2VySWQ6ICdsMycgfSxcbiAgICBdLFxuICAgIGxhc2VyczogW1xuICAgICAgeyBpZDogJ2wzJywgeDogODgyLCB5OiAyMzYsIHc6IDE4LCBoOiAyMDQgfSxcbiAgICBdLFxuICAgIHZlbnRzOiBbXG4gICAgICB7IGlkOiAndjMnLCB4OiA2MDUsIHk6IDIxNSwgcmFkaXVzOiAzMiwgYmxhc3RSYWRpdXM6IDEzMCwgcGVyaW9kOiA1LjAsIHBoYXNlT2Zmc2V0OiAwLjggfSxcbiAgICBdLFxuICAgIGV4aXQ6IHsgeDogOTc4LCB5OiAzMzgsIHJhZGl1czogNTYgfSxcbiAgfSxcbiAge1xuICAgIGluZGV4OiAzLFxuICAgIG5hbWU6ICdDSEFNQkVSIDA0OiBTVVBFUkNSSVRJQ0FMIENPUkUnLFxuICAgIHN1YnRpdGxlOiAnRlVMTCBUSEVSTU9EWU5BTUlDIE1BU1RFUlknLFxuICAgIGhpbnQ6ICdDT01QUkVTUyBHQVMgVE8gQlJFQUsgQkFSUklFUiwgRE9ER0UgVkVOVFMgJiBMT0NLIFNPTElEIFNXSVRDSCcsXG4gICAgYXRvbUNvdW50OiAzOCxcbiAgICB0YXJnZXRDYXB0dXJlOiAyMCxcbiAgICBpbml0aWFsVGVtcDogNDgsXG4gICAgaW5pdGlhbFBpc3RvbjogMCxcbiAgICBwaXN0b25NYXhYOiAzODUsXG4gICAgc3Bhd25DZW50ZXI6IHsgeDogMjM1LCB5OiAzMzggfSxcbiAgICBkcm9uZVN0YXJ0OiB7IHg6IDMzNSwgeTogMzM4IH0sXG4gICAgd2FsbHM6IFtcbiAgICAgIHsgeDogNDQ1LCB5OiA5MCwgdzogMjYsIGg6IDE0NiB9LFxuICAgICAgeyB4OiA0NDUsIHk6IDQ0MCwgdzogMjYsIGg6IDE0NiB9LFxuICAgICAgeyB4OiA3MjUsIHk6IDkwLCB3OiAyNCwgaDogMTE1IH0sXG4gICAgICB7IHg6IDcyNSwgeTogNDcxLCB3OiAyNCwgaDogMTE1IH0sXG4gICAgXSxcbiAgICBnYXRlczogW1xuICAgICAgeyBpZDogJ2c0JywgeDogNDQ3LCB5OiAyMzYsIHc6IDIyLCBoOiAyMDQsIG1heEVuZXJneTogMTM1IH0sXG4gICAgXSxcbiAgICBjaGFzbXM6IFtcbiAgICAgIHsgaWQ6ICdjNCcsIHg6IDU0NSwgeTogMjUyLCB3OiAxODAsIGg6IDE3NCB9LFxuICAgIF0sXG4gICAgc3dpdGNoZXM6IFtcbiAgICAgIHsgaWQ6ICdzNCcsIHg6IDgyMiwgeTogMTk2LCByYWRpdXM6IDQ0LCB1bmxvY2tzTGFzZXJJZDogJ2w0JyB9LFxuICAgIF0sXG4gICAgbGFzZXJzOiBbXG4gICAgICB7IGlkOiAnbDQnLCB4OiA4OTYsIHk6IDIyNiwgdzogMTgsIGg6IDIyNCB9LFxuICAgIF0sXG4gICAgdmVudHM6IFtcbiAgICAgIHsgaWQ6ICd2NGEnLCB4OiA2MzUsIHk6IDE3NSwgcmFkaXVzOiAzMiwgYmxhc3RSYWRpdXM6IDEzMiwgcGVyaW9kOiA0LjgsIHBoYXNlT2Zmc2V0OiAwLjAgfSxcbiAgICAgIHsgaWQ6ICd2NGInLCB4OiA2MzUsIHk6IDQ5OCwgcmFkaXVzOiAzMiwgYmxhc3RSYWRpdXM6IDEzMiwgcGVyaW9kOiA0LjgsIHBoYXNlT2Zmc2V0OiAyLjQgfSxcbiAgICBdLFxuICAgIGV4aXQ6IHsgeDogOTg0LCB5OiAzMzgsIHJhZGl1czogNTYgfSxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHsgQ0hBTUJFUl9CT1VORFMsIENIQU1CRVJTIH0gZnJvbSAnLi9jaGFtYmVycyc7XG5pbXBvcnQge1xuICBBdG9tUGFydGljbGUsXG4gIENoYW1iZXJDb25maWcsXG4gIENoYXNtWm9uZSxcbiAgRXhpdFByaXNtLFxuICBMYXNlckxvY2ssXG4gIExhdHRpY2VCb25kLFxuICBMYXR0aWNlU3dpdGNoLFxuICBQaGFzZVN0YXRlLFxuICBQcmVzc3VyZUdhdGUsXG4gIFJhaW5ib3dSYXksXG4gIFNwYXJrUGFydGljbGUsXG4gIFRoZXJtYWxWZW50LFxuICBWZWMyLFxuICBXYWxsUmVjdCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2ltQ2FsbGJhY2tzIHtcbiAgb25Db2xsaWRlPzogKGludGVuc2l0eTogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkZyZWV6ZUxvY2s/OiAoKSA9PiB2b2lkO1xuICBvbkdhdGVIaXQ/OiAocHJvZ3Jlc3M6IG51bWJlcikgPT4gdm9pZDtcbiAgb25HYXRlQnJlYWs/OiAoKSA9PiB2b2lkO1xuICBvblZlbnRXYXJuPzogKCkgPT4gdm9pZDtcbiAgb25WZW50QnVyc3Q/OiAoKSA9PiB2b2lkO1xuICBvblN3aXRjaExvY2s/OiAoKSA9PiB2b2lkO1xuICBvbkNoYW1iZXJDbGVhcj86ICgpID0+IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIG11bGJlcnJ5MzIoc2VlZDogbnVtYmVyKTogKCkgPT4gbnVtYmVyIHtcbiAgbGV0IGEgPSBzZWVkID4+PiAwO1xuICByZXR1cm4gKCkgPT4ge1xuICAgIGEgfD0gMDtcbiAgICBhID0gKGEgKyAweDZkMmI3OWY1KSB8IDA7XG4gICAgbGV0IHQgPSBNYXRoLmltdWwoYSBeIChhID4+PiAxNSksIDEgfCBhKTtcbiAgICB0ID0gKHQgKyBNYXRoLmltdWwodCBeICh0ID4+PiA3KSwgNjEgfCB0KSkgXiB0O1xuICAgIHJldHVybiAoKHQgXiAodCA+Pj4gMTQpKSA+Pj4gMCkgLyA0Mjk0OTY3Mjk2O1xuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbGVycENvbG9yKGMxOiBudW1iZXIsIGMyOiBudW1iZXIsIHQ6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCB0KSk7XG4gIGNvbnN0IHIxID0gKGMxID4+IDE2KSAmIDB4ZmY7XG4gIGNvbnN0IGcxID0gKGMxID4+IDgpICYgMHhmZjtcbiAgY29uc3QgYjEgPSBjMSAmIDB4ZmY7XG4gIGNvbnN0IHIyID0gKGMyID4+IDE2KSAmIDB4ZmY7XG4gIGNvbnN0IGcyID0gKGMyID4+IDgpICYgMHhmZjtcbiAgY29uc3QgYjIgPSBjMiAmIDB4ZmY7XG4gIGNvbnN0IHIgPSBNYXRoLnJvdW5kKHIxICsgKHIyIC0gcjEpICogY2xhbXBlZCk7XG4gIGNvbnN0IGcgPSBNYXRoLnJvdW5kKGcxICsgKGcyIC0gZzEpICogY2xhbXBlZCk7XG4gIGNvbnN0IGIgPSBNYXRoLnJvdW5kKGIxICsgKGIyIC0gYjEpICogY2xhbXBlZCk7XG4gIHJldHVybiAociA8PCAxNikgfCAoZyA8PCA4KSB8IGI7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0ZW1wVG9Db2xvcih0ZW1wMHRvMTAwOiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCB0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCB0ZW1wMHRvMTAwKSk7XG4gIGlmICh0IDw9IDMyKSB7XG4gICAgcmV0dXJuIGxlcnBDb2xvcigweDI4ZTVmZiwgMHg1OGY3ZmYsIHQgLyAzMik7XG4gIH1cbiAgaWYgKHQgPD0gNjYpIHtcbiAgICByZXR1cm4gbGVycENvbG9yKDB4NThmN2ZmLCAweGZmYjgzMywgKHQgLSAzMikgLyAzNCk7XG4gIH1cbiAgcmV0dXJuIGxlcnBDb2xvcigweGZmYjgzMywgMHhmZjMzNzcsICh0IC0gNjYpIC8gMzQpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0UGhhc2VGcm9tVGVtcCh0ZW1wMHRvMTAwOiBudW1iZXIpOiBQaGFzZVN0YXRlIHtcbiAgaWYgKHRlbXAwdG8xMDAgPD0gMzIpIHJldHVybiAnU09MSUQnO1xuICBpZiAodGVtcDB0bzEwMCA8IDY4KSByZXR1cm4gJ0xJUVVJRCc7XG4gIHJldHVybiAnR0FTJztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRlbXBUb0tlbHZpbih0ZW1wMHRvMTAwOiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5yb3VuZCgyMCArIChNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIHRlbXAwdG8xMDApKSAvIDEwMCkgKiA4ODApO1xufVxuXG5leHBvcnQgY2xhc3MgUGFydGljbGVTaW11bGF0aW9uIHtcbiAgcHVibGljIGNvbmZpZzogQ2hhbWJlckNvbmZpZyA9IENIQU1CRVJTWzBdO1xuICBwdWJsaWMgYXRvbXM6IEF0b21QYXJ0aWNsZVtdID0gW107XG4gIHB1YmxpYyBib25kczogTGF0dGljZUJvbmRbXSA9IFtdO1xuICBwdWJsaWMgd2FsbHM6IFdhbGxSZWN0W10gPSBbXTtcbiAgcHVibGljIGdhdGVzOiBQcmVzc3VyZUdhdGVbXSA9IFtdO1xuICBwdWJsaWMgY2hhc21zOiBDaGFzbVpvbmVbXSA9IFtdO1xuICBwdWJsaWMgc3dpdGNoZXM6IExhdHRpY2VTd2l0Y2hbXSA9IFtdO1xuICBwdWJsaWMgbGFzZXJzOiBMYXNlckxvY2tbXSA9IFtdO1xuICBwdWJsaWMgdmVudHM6IFRoZXJtYWxWZW50W10gPSBbXTtcbiAgcHVibGljIGV4aXQ6IEV4aXRQcmlzbSA9IHsgeDogOTYwLCB5OiAzMjQsIHJhZGl1czogNTYsIHRhcmdldENvdW50OiAxOCwgY2FwdHVyZWRDb3VudDogMCB9O1xuICBwdWJsaWMgc3BhcmtzOiBTcGFya1BhcnRpY2xlW10gPSBbXTtcbiAgcHVibGljIHJhaW5ib3dSYXlzOiBSYWluYm93UmF5W10gPSBbXTtcblxuICBwdWJsaWMgZHJvbmU6IFZlYzIgPSB7IHg6IDM4MCwgeTogMzI0IH07XG4gIHB1YmxpYyBkcm9uZVZlbDogVmVjMiA9IHsgeDogMCwgeTogMCB9O1xuICBwdWJsaWMgZHJvbmVBbmdsZSA9IDA7XG5cbiAgcHVibGljIHRlbXBlcmF0dXJlID0gNDI7IC8vIDAuLjEwMFxuICBwdWJsaWMgcGlzdG9uID0gMDsgLy8gMC4uMTAwXG4gIHB1YmxpYyBwaXN0b25YID0gQ0hBTUJFUl9CT1VORFMubGVmdDtcbiAgcHVibGljIHByZXNzdXJlS3BhID0gMTAxO1xuICBwdWJsaWMgcGhhc2U6IFBoYXNlU3RhdGUgPSAnTElRVUlEJztcblxuICBwdWJsaWMgZWxhcHNlZCA9IDA7XG4gIHB1YmxpYyBjaGFtYmVyVGltZSA9IDA7XG4gIHB1YmxpYyBjbGVhclRyaWdnZXJlZCA9IGZhbHNlO1xuICBwdWJsaWMgY2xlYXJUaW1lciA9IDA7XG4gIHB1YmxpYyBjaGFzbUhpbnRUaW1lciA9IDA7XG4gIHB1YmxpYyBnYXRlSGludFRpbWVyID0gMDtcblxuICBwcml2YXRlIHByZXZQaGFzZTogUGhhc2VTdGF0ZSA9ICdMSVFVSUQnO1xuICBwcml2YXRlIHJlY2VudEltcHVsc2UgPSAwO1xuICBwcml2YXRlIHJuZyA9IG11bGJlcnJ5MzIoMTMzNyk7XG4gIHByaXZhdGUgY2FsbGJhY2tzOiBTaW1DYWxsYmFja3M7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBTaW1DYWxsYmFja3MgPSB7fSkge1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2FsbGJhY2tzO1xuICAgIHRoaXMubG9hZENoYW1iZXIoMCk7XG4gIH1cblxuICBwdWJsaWMgbG9hZENoYW1iZXIoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNhZmVJZHggPSAoKGluZGV4ICUgQ0hBTUJFUlMubGVuZ3RoKSArIENIQU1CRVJTLmxlbmd0aCkgJSBDSEFNQkVSUy5sZW5ndGg7XG4gICAgY29uc3QgY2ZnID0gQ0hBTUJFUlNbc2FmZUlkeF07XG4gICAgdGhpcy5jb25maWcgPSBjZmc7XG4gICAgdGhpcy5ybmcgPSBtdWxiZXJyeTMyKDEwMDEgKyBzYWZlSWR4ICogOTcpO1xuXG4gICAgdGhpcy50ZW1wZXJhdHVyZSA9IGNmZy5pbml0aWFsVGVtcDtcbiAgICB0aGlzLnBpc3RvbiA9IGNmZy5pbml0aWFsUGlzdG9uO1xuICAgIHRoaXMucGlzdG9uWCA9IHRoaXMuY29tcHV0ZVRhcmdldFBpc3RvblgoKTtcbiAgICB0aGlzLnBoYXNlID0gZ2V0UGhhc2VGcm9tVGVtcCh0aGlzLnRlbXBlcmF0dXJlKTtcbiAgICB0aGlzLnByZXZQaGFzZSA9IHRoaXMucGhhc2U7XG5cbiAgICB0aGlzLmRyb25lID0geyB4OiBjZmcuZHJvbmVTdGFydC54LCB5OiBjZmcuZHJvbmVTdGFydC55IH07XG4gICAgdGhpcy5kcm9uZVZlbCA9IHsgeDogMCwgeTogMCB9O1xuICAgIHRoaXMuZHJvbmVBbmdsZSA9IDA7XG5cbiAgICB0aGlzLndhbGxzID0gY2ZnLndhbGxzLm1hcCgodykgPT4gKHsgLi4udyB9KSk7XG4gICAgdGhpcy5nYXRlcyA9IGNmZy5nYXRlcy5tYXAoKGcpID0+ICh7XG4gICAgICAuLi5nLFxuICAgICAgZW5lcmd5OiAwLFxuICAgICAgYnJva2VuOiBmYWxzZSxcbiAgICAgIGhpdEZsYXNoOiAwLFxuICAgICAgYnJlYWtBbmltOiAwLFxuICAgIH0pKTtcbiAgICB0aGlzLmNoYXNtcyA9IGNmZy5jaGFzbXMubWFwKChjKSA9PiAoeyAuLi5jLCByZXBlbEZsYXNoOiAwIH0pKTtcbiAgICB0aGlzLnN3aXRjaGVzID0gY2ZnLnN3aXRjaGVzLm1hcCgocykgPT4gKHsgLi4ucywgY2hhcmdlOiAwLCBsb2NrZWQ6IGZhbHNlIH0pKTtcbiAgICB0aGlzLmxhc2VycyA9IGNmZy5sYXNlcnMubWFwKChsKSA9PiAoeyAuLi5sLCBvcGVuOiBmYWxzZSwgb3BlbkFuaW06IDAgfSkpO1xuICAgIHRoaXMudmVudHMgPSBjZmcudmVudHMubWFwKCh2KSA9PiAoe1xuICAgICAgLi4udixcbiAgICAgIHRpbWVyOiB2LnBoYXNlT2Zmc2V0LFxuICAgICAgc3RhdGU6ICdpZGxlJyxcbiAgICAgIHN0YXRlUHJvZ3Jlc3M6IDAsXG4gICAgfSkpO1xuICAgIHRoaXMuZXhpdCA9IHtcbiAgICAgIHg6IGNmZy5leGl0LngsXG4gICAgICB5OiBjZmcuZXhpdC55LFxuICAgICAgcmFkaXVzOiBjZmcuZXhpdC5yYWRpdXMsXG4gICAgICB0YXJnZXRDb3VudDogY2ZnLnRhcmdldENhcHR1cmUsXG4gICAgICBjYXB0dXJlZENvdW50OiAwLFxuICAgIH07XG5cbiAgICB0aGlzLmF0b21zID0gW107XG4gICAgdGhpcy5ib25kcyA9IFtdO1xuICAgIHRoaXMuc3BhcmtzID0gW107XG4gICAgdGhpcy5yYWluYm93UmF5cyA9IFtdO1xuICAgIHRoaXMuY2hhbWJlclRpbWUgPSAwO1xuICAgIHRoaXMuY2xlYXJUcmlnZ2VyZWQgPSBmYWxzZTtcbiAgICB0aGlzLmNsZWFyVGltZXIgPSAwO1xuICAgIHRoaXMuY2hhc21IaW50VGltZXIgPSAwO1xuICAgIHRoaXMuZ2F0ZUhpbnRUaW1lciA9IDA7XG4gICAgdGhpcy5yZWNlbnRJbXB1bHNlID0gMDtcblxuICAgIC8vIFNwYXduIGF0b21zIGluIGEgbmVhdCBoZXgtbGlrZSBjbHVzdGVyIGFyb3VuZCBzcGF3bkNlbnRlclxuICAgIGNvbnN0IGNvbHMgPSBNYXRoLmNlaWwoTWF0aC5zcXJ0KGNmZy5hdG9tQ291bnQpKTtcbiAgICBjb25zdCBzcGFjaW5nID0gMjc7XG4gICAgY29uc3Qgcm93cyA9IE1hdGguY2VpbChjZmcuYXRvbUNvdW50IC8gY29scyk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjZmcuYXRvbUNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGNvbCA9IGkgJSBjb2xzO1xuICAgICAgY29uc3Qgcm93ID0gTWF0aC5mbG9vcihpIC8gY29scyk7XG4gICAgICBjb25zdCBveCA9IChjb2wgLSAoY29scyAtIDEpIC8gMikgKiBzcGFjaW5nICsgKHJvdyAlIDIgPT09IDEgPyBzcGFjaW5nICogMC40NSA6IDApO1xuICAgICAgY29uc3Qgb3kgPSAocm93IC0gKHJvd3MgLSAxKSAvIDIpICogKHNwYWNpbmcgKiAwLjkpO1xuICAgICAgY29uc3QgYW5nbGUgPSB0aGlzLnJuZygpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzcGVlZCA9IDYwICsgdGhpcy5ybmcoKSAqIDcwO1xuICAgICAgY29uc3QgYXggPSBNYXRoLm1heChDSEFNQkVSX0JPVU5EUy5sZWZ0ICsgMjAsIE1hdGgubWluKENIQU1CRVJfQk9VTkRTLnJpZ2h0IC0gMjAsIGNmZy5zcGF3bkNlbnRlci54ICsgb3gpKTtcbiAgICAgIGNvbnN0IGF5ID0gTWF0aC5tYXgoQ0hBTUJFUl9CT1VORFMudG9wICsgMjAsIE1hdGgubWluKENIQU1CRVJfQk9VTkRTLmJvdHRvbSAtIDIwLCBjZmcuc3Bhd25DZW50ZXIueSArIG95KSk7XG4gICAgICB0aGlzLmF0b21zLnB1c2goe1xuICAgICAgICBpZDogaSxcbiAgICAgICAgeDogYXgsXG4gICAgICAgIHk6IGF5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgcmFkaXVzOiAxMC41LFxuICAgICAgICBsb2NhbEhlYXQ6IDAsXG4gICAgICAgIHRyYWlsOiBbXSxcbiAgICAgICAgYm9uZENvdW50OiAwLFxuICAgICAgICBsYXR0aWNlU3VwcG9ydGVkOiBmYWxzZSxcbiAgICAgICAgY2FwdHVyZWQ6IGZhbHNlLFxuICAgICAgICBjYXB0dXJlVDogMCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBjb21wdXRlVGFyZ2V0UGlzdG9uWCgpOiBudW1iZXIge1xuICAgIGNvbnN0IHAgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIHRoaXMucGlzdG9uKSkgLyAxMDA7XG4gICAgcmV0dXJuIENIQU1CRVJfQk9VTkRTLmxlZnQgKyBwICogKHRoaXMuY29uZmlnLnBpc3Rvbk1heFggLSBDSEFNQkVSX0JPVU5EUy5sZWZ0KTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRWb2x1bWVQZXJjZW50KCk6IG51bWJlciB7XG4gICAgY29uc3QgZnVsbFcgPSBDSEFNQkVSX0JPVU5EUy5yaWdodCAtIENIQU1CRVJfQk9VTkRTLmxlZnQ7XG4gICAgY29uc3QgY3VyVyA9IENIQU1CRVJfQk9VTkRTLnJpZ2h0IC0gdGhpcy5waXN0b25YO1xuICAgIHJldHVybiBNYXRoLnJvdW5kKChjdXJXIC8gZnVsbFcpICogMTAwKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRUZW1wZXJhdHVyZSh2YWx1ZTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50ZW1wZXJhdHVyZSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgdmFsdWUpKTtcbiAgICB0aGlzLnBoYXNlID0gZ2V0UGhhc2VGcm9tVGVtcCh0aGlzLnRlbXBlcmF0dXJlKTtcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ1NPTElEJyAmJiB0aGlzLnByZXZQaGFzZSAhPT0gJ1NPTElEJykge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25GcmVlemVMb2NrPy4oKTtcbiAgICB9XG4gICAgdGhpcy5wcmV2UGhhc2UgPSB0aGlzLnBoYXNlO1xuICB9XG5cbiAgcHVibGljIHNldFBpc3Rvbih2YWx1ZTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5waXN0b24gPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIHZhbHVlKSk7XG4gIH1cblxuICBwdWJsaWMgc3Bhd25TcGFya3MoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBudW1iZXIsIGNvdW50OiBudW1iZXIsIHNwZWVkID0gMTcwKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gdGhpcy5ybmcoKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgc3AgPSBzcGVlZCAqICgwLjQ1ICsgdGhpcy5ybmcoKSAqIDAuODUpO1xuICAgICAgY29uc3QgbWF4TGlmZSA9IDAuMjUgKyB0aGlzLnJuZygpICogMC4zNTtcbiAgICAgIHRoaXMuc3BhcmtzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYSkgKiBzcCxcbiAgICAgICAgdnk6IE1hdGguc2luKGEpICogc3AsXG4gICAgICAgIGxpZmU6IG1heExpZmUsXG4gICAgICAgIG1heExpZmUsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzaXplOiAyICsgdGhpcy5ybmcoKSAqIDMuMixcbiAgICAgIH0pO1xuICAgIH1cbiAgICBpZiAodGhpcy5zcGFya3MubGVuZ3RoID4gMjYwKSB7XG4gICAgICB0aGlzLnNwYXJrcy5zcGxpY2UoMCwgdGhpcy5zcGFya3MubGVuZ3RoIC0gMjYwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJSYWluYm93Q2FzY2FkZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5jbGVhclRyaWdnZXJlZCkgcmV0dXJuO1xuICAgIHRoaXMuY2xlYXJUcmlnZ2VyZWQgPSB0cnVlO1xuICAgIHRoaXMuY2xlYXJUaW1lciA9IDA7XG4gICAgY29uc3Qgc3BlY3RydW0gPSBbMHhmZjJhNmQsIDB4ZmY3YjI5LCAweGZmZDEzYiwgMHgzOGZmOGMsIDB4MjhlNWZmLCAweDVjN2NmZiwgMHhjNzRiZmZdO1xuICAgIHRoaXMucmFpbmJvd1JheXMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI0OyBpKyspIHtcbiAgICAgIHRoaXMucmFpbmJvd1JheXMucHVzaCh7XG4gICAgICAgIGFuZ2xlOiAoaSAvIDI0KSAqIE1hdGguUEkgKiAyICsgKHRoaXMucm5nKCkgLSAwLjUpICogMC4wOCxcbiAgICAgICAgY29sb3I6IHNwZWN0cnVtW2kgJSBzcGVjdHJ1bS5sZW5ndGhdLFxuICAgICAgICB3aWR0aDogNSArIHRoaXMucm5nKCkgKiA5LFxuICAgICAgICBsZW5ndGg6IDYwLFxuICAgICAgICBzcGVlZDogNTIwICsgdGhpcy5ybmcoKSAqIDM0MCxcbiAgICAgICAgYWxwaGE6IDAuOSxcbiAgICAgIH0pO1xuICAgIH1cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNwZWN0cnVtLmxlbmd0aDsgaSsrKSB7XG4gICAgICB0aGlzLnNwYXduU3BhcmtzKHRoaXMuZXhpdC54LCB0aGlzLmV4aXQueSwgc3BlY3RydW1baV0sIDEyLCAyNjApO1xuICAgIH1cbiAgICB0aGlzLmNhbGxiYWNrcy5vbkNoYW1iZXJDbGVhcj8uKCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcChcbiAgICBkdDogbnVtYmVyLFxuICAgIGlucHV0RGlyOiBWZWMyLFxuICAgIHBvaW50ZXJUYXJnZXQ6IFZlYzIgfCBudWxsLFxuICAgIGlzUGxheWluZzogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbihkdCwgMC4wMzMpO1xuICAgIHRoaXMuZWxhcHNlZCArPSBjbGFtcGVkRHQ7XG4gICAgaWYgKGlzUGxheWluZyAmJiAhdGhpcy5jbGVhclRyaWdnZXJlZCkge1xuICAgICAgdGhpcy5jaGFtYmVyVGltZSArPSBjbGFtcGVkRHQ7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuY2hhc21IaW50VGltZXIgPiAwKSB0aGlzLmNoYXNtSGludFRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5jaGFzbUhpbnRUaW1lciAtIGNsYW1wZWREdCk7XG4gICAgaWYgKHRoaXMuZ2F0ZUhpbnRUaW1lciA+IDApIHRoaXMuZ2F0ZUhpbnRUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuZ2F0ZUhpbnRUaW1lciAtIGNsYW1wZWREdCk7XG5cbiAgICAvLyAxLiBVcGRhdGUgcGlzdG9uIHBvc2l0aW9uIHNtb290aGx5XG4gICAgY29uc3QgdGFyZ2V0UGlzdG9uWCA9IHRoaXMuY29tcHV0ZVRhcmdldFBpc3RvblgoKTtcbiAgICBjb25zdCBwcmV2UGlzdG9uWCA9IHRoaXMucGlzdG9uWDtcbiAgICB0aGlzLnBpc3RvblggKz0gKHRhcmdldFBpc3RvblggLSB0aGlzLnBpc3RvblgpICogTWF0aC5taW4oMSwgY2xhbXBlZER0ICogOSk7XG4gICAgY29uc3QgcGlzdG9uVmVsWCA9ICh0aGlzLnBpc3RvblggLSBwcmV2UGlzdG9uWCkgLyBNYXRoLm1heChjbGFtcGVkRHQsIDAuMDAxKTtcblxuICAgIC8vIDIuIFVwZGF0ZSBOYW5vLURyb25lIG1vdmVtZW50XG4gICAgaWYgKGlzUGxheWluZyAmJiAhdGhpcy5jbGVhclRyaWdnZXJlZCkge1xuICAgICAgY29uc3QgZHJvbmVNYXhTcGVlZCA9IDM4NTtcbiAgICAgIGxldCB0YXJnZXRWeCA9IDA7XG4gICAgICBsZXQgdGFyZ2V0VnkgPSAwO1xuXG4gICAgICBpZiAoTWF0aC5oeXBvdChpbnB1dERpci54LCBpbnB1dERpci55KSA+IDAuMDgpIHtcbiAgICAgICAgY29uc3QgbGVuID0gTWF0aC5oeXBvdChpbnB1dERpci54LCBpbnB1dERpci55KTtcbiAgICAgICAgdGFyZ2V0VnggPSAoaW5wdXREaXIueCAvIGxlbikgKiBkcm9uZU1heFNwZWVkO1xuICAgICAgICB0YXJnZXRWeSA9IChpbnB1dERpci55IC8gbGVuKSAqIGRyb25lTWF4U3BlZWQ7XG4gICAgICB9IGVsc2UgaWYgKHBvaW50ZXJUYXJnZXQpIHtcbiAgICAgICAgY29uc3QgZHggPSBwb2ludGVyVGFyZ2V0LnggLSB0aGlzLmRyb25lLng7XG4gICAgICAgIGNvbnN0IGR5ID0gcG9pbnRlclRhcmdldC55IC0gdGhpcy5kcm9uZS55O1xuICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgICBpZiAoZGlzdCA+IDYpIHtcbiAgICAgICAgICBjb25zdCBzcGVlZCA9IE1hdGgubWluKGRyb25lTWF4U3BlZWQsIGRpc3QgKiA2LjUpO1xuICAgICAgICAgIHRhcmdldFZ4ID0gKGR4IC8gZGlzdCkgKiBzcGVlZDtcbiAgICAgICAgICB0YXJnZXRWeSA9IChkeSAvIGRpc3QpICogc3BlZWQ7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgY29uc3QgYWNjZWwgPSBNYXRoLm1pbigxLCBjbGFtcGVkRHQgKiAxMik7XG4gICAgICB0aGlzLmRyb25lVmVsLnggKz0gKHRhcmdldFZ4IC0gdGhpcy5kcm9uZVZlbC54KSAqIGFjY2VsO1xuICAgICAgdGhpcy5kcm9uZVZlbC55ICs9ICh0YXJnZXRWeSAtIHRoaXMuZHJvbmVWZWwueSkgKiBhY2NlbDtcbiAgICAgIHRoaXMuZHJvbmUueCArPSB0aGlzLmRyb25lVmVsLnggKiBjbGFtcGVkRHQ7XG4gICAgICB0aGlzLmRyb25lLnkgKz0gdGhpcy5kcm9uZVZlbC55ICogY2xhbXBlZER0O1xuICAgICAgdGhpcy5kcm9uZUFuZ2xlICs9IGNsYW1wZWREdCAqIDEuNDtcbiAgICB9IGVsc2UgaWYgKCFpc1BsYXlpbmcpIHtcbiAgICAgIC8vIEdlbnRsZSBmaWd1cmUtOCBob3ZlciBvbiB0aXRsZSBzY3JlZW5cbiAgICAgIHRoaXMuZHJvbmUueCA9IHRoaXMuY29uZmlnLmRyb25lU3RhcnQueCArIE1hdGguY29zKHRoaXMuZWxhcHNlZCAqIDAuOCkgKiA1NTtcbiAgICAgIHRoaXMuZHJvbmUueSA9IHRoaXMuY29uZmlnLmRyb25lU3RhcnQueSArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDEuNikgKiA0MjtcbiAgICAgIHRoaXMuZHJvbmVBbmdsZSArPSBjbGFtcGVkRHQgKiAxLjE7XG4gICAgfVxuXG4gICAgLy8gQ2xhbXAgZHJvbmUgdG8gY2hhbWJlciArIHNvbGlkIGJhcnJpZXJzIChkcm9uZSBjYW4gZmx5IG92ZXIgY2hhc21zKVxuICAgIGNvbnN0IGRyb25lUiA9IDI0O1xuICAgIHRoaXMuZHJvbmUueCA9IE1hdGgubWF4KHRoaXMucGlzdG9uWCArIGRyb25lUiwgTWF0aC5taW4oQ0hBTUJFUl9CT1VORFMucmlnaHQgLSBkcm9uZVIsIHRoaXMuZHJvbmUueCkpO1xuICAgIHRoaXMuZHJvbmUueSA9IE1hdGgubWF4KENIQU1CRVJfQk9VTkRTLnRvcCArIGRyb25lUiwgTWF0aC5taW4oQ0hBTUJFUl9CT1VORFMuYm90dG9tIC0gZHJvbmVSLCB0aGlzLmRyb25lLnkpKTtcbiAgICB0aGlzLnJlc29sdmVDaXJjbGVSZWN0cyh0aGlzLmRyb25lLCBkcm9uZVIsIGZhbHNlKTtcblxuICAgIC8vIDMuIFVwZGF0ZSBUaGVybWFsIFZlbnRzXG4gICAgZm9yIChjb25zdCB2ZW50IG9mIHRoaXMudmVudHMpIHtcbiAgICAgIHZlbnQudGltZXIgPSAodmVudC50aW1lciArIGNsYW1wZWREdCkgJSB2ZW50LnBlcmlvZDtcbiAgICAgIGNvbnN0IHdhcm5EdXJhdGlvbiA9IDEuMjU7XG4gICAgICBjb25zdCBidXJzdER1cmF0aW9uID0gMC40NTtcbiAgICAgIGNvbnN0IGlkbGVEdXJhdGlvbiA9IE1hdGgubWF4KDEuMiwgdmVudC5wZXJpb2QgLSB3YXJuRHVyYXRpb24gLSBidXJzdER1cmF0aW9uKTtcblxuICAgICAgY29uc3QgcHJldlN0YXRlID0gdmVudC5zdGF0ZTtcbiAgICAgIGlmICh2ZW50LnRpbWVyIDwgaWRsZUR1cmF0aW9uKSB7XG4gICAgICAgIHZlbnQuc3RhdGUgPSAnaWRsZSc7XG4gICAgICAgIHZlbnQuc3RhdGVQcm9ncmVzcyA9IHZlbnQudGltZXIgLyBpZGxlRHVyYXRpb247XG4gICAgICB9IGVsc2UgaWYgKHZlbnQudGltZXIgPCBpZGxlRHVyYXRpb24gKyB3YXJuRHVyYXRpb24pIHtcbiAgICAgICAgdmVudC5zdGF0ZSA9ICd3YXJuaW5nJztcbiAgICAgICAgdmVudC5zdGF0ZVByb2dyZXNzID0gKHZlbnQudGltZXIgLSBpZGxlRHVyYXRpb24pIC8gd2FybkR1cmF0aW9uO1xuICAgICAgICBpZiAocHJldlN0YXRlICE9PSAnd2FybmluZycgJiYgaXNQbGF5aW5nKSB7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3Mub25WZW50V2Fybj8uKCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHZlbnQuc3RhdGUgPSAnYnVyc3QnO1xuICAgICAgICB2ZW50LnN0YXRlUHJvZ3Jlc3MgPSAodmVudC50aW1lciAtIGlkbGVEdXJhdGlvbiAtIHdhcm5EdXJhdGlvbikgLyBidXJzdER1cmF0aW9uO1xuICAgICAgICBpZiAocHJldlN0YXRlICE9PSAnYnVyc3QnICYmIGlzUGxheWluZykge1xuICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVmVudEJ1cnN0Py4oKTtcbiAgICAgICAgICB0aGlzLmFwcGx5VmVudEJ1cnN0KHZlbnQpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNC4gQnVpbGQgTGF0dGljZSBCb25kcyB3aGVuIGNvb2wgKFNPTElEIHBoYXNlKVxuICAgIHRoaXMuYm9uZHMgPSBbXTtcbiAgICBmb3IgKGNvbnN0IGEgb2YgdGhpcy5hdG9tcykge1xuICAgICAgYS5ib25kQ291bnQgPSAwO1xuICAgICAgYS5sYXR0aWNlU3VwcG9ydGVkID0gZmFsc2U7XG4gICAgICBhLmxvY2FsSGVhdCA9IE1hdGgubWF4KDAsIGEubG9jYWxIZWF0IC0gY2xhbXBlZER0ICogNTgpO1xuICAgIH1cblxuICAgIGNvbnN0IGNhbkJvbmRHbG9iYWwgPSB0aGlzLnRlbXBlcmF0dXJlIDw9IDM0O1xuICAgIGNvbnN0IGJvbmRSYW5nZSA9IDM2O1xuICAgIGNvbnN0IGVxRGlzdCA9IDI1LjU7XG5cbiAgICBpZiAoY2FuQm9uZEdsb2JhbCkge1xuICAgICAgY29uc3QgYWRqOiBudW1iZXJbXVtdID0gQXJyYXkuZnJvbSh7IGxlbmd0aDogdGhpcy5hdG9tcy5sZW5ndGggfSwgKCkgPT4gW10pO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmF0b21zLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGEgPSB0aGlzLmF0b21zW2ldO1xuICAgICAgICBpZiAoYS5jYXB0dXJlZCB8fCBhLmxvY2FsSGVhdCA+IDIyKSBjb250aW51ZTtcbiAgICAgICAgZm9yIChsZXQgaiA9IGkgKyAxOyBqIDwgdGhpcy5hdG9tcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgIGNvbnN0IGIgPSB0aGlzLmF0b21zW2pdO1xuICAgICAgICAgIGlmIChiLmNhcHR1cmVkIHx8IGIubG9jYWxIZWF0ID4gMjIpIGNvbnRpbnVlO1xuICAgICAgICAgIGNvbnN0IGR4ID0gYi54IC0gYS54O1xuICAgICAgICAgIGNvbnN0IGR5ID0gYi55IC0gYS55O1xuICAgICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgICAgICAgaWYgKGRpc3QgPCBib25kUmFuZ2UgJiYgZGlzdCA+IDAuMDAxICYmIGEuYm9uZENvdW50IDwgNSAmJiBiLmJvbmRDb3VudCA8IDUpIHtcbiAgICAgICAgICAgIGNvbnN0IHN0cmVuZ3RoID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgKDM0IC0gdGhpcy50ZW1wZXJhdHVyZSkgLyAxOCkpICogKDEgLSBkaXN0IC8gKGJvbmRSYW5nZSAqIDEuMTUpKTtcbiAgICAgICAgICAgIHRoaXMuYm9uZHMucHVzaCh7IGE6IGksIGI6IGosIHN0cmVuZ3RoIH0pO1xuICAgICAgICAgICAgYS5ib25kQ291bnQrKztcbiAgICAgICAgICAgIGIuYm9uZENvdW50Kys7XG4gICAgICAgICAgICBhZGpbaV0ucHVzaChqKTtcbiAgICAgICAgICAgIGFkaltqXS5wdXNoKGkpO1xuXG4gICAgICAgICAgICAvLyBSaWdpZCBjcnlzdGFsIHNwcmluZy1kYW1wZXIgZm9yY2VcbiAgICAgICAgICAgIGNvbnN0IHN0cmV0Y2ggPSBkaXN0IC0gZXFEaXN0O1xuICAgICAgICAgICAgY29uc3QgbnggPSBkeCAvIGRpc3Q7XG4gICAgICAgICAgICBjb25zdCBueSA9IGR5IC8gZGlzdDtcbiAgICAgICAgICAgIGNvbnN0IGtTcHJpbmcgPSAyOCAqICgwLjUgKyBzdHJlbmd0aCk7XG4gICAgICAgICAgICBjb25zdCBmeCA9IG54ICogc3RyZXRjaCAqIGtTcHJpbmc7XG4gICAgICAgICAgICBjb25zdCBmeSA9IG55ICogc3RyZXRjaCAqIGtTcHJpbmc7XG5cbiAgICAgICAgICAgIC8vIFJlbGF0aXZlIHZlbG9jaXR5IGRhbXBpbmcgYWxvbmcgYm9uZFxuICAgICAgICAgICAgY29uc3QgcnZ4ID0gYi52eCAtIGEudng7XG4gICAgICAgICAgICBjb25zdCBydnkgPSBiLnZ5IC0gYS52eTtcbiAgICAgICAgICAgIGNvbnN0IHJlbEFsb25nID0gcnZ4ICogbnggKyBydnkgKiBueTtcbiAgICAgICAgICAgIGNvbnN0IGRhbXAgPSA1LjU7XG4gICAgICAgICAgICBjb25zdCBkZnggPSBueCAqIHJlbEFsb25nICogZGFtcDtcbiAgICAgICAgICAgIGNvbnN0IGRmeSA9IG55ICogcmVsQWxvbmcgKiBkYW1wO1xuXG4gICAgICAgICAgICBhLnZ4ICs9IChmeCArIGRmeCkgKiBjbGFtcGVkRHQ7XG4gICAgICAgICAgICBhLnZ5ICs9IChmeSArIGRmeSkgKiBjbGFtcGVkRHQ7XG4gICAgICAgICAgICBiLnZ4IC09IChmeCArIGRmeCkgKiBjbGFtcGVkRHQ7XG4gICAgICAgICAgICBiLnZ5IC09IChmeSArIGRmeSkgKiBjbGFtcGVkRHQ7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIEJGUyBjb25uZWN0ZWQgbGF0dGljZSBjb21wb25lbnRzOiBjbHVzdGVyID49IDQgZm9ybXMgYSByaWdpZCBicmlkZ2UhXG4gICAgICBjb25zdCB2aXNpdGVkID0gbmV3IFVpbnQ4QXJyYXkodGhpcy5hdG9tcy5sZW5ndGgpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmF0b21zLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmICh2aXNpdGVkW2ldIHx8IGFkaltpXS5sZW5ndGggPT09IDApIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBxdWV1ZSA9IFtpXTtcbiAgICAgICAgY29uc3QgY29tcDogbnVtYmVyW10gPSBbXTtcbiAgICAgICAgdmlzaXRlZFtpXSA9IDE7XG4gICAgICAgIHdoaWxlIChxdWV1ZS5sZW5ndGggPiAwKSB7XG4gICAgICAgICAgY29uc3QgdSA9IHF1ZXVlLnBvcCgpITtcbiAgICAgICAgICBjb21wLnB1c2godSk7XG4gICAgICAgICAgZm9yIChjb25zdCB2IG9mIGFkalt1XSkge1xuICAgICAgICAgICAgaWYgKCF2aXNpdGVkW3ZdKSB7XG4gICAgICAgICAgICAgIHZpc2l0ZWRbdl0gPSAxO1xuICAgICAgICAgICAgICBxdWV1ZS5wdXNoKHYpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBpZiAoY29tcC5sZW5ndGggPj0gNCkge1xuICAgICAgICAgIGZvciAoY29uc3QgaWR4IG9mIGNvbXApIHtcbiAgICAgICAgICAgIHRoaXMuYXRvbXNbaWR4XS5sYXR0aWNlU3VwcG9ydGVkID0gdHJ1ZTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA1LiBVcGRhdGUgQXRvbSBQaHlzaWNzIChTaGVwaGVyZCBmaWVsZCwgVGhlcm1hbCBUaGVybW9zdGF0LCBMaXF1aWQgQ29oZXNpb24pXG4gICAgY29uc3Qgc2hlcGhlcmRSYWRpdXMgPSAyMDU7XG4gICAgY29uc3Qgc2hlcGhlcmRTdHJlbmd0aCA9IHRoaXMucGhhc2UgPT09ICdTT0xJRCcgPyA0MjAgOiB0aGlzLnBoYXNlID09PSAnTElRVUlEJyA/IDM1MCA6IDI4MDtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5hdG9tcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgYSA9IHRoaXMuYXRvbXNbaV07XG5cbiAgICAgIGlmIChhLmNhcHR1cmVkKSB7XG4gICAgICAgIC8vIE9yYml0ICYgY29udmVyZ2UgaW50byBleGl0IHByaXNtIGNvcmVcbiAgICAgICAgYS5jYXB0dXJlVCA9IE1hdGgubWluKDEsIGEuY2FwdHVyZVQgKyBjbGFtcGVkRHQgKiAyLjIpO1xuICAgICAgICBjb25zdCBkeCA9IHRoaXMuZXhpdC54IC0gYS54O1xuICAgICAgICBjb25zdCBkeSA9IHRoaXMuZXhpdC55IC0gYS55O1xuICAgICAgICBhLnggKz0gZHggKiBNYXRoLm1pbigxLCBjbGFtcGVkRHQgKiA3KTtcbiAgICAgICAgYS55ICs9IGR5ICogTWF0aC5taW4oMSwgY2xhbXBlZER0ICogNyk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICAvLyBHZW50bGUgbWFnbmV0aWMgc2hlcGhlcmQgcHVsbCBmcm9tIE5hbm8tRHJvbmVcbiAgICAgIGNvbnN0IGRkeCA9IHRoaXMuZHJvbmUueCAtIGEueDtcbiAgICAgIGNvbnN0IGRkeSA9IHRoaXMuZHJvbmUueSAtIGEueTtcbiAgICAgIGNvbnN0IGREaXN0ID0gTWF0aC5oeXBvdChkZHgsIGRkeSk7XG4gICAgICBpZiAoZERpc3QgPCBzaGVwaGVyZFJhZGl1cyAmJiBkRGlzdCA+IDE2KSB7XG4gICAgICAgIGNvbnN0IGZhbGxvZmYgPSAxIC0gZERpc3QgLyBzaGVwaGVyZFJhZGl1cztcbiAgICAgICAgY29uc3QgcHVsbCA9IHNoZXBoZXJkU3RyZW5ndGggKiAoMC4zNSArIDAuNjUgKiBmYWxsb2ZmKTtcbiAgICAgICAgYS52eCArPSAoZGR4IC8gZERpc3QpICogcHVsbCAqIGNsYW1wZWREdDtcbiAgICAgICAgYS52eSArPSAoZGR5IC8gZERpc3QpICogcHVsbCAqIGNsYW1wZWREdDtcbiAgICAgIH1cblxuICAgICAgLy8gVGhlcm1hbCB0aGVybW9zdGF0OiB0YXJnZXQga2luZXRpYyBzcGVlZCBmcm9tIGVmZmVjdGl2ZSB0ZW1wZXJhdHVyZVxuICAgICAgY29uc3QgZWZmVGVtcCA9IE1hdGgubWluKDEwMCwgdGhpcy50ZW1wZXJhdHVyZSArIGEubG9jYWxIZWF0KTtcbiAgICAgIGNvbnN0IHRhcmdldFNwZWVkID1cbiAgICAgICAgZWZmVGVtcCA8PSAzMlxuICAgICAgICAgID8gMTQgKyAoZWZmVGVtcCAvIDMyKSAqIDMyXG4gICAgICAgICAgOiBlZmZUZW1wIDw9IDY4XG4gICAgICAgICAgICA/IDQ2ICsgKChlZmZUZW1wIC0gMzIpIC8gMzYpICogMTQwXG4gICAgICAgICAgICA6IDE4NiArICgoZWZmVGVtcCAtIDY4KSAvIDMyKSAqIDI2NTtcblxuICAgICAgY29uc3Qgc3BlZWQgPSBNYXRoLmh5cG90KGEudngsIGEudnkpO1xuICAgICAgaWYgKHNwZWVkIDwgMC4wMDEpIHtcbiAgICAgICAgY29uc3QgYW5nID0gdGhpcy5ybmcoKSAqIE1hdGguUEkgKiAyO1xuICAgICAgICBhLnZ4ID0gTWF0aC5jb3MoYW5nKSAqIHRhcmdldFNwZWVkO1xuICAgICAgICBhLnZ5ID0gTWF0aC5zaW4oYW5nKSAqIHRhcmdldFNwZWVkO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gR2VudGxlIHRoZXJtYWwgQnJvd25pYW4ga2ljayBpbiBsaXF1aWQvZ2FzXG4gICAgICAgIGlmIChlZmZUZW1wID4gMzUpIHtcbiAgICAgICAgICBjb25zdCBqaXR0ZXIgPSAoZWZmVGVtcCAtIDM1KSAqIDQuMjtcbiAgICAgICAgICBhLnZ4ICs9ICh0aGlzLnJuZygpIC0gMC41KSAqIGppdHRlciAqIGNsYW1wZWREdDtcbiAgICAgICAgICBhLnZ5ICs9ICh0aGlzLnJuZygpIC0gMC41KSAqIGppdHRlciAqIGNsYW1wZWREdDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJlbGF4IHNwZWVkIHRvd2FyZCB0YXJnZXQgdGhlcm1hbCBzcGVlZFxuICAgICAgICBjb25zdCByZWxheFJhdGUgPSBlZmZUZW1wIDw9IDMyID8gNC4yIDogZWZmVGVtcCA8PSA2OCA/IDIuNCA6IDEuOTtcbiAgICAgICAgY29uc3QgbmV3U3BlZWQgPSBzcGVlZCArICh0YXJnZXRTcGVlZCAtIHNwZWVkKSAqIE1hdGgubWluKDEsIGNsYW1wZWREdCAqIHJlbGF4UmF0ZSk7XG4gICAgICAgIGNvbnN0IG1heFNwZWVkID0gNTQwO1xuICAgICAgICBjb25zdCBjbGFtcGVkU3BkID0gTWF0aC5taW4obWF4U3BlZWQsIG5ld1NwZWVkKTtcbiAgICAgICAgYS52eCA9IChhLnZ4IC8gc3BlZWQpICogY2xhbXBlZFNwZDtcbiAgICAgICAgYS52eSA9IChhLnZ5IC8gc3BlZWQpICogY2xhbXBlZFNwZDtcbiAgICAgIH1cblxuICAgICAgLy8gSW50ZWdyYXRlIHBvc2l0aW9uXG4gICAgICBhLnggKz0gYS52eCAqIGNsYW1wZWREdDtcbiAgICAgIGEueSArPSBhLnZ5ICogY2xhbXBlZER0O1xuXG4gICAgICAvLyBSZWNvcmQga2luZXRpYyB0cmFpbFxuICAgICAgYS50cmFpbC5wdXNoKHsgeDogYS54LCB5OiBhLnkgfSk7XG4gICAgICBjb25zdCBtYXhUcmFpbCA9IGVmZlRlbXAgPiA2NSA/IDExIDogZWZmVGVtcCA+IDMyID8gNyA6IDQ7XG4gICAgICB3aGlsZSAoYS50cmFpbC5sZW5ndGggPiBtYXhUcmFpbCkge1xuICAgICAgICBhLnRyYWlsLnNoaWZ0KCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNi4gQXRvbS1BdG9tIEVsYXN0aWMgQ29sbGlzaW9ucyArIExpcXVpZCBDb2hlc2lvblxuICAgIGNvbnN0IGxpcXVpZENvaGVzaW9uID0gdGhpcy50ZW1wZXJhdHVyZSA+IDMyICYmIHRoaXMudGVtcGVyYXR1cmUgPCA2ODtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuYXRvbXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSB0aGlzLmF0b21zW2ldO1xuICAgICAgaWYgKGEuY2FwdHVyZWQpIGNvbnRpbnVlO1xuICAgICAgZm9yIChsZXQgaiA9IGkgKyAxOyBqIDwgdGhpcy5hdG9tcy5sZW5ndGg7IGorKykge1xuICAgICAgICBjb25zdCBiID0gdGhpcy5hdG9tc1tqXTtcbiAgICAgICAgaWYgKGIuY2FwdHVyZWQpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBkeCA9IGIueCAtIGEueDtcbiAgICAgICAgY29uc3QgZHkgPSBiLnkgLSBhLnk7XG4gICAgICAgIGNvbnN0IGRpc3RTcSA9IGR4ICogZHggKyBkeSAqIGR5O1xuICAgICAgICBjb25zdCBtaW5EaXN0ID0gYS5yYWRpdXMgKyBiLnJhZGl1cztcblxuICAgICAgICBpZiAoZGlzdFNxIDwgbWluRGlzdCAqIG1pbkRpc3QgJiYgZGlzdFNxID4gMC4wMDAxKSB7XG4gICAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguc3FydChkaXN0U3EpO1xuICAgICAgICAgIGNvbnN0IG54ID0gZHggLyBkaXN0O1xuICAgICAgICAgIGNvbnN0IG55ID0gZHkgLyBkaXN0O1xuICAgICAgICAgIGNvbnN0IG92ZXJsYXAgPSAobWluRGlzdCAtIGRpc3QpICogMC41O1xuICAgICAgICAgIGEueCAtPSBueCAqIG92ZXJsYXA7XG4gICAgICAgICAgYS55IC09IG55ICogb3ZlcmxhcDtcbiAgICAgICAgICBiLnggKz0gbnggKiBvdmVybGFwO1xuICAgICAgICAgIGIueSArPSBueSAqIG92ZXJsYXA7XG5cbiAgICAgICAgICBjb25zdCBydnggPSBiLnZ4IC0gYS52eDtcbiAgICAgICAgICBjb25zdCBydnkgPSBiLnZ5IC0gYS52eTtcbiAgICAgICAgICBjb25zdCB2ZWxBbG9uZ05vcm1hbCA9IHJ2eCAqIG54ICsgcnZ5ICogbnk7XG4gICAgICAgICAgaWYgKHZlbEFsb25nTm9ybWFsIDwgMCkge1xuICAgICAgICAgICAgY29uc3QgcmVzdGl0dXRpb24gPSB0aGlzLnBoYXNlID09PSAnU09MSUQnID8gMC40NSA6IHRoaXMucGhhc2UgPT09ICdMSVFVSUQnID8gMC44NSA6IDAuOTk7XG4gICAgICAgICAgICBjb25zdCBpbXAgPSAoLSgxICsgcmVzdGl0dXRpb24pICogdmVsQWxvbmdOb3JtYWwpICogMC41O1xuICAgICAgICAgICAgYS52eCAtPSBpbXAgKiBueDtcbiAgICAgICAgICAgIGEudnkgLT0gaW1wICogbnk7XG4gICAgICAgICAgICBiLnZ4ICs9IGltcCAqIG54O1xuICAgICAgICAgICAgYi52eSArPSBpbXAgKiBueTtcblxuICAgICAgICAgICAgaWYgKE1hdGguYWJzKHZlbEFsb25nTm9ybWFsKSA+IDE5MCAmJiBpc1BsYXlpbmcpIHtcbiAgICAgICAgICAgICAgdGhpcy5yZWNlbnRJbXB1bHNlICs9IE1hdGguYWJzKHZlbEFsb25nTm9ybWFsKSAqIDAuMDM7XG4gICAgICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQ29sbGlkZT8uKE1hdGgubWluKDEsIE1hdGguYWJzKHZlbEFsb25nTm9ybWFsKSAvIDQ1MCkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIGlmIChsaXF1aWRDb2hlc2lvbiAmJiBkaXN0U3EgPCA1NCAqIDU0ICYmIGRpc3RTcSA+IG1pbkRpc3QgKiBtaW5EaXN0KSB7XG4gICAgICAgICAgLy8gTWlsZCBpbnRlcm1vbGVjdWxhciBjb2hlc2lvbiBpbiBsaXF1aWQgcGhhc2VcbiAgICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5zcXJ0KGRpc3RTcSk7XG4gICAgICAgICAgY29uc3QgcHVsbCA9IDM2ICogY2xhbXBlZER0O1xuICAgICAgICAgIGNvbnN0IG54ID0gZHggLyBkaXN0O1xuICAgICAgICAgIGNvbnN0IG55ID0gZHkgLyBkaXN0O1xuICAgICAgICAgIGEudnggKz0gbnggKiBwdWxsO1xuICAgICAgICAgIGEudnkgKz0gbnkgKiBwdWxsO1xuICAgICAgICAgIGIudnggLT0gbnggKiBwdWxsO1xuICAgICAgICAgIGIudnkgLT0gbnkgKiBwdWxsO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNy4gQm91bmRhcnksIFBpc3RvbiwgV2FsbCwgR2F0ZSwgTGFzZXIgJiBDaGFzbSBDb2xsaXNpb25zIGZvciBBdG9tc1xuICAgIGZvciAoY29uc3QgYSBvZiB0aGlzLmF0b21zKSB7XG4gICAgICBpZiAoYS5jYXB0dXJlZCkgY29udGludWU7XG5cbiAgICAgIC8vIE1vdmFibGUgTGVmdCBQaXN0b24gV2FsbFxuICAgICAgaWYgKGEueCAtIGEucmFkaXVzIDwgdGhpcy5waXN0b25YKSB7XG4gICAgICAgIGEueCA9IHRoaXMucGlzdG9uWCArIGEucmFkaXVzO1xuICAgICAgICBhLnZ4ID0gTWF0aC5hYnMoYS52eCkgKiAwLjk2ICsgTWF0aC5tYXgoMCwgcGlzdG9uVmVsWCAqIDAuOCk7XG4gICAgICAgIHRoaXMucmVjZW50SW1wdWxzZSArPSBNYXRoLmFicyhhLnZ4KSAqIDAuMDQ7XG4gICAgICB9XG4gICAgICAvLyBSaWdodCwgVG9wLCBCb3R0b20gQ2hhbWJlciBXYWxsc1xuICAgICAgaWYgKGEueCArIGEucmFkaXVzID4gQ0hBTUJFUl9CT1VORFMucmlnaHQpIHtcbiAgICAgICAgYS54ID0gQ0hBTUJFUl9CT1VORFMucmlnaHQgLSBhLnJhZGl1cztcbiAgICAgICAgYS52eCA9IC1NYXRoLmFicyhhLnZ4KSAqIDAuOTY7XG4gICAgICAgIHRoaXMucmVjZW50SW1wdWxzZSArPSBNYXRoLmFicyhhLnZ4KSAqIDAuMDQ7XG4gICAgICB9XG4gICAgICBpZiAoYS55IC0gYS5yYWRpdXMgPCBDSEFNQkVSX0JPVU5EUy50b3ApIHtcbiAgICAgICAgYS55ID0gQ0hBTUJFUl9CT1VORFMudG9wICsgYS5yYWRpdXM7XG4gICAgICAgIGEudnkgPSBNYXRoLmFicyhhLnZ5KSAqIDAuOTY7XG4gICAgICAgIHRoaXMucmVjZW50SW1wdWxzZSArPSBNYXRoLmFicyhhLnZ5KSAqIDAuMDM7XG4gICAgICB9XG4gICAgICBpZiAoYS55ICsgYS5yYWRpdXMgPiBDSEFNQkVSX0JPVU5EUy5ib3R0b20pIHtcbiAgICAgICAgYS55ID0gQ0hBTUJFUl9CT1VORFMuYm90dG9tIC0gYS5yYWRpdXM7XG4gICAgICAgIGEudnkgPSAtTWF0aC5hYnMoYS52eSkgKiAwLjk2O1xuICAgICAgICB0aGlzLnJlY2VudEltcHVsc2UgKz0gTWF0aC5hYnMoYS52eSkgKiAwLjAzO1xuICAgICAgfVxuXG4gICAgICAvLyBTb2xpZCB3YWxscywgUHJlc3N1cmUgR2F0ZXMsIExhc2VyIExvY2tzXG4gICAgICB0aGlzLnJlc29sdmVBdG9tT2JzdGFjbGVzKGEsIGlzUGxheWluZyk7XG5cbiAgICAgIC8vIFZvaWQgQ2hhc21zOiBsb29zZSAobm9uLWxhdHRpY2UpIGF0b21zIGJvdW5jZSBvZmYgY2hhc20gZWRnZXMhXG4gICAgICBmb3IgKGNvbnN0IGNoYXNtIG9mIHRoaXMuY2hhc21zKSB7XG4gICAgICAgIGlmICghYS5sYXR0aWNlU3VwcG9ydGVkKSB7XG4gICAgICAgICAgY29uc3QgaGl0ID0gdGhpcy5wdXNoQ2lyY2xlT3V0T2ZSZWN0KGEsIGEucmFkaXVzLCBjaGFzbS54LCBjaGFzbS55LCBjaGFzbS53LCBjaGFzbS5oLCAwLjcyKTtcbiAgICAgICAgICBpZiAoaGl0KSB7XG4gICAgICAgICAgICBjaGFzbS5yZXBlbEZsYXNoID0gMTtcbiAgICAgICAgICAgIGlmICh0aGlzLmNoYXNtSGludFRpbWVyIDw9IDAgJiYgaXNQbGF5aW5nKSB7XG4gICAgICAgICAgICAgIHRoaXMuY2hhc21IaW50VGltZXIgPSAyLjY7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICB0aGlzLnNwYXduU3BhcmtzKGEueCwgYS55LCAweDM4ZThmZiwgMywgOTUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBFeGl0IFByaXNtIENhcHR1cmUgQ2hlY2tcbiAgICAgIGlmIChpc1BsYXlpbmcgJiYgIXRoaXMuY2xlYXJUcmlnZ2VyZWQpIHtcbiAgICAgICAgY29uc3QgZWR4ID0gdGhpcy5leGl0LnggLSBhLng7XG4gICAgICAgIGNvbnN0IGVkeSA9IHRoaXMuZXhpdC55IC0gYS55O1xuICAgICAgICBjb25zdCBlRGlzdCA9IE1hdGguaHlwb3QoZWR4LCBlZHkpO1xuICAgICAgICBpZiAoZURpc3QgPCB0aGlzLmV4aXQucmFkaXVzKSB7XG4gICAgICAgICAgYS5jYXB0dXJlZCA9IHRydWU7XG4gICAgICAgICAgYS5jYXB0dXJlVCA9IDA7XG4gICAgICAgICAgdGhpcy5leGl0LmNhcHR1cmVkQ291bnQrKztcbiAgICAgICAgICB0aGlzLnNwYXduU3BhcmtzKGEueCwgYS55LCB0ZW1wVG9Db2xvcih0aGlzLnRlbXBlcmF0dXJlICsgYS5sb2NhbEhlYXQpLCA2LCAxMzApO1xuICAgICAgICAgIGlmICh0aGlzLmV4aXQuY2FwdHVyZWRDb3VudCA+PSB0aGlzLmV4aXQudGFyZ2V0Q291bnQpIHtcbiAgICAgICAgICAgIHRoaXMudHJpZ2dlclJhaW5ib3dDYXNjYWRlKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gOC4gVXBkYXRlIExhdHRpY2UgUmVzb25hbmNlIFN3aXRjaGVzXG4gICAgZm9yIChjb25zdCBzdyBvZiB0aGlzLnN3aXRjaGVzKSB7XG4gICAgICBpZiAoc3cubG9ja2VkKSBjb250aW51ZTtcbiAgICAgIGxldCBzb2xpZENvdW50ID0gMDtcbiAgICAgIGZvciAoY29uc3QgYSBvZiB0aGlzLmF0b21zKSB7XG4gICAgICAgIGlmIChhLmNhcHR1cmVkKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QoYS54IC0gc3cueCwgYS55IC0gc3cueSk7XG4gICAgICAgIGlmIChkIDwgc3cucmFkaXVzICsgYS5yYWRpdXMgJiYgdGhpcy5waGFzZSA9PT0gJ1NPTElEJyAmJiBhLmxvY2FsSGVhdCA8IDI1KSB7XG4gICAgICAgICAgc29saWRDb3VudCsrO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAoc29saWRDb3VudCA+PSA0KSB7XG4gICAgICAgIHN3LmNoYXJnZSA9IE1hdGgubWluKDEsIHN3LmNoYXJnZSArIGNsYW1wZWREdCAqIDAuODUpO1xuICAgICAgICBpZiAoc3cuY2hhcmdlID49IDEpIHtcbiAgICAgICAgICBzdy5sb2NrZWQgPSB0cnVlO1xuICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU3dpdGNoTG9jaz8uKCk7XG4gICAgICAgICAgdGhpcy5zcGF3blNwYXJrcyhzdy54LCBzdy55LCAweDM4ZThmZiwgMjIsIDIxMCk7XG4gICAgICAgICAgZm9yIChjb25zdCBsYXNlciBvZiB0aGlzLmxhc2Vycykge1xuICAgICAgICAgICAgaWYgKGxhc2VyLmlkID09PSBzdy51bmxvY2tzTGFzZXJJZCkge1xuICAgICAgICAgICAgICBsYXNlci5vcGVuID0gdHJ1ZTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHN3LmNoYXJnZSA9IE1hdGgubWF4KDAsIHN3LmNoYXJnZSAtIGNsYW1wZWREdCAqIDAuMzUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDkuIEFuaW1hdGUgZ2F0ZXMsIGxhc2VycywgY2hhc21zLCBzcGFya3MsIHJhaW5ib3cgcmF5c1xuICAgIGZvciAoY29uc3QgZyBvZiB0aGlzLmdhdGVzKSB7XG4gICAgICBnLmhpdEZsYXNoID0gTWF0aC5tYXgoMCwgZy5oaXRGbGFzaCAtIGNsYW1wZWREdCAqIDQuNSk7XG4gICAgICBpZiAoZy5icm9rZW4pIGcuYnJlYWtBbmltID0gTWF0aC5taW4oMSwgZy5icmVha0FuaW0gKyBjbGFtcGVkRHQgKiAyLjUpO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IGwgb2YgdGhpcy5sYXNlcnMpIHtcbiAgICAgIGlmIChsLm9wZW4pIGwub3BlbkFuaW0gPSBNYXRoLm1pbigxLCBsLm9wZW5BbmltICsgY2xhbXBlZER0ICogMy4wKTtcbiAgICB9XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2hhc21zKSB7XG4gICAgICBjLnJlcGVsRmxhc2ggPSBNYXRoLm1heCgwLCBjLnJlcGVsRmxhc2ggLSBjbGFtcGVkRHQgKiAyLjUpO1xuICAgIH1cbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnNwYXJrc1tpXTtcbiAgICAgIHMueCArPSBzLnZ4ICogY2xhbXBlZER0O1xuICAgICAgcy55ICs9IHMudnkgKiBjbGFtcGVkRHQ7XG4gICAgICBzLnZ4ICo9IDAuOTQ7XG4gICAgICBzLnZ5ICo9IDAuOTQ7XG4gICAgICBzLmxpZmUgLT0gY2xhbXBlZER0O1xuICAgICAgaWYgKHMubGlmZSA8PSAwKSB0aGlzLnNwYXJrcy5zcGxpY2UoaSwgMSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuY2xlYXJUcmlnZ2VyZWQpIHtcbiAgICAgIHRoaXMuY2xlYXJUaW1lciArPSBjbGFtcGVkRHQ7XG4gICAgICBmb3IgKGNvbnN0IHJheSBvZiB0aGlzLnJhaW5ib3dSYXlzKSB7XG4gICAgICAgIHJheS5sZW5ndGggPSBNYXRoLm1pbigxMTUwLCByYXkubGVuZ3RoICsgcmF5LnNwZWVkICogY2xhbXBlZER0KTtcbiAgICAgICAgcmF5LmFuZ2xlICs9IGNsYW1wZWREdCAqIDAuMjU7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMTAuIENvbXB1dGUgUmVhbGlzdGljIFByZXNzdXJlIChrUGEpIGZyb20gSWRlYWwgR2FzIExhdyBQIFx1MjIxRCBUIC8gViArIGNvbGxpc2lvbiBpbXB1bHNlXG4gICAgY29uc3Qgdm9sUmF0aW8gPSBNYXRoLm1heCgwLjM1LCB0aGlzLmdldFZvbHVtZVBlcmNlbnQoKSAvIDEwMCk7XG4gICAgY29uc3Qga2VsdmluID0gdGVtcFRvS2VsdmluKHRoaXMudGVtcGVyYXR1cmUpO1xuICAgIGNvbnN0IGlkZWFsS3BhID0gKGtlbHZpbiAvIDMwMCkgKiAoMTAxIC8gdm9sUmF0aW8pO1xuICAgIHRoaXMucmVjZW50SW1wdWxzZSAqPSBNYXRoLnBvdygwLjIsIGNsYW1wZWREdCk7XG4gICAgY29uc3QgdGFyZ2V0UHJlc3N1cmUgPSBNYXRoLnJvdW5kKGlkZWFsS3BhICsgTWF0aC5taW4oMTgwLCB0aGlzLnJlY2VudEltcHVsc2UgKiAxLjQpKTtcbiAgICB0aGlzLnByZXNzdXJlS3BhICs9ICh0YXJnZXRQcmVzc3VyZSAtIHRoaXMucHJlc3N1cmVLcGEpICogTWF0aC5taW4oMSwgY2xhbXBlZER0ICogNik7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5VmVudEJ1cnN0KHZlbnQ6IFRoZXJtYWxWZW50KTogdm9pZCB7XG4gICAgdGhpcy5zcGF3blNwYXJrcyh2ZW50LngsIHZlbnQueSwgMHhmZjVhMjYsIDIwLCAyOTApO1xuICAgIHRoaXMuc3Bhd25TcGFya3ModmVudC54LCB2ZW50LnksIDB4ZmZkMTNiLCAxMiwgMjIwKTtcbiAgICBmb3IgKGNvbnN0IGEgb2YgdGhpcy5hdG9tcykge1xuICAgICAgaWYgKGEuY2FwdHVyZWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZHggPSBhLnggLSB2ZW50Lng7XG4gICAgICBjb25zdCBkeSA9IGEueSAtIHZlbnQueTtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgICBpZiAoZGlzdCA8IHZlbnQuYmxhc3RSYWRpdXMgJiYgZGlzdCA+IDAuMDAxKSB7XG4gICAgICAgIGNvbnN0IHBvd2VyID0gMSAtIGRpc3QgLyB2ZW50LmJsYXN0UmFkaXVzO1xuICAgICAgICBjb25zdCBib29zdCA9IDI0MCArIHBvd2VyICogMzAwO1xuICAgICAgICBhLnZ4ICs9IChkeCAvIGRpc3QpICogYm9vc3Q7XG4gICAgICAgIGEudnkgKz0gKGR5IC8gZGlzdCkgKiBib29zdDtcbiAgICAgICAgYS5sb2NhbEhlYXQgPSBNYXRoLm1pbigxMDAsIGEubG9jYWxIZWF0ICsgNzUgKyBwb3dlciAqIDM1KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlc29sdmVDaXJjbGVSZWN0cyhwb3M6IFZlYzIsIHJhZGl1czogbnVtYmVyLCBfaXNBdG9tOiBib29sZWFuKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCB3IG9mIHRoaXMud2FsbHMpIHtcbiAgICAgIHRoaXMucHVzaFBvc091dE9mUmVjdChwb3MsIHJhZGl1cywgdy54LCB3LnksIHcudywgdy5oKTtcbiAgICB9XG4gICAgZm9yIChjb25zdCBnIG9mIHRoaXMuZ2F0ZXMpIHtcbiAgICAgIGlmICghZy5icm9rZW4pIHtcbiAgICAgICAgdGhpcy5wdXNoUG9zT3V0T2ZSZWN0KHBvcywgcmFkaXVzLCBnLngsIGcueSwgZy53LCBnLmgpO1xuICAgICAgfVxuICAgIH1cbiAgICBmb3IgKGNvbnN0IGwgb2YgdGhpcy5sYXNlcnMpIHtcbiAgICAgIGlmICghbC5vcGVuKSB7XG4gICAgICAgIHRoaXMucHVzaFBvc091dE9mUmVjdChwb3MsIHJhZGl1cywgbC54LCBsLnksIGwudywgbC5oKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlc29sdmVBdG9tT2JzdGFjbGVzKGE6IEF0b21QYXJ0aWNsZSwgaXNQbGF5aW5nOiBib29sZWFuKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCB3IG9mIHRoaXMud2FsbHMpIHtcbiAgICAgIHRoaXMucHVzaENpcmNsZU91dE9mUmVjdChhLCBhLnJhZGl1cywgdy54LCB3LnksIHcudywgdy5oLCAwLjk0KTtcbiAgICB9XG4gICAgZm9yIChjb25zdCBnIG9mIHRoaXMuZ2F0ZXMpIHtcbiAgICAgIGlmIChnLmJyb2tlbikgY29udGludWU7XG4gICAgICBjb25zdCBpbXBhY3RTcGVlZCA9IE1hdGguaHlwb3QoYS52eCwgYS52eSk7XG4gICAgICBjb25zdCBoaXQgPSB0aGlzLnB1c2hDaXJjbGVPdXRPZlJlY3QoYSwgYS5yYWRpdXMsIGcueCwgZy55LCBnLncsIGcuaCwgMC45Nik7XG4gICAgICBpZiAoaGl0ICYmIGlzUGxheWluZykge1xuICAgICAgICBpZiAoaW1wYWN0U3BlZWQgPj0gMTgwKSB7XG4gICAgICAgICAgY29uc3Qgdm9sQm9vc3QgPSAxMDAgLyBNYXRoLm1heCg0NSwgdGhpcy5nZXRWb2x1bWVQZXJjZW50KCkpO1xuICAgICAgICAgIGNvbnN0IGdhaW4gPSAoaW1wYWN0U3BlZWQgLSAxNDUpICogMC4wNDIgKiB2b2xCb29zdDtcbiAgICAgICAgICBnLmVuZXJneSA9IE1hdGgubWluKGcubWF4RW5lcmd5LCBnLmVuZXJneSArIGdhaW4pO1xuICAgICAgICAgIGcuaGl0Rmxhc2ggPSAxO1xuICAgICAgICAgIHRoaXMuc3Bhd25TcGFya3MoYS54LCBhLnksIDB4ZmY0MDg4LCA0LCAxNjApO1xuICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uR2F0ZUhpdD8uKGcuZW5lcmd5IC8gZy5tYXhFbmVyZ3kpO1xuICAgICAgICAgIGlmIChnLmVuZXJneSA+PSBnLm1heEVuZXJneSkge1xuICAgICAgICAgICAgZy5icm9rZW4gPSB0cnVlO1xuICAgICAgICAgICAgdGhpcy5zcGF3blNwYXJrcyhnLnggKyBnLncgLyAyLCBnLnkgKyBnLmggLyAyLCAweGZmNDA4OCwgMjIsIDMxMCk7XG4gICAgICAgICAgICB0aGlzLnNwYXduU3BhcmtzKGcueCArIGcudyAvIDIsIGcueSArIGcuaCAvIDIsIDB4ZmZkMTNiLCAxNiwgMjYwKTtcbiAgICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uR2F0ZUJyZWFrPy4oKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5nYXRlSGludFRpbWVyIDw9IDApIHtcbiAgICAgICAgICB0aGlzLmdhdGVIaW50VGltZXIgPSAyLjY7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgZm9yIChjb25zdCBsIG9mIHRoaXMubGFzZXJzKSB7XG4gICAgICBpZiAoIWwub3Blbikge1xuICAgICAgICB0aGlzLnB1c2hDaXJjbGVPdXRPZlJlY3QoYSwgYS5yYWRpdXMsIGwueCwgbC55LCBsLncsIGwuaCwgMC45Mik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwdXNoUG9zT3V0T2ZSZWN0KHBvczogVmVjMiwgcjogbnVtYmVyLCByeDogbnVtYmVyLCByeTogbnVtYmVyLCBydzogbnVtYmVyLCByaDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgY29uc3QgY3ggPSBNYXRoLm1heChyeCwgTWF0aC5taW4ocG9zLngsIHJ4ICsgcncpKTtcbiAgICBjb25zdCBjeSA9IE1hdGgubWF4KHJ5LCBNYXRoLm1pbihwb3MueSwgcnkgKyByaCkpO1xuICAgIGNvbnN0IGR4ID0gcG9zLnggLSBjeDtcbiAgICBjb25zdCBkeSA9IHBvcy55IC0gY3k7XG4gICAgY29uc3QgZGlzdFNxID0gZHggKiBkeCArIGR5ICogZHk7XG4gICAgaWYgKGRpc3RTcSA+PSByICogcikgcmV0dXJuIGZhbHNlO1xuICAgIGlmIChkaXN0U3EgPiAwLjAwMDEpIHtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLnNxcnQoZGlzdFNxKTtcbiAgICAgIHBvcy54ID0gY3ggKyAoZHggLyBkaXN0KSAqIHI7XG4gICAgICBwb3MueSA9IGN5ICsgKGR5IC8gZGlzdCkgKiByO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBJbnNpZGUgcmVjdCBjZW50ZXIgZmFsbGJhY2s6IHB1c2ggbGVmdCBvciByaWdodFxuICAgICAgY29uc3QgZExlZnQgPSBNYXRoLmFicyhwb3MueCAtIHJ4KTtcbiAgICAgIGNvbnN0IGRSaWdodCA9IE1hdGguYWJzKHJ4ICsgcncgLSBwb3MueCk7XG4gICAgICBpZiAoZExlZnQgPCBkUmlnaHQpIHBvcy54ID0gcnggLSByO1xuICAgICAgZWxzZSBwb3MueCA9IHJ4ICsgcncgKyByO1xuICAgIH1cbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgcHVzaENpcmNsZU91dE9mUmVjdChcbiAgICBhOiBBdG9tUGFydGljbGUsXG4gICAgcjogbnVtYmVyLFxuICAgIHJ4OiBudW1iZXIsXG4gICAgcnk6IG51bWJlcixcbiAgICBydzogbnVtYmVyLFxuICAgIHJoOiBudW1iZXIsXG4gICAgcmVzdGl0dXRpb246IG51bWJlclxuICApOiBib29sZWFuIHtcbiAgICBjb25zdCBjeCA9IE1hdGgubWF4KHJ4LCBNYXRoLm1pbihhLngsIHJ4ICsgcncpKTtcbiAgICBjb25zdCBjeSA9IE1hdGgubWF4KHJ5LCBNYXRoLm1pbihhLnksIHJ5ICsgcmgpKTtcbiAgICBjb25zdCBkeCA9IGEueCAtIGN4O1xuICAgIGNvbnN0IGR5ID0gYS55IC0gY3k7XG4gICAgY29uc3QgZGlzdFNxID0gZHggKiBkeCArIGR5ICogZHk7XG4gICAgaWYgKGRpc3RTcSA+PSByICogcikgcmV0dXJuIGZhbHNlO1xuXG4gICAgbGV0IG54ID0gMDtcbiAgICBsZXQgbnkgPSAwO1xuICAgIGlmIChkaXN0U3EgPiAwLjAwMDEpIHtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLnNxcnQoZGlzdFNxKTtcbiAgICAgIG54ID0gZHggLyBkaXN0O1xuICAgICAgbnkgPSBkeSAvIGRpc3Q7XG4gICAgICBhLnggPSBjeCArIG54ICogcjtcbiAgICAgIGEueSA9IGN5ICsgbnkgKiByO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBkTGVmdCA9IE1hdGguYWJzKGEueCAtIHJ4KTtcbiAgICAgIGNvbnN0IGRSaWdodCA9IE1hdGguYWJzKHJ4ICsgcncgLSBhLngpO1xuICAgICAgY29uc3QgZFRvcCA9IE1hdGguYWJzKGEueSAtIHJ5KTtcbiAgICAgIGNvbnN0IGRCb3QgPSBNYXRoLmFicyhyeSArIHJoIC0gYS55KTtcbiAgICAgIGNvbnN0IG0gPSBNYXRoLm1pbihkTGVmdCwgZFJpZ2h0LCBkVG9wLCBkQm90KTtcbiAgICAgIGlmIChtID09PSBkTGVmdCkge1xuICAgICAgICBueCA9IC0xO1xuICAgICAgICBhLnggPSByeCAtIHI7XG4gICAgICB9IGVsc2UgaWYgKG0gPT09IGRSaWdodCkge1xuICAgICAgICBueCA9IDE7XG4gICAgICAgIGEueCA9IHJ4ICsgcncgKyByO1xuICAgICAgfSBlbHNlIGlmIChtID09PSBkVG9wKSB7XG4gICAgICAgIG55ID0gLTE7XG4gICAgICAgIGEueSA9IHJ5IC0gcjtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIG55ID0gMTtcbiAgICAgICAgYS55ID0gcnkgKyByaCArIHI7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgZG90ID0gYS52eCAqIG54ICsgYS52eSAqIG55O1xuICAgIGlmIChkb3QgPCAwKSB7XG4gICAgICBhLnZ4IC09ICgxICsgcmVzdGl0dXRpb24pICogZG90ICogbng7XG4gICAgICBhLnZ5IC09ICgxICsgcmVzdGl0dXRpb24pICogZG90ICogbnk7XG4gICAgfVxuICAgIHJldHVybiB0cnVlO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU1RPUkFHRV9LRVkgPSAndGhlcm1hbF9wYXJ0aWNsZV9ib3VuY2Vfc2F2ZV92MSc7XG5jb25zdCBtZW1vcnlTdG9yZSA9IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmc+KCk7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIGhpZ2hlc3RDaGFtYmVyOiAwLFxuICBiZXN0U2NvcmU6IDAsXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbEZhbGxiYWNrKGtleTogc3RyaW5nKTogc3RyaW5nIHwgbnVsbCB7XG4gIHRyeSB7XG4gICAgcmV0dXJuIHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gbWVtb3J5U3RvcmUuZ2V0KGtleSkgPz8gbnVsbDtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsRmFsbGJhY2soa2V5OiBzdHJpbmcsIHZhbDogc3RyaW5nKTogdm9pZCB7XG4gIG1lbW9yeVN0b3JlLnNldChrZXksIHZhbCk7XG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKGtleSwgdmFsKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gU2FuZGJveGVkIGlmcmFtZSB3aXRob3V0IGxvY2FsU3RvcmFnZSBhY2Nlc3M7IG1lbW9yeVN0b3JlIGhvbGRzIHNlc3Npb24gc3RhdGUuXG4gIH1cbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTYXZlRGF0YSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIHRyeSB7XG4gICAgbGV0IHJhdzogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gICAgaWYgKHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlPy5nZXRJdGVtKSB7XG4gICAgICByYXcgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICB3aW5kb3cucGlsbG93Zm9ydC5zdG9yYWdlLmdldEl0ZW0oU1RPUkFHRV9LRVkpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA1MDApKSxcbiAgICAgIF0pO1xuICAgIH0gZWxzZSB7XG4gICAgICByYXcgPSByZWFkTG9jYWxGYWxsYmFjayhTVE9SQUdFX0tFWSk7XG4gICAgfVxuICAgIGlmICghcmF3KSByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUgfTtcbiAgICBjb25zdCBwYXJzZWQgPSBKU09OLnBhcnNlKHJhdykgYXMgUGFydGlhbDxTYXZlRGF0YT47XG4gICAgcmV0dXJuIHtcbiAgICAgIGhpZ2hlc3RDaGFtYmVyOiB0eXBlb2YgcGFyc2VkLmhpZ2hlc3RDaGFtYmVyID09PSAnbnVtYmVyJyA/IHBhcnNlZC5oaWdoZXN0Q2hhbWJlciA6IDAsXG4gICAgICBiZXN0U2NvcmU6IHR5cGVvZiBwYXJzZWQuYmVzdFNjb3JlID09PSAnbnVtYmVyJyA/IHBhcnNlZC5iZXN0U2NvcmUgOiAwLFxuICAgICAgbXV0ZWQ6IEJvb2xlYW4ocGFyc2VkLm11dGVkKSxcbiAgICB9O1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUgfTtcbiAgfVxufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gcGVyc2lzdFNhdmVEYXRhKGRhdGE6IFNhdmVEYXRhKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeShkYXRhKTtcbiAgdHJ5IHtcbiAgICBpZiAod2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U/LnNldEl0ZW0pIHtcbiAgICAgIGF3YWl0IHdpbmRvdy5waWxsb3dmb3J0LnN0b3JhZ2Uuc2V0SXRlbShTVE9SQUdFX0tFWSwgc2VyaWFsaXplZCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHdyaXRlTG9jYWxGYWxsYmFjayhTVE9SQUdFX0tFWSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICB3cml0ZUxvY2FsRmFsbGJhY2soU1RPUkFHRV9LRVksIHNlcmlhbGl6ZWQpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7OztBQ1duQixNQUFNLFlBQW9DO0FBQUEsSUFDeEMsU0FBUztBQUFBLElBQ1QsYUFBYTtBQUFBLElBQ2IsVUFBVTtBQUFBLElBQ1YsWUFBWTtBQUFBLElBQ1osV0FBVztBQUFBLElBQ1gsWUFBWTtBQUFBLElBQ1osYUFBYTtBQUFBLElBQ2IsY0FBYztBQUFBLElBQ2QsVUFBVTtBQUFBLEVBQ1o7QUFFTyxNQUFNLGNBQU4sTUFBa0I7QUFBQSxJQUNmLE1BQTJCO0FBQUEsSUFDM0IsYUFBOEI7QUFBQSxJQUM5QixXQUFvQztBQUFBLElBQ3BDLFVBQVUsb0JBQUksSUFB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
