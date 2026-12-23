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

  // ../tmp/pf-build-phaser-shim-QLJUKk/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-QLJUKk/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/DispatchScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var SFX_PATHS = {
    dispatch: "assets/audio/sfx_dispatch.wav",
    salt_spread: "assets/audio/sfx_salt_spread.wav",
    zone_clear: "assets/audio/sfx_zone_clear.wav",
    black_ice: "assets/audio/sfx_black_ice.wav",
    insufficient: "assets/audio/sfx_insufficient.wav",
    click: "assets/audio/sfx_click.wav",
    shift_win: "assets/audio/sfx_shift_win.wav"
  };
  var AudioManager = class {
    ctx = null;
    buffers = /* @__PURE__ */ new Map();
    bgmEl = null;
    unlocked = false;
    muted = false;
    loadingStarted = false;
    unlock() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) {
          try {
            this.ctx = new AC();
          } catch {
            this.ctx = null;
          }
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {
        });
      }
      if (!this.loadingStarted) {
        this.loadingStarted = true;
        void this.preloadSfx();
      }
      if (!this.bgmEl) {
        this.bgmEl = new Audio("assets/audio/bgm_winter_dispatch.mp3");
        this.bgmEl.loop = true;
        this.bgmEl.volume = 0.28;
      }
      this.unlocked = true;
      if (!this.muted) {
        this.bgmEl.play().catch(() => {
        });
      }
    }
    async preloadSfx() {
      if (!this.ctx) return;
      const entries = Object.entries(SFX_PATHS);
      await Promise.all(
        entries.map(async ([key, path]) => {
          try {
            const res = await fetch(path);
            if (!res.ok) return;
            const arr = await res.arrayBuffer();
            if (!this.ctx) return;
            const buf = await this.ctx.decodeAudioData(arr);
            this.buffers.set(key, buf);
          } catch {
          }
        })
      );
    }
    play(key, volume = 0.7) {
      if (this.muted || !this.unlocked || !this.ctx) return;
      const buf = this.buffers.get(key);
      if (!buf) return;
      try {
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const gain = this.ctx.createGain();
        gain.gain.value = volume;
        src.connect(gain);
        gain.connect(this.ctx.destination);
        src.start();
      } catch {
      }
    }
    toggleMute() {
      this.muted = !this.muted;
      if (this.bgmEl) {
        if (this.muted) {
          this.bgmEl.pause();
        } else if (this.unlocked) {
          this.bgmEl.play().catch(() => {
          });
        }
      }
      return this.muted;
    }
    isMuted() {
      return this.muted;
    }
  };
  var audio = new AudioManager();

  // src/chemistry.ts
  var KF_WATER = 1.86;
  var SOLUTES = {
    sugar: {
      id: "sugar",
      name: "Sugar",
      formula: "C\u2081\u2082H\u2082\u2082O\u2081\u2081",
      label: "Sugar (Sucrose)",
      vanTHoff: 1,
      doseMolality: 2.5,
      maxDeltaTf: 6.2,
      cost: 40,
      tonsPerDose: 1,
      colorHex: "#facc15",
      colorInt: 16436245,
      blackIceBonus: false,
      shortNote: "Nonelectrolyte (i=1). Budget pick for mild frosts down to \u22124.7\xB0C."
    },
    nacl: {
      id: "nacl",
      name: "NaCl",
      formula: "Na\u207A + Cl\u207B",
      label: "NaCl (Rock Salt)",
      vanTHoff: 2,
      doseMolality: 2.5,
      maxDeltaTf: 11.5,
      cost: 75,
      tonsPerDose: 1,
      colorHex: "#38bdf8",
      colorInt: 3718648,
      blackIceBonus: false,
      shortNote: "Splits into 2 ions (i=2). Reliable workhorse down to \u22129.3\xB0C."
    },
    cacl2: {
      id: "cacl2",
      name: "CaCl\u2082",
      formula: "Ca\xB2\u207A + 2Cl\u207B",
      label: "CaCl\u2082 (Calcium Chloride)",
      vanTHoff: 3,
      doseMolality: 2.5,
      maxDeltaTf: 18,
      cost: 120,
      tonsPerDose: 1,
      colorHex: "#fb923c",
      colorInt: 16486972,
      blackIceBonus: false,
      shortNote: "Splits into 3 ions (i=3)! Melts deep mountain freezes down to \u221214.0\xB0C."
    },
    mgcl2: {
      id: "mgcl2",
      name: "MgCl\u2082",
      formula: "Mg\xB2\u207A + 2Cl\u207B",
      label: "MgCl\u2082 (Fast Brine)",
      vanTHoff: 3,
      doseMolality: 3.3,
      maxDeltaTf: 22.5,
      cost: 165,
      tonsPerDose: 1,
      colorHex: "#c084fc",
      colorInt: 12616956,
      blackIceBonus: true,
      shortNote: "Concentrated i=3 brine! Crushes \u221218\xB0C Black Ice emergencies fast."
    }
  };
  var SOLUTE_LIST = [
    SOLUTES.sugar,
    SOLUTES.nacl,
    SOLUTES.cacl2,
    SOLUTES.mgcl2
  ];
  function calcDoseDeltaTf(solute) {
    return solute.vanTHoff * KF_WATER * solute.doseMolality;
  }
  function predictEffectiveTfAfterDose(zone, solute) {
    const doseDrop = calcDoseDeltaTf(solute);
    const combined = Math.min(
      Math.max(zone.effectiveDeltaTf + doseDrop * 0.7, doseDrop),
      Math.max(zone.effectiveDeltaTf, solute.maxDeltaTf)
    );
    return -combined;
  }
  function willSoluteMeltZone(zone, solute) {
    const nextTf = predictEffectiveTfAfterDose(zone, solute);
    if (zone.isBlackIce) {
      if (solute.vanTHoff < 3) return false;
      return nextTf < zone.roadTemp - 0.5;
    }
    return nextTf < zone.roadTemp - 0.1;
  }
  function getOptimalSolute(tempC, isBlackIce) {
    if (isBlackIce) {
      return tempC <= -13.5 ? "mgcl2" : "cacl2";
    }
    if (tempC > -4.5) return "sugar";
    if (tempC > -9.1) return "nacl";
    if (tempC > -13.8) return "cacl2";
    return "mgcl2";
  }
  function formatFormulaBar(solute) {
    const dt = calcDoseDeltaTf(solute);
    return `\u0394T_f = i\xB7K_f\xB7m = ${solute.vanTHoff} \xD7 ${KF_WATER.toFixed(2)} \xD7 ${solute.doseMolality.toFixed(1)} = ${dt.toFixed(1)}\xB0C  (T_f \u2192 \u2212${dt.toFixed(1)}\xB0C)`;
  }

  // src/mapData.ts
  var WORLD_WIDTH = 1280;
  var WORLD_HEIGHT = 720;
  var DEPOT_POS = { x: 162, y: 538 };
  var ROAD_ZONES = [
    {
      id: "valley",
      name: "Valley Connector",
      shortName: "Valley Rt. 12",
      isBridge: false,
      elevation: "valley",
      points: [
        { x: 245, y: 495 },
        { x: 375, y: 492 },
        { x: 515, y: 504 },
        { x: 660, y: 505 }
      ],
      badgePos: { x: 455, y: 540 },
      dispatchTarget: { x: 455, y: 498 },
      initialTemp: -3.2,
      minTemp: -7.5
    },
    {
      id: "pine_ridge",
      name: "Pine Ridge Curve",
      shortName: "Pine Ridge",
      isBridge: false,
      elevation: "mid",
      points: [
        { x: 245, y: 495 },
        { x: 165, y: 435 },
        { x: 155, y: 335 },
        { x: 225, y: 235 }
      ],
      badgePos: { x: 245, y: 355 },
      dispatchTarget: { x: 162, y: 355 },
      initialTemp: -6.4,
      minTemp: -11.5
    },
    {
      id: "switchbacks",
      name: "Timberline Switchbacks",
      shortName: "Switchbacks",
      isBridge: false,
      elevation: "high",
      points: [
        { x: 225, y: 235 },
        { x: 355, y: 195 },
        { x: 485, y: 265 },
        { x: 605, y: 225 },
        { x: 720, y: 292 }
      ],
      badgePos: { x: 470, y: 175 },
      dispatchTarget: { x: 485, y: 258 },
      initialTemp: -10.5,
      minTemp: -15
    },
    {
      id: "gorge_bridge",
      name: "Gorge Arch Bridge",
      shortName: "Gorge Bridge",
      isBridge: true,
      elevation: "high",
      points: [
        { x: 720, y: 292 },
        { x: 838, y: 292 },
        { x: 960, y: 292 }
      ],
      badgePos: { x: 840, y: 228 },
      dispatchTarget: { x: 840, y: 292 },
      initialTemp: -11.2,
      minTemp: -18
    },
    {
      id: "summit_pass",
      name: "Summit Tunnel Pass",
      shortName: "Summit Pass",
      isBridge: false,
      elevation: "mid",
      points: [
        { x: 960, y: 292 },
        { x: 1095, y: 335 },
        { x: 1110, y: 455 },
        { x: 990, y: 508 },
        { x: 835, y: 510 },
        { x: 660, y: 505 }
      ],
      badgePos: { x: 1055, y: 430 },
      dispatchTarget: { x: 1085, y: 425 },
      initialTemp: -7.2,
      minTemp: -16
    }
  ];
  function buildTrafficLoop() {
    const loop = [];
    const pushZone = (zoneId, reverse = false) => {
      const z = ROAD_ZONES.find((r) => r.id === zoneId);
      if (!z) return;
      const pts = reverse ? [...z.points].reverse() : z.points;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        if (loop.length > 0) {
          const last = loop[loop.length - 1];
          if (Math.hypot(last.x - p.x, last.y - p.y) < 4) continue;
        }
        loop.push({ x: p.x, y: p.y, zoneId: z.id });
      }
    };
    pushZone("pine_ridge", false);
    pushZone("switchbacks", false);
    pushZone("gorge_bridge", false);
    pushZone("summit_pass", false);
    pushZone("valley", true);
    return loop;
  }
  var PINE_CLUSTERS = [
    { x: 82, y: 195, scale: 0.42, rot: 0.2 },
    { x: 90, y: 525, scale: 0.46, rot: 1.1 },
    { x: 355, y: 365, scale: 0.44, rot: 2.3 },
    { x: 565, y: 380, scale: 0.48, rot: 0.7 },
    { x: 660, y: 155, scale: 0.4, rot: 1.9 },
    { x: 1015, y: 175, scale: 0.45, rot: 2.8 },
    { x: 1185, y: 245, scale: 0.42, rot: 0.5 },
    { x: 1185, y: 535, scale: 0.44, rot: 1.4 },
    { x: 965, y: 405, scale: 0.36, rot: 2.1 }
  ];
  var SHIFTS = [
    {
      index: 1,
      name: "Early Flurries",
      durationSec: 55,
      startingBudget: 680,
      truckCount: 2,
      dilutionRate: 0.26,
      initialTemps: {
        valley: -3.2,
        pine_ridge: -6.4,
        switchbacks: -10.5,
        gorge_bridge: -8.5,
        summit_pass: -5.8
      },
      tempDropEvents: [
        {
          timeSec: 20,
          deltaC: -2,
          message: "Cold gust sweeping down the ridge! Road temps dropping 2\xB0C."
        }
      ],
      blackIceEvents: [
        {
          timeSec: 32,
          zoneId: "gorge_bridge",
          tempC: -12.8,
          message: "BLACK ICE on Gorge Arch Bridge! Dispatch CaCl\u2082 or MgCl\u2082 (i=3)!"
        }
      ]
    },
    {
      index: 2,
      name: "Mountain Cold Front",
      durationSec: 65,
      startingBudget: 860,
      truckCount: 3,
      dilutionRate: 0.34,
      initialTemps: {
        valley: -4,
        pine_ridge: -8.2,
        switchbacks: -12.4,
        gorge_bridge: -11,
        summit_pass: -8.8
      },
      tempDropEvents: [
        {
          timeSec: 18,
          deltaC: -2.5,
          message: "Arctic front arriving! High passes plunging toward \u221214\xB0C!"
        },
        {
          timeSec: 44,
          deltaC: -1.8,
          message: "Temperatures dipping again \u2014 watch your budget on Valley Rt. 12!"
        }
      ],
      blackIceEvents: [
        {
          timeSec: 25,
          zoneId: "gorge_bridge",
          tempC: -14.2,
          message: "BLACK ICE on Gorge Arch Bridge (\u221214\xB0C)! Need i=3 brine immediately!"
        },
        {
          timeSec: 48,
          zoneId: "switchbacks",
          tempC: -13.6,
          message: "Flash freeze on Timberline Switchbacks! Send CaCl\u2082 or MgCl\u2082!"
        }
      ]
    },
    {
      index: 3,
      name: "Midnight Blizzard",
      durationSec: 75,
      startingBudget: 1080,
      truckCount: 3,
      dilutionRate: 0.42,
      initialTemps: {
        valley: -4.2,
        pine_ridge: -9,
        switchbacks: -13.4,
        gorge_bridge: -14.5,
        summit_pass: -11.5
      },
      tempDropEvents: [
        {
          timeSec: 16,
          deltaC: -2.5,
          message: "Blizzard peak! Deep freeze hitting all mountain passes!"
        },
        {
          timeSec: 42,
          deltaC: -2,
          message: "Whiteout windchill! Bridge and Summit dropping below \u221216\xB0C!"
        }
      ],
      blackIceEvents: [
        {
          timeSec: 22,
          zoneId: "gorge_bridge",
          tempC: -16.8,
          message: "SEVERE BLACK ICE on Gorge Bridge (\u221216.8\xB0C)! Use MgCl\u2082 fast brine!"
        },
        {
          timeSec: 46,
          zoneId: "summit_pass",
          tempC: -15.6,
          message: "BLACK ICE on Summit Tunnel Pass! Cars slipping \u2014 send i=3 now!"
        },
        {
          timeSec: 60,
          zoneId: "gorge_bridge",
          tempC: -17.4,
          message: "Final gust! Gorge Bridge glazing over at \u221217.4\xB0C \u2014 hold the line!"
        }
      ]
    }
  ];

  // src/platform.ts
  var memStore = /* @__PURE__ */ new Map();
  var STORAGE_KEY = "icy_road_salt_crew_v1";
  async function loadProgress() {
    const fallback = { bestScore: 0, highestShiftCleared: 0 };
    try {
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage?.get) {
        const val = await Promise.race([
          pfStorage.get(STORAGE_KEY),
          new Promise((resolve) => setTimeout(() => resolve(null), 350))
        ]);
        if (val && typeof val === "object") {
          const v = val;
          return {
            bestScore: typeof v.bestScore === "number" ? v.bestScore : 0,
            highestShiftCleared: typeof v.highestShiftCleared === "number" ? v.highestShiftCleared : 0
          };
        }
      }
    } catch {
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY) ?? memStore.get(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          bestScore: typeof parsed.bestScore === "number" ? parsed.bestScore : 0,
          highestShiftCleared: typeof parsed.highestShiftCleared === "number" ? parsed.highestShiftCleared : 0
        };
      }
    } catch {
      const raw = memStore.get(STORAGE_KEY);
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          return {
            bestScore: typeof parsed.bestScore === "number" ? parsed.bestScore : 0,
            highestShiftCleared: typeof parsed.highestShiftCleared === "number" ? parsed.highestShiftCleared : 0
          };
        } catch {
          return fallback;
        }
      }
    }
    return fallback;
  }
  async function saveProgress(progress) {
    const serialized = JSON.stringify(progress);
    memStore.set(STORAGE_KEY, serialized);
    try {
      if (window.pillowfort?.storage?.set) {
        await window.pillowfort.storage.set(STORAGE_KEY, progress);
        return;
      }
    } catch {
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, serialized);
    } catch {
    }
  }

  // src/scenes/DispatchScene.ts
  var DispatchScene = class extends import_phaser.default.Scene {
    ui;
    screen = "title";
    paused = false;
    shiftIndex = 1;
    currentShift = SHIFTS[0];
    budget = 680;
    passability = 100;
    timeRemaining = 55;
    shiftElapsed = 0;
    score = 0;
    selectedSolute = "nacl";
    // Shift telemetry for chemistry efficiency grade
    dispatches = 0;
    optimalDispatches = 0;
    wastedDispatches = 0;
    blackIceCleared = 0;
    firedTempEvents = /* @__PURE__ */ new Set();
    firedBlackIceEvents = /* @__PURE__ */ new Set();
    zones = [];
    zoneVisuals = /* @__PURE__ */ new Map();
    trucks = [];
    cars = [];
    trafficLoop = [];
    loopTotalDist = 1;
    bgImage;
    roadStaticGfx;
    roadDynamicGfx;
    particleGfx;
    snowGfx;
    snowFlakes = [];
    saltParticles = [];
    clockTime = 0;
    uiSyncAccum = 0;
    resizeHandler = null;
    constructor(ui) {
      super({ key: "DispatchScene" });
      this.ui = ui;
    }
    preload() {
      this.load.image("valley_bg", "assets/backgrounds/valley_snow_bg.png");
      this.load.image("salt_truck", "assets/sprites/salt_truck.png");
      this.load.image("car_red", "assets/sprites/car_red.png");
      this.load.image("car_blue", "assets/sprites/car_blue.png");
      this.load.image("car_van", "assets/sprites/car_van.png");
      this.load.image("depot", "assets/sprites/depot.png");
      this.load.image("pine_cluster", "assets/sprites/pine_cluster.png");
    }
    create() {
      this.trucks = [];
      this.cars = [];
      this.zoneVisuals.clear();
      this.saltParticles = [];
      this.clockTime = 0;
      this.buildTrafficLoopDistances();
      this.initBackgroundAndScenery();
      this.initZones();
      this.drawStaticRoads();
      this.initZoneBadges();
      this.initTraffic();
      this.initSnow();
      this.setupShift(1, false);
      this.spawnTrucks(this.currentShift.truckCount);
      this.input.on("pointerdown", (pointer) => {
        if (this.screen !== "playing" || this.paused) return;
        audio.unlock();
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        const zone = this.findNearestZone(worldPt.x, worldPt.y, 62);
        if (zone) {
          this.dispatchToZone(zone.config.id);
        }
      });
      this.layoutCamera(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.layoutCamera(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = null;
        }
      });
      this.screen = "title";
      this.ui.setScreen("title");
      this.ui.setReady();
      this.syncUI();
    }
    layoutCamera(viewW, viewH) {
      if (!this.cameras?.main) return;
      const cam = this.cameras.main;
      cam.setViewport(0, 0, viewW, viewH);
      const zoomX = viewW / WORLD_WIDTH;
      const zoomY = viewH / WORLD_HEIGHT;
      const zoom = Math.min(zoomX, zoomY);
      cam.setZoom(zoom);
      cam.centerOn(WORLD_WIDTH / 2, WORLD_HEIGHT / 2);
      if (this.bgImage) {
        const worldVisW = viewW / zoom;
        const worldVisH = viewH / zoom;
        const coverScale = Math.max(
          worldVisW / this.bgImage.width,
          worldVisH / this.bgImage.height
        );
        this.bgImage.setScale(coverScale * 1.02);
        this.bgImage.setPosition(WORLD_WIDTH / 2, WORLD_HEIGHT / 2);
      }
    }
    buildTrafficLoopDistances() {
      const raw = buildTrafficLoop();
      let acc = 0;
      this.trafficLoop = raw.map((pt, i) => {
        if (i > 0) {
          const prev = raw[i - 1];
          acc += Math.hypot(pt.x - prev.x, pt.y - prev.y);
        }
        return { ...pt, dist: acc };
      });
      if (raw.length > 1) {
        const first = raw[0];
        const last = raw[raw.length - 1];
        acc += Math.hypot(first.x - last.x, first.y - last.y);
      }
      this.loopTotalDist = Math.max(1, acc);
    }
    initBackgroundAndScenery() {
      this.bgImage = this.add.image(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, "valley_bg").setDepth(0);
      this.roadStaticGfx = this.add.graphics().setDepth(5);
      this.roadDynamicGfx = this.add.graphics().setDepth(8);
      for (const p of PINE_CLUSTERS) {
        this.add.ellipse(p.x + 5, p.y + 8, 92 * p.scale, 86 * p.scale, 1452606, 0.25).setDepth(14);
        this.add.image(p.x, p.y, "pine_cluster").setScale(p.scale).setRotation(p.rot).setDepth(15);
      }
      this.add.ellipse(DEPOT_POS.x + 4, DEPOT_POS.y + 10, 118, 98, 1188404, 0.32).setDepth(15);
      this.add.image(DEPOT_POS.x, DEPOT_POS.y, "depot").setScale(0.46).setDepth(16);
      this.add.text(DEPOT_POS.x, DEPOT_POS.y + 62, "SALT DEPOT", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: "#fef08a",
        backgroundColor: "#162536",
        padding: { x: 6, y: 2 }
      }).setOrigin(0.5).setDepth(18);
      this.particleGfx = this.add.graphics().setDepth(28);
      this.snowGfx = this.add.graphics().setDepth(45);
    }
    initZones() {
      this.zones = ROAD_ZONES.map((cfg) => ({
        config: cfg,
        roadTemp: cfg.initialTemp,
        targetTemp: cfg.initialTemp,
        effectiveDeltaTf: 0,
        lastSoluteId: null,
        lastI: 0,
        lastMolality: 0,
        isBlackIce: false,
        blackIceTimer: 0,
        isFrozen: true,
        clearedFlashTimer: 0,
        truckEnRouteId: null
      }));
    }
    drawStaticRoads() {
      const g = this.roadStaticGfx;
      g.clear();
      this.strokePolyline(
        g,
        [
          { x: DEPOT_POS.x + 28, y: DEPOT_POS.y - 12 },
          { x: 245, y: 495 }
        ],
        22,
        3885144,
        1
      );
      for (const z of ROAD_ZONES) {
        this.strokePolyline(g, z.points, 42, 1979722, 0.45);
        this.strokePolyline(g, z.points, 36, 3359061, 1);
      }
      for (const z of ROAD_ZONES) {
        const asphaltColor = z.isBridge ? 4674921 : 3885144;
        this.strokePolyline(g, z.points, 28, asphaltColor, 1);
      }
      const bridge = ROAD_ZONES.find((r) => r.isBridge);
      if (bridge && bridge.points.length >= 2) {
        const p0 = bridge.points[0];
        const pEnd = bridge.points[bridge.points.length - 1];
        g.fillStyle(727593, 0.38);
        g.fillRect(p0.x + 8, p0.y + 16, pEnd.x - p0.x - 16, 12);
        g.lineStyle(5, 9741240, 1);
        g.beginPath();
        g.moveTo(p0.x, p0.y - 18);
        g.lineTo(pEnd.x, pEnd.y - 18);
        g.moveTo(p0.x, p0.y + 18);
        g.lineTo(pEnd.x, pEnd.y + 18);
        g.strokePath();
        g.fillStyle(14870768, 1);
        for (let x = p0.x + 12; x <= pEnd.x - 12; x += 36) {
          g.fillRect(x - 3, p0.y - 22, 6, 7);
          g.fillRect(x - 3, p0.y + 15, 6, 7);
        }
        g.fillStyle(6583435, 1);
        g.fillRoundedRect(p0.x - 12, p0.y - 24, 18, 48, 4);
        g.fillRoundedRect(pEnd.x - 6, pEnd.y - 24, 18, 48, 4);
      }
      for (const z of ROAD_ZONES) {
        this.strokeDashedPolyline(g, z.points, 2.5, 16498468, 0.72, 12, 12);
      }
    }
    initZoneBadges() {
      for (const z of this.zones) {
        const pos = z.config.badgePos;
        const alertRing = this.add.graphics().setDepth(9);
        const badge = this.add.container(pos.x, pos.y).setDepth(35);
        const plateGfx = this.add.graphics();
        const titleText = this.add.text(0, -22, z.config.shortName, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "14px",
          color: "#ffffff",
          stroke: "#0f1c2b",
          strokeThickness: 3
        }).setOrigin(0.5);
        const tempText = this.add.text(-28, -2, "-6.0\xB0C", {
          fontFamily: "SpaceMono, monospace",
          fontSize: "15px",
          color: "#7dd3fc"
        }).setOrigin(0.5);
        const tfText = this.add.text(32, -2, "Tf 0\xB0C", {
          fontFamily: "SpaceMono, monospace",
          fontSize: "11px",
          color: "#cbd5e1"
        }).setOrigin(0.5);
        const hintText = this.add.text(0, 17, "\u2713 MELTS", {
          fontFamily: "SpaceMono, monospace",
          fontSize: "11px",
          color: "#4ade80"
        }).setOrigin(0.5);
        badge.add([plateGfx, titleText, tempText, tfText, hintText]);
        const hitRect = new import_phaser.default.Geom.Rectangle(-74, -36, 148, 66);
        badge.setInteractive(hitRect, import_phaser.default.Geom.Rectangle.Contains);
        badge.on("pointerdown", (_p, _lx, _ly, event) => {
          event.stopPropagation();
          if (this.screen !== "playing" || this.paused) return;
          audio.unlock();
          this.dispatchToZone(z.config.id);
        });
        badge.on("pointerover", () => {
          if (this.screen === "playing") {
            this.tweens.add({ targets: badge, scale: 1.06, duration: 90, ease: "Sine.easeOut" });
          }
        });
        badge.on("pointerout", () => {
          this.tweens.add({ targets: badge, scale: 1, duration: 90, ease: "Sine.easeOut" });
        });
        this.zoneVisuals.set(z.config.id, {
          badge,
          plateGfx,
          titleText,
          tempText,
          tfText,
          hintText,
          alertRing
        });
      }
    }
    spawnTrucks(count) {
      for (const t of this.trucks) {
        t.sprite.destroy();
        t.shadow.destroy();
        t.headlight.destroy();
        t.beacon.destroy();
      }
      this.trucks = [];
      const parkOffsets = [
        { x: DEPOT_POS.x + 56, y: DEPOT_POS.y - 8 },
        { x: DEPOT_POS.x + 106, y: DEPOT_POS.y - 6 },
        { x: DEPOT_POS.x + 156, y: DEPOT_POS.y - 5 }
      ];
      for (let i = 0; i < count; i++) {
        const home = parkOffsets[i % parkOffsets.length];
        const shadow = this.add.ellipse(home.x, home.y + 4, 54, 24, 726562, 0.35).setDepth(21);
        const headlight = this.add.graphics().setDepth(22);
        const sprite = this.add.image(home.x, home.y, "salt_truck").setScale(0.24).setDepth(23);
        const beacon = this.add.circle(home.x, home.y, 4.5, 16498468, 0.95).setDepth(24);
        this.trucks.push({
          id: i + 1,
          x: home.x,
          y: home.y,
          angle: 0,
          state: "idle",
          targetZoneId: null,
          soluteId: "nacl",
          spreadPath: [],
          spreadIdx: 0,
          homePos: { ...home },
          sprite,
          shadow,
          headlight,
          beacon,
          particleTimer: 0
        });
      }
    }
    initTraffic() {
      const carConfigs = [
        { key: "car_red", scale: 0.16, speed: 68 },
        { key: "car_blue", scale: 0.165, speed: 62 },
        { key: "car_van", scale: 0.18, speed: 56 }
      ];
      const totalCars = 9;
      for (let i = 0; i < totalCars; i++) {
        const cfg = carConfigs[i % carConfigs.length];
        const startPos = i / totalCars * this.loopTotalDist;
        const sample = this.sampleTrafficLoop(startPos);
        const shadow = this.add.ellipse(sample.x, sample.y + 3, 36, 18, 660770, 0.32).setDepth(17);
        const headlight = this.add.graphics().setDepth(18);
        const sprite = this.add.image(sample.x, sample.y, cfg.key).setScale(cfg.scale).setRotation(sample.angle).setDepth(19);
        const hazardLeft = this.add.circle(sample.x, sample.y, 3, 16096779, 0).setDepth(20);
        const hazardRight = this.add.circle(sample.x, sample.y, 3, 16096779, 0).setDepth(20);
        this.cars.push({
          loopPos: startPos,
          baseSpeed: cfg.speed + i % 3 * 5,
          currentSpeed: cfg.speed,
          textureKey: cfg.key,
          scale: cfg.scale,
          sprite,
          shadow,
          headlight,
          hazardLeft,
          hazardRight,
          highBeamTimer: 0,
          honkCooldown: 0,
          wobblePhase: i * 1.3
        });
      }
    }
    initSnow() {
      this.snowFlakes = [];
      for (let i = 0; i < 85; i++) {
        this.snowFlakes.push({
          x: Math.random() * WORLD_WIDTH,
          y: Math.random() * WORLD_HEIGHT,
          vx: -18 - Math.random() * 24,
          vy: 38 + Math.random() * 44,
          r: 1.4 + Math.random() * 2.2,
          alpha: 0.45 + Math.random() * 0.45
        });
      }
    }
    // =========================================================================
    // Shift & Game Lifecycle
    // =========================================================================
    startNewGame() {
      this.score = 0;
      this.startShift(1);
    }
    startShift(index) {
      this.setupShift(index, true);
      this.spawnTrucks(this.currentShift.truckCount);
      this.screen = "playing";
      this.paused = false;
      this.ui.setScreen("playing");
      this.ui.showRadio(
        {
          tag: `SHIFT ${this.shiftIndex}`,
          text: `${this.currentShift.name} underway! Match solute i-factor to road temps & watch your budget.`,
          urgent: false
        },
        4600
      );
      this.syncUI();
    }
    setupShift(index, resetScoreOnlyIfFirst) {
      const clamped = Math.max(1, Math.min(SHIFTS.length, index));
      this.shiftIndex = clamped;
      this.currentShift = SHIFTS[clamped - 1];
      this.budget = this.currentShift.startingBudget;
      this.passability = 100;
      this.timeRemaining = this.currentShift.durationSec;
      this.shiftElapsed = 0;
      this.dispatches = 0;
      this.optimalDispatches = 0;
      this.wastedDispatches = 0;
      this.blackIceCleared = 0;
      this.firedTempEvents.clear();
      this.firedBlackIceEvents.clear();
      this.saltParticles = [];
      if (resetScoreOnlyIfFirst && clamped === 1) {
        this.score = 0;
      }
      for (const z of this.zones) {
        const initT = this.currentShift.initialTemps[z.config.id] ?? z.config.initialTemp;
        z.roadTemp = initT;
        z.targetTemp = initT;
        z.effectiveDeltaTf = z.config.id === "valley" && clamped === 1 ? 5 : 0;
        z.lastSoluteId = null;
        z.lastI = 0;
        z.lastMolality = 0;
        z.isBlackIce = false;
        z.blackIceTimer = 0;
        z.clearedFlashTimer = 0;
        z.truckEnRouteId = null;
        z.isFrozen = z.roadTemp <= -z.effectiveDeltaTf;
      }
    }
    handleSummaryAction() {
      if (this.screen === "shift_summary") {
        this.startShift(this.shiftIndex + 1);
      } else if (this.screen === "victory") {
        this.startNewGame();
      } else if (this.screen === "gameover") {
        this.startShift(this.shiftIndex);
      }
    }
    selectSolute(id) {
      this.selectedSolute = id;
      this.syncUI();
    }
    setPaused(p) {
      this.paused = p;
    }
    // =========================================================================
    // Dispatching & Chemistry Mechanics
    // =========================================================================
    dispatchToZone(zoneId) {
      if (this.screen !== "playing" || this.paused) return false;
      const zone = this.zones.find((z) => z.config.id === zoneId);
      if (!zone) return false;
      const solute = SOLUTES[this.selectedSolute];
      if (this.budget < solute.cost) {
        audio.play("insufficient", 0.65);
        this.spawnFloatingText(
          zone.config.dispatchTarget.x,
          zone.config.dispatchTarget.y - 24,
          `Need $${solute.cost}!`,
          "#fca5a5"
        );
        this.ui.showRadio(
          {
            tag: "BUDGET",
            text: `Not enough municipal funds for ${solute.name} ($${solute.cost})! Try a cheaper solute.`,
            urgent: true
          },
          3200
        );
        return false;
      }
      let chosen = null;
      let bestDist = Infinity;
      for (const t of this.trucks) {
        if (t.state === "idle" || t.state === "returning") {
          const d = Math.hypot(t.x - zone.config.dispatchTarget.x, t.y - zone.config.dispatchTarget.y);
          if (d < bestDist) {
            bestDist = d;
            chosen = t;
          }
        }
      }
      if (!chosen) {
        audio.play("insufficient", 0.5);
        this.spawnFloatingText(
          zone.config.dispatchTarget.x,
          zone.config.dispatchTarget.y - 24,
          "All Trucks Busy!",
          "#fde68a"
        );
        return false;
      }
      this.budget -= solute.cost;
      this.dispatches += 1;
      const optId = getOptimalSolute(zone.roadTemp, zone.isBlackIce);
      const optSolute = SOLUTES[optId];
      if (solute.id === optId) {
        this.optimalDispatches += 1;
      } else if (solute.cost > optSolute.cost + 45 && !zone.isBlackIce) {
        this.wastedDispatches += 1;
      }
      chosen.state = "en_route";
      chosen.targetZoneId = zone.config.id;
      chosen.soluteId = solute.id;
      chosen.spreadPath = [...zone.config.points];
      chosen.spreadIdx = 0;
      zone.truckEnRouteId = chosen.id;
      audio.play("dispatch", 0.65);
      this.spawnFloatingText(
        zone.config.dispatchTarget.x,
        zone.config.dispatchTarget.y - 22,
        `Dispatching ${solute.name} (i=${solute.vanTHoff})`,
        solute.colorHex
      );
      this.syncUI();
      return true;
    }
    applySoluteSpread(zone, soluteId) {
      const solute = SOLUTES[soluteId];
      const wasFrozen = zone.isFrozen;
      const wasBlackIce = zone.isBlackIce;
      const doseDrop = calcDoseDeltaTf(solute);
      const newTf = predictEffectiveTfAfterDose(zone, solute);
      zone.effectiveDeltaTf = Math.abs(newTf);
      zone.lastSoluteId = solute.id;
      zone.lastI = solute.vanTHoff;
      zone.lastMolality = solute.doseMolality;
      const clearedBlackIce = wasBlackIce && (solute.vanTHoff >= 3 || zone.effectiveDeltaTf >= Math.abs(zone.roadTemp) + 2.5);
      if (clearedBlackIce) {
        zone.isBlackIce = false;
        zone.blackIceTimer = 0;
        this.blackIceCleared += 1;
        this.score += 220;
      }
      zone.isFrozen = zone.roadTemp <= -zone.effectiveDeltaTf || zone.isBlackIce;
      if (!zone.isFrozen && (wasFrozen || wasBlackIce)) {
        zone.clearedFlashTimer = 1.6;
        this.score += 120;
        this.passability = Math.min(100, this.passability + (wasBlackIce ? 8 : 4));
        audio.play("zone_clear", 0.72);
        this.spawnFloatingText(
          zone.config.dispatchTarget.x,
          zone.config.dispatchTarget.y - 28,
          `\u0394T_f = ${doseDrop.toFixed(1)}\xB0C \u2022 CLEARED!`,
          "#4ade80"
        );
        this.celebrateCarsNearZone(zone.config.id);
        if (wasBlackIce) {
          this.ui.showRadio(
            {
              tag: "CLEAR",
              text: `${zone.config.name} Black Ice melted with ${solute.name} (i=${solute.vanTHoff})! Commuters honking thanks!`,
              urgent: false
            },
            3600
          );
        }
      } else if (zone.isFrozen) {
        this.wastedDispatches += 1;
        audio.play("insufficient", 0.72);
        const hint = zone.isBlackIce ? "Black Ice needs i=3 (CaCl\u2082/MgCl\u2082)!" : `Still Frozen! T_f \u2212${zone.effectiveDeltaTf.toFixed(1)}\xB0C > ${zone.roadTemp.toFixed(1)}\xB0C`;
        this.spawnFloatingText(
          zone.config.dispatchTarget.x,
          zone.config.dispatchTarget.y - 28,
          hint,
          "#f87171"
        );
        this.ui.showRadio(
          {
            tag: "CHEM TIP",
            text: `${solute.name} (i=${solute.vanTHoff}) only drops T_f to \u2212${zone.effectiveDeltaTf.toFixed(1)}\xB0C, but ${zone.config.shortName} is ${zone.roadTemp.toFixed(1)}\xB0C! Use higher i!`,
            urgent: true
          },
          4800
        );
      } else {
        this.score += 35;
        audio.play("salt_spread", 0.55);
        this.spawnFloatingText(
          zone.config.dispatchTarget.x,
          zone.config.dispatchTarget.y - 24,
          `Brine topped up (T_f \u2212${zone.effectiveDeltaTf.toFixed(1)}\xB0C)`,
          "#bae6fd"
        );
      }
    }
    celebrateCarsNearZone(zoneId) {
      let honked = 0;
      for (const car of this.cars) {
        const sample = this.sampleTrafficLoop(car.loopPos);
        if (sample.zoneId === zoneId || honked < 2) {
          car.highBeamTimer = 1.8;
          if (car.honkCooldown <= 0 && honked < 2) {
            car.honkCooldown = 3;
            honked += 1;
            const phrase = honked === 1 ? "HONK! \u266B" : "TY CREW!";
            this.spawnFloatingText(car.sprite.x, car.sprite.y - 20, phrase, "#fef08a");
          }
        }
      }
    }
    // =========================================================================
    // Main Loop & Deterministic Simulation Step
    // =========================================================================
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.clockTime += dt;
      this.updateSnow(dt);
      this.updateSaltParticles(dt);
      if (this.screen === "playing" && !this.paused) {
        this.shiftElapsed += dt;
        this.timeRemaining = Math.max(0, this.timeRemaining - dt);
        this.processShiftEvents();
        this.updateZones(dt);
        this.updateTrucks(dt);
        this.updateTraffic(dt);
        if (this.passability <= 0) {
          this.passability = 0;
          this.finishShift(false);
        } else if (this.timeRemaining <= 0) {
          this.finishShift(true);
        }
        this.uiSyncAccum += dt;
        if (this.uiSyncAccum >= 0.12) {
          this.uiSyncAccum = 0;
          this.syncUI();
        }
      } else {
        this.updateTraffic(dt * 0.7);
        this.updateTruckVisualsOnly();
      }
      this.renderDynamicRoads();
      this.updateZoneBadges();
    }
    processShiftEvents() {
      this.currentShift.tempDropEvents.forEach((ev, idx) => {
        if (!this.firedTempEvents.has(idx) && this.shiftElapsed >= ev.timeSec) {
          this.firedTempEvents.add(idx);
          for (const z of this.zones) {
            const factor = z.config.elevation === "high" ? 1.15 : z.config.elevation === "mid" ? 0.9 : 0.45;
            z.targetTemp = Math.max(z.config.minTemp, z.targetTemp + ev.deltaC * factor);
          }
          audio.play("black_ice", 0.45);
          this.ui.showRadio({ tag: "WEATHER", text: ev.message, urgent: false }, 4600);
        }
      });
      this.currentShift.blackIceEvents.forEach((ev, idx) => {
        if (!this.firedBlackIceEvents.has(idx) && this.shiftElapsed >= ev.timeSec) {
          this.firedBlackIceEvents.add(idx);
          const zone = this.zones.find((z) => z.config.id === ev.zoneId);
          if (zone) {
            zone.isBlackIce = true;
            zone.blackIceTimer = 0;
            zone.targetTemp = Math.min(zone.targetTemp, ev.tempC);
            zone.roadTemp = Math.min(zone.roadTemp, ev.tempC + 0.8);
            zone.effectiveDeltaTf = Math.max(0, zone.effectiveDeltaTf * 0.35);
            zone.isFrozen = true;
            audio.play("black_ice", 0.8);
            this.ui.showRadio({ tag: "BLACK ICE!", text: ev.message, urgent: true }, 5400);
          }
        }
      });
    }
    updateZones(dt) {
      let frozenCount = 0;
      let blackIceCount = 0;
      for (const z of this.zones) {
        const diff = z.targetTemp - z.roadTemp;
        z.roadTemp += diff * Math.min(1, dt * 0.45);
        const dilutionMult = z.lastSoluteId === "mgcl2" ? 0.65 : 1;
        if (z.effectiveDeltaTf > 0) {
          z.effectiveDeltaTf = Math.max(
            0,
            z.effectiveDeltaTf - this.currentShift.dilutionRate * dilutionMult * dt
          );
        }
        if (z.clearedFlashTimer > 0) {
          z.clearedFlashTimer = Math.max(0, z.clearedFlashTimer - dt);
        }
        z.isFrozen = z.roadTemp <= -z.effectiveDeltaTf || z.isBlackIce;
        if (z.isBlackIce) {
          z.blackIceTimer += dt;
          blackIceCount += 1;
        }
        if (z.isFrozen) {
          frozenCount += 1;
        }
      }
      if (frozenCount === 0) {
        this.passability = Math.min(100, this.passability + dt * 2.4);
        this.score += dt * 12;
      } else {
        const drain = frozenCount * 0.62 + blackIceCount * 1.95;
        this.passability = Math.max(0, this.passability - drain * dt);
      }
      if (frozenCount <= 2) {
        this.budget += dt * 2.2;
      }
    }
    updateTrucks(dt) {
      const driveSpeed = 240;
      const spreadSpeed = 210;
      for (const t of this.trucks) {
        if (t.state === "en_route" && t.targetZoneId) {
          const startPt = t.spreadPath[0];
          if (!startPt) {
            t.state = "idle";
            continue;
          }
          const arrived = this.moveTruckToward(t, startPt.x, startPt.y, driveSpeed * dt);
          if (arrived) {
            t.state = "spreading";
            t.spreadIdx = 1;
            audio.play("salt_spread", 0.72);
          }
        } else if (t.state === "spreading" && t.targetZoneId) {
          const pt = t.spreadPath[t.spreadIdx];
          if (!pt) {
            const zone = this.zones.find((z) => z.config.id === t.targetZoneId);
            if (zone) {
              if (zone.truckEnRouteId === t.id) zone.truckEnRouteId = null;
              this.applySoluteSpread(zone, t.soluteId);
            }
            t.targetZoneId = null;
            t.state = "returning";
          } else {
            const arrived = this.moveTruckToward(t, pt.x, pt.y, spreadSpeed * dt);
            t.particleTimer -= dt;
            if (t.particleTimer <= 0) {
              t.particleTimer = 0.035;
              this.emitSaltSpray(t.x, t.y, t.angle, SOLUTES[t.soluteId].colorInt);
            }
            if (arrived) {
              t.spreadIdx += 1;
            }
          }
        } else if (t.state === "returning") {
          const arrived = this.moveTruckToward(t, t.homePos.x, t.homePos.y, driveSpeed * 0.85 * dt);
          if (arrived) {
            t.state = "idle";
            t.angle = 0;
          }
        }
      }
      this.updateTruckVisualsOnly();
    }
    moveTruckToward(t, tx, ty, step) {
      const dx = tx - t.x;
      const dy = ty - t.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= step || dist < 2) {
        t.x = tx;
        t.y = ty;
        return true;
      }
      t.angle = Math.atan2(dy, dx);
      t.x += dx / dist * step;
      t.y += dy / dist * step;
      return false;
    }
    updateTruckVisualsOnly() {
      const blink = Math.sin(this.clockTime * 12) > 0;
      for (const t of this.trucks) {
        t.sprite.setPosition(t.x, t.y).setRotation(t.angle);
        t.shadow.setPosition(t.x + 3, t.y + 5).setRotation(t.angle);
        const bx = t.x + Math.cos(t.angle) * 4;
        const by = t.y + Math.sin(t.angle) * 4;
        t.beacon.setPosition(bx, by);
        const isBusy = t.state !== "idle";
        t.beacon.setFillStyle(isBusy ? 16096779 : 16639626, isBusy ? blink ? 1 : 0.25 : 0.45);
        this.drawHeadlightCone(t.headlight, t.x, t.y, t.angle, 24, 92, 0.36, 16774064, 0.28);
      }
    }
    updateTraffic(dt) {
      const hazardBlink = Math.sin(this.clockTime * 9.5) > 0;
      for (const car of this.cars) {
        const sample = this.sampleTrafficLoop(car.loopPos);
        const zone = this.zones.find((z) => z.config.id === sample.zoneId);
        let speedMult = 1;
        let hazardsOn = false;
        let wobble = 0;
        if (zone) {
          if (zone.isBlackIce) {
            speedMult = 0.16;
            hazardsOn = true;
            wobble = Math.sin(this.clockTime * 11 + car.wobblePhase) * 0.14;
          } else if (zone.isFrozen) {
            speedMult = 0.34;
            hazardsOn = true;
          } else if (car.highBeamTimer > 0) {
            speedMult = 1.2;
          }
        }
        if (car.highBeamTimer > 0) car.highBeamTimer = Math.max(0, car.highBeamTimer - dt);
        if (car.honkCooldown > 0) car.honkCooldown = Math.max(0, car.honkCooldown - dt);
        const targetSpeed = car.baseSpeed * speedMult;
        car.currentSpeed += (targetSpeed - car.currentSpeed) * Math.min(1, dt * 4);
        car.loopPos = (car.loopPos + car.currentSpeed * dt) % this.loopTotalDist;
        const nextSample = this.sampleTrafficLoop(car.loopPos);
        const laneOffset = 6;
        const nx = -Math.sin(nextSample.angle) * laneOffset;
        const ny = Math.cos(nextSample.angle) * laneOffset;
        const cx = nextSample.x + nx;
        const cy = nextSample.y + ny;
        const rot = nextSample.angle + wobble;
        car.sprite.setPosition(cx, cy).setRotation(rot);
        car.shadow.setPosition(cx + 2, cy + 4).setRotation(rot);
        const beamLen = car.highBeamTimer > 0 ? 78 : 54;
        const beamAlpha = car.highBeamTimer > 0 ? 0.44 : 0.22;
        const beamColor = car.highBeamTimer > 0 ? 16777215 : 16708551;
        this.drawHeadlightCone(car.headlight, cx, cy, rot, 16, beamLen, 0.3, beamColor, beamAlpha);
        if (hazardsOn && hazardBlink) {
          const backX = cx - Math.cos(rot) * 14;
          const backY = cy - Math.sin(rot) * 14;
          const sideX = -Math.sin(rot) * 7;
          const sideY = Math.cos(rot) * 7;
          car.hazardLeft.setPosition(backX + sideX, backY + sideY).setAlpha(0.95);
          car.hazardRight.setPosition(backX - sideX, backY - sideY).setAlpha(0.95);
        } else {
          car.hazardLeft.setAlpha(0);
          car.hazardRight.setAlpha(0);
        }
      }
    }
    sampleTrafficLoop(distPos) {
      const n = this.trafficLoop.length;
      if (n === 0) return { x: 0, y: 0, angle: 0, zoneId: "valley" };
      const d = (distPos % this.loopTotalDist + this.loopTotalDist) % this.loopTotalDist;
      for (let i = 0; i < n; i++) {
        const a = this.trafficLoop[i];
        const b = this.trafficLoop[(i + 1) % n];
        const segStart = a.dist;
        const segEnd = i === n - 1 ? this.loopTotalDist : b.dist;
        if (d >= segStart && d <= segEnd) {
          const len = Math.max(1e-3, segEnd - segStart);
          const t = (d - segStart) / len;
          return {
            x: a.x + (b.x - a.x) * t,
            y: a.y + (b.y - a.y) * t,
            angle: Math.atan2(b.y - a.y, b.x - a.x),
            zoneId: a.zoneId
          };
        }
      }
      const last = this.trafficLoop[0];
      return { x: last.x, y: last.y, angle: 0, zoneId: last.zoneId };
    }
    renderDynamicRoads() {
      const g = this.roadDynamicGfx;
      g.clear();
      const pulse = 0.5 + 0.5 * Math.sin(this.clockTime * 7.5);
      for (const z of this.zones) {
        if (z.isBlackIce) {
          this.strokePolyline(g, z.config.points, 30, 988970, 0.72);
          this.strokePolyline(g, z.config.points, 22, 3718648, 0.25 + pulse * 0.25);
          this.strokePolyline(g, z.config.points, 36, 15680580, 0.35 + pulse * 0.45);
        } else if (z.isFrozen) {
          this.strokePolyline(g, z.config.points, 27, 12248829, 0.62);
          this.strokeDashedPolyline(g, z.config.points, 14, 14742270, 0.55, 8, 16);
        } else {
          if (z.clearedFlashTimer > 0) {
            this.strokePolyline(
              g,
              z.config.points,
              32,
              4906624,
              Math.min(0.65, z.clearedFlashTimer * 0.5)
            );
          }
          if (z.effectiveDeltaTf > 0.5 && z.lastSoluteId) {
            this.strokePolyline(
              g,
              z.config.points,
              24,
              SOLUTES[z.lastSoluteId].colorInt,
              0.14
            );
          }
        }
      }
    }
    updateZoneBadges() {
      const selected = SOLUTES[this.selectedSolute];
      const pulse = 0.5 + 0.5 * Math.sin(this.clockTime * 8);
      for (const z of this.zones) {
        const vis = this.zoneVisuals.get(z.config.id);
        if (!vis) continue;
        const g = vis.plateGfx;
        g.clear();
        let borderColor = 2278750;
        let fillColor = 1452347;
        if (z.isBlackIce) {
          borderColor = 15680580;
          fillColor = 4526620;
        } else if (z.isFrozen) {
          borderColor = 3718648;
          fillColor = 1518916;
        }
        g.fillStyle(fillColor, 0.93);
        g.fillRoundedRect(-74, -35, 148, 64, 11);
        g.lineStyle(z.isBlackIce ? 3.5 : 2.5, borderColor, 1);
        g.strokeRoundedRect(-74, -35, 148, 64, 11);
        g.fillStyle(borderColor, 1);
        g.fillCircle(-61, -22, 4.5);
        vis.alertRing.clear();
        if (z.isBlackIce) {
          const bp = z.config.badgePos;
          vis.alertRing.lineStyle(3, 15680580, 0.35 + pulse * 0.55);
          vis.alertRing.strokeRoundedRect(bp.x - 80 - pulse * 3, bp.y - 41 - pulse * 3, 160 + pulse * 6, 76 + pulse * 6, 14);
        }
        vis.tempText.setText(`${z.roadTemp.toFixed(1)}\xB0C`);
        vis.tempText.setColor(z.isBlackIce ? "#fca5a5" : z.isFrozen ? "#7dd3fc" : "#86efac");
        const tfVal = -z.effectiveDeltaTf;
        vis.tfText.setText(z.effectiveDeltaTf > 0.1 ? `Tf ${tfVal.toFixed(1)}\xB0` : "Tf 0.0\xB0");
        if (z.truckEnRouteId !== null) {
          vis.hintText.setText("TRUCK EN ROUTE...");
          vis.hintText.setColor("#fbbf24");
        } else if (z.isBlackIce) {
          const willMelt = willSoluteMeltZone(z, selected);
          vis.hintText.setText(willMelt ? `\u26A0 BLACK ICE \u2022 MELTS` : `\u26A0 BLACK ICE \u2022 NEED i=3`);
          vis.hintText.setColor(willMelt ? "#fde047" : "#fca5a5");
        } else if (z.isFrozen) {
          const willMelt = willSoluteMeltZone(z, selected);
          vis.hintText.setText(
            willMelt ? `\u2713 ${selected.name} MELTS` : `\u2717 NEED HIGHER i`
          );
          vis.hintText.setColor(willMelt ? "#4ade80" : "#fb923c");
        } else {
          vis.hintText.setText("CLEAR \u2022 FLOWING");
          vis.hintText.setColor("#86efac");
        }
      }
    }
    emitSaltSpray(x, y, angle, color) {
      const backX = x - Math.cos(angle) * 18;
      const backY = y - Math.sin(angle) * 18;
      for (let i = 0; i < 4; i++) {
        const spreadAngle = angle + Math.PI + (Math.random() - 0.5) * 1.4;
        const spd = 28 + Math.random() * 44;
        this.saltParticles.push({
          x: backX + (Math.random() - 0.5) * 8,
          y: backY + (Math.random() - 0.5) * 8,
          vx: Math.cos(spreadAngle) * spd,
          vy: Math.sin(spreadAngle) * spd,
          life: 0.45 + Math.random() * 0.25,
          maxLife: 0.7,
          color: Math.random() > 0.35 ? 16777215 : color,
          size: 2.2 + Math.random() * 1.8
        });
      }
    }
    updateSaltParticles(dt) {
      const g = this.particleGfx;
      g.clear();
      for (let i = this.saltParticles.length - 1; i >= 0; i--) {
        const p = this.saltParticles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.saltParticles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.94;
        p.vy *= 0.94;
        const alpha = Math.max(0, p.life / p.maxLife);
        g.fillStyle(p.color, alpha);
        g.fillCircle(p.x, p.y, p.size);
      }
    }
    updateSnow(dt) {
      const g = this.snowGfx;
      g.clear();
      const windMult = this.shiftIndex === 3 ? 1.75 : this.shiftIndex === 2 ? 1.3 : 1;
      for (const s of this.snowFlakes) {
        s.x += s.vx * windMult * dt;
        s.y += s.vy * windMult * dt;
        if (s.y > WORLD_HEIGHT + 8) {
          s.y = -8;
          s.x = Math.random() * WORLD_WIDTH;
        }
        if (s.x < -8) {
          s.x = WORLD_WIDTH + 8;
        }
        g.fillStyle(16777215, s.alpha);
        g.fillCircle(s.x, s.y, s.r);
      }
    }
    finishShift(won) {
      if (!won) {
        this.screen = "gameover";
        audio.play("black_ice", 0.75);
        const stats2 = this.buildShiftStats();
        this.ui.showSummary("gameover", stats2);
        this.syncUI();
        return;
      }
      audio.play("shift_win", 0.8);
      this.score += Math.round(this.budget + this.passability * 4);
      void saveProgress({
        bestScore: Math.round(this.score),
        highestShiftCleared: this.shiftIndex
      });
      const stats = this.buildShiftStats();
      if (this.shiftIndex >= SHIFTS.length) {
        this.screen = "victory";
        this.ui.showSummary("victory", stats);
      } else {
        this.screen = "shift_summary";
        this.ui.showSummary("shift_summary", stats);
      }
      this.syncUI();
    }
    buildShiftStats() {
      const effRatio = this.dispatches > 0 ? this.optimalDispatches / this.dispatches : 1;
      let grade = "B";
      if (this.passability >= 80 && this.budget >= 180 && this.wastedDispatches <= 1) {
        grade = "S";
      } else if (this.passability >= 65 && effRatio >= 0.45) {
        grade = "A";
      } else if (this.passability >= 35) {
        grade = "B";
      } else {
        grade = "C";
      }
      const note = this.wastedDispatches > 2 ? `Tip: Save CaCl\u2082/MgCl\u2082 (i=3) for freezes below \u22129\xB0C and Black Ice; use Sugar (i=1) or NaCl (i=2) on milder valley roads! (K_f = ${KF_WATER}\xB0C/m)` : `Great colligative chemistry! Using i=3 salts on deep freezes and cheaper i=1/i=2 solutes on mild passes saved budget & tons of salt.`;
      return {
        shiftIndex: this.shiftIndex,
        shiftName: this.currentShift.name,
        budgetLeft: this.budget,
        passability: this.passability,
        grade,
        dispatches: this.dispatches,
        optimalDispatches: this.optimalDispatches,
        wastedDispatches: this.wastedDispatches,
        blackIceCleared: this.blackIceCleared,
        note
      };
    }
    // =========================================================================
    // Helpers & Telemetry
    // =========================================================================
    spawnFloatingText(x, y, text, color) {
      const t = this.add.text(x, y, text, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "15px",
        color,
        stroke: "#0d1b2a",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(42);
      this.tweens.add({
        targets: t,
        y: y - 34,
        alpha: 0,
        duration: 1450,
        ease: "Cubic.easeOut",
        onComplete: () => t.destroy()
      });
    }
    drawHeadlightCone(g, x, y, angle, startOffset, length, halfSpreadRad, color, alpha) {
      g.clear();
      const ox = x + Math.cos(angle) * startOffset;
      const oy = y + Math.sin(angle) * startOffset;
      const lx = ox + Math.cos(angle - halfSpreadRad) * length;
      const ly = oy + Math.sin(angle - halfSpreadRad) * length;
      const rx = ox + Math.cos(angle + halfSpreadRad) * length;
      const ry = oy + Math.sin(angle + halfSpreadRad) * length;
      g.fillStyle(color, alpha);
      g.beginPath();
      g.moveTo(ox, oy);
      g.lineTo(lx, ly);
      g.lineTo(rx, ry);
      g.closePath();
      g.fillPath();
    }
    strokePolyline(g, pts, width, color, alpha) {
      if (pts.length < 2) return;
      g.lineStyle(width, color, alpha);
      g.beginPath();
      g.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        g.lineTo(pts[i].x, pts[i].y);
      }
      g.strokePath();
      if (alpha >= 0.99) {
        g.fillStyle(color, alpha);
        for (const p of pts) {
          g.fillCircle(p.x, p.y, width / 2);
        }
      }
    }
    strokeDashedPolyline(g, pts, width, color, alpha, dashLen, gapLen) {
      g.lineStyle(width, color, alpha);
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const segLen = Math.hypot(dx, dy);
        if (segLen < 1) continue;
        let d = 0;
        while (d < segLen) {
          const d2 = Math.min(segLen, d + dashLen);
          g.beginPath();
          g.moveTo(a.x + dx * d / segLen, a.y + dy * d / segLen);
          g.lineTo(a.x + dx * d2 / segLen, a.y + dy * d2 / segLen);
          g.strokePath();
          d += dashLen + gapLen;
        }
      }
    }
    findNearestZone(x, y, maxDist) {
      let best = null;
      let bestDist = maxDist;
      for (const z of this.zones) {
        const pts = z.config.points;
        for (let i = 0; i < pts.length - 1; i++) {
          const d = this.distToSegment(x, y, pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y);
          if (d < bestDist) {
            bestDist = d;
            best = z;
          }
        }
      }
      return best;
    }
    distToSegment(px, py, x1, y1, x2, y2) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const lenSq = dx * dx + dy * dy;
      if (lenSq === 0) return Math.hypot(px - x1, py - y1);
      const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
      return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
    }
    syncUI() {
      const idleTrucks = this.trucks.filter(
        (t) => t.state === "idle" || t.state === "returning"
      ).length;
      this.ui.updateHud({
        shiftIndex: this.shiftIndex,
        shiftName: this.currentShift.name,
        budget: this.budget,
        passability: this.passability,
        timeRemaining: this.timeRemaining,
        idleTrucks,
        totalTrucks: this.trucks.length,
        selectedSolute: this.selectedSolute
      });
    }
    getSnapshot() {
      const firstTruck = this.trucks[0];
      const frozenZones = this.zones.filter((z) => z.isFrozen).length;
      return {
        screen: this.screen === "shift_summary" || this.screen === "victory" ? "gameover" : this.screen,
        score: Math.round(this.score),
        lives: Math.max(0, Math.ceil(this.passability / 20)),
        shift: this.shiftIndex,
        budget: Math.round(this.budget),
        passability: Math.round(this.passability),
        timeRemaining: Math.round(this.timeRemaining),
        selectedSolute: this.selectedSolute,
        frozenZones,
        totalZones: this.zones.length,
        player: {
          x: Math.round(firstTruck?.x ?? DEPOT_POS.x),
          y: Math.round(firstTruck?.y ?? DEPOT_POS.y),
          activeTrucks: this.trucks.filter((t) => t.state !== "idle").length
        }
      };
    }
  };

  // src/ui.ts
  var DispatchUI = class {
    soluteButtons = /* @__PURE__ */ new Map();
    radioTimeout = null;
    actions;
    elShiftNum = document.getElementById("hud-shift-num");
    elShiftName = document.getElementById("hud-shift-name");
    elBudget = document.getElementById("hud-budget");
    elPassFill = document.getElementById("hud-pass-fill");
    elPassPct = document.getElementById("hud-pass-pct");
    elTimer = document.getElementById("hud-timer");
    elTrucks = document.getElementById("hud-trucks");
    elBtnMute = document.getElementById("btn-mute");
    elRadioToast = document.getElementById("radio-toast");
    elRadioTag = document.getElementById("radio-tag");
    elRadioText = document.getElementById("radio-text");
    elChemFormula = document.getElementById("chem-formula");
    elChemTip = document.getElementById("chem-tip");
    elSoluteBar = document.getElementById("solute-bar");
    elUiLayer = document.getElementById("ui-layer");
    elTitleOverlay = document.getElementById("title-overlay");
    elBtnStart = document.getElementById("btn-start");
    elControlsHint = document.getElementById("title-controls-hint");
    elSummaryOverlay = document.getElementById("summary-overlay");
    elSummaryKicker = document.getElementById("summary-kicker");
    elSummaryTitle = document.getElementById("summary-title");
    elSummarySub = document.getElementById("summary-subtitle");
    elStatBudget = document.getElementById("stat-budget");
    elStatPass = document.getElementById("stat-pass");
    elStatGrade = document.getElementById("stat-grade");
    elSummaryNote = document.getElementById("summary-note");
    elBtnSummary = document.getElementById("btn-summary-action");
    constructor(actions) {
      this.actions = actions;
      this.buildSoluteCards();
      this.bindEvents();
      this.updatePointerHint();
    }
    updatePointerHint() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)")?.matches;
      if (isCoarse) {
        this.elControlsHint.textContent = "Tap a solute below, then tap any freezing road pass to dispatch a snow-salt truck.";
      }
    }
    buildSoluteCards() {
      this.elSoluteBar.innerHTML = "";
      SOLUTE_LIST.forEach((solute, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "solute-card";
        btn.dataset.solute = solute.id;
        const dt = calcDoseDeltaTf(solute);
        btn.innerHTML = `
        <div class="solute-top">
          <span class="solute-name">
            <span class="solute-dot" style="background:${solute.colorHex}"></span>
            ${solute.name}
          </span>
          <span class="solute-cost">$${solute.cost}</span>
        </div>
        <div class="solute-meta">
          <span class="solute-i">i = ${solute.vanTHoff}</span>
          <span>\u0394T_f \u2212${dt.toFixed(1)}\xB0C</span>
        </div>
      `;
        btn.setAttribute("aria-label", `${solute.label}, i=${solute.vanTHoff}, $${solute.cost}, key ${idx + 1}`);
        btn.addEventListener("pointerdown", (e) => {
          e.stopPropagation();
          audio.unlock();
          audio.play("click", 0.45);
          this.actions.onSelectSolute(solute.id);
        });
        this.elSoluteBar.appendChild(btn);
        this.soluteButtons.set(solute.id, btn);
      });
    }
    bindEvents() {
      this.elBtnStart.addEventListener("click", () => {
        audio.unlock();
        audio.play("dispatch", 0.65);
        this.actions.onStartGame();
      });
      this.elBtnSummary.addEventListener("click", () => {
        audio.unlock();
        audio.play("click", 0.55);
        this.actions.onSummaryPrimary();
      });
      this.elBtnMute.addEventListener("click", (e) => {
        e.stopPropagation();
        audio.unlock();
        const muted = audio.toggleMute();
        this.elBtnMute.textContent = muted ? "SFX OFF" : "SFX ON";
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "1") this.actions.onSelectSolute("sugar");
        else if (e.key === "2") this.actions.onSelectSolute("nacl");
        else if (e.key === "3") this.actions.onSelectSolute("cacl2");
        else if (e.key === "4") this.actions.onSelectSolute("mgcl2");
      });
    }
    setReady() {
      this.elBtnStart.disabled = false;
    }
    setScreen(screen) {
      this.elUiLayer.classList.toggle("hidden", screen !== "playing");
      this.elTitleOverlay.classList.toggle("hidden", screen !== "title");
      this.elSummaryOverlay.classList.toggle(
        "hidden",
        screen !== "shift_summary" && screen !== "gameover" && screen !== "victory"
      );
    }
    updateHud(data) {
      this.elShiftNum.textContent = `SHIFT ${data.shiftIndex} / 3`;
      this.elShiftName.textContent = data.shiftName;
      this.elBudget.textContent = `$${Math.max(0, Math.round(data.budget))}`;
      this.elBudget.style.color = data.budget < 80 ? "#fca5a5" : "#fef7e6";
      const pct = Math.max(0, Math.min(100, Math.round(data.passability)));
      this.elPassPct.textContent = `${pct}%`;
      this.elPassFill.style.width = `${pct}%`;
      if (pct >= 65) {
        this.elPassFill.style.background = "linear-gradient(90deg, #22c55e, #4ade80)";
      } else if (pct >= 35) {
        this.elPassFill.style.background = "linear-gradient(90deg, #f59e0b, #fbbf24)";
      } else {
        this.elPassFill.style.background = "linear-gradient(90deg, #dc2626, #f87171)";
      }
      const secs = Math.max(0, Math.ceil(data.timeRemaining));
      const mm = Math.floor(secs / 60);
      const ss = secs % 60;
      this.elTimer.textContent = `${mm}:${ss.toString().padStart(2, "0")}`;
      this.elTrucks.textContent = `${data.idleTrucks}/${data.totalTrucks}`;
      const solute = SOLUTES[data.selectedSolute];
      this.elChemFormula.textContent = formatFormulaBar(solute);
      this.elChemTip.textContent = solute.shortNote;
      for (const [id, btn] of this.soluteButtons.entries()) {
        const def = SOLUTES[id];
        btn.classList.toggle("selected", id === data.selectedSolute);
        btn.classList.toggle("unaffordable", data.budget < def.cost);
      }
    }
    showRadio(msg, durationMs = 4200) {
      this.elRadioTag.textContent = msg.tag;
      this.elRadioText.textContent = msg.text;
      this.elRadioToast.classList.toggle("urgent", msg.urgent);
      this.elRadioToast.classList.add("visible");
      if (this.radioTimeout !== null) {
        window.clearTimeout(this.radioTimeout);
      }
      this.radioTimeout = window.setTimeout(() => {
        this.elRadioToast.classList.remove("visible");
        this.radioTimeout = null;
      }, durationMs);
    }
    showSummary(mode, stats) {
      this.setScreen(mode);
      this.elStatBudget.textContent = `$${Math.max(0, Math.round(stats.budgetLeft))}`;
      this.elStatPass.textContent = `${Math.round(stats.passability)}%`;
      this.elStatGrade.textContent = stats.grade;
      this.elSummaryNote.textContent = stats.note;
      if (mode === "shift_summary") {
        this.elSummaryKicker.textContent = `SHIFT ${stats.shiftIndex} COMPLETE`;
        this.elSummaryTitle.textContent = `${stats.shiftName} Cleared!`;
        this.elSummarySub.textContent = "Mountain passes stayed open and commuters made it home safely.";
        this.elBtnSummary.textContent = `START SHIFT ${stats.shiftIndex + 1}`;
      } else if (mode === "victory") {
        this.elSummaryKicker.textContent = "BLIZZARD SURVIVED";
        this.elSummaryTitle.textContent = "Valley Highways Saved!";
        this.elSummarySub.textContent = "All 3 shifts complete! Your colligative chemistry strategy kept the valley moving.";
        this.elBtnSummary.textContent = "PLAY AGAIN";
      } else {
        this.elSummaryKicker.textContent = "HIGHWAY GRIDLOCK";
        this.elSummaryTitle.textContent = "Passes Froze Over!";
        this.elSummarySub.textContent = "Passability hit 0%. Match higher van \u2019t Hoff (i=3) solutes to deep freezes and save budget on mild frosts!";
        this.elBtnSummary.textContent = "RETRY SHIFT";
      }
    }
  };

  // src/main.ts
  async function boot() {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    } catch {
    }
    void loadProgress();
    let sceneRef = null;
    const ui = new DispatchUI({
      onStartGame: () => {
        sceneRef?.startNewGame();
      },
      onSelectSolute: (id) => {
        sceneRef?.selectSolute(id);
      },
      onSummaryPrimary: () => {
        sceneRef?.handleSummaryAction();
      }
    });
    const dispatchScene = new DispatchScene(ui);
    sceneRef = dispatchScene;
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#1a2d40",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [dispatchScene]
    });
    const attachContextGuard = () => {
      const canvas = game.canvas;
      if (!canvas) return;
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    };
    game.events.once(import_phaser2.default.Core.Events.READY, attachContextGuard);
    window.game = {
      get state() {
        return dispatchScene.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          dispatchScene.stepSimulation(dt);
        }
      },
      pause() {
        dispatchScene.setPaused(true);
      },
      resume() {
        dispatchScene.setPaused(false);
      },
      selectSolute(id) {
        dispatchScene.selectSolute(id);
      },
      dispatchToZone(zoneId) {
        return dispatchScene.dispatchToZone(zoneId);
      },
      startShift(shiftIndex) {
        dispatchScene.startShift(shiftIndex ?? 1);
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVFMSlVLay9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvRGlzcGF0Y2hTY2VuZS50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2NoZW1pc3RyeS50cyIsICIuLi9zcmMvbWFwRGF0YS50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3VpLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IERpc3BhdGNoU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9EaXNwYXRjaFNjZW5lJztcbmltcG9ydCB7IERpc3BhdGNoVUkgfSBmcm9tICcuL3VpJztcbmltcG9ydCB7IGxvYWRQcm9ncmVzcyB9IGZyb20gJy4vcGxhdGZvcm0nO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGJyaWVmbHkgZm9yIG9mZmxpbmUgQGZvbnQtZmFjZSBmb250cyBzbyBQaGFzZXIgY2FudmFzIHRleHQgcmVuZGVycyBjcmlzcGx5XG4gIHRyeSB7XG4gICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgNjAwKSksXG4gICAgXSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFByb2NlZWQgd2l0aCBmYWxsYmFja1xuICB9XG5cbiAgdm9pZCBsb2FkUHJvZ3Jlc3MoKTtcblxuICBsZXQgc2NlbmVSZWY6IERpc3BhdGNoU2NlbmUgfCBudWxsID0gbnVsbDtcblxuICBjb25zdCB1aSA9IG5ldyBEaXNwYXRjaFVJKHtcbiAgICBvblN0YXJ0R2FtZTogKCkgPT4ge1xuICAgICAgc2NlbmVSZWY/LnN0YXJ0TmV3R2FtZSgpO1xuICAgIH0sXG4gICAgb25TZWxlY3RTb2x1dGU6IChpZCkgPT4ge1xuICAgICAgc2NlbmVSZWY/LnNlbGVjdFNvbHV0ZShpZCk7XG4gICAgfSxcbiAgICBvblN1bW1hcnlQcmltYXJ5OiAoKSA9PiB7XG4gICAgICBzY2VuZVJlZj8uaGFuZGxlU3VtbWFyeUFjdGlvbigpO1xuICAgIH0sXG4gIH0pO1xuXG4gIGNvbnN0IGRpc3BhdGNoU2NlbmUgPSBuZXcgRGlzcGF0Y2hTY2VuZSh1aSk7XG4gIHNjZW5lUmVmID0gZGlzcGF0Y2hTY2VuZTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMxYTJkNDAnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtkaXNwYXRjaFNjZW5lXSxcbiAgfSk7XG5cbiAgLy8gR3VhcmQgV2ViR0wgY29udGV4dCBsb3NzIGNsZWFubHlcbiAgY29uc3QgYXR0YWNoQ29udGV4dEd1YXJkID0gKCkgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgIGlmICghY2FudmFzKSByZXR1cm47XG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIH0pO1xuICB9O1xuICBnYW1lLmV2ZW50cy5vbmNlKFBoYXNlci5Db3JlLkV2ZW50cy5SRUFEWSwgYXR0YWNoQ29udGV4dEd1YXJkKTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyBoYW5kbGUgZm9yIGF1dG9tYXRlZCB2ZXJpZmljYXRpb24gYW5kIGRlYnVnZ2luZ1xuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gZGlzcGF0Y2hTY2VuZS5nZXRTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgZGlzcGF0Y2hTY2VuZS5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIGRpc3BhdGNoU2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgZGlzcGF0Y2hTY2VuZS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgIH0sXG4gICAgc2VsZWN0U29sdXRlKGlkKSB7XG4gICAgICBkaXNwYXRjaFNjZW5lLnNlbGVjdFNvbHV0ZShpZCk7XG4gICAgfSxcbiAgICBkaXNwYXRjaFRvWm9uZSh6b25lSWQpIHtcbiAgICAgIHJldHVybiBkaXNwYXRjaFNjZW5lLmRpc3BhdGNoVG9ab25lKHpvbmVJZCk7XG4gICAgfSxcbiAgICBzdGFydFNoaWZ0KHNoaWZ0SW5kZXg/OiBudW1iZXIpIHtcbiAgICAgIGRpc3BhdGNoU2NlbmUuc3RhcnRTaGlmdChzaGlmdEluZGV4ID8/IDEpO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHtcbiAgY2FsY0Rvc2VEZWx0YVRmLFxuICBnZXRPcHRpbWFsU29sdXRlLFxuICBLRl9XQVRFUixcbiAgcHJlZGljdEVmZmVjdGl2ZVRmQWZ0ZXJEb3NlLFxuICBTT0xVVEVTLFxuICB3aWxsU29sdXRlTWVsdFpvbmUsXG59IGZyb20gJy4uL2NoZW1pc3RyeSc7XG5pbXBvcnQge1xuICBidWlsZFRyYWZmaWNMb29wLFxuICBERVBPVF9QT1MsXG4gIFBJTkVfQ0xVU1RFUlMsXG4gIFJPQURfWk9ORVMsXG4gIFNISUZUUyxcbiAgV09STERfSEVJR0hULFxuICBXT1JMRF9XSURUSCxcbn0gZnJvbSAnLi4vbWFwRGF0YSc7XG5pbXBvcnQgeyBzYXZlUHJvZ3Jlc3MgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQge1xuICBHYW1lU25hcHNob3QsXG4gIFBvaW50MkQsXG4gIFJvYWRab25lU3RhdGUsXG4gIFNjcmVlblN0YXRlLFxuICBTaGlmdENvbmZpZyxcbiAgU2hpZnRTdGF0cyxcbiAgU29sdXRlSWQsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IERpc3BhdGNoVUkgfSBmcm9tICcuLi91aSc7XG5cbmludGVyZmFjZSBab25lVmlzdWFscyB7XG4gIGJhZGdlOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwbGF0ZUdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICB0aXRsZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB0ZW1wVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHRmVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGhpbnRUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgYWxlcnRSaW5nOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG59XG5cbmludGVyZmFjZSBTYWx0VHJ1Y2sge1xuICBpZDogbnVtYmVyO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgYW5nbGU6IG51bWJlcjtcbiAgc3RhdGU6ICdpZGxlJyB8ICdlbl9yb3V0ZScgfCAnc3ByZWFkaW5nJyB8ICdyZXR1cm5pbmcnO1xuICB0YXJnZXRab25lSWQ6IHN0cmluZyB8IG51bGw7XG4gIHNvbHV0ZUlkOiBTb2x1dGVJZDtcbiAgc3ByZWFkUGF0aDogUG9pbnQyRFtdO1xuICBzcHJlYWRJZHg6IG51bWJlcjtcbiAgaG9tZVBvczogUG9pbnQyRDtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHNoYWRvdzogUGhhc2VyLkdhbWVPYmplY3RzLkVsbGlwc2U7XG4gIGhlYWRsaWdodDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBiZWFjb246IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIHBhcnRpY2xlVGltZXI6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIENpdmlsaWFuQ2FyIHtcbiAgbG9vcFBvczogbnVtYmVyOyAvLyAwLi5sb29wTGVuZ3RoXG4gIGJhc2VTcGVlZDogbnVtYmVyO1xuICBjdXJyZW50U3BlZWQ6IG51bWJlcjtcbiAgdGV4dHVyZUtleTogc3RyaW5nO1xuICBzY2FsZTogbnVtYmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgc2hhZG93OiBQaGFzZXIuR2FtZU9iamVjdHMuRWxsaXBzZTtcbiAgaGVhZGxpZ2h0OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGhhemFyZExlZnQ6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIGhhemFyZFJpZ2h0OiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBoaWdoQmVhbVRpbWVyOiBudW1iZXI7XG4gIGhvbmtDb29sZG93bjogbnVtYmVyO1xuICB3b2JibGVQaGFzZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgU25vd0ZsYWtlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEZsb2F0aW5nUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIERpc3BhdGNoU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHVpOiBEaXNwYXRjaFVJO1xuXG4gIHByaXZhdGUgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgc2hpZnRJbmRleCA9IDE7XG4gIHByaXZhdGUgY3VycmVudFNoaWZ0OiBTaGlmdENvbmZpZyA9IFNISUZUU1swXTtcblxuICBwcml2YXRlIGJ1ZGdldCA9IDY4MDtcbiAgcHJpdmF0ZSBwYXNzYWJpbGl0eSA9IDEwMDtcbiAgcHJpdmF0ZSB0aW1lUmVtYWluaW5nID0gNTU7XG4gIHByaXZhdGUgc2hpZnRFbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgc2VsZWN0ZWRTb2x1dGU6IFNvbHV0ZUlkID0gJ25hY2wnO1xuXG4gIC8vIFNoaWZ0IHRlbGVtZXRyeSBmb3IgY2hlbWlzdHJ5IGVmZmljaWVuY3kgZ3JhZGVcbiAgcHJpdmF0ZSBkaXNwYXRjaGVzID0gMDtcbiAgcHJpdmF0ZSBvcHRpbWFsRGlzcGF0Y2hlcyA9IDA7XG4gIHByaXZhdGUgd2FzdGVkRGlzcGF0Y2hlcyA9IDA7XG4gIHByaXZhdGUgYmxhY2tJY2VDbGVhcmVkID0gMDtcbiAgcHJpdmF0ZSBmaXJlZFRlbXBFdmVudHMgPSBuZXcgU2V0PG51bWJlcj4oKTtcbiAgcHJpdmF0ZSBmaXJlZEJsYWNrSWNlRXZlbnRzID0gbmV3IFNldDxudW1iZXI+KCk7XG5cbiAgcHJpdmF0ZSB6b25lczogUm9hZFpvbmVTdGF0ZVtdID0gW107XG4gIHByaXZhdGUgem9uZVZpc3VhbHMgPSBuZXcgTWFwPHN0cmluZywgWm9uZVZpc3VhbHM+KCk7XG4gIHByaXZhdGUgdHJ1Y2tzOiBTYWx0VHJ1Y2tbXSA9IFtdO1xuICBwcml2YXRlIGNhcnM6IENpdmlsaWFuQ2FyW10gPSBbXTtcbiAgcHJpdmF0ZSB0cmFmZmljTG9vcDogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgem9uZUlkOiBzdHJpbmc7IGRpc3Q6IG51bWJlciB9W10gPSBbXTtcbiAgcHJpdmF0ZSBsb29wVG90YWxEaXN0ID0gMTtcblxuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcm9hZFN0YXRpY0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSByb2FkRHluYW1pY0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwYXJ0aWNsZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzbm93R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNub3dGbGFrZXM6IFNub3dGbGFrZVtdID0gW107XG4gIHByaXZhdGUgc2FsdFBhcnRpY2xlczogRmxvYXRpbmdQYXJ0aWNsZVtdID0gW107XG5cbiAgcHJpdmF0ZSBjbG9ja1RpbWUgPSAwO1xuICBwcml2YXRlIHVpU3luY0FjY3VtID0gMDtcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyOiAoKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKHVpOiBEaXNwYXRjaFVJKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdEaXNwYXRjaFNjZW5lJyB9KTtcbiAgICB0aGlzLnVpID0gdWk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3ZhbGxleV9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvdmFsbGV5X3Nub3dfYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzYWx0X3RydWNrJywgJ2Fzc2V0cy9zcHJpdGVzL3NhbHRfdHJ1Y2sucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjYXJfcmVkJywgJ2Fzc2V0cy9zcHJpdGVzL2Nhcl9yZWQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjYXJfYmx1ZScsICdhc3NldHMvc3ByaXRlcy9jYXJfYmx1ZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Nhcl92YW4nLCAnYXNzZXRzL3Nwcml0ZXMvY2FyX3Zhbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2RlcG90JywgJ2Fzc2V0cy9zcHJpdGVzL2RlcG90LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGluZV9jbHVzdGVyJywgJ2Fzc2V0cy9zcHJpdGVzL3BpbmVfY2x1c3Rlci5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgcGVyLWNyZWF0ZSBzdGF0ZSBjbGVhbmx5XG4gICAgdGhpcy50cnVja3MgPSBbXTtcbiAgICB0aGlzLmNhcnMgPSBbXTtcbiAgICB0aGlzLnpvbmVWaXN1YWxzLmNsZWFyKCk7XG4gICAgdGhpcy5zYWx0UGFydGljbGVzID0gW107XG4gICAgdGhpcy5jbG9ja1RpbWUgPSAwO1xuXG4gICAgdGhpcy5idWlsZFRyYWZmaWNMb29wRGlzdGFuY2VzKCk7XG4gICAgdGhpcy5pbml0QmFja2dyb3VuZEFuZFNjZW5lcnkoKTtcbiAgICB0aGlzLmluaXRab25lcygpO1xuICAgIHRoaXMuZHJhd1N0YXRpY1JvYWRzKCk7XG4gICAgdGhpcy5pbml0Wm9uZUJhZGdlcygpO1xuICAgIHRoaXMuaW5pdFRyYWZmaWMoKTtcbiAgICB0aGlzLmluaXRTbm93KCk7XG4gICAgdGhpcy5zZXR1cFNoaWZ0KDEsIGZhbHNlKTtcbiAgICB0aGlzLnNwYXduVHJ1Y2tzKHRoaXMuY3VycmVudFNoaWZ0LnRydWNrQ291bnQpO1xuXG4gICAgLy8gRGlyZWN0IGNhbnZhcyBjbGljay10by1kaXNwYXRjaCBvbiByb2FkIHBvbHlsaW5lc1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgICAgYXVkaW8udW5sb2NrKCk7XG4gICAgICBjb25zdCB3b3JsZFB0ID0gdGhpcy5jYW1lcmFzLm1haW4uZ2V0V29ybGRQb2ludChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICBjb25zdCB6b25lID0gdGhpcy5maW5kTmVhcmVzdFpvbmUod29ybGRQdC54LCB3b3JsZFB0LnksIDYyKTtcbiAgICAgIGlmICh6b25lKSB7XG4gICAgICAgIHRoaXMuZGlzcGF0Y2hUb1pvbmUoem9uZS5jb25maWcuaWQpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSBjYW1lcmEgbGF5b3V0XG4gICAgdGhpcy5sYXlvdXRDYW1lcmEodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXRDYW1lcmEoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgICAgdGhpcy5yZXNpemVIYW5kbGVyID0gbnVsbDtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLnVpLnNldFNjcmVlbigndGl0bGUnKTtcbiAgICB0aGlzLnVpLnNldFJlYWR5KCk7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0Q2FtZXJhKHZpZXdXOiBudW1iZXIsIHZpZXdIOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY2FtZXJhcz8ubWFpbikgcmV0dXJuO1xuICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcy5tYWluO1xuICAgIGNhbS5zZXRWaWV3cG9ydCgwLCAwLCB2aWV3Vywgdmlld0gpO1xuXG4gICAgLy8gRml0IHRoZSAxMjgweDcyMCBkaW9yYW1hIGNsZWFubHkgaW5zaWRlIGFueSB2aWV3cG9ydCB3aXRob3V0IGNsaXBwaW5nIHJvYWQgem9uZXNcbiAgICBjb25zdCB6b29tWCA9IHZpZXdXIC8gV09STERfV0lEVEg7XG4gICAgY29uc3Qgem9vbVkgPSB2aWV3SCAvIFdPUkxEX0hFSUdIVDtcbiAgICBjb25zdCB6b29tID0gTWF0aC5taW4oem9vbVgsIHpvb21ZKTtcbiAgICBjYW0uc2V0Wm9vbSh6b29tKTtcbiAgICBjYW0uY2VudGVyT24oV09STERfV0lEVEggLyAyLCBXT1JMRF9IRUlHSFQgLyAyKTtcblxuICAgIC8vIFNjYWxlIGJhY2tncm91bmQgaW1hZ2Ugc28gaXQgYWx3YXlzIGNvdmVycyB0aGUgZnVsbCB2aWV3cG9ydCAobm8gZGFyayBsZXR0ZXJib3ggYmFycylcbiAgICBpZiAodGhpcy5iZ0ltYWdlKSB7XG4gICAgICBjb25zdCB3b3JsZFZpc1cgPSB2aWV3VyAvIHpvb207XG4gICAgICBjb25zdCB3b3JsZFZpc0ggPSB2aWV3SCAvIHpvb207XG4gICAgICBjb25zdCBjb3ZlclNjYWxlID0gTWF0aC5tYXgoXG4gICAgICAgIHdvcmxkVmlzVyAvIHRoaXMuYmdJbWFnZS53aWR0aCxcbiAgICAgICAgd29ybGRWaXNIIC8gdGhpcy5iZ0ltYWdlLmhlaWdodFxuICAgICAgKTtcbiAgICAgIHRoaXMuYmdJbWFnZS5zZXRTY2FsZShjb3ZlclNjYWxlICogMS4wMik7XG4gICAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24oV09STERfV0lEVEggLyAyLCBXT1JMRF9IRUlHSFQgLyAyKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVHJhZmZpY0xvb3BEaXN0YW5jZXMoKTogdm9pZCB7XG4gICAgY29uc3QgcmF3ID0gYnVpbGRUcmFmZmljTG9vcCgpO1xuICAgIGxldCBhY2MgPSAwO1xuICAgIHRoaXMudHJhZmZpY0xvb3AgPSByYXcubWFwKChwdCwgaSkgPT4ge1xuICAgICAgaWYgKGkgPiAwKSB7XG4gICAgICAgIGNvbnN0IHByZXYgPSByYXdbaSAtIDFdO1xuICAgICAgICBhY2MgKz0gTWF0aC5oeXBvdChwdC54IC0gcHJldi54LCBwdC55IC0gcHJldi55KTtcbiAgICAgIH1cbiAgICAgIHJldHVybiB7IC4uLnB0LCBkaXN0OiBhY2MgfTtcbiAgICB9KTtcbiAgICBpZiAocmF3Lmxlbmd0aCA+IDEpIHtcbiAgICAgIGNvbnN0IGZpcnN0ID0gcmF3WzBdO1xuICAgICAgY29uc3QgbGFzdCA9IHJhd1tyYXcubGVuZ3RoIC0gMV07XG4gICAgICBhY2MgKz0gTWF0aC5oeXBvdChmaXJzdC54IC0gbGFzdC54LCBmaXJzdC55IC0gbGFzdC55KTtcbiAgICB9XG4gICAgdGhpcy5sb29wVG90YWxEaXN0ID0gTWF0aC5tYXgoMSwgYWNjKTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdEJhY2tncm91bmRBbmRTY2VuZXJ5KCk6IHZvaWQge1xuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKFdPUkxEX1dJRFRIIC8gMiwgV09STERfSEVJR0hUIC8gMiwgJ3ZhbGxleV9iZycpLnNldERlcHRoKDApO1xuXG4gICAgLy8gU3VidGxlIHR3aWxpZ2h0IHdpbnRlciB0aW50IHZpZ25ldHRlIGZlZWwgdmlhIHJvYWQgZ3JhcGhpY3MgbGF5ZXJzXG4gICAgdGhpcy5yb2FkU3RhdGljR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg1KTtcbiAgICB0aGlzLnJvYWREeW5hbWljR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg4KTtcblxuICAgIC8vIERlY29yYXRpdmUgc25vdy1sYWRlbiBwaW5lIGNsdXN0ZXJzXG4gICAgZm9yIChjb25zdCBwIG9mIFBJTkVfQ0xVU1RFUlMpIHtcbiAgICAgIHRoaXMuYWRkXG4gICAgICAgIC5lbGxpcHNlKHAueCArIDUsIHAueSArIDgsIDkyICogcC5zY2FsZSwgODYgKiBwLnNjYWxlLCAweDE2MmEzZSwgMC4yNSlcbiAgICAgICAgLnNldERlcHRoKDE0KTtcbiAgICAgIHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShwLngsIHAueSwgJ3BpbmVfY2x1c3RlcicpXG4gICAgICAgIC5zZXRTY2FsZShwLnNjYWxlKVxuICAgICAgICAuc2V0Um90YXRpb24ocC5yb3QpXG4gICAgICAgIC5zZXREZXB0aCgxNSk7XG4gICAgfVxuXG4gICAgLy8gTXVuaWNpcGFsIFNhbHQgRGVwb3QgYXQgc291dGgtd2VzdCBqdW5jdGlvblxuICAgIHRoaXMuYWRkLmVsbGlwc2UoREVQT1RfUE9TLnggKyA0LCBERVBPVF9QT1MueSArIDEwLCAxMTgsIDk4LCAweDEyMjIzNCwgMC4zMikuc2V0RGVwdGgoMTUpO1xuICAgIHRoaXMuYWRkLmltYWdlKERFUE9UX1BPUy54LCBERVBPVF9QT1MueSwgJ2RlcG90Jykuc2V0U2NhbGUoMC40Nikuc2V0RGVwdGgoMTYpO1xuXG4gICAgLy8gU3VidGxlIGRlcG90IHNpZ24gcGxhdGVcbiAgICB0aGlzLmFkZFxuICAgICAgLnRleHQoREVQT1RfUE9TLngsIERFUE9UX1BPUy55ICsgNjIsICdTQUxUIERFUE9UJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBjb2xvcjogJyNmZWYwOGEnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMTYyNTM2JyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA2LCB5OiAyIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMTgpO1xuXG4gICAgdGhpcy5wYXJ0aWNsZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjgpO1xuICAgIHRoaXMuc25vd0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNDUpO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0Wm9uZXMoKTogdm9pZCB7XG4gICAgdGhpcy56b25lcyA9IFJPQURfWk9ORVMubWFwKChjZmcpID0+ICh7XG4gICAgICBjb25maWc6IGNmZyxcbiAgICAgIHJvYWRUZW1wOiBjZmcuaW5pdGlhbFRlbXAsXG4gICAgICB0YXJnZXRUZW1wOiBjZmcuaW5pdGlhbFRlbXAsXG4gICAgICBlZmZlY3RpdmVEZWx0YVRmOiAwLFxuICAgICAgbGFzdFNvbHV0ZUlkOiBudWxsLFxuICAgICAgbGFzdEk6IDAsXG4gICAgICBsYXN0TW9sYWxpdHk6IDAsXG4gICAgICBpc0JsYWNrSWNlOiBmYWxzZSxcbiAgICAgIGJsYWNrSWNlVGltZXI6IDAsXG4gICAgICBpc0Zyb3plbjogdHJ1ZSxcbiAgICAgIGNsZWFyZWRGbGFzaFRpbWVyOiAwLFxuICAgICAgdHJ1Y2tFblJvdXRlSWQ6IG51bGwsXG4gICAgfSkpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3RhdGljUm9hZHMoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMucm9hZFN0YXRpY0dmeDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICAvLyAwLiBEZXBvdCBhY2Nlc3MgZHJpdmV3YXkgY29ubmVjdGluZyB0byBzb3V0aC13ZXN0IGhpZ2h3YXkganVuY3Rpb25cbiAgICB0aGlzLnN0cm9rZVBvbHlsaW5lKFxuICAgICAgZyxcbiAgICAgIFtcbiAgICAgICAgeyB4OiBERVBPVF9QT1MueCArIDI4LCB5OiBERVBPVF9QT1MueSAtIDEyIH0sXG4gICAgICAgIHsgeDogMjQ1LCB5OiA0OTUgfSxcbiAgICAgIF0sXG4gICAgICAyMixcbiAgICAgIDB4M2I0ODU4LFxuICAgICAgMS4wXG4gICAgKTtcblxuICAgIC8vIDEuIFNub3diYW5rIHJvYWQgc2hvdWxkZXIgc2hhZG93ICYgb3V0bGluZVxuICAgIGZvciAoY29uc3QgeiBvZiBST0FEX1pPTkVTKSB7XG4gICAgICB0aGlzLnN0cm9rZVBvbHlsaW5lKGcsIHoucG9pbnRzLCA0MiwgMHgxZTM1NGEsIDAuNDUpO1xuICAgICAgdGhpcy5zdHJva2VQb2x5bGluZShnLCB6LnBvaW50cywgMzYsIDB4MzM0MTU1LCAxLjApO1xuICAgIH1cblxuICAgIC8vIDIuIE1haW4gYXNwaGFsdCBkZWNrXG4gICAgZm9yIChjb25zdCB6IG9mIFJPQURfWk9ORVMpIHtcbiAgICAgIGNvbnN0IGFzcGhhbHRDb2xvciA9IHouaXNCcmlkZ2UgPyAweDQ3NTU2OSA6IDB4M2I0ODU4O1xuICAgICAgdGhpcy5zdHJva2VQb2x5bGluZShnLCB6LnBvaW50cywgMjgsIGFzcGhhbHRDb2xvciwgMS4wKTtcbiAgICB9XG5cbiAgICAvLyAzLiBCcmlkZ2Ugc3RvbmUgYWJ1dG1lbnRzICYgc3RlZWwgcmFpbGluZ3Mgb24gR29yZ2UgQXJjaCBCcmlkZ2VcbiAgICBjb25zdCBicmlkZ2UgPSBST0FEX1pPTkVTLmZpbmQoKHIpID0+IHIuaXNCcmlkZ2UpO1xuICAgIGlmIChicmlkZ2UgJiYgYnJpZGdlLnBvaW50cy5sZW5ndGggPj0gMikge1xuICAgICAgY29uc3QgcDAgPSBicmlkZ2UucG9pbnRzWzBdO1xuICAgICAgY29uc3QgcEVuZCA9IGJyaWRnZS5wb2ludHNbYnJpZGdlLnBvaW50cy5sZW5ndGggLSAxXTtcbiAgICAgIC8vIFNoYWRvdyBvdmVyIHJpdmVyXG4gICAgICBnLmZpbGxTdHlsZSgweDBiMWEyOSwgMC4zOCk7XG4gICAgICBnLmZpbGxSZWN0KHAwLnggKyA4LCBwMC55ICsgMTYsIHBFbmQueCAtIHAwLnggLSAxNiwgMTIpO1xuXG4gICAgICAvLyBTdGVlbCBzaWRlIGdpcmRlcnNcbiAgICAgIGcubGluZVN0eWxlKDUsIDB4OTRhM2I4LCAxKTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhwMC54LCBwMC55IC0gMTgpO1xuICAgICAgZy5saW5lVG8ocEVuZC54LCBwRW5kLnkgLSAxOCk7XG4gICAgICBnLm1vdmVUbyhwMC54LCBwMC55ICsgMTgpO1xuICAgICAgZy5saW5lVG8ocEVuZC54LCBwRW5kLnkgKyAxOCk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgICAgLy8gQnJpZGdlIHRydXNzIHBvc3RzXG4gICAgICBnLmZpbGxTdHlsZSgweGUyZThmMCwgMSk7XG4gICAgICBmb3IgKGxldCB4ID0gcDAueCArIDEyOyB4IDw9IHBFbmQueCAtIDEyOyB4ICs9IDM2KSB7XG4gICAgICAgIGcuZmlsbFJlY3QoeCAtIDMsIHAwLnkgLSAyMiwgNiwgNyk7XG4gICAgICAgIGcuZmlsbFJlY3QoeCAtIDMsIHAwLnkgKyAxNSwgNiwgNyk7XG4gICAgICB9XG5cbiAgICAgIC8vIFN0b25lIGFidXRtZW50c1xuICAgICAgZy5maWxsU3R5bGUoMHg2NDc0OGIsIDEpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QocDAueCAtIDEyLCBwMC55IC0gMjQsIDE4LCA0OCwgNCk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdChwRW5kLnggLSA2LCBwRW5kLnkgLSAyNCwgMTgsIDQ4LCA0KTtcbiAgICB9XG5cbiAgICAvLyA0LiBEYXNoZWQgYW1iZXIgY2VudGVyIGxpbmVcbiAgICBmb3IgKGNvbnN0IHogb2YgUk9BRF9aT05FUykge1xuICAgICAgdGhpcy5zdHJva2VEYXNoZWRQb2x5bGluZShnLCB6LnBvaW50cywgMi41LCAweGZiYmYyNCwgMC43MiwgMTIsIDEyKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGluaXRab25lQmFkZ2VzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgeiBvZiB0aGlzLnpvbmVzKSB7XG4gICAgICBjb25zdCBwb3MgPSB6LmNvbmZpZy5iYWRnZVBvcztcbiAgICAgIGNvbnN0IGFsZXJ0UmluZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoOSk7XG5cbiAgICAgIGNvbnN0IGJhZGdlID0gdGhpcy5hZGQuY29udGFpbmVyKHBvcy54LCBwb3MueSkuc2V0RGVwdGgoMzUpO1xuICAgICAgY29uc3QgcGxhdGVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgICBjb25zdCB0aXRsZVRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAtMjIsIHouY29uZmlnLnNob3J0TmFtZSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgICBzdHJva2U6ICcjMGYxYzJiJyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3QgdGVtcFRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgtMjgsIC0yLCAnLTYuMFx1MDBCMEMnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzdkZDNmYycsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3QgdGZUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMzIsIC0yLCAnVGYgMFx1MDBCMEMnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2NiZDVlMScsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3QgaGludFRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAxNywgJ1x1MjcxMyBNRUxUUycsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgICAgY29sb3I6ICcjNGFkZTgwJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBiYWRnZS5hZGQoW3BsYXRlR2Z4LCB0aXRsZVRleHQsIHRlbXBUZXh0LCB0ZlRleHQsIGhpbnRUZXh0XSk7XG5cbiAgICAgIGNvbnN0IGhpdFJlY3QgPSBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC03NCwgLTM2LCAxNDgsIDY2KTtcbiAgICAgIGJhZGdlLnNldEludGVyYWN0aXZlKGhpdFJlY3QsIFBoYXNlci5HZW9tLlJlY3RhbmdsZS5Db250YWlucyk7XG4gICAgICBiYWRnZS5vbigncG9pbnRlcmRvd24nLCAoXG4gICAgICAgIF9wOiBQaGFzZXIuSW5wdXQuUG9pbnRlcixcbiAgICAgICAgX2x4OiBudW1iZXIsXG4gICAgICAgIF9seTogbnVtYmVyLFxuICAgICAgICBldmVudDogUGhhc2VyLlR5cGVzLklucHV0LkV2ZW50RGF0YVxuICAgICAgKSA9PiB7XG4gICAgICAgIGV2ZW50LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgICAgICBhdWRpby51bmxvY2soKTtcbiAgICAgICAgdGhpcy5kaXNwYXRjaFRvWm9uZSh6LmNvbmZpZy5pZCk7XG4gICAgICB9KTtcbiAgICAgIGJhZGdlLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgICB0aGlzLnR3ZWVucy5hZGQoeyB0YXJnZXRzOiBiYWRnZSwgc2NhbGU6IDEuMDYsIGR1cmF0aW9uOiA5MCwgZWFzZTogJ1NpbmUuZWFzZU91dCcgfSk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgICAgYmFkZ2Uub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB7XG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7IHRhcmdldHM6IGJhZGdlLCBzY2FsZTogMS4wLCBkdXJhdGlvbjogOTAsIGVhc2U6ICdTaW5lLmVhc2VPdXQnIH0pO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuem9uZVZpc3VhbHMuc2V0KHouY29uZmlnLmlkLCB7XG4gICAgICAgIGJhZGdlLFxuICAgICAgICBwbGF0ZUdmeCxcbiAgICAgICAgdGl0bGVUZXh0LFxuICAgICAgICB0ZW1wVGV4dCxcbiAgICAgICAgdGZUZXh0LFxuICAgICAgICBoaW50VGV4dCxcbiAgICAgICAgYWxlcnRSaW5nLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blRydWNrcyhjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gRGVzdHJveSBhbnkgZXhpc3RpbmcgdHJ1Y2tzIGNsZWFubHlcbiAgICBmb3IgKGNvbnN0IHQgb2YgdGhpcy50cnVja3MpIHtcbiAgICAgIHQuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIHQuc2hhZG93LmRlc3Ryb3koKTtcbiAgICAgIHQuaGVhZGxpZ2h0LmRlc3Ryb3koKTtcbiAgICAgIHQuYmVhY29uLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy50cnVja3MgPSBbXTtcblxuICAgIGNvbnN0IHBhcmtPZmZzZXRzOiBQb2ludDJEW10gPSBbXG4gICAgICB7IHg6IERFUE9UX1BPUy54ICsgNTYsIHk6IERFUE9UX1BPUy55IC0gOCB9LFxuICAgICAgeyB4OiBERVBPVF9QT1MueCArIDEwNiwgeTogREVQT1RfUE9TLnkgLSA2IH0sXG4gICAgICB7IHg6IERFUE9UX1BPUy54ICsgMTU2LCB5OiBERVBPVF9QT1MueSAtIDUgfSxcbiAgICBdO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBob21lID0gcGFya09mZnNldHNbaSAlIHBhcmtPZmZzZXRzLmxlbmd0aF07XG4gICAgICBjb25zdCBzaGFkb3cgPSB0aGlzLmFkZC5lbGxpcHNlKGhvbWUueCwgaG9tZS55ICsgNCwgNTQsIDI0LCAweDBiMTYyMiwgMC4zNSkuc2V0RGVwdGgoMjEpO1xuICAgICAgY29uc3QgaGVhZGxpZ2h0ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyMik7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoaG9tZS54LCBob21lLnksICdzYWx0X3RydWNrJylcbiAgICAgICAgLnNldFNjYWxlKDAuMjQpXG4gICAgICAgIC5zZXREZXB0aCgyMyk7XG4gICAgICBjb25zdCBiZWFjb24gPSB0aGlzLmFkZC5jaXJjbGUoaG9tZS54LCBob21lLnksIDQuNSwgMHhmYmJmMjQsIDAuOTUpLnNldERlcHRoKDI0KTtcblxuICAgICAgdGhpcy50cnVja3MucHVzaCh7XG4gICAgICAgIGlkOiBpICsgMSxcbiAgICAgICAgeDogaG9tZS54LFxuICAgICAgICB5OiBob21lLnksXG4gICAgICAgIGFuZ2xlOiAwLFxuICAgICAgICBzdGF0ZTogJ2lkbGUnLFxuICAgICAgICB0YXJnZXRab25lSWQ6IG51bGwsXG4gICAgICAgIHNvbHV0ZUlkOiAnbmFjbCcsXG4gICAgICAgIHNwcmVhZFBhdGg6IFtdLFxuICAgICAgICBzcHJlYWRJZHg6IDAsXG4gICAgICAgIGhvbWVQb3M6IHsgLi4uaG9tZSB9LFxuICAgICAgICBzcHJpdGUsXG4gICAgICAgIHNoYWRvdyxcbiAgICAgICAgaGVhZGxpZ2h0LFxuICAgICAgICBiZWFjb24sXG4gICAgICAgIHBhcnRpY2xlVGltZXI6IDAsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGluaXRUcmFmZmljKCk6IHZvaWQge1xuICAgIGNvbnN0IGNhckNvbmZpZ3MgPSBbXG4gICAgICB7IGtleTogJ2Nhcl9yZWQnLCBzY2FsZTogMC4xNiwgc3BlZWQ6IDY4IH0sXG4gICAgICB7IGtleTogJ2Nhcl9ibHVlJywgc2NhbGU6IDAuMTY1LCBzcGVlZDogNjIgfSxcbiAgICAgIHsga2V5OiAnY2FyX3ZhbicsIHNjYWxlOiAwLjE4LCBzcGVlZDogNTYgfSxcbiAgICBdO1xuICAgIGNvbnN0IHRvdGFsQ2FycyA9IDk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0b3RhbENhcnM7IGkrKykge1xuICAgICAgY29uc3QgY2ZnID0gY2FyQ29uZmlnc1tpICUgY2FyQ29uZmlncy5sZW5ndGhdO1xuICAgICAgY29uc3Qgc3RhcnRQb3MgPSAoaSAvIHRvdGFsQ2FycykgKiB0aGlzLmxvb3BUb3RhbERpc3Q7XG4gICAgICBjb25zdCBzYW1wbGUgPSB0aGlzLnNhbXBsZVRyYWZmaWNMb29wKHN0YXJ0UG9zKTtcbiAgICAgIGNvbnN0IHNoYWRvdyA9IHRoaXMuYWRkLmVsbGlwc2Uoc2FtcGxlLngsIHNhbXBsZS55ICsgMywgMzYsIDE4LCAweDBhMTUyMiwgMC4zMikuc2V0RGVwdGgoMTcpO1xuICAgICAgY29uc3QgaGVhZGxpZ2h0ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxOCk7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2Uoc2FtcGxlLngsIHNhbXBsZS55LCBjZmcua2V5KVxuICAgICAgICAuc2V0U2NhbGUoY2ZnLnNjYWxlKVxuICAgICAgICAuc2V0Um90YXRpb24oc2FtcGxlLmFuZ2xlKVxuICAgICAgICAuc2V0RGVwdGgoMTkpO1xuICAgICAgY29uc3QgaGF6YXJkTGVmdCA9IHRoaXMuYWRkLmNpcmNsZShzYW1wbGUueCwgc2FtcGxlLnksIDMsIDB4ZjU5ZTBiLCAwKS5zZXREZXB0aCgyMCk7XG4gICAgICBjb25zdCBoYXphcmRSaWdodCA9IHRoaXMuYWRkLmNpcmNsZShzYW1wbGUueCwgc2FtcGxlLnksIDMsIDB4ZjU5ZTBiLCAwKS5zZXREZXB0aCgyMCk7XG5cbiAgICAgIHRoaXMuY2Fycy5wdXNoKHtcbiAgICAgICAgbG9vcFBvczogc3RhcnRQb3MsXG4gICAgICAgIGJhc2VTcGVlZDogY2ZnLnNwZWVkICsgKGkgJSAzKSAqIDUsXG4gICAgICAgIGN1cnJlbnRTcGVlZDogY2ZnLnNwZWVkLFxuICAgICAgICB0ZXh0dXJlS2V5OiBjZmcua2V5LFxuICAgICAgICBzY2FsZTogY2ZnLnNjYWxlLFxuICAgICAgICBzcHJpdGUsXG4gICAgICAgIHNoYWRvdyxcbiAgICAgICAgaGVhZGxpZ2h0LFxuICAgICAgICBoYXphcmRMZWZ0LFxuICAgICAgICBoYXphcmRSaWdodCxcbiAgICAgICAgaGlnaEJlYW1UaW1lcjogMCxcbiAgICAgICAgaG9ua0Nvb2xkb3duOiAwLFxuICAgICAgICB3b2JibGVQaGFzZTogaSAqIDEuMyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaW5pdFNub3coKTogdm9pZCB7XG4gICAgdGhpcy5zbm93Rmxha2VzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA4NTsgaSsrKSB7XG4gICAgICB0aGlzLnNub3dGbGFrZXMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCkgKiBXT1JMRF9XSURUSCxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSAqIFdPUkxEX0hFSUdIVCxcbiAgICAgICAgdng6IC0xOCAtIE1hdGgucmFuZG9tKCkgKiAyNCxcbiAgICAgICAgdnk6IDM4ICsgTWF0aC5yYW5kb20oKSAqIDQ0LFxuICAgICAgICByOiAxLjQgKyBNYXRoLnJhbmRvbSgpICogMi4yLFxuICAgICAgICBhbHBoYTogMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjQ1LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAvLyBTaGlmdCAmIEdhbWUgTGlmZWN5Y2xlXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cblxuICBwdWJsaWMgc3RhcnROZXdHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuc3RhcnRTaGlmdCgxKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydFNoaWZ0KGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNldHVwU2hpZnQoaW5kZXgsIHRydWUpO1xuICAgIHRoaXMuc3Bhd25UcnVja3ModGhpcy5jdXJyZW50U2hpZnQudHJ1Y2tDb3VudCk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnVpLnNldFNjcmVlbigncGxheWluZycpO1xuICAgIHRoaXMudWkuc2hvd1JhZGlvKFxuICAgICAge1xuICAgICAgICB0YWc6IGBTSElGVCAke3RoaXMuc2hpZnRJbmRleH1gLFxuICAgICAgICB0ZXh0OiBgJHt0aGlzLmN1cnJlbnRTaGlmdC5uYW1lfSB1bmRlcndheSEgTWF0Y2ggc29sdXRlIGktZmFjdG9yIHRvIHJvYWQgdGVtcHMgJiB3YXRjaCB5b3VyIGJ1ZGdldC5gLFxuICAgICAgICB1cmdlbnQ6IGZhbHNlLFxuICAgICAgfSxcbiAgICAgIDQ2MDBcbiAgICApO1xuICAgIHRoaXMuc3luY1VJKCk7XG4gIH1cblxuICBwcml2YXRlIHNldHVwU2hpZnQoaW5kZXg6IG51bWJlciwgcmVzZXRTY29yZU9ubHlJZkZpcnN0OiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KDEsIE1hdGgubWluKFNISUZUUy5sZW5ndGgsIGluZGV4KSk7XG4gICAgdGhpcy5zaGlmdEluZGV4ID0gY2xhbXBlZDtcbiAgICB0aGlzLmN1cnJlbnRTaGlmdCA9IFNISUZUU1tjbGFtcGVkIC0gMV07XG4gICAgdGhpcy5idWRnZXQgPSB0aGlzLmN1cnJlbnRTaGlmdC5zdGFydGluZ0J1ZGdldDtcbiAgICB0aGlzLnBhc3NhYmlsaXR5ID0gMTAwO1xuICAgIHRoaXMudGltZVJlbWFpbmluZyA9IHRoaXMuY3VycmVudFNoaWZ0LmR1cmF0aW9uU2VjO1xuICAgIHRoaXMuc2hpZnRFbGFwc2VkID0gMDtcbiAgICB0aGlzLmRpc3BhdGNoZXMgPSAwO1xuICAgIHRoaXMub3B0aW1hbERpc3BhdGNoZXMgPSAwO1xuICAgIHRoaXMud2FzdGVkRGlzcGF0Y2hlcyA9IDA7XG4gICAgdGhpcy5ibGFja0ljZUNsZWFyZWQgPSAwO1xuICAgIHRoaXMuZmlyZWRUZW1wRXZlbnRzLmNsZWFyKCk7XG4gICAgdGhpcy5maXJlZEJsYWNrSWNlRXZlbnRzLmNsZWFyKCk7XG4gICAgdGhpcy5zYWx0UGFydGljbGVzID0gW107XG4gICAgaWYgKHJlc2V0U2NvcmVPbmx5SWZGaXJzdCAmJiBjbGFtcGVkID09PSAxKSB7XG4gICAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IHogb2YgdGhpcy56b25lcykge1xuICAgICAgY29uc3QgaW5pdFQgPSB0aGlzLmN1cnJlbnRTaGlmdC5pbml0aWFsVGVtcHNbei5jb25maWcuaWRdID8/IHouY29uZmlnLmluaXRpYWxUZW1wO1xuICAgICAgei5yb2FkVGVtcCA9IGluaXRUO1xuICAgICAgei50YXJnZXRUZW1wID0gaW5pdFQ7XG4gICAgICAvLyBTdGFydCB3aXRoIFZhbGxleSBDb25uZWN0b3IgYnJpZWZseSBwcmUtdHJlYXRlZCBvbiBTaGlmdCAxIHNvIHRyYWZmaWMgc3RhcnRzIGxpdmVseVxuICAgICAgei5lZmZlY3RpdmVEZWx0YVRmID0gei5jb25maWcuaWQgPT09ICd2YWxsZXknICYmIGNsYW1wZWQgPT09IDEgPyA1LjAgOiAwO1xuICAgICAgei5sYXN0U29sdXRlSWQgPSBudWxsO1xuICAgICAgei5sYXN0SSA9IDA7XG4gICAgICB6Lmxhc3RNb2xhbGl0eSA9IDA7XG4gICAgICB6LmlzQmxhY2tJY2UgPSBmYWxzZTtcbiAgICAgIHouYmxhY2tJY2VUaW1lciA9IDA7XG4gICAgICB6LmNsZWFyZWRGbGFzaFRpbWVyID0gMDtcbiAgICAgIHoudHJ1Y2tFblJvdXRlSWQgPSBudWxsO1xuICAgICAgei5pc0Zyb3plbiA9IHoucm9hZFRlbXAgPD0gLXouZWZmZWN0aXZlRGVsdGFUZjtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaGFuZGxlU3VtbWFyeUFjdGlvbigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdzaGlmdF9zdW1tYXJ5Jykge1xuICAgICAgdGhpcy5zdGFydFNoaWZ0KHRoaXMuc2hpZnRJbmRleCArIDEpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICd2aWN0b3J5Jykge1xuICAgICAgdGhpcy5zdGFydE5ld0dhbWUoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICB0aGlzLnN0YXJ0U2hpZnQodGhpcy5zaGlmdEluZGV4KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0U29sdXRlKGlkOiBTb2x1dGVJZCk6IHZvaWQge1xuICAgIHRoaXMuc2VsZWN0ZWRTb2x1dGUgPSBpZDtcbiAgICB0aGlzLnN5bmNVSSgpO1xuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZChwOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBwO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAvLyBEaXNwYXRjaGluZyAmIENoZW1pc3RyeSBNZWNoYW5pY3NcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuXG4gIHB1YmxpYyBkaXNwYXRjaFRvWm9uZSh6b25lSWQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3Qgem9uZSA9IHRoaXMuem9uZXMuZmluZCgoeikgPT4gei5jb25maWcuaWQgPT09IHpvbmVJZCk7XG4gICAgaWYgKCF6b25lKSByZXR1cm4gZmFsc2U7XG5cbiAgICBjb25zdCBzb2x1dGUgPSBTT0xVVEVTW3RoaXMuc2VsZWN0ZWRTb2x1dGVdO1xuICAgIGlmICh0aGlzLmJ1ZGdldCA8IHNvbHV0ZS5jb3N0KSB7XG4gICAgICBhdWRpby5wbGF5KCdpbnN1ZmZpY2llbnQnLCAwLjY1KTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICAgIHpvbmUuY29uZmlnLmRpc3BhdGNoVGFyZ2V0LngsXG4gICAgICAgIHpvbmUuY29uZmlnLmRpc3BhdGNoVGFyZ2V0LnkgLSAyNCxcbiAgICAgICAgYE5lZWQgJCR7c29sdXRlLmNvc3R9IWAsXG4gICAgICAgICcjZmNhNWE1J1xuICAgICAgKTtcbiAgICAgIHRoaXMudWkuc2hvd1JhZGlvKFxuICAgICAgICB7XG4gICAgICAgICAgdGFnOiAnQlVER0VUJyxcbiAgICAgICAgICB0ZXh0OiBgTm90IGVub3VnaCBtdW5pY2lwYWwgZnVuZHMgZm9yICR7c29sdXRlLm5hbWV9ICgkJHtzb2x1dGUuY29zdH0pISBUcnkgYSBjaGVhcGVyIHNvbHV0ZS5gLFxuICAgICAgICAgIHVyZ2VudDogdHJ1ZSxcbiAgICAgICAgfSxcbiAgICAgICAgMzIwMFxuICAgICAgKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBGaW5kIGNsb3Nlc3QgaWRsZSBvciByZXR1cm5pbmcgdHJ1Y2tcbiAgICBsZXQgY2hvc2VuOiBTYWx0VHJ1Y2sgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSBJbmZpbml0eTtcbiAgICBmb3IgKGNvbnN0IHQgb2YgdGhpcy50cnVja3MpIHtcbiAgICAgIGlmICh0LnN0YXRlID09PSAnaWRsZScgfHwgdC5zdGF0ZSA9PT0gJ3JldHVybmluZycpIHtcbiAgICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QodC54IC0gem9uZS5jb25maWcuZGlzcGF0Y2hUYXJnZXQueCwgdC55IC0gem9uZS5jb25maWcuZGlzcGF0Y2hUYXJnZXQueSk7XG4gICAgICAgIGlmIChkIDwgYmVzdERpc3QpIHtcbiAgICAgICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICAgICAgY2hvc2VuID0gdDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGlmICghY2hvc2VuKSB7XG4gICAgICBhdWRpby5wbGF5KCdpbnN1ZmZpY2llbnQnLCAwLjUpO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgICAgem9uZS5jb25maWcuZGlzcGF0Y2hUYXJnZXQueCxcbiAgICAgICAgem9uZS5jb25maWcuZGlzcGF0Y2hUYXJnZXQueSAtIDI0LFxuICAgICAgICAnQWxsIFRydWNrcyBCdXN5IScsXG4gICAgICAgICcjZmRlNjhhJ1xuICAgICAgKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBEZWR1Y3QgY29zdCBhbmQgZGlzcGF0Y2ghXG4gICAgdGhpcy5idWRnZXQgLT0gc29sdXRlLmNvc3Q7XG4gICAgdGhpcy5kaXNwYXRjaGVzICs9IDE7XG5cbiAgICAvLyBFdmFsdWF0ZSBjaGVtaXN0cnkgZWZmaWNpZW5jeSBmb3IgZW5kLW9mLXNoaWZ0IGdyYWRlXG4gICAgY29uc3Qgb3B0SWQgPSBnZXRPcHRpbWFsU29sdXRlKHpvbmUucm9hZFRlbXAsIHpvbmUuaXNCbGFja0ljZSk7XG4gICAgY29uc3Qgb3B0U29sdXRlID0gU09MVVRFU1tvcHRJZF07XG4gICAgaWYgKHNvbHV0ZS5pZCA9PT0gb3B0SWQpIHtcbiAgICAgIHRoaXMub3B0aW1hbERpc3BhdGNoZXMgKz0gMTtcbiAgICB9IGVsc2UgaWYgKHNvbHV0ZS5jb3N0ID4gb3B0U29sdXRlLmNvc3QgKyA0NSAmJiAhem9uZS5pc0JsYWNrSWNlKSB7XG4gICAgICB0aGlzLndhc3RlZERpc3BhdGNoZXMgKz0gMTtcbiAgICB9XG5cbiAgICBjaG9zZW4uc3RhdGUgPSAnZW5fcm91dGUnO1xuICAgIGNob3Nlbi50YXJnZXRab25lSWQgPSB6b25lLmNvbmZpZy5pZDtcbiAgICBjaG9zZW4uc29sdXRlSWQgPSBzb2x1dGUuaWQ7XG4gICAgY2hvc2VuLnNwcmVhZFBhdGggPSBbLi4uem9uZS5jb25maWcucG9pbnRzXTtcbiAgICBjaG9zZW4uc3ByZWFkSWR4ID0gMDtcbiAgICB6b25lLnRydWNrRW5Sb3V0ZUlkID0gY2hvc2VuLmlkO1xuXG4gICAgYXVkaW8ucGxheSgnZGlzcGF0Y2gnLCAwLjY1KTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KFxuICAgICAgem9uZS5jb25maWcuZGlzcGF0Y2hUYXJnZXQueCxcbiAgICAgIHpvbmUuY29uZmlnLmRpc3BhdGNoVGFyZ2V0LnkgLSAyMixcbiAgICAgIGBEaXNwYXRjaGluZyAke3NvbHV0ZS5uYW1lfSAoaT0ke3NvbHV0ZS52YW5USG9mZn0pYCxcbiAgICAgIHNvbHV0ZS5jb2xvckhleFxuICAgICk7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlTb2x1dGVTcHJlYWQoem9uZTogUm9hZFpvbmVTdGF0ZSwgc29sdXRlSWQ6IFNvbHV0ZUlkKTogdm9pZCB7XG4gICAgY29uc3Qgc29sdXRlID0gU09MVVRFU1tzb2x1dGVJZF07XG4gICAgY29uc3Qgd2FzRnJvemVuID0gem9uZS5pc0Zyb3plbjtcbiAgICBjb25zdCB3YXNCbGFja0ljZSA9IHpvbmUuaXNCbGFja0ljZTtcblxuICAgIGNvbnN0IGRvc2VEcm9wID0gY2FsY0Rvc2VEZWx0YVRmKHNvbHV0ZSk7XG4gICAgY29uc3QgbmV3VGYgPSBwcmVkaWN0RWZmZWN0aXZlVGZBZnRlckRvc2Uoem9uZSwgc29sdXRlKTtcbiAgICB6b25lLmVmZmVjdGl2ZURlbHRhVGYgPSBNYXRoLmFicyhuZXdUZik7XG4gICAgem9uZS5sYXN0U29sdXRlSWQgPSBzb2x1dGUuaWQ7XG4gICAgem9uZS5sYXN0SSA9IHNvbHV0ZS52YW5USG9mZjtcbiAgICB6b25lLmxhc3RNb2xhbGl0eSA9IHNvbHV0ZS5kb3NlTW9sYWxpdHk7XG5cbiAgICBjb25zdCBjbGVhcmVkQmxhY2tJY2UgPVxuICAgICAgd2FzQmxhY2tJY2UgJiYgKHNvbHV0ZS52YW5USG9mZiA+PSAzIHx8IHpvbmUuZWZmZWN0aXZlRGVsdGFUZiA+PSBNYXRoLmFicyh6b25lLnJvYWRUZW1wKSArIDIuNSk7XG4gICAgaWYgKGNsZWFyZWRCbGFja0ljZSkge1xuICAgICAgem9uZS5pc0JsYWNrSWNlID0gZmFsc2U7XG4gICAgICB6b25lLmJsYWNrSWNlVGltZXIgPSAwO1xuICAgICAgdGhpcy5ibGFja0ljZUNsZWFyZWQgKz0gMTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMjIwO1xuICAgIH1cblxuICAgIHpvbmUuaXNGcm96ZW4gPSB6b25lLnJvYWRUZW1wIDw9IC16b25lLmVmZmVjdGl2ZURlbHRhVGYgfHwgem9uZS5pc0JsYWNrSWNlO1xuXG4gICAgaWYgKCF6b25lLmlzRnJvemVuICYmICh3YXNGcm96ZW4gfHwgd2FzQmxhY2tJY2UpKSB7XG4gICAgICB6b25lLmNsZWFyZWRGbGFzaFRpbWVyID0gMS42O1xuICAgICAgdGhpcy5zY29yZSArPSAxMjA7XG4gICAgICB0aGlzLnBhc3NhYmlsaXR5ID0gTWF0aC5taW4oMTAwLCB0aGlzLnBhc3NhYmlsaXR5ICsgKHdhc0JsYWNrSWNlID8gOCA6IDQpKTtcbiAgICAgIGF1ZGlvLnBsYXkoJ3pvbmVfY2xlYXInLCAwLjcyKTtcblxuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgICAgem9uZS5jb25maWcuZGlzcGF0Y2hUYXJnZXQueCxcbiAgICAgICAgem9uZS5jb25maWcuZGlzcGF0Y2hUYXJnZXQueSAtIDI4LFxuICAgICAgICBgXHUwMzk0VF9mID0gJHtkb3NlRHJvcC50b0ZpeGVkKDEpfVx1MDBCMEMgXHUyMDIyIENMRUFSRUQhYCxcbiAgICAgICAgJyM0YWRlODAnXG4gICAgICApO1xuXG4gICAgICAvLyBHcmF0ZWZ1bCBjaXZpbGlhbiBjYXJzIGhvbmsgJiBmbGFzaCBoZWFkbGlnaHRzIVxuICAgICAgdGhpcy5jZWxlYnJhdGVDYXJzTmVhclpvbmUoem9uZS5jb25maWcuaWQpO1xuXG4gICAgICBpZiAod2FzQmxhY2tJY2UpIHtcbiAgICAgICAgdGhpcy51aS5zaG93UmFkaW8oXG4gICAgICAgICAge1xuICAgICAgICAgICAgdGFnOiAnQ0xFQVInLFxuICAgICAgICAgICAgdGV4dDogYCR7em9uZS5jb25maWcubmFtZX0gQmxhY2sgSWNlIG1lbHRlZCB3aXRoICR7c29sdXRlLm5hbWV9IChpPSR7c29sdXRlLnZhblRIb2ZmfSkhIENvbW11dGVycyBob25raW5nIHRoYW5rcyFgLFxuICAgICAgICAgICAgdXJnZW50OiBmYWxzZSxcbiAgICAgICAgICB9LFxuICAgICAgICAgIDM2MDBcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHpvbmUuaXNGcm96ZW4pIHtcbiAgICAgIHRoaXMud2FzdGVkRGlzcGF0Y2hlcyArPSAxO1xuICAgICAgYXVkaW8ucGxheSgnaW5zdWZmaWNpZW50JywgMC43Mik7XG4gICAgICBjb25zdCBoaW50ID0gem9uZS5pc0JsYWNrSWNlXG4gICAgICAgID8gJ0JsYWNrIEljZSBuZWVkcyBpPTMgKENhQ2xcdTIwODIvTWdDbFx1MjA4MikhJ1xuICAgICAgICA6IGBTdGlsbCBGcm96ZW4hIFRfZiBcdTIyMTIke3pvbmUuZWZmZWN0aXZlRGVsdGFUZi50b0ZpeGVkKDEpfVx1MDBCMEMgPiAke3pvbmUucm9hZFRlbXAudG9GaXhlZCgxKX1cdTAwQjBDYDtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICAgIHpvbmUuY29uZmlnLmRpc3BhdGNoVGFyZ2V0LngsXG4gICAgICAgIHpvbmUuY29uZmlnLmRpc3BhdGNoVGFyZ2V0LnkgLSAyOCxcbiAgICAgICAgaGludCxcbiAgICAgICAgJyNmODcxNzEnXG4gICAgICApO1xuICAgICAgdGhpcy51aS5zaG93UmFkaW8oXG4gICAgICAgIHtcbiAgICAgICAgICB0YWc6ICdDSEVNIFRJUCcsXG4gICAgICAgICAgdGV4dDogYCR7c29sdXRlLm5hbWV9IChpPSR7c29sdXRlLnZhblRIb2ZmfSkgb25seSBkcm9wcyBUX2YgdG8gXHUyMjEyJHt6b25lLmVmZmVjdGl2ZURlbHRhVGYudG9GaXhlZCgxKX1cdTAwQjBDLCBidXQgJHt6b25lLmNvbmZpZy5zaG9ydE5hbWV9IGlzICR7em9uZS5yb2FkVGVtcC50b0ZpeGVkKDEpfVx1MDBCMEMhIFVzZSBoaWdoZXIgaSFgLFxuICAgICAgICAgIHVyZ2VudDogdHJ1ZSxcbiAgICAgICAgfSxcbiAgICAgICAgNDgwMFxuICAgICAgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gUHJldmVudGl2ZSBtYWludGVuYW5jZSB0b3AtdXAgb24gYWxyZWFkeSBjbGVhciByb2FkXG4gICAgICB0aGlzLnNjb3JlICs9IDM1O1xuICAgICAgYXVkaW8ucGxheSgnc2FsdF9zcHJlYWQnLCAwLjU1KTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICAgIHpvbmUuY29uZmlnLmRpc3BhdGNoVGFyZ2V0LngsXG4gICAgICAgIHpvbmUuY29uZmlnLmRpc3BhdGNoVGFyZ2V0LnkgLSAyNCxcbiAgICAgICAgYEJyaW5lIHRvcHBlZCB1cCAoVF9mIFx1MjIxMiR7em9uZS5lZmZlY3RpdmVEZWx0YVRmLnRvRml4ZWQoMSl9XHUwMEIwQylgLFxuICAgICAgICAnI2JhZTZmZCdcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjZWxlYnJhdGVDYXJzTmVhclpvbmUoem9uZUlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBsZXQgaG9ua2VkID0gMDtcbiAgICBmb3IgKGNvbnN0IGNhciBvZiB0aGlzLmNhcnMpIHtcbiAgICAgIGNvbnN0IHNhbXBsZSA9IHRoaXMuc2FtcGxlVHJhZmZpY0xvb3AoY2FyLmxvb3BQb3MpO1xuICAgICAgaWYgKHNhbXBsZS56b25lSWQgPT09IHpvbmVJZCB8fCBob25rZWQgPCAyKSB7XG4gICAgICAgIGNhci5oaWdoQmVhbVRpbWVyID0gMS44O1xuICAgICAgICBpZiAoY2FyLmhvbmtDb29sZG93biA8PSAwICYmIGhvbmtlZCA8IDIpIHtcbiAgICAgICAgICBjYXIuaG9ua0Nvb2xkb3duID0gMy4wO1xuICAgICAgICAgIGhvbmtlZCArPSAxO1xuICAgICAgICAgIGNvbnN0IHBocmFzZSA9IGhvbmtlZCA9PT0gMSA/ICdIT05LISBcdTI2NkInIDogJ1RZIENSRVchJztcbiAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KGNhci5zcHJpdGUueCwgY2FyLnNwcml0ZS55IC0gMjAsIHBocmFzZSwgJyNmZWYwOGEnKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gTWFpbiBMb29wICYgRGV0ZXJtaW5pc3RpYyBTaW11bGF0aW9uIFN0ZXBcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5jbG9ja1RpbWUgKz0gZHQ7XG5cbiAgICAvLyBBbHdheXMgYW5pbWF0ZSBzbm93IGFuZCBhbWJpZW50IHRyYWZmaWMgZXZlbiBvbiB0aXRsZSBzY3JlZW4gZm9yIGEgbGl2aW5nIGRpb3JhbWFcbiAgICB0aGlzLnVwZGF0ZVNub3coZHQpO1xuICAgIHRoaXMudXBkYXRlU2FsdFBhcnRpY2xlcyhkdCk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5wYXVzZWQpIHtcbiAgICAgIHRoaXMuc2hpZnRFbGFwc2VkICs9IGR0O1xuICAgICAgdGhpcy50aW1lUmVtYWluaW5nID0gTWF0aC5tYXgoMCwgdGhpcy50aW1lUmVtYWluaW5nIC0gZHQpO1xuXG4gICAgICB0aGlzLnByb2Nlc3NTaGlmdEV2ZW50cygpO1xuICAgICAgdGhpcy51cGRhdGVab25lcyhkdCk7XG4gICAgICB0aGlzLnVwZGF0ZVRydWNrcyhkdCk7XG4gICAgICB0aGlzLnVwZGF0ZVRyYWZmaWMoZHQpO1xuXG4gICAgICAvLyBDaGVjayB3aW4gLyBsb3NzIGNvbmRpdGlvbnNcbiAgICAgIGlmICh0aGlzLnBhc3NhYmlsaXR5IDw9IDApIHtcbiAgICAgICAgdGhpcy5wYXNzYWJpbGl0eSA9IDA7XG4gICAgICAgIHRoaXMuZmluaXNoU2hpZnQoZmFsc2UpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnRpbWVSZW1haW5pbmcgPD0gMCkge1xuICAgICAgICB0aGlzLmZpbmlzaFNoaWZ0KHRydWUpO1xuICAgICAgfVxuXG4gICAgICB0aGlzLnVpU3luY0FjY3VtICs9IGR0O1xuICAgICAgaWYgKHRoaXMudWlTeW5jQWNjdW0gPj0gMC4xMikge1xuICAgICAgICB0aGlzLnVpU3luY0FjY3VtID0gMDtcbiAgICAgICAgdGhpcy5zeW5jVUkoKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gR2VudGxlIGxpdmluZyB0cmFmZmljIG9uIHRpdGxlIC8gc3VtbWFyeSBiYWNrZHJvcFxuICAgICAgdGhpcy51cGRhdGVUcmFmZmljKGR0ICogMC43KTtcbiAgICAgIHRoaXMudXBkYXRlVHJ1Y2tWaXN1YWxzT25seSgpO1xuICAgIH1cblxuICAgIHRoaXMucmVuZGVyRHluYW1pY1JvYWRzKCk7XG4gICAgdGhpcy51cGRhdGVab25lQmFkZ2VzKCk7XG4gIH1cblxuICBwcml2YXRlIHByb2Nlc3NTaGlmdEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRTaGlmdC50ZW1wRHJvcEV2ZW50cy5mb3JFYWNoKChldiwgaWR4KSA9PiB7XG4gICAgICBpZiAoIXRoaXMuZmlyZWRUZW1wRXZlbnRzLmhhcyhpZHgpICYmIHRoaXMuc2hpZnRFbGFwc2VkID49IGV2LnRpbWVTZWMpIHtcbiAgICAgICAgdGhpcy5maXJlZFRlbXBFdmVudHMuYWRkKGlkeCk7XG4gICAgICAgIGZvciAoY29uc3QgeiBvZiB0aGlzLnpvbmVzKSB7XG4gICAgICAgICAgY29uc3QgZmFjdG9yID1cbiAgICAgICAgICAgIHouY29uZmlnLmVsZXZhdGlvbiA9PT0gJ2hpZ2gnID8gMS4xNSA6IHouY29uZmlnLmVsZXZhdGlvbiA9PT0gJ21pZCcgPyAwLjkgOiAwLjQ1O1xuICAgICAgICAgIHoudGFyZ2V0VGVtcCA9IE1hdGgubWF4KHouY29uZmlnLm1pblRlbXAsIHoudGFyZ2V0VGVtcCArIGV2LmRlbHRhQyAqIGZhY3Rvcik7XG4gICAgICAgIH1cbiAgICAgICAgYXVkaW8ucGxheSgnYmxhY2tfaWNlJywgMC40NSk7XG4gICAgICAgIHRoaXMudWkuc2hvd1JhZGlvKHsgdGFnOiAnV0VBVEhFUicsIHRleHQ6IGV2Lm1lc3NhZ2UsIHVyZ2VudDogZmFsc2UgfSwgNDYwMCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmN1cnJlbnRTaGlmdC5ibGFja0ljZUV2ZW50cy5mb3JFYWNoKChldiwgaWR4KSA9PiB7XG4gICAgICBpZiAoIXRoaXMuZmlyZWRCbGFja0ljZUV2ZW50cy5oYXMoaWR4KSAmJiB0aGlzLnNoaWZ0RWxhcHNlZCA+PSBldi50aW1lU2VjKSB7XG4gICAgICAgIHRoaXMuZmlyZWRCbGFja0ljZUV2ZW50cy5hZGQoaWR4KTtcbiAgICAgICAgY29uc3Qgem9uZSA9IHRoaXMuem9uZXMuZmluZCgoeikgPT4gei5jb25maWcuaWQgPT09IGV2LnpvbmVJZCk7XG4gICAgICAgIGlmICh6b25lKSB7XG4gICAgICAgICAgem9uZS5pc0JsYWNrSWNlID0gdHJ1ZTtcbiAgICAgICAgICB6b25lLmJsYWNrSWNlVGltZXIgPSAwO1xuICAgICAgICAgIHpvbmUudGFyZ2V0VGVtcCA9IE1hdGgubWluKHpvbmUudGFyZ2V0VGVtcCwgZXYudGVtcEMpO1xuICAgICAgICAgIHpvbmUucm9hZFRlbXAgPSBNYXRoLm1pbih6b25lLnJvYWRUZW1wLCBldi50ZW1wQyArIDAuOCk7XG4gICAgICAgICAgLy8gU3VkZGVuIGJsYWNrIGljZSB3YXNoZXMgdGhpbiBzdXJmYWNlIGZpbG1cbiAgICAgICAgICB6b25lLmVmZmVjdGl2ZURlbHRhVGYgPSBNYXRoLm1heCgwLCB6b25lLmVmZmVjdGl2ZURlbHRhVGYgKiAwLjM1KTtcbiAgICAgICAgICB6b25lLmlzRnJvemVuID0gdHJ1ZTtcbiAgICAgICAgICBhdWRpby5wbGF5KCdibGFja19pY2UnLCAwLjgpO1xuICAgICAgICAgIHRoaXMudWkuc2hvd1JhZGlvKHsgdGFnOiAnQkxBQ0sgSUNFIScsIHRleHQ6IGV2Lm1lc3NhZ2UsIHVyZ2VudDogdHJ1ZSB9LCA1NDAwKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVab25lcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgbGV0IGZyb3plbkNvdW50ID0gMDtcbiAgICBsZXQgYmxhY2tJY2VDb3VudCA9IDA7XG5cbiAgICBmb3IgKGNvbnN0IHogb2YgdGhpcy56b25lcykge1xuICAgICAgLy8gU21vb3RobHkgZHJpZnQgcm9hZCB0ZW1wZXJhdHVyZSB0b3dhcmQgdGFyZ2V0VGVtcFxuICAgICAgY29uc3QgZGlmZiA9IHoudGFyZ2V0VGVtcCAtIHoucm9hZFRlbXA7XG4gICAgICB6LnJvYWRUZW1wICs9IGRpZmYgKiBNYXRoLm1pbigxLCBkdCAqIDAuNDUpO1xuXG4gICAgICAvLyBTbm93ZmFsbCBzbG93bHkgZGlsdXRlcyBicmluZSBtb2xhbGl0eSAoTWdDbDIgZGlsdXRlcyBzbG93ZXIpXG4gICAgICBjb25zdCBkaWx1dGlvbk11bHQgPSB6Lmxhc3RTb2x1dGVJZCA9PT0gJ21nY2wyJyA/IDAuNjUgOiAxLjA7XG4gICAgICBpZiAoei5lZmZlY3RpdmVEZWx0YVRmID4gMCkge1xuICAgICAgICB6LmVmZmVjdGl2ZURlbHRhVGYgPSBNYXRoLm1heChcbiAgICAgICAgICAwLFxuICAgICAgICAgIHouZWZmZWN0aXZlRGVsdGFUZiAtIHRoaXMuY3VycmVudFNoaWZ0LmRpbHV0aW9uUmF0ZSAqIGRpbHV0aW9uTXVsdCAqIGR0XG4gICAgICAgICk7XG4gICAgICB9XG5cbiAgICAgIGlmICh6LmNsZWFyZWRGbGFzaFRpbWVyID4gMCkge1xuICAgICAgICB6LmNsZWFyZWRGbGFzaFRpbWVyID0gTWF0aC5tYXgoMCwgei5jbGVhcmVkRmxhc2hUaW1lciAtIGR0KTtcbiAgICAgIH1cblxuICAgICAgei5pc0Zyb3plbiA9IHoucm9hZFRlbXAgPD0gLXouZWZmZWN0aXZlRGVsdGFUZiB8fCB6LmlzQmxhY2tJY2U7XG5cbiAgICAgIGlmICh6LmlzQmxhY2tJY2UpIHtcbiAgICAgICAgei5ibGFja0ljZVRpbWVyICs9IGR0O1xuICAgICAgICBibGFja0ljZUNvdW50ICs9IDE7XG4gICAgICB9XG4gICAgICBpZiAoei5pc0Zyb3plbikge1xuICAgICAgICBmcm96ZW5Db3VudCArPSAxO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFBhc3NhYmlsaXR5IGRyYWlucyBpZiBwYXNzZXMgcmVtYWluIGZyb3plbiwgZXNwZWNpYWxseSBkdXJpbmcgQmxhY2sgSWNlIGVtZXJnZW5jaWVzXG4gICAgaWYgKGZyb3plbkNvdW50ID09PSAwKSB7XG4gICAgICB0aGlzLnBhc3NhYmlsaXR5ID0gTWF0aC5taW4oMTAwLCB0aGlzLnBhc3NhYmlsaXR5ICsgZHQgKiAyLjQpO1xuICAgICAgdGhpcy5zY29yZSArPSBkdCAqIDEyO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBkcmFpbiA9IGZyb3plbkNvdW50ICogMC42MiArIGJsYWNrSWNlQ291bnQgKiAxLjk1O1xuICAgICAgdGhpcy5wYXNzYWJpbGl0eSA9IE1hdGgubWF4KDAsIHRoaXMucGFzc2FiaWxpdHkgLSBkcmFpbiAqIGR0KTtcbiAgICB9XG5cbiAgICAvLyBHZW50bGUgbXVuaWNpcGFsIHRvbGwvbWFpbnRlbmFuY2UgaW5jb21lIHRyaWNrbGUgc28gcGxheWVycyBhcmVuJ3QgcGVybWFuZW50bHkgc29mdC1sb2NrZWQgYXQgJDBcbiAgICBpZiAoZnJvemVuQ291bnQgPD0gMikge1xuICAgICAgdGhpcy5idWRnZXQgKz0gZHQgKiAyLjI7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVUcnVja3MoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGRyaXZlU3BlZWQgPSAyNDA7XG4gICAgY29uc3Qgc3ByZWFkU3BlZWQgPSAyMTA7XG5cbiAgICBmb3IgKGNvbnN0IHQgb2YgdGhpcy50cnVja3MpIHtcbiAgICAgIGlmICh0LnN0YXRlID09PSAnZW5fcm91dGUnICYmIHQudGFyZ2V0Wm9uZUlkKSB7XG4gICAgICAgIGNvbnN0IHN0YXJ0UHQgPSB0LnNwcmVhZFBhdGhbMF07XG4gICAgICAgIGlmICghc3RhcnRQdCkge1xuICAgICAgICAgIHQuc3RhdGUgPSAnaWRsZSc7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXJyaXZlZCA9IHRoaXMubW92ZVRydWNrVG93YXJkKHQsIHN0YXJ0UHQueCwgc3RhcnRQdC55LCBkcml2ZVNwZWVkICogZHQpO1xuICAgICAgICBpZiAoYXJyaXZlZCkge1xuICAgICAgICAgIHQuc3RhdGUgPSAnc3ByZWFkaW5nJztcbiAgICAgICAgICB0LnNwcmVhZElkeCA9IDE7XG4gICAgICAgICAgYXVkaW8ucGxheSgnc2FsdF9zcHJlYWQnLCAwLjcyKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICh0LnN0YXRlID09PSAnc3ByZWFkaW5nJyAmJiB0LnRhcmdldFpvbmVJZCkge1xuICAgICAgICBjb25zdCBwdCA9IHQuc3ByZWFkUGF0aFt0LnNwcmVhZElkeF07XG4gICAgICAgIGlmICghcHQpIHtcbiAgICAgICAgICBjb25zdCB6b25lID0gdGhpcy56b25lcy5maW5kKCh6KSA9PiB6LmNvbmZpZy5pZCA9PT0gdC50YXJnZXRab25lSWQpO1xuICAgICAgICAgIGlmICh6b25lKSB7XG4gICAgICAgICAgICBpZiAoem9uZS50cnVja0VuUm91dGVJZCA9PT0gdC5pZCkgem9uZS50cnVja0VuUm91dGVJZCA9IG51bGw7XG4gICAgICAgICAgICB0aGlzLmFwcGx5U29sdXRlU3ByZWFkKHpvbmUsIHQuc29sdXRlSWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgICB0LnRhcmdldFpvbmVJZCA9IG51bGw7XG4gICAgICAgICAgdC5zdGF0ZSA9ICdyZXR1cm5pbmcnO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGNvbnN0IGFycml2ZWQgPSB0aGlzLm1vdmVUcnVja1Rvd2FyZCh0LCBwdC54LCBwdC55LCBzcHJlYWRTcGVlZCAqIGR0KTtcbiAgICAgICAgICB0LnBhcnRpY2xlVGltZXIgLT0gZHQ7XG4gICAgICAgICAgaWYgKHQucGFydGljbGVUaW1lciA8PSAwKSB7XG4gICAgICAgICAgICB0LnBhcnRpY2xlVGltZXIgPSAwLjAzNTtcbiAgICAgICAgICAgIHRoaXMuZW1pdFNhbHRTcHJheSh0LngsIHQueSwgdC5hbmdsZSwgU09MVVRFU1t0LnNvbHV0ZUlkXS5jb2xvckludCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIGlmIChhcnJpdmVkKSB7XG4gICAgICAgICAgICB0LnNwcmVhZElkeCArPSAxO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICh0LnN0YXRlID09PSAncmV0dXJuaW5nJykge1xuICAgICAgICBjb25zdCBhcnJpdmVkID0gdGhpcy5tb3ZlVHJ1Y2tUb3dhcmQodCwgdC5ob21lUG9zLngsIHQuaG9tZVBvcy55LCBkcml2ZVNwZWVkICogMC44NSAqIGR0KTtcbiAgICAgICAgaWYgKGFycml2ZWQpIHtcbiAgICAgICAgICB0LnN0YXRlID0gJ2lkbGUnO1xuICAgICAgICAgIHQuYW5nbGUgPSAwO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVUcnVja1Zpc3VhbHNPbmx5KCk7XG4gIH1cblxuICBwcml2YXRlIG1vdmVUcnVja1Rvd2FyZCh0OiBTYWx0VHJ1Y2ssIHR4OiBudW1iZXIsIHR5OiBudW1iZXIsIHN0ZXA6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGR4ID0gdHggLSB0Lng7XG4gICAgY29uc3QgZHkgPSB0eSAtIHQueTtcbiAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgIGlmIChkaXN0IDw9IHN0ZXAgfHwgZGlzdCA8IDIpIHtcbiAgICAgIHQueCA9IHR4O1xuICAgICAgdC55ID0gdHk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG4gICAgdC5hbmdsZSA9IE1hdGguYXRhbjIoZHksIGR4KTtcbiAgICB0LnggKz0gKGR4IC8gZGlzdCkgKiBzdGVwO1xuICAgIHQueSArPSAoZHkgLyBkaXN0KSAqIHN0ZXA7XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVUcnVja1Zpc3VhbHNPbmx5KCk6IHZvaWQge1xuICAgIGNvbnN0IGJsaW5rID0gTWF0aC5zaW4odGhpcy5jbG9ja1RpbWUgKiAxMikgPiAwO1xuICAgIGZvciAoY29uc3QgdCBvZiB0aGlzLnRydWNrcykge1xuICAgICAgdC5zcHJpdGUuc2V0UG9zaXRpb24odC54LCB0LnkpLnNldFJvdGF0aW9uKHQuYW5nbGUpO1xuICAgICAgdC5zaGFkb3cuc2V0UG9zaXRpb24odC54ICsgMywgdC55ICsgNSkuc2V0Um90YXRpb24odC5hbmdsZSk7XG5cbiAgICAgIC8vIFJvb2YgYmVhY29uIG9mZnNldCBzbGlnaHRseSB0b3dhcmQgY2FiXG4gICAgICBjb25zdCBieCA9IHQueCArIE1hdGguY29zKHQuYW5nbGUpICogNDtcbiAgICAgIGNvbnN0IGJ5ID0gdC55ICsgTWF0aC5zaW4odC5hbmdsZSkgKiA0O1xuICAgICAgdC5iZWFjb24uc2V0UG9zaXRpb24oYngsIGJ5KTtcbiAgICAgIGNvbnN0IGlzQnVzeSA9IHQuc3RhdGUgIT09ICdpZGxlJztcbiAgICAgIHQuYmVhY29uLnNldEZpbGxTdHlsZShpc0J1c3kgPyAweGY1OWUwYiA6IDB4ZmRlNjhhLCBpc0J1c3kgPyAoYmxpbmsgPyAxIDogMC4yNSkgOiAwLjQ1KTtcblxuICAgICAgLy8gR2xvd2luZyBoZWFkbGlnaHQgY29uZVxuICAgICAgdGhpcy5kcmF3SGVhZGxpZ2h0Q29uZSh0LmhlYWRsaWdodCwgdC54LCB0LnksIHQuYW5nbGUsIDI0LCA5MiwgMC4zNiwgMHhmZmYzYjAsIDAuMjgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlVHJhZmZpYyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgaGF6YXJkQmxpbmsgPSBNYXRoLnNpbih0aGlzLmNsb2NrVGltZSAqIDkuNSkgPiAwO1xuXG4gICAgZm9yIChjb25zdCBjYXIgb2YgdGhpcy5jYXJzKSB7XG4gICAgICBjb25zdCBzYW1wbGUgPSB0aGlzLnNhbXBsZVRyYWZmaWNMb29wKGNhci5sb29wUG9zKTtcbiAgICAgIGNvbnN0IHpvbmUgPSB0aGlzLnpvbmVzLmZpbmQoKHopID0+IHouY29uZmlnLmlkID09PSBzYW1wbGUuem9uZUlkKTtcblxuICAgICAgbGV0IHNwZWVkTXVsdCA9IDEuMDtcbiAgICAgIGxldCBoYXphcmRzT24gPSBmYWxzZTtcbiAgICAgIGxldCB3b2JibGUgPSAwO1xuXG4gICAgICBpZiAoem9uZSkge1xuICAgICAgICBpZiAoem9uZS5pc0JsYWNrSWNlKSB7XG4gICAgICAgICAgc3BlZWRNdWx0ID0gMC4xNjtcbiAgICAgICAgICBoYXphcmRzT24gPSB0cnVlO1xuICAgICAgICAgIHdvYmJsZSA9IE1hdGguc2luKHRoaXMuY2xvY2tUaW1lICogMTEgKyBjYXIud29iYmxlUGhhc2UpICogMC4xNDtcbiAgICAgICAgfSBlbHNlIGlmICh6b25lLmlzRnJvemVuKSB7XG4gICAgICAgICAgc3BlZWRNdWx0ID0gMC4zNDtcbiAgICAgICAgICBoYXphcmRzT24gPSB0cnVlO1xuICAgICAgICB9IGVsc2UgaWYgKGNhci5oaWdoQmVhbVRpbWVyID4gMCkge1xuICAgICAgICAgIHNwZWVkTXVsdCA9IDEuMjtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoY2FyLmhpZ2hCZWFtVGltZXIgPiAwKSBjYXIuaGlnaEJlYW1UaW1lciA9IE1hdGgubWF4KDAsIGNhci5oaWdoQmVhbVRpbWVyIC0gZHQpO1xuICAgICAgaWYgKGNhci5ob25rQ29vbGRvd24gPiAwKSBjYXIuaG9ua0Nvb2xkb3duID0gTWF0aC5tYXgoMCwgY2FyLmhvbmtDb29sZG93biAtIGR0KTtcblxuICAgICAgY29uc3QgdGFyZ2V0U3BlZWQgPSBjYXIuYmFzZVNwZWVkICogc3BlZWRNdWx0O1xuICAgICAgY2FyLmN1cnJlbnRTcGVlZCArPSAodGFyZ2V0U3BlZWQgLSBjYXIuY3VycmVudFNwZWVkKSAqIE1hdGgubWluKDEsIGR0ICogNCk7XG4gICAgICBjYXIubG9vcFBvcyA9IChjYXIubG9vcFBvcyArIGNhci5jdXJyZW50U3BlZWQgKiBkdCkgJSB0aGlzLmxvb3BUb3RhbERpc3Q7XG5cbiAgICAgIGNvbnN0IG5leHRTYW1wbGUgPSB0aGlzLnNhbXBsZVRyYWZmaWNMb29wKGNhci5sb29wUG9zKTtcbiAgICAgIGNvbnN0IGxhbmVPZmZzZXQgPSA2O1xuICAgICAgY29uc3QgbnggPSAtTWF0aC5zaW4obmV4dFNhbXBsZS5hbmdsZSkgKiBsYW5lT2Zmc2V0O1xuICAgICAgY29uc3QgbnkgPSBNYXRoLmNvcyhuZXh0U2FtcGxlLmFuZ2xlKSAqIGxhbmVPZmZzZXQ7XG4gICAgICBjb25zdCBjeCA9IG5leHRTYW1wbGUueCArIG54O1xuICAgICAgY29uc3QgY3kgPSBuZXh0U2FtcGxlLnkgKyBueTtcbiAgICAgIGNvbnN0IHJvdCA9IG5leHRTYW1wbGUuYW5nbGUgKyB3b2JibGU7XG5cbiAgICAgIGNhci5zcHJpdGUuc2V0UG9zaXRpb24oY3gsIGN5KS5zZXRSb3RhdGlvbihyb3QpO1xuICAgICAgY2FyLnNoYWRvdy5zZXRQb3NpdGlvbihjeCArIDIsIGN5ICsgNCkuc2V0Um90YXRpb24ocm90KTtcblxuICAgICAgY29uc3QgYmVhbUxlbiA9IGNhci5oaWdoQmVhbVRpbWVyID4gMCA/IDc4IDogNTQ7XG4gICAgICBjb25zdCBiZWFtQWxwaGEgPSBjYXIuaGlnaEJlYW1UaW1lciA+IDAgPyAwLjQ0IDogMC4yMjtcbiAgICAgIGNvbnN0IGJlYW1Db2xvciA9IGNhci5oaWdoQmVhbVRpbWVyID4gMCA/IDB4ZmZmZmZmIDogMHhmZWYzYzc7XG4gICAgICB0aGlzLmRyYXdIZWFkbGlnaHRDb25lKGNhci5oZWFkbGlnaHQsIGN4LCBjeSwgcm90LCAxNiwgYmVhbUxlbiwgMC4zLCBiZWFtQ29sb3IsIGJlYW1BbHBoYSk7XG5cbiAgICAgIC8vIEhhemFyZCBibGlua2VycyB3aGVuIGNyYXdsaW5nIG9uIGljZVxuICAgICAgaWYgKGhhemFyZHNPbiAmJiBoYXphcmRCbGluaykge1xuICAgICAgICBjb25zdCBiYWNrWCA9IGN4IC0gTWF0aC5jb3Mocm90KSAqIDE0O1xuICAgICAgICBjb25zdCBiYWNrWSA9IGN5IC0gTWF0aC5zaW4ocm90KSAqIDE0O1xuICAgICAgICBjb25zdCBzaWRlWCA9IC1NYXRoLnNpbihyb3QpICogNztcbiAgICAgICAgY29uc3Qgc2lkZVkgPSBNYXRoLmNvcyhyb3QpICogNztcbiAgICAgICAgY2FyLmhhemFyZExlZnQuc2V0UG9zaXRpb24oYmFja1ggKyBzaWRlWCwgYmFja1kgKyBzaWRlWSkuc2V0QWxwaGEoMC45NSk7XG4gICAgICAgIGNhci5oYXphcmRSaWdodC5zZXRQb3NpdGlvbihiYWNrWCAtIHNpZGVYLCBiYWNrWSAtIHNpZGVZKS5zZXRBbHBoYSgwLjk1KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNhci5oYXphcmRMZWZ0LnNldEFscGhhKDApO1xuICAgICAgICBjYXIuaGF6YXJkUmlnaHQuc2V0QWxwaGEoMCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzYW1wbGVUcmFmZmljTG9vcChkaXN0UG9zOiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBhbmdsZTogbnVtYmVyOyB6b25lSWQ6IHN0cmluZyB9IHtcbiAgICBjb25zdCBuID0gdGhpcy50cmFmZmljTG9vcC5sZW5ndGg7XG4gICAgaWYgKG4gPT09IDApIHJldHVybiB7IHg6IDAsIHk6IDAsIGFuZ2xlOiAwLCB6b25lSWQ6ICd2YWxsZXknIH07XG4gICAgY29uc3QgZCA9ICgoZGlzdFBvcyAlIHRoaXMubG9vcFRvdGFsRGlzdCkgKyB0aGlzLmxvb3BUb3RhbERpc3QpICUgdGhpcy5sb29wVG90YWxEaXN0O1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBuOyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSB0aGlzLnRyYWZmaWNMb29wW2ldO1xuICAgICAgY29uc3QgYiA9IHRoaXMudHJhZmZpY0xvb3BbKGkgKyAxKSAlIG5dO1xuICAgICAgY29uc3Qgc2VnU3RhcnQgPSBhLmRpc3Q7XG4gICAgICBjb25zdCBzZWdFbmQgPSBpID09PSBuIC0gMSA/IHRoaXMubG9vcFRvdGFsRGlzdCA6IGIuZGlzdDtcbiAgICAgIGlmIChkID49IHNlZ1N0YXJ0ICYmIGQgPD0gc2VnRW5kKSB7XG4gICAgICAgIGNvbnN0IGxlbiA9IE1hdGgubWF4KDAuMDAxLCBzZWdFbmQgLSBzZWdTdGFydCk7XG4gICAgICAgIGNvbnN0IHQgPSAoZCAtIHNlZ1N0YXJ0KSAvIGxlbjtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICB4OiBhLnggKyAoYi54IC0gYS54KSAqIHQsXG4gICAgICAgICAgeTogYS55ICsgKGIueSAtIGEueSkgKiB0LFxuICAgICAgICAgIGFuZ2xlOiBNYXRoLmF0YW4yKGIueSAtIGEueSwgYi54IC0gYS54KSxcbiAgICAgICAgICB6b25lSWQ6IGEuem9uZUlkLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgIH1cbiAgICBjb25zdCBsYXN0ID0gdGhpcy50cmFmZmljTG9vcFswXTtcbiAgICByZXR1cm4geyB4OiBsYXN0LngsIHk6IGxhc3QueSwgYW5nbGU6IDAsIHpvbmVJZDogbGFzdC56b25lSWQgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRHluYW1pY1JvYWRzKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnJvYWREeW5hbWljR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5jbG9ja1RpbWUgKiA3LjUpO1xuXG4gICAgZm9yIChjb25zdCB6IG9mIHRoaXMuem9uZXMpIHtcbiAgICAgIGlmICh6LmlzQmxhY2tJY2UpIHtcbiAgICAgICAgLy8gR2xvc3N5IGJsYWNrIGljZSBzaGVlbiArIHB1bHNpbmcgY3JpbXNvbiBvdXRsaW5lXG4gICAgICAgIHRoaXMuc3Ryb2tlUG9seWxpbmUoZywgei5jb25maWcucG9pbnRzLCAzMCwgMHgwZjE3MmEsIDAuNzIpO1xuICAgICAgICB0aGlzLnN0cm9rZVBvbHlsaW5lKGcsIHouY29uZmlnLnBvaW50cywgMjIsIDB4MzhiZGY4LCAwLjI1ICsgcHVsc2UgKiAwLjI1KTtcbiAgICAgICAgdGhpcy5zdHJva2VQb2x5bGluZShnLCB6LmNvbmZpZy5wb2ludHMsIDM2LCAweGVmNDQ0NCwgMC4zNSArIHB1bHNlICogMC40NSk7XG4gICAgICB9IGVsc2UgaWYgKHouaXNGcm96ZW4pIHtcbiAgICAgICAgLy8gRnJvc3RlZCBjcnlzdGFsbGluZSBpY2UgbGF5ZXJcbiAgICAgICAgdGhpcy5zdHJva2VQb2x5bGluZShnLCB6LmNvbmZpZy5wb2ludHMsIDI3LCAweGJhZTZmZCwgMC42Mik7XG4gICAgICAgIHRoaXMuc3Ryb2tlRGFzaGVkUG9seWxpbmUoZywgei5jb25maWcucG9pbnRzLCAxNCwgMHhlMGYyZmUsIDAuNTUsIDgsIDE2KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIENsZWFyIHdldCByb2FkIHdpdGggc3VidGxlIG1lbHRlZCBzaGVlblxuICAgICAgICBpZiAoei5jbGVhcmVkRmxhc2hUaW1lciA+IDApIHtcbiAgICAgICAgICB0aGlzLnN0cm9rZVBvbHlsaW5lKFxuICAgICAgICAgICAgZyxcbiAgICAgICAgICAgIHouY29uZmlnLnBvaW50cyxcbiAgICAgICAgICAgIDMyLFxuICAgICAgICAgICAgMHg0YWRlODAsXG4gICAgICAgICAgICBNYXRoLm1pbigwLjY1LCB6LmNsZWFyZWRGbGFzaFRpbWVyICogMC41KVxuICAgICAgICAgICk7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU3VidGxlIGJyaW5lIHRpbnQgaW5kaWNhdG9yXG4gICAgICAgIGlmICh6LmVmZmVjdGl2ZURlbHRhVGYgPiAwLjUgJiYgei5sYXN0U29sdXRlSWQpIHtcbiAgICAgICAgICB0aGlzLnN0cm9rZVBvbHlsaW5lKFxuICAgICAgICAgICAgZyxcbiAgICAgICAgICAgIHouY29uZmlnLnBvaW50cyxcbiAgICAgICAgICAgIDI0LFxuICAgICAgICAgICAgU09MVVRFU1t6Lmxhc3RTb2x1dGVJZF0uY29sb3JJbnQsXG4gICAgICAgICAgICAwLjE0XG4gICAgICAgICAgKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlWm9uZUJhZGdlcygpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxlY3RlZCA9IFNPTFVURVNbdGhpcy5zZWxlY3RlZFNvbHV0ZV07XG4gICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLmNsb2NrVGltZSAqIDgpO1xuXG4gICAgZm9yIChjb25zdCB6IG9mIHRoaXMuem9uZXMpIHtcbiAgICAgIGNvbnN0IHZpcyA9IHRoaXMuem9uZVZpc3VhbHMuZ2V0KHouY29uZmlnLmlkKTtcbiAgICAgIGlmICghdmlzKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgZyA9IHZpcy5wbGF0ZUdmeDtcbiAgICAgIGcuY2xlYXIoKTtcblxuICAgICAgbGV0IGJvcmRlckNvbG9yID0gMHgyMmM1NWU7IC8vIENsZWFyIGdyZWVuXG4gICAgICBsZXQgZmlsbENvbG9yID0gMHgxNjI5M2I7XG4gICAgICBpZiAoei5pc0JsYWNrSWNlKSB7XG4gICAgICAgIGJvcmRlckNvbG9yID0gMHhlZjQ0NDQ7XG4gICAgICAgIGZpbGxDb2xvciA9IDB4NDUxMjFjO1xuICAgICAgfSBlbHNlIGlmICh6LmlzRnJvemVuKSB7XG4gICAgICAgIGJvcmRlckNvbG9yID0gMHgzOGJkZjg7XG4gICAgICAgIGZpbGxDb2xvciA9IDB4MTcyZDQ0O1xuICAgICAgfVxuXG4gICAgICAvLyBCYWRnZSBwbGF0ZVxuICAgICAgZy5maWxsU3R5bGUoZmlsbENvbG9yLCAwLjkzKTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KC03NCwgLTM1LCAxNDgsIDY0LCAxMSk7XG4gICAgICBnLmxpbmVTdHlsZSh6LmlzQmxhY2tJY2UgPyAzLjUgOiAyLjUsIGJvcmRlckNvbG9yLCAxKTtcbiAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoLTc0LCAtMzUsIDE0OCwgNjQsIDExKTtcblxuICAgICAgLy8gU3RhdHVzIExFRCBkb3RcbiAgICAgIGcuZmlsbFN0eWxlKGJvcmRlckNvbG9yLCAxKTtcbiAgICAgIGcuZmlsbENpcmNsZSgtNjEsIC0yMiwgNC41KTtcblxuICAgICAgLy8gQmxhY2sgaWNlIHB1bHNpbmcgYWxlcnQgaGFsb1xuICAgICAgdmlzLmFsZXJ0UmluZy5jbGVhcigpO1xuICAgICAgaWYgKHouaXNCbGFja0ljZSkge1xuICAgICAgICBjb25zdCBicCA9IHouY29uZmlnLmJhZGdlUG9zO1xuICAgICAgICB2aXMuYWxlcnRSaW5nLmxpbmVTdHlsZSgzLCAweGVmNDQ0NCwgMC4zNSArIHB1bHNlICogMC41NSk7XG4gICAgICAgIHZpcy5hbGVydFJpbmcuc3Ryb2tlUm91bmRlZFJlY3QoYnAueCAtIDgwIC0gcHVsc2UgKiAzLCBicC55IC0gNDEgLSBwdWxzZSAqIDMsIDE2MCArIHB1bHNlICogNiwgNzYgKyBwdWxzZSAqIDYsIDE0KTtcbiAgICAgIH1cblxuICAgICAgdmlzLnRlbXBUZXh0LnNldFRleHQoYCR7ei5yb2FkVGVtcC50b0ZpeGVkKDEpfVx1MDBCMENgKTtcbiAgICAgIHZpcy50ZW1wVGV4dC5zZXRDb2xvcih6LmlzQmxhY2tJY2UgPyAnI2ZjYTVhNScgOiB6LmlzRnJvemVuID8gJyM3ZGQzZmMnIDogJyM4NmVmYWMnKTtcblxuICAgICAgY29uc3QgdGZWYWwgPSAtei5lZmZlY3RpdmVEZWx0YVRmO1xuICAgICAgdmlzLnRmVGV4dC5zZXRUZXh0KHouZWZmZWN0aXZlRGVsdGFUZiA+IDAuMSA/IGBUZiAke3RmVmFsLnRvRml4ZWQoMSl9XHUwMEIwYCA6ICdUZiAwLjBcdTAwQjAnKTtcblxuICAgICAgaWYgKHoudHJ1Y2tFblJvdXRlSWQgIT09IG51bGwpIHtcbiAgICAgICAgdmlzLmhpbnRUZXh0LnNldFRleHQoJ1RSVUNLIEVOIFJPVVRFLi4uJyk7XG4gICAgICAgIHZpcy5oaW50VGV4dC5zZXRDb2xvcignI2ZiYmYyNCcpO1xuICAgICAgfSBlbHNlIGlmICh6LmlzQmxhY2tJY2UpIHtcbiAgICAgICAgY29uc3Qgd2lsbE1lbHQgPSB3aWxsU29sdXRlTWVsdFpvbmUoeiwgc2VsZWN0ZWQpO1xuICAgICAgICB2aXMuaGludFRleHQuc2V0VGV4dCh3aWxsTWVsdCA/IGBcdTI2QTAgQkxBQ0sgSUNFIFx1MjAyMiBNRUxUU2AgOiBgXHUyNkEwIEJMQUNLIElDRSBcdTIwMjIgTkVFRCBpPTNgKTtcbiAgICAgICAgdmlzLmhpbnRUZXh0LnNldENvbG9yKHdpbGxNZWx0ID8gJyNmZGUwNDcnIDogJyNmY2E1YTUnKTtcbiAgICAgIH0gZWxzZSBpZiAoei5pc0Zyb3plbikge1xuICAgICAgICBjb25zdCB3aWxsTWVsdCA9IHdpbGxTb2x1dGVNZWx0Wm9uZSh6LCBzZWxlY3RlZCk7XG4gICAgICAgIHZpcy5oaW50VGV4dC5zZXRUZXh0KFxuICAgICAgICAgIHdpbGxNZWx0ID8gYFx1MjcxMyAke3NlbGVjdGVkLm5hbWV9IE1FTFRTYCA6IGBcdTI3MTcgTkVFRCBISUdIRVIgaWBcbiAgICAgICAgKTtcbiAgICAgICAgdmlzLmhpbnRUZXh0LnNldENvbG9yKHdpbGxNZWx0ID8gJyM0YWRlODAnIDogJyNmYjkyM2MnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHZpcy5oaW50VGV4dC5zZXRUZXh0KCdDTEVBUiBcdTIwMjIgRkxPV0lORycpO1xuICAgICAgICB2aXMuaGludFRleHQuc2V0Q29sb3IoJyM4NmVmYWMnKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGVtaXRTYWx0U3ByYXkoeDogbnVtYmVyLCB5OiBudW1iZXIsIGFuZ2xlOiBudW1iZXIsIGNvbG9yOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBiYWNrWCA9IHggLSBNYXRoLmNvcyhhbmdsZSkgKiAxODtcbiAgICBjb25zdCBiYWNrWSA9IHkgLSBNYXRoLnNpbihhbmdsZSkgKiAxODtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgY29uc3Qgc3ByZWFkQW5nbGUgPSBhbmdsZSArIE1hdGguUEkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxLjQ7XG4gICAgICBjb25zdCBzcGQgPSAyOCArIE1hdGgucmFuZG9tKCkgKiA0NDtcbiAgICAgIHRoaXMuc2FsdFBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogYmFja1ggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA4LFxuICAgICAgICB5OiBiYWNrWSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDgsXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhzcHJlYWRBbmdsZSkgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihzcHJlYWRBbmdsZSkgKiBzcGQsXG4gICAgICAgIGxpZmU6IDAuNDUgKyBNYXRoLnJhbmRvbSgpICogMC4yNSxcbiAgICAgICAgbWF4TGlmZTogMC43LFxuICAgICAgICBjb2xvcjogTWF0aC5yYW5kb20oKSA+IDAuMzUgPyAweGZmZmZmZiA6IGNvbG9yLFxuICAgICAgICBzaXplOiAyLjIgKyBNYXRoLnJhbmRvbSgpICogMS44LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTYWx0UGFydGljbGVzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5wYXJ0aWNsZUdmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc2FsdFBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMuc2FsdFBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSAtPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLnNhbHRQYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGR0O1xuICAgICAgcC52eCAqPSAwLjk0O1xuICAgICAgcC52eSAqPSAwLjk0O1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCBwLmxpZmUgLyBwLm1heExpZmUpO1xuICAgICAgZy5maWxsU3R5bGUocC5jb2xvciwgYWxwaGEpO1xuICAgICAgZy5maWxsQ2lyY2xlKHAueCwgcC55LCBwLnNpemUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlU25vdyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuc25vd0dmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgY29uc3Qgd2luZE11bHQgPSB0aGlzLnNoaWZ0SW5kZXggPT09IDMgPyAxLjc1IDogdGhpcy5zaGlmdEluZGV4ID09PSAyID8gMS4zIDogMS4wO1xuXG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc25vd0ZsYWtlcykge1xuICAgICAgcy54ICs9IHMudnggKiB3aW5kTXVsdCAqIGR0O1xuICAgICAgcy55ICs9IHMudnkgKiB3aW5kTXVsdCAqIGR0O1xuICAgICAgaWYgKHMueSA+IFdPUkxEX0hFSUdIVCArIDgpIHtcbiAgICAgICAgcy55ID0gLTg7XG4gICAgICAgIHMueCA9IE1hdGgucmFuZG9tKCkgKiBXT1JMRF9XSURUSDtcbiAgICAgIH1cbiAgICAgIGlmIChzLnggPCAtOCkge1xuICAgICAgICBzLnggPSBXT1JMRF9XSURUSCArIDg7XG4gICAgICB9XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgcy5hbHBoYSk7XG4gICAgICBnLmZpbGxDaXJjbGUocy54LCBzLnksIHMucik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hTaGlmdCh3b246IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAoIXdvbikge1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgYXVkaW8ucGxheSgnYmxhY2tfaWNlJywgMC43NSk7XG4gICAgICBjb25zdCBzdGF0cyA9IHRoaXMuYnVpbGRTaGlmdFN0YXRzKCk7XG4gICAgICB0aGlzLnVpLnNob3dTdW1tYXJ5KCdnYW1lb3ZlcicsIHN0YXRzKTtcbiAgICAgIHRoaXMuc3luY1VJKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgYXVkaW8ucGxheSgnc2hpZnRfd2luJywgMC44KTtcbiAgICB0aGlzLnNjb3JlICs9IE1hdGgucm91bmQodGhpcy5idWRnZXQgKyB0aGlzLnBhc3NhYmlsaXR5ICogNCk7XG4gICAgdm9pZCBzYXZlUHJvZ3Jlc3Moe1xuICAgICAgYmVzdFNjb3JlOiBNYXRoLnJvdW5kKHRoaXMuc2NvcmUpLFxuICAgICAgaGlnaGVzdFNoaWZ0Q2xlYXJlZDogdGhpcy5zaGlmdEluZGV4LFxuICAgIH0pO1xuXG4gICAgY29uc3Qgc3RhdHMgPSB0aGlzLmJ1aWxkU2hpZnRTdGF0cygpO1xuICAgIGlmICh0aGlzLnNoaWZ0SW5kZXggPj0gU0hJRlRTLmxlbmd0aCkge1xuICAgICAgdGhpcy5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgICB0aGlzLnVpLnNob3dTdW1tYXJ5KCd2aWN0b3J5Jywgc3RhdHMpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdzaGlmdF9zdW1tYXJ5JztcbiAgICAgIHRoaXMudWkuc2hvd1N1bW1hcnkoJ3NoaWZ0X3N1bW1hcnknLCBzdGF0cyk7XG4gICAgfVxuICAgIHRoaXMuc3luY1VJKCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU2hpZnRTdGF0cygpOiBTaGlmdFN0YXRzIHtcbiAgICBjb25zdCBlZmZSYXRpbyA9XG4gICAgICB0aGlzLmRpc3BhdGNoZXMgPiAwID8gdGhpcy5vcHRpbWFsRGlzcGF0Y2hlcyAvIHRoaXMuZGlzcGF0Y2hlcyA6IDE7XG4gICAgbGV0IGdyYWRlOiAnUycgfCAnQScgfCAnQicgfCAnQycgPSAnQic7XG4gICAgaWYgKHRoaXMucGFzc2FiaWxpdHkgPj0gODAgJiYgdGhpcy5idWRnZXQgPj0gMTgwICYmIHRoaXMud2FzdGVkRGlzcGF0Y2hlcyA8PSAxKSB7XG4gICAgICBncmFkZSA9ICdTJztcbiAgICB9IGVsc2UgaWYgKHRoaXMucGFzc2FiaWxpdHkgPj0gNjUgJiYgZWZmUmF0aW8gPj0gMC40NSkge1xuICAgICAgZ3JhZGUgPSAnQSc7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBhc3NhYmlsaXR5ID49IDM1KSB7XG4gICAgICBncmFkZSA9ICdCJztcbiAgICB9IGVsc2Uge1xuICAgICAgZ3JhZGUgPSAnQyc7XG4gICAgfVxuXG4gICAgY29uc3Qgbm90ZSA9XG4gICAgICB0aGlzLndhc3RlZERpc3BhdGNoZXMgPiAyXG4gICAgICAgID8gYFRpcDogU2F2ZSBDYUNsXHUyMDgyL01nQ2xcdTIwODIgKGk9MykgZm9yIGZyZWV6ZXMgYmVsb3cgXHUyMjEyOVx1MDBCMEMgYW5kIEJsYWNrIEljZTsgdXNlIFN1Z2FyIChpPTEpIG9yIE5hQ2wgKGk9Mikgb24gbWlsZGVyIHZhbGxleSByb2FkcyEgKEtfZiA9ICR7S0ZfV0FURVJ9XHUwMEIwQy9tKWBcbiAgICAgICAgOiBgR3JlYXQgY29sbGlnYXRpdmUgY2hlbWlzdHJ5ISBVc2luZyBpPTMgc2FsdHMgb24gZGVlcCBmcmVlemVzIGFuZCBjaGVhcGVyIGk9MS9pPTIgc29sdXRlcyBvbiBtaWxkIHBhc3NlcyBzYXZlZCBidWRnZXQgJiB0b25zIG9mIHNhbHQuYDtcblxuICAgIHJldHVybiB7XG4gICAgICBzaGlmdEluZGV4OiB0aGlzLnNoaWZ0SW5kZXgsXG4gICAgICBzaGlmdE5hbWU6IHRoaXMuY3VycmVudFNoaWZ0Lm5hbWUsXG4gICAgICBidWRnZXRMZWZ0OiB0aGlzLmJ1ZGdldCxcbiAgICAgIHBhc3NhYmlsaXR5OiB0aGlzLnBhc3NhYmlsaXR5LFxuICAgICAgZ3JhZGUsXG4gICAgICBkaXNwYXRjaGVzOiB0aGlzLmRpc3BhdGNoZXMsXG4gICAgICBvcHRpbWFsRGlzcGF0Y2hlczogdGhpcy5vcHRpbWFsRGlzcGF0Y2hlcyxcbiAgICAgIHdhc3RlZERpc3BhdGNoZXM6IHRoaXMud2FzdGVkRGlzcGF0Y2hlcyxcbiAgICAgIGJsYWNrSWNlQ2xlYXJlZDogdGhpcy5ibGFja0ljZUNsZWFyZWQsXG4gICAgICBub3RlLFxuICAgIH07XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIC8vIEhlbHBlcnMgJiBUZWxlbWV0cnlcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuXG4gIHByaXZhdGUgc3Bhd25GbG9hdGluZ1RleHQoeDogbnVtYmVyLCB5OiBudW1iZXIsIHRleHQ6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSwgdGV4dCwge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHN0cm9rZTogJyMwZDFiMmEnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoNDIpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHQsXG4gICAgICB5OiB5IC0gMzQsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiAxNDUwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gdC5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdIZWFkbGlnaHRDb25lKFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIGFuZ2xlOiBudW1iZXIsXG4gICAgc3RhcnRPZmZzZXQ6IG51bWJlcixcbiAgICBsZW5ndGg6IG51bWJlcixcbiAgICBoYWxmU3ByZWFkUmFkOiBudW1iZXIsXG4gICAgY29sb3I6IG51bWJlcixcbiAgICBhbHBoYTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGcuY2xlYXIoKTtcbiAgICBjb25zdCBveCA9IHggKyBNYXRoLmNvcyhhbmdsZSkgKiBzdGFydE9mZnNldDtcbiAgICBjb25zdCBveSA9IHkgKyBNYXRoLnNpbihhbmdsZSkgKiBzdGFydE9mZnNldDtcbiAgICBjb25zdCBseCA9IG94ICsgTWF0aC5jb3MoYW5nbGUgLSBoYWxmU3ByZWFkUmFkKSAqIGxlbmd0aDtcbiAgICBjb25zdCBseSA9IG95ICsgTWF0aC5zaW4oYW5nbGUgLSBoYWxmU3ByZWFkUmFkKSAqIGxlbmd0aDtcbiAgICBjb25zdCByeCA9IG94ICsgTWF0aC5jb3MoYW5nbGUgKyBoYWxmU3ByZWFkUmFkKSAqIGxlbmd0aDtcbiAgICBjb25zdCByeSA9IG95ICsgTWF0aC5zaW4oYW5nbGUgKyBoYWxmU3ByZWFkUmFkKSAqIGxlbmd0aDtcblxuICAgIGcuZmlsbFN0eWxlKGNvbG9yLCBhbHBoYSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhveCwgb3kpO1xuICAgIGcubGluZVRvKGx4LCBseSk7XG4gICAgZy5saW5lVG8ocngsIHJ5KTtcbiAgICBnLmNsb3NlUGF0aCgpO1xuICAgIGcuZmlsbFBhdGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Ryb2tlUG9seWxpbmUoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIHB0czogUG9pbnQyRFtdLFxuICAgIHdpZHRoOiBudW1iZXIsXG4gICAgY29sb3I6IG51bWJlcixcbiAgICBhbHBoYTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGlmIChwdHMubGVuZ3RoIDwgMikgcmV0dXJuO1xuICAgIGcubGluZVN0eWxlKHdpZHRoLCBjb2xvciwgYWxwaGEpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8ocHRzWzBdLngsIHB0c1swXS55KTtcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8IHB0cy5sZW5ndGg7IGkrKykge1xuICAgICAgZy5saW5lVG8ocHRzW2ldLngsIHB0c1tpXS55KTtcbiAgICB9XG4gICAgZy5zdHJva2VQYXRoKCk7XG4gICAgLy8gUm91bmRlZCBqb2ludCBjYXBzIG9ubHkgb24gb3BhcXVlIHN0cm9rZXMgKGF2b2lkcyBhbHBoYSBkb3VibGUtYmxlbmRpbmcgYXQgYmVuZHMpXG4gICAgaWYgKGFscGhhID49IDAuOTkpIHtcbiAgICAgIGcuZmlsbFN0eWxlKGNvbG9yLCBhbHBoYSk7XG4gICAgICBmb3IgKGNvbnN0IHAgb2YgcHRzKSB7XG4gICAgICAgIGcuZmlsbENpcmNsZShwLngsIHAueSwgd2lkdGggLyAyKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0cm9rZURhc2hlZFBvbHlsaW5lKFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICBwdHM6IFBvaW50MkRbXSxcbiAgICB3aWR0aDogbnVtYmVyLFxuICAgIGNvbG9yOiBudW1iZXIsXG4gICAgYWxwaGE6IG51bWJlcixcbiAgICBkYXNoTGVuOiBudW1iZXIsXG4gICAgZ2FwTGVuOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgZy5saW5lU3R5bGUod2lkdGgsIGNvbG9yLCBhbHBoYSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwdHMubGVuZ3RoIC0gMTsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gcHRzW2ldO1xuICAgICAgY29uc3QgYiA9IHB0c1tpICsgMV07XG4gICAgICBjb25zdCBkeCA9IGIueCAtIGEueDtcbiAgICAgIGNvbnN0IGR5ID0gYi55IC0gYS55O1xuICAgICAgY29uc3Qgc2VnTGVuID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgaWYgKHNlZ0xlbiA8IDEpIGNvbnRpbnVlO1xuICAgICAgbGV0IGQgPSAwO1xuICAgICAgd2hpbGUgKGQgPCBzZWdMZW4pIHtcbiAgICAgICAgY29uc3QgZDIgPSBNYXRoLm1pbihzZWdMZW4sIGQgKyBkYXNoTGVuKTtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8oYS54ICsgKGR4ICogZCkgLyBzZWdMZW4sIGEueSArIChkeSAqIGQpIC8gc2VnTGVuKTtcbiAgICAgICAgZy5saW5lVG8oYS54ICsgKGR4ICogZDIpIC8gc2VnTGVuLCBhLnkgKyAoZHkgKiBkMikgLyBzZWdMZW4pO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgICAgZCArPSBkYXNoTGVuICsgZ2FwTGVuO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmluZE5lYXJlc3Rab25lKHg6IG51bWJlciwgeTogbnVtYmVyLCBtYXhEaXN0OiBudW1iZXIpOiBSb2FkWm9uZVN0YXRlIHwgbnVsbCB7XG4gICAgbGV0IGJlc3Q6IFJvYWRab25lU3RhdGUgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSBtYXhEaXN0O1xuICAgIGZvciAoY29uc3QgeiBvZiB0aGlzLnpvbmVzKSB7XG4gICAgICBjb25zdCBwdHMgPSB6LmNvbmZpZy5wb2ludHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHB0cy5sZW5ndGggLSAxOyBpKyspIHtcbiAgICAgICAgY29uc3QgZCA9IHRoaXMuZGlzdFRvU2VnbWVudCh4LCB5LCBwdHNbaV0ueCwgcHRzW2ldLnksIHB0c1tpICsgMV0ueCwgcHRzW2kgKyAxXS55KTtcbiAgICAgICAgaWYgKGQgPCBiZXN0RGlzdCkge1xuICAgICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgICBiZXN0ID0gejtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gYmVzdDtcbiAgfVxuXG4gIHByaXZhdGUgZGlzdFRvU2VnbWVudChcbiAgICBweDogbnVtYmVyLFxuICAgIHB5OiBudW1iZXIsXG4gICAgeDE6IG51bWJlcixcbiAgICB5MTogbnVtYmVyLFxuICAgIHgyOiBudW1iZXIsXG4gICAgeTI6IG51bWJlclxuICApOiBudW1iZXIge1xuICAgIGNvbnN0IGR4ID0geDIgLSB4MTtcbiAgICBjb25zdCBkeSA9IHkyIC0geTE7XG4gICAgY29uc3QgbGVuU3EgPSBkeCAqIGR4ICsgZHkgKiBkeTtcbiAgICBpZiAobGVuU3EgPT09IDApIHJldHVybiBNYXRoLmh5cG90KHB4IC0geDEsIHB5IC0geTEpO1xuICAgIGNvbnN0IHQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCAoKHB4IC0geDEpICogZHggKyAocHkgLSB5MSkgKiBkeSkgLyBsZW5TcSkpO1xuICAgIHJldHVybiBNYXRoLmh5cG90KHB4IC0gKHgxICsgdCAqIGR4KSwgcHkgLSAoeTEgKyB0ICogZHkpKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1VJKCk6IHZvaWQge1xuICAgIGNvbnN0IGlkbGVUcnVja3MgPSB0aGlzLnRydWNrcy5maWx0ZXIoXG4gICAgICAodCkgPT4gdC5zdGF0ZSA9PT0gJ2lkbGUnIHx8IHQuc3RhdGUgPT09ICdyZXR1cm5pbmcnXG4gICAgKS5sZW5ndGg7XG4gICAgdGhpcy51aS51cGRhdGVIdWQoe1xuICAgICAgc2hpZnRJbmRleDogdGhpcy5zaGlmdEluZGV4LFxuICAgICAgc2hpZnROYW1lOiB0aGlzLmN1cnJlbnRTaGlmdC5uYW1lLFxuICAgICAgYnVkZ2V0OiB0aGlzLmJ1ZGdldCxcbiAgICAgIHBhc3NhYmlsaXR5OiB0aGlzLnBhc3NhYmlsaXR5LFxuICAgICAgdGltZVJlbWFpbmluZzogdGhpcy50aW1lUmVtYWluaW5nLFxuICAgICAgaWRsZVRydWNrcyxcbiAgICAgIHRvdGFsVHJ1Y2tzOiB0aGlzLnRydWNrcy5sZW5ndGgsXG4gICAgICBzZWxlY3RlZFNvbHV0ZTogdGhpcy5zZWxlY3RlZFNvbHV0ZSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTbmFwc2hvdCgpOiBHYW1lU25hcHNob3Qge1xuICAgIGNvbnN0IGZpcnN0VHJ1Y2sgPSB0aGlzLnRydWNrc1swXTtcbiAgICBjb25zdCBmcm96ZW5ab25lcyA9IHRoaXMuem9uZXMuZmlsdGVyKCh6KSA9PiB6LmlzRnJvemVuKS5sZW5ndGg7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4gPT09ICdzaGlmdF9zdW1tYXJ5JyB8fCB0aGlzLnNjcmVlbiA9PT0gJ3ZpY3RvcnknID8gJ2dhbWVvdmVyJyA6IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IE1hdGgucm91bmQodGhpcy5zY29yZSksXG4gICAgICBsaXZlczogTWF0aC5tYXgoMCwgTWF0aC5jZWlsKHRoaXMucGFzc2FiaWxpdHkgLyAyMCkpLFxuICAgICAgc2hpZnQ6IHRoaXMuc2hpZnRJbmRleCxcbiAgICAgIGJ1ZGdldDogTWF0aC5yb3VuZCh0aGlzLmJ1ZGdldCksXG4gICAgICBwYXNzYWJpbGl0eTogTWF0aC5yb3VuZCh0aGlzLnBhc3NhYmlsaXR5KSxcbiAgICAgIHRpbWVSZW1haW5pbmc6IE1hdGgucm91bmQodGhpcy50aW1lUmVtYWluaW5nKSxcbiAgICAgIHNlbGVjdGVkU29sdXRlOiB0aGlzLnNlbGVjdGVkU29sdXRlLFxuICAgICAgZnJvemVuWm9uZXMsXG4gICAgICB0b3RhbFpvbmVzOiB0aGlzLnpvbmVzLmxlbmd0aCxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiBNYXRoLnJvdW5kKGZpcnN0VHJ1Y2s/LnggPz8gREVQT1RfUE9TLngpLFxuICAgICAgICB5OiBNYXRoLnJvdW5kKGZpcnN0VHJ1Y2s/LnkgPz8gREVQT1RfUE9TLnkpLFxuICAgICAgICBhY3RpdmVUcnVja3M6IHRoaXMudHJ1Y2tzLmZpbHRlcigodCkgPT4gdC5zdGF0ZSAhPT0gJ2lkbGUnKS5sZW5ndGgsXG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cbiIsICJleHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdkaXNwYXRjaCdcbiAgfCAnc2FsdF9zcHJlYWQnXG4gIHwgJ3pvbmVfY2xlYXInXG4gIHwgJ2JsYWNrX2ljZSdcbiAgfCAnaW5zdWZmaWNpZW50J1xuICB8ICdjbGljaydcbiAgfCAnc2hpZnRfd2luJztcblxuY29uc3QgU0ZYX1BBVEhTOiBSZWNvcmQ8U2Z4S2V5LCBzdHJpbmc+ID0ge1xuICBkaXNwYXRjaDogJ2Fzc2V0cy9hdWRpby9zZnhfZGlzcGF0Y2gud2F2JyxcbiAgc2FsdF9zcHJlYWQ6ICdhc3NldHMvYXVkaW8vc2Z4X3NhbHRfc3ByZWFkLndhdicsXG4gIHpvbmVfY2xlYXI6ICdhc3NldHMvYXVkaW8vc2Z4X3pvbmVfY2xlYXIud2F2JyxcbiAgYmxhY2tfaWNlOiAnYXNzZXRzL2F1ZGlvL3NmeF9ibGFja19pY2Uud2F2JyxcbiAgaW5zdWZmaWNpZW50OiAnYXNzZXRzL2F1ZGlvL3NmeF9pbnN1ZmZpY2llbnQud2F2JyxcbiAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gIHNoaWZ0X3dpbjogJ2Fzc2V0cy9hdWRpby9zZnhfc2hpZnRfd2luLndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgQXVkaW9NYW5hZ2VyIHtcbiAgcHJpdmF0ZSBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJ1ZmZlcnMgPSBuZXcgTWFwPFNmeEtleSwgQXVkaW9CdWZmZXI+KCk7XG4gIHByaXZhdGUgYmdtRWw6IEhUTUxBdWRpb0VsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbG9hZGluZ1N0YXJ0ZWQgPSBmYWxzZTtcblxuICBwdWJsaWMgdW5sb2NrKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHgpIHtcbiAgICAgIGNvbnN0IEFDID1cbiAgICAgICAgd2luZG93LkF1ZGlvQ29udGV4dCB8fFxuICAgICAgICAod2luZG93IGFzIHVua25vd24gYXMgeyB3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0IH0pLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgIGlmIChBQykge1xuICAgICAgICB0cnkge1xuICAgICAgICAgIHRoaXMuY3R4ID0gbmV3IEFDKCk7XG4gICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgIHRoaXMuY3R4ID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICBpZiAodGhpcy5jdHggJiYgdGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICAgIGlmICghdGhpcy5sb2FkaW5nU3RhcnRlZCkge1xuICAgICAgdGhpcy5sb2FkaW5nU3RhcnRlZCA9IHRydWU7XG4gICAgICB2b2lkIHRoaXMucHJlbG9hZFNmeCgpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYmdtRWwpIHtcbiAgICAgIHRoaXMuYmdtRWwgPSBuZXcgQXVkaW8oJ2Fzc2V0cy9hdWRpby9iZ21fd2ludGVyX2Rpc3BhdGNoLm1wMycpO1xuICAgICAgdGhpcy5iZ21FbC5sb29wID0gdHJ1ZTtcbiAgICAgIHRoaXMuYmdtRWwudm9sdW1lID0gMC4yODtcbiAgICB9XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgaWYgKCF0aGlzLm11dGVkKSB7XG4gICAgICB0aGlzLmJnbUVsLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBwcmVsb2FkU2Z4KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICghdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBlbnRyaWVzID0gT2JqZWN0LmVudHJpZXMoU0ZYX1BBVEhTKSBhcyBbU2Z4S2V5LCBzdHJpbmddW107XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBlbnRyaWVzLm1hcChhc3luYyAoW2tleSwgcGF0aF0pID0+IHtcbiAgICAgICAgdHJ5IHtcbiAgICAgICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChwYXRoKTtcbiAgICAgICAgICBpZiAoIXJlcy5vaykgcmV0dXJuO1xuICAgICAgICAgIGNvbnN0IGFyciA9IGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgICAgICAgIGlmICghdGhpcy5jdHgpIHJldHVybjtcbiAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCB0aGlzLmN0eC5kZWNvZGVBdWRpb0RhdGEoYXJyKTtcbiAgICAgICAgICB0aGlzLmJ1ZmZlcnMuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgLy8gSWdub3JlIG1pc3NpbmcvYmxvY2tlZCBhdWRpbyBkZWNvZGUgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRzXG4gICAgICAgIH1cbiAgICAgIH0pXG4gICAgKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5KGtleTogU2Z4S2V5LCB2b2x1bWUgPSAwLjcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy51bmxvY2tlZCB8fCAhdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBidWYgPSB0aGlzLmJ1ZmZlcnMuZ2V0KGtleSk7XG4gICAgaWYgKCFidWYpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3Qgc3JjID0gdGhpcy5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBzcmMuYnVmZmVyID0gYnVmO1xuICAgICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHZvbHVtZTtcbiAgICAgIHNyYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHNyYy5zdGFydCgpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIHRyYW5zaWVudCBwbGF5YmFjayBlcnJvclxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubXV0ZWQgPSAhdGhpcy5tdXRlZDtcbiAgICBpZiAodGhpcy5iZ21FbCkge1xuICAgICAgaWYgKHRoaXMubXV0ZWQpIHtcbiAgICAgICAgdGhpcy5iZ21FbC5wYXVzZSgpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnVubG9ja2VkKSB7XG4gICAgICAgIHRoaXMuYmdtRWwucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxufVxuXG5leHBvcnQgY29uc3QgYXVkaW8gPSBuZXcgQXVkaW9NYW5hZ2VyKCk7XG4iLCAiaW1wb3J0IHsgUm9hZFpvbmVTdGF0ZSwgU29sdXRlRGVmLCBTb2x1dGVJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG4vKiogV2F0ZXIncyBmcmVlemluZyBwb2ludCBkZXByZXNzaW9uIGNvbnN0YW50IChjcnlvc2NvcGljIGNvbnN0YW50KSwgXHUwMEIwQ1x1MDBCN2tnL21vbCAqL1xuZXhwb3J0IGNvbnN0IEtGX1dBVEVSID0gMS44NjtcblxuZXhwb3J0IGNvbnN0IFNPTFVURVM6IFJlY29yZDxTb2x1dGVJZCwgU29sdXRlRGVmPiA9IHtcbiAgc3VnYXI6IHtcbiAgICBpZDogJ3N1Z2FyJyxcbiAgICBuYW1lOiAnU3VnYXInLFxuICAgIGZvcm11bGE6ICdDXHUyMDgxXHUyMDgySFx1MjA4Mlx1MjA4Mk9cdTIwODFcdTIwODEnLFxuICAgIGxhYmVsOiAnU3VnYXIgKFN1Y3Jvc2UpJyxcbiAgICB2YW5USG9mZjogMSxcbiAgICBkb3NlTW9sYWxpdHk6IDIuNSxcbiAgICBtYXhEZWx0YVRmOiA2LjIsXG4gICAgY29zdDogNDAsXG4gICAgdG9uc1BlckRvc2U6IDEuMCxcbiAgICBjb2xvckhleDogJyNmYWNjMTUnLFxuICAgIGNvbG9ySW50OiAweGZhY2MxNSxcbiAgICBibGFja0ljZUJvbnVzOiBmYWxzZSxcbiAgICBzaG9ydE5vdGU6ICdOb25lbGVjdHJvbHl0ZSAoaT0xKS4gQnVkZ2V0IHBpY2sgZm9yIG1pbGQgZnJvc3RzIGRvd24gdG8gXHUyMjEyNC43XHUwMEIwQy4nLFxuICB9LFxuICBuYWNsOiB7XG4gICAgaWQ6ICduYWNsJyxcbiAgICBuYW1lOiAnTmFDbCcsXG4gICAgZm9ybXVsYTogJ05hXHUyMDdBICsgQ2xcdTIwN0InLFxuICAgIGxhYmVsOiAnTmFDbCAoUm9jayBTYWx0KScsXG4gICAgdmFuVEhvZmY6IDIsXG4gICAgZG9zZU1vbGFsaXR5OiAyLjUsXG4gICAgbWF4RGVsdGFUZjogMTEuNSxcbiAgICBjb3N0OiA3NSxcbiAgICB0b25zUGVyRG9zZTogMS4wLFxuICAgIGNvbG9ySGV4OiAnIzM4YmRmOCcsXG4gICAgY29sb3JJbnQ6IDB4MzhiZGY4LFxuICAgIGJsYWNrSWNlQm9udXM6IGZhbHNlLFxuICAgIHNob3J0Tm90ZTogJ1NwbGl0cyBpbnRvIDIgaW9ucyAoaT0yKS4gUmVsaWFibGUgd29ya2hvcnNlIGRvd24gdG8gXHUyMjEyOS4zXHUwMEIwQy4nLFxuICB9LFxuICBjYWNsMjoge1xuICAgIGlkOiAnY2FjbDInLFxuICAgIG5hbWU6ICdDYUNsXHUyMDgyJyxcbiAgICBmb3JtdWxhOiAnQ2FcdTAwQjJcdTIwN0EgKyAyQ2xcdTIwN0InLFxuICAgIGxhYmVsOiAnQ2FDbFx1MjA4MiAoQ2FsY2l1bSBDaGxvcmlkZSknLFxuICAgIHZhblRIb2ZmOiAzLFxuICAgIGRvc2VNb2xhbGl0eTogMi41LFxuICAgIG1heERlbHRhVGY6IDE4LjAsXG4gICAgY29zdDogMTIwLFxuICAgIHRvbnNQZXJEb3NlOiAxLjAsXG4gICAgY29sb3JIZXg6ICcjZmI5MjNjJyxcbiAgICBjb2xvckludDogMHhmYjkyM2MsXG4gICAgYmxhY2tJY2VCb251czogZmFsc2UsXG4gICAgc2hvcnROb3RlOiAnU3BsaXRzIGludG8gMyBpb25zIChpPTMpISBNZWx0cyBkZWVwIG1vdW50YWluIGZyZWV6ZXMgZG93biB0byBcdTIyMTIxNC4wXHUwMEIwQy4nLFxuICB9LFxuICBtZ2NsMjoge1xuICAgIGlkOiAnbWdjbDInLFxuICAgIG5hbWU6ICdNZ0NsXHUyMDgyJyxcbiAgICBmb3JtdWxhOiAnTWdcdTAwQjJcdTIwN0EgKyAyQ2xcdTIwN0InLFxuICAgIGxhYmVsOiAnTWdDbFx1MjA4MiAoRmFzdCBCcmluZSknLFxuICAgIHZhblRIb2ZmOiAzLFxuICAgIGRvc2VNb2xhbGl0eTogMy4zLFxuICAgIG1heERlbHRhVGY6IDIyLjUsXG4gICAgY29zdDogMTY1LFxuICAgIHRvbnNQZXJEb3NlOiAxLjAsXG4gICAgY29sb3JIZXg6ICcjYzA4NGZjJyxcbiAgICBjb2xvckludDogMHhjMDg0ZmMsXG4gICAgYmxhY2tJY2VCb251czogdHJ1ZSxcbiAgICBzaG9ydE5vdGU6ICdDb25jZW50cmF0ZWQgaT0zIGJyaW5lISBDcnVzaGVzIFx1MjIxMjE4XHUwMEIwQyBCbGFjayBJY2UgZW1lcmdlbmNpZXMgZmFzdC4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFNPTFVURV9MSVNUOiBTb2x1dGVEZWZbXSA9IFtcbiAgU09MVVRFUy5zdWdhcixcbiAgU09MVVRFUy5uYWNsLFxuICBTT0xVVEVTLmNhY2wyLFxuICBTT0xVVEVTLm1nY2wyLFxuXTtcblxuLyoqIFx1MDM5NFRmID0gaSBcdTAwQjcgS2YgXHUwMEI3IG0gKi9cbmV4cG9ydCBmdW5jdGlvbiBjYWxjRG9zZURlbHRhVGYoc29sdXRlOiBTb2x1dGVEZWYpOiBudW1iZXIge1xuICByZXR1cm4gc29sdXRlLnZhblRIb2ZmICogS0ZfV0FURVIgKiBzb2x1dGUuZG9zZU1vbGFsaXR5O1xufVxuXG4vKiogUHJlZGljdCB0aGUgbmV3IGVmZmVjdGl2ZSBmcmVlemluZyBwb2ludCAoXHUwMEIwQykgaWYgb25lIGRvc2Ugb2Ygc29sdXRlIGlzIHNwcmVhZCBvbiB6b25lICovXG5leHBvcnQgZnVuY3Rpb24gcHJlZGljdEVmZmVjdGl2ZVRmQWZ0ZXJEb3NlKHpvbmU6IFJvYWRab25lU3RhdGUsIHNvbHV0ZTogU29sdXRlRGVmKTogbnVtYmVyIHtcbiAgY29uc3QgZG9zZURyb3AgPSBjYWxjRG9zZURlbHRhVGYoc29sdXRlKTtcbiAgLy8gRXhpc3RpbmcgYnJpbmUgY29udHJpYnV0ZXMgcGFydGlhbCByZXNpZHVhbCBwbHVzIG5ldyBkb3NlLCBjYXBwZWQgYXQgc29sdXRlJ3MgZXV0ZWN0aWMgbGltaXRcbiAgY29uc3QgY29tYmluZWQgPSBNYXRoLm1pbihcbiAgICBNYXRoLm1heCh6b25lLmVmZmVjdGl2ZURlbHRhVGYgKyBkb3NlRHJvcCAqIDAuNywgZG9zZURyb3ApLFxuICAgIE1hdGgubWF4KHpvbmUuZWZmZWN0aXZlRGVsdGFUZiwgc29sdXRlLm1heERlbHRhVGYpXG4gICk7XG4gIHJldHVybiAtY29tYmluZWQ7XG59XG5cbi8qKiBDaGVjayB3aGV0aGVyIHNwcmVhZGluZyBvbmUgZG9zZSBvZiBzb2x1dGUgd2lsbCBtZWx0IHRoZSB6b25lIGF0IGl0cyBjdXJyZW50IHJvYWRUZW1wICovXG5leHBvcnQgZnVuY3Rpb24gd2lsbFNvbHV0ZU1lbHRab25lKHpvbmU6IFJvYWRab25lU3RhdGUsIHNvbHV0ZTogU29sdXRlRGVmKTogYm9vbGVhbiB7XG4gIGNvbnN0IG5leHRUZiA9IHByZWRpY3RFZmZlY3RpdmVUZkFmdGVyRG9zZSh6b25lLCBzb2x1dGUpO1xuICAvLyBCbGFjayBpY2UgcmVxdWlyZXMgZWl0aGVyIGk9MyBvciBkcm9wcGluZyBlZmZlY3RpdmUgVGYgYXQgbGVhc3QgMS41XHUwMEIwQyBiZWxvdyByb2FkVGVtcFxuICBpZiAoem9uZS5pc0JsYWNrSWNlKSB7XG4gICAgaWYgKHNvbHV0ZS52YW5USG9mZiA8IDMpIHJldHVybiBmYWxzZTtcbiAgICByZXR1cm4gbmV4dFRmIDwgem9uZS5yb2FkVGVtcCAtIDAuNTtcbiAgfVxuICByZXR1cm4gbmV4dFRmIDwgem9uZS5yb2FkVGVtcCAtIDAuMTtcbn1cblxuLyoqIERldGVybWluZSB0aGUgbW9zdCBidWRnZXQtb3B0aW1hbCBzb2x1dGUgdGhhdCBzdGlsbCBtZWx0cyB0aGUgem9uZSAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdldE9wdGltYWxTb2x1dGUodGVtcEM6IG51bWJlciwgaXNCbGFja0ljZTogYm9vbGVhbik6IFNvbHV0ZUlkIHtcbiAgaWYgKGlzQmxhY2tJY2UpIHtcbiAgICByZXR1cm4gdGVtcEMgPD0gLTEzLjUgPyAnbWdjbDInIDogJ2NhY2wyJztcbiAgfVxuICBpZiAodGVtcEMgPiAtNC41KSByZXR1cm4gJ3N1Z2FyJztcbiAgaWYgKHRlbXBDID4gLTkuMSkgcmV0dXJuICduYWNsJztcbiAgaWYgKHRlbXBDID4gLTEzLjgpIHJldHVybiAnY2FjbDInO1xuICByZXR1cm4gJ21nY2wyJztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdEZvcm11bGFCYXIoc29sdXRlOiBTb2x1dGVEZWYpOiBzdHJpbmcge1xuICBjb25zdCBkdCA9IGNhbGNEb3NlRGVsdGFUZihzb2x1dGUpO1xuICByZXR1cm4gYFx1MDM5NFRfZiA9IGlcdTAwQjdLX2ZcdTAwQjdtID0gJHtzb2x1dGUudmFuVEhvZmZ9IFx1MDBENyAke0tGX1dBVEVSLnRvRml4ZWQoMil9IFx1MDBENyAke3NvbHV0ZS5kb3NlTW9sYWxpdHkudG9GaXhlZCgxKX0gPSAke2R0LnRvRml4ZWQoMSl9XHUwMEIwQyAgKFRfZiBcdTIxOTIgXHUyMjEyJHtkdC50b0ZpeGVkKDEpfVx1MDBCMEMpYDtcbn1cbiIsICJpbXBvcnQgeyBQb2ludDJELCBSb2FkWm9uZUNvbmZpZywgU2hpZnRDb25maWcgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFdPUkxEX1dJRFRIID0gMTI4MDtcbmV4cG9ydCBjb25zdCBXT1JMRF9IRUlHSFQgPSA3MjA7XG5cbmV4cG9ydCBjb25zdCBERVBPVF9QT1M6IFBvaW50MkQgPSB7IHg6IDE2MiwgeTogNTM4IH07XG5cbmV4cG9ydCBjb25zdCBST0FEX1pPTkVTOiBSb2FkWm9uZUNvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6ICd2YWxsZXknLFxuICAgIG5hbWU6ICdWYWxsZXkgQ29ubmVjdG9yJyxcbiAgICBzaG9ydE5hbWU6ICdWYWxsZXkgUnQuIDEyJyxcbiAgICBpc0JyaWRnZTogZmFsc2UsXG4gICAgZWxldmF0aW9uOiAndmFsbGV5JyxcbiAgICBwb2ludHM6IFtcbiAgICAgIHsgeDogMjQ1LCB5OiA0OTUgfSxcbiAgICAgIHsgeDogMzc1LCB5OiA0OTIgfSxcbiAgICAgIHsgeDogNTE1LCB5OiA1MDQgfSxcbiAgICAgIHsgeDogNjYwLCB5OiA1MDUgfSxcbiAgICBdLFxuICAgIGJhZGdlUG9zOiB7IHg6IDQ1NSwgeTogNTQwIH0sXG4gICAgZGlzcGF0Y2hUYXJnZXQ6IHsgeDogNDU1LCB5OiA0OTggfSxcbiAgICBpbml0aWFsVGVtcDogLTMuMixcbiAgICBtaW5UZW1wOiAtNy41LFxuICB9LFxuICB7XG4gICAgaWQ6ICdwaW5lX3JpZGdlJyxcbiAgICBuYW1lOiAnUGluZSBSaWRnZSBDdXJ2ZScsXG4gICAgc2hvcnROYW1lOiAnUGluZSBSaWRnZScsXG4gICAgaXNCcmlkZ2U6IGZhbHNlLFxuICAgIGVsZXZhdGlvbjogJ21pZCcsXG4gICAgcG9pbnRzOiBbXG4gICAgICB7IHg6IDI0NSwgeTogNDk1IH0sXG4gICAgICB7IHg6IDE2NSwgeTogNDM1IH0sXG4gICAgICB7IHg6IDE1NSwgeTogMzM1IH0sXG4gICAgICB7IHg6IDIyNSwgeTogMjM1IH0sXG4gICAgXSxcbiAgICBiYWRnZVBvczogeyB4OiAyNDUsIHk6IDM1NSB9LFxuICAgIGRpc3BhdGNoVGFyZ2V0OiB7IHg6IDE2MiwgeTogMzU1IH0sXG4gICAgaW5pdGlhbFRlbXA6IC02LjQsXG4gICAgbWluVGVtcDogLTExLjUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3N3aXRjaGJhY2tzJyxcbiAgICBuYW1lOiAnVGltYmVybGluZSBTd2l0Y2hiYWNrcycsXG4gICAgc2hvcnROYW1lOiAnU3dpdGNoYmFja3MnLFxuICAgIGlzQnJpZGdlOiBmYWxzZSxcbiAgICBlbGV2YXRpb246ICdoaWdoJyxcbiAgICBwb2ludHM6IFtcbiAgICAgIHsgeDogMjI1LCB5OiAyMzUgfSxcbiAgICAgIHsgeDogMzU1LCB5OiAxOTUgfSxcbiAgICAgIHsgeDogNDg1LCB5OiAyNjUgfSxcbiAgICAgIHsgeDogNjA1LCB5OiAyMjUgfSxcbiAgICAgIHsgeDogNzIwLCB5OiAyOTIgfSxcbiAgICBdLFxuICAgIGJhZGdlUG9zOiB7IHg6IDQ3MCwgeTogMTc1IH0sXG4gICAgZGlzcGF0Y2hUYXJnZXQ6IHsgeDogNDg1LCB5OiAyNTggfSxcbiAgICBpbml0aWFsVGVtcDogLTEwLjUsXG4gICAgbWluVGVtcDogLTE1LjAsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2dvcmdlX2JyaWRnZScsXG4gICAgbmFtZTogJ0dvcmdlIEFyY2ggQnJpZGdlJyxcbiAgICBzaG9ydE5hbWU6ICdHb3JnZSBCcmlkZ2UnLFxuICAgIGlzQnJpZGdlOiB0cnVlLFxuICAgIGVsZXZhdGlvbjogJ2hpZ2gnLFxuICAgIHBvaW50czogW1xuICAgICAgeyB4OiA3MjAsIHk6IDI5MiB9LFxuICAgICAgeyB4OiA4MzgsIHk6IDI5MiB9LFxuICAgICAgeyB4OiA5NjAsIHk6IDI5MiB9LFxuICAgIF0sXG4gICAgYmFkZ2VQb3M6IHsgeDogODQwLCB5OiAyMjggfSxcbiAgICBkaXNwYXRjaFRhcmdldDogeyB4OiA4NDAsIHk6IDI5MiB9LFxuICAgIGluaXRpYWxUZW1wOiAtMTEuMixcbiAgICBtaW5UZW1wOiAtMTguMCxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3VtbWl0X3Bhc3MnLFxuICAgIG5hbWU6ICdTdW1taXQgVHVubmVsIFBhc3MnLFxuICAgIHNob3J0TmFtZTogJ1N1bW1pdCBQYXNzJyxcbiAgICBpc0JyaWRnZTogZmFsc2UsXG4gICAgZWxldmF0aW9uOiAnbWlkJyxcbiAgICBwb2ludHM6IFtcbiAgICAgIHsgeDogOTYwLCB5OiAyOTIgfSxcbiAgICAgIHsgeDogMTA5NSwgeTogMzM1IH0sXG4gICAgICB7IHg6IDExMTAsIHk6IDQ1NSB9LFxuICAgICAgeyB4OiA5OTAsIHk6IDUwOCB9LFxuICAgICAgeyB4OiA4MzUsIHk6IDUxMCB9LFxuICAgICAgeyB4OiA2NjAsIHk6IDUwNSB9LFxuICAgIF0sXG4gICAgYmFkZ2VQb3M6IHsgeDogMTA1NSwgeTogNDMwIH0sXG4gICAgZGlzcGF0Y2hUYXJnZXQ6IHsgeDogMTA4NSwgeTogNDI1IH0sXG4gICAgaW5pdGlhbFRlbXA6IC03LjIsXG4gICAgbWluVGVtcDogLTE2LjAsXG4gIH0sXG5dO1xuXG4vKiogT3JkZXJlZCBjbG9zZWQgbG9vcCBvZiB3YXlwb2ludHMgZm9yIGNpdmlsaWFuIGNhcnMgY2lyY3VsYXRpbmcgY2xvY2t3aXNlICovXG5leHBvcnQgZnVuY3Rpb24gYnVpbGRUcmFmZmljTG9vcCgpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyB6b25lSWQ6IHN0cmluZyB9W10ge1xuICBjb25zdCBsb29wOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyB6b25lSWQ6IHN0cmluZyB9W10gPSBbXTtcbiAgY29uc3QgcHVzaFpvbmUgPSAoem9uZUlkOiBzdHJpbmcsIHJldmVyc2UgPSBmYWxzZSkgPT4ge1xuICAgIGNvbnN0IHogPSBST0FEX1pPTkVTLmZpbmQoKHIpID0+IHIuaWQgPT09IHpvbmVJZCk7XG4gICAgaWYgKCF6KSByZXR1cm47XG4gICAgY29uc3QgcHRzID0gcmV2ZXJzZSA/IFsuLi56LnBvaW50c10ucmV2ZXJzZSgpIDogei5wb2ludHM7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwdHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHAgPSBwdHNbaV07XG4gICAgICBpZiAobG9vcC5sZW5ndGggPiAwKSB7XG4gICAgICAgIGNvbnN0IGxhc3QgPSBsb29wW2xvb3AubGVuZ3RoIC0gMV07XG4gICAgICAgIGlmIChNYXRoLmh5cG90KGxhc3QueCAtIHAueCwgbGFzdC55IC0gcC55KSA8IDQpIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgbG9vcC5wdXNoKHsgeDogcC54LCB5OiBwLnksIHpvbmVJZDogei5pZCB9KTtcbiAgICB9XG4gIH07XG4gIC8vIENsb2Nrd2lzZTogUGluZSBSaWRnZSAodXApIC0+IFN3aXRjaGJhY2tzIChlYXN0KSAtPiBHb3JnZSBCcmlkZ2UgKGVhc3QpIC0+IFN1bW1pdCBQYXNzIChzb3V0aC13ZXN0KSAtPiBWYWxsZXkgKHdlc3QpXG4gIHB1c2hab25lKCdwaW5lX3JpZGdlJywgZmFsc2UpO1xuICBwdXNoWm9uZSgnc3dpdGNoYmFja3MnLCBmYWxzZSk7XG4gIHB1c2hab25lKCdnb3JnZV9icmlkZ2UnLCBmYWxzZSk7XG4gIHB1c2hab25lKCdzdW1taXRfcGFzcycsIGZhbHNlKTtcbiAgcHVzaFpvbmUoJ3ZhbGxleScsIHRydWUpO1xuICByZXR1cm4gbG9vcDtcbn1cblxuLyoqIERlY29yYXRpdmUgc25vdy1sYWRlbiBwaW5lIGNsdXN0ZXJzIHBsYWNlZCBvZmYtcm9hZCBhbmQgb2ZmLXJpdmVyICovXG5leHBvcnQgY29uc3QgUElORV9DTFVTVEVSUzogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgc2NhbGU6IG51bWJlcjsgcm90OiBudW1iZXIgfVtdID0gW1xuICB7IHg6IDgyLCB5OiAxOTUsIHNjYWxlOiAwLjQyLCByb3Q6IDAuMiB9LFxuICB7IHg6IDkwLCB5OiA1MjUsIHNjYWxlOiAwLjQ2LCByb3Q6IDEuMSB9LFxuICB7IHg6IDM1NSwgeTogMzY1LCBzY2FsZTogMC40NCwgcm90OiAyLjMgfSxcbiAgeyB4OiA1NjUsIHk6IDM4MCwgc2NhbGU6IDAuNDgsIHJvdDogMC43IH0sXG4gIHsgeDogNjYwLCB5OiAxNTUsIHNjYWxlOiAwLjQsIHJvdDogMS45IH0sXG4gIHsgeDogMTAxNSwgeTogMTc1LCBzY2FsZTogMC40NSwgcm90OiAyLjggfSxcbiAgeyB4OiAxMTg1LCB5OiAyNDUsIHNjYWxlOiAwLjQyLCByb3Q6IDAuNSB9LFxuICB7IHg6IDExODUsIHk6IDUzNSwgc2NhbGU6IDAuNDQsIHJvdDogMS40IH0sXG4gIHsgeDogOTY1LCB5OiA0MDUsIHNjYWxlOiAwLjM2LCByb3Q6IDIuMSB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFNISUZUUzogU2hpZnRDb25maWdbXSA9IFtcbiAge1xuICAgIGluZGV4OiAxLFxuICAgIG5hbWU6ICdFYXJseSBGbHVycmllcycsXG4gICAgZHVyYXRpb25TZWM6IDU1LFxuICAgIHN0YXJ0aW5nQnVkZ2V0OiA2ODAsXG4gICAgdHJ1Y2tDb3VudDogMixcbiAgICBkaWx1dGlvblJhdGU6IDAuMjYsXG4gICAgaW5pdGlhbFRlbXBzOiB7XG4gICAgICB2YWxsZXk6IC0zLjIsXG4gICAgICBwaW5lX3JpZGdlOiAtNi40LFxuICAgICAgc3dpdGNoYmFja3M6IC0xMC41LFxuICAgICAgZ29yZ2VfYnJpZGdlOiAtOC41LFxuICAgICAgc3VtbWl0X3Bhc3M6IC01LjgsXG4gICAgfSxcbiAgICB0ZW1wRHJvcEV2ZW50czogW1xuICAgICAge1xuICAgICAgICB0aW1lU2VjOiAyMCxcbiAgICAgICAgZGVsdGFDOiAtMi4wLFxuICAgICAgICBtZXNzYWdlOiAnQ29sZCBndXN0IHN3ZWVwaW5nIGRvd24gdGhlIHJpZGdlISBSb2FkIHRlbXBzIGRyb3BwaW5nIDJcdTAwQjBDLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgYmxhY2tJY2VFdmVudHM6IFtcbiAgICAgIHtcbiAgICAgICAgdGltZVNlYzogMzIsXG4gICAgICAgIHpvbmVJZDogJ2dvcmdlX2JyaWRnZScsXG4gICAgICAgIHRlbXBDOiAtMTIuOCxcbiAgICAgICAgbWVzc2FnZTogJ0JMQUNLIElDRSBvbiBHb3JnZSBBcmNoIEJyaWRnZSEgRGlzcGF0Y2ggQ2FDbFx1MjA4MiBvciBNZ0NsXHUyMDgyIChpPTMpIScsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMixcbiAgICBuYW1lOiAnTW91bnRhaW4gQ29sZCBGcm9udCcsXG4gICAgZHVyYXRpb25TZWM6IDY1LFxuICAgIHN0YXJ0aW5nQnVkZ2V0OiA4NjAsXG4gICAgdHJ1Y2tDb3VudDogMyxcbiAgICBkaWx1dGlvblJhdGU6IDAuMzQsXG4gICAgaW5pdGlhbFRlbXBzOiB7XG4gICAgICB2YWxsZXk6IC00LjAsXG4gICAgICBwaW5lX3JpZGdlOiAtOC4yLFxuICAgICAgc3dpdGNoYmFja3M6IC0xMi40LFxuICAgICAgZ29yZ2VfYnJpZGdlOiAtMTEuMCxcbiAgICAgIHN1bW1pdF9wYXNzOiAtOC44LFxuICAgIH0sXG4gICAgdGVtcERyb3BFdmVudHM6IFtcbiAgICAgIHtcbiAgICAgICAgdGltZVNlYzogMTgsXG4gICAgICAgIGRlbHRhQzogLTIuNSxcbiAgICAgICAgbWVzc2FnZTogJ0FyY3RpYyBmcm9udCBhcnJpdmluZyEgSGlnaCBwYXNzZXMgcGx1bmdpbmcgdG93YXJkIFx1MjIxMjE0XHUwMEIwQyEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGltZVNlYzogNDQsXG4gICAgICAgIGRlbHRhQzogLTEuOCxcbiAgICAgICAgbWVzc2FnZTogJ1RlbXBlcmF0dXJlcyBkaXBwaW5nIGFnYWluIFx1MjAxNCB3YXRjaCB5b3VyIGJ1ZGdldCBvbiBWYWxsZXkgUnQuIDEyIScsXG4gICAgICB9LFxuICAgIF0sXG4gICAgYmxhY2tJY2VFdmVudHM6IFtcbiAgICAgIHtcbiAgICAgICAgdGltZVNlYzogMjUsXG4gICAgICAgIHpvbmVJZDogJ2dvcmdlX2JyaWRnZScsXG4gICAgICAgIHRlbXBDOiAtMTQuMixcbiAgICAgICAgbWVzc2FnZTogJ0JMQUNLIElDRSBvbiBHb3JnZSBBcmNoIEJyaWRnZSAoXHUyMjEyMTRcdTAwQjBDKSEgTmVlZCBpPTMgYnJpbmUgaW1tZWRpYXRlbHkhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRpbWVTZWM6IDQ4LFxuICAgICAgICB6b25lSWQ6ICdzd2l0Y2hiYWNrcycsXG4gICAgICAgIHRlbXBDOiAtMTMuNixcbiAgICAgICAgbWVzc2FnZTogJ0ZsYXNoIGZyZWV6ZSBvbiBUaW1iZXJsaW5lIFN3aXRjaGJhY2tzISBTZW5kIENhQ2xcdTIwODIgb3IgTWdDbFx1MjA4MiEnLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaW5kZXg6IDMsXG4gICAgbmFtZTogJ01pZG5pZ2h0IEJsaXp6YXJkJyxcbiAgICBkdXJhdGlvblNlYzogNzUsXG4gICAgc3RhcnRpbmdCdWRnZXQ6IDEwODAsXG4gICAgdHJ1Y2tDb3VudDogMyxcbiAgICBkaWx1dGlvblJhdGU6IDAuNDIsXG4gICAgaW5pdGlhbFRlbXBzOiB7XG4gICAgICB2YWxsZXk6IC00LjIsXG4gICAgICBwaW5lX3JpZGdlOiAtOS4wLFxuICAgICAgc3dpdGNoYmFja3M6IC0xMy40LFxuICAgICAgZ29yZ2VfYnJpZGdlOiAtMTQuNSxcbiAgICAgIHN1bW1pdF9wYXNzOiAtMTEuNSxcbiAgICB9LFxuICAgIHRlbXBEcm9wRXZlbnRzOiBbXG4gICAgICB7XG4gICAgICAgIHRpbWVTZWM6IDE2LFxuICAgICAgICBkZWx0YUM6IC0yLjUsXG4gICAgICAgIG1lc3NhZ2U6ICdCbGl6emFyZCBwZWFrISBEZWVwIGZyZWV6ZSBoaXR0aW5nIGFsbCBtb3VudGFpbiBwYXNzZXMhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRpbWVTZWM6IDQyLFxuICAgICAgICBkZWx0YUM6IC0yLjAsXG4gICAgICAgIG1lc3NhZ2U6ICdXaGl0ZW91dCB3aW5kY2hpbGwhIEJyaWRnZSBhbmQgU3VtbWl0IGRyb3BwaW5nIGJlbG93IFx1MjIxMjE2XHUwMEIwQyEnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGJsYWNrSWNlRXZlbnRzOiBbXG4gICAgICB7XG4gICAgICAgIHRpbWVTZWM6IDIyLFxuICAgICAgICB6b25lSWQ6ICdnb3JnZV9icmlkZ2UnLFxuICAgICAgICB0ZW1wQzogLTE2LjgsXG4gICAgICAgIG1lc3NhZ2U6ICdTRVZFUkUgQkxBQ0sgSUNFIG9uIEdvcmdlIEJyaWRnZSAoXHUyMjEyMTYuOFx1MDBCMEMpISBVc2UgTWdDbFx1MjA4MiBmYXN0IGJyaW5lIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0aW1lU2VjOiA0NixcbiAgICAgICAgem9uZUlkOiAnc3VtbWl0X3Bhc3MnLFxuICAgICAgICB0ZW1wQzogLTE1LjYsXG4gICAgICAgIG1lc3NhZ2U6ICdCTEFDSyBJQ0Ugb24gU3VtbWl0IFR1bm5lbCBQYXNzISBDYXJzIHNsaXBwaW5nIFx1MjAxNCBzZW5kIGk9MyBub3chJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRpbWVTZWM6IDYwLFxuICAgICAgICB6b25lSWQ6ICdnb3JnZV9icmlkZ2UnLFxuICAgICAgICB0ZW1wQzogLTE3LjQsXG4gICAgICAgIG1lc3NhZ2U6ICdGaW5hbCBndXN0ISBHb3JnZSBCcmlkZ2UgZ2xhemluZyBvdmVyIGF0IFx1MjIxMjE3LjRcdTAwQjBDIFx1MjAxNCBob2xkIHRoZSBsaW5lIScsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5dO1xuIiwgImNvbnN0IG1lbVN0b3JlID0gbmV3IE1hcDxzdHJpbmcsIHN0cmluZz4oKTtcblxuZXhwb3J0IGludGVyZmFjZSBTYXZlZFByb2dyZXNzIHtcbiAgYmVzdFNjb3JlOiBudW1iZXI7XG4gIGhpZ2hlc3RTaGlmdENsZWFyZWQ6IG51bWJlcjtcbn1cblxuY29uc3QgU1RPUkFHRV9LRVkgPSAnaWN5X3JvYWRfc2FsdF9jcmV3X3YxJztcblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRQcm9ncmVzcygpOiBQcm9taXNlPFNhdmVkUHJvZ3Jlc3M+IHtcbiAgY29uc3QgZmFsbGJhY2s6IFNhdmVkUHJvZ3Jlc3MgPSB7IGJlc3RTY29yZTogMCwgaGlnaGVzdFNoaWZ0Q2xlYXJlZDogMCB9O1xuICB0cnkge1xuICAgIGNvbnN0IHBmU3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICAgIGlmIChwZlN0b3JhZ2U/LmdldCkge1xuICAgICAgY29uc3QgdmFsID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgcGZTdG9yYWdlLmdldChTVE9SQUdFX0tFWSksXG4gICAgICAgIG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDM1MCkpLFxuICAgICAgXSk7XG4gICAgICBpZiAodmFsICYmIHR5cGVvZiB2YWwgPT09ICdvYmplY3QnKSB7XG4gICAgICAgIGNvbnN0IHYgPSB2YWwgYXMgUGFydGlhbDxTYXZlZFByb2dyZXNzPjtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICBiZXN0U2NvcmU6IHR5cGVvZiB2LmJlc3RTY29yZSA9PT0gJ251bWJlcicgPyB2LmJlc3RTY29yZSA6IDAsXG4gICAgICAgICAgaGlnaGVzdFNoaWZ0Q2xlYXJlZDpcbiAgICAgICAgICAgIHR5cGVvZiB2LmhpZ2hlc3RTaGlmdENsZWFyZWQgPT09ICdudW1iZXInID8gdi5oaWdoZXN0U2hpZnRDbGVhcmVkIDogMCxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIEZhbGwgdGhyb3VnaCB0byBzYWZlIGxvY2FsIGZhbGxiYWNrXG4gIH1cblxuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShTVE9SQUdFX0tFWSkgPz8gbWVtU3RvcmUuZ2V0KFNUT1JBR0VfS0VZKTtcbiAgICBpZiAocmF3KSB7XG4gICAgICBjb25zdCBwYXJzZWQgPSBKU09OLnBhcnNlKHJhdykgYXMgUGFydGlhbDxTYXZlZFByb2dyZXNzPjtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIGJlc3RTY29yZTogdHlwZW9mIHBhcnNlZC5iZXN0U2NvcmUgPT09ICdudW1iZXInID8gcGFyc2VkLmJlc3RTY29yZSA6IDAsXG4gICAgICAgIGhpZ2hlc3RTaGlmdENsZWFyZWQ6XG4gICAgICAgICAgdHlwZW9mIHBhcnNlZC5oaWdoZXN0U2hpZnRDbGVhcmVkID09PSAnbnVtYmVyJyA/IHBhcnNlZC5oaWdoZXN0U2hpZnRDbGVhcmVkIDogMCxcbiAgICAgIH07XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICBjb25zdCByYXcgPSBtZW1TdG9yZS5nZXQoU1RPUkFHRV9LRVkpO1xuICAgIGlmIChyYXcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBhcnNlZCA9IEpTT04ucGFyc2UocmF3KSBhcyBQYXJ0aWFsPFNhdmVkUHJvZ3Jlc3M+O1xuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIGJlc3RTY29yZTogdHlwZW9mIHBhcnNlZC5iZXN0U2NvcmUgPT09ICdudW1iZXInID8gcGFyc2VkLmJlc3RTY29yZSA6IDAsXG4gICAgICAgICAgaGlnaGVzdFNoaWZ0Q2xlYXJlZDpcbiAgICAgICAgICAgIHR5cGVvZiBwYXJzZWQuaGlnaGVzdFNoaWZ0Q2xlYXJlZCA9PT0gJ251bWJlcicgPyBwYXJzZWQuaGlnaGVzdFNoaWZ0Q2xlYXJlZCA6IDAsXG4gICAgICAgIH07XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuIGZhbGxiYWNrO1xuICAgICAgfVxuICAgIH1cbiAgfVxuICByZXR1cm4gZmFsbGJhY2s7XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlUHJvZ3Jlc3MocHJvZ3Jlc3M6IFNhdmVkUHJvZ3Jlc3MpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHByb2dyZXNzKTtcbiAgbWVtU3RvcmUuc2V0KFNUT1JBR0VfS0VZLCBzZXJpYWxpemVkKTtcbiAgdHJ5IHtcbiAgICBpZiAod2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U/LnNldCkge1xuICAgICAgYXdhaXQgd2luZG93LnBpbGxvd2ZvcnQuc3RvcmFnZS5zZXQoU1RPUkFHRV9LRVksIHByb2dyZXNzKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIEZhbGxiYWNrIGJlbG93XG4gIH1cbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oU1RPUkFHRV9LRVksIHNlcmlhbGl6ZWQpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBTYW5kYm94ZWQgaWZyYW1lIFx1MjAxNCBpbi1tZW1vcnkgc3RvcmUgYWxyZWFkeSB1cGRhdGVkXG4gIH1cbn1cbiIsICJpbXBvcnQgeyBjYWxjRG9zZURlbHRhVGYsIGZvcm1hdEZvcm11bGFCYXIsIFNPTFVURV9MSVNULCBTT0xVVEVTIH0gZnJvbSAnLi9jaGVtaXN0cnknO1xuaW1wb3J0IHsgYXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IFJhZGlvTWVzc2FnZSwgU2NyZWVuU3RhdGUsIFNoaWZ0U3RhdHMsIFNvbHV0ZUlkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVUlBY3Rpb25zIHtcbiAgb25TdGFydEdhbWU6ICgpID0+IHZvaWQ7XG4gIG9uU2VsZWN0U29sdXRlOiAoaWQ6IFNvbHV0ZUlkKSA9PiB2b2lkO1xuICBvblN1bW1hcnlQcmltYXJ5OiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgRGlzcGF0Y2hVSSB7XG4gIHByaXZhdGUgc29sdXRlQnV0dG9ucyA9IG5ldyBNYXA8U29sdXRlSWQsIEhUTUxCdXR0b25FbGVtZW50PigpO1xuICBwcml2YXRlIHJhZGlvVGltZW91dDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYWN0aW9uczogVUlBY3Rpb25zO1xuXG4gIHByaXZhdGUgZWxTaGlmdE51bSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2hpZnQtbnVtJykhO1xuICBwcml2YXRlIGVsU2hpZnROYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zaGlmdC1uYW1lJykhO1xuICBwcml2YXRlIGVsQnVkZ2V0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1idWRnZXQnKSE7XG4gIHByaXZhdGUgZWxQYXNzRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcGFzcy1maWxsJykhO1xuICBwcml2YXRlIGVsUGFzc1BjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcGFzcy1wY3QnKSE7XG4gIHByaXZhdGUgZWxUaW1lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdGltZXInKSE7XG4gIHByaXZhdGUgZWxUcnVja3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRydWNrcycpITtcbiAgcHJpdmF0ZSBlbEJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGVsUmFkaW9Ub2FzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyYWRpby10b2FzdCcpITtcbiAgcHJpdmF0ZSBlbFJhZGlvVGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JhZGlvLXRhZycpITtcbiAgcHJpdmF0ZSBlbFJhZGlvVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyYWRpby10ZXh0JykhO1xuXG4gIHByaXZhdGUgZWxDaGVtRm9ybXVsYSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaGVtLWZvcm11bGEnKSE7XG4gIHByaXZhdGUgZWxDaGVtVGlwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NoZW0tdGlwJykhO1xuICBwcml2YXRlIGVsU29sdXRlQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NvbHV0ZS1iYXInKSE7XG5cbiAgcHJpdmF0ZSBlbFVpTGF5ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktbGF5ZXInKSE7XG4gIHByaXZhdGUgZWxUaXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBlbEJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsQ29udHJvbHNIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWNvbnRyb2xzLWhpbnQnKSE7XG5cbiAgcHJpdmF0ZSBlbFN1bW1hcnlPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBlbFN1bW1hcnlLaWNrZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1raWNrZXInKSE7XG4gIHByaXZhdGUgZWxTdW1tYXJ5VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS10aXRsZScpITtcbiAgcHJpdmF0ZSBlbFN1bW1hcnlTdWIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1zdWJ0aXRsZScpITtcbiAgcHJpdmF0ZSBlbFN0YXRCdWRnZXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1idWRnZXQnKSE7XG4gIHByaXZhdGUgZWxTdGF0UGFzcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LXBhc3MnKSE7XG4gIHByaXZhdGUgZWxTdGF0R3JhZGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1ncmFkZScpITtcbiAgcHJpdmF0ZSBlbFN1bW1hcnlOb3RlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktbm90ZScpITtcbiAgcHJpdmF0ZSBlbEJ0blN1bW1hcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN1bW1hcnktYWN0aW9uJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgY29uc3RydWN0b3IoYWN0aW9uczogVUlBY3Rpb25zKSB7XG4gICAgdGhpcy5hY3Rpb25zID0gYWN0aW9ucztcbiAgICB0aGlzLmJ1aWxkU29sdXRlQ2FyZHMoKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnVwZGF0ZVBvaW50ZXJIaW50KCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBvaW50ZXJIaW50KCk6IHZvaWQge1xuICAgIGNvbnN0IGlzQ29hcnNlID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKT8ubWF0Y2hlcztcbiAgICBpZiAoaXNDb2Fyc2UpIHtcbiAgICAgIHRoaXMuZWxDb250cm9sc0hpbnQudGV4dENvbnRlbnQgPVxuICAgICAgICAnVGFwIGEgc29sdXRlIGJlbG93LCB0aGVuIHRhcCBhbnkgZnJlZXppbmcgcm9hZCBwYXNzIHRvIGRpc3BhdGNoIGEgc25vdy1zYWx0IHRydWNrLic7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFNvbHV0ZUNhcmRzKCk6IHZvaWQge1xuICAgIHRoaXMuZWxTb2x1dGVCYXIuaW5uZXJIVE1MID0gJyc7XG4gICAgU09MVVRFX0xJU1QuZm9yRWFjaCgoc29sdXRlLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnc29sdXRlLWNhcmQnO1xuICAgICAgYnRuLmRhdGFzZXQuc29sdXRlID0gc29sdXRlLmlkO1xuICAgICAgY29uc3QgZHQgPSBjYWxjRG9zZURlbHRhVGYoc29sdXRlKTtcbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJzb2x1dGUtdG9wXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJzb2x1dGUtbmFtZVwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzb2x1dGUtZG90XCIgc3R5bGU9XCJiYWNrZ3JvdW5kOiR7c29sdXRlLmNvbG9ySGV4fVwiPjwvc3Bhbj5cbiAgICAgICAgICAgICR7c29sdXRlLm5hbWV9XG4gICAgICAgICAgPC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwic29sdXRlLWNvc3RcIj4kJHtzb2x1dGUuY29zdH08L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic29sdXRlLW1ldGFcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInNvbHV0ZS1pXCI+aSA9ICR7c29sdXRlLnZhblRIb2ZmfTwvc3Bhbj5cbiAgICAgICAgICA8c3Bhbj5cdTAzOTRUX2YgXHUyMjEyJHtkdC50b0ZpeGVkKDEpfVx1MDBCMEM8L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICAgIGJ0bi5zZXRBdHRyaWJ1dGUoJ2FyaWEtbGFiZWwnLCBgJHtzb2x1dGUubGFiZWx9LCBpPSR7c29sdXRlLnZhblRIb2ZmfSwgJCR7c29sdXRlLmNvc3R9LCBrZXkgJHtpZHggKyAxfWApO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHtcbiAgICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgICAgYXVkaW8udW5sb2NrKCk7XG4gICAgICAgIGF1ZGlvLnBsYXkoJ2NsaWNrJywgMC40NSk7XG4gICAgICAgIHRoaXMuYWN0aW9ucy5vblNlbGVjdFNvbHV0ZShzb2x1dGUuaWQpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmVsU29sdXRlQmFyLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB0aGlzLnNvbHV0ZUJ1dHRvbnMuc2V0KHNvbHV0ZS5pZCwgYnRuKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmVsQnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2soKTtcbiAgICAgIGF1ZGlvLnBsYXkoJ2Rpc3BhdGNoJywgMC42NSk7XG4gICAgICB0aGlzLmFjdGlvbnMub25TdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxCdG5TdW1tYXJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrKCk7XG4gICAgICBhdWRpby5wbGF5KCdjbGljaycsIDAuNTUpO1xuICAgICAgdGhpcy5hY3Rpb25zLm9uU3VtbWFyeVByaW1hcnkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxCdG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICBhdWRpby51bmxvY2soKTtcbiAgICAgIGNvbnN0IG11dGVkID0gYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5lbEJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdTRlggT0ZGJyA6ICdTRlggT04nO1xuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKGUua2V5ID09PSAnMScpIHRoaXMuYWN0aW9ucy5vblNlbGVjdFNvbHV0ZSgnc3VnYXInKTtcbiAgICAgIGVsc2UgaWYgKGUua2V5ID09PSAnMicpIHRoaXMuYWN0aW9ucy5vblNlbGVjdFNvbHV0ZSgnbmFjbCcpO1xuICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICczJykgdGhpcy5hY3Rpb25zLm9uU2VsZWN0U29sdXRlKCdjYWNsMicpO1xuICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICc0JykgdGhpcy5hY3Rpb25zLm9uU2VsZWN0U29sdXRlKCdtZ2NsMicpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNldFJlYWR5KCk6IHZvaWQge1xuICAgIHRoaXMuZWxCdG5TdGFydC5kaXNhYmxlZCA9IGZhbHNlO1xuICB9XG5cbiAgcHVibGljIHNldFNjcmVlbihzY3JlZW46IFNjcmVlblN0YXRlKTogdm9pZCB7XG4gICAgdGhpcy5lbFVpTGF5ZXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAncGxheWluZycpO1xuICAgIHRoaXMuZWxUaXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAndGl0bGUnKTtcbiAgICB0aGlzLmVsU3VtbWFyeU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZShcbiAgICAgICdoaWRkZW4nLFxuICAgICAgc2NyZWVuICE9PSAnc2hpZnRfc3VtbWFyeScgJiYgc2NyZWVuICE9PSAnZ2FtZW92ZXInICYmIHNjcmVlbiAhPT0gJ3ZpY3RvcnknXG4gICAgKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVIdWQoZGF0YToge1xuICAgIHNoaWZ0SW5kZXg6IG51bWJlcjtcbiAgICBzaGlmdE5hbWU6IHN0cmluZztcbiAgICBidWRnZXQ6IG51bWJlcjtcbiAgICBwYXNzYWJpbGl0eTogbnVtYmVyO1xuICAgIHRpbWVSZW1haW5pbmc6IG51bWJlcjtcbiAgICBpZGxlVHJ1Y2tzOiBudW1iZXI7XG4gICAgdG90YWxUcnVja3M6IG51bWJlcjtcbiAgICBzZWxlY3RlZFNvbHV0ZTogU29sdXRlSWQ7XG4gIH0pOiB2b2lkIHtcbiAgICB0aGlzLmVsU2hpZnROdW0udGV4dENvbnRlbnQgPSBgU0hJRlQgJHtkYXRhLnNoaWZ0SW5kZXh9IC8gM2A7XG4gICAgdGhpcy5lbFNoaWZ0TmFtZS50ZXh0Q29udGVudCA9IGRhdGEuc2hpZnROYW1lO1xuICAgIHRoaXMuZWxCdWRnZXQudGV4dENvbnRlbnQgPSBgJCR7TWF0aC5tYXgoMCwgTWF0aC5yb3VuZChkYXRhLmJ1ZGdldCkpfWA7XG4gICAgdGhpcy5lbEJ1ZGdldC5zdHlsZS5jb2xvciA9IGRhdGEuYnVkZ2V0IDwgODAgPyAnI2ZjYTVhNScgOiAnI2ZlZjdlNic7XG5cbiAgICBjb25zdCBwY3QgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoZGF0YS5wYXNzYWJpbGl0eSkpKTtcbiAgICB0aGlzLmVsUGFzc1BjdC50ZXh0Q29udGVudCA9IGAke3BjdH0lYDtcbiAgICB0aGlzLmVsUGFzc0ZpbGwuc3R5bGUud2lkdGggPSBgJHtwY3R9JWA7XG4gICAgaWYgKHBjdCA+PSA2NSkge1xuICAgICAgdGhpcy5lbFBhc3NGaWxsLnN0eWxlLmJhY2tncm91bmQgPSAnbGluZWFyLWdyYWRpZW50KDkwZGVnLCAjMjJjNTVlLCAjNGFkZTgwKSc7XG4gICAgfSBlbHNlIGlmIChwY3QgPj0gMzUpIHtcbiAgICAgIHRoaXMuZWxQYXNzRmlsbC5zdHlsZS5iYWNrZ3JvdW5kID0gJ2xpbmVhci1ncmFkaWVudCg5MGRlZywgI2Y1OWUwYiwgI2ZiYmYyNCknO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVsUGFzc0ZpbGwuc3R5bGUuYmFja2dyb3VuZCA9ICdsaW5lYXItZ3JhZGllbnQoOTBkZWcsICNkYzI2MjYsICNmODcxNzEpJztcbiAgICB9XG5cbiAgICBjb25zdCBzZWNzID0gTWF0aC5tYXgoMCwgTWF0aC5jZWlsKGRhdGEudGltZVJlbWFpbmluZykpO1xuICAgIGNvbnN0IG1tID0gTWF0aC5mbG9vcihzZWNzIC8gNjApO1xuICAgIGNvbnN0IHNzID0gc2VjcyAlIDYwO1xuICAgIHRoaXMuZWxUaW1lci50ZXh0Q29udGVudCA9IGAke21tfToke3NzLnRvU3RyaW5nKCkucGFkU3RhcnQoMiwgJzAnKX1gO1xuICAgIHRoaXMuZWxUcnVja3MudGV4dENvbnRlbnQgPSBgJHtkYXRhLmlkbGVUcnVja3N9LyR7ZGF0YS50b3RhbFRydWNrc31gO1xuXG4gICAgY29uc3Qgc29sdXRlID0gU09MVVRFU1tkYXRhLnNlbGVjdGVkU29sdXRlXTtcbiAgICB0aGlzLmVsQ2hlbUZvcm11bGEudGV4dENvbnRlbnQgPSBmb3JtYXRGb3JtdWxhQmFyKHNvbHV0ZSk7XG4gICAgdGhpcy5lbENoZW1UaXAudGV4dENvbnRlbnQgPSBzb2x1dGUuc2hvcnROb3RlO1xuXG4gICAgZm9yIChjb25zdCBbaWQsIGJ0bl0gb2YgdGhpcy5zb2x1dGVCdXR0b25zLmVudHJpZXMoKSkge1xuICAgICAgY29uc3QgZGVmID0gU09MVVRFU1tpZF07XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnc2VsZWN0ZWQnLCBpZCA9PT0gZGF0YS5zZWxlY3RlZFNvbHV0ZSk7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgndW5hZmZvcmRhYmxlJywgZGF0YS5idWRnZXQgPCBkZWYuY29zdCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNob3dSYWRpbyhtc2c6IFJhZGlvTWVzc2FnZSwgZHVyYXRpb25NcyA9IDQyMDApOiB2b2lkIHtcbiAgICB0aGlzLmVsUmFkaW9UYWcudGV4dENvbnRlbnQgPSBtc2cudGFnO1xuICAgIHRoaXMuZWxSYWRpb1RleHQudGV4dENvbnRlbnQgPSBtc2cudGV4dDtcbiAgICB0aGlzLmVsUmFkaW9Ub2FzdC5jbGFzc0xpc3QudG9nZ2xlKCd1cmdlbnQnLCBtc2cudXJnZW50KTtcbiAgICB0aGlzLmVsUmFkaW9Ub2FzdC5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgaWYgKHRoaXMucmFkaW9UaW1lb3V0ICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMucmFkaW9UaW1lb3V0KTtcbiAgICB9XG4gICAgdGhpcy5yYWRpb1RpbWVvdXQgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLmVsUmFkaW9Ub2FzdC5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgICB0aGlzLnJhZGlvVGltZW91dCA9IG51bGw7XG4gICAgfSwgZHVyYXRpb25Ncyk7XG4gIH1cblxuICBwdWJsaWMgc2hvd1N1bW1hcnkobW9kZTogJ3NoaWZ0X3N1bW1hcnknIHwgJ3ZpY3RvcnknIHwgJ2dhbWVvdmVyJywgc3RhdHM6IFNoaWZ0U3RhdHMpOiB2b2lkIHtcbiAgICB0aGlzLnNldFNjcmVlbihtb2RlKTtcbiAgICB0aGlzLmVsU3RhdEJ1ZGdldC50ZXh0Q29udGVudCA9IGAkJHtNYXRoLm1heCgwLCBNYXRoLnJvdW5kKHN0YXRzLmJ1ZGdldExlZnQpKX1gO1xuICAgIHRoaXMuZWxTdGF0UGFzcy50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoc3RhdHMucGFzc2FiaWxpdHkpfSVgO1xuICAgIHRoaXMuZWxTdGF0R3JhZGUudGV4dENvbnRlbnQgPSBzdGF0cy5ncmFkZTtcbiAgICB0aGlzLmVsU3VtbWFyeU5vdGUudGV4dENvbnRlbnQgPSBzdGF0cy5ub3RlO1xuXG4gICAgaWYgKG1vZGUgPT09ICdzaGlmdF9zdW1tYXJ5Jykge1xuICAgICAgdGhpcy5lbFN1bW1hcnlLaWNrZXIudGV4dENvbnRlbnQgPSBgU0hJRlQgJHtzdGF0cy5zaGlmdEluZGV4fSBDT01QTEVURWA7XG4gICAgICB0aGlzLmVsU3VtbWFyeVRpdGxlLnRleHRDb250ZW50ID0gYCR7c3RhdHMuc2hpZnROYW1lfSBDbGVhcmVkIWA7XG4gICAgICB0aGlzLmVsU3VtbWFyeVN1Yi50ZXh0Q29udGVudCA9XG4gICAgICAgICdNb3VudGFpbiBwYXNzZXMgc3RheWVkIG9wZW4gYW5kIGNvbW11dGVycyBtYWRlIGl0IGhvbWUgc2FmZWx5Lic7XG4gICAgICB0aGlzLmVsQnRuU3VtbWFyeS50ZXh0Q29udGVudCA9IGBTVEFSVCBTSElGVCAke3N0YXRzLnNoaWZ0SW5kZXggKyAxfWA7XG4gICAgfSBlbHNlIGlmIChtb2RlID09PSAndmljdG9yeScpIHtcbiAgICAgIHRoaXMuZWxTdW1tYXJ5S2lja2VyLnRleHRDb250ZW50ID0gJ0JMSVpaQVJEIFNVUlZJVkVEJztcbiAgICAgIHRoaXMuZWxTdW1tYXJ5VGl0bGUudGV4dENvbnRlbnQgPSAnVmFsbGV5IEhpZ2h3YXlzIFNhdmVkISc7XG4gICAgICB0aGlzLmVsU3VtbWFyeVN1Yi50ZXh0Q29udGVudCA9XG4gICAgICAgICdBbGwgMyBzaGlmdHMgY29tcGxldGUhIFlvdXIgY29sbGlnYXRpdmUgY2hlbWlzdHJ5IHN0cmF0ZWd5IGtlcHQgdGhlIHZhbGxleSBtb3ZpbmcuJztcbiAgICAgIHRoaXMuZWxCdG5TdW1tYXJ5LnRleHRDb250ZW50ID0gJ1BMQVkgQUdBSU4nO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVsU3VtbWFyeUtpY2tlci50ZXh0Q29udGVudCA9ICdISUdIV0FZIEdSSURMT0NLJztcbiAgICAgIHRoaXMuZWxTdW1tYXJ5VGl0bGUudGV4dENvbnRlbnQgPSAnUGFzc2VzIEZyb3plIE92ZXIhJztcbiAgICAgIHRoaXMuZWxTdW1tYXJ5U3ViLnRleHRDb250ZW50ID1cbiAgICAgICAgJ1Bhc3NhYmlsaXR5IGhpdCAwJS4gTWF0Y2ggaGlnaGVyIHZhbiBcdTIwMTl0IEhvZmYgKGk9Mykgc29sdXRlcyB0byBkZWVwIGZyZWV6ZXMgYW5kIHNhdmUgYnVkZ2V0IG9uIG1pbGQgZnJvc3RzISc7XG4gICAgICB0aGlzLmVsQnRuU3VtbWFyeS50ZXh0Q29udGVudCA9ICdSRVRSWSBTSElGVCc7XG4gICAgfVxuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7OztBQ1NuQixNQUFNLFlBQW9DO0FBQUEsSUFDeEMsVUFBVTtBQUFBLElBQ1YsYUFBYTtBQUFBLElBQ2IsWUFBWTtBQUFBLElBQ1osV0FBVztBQUFBLElBQ1gsY0FBYztBQUFBLElBQ2QsT0FBTztBQUFBLElBQ1AsV0FBVztBQUFBLEVBQ2I7QUFFTyxNQUFNLGVBQU4sTUFBbUI7QUFBQSxJQUNoQixNQUEyQjtBQUFBLElBQzNCLFVBQVUsb0JBQUksSUFBeUI7QUFBQSxJQUN2QyxRQUFpQztBQUFBLElBQ2pDLFdBQVc7QUFBQSxJQUNYLFFBQVE7QUFBQSxJQUNSLGlCQUFpQjtBQUFBLElBRWxCLFNBQWU7QUFDcEIsVUFBSSxDQUFDLEtBQUssS0FBSztBQUNiLGNBQU0sS0FDSixPQUFPLGdCQUNOLE9BQW1FO0FBQ3RFLFlBQUksSUFBSTtBQUNOLGNBQUk7QUFDRixpQkFBSyxNQUFNLElBQUksR0FBRztBQUFBLFVBQ3BCLFFBQVE7QUFDTixpQkFBSyxNQUFNO0FBQUEsVUFDYjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQ0EsVUFBSSxLQUFLLE9BQU8sS0FBSyxJQUFJLFVBQVUsYUFBYTtBQUM5QyxhQUFLLElBQUksT0FBTyxFQUFFLE1BQU0sTUFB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QUFLLEdBQUcsSUFBSTtBQUFBLE1BQzNCLGdCQUFnQixFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxNQUNqQyxhQUFhO0FBQUEsTUFDYixTQUFTO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxNQUNWLFdBQVc7QUFBQSxNQUNYLFFBQVE7QUFBQSxRQUNOLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFFBQ2pCLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFFBQ2pCLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFFBQ2pCLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLE1BQ25CO0FBQUEsTUFDQSxVQUFVLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLE1BQzNCLGdCQUFnQixFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxNQUNqQyxhQUFhO0FBQUEsTUFDYixTQUFTO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxNQUNWLFdBQVc7QUFBQSxNQUNYLFFBQVE7QUFBQSxRQUNOLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFFBQ2pCLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFFBQ2pCLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFFBQ2pCLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFFBQ2pCLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLE1BQ25CO0FBQUEsTUFDQSxVQUFVLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLE1BQzNCLGdCQUFnQixFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxNQUNqQyxhQUFhO0FBQUEsTUFDYixTQUFTO0FBQUEsSUFDWDtBQUFBLElBQ0E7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QUFnQixDQUFDLE9BQU87QUFDdEIsa0JBQVUsYUFBYSxFQUFFO0FBQUEsTUFDM0I7QUFBQSxNQUNBLGtCQUFrQixNQUFNO0FBQ3RCLGtCQUFVLG9CQUFvQjtBQUFBLE1BQ2hDO0FBQUEsSUFDRixDQUFDO0FBRUQsVUFBTSxnQkFBZ0IsSUFBSSxjQUFjLEVBQUU7QUFDMUMsZUFBVztBQUVYLFVBQU0sT0FBTyxJQUFJLGVBQUFDLFFBQU8sS0FBSztBQUFBLE1BQzNCLE1BQU0sZUFBQUEsUUFBTztBQUFBLE1BQ2IsUUFBUTtBQUFBLE1BQ1IsT0FBTyxPQUFPO0FBQUEsTUFDZCxRQUFRLE9BQU87QUFBQSxNQUNmLGlCQUFpQjtBQUFBLE1BQ2pCLE9BQU87QUFBQSxRQUNMLE1BQU0sZUFBQUEsUUFBTyxNQUFNO0FBQUEsUUFDbkIsWUFBWSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUMzQjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxPQUFPLENBQUMsYUFBYTtBQUFBLElBQ3ZCLENBQUM7QUFHRCxVQUFNLHFCQUFxQixNQUFNO0FBQy9CLFlBQU0sU0FBUyxLQUFLO0FBQ3BCLFVBQUksQ0FBQyxPQUFRO0FBQ2IsYUFBTyxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUNqRCxVQUFFLGVBQWU7QUFBQSxNQUNuQixDQUFDO0FBQUEsSUFDSDtBQUNBLFNBQUssT0FBTyxLQUFLLGVBQUFBLFFBQU8sS0FBSyxPQUFPLE9BQU8sa0JBQWtCO0FBRzdELFdBQU8sT0FBTztBQUFBLE1BQ1osSUFBSSxRQUFRO0FBQ1YsZUFBTyxjQUFjLFlBQVk7QUFBQSxNQUNuQztBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsRUFBRSxDQUFDO0FBQ2xELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5Qix3QkFBYyxlQUFlLEVBQUU7QUFBQSxRQUNqQztBQUFBLE1BQ0Y7QUFBQSxNQUNBLFFBQVE7QUFDTixzQkFBYyxVQUFVLElBQUk7QUFBQSxNQUM5QjtBQUFBLE1BQ0EsU0FBUztBQUNQLHNCQUFjLFVBQVUsS0FBSztBQUFBLE1BQy9CO0FBQUEsTUFDQSxhQUFhLElBQUk7QUFDZixzQkFBYyxhQUFhLEVBQUU7QUFBQSxNQUMvQjtBQUFBLE1BQ0EsZUFBZSxRQUFRO0FBQ3JCLGVBQU8sY0FBYyxlQUFlLE1BQU07QUFBQSxNQUM1QztBQUFBLE1BQ0EsV0FBVyxZQUFxQjtBQUM5QixzQkFBYyxXQUFXLGNBQWMsQ0FBQztBQUFBLE1BQzFDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxPQUFLLEtBQUs7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgInN0YXRzIiwgIlBoYXNlciJdCn0K
