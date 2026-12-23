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

  // ../tmp/pf-build-phaser-shim-DrgnJ2/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-DrgnJ2/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/simulation.ts
  var R_KPA_M3 = 8314e-6;
  var VOLUME_STEPS = [80, 100, 125, 150];
  var SAFE_P_MIN = 75;
  var SAFE_P_MAX = 125;
  var DANGER_P_MIN = 62;
  var DANGER_P_MAX = 138;
  var GasSimulation = class {
    state;
    nextCrackId = 1;
    crackCooldown = 6;
    callbacks;
    constructor(callbacks = {}) {
      this.callbacks = callbacks;
      this.state = this.createInitialState(0);
    }
    createInitialState(highScore) {
      const moles = 4150;
      const tempK = 294;
      const volumeIndex = 1;
      const volumeM3 = VOLUME_STEPS[volumeIndex];
      const pressureKpa = this.computePressure(moles, tempK, volumeM3);
      return {
        screen: "title",
        sol: 1,
        maxSols: 3,
        solTime: 0,
        solDuration: 45,
        weather: "dusk",
        weatherLabel: "MARTIAN DUSK",
        pressureKpa,
        volumeM3,
        volumeIndex,
        moles,
        tempK,
        externalTempK: 245,
        heaterOn: false,
        injecting: false,
        venting: false,
        pressureZone: "safe",
        hullIntegrity: 100,
        score: 0,
        highScore,
        leaksSealed: 0,
        failReason: "",
        alertMessage: "",
        alertIsInfo: false,
        alertTimer: 0,
        cracks: [],
        nightFactor: 0.15,
        stormIntensity: 0
      };
    }
    computePressure(n, T, V) {
      return n * R_KPA_M3 * T / Math.max(1, V);
    }
    classifyPressure(p) {
      if (p < DANGER_P_MIN) return "low_danger";
      if (p < SAFE_P_MIN) return "low_caution";
      if (p > DANGER_P_MAX) return "high_danger";
      if (p > SAFE_P_MAX) return "high_caution";
      return "safe";
    }
    startNewShift() {
      const hs = this.state.highScore;
      this.state = this.createInitialState(hs);
      this.state.screen = "playing";
      this.nextCrackId = 1;
      this.crackCooldown = 14;
      this.pushAlert("SOL 1 STARTED \u2014 KEEP PRESSURE 75\u2013125 kPa", true, 3.2);
    }
    setHighScore(hs) {
      this.state.highScore = Math.max(this.state.highScore, hs);
    }
    pushAlert(msg, isInfo = false, duration = 2.8) {
      this.state.alertMessage = msg;
      this.state.alertIsInfo = isInfo;
      this.state.alertTimer = duration;
    }
    injectPulse(amount = 140) {
      if (this.state.screen !== "playing") return;
      this.state.moles = Math.min(9500, this.state.moles + amount);
      this.recalcLive();
    }
    ventPulse(amount = 165) {
      if (this.state.screen !== "playing") return;
      this.state.moles = Math.max(800, this.state.moles - amount);
      this.recalcLive();
    }
    toggleHeater() {
      if (this.state.screen !== "playing") return this.state.heaterOn;
      this.state.heaterOn = !this.state.heaterOn;
      return this.state.heaterOn;
    }
    adjustVolume(delta) {
      if (this.state.screen !== "playing") return false;
      const next = Math.max(0, Math.min(VOLUME_STEPS.length - 1, this.state.volumeIndex + delta));
      if (next === this.state.volumeIndex) return false;
      this.state.volumeIndex = next;
      this.state.volumeM3 = VOLUME_STEPS[next];
      this.recalcLive();
      return true;
    }
    sealCrack(crackId) {
      const idx = this.state.cracks.findIndex((c) => c.id === crackId);
      if (idx === -1) return false;
      this.state.cracks.splice(idx, 1);
      this.state.leaksSealed += 1;
      this.state.score += 120;
      this.pushAlert("MICRO-CRACK SEALED! +120", true, 2);
      this.callbacks.onCrackSealed?.(crackId);
      return true;
    }
    recalcLive() {
      const s = this.state;
      s.pressureKpa = this.computePressure(s.moles, s.tempK, s.volumeM3);
      s.pressureZone = this.classifyPressure(s.pressureKpa);
    }
    step(dt) {
      const s = this.state;
      if (s.screen !== "playing") return;
      const clampedDt = Math.min(dt, 0.1);
      s.solTime += clampedDt;
      if (s.alertTimer > 0) {
        s.alertTimer = Math.max(0, s.alertTimer - clampedDt);
      }
      if (s.injecting) {
        s.moles = Math.min(9500, s.moles + 420 * clampedDt);
      }
      if (s.venting) {
        s.moles = Math.max(800, s.moles - 480 * clampedDt);
      }
      const prevWeather = s.weather;
      this.updateWeatherPhase(clampedDt);
      if (s.weather !== prevWeather) {
        if (s.weather === "night") {
          this.pushAlert("THERMAL DROP! FREEZING NIGHT \u2014 ENGAGE HEATERS", false, 3.2);
        } else if (s.weather === "storm") {
          this.crackCooldown = Math.min(this.crackCooldown, 2.2);
          this.pushAlert("DUST STORM! WATCH DOME FOR MICRO-CRACKS", false, 3.4);
        } else if (s.weather === "surge") {
          this.pushAlert("SOLAR SURGE! HEAT SPIKE \u2014 VENT OR EXPAND VOLUME", false, 3.2);
        }
      }
      const insulationCoeff = s.weather === "night" ? 0.088 : s.weather === "surge" ? 0.095 : 0.055;
      const thermalDrift = (s.externalTempK - s.tempK) * insulationCoeff;
      const heaterOutput = s.heaterOn ? 14.2 : 0;
      const baselineWarmth = 1.6;
      s.tempK = Math.max(175, Math.min(410, s.tempK + (thermalDrift + heaterOutput + baselineWarmth) * clampedDt));
      const canSpawnCrack = s.weather === "storm" || s.sol >= 3 && s.solTime > 10;
      if (canSpawnCrack) {
        this.crackCooldown -= clampedDt;
        const maxCracks = s.sol >= 3 ? 3 : 2;
        if (this.crackCooldown <= 0 && s.cracks.length < maxCracks) {
          this.spawnCrack();
          this.crackCooldown = s.sol >= 3 ? 9.5 : 12.5;
        }
      }
      let totalLeakRate = 0;
      for (const crack of s.cracks) {
        crack.age += clampedDt;
        crack.sporeCover = Math.min(1, crack.sporeCover + 0.22 * clampedDt);
        const sporeSlowdown = 1 - 0.45 * crack.sporeCover;
        const pressureFactor = Math.max(0.4, s.pressureKpa / 101.3);
        totalLeakRate += 155 * crack.severity * sporeSlowdown * pressureFactor;
      }
      const netBioFlux = -8;
      s.moles = Math.max(500, s.moles + (netBioFlux - totalLeakRate) * clampedDt);
      this.recalcLive();
      if (s.pressureZone === "safe") {
        s.hullIntegrity = Math.min(100, s.hullIntegrity + 2.8 * clampedDt);
        s.score += 18 * clampedDt;
      } else if (s.pressureZone === "low_caution" || s.pressureZone === "high_caution") {
        s.hullIntegrity = Math.max(0, s.hullIntegrity - 2.2 * clampedDt);
        s.score += 5 * clampedDt;
      } else {
        const excess = s.pressureZone === "high_danger" ? (s.pressureKpa - DANGER_P_MAX) * 0.25 : (DANGER_P_MIN - s.pressureKpa) * 0.28;
        s.hullIntegrity = Math.max(0, s.hullIntegrity - (9.5 + Math.max(0, excess)) * clampedDt);
      }
      if (s.tempK < 250 || s.tempK > 345) {
        s.hullIntegrity = Math.max(0, s.hullIntegrity - 3.5 * clampedDt);
      }
      if (s.hullIntegrity <= 0) {
        s.screen = "gameover";
        s.failReason = s.pressureKpa > SAFE_P_MAX ? `Over-pressurization rupture (${s.pressureKpa.toFixed(1)} kPa). Vent gas or expand auxiliary chambers!` : `Severe depressurization (${s.pressureKpa.toFixed(1)} kPa). Seal micro-cracks, heat the dome, or inject gas moles!`;
        s.highScore = Math.max(s.highScore, Math.floor(s.score));
        this.callbacks.onEnd?.(false, s.failReason);
        return;
      }
      if (s.solTime >= s.solDuration) {
        s.score += 300 * s.sol;
        if (s.sol >= s.maxSols) {
          s.screen = "victory";
          s.highScore = Math.max(s.highScore, Math.floor(s.score));
          this.callbacks.onSolComplete?.(s.sol);
          this.callbacks.onEnd?.(true, "All 3 Martian Sols survived! Greenhouse atmosphere stabilized.");
          return;
        }
        this.callbacks.onSolComplete?.(s.sol);
        s.sol += 1;
        s.solTime = 0;
        this.crackCooldown = 5.5;
        this.pushAlert(`SOL ${s.sol} BEGINS \u2014 SYSTEMS NOMINAL`, true, 3);
      }
    }
    updateWeatherPhase(dt) {
      const s = this.state;
      const p = s.solTime / s.solDuration;
      let targetWeather = "dusk";
      let targetExtTemp = 248;
      let targetNight = 0.15;
      let targetStorm = 0;
      if (s.sol === 1) {
        if (p < 0.28) {
          targetWeather = "dusk";
          targetExtTemp = 248;
          targetNight = 0.15;
        } else if (p < 0.72) {
          targetWeather = "night";
          targetExtTemp = 158;
          targetNight = 0.92;
        } else {
          targetWeather = "storm";
          targetExtTemp = 215;
          targetNight = 0.35;
          targetStorm = 0.85;
        }
      } else if (s.sol === 2) {
        if (p < 0.42) {
          targetWeather = "storm";
          targetExtTemp = 225;
          targetNight = 0.25;
          targetStorm = 1;
        } else if (p < 0.74) {
          targetWeather = "night";
          targetExtTemp = 148;
          targetNight = 0.95;
          targetStorm = 0.25;
        } else {
          targetWeather = "surge";
          targetExtTemp = 345;
          targetNight = 0;
          targetStorm = 0.15;
        }
      } else {
        if (p < 0.36) {
          targetWeather = "storm";
          targetExtTemp = 210;
          targetNight = 0.35;
          targetStorm = 1;
        } else if (p < 0.68) {
          targetWeather = "night";
          targetExtTemp = 140;
          targetNight = 1;
          targetStorm = 0.55;
        } else {
          targetWeather = "surge";
          targetExtTemp = 365;
          targetNight = 0;
          targetStorm = 0.35;
        }
      }
      s.weather = targetWeather;
      s.weatherLabel = targetWeather === "dusk" ? "MARTIAN DUSK" : targetWeather === "night" ? "THERMAL DROP" : targetWeather === "storm" ? "DUST STORM" : "SOLAR SURGE";
      s.externalTempK += (targetExtTemp - s.externalTempK) * Math.min(1, dt * 1.4);
      s.nightFactor += (targetNight - s.nightFactor) * Math.min(1, dt * 0.9);
      s.stormIntensity += (targetStorm - s.stormIntensity) * Math.min(1, dt * 1.1);
    }
    spawnCrack() {
      const candidateAngles = [Math.PI * 1.2, Math.PI * 1.36, Math.PI * 1.5, Math.PI * 1.64, Math.PI * 1.8];
      const used = this.state.cracks.map((c) => c.angle);
      const available = candidateAngles.filter((a) => used.every((u) => Math.abs(u - a) > 0.18));
      const angle = available.length > 0 ? available[Math.floor(Math.random() * available.length)] : Math.PI * (1.2 + Math.random() * 0.6);
      const crack = {
        id: this.nextCrackId++,
        angle,
        radiusFrac: 0.84 + Math.random() * 0.08,
        severity: 0.85 + Math.random() * 0.35,
        sporeCover: 0,
        age: 0
      };
      this.state.cracks.push(crack);
      this.pushAlert("MICRO-CRACK DETECTED! DRAG SEALANT PATCH TO LEAK", false, 3);
      this.callbacks.onCrackSpawned?.(crack);
    }
  };

  // src/audio.ts
  var SFX_PATHS = {
    inject: "assets/audio/sfx_inject.wav",
    vent: "assets/audio/sfx_vent.wav",
    heater: "assets/audio/sfx_heater.wav",
    chamber: "assets/audio/sfx_chamber.wav",
    patch: "assets/audio/sfx_patch.wav",
    crack: "assets/audio/sfx_crack.wav",
    sol_clear: "assets/audio/sfx_sol_clear.wav",
    click: "assets/audio/sfx_click.wav"
  };
  var AudioManager = class {
    ctx = null;
    buffers = /* @__PURE__ */ new Map();
    bgmEl = null;
    alarmOsc = null;
    alarmGain = null;
    unlocked = false;
    muted = false;
    alarmPhase = 0;
    isMuted() {
      return this.muted;
    }
    unlock() {
      if (this.unlocked) {
        if (this.ctx && this.ctx.state === "suspended") {
          void this.ctx.resume();
        }
        return;
      }
      this.unlocked = true;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        if (this.ctx.state === "suspended") {
          void this.ctx.resume();
        }
        this.loadAllSfx();
        this.setupAlarmOscillator();
      }
      this.bgmEl = new Audio("assets/audio/bgm_mars_colony.mp3");
      this.bgmEl.loop = true;
      this.bgmEl.volume = this.muted ? 0 : 0.32;
      this.bgmEl.play().catch(() => {
      });
    }
    loadAllSfx() {
      if (!this.ctx) return;
      const ctx = this.ctx;
      Object.keys(SFX_PATHS).forEach((key) => {
        fetch(SFX_PATHS[key]).then((res) => res.ok ? res.arrayBuffer() : null).then((buf) => buf ? ctx.decodeAudioData(buf) : null).then((decoded) => {
          if (decoded) this.buffers.set(key, decoded);
        }).catch(() => {
        });
      });
    }
    setupAlarmOscillator() {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.value = 440;
      gain.gain.value = 0;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 1800;
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      this.alarmOsc = osc;
      this.alarmGain = gain;
    }
    toggleMute() {
      this.muted = !this.muted;
      if (this.bgmEl) {
        this.bgmEl.volume = this.muted ? 0 : 0.32;
      }
      if (this.muted && this.alarmGain && this.ctx) {
        this.alarmGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
      }
      return this.muted;
    }
    playSfx(key, volume = 0.65) {
      if (this.muted || !this.ctx) return;
      if (this.ctx.state === "suspended") {
        void this.ctx.resume();
      }
      const buf = this.buffers.get(key);
      if (!buf) return;
      const src = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      src.buffer = buf;
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start();
    }
    /**
     * Updates continuous rising-pitch warning tone for dangerously high pressure,
     * and a low hypoxia warning pulse for dangerously low pressure.
     */
    updatePressureAlarm(dt, pressureKpa, active) {
      if (!this.ctx || !this.alarmOsc || !this.alarmGain) return;
      const now = this.ctx.currentTime;
      if (!active || this.muted) {
        this.alarmGain.gain.setTargetAtTime(0, now, 0.05);
        return;
      }
      if (pressureKpa > 128) {
        const severity = Math.min(1, (pressureKpa - 128) / 30);
        const baseFreq = 440 + severity * 780;
        const pulseRate = 4.5 + severity * 7.5;
        this.alarmPhase += dt * pulseRate * Math.PI * 2;
        const pulse = 0.55 + 0.45 * Math.sin(this.alarmPhase);
        const targetGain = (0.045 + severity * 0.09) * pulse;
        this.alarmOsc.type = "sawtooth";
        this.alarmOsc.frequency.setTargetAtTime(baseFreq, now, 0.04);
        this.alarmGain.gain.setTargetAtTime(targetGain, now, 0.03);
      } else if (pressureKpa < 70) {
        const severity = Math.min(1, (70 - pressureKpa) / 25);
        this.alarmPhase += dt * (2.6 + severity * 3) * Math.PI * 2;
        const gate = Math.sin(this.alarmPhase) > 0 ? 1 : 0.12;
        const freq = 240 - severity * 55;
        this.alarmOsc.type = "triangle";
        this.alarmOsc.frequency.setTargetAtTime(freq, now, 0.05);
        this.alarmGain.gain.setTargetAtTime((0.06 + severity * 0.08) * gate, now, 0.04);
      } else {
        this.alarmGain.gain.setTargetAtTime(0, now, 0.06);
      }
    }
  };

  // src/scenes/HabitatScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var HabitatScene = class extends import_phaser.default.Scene {
    sim;
    audio;
    onSceneReady;
    // Layout geometry (recomputed on resize)
    cx = 640;
    floorY = 520;
    domeR = 250;
    scaleUnit = 1;
    // Background & environment
    bgImage;
    skyOverlay;
    fxBackGraphics;
    domeBackGraphics;
    domeFrontGraphics;
    fxFrontGraphics;
    // Sprites
    auxLeft;
    auxRight;
    consoleSprite;
    officerSprite;
    gasTankSprite;
    heaterSprite;
    plantSprites = [];
    // Draggable sealant patch rack & active drag
    rackPatch;
    rackLabel;
    dragPatch;
    isDraggingPatch = false;
    rackX = 0;
    rackY = 0;
    // Smooth visual states
    visualAuxExtend = 0.33;
    alarmFlashTime = 0;
    starSeed = [];
    dustStreaks = [];
    spores = [];
    mists = [];
    sealedPatches = [];
    sporeSpawnAcc = 0;
    mistSpawnAcc = 0;
    constructor() {
      super("HabitatScene");
    }
    bindSystems(sim, audio, onReady) {
      this.sim = sim;
      this.audio = audio;
      this.onSceneReady = onReady;
    }
    preload() {
      this.load.image("mars_bg", "assets/backgrounds/mars_exterior.png");
      this.load.image("officer_static", "assets/sprites/officer.png");
      this.load.spritesheet("officer_idle", "assets/sprites/officer_idle_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.image("bio_plant", "assets/sprites/bio_plant.png");
      this.load.image("sealant_patch", "assets/sprites/sealant_patch.png");
      this.load.image("aux_chamber", "assets/sprites/aux_chamber.png");
      this.load.image("control_console", "assets/sprites/control_console.png");
      this.load.image("solar_heater", "assets/sprites/solar_heater.png");
      this.load.image("gas_tank", "assets/sprites/gas_tank.png");
    }
    create() {
      this.isDraggingPatch = false;
      this.spores = [];
      this.mists = [];
      this.sealedPatches = [];
      this.plantSprites = [];
      this.starSeed = [];
      for (let i = 0; i < 42; i++) {
        this.starSeed.push({
          nx: (i * 73 + 19) % 100 / 100,
          ny: (i * 37 + 7) % 52 / 100,
          r: 1 + i % 3 * 0.65,
          phase: i * 0.7
        });
      }
      this.dustStreaks = [];
      for (let i = 0; i < 36; i++) {
        this.dustStreaks.push({
          x: Math.random() * 1400,
          y: Math.random() * 720,
          len: 45 + Math.random() * 90,
          speed: 480 + Math.random() * 420,
          alpha: 0.25 + Math.random() * 0.4
        });
      }
      this.bgImage = this.add.image(0, 0, "mars_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.skyOverlay = this.add.graphics().setDepth(1);
      this.fxBackGraphics = this.add.graphics().setDepth(2);
      this.auxLeft = this.add.image(0, 0, "aux_chamber").setOrigin(0.82, 0.5).setDepth(3);
      this.auxRight = this.add.image(0, 0, "aux_chamber").setOrigin(0.18, 0.5).setFlipX(true).setDepth(3);
      this.domeBackGraphics = this.add.graphics().setDepth(4);
      this.gasTankSprite = this.add.image(0, 0, "gas_tank").setOrigin(0.5, 1).setDepth(6);
      this.heaterSprite = this.add.image(0, 0, "solar_heater").setOrigin(0.5, 1).setDepth(6);
      this.consoleSprite = this.add.image(0, 0, "control_console").setOrigin(0.5, 1).setDepth(7);
      for (let i = 0; i < 3; i++) {
        const p = this.add.image(0, 0, "bio_plant").setOrigin(0.5, 1).setDepth(7);
        this.plantSprites.push(p);
      }
      if (!this.anims.exists("officer_idle_loop")) {
        this.anims.create({
          key: "officer_idle_loop",
          frames: this.anims.generateFrameNumbers("officer_idle", { start: 0, end: 22 }),
          frameRate: 10,
          repeat: -1
        });
      }
      this.officerSprite = this.add.sprite(0, 0, "officer_idle", 0).setOrigin(0.5, 1).setDepth(8);
      this.officerSprite.play("officer_idle_loop");
      this.domeFrontGraphics = this.add.graphics().setDepth(10);
      this.fxFrontGraphics = this.add.graphics().setDepth(12);
      this.rackPatch = this.add.image(0, 0, "sealant_patch").setOrigin(0.5, 0.5).setDepth(14).setInteractive({ useHandCursor: true });
      this.rackLabel = this.add.text(0, 0, "SEALANT\nDRAG", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#ffd88a",
        align: "center",
        stroke: "#162026",
        strokeThickness: 4
      }).setOrigin(0.5, 0).setDepth(14);
      this.dragPatch = this.add.image(0, 0, "sealant_patch").setOrigin(0.5, 0.5).setDepth(20).setVisible(false);
      this.bindDragInput();
      this.layout(this.scale.width, this.scale.height);
      const onResize = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
      });
      this.onSceneReady?.();
    }
    bindDragInput() {
      this.rackPatch.on("pointerdown", (pointer) => {
        if (!this.sim || this.sim.state.screen !== "playing") return;
        this.audio?.unlock();
        this.audio?.playSfx("click", 0.45);
        this.isDraggingPatch = true;
        this.dragPatch.setVisible(true).setPosition(pointer.x, pointer.y).setScale(0.28 * this.scaleUnit);
      });
      this.input.on("pointermove", (pointer) => {
        if (this.isDraggingPatch) {
          this.dragPatch.setPosition(pointer.x, pointer.y);
        }
      });
      const endDrag = (pointer) => {
        if (!this.isDraggingPatch) return;
        this.isDraggingPatch = false;
        this.dragPatch.setVisible(false);
        this.trySealAt(pointer.x, pointer.y);
      };
      this.input.on("pointerup", endDrag);
      this.input.on("pointerupoutside", endDrag);
    }
    getCrackWorldPos(crack) {
      const r = this.domeR * crack.radiusFrac;
      return {
        x: this.cx + Math.cos(crack.angle) * r,
        y: this.floorY + Math.sin(crack.angle) * r
      };
    }
    trySealAt(px, py) {
      if (!this.sim || this.sim.state.screen !== "playing") return;
      const hitRadius = Math.max(58, 72 * this.scaleUnit);
      let bestCrack = null;
      let bestDist = hitRadius;
      for (const crack of this.sim.state.cracks) {
        const pos = this.getCrackWorldPos(crack);
        const d = import_phaser.default.Math.Distance.Between(px, py, pos.x, pos.y);
        if (d < bestDist) {
          bestDist = d;
          bestCrack = crack;
        }
      }
      if (bestCrack) {
        const pos = this.getCrackWorldPos(bestCrack);
        this.sealedPatches.push({
          angle: bestCrack.angle,
          radiusFrac: bestCrack.radiusFrac,
          alpha: 1
        });
        for (let i = 0; i < 14; i++) {
          const ang = Math.PI * 2 * i / 14;
          const spd = 65 + Math.random() * 90;
          this.mists.push({
            x: pos.x,
            y: pos.y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            life: 0.45,
            maxLife: 0.45,
            color: i % 2 === 0 ? 3523765 : 16762967,
            radius: 4 * this.scaleUnit
          });
        }
        this.sim.sealCrack(bestCrack.id);
        this.audio?.playSfx("patch", 0.8);
        if (typeof navigator !== "undefined" && navigator.vibrate) {
          navigator.vibrate(18);
        }
      }
    }
    spawnInjectBurst() {
      const gx = this.gasTankSprite.x;
      const gy = this.gasTankSprite.y - 70 * this.scaleUnit;
      for (let i = 0; i < 12; i++) {
        this.mists.push({
          x: gx + (Math.random() - 0.5) * 34 * this.scaleUnit,
          y: gy + (Math.random() - 0.5) * 20 * this.scaleUnit,
          vx: (Math.random() - 0.5) * 85,
          vy: -70 - Math.random() * 90,
          life: 0.65,
          maxLife: 0.65,
          color: 7272408,
          radius: (4 + Math.random() * 4) * this.scaleUnit
        });
      }
    }
    spawnVentBurst() {
      const vx = this.cx;
      const vy = this.floorY - this.domeR * 1.02;
      for (let i = 0; i < 14; i++) {
        this.mists.push({
          x: vx + (Math.random() - 0.5) * 20 * this.scaleUnit,
          y: vy,
          vx: (Math.random() - 0.5) * 110,
          vy: -130 - Math.random() * 110,
          life: 0.6,
          maxLife: 0.6,
          color: 16052200,
          radius: (5 + Math.random() * 5) * this.scaleUnit
        });
      }
    }
    layout(w, h) {
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      const compact = w <= 900 || h <= 460;
      const topSafe = compact ? 58 : 78;
      const bottomSafe = compact ? 86 : 112;
      const rightSafe = compact ? 96 : 124;
      const availH = Math.max(160, h - topSafe - bottomSafe);
      const availW = Math.max(280, w - rightSafe - 24);
      this.cx = Math.min(w * 0.47, (w - rightSafe) * 0.5 + 8);
      this.domeR = Math.min(availH * 0.8, availW * 0.36, 310);
      this.floorY = topSafe + availH * 0.87;
      this.scaleUnit = Math.max(0.52, this.domeR / 260);
      const s = this.scaleUnit;
      this.consoleSprite.setPosition(this.cx - this.domeR * 0.48, this.floorY + 3 * s).setScale(0.32 * s);
      this.officerSprite.setPosition(this.cx - this.domeR * 0.66, this.floorY + 4 * s).setScale(0.34 * s);
      this.gasTankSprite.setPosition(this.cx - this.domeR * 0.21, this.floorY + 2 * s).setScale(0.38 * s);
      const plantOffsets = [0.02, 0.21, 0.4];
      this.plantSprites.forEach((p, idx) => {
        p.setPosition(this.cx + this.domeR * plantOffsets[idx], this.floorY + 2 * s).setScale(0.34 * s);
      });
      this.heaterSprite.setPosition(this.cx + this.domeR * 0.64, this.floorY + 2 * s).setScale(0.37 * s);
      this.rackX = this.cx - this.domeR * 0.44;
      this.rackY = this.floorY - 146 * s;
      this.rackPatch.setPosition(this.rackX, this.rackY).setScale(0.23 * s);
      this.rackLabel.setPosition(this.rackX, this.rackY + 32 * s).setFontSize(`${Math.max(10, Math.round(11 * s))}px`);
      this.auxLeft.setScale(0.46 * s);
      this.auxRight.setScale(0.46 * s);
      this.updateAuxChamberPositions();
    }
    updateAuxChamberPositions() {
      const s = this.scaleUnit;
      const podY = this.floorY - 46 * s;
      const slide = (0.14 + this.visualAuxExtend * 0.36) * this.domeR;
      this.auxLeft.setPosition(this.cx - this.domeR * 0.84 - slide * 0.45, podY);
      this.auxRight.setPosition(this.cx + this.domeR * 0.84 + slide * 0.45, podY);
    }
    update(_time, delta) {
      if (!this.sim) return;
      const dt = Math.min(delta / 1e3, 0.05);
      const st = this.sim.state;
      const targetExtend = st.volumeIndex / 3;
      this.visualAuxExtend += (targetExtend - this.visualAuxExtend) * Math.min(1, dt * 8);
      this.updateAuxChamberPositions();
      this.alarmFlashTime += dt;
      this.mistSpawnAcc += dt;
      if (this.mistSpawnAcc >= 0.09) {
        this.mistSpawnAcc = 0;
        if (st.injecting && st.screen === "playing") {
          this.spawnInjectBurst();
        }
        if (st.venting && st.screen === "playing") {
          this.spawnVentBurst();
        }
        if (st.heaterOn && st.screen === "playing") {
          this.mists.push({
            x: this.heaterSprite.x + (Math.random() - 0.5) * 44 * this.scaleUnit,
            y: this.heaterSprite.y - 30 * this.scaleUnit,
            vx: (Math.random() - 0.5) * 18,
            vy: -42 - Math.random() * 30,
            life: 0.9,
            maxLife: 0.9,
            color: 16754740,
            radius: (3.5 + Math.random() * 3) * this.scaleUnit
          });
        }
      }
      if (st.cracks.length > 0 && st.screen === "playing") {
        this.sporeSpawnAcc += dt;
        if (this.sporeSpawnAcc >= 0.22 && this.spores.length < 36) {
          this.sporeSpawnAcc = 0;
          const plant = this.plantSprites[Math.floor(Math.random() * this.plantSprites.length)];
          const crack = st.cracks[Math.floor(Math.random() * st.cracks.length)];
          this.spores.push({
            x: plant.x + (Math.random() - 0.5) * 28 * this.scaleUnit,
            y: plant.y - 54 * this.scaleUnit,
            targetCrackId: crack.id,
            speed: (65 + Math.random() * 45) * this.scaleUnit,
            size: (3 + Math.random() * 2.5) * this.scaleUnit,
            phase: Math.random() * Math.PI * 2
          });
        }
      }
      for (let i = this.spores.length - 1; i >= 0; i--) {
        const sp = this.spores[i];
        const target = st.cracks.find((c) => c.id === sp.targetCrackId);
        if (!target) {
          this.spores.splice(i, 1);
          continue;
        }
        const pos = this.getCrackWorldPos(target);
        const dx = pos.x - sp.x;
        const dy = pos.y - sp.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 12 * this.scaleUnit) {
          this.spores.splice(i, 1);
        } else {
          sp.phase += dt * 6;
          sp.x += dx / dist * sp.speed * dt + Math.cos(sp.phase) * 18 * dt;
          sp.y += dy / dist * sp.speed * dt;
        }
      }
      for (let i = this.mists.length - 1; i >= 0; i--) {
        const m = this.mists[i];
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        m.life -= dt;
        if (m.life <= 0) this.mists.splice(i, 1);
      }
      for (let i = this.sealedPatches.length - 1; i >= 0; i--) {
        this.sealedPatches[i].alpha -= dt * 0.25;
        if (this.sealedPatches[i].alpha <= 0) this.sealedPatches.splice(i, 1);
      }
      if (st.cracks.length > 0 && st.screen === "playing") {
        const pulse = 1 + 0.14 * Math.sin(this.alarmFlashTime * 9);
        this.rackPatch.setScale(0.25 * this.scaleUnit * pulse);
        this.rackLabel.setColor("#ffcf5c");
      } else {
        this.rackPatch.setScale(0.23 * this.scaleUnit);
        this.rackLabel.setColor("#c9d5da");
      }
      if (st.heaterOn) {
        this.heaterSprite.setTint(16768938);
      } else {
        this.heaterSprite.clearTint();
      }
      this.renderEnvironment(dt);
      this.renderDomeBack();
      this.renderDomeFront();
    }
    renderEnvironment(dt) {
      const w = this.scale.width;
      const h = this.scale.height;
      const st = this.sim.state;
      this.skyOverlay.clear();
      this.fxBackGraphics.clear();
      if (st.nightFactor > 0.02) {
        this.skyOverlay.fillStyle(726579, st.nightFactor * 0.62);
        this.skyOverlay.fillRect(0, 0, w, h);
        if (st.nightFactor > 0.3) {
          for (const star of this.starSeed) {
            const twinkle = 0.45 + 0.55 * Math.sin(this.alarmFlashTime * 2.4 + star.phase);
            this.skyOverlay.fillStyle(15267071, (st.nightFactor - 0.25) * twinkle * 0.9);
            this.skyOverlay.fillCircle(star.nx * w, star.ny * h, star.r);
          }
        }
      }
      if (st.weather === "surge") {
        this.skyOverlay.fillStyle(16752699, 0.22);
        this.skyOverlay.fillRect(0, 0, w, h);
      }
      if (st.stormIntensity > 0.04) {
        this.skyOverlay.fillStyle(12079652, st.stormIntensity * 0.38);
        this.skyOverlay.fillRect(0, 0, w, h);
        this.fxBackGraphics.lineStyle(2, 15902317, st.stormIntensity * 0.55);
        for (const d of this.dustStreaks) {
          d.x -= d.speed * (0.6 + st.stormIntensity * 0.7) * dt;
          d.y += 42 * dt;
          if (d.x < -d.len) {
            d.x = w + Math.random() * 140;
            d.y = Math.random() * h;
          }
          if (d.y > h) d.y = 0;
          this.fxBackGraphics.beginPath();
          this.fxBackGraphics.moveTo(d.x, d.y);
          this.fxBackGraphics.lineTo(d.x + d.len, d.y - 8);
          this.fxBackGraphics.strokePath();
        }
      }
    }
    renderDomeBack() {
      const g = this.domeBackGraphics;
      const st = this.sim.state;
      const s = this.scaleUnit;
      g.clear();
      const isCold = st.tempK < 270;
      const isHot = st.tempK > 318 || st.heaterOn;
      let fillCol = 1847610;
      let fillAlpha = 0.34;
      if (isCold) {
        fillCol = 1721448;
        fillAlpha = 0.44;
      } else if (isHot) {
        fillCol = 5188635;
        fillAlpha = 0.36;
      }
      g.fillStyle(fillCol, fillAlpha);
      g.beginPath();
      g.arc(this.cx, this.floorY, this.domeR, Math.PI, Math.PI * 2, false);
      g.closePath();
      g.fillPath();
      if (st.pressureZone === "high_danger" || st.pressureZone === "low_danger") {
        const pulse = 0.14 + 0.18 * (0.5 + 0.5 * Math.sin(this.alarmFlashTime * 11));
        g.fillStyle(16722474, pulse);
        g.beginPath();
        g.arc(this.cx, this.floorY, this.domeR * 0.99, Math.PI, Math.PI * 2, false);
        g.closePath();
        g.fillPath();
      }
      const deckW = this.domeR * 2.16;
      const deckH = 38 * s;
      const deckX = this.cx - deckW * 0.5;
      const deckY = this.floorY;
      g.fillStyle(16052200, 1);
      g.fillRoundedRect(deckX, deckY - 6 * s, deckW, 14 * s, 5 * s);
      g.fillStyle(13130290, 1);
      g.fillRoundedRect(deckX + 8 * s, deckY + 7 * s, deckW - 16 * s, deckH - 8 * s, 6 * s);
      g.fillStyle(2439234, 1);
      g.fillRect(deckX + 18 * s, deckY + 14 * s, deckW - 36 * s, 8 * s);
      g.lineStyle(2.5, 1845552, 1);
      g.strokeRoundedRect(deckX, deckY - 6 * s, deckW, deckH + 5 * s, 6 * s);
      g.fillStyle(1845552, 0.85);
      g.fillRoundedRect(this.rackX - 36 * s, this.rackY - 36 * s, 72 * s, 72 * s, 8 * s);
      g.lineStyle(2, st.cracks.length > 0 ? 16758835 : 14208964, 1);
      g.strokeRoundedRect(this.rackX - 36 * s, this.rackY - 36 * s, 72 * s, 72 * s, 8 * s);
    }
    renderDomeFront() {
      const g = this.domeFrontGraphics;
      const fx = this.fxFrontGraphics;
      const st = this.sim.state;
      const s = this.scaleUnit;
      g.clear();
      fx.clear();
      const r = this.domeR;
      g.lineStyle(6 * s, 14678015, 0.28);
      g.beginPath();
      g.arc(this.cx, this.floorY, r - 3 * s, Math.PI, Math.PI * 2, false);
      g.strokePath();
      g.lineStyle(1.8 * s, 16052200, 0.42);
      const latHeights = [0.36, 0.68];
      for (const lh of latHeights) {
        const y = this.floorY - r * lh;
        const halfSpan = Math.sqrt(Math.max(0, r * r - r * lh * (r * lh)));
        g.beginPath();
        g.moveTo(this.cx - halfSpan, y);
        g.lineTo(this.cx + halfSpan, y);
        g.strokePath();
      }
      const ribCount = 6;
      for (let i = 1; i < ribCount; i++) {
        const frac = i / ribCount;
        const ang = Math.PI + frac * Math.PI;
        const ex = this.cx + Math.cos(ang) * r;
        const ey = this.floorY + Math.sin(ang) * r;
        const baseX = this.cx + (frac - 0.5) * r * 1.45;
        g.lineStyle(1.8 * s, 16052200, 0.36);
        g.beginPath();
        g.moveTo(baseX, this.floorY);
        g.lineTo(ex, ey);
        g.strokePath();
      }
      g.lineStyle(5 * s, 1845552, 0.95);
      g.beginPath();
      g.arc(this.cx, this.floorY, r, Math.PI, Math.PI * 2, false);
      g.strokePath();
      g.lineStyle(2.6 * s, 16052200, 0.95);
      g.beginPath();
      g.arc(this.cx, this.floorY, r, Math.PI, Math.PI * 2, false);
      g.strokePath();
      g.fillStyle(13130290, 1);
      g.fillRoundedRect(this.cx - 18 * s, this.floorY - r - 9 * s, 36 * s, 14 * s, 4 * s);
      g.lineStyle(2, 1845552, 1);
      g.strokeRoundedRect(this.cx - 18 * s, this.floorY - r - 9 * s, 36 * s, 14 * s, 4 * s);
      if (st.tempK < 274) {
        const frostAlpha = Math.min(0.65, (274 - st.tempK) / 38);
        g.lineStyle(8 * s, 11069183, frostAlpha);
        g.beginPath();
        g.arc(this.cx, this.floorY, r - 6 * s, Math.PI * 1.03, Math.PI * 1.97, false);
        g.strokePath();
      }
      for (const sp of this.spores) {
        fx.fillStyle(6222504, 0.85);
        fx.fillCircle(sp.x, sp.y, sp.size);
        fx.fillStyle(14286832, 0.9);
        fx.fillCircle(sp.x, sp.y, sp.size * 0.45);
      }
      for (const m of this.mists) {
        const a = Math.max(0, m.life / m.maxLife);
        fx.fillStyle(m.color, a * 0.78);
        fx.fillCircle(m.x, m.y, m.radius * (0.6 + 0.5 * (1 - a)));
      }
      for (const crack of st.cracks) {
        const pos = this.getCrackWorldPos(crack);
        const pulse = 0.75 + 0.25 * Math.sin(this.alarmFlashTime * 10 + crack.id);
        if (crack.sporeCover > 0.08) {
          fx.lineStyle(3 * s, 6222504, crack.sporeCover * 0.75);
          fx.strokeCircle(pos.x, pos.y, 26 * s);
        }
        if (this.isDraggingPatch) {
          fx.lineStyle(3 * s, 16765286, 0.9 * pulse);
          fx.strokeCircle(pos.x, pos.y, 38 * s);
        } else {
          fx.lineStyle(2 * s, 16734774, 0.75 * pulse);
          fx.strokeCircle(pos.x, pos.y, 22 * s + 6 * s * pulse);
        }
        fx.lineStyle(2.5 * s, 15268863, 0.95);
        const branches = [
          [-18, -10, -5, 2],
          [-5, 2, 16, -12],
          [-5, 2, 14, 14],
          [-5, 2, -14, 16]
        ];
        for (const [x1, y1, x2, y2] of branches) {
          fx.beginPath();
          fx.moveTo(pos.x + x1 * s, pos.y + y1 * s);
          fx.lineTo(pos.x + x2 * s, pos.y + y2 * s);
          fx.strokePath();
        }
        const outX = Math.cos(crack.angle);
        const outY = Math.sin(crack.angle);
        fx.lineStyle(3 * s, 12514815, 0.55 * pulse);
        for (let k = 0; k < 3; k++) {
          const len = (18 + (this.alarmFlashTime * 90 + k * 14) % 34) * s;
          const spread = (k - 1) * 7 * s;
          fx.beginPath();
          fx.moveTo(pos.x, pos.y);
          fx.lineTo(pos.x + outX * len - outY * spread, pos.y + outY * len + outX * spread);
          fx.strokePath();
        }
      }
      for (const sp of this.sealedPatches) {
        const rPos = this.domeR * sp.radiusFrac;
        const sx = this.cx + Math.cos(sp.angle) * rPos;
        const sy = this.floorY + Math.sin(sp.angle) * rPos;
        fx.fillStyle(16098851, sp.alpha * 0.7);
        fx.fillCircle(sx, sy, 16 * s);
        fx.lineStyle(2, 3523765, sp.alpha);
        fx.strokeCircle(sx, sy, 18 * s);
      }
      if (this.isDraggingPatch) {
        fx.lineStyle(2.5, 16765286, 0.7);
        fx.beginPath();
        fx.moveTo(this.rackX, this.rackY);
        fx.lineTo(this.dragPatch.x, this.dragPatch.y);
        fx.strokePath();
      }
    }
  };

  // src/ui.ts
  var UIController = class {
    sim;
    audio;
    getScene;
    onStartGame;
    onRestartGame;
    // Cached DOM references
    hudRoot = document.getElementById("hud-root");
    titleOverlay = document.getElementById("title-overlay");
    endOverlay = document.getElementById("end-overlay");
    hudSol = document.getElementById("hud-sol");
    hudWeather = document.getElementById("hud-weather");
    hudSolFill = document.getElementById("hud-sol-fill");
    eqN = document.getElementById("eq-n");
    eqT = document.getElementById("eq-t");
    eqV = document.getElementById("eq-v");
    eqP = document.getElementById("eq-p");
    hudHullPct = document.getElementById("hud-hull-pct");
    hudHullFill = document.getElementById("hud-hull-fill");
    hudScore = document.getElementById("hud-score");
    hudExtTemp = document.getElementById("hud-ext-temp");
    hudAlert = document.getElementById("hud-alert");
    pressureMeter = document.getElementById("pressure-meter");
    pmValue = document.getElementById("pm-value");
    pmFill = document.getElementById("pm-fill");
    pmStatus = document.getElementById("pm-status");
    ctrlNVal = document.getElementById("ctrl-n-val");
    ctrlTVal = document.getElementById("ctrl-t-val");
    ctrlVVal = document.getElementById("ctrl-v-val");
    ctrlCracksVal = document.getElementById("ctrl-cracks-val");
    patchStatus = document.getElementById("patch-status");
    btnInject = document.getElementById("btn-inject");
    btnVent = document.getElementById("btn-vent");
    btnHeater = document.getElementById("btn-heater");
    btnHeaterLabel = document.getElementById("btn-heater-label");
    btnVolDown = document.getElementById("btn-vol-down");
    btnVolUp = document.getElementById("btn-vol-up");
    btnMute = document.getElementById("btn-mute");
    btnStart = document.getElementById("btn-start");
    btnRestart = document.getElementById("btn-restart");
    endKicker = document.getElementById("end-kicker");
    endTitle = document.getElementById("end-title");
    endDesc = document.getElementById("end-desc");
    endSol = document.getElementById("end-sol");
    endSealed = document.getElementById("end-sealed");
    endScore = document.getElementById("end-score");
    prevGamepadButtons = [];
    constructor(sim, audio, getScene, onStartGame, onRestartGame) {
      this.sim = sim;
      this.audio = audio;
      this.getScene = getScene;
      this.onStartGame = onStartGame;
      this.onRestartGame = onRestartGame;
      this.bindControls();
      this.updatePointerCopy();
    }
    updatePointerCopy() {
      const coarse = window.matchMedia?.("(pointer: coarse)").matches;
      if (coarse) {
        const subs = document.querySelectorAll(".btn-sub");
        subs.forEach((el) => {
          el.textContent = el.textContent?.replace(/\s*\[[^\]]+\]/g, "") ?? "";
        });
      }
    }
    bindControls() {
      this.btnStart.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.playSfx("click", 0.6);
        this.onStartGame();
      });
      this.btnRestart.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.playSfx("click", 0.6);
        this.onRestartGame();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.unlock();
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? "MUTE" : "SFX";
      });
      const startInject = (e) => {
        e.preventDefault();
        this.audio.unlock();
        this.sim.injectPulse(135);
        this.sim.state.injecting = true;
        this.btnInject.classList.add("active");
        this.audio.playSfx("inject", 0.65);
        this.getScene()?.spawnInjectBurst();
      };
      const stopInject = () => {
        this.sim.state.injecting = false;
        this.btnInject.classList.remove("active");
      };
      this.btnInject.addEventListener("pointerdown", startInject);
      window.addEventListener("pointerup", stopInject);
      this.btnInject.addEventListener("pointercancel", stopInject);
      const startVent = (e) => {
        e.preventDefault();
        this.audio.unlock();
        this.sim.ventPulse(160);
        this.sim.state.venting = true;
        this.btnVent.classList.add("active");
        this.audio.playSfx("vent", 0.65);
        this.getScene()?.spawnVentBurst();
      };
      const stopVent = () => {
        this.sim.state.venting = false;
        this.btnVent.classList.remove("active");
      };
      this.btnVent.addEventListener("pointerdown", startVent);
      window.addEventListener("pointerup", stopVent);
      this.btnVent.addEventListener("pointercancel", stopVent);
      this.btnHeater.addEventListener("click", () => {
        this.audio.unlock();
        this.sim.toggleHeater();
        this.audio.playSfx("heater", 0.6);
      });
      this.btnVolDown.addEventListener("click", () => {
        this.audio.unlock();
        if (this.sim.adjustVolume(-1)) {
          this.audio.playSfx("chamber", 0.65);
        }
      });
      this.btnVolUp.addEventListener("click", () => {
        this.audio.unlock();
        if (this.sim.adjustVolume(1)) {
          this.audio.playSfx("chamber", 0.65);
        }
      });
      window.addEventListener("keydown", (e) => {
        if (e.repeat) return;
        if (this.sim.state.screen === "title" && (e.code === "Space" || e.code === "Enter")) {
          this.audio.unlock();
          this.onStartGame();
          return;
        }
        if (this.sim.state.screen !== "playing") return;
        const key = e.key.toLowerCase();
        if (key === "q") {
          this.audio.unlock();
          this.sim.injectPulse(135);
          this.sim.state.injecting = true;
          this.audio.playSfx("inject", 0.6);
          this.getScene()?.spawnInjectBurst();
        } else if (key === "e") {
          this.audio.unlock();
          this.sim.ventPulse(160);
          this.sim.state.venting = true;
          this.audio.playSfx("vent", 0.6);
          this.getScene()?.spawnVentBurst();
        } else if (key === "h") {
          this.audio.unlock();
          this.sim.toggleHeater();
          this.audio.playSfx("heater", 0.6);
        } else if (key === "a" || key === "[") {
          this.audio.unlock();
          if (this.sim.adjustVolume(-1)) this.audio.playSfx("chamber", 0.6);
        } else if (key === "d" || key === "]") {
          this.audio.unlock();
          if (this.sim.adjustVolume(1)) this.audio.playSfx("chamber", 0.6);
        }
      });
      window.addEventListener("keyup", (e) => {
        const key = e.key.toLowerCase();
        if (key === "q") this.sim.state.injecting = false;
        if (key === "e") this.sim.state.venting = false;
      });
    }
    pollGamepad() {
      if (this.sim.state.screen !== "playing") return;
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[0];
      if (!pad) return;
      const pressed = (idx) => Boolean(pad.buttons[idx]?.pressed);
      const justPressed = (idx) => pressed(idx) && !this.prevGamepadButtons[idx];
      if (justPressed(0)) {
        this.sim.injectPulse(135);
        this.audio.playSfx("inject", 0.6);
        this.getScene()?.spawnInjectBurst();
      }
      if (justPressed(1)) {
        this.sim.ventPulse(160);
        this.audio.playSfx("vent", 0.6);
        this.getScene()?.spawnVentBurst();
      }
      if (justPressed(3)) {
        this.sim.toggleHeater();
        this.audio.playSfx("heater", 0.6);
      }
      if (justPressed(4) && this.sim.adjustVolume(-1)) {
        this.audio.playSfx("chamber", 0.6);
      }
      if (justPressed(5) && this.sim.adjustVolume(1)) {
        this.audio.playSfx("chamber", 0.6);
      }
      this.prevGamepadButtons = pad.buttons.map((b) => b.pressed);
    }
    showTitle() {
      this.titleOverlay.classList.remove("hidden");
      this.hudRoot.classList.add("hidden");
      this.endOverlay.classList.add("hidden");
    }
    showPlaying() {
      this.titleOverlay.classList.add("hidden");
      this.endOverlay.classList.add("hidden");
      this.hudRoot.classList.remove("hidden");
    }
    showEnd(victory, reason) {
      const st = this.sim.state;
      this.endKicker.textContent = victory ? "MISSION ACCOMPLISHED" : "LIFE SUPPORT FAILURE";
      this.endTitle.textContent = victory ? "HABITAT STABILIZED" : "DOME BREACHED";
      this.endDesc.textContent = reason;
      this.endSol.textContent = `${st.sol} / ${st.maxSols}`;
      this.endSealed.textContent = String(st.leaksSealed);
      this.endScore.textContent = String(Math.floor(st.score));
      this.endOverlay.classList.remove("hidden");
    }
    sync() {
      const st = this.sim.state;
      if (st.screen !== "playing") return;
      this.hudSol.textContent = `SOL ${st.sol} / ${st.maxSols}`;
      this.hudWeather.textContent = st.weatherLabel;
      this.hudWeather.className = `weather-pill ${st.weather}`;
      const solPct = Math.min(100, st.solTime / st.solDuration * 100);
      this.hudSolFill.style.width = `${solPct.toFixed(1)}%`;
      const nStr = `${Math.round(st.moles)} mol`;
      const cTemp = Math.round(st.tempK - 273.15);
      const tStr = `${Math.round(st.tempK)}K (${cTemp >= 0 ? "+" : ""}${cTemp}\xB0C)`;
      const vStr = `${st.volumeM3} m\xB3`;
      const pStr = `${st.pressureKpa.toFixed(1)} kPa`;
      this.eqN.textContent = nStr;
      this.eqT.textContent = `${Math.round(st.tempK)} K`;
      this.eqV.textContent = vStr;
      this.eqP.textContent = pStr;
      this.ctrlNVal.textContent = nStr;
      this.ctrlTVal.textContent = tStr;
      this.ctrlVVal.textContent = vStr;
      this.hudExtTemp.textContent = `EXT ${Math.round(st.externalTempK)}K`;
      const hull = Math.max(0, Math.round(st.hullIntegrity));
      this.hudHullPct.textContent = `${hull}%`;
      this.hudHullFill.style.width = `${hull}%`;
      this.hudHullFill.style.backgroundColor = hull > 55 ? "var(--safe)" : hull > 25 ? "var(--amber)" : "var(--danger)";
      this.hudScore.textContent = String(Math.floor(st.score));
      this.pmValue.textContent = st.pressureKpa.toFixed(1);
      const gaugePct = Math.max(0, Math.min(100, st.pressureKpa / 180 * 100));
      this.pmFill.style.height = `${gaugePct.toFixed(1)}%`;
      this.pressureMeter.classList.remove("caution", "danger");
      if (st.pressureZone === "high_danger") {
        this.pressureMeter.classList.add("danger");
        this.pmStatus.textContent = "OVERPRESSURE!";
      } else if (st.pressureZone === "low_danger") {
        this.pressureMeter.classList.add("danger");
        this.pmStatus.textContent = "DEPRESSURIZING!";
      } else if (st.pressureZone === "high_caution") {
        this.pressureMeter.classList.add("caution");
        this.pmStatus.textContent = "HIGH";
      } else if (st.pressureZone === "low_caution") {
        this.pressureMeter.classList.add("caution");
        this.pmStatus.textContent = "LOW";
      } else {
        this.pmStatus.textContent = "NOMINAL";
      }
      this.btnHeaterLabel.textContent = st.heaterOn ? "HEATER: ON" : "HEATER: OFF";
      this.btnHeater.classList.toggle("heater-on", st.heaterOn);
      this.btnVolDown.disabled = st.volumeIndex <= 0;
      this.btnVolUp.disabled = st.volumeIndex >= VOLUME_STEPS.length - 1;
      const cCount = st.cracks.length;
      this.ctrlCracksVal.textContent = cCount === 1 ? "1 LEAK" : `${cCount} LEAKS`;
      if (cCount > 0) {
        this.patchStatus.classList.add("has-cracks");
        this.patchStatus.textContent = "DRAG PATCH FROM BAY ONTO CRACK!";
      } else {
        this.patchStatus.classList.remove("has-cracks");
        this.patchStatus.textContent = "DOME INTACT";
      }
      if (st.alertTimer > 0 && st.alertMessage) {
        this.hudAlert.textContent = st.alertMessage;
        this.hudAlert.classList.add("visible");
        this.hudAlert.classList.toggle("info", st.alertIsInfo);
      } else if (st.pressureZone === "high_danger") {
        this.hudAlert.textContent = "WARNING: HIGH PRESSURE \u2014 VENT GAS OR EXPAND VOLUME!";
        this.hudAlert.classList.add("visible");
        this.hudAlert.classList.remove("info");
      } else if (st.pressureZone === "low_danger") {
        this.hudAlert.textContent = "WARNING: LOW PRESSURE \u2014 INJECT GAS OR HEAT DOME!";
        this.hudAlert.classList.add("visible");
        this.hudAlert.classList.remove("info");
      } else {
        this.hudAlert.classList.remove("visible");
      }
    }
  };

  // src/platform.ts
  var memoryStore = /* @__PURE__ */ new Map();
  var HIGH_SCORE_KEY = "dome_pressure_panic_highscore_v1";
  async function loadHighScore() {
    try {
      if (window.pillowfort?.storage) {
        const raw2 = await Promise.race([
          window.pillowfort.storage.get(HIGH_SCORE_KEY),
          new Promise((resolve) => setTimeout(() => resolve(null), 500))
        ]);
        const parsed2 = raw2 ? parseInt(raw2, 10) : 0;
        return Number.isFinite(parsed2) ? parsed2 : 0;
      }
      const raw = window.localStorage.getItem(HIGH_SCORE_KEY);
      const parsed = raw ? parseInt(raw, 10) : 0;
      return Number.isFinite(parsed) ? parsed : 0;
    } catch {
      const raw = memoryStore.get(HIGH_SCORE_KEY);
      return raw ? parseInt(raw, 10) || 0 : 0;
    }
  }
  async function saveHighScore(score) {
    const val = String(Math.floor(score));
    memoryStore.set(HIGH_SCORE_KEY, val);
    try {
      if (window.pillowfort?.storage) {
        await window.pillowfort.storage.set(HIGH_SCORE_KEY, val);
      } else {
        window.localStorage.setItem(HIGH_SCORE_KEY, val);
      }
    } catch {
    }
  }

  // src/main.ts
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    const audio = new AudioManager();
    let sceneRef = null;
    let uiRef = null;
    let paused = false;
    const sim = new GasSimulation({
      onCrackSpawned: () => {
        audio.playSfx("crack", 0.75);
      },
      onSolComplete: () => {
        audio.playSfx("sol_clear", 0.7);
      },
      onEnd: (victory, reason) => {
        void saveHighScore(sim.state.highScore);
        uiRef?.showEnd(victory, reason);
      }
    });
    void loadHighScore().then((hs) => sim.setHighScore(hs));
    const startShift = () => {
      sim.startNewShift();
      paused = false;
      uiRef?.showPlaying();
      uiRef?.sync();
    };
    uiRef = new UIController(
      sim,
      audio,
      () => sceneRef,
      startShift,
      startShift
    );
    uiRef.showTitle();
    const habitatScene = new HabitatScene();
    habitatScene.bindSystems(sim, audio, () => {
      sceneRef = habitatScene;
    });
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "phaser-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#2b1812",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [habitatScene]
    };
    const phaserGame = new import_phaser2.default.Game(config);
    phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    let lastTime = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1e3));
      lastTime = now;
      if (!paused) {
        uiRef?.pollGamepad();
        sim.step(dt);
        uiRef?.sync();
        audio.updatePressureAlarm(dt, sim.state.pressureKpa, sim.state.screen === "playing");
      }
      syncWindowHandle();
      requestAnimationFrame(tick);
    };
    const syncWindowHandle = () => {
      if (!window.game) return;
      const st = sim.state;
      window.game.state = {
        screen: st.screen,
        score: Math.floor(st.score),
        lives: Math.ceil(st.hullIntegrity),
        pressureKpa: Number(st.pressureKpa.toFixed(2)),
        volumeM3: st.volumeM3,
        moles: Math.round(st.moles),
        tempK: Number(st.tempK.toFixed(1)),
        sol: st.sol,
        cracks: st.cracks.length,
        player: {
          heaterOn: st.heaterOn,
          volumeIndex: st.volumeIndex
        }
      };
    };
    window.game = {
      state: {
        screen: "title",
        score: 0,
        lives: 100,
        pressureKpa: 101.4,
        volumeM3: 100,
        moles: 4150,
        tempK: 294,
        sol: 1,
        cracks: 0,
        player: { heaterOn: false, volumeIndex: 1 }
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(stepDt);
        }
        uiRef?.sync();
        syncWindowHandle();
      },
      pause() {
        paused = true;
      },
      resume() {
        paused = false;
        lastTime = performance.now();
      },
      start() {
        startShift();
        syncWindowHandle();
      },
      restart() {
        startShift();
        syncWindowHandle();
      }
    };
    requestAnimationFrame(tick);
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLURyZ25KMi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zaW11bGF0aW9uLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvc2NlbmVzL0hhYml0YXRTY2VuZS50cyIsICIuLi9zcmMvdWkudHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEdhc1NpbXVsYXRpb24gfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBIYWJpdGF0U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9IYWJpdGF0U2NlbmUnO1xuaW1wb3J0IHsgVUlDb250cm9sbGVyIH0gZnJvbSAnLi91aSc7XG5pbXBvcnQgeyBsb2FkSGlnaFNjb3JlLCBzYXZlSGlnaFNjb3JlIH0gZnJvbSAnLi9wbGF0Zm9ybSc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgQXVkaW9NYW5hZ2VyKCk7XG4gIGxldCBzY2VuZVJlZjogSGFiaXRhdFNjZW5lIHwgbnVsbCA9IG51bGw7XG4gIGxldCB1aVJlZjogVUlDb250cm9sbGVyIHwgbnVsbCA9IG51bGw7XG4gIGxldCBwYXVzZWQgPSBmYWxzZTtcblxuICBjb25zdCBzaW0gPSBuZXcgR2FzU2ltdWxhdGlvbih7XG4gICAgb25DcmFja1NwYXduZWQ6ICgpID0+IHtcbiAgICAgIGF1ZGlvLnBsYXlTZngoJ2NyYWNrJywgMC43NSk7XG4gICAgfSxcbiAgICBvblNvbENvbXBsZXRlOiAoKSA9PiB7XG4gICAgICBhdWRpby5wbGF5U2Z4KCdzb2xfY2xlYXInLCAwLjcpO1xuICAgIH0sXG4gICAgb25FbmQ6ICh2aWN0b3J5LCByZWFzb24pID0+IHtcbiAgICAgIHZvaWQgc2F2ZUhpZ2hTY29yZShzaW0uc3RhdGUuaGlnaFNjb3JlKTtcbiAgICAgIHVpUmVmPy5zaG93RW5kKHZpY3RvcnksIHJlYXNvbik7XG4gICAgfSxcbiAgfSk7XG5cbiAgLy8gSHlkcmF0ZSBoaWdoIHNjb3JlIGFzeW5jaHJvbm91c2x5IHdpdGhvdXQgYmxvY2tpbmcgYm9vdFxuICB2b2lkIGxvYWRIaWdoU2NvcmUoKS50aGVuKChocykgPT4gc2ltLnNldEhpZ2hTY29yZShocykpO1xuXG4gIGNvbnN0IHN0YXJ0U2hpZnQgPSAoKSA9PiB7XG4gICAgc2ltLnN0YXJ0TmV3U2hpZnQoKTtcbiAgICBwYXVzZWQgPSBmYWxzZTtcbiAgICB1aVJlZj8uc2hvd1BsYXlpbmcoKTtcbiAgICB1aVJlZj8uc3luYygpO1xuICB9O1xuXG4gIHVpUmVmID0gbmV3IFVJQ29udHJvbGxlcihcbiAgICBzaW0sXG4gICAgYXVkaW8sXG4gICAgKCkgPT4gc2NlbmVSZWYsXG4gICAgc3RhcnRTaGlmdCxcbiAgICBzdGFydFNoaWZ0LFxuICApO1xuICB1aVJlZi5zaG93VGl0bGUoKTtcblxuICBjb25zdCBoYWJpdGF0U2NlbmUgPSBuZXcgSGFiaXRhdFNjZW5lKCk7XG4gIGhhYml0YXRTY2VuZS5iaW5kU3lzdGVtcyhzaW0sIGF1ZGlvLCAoKSA9PiB7XG4gICAgc2NlbmVSZWYgPSBoYWJpdGF0U2NlbmU7XG4gIH0pO1xuXG4gIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdwaGFzZXItY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzJiMTgxMicsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW2hhYml0YXRTY2VuZV0sXG4gIH07XG5cbiAgY29uc3QgcGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBwaGFzZXJHYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICB9KTtcblxuICAvLyBNYWluIHNpbXVsYXRpb24gKyBIVUQgKyBhbGFybSBsb29wIHN5bmNlZCB3aXRoIHJBRlxuICBsZXQgbGFzdFRpbWUgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgY29uc3QgdGljayA9IChub3c6IG51bWJlcikgPT4ge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMCwgKG5vdyAtIGxhc3RUaW1lKSAvIDEwMDApKTtcbiAgICBsYXN0VGltZSA9IG5vdztcblxuICAgIGlmICghcGF1c2VkKSB7XG4gICAgICB1aVJlZj8ucG9sbEdhbWVwYWQoKTtcbiAgICAgIHNpbS5zdGVwKGR0KTtcbiAgICAgIHVpUmVmPy5zeW5jKCk7XG4gICAgICBhdWRpby51cGRhdGVQcmVzc3VyZUFsYXJtKGR0LCBzaW0uc3RhdGUucHJlc3N1cmVLcGEsIHNpbS5zdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJyk7XG4gICAgfVxuXG4gICAgc3luY1dpbmRvd0hhbmRsZSgpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcbiAgfTtcblxuICBjb25zdCBzeW5jV2luZG93SGFuZGxlID0gKCkgPT4ge1xuICAgIGlmICghd2luZG93LmdhbWUpIHJldHVybjtcbiAgICBjb25zdCBzdCA9IHNpbS5zdGF0ZTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHtcbiAgICAgIHNjcmVlbjogc3Quc2NyZWVuLFxuICAgICAgc2NvcmU6IE1hdGguZmxvb3Ioc3Quc2NvcmUpLFxuICAgICAgbGl2ZXM6IE1hdGguY2VpbChzdC5odWxsSW50ZWdyaXR5KSxcbiAgICAgIHByZXNzdXJlS3BhOiBOdW1iZXIoc3QucHJlc3N1cmVLcGEudG9GaXhlZCgyKSksXG4gICAgICB2b2x1bWVNMzogc3Qudm9sdW1lTTMsXG4gICAgICBtb2xlczogTWF0aC5yb3VuZChzdC5tb2xlcyksXG4gICAgICB0ZW1wSzogTnVtYmVyKHN0LnRlbXBLLnRvRml4ZWQoMSkpLFxuICAgICAgc29sOiBzdC5zb2wsXG4gICAgICBjcmFja3M6IHN0LmNyYWNrcy5sZW5ndGgsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgaGVhdGVyT246IHN0LmhlYXRlck9uLFxuICAgICAgICB2b2x1bWVJbmRleDogc3Qudm9sdW1lSW5kZXgsXG4gICAgICB9LFxuICAgIH07XG4gIH07XG5cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgc3RhdGU6IHtcbiAgICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICAgIHNjb3JlOiAwLFxuICAgICAgbGl2ZXM6IDEwMCxcbiAgICAgIHByZXNzdXJlS3BhOiAxMDEuNCxcbiAgICAgIHZvbHVtZU0zOiAxMDAsXG4gICAgICBtb2xlczogNDE1MCxcbiAgICAgIHRlbXBLOiAyOTQsXG4gICAgICBzb2w6IDEsXG4gICAgICBjcmFja3M6IDAsXG4gICAgICBwbGF5ZXI6IHsgaGVhdGVyT246IGZhbHNlLCB2b2x1bWVJbmRleDogMSB9LFxuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvICgxIC8gNjApKSk7XG4gICAgICBjb25zdCBzdGVwRHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2ltLnN0ZXAoc3RlcER0KTtcbiAgICAgIH1cbiAgICAgIHVpUmVmPy5zeW5jKCk7XG4gICAgICBzeW5jV2luZG93SGFuZGxlKCk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHBhdXNlZCA9IHRydWU7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBwYXVzZWQgPSBmYWxzZTtcbiAgICAgIGxhc3RUaW1lID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgfSxcbiAgICBzdGFydCgpIHtcbiAgICAgIHN0YXJ0U2hpZnQoKTtcbiAgICAgIHN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgICB9LFxuICAgIHJlc3RhcnQoKSB7XG4gICAgICBzdGFydFNoaWZ0KCk7XG4gICAgICBzeW5jV2luZG93SGFuZGxlKCk7XG4gICAgfSxcbiAgfTtcblxuICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgImltcG9ydCB7IENyYWNrRW50aXR5LCBHYXNTaW1TdGF0ZSwgUHJlc3N1cmVab25lLCBXZWF0aGVyUGhhc2UgfSBmcm9tICcuL3R5cGVzJztcblxuLyoqIElkZWFsIEdhcyBDb25zdGFudCBpbiBrUGEgKiBtXjMgLyAobW9sICogSykgKi9cbmV4cG9ydCBjb25zdCBSX0tQQV9NMyA9IDAuMDA4MzE0O1xuXG4vKiogRGlzY3JldGUgYXV4aWxpYXJ5IGRvbWUgY2hhbWJlciB2b2x1bWUgc3RlcHMgKG1eMykgKi9cbmV4cG9ydCBjb25zdCBWT0xVTUVfU1RFUFMgPSBbODAsIDEwMCwgMTI1LCAxNTBdIGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgU0FGRV9QX01JTiA9IDc1O1xuZXhwb3J0IGNvbnN0IFNBRkVfUF9NQVggPSAxMjU7XG5leHBvcnQgY29uc3QgREFOR0VSX1BfTUlOID0gNjI7XG5leHBvcnQgY29uc3QgREFOR0VSX1BfTUFYID0gMTM4O1xuXG5leHBvcnQgaW50ZXJmYWNlIFNpbUNhbGxiYWNrcyB7XG4gIG9uQ3JhY2tTcGF3bmVkPzogKGNyYWNrOiBDcmFja0VudGl0eSkgPT4gdm9pZDtcbiAgb25DcmFja1NlYWxlZD86IChjcmFja0lkOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uU29sQ29tcGxldGU/OiAoc29sOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uRW5kPzogKHZpY3Rvcnk6IGJvb2xlYW4sIHJlYXNvbjogc3RyaW5nKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgR2FzU2ltdWxhdGlvbiB7XG4gIHB1YmxpYyBzdGF0ZTogR2FzU2ltU3RhdGU7XG4gIHByaXZhdGUgbmV4dENyYWNrSWQgPSAxO1xuICBwcml2YXRlIGNyYWNrQ29vbGRvd24gPSA2O1xuICBwcml2YXRlIGNhbGxiYWNrczogU2ltQ2FsbGJhY2tzO1xuXG4gIGNvbnN0cnVjdG9yKGNhbGxiYWNrczogU2ltQ2FsbGJhY2tzID0ge30pIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgICB0aGlzLnN0YXRlID0gdGhpcy5jcmVhdGVJbml0aWFsU3RhdGUoMCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUluaXRpYWxTdGF0ZShoaWdoU2NvcmU6IG51bWJlcik6IEdhc1NpbVN0YXRlIHtcbiAgICBjb25zdCBtb2xlcyA9IDQxNTA7XG4gICAgY29uc3QgdGVtcEsgPSAyOTQ7XG4gICAgY29uc3Qgdm9sdW1lSW5kZXggPSAxO1xuICAgIGNvbnN0IHZvbHVtZU0zID0gVk9MVU1FX1NURVBTW3ZvbHVtZUluZGV4XTtcbiAgICBjb25zdCBwcmVzc3VyZUtwYSA9IHRoaXMuY29tcHV0ZVByZXNzdXJlKG1vbGVzLCB0ZW1wSywgdm9sdW1lTTMpO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgICBzb2w6IDEsXG4gICAgICBtYXhTb2xzOiAzLFxuICAgICAgc29sVGltZTogMCxcbiAgICAgIHNvbER1cmF0aW9uOiA0NSxcbiAgICAgIHdlYXRoZXI6ICdkdXNrJyxcbiAgICAgIHdlYXRoZXJMYWJlbDogJ01BUlRJQU4gRFVTSycsXG4gICAgICBwcmVzc3VyZUtwYSxcbiAgICAgIHZvbHVtZU0zLFxuICAgICAgdm9sdW1lSW5kZXgsXG4gICAgICBtb2xlcyxcbiAgICAgIHRlbXBLLFxuICAgICAgZXh0ZXJuYWxUZW1wSzogMjQ1LFxuICAgICAgaGVhdGVyT246IGZhbHNlLFxuICAgICAgaW5qZWN0aW5nOiBmYWxzZSxcbiAgICAgIHZlbnRpbmc6IGZhbHNlLFxuICAgICAgcHJlc3N1cmVab25lOiAnc2FmZScsXG4gICAgICBodWxsSW50ZWdyaXR5OiAxMDAsXG4gICAgICBzY29yZTogMCxcbiAgICAgIGhpZ2hTY29yZSxcbiAgICAgIGxlYWtzU2VhbGVkOiAwLFxuICAgICAgZmFpbFJlYXNvbjogJycsXG4gICAgICBhbGVydE1lc3NhZ2U6ICcnLFxuICAgICAgYWxlcnRJc0luZm86IGZhbHNlLFxuICAgICAgYWxlcnRUaW1lcjogMCxcbiAgICAgIGNyYWNrczogW10sXG4gICAgICBuaWdodEZhY3RvcjogMC4xNSxcbiAgICAgIHN0b3JtSW50ZW5zaXR5OiAwLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgY29tcHV0ZVByZXNzdXJlKG46IG51bWJlciwgVDogbnVtYmVyLCBWOiBudW1iZXIpOiBudW1iZXIge1xuICAgIHJldHVybiAobiAqIFJfS1BBX00zICogVCkgLyBNYXRoLm1heCgxLCBWKTtcbiAgfVxuXG4gIHB1YmxpYyBjbGFzc2lmeVByZXNzdXJlKHA6IG51bWJlcik6IFByZXNzdXJlWm9uZSB7XG4gICAgaWYgKHAgPCBEQU5HRVJfUF9NSU4pIHJldHVybiAnbG93X2Rhbmdlcic7XG4gICAgaWYgKHAgPCBTQUZFX1BfTUlOKSByZXR1cm4gJ2xvd19jYXV0aW9uJztcbiAgICBpZiAocCA+IERBTkdFUl9QX01BWCkgcmV0dXJuICdoaWdoX2Rhbmdlcic7XG4gICAgaWYgKHAgPiBTQUZFX1BfTUFYKSByZXR1cm4gJ2hpZ2hfY2F1dGlvbic7XG4gICAgcmV0dXJuICdzYWZlJztcbiAgfVxuXG4gIHB1YmxpYyBzdGFydE5ld1NoaWZ0KCk6IHZvaWQge1xuICAgIGNvbnN0IGhzID0gdGhpcy5zdGF0ZS5oaWdoU2NvcmU7XG4gICAgdGhpcy5zdGF0ZSA9IHRoaXMuY3JlYXRlSW5pdGlhbFN0YXRlKGhzKTtcbiAgICB0aGlzLnN0YXRlLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLm5leHRDcmFja0lkID0gMTtcbiAgICB0aGlzLmNyYWNrQ29vbGRvd24gPSAxNDtcbiAgICB0aGlzLnB1c2hBbGVydCgnU09MIDEgU1RBUlRFRCBcdTIwMTQgS0VFUCBQUkVTU1VSRSA3NVx1MjAxMzEyNSBrUGEnLCB0cnVlLCAzLjIpO1xuICB9XG5cbiAgcHVibGljIHNldEhpZ2hTY29yZShoczogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLnN0YXRlLmhpZ2hTY29yZSwgaHMpO1xuICB9XG5cbiAgcHVibGljIHB1c2hBbGVydChtc2c6IHN0cmluZywgaXNJbmZvID0gZmFsc2UsIGR1cmF0aW9uID0gMi44KTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5hbGVydE1lc3NhZ2UgPSBtc2c7XG4gICAgdGhpcy5zdGF0ZS5hbGVydElzSW5mbyA9IGlzSW5mbztcbiAgICB0aGlzLnN0YXRlLmFsZXJ0VGltZXIgPSBkdXJhdGlvbjtcbiAgfVxuXG4gIHB1YmxpYyBpbmplY3RQdWxzZShhbW91bnQgPSAxNDApOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuc3RhdGUubW9sZXMgPSBNYXRoLm1pbig5NTAwLCB0aGlzLnN0YXRlLm1vbGVzICsgYW1vdW50KTtcbiAgICB0aGlzLnJlY2FsY0xpdmUoKTtcbiAgfVxuXG4gIHB1YmxpYyB2ZW50UHVsc2UoYW1vdW50ID0gMTY1KTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLnN0YXRlLm1vbGVzID0gTWF0aC5tYXgoODAwLCB0aGlzLnN0YXRlLm1vbGVzIC0gYW1vdW50KTtcbiAgICB0aGlzLnJlY2FsY0xpdmUoKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVIZWF0ZXIoKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiB0aGlzLnN0YXRlLmhlYXRlck9uO1xuICAgIHRoaXMuc3RhdGUuaGVhdGVyT24gPSAhdGhpcy5zdGF0ZS5oZWF0ZXJPbjtcbiAgICByZXR1cm4gdGhpcy5zdGF0ZS5oZWF0ZXJPbjtcbiAgfVxuXG4gIHB1YmxpYyBhZGp1c3RWb2x1bWUoZGVsdGE6IC0xIHwgMSk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgbmV4dCA9IE1hdGgubWF4KDAsIE1hdGgubWluKFZPTFVNRV9TVEVQUy5sZW5ndGggLSAxLCB0aGlzLnN0YXRlLnZvbHVtZUluZGV4ICsgZGVsdGEpKTtcbiAgICBpZiAobmV4dCA9PT0gdGhpcy5zdGF0ZS52b2x1bWVJbmRleCkgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMuc3RhdGUudm9sdW1lSW5kZXggPSBuZXh0O1xuICAgIHRoaXMuc3RhdGUudm9sdW1lTTMgPSBWT0xVTUVfU1RFUFNbbmV4dF07XG4gICAgdGhpcy5yZWNhbGNMaXZlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgc2VhbENyYWNrKGNyYWNrSWQ6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGlkeCA9IHRoaXMuc3RhdGUuY3JhY2tzLmZpbmRJbmRleCgoYykgPT4gYy5pZCA9PT0gY3JhY2tJZCk7XG4gICAgaWYgKGlkeCA9PT0gLTEpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLnN0YXRlLmNyYWNrcy5zcGxpY2UoaWR4LCAxKTtcbiAgICB0aGlzLnN0YXRlLmxlYWtzU2VhbGVkICs9IDE7XG4gICAgdGhpcy5zdGF0ZS5zY29yZSArPSAxMjA7XG4gICAgdGhpcy5wdXNoQWxlcnQoJ01JQ1JPLUNSQUNLIFNFQUxFRCEgKzEyMCcsIHRydWUsIDIuMCk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25DcmFja1NlYWxlZD8uKGNyYWNrSWQpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSByZWNhbGNMaXZlKCk6IHZvaWQge1xuICAgIGNvbnN0IHMgPSB0aGlzLnN0YXRlO1xuICAgIHMucHJlc3N1cmVLcGEgPSB0aGlzLmNvbXB1dGVQcmVzc3VyZShzLm1vbGVzLCBzLnRlbXBLLCBzLnZvbHVtZU0zKTtcbiAgICBzLnByZXNzdXJlWm9uZSA9IHRoaXMuY2xhc3NpZnlQcmVzc3VyZShzLnByZXNzdXJlS3BhKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzID0gdGhpcy5zdGF0ZTtcbiAgICBpZiAocy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgY29uc3QgY2xhbXBlZER0ID0gTWF0aC5taW4oZHQsIDAuMSk7XG4gICAgcy5zb2xUaW1lICs9IGNsYW1wZWREdDtcblxuICAgIGlmIChzLmFsZXJ0VGltZXIgPiAwKSB7XG4gICAgICBzLmFsZXJ0VGltZXIgPSBNYXRoLm1heCgwLCBzLmFsZXJ0VGltZXIgLSBjbGFtcGVkRHQpO1xuICAgIH1cblxuICAgIC8vIDEuIENvbnRpbnVvdXMgaG9sZCBhY3Rpb25zIGZvciBJbmplY3QgLyBWZW50XG4gICAgaWYgKHMuaW5qZWN0aW5nKSB7XG4gICAgICBzLm1vbGVzID0gTWF0aC5taW4oOTUwMCwgcy5tb2xlcyArIDQyMCAqIGNsYW1wZWREdCk7XG4gICAgfVxuICAgIGlmIChzLnZlbnRpbmcpIHtcbiAgICAgIHMubW9sZXMgPSBNYXRoLm1heCg4MDAsIHMubW9sZXMgLSA0ODAgKiBjbGFtcGVkRHQpO1xuICAgIH1cblxuICAgIC8vIDIuIERldGVybWluZSB3ZWF0aGVyIHBoYXNlIGFuZCBleHRlcm5hbCB0ZW1wZXJhdHVyZSBiYXNlZCBvbiBTb2wgJiB0aW1lXG4gICAgY29uc3QgcHJldldlYXRoZXIgPSBzLndlYXRoZXI7XG4gICAgdGhpcy51cGRhdGVXZWF0aGVyUGhhc2UoY2xhbXBlZER0KTtcbiAgICBpZiAocy53ZWF0aGVyICE9PSBwcmV2V2VhdGhlcikge1xuICAgICAgaWYgKHMud2VhdGhlciA9PT0gJ25pZ2h0Jykge1xuICAgICAgICB0aGlzLnB1c2hBbGVydCgnVEhFUk1BTCBEUk9QISBGUkVFWklORyBOSUdIVCBcdTIwMTQgRU5HQUdFIEhFQVRFUlMnLCBmYWxzZSwgMy4yKTtcbiAgICAgIH0gZWxzZSBpZiAocy53ZWF0aGVyID09PSAnc3Rvcm0nKSB7XG4gICAgICAgIHRoaXMuY3JhY2tDb29sZG93biA9IE1hdGgubWluKHRoaXMuY3JhY2tDb29sZG93biwgMi4yKTtcbiAgICAgICAgdGhpcy5wdXNoQWxlcnQoJ0RVU1QgU1RPUk0hIFdBVENIIERPTUUgRk9SIE1JQ1JPLUNSQUNLUycsIGZhbHNlLCAzLjQpO1xuICAgICAgfSBlbHNlIGlmIChzLndlYXRoZXIgPT09ICdzdXJnZScpIHtcbiAgICAgICAgdGhpcy5wdXNoQWxlcnQoJ1NPTEFSIFNVUkdFISBIRUFUIFNQSUtFIFx1MjAxNCBWRU5UIE9SIEVYUEFORCBWT0xVTUUnLCBmYWxzZSwgMy4yKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBUaGVybWFsIGV4Y2hhbmdlOiBkb21lIFQgZHJpZnRzIHRvd2FyZCBleHRlcm5hbFRlbXBLLCBjb3VudGVyZWQgYnkgU29sYXIgSGVhdGVyc1xuICAgIGNvbnN0IGluc3VsYXRpb25Db2VmZiA9IHMud2VhdGhlciA9PT0gJ25pZ2h0JyA/IDAuMDg4IDogcy53ZWF0aGVyID09PSAnc3VyZ2UnID8gMC4wOTUgOiAwLjA1NTtcbiAgICBjb25zdCB0aGVybWFsRHJpZnQgPSAocy5leHRlcm5hbFRlbXBLIC0gcy50ZW1wSykgKiBpbnN1bGF0aW9uQ29lZmY7XG4gICAgLy8gU29sYXIgaGVhdGVycyBwcm92aWRlIHN0cm9uZyB0aGVybWFsIG91dHB1dCAoKzE0LjUgSy9zIG1pbnVzIHNsaWdodCBkaW1pbmlzaGluZylcbiAgICBjb25zdCBoZWF0ZXJPdXRwdXQgPSBzLmhlYXRlck9uID8gMTQuMiA6IDA7XG4gICAgLy8gU2xpZ2h0IGJhc2VsaW5lIG1ldGFib2xpYy9lcXVpcG1lbnQgd2FybXRoXG4gICAgY29uc3QgYmFzZWxpbmVXYXJtdGggPSAxLjY7XG4gICAgcy50ZW1wSyA9IE1hdGgubWF4KDE3NSwgTWF0aC5taW4oNDEwLCBzLnRlbXBLICsgKHRoZXJtYWxEcmlmdCArIGhlYXRlck91dHB1dCArIGJhc2VsaW5lV2FybXRoKSAqIGNsYW1wZWREdCkpO1xuXG4gICAgLy8gNC4gTWljcm8tY3JhY2sgc3Bhd25pbmcgZHVyaW5nIGR1c3Qgc3Rvcm1zIChhbmQgb2NjYXNpb25hbCB0aGVybWFsIHN0cmVzcyBpbiBTb2wgMylcbiAgICBjb25zdCBjYW5TcGF3bkNyYWNrID0gcy53ZWF0aGVyID09PSAnc3Rvcm0nIHx8IChzLnNvbCA+PSAzICYmIHMuc29sVGltZSA+IDEwKTtcbiAgICBpZiAoY2FuU3Bhd25DcmFjaykge1xuICAgICAgdGhpcy5jcmFja0Nvb2xkb3duIC09IGNsYW1wZWREdDtcbiAgICAgIGNvbnN0IG1heENyYWNrcyA9IHMuc29sID49IDMgPyAzIDogMjtcbiAgICAgIGlmICh0aGlzLmNyYWNrQ29vbGRvd24gPD0gMCAmJiBzLmNyYWNrcy5sZW5ndGggPCBtYXhDcmFja3MpIHtcbiAgICAgICAgdGhpcy5zcGF3bkNyYWNrKCk7XG4gICAgICAgIHRoaXMuY3JhY2tDb29sZG93biA9IHMuc29sID49IDMgPyA5LjUgOiAxMi41O1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDUuIFByb2Nlc3MgYWN0aXZlIG1pY3JvLWNyYWNrcyAmIHByb3RlY3RpdmUgcGxhbnQgc3BvcmVzXG4gICAgbGV0IHRvdGFsTGVha1JhdGUgPSAwO1xuICAgIGZvciAoY29uc3QgY3JhY2sgb2Ygcy5jcmFja3MpIHtcbiAgICAgIGNyYWNrLmFnZSArPSBjbGFtcGVkRHQ7XG4gICAgICAvLyBFeHBlcmltZW50YWwgZ3JlZW5ob3VzZSBwbGFudHMgcmVsZWFzZSBwcm90ZWN0aXZlIHNwb3JlcyB0aGF0IGNvYXQgY3JhY2tzIG92ZXIgfjQuNXNcbiAgICAgIGNyYWNrLnNwb3JlQ292ZXIgPSBNYXRoLm1pbigxLCBjcmFjay5zcG9yZUNvdmVyICsgMC4yMiAqIGNsYW1wZWREdCk7XG4gICAgICBjb25zdCBzcG9yZVNsb3dkb3duID0gMSAtIDAuNDUgKiBjcmFjay5zcG9yZUNvdmVyOyAvLyB1cCB0byA0NSUgc2xvd2VyIGxlYWshXG4gICAgICAvLyBMZWFrIHNjYWxlcyBzbGlnaHRseSB3aXRoIHByZXNzdXJlIGRpZmZlcmVudGlhbFxuICAgICAgY29uc3QgcHJlc3N1cmVGYWN0b3IgPSBNYXRoLm1heCgwLjQsIHMucHJlc3N1cmVLcGEgLyAxMDEuMyk7XG4gICAgICB0b3RhbExlYWtSYXRlICs9IDE1NSAqIGNyYWNrLnNldmVyaXR5ICogc3BvcmVTbG93ZG93biAqIHByZXNzdXJlRmFjdG9yO1xuICAgIH1cblxuICAgIC8vIFRpbnkgYmFzZWxpbmUgY3JldyBPMiBjb25zdW1wdGlvbiAvIHBsYW50IHJlcGxlbmlzaG1lbnQgYmFsYW5jZVxuICAgIGNvbnN0IG5ldEJpb0ZsdXggPSAtODsgLy8gc2xpZ2h0IG5ldCBjb25zdW1wdGlvbiBlbmNvdXJhZ2VzIGFjdGl2ZSBtb25pdG9yaW5nXG4gICAgcy5tb2xlcyA9IE1hdGgubWF4KDUwMCwgcy5tb2xlcyArIChuZXRCaW9GbHV4IC0gdG90YWxMZWFrUmF0ZSkgKiBjbGFtcGVkRHQpO1xuXG4gICAgLy8gNi4gTGl2ZSBJZGVhbCBHYXMgTGF3IHJlY2FsY3VsYXRpb246IFAgPSBuUlQgLyBWXG4gICAgdGhpcy5yZWNhbGNMaXZlKCk7XG5cbiAgICAvLyA3LiBIdWxsIGludGVncml0eSAmIHNjb3JlIHVwZGF0ZVxuICAgIGlmIChzLnByZXNzdXJlWm9uZSA9PT0gJ3NhZmUnKSB7XG4gICAgICBzLmh1bGxJbnRlZ3JpdHkgPSBNYXRoLm1pbigxMDAsIHMuaHVsbEludGVncml0eSArIDIuOCAqIGNsYW1wZWREdCk7XG4gICAgICBzLnNjb3JlICs9IDE4ICogY2xhbXBlZER0O1xuICAgIH0gZWxzZSBpZiAocy5wcmVzc3VyZVpvbmUgPT09ICdsb3dfY2F1dGlvbicgfHwgcy5wcmVzc3VyZVpvbmUgPT09ICdoaWdoX2NhdXRpb24nKSB7XG4gICAgICBzLmh1bGxJbnRlZ3JpdHkgPSBNYXRoLm1heCgwLCBzLmh1bGxJbnRlZ3JpdHkgLSAyLjIgKiBjbGFtcGVkRHQpO1xuICAgICAgcy5zY29yZSArPSA1ICogY2xhbXBlZER0O1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBEYW5nZXIgem9uZSEgUmFwaWQgaHVsbCAvIGxpZmUtc3VwcG9ydCBmYWlsdXJlXG4gICAgICBjb25zdCBleGNlc3MgPVxuICAgICAgICBzLnByZXNzdXJlWm9uZSA9PT0gJ2hpZ2hfZGFuZ2VyJ1xuICAgICAgICAgID8gKHMucHJlc3N1cmVLcGEgLSBEQU5HRVJfUF9NQVgpICogMC4yNVxuICAgICAgICAgIDogKERBTkdFUl9QX01JTiAtIHMucHJlc3N1cmVLcGEpICogMC4yODtcbiAgICAgIHMuaHVsbEludGVncml0eSA9IE1hdGgubWF4KDAsIHMuaHVsbEludGVncml0eSAtICg5LjUgKyBNYXRoLm1heCgwLCBleGNlc3MpKSAqIGNsYW1wZWREdCk7XG4gICAgfVxuXG4gICAgLy8gRXh0cmVtZSB0ZW1wZXJhdHVyZSBzdHJlc3NcbiAgICBpZiAocy50ZW1wSyA8IDI1MCB8fCBzLnRlbXBLID4gMzQ1KSB7XG4gICAgICBzLmh1bGxJbnRlZ3JpdHkgPSBNYXRoLm1heCgwLCBzLmh1bGxJbnRlZ3JpdHkgLSAzLjUgKiBjbGFtcGVkRHQpO1xuICAgIH1cblxuICAgIC8vIDguIENoZWNrIGZhaWx1cmVcbiAgICBpZiAocy5odWxsSW50ZWdyaXR5IDw9IDApIHtcbiAgICAgIHMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHMuZmFpbFJlYXNvbiA9XG4gICAgICAgIHMucHJlc3N1cmVLcGEgPiBTQUZFX1BfTUFYXG4gICAgICAgICAgPyBgT3Zlci1wcmVzc3VyaXphdGlvbiBydXB0dXJlICgke3MucHJlc3N1cmVLcGEudG9GaXhlZCgxKX0ga1BhKS4gVmVudCBnYXMgb3IgZXhwYW5kIGF1eGlsaWFyeSBjaGFtYmVycyFgXG4gICAgICAgICAgOiBgU2V2ZXJlIGRlcHJlc3N1cml6YXRpb24gKCR7cy5wcmVzc3VyZUtwYS50b0ZpeGVkKDEpfSBrUGEpLiBTZWFsIG1pY3JvLWNyYWNrcywgaGVhdCB0aGUgZG9tZSwgb3IgaW5qZWN0IGdhcyBtb2xlcyFgO1xuICAgICAgcy5oaWdoU2NvcmUgPSBNYXRoLm1heChzLmhpZ2hTY29yZSwgTWF0aC5mbG9vcihzLnNjb3JlKSk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkVuZD8uKGZhbHNlLCBzLmZhaWxSZWFzb24pO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIDkuIENoZWNrIFNvbCBwcm9ncmVzc2lvblxuICAgIGlmIChzLnNvbFRpbWUgPj0gcy5zb2xEdXJhdGlvbikge1xuICAgICAgcy5zY29yZSArPSAzMDAgKiBzLnNvbDtcbiAgICAgIGlmIChzLnNvbCA+PSBzLm1heFNvbHMpIHtcbiAgICAgICAgcy5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgICAgIHMuaGlnaFNjb3JlID0gTWF0aC5tYXgocy5oaWdoU2NvcmUsIE1hdGguZmxvb3Iocy5zY29yZSkpO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblNvbENvbXBsZXRlPy4ocy5zb2wpO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbkVuZD8uKHRydWUsICdBbGwgMyBNYXJ0aWFuIFNvbHMgc3Vydml2ZWQhIEdyZWVuaG91c2UgYXRtb3NwaGVyZSBzdGFiaWxpemVkLicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblNvbENvbXBsZXRlPy4ocy5zb2wpO1xuICAgICAgcy5zb2wgKz0gMTtcbiAgICAgIHMuc29sVGltZSA9IDA7XG4gICAgICB0aGlzLmNyYWNrQ29vbGRvd24gPSA1LjU7XG4gICAgICB0aGlzLnB1c2hBbGVydChgU09MICR7cy5zb2x9IEJFR0lOUyBcdTIwMTQgU1lTVEVNUyBOT01JTkFMYCwgdHJ1ZSwgMy4wKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVdlYXRoZXJQaGFzZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IHRoaXMuc3RhdGU7XG4gICAgY29uc3QgcCA9IHMuc29sVGltZSAvIHMuc29sRHVyYXRpb247XG4gICAgbGV0IHRhcmdldFdlYXRoZXI6IFdlYXRoZXJQaGFzZSA9ICdkdXNrJztcbiAgICBsZXQgdGFyZ2V0RXh0VGVtcCA9IDI0ODtcbiAgICBsZXQgdGFyZ2V0TmlnaHQgPSAwLjE1O1xuICAgIGxldCB0YXJnZXRTdG9ybSA9IDA7XG5cbiAgICBpZiAocy5zb2wgPT09IDEpIHtcbiAgICAgIC8vIFNvbCAxOiBDYWxtIGR1c2sgLT4gRnJlZXppbmcgbmlnaHQgLT4gRGF3biBkdXN0IHNxdWFsbFxuICAgICAgaWYgKHAgPCAwLjI4KSB7XG4gICAgICAgIHRhcmdldFdlYXRoZXIgPSAnZHVzayc7XG4gICAgICAgIHRhcmdldEV4dFRlbXAgPSAyNDg7XG4gICAgICAgIHRhcmdldE5pZ2h0ID0gMC4xNTtcbiAgICAgIH0gZWxzZSBpZiAocCA8IDAuNzIpIHtcbiAgICAgICAgdGFyZ2V0V2VhdGhlciA9ICduaWdodCc7XG4gICAgICAgIHRhcmdldEV4dFRlbXAgPSAxNTg7XG4gICAgICAgIHRhcmdldE5pZ2h0ID0gMC45MjtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRhcmdldFdlYXRoZXIgPSAnc3Rvcm0nO1xuICAgICAgICB0YXJnZXRFeHRUZW1wID0gMjE1O1xuICAgICAgICB0YXJnZXROaWdodCA9IDAuMzU7XG4gICAgICAgIHRhcmdldFN0b3JtID0gMC44NTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHMuc29sID09PSAyKSB7XG4gICAgICAvLyBTb2wgMjogRHVzdCBTdG9ybSAtPiBGcmVlemluZyBUaGVybWFsIFBsdW5nZSAtPiBTb2xhciBTdXJnZVxuICAgICAgaWYgKHAgPCAwLjQyKSB7XG4gICAgICAgIHRhcmdldFdlYXRoZXIgPSAnc3Rvcm0nO1xuICAgICAgICB0YXJnZXRFeHRUZW1wID0gMjI1O1xuICAgICAgICB0YXJnZXROaWdodCA9IDAuMjU7XG4gICAgICAgIHRhcmdldFN0b3JtID0gMS4wO1xuICAgICAgfSBlbHNlIGlmIChwIDwgMC43NCkge1xuICAgICAgICB0YXJnZXRXZWF0aGVyID0gJ25pZ2h0JztcbiAgICAgICAgdGFyZ2V0RXh0VGVtcCA9IDE0ODtcbiAgICAgICAgdGFyZ2V0TmlnaHQgPSAwLjk1O1xuICAgICAgICB0YXJnZXRTdG9ybSA9IDAuMjU7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0YXJnZXRXZWF0aGVyID0gJ3N1cmdlJztcbiAgICAgICAgdGFyZ2V0RXh0VGVtcCA9IDM0NTtcbiAgICAgICAgdGFyZ2V0TmlnaHQgPSAwLjA7XG4gICAgICAgIHRhcmdldFN0b3JtID0gMC4xNTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gU29sIDM6IFN1cGVyc3Rvcm0gLT4gRGVlcCBUaGVybWFsIFBsdW5nZSAtPiBTb2xhciBGbGFyZSBTdXJnZVxuICAgICAgaWYgKHAgPCAwLjM2KSB7XG4gICAgICAgIHRhcmdldFdlYXRoZXIgPSAnc3Rvcm0nO1xuICAgICAgICB0YXJnZXRFeHRUZW1wID0gMjEwO1xuICAgICAgICB0YXJnZXROaWdodCA9IDAuMzU7XG4gICAgICAgIHRhcmdldFN0b3JtID0gMS4wO1xuICAgICAgfSBlbHNlIGlmIChwIDwgMC42OCkge1xuICAgICAgICB0YXJnZXRXZWF0aGVyID0gJ25pZ2h0JztcbiAgICAgICAgdGFyZ2V0RXh0VGVtcCA9IDE0MDtcbiAgICAgICAgdGFyZ2V0TmlnaHQgPSAxLjA7XG4gICAgICAgIHRhcmdldFN0b3JtID0gMC41NTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRhcmdldFdlYXRoZXIgPSAnc3VyZ2UnO1xuICAgICAgICB0YXJnZXRFeHRUZW1wID0gMzY1O1xuICAgICAgICB0YXJnZXROaWdodCA9IDAuMDtcbiAgICAgICAgdGFyZ2V0U3Rvcm0gPSAwLjM1O1xuICAgICAgfVxuICAgIH1cblxuICAgIHMud2VhdGhlciA9IHRhcmdldFdlYXRoZXI7XG4gICAgcy53ZWF0aGVyTGFiZWwgPVxuICAgICAgdGFyZ2V0V2VhdGhlciA9PT0gJ2R1c2snXG4gICAgICAgID8gJ01BUlRJQU4gRFVTSydcbiAgICAgICAgOiB0YXJnZXRXZWF0aGVyID09PSAnbmlnaHQnXG4gICAgICAgICAgPyAnVEhFUk1BTCBEUk9QJ1xuICAgICAgICAgIDogdGFyZ2V0V2VhdGhlciA9PT0gJ3N0b3JtJ1xuICAgICAgICAgICAgPyAnRFVTVCBTVE9STSdcbiAgICAgICAgICAgIDogJ1NPTEFSIFNVUkdFJztcblxuICAgIHMuZXh0ZXJuYWxUZW1wSyArPSAodGFyZ2V0RXh0VGVtcCAtIHMuZXh0ZXJuYWxUZW1wSykgKiBNYXRoLm1pbigxLCBkdCAqIDEuNCk7XG4gICAgcy5uaWdodEZhY3RvciArPSAodGFyZ2V0TmlnaHQgLSBzLm5pZ2h0RmFjdG9yKSAqIE1hdGgubWluKDEsIGR0ICogMC45KTtcbiAgICBzLnN0b3JtSW50ZW5zaXR5ICs9ICh0YXJnZXRTdG9ybSAtIHMuc3Rvcm1JbnRlbnNpdHkpICogTWF0aC5taW4oMSwgZHQgKiAxLjEpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkNyYWNrKCk6IHZvaWQge1xuICAgIC8vIFBpY2sgYW4gYW5nbGUgYWxvbmcgdGhlIHVwcGVyIGdlb2Rlc2ljIGRvbWUgYXJjaCB0aGF0IGRvZXNuJ3Qgb3ZlcmxhcCBleGlzdGluZyBjcmFja3NcbiAgICBjb25zdCBjYW5kaWRhdGVBbmdsZXMgPSBbTWF0aC5QSSAqIDEuMiwgTWF0aC5QSSAqIDEuMzYsIE1hdGguUEkgKiAxLjUsIE1hdGguUEkgKiAxLjY0LCBNYXRoLlBJICogMS44XTtcbiAgICBjb25zdCB1c2VkID0gdGhpcy5zdGF0ZS5jcmFja3MubWFwKChjKSA9PiBjLmFuZ2xlKTtcbiAgICBjb25zdCBhdmFpbGFibGUgPSBjYW5kaWRhdGVBbmdsZXMuZmlsdGVyKChhKSA9PiB1c2VkLmV2ZXJ5KCh1KSA9PiBNYXRoLmFicyh1IC0gYSkgPiAwLjE4KSk7XG4gICAgY29uc3QgYW5nbGUgPVxuICAgICAgYXZhaWxhYmxlLmxlbmd0aCA+IDBcbiAgICAgICAgPyBhdmFpbGFibGVbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogYXZhaWxhYmxlLmxlbmd0aCldXG4gICAgICAgIDogTWF0aC5QSSAqICgxLjIgKyBNYXRoLnJhbmRvbSgpICogMC42KTtcblxuICAgIGNvbnN0IGNyYWNrOiBDcmFja0VudGl0eSA9IHtcbiAgICAgIGlkOiB0aGlzLm5leHRDcmFja0lkKyssXG4gICAgICBhbmdsZSxcbiAgICAgIHJhZGl1c0ZyYWM6IDAuODQgKyBNYXRoLnJhbmRvbSgpICogMC4wOCxcbiAgICAgIHNldmVyaXR5OiAwLjg1ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUsXG4gICAgICBzcG9yZUNvdmVyOiAwLFxuICAgICAgYWdlOiAwLFxuICAgIH07XG4gICAgdGhpcy5zdGF0ZS5jcmFja3MucHVzaChjcmFjayk7XG4gICAgdGhpcy5wdXNoQWxlcnQoJ01JQ1JPLUNSQUNLIERFVEVDVEVEISBEUkFHIFNFQUxBTlQgUEFUQ0ggVE8gTEVBSycsIGZhbHNlLCAzLjApO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uQ3JhY2tTcGF3bmVkPy4oY3JhY2spO1xuICB9XG59XG4iLCAiZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnaW5qZWN0J1xuICB8ICd2ZW50J1xuICB8ICdoZWF0ZXInXG4gIHwgJ2NoYW1iZXInXG4gIHwgJ3BhdGNoJ1xuICB8ICdjcmFjaydcbiAgfCAnc29sX2NsZWFyJ1xuICB8ICdjbGljayc7XG5cbmNvbnN0IFNGWF9QQVRIUzogUmVjb3JkPFNmeEtleSwgc3RyaW5nPiA9IHtcbiAgaW5qZWN0OiAnYXNzZXRzL2F1ZGlvL3NmeF9pbmplY3Qud2F2JyxcbiAgdmVudDogJ2Fzc2V0cy9hdWRpby9zZnhfdmVudC53YXYnLFxuICBoZWF0ZXI6ICdhc3NldHMvYXVkaW8vc2Z4X2hlYXRlci53YXYnLFxuICBjaGFtYmVyOiAnYXNzZXRzL2F1ZGlvL3NmeF9jaGFtYmVyLndhdicsXG4gIHBhdGNoOiAnYXNzZXRzL2F1ZGlvL3NmeF9wYXRjaC53YXYnLFxuICBjcmFjazogJ2Fzc2V0cy9hdWRpby9zZnhfY3JhY2sud2F2JyxcbiAgc29sX2NsZWFyOiAnYXNzZXRzL2F1ZGlvL3NmeF9zb2xfY2xlYXIud2F2JyxcbiAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgQXVkaW9NYW5hZ2VyIHtcbiAgcHJpdmF0ZSBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJ1ZmZlcnMgPSBuZXcgTWFwPFNmeEtleSwgQXVkaW9CdWZmZXI+KCk7XG4gIHByaXZhdGUgYmdtRWw6IEhUTUxBdWRpb0VsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBhbGFybU9zYzogT3NjaWxsYXRvck5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBhbGFybUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGFsYXJtUGhhc2UgPSAwO1xuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHVubG9jaygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy51bmxvY2tlZCkge1xuICAgICAgaWYgKHRoaXMuY3R4ICYmIHRoaXMuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICB2b2lkIHRoaXMuY3R4LnJlc3VtZSgpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcblxuICAgIGNvbnN0IEF1ZGlvQ3R4ID0gd2luZG93LkF1ZGlvQ29udGV4dCB8fCAod2luZG93IGFzIHVua25vd24gYXMgeyB3ZWJraXRBdWRpb0NvbnRleHQ6IHR5cGVvZiBBdWRpb0NvbnRleHQgfSkud2Via2l0QXVkaW9Db250ZXh0O1xuICAgIGlmIChBdWRpb0N0eCkge1xuICAgICAgdGhpcy5jdHggPSBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIGlmICh0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgdm9pZCB0aGlzLmN0eC5yZXN1bWUoKTtcbiAgICAgIH1cbiAgICAgIHRoaXMubG9hZEFsbFNmeCgpO1xuICAgICAgdGhpcy5zZXR1cEFsYXJtT3NjaWxsYXRvcigpO1xuICAgIH1cblxuICAgIHRoaXMuYmdtRWwgPSBuZXcgQXVkaW8oJ2Fzc2V0cy9hdWRpby9iZ21fbWFyc19jb2xvbnkubXAzJyk7XG4gICAgdGhpcy5iZ21FbC5sb29wID0gdHJ1ZTtcbiAgICB0aGlzLmJnbUVsLnZvbHVtZSA9IHRoaXMubXV0ZWQgPyAwIDogMC4zMjtcbiAgICB0aGlzLmJnbUVsLnBsYXkoKS5jYXRjaCgoKSA9PiB7XG4gICAgICAvLyBBdXRvcGxheSBibG9ja2VkIHVudGlsIG5leHQgZ2VzdHVyZVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkQWxsU2Z4KCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICAoT2JqZWN0LmtleXMoU0ZYX1BBVEhTKSBhcyBTZnhLZXlbXSkuZm9yRWFjaCgoa2V5KSA9PiB7XG4gICAgICBmZXRjaChTRlhfUEFUSFNba2V5XSlcbiAgICAgICAgLnRoZW4oKHJlcykgPT4gKHJlcy5vayA/IHJlcy5hcnJheUJ1ZmZlcigpIDogbnVsbCkpXG4gICAgICAgIC50aGVuKChidWYpID0+IChidWYgPyBjdHguZGVjb2RlQXVkaW9EYXRhKGJ1ZikgOiBudWxsKSlcbiAgICAgICAgLnRoZW4oKGRlY29kZWQpID0+IHtcbiAgICAgICAgICBpZiAoZGVjb2RlZCkgdGhpcy5idWZmZXJzLnNldChrZXksIGRlY29kZWQpO1xuICAgICAgICB9KVxuICAgICAgICAuY2F0Y2goKCkgPT4ge1xuICAgICAgICAgIC8vIElnbm9yZSBkZWNvZGUgZmFpbHVyZXMgZ3JhY2VmdWxseVxuICAgICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBBbGFybU9zY2lsbGF0b3IoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IG9zYyA9IHRoaXMuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICBvc2MuZnJlcXVlbmN5LnZhbHVlID0gNDQwO1xuICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IDA7XG5cbiAgICAvLyBHZW50bGUgbG93cGFzcyBmaWx0ZXIgc28gdGhlIHJpc2luZy1waXRjaCBhbGFybSBzb3VuZHMgY3Jpc3AgYW5kIHNjaS1maSByYXRoZXIgdGhhbiBoYXJzaFxuICAgIGNvbnN0IGZpbHRlciA9IHRoaXMuY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGZpbHRlci50eXBlID0gJ2xvd3Bhc3MnO1xuICAgIGZpbHRlci5mcmVxdWVuY3kudmFsdWUgPSAxODAwO1xuXG4gICAgb3NjLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgIG9zYy5zdGFydCgpO1xuXG4gICAgdGhpcy5hbGFybU9zYyA9IG9zYztcbiAgICB0aGlzLmFsYXJtR2FpbiA9IGdhaW47XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm11dGVkID0gIXRoaXMubXV0ZWQ7XG4gICAgaWYgKHRoaXMuYmdtRWwpIHtcbiAgICAgIHRoaXMuYmdtRWwudm9sdW1lID0gdGhpcy5tdXRlZCA/IDAgOiAwLjMyO1xuICAgIH1cbiAgICBpZiAodGhpcy5tdXRlZCAmJiB0aGlzLmFsYXJtR2FpbiAmJiB0aGlzLmN0eCkge1xuICAgICAgdGhpcy5hbGFybUdhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUoMCwgdGhpcy5jdHguY3VycmVudFRpbWUsIDAuMDQpO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2Z4KGtleTogU2Z4S2V5LCB2b2x1bWUgPSAwLjY1KTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMuY3R4KSByZXR1cm47XG4gICAgaWYgKHRoaXMuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdm9pZCB0aGlzLmN0eC5yZXN1bWUoKTtcbiAgICB9XG4gICAgY29uc3QgYnVmID0gdGhpcy5idWZmZXJzLmdldChrZXkpO1xuICAgIGlmICghYnVmKSByZXR1cm47XG4gICAgY29uc3Qgc3JjID0gdGhpcy5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBzcmMuYnVmZmVyID0gYnVmO1xuICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHZvbHVtZTtcbiAgICBzcmMuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgIHNyYy5zdGFydCgpO1xuICB9XG5cbiAgLyoqXG4gICAqIFVwZGF0ZXMgY29udGludW91cyByaXNpbmctcGl0Y2ggd2FybmluZyB0b25lIGZvciBkYW5nZXJvdXNseSBoaWdoIHByZXNzdXJlLFxuICAgKiBhbmQgYSBsb3cgaHlwb3hpYSB3YXJuaW5nIHB1bHNlIGZvciBkYW5nZXJvdXNseSBsb3cgcHJlc3N1cmUuXG4gICAqL1xuICBwdWJsaWMgdXBkYXRlUHJlc3N1cmVBbGFybShkdDogbnVtYmVyLCBwcmVzc3VyZUtwYTogbnVtYmVyLCBhY3RpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4IHx8ICF0aGlzLmFsYXJtT3NjIHx8ICF0aGlzLmFsYXJtR2FpbikgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHRoaXMuY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgaWYgKCFhY3RpdmUgfHwgdGhpcy5tdXRlZCkge1xuICAgICAgdGhpcy5hbGFybUdhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUoMCwgbm93LCAwLjA1KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAocHJlc3N1cmVLcGEgPiAxMjgpIHtcbiAgICAgIC8vIFJpc2luZy1waXRjaCB3YXJuaW5nIHRvbmUgYXMgZ2FzIHByZXNzdXJlIGdldHMgZGFuZ2Vyb3VzbHkgaGlnaCFcbiAgICAgIGNvbnN0IHNldmVyaXR5ID0gTWF0aC5taW4oMSwgKHByZXNzdXJlS3BhIC0gMTI4KSAvIDMwKTtcbiAgICAgIGNvbnN0IGJhc2VGcmVxID0gNDQwICsgc2V2ZXJpdHkgKiA3ODA7IC8vIENsaW1icyBzbW9vdGhseSBmcm9tIDQ0MCBIeiB1cCB0byAxMjIwIEh6XG4gICAgICBjb25zdCBwdWxzZVJhdGUgPSA0LjUgKyBzZXZlcml0eSAqIDcuNTtcbiAgICAgIHRoaXMuYWxhcm1QaGFzZSArPSBkdCAqIHB1bHNlUmF0ZSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjU1ICsgMC40NSAqIE1hdGguc2luKHRoaXMuYWxhcm1QaGFzZSk7XG4gICAgICBjb25zdCB0YXJnZXRHYWluID0gKDAuMDQ1ICsgc2V2ZXJpdHkgKiAwLjA5KSAqIHB1bHNlO1xuXG4gICAgICB0aGlzLmFsYXJtT3NjLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgICAgdGhpcy5hbGFybU9zYy5mcmVxdWVuY3kuc2V0VGFyZ2V0QXRUaW1lKGJhc2VGcmVxLCBub3csIDAuMDQpO1xuICAgICAgdGhpcy5hbGFybUdhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUodGFyZ2V0R2Fpbiwgbm93LCAwLjAzKTtcbiAgICB9IGVsc2UgaWYgKHByZXNzdXJlS3BhIDwgNzApIHtcbiAgICAgIC8vIExvdy1wcmVzc3VyZSBoeXBveGlhIGtsYXhvblxuICAgICAgY29uc3Qgc2V2ZXJpdHkgPSBNYXRoLm1pbigxLCAoNzAgLSBwcmVzc3VyZUtwYSkgLyAyNSk7XG4gICAgICB0aGlzLmFsYXJtUGhhc2UgKz0gZHQgKiAoMi42ICsgc2V2ZXJpdHkgKiAzLjApICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBnYXRlID0gTWF0aC5zaW4odGhpcy5hbGFybVBoYXNlKSA+IDAgPyAxIDogMC4xMjtcbiAgICAgIGNvbnN0IGZyZXEgPSAyNDAgLSBzZXZlcml0eSAqIDU1O1xuICAgICAgdGhpcy5hbGFybU9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIHRoaXMuYWxhcm1Pc2MuZnJlcXVlbmN5LnNldFRhcmdldEF0VGltZShmcmVxLCBub3csIDAuMDUpO1xuICAgICAgdGhpcy5hbGFybUdhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUoKDAuMDYgKyBzZXZlcml0eSAqIDAuMDgpICogZ2F0ZSwgbm93LCAwLjA0KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hbGFybUdhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUoMCwgbm93LCAwLjA2KTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBHYXNTaW11bGF0aW9uIH0gZnJvbSAnLi4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBBdWRpb01hbmFnZXIgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBDcmFja0VudGl0eSB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIFNwb3JlUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdGFyZ2V0Q3JhY2tJZDogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBEdXN0U3RyZWFrIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIGxlbjogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgTWlzdFBhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFNlYWxlZFBhdGNoVmlzdWFsIHtcbiAgYW5nbGU6IG51bWJlcjtcbiAgcmFkaXVzRnJhYzogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgSGFiaXRhdFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzaW0hOiBHYXNTaW11bGF0aW9uO1xuICBwcml2YXRlIGF1ZGlvITogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIG9uU2NlbmVSZWFkeT86ICgpID0+IHZvaWQ7XG5cbiAgLy8gTGF5b3V0IGdlb21ldHJ5IChyZWNvbXB1dGVkIG9uIHJlc2l6ZSlcbiAgcHJpdmF0ZSBjeCA9IDY0MDtcbiAgcHJpdmF0ZSBmbG9vclkgPSA1MjA7XG4gIHByaXZhdGUgZG9tZVIgPSAyNTA7XG4gIHByaXZhdGUgc2NhbGVVbml0ID0gMTtcblxuICAvLyBCYWNrZ3JvdW5kICYgZW52aXJvbm1lbnRcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHNreU92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhCYWNrR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZG9tZUJhY2tHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkb21lRnJvbnRHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEZyb250R3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgLy8gU3ByaXRlc1xuICBwcml2YXRlIGF1eExlZnQhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYXV4UmlnaHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY29uc29sZVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBvZmZpY2VyU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgcHJpdmF0ZSBnYXNUYW5rU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGhlYXRlclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwbGFudFNwcml0ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG5cbiAgLy8gRHJhZ2dhYmxlIHNlYWxhbnQgcGF0Y2ggcmFjayAmIGFjdGl2ZSBkcmFnXG4gIHByaXZhdGUgcmFja1BhdGNoITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHJhY2tMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGRyYWdQYXRjaCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBpc0RyYWdnaW5nUGF0Y2ggPSBmYWxzZTtcbiAgcHJpdmF0ZSByYWNrWCA9IDA7XG4gIHByaXZhdGUgcmFja1kgPSAwO1xuXG4gIC8vIFNtb290aCB2aXN1YWwgc3RhdGVzXG4gIHByaXZhdGUgdmlzdWFsQXV4RXh0ZW5kID0gMC4zMztcbiAgcHJpdmF0ZSBhbGFybUZsYXNoVGltZSA9IDA7XG4gIHByaXZhdGUgc3RhclNlZWQ6IEFycmF5PHsgbng6IG51bWJlcjsgbnk6IG51bWJlcjsgcjogbnVtYmVyOyBwaGFzZTogbnVtYmVyIH0+ID0gW107XG4gIHByaXZhdGUgZHVzdFN0cmVha3M6IER1c3RTdHJlYWtbXSA9IFtdO1xuICBwcml2YXRlIHNwb3JlczogU3BvcmVQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgbWlzdHM6IE1pc3RQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgc2VhbGVkUGF0Y2hlczogU2VhbGVkUGF0Y2hWaXN1YWxbXSA9IFtdO1xuICBwcml2YXRlIHNwb3JlU3Bhd25BY2MgPSAwO1xuICBwcml2YXRlIG1pc3RTcGF3bkFjYyA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ0hhYml0YXRTY2VuZScpO1xuICB9XG5cbiAgcHVibGljIGJpbmRTeXN0ZW1zKHNpbTogR2FzU2ltdWxhdGlvbiwgYXVkaW86IEF1ZGlvTWFuYWdlciwgb25SZWFkeT86ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5vblNjZW5lUmVhZHkgPSBvblJlYWR5O1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdtYXJzX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9tYXJzX2V4dGVyaW9yLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnb2ZmaWNlcl9zdGF0aWMnLCAnYXNzZXRzL3Nwcml0ZXMvb2ZmaWNlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ29mZmljZXJfaWRsZScsICdhc3NldHMvc3ByaXRlcy9vZmZpY2VyX2lkbGVfOHg0LnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiaW9fcGxhbnQnLCAnYXNzZXRzL3Nwcml0ZXMvYmlvX3BsYW50LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc2VhbGFudF9wYXRjaCcsICdhc3NldHMvc3ByaXRlcy9zZWFsYW50X3BhdGNoLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYXV4X2NoYW1iZXInLCAnYXNzZXRzL3Nwcml0ZXMvYXV4X2NoYW1iZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjb250cm9sX2NvbnNvbGUnLCAnYXNzZXRzL3Nwcml0ZXMvY29udHJvbF9jb25zb2xlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc29sYXJfaGVhdGVyJywgJ2Fzc2V0cy9zcHJpdGVzL3NvbGFyX2hlYXRlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2dhc190YW5rJywgJ2Fzc2V0cy9zcHJpdGVzL2dhc190YW5rLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmlzRHJhZ2dpbmdQYXRjaCA9IGZhbHNlO1xuICAgIHRoaXMuc3BvcmVzID0gW107XG4gICAgdGhpcy5taXN0cyA9IFtdO1xuICAgIHRoaXMuc2VhbGVkUGF0Y2hlcyA9IFtdO1xuICAgIHRoaXMucGxhbnRTcHJpdGVzID0gW107XG5cbiAgICAvLyBEZXRlcm1pbmlzdGljIHN0YXJzIGZvciBNYXJ0aWFuIG5pZ2h0IHNreVxuICAgIHRoaXMuc3RhclNlZWQgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQyOyBpKyspIHtcbiAgICAgIHRoaXMuc3RhclNlZWQucHVzaCh7XG4gICAgICAgIG54OiAoKGkgKiA3MyArIDE5KSAlIDEwMCkgLyAxMDAsXG4gICAgICAgIG55OiAoKGkgKiAzNyArIDcpICUgNTIpIC8gMTAwLFxuICAgICAgICByOiAxICsgKGkgJSAzKSAqIDAuNjUsXG4gICAgICAgIHBoYXNlOiBpICogMC43LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gRHVzdCBzdG9ybSBzdHJlYWtzXG4gICAgdGhpcy5kdXN0U3RyZWFrcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzY7IGkrKykge1xuICAgICAgdGhpcy5kdXN0U3RyZWFrcy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSAqIDE0MDAsXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCkgKiA3MjAsXG4gICAgICAgIGxlbjogNDUgKyBNYXRoLnJhbmRvbSgpICogOTAsXG4gICAgICAgIHNwZWVkOiA0ODAgKyBNYXRoLnJhbmRvbSgpICogNDIwLFxuICAgICAgICBhbHBoYTogMC4yNSArIE1hdGgucmFuZG9tKCkgKiAwLjQsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyAxLiBFeHRlcmlvciBNYXJzIGJhY2tncm91bmRcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnbWFyc19iZycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5za3lPdmVybGF5ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxKTtcbiAgICB0aGlzLmZ4QmFja0dyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcblxuICAgIC8vIDIuIEF1eGlsaWFyeSBleHBhbmRhYmxlIGNoYW1iZXJzIChiZWhpbmQgZG9tZSByaW0pXG4gICAgdGhpcy5hdXhMZWZ0ID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2F1eF9jaGFtYmVyJykuc2V0T3JpZ2luKDAuODIsIDAuNSkuc2V0RGVwdGgoMyk7XG4gICAgdGhpcy5hdXhSaWdodCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdhdXhfY2hhbWJlcicpLnNldE9yaWdpbigwLjE4LCAwLjUpLnNldEZsaXBYKHRydWUpLnNldERlcHRoKDMpO1xuXG4gICAgLy8gMy4gRG9tZSBpbnRlcmlvciBiYWNrcGxhdGUgJiBmbG9vciBkZWNrXG4gICAgdGhpcy5kb21lQmFja0dyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0KTtcblxuICAgIC8vIDQuIEludGVyaW9yIGVxdWlwbWVudCAmIGdyZWVuaG91c2UgcGxhbnRzXG4gICAgdGhpcy5nYXNUYW5rU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2dhc190YW5rJykuc2V0T3JpZ2luKDAuNSwgMSkuc2V0RGVwdGgoNik7XG4gICAgdGhpcy5oZWF0ZXJTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc29sYXJfaGVhdGVyJykuc2V0T3JpZ2luKDAuNSwgMSkuc2V0RGVwdGgoNik7XG4gICAgdGhpcy5jb25zb2xlU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2NvbnRyb2xfY29uc29sZScpLnNldE9yaWdpbigwLjUsIDEpLnNldERlcHRoKDcpO1xuXG4gICAgLy8gMyBleHBlcmltZW50YWwgZ3JlZW5ob3VzZSBwbGFudHNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgY29uc3QgcCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdiaW9fcGxhbnQnKS5zZXRPcmlnaW4oMC41LCAxKS5zZXREZXB0aCg3KTtcbiAgICAgIHRoaXMucGxhbnRTcHJpdGVzLnB1c2gocCk7XG4gICAgfVxuXG4gICAgLy8gNS4gTWFycyBDb2xvbnkgTGlmZS1TdXBwb3J0IE9mZmljZXIgKGFuaW1hdGVkIGlkbGUgc3ByaXRlc2hlZXQpXG4gICAgaWYgKCF0aGlzLmFuaW1zLmV4aXN0cygnb2ZmaWNlcl9pZGxlX2xvb3AnKSkge1xuICAgICAgdGhpcy5hbmltcy5jcmVhdGUoe1xuICAgICAgICBrZXk6ICdvZmZpY2VyX2lkbGVfbG9vcCcsXG4gICAgICAgIGZyYW1lczogdGhpcy5hbmltcy5nZW5lcmF0ZUZyYW1lTnVtYmVycygnb2ZmaWNlcl9pZGxlJywgeyBzdGFydDogMCwgZW5kOiAyMiB9KSxcbiAgICAgICAgZnJhbWVSYXRlOiAxMCxcbiAgICAgICAgcmVwZWF0OiAtMSxcbiAgICAgIH0pO1xuICAgIH1cbiAgICB0aGlzLm9mZmljZXJTcHJpdGUgPSB0aGlzLmFkZC5zcHJpdGUoMCwgMCwgJ29mZmljZXJfaWRsZScsIDApLnNldE9yaWdpbigwLjUsIDEpLnNldERlcHRoKDgpO1xuICAgIHRoaXMub2ZmaWNlclNwcml0ZS5wbGF5KCdvZmZpY2VyX2lkbGVfbG9vcCcpO1xuXG4gICAgLy8gNi4gR2VvZGVzaWMgRG9tZSBHbGFzcywgU3RydXRzLCBDcmFja3MgJiBGcm9udCBGWFxuICAgIHRoaXMuZG9tZUZyb250R3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEwKTtcbiAgICB0aGlzLmZ4RnJvbnRHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTIpO1xuXG4gICAgLy8gNy4gRHJhZ2dhYmxlIFNlYWxhbnQgUGF0Y2ggaW4gQ29udHJvbCBCYXlcbiAgICB0aGlzLnJhY2tQYXRjaCA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ3NlYWxhbnRfcGF0Y2gnKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgxNClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICB0aGlzLnJhY2tMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU0VBTEFOVFxcbkRSQUcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmQ4OGEnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIHN0cm9rZTogJyMxNjIwMjYnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgICAuc2V0RGVwdGgoMTQpO1xuXG4gICAgdGhpcy5kcmFnUGF0Y2ggPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdzZWFsYW50X3BhdGNoJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMjApXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLmJpbmREcmFnSW5wdXQoKTtcblxuICAgIHRoaXMubGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICBjb25zdCBvblJlc2l6ZSA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgb25SZXNpemUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5vblNjZW5lUmVhZHk/LigpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRHJhZ0lucHV0KCk6IHZvaWQge1xuICAgIHRoaXMucmFja1BhdGNoLm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLnNpbSB8fCB0aGlzLnNpbS5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpbz8udW5sb2NrKCk7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCdjbGljaycsIDAuNDUpO1xuICAgICAgdGhpcy5pc0RyYWdnaW5nUGF0Y2ggPSB0cnVlO1xuICAgICAgdGhpcy5kcmFnUGF0Y2guc2V0VmlzaWJsZSh0cnVlKS5zZXRQb3NpdGlvbihwb2ludGVyLngsIHBvaW50ZXIueSkuc2V0U2NhbGUoMC4yOCAqIHRoaXMuc2NhbGVVbml0KTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5pc0RyYWdnaW5nUGF0Y2gpIHtcbiAgICAgICAgdGhpcy5kcmFnUGF0Y2guc2V0UG9zaXRpb24ocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgY29uc3QgZW5kRHJhZyA9IChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmlzRHJhZ2dpbmdQYXRjaCkgcmV0dXJuO1xuICAgICAgdGhpcy5pc0RyYWdnaW5nUGF0Y2ggPSBmYWxzZTtcbiAgICAgIHRoaXMuZHJhZ1BhdGNoLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy50cnlTZWFsQXQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgIH07XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCBlbmREcmFnKTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXBvdXRzaWRlJywgZW5kRHJhZyk7XG4gIH1cblxuICBwcml2YXRlIGdldENyYWNrV29ybGRQb3MoY3JhY2s6IENyYWNrRW50aXR5KTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCByID0gdGhpcy5kb21lUiAqIGNyYWNrLnJhZGl1c0ZyYWM7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IHRoaXMuY3ggKyBNYXRoLmNvcyhjcmFjay5hbmdsZSkgKiByLFxuICAgICAgeTogdGhpcy5mbG9vclkgKyBNYXRoLnNpbihjcmFjay5hbmdsZSkgKiByLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHRyeVNlYWxBdChweDogbnVtYmVyLCBweTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNpbSB8fCB0aGlzLnNpbS5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IGhpdFJhZGl1cyA9IE1hdGgubWF4KDU4LCA3MiAqIHRoaXMuc2NhbGVVbml0KTtcbiAgICBsZXQgYmVzdENyYWNrOiBDcmFja0VudGl0eSB8IG51bGwgPSBudWxsO1xuICAgIGxldCBiZXN0RGlzdCA9IGhpdFJhZGl1cztcblxuICAgIGZvciAoY29uc3QgY3JhY2sgb2YgdGhpcy5zaW0uc3RhdGUuY3JhY2tzKSB7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLmdldENyYWNrV29ybGRQb3MoY3JhY2spO1xuICAgICAgY29uc3QgZCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4ocHgsIHB5LCBwb3MueCwgcG9zLnkpO1xuICAgICAgaWYgKGQgPCBiZXN0RGlzdCkge1xuICAgICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICAgIGJlc3RDcmFjayA9IGNyYWNrO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChiZXN0Q3JhY2spIHtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMuZ2V0Q3JhY2tXb3JsZFBvcyhiZXN0Q3JhY2spO1xuICAgICAgdGhpcy5zZWFsZWRQYXRjaGVzLnB1c2goe1xuICAgICAgICBhbmdsZTogYmVzdENyYWNrLmFuZ2xlLFxuICAgICAgICByYWRpdXNGcmFjOiBiZXN0Q3JhY2sucmFkaXVzRnJhYyxcbiAgICAgICAgYWxwaGE6IDEsXG4gICAgICB9KTtcbiAgICAgIC8vIEJ1cnN0IG9mIGN5YW4tYW1iZXIgc2VhbCBzcGFya3NcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTQ7IGkrKykge1xuICAgICAgICBjb25zdCBhbmcgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIDE0O1xuICAgICAgICBjb25zdCBzcGQgPSA2NSArIE1hdGgucmFuZG9tKCkgKiA5MDtcbiAgICAgICAgdGhpcy5taXN0cy5wdXNoKHtcbiAgICAgICAgICB4OiBwb3MueCxcbiAgICAgICAgICB5OiBwb3MueSxcbiAgICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgICB2eTogTWF0aC5zaW4oYW5nKSAqIHNwZCxcbiAgICAgICAgICBsaWZlOiAwLjQ1LFxuICAgICAgICAgIG1heExpZmU6IDAuNDUsXG4gICAgICAgICAgY29sb3I6IGkgJSAyID09PSAwID8gMHgzNWM0YjUgOiAweGZmYzg1NyxcbiAgICAgICAgICByYWRpdXM6IDQgKiB0aGlzLnNjYWxlVW5pdCxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICB0aGlzLnNpbS5zZWFsQ3JhY2soYmVzdENyYWNrLmlkKTtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXlTZngoJ3BhdGNoJywgMC44KTtcbiAgICAgIGlmICh0eXBlb2YgbmF2aWdhdG9yICE9PSAndW5kZWZpbmVkJyAmJiBuYXZpZ2F0b3IudmlicmF0ZSkge1xuICAgICAgICBuYXZpZ2F0b3IudmlicmF0ZSgxOCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNwYXduSW5qZWN0QnVyc3QoKTogdm9pZCB7XG4gICAgY29uc3QgZ3ggPSB0aGlzLmdhc1RhbmtTcHJpdGUueDtcbiAgICBjb25zdCBneSA9IHRoaXMuZ2FzVGFua1Nwcml0ZS55IC0gNzAgKiB0aGlzLnNjYWxlVW5pdDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEyOyBpKyspIHtcbiAgICAgIHRoaXMubWlzdHMucHVzaCh7XG4gICAgICAgIHg6IGd4ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMzQgKiB0aGlzLnNjYWxlVW5pdCxcbiAgICAgICAgeTogZ3kgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyMCAqIHRoaXMuc2NhbGVVbml0LFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogODUsXG4gICAgICAgIHZ5OiAtNzAgLSBNYXRoLnJhbmRvbSgpICogOTAsXG4gICAgICAgIGxpZmU6IDAuNjUsXG4gICAgICAgIG1heExpZmU6IDAuNjUsXG4gICAgICAgIGNvbG9yOiAweDZlZjdkOCxcbiAgICAgICAgcmFkaXVzOiAoNCArIE1hdGgucmFuZG9tKCkgKiA0KSAqIHRoaXMuc2NhbGVVbml0LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNwYXduVmVudEJ1cnN0KCk6IHZvaWQge1xuICAgIGNvbnN0IHZ4ID0gdGhpcy5jeDtcbiAgICBjb25zdCB2eSA9IHRoaXMuZmxvb3JZIC0gdGhpcy5kb21lUiAqIDEuMDI7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNDsgaSsrKSB7XG4gICAgICB0aGlzLm1pc3RzLnB1c2goe1xuICAgICAgICB4OiB2eCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDIwICogdGhpcy5zY2FsZVVuaXQsXG4gICAgICAgIHk6IHZ5LFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTEwLFxuICAgICAgICB2eTogLTEzMCAtIE1hdGgucmFuZG9tKCkgKiAxMTAsXG4gICAgICAgIGxpZmU6IDAuNixcbiAgICAgICAgbWF4TGlmZTogMC42LFxuICAgICAgICBjb2xvcjogMHhmNGVmZTgsXG4gICAgICAgIHJhZGl1czogKDUgKyBNYXRoLnJhbmRvbSgpICogNSkgKiB0aGlzLnNjYWxlVW5pdCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gQ292ZXItc2NhbGUgYmFja2dyb3VuZFxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgaCAvIDEwMjQpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3ICogMC41LCBoICogMC41KS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIFJlc2VydmUgdG9wIGJhciAofjcycHgpIGFuZCBib3R0b20gY29udHJvbCBkZWNrICh+MTA4cHggb24gZGVza3RvcCwgfjgycHggY29tcGFjdClcbiAgICBjb25zdCBjb21wYWN0ID0gdyA8PSA5MDAgfHwgaCA8PSA0NjA7XG4gICAgY29uc3QgdG9wU2FmZSA9IGNvbXBhY3QgPyA1OCA6IDc4O1xuICAgIGNvbnN0IGJvdHRvbVNhZmUgPSBjb21wYWN0ID8gODYgOiAxMTI7XG4gICAgY29uc3QgcmlnaHRTYWZlID0gY29tcGFjdCA/IDk2IDogMTI0O1xuXG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTYwLCBoIC0gdG9wU2FmZSAtIGJvdHRvbVNhZmUpO1xuICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDI4MCwgdyAtIHJpZ2h0U2FmZSAtIDI0KTtcblxuICAgIC8vIENlbnRlciBkb21lIHNsaWdodGx5IGxlZnQgb2YgcmlnaHQtc2lkZSBwcmVzc3VyZSBtZXRlciBzbyBpdCBuZXZlciBjb2xsaWRlc1xuICAgIHRoaXMuY3ggPSBNYXRoLm1pbih3ICogMC40NywgKHcgLSByaWdodFNhZmUpICogMC41ICsgOCk7XG4gICAgdGhpcy5kb21lUiA9IE1hdGgubWluKGF2YWlsSCAqIDAuODAsIGF2YWlsVyAqIDAuMzYsIDMxMCk7XG4gICAgdGhpcy5mbG9vclkgPSB0b3BTYWZlICsgYXZhaWxIICogMC44NztcbiAgICB0aGlzLnNjYWxlVW5pdCA9IE1hdGgubWF4KDAuNTIsIHRoaXMuZG9tZVIgLyAyNjApO1xuXG4gICAgLy8gUG9zaXRpb24gaW50ZXJpb3IgcHJvcHMgcHJvcG9ydGlvbmFsbHkgYWxvbmcgZG9tZSBmbG9vclxuICAgIGNvbnN0IHMgPSB0aGlzLnNjYWxlVW5pdDtcblxuICAgIC8vIENvbnRyb2wgY29uc29sZSBvbiBsZWZ0IGJheVxuICAgIHRoaXMuY29uc29sZVNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLmN4IC0gdGhpcy5kb21lUiAqIDAuNDgsIHRoaXMuZmxvb3JZICsgMyAqIHMpLnNldFNjYWxlKDAuMzIgKiBzKTtcblxuICAgIC8vIE9mZmljZXIgc3RhbmRpbmcgYXQgY29uc29sZSAob2ZmaWNlcl9pZGxlIGZyYW1lIGlzIDUxMng1MTI7IGJhc2UgYm9keSBoZWlnaHQgfjMyNnB4IC0+IHNjYWxlIH4wLjM0KnMpXG4gICAgdGhpcy5vZmZpY2VyU3ByaXRlLnNldFBvc2l0aW9uKHRoaXMuY3ggLSB0aGlzLmRvbWVSICogMC42NiwgdGhpcy5mbG9vclkgKyA0ICogcykuc2V0U2NhbGUoMC4zNCAqIHMpO1xuXG4gICAgLy8gR2FzIHRhbmsgcmFjayBsZWZ0LWNlbnRlclxuICAgIHRoaXMuZ2FzVGFua1Nwcml0ZS5zZXRQb3NpdGlvbih0aGlzLmN4IC0gdGhpcy5kb21lUiAqIDAuMjEsIHRoaXMuZmxvb3JZICsgMiAqIHMpLnNldFNjYWxlKDAuMzggKiBzKTtcblxuICAgIC8vIEV4cGVyaW1lbnRhbCBncmVlbmhvdXNlIHBsYW50cyBpbiBjZW50ZXItcmlnaHQgYmlvLWJheVxuICAgIGNvbnN0IHBsYW50T2Zmc2V0cyA9IFswLjAyLCAwLjIxLCAwLjQwXTtcbiAgICB0aGlzLnBsYW50U3ByaXRlcy5mb3JFYWNoKChwLCBpZHgpID0+IHtcbiAgICAgIHAuc2V0UG9zaXRpb24odGhpcy5jeCArIHRoaXMuZG9tZVIgKiBwbGFudE9mZnNldHNbaWR4XSwgdGhpcy5mbG9vclkgKyAyICogcykuc2V0U2NhbGUoMC4zNCAqIHMpO1xuICAgIH0pO1xuXG4gICAgLy8gU29sYXIgaGVhdGVyIG9uIGZhciByaWdodCBvZiBpbnRlcmlvclxuICAgIHRoaXMuaGVhdGVyU3ByaXRlLnNldFBvc2l0aW9uKHRoaXMuY3ggKyB0aGlzLmRvbWVSICogMC42NCwgdGhpcy5mbG9vclkgKyAyICogcykuc2V0U2NhbGUoMC4zNyAqIHMpO1xuXG4gICAgLy8gU2VhbGFudCBwYXRjaCBkaXNwZW5zZXIgcmFjayBtb3VudGVkIGNsZWFybHkgYWJvdmUgY29udHJvbCBjb25zb2xlIChubyBvdmVybGFwIHdpdGggb2ZmaWNlcilcbiAgICB0aGlzLnJhY2tYID0gdGhpcy5jeCAtIHRoaXMuZG9tZVIgKiAwLjQ0O1xuICAgIHRoaXMucmFja1kgPSB0aGlzLmZsb29yWSAtIDE0NiAqIHM7XG4gICAgdGhpcy5yYWNrUGF0Y2guc2V0UG9zaXRpb24odGhpcy5yYWNrWCwgdGhpcy5yYWNrWSkuc2V0U2NhbGUoMC4yMyAqIHMpO1xuICAgIHRoaXMucmFja0xhYmVsXG4gICAgICAuc2V0UG9zaXRpb24odGhpcy5yYWNrWCwgdGhpcy5yYWNrWSArIDMyICogcylcbiAgICAgIC5zZXRGb250U2l6ZShgJHtNYXRoLm1heCgxMCwgTWF0aC5yb3VuZCgxMSAqIHMpKX1weGApO1xuXG4gICAgLy8gQXV4IGNoYW1iZXJzIGJhc2UgWVxuICAgIHRoaXMuYXV4TGVmdC5zZXRTY2FsZSgwLjQ2ICogcyk7XG4gICAgdGhpcy5hdXhSaWdodC5zZXRTY2FsZSgwLjQ2ICogcyk7XG4gICAgdGhpcy51cGRhdGVBdXhDaGFtYmVyUG9zaXRpb25zKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUF1eENoYW1iZXJQb3NpdGlvbnMoKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IHRoaXMuc2NhbGVVbml0O1xuICAgIGNvbnN0IHBvZFkgPSB0aGlzLmZsb29yWSAtIDQ2ICogcztcbiAgICAvLyB2aXN1YWxBdXhFeHRlbmQgaW4gWzAsIDFdIG1hcHMgdm9sdW1lSW5kZXggWzAuLjNdXG4gICAgY29uc3Qgc2xpZGUgPSAoMC4xNCArIHRoaXMudmlzdWFsQXV4RXh0ZW5kICogMC4zNikgKiB0aGlzLmRvbWVSO1xuICAgIHRoaXMuYXV4TGVmdC5zZXRQb3NpdGlvbih0aGlzLmN4IC0gdGhpcy5kb21lUiAqIDAuODQgLSBzbGlkZSAqIDAuNDUsIHBvZFkpO1xuICAgIHRoaXMuYXV4UmlnaHQuc2V0UG9zaXRpb24odGhpcy5jeCArIHRoaXMuZG9tZVIgKiAwLjg0ICsgc2xpZGUgKiAwLjQ1LCBwb2RZKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5zaW0pIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgY29uc3Qgc3QgPSB0aGlzLnNpbS5zdGF0ZTtcblxuICAgIC8vIFNtb290aCBhdXhpbGlhcnkgY2hhbWJlciBzbGlkZSBhbmltYXRpb25cbiAgICBjb25zdCB0YXJnZXRFeHRlbmQgPSBzdC52b2x1bWVJbmRleCAvIDM7XG4gICAgdGhpcy52aXN1YWxBdXhFeHRlbmQgKz0gKHRhcmdldEV4dGVuZCAtIHRoaXMudmlzdWFsQXV4RXh0ZW5kKSAqIE1hdGgubWluKDEsIGR0ICogOCk7XG4gICAgdGhpcy51cGRhdGVBdXhDaGFtYmVyUG9zaXRpb25zKCk7XG5cbiAgICB0aGlzLmFsYXJtRmxhc2hUaW1lICs9IGR0O1xuXG4gICAgLy8gU3Bhd24gY29udGludW91cyB2aXN1YWwgcGFydGljbGVzIGZvciBhY3RpdmUgc3RhdGVzXG4gICAgdGhpcy5taXN0U3Bhd25BY2MgKz0gZHQ7XG4gICAgaWYgKHRoaXMubWlzdFNwYXduQWNjID49IDAuMDkpIHtcbiAgICAgIHRoaXMubWlzdFNwYXduQWNjID0gMDtcbiAgICAgIGlmIChzdC5pbmplY3RpbmcgJiYgc3Quc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5zcGF3bkluamVjdEJ1cnN0KCk7XG4gICAgICB9XG4gICAgICBpZiAoc3QudmVudGluZyAmJiBzdC5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLnNwYXduVmVudEJ1cnN0KCk7XG4gICAgICB9XG4gICAgICBpZiAoc3QuaGVhdGVyT24gJiYgc3Quc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5taXN0cy5wdXNoKHtcbiAgICAgICAgICB4OiB0aGlzLmhlYXRlclNwcml0ZS54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNDQgKiB0aGlzLnNjYWxlVW5pdCxcbiAgICAgICAgICB5OiB0aGlzLmhlYXRlclNwcml0ZS55IC0gMzAgKiB0aGlzLnNjYWxlVW5pdCxcbiAgICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTgsXG4gICAgICAgICAgdnk6IC00MiAtIE1hdGgucmFuZG9tKCkgKiAzMCxcbiAgICAgICAgICBsaWZlOiAwLjksXG4gICAgICAgICAgbWF4TGlmZTogMC45LFxuICAgICAgICAgIGNvbG9yOiAweGZmYTgzNCxcbiAgICAgICAgICByYWRpdXM6ICgzLjUgKyBNYXRoLnJhbmRvbSgpICogMykgKiB0aGlzLnNjYWxlVW5pdCxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3Bhd24gcHJvdGVjdGl2ZSBzcG9yZXMgZnJvbSBncmVlbmhvdXNlIHBsYW50cyB0b3dhcmQgYWN0aXZlIG1pY3JvLWNyYWNrcyFcbiAgICBpZiAoc3QuY3JhY2tzLmxlbmd0aCA+IDAgJiYgc3Quc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuc3BvcmVTcGF3bkFjYyArPSBkdDtcbiAgICAgIGlmICh0aGlzLnNwb3JlU3Bhd25BY2MgPj0gMC4yMiAmJiB0aGlzLnNwb3Jlcy5sZW5ndGggPCAzNikge1xuICAgICAgICB0aGlzLnNwb3JlU3Bhd25BY2MgPSAwO1xuICAgICAgICBjb25zdCBwbGFudCA9IHRoaXMucGxhbnRTcHJpdGVzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIHRoaXMucGxhbnRTcHJpdGVzLmxlbmd0aCldO1xuICAgICAgICBjb25zdCBjcmFjayA9IHN0LmNyYWNrc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBzdC5jcmFja3MubGVuZ3RoKV07XG4gICAgICAgIHRoaXMuc3BvcmVzLnB1c2goe1xuICAgICAgICAgIHg6IHBsYW50LnggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyOCAqIHRoaXMuc2NhbGVVbml0LFxuICAgICAgICAgIHk6IHBsYW50LnkgLSA1NCAqIHRoaXMuc2NhbGVVbml0LFxuICAgICAgICAgIHRhcmdldENyYWNrSWQ6IGNyYWNrLmlkLFxuICAgICAgICAgIHNwZWVkOiAoNjUgKyBNYXRoLnJhbmRvbSgpICogNDUpICogdGhpcy5zY2FsZVVuaXQsXG4gICAgICAgICAgc2l6ZTogKDMgKyBNYXRoLnJhbmRvbSgpICogMi41KSAqIHRoaXMuc2NhbGVVbml0LFxuICAgICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBzcG9yZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcG9yZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5zcG9yZXNbaV07XG4gICAgICBjb25zdCB0YXJnZXQgPSBzdC5jcmFja3MuZmluZCgoYykgPT4gYy5pZCA9PT0gc3AudGFyZ2V0Q3JhY2tJZCk7XG4gICAgICBpZiAoIXRhcmdldCkge1xuICAgICAgICB0aGlzLnNwb3Jlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgY29uc3QgcG9zID0gdGhpcy5nZXRDcmFja1dvcmxkUG9zKHRhcmdldCk7XG4gICAgICBjb25zdCBkeCA9IHBvcy54IC0gc3AueDtcbiAgICAgIGNvbnN0IGR5ID0gcG9zLnkgLSBzcC55O1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgIGlmIChkaXN0IDwgMTIgKiB0aGlzLnNjYWxlVW5pdCkge1xuICAgICAgICB0aGlzLnNwb3Jlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzcC5waGFzZSArPSBkdCAqIDY7XG4gICAgICAgIHNwLnggKz0gKGR4IC8gZGlzdCkgKiBzcC5zcGVlZCAqIGR0ICsgTWF0aC5jb3Moc3AucGhhc2UpICogMTggKiBkdDtcbiAgICAgICAgc3AueSArPSAoZHkgLyBkaXN0KSAqIHNwLnNwZWVkICogZHQ7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIG1pc3RzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMubWlzdHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IG0gPSB0aGlzLm1pc3RzW2ldO1xuICAgICAgbS54ICs9IG0udnggKiBkdDtcbiAgICAgIG0ueSArPSBtLnZ5ICogZHQ7XG4gICAgICBtLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAobS5saWZlIDw9IDApIHRoaXMubWlzdHMuc3BsaWNlKGksIDEpO1xuICAgIH1cblxuICAgIC8vIEZhZGUgc2VhbGVkIHBhdGNoZXMgZ2VudGx5XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc2VhbGVkUGF0Y2hlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgdGhpcy5zZWFsZWRQYXRjaGVzW2ldLmFscGhhIC09IGR0ICogMC4yNTtcbiAgICAgIGlmICh0aGlzLnNlYWxlZFBhdGNoZXNbaV0uYWxwaGEgPD0gMCkgdGhpcy5zZWFsZWRQYXRjaGVzLnNwbGljZShpLCAxKTtcbiAgICB9XG5cbiAgICAvLyBQdWxzZSByYWNrIHNlYWxhbnQgcGF0Y2ggd2hlbiBjcmFja3MgZXhpc3RcbiAgICBpZiAoc3QuY3JhY2tzLmxlbmd0aCA+IDAgJiYgc3Quc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMSArIDAuMTQgKiBNYXRoLnNpbih0aGlzLmFsYXJtRmxhc2hUaW1lICogOSk7XG4gICAgICB0aGlzLnJhY2tQYXRjaC5zZXRTY2FsZSgwLjI1ICogdGhpcy5zY2FsZVVuaXQgKiBwdWxzZSk7XG4gICAgICB0aGlzLnJhY2tMYWJlbC5zZXRDb2xvcignI2ZmY2Y1YycpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnJhY2tQYXRjaC5zZXRTY2FsZSgwLjIzICogdGhpcy5zY2FsZVVuaXQpO1xuICAgICAgdGhpcy5yYWNrTGFiZWwuc2V0Q29sb3IoJyNjOWQ1ZGEnKTtcbiAgICB9XG5cbiAgICAvLyBUaW50IHNvbGFyIGhlYXRlciBzbGlnaHRseSBicmlnaHRlciB3aGVuIE9OXG4gICAgaWYgKHN0LmhlYXRlck9uKSB7XG4gICAgICB0aGlzLmhlYXRlclNwcml0ZS5zZXRUaW50KDB4ZmZkZmFhKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5oZWF0ZXJTcHJpdGUuY2xlYXJUaW50KCk7XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXJFbnZpcm9ubWVudChkdCk7XG4gICAgdGhpcy5yZW5kZXJEb21lQmFjaygpO1xuICAgIHRoaXMucmVuZGVyRG9tZUZyb250KCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckVudmlyb25tZW50KGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3Qgc3QgPSB0aGlzLnNpbS5zdGF0ZTtcblxuICAgIHRoaXMuc2t5T3ZlcmxheS5jbGVhcigpO1xuICAgIHRoaXMuZnhCYWNrR3JhcGhpY3MuY2xlYXIoKTtcblxuICAgIC8vIE5pZ2h0IGRhcmtlbmluZyArIHN0YXJyeSBza3lcbiAgICBpZiAoc3QubmlnaHRGYWN0b3IgPiAwLjAyKSB7XG4gICAgICB0aGlzLnNreU92ZXJsYXkuZmlsbFN0eWxlKDB4MGIxNjMzLCBzdC5uaWdodEZhY3RvciAqIDAuNjIpO1xuICAgICAgdGhpcy5za3lPdmVybGF5LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgICBpZiAoc3QubmlnaHRGYWN0b3IgPiAwLjMpIHtcbiAgICAgICAgZm9yIChjb25zdCBzdGFyIG9mIHRoaXMuc3RhclNlZWQpIHtcbiAgICAgICAgICBjb25zdCB0d2lua2xlID0gMC40NSArIDAuNTUgKiBNYXRoLnNpbih0aGlzLmFsYXJtRmxhc2hUaW1lICogMi40ICsgc3Rhci5waGFzZSk7XG4gICAgICAgICAgdGhpcy5za3lPdmVybGF5LmZpbGxTdHlsZSgweGU4ZjRmZiwgKHN0Lm5pZ2h0RmFjdG9yIC0gMC4yNSkgKiB0d2lua2xlICogMC45KTtcbiAgICAgICAgICB0aGlzLnNreU92ZXJsYXkuZmlsbENpcmNsZShzdGFyLm54ICogdywgc3Rhci5ueSAqIGgsIHN0YXIucik7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTb2xhciBzdXJnZSB3YXJtIGdsYXJlXG4gICAgaWYgKHN0LndlYXRoZXIgPT09ICdzdXJnZScpIHtcbiAgICAgIHRoaXMuc2t5T3ZlcmxheS5maWxsU3R5bGUoMHhmZmEwM2IsIDAuMjIpO1xuICAgICAgdGhpcy5za3lPdmVybGF5LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuICAgIH1cblxuICAgIC8vIER1c3Qgc3Rvcm0gb2NocmUgaGF6ZSArIGZhc3Qgd2luZCBzdHJlYWtzXG4gICAgaWYgKHN0LnN0b3JtSW50ZW5zaXR5ID4gMC4wNCkge1xuICAgICAgdGhpcy5za3lPdmVybGF5LmZpbGxTdHlsZSgweGI4NTIyNCwgc3Quc3Rvcm1JbnRlbnNpdHkgKiAwLjM4KTtcbiAgICAgIHRoaXMuc2t5T3ZlcmxheS5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgICAgdGhpcy5meEJhY2tHcmFwaGljcy5saW5lU3R5bGUoMiwgMHhmMmE2NmQsIHN0LnN0b3JtSW50ZW5zaXR5ICogMC41NSk7XG4gICAgICBmb3IgKGNvbnN0IGQgb2YgdGhpcy5kdXN0U3RyZWFrcykge1xuICAgICAgICBkLnggLT0gZC5zcGVlZCAqICgwLjYgKyBzdC5zdG9ybUludGVuc2l0eSAqIDAuNykgKiBkdDtcbiAgICAgICAgZC55ICs9IDQyICogZHQ7XG4gICAgICAgIGlmIChkLnggPCAtZC5sZW4pIHtcbiAgICAgICAgICBkLnggPSB3ICsgTWF0aC5yYW5kb20oKSAqIDE0MDtcbiAgICAgICAgICBkLnkgPSBNYXRoLnJhbmRvbSgpICogaDtcbiAgICAgICAgfVxuICAgICAgICBpZiAoZC55ID4gaCkgZC55ID0gMDtcbiAgICAgICAgdGhpcy5meEJhY2tHcmFwaGljcy5iZWdpblBhdGgoKTtcbiAgICAgICAgdGhpcy5meEJhY2tHcmFwaGljcy5tb3ZlVG8oZC54LCBkLnkpO1xuICAgICAgICB0aGlzLmZ4QmFja0dyYXBoaWNzLmxpbmVUbyhkLnggKyBkLmxlbiwgZC55IC0gOCk7XG4gICAgICAgIHRoaXMuZnhCYWNrR3JhcGhpY3Muc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRG9tZUJhY2soKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZG9tZUJhY2tHcmFwaGljcztcbiAgICBjb25zdCBzdCA9IHRoaXMuc2ltLnN0YXRlO1xuICAgIGNvbnN0IHMgPSB0aGlzLnNjYWxlVW5pdDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICAvLyBJbnRlcmlvciBzdWJ0bGUgYXRtb3NwaGVyaWMgYmFja2Ryb3AgaW5zaWRlIGdlb2Rlc2ljIGRvbWVcbiAgICBjb25zdCBpc0NvbGQgPSBzdC50ZW1wSyA8IDI3MDtcbiAgICBjb25zdCBpc0hvdCA9IHN0LnRlbXBLID4gMzE4IHx8IHN0LmhlYXRlck9uO1xuICAgIGxldCBmaWxsQ29sID0gMHgxYzMxM2E7XG4gICAgbGV0IGZpbGxBbHBoYSA9IDAuMzQ7XG4gICAgaWYgKGlzQ29sZCkge1xuICAgICAgZmlsbENvbCA9IDB4MWE0NDY4O1xuICAgICAgZmlsbEFscGhhID0gMC40NDtcbiAgICB9IGVsc2UgaWYgKGlzSG90KSB7XG4gICAgICBmaWxsQ29sID0gMHg0ZjJjMWI7XG4gICAgICBmaWxsQWxwaGEgPSAwLjM2O1xuICAgIH1cblxuICAgIGcuZmlsbFN0eWxlKGZpbGxDb2wsIGZpbGxBbHBoYSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLmFyYyh0aGlzLmN4LCB0aGlzLmZsb29yWSwgdGhpcy5kb21lUiwgTWF0aC5QSSwgTWF0aC5QSSAqIDIsIGZhbHNlKTtcbiAgICBnLmNsb3NlUGF0aCgpO1xuICAgIGcuZmlsbFBhdGgoKTtcblxuICAgIC8vIFJlZCBodWxsIGFsYXJtIHN0cm9iZSBnbG93IGluc2lkZSBkb21lIHdoZW4gaW4gZGFuZ2VyXG4gICAgaWYgKHN0LnByZXNzdXJlWm9uZSA9PT0gJ2hpZ2hfZGFuZ2VyJyB8fCBzdC5wcmVzc3VyZVpvbmUgPT09ICdsb3dfZGFuZ2VyJykge1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjE0ICsgMC4xOCAqICgwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLmFsYXJtRmxhc2hUaW1lICogMTEpKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmYyYTJhLCBwdWxzZSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5hcmModGhpcy5jeCwgdGhpcy5mbG9vclksIHRoaXMuZG9tZVIgKiAwLjk5LCBNYXRoLlBJLCBNYXRoLlBJICogMiwgZmFsc2UpO1xuICAgICAgZy5jbG9zZVBhdGgoKTtcbiAgICAgIGcuZmlsbFBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyBDcmlzcCB0ZXJyYWNvdHRhLWFuZC13aGl0ZSBoYWJpdGF0IGZvdW5kYXRpb24gZGVja1xuICAgIGNvbnN0IGRlY2tXID0gdGhpcy5kb21lUiAqIDIuMTY7XG4gICAgY29uc3QgZGVja0ggPSAzOCAqIHM7XG4gICAgY29uc3QgZGVja1ggPSB0aGlzLmN4IC0gZGVja1cgKiAwLjU7XG4gICAgY29uc3QgZGVja1kgPSB0aGlzLmZsb29yWTtcblxuICAgIC8vIFdoaXRlIGNvbXBvc2l0ZSB1cHBlciByaW1cbiAgICBnLmZpbGxTdHlsZSgweGY0ZWZlOCwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoZGVja1gsIGRlY2tZIC0gNiAqIHMsIGRlY2tXLCAxNCAqIHMsIDUgKiBzKTtcbiAgICAvLyBUZXJyYWNvdHRhIHN0cnVjdHVyYWwgZ2lyZGVyIGJhc2VcbiAgICBnLmZpbGxTdHlsZSgweGM4NWEzMiwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoZGVja1ggKyA4ICogcywgZGVja1kgKyA3ICogcywgZGVja1cgLSAxNiAqIHMsIGRlY2tIIC0gOCAqIHMsIDYgKiBzKTtcbiAgICAvLyBTbGF0ZS10ZWFsIG1lY2hhbmljYWwgdHJpbSBzdHJpcGVcbiAgICBnLmZpbGxTdHlsZSgweDI1Mzg0MiwgMSk7XG4gICAgZy5maWxsUmVjdChkZWNrWCArIDE4ICogcywgZGVja1kgKyAxNCAqIHMsIGRlY2tXIC0gMzYgKiBzLCA4ICogcyk7XG4gICAgLy8gQ3Jpc3AgZGFyayBvdXRsaW5lXG4gICAgZy5saW5lU3R5bGUoMi41LCAweDFjMjkzMCwgMSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChkZWNrWCwgZGVja1kgLSA2ICogcywgZGVja1csIGRlY2tIICsgNSAqIHMsIDYgKiBzKTtcblxuICAgIC8vIFNlYWxhbnQgZGlzcGVuc2VyIGJhY2tpbmcgcGxhdGVcbiAgICBnLmZpbGxTdHlsZSgweDFjMjkzMCwgMC44NSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QodGhpcy5yYWNrWCAtIDM2ICogcywgdGhpcy5yYWNrWSAtIDM2ICogcywgNzIgKiBzLCA3MiAqIHMsIDggKiBzKTtcbiAgICBnLmxpbmVTdHlsZSgyLCBzdC5jcmFja3MubGVuZ3RoID4gMCA/IDB4ZmZiODMzIDogMHhkOGNmYzQsIDEpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QodGhpcy5yYWNrWCAtIDM2ICogcywgdGhpcy5yYWNrWSAtIDM2ICogcywgNzIgKiBzLCA3MiAqIHMsIDggKiBzKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRG9tZUZyb250KCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmRvbWVGcm9udEdyYXBoaWNzO1xuICAgIGNvbnN0IGZ4ID0gdGhpcy5meEZyb250R3JhcGhpY3M7XG4gICAgY29uc3Qgc3QgPSB0aGlzLnNpbS5zdGF0ZTtcbiAgICBjb25zdCBzID0gdGhpcy5zY2FsZVVuaXQ7XG4gICAgZy5jbGVhcigpO1xuICAgIGZ4LmNsZWFyKCk7XG5cbiAgICAvLyAxLiBHZW9kZXNpYyBEb21lIEdsYXNzIEFyY3MgJiBUcmlhbmd1bGFyIFN0cnV0c1xuICAgIGNvbnN0IHIgPSB0aGlzLmRvbWVSO1xuICAgIC8vIFN1YnRsZSBjeWFuLXdoaXRlIGdsYXNzIHJpbSBzaGVlblxuICAgIGcubGluZVN0eWxlKDYgKiBzLCAweGRmZjdmZiwgMC4yOCk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLmFyYyh0aGlzLmN4LCB0aGlzLmZsb29yWSwgciAtIDMgKiBzLCBNYXRoLlBJLCBNYXRoLlBJICogMiwgZmFsc2UpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gR2VvZGVzaWMgaG9yaXpvbnRhbCBsYXRpdHVkZSByaW5ncyAoMiByaW5ncylcbiAgICBnLmxpbmVTdHlsZSgxLjggKiBzLCAweGY0ZWZlOCwgMC40Mik7XG4gICAgY29uc3QgbGF0SGVpZ2h0cyA9IFswLjM2LCAwLjY4XTtcbiAgICBmb3IgKGNvbnN0IGxoIG9mIGxhdEhlaWdodHMpIHtcbiAgICAgIGNvbnN0IHkgPSB0aGlzLmZsb29yWSAtIHIgKiBsaDtcbiAgICAgIGNvbnN0IGhhbGZTcGFuID0gTWF0aC5zcXJ0KE1hdGgubWF4KDAsIHIgKiByIC0gKHIgKiBsaCkgKiAociAqIGxoKSkpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKHRoaXMuY3ggLSBoYWxmU3BhbiwgeSk7XG4gICAgICBnLmxpbmVUbyh0aGlzLmN4ICsgaGFsZlNwYW4sIHkpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gR2VvZGVzaWMgcmFkaWFsL3JpYmJlZCBzdHJ1dHNcbiAgICBjb25zdCByaWJDb3VudCA9IDY7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPCByaWJDb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBmcmFjID0gaSAvIHJpYkNvdW50O1xuICAgICAgY29uc3QgYW5nID0gTWF0aC5QSSArIGZyYWMgKiBNYXRoLlBJO1xuICAgICAgY29uc3QgZXggPSB0aGlzLmN4ICsgTWF0aC5jb3MoYW5nKSAqIHI7XG4gICAgICBjb25zdCBleSA9IHRoaXMuZmxvb3JZICsgTWF0aC5zaW4oYW5nKSAqIHI7XG4gICAgICBjb25zdCBiYXNlWCA9IHRoaXMuY3ggKyAoZnJhYyAtIDAuNSkgKiByICogMS40NTtcbiAgICAgIGcubGluZVN0eWxlKDEuOCAqIHMsIDB4ZjRlZmU4LCAwLjM2KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhiYXNlWCwgdGhpcy5mbG9vclkpO1xuICAgICAgZy5saW5lVG8oZXgsIGV5KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIE1haW4gb3V0ZXIgc3RydWN0dXJhbCBkb21lIGFyY2ggKHdoaXRlICsgc2xhdGUtdGVhbCBib3JkZXIpXG4gICAgZy5saW5lU3R5bGUoNSAqIHMsIDB4MWMyOTMwLCAwLjk1KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcuYXJjKHRoaXMuY3gsIHRoaXMuZmxvb3JZLCByLCBNYXRoLlBJLCBNYXRoLlBJICogMiwgZmFsc2UpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgZy5saW5lU3R5bGUoMi42ICogcywgMHhmNGVmZTgsIDAuOTUpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5hcmModGhpcy5jeCwgdGhpcy5mbG9vclksIHIsIE1hdGguUEksIE1hdGguUEkgKiAyLCBmYWxzZSk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBUb3AgcHJlc3N1cmUgdmVudCB2YWx2ZSBjYXBcbiAgICBnLmZpbGxTdHlsZSgweGM4NWEzMiwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QodGhpcy5jeCAtIDE4ICogcywgdGhpcy5mbG9vclkgLSByIC0gOSAqIHMsIDM2ICogcywgMTQgKiBzLCA0ICogcyk7XG4gICAgZy5saW5lU3R5bGUoMiwgMHgxYzI5MzAsIDEpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QodGhpcy5jeCAtIDE4ICogcywgdGhpcy5mbG9vclkgLSByIC0gOSAqIHMsIDM2ICogcywgMTQgKiBzLCA0ICogcyk7XG5cbiAgICAvLyAyLiBGcm9zdCBjcnlzdGFscyBvbiBnbGFzcyByaW0gZHVyaW5nIGZyZWV6aW5nIHRlbXBlcmF0dXJlc1xuICAgIGlmIChzdC50ZW1wSyA8IDI3NCkge1xuICAgICAgY29uc3QgZnJvc3RBbHBoYSA9IE1hdGgubWluKDAuNjUsICgyNzQgLSBzdC50ZW1wSykgLyAzOCk7XG4gICAgICBnLmxpbmVTdHlsZSg4ICogcywgMHhhOGU2ZmYsIGZyb3N0QWxwaGEpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcuYXJjKHRoaXMuY3gsIHRoaXMuZmxvb3JZLCByIC0gNiAqIHMsIE1hdGguUEkgKiAxLjAzLCBNYXRoLlBJICogMS45NywgZmFsc2UpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gMy4gUHJvdGVjdGl2ZSBzcG9yZXMgZHJpZnRpbmcgZnJvbSBwbGFudHMgdG8gY3JhY2tzXG4gICAgZm9yIChjb25zdCBzcCBvZiB0aGlzLnNwb3Jlcykge1xuICAgICAgZnguZmlsbFN0eWxlKDB4NWVmMmE4LCAwLjg1KTtcbiAgICAgIGZ4LmZpbGxDaXJjbGUoc3AueCwgc3AueSwgc3Auc2l6ZSk7XG4gICAgICBmeC5maWxsU3R5bGUoMHhkOWZmZjAsIDAuOSk7XG4gICAgICBmeC5maWxsQ2lyY2xlKHNwLngsIHNwLnksIHNwLnNpemUgKiAwLjQ1KTtcbiAgICB9XG5cbiAgICAvLyA0LiBNaXN0IC8gaGVhdCAvIHNlYWwgYnVyc3QgcGFydGljbGVzXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubWlzdHMpIHtcbiAgICAgIGNvbnN0IGEgPSBNYXRoLm1heCgwLCBtLmxpZmUgLyBtLm1heExpZmUpO1xuICAgICAgZnguZmlsbFN0eWxlKG0uY29sb3IsIGEgKiAwLjc4KTtcbiAgICAgIGZ4LmZpbGxDaXJjbGUobS54LCBtLnksIG0ucmFkaXVzICogKDAuNiArIDAuNSAqICgxIC0gYSkpKTtcbiAgICB9XG5cbiAgICAvLyA1LiBBY3RpdmUgTWljcm8tQ3JhY2tzIG9uIHRoZSBnZW9kZXNpYyBkb21lXG4gICAgZm9yIChjb25zdCBjcmFjayBvZiBzdC5jcmFja3MpIHtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMuZ2V0Q3JhY2tXb3JsZFBvcyhjcmFjayk7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNzUgKyAwLjI1ICogTWF0aC5zaW4odGhpcy5hbGFybUZsYXNoVGltZSAqIDEwICsgY3JhY2suaWQpO1xuXG4gICAgICAvLyBTcG9yZSBwcm90ZWN0aXZlIHJpbmcgYXJvdW5kIGNyYWNrXG4gICAgICBpZiAoY3JhY2suc3BvcmVDb3ZlciA+IDAuMDgpIHtcbiAgICAgICAgZngubGluZVN0eWxlKDMgKiBzLCAweDVlZjJhOCwgY3JhY2suc3BvcmVDb3ZlciAqIDAuNzUpO1xuICAgICAgICBmeC5zdHJva2VDaXJjbGUocG9zLngsIHBvcy55LCAyNiAqIHMpO1xuICAgICAgfVxuXG4gICAgICAvLyBUYXJnZXQgaGlnaGxpZ2h0IHJpbmcgd2hlbiBkcmFnZ2luZyBzZWFsYW50IHBhdGNoXG4gICAgICBpZiAodGhpcy5pc0RyYWdnaW5nUGF0Y2gpIHtcbiAgICAgICAgZngubGluZVN0eWxlKDMgKiBzLCAweGZmZDE2NiwgMC45ICogcHVsc2UpO1xuICAgICAgICBmeC5zdHJva2VDaXJjbGUocG9zLngsIHBvcy55LCAzOCAqIHMpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZngubGluZVN0eWxlKDIgKiBzLCAweGZmNWEzNiwgMC43NSAqIHB1bHNlKTtcbiAgICAgICAgZnguc3Ryb2tlQ2lyY2xlKHBvcy54LCBwb3MueSwgMjIgKiBzICsgNiAqIHMgKiBwdWxzZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIEphZ2dlZCBjcmFjayBmcmFjdHVyZSBsaW5lc1xuICAgICAgZngubGluZVN0eWxlKDIuNSAqIHMsIDB4ZThmYmZmLCAwLjk1KTtcbiAgICAgIGNvbnN0IGJyYW5jaGVzID0gW1xuICAgICAgICBbLTE4LCAtMTAsIC01LCAyXSxcbiAgICAgICAgWy01LCAyLCAxNiwgLTEyXSxcbiAgICAgICAgWy01LCAyLCAxNCwgMTRdLFxuICAgICAgICBbLTUsIDIsIC0xNCwgMTZdLFxuICAgICAgXTtcbiAgICAgIGZvciAoY29uc3QgW3gxLCB5MSwgeDIsIHkyXSBvZiBicmFuY2hlcykge1xuICAgICAgICBmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgZngubW92ZVRvKHBvcy54ICsgeDEgKiBzLCBwb3MueSArIHkxICogcyk7XG4gICAgICAgIGZ4LmxpbmVUbyhwb3MueCArIHgyICogcywgcG9zLnkgKyB5MiAqIHMpO1xuICAgICAgICBmeC5zdHJva2VQYXRoKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEVzY2FwaW5nIGdhcyBzdHJlYW0gb3V0d2FyZCBmcm9tIGRvbWVcbiAgICAgIGNvbnN0IG91dFggPSBNYXRoLmNvcyhjcmFjay5hbmdsZSk7XG4gICAgICBjb25zdCBvdXRZID0gTWF0aC5zaW4oY3JhY2suYW5nbGUpO1xuICAgICAgZngubGluZVN0eWxlKDMgKiBzLCAweGJlZjVmZiwgMC41NSAqIHB1bHNlKTtcbiAgICAgIGZvciAobGV0IGsgPSAwOyBrIDwgMzsgaysrKSB7XG4gICAgICAgIGNvbnN0IGxlbiA9ICgxOCArICgodGhpcy5hbGFybUZsYXNoVGltZSAqIDkwICsgayAqIDE0KSAlIDM0KSkgKiBzO1xuICAgICAgICBjb25zdCBzcHJlYWQgPSAoayAtIDEpICogNyAqIHM7XG4gICAgICAgIGZ4LmJlZ2luUGF0aCgpO1xuICAgICAgICBmeC5tb3ZlVG8ocG9zLngsIHBvcy55KTtcbiAgICAgICAgZngubGluZVRvKHBvcy54ICsgb3V0WCAqIGxlbiAtIG91dFkgKiBzcHJlYWQsIHBvcy55ICsgb3V0WSAqIGxlbiArIG91dFggKiBzcHJlYWQpO1xuICAgICAgICBmeC5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNi4gUmVjZW50bHkgc2VhbGVkIHBhdGNoZXMgZmFkaW5nIGNsZWFubHlcbiAgICBmb3IgKGNvbnN0IHNwIG9mIHRoaXMuc2VhbGVkUGF0Y2hlcykge1xuICAgICAgY29uc3QgclBvcyA9IHRoaXMuZG9tZVIgKiBzcC5yYWRpdXNGcmFjO1xuICAgICAgY29uc3Qgc3ggPSB0aGlzLmN4ICsgTWF0aC5jb3Moc3AuYW5nbGUpICogclBvcztcbiAgICAgIGNvbnN0IHN5ID0gdGhpcy5mbG9vclkgKyBNYXRoLnNpbihzcC5hbmdsZSkgKiByUG9zO1xuICAgICAgZnguZmlsbFN0eWxlKDB4ZjVhNjIzLCBzcC5hbHBoYSAqIDAuNyk7XG4gICAgICBmeC5maWxsQ2lyY2xlKHN4LCBzeSwgMTYgKiBzKTtcbiAgICAgIGZ4LmxpbmVTdHlsZSgyLCAweDM1YzRiNSwgc3AuYWxwaGEpO1xuICAgICAgZnguc3Ryb2tlQ2lyY2xlKHN4LCBzeSwgMTggKiBzKTtcbiAgICB9XG5cbiAgICAvLyA3LiBEcmFnIHRyYWplY3RvcnkgbGluZSBmcm9tIHJhY2sgdG8gcG9pbnRlclxuICAgIGlmICh0aGlzLmlzRHJhZ2dpbmdQYXRjaCkge1xuICAgICAgZngubGluZVN0eWxlKDIuNSwgMHhmZmQxNjYsIDAuNyk7XG4gICAgICBmeC5iZWdpblBhdGgoKTtcbiAgICAgIGZ4Lm1vdmVUbyh0aGlzLnJhY2tYLCB0aGlzLnJhY2tZKTtcbiAgICAgIGZ4LmxpbmVUbyh0aGlzLmRyYWdQYXRjaC54LCB0aGlzLmRyYWdQYXRjaC55KTtcbiAgICAgIGZ4LnN0cm9rZVBhdGgoKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBHYXNTaW11bGF0aW9uLCBWT0xVTUVfU1RFUFMgfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBIYWJpdGF0U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9IYWJpdGF0U2NlbmUnO1xuXG5leHBvcnQgY2xhc3MgVUlDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBzaW06IEdhc1NpbXVsYXRpb247XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBnZXRTY2VuZTogKCkgPT4gSGFiaXRhdFNjZW5lIHwgbnVsbDtcbiAgcHJpdmF0ZSBvblN0YXJ0R2FtZTogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvblJlc3RhcnRHYW1lOiAoKSA9PiB2b2lkO1xuXG4gIC8vIENhY2hlZCBET00gcmVmZXJlbmNlc1xuICBwcml2YXRlIGh1ZFJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJvb3QnKSE7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgZW5kT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtb3ZlcmxheScpITtcblxuICBwcml2YXRlIGh1ZFNvbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc29sJykhO1xuICBwcml2YXRlIGh1ZFdlYXRoZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXdlYXRoZXInKSE7XG4gIHByaXZhdGUgaHVkU29sRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc29sLWZpbGwnKSE7XG4gIHByaXZhdGUgZXFOID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VxLW4nKSE7XG4gIHByaXZhdGUgZXFUID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VxLXQnKSE7XG4gIHByaXZhdGUgZXFWID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VxLXYnKSE7XG4gIHByaXZhdGUgZXFQID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VxLXAnKSE7XG4gIHByaXZhdGUgaHVkSHVsbFBjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtaHVsbC1wY3QnKSE7XG4gIHByaXZhdGUgaHVkSHVsbEZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWh1bGwtZmlsbCcpITtcbiAgcHJpdmF0ZSBodWRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG4gIHByaXZhdGUgaHVkRXh0VGVtcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZXh0LXRlbXAnKSE7XG4gIHByaXZhdGUgaHVkQWxlcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWFsZXJ0JykhO1xuXG4gIHByaXZhdGUgcHJlc3N1cmVNZXRlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwcmVzc3VyZS1tZXRlcicpITtcbiAgcHJpdmF0ZSBwbVZhbHVlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BtLXZhbHVlJykhO1xuICBwcml2YXRlIHBtRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwbS1maWxsJykhO1xuICBwcml2YXRlIHBtU3RhdHVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BtLXN0YXR1cycpITtcblxuICBwcml2YXRlIGN0cmxOVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2N0cmwtbi12YWwnKSE7XG4gIHByaXZhdGUgY3RybFRWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY3RybC10LXZhbCcpITtcbiAgcHJpdmF0ZSBjdHJsVlZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjdHJsLXYtdmFsJykhO1xuICBwcml2YXRlIGN0cmxDcmFja3NWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY3RybC1jcmFja3MtdmFsJykhO1xuICBwcml2YXRlIHBhdGNoU3RhdHVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhdGNoLXN0YXR1cycpITtcblxuICBwcml2YXRlIGJ0bkluamVjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4taW5qZWN0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVmVudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdmVudCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkhlYXRlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4taGVhdGVyJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuSGVhdGVyTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWhlYXRlci1sYWJlbCcpITtcbiAgcHJpdmF0ZSBidG5Wb2xEb3duID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi12b2wtZG93bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blZvbFVwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi12b2wtdXAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmVzdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZW5kS2lja2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1raWNrZXInKSE7XG4gIHByaXZhdGUgZW5kVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXRpdGxlJykhO1xuICBwcml2YXRlIGVuZERlc2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLWRlc2MnKSE7XG4gIHByaXZhdGUgZW5kU29sID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1zb2wnKSE7XG4gIHByaXZhdGUgZW5kU2VhbGVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1zZWFsZWQnKSE7XG4gIHByaXZhdGUgZW5kU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXNjb3JlJykhO1xuXG4gIHByaXZhdGUgcHJldkdhbWVwYWRCdXR0b25zOiBib29sZWFuW10gPSBbXTtcblxuICBjb25zdHJ1Y3RvcihcbiAgICBzaW06IEdhc1NpbXVsYXRpb24sXG4gICAgYXVkaW86IEF1ZGlvTWFuYWdlcixcbiAgICBnZXRTY2VuZTogKCkgPT4gSGFiaXRhdFNjZW5lIHwgbnVsbCxcbiAgICBvblN0YXJ0R2FtZTogKCkgPT4gdm9pZCxcbiAgICBvblJlc3RhcnRHYW1lOiAoKSA9PiB2b2lkLFxuICApIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5nZXRTY2VuZSA9IGdldFNjZW5lO1xuICAgIHRoaXMub25TdGFydEdhbWUgPSBvblN0YXJ0R2FtZTtcbiAgICB0aGlzLm9uUmVzdGFydEdhbWUgPSBvblJlc3RhcnRHYW1lO1xuXG4gICAgdGhpcy5iaW5kQ29udHJvbHMoKTtcbiAgICB0aGlzLnVwZGF0ZVBvaW50ZXJDb3B5KCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBvaW50ZXJDb3B5KCk6IHZvaWQge1xuICAgIGNvbnN0IGNvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICBpZiAoY29hcnNlKSB7XG4gICAgICAvLyBIaWRlIGRlc2t0b3Aga2V5YmluZCBoaW50cyBvbiB0b3VjaCBkZXZpY2VzXG4gICAgICBjb25zdCBzdWJzID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJy5idG4tc3ViJyk7XG4gICAgICBzdWJzLmZvckVhY2goKGVsKSA9PiB7XG4gICAgICAgIGVsLnRleHRDb250ZW50ID0gZWwudGV4dENvbnRlbnQ/LnJlcGxhY2UoL1xccypcXFtbXlxcXV0rXFxdL2csICcnKSA/PyAnJztcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZENvbnRyb2xzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycsIDAuNik7XG4gICAgICB0aGlzLm9uU3RhcnRHYW1lKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlc3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycsIDAuNik7XG4gICAgICB0aGlzLm9uUmVzdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnTVVURScgOiAnU0ZYJztcbiAgICB9KTtcblxuICAgIC8vIEluamVjdCBHYXMgKHRhcCArIHByZXNzLWFuZC1ob2xkKVxuICAgIGNvbnN0IHN0YXJ0SW5qZWN0ID0gKGU6IEV2ZW50KSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5zaW0uaW5qZWN0UHVsc2UoMTM1KTtcbiAgICAgIHRoaXMuc2ltLnN0YXRlLmluamVjdGluZyA9IHRydWU7XG4gICAgICB0aGlzLmJ0bkluamVjdC5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnaW5qZWN0JywgMC42NSk7XG4gICAgICB0aGlzLmdldFNjZW5lKCk/LnNwYXduSW5qZWN0QnVyc3QoKTtcbiAgICB9O1xuICAgIGNvbnN0IHN0b3BJbmplY3QgPSAoKSA9PiB7XG4gICAgICB0aGlzLnNpbS5zdGF0ZS5pbmplY3RpbmcgPSBmYWxzZTtcbiAgICAgIHRoaXMuYnRuSW5qZWN0LmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZScpO1xuICAgIH07XG4gICAgdGhpcy5idG5JbmplY3QuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBzdGFydEluamVjdCk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIHN0b3BJbmplY3QpO1xuICAgIHRoaXMuYnRuSW5qZWN0LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCBzdG9wSW5qZWN0KTtcblxuICAgIC8vIFZlbnQgR2FzICh0YXAgKyBwcmVzcy1hbmQtaG9sZClcbiAgICBjb25zdCBzdGFydFZlbnQgPSAoZTogRXZlbnQpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLnNpbS52ZW50UHVsc2UoMTYwKTtcbiAgICAgIHRoaXMuc2ltLnN0YXRlLnZlbnRpbmcgPSB0cnVlO1xuICAgICAgdGhpcy5idG5WZW50LmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZScpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd2ZW50JywgMC42NSk7XG4gICAgICB0aGlzLmdldFNjZW5lKCk/LnNwYXduVmVudEJ1cnN0KCk7XG4gICAgfTtcbiAgICBjb25zdCBzdG9wVmVudCA9ICgpID0+IHtcbiAgICAgIHRoaXMuc2ltLnN0YXRlLnZlbnRpbmcgPSBmYWxzZTtcbiAgICAgIHRoaXMuYnRuVmVudC5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICB9O1xuICAgIHRoaXMuYnRuVmVudC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIHN0YXJ0VmVudCk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIHN0b3BWZW50KTtcbiAgICB0aGlzLmJ0blZlbnQuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIHN0b3BWZW50KTtcblxuICAgIC8vIFNvbGFyIEhlYXRlciBUb2dnbGVcbiAgICB0aGlzLmJ0bkhlYXRlci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLnNpbS50b2dnbGVIZWF0ZXIoKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnaGVhdGVyJywgMC42KTtcbiAgICB9KTtcblxuICAgIC8vIEF1eGlsaWFyeSBWb2x1bWUgQ29udHJvbHNcbiAgICB0aGlzLmJ0blZvbERvd24uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgaWYgKHRoaXMuc2ltLmFkanVzdFZvbHVtZSgtMSkpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjaGFtYmVyJywgMC42NSk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5idG5Wb2xVcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICBpZiAodGhpcy5zaW0uYWRqdXN0Vm9sdW1lKDEpKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2hhbWJlcicsIDAuNjUpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKGUucmVwZWF0KSByZXR1cm47XG4gICAgICBpZiAodGhpcy5zaW0uc3RhdGUuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmNvZGUgPT09ICdTcGFjZScgfHwgZS5jb2RlID09PSAnRW50ZXInKSkge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICB0aGlzLm9uU3RhcnRHYW1lKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNpbS5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgICBjb25zdCBrZXkgPSBlLmtleS50b0xvd2VyQ2FzZSgpO1xuICAgICAgaWYgKGtleSA9PT0gJ3EnKSB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICAgIHRoaXMuc2ltLmluamVjdFB1bHNlKDEzNSk7XG4gICAgICAgIHRoaXMuc2ltLnN0YXRlLmluamVjdGluZyA9IHRydWU7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnaW5qZWN0JywgMC42KTtcbiAgICAgICAgdGhpcy5nZXRTY2VuZSgpPy5zcGF3bkluamVjdEJ1cnN0KCk7XG4gICAgICB9IGVsc2UgaWYgKGtleSA9PT0gJ2UnKSB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICAgIHRoaXMuc2ltLnZlbnRQdWxzZSgxNjApO1xuICAgICAgICB0aGlzLnNpbS5zdGF0ZS52ZW50aW5nID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd2ZW50JywgMC42KTtcbiAgICAgICAgdGhpcy5nZXRTY2VuZSgpPy5zcGF3blZlbnRCdXJzdCgpO1xuICAgICAgfSBlbHNlIGlmIChrZXkgPT09ICdoJykge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICB0aGlzLnNpbS50b2dnbGVIZWF0ZXIoKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdoZWF0ZXInLCAwLjYpO1xuICAgICAgfSBlbHNlIGlmIChrZXkgPT09ICdhJyB8fCBrZXkgPT09ICdbJykge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICBpZiAodGhpcy5zaW0uYWRqdXN0Vm9sdW1lKC0xKSkgdGhpcy5hdWRpby5wbGF5U2Z4KCdjaGFtYmVyJywgMC42KTtcbiAgICAgIH0gZWxzZSBpZiAoa2V5ID09PSAnZCcgfHwga2V5ID09PSAnXScpIHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgICAgaWYgKHRoaXMuc2ltLmFkanVzdFZvbHVtZSgxKSkgdGhpcy5hdWRpby5wbGF5U2Z4KCdjaGFtYmVyJywgMC42KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXl1cCcsIChlKSA9PiB7XG4gICAgICBjb25zdCBrZXkgPSBlLmtleS50b0xvd2VyQ2FzZSgpO1xuICAgICAgaWYgKGtleSA9PT0gJ3EnKSB0aGlzLnNpbS5zdGF0ZS5pbmplY3RpbmcgPSBmYWxzZTtcbiAgICAgIGlmIChrZXkgPT09ICdlJykgdGhpcy5zaW0uc3RhdGUudmVudGluZyA9IGZhbHNlO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBvbGxHYW1lcGFkKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNpbS5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMgPyBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKSA6IFtdO1xuICAgIGNvbnN0IHBhZCA9IHBhZHNbMF07XG4gICAgaWYgKCFwYWQpIHJldHVybjtcblxuICAgIGNvbnN0IHByZXNzZWQgPSAoaWR4OiBudW1iZXIpID0+IEJvb2xlYW4ocGFkLmJ1dHRvbnNbaWR4XT8ucHJlc3NlZCk7XG4gICAgY29uc3QganVzdFByZXNzZWQgPSAoaWR4OiBudW1iZXIpID0+IHByZXNzZWQoaWR4KSAmJiAhdGhpcy5wcmV2R2FtZXBhZEJ1dHRvbnNbaWR4XTtcblxuICAgIC8vIEEgKDApOiBJbmplY3QsIEIgKDEpOiBWZW50LCBZICgzKTogSGVhdGVyLCBMQiAoNCk6IFZvbC0sIFJCICg1KTogVm9sK1xuICAgIGlmIChqdXN0UHJlc3NlZCgwKSkge1xuICAgICAgdGhpcy5zaW0uaW5qZWN0UHVsc2UoMTM1KTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnaW5qZWN0JywgMC42KTtcbiAgICAgIHRoaXMuZ2V0U2NlbmUoKT8uc3Bhd25JbmplY3RCdXJzdCgpO1xuICAgIH1cbiAgICBpZiAoanVzdFByZXNzZWQoMSkpIHtcbiAgICAgIHRoaXMuc2ltLnZlbnRQdWxzZSgxNjApO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd2ZW50JywgMC42KTtcbiAgICAgIHRoaXMuZ2V0U2NlbmUoKT8uc3Bhd25WZW50QnVyc3QoKTtcbiAgICB9XG4gICAgaWYgKGp1c3RQcmVzc2VkKDMpKSB7XG4gICAgICB0aGlzLnNpbS50b2dnbGVIZWF0ZXIoKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnaGVhdGVyJywgMC42KTtcbiAgICB9XG4gICAgaWYgKGp1c3RQcmVzc2VkKDQpICYmIHRoaXMuc2ltLmFkanVzdFZvbHVtZSgtMSkpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2hhbWJlcicsIDAuNik7XG4gICAgfVxuICAgIGlmIChqdXN0UHJlc3NlZCg1KSAmJiB0aGlzLnNpbS5hZGp1c3RWb2x1bWUoMSkpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2hhbWJlcicsIDAuNik7XG4gICAgfVxuXG4gICAgdGhpcy5wcmV2R2FtZXBhZEJ1dHRvbnMgPSBwYWQuYnV0dG9ucy5tYXAoKGIpID0+IGIucHJlc3NlZCk7XG4gIH1cblxuICBwdWJsaWMgc2hvd1RpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkUm9vdC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmVuZE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgc2hvd1BsYXlpbmcoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5lbmRPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkUm9vdC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93RW5kKHZpY3Rvcnk6IGJvb2xlYW4sIHJlYXNvbjogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3Qgc3QgPSB0aGlzLnNpbS5zdGF0ZTtcbiAgICB0aGlzLmVuZEtpY2tlci50ZXh0Q29udGVudCA9IHZpY3RvcnkgPyAnTUlTU0lPTiBBQ0NPTVBMSVNIRUQnIDogJ0xJRkUgU1VQUE9SVCBGQUlMVVJFJztcbiAgICB0aGlzLmVuZFRpdGxlLnRleHRDb250ZW50ID0gdmljdG9yeSA/ICdIQUJJVEFUIFNUQUJJTElaRUQnIDogJ0RPTUUgQlJFQUNIRUQnO1xuICAgIHRoaXMuZW5kRGVzYy50ZXh0Q29udGVudCA9IHJlYXNvbjtcbiAgICB0aGlzLmVuZFNvbC50ZXh0Q29udGVudCA9IGAke3N0LnNvbH0gLyAke3N0Lm1heFNvbHN9YDtcbiAgICB0aGlzLmVuZFNlYWxlZC50ZXh0Q29udGVudCA9IFN0cmluZyhzdC5sZWFrc1NlYWxlZCk7XG4gICAgdGhpcy5lbmRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhNYXRoLmZsb29yKHN0LnNjb3JlKSk7XG4gICAgdGhpcy5lbmRPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHN5bmMoKTogdm9pZCB7XG4gICAgY29uc3Qgc3QgPSB0aGlzLnNpbS5zdGF0ZTtcbiAgICBpZiAoc3Quc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIC8vIFNvbCAmIFdlYXRoZXJcbiAgICB0aGlzLmh1ZFNvbC50ZXh0Q29udGVudCA9IGBTT0wgJHtzdC5zb2x9IC8gJHtzdC5tYXhTb2xzfWA7XG4gICAgdGhpcy5odWRXZWF0aGVyLnRleHRDb250ZW50ID0gc3Qud2VhdGhlckxhYmVsO1xuICAgIHRoaXMuaHVkV2VhdGhlci5jbGFzc05hbWUgPSBgd2VhdGhlci1waWxsICR7c3Qud2VhdGhlcn1gO1xuICAgIGNvbnN0IHNvbFBjdCA9IE1hdGgubWluKDEwMCwgKHN0LnNvbFRpbWUgLyBzdC5zb2xEdXJhdGlvbikgKiAxMDApO1xuICAgIHRoaXMuaHVkU29sRmlsbC5zdHlsZS53aWR0aCA9IGAke3NvbFBjdC50b0ZpeGVkKDEpfSVgO1xuXG4gICAgLy8gTGl2ZSBQViA9IG5SVCByZWFkb3V0c1xuICAgIGNvbnN0IG5TdHIgPSBgJHtNYXRoLnJvdW5kKHN0Lm1vbGVzKX0gbW9sYDtcbiAgICBjb25zdCBjVGVtcCA9IE1hdGgucm91bmQoc3QudGVtcEsgLSAyNzMuMTUpO1xuICAgIGNvbnN0IHRTdHIgPSBgJHtNYXRoLnJvdW5kKHN0LnRlbXBLKX1LICgke2NUZW1wID49IDAgPyAnKycgOiAnJ30ke2NUZW1wfVx1MDBCMEMpYDtcbiAgICBjb25zdCB2U3RyID0gYCR7c3Qudm9sdW1lTTN9IG1cdTAwQjNgO1xuICAgIGNvbnN0IHBTdHIgPSBgJHtzdC5wcmVzc3VyZUtwYS50b0ZpeGVkKDEpfSBrUGFgO1xuXG4gICAgdGhpcy5lcU4udGV4dENvbnRlbnQgPSBuU3RyO1xuICAgIHRoaXMuZXFULnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChzdC50ZW1wSyl9IEtgO1xuICAgIHRoaXMuZXFWLnRleHRDb250ZW50ID0gdlN0cjtcbiAgICB0aGlzLmVxUC50ZXh0Q29udGVudCA9IHBTdHI7XG5cbiAgICB0aGlzLmN0cmxOVmFsLnRleHRDb250ZW50ID0gblN0cjtcbiAgICB0aGlzLmN0cmxUVmFsLnRleHRDb250ZW50ID0gdFN0cjtcbiAgICB0aGlzLmN0cmxWVmFsLnRleHRDb250ZW50ID0gdlN0cjtcbiAgICB0aGlzLmh1ZEV4dFRlbXAudGV4dENvbnRlbnQgPSBgRVhUICR7TWF0aC5yb3VuZChzdC5leHRlcm5hbFRlbXBLKX1LYDtcblxuICAgIC8vIEh1bGwgSW50ZWdyaXR5ICYgU2NvcmVcbiAgICBjb25zdCBodWxsID0gTWF0aC5tYXgoMCwgTWF0aC5yb3VuZChzdC5odWxsSW50ZWdyaXR5KSk7XG4gICAgdGhpcy5odWRIdWxsUGN0LnRleHRDb250ZW50ID0gYCR7aHVsbH0lYDtcbiAgICB0aGlzLmh1ZEh1bGxGaWxsLnN0eWxlLndpZHRoID0gYCR7aHVsbH0lYDtcbiAgICB0aGlzLmh1ZEh1bGxGaWxsLnN0eWxlLmJhY2tncm91bmRDb2xvciA9XG4gICAgICBodWxsID4gNTUgPyAndmFyKC0tc2FmZSknIDogaHVsbCA+IDI1ID8gJ3ZhcigtLWFtYmVyKScgOiAndmFyKC0tZGFuZ2VyKSc7XG4gICAgdGhpcy5odWRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhNYXRoLmZsb29yKHN0LnNjb3JlKSk7XG5cbiAgICAvLyBQcm9taW5lbnQgTWFpbiBQcmVzc3VyZSBNZXRlciAocHVsc2VzIGJyaWdodCByZWQgJiBzaGFrZXMgdmlvbGVudGx5IGluIGRhbmdlciEpXG4gICAgdGhpcy5wbVZhbHVlLnRleHRDb250ZW50ID0gc3QucHJlc3N1cmVLcGEudG9GaXhlZCgxKTtcbiAgICBjb25zdCBnYXVnZVBjdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgKHN0LnByZXNzdXJlS3BhIC8gMTgwKSAqIDEwMCkpO1xuICAgIHRoaXMucG1GaWxsLnN0eWxlLmhlaWdodCA9IGAke2dhdWdlUGN0LnRvRml4ZWQoMSl9JWA7XG5cbiAgICB0aGlzLnByZXNzdXJlTWV0ZXIuY2xhc3NMaXN0LnJlbW92ZSgnY2F1dGlvbicsICdkYW5nZXInKTtcbiAgICBpZiAoc3QucHJlc3N1cmVab25lID09PSAnaGlnaF9kYW5nZXInKSB7XG4gICAgICB0aGlzLnByZXNzdXJlTWV0ZXIuY2xhc3NMaXN0LmFkZCgnZGFuZ2VyJyk7XG4gICAgICB0aGlzLnBtU3RhdHVzLnRleHRDb250ZW50ID0gJ09WRVJQUkVTU1VSRSEnO1xuICAgIH0gZWxzZSBpZiAoc3QucHJlc3N1cmVab25lID09PSAnbG93X2RhbmdlcicpIHtcbiAgICAgIHRoaXMucHJlc3N1cmVNZXRlci5jbGFzc0xpc3QuYWRkKCdkYW5nZXInKTtcbiAgICAgIHRoaXMucG1TdGF0dXMudGV4dENvbnRlbnQgPSAnREVQUkVTU1VSSVpJTkchJztcbiAgICB9IGVsc2UgaWYgKHN0LnByZXNzdXJlWm9uZSA9PT0gJ2hpZ2hfY2F1dGlvbicpIHtcbiAgICAgIHRoaXMucHJlc3N1cmVNZXRlci5jbGFzc0xpc3QuYWRkKCdjYXV0aW9uJyk7XG4gICAgICB0aGlzLnBtU3RhdHVzLnRleHRDb250ZW50ID0gJ0hJR0gnO1xuICAgIH0gZWxzZSBpZiAoc3QucHJlc3N1cmVab25lID09PSAnbG93X2NhdXRpb24nKSB7XG4gICAgICB0aGlzLnByZXNzdXJlTWV0ZXIuY2xhc3NMaXN0LmFkZCgnY2F1dGlvbicpO1xuICAgICAgdGhpcy5wbVN0YXR1cy50ZXh0Q29udGVudCA9ICdMT1cnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnBtU3RhdHVzLnRleHRDb250ZW50ID0gJ05PTUlOQUwnO1xuICAgIH1cblxuICAgIC8vIEhlYXRlciBidXR0b24gc3RhdGVcbiAgICB0aGlzLmJ0bkhlYXRlckxhYmVsLnRleHRDb250ZW50ID0gc3QuaGVhdGVyT24gPyAnSEVBVEVSOiBPTicgOiAnSEVBVEVSOiBPRkYnO1xuICAgIHRoaXMuYnRuSGVhdGVyLmNsYXNzTGlzdC50b2dnbGUoJ2hlYXRlci1vbicsIHN0LmhlYXRlck9uKTtcblxuICAgIC8vIFZvbHVtZSBidXR0b25zIGRpc2FibGVkIGF0IGJvdW5kc1xuICAgIHRoaXMuYnRuVm9sRG93bi5kaXNhYmxlZCA9IHN0LnZvbHVtZUluZGV4IDw9IDA7XG4gICAgdGhpcy5idG5Wb2xVcC5kaXNhYmxlZCA9IHN0LnZvbHVtZUluZGV4ID49IFZPTFVNRV9TVEVQUy5sZW5ndGggLSAxO1xuXG4gICAgLy8gQ3JhY2tzIC8gU2VhbGFudCBzdGF0dXNcbiAgICBjb25zdCBjQ291bnQgPSBzdC5jcmFja3MubGVuZ3RoO1xuICAgIHRoaXMuY3RybENyYWNrc1ZhbC50ZXh0Q29udGVudCA9IGNDb3VudCA9PT0gMSA/ICcxIExFQUsnIDogYCR7Y0NvdW50fSBMRUFLU2A7XG4gICAgaWYgKGNDb3VudCA+IDApIHtcbiAgICAgIHRoaXMucGF0Y2hTdGF0dXMuY2xhc3NMaXN0LmFkZCgnaGFzLWNyYWNrcycpO1xuICAgICAgdGhpcy5wYXRjaFN0YXR1cy50ZXh0Q29udGVudCA9ICdEUkFHIFBBVENIIEZST00gQkFZIE9OVE8gQ1JBQ0shJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wYXRjaFN0YXR1cy5jbGFzc0xpc3QucmVtb3ZlKCdoYXMtY3JhY2tzJyk7XG4gICAgICB0aGlzLnBhdGNoU3RhdHVzLnRleHRDb250ZW50ID0gJ0RPTUUgSU5UQUNUJztcbiAgICB9XG5cbiAgICAvLyBBbGVydCBUb2FzdFxuICAgIGlmIChzdC5hbGVydFRpbWVyID4gMCAmJiBzdC5hbGVydE1lc3NhZ2UpIHtcbiAgICAgIHRoaXMuaHVkQWxlcnQudGV4dENvbnRlbnQgPSBzdC5hbGVydE1lc3NhZ2U7XG4gICAgICB0aGlzLmh1ZEFsZXJ0LmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgICAgIHRoaXMuaHVkQWxlcnQuY2xhc3NMaXN0LnRvZ2dsZSgnaW5mbycsIHN0LmFsZXJ0SXNJbmZvKTtcbiAgICB9IGVsc2UgaWYgKHN0LnByZXNzdXJlWm9uZSA9PT0gJ2hpZ2hfZGFuZ2VyJykge1xuICAgICAgdGhpcy5odWRBbGVydC50ZXh0Q29udGVudCA9ICdXQVJOSU5HOiBISUdIIFBSRVNTVVJFIFx1MjAxNCBWRU5UIEdBUyBPUiBFWFBBTkQgVk9MVU1FISc7XG4gICAgICB0aGlzLmh1ZEFsZXJ0LmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgICAgIHRoaXMuaHVkQWxlcnQuY2xhc3NMaXN0LnJlbW92ZSgnaW5mbycpO1xuICAgIH0gZWxzZSBpZiAoc3QucHJlc3N1cmVab25lID09PSAnbG93X2RhbmdlcicpIHtcbiAgICAgIHRoaXMuaHVkQWxlcnQudGV4dENvbnRlbnQgPSAnV0FSTklORzogTE9XIFBSRVNTVVJFIFx1MjAxNCBJTkpFQ1QgR0FTIE9SIEhFQVQgRE9NRSEnO1xuICAgICAgdGhpcy5odWRBbGVydC5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgICB0aGlzLmh1ZEFsZXJ0LmNsYXNzTGlzdC5yZW1vdmUoJ2luZm8nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5odWRBbGVydC5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgfVxuICB9XG59XG4iLCAiY29uc3QgbWVtb3J5U3RvcmUgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuY29uc3QgSElHSF9TQ09SRV9LRVkgPSAnZG9tZV9wcmVzc3VyZV9wYW5pY19oaWdoc2NvcmVfdjEnO1xuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZEhpZ2hTY29yZSgpOiBQcm9taXNlPG51bWJlcj4ge1xuICB0cnkge1xuICAgIGlmICh3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZSkge1xuICAgICAgY29uc3QgcmF3ID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgd2luZG93LnBpbGxvd2ZvcnQuc3RvcmFnZS5nZXQoSElHSF9TQ09SRV9LRVkpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA1MDApKSxcbiAgICAgIF0pO1xuICAgICAgY29uc3QgcGFyc2VkID0gcmF3ID8gcGFyc2VJbnQocmF3LCAxMCkgOiAwO1xuICAgICAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZShwYXJzZWQpID8gcGFyc2VkIDogMDtcbiAgICB9XG4gICAgY29uc3QgcmF3ID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKEhJR0hfU0NPUkVfS0VZKTtcbiAgICBjb25zdCBwYXJzZWQgPSByYXcgPyBwYXJzZUludChyYXcsIDEwKSA6IDA7XG4gICAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZShwYXJzZWQpID8gcGFyc2VkIDogMDtcbiAgfSBjYXRjaCB7XG4gICAgY29uc3QgcmF3ID0gbWVtb3J5U3RvcmUuZ2V0KEhJR0hfU0NPUkVfS0VZKTtcbiAgICByZXR1cm4gcmF3ID8gcGFyc2VJbnQocmF3LCAxMCkgfHwgMCA6IDA7XG4gIH1cbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVIaWdoU2NvcmUoc2NvcmU6IG51bWJlcik6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCB2YWwgPSBTdHJpbmcoTWF0aC5mbG9vcihzY29yZSkpO1xuICBtZW1vcnlTdG9yZS5zZXQoSElHSF9TQ09SRV9LRVksIHZhbCk7XG4gIHRyeSB7XG4gICAgaWYgKHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlKSB7XG4gICAgICBhd2FpdCB3aW5kb3cucGlsbG93Zm9ydC5zdG9yYWdlLnNldChISUdIX1NDT1JFX0tFWSwgdmFsKTtcbiAgICB9IGVsc2Uge1xuICAgICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKEhJR0hfU0NPUkVfS0VZLCB2YWwpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIHN0b3JhZ2UgZXJyb3JzIGluc2lkZSByZXN0cmljdGVkIHNhbmRib3ggaWZyYW1lc1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0daLE1BQU0sV0FBVztBQUdqQixNQUFNLGVBQWUsQ0FBQyxJQUFJLEtBQUssS0FBSyxHQUFHO0FBRXZDLE1BQU0sYUFBYTtBQUNuQixNQUFNLGFBQWE7QUFDbkIsTUFBTSxlQUFlO0FBQ3JCLE1BQU0sZUFBZTtBQVNyQixNQUFNLGdCQUFOLE1BQW9CO0FBQUEsSUFDbEI7QUFBQSxJQUNDLGNBQWM7QUFBQSxJQUNkLGdCQUFnQjtBQUFBLElBQ2hCO0FBQUEsSUFFUixZQUFZLFlBQTBCLENBQUMsR0FBRztBQUN4QyxXQUFLLFlBQVk7QUFDakIsV0FBSyxRQUFRLEtBQUssbUJBQW1CLENBQUM7QUFBQSxJQUN4QztBQUFBLElBRVEsbUJBQW1CLFdBQWdDO0FBQ3pELFlBQU0sUUFBUTtBQUNkLFlBQU0sUUFBUTtBQUNkLFlBQU0sY0FBYztBQUNwQixZQUFNLFdBQVcsYUFBYSxXQUFXO0FBQ3pDLFlBQU0sY0FBYyxLQUFLLGdCQUFnQixPQUFPLE9BQU8sUUFBUTtBQUMvRCxhQUFPO0FBQUEsUUFDTCxRQUFRO0FBQUEsUUFDUixLQUFLO0FBQUEsUUFDTCxTQUFTO0FBQUEsUUFDVCxTQUFTO0FBQUEsUUFDVCxhQUFhO0FBQUEsUUFDYixTQUFTO0FBQUEsUUFDVCxjQUFjO0FBQUEsUUFDZDtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBLGVBQWU7QUFBQSxRQUNmLFVBQVU7QUFBQSxRQUNWLFdBQVc7QUFBQSxRQUNYLFNBQVM7QUFBQSxRQUNULGNBQWM7QUFBQSxRQUNkLGVBQWU7QUFBQSxRQUNmLE9BQU87QUFBQSxRQUNQO0FBQUEsUUFDQSxhQUFhO0FBQUEsUUFDYixZQUFZO0FBQUEsUUFDWixjQUFjO0FBQUEsUUFDZCxhQUFhO0FBQUEsUUFDYixZQUFZO0FBQUEsUUFDWixRQUFRLENBQUM7QUFBQSxRQUNULGFBQWE7QUFBQSxRQUNiLGdCQUFnQjtBQUFBLE1BQ2xCO0FBQUEsSUFDRjtBQUFBLElBRU8sZ0JBQWdCLEdBQVcsR0FBVyxHQUFtQjtBQUM5RCxhQUFRLElBQUksV0FBVyxJQUFLLEtBQUssSUFBSSxHQUFHLENBQUM7QUFBQSxJQUMzQztBQUFBLElBRU8saUJBQWlCLEdBQXlCO0FBQy9DLFVBQUksSUFBSSxhQUFjLFFBQU87QUFDN0IsVUFBSSxJQUFJLFdBQVksUUFBTztBQUMzQixVQUFJLElBQUksYUFBYyxRQUFPO0FBQzdCLFVBQUksSUFBSSxXQUFZLFFBQU87QUFDM0IsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVPLGdCQUFzQjtBQUMzQixZQUFNLEtBQUssS0FBSyxNQUFNO0FBQ3RCLFdBQUssUUFBUSxLQUFLLG1CQUFtQixFQUFFO0FBQ3ZDLFdBQUssTUFBTSxTQUFTO0FBQ3BCLFdBQUssY0FBYztBQUNuQixXQUFLLGdCQUFnQjtBQUNyQixXQUFLLFVBQVUsc0RBQTRDLE1BQU0sR0FBRztBQUFBLElBQ3RFO0FBQUEsSUFFTyxhQUFhLElBQWtCO0FBQ3BDLFdBQUssTUFBTSxZQUFZLEtBQUssSUFBSSxLQUFLLE1BQU0sV0FBVyxFQUFFO0FBQUEsSUFDMUQ7QUFBQSxJQUVPLFVBQVUsS0FBYSxTQUFTLE9BQU8sV0FBVyxLQUFXO0FBQ2xFLFdBQUssTUFBTSxlQUFlO0FBQzFCLFdBQUssTUFBTSxjQUFjO0FBQ3pCLFdBQUssTUFBTSxhQUFhO0FBQUEsSUFDMUI7QUFBQSxJQUVPLFlBQVksU0FBUyxLQUFXO0FBQ3JDLFVBQUksS0FBSyxNQUFNLFdBQVcsVUFBVztBQUNyQyxXQUFLLE1BQU0sUUFBUSxLQUFLLElBQUksTUFBTSxLQUFLLE1BQU0sUUFBUSxNQUFNO0FBQzNELFdBQUssV0FBVztBQUFBLElBQ2xCO0FBQUEsSUFFTyxVQUFVLFNBQVMsS0FBVztBQUNuQyxVQUFJLEtBQUssTUFBTSxXQUFXLFVBQVc7QUFDckMsV0FBSyxNQUFNLFFBQVEsS0FBSyxJQUFJLEtBQUssS0FBSyxNQUFNLFFBQVEsTUFBTTtBQUMxRCxXQUFLLFdBQVc7QUFBQSxJQUNsQjtBQUFBLElBRU8sZUFBd0I7QUFDN0IsVUFBSSxLQUFLLE1BQU0sV0FBVyxVQUFXLFFBQU8sS0FBSyxNQUFNO0FBQ3ZELFdBQUssTUFBTSxXQUFXLENBQUMsS0FBSyxNQUFNO0FBQ2xDLGFBQU8sS0FBSyxNQUFNO0FBQUEsSUFDcEI7QUFBQSxJQUVPLGFBQWEsT0FBd0I7QUFDMUMsVUFBSSxLQUFLLE1BQU0sV0FBVyxVQUFXLFFBQU87QUFDNUMsWUFBTSxPQUFPLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxhQUFhLFNBQVMsR0FBRyxLQUFLLE1BQU0sY0FBYyxLQUFLLENBQUM7QUFDMUYsVUFBSSxTQUFTLEtBQUssTUFBTSxZQUFhLFFBQU87QUFDNUMsV0FBSyxNQUFNLGNBQWM7QUFDekIsV0FBSyxNQUFNLFdBQVcsYUFBYSxJQUFJO0FBQ3ZDLFdBQUssV0FBVztBQUNoQixhQUFPO0FBQUEsSUFDVDtBQUFBLElBRU8sVUFBVSxTQUEwQjtBQUN6QyxZQUFNLE1BQU0sS0FBSyxNQUFNLE9BQU8sVUFBVSxDQUFDLE1BQU0sRUFBRSxPQUFPLE9BQU87QUFDL0QsVUFBSSxRQUFRLEdBQUksUUFBTztBQUN2QixXQUFLLE1BQU0sT0FBTyxPQUFPLEtBQUssQ0FBQztBQUMvQixXQUFLLE1BQU0sZUFBZTtBQUMxQixXQUFLLE1BQU0sU0FBUztBQUNwQixXQUFLLFVBQVUsNEJBQTRCLE1BQU0sQ0FBRztBQUNwRCxXQUFLLFVBQVUsZ0JBQWdCLE9BQU87QUFDdEMsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVRLGFBQW1CO0FBQ3pCLFlBQU0sSUFBSSxLQUFLO0FBQ2YsUUFBRSxjQUFjLEtBQUssZ0JBQWdCLEVBQUUsT0FBTyxFQUFFLE9BQU8sRUFBRSxRQUFRO0FBQ2pFLFFBQUUsZUFBZSxLQUFLLGlCQUFpQixFQUFFLFdBQVc7QUFBQSxJQUN0RDtBQUFBLElBRU8sS0FBSyxJQUFrQjtBQUM1QixZQUFNLElBQUksS0FBSztBQUNmLFVBQUksRUFBRSxXQUFXLFVBQVc7QUFFNUIsWUFBTSxZQUFZLEtBQUssSUFBSSxJQUFJLEdBQUc7QUFDbEMsUUFBRSxXQUFXO0FBRWIsVUFBSSxFQUFFLGFBQWEsR0FBRztBQUNwQixVQUFFLGFBQWEsS0FBSyxJQUFJLEdBQUcsRUFBRSxhQUFhLFNBQVM7QUFBQSxNQUNyRDtBQUdBLFVBQUksRUFBRSxXQUFXO0FBQ2YsVUFBRSxRQUFRLEtBQUssSUFBSSxNQUFNLEVBQUUsUUFBUSxNQUFNLFNBQVM7QUFBQSxNQUNwRDtBQUNBLFVBQUksRUFBRSxTQUFTO0FBQ2IsVUFBRSxRQUFRLEtBQUssSUFBSSxLQUFLLEVBQUUsUUFBUSxNQUFNLFNBQVM7QUFBQSxNQUNuRDtBQUdBLFlBQU0sY0FBYyxFQUFFO0FBQ3RCLFdBQUssbUJBQW1CLFNBQVM7QUFDakMsVUFBSSxFQUFFLFlBQVksYUFBYTtBQUM3QixZQUFJLEVBQUUsWUFBWSxTQUFTO0FBQ3pCLGVBQUssVUFBVSxzREFBaUQsT0FBTyxHQUFHO0FBQUEsUUFDNUUsV0FBVyxFQUFFLFlBQVksU0FBUztBQUNoQyxlQUFLLGdCQUFnQixLQUFLLElBQUksS0FBSyxlQUFlLEdBQUc7QUFDckQsZUFBSyxVQUFVLDJDQUEyQyxPQUFPLEdBQUc7QUFBQSxRQUN0RSxXQUFXLEVBQUUsWUFBWSxTQUFTO0FBQ2hDLGVBQUssVUFBVSx3REFBbUQsT0FBTyxHQUFHO0FBQUEsUUFDOUU7QUFBQSxNQUNGO0FBR0EsWUFBTSxrQkFBa0IsRUFBRSxZQUFZLFVBQVUsUUFBUSxFQUFFLFlBQVksVUFBVSxRQUFRO0FBQ3hGLFlBQU0sZ0JBQWdCLEVBQUUsZ0JBQWdCLEVBQUUsU0FBUztBQUVuRCxZQUFNLGVBQWUsRUFBRSxXQUFXLE9BQU87QUFFekMsWUFBTSxpQkFBaUI7QUFDdkIsUUFBRSxRQUFRLEtBQUssSUFBSSxLQUFLLEtBQUssSUFBSSxLQUFLLEVBQUUsU0FBUyxlQUFlLGVBQWUsa0JBQWtCLFNBQVMsQ0FBQztBQUczRyxZQUFNLGdCQUFnQixFQUFFLFlBQVksV0FBWSxFQUFFLE9BQU8sS0FBSyxFQUFFLFVBQVU7QUFDMUUsVUFBSSxlQUFlO0FBQ2pCLGFBQUssaUJBQWlCO0FBQ3RCLGNBQU0sWUFBWSxFQUFFLE9BQU8sSUFBSSxJQUFJO0FBQ25DLFlBQUksS0FBSyxpQkFBaUIsS0FBSyxFQUFFLE9BQU8sU0FBUyxXQUFXO0FBQzFELGVBQUssV0FBVztBQUNoQixlQUFLLGdCQUFnQixFQUFFLE9BQU8sSUFBSSxNQUFNO0FBQUEsUUFDMUM7QUFBQSxNQUNGO0FBR0EsVUFBSSxnQkFBZ0I7QUFDcEIsaUJBQVcsU0FBUyxFQUFFLFFBQVE7QUFDNUIsY0FBTSxPQUFPO0FBRWIsY0FBTSxhQUFhLEtBQUssSUFBSSxHQUFHLE1BQU0sYUFBYSxPQUFPLFNBQVM7QUFDbEUsY0FBTSxnQkFBZ0IsSUFBSSxPQUFPLE1BQU07QUFFdkMsY0FBTSxpQkFBaUIsS0FBSyxJQUFJLEtBQUssRUFBRSxjQUFjLEtBQUs7QUFDMUQseUJBQWlCLE1BQU0sTUFBTSxXQUFXLGdCQUFnQjtBQUFBLE1BQzFEO0FBR0EsWUFBTSxhQUFhO0FBQ25CLFFBQUUsUUFBUSxLQUFLLElBQUksS0FBSyxFQUFFLFNBQVMsYUFBYSxpQkFBaUIsU0FBUztBQUcxRSxXQUFLLFdBQVc7QUFHaEIsVUFBSSxFQUFFLGlCQUFpQixRQUFRO0FBQzdCLFVBQUUsZ0JBQWdCLEtBQUssSUFBSSxLQUFLLEVBQUUsZ0JBQWdCLE1BQU0sU0FBUztBQUNqRSxVQUFFLFNBQVMsS0FBSztBQUFBLE1BQ2xCLFdBQVcsRUFBRSxpQkFBaUIsaUJBQWlCLEVBQUUsaUJBQWlCLGdCQUFnQjtBQUNoRixVQUFFLGdCQUFnQixLQUFLLElBQUksR0FBRyxFQUFFLGdCQUFnQixNQUFNLFNBQVM7QUFDL0QsVUFBRSxTQUFTLElBQUk7QUFBQSxNQUNqQixPQUFPO0FBRUwsY0FBTSxTQUNKLEVBQUUsaUJBQWlCLGlCQUNkLEVBQUUsY0FBYyxnQkFBZ0IsUUFDaEMsZUFBZSxFQUFFLGVBQWU7QUFDdkMsVUFBRSxnQkFBZ0IsS0FBSyxJQUFJLEdBQUcsRUFBRSxpQkFBaUIsTUFBTSxLQUFLLElBQUksR0FBRyxNQUFNLEtBQUssU0FBUztBQUFBLE1BQ3pGO0FBR0EsVUFBSSxFQUFFLFFBQVEsT0FBTyxFQUFFLFFBQVEsS0FBSztBQUNsQyxVQUFFLGdCQUFnQixLQUFLLElBQUksR0FBRyxFQUFFLGdCQUFnQixNQUFNLFNBQVM7QUFBQSxNQUNqRTtBQUdBLFVBQUksRUFBRSxpQkFBaUIsR0FBRztBQUN4QixVQUFFLFNBQVM7QUFDWCxVQUFFLGFBQ0EsRUFBRSxjQUFjLGFBQ1osZ0NBQWdDLEVBQUUsWUFBWSxRQUFRLENBQUMsQ0FBQyxrREFDeEQsNEJBQTRCLEVBQUUsWUFBWSxRQUFRLENBQUMsQ0FBQztBQUMxRCxVQUFFLFlBQVksS0FBSyxJQUFJLEVBQUUsV0FBVyxLQUFLLE1BQU0sRUFBRSxLQUFLLENBQUM7QUFDdkQsYUFBSyxVQUFVLFFBQVEsT0FBTyxFQUFFLFVBQVU7QUFDMUM7QUFBQSxNQUNGO0FBR0EsVUFBSSxFQUFFLFdBQVcsRUFBRSxhQUFhO0FBQzlCLFVBQUUsU0FBUyxNQUFNLEVBQUU7QUFDbkIsWUFBSSxFQUFFLE9BQU8sRUFBRSxTQUFTO0FBQ3RCLFlBQUUsU0FBUztBQUNYLFlBQUUsWUFBWSxLQUFLLElBQUksRUFBRSxXQUFXLEtBQUssTUFBTSxFQUFFLEtBQUssQ0FBQztBQUN2RCxlQUFLLFVBQVUsZ0JBQWdCLEVBQUUsR0FBRztBQUNwQyxlQUFLLFVBQVUsUUFBUSxNQUFNLGdFQUFnRTtBQUM3RjtBQUFBLFFBQ0Y7QUFDQSxhQUFLLFVBQVUsZ0JBQWdCLEVBQUUsR0FBRztBQUNwQyxVQUFFLE9BQU87QUFDVCxVQUFFLFVBQVU7QUFDWixhQUFLLGdCQUFnQjtBQUNyQixhQUFLLFVBQVUsT0FBTyxFQUFFLEdBQUcsa0NBQTZCLE1BQU0sQ0FBRztBQUFBLE1BQ25FO0FBQUEsSUFDRjtBQUFBLElBRVEsbUJBQW1CLElBQWtCO0FBQzNDLFlBQU0sSUFBSSxLQUFLO0FBQ2YsWUFBTSxJQUFJLEVBQUUsVUFBVSxFQUFFO0FBQ3hCLFVBQUksZ0JBQThCO0FBQ2xDLFVBQUksZ0JBQWdCO0FBQ3BCLFVBQUksY0FBYztBQUNsQixVQUFJLGNBQWM7QUFFbEIsVUFBSSxFQUFFLFFBQVEsR0FBRztBQUVmLFlBQUksSUFBSSxNQUFNO0FBQ1osMEJBQWdCO0FBQ2hCLDBCQUFnQjtBQUNoQix3QkFBYztBQUFBLFFBQ2hCLFdBQVcsSUFBSSxNQUFNO0FBQ25CLDBCQUFnQjtBQUNoQiwwQkFBZ0I7QUFDaEIsd0JBQWM7QUFBQSxRQUNoQixPQUFPO0FBQ0wsMEJBQWdCO0FBQ2hCLDBCQUFnQjtBQUNoQix3QkFBYztBQUNkLHdCQUFjO0FBQUEsUUFDaEI7QUFBQSxNQUNGLFdBQVcsRUFBRSxRQUFRLEdBQUc7QUFFdEIsWUFBSSxJQUFJLE1BQU07QUFDWiwwQkFBZ0I7QUFDaEIsMEJBQWdCO0FBQ2hCLHdCQUFjO0FBQ2Qsd0JBQWM7QUFBQSxRQUNoQixXQUFXLElBQUksTUFBTTtBQUNuQiwwQkFBZ0I7QUFDaEIsMEJBQWdCO0FBQ2hCLHdCQUFjO0FBQ2Qsd0JBQWM7QUFBQSxRQUNoQixPQUFPO0FBQ0wsMEJBQWdCO0FBQ2hCLDBCQUFnQjtBQUNoQix3QkFBYztBQUNkLHdCQUFjO0FBQUEsUUFDaEI7QUFBQSxNQUNGLE9BQU87QUFFTCxZQUFJLElBQUksTUFBTTtBQUNaLDBCQUFnQjtBQUNoQiwwQkFBZ0I7QUFDaEIsd0JBQWM7QUFDZCx3QkFBYztBQUFBLFFBQ2hCLFdBQVcsSUFBSSxNQUFNO0FBQ25CLDBCQUFnQjtBQUNoQiwwQkFBZ0I7QUFDaEIsd0JBQWM7QUFDZCx3QkFBYztBQUFBLFFBQ2hCLE9BQU87QUFDTCwwQkFBZ0I7QUFDaEIsMEJBQWdCO0FBQ2hCLHdCQUFjO0FBQ2Qsd0JBQWM7QUFBQSxRQUNoQjtBQUFBLE1BQ0Y7QUFFQSxRQUFFLFVBQVU7QUFDWixRQUFFLGVBQ0Esa0JBQWtCLFNBQ2QsaUJBQ0Esa0JBQWtCLFVBQ2hCLGlCQUNBLGtCQUFrQixVQUNoQixlQUNBO0FBRVYsUUFBRSxrQkFBa0IsZ0JBQWdCLEVBQUUsaUJBQWlCLEtBQUssSUFBSSxHQUFHLEtBQUssR0FBRztBQUMzRSxRQUFFLGdCQUFnQixjQUFjLEVBQUUsZUFBZSxLQUFLLElBQUksR0FBRyxLQUFLLEdBQUc7QUFDckUsUUFBRSxtQkFBbUIsY0FBYyxFQUFFLGtCQUFrQixLQUFLLElBQUksR0FBRyxLQUFLLEdBQUc7QUFBQSxJQUM3RTtBQUFBLElBRVEsYUFBbUI7QUFFekIsWUFBTSxrQkFBa0IsQ0FBQyxLQUFLLEtBQUssS0FBSyxLQUFLLEtBQUssTUFBTSxLQUFLLEtBQUssS0FBSyxLQUFLLEtBQUssTUFBTSxLQUFLLEtBQUssR0FBRztBQUNwRyxZQUFNLE9BQU8sS0FBSyxNQUFNLE9BQU8sSUFBSSxDQUFDLE1BQU0sRUFBRSxLQUFLO0FBQ2pELFlBQU0sWUFBWSxnQkFBZ0IsT0FBTyxDQUFDLE1BQU0sS0FBSyxNQUFNLENBQUMsTUFBTSxLQUFLLElBQUksSUFBSSxDQUFDLElBQUksSUFBSSxDQUFDO0FBQ3pGLFlBQU0sUUFDSixVQUFVLFNBQVMsSUFDZixVQUFVLEtBQUssTUFBTSxLQUFLLE9BQU8sSUFBSSxVQUFVLE1BQU0sQ0FBQyxJQUN0RCxLQUFLLE1BQU0sTUFBTSxLQUFLLE9BQU8sSUFBSTtBQUV2QyxZQUFNLFFBQXFCO0FBQUEsUUFDekIsSUFBSSxLQUFLO0FBQUEsUUFDVDtBQUFBLFFBQ0EsWUFBWSxPQUFPLEtBQUssT0FBTyxJQUFJO0FBQUEsUUFDbkMsVUFBVSxPQUFPLEtBQUssT0FBTyxJQUFJO0FBQUEsUUFDakMsWUFBWTtBQUFBLFFBQ1osS0FBSztBQUFBLE1BQ1A7QUFDQSxXQUFLLE1BQU0sT0FBTyxLQUFLLEtBQUs7QUFDNUIsV0FBSyxVQUFVLG9EQUFvRCxPQUFPLENBQUc7QUFDN0UsV0FBSyxVQUFVLGlCQUFpQixLQUFLO0FBQUEsSUFDdkM7QUFBQSxFQUNGOzs7QUNyV0EsTUFBTSxZQUFvQztBQUFBLElBQ3hDLFFBQVE7QUFBQSxJQUNSLE1BQU07QUFBQSxJQUNOLFFBQVE7QUFBQSxJQUNSLFNBQVM7QUFBQSxJQUNULE9BQU87QUFBQSxJQUNQLE9BQU87QUFBQSxJQUNQLFdBQVc7QUFBQSxJQUNYLE9BQU87QUFBQSxFQUNUO0FBRU8sTUFBTSxlQUFOLE1BQW1CO0FBQUEsSUFDaEIsTUFBMkI7QUFBQSxJQUMzQixVQUFVLG9CQUFJLElBQXlCO0FBQUEsSUFDdkMsUUFBaUM7QUFBQSxJQUNqQyxXQUFrQztBQUFBLElBQ2xDLFlBQTZCO0FBQUEsSUFDN0IsV0FBVztBQUFBLElBQ1gsUUFBUTtBQUFBLElBQ1IsYUFBYTtBQUFBLElBRWQsVUFBbUI7QUFDeEIsYUFBTyxLQUFLO0FBQUEsSUFDZDtBQUFBLElBRU8sU0FBZTtBQUNwQixVQUFJLEtBQUssVUFBVTtBQUNqQixZQUFJLEtBQUssT0FBTyxLQUFLLElBQUksVUFBVSxhQUFhO0FBQzlDLGVBQUssS0FBSyxJQUFJLE9BQU87QUFBQSxRQUN2QjtBQUNBO0FBQUEsTUFDRjtBQUNBLFdBQUssV0FBVztBQUVoQixZQUFNLFdBQVcsT0FBTyxnQkFBaUIsT0FBa0U7QUFDM0csVUFBSSxVQUFVO0FBQ1osYUFBSyxNQUFNLElBQUksU0FBUztBQUN4QixZQUFJLEtBQUssSUFBSSxVQUFVLGFBQWE7QUFDbEMsZUFBSyxLQUFLLElBQUksT0FBTztBQUFBLFFBQ3ZCO0FBQ0EsYUFBSyxXQUFXO0FBQ2hCLGFBQUsscUJBQXFCO0FBQUEsTUFDNUI7QUFFQSxXQUFLLFFBQVEsSUFBSSxNQUFNLGtDQUFrQztBQUN6RCxXQUFLLE1BQU0sT0FBTztBQUNsQixXQUFLLE1BQU0sU0FBUyxLQUFLLFFBQVEsSUFBSTtBQUNyQyxXQUFLLE1BQU0sS0FBSyxFQUFFLE1BQU0sTUFBTTtBQUFBLE1BRTlCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSxhQUFtQjtBQUN6QixVQUFJLENBQUMsS0FBSyxJQUFLO0FBQ2YsWUFBTSxNQUFNLEtBQUs7QUFDakIsTUFBQyxPQUFPLEtBQUssU0FBUyxFQUFlLFFBQVEsQ0FBQyxRQUFRO0FBQ3BELGNBQU0sVUFBVSxHQUFHLENBQUMsRUFDakIsS0FBSyxDQUFDLFFBQVMsSUFBSSxLQUFLLElBQUksWUFBWSxJQUFJLElBQUssRUFDakQsS0FBSyxDQUFDLFFBQVMsTUFBTSxJQUFJLGdCQUFnQixHQUFHLElBQUksSUFBSyxFQUNyRCxLQUFLLENBQUMsWUFBWTtBQUNqQixjQUFJLFFBQVMsTUFBSyxRQUFRLElBQUksS0FBSyxPQUFPO0FBQUEsUUFDNUMsQ0FBQyxFQUNBLE1BQU0sTUFBTTtBQUFBLFFBRWIsQ0FBQztBQUFBLE1BQ0wsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLHVCQUE2QjtBQUNuQyxVQUFJLENBQUMsS0FBSyxJQUFLO0FBQ2YsWUFBTSxNQUFNLEtBQUssSUFBSSxpQkFBaUI7QUFDdEMsWUFBTSxPQUFPLEtBQUssSUFBSSxXQUFXO0FBQ2pDLFVBQUksT0FBTztBQUNYLFVBQUksVUFBVSxRQUFRO0FBQ3RCLFdBQUssS0FBSyxRQUFRO0FBR2xCLFlBQU0sU0FBUyxLQUFLLElBQUksbUJBQW1CO0FBQzNDLGFBQU8sT0FBTztBQUNkLGFBQU8sVUFBVSxRQUFRO0FBRXpCLFVBQUksUUFBUSxNQUFNO0FBQ2xCLGFBQU8sUUFBUSxJQUFJO0FBQ25CLFdBQUssUUFBUSxLQUFLLElBQUksV0FBVztBQUNqQyxVQUFJLE1BQU07QUFFVixXQUFLLFdBQVc7QUFDaEIsV0FBSyxZQUFZO0FBQUEsSUFDbkI7QUFBQSxJQUVPLGFBQXNCO0FBQzNCLFdBQUssUUFBUSxDQUFDLEtBQUs7QUFDbkIsVUFBSSxLQUFLLE9BQU87QUFDZCxhQUFLLE1BQU0sU0FBUyxLQUFLLFFBQVEsSUFBSTtBQUFBLE1BQ3ZDO0FBQ0EsVUFBSSxLQUFLLFNBQVMsS0FBSyxhQUFhLEtBQUssS0FBSztBQUM1QyxhQUFLLFVBQVUsS0FBSyxnQkFBZ0IsR0FBRyxLQUFLLElBQUksYUFBYSxJQUFJO0FBQUEsTUFDbkU7QUFDQSxhQUFPLEtBQUs7QUFBQSxJQUNkO0FBQUEsSUFFTyxRQUFRLEtBQWEsU0FBUyxNQUFZO0FBQy9DLFVBQUksS0FBSyxTQUFTLENBQUMsS0FBSyxJQUFLO0FBQzdCLFVBQUksS0FBSyxJQUFJLFVBQVUsYUFBYTtBQUNsQyxhQUFLLEtBQUssSUFBSSxPQUFPO0FBQUEsTUFDdkI7QUFDQSxZQUFNLE1BQU0sS0FBSyxRQUFRLElBQUksR0FBRztBQUNoQyxVQUFJLENBQUMsSUFBSztBQUNWLFlBQU0sTUFBTSxLQUFLLElBQUksbUJBQW1CO0FBQ3hDLFlBQU0sT0FBTyxLQUFLLElBQUksV0FBVztBQUNqQyxVQUFJLFNBQVM7QUFDYixXQUFLLEtBQUssUUFBUTtBQUNsQixVQUFJLFFBQVEsSUFBSTtBQUNoQixXQUFLLFFBQVEsS0FBSyxJQUFJLFdBQVc7QUFDakMsVUFBSSxNQUFNO0FBQUEsSUFDWjtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsSUFNTyxvQkFBb0IsSUFBWSxhQUFxQixRQUF1QjtBQUNqRixVQUFJLENBQUMsS0FBSyxPQUFPLENBQUMsS0FBSyxZQUFZLENBQUMsS0FBSyxVQUFXO0FBQ3BELFlBQU0sTUFBTSxLQUFLLElBQUk7QUFFckIsVUFBSSxDQUFDLFVBQVUsS0FBSyxPQUFPO0FBQ3pCLGFBQUssVUFBVSxLQUFLLGdCQUFnQixHQUFHLEtBQUssSUFBSTtBQUNoRDtBQUFBLE1BQ0Y7QUFFQSxVQUFJLGNBQWMsS0FBSztBQUVyQixjQUFNLFdBQVcsS0FBSyxJQUFJLElBQUksY0FBYyxPQUFPLEVBQUU7QUFDckQsY0FBTSxXQUFXLE1BQU0sV0FBVztBQUNsQyxjQUFNLFlBQVksTUFBTSxXQUFXO0FBQ25DLGFBQUssY0FBYyxLQUFLLFlBQVksS0FBSyxLQUFLO0FBQzlDLGNBQU0sUUFBUSxPQUFPLE9BQU8sS0FBSyxJQUFJLEtBQUssVUFBVTtBQUNwRCxjQUFNLGNBQWMsUUFBUSxXQUFXLFFBQVE7QUFFL0MsYUFBSyxTQUFTLE9BQU87QUFDckIsYUFBSyxTQUFTLFVBQVUsZ0JBQWdCLFVBQVUsS0FBSyxJQUFJO0FBQzNELGFBQUssVUFBVSxLQUFLLGdCQUFnQixZQUFZLEtBQUssSUFBSTtBQUFBLE1BQzNELFdBQVcsY0FBYyxJQUFJO0FBRTNCLGNBQU0sV0FBVyxLQUFLLElBQUksSUFBSSxLQUFLLGVBQWUsRUFBRTtBQUNwRCxhQUFLLGNBQWMsTUFBTSxNQUFNLFdBQVcsS0FBTyxLQUFLLEtBQUs7QUFDM0QsY0FBTSxPQUFPLEtBQUssSUFBSSxLQUFLLFVBQVUsSUFBSSxJQUFJLElBQUk7QUFDakQsY0FBTSxPQUFPLE1BQU0sV0FBVztBQUM5QixhQUFLLFNBQVMsT0FBTztBQUNyQixhQUFLLFNBQVMsVUFBVSxnQkFBZ0IsTUFBTSxLQUFLLElBQUk7QUFDdkQsYUFBSyxVQUFVLEtBQUssaUJBQWlCLE9BQU8sV0FBVyxRQUFRLE1BQU0sS0FBSyxJQUFJO0FBQUEsTUFDaEYsT0FBTztBQUNMLGFBQUssVUFBVSxLQUFLLGdCQUFnQixHQUFHLEtBQUssSUFBSTtBQUFBLE1BQ2xEO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBQ3JLQSxzQkFBbUI7QUF1Q1osTUFBTSxlQUFOLGNBQTJCLGNBQUFDLFFBQU8sTUFBTTtBQUFBLElBQ3JDO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQTtBQUFBLElBR0EsS0FBSztBQUFBLElBQ0wsU0FBUztBQUFBLElBQ1QsUUFBUTtBQUFBLElBQ1IsWUFBWTtBQUFBO0FBQUEsSUFHWjtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUE7QUFBQSxJQUdBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBLGVBQTJDLENBQUM7QUFBQTtBQUFBLElBRzVDO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBLGtCQUFrQjtBQUFBLElBQ2xCLFFBQVE7QUFBQSxJQUNSLFFBQVE7QUFBQTtBQUFBLElBR1Isa0JBQWtCO0FBQUEsSUFDbEIsaUJBQWlCO0FBQUEsSUFDakIsV0FBd0UsQ0FBQztBQUFBLElBQ3pFLGNBQTRCLENBQUM7QUFBQSxJQUM3QixTQUEwQixDQUFDO0FBQUEsSUFDM0IsUUFBd0IsQ0FBQztBQUFBLElBQ3pCLGdCQUFxQyxDQUFDO0FBQUEsSUFDdEMsZ0JBQWdCO0FBQUEsSUFDaEIsZUFBZTtBQUFBLElBRXZCLGNBQWM7QUFDWixZQUFNLGNBQWM7QUFBQSxJQUN0QjtBQUFBLElBRU8sWUFBWSxLQUFvQixPQUFxQixTQUE0QjtBQUN0RixXQUFLLE1BQU07QUFDWCxXQUFLLFFBQVE7QUFDYixXQUFLLGVBQWU7QUFBQSxJQUN0QjtBQUFBLElBRU8sVUFBZ0I7QUFDckIsV0FBSyxLQUFLLE1BQU0sV0FBVyxzQ0FBc0M7QUFDakUsV0FBSyxLQUFLLE1BQU0sa0JBQWtCLDRCQUE0QjtBQUM5RCxXQUFLLEtBQUssWUFBWSxnQkFBZ0IsdUNBQXVDO0FBQUEsUUFDM0UsWUFBWTtBQUFBLFFBQ1osYUFBYTtBQUFBLE1BQ2YsQ0FBQztBQUNELFdBQUssS0FBSyxNQUFNLGFBQWEsOEJBQThCO0FBQzNELFdBQUssS0FBSyxNQUFNLGlCQUFpQixrQ0FBa0M7QUFDbkUsV0FBSyxLQUFLLE1BQU0sZUFBZSxnQ0FBZ0M7QUFDL0QsV0FBSyxLQUFLLE1BQU0sbUJBQW1CLG9DQUFvQztBQUN2RSxXQUFLLEtBQUssTUFBTSxnQkFBZ0IsaUNBQWlDO0FBQ2pFLFdBQUssS0FBSyxNQUFNLFlBQVksNkJBQTZCO0FBQUEsSUFDM0Q7QUFBQSxJQUVPLFNBQWU7QUFDcEIsV0FBSyxrQkFBa0I7QUFDdkIsV0FBSyxTQUFTLENBQUM7QUFDZixXQUFLLFFBQVEsQ0FBQztBQUNkLFdBQUssZ0JBQWdCLENBQUM7QUFDdEIsV0FBSyxlQUFlLENBQUM7QUFHckIsV0FBSyxXQUFXLENBQUM7QUFDakIsZUFBUyxJQUFJLEdBQUcsSUFBSSxJQUFJLEtBQUs7QUFDM0IsYUFBSyxTQUFTLEtBQUs7QUFBQSxVQUNqQixLQUFNLElBQUksS0FBSyxNQUFNLE1BQU87QUFBQSxVQUM1QixLQUFNLElBQUksS0FBSyxLQUFLLEtBQU07QUFBQSxVQUMxQixHQUFHLElBQUssSUFBSSxJQUFLO0FBQUEsVUFDakIsT0FBTyxJQUFJO0FBQUEsUUFDYixDQUFDO0FBQUEsTUFDSDtBQUdBLFdBQUssY0FBYyxDQUFDO0FBQ3BCLGVBQVMsSUFBSSxHQUFHLElBQUksSUFBSSxLQUFLO0FBQzNCLGFBQUssWUFBWSxLQUFLO0FBQUEsVUFDcEIsR0FBRyxLQUFLLE9BQU8sSUFBSTtBQUFBLFVBQ25CLEdBQUcsS0FBSyxPQUFPLElBQUk7QUFBQSxVQUNuQixLQUFLLEtBQUssS0FBSyxPQUFPLElBQUk7QUFBQSxVQUMxQixPQUFPLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFBQSxVQUM3QixPQUFPLE9BQU8sS0FBSyxPQUFPLElBQUk7QUFBQSxRQUNoQyxDQUFDO0FBQUEsTUFDSDtBQUdBLFdBQUssVUFBVSxLQUFLLElBQUksTUFBTSxHQUFHLEdBQUcsU0FBUyxFQUFFLFVBQVUsS0FBSyxHQUFHLEVBQUUsU0FBUyxDQUFDO0FBQzdFLFdBQUssYUFBYSxLQUFLLElBQUksU0FBUyxFQUFFLFNBQVMsQ0FBQztBQUNoRCxXQUFLLGlCQUFpQixLQUFLLElBQUksU0FBUyxFQUFFLFNBQVMsQ0FBQztBQUdwRCxXQUFLLFVBQVUsS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLGFBQWEsRUFBRSxVQUFVLE1BQU0sR0FBRyxFQUFFLFNBQVMsQ0FBQztBQUNsRixXQUFLLFdBQVcsS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLGFBQWEsRUFBRSxVQUFVLE1BQU0sR0FBRyxFQUFFLFNBQVMsSUFBSSxFQUFFLFNBQVMsQ0FBQztBQUdsRyxXQUFLLG1CQUFtQixLQUFLLElBQUksU0FBUyxFQUFFLFNBQVMsQ0FBQztBQUd0RCxXQUFLLGdCQUFnQixLQUFLLElBQUksTUFBTSxHQUFHLEdBQUcsVUFBVSxFQUFFLFVBQVUsS0FBSyxDQUFDLEVBQUUsU0FBUyxDQUFDO0FBQ2xGLFdBQUssZUFBZSxLQUFLLElBQUksTUFBTSxHQUFHLEdBQUcsY0FBYyxFQUFFLFVBQVUsS0FBSyxDQUFDLEVBQUUsU0FBUyxDQUFDO0FBQ3JGLFdBQUssZ0JBQWdCLEtBQUssSUFBSSxNQUFNLEdBQUcsR0FBRyxpQkFBaUIsRUFBRSxVQUFVLEtBQUssQ0FBQyxFQUFFLFNBQVMsQ0FBQztBQUd6RixlQUFTLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSztBQUMxQixjQUFNLElBQUksS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLFdBQVcsRUFBRSxVQUFVLEtBQUssQ0FBQyxFQUFFLFNBQVMsQ0FBQztBQUN4RSxhQUFLLGFBQWEsS0FBSyxDQUFDO0FBQUEsTUFDMUI7QUFHQSxVQUFJLENBQUMsS0FBSyxNQUFNLE9BQU8sbUJBQW1CLEdBQUc7QUFDM0MsYUFBSyxNQUFNLE9BQU87QUFBQSxVQUNoQixLQUFLO0FBQUEsVUFDTCxRQUFRLEtBQUssTUFBTSxxQkFBcUIsZ0JBQWdCLEVBQUUsT0FBTyxHQUFHLEtBQUssR0FBRyxDQUFDO0FBQUEsVUFDN0UsV0FBVztBQUFBLFVBQ1gsUUFBUTtBQUFBLFFBQ1YsQ0FBQztBQUFBLE1BQ0g7QUFDQSxXQUFLLGdCQUFnQixLQUFLLElBQUksT0FBTyxHQUFHLEdBQUcsZ0JBQWdCLENBQUMsRUFBRSxVQUFVLEtBQUssQ0FBQyxFQUFFLFNBQVMsQ0FBQztBQUMxRixXQUFLLGNBQWMsS0FBSyxtQkFBbUI7QUFHM0MsV0FBSyxvQkFBb0IsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLEVBQUU7QUFDeEQsV0FBSyxrQkFBa0IsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLEVBQUU7QUFHdEQsV0FBSyxZQUFZLEtBQUssSUFDbkIsTUFBTSxHQUFHLEdBQUcsZUFBZSxFQUMzQixVQUFVLEtBQUssR0FBRyxFQUNsQixTQUFTLEVBQUUsRUFDWCxlQUFlLEVBQUUsZUFBZSxLQUFLLENBQUM7QUFFekMsV0FBSyxZQUFZLEtBQUssSUFDbkIsS0FBSyxHQUFHLEdBQUcsaUJBQWlCO0FBQUEsUUFDM0IsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsV0FBVztBQUFBLFFBQ1gsT0FBTztBQUFBLFFBQ1AsT0FBTztBQUFBLFFBQ1AsUUFBUTtBQUFBLFFBQ1IsaUJBQWlCO0FBQUEsTUFDbkIsQ0FBQyxFQUNBLFVBQVUsS0FBSyxDQUFDLEVBQ2hCLFNBQVMsRUFBRTtBQUVkLFdBQUssWUFBWSxLQUFLLElBQ25CLE1BQU0sR0FBRyxHQUFHLGVBQWUsRUFDM0IsVUFBVSxLQUFLLEdBQUcsRUFDbEIsU0FBUyxFQUFFLEVBQ1gsV0FBVyxLQUFLO0FBRW5CLFdBQUssY0FBYztBQUVuQixXQUFLLE9BQU8sS0FBSyxNQUFNLE9BQU8sS0FBSyxNQUFNLE1BQU07QUFDL0MsWUFBTSxXQUFXLENBQUMsYUFBa0M7QUFDbEQsYUFBSyxPQUFPLFNBQVMsT0FBTyxTQUFTLE1BQU07QUFBQSxNQUM3QztBQUNBLFdBQUssTUFBTSxHQUFHLFVBQVUsUUFBUTtBQUNoQyxXQUFLLE9BQU8sS0FBSyxZQUFZLE1BQU07QUFDakMsYUFBSyxNQUFNLElBQUksVUFBVSxRQUFRO0FBQUEsTUFDbkMsQ0FBQztBQUVELFdBQUssZUFBZTtBQUFBLElBQ3RCO0FBQUEsSUFFUSxnQkFBc0I7QUFDNUIsV0FBSyxVQUFVLEdBQUcsZUFBZSxDQUFDLFlBQWtDO0FBQ2xFLFlBQUksQ0FBQyxLQUFLLE9BQU8sS0FBSyxJQUFJLE1BQU0sV0FBVyxVQUFXO0FBQ3RELGFBQUssT0FBTyxPQUFPO0FBQ25CLGFBQUssT0FBTyxRQUFRLFNBQVMsSUFBSTtBQUNqQyxhQUFLLGtCQUFrQjtBQUN2QixhQUFLLFVBQVUsV0FBVyxJQUFJLEVBQUUsWUFBWSxRQUFRLEdBQUcsUUFBUSxDQUFDLEVBQUUsU0FBUyxPQUFPLEtBQUssU0FBUztBQUFBLE1BQ2xHLENBQUM7QUFFRCxXQUFLLE1BQU0sR0FBRyxlQUFlLENBQUMsWUFBa0M7QUFDOUQsWUFBSSxLQUFLLGlCQUFpQjtBQUN4QixlQUFLLFVBQVUsWUFBWSxRQUFRLEdBQUcsUUFBUSxDQUFDO0FBQUEsUUFDakQ7QUFBQSxNQUNGLENBQUM7QUFFRCxZQUFNLFVBQVUsQ0FBQyxZQUFrQztBQUNqRCxZQUFJLENBQUMsS0FBSyxnQkFBaUI7QUFDM0IsYUFBSyxrQkFBa0I7QUFDdkIsYUFBSyxVQUFVLFdBQVcsS0FBSztBQUMvQixhQUFLLFVBQVUsUUFBUSxHQUFHLFFBQVEsQ0FBQztBQUFBLE1BQ3JDO0FBRUEsV0FBSyxNQUFNLEdBQUcsYUFBYSxPQUFPO0FBQ2xDLFdBQUssTUFBTSxHQUFHLG9CQUFvQixPQUFPO0FBQUEsSUFDM0M7QUFBQSxJQUVRLGlCQUFpQixPQUE4QztBQUNyRSxZQUFNLElBQUksS0FBSyxRQUFRLE1BQU07QUFDN0IsYUFBTztBQUFBLFFBQ0wsR0FBRyxLQUFLLEtBQUssS0FBSyxJQUFJLE1BQU0sS0FBSyxJQUFJO0FBQUEsUUFDckMsR0FBRyxLQUFLLFNBQVMsS0FBSyxJQUFJLE1BQU0sS0FBSyxJQUFJO0FBQUEsTUFDM0M7QUFBQSxJQUNGO0FBQUEsSUFFUSxVQUFVLElBQVksSUFBa0I7QUFDOUMsVUFBSSxDQUFDLEtBQUssT0FBTyxLQUFLLElBQUksTUFBTSxXQUFXLFVBQVc7QUFDdEQsWUFBTSxZQUFZLEtBQUssSUFBSSxJQUFJLEtBQUssS0FBSyxTQUFTO0FBQ2xELFVBQUksWUFBZ0M7QUFDcEMsVUFBSSxXQUFXO0FBRWYsaUJBQVcsU0FBUyxLQUFLLElBQUksTUFBTSxRQUFRO0FBQ3pDLGNBQU0sTUFBTSxLQUFLLGlCQUFpQixLQUFLO0FBQ3ZDLGNBQU0sSUFBSSxjQUFBQSxRQUFPLEtBQUssU0FBUyxRQUFRLElBQUksSUFBSSxJQUFJLEdBQUcsSUFBSSxDQUFDO0FBQzNELFlBQUksSUFBSSxVQUFVO0FBQ2hCLHFCQUFXO0FBQ1gsc0JBQVk7QUFBQSxRQUNkO0FBQUEsTUFDRjtBQUVBLFVBQUksV0FBVztBQUNiLGNBQU0sTUFBTSxLQUFLLGlCQUFpQixTQUFTO0FBQzNDLGFBQUssY0FBYyxLQUFLO0FBQUEsVUFDdEIsT0FBTyxVQUFVO0FBQUEsVUFDakIsWUFBWSxVQUFVO0FBQUEsVUFDdEIsT0FBTztBQUFBLFFBQ1QsQ0FBQztBQUVELGlCQUFTLElBQUksR0FBRyxJQUFJLElBQUksS0FBSztBQUMzQixnQkFBTSxNQUFPLEtBQUssS0FBSyxJQUFJLElBQUs7QUFDaEMsZ0JBQU0sTUFBTSxLQUFLLEtBQUssT0FBTyxJQUFJO0FBQ2pDLGVBQUssTUFBTSxLQUFLO0FBQUEsWUFDZCxHQUFHLElBQUk7QUFBQSxZQUNQLEdBQUcsSUFBSTtBQUFBLFlBQ1AsSUFBSSxLQUFLLElBQUksR0FBRyxJQUFJO0FBQUEsWUFDcEIsSUFBSSxLQUFLLElBQUksR0FBRyxJQUFJO0FBQUEsWUFDcEIsTUFBTTtBQUFBLFlBQ04sU0FBUztBQUFBLFlBQ1QsT0FBTyxJQUFJLE1BQU0sSUFBSSxVQUFXO0FBQUEsWUFDaEMsUUFBUSxJQUFJLEtBQUs7QUFBQSxVQUNuQixDQUFDO0FBQUEsUUFDSDtBQUNBLGFBQUssSUFBSSxVQUFVLFVBQVUsRUFBRTtBQUMvQixhQUFLLE9BQU8sUUFBUSxTQUFTLEdBQUc7QUFDaEMsWUFBSSxPQUFPLGNBQWMsZUFBZSxVQUFVLFNBQVM7QUFDekQsb0JBQVUsUUFBUSxFQUFFO0FBQUEsUUFDdEI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRU8sbUJBQXlCO0FBQzlCLFlBQU0sS0FBSyxLQUFLLGNBQWM7QUFDOUIsWUFBTSxLQUFLLEtBQUssY0FBYyxJQUFJLEtBQUssS0FBSztBQUM1QyxlQUFTLElBQUksR0FBRyxJQUFJLElBQUksS0FBSztBQUMzQixhQUFLLE1BQU0sS0FBSztBQUFBLFVBQ2QsR0FBRyxNQUFNLEtBQUssT0FBTyxJQUFJLE9BQU8sS0FBSyxLQUFLO0FBQUEsVUFDMUMsR0FBRyxNQUFNLEtBQUssT0FBTyxJQUFJLE9BQU8sS0FBSyxLQUFLO0FBQUEsVUFDMUMsS0FBSyxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQUEsVUFDNUIsSUFBSSxNQUFNLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDMUIsTUFBTTtBQUFBLFVBQ04sU0FBUztBQUFBLFVBQ1QsT0FBTztBQUFBLFVBQ1AsU0FBUyxJQUFJLEtBQUssT0FBTyxJQUFJLEtBQUssS0FBSztBQUFBLFFBQ3pDLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRjtBQUFBLElBRU8saUJBQXVCO0FBQzVCLFlBQU0sS0FBSyxLQUFLO0FBQ2hCLFlBQU0sS0FBSyxLQUFLLFNBQVMsS0FBSyxRQUFRO0FBQ3RDLGVBQVMsSUFBSSxHQUFHLElBQUksSUFBSSxLQUFLO0FBQzNCLGFBQUssTUFBTSxLQUFLO0FBQUEsVUFDZCxHQUFHLE1BQU0sS0FBSyxPQUFPLElBQUksT0FBTyxLQUFLLEtBQUs7QUFBQSxVQUMxQyxHQUFHO0FBQUEsVUFDSCxLQUFLLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxVQUM1QixJQUFJLE9BQU8sS0FBSyxPQUFPLElBQUk7QUFBQSxVQUMzQixNQUFNO0FBQUEsVUFDTixTQUFTO0FBQUEsVUFDVCxPQUFPO0FBQUEsVUFDUCxTQUFTLElBQUksS0FBSyxPQUFPLElBQUksS0FBSyxLQUFLO0FBQUEsUUFDekMsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGO0FBQUEsSUFFUSxPQUFPLEdBQVcsR0FBaUI7QUFFekMsWUFBTSxVQUFVLEtBQUssSUFBSSxJQUFJLE1BQU0sSUFBSSxJQUFJO0FBQzNDLFdBQUssUUFBUSxZQUFZLElBQUksS0FBSyxJQUFJLEdBQUcsRUFBRSxTQUFTLE9BQU87QUFHM0QsWUFBTSxVQUFVLEtBQUssT0FBTyxLQUFLO0FBQ2pDLFlBQU0sVUFBVSxVQUFVLEtBQUs7QUFDL0IsWUFBTSxhQUFhLFVBQVUsS0FBSztBQUNsQyxZQUFNLFlBQVksVUFBVSxLQUFLO0FBRWpDLFlBQU0sU0FBUyxLQUFLLElBQUksS0FBSyxJQUFJLFVBQVUsVUFBVTtBQUNyRCxZQUFNLFNBQVMsS0FBSyxJQUFJLEtBQUssSUFBSSxZQUFZLEVBQUU7QUFHL0MsV0FBSyxLQUFLLEtBQUssSUFBSSxJQUFJLE9BQU8sSUFBSSxhQUFhLE1BQU0sQ0FBQztBQUN0RCxXQUFLLFFBQVEsS0FBSyxJQUFJLFNBQVMsS0FBTSxTQUFTLE1BQU0sR0FBRztBQUN2RCxXQUFLLFNBQVMsVUFBVSxTQUFTO0FBQ2pDLFdBQUssWUFBWSxLQUFLLElBQUksTUFBTSxLQUFLLFFBQVEsR0FBRztBQUdoRCxZQUFNLElBQUksS0FBSztBQUdmLFdBQUssY0FBYyxZQUFZLEtBQUssS0FBSyxLQUFLLFFBQVEsTUFBTSxLQUFLLFNBQVMsSUFBSSxDQUFDLEVBQUUsU0FBUyxPQUFPLENBQUM7QUFHbEcsV0FBSyxjQUFjLFlBQVksS0FBSyxLQUFLLEtBQUssUUFBUSxNQUFNLEtBQUssU0FBUyxJQUFJLENBQUMsRUFBRSxTQUFTLE9BQU8sQ0FBQztBQUdsRyxXQUFLLGNBQWMsWUFBWSxLQUFLLEtBQUssS0FBSyxRQUFRLE1BQU0sS0FBSyxTQUFTLElBQUksQ0FBQyxFQUFFLFNBQVMsT0FBTyxDQUFDO0FBR2xHLFlBQU0sZUFBZSxDQUFDLE1BQU0sTUFBTSxHQUFJO0FBQ3RDLFdBQUssYUFBYSxRQUFRLENBQUMsR0FBRyxRQUFRO0FBQ3BDLFVBQUUsWUFBWSxLQUFLLEtBQUssS0FBSyxRQUFRLGFBQWEsR0FBRyxHQUFHLEtBQUssU0FBUyxJQUFJLENBQUMsRUFBRSxTQUFTLE9BQU8sQ0FBQztBQUFBLE1BQ2hHLENBQUM7QUFHRCxXQUFLLGFBQWEsWUFBWSxLQUFLLEtBQUssS0FBSyxRQUFRLE1BQU0sS0FBSyxTQUFTLElBQUksQ0FBQyxFQUFFLFNBQVMsT0FBTyxDQUFDO0FBR2pHLFdBQUssUUFBUSxLQUFLLEtBQUssS0FBSyxRQUFRO0FBQ3BDLFdBQUssUUFBUSxLQUFLLFNBQVMsTUFBTTtBQUNqQyxXQUFLLFVBQVUsWUFBWSxLQUFLLE9BQU8sS0FBSyxLQUFLLEVBQUUsU0FBUyxPQUFPLENBQUM7QUFDcEUsV0FBSyxVQUNGLFlBQVksS0FBSyxPQUFPLEtBQUssUUFBUSxLQUFLLENBQUMsRUFDM0MsWUFBWSxHQUFHLEtBQUssSUFBSSxJQUFJLEtBQUssTUFBTSxLQUFLLENBQUMsQ0FBQyxDQUFDLElBQUk7QUFHdEQsV0FBSyxRQUFRLFNBQVMsT0FBTyxDQUFDO0FBQzlCLFdBQUssU0FBUyxTQUFTLE9BQU8sQ0FBQztBQUMvQixXQUFLLDBCQUEwQjtBQUFBLElBQ2pDO0FBQUEsSUFFUSw0QkFBa0M7QUFDeEMsWUFBTSxJQUFJLEtBQUs7QUFDZixZQUFNLE9BQU8sS0FBSyxTQUFTLEtBQUs7QUFFaEMsWUFBTSxTQUFTLE9BQU8sS0FBSyxrQkFBa0IsUUFBUSxLQUFLO0FBQzFELFdBQUssUUFBUSxZQUFZLEtBQUssS0FBSyxLQUFLLFFBQVEsT0FBTyxRQUFRLE1BQU0sSUFBSTtBQUN6RSxXQUFLLFNBQVMsWUFBWSxLQUFLLEtBQUssS0FBSyxRQUFRLE9BQU8sUUFBUSxNQUFNLElBQUk7QUFBQSxJQUM1RTtBQUFBLElBRU8sT0FBTyxPQUFlLE9BQXFCO0FBQ2hELFVBQUksQ0FBQyxLQUFLLElBQUs7QUFDZixZQUFNLEtBQUssS0FBSyxJQUFJLFFBQVEsS0FBTSxJQUFJO0FBQ3RDLFlBQU0sS0FBSyxLQUFLLElBQUk7QUFHcEIsWUFBTSxlQUFlLEdBQUcsY0FBYztBQUN0QyxXQUFLLG9CQUFvQixlQUFlLEtBQUssbUJBQW1CLEtBQUssSUFBSSxHQUFHLEtBQUssQ0FBQztBQUNsRixXQUFLLDBCQUEwQjtBQUUvQixXQUFLLGtCQUFrQjtBQUd2QixXQUFLLGdCQUFnQjtBQUNyQixVQUFJLEtBQUssZ0JBQWdCLE1BQU07QUFDN0IsYUFBSyxlQUFlO0FBQ3BCLFlBQUksR0FBRyxhQUFhLEdBQUcsV0FBVyxXQUFXO0FBQzNDLGVBQUssaUJBQWlCO0FBQUEsUUFDeEI7QUFDQSxZQUFJLEdBQUcsV0FBVyxHQUFHLFdBQVcsV0FBVztBQUN6QyxlQUFLLGVBQWU7QUFBQSxRQUN0QjtBQUNBLFlBQUksR0FBRyxZQUFZLEdBQUcsV0FBVyxXQUFXO0FBQzFDLGVBQUssTUFBTSxLQUFLO0FBQUEsWUFDZCxHQUFHLEtBQUssYUFBYSxLQUFLLEtBQUssT0FBTyxJQUFJLE9BQU8sS0FBSyxLQUFLO0FBQUEsWUFDM0QsR0FBRyxLQUFLLGFBQWEsSUFBSSxLQUFLLEtBQUs7QUFBQSxZQUNuQyxLQUFLLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxZQUM1QixJQUFJLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFBQSxZQUMxQixNQUFNO0FBQUEsWUFDTixTQUFTO0FBQUEsWUFDVCxPQUFPO0FBQUEsWUFDUCxTQUFTLE1BQU0sS0FBSyxPQUFPLElBQUksS0FBSyxLQUFLO0FBQUEsVUFDM0MsQ0FBQztBQUFBLFFBQ0g7QUFBQSxNQUNGO0FBR0EsVUFBSSxHQUFHLE9BQU8sU0FBUyxLQUFLLEdBQUcsV0FBVyxXQUFXO0FBQ25ELGFBQUssaUJBQWlCO0FBQ3RCLFlBQUksS0FBSyxpQkFBaUIsUUFBUSxLQUFLLE9BQU8sU0FBUyxJQUFJO0FBQ3pELGVBQUssZ0JBQWdCO0FBQ3JCLGdCQUFNLFFBQVEsS0FBSyxhQUFhLEtBQUssTUFBTSxLQUFLLE9BQU8sSUFBSSxLQUFLLGFBQWEsTUFBTSxDQUFDO0FBQ3BGLGdCQUFNLFFBQVEsR0FBRyxPQUFPLEtBQUssTUFBTSxLQUFLLE9BQU8sSUFBSSxHQUFHLE9BQU8sTUFBTSxDQUFDO0FBQ3BFLGVBQUssT0FBTyxLQUFLO0FBQUEsWUFDZixHQUFHLE1BQU0sS0FBSyxLQUFLLE9BQU8sSUFBSSxPQUFPLEtBQUssS0FBSztBQUFBLFlBQy9DLEdBQUcsTUFBTSxJQUFJLEtBQUssS0FBSztBQUFBLFlBQ3ZCLGVBQWUsTUFBTTtBQUFBLFlBQ3JCLFFBQVEsS0FBSyxLQUFLLE9BQU8sSUFBSSxNQUFNLEtBQUs7QUFBQSxZQUN4QyxPQUFPLElBQUksS0FBSyxPQUFPLElBQUksT0FBTyxLQUFLO0FBQUEsWUFDdkMsT0FBTyxLQUFLLE9BQU8sSUFBSSxLQUFLLEtBQUs7QUFBQSxVQUNuQyxDQUFDO0FBQUEsUUFDSDtBQUFBLE1BQ0Y7QUFHQSxlQUFTLElBQUksS0FBSyxPQUFPLFNBQVMsR0FBRyxLQUFLLEdBQUcsS0FBSztBQUNoRCxjQUFNLEtBQUssS0FBSyxPQUFPLENBQUM7QUFDeEIsY0FBTSxTQUFTLEdBQUcsT0FBTyxLQUFLLENBQUMsTUFBTSxFQUFFLE9BQU8sR0FBRyxhQUFhO0FBQzlELFlBQUksQ0FBQyxRQUFRO0FBQ1gsZUFBSyxPQUFPLE9BQU8sR0FBRyxDQUFDO0FBQ3ZCO0FBQUEsUUFDRjtBQUNBLGNBQU0sTUFBTSxLQUFLLGlCQUFpQixNQUFNO0FBQ3hDLGNBQU0sS0FBSyxJQUFJLElBQUksR0FBRztBQUN0QixjQUFNLEtBQUssSUFBSSxJQUFJLEdBQUc7QUFDdEIsY0FBTSxPQUFPLEtBQUssTUFBTSxJQUFJLEVBQUU7QUFDOUIsWUFBSSxPQUFPLEtBQUssS0FBSyxXQUFXO0FBQzlCLGVBQUssT0FBTyxPQUFPLEdBQUcsQ0FBQztBQUFBLFFBQ3pCLE9BQU87QUFDTCxhQUFHLFNBQVMsS0FBSztBQUNqQixhQUFHLEtBQU0sS0FBSyxPQUFRLEdBQUcsUUFBUSxLQUFLLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxLQUFLO0FBQ2hFLGFBQUcsS0FBTSxLQUFLLE9BQVEsR0FBRyxRQUFRO0FBQUEsUUFDbkM7QUFBQSxNQUNGO0FBR0EsZUFBUyxJQUFJLEtBQUssTUFBTSxTQUFTLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFDL0MsY0FBTSxJQUFJLEtBQUssTUFBTSxDQUFDO0FBQ3RCLFVBQUUsS0FBSyxFQUFFLEtBQUs7QUFDZCxVQUFFLEtBQUssRUFBRSxLQUFLO0FBQ2QsVUFBRSxRQUFRO0FBQ1YsWUFBSSxFQUFFLFFBQVEsRUFBRyxNQUFLLE1BQU0sT0FBTyxHQUFHLENBQUM7QUFBQSxNQUN6QztBQUdBLGVBQVMsSUFBSSxLQUFLLGNBQWMsU0FBUyxHQUFHLEtBQUssR0FBRyxLQUFLO0FBQ3ZELGFBQUssY0FBYyxDQUFDLEVBQUUsU0FBUyxLQUFLO0FBQ3BDLFlBQUksS0FBSyxjQUFjLENBQUMsRUFBRSxTQUFTLEVBQUcsTUFBSyxjQUFjLE9BQU8sR0FBRyxDQUFDO0FBQUEsTUFDdEU7QUFHQSxVQUFJLEdBQUcsT0FBTyxTQUFTLEtBQUssR0FBRyxXQUFXLFdBQVc7QUFDbkQsY0FBTSxRQUFRLElBQUksT0FBTyxLQUFLLElBQUksS0FBSyxpQkFBaUIsQ0FBQztBQUN6RCxhQUFLLFVBQVUsU0FBUyxPQUFPLEtBQUssWUFBWSxLQUFLO0FBQ3JELGFBQUssVUFBVSxTQUFTLFNBQVM7QUFBQSxNQUNuQyxPQUFPO0FBQ0wsYUFBSyxVQUFVLFNBQVMsT0FBTyxLQUFLLFNBQVM7QUFDN0MsYUFBSyxVQUFVLFNBQVMsU0FBUztBQUFBLE1BQ25DO0FBR0EsVUFBSSxHQUFHLFVBQVU7QUFDZixhQUFLLGFBQWEsUUFBUSxRQUFRO0FBQUEsTUFDcEMsT0FBTztBQUNMLGFBQUssYUFBYSxVQUFVO0FBQUEsTUFDOUI7QUFFQSxXQUFLLGtCQUFrQixFQUFFO0FBQ3pCLFdBQUssZUFBZTtBQUNwQixXQUFLLGdCQUFnQjtBQUFBLElBQ3ZCO0FBQUEsSUFFUSxrQkFBa0IsSUFBa0I7QUFDMUMsWUFBTSxJQUFJLEtBQUssTUFBTTtBQUNyQixZQUFNLElBQUksS0FBSyxNQUFNO0FBQ3JCLFlBQU0sS0FBSyxLQUFLLElBQUk7QUFFcEIsV0FBSyxXQUFXLE1BQU07QUFDdEIsV0FBSyxlQUFlLE1BQU07QUFHMUIsVUFBSSxHQUFHLGNBQWMsTUFBTTtBQUN6QixhQUFLLFdBQVcsVUFBVSxRQUFVLEdBQUcsY0FBYyxJQUFJO0FBQ3pELGFBQUssV0FBVyxTQUFTLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFFbkMsWUFBSSxHQUFHLGNBQWMsS0FBSztBQUN4QixxQkFBVyxRQUFRLEtBQUssVUFBVTtBQUNoQyxrQkFBTSxVQUFVLE9BQU8sT0FBTyxLQUFLLElBQUksS0FBSyxpQkFBaUIsTUFBTSxLQUFLLEtBQUs7QUFDN0UsaUJBQUssV0FBVyxVQUFVLFdBQVcsR0FBRyxjQUFjLFFBQVEsVUFBVSxHQUFHO0FBQzNFLGlCQUFLLFdBQVcsV0FBVyxLQUFLLEtBQUssR0FBRyxLQUFLLEtBQUssR0FBRyxLQUFLLENBQUM7QUFBQSxVQUM3RDtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBR0EsVUFBSSxHQUFHLFlBQVksU0FBUztBQUMxQixhQUFLLFdBQVcsVUFBVSxVQUFVLElBQUk7QUFDeEMsYUFBSyxXQUFXLFNBQVMsR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUFBLE1BQ3JDO0FBR0EsVUFBSSxHQUFHLGlCQUFpQixNQUFNO0FBQzVCLGFBQUssV0FBVyxVQUFVLFVBQVUsR0FBRyxpQkFBaUIsSUFBSTtBQUM1RCxhQUFLLFdBQVcsU0FBUyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBRW5DLGFBQUssZUFBZSxVQUFVLEdBQUcsVUFBVSxHQUFHLGlCQUFpQixJQUFJO0FBQ25FLG1CQUFXLEtBQUssS0FBSyxhQUFhO0FBQ2hDLFlBQUUsS0FBSyxFQUFFLFNBQVMsTUFBTSxHQUFHLGlCQUFpQixPQUFPO0FBQ25ELFlBQUUsS0FBSyxLQUFLO0FBQ1osY0FBSSxFQUFFLElBQUksQ0FBQyxFQUFFLEtBQUs7QUFDaEIsY0FBRSxJQUFJLElBQUksS0FBSyxPQUFPLElBQUk7QUFDMUIsY0FBRSxJQUFJLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDeEI7QUFDQSxjQUFJLEVBQUUsSUFBSSxFQUFHLEdBQUUsSUFBSTtBQUNuQixlQUFLLGVBQWUsVUFBVTtBQUM5QixlQUFLLGVBQWUsT0FBTyxFQUFFLEdBQUcsRUFBRSxDQUFDO0FBQ25DLGVBQUssZUFBZSxPQUFPLEVBQUUsSUFBSSxFQUFFLEtBQUssRUFBRSxJQUFJLENBQUM7QUFDL0MsZUFBSyxlQUFlLFdBQVc7QUFBQSxRQUNqQztBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxpQkFBdUI7QUFDN0IsWUFBTSxJQUFJLEtBQUs7QUFDZixZQUFNLEtBQUssS0FBSyxJQUFJO0FBQ3BCLFlBQU0sSUFBSSxLQUFLO0FBQ2YsUUFBRSxNQUFNO0FBR1IsWUFBTSxTQUFTLEdBQUcsUUFBUTtBQUMxQixZQUFNLFFBQVEsR0FBRyxRQUFRLE9BQU8sR0FBRztBQUNuQyxVQUFJLFVBQVU7QUFDZCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxRQUFRO0FBQ1Ysa0JBQVU7QUFDVixvQkFBWTtBQUFBLE1BQ2QsV0FBVyxPQUFPO0FBQ2hCLGtCQUFVO0FBQ1Ysb0JBQVk7QUFBQSxNQUNkO0FBRUEsUUFBRSxVQUFVLFNBQVMsU0FBUztBQUM5QixRQUFFLFVBQVU7QUFDWixRQUFFLElBQUksS0FBSyxJQUFJLEtBQUssUUFBUSxLQUFLLE9BQU8sS0FBSyxJQUFJLEtBQUssS0FBSyxHQUFHLEtBQUs7QUFDbkUsUUFBRSxVQUFVO0FBQ1osUUFBRSxTQUFTO0FBR1gsVUFBSSxHQUFHLGlCQUFpQixpQkFBaUIsR0FBRyxpQkFBaUIsY0FBYztBQUN6RSxjQUFNLFFBQVEsT0FBTyxRQUFRLE1BQU0sTUFBTSxLQUFLLElBQUksS0FBSyxpQkFBaUIsRUFBRTtBQUMxRSxVQUFFLFVBQVUsVUFBVSxLQUFLO0FBQzNCLFVBQUUsVUFBVTtBQUNaLFVBQUUsSUFBSSxLQUFLLElBQUksS0FBSyxRQUFRLEtBQUssUUFBUSxNQUFNLEtBQUssSUFBSSxLQUFLLEtBQUssR0FBRyxLQUFLO0FBQzFFLFVBQUUsVUFBVTtBQUNaLFVBQUUsU0FBUztBQUFBLE1BQ2I7QUFHQSxZQUFNLFFBQVEsS0FBSyxRQUFRO0FBQzNCLFlBQU0sUUFBUSxLQUFLO0FBQ25CLFlBQU0sUUFBUSxLQUFLLEtBQUssUUFBUTtBQUNoQyxZQUFNLFFBQVEsS0FBSztBQUduQixRQUFFLFVBQVUsVUFBVSxDQUFDO0FBQ3ZCLFFBQUUsZ0JBQWdCLE9BQU8sUUFBUSxJQUFJLEdBQUcsT0FBTyxLQUFLLEdBQUcsSUFBSSxDQUFDO0FBRTVELFFBQUUsVUFBVSxVQUFVLENBQUM7QUFDdkIsUUFBRSxnQkFBZ0IsUUFBUSxJQUFJLEdBQUcsUUFBUSxJQUFJLEdBQUcsUUFBUSxLQUFLLEdBQUcsUUFBUSxJQUFJLEdBQUcsSUFBSSxDQUFDO0FBRXBGLFFBQUUsVUFBVSxTQUFVLENBQUM7QUFDdkIsUUFBRSxTQUFTLFFBQVEsS0FBSyxHQUFHLFFBQVEsS0FBSyxHQUFHLFFBQVEsS0FBSyxHQUFHLElBQUksQ0FBQztBQUVoRSxRQUFFLFVBQVUsS0FBSyxTQUFVLENBQUM7QUFDNUIsUUFBRSxrQkFBa0IsT0FBTyxRQUFRLElBQUksR0FBRyxPQUFPLFFBQVEsSUFBSSxHQUFHLElBQUksQ0FBQztBQUdyRSxRQUFFLFVBQVUsU0FBVSxJQUFJO0FBQzFCLFFBQUUsZ0JBQWdCLEtBQUssUUFBUSxLQUFLLEdBQUcsS0FBSyxRQUFRLEtBQUssR0FBRyxLQUFLLEdBQUcsS0FBSyxHQUFHLElBQUksQ0FBQztBQUNqRixRQUFFLFVBQVUsR0FBRyxHQUFHLE9BQU8sU0FBUyxJQUFJLFdBQVcsVUFBVSxDQUFDO0FBQzVELFFBQUUsa0JBQWtCLEtBQUssUUFBUSxLQUFLLEdBQUcsS0FBSyxRQUFRLEtBQUssR0FBRyxLQUFLLEdBQUcsS0FBSyxHQUFHLElBQUksQ0FBQztBQUFBLElBQ3JGO0FBQUEsSUFFUSxrQkFBd0I7QUFDOUIsWUFBTSxJQUFJLEtBQUs7QUFDZixZQUFNLEtBQUssS0FBSztBQUNoQixZQUFNLEtBQUssS0FBSyxJQUFJO0FBQ3BCLFlBQU0sSUFBSSxLQUFLO0FBQ2YsUUFBRSxNQUFNO0FBQ1IsU0FBRyxNQUFNO0FBR1QsWUFBTSxJQUFJLEtBQUs7QUFFZixRQUFFLFVBQVUsSUFBSSxHQUFHLFVBQVUsSUFBSTtBQUNqQyxRQUFFLFVBQVU7QUFDWixRQUFFLElBQUksS0FBSyxJQUFJLEtBQUssUUFBUSxJQUFJLElBQUksR0FBRyxLQUFLLElBQUksS0FBSyxLQUFLLEdBQUcsS0FBSztBQUNsRSxRQUFFLFdBQVc7QUFHYixRQUFFLFVBQVUsTUFBTSxHQUFHLFVBQVUsSUFBSTtBQUNuQyxZQUFNLGFBQWEsQ0FBQyxNQUFNLElBQUk7QUFDOUIsaUJBQVcsTUFBTSxZQUFZO0FBQzNCLGNBQU0sSUFBSSxLQUFLLFNBQVMsSUFBSTtBQUM1QixjQUFNLFdBQVcsS0FBSyxLQUFLLEtBQUssSUFBSSxHQUFHLElBQUksSUFBSyxJQUFJLE1BQU8sSUFBSSxHQUFHLENBQUM7QUFDbkUsVUFBRSxVQUFVO0FBQ1osVUFBRSxPQUFPLEtBQUssS0FBSyxVQUFVLENBQUM7QUFDOUIsVUFBRSxPQUFPLEtBQUssS0FBSyxVQUFVLENBQUM7QUFDOUIsVUFBRSxXQUFXO0FBQUEsTUFDZjtBQUdBLFlBQU0sV0FBVztBQUNqQixlQUFTLElBQUksR0FBRyxJQUFJLFVBQVUsS0FBSztBQUNqQyxjQUFNLE9BQU8sSUFBSTtBQUNqQixjQUFNLE1BQU0sS0FBSyxLQUFLLE9BQU8sS0FBSztBQUNsQyxjQUFNLEtBQUssS0FBSyxLQUFLLEtBQUssSUFBSSxHQUFHLElBQUk7QUFDckMsY0FBTSxLQUFLLEtBQUssU0FBUyxLQUFLLElBQUksR0FBRyxJQUFJO0FBQ3pDLGNBQU0sUUFBUSxLQUFLLE1BQU0sT0FBTyxPQUFPLElBQUk7QUFDM0MsVUFBRSxVQUFVLE1BQU0sR0FBRyxVQUFVLElBQUk7QUFDbkMsVUFBRSxVQUFVO0FBQ1osVUFBRSxPQUFPLE9BQU8sS0FBSyxNQUFNO0FBQzNCLFVBQUUsT0FBTyxJQUFJLEVBQUU7QUFDZixVQUFFLFdBQVc7QUFBQSxNQUNmO0FBR0EsUUFBRSxVQUFVLElBQUksR0FBRyxTQUFVLElBQUk7QUFDakMsUUFBRSxVQUFVO0FBQ1osUUFBRSxJQUFJLEtBQUssSUFBSSxLQUFLLFFBQVEsR0FBRyxLQUFLLElBQUksS0FBSyxLQUFLLEdBQUcsS0FBSztBQUMxRCxRQUFFLFdBQVc7QUFFYixRQUFFLFVBQVUsTUFBTSxHQUFHLFVBQVUsSUFBSTtBQUNuQyxRQUFFLFVBQVU7QUFDWixRQUFFLElBQUksS0FBSyxJQUFJLEtBQUssUUFBUSxHQUFHLEtBQUssSUFBSSxLQUFLLEtBQUssR0FBRyxLQUFLO0FBQzFELFFBQUUsV0FBVztBQUdiLFFBQUUsVUFBVSxVQUFVLENBQUM7QUFDdkIsUUFBRSxnQkFBZ0IsS0FBSyxLQUFLLEtBQUssR0FBRyxLQUFLLFNBQVMsSUFBSSxJQUFJLEdBQUcsS0FBSyxHQUFHLEtBQUssR0FBRyxJQUFJLENBQUM7QUFDbEYsUUFBRSxVQUFVLEdBQUcsU0FBVSxDQUFDO0FBQzFCLFFBQUUsa0JBQWtCLEtBQUssS0FBSyxLQUFLLEdBQUcsS0FBSyxTQUFTLElBQUksSUFBSSxHQUFHLEtBQUssR0FBRyxLQUFLLEdBQUcsSUFBSSxDQUFDO0FBR3BGLFVBQUksR0FBRyxRQUFRLEtBQUs7QUFDbEIsY0FBTSxhQUFhLEtBQUssSUFBSSxPQUFPLE1BQU0sR0FBRyxTQUFTLEVBQUU7QUFDdkQsVUFBRSxVQUFVLElBQUksR0FBRyxVQUFVLFVBQVU7QUFDdkMsVUFBRSxVQUFVO0FBQ1osVUFBRSxJQUFJLEtBQUssSUFBSSxLQUFLLFFBQVEsSUFBSSxJQUFJLEdBQUcsS0FBSyxLQUFLLE1BQU0sS0FBSyxLQUFLLE1BQU0sS0FBSztBQUM1RSxVQUFFLFdBQVc7QUFBQSxNQUNmO0FBR0EsaUJBQVcsTUFBTSxLQUFLLFFBQVE7QUFDNUIsV0FBRyxVQUFVLFNBQVUsSUFBSTtBQUMzQixXQUFHLFdBQVcsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLElBQUk7QUFDakMsV0FBRyxVQUFVLFVBQVUsR0FBRztBQUMxQixXQUFHLFdBQVcsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLE9BQU8sSUFBSTtBQUFBLE1BQzFDO0FBR0EsaUJBQVcsS0FBSyxLQUFLLE9BQU87QUFDMUIsY0FBTSxJQUFJLEtBQUssSUFBSSxHQUFHLEVBQUUsT0FBTyxFQUFFLE9BQU87QUFDeEMsV0FBRyxVQUFVLEVBQUUsT0FBTyxJQUFJLElBQUk7QUFDOUIsV0FBRyxXQUFXLEVBQUUsR0FBRyxFQUFFLEdBQUcsRUFBRSxVQUFVLE1BQU0sT0FBTyxJQUFJLEdBQUc7QUFBQSxNQUMxRDtBQUdBLGlCQUFXLFNBQVMsR0FBRyxRQUFRO0FBQzdCLGNBQU0sTUFBTSxLQUFLLGlCQUFpQixLQUFLO0FBQ3ZDLGNBQU0sUUFBUSxPQUFPLE9BQU8sS0FBSyxJQUFJLEtBQUssaUJBQWlCLEtBQUssTUFBTSxFQUFFO0FBR3hFLFlBQUksTUFBTSxhQUFhLE1BQU07QUFDM0IsYUFBRyxVQUFVLElBQUksR0FBRyxTQUFVLE1BQU0sYUFBYSxJQUFJO0FBQ3JELGFBQUcsYUFBYSxJQUFJLEdBQUcsSUFBSSxHQUFHLEtBQUssQ0FBQztBQUFBLFFBQ3RDO0FBR0EsWUFBSSxLQUFLLGlCQUFpQjtBQUN4QixhQUFHLFVBQVUsSUFBSSxHQUFHLFVBQVUsTUFBTSxLQUFLO0FBQ3pDLGFBQUcsYUFBYSxJQUFJLEdBQUcsSUFBSSxHQUFHLEtBQUssQ0FBQztBQUFBLFFBQ3RDLE9BQU87QUFDTCxhQUFHLFVBQVUsSUFBSSxHQUFHLFVBQVUsT0FBTyxLQUFLO0FBQzFDLGFBQUcsYUFBYSxJQUFJLEdBQUcsSUFBSSxHQUFHLEtBQUssSUFBSSxJQUFJLElBQUksS0FBSztBQUFBLFFBQ3REO0FBR0EsV0FBRyxVQUFVLE1BQU0sR0FBRyxVQUFVLElBQUk7QUFDcEMsY0FBTSxXQUFXO0FBQUEsVUFDZixDQUFDLEtBQUssS0FBSyxJQUFJLENBQUM7QUFBQSxVQUNoQixDQUFDLElBQUksR0FBRyxJQUFJLEdBQUc7QUFBQSxVQUNmLENBQUMsSUFBSSxHQUFHLElBQUksRUFBRTtBQUFBLFVBQ2QsQ0FBQyxJQUFJLEdBQUcsS0FBSyxFQUFFO0FBQUEsUUFDakI7QUFDQSxtQkFBVyxDQUFDLElBQUksSUFBSSxJQUFJLEVBQUUsS0FBSyxVQUFVO0FBQ3ZDLGFBQUcsVUFBVTtBQUNiLGFBQUcsT0FBTyxJQUFJLElBQUksS0FBSyxHQUFHLElBQUksSUFBSSxLQUFLLENBQUM7QUFDeEMsYUFBRyxPQUFPLElBQUksSUFBSSxLQUFLLEdBQUcsSUFBSSxJQUFJLEtBQUssQ0FBQztBQUN4QyxhQUFHLFdBQVc7QUFBQSxRQUNoQjtBQUdBLGNBQU0sT0FBTyxLQUFLLElBQUksTUFBTSxLQUFLO0FBQ2pDLGNBQU0sT0FBTyxLQUFLLElBQUksTUFBTSxLQUFLO0FBQ2pDLFdBQUcsVUFBVSxJQUFJLEdBQUcsVUFBVSxPQUFPLEtBQUs7QUFDMUMsaUJBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGdCQUFNLE9BQU8sTUFBTyxLQUFLLGlCQUFpQixLQUFLLElBQUksTUFBTSxNQUFPO0FBQ2hFLGdCQUFNLFVBQVUsSUFBSSxLQUFLLElBQUk7QUFDN0IsYUFBRyxVQUFVO0FBQ2IsYUFBRyxPQUFPLElBQUksR0FBRyxJQUFJLENBQUM7QUFDdEIsYUFBRyxPQUFPLElBQUksSUFBSSxPQUFPLE1BQU0sT0FBTyxRQUFRLElBQUksSUFBSSxPQUFPLE1BQU0sT0FBTyxNQUFNO0FBQ2hGLGFBQUcsV0FBVztBQUFBLFFBQ2hCO0FBQUEsTUFDRjtBQUdBLGlCQUFXLE1BQU0sS0FBSyxlQUFlO0FBQ25DLGNBQU0sT0FBTyxLQUFLLFFBQVEsR0FBRztBQUM3QixjQUFNLEtBQUssS0FBSyxLQUFLLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSTtBQUMxQyxjQUFNLEtBQUssS0FBSyxTQUFTLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSTtBQUM5QyxXQUFHLFVBQVUsVUFBVSxHQUFHLFFBQVEsR0FBRztBQUNyQyxXQUFHLFdBQVcsSUFBSSxJQUFJLEtBQUssQ0FBQztBQUM1QixXQUFHLFVBQVUsR0FBRyxTQUFVLEdBQUcsS0FBSztBQUNsQyxXQUFHLGFBQWEsSUFBSSxJQUFJLEtBQUssQ0FBQztBQUFBLE1BQ2hDO0FBR0EsVUFBSSxLQUFLLGlCQUFpQjtBQUN4QixXQUFHLFVBQVUsS0FBSyxVQUFVLEdBQUc7QUFDL0IsV0FBRyxVQUFVO0FBQ2IsV0FBRyxPQUFPLEtBQUssT0FBTyxLQUFLLEtBQUs7QUFDaEMsV0FBRyxPQUFPLEtBQUssVUFBVSxHQUFHLEtBQUssVUFBVSxDQUFDO0FBQzVDLFdBQUcsV0FBVztBQUFBLE1BQ2hCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBQ2p3Qk8sTUFBTSxlQUFOLE1BQW1CO0FBQUEsSUFDaEI7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUE7QUFBQSxJQUdBLFVBQVUsU0FBUyxlQUFlLFVBQVU7QUFBQSxJQUM1QyxlQUFlLFNBQVMsZUFBZSxlQUFlO0FBQUEsSUFDdEQsYUFBYSxTQUFTLGVBQWUsYUFBYTtBQUFBLElBRWxELFNBQVMsU0FBUyxlQUFlLFNBQVM7QUFBQSxJQUMxQyxhQUFhLFNBQVMsZUFBZSxhQUFhO0FBQUEsSUFDbEQsYUFBYSxTQUFTLGVBQWUsY0FBYztBQUFBLElBQ25ELE1BQU0sU0FBUyxlQUFlLE1BQU07QUFBQSxJQUNwQyxNQUFNLFNBQVMsZUFBZSxNQUFNO0FBQUEsSUFDcEMsTUFBTSxTQUFTLGVBQWUsTUFBTTtBQUFBLElBQ3BDLE1BQU0sU0FBUyxlQUFlLE1BQU07QUFBQSxJQUNwQyxhQUFhLFNBQVMsZUFBZSxjQUFjO0FBQUEsSUFDbkQsY0FBYyxTQUFTLGVBQWUsZUFBZTtBQUFBLElBQ3JELFdBQVcsU0FBUyxlQUFlLFdBQVc7QUFBQSxJQUM5QyxhQUFhLFNBQVMsZUFBZSxjQUFjO0FBQUEsSUFDbkQsV0FBVyxTQUFTLGVBQWUsV0FBVztBQUFBLElBRTlDLGdCQUFnQixTQUFTLGVBQWUsZ0JBQWdCO0FBQUEsSUFDeEQsVUFBVSxTQUFTLGVBQWUsVUFBVTtBQUFBLElBQzVDLFNBQVMsU0FBUyxlQUFlLFNBQVM7QUFBQSxJQUMxQyxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQUEsSUFFOUMsV0FBVyxTQUFTLGVBQWUsWUFBWTtBQUFBLElBQy9DLFdBQVcsU0FBUyxlQUFlLFlBQVk7QUFBQSxJQUMvQyxXQUFXLFNBQVMsZUFBZSxZQUFZO0FBQUEsSUFDL0MsZ0JBQWdCLFNBQVMsZUFBZSxpQkFBaUI7QUFBQSxJQUN6RCxjQUFjLFNBQVMsZUFBZSxjQUFjO0FBQUEsSUFFcEQsWUFBWSxTQUFTLGVBQWUsWUFBWTtBQUFBLElBQ2hELFVBQVUsU0FBUyxlQUFlLFVBQVU7QUFBQSxJQUM1QyxZQUFZLFNBQVMsZUFBZSxZQUFZO0FBQUEsSUFDaEQsaUJBQWlCLFNBQVMsZUFBZSxrQkFBa0I7QUFBQSxJQUMzRCxhQUFhLFNBQVMsZUFBZSxjQUFjO0FBQUEsSUFDbkQsV0FBVyxTQUFTLGVBQWUsWUFBWTtBQUFBLElBQy9DLFVBQVUsU0FBUyxlQUFlLFVBQVU7QUFBQSxJQUM1QyxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQUEsSUFDOUMsYUFBYSxTQUFTLGVBQWUsYUFBYTtBQUFBLElBRWxELFlBQVksU0FBUyxlQUFlLFlBQVk7QUFBQSxJQUNoRCxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQUEsSUFDOUMsVUFBVSxTQUFTLGVBQWUsVUFBVTtBQUFBLElBQzVDLFNBQVMsU0FBUyxlQUFlLFNBQVM7QUFBQSxJQUMxQyxZQUFZLFNBQVMsZUFBZSxZQUFZO0FBQUEsSUFDaEQsV0FBVyxTQUFTLGVBQWUsV0FBVztBQUFBLElBRTlDLHFCQUFnQyxDQUFDO0FBQUEsSUFFekMsWUFDRSxLQUNBLE9BQ0EsVUFDQSxhQUNBLGVBQ0E7QUFDQSxXQUFLLE1BQU07QUFDWCxXQUFLLFFBQVE7QUFDYixXQUFLLFdBQVc7QUFDaEIsV0FBSyxjQUFjO0FBQ25CLFdBQUssZ0JBQWdCO0FBRXJCLFdBQUssYUFBYTtBQUNsQixXQUFLLGtCQUFrQjtBQUFBLElBQ3pCO0FBQUEsSUFFUSxvQkFBMEI7QUFDaEMsWUFBTSxTQUFTLE9BQU8sYUFBYSxtQkFBbUIsRUFBRTtBQUN4RCxVQUFJLFFBQVE7QUFFVixjQUFNLE9BQU8sU0FBUyxpQkFBOEIsVUFBVTtBQUM5RCxhQUFLLFFBQVEsQ0FBQyxPQUFPO0FBQ25CLGFBQUcsY0FBYyxHQUFHLGFBQWEsUUFBUSxrQkFBa0IsRUFBRSxLQUFLO0FBQUEsUUFDcEUsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGO0FBQUEsSUFFUSxlQUFxQjtBQUMzQixXQUFLLFNBQVMsaUJBQWlCLFNBQVMsTUFBTTtBQUM1QyxhQUFLLE1BQU0sT0FBTztBQUNsQixhQUFLLE1BQU0sUUFBUSxTQUFTLEdBQUc7QUFDL0IsYUFBSyxZQUFZO0FBQUEsTUFDbkIsQ0FBQztBQUVELFdBQUssV0FBVyxpQkFBaUIsU0FBUyxNQUFNO0FBQzlDLGFBQUssTUFBTSxPQUFPO0FBQ2xCLGFBQUssTUFBTSxRQUFRLFNBQVMsR0FBRztBQUMvQixhQUFLLGNBQWM7QUFBQSxNQUNyQixDQUFDO0FBRUQsV0FBSyxRQUFRLGlCQUFpQixTQUFTLE1BQU07QUFDM0MsYUFBSyxNQUFNLE9BQU87QUFDbEIsY0FBTSxRQUFRLEtBQUssTUFBTSxXQUFXO0FBQ3BDLGFBQUssUUFBUSxjQUFjLFFBQVEsU0FBUztBQUFBLE1BQzlDLENBQUM7QUFHRCxZQUFNLGNBQWMsQ0FBQyxNQUFhO0FBQ2hDLFVBQUUsZUFBZTtBQUNqQixhQUFLLE1BQU0sT0FBTztBQUNsQixhQUFLLElBQUksWUFBWSxHQUFHO0FBQ3hCLGFBQUssSUFBSSxNQUFNLFlBQVk7QUFDM0IsYUFBSyxVQUFVLFVBQVUsSUFBSSxRQUFRO0FBQ3JDLGFBQUssTUFBTSxRQUFRLFVBQVUsSUFBSTtBQUNqQyxhQUFLLFNBQVMsR0FBRyxpQkFBaUI7QUFBQSxNQUNwQztBQUNBLFlBQU0sYUFBYSxNQUFNO0FBQ3ZCLGFBQUssSUFBSSxNQUFNLFlBQVk7QUFDM0IsYUFBSyxVQUFVLFVBQVUsT0FBTyxRQUFRO0FBQUEsTUFDMUM7QUFDQSxXQUFLLFVBQVUsaUJBQWlCLGVBQWUsV0FBVztBQUMxRCxhQUFPLGlCQUFpQixhQUFhLFVBQVU7QUFDL0MsV0FBSyxVQUFVLGlCQUFpQixpQkFBaUIsVUFBVTtBQUczRCxZQUFNLFlBQVksQ0FBQyxNQUFhO0FBQzlCLFVBQUUsZUFBZTtBQUNqQixhQUFLLE1BQU0sT0FBTztBQUNsQixhQUFLLElBQUksVUFBVSxHQUFHO0FBQ3RCLGFBQUssSUFBSSxNQUFNLFVBQVU7QUFDekIsYUFBSyxRQUFRLFVBQVUsSUFBSSxRQUFRO0FBQ25DLGFBQUssTUFBTSxRQUFRLFFBQVEsSUFBSTtBQUMvQixhQUFLLFNBQVMsR0FBRyxlQUFlO0FBQUEsTUFDbEM7QUFDQSxZQUFNLFdBQVcsTUFBTTtBQUNyQixhQUFLLElBQUksTUFBTSxVQUFVO0FBQ3pCLGFBQUssUUFBUSxVQUFVLE9BQU8sUUFBUTtBQUFBLE1BQ3hDO0FBQ0EsV0FBSyxRQUFRLGlCQUFpQixlQUFlLFNBQVM7QUFDdEQsYUFBTyxpQkFBaUIsYUFBYSxRQUFRO0FBQzdDLFdBQUssUUFBUSxpQkFBaUIsaUJBQWlCLFFBQVE7QUFHdkQsV0FBSyxVQUFVLGlCQUFpQixTQUFTLE1BQU07QUFDN0MsYUFBSyxNQUFNLE9BQU87QUFDbEIsYUFBSyxJQUFJLGFBQWE7QUFDdEIsYUFBSyxNQUFNLFFBQVEsVUFBVSxHQUFHO0FBQUEsTUFDbEMsQ0FBQztBQUdELFdBQUssV0FBVyxpQkFBaUIsU0FBUyxNQUFNO0FBQzlDLGFBQUssTUFBTSxPQUFPO0FBQ2xCLFlBQUksS0FBSyxJQUFJLGFBQWEsRUFBRSxHQUFHO0FBQzdCLGVBQUssTUFBTSxRQUFRLFdBQVcsSUFBSTtBQUFBLFFBQ3BDO0FBQUEsTUFDRixDQUFDO0FBQ0QsV0FBSyxTQUFTLGlCQUFpQixTQUFTLE1BQU07QUFDNUMsYUFBSyxNQUFNLE9BQU87QUFDbEIsWUFBSSxLQUFLLElBQUksYUFBYSxDQUFDLEdBQUc7QUFDNUIsZUFBSyxNQUFNLFFBQVEsV0FBVyxJQUFJO0FBQUEsUUFDcEM7QUFBQSxNQUNGLENBQUM7QUFHRCxhQUFPLGlCQUFpQixXQUFXLENBQUMsTUFBTTtBQUN4QyxZQUFJLEVBQUUsT0FBUTtBQUNkLFlBQUksS0FBSyxJQUFJLE1BQU0sV0FBVyxZQUFZLEVBQUUsU0FBUyxXQUFXLEVBQUUsU0FBUyxVQUFVO0FBQ25GLGVBQUssTUFBTSxPQUFPO0FBQ2xCLGVBQUssWUFBWTtBQUNqQjtBQUFBLFFBQ0Y7QUFDQSxZQUFJLEtBQUssSUFBSSxNQUFNLFdBQVcsVUFBVztBQUV6QyxjQUFNLE1BQU0sRUFBRSxJQUFJLFlBQVk7QUFDOUIsWUFBSSxRQUFRLEtBQUs7QUFDZixlQUFLLE1BQU0sT0FBTztBQUNsQixlQUFLLElBQUksWUFBWSxHQUFHO0FBQ3hCLGVBQUssSUFBSSxNQUFNLFlBQVk7QUFDM0IsZUFBSyxNQUFNLFFBQVEsVUFBVSxHQUFHO0FBQ2hDLGVBQUssU0FBUyxHQUFHLGlCQUFpQjtBQUFBLFFBQ3BDLFdBQVcsUUFBUSxLQUFLO0FBQ3RCLGVBQUssTUFBTSxPQUFPO0FBQ2xCLGVBQUssSUFBSSxVQUFVLEdBQUc7QUFDdEIsZUFBSyxJQUFJLE1BQU0sVUFBVTtBQUN6QixlQUFLLE1BQU0sUUFBUSxRQUFRLEdBQUc7QUFDOUIsZUFBSyxTQUFTLEdBQUcsZUFBZTtBQUFBLFFBQ2xDLFdBQVcsUUFBUSxLQUFLO0FBQ3RCLGVBQUssTUFBTSxPQUFPO0FBQ2xCLGVBQUssSUFBSSxhQUFhO0FBQ3RCLGVBQUssTUFBTSxRQUFRLFVBQVUsR0FBRztBQUFBLFFBQ2xDLFdBQVcsUUFBUSxPQUFPLFFBQVEsS0FBSztBQUNyQyxlQUFLLE1BQU0sT0FBTztBQUNsQixjQUFJLEtBQUssSUFBSSxhQUFhLEVBQUUsRUFBRyxNQUFLLE1BQU0sUUFBUSxXQUFXLEdBQUc7QUFBQSxRQUNsRSxXQUFXLFFBQVEsT0FBTyxRQUFRLEtBQUs7QUFDckMsZUFBSyxNQUFNLE9BQU87QUFDbEIsY0FBSSxLQUFLLElBQUksYUFBYSxDQUFDLEVBQUcsTUFBSyxNQUFNLFFBQVEsV0FBVyxHQUFHO0FBQUEsUUFDakU7QUFBQSxNQUNGLENBQUM7QUFFRCxhQUFPLGlCQUFpQixTQUFTLENBQUMsTUFBTTtBQUN0QyxjQUFNLE1BQU0sRUFBRSxJQUFJLFlBQVk7QUFDOUIsWUFBSSxRQUFRLElBQUssTUFBSyxJQUFJLE1BQU0sWUFBWTtBQUM1QyxZQUFJLFFBQVEsSUFBSyxNQUFLLElBQUksTUFBTSxVQUFVO0FBQUEsTUFDNUMsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVPLGNBQW9CO0FBQ3pCLFVBQUksS0FBSyxJQUFJLE1BQU0sV0FBVyxVQUFXO0FBQ3pDLFlBQU0sT0FBTyxVQUFVLGNBQWMsVUFBVSxZQUFZLElBQUksQ0FBQztBQUNoRSxZQUFNLE1BQU0sS0FBSyxDQUFDO0FBQ2xCLFVBQUksQ0FBQyxJQUFLO0FBRVYsWUFBTSxVQUFVLENBQUMsUUFBZ0IsUUFBUSxJQUFJLFFBQVEsR0FBRyxHQUFHLE9BQU87QUFDbEUsWUFBTSxjQUFjLENBQUMsUUFBZ0IsUUFBUSxHQUFHLEtBQUssQ0FBQyxLQUFLLG1CQUFtQixHQUFHO0FBR2pGLFVBQUksWUFBWSxDQUFDLEdBQUc7QUFDbEIsYUFBSyxJQUFJLFlBQVksR0FBRztBQUN4QixhQUFLLE1BQU0sUUFBUSxVQUFVLEdBQUc7QUFDaEMsYUFBSyxTQUFTLEdBQUcsaUJBQWlCO0FBQUEsTUFDcEM7QUFDQSxVQUFJLFlBQVksQ0FBQyxHQUFHO0FBQ2xCLGFBQUssSUFBSSxVQUFVLEdBQUc7QUFDdEIsYUFBSyxNQUFNLFFBQVEsUUFBUSxHQUFHO0FBQzlCLGFBQUssU0FBUyxHQUFHLGVBQWU7QUFBQSxNQUNsQztBQUNBLFVBQUksWUFBWSxDQUFDLEdBQUc7QUFDbEIsYUFBSyxJQUFJLGFBQWE7QUFDdEIsYUFBSyxNQUFNLFFBQVEsVUFBVSxHQUFHO0FBQUEsTUFDbEM7QUFDQSxVQUFJLFlBQVksQ0FBQyxLQUFLLEtBQUssSUFBSSxhQUFhLEVBQUUsR0FBRztBQUMvQyxhQUFLLE1BQU0sUUFBUSxXQUFXLEdBQUc7QUFBQSxNQUNuQztBQUNBLFVBQUksWUFBWSxDQUFDLEtBQUssS0FBSyxJQUFJLGFBQWEsQ0FBQyxHQUFHO0FBQzlDLGFBQUssTUFBTSxRQUFRLFdBQVcsR0FBRztBQUFBLE1BQ25DO0FBRUEsV0FBSyxxQkFBcUIsSUFBSSxRQUFRLElBQUksQ0FBQyxNQUFNLEVBQUUsT0FBTztBQUFBLElBQzVEO0FBQUEsSUFFTyxZQUFrQjtBQUN2QixXQUFLLGFBQWEsVUFBVSxPQUFPLFFBQVE7QUFDM0MsV0FBSyxRQUFRLFVBQVUsSUFBSSxRQUFRO0FBQ25DLFdBQUssV0FBVyxVQUFVLElBQUksUUFBUTtBQUFBLElBQ3hDO0FBQUEsSUFFTyxjQUFvQjtBQUN6QixXQUFLLGFBQWEsVUFBVSxJQUFJLFFBQVE7QUFDeEMsV0FBSyxXQUFXLFVBQVUsSUFBSSxRQUFRO0FBQ3RDLFdBQUssUUFBUSxVQUFVLE9BQU8sUUFBUTtBQUFBLElBQ3hDO0FBQUEsSUFFTyxRQUFRLFNBQWtCLFFBQXNCO0FBQ3JELFlBQU0sS0FBSyxLQUFLLElBQUk7QUFDcEIsV0FBSyxVQUFVLGNBQWMsVUFBVSx5QkFBeUI7QUFDaEUsV0FBSyxTQUFTLGNBQWMsVUFBVSx1QkFBdUI7QUFDN0QsV0FBSyxRQUFRLGNBQWM7QUFDM0IsV0FBSyxPQUFPLGNBQWMsR0FBRyxHQUFHLEdBQUcsTUFBTSxHQUFHLE9BQU87QUFDbkQsV0FBSyxVQUFVLGNBQWMsT0FBTyxHQUFHLFdBQVc7QUFDbEQsV0FBSyxTQUFTLGNBQWMsT0FBTyxLQUFLLE1BQU0sR0FBRyxLQUFLLENBQUM7QUFDdkQsV0FBSyxXQUFXLFVBQVUsT0FBTyxRQUFRO0FBQUEsSUFDM0M7QUFBQSxJQUVPLE9BQWE7QUFDbEIsWUFBTSxLQUFLLEtBQUssSUFBSTtBQUNwQixVQUFJLEdBQUcsV0FBVyxVQUFXO0FBRzdCLFdBQUssT0FBTyxjQUFjLE9BQU8sR0FBRyxHQUFHLE1BQU0sR0FBRyxPQUFPO0FBQ3ZELFdBQUssV0FBVyxjQUFjLEdBQUc7QUFDakMsV0FBSyxXQUFXLFlBQVksZ0JBQWdCLEdBQUcsT0FBTztBQUN0RCxZQUFNLFNBQVMsS0FBSyxJQUFJLEtBQU0sR0FBRyxVQUFVLEdBQUcsY0FBZSxHQUFHO0FBQ2hFLFdBQUssV0FBVyxNQUFNLFFBQVEsR0FBRyxPQUFPLFFBQVEsQ0FBQyxDQUFDO0FBR2xELFlBQU0sT0FBTyxHQUFHLEtBQUssTUFBTSxHQUFHLEtBQUssQ0FBQztBQUNwQyxZQUFNLFFBQVEsS0FBSyxNQUFNLEdBQUcsUUFBUSxNQUFNO0FBQzFDLFlBQU0sT0FBTyxHQUFHLEtBQUssTUFBTSxHQUFHLEtBQUssQ0FBQyxNQUFNLFNBQVMsSUFBSSxNQUFNLEVBQUUsR0FBRyxLQUFLO0FBQ3ZFLFlBQU0sT0FBTyxHQUFHLEdBQUcsUUFBUTtBQUMzQixZQUFNLE9BQU8sR0FBRyxHQUFHLFlBQVksUUFBUSxDQUFDLENBQUM7QUFFekMsV0FBSyxJQUFJLGNBQWM7QUFDdkIsV0FBSyxJQUFJLGNBQWMsR0FBRyxLQUFLLE1BQU0sR0FBRyxLQUFLLENBQUM7QUFDOUMsV0FBSyxJQUFJLGNBQWM7QUFDdkIsV0FBSyxJQUFJLGNBQWM7QUFFdkIsV0FBSyxTQUFTLGNBQWM7QUFDNUIsV0FBSyxTQUFTLGNBQWM7QUFDNUIsV0FBSyxTQUFTLGNBQWM7QUFDNUIsV0FBSyxXQUFXLGNBQWMsT0FBTyxLQUFLLE1BQU0sR0FBRyxhQUFhLENBQUM7QUFHakUsWUFBTSxPQUFPLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxHQUFHLGFBQWEsQ0FBQztBQUNyRCxXQUFLLFdBQVcsY0FBYyxHQUFHLElBQUk7QUFDckMsV0FBSyxZQUFZLE1BQU0sUUFBUSxHQUFHLElBQUk7QUFDdEMsV0FBSyxZQUFZLE1BQU0sa0JBQ3JCLE9BQU8sS0FBSyxnQkFBZ0IsT0FBTyxLQUFLLGlCQUFpQjtBQUMzRCxXQUFLLFNBQVMsY0FBYyxPQUFPLEtBQUssTUFBTSxHQUFHLEtBQUssQ0FBQztBQUd2RCxXQUFLLFFBQVEsY0FBYyxHQUFHLFlBQVksUUFBUSxDQUFDO0FBQ25ELFlBQU0sV0FBVyxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksS0FBTSxHQUFHLGNBQWMsTUFBTyxHQUFHLENBQUM7QUFDeEUsV0FBSyxPQUFPLE1BQU0sU0FBUyxHQUFHLFNBQVMsUUFBUSxDQUFDLENBQUM7QUFFakQsV0FBSyxjQUFjLFVBQVUsT0FBTyxXQUFXLFFBQVE7QUFDdkQsVUFBSSxHQUFHLGlCQUFpQixlQUFlO0FBQ3JDLGFBQUssY0FBYyxVQUFVLElBQUksUUFBUTtBQUN6QyxhQUFLLFNBQVMsY0FBYztBQUFBLE1BQzlCLFdBQVcsR0FBRyxpQkFBaUIsY0FBYztBQUMzQyxhQUFLLGNBQWMsVUFBVSxJQUFJLFFBQVE7QUFDekMsYUFBSyxTQUFTLGNBQWM7QUFBQSxNQUM5QixXQUFXLEdBQUcsaUJBQWlCLGdCQUFnQjtBQUM3QyxhQUFLLGNBQWMsVUFBVSxJQUFJLFNBQVM7QUFDMUMsYUFBSyxTQUFTLGNBQWM7QUFBQSxNQUM5QixXQUFXLEdBQUcsaUJBQWlCLGVBQWU7QUFDNUMsYUFBSyxjQUFjLFVBQVUsSUFBSSxTQUFTO0FBQzFDLGFBQUssU0FBUyxjQUFjO0FBQUEsTUFDOUIsT0FBTztBQUNMLGFBQUssU0FBUyxjQUFjO0FBQUEsTUFDOUI7QUFHQSxXQUFLLGVBQWUsY0FBYyxHQUFHLFdBQVcsZUFBZTtBQUMvRCxXQUFLLFVBQVUsVUFBVSxPQUFPLGFBQWEsR0FBRyxRQUFRO0FBR3hELFdBQUssV0FBVyxXQUFXLEdBQUcsZUFBZTtBQUM3QyxXQUFLLFNBQVMsV0FBVyxHQUFHLGVBQWUsYUFBYSxTQUFTO0FBR2pFLFlBQU0sU0FBUyxHQUFHLE9BQU87QUFDekIsV0FBSyxjQUFjLGNBQWMsV0FBVyxJQUFJLFdBQVcsR0FBRyxNQUFNO0FBQ3BFLFVBQUksU0FBUyxHQUFHO0FBQ2QsYUFBSyxZQUFZLFVBQVUsSUFBSSxZQUFZO0FBQzNDLGFBQUssWUFBWSxjQUFjO0FBQUEsTUFDakMsT0FBTztBQUNMLGFBQUssWUFBWSxVQUFVLE9BQU8sWUFBWTtBQUM5QyxhQUFLLFlBQVksY0FBYztBQUFBLE1BQ2pDO0FBR0EsVUFBSSxHQUFHLGFBQWEsS0FBSyxHQUFHLGNBQWM7QUFDeEMsYUFBSyxTQUFTLGNBQWMsR0FBRztBQUMvQixhQUFLLFNBQVMsVUFBVSxJQUFJLFNBQVM7QUFDckMsYUFBSyxTQUFTLFVBQVUsT0FBTyxRQUFRLEdBQUcsV0FBVztBQUFBLE1BQ3ZELFdBQVcsR0FBRyxpQkFBaUIsZUFBZTtBQUM1QyxhQUFLLFNBQVMsY0FBYztBQUM1QixhQUFLLFNBQVMsVUFBVSxJQUFJLFNBQVM7QUFDckMsYUFBSyxTQUFTLFVBQVUsT0FBTyxNQUFNO0FBQUEsTUFDdkMsV0FBVyxHQUFHLGlCQUFpQixjQUFjO0FBQzNDLGFBQUssU0FBUyxjQUFjO0FBQzVCLGFBQUssU0FBUyxVQUFVLElBQUksU0FBUztBQUNyQyxhQUFLLFNBQVMsVUFBVSxPQUFPLE1BQU07QUFBQSxNQUN2QyxPQUFPO0FBQ0wsYUFBSyxTQUFTLFVBQVUsT0FBTyxTQUFTO0FBQUEsTUFDMUM7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FDcldBLE1BQU0sY0FBYyxvQkFBSSxJQUFvQjtBQUM1QyxNQUFNLGlCQUFpQjtBQUV2QixpQkFBc0IsZ0JBQWlDO0FBQ3JELFFBQUk7QUFDRixVQUFJLE9BQU8sWUFBWSxTQUFTO0FBQzlCLGNBQU1DLE9BQU0sTUFBTSxRQUFRLEtBQUs7QUFBQSxVQUM3QixPQUFPLFdBQVcsUUFBUSxJQUFJLGNBQWM7QUFBQSxVQUM1QyxJQUFJLFFBQWMsQ0FBQyxZQUFZLFdBQVcsTUFBTSxRQUFRLElBQUksR0FBRyxHQUFHLENBQUM7QUFBQSxRQUNyRSxDQUFDO0FBQ0QsY0FBTUMsVUFBU0QsT0FBTSxTQUFTQSxNQUFLLEVBQUUsSUFBSTtBQUN6QyxlQUFPLE9BQU8sU0FBU0MsT0FBTSxJQUFJQSxVQUFTO0FBQUEsTUFDNUM7QUFDQSxZQUFNLE1BQU0sT0FBTyxhQUFhLFFBQVEsY0FBYztBQUN0RCxZQUFNLFNBQVMsTUFBTSxTQUFTLEtBQUssRUFBRSxJQUFJO0FBQ3pDLGFBQU8sT0FBTyxTQUFTLE1BQU0sSUFBSSxTQUFTO0FBQUEsSUFDNUMsUUFBUTtBQUNOLFlBQU0sTUFBTSxZQUFZLElBQUksY0FBYztBQUMxQyxhQUFPLE1BQU0sU0FBUyxLQUFLLEVBQUUsS0FBSyxJQUFJO0FBQUEsSUFDeEM7QUFBQSxFQUNGO0FBRUEsaUJBQXNCLGNBQWMsT0FBOEI7QUFDaEUsVUFBTSxNQUFNLE9BQU8sS0FBSyxNQUFNLEtBQUssQ0FBQztBQUNwQyxnQkFBWSxJQUFJLGdCQUFnQixHQUFHO0FBQ25DLFFBQUk7QUFDRixVQUFJLE9BQU8sWUFBWSxTQUFTO0FBQzlCLGNBQU0sT0FBTyxXQUFXLFFBQVEsSUFBSSxnQkFBZ0IsR0FBRztBQUFBLE1BQ3pELE9BQU87QUFDTCxlQUFPLGFBQWEsUUFBUSxnQkFBZ0IsR0FBRztBQUFBLE1BQ2pEO0FBQUEsSUFDRixRQUFRO0FBQUEsSUFFUjtBQUFBLEVBQ0Y7OztBTDNCQSxpQkFBZSxPQUFzQjtBQUNuQyxRQUFJLFNBQVMsU0FBUyxTQUFTLE1BQU0sT0FBTztBQUMxQyxZQUFNLFNBQVMsTUFBTTtBQUFBLElBQ3ZCO0FBRUEsVUFBTSxRQUFRLElBQUksYUFBYTtBQUMvQixRQUFJLFdBQWdDO0FBQ3BDLFFBQUksUUFBNkI7QUFDakMsUUFBSSxTQUFTO0FBRWIsVUFBTSxNQUFNLElBQUksY0FBYztBQUFBLE1BQzVCLGdCQUFnQixNQUFNO0FBQ3BCLGNBQU0sUUFBUSxTQUFTLElBQUk7QUFBQSxNQUM3QjtBQUFBLE1BQ0EsZUFBZSxNQUFNO0FBQ25CLGNBQU0sUUFBUSxhQUFhLEdBQUc7QUFBQSxNQUNoQztBQUFBLE1BQ0EsT0FBTyxDQUFDLFNBQVMsV0FBVztBQUMxQixhQUFLLGNBQWMsSUFBSSxNQUFNLFNBQVM7QUFDdEMsZUFBTyxRQUFRLFNBQVMsTUFBTTtBQUFBLE1BQ2hDO0FBQUEsSUFDRixDQUFDO0FBR0QsU0FBSyxjQUFjLEVBQUUsS0FBSyxDQUFDLE9BQU8sSUFBSSxhQUFhLEVBQUUsQ0FBQztBQUV0RCxVQUFNLGFBQWEsTUFBTTtBQUN2QixVQUFJLGNBQWM7QUFDbEIsZUFBUztBQUNULGFBQU8sWUFBWTtBQUNuQixhQUFPLEtBQUs7QUFBQSxJQUNkO0FBRUEsWUFBUSxJQUFJO0FBQUEsTUFDVjtBQUFBLE1BQ0E7QUFBQSxNQUNBLE1BQU07QUFBQSxNQUNOO0FBQUEsTUFDQTtBQUFBLElBQ0Y7QUFDQSxVQUFNLFVBQVU7QUFFaEIsVUFBTSxlQUFlLElBQUksYUFBYTtBQUN0QyxpQkFBYSxZQUFZLEtBQUssT0FBTyxNQUFNO0FBQ3pDLGlCQUFXO0FBQUEsSUFDYixDQUFDO0FBRUQsVUFBTSxTQUF1QztBQUFBLE1BQzNDLE1BQU0sZUFBQUMsUUFBTztBQUFBLE1BQ2IsUUFBUTtBQUFBLE1BQ1IsT0FBTyxPQUFPO0FBQUEsTUFDZCxRQUFRLE9BQU87QUFBQSxNQUNmLGlCQUFpQjtBQUFBLE1BQ2pCLE9BQU87QUFBQSxRQUNMLE1BQU0sZUFBQUEsUUFBTyxNQUFNO0FBQUEsUUFDbkIsWUFBWSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUMzQjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxPQUFPLENBQUMsWUFBWTtBQUFBLElBQ3RCO0FBRUEsVUFBTSxhQUFhLElBQUksZUFBQUEsUUFBTyxLQUFLLE1BQU07QUFHekMsZUFBVyxRQUFRLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQzdELFFBQUUsZUFBZTtBQUFBLElBQ25CLENBQUM7QUFHRCxRQUFJLFdBQVcsWUFBWSxJQUFJO0FBQy9CLFVBQU0sT0FBTyxDQUFDLFFBQWdCO0FBQzVCLFlBQU0sS0FBSyxLQUFLLElBQUksTUFBTSxLQUFLLElBQUksSUFBSSxNQUFNLFlBQVksR0FBSSxDQUFDO0FBQzlELGlCQUFXO0FBRVgsVUFBSSxDQUFDLFFBQVE7QUFDWCxlQUFPLFlBQVk7QUFDbkIsWUFBSSxLQUFLLEVBQUU7QUFDWCxlQUFPLEtBQUs7QUFDWixjQUFNLG9CQUFvQixJQUFJLElBQUksTUFBTSxhQUFhLElBQUksTUFBTSxXQUFXLFNBQVM7QUFBQSxNQUNyRjtBQUVBLHVCQUFpQjtBQUNqQiw0QkFBc0IsSUFBSTtBQUFBLElBQzVCO0FBRUEsVUFBTSxtQkFBbUIsTUFBTTtBQUM3QixVQUFJLENBQUMsT0FBTyxLQUFNO0FBQ2xCLFlBQU0sS0FBSyxJQUFJO0FBQ2YsYUFBTyxLQUFLLFFBQVE7QUFBQSxRQUNsQixRQUFRLEdBQUc7QUFBQSxRQUNYLE9BQU8sS0FBSyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQzFCLE9BQU8sS0FBSyxLQUFLLEdBQUcsYUFBYTtBQUFBLFFBQ2pDLGFBQWEsT0FBTyxHQUFHLFlBQVksUUFBUSxDQUFDLENBQUM7QUFBQSxRQUM3QyxVQUFVLEdBQUc7QUFBQSxRQUNiLE9BQU8sS0FBSyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQzFCLE9BQU8sT0FBTyxHQUFHLE1BQU0sUUFBUSxDQUFDLENBQUM7QUFBQSxRQUNqQyxLQUFLLEdBQUc7QUFBQSxRQUNSLFFBQVEsR0FBRyxPQUFPO0FBQUEsUUFDbEIsUUFBUTtBQUFBLFVBQ04sVUFBVSxHQUFHO0FBQUEsVUFDYixhQUFhLEdBQUc7QUFBQSxRQUNsQjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBRUEsV0FBTyxPQUFPO0FBQUEsTUFDWixPQUFPO0FBQUEsUUFDTCxRQUFRO0FBQUEsUUFDUixPQUFPO0FBQUEsUUFDUCxPQUFPO0FBQUEsUUFDUCxhQUFhO0FBQUEsUUFDYixVQUFVO0FBQUEsUUFDVixPQUFPO0FBQUEsUUFDUCxPQUFPO0FBQUEsUUFDUCxLQUFLO0FBQUEsUUFDTCxRQUFRO0FBQUEsUUFDUixRQUFRLEVBQUUsVUFBVSxPQUFPLGFBQWEsRUFBRTtBQUFBLE1BQzVDO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLEtBQUssV0FBVyxJQUFJLEdBQUcsQ0FBQztBQUN2RCxjQUFNLFNBQVMsVUFBVTtBQUN6QixpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsY0FBSSxLQUFLLE1BQU07QUFBQSxRQUNqQjtBQUNBLGVBQU8sS0FBSztBQUNaLHlCQUFpQjtBQUFBLE1BQ25CO0FBQUEsTUFDQSxRQUFRO0FBQ04saUJBQVM7QUFBQSxNQUNYO0FBQUEsTUFDQSxTQUFTO0FBQ1AsaUJBQVM7QUFDVCxtQkFBVyxZQUFZLElBQUk7QUFBQSxNQUM3QjtBQUFBLE1BQ0EsUUFBUTtBQUNOLG1CQUFXO0FBQ1gseUJBQWlCO0FBQUEsTUFDbkI7QUFBQSxNQUNBLFVBQVU7QUFDUixtQkFBVztBQUNYLHlCQUFpQjtBQUFBLE1BQ25CO0FBQUEsSUFDRjtBQUVBLDBCQUFzQixJQUFJO0FBQUEsRUFDNUI7QUFFQSxPQUFLLEtBQUs7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgInJhdyIsICJwYXJzZWQiLCAiUGhhc2VyIl0KfQo=
