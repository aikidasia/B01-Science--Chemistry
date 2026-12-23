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

  // ../tmp/pf-build-phaser-shim-kEcUJu/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-kEcUJu/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser6 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/platform.ts
  var STORAGE_KEY = "aero_thermal_rally_progress_v1";
  var memoryStore = /* @__PURE__ */ new Map();
  var DEFAULT_PROGRESS = {
    bestScore: 0,
    bestTimeSec: null,
    victories: 0
  };
  var cachedProgress = { ...DEFAULT_PROGRESS };
  function getCachedProgress() {
    return { ...cachedProgress };
  }
  async function hydrateProgress() {
    try {
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage) {
        const loaded = await Promise.race([
          pfStorage.get(STORAGE_KEY, DEFAULT_PROGRESS),
          new Promise((resolve) => setTimeout(() => resolve(null), 1200))
        ]);
        if (loaded && typeof loaded.bestScore === "number") {
          cachedProgress = {
            bestScore: loaded.bestScore,
            bestTimeSec: typeof loaded.bestTimeSec === "number" ? loaded.bestTimeSec : null,
            victories: typeof loaded.victories === "number" ? loaded.victories : 0
          };
          return { ...cachedProgress };
        }
      } else {
        try {
          const raw = window.localStorage.getItem(STORAGE_KEY) ?? memoryStore.get(STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            cachedProgress = {
              bestScore: typeof parsed.bestScore === "number" ? parsed.bestScore : 0,
              bestTimeSec: typeof parsed.bestTimeSec === "number" ? parsed.bestTimeSec : null,
              victories: typeof parsed.victories === "number" ? parsed.victories : 0
            };
          }
        } catch {
          const raw = memoryStore.get(STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            cachedProgress = {
              bestScore: typeof parsed.bestScore === "number" ? parsed.bestScore : 0,
              bestTimeSec: typeof parsed.bestTimeSec === "number" ? parsed.bestTimeSec : null,
              victories: typeof parsed.victories === "number" ? parsed.victories : 0
            };
          }
        }
      }
    } catch {
    }
    return { ...cachedProgress };
  }
  async function saveRunProgress(score, elapsedSec, victory) {
    const next = {
      bestScore: Math.max(cachedProgress.bestScore, Math.round(score)),
      bestTimeSec: victory && (cachedProgress.bestTimeSec === null || elapsedSec < cachedProgress.bestTimeSec) ? Math.round(elapsedSec * 10) / 10 : cachedProgress.bestTimeSec,
      victories: cachedProgress.victories + (victory ? 1 : 0)
    };
    cachedProgress = next;
    try {
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage) {
        await pfStorage.set(STORAGE_KEY, next);
      } else {
        const serialized = JSON.stringify(next);
        memoryStore.set(STORAGE_KEY, serialized);
        try {
          window.localStorage.setItem(STORAGE_KEY, serialized);
        } catch {
        }
      }
    } catch {
    }
    return { ...next };
  }
  function isTouchPrimary() {
    if (typeof window === "undefined") return false;
    return window.matchMedia?.("(pointer: coarse)")?.matches || "ontouchstart" in window || navigator.maxTouchPoints > 0;
  }

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      const { width, height } = this.scale;
      const barW = Math.min(340, width * 0.6);
      const barX = width * 0.5 - barW * 0.5;
      const barY = height * 0.52;
      const bg = this.add.graphics();
      bg.fillStyle(2043197, 1).fillRect(0, 0, width, height);
      const title = this.add.text(width * 0.5, height * 0.42, "AERO THERMAL RALLY", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "30px",
        fontStyle: "bold",
        color: "#f8e3b5"
      }).setOrigin(0.5);
      const progressBox = this.add.graphics();
      progressBox.lineStyle(2, 14198866, 0.9).strokeRoundedRect(barX, barY, barW, 16, 8);
      const progressFill = this.add.graphics();
      this.load.on("progress", (val) => {
        progressFill.clear();
        progressFill.fillStyle(15907147, 1).fillRoundedRect(barX + 2, barY + 2, (barW - 4) * val, 12, 6);
      });
      this.load.once("complete", () => {
        title.destroy();
        progressBox.destroy();
        progressFill.destroy();
        bg.destroy();
      });
      this.load.image("sky_backdrop", "assets/backgrounds/sky_backdrop.png");
      this.load.image("far_mountains", "assets/backgrounds/far_mountains.png");
      this.load.image("mid_clouds", "assets/backgrounds/mid_clouds.png");
      this.load.image("balloon", "assets/sprites/balloon.png");
      this.load.image("mountain_peak", "assets/sprites/mountain_peak.png");
      this.load.image("ice_arch", "assets/sprites/ice_arch.png");
      this.load.image("fuel_canister", "assets/sprites/fuel_canister.png");
      this.load.image("valve_upgrade", "assets/sprites/valve_upgrade.png");
      this.load.image("checkpoint_banner", "assets/sprites/checkpoint_banner.png");
      this.load.audio("bgm_rally", "assets/audio/bgm_rally.mp3");
      this.load.audio("sfx_burner", "assets/audio/sfx_burner.wav");
      this.load.audio("sfx_vent", "assets/audio/sfx_vent.wav");
      this.load.audio("sfx_warning", "assets/audio/sfx_warning.wav");
      this.load.audio("sfx_wind", "assets/audio/sfx_wind.wav");
      this.load.audio("sfx_checkpoint", "assets/audio/sfx_checkpoint.wav");
      this.load.audio("sfx_fuel", "assets/audio/sfx_fuel.wav");
      this.load.audio("sfx_upgrade", "assets/audio/sfx_upgrade.wav");
      this.load.audio("sfx_crash", "assets/audio/sfx_crash.wav");
      this.load.audio("sfx_victory", "assets/audio/sfx_victory.wav");
    }
    create() {
      this.createParticleTextures();
      void hydrateProgress();
      const fontsReady = document.fonts?.ready ?? Promise.resolve();
      void Promise.race([fontsReady, new Promise((r) => setTimeout(r, 800))]).then(() => {
        this.scene.start("TitleScene");
      });
    }
    createParticleTextures() {
      if (!this.textures.exists("glow_dot")) {
        const tex = this.textures.createCanvas("glow_dot", 64, 64);
        if (tex) {
          const ctx = tex.getContext();
          const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
          grad.addColorStop(0, "rgba(255,255,230,1)");
          grad.addColorStop(0.4, "rgba(255,190,80,0.85)");
          grad.addColorStop(1, "rgba(255,120,20,0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 64, 64);
          tex.refresh();
        }
      }
      if (!this.textures.exists("snow_dot")) {
        const tex = this.textures.createCanvas("snow_dot", 16, 16);
        if (tex) {
          const ctx = tex.getContext();
          const grad = ctx.createRadialGradient(8, 8, 1, 8, 8, 7);
          grad.addColorStop(0, "rgba(240,252,255,1)");
          grad.addColorStop(0.6, "rgba(170,228,255,0.7)");
          grad.addColorStop(1, "rgba(140,210,255,0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 16, 16);
          tex.refresh();
        }
      }
      if (!this.textures.exists("steam_puff")) {
        const tex = this.textures.createCanvas("steam_puff", 32, 32);
        if (tex) {
          const ctx = tex.getContext();
          const grad = ctx.createRadialGradient(16, 16, 2, 16, 16, 15);
          grad.addColorStop(0, "rgba(255,255,255,0.9)");
          grad.addColorStop(0.65, "rgba(210,235,248,0.45)");
          grad.addColorStop(1, "rgba(210,235,248,0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 32, 32);
          tex.refresh();
        }
      }
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());
  var TitleScene = class extends import_phaser2.default.Scene {
    skyTile;
    cloudTile;
    mountainTile;
    heroBalloon;
    lanternGlow;
    burnerGlow;
    uiContainer;
    panelGfx;
    titleText;
    subtitleText;
    lawsText;
    controlsText;
    bestText;
    startBtn;
    startBtnGfx;
    elapsed = 0;
    starting = false;
    onResizeBound;
    constructor() {
      super({ key: "TitleScene" });
    }
    create() {
      this.starting = false;
      this.elapsed = 0;
      this.skyTile = this.add.tileSprite(0, 0, 1280, 720, "sky_backdrop").setOrigin(0, 0);
      this.cloudTile = this.add.tileSprite(0, 0, 1280, 720, "mid_clouds").setOrigin(0, 0).setAlpha(0.92);
      this.mountainTile = this.add.tileSprite(0, 0, 1280, 720, "far_mountains").setOrigin(0, 0);
      this.lanternGlow = this.add.image(0, 0, "glow_dot").setBlendMode(import_phaser2.default.BlendModes.ADD).setAlpha(0.75).setScale(1.1);
      this.burnerGlow = this.add.image(0, 0, "glow_dot").setBlendMode(import_phaser2.default.BlendModes.ADD).setAlpha(0.35).setScale(1.2);
      this.heroBalloon = this.add.image(0, 0, "balloon").setOrigin(0.5, 0.5);
      this.uiContainer = this.add.container(0, 0).setDepth(20);
      this.panelGfx = this.add.graphics();
      this.uiContainer.add(this.panelGfx);
      this.titleText = this.add.text(0, -96, "AERO THERMAL RALLY", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "42px",
        fontStyle: "bold",
        color: "#fff4d4",
        stroke: "#321c0c",
        strokeThickness: 6
      }).setOrigin(0.5);
      this.subtitleText = this.add.text(0, -48, "Alpine Hot-Air Balloon Navigation & Gas Laws Sim", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "18px",
        color: "#f2d9a2",
        stroke: "#24140a",
        strokeThickness: 3
      }).setOrigin(0.5);
      this.lawsText = this.add.text(
        0,
        -6,
        "Charles's Law (V\u2081/T\u2081 = V\u2082/T\u2082): Heat expands balloon volume for lift.\nGay-Lussac's Law (P\u2081/T\u2081 = P\u2082/T\u2082): Overheating spikes rigid tank pressure!",
        {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "15px",
          align: "center",
          color: "#f9ebd0",
          lineSpacing: 5
        }
      ).setOrigin(0.5);
      const touch = isTouchPrimary();
      const controlCopy = touch ? "Hold BURN to climb  \xB7  VENT to cool tank  \xB7  \u25C0 \u25B6 to trim wind" : "SPACE / W / UP: Pulse Burner  \xB7  S / DOWN: Vent Pressure  \xB7  A / D: Wind Trim";
      this.controlsText = this.add.text(0, 44, controlCopy, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        align: "center",
        color: "#ffe29c"
      }).setOrigin(0.5);
      this.startBtn = this.add.container(0, 98);
      this.startBtnGfx = this.add.graphics();
      this.drawStartButton(false);
      const startLabel = this.add.text(0, 0, "LAUNCH RALLY", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "22px",
        fontStyle: "bold",
        color: "#fff8e3",
        stroke: "#3a1707",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.startBtn.add([this.startBtnGfx, startLabel]);
      const btnHit = new import_phaser2.default.Geom.Rectangle(-130, -28, 260, 56);
      this.startBtn.setInteractive(btnHit, import_phaser2.default.Geom.Rectangle.Contains);
      this.startBtn.on("pointerover", () => this.drawStartButton(true));
      this.startBtn.on("pointerout", () => this.drawStartButton(false));
      this.startBtn.on("pointerdown", () => this.launchGame());
      const progress = getCachedProgress();
      const bestLine = progress.bestScore > 0 ? `Best Score: ${progress.bestScore}${progress.bestTimeSec ? `  \xB7  Best Time: ${progress.bestTimeSec.toFixed(1)}s` : ""}` : "4,800m Alpine Course \xB7 Collect Valves & Fuel \xB7 Avoid Redline";
      this.bestText = this.add.text(0, 146, bestLine, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#e5d5b5"
      }).setOrigin(0.5);
      this.uiContainer.add([
        this.titleText,
        this.subtitleText,
        this.lawsText,
        this.controlsText,
        this.startBtn,
        this.bestText
      ]);
      this.input.keyboard?.on("keydown-SPACE", () => this.launchGame());
      this.input.keyboard?.on("keydown-ENTER", () => this.launchGame());
      this.onResizeBound = (size) => this.applyLayout(size.width, size.height);
      this.scale.on("resize", this.onResizeBound);
      this.events.once(import_phaser2.default.Scenes.Events.SHUTDOWN, () => {
        this.scale.off("resize", this.onResizeBound);
      });
      this.applyLayout(this.scale.width, this.scale.height);
      updateWindowGameState({
        screen: "title",
        score: 0,
        lives: 1,
        distanceM: 0,
        fuel: 100,
        tempEnvK: 350,
        volumeM3: 117,
        pressureKPa: 155,
        valveTier: 1,
        paused: false,
        player: { x: 180, y: 340, vx: 0, vy: 0 }
      });
    }
    drawStartButton(hover) {
      const g = this.startBtnGfx;
      g.clear();
      g.fillStyle(hover ? 13126426 : 10368530, 1);
      g.fillRoundedRect(-130, -28, 260, 56, 14);
      g.lineStyle(3, hover ? 16771230 : 14988120, 1);
      g.strokeRoundedRect(-130, -28, 260, 56, 14);
    }
    applyLayout(width, height) {
      const skyScale = Math.max(height / 1024, width / 2048);
      this.skyTile.setSize(width, height).setTileScale(skyScale, skyScale);
      const cloudScale = Math.max(height / 1024, 0.45);
      this.cloudTile.setSize(width, height).setTileScale(cloudScale, cloudScale);
      const mtnScale = Math.max(height / 940, 0.48);
      this.mountainTile.setPosition(0, 34).setSize(width, height).setTileScale(mtnScale, mtnScale);
      const compact = height < 480 || width < 760;
      const uiScale = compact ? Math.min(0.76, (height - 28) / 340) : Math.min(1, (width - 40) / 720);
      const balloonScale = Math.min(0.62, height * 0.48 / 512);
      this.heroBalloon.setScale(balloonScale);
      const balloonX = compact ? width * 0.14 : width * 0.18;
      const balloonY = height * 0.48;
      this.heroBalloon.setPosition(balloonX, balloonY);
      const plaqueX = compact ? width * 0.56 : width * 0.56;
      const plaqueY = height * 0.5;
      this.uiContainer.setPosition(plaqueX, plaqueY).setScale(Math.max(0.58, uiScale));
      const g = this.panelGfx;
      g.clear();
      g.fillStyle(2299148, 0.84);
      g.fillRoundedRect(-310, -140, 620, 314, 20);
      g.lineStyle(3, 14395730, 0.96);
      g.strokeRoundedRect(-310, -140, 620, 314, 20);
      g.lineStyle(1.5, 8016163, 0.9);
      g.strokeRoundedRect(-300, -130, 600, 294, 15);
    }
    launchGame() {
      if (this.starting) return;
      this.starting = true;
      this.scene.start("GameScene");
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.elapsed += dt;
      this.skyTile.tilePositionX += 6 * dt;
      this.cloudTile.tilePositionX += 24 * dt;
      this.mountainTile.tilePositionX += 14 * dt;
      const baseY = this.scale.height * 0.48;
      const bobY = baseY + Math.sin(this.elapsed * 1.6) * 14;
      this.heroBalloon.y = bobY;
      this.heroBalloon.rotation = Math.sin(this.elapsed * 1.1) * 0.03;
      const s = this.heroBalloon.scaleY;
      this.lanternGlow.setPosition(this.heroBalloon.x + 56 * s, bobY + 195 * s);
      this.lanternGlow.setAlpha(0.55 + Math.sin(this.elapsed * 7.5) * 0.18);
      const pulse = Math.max(0, Math.sin(this.elapsed * 2.1 - 0.5));
      this.burnerGlow.setPosition(this.heroBalloon.x, bobY + 115 * s);
      this.burnerGlow.setAlpha(pulse * 0.65);
      this.burnerGlow.setScale(0.9 + pulse * 0.55);
    }
  };

  // src/scenes/GameScene.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());

  // src/physics.ts
  var T0_KELVIN = 300;
  var V0_VOLUME = 100;
  var P0_PRESSURE = 150;
  var V_NEUTRAL = 115;
  var T_ENV_MIN = 220;
  var T_ENV_MAX = 465;
  var T_TANK_MIN = 230;
  var P_WARN_KPA = 225;
  var P_REDLINE_KPA = 260;
  var WORLD_HEIGHT = 720;
  var BASE_FORWARD_SPEED = 148;
  function computeEnvelopeVolume(tempEnvK) {
    return V0_VOLUME * (tempEnvK / T0_KELVIN);
  }
  function computeTankPressure(tempTankK) {
    return P0_PRESSURE * (tempTankK / T0_KELVIN);
  }
  function getValveEfficiency(tier) {
    return 1 + Math.max(0, tier - 1) * 0.25;
  }
  function createInitialPhysicsState() {
    const tempEnvK = 350;
    const tempTankK = 310;
    return {
      x: 180,
      y: 340,
      vx: BASE_FORWARD_SPEED,
      vy: 0,
      tempEnvK,
      volumeM3: computeEnvelopeVolume(tempEnvK),
      tempTankK,
      pressureKPa: computeTankPressure(tempTankK),
      ambientTempK: 295,
      inColdFront: false,
      downdraftForce: 0,
      windX: 0,
      fuel: 100,
      valveTier: 1,
      burnerOn: false,
      venting: false,
      trimInput: 0
    };
  }
  function stepGasPhysics(state, inputs, zones, dt) {
    const altitudeRatio = Math.max(0, Math.min(1, (WORLD_HEIGHT - state.y) / WORLD_HEIGHT));
    let ambientTempK = 296 - altitudeRatio * 18;
    let inColdFront = false;
    let downdraftForce = 0;
    let windX = 0;
    for (let i = 0; i < zones.length; i++) {
      const z = zones[i];
      if (state.x >= z.xStart && state.x <= z.xEnd) {
        if (z.kind === "cold_front") {
          inColdFront = true;
          ambientTempK = Math.min(ambientTempK, z.ambientTempK ?? 232);
          downdraftForce = Math.max(downdraftForce, z.downdraft ?? 155);
        } else if (z.kind === "gale") {
          windX += z.windX ?? 0;
        }
      }
    }
    state.ambientTempK = ambientTempK;
    state.inColdFront = inColdFront;
    state.downdraftForce = downdraftForce;
    state.windX = windX;
    state.trimInput = inputs.trim;
    const canBurn = inputs.burner && state.fuel > 0 && !inputs.vent;
    state.burnerOn = canBurn;
    state.venting = inputs.vent;
    const efficiency = getValveEfficiency(state.valveTier);
    if (canBurn) {
      state.tempEnvK += 56 * dt;
      const fuelDrain = 4.8 / efficiency * dt;
      state.fuel = Math.max(0, state.fuel - fuelDrain);
      const tankHeatRate = 48 / (1 + (state.valveTier - 1) * 0.1);
      state.tempTankK += tankHeatRate * dt;
    } else {
      const tankCoolCoeff = inColdFront ? 0.62 : 0.38;
      state.tempTankK -= (state.tempTankK - ambientTempK) * tankCoolCoeff * dt;
    }
    if (inputs.vent) {
      state.tempTankK -= 135 * dt;
      state.tempEnvK -= 26 * dt;
      state.fuel = Math.max(0, state.fuel - 1.2 * dt);
    }
    const envCoolCoeff = inColdFront ? 0.36 : 0.145;
    state.tempEnvK -= (state.tempEnvK - ambientTempK) * envCoolCoeff * dt;
    state.tempEnvK = Math.max(T_ENV_MIN, Math.min(T_ENV_MAX, state.tempEnvK));
    state.tempTankK = Math.max(T_TANK_MIN, state.tempTankK);
    state.volumeM3 = computeEnvelopeVolume(state.tempEnvK);
    state.pressureKPa = computeTankPressure(state.tempTankK);
    const liftAccel = (state.volumeM3 - V_NEUTRAL) * 14.2;
    state.vy += (-liftAccel + downdraftForce) * dt;
    state.vy *= Math.exp(-2.15 * dt);
    state.vy = Math.max(-245, Math.min(265, state.vy));
    const targetVx = Math.max(62, Math.min(290, BASE_FORWARD_SPEED + inputs.trim * 88 + windX));
    state.vx += (targetVx - state.vx) * Math.min(1, dt * 4.5);
    state.x += state.vx * dt;
    state.y += state.vy * dt;
    if (state.y < 64) {
      state.y = 64;
      if (state.vy < 0) state.vy *= 0.25;
    }
    const ruptured = state.pressureKPa >= P_REDLINE_KPA;
    let outOfFuelAndGrounded = false;
    if (state.y >= WORLD_HEIGHT - 56) {
      if (state.fuel <= 0.1) {
        outOfFuelAndGrounded = true;
      } else {
        state.y = WORLD_HEIGHT - 56;
        if (state.vy > 0) state.vy = -35;
      }
    }
    return { ruptured, outOfFuelAndGrounded };
  }

  // src/course.ts
  var PIXELS_PER_METER = 2.5;
  var TOTAL_DISTANCE_M = 4800;
  function buildRallyCourse() {
    const finishX = 180 + TOTAL_DISTANCE_M * PIXELS_PER_METER;
    const obstacles = [
      // === LEG 1: Sunlit Emerald Valley (0m - 1500m -> x: 180 .. 3930) ===
      { id: "pk_1", kind: "peak", x: 960, width: 220, height: 220 },
      { id: "pk_2", kind: "peak", x: 1620, width: 250, height: 270 },
      { id: "ar_1", kind: "arch", x: 2240, width: 240, height: 185 },
      { id: "pk_3", kind: "peak", x: 2760, width: 260, height: 285 },
      { id: "pk_4", kind: "peak", x: 3420, width: 240, height: 240 },
      { id: "ar_2", kind: "arch", x: 3680, width: 250, height: 190 },
      // === LEG 2: Frostbite Canyon & Storm Fronts (1500m - 3300m -> x: 3930 .. 8430) ===
      { id: "pk_5", kind: "peak", x: 4320, width: 260, height: 295 },
      { id: "ar_3", kind: "arch", x: 4860, width: 260, height: 215 },
      { id: "pk_6", kind: "peak", x: 5200, width: 250, height: 245 },
      // Canyon pass with ar_3/ar_4
      { id: "ar_4", kind: "arch", x: 5580, width: 250, height: 210 },
      { id: "pk_7", kind: "peak", x: 6120, width: 270, height: 310 },
      { id: "ar_5", kind: "arch", x: 6680, width: 260, height: 225 },
      { id: "pk_8", kind: "peak", x: 7080, width: 260, height: 265 },
      { id: "ar_6", kind: "arch", x: 7600, width: 260, height: 215 },
      { id: "pk_9", kind: "peak", x: 8040, width: 270, height: 300 },
      // === LEG 3: Glacial Summit Sprint (3300m - 4800m -> x: 8430 .. 12180) ===
      { id: "ar_7", kind: "arch", x: 8740, width: 260, height: 220 },
      { id: "pk_10", kind: "peak", x: 9120, width: 270, height: 280 },
      { id: "ar_8", kind: "arch", x: 9580, width: 260, height: 225 },
      { id: "pk_11", kind: "peak", x: 10020, width: 280, height: 315 },
      { id: "ar_9", kind: "arch", x: 10540, width: 260, height: 225 },
      { id: "pk_12", kind: "peak", x: 10960, width: 270, height: 275 },
      { id: "ar_10", kind: "arch", x: 11380, width: 250, height: 210 },
      { id: "pk_13", kind: "peak", x: 11720, width: 240, height: 230 }
    ];
    const zones = [
      {
        id: "cf_1",
        kind: "cold_front",
        xStart: 2500,
        xEnd: 3250,
        label: "COLD FRONT",
        ambientTempK: 238,
        downdraft: 135
      },
      {
        id: "gale_1",
        kind: "gale",
        xStart: 3500,
        xEnd: 4150,
        label: "ALPINE TAILWIND",
        windX: 72
      },
      {
        id: "cf_2",
        kind: "cold_front",
        xStart: 4650,
        xEnd: 5650,
        label: "ICY DOWNDRAFT",
        ambientTempK: 228,
        downdraft: 165
      },
      {
        id: "gale_2",
        kind: "gale",
        xStart: 5900,
        xEnd: 6750,
        label: "CANYON HEADWIND",
        windX: -62
      },
      {
        id: "cf_3",
        kind: "cold_front",
        xStart: 7e3,
        xEnd: 7850,
        label: "FROST STORM",
        ambientTempK: 226,
        downdraft: 175
      },
      {
        id: "gale_3",
        kind: "gale",
        xStart: 8500,
        xEnd: 9450,
        label: "SUMMIT GALE",
        windX: 82
      },
      {
        id: "cf_4",
        kind: "cold_front",
        xStart: 9700,
        xEnd: 10680,
        label: "GLACIAL SQUALL",
        ambientTempK: 224,
        downdraft: 185
      },
      {
        id: "gale_4",
        kind: "gale",
        xStart: 10900,
        xEnd: 11700,
        label: "RIDGE CROSSWIND",
        windX: -58
      }
    ];
    const pickups = [
      { id: "fuel_1", kind: "fuel", x: 1470, y: 285 },
      { id: "valve_2", kind: "valve", x: 2020, y: 360, tier: 2 },
      { id: "fuel_2", kind: "fuel", x: 3120, y: 270 },
      { id: "fuel_3", kind: "fuel", x: 4580, y: 280 },
      { id: "valve_3", kind: "valve", x: 5860, y: 310, tier: 3 },
      { id: "fuel_4", kind: "fuel", x: 6420, y: 240 },
      { id: "fuel_5", kind: "fuel", x: 7820, y: 330 },
      { id: "valve_4", kind: "valve", x: 8920, y: 350, tier: 4 },
      { id: "fuel_6", kind: "fuel", x: 9800, y: 250 },
      { id: "fuel_7", kind: "fuel", x: 11180, y: 300 }
    ];
    const checkpoints = [
      { id: "cp_1", index: 1, x: 1260, y: 330, legName: "Emerald Valley" },
      { id: "cp_2", index: 2, x: 2460, y: 360, legName: "Emerald Valley" },
      { id: "cp_3", index: 3, x: 3920, y: 320, legName: "Frostbite Canyon" },
      { id: "cp_4", index: 4, x: 5400, y: 330, legName: "Frostbite Canyon" },
      { id: "cp_5", index: 5, x: 6900, y: 340, legName: "Frostbite Canyon" },
      { id: "cp_6", index: 6, x: 8420, y: 310, legName: "Glacial Summit" },
      { id: "cp_7", index: 7, x: 9800, y: 340, legName: "Glacial Summit" },
      { id: "cp_8", index: 8, x: 11160, y: 330, legName: "Glacial Summit" }
    ];
    return {
      totalDistanceM: TOTAL_DISTANCE_M,
      pixelsPerMeter: PIXELS_PER_METER,
      finishX,
      worldHeight: WORLD_HEIGHT,
      obstacles,
      zones,
      pickups,
      checkpoints
    };
  }
  function getLegNameForDistance(distanceM) {
    if (distanceM < 1500) return "LEG 1 \xB7 EMERALD VALLEY";
    if (distanceM < 3300) return "LEG 2 \xB7 FROSTBITE CANYON";
    return "LEG 3 \xB7 GLACIAL SUMMIT";
  }

  // src/hud.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());
  var BrassHud = class {
    scene;
    root;
    callbacks;
    // Top progress banner
    topGfx;
    legText;
    distText;
    scoreText;
    windBadgeText;
    pauseBtn;
    muteBtn;
    muteLabel;
    // Bottom brass instrument cluster
    panelContainer;
    panelGfx;
    tempReadout;
    volReadout;
    charlesFormula;
    fuelReadout;
    valveBadge;
    pressReadout;
    pressStatus;
    gayLussacFormula;
    // Touch / Mouse diegetic brass controls
    burnBtn;
    burnGfx;
    burnLabel;
    ventBtn;
    ventGfx;
    trimLeftBtn;
    trimRightBtn;
    // Active pointer input state
    pointerBurner = false;
    pointerVent = false;
    pointerTrimLeft = false;
    pointerTrimRight = false;
    // Banner alert toast
    alertText;
    alertTimer = 0;
    // Cached layout metrics
    viewW = 1280;
    viewH = 720;
    panelScale = 1;
    flashPhase = 0;
    constructor(scene, callbacks) {
      this.scene = scene;
      this.callbacks = callbacks;
      this.root = scene.add.container(0, 0).setDepth(50);
      this.topGfx = scene.add.graphics();
      this.root.add(this.topGfx);
      this.legText = scene.add.text(0, 0, "LEG 1 \xB7 EMERALD VALLEY", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#f8e7c2",
        stroke: "#2b1b0e",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5);
      this.distText = scene.add.text(0, 0, "0m / 4800m", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#ffe8a8"
      }).setOrigin(0.5, 0.5);
      this.scoreText = scene.add.text(0, 0, "SCORE 0", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#fff6de"
      }).setOrigin(1, 0.5);
      this.windBadgeText = scene.add.text(0, 0, "CALM AIR", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#d8f3ff"
      }).setOrigin(0, 0.5);
      this.root.add([this.legText, this.distText, this.scoreText, this.windBadgeText]);
      this.muteLabel = scene.add.text(0, 0, "SFX", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#f9e7be"
      }).setOrigin(0.5);
      this.muteBtn = this.createMiniBrassButton(this.muteLabel, () => this.callbacks.onToggleMute());
      const pauseTxt = scene.add.text(0, 0, "II", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#f9e7be"
      }).setOrigin(0.5);
      this.pauseBtn = this.createMiniBrassButton(pauseTxt, () => this.callbacks.onTogglePause());
      this.root.add([this.muteBtn, this.pauseBtn]);
      this.alertText = scene.add.text(0, 0, "", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "20px",
        fontStyle: "bold",
        color: "#fff3cf",
        stroke: "#251509",
        strokeThickness: 4
      }).setOrigin(0.5).setAlpha(0);
      this.root.add(this.alertText);
      this.panelContainer = scene.add.container(0, 0);
      this.panelGfx = scene.add.graphics();
      this.panelContainer.add(this.panelGfx);
      this.charlesFormula = scene.add.text(-168, -50, "CHARLES  V\u2081/T\u2081 = V\u2082/T\u2082", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#e8c98a"
      }).setOrigin(0.5);
      this.tempReadout = scene.add.text(-168, -2, "350 K", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#fff4d4",
        stroke: "#24140a",
        strokeThickness: 2
      }).setOrigin(0.5);
      this.volReadout = scene.add.text(-168, 17, "117 m\xB3", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#ffd580"
      }).setOrigin(0.5);
      this.fuelReadout = scene.add.text(0, -14, "PROPANE 100%", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#ffebb8"
      }).setOrigin(0.5);
      this.valveBadge = scene.add.text(0, 26, "VALVE Mk.I \xB7 1.0x", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#f5d27a"
      }).setOrigin(0.5);
      this.gayLussacFormula = scene.add.text(168, -50, "GAY-LUSSAC  P\u2081/T\u2081 = P\u2082/T\u2082", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#e8c98a"
      }).setOrigin(0.5);
      this.pressReadout = scene.add.text(168, -2, "155 kPa", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#fff4d4",
        stroke: "#24140a",
        strokeThickness: 2
      }).setOrigin(0.5);
      this.pressStatus = scene.add.text(168, 17, "SAFE", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#9bf0a8"
      }).setOrigin(0.5);
      this.panelContainer.add([
        this.charlesFormula,
        this.tempReadout,
        this.volReadout,
        this.fuelReadout,
        this.valveBadge,
        this.gayLussacFormula,
        this.pressReadout,
        this.pressStatus
      ]);
      this.root.add(this.panelContainer);
      this.burnGfx = scene.add.graphics();
      this.burnLabel = scene.add.text(0, 0, isTouchPrimary() ? "BURN" : "BURN\n[SPACE]", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        fontStyle: "bold",
        align: "center",
        color: "#fff6da",
        stroke: "#3a1608",
        strokeThickness: 3
      }).setOrigin(0.5);
      this.burnBtn = this.createHoldButton(84, 72, this.burnGfx, this.burnLabel, (down) => {
        this.pointerBurner = down;
      });
      this.ventGfx = scene.add.graphics();
      const ventLabel = scene.add.text(0, 0, isTouchPrimary() ? "VENT" : "VENT [S]", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#d9f4ff",
        stroke: "#102938",
        strokeThickness: 3
      }).setOrigin(0.5);
      this.ventBtn = this.createHoldButton(76, 44, this.ventGfx, ventLabel, (down) => {
        this.pointerVent = down;
      });
      const leftGfx = scene.add.graphics();
      this.drawTrimButton(leftGfx, false);
      const leftTxt = scene.add.text(0, 0, "\u25C0", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "20px",
        fontStyle: "bold",
        color: "#fbe6b6"
      }).setOrigin(0.5);
      this.trimLeftBtn = this.createHoldButton(52, 52, leftGfx, leftTxt, (down) => {
        this.pointerTrimLeft = down;
        this.drawTrimButton(leftGfx, down);
      });
      const rightGfx = scene.add.graphics();
      this.drawTrimButton(rightGfx, false);
      const rightTxt = scene.add.text(0, 0, "\u25B6", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "20px",
        fontStyle: "bold",
        color: "#fbe6b6"
      }).setOrigin(0.5);
      this.trimRightBtn = this.createHoldButton(52, 52, rightGfx, rightTxt, (down) => {
        this.pointerTrimRight = down;
        this.drawTrimButton(rightGfx, down);
      });
      this.root.add([this.burnBtn, this.ventBtn, this.trimLeftBtn, this.trimRightBtn]);
      this.root.setScrollFactor(0, 0, true);
    }
    createMiniBrassButton(label, onClick) {
      const c = this.scene.add.container(0, 0);
      const bg = this.scene.add.graphics();
      bg.fillStyle(3810324, 0.9);
      bg.fillRoundedRect(-24, -20, 48, 40, 10);
      bg.lineStyle(2, 14198866, 0.95);
      bg.strokeRoundedRect(-24, -20, 48, 40, 10);
      c.add([bg, label]);
      const hit = new import_phaser3.default.Geom.Rectangle(-24, -20, 48, 40);
      c.setInteractive(hit, import_phaser3.default.Geom.Rectangle.Contains);
      c.on("pointerdown", () => onClick());
      c.setScrollFactor(0, 0, true);
      return c;
    }
    createHoldButton(w, h, gfx, label, onState) {
      const c = this.scene.add.container(0, 0);
      c.add([gfx, label]);
      const hit = new import_phaser3.default.Geom.Rectangle(-w / 2, -h / 2, w, h);
      c.setInteractive(hit, import_phaser3.default.Geom.Rectangle.Contains);
      c.on("pointerdown", () => onState(true));
      c.on("pointerup", () => onState(false));
      c.on("pointerout", () => onState(false));
      c.setScrollFactor(0, 0, true);
      return c;
    }
    drawTrimButton(gfx, active) {
      gfx.clear();
      gfx.fillStyle(active ? 9066532 : 3678996, 0.88);
      gfx.fillRoundedRect(-26, -26, 52, 52, 12);
      gfx.lineStyle(2.5, active ? 16768907 : 13606988, 0.95);
      gfx.strokeRoundedRect(-26, -26, 52, 52, 12);
    }
    showAlert(message, color = "#fff3cf", duration = 2) {
      this.alertText.setText(message);
      this.alertText.setColor(color);
      this.alertText.setAlpha(1);
      this.alertTimer = duration;
    }
    setMutedVisual(muted) {
      this.muteLabel.setText(muted ? "MUTE" : "SFX");
      this.muteLabel.setColor(muted ? "#f29b9b" : "#f9e7be");
    }
    layout(width, height) {
      this.viewW = width;
      this.viewH = height;
      const compact = height < 480 || width < 760;
      this.panelScale = compact ? Math.min(0.84, (width - 250) / 510) : Math.min(1, (width - 260) / 520);
      this.panelScale = Math.max(0.62, this.panelScale);
      const topY = compact ? 24 : 30;
      const barW = Math.min(width - 210, compact ? 420 : 540);
      const barX = width * 0.5;
      this.legText.setPosition(barX, topY - 8);
      this.legText.setFontSize(compact ? "13px" : "15px");
      this.distText.setPosition(barX, topY + 12);
      this.distText.setFontSize(compact ? "12px" : "14px");
      this.windBadgeText.setPosition(barX - barW * 0.46, topY + 2);
      this.windBadgeText.setFontSize(compact ? "11px" : "13px");
      this.scoreText.setPosition(barX + barW * 0.46, topY + 2);
      this.scoreText.setFontSize(compact ? "12px" : "14px");
      this.pauseBtn.setPosition(width - 36, topY + 2);
      this.muteBtn.setPosition(width - 92, topY + 2);
      this.alertText.setPosition(width * 0.5, topY + (compact ? 48 : 64));
      const panelY = height - (compact ? 52 : 66);
      this.panelContainer.setPosition(width * 0.5, panelY);
      this.panelContainer.setScale(this.panelScale);
      const ctrlScale = compact ? 0.88 : 1;
      this.trimLeftBtn.setScale(ctrlScale).setPosition(44, height - (compact ? 42 : 52));
      this.trimRightBtn.setScale(ctrlScale).setPosition(104, height - (compact ? 42 : 52));
      this.burnBtn.setScale(ctrlScale).setPosition(width - 60, height - (compact ? 48 : 58));
      this.ventBtn.setScale(ctrlScale).setPosition(width - 60, height - (compact ? 106 : 126));
    }
    update(state, distanceM, totalDistanceM, score, dt) {
      this.flashPhase += dt * 10;
      const compact = this.viewH < 480 || this.viewW < 760;
      const topY = compact ? 24 : 30;
      const barW = Math.min(this.viewW - 210, compact ? 420 : 540);
      const barX = this.viewW * 0.5;
      const progress = Math.max(0, Math.min(1, distanceM / totalDistanceM));
      this.topGfx.clear();
      this.topGfx.fillStyle(2627854, 0.84);
      this.topGfx.fillRoundedRect(barX - barW / 2, topY - 22, barW, 46, 12);
      this.topGfx.lineStyle(2, 14198866, 0.92);
      this.topGfx.strokeRoundedRect(barX - barW / 2, topY - 22, barW, 46, 12);
      const trackW = barW * 0.42;
      const trackX = barX - trackW / 2;
      const trackY = topY + 21;
      this.topGfx.fillStyle(1576970, 0.95);
      this.topGfx.fillRoundedRect(trackX, trackY - 3, trackW, 6, 3);
      this.topGfx.fillStyle(16103751, 1);
      this.topGfx.fillRoundedRect(trackX, trackY - 3, Math.max(4, trackW * progress), 6, 3);
      this.legText.setText(getLegNameForDistance(distanceM));
      this.distText.setText(`${Math.round(distanceM)}m / ${totalDistanceM}m`);
      this.scoreText.setText(`SCORE ${Math.round(score)}`);
      if (state.inColdFront) {
        this.windBadgeText.setText(`\u2744 ${Math.round(state.ambientTempK)}K FRONT`);
        this.windBadgeText.setColor("#8de2ff");
      } else if (state.windX > 15) {
        this.windBadgeText.setText(`GALE \u25B6\u25B6 +${Math.round(state.windX)}`);
        this.windBadgeText.setColor("#a7f5c2");
      } else if (state.windX < -15) {
        this.windBadgeText.setText(`\u25C0\u25C0 GALE ${Math.round(state.windX)}`);
        this.windBadgeText.setColor("#ffb885");
      } else {
        this.windBadgeText.setText(`AIR ${Math.round(state.ambientTempK)}K`);
        this.windBadgeText.setColor("#e4ecf5");
      }
      if (this.alertTimer > 0) {
        this.alertTimer -= dt;
        if (this.alertTimer < 0.45) {
          this.alertText.setAlpha(Math.max(0, this.alertTimer / 0.45));
        }
      }
      const g = this.panelGfx;
      g.clear();
      g.fillStyle(2627597, 0.88);
      g.fillRoundedRect(-264, -62, 528, 118, 16);
      g.lineStyle(3, 14263886, 0.95);
      g.strokeRoundedRect(-264, -62, 528, 118, 16);
      g.lineStyle(1, 7030560, 0.9);
      g.strokeRoundedRect(-258, -56, 516, 106, 12);
      const tempNorm = import_phaser3.default.Math.Clamp((state.tempEnvK - T_ENV_MIN) / (T_ENV_MAX - T_ENV_MIN), 0, 1);
      const liftPositive = state.volumeM3 >= V_NEUTRAL;
      const tempColor = state.tempEnvK < 310 ? 5687551 : state.tempEnvK < 365 ? 16105551 : 16743224;
      this.drawBrassDial(g, -168, 6, 43, tempNorm, tempColor, false, 0.52);
      this.tempReadout.setText(`${Math.round(state.tempEnvK)} K`);
      this.tempReadout.setColor(state.tempEnvK < 310 ? "#9de6ff" : "#fff4d4");
      this.volReadout.setText(`${state.volumeM3.toFixed(0)} m\xB3 ${liftPositive ? "\u25B2" : "\u25BC"}`);
      this.volReadout.setColor(liftPositive ? "#ffd97d" : "#8fd6ff");
      const fuelNorm = import_phaser3.default.Math.Clamp(state.fuel / 100, 0, 1);
      const fuelColor = fuelNorm < 0.22 ? 16731714 : fuelNorm < 0.45 ? 16098865 : 16041810;
      g.fillStyle(1445384, 0.95);
      g.fillRoundedRect(-64, -2, 128, 16, 6);
      g.fillStyle(fuelColor, 1);
      g.fillRoundedRect(-62, 0, Math.max(0, 124 * fuelNorm), 12, 5);
      g.lineStyle(1.5, 13079875, 0.95);
      g.strokeRoundedRect(-64, -2, 128, 16, 6);
      this.fuelReadout.setText(`PROPANE ${Math.round(state.fuel)}%`);
      this.fuelReadout.setColor(fuelNorm < 0.22 ? "#ff8b82" : "#ffebb8");
      const roman = ["I", "II", "III", "IV"][Math.min(3, Math.max(0, state.valveTier - 1))];
      const eff = (1 + (state.valveTier - 1) * 0.25).toFixed(2);
      this.valveBadge.setText(`VALVE Mk.${roman} \xB7 ${eff}x`);
      const pMin = 115;
      const pNorm = import_phaser3.default.Math.Clamp((state.pressureKPa - pMin) / (P_REDLINE_KPA - pMin), 0, 1);
      const isWarn = state.pressureKPa >= P_WARN_KPA;
      const isDanger = state.pressureKPa >= P_REDLINE_KPA - 14;
      const flashOn = isWarn && Math.sin(this.flashPhase * (isDanger ? 2.1 : 1.2)) > 0;
      const pressColor = isWarn ? flashOn ? 16722731 : 16740419 : pNorm > 0.58 ? 16103746 : 7200909;
      this.drawBrassDial(g, 168, 6, 43, pNorm, pressColor, flashOn, (P_WARN_KPA - pMin) / (P_REDLINE_KPA - pMin));
      this.pressReadout.setText(`${Math.round(state.pressureKPa)} kPa`);
      this.pressReadout.setColor(isWarn ? flashOn ? "#ff4a4a" : "#ffcf9e" : "#fff4d4");
      this.pressStatus.setText(isDanger ? "REDLINE!" : isWarn ? "HIGH P!" : "SAFE");
      this.pressStatus.setColor(isWarn ? "#ff6464" : "#9bf0a8");
      this.drawBurnButton(state.burnerOn, state.fuel > 0);
      this.drawVentButton(state.venting, isWarn);
    }
    drawBrassDial(g, cx, cy, radius, norm, arcColor, flashRed, markerNorm) {
      if (flashRed) {
        g.fillStyle(16720418, 0.34);
        g.fillCircle(cx, cy, radius + 9);
      }
      g.fillStyle(flashRed ? 4526610 : 1774091, 0.95);
      g.fillCircle(cx, cy, radius);
      g.lineStyle(3, flashRed ? 16731212 : 14395730, 1);
      g.strokeCircle(cx, cy, radius);
      const startRad = import_phaser3.default.Math.DegToRad(140);
      const sweepRad = import_phaser3.default.Math.DegToRad(260);
      const endRad = startRad + sweepRad * Math.max(0.02, norm);
      g.lineStyle(6, 4008472, 0.9);
      g.beginPath();
      g.arc(cx, cy, radius - 7, startRad, startRad + sweepRad, false);
      g.strokePath();
      g.lineStyle(6, arcColor, 1);
      g.beginPath();
      g.arc(cx, cy, radius - 7, startRad, endRad, false);
      g.strokePath();
      const mRad = startRad + sweepRad * markerNorm;
      const ix = cx + Math.cos(mRad) * (radius - 12);
      const iy = cy + Math.sin(mRad) * (radius - 12);
      const ox = cx + Math.cos(mRad) * (radius - 2);
      const oy = cy + Math.sin(mRad) * (radius - 2);
      g.lineStyle(2, 16777215, 0.9);
      g.beginPath();
      g.moveTo(ix, iy);
      g.lineTo(ox, oy);
      g.strokePath();
    }
    drawBurnButton(active, hasFuel) {
      const g = this.burnGfx;
      g.clear();
      const fill = !hasFuel ? 3879728 : active ? 13914654 : 8138516;
      const stroke = !hasFuel ? 7826790 : active ? 16769154 : 14723147;
      g.fillStyle(fill, 0.94);
      g.fillRoundedRect(-42, -36, 84, 72, 16);
      g.lineStyle(3, stroke, 1);
      g.strokeRoundedRect(-42, -36, 84, 72, 16);
      if (active && hasFuel) {
        g.lineStyle(2, 16758861, 0.55);
        g.strokeRoundedRect(-46, -40, 92, 80, 18);
      }
    }
    drawVentButton(active, urgent) {
      const g = this.ventGfx;
      g.clear();
      const fill = active ? 2912138 : urgent ? 6038307 : 2110786;
      const stroke = active ? 10087423 : urgent ? 16739950 : 9027542;
      g.fillStyle(fill, 0.92);
      g.fillRoundedRect(-38, -22, 76, 44, 12);
      g.lineStyle(2, stroke, 1);
      g.strokeRoundedRect(-38, -22, 76, 44, 12);
    }
    destroy() {
      this.root.destroy(true);
    }
  };

  // src/audio.ts
  var RallyAudio = class {
    sound;
    bgm = null;
    burnerLoop = null;
    muted = false;
    unlocked = false;
    burnerPlaying = false;
    warningCooldown = 0;
    windCooldown = 0;
    constructor(scene) {
      this.sound = scene.sound;
    }
    unlockAndStartBgm() {
      this.unlocked = true;
      try {
        const ctx = this.sound.context;
        if (ctx && ctx.state === "suspended") {
          void ctx.resume();
        }
      } catch {
      }
      if (!this.bgm && this.sound.game.cache.audio.exists("bgm_rally")) {
        this.bgm = this.sound.add("bgm_rally", { loop: true, volume: this.muted ? 0 : 0.34 });
        this.bgm.play();
      } else if (this.bgm && !this.bgm.isPlaying) {
        this.bgm.play({ loop: true, volume: this.muted ? 0 : 0.34 });
      }
    }
    setMuted(mute) {
      this.muted = mute;
      this.sound.mute = mute;
      if (this.bgm && "setVolume" in this.bgm) {
        this.bgm.setVolume(mute ? 0 : 0.34);
      }
    }
    isMuted() {
      return this.muted;
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    setBurnerActive(active) {
      if (!this.unlocked) return;
      if (active && !this.burnerPlaying) {
        if (!this.burnerLoop && this.sound.game.cache.audio.exists("sfx_burner")) {
          this.burnerLoop = this.sound.add("sfx_burner", { loop: true, volume: 0.42 });
        }
        if (this.burnerLoop && !this.burnerLoop.isPlaying) {
          this.burnerLoop.play({ loop: true, volume: this.muted ? 0 : 0.42 });
        }
        this.burnerPlaying = true;
      } else if (!active && this.burnerPlaying) {
        if (this.burnerLoop && this.burnerLoop.isPlaying) {
          this.burnerLoop.stop();
        }
        this.burnerPlaying = false;
      }
    }
    update(dt, pressureRatioWarn, inWindOrCold) {
      if (this.warningCooldown > 0) this.warningCooldown -= dt;
      if (this.windCooldown > 0) this.windCooldown -= dt;
      if (!this.unlocked || this.muted) return;
      if (pressureRatioWarn > 0 && this.warningCooldown <= 0) {
        this.playOneShot("sfx_warning", 0.38 + pressureRatioWarn * 0.25);
        this.warningCooldown = Math.max(0.16, 0.48 - pressureRatioWarn * 0.3);
      }
      if (inWindOrCold && this.windCooldown <= 0) {
        this.playOneShot("sfx_wind", 0.26);
        this.windCooldown = 2.6;
      }
    }
    playOneShot(key, volume = 0.55) {
      if (!this.unlocked || this.muted) return;
      if (this.sound.game.cache.audio.exists(key)) {
        this.sound.play(key, { volume });
      }
    }
    stopLoops() {
      this.burnerPlaying = false;
      if (this.burnerLoop && this.burnerLoop.isPlaying) {
        this.burnerLoop.stop();
      }
    }
    destroy() {
      this.stopLoops();
      if (this.burnerLoop) {
        this.burnerLoop.destroy();
        this.burnerLoop = null;
      }
      if (this.bgm) {
        this.bgm.stop();
        this.bgm.destroy();
        this.bgm = null;
      }
    }
  };

  // src/scenes/GameScene.ts
  var GameScene = class extends import_phaser4.default.Scene {
    course;
    phys;
    hud;
    audio;
    // Background parallax layers (screen-fixed, scrolled by world X)
    skyTile;
    cloudTile;
    mountainTile;
    coldTintOverlay;
    // World-space entities
    worldContainer;
    zoneGfx;
    windGfx;
    finishContainer;
    balloonSprite;
    lanternGlow;
    burnerFlame;
    ventSteam;
    obstacleSprites = [];
    pickupVisuals = [];
    checkpointVisuals = [];
    // Weather specks (screen-space snow & wind streaks)
    weatherParticles = [];
    // Keyboard & override inputs
    keys;
    syntheticInputs = {};
    // Pause overlay
    pauseOverlay;
    paused = false;
    ended = false;
    // Run telemetry
    elapsedSec = 0;
    score = 0;
    checkpointsPassed = 0;
    peakTempK = 350;
    minTempK = 350;
    peakVolumeM3 = 117;
    peakPressureKPa = 155;
    lastZoneId = "";
    worldScale = 1;
    worldOffsetY = 0;
    cameraX = 0;
    onResizeBound;
    constructor() {
      super({ key: "GameScene" });
    }
    create() {
      this.paused = false;
      this.ended = false;
      this.elapsedSec = 0;
      this.score = 0;
      this.checkpointsPassed = 0;
      this.lastZoneId = "";
      this.syntheticInputs = {};
      this.obstacleSprites = [];
      this.pickupVisuals = [];
      this.checkpointVisuals = [];
      this.course = buildRallyCourse();
      this.phys = createInitialPhysicsState();
      this.peakTempK = this.phys.tempEnvK;
      this.minTempK = this.phys.tempEnvK;
      this.peakVolumeM3 = this.phys.volumeM3;
      this.peakPressureKPa = this.phys.pressureKPa;
      this.audio = new RallyAudio(this);
      this.audio.unlockAndStartBgm();
      this.skyTile = this.add.tileSprite(0, 0, 1280, 720, "sky_backdrop").setOrigin(0, 0).setDepth(0);
      this.cloudTile = this.add.tileSprite(0, 0, 1280, 720, "mid_clouds").setOrigin(0, 0).setAlpha(0.9).setDepth(1);
      this.mountainTile = this.add.tileSprite(0, 0, 1280, 720, "far_mountains").setOrigin(0, 0).setDepth(2);
      this.worldContainer = this.add.container(0, 0).setDepth(10);
      this.zoneGfx = this.add.graphics();
      this.worldContainer.add(this.zoneGfx);
      this.drawCourseZones();
      for (const obs of this.course.obstacles) {
        if (obs.kind === "peak") {
          const spr = this.add.image(obs.x, WORLD_HEIGHT + 14, "mountain_peak").setOrigin(0.5, 1).setDisplaySize(obs.width * 1.25, obs.height * 1.15);
          this.worldContainer.add(spr);
          this.obstacleSprites.push(spr);
        } else {
          const spr = this.add.image(obs.x, -12, "ice_arch").setOrigin(0.5, 0).setDisplaySize(obs.width * 1.22, obs.height * 1.2);
          this.worldContainer.add(spr);
          this.obstacleSprites.push(spr);
        }
      }
      this.course.checkpoints.forEach((cp, idx) => {
        const spr = this.add.image(cp.x, cp.y, "checkpoint_banner").setOrigin(0.5, 0.55).setScale(0.48);
        const lbl = this.add.text(cp.x, cp.y - 108, `CHECKPOINT ${cp.index}`, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "13px",
          fontStyle: "bold",
          color: "#fff4cf",
          stroke: "#2c190b",
          strokeThickness: 3
        }).setOrigin(0.5);
        this.worldContainer.add([spr, lbl]);
        this.checkpointVisuals.push({ defIndex: idx, sprite: spr, label: lbl });
      });
      this.course.pickups.forEach((p, idx) => {
        const glow = this.add.image(p.x, p.y, "glow_dot").setBlendMode(import_phaser4.default.BlendModes.ADD).setAlpha(p.kind === "valve" ? 0.65 : 0.45).setScale(p.kind === "valve" ? 1.45 : 1.15);
        const spr = this.add.image(p.x, p.y, p.kind === "valve" ? "valve_upgrade" : "fuel_canister").setOrigin(0.5).setScale(p.kind === "valve" ? 0.28 : 0.34);
        this.worldContainer.add([glow, spr]);
        this.pickupVisuals.push({ defIndex: idx, sprite: spr, glow, baseY: p.y });
      });
      this.finishContainer = this.add.container(this.course.finishX, 0);
      const finGfx = this.add.graphics();
      finGfx.fillStyle(6043162, 1);
      finGfx.fillRect(-16, 40, 14, WORLD_HEIGHT - 40);
      finGfx.fillRect(102, 40, 14, WORLD_HEIGHT - 40);
      finGfx.lineStyle(3, 15909467, 1);
      finGfx.strokeRect(-16, 40, 14, WORLD_HEIGHT - 40);
      finGfx.strokeRect(102, 40, 14, WORLD_HEIGHT - 40);
      finGfx.fillStyle(11020830, 1);
      finGfx.fillRoundedRect(-28, 70, 156, 54, 10);
      finGfx.lineStyle(3, 16767357, 1);
      finGfx.strokeRoundedRect(-28, 70, 156, 54, 10);
      const finTxt = this.add.text(50, 97, "RALLY FINISH", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "20px",
        fontStyle: "bold",
        color: "#fff6da",
        stroke: "#351408",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.finishContainer.add([finGfx, finTxt]);
      this.worldContainer.add(this.finishContainer);
      this.lanternGlow = this.add.image(this.phys.x, this.phys.y, "glow_dot").setBlendMode(import_phaser4.default.BlendModes.ADD).setAlpha(0.6).setScale(0.85);
      this.burnerFlame = this.add.image(this.phys.x, this.phys.y, "glow_dot").setBlendMode(import_phaser4.default.BlendModes.ADD).setAlpha(0).setScale(0.95);
      this.ventSteam = this.add.image(this.phys.x, this.phys.y, "steam_puff").setAlpha(0).setScale(1.1);
      this.balloonSprite = this.add.image(this.phys.x, this.phys.y, "balloon").setOrigin(0.5, 0.5).setScale(0.32);
      this.worldContainer.add([this.lanternGlow, this.burnerFlame, this.ventSteam, this.balloonSprite]);
      this.coldTintOverlay = this.add.rectangle(0, 0, 1280, 720, 3902660, 0).setOrigin(0, 0).setDepth(25);
      this.windGfx = this.add.graphics().setDepth(26);
      this.weatherParticles = [];
      for (let i = 0; i < 42; i++) {
        this.weatherParticles.push({
          x: Math.random() * 1280,
          y: Math.random() * 720,
          vx: -40 - Math.random() * 50,
          vy: 30 + Math.random() * 60,
          size: 2 + Math.random() * 3
        });
      }
      this.hud = new BrassHud(this, {
        onTogglePause: () => this.togglePause(),
        onToggleMute: () => {
          const m = this.audio.toggleMute();
          this.hud.setMutedVisual(m);
        }
      });
      this.hud.showAlert("PULSE BURNER TO CLIMB \xB7 WATCH TANK PRESSURE!", "#ffe8a8", 3);
      this.createPauseOverlay();
      const kb = this.input.keyboard;
      this.keys = {
        space: kb.addKey(import_phaser4.default.Input.Keyboard.KeyCodes.SPACE),
        up: kb.addKey(import_phaser4.default.Input.Keyboard.KeyCodes.UP),
        w: kb.addKey(import_phaser4.default.Input.Keyboard.KeyCodes.W),
        down: kb.addKey(import_phaser4.default.Input.Keyboard.KeyCodes.DOWN),
        s: kb.addKey(import_phaser4.default.Input.Keyboard.KeyCodes.S),
        v: kb.addKey(import_phaser4.default.Input.Keyboard.KeyCodes.V),
        left: kb.addKey(import_phaser4.default.Input.Keyboard.KeyCodes.LEFT),
        a: kb.addKey(import_phaser4.default.Input.Keyboard.KeyCodes.A),
        right: kb.addKey(import_phaser4.default.Input.Keyboard.KeyCodes.RIGHT),
        d: kb.addKey(import_phaser4.default.Input.Keyboard.KeyCodes.D)
      };
      kb.on("keydown-P", () => this.togglePause());
      kb.on("keydown-ESC", () => this.togglePause());
      kb.on("keydown-M", () => {
        const m = this.audio.toggleMute();
        this.hud.setMutedVisual(m);
      });
      this.onResizeBound = (size) => this.applyLayout(size.width, size.height);
      this.scale.on("resize", this.onResizeBound);
      this.events.once(import_phaser4.default.Scenes.Events.SHUTDOWN, () => {
        this.scale.off("resize", this.onResizeBound);
        this.audio.destroy();
        this.hud.destroy();
      });
      this.applyLayout(this.scale.width, this.scale.height);
      this.syncWorldVisuals(0.016);
      this.publishState();
    }
    drawCourseZones() {
      const g = this.zoneGfx;
      g.clear();
      for (const z of this.course.zones) {
        const w = z.xEnd - z.xStart;
        if (z.kind === "cold_front") {
          g.fillStyle(5420780, 0.16);
          g.fillRect(z.xStart, 0, w, WORLD_HEIGHT);
          g.lineStyle(2, 10281983, 0.32);
          g.strokeRect(z.xStart, 0, w, WORLD_HEIGHT);
          g.lineStyle(2.5, 12119807, 0.34);
          for (let x = z.xStart + 70; x < z.xEnd - 50; x += 140) {
            for (let y = 130; y < 560; y += 160) {
              g.beginPath();
              g.moveTo(x - 14, y - 8);
              g.lineTo(x, y + 8);
              g.lineTo(x + 14, y - 8);
              g.strokePath();
            }
          }
        } else {
          const isTail = (z.windX ?? 0) >= 0;
          g.fillStyle(isTail ? 6478235 : 16097115, 0.1);
          g.fillRect(z.xStart, 60, w, WORLD_HEIGHT - 120);
          g.lineStyle(2, isTail ? 10352069 : 16762511, 0.35);
          for (let y = 140; y < 580; y += 110) {
            for (let x = z.xStart + 40; x < z.xEnd - 70; x += 150) {
              const dir = isTail ? 1 : -1;
              g.beginPath();
              g.moveTo(x, y);
              g.lineTo(x + 48 * dir, y);
              g.lineTo(x + 36 * dir, y - 7);
              g.moveTo(x + 48 * dir, y);
              g.lineTo(x + 36 * dir, y + 7);
              g.strokePath();
            }
          }
        }
      }
    }
    createPauseOverlay() {
      this.pauseOverlay = this.add.container(0, 0).setDepth(80).setVisible(false);
      const dimmer = this.add.rectangle(0, 0, 2e3, 1200, 1054754, 0.62);
      const box = this.add.graphics();
      box.fillStyle(2627854, 0.95).fillRoundedRect(-170, -110, 340, 220, 16);
      box.lineStyle(3, 14395730, 1).strokeRoundedRect(-170, -110, 340, 220, 16);
      const header = this.add.text(0, -64, "FLIGHT PAUSED", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "28px",
        fontStyle: "bold",
        color: "#fff4d4"
      }).setOrigin(0.5);
      const resumeBtn = this.makeOverlayButton(0, -4, "RESUME", 10368530, () => this.setPaused(false));
      const restartBtn = this.makeOverlayButton(
        0,
        58,
        "RESTART RALLY",
        3877404,
        () => this.scene.restart()
      );
      this.pauseOverlay.add([dimmer, box, header, resumeBtn, restartBtn]);
      this.pauseOverlay.setScrollFactor(0, 0, true);
    }
    makeOverlayButton(x, y, label, fillColor, onClick) {
      const c = this.add.container(x, y);
      const bg = this.add.graphics();
      bg.fillStyle(fillColor, 1).fillRoundedRect(-108, -22, 216, 44, 10);
      bg.lineStyle(2, 14725205, 1).strokeRoundedRect(-108, -22, 216, 44, 10);
      const txt = this.add.text(0, 0, label, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#fff4d4"
      }).setOrigin(0.5);
      c.add([bg, txt]);
      c.setInteractive(new import_phaser4.default.Geom.Rectangle(-108, -22, 216, 44), import_phaser4.default.Geom.Rectangle.Contains);
      c.on("pointerdown", onClick);
      return c;
    }
    setPaused(p) {
      if (this.ended) return;
      this.paused = p;
      this.pauseOverlay.setVisible(p);
      if (p) {
        this.audio.setBurnerActive(false);
      }
      this.publishState();
    }
    togglePause() {
      this.setPaused(!this.paused);
    }
    setSyntheticInputs(inputs) {
      this.syntheticInputs = { ...this.syntheticInputs, ...inputs };
    }
    applyLayout(width, height) {
      const skyScale = Math.max(height / 1024, width / 2048);
      this.skyTile.setSize(width, height).setTileScale(skyScale, skyScale);
      const cloudScale = Math.max(height / 1024, 0.45);
      this.cloudTile.setSize(width, height).setTileScale(cloudScale, cloudScale);
      const mtnScale = Math.max(height / 940, 0.48);
      this.mountainTile.setPosition(0, 34).setSize(width, height).setTileScale(mtnScale, mtnScale);
      this.coldTintOverlay.setSize(width, height);
      this.worldScale = height / WORLD_HEIGHT;
      this.worldOffsetY = 0;
      this.worldContainer.setScale(this.worldScale);
      this.hud.layout(width, height);
      this.pauseOverlay.setPosition(width * 0.5, height * 0.5);
    }
    sampleInputs() {
      let burner = this.keys.space.isDown || this.keys.up.isDown || this.keys.w.isDown || this.hud.pointerBurner || Boolean(this.syntheticInputs.burner);
      let vent = this.keys.down.isDown || this.keys.s.isDown || this.keys.v.isDown || this.hud.pointerVent || Boolean(this.syntheticInputs.vent);
      let trim = 0;
      if (this.keys.left.isDown || this.keys.a.isDown || this.hud.pointerTrimLeft) trim -= 1;
      if (this.keys.right.isDown || this.keys.d.isDown || this.hud.pointerTrimRight) trim += 1;
      if (typeof this.syntheticInputs.trim === "number") trim = this.syntheticInputs.trim;
      try {
        const pads = navigator.getGamepads?.();
        if (pads) {
          for (const pad of pads) {
            if (!pad) continue;
            if (pad.buttons[0]?.pressed || pad.buttons[7]?.pressed || pad.buttons[12]?.pressed) {
              burner = true;
            }
            if (pad.buttons[1]?.pressed || pad.buttons[6]?.pressed || pad.buttons[13]?.pressed) {
              vent = true;
            }
            const axisX = pad.axes[0] ?? 0;
            if (Math.abs(axisX) > 0.25) trim = Math.sign(axisX);
            if (pad.buttons[14]?.pressed) trim = -1;
            if (pad.buttons[15]?.pressed) trim = 1;
          }
        }
      } catch {
      }
      return { burner, vent, trim: import_phaser4.default.Math.Clamp(trim, -1, 1) };
    }
    stepSimulation(dt) {
      if (this.paused || this.ended) return;
      const inputs = this.sampleInputs();
      const prevVent = this.phys.venting;
      const outcome = stepGasPhysics(this.phys, inputs, this.course.zones, dt);
      this.elapsedSec += dt;
      this.peakTempK = Math.max(this.peakTempK, this.phys.tempEnvK);
      this.minTempK = Math.min(this.minTempK, this.phys.tempEnvK);
      this.peakVolumeM3 = Math.max(this.peakVolumeM3, this.phys.volumeM3);
      this.peakPressureKPa = Math.max(this.peakPressureKPa, this.phys.pressureKPa);
      const distanceM = Math.max(0, (this.phys.x - 180) / this.course.pixelsPerMeter);
      this.score = Math.max(this.score, Math.floor(distanceM * 0.5) + this.checkpointsPassed * 250);
      let activeZoneId = "";
      for (const z of this.course.zones) {
        if (this.phys.x >= z.xStart && this.phys.x <= z.xEnd) {
          activeZoneId = z.id;
          if (this.lastZoneId !== z.id) {
            this.lastZoneId = z.id;
            if (z.kind === "cold_front") {
              this.hud.showAlert(`\u2744 ${z.label} (${z.ambientTempK}K) \u2014 ENVELOPE COOLING!`, "#9de8ff", 2.4);
            } else {
              const arrow = (z.windX ?? 0) > 0 ? "\u25B6\u25B6" : "\u25C0\u25C0";
              this.hud.showAlert(`${arrow} ${z.label} \u2014 USE TRIM!`, "#ffe199", 2.2);
            }
            this.audio.playOneShot("sfx_wind", 0.35);
          }
          break;
        }
      }
      if (!activeZoneId) this.lastZoneId = "";
      this.audio.setBurnerActive(this.phys.burnerOn);
      if (this.phys.venting && !prevVent) {
        this.audio.playOneShot("sfx_vent", 0.45);
      }
      const warnRatio = this.phys.pressureKPa >= P_WARN_KPA ? import_phaser4.default.Math.Clamp(
        (this.phys.pressureKPa - P_WARN_KPA) / (P_REDLINE_KPA - P_WARN_KPA),
        0.05,
        1
      ) : 0;
      this.audio.update(dt, warnRatio, this.phys.inColdFront || Math.abs(this.phys.windX) > 20);
      this.checkPickups();
      this.checkCheckpoints();
      if (outcome.ruptured) {
        this.finishRun("rupture");
        return;
      }
      if (outcome.outOfFuelAndGrounded) {
        this.finishRun("fuel");
        return;
      }
      if (this.checkObstacleCollision()) {
        this.finishRun("collision");
        return;
      }
      if (this.phys.x >= this.course.finishX) {
        this.finishRun("victory");
        return;
      }
      this.syncWorldVisuals(dt);
      this.hud.update(this.phys, distanceM, this.course.totalDistanceM, this.score, dt);
      this.publishState();
    }
    checkPickups() {
      for (const pv of this.pickupVisuals) {
        const def = this.course.pickups[pv.defIndex];
        if (def.collected) continue;
        const dx = this.phys.x - def.x;
        const dy = this.phys.y - def.y;
        if (dx * dx + dy * dy <= 76 * 76) {
          def.collected = true;
          pv.sprite.setVisible(false);
          pv.glow.setVisible(false);
          if (def.kind === "fuel") {
            this.phys.fuel = Math.min(100, this.phys.fuel + 30);
            this.score += 100;
            this.audio.playOneShot("sfx_fuel", 0.55);
            this.hud.showAlert("+30% PROPANE REFILL!", "#ffea9f", 1.6);
          } else {
            this.phys.valveTier = Math.max(this.phys.valveTier, def.tier ?? this.phys.valveTier + 1);
            this.score += 300;
            this.audio.playOneShot("sfx_upgrade", 0.65);
            const roman = ["I", "II", "III", "IV"][Math.min(3, this.phys.valveTier - 1)];
            this.hud.showAlert(`VALVE UPGRADED TO Mk.${roman} \xB7 HIGHER FUEL EFFICIENCY!`, "#ffe27a", 2.4);
          }
        }
      }
    }
    checkCheckpoints() {
      for (const cv of this.checkpointVisuals) {
        const def = this.course.checkpoints[cv.defIndex];
        if (def.passed) continue;
        if (this.phys.x >= def.x - 10) {
          def.passed = true;
          const dy = Math.abs(this.phys.y - def.y);
          if (dy <= 140) {
            this.checkpointsPassed += 1;
            this.score += 250;
            this.audio.playOneShot("sfx_checkpoint", 0.6);
            cv.sprite.setTint(16771481);
            cv.label.setText(`\u2713 CHECKPOINT ${def.index}`);
            cv.label.setColor("#a7f7b5");
            this.hud.showAlert(`CHECKPOINT ${def.index} CLEARED \xB7 +250`, "#b5ffc2", 1.8);
          } else {
            cv.label.setText(`MISSED CP ${def.index}`);
            cv.label.setColor("#d9b89c");
          }
        }
      }
    }
    checkObstacleCollision() {
      const bx = this.phys.x;
      const by = this.phys.y;
      const bRadX = 24;
      const bRadY = 44;
      for (const obs of this.course.obstacles) {
        if (Math.abs(bx - obs.x) > obs.width * 0.65) continue;
        if (obs.kind === "peak") {
          const peakTopY = WORLD_HEIGHT - obs.height;
          if (by + bRadY > peakTopY + 18) {
            const depthRatio = import_phaser4.default.Math.Clamp((by + bRadY - peakTopY) / obs.height, 0, 1);
            const halfWidthAtY = obs.width * 0.44 * depthRatio;
            if (Math.abs(bx - obs.x) < halfWidthAtY + bRadX * 0.65) {
              return true;
            }
          }
        } else {
          const archBottomY = obs.height;
          if (by - bRadY < archBottomY - 18) {
            const depthRatio = import_phaser4.default.Math.Clamp((archBottomY - (by - bRadY)) / obs.height, 0, 1);
            const halfWidthAtY = obs.width * 0.44 * depthRatio;
            if (Math.abs(bx - obs.x) < halfWidthAtY + bRadX * 0.65) {
              return true;
            }
          }
        }
      }
      return false;
    }
    syncWorldVisuals(dt) {
      const viewW = this.scale.width;
      const viewH = this.scale.height;
      const anchorScreenX = viewW * 0.28;
      this.cameraX = this.phys.x - anchorScreenX / this.worldScale;
      this.worldContainer.setPosition(-this.cameraX * this.worldScale, this.worldOffsetY);
      this.skyTile.tilePositionX = this.cameraX * 0.06;
      this.cloudTile.tilePositionX = this.cameraX * 0.22 + this.elapsedSec * 12;
      this.mountainTile.tilePositionX = this.cameraX * 0.14;
      const volScaleRatio = import_phaser4.default.Math.Clamp(this.phys.volumeM3 / V_NEUTRAL, 0.85, 1.18);
      const baseSpriteScale = 0.31;
      this.balloonSprite.setPosition(this.phys.x, this.phys.y);
      this.balloonSprite.setScale(baseSpriteScale * volScaleRatio, baseSpriteScale * (0.94 + volScaleRatio * 0.06));
      const targetRot = import_phaser4.default.Math.Clamp(this.phys.trimInput * 0.08 + this.phys.windX * 9e-4, -0.16, 0.16);
      this.balloonSprite.rotation = import_phaser4.default.Math.Linear(this.balloonSprite.rotation, targetRot, Math.min(1, dt * 8));
      this.lanternGlow.setPosition(this.phys.x + 18, this.phys.y + 62);
      this.lanternGlow.setAlpha(0.55 + Math.sin(this.elapsedSec * 9) * 0.16);
      this.burnerFlame.setPosition(this.phys.x, this.phys.y + 34);
      if (this.phys.burnerOn) {
        this.burnerFlame.setAlpha(0.85 + Math.random() * 0.15);
        this.burnerFlame.setScale(1.15 + Math.random() * 0.35);
      } else {
        this.burnerFlame.setAlpha(Math.max(0, this.burnerFlame.alpha - dt * 5));
      }
      this.ventSteam.setPosition(this.phys.x - 16, this.phys.y + 42);
      if (this.phys.venting) {
        this.ventSteam.setAlpha(0.75);
        this.ventSteam.setScale(1.1 + Math.sin(this.elapsedSec * 22) * 0.25);
      } else {
        this.ventSteam.setAlpha(Math.max(0, this.ventSteam.alpha - dt * 5));
      }
      for (const pv of this.pickupVisuals) {
        if (!pv.sprite.visible) continue;
        const bob = Math.sin(this.elapsedSec * 2.8 + pv.defIndex * 1.4) * 9;
        pv.sprite.y = pv.baseY + bob;
        pv.glow.y = pv.baseY + bob;
      }
      const targetColdAlpha = this.phys.inColdFront ? 0.24 : 0;
      this.coldTintOverlay.setAlpha(
        import_phaser4.default.Math.Linear(this.coldTintOverlay.alpha, targetColdAlpha, Math.min(1, dt * 4))
      );
      this.windGfx.clear();
      const showSnow = this.phys.inColdFront;
      const showGale = Math.abs(this.phys.windX) > 15;
      for (const p of this.weatherParticles) {
        const windVx = showGale ? this.phys.windX * 4.5 : -65;
        const snowVy = showSnow ? 210 : 25;
        p.x += (windVx + p.vx * 0.3) * dt;
        p.y += (snowVy + p.vy * 0.4) * dt;
        if (p.x < -30) p.x = viewW + 20;
        if (p.x > viewW + 30) p.x = -20;
        if (p.y > viewH + 20) {
          p.y = -10;
          p.x = Math.random() * viewW;
        }
        if (showSnow) {
          this.windGfx.fillStyle(15137023, 0.78);
          this.windGfx.fillCircle(p.x, p.y, p.size);
        } else if (showGale) {
          this.windGfx.lineStyle(2, this.phys.windX > 0 ? 13631456 : 16768954, 0.48);
          const len = 28 + p.size * 6;
          this.windGfx.beginPath();
          this.windGfx.moveTo(p.x, p.y);
          this.windGfx.lineTo(p.x + Math.sign(this.phys.windX) * len, p.y);
          this.windGfx.strokePath();
        }
      }
    }
    finishRun(reason) {
      if (this.ended) return;
      this.ended = true;
      this.audio.stopLoops();
      const victory = reason === "victory";
      if (victory) {
        this.audio.playOneShot("sfx_victory", 0.7);
        this.score += Math.round(this.phys.fuel * 8) + 500;
      } else {
        this.audio.playOneShot("sfx_crash", 0.7);
        this.cameras.main.shake(260, 0.012);
      }
      const distanceM = Math.min(
        this.course.totalDistanceM,
        Math.max(0, (this.phys.x - 180) / this.course.pixelsPerMeter)
      );
      let stars = 0;
      if (victory) {
        stars = 1;
        if (this.checkpointsPassed >= 5) stars = 2;
        if (this.checkpointsPassed >= 7 && this.phys.valveTier >= 3) stars = 3;
      }
      const result = {
        reason,
        victory,
        distanceM: Math.round(distanceM),
        totalDistanceM: this.course.totalDistanceM,
        elapsedSec: Math.round(this.elapsedSec * 10) / 10,
        score: Math.round(this.score),
        checkpointsPassed: this.checkpointsPassed,
        totalCheckpoints: this.course.checkpoints.length,
        valveTier: this.phys.valveTier,
        peakTempK: Math.round(this.peakTempK),
        peakVolumeM3: Math.round(this.peakVolumeM3),
        peakPressureKPa: Math.round(this.peakPressureKPa),
        minTempK: Math.round(this.minTempK),
        stars
      };
      void saveRunProgress(result.score, result.elapsedSec, victory);
      this.publishState();
      this.time.delayedCall(victory ? 450 : 550, () => {
        this.scene.start("ResultScene", result);
      });
    }
    publishState() {
      const distanceM = Math.max(0, Math.round((this.phys.x - 180) / this.course.pixelsPerMeter));
      updateWindowGameState({
        screen: this.ended ? "gameover" : "playing",
        score: Math.round(this.score),
        lives: this.ended ? 0 : 1,
        distanceM,
        fuel: Math.round(this.phys.fuel),
        tempEnvK: Math.round(this.phys.tempEnvK),
        volumeM3: Math.round(this.phys.volumeM3),
        pressureKPa: Math.round(this.phys.pressureKPa),
        valveTier: this.phys.valveTier,
        paused: this.paused,
        player: {
          x: Math.round(this.phys.x),
          y: Math.round(this.phys.y),
          vx: Math.round(this.phys.vx),
          vy: Math.round(this.phys.vy)
        }
      });
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
  };

  // src/scenes/ResultScene.ts
  var import_phaser5 = __toESM(require_phaser_global_shim());
  var ResultScene = class extends import_phaser5.default.Scene {
    result;
    skyTile;
    mountainTile;
    cardContainer;
    cardGfx;
    transitioning = false;
    onResizeBound;
    constructor() {
      super({ key: "ResultScene" });
    }
    init(data) {
      const defaults = {
        reason: "victory",
        victory: true,
        distanceM: 4800,
        totalDistanceM: 4800,
        elapsedSec: 72.4,
        score: 4200,
        checkpointsPassed: 8,
        totalCheckpoints: 8,
        valveTier: 4,
        peakTempK: 412,
        peakVolumeM3: 137,
        peakPressureKPa: 214,
        minTempK: 292,
        stars: 3
      };
      this.result = { ...defaults, ...data && typeof data.elapsedSec === "number" ? data : {} };
    }
    create() {
      this.transitioning = false;
      this.skyTile = this.add.tileSprite(0, 0, 1280, 720, "sky_backdrop").setOrigin(0, 0);
      this.mountainTile = this.add.tileSprite(0, 0, 1280, 720, "far_mountains").setOrigin(0, 0);
      this.cardContainer = this.add.container(0, 0).setDepth(20);
      this.cardGfx = this.add.graphics();
      this.cardContainer.add(this.cardGfx);
      const r = this.result;
      const progress = getCachedProgress();
      let heading = "RALLY COMPLETE!";
      let headingColor = "#ffe48f";
      let chemistryNote = "Splendid aeronautics! You balanced Charles's Law (V\u2081/T\u2081 = V\u2082/T\u2082) for alpine lift while keeping Gay-Lussac's canister pressure (P\u2081/T\u2081 = P\u2082/T\u2082) safely below redline.";
      if (r.reason === "rupture") {
        heading = "CANISTER RUPTURE!";
        headingColor = "#ff7b72";
        chemistryNote = "Gay-Lussac's Law (P\u2081/T\u2081 = P\u2082/T\u2082): Sustained burning overheated the rigid reserve tank, spiking pressure to 260 kPa! Pulse the burner or hold VENT to bleed pressure.";
      } else if (r.reason === "collision") {
        heading = "ALPINE CRASH!";
        headingColor = "#ffb37a";
        chemistryNote = "Charles's Law (V\u2081/T\u2081 = V\u2082/T\u2082): Cold alpine fronts shrink envelope volume V and drop lift. Pulse the burner early before icy downdrafts and trim past canyon peaks.";
      } else if (r.reason === "fuel") {
        heading = "OUT OF PROPANE!";
        headingColor = "#ffd085";
        chemistryNote = "Your propane reserves ran dry! Collect floating fuel canisters and Brass Valve Upgrades (Mk.II\u2013IV) to burn less propane per Kelvin gained.";
      }
      const starStr = r.victory ? "\u2605".repeat(r.stars) + "\u2606".repeat(3 - r.stars) : "";
      const titleTxt = this.add.text(0, -138, heading, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "36px",
        fontStyle: "bold",
        color: headingColor,
        stroke: "#2c150a",
        strokeThickness: 5
      }).setOrigin(0.5);
      const starsTxt = this.add.text(0, -98, starStr || `Reached ${r.distanceM}m of ${r.totalDistanceM}m`, {
        fontFamily: "SpaceMono, monospace",
        fontSize: r.victory ? "24px" : "15px",
        fontStyle: "bold",
        color: r.victory ? "#ffd95e" : "#f2d9b2"
      }).setOrigin(0.5);
      const noteTxt = this.add.text(0, -44, chemistryNote, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "15px",
        align: "center",
        color: "#f9edd6",
        wordWrap: { width: 530 },
        lineSpacing: 4
      }).setOrigin(0.5);
      const roman = ["I", "II", "III", "IV"][Math.min(3, Math.max(0, r.valveTier - 1))];
      const statsLeft = [
        `SCORE:       ${r.score}  (BEST ${Math.max(r.score, progress.bestScore)})`,
        `DISTANCE:    ${r.distanceM}m / ${r.totalDistanceM}m`,
        `CHECKPOINTS: ${r.checkpointsPassed} / ${r.totalCheckpoints}   \xB7   VALVE Mk.${roman}`
      ].join("\n");
      const statsRight = [
        `TIME:        ${r.elapsedSec.toFixed(1)}s`,
        `PEAK T / V:  ${r.peakTempK} K  /  ${r.peakVolumeM3} m\xB3`,
        `PEAK PRESS:  ${r.peakPressureKPa} kPa  (REDLINE 260)`
      ].join("\n");
      const leftTxt = this.add.text(-260, 22, statsLeft, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#ffe8b5",
        lineSpacing: 7
      }).setOrigin(0, 0);
      const rightTxt = this.add.text(28, 22, statsRight, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#d8f1ff",
        lineSpacing: 7
      }).setOrigin(0, 0);
      const flyAgainBtn = this.makeButton(-115, 128, "FLY AGAIN", 10368530, () => this.restartRun());
      const titleBtn = this.makeButton(115, 128, "TITLE", 3877404, () => this.goTitle());
      this.cardContainer.add([titleTxt, starsTxt, noteTxt, leftTxt, rightTxt, flyAgainBtn, titleBtn]);
      this.input.keyboard?.on("keydown-SPACE", () => this.restartRun());
      this.input.keyboard?.on("keydown-ENTER", () => this.restartRun());
      this.onResizeBound = (size) => this.applyLayout(size.width, size.height);
      this.scale.on("resize", this.onResizeBound);
      this.events.once(import_phaser5.default.Scenes.Events.SHUTDOWN, () => {
        this.scale.off("resize", this.onResizeBound);
      });
      this.applyLayout(this.scale.width, this.scale.height);
      updateWindowGameState({
        screen: "gameover",
        score: r.score,
        lives: 0,
        distanceM: r.distanceM,
        fuel: r.reason === "fuel" ? 0 : 50,
        tempEnvK: r.peakTempK,
        volumeM3: r.peakVolumeM3,
        pressureKPa: r.peakPressureKPa,
        valveTier: r.valveTier,
        paused: false,
        player: { x: 180 + r.distanceM * 2.5, y: 340, vx: 0, vy: 0 }
      });
    }
    makeButton(x, y, label, fill, onClick) {
      const c = this.add.container(x, y);
      const g = this.add.graphics();
      g.fillStyle(fill, 1).fillRoundedRect(-96, -24, 192, 48, 12);
      g.lineStyle(2.5, 14988120, 1).strokeRoundedRect(-96, -24, 192, 48, 12);
      const t = this.add.text(0, 0, label, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "19px",
        fontStyle: "bold",
        color: "#fff6dd"
      }).setOrigin(0.5);
      c.add([g, t]);
      c.setInteractive(new import_phaser5.default.Geom.Rectangle(-96, -24, 192, 48), import_phaser5.default.Geom.Rectangle.Contains);
      c.on("pointerdown", onClick);
      return c;
    }
    restartRun() {
      if (this.transitioning) return;
      this.transitioning = true;
      this.scene.start("GameScene");
    }
    goTitle() {
      if (this.transitioning) return;
      this.transitioning = true;
      this.scene.start("TitleScene");
    }
    applyLayout(width, height) {
      const skyScale = Math.max(height / 1024, width / 2048);
      this.skyTile.setSize(width, height).setTileScale(skyScale, skyScale);
      const mtnScale = Math.max(height / 940, 0.48);
      this.mountainTile.setPosition(0, 34).setSize(width, height).setTileScale(mtnScale, mtnScale);
      const cardScale = Math.min(1, (width - 36) / 620, (height - 28) / 360);
      this.cardContainer.setPosition(width * 0.5, height * 0.5).setScale(Math.max(0.56, cardScale));
      const g = this.cardGfx;
      g.clear();
      g.fillStyle(2299148, 0.9).fillRoundedRect(-300, -172, 600, 344, 20);
      g.lineStyle(3, 14395730, 0.96).strokeRoundedRect(-300, -172, 600, 344, 20);
      g.lineStyle(1.5, 7227937, 0.9).strokeRoundedRect(-290, -162, 580, 324, 15);
      g.lineStyle(1, 13079875, 0.45).lineBetween(-265, 8, 265, 8);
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
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser6.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser6.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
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
  var phaserGame = null;
  var gameHandle = {
    state: {
      screen: "title",
      score: 0,
      lives: 1,
      distanceM: 0,
      fuel: 100,
      tempEnvK: 350,
      volumeM3: 117,
      pressureKPa: 155,
      valveTier: 1,
      paused: false,
      player: { x: 180, y: 340, vx: 0, vy: 0 }
    },
    sim(seconds) {
      if (!phaserGame) return;
      const activeGame = phaserGame.scene.getScene("GameScene");
      if (activeGame && activeGame.scene.isActive()) {
        const step = 1 / 60;
        let remaining = Math.max(0, seconds);
        while (remaining > 1e-6) {
          const dt = Math.min(step, remaining);
          activeGame.stepSimulation(dt);
          remaining -= dt;
        }
      }
    },
    pause() {
      const activeGame = phaserGame?.scene.getScene("GameScene");
      if (activeGame && activeGame.scene.isActive()) {
        activeGame.setPaused(true);
      }
    },
    resume() {
      const activeGame = phaserGame?.scene.getScene("GameScene");
      if (activeGame && activeGame.scene.isActive()) {
        activeGame.setPaused(false);
      }
    },
    setInputs(inputs) {
      const activeGame = phaserGame?.scene.getScene("GameScene");
      if (activeGame && activeGame.scene.isActive()) {
        activeGame.setSyntheticInputs(inputs);
      }
    },
    startRun() {
      const title = phaserGame?.scene.getScene("TitleScene");
      if (title && title.scene.isActive()) {
        title.launchGame();
      }
    },
    restart() {
      if (!phaserGame) return;
      phaserGame.scene.start("GameScene");
    }
  };
  function updateWindowGameState(partial) {
    Object.assign(gameHandle.state, partial);
  }
  window.game = gameHandle;
  function bootGame() {
    const container = document.getElementById("game-container") ?? document.body;
    const config = {
      type: import_phaser6.default.AUTO,
      parent: container,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#223042",
      scale: {
        mode: import_phaser6.default.Scale.RESIZE,
        autoCenter: import_phaser6.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: (game) => {
          enableTileSpriteHardwareRepeat(game);
          game.canvas?.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
          });
        }
      },
      scene: [BootScene, TitleScene, GameScene, ResultScene]
    };
    phaserGame = new import_phaser6.default.Game(config);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootGame, { once: true });
  } else {
    bootGame();
  }
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWtFY1VKdS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvc2NlbmVzL1RpdGxlU2NlbmUudHMiLCAiLi4vc3JjL3NjZW5lcy9HYW1lU2NlbmUudHMiLCAiLi4vc3JjL3BoeXNpY3MudHMiLCAiLi4vc3JjL2NvdXJzZS50cyIsICIuLi9zcmMvaHVkLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvc2NlbmVzL1Jlc3VsdFNjZW5lLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB0eXBlIHsgQ29udHJvbElucHV0cywgR2FtZUhhbmRsZSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgQm9vdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQm9vdFNjZW5lJztcbmltcG9ydCB7IFRpdGxlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9UaXRsZVNjZW5lJztcbmltcG9ydCB7IEdhbWVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0dhbWVTY2VuZSc7XG5pbXBvcnQgeyBSZXN1bHRTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1Jlc3VsdFNjZW5lJztcblxuZnVuY3Rpb24gZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWU6IFBoYXNlci5HYW1lKTogdm9pZCB7XG4gIGNvbnN0IG5vZGVzID0gKGdhbWUucmVuZGVyZXIgYXMgdW5rbm93biBhcyB7IHJlbmRlck5vZGVzPzogeyBnZXROb2RlPzogKG5hbWU6IHN0cmluZykgPT4gYW55IH0gfSlcbiAgICA/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJyk7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJyk7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAodGhpczogYW55LCBjdHg6IGFueSwgZ286IGFueSwgZWw6IGFueSkge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZi51MCA9PT0gMCAmJlxuICAgICAgZi52MCA9PT0gMSAmJlxuICAgICAgZi51MSA9PT0gMSAmJlxuICAgICAgZi52MSA9PT0gMDtcbiAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIGlmIChod1JlcGVhdCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmxldCBwaGFzZXJHYW1lOiBQaGFzZXIuR2FtZSB8IG51bGwgPSBudWxsO1xuXG5jb25zdCBnYW1lSGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICBzdGF0ZToge1xuICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICBzY29yZTogMCxcbiAgICBsaXZlczogMSxcbiAgICBkaXN0YW5jZU06IDAsXG4gICAgZnVlbDogMTAwLFxuICAgIHRlbXBFbnZLOiAzNTAsXG4gICAgdm9sdW1lTTM6IDExNyxcbiAgICBwcmVzc3VyZUtQYTogMTU1LFxuICAgIHZhbHZlVGllcjogMSxcbiAgICBwYXVzZWQ6IGZhbHNlLFxuICAgIHBsYXllcjogeyB4OiAxODAsIHk6IDM0MCwgdng6IDAsIHZ5OiAwIH0sXG4gIH0sXG5cbiAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghcGhhc2VyR2FtZSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZUdhbWUgPSBwaGFzZXJHYW1lLnNjZW5lLmdldFNjZW5lKCdHYW1lU2NlbmUnKSBhcyBHYW1lU2NlbmUgfCBudWxsO1xuICAgIGlmIChhY3RpdmVHYW1lICYmIGFjdGl2ZUdhbWUuc2NlbmUuaXNBY3RpdmUoKSkge1xuICAgICAgY29uc3Qgc3RlcCA9IDEgLyA2MDtcbiAgICAgIGxldCByZW1haW5pbmcgPSBNYXRoLm1heCgwLCBzZWNvbmRzKTtcbiAgICAgIHdoaWxlIChyZW1haW5pbmcgPiAxZS02KSB7XG4gICAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oc3RlcCwgcmVtYWluaW5nKTtcbiAgICAgICAgYWN0aXZlR2FtZS5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICAgIHJlbWFpbmluZyAtPSBkdDtcbiAgICAgIH1cbiAgICB9XG4gIH0sXG5cbiAgcGF1c2UoKTogdm9pZCB7XG4gICAgY29uc3QgYWN0aXZlR2FtZSA9IHBoYXNlckdhbWU/LnNjZW5lLmdldFNjZW5lKCdHYW1lU2NlbmUnKSBhcyBHYW1lU2NlbmUgfCBudWxsO1xuICAgIGlmIChhY3RpdmVHYW1lICYmIGFjdGl2ZUdhbWUuc2NlbmUuaXNBY3RpdmUoKSkge1xuICAgICAgYWN0aXZlR2FtZS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgfVxuICB9LFxuXG4gIHJlc3VtZSgpOiB2b2lkIHtcbiAgICBjb25zdCBhY3RpdmVHYW1lID0gcGhhc2VyR2FtZT8uc2NlbmUuZ2V0U2NlbmUoJ0dhbWVTY2VuZScpIGFzIEdhbWVTY2VuZSB8IG51bGw7XG4gICAgaWYgKGFjdGl2ZUdhbWUgJiYgYWN0aXZlR2FtZS5zY2VuZS5pc0FjdGl2ZSgpKSB7XG4gICAgICBhY3RpdmVHYW1lLnNldFBhdXNlZChmYWxzZSk7XG4gICAgfVxuICB9LFxuXG4gIHNldElucHV0cyhpbnB1dHM6IFBhcnRpYWw8Q29udHJvbElucHV0cz4pOiB2b2lkIHtcbiAgICBjb25zdCBhY3RpdmVHYW1lID0gcGhhc2VyR2FtZT8uc2NlbmUuZ2V0U2NlbmUoJ0dhbWVTY2VuZScpIGFzIEdhbWVTY2VuZSB8IG51bGw7XG4gICAgaWYgKGFjdGl2ZUdhbWUgJiYgYWN0aXZlR2FtZS5zY2VuZS5pc0FjdGl2ZSgpKSB7XG4gICAgICBhY3RpdmVHYW1lLnNldFN5bnRoZXRpY0lucHV0cyhpbnB1dHMpO1xuICAgIH1cbiAgfSxcblxuICBzdGFydFJ1bigpOiB2b2lkIHtcbiAgICBjb25zdCB0aXRsZSA9IHBoYXNlckdhbWU/LnNjZW5lLmdldFNjZW5lKCdUaXRsZVNjZW5lJykgYXMgVGl0bGVTY2VuZSB8IG51bGw7XG4gICAgaWYgKHRpdGxlICYmIHRpdGxlLnNjZW5lLmlzQWN0aXZlKCkpIHtcbiAgICAgIHRpdGxlLmxhdW5jaEdhbWUoKTtcbiAgICB9XG4gIH0sXG5cbiAgcmVzdGFydCgpOiB2b2lkIHtcbiAgICBpZiAoIXBoYXNlckdhbWUpIHJldHVybjtcbiAgICBwaGFzZXJHYW1lLnNjZW5lLnN0YXJ0KCdHYW1lU2NlbmUnKTtcbiAgfSxcbn07XG5cbmV4cG9ydCBmdW5jdGlvbiB1cGRhdGVXaW5kb3dHYW1lU3RhdGUocGFydGlhbDogUGFydGlhbDxHYW1lSGFuZGxlWydzdGF0ZSddPik6IHZvaWQge1xuICBPYmplY3QuYXNzaWduKGdhbWVIYW5kbGUuc3RhdGUsIHBhcnRpYWwpO1xufVxuXG53aW5kb3cuZ2FtZSA9IGdhbWVIYW5kbGU7XG5cbmZ1bmN0aW9uIGJvb3RHYW1lKCk6IHZvaWQge1xuICBjb25zdCBjb250YWluZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jb250YWluZXInKSA/PyBkb2N1bWVudC5ib2R5O1xuXG4gIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6IGNvbnRhaW5lcixcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzIyMzA0MicsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiAoZ2FtZTogUGhhc2VyLkdhbWUpID0+IHtcbiAgICAgICAgZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWUpO1xuICAgICAgICBnYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB9KTtcbiAgICAgIH0sXG4gICAgfSxcbiAgICBzY2VuZTogW0Jvb3RTY2VuZSwgVGl0bGVTY2VuZSwgR2FtZVNjZW5lLCBSZXN1bHRTY2VuZV0sXG4gIH07XG5cbiAgcGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xufVxuXG5pZiAoZG9jdW1lbnQucmVhZHlTdGF0ZSA9PT0gJ2xvYWRpbmcnKSB7XG4gIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ0RPTUNvbnRlbnRMb2FkZWQnLCBib290R2FtZSwgeyBvbmNlOiB0cnVlIH0pO1xufSBlbHNlIHtcbiAgYm9vdEdhbWUoKTtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBoeWRyYXRlUHJvZ3Jlc3MgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0Jvb3RTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG4gICAgY29uc3QgYmFyVyA9IE1hdGgubWluKDM0MCwgd2lkdGggKiAwLjYpO1xuICAgIGNvbnN0IGJhclggPSB3aWR0aCAqIDAuNSAtIGJhclcgKiAwLjU7XG4gICAgY29uc3QgYmFyWSA9IGhlaWdodCAqIDAuNTI7XG5cbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgYmcuZmlsbFN0eWxlKDB4MWYyZDNkLCAxKS5maWxsUmVjdCgwLCAwLCB3aWR0aCwgaGVpZ2h0KTtcblxuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHdpZHRoICogMC41LCBoZWlnaHQgKiAwLjQyLCAnQUVSTyBUSEVSTUFMIFJBTExZJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICczMHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Y4ZTNiNScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgcHJvZ3Jlc3NCb3ggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHByb2dyZXNzQm94LmxpbmVTdHlsZSgyLCAweGQ4YTg1MiwgMC45KS5zdHJva2VSb3VuZGVkUmVjdChiYXJYLCBiYXJZLCBiYXJXLCAxNiwgOCk7XG4gICAgY29uc3QgcHJvZ3Jlc3NGaWxsID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIHRoaXMubG9hZC5vbigncHJvZ3Jlc3MnLCAodmFsOiBudW1iZXIpID0+IHtcbiAgICAgIHByb2dyZXNzRmlsbC5jbGVhcigpO1xuICAgICAgcHJvZ3Jlc3NGaWxsLmZpbGxTdHlsZSgweGYyYjk0YiwgMSkuZmlsbFJvdW5kZWRSZWN0KGJhclggKyAyLCBiYXJZICsgMiwgKGJhclcgLSA0KSAqIHZhbCwgMTIsIDYpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5sb2FkLm9uY2UoJ2NvbXBsZXRlJywgKCkgPT4ge1xuICAgICAgdGl0bGUuZGVzdHJveSgpO1xuICAgICAgcHJvZ3Jlc3NCb3guZGVzdHJveSgpO1xuICAgICAgcHJvZ3Jlc3NGaWxsLmRlc3Ryb3koKTtcbiAgICAgIGJnLmRlc3Ryb3koKTtcbiAgICB9KTtcblxuICAgIC8vIFJhc3RlciBiYWNrZ3JvdW5kcyAmIHBhcmFsbGF4IGxheWVyc1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc2t5X2JhY2tkcm9wJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9za3lfYmFja2Ryb3AucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdmYXJfbW91bnRhaW5zJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9mYXJfbW91bnRhaW5zLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbWlkX2Nsb3VkcycsICdhc3NldHMvYmFja2dyb3VuZHMvbWlkX2Nsb3Vkcy5wbmcnKTtcblxuICAgIC8vIEZvcmVncm91bmQgc3ByaXRlc1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmFsbG9vbicsICdhc3NldHMvc3ByaXRlcy9iYWxsb29uLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbW91bnRhaW5fcGVhaycsICdhc3NldHMvc3ByaXRlcy9tb3VudGFpbl9wZWFrLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnaWNlX2FyY2gnLCAnYXNzZXRzL3Nwcml0ZXMvaWNlX2FyY2gucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdmdWVsX2NhbmlzdGVyJywgJ2Fzc2V0cy9zcHJpdGVzL2Z1ZWxfY2FuaXN0ZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd2YWx2ZV91cGdyYWRlJywgJ2Fzc2V0cy9zcHJpdGVzL3ZhbHZlX3VwZ3JhZGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjaGVja3BvaW50X2Jhbm5lcicsICdhc3NldHMvc3ByaXRlcy9jaGVja3BvaW50X2Jhbm5lci5wbmcnKTtcblxuICAgIC8vIEF1ZGlvXG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdiZ21fcmFsbHknLCAnYXNzZXRzL2F1ZGlvL2JnbV9yYWxseS5tcDMnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9idXJuZXInLCAnYXNzZXRzL2F1ZGlvL3NmeF9idXJuZXIud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfdmVudCcsICdhc3NldHMvYXVkaW8vc2Z4X3ZlbnQud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfd2FybmluZycsICdhc3NldHMvYXVkaW8vc2Z4X3dhcm5pbmcud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfd2luZCcsICdhc3NldHMvYXVkaW8vc2Z4X3dpbmQud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfY2hlY2twb2ludCcsICdhc3NldHMvYXVkaW8vc2Z4X2NoZWNrcG9pbnQud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfZnVlbCcsICdhc3NldHMvYXVkaW8vc2Z4X2Z1ZWwud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfdXBncmFkZScsICdhc3NldHMvYXVkaW8vc2Z4X3VwZ3JhZGUud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfY3Jhc2gnLCAnYXNzZXRzL2F1ZGlvL3NmeF9jcmFzaC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF92aWN0b3J5JywgJ2Fzc2V0cy9hdWRpby9zZnhfdmljdG9yeS53YXYnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5jcmVhdGVQYXJ0aWNsZVRleHR1cmVzKCk7XG4gICAgLy8gS2ljayBvZmYgbm9uLWJsb2NraW5nIHN0b3JhZ2UgaHlkcmF0aW9uXG4gICAgdm9pZCBoeWRyYXRlUHJvZ3Jlc3MoKTtcblxuICAgIC8vIEVuc3VyZSBvZmZsaW5lIE9GTCBmb250cyBhcmUgcmVhZHkgYmVmb3JlIGxhdW5jaGluZyBUaXRsZVNjZW5lXG4gICAgY29uc3QgZm9udHNSZWFkeSA9IGRvY3VtZW50LmZvbnRzPy5yZWFkeSA/PyBQcm9taXNlLnJlc29sdmUoKTtcbiAgICB2b2lkIFByb21pc2UucmFjZShbZm9udHNSZWFkeSwgbmV3IFByb21pc2UoKHIpID0+IHNldFRpbWVvdXQociwgODAwKSldKS50aGVuKCgpID0+IHtcbiAgICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1RpdGxlU2NlbmUnKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlUGFydGljbGVUZXh0dXJlcygpOiB2b2lkIHtcbiAgICAvLyBTb2Z0IGdsb3dpbmcgcmFkaWFsIGRvdCBmb3IgYnVybmVyIGZsYW1lcyAmIGxhbnRlcm4gZ2xvd1xuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2dsb3dfZG90JykpIHtcbiAgICAgIGNvbnN0IHRleCA9IHRoaXMudGV4dHVyZXMuY3JlYXRlQ2FudmFzKCdnbG93X2RvdCcsIDY0LCA2NCk7XG4gICAgICBpZiAodGV4KSB7XG4gICAgICAgIGNvbnN0IGN0eCA9IHRleC5nZXRDb250ZXh0KCk7XG4gICAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoMzIsIDMyLCAyLCAzMiwgMzIsIDMwKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LDI1NSwyMzAsMSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC40LCAncmdiYSgyNTUsMTkwLDgwLDAuODUpJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1NSwxMjAsMjAsMCknKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCA2NCwgNjQpO1xuICAgICAgICB0ZXgucmVmcmVzaCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENyaXNwIHNub3dmbGFrZSAvIGZyb3N0IHNwZWNrIGZvciBjb2xkIHN0b3JtIGZyb250c1xuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3Nub3dfZG90JykpIHtcbiAgICAgIGNvbnN0IHRleCA9IHRoaXMudGV4dHVyZXMuY3JlYXRlQ2FudmFzKCdzbm93X2RvdCcsIDE2LCAxNik7XG4gICAgICBpZiAodGV4KSB7XG4gICAgICAgIGNvbnN0IGN0eCA9IHRleC5nZXRDb250ZXh0KCk7XG4gICAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoOCwgOCwgMSwgOCwgOCwgNyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI0MCwyNTIsMjU1LDEpJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNiwgJ3JnYmEoMTcwLDIyOCwyNTUsMC43KScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgxNDAsMjEwLDI1NSwwKScpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIDE2LCAxNik7XG4gICAgICAgIHRleC5yZWZyZXNoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU29mdCBzdGVhbSBwdWZmIGZvciBwcmVzc3VyZSB2ZW50aW5nXG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnc3RlYW1fcHVmZicpKSB7XG4gICAgICBjb25zdCB0ZXggPSB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygnc3RlYW1fcHVmZicsIDMyLCAzMik7XG4gICAgICBpZiAodGV4KSB7XG4gICAgICAgIGNvbnN0IGN0eCA9IHRleC5nZXRDb250ZXh0KCk7XG4gICAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoMTYsIDE2LCAyLCAxNiwgMTYsIDE1KTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LDI1NSwyNTUsMC45KScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjY1LCAncmdiYSgyMTAsMjM1LDI0OCwwLjQ1KScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyMTAsMjM1LDI0OCwwKScpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIDMyLCAzMik7XG4gICAgICAgIHRleC5yZWZyZXNoKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBTYXZlZFByb2dyZXNzIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ2Flcm9fdGhlcm1hbF9yYWxseV9wcm9ncmVzc192MSc7XG5jb25zdCBtZW1vcnlTdG9yZSA9IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmc+KCk7XG5cbmNvbnN0IERFRkFVTFRfUFJPR1JFU1M6IFNhdmVkUHJvZ3Jlc3MgPSB7XG4gIGJlc3RTY29yZTogMCxcbiAgYmVzdFRpbWVTZWM6IG51bGwsXG4gIHZpY3RvcmllczogMCxcbn07XG5cbmxldCBjYWNoZWRQcm9ncmVzczogU2F2ZWRQcm9ncmVzcyA9IHsgLi4uREVGQVVMVF9QUk9HUkVTUyB9O1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0Q2FjaGVkUHJvZ3Jlc3MoKTogU2F2ZWRQcm9ncmVzcyB7XG4gIHJldHVybiB7IC4uLmNhY2hlZFByb2dyZXNzIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBoeWRyYXRlUHJvZ3Jlc3MoKTogUHJvbWlzZTxTYXZlZFByb2dyZXNzPiB7XG4gIHRyeSB7XG4gICAgY29uc3QgcGZTdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gICAgaWYgKHBmU3RvcmFnZSkge1xuICAgICAgY29uc3QgbG9hZGVkID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgcGZTdG9yYWdlLmdldDxTYXZlZFByb2dyZXNzPihTVE9SQUdFX0tFWSwgREVGQVVMVF9QUk9HUkVTUyksXG4gICAgICAgIG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDEyMDApKSxcbiAgICAgIF0pO1xuICAgICAgaWYgKGxvYWRlZCAmJiB0eXBlb2YgbG9hZGVkLmJlc3RTY29yZSA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgY2FjaGVkUHJvZ3Jlc3MgPSB7XG4gICAgICAgICAgYmVzdFNjb3JlOiBsb2FkZWQuYmVzdFNjb3JlLFxuICAgICAgICAgIGJlc3RUaW1lU2VjOiB0eXBlb2YgbG9hZGVkLmJlc3RUaW1lU2VjID09PSAnbnVtYmVyJyA/IGxvYWRlZC5iZXN0VGltZVNlYyA6IG51bGwsXG4gICAgICAgICAgdmljdG9yaWVzOiB0eXBlb2YgbG9hZGVkLnZpY3RvcmllcyA9PT0gJ251bWJlcicgPyBsb2FkZWQudmljdG9yaWVzIDogMCxcbiAgICAgICAgfTtcbiAgICAgICAgcmV0dXJuIHsgLi4uY2FjaGVkUHJvZ3Jlc3MgfTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcmF3ID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKFNUT1JBR0VfS0VZKSA/PyBtZW1vcnlTdG9yZS5nZXQoU1RPUkFHRV9LRVkpO1xuICAgICAgICBpZiAocmF3KSB7XG4gICAgICAgICAgY29uc3QgcGFyc2VkID0gSlNPTi5wYXJzZShyYXcpIGFzIFBhcnRpYWw8U2F2ZWRQcm9ncmVzcz47XG4gICAgICAgICAgY2FjaGVkUHJvZ3Jlc3MgPSB7XG4gICAgICAgICAgICBiZXN0U2NvcmU6IHR5cGVvZiBwYXJzZWQuYmVzdFNjb3JlID09PSAnbnVtYmVyJyA/IHBhcnNlZC5iZXN0U2NvcmUgOiAwLFxuICAgICAgICAgICAgYmVzdFRpbWVTZWM6IHR5cGVvZiBwYXJzZWQuYmVzdFRpbWVTZWMgPT09ICdudW1iZXInID8gcGFyc2VkLmJlc3RUaW1lU2VjIDogbnVsbCxcbiAgICAgICAgICAgIHZpY3RvcmllczogdHlwZW9mIHBhcnNlZC52aWN0b3JpZXMgPT09ICdudW1iZXInID8gcGFyc2VkLnZpY3RvcmllcyA6IDAsXG4gICAgICAgICAgfTtcbiAgICAgICAgfVxuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIGNvbnN0IHJhdyA9IG1lbW9yeVN0b3JlLmdldChTVE9SQUdFX0tFWSk7XG4gICAgICAgIGlmIChyYXcpIHtcbiAgICAgICAgICBjb25zdCBwYXJzZWQgPSBKU09OLnBhcnNlKHJhdykgYXMgUGFydGlhbDxTYXZlZFByb2dyZXNzPjtcbiAgICAgICAgICBjYWNoZWRQcm9ncmVzcyA9IHtcbiAgICAgICAgICAgIGJlc3RTY29yZTogdHlwZW9mIHBhcnNlZC5iZXN0U2NvcmUgPT09ICdudW1iZXInID8gcGFyc2VkLmJlc3RTY29yZSA6IDAsXG4gICAgICAgICAgICBiZXN0VGltZVNlYzogdHlwZW9mIHBhcnNlZC5iZXN0VGltZVNlYyA9PT0gJ251bWJlcicgPyBwYXJzZWQuYmVzdFRpbWVTZWMgOiBudWxsLFxuICAgICAgICAgICAgdmljdG9yaWVzOiB0eXBlb2YgcGFyc2VkLnZpY3RvcmllcyA9PT0gJ251bWJlcicgPyBwYXJzZWQudmljdG9yaWVzIDogMCxcbiAgICAgICAgICB9O1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBLZWVwIGRlZmF1bHQgcHJvZ3Jlc3Mgb24gc3RvcmFnZSBlcnJvclxuICB9XG4gIHJldHVybiB7IC4uLmNhY2hlZFByb2dyZXNzIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlUnVuUHJvZ3Jlc3MoXG4gIHNjb3JlOiBudW1iZXIsXG4gIGVsYXBzZWRTZWM6IG51bWJlcixcbiAgdmljdG9yeTogYm9vbGVhblxuKTogUHJvbWlzZTxTYXZlZFByb2dyZXNzPiB7XG4gIGNvbnN0IG5leHQ6IFNhdmVkUHJvZ3Jlc3MgPSB7XG4gICAgYmVzdFNjb3JlOiBNYXRoLm1heChjYWNoZWRQcm9ncmVzcy5iZXN0U2NvcmUsIE1hdGgucm91bmQoc2NvcmUpKSxcbiAgICBiZXN0VGltZVNlYzpcbiAgICAgIHZpY3RvcnkgJiYgKGNhY2hlZFByb2dyZXNzLmJlc3RUaW1lU2VjID09PSBudWxsIHx8IGVsYXBzZWRTZWMgPCBjYWNoZWRQcm9ncmVzcy5iZXN0VGltZVNlYylcbiAgICAgICAgPyBNYXRoLnJvdW5kKGVsYXBzZWRTZWMgKiAxMCkgLyAxMFxuICAgICAgICA6IGNhY2hlZFByb2dyZXNzLmJlc3RUaW1lU2VjLFxuICAgIHZpY3RvcmllczogY2FjaGVkUHJvZ3Jlc3MudmljdG9yaWVzICsgKHZpY3RvcnkgPyAxIDogMCksXG4gIH07XG4gIGNhY2hlZFByb2dyZXNzID0gbmV4dDtcblxuICB0cnkge1xuICAgIGNvbnN0IHBmU3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICAgIGlmIChwZlN0b3JhZ2UpIHtcbiAgICAgIGF3YWl0IHBmU3RvcmFnZS5zZXQoU1RPUkFHRV9LRVksIG5leHQpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkobmV4dCk7XG4gICAgICBtZW1vcnlTdG9yZS5zZXQoU1RPUkFHRV9LRVksIHNlcmlhbGl6ZWQpO1xuICAgICAgdHJ5IHtcbiAgICAgICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKFNUT1JBR0VfS0VZLCBzZXJpYWxpemVkKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBTYW5kYm94ZWQgaWZyYW1lIHdpdGhvdXQgcGlsbG93Zm9ydCBzdG9yYWdlXG4gICAgICB9XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgc3RvcmFnZSB3cml0ZSBlcnJvcnNcbiAgfVxuICByZXR1cm4geyAuLi5uZXh0IH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc1RvdWNoUHJpbWFyeSgpOiBib29sZWFuIHtcbiAgaWYgKHR5cGVvZiB3aW5kb3cgPT09ICd1bmRlZmluZWQnKSByZXR1cm4gZmFsc2U7XG4gIHJldHVybiAoXG4gICAgd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKT8ubWF0Y2hlcyB8fFxuICAgICdvbnRvdWNoc3RhcnQnIGluIHdpbmRvdyB8fFxuICAgIG5hdmlnYXRvci5tYXhUb3VjaFBvaW50cyA+IDBcbiAgKTtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBnZXRDYWNoZWRQcm9ncmVzcywgaXNUb3VjaFByaW1hcnkgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyB1cGRhdGVXaW5kb3dHYW1lU3RhdGUgfSBmcm9tICcuLi9tYWluJztcblxuZXhwb3J0IGNsYXNzIFRpdGxlU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNreVRpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBjbG91ZFRpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBtb3VudGFpblRpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBoZXJvQmFsbG9vbiE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBsYW50ZXJuR2xvdyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBidXJuZXJHbG93ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuXG4gIHByaXZhdGUgdWlDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHBhbmVsR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN1YnRpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxhd3NUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY29udHJvbHNUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYmVzdFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdGFydEJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgc3RhcnRCdG5HZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSBzdGFydGluZyA9IGZhbHNlO1xuICBwcml2YXRlIG9uUmVzaXplQm91bmQhOiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdUaXRsZVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFydGluZyA9IGZhbHNlO1xuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG5cbiAgICAvLyBMaXZlIGFuaW1hdGVkIHBhaW50ZWQgc3Rvcnlib29rIGFscGluZSBza3lzY2FwZVxuICAgIHRoaXMuc2t5VGlsZSA9IHRoaXMuYWRkLnRpbGVTcHJpdGUoMCwgMCwgMTI4MCwgNzIwLCAnc2t5X2JhY2tkcm9wJykuc2V0T3JpZ2luKDAsIDApO1xuICAgIHRoaXMuY2xvdWRUaWxlID0gdGhpcy5hZGQudGlsZVNwcml0ZSgwLCAwLCAxMjgwLCA3MjAsICdtaWRfY2xvdWRzJykuc2V0T3JpZ2luKDAsIDApLnNldEFscGhhKDAuOTIpO1xuICAgIHRoaXMubW91bnRhaW5UaWxlID0gdGhpcy5hZGQudGlsZVNwcml0ZSgwLCAwLCAxMjgwLCA3MjAsICdmYXJfbW91bnRhaW5zJykuc2V0T3JpZ2luKDAsIDApO1xuXG4gICAgLy8gSGVybyBob3QtYWlyIGJhbGxvb24gZHJpZnRpbmcgZ3JhY2VmdWxseSBpbiB0aGUgZm9yZWdyb3VuZFxuICAgIHRoaXMubGFudGVybkdsb3cgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdnbG93X2RvdCcpXG4gICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERClcbiAgICAgIC5zZXRBbHBoYSgwLjc1KVxuICAgICAgLnNldFNjYWxlKDEuMSk7XG4gICAgdGhpcy5idXJuZXJHbG93ID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnZ2xvd19kb3QnKVxuICAgICAgLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpXG4gICAgICAuc2V0QWxwaGEoMC4zNSlcbiAgICAgIC5zZXRTY2FsZSgxLjIpO1xuICAgIHRoaXMuaGVyb0JhbGxvb24gPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYmFsbG9vbicpLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAvLyBEaWVnZXRpYyBwYXJjaG1lbnQgJiBnaWxkZWQgYnJhc3MgdGl0bGUgY3Jlc3RcbiAgICB0aGlzLnVpQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDIwKTtcbiAgICB0aGlzLnBhbmVsR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnVpQ29udGFpbmVyLmFkZCh0aGlzLnBhbmVsR2Z4KTtcblxuICAgIHRoaXMudGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC05NiwgJ0FFUk8gVEhFUk1BTCBSQUxMWScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnNDJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmY0ZDQnLFxuICAgICAgICBzdHJva2U6ICcjMzIxYzBjJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA2LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuc3VidGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC00OCwgJ0FscGluZSBIb3QtQWlyIEJhbGxvb24gTmF2aWdhdGlvbiAmIEdhcyBMYXdzIFNpbScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiAnI2YyZDlhMicsXG4gICAgICAgIHN0cm9rZTogJyMyNDE0MGEnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5sYXdzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgMCxcbiAgICAgICAgLTYsXG4gICAgICAgIFwiQ2hhcmxlcydzIExhdyAoVlx1MjA4MS9UXHUyMDgxID0gVlx1MjA4Mi9UXHUyMDgyKTogSGVhdCBleHBhbmRzIGJhbGxvb24gdm9sdW1lIGZvciBsaWZ0LlxcbkdheS1MdXNzYWMncyBMYXcgKFBcdTIwODEvVFx1MjA4MSA9IFBcdTIwODIvVFx1MjA4Mik6IE92ZXJoZWF0aW5nIHNwaWtlcyByaWdpZCB0YW5rIHByZXNzdXJlIVwiLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgY29sb3I6ICcjZjllYmQwJyxcbiAgICAgICAgICBsaW5lU3BhY2luZzogNSxcbiAgICAgICAgfVxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgdG91Y2ggPSBpc1RvdWNoUHJpbWFyeSgpO1xuICAgIGNvbnN0IGNvbnRyb2xDb3B5ID0gdG91Y2hcbiAgICAgID8gJ0hvbGQgQlVSTiB0byBjbGltYiAgXHUwMEI3ICBWRU5UIHRvIGNvb2wgdGFuayAgXHUwMEI3ICBcdTI1QzAgXHUyNUI2IHRvIHRyaW0gd2luZCdcbiAgICAgIDogJ1NQQUNFIC8gVyAvIFVQOiBQdWxzZSBCdXJuZXIgIFx1MDBCNyAgUyAvIERPV046IFZlbnQgUHJlc3N1cmUgIFx1MDBCNyAgQSAvIEQ6IFdpbmQgVHJpbSc7XG5cbiAgICB0aGlzLmNvbnRyb2xzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCA0NCwgY29udHJvbENvcHksIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgY29sb3I6ICcjZmZlMjljJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyBMYXVuY2ggUmFsbHkgcHJpbWFyeSBDVEEgYnV0dG9uXG4gICAgdGhpcy5zdGFydEJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCA5OCk7XG4gICAgdGhpcy5zdGFydEJ0bkdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5kcmF3U3RhcnRCdXR0b24oZmFsc2UpO1xuXG4gICAgY29uc3Qgc3RhcnRMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnTEFVTkNIIFJBTExZJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjhlMycsXG4gICAgICAgIHN0cm9rZTogJyMzYTE3MDcnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5zdGFydEJ0bi5hZGQoW3RoaXMuc3RhcnRCdG5HZngsIHN0YXJ0TGFiZWxdKTtcbiAgICBjb25zdCBidG5IaXQgPSBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC0xMzAsIC0yOCwgMjYwLCA1Nik7XG4gICAgdGhpcy5zdGFydEJ0bi5zZXRJbnRlcmFjdGl2ZShidG5IaXQsIFBoYXNlci5HZW9tLlJlY3RhbmdsZS5Db250YWlucyk7XG4gICAgdGhpcy5zdGFydEJ0bi5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB0aGlzLmRyYXdTdGFydEJ1dHRvbih0cnVlKSk7XG4gICAgdGhpcy5zdGFydEJ0bi5vbigncG9pbnRlcm91dCcsICgpID0+IHRoaXMuZHJhd1N0YXJ0QnV0dG9uKGZhbHNlKSk7XG4gICAgdGhpcy5zdGFydEJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLmxhdW5jaEdhbWUoKSk7XG5cbiAgICBjb25zdCBwcm9ncmVzcyA9IGdldENhY2hlZFByb2dyZXNzKCk7XG4gICAgY29uc3QgYmVzdExpbmUgPVxuICAgICAgcHJvZ3Jlc3MuYmVzdFNjb3JlID4gMFxuICAgICAgICA/IGBCZXN0IFNjb3JlOiAke3Byb2dyZXNzLmJlc3RTY29yZX0ke3Byb2dyZXNzLmJlc3RUaW1lU2VjID8gYCAgXHUwMEI3ICBCZXN0IFRpbWU6ICR7cHJvZ3Jlc3MuYmVzdFRpbWVTZWMudG9GaXhlZCgxKX1zYCA6ICcnfWBcbiAgICAgICAgOiAnNCw4MDBtIEFscGluZSBDb3Vyc2UgXHUwMEI3IENvbGxlY3QgVmFsdmVzICYgRnVlbCBcdTAwQjcgQXZvaWQgUmVkbGluZSc7XG5cbiAgICB0aGlzLmJlc3RUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDE0NiwgYmVzdExpbmUsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjZTVkNWI1JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnVpQ29udGFpbmVyLmFkZChbXG4gICAgICB0aGlzLnRpdGxlVGV4dCxcbiAgICAgIHRoaXMuc3VidGl0bGVUZXh0LFxuICAgICAgdGhpcy5sYXdzVGV4dCxcbiAgICAgIHRoaXMuY29udHJvbHNUZXh0LFxuICAgICAgdGhpcy5zdGFydEJ0bixcbiAgICAgIHRoaXMuYmVzdFRleHQsXG4gICAgXSk7XG5cbiAgICAvLyBLZXlib2FyZCBsYXVuY2ggc2hvcnRjdXRzXG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tU1BBQ0UnLCAoKSA9PiB0aGlzLmxhdW5jaEdhbWUoKSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tRU5URVInLCAoKSA9PiB0aGlzLmxhdW5jaEdhbWUoKSk7XG5cbiAgICB0aGlzLm9uUmVzaXplQm91bmQgPSAoc2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdGhpcy5hcHBseUxheW91dChzaXplLndpZHRoLCBzaXplLmhlaWdodCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKFBoYXNlci5TY2VuZXMuRXZlbnRzLlNIVVRET1dOLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYXBwbHlMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgdXBkYXRlV2luZG93R2FtZVN0YXRlKHtcbiAgICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICAgIHNjb3JlOiAwLFxuICAgICAgbGl2ZXM6IDEsXG4gICAgICBkaXN0YW5jZU06IDAsXG4gICAgICBmdWVsOiAxMDAsXG4gICAgICB0ZW1wRW52SzogMzUwLFxuICAgICAgdm9sdW1lTTM6IDExNyxcbiAgICAgIHByZXNzdXJlS1BhOiAxNTUsXG4gICAgICB2YWx2ZVRpZXI6IDEsXG4gICAgICBwYXVzZWQ6IGZhbHNlLFxuICAgICAgcGxheWVyOiB7IHg6IDE4MCwgeTogMzQwLCB2eDogMCwgdnk6IDAgfSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N0YXJ0QnV0dG9uKGhvdmVyOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuc3RhcnRCdG5HZng7XG4gICAgZy5jbGVhcigpO1xuICAgIGcuZmlsbFN0eWxlKGhvdmVyID8gMHhjODRiMWEgOiAweDllMzYxMiwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoLTEzMCwgLTI4LCAyNjAsIDU2LCAxNCk7XG4gICAgZy5saW5lU3R5bGUoMywgaG92ZXIgPyAweGZmZTg5ZSA6IDB4ZTRiMzU4LCAxKTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC0xMzAsIC0yOCwgMjYwLCA1NiwgMTQpO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUxheW91dCh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIFNjYWxlIHNlYW1sZXNzIDIwNDh4MTAyNCBza3lzY2FwZSBsYXllcnMgY2xlYW5seSB0byB2aWV3cG9ydFxuICAgIGNvbnN0IHNreVNjYWxlID0gTWF0aC5tYXgoaGVpZ2h0IC8gMTAyNCwgd2lkdGggLyAyMDQ4KTtcbiAgICB0aGlzLnNreVRpbGUuc2V0U2l6ZSh3aWR0aCwgaGVpZ2h0KS5zZXRUaWxlU2NhbGUoc2t5U2NhbGUsIHNreVNjYWxlKTtcblxuICAgIGNvbnN0IGNsb3VkU2NhbGUgPSBNYXRoLm1heChoZWlnaHQgLyAxMDI0LCAwLjQ1KTtcbiAgICB0aGlzLmNsb3VkVGlsZS5zZXRTaXplKHdpZHRoLCBoZWlnaHQpLnNldFRpbGVTY2FsZShjbG91ZFNjYWxlLCBjbG91ZFNjYWxlKTtcblxuICAgIGNvbnN0IG10blNjYWxlID0gTWF0aC5tYXgoaGVpZ2h0IC8gOTQwLCAwLjQ4KTtcbiAgICB0aGlzLm1vdW50YWluVGlsZS5zZXRQb3NpdGlvbigwLCAzNCkuc2V0U2l6ZSh3aWR0aCwgaGVpZ2h0KS5zZXRUaWxlU2NhbGUobXRuU2NhbGUsIG10blNjYWxlKTtcblxuICAgIGNvbnN0IGNvbXBhY3QgPSBoZWlnaHQgPCA0ODAgfHwgd2lkdGggPCA3NjA7XG4gICAgY29uc3QgdWlTY2FsZSA9IGNvbXBhY3QgPyBNYXRoLm1pbigwLjc2LCAoaGVpZ2h0IC0gMjgpIC8gMzQwKSA6IE1hdGgubWluKDEsICh3aWR0aCAtIDQwKSAvIDcyMCk7XG4gICAgY29uc3QgYmFsbG9vblNjYWxlID0gTWF0aC5taW4oMC42MiwgKGhlaWdodCAqIDAuNDgpIC8gNTEyKTtcbiAgICB0aGlzLmhlcm9CYWxsb29uLnNldFNjYWxlKGJhbGxvb25TY2FsZSk7XG5cbiAgICAvLyBQb3NpdGlvbiBiYWxsb29uIG9uIGxlZnQgdGhpcmQgYW5kIHRpdGxlIHBsYXF1ZSBzbGlnaHRseSByaWdodCBvZiBjZW50ZXIgb24gd2lkZSBzY3JlZW5zXG4gICAgY29uc3QgYmFsbG9vblggPSBjb21wYWN0ID8gd2lkdGggKiAwLjE0IDogd2lkdGggKiAwLjE4O1xuICAgIGNvbnN0IGJhbGxvb25ZID0gaGVpZ2h0ICogMC40ODtcbiAgICB0aGlzLmhlcm9CYWxsb29uLnNldFBvc2l0aW9uKGJhbGxvb25YLCBiYWxsb29uWSk7XG5cbiAgICBjb25zdCBwbGFxdWVYID0gY29tcGFjdCA/IHdpZHRoICogMC41NiA6IHdpZHRoICogMC41NjtcbiAgICBjb25zdCBwbGFxdWVZID0gaGVpZ2h0ICogMC41O1xuICAgIHRoaXMudWlDb250YWluZXIuc2V0UG9zaXRpb24ocGxhcXVlWCwgcGxhcXVlWSkuc2V0U2NhbGUoTWF0aC5tYXgoMC41OCwgdWlTY2FsZSkpO1xuXG4gICAgLy8gUmVkcmF3IHN0b3J5Ym9vayBicmFzcy9tYWhvZ2FueSB0aXRsZSBwbGFxdWVcbiAgICBjb25zdCBnID0gdGhpcy5wYW5lbEdmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgZy5maWxsU3R5bGUoMHgyMzE1MGMsIDAuODQpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC0zMTAsIC0xNDAsIDYyMCwgMzE0LCAyMCk7XG4gICAgZy5saW5lU3R5bGUoMywgMHhkYmE5NTIsIDAuOTYpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoLTMxMCwgLTE0MCwgNjIwLCAzMTQsIDIwKTtcbiAgICBnLmxpbmVTdHlsZSgxLjUsIDB4N2E1MTIzLCAwLjkpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoLTMwMCwgLTEzMCwgNjAwLCAyOTQsIDE1KTtcbiAgfVxuXG4gIHB1YmxpYyBsYXVuY2hHYW1lKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXJ0aW5nKSByZXR1cm47XG4gICAgdGhpcy5zdGFydGluZyA9IHRydWU7XG4gICAgdGhpcy5zY2VuZS5zdGFydCgnR2FtZVNjZW5lJyk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhIC8gMTAwMCk7XG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuXG4gICAgLy8gR2VudGxlIHN0b3J5Ym9vayBza3kgcGFyYWxsYXggZHJpZnRcbiAgICB0aGlzLnNreVRpbGUudGlsZVBvc2l0aW9uWCArPSA2ICogZHQ7XG4gICAgdGhpcy5jbG91ZFRpbGUudGlsZVBvc2l0aW9uWCArPSAyNCAqIGR0O1xuICAgIHRoaXMubW91bnRhaW5UaWxlLnRpbGVQb3NpdGlvblggKz0gMTQgKiBkdDtcblxuICAgIC8vIEJ1b3lhbnQgaGVybyBiYWxsb29uIGJvYmJpbmcgKyBsYW50ZXJuIGZsaWNrZXJcbiAgICBjb25zdCBiYXNlWSA9IHRoaXMuc2NhbGUuaGVpZ2h0ICogMC40ODtcbiAgICBjb25zdCBib2JZID0gYmFzZVkgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxLjYpICogMTQ7XG4gICAgdGhpcy5oZXJvQmFsbG9vbi55ID0gYm9iWTtcbiAgICB0aGlzLmhlcm9CYWxsb29uLnJvdGF0aW9uID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMS4xKSAqIDAuMDM7XG5cbiAgICBjb25zdCBzID0gdGhpcy5oZXJvQmFsbG9vbi5zY2FsZVk7XG4gICAgdGhpcy5sYW50ZXJuR2xvdy5zZXRQb3NpdGlvbih0aGlzLmhlcm9CYWxsb29uLnggKyA1NiAqIHMsIGJvYlkgKyAxOTUgKiBzKTtcbiAgICB0aGlzLmxhbnRlcm5HbG93LnNldEFscGhhKDAuNTUgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA3LjUpICogMC4xOCk7XG5cbiAgICAvLyBQZXJpb2RpYyB3YXJtIGJ1cm5lciBwdWxzZSBvbiB0aXRsZSBzY3JlZW5cbiAgICBjb25zdCBwdWxzZSA9IE1hdGgubWF4KDAsIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIuMSAtIDAuNSkpO1xuICAgIHRoaXMuYnVybmVyR2xvdy5zZXRQb3NpdGlvbih0aGlzLmhlcm9CYWxsb29uLngsIGJvYlkgKyAxMTUgKiBzKTtcbiAgICB0aGlzLmJ1cm5lckdsb3cuc2V0QWxwaGEocHVsc2UgKiAwLjY1KTtcbiAgICB0aGlzLmJ1cm5lckdsb3cuc2V0U2NhbGUoMC45ICsgcHVsc2UgKiAwLjU1KTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB0eXBlIHsgQ29udHJvbElucHV0cywgQ291cnNlRGF0YSwgRmFpbHVyZVJlYXNvbiwgR2FzUGh5c2ljc1N0YXRlLCBSdW5SZXN1bHQgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQge1xuICBQX1JFRExJTkVfS1BBLFxuICBQX1dBUk5fS1BBLFxuICBWX05FVVRSQUwsXG4gIFdPUkxEX0hFSUdIVCxcbiAgY3JlYXRlSW5pdGlhbFBoeXNpY3NTdGF0ZSxcbiAgc3RlcEdhc1BoeXNpY3MsXG59IGZyb20gJy4uL3BoeXNpY3MnO1xuaW1wb3J0IHsgYnVpbGRSYWxseUNvdXJzZSB9IGZyb20gJy4uL2NvdXJzZSc7XG5pbXBvcnQgeyBCcmFzc0h1ZCB9IGZyb20gJy4uL2h1ZCc7XG5pbXBvcnQgeyBSYWxseUF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgc2F2ZVJ1blByb2dyZXNzIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgdXBkYXRlV2luZG93R2FtZVN0YXRlIH0gZnJvbSAnLi4vbWFpbic7XG5cbmludGVyZmFjZSBQaWNrdXBWaXN1YWwge1xuICBkZWZJbmRleDogbnVtYmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgZ2xvdzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBiYXNlWTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQ2hlY2twb2ludFZpc3VhbCB7XG4gIGRlZkluZGV4OiBudW1iZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBsYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG59XG5cbmV4cG9ydCBjbGFzcyBHYW1lU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGNvdXJzZSE6IENvdXJzZURhdGE7XG4gIHByaXZhdGUgcGh5cyE6IEdhc1BoeXNpY3NTdGF0ZTtcbiAgcHJpdmF0ZSBodWQhOiBCcmFzc0h1ZDtcbiAgcHJpdmF0ZSBhdWRpbyE6IFJhbGx5QXVkaW87XG5cbiAgLy8gQmFja2dyb3VuZCBwYXJhbGxheCBsYXllcnMgKHNjcmVlbi1maXhlZCwgc2Nyb2xsZWQgYnkgd29ybGQgWClcbiAgcHJpdmF0ZSBza3lUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgY2xvdWRUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgbW91bnRhaW5UaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgY29sZFRpbnRPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcblxuICAvLyBXb3JsZC1zcGFjZSBlbnRpdGllc1xuICBwcml2YXRlIHdvcmxkQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB6b25lR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHdpbmRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZmluaXNoQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBiYWxsb29uU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGxhbnRlcm5HbG93ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJ1cm5lckZsYW1lITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHZlbnRTdGVhbSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcblxuICBwcml2YXRlIG9ic3RhY2xlU3ByaXRlczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcbiAgcHJpdmF0ZSBwaWNrdXBWaXN1YWxzOiBQaWNrdXBWaXN1YWxbXSA9IFtdO1xuICBwcml2YXRlIGNoZWNrcG9pbnRWaXN1YWxzOiBDaGVja3BvaW50VmlzdWFsW10gPSBbXTtcblxuICAvLyBXZWF0aGVyIHNwZWNrcyAoc2NyZWVuLXNwYWNlIHNub3cgJiB3aW5kIHN0cmVha3MpXG4gIHByaXZhdGUgd2VhdGhlclBhcnRpY2xlczogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgdng6IG51bWJlcjsgdnk6IG51bWJlcjsgc2l6ZTogbnVtYmVyIH1bXSA9IFtdO1xuXG4gIC8vIEtleWJvYXJkICYgb3ZlcnJpZGUgaW5wdXRzXG4gIHByaXZhdGUga2V5cyE6IHtcbiAgICBzcGFjZTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICB1cDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICB3OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGRvd246IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgczogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICB2OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGxlZnQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgYTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICByaWdodDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBkOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICB9O1xuICBwcml2YXRlIHN5bnRoZXRpY0lucHV0czogUGFydGlhbDxDb250cm9sSW5wdXRzPiA9IHt9O1xuXG4gIC8vIFBhdXNlIG92ZXJsYXlcbiAgcHJpdmF0ZSBwYXVzZU92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIGVuZGVkID0gZmFsc2U7XG5cbiAgLy8gUnVuIHRlbGVtZXRyeVxuICBwcml2YXRlIGVsYXBzZWRTZWMgPSAwO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBjaGVja3BvaW50c1Bhc3NlZCA9IDA7XG4gIHByaXZhdGUgcGVha1RlbXBLID0gMzUwO1xuICBwcml2YXRlIG1pblRlbXBLID0gMzUwO1xuICBwcml2YXRlIHBlYWtWb2x1bWVNMyA9IDExNztcbiAgcHJpdmF0ZSBwZWFrUHJlc3N1cmVLUGEgPSAxNTU7XG4gIHByaXZhdGUgbGFzdFpvbmVJZCA9ICcnO1xuICBwcml2YXRlIHdvcmxkU2NhbGUgPSAxO1xuICBwcml2YXRlIHdvcmxkT2Zmc2V0WSA9IDA7XG4gIHByaXZhdGUgY2FtZXJhWCA9IDA7XG5cbiAgcHJpdmF0ZSBvblJlc2l6ZUJvdW5kITogKHNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdHYW1lU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBhbGwgcGVyLXJ1biBmbGFncyAmIGFycmF5cyBjbGVhbmx5XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmVuZGVkID0gZmFsc2U7XG4gICAgdGhpcy5lbGFwc2VkU2VjID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmNoZWNrcG9pbnRzUGFzc2VkID0gMDtcbiAgICB0aGlzLmxhc3Rab25lSWQgPSAnJztcbiAgICB0aGlzLnN5bnRoZXRpY0lucHV0cyA9IHt9O1xuICAgIHRoaXMub2JzdGFjbGVTcHJpdGVzID0gW107XG4gICAgdGhpcy5waWNrdXBWaXN1YWxzID0gW107XG4gICAgdGhpcy5jaGVja3BvaW50VmlzdWFscyA9IFtdO1xuXG4gICAgdGhpcy5jb3Vyc2UgPSBidWlsZFJhbGx5Q291cnNlKCk7XG4gICAgdGhpcy5waHlzID0gY3JlYXRlSW5pdGlhbFBoeXNpY3NTdGF0ZSgpO1xuICAgIHRoaXMucGVha1RlbXBLID0gdGhpcy5waHlzLnRlbXBFbnZLO1xuICAgIHRoaXMubWluVGVtcEsgPSB0aGlzLnBoeXMudGVtcEVudks7XG4gICAgdGhpcy5wZWFrVm9sdW1lTTMgPSB0aGlzLnBoeXMudm9sdW1lTTM7XG4gICAgdGhpcy5wZWFrUHJlc3N1cmVLUGEgPSB0aGlzLnBoeXMucHJlc3N1cmVLUGE7XG5cbiAgICAvLyBBdWRpb1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgUmFsbHlBdWRpbyh0aGlzKTtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG5cbiAgICAvLyBTY3JlZW4tZml4ZWQgcGFyYWxsYXggc2t5c2NhcGVcbiAgICB0aGlzLnNreVRpbGUgPSB0aGlzLmFkZC50aWxlU3ByaXRlKDAsIDAsIDEyODAsIDcyMCwgJ3NreV9iYWNrZHJvcCcpLnNldE9yaWdpbigwLCAwKS5zZXREZXB0aCgwKTtcbiAgICB0aGlzLmNsb3VkVGlsZSA9IHRoaXMuYWRkLnRpbGVTcHJpdGUoMCwgMCwgMTI4MCwgNzIwLCAnbWlkX2Nsb3VkcycpLnNldE9yaWdpbigwLCAwKS5zZXRBbHBoYSgwLjkpLnNldERlcHRoKDEpO1xuICAgIHRoaXMubW91bnRhaW5UaWxlID0gdGhpcy5hZGQudGlsZVNwcml0ZSgwLCAwLCAxMjgwLCA3MjAsICdmYXJfbW91bnRhaW5zJykuc2V0T3JpZ2luKDAsIDApLnNldERlcHRoKDIpO1xuXG4gICAgLy8gV29ybGQgY29udGFpbmVyIHNjYWxlZCB0byB2aWV3cG9ydCBoZWlnaHQgKHZpcnR1YWwgd29ybGRIZWlnaHQgPSA3MjApXG4gICAgdGhpcy53b3JsZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxMCk7XG5cbiAgICAvLyBab25lIGF0bW9zcGhlcmUgdmlzdWFscyAoY29sZCBzdG9ybSBmcm9udHMgJiBnYWxlIHJpYmJvbnMpXG4gICAgdGhpcy56b25lR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZCh0aGlzLnpvbmVHZngpO1xuICAgIHRoaXMuZHJhd0NvdXJzZVpvbmVzKCk7XG5cbiAgICAvLyBCdWlsZCBvYnN0YWNsZXMgKHNub3ctY2FwcGVkIHBlYWtzICYgb3ZlcmhhbmdpbmcgaWNlIGFyY2hlcylcbiAgICBmb3IgKGNvbnN0IG9icyBvZiB0aGlzLmNvdXJzZS5vYnN0YWNsZXMpIHtcbiAgICAgIGlmIChvYnMua2luZCA9PT0gJ3BlYWsnKSB7XG4gICAgICAgIGNvbnN0IHNwciA9IHRoaXMuYWRkXG4gICAgICAgICAgLmltYWdlKG9icy54LCBXT1JMRF9IRUlHSFQgKyAxNCwgJ21vdW50YWluX3BlYWsnKVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgICAgIC5zZXREaXNwbGF5U2l6ZShvYnMud2lkdGggKiAxLjI1LCBvYnMuaGVpZ2h0ICogMS4xNSk7XG4gICAgICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkKHNwcik7XG4gICAgICAgIHRoaXMub2JzdGFjbGVTcHJpdGVzLnB1c2goc3ByKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IHNwciA9IHRoaXMuYWRkXG4gICAgICAgICAgLmltYWdlKG9icy54LCAtMTIsICdpY2VfYXJjaCcpXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgICAgICAgLnNldERpc3BsYXlTaXplKG9icy53aWR0aCAqIDEuMjIsIG9icy5oZWlnaHQgKiAxLjIpO1xuICAgICAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZChzcHIpO1xuICAgICAgICB0aGlzLm9ic3RhY2xlU3ByaXRlcy5wdXNoKHNwcik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQnVpbGQgcmFsbHkgY2hlY2twb2ludHNcbiAgICB0aGlzLmNvdXJzZS5jaGVja3BvaW50cy5mb3JFYWNoKChjcCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBzcHIgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoY3AueCwgY3AueSwgJ2NoZWNrcG9pbnRfYmFubmVyJylcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNTUpXG4gICAgICAgIC5zZXRTY2FsZSgwLjQ4KTtcbiAgICAgIGNvbnN0IGxibCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGNwLngsIGNwLnkgLSAxMDgsIGBDSEVDS1BPSU5UICR7Y3AuaW5kZXh9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNmZmY0Y2YnLFxuICAgICAgICAgIHN0cm9rZTogJyMyYzE5MGInLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgdGhpcy53b3JsZENvbnRhaW5lci5hZGQoW3NwciwgbGJsXSk7XG4gICAgICB0aGlzLmNoZWNrcG9pbnRWaXN1YWxzLnB1c2goeyBkZWZJbmRleDogaWR4LCBzcHJpdGU6IHNwciwgbGFiZWw6IGxibCB9KTtcbiAgICB9KTtcblxuICAgIC8vIEJ1aWxkIGNvbGxlY3RpYmxlcyAoUHJvcGFuZSBDYW5pc3RlcnMgJiBVcGdyYWRlZCBCcmFzcyBWYWx2ZXMpXG4gICAgdGhpcy5jb3Vyc2UucGlja3Vwcy5mb3JFYWNoKChwLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGdsb3cgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UocC54LCBwLnksICdnbG93X2RvdCcpXG4gICAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKVxuICAgICAgICAuc2V0QWxwaGEocC5raW5kID09PSAndmFsdmUnID8gMC42NSA6IDAuNDUpXG4gICAgICAgIC5zZXRTY2FsZShwLmtpbmQgPT09ICd2YWx2ZScgPyAxLjQ1IDogMS4xNSk7XG4gICAgICBjb25zdCBzcHIgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UocC54LCBwLnksIHAua2luZCA9PT0gJ3ZhbHZlJyA/ICd2YWx2ZV91cGdyYWRlJyA6ICdmdWVsX2NhbmlzdGVyJylcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXRTY2FsZShwLmtpbmQgPT09ICd2YWx2ZScgPyAwLjI4IDogMC4zNCk7XG4gICAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZChbZ2xvdywgc3ByXSk7XG4gICAgICB0aGlzLnBpY2t1cFZpc3VhbHMucHVzaCh7IGRlZkluZGV4OiBpZHgsIHNwcml0ZTogc3ByLCBnbG93LCBiYXNlWTogcC55IH0pO1xuICAgIH0pO1xuXG4gICAgLy8gQnVpbGQgUmFsbHkgRmluaXNoIEJhbm5lciBBcmNoXG4gICAgdGhpcy5maW5pc2hDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIodGhpcy5jb3Vyc2UuZmluaXNoWCwgMCk7XG4gICAgY29uc3QgZmluR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAvLyBUd2luIHRpbWJlciAmIGJyYXNzIGZpbmlzaCBweWxvbnMgc3Bhbm5pbmcgdGhlIHNreVxuICAgIGZpbkdmeC5maWxsU3R5bGUoMHg1YzM2MWEsIDEpO1xuICAgIGZpbkdmeC5maWxsUmVjdCgtMTYsIDQwLCAxNCwgV09STERfSEVJR0hUIC0gNDApO1xuICAgIGZpbkdmeC5maWxsUmVjdCgxMDIsIDQwLCAxNCwgV09STERfSEVJR0hUIC0gNDApO1xuICAgIGZpbkdmeC5saW5lU3R5bGUoMywgMHhmMmMyNWIsIDEpO1xuICAgIGZpbkdmeC5zdHJva2VSZWN0KC0xNiwgNDAsIDE0LCBXT1JMRF9IRUlHSFQgLSA0MCk7XG4gICAgZmluR2Z4LnN0cm9rZVJlY3QoMTAyLCA0MCwgMTQsIFdPUkxEX0hFSUdIVCAtIDQwKTtcbiAgICAvLyBDaGVja2VyZWQgY3JpbXNvbiAmIGdvbGQgb3ZlcmhlYWQgZmluaXNoIGJhbm5lclxuICAgIGZpbkdmeC5maWxsU3R5bGUoMHhhODJhMWUsIDEpO1xuICAgIGZpbkdmeC5maWxsUm91bmRlZFJlY3QoLTI4LCA3MCwgMTU2LCA1NCwgMTApO1xuICAgIGZpbkdmeC5saW5lU3R5bGUoMywgMHhmZmQ5N2QsIDEpO1xuICAgIGZpbkdmeC5zdHJva2VSb3VuZGVkUmVjdCgtMjgsIDcwLCAxNTYsIDU0LCAxMCk7XG4gICAgY29uc3QgZmluVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDUwLCA5NywgJ1JBTExZIEZJTklTSCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmY2ZGEnLFxuICAgICAgICBzdHJva2U6ICcjMzUxNDA4JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmZpbmlzaENvbnRhaW5lci5hZGQoW2ZpbkdmeCwgZmluVHh0XSk7XG4gICAgdGhpcy53b3JsZENvbnRhaW5lci5hZGQodGhpcy5maW5pc2hDb250YWluZXIpO1xuXG4gICAgLy8gUGxheWVyIEhvdC1BaXIgQmFsbG9vbiArIHdhcm0gbGFudGVybiBnbG93ICsgYnVybmVyIGZsYW1lICsgc3RlYW0gdmVudFxuICAgIHRoaXMubGFudGVybkdsb3cgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHRoaXMucGh5cy54LCB0aGlzLnBoeXMueSwgJ2dsb3dfZG90JylcbiAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKVxuICAgICAgLnNldEFscGhhKDAuNilcbiAgICAgIC5zZXRTY2FsZSgwLjg1KTtcbiAgICB0aGlzLmJ1cm5lckZsYW1lID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSh0aGlzLnBoeXMueCwgdGhpcy5waHlzLnksICdnbG93X2RvdCcpXG4gICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERClcbiAgICAgIC5zZXRBbHBoYSgwKVxuICAgICAgLnNldFNjYWxlKDAuOTUpO1xuICAgIHRoaXMudmVudFN0ZWFtID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSh0aGlzLnBoeXMueCwgdGhpcy5waHlzLnksICdzdGVhbV9wdWZmJylcbiAgICAgIC5zZXRBbHBoYSgwKVxuICAgICAgLnNldFNjYWxlKDEuMSk7XG4gICAgdGhpcy5iYWxsb29uU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSh0aGlzLnBoeXMueCwgdGhpcy5waHlzLnksICdiYWxsb29uJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0U2NhbGUoMC4zMik7XG4gICAgdGhpcy53b3JsZENvbnRhaW5lci5hZGQoW3RoaXMubGFudGVybkdsb3csIHRoaXMuYnVybmVyRmxhbWUsIHRoaXMudmVudFN0ZWFtLCB0aGlzLmJhbGxvb25TcHJpdGVdKTtcblxuICAgIC8vIFNjcmVlbi1zcGFjZSBjb2xkIGZyb250IHRpbnQgJiBkeW5hbWljIHdpbmQvc25vdyBzdHJlYWtzXG4gICAgdGhpcy5jb2xkVGludE92ZXJsYXkgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCAxMjgwLCA3MjAsIDB4M2I4Y2M0LCAwKVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldERlcHRoKDI1KTtcbiAgICB0aGlzLndpbmRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDI2KTtcblxuICAgIC8vIFNlZWQgYW1iaWVudCB3ZWF0aGVyIHBhcnRpY2xlc1xuICAgIHRoaXMud2VhdGhlclBhcnRpY2xlcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDI7IGkrKykge1xuICAgICAgdGhpcy53ZWF0aGVyUGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpICogMTI4MCxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSAqIDcyMCxcbiAgICAgICAgdng6IC00MCAtIE1hdGgucmFuZG9tKCkgKiA1MCxcbiAgICAgICAgdnk6IDMwICsgTWF0aC5yYW5kb20oKSAqIDYwLFxuICAgICAgICBzaXplOiAyICsgTWF0aC5yYW5kb20oKSAqIDMsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBCcmFzcyBIVURcbiAgICB0aGlzLmh1ZCA9IG5ldyBCcmFzc0h1ZCh0aGlzLCB7XG4gICAgICBvblRvZ2dsZVBhdXNlOiAoKSA9PiB0aGlzLnRvZ2dsZVBhdXNlKCksXG4gICAgICBvblRvZ2dsZU11dGU6ICgpID0+IHtcbiAgICAgICAgY29uc3QgbSA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLmh1ZC5zZXRNdXRlZFZpc3VhbChtKTtcbiAgICAgIH0sXG4gICAgfSk7XG4gICAgdGhpcy5odWQuc2hvd0FsZXJ0KCdQVUxTRSBCVVJORVIgVE8gQ0xJTUIgXHUwMEI3IFdBVENIIFRBTksgUFJFU1NVUkUhJywgJyNmZmU4YTgnLCAzLjApO1xuXG4gICAgLy8gUGF1c2UgT3ZlcmxheSAoaGlkZGVuIGluaXRpYWxseSlcbiAgICB0aGlzLmNyZWF0ZVBhdXNlT3ZlcmxheSgpO1xuXG4gICAgLy8gS2V5Ym9hcmQgYmluZGluZ3NcbiAgICBjb25zdCBrYiA9IHRoaXMuaW5wdXQua2V5Ym9hcmQhO1xuICAgIHRoaXMua2V5cyA9IHtcbiAgICAgIHNwYWNlOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlNQQUNFKSxcbiAgICAgIHVwOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlVQKSxcbiAgICAgIHc6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVyksXG4gICAgICBkb3duOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkRPV04pLFxuICAgICAgczoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TKSxcbiAgICAgIHY6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuViksXG4gICAgICBsZWZ0OiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkxFRlQpLFxuICAgICAgYToga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5BKSxcbiAgICAgIHJpZ2h0OiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlJJR0hUKSxcbiAgICAgIGQ6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRCksXG4gICAgfTtcblxuICAgIGtiLm9uKCdrZXlkb3duLVAnLCAoKSA9PiB0aGlzLnRvZ2dsZVBhdXNlKCkpO1xuICAgIGtiLm9uKCdrZXlkb3duLUVTQycsICgpID0+IHRoaXMudG9nZ2xlUGF1c2UoKSk7XG4gICAga2Iub24oJ2tleWRvd24tTScsICgpID0+IHtcbiAgICAgIGNvbnN0IG0gPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuaHVkLnNldE11dGVkVmlzdWFsKG0pO1xuICAgIH0pO1xuXG4gICAgLy8gUmVzaXplIGxpc3RlbmVyIHdpdGggY2xlYW4gc2h1dGRvd24gdW5zdWJzY3JpYmVcbiAgICB0aGlzLm9uUmVzaXplQm91bmQgPSAoc2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdGhpcy5hcHBseUxheW91dChzaXplLndpZHRoLCBzaXplLmhlaWdodCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKFBoYXNlci5TY2VuZXMuRXZlbnRzLlNIVVRET1dOLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICAgIHRoaXMuYXVkaW8uZGVzdHJveSgpO1xuICAgICAgdGhpcy5odWQuZGVzdHJveSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5hcHBseUxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5zeW5jV29ybGRWaXN1YWxzKDAuMDE2KTtcbiAgICB0aGlzLnB1Ymxpc2hTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q291cnNlWm9uZXMoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuem9uZUdmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCB6IG9mIHRoaXMuY291cnNlLnpvbmVzKSB7XG4gICAgICBjb25zdCB3ID0gei54RW5kIC0gei54U3RhcnQ7XG4gICAgICBpZiAoei5raW5kID09PSAnY29sZF9mcm9udCcpIHtcbiAgICAgICAgLy8gSWN5IHRyYW5zbHVjZW50IGdsYWNpYWwgZG93bmRyYWZ0IGNvbHVtblxuICAgICAgICBnLmZpbGxTdHlsZSgweDUyYjZlYywgMC4xNik7XG4gICAgICAgIGcuZmlsbFJlY3Qoei54U3RhcnQsIDAsIHcsIFdPUkxEX0hFSUdIVCk7XG4gICAgICAgIGcubGluZVN0eWxlKDIsIDB4OWNlM2ZmLCAwLjMyKTtcbiAgICAgICAgZy5zdHJva2VSZWN0KHoueFN0YXJ0LCAwLCB3LCBXT1JMRF9IRUlHSFQpO1xuICAgICAgICAvLyBTdWJ0bGUgZG93bndhcmQgY2hldnJvbiBpbmRpY2F0b3JzXG4gICAgICAgIGcubGluZVN0eWxlKDIuNSwgMHhiOGVlZmYsIDAuMzQpO1xuICAgICAgICBmb3IgKGxldCB4ID0gei54U3RhcnQgKyA3MDsgeCA8IHoueEVuZCAtIDUwOyB4ICs9IDE0MCkge1xuICAgICAgICAgIGZvciAobGV0IHkgPSAxMzA7IHkgPCA1NjA7IHkgKz0gMTYwKSB7XG4gICAgICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICAgICAgZy5tb3ZlVG8oeCAtIDE0LCB5IC0gOCk7XG4gICAgICAgICAgICBnLmxpbmVUbyh4LCB5ICsgOCk7XG4gICAgICAgICAgICBnLmxpbmVUbyh4ICsgMTQsIHkgLSA4KTtcbiAgICAgICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gQWxwaW5lIEdhbGUgaG9yaXpvbnRhbCB3aW5kIGNvcnJpZG9yXG4gICAgICAgIGNvbnN0IGlzVGFpbCA9ICh6LndpbmRYID8/IDApID49IDA7XG4gICAgICAgIGcuZmlsbFN0eWxlKGlzVGFpbCA/IDB4NjJkOTliIDogMHhmNTlmNWIsIDAuMTApO1xuICAgICAgICBnLmZpbGxSZWN0KHoueFN0YXJ0LCA2MCwgdywgV09STERfSEVJR0hUIC0gMTIwKTtcbiAgICAgICAgZy5saW5lU3R5bGUoMiwgaXNUYWlsID8gMHg5ZGY1YzUgOiAweGZmYzY4ZiwgMC4zNSk7XG4gICAgICAgIGZvciAobGV0IHkgPSAxNDA7IHkgPCA1ODA7IHkgKz0gMTEwKSB7XG4gICAgICAgICAgZm9yIChsZXQgeCA9IHoueFN0YXJ0ICsgNDA7IHggPCB6LnhFbmQgLSA3MDsgeCArPSAxNTApIHtcbiAgICAgICAgICAgIGNvbnN0IGRpciA9IGlzVGFpbCA/IDEgOiAtMTtcbiAgICAgICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgICAgICBnLm1vdmVUbyh4LCB5KTtcbiAgICAgICAgICAgIGcubGluZVRvKHggKyA0OCAqIGRpciwgeSk7XG4gICAgICAgICAgICBnLmxpbmVUbyh4ICsgMzYgKiBkaXIsIHkgLSA3KTtcbiAgICAgICAgICAgIGcubW92ZVRvKHggKyA0OCAqIGRpciwgeSk7XG4gICAgICAgICAgICBnLmxpbmVUbyh4ICsgMzYgKiBkaXIsIHkgKyA3KTtcbiAgICAgICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlUGF1c2VPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMucGF1c2VPdmVybGF5ID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDgwKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICBjb25zdCBkaW1tZXIgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMCwgMjAwMCwgMTIwMCwgMHgxMDE4MjIsIDAuNjIpO1xuICAgIGNvbnN0IGJveCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgYm94LmZpbGxTdHlsZSgweDI4MTkwZSwgMC45NSkuZmlsbFJvdW5kZWRSZWN0KC0xNzAsIC0xMTAsIDM0MCwgMjIwLCAxNik7XG4gICAgYm94LmxpbmVTdHlsZSgzLCAweGRiYTk1MiwgMSkuc3Ryb2tlUm91bmRlZFJlY3QoLTE3MCwgLTExMCwgMzQwLCAyMjAsIDE2KTtcblxuICAgIGNvbnN0IGhlYWRlciA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtNjQsICdGTElHSFQgUEFVU0VEJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyOHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjRkNCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgcmVzdW1lQnRuID0gdGhpcy5tYWtlT3ZlcmxheUJ1dHRvbigwLCAtNCwgJ1JFU1VNRScsIDB4OWUzNjEyLCAoKSA9PiB0aGlzLnNldFBhdXNlZChmYWxzZSkpO1xuICAgIGNvbnN0IHJlc3RhcnRCdG4gPSB0aGlzLm1ha2VPdmVybGF5QnV0dG9uKDAsIDU4LCAnUkVTVEFSVCBSQUxMWScsIDB4M2IyYTFjLCAoKSA9PlxuICAgICAgdGhpcy5zY2VuZS5yZXN0YXJ0KClcbiAgICApO1xuXG4gICAgdGhpcy5wYXVzZU92ZXJsYXkuYWRkKFtkaW1tZXIsIGJveCwgaGVhZGVyLCByZXN1bWVCdG4sIHJlc3RhcnRCdG5dKTtcbiAgICB0aGlzLnBhdXNlT3ZlcmxheS5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIG1ha2VPdmVybGF5QnV0dG9uKFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICBmaWxsQ29sb3I6IG51bWJlcixcbiAgICBvbkNsaWNrOiAoKSA9PiB2b2lkXG4gICk6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIge1xuICAgIGNvbnN0IGMgPSB0aGlzLmFkZC5jb250YWluZXIoeCwgeSk7XG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGJnLmZpbGxTdHlsZShmaWxsQ29sb3IsIDEpLmZpbGxSb3VuZGVkUmVjdCgtMTA4LCAtMjIsIDIxNiwgNDQsIDEwKTtcbiAgICBiZy5saW5lU3R5bGUoMiwgMHhlMGIwNTUsIDEpLnN0cm9rZVJvdW5kZWRSZWN0KC0xMDgsIC0yMiwgMjE2LCA0NCwgMTApO1xuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBsYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmNGQ0JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgYy5hZGQoW2JnLCB0eHRdKTtcbiAgICBjLnNldEludGVyYWN0aXZlKG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoLTEwOCwgLTIyLCAyMTYsIDQ0KSwgUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zKTtcbiAgICBjLm9uKCdwb2ludGVyZG93bicsIG9uQ2xpY2spO1xuICAgIHJldHVybiBjO1xuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZChwOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZW5kZWQpIHJldHVybjtcbiAgICB0aGlzLnBhdXNlZCA9IHA7XG4gICAgdGhpcy5wYXVzZU92ZXJsYXkuc2V0VmlzaWJsZShwKTtcbiAgICBpZiAocCkge1xuICAgICAgdGhpcy5hdWRpby5zZXRCdXJuZXJBY3RpdmUoZmFsc2UpO1xuICAgIH1cbiAgICB0aGlzLnB1Ymxpc2hTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZVBhdXNlKCk6IHZvaWQge1xuICAgIHRoaXMuc2V0UGF1c2VkKCF0aGlzLnBhdXNlZCk7XG4gIH1cblxuICBwdWJsaWMgc2V0U3ludGhldGljSW5wdXRzKGlucHV0czogUGFydGlhbDxDb250cm9sSW5wdXRzPik6IHZvaWQge1xuICAgIHRoaXMuc3ludGhldGljSW5wdXRzID0geyAuLi50aGlzLnN5bnRoZXRpY0lucHV0cywgLi4uaW5wdXRzIH07XG4gIH1cblxuICBwcml2YXRlIGFwcGx5TGF5b3V0KHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc2t5U2NhbGUgPSBNYXRoLm1heChoZWlnaHQgLyAxMDI0LCB3aWR0aCAvIDIwNDgpO1xuICAgIHRoaXMuc2t5VGlsZS5zZXRTaXplKHdpZHRoLCBoZWlnaHQpLnNldFRpbGVTY2FsZShza3lTY2FsZSwgc2t5U2NhbGUpO1xuXG4gICAgY29uc3QgY2xvdWRTY2FsZSA9IE1hdGgubWF4KGhlaWdodCAvIDEwMjQsIDAuNDUpO1xuICAgIHRoaXMuY2xvdWRUaWxlLnNldFNpemUod2lkdGgsIGhlaWdodCkuc2V0VGlsZVNjYWxlKGNsb3VkU2NhbGUsIGNsb3VkU2NhbGUpO1xuXG4gICAgY29uc3QgbXRuU2NhbGUgPSBNYXRoLm1heChoZWlnaHQgLyA5NDAsIDAuNDgpO1xuICAgIHRoaXMubW91bnRhaW5UaWxlLnNldFBvc2l0aW9uKDAsIDM0KS5zZXRTaXplKHdpZHRoLCBoZWlnaHQpLnNldFRpbGVTY2FsZShtdG5TY2FsZSwgbXRuU2NhbGUpO1xuXG4gICAgdGhpcy5jb2xkVGludE92ZXJsYXkuc2V0U2l6ZSh3aWR0aCwgaGVpZ2h0KTtcblxuICAgIC8vIFNjYWxlIHZpcnR1YWwgNzIwcHggd29ybGQgaGVpZ2h0IHRvIGZpdCB2aWV3cG9ydCBjbGVhbmx5XG4gICAgdGhpcy53b3JsZFNjYWxlID0gaGVpZ2h0IC8gV09STERfSEVJR0hUO1xuICAgIHRoaXMud29ybGRPZmZzZXRZID0gMDtcbiAgICB0aGlzLndvcmxkQ29udGFpbmVyLnNldFNjYWxlKHRoaXMud29ybGRTY2FsZSk7XG5cbiAgICB0aGlzLmh1ZC5sYXlvdXQod2lkdGgsIGhlaWdodCk7XG4gICAgdGhpcy5wYXVzZU92ZXJsYXkuc2V0UG9zaXRpb24od2lkdGggKiAwLjUsIGhlaWdodCAqIDAuNSk7XG4gIH1cblxuICBwcml2YXRlIHNhbXBsZUlucHV0cygpOiBDb250cm9sSW5wdXRzIHtcbiAgICBsZXQgYnVybmVyID1cbiAgICAgIHRoaXMua2V5cy5zcGFjZS5pc0Rvd24gfHxcbiAgICAgIHRoaXMua2V5cy51cC5pc0Rvd24gfHxcbiAgICAgIHRoaXMua2V5cy53LmlzRG93biB8fFxuICAgICAgdGhpcy5odWQucG9pbnRlckJ1cm5lciB8fFxuICAgICAgQm9vbGVhbih0aGlzLnN5bnRoZXRpY0lucHV0cy5idXJuZXIpO1xuXG4gICAgbGV0IHZlbnQgPVxuICAgICAgdGhpcy5rZXlzLmRvd24uaXNEb3duIHx8XG4gICAgICB0aGlzLmtleXMucy5pc0Rvd24gfHxcbiAgICAgIHRoaXMua2V5cy52LmlzRG93biB8fFxuICAgICAgdGhpcy5odWQucG9pbnRlclZlbnQgfHxcbiAgICAgIEJvb2xlYW4odGhpcy5zeW50aGV0aWNJbnB1dHMudmVudCk7XG5cbiAgICBsZXQgdHJpbSA9IDA7XG4gICAgaWYgKHRoaXMua2V5cy5sZWZ0LmlzRG93biB8fCB0aGlzLmtleXMuYS5pc0Rvd24gfHwgdGhpcy5odWQucG9pbnRlclRyaW1MZWZ0KSB0cmltIC09IDE7XG4gICAgaWYgKHRoaXMua2V5cy5yaWdodC5pc0Rvd24gfHwgdGhpcy5rZXlzLmQuaXNEb3duIHx8IHRoaXMuaHVkLnBvaW50ZXJUcmltUmlnaHQpIHRyaW0gKz0gMTtcbiAgICBpZiAodHlwZW9mIHRoaXMuc3ludGhldGljSW5wdXRzLnRyaW0gPT09ICdudW1iZXInKSB0cmltID0gdGhpcy5zeW50aGV0aWNJbnB1dHMudHJpbTtcblxuICAgIC8vIEhhcmR3YXJlIGdhbWVwYWQgc3VwcG9ydFxuICAgIHRyeSB7XG4gICAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICAgIGlmIChwYWRzKSB7XG4gICAgICAgIGZvciAoY29uc3QgcGFkIG9mIHBhZHMpIHtcbiAgICAgICAgICBpZiAoIXBhZCkgY29udGludWU7XG4gICAgICAgICAgaWYgKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkIHx8IHBhZC5idXR0b25zWzddPy5wcmVzc2VkIHx8IHBhZC5idXR0b25zWzEyXT8ucHJlc3NlZCkge1xuICAgICAgICAgICAgYnVybmVyID0gdHJ1ZTtcbiAgICAgICAgICB9XG4gICAgICAgICAgaWYgKHBhZC5idXR0b25zWzFdPy5wcmVzc2VkIHx8IHBhZC5idXR0b25zWzZdPy5wcmVzc2VkIHx8IHBhZC5idXR0b25zWzEzXT8ucHJlc3NlZCkge1xuICAgICAgICAgICAgdmVudCA9IHRydWU7XG4gICAgICAgICAgfVxuICAgICAgICAgIGNvbnN0IGF4aXNYID0gcGFkLmF4ZXNbMF0gPz8gMDtcbiAgICAgICAgICBpZiAoTWF0aC5hYnMoYXhpc1gpID4gMC4yNSkgdHJpbSA9IE1hdGguc2lnbihheGlzWCk7XG4gICAgICAgICAgaWYgKHBhZC5idXR0b25zWzE0XT8ucHJlc3NlZCkgdHJpbSA9IC0xO1xuICAgICAgICAgIGlmIChwYWQuYnV0dG9uc1sxNV0/LnByZXNzZWQpIHRyaW0gPSAxO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgZ2FtZXBhZCBhY2Nlc3MgZXJyb3JzXG4gICAgfVxuXG4gICAgcmV0dXJuIHsgYnVybmVyLCB2ZW50LCB0cmltOiBQaGFzZXIuTWF0aC5DbGFtcCh0cmltLCAtMSwgMSkgfTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkIHx8IHRoaXMuZW5kZWQpIHJldHVybjtcblxuICAgIGNvbnN0IGlucHV0cyA9IHRoaXMuc2FtcGxlSW5wdXRzKCk7XG4gICAgY29uc3QgcHJldlZlbnQgPSB0aGlzLnBoeXMudmVudGluZztcblxuICAgIGNvbnN0IG91dGNvbWUgPSBzdGVwR2FzUGh5c2ljcyh0aGlzLnBoeXMsIGlucHV0cywgdGhpcy5jb3Vyc2Uuem9uZXMsIGR0KTtcbiAgICB0aGlzLmVsYXBzZWRTZWMgKz0gZHQ7XG5cbiAgICAvLyBUcmFjayB0ZWxlbWV0cnkgZm9yIENoZW1pc3RyeSBGbGlnaHQgTG9nXG4gICAgdGhpcy5wZWFrVGVtcEsgPSBNYXRoLm1heCh0aGlzLnBlYWtUZW1wSywgdGhpcy5waHlzLnRlbXBFbnZLKTtcbiAgICB0aGlzLm1pblRlbXBLID0gTWF0aC5taW4odGhpcy5taW5UZW1wSywgdGhpcy5waHlzLnRlbXBFbnZLKTtcbiAgICB0aGlzLnBlYWtWb2x1bWVNMyA9IE1hdGgubWF4KHRoaXMucGVha1ZvbHVtZU0zLCB0aGlzLnBoeXMudm9sdW1lTTMpO1xuICAgIHRoaXMucGVha1ByZXNzdXJlS1BhID0gTWF0aC5tYXgodGhpcy5wZWFrUHJlc3N1cmVLUGEsIHRoaXMucGh5cy5wcmVzc3VyZUtQYSk7XG5cbiAgICAvLyBEaXN0YW5jZSBzY29yZVxuICAgIGNvbnN0IGRpc3RhbmNlTSA9IE1hdGgubWF4KDAsICh0aGlzLnBoeXMueCAtIDE4MCkgLyB0aGlzLmNvdXJzZS5waXhlbHNQZXJNZXRlcik7XG4gICAgdGhpcy5zY29yZSA9IE1hdGgubWF4KHRoaXMuc2NvcmUsIE1hdGguZmxvb3IoZGlzdGFuY2VNICogMC41KSArIHRoaXMuY2hlY2twb2ludHNQYXNzZWQgKiAyNTApO1xuXG4gICAgLy8gWm9uZSBlbnRyeSBiYW5uZXIgbm90aWZpY2F0aW9uc1xuICAgIGxldCBhY3RpdmVab25lSWQgPSAnJztcbiAgICBmb3IgKGNvbnN0IHogb2YgdGhpcy5jb3Vyc2Uuem9uZXMpIHtcbiAgICAgIGlmICh0aGlzLnBoeXMueCA+PSB6LnhTdGFydCAmJiB0aGlzLnBoeXMueCA8PSB6LnhFbmQpIHtcbiAgICAgICAgYWN0aXZlWm9uZUlkID0gei5pZDtcbiAgICAgICAgaWYgKHRoaXMubGFzdFpvbmVJZCAhPT0gei5pZCkge1xuICAgICAgICAgIHRoaXMubGFzdFpvbmVJZCA9IHouaWQ7XG4gICAgICAgICAgaWYgKHoua2luZCA9PT0gJ2NvbGRfZnJvbnQnKSB7XG4gICAgICAgICAgICB0aGlzLmh1ZC5zaG93QWxlcnQoYFx1Mjc0NCAke3oubGFiZWx9ICgke3ouYW1iaWVudFRlbXBLfUspIFx1MjAxNCBFTlZFTE9QRSBDT09MSU5HIWAsICcjOWRlOGZmJywgMi40KTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgY29uc3QgYXJyb3cgPSAoei53aW5kWCA/PyAwKSA+IDAgPyAnXHUyNUI2XHUyNUI2JyA6ICdcdTI1QzBcdTI1QzAnO1xuICAgICAgICAgICAgdGhpcy5odWQuc2hvd0FsZXJ0KGAke2Fycm93fSAke3oubGFiZWx9IFx1MjAxNCBVU0UgVFJJTSFgLCAnI2ZmZTE5OScsIDIuMik7XG4gICAgICAgICAgfVxuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheU9uZVNob3QoJ3NmeF93aW5kJywgMC4zNSk7XG4gICAgICAgIH1cbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICghYWN0aXZlWm9uZUlkKSB0aGlzLmxhc3Rab25lSWQgPSAnJztcblxuICAgIC8vIEF1ZGlvIHVwZGF0ZXNcbiAgICB0aGlzLmF1ZGlvLnNldEJ1cm5lckFjdGl2ZSh0aGlzLnBoeXMuYnVybmVyT24pO1xuICAgIGlmICh0aGlzLnBoeXMudmVudGluZyAmJiAhcHJldlZlbnQpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheU9uZVNob3QoJ3NmeF92ZW50JywgMC40NSk7XG4gICAgfVxuICAgIGNvbnN0IHdhcm5SYXRpbyA9XG4gICAgICB0aGlzLnBoeXMucHJlc3N1cmVLUGEgPj0gUF9XQVJOX0tQQVxuICAgICAgICA/IFBoYXNlci5NYXRoLkNsYW1wKFxuICAgICAgICAgICAgKHRoaXMucGh5cy5wcmVzc3VyZUtQYSAtIFBfV0FSTl9LUEEpIC8gKFBfUkVETElORV9LUEEgLSBQX1dBUk5fS1BBKSxcbiAgICAgICAgICAgIDAuMDUsXG4gICAgICAgICAgICAxXG4gICAgICAgICAgKVxuICAgICAgICA6IDA7XG4gICAgdGhpcy5hdWRpby51cGRhdGUoZHQsIHdhcm5SYXRpbywgdGhpcy5waHlzLmluQ29sZEZyb250IHx8IE1hdGguYWJzKHRoaXMucGh5cy53aW5kWCkgPiAyMCk7XG5cbiAgICAvLyBDaGVjayBwaWNrdXBzIChGdWVsIGNhbmlzdGVycyAmIFZhbHZlIHVwZ3JhZGVzKVxuICAgIHRoaXMuY2hlY2tQaWNrdXBzKCk7XG5cbiAgICAvLyBDaGVjayByYWxseSBjaGVja3BvaW50c1xuICAgIHRoaXMuY2hlY2tDaGVja3BvaW50cygpO1xuXG4gICAgLy8gQ2hlY2sgZmFpbHVyZSBjb25kaXRpb25zXG4gICAgaWYgKG91dGNvbWUucnVwdHVyZWQpIHtcbiAgICAgIHRoaXMuZmluaXNoUnVuKCdydXB0dXJlJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChvdXRjb21lLm91dE9mRnVlbEFuZEdyb3VuZGVkKSB7XG4gICAgICB0aGlzLmZpbmlzaFJ1bignZnVlbCcpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodGhpcy5jaGVja09ic3RhY2xlQ29sbGlzaW9uKCkpIHtcbiAgICAgIHRoaXMuZmluaXNoUnVuKCdjb2xsaXNpb24nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBWaWN0b3J5IChGaW5pc2ggQmFubmVyIGNyb3NzZWQpXG4gICAgaWYgKHRoaXMucGh5cy54ID49IHRoaXMuY291cnNlLmZpbmlzaFgpIHtcbiAgICAgIHRoaXMuZmluaXNoUnVuKCd2aWN0b3J5Jyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jV29ybGRWaXN1YWxzKGR0KTtcbiAgICB0aGlzLmh1ZC51cGRhdGUodGhpcy5waHlzLCBkaXN0YW5jZU0sIHRoaXMuY291cnNlLnRvdGFsRGlzdGFuY2VNLCB0aGlzLnNjb3JlLCBkdCk7XG4gICAgdGhpcy5wdWJsaXNoU3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tQaWNrdXBzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgcHYgb2YgdGhpcy5waWNrdXBWaXN1YWxzKSB7XG4gICAgICBjb25zdCBkZWYgPSB0aGlzLmNvdXJzZS5waWNrdXBzW3B2LmRlZkluZGV4XTtcbiAgICAgIGlmIChkZWYuY29sbGVjdGVkKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGR4ID0gdGhpcy5waHlzLnggLSBkZWYueDtcbiAgICAgIGNvbnN0IGR5ID0gdGhpcy5waHlzLnkgLSBkZWYueTtcbiAgICAgIGlmIChkeCAqIGR4ICsgZHkgKiBkeSA8PSA3NiAqIDc2KSB7XG4gICAgICAgIGRlZi5jb2xsZWN0ZWQgPSB0cnVlO1xuICAgICAgICBwdi5zcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHB2Lmdsb3cuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAgICAgaWYgKGRlZi5raW5kID09PSAnZnVlbCcpIHtcbiAgICAgICAgICB0aGlzLnBoeXMuZnVlbCA9IE1hdGgubWluKDEwMCwgdGhpcy5waHlzLmZ1ZWwgKyAzMCk7XG4gICAgICAgICAgdGhpcy5zY29yZSArPSAxMDA7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5T25lU2hvdCgnc2Z4X2Z1ZWwnLCAwLjU1KTtcbiAgICAgICAgICB0aGlzLmh1ZC5zaG93QWxlcnQoJyszMCUgUFJPUEFORSBSRUZJTEwhJywgJyNmZmVhOWYnLCAxLjYpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMucGh5cy52YWx2ZVRpZXIgPSBNYXRoLm1heCh0aGlzLnBoeXMudmFsdmVUaWVyLCBkZWYudGllciA/PyB0aGlzLnBoeXMudmFsdmVUaWVyICsgMSk7XG4gICAgICAgICAgdGhpcy5zY29yZSArPSAzMDA7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5T25lU2hvdCgnc2Z4X3VwZ3JhZGUnLCAwLjY1KTtcbiAgICAgICAgICBjb25zdCByb21hbiA9IFsnSScsICdJSScsICdJSUknLCAnSVYnXVtNYXRoLm1pbigzLCB0aGlzLnBoeXMudmFsdmVUaWVyIC0gMSldO1xuICAgICAgICAgIHRoaXMuaHVkLnNob3dBbGVydChgVkFMVkUgVVBHUkFERUQgVE8gTWsuJHtyb21hbn0gXHUwMEI3IEhJR0hFUiBGVUVMIEVGRklDSUVOQ1khYCwgJyNmZmUyN2EnLCAyLjQpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjaGVja0NoZWNrcG9pbnRzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgY3Ygb2YgdGhpcy5jaGVja3BvaW50VmlzdWFscykge1xuICAgICAgY29uc3QgZGVmID0gdGhpcy5jb3Vyc2UuY2hlY2twb2ludHNbY3YuZGVmSW5kZXhdO1xuICAgICAgaWYgKGRlZi5wYXNzZWQpIGNvbnRpbnVlO1xuICAgICAgaWYgKHRoaXMucGh5cy54ID49IGRlZi54IC0gMTApIHtcbiAgICAgICAgZGVmLnBhc3NlZCA9IHRydWU7XG4gICAgICAgIGNvbnN0IGR5ID0gTWF0aC5hYnModGhpcy5waHlzLnkgLSBkZWYueSk7XG4gICAgICAgIGlmIChkeSA8PSAxNDApIHtcbiAgICAgICAgICB0aGlzLmNoZWNrcG9pbnRzUGFzc2VkICs9IDE7XG4gICAgICAgICAgdGhpcy5zY29yZSArPSAyNTA7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5T25lU2hvdCgnc2Z4X2NoZWNrcG9pbnQnLCAwLjYpO1xuICAgICAgICAgIGN2LnNwcml0ZS5zZXRUaW50KDB4ZmZlOTk5KTtcbiAgICAgICAgICBjdi5sYWJlbC5zZXRUZXh0KGBcdTI3MTMgQ0hFQ0tQT0lOVCAke2RlZi5pbmRleH1gKTtcbiAgICAgICAgICBjdi5sYWJlbC5zZXRDb2xvcignI2E3ZjdiNScpO1xuICAgICAgICAgIHRoaXMuaHVkLnNob3dBbGVydChgQ0hFQ0tQT0lOVCAke2RlZi5pbmRleH0gQ0xFQVJFRCBcdTAwQjcgKzI1MGAsICcjYjVmZmMyJywgMS44KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjdi5sYWJlbC5zZXRUZXh0KGBNSVNTRUQgQ1AgJHtkZWYuaW5kZXh9YCk7XG4gICAgICAgICAgY3YubGFiZWwuc2V0Q29sb3IoJyNkOWI4OWMnKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tPYnN0YWNsZUNvbGxpc2lvbigpOiBib29sZWFuIHtcbiAgICAvLyBDb3JlIGJhbGxvb24gc2lsaG91ZXR0ZSAoZm9yZ2l2aW5nIGluc2V0IGluc2lkZSBlbnZlbG9wZSArIGJhc2tldClcbiAgICBjb25zdCBieCA9IHRoaXMucGh5cy54O1xuICAgIGNvbnN0IGJ5ID0gdGhpcy5waHlzLnk7XG4gICAgY29uc3QgYlJhZFggPSAyNDtcbiAgICBjb25zdCBiUmFkWSA9IDQ0O1xuXG4gICAgZm9yIChjb25zdCBvYnMgb2YgdGhpcy5jb3Vyc2Uub2JzdGFjbGVzKSB7XG4gICAgICBpZiAoTWF0aC5hYnMoYnggLSBvYnMueCkgPiBvYnMud2lkdGggKiAwLjY1KSBjb250aW51ZTtcblxuICAgICAgaWYgKG9icy5raW5kID09PSAncGVhaycpIHtcbiAgICAgICAgLy8gVGFwZXJlZCB0cmlhbmdsZSBzaWxob3VldHRlIHJpc2luZyBmcm9tIFdPUkxEX0hFSUdIVFxuICAgICAgICBjb25zdCBwZWFrVG9wWSA9IFdPUkxEX0hFSUdIVCAtIG9icy5oZWlnaHQ7XG4gICAgICAgIGlmIChieSArIGJSYWRZID4gcGVha1RvcFkgKyAxOCkge1xuICAgICAgICAgIGNvbnN0IGRlcHRoUmF0aW8gPSBQaGFzZXIuTWF0aC5DbGFtcCgoYnkgKyBiUmFkWSAtIHBlYWtUb3BZKSAvIG9icy5oZWlnaHQsIDAsIDEpO1xuICAgICAgICAgIGNvbnN0IGhhbGZXaWR0aEF0WSA9IG9icy53aWR0aCAqIDAuNDQgKiBkZXB0aFJhdGlvO1xuICAgICAgICAgIGlmIChNYXRoLmFicyhieCAtIG9icy54KSA8IGhhbGZXaWR0aEF0WSArIGJSYWRYICogMC42NSkge1xuICAgICAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBPdmVyaGFuZ2luZyB0YXBlcmVkIGljZSBhcmNoIGhhbmdpbmcgZnJvbSB5ID0gMFxuICAgICAgICBjb25zdCBhcmNoQm90dG9tWSA9IG9icy5oZWlnaHQ7XG4gICAgICAgIGlmIChieSAtIGJSYWRZIDwgYXJjaEJvdHRvbVkgLSAxOCkge1xuICAgICAgICAgIGNvbnN0IGRlcHRoUmF0aW8gPSBQaGFzZXIuTWF0aC5DbGFtcCgoYXJjaEJvdHRvbVkgLSAoYnkgLSBiUmFkWSkpIC8gb2JzLmhlaWdodCwgMCwgMSk7XG4gICAgICAgICAgY29uc3QgaGFsZldpZHRoQXRZID0gb2JzLndpZHRoICogMC40NCAqIGRlcHRoUmF0aW87XG4gICAgICAgICAgaWYgKE1hdGguYWJzKGJ4IC0gb2JzLngpIDwgaGFsZldpZHRoQXRZICsgYlJhZFggKiAwLjY1KSB7XG4gICAgICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jV29ybGRWaXN1YWxzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBTbW9vdGggaG9yaXpvbnRhbCBjYW1lcmEgYW5jaG9yIChiYWxsb29uIHJpZGVzIGF0IH4yOCUgc2NyZWVuIHdpZHRoKVxuICAgIGNvbnN0IHZpZXdXID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCB2aWV3SCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGFuY2hvclNjcmVlblggPSB2aWV3VyAqIDAuMjg7XG4gICAgdGhpcy5jYW1lcmFYID0gdGhpcy5waHlzLnggLSBhbmNob3JTY3JlZW5YIC8gdGhpcy53b3JsZFNjYWxlO1xuICAgIHRoaXMud29ybGRDb250YWluZXIuc2V0UG9zaXRpb24oLXRoaXMuY2FtZXJhWCAqIHRoaXMud29ybGRTY2FsZSwgdGhpcy53b3JsZE9mZnNldFkpO1xuXG4gICAgLy8gUGFyYWxsYXggc2Nyb2xsaW5nIGRyaXZlbiBieSBjYW1lcmFYXG4gICAgdGhpcy5za3lUaWxlLnRpbGVQb3NpdGlvblggPSB0aGlzLmNhbWVyYVggKiAwLjA2O1xuICAgIHRoaXMuY2xvdWRUaWxlLnRpbGVQb3NpdGlvblggPSB0aGlzLmNhbWVyYVggKiAwLjIyICsgdGhpcy5lbGFwc2VkU2VjICogMTI7XG4gICAgdGhpcy5tb3VudGFpblRpbGUudGlsZVBvc2l0aW9uWCA9IHRoaXMuY2FtZXJhWCAqIDAuMTQ7XG5cbiAgICAvLyBCYWxsb29uIHZpc3VhbCBleHBhbnNpb24vY29udHJhY3Rpb24gdmlhIENoYXJsZXMncyBMYXcgKFYgLyBWX25ldXRyYWwpXG4gICAgY29uc3Qgdm9sU2NhbGVSYXRpbyA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMucGh5cy52b2x1bWVNMyAvIFZfTkVVVFJBTCwgMC44NSwgMS4xOCk7XG4gICAgY29uc3QgYmFzZVNwcml0ZVNjYWxlID0gMC4zMTtcbiAgICB0aGlzLmJhbGxvb25TcHJpdGUuc2V0UG9zaXRpb24odGhpcy5waHlzLngsIHRoaXMucGh5cy55KTtcbiAgICB0aGlzLmJhbGxvb25TcHJpdGUuc2V0U2NhbGUoYmFzZVNwcml0ZVNjYWxlICogdm9sU2NhbGVSYXRpbywgYmFzZVNwcml0ZVNjYWxlICogKDAuOTQgKyB2b2xTY2FsZVJhdGlvICogMC4wNikpO1xuICAgIGNvbnN0IHRhcmdldFJvdCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMucGh5cy50cmltSW5wdXQgKiAwLjA4ICsgdGhpcy5waHlzLndpbmRYICogMC4wMDA5LCAtMC4xNiwgMC4xNik7XG4gICAgdGhpcy5iYWxsb29uU3ByaXRlLnJvdGF0aW9uID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuYmFsbG9vblNwcml0ZS5yb3RhdGlvbiwgdGFyZ2V0Um90LCBNYXRoLm1pbigxLCBkdCAqIDgpKTtcblxuICAgIC8vIFdhcm0gZ2xvd2luZyBsYW50ZXJuIGJlc2lkZSB3aWNrZXIgYmFza2V0XG4gICAgdGhpcy5sYW50ZXJuR2xvdy5zZXRQb3NpdGlvbih0aGlzLnBoeXMueCArIDE4LCB0aGlzLnBoeXMueSArIDYyKTtcbiAgICB0aGlzLmxhbnRlcm5HbG93LnNldEFscGhhKDAuNTUgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRTZWMgKiA5KSAqIDAuMTYpO1xuXG4gICAgLy8gQnVybmVyIHJvYXIgZmxhbWUgZ2xvdyB1bmRlciBlbnZlbG9wZSBtb3V0aFxuICAgIHRoaXMuYnVybmVyRmxhbWUuc2V0UG9zaXRpb24odGhpcy5waHlzLngsIHRoaXMucGh5cy55ICsgMzQpO1xuICAgIGlmICh0aGlzLnBoeXMuYnVybmVyT24pIHtcbiAgICAgIHRoaXMuYnVybmVyRmxhbWUuc2V0QWxwaGEoMC44NSArIE1hdGgucmFuZG9tKCkgKiAwLjE1KTtcbiAgICAgIHRoaXMuYnVybmVyRmxhbWUuc2V0U2NhbGUoMS4xNSArIE1hdGgucmFuZG9tKCkgKiAwLjM1KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idXJuZXJGbGFtZS5zZXRBbHBoYShNYXRoLm1heCgwLCB0aGlzLmJ1cm5lckZsYW1lLmFscGhhIC0gZHQgKiA1KSk7XG4gICAgfVxuXG4gICAgLy8gVmVudCBzdGVhbSBwdWZmXG4gICAgdGhpcy52ZW50U3RlYW0uc2V0UG9zaXRpb24odGhpcy5waHlzLnggLSAxNiwgdGhpcy5waHlzLnkgKyA0Mik7XG4gICAgaWYgKHRoaXMucGh5cy52ZW50aW5nKSB7XG4gICAgICB0aGlzLnZlbnRTdGVhbS5zZXRBbHBoYSgwLjc1KTtcbiAgICAgIHRoaXMudmVudFN0ZWFtLnNldFNjYWxlKDEuMSArIE1hdGguc2luKHRoaXMuZWxhcHNlZFNlYyAqIDIyKSAqIDAuMjUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnZlbnRTdGVhbS5zZXRBbHBoYShNYXRoLm1heCgwLCB0aGlzLnZlbnRTdGVhbS5hbHBoYSAtIGR0ICogNSkpO1xuICAgIH1cblxuICAgIC8vIEdlbnRsZSBmbG9hdCBib2Igb24gcGlja3Vwc1xuICAgIGZvciAoY29uc3QgcHYgb2YgdGhpcy5waWNrdXBWaXN1YWxzKSB7XG4gICAgICBpZiAoIXB2LnNwcml0ZS52aXNpYmxlKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGJvYiA9IE1hdGguc2luKHRoaXMuZWxhcHNlZFNlYyAqIDIuOCArIHB2LmRlZkluZGV4ICogMS40KSAqIDk7XG4gICAgICBwdi5zcHJpdGUueSA9IHB2LmJhc2VZICsgYm9iO1xuICAgICAgcHYuZ2xvdy55ID0gcHYuYmFzZVkgKyBib2I7XG4gICAgfVxuXG4gICAgLy8gQ29sZCBmcm9udCBhdG1vc3BoZXJpYyBibHVlIHNjcmVlbiB0aW50XG4gICAgY29uc3QgdGFyZ2V0Q29sZEFscGhhID0gdGhpcy5waHlzLmluQ29sZEZyb250ID8gMC4yNCA6IDA7XG4gICAgdGhpcy5jb2xkVGludE92ZXJsYXkuc2V0QWxwaGEoXG4gICAgICBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5jb2xkVGludE92ZXJsYXkuYWxwaGEsIHRhcmdldENvbGRBbHBoYSwgTWF0aC5taW4oMSwgZHQgKiA0KSlcbiAgICApO1xuXG4gICAgLy8gU25vd2ZsYWtlcyAmIHdpbmQgcmliYm9ucyBpbiBzY3JlZW4gc3BhY2VcbiAgICB0aGlzLndpbmRHZnguY2xlYXIoKTtcbiAgICBjb25zdCBzaG93U25vdyA9IHRoaXMucGh5cy5pbkNvbGRGcm9udDtcbiAgICBjb25zdCBzaG93R2FsZSA9IE1hdGguYWJzKHRoaXMucGh5cy53aW5kWCkgPiAxNTtcblxuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLndlYXRoZXJQYXJ0aWNsZXMpIHtcbiAgICAgIGNvbnN0IHdpbmRWeCA9IHNob3dHYWxlID8gdGhpcy5waHlzLndpbmRYICogNC41IDogLTY1O1xuICAgICAgY29uc3Qgc25vd1Z5ID0gc2hvd1Nub3cgPyAyMTAgOiAyNTtcbiAgICAgIHAueCArPSAod2luZFZ4ICsgcC52eCAqIDAuMykgKiBkdDtcbiAgICAgIHAueSArPSAoc25vd1Z5ICsgcC52eSAqIDAuNCkgKiBkdDtcblxuICAgICAgaWYgKHAueCA8IC0zMCkgcC54ID0gdmlld1cgKyAyMDtcbiAgICAgIGlmIChwLnggPiB2aWV3VyArIDMwKSBwLnggPSAtMjA7XG4gICAgICBpZiAocC55ID4gdmlld0ggKyAyMCkge1xuICAgICAgICBwLnkgPSAtMTA7XG4gICAgICAgIHAueCA9IE1hdGgucmFuZG9tKCkgKiB2aWV3VztcbiAgICAgIH1cblxuICAgICAgaWYgKHNob3dTbm93KSB7XG4gICAgICAgIHRoaXMud2luZEdmeC5maWxsU3R5bGUoMHhlNmY4ZmYsIDAuNzgpO1xuICAgICAgICB0aGlzLndpbmRHZnguZmlsbENpcmNsZShwLngsIHAueSwgcC5zaXplKTtcbiAgICAgIH0gZWxzZSBpZiAoc2hvd0dhbGUpIHtcbiAgICAgICAgdGhpcy53aW5kR2Z4LmxpbmVTdHlsZSgyLCB0aGlzLnBoeXMud2luZFggPiAwID8gMHhjZmZmZTAgOiAweGZmZGZiYSwgMC40OCk7XG4gICAgICAgIGNvbnN0IGxlbiA9IDI4ICsgcC5zaXplICogNjtcbiAgICAgICAgdGhpcy53aW5kR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICB0aGlzLndpbmRHZngubW92ZVRvKHAueCwgcC55KTtcbiAgICAgICAgdGhpcy53aW5kR2Z4LmxpbmVUbyhwLnggKyBNYXRoLnNpZ24odGhpcy5waHlzLndpbmRYKSAqIGxlbiwgcC55KTtcbiAgICAgICAgdGhpcy53aW5kR2Z4LnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaFJ1bihyZWFzb246IEZhaWx1cmVSZWFzb24pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5lbmRlZCkgcmV0dXJuO1xuICAgIHRoaXMuZW5kZWQgPSB0cnVlO1xuICAgIHRoaXMuYXVkaW8uc3RvcExvb3BzKCk7XG5cbiAgICBjb25zdCB2aWN0b3J5ID0gcmVhc29uID09PSAndmljdG9yeSc7XG4gICAgaWYgKHZpY3RvcnkpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheU9uZVNob3QoJ3NmeF92aWN0b3J5JywgMC43KTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gTWF0aC5yb3VuZCh0aGlzLnBoeXMuZnVlbCAqIDgpICsgNTAwO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlPbmVTaG90KCdzZnhfY3Jhc2gnLCAwLjcpO1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMjYwLCAwLjAxMik7XG4gICAgfVxuXG4gICAgY29uc3QgZGlzdGFuY2VNID0gTWF0aC5taW4oXG4gICAgICB0aGlzLmNvdXJzZS50b3RhbERpc3RhbmNlTSxcbiAgICAgIE1hdGgubWF4KDAsICh0aGlzLnBoeXMueCAtIDE4MCkgLyB0aGlzLmNvdXJzZS5waXhlbHNQZXJNZXRlcilcbiAgICApO1xuXG4gICAgbGV0IHN0YXJzID0gMDtcbiAgICBpZiAodmljdG9yeSkge1xuICAgICAgc3RhcnMgPSAxO1xuICAgICAgaWYgKHRoaXMuY2hlY2twb2ludHNQYXNzZWQgPj0gNSkgc3RhcnMgPSAyO1xuICAgICAgaWYgKHRoaXMuY2hlY2twb2ludHNQYXNzZWQgPj0gNyAmJiB0aGlzLnBoeXMudmFsdmVUaWVyID49IDMpIHN0YXJzID0gMztcbiAgICB9XG5cbiAgICBjb25zdCByZXN1bHQ6IFJ1blJlc3VsdCA9IHtcbiAgICAgIHJlYXNvbixcbiAgICAgIHZpY3RvcnksXG4gICAgICBkaXN0YW5jZU06IE1hdGgucm91bmQoZGlzdGFuY2VNKSxcbiAgICAgIHRvdGFsRGlzdGFuY2VNOiB0aGlzLmNvdXJzZS50b3RhbERpc3RhbmNlTSxcbiAgICAgIGVsYXBzZWRTZWM6IE1hdGgucm91bmQodGhpcy5lbGFwc2VkU2VjICogMTApIC8gMTAsXG4gICAgICBzY29yZTogTWF0aC5yb3VuZCh0aGlzLnNjb3JlKSxcbiAgICAgIGNoZWNrcG9pbnRzUGFzc2VkOiB0aGlzLmNoZWNrcG9pbnRzUGFzc2VkLFxuICAgICAgdG90YWxDaGVja3BvaW50czogdGhpcy5jb3Vyc2UuY2hlY2twb2ludHMubGVuZ3RoLFxuICAgICAgdmFsdmVUaWVyOiB0aGlzLnBoeXMudmFsdmVUaWVyLFxuICAgICAgcGVha1RlbXBLOiBNYXRoLnJvdW5kKHRoaXMucGVha1RlbXBLKSxcbiAgICAgIHBlYWtWb2x1bWVNMzogTWF0aC5yb3VuZCh0aGlzLnBlYWtWb2x1bWVNMyksXG4gICAgICBwZWFrUHJlc3N1cmVLUGE6IE1hdGgucm91bmQodGhpcy5wZWFrUHJlc3N1cmVLUGEpLFxuICAgICAgbWluVGVtcEs6IE1hdGgucm91bmQodGhpcy5taW5UZW1wSyksXG4gICAgICBzdGFycyxcbiAgICB9O1xuXG4gICAgdm9pZCBzYXZlUnVuUHJvZ3Jlc3MocmVzdWx0LnNjb3JlLCByZXN1bHQuZWxhcHNlZFNlYywgdmljdG9yeSk7XG4gICAgdGhpcy5wdWJsaXNoU3RhdGUoKTtcblxuICAgIC8vIEJyaWVmIGRyYW1hdGljIGJlYXQgYmVmb3JlIHNob3dpbmcgUmVzdWx0U2NlbmVcbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwodmljdG9yeSA/IDQ1MCA6IDU1MCwgKCkgPT4ge1xuICAgICAgdGhpcy5zY2VuZS5zdGFydCgnUmVzdWx0U2NlbmUnLCByZXN1bHQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBwdWJsaXNoU3RhdGUoKTogdm9pZCB7XG4gICAgY29uc3QgZGlzdGFuY2VNID0gTWF0aC5tYXgoMCwgTWF0aC5yb3VuZCgodGhpcy5waHlzLnggLSAxODApIC8gdGhpcy5jb3Vyc2UucGl4ZWxzUGVyTWV0ZXIpKTtcbiAgICB1cGRhdGVXaW5kb3dHYW1lU3RhdGUoe1xuICAgICAgc2NyZWVuOiB0aGlzLmVuZGVkID8gJ2dhbWVvdmVyJyA6ICdwbGF5aW5nJyxcbiAgICAgIHNjb3JlOiBNYXRoLnJvdW5kKHRoaXMuc2NvcmUpLFxuICAgICAgbGl2ZXM6IHRoaXMuZW5kZWQgPyAwIDogMSxcbiAgICAgIGRpc3RhbmNlTSxcbiAgICAgIGZ1ZWw6IE1hdGgucm91bmQodGhpcy5waHlzLmZ1ZWwpLFxuICAgICAgdGVtcEVudks6IE1hdGgucm91bmQodGhpcy5waHlzLnRlbXBFbnZLKSxcbiAgICAgIHZvbHVtZU0zOiBNYXRoLnJvdW5kKHRoaXMucGh5cy52b2x1bWVNMyksXG4gICAgICBwcmVzc3VyZUtQYTogTWF0aC5yb3VuZCh0aGlzLnBoeXMucHJlc3N1cmVLUGEpLFxuICAgICAgdmFsdmVUaWVyOiB0aGlzLnBoeXMudmFsdmVUaWVyLFxuICAgICAgcGF1c2VkOiB0aGlzLnBhdXNlZCxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiBNYXRoLnJvdW5kKHRoaXMucGh5cy54KSxcbiAgICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLnBoeXMueSksXG4gICAgICAgIHZ4OiBNYXRoLnJvdW5kKHRoaXMucGh5cy52eCksXG4gICAgICAgIHZ5OiBNYXRoLnJvdW5kKHRoaXMucGh5cy52eSksXG4gICAgICB9LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YSAvIDEwMDApO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBDb250cm9sSW5wdXRzLCBHYXNQaHlzaWNzU3RhdGUsIFpvbmVEZWYgfSBmcm9tICcuL3R5cGVzJztcblxuLy8gUmVmZXJlbmNlIEdhcyBMYXcgQ29uc3RhbnRzXG5leHBvcnQgY29uc3QgVDBfS0VMVklOID0gMzAwOyAgICAgICAgICAvLyBCYXNlbGluZSB0ZW1wZXJhdHVyZSAoSylcbmV4cG9ydCBjb25zdCBWMF9WT0xVTUUgPSAxMDA7ICAgICAgICAgIC8vIEVudmVsb3BlIHZvbHVtZSBhdCBUMCAobV4zKSAtPiBWL1QgPSAxLzMgbV4zL0tcbmV4cG9ydCBjb25zdCBQMF9QUkVTU1VSRSA9IDE1MDsgICAgICAgIC8vIFJpZ2lkIHRhbmsgcHJlc3N1cmUgYXQgVDAgKGtQYSkgLT4gUC9UID0gMC41IGtQYS9LXG5cbi8vIE9wZXJhdGlvbmFsIHRocmVzaG9sZHNcbmV4cG9ydCBjb25zdCBWX05FVVRSQUwgPSAxMTU7ICAgICAgICAgIC8vIE5ldXRyYWwgYnVveWFuY3kgZW52ZWxvcGUgdm9sdW1lIChtXjMsIFRfZW52ID0gMzQ1IEspXG5leHBvcnQgY29uc3QgVF9FTlZfTUlOID0gMjIwO1xuZXhwb3J0IGNvbnN0IFRfRU5WX01BWCA9IDQ2NTtcbmV4cG9ydCBjb25zdCBUX1RBTktfTUlOID0gMjMwO1xuZXhwb3J0IGNvbnN0IFBfV0FSTl9LUEEgPSAyMjU7ICAgICAgICAgLy8gV2FybmluZyB0aHJlc2hvbGQgKFRfdGFuayA9IDQ1MCBLKVxuZXhwb3J0IGNvbnN0IFBfUkVETElORV9LUEEgPSAyNjA7ICAgICAgLy8gUnVwdHVyZSByZWRsaW5lIChUX3RhbmsgPSA1MjAgSylcblxuZXhwb3J0IGNvbnN0IFdPUkxEX0hFSUdIVCA9IDcyMDtcbmV4cG9ydCBjb25zdCBCQVNFX0ZPUldBUkRfU1BFRUQgPSAxNDg7IC8vIHB4L3NcblxuLyoqIENoYXJsZXMncyBMYXc6IFYyID0gVjEgKiAoVDIgLyBUMSkgKi9cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlRW52ZWxvcGVWb2x1bWUodGVtcEVudks6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBWMF9WT0xVTUUgKiAodGVtcEVudksgLyBUMF9LRUxWSU4pO1xufVxuXG4vKiogR2F5LUx1c3NhYydzIExhdzogUDIgPSBQMSAqIChUMiAvIFQxKSAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVUYW5rUHJlc3N1cmUodGVtcFRhbmtLOiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gUDBfUFJFU1NVUkUgKiAodGVtcFRhbmtLIC8gVDBfS0VMVklOKTtcbn1cblxuLyoqIFZhbHZlIGZ1ZWwgYnVybiBlZmZpY2llbmN5IG11bHRpcGxpZXIgcGVyIHRpZXIgKE1rLkkgLi4gTWsuSVYpICovXG5leHBvcnQgZnVuY3Rpb24gZ2V0VmFsdmVFZmZpY2llbmN5KHRpZXI6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiAxICsgTWF0aC5tYXgoMCwgdGllciAtIDEpICogMC4yNTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUluaXRpYWxQaHlzaWNzU3RhdGUoKTogR2FzUGh5c2ljc1N0YXRlIHtcbiAgY29uc3QgdGVtcEVudksgPSAzNTA7XG4gIGNvbnN0IHRlbXBUYW5rSyA9IDMxMDtcbiAgcmV0dXJuIHtcbiAgICB4OiAxODAsXG4gICAgeTogMzQwLFxuICAgIHZ4OiBCQVNFX0ZPUldBUkRfU1BFRUQsXG4gICAgdnk6IDAsXG4gICAgdGVtcEVudkssXG4gICAgdm9sdW1lTTM6IGNvbXB1dGVFbnZlbG9wZVZvbHVtZSh0ZW1wRW52SyksXG4gICAgdGVtcFRhbmtLLFxuICAgIHByZXNzdXJlS1BhOiBjb21wdXRlVGFua1ByZXNzdXJlKHRlbXBUYW5rSyksXG4gICAgYW1iaWVudFRlbXBLOiAyOTUsXG4gICAgaW5Db2xkRnJvbnQ6IGZhbHNlLFxuICAgIGRvd25kcmFmdEZvcmNlOiAwLFxuICAgIHdpbmRYOiAwLFxuICAgIGZ1ZWw6IDEwMCxcbiAgICB2YWx2ZVRpZXI6IDEsXG4gICAgYnVybmVyT246IGZhbHNlLFxuICAgIHZlbnRpbmc6IGZhbHNlLFxuICAgIHRyaW1JbnB1dDogMCxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHN0ZXBHYXNQaHlzaWNzKFxuICBzdGF0ZTogR2FzUGh5c2ljc1N0YXRlLFxuICBpbnB1dHM6IENvbnRyb2xJbnB1dHMsXG4gIHpvbmVzOiBab25lRGVmW10sXG4gIGR0OiBudW1iZXJcbik6IHsgcnVwdHVyZWQ6IGJvb2xlYW47IG91dE9mRnVlbEFuZEdyb3VuZGVkOiBib29sZWFuIH0ge1xuICAvLyAxLiBTYW1wbGUgZW52aXJvbm1lbnRhbCB6b25lcyBhdCBjdXJyZW50IFhcbiAgLy8gQmFzZSBhbWJpZW50IHRlbXBlcmF0dXJlIGNvb2xzIGdlbnRseSB3aXRoIGFsdGl0dWRlIChoaWdoZXIgPSBzbWFsbGVyIHkgPSBjb29sZXIpXG4gIGNvbnN0IGFsdGl0dWRlUmF0aW8gPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCAoV09STERfSEVJR0hUIC0gc3RhdGUueSkgLyBXT1JMRF9IRUlHSFQpKTtcbiAgbGV0IGFtYmllbnRUZW1wSyA9IDI5NiAtIGFsdGl0dWRlUmF0aW8gKiAxODtcbiAgbGV0IGluQ29sZEZyb250ID0gZmFsc2U7XG4gIGxldCBkb3duZHJhZnRGb3JjZSA9IDA7XG4gIGxldCB3aW5kWCA9IDA7XG5cbiAgZm9yIChsZXQgaSA9IDA7IGkgPCB6b25lcy5sZW5ndGg7IGkrKykge1xuICAgIGNvbnN0IHogPSB6b25lc1tpXTtcbiAgICBpZiAoc3RhdGUueCA+PSB6LnhTdGFydCAmJiBzdGF0ZS54IDw9IHoueEVuZCkge1xuICAgICAgaWYgKHoua2luZCA9PT0gJ2NvbGRfZnJvbnQnKSB7XG4gICAgICAgIGluQ29sZEZyb250ID0gdHJ1ZTtcbiAgICAgICAgYW1iaWVudFRlbXBLID0gTWF0aC5taW4oYW1iaWVudFRlbXBLLCB6LmFtYmllbnRUZW1wSyA/PyAyMzIpO1xuICAgICAgICBkb3duZHJhZnRGb3JjZSA9IE1hdGgubWF4KGRvd25kcmFmdEZvcmNlLCB6LmRvd25kcmFmdCA/PyAxNTUpO1xuICAgICAgfSBlbHNlIGlmICh6LmtpbmQgPT09ICdnYWxlJykge1xuICAgICAgICB3aW5kWCArPSB6LndpbmRYID8/IDA7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgc3RhdGUuYW1iaWVudFRlbXBLID0gYW1iaWVudFRlbXBLO1xuICBzdGF0ZS5pbkNvbGRGcm9udCA9IGluQ29sZEZyb250O1xuICBzdGF0ZS5kb3duZHJhZnRGb3JjZSA9IGRvd25kcmFmdEZvcmNlO1xuICBzdGF0ZS53aW5kWCA9IHdpbmRYO1xuICBzdGF0ZS50cmltSW5wdXQgPSBpbnB1dHMudHJpbTtcblxuICBjb25zdCBjYW5CdXJuID0gaW5wdXRzLmJ1cm5lciAmJiBzdGF0ZS5mdWVsID4gMCAmJiAhaW5wdXRzLnZlbnQ7XG4gIHN0YXRlLmJ1cm5lck9uID0gY2FuQnVybjtcbiAgc3RhdGUudmVudGluZyA9IGlucHV0cy52ZW50O1xuXG4gIGNvbnN0IGVmZmljaWVuY3kgPSBnZXRWYWx2ZUVmZmljaWVuY3koc3RhdGUudmFsdmVUaWVyKTtcblxuICAvLyAyLiBUaGVybW9keW5hbWljczogRW52ZWxvcGUgKENoYXJsZXMncyBMYXcpICYgUmlnaWQgUmVzZXJ2ZSBUYW5rIChHYXktTHVzc2FjJ3MgTGF3KVxuICBpZiAoY2FuQnVybikge1xuICAgIC8vIEJ1cm5lciBoZWF0cyB0aGUgYmFsbG9vbiBlbnZlbG9wZVxuICAgIHN0YXRlLnRlbXBFbnZLICs9IDU2ICogZHQ7XG4gICAgLy8gQ29uc3VtZSBwcm9wYW5lIGludmVyc2VseSBwcm9wb3J0aW9uYWwgdG8gdXBncmFkZWQgdmFsdmUgZWZmaWNpZW5jeVxuICAgIGNvbnN0IGZ1ZWxEcmFpbiA9ICg0LjggLyBlZmZpY2llbmN5KSAqIGR0O1xuICAgIHN0YXRlLmZ1ZWwgPSBNYXRoLm1heCgwLCBzdGF0ZS5mdWVsIC0gZnVlbERyYWluKTtcblxuICAgIC8vIFN1c3RhaW5lZCBidXJuaW5nIGNvbmR1Y3RzL3JhZGlhdGVzIGhlYXQgaW50byB0aGUgcmlnaWQgcmVzZXJ2ZSBjYW5pc3RlcnNcbiAgICBjb25zdCB0YW5rSGVhdFJhdGUgPSA0OCAvICgxICsgKHN0YXRlLnZhbHZlVGllciAtIDEpICogMC4xKTtcbiAgICBzdGF0ZS50ZW1wVGFua0sgKz0gdGFua0hlYXRSYXRlICogZHQ7XG4gIH0gZWxzZSB7XG4gICAgLy8gUmlnaWQgdGFuayBkaXNzaXBhdGVzIGhlYXQgd2hlbiBidXJuZXIgaXMgcHVsc2VkIG9mZiAoZmFzdGVyIGluIGNvbGQgYWxwaW5lIGFpcilcbiAgICBjb25zdCB0YW5rQ29vbENvZWZmID0gaW5Db2xkRnJvbnQgPyAwLjYyIDogMC4zODtcbiAgICBzdGF0ZS50ZW1wVGFua0sgLT0gKHN0YXRlLnRlbXBUYW5rSyAtIGFtYmllbnRUZW1wSykgKiB0YW5rQ29vbENvZWZmICogZHQ7XG4gIH1cblxuICAvLyBFbWVyZ2VuY3kgUHJlc3N1cmUgVmVudDogcmFwaWRseSBibGVlZHMgcmlnaWQgY2FuaXN0ZXIgaGVhdC9wcmVzc3VyZSBhdCBzbWFsbCBsaWZ0L2Z1ZWwgY29zdFxuICBpZiAoaW5wdXRzLnZlbnQpIHtcbiAgICBzdGF0ZS50ZW1wVGFua0sgLT0gMTM1ICogZHQ7XG4gICAgc3RhdGUudGVtcEVudksgLT0gMjYgKiBkdDtcbiAgICBzdGF0ZS5mdWVsID0gTWF0aC5tYXgoMCwgc3RhdGUuZnVlbCAtIDEuMiAqIGR0KTtcbiAgfVxuXG4gIC8vIEVudmVsb3BlIG5hdHVyYWxseSBjb29scyB0b3dhcmQgYW1iaWVudCBhaXIgdGVtcGVyYXR1cmUgKE5ld3RvbidzIGxhdyBvZiBjb29saW5nKVxuICBjb25zdCBlbnZDb29sQ29lZmYgPSBpbkNvbGRGcm9udCA/IDAuMzYgOiAwLjE0NTtcbiAgc3RhdGUudGVtcEVudksgLT0gKHN0YXRlLnRlbXBFbnZLIC0gYW1iaWVudFRlbXBLKSAqIGVudkNvb2xDb2VmZiAqIGR0O1xuXG4gIC8vIENsYW1wIHBoeXNpY2FsIHRlbXBlcmF0dXJlIGJvdW5kc1xuICBzdGF0ZS50ZW1wRW52SyA9IE1hdGgubWF4KFRfRU5WX01JTiwgTWF0aC5taW4oVF9FTlZfTUFYLCBzdGF0ZS50ZW1wRW52SykpO1xuICBzdGF0ZS50ZW1wVGFua0sgPSBNYXRoLm1heChUX1RBTktfTUlOLCBzdGF0ZS50ZW1wVGFua0spO1xuXG4gIC8vIEFwcGx5IEdhcyBMYXdzIGRpcmVjdGx5XG4gIHN0YXRlLnZvbHVtZU0zID0gY29tcHV0ZUVudmVsb3BlVm9sdW1lKHN0YXRlLnRlbXBFbnZLKTtcbiAgc3RhdGUucHJlc3N1cmVLUGEgPSBjb21wdXRlVGFua1ByZXNzdXJlKHN0YXRlLnRlbXBUYW5rSyk7XG5cbiAgLy8gMy4gS2luZW1hdGljcyAoQnVveWFuY3kgTGlmdCArIERvd25kcmFmdCArIEFscGluZSBHYWxlcyArIFRyaW0pXG4gIC8vIFBvc2l0aXZlICh2b2x1bWVNMyAtIFZfTkVVVFJBTCkgY3JlYXRlcyB1cHdhcmQgbGlmdCAobmVnYXRpdmUgdnkgaW4gc2NyZWVuIGNvb3JkcylcbiAgY29uc3QgbGlmdEFjY2VsID0gKHN0YXRlLnZvbHVtZU0zIC0gVl9ORVVUUkFMKSAqIDE0LjI7XG4gIHN0YXRlLnZ5ICs9ICgtbGlmdEFjY2VsICsgZG93bmRyYWZ0Rm9yY2UpICogZHQ7XG4gIC8vIFNtb290aCBhZXJvZHluYW1pYyB2ZXJ0aWNhbCBkYW1waW5nXG4gIHN0YXRlLnZ5ICo9IE1hdGguZXhwKC0yLjE1ICogZHQpO1xuICBzdGF0ZS52eSA9IE1hdGgubWF4KC0yNDUsIE1hdGgubWluKDI2NSwgc3RhdGUudnkpKTtcblxuICAvLyBIb3Jpem9udGFsIHNwZWVkOiBiYXNlIHJhbGx5IGRyaWZ0ICsgaG9yaXpvbnRhbCB0cmltICsgYWxwaW5lIGdhbGUgd2luZFxuICBjb25zdCB0YXJnZXRWeCA9IE1hdGgubWF4KDYyLCBNYXRoLm1pbigyOTAsIEJBU0VfRk9SV0FSRF9TUEVFRCArIGlucHV0cy50cmltICogODggKyB3aW5kWCkpO1xuICBzdGF0ZS52eCArPSAodGFyZ2V0VnggLSBzdGF0ZS52eCkgKiBNYXRoLm1pbigxLCBkdCAqIDQuNSk7XG5cbiAgc3RhdGUueCArPSBzdGF0ZS52eCAqIGR0O1xuICBzdGF0ZS55ICs9IHN0YXRlLnZ5ICogZHQ7XG5cbiAgLy8gU29mdCB1cHBlciBza3kgY2VpbGluZyAoc3RyYXRvc3BoZXJlIGJ1b3lhbmN5IGNhcClcbiAgaWYgKHN0YXRlLnkgPCA2NCkge1xuICAgIHN0YXRlLnkgPSA2NDtcbiAgICBpZiAoc3RhdGUudnkgPCAwKSBzdGF0ZS52eSAqPSAwLjI1O1xuICB9XG5cbiAgLy8gQ2hlY2sgR2F5LUx1c3NhYydzIExhdyBjYW5pc3RlciBydXB0dXJlXG4gIGNvbnN0IHJ1cHR1cmVkID0gc3RhdGUucHJlc3N1cmVLUGEgPj0gUF9SRURMSU5FX0tQQTtcblxuICAvLyBDaGVjayB2YWxsZXkgZmxvb3IgdG91Y2ggLyBvdXQgb2YgZnVlbFxuICBsZXQgb3V0T2ZGdWVsQW5kR3JvdW5kZWQgPSBmYWxzZTtcbiAgaWYgKHN0YXRlLnkgPj0gV09STERfSEVJR0hUIC0gNTYpIHtcbiAgICBpZiAoc3RhdGUuZnVlbCA8PSAwLjEpIHtcbiAgICAgIG91dE9mRnVlbEFuZEdyb3VuZGVkID0gdHJ1ZTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gR2VudGxlIGJvdW5jZSBvZmYgZ3Jhc3N5IG1lYWRvdyBpZiBzdGlsbCBoYXMgZnVlbCwgdGhvdWdoIHBlYWtzIHN0aWxsIGNyYXNoXG4gICAgICBzdGF0ZS55ID0gV09STERfSEVJR0hUIC0gNTY7XG4gICAgICBpZiAoc3RhdGUudnkgPiAwKSBzdGF0ZS52eSA9IC0zNTtcbiAgICB9XG4gIH1cblxuICByZXR1cm4geyBydXB0dXJlZCwgb3V0T2ZGdWVsQW5kR3JvdW5kZWQgfTtcbn1cbiIsICJpbXBvcnQgdHlwZSB7IENoZWNrcG9pbnREZWYsIENvdXJzZURhdGEsIE9ic3RhY2xlRGVmLCBQaWNrdXBEZWYsIFpvbmVEZWYgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IFdPUkxEX0hFSUdIVCB9IGZyb20gJy4vcGh5c2ljcyc7XG5cbmV4cG9ydCBjb25zdCBQSVhFTFNfUEVSX01FVEVSID0gMi41O1xuZXhwb3J0IGNvbnN0IFRPVEFMX0RJU1RBTkNFX00gPSA0ODAwO1xuXG5leHBvcnQgZnVuY3Rpb24gYnVpbGRSYWxseUNvdXJzZSgpOiBDb3Vyc2VEYXRhIHtcbiAgY29uc3QgZmluaXNoWCA9IDE4MCArIFRPVEFMX0RJU1RBTkNFX00gKiBQSVhFTFNfUEVSX01FVEVSOyAvLyAxMiwxODAgcHhcblxuICAvLyBIYW5kY3JhZnRlZCBzY2VuaWMgYWxwaW5lIHBlYWtzICYgY2FueW9uIGFyY2hlcyBndWFyYW50ZWVpbmcgPj0gMjUwcHggY2xlYXIgcGFzc2FnZVxuICBjb25zdCBvYnN0YWNsZXM6IE9ic3RhY2xlRGVmW10gPSBbXG4gICAgLy8gPT09IExFRyAxOiBTdW5saXQgRW1lcmFsZCBWYWxsZXkgKDBtIC0gMTUwMG0gLT4geDogMTgwIC4uIDM5MzApID09PVxuICAgIHsgaWQ6ICdwa18xJywga2luZDogJ3BlYWsnLCB4OiA5NjAsIHdpZHRoOiAyMjAsIGhlaWdodDogMjIwIH0sXG4gICAgeyBpZDogJ3BrXzInLCBraW5kOiAncGVhaycsIHg6IDE2MjAsIHdpZHRoOiAyNTAsIGhlaWdodDogMjcwIH0sXG4gICAgeyBpZDogJ2FyXzEnLCBraW5kOiAnYXJjaCcsIHg6IDIyNDAsIHdpZHRoOiAyNDAsIGhlaWdodDogMTg1IH0sXG4gICAgeyBpZDogJ3BrXzMnLCBraW5kOiAncGVhaycsIHg6IDI3NjAsIHdpZHRoOiAyNjAsIGhlaWdodDogMjg1IH0sXG4gICAgeyBpZDogJ3BrXzQnLCBraW5kOiAncGVhaycsIHg6IDM0MjAsIHdpZHRoOiAyNDAsIGhlaWdodDogMjQwIH0sXG4gICAgeyBpZDogJ2FyXzInLCBraW5kOiAnYXJjaCcsIHg6IDM2ODAsIHdpZHRoOiAyNTAsIGhlaWdodDogMTkwIH0sXG5cbiAgICAvLyA9PT0gTEVHIDI6IEZyb3N0Yml0ZSBDYW55b24gJiBTdG9ybSBGcm9udHMgKDE1MDBtIC0gMzMwMG0gLT4geDogMzkzMCAuLiA4NDMwKSA9PT1cbiAgICB7IGlkOiAncGtfNScsIGtpbmQ6ICdwZWFrJywgeDogNDMyMCwgd2lkdGg6IDI2MCwgaGVpZ2h0OiAyOTUgfSxcbiAgICB7IGlkOiAnYXJfMycsIGtpbmQ6ICdhcmNoJywgeDogNDg2MCwgd2lkdGg6IDI2MCwgaGVpZ2h0OiAyMTUgfSxcbiAgICB7IGlkOiAncGtfNicsIGtpbmQ6ICdwZWFrJywgeDogNTIwMCwgd2lkdGg6IDI1MCwgaGVpZ2h0OiAyNDUgfSwgLy8gQ2FueW9uIHBhc3Mgd2l0aCBhcl8zL2FyXzRcbiAgICB7IGlkOiAnYXJfNCcsIGtpbmQ6ICdhcmNoJywgeDogNTU4MCwgd2lkdGg6IDI1MCwgaGVpZ2h0OiAyMTAgfSxcbiAgICB7IGlkOiAncGtfNycsIGtpbmQ6ICdwZWFrJywgeDogNjEyMCwgd2lkdGg6IDI3MCwgaGVpZ2h0OiAzMTAgfSxcbiAgICB7IGlkOiAnYXJfNScsIGtpbmQ6ICdhcmNoJywgeDogNjY4MCwgd2lkdGg6IDI2MCwgaGVpZ2h0OiAyMjUgfSxcbiAgICB7IGlkOiAncGtfOCcsIGtpbmQ6ICdwZWFrJywgeDogNzA4MCwgd2lkdGg6IDI2MCwgaGVpZ2h0OiAyNjUgfSxcbiAgICB7IGlkOiAnYXJfNicsIGtpbmQ6ICdhcmNoJywgeDogNzYwMCwgd2lkdGg6IDI2MCwgaGVpZ2h0OiAyMTUgfSxcbiAgICB7IGlkOiAncGtfOScsIGtpbmQ6ICdwZWFrJywgeDogODA0MCwgd2lkdGg6IDI3MCwgaGVpZ2h0OiAzMDAgfSxcblxuICAgIC8vID09PSBMRUcgMzogR2xhY2lhbCBTdW1taXQgU3ByaW50ICgzMzAwbSAtIDQ4MDBtIC0+IHg6IDg0MzAgLi4gMTIxODApID09PVxuICAgIHsgaWQ6ICdhcl83Jywga2luZDogJ2FyY2gnLCB4OiA4NzQwLCB3aWR0aDogMjYwLCBoZWlnaHQ6IDIyMCB9LFxuICAgIHsgaWQ6ICdwa18xMCcsIGtpbmQ6ICdwZWFrJywgeDogOTEyMCwgd2lkdGg6IDI3MCwgaGVpZ2h0OiAyODAgfSxcbiAgICB7IGlkOiAnYXJfOCcsIGtpbmQ6ICdhcmNoJywgeDogOTU4MCwgd2lkdGg6IDI2MCwgaGVpZ2h0OiAyMjUgfSxcbiAgICB7IGlkOiAncGtfMTEnLCBraW5kOiAncGVhaycsIHg6IDEwMDIwLCB3aWR0aDogMjgwLCBoZWlnaHQ6IDMxNSB9LFxuICAgIHsgaWQ6ICdhcl85Jywga2luZDogJ2FyY2gnLCB4OiAxMDU0MCwgd2lkdGg6IDI2MCwgaGVpZ2h0OiAyMjUgfSxcbiAgICB7IGlkOiAncGtfMTInLCBraW5kOiAncGVhaycsIHg6IDEwOTYwLCB3aWR0aDogMjcwLCBoZWlnaHQ6IDI3NSB9LFxuICAgIHsgaWQ6ICdhcl8xMCcsIGtpbmQ6ICdhcmNoJywgeDogMTEzODAsIHdpZHRoOiAyNTAsIGhlaWdodDogMjEwIH0sXG4gICAgeyBpZDogJ3BrXzEzJywga2luZDogJ3BlYWsnLCB4OiAxMTcyMCwgd2lkdGg6IDI0MCwgaGVpZ2h0OiAyMzAgfSxcbiAgXTtcblxuICAvLyBBdG1vc3BoZXJpYyBDb2xkIFN0b3JtIEZyb250cyAoQ2hhcmxlcydzIExhdyBjb29saW5nL2Rvd25kcmFmdCkgJiBBbHBpbmUgR2FsZXMgKGxhdGVyYWwgd2luZClcbiAgY29uc3Qgem9uZXM6IFpvbmVEZWZbXSA9IFtcbiAgICB7XG4gICAgICBpZDogJ2NmXzEnLFxuICAgICAga2luZDogJ2NvbGRfZnJvbnQnLFxuICAgICAgeFN0YXJ0OiAyNTAwLFxuICAgICAgeEVuZDogMzI1MCxcbiAgICAgIGxhYmVsOiAnQ09MRCBGUk9OVCcsXG4gICAgICBhbWJpZW50VGVtcEs6IDIzOCxcbiAgICAgIGRvd25kcmFmdDogMTM1LFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdnYWxlXzEnLFxuICAgICAga2luZDogJ2dhbGUnLFxuICAgICAgeFN0YXJ0OiAzNTAwLFxuICAgICAgeEVuZDogNDE1MCxcbiAgICAgIGxhYmVsOiAnQUxQSU5FIFRBSUxXSU5EJyxcbiAgICAgIHdpbmRYOiA3MixcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAnY2ZfMicsXG4gICAgICBraW5kOiAnY29sZF9mcm9udCcsXG4gICAgICB4U3RhcnQ6IDQ2NTAsXG4gICAgICB4RW5kOiA1NjUwLFxuICAgICAgbGFiZWw6ICdJQ1kgRE9XTkRSQUZUJyxcbiAgICAgIGFtYmllbnRUZW1wSzogMjI4LFxuICAgICAgZG93bmRyYWZ0OiAxNjUsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ2dhbGVfMicsXG4gICAgICBraW5kOiAnZ2FsZScsXG4gICAgICB4U3RhcnQ6IDU5MDAsXG4gICAgICB4RW5kOiA2NzUwLFxuICAgICAgbGFiZWw6ICdDQU5ZT04gSEVBRFdJTkQnLFxuICAgICAgd2luZFg6IC02MixcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAnY2ZfMycsXG4gICAgICBraW5kOiAnY29sZF9mcm9udCcsXG4gICAgICB4U3RhcnQ6IDcwMDAsXG4gICAgICB4RW5kOiA3ODUwLFxuICAgICAgbGFiZWw6ICdGUk9TVCBTVE9STScsXG4gICAgICBhbWJpZW50VGVtcEs6IDIyNixcbiAgICAgIGRvd25kcmFmdDogMTc1LFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdnYWxlXzMnLFxuICAgICAga2luZDogJ2dhbGUnLFxuICAgICAgeFN0YXJ0OiA4NTAwLFxuICAgICAgeEVuZDogOTQ1MCxcbiAgICAgIGxhYmVsOiAnU1VNTUlUIEdBTEUnLFxuICAgICAgd2luZFg6IDgyLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdjZl80JyxcbiAgICAgIGtpbmQ6ICdjb2xkX2Zyb250JyxcbiAgICAgIHhTdGFydDogOTcwMCxcbiAgICAgIHhFbmQ6IDEwNjgwLFxuICAgICAgbGFiZWw6ICdHTEFDSUFMIFNRVUFMTCcsXG4gICAgICBhbWJpZW50VGVtcEs6IDIyNCxcbiAgICAgIGRvd25kcmFmdDogMTg1LFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdnYWxlXzQnLFxuICAgICAga2luZDogJ2dhbGUnLFxuICAgICAgeFN0YXJ0OiAxMDkwMCxcbiAgICAgIHhFbmQ6IDExNzAwLFxuICAgICAgbGFiZWw6ICdSSURHRSBDUk9TU1dJTkQnLFxuICAgICAgd2luZFg6IC01OCxcbiAgICB9LFxuICBdO1xuXG4gIC8vIENvbGxlY3RpYmxlIFByb3BhbmUgQ2FuaXN0ZXJzICYgVXBncmFkZWQgQnJhc3MgVmFsdmVzIChNay5JSSwgTWsuSUlJLCBNay5JVilcbiAgY29uc3QgcGlja3VwczogUGlja3VwRGVmW10gPSBbXG4gICAgeyBpZDogJ2Z1ZWxfMScsIGtpbmQ6ICdmdWVsJywgeDogMTQ3MCwgeTogMjg1IH0sXG4gICAgeyBpZDogJ3ZhbHZlXzInLCBraW5kOiAndmFsdmUnLCB4OiAyMDIwLCB5OiAzNjAsIHRpZXI6IDIgfSxcbiAgICB7IGlkOiAnZnVlbF8yJywga2luZDogJ2Z1ZWwnLCB4OiAzMTIwLCB5OiAyNzAgfSxcbiAgICB7IGlkOiAnZnVlbF8zJywga2luZDogJ2Z1ZWwnLCB4OiA0NTgwLCB5OiAyODAgfSxcbiAgICB7IGlkOiAndmFsdmVfMycsIGtpbmQ6ICd2YWx2ZScsIHg6IDU4NjAsIHk6IDMxMCwgdGllcjogMyB9LFxuICAgIHsgaWQ6ICdmdWVsXzQnLCBraW5kOiAnZnVlbCcsIHg6IDY0MjAsIHk6IDI0MCB9LFxuICAgIHsgaWQ6ICdmdWVsXzUnLCBraW5kOiAnZnVlbCcsIHg6IDc4MjAsIHk6IDMzMCB9LFxuICAgIHsgaWQ6ICd2YWx2ZV80Jywga2luZDogJ3ZhbHZlJywgeDogODkyMCwgeTogMzUwLCB0aWVyOiA0IH0sXG4gICAgeyBpZDogJ2Z1ZWxfNicsIGtpbmQ6ICdmdWVsJywgeDogOTgwMCwgeTogMjUwIH0sXG4gICAgeyBpZDogJ2Z1ZWxfNycsIGtpbmQ6ICdmdWVsJywgeDogMTExODAsIHk6IDMwMCB9LFxuICBdO1xuXG4gIC8vIFJhbGx5IENoZWNrcG9pbnQgU2t5LUJ1b3kgUmluZ3NcbiAgY29uc3QgY2hlY2twb2ludHM6IENoZWNrcG9pbnREZWZbXSA9IFtcbiAgICB7IGlkOiAnY3BfMScsIGluZGV4OiAxLCB4OiAxMjYwLCB5OiAzMzAsIGxlZ05hbWU6ICdFbWVyYWxkIFZhbGxleScgfSxcbiAgICB7IGlkOiAnY3BfMicsIGluZGV4OiAyLCB4OiAyNDYwLCB5OiAzNjAsIGxlZ05hbWU6ICdFbWVyYWxkIFZhbGxleScgfSxcbiAgICB7IGlkOiAnY3BfMycsIGluZGV4OiAzLCB4OiAzOTIwLCB5OiAzMjAsIGxlZ05hbWU6ICdGcm9zdGJpdGUgQ2FueW9uJyB9LFxuICAgIHsgaWQ6ICdjcF80JywgaW5kZXg6IDQsIHg6IDU0MDAsIHk6IDMzMCwgbGVnTmFtZTogJ0Zyb3N0Yml0ZSBDYW55b24nIH0sXG4gICAgeyBpZDogJ2NwXzUnLCBpbmRleDogNSwgeDogNjkwMCwgeTogMzQwLCBsZWdOYW1lOiAnRnJvc3RiaXRlIENhbnlvbicgfSxcbiAgICB7IGlkOiAnY3BfNicsIGluZGV4OiA2LCB4OiA4NDIwLCB5OiAzMTAsIGxlZ05hbWU6ICdHbGFjaWFsIFN1bW1pdCcgfSxcbiAgICB7IGlkOiAnY3BfNycsIGluZGV4OiA3LCB4OiA5ODAwLCB5OiAzNDAsIGxlZ05hbWU6ICdHbGFjaWFsIFN1bW1pdCcgfSxcbiAgICB7IGlkOiAnY3BfOCcsIGluZGV4OiA4LCB4OiAxMTE2MCwgeTogMzMwLCBsZWdOYW1lOiAnR2xhY2lhbCBTdW1taXQnIH0sXG4gIF07XG5cbiAgcmV0dXJuIHtcbiAgICB0b3RhbERpc3RhbmNlTTogVE9UQUxfRElTVEFOQ0VfTSxcbiAgICBwaXhlbHNQZXJNZXRlcjogUElYRUxTX1BFUl9NRVRFUixcbiAgICBmaW5pc2hYLFxuICAgIHdvcmxkSGVpZ2h0OiBXT1JMRF9IRUlHSFQsXG4gICAgb2JzdGFjbGVzLFxuICAgIHpvbmVzLFxuICAgIHBpY2t1cHMsXG4gICAgY2hlY2twb2ludHMsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRMZWdOYW1lRm9yRGlzdGFuY2UoZGlzdGFuY2VNOiBudW1iZXIpOiBzdHJpbmcge1xuICBpZiAoZGlzdGFuY2VNIDwgMTUwMCkgcmV0dXJuICdMRUcgMSBcdTAwQjcgRU1FUkFMRCBWQUxMRVknO1xuICBpZiAoZGlzdGFuY2VNIDwgMzMwMCkgcmV0dXJuICdMRUcgMiBcdTAwQjcgRlJPU1RCSVRFIENBTllPTic7XG4gIHJldHVybiAnTEVHIDMgXHUwMEI3IEdMQUNJQUwgU1VNTUlUJztcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgdHlwZSB7IEdhc1BoeXNpY3NTdGF0ZSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgUF9SRURMSU5FX0tQQSwgUF9XQVJOX0tQQSwgVF9FTlZfTUFYLCBUX0VOVl9NSU4sIFZfTkVVVFJBTCB9IGZyb20gJy4vcGh5c2ljcyc7XG5pbXBvcnQgeyBnZXRMZWdOYW1lRm9yRGlzdGFuY2UgfSBmcm9tICcuL2NvdXJzZSc7XG5pbXBvcnQgeyBpc1RvdWNoUHJpbWFyeSB9IGZyb20gJy4vcGxhdGZvcm0nO1xuXG5leHBvcnQgaW50ZXJmYWNlIEh1ZENhbGxiYWNrcyB7XG4gIG9uVG9nZ2xlUGF1c2U6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIEJyYXNzSHVkIHtcbiAgcHJpdmF0ZSBzY2VuZTogUGhhc2VyLlNjZW5lO1xuICBwcml2YXRlIHJvb3Q6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgY2FsbGJhY2tzOiBIdWRDYWxsYmFja3M7XG5cbiAgLy8gVG9wIHByb2dyZXNzIGJhbm5lclxuICBwcml2YXRlIHRvcEdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGxlZ1RleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGRpc3RUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzY29yZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHdpbmRCYWRnZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHBhdXNlQnRuOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG11dGVCdG46IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbXV0ZUxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBCb3R0b20gYnJhc3MgaW5zdHJ1bWVudCBjbHVzdGVyXG4gIHByaXZhdGUgcGFuZWxDb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgcGFuZWxHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0ZW1wUmVhZG91dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdm9sUmVhZG91dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY2hhcmxlc0Zvcm11bGE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGZ1ZWxSZWFkb3V0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB2YWx2ZUJhZGdlOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBwcmVzc1JlYWRvdXQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHByZXNzU3RhdHVzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBnYXlMdXNzYWNGb3JtdWxhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBUb3VjaCAvIE1vdXNlIGRpZWdldGljIGJyYXNzIGNvbnRyb2xzXG4gIHByaXZhdGUgYnVybkJ0bjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBidXJuR2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYnVybkxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB2ZW50QnRuOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHZlbnRHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0cmltTGVmdEJ0bjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB0cmltUmlnaHRCdG46IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG5cbiAgLy8gQWN0aXZlIHBvaW50ZXIgaW5wdXQgc3RhdGVcbiAgcHVibGljIHBvaW50ZXJCdXJuZXIgPSBmYWxzZTtcbiAgcHVibGljIHBvaW50ZXJWZW50ID0gZmFsc2U7XG4gIHB1YmxpYyBwb2ludGVyVHJpbUxlZnQgPSBmYWxzZTtcbiAgcHVibGljIHBvaW50ZXJUcmltUmlnaHQgPSBmYWxzZTtcblxuICAvLyBCYW5uZXIgYWxlcnQgdG9hc3RcbiAgcHJpdmF0ZSBhbGVydFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGFsZXJ0VGltZXIgPSAwO1xuXG4gIC8vIENhY2hlZCBsYXlvdXQgbWV0cmljc1xuICBwcml2YXRlIHZpZXdXID0gMTI4MDtcbiAgcHJpdmF0ZSB2aWV3SCA9IDcyMDtcbiAgcHJpdmF0ZSBwYW5lbFNjYWxlID0gMTtcbiAgcHJpdmF0ZSBmbGFzaFBoYXNlID0gMDtcblxuICBjb25zdHJ1Y3RvcihzY2VuZTogUGhhc2VyLlNjZW5lLCBjYWxsYmFja3M6IEh1ZENhbGxiYWNrcykge1xuICAgIHRoaXMuc2NlbmUgPSBzY2VuZTtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcblxuICAgIHRoaXMucm9vdCA9IHNjZW5lLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNTApO1xuXG4gICAgLy8gLS0tIFRPUCBTVFJJUCAtLS1cbiAgICB0aGlzLnRvcEdmeCA9IHNjZW5lLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMucm9vdC5hZGQodGhpcy50b3BHZngpO1xuXG4gICAgdGhpcy5sZWdUZXh0ID0gc2NlbmUuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnTEVHIDEgXHUwMEI3IEVNRVJBTEQgVkFMTEVZJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Y4ZTdjMicsXG4gICAgICAgIHN0cm9rZTogJyMyYjFiMGUnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLmRpc3RUZXh0ID0gc2NlbmUuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnMG0gLyA0ODAwbScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZThhOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLnNjb3JlVGV4dCA9IHNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NDT1JFIDAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmY2ZGUnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMC41KTtcblxuICAgIHRoaXMud2luZEJhZGdlVGV4dCA9IHNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0NBTE0gQUlSJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZDhmM2ZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLnJvb3QuYWRkKFt0aGlzLmxlZ1RleHQsIHRoaXMuZGlzdFRleHQsIHRoaXMuc2NvcmVUZXh0LCB0aGlzLndpbmRCYWRnZVRleHRdKTtcblxuICAgIC8vIE11dGUgJiBQYXVzZSBicmFzcyBidXR0b25zICh0b3AtcmlnaHQpXG4gICAgdGhpcy5tdXRlTGFiZWwgPSBzY2VuZS5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTRlgnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmOWU3YmUnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLm11dGVCdG4gPSB0aGlzLmNyZWF0ZU1pbmlCcmFzc0J1dHRvbih0aGlzLm11dGVMYWJlbCwgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVNdXRlKCkpO1xuXG4gICAgY29uc3QgcGF1c2VUeHQgPSBzY2VuZS5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdJSScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Y5ZTdiZScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMucGF1c2VCdG4gPSB0aGlzLmNyZWF0ZU1pbmlCcmFzc0J1dHRvbihwYXVzZVR4dCwgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVQYXVzZSgpKTtcbiAgICB0aGlzLnJvb3QuYWRkKFt0aGlzLm11dGVCdG4sIHRoaXMucGF1c2VCdG5dKTtcblxuICAgIC8vIFpvbmUgLyBwaWNrdXAgYWxlcnQgYmFubmVyXG4gICAgdGhpcy5hbGVydFRleHQgPSBzY2VuZS5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmM2NmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzI1MTUwOScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRBbHBoYSgwKTtcbiAgICB0aGlzLnJvb3QuYWRkKHRoaXMuYWxlcnRUZXh0KTtcblxuICAgIC8vIC0tLSBCT1RUT00gQlJBU1MgSU5TVFJVTUVOVCBDTFVTVEVSIC0tLVxuICAgIHRoaXMucGFuZWxDb250YWluZXIgPSBzY2VuZS5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMucGFuZWxHZnggPSBzY2VuZS5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnBhbmVsQ29udGFpbmVyLmFkZCh0aGlzLnBhbmVsR2Z4KTtcblxuICAgIHRoaXMuY2hhcmxlc0Zvcm11bGEgPSBzY2VuZS5hZGRcbiAgICAgIC50ZXh0KC0xNjgsIC01MCwgJ0NIQVJMRVMgIFZcdTIwODEvVFx1MjA4MSA9IFZcdTIwODIvVFx1MjA4MicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2U4Yzk4YScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy50ZW1wUmVhZG91dCA9IHNjZW5lLmFkZFxuICAgICAgLnRleHQoLTE2OCwgLTIsICczNTAgSycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjRkNCcsXG4gICAgICAgIHN0cm9rZTogJyMyNDE0MGEnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDIsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy52b2xSZWFkb3V0ID0gc2NlbmUuYWRkXG4gICAgICAudGV4dCgtMTY4LCAxNywgJzExNyBtXHUwMEIzJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZkNTgwJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmZ1ZWxSZWFkb3V0ID0gc2NlbmUuYWRkXG4gICAgICAudGV4dCgwLCAtMTQsICdQUk9QQU5FIDEwMCUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmViYjgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMudmFsdmVCYWRnZSA9IHNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgMjYsICdWQUxWRSBNay5JIFx1MDBCNyAxLjB4Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjVkMjdhJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmdheUx1c3NhY0Zvcm11bGEgPSBzY2VuZS5hZGRcbiAgICAgIC50ZXh0KDE2OCwgLTUwLCAnR0FZLUxVU1NBQyAgUFx1MjA4MS9UXHUyMDgxID0gUFx1MjA4Mi9UXHUyMDgyJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZThjOThhJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnByZXNzUmVhZG91dCA9IHNjZW5lLmFkZFxuICAgICAgLnRleHQoMTY4LCAtMiwgJzE1NSBrUGEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmY0ZDQnLFxuICAgICAgICBzdHJva2U6ICcjMjQxNDBhJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAyLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMucHJlc3NTdGF0dXMgPSBzY2VuZS5hZGRcbiAgICAgIC50ZXh0KDE2OCwgMTcsICdTQUZFJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjOWJmMGE4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnBhbmVsQ29udGFpbmVyLmFkZChbXG4gICAgICB0aGlzLmNoYXJsZXNGb3JtdWxhLFxuICAgICAgdGhpcy50ZW1wUmVhZG91dCxcbiAgICAgIHRoaXMudm9sUmVhZG91dCxcbiAgICAgIHRoaXMuZnVlbFJlYWRvdXQsXG4gICAgICB0aGlzLnZhbHZlQmFkZ2UsXG4gICAgICB0aGlzLmdheUx1c3NhY0Zvcm11bGEsXG4gICAgICB0aGlzLnByZXNzUmVhZG91dCxcbiAgICAgIHRoaXMucHJlc3NTdGF0dXMsXG4gICAgXSk7XG4gICAgdGhpcy5yb290LmFkZCh0aGlzLnBhbmVsQ29udGFpbmVyKTtcblxuICAgIC8vIC0tLSBESUVHRVRJQyBCUkFTUyBUT1VDSCAvIENMSUNLIENPTlRST0xTIC0tLVxuICAgIHRoaXMuYnVybkdmeCA9IHNjZW5lLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuYnVybkxhYmVsID0gc2NlbmUuYWRkXG4gICAgICAudGV4dCgwLCAwLCBpc1RvdWNoUHJpbWFyeSgpID8gJ0JVUk4nIDogJ0JVUk5cXG5bU1BBQ0VdJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICBjb2xvcjogJyNmZmY2ZGEnLFxuICAgICAgICBzdHJva2U6ICcjM2ExNjA4JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmJ1cm5CdG4gPSB0aGlzLmNyZWF0ZUhvbGRCdXR0b24oODQsIDcyLCB0aGlzLmJ1cm5HZngsIHRoaXMuYnVybkxhYmVsLCAoZG93bikgPT4ge1xuICAgICAgdGhpcy5wb2ludGVyQnVybmVyID0gZG93bjtcbiAgICB9KTtcblxuICAgIHRoaXMudmVudEdmeCA9IHNjZW5lLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IHZlbnRMYWJlbCA9IHNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgMCwgaXNUb3VjaFByaW1hcnkoKSA/ICdWRU5UJyA6ICdWRU5UIFtTXScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Q5ZjRmZicsXG4gICAgICAgIHN0cm9rZTogJyMxMDI5MzgnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudmVudEJ0biA9IHRoaXMuY3JlYXRlSG9sZEJ1dHRvbig3NiwgNDQsIHRoaXMudmVudEdmeCwgdmVudExhYmVsLCAoZG93bikgPT4ge1xuICAgICAgdGhpcy5wb2ludGVyVmVudCA9IGRvd247XG4gICAgfSk7XG5cbiAgICBjb25zdCBsZWZ0R2Z4ID0gc2NlbmUuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5kcmF3VHJpbUJ1dHRvbihsZWZ0R2Z4LCBmYWxzZSk7XG4gICAgY29uc3QgbGVmdFR4dCA9IHNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1x1MjVDMCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZiZTZiNicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudHJpbUxlZnRCdG4gPSB0aGlzLmNyZWF0ZUhvbGRCdXR0b24oNTIsIDUyLCBsZWZ0R2Z4LCBsZWZ0VHh0LCAoZG93bikgPT4ge1xuICAgICAgdGhpcy5wb2ludGVyVHJpbUxlZnQgPSBkb3duO1xuICAgICAgdGhpcy5kcmF3VHJpbUJ1dHRvbihsZWZ0R2Z4LCBkb3duKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IHJpZ2h0R2Z4ID0gc2NlbmUuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5kcmF3VHJpbUJ1dHRvbihyaWdodEdmeCwgZmFsc2UpO1xuICAgIGNvbnN0IHJpZ2h0VHh0ID0gc2NlbmUuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnXHUyNUI2Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmJlNmI2JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy50cmltUmlnaHRCdG4gPSB0aGlzLmNyZWF0ZUhvbGRCdXR0b24oNTIsIDUyLCByaWdodEdmeCwgcmlnaHRUeHQsIChkb3duKSA9PiB7XG4gICAgICB0aGlzLnBvaW50ZXJUcmltUmlnaHQgPSBkb3duO1xuICAgICAgdGhpcy5kcmF3VHJpbUJ1dHRvbihyaWdodEdmeCwgZG93bik7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJvb3QuYWRkKFt0aGlzLmJ1cm5CdG4sIHRoaXMudmVudEJ0biwgdGhpcy50cmltTGVmdEJ0biwgdGhpcy50cmltUmlnaHRCdG5dKTtcbiAgICB0aGlzLnJvb3Quc2V0U2Nyb2xsRmFjdG9yKDAsIDAsIHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVNaW5pQnJhc3NCdXR0b24oXG4gICAgbGFiZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0LFxuICAgIG9uQ2xpY2s6ICgpID0+IHZvaWRcbiAgKTogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciB7XG4gICAgY29uc3QgYyA9IHRoaXMuc2NlbmUuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICBjb25zdCBiZyA9IHRoaXMuc2NlbmUuYWRkLmdyYXBoaWNzKCk7XG4gICAgYmcuZmlsbFN0eWxlKDB4M2EyNDE0LCAwLjkpO1xuICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtMjQsIC0yMCwgNDgsIDQwLCAxMCk7XG4gICAgYmcubGluZVN0eWxlKDIsIDB4ZDhhODUyLCAwLjk1KTtcbiAgICBiZy5zdHJva2VSb3VuZGVkUmVjdCgtMjQsIC0yMCwgNDgsIDQwLCAxMCk7XG4gICAgYy5hZGQoW2JnLCBsYWJlbF0pO1xuXG4gICAgY29uc3QgaGl0ID0gbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgtMjQsIC0yMCwgNDgsIDQwKTtcbiAgICBjLnNldEludGVyYWN0aXZlKGhpdCwgUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zKTtcbiAgICBjLm9uKCdwb2ludGVyZG93bicsICgpID0+IG9uQ2xpY2soKSk7XG4gICAgYy5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gICAgcmV0dXJuIGM7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUhvbGRCdXR0b24oXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICBnZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICBsYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQsXG4gICAgb25TdGF0ZTogKGRvd246IGJvb2xlYW4pID0+IHZvaWRcbiAgKTogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciB7XG4gICAgY29uc3QgYyA9IHRoaXMuc2NlbmUuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICBjLmFkZChbZ2Z4LCBsYWJlbF0pO1xuICAgIGNvbnN0IGhpdCA9IG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoLXcgLyAyLCAtaCAvIDIsIHcsIGgpO1xuICAgIGMuc2V0SW50ZXJhY3RpdmUoaGl0LCBQaGFzZXIuR2VvbS5SZWN0YW5nbGUuQ29udGFpbnMpO1xuICAgIGMub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gb25TdGF0ZSh0cnVlKSk7XG4gICAgYy5vbigncG9pbnRlcnVwJywgKCkgPT4gb25TdGF0ZShmYWxzZSkpO1xuICAgIGMub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiBvblN0YXRlKGZhbHNlKSk7XG4gICAgYy5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gICAgcmV0dXJuIGM7XG4gIH1cblxuICBwcml2YXRlIGRyYXdUcmltQnV0dG9uKGdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLCBhY3RpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBnZnguY2xlYXIoKTtcbiAgICBnZnguZmlsbFN0eWxlKGFjdGl2ZSA/IDB4OGE1ODI0IDogMHgzODIzMTQsIDAuODgpO1xuICAgIGdmeC5maWxsUm91bmRlZFJlY3QoLTI2LCAtMjYsIDUyLCA1MiwgMTIpO1xuICAgIGdmeC5saW5lU3R5bGUoMi41LCBhY3RpdmUgPyAweGZmZGY4YiA6IDB4Y2ZhMDRjLCAwLjk1KTtcbiAgICBnZnguc3Ryb2tlUm91bmRlZFJlY3QoLTI2LCAtMjYsIDUyLCA1MiwgMTIpO1xuICB9XG5cbiAgcHVibGljIHNob3dBbGVydChtZXNzYWdlOiBzdHJpbmcsIGNvbG9yID0gJyNmZmYzY2YnLCBkdXJhdGlvbiA9IDIuMCk6IHZvaWQge1xuICAgIHRoaXMuYWxlcnRUZXh0LnNldFRleHQobWVzc2FnZSk7XG4gICAgdGhpcy5hbGVydFRleHQuc2V0Q29sb3IoY29sb3IpO1xuICAgIHRoaXMuYWxlcnRUZXh0LnNldEFscGhhKDEpO1xuICAgIHRoaXMuYWxlcnRUaW1lciA9IGR1cmF0aW9uO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkVmlzdWFsKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlTGFiZWwuc2V0VGV4dChtdXRlZCA/ICdNVVRFJyA6ICdTRlgnKTtcbiAgICB0aGlzLm11dGVMYWJlbC5zZXRDb2xvcihtdXRlZCA/ICcjZjI5YjliJyA6ICcjZjllN2JlJyk7XG4gIH1cblxuICBwdWJsaWMgbGF5b3V0KHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy52aWV3VyA9IHdpZHRoO1xuICAgIHRoaXMudmlld0ggPSBoZWlnaHQ7XG5cbiAgICBjb25zdCBjb21wYWN0ID0gaGVpZ2h0IDwgNDgwIHx8IHdpZHRoIDwgNzYwO1xuICAgIHRoaXMucGFuZWxTY2FsZSA9IGNvbXBhY3QgPyBNYXRoLm1pbigwLjg0LCAod2lkdGggLSAyNTApIC8gNTEwKSA6IE1hdGgubWluKDEuMCwgKHdpZHRoIC0gMjYwKSAvIDUyMCk7XG4gICAgdGhpcy5wYW5lbFNjYWxlID0gTWF0aC5tYXgoMC42MiwgdGhpcy5wYW5lbFNjYWxlKTtcblxuICAgIC8vIFRvcCBiYXIgbGF5b3V0IChjZW50ZXJlZCwgc2FmZWx5IGNsZWFyIG9mIHRvcC1sZWZ0IGhvc3QgbWVudSlcbiAgICBjb25zdCB0b3BZID0gY29tcGFjdCA/IDI0IDogMzA7XG4gICAgY29uc3QgYmFyVyA9IE1hdGgubWluKHdpZHRoIC0gMjEwLCBjb21wYWN0ID8gNDIwIDogNTQwKTtcbiAgICBjb25zdCBiYXJYID0gd2lkdGggKiAwLjU7XG5cbiAgICB0aGlzLmxlZ1RleHQuc2V0UG9zaXRpb24oYmFyWCwgdG9wWSAtIDgpO1xuICAgIHRoaXMubGVnVGV4dC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnKTtcbiAgICB0aGlzLmRpc3RUZXh0LnNldFBvc2l0aW9uKGJhclgsIHRvcFkgKyAxMik7XG4gICAgdGhpcy5kaXN0VGV4dC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEycHgnIDogJzE0cHgnKTtcblxuICAgIHRoaXMud2luZEJhZGdlVGV4dC5zZXRQb3NpdGlvbihiYXJYIC0gYmFyVyAqIDAuNDYsIHRvcFkgKyAyKTtcbiAgICB0aGlzLndpbmRCYWRnZVRleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4Jyk7XG4gICAgdGhpcy5zY29yZVRleHQuc2V0UG9zaXRpb24oYmFyWCArIGJhclcgKiAwLjQ2LCB0b3BZICsgMik7XG4gICAgdGhpcy5zY29yZVRleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4Jyk7XG5cbiAgICB0aGlzLnBhdXNlQnRuLnNldFBvc2l0aW9uKHdpZHRoIC0gMzYsIHRvcFkgKyAyKTtcbiAgICB0aGlzLm11dGVCdG4uc2V0UG9zaXRpb24od2lkdGggLSA5MiwgdG9wWSArIDIpO1xuXG4gICAgdGhpcy5hbGVydFRleHQuc2V0UG9zaXRpb24od2lkdGggKiAwLjUsIHRvcFkgKyAoY29tcGFjdCA/IDQ4IDogNjQpKTtcblxuICAgIC8vIEJvdHRvbSBicmFzcyBpbnN0cnVtZW50IGNsdXN0ZXJcbiAgICBjb25zdCBwYW5lbFkgPSBoZWlnaHQgLSAoY29tcGFjdCA/IDUyIDogNjYpO1xuICAgIHRoaXMucGFuZWxDb250YWluZXIuc2V0UG9zaXRpb24od2lkdGggKiAwLjUsIHBhbmVsWSk7XG4gICAgdGhpcy5wYW5lbENvbnRhaW5lci5zZXRTY2FsZSh0aGlzLnBhbmVsU2NhbGUpO1xuXG4gICAgLy8gQ29udHJvbHM6IGJvdHRvbS1sZWZ0IHRyaW0sIGJvdHRvbS1yaWdodCBidXJuICsgdmVudFxuICAgIGNvbnN0IGN0cmxTY2FsZSA9IGNvbXBhY3QgPyAwLjg4IDogMS4wO1xuICAgIHRoaXMudHJpbUxlZnRCdG4uc2V0U2NhbGUoY3RybFNjYWxlKS5zZXRQb3NpdGlvbig0NCwgaGVpZ2h0IC0gKGNvbXBhY3QgPyA0MiA6IDUyKSk7XG4gICAgdGhpcy50cmltUmlnaHRCdG4uc2V0U2NhbGUoY3RybFNjYWxlKS5zZXRQb3NpdGlvbigxMDQsIGhlaWdodCAtIChjb21wYWN0ID8gNDIgOiA1MikpO1xuXG4gICAgdGhpcy5idXJuQnRuLnNldFNjYWxlKGN0cmxTY2FsZSkuc2V0UG9zaXRpb24od2lkdGggLSA2MCwgaGVpZ2h0IC0gKGNvbXBhY3QgPyA0OCA6IDU4KSk7XG4gICAgdGhpcy52ZW50QnRuXG4gICAgICAuc2V0U2NhbGUoY3RybFNjYWxlKVxuICAgICAgLnNldFBvc2l0aW9uKHdpZHRoIC0gNjAsIGhlaWdodCAtIChjb21wYWN0ID8gMTA2IDogMTI2KSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKFxuICAgIHN0YXRlOiBHYXNQaHlzaWNzU3RhdGUsXG4gICAgZGlzdGFuY2VNOiBudW1iZXIsXG4gICAgdG90YWxEaXN0YW5jZU06IG51bWJlcixcbiAgICBzY29yZTogbnVtYmVyLFxuICAgIGR0OiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5mbGFzaFBoYXNlICs9IGR0ICogMTA7XG5cbiAgICAvLyBVcGRhdGUgdG9wIHN0cmlwXG4gICAgY29uc3QgY29tcGFjdCA9IHRoaXMudmlld0ggPCA0ODAgfHwgdGhpcy52aWV3VyA8IDc2MDtcbiAgICBjb25zdCB0b3BZID0gY29tcGFjdCA/IDI0IDogMzA7XG4gICAgY29uc3QgYmFyVyA9IE1hdGgubWluKHRoaXMudmlld1cgLSAyMTAsIGNvbXBhY3QgPyA0MjAgOiA1NDApO1xuICAgIGNvbnN0IGJhclggPSB0aGlzLnZpZXdXICogMC41O1xuICAgIGNvbnN0IHByb2dyZXNzID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgZGlzdGFuY2VNIC8gdG90YWxEaXN0YW5jZU0pKTtcblxuICAgIHRoaXMudG9wR2Z4LmNsZWFyKCk7XG4gICAgLy8gT3JuYXRlIGRhcmstbWFob2dhbnkgJiBicmFzcyB0b3AgcGxhcXVlXG4gICAgdGhpcy50b3BHZnguZmlsbFN0eWxlKDB4MjgxOTBlLCAwLjg0KTtcbiAgICB0aGlzLnRvcEdmeC5maWxsUm91bmRlZFJlY3QoYmFyWCAtIGJhclcgLyAyLCB0b3BZIC0gMjIsIGJhclcsIDQ2LCAxMik7XG4gICAgdGhpcy50b3BHZngubGluZVN0eWxlKDIsIDB4ZDhhODUyLCAwLjkyKTtcbiAgICB0aGlzLnRvcEdmeC5zdHJva2VSb3VuZGVkUmVjdChiYXJYIC0gYmFyVyAvIDIsIHRvcFkgLSAyMiwgYmFyVywgNDYsIDEyKTtcblxuICAgIC8vIENvdXJzZSBwcm9ncmVzcyB0cmFja1xuICAgIGNvbnN0IHRyYWNrVyA9IGJhclcgKiAwLjQyO1xuICAgIGNvbnN0IHRyYWNrWCA9IGJhclggLSB0cmFja1cgLyAyO1xuICAgIGNvbnN0IHRyYWNrWSA9IHRvcFkgKyAyMTtcbiAgICB0aGlzLnRvcEdmeC5maWxsU3R5bGUoMHgxODEwMGEsIDAuOTUpO1xuICAgIHRoaXMudG9wR2Z4LmZpbGxSb3VuZGVkUmVjdCh0cmFja1gsIHRyYWNrWSAtIDMsIHRyYWNrVywgNiwgMyk7XG4gICAgdGhpcy50b3BHZnguZmlsbFN0eWxlKDB4ZjViOTQ3LCAxKTtcbiAgICB0aGlzLnRvcEdmeC5maWxsUm91bmRlZFJlY3QodHJhY2tYLCB0cmFja1kgLSAzLCBNYXRoLm1heCg0LCB0cmFja1cgKiBwcm9ncmVzcyksIDYsIDMpO1xuXG4gICAgdGhpcy5sZWdUZXh0LnNldFRleHQoZ2V0TGVnTmFtZUZvckRpc3RhbmNlKGRpc3RhbmNlTSkpO1xuICAgIHRoaXMuZGlzdFRleHQuc2V0VGV4dChgJHtNYXRoLnJvdW5kKGRpc3RhbmNlTSl9bSAvICR7dG90YWxEaXN0YW5jZU19bWApO1xuICAgIHRoaXMuc2NvcmVUZXh0LnNldFRleHQoYFNDT1JFICR7TWF0aC5yb3VuZChzY29yZSl9YCk7XG5cbiAgICAvLyBXaW5kIC8gQ29sZCBGcm9udCBiYWRnZVxuICAgIGlmIChzdGF0ZS5pbkNvbGRGcm9udCkge1xuICAgICAgdGhpcy53aW5kQmFkZ2VUZXh0LnNldFRleHQoYFx1Mjc0NCAke01hdGgucm91bmQoc3RhdGUuYW1iaWVudFRlbXBLKX1LIEZST05UYCk7XG4gICAgICB0aGlzLndpbmRCYWRnZVRleHQuc2V0Q29sb3IoJyM4ZGUyZmYnKTtcbiAgICB9IGVsc2UgaWYgKHN0YXRlLndpbmRYID4gMTUpIHtcbiAgICAgIHRoaXMud2luZEJhZGdlVGV4dC5zZXRUZXh0KGBHQUxFIFx1MjVCNlx1MjVCNiArJHtNYXRoLnJvdW5kKHN0YXRlLndpbmRYKX1gKTtcbiAgICAgIHRoaXMud2luZEJhZGdlVGV4dC5zZXRDb2xvcignI2E3ZjVjMicpO1xuICAgIH0gZWxzZSBpZiAoc3RhdGUud2luZFggPCAtMTUpIHtcbiAgICAgIHRoaXMud2luZEJhZGdlVGV4dC5zZXRUZXh0KGBcdTI1QzBcdTI1QzAgR0FMRSAke01hdGgucm91bmQoc3RhdGUud2luZFgpfWApO1xuICAgICAgdGhpcy53aW5kQmFkZ2VUZXh0LnNldENvbG9yKCcjZmZiODg1Jyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMud2luZEJhZGdlVGV4dC5zZXRUZXh0KGBBSVIgJHtNYXRoLnJvdW5kKHN0YXRlLmFtYmllbnRUZW1wSyl9S2ApO1xuICAgICAgdGhpcy53aW5kQmFkZ2VUZXh0LnNldENvbG9yKCcjZTRlY2Y1Jyk7XG4gICAgfVxuXG4gICAgLy8gRmFkZSBhbGVydCB0b2FzdFxuICAgIGlmICh0aGlzLmFsZXJ0VGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmFsZXJ0VGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5hbGVydFRpbWVyIDwgMC40NSkge1xuICAgICAgICB0aGlzLmFsZXJ0VGV4dC5zZXRBbHBoYShNYXRoLm1heCgwLCB0aGlzLmFsZXJ0VGltZXIgLyAwLjQ1KSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gLS0tIERSQVcgQlJBU1MgSU5TVFJVTUVOVCBDTFVTVEVSIC0tLVxuICAgIGNvbnN0IGcgPSB0aGlzLnBhbmVsR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIEJhc2UgbWFob2dhbnkgJiBicmFzcyBpbnN0cnVtZW50IGRlY2tcbiAgICBnLmZpbGxTdHlsZSgweDI4MTgwZCwgMC44OCk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoLTI2NCwgLTYyLCA1MjgsIDExOCwgMTYpO1xuICAgIGcubGluZVN0eWxlKDMsIDB4ZDlhNjRlLCAwLjk1KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC0yNjQsIC02MiwgNTI4LCAxMTgsIDE2KTtcbiAgICBnLmxpbmVTdHlsZSgxLCAweDZiNDcyMCwgMC45KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC0yNTgsIC01NiwgNTE2LCAxMDYsIDEyKTtcblxuICAgIC8vIDEuIExFRlQgRElBTDogQ2hhcmxlcydzIExhdyAoRW52ZWxvcGUgVGVtcCBLICYgVm9sdW1lIG1eMylcbiAgICBjb25zdCB0ZW1wTm9ybSA9IFBoYXNlci5NYXRoLkNsYW1wKChzdGF0ZS50ZW1wRW52SyAtIFRfRU5WX01JTikgLyAoVF9FTlZfTUFYIC0gVF9FTlZfTUlOKSwgMCwgMSk7XG4gICAgY29uc3QgbGlmdFBvc2l0aXZlID0gc3RhdGUudm9sdW1lTTMgPj0gVl9ORVVUUkFMO1xuICAgIGNvbnN0IHRlbXBDb2xvciA9XG4gICAgICBzdGF0ZS50ZW1wRW52SyA8IDMxMCA/IDB4NTZjOGZmIDogc3RhdGUudGVtcEVudksgPCAzNjUgPyAweGY1YzA0ZiA6IDB4ZmY3YjM4O1xuXG4gICAgdGhpcy5kcmF3QnJhc3NEaWFsKGcsIC0xNjgsIDYsIDQzLCB0ZW1wTm9ybSwgdGVtcENvbG9yLCBmYWxzZSwgMC41Mik7XG4gICAgdGhpcy50ZW1wUmVhZG91dC5zZXRUZXh0KGAke01hdGgucm91bmQoc3RhdGUudGVtcEVudkspfSBLYCk7XG4gICAgdGhpcy50ZW1wUmVhZG91dC5zZXRDb2xvcihzdGF0ZS50ZW1wRW52SyA8IDMxMCA/ICcjOWRlNmZmJyA6ICcjZmZmNGQ0Jyk7XG4gICAgdGhpcy52b2xSZWFkb3V0LnNldFRleHQoYCR7c3RhdGUudm9sdW1lTTMudG9GaXhlZCgwKX0gbVx1MDBCMyAke2xpZnRQb3NpdGl2ZSA/ICdcdTI1QjInIDogJ1x1MjVCQyd9YCk7XG4gICAgdGhpcy52b2xSZWFkb3V0LnNldENvbG9yKGxpZnRQb3NpdGl2ZSA/ICcjZmZkOTdkJyA6ICcjOGZkNmZmJyk7XG5cbiAgICAvLyAyLiBDRU5URVI6IFByb3BhbmUgRnVlbCBCYXIgJiBWYWx2ZSBUaWVyXG4gICAgY29uc3QgZnVlbE5vcm0gPSBQaGFzZXIuTWF0aC5DbGFtcChzdGF0ZS5mdWVsIC8gMTAwLCAwLCAxKTtcbiAgICBjb25zdCBmdWVsQ29sb3IgPSBmdWVsTm9ybSA8IDAuMjIgPyAweGZmNGU0MiA6IGZ1ZWxOb3JtIDwgMC40NSA/IDB4ZjVhNjMxIDogMHhmNGM3NTI7XG4gICAgZy5maWxsU3R5bGUoMHgxNjBlMDgsIDAuOTUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC02NCwgLTIsIDEyOCwgMTYsIDYpO1xuICAgIGcuZmlsbFN0eWxlKGZ1ZWxDb2xvciwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoLTYyLCAwLCBNYXRoLm1heCgwLCAxMjQgKiBmdWVsTm9ybSksIDEyLCA1KTtcbiAgICBnLmxpbmVTdHlsZSgxLjUsIDB4Yzc5NTQzLCAwLjk1KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC02NCwgLTIsIDEyOCwgMTYsIDYpO1xuXG4gICAgdGhpcy5mdWVsUmVhZG91dC5zZXRUZXh0KGBQUk9QQU5FICR7TWF0aC5yb3VuZChzdGF0ZS5mdWVsKX0lYCk7XG4gICAgdGhpcy5mdWVsUmVhZG91dC5zZXRDb2xvcihmdWVsTm9ybSA8IDAuMjIgPyAnI2ZmOGI4MicgOiAnI2ZmZWJiOCcpO1xuXG4gICAgY29uc3Qgcm9tYW4gPSBbJ0knLCAnSUknLCAnSUlJJywgJ0lWJ11bTWF0aC5taW4oMywgTWF0aC5tYXgoMCwgc3RhdGUudmFsdmVUaWVyIC0gMSkpXTtcbiAgICBjb25zdCBlZmYgPSAoMSArIChzdGF0ZS52YWx2ZVRpZXIgLSAxKSAqIDAuMjUpLnRvRml4ZWQoMik7XG4gICAgdGhpcy52YWx2ZUJhZGdlLnNldFRleHQoYFZBTFZFIE1rLiR7cm9tYW59IFx1MDBCNyAke2VmZn14YCk7XG5cbiAgICAvLyAzLiBSSUdIVCBESUFMOiBHYXktTHVzc2FjJ3MgTGF3IChSaWdpZCBUYW5rIFByZXNzdXJlIGtQYSlcbiAgICBjb25zdCBwTWluID0gMTE1O1xuICAgIGNvbnN0IHBOb3JtID0gUGhhc2VyLk1hdGguQ2xhbXAoKHN0YXRlLnByZXNzdXJlS1BhIC0gcE1pbikgLyAoUF9SRURMSU5FX0tQQSAtIHBNaW4pLCAwLCAxKTtcbiAgICBjb25zdCBpc1dhcm4gPSBzdGF0ZS5wcmVzc3VyZUtQYSA+PSBQX1dBUk5fS1BBO1xuICAgIGNvbnN0IGlzRGFuZ2VyID0gc3RhdGUucHJlc3N1cmVLUGEgPj0gUF9SRURMSU5FX0tQQSAtIDE0O1xuICAgIGNvbnN0IGZsYXNoT24gPSBpc1dhcm4gJiYgTWF0aC5zaW4odGhpcy5mbGFzaFBoYXNlICogKGlzRGFuZ2VyID8gMi4xIDogMS4yKSkgPiAwO1xuICAgIGNvbnN0IHByZXNzQ29sb3IgPSBpc1dhcm4gPyAoZmxhc2hPbiA/IDB4ZmYyYjJiIDogMHhmZjcwNDMpIDogcE5vcm0gPiAwLjU4ID8gMHhmNWI5NDIgOiAweDZkZTA4ZDtcblxuICAgIHRoaXMuZHJhd0JyYXNzRGlhbChnLCAxNjgsIDYsIDQzLCBwTm9ybSwgcHJlc3NDb2xvciwgZmxhc2hPbiwgKFBfV0FSTl9LUEEgLSBwTWluKSAvIChQX1JFRExJTkVfS1BBIC0gcE1pbikpO1xuICAgIHRoaXMucHJlc3NSZWFkb3V0LnNldFRleHQoYCR7TWF0aC5yb3VuZChzdGF0ZS5wcmVzc3VyZUtQYSl9IGtQYWApO1xuICAgIHRoaXMucHJlc3NSZWFkb3V0LnNldENvbG9yKGlzV2FybiA/IChmbGFzaE9uID8gJyNmZjRhNGEnIDogJyNmZmNmOWUnKSA6ICcjZmZmNGQ0Jyk7XG4gICAgdGhpcy5wcmVzc1N0YXR1cy5zZXRUZXh0KGlzRGFuZ2VyID8gJ1JFRExJTkUhJyA6IGlzV2FybiA/ICdISUdIIFAhJyA6ICdTQUZFJyk7XG4gICAgdGhpcy5wcmVzc1N0YXR1cy5zZXRDb2xvcihpc1dhcm4gPyAnI2ZmNjQ2NCcgOiAnIzliZjBhOCcpO1xuXG4gICAgLy8gVXBkYXRlIEJ1cm4gJiBWZW50IGJyYXNzIGJ1dHRvbiB2aXN1YWxzXG4gICAgdGhpcy5kcmF3QnVybkJ1dHRvbihzdGF0ZS5idXJuZXJPbiwgc3RhdGUuZnVlbCA+IDApO1xuICAgIHRoaXMuZHJhd1ZlbnRCdXR0b24oc3RhdGUudmVudGluZywgaXNXYXJuKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JyYXNzRGlhbChcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHJhZGl1czogbnVtYmVyLFxuICAgIG5vcm06IG51bWJlcixcbiAgICBhcmNDb2xvcjogbnVtYmVyLFxuICAgIGZsYXNoUmVkOiBib29sZWFuLFxuICAgIG1hcmtlck5vcm06IG51bWJlclxuICApOiB2b2lkIHtcbiAgICAvLyBHbG93aW5nIGRhbmdlciBoYWxvIGJlaGluZCBkaWFsIGlmIG5lYXIgcmVkbGluZVxuICAgIGlmIChmbGFzaFJlZCkge1xuICAgICAgZy5maWxsU3R5bGUoMHhmZjIyMjIsIDAuMzQpO1xuICAgICAgZy5maWxsQ2lyY2xlKGN4LCBjeSwgcmFkaXVzICsgOSk7XG4gICAgfVxuXG4gICAgLy8gRGlhbCBmYWNlXG4gICAgZy5maWxsU3R5bGUoZmxhc2hSZWQgPyAweDQ1MTIxMiA6IDB4MWIxMjBiLCAwLjk1KTtcbiAgICBnLmZpbGxDaXJjbGUoY3gsIGN5LCByYWRpdXMpO1xuICAgIGcubGluZVN0eWxlKDMsIGZsYXNoUmVkID8gMHhmZjRjNGMgOiAweGRiYTk1MiwgMSk7XG4gICAgZy5zdHJva2VDaXJjbGUoY3gsIGN5LCByYWRpdXMpO1xuXG4gICAgLy8gR2F1Z2UgYXJjIGZyb20gMTQwIGRlZyB0byA0MDAgZGVnICgyNjAgZGVnIHN3ZWVwKVxuICAgIGNvbnN0IHN0YXJ0UmFkID0gUGhhc2VyLk1hdGguRGVnVG9SYWQoMTQwKTtcbiAgICBjb25zdCBzd2VlcFJhZCA9IFBoYXNlci5NYXRoLkRlZ1RvUmFkKDI2MCk7XG4gICAgY29uc3QgZW5kUmFkID0gc3RhcnRSYWQgKyBzd2VlcFJhZCAqIE1hdGgubWF4KDAuMDIsIG5vcm0pO1xuXG4gICAgLy8gQmFja2dyb3VuZCB0cmFja1xuICAgIGcubGluZVN0eWxlKDYsIDB4M2QyYTE4LCAwLjkpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5hcmMoY3gsIGN5LCByYWRpdXMgLSA3LCBzdGFydFJhZCwgc3RhcnRSYWQgKyBzd2VlcFJhZCwgZmFsc2UpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gQWN0aXZlIGdsb3dpbmcgYXJjXG4gICAgZy5saW5lU3R5bGUoNiwgYXJjQ29sb3IsIDEpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5hcmMoY3gsIGN5LCByYWRpdXMgLSA3LCBzdGFydFJhZCwgZW5kUmFkLCBmYWxzZSk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBUaHJlc2hvbGQgdGljayBtYXJrIChOZXV0cmFsIGxpZnQgb3IgUmVkbGluZSB3YXJuaW5nKVxuICAgIGNvbnN0IG1SYWQgPSBzdGFydFJhZCArIHN3ZWVwUmFkICogbWFya2VyTm9ybTtcbiAgICBjb25zdCBpeCA9IGN4ICsgTWF0aC5jb3MobVJhZCkgKiAocmFkaXVzIC0gMTIpO1xuICAgIGNvbnN0IGl5ID0gY3kgKyBNYXRoLnNpbihtUmFkKSAqIChyYWRpdXMgLSAxMik7XG4gICAgY29uc3Qgb3ggPSBjeCArIE1hdGguY29zKG1SYWQpICogKHJhZGl1cyAtIDIpO1xuICAgIGNvbnN0IG95ID0gY3kgKyBNYXRoLnNpbihtUmFkKSAqIChyYWRpdXMgLSAyKTtcbiAgICBnLmxpbmVTdHlsZSgyLCAweGZmZmZmZiwgMC45KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKGl4LCBpeSk7XG4gICAgZy5saW5lVG8ob3gsIG95KTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0J1cm5CdXR0b24oYWN0aXZlOiBib29sZWFuLCBoYXNGdWVsOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuYnVybkdmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgY29uc3QgZmlsbCA9ICFoYXNGdWVsID8gMHgzYjMzMzAgOiBhY3RpdmUgPyAweGQ0NTIxZSA6IDB4N2MyZjE0O1xuICAgIGNvbnN0IHN0cm9rZSA9ICFoYXNGdWVsID8gMHg3NzZkNjYgOiBhY3RpdmUgPyAweGZmZTA4MiA6IDB4ZTBhODRiO1xuICAgIGcuZmlsbFN0eWxlKGZpbGwsIDAuOTQpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC00MiwgLTM2LCA4NCwgNzIsIDE2KTtcbiAgICBnLmxpbmVTdHlsZSgzLCBzdHJva2UsIDEpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoLTQyLCAtMzYsIDg0LCA3MiwgMTYpO1xuICAgIGlmIChhY3RpdmUgJiYgaGFzRnVlbCkge1xuICAgICAgZy5saW5lU3R5bGUoMiwgMHhmZmI4NGQsIDAuNTUpO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtNDYsIC00MCwgOTIsIDgwLCAxOCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VmVudEJ1dHRvbihhY3RpdmU6IGJvb2xlYW4sIHVyZ2VudDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnZlbnRHZng7XG4gICAgZy5jbGVhcigpO1xuICAgIGNvbnN0IGZpbGwgPSBhY3RpdmUgPyAweDJjNmY4YSA6IHVyZ2VudCA/IDB4NWMyMzIzIDogMHgyMDM1NDI7XG4gICAgY29uc3Qgc3Ryb2tlID0gYWN0aXZlID8gMHg5OWViZmYgOiB1cmdlbnQgPyAweGZmNmU2ZSA6IDB4ODliZmQ2O1xuICAgIGcuZmlsbFN0eWxlKGZpbGwsIDAuOTIpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC0zOCwgLTIyLCA3NiwgNDQsIDEyKTtcbiAgICBnLmxpbmVTdHlsZSgyLCBzdHJva2UsIDEpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoLTM4LCAtMjIsIDc2LCA0NCwgMTIpO1xuICB9XG5cbiAgcHVibGljIGRlc3Ryb3koKTogdm9pZCB7XG4gICAgdGhpcy5yb290LmRlc3Ryb3kodHJ1ZSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5cbmV4cG9ydCBjbGFzcyBSYWxseUF1ZGlvIHtcbiAgcHJpdmF0ZSBzb3VuZDogUGhhc2VyLlNvdW5kLkJhc2VTb3VuZE1hbmFnZXI7XG4gIHByaXZhdGUgYmdtOiBQaGFzZXIuU291bmQuQmFzZVNvdW5kIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYnVybmVyTG9vcDogUGhhc2VyLlNvdW5kLkJhc2VTb3VuZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBidXJuZXJQbGF5aW5nID0gZmFsc2U7XG4gIHByaXZhdGUgd2FybmluZ0Nvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSB3aW5kQ29vbGRvd24gPSAwO1xuXG4gIGNvbnN0cnVjdG9yKHNjZW5lOiBQaGFzZXIuU2NlbmUpIHtcbiAgICB0aGlzLnNvdW5kID0gc2NlbmUuc291bmQ7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGN0eCA9ICh0aGlzLnNvdW5kIGFzIFBoYXNlci5Tb3VuZC5XZWJBdWRpb1NvdW5kTWFuYWdlcikuY29udGV4dDtcbiAgICAgIGlmIChjdHggJiYgY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICB2b2lkIGN0eC5yZXN1bWUoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBXZWJBdWRpbyBjb250ZXh0IHJlc3VtZSBlcnJvcnNcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMuYmdtICYmIHRoaXMuc291bmQuZ2FtZS5jYWNoZS5hdWRpby5leGlzdHMoJ2JnbV9yYWxseScpKSB7XG4gICAgICB0aGlzLmJnbSA9IHRoaXMuc291bmQuYWRkKCdiZ21fcmFsbHknLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogdGhpcy5tdXRlZCA/IDAgOiAwLjM0IH0pO1xuICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5iZ20gJiYgIXRoaXMuYmdtLmlzUGxheWluZykge1xuICAgICAgdGhpcy5iZ20ucGxheSh7IGxvb3A6IHRydWUsIHZvbHVtZTogdGhpcy5tdXRlZCA/IDAgOiAwLjM0IH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZChtdXRlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGU7XG4gICAgdGhpcy5zb3VuZC5tdXRlID0gbXV0ZTtcbiAgICBpZiAodGhpcy5iZ20gJiYgJ3NldFZvbHVtZScgaW4gdGhpcy5iZ20pIHtcbiAgICAgICh0aGlzLmJnbSBhcyBQaGFzZXIuU291bmQuV2ViQXVkaW9Tb3VuZCkuc2V0Vm9sdW1lKG11dGUgPyAwIDogMC4zNCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLnNldE11dGVkKCF0aGlzLm11dGVkKTtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBzZXRCdXJuZXJBY3RpdmUoYWN0aXZlOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnVubG9ja2VkKSByZXR1cm47XG4gICAgaWYgKGFjdGl2ZSAmJiAhdGhpcy5idXJuZXJQbGF5aW5nKSB7XG4gICAgICBpZiAoIXRoaXMuYnVybmVyTG9vcCAmJiB0aGlzLnNvdW5kLmdhbWUuY2FjaGUuYXVkaW8uZXhpc3RzKCdzZnhfYnVybmVyJykpIHtcbiAgICAgICAgdGhpcy5idXJuZXJMb29wID0gdGhpcy5zb3VuZC5hZGQoJ3NmeF9idXJuZXInLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC40MiB9KTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmJ1cm5lckxvb3AgJiYgIXRoaXMuYnVybmVyTG9vcC5pc1BsYXlpbmcpIHtcbiAgICAgICAgdGhpcy5idXJuZXJMb29wLnBsYXkoeyBsb29wOiB0cnVlLCB2b2x1bWU6IHRoaXMubXV0ZWQgPyAwIDogMC40MiB9KTtcbiAgICAgIH1cbiAgICAgIHRoaXMuYnVybmVyUGxheWluZyA9IHRydWU7XG4gICAgfSBlbHNlIGlmICghYWN0aXZlICYmIHRoaXMuYnVybmVyUGxheWluZykge1xuICAgICAgaWYgKHRoaXMuYnVybmVyTG9vcCAmJiB0aGlzLmJ1cm5lckxvb3AuaXNQbGF5aW5nKSB7XG4gICAgICAgIHRoaXMuYnVybmVyTG9vcC5zdG9wKCk7XG4gICAgICB9XG4gICAgICB0aGlzLmJ1cm5lclBsYXlpbmcgPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKGR0OiBudW1iZXIsIHByZXNzdXJlUmF0aW9XYXJuOiBudW1iZXIsIGluV2luZE9yQ29sZDogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICh0aGlzLndhcm5pbmdDb29sZG93biA+IDApIHRoaXMud2FybmluZ0Nvb2xkb3duIC09IGR0O1xuICAgIGlmICh0aGlzLndpbmRDb29sZG93biA+IDApIHRoaXMud2luZENvb2xkb3duIC09IGR0O1xuXG4gICAgaWYgKCF0aGlzLnVubG9ja2VkIHx8IHRoaXMubXV0ZWQpIHJldHVybjtcblxuICAgIC8vIFJhcGlkIGJyYXNzIHRpY2tpbmcvYmVlcGluZyBhcyBwcmVzc3VyZSBhcHByb2FjaGVzIHJlZGxpbmUgKDAuLjEpXG4gICAgaWYgKHByZXNzdXJlUmF0aW9XYXJuID4gMCAmJiB0aGlzLndhcm5pbmdDb29sZG93biA8PSAwKSB7XG4gICAgICB0aGlzLnBsYXlPbmVTaG90KCdzZnhfd2FybmluZycsIDAuMzggKyBwcmVzc3VyZVJhdGlvV2FybiAqIDAuMjUpO1xuICAgICAgdGhpcy53YXJuaW5nQ29vbGRvd24gPSBNYXRoLm1heCgwLjE2LCAwLjQ4IC0gcHJlc3N1cmVSYXRpb1dhcm4gKiAwLjMwKTtcbiAgICB9XG5cbiAgICBpZiAoaW5XaW5kT3JDb2xkICYmIHRoaXMud2luZENvb2xkb3duIDw9IDApIHtcbiAgICAgIHRoaXMucGxheU9uZVNob3QoJ3NmeF93aW5kJywgMC4yNik7XG4gICAgICB0aGlzLndpbmRDb29sZG93biA9IDIuNjtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheU9uZVNob3Qoa2V5OiBzdHJpbmcsIHZvbHVtZSA9IDAuNTUpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudW5sb2NrZWQgfHwgdGhpcy5tdXRlZCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnNvdW5kLmdhbWUuY2FjaGUuYXVkaW8uZXhpc3RzKGtleSkpIHtcbiAgICAgIHRoaXMuc291bmQucGxheShrZXksIHsgdm9sdW1lIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdG9wTG9vcHMoKTogdm9pZCB7XG4gICAgdGhpcy5idXJuZXJQbGF5aW5nID0gZmFsc2U7XG4gICAgaWYgKHRoaXMuYnVybmVyTG9vcCAmJiB0aGlzLmJ1cm5lckxvb3AuaXNQbGF5aW5nKSB7XG4gICAgICB0aGlzLmJ1cm5lckxvb3Auc3RvcCgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBkZXN0cm95KCk6IHZvaWQge1xuICAgIHRoaXMuc3RvcExvb3BzKCk7XG4gICAgaWYgKHRoaXMuYnVybmVyTG9vcCkge1xuICAgICAgdGhpcy5idXJuZXJMb29wLmRlc3Ryb3koKTtcbiAgICAgIHRoaXMuYnVybmVyTG9vcCA9IG51bGw7XG4gICAgfVxuICAgIGlmICh0aGlzLmJnbSkge1xuICAgICAgdGhpcy5iZ20uc3RvcCgpO1xuICAgICAgdGhpcy5iZ20uZGVzdHJveSgpO1xuICAgICAgdGhpcy5iZ20gPSBudWxsO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB0eXBlIHsgUnVuUmVzdWx0IH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgZ2V0Q2FjaGVkUHJvZ3Jlc3MgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyB1cGRhdGVXaW5kb3dHYW1lU3RhdGUgfSBmcm9tICcuLi9tYWluJztcblxuZXhwb3J0IGNsYXNzIFJlc3VsdFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSByZXN1bHQhOiBSdW5SZXN1bHQ7XG4gIHByaXZhdGUgc2t5VGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIG1vdW50YWluVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIGNhcmRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGNhcmRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdHJhbnNpdGlvbmluZyA9IGZhbHNlO1xuICBwcml2YXRlIG9uUmVzaXplQm91bmQhOiAoc2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1Jlc3VsdFNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KGRhdGE/OiBQYXJ0aWFsPFJ1blJlc3VsdD4pOiB2b2lkIHtcbiAgICBjb25zdCBkZWZhdWx0czogUnVuUmVzdWx0ID0ge1xuICAgICAgcmVhc29uOiAndmljdG9yeScsXG4gICAgICB2aWN0b3J5OiB0cnVlLFxuICAgICAgZGlzdGFuY2VNOiA0ODAwLFxuICAgICAgdG90YWxEaXN0YW5jZU06IDQ4MDAsXG4gICAgICBlbGFwc2VkU2VjOiA3Mi40LFxuICAgICAgc2NvcmU6IDQyMDAsXG4gICAgICBjaGVja3BvaW50c1Bhc3NlZDogOCxcbiAgICAgIHRvdGFsQ2hlY2twb2ludHM6IDgsXG4gICAgICB2YWx2ZVRpZXI6IDQsXG4gICAgICBwZWFrVGVtcEs6IDQxMixcbiAgICAgIHBlYWtWb2x1bWVNMzogMTM3LFxuICAgICAgcGVha1ByZXNzdXJlS1BhOiAyMTQsXG4gICAgICBtaW5UZW1wSzogMjkyLFxuICAgICAgc3RhcnM6IDMsXG4gICAgfTtcbiAgICB0aGlzLnJlc3VsdCA9IHsgLi4uZGVmYXVsdHMsIC4uLihkYXRhICYmIHR5cGVvZiBkYXRhLmVsYXBzZWRTZWMgPT09ICdudW1iZXInID8gZGF0YSA6IHt9KSB9O1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnRyYW5zaXRpb25pbmcgPSBmYWxzZTtcblxuICAgIHRoaXMuc2t5VGlsZSA9IHRoaXMuYWRkLnRpbGVTcHJpdGUoMCwgMCwgMTI4MCwgNzIwLCAnc2t5X2JhY2tkcm9wJykuc2V0T3JpZ2luKDAsIDApO1xuICAgIHRoaXMubW91bnRhaW5UaWxlID0gdGhpcy5hZGQudGlsZVNwcml0ZSgwLCAwLCAxMjgwLCA3MjAsICdmYXJfbW91bnRhaW5zJykuc2V0T3JpZ2luKDAsIDApO1xuXG4gICAgdGhpcy5jYXJkQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDIwKTtcbiAgICB0aGlzLmNhcmRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuY2FyZENvbnRhaW5lci5hZGQodGhpcy5jYXJkR2Z4KTtcblxuICAgIGNvbnN0IHIgPSB0aGlzLnJlc3VsdDtcbiAgICBjb25zdCBwcm9ncmVzcyA9IGdldENhY2hlZFByb2dyZXNzKCk7XG5cbiAgICBsZXQgaGVhZGluZyA9ICdSQUxMWSBDT01QTEVURSEnO1xuICAgIGxldCBoZWFkaW5nQ29sb3IgPSAnI2ZmZTQ4Zic7XG4gICAgbGV0IGNoZW1pc3RyeU5vdGUgPVxuICAgICAgXCJTcGxlbmRpZCBhZXJvbmF1dGljcyEgWW91IGJhbGFuY2VkIENoYXJsZXMncyBMYXcgKFZcdTIwODEvVFx1MjA4MSA9IFZcdTIwODIvVFx1MjA4MikgZm9yIGFscGluZSBsaWZ0IHdoaWxlIGtlZXBpbmcgR2F5LUx1c3NhYydzIGNhbmlzdGVyIHByZXNzdXJlIChQXHUyMDgxL1RcdTIwODEgPSBQXHUyMDgyL1RcdTIwODIpIHNhZmVseSBiZWxvdyByZWRsaW5lLlwiO1xuXG4gICAgaWYgKHIucmVhc29uID09PSAncnVwdHVyZScpIHtcbiAgICAgIGhlYWRpbmcgPSAnQ0FOSVNURVIgUlVQVFVSRSEnO1xuICAgICAgaGVhZGluZ0NvbG9yID0gJyNmZjdiNzInO1xuICAgICAgY2hlbWlzdHJ5Tm90ZSA9XG4gICAgICAgIFwiR2F5LUx1c3NhYydzIExhdyAoUFx1MjA4MS9UXHUyMDgxID0gUFx1MjA4Mi9UXHUyMDgyKTogU3VzdGFpbmVkIGJ1cm5pbmcgb3ZlcmhlYXRlZCB0aGUgcmlnaWQgcmVzZXJ2ZSB0YW5rLCBzcGlraW5nIHByZXNzdXJlIHRvIDI2MCBrUGEhIFB1bHNlIHRoZSBidXJuZXIgb3IgaG9sZCBWRU5UIHRvIGJsZWVkIHByZXNzdXJlLlwiO1xuICAgIH0gZWxzZSBpZiAoci5yZWFzb24gPT09ICdjb2xsaXNpb24nKSB7XG4gICAgICBoZWFkaW5nID0gJ0FMUElORSBDUkFTSCEnO1xuICAgICAgaGVhZGluZ0NvbG9yID0gJyNmZmIzN2EnO1xuICAgICAgY2hlbWlzdHJ5Tm90ZSA9XG4gICAgICAgIFwiQ2hhcmxlcydzIExhdyAoVlx1MjA4MS9UXHUyMDgxID0gVlx1MjA4Mi9UXHUyMDgyKTogQ29sZCBhbHBpbmUgZnJvbnRzIHNocmluayBlbnZlbG9wZSB2b2x1bWUgViBhbmQgZHJvcCBsaWZ0LiBQdWxzZSB0aGUgYnVybmVyIGVhcmx5IGJlZm9yZSBpY3kgZG93bmRyYWZ0cyBhbmQgdHJpbSBwYXN0IGNhbnlvbiBwZWFrcy5cIjtcbiAgICB9IGVsc2UgaWYgKHIucmVhc29uID09PSAnZnVlbCcpIHtcbiAgICAgIGhlYWRpbmcgPSAnT1VUIE9GIFBST1BBTkUhJztcbiAgICAgIGhlYWRpbmdDb2xvciA9ICcjZmZkMDg1JztcbiAgICAgIGNoZW1pc3RyeU5vdGUgPVxuICAgICAgICAnWW91ciBwcm9wYW5lIHJlc2VydmVzIHJhbiBkcnkhIENvbGxlY3QgZmxvYXRpbmcgZnVlbCBjYW5pc3RlcnMgYW5kIEJyYXNzIFZhbHZlIFVwZ3JhZGVzIChNay5JSVx1MjAxM0lWKSB0byBidXJuIGxlc3MgcHJvcGFuZSBwZXIgS2VsdmluIGdhaW5lZC4nO1xuICAgIH1cblxuICAgIGNvbnN0IHN0YXJTdHIgPSByLnZpY3RvcnkgPyAnXHUyNjA1Jy5yZXBlYXQoci5zdGFycykgKyAnXHUyNjA2Jy5yZXBlYXQoMyAtIHIuc3RhcnMpIDogJyc7XG5cbiAgICBjb25zdCB0aXRsZVR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMTM4LCBoZWFkaW5nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzM2cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6IGhlYWRpbmdDb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzJjMTUwYScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBzdGFyc1R4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtOTgsIHN0YXJTdHIgfHwgYFJlYWNoZWQgJHtyLmRpc3RhbmNlTX1tIG9mICR7ci50b3RhbERpc3RhbmNlTX1tYCwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogci52aWN0b3J5ID8gJzI0cHgnIDogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6IHIudmljdG9yeSA/ICcjZmZkOTVlJyA6ICcjZjJkOWIyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBub3RlVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC00NCwgY2hlbWlzdHJ5Tm90ZSwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICBjb2xvcjogJyNmOWVkZDYnLFxuICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogNTMwIH0sXG4gICAgICAgIGxpbmVTcGFjaW5nOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHJvbWFuID0gWydJJywgJ0lJJywgJ0lJSScsICdJViddW01hdGgubWluKDMsIE1hdGgubWF4KDAsIHIudmFsdmVUaWVyIC0gMSkpXTtcbiAgICBjb25zdCBzdGF0c0xlZnQgPSBbXG4gICAgICBgU0NPUkU6ICAgICAgICR7ci5zY29yZX0gIChCRVNUICR7TWF0aC5tYXgoci5zY29yZSwgcHJvZ3Jlc3MuYmVzdFNjb3JlKX0pYCxcbiAgICAgIGBESVNUQU5DRTogICAgJHtyLmRpc3RhbmNlTX1tIC8gJHtyLnRvdGFsRGlzdGFuY2VNfW1gLFxuICAgICAgYENIRUNLUE9JTlRTOiAke3IuY2hlY2twb2ludHNQYXNzZWR9IC8gJHtyLnRvdGFsQ2hlY2twb2ludHN9ICAgXHUwMEI3ICAgVkFMVkUgTWsuJHtyb21hbn1gLFxuICAgIF0uam9pbignXFxuJyk7XG5cbiAgICBjb25zdCBzdGF0c1JpZ2h0ID0gW1xuICAgICAgYFRJTUU6ICAgICAgICAke3IuZWxhcHNlZFNlYy50b0ZpeGVkKDEpfXNgLFxuICAgICAgYFBFQUsgVCAvIFY6ICAke3IucGVha1RlbXBLfSBLICAvICAke3IucGVha1ZvbHVtZU0zfSBtXHUwMEIzYCxcbiAgICAgIGBQRUFLIFBSRVNTOiAgJHtyLnBlYWtQcmVzc3VyZUtQYX0ga1BhICAoUkVETElORSAyNjApYCxcbiAgICBdLmpvaW4oJ1xcbicpO1xuXG4gICAgY29uc3QgbGVmdFR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgtMjYwLCAyMiwgc3RhdHNMZWZ0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZThiNScsXG4gICAgICAgIGxpbmVTcGFjaW5nOiA3LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMCk7XG5cbiAgICBjb25zdCByaWdodFR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgyOCwgMjIsIHN0YXRzUmlnaHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjZDhmMWZmJyxcbiAgICAgICAgbGluZVNwYWNpbmc6IDcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwKTtcblxuICAgIGNvbnN0IGZseUFnYWluQnRuID0gdGhpcy5tYWtlQnV0dG9uKC0xMTUsIDEyOCwgJ0ZMWSBBR0FJTicsIDB4OWUzNjEyLCAoKSA9PiB0aGlzLnJlc3RhcnRSdW4oKSk7XG4gICAgY29uc3QgdGl0bGVCdG4gPSB0aGlzLm1ha2VCdXR0b24oMTE1LCAxMjgsICdUSVRMRScsIDB4M2IyYTFjLCAoKSA9PiB0aGlzLmdvVGl0bGUoKSk7XG5cbiAgICB0aGlzLmNhcmRDb250YWluZXIuYWRkKFt0aXRsZVR4dCwgc3RhcnNUeHQsIG5vdGVUeHQsIGxlZnRUeHQsIHJpZ2h0VHh0LCBmbHlBZ2FpbkJ0biwgdGl0bGVCdG5dKTtcblxuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVNQQUNFJywgKCkgPT4gdGhpcy5yZXN0YXJ0UnVuKCkpO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLUVOVEVSJywgKCkgPT4gdGhpcy5yZXN0YXJ0UnVuKCkpO1xuXG4gICAgdGhpcy5vblJlc2l6ZUJvdW5kID0gKHNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHRoaXMuYXBwbHlMYXlvdXQoc2l6ZS53aWR0aCwgc2l6ZS5oZWlnaHQpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG4gICAgdGhpcy5ldmVudHMub25jZShQaGFzZXIuU2NlbmVzLkV2ZW50cy5TSFVURE9XTiwgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmFwcGx5TGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIHVwZGF0ZVdpbmRvd0dhbWVTdGF0ZSh7XG4gICAgICBzY3JlZW46ICdnYW1lb3ZlcicsXG4gICAgICBzY29yZTogci5zY29yZSxcbiAgICAgIGxpdmVzOiAwLFxuICAgICAgZGlzdGFuY2VNOiByLmRpc3RhbmNlTSxcbiAgICAgIGZ1ZWw6IHIucmVhc29uID09PSAnZnVlbCcgPyAwIDogNTAsXG4gICAgICB0ZW1wRW52Szogci5wZWFrVGVtcEssXG4gICAgICB2b2x1bWVNMzogci5wZWFrVm9sdW1lTTMsXG4gICAgICBwcmVzc3VyZUtQYTogci5wZWFrUHJlc3N1cmVLUGEsXG4gICAgICB2YWx2ZVRpZXI6IHIudmFsdmVUaWVyLFxuICAgICAgcGF1c2VkOiBmYWxzZSxcbiAgICAgIHBsYXllcjogeyB4OiAxODAgKyByLmRpc3RhbmNlTSAqIDIuNSwgeTogMzQwLCB2eDogMCwgdnk6IDAgfSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgbWFrZUJ1dHRvbihcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIGxhYmVsOiBzdHJpbmcsXG4gICAgZmlsbDogbnVtYmVyLFxuICAgIG9uQ2xpY2s6ICgpID0+IHZvaWRcbiAgKTogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciB7XG4gICAgY29uc3QgYyA9IHRoaXMuYWRkLmNvbnRhaW5lcih4LCB5KTtcbiAgICBjb25zdCBnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBnLmZpbGxTdHlsZShmaWxsLCAxKS5maWxsUm91bmRlZFJlY3QoLTk2LCAtMjQsIDE5MiwgNDgsIDEyKTtcbiAgICBnLmxpbmVTdHlsZSgyLjUsIDB4ZTRiMzU4LCAxKS5zdHJva2VSb3VuZGVkUmVjdCgtOTYsIC0yNCwgMTkyLCA0OCwgMTIpO1xuICAgIGNvbnN0IHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgbGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTlweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmY2ZGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjLmFkZChbZywgdF0pO1xuICAgIGMuc2V0SW50ZXJhY3RpdmUobmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgtOTYsIC0yNCwgMTkyLCA0OCksIFBoYXNlci5HZW9tLlJlY3RhbmdsZS5Db250YWlucyk7XG4gICAgYy5vbigncG9pbnRlcmRvd24nLCBvbkNsaWNrKTtcbiAgICByZXR1cm4gYztcbiAgfVxuXG4gIHByaXZhdGUgcmVzdGFydFJ1bigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50cmFuc2l0aW9uaW5nKSByZXR1cm47XG4gICAgdGhpcy50cmFuc2l0aW9uaW5nID0gdHJ1ZTtcbiAgICB0aGlzLnNjZW5lLnN0YXJ0KCdHYW1lU2NlbmUnKTtcbiAgfVxuXG4gIHByaXZhdGUgZ29UaXRsZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50cmFuc2l0aW9uaW5nKSByZXR1cm47XG4gICAgdGhpcy50cmFuc2l0aW9uaW5nID0gdHJ1ZTtcbiAgICB0aGlzLnNjZW5lLnN0YXJ0KCdUaXRsZVNjZW5lJyk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5TGF5b3V0KHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc2t5U2NhbGUgPSBNYXRoLm1heChoZWlnaHQgLyAxMDI0LCB3aWR0aCAvIDIwNDgpO1xuICAgIHRoaXMuc2t5VGlsZS5zZXRTaXplKHdpZHRoLCBoZWlnaHQpLnNldFRpbGVTY2FsZShza3lTY2FsZSwgc2t5U2NhbGUpO1xuXG4gICAgY29uc3QgbXRuU2NhbGUgPSBNYXRoLm1heChoZWlnaHQgLyA5NDAsIDAuNDgpO1xuICAgIHRoaXMubW91bnRhaW5UaWxlLnNldFBvc2l0aW9uKDAsIDM0KS5zZXRTaXplKHdpZHRoLCBoZWlnaHQpLnNldFRpbGVTY2FsZShtdG5TY2FsZSwgbXRuU2NhbGUpO1xuXG4gICAgY29uc3QgY2FyZFNjYWxlID0gTWF0aC5taW4oMSwgKHdpZHRoIC0gMzYpIC8gNjIwLCAoaGVpZ2h0IC0gMjgpIC8gMzYwKTtcbiAgICB0aGlzLmNhcmRDb250YWluZXIuc2V0UG9zaXRpb24od2lkdGggKiAwLjUsIGhlaWdodCAqIDAuNSkuc2V0U2NhbGUoTWF0aC5tYXgoMC41NiwgY2FyZFNjYWxlKSk7XG5cbiAgICBjb25zdCBnID0gdGhpcy5jYXJkR2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICBnLmZpbGxTdHlsZSgweDIzMTUwYywgMC45MCkuZmlsbFJvdW5kZWRSZWN0KC0zMDAsIC0xNzIsIDYwMCwgMzQ0LCAyMCk7XG4gICAgZy5saW5lU3R5bGUoMywgMHhkYmE5NTIsIDAuOTYpLnN0cm9rZVJvdW5kZWRSZWN0KC0zMDAsIC0xNzIsIDYwMCwgMzQ0LCAyMCk7XG4gICAgZy5saW5lU3R5bGUoMS41LCAweDZlNGEyMSwgMC45KS5zdHJva2VSb3VuZGVkUmVjdCgtMjkwLCAtMTYyLCA1ODAsIDMyNCwgMTUpO1xuICAgIC8vIERpdmlkZXIgYWJvdmUgY2hlbWlzdHJ5IGZsaWdodCBsb2dcbiAgICBnLmxpbmVTdHlsZSgxLCAweGM3OTU0MywgMC40NSkubGluZUJldHdlZW4oLTI2NSwgOCwgMjY1LCA4KTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUNBbkIsc0JBQW1COzs7QUNFbkIsTUFBTSxjQUFjO0FBQ3BCLE1BQU0sY0FBYyxvQkFBSSxJQUFvQjtBQUU1QyxNQUFNLG1CQUFrQztBQUFBLElBQ3RDLFdBQVc7QUFBQSxJQUNYLGFBQWE7QUFBQSxJQUNiLFdBQVc7QUFBQSxFQUNiO0FBRUEsTUFBSSxpQkFBZ0MsRUFBRSxHQUFHLGlCQUFpQjtBQUVuRCxXQUFTLG9CQUFtQztBQUNqRCxXQUFPLEVBQUUsR0FBRyxlQUFlO0FBQUEsRUFDN0I7QUFFQSxpQkFBc0Isa0JBQTBDO0FBQzlELFFBQUk7QUFDRixZQUFNLFlBQVksT0FBTyxZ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STtBQUFBLE1BQzdELEVBQUUsSUFBSSxRQUFRLE1BQU0sUUFBUSxHQUFHLE1BQU0sT0FBTyxLQUFLLFFBQVEsSUFBSTtBQUFBLE1BQzdELEVBQUUsSUFBSSxRQUFRLE1BQU0sUUFBUSxHQUFHLE1BQU0sT0FBTyxLQUFLLFFBQVEsSUFBSTtBQUFBLE1BQzdELEVBQUUsSUFBSSxRQUFRLE1BQU0sUUFBUSxHQUFHLE1BQU0sT0FBTyxLQUFLLFFBQVEsSUFBSTtBQUFBO0FBQUEsTUFHN0QsRUFBRSxJQUFJLFFBQVEsTUFBTSxRQUFRLEdBQUcsTUFBTSxPQUFPLEtBQUssUUFBUSxJQUFJO0FBQUEsTUFDN0QsRUFBRSxJQUFJLFNBQVMsTUFBTSxRQUFRLEdBQUcsTUFBTSxPQUFPLEtBQUssUUFBUSxJQUFJO0FBQUEsTUFDOUQsRUFBRSxJQUFJLFFBQVEsTUFBTSxRQUFRLEdBQUcsTUFBTSxPQUFPLEtBQUssUUFBUSxJQUFJO0FBQUEsTUFDN0QsRUFBRSxJQUFJLFNBQVMsTUFBTSxRQUFRLEdBQUcsT0FBTyxPQUFPLEtBQUssUUFBUSxJQUFJO0FBQUEsTUFDL0QsRUFBRSxJQUFJLFFBQVEsTUFBTSxRQUFRLEdBQUcsT0FBTyxPQUFPLEtBQUssUUFBUSxJQUFJO0FBQUEsTUFDOUQsRUFBRSxJQUFJLFNBQVMsTUFBTSxRQUFRLEdBQUcsT0FBTyxPQUFPLEtBQUssUUFBUSxJQUFJO0FBQUEsTUFDL0QsRUFBRSxJQUFJLFNBQVMsTUFBTSxRQUFRLEdBQUcsT0FBTyxPQUFPLEtBQUssUUFBUSxJQUFJO0FBQUEsTUFDL0QsRUFBRSxJQUFJLFNBQVMsTUFBTSxRQUFRLEdBQUcsT0FBTyxPQUFPLEtBQUssUUFBUSxJQUFJO0FBQUEsSUFDakU7QUFHQSxVQUFNLFFBQW1CO0FBQUEsTUFDdkI7QUFBQSxRQUNFLElBQUk7QUFBQSxRQUNKLE1BQU07QUFBQSxRQUNOLFFBQVE7QUFBQSxRQUNSLE1BQU07QUFBQSxRQUNOLE9BQU87QUFBQSxRQUNQLGNBQWM7QUFBQSxRQUNkLFdBQVc7QUFBQSxNQUNiO0FBQUEsTUFDQTtBQUFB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LFlBQVksU0FBUyxlQUFlLGdCQUFnQixLQUFLLFNBQVM7QUFFeEUsVUFBTSxTQUF1QztBQUFBLE1BQzNDLE1BQU0sZUFBQUEsUUFBTztBQUFBLE1BQ2IsUUFBUTtBQUFBLE1BQ1IsT0FBTyxPQUFPO0FBQUEsTUFDZCxRQUFRLE9BQU87QUFBQSxNQUNmLGlCQUFpQjtBQUFBLE1BQ2pCLE9BQU87QUFBQSxRQUNMLE1BQU0sZUFBQUEsUUFBTyxNQUFNO0FBQUEsUUFDbkIsWUFBWSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUMzQjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxXQUFXO0FBQUEsUUFDVCxVQUFVLENBQUMsU0FBc0I7QUFDL0IseUNBQStCLElBQUk7QUFDbkMsZUFBSyxRQUFRLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ3ZELGNBQUUsZUFBZTtBQUFBLFVBQ25CLENBQUM7QUFBQSxRQUNIO0FBQUEsTUFDRjtBQUFBLE1BQ0EsT0FBTyxDQUFDLFdBQVcsWUFBWSxXQUFXLFdBQVc7QUFBQSxJQUN2RDtBQUVBLGlCQUFhLElBQUksZUFBQUEsUUFBTyxLQUFLLE1BQU07QUFBQSxFQUNyQztBQUVBLE1BQUksU0FBUyxlQUFlLFdBQVc7QUFDckMsYUFBUyxpQkFBaUIsb0JBQW9CLFVBQVUsRUFBRSxNQUFNLEtBQUssQ0FBQztBQUFBLEVBQ3hFLE9BQU87QUFDTCxhQUFTO0FBQUEsRUFDWDsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
