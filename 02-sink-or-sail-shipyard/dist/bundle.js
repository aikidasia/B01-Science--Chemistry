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

  // ../tmp/pf-build-phaser-shim-vCUEpj/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-vCUEpj/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/ShipyardScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio/soundManager.ts
  var SoundManager = class {
    scene;
    bgm;
    muted = false;
    unlocked = false;
    constructor(scene, initialMuted = false) {
      this.scene = scene;
      this.muted = initialMuted;
    }
    isMuted() {
      return this.muted;
    }
    unlockAndStartBgm() {
      if (this.unlocked) return;
      this.unlocked = true;
      const mgr = this.scene.sound;
      if (mgr && "context" in mgr && mgr.context?.state === "suspended") {
        void mgr.context.resume();
      }
      this.ensureBgm();
    }
    ensureBgm() {
      if (this.muted) return;
      if (!this.scene.cache.audio.exists("harbor_theme")) return;
      if (!this.bgm) {
        this.bgm = this.scene.sound.add("harbor_theme", {
          loop: true,
          volume: 0.34
        });
      }
      if (!this.bgm.isPlaying) {
        try {
          this.bgm.play();
        } catch {
        }
      }
    }
    setMuted(muted) {
      this.muted = muted;
      this.scene.sound.mute = muted;
      if (muted) {
        if (this.bgm?.isPlaying) this.bgm.pause();
      } else if (this.unlocked) {
        if (this.bgm?.isPaused) this.bgm.resume();
        else this.ensureBgm();
      }
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    play(key, volume = 0.65, rate = 1) {
      if (this.muted || !this.unlocked) return;
      if (!this.scene.cache.audio.exists(key)) return;
      try {
        this.scene.sound.play(key, { volume, rate });
      } catch {
      }
    }
    destroy() {
      if (this.bgm) {
        this.bgm.stop();
        this.bgm.destroy();
        this.bgm = void 0;
      }
    }
  };

  // src/data/levels.ts
  var GRID_COLS = 10;
  var GRID_ROWS = 5;
  var LEVELS = [
    {
      id: 1,
      name: "1. Freshwater Harbor",
      liquid: "freshwater",
      harborLength: 1050,
      crates: [{ col: 4, row: 2 }],
      goldBudget: 110,
      silverBudget: 160,
      goldTimeSec: 18,
      tip: "Place <b>Wood</b> or <b>Cork</b> under the crate so Average Density stays below <b>1.00 g/cm\xB3</b>!",
      starterBlocks: [
        { col: 3, row: 3, material: "wood" },
        { col: 4, row: 3, material: "wood" },
        { col: 5, row: 3, material: "wood" }
      ]
    },
    {
      id: 2,
      name: "2. Heavy Cargo Run",
      liquid: "freshwater",
      harborLength: 1200,
      crates: [
        { col: 3, row: 2, heavy: true },
        { col: 6, row: 2, heavy: true }
      ],
      goldBudget: 240,
      silverBudget: 340,
      goldTimeSec: 20,
      tip: "Heavy crates snap weak decks! Bridge them with <b>Aluminum</b> or <b>Steel</b>, then add <b>Cork/Wood</b> floats."
    },
    {
      id: 3,
      name: "3. Oil Slick Bay",
      liquid: "oil",
      harborLength: 1250,
      crates: [
        { col: 4, row: 2, heavy: true },
        { col: 5, row: 2 }
      ],
      goldBudget: 230,
      silverBudget: 330,
      goldTimeSec: 21,
      tip: "Oil density is only <b>0.85 g/cm\xB3</b>! Expand your hull volume with lots of light <b>Cork</b>."
    },
    {
      id: 4,
      name: "4. Saltwater Strait",
      liquid: "saltwater",
      harborLength: 1350,
      crates: [
        { col: 2, row: 1, heavy: true },
        { col: 7, row: 2, heavy: true }
      ],
      goldBudget: 290,
      silverBudget: 410,
      goldTimeSec: 22,
      tip: "Saltwater (<b>1.03 g/cm\xB3</b>) lifts more! Use <b>Ballast</b> or wide pontoons to balance uneven cargo."
    },
    {
      id: 5,
      name: "5. Master Shipwright",
      liquid: "freshwater",
      harborLength: 1450,
      crates: [
        { col: 2, row: 2, heavy: true },
        { col: 5, row: 1, heavy: true },
        { col: 7, row: 2, heavy: true }
      ],
      goldBudget: 350,
      silverBudget: 480,
      goldTimeSec: 24,
      tip: "Three heavy crates! Reinforce the spine against <b>hull buckling</b> while keeping density under <b>1.00</b>."
    }
  ];

  // src/data/materials.ts
  var MATERIALS = {
    cork: {
      id: "cork",
      name: "Cork Block",
      shortName: "Cork",
      textureKey: "block_cork",
      mass: 0.25,
      volume: 1,
      strength: 2.2,
      cost: 10,
      buildable: true,
      colorHex: 14198890,
      description: "Ultra-light floatation, but fragile under heavy cargo."
    },
    wood: {
      id: "wood",
      name: "Oak Wood",
      shortName: "Wood",
      textureKey: "block_wood",
      mass: 0.6,
      volume: 1,
      strength: 5.4,
      cost: 15,
      buildable: true,
      colorHex: 12747067,
      description: "Buoyant classic hull planks with balanced strength."
    },
    aluminum: {
      id: "aluminum",
      name: "Aluminum",
      shortName: "Alum.",
      textureKey: "block_aluminum",
      mass: 1.35,
      volume: 1,
      strength: 12,
      cost: 25,
      buildable: true,
      colorHex: 11125716,
      description: "Sturdy marine frame; stops deck buckling."
    },
    steel: {
      id: "steel",
      name: "Steel Plate",
      shortName: "Steel",
      textureKey: "block_steel",
      mass: 2.35,
      volume: 1,
      strength: 24,
      cost: 35,
      buildable: true,
      colorHex: 5004651,
      description: "Heavy reinforced bulkhead for huge cargo loads."
    },
    ballast: {
      id: "ballast",
      name: "Ballast",
      shortName: "Ballast",
      textureKey: "block_ballast",
      mass: 3.1,
      volume: 1,
      strength: 16,
      cost: 20,
      buildable: true,
      colorHex: 3882822,
      description: "Dense iron trim weight to balance tilted hulls."
    },
    crate: {
      id: "crate",
      name: "Cargo Crate",
      shortName: "Crate",
      textureKey: "block_crate",
      mass: 2.2,
      volume: 1,
      strength: 10,
      cost: 0,
      buildable: false,
      colorHex: 11760693,
      description: "Standard cargo crate (2.2 kg/L). Keep dry!"
    },
    heavy_crate: {
      id: "heavy_crate",
      name: "Heavy Crate",
      shortName: "Heavy",
      textureKey: "block_crate",
      mass: 3,
      volume: 1,
      strength: 10,
      cost: 0,
      buildable: false,
      colorHex: 9391650,
      description: "Heavy iron-bound cargo crate (3.0 kg/L). Needs strong support!"
    }
  };
  var BUILDABLE_ORDER = [
    "cork",
    "wood",
    "aluminum",
    "steel",
    "ballast"
  ];
  var LIQUIDS = {
    freshwater: {
      id: "freshwater",
      name: "Freshwater",
      density: 1,
      surfaceColor: 3511992,
      deepColor: 1462643,
      foamColor: 14677759,
      waveAmp: 4.5,
      viscosity: 1
    },
    oil: {
      id: "oil",
      name: "Oil Slick",
      density: 0.85,
      surfaceColor: 4932152,
      deepColor: 2235674,
      foamColor: 10193257,
      waveAmp: 3,
      viscosity: 1.25
    },
    saltwater: {
      id: "saltwater",
      name: "Saltwater",
      density: 1.03,
      surfaceColor: 1933214,
      deepColor: 867164,
      foamColor: 15465215,
      waveAmp: 6,
      viscosity: 1.05
    }
  };

  // src/platform.ts
  var SAVE_KEY = "sink_or_sail_save_v1";
  var memFallback = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    currentLevel: 1,
    unlockedLevel: 1,
    medals: {},
    muted: false
  };
  function sanitizeMedals(raw) {
    const out = {};
    if (!raw || typeof raw !== "object") return out;
    for (const [k, v] of Object.entries(raw)) {
      const id = Number(k);
      if (Number.isInteger(id) && (v === "bronze" || v === "silver" || v === "gold" || v === "none")) {
        out[id] = v;
      }
    }
    return out;
  }
  async function loadSaveData(maxLevel) {
    let raw = null;
    try {
      if (window.pillowfort?.storage) {
        raw = await Promise.race([
          window.pillowfort.storage.get(SAVE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
      } else {
        const ls = window.localStorage.getItem(SAVE_KEY);
        raw = ls ? JSON.parse(ls) : memFallback.get(SAVE_KEY) ?? null;
      }
    } catch {
      raw = memFallback.get(SAVE_KEY) ?? null;
    }
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE, medals: {} };
    }
    const obj = raw;
    const currentLevel = typeof obj.currentLevel === "number" && Number.isFinite(obj.currentLevel) ? Math.max(1, Math.min(maxLevel, Math.floor(obj.currentLevel))) : 1;
    const unlockedLevel = typeof obj.unlockedLevel === "number" && Number.isFinite(obj.unlockedLevel) ? Math.max(1, Math.min(maxLevel, Math.floor(obj.unlockedLevel))) : 1;
    return {
      schemaVersion: 1,
      currentLevel,
      unlockedLevel,
      medals: sanitizeMedals(obj.medals),
      muted: Boolean(obj.muted)
    };
  }
  function persistSaveData(data) {
    const copy = {
      schemaVersion: 1,
      currentLevel: data.currentLevel,
      unlockedLevel: data.unlockedLevel,
      medals: { ...data.medals },
      muted: data.muted
    };
    memFallback.set(SAVE_KEY, copy);
    try {
      if (window.pillowfort?.storage) {
        void window.pillowfort.storage.set(SAVE_KEY, copy);
      } else {
        window.localStorage.setItem(SAVE_KEY, JSON.stringify(copy));
      }
    } catch {
    }
  }
  function registerAutoSave(getSave) {
    if (window.pillowfort?.storage?.onAutoSave) {
      return window.pillowfort.storage.onAutoSave(
        () => ({ [SAVE_KEY]: getSave() }),
        { intervalMs: 1e4 }
      );
    }
    return () => {
    };
  }

  // src/sim/bargePhysics.ts
  function getWaveHeight(worldX, time, liquid, baseWaterY) {
    const w1 = Math.sin(worldX * 0.014 + time * 2.1) * liquid.waveAmp;
    const w2 = Math.sin(worldX * 0.031 - time * 1.45) * (liquid.waveAmp * 0.45);
    return baseWaterY + w1 + w2;
  }
  function analyzeBarge(grid, liquidId) {
    const liquid = LIQUIDS[liquidId];
    const blocks = [];
    let totalMass = 0;
    let totalVolume = 0;
    let cost = 0;
    let crateCount = 0;
    let weightedCol = 0;
    let weightedRow = 0;
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const matId = grid[r][c];
        if (!matId) continue;
        const mat = MATERIALS[matId];
        blocks.push({
          col: c,
          row: r,
          material: matId,
          mass: mat.mass,
          volume: mat.volume,
          strength: mat.strength
        });
        totalMass += mat.mass;
        totalVolume += mat.volume;
        cost += mat.cost;
        if (matId === "crate" || matId === "heavy_crate") {
          crateCount++;
        }
        weightedCol += c * mat.mass;
        weightedRow += r * mat.mass;
      }
    }
    const avgDensity = totalVolume > 0 ? totalMass / totalVolume : 0;
    const comCol = totalMass > 0 ? weightedCol / totalMass : (GRID_COLS - 1) / 2;
    const comRow = totalMass > 0 ? weightedRow / totalMass : (GRID_ROWS - 1) / 2;
    let isConnected = true;
    if (blocks.length > 1) {
      const visited = /* @__PURE__ */ new Set();
      const queue = [[blocks[0].col, blocks[0].row]];
      visited.add(`${blocks[0].col},${blocks[0].row}`);
      while (queue.length > 0) {
        const [cc, cr] = queue.shift();
        const dirs = [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1]
        ];
        for (const [dc, dr] of dirs) {
          const nc = cc + dc;
          const nr = cr + dr;
          if (nc < 0 || nc >= GRID_COLS || nr < 0 || nr >= GRID_ROWS) continue;
          if (!grid[nr][nc]) continue;
          const key = `${nc},${nr}`;
          if (!visited.has(key)) {
            visited.add(key);
            queue.push([nc, nr]);
          }
        }
      }
      isConnected = visited.size === blocks.length;
    }
    let maxStressRatio = 0;
    let weakestCol = Math.round(comCol);
    const colMass = new Array(GRID_COLS).fill(0);
    const colVol = new Array(GRID_COLS).fill(0);
    const colStrength = new Array(GRID_COLS).fill(0);
    const colHasHull = new Array(GRID_COLS).fill(false);
    for (const b of blocks) {
      colMass[b.col] += b.mass;
      colVol[b.col] += b.volume;
      if (b.material !== "crate" && b.material !== "heavy_crate") {
        colStrength[b.col] += b.strength;
        colHasHull[b.col] = true;
      }
    }
    for (const b of blocks) {
      if (b.material === "crate" || b.material === "heavy_crate") {
        const below = b.row + 1 < GRID_ROWS ? grid[b.row + 1][b.col] : null;
        if (!below) {
          const stress = 1.15;
          if (stress > maxStressRatio) {
            maxStressRatio = stress;
            weakestCol = b.col;
          }
        } else {
          const belowMat = MATERIALS[below];
          const below2 = b.row + 2 < GRID_ROWS ? grid[b.row + 2][b.col] : null;
          const supportStrength = belowMat.strength + (below2 ? MATERIALS[below2].strength * 0.45 : 0);
          const crushStress = b.mass / Math.max(0.5, supportStrength);
          if (crushStress > maxStressRatio) {
            maxStressRatio = crushStress;
            weakestCol = b.col;
          }
        }
      }
    }
    let minCol = GRID_COLS;
    let maxCol = -1;
    for (const b of blocks) {
      if (b.col < minCol) minCol = b.col;
      if (b.col > maxCol) maxCol = b.col;
    }
    if (maxCol - minCol >= 2) {
      for (let c = minCol + 1; c <= maxCol - 1; c++) {
        let leftMoment = 0;
        let rightMoment = 0;
        for (let i = minCol; i <= maxCol; i++) {
          const netColForce = colMass[i] - colVol[i] * avgDensity;
          const dist = Math.abs(i - c);
          if (i < c) leftMoment += netColForce * dist;
          if (i > c) rightMoment += netColForce * dist;
        }
        const bending = Math.abs(leftMoment) + Math.abs(rightMoment);
        const cap = colHasHull[c] ? colStrength[c] * 1.15 : 0.8;
        const bendStress = bending * 0.42 / Math.max(0.5, cap);
        if (bendStress > maxStressRatio) {
          maxStressRatio = bendStress;
          weakestCol = c;
        }
      }
    }
    return {
      totalMass,
      totalVolume,
      avgDensity,
      cost,
      blockCount: blocks.length,
      crateCount,
      comCol,
      comRow,
      maxStressRatio,
      weakestCol,
      isConnected,
      willFloat: totalVolume > 0 && avgDensity < liquid.density
    };
  }
  var BargeSimulation = class {
    blocks = [];
    cellSize;
    stats;
    liquid;
    // Rigid-body state (world coordinates of the barge's center of mass)
    x = 0;
    y = 0;
    vx = 0;
    vy = 0;
    angle = 0;
    angVel = 0;
    // Local COM offset in pixels relative to grid (0,0) top-left
    comLocalX = 0;
    comLocalY = 0;
    // Plimsoll waterline (in local grid Y coordinates relative to COM)
    plimsollLocalY = 0;
    plimsollSubmerged = false;
    plimsollTimer = 0;
    crateWetTimer = 0;
    sinkDensityTimer = 0;
    // Hull buckling state
    flexAmount = 0;
    buckleTimer = 0;
    hasBuckled = false;
    halves = [];
    creakPending = false;
    snapPending = false;
    splashPending = false;
    hasSplashed = false;
    elapsedSec = 0;
    outcome = "sailing";
    failReason = "";
    constructor(grid, liquidId, cellSize, startWorldX, startWorldY) {
      this.cellSize = cellSize;
      this.liquid = LIQUIDS[liquidId];
      this.stats = analyzeBarge(grid, liquidId);
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const matId = grid[r][c];
          if (!matId) continue;
          const mat = MATERIALS[matId];
          this.blocks.push({
            col: c,
            row: r,
            material: matId,
            mass: mat.mass,
            volume: mat.volume,
            strength: mat.strength
          });
        }
      }
      this.comLocalX = (this.stats.comCol + 0.5) * cellSize;
      this.comLocalY = (this.stats.comRow + 0.5) * cellSize;
      let lowestCrateRow = -1;
      let minHullRow = GRID_ROWS;
      let maxHullRow = 0;
      for (const b of this.blocks) {
        if (b.material === "crate" || b.material === "heavy_crate") {
          if (b.row > lowestCrateRow) lowestCrateRow = b.row;
        } else {
          if (b.row < minHullRow) minHullRow = b.row;
          if (b.row > maxHullRow) maxHullRow = b.row;
        }
      }
      const deckLineY = lowestCrateRow >= 0 ? (lowestCrateRow + 0.85) * cellSize : (minHullRow + 0.25) * cellSize;
      this.plimsollLocalY = deckLineY - this.comLocalY;
      this.x = startWorldX;
      this.y = startWorldY;
      this.vy = 25;
    }
    getBlockWorldPos(b) {
      const lx = (b.col + 0.5) * this.cellSize - this.comLocalX;
      const ly = (b.row + 0.5) * this.cellSize - this.comLocalY;
      const bendOffset = this.flexAmount * Math.abs(b.col - this.stats.weakestCol) * 3.2;
      const cos = Math.cos(this.angle);
      const sin = Math.sin(this.angle);
      return {
        wx: this.x + lx * cos - (ly + bendOffset) * sin,
        wy: this.y + lx * sin + (ly + bendOffset) * cos
      };
    }
    getPlimsollWorldPos() {
      const cos = Math.cos(this.angle);
      const sin = Math.sin(this.angle);
      return {
        wx: this.x - this.plimsollLocalY * sin,
        wy: this.y + this.plimsollLocalY * cos
      };
    }
    step(dt, throttle, waterBaseY, deliveryX, time) {
      this.elapsedSec += dt;
      if (this.hasBuckled) {
        this.stepBuckledHalves(dt, waterBaseY, time);
        return;
      }
      if (this.outcome !== "sailing") {
        this.vx *= 0.94;
        this.vy *= 0.94;
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        return;
      }
      const GRAVITY = 420;
      let netFy = 0;
      let netTorque = 0;
      let submergedCount = 0;
      let crateWetCount = 0;
      let momentOfInertia = 0;
      for (const b of this.blocks) {
        const lx = (b.col + 0.5) * this.cellSize - this.comLocalX;
        const ly = (b.row + 0.5) * this.cellSize - this.comLocalY;
        momentOfInertia += b.mass * (lx * lx + ly * ly + this.cellSize * this.cellSize / 6);
        const { wx, wy } = this.getBlockWorldPos(b);
        const waterY = getWaveHeight(wx, time, this.liquid, waterBaseY);
        const fg = b.mass * GRAVITY;
        netFy += fg;
        const sub = Math.max(0, Math.min(1, (wy + this.cellSize * 0.5 - waterY) / this.cellSize));
        if (sub > 0) {
          submergedCount += sub;
          const fb = this.liquid.density * b.volume * sub * GRAVITY;
          netFy -= fb;
          const rX = wx - this.x;
          netTorque -= rX * fb * 0.85;
          if ((b.material === "crate" || b.material === "heavy_crate") && sub > 0.55) {
            crateWetCount++;
          }
        }
      }
      if (!this.hasSplashed && submergedCount > 0.35) {
        this.hasSplashed = true;
        this.splashPending = true;
      }
      const totalMass = Math.max(0.5, this.stats.totalMass);
      momentOfInertia = Math.max(momentOfInertia, totalMass * this.cellSize * this.cellSize * 0.9);
      netTorque -= Math.sin(this.angle) * totalMass * 950;
      const ay = netFy / totalMass;
      const alpha = netTorque / momentOfInertia;
      this.vy += ay * dt;
      this.angVel += alpha * dt;
      const waterRatio = Math.min(1, submergedCount / Math.max(1, this.blocks.length * 0.45));
      const linDamp = Math.exp(-(1.2 + 3.4 * waterRatio * this.liquid.viscosity) * dt);
      const angDamp = Math.exp(-(1.8 + 4.2 * waterRatio * this.liquid.viscosity) * dt);
      this.vy *= linDamp;
      this.angVel *= angDamp;
      if (this.hasSplashed) {
        let targetSpeed = 88;
        if (throttle > 0) targetSpeed = 162;
        else if (throttle < 0) targetSpeed = -42;
        const accel = 180 / Math.max(0.8, Math.sqrt(totalMass * 0.25));
        const diff = targetSpeed - this.vx;
        this.vx += Math.sign(diff) * Math.min(Math.abs(diff), accel * dt);
      }
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.angle += this.angVel * dt;
      this.angle = Math.max(-1.15, Math.min(1.15, this.angle));
      if (this.x < 180) {
        this.x = 180;
        if (this.vx < 0) this.vx = 0;
      }
      if (this.hasSplashed && this.stats.maxStressRatio > 0.72) {
        const targetFlex = Math.min(1.5, (this.stats.maxStressRatio - 0.68) * 1.9);
        this.flexAmount += (targetFlex - this.flexAmount) * Math.min(1, dt * 4);
        if (this.stats.maxStressRatio > 1) {
          if (this.buckleTimer === 0) {
            this.creakPending = true;
          }
          this.buckleTimer += dt;
          if (this.buckleTimer >= 0.48) {
            this.triggerBuckleSnap();
            return;
          }
        }
      }
      const plim = this.getPlimsollWorldPos();
      const plimWaterY = getWaveHeight(plim.wx, time, this.liquid, waterBaseY);
      this.plimsollSubmerged = plim.wy > plimWaterY + 3;
      if (this.stats.avgDensity >= this.liquid.density) {
        this.sinkDensityTimer += dt;
        if (this.plimsollSubmerged) {
          this.vy += 45 * dt;
        }
        if (this.sinkDensityTimer > 1.65) {
          this.outcome = "sunk_density";
          this.failReason = `Sunk! Average density (${this.stats.avgDensity.toFixed(2)} g/cm\xB3) was not below ${this.liquid.name}'s density (${this.liquid.density.toFixed(2)} g/cm\xB3). Add lighter Cork or Wood blocks to increase volume!`;
          return;
        }
      } else {
        this.sinkDensityTimer = 0;
      }
      if (this.plimsollSubmerged && this.hasSplashed) {
        this.plimsollTimer += dt;
        if (this.plimsollTimer > 2.2) {
          this.outcome = "sunk_plimsoll";
          this.failReason = `Flooded below the Plimsoll waterline! Lower your average density or balance your hull with Ballast / wider pontoons.`;
          return;
        }
      } else {
        this.plimsollTimer = Math.max(0, this.plimsollTimer - dt * 1.5);
      }
      if (crateWetCount > 0 && this.hasSplashed) {
        this.crateWetTimer += dt;
        if (this.crateWetTimer > 1.45) {
          this.outcome = "sunk_crate";
          this.failReason = `Cargo soaked! A crate dipped underwater due to heavy tilt or low freeboard. Balance left/right weight!`;
          return;
        }
      } else {
        this.crateWetTimer = Math.max(0, this.crateWetTimer - dt * 1.5);
      }
      if (this.x >= deliveryX) {
        this.outcome = "delivered";
        this.vx *= 0.2;
      }
    }
    triggerBuckleSnap() {
      this.hasBuckled = true;
      this.snapPending = true;
      this.outcome = "buckled";
      this.failReason = `Hull Buckled! Heavy cargo snapped weak blocks at column ${this.stats.weakestCol + 1}. Reinforce under crates with Aluminum or Steel!`;
      const splitCol = this.stats.weakestCol;
      const leftBlocks = this.blocks.filter((b) => b.col <= splitCol);
      const rightBlocks = this.blocks.filter((b) => b.col > splitCol);
      const makeHalf = (list, dir) => {
        if (list.length === 0) {
          return {
            blocks: [],
            x: this.x,
            y: this.y,
            vx: this.vx,
            vy: this.vy,
            angle: this.angle,
            angVel: 0,
            comLocalX: this.comLocalX,
            comLocalY: this.comLocalY
          };
        }
        let mSum = 0;
        let cx = 0;
        let cy = 0;
        for (const b of list) {
          mSum += b.mass;
          cx += (b.col + 0.5) * this.cellSize * b.mass;
          cy += (b.row + 0.5) * this.cellSize * b.mass;
        }
        const lx = cx / mSum;
        const ly = cy / mSum;
        const dx = lx - this.comLocalX;
        const dy = ly - this.comLocalY;
        const cos = Math.cos(this.angle);
        const sin = Math.sin(this.angle);
        return {
          blocks: list,
          x: this.x + dx * cos - dy * sin,
          y: this.y + dx * sin + dy * cos,
          vx: this.vx + dir * 24,
          vy: this.vy + 22,
          angle: this.angle,
          angVel: dir * -0.95,
          // V-snap inward!
          comLocalX: lx,
          comLocalY: ly
        };
      };
      this.halves = [makeHalf(leftBlocks, -1), makeHalf(rightBlocks, 1)];
    }
    stepBuckledHalves(dt, _waterBaseY, _time) {
      for (const h of this.halves) {
        h.vy += 120 * dt;
        h.vx *= Math.exp(-1.5 * dt);
        h.vy *= Math.exp(-1.2 * dt);
        h.angVel *= Math.exp(-1.1 * dt);
        h.x += h.vx * dt;
        h.y += h.vy * dt;
        h.angle += h.angVel * dt;
      }
    }
  };

  // src/ui/hudController.ts
  var HudController = class {
    callbacks;
    titleOverlay = document.getElementById("title-overlay");
    btnStart = document.getElementById("btn-start-game");
    hudTop = document.getElementById("hud-top");
    hudBottom = document.getElementById("hud-bottom");
    harborTip = document.getElementById("harbor-tip");
    elLevelName = document.getElementById("hud-level-name");
    elCost = document.getElementById("hud-cost");
    elGoldCap = document.getElementById("hud-gold-cap");
    elLiquidLabel = document.getElementById("hud-liquid-label");
    elMass = document.getElementById("hud-mass");
    elVol = document.getElementById("hud-vol");
    elDensity = document.getElementById("hud-density");
    elGaugeFill = document.getElementById("hud-gauge-fill");
    elLiquidMarker = document.getElementById("hud-liquid-marker");
    elBuoyStatus = document.getElementById("hud-buoy-status");
    elPlimsoll = document.getElementById("hud-plimsoll");
    btnLevels = document.getElementById("btn-levels");
    btnClear = document.getElementById("btn-clear");
    btnMute = document.getElementById("btn-mute");
    btnLaunch = document.getElementById("btn-launch");
    paletteBar = document.getElementById("build-palette");
    sailControls = document.getElementById("sail-controls");
    btnAstern = document.getElementById("btn-astern");
    btnAhead = document.getElementById("btn-ahead");
    modalBackdrop = document.getElementById("modal-backdrop");
    modalCard = document.getElementById("modal-card");
    toolButtons = /* @__PURE__ */ new Map();
    currentMedals = {};
    currentLevelId = 1;
    isCoarsePointer = window.matchMedia?.("(pointer: coarse)").matches ?? false;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.buildPaletteButtons();
      this.bindEvents();
    }
    buildPaletteButtons() {
      this.paletteBar.innerHTML = "";
      this.toolButtons.clear();
      for (const matId of BUILDABLE_ORDER) {
        const mat = MATERIALS[matId];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "mat-btn";
        btn.dataset.tool = matId;
        btn.title = mat.description;
        btn.innerHTML = `
        <img class="mat-icon" src="assets/sprites/${mat.textureKey}.png" alt="${mat.shortName}" />
        <div class="mat-info">
          <span class="mat-name">${mat.shortName}</span>
          <span class="mat-stat">${mat.mass.toFixed(2)} g/cm\xB3 \xB7 $${mat.cost}</span>
        </div>
      `;
        btn.addEventListener("click", () => this.callbacks.onSelectTool(matId));
        this.paletteBar.appendChild(btn);
        this.toolButtons.set(matId, btn);
      }
      const eraseBtn = document.createElement("button");
      eraseBtn.type = "button";
      eraseBtn.className = "mat-btn";
      eraseBtn.dataset.tool = "erase";
      eraseBtn.title = "Remove hull blocks (or Right-Click)";
      eraseBtn.innerHTML = `
      <div class="mat-info">
        <span class="mat-name" style="color:#b53528;">Erase</span>
        <span class="mat-stat">${this.isCoarsePointer ? "Tap block" : "Right-Click"}</span>
      </div>
    `;
      eraseBtn.addEventListener("click", () => this.callbacks.onSelectTool("erase"));
      this.paletteBar.appendChild(eraseBtn);
      this.toolButtons.set("erase", eraseBtn);
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => this.callbacks.onStartGame());
      this.btnLaunch.addEventListener("click", () => this.callbacks.onLaunchOrReset());
      this.btnClear.addEventListener("click", () => this.callbacks.onClearHull());
      this.btnMute.addEventListener("click", () => this.callbacks.onToggleMute());
      this.btnLevels.addEventListener("click", () => this.openLevelSelect());
      const bindHold = (el, dir) => {
        const start = (e) => {
          e.preventDefault();
          el.classList.add("active");
          this.callbacks.onThrottleChange(dir);
        };
        const end = () => {
          el.classList.remove("active");
          this.callbacks.onThrottleChange(0);
        };
        el.addEventListener("pointerdown", start);
        el.addEventListener("pointerup", end);
        el.addEventListener("pointerleave", end);
        el.addEventListener("pointercancel", end);
      };
      bindHold(this.btnAstern, -1);
      bindHold(this.btnAhead, 1);
      this.modalBackdrop.addEventListener("click", (e) => {
        if (e.target === this.modalBackdrop && this.modalCard.dataset.dismissible === "true") {
          this.closeModal();
        }
      });
    }
    setActiveTool(tool) {
      for (const [id, btn] of this.toolButtons) {
        btn.classList.toggle("active", id === tool);
      }
    }
    setMuted(muted) {
      this.btnMute.textContent = muted ? "SFX: Off" : "SFX: On";
    }
    setMedals(medals) {
      this.currentMedals = { ...medals };
    }
    setPhase(phase, level) {
      this.currentLevelId = level.id;
      const isTitle = phase === "title";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.hudTop.classList.toggle("hidden", isTitle);
      this.hudBottom.classList.toggle("hidden", isTitle);
      this.harborTip.classList.toggle("hidden", isTitle || phase === "victory" || phase === "failed");
      if (isTitle) {
        this.closeModal();
        return;
      }
      const liquid = LIQUIDS[level.liquid];
      this.elLevelName.textContent = level.name;
      this.elGoldCap.textContent = `$${level.goldBudget}`;
      this.elLiquidLabel.textContent = `${liquid.name} ${liquid.density.toFixed(2)}`;
      const pct = Math.max(10, Math.min(92, liquid.density / 1.5 * 100));
      this.elLiquidMarker.style.left = `${pct}%`;
      const isBuild = phase === "build";
      this.paletteBar.style.display = isBuild ? "flex" : "none";
      this.sailControls.classList.toggle("hidden", isBuild);
      this.btnClear.style.display = isBuild ? "inline-block" : "none";
      if (isBuild) {
        this.btnLaunch.textContent = "Launch Barge";
        this.btnLaunch.classList.remove("btn-reset");
        this.harborTip.innerHTML = level.tip;
      } else {
        this.btnLaunch.textContent = "Reset to Drydock";
        this.btnLaunch.classList.add("btn-reset");
        this.harborTip.innerHTML = this.isCoarsePointer ? "Hold <b>Ahead</b> to boost across the harbor or <b>Astern</b> to trim speed!" : "Sailing! Hold <b>Right / D</b> for Full Ahead, <b>Left / A</b> for Astern, <b>R</b> to Reset.";
      }
    }
    updateStats(stats, level, phase, plimsollSubmerged = false) {
      const liquid = LIQUIDS[level.liquid];
      this.elCost.textContent = `$${stats.cost}`;
      this.elCost.style.color = stats.cost > level.goldBudget ? "#b53528" : "#14283e";
      this.elMass.textContent = stats.totalMass.toFixed(2);
      this.elVol.textContent = String(stats.totalVolume);
      this.elDensity.textContent = `${stats.avgDensity.toFixed(2)} g/cm\xB3`;
      const fillPct = Math.max(2, Math.min(100, stats.avgDensity / 1.5 * 100));
      this.elGaugeFill.style.width = `${fillPct}%`;
      const ratioToLiquid = stats.avgDensity / liquid.density;
      this.elDensity.classList.remove("warn", "danger");
      this.elGaugeFill.classList.remove("warn", "danger");
      if (stats.avgDensity >= liquid.density) {
        this.elDensity.classList.add("danger");
        this.elGaugeFill.classList.add("danger");
        this.elBuoyStatus.textContent = `WILL SINK (>= ${liquid.density.toFixed(2)})`;
      } else if (ratioToLiquid > 0.88) {
        this.elDensity.classList.add("warn");
        this.elGaugeFill.classList.add("warn");
        this.elBuoyStatus.textContent = `Low freeboard \u2014 floats barely`;
      } else {
        this.elBuoyStatus.textContent = `FLOATS (< ${liquid.density.toFixed(2)} g/cm\xB3)`;
      }
      this.elPlimsoll.classList.remove("warn", "danger");
      if (!stats.isConnected && phase === "build") {
        this.elPlimsoll.textContent = "HULL SPLIT!";
        this.elPlimsoll.classList.add("danger");
      } else if (stats.maxStressRatio > 1) {
        this.elPlimsoll.textContent = "BUCKLE RISK!";
        this.elPlimsoll.classList.add("danger");
      } else if (plimsollSubmerged || stats.avgDensity >= liquid.density) {
        this.elPlimsoll.textContent = "PLIMSOLL: FLOODING";
        this.elPlimsoll.classList.add("danger");
      } else if (stats.maxStressRatio > 0.72 || ratioToLiquid > 0.88) {
        this.elPlimsoll.textContent = "PLIMSOLL: CAUTION";
        this.elPlimsoll.classList.add("warn");
      } else {
        this.elPlimsoll.textContent = "PLIMSOLL: SAFE";
      }
    }
    showVictoryModal(level, stats, timeSec, medal) {
      const hasNext = level.id < LEVELS.length;
      const medalLabel = medal === "gold" ? "GOLD HARBOR MEDAL" : medal === "silver" ? "SILVER MEDAL" : "BRONZE MEDAL";
      const medalClass = medal === "gold" ? "medal-gold" : medal === "silver" ? "medal-silver" : "medal-bronze";
      this.modalCard.dataset.dismissible = "false";
      this.modalCard.innerHTML = `
      <h2 class="modal-title">Cargo Delivered!</h2>
      <div class="medal-row">
        <span class="medal-badge ${medalClass}">${medalLabel}</span>
      </div>
      <p class="modal-body">
        Splendid shipbuilding! Your barge crossed <b>${level.name}</b> cleanly above the Plimsoll waterline.
      </p>
      <div class="report-grid">
        <div class="report-cell">
          <div class="report-label">Density</div>
          <div class="report-val">${stats.avgDensity.toFixed(2)}</div>
        </div>
        <div class="report-cell">
          <div class="report-label">Hull Cost</div>
          <div class="report-val">$${stats.cost}</div>
        </div>
        <div class="report-cell">
          <div class="report-label">Sail Time</div>
          <div class="report-val">${timeSec.toFixed(1)}s</div>
        </div>
      </div>
      <div class="modal-actions">
        <button id="modal-retry" class="btn-navy" type="button">Rebuild</button>
        ${hasNext ? `<button id="modal-next" class="btn-brass" type="button">Next Harbor &rarr;</button>` : `<button id="modal-next" class="btn-brass" type="button">Play Again</button>`}
      </div>
    `;
      this.modalBackdrop.classList.remove("hidden");
      this.modalCard.querySelector("#modal-retry")?.addEventListener("click", () => {
        this.closeModal();
        this.callbacks.onLaunchOrReset();
      });
      this.modalCard.querySelector("#modal-next")?.addEventListener("click", () => {
        this.closeModal();
        this.callbacks.onNextLevel();
      });
    }
    showFailModal(reason, stats, liquidDensity) {
      this.modalCard.dataset.dismissible = "false";
      this.modalCard.innerHTML = `
      <h2 class="modal-title" style="color:#b53528;">Barge Lost!</h2>
      <p class="modal-body">${reason}</p>
      <div class="report-grid">
        <div class="report-cell">
          <div class="report-label">Your Density</div>
          <div class="report-val">${stats.avgDensity.toFixed(2)}</div>
        </div>
        <div class="report-cell">
          <div class="report-label">Liquid Limit</div>
          <div class="report-val">&lt; ${liquidDensity.toFixed(2)}</div>
        </div>
        <div class="report-cell">
          <div class="report-label">Mass / Vol</div>
          <div class="report-val">${stats.totalMass.toFixed(1)} / ${stats.totalVolume}</div>
        </div>
      </div>
      <div class="modal-actions">
        <button id="modal-back-drydock" class="btn-brass" type="button">Return to Drydock</button>
      </div>
    `;
      this.modalBackdrop.classList.remove("hidden");
      this.modalCard.querySelector("#modal-back-drydock")?.addEventListener("click", () => {
        this.closeModal();
        this.callbacks.onLaunchOrReset();
      });
    }
    openLevelSelect() {
      this.modalCard.dataset.dismissible = "true";
      const rowsHtml = LEVELS.map((lvl) => {
        const liq = LIQUIDS[lvl.liquid];
        const medal = this.currentMedals[lvl.id] ?? "none";
        const medalTxt = medal === "gold" ? "GOLD" : medal === "silver" ? "SILVER" : medal === "bronze" ? "BRONZE" : "\u2014";
        const curClass = lvl.id === this.currentLevelId ? "current" : "";
        return `
        <div class="level-row ${curClass}" data-level-id="${lvl.id}">
          <div>
            <div class="level-row-name">${lvl.name}</div>
            <div class="level-row-sub">${liq.name} (${liq.density.toFixed(2)} g/cm\xB3) \xB7 Gold &le; $${lvl.goldBudget}</div>
          </div>
          <div class="level-row-medal">${medalTxt}</div>
        </div>
      `;
      }).join("");
      this.modalCard.innerHTML = `
      <h2 class="modal-title">Harbor Logbook</h2>
      <div class="level-list">${rowsHtml}</div>
      <div class="modal-actions">
        <button id="modal-close" class="btn-navy" type="button">Close</button>
      </div>
    `;
      this.modalBackdrop.classList.remove("hidden");
      this.modalCard.querySelector("#modal-close")?.addEventListener("click", () => this.closeModal());
      this.modalCard.querySelectorAll(".level-row").forEach((row) => {
        row.addEventListener("click", () => {
          const id = Number(row.dataset.levelId);
          this.closeModal();
          this.callbacks.onSelectLevel(id);
        });
      });
    }
    closeModal() {
      this.modalBackdrop.classList.add("hidden");
    }
  };

  // src/scenes/ShipyardScene.ts
  var CELL_SIZE = 48;
  var GRID_ORIGIN_X = 280;
  var GRID_ORIGIN_Y = 230;
  var WATER_BASE_Y = 505;
  var WORLD_HEIGHT = 760;
  var ShipyardScene = class extends import_phaser.default.Scene {
    soundMgr;
    hud;
    saveData = { ...DEFAULT_SAVE, medals: {} };
    unsubscribeAutoSave = () => {
    };
    phase = "title";
    levelIndex = 0;
    selectedTool = "wood";
    grid = [];
    currentStats;
    sim = null;
    simTime = 0;
    keyboardThrottle = 0;
    uiThrottle = 0;
    gamepadThrottle = 0;
    isPainting = false;
    paintMode = "place";
    lastPaintedCell = "";
    hoverCell = null;
    // World display objects
    skyTile;
    townTile;
    gulls = [];
    leftDock;
    rightDock;
    crane;
    harborMaster;
    deliveryFlagGfx;
    waterBackGfx;
    waterFrontGfx;
    drydockGfx;
    plimsollGfx;
    vfxGfx;
    // Dynamic block sprites for build & sail
    blockSprites = [];
    ghostSprite;
    particles = [];
    // Keyboard
    cursors;
    keyA;
    keyD;
    keySpace;
    keyEnter;
    keyR;
    // Demo barge for live title screen animation
    titleDemoSim = null;
    // Camera smoothing
    camFocusX = 460;
    camFocusY = 395;
    resizeHandler;
    failModalTimer = 0;
    victoryModalTimer = 0;
    modalShownForRun = false;
    constructor() {
      super("ShipyardScene");
    }
    preload() {
      this.load.image("harbor_sky", "assets/backgrounds/harbor_sky.png");
      this.load.image("harbor_town", "assets/backgrounds/harbor_town.png");
      this.load.image("harbor_master", "assets/sprites/harbor_master.png");
      this.load.image("dock_pier", "assets/sprites/dock_pier.png");
      this.load.image("harbor_crane", "assets/sprites/harbor_crane.png");
      this.load.image("seagull", "assets/sprites/seagull.png");
      this.load.image("block_cork", "assets/sprites/block_cork.png");
      this.load.image("block_wood", "assets/sprites/block_wood.png");
      this.load.image("block_aluminum", "assets/sprites/block_aluminum.png");
      this.load.image("block_steel", "assets/sprites/block_steel.png");
      this.load.image("block_ballast", "assets/sprites/block_ballast.png");
      this.load.image("block_crate", "assets/sprites/block_crate.png");
      this.load.audio("harbor_theme", "assets/audio/harbor_theme.mp3");
      this.load.audio("block_place", "assets/audio/block_place.wav");
      this.load.audio("block_remove", "assets/audio/block_remove.wav");
      this.load.audio("splash", "assets/audio/splash.wav");
      this.load.audio("creak", "assets/audio/creak.wav");
      this.load.audio("snap", "assets/audio/snap.wav");
      this.load.audio("horn", "assets/audio/horn.wav");
      this.load.audio("medal", "assets/audio/medal.wav");
      this.load.audio("sink", "assets/audio/sink.wav");
      this.load.audio("ui_click", "assets/audio/ui_click.wav");
    }
    create() {
      this.phase = "title";
      this.sim = null;
      this.particles = [];
      this.blockSprites = [];
      this.gulls = [];
      this.modalShownForRun = false;
      this.failModalTimer = 0;
      this.victoryModalTimer = 0;
      this.input.mouse?.disableContextMenu();
      this.soundMgr = new SoundManager(this, false);
      this.hud = new HudController({
        onStartGame: () => this.enterBuildPhase(),
        onSelectTool: (tool) => this.selectTool(tool),
        onLaunchOrReset: () => this.handleLaunchOrReset(),
        onClearHull: () => this.clearHullBlocks(),
        onToggleMute: () => this.toggleMute(),
        onSelectLevel: (levelId) => this.loadLevel(levelId, true),
        onNextLevel: () => this.advanceLevel(),
        onThrottleChange: (dir) => {
          this.uiThrottle = dir;
        }
      });
      this.createWorldVisuals();
      this.setupInputs();
      this.loadLevel(1, false);
      this.createTitleDemoBarge();
      this.hud.setPhase("title", this.getCurrentLevel());
      this.hud.setActiveTool(this.selectedTool);
      this.layoutViewport();
      this.resizeHandler = () => this.layoutViewport();
      this.scale.on("resize", this.resizeHandler);
      void loadSaveData(LEVELS.length).then((loaded) => {
        this.saveData = loaded;
        this.soundMgr.setMuted(loaded.muted);
        this.hud.setMuted(loaded.muted);
        this.hud.setMedals(loaded.medals);
        if (this.phase === "title") {
          this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, loaded.currentLevel - 1));
        }
      });
      this.unsubscribeAutoSave = registerAutoSave(() => this.saveData);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
        this.unsubscribeAutoSave();
        this.soundMgr.destroy();
      });
      this.syncWindowHandle();
    }
    createWorldVisuals() {
      this.skyTile = this.add.tileSprite(-600, -120, 3400, 860, "harbor_sky").setOrigin(0, 0).setTileScale(0.68, 0.68).setScrollFactor(0.12, 0.2).setDepth(0);
      this.townTile = this.add.tileSprite(-600, 178, 3400, 345, "harbor_town").setOrigin(0, 0).setTileScale(0.35, 0.35).setScrollFactor(0.32, 0.35).setTint(14412018).setAlpha(0.86).setDepth(1);
      for (let i = 0; i < 4; i++) {
        const gull = this.add.image(250 + i * 420, 115 + i % 2 * 52, "seagull").setScale(0.24 + i % 2 * 0.05).setDepth(2).setAlpha(0.92);
        this.gulls.push({
          sprite: gull,
          speed: 26 + i * 7,
          baseY: gull.y,
          phase: i * 1.7
        });
      }
      this.waterBackGfx = this.add.graphics().setDepth(3);
      this.leftDock = this.add.image(132, 488, "dock_pier").setOrigin(0.5, 0.6).setScale(0.72).setDepth(4);
      this.crane = this.add.image(204, 476, "harbor_crane").setOrigin(0.35, 0.96).setScale(0.64).setDepth(5);
      this.harborMaster = this.add.image(96, 474, "harbor_master").setOrigin(0.5, 1).setScale(0.33).setDepth(6);
      this.rightDock = this.add.image(1600, 488, "dock_pier").setOrigin(0.5, 0.6).setScale(0.72).setDepth(4);
      this.deliveryFlagGfx = this.add.graphics().setDepth(6);
      this.drydockGfx = this.add.graphics().setDepth(7);
      this.ghostSprite = this.add.image(0, 0, "block_wood").setDisplaySize(CELL_SIZE, CELL_SIZE).setAlpha(0.52).setVisible(false).setDepth(12);
      this.plimsollGfx = this.add.graphics().setDepth(14);
      this.waterFrontGfx = this.add.graphics().setDepth(16);
      this.vfxGfx = this.add.graphics().setDepth(18);
    }
    setupInputs() {
      const kb = this.input.keyboard;
      if (kb) {
        this.cursors = kb.createCursorKeys();
        this.keyA = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A);
        this.keyD = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D);
        this.keySpace = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE);
        this.keyEnter = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.ENTER);
        this.keyR = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.R);
        this.keySpace.on("down", () => {
          if (this.phase === "title") {
            this.enterBuildPhase();
          } else if (this.phase === "build") {
            this.launchBarge();
          }
        });
        this.keyEnter.on("down", () => {
          if (this.phase === "title") {
            this.enterBuildPhase();
          } else if (this.phase === "build") {
            this.launchBarge();
          }
        });
        this.keyR.on("down", () => {
          if (this.phase === "sail" || this.phase === "failed" || this.phase === "victory") {
            this.resetToDrydock();
          }
        });
      }
      this.input.on("pointerdown", (pointer) => {
        this.soundMgr.unlockAndStartBgm();
        if (this.phase !== "build") return;
        const cell = this.pointerToGridCell(pointer);
        if (!cell) return;
        this.isPainting = true;
        this.paintMode = pointer.rightButtonDown() || this.selectedTool === "erase" ? "erase" : "place";
        this.lastPaintedCell = "";
        this.applyGridEdit(cell.col, cell.row, this.paintMode);
      });
      this.input.on("pointermove", (pointer) => {
        if (this.phase !== "build") {
          this.hoverCell = null;
          return;
        }
        const cell = this.pointerToGridCell(pointer);
        this.hoverCell = cell;
        if (this.isPainting && cell) {
          this.applyGridEdit(cell.col, cell.row, this.paintMode);
        }
      });
      this.input.on("pointerup", () => {
        this.isPainting = false;
        this.lastPaintedCell = "";
      });
    }
    pointerToGridCell(pointer) {
      const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      const col = Math.floor((wp.x - GRID_ORIGIN_X) / CELL_SIZE);
      const row = Math.floor((wp.y - GRID_ORIGIN_Y) / CELL_SIZE);
      if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
      return { col, row };
    }
    applyGridEdit(col, row, mode) {
      const key = `${col},${row}`;
      if (key === this.lastPaintedCell) return;
      this.lastPaintedCell = key;
      const existing = this.grid[row][col];
      if (existing === "crate" || existing === "heavy_crate") return;
      if (mode === "erase") {
        if (existing) {
          this.grid[row][col] = null;
          this.soundMgr.play("block_remove", 0.55, 0.95 + Math.random() * 0.1);
          this.refreshBuildDisplay();
        }
        return;
      }
      if (this.selectedTool === "erase") return;
      const matId = this.selectedTool;
      if (existing !== matId) {
        this.grid[row][col] = matId;
        this.soundMgr.play("block_place", 0.6, 0.92 + Math.random() * 0.14);
        this.refreshBuildDisplay();
      }
    }
    getCurrentLevel() {
      return LEVELS[this.levelIndex] ?? LEVELS[0];
    }
    getDeliveryWorldX() {
      return GRID_ORIGIN_X + GRID_COLS * CELL_SIZE * 0.5 + this.getCurrentLevel().harborLength;
    }
    loadLevel(levelId, enterBuild = true) {
      this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, levelId - 1));
      const level = this.getCurrentLevel();
      this.grid = Array.from(
        { length: GRID_ROWS },
        () => Array.from({ length: GRID_COLS }, () => null)
      );
      for (const c of level.crates) {
        this.grid[c.row][c.col] = c.heavy ? "heavy_crate" : "crate";
      }
      if (level.starterBlocks) {
        for (const b of level.starterBlocks) {
          if (!this.grid[b.row][b.col]) {
            this.grid[b.row][b.col] = b.material;
          }
        }
      }
      const deliveryX = this.getDeliveryWorldX();
      this.rightDock.setPosition(deliveryX + 135, 488);
      this.drawDeliveryFlag(deliveryX + 82, 434);
      this.sim = null;
      this.modalShownForRun = false;
      this.saveData.currentLevel = level.id;
      persistSaveData(this.saveData);
      if (enterBuild) {
        this.phase = "build";
        this.hud.closeModal();
        this.hud.setPhase("build", level);
        this.camFocusX = 460;
        this.camFocusY = 385;
      }
      this.refreshBuildDisplay();
      this.syncWindowHandle();
    }
    createTitleDemoBarge() {
      const demoGrid = Array.from(
        { length: GRID_ROWS },
        () => Array.from({ length: GRID_COLS }, () => null)
      );
      demoGrid[2][4] = "crate";
      demoGrid[3][2] = "cork";
      demoGrid[3][3] = "wood";
      demoGrid[3][4] = "wood";
      demoGrid[3][5] = "wood";
      demoGrid[3][6] = "cork";
      this.titleDemoSim = new BargeSimulation(demoGrid, "freshwater", CELL_SIZE, 540, 488);
      this.titleDemoSim.hasSplashed = true;
      this.titleDemoSim.vy = 0;
    }
    enterBuildPhase() {
      this.soundMgr.unlockAndStartBgm();
      this.soundMgr.play("ui_click", 0.65);
      this.titleDemoSim = null;
      this.loadLevel(this.levelIndex + 1, true);
    }
    selectTool(tool) {
      this.soundMgr.unlockAndStartBgm();
      this.soundMgr.play("ui_click", 0.5);
      this.selectedTool = tool;
      this.hud.setActiveTool(tool);
    }
    clearHullBlocks() {
      this.soundMgr.unlockAndStartBgm();
      if (this.phase !== "build") return;
      this.soundMgr.play("block_remove", 0.6);
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const cell = this.grid[r][c];
          if (cell && cell !== "crate" && cell !== "heavy_crate") {
            this.grid[r][c] = null;
          }
        }
      }
      this.refreshBuildDisplay();
    }
    toggleMute() {
      this.soundMgr.unlockAndStartBgm();
      const muted = this.soundMgr.toggleMute();
      this.hud.setMuted(muted);
      this.saveData.muted = muted;
      persistSaveData(this.saveData);
    }
    handleLaunchOrReset() {
      this.soundMgr.unlockAndStartBgm();
      this.soundMgr.play("ui_click", 0.6);
      if (this.phase === "build") {
        this.launchBarge();
      } else {
        this.resetToDrydock();
      }
    }
    launchBarge() {
      if (this.phase !== "build") return;
      const level = this.getCurrentLevel();
      const stats = analyzeBarge(this.grid, level.liquid);
      if (stats.blockCount === 0) return;
      if (!stats.isConnected) {
        const tipEl = document.getElementById("harbor-tip");
        if (tipEl) {
          tipEl.innerHTML = '<b style="color:#ff9387;">Connect all blocks!</b> Every piece of your barge must touch horizontally or vertically before launch.';
        }
        this.soundMgr.play("creak", 0.55);
        return;
      }
      this.phase = "sail";
      this.modalShownForRun = false;
      this.failModalTimer = 0;
      this.victoryModalTimer = 0;
      this.ghostSprite.setVisible(false);
      const startWorldX = GRID_ORIGIN_X + (stats.comCol + 0.5) * CELL_SIZE;
      const startWorldY = GRID_ORIGIN_Y + (stats.comRow + 0.5) * CELL_SIZE;
      this.sim = new BargeSimulation(this.grid, level.liquid, CELL_SIZE, startWorldX, startWorldY);
      this.hud.setPhase("sail", level);
      this.rebuildSpritesForSim(this.sim);
      this.syncWindowHandle();
    }
    resetToDrydock() {
      const level = this.getCurrentLevel();
      this.phase = "build";
      this.sim = null;
      this.modalShownForRun = false;
      this.uiThrottle = 0;
      this.camFocusX = 460;
      this.camFocusY = 385;
      this.hud.closeModal();
      this.hud.setPhase("build", level);
      this.refreshBuildDisplay();
      this.syncWindowHandle();
    }
    advanceLevel() {
      const nextId = this.levelIndex + 2 <= LEVELS.length ? this.levelIndex + 2 : 1;
      this.loadLevel(nextId, true);
    }
    clearBlockSprites() {
      for (const s of this.blockSprites) {
        s.destroy();
      }
      this.blockSprites = [];
    }
    refreshBuildDisplay() {
      const level = this.getCurrentLevel();
      this.currentStats = analyzeBarge(this.grid, level.liquid);
      this.hud.updateStats(this.currentStats, level, this.phase, false);
      if (this.phase === "build") {
        this.clearBlockSprites();
        for (let r = 0; r < GRID_ROWS; r++) {
          for (let c = 0; c < GRID_COLS; c++) {
            const matId = this.grid[r][c];
            if (!matId) continue;
            const mat = MATERIALS[matId];
            const wx = GRID_ORIGIN_X + (c + 0.5) * CELL_SIZE;
            const wy = GRID_ORIGIN_Y + (r + 0.5) * CELL_SIZE;
            const img = this.add.image(wx, wy, mat.textureKey).setDisplaySize(CELL_SIZE, CELL_SIZE).setDepth(10);
            if (matId === "heavy_crate") {
              img.setTint(14395259);
            }
            this.blockSprites.push(img);
          }
        }
      }
      this.syncWindowHandle();
    }
    rebuildSpritesForSim(sim) {
      this.clearBlockSprites();
      for (const b of sim.blocks) {
        const mat = MATERIALS[b.material];
        const img = this.add.image(sim.x, sim.y, mat.textureKey).setDisplaySize(CELL_SIZE, CELL_SIZE).setDepth(10);
        if (b.material === "heavy_crate") {
          img.setTint(14395259);
        }
        this.blockSprites.push(img);
      }
    }
    drawDeliveryFlag(x, y) {
      this.deliveryFlagGfx.clear();
      this.deliveryFlagGfx.lineStyle(5, 3876373, 1);
      this.deliveryFlagGfx.lineBetween(x, y + 36, x, y - 92);
      this.deliveryFlagGfx.fillStyle(15053123, 1);
      this.deliveryFlagGfx.fillCircle(x, y - 96, 6);
      this.deliveryFlagGfx.fillStyle(14239288, 1);
      this.deliveryFlagGfx.fillTriangle(x + 2, y - 90, x + 72, y - 72, x + 2, y - 54);
      this.deliveryFlagGfx.lineStyle(2.5, 1321022, 1);
      this.deliveryFlagGfx.strokeTriangle(x + 2, y - 90, x + 72, y - 72, x + 2, y - 54);
      this.deliveryFlagGfx.fillStyle(16446172, 1);
      this.deliveryFlagGfx.fillCircle(x + 22, y - 72, 7);
    }
    layoutViewport() {
      const vw = this.scale.width;
      const vh = this.scale.height;
      const cam = this.cameras.main;
      if (!cam) return;
      const zoomX = vw / 980;
      const zoomY = vh / 610;
      const zoom = import_phaser.default.Math.Clamp(Math.min(zoomX, zoomY), 0.56, 1.32);
      cam.setZoom(zoom);
      cam.centerOn(this.camFocusX, this.camFocusY);
      const coverW = Math.ceil(vw / zoom) + 1400;
      this.skyTile.setSize(coverW, 860);
      this.townTile.setSize(coverW, 345);
    }
    pollGamepad() {
      const pads = navigator.getGamepads?.();
      this.gamepadThrottle = 0;
      if (!pads) return;
      for (const p of pads) {
        if (!p) continue;
        const axis = p.axes[0] ?? 0;
        if (axis > 0.35 || p.buttons[15]?.pressed) this.gamepadThrottle = 1;
        else if (axis < -0.35 || p.buttons[14]?.pressed) this.gamepadThrottle = -1;
        if (p.buttons[0]?.pressed && this.phase === "title") {
          this.enterBuildPhase();
        }
      }
    }
    stepFixed(dt) {
      this.simTime += dt;
      for (const g of this.gulls) {
        g.sprite.x += g.speed * dt;
        g.sprite.y = g.baseY + Math.sin(this.simTime * 2.2 + g.phase) * 9;
        if (g.sprite.x > this.camFocusX + 1100) {
          g.sprite.x = this.camFocusX - 950;
        }
      }
      if (this.harborMaster) {
        this.harborMaster.scaleY = 0.33 + Math.sin(this.simTime * 2.8) * 4e-3;
        this.harborMaster.rotation = Math.sin(this.simTime * 1.6) * 0.025;
      }
      if (this.phase === "title" && this.titleDemoSim) {
        this.titleDemoSim.step(dt, 0, WATER_BASE_Y, 99999, this.simTime);
        if (this.titleDemoSim.x > 780) {
          this.titleDemoSim.x = 340;
        }
        if (this.blockSprites.length !== this.titleDemoSim.blocks.length) {
          this.rebuildSpritesForSim(this.titleDemoSim);
        }
        this.renderSimBlocks(this.titleDemoSim);
        this.camFocusX = 500;
        this.camFocusY = 395;
      }
      if (this.phase === "sail" && this.sim) {
        this.pollGamepad();
        const kbLeft = Boolean(this.cursors?.left.isDown || this.keyA?.isDown);
        const kbRight = Boolean(this.cursors?.right.isDown || this.keyD?.isDown);
        this.keyboardThrottle = kbRight ? 1 : kbLeft ? -1 : 0;
        const throttle = this.uiThrottle !== 0 ? this.uiThrottle : this.keyboardThrottle !== 0 ? this.keyboardThrottle : this.gamepadThrottle;
        const deliveryX = this.getDeliveryWorldX();
        this.sim.step(dt, throttle, WATER_BASE_Y, deliveryX, this.simTime);
        if (this.sim.splashPending) {
          this.sim.splashPending = false;
          this.soundMgr.play("splash", 0.75);
          this.spawnSplash(this.sim.x, WATER_BASE_Y, 22, this.sim.liquid.foamColor);
        }
        if (this.sim.creakPending) {
          this.sim.creakPending = false;
          this.soundMgr.play("creak", 0.7);
        }
        if (this.sim.snapPending) {
          this.sim.snapPending = false;
          this.soundMgr.play("snap", 0.85);
          this.spawnSplash(this.sim.x, this.sim.y, 26, 14198890);
        }
        if (this.sim.hasSplashed && Math.abs(this.sim.vx) > 25 && Math.random() < 0.45) {
          this.particles.push({
            x: this.sim.x - Math.sign(this.sim.vx) * 55 + (Math.random() - 0.5) * 24,
            y: getWaveHeight(this.sim.x, this.simTime, this.sim.liquid, WATER_BASE_Y) + 2,
            vx: -this.sim.vx * 0.25 + (Math.random() - 0.5) * 16,
            vy: -14 - Math.random() * 18,
            life: 0.55,
            maxLife: 0.55,
            radius: 3 + Math.random() * 3.5,
            color: this.sim.liquid.foamColor,
            gravity: 55
          });
        }
        if ((this.sim.plimsollSubmerged || this.sim.hasBuckled) && Math.random() < 0.55) {
          this.particles.push({
            x: this.sim.x + (Math.random() - 0.5) * 120,
            y: this.sim.y + 16,
            vx: (Math.random() - 0.5) * 15,
            vy: -38 - Math.random() * 30,
            life: 0.8,
            maxLife: 0.8,
            radius: 2.5 + Math.random() * 3,
            color: 15268351,
            gravity: -15
          });
        }
        this.renderSimBlocks(this.sim);
        this.hud.updateStats(this.sim.stats, this.getCurrentLevel(), this.phase, this.sim.plimsollSubmerged);
        const targetCamX = import_phaser.default.Math.Clamp(this.sim.x + 110, 460, deliveryX - 40);
        this.camFocusX += (targetCamX - this.camFocusX) * Math.min(1, dt * 4.5);
        this.camFocusY += (405 - this.camFocusY) * Math.min(1, dt * 4);
        if (this.sim.outcome === "delivered") {
          this.phase = "victory";
          this.soundMgr.play("horn", 0.8);
          this.spawnCelebrationConfetti(this.sim.x, this.sim.y - 60);
          this.victoryModalTimer = 0.75;
        } else if (this.sim.outcome !== "sailing") {
          this.phase = "failed";
          if (this.sim.outcome !== "buckled") {
            this.soundMgr.play("sink", 0.75);
          }
          this.failModalTimer = 0.85;
        }
      } else if (this.phase === "failed" && this.sim) {
        this.sim.step(dt, 0, WATER_BASE_Y, this.getDeliveryWorldX(), this.simTime);
        this.renderSimBlocks(this.sim);
        if (!this.modalShownForRun) {
          this.failModalTimer -= dt;
          if (this.failModalTimer <= 0) {
            this.modalShownForRun = true;
            this.hud.showFailModal(this.sim.failReason, this.sim.stats, this.sim.liquid.density);
          }
        }
      } else if (this.phase === "victory" && this.sim) {
        this.sim.step(dt, 0, WATER_BASE_Y, this.getDeliveryWorldX(), this.simTime);
        this.renderSimBlocks(this.sim);
        if (!this.modalShownForRun) {
          this.victoryModalTimer -= dt;
          if (this.victoryModalTimer <= 0) {
            this.modalShownForRun = true;
            const level = this.getCurrentLevel();
            const medal = this.computeMedal(level, this.sim.stats, this.sim.elapsedSec);
            this.recordMedal(level.id, medal);
            this.soundMgr.play("medal", 0.8);
            this.hud.showVictoryModal(level, this.sim.stats, this.sim.elapsedSec, medal);
          }
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
      const cam = this.cameras.main;
      cam.centerOn(this.camFocusX, this.camFocusY);
      this.skyTile.tilePositionX = cam.scrollX * 0.14;
      this.townTile.tilePositionX = cam.scrollX * 0.35;
      this.drawDrydockOverlay();
      this.drawPlimsollOverlay();
      this.drawOceanWaves();
      this.drawParticles();
      this.syncWindowHandle();
    }
    update(_time, delta) {
      const clampedDt = Math.min(0.05, delta / 1e3);
      this.stepFixed(clampedDt);
    }
    renderSimBlocks(sim) {
      if (sim.hasBuckled && sim.halves.length === 2) {
        let idx = 0;
        for (const h of sim.halves) {
          const cos = Math.cos(h.angle);
          const sin = Math.sin(h.angle);
          for (const b of h.blocks) {
            const sprite = this.blockSprites[idx++];
            if (!sprite) continue;
            const lx = (b.col + 0.5) * CELL_SIZE - h.comLocalX;
            const ly = (b.row + 0.5) * CELL_SIZE - h.comLocalY;
            sprite.setPosition(h.x + lx * cos - ly * sin, h.y + lx * sin + ly * cos);
            sprite.setRotation(h.angle);
          }
        }
        return;
      }
      for (let i = 0; i < sim.blocks.length; i++) {
        const b = sim.blocks[i];
        const sprite = this.blockSprites[i];
        if (!sprite) continue;
        const { wx, wy } = sim.getBlockWorldPos(b);
        sprite.setPosition(wx, wy);
        const localBendAngle = sim.flexAmount * Math.sign(b.col - sim.stats.weakestCol) * -0.06;
        sprite.setRotation(sim.angle + localBendAngle);
      }
    }
    drawDrydockOverlay() {
      this.drydockGfx.clear();
      if (this.phase !== "build") {
        this.ghostSprite.setVisible(false);
        return;
      }
      const w = GRID_COLS * CELL_SIZE;
      const h = GRID_ROWS * CELL_SIZE;
      this.drydockGfx.fillStyle(1321022, 0.24);
      this.drydockGfx.fillRoundedRect(GRID_ORIGIN_X - 6, GRID_ORIGIN_Y - 6, w + 12, h + 12, 10);
      this.drydockGfx.lineStyle(3, 16446172, 0.72);
      this.drydockGfx.strokeRoundedRect(GRID_ORIGIN_X - 6, GRID_ORIGIN_Y - 6, w + 12, h + 12, 10);
      this.drydockGfx.lineStyle(4, 14263361, 0.9);
      const fx = GRID_ORIGIN_X - 6;
      const fy = GRID_ORIGIN_Y - 6;
      const fw = w + 12;
      const fh = h + 12;
      const bLen = 18;
      this.drydockGfx.lineBetween(fx, fy + bLen, fx, fy);
      this.drydockGfx.lineBetween(fx, fy, fx + bLen, fy);
      this.drydockGfx.lineBetween(fx + fw - bLen, fy, fx + fw, fy);
      this.drydockGfx.lineBetween(fx + fw, fy, fx + fw, fy + bLen);
      this.drydockGfx.lineBetween(fx, fy + fh - bLen, fx, fy + fh);
      this.drydockGfx.lineBetween(fx, fy + fh, fx + bLen, fy + fh);
      this.drydockGfx.lineBetween(fx + fw - bLen, fy + fh, fx + fw, fy + fh);
      this.drydockGfx.lineBetween(fx + fw, fy + fh - bLen, fx + fw, fy + fh);
      this.drydockGfx.lineStyle(1.2, 16446172, 0.34);
      for (let c = 1; c < GRID_COLS; c++) {
        const gx = GRID_ORIGIN_X + c * CELL_SIZE;
        this.drydockGfx.lineBetween(gx, GRID_ORIGIN_Y, gx, GRID_ORIGIN_Y + h);
      }
      for (let r = 1; r < GRID_ROWS; r++) {
        const gy = GRID_ORIGIN_Y + r * CELL_SIZE;
        this.drydockGfx.lineBetween(GRID_ORIGIN_X, gy, GRID_ORIGIN_X + w, gy);
      }
      if (this.currentStats && this.currentStats.maxStressRatio > 0.95) {
        const wx = GRID_ORIGIN_X + this.currentStats.weakestCol * CELL_SIZE;
        this.drydockGfx.fillStyle(14698552, 0.22);
        this.drydockGfx.fillRect(wx, GRID_ORIGIN_Y, CELL_SIZE, h);
      }
      if (this.hoverCell) {
        const { col, row } = this.hoverCell;
        const cx = GRID_ORIGIN_X + (col + 0.5) * CELL_SIZE;
        const cy = GRID_ORIGIN_Y + (row + 0.5) * CELL_SIZE;
        const existing = this.grid[row][col];
        const locked = existing === "crate" || existing === "heavy_crate";
        if (!locked && this.selectedTool !== "erase") {
          const mat = MATERIALS[this.selectedTool];
          this.ghostSprite.setTexture(mat.textureKey).setPosition(cx, cy).setDisplaySize(CELL_SIZE, CELL_SIZE).setVisible(true);
        } else {
          this.ghostSprite.setVisible(false);
          this.drydockGfx.lineStyle(3, locked ? 15053123 : 14698552, 0.9);
          this.drydockGfx.strokeRect(
            GRID_ORIGIN_X + col * CELL_SIZE + 2,
            GRID_ORIGIN_Y + row * CELL_SIZE + 2,
            CELL_SIZE - 4,
            CELL_SIZE - 4
          );
        }
      } else {
        this.ghostSprite.setVisible(false);
      }
    }
    drawPlimsollOverlay() {
      this.plimsollGfx.clear();
      const activeSim = this.phase === "sail" || this.phase === "victory" || this.phase === "failed" ? this.sim : this.phase === "title" ? this.titleDemoSim : null;
      if (!activeSim || activeSim.hasBuckled) return;
      const plim = activeSim.getPlimsollWorldPos();
      const color = activeSim.plimsollSubmerged ? 16734799 : 16446172;
      const outline = 1321022;
      this.plimsollGfx.lineStyle(4.5, outline, 0.92);
      this.plimsollGfx.strokeCircle(plim.wx, plim.wy, 10);
      this.plimsollGfx.lineBetween(plim.wx - 22, plim.wy, plim.wx + 22, plim.wy);
      this.plimsollGfx.lineStyle(2.5, color, 1);
      this.plimsollGfx.strokeCircle(plim.wx, plim.wy, 10);
      this.plimsollGfx.lineBetween(plim.wx - 20, plim.wy, plim.wx + 20, plim.wy);
    }
    drawOceanWaves() {
      const level = this.getCurrentLevel();
      const liquid = LIQUIDS[level.liquid];
      const cam = this.cameras.main;
      const leftX = Math.floor((cam.worldView.left - 80) / 24) * 24;
      const rightX = Math.ceil((cam.worldView.right + 80) / 24) * 24;
      const bottomY = WORLD_HEIGHT + 240;
      this.waterBackGfx.clear();
      this.waterBackGfx.fillStyle(liquid.deepColor, 0.88);
      this.waterBackGfx.beginPath();
      this.waterBackGfx.moveTo(leftX, bottomY);
      for (let x = leftX; x <= rightX; x += 24) {
        const y = getWaveHeight(x + 90, this.simTime * 0.85, liquid, WATER_BASE_Y - 6);
        this.waterBackGfx.lineTo(x, y);
      }
      this.waterBackGfx.lineTo(rightX, bottomY);
      this.waterBackGfx.closePath();
      this.waterBackGfx.fillPath();
      this.waterFrontGfx.clear();
      this.waterFrontGfx.fillStyle(liquid.surfaceColor, 0.56);
      this.waterFrontGfx.beginPath();
      this.waterFrontGfx.moveTo(leftX, bottomY);
      for (let x = leftX; x <= rightX; x += 20) {
        const y = getWaveHeight(x, this.simTime, liquid, WATER_BASE_Y + 3);
        this.waterFrontGfx.lineTo(x, y);
      }
      this.waterFrontGfx.lineTo(rightX, bottomY);
      this.waterFrontGfx.closePath();
      this.waterFrontGfx.fillPath();
      this.waterFrontGfx.lineStyle(3.2, liquid.foamColor, 0.85);
      this.waterFrontGfx.beginPath();
      let first = true;
      for (let x = leftX; x <= rightX; x += 20) {
        const y = getWaveHeight(x, this.simTime, liquid, WATER_BASE_Y + 3);
        if (first) {
          this.waterFrontGfx.moveTo(x, y);
          first = false;
        } else {
          this.waterFrontGfx.lineTo(x, y);
        }
      }
      this.waterFrontGfx.strokePath();
    }
    spawnSplash(x, y, count, color) {
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI * (0.15 + Math.random() * 0.7);
        const speed = 60 + Math.random() * 150;
        this.particles.push({
          x: x + (Math.random() - 0.5) * 90,
          y: y + (Math.random() - 0.5) * 14,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0.65 + Math.random() * 0.35,
          maxLife: 1,
          radius: 3 + Math.random() * 4.5,
          color,
          gravity: 340
        });
      }
    }
    spawnCelebrationConfetti(x, y) {
      const colors = [16769126, 3912307, 14702664, 6013163, 16446172];
      for (let i = 0; i < 36; i++) {
        const angle = -Math.PI * (0.1 + Math.random() * 0.8);
        const speed = 90 + Math.random() * 190;
        this.particles.push({
          x: x + (Math.random() - 0.5) * 80,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1.4 + Math.random() * 0.6,
          maxLife: 2,
          radius: 4 + Math.random() * 3,
          color: colors[i % colors.length],
          gravity: 210
        });
      }
    }
    drawParticles() {
      this.vfxGfx.clear();
      for (const p of this.particles) {
        const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
        this.vfxGfx.fillStyle(p.color, alpha);
        this.vfxGfx.fillCircle(p.x, p.y, p.radius);
      }
    }
    computeMedal(level, stats, timeSec) {
      if (stats.cost <= level.goldBudget && timeSec <= level.goldTimeSec) {
        return "gold";
      }
      if (stats.cost <= level.silverBudget) {
        return "silver";
      }
      return "bronze";
    }
    recordMedal(levelId, medal) {
      const rank = { none: 0, bronze: 1, silver: 2, gold: 3 };
      const prev = this.saveData.medals[levelId] ?? "none";
      if (rank[medal] > rank[prev]) {
        this.saveData.medals[levelId] = medal;
      }
      if (levelId + 1 <= LEVELS.length && this.saveData.unlockedLevel < levelId + 1) {
        this.saveData.unlockedLevel = levelId + 1;
      }
      this.hud.setMedals(this.saveData.medals);
      persistSaveData(this.saveData);
    }
    computeScore() {
      let score = 0;
      for (const m of Object.values(this.saveData.medals)) {
        if (m === "gold") score += 300;
        else if (m === "silver") score += 200;
        else if (m === "bronze") score += 100;
      }
      return score;
    }
    syncWindowHandle() {
      if (!window.game) return;
      const level = this.getCurrentLevel();
      const liquid = LIQUIDS[level.liquid];
      const deliveryX = this.getDeliveryWorldX();
      const startX = GRID_ORIGIN_X + GRID_COLS * CELL_SIZE * 0.5;
      const progress = this.sim ? import_phaser.default.Math.Clamp((this.sim.x - startX) / Math.max(1, deliveryX - startX), 0, 1) : 0;
      window.game.state = {
        screen: this.phase === "title" ? "title" : this.phase === "failed" ? "gameover" : "playing",
        phase: this.phase,
        level: level.id,
        score: this.computeScore(),
        lives: this.phase === "failed" ? 0 : 1,
        avgDensity: Number((this.sim?.stats.avgDensity ?? this.currentStats?.avgDensity ?? 0).toFixed(3)),
        liquidDensity: liquid.density,
        cost: this.sim?.stats.cost ?? this.currentStats?.cost ?? 0,
        sailProgress: Number(progress.toFixed(3)),
        player: {
          x: Math.round(this.sim?.x ?? this.harborMaster?.x ?? 0),
          y: Math.round(this.sim?.y ?? this.harborMaster?.y ?? 0)
        }
      };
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
    try {
      if (document.fonts?.ready) {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]);
      }
    } catch {
    }
    const scene = new ShipyardScene();
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#88c5de",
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
      scene: [scene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    window.game = {
      state: {
        screen: "title",
        phase: "title",
        level: 1,
        score: 0,
        lives: 1,
        avgDensity: 0,
        liquidDensity: 1,
        cost: 0,
        sailProgress: 0,
        player: { x: 0, y: 0 }
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepFixed(dt);
        }
      },
      pause() {
        game.scene.pause("ShipyardScene");
      },
      resume() {
        game.scene.resume("ShipyardScene");
      },
      startLevel(levelId) {
        scene.loadLevel(levelId, true);
      },
      launchBarge() {
        scene.launchBarge();
      },
      resetToDrydock() {
        scene.resetToDrydock();
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXZDVUVwai9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvU2hpcHlhcmRTY2VuZS50cyIsICIuLi9zcmMvYXVkaW8vc291bmRNYW5hZ2VyLnRzIiwgIi4uL3NyYy9kYXRhL2xldmVscy50cyIsICIuLi9zcmMvZGF0YS9tYXRlcmlhbHMudHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9zaW0vYmFyZ2VQaHlzaWNzLnRzIiwgIi4uL3NyYy91aS9odWRDb250cm9sbGVyLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFNoaXB5YXJkU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9TaGlweWFyZFNjZW5lJztcblxuZnVuY3Rpb24gZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWU6IFBoYXNlci5HYW1lKTogdm9pZCB7XG4gIGNvbnN0IG5vZGVzID0gKGdhbWUucmVuZGVyZXIgYXMgYW55KT8ucmVuZGVyTm9kZXM7XG4gIGNvbnN0IHN1Ym1pdHRlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1N1Ym1pdHRlclRpbGVTcHJpdGUnKTtcbiAgY29uc3QgdGV4dHVyZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdUZXh0dXJlclRpbGVTcHJpdGUnKTtcbiAgaWYgKCFzdWJtaXR0ZXIgfHwgIXRleHR1cmVyIHx8IHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQpIHJldHVybjtcbiAgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCA9IHRydWU7XG4gIGNvbnN0IG9yaWdSdW4gPSB0ZXh0dXJlci5ydW47XG4gIHRleHR1cmVyLnJ1biA9IGZ1bmN0aW9uICh0aGlzOiBhbnksIGN0eDogYW55LCBnbzogYW55LCBlbDogYW55KSB7XG4gICAgb3JpZ1J1bi5jYWxsKHRoaXMsIGN0eCwgZ28sIGVsKTtcbiAgICBjb25zdCBmID0gdGhpcy5mcmFtZTtcbiAgICBjb25zdCBnbFRleCA9IGY/LnNvdXJjZT8uZ2xUZXh0dXJlO1xuICAgIGNvbnN0IGh3UmVwZWF0ID1cbiAgICAgICFnby5pc0Nyb3BwZWQgJiZcbiAgICAgIGdsVGV4Py53cmFwUyA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZ2xUZXg/LndyYXBUID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBmLnUwID09PSAwICYmXG4gICAgICBmLnYwID09PSAxICYmXG4gICAgICBmLnUxID09PSAxICYmXG4gICAgICBmLnYxID09PSAwO1xuICAgIHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucy53cmFwRnJhbWUgPSAhaHdSZXBlYXQ7XG4gICAgaWYgKGh3UmVwZWF0KSB7XG4gICAgICBjb25zdCBxID0gdGhpcy51dk1hdHJpeC5xdWFkO1xuICAgICAgcVsxXSA9IDEgLSBxWzFdO1xuICAgICAgcVszXSA9IDEgLSBxWzNdO1xuICAgICAgcVs1XSA9IDEgLSBxWzVdO1xuICAgICAgcVs3XSA9IDEgLSBxWzddO1xuICAgIH1cbiAgfTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgdHJ5IHtcbiAgICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgICBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgICAgbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgNjAwKSksXG4gICAgICBdKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIENvbnRpbnVlIGV2ZW4gaWYgZm9udHMgQVBJIGlzIHVuYXZhaWxhYmxlXG4gIH1cblxuICBjb25zdCBzY2VuZSA9IG5ldyBTaGlweWFyZFNjZW5lKCk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjODhjNWRlJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIGNhbGxiYWNrczoge1xuICAgICAgcG9zdEJvb3Q6IGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdCxcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgLy8gUmVnaXN0ZXIgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBsYXl0ZXN0aW5nIGFuZCBpbnNwZWN0aW9uXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIHN0YXRlOiB7XG4gICAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgICBwaGFzZTogJ3RpdGxlJyxcbiAgICAgIGxldmVsOiAxLFxuICAgICAgc2NvcmU6IDAsXG4gICAgICBsaXZlczogMSxcbiAgICAgIGF2Z0RlbnNpdHk6IDAsXG4gICAgICBsaXF1aWREZW5zaXR5OiAxLjAsXG4gICAgICBjb3N0OiAwLFxuICAgICAgc2FpbFByb2dyZXNzOiAwLFxuICAgICAgcGxheWVyOiB7IHg6IDAsIHk6IDAgfSxcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNjZW5lLnN0ZXBGaXhlZChkdCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpOiB2b2lkIHtcbiAgICAgIGdhbWUuc2NlbmUucGF1c2UoJ1NoaXB5YXJkU2NlbmUnKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpOiB2b2lkIHtcbiAgICAgIGdhbWUuc2NlbmUucmVzdW1lKCdTaGlweWFyZFNjZW5lJyk7XG4gICAgfSxcbiAgICBzdGFydExldmVsKGxldmVsSWQ6IG51bWJlcik6IHZvaWQge1xuICAgICAgc2NlbmUubG9hZExldmVsKGxldmVsSWQsIHRydWUpO1xuICAgIH0sXG4gICAgbGF1bmNoQmFyZ2UoKTogdm9pZCB7XG4gICAgICBzY2VuZS5sYXVuY2hCYXJnZSgpO1xuICAgIH0sXG4gICAgcmVzZXRUb0RyeWRvY2soKTogdm9pZCB7XG4gICAgICBzY2VuZS5yZXNldFRvRHJ5ZG9jaygpO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFNvdW5kTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvL3NvdW5kTWFuYWdlcic7XG5pbXBvcnQgeyBHUklEX0NPTFMsIEdSSURfUk9XUywgTEVWRUxTIH0gZnJvbSAnLi4vZGF0YS9sZXZlbHMnO1xuaW1wb3J0IHsgTElRVUlEUywgTUFURVJJQUxTIH0gZnJvbSAnLi4vZGF0YS9tYXRlcmlhbHMnO1xuaW1wb3J0IHsgREVGQVVMVF9TQVZFLCBsb2FkU2F2ZURhdGEsIHBlcnNpc3RTYXZlRGF0YSwgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7XG4gIGFuYWx5emVCYXJnZSxcbiAgQmFyZ2VTaW11bGF0aW9uLFxuICBnZXRXYXZlSGVpZ2h0LFxuICBHcmlkQ2VsbCxcbn0gZnJvbSAnLi4vc2ltL2JhcmdlUGh5c2ljcyc7XG5pbXBvcnQge1xuICBCYXJnZVN0YXRzLFxuICBCdWlsZGFibGVNYXRlcmlhbElkLFxuICBHYW1lUGhhc2UsXG4gIExldmVsRGVmLFxuICBNZWRhbFRpZXIsXG4gIFNhdmVEYXRhLFxuICBUb29sSWQsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuLi91aS9odWRDb250cm9sbGVyJztcblxuY29uc3QgQ0VMTF9TSVpFID0gNDg7XG5jb25zdCBHUklEX09SSUdJTl9YID0gMjgwO1xuY29uc3QgR1JJRF9PUklHSU5fWSA9IDIzMDtcbmNvbnN0IFdBVEVSX0JBU0VfWSA9IDUwNTtcbmNvbnN0IFdPUkxEX0hFSUdIVCA9IDc2MDtcblxuaW50ZXJmYWNlIFdhdGVyUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBncmF2aXR5OiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTZWFndWxsQWN0b3Ige1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgYmFzZVk6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFNoaXB5YXJkU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNvdW5kTWdyITogU291bmRNYW5hZ2VyO1xuICBwcml2YXRlIGh1ZCE6IEh1ZENvbnRyb2xsZXI7XG5cbiAgcHJpdmF0ZSBzYXZlRGF0YTogU2F2ZURhdGEgPSB7IC4uLkRFRkFVTFRfU0FWRSwgbWVkYWxzOiB7fSB9O1xuICBwcml2YXRlIHVuc3Vic2NyaWJlQXV0b1NhdmU6ICgpID0+IHZvaWQgPSAoKSA9PiB7fTtcblxuICBwcml2YXRlIHBoYXNlOiBHYW1lUGhhc2UgPSAndGl0bGUnO1xuICBwcml2YXRlIGxldmVsSW5kZXggPSAwO1xuICBwcml2YXRlIHNlbGVjdGVkVG9vbDogVG9vbElkID0gJ3dvb2QnO1xuICBwcml2YXRlIGdyaWQ6IEdyaWRDZWxsW11bXSA9IFtdO1xuICBwcml2YXRlIGN1cnJlbnRTdGF0cyE6IEJhcmdlU3RhdHM7XG5cbiAgcHJpdmF0ZSBzaW06IEJhcmdlU2ltdWxhdGlvbiB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNpbVRpbWUgPSAwO1xuICBwcml2YXRlIGtleWJvYXJkVGhyb3R0bGUgPSAwO1xuICBwcml2YXRlIHVpVGhyb3R0bGUgPSAwO1xuICBwcml2YXRlIGdhbWVwYWRUaHJvdHRsZSA9IDA7XG4gIHByaXZhdGUgaXNQYWludGluZyA9IGZhbHNlO1xuICBwcml2YXRlIHBhaW50TW9kZTogJ3BsYWNlJyB8ICdlcmFzZScgPSAncGxhY2UnO1xuICBwcml2YXRlIGxhc3RQYWludGVkQ2VsbCA9ICcnO1xuICBwcml2YXRlIGhvdmVyQ2VsbDogeyBjb2w6IG51bWJlcjsgcm93OiBudW1iZXIgfSB8IG51bGwgPSBudWxsO1xuXG4gIC8vIFdvcmxkIGRpc3BsYXkgb2JqZWN0c1xuICBwcml2YXRlIHNreVRpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSB0b3duVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIGd1bGxzOiBTZWFndWxsQWN0b3JbXSA9IFtdO1xuICBwcml2YXRlIGxlZnREb2NrITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHJpZ2h0RG9jayE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBjcmFuZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBoYXJib3JNYXN0ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZGVsaXZlcnlGbGFnR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgd2F0ZXJCYWNrR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHdhdGVyRnJvbnRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZHJ5ZG9ja0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwbGltc29sbEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB2ZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgLy8gRHluYW1pYyBibG9jayBzcHJpdGVzIGZvciBidWlsZCAmIHNhaWxcbiAgcHJpdmF0ZSBibG9ja1Nwcml0ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgZ2hvc3RTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcGFydGljbGVzOiBXYXRlclBhcnRpY2xlW10gPSBbXTtcblxuICAvLyBLZXlib2FyZFxuICBwcml2YXRlIGN1cnNvcnM/OiBQaGFzZXIuVHlwZXMuSW5wdXQuS2V5Ym9hcmQuQ3Vyc29yS2V5cztcbiAgcHJpdmF0ZSBrZXlBPzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlEPzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlTcGFjZT86IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUga2V5RW50ZXI/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleVI/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuXG4gIC8vIERlbW8gYmFyZ2UgZm9yIGxpdmUgdGl0bGUgc2NyZWVuIGFuaW1hdGlvblxuICBwcml2YXRlIHRpdGxlRGVtb1NpbTogQmFyZ2VTaW11bGF0aW9uIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gQ2FtZXJhIHNtb290aGluZ1xuICBwcml2YXRlIGNhbUZvY3VzWCA9IDQ2MDtcbiAgcHJpdmF0ZSBjYW1Gb2N1c1kgPSAzOTU7XG5cbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBmYWlsTW9kYWxUaW1lciA9IDA7XG4gIHByaXZhdGUgdmljdG9yeU1vZGFsVGltZXIgPSAwO1xuICBwcml2YXRlIG1vZGFsU2hvd25Gb3JSdW4gPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcignU2hpcHlhcmRTY2VuZScpO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdoYXJib3Jfc2t5JywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9oYXJib3Jfc2t5LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnaGFyYm9yX3Rvd24nLCAnYXNzZXRzL2JhY2tncm91bmRzL2hhcmJvcl90b3duLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnaGFyYm9yX21hc3RlcicsICdhc3NldHMvc3ByaXRlcy9oYXJib3JfbWFzdGVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZG9ja19waWVyJywgJ2Fzc2V0cy9zcHJpdGVzL2RvY2tfcGllci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2hhcmJvcl9jcmFuZScsICdhc3NldHMvc3ByaXRlcy9oYXJib3JfY3JhbmUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzZWFndWxsJywgJ2Fzc2V0cy9zcHJpdGVzL3NlYWd1bGwucG5nJyk7XG5cbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Jsb2NrX2NvcmsnLCAnYXNzZXRzL3Nwcml0ZXMvYmxvY2tfY29yay5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Jsb2NrX3dvb2QnLCAnYXNzZXRzL3Nwcml0ZXMvYmxvY2tfd29vZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Jsb2NrX2FsdW1pbnVtJywgJ2Fzc2V0cy9zcHJpdGVzL2Jsb2NrX2FsdW1pbnVtLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmxvY2tfc3RlZWwnLCAnYXNzZXRzL3Nwcml0ZXMvYmxvY2tfc3RlZWwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdibG9ja19iYWxsYXN0JywgJ2Fzc2V0cy9zcHJpdGVzL2Jsb2NrX2JhbGxhc3QucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdibG9ja19jcmF0ZScsICdhc3NldHMvc3ByaXRlcy9ibG9ja19jcmF0ZS5wbmcnKTtcblxuICAgIHRoaXMubG9hZC5hdWRpbygnaGFyYm9yX3RoZW1lJywgJ2Fzc2V0cy9hdWRpby9oYXJib3JfdGhlbWUubXAzJyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdibG9ja19wbGFjZScsICdhc3NldHMvYXVkaW8vYmxvY2tfcGxhY2Uud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdibG9ja19yZW1vdmUnLCAnYXNzZXRzL2F1ZGlvL2Jsb2NrX3JlbW92ZS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NwbGFzaCcsICdhc3NldHMvYXVkaW8vc3BsYXNoLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnY3JlYWsnLCAnYXNzZXRzL2F1ZGlvL2NyZWFrLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc25hcCcsICdhc3NldHMvYXVkaW8vc25hcC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ2hvcm4nLCAnYXNzZXRzL2F1ZGlvL2hvcm4ud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdtZWRhbCcsICdhc3NldHMvYXVkaW8vbWVkYWwud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzaW5rJywgJ2Fzc2V0cy9hdWRpby9zaW5rLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygndWlfY2xpY2snLCAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBoYXNlID0gJ3RpdGxlJztcbiAgICB0aGlzLnNpbSA9IG51bGw7XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLmJsb2NrU3ByaXRlcyA9IFtdO1xuICAgIHRoaXMuZ3VsbHMgPSBbXTtcbiAgICB0aGlzLm1vZGFsU2hvd25Gb3JSdW4gPSBmYWxzZTtcbiAgICB0aGlzLmZhaWxNb2RhbFRpbWVyID0gMDtcbiAgICB0aGlzLnZpY3RvcnlNb2RhbFRpbWVyID0gMDtcblxuICAgIHRoaXMuaW5wdXQubW91c2U/LmRpc2FibGVDb250ZXh0TWVudSgpO1xuXG4gICAgdGhpcy5zb3VuZE1nciA9IG5ldyBTb3VuZE1hbmFnZXIodGhpcywgZmFsc2UpO1xuICAgIHRoaXMuaHVkID0gbmV3IEh1ZENvbnRyb2xsZXIoe1xuICAgICAgb25TdGFydEdhbWU6ICgpID0+IHRoaXMuZW50ZXJCdWlsZFBoYXNlKCksXG4gICAgICBvblNlbGVjdFRvb2w6ICh0b29sKSA9PiB0aGlzLnNlbGVjdFRvb2wodG9vbCksXG4gICAgICBvbkxhdW5jaE9yUmVzZXQ6ICgpID0+IHRoaXMuaGFuZGxlTGF1bmNoT3JSZXNldCgpLFxuICAgICAgb25DbGVhckh1bGw6ICgpID0+IHRoaXMuY2xlYXJIdWxsQmxvY2tzKCksXG4gICAgICBvblRvZ2dsZU11dGU6ICgpID0+IHRoaXMudG9nZ2xlTXV0ZSgpLFxuICAgICAgb25TZWxlY3RMZXZlbDogKGxldmVsSWQpID0+IHRoaXMubG9hZExldmVsKGxldmVsSWQsIHRydWUpLFxuICAgICAgb25OZXh0TGV2ZWw6ICgpID0+IHRoaXMuYWR2YW5jZUxldmVsKCksXG4gICAgICBvblRocm90dGxlQ2hhbmdlOiAoZGlyKSA9PiB7XG4gICAgICAgIHRoaXMudWlUaHJvdHRsZSA9IGRpcjtcbiAgICAgIH0sXG4gICAgfSk7XG5cbiAgICB0aGlzLmNyZWF0ZVdvcmxkVmlzdWFscygpO1xuICAgIHRoaXMuc2V0dXBJbnB1dHMoKTtcbiAgICB0aGlzLmxvYWRMZXZlbCgxLCBmYWxzZSk7XG4gICAgdGhpcy5jcmVhdGVUaXRsZURlbW9CYXJnZSgpO1xuICAgIHRoaXMuaHVkLnNldFBoYXNlKCd0aXRsZScsIHRoaXMuZ2V0Q3VycmVudExldmVsKCkpO1xuICAgIHRoaXMuaHVkLnNldEFjdGl2ZVRvb2wodGhpcy5zZWxlY3RlZFRvb2wpO1xuXG4gICAgdGhpcy5sYXlvdXRWaWV3cG9ydCgpO1xuICAgIHRoaXMucmVzaXplSGFuZGxlciA9ICgpID0+IHRoaXMubGF5b3V0Vmlld3BvcnQoKTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuXG4gICAgLy8gSHlkcmF0ZSBzYXZlZCBwcm9ncmVzcyBhc3luY2hyb25vdXNseSB3aXRob3V0IGJsb2NraW5nIGJvb3RcbiAgICB2b2lkIGxvYWRTYXZlRGF0YShMRVZFTFMubGVuZ3RoKS50aGVuKChsb2FkZWQpID0+IHtcbiAgICAgIHRoaXMuc2F2ZURhdGEgPSBsb2FkZWQ7XG4gICAgICB0aGlzLnNvdW5kTWdyLnNldE11dGVkKGxvYWRlZC5tdXRlZCk7XG4gICAgICB0aGlzLmh1ZC5zZXRNdXRlZChsb2FkZWQubXV0ZWQpO1xuICAgICAgdGhpcy5odWQuc2V0TWVkYWxzKGxvYWRlZC5tZWRhbHMpO1xuICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICd0aXRsZScpIHtcbiAgICAgICAgdGhpcy5sZXZlbEluZGV4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oTEVWRUxTLmxlbmd0aCAtIDEsIGxvYWRlZC5jdXJyZW50TGV2ZWwgLSAxKSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUgPSByZWdpc3RlckF1dG9TYXZlKCgpID0+IHRoaXMuc2F2ZURhdGEpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlKCk7XG4gICAgICB0aGlzLnNvdW5kTWdyLmRlc3Ryb3koKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVXb3JsZFZpc3VhbHMoKTogdm9pZCB7XG4gICAgLy8gMS4gU2VhbWxlc3MgcGFyYWxsYXggaGFyYm9yIHNreSAmIGRpc3RhbnQgdG93biAoZXh0ZW5kZWQgbGVmdCBvZiB4PTAgZm9yIHVsdHJhLXdpZGUgdmlld3BvcnRzKVxuICAgIHRoaXMuc2t5VGlsZSA9IHRoaXMuYWRkXG4gICAgICAudGlsZVNwcml0ZSgtNjAwLCAtMTIwLCAzNDAwLCA4NjAsICdoYXJib3Jfc2t5JylcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXRUaWxlU2NhbGUoMC42OCwgMC42OClcbiAgICAgIC5zZXRTY3JvbGxGYWN0b3IoMC4xMiwgMC4yKVxuICAgICAgLnNldERlcHRoKDApO1xuXG4gICAgdGhpcy50b3duVGlsZSA9IHRoaXMuYWRkXG4gICAgICAudGlsZVNwcml0ZSgtNjAwLCAxNzgsIDM0MDAsIDM0NSwgJ2hhcmJvcl90b3duJylcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXRUaWxlU2NhbGUoMC4zNSwgMC4zNSlcbiAgICAgIC5zZXRTY3JvbGxGYWN0b3IoMC4zMiwgMC4zNSlcbiAgICAgIC5zZXRUaW50KDB4ZGJlOGYyKVxuICAgICAgLnNldEFscGhhKDAuODYpXG4gICAgICAuc2V0RGVwdGgoMSk7XG5cbiAgICAvLyBHbGlkaW5nIHNlYWd1bGxzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0OyBpKyspIHtcbiAgICAgIGNvbnN0IGd1bGwgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoMjUwICsgaSAqIDQyMCwgMTE1ICsgKGkgJSAyKSAqIDUyLCAnc2VhZ3VsbCcpXG4gICAgICAgIC5zZXRTY2FsZSgwLjI0ICsgKGkgJSAyKSAqIDAuMDUpXG4gICAgICAgIC5zZXREZXB0aCgyKVxuICAgICAgICAuc2V0QWxwaGEoMC45Mik7XG4gICAgICB0aGlzLmd1bGxzLnB1c2goe1xuICAgICAgICBzcHJpdGU6IGd1bGwsXG4gICAgICAgIHNwZWVkOiAyNiArIGkgKiA3LFxuICAgICAgICBiYXNlWTogZ3VsbC55LFxuICAgICAgICBwaGFzZTogaSAqIDEuNyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIEJhY2sgb2NlYW4gd2F2ZSBsYXllclxuICAgIHRoaXMud2F0ZXJCYWNrR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzKTtcblxuICAgIC8vIExlZnQgc2hpcHlhcmQgZG9jayAoZGVjayBzdXJmYWNlIHNpdHMgY2xlYW5seSBhdCB5IFx1MjI0OCA0NzYsIGFib3ZlIFdBVEVSX0JBU0VfWSA9IDUwNSlcbiAgICB0aGlzLmxlZnREb2NrID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgxMzIsIDQ4OCwgJ2RvY2tfcGllcicpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC42KVxuICAgICAgLnNldFNjYWxlKDAuNzIpXG4gICAgICAuc2V0RGVwdGgoNCk7XG5cbiAgICAvLyBMZWZ0IHNoaXB5YXJkIGNyYW5lIG1vdW50ZWQgc29saWRseSBvbiB0aGUgcmlnaHQgaGFsZiBvZiB0aGUgZG9ja1xuICAgIHRoaXMuY3JhbmUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDIwNCwgNDc2LCAnaGFyYm9yX2NyYW5lJylcbiAgICAgIC5zZXRPcmlnaW4oMC4zNSwgMC45NilcbiAgICAgIC5zZXRTY2FsZSgwLjY0KVxuICAgICAgLnNldERlcHRoKDUpO1xuXG4gICAgLy8gQ2hlZXJmdWwgSGFyYm9yIE1hc3RlciBzdGFuZGluZyBzb2xpZGx5IG9uIHRoZSB3b29kZW4gZG9jayBwbGFua3NcbiAgICB0aGlzLmhhcmJvck1hc3RlciA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoOTYsIDQ3NCwgJ2hhcmJvcl9tYXN0ZXInKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAuc2V0U2NhbGUoMC4zMylcbiAgICAgIC5zZXREZXB0aCg2KTtcblxuICAgIC8vIFJpZ2h0IGRlbGl2ZXJ5IGRvY2tcbiAgICB0aGlzLnJpZ2h0RG9jayA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMTYwMCwgNDg4LCAnZG9ja19waWVyJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjYpXG4gICAgICAuc2V0U2NhbGUoMC43MilcbiAgICAgIC5zZXREZXB0aCg0KTtcblxuICAgIHRoaXMuZGVsaXZlcnlGbGFnR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg2KTtcblxuICAgIC8vIERyeWRvY2sgYmx1ZXByaW50IGdyaWQgb3ZlcmxheVxuICAgIHRoaXMuZHJ5ZG9ja0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNyk7XG5cbiAgICAvLyBHaG9zdCBwbGFjZW1lbnQgcHJldmlld1xuICAgIHRoaXMuZ2hvc3RTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdibG9ja193b29kJylcbiAgICAgIC5zZXREaXNwbGF5U2l6ZShDRUxMX1NJWkUsIENFTExfU0laRSlcbiAgICAgIC5zZXRBbHBoYSgwLjUyKVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpXG4gICAgICAuc2V0RGVwdGgoMTIpO1xuXG4gICAgLy8gUGxpbXNvbGwgd2F0ZXJsaW5lIG92ZXJsYXkgb24gYmFyZ2VcbiAgICB0aGlzLnBsaW1zb2xsR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNCk7XG5cbiAgICAvLyBGb3JlZ3JvdW5kIHRyYW5zbHVjZW50IG9jZWFuIHdhdmUgY3Jlc3QgbGF5ZXIgKGdpdmVzIHJlYWwgc3VibWVyZ2VkIGRlcHRoISlcbiAgICB0aGlzLndhdGVyRnJvbnRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE2KTtcblxuICAgIC8vIFdhdGVyIHNwbGFzaCwgYnViYmxlLCBzcGxpbnRlciwgYW5kIGNvbmZldHRpIHBhcnRpY2xlc1xuICAgIHRoaXMudmZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxOCk7XG4gIH1cblxuICBwcml2YXRlIHNldHVwSW5wdXRzKCk6IHZvaWQge1xuICAgIGNvbnN0IGtiID0gdGhpcy5pbnB1dC5rZXlib2FyZDtcbiAgICBpZiAoa2IpIHtcbiAgICAgIHRoaXMuY3Vyc29ycyA9IGtiLmNyZWF0ZUN1cnNvcktleXMoKTtcbiAgICAgIHRoaXMua2V5QSA9IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuQSk7XG4gICAgICB0aGlzLmtleUQgPSBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkQpO1xuICAgICAgdGhpcy5rZXlTcGFjZSA9IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuU1BBQ0UpO1xuICAgICAgdGhpcy5rZXlFbnRlciA9IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRU5URVIpO1xuICAgICAgdGhpcy5rZXlSID0ga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5SKTtcblxuICAgICAgdGhpcy5rZXlTcGFjZS5vbignZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICd0aXRsZScpIHtcbiAgICAgICAgICB0aGlzLmVudGVyQnVpbGRQaGFzZSgpO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdidWlsZCcpIHtcbiAgICAgICAgICB0aGlzLmxhdW5jaEJhcmdlKCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgICAgdGhpcy5rZXlFbnRlci5vbignZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICd0aXRsZScpIHtcbiAgICAgICAgICB0aGlzLmVudGVyQnVpbGRQaGFzZSgpO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdidWlsZCcpIHtcbiAgICAgICAgICB0aGlzLmxhdW5jaEJhcmdlKCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgICAgdGhpcy5rZXlSLm9uKCdkb3duJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3NhaWwnIHx8IHRoaXMucGhhc2UgPT09ICdmYWlsZWQnIHx8IHRoaXMucGhhc2UgPT09ICd2aWN0b3J5Jykge1xuICAgICAgICAgIHRoaXMucmVzZXRUb0RyeWRvY2soKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHRoaXMuc291bmRNZ3IudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGlmICh0aGlzLnBoYXNlICE9PSAnYnVpbGQnKSByZXR1cm47XG4gICAgICBjb25zdCBjZWxsID0gdGhpcy5wb2ludGVyVG9HcmlkQ2VsbChwb2ludGVyKTtcbiAgICAgIGlmICghY2VsbCkgcmV0dXJuO1xuXG4gICAgICB0aGlzLmlzUGFpbnRpbmcgPSB0cnVlO1xuICAgICAgdGhpcy5wYWludE1vZGUgPSBwb2ludGVyLnJpZ2h0QnV0dG9uRG93bigpIHx8IHRoaXMuc2VsZWN0ZWRUb29sID09PSAnZXJhc2UnID8gJ2VyYXNlJyA6ICdwbGFjZSc7XG4gICAgICB0aGlzLmxhc3RQYWludGVkQ2VsbCA9ICcnO1xuICAgICAgdGhpcy5hcHBseUdyaWRFZGl0KGNlbGwuY29sLCBjZWxsLnJvdywgdGhpcy5wYWludE1vZGUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnBoYXNlICE9PSAnYnVpbGQnKSB7XG4gICAgICAgIHRoaXMuaG92ZXJDZWxsID0gbnVsbDtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3QgY2VsbCA9IHRoaXMucG9pbnRlclRvR3JpZENlbGwocG9pbnRlcik7XG4gICAgICB0aGlzLmhvdmVyQ2VsbCA9IGNlbGw7XG4gICAgICBpZiAodGhpcy5pc1BhaW50aW5nICYmIGNlbGwpIHtcbiAgICAgICAgdGhpcy5hcHBseUdyaWRFZGl0KGNlbGwuY29sLCBjZWxsLnJvdywgdGhpcy5wYWludE1vZGUpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgdGhpcy5pc1BhaW50aW5nID0gZmFsc2U7XG4gICAgICB0aGlzLmxhc3RQYWludGVkQ2VsbCA9ICcnO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2ludGVyVG9HcmlkQ2VsbChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcik6IHsgY29sOiBudW1iZXI7IHJvdzogbnVtYmVyIH0gfCBudWxsIHtcbiAgICBjb25zdCB3cCA9IHRoaXMuY2FtZXJhcy5tYWluLmdldFdvcmxkUG9pbnQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgIGNvbnN0IGNvbCA9IE1hdGguZmxvb3IoKHdwLnggLSBHUklEX09SSUdJTl9YKSAvIENFTExfU0laRSk7XG4gICAgY29uc3Qgcm93ID0gTWF0aC5mbG9vcigod3AueSAtIEdSSURfT1JJR0lOX1kpIC8gQ0VMTF9TSVpFKTtcbiAgICBpZiAoY29sIDwgMCB8fCBjb2wgPj0gR1JJRF9DT0xTIHx8IHJvdyA8IDAgfHwgcm93ID49IEdSSURfUk9XUykgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHsgY29sLCByb3cgfTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlHcmlkRWRpdChjb2w6IG51bWJlciwgcm93OiBudW1iZXIsIG1vZGU6ICdwbGFjZScgfCAnZXJhc2UnKTogdm9pZCB7XG4gICAgY29uc3Qga2V5ID0gYCR7Y29sfSwke3Jvd31gO1xuICAgIGlmIChrZXkgPT09IHRoaXMubGFzdFBhaW50ZWRDZWxsKSByZXR1cm47XG4gICAgdGhpcy5sYXN0UGFpbnRlZENlbGwgPSBrZXk7XG5cbiAgICBjb25zdCBleGlzdGluZyA9IHRoaXMuZ3JpZFtyb3ddW2NvbF07XG4gICAgLy8gUmVxdWlyZWQgY2FyZ28gY3JhdGVzIGFyZSBsb2NrZWRcbiAgICBpZiAoZXhpc3RpbmcgPT09ICdjcmF0ZScgfHwgZXhpc3RpbmcgPT09ICdoZWF2eV9jcmF0ZScpIHJldHVybjtcblxuICAgIGlmIChtb2RlID09PSAnZXJhc2UnKSB7XG4gICAgICBpZiAoZXhpc3RpbmcpIHtcbiAgICAgICAgdGhpcy5ncmlkW3Jvd11bY29sXSA9IG51bGw7XG4gICAgICAgIHRoaXMuc291bmRNZ3IucGxheSgnYmxvY2tfcmVtb3ZlJywgMC41NSwgMC45NSArIE1hdGgucmFuZG9tKCkgKiAwLjEpO1xuICAgICAgICB0aGlzLnJlZnJlc2hCdWlsZERpc3BsYXkoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zZWxlY3RlZFRvb2wgPT09ICdlcmFzZScpIHJldHVybjtcbiAgICBjb25zdCBtYXRJZDogQnVpbGRhYmxlTWF0ZXJpYWxJZCA9IHRoaXMuc2VsZWN0ZWRUb29sO1xuICAgIGlmIChleGlzdGluZyAhPT0gbWF0SWQpIHtcbiAgICAgIHRoaXMuZ3JpZFtyb3ddW2NvbF0gPSBtYXRJZDtcbiAgICAgIHRoaXMuc291bmRNZ3IucGxheSgnYmxvY2tfcGxhY2UnLCAwLjYsIDAuOTIgKyBNYXRoLnJhbmRvbSgpICogMC4xNCk7XG4gICAgICB0aGlzLnJlZnJlc2hCdWlsZERpc3BsYXkoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldEN1cnJlbnRMZXZlbCgpOiBMZXZlbERlZiB7XG4gICAgcmV0dXJuIExFVkVMU1t0aGlzLmxldmVsSW5kZXhdID8/IExFVkVMU1swXTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0RGVsaXZlcnlXb3JsZFgoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gR1JJRF9PUklHSU5fWCArIChHUklEX0NPTFMgKiBDRUxMX1NJWkUpICogMC41ICsgdGhpcy5nZXRDdXJyZW50TGV2ZWwoKS5oYXJib3JMZW5ndGg7XG4gIH1cblxuICBwdWJsaWMgbG9hZExldmVsKGxldmVsSWQ6IG51bWJlciwgZW50ZXJCdWlsZCA9IHRydWUpOiB2b2lkIHtcbiAgICB0aGlzLmxldmVsSW5kZXggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihMRVZFTFMubGVuZ3RoIC0gMSwgbGV2ZWxJZCAtIDEpKTtcbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG5cbiAgICB0aGlzLmdyaWQgPSBBcnJheS5mcm9tKHsgbGVuZ3RoOiBHUklEX1JPV1MgfSwgKCkgPT5cbiAgICAgIEFycmF5LmZyb20oeyBsZW5ndGg6IEdSSURfQ09MUyB9LCAoKSA9PiBudWxsIGFzIEdyaWRDZWxsKVxuICAgICk7XG5cbiAgICBmb3IgKGNvbnN0IGMgb2YgbGV2ZWwuY3JhdGVzKSB7XG4gICAgICB0aGlzLmdyaWRbYy5yb3ddW2MuY29sXSA9IGMuaGVhdnkgPyAnaGVhdnlfY3JhdGUnIDogJ2NyYXRlJztcbiAgICB9XG4gICAgaWYgKGxldmVsLnN0YXJ0ZXJCbG9ja3MpIHtcbiAgICAgIGZvciAoY29uc3QgYiBvZiBsZXZlbC5zdGFydGVyQmxvY2tzKSB7XG4gICAgICAgIGlmICghdGhpcy5ncmlkW2Iucm93XVtiLmNvbF0pIHtcbiAgICAgICAgICB0aGlzLmdyaWRbYi5yb3ddW2IuY29sXSA9IGIubWF0ZXJpYWw7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBkZWxpdmVyeVggPSB0aGlzLmdldERlbGl2ZXJ5V29ybGRYKCk7XG4gICAgdGhpcy5yaWdodERvY2suc2V0UG9zaXRpb24oZGVsaXZlcnlYICsgMTM1LCA0ODgpO1xuICAgIHRoaXMuZHJhd0RlbGl2ZXJ5RmxhZyhkZWxpdmVyeVggKyA4MiwgNDM0KTtcblxuICAgIHRoaXMuc2ltID0gbnVsbDtcbiAgICB0aGlzLm1vZGFsU2hvd25Gb3JSdW4gPSBmYWxzZTtcbiAgICB0aGlzLnNhdmVEYXRhLmN1cnJlbnRMZXZlbCA9IGxldmVsLmlkO1xuICAgIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmVEYXRhKTtcblxuICAgIGlmIChlbnRlckJ1aWxkKSB7XG4gICAgICB0aGlzLnBoYXNlID0gJ2J1aWxkJztcbiAgICAgIHRoaXMuaHVkLmNsb3NlTW9kYWwoKTtcbiAgICAgIHRoaXMuaHVkLnNldFBoYXNlKCdidWlsZCcsIGxldmVsKTtcbiAgICAgIHRoaXMuY2FtRm9jdXNYID0gNDYwO1xuICAgICAgdGhpcy5jYW1Gb2N1c1kgPSAzODU7XG4gICAgfVxuXG4gICAgdGhpcy5yZWZyZXNoQnVpbGREaXNwbGF5KCk7XG4gICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVRpdGxlRGVtb0JhcmdlKCk6IHZvaWQge1xuICAgIGNvbnN0IGRlbW9HcmlkOiBHcmlkQ2VsbFtdW10gPSBBcnJheS5mcm9tKHsgbGVuZ3RoOiBHUklEX1JPV1MgfSwgKCkgPT5cbiAgICAgIEFycmF5LmZyb20oeyBsZW5ndGg6IEdSSURfQ09MUyB9LCAoKSA9PiBudWxsIGFzIEdyaWRDZWxsKVxuICAgICk7XG4gICAgZGVtb0dyaWRbMl1bNF0gPSAnY3JhdGUnO1xuICAgIGRlbW9HcmlkWzNdWzJdID0gJ2NvcmsnO1xuICAgIGRlbW9HcmlkWzNdWzNdID0gJ3dvb2QnO1xuICAgIGRlbW9HcmlkWzNdWzRdID0gJ3dvb2QnO1xuICAgIGRlbW9HcmlkWzNdWzVdID0gJ3dvb2QnO1xuICAgIGRlbW9HcmlkWzNdWzZdID0gJ2NvcmsnO1xuICAgIHRoaXMudGl0bGVEZW1vU2ltID0gbmV3IEJhcmdlU2ltdWxhdGlvbihkZW1vR3JpZCwgJ2ZyZXNod2F0ZXInLCBDRUxMX1NJWkUsIDU0MCwgNDg4KTtcbiAgICB0aGlzLnRpdGxlRGVtb1NpbS5oYXNTcGxhc2hlZCA9IHRydWU7XG4gICAgdGhpcy50aXRsZURlbW9TaW0udnkgPSAwO1xuICB9XG5cbiAgcHVibGljIGVudGVyQnVpbGRQaGFzZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNvdW5kTWdyLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5zb3VuZE1nci5wbGF5KCd1aV9jbGljaycsIDAuNjUpO1xuICAgIHRoaXMudGl0bGVEZW1vU2ltID0gbnVsbDtcbiAgICB0aGlzLmxvYWRMZXZlbCh0aGlzLmxldmVsSW5kZXggKyAxLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgc2VsZWN0VG9vbCh0b29sOiBUb29sSWQpOiB2b2lkIHtcbiAgICB0aGlzLnNvdW5kTWdyLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5zb3VuZE1nci5wbGF5KCd1aV9jbGljaycsIDAuNSk7XG4gICAgdGhpcy5zZWxlY3RlZFRvb2wgPSB0b29sO1xuICAgIHRoaXMuaHVkLnNldEFjdGl2ZVRvb2wodG9vbCk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFySHVsbEJsb2NrcygpOiB2b2lkIHtcbiAgICB0aGlzLnNvdW5kTWdyLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdidWlsZCcpIHJldHVybjtcbiAgICB0aGlzLnNvdW5kTWdyLnBsYXkoJ2Jsb2NrX3JlbW92ZScsIDAuNik7XG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1JPV1M7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBHUklEX0NPTFM7IGMrKykge1xuICAgICAgICBjb25zdCBjZWxsID0gdGhpcy5ncmlkW3JdW2NdO1xuICAgICAgICBpZiAoY2VsbCAmJiBjZWxsICE9PSAnY3JhdGUnICYmIGNlbGwgIT09ICdoZWF2eV9jcmF0ZScpIHtcbiAgICAgICAgICB0aGlzLmdyaWRbcl1bY10gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMucmVmcmVzaEJ1aWxkRGlzcGxheSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB0b2dnbGVNdXRlKCk6IHZvaWQge1xuICAgIHRoaXMuc291bmRNZ3IudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuc291bmRNZ3IudG9nZ2xlTXV0ZSgpO1xuICAgIHRoaXMuaHVkLnNldE11dGVkKG11dGVkKTtcbiAgICB0aGlzLnNhdmVEYXRhLm11dGVkID0gbXV0ZWQ7XG4gICAgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZURhdGEpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVMYXVuY2hPclJlc2V0KCk6IHZvaWQge1xuICAgIHRoaXMuc291bmRNZ3IudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLnNvdW5kTWdyLnBsYXkoJ3VpX2NsaWNrJywgMC42KTtcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2J1aWxkJykge1xuICAgICAgdGhpcy5sYXVuY2hCYXJnZSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnJlc2V0VG9Ecnlkb2NrKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGxhdW5jaEJhcmdlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnYnVpbGQnKSByZXR1cm47XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIGNvbnN0IHN0YXRzID0gYW5hbHl6ZUJhcmdlKHRoaXMuZ3JpZCwgbGV2ZWwubGlxdWlkKTtcbiAgICBpZiAoc3RhdHMuYmxvY2tDb3VudCA9PT0gMCkgcmV0dXJuO1xuXG4gICAgaWYgKCFzdGF0cy5pc0Nvbm5lY3RlZCkge1xuICAgICAgLy8gR2VudGx5IGZsYXNoIHdhcm5pbmcgaW4gdGlwXG4gICAgICBjb25zdCB0aXBFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoYXJib3ItdGlwJyk7XG4gICAgICBpZiAodGlwRWwpIHtcbiAgICAgICAgdGlwRWwuaW5uZXJIVE1MID1cbiAgICAgICAgICAnPGIgc3R5bGU9XCJjb2xvcjojZmY5Mzg3O1wiPkNvbm5lY3QgYWxsIGJsb2NrcyE8L2I+IEV2ZXJ5IHBpZWNlIG9mIHlvdXIgYmFyZ2UgbXVzdCB0b3VjaCBob3Jpem9udGFsbHkgb3IgdmVydGljYWxseSBiZWZvcmUgbGF1bmNoLic7XG4gICAgICB9XG4gICAgICB0aGlzLnNvdW5kTWdyLnBsYXkoJ2NyZWFrJywgMC41NSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5waGFzZSA9ICdzYWlsJztcbiAgICB0aGlzLm1vZGFsU2hvd25Gb3JSdW4gPSBmYWxzZTtcbiAgICB0aGlzLmZhaWxNb2RhbFRpbWVyID0gMDtcbiAgICB0aGlzLnZpY3RvcnlNb2RhbFRpbWVyID0gMDtcbiAgICB0aGlzLmdob3N0U3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgY29uc3Qgc3RhcnRXb3JsZFggPSBHUklEX09SSUdJTl9YICsgKHN0YXRzLmNvbUNvbCArIDAuNSkgKiBDRUxMX1NJWkU7XG4gICAgY29uc3Qgc3RhcnRXb3JsZFkgPSBHUklEX09SSUdJTl9ZICsgKHN0YXRzLmNvbVJvdyArIDAuNSkgKiBDRUxMX1NJWkU7XG4gICAgdGhpcy5zaW0gPSBuZXcgQmFyZ2VTaW11bGF0aW9uKHRoaXMuZ3JpZCwgbGV2ZWwubGlxdWlkLCBDRUxMX1NJWkUsIHN0YXJ0V29ybGRYLCBzdGFydFdvcmxkWSk7XG5cbiAgICB0aGlzLmh1ZC5zZXRQaGFzZSgnc2FpbCcsIGxldmVsKTtcbiAgICB0aGlzLnJlYnVpbGRTcHJpdGVzRm9yU2ltKHRoaXMuc2ltKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldFRvRHJ5ZG9jaygpOiB2b2lkIHtcbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgdGhpcy5waGFzZSA9ICdidWlsZCc7XG4gICAgdGhpcy5zaW0gPSBudWxsO1xuICAgIHRoaXMubW9kYWxTaG93bkZvclJ1biA9IGZhbHNlO1xuICAgIHRoaXMudWlUaHJvdHRsZSA9IDA7XG4gICAgdGhpcy5jYW1Gb2N1c1ggPSA0NjA7XG4gICAgdGhpcy5jYW1Gb2N1c1kgPSAzODU7XG4gICAgdGhpcy5odWQuY2xvc2VNb2RhbCgpO1xuICAgIHRoaXMuaHVkLnNldFBoYXNlKCdidWlsZCcsIGxldmVsKTtcbiAgICB0aGlzLnJlZnJlc2hCdWlsZERpc3BsYXkoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZUxldmVsKCk6IHZvaWQge1xuICAgIGNvbnN0IG5leHRJZCA9IHRoaXMubGV2ZWxJbmRleCArIDIgPD0gTEVWRUxTLmxlbmd0aCA/IHRoaXMubGV2ZWxJbmRleCArIDIgOiAxO1xuICAgIHRoaXMubG9hZExldmVsKG5leHRJZCwgdHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyQmxvY2tTcHJpdGVzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLmJsb2NrU3ByaXRlcykge1xuICAgICAgcy5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuYmxvY2tTcHJpdGVzID0gW107XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hCdWlsZERpc3BsYXkoKTogdm9pZCB7XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIHRoaXMuY3VycmVudFN0YXRzID0gYW5hbHl6ZUJhcmdlKHRoaXMuZ3JpZCwgbGV2ZWwubGlxdWlkKTtcbiAgICB0aGlzLmh1ZC51cGRhdGVTdGF0cyh0aGlzLmN1cnJlbnRTdGF0cywgbGV2ZWwsIHRoaXMucGhhc2UsIGZhbHNlKTtcblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnYnVpbGQnKSB7XG4gICAgICB0aGlzLmNsZWFyQmxvY2tTcHJpdGVzKCk7XG4gICAgICBmb3IgKGxldCByID0gMDsgciA8IEdSSURfUk9XUzsgcisrKSB7XG4gICAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9DT0xTOyBjKyspIHtcbiAgICAgICAgICBjb25zdCBtYXRJZCA9IHRoaXMuZ3JpZFtyXVtjXTtcbiAgICAgICAgICBpZiAoIW1hdElkKSBjb250aW51ZTtcbiAgICAgICAgICBjb25zdCBtYXQgPSBNQVRFUklBTFNbbWF0SWRdO1xuICAgICAgICAgIGNvbnN0IHd4ID0gR1JJRF9PUklHSU5fWCArIChjICsgMC41KSAqIENFTExfU0laRTtcbiAgICAgICAgICBjb25zdCB3eSA9IEdSSURfT1JJR0lOX1kgKyAociArIDAuNSkgKiBDRUxMX1NJWkU7XG4gICAgICAgICAgY29uc3QgaW1nID0gdGhpcy5hZGRcbiAgICAgICAgICAgIC5pbWFnZSh3eCwgd3ksIG1hdC50ZXh0dXJlS2V5KVxuICAgICAgICAgICAgLnNldERpc3BsYXlTaXplKENFTExfU0laRSwgQ0VMTF9TSVpFKVxuICAgICAgICAgICAgLnNldERlcHRoKDEwKTtcbiAgICAgICAgICBpZiAobWF0SWQgPT09ICdoZWF2eV9jcmF0ZScpIHtcbiAgICAgICAgICAgIGltZy5zZXRUaW50KDB4ZGJhNzdiKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgdGhpcy5ibG9ja1Nwcml0ZXMucHVzaChpbWcpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkU3ByaXRlc0ZvclNpbShzaW06IEJhcmdlU2ltdWxhdGlvbik6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJCbG9ja1Nwcml0ZXMoKTtcbiAgICBmb3IgKGNvbnN0IGIgb2Ygc2ltLmJsb2Nrcykge1xuICAgICAgY29uc3QgbWF0ID0gTUFURVJJQUxTW2IubWF0ZXJpYWxdO1xuICAgICAgY29uc3QgaW1nID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKHNpbS54LCBzaW0ueSwgbWF0LnRleHR1cmVLZXkpXG4gICAgICAgIC5zZXREaXNwbGF5U2l6ZShDRUxMX1NJWkUsIENFTExfU0laRSlcbiAgICAgICAgLnNldERlcHRoKDEwKTtcbiAgICAgIGlmIChiLm1hdGVyaWFsID09PSAnaGVhdnlfY3JhdGUnKSB7XG4gICAgICAgIGltZy5zZXRUaW50KDB4ZGJhNzdiKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuYmxvY2tTcHJpdGVzLnB1c2goaW1nKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdEZWxpdmVyeUZsYWcoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmRlbGl2ZXJ5RmxhZ0dmeC5jbGVhcigpO1xuICAgIC8vIFdvb2RlbiBmbGFncG9sZVxuICAgIHRoaXMuZGVsaXZlcnlGbGFnR2Z4LmxpbmVTdHlsZSg1LCAweDNiMjYxNSwgMSk7XG4gICAgdGhpcy5kZWxpdmVyeUZsYWdHZngubGluZUJldHdlZW4oeCwgeSArIDM2LCB4LCB5IC0gOTIpO1xuICAgIC8vIEJyYXNzIGZpbmlhbFxuICAgIHRoaXMuZGVsaXZlcnlGbGFnR2Z4LmZpbGxTdHlsZSgweGU1YjE0MywgMSk7XG4gICAgdGhpcy5kZWxpdmVyeUZsYWdHZnguZmlsbENpcmNsZSh4LCB5IC0gOTYsIDYpO1xuICAgIC8vIFBlbm5hbnQgZmxhZ1xuICAgIHRoaXMuZGVsaXZlcnlGbGFnR2Z4LmZpbGxTdHlsZSgweGQ5NDYzOCwgMSk7XG4gICAgdGhpcy5kZWxpdmVyeUZsYWdHZnguZmlsbFRyaWFuZ2xlKHggKyAyLCB5IC0gOTAsIHggKyA3MiwgeSAtIDcyLCB4ICsgMiwgeSAtIDU0KTtcbiAgICB0aGlzLmRlbGl2ZXJ5RmxhZ0dmeC5saW5lU3R5bGUoMi41LCAweDE0MjgzZSwgMSk7XG4gICAgdGhpcy5kZWxpdmVyeUZsYWdHZnguc3Ryb2tlVHJpYW5nbGUoeCArIDIsIHkgLSA5MCwgeCArIDcyLCB5IC0gNzIsIHggKyAyLCB5IC0gNTQpO1xuICAgIC8vIFdoaXRlIGFuY2hvciBzdHJpcGVcbiAgICB0aGlzLmRlbGl2ZXJ5RmxhZ0dmeC5maWxsU3R5bGUoMHhmYWYyZGMsIDEpO1xuICAgIHRoaXMuZGVsaXZlcnlGbGFnR2Z4LmZpbGxDaXJjbGUoeCArIDIyLCB5IC0gNzIsIDcpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRWaWV3cG9ydCgpOiB2b2lkIHtcbiAgICBjb25zdCB2dyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgdmggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBjYW0gPSB0aGlzLmNhbWVyYXMubWFpbjtcbiAgICBpZiAoIWNhbSkgcmV0dXJuO1xuXG4gICAgLy8gRml0IHRoZSBoYXJib3IgaGVpZ2h0ICsgZHJ5ZG9jayBjbGVhbmx5IGFjcm9zcyBkZXNrdG9wLCA4MjBweCBlZGl0b3IsIGFuZCA4NDR4MzkwIHBob25lXG4gICAgY29uc3Qgem9vbVggPSB2dyAvIDk4MDtcbiAgICBjb25zdCB6b29tWSA9IHZoIC8gNjEwO1xuICAgIGNvbnN0IHpvb20gPSBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLm1pbih6b29tWCwgem9vbVkpLCAwLjU2LCAxLjMyKTtcbiAgICBjYW0uc2V0Wm9vbSh6b29tKTtcbiAgICBjYW0uY2VudGVyT24odGhpcy5jYW1Gb2N1c1gsIHRoaXMuY2FtRm9jdXNZKTtcblxuICAgIC8vIFN0cmV0Y2ggcGFyYWxsYXggdGlsZXMgdG8gYWx3YXlzIGNvdmVyIGZ1bGwgdmlld3BvcnQgaW5jbHVkaW5nIHdpZGUgbmVnYXRpdmUteCBtYXJnaW5zXG4gICAgY29uc3QgY292ZXJXID0gTWF0aC5jZWlsKHZ3IC8gem9vbSkgKyAxNDAwO1xuICAgIHRoaXMuc2t5VGlsZS5zZXRTaXplKGNvdmVyVywgODYwKTtcbiAgICB0aGlzLnRvd25UaWxlLnNldFNpemUoY292ZXJXLCAzNDUpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZCgpOiB2b2lkIHtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICB0aGlzLmdhbWVwYWRUaHJvdHRsZSA9IDA7XG4gICAgaWYgKCFwYWRzKSByZXR1cm47XG4gICAgZm9yIChjb25zdCBwIG9mIHBhZHMpIHtcbiAgICAgIGlmICghcCkgY29udGludWU7XG4gICAgICBjb25zdCBheGlzID0gcC5heGVzWzBdID8/IDA7XG4gICAgICBpZiAoYXhpcyA+IDAuMzUgfHwgcC5idXR0b25zWzE1XT8ucHJlc3NlZCkgdGhpcy5nYW1lcGFkVGhyb3R0bGUgPSAxO1xuICAgICAgZWxzZSBpZiAoYXhpcyA8IC0wLjM1IHx8IHAuYnV0dG9uc1sxNF0/LnByZXNzZWQpIHRoaXMuZ2FtZXBhZFRocm90dGxlID0gLTE7XG4gICAgICBpZiAocC5idXR0b25zWzBdPy5wcmVzc2VkICYmIHRoaXMucGhhc2UgPT09ICd0aXRsZScpIHtcbiAgICAgICAgdGhpcy5lbnRlckJ1aWxkUGhhc2UoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RlcEZpeGVkKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNpbVRpbWUgKz0gZHQ7XG5cbiAgICAvLyBBbmltYXRlIHNlYWd1bGxzXG4gICAgZm9yIChjb25zdCBnIG9mIHRoaXMuZ3VsbHMpIHtcbiAgICAgIGcuc3ByaXRlLnggKz0gZy5zcGVlZCAqIGR0O1xuICAgICAgZy5zcHJpdGUueSA9IGcuYmFzZVkgKyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAyLjIgKyBnLnBoYXNlKSAqIDk7XG4gICAgICBpZiAoZy5zcHJpdGUueCA+IHRoaXMuY2FtRm9jdXNYICsgMTEwMCkge1xuICAgICAgICBnLnNwcml0ZS54ID0gdGhpcy5jYW1Gb2N1c1ggLSA5NTA7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gR2VudGxlIEhhcmJvciBNYXN0ZXIgYnJlYXRoaW5nICYgY2xpcGJvYXJkIG5vZFxuICAgIGlmICh0aGlzLmhhcmJvck1hc3Rlcikge1xuICAgICAgdGhpcy5oYXJib3JNYXN0ZXIuc2NhbGVZID0gMC4zMyArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDIuOCkgKiAwLjAwNDtcbiAgICAgIHRoaXMuaGFyYm9yTWFzdGVyLnJvdGF0aW9uID0gTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMS42KSAqIDAuMDI1O1xuICAgIH1cblxuICAgIC8vIFRpdGxlIHNjcmVlbiBkZW1vIGJhcmdlIGJvYmJpbmcgc21vb3RobHkgaW4gdGhlIGhhcmJvclxuICAgIGlmICh0aGlzLnBoYXNlID09PSAndGl0bGUnICYmIHRoaXMudGl0bGVEZW1vU2ltKSB7XG4gICAgICB0aGlzLnRpdGxlRGVtb1NpbS5zdGVwKGR0LCAwLCBXQVRFUl9CQVNFX1ksIDk5OTk5LCB0aGlzLnNpbVRpbWUpO1xuICAgICAgLy8gS2VlcCBkZW1vIGJhcmdlIGdlbnRseSBsb29waW5nIGluIGZyb250IG9mIHRoZSBkb2NrXG4gICAgICBpZiAodGhpcy50aXRsZURlbW9TaW0ueCA+IDc4MCkge1xuICAgICAgICB0aGlzLnRpdGxlRGVtb1NpbS54ID0gMzQwO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuYmxvY2tTcHJpdGVzLmxlbmd0aCAhPT0gdGhpcy50aXRsZURlbW9TaW0uYmxvY2tzLmxlbmd0aCkge1xuICAgICAgICB0aGlzLnJlYnVpbGRTcHJpdGVzRm9yU2ltKHRoaXMudGl0bGVEZW1vU2ltKTtcbiAgICAgIH1cbiAgICAgIHRoaXMucmVuZGVyU2ltQmxvY2tzKHRoaXMudGl0bGVEZW1vU2ltKTtcbiAgICAgIHRoaXMuY2FtRm9jdXNYID0gNTAwO1xuICAgICAgdGhpcy5jYW1Gb2N1c1kgPSAzOTU7XG4gICAgfVxuXG4gICAgLy8gQWN0aXZlIHNhaWxpbmcgc2ltdWxhdGlvblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnc2FpbCcgJiYgdGhpcy5zaW0pIHtcbiAgICAgIHRoaXMucG9sbEdhbWVwYWQoKTtcbiAgICAgIGNvbnN0IGtiTGVmdCA9IEJvb2xlYW4odGhpcy5jdXJzb3JzPy5sZWZ0LmlzRG93biB8fCB0aGlzLmtleUE/LmlzRG93bik7XG4gICAgICBjb25zdCBrYlJpZ2h0ID0gQm9vbGVhbih0aGlzLmN1cnNvcnM/LnJpZ2h0LmlzRG93biB8fCB0aGlzLmtleUQ/LmlzRG93bik7XG4gICAgICB0aGlzLmtleWJvYXJkVGhyb3R0bGUgPSBrYlJpZ2h0ID8gMSA6IGtiTGVmdCA/IC0xIDogMDtcbiAgICAgIGNvbnN0IHRocm90dGxlID0gdGhpcy51aVRocm90dGxlICE9PSAwID8gdGhpcy51aVRocm90dGxlIDogdGhpcy5rZXlib2FyZFRocm90dGxlICE9PSAwID8gdGhpcy5rZXlib2FyZFRocm90dGxlIDogdGhpcy5nYW1lcGFkVGhyb3R0bGU7XG5cbiAgICAgIGNvbnN0IGRlbGl2ZXJ5WCA9IHRoaXMuZ2V0RGVsaXZlcnlXb3JsZFgoKTtcbiAgICAgIHRoaXMuc2ltLnN0ZXAoZHQsIHRocm90dGxlLCBXQVRFUl9CQVNFX1ksIGRlbGl2ZXJ5WCwgdGhpcy5zaW1UaW1lKTtcblxuICAgICAgLy8gQXVkaW8gJiBwYXJ0aWNsZSB0cmlnZ2Vyc1xuICAgICAgaWYgKHRoaXMuc2ltLnNwbGFzaFBlbmRpbmcpIHtcbiAgICAgICAgdGhpcy5zaW0uc3BsYXNoUGVuZGluZyA9IGZhbHNlO1xuICAgICAgICB0aGlzLnNvdW5kTWdyLnBsYXkoJ3NwbGFzaCcsIDAuNzUpO1xuICAgICAgICB0aGlzLnNwYXduU3BsYXNoKHRoaXMuc2ltLngsIFdBVEVSX0JBU0VfWSwgMjIsIHRoaXMuc2ltLmxpcXVpZC5mb2FtQ29sb3IpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2ltLmNyZWFrUGVuZGluZykge1xuICAgICAgICB0aGlzLnNpbS5jcmVha1BlbmRpbmcgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5zb3VuZE1nci5wbGF5KCdjcmVhaycsIDAuNyk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zaW0uc25hcFBlbmRpbmcpIHtcbiAgICAgICAgdGhpcy5zaW0uc25hcFBlbmRpbmcgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5zb3VuZE1nci5wbGF5KCdzbmFwJywgMC44NSk7XG4gICAgICAgIHRoaXMuc3Bhd25TcGxhc2godGhpcy5zaW0ueCwgdGhpcy5zaW0ueSwgMjYsIDB4ZDhhODZhKTtcbiAgICAgIH1cblxuICAgICAgLy8gV2FrZSBmb2FtIHdoaWxlIG1vdmluZ1xuICAgICAgaWYgKHRoaXMuc2ltLmhhc1NwbGFzaGVkICYmIE1hdGguYWJzKHRoaXMuc2ltLnZ4KSA+IDI1ICYmIE1hdGgucmFuZG9tKCkgPCAwLjQ1KSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICAgIHg6IHRoaXMuc2ltLnggLSBNYXRoLnNpZ24odGhpcy5zaW0udngpICogNTUgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyNCxcbiAgICAgICAgICB5OiBnZXRXYXZlSGVpZ2h0KHRoaXMuc2ltLngsIHRoaXMuc2ltVGltZSwgdGhpcy5zaW0ubGlxdWlkLCBXQVRFUl9CQVNFX1kpICsgMixcbiAgICAgICAgICB2eDogLXRoaXMuc2ltLnZ4ICogMC4yNSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE2LFxuICAgICAgICAgIHZ5OiAtMTQgLSBNYXRoLnJhbmRvbSgpICogMTgsXG4gICAgICAgICAgbGlmZTogMC41NSxcbiAgICAgICAgICBtYXhMaWZlOiAwLjU1LFxuICAgICAgICAgIHJhZGl1czogMyArIE1hdGgucmFuZG9tKCkgKiAzLjUsXG4gICAgICAgICAgY29sb3I6IHRoaXMuc2ltLmxpcXVpZC5mb2FtQ29sb3IsXG4gICAgICAgICAgZ3Jhdml0eTogNTUsXG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICAvLyBTaW5raW5nIGJ1YmJsZXNcbiAgICAgIGlmICgodGhpcy5zaW0ucGxpbXNvbGxTdWJtZXJnZWQgfHwgdGhpcy5zaW0uaGFzQnVja2xlZCkgJiYgTWF0aC5yYW5kb20oKSA8IDAuNTUpIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgICAgeDogdGhpcy5zaW0ueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDEyMCxcbiAgICAgICAgICB5OiB0aGlzLnNpbS55ICsgMTYsXG4gICAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE1LFxuICAgICAgICAgIHZ5OiAtMzggLSBNYXRoLnJhbmRvbSgpICogMzAsXG4gICAgICAgICAgbGlmZTogMC44LFxuICAgICAgICAgIG1heExpZmU6IDAuOCxcbiAgICAgICAgICByYWRpdXM6IDIuNSArIE1hdGgucmFuZG9tKCkgKiAzLFxuICAgICAgICAgIGNvbG9yOiAweGU4ZjlmZixcbiAgICAgICAgICBncmF2aXR5OiAtMTUsXG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICB0aGlzLnJlbmRlclNpbUJsb2Nrcyh0aGlzLnNpbSk7XG4gICAgICB0aGlzLmh1ZC51cGRhdGVTdGF0cyh0aGlzLnNpbS5zdGF0cywgdGhpcy5nZXRDdXJyZW50TGV2ZWwoKSwgdGhpcy5waGFzZSwgdGhpcy5zaW0ucGxpbXNvbGxTdWJtZXJnZWQpO1xuXG4gICAgICAvLyBDYW1lcmEgZm9sbG93cyBiYXJnZSBzbW9vdGhseVxuICAgICAgY29uc3QgdGFyZ2V0Q2FtWCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuc2ltLnggKyAxMTAsIDQ2MCwgZGVsaXZlcnlYIC0gNDApO1xuICAgICAgdGhpcy5jYW1Gb2N1c1ggKz0gKHRhcmdldENhbVggLSB0aGlzLmNhbUZvY3VzWCkgKiBNYXRoLm1pbigxLCBkdCAqIDQuNSk7XG4gICAgICB0aGlzLmNhbUZvY3VzWSArPSAoNDA1IC0gdGhpcy5jYW1Gb2N1c1kpICogTWF0aC5taW4oMSwgZHQgKiA0LjApO1xuXG4gICAgICAvLyBDaGVjayBydW4gY29tcGxldGlvblxuICAgICAgaWYgKHRoaXMuc2ltLm91dGNvbWUgPT09ICdkZWxpdmVyZWQnKSB7XG4gICAgICAgIHRoaXMucGhhc2UgPSAndmljdG9yeSc7XG4gICAgICAgIHRoaXMuc291bmRNZ3IucGxheSgnaG9ybicsIDAuOCk7XG4gICAgICAgIHRoaXMuc3Bhd25DZWxlYnJhdGlvbkNvbmZldHRpKHRoaXMuc2ltLngsIHRoaXMuc2ltLnkgLSA2MCk7XG4gICAgICAgIHRoaXMudmljdG9yeU1vZGFsVGltZXIgPSAwLjc1O1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNpbS5vdXRjb21lICE9PSAnc2FpbGluZycpIHtcbiAgICAgICAgdGhpcy5waGFzZSA9ICdmYWlsZWQnO1xuICAgICAgICBpZiAodGhpcy5zaW0ub3V0Y29tZSAhPT0gJ2J1Y2tsZWQnKSB7XG4gICAgICAgICAgdGhpcy5zb3VuZE1nci5wbGF5KCdzaW5rJywgMC43NSk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5mYWlsTW9kYWxUaW1lciA9IDAuODU7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnZmFpbGVkJyAmJiB0aGlzLnNpbSkge1xuICAgICAgdGhpcy5zaW0uc3RlcChkdCwgMCwgV0FURVJfQkFTRV9ZLCB0aGlzLmdldERlbGl2ZXJ5V29ybGRYKCksIHRoaXMuc2ltVGltZSk7XG4gICAgICB0aGlzLnJlbmRlclNpbUJsb2Nrcyh0aGlzLnNpbSk7XG4gICAgICBpZiAoIXRoaXMubW9kYWxTaG93bkZvclJ1bikge1xuICAgICAgICB0aGlzLmZhaWxNb2RhbFRpbWVyIC09IGR0O1xuICAgICAgICBpZiAodGhpcy5mYWlsTW9kYWxUaW1lciA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5tb2RhbFNob3duRm9yUnVuID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLmh1ZC5zaG93RmFpbE1vZGFsKHRoaXMuc2ltLmZhaWxSZWFzb24sIHRoaXMuc2ltLnN0YXRzLCB0aGlzLnNpbS5saXF1aWQuZGVuc2l0eSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICd2aWN0b3J5JyAmJiB0aGlzLnNpbSkge1xuICAgICAgdGhpcy5zaW0uc3RlcChkdCwgMCwgV0FURVJfQkFTRV9ZLCB0aGlzLmdldERlbGl2ZXJ5V29ybGRYKCksIHRoaXMuc2ltVGltZSk7XG4gICAgICB0aGlzLnJlbmRlclNpbUJsb2Nrcyh0aGlzLnNpbSk7XG4gICAgICBpZiAoIXRoaXMubW9kYWxTaG93bkZvclJ1bikge1xuICAgICAgICB0aGlzLnZpY3RvcnlNb2RhbFRpbWVyIC09IGR0O1xuICAgICAgICBpZiAodGhpcy52aWN0b3J5TW9kYWxUaW1lciA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5tb2RhbFNob3duRm9yUnVuID0gdHJ1ZTtcbiAgICAgICAgICBjb25zdCBsZXZlbCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgICAgICAgY29uc3QgbWVkYWwgPSB0aGlzLmNvbXB1dGVNZWRhbChsZXZlbCwgdGhpcy5zaW0uc3RhdHMsIHRoaXMuc2ltLmVsYXBzZWRTZWMpO1xuICAgICAgICAgIHRoaXMucmVjb3JkTWVkYWwobGV2ZWwuaWQsIG1lZGFsKTtcbiAgICAgICAgICB0aGlzLnNvdW5kTWdyLnBsYXkoJ21lZGFsJywgMC44KTtcbiAgICAgICAgICB0aGlzLmh1ZC5zaG93VmljdG9yeU1vZGFsKGxldmVsLCB0aGlzLnNpbS5zdGF0cywgdGhpcy5zaW0uZWxhcHNlZFNlYywgbWVkYWwpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHBhcnRpY2xlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlIC09IGR0O1xuICAgICAgaWYgKHAubGlmZSA8PSAwKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwLnZ5ICs9IHAuZ3Jhdml0eSAqIGR0O1xuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgfVxuXG4gICAgLy8gS2VlcCBjYW1lcmEgY2VudGVyZWRcbiAgICBjb25zdCBjYW0gPSB0aGlzLmNhbWVyYXMubWFpbjtcbiAgICBjYW0uY2VudGVyT24odGhpcy5jYW1Gb2N1c1gsIHRoaXMuY2FtRm9jdXNZKTtcbiAgICB0aGlzLnNreVRpbGUudGlsZVBvc2l0aW9uWCA9IGNhbS5zY3JvbGxYICogMC4xNDtcbiAgICB0aGlzLnRvd25UaWxlLnRpbGVQb3NpdGlvblggPSBjYW0uc2Nyb2xsWCAqIDAuMzU7XG5cbiAgICB0aGlzLmRyYXdEcnlkb2NrT3ZlcmxheSgpO1xuICAgIHRoaXMuZHJhd1BsaW1zb2xsT3ZlcmxheSgpO1xuICAgIHRoaXMuZHJhd09jZWFuV2F2ZXMoKTtcbiAgICB0aGlzLmRyYXdQYXJ0aWNsZXMoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhIC8gMTAwMCk7XG4gICAgdGhpcy5zdGVwRml4ZWQoY2xhbXBlZER0KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU2ltQmxvY2tzKHNpbTogQmFyZ2VTaW11bGF0aW9uKTogdm9pZCB7XG4gICAgaWYgKHNpbS5oYXNCdWNrbGVkICYmIHNpbS5oYWx2ZXMubGVuZ3RoID09PSAyKSB7XG4gICAgICBsZXQgaWR4ID0gMDtcbiAgICAgIGZvciAoY29uc3QgaCBvZiBzaW0uaGFsdmVzKSB7XG4gICAgICAgIGNvbnN0IGNvcyA9IE1hdGguY29zKGguYW5nbGUpO1xuICAgICAgICBjb25zdCBzaW4gPSBNYXRoLnNpbihoLmFuZ2xlKTtcbiAgICAgICAgZm9yIChjb25zdCBiIG9mIGguYmxvY2tzKSB7XG4gICAgICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5ibG9ja1Nwcml0ZXNbaWR4KytdO1xuICAgICAgICAgIGlmICghc3ByaXRlKSBjb250aW51ZTtcbiAgICAgICAgICBjb25zdCBseCA9IChiLmNvbCArIDAuNSkgKiBDRUxMX1NJWkUgLSBoLmNvbUxvY2FsWDtcbiAgICAgICAgICBjb25zdCBseSA9IChiLnJvdyArIDAuNSkgKiBDRUxMX1NJWkUgLSBoLmNvbUxvY2FsWTtcbiAgICAgICAgICBzcHJpdGUuc2V0UG9zaXRpb24oaC54ICsgbHggKiBjb3MgLSBseSAqIHNpbiwgaC55ICsgbHggKiBzaW4gKyBseSAqIGNvcyk7XG4gICAgICAgICAgc3ByaXRlLnNldFJvdGF0aW9uKGguYW5nbGUpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzaW0uYmxvY2tzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBiID0gc2ltLmJsb2Nrc1tpXTtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYmxvY2tTcHJpdGVzW2ldO1xuICAgICAgaWYgKCFzcHJpdGUpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgeyB3eCwgd3kgfSA9IHNpbS5nZXRCbG9ja1dvcmxkUG9zKGIpO1xuICAgICAgc3ByaXRlLnNldFBvc2l0aW9uKHd4LCB3eSk7XG4gICAgICBjb25zdCBsb2NhbEJlbmRBbmdsZSA9XG4gICAgICAgIHNpbS5mbGV4QW1vdW50ICogTWF0aC5zaWduKGIuY29sIC0gc2ltLnN0YXRzLndlYWtlc3RDb2wpICogLTAuMDY7XG4gICAgICBzcHJpdGUuc2V0Um90YXRpb24oc2ltLmFuZ2xlICsgbG9jYWxCZW5kQW5nbGUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0RyeWRvY2tPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMuZHJ5ZG9ja0dmeC5jbGVhcigpO1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnYnVpbGQnKSB7XG4gICAgICB0aGlzLmdob3N0U3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHcgPSBHUklEX0NPTFMgKiBDRUxMX1NJWkU7XG4gICAgY29uc3QgaCA9IEdSSURfUk9XUyAqIENFTExfU0laRTtcblxuICAgIC8vIEJsdWVwcmludCBiYWNraW5nIHBsYXRlXG4gICAgdGhpcy5kcnlkb2NrR2Z4LmZpbGxTdHlsZSgweDE0MjgzZSwgMC4yNCk7XG4gICAgdGhpcy5kcnlkb2NrR2Z4LmZpbGxSb3VuZGVkUmVjdChHUklEX09SSUdJTl9YIC0gNiwgR1JJRF9PUklHSU5fWSAtIDYsIHcgKyAxMiwgaCArIDEyLCAxMCk7XG4gICAgdGhpcy5kcnlkb2NrR2Z4LmxpbmVTdHlsZSgzLCAweGZhZjJkYywgMC43Mik7XG4gICAgdGhpcy5kcnlkb2NrR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KEdSSURfT1JJR0lOX1ggLSA2LCBHUklEX09SSUdJTl9ZIC0gNiwgdyArIDEyLCBoICsgMTIsIDEwKTtcblxuICAgIC8vIFN1YnRsZSBibHVlcHJpbnQgZnJhbWUgY29ybmVyIGFjY2VudHNcbiAgICB0aGlzLmRyeWRvY2tHZngubGluZVN0eWxlKDQsIDB4ZDlhNDQxLCAwLjkpO1xuICAgIGNvbnN0IGZ4ID0gR1JJRF9PUklHSU5fWCAtIDY7XG4gICAgY29uc3QgZnkgPSBHUklEX09SSUdJTl9ZIC0gNjtcbiAgICBjb25zdCBmdyA9IHcgKyAxMjtcbiAgICBjb25zdCBmaCA9IGggKyAxMjtcbiAgICBjb25zdCBiTGVuID0gMTg7XG4gICAgLy8gVG9wLWxlZnQsIHRvcC1yaWdodCwgYm90dG9tLWxlZnQsIGJvdHRvbS1yaWdodCBicmFzcyBjb3JuZXIgYnJhY2tldHNcbiAgICB0aGlzLmRyeWRvY2tHZngubGluZUJldHdlZW4oZngsIGZ5ICsgYkxlbiwgZngsIGZ5KTtcbiAgICB0aGlzLmRyeWRvY2tHZngubGluZUJldHdlZW4oZngsIGZ5LCBmeCArIGJMZW4sIGZ5KTtcbiAgICB0aGlzLmRyeWRvY2tHZngubGluZUJldHdlZW4oZnggKyBmdyAtIGJMZW4sIGZ5LCBmeCArIGZ3LCBmeSk7XG4gICAgdGhpcy5kcnlkb2NrR2Z4LmxpbmVCZXR3ZWVuKGZ4ICsgZncsIGZ5LCBmeCArIGZ3LCBmeSArIGJMZW4pO1xuICAgIHRoaXMuZHJ5ZG9ja0dmeC5saW5lQmV0d2VlbihmeCwgZnkgKyBmaCAtIGJMZW4sIGZ4LCBmeSArIGZoKTtcbiAgICB0aGlzLmRyeWRvY2tHZngubGluZUJldHdlZW4oZngsIGZ5ICsgZmgsIGZ4ICsgYkxlbiwgZnkgKyBmaCk7XG4gICAgdGhpcy5kcnlkb2NrR2Z4LmxpbmVCZXR3ZWVuKGZ4ICsgZncgLSBiTGVuLCBmeSArIGZoLCBmeCArIGZ3LCBmeSArIGZoKTtcbiAgICB0aGlzLmRyeWRvY2tHZngubGluZUJldHdlZW4oZnggKyBmdywgZnkgKyBmaCAtIGJMZW4sIGZ4ICsgZncsIGZ5ICsgZmgpO1xuXG4gICAgLy8gR3JpZCBsaW5lc1xuICAgIHRoaXMuZHJ5ZG9ja0dmeC5saW5lU3R5bGUoMS4yLCAweGZhZjJkYywgMC4zNCk7XG4gICAgZm9yIChsZXQgYyA9IDE7IGMgPCBHUklEX0NPTFM7IGMrKykge1xuICAgICAgY29uc3QgZ3ggPSBHUklEX09SSUdJTl9YICsgYyAqIENFTExfU0laRTtcbiAgICAgIHRoaXMuZHJ5ZG9ja0dmeC5saW5lQmV0d2VlbihneCwgR1JJRF9PUklHSU5fWSwgZ3gsIEdSSURfT1JJR0lOX1kgKyBoKTtcbiAgICB9XG4gICAgZm9yIChsZXQgciA9IDE7IHIgPCBHUklEX1JPV1M7IHIrKykge1xuICAgICAgY29uc3QgZ3kgPSBHUklEX09SSUdJTl9ZICsgciAqIENFTExfU0laRTtcbiAgICAgIHRoaXMuZHJ5ZG9ja0dmeC5saW5lQmV0d2VlbihHUklEX09SSUdJTl9YLCBneSwgR1JJRF9PUklHSU5fWCArIHcsIGd5KTtcbiAgICB9XG5cbiAgICAvLyBIaWdobGlnaHQgd2VhayBjb2x1bW4gaWYgaHVsbCBoYXMgYnVja2xlIHJpc2tcbiAgICBpZiAodGhpcy5jdXJyZW50U3RhdHMgJiYgdGhpcy5jdXJyZW50U3RhdHMubWF4U3RyZXNzUmF0aW8gPiAwLjk1KSB7XG4gICAgICBjb25zdCB3eCA9IEdSSURfT1JJR0lOX1ggKyB0aGlzLmN1cnJlbnRTdGF0cy53ZWFrZXN0Q29sICogQ0VMTF9TSVpFO1xuICAgICAgdGhpcy5kcnlkb2NrR2Z4LmZpbGxTdHlsZSgweGUwNDgzOCwgMC4yMik7XG4gICAgICB0aGlzLmRyeWRvY2tHZnguZmlsbFJlY3Qod3gsIEdSSURfT1JJR0lOX1ksIENFTExfU0laRSwgaCk7XG4gICAgfVxuXG4gICAgLy8gSG92ZXIgY2VsbCBwcmV2aWV3XG4gICAgaWYgKHRoaXMuaG92ZXJDZWxsKSB7XG4gICAgICBjb25zdCB7IGNvbCwgcm93IH0gPSB0aGlzLmhvdmVyQ2VsbDtcbiAgICAgIGNvbnN0IGN4ID0gR1JJRF9PUklHSU5fWCArIChjb2wgKyAwLjUpICogQ0VMTF9TSVpFO1xuICAgICAgY29uc3QgY3kgPSBHUklEX09SSUdJTl9ZICsgKHJvdyArIDAuNSkgKiBDRUxMX1NJWkU7XG4gICAgICBjb25zdCBleGlzdGluZyA9IHRoaXMuZ3JpZFtyb3ddW2NvbF07XG4gICAgICBjb25zdCBsb2NrZWQgPSBleGlzdGluZyA9PT0gJ2NyYXRlJyB8fCBleGlzdGluZyA9PT0gJ2hlYXZ5X2NyYXRlJztcblxuICAgICAgaWYgKCFsb2NrZWQgJiYgdGhpcy5zZWxlY3RlZFRvb2wgIT09ICdlcmFzZScpIHtcbiAgICAgICAgY29uc3QgbWF0ID0gTUFURVJJQUxTW3RoaXMuc2VsZWN0ZWRUb29sXTtcbiAgICAgICAgdGhpcy5naG9zdFNwcml0ZVxuICAgICAgICAgIC5zZXRUZXh0dXJlKG1hdC50ZXh0dXJlS2V5KVxuICAgICAgICAgIC5zZXRQb3NpdGlvbihjeCwgY3kpXG4gICAgICAgICAgLnNldERpc3BsYXlTaXplKENFTExfU0laRSwgQ0VMTF9TSVpFKVxuICAgICAgICAgIC5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5naG9zdFNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgdGhpcy5kcnlkb2NrR2Z4LmxpbmVTdHlsZSgzLCBsb2NrZWQgPyAweGU1YjE0MyA6IDB4ZTA0ODM4LCAwLjkpO1xuICAgICAgICB0aGlzLmRyeWRvY2tHZnguc3Ryb2tlUmVjdChcbiAgICAgICAgICBHUklEX09SSUdJTl9YICsgY29sICogQ0VMTF9TSVpFICsgMixcbiAgICAgICAgICBHUklEX09SSUdJTl9ZICsgcm93ICogQ0VMTF9TSVpFICsgMixcbiAgICAgICAgICBDRUxMX1NJWkUgLSA0LFxuICAgICAgICAgIENFTExfU0laRSAtIDRcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5naG9zdFNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdQbGltc29sbE92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy5wbGltc29sbEdmeC5jbGVhcigpO1xuXG4gICAgY29uc3QgYWN0aXZlU2ltID0gdGhpcy5waGFzZSA9PT0gJ3NhaWwnIHx8IHRoaXMucGhhc2UgPT09ICd2aWN0b3J5JyB8fCB0aGlzLnBoYXNlID09PSAnZmFpbGVkJ1xuICAgICAgPyB0aGlzLnNpbVxuICAgICAgOiB0aGlzLnBoYXNlID09PSAndGl0bGUnXG4gICAgICA/IHRoaXMudGl0bGVEZW1vU2ltXG4gICAgICA6IG51bGw7XG5cbiAgICBpZiAoIWFjdGl2ZVNpbSB8fCBhY3RpdmVTaW0uaGFzQnVja2xlZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgcGxpbSA9IGFjdGl2ZVNpbS5nZXRQbGltc29sbFdvcmxkUG9zKCk7XG4gICAgY29uc3QgY29sb3IgPSBhY3RpdmVTaW0ucGxpbXNvbGxTdWJtZXJnZWQgPyAweGZmNWE0ZiA6IDB4ZmFmMmRjO1xuICAgIGNvbnN0IG91dGxpbmUgPSAweDE0MjgzZTtcblxuICAgIC8vIENsYXNzaWMgbWFyaXRpbWUgUGxpbXNvbGwgbWFyazogY2lyY2xlIGJpc2VjdGVkIGJ5IGhvcml6b250YWwgd2F0ZXJsaW5lIGJhclxuICAgIHRoaXMucGxpbXNvbGxHZngubGluZVN0eWxlKDQuNSwgb3V0bGluZSwgMC45Mik7XG4gICAgdGhpcy5wbGltc29sbEdmeC5zdHJva2VDaXJjbGUocGxpbS53eCwgcGxpbS53eSwgMTApO1xuICAgIHRoaXMucGxpbXNvbGxHZngubGluZUJldHdlZW4ocGxpbS53eCAtIDIyLCBwbGltLnd5LCBwbGltLnd4ICsgMjIsIHBsaW0ud3kpO1xuXG4gICAgdGhpcy5wbGltc29sbEdmeC5saW5lU3R5bGUoMi41LCBjb2xvciwgMSk7XG4gICAgdGhpcy5wbGltc29sbEdmeC5zdHJva2VDaXJjbGUocGxpbS53eCwgcGxpbS53eSwgMTApO1xuICAgIHRoaXMucGxpbXNvbGxHZngubGluZUJldHdlZW4ocGxpbS53eCAtIDIwLCBwbGltLnd5LCBwbGltLnd4ICsgMjAsIHBsaW0ud3kpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3T2NlYW5XYXZlcygpOiB2b2lkIHtcbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgY29uc3QgbGlxdWlkID0gTElRVUlEU1tsZXZlbC5saXF1aWRdO1xuICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcy5tYWluO1xuICAgIGNvbnN0IGxlZnRYID0gTWF0aC5mbG9vcigoY2FtLndvcmxkVmlldy5sZWZ0IC0gODApIC8gMjQpICogMjQ7XG4gICAgY29uc3QgcmlnaHRYID0gTWF0aC5jZWlsKChjYW0ud29ybGRWaWV3LnJpZ2h0ICsgODApIC8gMjQpICogMjQ7XG4gICAgY29uc3QgYm90dG9tWSA9IFdPUkxEX0hFSUdIVCArIDI0MDtcblxuICAgIC8vIEJhY2sgd2F2ZSBiYW5kXG4gICAgdGhpcy53YXRlckJhY2tHZnguY2xlYXIoKTtcbiAgICB0aGlzLndhdGVyQmFja0dmeC5maWxsU3R5bGUobGlxdWlkLmRlZXBDb2xvciwgMC44OCk7XG4gICAgdGhpcy53YXRlckJhY2tHZnguYmVnaW5QYXRoKCk7XG4gICAgdGhpcy53YXRlckJhY2tHZngubW92ZVRvKGxlZnRYLCBib3R0b21ZKTtcbiAgICBmb3IgKGxldCB4ID0gbGVmdFg7IHggPD0gcmlnaHRYOyB4ICs9IDI0KSB7XG4gICAgICBjb25zdCB5ID0gZ2V0V2F2ZUhlaWdodCh4ICsgOTAsIHRoaXMuc2ltVGltZSAqIDAuODUsIGxpcXVpZCwgV0FURVJfQkFTRV9ZIC0gNik7XG4gICAgICB0aGlzLndhdGVyQmFja0dmeC5saW5lVG8oeCwgeSk7XG4gICAgfVxuICAgIHRoaXMud2F0ZXJCYWNrR2Z4LmxpbmVUbyhyaWdodFgsIGJvdHRvbVkpO1xuICAgIHRoaXMud2F0ZXJCYWNrR2Z4LmNsb3NlUGF0aCgpO1xuICAgIHRoaXMud2F0ZXJCYWNrR2Z4LmZpbGxQYXRoKCk7XG5cbiAgICAvLyBGcm9udCB0cmFuc2x1Y2VudCB3YXZlIGJhbmQgKHN1Ym1lcmdlcyBsb3dlciBodWxsIHJlYWxpc3RpY2FsbHkpXG4gICAgdGhpcy53YXRlckZyb250R2Z4LmNsZWFyKCk7XG4gICAgdGhpcy53YXRlckZyb250R2Z4LmZpbGxTdHlsZShsaXF1aWQuc3VyZmFjZUNvbG9yLCAwLjU2KTtcbiAgICB0aGlzLndhdGVyRnJvbnRHZnguYmVnaW5QYXRoKCk7XG4gICAgdGhpcy53YXRlckZyb250R2Z4Lm1vdmVUbyhsZWZ0WCwgYm90dG9tWSk7XG4gICAgZm9yIChsZXQgeCA9IGxlZnRYOyB4IDw9IHJpZ2h0WDsgeCArPSAyMCkge1xuICAgICAgY29uc3QgeSA9IGdldFdhdmVIZWlnaHQoeCwgdGhpcy5zaW1UaW1lLCBsaXF1aWQsIFdBVEVSX0JBU0VfWSArIDMpO1xuICAgICAgdGhpcy53YXRlckZyb250R2Z4LmxpbmVUbyh4LCB5KTtcbiAgICB9XG4gICAgdGhpcy53YXRlckZyb250R2Z4LmxpbmVUbyhyaWdodFgsIGJvdHRvbVkpO1xuICAgIHRoaXMud2F0ZXJGcm9udEdmeC5jbG9zZVBhdGgoKTtcbiAgICB0aGlzLndhdGVyRnJvbnRHZnguZmlsbFBhdGgoKTtcblxuICAgIC8vIENyaXNwIGZvYW0gY3Jlc3QgbGluZVxuICAgIHRoaXMud2F0ZXJGcm9udEdmeC5saW5lU3R5bGUoMy4yLCBsaXF1aWQuZm9hbUNvbG9yLCAwLjg1KTtcbiAgICB0aGlzLndhdGVyRnJvbnRHZnguYmVnaW5QYXRoKCk7XG4gICAgbGV0IGZpcnN0ID0gdHJ1ZTtcbiAgICBmb3IgKGxldCB4ID0gbGVmdFg7IHggPD0gcmlnaHRYOyB4ICs9IDIwKSB7XG4gICAgICBjb25zdCB5ID0gZ2V0V2F2ZUhlaWdodCh4LCB0aGlzLnNpbVRpbWUsIGxpcXVpZCwgV0FURVJfQkFTRV9ZICsgMyk7XG4gICAgICBpZiAoZmlyc3QpIHtcbiAgICAgICAgdGhpcy53YXRlckZyb250R2Z4Lm1vdmVUbyh4LCB5KTtcbiAgICAgICAgZmlyc3QgPSBmYWxzZTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMud2F0ZXJGcm9udEdmeC5saW5lVG8oeCwgeSk7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMud2F0ZXJGcm9udEdmeC5zdHJva2VQYXRoKCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduU3BsYXNoKHg6IG51bWJlciwgeTogbnVtYmVyLCBjb3VudDogbnVtYmVyLCBjb2xvcjogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IC1NYXRoLlBJICogKDAuMTUgKyBNYXRoLnJhbmRvbSgpICogMC43KTtcbiAgICAgIGNvbnN0IHNwZWVkID0gNjAgKyBNYXRoLnJhbmRvbSgpICogMTUwO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IHggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA5MCxcbiAgICAgICAgeTogeSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE0LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgbGlmZTogMC42NSArIE1hdGgucmFuZG9tKCkgKiAwLjM1LFxuICAgICAgICBtYXhMaWZlOiAxLjAsXG4gICAgICAgIHJhZGl1czogMyArIE1hdGgucmFuZG9tKCkgKiA0LjUsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBncmF2aXR5OiAzNDAsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduQ2VsZWJyYXRpb25Db25mZXR0aSh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNvbG9ycyA9IFsweGZmZTA2NiwgMHgzYmIyNzMsIDB4ZTA1ODQ4LCAweDViYzBlYiwgMHhmYWYyZGNdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzY7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAtTWF0aC5QSSAqICgwLjEgKyBNYXRoLnJhbmRvbSgpICogMC44KTtcbiAgICAgIGNvbnN0IHNwZWVkID0gOTAgKyBNYXRoLnJhbmRvbSgpICogMTkwO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IHggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA4MCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQsXG4gICAgICAgIGxpZmU6IDEuNCArIE1hdGgucmFuZG9tKCkgKiAwLjYsXG4gICAgICAgIG1heExpZmU6IDIuMCxcbiAgICAgICAgcmFkaXVzOiA0ICsgTWF0aC5yYW5kb20oKSAqIDMsXG4gICAgICAgIGNvbG9yOiBjb2xvcnNbaSAlIGNvbG9ycy5sZW5ndGhdLFxuICAgICAgICBncmF2aXR5OiAyMTAsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdQYXJ0aWNsZXMoKTogdm9pZCB7XG4gICAgdGhpcy52ZnhHZnguY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXJ0aWNsZXMpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgcC5saWZlIC8gcC5tYXhMaWZlKSk7XG4gICAgICB0aGlzLnZmeEdmeC5maWxsU3R5bGUocC5jb2xvciwgYWxwaGEpO1xuICAgICAgdGhpcy52ZnhHZnguZmlsbENpcmNsZShwLngsIHAueSwgcC5yYWRpdXMpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZU1lZGFsKGxldmVsOiBMZXZlbERlZiwgc3RhdHM6IEJhcmdlU3RhdHMsIHRpbWVTZWM6IG51bWJlcik6IE1lZGFsVGllciB7XG4gICAgaWYgKHN0YXRzLmNvc3QgPD0gbGV2ZWwuZ29sZEJ1ZGdldCAmJiB0aW1lU2VjIDw9IGxldmVsLmdvbGRUaW1lU2VjKSB7XG4gICAgICByZXR1cm4gJ2dvbGQnO1xuICAgIH1cbiAgICBpZiAoc3RhdHMuY29zdCA8PSBsZXZlbC5zaWx2ZXJCdWRnZXQpIHtcbiAgICAgIHJldHVybiAnc2lsdmVyJztcbiAgICB9XG4gICAgcmV0dXJuICdicm9uemUnO1xuICB9XG5cbiAgcHJpdmF0ZSByZWNvcmRNZWRhbChsZXZlbElkOiBudW1iZXIsIG1lZGFsOiBNZWRhbFRpZXIpOiB2b2lkIHtcbiAgICBjb25zdCByYW5rOiBSZWNvcmQ8TWVkYWxUaWVyLCBudW1iZXI+ID0geyBub25lOiAwLCBicm9uemU6IDEsIHNpbHZlcjogMiwgZ29sZDogMyB9O1xuICAgIGNvbnN0IHByZXYgPSB0aGlzLnNhdmVEYXRhLm1lZGFsc1tsZXZlbElkXSA/PyAnbm9uZSc7XG4gICAgaWYgKHJhbmtbbWVkYWxdID4gcmFua1twcmV2XSkge1xuICAgICAgdGhpcy5zYXZlRGF0YS5tZWRhbHNbbGV2ZWxJZF0gPSBtZWRhbDtcbiAgICB9XG4gICAgaWYgKGxldmVsSWQgKyAxIDw9IExFVkVMUy5sZW5ndGggJiYgdGhpcy5zYXZlRGF0YS51bmxvY2tlZExldmVsIDwgbGV2ZWxJZCArIDEpIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEudW5sb2NrZWRMZXZlbCA9IGxldmVsSWQgKyAxO1xuICAgIH1cbiAgICB0aGlzLmh1ZC5zZXRNZWRhbHModGhpcy5zYXZlRGF0YS5tZWRhbHMpO1xuICAgIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmVEYXRhKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZVNjb3JlKCk6IG51bWJlciB7XG4gICAgbGV0IHNjb3JlID0gMDtcbiAgICBmb3IgKGNvbnN0IG0gb2YgT2JqZWN0LnZhbHVlcyh0aGlzLnNhdmVEYXRhLm1lZGFscykpIHtcbiAgICAgIGlmIChtID09PSAnZ29sZCcpIHNjb3JlICs9IDMwMDtcbiAgICAgIGVsc2UgaWYgKG0gPT09ICdzaWx2ZXInKSBzY29yZSArPSAyMDA7XG4gICAgICBlbHNlIGlmIChtID09PSAnYnJvbnplJykgc2NvcmUgKz0gMTAwO1xuICAgIH1cbiAgICByZXR1cm4gc2NvcmU7XG4gIH1cblxuICBwcml2YXRlIHN5bmNXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICAgIGNvbnN0IGxldmVsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICBjb25zdCBsaXF1aWQgPSBMSVFVSURTW2xldmVsLmxpcXVpZF07XG4gICAgY29uc3QgZGVsaXZlcnlYID0gdGhpcy5nZXREZWxpdmVyeVdvcmxkWCgpO1xuICAgIGNvbnN0IHN0YXJ0WCA9IEdSSURfT1JJR0lOX1ggKyAoR1JJRF9DT0xTICogQ0VMTF9TSVpFKSAqIDAuNTtcbiAgICBjb25zdCBwcm9ncmVzcyA9IHRoaXMuc2ltXG4gICAgICA/IFBoYXNlci5NYXRoLkNsYW1wKCh0aGlzLnNpbS54IC0gc3RhcnRYKSAvIE1hdGgubWF4KDEsIGRlbGl2ZXJ5WCAtIHN0YXJ0WCksIDAsIDEpXG4gICAgICA6IDA7XG5cbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHtcbiAgICAgIHNjcmVlbjogdGhpcy5waGFzZSA9PT0gJ3RpdGxlJyA/ICd0aXRsZScgOiB0aGlzLnBoYXNlID09PSAnZmFpbGVkJyA/ICdnYW1lb3ZlcicgOiAncGxheWluZycsXG4gICAgICBwaGFzZTogdGhpcy5waGFzZSxcbiAgICAgIGxldmVsOiBsZXZlbC5pZCxcbiAgICAgIHNjb3JlOiB0aGlzLmNvbXB1dGVTY29yZSgpLFxuICAgICAgbGl2ZXM6IHRoaXMucGhhc2UgPT09ICdmYWlsZWQnID8gMCA6IDEsXG4gICAgICBhdmdEZW5zaXR5OiBOdW1iZXIoKHRoaXMuc2ltPy5zdGF0cy5hdmdEZW5zaXR5ID8/IHRoaXMuY3VycmVudFN0YXRzPy5hdmdEZW5zaXR5ID8/IDApLnRvRml4ZWQoMykpLFxuICAgICAgbGlxdWlkRGVuc2l0eTogbGlxdWlkLmRlbnNpdHksXG4gICAgICBjb3N0OiB0aGlzLnNpbT8uc3RhdHMuY29zdCA/PyB0aGlzLmN1cnJlbnRTdGF0cz8uY29zdCA/PyAwLFxuICAgICAgc2FpbFByb2dyZXNzOiBOdW1iZXIocHJvZ3Jlc3MudG9GaXhlZCgzKSksXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLnNpbT8ueCA/PyB0aGlzLmhhcmJvck1hc3Rlcj8ueCA/PyAwKSxcbiAgICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLnNpbT8ueSA/PyB0aGlzLmhhcmJvck1hc3Rlcj8ueSA/PyAwKSxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnYmxvY2tfcGxhY2UnXG4gIHwgJ2Jsb2NrX3JlbW92ZSdcbiAgfCAnc3BsYXNoJ1xuICB8ICdjcmVhaydcbiAgfCAnc25hcCdcbiAgfCAnaG9ybidcbiAgfCAnbWVkYWwnXG4gIHwgJ3NpbmsnXG4gIHwgJ3VpX2NsaWNrJztcblxuZXhwb3J0IGNsYXNzIFNvdW5kTWFuYWdlciB7XG4gIHByaXZhdGUgc2NlbmU6IFBoYXNlci5TY2VuZTtcbiAgcHJpdmF0ZSBiZ20/OiBQaGFzZXIuU291bmQuQmFzZVNvdW5kO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcihzY2VuZTogUGhhc2VyLlNjZW5lLCBpbml0aWFsTXV0ZWQgPSBmYWxzZSkge1xuICAgIHRoaXMuc2NlbmUgPSBzY2VuZTtcbiAgICB0aGlzLm11dGVkID0gaW5pdGlhbE11dGVkO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5sb2NrZWQpIHJldHVybjtcbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcbiAgICBjb25zdCBtZ3IgPSB0aGlzLnNjZW5lLnNvdW5kO1xuICAgIGlmIChtZ3IgJiYgJ2NvbnRleHQnIGluIG1nciAmJiAobWdyIGFzIFBoYXNlci5Tb3VuZC5XZWJBdWRpb1NvdW5kTWFuYWdlcikuY29udGV4dD8uc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB2b2lkIChtZ3IgYXMgUGhhc2VyLlNvdW5kLldlYkF1ZGlvU291bmRNYW5hZ2VyKS5jb250ZXh0LnJlc3VtZSgpO1xuICAgIH1cbiAgICB0aGlzLmVuc3VyZUJnbSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBlbnN1cmVCZ20oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQpIHJldHVybjtcbiAgICBpZiAoIXRoaXMuc2NlbmUuY2FjaGUuYXVkaW8uZXhpc3RzKCdoYXJib3JfdGhlbWUnKSkgcmV0dXJuO1xuICAgIGlmICghdGhpcy5iZ20pIHtcbiAgICAgIHRoaXMuYmdtID0gdGhpcy5zY2VuZS5zb3VuZC5hZGQoJ2hhcmJvcl90aGVtZScsIHtcbiAgICAgICAgbG9vcDogdHJ1ZSxcbiAgICAgICAgdm9sdW1lOiAwLjM0LFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICghdGhpcy5iZ20uaXNQbGF5aW5nKSB7XG4gICAgICB0cnkge1xuICAgICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gQXV0b3BsYXkgZ2F0ZWQgdW50aWwgdXNlciBnZXN0dXJlXG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGVkO1xuICAgIHRoaXMuc2NlbmUuc291bmQubXV0ZSA9IG11dGVkO1xuICAgIGlmIChtdXRlZCkge1xuICAgICAgaWYgKHRoaXMuYmdtPy5pc1BsYXlpbmcpIHRoaXMuYmdtLnBhdXNlKCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnVubG9ja2VkKSB7XG4gICAgICBpZiAodGhpcy5iZ20/LmlzUGF1c2VkKSB0aGlzLmJnbS5yZXN1bWUoKTtcbiAgICAgIGVsc2UgdGhpcy5lbnN1cmVCZ20oKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLnNldE11dGVkKCF0aGlzLm11dGVkKTtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5KGtleTogU2Z4S2V5LCB2b2x1bWUgPSAwLjY1LCByYXRlID0gMS4wKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMudW5sb2NrZWQpIHJldHVybjtcbiAgICBpZiAoIXRoaXMuc2NlbmUuY2FjaGUuYXVkaW8uZXhpc3RzKGtleSkpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgdGhpcy5zY2VuZS5zb3VuZC5wbGF5KGtleSwgeyB2b2x1bWUsIHJhdGUgfSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgYXVkaW8gbG9jayBlcnJvcnNcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZGVzdHJveSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5iZ20pIHtcbiAgICAgIHRoaXMuYmdtLnN0b3AoKTtcbiAgICAgIHRoaXMuYmdtLmRlc3Ryb3koKTtcbiAgICAgIHRoaXMuYmdtID0gdW5kZWZpbmVkO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IExldmVsRGVmIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgR1JJRF9DT0xTID0gMTA7XG5leHBvcnQgY29uc3QgR1JJRF9ST1dTID0gNTtcblxuZXhwb3J0IGNvbnN0IExFVkVMUzogTGV2ZWxEZWZbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIG5hbWU6ICcxLiBGcmVzaHdhdGVyIEhhcmJvcicsXG4gICAgbGlxdWlkOiAnZnJlc2h3YXRlcicsXG4gICAgaGFyYm9yTGVuZ3RoOiAxMDUwLFxuICAgIGNyYXRlczogW3sgY29sOiA0LCByb3c6IDIgfV0sXG4gICAgZ29sZEJ1ZGdldDogMTEwLFxuICAgIHNpbHZlckJ1ZGdldDogMTYwLFxuICAgIGdvbGRUaW1lU2VjOiAxOCxcbiAgICB0aXA6ICdQbGFjZSA8Yj5Xb29kPC9iPiBvciA8Yj5Db3JrPC9iPiB1bmRlciB0aGUgY3JhdGUgc28gQXZlcmFnZSBEZW5zaXR5IHN0YXlzIGJlbG93IDxiPjEuMDAgZy9jbVx1MDBCMzwvYj4hJyxcbiAgICBzdGFydGVyQmxvY2tzOiBbXG4gICAgICB7IGNvbDogMywgcm93OiAzLCBtYXRlcmlhbDogJ3dvb2QnIH0sXG4gICAgICB7IGNvbDogNCwgcm93OiAzLCBtYXRlcmlhbDogJ3dvb2QnIH0sXG4gICAgICB7IGNvbDogNSwgcm93OiAzLCBtYXRlcmlhbDogJ3dvb2QnIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIG5hbWU6ICcyLiBIZWF2eSBDYXJnbyBSdW4nLFxuICAgIGxpcXVpZDogJ2ZyZXNod2F0ZXInLFxuICAgIGhhcmJvckxlbmd0aDogMTIwMCxcbiAgICBjcmF0ZXM6IFtcbiAgICAgIHsgY29sOiAzLCByb3c6IDIsIGhlYXZ5OiB0cnVlIH0sXG4gICAgICB7IGNvbDogNiwgcm93OiAyLCBoZWF2eTogdHJ1ZSB9LFxuICAgIF0sXG4gICAgZ29sZEJ1ZGdldDogMjQwLFxuICAgIHNpbHZlckJ1ZGdldDogMzQwLFxuICAgIGdvbGRUaW1lU2VjOiAyMCxcbiAgICB0aXA6ICdIZWF2eSBjcmF0ZXMgc25hcCB3ZWFrIGRlY2tzISBCcmlkZ2UgdGhlbSB3aXRoIDxiPkFsdW1pbnVtPC9iPiBvciA8Yj5TdGVlbDwvYj4sIHRoZW4gYWRkIDxiPkNvcmsvV29vZDwvYj4gZmxvYXRzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICBuYW1lOiAnMy4gT2lsIFNsaWNrIEJheScsXG4gICAgbGlxdWlkOiAnb2lsJyxcbiAgICBoYXJib3JMZW5ndGg6IDEyNTAsXG4gICAgY3JhdGVzOiBbXG4gICAgICB7IGNvbDogNCwgcm93OiAyLCBoZWF2eTogdHJ1ZSB9LFxuICAgICAgeyBjb2w6IDUsIHJvdzogMiB9LFxuICAgIF0sXG4gICAgZ29sZEJ1ZGdldDogMjMwLFxuICAgIHNpbHZlckJ1ZGdldDogMzMwLFxuICAgIGdvbGRUaW1lU2VjOiAyMSxcbiAgICB0aXA6ICdPaWwgZGVuc2l0eSBpcyBvbmx5IDxiPjAuODUgZy9jbVx1MDBCMzwvYj4hIEV4cGFuZCB5b3VyIGh1bGwgdm9sdW1lIHdpdGggbG90cyBvZiBsaWdodCA8Yj5Db3JrPC9iPi4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgbmFtZTogJzQuIFNhbHR3YXRlciBTdHJhaXQnLFxuICAgIGxpcXVpZDogJ3NhbHR3YXRlcicsXG4gICAgaGFyYm9yTGVuZ3RoOiAxMzUwLFxuICAgIGNyYXRlczogW1xuICAgICAgeyBjb2w6IDIsIHJvdzogMSwgaGVhdnk6IHRydWUgfSxcbiAgICAgIHsgY29sOiA3LCByb3c6IDIsIGhlYXZ5OiB0cnVlIH0sXG4gICAgXSxcbiAgICBnb2xkQnVkZ2V0OiAyOTAsXG4gICAgc2lsdmVyQnVkZ2V0OiA0MTAsXG4gICAgZ29sZFRpbWVTZWM6IDIyLFxuICAgIHRpcDogJ1NhbHR3YXRlciAoPGI+MS4wMyBnL2NtXHUwMEIzPC9iPikgbGlmdHMgbW9yZSEgVXNlIDxiPkJhbGxhc3Q8L2I+IG9yIHdpZGUgcG9udG9vbnMgdG8gYmFsYW5jZSB1bmV2ZW4gY2FyZ28uJyxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIG5hbWU6ICc1LiBNYXN0ZXIgU2hpcHdyaWdodCcsXG4gICAgbGlxdWlkOiAnZnJlc2h3YXRlcicsXG4gICAgaGFyYm9yTGVuZ3RoOiAxNDUwLFxuICAgIGNyYXRlczogW1xuICAgICAgeyBjb2w6IDIsIHJvdzogMiwgaGVhdnk6IHRydWUgfSxcbiAgICAgIHsgY29sOiA1LCByb3c6IDEsIGhlYXZ5OiB0cnVlIH0sXG4gICAgICB7IGNvbDogNywgcm93OiAyLCBoZWF2eTogdHJ1ZSB9LFxuICAgIF0sXG4gICAgZ29sZEJ1ZGdldDogMzUwLFxuICAgIHNpbHZlckJ1ZGdldDogNDgwLFxuICAgIGdvbGRUaW1lU2VjOiAyNCxcbiAgICB0aXA6ICdUaHJlZSBoZWF2eSBjcmF0ZXMhIFJlaW5mb3JjZSB0aGUgc3BpbmUgYWdhaW5zdCA8Yj5odWxsIGJ1Y2tsaW5nPC9iPiB3aGlsZSBrZWVwaW5nIGRlbnNpdHkgdW5kZXIgPGI+MS4wMDwvYj4uJyxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHsgQnVpbGRhYmxlTWF0ZXJpYWxJZCwgTGlxdWlkRGVmLCBMaXF1aWRJZCwgTWF0ZXJpYWxEZWYsIE1hdGVyaWFsSWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBNQVRFUklBTFM6IFJlY29yZDxNYXRlcmlhbElkLCBNYXRlcmlhbERlZj4gPSB7XG4gIGNvcms6IHtcbiAgICBpZDogJ2NvcmsnLFxuICAgIG5hbWU6ICdDb3JrIEJsb2NrJyxcbiAgICBzaG9ydE5hbWU6ICdDb3JrJyxcbiAgICB0ZXh0dXJlS2V5OiAnYmxvY2tfY29yaycsXG4gICAgbWFzczogMC4yNSxcbiAgICB2b2x1bWU6IDEuMCxcbiAgICBzdHJlbmd0aDogMi4yLFxuICAgIGNvc3Q6IDEwLFxuICAgIGJ1aWxkYWJsZTogdHJ1ZSxcbiAgICBjb2xvckhleDogMHhkOGE4NmEsXG4gICAgZGVzY3JpcHRpb246ICdVbHRyYS1saWdodCBmbG9hdGF0aW9uLCBidXQgZnJhZ2lsZSB1bmRlciBoZWF2eSBjYXJnby4nLFxuICB9LFxuICB3b29kOiB7XG4gICAgaWQ6ICd3b29kJyxcbiAgICBuYW1lOiAnT2FrIFdvb2QnLFxuICAgIHNob3J0TmFtZTogJ1dvb2QnLFxuICAgIHRleHR1cmVLZXk6ICdibG9ja193b29kJyxcbiAgICBtYXNzOiAwLjYwLFxuICAgIHZvbHVtZTogMS4wLFxuICAgIHN0cmVuZ3RoOiA1LjQsXG4gICAgY29zdDogMTUsXG4gICAgYnVpbGRhYmxlOiB0cnVlLFxuICAgIGNvbG9ySGV4OiAweGMyODEzYixcbiAgICBkZXNjcmlwdGlvbjogJ0J1b3lhbnQgY2xhc3NpYyBodWxsIHBsYW5rcyB3aXRoIGJhbGFuY2VkIHN0cmVuZ3RoLicsXG4gIH0sXG4gIGFsdW1pbnVtOiB7XG4gICAgaWQ6ICdhbHVtaW51bScsXG4gICAgbmFtZTogJ0FsdW1pbnVtJyxcbiAgICBzaG9ydE5hbWU6ICdBbHVtLicsXG4gICAgdGV4dHVyZUtleTogJ2Jsb2NrX2FsdW1pbnVtJyxcbiAgICBtYXNzOiAxLjM1LFxuICAgIHZvbHVtZTogMS4wLFxuICAgIHN0cmVuZ3RoOiAxMi4wLFxuICAgIGNvc3Q6IDI1LFxuICAgIGJ1aWxkYWJsZTogdHJ1ZSxcbiAgICBjb2xvckhleDogMHhhOWMzZDQsXG4gICAgZGVzY3JpcHRpb246ICdTdHVyZHkgbWFyaW5lIGZyYW1lOyBzdG9wcyBkZWNrIGJ1Y2tsaW5nLicsXG4gIH0sXG4gIHN0ZWVsOiB7XG4gICAgaWQ6ICdzdGVlbCcsXG4gICAgbmFtZTogJ1N0ZWVsIFBsYXRlJyxcbiAgICBzaG9ydE5hbWU6ICdTdGVlbCcsXG4gICAgdGV4dHVyZUtleTogJ2Jsb2NrX3N0ZWVsJyxcbiAgICBtYXNzOiAyLjM1LFxuICAgIHZvbHVtZTogMS4wLFxuICAgIHN0cmVuZ3RoOiAyNC4wLFxuICAgIGNvc3Q6IDM1LFxuICAgIGJ1aWxkYWJsZTogdHJ1ZSxcbiAgICBjb2xvckhleDogMHg0YzVkNmIsXG4gICAgZGVzY3JpcHRpb246ICdIZWF2eSByZWluZm9yY2VkIGJ1bGtoZWFkIGZvciBodWdlIGNhcmdvIGxvYWRzLicsXG4gIH0sXG4gIGJhbGxhc3Q6IHtcbiAgICBpZDogJ2JhbGxhc3QnLFxuICAgIG5hbWU6ICdCYWxsYXN0JyxcbiAgICBzaG9ydE5hbWU6ICdCYWxsYXN0JyxcbiAgICB0ZXh0dXJlS2V5OiAnYmxvY2tfYmFsbGFzdCcsXG4gICAgbWFzczogMy4xMCxcbiAgICB2b2x1bWU6IDEuMCxcbiAgICBzdHJlbmd0aDogMTYuMCxcbiAgICBjb3N0OiAyMCxcbiAgICBidWlsZGFibGU6IHRydWUsXG4gICAgY29sb3JIZXg6IDB4M2IzZjQ2LFxuICAgIGRlc2NyaXB0aW9uOiAnRGVuc2UgaXJvbiB0cmltIHdlaWdodCB0byBiYWxhbmNlIHRpbHRlZCBodWxscy4nLFxuICB9LFxuICBjcmF0ZToge1xuICAgIGlkOiAnY3JhdGUnLFxuICAgIG5hbWU6ICdDYXJnbyBDcmF0ZScsXG4gICAgc2hvcnROYW1lOiAnQ3JhdGUnLFxuICAgIHRleHR1cmVLZXk6ICdibG9ja19jcmF0ZScsXG4gICAgbWFzczogMi4yMCxcbiAgICB2b2x1bWU6IDEuMCxcbiAgICBzdHJlbmd0aDogMTAuMCxcbiAgICBjb3N0OiAwLFxuICAgIGJ1aWxkYWJsZTogZmFsc2UsXG4gICAgY29sb3JIZXg6IDB4YjM3NDM1LFxuICAgIGRlc2NyaXB0aW9uOiAnU3RhbmRhcmQgY2FyZ28gY3JhdGUgKDIuMiBrZy9MKS4gS2VlcCBkcnkhJyxcbiAgfSxcbiAgaGVhdnlfY3JhdGU6IHtcbiAgICBpZDogJ2hlYXZ5X2NyYXRlJyxcbiAgICBuYW1lOiAnSGVhdnkgQ3JhdGUnLFxuICAgIHNob3J0TmFtZTogJ0hlYXZ5JyxcbiAgICB0ZXh0dXJlS2V5OiAnYmxvY2tfY3JhdGUnLFxuICAgIG1hc3M6IDMuMDAsXG4gICAgdm9sdW1lOiAxLjAsXG4gICAgc3RyZW5ndGg6IDEwLjAsXG4gICAgY29zdDogMCxcbiAgICBidWlsZGFibGU6IGZhbHNlLFxuICAgIGNvbG9ySGV4OiAweDhmNGUyMixcbiAgICBkZXNjcmlwdGlvbjogJ0hlYXZ5IGlyb24tYm91bmQgY2FyZ28gY3JhdGUgKDMuMCBrZy9MKS4gTmVlZHMgc3Ryb25nIHN1cHBvcnQhJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBCVUlMREFCTEVfT1JERVI6IEJ1aWxkYWJsZU1hdGVyaWFsSWRbXSA9IFtcbiAgJ2NvcmsnLFxuICAnd29vZCcsXG4gICdhbHVtaW51bScsXG4gICdzdGVlbCcsXG4gICdiYWxsYXN0Jyxcbl07XG5cbmV4cG9ydCBjb25zdCBMSVFVSURTOiBSZWNvcmQ8TGlxdWlkSWQsIExpcXVpZERlZj4gPSB7XG4gIGZyZXNod2F0ZXI6IHtcbiAgICBpZDogJ2ZyZXNod2F0ZXInLFxuICAgIG5hbWU6ICdGcmVzaHdhdGVyJyxcbiAgICBkZW5zaXR5OiAxLjAwLFxuICAgIHN1cmZhY2VDb2xvcjogMHgzNTk2YjgsXG4gICAgZGVlcENvbG9yOiAweDE2NTE3MyxcbiAgICBmb2FtQ29sb3I6IDB4ZGZmNmZmLFxuICAgIHdhdmVBbXA6IDQuNSxcbiAgICB2aXNjb3NpdHk6IDEuMCxcbiAgfSxcbiAgb2lsOiB7XG4gICAgaWQ6ICdvaWwnLFxuICAgIG5hbWU6ICdPaWwgU2xpY2snLFxuICAgIGRlbnNpdHk6IDAuODUsXG4gICAgc3VyZmFjZUNvbG9yOiAweDRiNDIzOCxcbiAgICBkZWVwQ29sb3I6IDB4MjIxZDFhLFxuICAgIGZvYW1Db2xvcjogMHg5Yjg5NjksXG4gICAgd2F2ZUFtcDogMy4wLFxuICAgIHZpc2Nvc2l0eTogMS4yNSxcbiAgfSxcbiAgc2FsdHdhdGVyOiB7XG4gICAgaWQ6ICdzYWx0d2F0ZXInLFxuICAgIG5hbWU6ICdTYWx0d2F0ZXInLFxuICAgIGRlbnNpdHk6IDEuMDMsXG4gICAgc3VyZmFjZUNvbG9yOiAweDFkN2Y5ZSxcbiAgICBkZWVwQ29sb3I6IDB4MGQzYjVjLFxuICAgIGZvYW1Db2xvcjogMHhlYmZhZmYsXG4gICAgd2F2ZUFtcDogNi4wLFxuICAgIHZpc2Nvc2l0eTogMS4wNSxcbiAgfSxcbn07XG4iLCAiaW1wb3J0IHsgTWVkYWxUaWVyLCBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdzaW5rX29yX3NhaWxfc2F2ZV92MSc7XG5jb25zdCBtZW1GYWxsYmFjayA9IG5ldyBNYXA8c3RyaW5nLCB1bmtub3duPigpO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgY3VycmVudExldmVsOiAxLFxuICB1bmxvY2tlZExldmVsOiAxLFxuICBtZWRhbHM6IHt9LFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5mdW5jdGlvbiBzYW5pdGl6ZU1lZGFscyhyYXc6IHVua25vd24pOiBSZWNvcmQ8bnVtYmVyLCBNZWRhbFRpZXI+IHtcbiAgY29uc3Qgb3V0OiBSZWNvcmQ8bnVtYmVyLCBNZWRhbFRpZXI+ID0ge307XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSByZXR1cm4gb3V0O1xuICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhyYXcgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgY29uc3QgaWQgPSBOdW1iZXIoayk7XG4gICAgaWYgKE51bWJlci5pc0ludGVnZXIoaWQpICYmICh2ID09PSAnYnJvbnplJyB8fCB2ID09PSAnc2lsdmVyJyB8fCB2ID09PSAnZ29sZCcgfHwgdiA9PT0gJ25vbmUnKSkge1xuICAgICAgb3V0W2lkXSA9IHY7XG4gICAgfVxuICB9XG4gIHJldHVybiBvdXQ7XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU2F2ZURhdGEobWF4TGV2ZWw6IG51bWJlcik6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgbGV0IHJhdzogdW5rbm93biA9IG51bGw7XG4gIHRyeSB7XG4gICAgaWYgKHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlKSB7XG4gICAgICByYXcgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICB3aW5kb3cucGlsbG93Zm9ydC5zdG9yYWdlLmdldChTQVZFX0tFWSwgbnVsbCksXG4gICAgICAgIG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDYwMCkpLFxuICAgICAgXSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGxzID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKFNBVkVfS0VZKTtcbiAgICAgIHJhdyA9IGxzID8gSlNPTi5wYXJzZShscykgOiBtZW1GYWxsYmFjay5nZXQoU0FWRV9LRVkpID8/IG51bGw7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICByYXcgPSBtZW1GYWxsYmFjay5nZXQoU0FWRV9LRVkpID8/IG51bGw7XG4gIH1cblxuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSwgbWVkYWxzOiB7fSB9O1xuICB9XG4gIGNvbnN0IG9iaiA9IHJhdyBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPjtcbiAgY29uc3QgY3VycmVudExldmVsID1cbiAgICB0eXBlb2Ygb2JqLmN1cnJlbnRMZXZlbCA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKG9iai5jdXJyZW50TGV2ZWwpXG4gICAgICA/IE1hdGgubWF4KDEsIE1hdGgubWluKG1heExldmVsLCBNYXRoLmZsb29yKG9iai5jdXJyZW50TGV2ZWwpKSlcbiAgICAgIDogMTtcbiAgY29uc3QgdW5sb2NrZWRMZXZlbCA9XG4gICAgdHlwZW9mIG9iai51bmxvY2tlZExldmVsID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUob2JqLnVubG9ja2VkTGV2ZWwpXG4gICAgICA/IE1hdGgubWF4KDEsIE1hdGgubWluKG1heExldmVsLCBNYXRoLmZsb29yKG9iai51bmxvY2tlZExldmVsKSkpXG4gICAgICA6IDE7XG5cbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGN1cnJlbnRMZXZlbCxcbiAgICB1bmxvY2tlZExldmVsLFxuICAgIG1lZGFsczogc2FuaXRpemVNZWRhbHMob2JqLm1lZGFscyksXG4gICAgbXV0ZWQ6IEJvb2xlYW4ob2JqLm11dGVkKSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHBlcnNpc3RTYXZlRGF0YShkYXRhOiBTYXZlRGF0YSk6IHZvaWQge1xuICBjb25zdCBjb3B5OiBTYXZlRGF0YSA9IHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGN1cnJlbnRMZXZlbDogZGF0YS5jdXJyZW50TGV2ZWwsXG4gICAgdW5sb2NrZWRMZXZlbDogZGF0YS51bmxvY2tlZExldmVsLFxuICAgIG1lZGFsczogeyAuLi5kYXRhLm1lZGFscyB9LFxuICAgIG11dGVkOiBkYXRhLm11dGVkLFxuICB9O1xuICBtZW1GYWxsYmFjay5zZXQoU0FWRV9LRVksIGNvcHkpO1xuICB0cnkge1xuICAgIGlmICh3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZSkge1xuICAgICAgdm9pZCB3aW5kb3cucGlsbG93Zm9ydC5zdG9yYWdlLnNldChTQVZFX0tFWSwgY29weSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShTQVZFX0tFWSwgSlNPTi5zdHJpbmdpZnkoY29weSkpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gU2FuZGJveGVkIGlmcmFtZSB3aXRob3V0IGxvY2FsU3RvcmFnZTsgaW4tbWVtb3J5IGZhbGxiYWNrIHJldGFpbmVkLlxuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKGdldFNhdmU6ICgpID0+IFNhdmVEYXRhKTogKCkgPT4gdm9pZCB7XG4gIGlmICh3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZT8ub25BdXRvU2F2ZSkge1xuICAgIHJldHVybiB3aW5kb3cucGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmUoXG4gICAgICAoKSA9PiAoeyBbU0FWRV9LRVldOiBnZXRTYXZlKCkgfSksXG4gICAgICB7IGludGVydmFsTXM6IDEwMDAwIH1cbiAgICApO1xuICB9XG4gIHJldHVybiAoKSA9PiB7fTtcbn1cbiIsICJpbXBvcnQgeyBHUklEX0NPTFMsIEdSSURfUk9XUyB9IGZyb20gJy4uL2RhdGEvbGV2ZWxzJztcbmltcG9ydCB7IExJUVVJRFMsIE1BVEVSSUFMUyB9IGZyb20gJy4uL2RhdGEvbWF0ZXJpYWxzJztcbmltcG9ydCB7IEJhcmdlU3RhdHMsIExpcXVpZERlZiwgTGlxdWlkSWQsIE1hdGVyaWFsSWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCB0eXBlIEdyaWRDZWxsID0gTWF0ZXJpYWxJZCB8IG51bGw7XG5cbmV4cG9ydCBpbnRlcmZhY2UgQmxvY2tJbnN0YW5jZSB7XG4gIGNvbDogbnVtYmVyO1xuICByb3c6IG51bWJlcjtcbiAgbWF0ZXJpYWw6IE1hdGVyaWFsSWQ7XG4gIG1hc3M6IG51bWJlcjtcbiAgdm9sdW1lOiBudW1iZXI7XG4gIHN0cmVuZ3RoOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVsbEhhbGYge1xuICBibG9ja3M6IEJsb2NrSW5zdGFuY2VbXTtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGFuZ2xlOiBudW1iZXI7XG4gIGFuZ1ZlbDogbnVtYmVyO1xuICBjb21Mb2NhbFg6IG51bWJlcjtcbiAgY29tTG9jYWxZOiBudW1iZXI7XG59XG5cbmV4cG9ydCB0eXBlIFNhaWxPdXRjb21lID1cbiAgfCAnc2FpbGluZydcbiAgfCAnZGVsaXZlcmVkJ1xuICB8ICdzdW5rX2RlbnNpdHknXG4gIHwgJ3N1bmtfcGxpbXNvbGwnXG4gIHwgJ3N1bmtfY3JhdGUnXG4gIHwgJ2J1Y2tsZWQnO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0V2F2ZUhlaWdodCh3b3JsZFg6IG51bWJlciwgdGltZTogbnVtYmVyLCBsaXF1aWQ6IExpcXVpZERlZiwgYmFzZVdhdGVyWTogbnVtYmVyKTogbnVtYmVyIHtcbiAgY29uc3QgdzEgPSBNYXRoLnNpbih3b3JsZFggKiAwLjAxNCArIHRpbWUgKiAyLjEpICogbGlxdWlkLndhdmVBbXA7XG4gIGNvbnN0IHcyID0gTWF0aC5zaW4od29ybGRYICogMC4wMzEgLSB0aW1lICogMS40NSkgKiAobGlxdWlkLndhdmVBbXAgKiAwLjQ1KTtcbiAgcmV0dXJuIGJhc2VXYXRlclkgKyB3MSArIHcyO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYW5hbHl6ZUJhcmdlKGdyaWQ6IEdyaWRDZWxsW11bXSwgbGlxdWlkSWQ6IExpcXVpZElkKTogQmFyZ2VTdGF0cyB7XG4gIGNvbnN0IGxpcXVpZCA9IExJUVVJRFNbbGlxdWlkSWRdO1xuICBjb25zdCBibG9ja3M6IEJsb2NrSW5zdGFuY2VbXSA9IFtdO1xuICBsZXQgdG90YWxNYXNzID0gMDtcbiAgbGV0IHRvdGFsVm9sdW1lID0gMDtcbiAgbGV0IGNvc3QgPSAwO1xuICBsZXQgY3JhdGVDb3VudCA9IDA7XG4gIGxldCB3ZWlnaHRlZENvbCA9IDA7XG4gIGxldCB3ZWlnaHRlZFJvdyA9IDA7XG5cbiAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1JPV1M7IHIrKykge1xuICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9DT0xTOyBjKyspIHtcbiAgICAgIGNvbnN0IG1hdElkID0gZ3JpZFtyXVtjXTtcbiAgICAgIGlmICghbWF0SWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgbWF0ID0gTUFURVJJQUxTW21hdElkXTtcbiAgICAgIGJsb2Nrcy5wdXNoKHtcbiAgICAgICAgY29sOiBjLFxuICAgICAgICByb3c6IHIsXG4gICAgICAgIG1hdGVyaWFsOiBtYXRJZCxcbiAgICAgICAgbWFzczogbWF0Lm1hc3MsXG4gICAgICAgIHZvbHVtZTogbWF0LnZvbHVtZSxcbiAgICAgICAgc3RyZW5ndGg6IG1hdC5zdHJlbmd0aCxcbiAgICAgIH0pO1xuICAgICAgdG90YWxNYXNzICs9IG1hdC5tYXNzO1xuICAgICAgdG90YWxWb2x1bWUgKz0gbWF0LnZvbHVtZTtcbiAgICAgIGNvc3QgKz0gbWF0LmNvc3Q7XG4gICAgICBpZiAobWF0SWQgPT09ICdjcmF0ZScgfHwgbWF0SWQgPT09ICdoZWF2eV9jcmF0ZScpIHtcbiAgICAgICAgY3JhdGVDb3VudCsrO1xuICAgICAgfVxuICAgICAgd2VpZ2h0ZWRDb2wgKz0gYyAqIG1hdC5tYXNzO1xuICAgICAgd2VpZ2h0ZWRSb3cgKz0gciAqIG1hdC5tYXNzO1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGF2Z0RlbnNpdHkgPSB0b3RhbFZvbHVtZSA+IDAgPyB0b3RhbE1hc3MgLyB0b3RhbFZvbHVtZSA6IDA7XG4gIGNvbnN0IGNvbUNvbCA9IHRvdGFsTWFzcyA+IDAgPyB3ZWlnaHRlZENvbCAvIHRvdGFsTWFzcyA6IChHUklEX0NPTFMgLSAxKSAvIDI7XG4gIGNvbnN0IGNvbVJvdyA9IHRvdGFsTWFzcyA+IDAgPyB3ZWlnaHRlZFJvdyAvIHRvdGFsTWFzcyA6IChHUklEX1JPV1MgLSAxKSAvIDI7XG5cbiAgLy8gQ29ubmVjdGl2aXR5IGNoZWNrIHZpYSBCRlMgKDQtbmVpZ2hib3JzKVxuICBsZXQgaXNDb25uZWN0ZWQgPSB0cnVlO1xuICBpZiAoYmxvY2tzLmxlbmd0aCA+IDEpIHtcbiAgICBjb25zdCB2aXNpdGVkID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gICAgY29uc3QgcXVldWU6IEFycmF5PFtudW1iZXIsIG51bWJlcl0+ID0gW1tibG9ja3NbMF0uY29sLCBibG9ja3NbMF0ucm93XV07XG4gICAgdmlzaXRlZC5hZGQoYCR7YmxvY2tzWzBdLmNvbH0sJHtibG9ja3NbMF0ucm93fWApO1xuICAgIHdoaWxlIChxdWV1ZS5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCBbY2MsIGNyXSA9IHF1ZXVlLnNoaWZ0KCkhO1xuICAgICAgY29uc3QgZGlycyA9IFtcbiAgICAgICAgWzEsIDBdLFxuICAgICAgICBbLTEsIDBdLFxuICAgICAgICBbMCwgMV0sXG4gICAgICAgIFswLCAtMV0sXG4gICAgICBdO1xuICAgICAgZm9yIChjb25zdCBbZGMsIGRyXSBvZiBkaXJzKSB7XG4gICAgICAgIGNvbnN0IG5jID0gY2MgKyBkYztcbiAgICAgICAgY29uc3QgbnIgPSBjciArIGRyO1xuICAgICAgICBpZiAobmMgPCAwIHx8IG5jID49IEdSSURfQ09MUyB8fCBuciA8IDAgfHwgbnIgPj0gR1JJRF9ST1dTKSBjb250aW51ZTtcbiAgICAgICAgaWYgKCFncmlkW25yXVtuY10pIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBrZXkgPSBgJHtuY30sJHtucn1gO1xuICAgICAgICBpZiAoIXZpc2l0ZWQuaGFzKGtleSkpIHtcbiAgICAgICAgICB2aXNpdGVkLmFkZChrZXkpO1xuICAgICAgICAgIHF1ZXVlLnB1c2goW25jLCBucl0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIGlzQ29ubmVjdGVkID0gdmlzaXRlZC5zaXplID09PSBibG9ja3MubGVuZ3RoO1xuICB9XG5cbiAgLy8gU3RydWN0dXJhbCBidWNrbGluZyBhbmFseXNpczpcbiAgLy8gMSkgRGlyZWN0IGNydXNoaW5nIHVuZGVyIGhlYXZ5IGNyYXRlcyAvIGJhbGxhc3RcbiAgLy8gMikgQmVuZGluZyBtb21lbnQgYWNyb3NzIHZlcnRpY2FsIGNvbHVtbiBzbGljZXMgKHNwYW4gdG9ycXVlIHZzIGNvbHVtbiBzdHJlbmd0aClcbiAgbGV0IG1heFN0cmVzc1JhdGlvID0gMDtcbiAgbGV0IHdlYWtlc3RDb2wgPSBNYXRoLnJvdW5kKGNvbUNvbCk7XG5cbiAgLy8gUGVyLWNvbHVtbiBzdGF0c1xuICBjb25zdCBjb2xNYXNzID0gbmV3IEFycmF5PG51bWJlcj4oR1JJRF9DT0xTKS5maWxsKDApO1xuICBjb25zdCBjb2xWb2wgPSBuZXcgQXJyYXk8bnVtYmVyPihHUklEX0NPTFMpLmZpbGwoMCk7XG4gIGNvbnN0IGNvbFN0cmVuZ3RoID0gbmV3IEFycmF5PG51bWJlcj4oR1JJRF9DT0xTKS5maWxsKDApO1xuICBjb25zdCBjb2xIYXNIdWxsID0gbmV3IEFycmF5PGJvb2xlYW4+KEdSSURfQ09MUykuZmlsbChmYWxzZSk7XG5cbiAgZm9yIChjb25zdCBiIG9mIGJsb2Nrcykge1xuICAgIGNvbE1hc3NbYi5jb2xdICs9IGIubWFzcztcbiAgICBjb2xWb2xbYi5jb2xdICs9IGIudm9sdW1lO1xuICAgIGlmIChiLm1hdGVyaWFsICE9PSAnY3JhdGUnICYmIGIubWF0ZXJpYWwgIT09ICdoZWF2eV9jcmF0ZScpIHtcbiAgICAgIGNvbFN0cmVuZ3RoW2IuY29sXSArPSBiLnN0cmVuZ3RoO1xuICAgICAgY29sSGFzSHVsbFtiLmNvbF0gPSB0cnVlO1xuICAgIH1cbiAgfVxuXG4gIC8vIENoZWNrIGNydXNoaW5nIGRpcmVjdGx5IGJlbmVhdGggZWFjaCBjcmF0ZVxuICBmb3IgKGNvbnN0IGIgb2YgYmxvY2tzKSB7XG4gICAgaWYgKGIubWF0ZXJpYWwgPT09ICdjcmF0ZScgfHwgYi5tYXRlcmlhbCA9PT0gJ2hlYXZ5X2NyYXRlJykge1xuICAgICAgY29uc3QgYmVsb3cgPSBiLnJvdyArIDEgPCBHUklEX1JPV1MgPyBncmlkW2Iucm93ICsgMV1bYi5jb2xdIDogbnVsbDtcbiAgICAgIGlmICghYmVsb3cpIHtcbiAgICAgICAgLy8gSGFuZ2luZyBjcmF0ZSB3aXRoIG5vIGRpcmVjdCBzdXBwb3J0IHVuZGVybmVhdGghXG4gICAgICAgIGNvbnN0IHN0cmVzcyA9IDEuMTU7XG4gICAgICAgIGlmIChzdHJlc3MgPiBtYXhTdHJlc3NSYXRpbykge1xuICAgICAgICAgIG1heFN0cmVzc1JhdGlvID0gc3RyZXNzO1xuICAgICAgICAgIHdlYWtlc3RDb2wgPSBiLmNvbDtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgYmVsb3dNYXQgPSBNQVRFUklBTFNbYmVsb3ddO1xuICAgICAgICAvLyBBbHNvIGdpdmUgYSBzbWFsbCBib251cyBpZiBzdGFja2VkIGh1bGwgZGlyZWN0bHkgYmVsb3dcbiAgICAgICAgY29uc3QgYmVsb3cyID0gYi5yb3cgKyAyIDwgR1JJRF9ST1dTID8gZ3JpZFtiLnJvdyArIDJdW2IuY29sXSA6IG51bGw7XG4gICAgICAgIGNvbnN0IHN1cHBvcnRTdHJlbmd0aCA9XG4gICAgICAgICAgYmVsb3dNYXQuc3RyZW5ndGggKyAoYmVsb3cyID8gTUFURVJJQUxTW2JlbG93Ml0uc3RyZW5ndGggKiAwLjQ1IDogMCk7XG4gICAgICAgIC8vIEhlYXZ5IGNyYXRlICgzLjApIG9uIGxvbmUgQ29yayAoMi4yKSAtPiAzLjAgLyAyLjIgPSAxLjM2IC0+IEJVQ0tMRVMhXG4gICAgICAgIC8vIFN0YW5kYXJkIGNyYXRlICgyLjIpIG9uIGxvbmUgQ29yayAoMi4yKSAtPiAyLjIgLyAyLjIgPSAxLjAgLT4gYm9yZGVybGluZSBjcmVha1xuICAgICAgICAvLyBIZWF2eSBjcmF0ZSAoMy4wKSBvbiBXb29kICg1LjQpIC0+IDAuNTUgLT4gc2FmZSFcbiAgICAgICAgY29uc3QgY3J1c2hTdHJlc3MgPSBiLm1hc3MgLyBNYXRoLm1heCgwLjUsIHN1cHBvcnRTdHJlbmd0aCk7XG4gICAgICAgIGlmIChjcnVzaFN0cmVzcyA+IG1heFN0cmVzc1JhdGlvKSB7XG4gICAgICAgICAgbWF4U3RyZXNzUmF0aW8gPSBjcnVzaFN0cmVzcztcbiAgICAgICAgICB3ZWFrZXN0Q29sID0gYi5jb2w7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyBDaGVjayBob3Jpem9udGFsIGJlbmRpbmcgbW9tZW50IGF0IGVhY2ggY29sdW1uIGJldHdlZW4gbGVmdG1vc3QgYW5kIHJpZ2h0bW9zdCBibG9ja1xuICBsZXQgbWluQ29sID0gR1JJRF9DT0xTO1xuICBsZXQgbWF4Q29sID0gLTE7XG4gIGZvciAoY29uc3QgYiBvZiBibG9ja3MpIHtcbiAgICBpZiAoYi5jb2wgPCBtaW5Db2wpIG1pbkNvbCA9IGIuY29sO1xuICAgIGlmIChiLmNvbCA+IG1heENvbCkgbWF4Q29sID0gYi5jb2w7XG4gIH1cblxuICBpZiAobWF4Q29sIC0gbWluQ29sID49IDIpIHtcbiAgICBmb3IgKGxldCBjID0gbWluQ29sICsgMTsgYyA8PSBtYXhDb2wgLSAxOyBjKyspIHtcbiAgICAgIC8vIE5ldCBsb2FkID0gZG93bndhcmQgd2VpZ2h0IC0gdXB3YXJkIGJ1b3lhbmN5IHNoYXJlIHBlciBjb2x1bW5cbiAgICAgIGxldCBsZWZ0TW9tZW50ID0gMDtcbiAgICAgIGxldCByaWdodE1vbWVudCA9IDA7XG4gICAgICBmb3IgKGxldCBpID0gbWluQ29sOyBpIDw9IG1heENvbDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IG5ldENvbEZvcmNlID0gY29sTWFzc1tpXSAtIGNvbFZvbFtpXSAqIGF2Z0RlbnNpdHk7XG4gICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmFicyhpIC0gYyk7XG4gICAgICAgIGlmIChpIDwgYykgbGVmdE1vbWVudCArPSBuZXRDb2xGb3JjZSAqIGRpc3Q7XG4gICAgICAgIGlmIChpID4gYykgcmlnaHRNb21lbnQgKz0gbmV0Q29sRm9yY2UgKiBkaXN0O1xuICAgICAgfVxuICAgICAgY29uc3QgYmVuZGluZyA9IE1hdGguYWJzKGxlZnRNb21lbnQpICsgTWF0aC5hYnMocmlnaHRNb21lbnQpO1xuICAgICAgLy8gRWZmZWN0aXZlIGJlbmRpbmcgY2FwYWNpdHkgb2YgY29sdW1uIGMgKGh1bGwgYmxvY2tzIGF0IGNvbHVtbiBjKVxuICAgICAgY29uc3QgY2FwID0gY29sSGFzSHVsbFtjXSA/IGNvbFN0cmVuZ3RoW2NdICogMS4xNSA6IDAuODtcbiAgICAgIGNvbnN0IGJlbmRTdHJlc3MgPSAoYmVuZGluZyAqIDAuNDIpIC8gTWF0aC5tYXgoMC41LCBjYXApO1xuICAgICAgaWYgKGJlbmRTdHJlc3MgPiBtYXhTdHJlc3NSYXRpbykge1xuICAgICAgICBtYXhTdHJlc3NSYXRpbyA9IGJlbmRTdHJlc3M7XG4gICAgICAgIHdlYWtlc3RDb2wgPSBjO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB7XG4gICAgdG90YWxNYXNzLFxuICAgIHRvdGFsVm9sdW1lLFxuICAgIGF2Z0RlbnNpdHksXG4gICAgY29zdCxcbiAgICBibG9ja0NvdW50OiBibG9ja3MubGVuZ3RoLFxuICAgIGNyYXRlQ291bnQsXG4gICAgY29tQ29sLFxuICAgIGNvbVJvdyxcbiAgICBtYXhTdHJlc3NSYXRpbyxcbiAgICB3ZWFrZXN0Q29sLFxuICAgIGlzQ29ubmVjdGVkLFxuICAgIHdpbGxGbG9hdDogdG90YWxWb2x1bWUgPiAwICYmIGF2Z0RlbnNpdHkgPCBsaXF1aWQuZGVuc2l0eSxcbiAgfTtcbn1cblxuZXhwb3J0IGNsYXNzIEJhcmdlU2ltdWxhdGlvbiB7XG4gIHB1YmxpYyBibG9ja3M6IEJsb2NrSW5zdGFuY2VbXSA9IFtdO1xuICBwdWJsaWMgY2VsbFNpemU6IG51bWJlcjtcbiAgcHVibGljIHN0YXRzOiBCYXJnZVN0YXRzO1xuICBwdWJsaWMgbGlxdWlkOiBMaXF1aWREZWY7XG5cbiAgLy8gUmlnaWQtYm9keSBzdGF0ZSAod29ybGQgY29vcmRpbmF0ZXMgb2YgdGhlIGJhcmdlJ3MgY2VudGVyIG9mIG1hc3MpXG4gIHB1YmxpYyB4ID0gMDtcbiAgcHVibGljIHkgPSAwO1xuICBwdWJsaWMgdnggPSAwO1xuICBwdWJsaWMgdnkgPSAwO1xuICBwdWJsaWMgYW5nbGUgPSAwO1xuICBwdWJsaWMgYW5nVmVsID0gMDtcblxuICAvLyBMb2NhbCBDT00gb2Zmc2V0IGluIHBpeGVscyByZWxhdGl2ZSB0byBncmlkICgwLDApIHRvcC1sZWZ0XG4gIHB1YmxpYyBjb21Mb2NhbFggPSAwO1xuICBwdWJsaWMgY29tTG9jYWxZID0gMDtcblxuICAvLyBQbGltc29sbCB3YXRlcmxpbmUgKGluIGxvY2FsIGdyaWQgWSBjb29yZGluYXRlcyByZWxhdGl2ZSB0byBDT00pXG4gIHB1YmxpYyBwbGltc29sbExvY2FsWSA9IDA7XG4gIHB1YmxpYyBwbGltc29sbFN1Ym1lcmdlZCA9IGZhbHNlO1xuICBwdWJsaWMgcGxpbXNvbGxUaW1lciA9IDA7XG4gIHB1YmxpYyBjcmF0ZVdldFRpbWVyID0gMDtcbiAgcHVibGljIHNpbmtEZW5zaXR5VGltZXIgPSAwO1xuXG4gIC8vIEh1bGwgYnVja2xpbmcgc3RhdGVcbiAgcHVibGljIGZsZXhBbW91bnQgPSAwO1xuICBwdWJsaWMgYnVja2xlVGltZXIgPSAwO1xuICBwdWJsaWMgaGFzQnVja2xlZCA9IGZhbHNlO1xuICBwdWJsaWMgaGFsdmVzOiBIdWxsSGFsZltdID0gW107XG4gIHB1YmxpYyBjcmVha1BlbmRpbmcgPSBmYWxzZTtcbiAgcHVibGljIHNuYXBQZW5kaW5nID0gZmFsc2U7XG4gIHB1YmxpYyBzcGxhc2hQZW5kaW5nID0gZmFsc2U7XG4gIHB1YmxpYyBoYXNTcGxhc2hlZCA9IGZhbHNlO1xuXG4gIHB1YmxpYyBlbGFwc2VkU2VjID0gMDtcbiAgcHVibGljIG91dGNvbWU6IFNhaWxPdXRjb21lID0gJ3NhaWxpbmcnO1xuICBwdWJsaWMgZmFpbFJlYXNvbiA9ICcnO1xuXG4gIGNvbnN0cnVjdG9yKFxuICAgIGdyaWQ6IEdyaWRDZWxsW11bXSxcbiAgICBsaXF1aWRJZDogTGlxdWlkSWQsXG4gICAgY2VsbFNpemU6IG51bWJlcixcbiAgICBzdGFydFdvcmxkWDogbnVtYmVyLFxuICAgIHN0YXJ0V29ybGRZOiBudW1iZXJcbiAgKSB7XG4gICAgdGhpcy5jZWxsU2l6ZSA9IGNlbGxTaXplO1xuICAgIHRoaXMubGlxdWlkID0gTElRVUlEU1tsaXF1aWRJZF07XG4gICAgdGhpcy5zdGF0cyA9IGFuYWx5emVCYXJnZShncmlkLCBsaXF1aWRJZCk7XG5cbiAgICBmb3IgKGxldCByID0gMDsgciA8IEdSSURfUk9XUzsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IEdSSURfQ09MUzsgYysrKSB7XG4gICAgICAgIGNvbnN0IG1hdElkID0gZ3JpZFtyXVtjXTtcbiAgICAgICAgaWYgKCFtYXRJZCkgY29udGludWU7XG4gICAgICAgIGNvbnN0IG1hdCA9IE1BVEVSSUFMU1ttYXRJZF07XG4gICAgICAgIHRoaXMuYmxvY2tzLnB1c2goe1xuICAgICAgICAgIGNvbDogYyxcbiAgICAgICAgICByb3c6IHIsXG4gICAgICAgICAgbWF0ZXJpYWw6IG1hdElkLFxuICAgICAgICAgIG1hc3M6IG1hdC5tYXNzLFxuICAgICAgICAgIHZvbHVtZTogbWF0LnZvbHVtZSxcbiAgICAgICAgICBzdHJlbmd0aDogbWF0LnN0cmVuZ3RoLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmNvbUxvY2FsWCA9ICh0aGlzLnN0YXRzLmNvbUNvbCArIDAuNSkgKiBjZWxsU2l6ZTtcbiAgICB0aGlzLmNvbUxvY2FsWSA9ICh0aGlzLnN0YXRzLmNvbVJvdyArIDAuNSkgKiBjZWxsU2l6ZTtcblxuICAgIC8vIFBsYWNlIFBsaW1zb2xsIHdhdGVybGluZSByaWdodCBuZWFyIHRoZSB0b3Agb2YgdGhlIGh1bGwgLyBib3R0b20gb2YgbG93ZXN0IGNyYXRlXG4gICAgbGV0IGxvd2VzdENyYXRlUm93ID0gLTE7XG4gICAgbGV0IG1pbkh1bGxSb3cgPSBHUklEX1JPV1M7XG4gICAgbGV0IG1heEh1bGxSb3cgPSAwO1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJsb2Nrcykge1xuICAgICAgaWYgKGIubWF0ZXJpYWwgPT09ICdjcmF0ZScgfHwgYi5tYXRlcmlhbCA9PT0gJ2hlYXZ5X2NyYXRlJykge1xuICAgICAgICBpZiAoYi5yb3cgPiBsb3dlc3RDcmF0ZVJvdykgbG93ZXN0Q3JhdGVSb3cgPSBiLnJvdztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGlmIChiLnJvdyA8IG1pbkh1bGxSb3cpIG1pbkh1bGxSb3cgPSBiLnJvdztcbiAgICAgICAgaWYgKGIucm93ID4gbWF4SHVsbFJvdykgbWF4SHVsbFJvdyA9IGIucm93O1xuICAgICAgfVxuICAgIH1cbiAgICAvLyBQbGltc29sbCBtYXJrIHNpdHMgYXQgMjAlIGJlbG93IHRvcCBvZiBtYWluIGh1bGwgZGVjayAoYWJvdmUgd2hpY2ggY2FyZ28gZmxvb2RzKVxuICAgIGNvbnN0IGRlY2tMaW5lWSA9XG4gICAgICBsb3dlc3RDcmF0ZVJvdyA+PSAwXG4gICAgICAgID8gKGxvd2VzdENyYXRlUm93ICsgMC44NSkgKiBjZWxsU2l6ZVxuICAgICAgICA6IChtaW5IdWxsUm93ICsgMC4yNSkgKiBjZWxsU2l6ZTtcbiAgICB0aGlzLnBsaW1zb2xsTG9jYWxZID0gZGVja0xpbmVZIC0gdGhpcy5jb21Mb2NhbFk7XG5cbiAgICB0aGlzLnggPSBzdGFydFdvcmxkWDtcbiAgICB0aGlzLnkgPSBzdGFydFdvcmxkWTtcbiAgICB0aGlzLnZ5ID0gMjU7IC8vIGdlbnRsZSBkcm9wIGludG8gd2F0ZXJcbiAgfVxuXG4gIHB1YmxpYyBnZXRCbG9ja1dvcmxkUG9zKGI6IEJsb2NrSW5zdGFuY2UpOiB7IHd4OiBudW1iZXI7IHd5OiBudW1iZXIgfSB7XG4gICAgY29uc3QgbHggPSAoYi5jb2wgKyAwLjUpICogdGhpcy5jZWxsU2l6ZSAtIHRoaXMuY29tTG9jYWxYO1xuICAgIGNvbnN0IGx5ID0gKGIucm93ICsgMC41KSAqIHRoaXMuY2VsbFNpemUgLSB0aGlzLmNvbUxvY2FsWTtcbiAgICAvLyBBZGQgc3VidGxlIFYtYmVuZCBmbGV4IHdoZW4gc3RyZXNzZWRcbiAgICBjb25zdCBiZW5kT2Zmc2V0ID1cbiAgICAgIHRoaXMuZmxleEFtb3VudCAqIE1hdGguYWJzKGIuY29sIC0gdGhpcy5zdGF0cy53ZWFrZXN0Q29sKSAqIDMuMjtcbiAgICBjb25zdCBjb3MgPSBNYXRoLmNvcyh0aGlzLmFuZ2xlKTtcbiAgICBjb25zdCBzaW4gPSBNYXRoLnNpbih0aGlzLmFuZ2xlKTtcbiAgICByZXR1cm4ge1xuICAgICAgd3g6IHRoaXMueCArIGx4ICogY29zIC0gKGx5ICsgYmVuZE9mZnNldCkgKiBzaW4sXG4gICAgICB3eTogdGhpcy55ICsgbHggKiBzaW4gKyAobHkgKyBiZW5kT2Zmc2V0KSAqIGNvcyxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGdldFBsaW1zb2xsV29ybGRQb3MoKTogeyB3eDogbnVtYmVyOyB3eTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IGNvcyA9IE1hdGguY29zKHRoaXMuYW5nbGUpO1xuICAgIGNvbnN0IHNpbiA9IE1hdGguc2luKHRoaXMuYW5nbGUpO1xuICAgIHJldHVybiB7XG4gICAgICB3eDogdGhpcy54IC0gdGhpcy5wbGltc29sbExvY2FsWSAqIHNpbixcbiAgICAgIHd5OiB0aGlzLnkgKyB0aGlzLnBsaW1zb2xsTG9jYWxZICogY29zLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgc3RlcChcbiAgICBkdDogbnVtYmVyLFxuICAgIHRocm90dGxlOiBudW1iZXIsIC8vIC0xIGFzdGVybiwgMCBhdXRvLWNydWlzZSwgKzEgYWhlYWQgYm9vc3RcbiAgICB3YXRlckJhc2VZOiBudW1iZXIsXG4gICAgZGVsaXZlcnlYOiBudW1iZXIsXG4gICAgdGltZTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZFNlYyArPSBkdDtcblxuICAgIGlmICh0aGlzLmhhc0J1Y2tsZWQpIHtcbiAgICAgIHRoaXMuc3RlcEJ1Y2tsZWRIYWx2ZXMoZHQsIHdhdGVyQmFzZVksIHRpbWUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLm91dGNvbWUgIT09ICdzYWlsaW5nJykge1xuICAgICAgLy8gR2VudGxlIHNldHRsZSBhZnRlciB2aWN0b3J5IG9yIHNpbmtpbmdcbiAgICAgIHRoaXMudnggKj0gMC45NDtcbiAgICAgIHRoaXMudnkgKj0gMC45NDtcbiAgICAgIHRoaXMueCArPSB0aGlzLnZ4ICogZHQ7XG4gICAgICB0aGlzLnkgKz0gdGhpcy52eSAqIGR0O1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IEdSQVZJVFkgPSA0MjA7IC8vIHB4L3NeMiBmZWVsXG4gICAgbGV0IG5ldEZ5ID0gMDtcbiAgICBsZXQgbmV0VG9ycXVlID0gMDtcbiAgICBsZXQgc3VibWVyZ2VkQ291bnQgPSAwO1xuICAgIGxldCBjcmF0ZVdldENvdW50ID0gMDtcbiAgICBsZXQgbW9tZW50T2ZJbmVydGlhID0gMDtcblxuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJsb2Nrcykge1xuICAgICAgY29uc3QgbHggPSAoYi5jb2wgKyAwLjUpICogdGhpcy5jZWxsU2l6ZSAtIHRoaXMuY29tTG9jYWxYO1xuICAgICAgY29uc3QgbHkgPSAoYi5yb3cgKyAwLjUpICogdGhpcy5jZWxsU2l6ZSAtIHRoaXMuY29tTG9jYWxZO1xuICAgICAgbW9tZW50T2ZJbmVydGlhICs9IGIubWFzcyAqIChseCAqIGx4ICsgbHkgKiBseSArICh0aGlzLmNlbGxTaXplICogdGhpcy5jZWxsU2l6ZSkgLyA2KTtcblxuICAgICAgY29uc3QgeyB3eCwgd3kgfSA9IHRoaXMuZ2V0QmxvY2tXb3JsZFBvcyhiKTtcbiAgICAgIGNvbnN0IHdhdGVyWSA9IGdldFdhdmVIZWlnaHQod3gsIHRpbWUsIHRoaXMubGlxdWlkLCB3YXRlckJhc2VZKTtcblxuICAgICAgLy8gR3Jhdml0eSBkb3dud2FyZFxuICAgICAgY29uc3QgZmcgPSBiLm1hc3MgKiBHUkFWSVRZO1xuICAgICAgbmV0RnkgKz0gZmc7XG5cbiAgICAgIC8vIEFyY2hpbWVkZXMgdXB3YXJkIGJ1b3lhbmN5IHByb3BvcnRpb25hbCB0byBzdWJtZXJnZWQgZnJhY3Rpb25cbiAgICAgIGNvbnN0IHN1YiA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsICh3eSArIHRoaXMuY2VsbFNpemUgKiAwLjUgLSB3YXRlclkpIC8gdGhpcy5jZWxsU2l6ZSkpO1xuICAgICAgaWYgKHN1YiA+IDApIHtcbiAgICAgICAgc3VibWVyZ2VkQ291bnQgKz0gc3ViO1xuICAgICAgICAvLyBJZiBkZW5zaXR5ID4gbGlxdWlkLmRlbnNpdHksIGJ1b3lhbmN5IGNhbid0IG1hdGNoIHdlaWdodCBldmVuIGF0IDEwMCUgc3VibWVyZ2VkXG4gICAgICAgIGNvbnN0IGZiID0gdGhpcy5saXF1aWQuZGVuc2l0eSAqIGIudm9sdW1lICogc3ViICogR1JBVklUWTtcbiAgICAgICAgbmV0RnkgLT0gZmI7XG5cbiAgICAgICAgLy8gVG9ycXVlIGFyb3VuZCBDT00gZnJvbSBidW95YW5jeSBvZmZzZXQgKGx4X3dvcmxkICogdXB3YXJkX2ZvcmNlKVxuICAgICAgICBjb25zdCByWCA9IHd4IC0gdGhpcy54O1xuICAgICAgICBuZXRUb3JxdWUgLT0gclggKiBmYiAqIDAuODU7XG5cbiAgICAgICAgaWYgKChiLm1hdGVyaWFsID09PSAnY3JhdGUnIHx8IGIubWF0ZXJpYWwgPT09ICdoZWF2eV9jcmF0ZScpICYmIHN1YiA+IDAuNTUpIHtcbiAgICAgICAgICBjcmF0ZVdldENvdW50Kys7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoIXRoaXMuaGFzU3BsYXNoZWQgJiYgc3VibWVyZ2VkQ291bnQgPiAwLjM1KSB7XG4gICAgICB0aGlzLmhhc1NwbGFzaGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuc3BsYXNoUGVuZGluZyA9IHRydWU7XG4gICAgfVxuXG4gICAgY29uc3QgdG90YWxNYXNzID0gTWF0aC5tYXgoMC41LCB0aGlzLnN0YXRzLnRvdGFsTWFzcyk7XG4gICAgbW9tZW50T2ZJbmVydGlhID0gTWF0aC5tYXgobW9tZW50T2ZJbmVydGlhLCB0b3RhbE1hc3MgKiB0aGlzLmNlbGxTaXplICogdGhpcy5jZWxsU2l6ZSAqIDAuOSk7XG5cbiAgICAvLyBSZXN0b3JpbmcgcmlnaHRpbmcgdG9ycXVlIChrZWVwcyBnZW50bGUgaHVsbHMgZnJvbSBmbGlwcGluZyBpbnN0YW50YW5lb3VzbHkpXG4gICAgbmV0VG9ycXVlIC09IE1hdGguc2luKHRoaXMuYW5nbGUpICogdG90YWxNYXNzICogOTUwO1xuXG4gICAgLy8gTGluZWFyICYgYW5ndWxhciBhY2NlbGVyYXRpb25zXG4gICAgY29uc3QgYXkgPSBuZXRGeSAvIHRvdGFsTWFzcztcbiAgICBjb25zdCBhbHBoYSA9IG5ldFRvcnF1ZSAvIG1vbWVudE9mSW5lcnRpYTtcblxuICAgIHRoaXMudnkgKz0gYXkgKiBkdDtcbiAgICB0aGlzLmFuZ1ZlbCArPSBhbHBoYSAqIGR0O1xuXG4gICAgLy8gSHlkcm9keW5hbWljIHdhdGVyIGRhbXBpbmdcbiAgICBjb25zdCB3YXRlclJhdGlvID0gTWF0aC5taW4oMSwgc3VibWVyZ2VkQ291bnQgLyBNYXRoLm1heCgxLCB0aGlzLmJsb2Nrcy5sZW5ndGggKiAwLjQ1KSk7XG4gICAgY29uc3QgbGluRGFtcCA9IE1hdGguZXhwKC0oMS4yICsgMy40ICogd2F0ZXJSYXRpbyAqIHRoaXMubGlxdWlkLnZpc2Nvc2l0eSkgKiBkdCk7XG4gICAgY29uc3QgYW5nRGFtcCA9IE1hdGguZXhwKC0oMS44ICsgNC4yICogd2F0ZXJSYXRpbyAqIHRoaXMubGlxdWlkLnZpc2Nvc2l0eSkgKiBkdCk7XG4gICAgdGhpcy52eSAqPSBsaW5EYW1wO1xuICAgIHRoaXMuYW5nVmVsICo9IGFuZ0RhbXA7XG5cbiAgICAvLyBQcm9wdWxzaW9uOiBnZW50bGUgYXV0b21hdGljIGhhcmJvciBjcnVpc2Ugb25jZSBzcGxhc2hlZCwgYm9vc3RlZCBieSBwbGF5ZXIgdGhyb3R0bGVcbiAgICBpZiAodGhpcy5oYXNTcGxhc2hlZCkge1xuICAgICAgbGV0IHRhcmdldFNwZWVkID0gODg7IC8vIHJlbGF4ZWQgYXV0by1jcnVpc2Ugc3BlZWRcbiAgICAgIGlmICh0aHJvdHRsZSA+IDApIHRhcmdldFNwZWVkID0gMTYyOyAvLyBGdWxsIEFoZWFkIVxuICAgICAgZWxzZSBpZiAodGhyb3R0bGUgPCAwKSB0YXJnZXRTcGVlZCA9IC00MjsgLy8gQXN0ZXJuIC8gQnJha2VcblxuICAgICAgLy8gSGVhdmllci9kZWVwZXIgYmFyZ2VzIGFjY2VsZXJhdGUgc2xpZ2h0bHkgc2xvd2VyXG4gICAgICBjb25zdCBhY2NlbCA9IDE4MCAvIE1hdGgubWF4KDAuOCwgTWF0aC5zcXJ0KHRvdGFsTWFzcyAqIDAuMjUpKTtcbiAgICAgIGNvbnN0IGRpZmYgPSB0YXJnZXRTcGVlZCAtIHRoaXMudng7XG4gICAgICB0aGlzLnZ4ICs9IE1hdGguc2lnbihkaWZmKSAqIE1hdGgubWluKE1hdGguYWJzKGRpZmYpLCBhY2NlbCAqIGR0KTtcbiAgICB9XG5cbiAgICB0aGlzLnggKz0gdGhpcy52eCAqIGR0O1xuICAgIHRoaXMueSArPSB0aGlzLnZ5ICogZHQ7XG4gICAgdGhpcy5hbmdsZSArPSB0aGlzLmFuZ1ZlbCAqIGR0O1xuICAgIHRoaXMuYW5nbGUgPSBNYXRoLm1heCgtMS4xNSwgTWF0aC5taW4oMS4xNSwgdGhpcy5hbmdsZSkpO1xuXG4gICAgLy8gRG9uJ3QgYmFjayB1cCBwYXN0IHRoZSBsYXVuY2ggZG9ja1xuICAgIGlmICh0aGlzLnggPCAxODApIHtcbiAgICAgIHRoaXMueCA9IDE4MDtcbiAgICAgIGlmICh0aGlzLnZ4IDwgMCkgdGhpcy52eCA9IDA7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgSHVsbCBCdWNrbGluZyFcbiAgICBpZiAodGhpcy5oYXNTcGxhc2hlZCAmJiB0aGlzLnN0YXRzLm1heFN0cmVzc1JhdGlvID4gMC43Mikge1xuICAgICAgY29uc3QgdGFyZ2V0RmxleCA9IE1hdGgubWluKDEuNSwgKHRoaXMuc3RhdHMubWF4U3RyZXNzUmF0aW8gLSAwLjY4KSAqIDEuOSk7XG4gICAgICB0aGlzLmZsZXhBbW91bnQgKz0gKHRhcmdldEZsZXggLSB0aGlzLmZsZXhBbW91bnQpICogTWF0aC5taW4oMSwgZHQgKiA0KTtcbiAgICAgIGlmICh0aGlzLnN0YXRzLm1heFN0cmVzc1JhdGlvID4gMS4wKSB7XG4gICAgICAgIGlmICh0aGlzLmJ1Y2tsZVRpbWVyID09PSAwKSB7XG4gICAgICAgICAgdGhpcy5jcmVha1BlbmRpbmcgPSB0cnVlO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuYnVja2xlVGltZXIgKz0gZHQ7XG4gICAgICAgIGlmICh0aGlzLmJ1Y2tsZVRpbWVyID49IDAuNDgpIHtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJCdWNrbGVTbmFwKCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgUGxpbXNvbGwgV2F0ZXJsaW5lXG4gICAgY29uc3QgcGxpbSA9IHRoaXMuZ2V0UGxpbXNvbGxXb3JsZFBvcygpO1xuICAgIGNvbnN0IHBsaW1XYXRlclkgPSBnZXRXYXZlSGVpZ2h0KHBsaW0ud3gsIHRpbWUsIHRoaXMubGlxdWlkLCB3YXRlckJhc2VZKTtcbiAgICB0aGlzLnBsaW1zb2xsU3VibWVyZ2VkID0gcGxpbS53eSA+IHBsaW1XYXRlclkgKyAzO1xuXG4gICAgLy8gMSkgRGVuc2l0eSBleGNlZWRzIGxpcXVpZCBkZW5zaXR5IC0+IHNpbmtzIVxuICAgIGlmICh0aGlzLnN0YXRzLmF2Z0RlbnNpdHkgPj0gdGhpcy5saXF1aWQuZGVuc2l0eSkge1xuICAgICAgdGhpcy5zaW5rRGVuc2l0eVRpbWVyICs9IGR0O1xuICAgICAgLy8gRXh0cmEgZmxvb2QgcHVsbCBvbmNlIHVuZGVyd2F0ZXJcbiAgICAgIGlmICh0aGlzLnBsaW1zb2xsU3VibWVyZ2VkKSB7XG4gICAgICAgIHRoaXMudnkgKz0gNDUgKiBkdDtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNpbmtEZW5zaXR5VGltZXIgPiAxLjY1KSB7XG4gICAgICAgIHRoaXMub3V0Y29tZSA9ICdzdW5rX2RlbnNpdHknO1xuICAgICAgICB0aGlzLmZhaWxSZWFzb24gPSBgU3VuayEgQXZlcmFnZSBkZW5zaXR5ICgke3RoaXMuc3RhdHMuYXZnRGVuc2l0eS50b0ZpeGVkKDIpfSBnL2NtXHUwMEIzKSB3YXMgbm90IGJlbG93ICR7dGhpcy5saXF1aWQubmFtZX0ncyBkZW5zaXR5ICgke3RoaXMubGlxdWlkLmRlbnNpdHkudG9GaXhlZCgyKX0gZy9jbVx1MDBCMykuIEFkZCBsaWdodGVyIENvcmsgb3IgV29vZCBibG9ja3MgdG8gaW5jcmVhc2Ugdm9sdW1lIWA7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zaW5rRGVuc2l0eVRpbWVyID0gMDtcbiAgICB9XG5cbiAgICAvLyAyKSBQbGltc29sbCBsaW5lIGZsb29kZWQgKGUuZy4gc2V2ZXJlIHRpbHQgb3Igb3ZlcmxvYWRlZClcbiAgICBpZiAodGhpcy5wbGltc29sbFN1Ym1lcmdlZCAmJiB0aGlzLmhhc1NwbGFzaGVkKSB7XG4gICAgICB0aGlzLnBsaW1zb2xsVGltZXIgKz0gZHQ7XG4gICAgICBpZiAodGhpcy5wbGltc29sbFRpbWVyID4gMi4yKSB7XG4gICAgICAgIHRoaXMub3V0Y29tZSA9ICdzdW5rX3BsaW1zb2xsJztcbiAgICAgICAgdGhpcy5mYWlsUmVhc29uID0gYEZsb29kZWQgYmVsb3cgdGhlIFBsaW1zb2xsIHdhdGVybGluZSEgTG93ZXIgeW91ciBhdmVyYWdlIGRlbnNpdHkgb3IgYmFsYW5jZSB5b3VyIGh1bGwgd2l0aCBCYWxsYXN0IC8gd2lkZXIgcG9udG9vbnMuYDtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnBsaW1zb2xsVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnBsaW1zb2xsVGltZXIgLSBkdCAqIDEuNSk7XG4gICAgfVxuXG4gICAgLy8gMykgQ2FyZ28gQ3JhdGUgc3VibWVyZ2VkXG4gICAgaWYgKGNyYXRlV2V0Q291bnQgPiAwICYmIHRoaXMuaGFzU3BsYXNoZWQpIHtcbiAgICAgIHRoaXMuY3JhdGVXZXRUaW1lciArPSBkdDtcbiAgICAgIGlmICh0aGlzLmNyYXRlV2V0VGltZXIgPiAxLjQ1KSB7XG4gICAgICAgIHRoaXMub3V0Y29tZSA9ICdzdW5rX2NyYXRlJztcbiAgICAgICAgdGhpcy5mYWlsUmVhc29uID0gYENhcmdvIHNvYWtlZCEgQSBjcmF0ZSBkaXBwZWQgdW5kZXJ3YXRlciBkdWUgdG8gaGVhdnkgdGlsdCBvciBsb3cgZnJlZWJvYXJkLiBCYWxhbmNlIGxlZnQvcmlnaHQgd2VpZ2h0IWA7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jcmF0ZVdldFRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5jcmF0ZVdldFRpbWVyIC0gZHQgKiAxLjUpO1xuICAgIH1cblxuICAgIC8vIDQpIFZpY3Rvcnk6IHJlYWNoZWQgdGhlIHJpZ2h0IGRlbGl2ZXJ5IGRvY2shXG4gICAgaWYgKHRoaXMueCA+PSBkZWxpdmVyeVgpIHtcbiAgICAgIHRoaXMub3V0Y29tZSA9ICdkZWxpdmVyZWQnO1xuICAgICAgdGhpcy52eCAqPSAwLjI7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyQnVja2xlU25hcCgpOiB2b2lkIHtcbiAgICB0aGlzLmhhc0J1Y2tsZWQgPSB0cnVlO1xuICAgIHRoaXMuc25hcFBlbmRpbmcgPSB0cnVlO1xuICAgIHRoaXMub3V0Y29tZSA9ICdidWNrbGVkJztcbiAgICB0aGlzLmZhaWxSZWFzb24gPSBgSHVsbCBCdWNrbGVkISBIZWF2eSBjYXJnbyBzbmFwcGVkIHdlYWsgYmxvY2tzIGF0IGNvbHVtbiAke3RoaXMuc3RhdHMud2Vha2VzdENvbCArIDF9LiBSZWluZm9yY2UgdW5kZXIgY3JhdGVzIHdpdGggQWx1bWludW0gb3IgU3RlZWwhYDtcblxuICAgIGNvbnN0IHNwbGl0Q29sID0gdGhpcy5zdGF0cy53ZWFrZXN0Q29sO1xuICAgIGNvbnN0IGxlZnRCbG9ja3MgPSB0aGlzLmJsb2Nrcy5maWx0ZXIoKGIpID0+IGIuY29sIDw9IHNwbGl0Q29sKTtcbiAgICBjb25zdCByaWdodEJsb2NrcyA9IHRoaXMuYmxvY2tzLmZpbHRlcigoYikgPT4gYi5jb2wgPiBzcGxpdENvbCk7XG5cbiAgICBjb25zdCBtYWtlSGFsZiA9IChsaXN0OiBCbG9ja0luc3RhbmNlW10sIGRpcjogbnVtYmVyKTogSHVsbEhhbGYgPT4ge1xuICAgICAgaWYgKGxpc3QubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgYmxvY2tzOiBbXSxcbiAgICAgICAgICB4OiB0aGlzLngsXG4gICAgICAgICAgeTogdGhpcy55LFxuICAgICAgICAgIHZ4OiB0aGlzLnZ4LFxuICAgICAgICAgIHZ5OiB0aGlzLnZ5LFxuICAgICAgICAgIGFuZ2xlOiB0aGlzLmFuZ2xlLFxuICAgICAgICAgIGFuZ1ZlbDogMCxcbiAgICAgICAgICBjb21Mb2NhbFg6IHRoaXMuY29tTG9jYWxYLFxuICAgICAgICAgIGNvbUxvY2FsWTogdGhpcy5jb21Mb2NhbFksXG4gICAgICAgIH07XG4gICAgICB9XG4gICAgICBsZXQgbVN1bSA9IDA7XG4gICAgICBsZXQgY3ggPSAwO1xuICAgICAgbGV0IGN5ID0gMDtcbiAgICAgIGZvciAoY29uc3QgYiBvZiBsaXN0KSB7XG4gICAgICAgIG1TdW0gKz0gYi5tYXNzO1xuICAgICAgICBjeCArPSAoYi5jb2wgKyAwLjUpICogdGhpcy5jZWxsU2l6ZSAqIGIubWFzcztcbiAgICAgICAgY3kgKz0gKGIucm93ICsgMC41KSAqIHRoaXMuY2VsbFNpemUgKiBiLm1hc3M7XG4gICAgICB9XG4gICAgICBjb25zdCBseCA9IGN4IC8gbVN1bTtcbiAgICAgIGNvbnN0IGx5ID0gY3kgLyBtU3VtO1xuICAgICAgY29uc3QgZHggPSBseCAtIHRoaXMuY29tTG9jYWxYO1xuICAgICAgY29uc3QgZHkgPSBseSAtIHRoaXMuY29tTG9jYWxZO1xuICAgICAgY29uc3QgY29zID0gTWF0aC5jb3ModGhpcy5hbmdsZSk7XG4gICAgICBjb25zdCBzaW4gPSBNYXRoLnNpbih0aGlzLmFuZ2xlKTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIGJsb2NrczogbGlzdCxcbiAgICAgICAgeDogdGhpcy54ICsgZHggKiBjb3MgLSBkeSAqIHNpbixcbiAgICAgICAgeTogdGhpcy55ICsgZHggKiBzaW4gKyBkeSAqIGNvcyxcbiAgICAgICAgdng6IHRoaXMudnggKyBkaXIgKiAyNCxcbiAgICAgICAgdnk6IHRoaXMudnkgKyAyMixcbiAgICAgICAgYW5nbGU6IHRoaXMuYW5nbGUsXG4gICAgICAgIGFuZ1ZlbDogZGlyICogLTAuOTUsIC8vIFYtc25hcCBpbndhcmQhXG4gICAgICAgIGNvbUxvY2FsWDogbHgsXG4gICAgICAgIGNvbUxvY2FsWTogbHksXG4gICAgICB9O1xuICAgIH07XG5cbiAgICB0aGlzLmhhbHZlcyA9IFttYWtlSGFsZihsZWZ0QmxvY2tzLCAtMSksIG1ha2VIYWxmKHJpZ2h0QmxvY2tzLCAxKV07XG4gIH1cblxuICBwcml2YXRlIHN0ZXBCdWNrbGVkSGFsdmVzKGR0OiBudW1iZXIsIF93YXRlckJhc2VZOiBudW1iZXIsIF90aW1lOiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGggb2YgdGhpcy5oYWx2ZXMpIHtcbiAgICAgIGgudnkgKz0gMTIwICogZHQ7XG4gICAgICBoLnZ4ICo9IE1hdGguZXhwKC0xLjUgKiBkdCk7XG4gICAgICBoLnZ5ICo9IE1hdGguZXhwKC0xLjIgKiBkdCk7XG4gICAgICBoLmFuZ1ZlbCAqPSBNYXRoLmV4cCgtMS4xICogZHQpO1xuICAgICAgaC54ICs9IGgudnggKiBkdDtcbiAgICAgIGgueSArPSBoLnZ5ICogZHQ7XG4gICAgICBoLmFuZ2xlICs9IGguYW5nVmVsICogZHQ7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgTEVWRUxTIH0gZnJvbSAnLi4vZGF0YS9sZXZlbHMnO1xuaW1wb3J0IHsgQlVJTERBQkxFX09SREVSLCBMSVFVSURTLCBNQVRFUklBTFMgfSBmcm9tICcuLi9kYXRhL21hdGVyaWFscyc7XG5pbXBvcnQgeyBCYXJnZVN0YXRzLCBHYW1lUGhhc2UsIExldmVsRGVmLCBNZWRhbFRpZXIsIFRvb2xJZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBIdWRDYWxsYmFja3Mge1xuICBvblN0YXJ0R2FtZTogKCkgPT4gdm9pZDtcbiAgb25TZWxlY3RUb29sOiAodG9vbDogVG9vbElkKSA9PiB2b2lkO1xuICBvbkxhdW5jaE9yUmVzZXQ6ICgpID0+IHZvaWQ7XG4gIG9uQ2xlYXJIdWxsOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IHZvaWQ7XG4gIG9uU2VsZWN0TGV2ZWw6IChsZXZlbElkOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uTmV4dExldmVsOiAoKSA9PiB2b2lkO1xuICBvblRocm90dGxlQ2hhbmdlOiAoZGlyOiBudW1iZXIpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IEh1ZENhbGxiYWNrcztcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtZ2FtZScpITtcbiAgcHJpdmF0ZSBodWRUb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRvcCcpITtcbiAgcHJpdmF0ZSBodWRCb3R0b20gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJvdHRvbScpITtcbiAgcHJpdmF0ZSBoYXJib3JUaXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGFyYm9yLXRpcCcpITtcblxuICBwcml2YXRlIGVsTGV2ZWxOYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1sZXZlbC1uYW1lJykhO1xuICBwcml2YXRlIGVsQ29zdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtY29zdCcpITtcbiAgcHJpdmF0ZSBlbEdvbGRDYXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWdvbGQtY2FwJykhO1xuICBwcml2YXRlIGVsTGlxdWlkTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxpcXVpZC1sYWJlbCcpITtcbiAgcHJpdmF0ZSBlbE1hc3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLW1hc3MnKSE7XG4gIHByaXZhdGUgZWxWb2wgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXZvbCcpITtcbiAgcHJpdmF0ZSBlbERlbnNpdHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWRlbnNpdHknKSE7XG4gIHByaXZhdGUgZWxHYXVnZUZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWdhdWdlLWZpbGwnKSE7XG4gIHByaXZhdGUgZWxMaXF1aWRNYXJrZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxpcXVpZC1tYXJrZXInKSE7XG4gIHByaXZhdGUgZWxCdW95U3RhdHVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1idW95LXN0YXR1cycpITtcbiAgcHJpdmF0ZSBlbFBsaW1zb2xsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1wbGltc29sbCcpITtcblxuICBwcml2YXRlIGJ0bkxldmVscyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbGV2ZWxzJykhO1xuICBwcml2YXRlIGJ0bkNsZWFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbGVhcicpITtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykhO1xuICBwcml2YXRlIGJ0bkxhdW5jaCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbGF1bmNoJykhO1xuXG4gIHByaXZhdGUgcGFsZXR0ZUJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidWlsZC1wYWxldHRlJykhO1xuICBwcml2YXRlIHNhaWxDb250cm9scyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzYWlsLWNvbnRyb2xzJykhO1xuICBwcml2YXRlIGJ0bkFzdGVybiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tYXN0ZXJuJykhO1xuICBwcml2YXRlIGJ0bkFoZWFkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1haGVhZCcpITtcblxuICBwcml2YXRlIG1vZGFsQmFja2Ryb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtYmFja2Ryb3AnKSE7XG4gIHByaXZhdGUgbW9kYWxDYXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWNhcmQnKSE7XG5cbiAgcHJpdmF0ZSB0b29sQnV0dG9ucyA9IG5ldyBNYXA8VG9vbElkLCBIVE1MQnV0dG9uRWxlbWVudD4oKTtcbiAgcHJpdmF0ZSBjdXJyZW50TWVkYWxzOiBSZWNvcmQ8bnVtYmVyLCBNZWRhbFRpZXI+ID0ge307XG4gIHByaXZhdGUgY3VycmVudExldmVsSWQgPSAxO1xuICBwcml2YXRlIGlzQ29hcnNlUG9pbnRlciA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcyA/PyBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IEh1ZENhbGxiYWNrcykge1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2FsbGJhY2tzO1xuICAgIHRoaXMuYnVpbGRQYWxldHRlQnV0dG9ucygpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFBhbGV0dGVCdXR0b25zKCk6IHZvaWQge1xuICAgIHRoaXMucGFsZXR0ZUJhci5pbm5lckhUTUwgPSAnJztcbiAgICB0aGlzLnRvb2xCdXR0b25zLmNsZWFyKCk7XG5cbiAgICBmb3IgKGNvbnN0IG1hdElkIG9mIEJVSUxEQUJMRV9PUkRFUikge1xuICAgICAgY29uc3QgbWF0ID0gTUFURVJJQUxTW21hdElkXTtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnbWF0LWJ0bic7XG4gICAgICBidG4uZGF0YXNldC50b29sID0gbWF0SWQ7XG4gICAgICBidG4udGl0bGUgPSBtYXQuZGVzY3JpcHRpb247XG4gICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICA8aW1nIGNsYXNzPVwibWF0LWljb25cIiBzcmM9XCJhc3NldHMvc3ByaXRlcy8ke21hdC50ZXh0dXJlS2V5fS5wbmdcIiBhbHQ9XCIke21hdC5zaG9ydE5hbWV9XCIgLz5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1hdC1pbmZvXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJtYXQtbmFtZVwiPiR7bWF0LnNob3J0TmFtZX08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJtYXQtc3RhdFwiPiR7bWF0Lm1hc3MudG9GaXhlZCgyKX0gZy9jbVx1MDBCMyBcdTAwQjcgJCR7bWF0LmNvc3R9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblNlbGVjdFRvb2wobWF0SWQpKTtcbiAgICAgIHRoaXMucGFsZXR0ZUJhci5hcHBlbmRDaGlsZChidG4pO1xuICAgICAgdGhpcy50b29sQnV0dG9ucy5zZXQobWF0SWQsIGJ0bik7XG4gICAgfVxuXG4gICAgLy8gRXJhc2UgdG9vbCBidXR0b25cbiAgICBjb25zdCBlcmFzZUJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgIGVyYXNlQnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICBlcmFzZUJ0bi5jbGFzc05hbWUgPSAnbWF0LWJ0bic7XG4gICAgZXJhc2VCdG4uZGF0YXNldC50b29sID0gJ2VyYXNlJztcbiAgICBlcmFzZUJ0bi50aXRsZSA9ICdSZW1vdmUgaHVsbCBibG9ja3MgKG9yIFJpZ2h0LUNsaWNrKSc7XG4gICAgZXJhc2VCdG4uaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1hdC1pbmZvXCI+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwibWF0LW5hbWVcIiBzdHlsZT1cImNvbG9yOiNiNTM1Mjg7XCI+RXJhc2U8L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwibWF0LXN0YXRcIj4ke3RoaXMuaXNDb2Fyc2VQb2ludGVyID8gJ1RhcCBibG9jaycgOiAnUmlnaHQtQ2xpY2snfTwvc3Bhbj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gICAgZXJhc2VCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblNlbGVjdFRvb2woJ2VyYXNlJykpO1xuICAgIHRoaXMucGFsZXR0ZUJhci5hcHBlbmRDaGlsZChlcmFzZUJ0bik7XG4gICAgdGhpcy50b29sQnV0dG9ucy5zZXQoJ2VyYXNlJywgZXJhc2VCdG4pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0R2FtZSgpKTtcbiAgICB0aGlzLmJ0bkxhdW5jaC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uTGF1bmNoT3JSZXNldCgpKTtcbiAgICB0aGlzLmJ0bkNsZWFyLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25DbGVhckh1bGwoKSk7XG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVNdXRlKCkpO1xuICAgIHRoaXMuYnRuTGV2ZWxzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5vcGVuTGV2ZWxTZWxlY3QoKSk7XG5cbiAgICBjb25zdCBiaW5kSG9sZCA9IChlbDogSFRNTEVsZW1lbnQsIGRpcjogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCBzdGFydCA9IChlOiBFdmVudCkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGVsLmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZScpO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblRocm90dGxlQ2hhbmdlKGRpcik7XG4gICAgICB9O1xuICAgICAgY29uc3QgZW5kID0gKCkgPT4ge1xuICAgICAgICBlbC5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25UaHJvdHRsZUNoYW5nZSgwKTtcbiAgICAgIH07XG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIHN0YXJ0KTtcbiAgICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIGVuZCk7XG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybGVhdmUnLCBlbmQpO1xuICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIGVuZCk7XG4gICAgfTtcblxuICAgIGJpbmRIb2xkKHRoaXMuYnRuQXN0ZXJuLCAtMSk7XG4gICAgYmluZEhvbGQodGhpcy5idG5BaGVhZCwgMSk7XG5cbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLm1vZGFsQmFja2Ryb3AgJiYgdGhpcy5tb2RhbENhcmQuZGF0YXNldC5kaXNtaXNzaWJsZSA9PT0gJ3RydWUnKSB7XG4gICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNldEFjdGl2ZVRvb2wodG9vbDogVG9vbElkKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBbaWQsIGJ0bl0gb2YgdGhpcy50b29sQnV0dG9ucykge1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIGlkID09PSB0b29sKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdTRlg6IE9mZicgOiAnU0ZYOiBPbic7XG4gIH1cblxuICBwdWJsaWMgc2V0TWVkYWxzKG1lZGFsczogUmVjb3JkPG51bWJlciwgTWVkYWxUaWVyPik6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudE1lZGFscyA9IHsgLi4ubWVkYWxzIH07XG4gIH1cblxuICBwdWJsaWMgc2V0UGhhc2UocGhhc2U6IEdhbWVQaGFzZSwgbGV2ZWw6IExldmVsRGVmKTogdm9pZCB7XG4gICAgdGhpcy5jdXJyZW50TGV2ZWxJZCA9IGxldmVsLmlkO1xuICAgIGNvbnN0IGlzVGl0bGUgPSBwaGFzZSA9PT0gJ3RpdGxlJztcblxuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1RpdGxlKTtcbiAgICB0aGlzLmh1ZFRvcC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBpc1RpdGxlKTtcbiAgICB0aGlzLmh1ZEJvdHRvbS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBpc1RpdGxlKTtcbiAgICB0aGlzLmhhcmJvclRpcC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBpc1RpdGxlIHx8IHBoYXNlID09PSAndmljdG9yeScgfHwgcGhhc2UgPT09ICdmYWlsZWQnKTtcblxuICAgIGlmIChpc1RpdGxlKSB7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBsaXF1aWQgPSBMSVFVSURTW2xldmVsLmxpcXVpZF07XG4gICAgdGhpcy5lbExldmVsTmFtZS50ZXh0Q29udGVudCA9IGxldmVsLm5hbWU7XG4gICAgdGhpcy5lbEdvbGRDYXAudGV4dENvbnRlbnQgPSBgJCR7bGV2ZWwuZ29sZEJ1ZGdldH1gO1xuICAgIHRoaXMuZWxMaXF1aWRMYWJlbC50ZXh0Q29udGVudCA9IGAke2xpcXVpZC5uYW1lfSAke2xpcXVpZC5kZW5zaXR5LnRvRml4ZWQoMil9YDtcblxuICAgIC8vIFBvc2l0aW9uIHRoZSBsaXF1aWQgZGVuc2l0eSBtYXJrZXIgb24gdGhlIDAuLjEuNTAgZ2F1Z2Ugc2NhbGVcbiAgICBjb25zdCBwY3QgPSBNYXRoLm1heCgxMCwgTWF0aC5taW4oOTIsIChsaXF1aWQuZGVuc2l0eSAvIDEuNSkgKiAxMDApKTtcbiAgICB0aGlzLmVsTGlxdWlkTWFya2VyLnN0eWxlLmxlZnQgPSBgJHtwY3R9JWA7XG5cbiAgICBjb25zdCBpc0J1aWxkID0gcGhhc2UgPT09ICdidWlsZCc7XG4gICAgdGhpcy5wYWxldHRlQmFyLnN0eWxlLmRpc3BsYXkgPSBpc0J1aWxkID8gJ2ZsZXgnIDogJ25vbmUnO1xuICAgIHRoaXMuc2FpbENvbnRyb2xzLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzQnVpbGQpO1xuICAgIHRoaXMuYnRuQ2xlYXIuc3R5bGUuZGlzcGxheSA9IGlzQnVpbGQgPyAnaW5saW5lLWJsb2NrJyA6ICdub25lJztcblxuICAgIGlmIChpc0J1aWxkKSB7XG4gICAgICB0aGlzLmJ0bkxhdW5jaC50ZXh0Q29udGVudCA9ICdMYXVuY2ggQmFyZ2UnO1xuICAgICAgdGhpcy5idG5MYXVuY2guY2xhc3NMaXN0LnJlbW92ZSgnYnRuLXJlc2V0Jyk7XG4gICAgICB0aGlzLmhhcmJvclRpcC5pbm5lckhUTUwgPSBsZXZlbC50aXA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYnRuTGF1bmNoLnRleHRDb250ZW50ID0gJ1Jlc2V0IHRvIERyeWRvY2snO1xuICAgICAgdGhpcy5idG5MYXVuY2guY2xhc3NMaXN0LmFkZCgnYnRuLXJlc2V0Jyk7XG4gICAgICB0aGlzLmhhcmJvclRpcC5pbm5lckhUTUwgPSB0aGlzLmlzQ29hcnNlUG9pbnRlclxuICAgICAgICA/ICdIb2xkIDxiPkFoZWFkPC9iPiB0byBib29zdCBhY3Jvc3MgdGhlIGhhcmJvciBvciA8Yj5Bc3Rlcm48L2I+IHRvIHRyaW0gc3BlZWQhJ1xuICAgICAgICA6ICdTYWlsaW5nISBIb2xkIDxiPlJpZ2h0IC8gRDwvYj4gZm9yIEZ1bGwgQWhlYWQsIDxiPkxlZnQgLyBBPC9iPiBmb3IgQXN0ZXJuLCA8Yj5SPC9iPiB0byBSZXNldC4nO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVTdGF0cyhcbiAgICBzdGF0czogQmFyZ2VTdGF0cyxcbiAgICBsZXZlbDogTGV2ZWxEZWYsXG4gICAgcGhhc2U6IEdhbWVQaGFzZSxcbiAgICBwbGltc29sbFN1Ym1lcmdlZCA9IGZhbHNlXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGxpcXVpZCA9IExJUVVJRFNbbGV2ZWwubGlxdWlkXTtcbiAgICB0aGlzLmVsQ29zdC50ZXh0Q29udGVudCA9IGAkJHtzdGF0cy5jb3N0fWA7XG4gICAgdGhpcy5lbENvc3Quc3R5bGUuY29sb3IgPSBzdGF0cy5jb3N0ID4gbGV2ZWwuZ29sZEJ1ZGdldCA/ICcjYjUzNTI4JyA6ICcjMTQyODNlJztcblxuICAgIHRoaXMuZWxNYXNzLnRleHRDb250ZW50ID0gc3RhdHMudG90YWxNYXNzLnRvRml4ZWQoMik7XG4gICAgdGhpcy5lbFZvbC50ZXh0Q29udGVudCA9IFN0cmluZyhzdGF0cy50b3RhbFZvbHVtZSk7XG4gICAgdGhpcy5lbERlbnNpdHkudGV4dENvbnRlbnQgPSBgJHtzdGF0cy5hdmdEZW5zaXR5LnRvRml4ZWQoMil9IGcvY21cdTAwQjNgO1xuXG4gICAgY29uc3QgZmlsbFBjdCA9IE1hdGgubWF4KDIsIE1hdGgubWluKDEwMCwgKHN0YXRzLmF2Z0RlbnNpdHkgLyAxLjUpICogMTAwKSk7XG4gICAgdGhpcy5lbEdhdWdlRmlsbC5zdHlsZS53aWR0aCA9IGAke2ZpbGxQY3R9JWA7XG5cbiAgICBjb25zdCByYXRpb1RvTGlxdWlkID0gc3RhdHMuYXZnRGVuc2l0eSAvIGxpcXVpZC5kZW5zaXR5O1xuICAgIHRoaXMuZWxEZW5zaXR5LmNsYXNzTGlzdC5yZW1vdmUoJ3dhcm4nLCAnZGFuZ2VyJyk7XG4gICAgdGhpcy5lbEdhdWdlRmlsbC5jbGFzc0xpc3QucmVtb3ZlKCd3YXJuJywgJ2RhbmdlcicpO1xuXG4gICAgaWYgKHN0YXRzLmF2Z0RlbnNpdHkgPj0gbGlxdWlkLmRlbnNpdHkpIHtcbiAgICAgIHRoaXMuZWxEZW5zaXR5LmNsYXNzTGlzdC5hZGQoJ2RhbmdlcicpO1xuICAgICAgdGhpcy5lbEdhdWdlRmlsbC5jbGFzc0xpc3QuYWRkKCdkYW5nZXInKTtcbiAgICAgIHRoaXMuZWxCdW95U3RhdHVzLnRleHRDb250ZW50ID0gYFdJTEwgU0lOSyAoPj0gJHtsaXF1aWQuZGVuc2l0eS50b0ZpeGVkKDIpfSlgO1xuICAgIH0gZWxzZSBpZiAocmF0aW9Ub0xpcXVpZCA+IDAuODgpIHtcbiAgICAgIHRoaXMuZWxEZW5zaXR5LmNsYXNzTGlzdC5hZGQoJ3dhcm4nKTtcbiAgICAgIHRoaXMuZWxHYXVnZUZpbGwuY2xhc3NMaXN0LmFkZCgnd2FybicpO1xuICAgICAgdGhpcy5lbEJ1b3lTdGF0dXMudGV4dENvbnRlbnQgPSBgTG93IGZyZWVib2FyZCBcdTIwMTQgZmxvYXRzIGJhcmVseWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZWxCdW95U3RhdHVzLnRleHRDb250ZW50ID0gYEZMT0FUUyAoPCAke2xpcXVpZC5kZW5zaXR5LnRvRml4ZWQoMil9IGcvY21cdTAwQjMpYDtcbiAgICB9XG5cbiAgICAvLyBQbGltc29sbCAmIHN0cnVjdHVyYWwgc3RhdHVzIHBpbGxcbiAgICB0aGlzLmVsUGxpbXNvbGwuY2xhc3NMaXN0LnJlbW92ZSgnd2FybicsICdkYW5nZXInKTtcbiAgICBpZiAoIXN0YXRzLmlzQ29ubmVjdGVkICYmIHBoYXNlID09PSAnYnVpbGQnKSB7XG4gICAgICB0aGlzLmVsUGxpbXNvbGwudGV4dENvbnRlbnQgPSAnSFVMTCBTUExJVCEnO1xuICAgICAgdGhpcy5lbFBsaW1zb2xsLmNsYXNzTGlzdC5hZGQoJ2RhbmdlcicpO1xuICAgIH0gZWxzZSBpZiAoc3RhdHMubWF4U3RyZXNzUmF0aW8gPiAxLjApIHtcbiAgICAgIHRoaXMuZWxQbGltc29sbC50ZXh0Q29udGVudCA9ICdCVUNLTEUgUklTSyEnO1xuICAgICAgdGhpcy5lbFBsaW1zb2xsLmNsYXNzTGlzdC5hZGQoJ2RhbmdlcicpO1xuICAgIH0gZWxzZSBpZiAocGxpbXNvbGxTdWJtZXJnZWQgfHwgc3RhdHMuYXZnRGVuc2l0eSA+PSBsaXF1aWQuZGVuc2l0eSkge1xuICAgICAgdGhpcy5lbFBsaW1zb2xsLnRleHRDb250ZW50ID0gJ1BMSU1TT0xMOiBGTE9PRElORyc7XG4gICAgICB0aGlzLmVsUGxpbXNvbGwuY2xhc3NMaXN0LmFkZCgnZGFuZ2VyJyk7XG4gICAgfSBlbHNlIGlmIChzdGF0cy5tYXhTdHJlc3NSYXRpbyA+IDAuNzIgfHwgcmF0aW9Ub0xpcXVpZCA+IDAuODgpIHtcbiAgICAgIHRoaXMuZWxQbGltc29sbC50ZXh0Q29udGVudCA9ICdQTElNU09MTDogQ0FVVElPTic7XG4gICAgICB0aGlzLmVsUGxpbXNvbGwuY2xhc3NMaXN0LmFkZCgnd2FybicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVsUGxpbXNvbGwudGV4dENvbnRlbnQgPSAnUExJTVNPTEw6IFNBRkUnO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzaG93VmljdG9yeU1vZGFsKFxuICAgIGxldmVsOiBMZXZlbERlZixcbiAgICBzdGF0czogQmFyZ2VTdGF0cyxcbiAgICB0aW1lU2VjOiBudW1iZXIsXG4gICAgbWVkYWw6IE1lZGFsVGllclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBoYXNOZXh0ID0gbGV2ZWwuaWQgPCBMRVZFTFMubGVuZ3RoO1xuICAgIGNvbnN0IG1lZGFsTGFiZWwgPVxuICAgICAgbWVkYWwgPT09ICdnb2xkJyA/ICdHT0xEIEhBUkJPUiBNRURBTCcgOiBtZWRhbCA9PT0gJ3NpbHZlcicgPyAnU0lMVkVSIE1FREFMJyA6ICdCUk9OWkUgTUVEQUwnO1xuICAgIGNvbnN0IG1lZGFsQ2xhc3MgPVxuICAgICAgbWVkYWwgPT09ICdnb2xkJyA/ICdtZWRhbC1nb2xkJyA6IG1lZGFsID09PSAnc2lsdmVyJyA/ICdtZWRhbC1zaWx2ZXInIDogJ21lZGFsLWJyb256ZSc7XG5cbiAgICB0aGlzLm1vZGFsQ2FyZC5kYXRhc2V0LmRpc21pc3NpYmxlID0gJ2ZhbHNlJztcbiAgICB0aGlzLm1vZGFsQ2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPkNhcmdvIERlbGl2ZXJlZCE8L2gyPlxuICAgICAgPGRpdiBjbGFzcz1cIm1lZGFsLXJvd1wiPlxuICAgICAgICA8c3BhbiBjbGFzcz1cIm1lZGFsLWJhZGdlICR7bWVkYWxDbGFzc31cIj4ke21lZGFsTGFiZWx9PC9zcGFuPlxuICAgICAgPC9kaXY+XG4gICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIj5cbiAgICAgICAgU3BsZW5kaWQgc2hpcGJ1aWxkaW5nISBZb3VyIGJhcmdlIGNyb3NzZWQgPGI+JHtsZXZlbC5uYW1lfTwvYj4gY2xlYW5seSBhYm92ZSB0aGUgUGxpbXNvbGwgd2F0ZXJsaW5lLlxuICAgICAgPC9wPlxuICAgICAgPGRpdiBjbGFzcz1cInJlcG9ydC1ncmlkXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJyZXBvcnQtY2VsbFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJyZXBvcnQtbGFiZWxcIj5EZW5zaXR5PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInJlcG9ydC12YWxcIj4ke3N0YXRzLmF2Z0RlbnNpdHkudG9GaXhlZCgyKX08L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJyZXBvcnQtY2VsbFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJyZXBvcnQtbGFiZWxcIj5IdWxsIENvc3Q8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicmVwb3J0LXZhbFwiPiQke3N0YXRzLmNvc3R9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwicmVwb3J0LWNlbGxcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicmVwb3J0LWxhYmVsXCI+U2FpbCBUaW1lPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInJlcG9ydC12YWxcIj4ke3RpbWVTZWMudG9GaXhlZCgxKX1zPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYWN0aW9uc1wiPlxuICAgICAgICA8YnV0dG9uIGlkPVwibW9kYWwtcmV0cnlcIiBjbGFzcz1cImJ0bi1uYXZ5XCIgdHlwZT1cImJ1dHRvblwiPlJlYnVpbGQ8L2J1dHRvbj5cbiAgICAgICAgJHtcbiAgICAgICAgICBoYXNOZXh0XG4gICAgICAgICAgICA/IGA8YnV0dG9uIGlkPVwibW9kYWwtbmV4dFwiIGNsYXNzPVwiYnRuLWJyYXNzXCIgdHlwZT1cImJ1dHRvblwiPk5leHQgSGFyYm9yICZyYXJyOzwvYnV0dG9uPmBcbiAgICAgICAgICAgIDogYDxidXR0b24gaWQ9XCJtb2RhbC1uZXh0XCIgY2xhc3M9XCJidG4tYnJhc3NcIiB0eXBlPVwiYnV0dG9uXCI+UGxheSBBZ2FpbjwvYnV0dG9uPmBcbiAgICAgICAgfVxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICB0aGlzLm1vZGFsQ2FyZC5xdWVyeVNlbGVjdG9yKCcjbW9kYWwtcmV0cnknKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uTGF1bmNoT3JSZXNldCgpO1xuICAgIH0pO1xuICAgIHRoaXMubW9kYWxDYXJkLnF1ZXJ5U2VsZWN0b3IoJyNtb2RhbC1uZXh0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbk5leHRMZXZlbCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNob3dGYWlsTW9kYWwocmVhc29uOiBzdHJpbmcsIHN0YXRzOiBCYXJnZVN0YXRzLCBsaXF1aWREZW5zaXR5OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsQ2FyZC5kYXRhc2V0LmRpc21pc3NpYmxlID0gJ2ZhbHNlJztcbiAgICB0aGlzLm1vZGFsQ2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiIHN0eWxlPVwiY29sb3I6I2I1MzUyODtcIj5CYXJnZSBMb3N0ITwvaDI+XG4gICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIj4ke3JlYXNvbn08L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwicmVwb3J0LWdyaWRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInJlcG9ydC1jZWxsXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInJlcG9ydC1sYWJlbFwiPllvdXIgRGVuc2l0eTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJyZXBvcnQtdmFsXCI+JHtzdGF0cy5hdmdEZW5zaXR5LnRvRml4ZWQoMil9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwicmVwb3J0LWNlbGxcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicmVwb3J0LWxhYmVsXCI+TGlxdWlkIExpbWl0PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInJlcG9ydC12YWxcIj4mbHQ7ICR7bGlxdWlkRGVuc2l0eS50b0ZpeGVkKDIpfTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInJlcG9ydC1jZWxsXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInJlcG9ydC1sYWJlbFwiPk1hc3MgLyBWb2w8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicmVwb3J0LXZhbFwiPiR7c3RhdHMudG90YWxNYXNzLnRvRml4ZWQoMSl9IC8gJHtzdGF0cy50b3RhbFZvbHVtZX08L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1hY3Rpb25zXCI+XG4gICAgICAgIDxidXR0b24gaWQ9XCJtb2RhbC1iYWNrLWRyeWRvY2tcIiBjbGFzcz1cImJ0bi1icmFzc1wiIHR5cGU9XCJidXR0b25cIj5SZXR1cm4gdG8gRHJ5ZG9jazwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICB0aGlzLm1vZGFsQ2FyZC5xdWVyeVNlbGVjdG9yKCcjbW9kYWwtYmFjay1kcnlkb2NrJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkxhdW5jaE9yUmVzZXQoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBvcGVuTGV2ZWxTZWxlY3QoKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbENhcmQuZGF0YXNldC5kaXNtaXNzaWJsZSA9ICd0cnVlJztcbiAgICBjb25zdCByb3dzSHRtbCA9IExFVkVMUy5tYXAoKGx2bCkgPT4ge1xuICAgICAgY29uc3QgbGlxID0gTElRVUlEU1tsdmwubGlxdWlkXTtcbiAgICAgIGNvbnN0IG1lZGFsID0gdGhpcy5jdXJyZW50TWVkYWxzW2x2bC5pZF0gPz8gJ25vbmUnO1xuICAgICAgY29uc3QgbWVkYWxUeHQgPVxuICAgICAgICBtZWRhbCA9PT0gJ2dvbGQnXG4gICAgICAgICAgPyAnR09MRCdcbiAgICAgICAgICA6IG1lZGFsID09PSAnc2lsdmVyJ1xuICAgICAgICAgID8gJ1NJTFZFUidcbiAgICAgICAgICA6IG1lZGFsID09PSAnYnJvbnplJ1xuICAgICAgICAgID8gJ0JST05aRSdcbiAgICAgICAgICA6ICdcdTIwMTQnO1xuICAgICAgY29uc3QgY3VyQ2xhc3MgPSBsdmwuaWQgPT09IHRoaXMuY3VycmVudExldmVsSWQgPyAnY3VycmVudCcgOiAnJztcbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJsZXZlbC1yb3cgJHtjdXJDbGFzc31cIiBkYXRhLWxldmVsLWlkPVwiJHtsdmwuaWR9XCI+XG4gICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJsZXZlbC1yb3ctbmFtZVwiPiR7bHZsLm5hbWV9PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibGV2ZWwtcm93LXN1YlwiPiR7bGlxLm5hbWV9ICgke2xpcS5kZW5zaXR5LnRvRml4ZWQoMil9IGcvY21cdTAwQjMpIFx1MDBCNyBHb2xkICZsZTsgJCR7bHZsLmdvbGRCdWRnZXR9PC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImxldmVsLXJvdy1tZWRhbFwiPiR7bWVkYWxUeHR9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICB9KS5qb2luKCcnKTtcblxuICAgIHRoaXMubW9kYWxDYXJkLmlubmVySFRNTCA9IGBcbiAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+SGFyYm9yIExvZ2Jvb2s8L2gyPlxuICAgICAgPGRpdiBjbGFzcz1cImxldmVsLWxpc3RcIj4ke3Jvd3NIdG1sfTwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWFjdGlvbnNcIj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cIm1vZGFsLWNsb3NlXCIgY2xhc3M9XCJidG4tbmF2eVwiIHR5cGU9XCJidXR0b25cIj5DbG9zZTwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICB0aGlzLm1vZGFsQ2FyZC5xdWVyeVNlbGVjdG9yKCcjbW9kYWwtY2xvc2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNsb3NlTW9kYWwoKSk7XG4gICAgdGhpcy5tb2RhbENhcmQucXVlcnlTZWxlY3RvckFsbCgnLmxldmVsLXJvdycpLmZvckVhY2goKHJvdykgPT4ge1xuICAgICAgcm93LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBpZCA9IE51bWJlcigocm93IGFzIEhUTUxFbGVtZW50KS5kYXRhc2V0LmxldmVsSWQpO1xuICAgICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TZWxlY3RMZXZlbChpZCk7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBjbG9zZU1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUNBbkIsc0JBQW1COzs7QUNhWixNQUFNLGVBQU4sTUFBbUI7QUFBQSxJQUNoQjtBQUFBLElBQ0E7QUFBQSxJQUNBLFFBQVE7QUFBQSxJQUNSLFdBQVc7QUFBQSxJQUVuQixZQUFZLE9BQXFCLGVBQWUsT0FBTztBQUNyRCxXQUFLLFFBQVE7QUFDYixXQUFLLFFBQVE7QUFBQSxJQUNmO0FBQUEsSUFFTyxVQUFtQjtBQUN4QixhQUFPLEtBQUs7QUFBQSxJQUNkO0FBQUEsSUFFTyxvQkFBMEI7QUFDL0IsVUFBSSxLQUFLLFNBQVU7QUFDbkIsV0FBSyxXQUFXO0FBQ2hCLFlBQU0sTUFBTSxLQUFLLE1BQU07QUFDdkIsVUFBSSxPQUFPLGFBQWEsT0FBUSxJQUEwQyxTQUFTLFVBQVUsYUFBYTtBQUN4RyxhQUFNLElBQTBDLFFBQVEsT0FBTztBQUFBLE1BQ2pFO0FBQ0EsV0FBSyxVQUFVO0FBQUEsSUFDakI7QUFBQSxJQUVRLFlBQWtCO0FBQ3hCLFVBQUksS0FBSyxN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O0FBQUEsTUFDUixPQUFPLE9BQU87QUFBQSxNQUNkLFFBQVEsT0FBTztBQUFBLE1BQ2YsaUJBQWlCO0FBQUEsTUFDakIsT0FBTztBQUFBLFFBQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUNuQixZQUFZLGVBQUFBLFFBQU8sTUFBTTtBQUFBLE1BQzNCO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTixXQUFXO0FBQUEsUUFDWCxjQUFjO0FBQUEsTUFDaEI7QUFBQSxNQUNBLFdBQVc7QUFBQSxRQUNULFVBQVU7QUFBQSxNQUNaO0FBQUEsTUFDQSxPQUFPLENBQUMsS0FBSztBQUFBLElBQ2YsQ0FBQztBQUdELFNBQUssUUFBUSxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUN2RCxRQUFFLGVBQWU7QUFBQSxJQUNuQixDQUFDO0FBR0QsV0FBTyxPQUFPO0FBQUEsTUFDWixPQUFPO0FBQUEsUUFDTCxRQUFRO0FBQUEsUUFDUixPQUFPO0FBQUEsUUFDUCxPQUFPO0FBQUEsUUFDUCxPQUFPO0FBQUEsUUFDUCxPQUFPO0FBQUEsUUFDUCxZQUFZO0FBQUEsUUFDWixlQUFlO0FBQUEsUUFDZixNQUFNO0FBQUEsUUFDTixjQUFjO0FBQUEsUUFDZCxRQUFRLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLE1BQ3ZCO0FBQUEsTUFDQSxJQUFJLFNBQXVCO0FBQ3pCLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxFQUFFLENBQUM7QUFDbEQsY0FBTSxLQUFLLFVBQVU7QUFDckIsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGdCQUFNLFVBQVUsRUFBRTtBQUFBLFFBQ3BCO0FBQUEsTUFDRjtBQUFBLE1BQ0EsUUFBYztBQUNaLGFBQUssTUFBTSxNQUFNLGVBQWU7QUFBQSxNQUNsQztBQUFBLE1BQ0EsU0FBZTtBQUNiLGFBQUssTUFBTSxPQUFPLGVBQWU7QUFBQSxNQUNuQztBQUFBLE1BQ0EsV0FBVyxTQUF1QjtBQUNoQyxjQUFNLFVBQVUsU0FBUyxJQUFJO0FBQUEsTUFDL0I7QUFBQSxNQUNBLGNBQW9CO0FBQ2xCLGNBQU0sWUFBWTtBQUFBLE1BQ3BCO0FBQUEsTUFDQSxpQkFBdUI7QUFDckIsY0FBTSxlQUFlO0FBQUEsTUFDdkI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
