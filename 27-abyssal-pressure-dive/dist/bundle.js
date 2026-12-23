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

  // ../tmp/pf-build-phaser-shim-iwFrex/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-iwFrex/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/DiveScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var SFX_FILES = {
    pump: "assets/audio/pump.wav",
    vent: "assets/audio/vent.wav",
    mineral: "assets/audio/mineral.wav",
    alarm: "assets/audio/alarm.wav",
    hull_hit: "assets/audio/hull_hit.wav",
    vent_plume: "assets/audio/vent_plume.wav",
    dock: "assets/audio/dock.wav",
    click: "assets/audio/click.wav"
  };
  var AudioManager = class {
    ctx = null;
    buffers = /* @__PURE__ */ new Map();
    bgmEl = null;
    muted = false;
    unlocked = false;
    loading = false;
    lastPlayed = /* @__PURE__ */ new Map();
    constructor(initialMuted = false) {
      this.muted = initialMuted;
    }
    isMuted() {
      return this.muted;
    }
    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {
        });
      }
      if (!this.unlocked) {
        this.unlocked = true;
        this.preloadSfx();
        this.startBgm();
      } else if (this.bgmEl && this.bgmEl.paused && !this.muted) {
        this.bgmEl.play().catch(() => {
        });
      }
    }
    preloadSfx() {
      if (this.loading || !this.ctx) return;
      this.loading = true;
      const ctx = this.ctx;
      Object.keys(SFX_FILES).forEach((key) => {
        fetch(SFX_FILES[key]).then((r) => r.ok ? r.arrayBuffer() : null).then((buf) => buf ? ctx.decodeAudioData(buf) : null).then((decoded) => {
          if (decoded) this.buffers.set(key, decoded);
        }).catch(() => {
        });
      });
    }
    startBgm() {
      if (this.bgmEl) return;
      const audio = new Audio("assets/audio/abyssal_bgm.mp3");
      audio.loop = true;
      audio.volume = this.muted ? 0 : 0.34;
      this.bgmEl = audio;
      if (!this.muted) {
        audio.play().catch(() => {
        });
      }
    }
    setMuted(muted) {
      this.muted = muted;
      if (this.bgmEl) {
        this.bgmEl.volume = muted ? 0 : 0.34;
        if (muted) {
          this.bgmEl.pause();
        } else if (this.unlocked) {
          this.bgmEl.play().catch(() => {
          });
        }
      }
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    play(key, volume = 0.55, minIntervalMs = 80) {
      if (this.muted || !this.ctx || !this.unlocked) return;
      const now = performance.now();
      const prev = this.lastPlayed.get(key) ?? 0;
      if (now - prev < minIntervalMs) return;
      this.lastPlayed.set(key, now);
      const buffer = this.buffers.get(key);
      if (!buffer) return;
      try {
        const src = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        src.buffer = buffer;
        gain.gain.value = volume;
        src.connect(gain);
        gain.connect(this.ctx.destination);
        src.start();
      } catch {
      }
    }
  };

  // src/physics.ts
  var WORLD_WIDTH = 3600;
  var SURFACE_Y = 200;
  var FLOOR_Y = 2400;
  var PX_PER_METER = 22;
  var NEUTRAL_VOLUME = 100;
  var MIN_GAS = 25;
  var MAX_GAS = 1600;
  var UPGRADE_SPECS = [
    {
      id: "pump",
      name: "Turbo Ballast Pump",
      desc: "+30% faster air pumping & venting under high pressure.",
      baseCost: 50,
      costStep: 55,
      maxLevel: 5
    },
    {
      id: "hull",
      name: "Titanium Hull Frame",
      desc: "+25 max hull integrity & wider safe bladder margin.",
      baseCost: 60,
      costStep: 65,
      maxLevel: 5
    },
    {
      id: "oxygen",
      name: "Abyssal O\u2082 Tanks",
      desc: "+18 seconds of dive oxygen before tunnel vision.",
      baseCost: 55,
      costStep: 60,
      maxLevel: 5
    },
    {
      id: "thruster",
      name: "Hydro-Jet Thrusters",
      desc: "+16% horizontal & vertical thrust speed.",
      baseCost: 45,
      costStep: 50,
      maxLevel: 5
    }
  ];
  function getUpgradeCost(spec, currentLevel) {
    return spec.baseCost + currentLevel * spec.costStep;
  }
  function depthFromY(y) {
    return Math.max(0, (y - SURFACE_Y) / PX_PER_METER);
  }
  function pressureFromDepth(depthMeters) {
    return 1 + depthMeters / 10;
  }
  function getSafeThresholds(hullLevel) {
    const bonus = hullLevel * 4;
    return {
      crush: Math.max(30, 48 - bonus),
      lowWarn: Math.max(44, 62 - bonus),
      highWarn: Math.min(168, 144 + bonus),
      rupture: Math.min(190, 165 + bonus)
    };
  }
  function classifyBladderZone(volume, hullLevel) {
    const t = getSafeThresholds(hullLevel);
    if (volume < t.crush) return "crush";
    if (volume < t.lowWarn) return "low_warn";
    if (volume > t.rupture) return "rupture";
    if (volume > t.highWarn) return "high_warn";
    return "safe";
  }
  function createInitialSubState(upgrades) {
    const maxHull = 100 + upgrades.hull * 25;
    const maxOxygen = 75 + upgrades.oxygen * 18;
    const startY = SURFACE_Y + 95;
    const depth = depthFromY(startY);
    const p = pressureFromDepth(depth);
    const n = NEUTRAL_VOLUME * p;
    return {
      x: 520,
      y: startY,
      vx: 0,
      vy: 0,
      facingRight: true,
      depthMeters: depth,
      pressureAtm: p,
      gasAmount: n,
      volumeLiters: NEUTRAL_VOLUME,
      refPressure: p,
      refVolume: NEUTRAL_VOLUME,
      hull: maxHull,
      maxHull,
      oxygen: maxOxygen,
      maxOxygen,
      zone: "safe",
      inThermalPlume: false,
      thermalHeat: 0,
      pumping: false,
      venting: false
    };
  }
  function stepSubmarinePhysics(sub, input, upgrades, dt, inThermalPlume, plumeStrength) {
    const clampedDt = Math.min(dt, 0.05);
    sub.inThermalPlume = inThermalPlume;
    const targetHeat = inThermalPlume ? 1 : 0;
    sub.thermalHeat += (targetHeat - sub.thermalHeat) * Math.min(1, clampedDt * (inThermalPlume ? 4.5 : 2.2));
    sub.depthMeters = depthFromY(sub.y);
    sub.pressureAtm = pressureFromDepth(sub.depthMeters);
    const pumpMult = 1 + upgrades.pump * 0.3;
    const flowRate = 68 * pumpMult * (0.65 + 0.55 * sub.pressureAtm);
    sub.pumping = input.pump && !input.vent;
    sub.venting = input.vent && !input.pump;
    if (sub.pumping) {
      sub.gasAmount = Math.min(MAX_GAS, sub.gasAmount + flowRate * clampedDt);
    } else if (sub.venting) {
      sub.gasAmount = Math.max(MIN_GAS, sub.gasAmount - flowRate * clampedDt);
    }
    const thermalFactor = 1 + sub.thermalHeat * 0.22;
    sub.volumeLiters = sub.gasAmount / sub.pressureAtm * thermalFactor;
    if (sub.pumping || sub.venting) {
      sub.refPressure = sub.pressureAtm;
      sub.refVolume = sub.gasAmount / sub.pressureAtm;
    }
    const volDiff = sub.volumeLiters - NEUTRAL_VOLUME;
    const buoyancyAccel = -volDiff * 3.1;
    const thrustMult = 1 + upgrades.thruster * 0.16;
    const horizAccel = 560 * thrustMult;
    const vertAccel = 400 * thrustMult;
    let ax = 0;
    let ay = buoyancyAccel;
    if (input.left) {
      ax -= horizAccel;
      sub.facingRight = false;
    }
    if (input.right) {
      ax += horizAccel;
      sub.facingRight = true;
    }
    if (input.up) {
      ay -= vertAccel;
    }
    if (input.down) {
      ay += vertAccel;
    }
    if (inThermalPlume) {
      ay -= 420 * plumeStrength;
    }
    sub.vx += ax * clampedDt;
    sub.vy += ay * clampedDt;
    const dragX = Math.exp(-2.6 * clampedDt);
    const dragY = Math.exp(-2.2 * clampedDt);
    sub.vx *= dragX;
    sub.vy *= dragY;
    const maxVx = 290 * thrustMult;
    const maxVy = 285 * thrustMult;
    sub.vx = Math.max(-maxVx, Math.min(maxVx, sub.vx));
    sub.vy = Math.max(-maxVy, Math.min(maxVy, sub.vy));
    sub.x += sub.vx * clampedDt;
    sub.y += sub.vy * clampedDt;
    if (sub.x < 90) {
      sub.x = 90;
      sub.vx = Math.max(0, sub.vx);
    } else if (sub.x > WORLD_WIDTH - 90) {
      sub.x = WORLD_WIDTH - 90;
      sub.vx = Math.min(0, sub.vx);
    }
    if (sub.y < SURFACE_Y) {
      sub.y = SURFACE_Y;
      sub.vy = Math.max(0, sub.vy);
    } else if (sub.y > FLOOR_Y - 58) {
      sub.y = FLOOR_Y - 58;
      sub.vy = Math.min(0, sub.vy);
    }
    sub.depthMeters = depthFromY(sub.y);
    sub.pressureAtm = pressureFromDepth(sub.depthMeters);
    sub.volumeLiters = sub.gasAmount / sub.pressureAtm * thermalFactor;
    sub.zone = classifyBladderZone(sub.volumeLiters, upgrades.hull);
    sub.oxygen = Math.max(0, sub.oxygen - clampedDt);
    let hullDamaged = false;
    let damageReason = null;
    const thresholds = getSafeThresholds(upgrades.hull);
    if (sub.zone === "crush") {
      const severity = Math.min(2.5, 0.7 + (thresholds.crush - sub.volumeLiters) / 22);
      sub.hull = Math.max(0, sub.hull - 14 * severity * clampedDt);
      hullDamaged = true;
      damageReason = "crush";
    } else if (sub.zone === "rupture") {
      const severity = Math.min(2.5, 0.7 + (sub.volumeLiters - thresholds.rupture) / 28);
      sub.hull = Math.max(0, sub.hull - 15 * severity * clampedDt);
      hullDamaged = true;
      damageReason = "rupture";
    }
    return { hullDamaged, damageReason };
  }

  // src/platform.ts
  var SAVE_KEY = "abyssal_pressure_dive_save_v1";
  var HIGH_SCORE_KEY = "high_score";
  var memoryFallback = /* @__PURE__ */ new Map();
  var DEFAULT_UPGRADES = {
    pump: 0,
    hull: 0,
    oxygen: 0,
    thruster: 0
  };
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    credits: 0,
    round: 1,
    upgrades: { ...DEFAULT_UPGRADES },
    muted: false
  };
  function safeLocalGet(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) {
        return JSON.parse(raw);
      }
    } catch {
    }
    return memoryFallback.has(key) ? memoryFallback.get(key) : fallback;
  }
  function safeLocalSet(key, value) {
    memoryFallback.set(key, value);
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
    }
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    let raw = null;
    let storedHigh = 0;
    try {
      if (storage) {
        const timeout = new Promise((resolve) => setTimeout(() => resolve(null), 600));
        raw = await Promise.race([storage.get(SAVE_KEY, null), timeout]);
        const hi = await Promise.race([storage.get(HIGH_SCORE_KEY, 0), timeout]);
        if (typeof hi === "number" && Number.isFinite(hi)) storedHigh = hi;
      } else {
        raw = safeLocalGet(SAVE_KEY, null);
        storedHigh = safeLocalGet(HIGH_SCORE_KEY, 0);
      }
    } catch {
      raw = null;
    }
    const up = raw?.upgrades ?? DEFAULT_UPGRADES;
    const clampLvl = (v) => typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.min(5, Math.floor(v))) : 0;
    const highScore = Math.max(
      storedHigh,
      typeof raw?.highScore === "number" && Number.isFinite(raw.highScore) ? raw.highScore : 0
    );
    return {
      schemaVersion: 1,
      highScore,
      credits: typeof raw?.credits === "number" && Number.isFinite(raw.credits) ? Math.max(0, Math.floor(raw.credits)) : 0,
      round: typeof raw?.round === "number" && Number.isFinite(raw.round) ? Math.max(1, Math.floor(raw.round)) : 1,
      upgrades: {
        pump: clampLvl(up.pump),
        hull: clampLvl(up.hull),
        oxygen: clampLvl(up.oxygen),
        thruster: clampLvl(up.thruster)
      },
      muted: Boolean(raw?.muted)
    };
  }
  function saveProgress(data) {
    const storage = window.pillowfort?.storage;
    if (storage) {
      storage.set(SAVE_KEY, data).catch(() => {
      });
      storage.set(HIGH_SCORE_KEY, data.highScore).catch(() => {
      });
    } else {
      safeLocalSet(SAVE_KEY, data);
      safeLocalSet(HIGH_SCORE_KEY, data.highScore);
    }
  }
  function registerAutoSave(getSnapshot) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => {
          const snap = getSnapshot();
          return {
            [SAVE_KEY]: snap,
            [HIGH_SCORE_KEY]: snap.highScore
          };
        },
        { intervalMs: 1e4 }
      );
    }
    return () => {
    };
  }

  // src/ui.ts
  var GameUI = class {
    hudLayer = document.getElementById("hud-layer");
    titleOverlay = document.getElementById("title-overlay");
    shopOverlay = document.getElementById("shop-overlay");
    gameoverOverlay = document.getElementById("gameover-overlay");
    o2Vignette = document.getElementById("o2-vignette");
    dangerBorder = document.getElementById("danger-border");
    alertBanner = document.getElementById("alert-banner");
    hudDepth = document.getElementById("hud-depth");
    hudHull = document.getElementById("hud-hull");
    hullFill = document.getElementById("hull-fill");
    hudO2 = document.getElementById("hud-o2");
    o2Fill = document.getElementById("o2-fill");
    hudBoyleEq = document.getElementById("hud-boyle-eq");
    bladderNeedle = document.getElementById("bladder-needle");
    hudVol = document.getElementById("hud-vol");
    bladderStatus = document.getElementById("bladder-status");
    hudGas = document.getElementById("hud-gas");
    hudCargo = document.getElementById("hud-cargo");
    hudCredits = document.getElementById("hud-credits");
    btnMute = document.getElementById("btn-mute");
    btnDiveBadge = document.getElementById("btn-shop-quick");
    btnStart = document.getElementById("btn-start");
    btnNextDive = document.getElementById("btn-next-dive");
    btnRestart = document.getElementById("btn-restart");
    btnGoShop = document.getElementById("btn-go-shop");
    btnPump = document.getElementById("btn-pump");
    btnVent = document.getElementById("btn-vent");
    touchDpad = document.getElementById("touch-dpad");
    controlsHint = document.getElementById("controls-hint");
    shopBanked = document.getElementById("shop-banked");
    shopCredits = document.getElementById("shop-credits");
    shopBest = document.getElementById("shop-best");
    upgradeGrid = document.getElementById("upgrade-grid");
    goTitle = document.getElementById("go-title");
    goReason = document.getElementById("go-reason");
    goScore = document.getElementById("go-score");
    goHigh = document.getElementById("go-high");
    goDepth = document.getElementById("go-depth");
    goMinerals = document.getElementById("go-minerals");
    touchInput = {
      left: false,
      right: false,
      up: false,
      down: false,
      pump: false,
      vent: false
    };
    callbacks;
    currentScreen = "title";
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.bindControls();
      this.updatePointerMode();
    }
    setReady() {
      this.btnStart.disabled = false;
    }
    setMutedLabel(muted) {
      this.btnMute.textContent = muted ? "SFX OFF" : "SFX ON";
    }
    updatePointerMode() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches || "ontouchstart" in window;
      if (isCoarse) {
        this.touchDpad.classList.add("visible");
        this.controlsHint.textContent = "Use D-Pad to move \xB7 Hold Pump / Vent to balance air bladder";
      }
    }
    bindHoldButton(el, onChange) {
      const down = (e) => {
        e.preventDefault();
        el.classList.add("active");
        onChange(true);
      };
      const up = (e) => {
        e.preventDefault();
        el.classList.remove("active");
        onChange(false);
      };
      el.addEventListener("pointerdown", down);
      el.addEventListener("pointerup", up);
      el.addEventListener("pointercancel", up);
      el.addEventListener("pointerleave", up);
    }
    bindControls() {
      this.btnStart.addEventListener("click", () => this.callbacks.onStart());
      this.btnNextDive.addEventListener("click", () => this.callbacks.onNextDive());
      this.btnRestart.addEventListener("click", () => this.callbacks.onRestart());
      this.btnGoShop.addEventListener("click", () => this.callbacks.onOpenShopFromGameOver());
      this.btnMute.addEventListener("click", () => this.callbacks.onToggleMute());
      window.addEventListener(
        "touchstart",
        () => {
          this.touchDpad.classList.add("visible");
        },
        { passive: true, once: true }
      );
      window.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          if (this.currentScreen === "title" && !this.btnStart.disabled) {
            this.callbacks.onStart();
          } else if (this.currentScreen === "shop") {
            this.callbacks.onNextDive();
          } else if (this.currentScreen === "gameover") {
            this.callbacks.onRestart();
          }
        }
      });
      this.bindHoldButton(this.btnPump, (v) => {
        this.touchInput.pump = v;
      });
      this.bindHoldButton(this.btnVent, (v) => {
        this.touchInput.vent = v;
      });
      this.touchDpad.querySelectorAll(".pad-btn").forEach((btn) => {
        const dir = btn.dataset.dir;
        this.bindHoldButton(btn, (v) => {
          this.touchInput[dir] = v;
        });
      });
    }
    clearTouchInput() {
      this.touchInput.left = false;
      this.touchInput.right = false;
      this.touchInput.up = false;
      this.touchInput.down = false;
      this.touchInput.pump = false;
      this.touchInput.vent = false;
    }
    setScreen(screen) {
      this.currentScreen = screen;
      this.titleOverlay.classList.toggle("hidden", screen !== "title");
      this.shopOverlay.classList.toggle("hidden", screen !== "shop");
      this.gameoverOverlay.classList.toggle("hidden", screen !== "gameover");
      this.hudLayer.classList.toggle("hidden", screen !== "playing");
      if (screen !== "playing") {
        this.o2Vignette.style.opacity = "0";
        this.dangerBorder.style.opacity = "0";
        this.alertBanner.classList.add("hidden");
        this.clearTouchInput();
      }
    }
    updateHud(sub, upgrades, cargoValue, credits, round, nearDock, timeSec) {
      this.hudDepth.textContent = `${sub.depthMeters.toFixed(1)}m \xB7 ${sub.pressureAtm.toFixed(1)} atm`;
      const hullPct = Math.max(0, Math.min(100, sub.hull / sub.maxHull * 100));
      this.hudHull.textContent = `${Math.ceil(hullPct)}%`;
      this.hullFill.style.width = `${hullPct.toFixed(1)}%`;
      this.hullFill.style.background = hullPct > 55 ? "linear-gradient(90deg, #27d980, #59ffae)" : hullPct > 28 ? "linear-gradient(90deg, #ff9900, #ffd147)" : "linear-gradient(90deg, #ff2e44, #ff6b6b)";
      this.hudHull.className = `stat-val ${hullPct > 55 ? "green" : hullPct > 28 ? "warn" : "danger"}`;
      const o2Pct = Math.max(0, Math.min(100, sub.oxygen / sub.maxOxygen * 100));
      this.hudO2.textContent = `${Math.ceil(sub.oxygen)}s`;
      this.o2Fill.style.width = `${o2Pct.toFixed(1)}%`;
      this.o2Fill.style.background = o2Pct > 35 ? "linear-gradient(90deg, #1aa3ff, #4ef2ff)" : o2Pct > 18 ? "linear-gradient(90deg, #ff9900, #ffd147)" : "linear-gradient(90deg, #ff2e44, #ff6b6b)";
      this.hudO2.className = `stat-val ${o2Pct > 35 ? "cyan" : o2Pct > 18 ? "warn" : "danger"}`;
      if (o2Pct < 38) {
        const base = (38 - o2Pct) / 38;
        const pulse = o2Pct < 18 ? 0.14 * Math.sin(timeSec * 7.5) : 0;
        this.o2Vignette.style.opacity = `${Math.max(0, Math.min(0.95, base * 0.88 + pulse)).toFixed(2)}`;
      } else {
        this.o2Vignette.style.opacity = "0";
      }
      this.hudBoyleEq.textContent = `${sub.refPressure.toFixed(1)}\xD7${Math.round(sub.refVolume)} = ${sub.pressureAtm.toFixed(1)}\xD7${Math.round(sub.volumeLiters)}`;
      this.hudVol.textContent = `Vol: ${Math.round(sub.volumeLiters)} L`;
      this.hudGas.textContent = `n: ${Math.round(sub.gasAmount)} atm\xB7L`;
      const needlePct = Math.max(2, Math.min(98, sub.volumeLiters / 190 * 100));
      this.bladderNeedle.style.left = `${needlePct.toFixed(1)}%`;
      const thresholds = getSafeThresholds(upgrades.hull);
      let statusText = "NEUTRAL BUOYANCY";
      let statusClass = "green";
      let alertText = "";
      let alertIsInfo = false;
      if (sub.zone === "crush") {
        statusText = "CRUSHING! PUMP AIR";
        statusClass = "danger";
        alertText = `IMPLOSION RISK (${Math.round(sub.volumeLiters)} L < ${thresholds.crush} L) \u2014 HOLD PUMP AIR!`;
      } else if (sub.zone === "rupture") {
        statusText = "RUPTURING! VENT AIR";
        statusClass = "danger";
        alertText = `OVER-EXPANSION (${Math.round(sub.volumeLiters)} L > ${thresholds.rupture} L) \u2014 HOLD VENT AIR!`;
      } else if (sub.zone === "low_warn") {
        statusText = "LOW VOL \xB7 PUMP AIR";
        statusClass = "warn";
        alertText = "PRESSURE COMPRESSING BLADDER \u2014 PUMP AIR [E]";
      } else if (sub.zone === "high_warn") {
        statusText = "HIGH VOL \xB7 VENT AIR";
        statusClass = "warn";
        alertText = "GAS EXPANDING FAST \u2014 VENT AIR [Q]";
      } else if (sub.inThermalPlume) {
        statusText = "THERMAL UPDRAFT!";
        statusClass = "warn";
        alertText = "HOT THERMAL PLUME! VENT AIR AS YOU RISE!";
      } else if (sub.volumeLiters < 90) {
        statusText = "SINKING (NEG BUOYANCY)";
        statusClass = "cyan";
      } else if (sub.volumeLiters > 110) {
        statusText = "RISING (POS BUOYANCY)";
        statusClass = "cyan";
      }
      if (!alertText && o2Pct < 22) {
        alertText = "LOW OXYGEN \u2014 RETURN TO SURFACE DOCK!";
      } else if (!alertText && nearDock && cargoValue > 0) {
        alertText = "DOCKING AT RESEARCH VESSEL \u2014 BANKING MINERALS!";
        alertIsInfo = true;
      }
      this.bladderStatus.textContent = statusText;
      this.bladderStatus.className = statusClass;
      if (alertText) {
        this.alertBanner.textContent = alertText;
        this.alertBanner.classList.remove("hidden");
        this.alertBanner.classList.toggle("info", alertIsInfo);
      } else {
        this.alertBanner.classList.add("hidden");
      }
      if (sub.zone === "crush" || sub.zone === "rupture") {
        const pulse = 0.55 + 0.4 * Math.sin(timeSec * 14);
        this.dangerBorder.style.opacity = pulse.toFixed(2);
      } else if (sub.zone === "low_warn" || sub.zone === "high_warn") {
        const pulse = 0.22 + 0.16 * Math.sin(timeSec * 9);
        this.dangerBorder.style.opacity = pulse.toFixed(2);
      } else {
        this.dangerBorder.style.opacity = "0";
      }
      this.btnPump.classList.toggle("active", sub.pumping);
      this.btnVent.classList.toggle("active", sub.venting);
      this.hudCargo.textContent = `${cargoValue} \u25C6`;
      this.hudCredits.textContent = `${credits} cr`;
      this.btnDiveBadge.textContent = `DIVE #${round}`;
    }
    renderShop(bankedThisDive, credits, highScore, upgrades) {
      this.shopBanked.textContent = `+${bankedThisDive} cr`;
      this.shopCredits.textContent = `${credits} cr`;
      this.shopBest.textContent = `${highScore}`;
      this.upgradeGrid.innerHTML = "";
      for (const spec of UPGRADE_SPECS) {
        const lvl = upgrades[spec.id];
        const maxed = lvl >= spec.maxLevel;
        const cost = getUpgradeCost(spec, lvl);
        const canAfford = !maxed && credits >= cost;
        const card = document.createElement("div");
        card.className = "upgrade-card";
        card.innerHTML = `
        <div>
          <div class="upgrade-title">
            <span>${spec.name}</span>
            <span style="color:var(--accent-cyan);font-size:12px;">LV ${lvl}/${spec.maxLevel}</span>
          </div>
          <div class="upgrade-desc">${spec.desc}</div>
        </div>
      `;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "upgrade-buy-btn";
        btn.disabled = !canAfford;
        btn.textContent = maxed ? "MAXED OUT" : `UPGRADE \xB7 ${cost} cr`;
        btn.addEventListener("click", () => this.callbacks.onBuyUpgrade(spec.id));
        card.appendChild(btn);
        this.upgradeGrid.appendChild(card);
      }
    }
    renderGameOver(reason, score, highScore, maxDepth, mineralsCollected) {
      if (reason === "oxygen") {
        this.goTitle.textContent = "OXYGEN DEPLETED";
        this.goReason.textContent = "Your rebreather ran dry before reaching the surface vessel. Upgrade O\u2082 tanks or dock earlier!";
      } else if (reason === "crush") {
        this.goTitle.textContent = "HULL IMPLODED";
        this.goReason.textContent = "Hydrostatic pressure crushed the air bladder (P\u2191 \u2192 V\u2193). Pump more air as you descend!";
      } else {
        this.goTitle.textContent = "BLADDER RUPTURED";
        this.goReason.textContent = "Rapid ascent caused trapped gas to over-expand (P\u2193 \u2192 V\u2191). Vent air in controlled stages!";
      }
      this.goScore.textContent = `${score}`;
      this.goHigh.textContent = `${highScore}`;
      this.goDepth.textContent = `${Math.round(maxDepth)}m`;
      this.goMinerals.textContent = `${mineralsCollected}`;
    }
  };

  // src/scenes/DiveScene.ts
  var DOCK_X = 520;
  var DOCK_Y = SURFACE_Y - 12;
  var DiveScene = class extends import_phaser.default.Scene {
    audio;
    ui;
    saveData = structuredClone(DEFAULT_SAVE);
    unsubAutoSave = null;
    screen = "title";
    paused = false;
    sub;
    score = 0;
    cargoValue = 0;
    bankedThisDive = 0;
    mineralsCollected = 0;
    maxDepthReached = 0;
    timeSec = 0;
    alarmTimer = 0;
    damageFlashTimer = 0;
    dockCooldown = 0;
    bubbleSpawnTimer = 0;
    ventBubbleTimer = 0;
    // World display objects
    oceanBg;
    reefParallax;
    trenchFloor;
    depthDarkness;
    waterSurfaceGfx;
    depthRulerGfx;
    plumeGfx;
    bladderGfx;
    headlightGfx;
    dockSprite;
    dockBeaconGfx;
    subSprite;
    minerals = [];
    vents = [];
    bubbles = [];
    ambientSpecks = [];
    // Keyboard bindings
    keys;
    resizeHandler = null;
    constructor() {
      super({ key: "DiveScene" });
    }
    preload() {
      this.load.image("ocean_bg", "assets/backgrounds/ocean_bg.png");
      this.load.image("reef_parallax", "assets/backgrounds/reef_parallax.png");
      this.load.image("trench_floor", "assets/backgrounds/trench_floor.png");
      this.load.image("submarine", "assets/sprites/submarine.png");
      this.load.image("mineral_cyan", "assets/sprites/mineral_cyan.png");
      this.load.image("mineral_amber", "assets/sprites/mineral_amber.png");
      this.load.image("mineral_violet", "assets/sprites/mineral_violet.png");
      this.load.image("thermal_vent", "assets/sprites/thermal_vent.png");
      this.load.image("dock_station", "assets/sprites/dock_station.png");
    }
    create() {
      this.minerals = [];
      this.vents = [];
      this.bubbles = [];
      this.ambientSpecks = [];
      this.timeSec = 0;
      this.alarmTimer = 0;
      this.damageFlashTimer = 0;
      this.dockCooldown = 0;
      this.paused = false;
      this.createProceduralTextures();
      if (!this.audio) {
        this.audio = new AudioManager(false);
      }
      if (!this.ui) {
        this.ui = new GameUI({
          onStart: () => this.startDive(),
          onNextDive: () => this.startNextDive(),
          onRestart: () => this.restartDive(),
          onOpenShopFromGameOver: () => this.openShop(0),
          onBuyUpgrade: (id) => this.buyUpgrade(id),
          onToggleMute: () => {
            this.audio.unlock();
            const muted = this.audio.toggleMute();
            this.saveData.muted = muted;
            this.ui.setMutedLabel(muted);
            saveProgress(this.saveData);
          }
        });
      }
      loadSaveData().then((loaded) => {
        this.saveData = loaded;
        this.audio.setMuted(loaded.muted);
        this.ui.setMutedLabel(loaded.muted);
      });
      if (this.unsubAutoSave) {
        this.unsubAutoSave();
      }
      this.unsubAutoSave = registerAutoSave(() => this.saveData);
      this.cameras.main.setBounds(0, 0, WORLD_WIDTH, FLOOR_Y + 80);
      this.cameras.main.setBackgroundColor("#020a18");
      const vw = this.scale.width;
      const vh = this.scale.height;
      this.oceanBg = this.add.tileSprite(0, 0, vw, vh, "ocean_bg").setOrigin(0, 0).setScrollFactor(0).setDepth(0);
      this.reefParallax = this.add.tileSprite(0, 0, vw, vh, "reef_parallax").setOrigin(0, 0).setScrollFactor(0).setAlpha(0.78).setDepth(1);
      this.depthDarkness = this.add.rectangle(0, 0, vw, vh, 67350, 0.08).setOrigin(0, 0).setScrollFactor(0).setDepth(2);
      this.depthRulerGfx = this.add.graphics().setDepth(3);
      this.drawDepthRulers();
      this.waterSurfaceGfx = this.add.graphics().setDepth(4);
      this.trenchFloor = this.add.tileSprite(0, FLOOR_Y - 220, WORLD_WIDTH, 320, "trench_floor").setOrigin(0, 0).setTileScale(0.55, 0.55).setDepth(5);
      this.plumeGfx = this.add.graphics().setDepth(6);
      this.spawnThermalVents();
      this.spawnMinerals();
      this.dockBeaconGfx = this.add.graphics().setDepth(7);
      this.dockSprite = this.add.image(DOCK_X, DOCK_Y, "dock_station").setScale(0.58).setOrigin(0.5, 0.5).setDepth(8);
      this.add.text(DOCK_X, DOCK_Y - 82, "RESEARCH DOCK \xB7 BANK & UPGRADE", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        color: "#6effc8",
        stroke: "#02121f",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(9);
      this.headlightGfx = this.add.graphics().setDepth(9);
      this.subSprite = this.add.image(DOCK_X, SURFACE_Y + 95, "submarine").setScale(0.36).setOrigin(0.5, 0.5).setDepth(10);
      this.bladderGfx = this.add.graphics().setDepth(11);
      for (let i = 0; i < 42; i++) {
        const sx = import_phaser.default.Math.Between(60, WORLD_WIDTH - 60);
        const sy = import_phaser.default.Math.Between(SURFACE_Y + 80, FLOOR_Y - 80);
        const tint = i % 3 === 0 ? 5174015 : i % 3 === 1 ? 6225840 : 16758876;
        const img = this.add.image(sx, sy, "glow_dot").setScale(import_phaser.default.Math.FloatBetween(0.18, 0.45)).setTint(tint).setAlpha(import_phaser.default.Math.FloatBetween(0.25, 0.65)).setDepth(4);
        this.ambientSpecks.push({
          img,
          speedY: import_phaser.default.Math.FloatBetween(-10, -24),
          phase: import_phaser.default.Math.FloatBetween(0, Math.PI * 2)
        });
      }
      this.sub = createInitialSubState(this.saveData.upgrades);
      this.syncSubSprite();
      this.cameras.main.startFollow(this.subSprite, true, 0.1, 0.1);
      if (this.input.keyboard) {
        this.keys = {
          w: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          a: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          s: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          d: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
          up: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.UP),
          down: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.DOWN),
          left: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.LEFT),
          right: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.RIGHT),
          e: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.E),
          q: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.Q),
          space: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE),
          shift: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SHIFT)
        };
      }
      this.applyLayout(vw, vh);
      this.resizeHandler = (gameSize) => {
        this.applyLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = null;
        }
        if (this.unsubAutoSave) {
          this.unsubAutoSave();
          this.unsubAutoSave = null;
        }
      });
      this.ui.setScreen("title");
      this.ui.setReady();
      this.registerWindowHandle();
    }
    createProceduralTextures() {
      if (!this.textures.exists("glow_dot")) {
        const c = this.textures.createCanvas("glow_dot", 32, 32);
        if (c) {
          const ctx = c.getContext();
          const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
          grad.addColorStop(0, "rgba(255,255,255,1)");
          grad.addColorStop(0.45, "rgba(180,245,255,0.65)");
          grad.addColorStop(1, "rgba(56,232,255,0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 32, 32);
          c.refresh();
        }
      }
      if (!this.textures.exists("bubble_ring")) {
        const c = this.textures.createCanvas("bubble_ring", 24, 24);
        if (c) {
          const ctx = c.getContext();
          ctx.strokeStyle = "rgba(190, 248, 255, 0.9)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(12, 12, 9, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
          ctx.beginPath();
          ctx.arc(9, 8, 2.5, 0, Math.PI * 2);
          ctx.fill();
          c.refresh();
        }
      }
    }
    applyLayout(w, h) {
      if (!this.oceanBg || !this.reefParallax || !this.depthDarkness) return;
      const zoom = w < 700 || h < 440 ? 0.76 : w < 960 ? 0.88 : 1;
      this.cameras.main.setZoom(zoom);
      const coverW = Math.ceil(w / zoom) + 16;
      const coverH = Math.ceil(h / zoom) + 16;
      const offX = Math.floor((w - coverW) / 2);
      const offY = Math.floor((h - coverH) / 2);
      this.oceanBg.setPosition(offX, offY).setSize(coverW, coverH);
      const bgScale = Math.max(coverW / 2048, coverH / 1024);
      this.oceanBg.setTileScale(bgScale, bgScale);
      this.reefParallax.setPosition(offX, offY).setSize(coverW, coverH);
      const reefScale = Math.max(0.55, coverH / 1024);
      this.reefParallax.setTileScale(reefScale, reefScale);
      this.depthDarkness.setPosition(offX, offY).setSize(coverW, coverH);
    }
    drawDepthRulers() {
      const g = this.depthRulerGfx;
      g.clear();
      for (let m = 10; m <= 95; m += 10) {
        const y = SURFACE_Y + m * PX_PER_METER;
        const p = (1 + m / 10).toFixed(1);
        g.lineStyle(1, 3729663, 0.14);
        for (let x = 80; x < WORLD_WIDTH - 80; x += 48) {
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x + 22, y);
          g.strokePath();
        }
        for (let x = 280; x < WORLD_WIDTH; x += 820) {
          this.add.text(x, y - 16, `${m}m \xB7 ${p} atm`, {
            fontFamily: "SpaceMono, monospace",
            fontSize: "12px",
            color: "#6ad8ee"
          }).setAlpha(0.48).setDepth(3);
        }
      }
    }
    spawnThermalVents() {
      const ventConfigs = [
        { x: 960, plumeHeight: 480, strength: 1 },
        { x: 1620, plumeHeight: 560, strength: 1.15 },
        { x: 2240, plumeHeight: 520, strength: 1.08 },
        { x: 2880, plumeHeight: 610, strength: 1.2 },
        { x: 3300, plumeHeight: 540, strength: 1.12 }
      ];
      for (const cfg of ventConfigs) {
        const sprite = this.add.image(cfg.x, FLOOR_Y - 120, "thermal_vent").setScale(0.6).setOrigin(0.5, 0.5).setDepth(7);
        this.vents.push({
          sprite,
          x: cfg.x,
          baseY: FLOOR_Y - 210,
          plumeHeight: cfg.plumeHeight,
          plumeHalfWidth: 56,
          strength: cfg.strength,
          phase: import_phaser.default.Math.FloatBetween(0, Math.PI * 2)
        });
      }
    }
    spawnMinerals() {
      for (const m of this.minerals) {
        m.sprite.destroy();
        m.glow.destroy();
      }
      this.minerals = [];
      const placements = [
        // Shallow / Mid Cyan Quartz (25 cr)
        { x: 740, depthM: 18, tier: "cyan" },
        { x: 1120, depthM: 25, tier: "cyan" },
        { x: 1460, depthM: 22, tier: "cyan" },
        { x: 1920, depthM: 32, tier: "cyan" },
        { x: 2480, depthM: 28, tier: "cyan" },
        { x: 3060, depthM: 35, tier: "cyan" },
        { x: 420, depthM: 38, tier: "cyan" },
        // Deep Amber Hydrothermal (60 cr)
        { x: 640, depthM: 52, tier: "amber" },
        { x: 1220, depthM: 58, tier: "amber" },
        { x: 1780, depthM: 54, tier: "amber" },
        { x: 2120, depthM: 66, tier: "amber" },
        { x: 2660, depthM: 60, tier: "amber" },
        { x: 3180, depthM: 68, tier: "amber" },
        { x: 860, depthM: 70, tier: "amber" },
        // Abyssal Violet Crystals near trench floor (125 cr)
        { x: 520, depthM: 88, tier: "violet" },
        { x: 1320, depthM: 92, tier: "violet" },
        { x: 1960, depthM: 94, tier: "violet" },
        { x: 2540, depthM: 91, tier: "violet" },
        { x: 3080, depthM: 95, tier: "violet" },
        { x: 3420, depthM: 90, tier: "violet" }
      ];
      for (const p of placements) {
        const x = p.x + import_phaser.default.Math.Between(-35, 35);
        const y = SURFACE_Y + p.depthM * PX_PER_METER;
        const key = p.tier === "cyan" ? "mineral_cyan" : p.tier === "amber" ? "mineral_amber" : "mineral_violet";
        const value = p.tier === "cyan" ? 25 : p.tier === "amber" ? 60 : 125;
        const glowTint = p.tier === "cyan" ? 3729663 : p.tier === "amber" ? 16759608 : 15228671;
        const scale = p.tier === "violet" ? 0.3 : 0.26;
        const glow = this.add.image(x, y, "glow_dot").setScale(2.6).setTint(glowTint).setAlpha(0.38).setDepth(7);
        const sprite = this.add.image(x, y, key).setScale(scale).setOrigin(0.5, 0.5).setDepth(8);
        this.minerals.push({
          sprite,
          glow,
          x,
          y,
          baseY: y,
          value,
          phase: import_phaser.default.Math.FloatBetween(0, Math.PI * 2),
          collected: false
        });
      }
    }
    startDive() {
      this.audio.unlock();
      this.audio.play("click", 0.5, 50);
      this.cargoValue = 0;
      this.bankedThisDive = 0;
      this.sub = createInitialSubState(this.saveData.upgrades);
      this.dockCooldown = 2;
      this.screen = "playing";
      this.ui.setScreen("playing");
      this.syncSubSprite();
      this.syncWindowState();
    }
    startNextDive() {
      this.audio.unlock();
      this.audio.play("click", 0.5, 50);
      this.saveData.round += 1;
      saveProgress(this.saveData);
      this.spawnMinerals();
      this.startDive();
    }
    restartDive() {
      this.audio.unlock();
      this.audio.play("click", 0.5, 50);
      this.score = 0;
      this.mineralsCollected = 0;
      this.maxDepthReached = 0;
      this.spawnMinerals();
      this.startDive();
    }
    openShop(bankedAmount = 0) {
      this.bankedThisDive = bankedAmount;
      this.screen = "shop";
      this.ui.renderShop(
        this.bankedThisDive,
        this.saveData.credits,
        this.saveData.highScore,
        this.saveData.upgrades
      );
      this.ui.setScreen("shop");
      this.syncWindowState();
    }
    buyUpgrade(id) {
      this.audio.unlock();
      const spec = UPGRADE_SPECS.find((s) => s.id === id);
      if (!spec) return;
      const lvl = this.saveData.upgrades[id];
      if (lvl >= spec.maxLevel) return;
      const cost = getUpgradeCost(spec, lvl);
      if (this.saveData.credits < cost) return;
      this.saveData.credits -= cost;
      this.saveData.upgrades[id] = lvl + 1;
      saveProgress(this.saveData);
      this.audio.play("dock", 0.55, 60);
      this.ui.renderShop(
        this.bankedThisDive,
        this.saveData.credits,
        this.saveData.highScore,
        this.saveData.upgrades
      );
      this.syncWindowState();
    }
    triggerGameOver(reason) {
      this.screen = "gameover";
      this.audio.play("hull_hit", 0.7, 100);
      if (this.score > this.saveData.highScore) {
        this.saveData.highScore = this.score;
        saveProgress(this.saveData);
      }
      this.ui.renderGameOver(
        reason,
        this.score,
        this.saveData.highScore,
        this.maxDepthReached,
        this.mineralsCollected
      );
      this.ui.setScreen("gameover");
      this.syncWindowState();
    }
    pollInput() {
      const t = this.ui.touchInput;
      const k = this.keys;
      let left = t.left || Boolean(k?.a.isDown || k?.left.isDown);
      let right = t.right || Boolean(k?.d.isDown || k?.right.isDown);
      let up = t.up || Boolean(k?.w.isDown || k?.up.isDown);
      let down = t.down || Boolean(k?.s.isDown || k?.down.isDown);
      let pump = t.pump || Boolean(k?.e.isDown || k?.space.isDown);
      let vent = t.vent || Boolean(k?.q.isDown || k?.shift.isDown);
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[0];
      if (pad) {
        const ax0 = pad.axes[0] ?? 0;
        const ax1 = pad.axes[1] ?? 0;
        if (ax0 < -0.25 || pad.buttons[14]?.pressed) left = true;
        if (ax0 > 0.25 || pad.buttons[15]?.pressed) right = true;
        if (ax1 < -0.25 || pad.buttons[12]?.pressed) up = true;
        if (ax1 > 0.25 || pad.buttons[13]?.pressed) down = true;
        if (pad.buttons[0]?.pressed || pad.buttons[7]?.pressed) pump = true;
        if (pad.buttons[1]?.pressed || pad.buttons[6]?.pressed) vent = true;
      }
      return { left, right, up, down, pump, vent };
    }
    update(_time, delta) {
      if (this.paused) return;
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.timeSec += dt;
      if (this.screen !== "playing") {
        this.sub.x = DOCK_X + Math.sin(this.timeSec * 0.45) * 40;
        this.sub.y = SURFACE_Y + 125 + Math.sin(this.timeSec * 1.1) * 14;
        this.sub.facingRight = Math.cos(this.timeSec * 0.45) >= 0;
        this.syncSubSprite();
        this.renderWorldEffects(dt);
        this.syncWindowState();
        return;
      }
      if (this.dockCooldown > 0) {
        this.dockCooldown = Math.max(0, this.dockCooldown - dt);
      }
      const input = this.pollInput();
      let inPlume = false;
      let maxPlumeStrength = 0;
      for (const v of this.vents) {
        const dx = Math.abs(this.sub.x - v.x);
        const dy = v.baseY - this.sub.y;
        if (dx < v.plumeHalfWidth && dy > -20 && dy < v.plumeHeight) {
          inPlume = true;
          const heightFalloff = 1 - Math.max(0, dy) / v.plumeHeight;
          maxPlumeStrength = Math.max(maxPlumeStrength, v.strength * (0.55 + 0.45 * heightFalloff));
        }
      }
      const stepRes = stepSubmarinePhysics(
        this.sub,
        input,
        this.saveData.upgrades,
        dt,
        inPlume,
        maxPlumeStrength
      );
      if (this.sub.depthMeters > this.maxDepthReached) {
        this.maxDepthReached = this.sub.depthMeters;
      }
      if (this.sub.pumping) {
        this.audio.play("pump", 0.34, 190);
      } else if (this.sub.venting) {
        this.audio.play("vent", 0.38, 175);
      }
      if (inPlume) {
        this.audio.play("vent_plume", 0.38, 360);
        this.cameras.main.shake(90, 25e-4);
      }
      if (this.sub.zone === "crush" || this.sub.zone === "rupture") {
        this.alarmTimer -= dt;
        if (this.alarmTimer <= 0) {
          this.audio.play("alarm", 0.55, 120);
          this.alarmTimer = 0.34;
        }
      } else if (this.sub.zone === "low_warn" || this.sub.zone === "high_warn") {
        this.alarmTimer -= dt;
        if (this.alarmTimer <= 0) {
          this.audio.play("alarm", 0.32, 220);
          this.alarmTimer = 0.68;
        }
      } else {
        this.alarmTimer = 0;
      }
      if (stepRes.hullDamaged) {
        this.damageFlashTimer = 0.14;
        this.audio.play("hull_hit", 0.48, 420);
        this.cameras.main.shake(110, 4e-3);
      }
      if (this.damageFlashTimer > 0) {
        this.damageFlashTimer = Math.max(0, this.damageFlashTimer - dt);
        if (this.damageFlashTimer > 0) {
          this.subSprite.setTint(16732771).setTintMode(import_phaser.default.TintModes.FILL);
        } else {
          this.subSprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
        }
      }
      this.bubbleSpawnTimer -= dt;
      if (this.bubbleSpawnTimer <= 0) {
        if (this.sub.venting) {
          this.spawnBubble(this.sub.x, this.sub.y + 18, import_phaser.default.Math.FloatBetween(-26, 26), -110);
          this.spawnBubble(this.sub.x + import_phaser.default.Math.Between(-14, 14), this.sub.y + 16, import_phaser.default.Math.FloatBetween(-20, 20), -95);
          this.bubbleSpawnTimer = 0.045;
        } else if (input.left || input.right || input.up || input.down) {
          const dir = this.sub.facingRight ? -1 : 1;
          this.spawnBubble(this.sub.x + dir * 74, this.sub.y + 4, dir * 35, -45);
          this.bubbleSpawnTimer = 0.09;
        }
      }
      for (const m of this.minerals) {
        if (m.collected) continue;
        const dx = this.sub.x - m.x;
        const dy = this.sub.y - m.y;
        if (dx * dx + dy * dy < 68 * 68) {
          m.collected = true;
          m.sprite.setVisible(false);
          m.glow.setVisible(false);
          this.cargoValue += m.value;
          this.score += m.value;
          this.mineralsCollected += 1;
          this.audio.play("mineral", 0.6, 50);
          this.spawnFloatingText(m.x, m.y - 18, `+${m.value} \u25C6`, "#ffe066");
          for (let i = 0; i < 6; i++) {
            this.spawnBubble(
              m.x + import_phaser.default.Math.Between(-16, 16),
              m.y + import_phaser.default.Math.Between(-16, 16),
              import_phaser.default.Math.FloatBetween(-45, 45),
              import_phaser.default.Math.FloatBetween(-90, -35)
            );
          }
        }
      }
      const distToDock = import_phaser.default.Math.Distance.Between(this.sub.x, this.sub.y, DOCK_X, DOCK_Y + 62);
      const nearDock = distToDock < 118;
      if (nearDock && this.dockCooldown <= 0 && this.cargoValue > 0) {
        const banked = this.cargoValue;
        this.saveData.credits += banked;
        this.cargoValue = 0;
        if (this.score > this.saveData.highScore) {
          this.saveData.highScore = this.score;
        }
        saveProgress(this.saveData);
        this.audio.play("dock", 0.65, 100);
        this.openShop(banked);
        return;
      }
      if (this.sub.hull <= 0) {
        this.triggerGameOver(stepRes.damageReason ?? (this.sub.volumeLiters < 100 ? "crush" : "rupture"));
        return;
      }
      if (this.sub.oxygen <= 0) {
        this.triggerGameOver("oxygen");
        return;
      }
      this.syncSubSprite();
      this.renderWorldEffects(dt);
      this.ui.updateHud(
        this.sub,
        this.saveData.upgrades,
        this.cargoValue,
        this.saveData.credits,
        this.saveData.round,
        nearDock,
        this.timeSec
      );
      this.syncWindowState();
    }
    syncSubSprite() {
      this.subSprite.setPosition(this.sub.x, this.sub.y);
      this.subSprite.setFlipX(!this.sub.facingRight);
      const tilt = import_phaser.default.Math.Clamp(this.sub.vy * 55e-5, -0.18, 0.18);
      this.subSprite.setRotation(this.sub.facingRight ? tilt : -tilt);
    }
    renderWorldEffects(dt) {
      const cam = this.cameras.main;
      this.oceanBg.tilePositionX = cam.scrollX * 0.14;
      this.oceanBg.tilePositionY = cam.scrollY * 0.08;
      this.reefParallax.tilePositionX = cam.scrollX * 0.36;
      this.reefParallax.tilePositionY = Math.max(0, (cam.scrollY - 300) * 0.18);
      const depthRatio = import_phaser.default.Math.Clamp(this.sub.depthMeters / 100, 0, 1);
      this.depthDarkness.setAlpha(0.05 + depthRatio * 0.56);
      this.waterSurfaceGfx.clear();
      this.waterSurfaceGfx.fillStyle(5174015, 0.22);
      this.waterSurfaceGfx.fillRect(0, SURFACE_Y - 12, WORLD_WIDTH, 10);
      this.waterSurfaceGfx.lineStyle(3, 10287103, 0.72);
      this.waterSurfaceGfx.beginPath();
      for (let x = 0; x <= WORLD_WIDTH; x += 60) {
        const wy = SURFACE_Y - 10 + Math.sin(x * 0.015 + this.timeSec * 2.4) * 4;
        if (x === 0) this.waterSurfaceGfx.moveTo(x, wy);
        else this.waterSurfaceGfx.lineTo(x, wy);
      }
      this.waterSurfaceGfx.strokePath();
      this.dockBeaconGfx.clear();
      const beaconPulse = 0.22 + 0.12 * Math.sin(this.timeSec * 3.5);
      this.dockBeaconGfx.fillStyle(3732130, beaconPulse);
      this.dockBeaconGfx.fillTriangle(
        DOCK_X - 42,
        DOCK_Y + 34,
        DOCK_X + 42,
        DOCK_Y + 34,
        DOCK_X + 86,
        DOCK_Y + 135
      );
      this.dockBeaconGfx.fillTriangle(
        DOCK_X - 42,
        DOCK_Y + 34,
        DOCK_X + 86,
        DOCK_Y + 135,
        DOCK_X - 86,
        DOCK_Y + 135
      );
      this.plumeGfx.clear();
      this.ventBubbleTimer -= dt;
      for (const v of this.vents) {
        const topY = v.baseY - v.plumeHeight;
        const sway = Math.sin(this.timeSec * 3.2 + v.phase) * 14;
        this.plumeGfx.fillStyle(16739115, 0.12);
        this.plumeGfx.fillTriangle(
          v.x - 16,
          v.baseY,
          v.x + 16,
          v.baseY,
          v.x + v.plumeHalfWidth + sway,
          topY
        );
        this.plumeGfx.fillTriangle(
          v.x - 16,
          v.baseY,
          v.x + v.plumeHalfWidth + sway,
          topY,
          v.x - v.plumeHalfWidth + sway,
          topY
        );
        for (let i = 0; i < 4; i++) {
          const prog = (this.timeSec * 0.9 + i * 0.25 + v.phase) % 1;
          const ry = v.baseY - prog * v.plumeHeight;
          const rw = 14 + prog * 36;
          const rx = v.x + Math.sin(prog * 8 + this.timeSec * 4 + v.phase) * 10;
          this.plumeGfx.lineStyle(3, 16754253, (1 - prog) * 0.55);
          this.plumeGfx.strokeEllipse(rx, ry, rw * 1.5, 14);
        }
        if (this.ventBubbleTimer <= 0 && Math.abs(v.x - this.sub.x) < 1100) {
          this.spawnBubble(
            v.x + import_phaser.default.Math.Between(-16, 16),
            v.baseY - 12,
            import_phaser.default.Math.FloatBetween(-18, 18),
            import_phaser.default.Math.FloatBetween(-210, -145)
          );
        }
      }
      if (this.ventBubbleTimer <= 0) {
        this.ventBubbleTimer = 0.14;
      }
      this.headlightGfx.clear();
      const dir = this.sub.facingRight ? 1 : -1;
      const noseX = this.sub.x + dir * 70;
      const noseY = this.sub.y + 4;
      const baseAlpha = 0.05 + depthRatio * 0.09;
      this.headlightGfx.fillStyle(16773544, baseAlpha * 0.55);
      this.headlightGfx.fillTriangle(
        noseX,
        noseY - 6,
        noseX + dir * 340,
        noseY - 102,
        noseX + dir * 340,
        noseY + 106
      );
      this.headlightGfx.fillStyle(16774850, baseAlpha * 0.85);
      this.headlightGfx.fillTriangle(
        noseX,
        noseY - 5,
        noseX + dir * 240,
        noseY - 58,
        noseX + dir * 240,
        noseY + 62
      );
      this.headlightGfx.fillStyle(16777215, baseAlpha * 0.95);
      this.headlightGfx.fillTriangle(
        noseX,
        noseY - 3,
        noseX + dir * 130,
        noseY - 24,
        noseX + dir * 130,
        noseY + 28
      );
      this.drawFlexingBladder();
      for (const m of this.minerals) {
        if (m.collected) continue;
        const bob = Math.sin(this.timeSec * 2.4 + m.phase) * 4;
        m.y = m.baseY + bob;
        m.sprite.y = m.y;
        m.glow.y = m.y;
        m.glow.setAlpha(0.28 + 0.16 * Math.sin(this.timeSec * 3.4 + m.phase));
      }
      for (const sp of this.ambientSpecks) {
        sp.img.y += sp.speedY * dt;
        sp.img.x += Math.sin(this.timeSec * 1.2 + sp.phase) * 8 * dt;
        if (sp.img.y < SURFACE_Y + 30) {
          sp.img.y = FLOOR_Y - 60;
        }
      }
      for (let i = this.bubbles.length - 1; i >= 0; i--) {
        const b = this.bubbles[i];
        b.life += dt;
        if (b.life >= b.maxLife || b.sprite.y < SURFACE_Y) {
          b.sprite.destroy();
          this.bubbles.splice(i, 1);
          continue;
        }
        b.sprite.x += b.vx * dt + Math.sin(b.life * 8) * 14 * dt;
        b.sprite.y += b.vy * dt;
        b.sprite.setAlpha(1 - b.life / b.maxLife);
      }
    }
    drawFlexingBladder() {
      const g = this.bladderGfx;
      g.clear();
      const dir = this.sub.facingRight ? 1 : -1;
      const cx = this.sub.x - dir * 10;
      const cy = this.sub.y + 22;
      const volRatio = import_phaser.default.Math.Clamp(this.sub.volumeLiters / 100, 0.32, 1.75);
      const breath = Math.sin(this.timeSec * (this.sub.zone === "safe" ? 3 : 11)) * 1.4;
      const bw = 54 * (0.72 + 0.28 * volRatio);
      const bh = Math.max(8, 16 * volRatio + breath);
      const thresholds = getSafeThresholds(this.saveData.upgrades.hull);
      let fillColor = 3729663;
      let strokeColor = 13171711;
      if (this.sub.volumeLiters < thresholds.crush || this.sub.volumeLiters > thresholds.rupture) {
        fillColor = 16726866;
        strokeColor = 16765142;
      } else if (this.sub.volumeLiters < thresholds.lowWarn || this.sub.volumeLiters > thresholds.highWarn) {
        fillColor = 16756267;
        strokeColor = 16773314;
      }
      if (volRatio > 1.25 || this.sub.pumping) {
        g.fillStyle(fillColor, 0.24);
        g.fillRoundedRect(cx - bw / 2 - 4, cy - bh / 2 - 4, bw + 8, bh + 8, (bh + 8) * 0.45);
      }
      g.fillStyle(fillColor, 0.85);
      g.fillRoundedRect(cx - bw / 2, cy - bh / 2, bw, bh, bh * 0.45);
      g.lineStyle(2, strokeColor, 0.95);
      g.strokeRoundedRect(cx - bw / 2, cy - bh / 2, bw, bh, bh * 0.45);
      g.fillStyle(16777215, 0.45);
      g.fillRoundedRect(cx - bw * 0.34, cy - bh * 0.26, bw * 0.68, Math.max(2, bh * 0.2), 2);
    }
    spawnBubble(x, y, vx, vy) {
      if (this.bubbles.length > 75) return;
      const sprite = this.add.image(x, y, "bubble_ring").setScale(import_phaser.default.Math.FloatBetween(0.32, 0.72)).setDepth(12);
      this.bubbles.push({
        sprite,
        vx,
        vy,
        life: 0,
        maxLife: import_phaser.default.Math.FloatBetween(0.7, 1.4)
      });
    }
    spawnFloatingText(x, y, text, color) {
      const label = this.add.text(x, y, text, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "18px",
        color,
        stroke: "#031222",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(15);
      this.tweens.add({
        targets: label,
        y: y - 48,
        alpha: 0,
        duration: 850,
        ease: "Cubic.easeOut",
        onComplete: () => label.destroy()
      });
    }
    registerWindowHandle() {
      window.game = {
        state: {
          screen: this.screen,
          score: this.score,
          lives: 1,
          round: this.saveData.round,
          credits: this.saveData.credits,
          cargoValue: this.cargoValue,
          mineralsCollected: this.mineralsCollected,
          maxDepth: this.maxDepthReached,
          player: {
            x: this.sub.x,
            y: this.sub.y,
            depthMeters: this.sub.depthMeters,
            pressureAtm: this.sub.pressureAtm,
            volumeLiters: this.sub.volumeLiters,
            gasAmount: this.sub.gasAmount,
            hull: this.sub.hull,
            oxygen: this.sub.oxygen,
            zone: this.sub.zone,
            inThermalPlume: this.sub.inThermalPlume
          }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(stepDt);
          }
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        startDive: () => this.startDive(),
        openShop: () => this.openShop(this.cargoValue),
        restart: () => this.restartDive()
      };
    }
    syncWindowState() {
      if (!window.game) return;
      const s = window.game.state;
      s.screen = this.screen;
      s.score = this.score;
      s.lives = this.sub.hull > 0 ? 1 : 0;
      s.round = this.saveData.round;
      s.credits = this.saveData.credits;
      s.cargoValue = this.cargoValue;
      s.mineralsCollected = this.mineralsCollected;
      s.maxDepth = Math.round(this.maxDepthReached * 10) / 10;
      s.player.x = Math.round(this.sub.x);
      s.player.y = Math.round(this.sub.y);
      s.player.depthMeters = Math.round(this.sub.depthMeters * 10) / 10;
      s.player.pressureAtm = Math.round(this.sub.pressureAtm * 100) / 100;
      s.player.volumeLiters = Math.round(this.sub.volumeLiters * 10) / 10;
      s.player.gasAmount = Math.round(this.sub.gasAmount * 10) / 10;
      s.player.hull = Math.round(this.sub.hull * 10) / 10;
      s.player.oxygen = Math.round(this.sub.oxygen * 10) / 10;
      s.player.zone = this.sub.zone;
      s.player.inThermalPlume = this.sub.inThermalPlume;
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
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]);
      } catch {
      }
    }
    const container = document.getElementById("game-container");
    const width = container?.clientWidth || window.innerWidth || 1280;
    const height = container?.clientHeight || window.innerHeight || 720;
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width,
      height,
      backgroundColor: "#020a18",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        powerPreference: "high-performance"
      },
      callbacks: {
        postBoot: (bootedGame) => {
          enableTileSpriteHardwareRepeat(bootedGame);
          const canvas = bootedGame.canvas;
          if (canvas) {
            canvas.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
            });
          }
        }
      },
      scene: [DiveScene]
    });
    void game;
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      void boot();
    });
  } else {
    void boot();
  }
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWl3RnJleC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvRGl2ZVNjZW5lLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvcGh5c2ljcy50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3VpLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IERpdmVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0RpdmVTY2VuZSc7XG5cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIHVua25vd24gYXMge1xuICAgIHJlbmRlck5vZGVzPzogeyBnZXROb2RlPzogKG5hbWU6IHN0cmluZykgPT4gYW55IH07XG4gIH0pPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpO1xuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCkgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKHRoaXM6IGFueSwgY3R4OiBhbnksIGdvOiBhbnksIGVsOiBhbnkpIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGYudTAgPT09IDAgJiZcbiAgICAgIGYudjAgPT09IDEgJiZcbiAgICAgIGYudTEgPT09IDEgJiZcbiAgICAgIGYudjEgPT09IDA7XG4gICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICBpZiAoaHdSZXBlYXQpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgICBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCA2MDApKSxcbiAgICAgIF0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCBpZiBmb250IGxvYWRpbmcgcHJvbWlzZSByZWplY3RzXG4gICAgfVxuICB9XG5cbiAgY29uc3QgY29udGFpbmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY29udGFpbmVyJyk7XG4gIGNvbnN0IHdpZHRoID0gY29udGFpbmVyPy5jbGllbnRXaWR0aCB8fCB3aW5kb3cuaW5uZXJXaWR0aCB8fCAxMjgwO1xuICBjb25zdCBoZWlnaHQgPSBjb250YWluZXI/LmNsaWVudEhlaWdodCB8fCB3aW5kb3cuaW5uZXJIZWlnaHQgfHwgNzIwO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aCxcbiAgICBoZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzAyMGExOCcsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICBwb3dlclByZWZlcmVuY2U6ICdoaWdoLXBlcmZvcm1hbmNlJyxcbiAgICB9LFxuICAgIGNhbGxiYWNrczoge1xuICAgICAgcG9zdEJvb3Q6IChib290ZWRHYW1lKSA9PiB7XG4gICAgICAgIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChib290ZWRHYW1lKTtcbiAgICAgICAgY29uc3QgY2FudmFzID0gYm9vdGVkR2FtZS5jYW52YXM7XG4gICAgICAgIGlmIChjYW52YXMpIHtcbiAgICAgICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgfSxcbiAgICBzY2VuZTogW0RpdmVTY2VuZV0sXG4gIH0pO1xuXG4gIHZvaWQgZ2FtZTtcbn1cblxuaWYgKGRvY3VtZW50LnJlYWR5U3RhdGUgPT09ICdsb2FkaW5nJykge1xuICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdET01Db250ZW50TG9hZGVkJywgKCkgPT4ge1xuICAgIHZvaWQgYm9vdCgpO1xuICB9KTtcbn0gZWxzZSB7XG4gIHZvaWQgYm9vdCgpO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEF1ZGlvTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7XG4gIGNyZWF0ZUluaXRpYWxTdWJTdGF0ZSxcbiAgRkxPT1JfWSxcbiAgZ2V0U2FmZVRocmVzaG9sZHMsXG4gIGdldFVwZ3JhZGVDb3N0LFxuICBQWF9QRVJfTUVURVIsXG4gIHN0ZXBTdWJtYXJpbmVQaHlzaWNzLFxuICBTVVJGQUNFX1ksXG4gIFVQR1JBREVfU1BFQ1MsXG4gIFdPUkxEX1dJRFRILFxufSBmcm9tICcuLi9waHlzaWNzJztcbmltcG9ydCB7IERFRkFVTFRfU0FWRSwgbG9hZFNhdmVEYXRhLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlUHJvZ3Jlc3MgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBHYW1lU2NyZWVuLCBJbnB1dFN0YXRlLCBTYXZlRGF0YSwgU3ViUGh5c2ljc1N0YXRlLCBVcGdyYWRlTGV2ZWxzIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgR2FtZVVJIH0gZnJvbSAnLi4vdWknO1xuXG5pbnRlcmZhY2UgTWluZXJhbEVudGl0eSB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBnbG93OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBiYXNlWTogbnVtYmVyO1xuICB2YWx1ZTogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xuICBjb2xsZWN0ZWQ6IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBUaGVybWFsVmVudEVudGl0eSB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICB4OiBudW1iZXI7XG4gIGJhc2VZOiBudW1iZXI7XG4gIHBsdW1lSGVpZ2h0OiBudW1iZXI7XG4gIHBsdW1lSGFsZldpZHRoOiBudW1iZXI7XG4gIHN0cmVuZ3RoOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBCdWJibGVQYXJ0aWNsZSB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuY29uc3QgRE9DS19YID0gNTIwO1xuY29uc3QgRE9DS19ZID0gU1VSRkFDRV9ZIC0gMTI7XG5cbmV4cG9ydCBjbGFzcyBEaXZlU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGF1ZGlvITogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIHVpITogR2FtZVVJO1xuICBwcml2YXRlIHNhdmVEYXRhOiBTYXZlRGF0YSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICBwcml2YXRlIHVuc3ViQXV0b1NhdmU6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzdWIhOiBTdWJQaHlzaWNzU3RhdGU7XG5cbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgY2FyZ29WYWx1ZSA9IDA7XG4gIHByaXZhdGUgYmFua2VkVGhpc0RpdmUgPSAwO1xuICBwcml2YXRlIG1pbmVyYWxzQ29sbGVjdGVkID0gMDtcbiAgcHJpdmF0ZSBtYXhEZXB0aFJlYWNoZWQgPSAwO1xuICBwcml2YXRlIHRpbWVTZWMgPSAwO1xuICBwcml2YXRlIGFsYXJtVGltZXIgPSAwO1xuICBwcml2YXRlIGRhbWFnZUZsYXNoVGltZXIgPSAwO1xuICBwcml2YXRlIGRvY2tDb29sZG93biA9IDA7XG4gIHByaXZhdGUgYnViYmxlU3Bhd25UaW1lciA9IDA7XG4gIHByaXZhdGUgdmVudEJ1YmJsZVRpbWVyID0gMDtcblxuICAvLyBXb3JsZCBkaXNwbGF5IG9iamVjdHNcbiAgcHJpdmF0ZSBvY2VhbkJnITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgcmVlZlBhcmFsbGF4ITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgdHJlbmNoRmxvb3IhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBkZXB0aERhcmtuZXNzITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSB3YXRlclN1cmZhY2VHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZGVwdGhSdWxlckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwbHVtZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBibGFkZGVyR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGhlYWRsaWdodEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkb2NrU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGRvY2tCZWFjb25HZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc3ViU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuXG4gIHByaXZhdGUgbWluZXJhbHM6IE1pbmVyYWxFbnRpdHlbXSA9IFtdO1xuICBwcml2YXRlIHZlbnRzOiBUaGVybWFsVmVudEVudGl0eVtdID0gW107XG4gIHByaXZhdGUgYnViYmxlczogQnViYmxlUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIGFtYmllbnRTcGVja3M6IEFycmF5PHsgaW1nOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7IHNwZWVkWTogbnVtYmVyOyBwaGFzZTogbnVtYmVyIH0+ID0gW107XG5cbiAgLy8gS2V5Ym9hcmQgYmluZGluZ3NcbiAgcHJpdmF0ZSBrZXlzIToge1xuICAgIHc6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgYTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBzOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgdXA6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgZG93bjogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBsZWZ0OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHJpZ2h0OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGU6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgcTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBzcGFjZTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBzaGlmdDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgfTtcblxuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI6ICgoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdEaXZlU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdvY2Vhbl9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvb2NlYW5fYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdyZWVmX3BhcmFsbGF4JywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9yZWVmX3BhcmFsbGF4LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndHJlbmNoX2Zsb29yJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy90cmVuY2hfZmxvb3IucG5nJyk7XG5cbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3N1Ym1hcmluZScsICdhc3NldHMvc3ByaXRlcy9zdWJtYXJpbmUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdtaW5lcmFsX2N5YW4nLCAnYXNzZXRzL3Nwcml0ZXMvbWluZXJhbF9jeWFuLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbWluZXJhbF9hbWJlcicsICdhc3NldHMvc3ByaXRlcy9taW5lcmFsX2FtYmVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbWluZXJhbF92aW9sZXQnLCAnYXNzZXRzL3Nwcml0ZXMvbWluZXJhbF92aW9sZXQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0aGVybWFsX3ZlbnQnLCAnYXNzZXRzL3Nwcml0ZXMvdGhlcm1hbF92ZW50LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZG9ja19zdGF0aW9uJywgJ2Fzc2V0cy9zcHJpdGVzL2RvY2tfc3RhdGlvbi5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgc2luZ2xldG9uIHBlci1ydW4gY29sbGVjdGlvbnMgJiB0aW1lcnNcbiAgICB0aGlzLm1pbmVyYWxzID0gW107XG4gICAgdGhpcy52ZW50cyA9IFtdO1xuICAgIHRoaXMuYnViYmxlcyA9IFtdO1xuICAgIHRoaXMuYW1iaWVudFNwZWNrcyA9IFtdO1xuICAgIHRoaXMudGltZVNlYyA9IDA7XG4gICAgdGhpcy5hbGFybVRpbWVyID0gMDtcbiAgICB0aGlzLmRhbWFnZUZsYXNoVGltZXIgPSAwO1xuICAgIHRoaXMuZG9ja0Nvb2xkb3duID0gMDtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuXG4gICAgdGhpcy5jcmVhdGVQcm9jZWR1cmFsVGV4dHVyZXMoKTtcblxuICAgIGlmICghdGhpcy5hdWRpbykge1xuICAgICAgdGhpcy5hdWRpbyA9IG5ldyBBdWRpb01hbmFnZXIoZmFsc2UpO1xuICAgIH1cblxuICAgIGlmICghdGhpcy51aSkge1xuICAgICAgdGhpcy51aSA9IG5ldyBHYW1lVUkoe1xuICAgICAgICBvblN0YXJ0OiAoKSA9PiB0aGlzLnN0YXJ0RGl2ZSgpLFxuICAgICAgICBvbk5leHREaXZlOiAoKSA9PiB0aGlzLnN0YXJ0TmV4dERpdmUoKSxcbiAgICAgICAgb25SZXN0YXJ0OiAoKSA9PiB0aGlzLnJlc3RhcnREaXZlKCksXG4gICAgICAgIG9uT3BlblNob3BGcm9tR2FtZU92ZXI6ICgpID0+IHRoaXMub3BlblNob3AoMCksXG4gICAgICAgIG9uQnV5VXBncmFkZTogKGlkKSA9PiB0aGlzLmJ1eVVwZ3JhZGUoaWQpLFxuICAgICAgICBvblRvZ2dsZU11dGU6ICgpID0+IHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgICAgdGhpcy5zYXZlRGF0YS5tdXRlZCA9IG11dGVkO1xuICAgICAgICAgIHRoaXMudWkuc2V0TXV0ZWRMYWJlbChtdXRlZCk7XG4gICAgICAgICAgc2F2ZVByb2dyZXNzKHRoaXMuc2F2ZURhdGEpO1xuICAgICAgICB9LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gSHlkcmF0ZSBzYXZlZCBzdGF0ZSBhc3luY2hyb25vdXNseSB3aXRob3V0IGJsb2NraW5nIHRpdGxlIHNjcmVlbiBib290XG4gICAgbG9hZFNhdmVEYXRhKCkudGhlbigobG9hZGVkKSA9PiB7XG4gICAgICB0aGlzLnNhdmVEYXRhID0gbG9hZGVkO1xuICAgICAgdGhpcy5hdWRpby5zZXRNdXRlZChsb2FkZWQubXV0ZWQpO1xuICAgICAgdGhpcy51aS5zZXRNdXRlZExhYmVsKGxvYWRlZC5tdXRlZCk7XG4gICAgfSk7XG5cbiAgICBpZiAodGhpcy51bnN1YkF1dG9TYXZlKSB7XG4gICAgICB0aGlzLnVuc3ViQXV0b1NhdmUoKTtcbiAgICB9XG4gICAgdGhpcy51bnN1YkF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiB0aGlzLnNhdmVEYXRhKTtcblxuICAgIC8vIEJ1aWxkIHVuZGVyd2F0ZXIgd29ybGRcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCb3VuZHMoMCwgMCwgV09STERfV0lEVEgsIEZMT09SX1kgKyA4MCk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0QmFja2dyb3VuZENvbG9yKCcjMDIwYTE4Jyk7XG5cbiAgICBjb25zdCB2dyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgdmggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIC8vIDEuIEZhciBvY2VhbiBiYWNrZHJvcCAoc2Nyb2xsRmFjdG9yIDAgKyB0aWxlUG9zaXRpb24gcGFyYWxsYXgpXG4gICAgdGhpcy5vY2VhbkJnID0gdGhpcy5hZGRcbiAgICAgIC50aWxlU3ByaXRlKDAsIDAsIHZ3LCB2aCwgJ29jZWFuX2JnJylcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXRTY3JvbGxGYWN0b3IoMClcbiAgICAgIC5zZXREZXB0aCgwKTtcblxuICAgIC8vIDIuIE1pZGdyb3VuZCBiaW9sdW1pbmVzY2VudCByZWVmIHBhcmFsbGF4XG4gICAgdGhpcy5yZWVmUGFyYWxsYXggPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoMCwgMCwgdncsIHZoLCAncmVlZl9wYXJhbGxheCcpXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0U2Nyb2xsRmFjdG9yKDApXG4gICAgICAuc2V0QWxwaGEoMC43OClcbiAgICAgIC5zZXREZXB0aCgxKTtcblxuICAgIC8vIDMuIERlcHRoIGRhcmtuZXNzIHRpbnQgb3ZlcmxheSAoZGFya2VucyBzbW9vdGhseSBhcyBzdWIgZGVzY2VuZHMpXG4gICAgdGhpcy5kZXB0aERhcmtuZXNzID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgdncsIHZoLCAweDAxMDcxNiwgMC4wOClcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXRTY3JvbGxGYWN0b3IoMClcbiAgICAgIC5zZXREZXB0aCgyKTtcblxuICAgIC8vIDQuIERlcHRoIHJ1bGVyIGxpbmVzICYgc3VyZmFjZSB3YXZlcyBpbiB3b3JsZCBzcGFjZVxuICAgIHRoaXMuZGVwdGhSdWxlckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMyk7XG4gICAgdGhpcy5kcmF3RGVwdGhSdWxlcnMoKTtcblxuICAgIHRoaXMud2F0ZXJTdXJmYWNlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0KTtcblxuICAgIC8vIDUuIFRyZW5jaCBmbG9vciByb2NreSByaWRnZSBhbG9uZyBib3R0b21cbiAgICB0aGlzLnRyZW5jaEZsb29yID0gdGhpcy5hZGRcbiAgICAgIC50aWxlU3ByaXRlKDAsIEZMT09SX1kgLSAyMjAsIFdPUkxEX1dJRFRILCAzMjAsICd0cmVuY2hfZmxvb3InKVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldFRpbGVTY2FsZSgwLjU1LCAwLjU1KVxuICAgICAgLnNldERlcHRoKDUpO1xuXG4gICAgLy8gNi4gVGhlcm1hbCB2ZW50cyAmIHBsdW1lIGdyYXBoaWNzXG4gICAgdGhpcy5wbHVtZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNik7XG4gICAgdGhpcy5zcGF3blRoZXJtYWxWZW50cygpO1xuXG4gICAgLy8gNy4gTWluZXJhbHNcbiAgICB0aGlzLnNwYXduTWluZXJhbHMoKTtcblxuICAgIC8vIDguIFN1cmZhY2UgUmVzZWFyY2ggRG9jayBTdGF0aW9uXG4gICAgdGhpcy5kb2NrQmVhY29uR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg3KTtcbiAgICB0aGlzLmRvY2tTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKERPQ0tfWCwgRE9DS19ZLCAnZG9ja19zdGF0aW9uJylcbiAgICAgIC5zZXRTY2FsZSgwLjU4KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCg4KTtcblxuICAgIHRoaXMuYWRkXG4gICAgICAudGV4dChET0NLX1gsIERPQ0tfWSAtIDgyLCAnUkVTRUFSQ0ggRE9DSyBcdTAwQjcgQkFOSyAmIFVQR1JBREUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnIzZlZmZjOCcsXG4gICAgICAgIHN0cm9rZTogJyMwMjEyMWYnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoOSk7XG5cbiAgICAvLyA5LiBTdWJtYXJpbmUgKyBIZWFkbGlnaHQgKyBGbGV4aW5nIEludGVybmFsIEFpciBCbGFkZGVyXG4gICAgdGhpcy5oZWFkbGlnaHRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDkpO1xuICAgIHRoaXMuc3ViU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShET0NLX1gsIFNVUkZBQ0VfWSArIDk1LCAnc3VibWFyaW5lJylcbiAgICAgIC5zZXRTY2FsZSgwLjM2KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMCk7XG4gICAgdGhpcy5ibGFkZGVyR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMSk7XG5cbiAgICAvLyAxMC4gQW1iaWVudCBiaW9sdW1pbmVzY2VudCBwbGFua3RvbiBzcGVja3NcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQyOyBpKyspIHtcbiAgICAgIGNvbnN0IHN4ID0gUGhhc2VyLk1hdGguQmV0d2Vlbig2MCwgV09STERfV0lEVEggLSA2MCk7XG4gICAgICBjb25zdCBzeSA9IFBoYXNlci5NYXRoLkJldHdlZW4oU1VSRkFDRV9ZICsgODAsIEZMT09SX1kgLSA4MCk7XG4gICAgICBjb25zdCB0aW50ID0gaSAlIDMgPT09IDAgPyAweDRlZjJmZiA6IGkgJSAzID09PSAxID8gMHg1ZWZmYjAgOiAweGZmYjg1YztcbiAgICAgIGNvbnN0IGltZyA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShzeCwgc3ksICdnbG93X2RvdCcpXG4gICAgICAgIC5zZXRTY2FsZShQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMC4xOCwgMC40NSkpXG4gICAgICAgIC5zZXRUaW50KHRpbnQpXG4gICAgICAgIC5zZXRBbHBoYShQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMC4yNSwgMC42NSkpXG4gICAgICAgIC5zZXREZXB0aCg0KTtcbiAgICAgIHRoaXMuYW1iaWVudFNwZWNrcy5wdXNoKHtcbiAgICAgICAgaW1nLFxuICAgICAgICBzcGVlZFk6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMTAsIC0yNCksXG4gICAgICAgIHBoYXNlOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMCwgTWF0aC5QSSAqIDIpLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gSW5pdGlhbGl6ZSBwaHlzaWNzIHN0YXRlXG4gICAgdGhpcy5zdWIgPSBjcmVhdGVJbml0aWFsU3ViU3RhdGUodGhpcy5zYXZlRGF0YS51cGdyYWRlcyk7XG4gICAgdGhpcy5zeW5jU3ViU3ByaXRlKCk7XG5cbiAgICAvLyBDYW1lcmEgZm9sbG93cyBzdWJtYXJpbmUgc21vb3RobHlcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zdGFydEZvbGxvdyh0aGlzLnN1YlNwcml0ZSwgdHJ1ZSwgMC4xLCAwLjEpO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2V0dXBcbiAgICBpZiAodGhpcy5pbnB1dC5rZXlib2FyZCkge1xuICAgICAgdGhpcy5rZXlzID0ge1xuICAgICAgICB3OiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVyksXG4gICAgICAgIGE6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5BKSxcbiAgICAgICAgczogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlMpLFxuICAgICAgICBkOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRCksXG4gICAgICAgIHVwOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVVApLFxuICAgICAgICBkb3duOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRE9XTiksXG4gICAgICAgIGxlZnQ6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5MRUZUKSxcbiAgICAgICAgcmlnaHQ6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5SSUdIVCksXG4gICAgICAgIGU6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5FKSxcbiAgICAgICAgcTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlEpLFxuICAgICAgICBzcGFjZTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlNQQUNFKSxcbiAgICAgICAgc2hpZnQ6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TSElGVCksXG4gICAgICB9O1xuICAgIH1cblxuICAgIC8vIFJlc3BvbnNpdmUgbGF5b3V0IGhlbHBlclxuICAgIHRoaXMuYXBwbHlMYXlvdXQodncsIHZoKTtcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMuYXBwbHlMYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMudW5zdWJBdXRvU2F2ZSkge1xuICAgICAgICB0aGlzLnVuc3ViQXV0b1NhdmUoKTtcbiAgICAgICAgdGhpcy51bnN1YkF1dG9TYXZlID0gbnVsbDtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIEVuYWJsZSBTdGFydCBDVEEgbm93IHRoYXQgc2NlbmUgaXMgZnVsbHkgcmVhZHlcbiAgICB0aGlzLnVpLnNldFNjcmVlbigndGl0bGUnKTtcbiAgICB0aGlzLnVpLnNldFJlYWR5KCk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVQcm9jZWR1cmFsVGV4dHVyZXMoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnZ2xvd19kb3QnKSkge1xuICAgICAgY29uc3QgYyA9IHRoaXMudGV4dHVyZXMuY3JlYXRlQ2FudmFzKCdnbG93X2RvdCcsIDMyLCAzMik7XG4gICAgICBpZiAoYykge1xuICAgICAgICBjb25zdCBjdHggPSBjLmdldENvbnRleHQoKTtcbiAgICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCgxNiwgMTYsIDEsIDE2LCAxNiwgMTUpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsMjU1LDI1NSwxKScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjQ1LCAncmdiYSgxODAsMjQ1LDI1NSwwLjY1KScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSg1NiwyMzIsMjU1LDApJyk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgICBjdHguZmlsbFJlY3QoMCwgMCwgMzIsIDMyKTtcbiAgICAgICAgYy5yZWZyZXNoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnYnViYmxlX3JpbmcnKSkge1xuICAgICAgY29uc3QgYyA9IHRoaXMudGV4dHVyZXMuY3JlYXRlQ2FudmFzKCdidWJibGVfcmluZycsIDI0LCAyNCk7XG4gICAgICBpZiAoYykge1xuICAgICAgICBjb25zdCBjdHggPSBjLmdldENvbnRleHQoKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTkwLCAyNDgsIDI1NSwgMC45KSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoMTIsIDEyLCA5LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI1NSwgMjU1LCAyNTUsIDAuNzUpJztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKDksIDgsIDIuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjLnJlZnJlc2goKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFwcGx5TGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLm9jZWFuQmcgfHwgIXRoaXMucmVlZlBhcmFsbGF4IHx8ICF0aGlzLmRlcHRoRGFya25lc3MpIHJldHVybjtcbiAgICAvLyBab29tIHNsaWdodGx5IG91dCBvbiBjb21wYWN0IG1vYmlsZSBzY3JlZW5zIHNvIHBsYXllciBzZWVzIGVub3VnaCB0cmVuY2ggYWhlYWRcbiAgICBjb25zdCB6b29tID0gdyA8IDcwMCB8fCBoIDwgNDQwID8gMC43NiA6IHcgPCA5NjAgPyAwLjg4IDogMS4wO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldFpvb20oem9vbSk7XG5cbiAgICBjb25zdCBjb3ZlclcgPSBNYXRoLmNlaWwodyAvIHpvb20pICsgMTY7XG4gICAgY29uc3QgY292ZXJIID0gTWF0aC5jZWlsKGggLyB6b29tKSArIDE2O1xuICAgIGNvbnN0IG9mZlggPSBNYXRoLmZsb29yKCh3IC0gY292ZXJXKSAvIDIpO1xuICAgIGNvbnN0IG9mZlkgPSBNYXRoLmZsb29yKChoIC0gY292ZXJIKSAvIDIpO1xuXG4gICAgdGhpcy5vY2VhbkJnLnNldFBvc2l0aW9uKG9mZlgsIG9mZlkpLnNldFNpemUoY292ZXJXLCBjb3ZlckgpO1xuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heChjb3ZlclcgLyAyMDQ4LCBjb3ZlckggLyAxMDI0KTtcbiAgICB0aGlzLm9jZWFuQmcuc2V0VGlsZVNjYWxlKGJnU2NhbGUsIGJnU2NhbGUpO1xuXG4gICAgdGhpcy5yZWVmUGFyYWxsYXguc2V0UG9zaXRpb24ob2ZmWCwgb2ZmWSkuc2V0U2l6ZShjb3ZlclcsIGNvdmVySCk7XG4gICAgY29uc3QgcmVlZlNjYWxlID0gTWF0aC5tYXgoMC41NSwgY292ZXJIIC8gMTAyNCk7XG4gICAgdGhpcy5yZWVmUGFyYWxsYXguc2V0VGlsZVNjYWxlKHJlZWZTY2FsZSwgcmVlZlNjYWxlKTtcblxuICAgIHRoaXMuZGVwdGhEYXJrbmVzcy5zZXRQb3NpdGlvbihvZmZYLCBvZmZZKS5zZXRTaXplKGNvdmVyVywgY292ZXJIKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0RlcHRoUnVsZXJzKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmRlcHRoUnVsZXJHZng7XG4gICAgZy5jbGVhcigpO1xuICAgIGZvciAobGV0IG0gPSAxMDsgbSA8PSA5NTsgbSArPSAxMCkge1xuICAgICAgY29uc3QgeSA9IFNVUkZBQ0VfWSArIG0gKiBQWF9QRVJfTUVURVI7XG4gICAgICBjb25zdCBwID0gKDEgKyBtIC8gMTApLnRvRml4ZWQoMSk7XG4gICAgICBnLmxpbmVTdHlsZSgxLCAweDM4ZThmZiwgMC4xNCk7XG4gICAgICBmb3IgKGxldCB4ID0gODA7IHggPCBXT1JMRF9XSURUSCAtIDgwOyB4ICs9IDQ4KSB7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKHgsIHkpO1xuICAgICAgICBnLmxpbmVUbyh4ICsgMjIsIHkpO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICAgIC8vIFBlcmlvZGljIGRlcHRoIGxhYmVscyBhY3Jvc3MgdHJlbmNoIHdpZHRoXG4gICAgICBmb3IgKGxldCB4ID0gMjgwOyB4IDwgV09STERfV0lEVEg7IHggKz0gODIwKSB7XG4gICAgICAgIHRoaXMuYWRkXG4gICAgICAgICAgLnRleHQoeCwgeSAtIDE2LCBgJHttfW0gXHUwMEI3ICR7cH0gYXRtYCwge1xuICAgICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgICBjb2xvcjogJyM2YWQ4ZWUnLFxuICAgICAgICAgIH0pXG4gICAgICAgICAgLnNldEFscGhhKDAuNDgpXG4gICAgICAgICAgLnNldERlcHRoKDMpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25UaGVybWFsVmVudHMoKTogdm9pZCB7XG4gICAgY29uc3QgdmVudENvbmZpZ3MgPSBbXG4gICAgICB7IHg6IDk2MCwgcGx1bWVIZWlnaHQ6IDQ4MCwgc3RyZW5ndGg6IDEuMCB9LFxuICAgICAgeyB4OiAxNjIwLCBwbHVtZUhlaWdodDogNTYwLCBzdHJlbmd0aDogMS4xNSB9LFxuICAgICAgeyB4OiAyMjQwLCBwbHVtZUhlaWdodDogNTIwLCBzdHJlbmd0aDogMS4wOCB9LFxuICAgICAgeyB4OiAyODgwLCBwbHVtZUhlaWdodDogNjEwLCBzdHJlbmd0aDogMS4yIH0sXG4gICAgICB7IHg6IDMzMDAsIHBsdW1lSGVpZ2h0OiA1NDAsIHN0cmVuZ3RoOiAxLjEyIH0sXG4gICAgXTtcblxuICAgIGZvciAoY29uc3QgY2ZnIG9mIHZlbnRDb25maWdzKSB7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoY2ZnLngsIEZMT09SX1kgLSAxMjAsICd0aGVybWFsX3ZlbnQnKVxuICAgICAgICAuc2V0U2NhbGUoMC42KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAuc2V0RGVwdGgoNyk7XG5cbiAgICAgIHRoaXMudmVudHMucHVzaCh7XG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgeDogY2ZnLngsXG4gICAgICAgIGJhc2VZOiBGTE9PUl9ZIC0gMjEwLFxuICAgICAgICBwbHVtZUhlaWdodDogY2ZnLnBsdW1lSGVpZ2h0LFxuICAgICAgICBwbHVtZUhhbGZXaWR0aDogNTYsXG4gICAgICAgIHN0cmVuZ3RoOiBjZmcuc3RyZW5ndGgsXG4gICAgICAgIHBoYXNlOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMCwgTWF0aC5QSSAqIDIpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bk1pbmVyYWxzKCk6IHZvaWQge1xuICAgIC8vIERlc3Ryb3kgYW55IGV4aXN0aW5nIG1pbmVyYWwgc3ByaXRlcyBjbGVhbmx5XG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubWluZXJhbHMpIHtcbiAgICAgIG0uc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIG0uZ2xvdy5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMubWluZXJhbHMgPSBbXTtcblxuICAgIC8vIERldGVybWluaXN0aWMtZmVlbCBjdXJhdGVkICsgdmFyaWVkIGxheW91dCBhY3Jvc3MgMyBkZXB0aCB0aWVyc1xuICAgIGNvbnN0IHBsYWNlbWVudHM6IEFycmF5PHsgeDogbnVtYmVyOyBkZXB0aE06IG51bWJlcjsgdGllcjogJ2N5YW4nIHwgJ2FtYmVyJyB8ICd2aW9sZXQnIH0+ID0gW1xuICAgICAgLy8gU2hhbGxvdyAvIE1pZCBDeWFuIFF1YXJ0eiAoMjUgY3IpXG4gICAgICB7IHg6IDc0MCwgZGVwdGhNOiAxOCwgdGllcjogJ2N5YW4nIH0sXG4gICAgICB7IHg6IDExMjAsIGRlcHRoTTogMjUsIHRpZXI6ICdjeWFuJyB9LFxuICAgICAgeyB4OiAxNDYwLCBkZXB0aE06IDIyLCB0aWVyOiAnY3lhbicgfSxcbiAgICAgIHsgeDogMTkyMCwgZGVwdGhNOiAzMiwgdGllcjogJ2N5YW4nIH0sXG4gICAgICB7IHg6IDI0ODAsIGRlcHRoTTogMjgsIHRpZXI6ICdjeWFuJyB9LFxuICAgICAgeyB4OiAzMDYwLCBkZXB0aE06IDM1LCB0aWVyOiAnY3lhbicgfSxcbiAgICAgIHsgeDogNDIwLCBkZXB0aE06IDM4LCB0aWVyOiAnY3lhbicgfSxcbiAgICAgIC8vIERlZXAgQW1iZXIgSHlkcm90aGVybWFsICg2MCBjcilcbiAgICAgIHsgeDogNjQwLCBkZXB0aE06IDUyLCB0aWVyOiAnYW1iZXInIH0sXG4gICAgICB7IHg6IDEyMjAsIGRlcHRoTTogNTgsIHRpZXI6ICdhbWJlcicgfSxcbiAgICAgIHsgeDogMTc4MCwgZGVwdGhNOiA1NCwgdGllcjogJ2FtYmVyJyB9LFxuICAgICAgeyB4OiAyMTIwLCBkZXB0aE06IDY2LCB0aWVyOiAnYW1iZXInIH0sXG4gICAgICB7IHg6IDI2NjAsIGRlcHRoTTogNjAsIHRpZXI6ICdhbWJlcicgfSxcbiAgICAgIHsgeDogMzE4MCwgZGVwdGhNOiA2OCwgdGllcjogJ2FtYmVyJyB9LFxuICAgICAgeyB4OiA4NjAsIGRlcHRoTTogNzAsIHRpZXI6ICdhbWJlcicgfSxcbiAgICAgIC8vIEFieXNzYWwgVmlvbGV0IENyeXN0YWxzIG5lYXIgdHJlbmNoIGZsb29yICgxMjUgY3IpXG4gICAgICB7IHg6IDUyMCwgZGVwdGhNOiA4OCwgdGllcjogJ3Zpb2xldCcgfSxcbiAgICAgIHsgeDogMTMyMCwgZGVwdGhNOiA5MiwgdGllcjogJ3Zpb2xldCcgfSxcbiAgICAgIHsgeDogMTk2MCwgZGVwdGhNOiA5NCwgdGllcjogJ3Zpb2xldCcgfSxcbiAgICAgIHsgeDogMjU0MCwgZGVwdGhNOiA5MSwgdGllcjogJ3Zpb2xldCcgfSxcbiAgICAgIHsgeDogMzA4MCwgZGVwdGhNOiA5NSwgdGllcjogJ3Zpb2xldCcgfSxcbiAgICAgIHsgeDogMzQyMCwgZGVwdGhNOiA5MCwgdGllcjogJ3Zpb2xldCcgfSxcbiAgICBdO1xuXG4gICAgZm9yIChjb25zdCBwIG9mIHBsYWNlbWVudHMpIHtcbiAgICAgIGNvbnN0IHggPSBwLnggKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0zNSwgMzUpO1xuICAgICAgY29uc3QgeSA9IFNVUkZBQ0VfWSArIHAuZGVwdGhNICogUFhfUEVSX01FVEVSO1xuICAgICAgY29uc3Qga2V5ID1cbiAgICAgICAgcC50aWVyID09PSAnY3lhbidcbiAgICAgICAgICA/ICdtaW5lcmFsX2N5YW4nXG4gICAgICAgICAgOiBwLnRpZXIgPT09ICdhbWJlcidcbiAgICAgICAgICAgID8gJ21pbmVyYWxfYW1iZXInXG4gICAgICAgICAgICA6ICdtaW5lcmFsX3Zpb2xldCc7XG4gICAgICBjb25zdCB2YWx1ZSA9IHAudGllciA9PT0gJ2N5YW4nID8gMjUgOiBwLnRpZXIgPT09ICdhbWJlcicgPyA2MCA6IDEyNTtcbiAgICAgIGNvbnN0IGdsb3dUaW50ID1cbiAgICAgICAgcC50aWVyID09PSAnY3lhbicgPyAweDM4ZThmZiA6IHAudGllciA9PT0gJ2FtYmVyJyA/IDB4ZmZiYjM4IDogMHhlODVlZmY7XG4gICAgICBjb25zdCBzY2FsZSA9IHAudGllciA9PT0gJ3Zpb2xldCcgPyAwLjMgOiAwLjI2O1xuXG4gICAgICBjb25zdCBnbG93ID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKHgsIHksICdnbG93X2RvdCcpXG4gICAgICAgIC5zZXRTY2FsZSgyLjYpXG4gICAgICAgIC5zZXRUaW50KGdsb3dUaW50KVxuICAgICAgICAuc2V0QWxwaGEoMC4zOClcbiAgICAgICAgLnNldERlcHRoKDcpO1xuXG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoeCwgeSwga2V5KVxuICAgICAgICAuc2V0U2NhbGUoc2NhbGUpXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgIC5zZXREZXB0aCg4KTtcblxuICAgICAgdGhpcy5taW5lcmFscy5wdXNoKHtcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICBnbG93LFxuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICBiYXNlWTogeSxcbiAgICAgICAgdmFsdWUsXG4gICAgICAgIHBoYXNlOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMCwgTWF0aC5QSSAqIDIpLFxuICAgICAgICBjb2xsZWN0ZWQ6IGZhbHNlLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0YXJ0RGl2ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snLCAwLjUsIDUwKTtcbiAgICB0aGlzLmNhcmdvVmFsdWUgPSAwO1xuICAgIHRoaXMuYmFua2VkVGhpc0RpdmUgPSAwO1xuICAgIHRoaXMuc3ViID0gY3JlYXRlSW5pdGlhbFN1YlN0YXRlKHRoaXMuc2F2ZURhdGEudXBncmFkZXMpO1xuICAgIHRoaXMuZG9ja0Nvb2xkb3duID0gMi4wO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudWkuc2V0U2NyZWVuKCdwbGF5aW5nJyk7XG4gICAgdGhpcy5zeW5jU3ViU3ByaXRlKCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnROZXh0RGl2ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snLCAwLjUsIDUwKTtcbiAgICB0aGlzLnNhdmVEYXRhLnJvdW5kICs9IDE7XG4gICAgc2F2ZVByb2dyZXNzKHRoaXMuc2F2ZURhdGEpO1xuICAgIHRoaXMuc3Bhd25NaW5lcmFscygpO1xuICAgIHRoaXMuc3RhcnREaXZlKCk7XG4gIH1cblxuICBwdWJsaWMgcmVzdGFydERpdmUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJywgMC41LCA1MCk7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5taW5lcmFsc0NvbGxlY3RlZCA9IDA7XG4gICAgdGhpcy5tYXhEZXB0aFJlYWNoZWQgPSAwO1xuICAgIHRoaXMuc3Bhd25NaW5lcmFscygpO1xuICAgIHRoaXMuc3RhcnREaXZlKCk7XG4gIH1cblxuICBwdWJsaWMgb3BlblNob3AoYmFua2VkQW1vdW50ID0gMCk6IHZvaWQge1xuICAgIHRoaXMuYmFua2VkVGhpc0RpdmUgPSBiYW5rZWRBbW91bnQ7XG4gICAgdGhpcy5zY3JlZW4gPSAnc2hvcCc7XG4gICAgdGhpcy51aS5yZW5kZXJTaG9wKFxuICAgICAgdGhpcy5iYW5rZWRUaGlzRGl2ZSxcbiAgICAgIHRoaXMuc2F2ZURhdGEuY3JlZGl0cyxcbiAgICAgIHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlLFxuICAgICAgdGhpcy5zYXZlRGF0YS51cGdyYWRlc1xuICAgICk7XG4gICAgdGhpcy51aS5zZXRTY3JlZW4oJ3Nob3AnKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBidXlVcGdyYWRlKGlkOiBrZXlvZiBVcGdyYWRlTGV2ZWxzKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBjb25zdCBzcGVjID0gVVBHUkFERV9TUEVDUy5maW5kKChzKSA9PiBzLmlkID09PSBpZCk7XG4gICAgaWYgKCFzcGVjKSByZXR1cm47XG4gICAgY29uc3QgbHZsID0gdGhpcy5zYXZlRGF0YS51cGdyYWRlc1tpZF07XG4gICAgaWYgKGx2bCA+PSBzcGVjLm1heExldmVsKSByZXR1cm47XG4gICAgY29uc3QgY29zdCA9IGdldFVwZ3JhZGVDb3N0KHNwZWMsIGx2bCk7XG4gICAgaWYgKHRoaXMuc2F2ZURhdGEuY3JlZGl0cyA8IGNvc3QpIHJldHVybjtcblxuICAgIHRoaXMuc2F2ZURhdGEuY3JlZGl0cyAtPSBjb3N0O1xuICAgIHRoaXMuc2F2ZURhdGEudXBncmFkZXNbaWRdID0gbHZsICsgMTtcbiAgICBzYXZlUHJvZ3Jlc3ModGhpcy5zYXZlRGF0YSk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdkb2NrJywgMC41NSwgNjApO1xuICAgIHRoaXMudWkucmVuZGVyU2hvcChcbiAgICAgIHRoaXMuYmFua2VkVGhpc0RpdmUsXG4gICAgICB0aGlzLnNhdmVEYXRhLmNyZWRpdHMsXG4gICAgICB0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSxcbiAgICAgIHRoaXMuc2F2ZURhdGEudXBncmFkZXNcbiAgICApO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJHYW1lT3ZlcihyZWFzb246ICdveHlnZW4nIHwgJ2NydXNoJyB8ICdydXB0dXJlJyk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2h1bGxfaGl0JywgMC43LCAxMDApO1xuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUpIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICAgIHNhdmVQcm9ncmVzcyh0aGlzLnNhdmVEYXRhKTtcbiAgICB9XG4gICAgdGhpcy51aS5yZW5kZXJHYW1lT3ZlcihcbiAgICAgIHJlYXNvbixcbiAgICAgIHRoaXMuc2NvcmUsXG4gICAgICB0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSxcbiAgICAgIHRoaXMubWF4RGVwdGhSZWFjaGVkLFxuICAgICAgdGhpcy5taW5lcmFsc0NvbGxlY3RlZFxuICAgICk7XG4gICAgdGhpcy51aS5zZXRTY3JlZW4oJ2dhbWVvdmVyJyk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9sbElucHV0KCk6IElucHV0U3RhdGUge1xuICAgIGNvbnN0IHQgPSB0aGlzLnVpLnRvdWNoSW5wdXQ7XG4gICAgY29uc3QgayA9IHRoaXMua2V5cztcbiAgICBsZXQgbGVmdCA9IHQubGVmdCB8fCBCb29sZWFuKGs/LmEuaXNEb3duIHx8IGs/LmxlZnQuaXNEb3duKTtcbiAgICBsZXQgcmlnaHQgPSB0LnJpZ2h0IHx8IEJvb2xlYW4oaz8uZC5pc0Rvd24gfHwgaz8ucmlnaHQuaXNEb3duKTtcbiAgICBsZXQgdXAgPSB0LnVwIHx8IEJvb2xlYW4oaz8udy5pc0Rvd24gfHwgaz8udXAuaXNEb3duKTtcbiAgICBsZXQgZG93biA9IHQuZG93biB8fCBCb29sZWFuKGs/LnMuaXNEb3duIHx8IGs/LmRvd24uaXNEb3duKTtcbiAgICBsZXQgcHVtcCA9IHQucHVtcCB8fCBCb29sZWFuKGs/LmUuaXNEb3duIHx8IGs/LnNwYWNlLmlzRG93bik7XG4gICAgbGV0IHZlbnQgPSB0LnZlbnQgfHwgQm9vbGVhbihrPy5xLmlzRG93biB8fCBrPy5zaGlmdC5pc0Rvd24pO1xuXG4gICAgLy8gSGFyZHdhcmUgZ2FtZXBhZCBzdXBwb3J0XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcyA/IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpIDogW107XG4gICAgY29uc3QgcGFkID0gcGFkc1swXTtcbiAgICBpZiAocGFkKSB7XG4gICAgICBjb25zdCBheDAgPSBwYWQuYXhlc1swXSA/PyAwO1xuICAgICAgY29uc3QgYXgxID0gcGFkLmF4ZXNbMV0gPz8gMDtcbiAgICAgIGlmIChheDAgPCAtMC4yNSB8fCBwYWQuYnV0dG9uc1sxNF0/LnByZXNzZWQpIGxlZnQgPSB0cnVlO1xuICAgICAgaWYgKGF4MCA+IDAuMjUgfHwgcGFkLmJ1dHRvbnNbMTVdPy5wcmVzc2VkKSByaWdodCA9IHRydWU7XG4gICAgICBpZiAoYXgxIDwgLTAuMjUgfHwgcGFkLmJ1dHRvbnNbMTJdPy5wcmVzc2VkKSB1cCA9IHRydWU7XG4gICAgICBpZiAoYXgxID4gMC4yNSB8fCBwYWQuYnV0dG9uc1sxM10/LnByZXNzZWQpIGRvd24gPSB0cnVlO1xuICAgICAgLy8gQSAvIFJUID0gUHVtcCwgQiAvIExUID0gVmVudFxuICAgICAgaWYgKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkIHx8IHBhZC5idXR0b25zWzddPy5wcmVzc2VkKSBwdW1wID0gdHJ1ZTtcbiAgICAgIGlmIChwYWQuYnV0dG9uc1sxXT8ucHJlc3NlZCB8fCBwYWQuYnV0dG9uc1s2XT8ucHJlc3NlZCkgdmVudCA9IHRydWU7XG4gICAgfVxuXG4gICAgcmV0dXJuIHsgbGVmdCwgcmlnaHQsIHVwLCBkb3duLCBwdW1wLCB2ZW50IH07XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudGltZVNlYyArPSBkdDtcblxuICAgIC8vIEdlbnRsZSBpZGxlIHVuZGVyd2F0ZXIgZHJpZnQgb24gdGl0bGUvc2hvcC9nYW1lb3ZlciBzY3JlZW5zIHNvIHdvcmxkIGZlZWxzIGFsaXZlXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuc3ViLnggPSBET0NLX1ggKyBNYXRoLnNpbih0aGlzLnRpbWVTZWMgKiAwLjQ1KSAqIDQwO1xuICAgICAgdGhpcy5zdWIueSA9IFNVUkZBQ0VfWSArIDEyNSArIE1hdGguc2luKHRoaXMudGltZVNlYyAqIDEuMSkgKiAxNDtcbiAgICAgIHRoaXMuc3ViLmZhY2luZ1JpZ2h0ID0gTWF0aC5jb3ModGhpcy50aW1lU2VjICogMC40NSkgPj0gMDtcbiAgICAgIHRoaXMuc3luY1N1YlNwcml0ZSgpO1xuICAgICAgdGhpcy5yZW5kZXJXb3JsZEVmZmVjdHMoZHQpO1xuICAgICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5kb2NrQ29vbGRvd24gPiAwKSB7XG4gICAgICB0aGlzLmRvY2tDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMuZG9ja0Nvb2xkb3duIC0gZHQpO1xuICAgIH1cblxuICAgIGNvbnN0IGlucHV0ID0gdGhpcy5wb2xsSW5wdXQoKTtcblxuICAgIC8vIENoZWNrIGlmIHN1Ym1hcmluZSBpcyBpbnNpZGUgYW55IHRoZXJtYWwgdmVudCBwbHVtZVxuICAgIGxldCBpblBsdW1lID0gZmFsc2U7XG4gICAgbGV0IG1heFBsdW1lU3RyZW5ndGggPSAwO1xuICAgIGZvciAoY29uc3QgdiBvZiB0aGlzLnZlbnRzKSB7XG4gICAgICBjb25zdCBkeCA9IE1hdGguYWJzKHRoaXMuc3ViLnggLSB2LngpO1xuICAgICAgY29uc3QgZHkgPSB2LmJhc2VZIC0gdGhpcy5zdWIueTsgLy8gcG9zaXRpdmUgd2hlbiBhYm92ZSB2ZW50IG5venpsZVxuICAgICAgaWYgKGR4IDwgdi5wbHVtZUhhbGZXaWR0aCAmJiBkeSA+IC0yMCAmJiBkeSA8IHYucGx1bWVIZWlnaHQpIHtcbiAgICAgICAgaW5QbHVtZSA9IHRydWU7XG4gICAgICAgIGNvbnN0IGhlaWdodEZhbGxvZmYgPSAxIC0gTWF0aC5tYXgoMCwgZHkpIC8gdi5wbHVtZUhlaWdodDtcbiAgICAgICAgbWF4UGx1bWVTdHJlbmd0aCA9IE1hdGgubWF4KG1heFBsdW1lU3RyZW5ndGgsIHYuc3RyZW5ndGggKiAoMC41NSArIDAuNDUgKiBoZWlnaHRGYWxsb2ZmKSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3Qgc3RlcFJlcyA9IHN0ZXBTdWJtYXJpbmVQaHlzaWNzKFxuICAgICAgdGhpcy5zdWIsXG4gICAgICBpbnB1dCxcbiAgICAgIHRoaXMuc2F2ZURhdGEudXBncmFkZXMsXG4gICAgICBkdCxcbiAgICAgIGluUGx1bWUsXG4gICAgICBtYXhQbHVtZVN0cmVuZ3RoXG4gICAgKTtcblxuICAgIGlmICh0aGlzLnN1Yi5kZXB0aE1ldGVycyA+IHRoaXMubWF4RGVwdGhSZWFjaGVkKSB7XG4gICAgICB0aGlzLm1heERlcHRoUmVhY2hlZCA9IHRoaXMuc3ViLmRlcHRoTWV0ZXJzO1xuICAgIH1cblxuICAgIC8vIEF1ZGlvIGZlZWRiYWNrIGZvciBwdW1wLCB2ZW50LCBwbHVtZSwgd2FybmluZ3MsIGFuZCBodWxsIGRhbWFnZVxuICAgIGlmICh0aGlzLnN1Yi5wdW1waW5nKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3B1bXAnLCAwLjM0LCAxOTApO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zdWIudmVudGluZykge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd2ZW50JywgMC4zOCwgMTc1KTtcbiAgICB9XG5cbiAgICBpZiAoaW5QbHVtZSkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd2ZW50X3BsdW1lJywgMC4zOCwgMzYwKTtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDkwLCAwLjAwMjUpO1xuICAgIH1cblxuICAgIC8vIFJoeXRobWljIGhpZ2gtcGl0Y2hlZCB3YXJuaW5nIGFsYXJtIGJlZXBzIHdoZW4gcHJlc3N1cmUgbmVhcnMvZXhjZWVkcyBsaW1pdFxuICAgIGlmICh0aGlzLnN1Yi56b25lID09PSAnY3J1c2gnIHx8IHRoaXMuc3ViLnpvbmUgPT09ICdydXB0dXJlJykge1xuICAgICAgdGhpcy5hbGFybVRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuYWxhcm1UaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnYWxhcm0nLCAwLjU1LCAxMjApO1xuICAgICAgICB0aGlzLmFsYXJtVGltZXIgPSAwLjM0O1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5zdWIuem9uZSA9PT0gJ2xvd193YXJuJyB8fCB0aGlzLnN1Yi56b25lID09PSAnaGlnaF93YXJuJykge1xuICAgICAgdGhpcy5hbGFybVRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuYWxhcm1UaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnYWxhcm0nLCAwLjMyLCAyMjApO1xuICAgICAgICB0aGlzLmFsYXJtVGltZXIgPSAwLjY4O1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmFsYXJtVGltZXIgPSAwO1xuICAgIH1cblxuICAgIGlmIChzdGVwUmVzLmh1bGxEYW1hZ2VkKSB7XG4gICAgICB0aGlzLmRhbWFnZUZsYXNoVGltZXIgPSAwLjE0O1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdodWxsX2hpdCcsIDAuNDgsIDQyMCk7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxMTAsIDAuMDA0KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5kYW1hZ2VGbGFzaFRpbWVyID4gMCkge1xuICAgICAgdGhpcy5kYW1hZ2VGbGFzaFRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5kYW1hZ2VGbGFzaFRpbWVyIC0gZHQpO1xuICAgICAgaWYgKHRoaXMuZGFtYWdlRmxhc2hUaW1lciA+IDApIHtcbiAgICAgICAgdGhpcy5zdWJTcHJpdGUuc2V0VGludCgweGZmNTI2Mykuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5GSUxMKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc3ViU3ByaXRlLmNsZWFyVGludCgpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFNwYXduIHZlbnRpbmcgLyB0aHJ1c3RlciBidWJibGVzXG4gICAgdGhpcy5idWJibGVTcGF3blRpbWVyIC09IGR0O1xuICAgIGlmICh0aGlzLmJ1YmJsZVNwYXduVGltZXIgPD0gMCkge1xuICAgICAgaWYgKHRoaXMuc3ViLnZlbnRpbmcpIHtcbiAgICAgICAgdGhpcy5zcGF3bkJ1YmJsZSh0aGlzLnN1Yi54LCB0aGlzLnN1Yi55ICsgMTgsIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMjYsIDI2KSwgLTExMCk7XG4gICAgICAgIHRoaXMuc3Bhd25CdWJibGUodGhpcy5zdWIueCArIFBoYXNlci5NYXRoLkJldHdlZW4oLTE0LCAxNCksIHRoaXMuc3ViLnkgKyAxNiwgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0yMCwgMjApLCAtOTUpO1xuICAgICAgICB0aGlzLmJ1YmJsZVNwYXduVGltZXIgPSAwLjA0NTtcbiAgICAgIH0gZWxzZSBpZiAoaW5wdXQubGVmdCB8fCBpbnB1dC5yaWdodCB8fCBpbnB1dC51cCB8fCBpbnB1dC5kb3duKSB7XG4gICAgICAgIGNvbnN0IGRpciA9IHRoaXMuc3ViLmZhY2luZ1JpZ2h0ID8gLTEgOiAxO1xuICAgICAgICB0aGlzLnNwYXduQnViYmxlKHRoaXMuc3ViLnggKyBkaXIgKiA3NCwgdGhpcy5zdWIueSArIDQsIGRpciAqIDM1LCAtNDUpO1xuICAgICAgICB0aGlzLmJ1YmJsZVNwYXduVGltZXIgPSAwLjA5O1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENvbGxlY3QgbWluZXJhbHNcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5taW5lcmFscykge1xuICAgICAgaWYgKG0uY29sbGVjdGVkKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGR4ID0gdGhpcy5zdWIueCAtIG0ueDtcbiAgICAgIGNvbnN0IGR5ID0gdGhpcy5zdWIueSAtIG0ueTtcbiAgICAgIGlmIChkeCAqIGR4ICsgZHkgKiBkeSA8IDY4ICogNjgpIHtcbiAgICAgICAgbS5jb2xsZWN0ZWQgPSB0cnVlO1xuICAgICAgICBtLnNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgbS5nbG93LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICB0aGlzLmNhcmdvVmFsdWUgKz0gbS52YWx1ZTtcbiAgICAgICAgdGhpcy5zY29yZSArPSBtLnZhbHVlO1xuICAgICAgICB0aGlzLm1pbmVyYWxzQ29sbGVjdGVkICs9IDE7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnbWluZXJhbCcsIDAuNiwgNTApO1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KG0ueCwgbS55IC0gMTgsIGArJHttLnZhbHVlfSBcdTI1QzZgLCAnI2ZmZTA2NicpO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgICAgICAgIHRoaXMuc3Bhd25CdWJibGUoXG4gICAgICAgICAgICBtLnggKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0xNiwgMTYpLFxuICAgICAgICAgICAgbS55ICsgUGhhc2VyLk1hdGguQmV0d2VlbigtMTYsIDE2KSxcbiAgICAgICAgICAgIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtNDUsIDQ1KSxcbiAgICAgICAgICAgIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtOTAsIC0zNSlcbiAgICAgICAgICApO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgZG9ja2luZyBhdCBTdXJmYWNlIFJlc2VhcmNoIFZlc3NlbFxuICAgIGNvbnN0IGRpc3RUb0RvY2sgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHRoaXMuc3ViLngsIHRoaXMuc3ViLnksIERPQ0tfWCwgRE9DS19ZICsgNjIpO1xuICAgIGNvbnN0IG5lYXJEb2NrID0gZGlzdFRvRG9jayA8IDExODtcbiAgICBpZiAobmVhckRvY2sgJiYgdGhpcy5kb2NrQ29vbGRvd24gPD0gMCAmJiB0aGlzLmNhcmdvVmFsdWUgPiAwKSB7XG4gICAgICBjb25zdCBiYW5rZWQgPSB0aGlzLmNhcmdvVmFsdWU7XG4gICAgICB0aGlzLnNhdmVEYXRhLmNyZWRpdHMgKz0gYmFua2VkO1xuICAgICAgdGhpcy5jYXJnb1ZhbHVlID0gMDtcbiAgICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUpIHtcbiAgICAgICAgdGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgICAgfVxuICAgICAgc2F2ZVByb2dyZXNzKHRoaXMuc2F2ZURhdGEpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdkb2NrJywgMC42NSwgMTAwKTtcbiAgICAgIHRoaXMub3BlblNob3AoYmFua2VkKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBmYWlsIHN0YXRlc1xuICAgIGlmICh0aGlzLnN1Yi5odWxsIDw9IDApIHtcbiAgICAgIHRoaXMudHJpZ2dlckdhbWVPdmVyKHN0ZXBSZXMuZGFtYWdlUmVhc29uID8/ICh0aGlzLnN1Yi52b2x1bWVMaXRlcnMgPCAxMDAgPyAnY3J1c2gnIDogJ3J1cHR1cmUnKSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLnN1Yi5veHlnZW4gPD0gMCkge1xuICAgICAgdGhpcy50cmlnZ2VyR2FtZU92ZXIoJ294eWdlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuc3luY1N1YlNwcml0ZSgpO1xuICAgIHRoaXMucmVuZGVyV29ybGRFZmZlY3RzKGR0KTtcbiAgICB0aGlzLnVpLnVwZGF0ZUh1ZChcbiAgICAgIHRoaXMuc3ViLFxuICAgICAgdGhpcy5zYXZlRGF0YS51cGdyYWRlcyxcbiAgICAgIHRoaXMuY2FyZ29WYWx1ZSxcbiAgICAgIHRoaXMuc2F2ZURhdGEuY3JlZGl0cyxcbiAgICAgIHRoaXMuc2F2ZURhdGEucm91bmQsXG4gICAgICBuZWFyRG9jayxcbiAgICAgIHRoaXMudGltZVNlY1xuICAgICk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1N1YlNwcml0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnN1YlNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLnN1Yi54LCB0aGlzLnN1Yi55KTtcbiAgICB0aGlzLnN1YlNwcml0ZS5zZXRGbGlwWCghdGhpcy5zdWIuZmFjaW5nUmlnaHQpO1xuICAgIC8vIFN1YnRsZSBwaXRjaCB0aWx0IGJhc2VkIG9uIHZlcnRpY2FsIHZlbG9jaXR5XG4gICAgY29uc3QgdGlsdCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuc3ViLnZ5ICogMC4wMDA1NSwgLTAuMTgsIDAuMTgpO1xuICAgIHRoaXMuc3ViU3ByaXRlLnNldFJvdGF0aW9uKHRoaXMuc3ViLmZhY2luZ1JpZ2h0ID8gdGlsdCA6IC10aWx0KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyV29ybGRFZmZlY3RzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjYW0gPSB0aGlzLmNhbWVyYXMubWFpbjtcblxuICAgIC8vIFBhcmFsbGF4IHNjcm9sbGluZ1xuICAgIHRoaXMub2NlYW5CZy50aWxlUG9zaXRpb25YID0gY2FtLnNjcm9sbFggKiAwLjE0O1xuICAgIHRoaXMub2NlYW5CZy50aWxlUG9zaXRpb25ZID0gY2FtLnNjcm9sbFkgKiAwLjA4O1xuICAgIHRoaXMucmVlZlBhcmFsbGF4LnRpbGVQb3NpdGlvblggPSBjYW0uc2Nyb2xsWCAqIDAuMzY7XG4gICAgdGhpcy5yZWVmUGFyYWxsYXgudGlsZVBvc2l0aW9uWSA9IE1hdGgubWF4KDAsIChjYW0uc2Nyb2xsWSAtIDMwMCkgKiAwLjE4KTtcblxuICAgIC8vIERlcHRoIGRhcmtuZXNzIHNoYWRpbmcgKGJyaWdodCB0ZWFsIG5lYXIgc3VyZmFjZSAtPiBkYXJrIGluZGlnbyBpbiBhYnlzcylcbiAgICBjb25zdCBkZXB0aFJhdGlvID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5zdWIuZGVwdGhNZXRlcnMgLyAxMDAsIDAsIDEpO1xuICAgIHRoaXMuZGVwdGhEYXJrbmVzcy5zZXRBbHBoYSgwLjA1ICsgZGVwdGhSYXRpbyAqIDAuNTYpO1xuXG4gICAgLy8gU3VyZmFjZSB3YXRlciB3YXZlIHJpYmJvblxuICAgIHRoaXMud2F0ZXJTdXJmYWNlR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy53YXRlclN1cmZhY2VHZnguZmlsbFN0eWxlKDB4NGVmMmZmLCAwLjIyKTtcbiAgICB0aGlzLndhdGVyU3VyZmFjZUdmeC5maWxsUmVjdCgwLCBTVVJGQUNFX1kgLSAxMiwgV09STERfV0lEVEgsIDEwKTtcbiAgICB0aGlzLndhdGVyU3VyZmFjZUdmeC5saW5lU3R5bGUoMywgMHg5Y2Y3ZmYsIDAuNzIpO1xuICAgIHRoaXMud2F0ZXJTdXJmYWNlR2Z4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IHggPSAwOyB4IDw9IFdPUkxEX1dJRFRIOyB4ICs9IDYwKSB7XG4gICAgICBjb25zdCB3eSA9IFNVUkZBQ0VfWSAtIDEwICsgTWF0aC5zaW4oeCAqIDAuMDE1ICsgdGhpcy50aW1lU2VjICogMi40KSAqIDQ7XG4gICAgICBpZiAoeCA9PT0gMCkgdGhpcy53YXRlclN1cmZhY2VHZngubW92ZVRvKHgsIHd5KTtcbiAgICAgIGVsc2UgdGhpcy53YXRlclN1cmZhY2VHZngubGluZVRvKHgsIHd5KTtcbiAgICB9XG4gICAgdGhpcy53YXRlclN1cmZhY2VHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gRG9jayBnbG93aW5nIGJheSBiZWFjb25cbiAgICB0aGlzLmRvY2tCZWFjb25HZnguY2xlYXIoKTtcbiAgICBjb25zdCBiZWFjb25QdWxzZSA9IDAuMjIgKyAwLjEyICogTWF0aC5zaW4odGhpcy50aW1lU2VjICogMy41KTtcbiAgICB0aGlzLmRvY2tCZWFjb25HZnguZmlsbFN0eWxlKDB4MzhmMmEyLCBiZWFjb25QdWxzZSk7XG4gICAgdGhpcy5kb2NrQmVhY29uR2Z4LmZpbGxUcmlhbmdsZShcbiAgICAgIERPQ0tfWCAtIDQyLFxuICAgICAgRE9DS19ZICsgMzQsXG4gICAgICBET0NLX1ggKyA0MixcbiAgICAgIERPQ0tfWSArIDM0LFxuICAgICAgRE9DS19YICsgODYsXG4gICAgICBET0NLX1kgKyAxMzVcbiAgICApO1xuICAgIHRoaXMuZG9ja0JlYWNvbkdmeC5maWxsVHJpYW5nbGUoXG4gICAgICBET0NLX1ggLSA0MixcbiAgICAgIERPQ0tfWSArIDM0LFxuICAgICAgRE9DS19YICsgODYsXG4gICAgICBET0NLX1kgKyAxMzUsXG4gICAgICBET0NLX1ggLSA4NixcbiAgICAgIERPQ0tfWSArIDEzNVxuICAgICk7XG5cbiAgICAvLyBUaGVybWFsIHZlbnQgcGx1bWVzIChhbmltYXRlZCByaXNpbmcgaGVhdCBzaGltbWVyIGNvbHVtbnMgKyBidWJibGVzKVxuICAgIHRoaXMucGx1bWVHZnguY2xlYXIoKTtcbiAgICB0aGlzLnZlbnRCdWJibGVUaW1lciAtPSBkdDtcbiAgICBmb3IgKGNvbnN0IHYgb2YgdGhpcy52ZW50cykge1xuICAgICAgY29uc3QgdG9wWSA9IHYuYmFzZVkgLSB2LnBsdW1lSGVpZ2h0O1xuICAgICAgY29uc3Qgc3dheSA9IE1hdGguc2luKHRoaXMudGltZVNlYyAqIDMuMiArIHYucGhhc2UpICogMTQ7XG4gICAgICAvLyBPdXRlciB3YXJtIGN1cnJlbnQgZ2xvd1xuICAgICAgdGhpcy5wbHVtZUdmeC5maWxsU3R5bGUoMHhmZjZiMmIsIDAuMTIpO1xuICAgICAgdGhpcy5wbHVtZUdmeC5maWxsVHJpYW5nbGUoXG4gICAgICAgIHYueCAtIDE2LFxuICAgICAgICB2LmJhc2VZLFxuICAgICAgICB2LnggKyAxNixcbiAgICAgICAgdi5iYXNlWSxcbiAgICAgICAgdi54ICsgdi5wbHVtZUhhbGZXaWR0aCArIHN3YXksXG4gICAgICAgIHRvcFlcbiAgICAgICk7XG4gICAgICB0aGlzLnBsdW1lR2Z4LmZpbGxUcmlhbmdsZShcbiAgICAgICAgdi54IC0gMTYsXG4gICAgICAgIHYuYmFzZVksXG4gICAgICAgIHYueCArIHYucGx1bWVIYWxmV2lkdGggKyBzd2F5LFxuICAgICAgICB0b3BZLFxuICAgICAgICB2LnggLSB2LnBsdW1lSGFsZldpZHRoICsgc3dheSxcbiAgICAgICAgdG9wWVxuICAgICAgKTtcbiAgICAgIC8vIElubmVyIHJpc2luZyBoeWRyb3RoZXJtYWwgcmliYm9uc1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0OyBpKyspIHtcbiAgICAgICAgY29uc3QgcHJvZyA9ICgodGhpcy50aW1lU2VjICogMC45ICsgaSAqIDAuMjUgKyB2LnBoYXNlKSAlIDEpO1xuICAgICAgICBjb25zdCByeSA9IHYuYmFzZVkgLSBwcm9nICogdi5wbHVtZUhlaWdodDtcbiAgICAgICAgY29uc3QgcncgPSAxNCArIHByb2cgKiAzNjtcbiAgICAgICAgY29uc3QgcnggPSB2LnggKyBNYXRoLnNpbihwcm9nICogOCArIHRoaXMudGltZVNlYyAqIDQgKyB2LnBoYXNlKSAqIDEwO1xuICAgICAgICB0aGlzLnBsdW1lR2Z4LmxpbmVTdHlsZSgzLCAweGZmYTY0ZCwgKDEgLSBwcm9nKSAqIDAuNTUpO1xuICAgICAgICB0aGlzLnBsdW1lR2Z4LnN0cm9rZUVsbGlwc2UocngsIHJ5LCBydyAqIDEuNSwgMTQpO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy52ZW50QnViYmxlVGltZXIgPD0gMCAmJiBNYXRoLmFicyh2LnggLSB0aGlzLnN1Yi54KSA8IDExMDApIHtcbiAgICAgICAgdGhpcy5zcGF3bkJ1YmJsZShcbiAgICAgICAgICB2LnggKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0xNiwgMTYpLFxuICAgICAgICAgIHYuYmFzZVkgLSAxMixcbiAgICAgICAgICBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTE4LCAxOCksXG4gICAgICAgICAgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0yMTAsIC0xNDUpXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0aGlzLnZlbnRCdWJibGVUaW1lciA8PSAwKSB7XG4gICAgICB0aGlzLnZlbnRCdWJibGVUaW1lciA9IDAuMTQ7XG4gICAgfVxuXG4gICAgLy8gU3VibWFyaW5lIHZvbHVtZXRyaWMgaGVhZGxpZ2h0IGJlYW0gKGxheWVyZWQgc29mdCBjb25lcylcbiAgICB0aGlzLmhlYWRsaWdodEdmeC5jbGVhcigpO1xuICAgIGNvbnN0IGRpciA9IHRoaXMuc3ViLmZhY2luZ1JpZ2h0ID8gMSA6IC0xO1xuICAgIGNvbnN0IG5vc2VYID0gdGhpcy5zdWIueCArIGRpciAqIDcwO1xuICAgIGNvbnN0IG5vc2VZID0gdGhpcy5zdWIueSArIDQ7XG4gICAgY29uc3QgYmFzZUFscGhhID0gMC4wNSArIGRlcHRoUmF0aW8gKiAwLjA5O1xuICAgIHRoaXMuaGVhZGxpZ2h0R2Z4LmZpbGxTdHlsZSgweGZmZjFhOCwgYmFzZUFscGhhICogMC41NSk7XG4gICAgdGhpcy5oZWFkbGlnaHRHZnguZmlsbFRyaWFuZ2xlKFxuICAgICAgbm9zZVgsXG4gICAgICBub3NlWSAtIDYsXG4gICAgICBub3NlWCArIGRpciAqIDM0MCxcbiAgICAgIG5vc2VZIC0gMTAyLFxuICAgICAgbm9zZVggKyBkaXIgKiAzNDAsXG4gICAgICBub3NlWSArIDEwNlxuICAgICk7XG4gICAgdGhpcy5oZWFkbGlnaHRHZnguZmlsbFN0eWxlKDB4ZmZmNmMyLCBiYXNlQWxwaGEgKiAwLjg1KTtcbiAgICB0aGlzLmhlYWRsaWdodEdmeC5maWxsVHJpYW5nbGUoXG4gICAgICBub3NlWCxcbiAgICAgIG5vc2VZIC0gNSxcbiAgICAgIG5vc2VYICsgZGlyICogMjQwLFxuICAgICAgbm9zZVkgLSA1OCxcbiAgICAgIG5vc2VYICsgZGlyICogMjQwLFxuICAgICAgbm9zZVkgKyA2MlxuICAgICk7XG4gICAgdGhpcy5oZWFkbGlnaHRHZnguZmlsbFN0eWxlKDB4ZmZmZmZmLCBiYXNlQWxwaGEgKiAwLjk1KTtcbiAgICB0aGlzLmhlYWRsaWdodEdmeC5maWxsVHJpYW5nbGUoXG4gICAgICBub3NlWCxcbiAgICAgIG5vc2VZIC0gMyxcbiAgICAgIG5vc2VYICsgZGlyICogMTMwLFxuICAgICAgbm9zZVkgLSAyNCxcbiAgICAgIG5vc2VYICsgZGlyICogMTMwLFxuICAgICAgbm9zZVkgKyAyOFxuICAgICk7XG5cbiAgICAvLyBWaXNpYmxlIEZMRVhJTkcgSU5URVJOQUwgQUlSIEJMQURERVIgcmlnaHQgaW5zaWRlIHRoZSBzdWJtYXJpbmUncyBsb3dlciB3aW5kb3chXG4gICAgdGhpcy5kcmF3RmxleGluZ0JsYWRkZXIoKTtcblxuICAgIC8vIE1pbmVyYWwgZ2VudGxlIGJvYiAmIHB1bHNlXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubWluZXJhbHMpIHtcbiAgICAgIGlmIChtLmNvbGxlY3RlZCkgY29udGludWU7XG4gICAgICBjb25zdCBib2IgPSBNYXRoLnNpbih0aGlzLnRpbWVTZWMgKiAyLjQgKyBtLnBoYXNlKSAqIDQ7XG4gICAgICBtLnkgPSBtLmJhc2VZICsgYm9iO1xuICAgICAgbS5zcHJpdGUueSA9IG0ueTtcbiAgICAgIG0uZ2xvdy55ID0gbS55O1xuICAgICAgbS5nbG93LnNldEFscGhhKDAuMjggKyAwLjE2ICogTWF0aC5zaW4odGhpcy50aW1lU2VjICogMy40ICsgbS5waGFzZSkpO1xuICAgIH1cblxuICAgIC8vIEFtYmllbnQgYmlvbHVtaW5lc2NlbnQgcGxhbmt0b24gZHJpZnRcbiAgICBmb3IgKGNvbnN0IHNwIG9mIHRoaXMuYW1iaWVudFNwZWNrcykge1xuICAgICAgc3AuaW1nLnkgKz0gc3Auc3BlZWRZICogZHQ7XG4gICAgICBzcC5pbWcueCArPSBNYXRoLnNpbih0aGlzLnRpbWVTZWMgKiAxLjIgKyBzcC5waGFzZSkgKiA4ICogZHQ7XG4gICAgICBpZiAoc3AuaW1nLnkgPCBTVVJGQUNFX1kgKyAzMCkge1xuICAgICAgICBzcC5pbWcueSA9IEZMT09SX1kgLSA2MDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgYnViYmxlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmJ1YmJsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGIgPSB0aGlzLmJ1YmJsZXNbaV07XG4gICAgICBiLmxpZmUgKz0gZHQ7XG4gICAgICBpZiAoYi5saWZlID49IGIubWF4TGlmZSB8fCBiLnNwcml0ZS55IDwgU1VSRkFDRV9ZKSB7XG4gICAgICAgIGIuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5idWJibGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBiLnNwcml0ZS54ICs9IGIudnggKiBkdCArIE1hdGguc2luKGIubGlmZSAqIDgpICogMTQgKiBkdDtcbiAgICAgIGIuc3ByaXRlLnkgKz0gYi52eSAqIGR0O1xuICAgICAgYi5zcHJpdGUuc2V0QWxwaGEoMSAtIGIubGlmZSAvIGIubWF4TGlmZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RmxleGluZ0JsYWRkZXIoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuYmxhZGRlckdmeDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBjb25zdCBkaXIgPSB0aGlzLnN1Yi5mYWNpbmdSaWdodCA/IDEgOiAtMTtcbiAgICAvLyBMb3dlciB3aW5kb3cgY2hhbWJlciBwb3NpdGlvbiBvbiB0aGUgeWVsbG93IHN1Ym1hcmluZSBodWxsXG4gICAgY29uc3QgY3ggPSB0aGlzLnN1Yi54IC0gZGlyICogMTA7XG4gICAgY29uc3QgY3kgPSB0aGlzLnN1Yi55ICsgMjI7XG5cbiAgICAvLyBWb2x1bWUgcmF0aW86IDEwMCBMID0gMS4wOyBjbGFtcCB2aXN1YWwgZmxleCBiZXR3ZWVuIDAuMzIgKGNydXNoZWQpIGFuZCAxLjc1IChidWxnaW5nISlcbiAgICBjb25zdCB2b2xSYXRpbyA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuc3ViLnZvbHVtZUxpdGVycyAvIDEwMCwgMC4zMiwgMS43NSk7XG4gICAgY29uc3QgYnJlYXRoID0gTWF0aC5zaW4odGhpcy50aW1lU2VjICogKHRoaXMuc3ViLnpvbmUgPT09ICdzYWZlJyA/IDMgOiAxMSkpICogMS40O1xuICAgIGNvbnN0IGJ3ID0gNTQgKiAoMC43MiArIDAuMjggKiB2b2xSYXRpbyk7XG4gICAgY29uc3QgYmggPSBNYXRoLm1heCg4LCAxNiAqIHZvbFJhdGlvICsgYnJlYXRoKTtcblxuICAgIGNvbnN0IHRocmVzaG9sZHMgPSBnZXRTYWZlVGhyZXNob2xkcyh0aGlzLnNhdmVEYXRhLnVwZ3JhZGVzLmh1bGwpO1xuICAgIGxldCBmaWxsQ29sb3IgPSAweDM4ZThmZjtcbiAgICBsZXQgc3Ryb2tlQ29sb3IgPSAweGM4ZmJmZjtcbiAgICBpZiAodGhpcy5zdWIudm9sdW1lTGl0ZXJzIDwgdGhyZXNob2xkcy5jcnVzaCB8fCB0aGlzLnN1Yi52b2x1bWVMaXRlcnMgPiB0aHJlc2hvbGRzLnJ1cHR1cmUpIHtcbiAgICAgIGZpbGxDb2xvciA9IDB4ZmYzYjUyO1xuICAgICAgc3Ryb2tlQ29sb3IgPSAweGZmZDBkNjtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc3ViLnZvbHVtZUxpdGVycyA8IHRocmVzaG9sZHMubG93V2FybiB8fCB0aGlzLnN1Yi52b2x1bWVMaXRlcnMgPiB0aHJlc2hvbGRzLmhpZ2hXYXJuKSB7XG4gICAgICBmaWxsQ29sb3IgPSAweGZmYWUyYjtcbiAgICAgIHN0cm9rZUNvbG9yID0gMHhmZmYwYzI7XG4gICAgfVxuXG4gICAgLy8gT3V0ZXIgZ2xvdyBhdXJhIHdoZW4gb3Zlci1leHBhbmRpbmcgb3IgcHVtcGluZ1xuICAgIGlmICh2b2xSYXRpbyA+IDEuMjUgfHwgdGhpcy5zdWIucHVtcGluZykge1xuICAgICAgZy5maWxsU3R5bGUoZmlsbENvbG9yLCAwLjI0KTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KGN4IC0gYncgLyAyIC0gNCwgY3kgLSBiaCAvIDIgLSA0LCBidyArIDgsIGJoICsgOCwgKGJoICsgOCkgKiAwLjQ1KTtcbiAgICB9XG5cbiAgICAvLyBGbGV4aW5nIGJsYWRkZXIgbWVtYnJhbmVcbiAgICBnLmZpbGxTdHlsZShmaWxsQ29sb3IsIDAuODUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGN4IC0gYncgLyAyLCBjeSAtIGJoIC8gMiwgYncsIGJoLCBiaCAqIDAuNDUpO1xuICAgIGcubGluZVN0eWxlKDIsIHN0cm9rZUNvbG9yLCAwLjk1KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gYncgLyAyLCBjeSAtIGJoIC8gMiwgYncsIGJoLCBiaCAqIDAuNDUpO1xuXG4gICAgLy8gSW50ZXJuYWwgaGlnaGxpZ2h0IHN0cmlwZVxuICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjQ1KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChjeCAtIGJ3ICogMC4zNCwgY3kgLSBiaCAqIDAuMjYsIGJ3ICogMC42OCwgTWF0aC5tYXgoMiwgYmggKiAwLjIpLCAyKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25CdWJibGUoeDogbnVtYmVyLCB5OiBudW1iZXIsIHZ4OiBudW1iZXIsIHZ5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5idWJibGVzLmxlbmd0aCA+IDc1KSByZXR1cm47XG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSh4LCB5LCAnYnViYmxlX3JpbmcnKVxuICAgICAgLnNldFNjYWxlKFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLjMyLCAwLjcyKSlcbiAgICAgIC5zZXREZXB0aCgxMik7XG4gICAgdGhpcy5idWJibGVzLnB1c2goe1xuICAgICAgc3ByaXRlLFxuICAgICAgdngsXG4gICAgICB2eSxcbiAgICAgIGxpZmU6IDAsXG4gICAgICBtYXhMaWZlOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMC43LCAxLjQpLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0aW5nVGV4dCh4OiBudW1iZXIsIHk6IG51bWJlciwgdGV4dDogc3RyaW5nLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSwgdGV4dCwge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzAzMTIyMicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxNSk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogbGFiZWwsXG4gICAgICB5OiB5IC0gNDgsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiA4NTAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiBsYWJlbC5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHtcbiAgICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICAgIGxpdmVzOiAxLFxuICAgICAgICByb3VuZDogdGhpcy5zYXZlRGF0YS5yb3VuZCxcbiAgICAgICAgY3JlZGl0czogdGhpcy5zYXZlRGF0YS5jcmVkaXRzLFxuICAgICAgICBjYXJnb1ZhbHVlOiB0aGlzLmNhcmdvVmFsdWUsXG4gICAgICAgIG1pbmVyYWxzQ29sbGVjdGVkOiB0aGlzLm1pbmVyYWxzQ29sbGVjdGVkLFxuICAgICAgICBtYXhEZXB0aDogdGhpcy5tYXhEZXB0aFJlYWNoZWQsXG4gICAgICAgIHBsYXllcjoge1xuICAgICAgICAgIHg6IHRoaXMuc3ViLngsXG4gICAgICAgICAgeTogdGhpcy5zdWIueSxcbiAgICAgICAgICBkZXB0aE1ldGVyczogdGhpcy5zdWIuZGVwdGhNZXRlcnMsXG4gICAgICAgICAgcHJlc3N1cmVBdG06IHRoaXMuc3ViLnByZXNzdXJlQXRtLFxuICAgICAgICAgIHZvbHVtZUxpdGVyczogdGhpcy5zdWIudm9sdW1lTGl0ZXJzLFxuICAgICAgICAgIGdhc0Ftb3VudDogdGhpcy5zdWIuZ2FzQW1vdW50LFxuICAgICAgICAgIGh1bGw6IHRoaXMuc3ViLmh1bGwsXG4gICAgICAgICAgb3h5Z2VuOiB0aGlzLnN1Yi5veHlnZW4sXG4gICAgICAgICAgem9uZTogdGhpcy5zdWIuem9uZSxcbiAgICAgICAgICBpblRoZXJtYWxQbHVtZTogdGhpcy5zdWIuaW5UaGVybWFsUGx1bWUsXG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAoMSAvIDYwKSkpO1xuICAgICAgICBjb25zdCBzdGVwRHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oc3RlcER0KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydERpdmU6ICgpID0+IHRoaXMuc3RhcnREaXZlKCksXG4gICAgICBvcGVuU2hvcDogKCkgPT4gdGhpcy5vcGVuU2hvcCh0aGlzLmNhcmdvVmFsdWUpLFxuICAgICAgcmVzdGFydDogKCkgPT4gdGhpcy5yZXN0YXJ0RGl2ZSgpLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHN5bmNXaW5kb3dTdGF0ZSgpOiB2b2lkIHtcbiAgICBpZiAoIXdpbmRvdy5nYW1lKSByZXR1cm47XG4gICAgY29uc3QgcyA9IHdpbmRvdy5nYW1lLnN0YXRlO1xuICAgIHMuc2NyZWVuID0gdGhpcy5zY3JlZW47XG4gICAgcy5zY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgcy5saXZlcyA9IHRoaXMuc3ViLmh1bGwgPiAwID8gMSA6IDA7XG4gICAgcy5yb3VuZCA9IHRoaXMuc2F2ZURhdGEucm91bmQ7XG4gICAgcy5jcmVkaXRzID0gdGhpcy5zYXZlRGF0YS5jcmVkaXRzO1xuICAgIHMuY2FyZ29WYWx1ZSA9IHRoaXMuY2FyZ29WYWx1ZTtcbiAgICBzLm1pbmVyYWxzQ29sbGVjdGVkID0gdGhpcy5taW5lcmFsc0NvbGxlY3RlZDtcbiAgICBzLm1heERlcHRoID0gTWF0aC5yb3VuZCh0aGlzLm1heERlcHRoUmVhY2hlZCAqIDEwKSAvIDEwO1xuICAgIHMucGxheWVyLnggPSBNYXRoLnJvdW5kKHRoaXMuc3ViLngpO1xuICAgIHMucGxheWVyLnkgPSBNYXRoLnJvdW5kKHRoaXMuc3ViLnkpO1xuICAgIHMucGxheWVyLmRlcHRoTWV0ZXJzID0gTWF0aC5yb3VuZCh0aGlzLnN1Yi5kZXB0aE1ldGVycyAqIDEwKSAvIDEwO1xuICAgIHMucGxheWVyLnByZXNzdXJlQXRtID0gTWF0aC5yb3VuZCh0aGlzLnN1Yi5wcmVzc3VyZUF0bSAqIDEwMCkgLyAxMDA7XG4gICAgcy5wbGF5ZXIudm9sdW1lTGl0ZXJzID0gTWF0aC5yb3VuZCh0aGlzLnN1Yi52b2x1bWVMaXRlcnMgKiAxMCkgLyAxMDtcbiAgICBzLnBsYXllci5nYXNBbW91bnQgPSBNYXRoLnJvdW5kKHRoaXMuc3ViLmdhc0Ftb3VudCAqIDEwKSAvIDEwO1xuICAgIHMucGxheWVyLmh1bGwgPSBNYXRoLnJvdW5kKHRoaXMuc3ViLmh1bGwgKiAxMCkgLyAxMDtcbiAgICBzLnBsYXllci5veHlnZW4gPSBNYXRoLnJvdW5kKHRoaXMuc3ViLm94eWdlbiAqIDEwKSAvIDEwO1xuICAgIHMucGxheWVyLnpvbmUgPSB0aGlzLnN1Yi56b25lO1xuICAgIHMucGxheWVyLmluVGhlcm1hbFBsdW1lID0gdGhpcy5zdWIuaW5UaGVybWFsUGx1bWU7XG4gIH1cbn1cbiIsICJleHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdwdW1wJ1xuICB8ICd2ZW50J1xuICB8ICdtaW5lcmFsJ1xuICB8ICdhbGFybSdcbiAgfCAnaHVsbF9oaXQnXG4gIHwgJ3ZlbnRfcGx1bWUnXG4gIHwgJ2RvY2snXG4gIHwgJ2NsaWNrJztcblxuY29uc3QgU0ZYX0ZJTEVTOiBSZWNvcmQ8U2Z4S2V5LCBzdHJpbmc+ID0ge1xuICBwdW1wOiAnYXNzZXRzL2F1ZGlvL3B1bXAud2F2JyxcbiAgdmVudDogJ2Fzc2V0cy9hdWRpby92ZW50LndhdicsXG4gIG1pbmVyYWw6ICdhc3NldHMvYXVkaW8vbWluZXJhbC53YXYnLFxuICBhbGFybTogJ2Fzc2V0cy9hdWRpby9hbGFybS53YXYnLFxuICBodWxsX2hpdDogJ2Fzc2V0cy9hdWRpby9odWxsX2hpdC53YXYnLFxuICB2ZW50X3BsdW1lOiAnYXNzZXRzL2F1ZGlvL3ZlbnRfcGx1bWUud2F2JyxcbiAgZG9jazogJ2Fzc2V0cy9hdWRpby9kb2NrLndhdicsXG4gIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL2NsaWNrLndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgQXVkaW9NYW5hZ2VyIHtcbiAgcHJpdmF0ZSBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJ1ZmZlcnMgPSBuZXcgTWFwPFNmeEtleSwgQXVkaW9CdWZmZXI+KCk7XG4gIHByaXZhdGUgYmdtRWw6IEhUTUxBdWRpb0VsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbG9hZGluZyA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RQbGF5ZWQgPSBuZXcgTWFwPFNmeEtleSwgbnVtYmVyPigpO1xuXG4gIGNvbnN0cnVjdG9yKGluaXRpYWxNdXRlZCA9IGZhbHNlKSB7XG4gICAgdGhpcy5tdXRlZCA9IGluaXRpYWxNdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHVubG9jaygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4KSB7XG4gICAgICBjb25zdCBBdWRpb0N0eCA9IHdpbmRvdy5BdWRpb0NvbnRleHQgfHwgKHdpbmRvdyBhcyB1bmtub3duIGFzIHsgd2Via2l0QXVkaW9Db250ZXh0OiB0eXBlb2YgQXVkaW9Db250ZXh0IH0pLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgIGlmIChBdWRpb0N0eCkge1xuICAgICAgICB0aGlzLmN0eCA9IG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAodGhpcy5jdHggJiYgdGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICAgIGlmICghdGhpcy51bmxvY2tlZCkge1xuICAgICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgICB0aGlzLnByZWxvYWRTZngoKTtcbiAgICAgIHRoaXMuc3RhcnRCZ20oKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuYmdtRWwgJiYgdGhpcy5iZ21FbC5wYXVzZWQgJiYgIXRoaXMubXV0ZWQpIHtcbiAgICAgIHRoaXMuYmdtRWwucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHByZWxvYWRTZngoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubG9hZGluZyB8fCAhdGhpcy5jdHgpIHJldHVybjtcbiAgICB0aGlzLmxvYWRpbmcgPSB0cnVlO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIChPYmplY3Qua2V5cyhTRlhfRklMRVMpIGFzIFNmeEtleVtdKS5mb3JFYWNoKChrZXkpID0+IHtcbiAgICAgIGZldGNoKFNGWF9GSUxFU1trZXldKVxuICAgICAgICAudGhlbigocikgPT4gKHIub2sgPyByLmFycmF5QnVmZmVyKCkgOiBudWxsKSlcbiAgICAgICAgLnRoZW4oKGJ1ZikgPT4gKGJ1ZiA/IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnVmKSA6IG51bGwpKVxuICAgICAgICAudGhlbigoZGVjb2RlZCkgPT4ge1xuICAgICAgICAgIGlmIChkZWNvZGVkKSB0aGlzLmJ1ZmZlcnMuc2V0KGtleSwgZGVjb2RlZCk7XG4gICAgICAgIH0pXG4gICAgICAgIC5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmJnbUVsKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW8gPSBuZXcgQXVkaW8oJ2Fzc2V0cy9hdWRpby9hYnlzc2FsX2JnbS5tcDMnKTtcbiAgICBhdWRpby5sb29wID0gdHJ1ZTtcbiAgICBhdWRpby52b2x1bWUgPSB0aGlzLm11dGVkID8gMCA6IDAuMzQ7XG4gICAgdGhpcy5iZ21FbCA9IGF1ZGlvO1xuICAgIGlmICghdGhpcy5tdXRlZCkge1xuICAgICAgYXVkaW8ucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZWQ7XG4gICAgaWYgKHRoaXMuYmdtRWwpIHtcbiAgICAgIHRoaXMuYmdtRWwudm9sdW1lID0gbXV0ZWQgPyAwIDogMC4zNDtcbiAgICAgIGlmIChtdXRlZCkge1xuICAgICAgICB0aGlzLmJnbUVsLnBhdXNlKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMudW5sb2NrZWQpIHtcbiAgICAgICAgdGhpcy5iZ21FbC5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuc2V0TXV0ZWQoIXRoaXMubXV0ZWQpO1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHBsYXkoa2V5OiBTZnhLZXksIHZvbHVtZSA9IDAuNTUsIG1pbkludGVydmFsTXMgPSA4MCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLmN0eCB8fCAhdGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIGNvbnN0IHByZXYgPSB0aGlzLmxhc3RQbGF5ZWQuZ2V0KGtleSkgPz8gMDtcbiAgICBpZiAobm93IC0gcHJldiA8IG1pbkludGVydmFsTXMpIHJldHVybjtcbiAgICB0aGlzLmxhc3RQbGF5ZWQuc2V0KGtleSwgbm93KTtcblxuICAgIGNvbnN0IGJ1ZmZlciA9IHRoaXMuYnVmZmVycy5nZXQoa2V5KTtcbiAgICBpZiAoIWJ1ZmZlcikgcmV0dXJuO1xuXG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHNyYyA9IHRoaXMuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNyYy5idWZmZXIgPSBidWZmZXI7XG4gICAgICBnYWluLmdhaW4udmFsdWUgPSB2b2x1bWU7XG4gICAgICBzcmMuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdCh0aGlzLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzcmMuc3RhcnQoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBhdWRpbyBzY2hlZHVsaW5nIGVycm9yc1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IEJsYWRkZXJab25lLCBJbnB1dFN0YXRlLCBTdWJQaHlzaWNzU3RhdGUsIFVwZ3JhZGVMZXZlbHMgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFdPUkxEX1dJRFRIID0gMzYwMDtcbmV4cG9ydCBjb25zdCBTVVJGQUNFX1kgPSAyMDA7XG5leHBvcnQgY29uc3QgRkxPT1JfWSA9IDI0MDA7XG5leHBvcnQgY29uc3QgUFhfUEVSX01FVEVSID0gMjI7IC8vIDIyMDAgcHggPSAxMDAgbSBkZXB0aCA9PiAxLjAgYXRtIHRvIDExLjAgYXRtXG5cbmV4cG9ydCBjb25zdCBORVVUUkFMX1ZPTFVNRSA9IDEwMDsgLy8gTGl0ZXJzIGZvciBuZXV0cmFsIGJ1b3lhbmN5XG5leHBvcnQgY29uc3QgTUlOX0dBUyA9IDI1O1xuZXhwb3J0IGNvbnN0IE1BWF9HQVMgPSAxNjAwO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVwZ3JhZGVTcGVjIHtcbiAgaWQ6IGtleW9mIFVwZ3JhZGVMZXZlbHM7XG4gIG5hbWU6IHN0cmluZztcbiAgZGVzYzogc3RyaW5nO1xuICBiYXNlQ29zdDogbnVtYmVyO1xuICBjb3N0U3RlcDogbnVtYmVyO1xuICBtYXhMZXZlbDogbnVtYmVyO1xufVxuXG5leHBvcnQgY29uc3QgVVBHUkFERV9TUEVDUzogVXBncmFkZVNwZWNbXSA9IFtcbiAge1xuICAgIGlkOiAncHVtcCcsXG4gICAgbmFtZTogJ1R1cmJvIEJhbGxhc3QgUHVtcCcsXG4gICAgZGVzYzogJyszMCUgZmFzdGVyIGFpciBwdW1waW5nICYgdmVudGluZyB1bmRlciBoaWdoIHByZXNzdXJlLicsXG4gICAgYmFzZUNvc3Q6IDUwLFxuICAgIGNvc3RTdGVwOiA1NSxcbiAgICBtYXhMZXZlbDogNSxcbiAgfSxcbiAge1xuICAgIGlkOiAnaHVsbCcsXG4gICAgbmFtZTogJ1RpdGFuaXVtIEh1bGwgRnJhbWUnLFxuICAgIGRlc2M6ICcrMjUgbWF4IGh1bGwgaW50ZWdyaXR5ICYgd2lkZXIgc2FmZSBibGFkZGVyIG1hcmdpbi4nLFxuICAgIGJhc2VDb3N0OiA2MCxcbiAgICBjb3N0U3RlcDogNjUsXG4gICAgbWF4TGV2ZWw6IDUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ294eWdlbicsXG4gICAgbmFtZTogJ0FieXNzYWwgT1x1MjA4MiBUYW5rcycsXG4gICAgZGVzYzogJysxOCBzZWNvbmRzIG9mIGRpdmUgb3h5Z2VuIGJlZm9yZSB0dW5uZWwgdmlzaW9uLicsXG4gICAgYmFzZUNvc3Q6IDU1LFxuICAgIGNvc3RTdGVwOiA2MCxcbiAgICBtYXhMZXZlbDogNSxcbiAgfSxcbiAge1xuICAgIGlkOiAndGhydXN0ZXInLFxuICAgIG5hbWU6ICdIeWRyby1KZXQgVGhydXN0ZXJzJyxcbiAgICBkZXNjOiAnKzE2JSBob3Jpem9udGFsICYgdmVydGljYWwgdGhydXN0IHNwZWVkLicsXG4gICAgYmFzZUNvc3Q6IDQ1LFxuICAgIGNvc3RTdGVwOiA1MCxcbiAgICBtYXhMZXZlbDogNSxcbiAgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRVcGdyYWRlQ29zdChzcGVjOiBVcGdyYWRlU3BlYywgY3VycmVudExldmVsOiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gc3BlYy5iYXNlQ29zdCArIGN1cnJlbnRMZXZlbCAqIHNwZWMuY29zdFN0ZXA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBkZXB0aEZyb21ZKHk6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLm1heCgwLCAoeSAtIFNVUkZBQ0VfWSkgLyBQWF9QRVJfTUVURVIpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcHJlc3N1cmVGcm9tRGVwdGgoZGVwdGhNZXRlcnM6IG51bWJlcik6IG51bWJlciB7XG4gIC8vIFJlYWwgaHlkcm9zdGF0aWMgcHJlc3N1cmU6IDEgYXRtIGF0IHN1cmZhY2UgKyAxIGF0bSBwZXIgMTAgbWV0ZXJzIG9mIHNlYXdhdGVyXG4gIHJldHVybiAxLjAgKyBkZXB0aE1ldGVycyAvIDEwLjA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRTYWZlVGhyZXNob2xkcyhodWxsTGV2ZWw6IG51bWJlcik6IHtcbiAgY3J1c2g6IG51bWJlcjtcbiAgbG93V2FybjogbnVtYmVyO1xuICBoaWdoV2FybjogbnVtYmVyO1xuICBydXB0dXJlOiBudW1iZXI7XG59IHtcbiAgY29uc3QgYm9udXMgPSBodWxsTGV2ZWwgKiA0O1xuICByZXR1cm4ge1xuICAgIGNydXNoOiBNYXRoLm1heCgzMCwgNDggLSBib251cyksXG4gICAgbG93V2FybjogTWF0aC5tYXgoNDQsIDYyIC0gYm9udXMpLFxuICAgIGhpZ2hXYXJuOiBNYXRoLm1pbigxNjgsIDE0NCArIGJvbnVzKSxcbiAgICBydXB0dXJlOiBNYXRoLm1pbigxOTAsIDE2NSArIGJvbnVzKSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNsYXNzaWZ5QmxhZGRlclpvbmUodm9sdW1lOiBudW1iZXIsIGh1bGxMZXZlbDogbnVtYmVyKTogQmxhZGRlclpvbmUge1xuICBjb25zdCB0ID0gZ2V0U2FmZVRocmVzaG9sZHMoaHVsbExldmVsKTtcbiAgaWYgKHZvbHVtZSA8IHQuY3J1c2gpIHJldHVybiAnY3J1c2gnO1xuICBpZiAodm9sdW1lIDwgdC5sb3dXYXJuKSByZXR1cm4gJ2xvd193YXJuJztcbiAgaWYgKHZvbHVtZSA+IHQucnVwdHVyZSkgcmV0dXJuICdydXB0dXJlJztcbiAgaWYgKHZvbHVtZSA+IHQuaGlnaFdhcm4pIHJldHVybiAnaGlnaF93YXJuJztcbiAgcmV0dXJuICdzYWZlJztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUluaXRpYWxTdWJTdGF0ZSh1cGdyYWRlczogVXBncmFkZUxldmVscyk6IFN1YlBoeXNpY3NTdGF0ZSB7XG4gIGNvbnN0IG1heEh1bGwgPSAxMDAgKyB1cGdyYWRlcy5odWxsICogMjU7XG4gIGNvbnN0IG1heE94eWdlbiA9IDc1ICsgdXBncmFkZXMub3h5Z2VuICogMTg7XG4gIGNvbnN0IHN0YXJ0WSA9IFNVUkZBQ0VfWSArIDk1O1xuICBjb25zdCBkZXB0aCA9IGRlcHRoRnJvbVkoc3RhcnRZKTtcbiAgY29uc3QgcCA9IHByZXNzdXJlRnJvbURlcHRoKGRlcHRoKTtcbiAgY29uc3QgbiA9IE5FVVRSQUxfVk9MVU1FICogcDtcbiAgcmV0dXJuIHtcbiAgICB4OiA1MjAsXG4gICAgeTogc3RhcnRZLFxuICAgIHZ4OiAwLFxuICAgIHZ5OiAwLFxuICAgIGZhY2luZ1JpZ2h0OiB0cnVlLFxuICAgIGRlcHRoTWV0ZXJzOiBkZXB0aCxcbiAgICBwcmVzc3VyZUF0bTogcCxcbiAgICBnYXNBbW91bnQ6IG4sXG4gICAgdm9sdW1lTGl0ZXJzOiBORVVUUkFMX1ZPTFVNRSxcbiAgICByZWZQcmVzc3VyZTogcCxcbiAgICByZWZWb2x1bWU6IE5FVVRSQUxfVk9MVU1FLFxuICAgIGh1bGw6IG1heEh1bGwsXG4gICAgbWF4SHVsbCxcbiAgICBveHlnZW46IG1heE94eWdlbixcbiAgICBtYXhPeHlnZW4sXG4gICAgem9uZTogJ3NhZmUnLFxuICAgIGluVGhlcm1hbFBsdW1lOiBmYWxzZSxcbiAgICB0aGVybWFsSGVhdDogMCxcbiAgICBwdW1waW5nOiBmYWxzZSxcbiAgICB2ZW50aW5nOiBmYWxzZSxcbiAgfTtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBTdGVwUmVzdWx0IHtcbiAgaHVsbERhbWFnZWQ6IGJvb2xlYW47XG4gIGRhbWFnZVJlYXNvbjogJ2NydXNoJyB8ICdydXB0dXJlJyB8IG51bGw7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzdGVwU3VibWFyaW5lUGh5c2ljcyhcbiAgc3ViOiBTdWJQaHlzaWNzU3RhdGUsXG4gIGlucHV0OiBJbnB1dFN0YXRlLFxuICB1cGdyYWRlczogVXBncmFkZUxldmVscyxcbiAgZHQ6IG51bWJlcixcbiAgaW5UaGVybWFsUGx1bWU6IGJvb2xlYW4sXG4gIHBsdW1lU3RyZW5ndGg6IG51bWJlclxuKTogU3RlcFJlc3VsdCB7XG4gIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKGR0LCAwLjA1KTtcbiAgc3ViLmluVGhlcm1hbFBsdW1lID0gaW5UaGVybWFsUGx1bWU7XG5cbiAgLy8gVGhlcm1hbCBwbHVtZSBoZWF0cyBibGFkZGVyIHNsaWdodGx5ICh1cCB0byArMjIlIHRlbXBvcmFyeSB2b2x1bWUgZXhwYW5zaW9uKVxuICBjb25zdCB0YXJnZXRIZWF0ID0gaW5UaGVybWFsUGx1bWUgPyAxIDogMDtcbiAgc3ViLnRoZXJtYWxIZWF0ICs9ICh0YXJnZXRIZWF0IC0gc3ViLnRoZXJtYWxIZWF0KSAqIE1hdGgubWluKDEsIGNsYW1wZWREdCAqIChpblRoZXJtYWxQbHVtZSA/IDQuNSA6IDIuMikpO1xuXG4gIC8vIERlcHRoICYgZXh0ZXJuYWwgaHlkcm9zdGF0aWMgcHJlc3N1cmVcbiAgc3ViLmRlcHRoTWV0ZXJzID0gZGVwdGhGcm9tWShzdWIueSk7XG4gIHN1Yi5wcmVzc3VyZUF0bSA9IHByZXNzdXJlRnJvbURlcHRoKHN1Yi5kZXB0aE1ldGVycyk7XG5cbiAgLy8gUHVtcCAvIFZlbnQgYmFsbGFzdCBnYXMgKG4gPSBQICogVilcbiAgY29uc3QgcHVtcE11bHQgPSAxICsgdXBncmFkZXMucHVtcCAqIDAuMzA7XG4gIC8vIFNjYWxlIGdhcyBmbG93IHdpdGggZXh0ZXJuYWwgcHJlc3N1cmUgc28gZGVlcCBkaXZlcyBmZWVsIHNuYXBweSBhbmQgY29udHJvbGxhYmxlXG4gIGNvbnN0IGZsb3dSYXRlID0gNjggKiBwdW1wTXVsdCAqICgwLjY1ICsgMC41NSAqIHN1Yi5wcmVzc3VyZUF0bSk7XG5cbiAgc3ViLnB1bXBpbmcgPSBpbnB1dC5wdW1wICYmICFpbnB1dC52ZW50O1xuICBzdWIudmVudGluZyA9IGlucHV0LnZlbnQgJiYgIWlucHV0LnB1bXA7XG5cbiAgaWYgKHN1Yi5wdW1waW5nKSB7XG4gICAgc3ViLmdhc0Ftb3VudCA9IE1hdGgubWluKE1BWF9HQVMsIHN1Yi5nYXNBbW91bnQgKyBmbG93UmF0ZSAqIGNsYW1wZWREdCk7XG4gIH0gZWxzZSBpZiAoc3ViLnZlbnRpbmcpIHtcbiAgICBzdWIuZ2FzQW1vdW50ID0gTWF0aC5tYXgoTUlOX0dBUywgc3ViLmdhc0Ftb3VudCAtIGZsb3dSYXRlICogY2xhbXBlZER0KTtcbiAgfVxuXG4gIC8vIEJveWxlJ3MgTGF3OiBWID0gbiAvIFBfZXh0IChtb2R1bGF0ZWQgYnkgdGhlcm1hbCB2ZW50IGhlYXQpXG4gIGNvbnN0IHRoZXJtYWxGYWN0b3IgPSAxICsgc3ViLnRoZXJtYWxIZWF0ICogMC4yMjtcbiAgc3ViLnZvbHVtZUxpdGVycyA9IChzdWIuZ2FzQW1vdW50IC8gc3ViLnByZXNzdXJlQXRtKSAqIHRoZXJtYWxGYWN0b3I7XG5cbiAgLy8gV2hlbmV2ZXIgZ2FzIGFtb3VudCBuIGNoYW5nZXMgdmlhIHB1bXAvdmVudCwgdXBkYXRlIHRoZSByZWZlcmVuY2Ugc3RhdGUgKFAxLCBWMSlcbiAgLy8gc28gZHVyaW5nIGZyZWUgYXNjZW50L2Rlc2NlbnQgdGhlIEhVRCBzaG93cyBsaXZlIFAxKlYxID0gUDIqVjIgY29uc2VydmF0aW9uIVxuICBpZiAoc3ViLnB1bXBpbmcgfHwgc3ViLnZlbnRpbmcpIHtcbiAgICBzdWIucmVmUHJlc3N1cmUgPSBzdWIucHJlc3N1cmVBdG07XG4gICAgc3ViLnJlZlZvbHVtZSA9IHN1Yi5nYXNBbW91bnQgLyBzdWIucHJlc3N1cmVBdG07XG4gIH1cblxuICAvLyBCdW95YW5jeSBhY2NlbGVyYXRpb24gZnJvbSBibGFkZGVyIHZvbHVtZSB2cyBuZXV0cmFsIDEwMCBMXG4gIC8vIExhcmdlciBWID0+IHVwd2FyZCAoLVkpOyBzbWFsbGVyIFYgPT4gZG93bndhcmQgKCtZKVxuICBjb25zdCB2b2xEaWZmID0gc3ViLnZvbHVtZUxpdGVycyAtIE5FVVRSQUxfVk9MVU1FO1xuICBjb25zdCBidW95YW5jeUFjY2VsID0gLXZvbERpZmYgKiAzLjE7XG5cbiAgLy8gVGhydXN0ZXIgYWNjZWxlcmF0aW9uXG4gIGNvbnN0IHRocnVzdE11bHQgPSAxICsgdXBncmFkZXMudGhydXN0ZXIgKiAwLjE2O1xuICBjb25zdCBob3JpekFjY2VsID0gNTYwICogdGhydXN0TXVsdDtcbiAgY29uc3QgdmVydEFjY2VsID0gNDAwICogdGhydXN0TXVsdDtcblxuICBsZXQgYXggPSAwO1xuICBsZXQgYXkgPSBidW95YW5jeUFjY2VsO1xuXG4gIGlmIChpbnB1dC5sZWZ0KSB7XG4gICAgYXggLT0gaG9yaXpBY2NlbDtcbiAgICBzdWIuZmFjaW5nUmlnaHQgPSBmYWxzZTtcbiAgfVxuICBpZiAoaW5wdXQucmlnaHQpIHtcbiAgICBheCArPSBob3JpekFjY2VsO1xuICAgIHN1Yi5mYWNpbmdSaWdodCA9IHRydWU7XG4gIH1cbiAgaWYgKGlucHV0LnVwKSB7XG4gICAgYXkgLT0gdmVydEFjY2VsO1xuICB9XG4gIGlmIChpbnB1dC5kb3duKSB7XG4gICAgYXkgKz0gdmVydEFjY2VsO1xuICB9XG5cbiAgLy8gVGhlcm1hbCB2ZW50IHVwZHJhZnQgcHVzaGVzIHN1YiB1cHdhcmQgc3Ryb25nbHkhXG4gIGlmIChpblRoZXJtYWxQbHVtZSkge1xuICAgIGF5IC09IDQyMCAqIHBsdW1lU3RyZW5ndGg7XG4gIH1cblxuICAvLyBJbnRlZ3JhdGUgdmVsb2NpdHkgd2l0aCB1bmRlcndhdGVyIGh5ZHJvZHluYW1pYyBkcmFnXG4gIHN1Yi52eCArPSBheCAqIGNsYW1wZWREdDtcbiAgc3ViLnZ5ICs9IGF5ICogY2xhbXBlZER0O1xuXG4gIGNvbnN0IGRyYWdYID0gTWF0aC5leHAoLTIuNiAqIGNsYW1wZWREdCk7XG4gIGNvbnN0IGRyYWdZID0gTWF0aC5leHAoLTIuMiAqIGNsYW1wZWREdCk7XG4gIHN1Yi52eCAqPSBkcmFnWDtcbiAgc3ViLnZ5ICo9IGRyYWdZO1xuXG4gIC8vIENsYW1wIG1heCBzcGVlZHNcbiAgY29uc3QgbWF4VnggPSAyOTAgKiB0aHJ1c3RNdWx0O1xuICBjb25zdCBtYXhWeSA9IDI4NSAqIHRocnVzdE11bHQ7XG4gIHN1Yi52eCA9IE1hdGgubWF4KC1tYXhWeCwgTWF0aC5taW4obWF4VngsIHN1Yi52eCkpO1xuICBzdWIudnkgPSBNYXRoLm1heCgtbWF4VnksIE1hdGgubWluKG1heFZ5LCBzdWIudnkpKTtcblxuICAvLyBJbnRlZ3JhdGUgcG9zaXRpb24gJiBjbGFtcCB0byB0cmVuY2ggYm91bmRzXG4gIHN1Yi54ICs9IHN1Yi52eCAqIGNsYW1wZWREdDtcbiAgc3ViLnkgKz0gc3ViLnZ5ICogY2xhbXBlZER0O1xuXG4gIGlmIChzdWIueCA8IDkwKSB7XG4gICAgc3ViLnggPSA5MDtcbiAgICBzdWIudnggPSBNYXRoLm1heCgwLCBzdWIudngpO1xuICB9IGVsc2UgaWYgKHN1Yi54ID4gV09STERfV0lEVEggLSA5MCkge1xuICAgIHN1Yi54ID0gV09STERfV0lEVEggLSA5MDtcbiAgICBzdWIudnggPSBNYXRoLm1pbigwLCBzdWIudngpO1xuICB9XG5cbiAgaWYgKHN1Yi55IDwgU1VSRkFDRV9ZKSB7XG4gICAgc3ViLnkgPSBTVVJGQUNFX1k7XG4gICAgc3ViLnZ5ID0gTWF0aC5tYXgoMCwgc3ViLnZ5KTtcbiAgfSBlbHNlIGlmIChzdWIueSA+IEZMT09SX1kgLSA1OCkge1xuICAgIHN1Yi55ID0gRkxPT1JfWSAtIDU4O1xuICAgIHN1Yi52eSA9IE1hdGgubWluKDAsIHN1Yi52eSk7XG4gIH1cblxuICAvLyBSZWNvbXB1dGUgZGVwdGgvcHJlc3N1cmUvdm9sdW1lIGFmdGVyIHBvc2l0aW9uIGNsYW1wXG4gIHN1Yi5kZXB0aE1ldGVycyA9IGRlcHRoRnJvbVkoc3ViLnkpO1xuICBzdWIucHJlc3N1cmVBdG0gPSBwcmVzc3VyZUZyb21EZXB0aChzdWIuZGVwdGhNZXRlcnMpO1xuICBzdWIudm9sdW1lTGl0ZXJzID0gKHN1Yi5nYXNBbW91bnQgLyBzdWIucHJlc3N1cmVBdG0pICogdGhlcm1hbEZhY3RvcjtcbiAgc3ViLnpvbmUgPSBjbGFzc2lmeUJsYWRkZXJab25lKHN1Yi52b2x1bWVMaXRlcnMsIHVwZ3JhZGVzLmh1bGwpO1xuXG4gIC8vIE94eWdlbiBjb3VudGRvd25cbiAgc3ViLm94eWdlbiA9IE1hdGgubWF4KDAsIHN1Yi5veHlnZW4gLSBjbGFtcGVkRHQpO1xuXG4gIC8vIEh1bGwgZGFtYWdlIGlmIGJsYWRkZXIgaXMgb3V0c2lkZSBzYWZlIGNydXNoL3J1cHR1cmUgbGltaXRzXG4gIGxldCBodWxsRGFtYWdlZCA9IGZhbHNlO1xuICBsZXQgZGFtYWdlUmVhc29uOiAnY3J1c2gnIHwgJ3J1cHR1cmUnIHwgbnVsbCA9IG51bGw7XG4gIGNvbnN0IHRocmVzaG9sZHMgPSBnZXRTYWZlVGhyZXNob2xkcyh1cGdyYWRlcy5odWxsKTtcblxuICBpZiAoc3ViLnpvbmUgPT09ICdjcnVzaCcpIHtcbiAgICBjb25zdCBzZXZlcml0eSA9IE1hdGgubWluKDIuNSwgMC43ICsgKHRocmVzaG9sZHMuY3J1c2ggLSBzdWIudm9sdW1lTGl0ZXJzKSAvIDIyKTtcbiAgICBzdWIuaHVsbCA9IE1hdGgubWF4KDAsIHN1Yi5odWxsIC0gMTQgKiBzZXZlcml0eSAqIGNsYW1wZWREdCk7XG4gICAgaHVsbERhbWFnZWQgPSB0cnVlO1xuICAgIGRhbWFnZVJlYXNvbiA9ICdjcnVzaCc7XG4gIH0gZWxzZSBpZiAoc3ViLnpvbmUgPT09ICdydXB0dXJlJykge1xuICAgIGNvbnN0IHNldmVyaXR5ID0gTWF0aC5taW4oMi41LCAwLjcgKyAoc3ViLnZvbHVtZUxpdGVycyAtIHRocmVzaG9sZHMucnVwdHVyZSkgLyAyOCk7XG4gICAgc3ViLmh1bGwgPSBNYXRoLm1heCgwLCBzdWIuaHVsbCAtIDE1ICogc2V2ZXJpdHkgKiBjbGFtcGVkRHQpO1xuICAgIGh1bGxEYW1hZ2VkID0gdHJ1ZTtcbiAgICBkYW1hZ2VSZWFzb24gPSAncnVwdHVyZSc7XG4gIH1cblxuICByZXR1cm4geyBodWxsRGFtYWdlZCwgZGFtYWdlUmVhc29uIH07XG59XG4iLCAiaW1wb3J0IHsgU2F2ZURhdGEsIFVwZ3JhZGVMZXZlbHMgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAnYWJ5c3NhbF9wcmVzc3VyZV9kaXZlX3NhdmVfdjEnO1xuY29uc3QgSElHSF9TQ09SRV9LRVkgPSAnaGlnaF9zY29yZSc7XG5cbmNvbnN0IG1lbW9yeUZhbGxiYWNrID0gbmV3IE1hcDxzdHJpbmcsIHVua25vd24+KCk7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1VQR1JBREVTOiBVcGdyYWRlTGV2ZWxzID0ge1xuICBwdW1wOiAwLFxuICBodWxsOiAwLFxuICBveHlnZW46IDAsXG4gIHRocnVzdGVyOiAwLFxufTtcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGhpZ2hTY29yZTogMCxcbiAgY3JlZGl0czogMCxcbiAgcm91bmQ6IDEsXG4gIHVwZ3JhZGVzOiB7IC4uLkRFRkFVTFRfVVBHUkFERVMgfSxcbiAgbXV0ZWQ6IGZhbHNlLFxufTtcblxuZnVuY3Rpb24gc2FmZUxvY2FsR2V0PFQ+KGtleTogc3RyaW5nLCBmYWxsYmFjazogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgIT09IG51bGwpIHtcbiAgICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIFNhbmRib3hlZCBpZnJhbWUgXHUyMDE0IGZhbGwgYmFjayB0byBtZW1vcnkgbWFwXG4gIH1cbiAgcmV0dXJuIChtZW1vcnlGYWxsYmFjay5oYXMoa2V5KSA/IChtZW1vcnlGYWxsYmFjay5nZXQoa2V5KSBhcyBUKSA6IGZhbGxiYWNrKTtcbn1cblxuZnVuY3Rpb24gc2FmZUxvY2FsU2V0KGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICBtZW1vcnlGYWxsYmFjay5zZXQoa2V5LCB2YWx1ZSk7XG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKGtleSwgSlNPTi5zdHJpbmdpZnkodmFsdWUpKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIFNlY3VyaXR5RXJyb3IgaW4gc2FuZGJveGVkIGlmcmFtZVxuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU2F2ZURhdGEoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGxldCByYXc6IFBhcnRpYWw8U2F2ZURhdGE+IHwgbnVsbCA9IG51bGw7XG4gIGxldCBzdG9yZWRIaWdoID0gMDtcblxuICB0cnkge1xuICAgIGlmIChzdG9yYWdlKSB7XG4gICAgICBjb25zdCB0aW1lb3V0ID0gbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgNjAwKSk7XG4gICAgICByYXcgPSBhd2FpdCBQcm9taXNlLnJhY2UoW3N0b3JhZ2UuZ2V0PFBhcnRpYWw8U2F2ZURhdGE+IHwgbnVsbD4oU0FWRV9LRVksIG51bGwpLCB0aW1lb3V0XSk7XG4gICAgICBjb25zdCBoaSA9IGF3YWl0IFByb21pc2UucmFjZShbc3RvcmFnZS5nZXQ8bnVtYmVyPihISUdIX1NDT1JFX0tFWSwgMCksIHRpbWVvdXRdKTtcbiAgICAgIGlmICh0eXBlb2YgaGkgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZShoaSkpIHN0b3JlZEhpZ2ggPSBoaTtcbiAgICB9IGVsc2Uge1xuICAgICAgcmF3ID0gc2FmZUxvY2FsR2V0PFBhcnRpYWw8U2F2ZURhdGE+IHwgbnVsbD4oU0FWRV9LRVksIG51bGwpO1xuICAgICAgc3RvcmVkSGlnaCA9IHNhZmVMb2NhbEdldDxudW1iZXI+KEhJR0hfU0NPUkVfS0VZLCAwKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIHJhdyA9IG51bGw7XG4gIH1cblxuICBjb25zdCB1cCA9IHJhdz8udXBncmFkZXMgPz8gREVGQVVMVF9VUEdSQURFUztcbiAgY29uc3QgY2xhbXBMdmwgPSAodjogdW5rbm93bik6IG51bWJlciA9PlxuICAgIHR5cGVvZiB2ID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1heCgwLCBNYXRoLm1pbig1LCBNYXRoLmZsb29yKHYpKSkgOiAwO1xuXG4gIGNvbnN0IGhpZ2hTY29yZSA9IE1hdGgubWF4KFxuICAgIHN0b3JlZEhpZ2gsXG4gICAgdHlwZW9mIHJhdz8uaGlnaFNjb3JlID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUocmF3LmhpZ2hTY29yZSkgPyByYXcuaGlnaFNjb3JlIDogMFxuICApO1xuXG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBoaWdoU2NvcmUsXG4gICAgY3JlZGl0czogdHlwZW9mIHJhdz8uY3JlZGl0cyA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKHJhdy5jcmVkaXRzKSA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3IocmF3LmNyZWRpdHMpKSA6IDAsXG4gICAgcm91bmQ6IHR5cGVvZiByYXc/LnJvdW5kID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUocmF3LnJvdW5kKSA/IE1hdGgubWF4KDEsIE1hdGguZmxvb3IocmF3LnJvdW5kKSkgOiAxLFxuICAgIHVwZ3JhZGVzOiB7XG4gICAgICBwdW1wOiBjbGFtcEx2bCh1cC5wdW1wKSxcbiAgICAgIGh1bGw6IGNsYW1wTHZsKHVwLmh1bGwpLFxuICAgICAgb3h5Z2VuOiBjbGFtcEx2bCh1cC5veHlnZW4pLFxuICAgICAgdGhydXN0ZXI6IGNsYW1wTHZsKHVwLnRocnVzdGVyKSxcbiAgICB9LFxuICAgIG11dGVkOiBCb29sZWFuKHJhdz8ubXV0ZWQpLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gc2F2ZVByb2dyZXNzKGRhdGE6IFNhdmVEYXRhKTogdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2UpIHtcbiAgICBzdG9yYWdlLnNldChTQVZFX0tFWSwgZGF0YSkuY2F0Y2goKCkgPT4ge30pO1xuICAgIHN0b3JhZ2Uuc2V0KEhJR0hfU0NPUkVfS0VZLCBkYXRhLmhpZ2hTY29yZSkuY2F0Y2goKCkgPT4ge30pO1xuICB9IGVsc2Uge1xuICAgIHNhZmVMb2NhbFNldChTQVZFX0tFWSwgZGF0YSk7XG4gICAgc2FmZUxvY2FsU2V0KEhJR0hfU0NPUkVfS0VZLCBkYXRhLmhpZ2hTY29yZSk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoZ2V0U25hcHNob3Q6ICgpID0+IFNhdmVEYXRhKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKFxuICAgICAgKCkgPT4ge1xuICAgICAgICBjb25zdCBzbmFwID0gZ2V0U25hcHNob3QoKTtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICBbU0FWRV9LRVldOiBzbmFwLFxuICAgICAgICAgIFtISUdIX1NDT1JFX0tFWV06IHNuYXAuaGlnaFNjb3JlLFxuICAgICAgICB9O1xuICAgICAgfSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTAwMDAgfVxuICAgICk7XG4gIH1cbiAgcmV0dXJuICgpID0+IHt9O1xufVxuIiwgImltcG9ydCB7XG4gIGdldFNhZmVUaHJlc2hvbGRzLFxuICBnZXRVcGdyYWRlQ29zdCxcbiAgVVBHUkFERV9TUEVDUyxcbn0gZnJvbSAnLi9waHlzaWNzJztcbmltcG9ydCB7IEdhbWVTY3JlZW4sIElucHV0U3RhdGUsIFN1YlBoeXNpY3NTdGF0ZSwgVXBncmFkZUxldmVscyB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVpQ2FsbGJhY2tzIHtcbiAgb25TdGFydDogKCkgPT4gdm9pZDtcbiAgb25OZXh0RGl2ZTogKCkgPT4gdm9pZDtcbiAgb25SZXN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvbk9wZW5TaG9wRnJvbUdhbWVPdmVyOiAoKSA9PiB2b2lkO1xuICBvbkJ1eVVwZ3JhZGU6IChpZDoga2V5b2YgVXBncmFkZUxldmVscykgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZVVJIHtcbiAgcHJpdmF0ZSBodWRMYXllciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGF5ZXInKSE7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgc2hvcE92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2hvcC1vdmVybGF5JykhO1xuICBwcml2YXRlIGdhbWVvdmVyT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci1vdmVybGF5JykhO1xuICBwcml2YXRlIG8yVmlnbmV0dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbzItdmlnbmV0dGUnKSE7XG4gIHByaXZhdGUgZGFuZ2VyQm9yZGVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Rhbmdlci1ib3JkZXInKSE7XG4gIHByaXZhdGUgYWxlcnRCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWxlcnQtYmFubmVyJykhO1xuXG4gIHByaXZhdGUgaHVkRGVwdGggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWRlcHRoJykhO1xuICBwcml2YXRlIGh1ZEh1bGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWh1bGwnKSE7XG4gIHByaXZhdGUgaHVsbEZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVsbC1maWxsJykhO1xuICBwcml2YXRlIGh1ZE8yID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1vMicpITtcbiAgcHJpdmF0ZSBvMkZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbzItZmlsbCcpITtcbiAgcHJpdmF0ZSBodWRCb3lsZUVxID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1ib3lsZS1lcScpITtcbiAgcHJpdmF0ZSBibGFkZGVyTmVlZGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JsYWRkZXItbmVlZGxlJykhO1xuICBwcml2YXRlIGh1ZFZvbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdm9sJykhO1xuICBwcml2YXRlIGJsYWRkZXJTdGF0dXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmxhZGRlci1zdGF0dXMnKSE7XG4gIHByaXZhdGUgaHVkR2FzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1nYXMnKSE7XG4gIHByaXZhdGUgaHVkQ2FyZ28gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWNhcmdvJykhO1xuICBwcml2YXRlIGh1ZENyZWRpdHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWNyZWRpdHMnKSE7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkRpdmVCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2hvcC1xdWljaycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTmV4dERpdmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQtZGl2ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlc3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Hb1Nob3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdvLXNob3AnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5QdW1wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wdW1wJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVmVudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdmVudCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHRvdWNoRHBhZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b3VjaC1kcGFkJykhO1xuICBwcml2YXRlIGNvbnRyb2xzSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb250cm9scy1oaW50JykhO1xuXG4gIHByaXZhdGUgc2hvcEJhbmtlZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzaG9wLWJhbmtlZCcpITtcbiAgcHJpdmF0ZSBzaG9wQ3JlZGl0cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzaG9wLWNyZWRpdHMnKSE7XG4gIHByaXZhdGUgc2hvcEJlc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2hvcC1iZXN0JykhO1xuICBwcml2YXRlIHVwZ3JhZGVHcmlkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VwZ3JhZGUtZ3JpZCcpITtcblxuICBwcml2YXRlIGdvVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tdGl0bGUnKSE7XG4gIHByaXZhdGUgZ29SZWFzb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tcmVhc29uJykhO1xuICBwcml2YXRlIGdvU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tc2NvcmUnKSE7XG4gIHByaXZhdGUgZ29IaWdoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLWhpZ2gnKSE7XG4gIHByaXZhdGUgZ29EZXB0aCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1kZXB0aCcpITtcbiAgcHJpdmF0ZSBnb01pbmVyYWxzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLW1pbmVyYWxzJykhO1xuXG4gIHB1YmxpYyB0b3VjaElucHV0OiBJbnB1dFN0YXRlID0ge1xuICAgIGxlZnQ6IGZhbHNlLFxuICAgIHJpZ2h0OiBmYWxzZSxcbiAgICB1cDogZmFsc2UsXG4gICAgZG93bjogZmFsc2UsXG4gICAgcHVtcDogZmFsc2UsXG4gICAgdmVudDogZmFsc2UsXG4gIH07XG5cbiAgcHJpdmF0ZSBjYWxsYmFja3M6IFVpQ2FsbGJhY2tzO1xuICBwcml2YXRlIGN1cnJlbnRTY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuXG4gIGNvbnN0cnVjdG9yKGNhbGxiYWNrczogVWlDYWxsYmFja3MpIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgICB0aGlzLmJpbmRDb250cm9scygpO1xuICAgIHRoaXMudXBkYXRlUG9pbnRlck1vZGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRSZWFkeSgpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmRpc2FibGVkID0gZmFsc2U7XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWRMYWJlbChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ1NGWCBPRkYnIDogJ1NGWCBPTic7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBvaW50ZXJNb2RlKCk6IHZvaWQge1xuICAgIGNvbnN0IGlzQ29hcnNlID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzIHx8ICdvbnRvdWNoc3RhcnQnIGluIHdpbmRvdztcbiAgICBpZiAoaXNDb2Fyc2UpIHtcbiAgICAgIHRoaXMudG91Y2hEcGFkLmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgICAgIHRoaXMuY29udHJvbHNIaW50LnRleHRDb250ZW50ID0gJ1VzZSBELVBhZCB0byBtb3ZlIFx1MDBCNyBIb2xkIFB1bXAgLyBWZW50IHRvIGJhbGFuY2UgYWlyIGJsYWRkZXInO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEhvbGRCdXR0b24oZWw6IEhUTUxFbGVtZW50LCBvbkNoYW5nZTogKGFjdGl2ZTogYm9vbGVhbikgPT4gdm9pZCk6IHZvaWQge1xuICAgIGNvbnN0IGRvd24gPSAoZTogRXZlbnQpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGVsLmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZScpO1xuICAgICAgb25DaGFuZ2UodHJ1ZSk7XG4gICAgfTtcbiAgICBjb25zdCB1cCA9IChlOiBFdmVudCkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgZWwuY2xhc3NMaXN0LnJlbW92ZSgnYWN0aXZlJyk7XG4gICAgICBvbkNoYW5nZShmYWxzZSk7XG4gICAgfTtcbiAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIGRvd24pO1xuICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIHVwKTtcbiAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgdXApO1xuICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJsZWF2ZScsIHVwKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZENvbnRyb2xzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0KCkpO1xuICAgIHRoaXMuYnRuTmV4dERpdmUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vbk5leHREaXZlKCkpO1xuICAgIHRoaXMuYnRuUmVzdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uUmVzdGFydCgpKTtcbiAgICB0aGlzLmJ0bkdvU2hvcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uT3BlblNob3BGcm9tR2FtZU92ZXIoKSk7XG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVNdXRlKCkpO1xuXG4gICAgLy8gU2hvdyB0b3VjaCBELXBhZCBhdXRvbWF0aWNhbGx5IGlmIHVzZXIgdG91Y2hlcyBhbnl3aGVyZSBvbiBzY3JlZW5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAgICd0b3VjaHN0YXJ0JyxcbiAgICAgICgpID0+IHtcbiAgICAgICAgdGhpcy50b3VjaERwYWQuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgICAgfSxcbiAgICAgIHsgcGFzc2l2ZTogdHJ1ZSwgb25jZTogdHJ1ZSB9XG4gICAgKTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0IG9uIHRpdGxlL3Nob3AvZ2FtZW92ZXIgc2NyZWVuc1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJykge1xuICAgICAgICBpZiAodGhpcy5jdXJyZW50U2NyZWVuID09PSAndGl0bGUnICYmICF0aGlzLmJ0blN0YXJ0LmRpc2FibGVkKSB7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGFydCgpO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMuY3VycmVudFNjcmVlbiA9PT0gJ3Nob3AnKSB7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3Mub25OZXh0RGl2ZSgpO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMuY3VycmVudFNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUmVzdGFydCgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmJpbmRIb2xkQnV0dG9uKHRoaXMuYnRuUHVtcCwgKHYpID0+IHtcbiAgICAgIHRoaXMudG91Y2hJbnB1dC5wdW1wID0gdjtcbiAgICB9KTtcbiAgICB0aGlzLmJpbmRIb2xkQnV0dG9uKHRoaXMuYnRuVmVudCwgKHYpID0+IHtcbiAgICAgIHRoaXMudG91Y2hJbnB1dC52ZW50ID0gdjtcbiAgICB9KTtcblxuICAgIHRoaXMudG91Y2hEcGFkLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCcucGFkLWJ0bicpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgY29uc3QgZGlyID0gYnRuLmRhdGFzZXQuZGlyIGFzICdsZWZ0JyB8ICdyaWdodCcgfCAndXAnIHwgJ2Rvd24nO1xuICAgICAgdGhpcy5iaW5kSG9sZEJ1dHRvbihidG4sICh2KSA9PiB7XG4gICAgICAgIHRoaXMudG91Y2hJbnB1dFtkaXJdID0gdjtcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGNsZWFyVG91Y2hJbnB1dCgpOiB2b2lkIHtcbiAgICB0aGlzLnRvdWNoSW5wdXQubGVmdCA9IGZhbHNlO1xuICAgIHRoaXMudG91Y2hJbnB1dC5yaWdodCA9IGZhbHNlO1xuICAgIHRoaXMudG91Y2hJbnB1dC51cCA9IGZhbHNlO1xuICAgIHRoaXMudG91Y2hJbnB1dC5kb3duID0gZmFsc2U7XG4gICAgdGhpcy50b3VjaElucHV0LnB1bXAgPSBmYWxzZTtcbiAgICB0aGlzLnRvdWNoSW5wdXQudmVudCA9IGZhbHNlO1xuICB9XG5cbiAgcHVibGljIHNldFNjcmVlbihzY3JlZW46IEdhbWVTY3JlZW4pOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRTY3JlZW4gPSBzY3JlZW47XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAndGl0bGUnKTtcbiAgICB0aGlzLnNob3BPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNjcmVlbiAhPT0gJ3Nob3AnKTtcbiAgICB0aGlzLmdhbWVvdmVyT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzY3JlZW4gIT09ICdnYW1lb3ZlcicpO1xuICAgIHRoaXMuaHVkTGF5ZXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAncGxheWluZycpO1xuXG4gICAgaWYgKHNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLm8yVmlnbmV0dGUuc3R5bGUub3BhY2l0eSA9ICcwJztcbiAgICAgIHRoaXMuZGFuZ2VyQm9yZGVyLnN0eWxlLm9wYWNpdHkgPSAnMCc7XG4gICAgICB0aGlzLmFsZXJ0QmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5jbGVhclRvdWNoSW5wdXQoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlSHVkKFxuICAgIHN1YjogU3ViUGh5c2ljc1N0YXRlLFxuICAgIHVwZ3JhZGVzOiBVcGdyYWRlTGV2ZWxzLFxuICAgIGNhcmdvVmFsdWU6IG51bWJlcixcbiAgICBjcmVkaXRzOiBudW1iZXIsXG4gICAgcm91bmQ6IG51bWJlcixcbiAgICBuZWFyRG9jazogYm9vbGVhbixcbiAgICB0aW1lU2VjOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5odWREZXB0aC50ZXh0Q29udGVudCA9IGAke3N1Yi5kZXB0aE1ldGVycy50b0ZpeGVkKDEpfW0gXHUwMEI3ICR7c3ViLnByZXNzdXJlQXRtLnRvRml4ZWQoMSl9IGF0bWA7XG5cbiAgICBjb25zdCBodWxsUGN0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCAoc3ViLmh1bGwgLyBzdWIubWF4SHVsbCkgKiAxMDApKTtcbiAgICB0aGlzLmh1ZEh1bGwudGV4dENvbnRlbnQgPSBgJHtNYXRoLmNlaWwoaHVsbFBjdCl9JWA7XG4gICAgdGhpcy5odWxsRmlsbC5zdHlsZS53aWR0aCA9IGAke2h1bGxQY3QudG9GaXhlZCgxKX0lYDtcbiAgICB0aGlzLmh1bGxGaWxsLnN0eWxlLmJhY2tncm91bmQgPVxuICAgICAgaHVsbFBjdCA+IDU1XG4gICAgICAgID8gJ2xpbmVhci1ncmFkaWVudCg5MGRlZywgIzI3ZDk4MCwgIzU5ZmZhZSknXG4gICAgICAgIDogaHVsbFBjdCA+IDI4XG4gICAgICAgICAgPyAnbGluZWFyLWdyYWRpZW50KDkwZGVnLCAjZmY5OTAwLCAjZmZkMTQ3KSdcbiAgICAgICAgICA6ICdsaW5lYXItZ3JhZGllbnQoOTBkZWcsICNmZjJlNDQsICNmZjZiNmIpJztcbiAgICB0aGlzLmh1ZEh1bGwuY2xhc3NOYW1lID0gYHN0YXQtdmFsICR7aHVsbFBjdCA+IDU1ID8gJ2dyZWVuJyA6IGh1bGxQY3QgPiAyOCA/ICd3YXJuJyA6ICdkYW5nZXInfWA7XG5cbiAgICBjb25zdCBvMlBjdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgKHN1Yi5veHlnZW4gLyBzdWIubWF4T3h5Z2VuKSAqIDEwMCkpO1xuICAgIHRoaXMuaHVkTzIudGV4dENvbnRlbnQgPSBgJHtNYXRoLmNlaWwoc3ViLm94eWdlbil9c2A7XG4gICAgdGhpcy5vMkZpbGwuc3R5bGUud2lkdGggPSBgJHtvMlBjdC50b0ZpeGVkKDEpfSVgO1xuICAgIHRoaXMubzJGaWxsLnN0eWxlLmJhY2tncm91bmQgPVxuICAgICAgbzJQY3QgPiAzNVxuICAgICAgICA/ICdsaW5lYXItZ3JhZGllbnQoOTBkZWcsICMxYWEzZmYsICM0ZWYyZmYpJ1xuICAgICAgICA6IG8yUGN0ID4gMThcbiAgICAgICAgICA/ICdsaW5lYXItZ3JhZGllbnQoOTBkZWcsICNmZjk5MDAsICNmZmQxNDcpJ1xuICAgICAgICAgIDogJ2xpbmVhci1ncmFkaWVudCg5MGRlZywgI2ZmMmU0NCwgI2ZmNmI2YiknO1xuICAgIHRoaXMuaHVkTzIuY2xhc3NOYW1lID0gYHN0YXQtdmFsICR7bzJQY3QgPiAzNSA/ICdjeWFuJyA6IG8yUGN0ID4gMTggPyAnd2FybicgOiAnZGFuZ2VyJ31gO1xuXG4gICAgLy8gTG93LU8yIHR1bm5lbCB2aXNpb24gZGFyayBibHVlIHZpZ25ldHRlXG4gICAgaWYgKG8yUGN0IDwgMzgpIHtcbiAgICAgIGNvbnN0IGJhc2UgPSAoMzggLSBvMlBjdCkgLyAzODtcbiAgICAgIGNvbnN0IHB1bHNlID0gbzJQY3QgPCAxOCA/IDAuMTQgKiBNYXRoLnNpbih0aW1lU2VjICogNy41KSA6IDA7XG4gICAgICB0aGlzLm8yVmlnbmV0dGUuc3R5bGUub3BhY2l0eSA9IGAke01hdGgubWF4KDAsIE1hdGgubWluKDAuOTUsIGJhc2UgKiAwLjg4ICsgcHVsc2UpKS50b0ZpeGVkKDIpfWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubzJWaWduZXR0ZS5zdHlsZS5vcGFjaXR5ID0gJzAnO1xuICAgIH1cblxuICAgIC8vIExpdmUgQm95bGUncyBMYXcgZXF1YXRpb24gcmVhZG91dDogUDEqVjEgPSBQMipWMlxuICAgIHRoaXMuaHVkQm95bGVFcS50ZXh0Q29udGVudCA9IGAke3N1Yi5yZWZQcmVzc3VyZS50b0ZpeGVkKDEpfVx1MDBENyR7TWF0aC5yb3VuZChzdWIucmVmVm9sdW1lKX0gPSAke3N1Yi5wcmVzc3VyZUF0bS50b0ZpeGVkKDEpfVx1MDBENyR7TWF0aC5yb3VuZChzdWIudm9sdW1lTGl0ZXJzKX1gO1xuICAgIHRoaXMuaHVkVm9sLnRleHRDb250ZW50ID0gYFZvbDogJHtNYXRoLnJvdW5kKHN1Yi52b2x1bWVMaXRlcnMpfSBMYDtcbiAgICB0aGlzLmh1ZEdhcy50ZXh0Q29udGVudCA9IGBuOiAke01hdGgucm91bmQoc3ViLmdhc0Ftb3VudCl9IGF0bVx1MDBCN0xgO1xuXG4gICAgLy8gTmVlZGxlIG1hcHBlZCBvdmVyIDAgTCAuLiAxOTAgTFxuICAgIGNvbnN0IG5lZWRsZVBjdCA9IE1hdGgubWF4KDIsIE1hdGgubWluKDk4LCAoc3ViLnZvbHVtZUxpdGVycyAvIDE5MCkgKiAxMDApKTtcbiAgICB0aGlzLmJsYWRkZXJOZWVkbGUuc3R5bGUubGVmdCA9IGAke25lZWRsZVBjdC50b0ZpeGVkKDEpfSVgO1xuXG4gICAgY29uc3QgdGhyZXNob2xkcyA9IGdldFNhZmVUaHJlc2hvbGRzKHVwZ3JhZGVzLmh1bGwpO1xuICAgIGxldCBzdGF0dXNUZXh0ID0gJ05FVVRSQUwgQlVPWUFOQ1knO1xuICAgIGxldCBzdGF0dXNDbGFzcyA9ICdncmVlbic7XG4gICAgbGV0IGFsZXJ0VGV4dCA9ICcnO1xuICAgIGxldCBhbGVydElzSW5mbyA9IGZhbHNlO1xuXG4gICAgaWYgKHN1Yi56b25lID09PSAnY3J1c2gnKSB7XG4gICAgICBzdGF0dXNUZXh0ID0gJ0NSVVNISU5HISBQVU1QIEFJUic7XG4gICAgICBzdGF0dXNDbGFzcyA9ICdkYW5nZXInO1xuICAgICAgYWxlcnRUZXh0ID0gYElNUExPU0lPTiBSSVNLICgke01hdGgucm91bmQoc3ViLnZvbHVtZUxpdGVycyl9IEwgPCAke3RocmVzaG9sZHMuY3J1c2h9IEwpIFx1MjAxNCBIT0xEIFBVTVAgQUlSIWA7XG4gICAgfSBlbHNlIGlmIChzdWIuem9uZSA9PT0gJ3J1cHR1cmUnKSB7XG4gICAgICBzdGF0dXNUZXh0ID0gJ1JVUFRVUklORyEgVkVOVCBBSVInO1xuICAgICAgc3RhdHVzQ2xhc3MgPSAnZGFuZ2VyJztcbiAgICAgIGFsZXJ0VGV4dCA9IGBPVkVSLUVYUEFOU0lPTiAoJHtNYXRoLnJvdW5kKHN1Yi52b2x1bWVMaXRlcnMpfSBMID4gJHt0aHJlc2hvbGRzLnJ1cHR1cmV9IEwpIFx1MjAxNCBIT0xEIFZFTlQgQUlSIWA7XG4gICAgfSBlbHNlIGlmIChzdWIuem9uZSA9PT0gJ2xvd193YXJuJykge1xuICAgICAgc3RhdHVzVGV4dCA9ICdMT1cgVk9MIFx1MDBCNyBQVU1QIEFJUic7XG4gICAgICBzdGF0dXNDbGFzcyA9ICd3YXJuJztcbiAgICAgIGFsZXJ0VGV4dCA9ICdQUkVTU1VSRSBDT01QUkVTU0lORyBCTEFEREVSIFx1MjAxNCBQVU1QIEFJUiBbRV0nO1xuICAgIH0gZWxzZSBpZiAoc3ViLnpvbmUgPT09ICdoaWdoX3dhcm4nKSB7XG4gICAgICBzdGF0dXNUZXh0ID0gJ0hJR0ggVk9MIFx1MDBCNyBWRU5UIEFJUic7XG4gICAgICBzdGF0dXNDbGFzcyA9ICd3YXJuJztcbiAgICAgIGFsZXJ0VGV4dCA9ICdHQVMgRVhQQU5ESU5HIEZBU1QgXHUyMDE0IFZFTlQgQUlSIFtRXSc7XG4gICAgfSBlbHNlIGlmIChzdWIuaW5UaGVybWFsUGx1bWUpIHtcbiAgICAgIHN0YXR1c1RleHQgPSAnVEhFUk1BTCBVUERSQUZUISc7XG4gICAgICBzdGF0dXNDbGFzcyA9ICd3YXJuJztcbiAgICAgIGFsZXJ0VGV4dCA9ICdIT1QgVEhFUk1BTCBQTFVNRSEgVkVOVCBBSVIgQVMgWU9VIFJJU0UhJztcbiAgICB9IGVsc2UgaWYgKHN1Yi52b2x1bWVMaXRlcnMgPCA5MCkge1xuICAgICAgc3RhdHVzVGV4dCA9ICdTSU5LSU5HIChORUcgQlVPWUFOQ1kpJztcbiAgICAgIHN0YXR1c0NsYXNzID0gJ2N5YW4nO1xuICAgIH0gZWxzZSBpZiAoc3ViLnZvbHVtZUxpdGVycyA+IDExMCkge1xuICAgICAgc3RhdHVzVGV4dCA9ICdSSVNJTkcgKFBPUyBCVU9ZQU5DWSknO1xuICAgICAgc3RhdHVzQ2xhc3MgPSAnY3lhbic7XG4gICAgfVxuXG4gICAgaWYgKCFhbGVydFRleHQgJiYgbzJQY3QgPCAyMikge1xuICAgICAgYWxlcnRUZXh0ID0gJ0xPVyBPWFlHRU4gXHUyMDE0IFJFVFVSTiBUTyBTVVJGQUNFIERPQ0shJztcbiAgICB9IGVsc2UgaWYgKCFhbGVydFRleHQgJiYgbmVhckRvY2sgJiYgY2FyZ29WYWx1ZSA+IDApIHtcbiAgICAgIGFsZXJ0VGV4dCA9ICdET0NLSU5HIEFUIFJFU0VBUkNIIFZFU1NFTCBcdTIwMTQgQkFOS0lORyBNSU5FUkFMUyEnO1xuICAgICAgYWxlcnRJc0luZm8gPSB0cnVlO1xuICAgIH1cblxuICAgIHRoaXMuYmxhZGRlclN0YXR1cy50ZXh0Q29udGVudCA9IHN0YXR1c1RleHQ7XG4gICAgdGhpcy5ibGFkZGVyU3RhdHVzLmNsYXNzTmFtZSA9IHN0YXR1c0NsYXNzO1xuXG4gICAgaWYgKGFsZXJ0VGV4dCkge1xuICAgICAgdGhpcy5hbGVydEJhbm5lci50ZXh0Q29udGVudCA9IGFsZXJ0VGV4dDtcbiAgICAgIHRoaXMuYWxlcnRCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmFsZXJ0QmFubmVyLmNsYXNzTGlzdC50b2dnbGUoJ2luZm8nLCBhbGVydElzSW5mbyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYWxlcnRCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgLy8gRGFuZ2VyIHJlZCBib3JkZXIgcHVsc2VcbiAgICBpZiAoc3ViLnpvbmUgPT09ICdjcnVzaCcgfHwgc3ViLnpvbmUgPT09ICdydXB0dXJlJykge1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjU1ICsgMC40ICogTWF0aC5zaW4odGltZVNlYyAqIDE0KTtcbiAgICAgIHRoaXMuZGFuZ2VyQm9yZGVyLnN0eWxlLm9wYWNpdHkgPSBwdWxzZS50b0ZpeGVkKDIpO1xuICAgIH0gZWxzZSBpZiAoc3ViLnpvbmUgPT09ICdsb3dfd2FybicgfHwgc3ViLnpvbmUgPT09ICdoaWdoX3dhcm4nKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuMjIgKyAwLjE2ICogTWF0aC5zaW4odGltZVNlYyAqIDkpO1xuICAgICAgdGhpcy5kYW5nZXJCb3JkZXIuc3R5bGUub3BhY2l0eSA9IHB1bHNlLnRvRml4ZWQoMik7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZGFuZ2VyQm9yZGVyLnN0eWxlLm9wYWNpdHkgPSAnMCc7XG4gICAgfVxuXG4gICAgLy8gVmlzdWFsIGhpZ2hsaWdodCBvbiBQdW1wL1ZlbnQgYnV0dG9ucyB3aGVuIHByZXNzZWQgYnkga2V5Ym9hcmQgdG9vXG4gICAgdGhpcy5idG5QdW1wLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHN1Yi5wdW1waW5nKTtcbiAgICB0aGlzLmJ0blZlbnQuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc3ViLnZlbnRpbmcpO1xuXG4gICAgdGhpcy5odWRDYXJnby50ZXh0Q29udGVudCA9IGAke2NhcmdvVmFsdWV9IFx1MjVDNmA7XG4gICAgdGhpcy5odWRDcmVkaXRzLnRleHRDb250ZW50ID0gYCR7Y3JlZGl0c30gY3JgO1xuICAgIHRoaXMuYnRuRGl2ZUJhZGdlLnRleHRDb250ZW50ID0gYERJVkUgIyR7cm91bmR9YDtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXJTaG9wKFxuICAgIGJhbmtlZFRoaXNEaXZlOiBudW1iZXIsXG4gICAgY3JlZGl0czogbnVtYmVyLFxuICAgIGhpZ2hTY29yZTogbnVtYmVyLFxuICAgIHVwZ3JhZGVzOiBVcGdyYWRlTGV2ZWxzXG4gICk6IHZvaWQge1xuICAgIHRoaXMuc2hvcEJhbmtlZC50ZXh0Q29udGVudCA9IGArJHtiYW5rZWRUaGlzRGl2ZX0gY3JgO1xuICAgIHRoaXMuc2hvcENyZWRpdHMudGV4dENvbnRlbnQgPSBgJHtjcmVkaXRzfSBjcmA7XG4gICAgdGhpcy5zaG9wQmVzdC50ZXh0Q29udGVudCA9IGAke2hpZ2hTY29yZX1gO1xuXG4gICAgdGhpcy51cGdyYWRlR3JpZC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHNwZWMgb2YgVVBHUkFERV9TUEVDUykge1xuICAgICAgY29uc3QgbHZsID0gdXBncmFkZXNbc3BlYy5pZF07XG4gICAgICBjb25zdCBtYXhlZCA9IGx2bCA+PSBzcGVjLm1heExldmVsO1xuICAgICAgY29uc3QgY29zdCA9IGdldFVwZ3JhZGVDb3N0KHNwZWMsIGx2bCk7XG4gICAgICBjb25zdCBjYW5BZmZvcmQgPSAhbWF4ZWQgJiYgY3JlZGl0cyA+PSBjb3N0O1xuXG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9ICd1cGdyYWRlLWNhcmQnO1xuICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInVwZ3JhZGUtdGl0bGVcIj5cbiAgICAgICAgICAgIDxzcGFuPiR7c3BlYy5uYW1lfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIHN0eWxlPVwiY29sb3I6dmFyKC0tYWNjZW50LWN5YW4pO2ZvbnQtc2l6ZToxMnB4O1wiPkxWICR7bHZsfS8ke3NwZWMubWF4TGV2ZWx9PC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ1cGdyYWRlLWRlc2NcIj4ke3NwZWMuZGVzY308L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuXG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ3VwZ3JhZGUtYnV5LWJ0bic7XG4gICAgICBidG4uZGlzYWJsZWQgPSAhY2FuQWZmb3JkO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gbWF4ZWQgPyAnTUFYRUQgT1VUJyA6IGBVUEdSQURFIFx1MDBCNyAke2Nvc3R9IGNyYDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uQnV5VXBncmFkZShzcGVjLmlkKSk7XG4gICAgICBjYXJkLmFwcGVuZENoaWxkKGJ0bik7XG5cbiAgICAgIHRoaXMudXBncmFkZUdyaWQuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlbmRlckdhbWVPdmVyKFxuICAgIHJlYXNvbjogJ294eWdlbicgfCAnY3J1c2gnIHwgJ3J1cHR1cmUnLFxuICAgIHNjb3JlOiBudW1iZXIsXG4gICAgaGlnaFNjb3JlOiBudW1iZXIsXG4gICAgbWF4RGVwdGg6IG51bWJlcixcbiAgICBtaW5lcmFsc0NvbGxlY3RlZDogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGlmIChyZWFzb24gPT09ICdveHlnZW4nKSB7XG4gICAgICB0aGlzLmdvVGl0bGUudGV4dENvbnRlbnQgPSAnT1hZR0VOIERFUExFVEVEJztcbiAgICAgIHRoaXMuZ29SZWFzb24udGV4dENvbnRlbnQgPVxuICAgICAgICAnWW91ciByZWJyZWF0aGVyIHJhbiBkcnkgYmVmb3JlIHJlYWNoaW5nIHRoZSBzdXJmYWNlIHZlc3NlbC4gVXBncmFkZSBPXHUyMDgyIHRhbmtzIG9yIGRvY2sgZWFybGllciEnO1xuICAgIH0gZWxzZSBpZiAocmVhc29uID09PSAnY3J1c2gnKSB7XG4gICAgICB0aGlzLmdvVGl0bGUudGV4dENvbnRlbnQgPSAnSFVMTCBJTVBMT0RFRCc7XG4gICAgICB0aGlzLmdvUmVhc29uLnRleHRDb250ZW50ID1cbiAgICAgICAgJ0h5ZHJvc3RhdGljIHByZXNzdXJlIGNydXNoZWQgdGhlIGFpciBibGFkZGVyIChQXHUyMTkxIFx1MjE5MiBWXHUyMTkzKS4gUHVtcCBtb3JlIGFpciBhcyB5b3UgZGVzY2VuZCEnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmdvVGl0bGUudGV4dENvbnRlbnQgPSAnQkxBRERFUiBSVVBUVVJFRCc7XG4gICAgICB0aGlzLmdvUmVhc29uLnRleHRDb250ZW50ID1cbiAgICAgICAgJ1JhcGlkIGFzY2VudCBjYXVzZWQgdHJhcHBlZCBnYXMgdG8gb3Zlci1leHBhbmQgKFBcdTIxOTMgXHUyMTkyIFZcdTIxOTEpLiBWZW50IGFpciBpbiBjb250cm9sbGVkIHN0YWdlcyEnO1xuICAgIH1cblxuICAgIHRoaXMuZ29TY29yZS50ZXh0Q29udGVudCA9IGAke3Njb3JlfWA7XG4gICAgdGhpcy5nb0hpZ2gudGV4dENvbnRlbnQgPSBgJHtoaWdoU2NvcmV9YDtcbiAgICB0aGlzLmdvRGVwdGgudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKG1heERlcHRoKX1tYDtcbiAgICB0aGlzLmdvTWluZXJhbHMudGV4dENvbnRlbnQgPSBgJHttaW5lcmFsc0NvbGxlY3RlZH1gO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFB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
