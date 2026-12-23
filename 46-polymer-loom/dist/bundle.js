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

  // ../tmp/pf-build-phaser-shim-hGIzJA/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-hGIzJA/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/LoomScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/chemistry.ts
  var LOOM_COLS = 9;
  var LOOM_ROWS = 5;
  var MONOMERS = {
    flex: {
      id: "flex",
      name: "Flex-Ene",
      shortTag: "High Stretch",
      chemistryLabel: "Linear Thermoplastic",
      unlockStars: 0,
      spriteKey: "bead_flex",
      iconPath: "assets/sprites/bead_flex.png",
      colorHex: 3728639,
      cssColor: "#38e4ff",
      stiffness: 0.28,
      maxStretch: 2.85,
      tensileStrength: 16,
      restitution: 0.48,
      brittle: false,
      isNatural: false
    },
    elasto: {
      id: "elasto",
      name: "Elasto-Mer",
      shortTag: "Bouncy",
      chemistryLabel: "Coiled Elastomer",
      unlockStars: 0,
      spriteKey: "bead_elasto",
      iconPath: "assets/sprites/bead_elasto.png",
      colorHex: 16740429,
      cssColor: "#ff704d",
      stiffness: 0.44,
      maxStretch: 2.35,
      tensileStrength: 24,
      restitution: 0.94,
      brittle: false,
      isNatural: false
    },
    aramid: {
      id: "aramid",
      name: "Aramid-Link",
      shortTag: "High Tensile",
      chemistryLabel: "Crystalline Aligned Fiber",
      unlockStars: 0,
      spriteKey: "bead_aramid",
      iconPath: "assets/sprites/bead_aramid.png",
      colorHex: 16761147,
      cssColor: "#ffc13b",
      stiffness: 0.84,
      maxStretch: 1.48,
      tensileStrength: 50,
      restitution: 0.55,
      brittle: false,
      isNatural: false
    },
    thermo: {
      id: "thermo",
      name: "Thermo-Resin",
      shortTag: "Rigid Armor",
      chemistryLabel: "Rigid Thermoset Network",
      unlockStars: 3,
      spriteKey: "bead_thermo",
      iconPath: "assets/sprites/bead_thermo.png",
      colorHex: 14244863,
      cssColor: "#d95bff",
      stiffness: 0.95,
      maxStretch: 1.24,
      tensileStrength: 66,
      restitution: 0.35,
      brittle: true,
      isNatural: false
    },
    bio: {
      id: "bio",
      name: "Bio-Cellulose",
      shortTag: "Natural Eco",
      chemistryLabel: "Natural Biopolymer",
      unlockStars: 6,
      spriteKey: "bead_bio",
      iconPath: "assets/sprites/bead_bio.png",
      colorHex: 3728795,
      cssColor: "#38e59b",
      stiffness: 0.68,
      maxStretch: 1.72,
      tensileStrength: 44,
      restitution: 0.68,
      brittle: false,
      isNatural: true
    }
  };
  var MONOMER_ORDER = ["flex", "elasto", "aramid", "thermo", "bio"];
  var CATALYSTS = {
    flexible: {
      id: "flexible",
      name: "Flex Bridge",
      shortTag: "Elastic Link",
      unlockStars: 0,
      colorHex: 6419199,
      cssColor: "#61f2ff",
      stiffnessMul: 0.72,
      stretchMul: 1.25,
      strengthBonus: 8
    },
    covalent: {
      id: "covalent",
      name: "Covalent Lock",
      shortTag: "Tear Resist",
      unlockStars: 0,
      colorHex: 16765276,
      cssColor: "#ffd15c",
      stiffnessMul: 1.15,
      stretchMul: 0.92,
      strengthBonus: 18
    },
    lattice: {
      id: "lattice",
      name: "Thermo Lattice",
      shortTag: "Ultra Rigid",
      unlockStars: 4,
      colorHex: 15104767,
      cssColor: "#e67aff",
      stiffnessMul: 1.38,
      stretchMul: 0.82,
      strengthBonus: 30
    }
  };
  var CATALYST_ORDER = ["flexible", "covalent", "lattice"];
  var CONTRACTS = [
    {
      id: "cling_film",
      index: 1,
      name: "Flexible Cling Film",
      mode: "pull",
      summary: "Weave loose linear chains that stretch smoothly without snapping.",
      hint: "Use Flex-Ene in straight horizontal chains with few or no cross-links.",
      targets: {
        minStressN: 42,
        minStretchPct: 55,
        minIntegrityPct: 75
      },
      pullTargetN: 50,
      pullMaxDistRatio: 0.68,
      impactCount: 0,
      impactMass: 1,
      impactSpeed: 0,
      tearNotch: false,
      parBeadCount: 27
    },
    {
      id: "shock_absorber",
      index: 2,
      name: "Bouncy Shock-Absorber",
      mode: "impact",
      summary: "Catch and rebound 3 falling tungsten impactors cleanly.",
      hint: "Weave Elasto-Mer chains with Flex Bridge cross-links to distribute bounce.",
      targets: {
        requiredImpacts: 3,
        minIntegrityPct: 65
      },
      pullTargetN: 0,
      pullMaxDistRatio: 0,
      impactCount: 3,
      impactMass: 1,
      impactSpeed: 390,
      tearNotch: false,
      parBeadCount: 32
    },
    {
      id: "tear_sail",
      index: 3,
      name: "Tear-Resistant Sail",
      mode: "tear",
      summary: "Survive a 110 N pull even with a center laser notch trying to rip the sheet.",
      hint: "Align Aramid-Link chains and reinforce around the center with Covalent cross-links.",
      targets: {
        minStressN: 110,
        minIntegrityPct: 70
      },
      pullTargetN: 120,
      pullMaxDistRatio: 0.34,
      impactCount: 0,
      impactMass: 1,
      impactSpeed: 0,
      tearNotch: true,
      parBeadCount: 36
    },
    {
      id: "composite_cushion",
      index: 4,
      name: "Composite Impact Shield",
      mode: "impact",
      summary: "Absorb 4 heavy impactor drops without tearing through.",
      hint: "Combine bouncy Elasto-Mer on the top layer with strong Aramid-Link support below.",
      targets: {
        requiredImpacts: 4,
        minIntegrityPct: 72
      },
      pullTargetN: 0,
      pullMaxDistRatio: 0,
      impactCount: 4,
      impactMass: 1.45,
      impactSpeed: 455,
      tearNotch: false,
      parBeadCount: 40
    },
    {
      id: "thermo_armor",
      index: 5,
      name: "Rigid Thermo-Armor",
      mode: "pull",
      summary: "Withstand 175 N extreme tension with minimal stretch (<= 30%).",
      hint: "Heavy cross-linking with Thermo-Resin or Aramid-Link forms a rigid armor lattice.",
      targets: {
        minStressN: 175,
        maxStretchPct: 30,
        minIntegrityPct: 80
      },
      pullTargetN: 190,
      pullMaxDistRatio: 0.24,
      impactCount: 0,
      impactMass: 1,
      impactSpeed: 0,
      tearNotch: false,
      parBeadCount: 42
    },
    {
      id: "eco_membrane",
      index: 6,
      name: "Eco-Composite Membrane",
      mode: "tear",
      summary: "Survive a 155 N notched tear pull using at least 40% natural Bio-Cellulose.",
      hint: "Weave Bio-Cellulose chains backed by covalent or lattice cross-links.",
      targets: {
        minStressN: 155,
        minIntegrityPct: 78,
        minBioRatio: 0.4
      },
      pullTargetN: 168,
      pullMaxDistRatio: 0.32,
      impactCount: 0,
      impactMass: 1,
      impactSpeed: 0,
      tearNotch: true,
      parBeadCount: 42
    },
    {
      id: "sandbox",
      index: 7,
      name: "Free Sandbox Lab",
      mode: "pull",
      summary: "Experiment freely with any monomer, cross-link catalyst, and stress test.",
      hint: "Switch between Pull, Tear, and Impact tests in the bottom dock.",
      targets: {
        minIntegrityPct: 1
      },
      pullTargetN: 220,
      pullMaxDistRatio: 0.65,
      impactCount: 5,
      impactMass: 1.25,
      impactSpeed: 430,
      tearNotch: false,
      parBeadCount: 45,
      isSandbox: true
    }
  ];
  function nodeId(col, row) {
    return `${col},${row}`;
  }
  function buildPresetBlueprint(preset) {
    if (preset === "clear") {
      return { nodes: [], bonds: [] };
    }
    const nodes = [];
    const bonds = [];
    if (preset === "film") {
      const rows = [1, 2, 3];
      for (const r of rows) {
        for (let c = 0; c < LOOM_COLS; c++) {
          nodes.push({ id: nodeId(c, r), col: c, row: r, type: "flex" });
          if (c > 0) {
            bonds.push({ a: nodeId(c - 1, r), b: nodeId(c, r), isCrossLink: false });
          }
        }
      }
      return { nodes, bonds };
    }
    if (preset === "rubber") {
      const rows = [1, 2, 3, 4];
      for (const r of rows) {
        for (let c = 0; c < LOOM_COLS; c++) {
          nodes.push({ id: nodeId(c, r), col: c, row: r, type: "elasto" });
          if (c > 0) {
            bonds.push({ a: nodeId(c - 1, r), b: nodeId(c, r), isCrossLink: false });
          }
        }
      }
      for (let r = 1; r < 4; r++) {
        for (let c = 1; c < LOOM_COLS - 1; c += 2) {
          bonds.push({
            a: nodeId(c, r),
            b: nodeId(c, r + 1),
            isCrossLink: true,
            catalyst: "flexible"
          });
        }
      }
      return { nodes, bonds };
    }
    for (let r = 0; r < LOOM_ROWS; r++) {
      for (let c = 0; c < LOOM_COLS; c++) {
        nodes.push({ id: nodeId(c, r), col: c, row: r, type: "aramid" });
        if (c > 0) {
          bonds.push({ a: nodeId(c - 1, r), b: nodeId(c, r), isCrossLink: false });
        }
      }
    }
    for (let r = 0; r < LOOM_ROWS - 1; r++) {
      for (let c = 1; c < LOOM_COLS - 1; c++) {
        bonds.push({
          a: nodeId(c, r),
          b: nodeId(c, r + 1),
          isCrossLink: true,
          catalyst: "covalent"
        });
        if (c % 2 === 1 && c + 1 < LOOM_COLS - 1) {
          bonds.push({
            a: nodeId(c, r),
            b: nodeId(c + 1, r + 1),
            isCrossLink: true,
            catalyst: "covalent"
          });
        }
      }
    }
    return { nodes, bonds };
  }

  // src/physics/PolymerSim.ts
  var GRID_COLS = 24;
  var GRID_ROWS = 14;
  var PolymerSim = class {
    particles = [];
    bonds = [];
    grid = [];
    impactor = null;
    bounds;
    leftJawX = 0;
    rightJawX = 0;
    baseRightJawX = 0;
    activeMode = "pull";
    contract = null;
    running = false;
    finished = false;
    overdrive = false;
    manualPullOffset = 0;
    metrics = {
      stressN: 0,
      peakStressN: 0,
      stretchPct: 0,
      peakStretchPct: 0,
      integrityPct: 100,
      peakStrain: 0,
      intactBonds: 0,
      totalBonds: 0,
      impactsCaught: 0,
      impactsDropped: 0,
      impactsRequired: 0,
      elapsedSec: 0,
      progress01: 0,
      bioRatio: 0
    };
    pendingSnaps = [];
    pendingBounces = [];
    tearZoneX = 0;
    tearZoneY = 0;
    tearZoneStrength = 0;
    impactSpawnTimer = 0;
    pullDurationSec = 6.5;
    constructor(bounds) {
      this.bounds = bounds;
      this.leftJawX = bounds.loomLeftX;
      this.rightJawX = bounds.loomRightX;
      this.baseRightJawX = bounds.loomRightX;
      this.rebuildGrid();
    }
    updateBounds(bounds) {
      this.bounds = bounds;
      if (!this.running) {
        this.leftJawX = bounds.loomLeftX;
        this.rightJawX = bounds.loomRightX;
        this.baseRightJawX = bounds.loomRightX;
      }
      this.rebuildGrid();
    }
    rebuildGrid() {
      this.grid = [];
      const { leftX, rightX, topY, bottomY } = this.bounds;
      const w = rightX - leftX;
      const h = bottomY - topY;
      for (let r = 0; r <= GRID_ROWS; r++) {
        const row = [];
        const y = topY + h * r / GRID_ROWS;
        for (let c = 0; c <= GRID_COLS; c++) {
          const x = leftX + w * c / GRID_COLS;
          row.push({ baseX: x, baseY: y, x, y, stress: 0 });
        }
        this.grid.push(row);
      }
    }
    getNodePosition(col, row) {
      return {
        x: this.bounds.loomLeftX + col * this.bounds.cellW,
        y: this.bounds.loomTopY + row * this.bounds.cellH
      };
    }
    startTest(blueprint, contract, modeOverride) {
      this.contract = contract;
      this.activeMode = modeOverride ?? contract.mode;
      this.running = true;
      this.finished = false;
      this.overdrive = false;
      this.manualPullOffset = 0;
      this.pendingSnaps = [];
      this.pendingBounces = [];
      this.impactor = null;
      this.impactSpawnTimer = 0.35;
      this.leftJawX = this.bounds.loomLeftX;
      this.rightJawX = this.bounds.loomRightX;
      this.baseRightJawX = this.bounds.loomRightX;
      this.particles = [];
      const indexById = /* @__PURE__ */ new Map();
      let bioCount = 0;
      for (const n of blueprint.nodes) {
        const pos = this.getNodePosition(n.col, n.row);
        const spec = MONOMERS[n.type];
        if (spec.isNatural) bioCount++;
        const idx = this.particles.length;
        indexById.set(n.id, idx);
        this.particles.push({
          id: n.id,
          col: n.col,
          row: n.row,
          type: n.type,
          x: pos.x,
          y: pos.y,
          prevX: pos.x,
          prevY: pos.y,
          baseX: pos.x,
          baseY: pos.y,
          pinnedLeft: n.col === 0,
          pinnedRight: n.col === LOOM_COLS - 1,
          mass: n.type === "thermo" ? 1.3 : n.type === "aramid" ? 1.15 : 1,
          restitution: spec.restitution,
          strain: 0
        });
      }
      const crossCount = new Array(this.particles.length).fill(0);
      for (const b of blueprint.bonds) {
        if (b.isCrossLink) {
          const ai = indexById.get(b.a);
          const bi = indexById.get(b.b);
          if (ai !== void 0 && bi !== void 0) {
            crossCount[ai]++;
            crossCount[bi]++;
          }
        }
      }
      this.bonds = [];
      const centerCol = Math.floor(LOOM_COLS / 2);
      const centerRow = Math.floor(LOOM_ROWS / 2);
      for (const b of blueprint.bonds) {
        const ai = indexById.get(b.a);
        const bi = indexById.get(b.b);
        if (ai === void 0 || bi === void 0) continue;
        const pa = this.particles[ai];
        const pb = this.particles[bi];
        const specA = MONOMERS[pa.type];
        const specB = MONOMERS[pb.type];
        const dx = pb.x - pa.x;
        const dy = pb.y - pa.y;
        const restLen = Math.max(8, Math.hypot(dx, dy));
        let stiffness = (specA.stiffness + specB.stiffness) * 0.5;
        let maxStretch = (specA.maxStretch + specB.maxStretch) * 0.5;
        let tensileStrength = (specA.tensileStrength + specB.tensileStrength) * 0.5;
        let brittle = specA.brittle || specB.brittle;
        let colorHex = specA.colorHex;
        const avgCross = (crossCount[ai] + crossCount[bi]) * 0.5;
        if (avgCross > 0) {
          stiffness = Math.min(0.98, stiffness + avgCross * 0.055);
          tensileStrength += avgCross * 4.5;
          maxStretch = Math.max(1.14, maxStretch - avgCross * 0.06);
        }
        if (b.isCrossLink) {
          const cat = CATALYSTS[b.catalyst ?? "flexible"];
          stiffness = Math.min(0.98, stiffness * cat.stiffnessMul);
          maxStretch = Math.max(1.15, maxStretch * cat.stretchMul);
          tensileStrength += cat.strengthBonus;
          colorHex = cat.colorHex;
          if (b.catalyst === "lattice") {
            brittle = true;
          }
        }
        let notched = false;
        if ((this.activeMode === "tear" || contract.tearNotch) && !b.isCrossLink && (pa.row === centerRow && (pa.col === centerCol || pb.col === centerCol) || pa.row === centerRow - 1 && (pa.col === centerCol || pb.col === centerCol))) {
          notched = true;
          maxStretch = Math.max(1.12, maxStretch * 0.84);
        }
        this.bonds.push({
          aIdx: ai,
          bIdx: bi,
          isCrossLink: b.isCrossLink,
          catalyst: b.catalyst,
          restLen,
          maxLen: restLen * maxStretch,
          stiffness,
          tensileStrength,
          brittle,
          broken: false,
          strain: 0,
          colorHex,
          notched
        });
      }
      this.metrics = {
        stressN: 0,
        peakStressN: 0,
        stretchPct: 0,
        peakStretchPct: 0,
        integrityPct: 100,
        peakStrain: 0,
        intactBonds: this.bonds.length,
        totalBonds: this.bonds.length,
        impactsCaught: 0,
        impactsDropped: 0,
        impactsRequired: contract.impactCount || 3,
        elapsedSec: 0,
        progress01: 0,
        bioRatio: this.particles.length > 0 ? bioCount / this.particles.length : 0
      };
      this.tearZoneX = (this.bounds.loomLeftX + this.bounds.loomRightX) * 0.5;
      this.tearZoneY = (this.bounds.loomTopY + this.bounds.loomBottomY) * 0.5;
      this.tearZoneStrength = 0;
    }
    stopTest() {
      this.running = false;
      this.finished = false;
      this.impactor = null;
      this.leftJawX = this.bounds.loomLeftX;
      this.rightJawX = this.bounds.loomRightX;
      this.tearZoneStrength = 0;
      this.rebuildGrid();
    }
    step(dt) {
      if (!this.running || this.finished) {
        this.relaxGrid(dt);
        return;
      }
      const clampedDt = Math.min(dt, 0.033);
      this.metrics.elapsedSec += clampedDt;
      if (this.activeMode === "pull" || this.activeMode === "tear") {
        this.stepPullMode(clampedDt);
      } else {
        this.stepImpactMode(clampedDt);
      }
      this.updateWarpingGrid(clampedDt);
    }
    stepPullMode(dt) {
      const contract = this.contract;
      const loomW = Math.max(100, this.bounds.loomRightX - this.bounds.loomLeftX);
      const maxPullDist = loomW * (contract?.pullMaxDistRatio ?? 0.52);
      const progress = Math.min(1, this.metrics.elapsedSec / this.pullDurationSec);
      this.metrics.progress01 = progress;
      const ease = progress < 0.85 ? progress / 0.85 : 1;
      if (this.overdrive) {
        this.manualPullOffset += loomW * 0.24 * dt;
      }
      const targetOffset = Math.min(loomW * 0.92, ease * maxPullDist + this.manualPullOffset);
      this.rightJawX = this.baseRightJawX + targetOffset;
      const substeps = 8;
      const subDt = dt / substeps;
      for (let s = 0; s < substeps; s++) {
        this.integrateParticles(subDt, 0);
        this.solveBonds(true);
      }
      this.computeMetrics();
      if (!contract?.isSandbox) {
        if (this.metrics.intactBonds === 0 || this.metrics.integrityPct < 15) {
          this.finished = true;
        } else if (this.metrics.elapsedSec >= this.pullDurationSec && !this.overdrive) {
          this.finished = true;
        }
      } else if (this.metrics.intactBonds === 0) {
        this.finished = true;
      }
    }
    stepImpactMode(dt) {
      const contract = this.contract;
      const required = contract?.impactCount ?? 3;
      this.metrics.impactsRequired = required;
      this.metrics.progress01 = Math.min(1, this.metrics.impactsDropped / Math.max(1, required));
      if (!this.impactor && this.metrics.impactsDropped < required) {
        this.impactSpawnTimer -= dt;
        if (this.impactSpawnTimer <= 0) {
          this.spawnImpactor(contract?.impactMass ?? 1, contract?.impactSpeed ?? 390);
        }
      }
      const substeps = 8;
      const subDt = dt / substeps;
      const gravity = 460;
      for (let s = 0; s < substeps; s++) {
        this.integrateParticles(subDt, 45);
        this.solveBonds(false);
        if (this.impactor && this.impactor.active) {
          this.stepImpactorSubstep(subDt, gravity);
        }
      }
      if (this.impactor && this.impactor.active) {
        this.impactor.trail.push({ x: this.impactor.x, y: this.impactor.y });
        if (this.impactor.trail.length > 14) {
          this.impactor.trail.shift();
        }
      }
      this.computeMetrics();
      if (!contract?.isSandbox) {
        if (this.metrics.impactsDropped >= required && !this.impactor || this.metrics.intactBonds === 0) {
          this.finished = true;
        }
      } else if (this.metrics.impactsDropped >= required && !this.impactor) {
        this.finished = true;
      }
    }
    spawnImpactor(mass, initialSpeed) {
      const centerX = (this.bounds.loomLeftX + this.bounds.loomRightX) * 0.5;
      const jitter = (this.metrics.impactsDropped % 2 === 0 ? -1 : 1) * this.bounds.cellW * 0.45;
      const x = this.metrics.impactsDropped === 0 ? centerX : centerX + jitter;
      const y = this.bounds.topY + 26;
      const radius = Math.max(18, Math.min(28, this.bounds.cellH * 0.42));
      this.impactor = {
        active: true,
        x,
        y,
        vx: 0,
        vy: initialSpeed * 0.72,
        radius,
        mass,
        bounced: false,
        caught: false,
        failed: false,
        trail: []
      };
    }
    stepImpactorSubstep(dt, gravity) {
      const imp = this.impactor;
      if (!imp || !imp.active) return;
      imp.vy += gravity * dt;
      imp.x += imp.vx * dt;
      imp.y += imp.vy * dt;
      let hit = false;
      let avgRestitution = 0.6;
      let hitCount = 0;
      for (const p of this.particles) {
        const dx = imp.x - p.x;
        const dy = imp.y - p.y;
        const dist = Math.hypot(dx, dy);
        const minDist = imp.radius + 14;
        if (dist < minDist && dist > 1e-3) {
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = minDist - dist;
          if (!p.pinnedLeft && !p.pinnedRight) {
            p.x -= nx * overlap * 0.62;
            p.y -= ny * overlap * 0.62;
            p.prevX += nx * imp.mass * 0.85;
            p.prevY -= Math.max(0, imp.vy * dt) * imp.mass * 0.48;
          }
          imp.x += nx * overlap * 0.38;
          imp.y += ny * overlap * 0.38;
          hit = true;
          avgRestitution += p.restitution;
          hitCount++;
        }
      }
      for (const b of this.bonds) {
        if (b.broken) continue;
        const pa = this.particles[b.aIdx];
        const pb = this.particles[b.bIdx];
        const abx = pb.x - pa.x;
        const aby = pb.y - pa.y;
        const abLenSq = abx * abx + aby * aby;
        if (abLenSq < 1) continue;
        const t = Math.max(0, Math.min(1, ((imp.x - pa.x) * abx + (imp.y - pa.y) * aby) / abLenSq));
        const cx = pa.x + abx * t;
        const cy = pa.y + aby * t;
        const dx = imp.x - cx;
        const dy = imp.y - cy;
        const dist = Math.hypot(dx, dy);
        const minDist = imp.radius + 5;
        if (dist < minDist && dist > 1e-3) {
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = minDist - dist;
          if (!pa.pinnedLeft && !pa.pinnedRight) {
            pa.x -= nx * overlap * (1 - t) * 0.65;
            pa.y -= ny * overlap * (1 - t) * 0.65;
          }
          if (!pb.pinnedLeft && !pb.pinnedRight) {
            pb.x -= nx * overlap * t * 0.65;
            pb.y -= ny * overlap * t * 0.65;
          }
          imp.x += nx * overlap * 0.35;
          imp.y += ny * overlap * 0.35;
          b.strain = Math.min(1.2, b.strain + 0.03 * imp.mass);
          hit = true;
          avgRestitution += (pa.restitution + pb.restitution) * 0.5;
          hitCount++;
        }
      }
      if (hit && imp.vy > 35) {
        const rest = hitCount > 0 ? avgRestitution / hitCount : 0.65;
        const impactIntensity = Math.min(1, imp.vy / 480);
        imp.vy = -imp.vy * (0.42 + rest * 0.46);
        imp.vx += (Math.random() - 0.5) * 40;
        if (!imp.bounced) {
          imp.bounced = true;
          this.pendingBounces.push({ x: imp.x, y: imp.y, intensity: impactIntensity });
        }
      }
      if (imp.bounced && imp.vy < -40 && imp.y < this.bounds.loomTopY + this.bounds.cellH * 0.5) {
        imp.active = false;
        imp.caught = true;
        this.metrics.impactsCaught++;
        this.metrics.impactsDropped++;
        this.impactor = null;
        this.impactSpawnTimer = 0.45;
        return;
      }
      if (imp.bounced && Math.abs(imp.vy) < 28 && imp.y < this.bounds.loomBottomY + 24) {
        imp.active = false;
        imp.caught = true;
        this.metrics.impactsCaught++;
        this.metrics.impactsDropped++;
        this.impactor = null;
        this.impactSpawnTimer = 0.45;
        return;
      }
      if (imp.y > this.bounds.bottomY - 12) {
        imp.active = false;
        imp.failed = true;
        this.metrics.impactsDropped++;
        this.impactor = null;
        this.impactSpawnTimer = 0.55;
      }
    }
    integrateParticles(dt, gravityY) {
      const damping = 0.965;
      const jawDelta = this.rightJawX - this.baseRightJawX;
      for (const p of this.particles) {
        p.strain = 0;
        if (p.pinnedLeft) {
          p.x = this.leftJawX;
          p.y = p.baseY;
          p.prevX = p.x;
          p.prevY = p.y;
          continue;
        }
        if (p.pinnedRight) {
          p.x = this.baseRightJawX + jawDelta;
          p.y = p.baseY;
          p.prevX = p.x;
          p.prevY = p.y;
          continue;
        }
        const vx = (p.x - p.prevX) * damping;
        const vy = (p.y - p.prevY) * damping;
        p.prevX = p.x;
        p.prevY = p.y;
        p.x += vx;
        p.y += vy + gravityY * dt * dt;
        p.x = Math.max(this.bounds.leftX + 10, Math.min(this.bounds.rightX - 10, p.x));
        p.y = Math.max(this.bounds.topY + 10, Math.min(this.bounds.bottomY - 10, p.y));
      }
    }
    solveBonds(allowTearSnap) {
      for (let i = 0; i < this.bonds.length; i++) {
        const b = this.bonds[i];
        if (b.broken) continue;
        const pa = this.particles[b.aIdx];
        const pb = this.particles[b.bIdx];
        const dx = pb.x - pa.x;
        const dy = pb.y - pa.y;
        const dist = Math.hypot(dx, dy) || 1e-4;
        const stretchRange = Math.max(4, b.maxLen - b.restLen);
        const strain = Math.max(0, (dist - b.restLen) / stretchRange);
        b.strain = strain;
        pa.strain = Math.max(pa.strain, strain);
        pb.strain = Math.max(pb.strain, strain);
        const snapLimit = allowTearSnap ? 1 : 1.18;
        if (strain >= snapLimit) {
          b.broken = true;
          this.pendingSnaps.push({
            x: (pa.x + pb.x) * 0.5,
            y: (pa.y + pb.y) * 0.5,
            colorHex: b.colorHex,
            brittle: b.brittle
          });
          if (b.brittle) {
            const midX = (pa.x + pb.x) * 0.5;
            const midY = (pa.y + pb.y) * 0.5;
            for (const other of this.bonds) {
              if (other.broken || other === b) continue;
              const oa = this.particles[other.aIdx];
              const ob = this.particles[other.bIdx];
              const ox = (oa.x + ob.x) * 0.5;
              const oy = (oa.y + ob.y) * 0.5;
              if (Math.hypot(ox - midX, oy - midY) < this.bounds.cellW * 1.4 && other.strain > 0.72) {
                other.strain += 0.22;
              }
            }
          }
          continue;
        }
        const diff = (dist - b.restLen) / dist;
        const corr = diff * b.stiffness * 0.5;
        const cx = dx * corr;
        const cy = dy * corr;
        const aPinned = pa.pinnedLeft || pa.pinnedRight;
        const bPinned = pb.pinnedLeft || pb.pinnedRight;
        if (!aPinned && !bPinned) {
          pa.x += cx;
          pa.y += cy;
          pb.x -= cx;
          pb.y -= cy;
        } else if (aPinned && !bPinned) {
          pb.x -= cx * 1.8;
          pb.y -= cy * 1.8;
        } else if (!aPinned && bPinned) {
          pa.x += cx * 1.8;
          pa.y += cy * 1.8;
        }
      }
    }
    computeMetrics() {
      let intact = 0;
      let peakStrain = 0;
      let totalForce = 0;
      let weightedX = 0;
      let weightedY = 0;
      let weightSum = 0;
      for (const b of this.bonds) {
        if (b.broken) continue;
        intact++;
        if (b.strain > peakStrain) peakStrain = b.strain;
        const pa = this.particles[b.aIdx];
        const pb = this.particles[b.bIdx];
        const dx = Math.abs(pb.x - pa.x);
        const dy = Math.abs(pb.y - pa.y);
        const horizFactor = dx / Math.max(1, Math.hypot(dx, dy));
        if (b.strain > 0.01) {
          const bondForce = b.tensileStrength * Math.min(1.18, b.strain * 1.42) * (0.35 + horizFactor * 0.65);
          totalForce += bondForce * 0.215;
        }
        if (b.strain > 0.16) {
          const w = b.strain * b.strain;
          weightedX += (pa.x + pb.x) * 0.5 * w;
          weightedY += (pa.y + pb.y) * 0.5 * w;
          weightSum += w;
        }
      }
      const loomW = Math.max(1, this.bounds.loomRightX - this.bounds.loomLeftX);
      const stretchPct = Math.max(0, (this.rightJawX - this.baseRightJawX) / loomW * 100);
      const integrityPct = this.bonds.length > 0 ? intact / this.bonds.length * 100 : 0;
      this.metrics.intactBonds = intact;
      this.metrics.integrityPct = Math.round(integrityPct);
      this.metrics.peakStrain = Math.min(1, peakStrain);
      this.metrics.stressN = Math.round(totalForce);
      this.metrics.peakStressN = Math.max(this.metrics.peakStressN, this.metrics.stressN);
      this.metrics.stretchPct = Math.round(stretchPct);
      this.metrics.peakStretchPct = Math.max(this.metrics.peakStretchPct, this.metrics.stretchPct);
      if (weightSum > 0.02) {
        this.tearZoneX = weightedX / weightSum;
        this.tearZoneY = weightedY / weightSum;
        this.tearZoneStrength = Math.min(1, peakStrain * 1.15);
      } else {
        this.tearZoneStrength *= 0.92;
      }
    }
    updateWarpingGrid(dt) {
      const smooth = Math.min(1, dt * 12);
      const radius = Math.max(this.bounds.cellW * 3.4, 210);
      const attractors = [];
      if (this.tearZoneStrength > 0.08) {
        attractors.push({
          x: this.tearZoneX,
          y: this.tearZoneY,
          pull: this.tearZoneStrength * 44
        });
      }
      if (this.impactor && this.impactor.active) {
        attractors.push({
          x: this.impactor.x,
          y: this.impactor.y,
          pull: 32
        });
      }
      for (let r = 0; r < this.grid.length; r++) {
        const row = this.grid[r];
        for (let c = 0; c < row.length; c++) {
          const v = row[c];
          let targetX = v.baseX;
          let targetY = v.baseY;
          let stress = 0;
          for (const a of attractors) {
            const dx = a.x - v.baseX;
            const dy = a.y - v.baseY;
            const dist = Math.hypot(dx, dy);
            if (dist < radius && dist > 1) {
              const falloff = Math.pow(1 - dist / radius, 2);
              targetX += dx / dist * a.pull * falloff;
              targetY += dy / dist * a.pull * falloff;
              stress = Math.max(stress, falloff * (a.pull / 28));
            }
          }
          v.x += (targetX - v.x) * smooth;
          v.y += (targetY - v.y) * smooth;
          v.stress += (stress - v.stress) * smooth;
        }
      }
    }
    relaxGrid(dt) {
      const smooth = Math.min(1, dt * 8);
      for (let r = 0; r < this.grid.length; r++) {
        const row = this.grid[r];
        for (let c = 0; c < row.length; c++) {
          const v = row[c];
          v.x += (v.baseX - v.x) * smooth;
          v.y += (v.baseY - v.y) * smooth;
          v.stress += (0 - v.stress) * smooth;
        }
      }
    }
  };

  // src/platform.ts
  var SAVE_KEY = "polymer_loom_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    starsByContract: {},
    currentContractId: "cling_film",
    muted: false
  };
  var memoryFallback = /* @__PURE__ */ new Map();
  function cloneDefault() {
    return {
      schemaVersion: DEFAULT_SAVE.schemaVersion,
      starsByContract: {},
      currentContractId: DEFAULT_SAVE.currentContractId,
      muted: DEFAULT_SAVE.muted
    };
  }
  function hydrateSave(raw) {
    if (!raw || typeof raw !== "object") {
      return cloneDefault();
    }
    const obj = raw;
    const starsRaw = obj.starsByContract;
    const starsByContract = {};
    if (starsRaw && typeof starsRaw === "object") {
      for (const [k, v] of Object.entries(starsRaw)) {
        if (typeof v === "number" && Number.isFinite(v)) {
          starsByContract[k] = Math.max(0, Math.min(3, Math.round(v)));
        }
      }
    }
    return {
      schemaVersion: 1,
      starsByContract,
      currentContractId: typeof obj.currentContractId === "string" && obj.currentContractId.length > 0 ? obj.currentContractId : DEFAULT_SAVE.currentContractId,
      muted: Boolean(obj.muted)
    };
  }
  async function loadSaveData() {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage?.get) {
      try {
        const raw = await Promise.race([
          pfStorage.get(SAVE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 500))
        ]);
        return hydrateSave(raw);
      } catch {
        return cloneDefault();
      }
    }
    try {
      const rawStr = window.localStorage.getItem(SAVE_KEY);
      if (rawStr) {
        return hydrateSave(JSON.parse(rawStr));
      }
    } catch {
      const mem = memoryFallback.get(SAVE_KEY);
      if (mem) return hydrateSave(mem);
    }
    return cloneDefault();
  }
  function saveGameData(data) {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage?.set) {
      pfStorage.set(SAVE_KEY, data).catch(() => {
      });
      return;
    }
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch {
      memoryFallback.set(SAVE_KEY, data);
    }
  }
  function registerAutoSave(getSnapshot) {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage?.onAutoSave) {
      return pfStorage.onAutoSave(() => ({ [SAVE_KEY]: getSnapshot() }), {
        intervalMs: 12e3
      });
    }
    return () => {
    };
  }
  function getTotalStars(data) {
    let sum = 0;
    for (const val of Object.values(data.starsByContract)) {
      if (Number.isFinite(val)) sum += val;
    }
    return sum;
  }

  // src/scenes/LoomScene.ts
  var LoomScene = class extends import_phaser.default.Scene {
    phase = "title";
    currentContract = CONTRACTS[0];
    activeTestMode = "pull";
    sim;
    saveData;
    audio;
    hud;
    nodes = /* @__PURE__ */ new Map();
    bonds = [];
    selectedTool = "weave";
    selectedMonomer = "flex";
    selectedCatalyst = "flexible";
    isPointerDown = false;
    dragStartNodeId = null;
    lastDragNodeId = null;
    pointerX = 0;
    pointerY = 0;
    hoverNodeId = null;
    // Phaser display objects (recreated in create())
    bgImage;
    gridGfx;
    bondGfx;
    fxGfx;
    leftJawSprite;
    rightJawSprite;
    impactorSprite;
    beadSprites = /* @__PURE__ */ new Map();
    sparks = [];
    rings = [];
    titleWaveTime = 0;
    isPaused = false;
    resizeHandler;
    constructor() {
      super({ key: "LoomScene" });
    }
    attachServices(save, sound, hud) {
      this.saveData = save;
      this.audio = sound;
      this.hud = hud;
    }
    preload() {
      this.load.image("lab_stage", "assets/backgrounds/lab_stage.png");
      this.load.image("bead_flex", "assets/sprites/bead_flex.png");
      this.load.image("bead_elasto", "assets/sprites/bead_elasto.png");
      this.load.image("bead_aramid", "assets/sprites/bead_aramid.png");
      this.load.image("bead_thermo", "assets/sprites/bead_thermo.png");
      this.load.image("bead_bio", "assets/sprites/bead_bio.png");
      this.load.image("impactor", "assets/sprites/impactor.png");
      this.load.image("clamp_jaw", "assets/sprites/clamp_jaw.png");
    }
    create() {
      this.phase = "title";
      this.isPointerDown = false;
      this.dragStartNodeId = null;
      this.lastDragNodeId = null;
      this.hoverNodeId = null;
      this.sparks = [];
      this.rings = [];
      this.beadSprites.clear();
      const bounds = this.computeBounds(this.scale.width, this.scale.height);
      this.sim = new PolymerSim(bounds);
      this.bgImage = this.add.image(this.scale.width * 0.5, this.scale.height * 0.5, "lab_stage");
      this.bgImage.setDepth(0);
      this.gridGfx = this.add.graphics().setDepth(2);
      this.bondGfx = this.add.graphics().setDepth(5);
      this.fxGfx = this.add.graphics().setDepth(12);
      this.leftJawSprite = this.add.image(bounds.loomLeftX, (bounds.loomTopY + bounds.loomBottomY) * 0.5, "clamp_jaw");
      this.leftJawSprite.setOrigin(0.76, 0.5).setDepth(6);
      this.rightJawSprite = this.add.image(bounds.loomRightX, (bounds.loomTopY + bounds.loomBottomY) * 0.5, "clamp_jaw");
      this.rightJawSprite.setFlipX(true).setOrigin(0.24, 0.5).setDepth(6);
      this.impactorSprite = this.add.image(-500, -500, "impactor");
      this.impactorSprite.setDepth(11).setVisible(false);
      const savedContract = CONTRACTS.find((c) => c.id === this.saveData?.currentContractId) ?? CONTRACTS[0];
      this.currentContract = savedContract;
      this.activeTestMode = savedContract.mode;
      this.loadBlueprint(buildPresetBlueprint("film"));
      this.applyLayout(this.scale.width, this.scale.height);
      this.input.on("pointerdown", this.handlePointerDown, this);
      this.input.on("pointermove", this.handlePointerMove, this);
      this.input.on("pointerup", this.handlePointerUp, this);
      this.resizeHandler = (gameSize) => {
        this.applyLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
        this.audio?.updateTensionHum(0, false);
      });
      if (this.hud && this.saveData) {
        this.hud.setMuted(this.saveData.muted);
        this.hud.refreshProgress(this.saveData, this.currentContract, this.activeTestMode);
        this.hud.showTitle();
      }
    }
    computeBounds(w, h) {
      const compact = h < 480 || w < 860;
      const topReserve = compact ? 104 : 132;
      const bottomReserve = compact ? 66 : 86;
      const sidePad = Math.max(24, w * 0.045);
      const leftX = sidePad;
      const rightX = Math.max(leftX + 260, w - sidePad);
      const topY = topReserve;
      const bottomY = Math.max(topY + 150, h - bottomReserve);
      const chamberW = rightX - leftX;
      const chamberH = bottomY - topY;
      const loomW = Math.min(chamberW * 0.56, 620);
      const loomH = Math.min(chamberH * 0.72, 310);
      const loomLeftX = leftX + Math.max(46, chamberW * 0.13);
      const loomRightX = loomLeftX + loomW;
      const centerY = topY + chamberH * 0.5;
      const loomTopY = centerY - loomH * 0.5;
      const loomBottomY = centerY + loomH * 0.5;
      return {
        leftX,
        rightX,
        topY,
        bottomY,
        loomLeftX,
        loomRightX,
        loomTopY,
        loomBottomY,
        cellW: loomW / (LOOM_COLS - 1),
        cellH: loomH / (LOOM_ROWS - 1)
      };
    }
    applyLayout(w, h) {
      const bounds = this.computeBounds(w, h);
      this.sim.updateBounds(bounds);
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      const loomH = bounds.loomBottomY - bounds.loomTopY;
      const jawScale = Math.max(0.32, loomH * 1.24 / 512);
      const centerY = (bounds.loomTopY + bounds.loomBottomY) * 0.5;
      this.leftJawSprite.setPosition(this.sim.leftJawX, centerY).setScale(jawScale);
      this.rightJawSprite.setPosition(this.sim.rightJawX, centerY).setScale(jawScale);
      this.syncBeadSprites();
    }
    startGame() {
      this.audio?.unlock();
      this.phase = "weave";
      this.sim.stopTest();
      this.hud.showGameplay();
      this.hud.setPhase("weave", this.activeTestMode);
      this.hud.refreshProgress(this.saveData, this.currentContract, this.activeTestMode);
      this.hud.setStatus(this.currentContract.hint);
      this.syncBeadSprites();
    }
    setTool(tool) {
      this.audio?.unlock();
      this.selectedTool = tool;
      if (tool === "weave") {
        this.hud.setStatus("Drag across grid nodes to weave monomer chains between the left & right clamps.");
      } else if (tool === "crosslink") {
        this.hud.setStatus("Drag between adjacent monomer beads to add cross-link catalyst bridges.");
      } else {
        this.hud.setStatus("Click or drag over monomer beads to erase them.");
      }
    }
    setMonomer(monomer) {
      this.audio?.unlock();
      this.selectedMonomer = monomer;
      const spec = MONOMERS[monomer];
      this.hud.setStatus(`${spec.name} (${spec.chemistryLabel}): ${spec.shortTag}`);
    }
    setCatalyst(catalyst) {
      this.audio?.unlock();
      this.selectedCatalyst = catalyst;
      const spec = CATALYSTS[catalyst];
      this.hud.setStatus(`${spec.name} catalyst: ${spec.shortTag}`);
    }
    setSandboxMode(mode) {
      this.activeTestMode = mode;
      if (this.phase === "weave") {
        this.hud.refreshProgress(this.saveData, this.currentContract, this.activeTestMode);
      }
    }
    selectContract(contractId) {
      const found = CONTRACTS.find((c) => c.id === contractId);
      if (!found) return;
      this.currentContract = found;
      this.activeTestMode = found.mode;
      this.saveData.currentContractId = found.id;
      saveGameData(this.saveData);
      this.sim.stopTest();
      this.phase = "weave";
      this.hud.setPhase("weave", this.activeTestMode);
      this.hud.refreshProgress(this.saveData, this.currentContract, this.activeTestMode);
      this.hud.setStatus(found.hint);
      if (this.nodes.size === 0) {
        const defaultPreset = found.mode === "impact" ? "rubber" : found.index >= 3 ? "armor" : "film";
        this.loadBlueprint(buildPresetBlueprint(defaultPreset));
      }
      this.syncBeadSprites();
    }
    nextContract() {
      const idx = CONTRACTS.findIndex((c) => c.id === this.currentContract.id);
      const next = CONTRACTS[Math.min(CONTRACTS.length - 1, idx + 1)];
      if (next) {
        this.selectContract(next.id);
      }
    }
    loadPreset(preset) {
      this.audio?.unlock();
      if (this.phase === "test") {
        this.stopTest();
      }
      this.loadBlueprint(buildPresetBlueprint(preset));
      if (preset === "clear") {
        this.audio?.playErase();
        this.hud.setStatus("Loom cleared. Drag across nodes to weave a new polymer.");
      } else {
        this.audio?.playLinkConnect(true);
        this.hud.setStatus(`Loaded ${preset} starter weave. Tweak monomers/cross-links or Run Test!`);
      }
    }
    loadBlueprint(bp) {
      this.nodes.clear();
      for (const n of bp.nodes) {
        this.nodes.set(n.id, { ...n });
      }
      this.bonds = bp.bonds.map((b) => ({ ...b }));
      this.syncBeadSprites();
    }
    getBlueprint() {
      return {
        nodes: Array.from(this.nodes.values()),
        bonds: this.bonds.map((b) => ({ ...b }))
      };
    }
    runTest() {
      this.audio?.unlock();
      if (this.nodes.size < 2 || this.bonds.length < 1) {
        this.hud.setStatus("Weave at least one chain connecting the left and right clamps first!");
        return;
      }
      const hasLeft = Array.from(this.nodes.values()).some((n) => n.col === 0);
      const hasRight = Array.from(this.nodes.values()).some((n) => n.col === LOOM_COLS - 1);
      if (!hasLeft || !hasRight) {
        this.hud.setStatus("Connect your polymer to BOTH the left and right clamp jaws before testing!");
        return;
      }
      this.phase = "test";
      this.sparks = [];
      this.rings = [];
      this.sim.startTest(this.getBlueprint(), this.currentContract, this.activeTestMode);
      this.hud.setPhase("test", this.activeTestMode);
      this.hud.setStatus(
        this.activeTestMode === "impact" ? "Dropping tungsten impactors onto polymer membrane..." : "Ramping tensile load \u2014 watch chains stretch and thin under strain!"
      );
      this.syncBeadSprites();
    }
    stopTest() {
      this.sim.stopTest();
      this.audio?.updateTensionHum(0, false);
      this.impactorSprite.setVisible(false);
      this.phase = "weave";
      this.hud.setPhase("weave", this.activeTestMode);
      this.hud.refreshProgress(this.saveData, this.currentContract, this.activeTestMode);
      this.hud.setStatus(this.currentContract.hint);
      this.syncBeadSprites();
    }
    setOverdrive(active) {
      if (this.sim && this.phase === "test") {
        this.sim.overdrive = active;
      }
    }
    setPaused(paused) {
      this.isPaused = paused;
      if (paused) {
        this.audio?.updateTensionHum(0, false);
      }
    }
    stepSimulation(dt) {
      if (this.isPaused) return;
      if (this.phase === "title") {
        this.titleWaveTime += dt;
        return;
      }
      if (this.phase === "test") {
        this.sim.step(dt);
        while (this.sim.pendingSnaps.length > 0) {
          const snap = this.sim.pendingSnaps.shift();
          this.audio?.playBondSnap(snap.brittle);
          this.spawnSnapSparks(snap.x, snap.y, snap.colorHex, snap.brittle);
        }
        while (this.sim.pendingBounces.length > 0) {
          const bounce = this.sim.pendingBounces.shift();
          this.audio?.playImpactBounce(bounce.intensity);
          this.rings.push({
            x: bounce.x,
            y: bounce.y,
            radius: 14,
            maxRadius: 72 + bounce.intensity * 48,
            alpha: 0.9,
            color: 16752451
          });
        }
        this.audio?.updateTensionHum(this.sim.metrics.peakStrain, !this.sim.finished);
        this.hud?.updateGauges(this.sim.metrics, this.currentContract);
        if (this.sim.metrics.peakStrain > 0.82) {
          this.hud?.setStatus("WARNING: Chains necking into thin threads near breaking point!");
        } else if (this.sim.metrics.peakStrain > 0.5) {
          this.hud?.setStatus("High tensile stress \u2014 laboratory grid warping toward peak strain zone.");
        }
        if (this.sim.finished) {
          this.finishTest();
        }
      } else {
        this.sim.step(dt);
      }
      this.updateEffects(dt);
    }
    finishTest() {
      this.audio?.updateTensionHum(0, false);
      this.phase = "result";
      const m = this.sim.metrics;
      const c = this.currentContract;
      const t = c.targets;
      let passed = true;
      if (!c.isSandbox) {
        if (t.minStressN !== void 0 && m.peakStressN < t.minStressN) passed = false;
        if (t.minStretchPct !== void 0 && m.peakStretchPct < t.minStretchPct) passed = false;
        if (t.maxStretchPct !== void 0 && m.peakStretchPct > t.maxStretchPct) passed = false;
        if (t.requiredImpacts !== void 0 && m.impactsCaught < t.requiredImpacts) passed = false;
        if (t.minBioRatio !== void 0 && m.bioRatio < t.minBioRatio) passed = false;
        if (m.integrityPct < t.minIntegrityPct) passed = false;
      }
      let stars = 0;
      if (passed && !c.isSandbox) {
        stars = 1;
        if (m.integrityPct >= Math.min(95, t.minIntegrityPct + 12)) {
          stars = 2;
        }
        const efficient = this.nodes.size <= c.parBeadCount + 4;
        const ecoBoost = m.bioRatio >= 0.3;
        if (stars === 2 && (efficient || ecoBoost || m.integrityPct >= 95)) {
          stars = 3;
        }
      }
      const prevStars = getTotalStars(this.saveData);
      const oldBest = this.saveData.starsByContract[c.id] ?? 0;
      const newStarsEarned = Math.max(0, stars - oldBest);
      if (!c.isSandbox && stars > oldBest) {
        this.saveData.starsByContract[c.id] = stars;
        saveGameData(this.saveData);
      }
      const afterStars = getTotalStars(this.saveData);
      const newlyUnlocked = [];
      for (const id of MONOMER_ORDER) {
        const spec = MONOMERS[id];
        if (spec.unlockStars > prevStars && spec.unlockStars <= afterStars) {
          newlyUnlocked.push(`${spec.name} Monomer`);
        }
      }
      for (const id of CATALYST_ORDER) {
        const spec = CATALYSTS[id];
        if (spec.unlockStars > prevStars && spec.unlockStars <= afterStars) {
          newlyUnlocked.push(`${spec.name} Catalyst`);
        }
      }
      const insight = this.buildChemistryInsight(passed, c, m);
      const result = {
        passed,
        stars,
        newStarsEarned,
        newlyUnlocked,
        metrics: { ...m },
        insight
      };
      this.audio?.playContractResult(passed, stars);
      this.hud.refreshProgress(this.saveData, this.currentContract, this.activeTestMode);
      const idx = CONTRACTS.findIndex((item) => item.id === c.id);
      const hasNext = idx >= 0 && idx < CONTRACTS.length - 1;
      this.hud.showResult(result, c, hasNext);
    }
    buildChemistryInsight(passed, c, m) {
      if (c.isSandbox) {
        return `Sandbox run recorded ${m.peakStressN} N peak load and ${m.peakStretchPct}% elongation with ${m.integrityPct}% intact bonds.`;
      }
      if (passed) {
        if (c.id === "cling_film") {
          return "Linear thermoplastic chains slide and uncoil smoothly when lightly cross-linked, giving high stretch before yield.";
        }
        if (c.mode === "impact") {
          return "Coiled elastomer chains store kinetic impact energy and snap back cleanly when cross-links prevent permanent slip.";
        }
        if (c.tearNotch) {
          return "Cross-linked crystalline chains redistribute stress around the laser notch, arresting tear propagation.";
        }
        return "Dense covalent cross-linking locks polymer chains into a rigid thermoset network capable of resisting extreme tensile loads.";
      }
      if (c.targets.minStretchPct && m.peakStretchPct < c.targets.minStretchPct) {
        return "Too rigid! Reduce cross-links or swap to flexible Flex-Ene linear chains so the polymer can elongate further.";
      }
      if (c.targets.maxStretchPct && m.peakStretchPct > c.targets.maxStretchPct) {
        return "Too stretchy! Add Covalent/Lattice cross-links and rigid Aramid-Link or Thermo-Resin monomers to limit deformation.";
      }
      if (c.targets.minBioRatio && m.bioRatio < c.targets.minBioRatio) {
        return `Bio-Cellulose content was ${Math.round(m.bioRatio * 100)}%. Weave at least ${Math.round(c.targets.minBioRatio * 100)}% natural Bio-Cellulose beads.`;
      }
      if (c.mode === "impact") {
        return "Impactor punched through! Add more horizontal Elasto-Mer chains and connect adjacent rows with Flex Bridge cross-links.";
      }
      return "Chains snapped before meeting target tension. Add more parallel chains or reinforce high-stress zones with cross-links.";
    }
    spawnSnapSparks(x, y, color, brittle) {
      const count = brittle ? 14 : 8;
      for (let i = 0; i < count; i++) {
        const ang = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.4;
        const spd = (brittle ? 140 : 95) + Math.random() * 110;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.35 + Math.random() * 0.25,
          maxLife: 0.55,
          color: brittle ? 16743401 : color,
          size: brittle ? 3.5 : 2.6
        });
      }
      this.rings.push({
        x,
        y,
        radius: 6,
        maxRadius: brittle ? 52 : 34,
        alpha: 0.85,
        color: 16726876
      });
    }
    updateEffects(dt) {
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= 0.94;
        s.vy *= 0.94;
        s.life -= dt;
        if (s.life <= 0) this.sparks.splice(i, 1);
      }
      for (let i = this.rings.length - 1; i >= 0; i--) {
        const r = this.rings[i];
        r.radius += (r.maxRadius - r.radius) * Math.min(1, dt * 10);
        r.alpha -= dt * 2.1;
        if (r.alpha <= 0) this.rings.splice(i, 1);
      }
    }
    // --- Pointer Weaving Interaction ---
    findNearestGridNode(px, py) {
      const b = this.sim.bounds;
      const hitRadius = Math.max(24, Math.min(b.cellW, b.cellH) * 0.46);
      let best = null;
      for (let r = 0; r < LOOM_ROWS; r++) {
        for (let c = 0; c < LOOM_COLS; c++) {
          const pos = this.sim.getNodePosition(c, r);
          const dist = Math.hypot(px - pos.x, py - pos.y);
          if (dist <= hitRadius && (!best || dist < best.dist)) {
            best = { col: c, row: r, id: nodeId(c, r), dist };
          }
        }
      }
      return best ? { col: best.col, row: best.row, id: best.id } : null;
    }
    handlePointerDown(pointer) {
      this.audio?.unlock();
      if (this.phase !== "weave") return;
      this.isPointerDown = true;
      this.pointerX = pointer.x;
      this.pointerY = pointer.y;
      const hit = this.findNearestGridNode(pointer.x, pointer.y);
      if (!hit) return;
      if (this.selectedTool === "erase") {
        this.eraseNode(hit.id);
        return;
      }
      if (this.selectedTool === "weave") {
        this.placeOrUpdateNode(hit.col, hit.row, this.selectedMonomer);
        this.dragStartNodeId = hit.id;
        this.lastDragNodeId = hit.id;
        return;
      }
      if (this.selectedTool === "crosslink") {
        if (this.nodes.has(hit.id)) {
          this.dragStartNodeId = hit.id;
          this.lastDragNodeId = hit.id;
        }
      }
    }
    handlePointerMove(pointer) {
      this.pointerX = pointer.x;
      this.pointerY = pointer.y;
      if (this.phase !== "weave") {
        this.hoverNodeId = null;
        return;
      }
      const hit = this.findNearestGridNode(pointer.x, pointer.y);
      this.hoverNodeId = hit ? hit.id : null;
      if (!this.isPointerDown || !hit) return;
      if (this.selectedTool === "erase") {
        this.eraseNode(hit.id);
        return;
      }
      if (this.selectedTool === "weave") {
        if (hit.id !== this.lastDragNodeId) {
          this.placeOrUpdateNode(hit.col, hit.row, this.selectedMonomer);
          if (this.lastDragNodeId) {
            this.tryConnectNodes(this.lastDragNodeId, hit.id, false);
          }
          this.lastDragNodeId = hit.id;
        }
        return;
      }
      if (this.selectedTool === "crosslink") {
        if (this.lastDragNodeId && hit.id !== this.lastDragNodeId && this.nodes.has(hit.id)) {
          const connected = this.tryConnectNodes(this.lastDragNodeId, hit.id, true);
          if (connected) {
            this.lastDragNodeId = hit.id;
          }
        }
      }
    }
    handlePointerUp() {
      this.isPointerDown = false;
      this.dragStartNodeId = null;
      this.lastDragNodeId = null;
    }
    placeOrUpdateNode(col, row, type) {
      const id = nodeId(col, row);
      const existing = this.nodes.get(id);
      if (!existing || existing.type !== type) {
        this.nodes.set(id, { id, col, row, type });
        this.audio?.playBeadPlace(type);
        this.syncBeadSprites();
      }
    }
    eraseNode(id) {
      if (!this.nodes.has(id)) return;
      this.nodes.delete(id);
      this.bonds = this.bonds.filter((b) => b.a !== id && b.b !== id);
      this.audio?.playErase();
      this.syncBeadSprites();
    }
    tryConnectNodes(aId, bId, isCrossLink) {
      if (aId === bId) return false;
      const na = this.nodes.get(aId);
      const nb = this.nodes.get(bId);
      if (!na || !nb) return false;
      const dc = Math.abs(na.col - nb.col);
      const dr = Math.abs(na.row - nb.row);
      if (dc > 1 || dr > 1) return false;
      const existing = this.bonds.find(
        (b) => b.a === aId && b.b === bId || b.a === bId && b.b === aId
      );
      if (existing) {
        if (isCrossLink && (!existing.isCrossLink || existing.catalyst !== this.selectedCatalyst)) {
          existing.isCrossLink = true;
          existing.catalyst = this.selectedCatalyst;
          this.audio?.playLinkConnect(true);
          return true;
        }
        return false;
      }
      this.bonds.push({
        a: aId,
        b: bId,
        isCrossLink,
        catalyst: isCrossLink ? this.selectedCatalyst : void 0
      });
      this.audio?.playLinkConnect(isCrossLink);
      return true;
    }
    syncBeadSprites() {
      const activeIds = /* @__PURE__ */ new Set();
      const beadSize = Math.max(22, Math.min(36, Math.min(this.sim.bounds.cellW, this.sim.bounds.cellH) * 0.56));
      const scale = beadSize / 256;
      for (const node of this.nodes.values()) {
        activeIds.add(node.id);
        const spec = MONOMERS[node.type];
        let sprite = this.beadSprites.get(node.id);
        if (!sprite) {
          sprite = this.add.image(0, 0, spec.spriteKey).setDepth(8);
          this.beadSprites.set(node.id, sprite);
        } else if (sprite.texture.key !== spec.spriteKey) {
          sprite.setTexture(spec.spriteKey);
        }
        const pos = this.sim.getNodePosition(node.col, node.row);
        sprite.setPosition(pos.x, pos.y).setScale(scale).setVisible(true).clearTint();
      }
      for (const [id, sprite] of this.beadSprites.entries()) {
        if (!activeIds.has(id)) {
          sprite.destroy();
          this.beadSprites.delete(id);
        }
      }
    }
    // --- Frame Update & Rendering ---
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
      this.renderFrame();
    }
    renderFrame() {
      this.drawWarpingGrid();
      this.drawChamberAndPolymer();
      this.drawEffects();
    }
    drawWarpingGrid() {
      const g = this.gridGfx;
      g.clear();
      const grid = this.sim.grid;
      if (grid.length === 0) return;
      const rows = grid.length;
      const cols = grid[0].length;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols - 1; c++) {
          const v0 = grid[r][c];
          const v1 = grid[r][c + 1];
          const stress = Math.max(v0.stress, v1.stress);
          const color = stress > 0.08 ? lerpColor(2776970, 16734815, Math.min(1, stress * 1.4)) : 2247019;
          const alpha = 0.34 + Math.min(0.6, stress * 0.72);
          g.lineStyle(stress > 0.15 ? 2 : 1, color, alpha);
          g.lineBetween(v0.x, v0.y, v1.x, v1.y);
        }
      }
      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows - 1; r++) {
          const v0 = grid[r][c];
          const v1 = grid[r + 1][c];
          const stress = Math.max(v0.stress, v1.stress);
          const color = stress > 0.08 ? lerpColor(2776970, 16760379, Math.min(1, stress * 1.4)) : 2247019;
          const alpha = 0.34 + Math.min(0.6, stress * 0.72);
          g.lineStyle(stress > 0.15 ? 2 : 1, color, alpha);
          g.lineBetween(v0.x, v0.y, v1.x, v1.y);
        }
      }
      if (this.phase === "test" && this.sim.tearZoneStrength > 0.25) {
        g.fillStyle(16729943, this.sim.tearZoneStrength * 0.12);
        g.fillCircle(this.sim.tearZoneX, this.sim.tearZoneY, 72 + this.sim.tearZoneStrength * 48);
      }
    }
    drawChamberAndPolymer() {
      const g = this.bondGfx;
      g.clear();
      const b = this.sim.bounds;
      const centerY = (b.loomTopY + b.loomBottomY) * 0.5;
      this.leftJawSprite.setPosition(this.sim.leftJawX, centerY);
      this.rightJawSprite.setPosition(this.sim.rightJawX, centerY);
      if (this.phase === "weave" || this.phase === "title") {
        for (let r = 0; r < LOOM_ROWS; r++) {
          const rowY = b.loomTopY + r * b.cellH;
          g.lineStyle(1, 3728639, 0.12);
          g.lineBetween(b.loomLeftX, rowY, b.loomRightX, rowY);
          for (let c = 0; c < LOOM_COLS; c++) {
            const pos = this.sim.getNodePosition(c, r);
            const id = nodeId(c, r);
            const isAnchor = c === 0 || c === LOOM_COLS - 1;
            const isHover = this.hoverNodeId === id && this.phase === "weave";
            g.fillStyle(isAnchor ? 3728639 : 7251145, isHover ? 0.55 : isAnchor ? 0.28 : 0.16);
            g.fillCircle(pos.x, pos.y, isHover ? 13 : isAnchor ? 8 : 5);
            if (isHover) {
              g.lineStyle(2, 6025471, 0.9);
              g.strokeCircle(pos.x, pos.y, 16);
            }
          }
        }
      }
      if (this.currentContract.tearNotch || this.activeTestMode === "tear") {
        const notchX = (b.loomLeftX + b.loomRightX) * 0.5;
        const notchY = b.loomTopY + Math.floor(LOOM_ROWS / 2) * b.cellH;
        g.lineStyle(2, 16734815, 0.55);
        g.lineBetween(notchX, b.loomTopY - 18, notchX, notchY - 12);
        g.fillStyle(16726876, 0.85);
        g.fillTriangle(notchX - 6, b.loomTopY - 22, notchX + 6, b.loomTopY - 22, notchX, b.loomTopY - 10);
      }
      if (this.phase === "test" || this.phase === "result") {
        for (const bond of this.sim.bonds) {
          if (bond.broken) continue;
          const pa = this.sim.particles[bond.aIdx];
          const pb = this.sim.particles[bond.bIdx];
          const strain = Math.min(1, bond.strain);
          const color = strain < 0.45 ? lerpColor(bond.colorHex, 16760379, strain / 0.45) : lerpColor(16760379, 16724053, (strain - 0.45) / 0.55);
          const width = bond.isCrossLink ? Math.max(1.5, 4.5 - strain * 2.6) : Math.max(1.8, 7.2 - strain * 5);
          let jx = 0;
          let jy = 0;
          if (strain > 0.72) {
            const amp = (strain - 0.72) * 10;
            jx = (Math.random() - 0.5) * amp;
            jy = (Math.random() - 0.5) * amp;
          }
          g.lineStyle(width + 4, color, 0.22 + strain * 0.25);
          g.lineBetween(pa.x, pa.y, pb.x, pb.y);
          g.lineStyle(width, color, 0.96);
          const mx = (pa.x + pb.x) * 0.5 + jx;
          const my = (pa.y + pb.y) * 0.5 + jy;
          g.beginPath();
          g.moveTo(pa.x, pa.y);
          g.lineTo(mx, my);
          g.lineTo(pb.x, pb.y);
          g.strokePath();
        }
        for (const p of this.sim.particles) {
          const sprite = this.beadSprites.get(p.id);
          if (!sprite) continue;
          sprite.setPosition(p.x, p.y);
          if (p.strain > 0.75) {
            sprite.setTint(16751016);
          } else {
            sprite.clearTint();
          }
        }
        if (this.sim.impactor && this.sim.impactor.active) {
          const imp = this.sim.impactor;
          this.impactorSprite.setVisible(true).setPosition(imp.x, imp.y).setScale(imp.radius * 2 / 256);
          for (let i = 1; i < imp.trail.length; i++) {
            const prev = imp.trail[i - 1];
            const curr = imp.trail[i];
            const a = i / imp.trail.length * 0.45;
            g.lineStyle(imp.radius * 0.7 * (i / imp.trail.length), 16760379, a);
            g.lineBetween(prev.x, prev.y, curr.x, curr.y);
          }
        } else {
          this.impactorSprite.setVisible(false);
        }
      } else {
        this.impactorSprite.setVisible(false);
        const getPos = (n) => {
          const base = this.sim.getNodePosition(n.col, n.row);
          if (this.phase === "title" && n.col > 0 && n.col < LOOM_COLS - 1) {
            const wave = Math.sin(this.titleWaveTime * 2.1 + n.col * 0.65 + n.row * 0.5) * 9;
            return { x: base.x, y: base.y + wave };
          }
          return base;
        };
        for (const bond of this.bonds) {
          const na = this.nodes.get(bond.a);
          const nb = this.nodes.get(bond.b);
          if (!na || !nb) continue;
          const pa = getPos(na);
          const pb = getPos(nb);
          if (bond.isCrossLink) {
            const cat = CATALYSTS[bond.catalyst ?? "flexible"];
            g.lineStyle(6, cat.colorHex, 0.22);
            g.lineBetween(pa.x, pa.y, pb.x, pb.y);
            g.lineStyle(bond.catalyst === "lattice" ? 3.5 : 2.5, cat.colorHex, 0.92);
            g.lineBetween(pa.x, pa.y, pb.x, pb.y);
            const mx = (pa.x + pb.x) * 0.5;
            const my = (pa.y + pb.y) * 0.5;
            g.fillStyle(cat.colorHex, 0.95);
            g.fillCircle(mx, my, bond.catalyst === "lattice" ? 4.5 : 3.2);
          } else {
            const col = MONOMERS[na.type].colorHex;
            g.lineStyle(9, col, 0.22);
            g.lineBetween(pa.x, pa.y, pb.x, pb.y);
            g.lineStyle(5.2, col, 0.95);
            g.lineBetween(pa.x, pa.y, pb.x, pb.y);
          }
        }
        for (const node of this.nodes.values()) {
          const sprite = this.beadSprites.get(node.id);
          if (!sprite) continue;
          const pos = getPos(node);
          sprite.setPosition(pos.x, pos.y);
        }
        if (this.phase === "weave" && this.isPointerDown && this.lastDragNodeId) {
          const startNode = this.nodes.get(this.lastDragNodeId);
          if (startNode) {
            const sp = this.sim.getNodePosition(startNode.col, startNode.row);
            const previewCol = this.selectedTool === "crosslink" ? CATALYSTS[this.selectedCatalyst].colorHex : MONOMERS[this.selectedMonomer].colorHex;
            g.lineStyle(3, previewCol, 0.65);
            g.lineBetween(sp.x, sp.y, this.pointerX, this.pointerY);
          }
        }
      }
    }
    drawEffects() {
      const g = this.fxGfx;
      g.clear();
      for (const r of this.rings) {
        g.lineStyle(3, r.color, Math.max(0, r.alpha));
        g.strokeCircle(r.x, r.y, r.radius);
      }
      for (const s of this.sparks) {
        const alpha = Math.max(0, s.life / s.maxLife);
        g.fillStyle(s.color, alpha);
        g.fillCircle(s.x, s.y, s.size);
      }
    }
  };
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

  // src/audio/SoundManager.ts
  var SoundManager = class {
    ctx = null;
    bgmEl = null;
    muted = false;
    unlocked = false;
    // Continuous tension hum nodes
    tensionOsc = null;
    tensionGain = null;
    tensionFilter = null;
    constructor(initialMuted = false) {
      this.muted = initialMuted;
    }
    unlock() {
      if (this.unlocked) {
        if (this.ctx && this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {
          });
        }
        if (this.bgmEl && !this.muted && this.bgmEl.paused) {
          this.bgmEl.play().catch(() => {
          });
        }
        return;
      }
      this.unlocked = true;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        try {
          this.ctx = new AudioCtx();
          if (this.ctx.state === "suspended") {
            this.ctx.resume().catch(() => {
            });
          }
          this.setupTensionHum();
        } catch {
          this.ctx = null;
        }
      }
      try {
        const audio = new Audio("assets/audio/lab_bgm.mp3");
        audio.loop = true;
        audio.volume = 0.24;
        audio.muted = this.muted;
        this.bgmEl = audio;
        if (!this.muted) {
          audio.play().catch(() => {
          });
        }
      } catch {
        this.bgmEl = null;
      }
    }
    setupTensionHum() {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.value = 110;
      filter.type = "lowpass";
      filter.frequency.value = 260;
      filter.Q.value = 3.5;
      gain.gain.value = 1e-4;
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      this.tensionOsc = osc;
      this.tensionFilter = filter;
      this.tensionGain = gain;
    }
    setMuted(muted) {
      this.muted = muted;
      if (this.bgmEl) {
        this.bgmEl.muted = muted;
        if (!muted && this.unlocked && this.bgmEl.paused) {
          this.bgmEl.play().catch(() => {
          });
        }
      }
      if (muted && this.tensionGain && this.ctx) {
        this.tensionGain.gain.setTargetAtTime(1e-4, this.ctx.currentTime, 0.04);
      }
    }
    isMuted() {
      return this.muted;
    }
    updateTensionHum(strain01, active) {
      if (!this.ctx || !this.tensionGain || !this.tensionOsc || !this.tensionFilter) return;
      const now = this.ctx.currentTime;
      if (this.muted || !active || strain01 < 0.08) {
        this.tensionGain.gain.setTargetAtTime(1e-4, now, 0.06);
        return;
      }
      const clamped = Math.max(0, Math.min(1, strain01));
      const targetFreq = 115 + clamped * 290;
      const targetCutoff = 280 + clamped * 1400;
      const targetGain = 0.012 + clamped * 0.042;
      this.tensionOsc.frequency.setTargetAtTime(targetFreq, now, 0.05);
      this.tensionFilter.frequency.setTargetAtTime(targetCutoff, now, 0.05);
      this.tensionGain.gain.setTargetAtTime(targetGain, now, 0.05);
    }
    playBeadPlace(type) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const baseFreq = {
        flex: 520,
        elasto: 420,
        aramid: 680,
        thermo: 780,
        bio: 590
      };
      const freq = baseFreq[type] ?? 520;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type === "aramid" || type === "thermo" ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq * 0.85, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.15, now + 0.065);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(8e-4, now + 0.11);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    }
    playLinkConnect(isCrossLink) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = isCrossLink ? "triangle" : "sine";
      const startF = isCrossLink ? 740 : 610;
      const endF = isCrossLink ? 1120 : 840;
      osc.frequency.setValueAtTime(startF, now);
      osc.frequency.exponentialRampToValueAtTime(endF, now + 0.06);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.085, now + 8e-3);
      gain.gain.exponentialRampToValueAtTime(8e-4, now + 0.085);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    }
    playErase() {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.08);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.085);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    }
    playBondSnap(isBrittle) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const bufferSize = Math.floor(this.ctx.sampleRate * 0.07);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = isBrittle ? 2600 : 1200;
      filter.Q.value = isBrittle ? 2.2 : 1.1;
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(isBrittle ? 0.22 : 0.16, now);
      nGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.07);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.ctx.destination);
      noise.start(now);
      const osc = this.ctx.createOscillator();
      const oGain = this.ctx.createGain();
      osc.type = isBrittle ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(isBrittle ? 980 : 480, now);
      osc.frequency.exponentialRampToValueAtTime(isBrittle ? 260 : 120, now + 0.11);
      oGain.gain.setValueAtTime(0.12, now);
      oGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.12);
      osc.connect(oGain);
      oGain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.13);
    }
    playImpactBounce(intensity01) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const amp = 0.08 + Math.min(1, intensity01) * 0.14;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(160 + intensity01 * 70, now);
      osc.frequency.exponentialRampToValueAtTime(58, now + 0.14);
      gain.gain.setValueAtTime(amp, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.18);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.19);
    }
    playContractResult(passed, stars) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const notes = passed ? stars >= 3 ? [523.25, 659.25, 783.99, 1046.5] : [523.25, 659.25, 783.99] : [330, 261.63];
      notes.forEach((freq, idx) => {
        if (!this.ctx) return;
        const t = now + idx * 0.095;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = passed ? "triangle" : "sawtooth";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(passed ? 0.12 : 0.07, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.34);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.36);
      });
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    cb;
    titleOverlay;
    hudRoot;
    btnStart;
    contractModeEl;
    contractNameEl;
    objectivesEl;
    starsCountEl;
    btnMute;
    statusPill;
    gaugeStressVal;
    gaugeStressFill;
    gaugeStretchVal;
    gaugeStretchFill;
    gaugeIntegrityVal;
    gaugeIntegrityFill;
    gaugeImpactCard;
    gaugeImpactVal;
    gaugeImpactFill;
    weaveDock;
    testDock;
    monomerPalette;
    catalystPalette;
    sandboxModeGroup;
    btnRunTest;
    btnPullBoost;
    resultModal;
    resTitle;
    resBadge;
    resStars;
    resUnlockBanner;
    resStress;
    resStretch;
    resIntegrity;
    resInsight;
    btnResNext;
    contractsModal;
    contractsList;
    selectedTool = "weave";
    selectedMonomer = "flex";
    selectedCatalyst = "flexible";
    currentContract = CONTRACTS[0];
    constructor(callbacks) {
      this.cb = callbacks;
      this.titleOverlay = document.getElementById("title-overlay");
      this.hudRoot = document.getElementById("hud-root");
      this.btnStart = document.getElementById("btn-start-game");
      this.contractModeEl = document.getElementById("hud-contract-mode");
      this.contractNameEl = document.getElementById("hud-contract-name");
      this.objectivesEl = document.getElementById("hud-objectives");
      this.starsCountEl = document.getElementById("hud-stars-count");
      this.btnMute = document.getElementById("btn-mute");
      this.statusPill = document.getElementById("status-pill");
      this.gaugeStressVal = document.getElementById("gauge-stress-val");
      this.gaugeStressFill = document.getElementById("gauge-stress-fill");
      this.gaugeStretchVal = document.getElementById("gauge-stretch-val");
      this.gaugeStretchFill = document.getElementById("gauge-stretch-fill");
      this.gaugeIntegrityVal = document.getElementById("gauge-integrity-val");
      this.gaugeIntegrityFill = document.getElementById("gauge-integrity-fill");
      this.gaugeImpactCard = document.getElementById("gauge-impact-card");
      this.gaugeImpactVal = document.getElementById("gauge-impact-val");
      this.gaugeImpactFill = document.getElementById("gauge-impact-fill");
      this.weaveDock = document.getElementById("weave-dock");
      this.testDock = document.getElementById("test-dock");
      this.monomerPalette = document.getElementById("monomer-palette");
      this.catalystPalette = document.getElementById("catalyst-palette");
      this.sandboxModeGroup = document.getElementById("sandbox-mode-group");
      this.btnRunTest = document.getElementById("btn-run-test");
      this.btnPullBoost = document.getElementById("btn-pull-boost");
      this.resultModal = document.getElementById("result-modal");
      this.resTitle = document.getElementById("res-title");
      this.resBadge = document.getElementById("res-badge");
      this.resStars = document.getElementById("res-stars");
      this.resUnlockBanner = document.getElementById("res-unlock-banner");
      this.resStress = document.getElementById("res-stress");
      this.resStretch = document.getElementById("res-stretch");
      this.resIntegrity = document.getElementById("res-integrity");
      this.resInsight = document.getElementById("res-insight");
      this.btnResNext = document.getElementById("btn-res-next");
      this.contractsModal = document.getElementById("contracts-modal");
      this.contractsList = document.getElementById("contracts-list");
      this.bindStaticEvents();
    }
    bindStaticEvents() {
      this.btnStart.addEventListener("click", () => this.cb.onStartGame());
      document.querySelectorAll("#tool-buttons button[data-tool]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const tool = btn.dataset.tool;
          this.setTool(tool);
          this.cb.onSelectTool(tool);
        });
      });
      document.querySelectorAll("#preset-buttons button[data-preset]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const preset = btn.dataset.preset;
          this.cb.onPreset(preset);
        });
      });
      document.getElementById("btn-clear")?.addEventListener("click", () => {
        this.cb.onPreset("clear");
      });
      document.querySelectorAll("#sandbox-mode-group button[data-sandbox]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const mode = btn.dataset.sandbox;
          document.querySelectorAll("#sandbox-mode-group button").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          this.cb.onSandboxMode(mode);
        });
      });
      this.btnRunTest.addEventListener("click", () => this.cb.onRunTest());
      document.getElementById("btn-stop-test")?.addEventListener("click", () => this.cb.onStopTest());
      const startBoost = (e) => {
        e.preventDefault();
        this.cb.onOverdriveChange(true);
      };
      const endBoost = () => this.cb.onOverdriveChange(false);
      this.btnPullBoost.addEventListener("pointerdown", startBoost);
      window.addEventListener("pointerup", endBoost);
      window.addEventListener("pointercancel", endBoost);
      this.btnMute.addEventListener("click", () => this.cb.onToggleMute());
      document.getElementById("btn-contracts")?.addEventListener("click", () => {
        this.contractsModal.classList.remove("hidden");
      });
      document.getElementById("btn-close-contracts")?.addEventListener("click", () => {
        this.contractsModal.classList.add("hidden");
      });
      document.getElementById("btn-res-reweave")?.addEventListener("click", () => {
        this.resultModal.classList.add("hidden");
        this.cb.onReweave();
      });
      this.btnResNext.addEventListener("click", () => {
        this.resultModal.classList.add("hidden");
        this.cb.onNextContract();
      });
    }
    showTitle() {
      this.titleOverlay.classList.remove("hidden");
      this.hudRoot.classList.add("hidden");
      this.resultModal.classList.add("hidden");
      this.contractsModal.classList.add("hidden");
    }
    showGameplay() {
      this.titleOverlay.classList.add("hidden");
      this.hudRoot.classList.remove("hidden");
    }
    setPhase(phase, activeMode) {
      if (phase === "weave") {
        this.weaveDock.classList.remove("hidden");
        this.testDock.classList.add("hidden");
        this.resultModal.classList.add("hidden");
      } else {
        this.weaveDock.classList.add("hidden");
        this.testDock.classList.remove("hidden");
        if (activeMode === "impact") {
          this.btnPullBoost.classList.add("hidden");
        } else {
          this.btnPullBoost.classList.remove("hidden");
        }
      }
    }
    setTool(tool) {
      this.selectedTool = tool;
      document.querySelectorAll("#tool-buttons button[data-tool]").forEach((b) => {
        b.classList.toggle("active", b.dataset.tool === tool);
      });
      if (tool === "crosslink") {
        this.monomerPalette.classList.add("hidden");
        this.catalystPalette.classList.remove("hidden");
      } else {
        this.monomerPalette.classList.remove("hidden");
        this.catalystPalette.classList.add("hidden");
      }
    }
    setStatus(text) {
      this.statusPill.textContent = text;
    }
    setMuted(muted) {
      this.btnMute.textContent = muted ? "SFX Off" : "SFX On";
    }
    refreshProgress(save, contract, activeMode) {
      this.currentContract = contract;
      const totalStars = getTotalStars(save);
      this.starsCountEl.textContent = `${totalStars} / 18`;
      const modeLabel = activeMode === "pull" ? "PULL TEST" : activeMode === "tear" ? "TEAR TEST" : "IMPACT TEST";
      this.contractModeEl.textContent = contract.isSandbox ? `SANDBOX \u2022 ${modeLabel}` : `CONTRACT ${contract.index} \u2022 ${modeLabel}`;
      this.contractNameEl.textContent = contract.name;
      this.sandboxModeGroup.classList.toggle("hidden", !contract.isSandbox);
      this.gaugeImpactCard.classList.toggle("hidden", activeMode !== "impact");
      this.renderMonomerPalette(totalStars);
      this.renderCatalystPalette(totalStars);
      this.renderContractList(save, contract.id);
      this.renderObjectives(contract, null);
    }
    renderMonomerPalette(totalStars) {
      this.monomerPalette.innerHTML = "";
      for (const id of MONOMER_ORDER) {
        const m = MONOMERS[id];
        const locked = totalStars < m.unlockStars;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `monomer-btn${this.selectedMonomer === id && !locked ? " active" : ""}`;
        btn.disabled = locked;
        btn.title = locked ? `Unlock at ${m.unlockStars} Mastery Stars` : `${m.name} (${m.chemistryLabel}) \u2014 ${m.shortTag}`;
        btn.innerHTML = `
        <img class="monomer-icon" src="${m.iconPath}" alt="${m.name}" />
        <span class="monomer-meta">
          <span class="monomer-name">${m.name}</span>
          <span class="monomer-tag">${locked ? `\u2605 ${m.unlockStars} Req` : m.shortTag}</span>
        </span>
      `;
        btn.addEventListener("click", () => {
          if (locked) return;
          this.selectedMonomer = id;
          this.setTool("weave");
          this.cb.onSelectTool("weave");
          this.cb.onSelectMonomer(id);
          this.renderMonomerPalette(totalStars);
        });
        this.monomerPalette.appendChild(btn);
      }
    }
    renderCatalystPalette(totalStars) {
      this.catalystPalette.innerHTML = "";
      for (const id of CATALYST_ORDER) {
        const c = CATALYSTS[id];
        const locked = totalStars < c.unlockStars;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `btn-secondary${this.selectedCatalyst === id && !locked ? " active" : ""}`;
        btn.disabled = locked;
        btn.style.borderColor = !locked && this.selectedCatalyst === id ? c.cssColor : "";
        btn.textContent = locked ? `${c.name} (\u2605${c.unlockStars})` : `${c.name}`;
        btn.addEventListener("click", () => {
          if (locked) return;
          this.selectedCatalyst = id;
          this.cb.onSelectCatalyst(id);
          this.renderCatalystPalette(totalStars);
        });
        this.catalystPalette.appendChild(btn);
      }
    }
    renderContractList(save, activeId) {
      this.contractsList.innerHTML = "";
      for (const c of CONTRACTS) {
        const stars = save.starsByContract[c.id] ?? 0;
        const starStr = c.isSandbox ? "FREE LAB" : "\u2605".repeat(stars) + "\u2606".repeat(Math.max(0, 3 - stars));
        const item = document.createElement("button");
        item.type = "button";
        item.className = `contract-item${c.id === activeId ? " active" : ""}`;
        item.innerHTML = `
        <div>
          <div class="contract-item-title">${c.isSandbox ? c.name : `${c.index}. ${c.name}`}</div>
          <div class="contract-item-desc">${c.summary}</div>
        </div>
        <div class="contract-item-stars">${starStr}</div>
      `;
        item.addEventListener("click", () => {
          this.contractsModal.classList.add("hidden");
          this.cb.onSelectContract(c.id);
        });
        this.contractsList.appendChild(item);
      }
    }
    renderObjectives(contract, metrics) {
      this.objectivesEl.innerHTML = "";
      if (contract.isSandbox) {
        const chip = document.createElement("span");
        chip.className = "obj-chip";
        chip.textContent = "Free Experiment";
        this.objectivesEl.appendChild(chip);
        return;
      }
      const t = contract.targets;
      const chips = [];
      if (t.minStressN !== void 0) {
        chips.push({
          label: `\u2265 ${t.minStressN} N`,
          met: metrics ? metrics.peakStressN >= t.minStressN : false
        });
      }
      if (t.minStretchPct !== void 0) {
        chips.push({
          label: `Stretch \u2265 ${t.minStretchPct}%`,
          met: metrics ? metrics.peakStretchPct >= t.minStretchPct : false
        });
      }
      if (t.maxStretchPct !== void 0) {
        chips.push({
          label: `Stretch \u2264 ${t.maxStretchPct}%`,
          met: metrics ? metrics.peakStretchPct <= t.maxStretchPct && metrics.peakStressN >= (t.minStressN ?? 0) : false
        });
      }
      if (t.requiredImpacts !== void 0) {
        chips.push({
          label: `Catch ${t.requiredImpacts} Drops`,
          met: metrics ? metrics.impactsCaught >= t.requiredImpacts : false
        });
      }
      if (t.minBioRatio !== void 0) {
        chips.push({
          label: `\u2265 ${Math.round(t.minBioRatio * 100)}% Bio`,
          met: metrics ? metrics.bioRatio >= t.minBioRatio : false
        });
      }
      chips.push({
        label: `Integrity \u2265 ${t.minIntegrityPct}%`,
        met: metrics ? metrics.integrityPct >= t.minIntegrityPct : false
      });
      for (const c of chips) {
        const span = document.createElement("span");
        span.className = `obj-chip${c.met ? " met" : ""}`;
        span.textContent = c.met ? `\u2713 ${c.label}` : c.label;
        this.objectivesEl.appendChild(span);
      }
    }
    updateGauges(metrics, contract) {
      const stressMax = Math.max(100, contract.pullTargetN || 180);
      const stressPct = Math.min(100, metrics.stressN / stressMax * 100);
      this.gaugeStressVal.textContent = `${metrics.stressN} N`;
      this.gaugeStressFill.style.width = `${stressPct}%`;
      this.gaugeStressFill.style.backgroundColor = metrics.peakStrain > 0.8 ? "#ff3b5c" : metrics.peakStrain > 0.5 ? "#ffbe3b" : "#38e4ff";
      const stretchBar = Math.min(100, metrics.stretchPct);
      this.gaugeStretchVal.textContent = `${metrics.stretchPct}%`;
      this.gaugeStretchFill.style.width = `${stretchBar}%`;
      this.gaugeStretchFill.style.backgroundColor = "#5bf0ff";
      this.gaugeIntegrityVal.textContent = `${metrics.integrityPct}%`;
      this.gaugeIntegrityFill.style.width = `${Math.max(0, Math.min(100, metrics.integrityPct))}%`;
      this.gaugeIntegrityFill.style.backgroundColor = metrics.integrityPct < 45 ? "#ff3b5c" : metrics.integrityPct < 75 ? "#ffbe3b" : "#38e59b";
      if (!this.gaugeImpactCard.classList.contains("hidden")) {
        const req = Math.max(1, metrics.impactsRequired);
        this.gaugeImpactVal.textContent = `${metrics.impactsCaught} / ${req}`;
        this.gaugeImpactFill.style.width = `${Math.min(100, metrics.impactsCaught / req * 100)}%`;
        this.gaugeImpactFill.style.backgroundColor = "#ff704d";
      }
      this.renderObjectives(contract, metrics);
    }
    showResult(result, contract, hasNext) {
      this.resTitle.textContent = result.passed ? contract.isSandbox ? "Sandbox Test Complete" : "Contract Passed!" : "Material Failed";
      this.resBadge.textContent = result.passed ? "MATERIAL VERIFIED" : "STRUCTURAL FAILURE";
      this.resBadge.style.color = result.passed ? "#38e59b" : "#ff3b5c";
      this.resStars.textContent = contract.isSandbox ? "LAB DATA" : "\u2605".repeat(result.stars) + "\u2606".repeat(3 - result.stars);
      if (result.newlyUnlocked.length > 0) {
        this.resUnlockBanner.textContent = `Unlocked: ${result.newlyUnlocked.join(" & ")}!`;
        this.resUnlockBanner.classList.remove("hidden");
      } else {
        this.resUnlockBanner.classList.add("hidden");
      }
      this.resStress.textContent = `${result.metrics.peakStressN} N`;
      this.resStretch.textContent = `${result.metrics.peakStretchPct}%`;
      this.resIntegrity.textContent = `${result.metrics.integrityPct}%`;
      this.resInsight.textContent = result.insight;
      this.btnResNext.classList.toggle("hidden", !result.passed || !hasNext);
      this.resultModal.classList.remove("hidden");
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts?.ready) {
      await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 400))]);
    }
    let saveData = { ...DEFAULT_SAVE, starsByContract: {} };
    const sound = new SoundManager(false);
    const loomScene = new LoomScene();
    const hud = new HudController({
      onStartGame: () => loomScene.startGame(),
      onSelectTool: (tool) => loomScene.setTool(tool),
      onSelectMonomer: (monomer) => loomScene.setMonomer(monomer),
      onSelectCatalyst: (cat) => loomScene.setCatalyst(cat),
      onPreset: (preset) => loomScene.loadPreset(preset),
      onSandboxMode: (mode) => loomScene.setSandboxMode(mode),
      onRunTest: () => loomScene.runTest(),
      onStopTest: () => loomScene.stopTest(),
      onOverdriveChange: (active) => loomScene.setOverdrive(active),
      onToggleMute: () => {
        sound.unlock();
        const next = !sound.isMuted();
        sound.setMuted(next);
        hud.setMuted(next);
        saveData.muted = next;
        saveGameData(saveData);
      },
      onSelectContract: (id) => loomScene.selectContract(id),
      onNextContract: () => loomScene.nextContract(),
      onReweave: () => loomScene.stopTest()
    });
    loomScene.attachServices(saveData, sound, hud);
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#09111d",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [loomScene]
    };
    const phaserGame = new import_phaser2.default.Game(config);
    phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    loadSaveData().then((loaded) => {
      saveData = loaded;
      sound.setMuted(saveData.muted);
      hud.setMuted(saveData.muted);
      loomScene.saveData = saveData;
      if (loomScene.scene?.isActive()) {
        hud.refreshProgress(saveData, loomScene.currentContract, loomScene.activeTestMode);
      }
    });
    registerAutoSave(() => saveData);
    window.addEventListener("keydown", (e) => {
      if (loomScene.phase === "title") {
        if (e.code === "Space" || e.code === "Enter") {
          e.preventDefault();
          loomScene.startGame();
        }
        return;
      }
      if (loomScene.phase === "test") {
        if (e.code === "Space") {
          e.preventDefault();
          loomScene.setOverdrive(true);
        } else if (e.code === "Escape") {
          loomScene.stopTest();
        }
        return;
      }
      if (loomScene.phase === "weave") {
        if (e.code === "Space") {
          e.preventDefault();
          loomScene.runTest();
        } else if (e.key === "w" || e.key === "W") {
          hud.setTool("weave");
          loomScene.setTool("weave");
        } else if (e.key === "c" || e.key === "C") {
          hud.setTool("crosslink");
          loomScene.setTool("crosslink");
        } else if (e.key === "e" || e.key === "E") {
          hud.setTool("erase");
          loomScene.setTool("erase");
        } else if (e.key >= "1" && e.key <= "5") {
          const idx = Number(e.key) - 1;
          const mId = MONOMER_ORDER[idx];
          const totalStars = getTotalStars(saveData);
          if (mId && totalStars >= MONOMERS[mId].unlockStars) {
            hud.setTool("weave");
            loomScene.setTool("weave");
            loomScene.setMonomer(mId);
            hud.refreshProgress(saveData, loomScene.currentContract, loomScene.activeTestMode);
          }
        }
      }
    });
    window.addEventListener("keyup", (e) => {
      if (e.code === "Space") {
        loomScene.setOverdrive(false);
      }
    });
    window.game = {
      get state() {
        const stars = getTotalStars(saveData);
        const bp = loomScene.getBlueprint();
        return {
          screen: loomScene.phase === "title" ? "title" : loomScene.phase === "result" ? "gameover" : "playing",
          score: stars * 100 + (loomScene.sim?.metrics.peakStressN ?? 0),
          stars,
          contractId: loomScene.currentContract.id,
          phase: loomScene.phase,
          nodeCount: bp.nodes.length,
          bondCount: bp.bonds.length,
          metrics: loomScene.sim?.metrics ?? {
            stressN: 0,
            peakStressN: 0,
            stretchPct: 0,
            peakStretchPct: 0,
            integrityPct: 100,
            peakStrain: 0,
            intactBonds: 0,
            totalBonds: 0,
            impactsCaught: 0,
            impactsDropped: 0,
            impactsRequired: 0,
            elapsedSec: 0,
            progress01: 0,
            bioRatio: 0
          }
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) {
          loomScene.stepSimulation(1 / 60);
        }
      },
      pause() {
        loomScene.setPaused(true);
      },
      resume() {
        loomScene.setPaused(false);
      },
      startGame() {
        loomScene.startGame();
      },
      loadPreset(preset) {
        loomScene.loadPreset(preset);
      },
      runTest() {
        loomScene.runTest();
      },
      stopTest() {
        loomScene.stopTest();
      },
      selectContract(contractId) {
        loomScene.selectContract(contractId);
      }
    };
  }
  bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWhHSXpKQS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvTG9vbVNjZW5lLnRzIiwgIi4uL3NyYy9kYXRhL2NoZW1pc3RyeS50cyIsICIuLi9zcmMvcGh5c2ljcy9Qb2x5bWVyU2ltLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvYXVkaW8vU291bmRNYW5hZ2VyLnRzIiwgIi4uL3NyYy91aS9IdWRDb250cm9sbGVyLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IExvb21TY2VuZSB9IGZyb20gJy4vc2NlbmVzL0xvb21TY2VuZSc7XG5pbXBvcnQgeyBTb3VuZE1hbmFnZXIgfSBmcm9tICcuL2F1ZGlvL1NvdW5kTWFuYWdlcic7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi91aS9IdWRDb250cm9sbGVyJztcbmltcG9ydCB7IERFRkFVTFRfU0FWRSwgZ2V0VG90YWxTdGFycywgbG9hZFNhdmVEYXRhLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlR2FtZURhdGEgfSBmcm9tICcuL3BsYXRmb3JtJztcbmltcG9ydCB7IE1PTk9NRVJfT1JERVIsIE1PTk9NRVJTIH0gZnJvbSAnLi9kYXRhL2NoZW1pc3RyeSc7XG5pbXBvcnQgdHlwZSB7IFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBicmllZmx5IGZvciBvZmZsaW5lIEBmb250LWZhY2UgZm9udHMgc28gdHlwb2dyYXBoeSBpcyBzaGFycCBvbiBib290XG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICBhd2FpdCBQcm9taXNlLnJhY2UoW2RvY3VtZW50LmZvbnRzLnJlYWR5LCBuZXcgUHJvbWlzZSgocikgPT4gc2V0VGltZW91dChyLCA0MDApKV0pO1xuICB9XG5cbiAgbGV0IHNhdmVEYXRhOiBTYXZlRGF0YSA9IHsgLi4uREVGQVVMVF9TQVZFLCBzdGFyc0J5Q29udHJhY3Q6IHt9IH07XG4gIGNvbnN0IHNvdW5kID0gbmV3IFNvdW5kTWFuYWdlcihmYWxzZSk7XG4gIGNvbnN0IGxvb21TY2VuZSA9IG5ldyBMb29tU2NlbmUoKTtcblxuICBjb25zdCBodWQgPSBuZXcgSHVkQ29udHJvbGxlcih7XG4gICAgb25TdGFydEdhbWU6ICgpID0+IGxvb21TY2VuZS5zdGFydEdhbWUoKSxcbiAgICBvblNlbGVjdFRvb2w6ICh0b29sKSA9PiBsb29tU2NlbmUuc2V0VG9vbCh0b29sKSxcbiAgICBvblNlbGVjdE1vbm9tZXI6IChtb25vbWVyKSA9PiBsb29tU2NlbmUuc2V0TW9ub21lcihtb25vbWVyKSxcbiAgICBvblNlbGVjdENhdGFseXN0OiAoY2F0KSA9PiBsb29tU2NlbmUuc2V0Q2F0YWx5c3QoY2F0KSxcbiAgICBvblByZXNldDogKHByZXNldCkgPT4gbG9vbVNjZW5lLmxvYWRQcmVzZXQocHJlc2V0KSxcbiAgICBvblNhbmRib3hNb2RlOiAobW9kZSkgPT4gbG9vbVNjZW5lLnNldFNhbmRib3hNb2RlKG1vZGUpLFxuICAgIG9uUnVuVGVzdDogKCkgPT4gbG9vbVNjZW5lLnJ1blRlc3QoKSxcbiAgICBvblN0b3BUZXN0OiAoKSA9PiBsb29tU2NlbmUuc3RvcFRlc3QoKSxcbiAgICBvbk92ZXJkcml2ZUNoYW5nZTogKGFjdGl2ZSkgPT4gbG9vbVNjZW5lLnNldE92ZXJkcml2ZShhY3RpdmUpLFxuICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4ge1xuICAgICAgc291bmQudW5sb2NrKCk7XG4gICAgICBjb25zdCBuZXh0ID0gIXNvdW5kLmlzTXV0ZWQoKTtcbiAgICAgIHNvdW5kLnNldE11dGVkKG5leHQpO1xuICAgICAgaHVkLnNldE11dGVkKG5leHQpO1xuICAgICAgc2F2ZURhdGEubXV0ZWQgPSBuZXh0O1xuICAgICAgc2F2ZUdhbWVEYXRhKHNhdmVEYXRhKTtcbiAgICB9LFxuICAgIG9uU2VsZWN0Q29udHJhY3Q6IChpZCkgPT4gbG9vbVNjZW5lLnNlbGVjdENvbnRyYWN0KGlkKSxcbiAgICBvbk5leHRDb250cmFjdDogKCkgPT4gbG9vbVNjZW5lLm5leHRDb250cmFjdCgpLFxuICAgIG9uUmV3ZWF2ZTogKCkgPT4gbG9vbVNjZW5lLnN0b3BUZXN0KCksXG4gIH0pO1xuXG4gIGxvb21TY2VuZS5hdHRhY2hTZXJ2aWNlcyhzYXZlRGF0YSwgc291bmQsIGh1ZCk7XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDkxMTFkJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW2xvb21TY2VuZV0sXG4gIH07XG5cbiAgY29uc3QgcGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBwaGFzZXJHYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICB9KTtcblxuICAvLyBIeWRyYXRlIHNhdmUgZGF0YSBhc3luY2hyb25vdXNseSB3aXRob3V0IGJsb2NraW5nIGluaXRpYWwgYm9vdFxuICBsb2FkU2F2ZURhdGEoKS50aGVuKChsb2FkZWQpID0+IHtcbiAgICBzYXZlRGF0YSA9IGxvYWRlZDtcbiAgICBzb3VuZC5zZXRNdXRlZChzYXZlRGF0YS5tdXRlZCk7XG4gICAgaHVkLnNldE11dGVkKHNhdmVEYXRhLm11dGVkKTtcbiAgICBsb29tU2NlbmUuc2F2ZURhdGEgPSBzYXZlRGF0YTtcbiAgICBpZiAobG9vbVNjZW5lLnNjZW5lPy5pc0FjdGl2ZSgpKSB7XG4gICAgICBodWQucmVmcmVzaFByb2dyZXNzKHNhdmVEYXRhLCBsb29tU2NlbmUuY3VycmVudENvbnRyYWN0LCBsb29tU2NlbmUuYWN0aXZlVGVzdE1vZGUpO1xuICAgIH1cbiAgfSk7XG5cbiAgcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiBzYXZlRGF0YSk7XG5cbiAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzIGZvciBkZXNrdG9wIGVyZ29ub21pY3NcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgIGlmIChsb29tU2NlbmUucGhhc2UgPT09ICd0aXRsZScpIHtcbiAgICAgIGlmIChlLmNvZGUgPT09ICdTcGFjZScgfHwgZS5jb2RlID09PSAnRW50ZXInKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgbG9vbVNjZW5lLnN0YXJ0R2FtZSgpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChsb29tU2NlbmUucGhhc2UgPT09ICd0ZXN0Jykge1xuICAgICAgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGxvb21TY2VuZS5zZXRPdmVyZHJpdmUodHJ1ZSk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0VzY2FwZScpIHtcbiAgICAgICAgbG9vbVNjZW5lLnN0b3BUZXN0KCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKGxvb21TY2VuZS5waGFzZSA9PT0gJ3dlYXZlJykge1xuICAgICAgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGxvb21TY2VuZS5ydW5UZXN0KCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAndycgfHwgZS5rZXkgPT09ICdXJykge1xuICAgICAgICBodWQuc2V0VG9vbCgnd2VhdmUnKTtcbiAgICAgICAgbG9vbVNjZW5lLnNldFRvb2woJ3dlYXZlJyk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnYycgfHwgZS5rZXkgPT09ICdDJykge1xuICAgICAgICBodWQuc2V0VG9vbCgnY3Jvc3NsaW5rJyk7XG4gICAgICAgIGxvb21TY2VuZS5zZXRUb29sKCdjcm9zc2xpbmsnKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdlJyB8fCBlLmtleSA9PT0gJ0UnKSB7XG4gICAgICAgIGh1ZC5zZXRUb29sKCdlcmFzZScpO1xuICAgICAgICBsb29tU2NlbmUuc2V0VG9vbCgnZXJhc2UnKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPj0gJzEnICYmIGUua2V5IDw9ICc1Jykge1xuICAgICAgICBjb25zdCBpZHggPSBOdW1iZXIoZS5rZXkpIC0gMTtcbiAgICAgICAgY29uc3QgbUlkID0gTU9OT01FUl9PUkRFUltpZHhdO1xuICAgICAgICBjb25zdCB0b3RhbFN0YXJzID0gZ2V0VG90YWxTdGFycyhzYXZlRGF0YSk7XG4gICAgICAgIGlmIChtSWQgJiYgdG90YWxTdGFycyA+PSBNT05PTUVSU1ttSWRdLnVubG9ja1N0YXJzKSB7XG4gICAgICAgICAgaHVkLnNldFRvb2woJ3dlYXZlJyk7XG4gICAgICAgICAgbG9vbVNjZW5lLnNldFRvb2woJ3dlYXZlJyk7XG4gICAgICAgICAgbG9vbVNjZW5lLnNldE1vbm9tZXIobUlkKTtcbiAgICAgICAgICBodWQucmVmcmVzaFByb2dyZXNzKHNhdmVEYXRhLCBsb29tU2NlbmUuY3VycmVudENvbnRyYWN0LCBsb29tU2NlbmUuYWN0aXZlVGVzdE1vZGUpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9KTtcblxuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5dXAnLCAoZSkgPT4ge1xuICAgIGlmIChlLmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICAgIGxvb21TY2VuZS5zZXRPdmVyZHJpdmUoZmFsc2UpO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gRXhwb3NlIHR5cGVkIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgZGV0ZXJtaW5pc3RpYyBpbnNwZWN0aW9uIGFuZCBwbGF5dGVzdGluZ1xuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICBjb25zdCBzdGFycyA9IGdldFRvdGFsU3RhcnMoc2F2ZURhdGEpO1xuICAgICAgY29uc3QgYnAgPSBsb29tU2NlbmUuZ2V0Qmx1ZXByaW50KCk7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzY3JlZW46XG4gICAgICAgICAgbG9vbVNjZW5lLnBoYXNlID09PSAndGl0bGUnXG4gICAgICAgICAgICA/ICd0aXRsZSdcbiAgICAgICAgICAgIDogbG9vbVNjZW5lLnBoYXNlID09PSAncmVzdWx0J1xuICAgICAgICAgICAgICA/ICdnYW1lb3ZlcidcbiAgICAgICAgICAgICAgOiAncGxheWluZycsXG4gICAgICAgIHNjb3JlOiBzdGFycyAqIDEwMCArIChsb29tU2NlbmUuc2ltPy5tZXRyaWNzLnBlYWtTdHJlc3NOID8/IDApLFxuICAgICAgICBzdGFycyxcbiAgICAgICAgY29udHJhY3RJZDogbG9vbVNjZW5lLmN1cnJlbnRDb250cmFjdC5pZCxcbiAgICAgICAgcGhhc2U6IGxvb21TY2VuZS5waGFzZSxcbiAgICAgICAgbm9kZUNvdW50OiBicC5ub2Rlcy5sZW5ndGgsXG4gICAgICAgIGJvbmRDb3VudDogYnAuYm9uZHMubGVuZ3RoLFxuICAgICAgICBtZXRyaWNzOiBsb29tU2NlbmUuc2ltPy5tZXRyaWNzID8/IHtcbiAgICAgICAgICBzdHJlc3NOOiAwLFxuICAgICAgICAgIHBlYWtTdHJlc3NOOiAwLFxuICAgICAgICAgIHN0cmV0Y2hQY3Q6IDAsXG4gICAgICAgICAgcGVha1N0cmV0Y2hQY3Q6IDAsXG4gICAgICAgICAgaW50ZWdyaXR5UGN0OiAxMDAsXG4gICAgICAgICAgcGVha1N0cmFpbjogMCxcbiAgICAgICAgICBpbnRhY3RCb25kczogMCxcbiAgICAgICAgICB0b3RhbEJvbmRzOiAwLFxuICAgICAgICAgIGltcGFjdHNDYXVnaHQ6IDAsXG4gICAgICAgICAgaW1wYWN0c0Ryb3BwZWQ6IDAsXG4gICAgICAgICAgaW1wYWN0c1JlcXVpcmVkOiAwLFxuICAgICAgICAgIGVsYXBzZWRTZWM6IDAsXG4gICAgICAgICAgcHJvZ3Jlc3MwMTogMCxcbiAgICAgICAgICBiaW9SYXRpbzogMCxcbiAgICAgICAgfSxcbiAgICAgIH07XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgbG9vbVNjZW5lLnN0ZXBTaW11bGF0aW9uKDEgLyA2MCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIGxvb21TY2VuZS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBsb29tU2NlbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZSgpIHtcbiAgICAgIGxvb21TY2VuZS5zdGFydEdhbWUoKTtcbiAgICB9LFxuICAgIGxvYWRQcmVzZXQocHJlc2V0KSB7XG4gICAgICBsb29tU2NlbmUubG9hZFByZXNldChwcmVzZXQpO1xuICAgIH0sXG4gICAgcnVuVGVzdCgpIHtcbiAgICAgIGxvb21TY2VuZS5ydW5UZXN0KCk7XG4gICAgfSxcbiAgICBzdG9wVGVzdCgpIHtcbiAgICAgIGxvb21TY2VuZS5zdG9wVGVzdCgpO1xuICAgIH0sXG4gICAgc2VsZWN0Q29udHJhY3QoY29udHJhY3RJZDogc3RyaW5nKSB7XG4gICAgICBsb29tU2NlbmUuc2VsZWN0Q29udHJhY3QoY29udHJhY3RJZCk7XG4gICAgfSxcbiAgfTtcbn1cblxuYm9vdHN0cmFwKCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHtcbiAgYnVpbGRQcmVzZXRCbHVlcHJpbnQsXG4gIENBVEFMWVNUX09SREVSLFxuICBDQVRBTFlTVFMsXG4gIENPTlRSQUNUUyxcbiAgTE9PTV9DT0xTLFxuICBMT09NX1JPV1MsXG4gIE1PTk9NRVJfT1JERVIsXG4gIE1PTk9NRVJTLFxuICBub2RlSWQsXG59IGZyb20gJy4uL2RhdGEvY2hlbWlzdHJ5JztcbmltcG9ydCB7IENoYW1iZXJCb3VuZHMsIFBvbHltZXJTaW0gfSBmcm9tICcuLi9waHlzaWNzL1BvbHltZXJTaW0nO1xuaW1wb3J0IHsgU291bmRNYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8vU291bmRNYW5hZ2VyJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuLi91aS9IdWRDb250cm9sbGVyJztcbmltcG9ydCB7IGdldFRvdGFsU3RhcnMsIHNhdmVHYW1lRGF0YSB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB0eXBlIHtcbiAgQ29udHJhY3RTcGVjLFxuICBDcm9zc0xpbmtUeXBlLFxuICBMb29tQmx1ZXByaW50LFxuICBMb29tQm9uZCxcbiAgTG9vbU5vZGUsXG4gIE1vbm9tZXJUeXBlLFxuICBTYXZlRGF0YSxcbiAgVGVzdE1vZGUsXG4gIFRlc3RSZXN1bHQsXG4gIFRvb2xNb2RlLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBTcGFya1BhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTaG9ja1Jpbmcge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIG1heFJhZGl1czogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgTG9vbVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHVibGljIHBoYXNlOiAndGl0bGUnIHwgJ3dlYXZlJyB8ICd0ZXN0JyB8ICdyZXN1bHQnID0gJ3RpdGxlJztcbiAgcHVibGljIGN1cnJlbnRDb250cmFjdDogQ29udHJhY3RTcGVjID0gQ09OVFJBQ1RTWzBdO1xuICBwdWJsaWMgYWN0aXZlVGVzdE1vZGU6IFRlc3RNb2RlID0gJ3B1bGwnO1xuICBwdWJsaWMgc2ltITogUG9seW1lclNpbTtcbiAgcHVibGljIHNhdmVEYXRhITogU2F2ZURhdGE7XG4gIHB1YmxpYyBhdWRpbyE6IFNvdW5kTWFuYWdlcjtcbiAgcHVibGljIGh1ZCE6IEh1ZENvbnRyb2xsZXI7XG5cbiAgcHJpdmF0ZSBub2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBMb29tTm9kZT4oKTtcbiAgcHJpdmF0ZSBib25kczogTG9vbUJvbmRbXSA9IFtdO1xuXG4gIHByaXZhdGUgc2VsZWN0ZWRUb29sOiBUb29sTW9kZSA9ICd3ZWF2ZSc7XG4gIHByaXZhdGUgc2VsZWN0ZWRNb25vbWVyOiBNb25vbWVyVHlwZSA9ICdmbGV4JztcbiAgcHJpdmF0ZSBzZWxlY3RlZENhdGFseXN0OiBDcm9zc0xpbmtUeXBlID0gJ2ZsZXhpYmxlJztcblxuICBwcml2YXRlIGlzUG9pbnRlckRvd24gPSBmYWxzZTtcbiAgcHJpdmF0ZSBkcmFnU3RhcnROb2RlSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxhc3REcmFnTm9kZUlkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwb2ludGVyWCA9IDA7XG4gIHByaXZhdGUgcG9pbnRlclkgPSAwO1xuICBwcml2YXRlIGhvdmVyTm9kZUlkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcblxuICAvLyBQaGFzZXIgZGlzcGxheSBvYmplY3RzIChyZWNyZWF0ZWQgaW4gY3JlYXRlKCkpXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBncmlkR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGJvbmRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbGVmdEphd1Nwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSByaWdodEphd1Nwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBpbXBhY3RvclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBiZWFkU3ByaXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U+KCk7XG5cbiAgcHJpdmF0ZSBzcGFya3M6IFNwYXJrUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHJpbmdzOiBTaG9ja1JpbmdbXSA9IFtdO1xuICBwcml2YXRlIHRpdGxlV2F2ZVRpbWUgPSAwO1xuICBwcml2YXRlIGlzUGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0xvb21TY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgYXR0YWNoU2VydmljZXMoc2F2ZTogU2F2ZURhdGEsIHNvdW5kOiBTb3VuZE1hbmFnZXIsIGh1ZDogSHVkQ29udHJvbGxlcik6IHZvaWQge1xuICAgIHRoaXMuc2F2ZURhdGEgPSBzYXZlO1xuICAgIHRoaXMuYXVkaW8gPSBzb3VuZDtcbiAgICB0aGlzLmh1ZCA9IGh1ZDtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbGFiX3N0YWdlJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9sYWJfc3RhZ2UucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiZWFkX2ZsZXgnLCAnYXNzZXRzL3Nwcml0ZXMvYmVhZF9mbGV4LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmVhZF9lbGFzdG8nLCAnYXNzZXRzL3Nwcml0ZXMvYmVhZF9lbGFzdG8ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiZWFkX2FyYW1pZCcsICdhc3NldHMvc3ByaXRlcy9iZWFkX2FyYW1pZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JlYWRfdGhlcm1vJywgJ2Fzc2V0cy9zcHJpdGVzL2JlYWRfdGhlcm1vLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmVhZF9iaW8nLCAnYXNzZXRzL3Nwcml0ZXMvYmVhZF9iaW8ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdpbXBhY3RvcicsICdhc3NldHMvc3ByaXRlcy9pbXBhY3Rvci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NsYW1wX2phdycsICdhc3NldHMvc3ByaXRlcy9jbGFtcF9qYXcucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMucGhhc2UgPSAndGl0bGUnO1xuICAgIHRoaXMuaXNQb2ludGVyRG93biA9IGZhbHNlO1xuICAgIHRoaXMuZHJhZ1N0YXJ0Tm9kZUlkID0gbnVsbDtcbiAgICB0aGlzLmxhc3REcmFnTm9kZUlkID0gbnVsbDtcbiAgICB0aGlzLmhvdmVyTm9kZUlkID0gbnVsbDtcbiAgICB0aGlzLnNwYXJrcyA9IFtdO1xuICAgIHRoaXMucmluZ3MgPSBbXTtcbiAgICB0aGlzLmJlYWRTcHJpdGVzLmNsZWFyKCk7XG5cbiAgICBjb25zdCBib3VuZHMgPSB0aGlzLmNvbXB1dGVCb3VuZHModGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMuc2ltID0gbmV3IFBvbHltZXJTaW0oYm91bmRzKTtcblxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKHRoaXMuc2NhbGUud2lkdGggKiAwLjUsIHRoaXMuc2NhbGUuaGVpZ2h0ICogMC41LCAnbGFiX3N0YWdlJyk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldERlcHRoKDApO1xuXG4gICAgdGhpcy5ncmlkR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLmJvbmRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUpO1xuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEyKTtcblxuICAgIHRoaXMubGVmdEphd1Nwcml0ZSA9IHRoaXMuYWRkLmltYWdlKGJvdW5kcy5sb29tTGVmdFgsIChib3VuZHMubG9vbVRvcFkgKyBib3VuZHMubG9vbUJvdHRvbVkpICogMC41LCAnY2xhbXBfamF3Jyk7XG4gICAgdGhpcy5sZWZ0SmF3U3ByaXRlLnNldE9yaWdpbigwLjc2LCAwLjUpLnNldERlcHRoKDYpO1xuXG4gICAgdGhpcy5yaWdodEphd1Nwcml0ZSA9IHRoaXMuYWRkLmltYWdlKGJvdW5kcy5sb29tUmlnaHRYLCAoYm91bmRzLmxvb21Ub3BZICsgYm91bmRzLmxvb21Cb3R0b21ZKSAqIDAuNSwgJ2NsYW1wX2phdycpO1xuICAgIHRoaXMucmlnaHRKYXdTcHJpdGUuc2V0RmxpcFgodHJ1ZSkuc2V0T3JpZ2luKDAuMjQsIDAuNSkuc2V0RGVwdGgoNik7XG5cbiAgICB0aGlzLmltcGFjdG9yU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoLTUwMCwgLTUwMCwgJ2ltcGFjdG9yJyk7XG4gICAgdGhpcy5pbXBhY3RvclNwcml0ZS5zZXREZXB0aCgxMSkuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBMb2FkIHNhdmVkIGNvbnRyYWN0ICYgc3RhcnRlciB3ZWF2ZSBmb3IgbGl2ZSB0aXRsZSBwcmV2aWV3XG4gICAgY29uc3Qgc2F2ZWRDb250cmFjdCA9XG4gICAgICBDT05UUkFDVFMuZmluZCgoYykgPT4gYy5pZCA9PT0gdGhpcy5zYXZlRGF0YT8uY3VycmVudENvbnRyYWN0SWQpID8/IENPTlRSQUNUU1swXTtcbiAgICB0aGlzLmN1cnJlbnRDb250cmFjdCA9IHNhdmVkQ29udHJhY3Q7XG4gICAgdGhpcy5hY3RpdmVUZXN0TW9kZSA9IHNhdmVkQ29udHJhY3QubW9kZTtcbiAgICB0aGlzLmxvYWRCbHVlcHJpbnQoYnVpbGRQcmVzZXRCbHVlcHJpbnQoJ2ZpbG0nKSk7XG5cbiAgICB0aGlzLmFwcGx5TGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIC8vIEJpbmQgcG9pbnRlciBldmVudHNcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIHRoaXMuaGFuZGxlUG9pbnRlckRvd24sIHRoaXMpO1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgdGhpcy5oYW5kbGVQb2ludGVyTW92ZSwgdGhpcyk7XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgdGhpcy5oYW5kbGVQb2ludGVyVXAsIHRoaXMpO1xuXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmFwcGx5TGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgICAgdGhpcy5yZXNpemVIYW5kbGVyID0gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgdGhpcy5hdWRpbz8udXBkYXRlVGVuc2lvbkh1bSgwLCBmYWxzZSk7XG4gICAgfSk7XG5cbiAgICBpZiAodGhpcy5odWQgJiYgdGhpcy5zYXZlRGF0YSkge1xuICAgICAgdGhpcy5odWQuc2V0TXV0ZWQodGhpcy5zYXZlRGF0YS5tdXRlZCk7XG4gICAgICB0aGlzLmh1ZC5yZWZyZXNoUHJvZ3Jlc3ModGhpcy5zYXZlRGF0YSwgdGhpcy5jdXJyZW50Q29udHJhY3QsIHRoaXMuYWN0aXZlVGVzdE1vZGUpO1xuICAgICAgdGhpcy5odWQuc2hvd1RpdGxlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlQm91bmRzKHc6IG51bWJlciwgaDogbnVtYmVyKTogQ2hhbWJlckJvdW5kcyB7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0ODAgfHwgdyA8IDg2MDtcbiAgICBjb25zdCB0b3BSZXNlcnZlID0gY29tcGFjdCA/IDEwNCA6IDEzMjtcbiAgICBjb25zdCBib3R0b21SZXNlcnZlID0gY29tcGFjdCA/IDY2IDogODY7XG4gICAgY29uc3Qgc2lkZVBhZCA9IE1hdGgubWF4KDI0LCB3ICogMC4wNDUpO1xuXG4gICAgY29uc3QgbGVmdFggPSBzaWRlUGFkO1xuICAgIGNvbnN0IHJpZ2h0WCA9IE1hdGgubWF4KGxlZnRYICsgMjYwLCB3IC0gc2lkZVBhZCk7XG4gICAgY29uc3QgdG9wWSA9IHRvcFJlc2VydmU7XG4gICAgY29uc3QgYm90dG9tWSA9IE1hdGgubWF4KHRvcFkgKyAxNTAsIGggLSBib3R0b21SZXNlcnZlKTtcblxuICAgIGNvbnN0IGNoYW1iZXJXID0gcmlnaHRYIC0gbGVmdFg7XG4gICAgY29uc3QgY2hhbWJlckggPSBib3R0b21ZIC0gdG9wWTtcblxuICAgIC8vIExlYXZlIGV4dHJhIHJvb20gb24gdGhlIHJpZ2h0IGZvciB0aGUgcmlnaHQgY2xhbXAgamF3IHRvIHB1bGwgb3V0d2FyZCBkdXJpbmcgUHVsbC9UZWFyIHRlc3RzIVxuICAgIGNvbnN0IGxvb21XID0gTWF0aC5taW4oY2hhbWJlclcgKiAwLjU2LCA2MjApO1xuICAgIGNvbnN0IGxvb21IID0gTWF0aC5taW4oY2hhbWJlckggKiAwLjcyLCAzMTApO1xuXG4gICAgY29uc3QgbG9vbUxlZnRYID0gbGVmdFggKyBNYXRoLm1heCg0NiwgY2hhbWJlclcgKiAwLjEzKTtcbiAgICBjb25zdCBsb29tUmlnaHRYID0gbG9vbUxlZnRYICsgbG9vbVc7XG4gICAgY29uc3QgY2VudGVyWSA9IHRvcFkgKyBjaGFtYmVySCAqIDAuNTtcbiAgICBjb25zdCBsb29tVG9wWSA9IGNlbnRlclkgLSBsb29tSCAqIDAuNTtcbiAgICBjb25zdCBsb29tQm90dG9tWSA9IGNlbnRlclkgKyBsb29tSCAqIDAuNTtcblxuICAgIHJldHVybiB7XG4gICAgICBsZWZ0WCxcbiAgICAgIHJpZ2h0WCxcbiAgICAgIHRvcFksXG4gICAgICBib3R0b21ZLFxuICAgICAgbG9vbUxlZnRYLFxuICAgICAgbG9vbVJpZ2h0WCxcbiAgICAgIGxvb21Ub3BZLFxuICAgICAgbG9vbUJvdHRvbVksXG4gICAgICBjZWxsVzogbG9vbVcgLyAoTE9PTV9DT0xTIC0gMSksXG4gICAgICBjZWxsSDogbG9vbUggLyAoTE9PTV9ST1dTIC0gMSksXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlMYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBib3VuZHMgPSB0aGlzLmNvbXB1dGVCb3VuZHModywgaCk7XG4gICAgdGhpcy5zaW0udXBkYXRlQm91bmRzKGJvdW5kcyk7XG5cbiAgICAvLyBDb3ZlciB2aWV3cG9ydCB3aXRoIGxhYl9zdGFnZSBiYWNrZ3JvdW5kXG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyAyMDQ4LCBoIC8gMTAyNCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgLy8gU2NhbGUgamF3cyB0byBtYXRjaCB0aGUgNSBsb29tIHJvd3NcbiAgICBjb25zdCBsb29tSCA9IGJvdW5kcy5sb29tQm90dG9tWSAtIGJvdW5kcy5sb29tVG9wWTtcbiAgICBjb25zdCBqYXdTY2FsZSA9IE1hdGgubWF4KDAuMzIsIChsb29tSCAqIDEuMjQpIC8gNTEyKTtcbiAgICBjb25zdCBjZW50ZXJZID0gKGJvdW5kcy5sb29tVG9wWSArIGJvdW5kcy5sb29tQm90dG9tWSkgKiAwLjU7XG4gICAgdGhpcy5sZWZ0SmF3U3ByaXRlLnNldFBvc2l0aW9uKHRoaXMuc2ltLmxlZnRKYXdYLCBjZW50ZXJZKS5zZXRTY2FsZShqYXdTY2FsZSk7XG4gICAgdGhpcy5yaWdodEphd1Nwcml0ZS5zZXRQb3NpdGlvbih0aGlzLnNpbS5yaWdodEphd1gsIGNlbnRlclkpLnNldFNjYWxlKGphd1NjYWxlKTtcblxuICAgIHRoaXMuc3luY0JlYWRTcHJpdGVzKCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8/LnVubG9jaygpO1xuICAgIHRoaXMucGhhc2UgPSAnd2VhdmUnO1xuICAgIHRoaXMuc2ltLnN0b3BUZXN0KCk7XG4gICAgdGhpcy5odWQuc2hvd0dhbWVwbGF5KCk7XG4gICAgdGhpcy5odWQuc2V0UGhhc2UoJ3dlYXZlJywgdGhpcy5hY3RpdmVUZXN0TW9kZSk7XG4gICAgdGhpcy5odWQucmVmcmVzaFByb2dyZXNzKHRoaXMuc2F2ZURhdGEsIHRoaXMuY3VycmVudENvbnRyYWN0LCB0aGlzLmFjdGl2ZVRlc3RNb2RlKTtcbiAgICB0aGlzLmh1ZC5zZXRTdGF0dXModGhpcy5jdXJyZW50Q29udHJhY3QuaGludCk7XG4gICAgdGhpcy5zeW5jQmVhZFNwcml0ZXMoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRUb29sKHRvb2w6IFRvb2xNb2RlKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbz8udW5sb2NrKCk7XG4gICAgdGhpcy5zZWxlY3RlZFRvb2wgPSB0b29sO1xuICAgIGlmICh0b29sID09PSAnd2VhdmUnKSB7XG4gICAgICB0aGlzLmh1ZC5zZXRTdGF0dXMoJ0RyYWcgYWNyb3NzIGdyaWQgbm9kZXMgdG8gd2VhdmUgbW9ub21lciBjaGFpbnMgYmV0d2VlbiB0aGUgbGVmdCAmIHJpZ2h0IGNsYW1wcy4nKTtcbiAgICB9IGVsc2UgaWYgKHRvb2wgPT09ICdjcm9zc2xpbmsnKSB7XG4gICAgICB0aGlzLmh1ZC5zZXRTdGF0dXMoJ0RyYWcgYmV0d2VlbiBhZGphY2VudCBtb25vbWVyIGJlYWRzIHRvIGFkZCBjcm9zcy1saW5rIGNhdGFseXN0IGJyaWRnZXMuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaHVkLnNldFN0YXR1cygnQ2xpY2sgb3IgZHJhZyBvdmVyIG1vbm9tZXIgYmVhZHMgdG8gZXJhc2UgdGhlbS4nKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0TW9ub21lcihtb25vbWVyOiBNb25vbWVyVHlwZSk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8/LnVubG9jaygpO1xuICAgIHRoaXMuc2VsZWN0ZWRNb25vbWVyID0gbW9ub21lcjtcbiAgICBjb25zdCBzcGVjID0gTU9OT01FUlNbbW9ub21lcl07XG4gICAgdGhpcy5odWQuc2V0U3RhdHVzKGAke3NwZWMubmFtZX0gKCR7c3BlYy5jaGVtaXN0cnlMYWJlbH0pOiAke3NwZWMuc2hvcnRUYWd9YCk7XG4gIH1cblxuICBwdWJsaWMgc2V0Q2F0YWx5c3QoY2F0YWx5c3Q6IENyb3NzTGlua1R5cGUpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvPy51bmxvY2soKTtcbiAgICB0aGlzLnNlbGVjdGVkQ2F0YWx5c3QgPSBjYXRhbHlzdDtcbiAgICBjb25zdCBzcGVjID0gQ0FUQUxZU1RTW2NhdGFseXN0XTtcbiAgICB0aGlzLmh1ZC5zZXRTdGF0dXMoYCR7c3BlYy5uYW1lfSBjYXRhbHlzdDogJHtzcGVjLnNob3J0VGFnfWApO1xuICB9XG5cbiAgcHVibGljIHNldFNhbmRib3hNb2RlKG1vZGU6IFRlc3RNb2RlKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVUZXN0TW9kZSA9IG1vZGU7XG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICd3ZWF2ZScpIHtcbiAgICAgIHRoaXMuaHVkLnJlZnJlc2hQcm9ncmVzcyh0aGlzLnNhdmVEYXRhLCB0aGlzLmN1cnJlbnRDb250cmFjdCwgdGhpcy5hY3RpdmVUZXN0TW9kZSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNlbGVjdENvbnRyYWN0KGNvbnRyYWN0SWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IGZvdW5kID0gQ09OVFJBQ1RTLmZpbmQoKGMpID0+IGMuaWQgPT09IGNvbnRyYWN0SWQpO1xuICAgIGlmICghZm91bmQpIHJldHVybjtcbiAgICB0aGlzLmN1cnJlbnRDb250cmFjdCA9IGZvdW5kO1xuICAgIHRoaXMuYWN0aXZlVGVzdE1vZGUgPSBmb3VuZC5tb2RlO1xuICAgIHRoaXMuc2F2ZURhdGEuY3VycmVudENvbnRyYWN0SWQgPSBmb3VuZC5pZDtcbiAgICBzYXZlR2FtZURhdGEodGhpcy5zYXZlRGF0YSk7XG5cbiAgICB0aGlzLnNpbS5zdG9wVGVzdCgpO1xuICAgIHRoaXMucGhhc2UgPSAnd2VhdmUnO1xuICAgIHRoaXMuaHVkLnNldFBoYXNlKCd3ZWF2ZScsIHRoaXMuYWN0aXZlVGVzdE1vZGUpO1xuICAgIHRoaXMuaHVkLnJlZnJlc2hQcm9ncmVzcyh0aGlzLnNhdmVEYXRhLCB0aGlzLmN1cnJlbnRDb250cmFjdCwgdGhpcy5hY3RpdmVUZXN0TW9kZSk7XG4gICAgdGhpcy5odWQuc2V0U3RhdHVzKGZvdW5kLmhpbnQpO1xuXG4gICAgLy8gR2l2ZSBhIGhlbHBmdWwgc3RhcnRlciB3ZWF2ZSBpZiB0aGUgbG9vbSBpcyBlbXB0eVxuICAgIGlmICh0aGlzLm5vZGVzLnNpemUgPT09IDApIHtcbiAgICAgIGNvbnN0IGRlZmF1bHRQcmVzZXQgPVxuICAgICAgICBmb3VuZC5tb2RlID09PSAnaW1wYWN0JyA/ICdydWJiZXInIDogZm91bmQuaW5kZXggPj0gMyA/ICdhcm1vcicgOiAnZmlsbSc7XG4gICAgICB0aGlzLmxvYWRCbHVlcHJpbnQoYnVpbGRQcmVzZXRCbHVlcHJpbnQoZGVmYXVsdFByZXNldCkpO1xuICAgIH1cbiAgICB0aGlzLnN5bmNCZWFkU3ByaXRlcygpO1xuICB9XG5cbiAgcHVibGljIG5leHRDb250cmFjdCgpOiB2b2lkIHtcbiAgICBjb25zdCBpZHggPSBDT05UUkFDVFMuZmluZEluZGV4KChjKSA9PiBjLmlkID09PSB0aGlzLmN1cnJlbnRDb250cmFjdC5pZCk7XG4gICAgY29uc3QgbmV4dCA9IENPTlRSQUNUU1tNYXRoLm1pbihDT05UUkFDVFMubGVuZ3RoIC0gMSwgaWR4ICsgMSldO1xuICAgIGlmIChuZXh0KSB7XG4gICAgICB0aGlzLnNlbGVjdENvbnRyYWN0KG5leHQuaWQpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBsb2FkUHJlc2V0KHByZXNldDogJ2ZpbG0nIHwgJ3J1YmJlcicgfCAnYXJtb3InIHwgJ2NsZWFyJyk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8/LnVubG9jaygpO1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAndGVzdCcpIHtcbiAgICAgIHRoaXMuc3RvcFRlc3QoKTtcbiAgICB9XG4gICAgdGhpcy5sb2FkQmx1ZXByaW50KGJ1aWxkUHJlc2V0Qmx1ZXByaW50KHByZXNldCkpO1xuICAgIGlmIChwcmVzZXQgPT09ICdjbGVhcicpIHtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXlFcmFzZSgpO1xuICAgICAgdGhpcy5odWQuc2V0U3RhdHVzKCdMb29tIGNsZWFyZWQuIERyYWcgYWNyb3NzIG5vZGVzIHRvIHdlYXZlIGEgbmV3IHBvbHltZXIuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXlMaW5rQ29ubmVjdCh0cnVlKTtcbiAgICAgIHRoaXMuaHVkLnNldFN0YXR1cyhgTG9hZGVkICR7cHJlc2V0fSBzdGFydGVyIHdlYXZlLiBUd2VhayBtb25vbWVycy9jcm9zcy1saW5rcyBvciBSdW4gVGVzdCFgKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGxvYWRCbHVlcHJpbnQoYnA6IExvb21CbHVlcHJpbnQpOiB2b2lkIHtcbiAgICB0aGlzLm5vZGVzLmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCBuIG9mIGJwLm5vZGVzKSB7XG4gICAgICB0aGlzLm5vZGVzLnNldChuLmlkLCB7IC4uLm4gfSk7XG4gICAgfVxuICAgIHRoaXMuYm9uZHMgPSBicC5ib25kcy5tYXAoKGIpID0+ICh7IC4uLmIgfSkpO1xuICAgIHRoaXMuc3luY0JlYWRTcHJpdGVzKCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0Qmx1ZXByaW50KCk6IExvb21CbHVlcHJpbnQge1xuICAgIHJldHVybiB7XG4gICAgICBub2RlczogQXJyYXkuZnJvbSh0aGlzLm5vZGVzLnZhbHVlcygpKSxcbiAgICAgIGJvbmRzOiB0aGlzLmJvbmRzLm1hcCgoYikgPT4gKHsgLi4uYiB9KSksXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBydW5UZXN0KCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8/LnVubG9jaygpO1xuICAgIGlmICh0aGlzLm5vZGVzLnNpemUgPCAyIHx8IHRoaXMuYm9uZHMubGVuZ3RoIDwgMSkge1xuICAgICAgdGhpcy5odWQuc2V0U3RhdHVzKCdXZWF2ZSBhdCBsZWFzdCBvbmUgY2hhaW4gY29ubmVjdGluZyB0aGUgbGVmdCBhbmQgcmlnaHQgY2xhbXBzIGZpcnN0IScpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGhhc0xlZnQgPSBBcnJheS5mcm9tKHRoaXMubm9kZXMudmFsdWVzKCkpLnNvbWUoKG4pID0+IG4uY29sID09PSAwKTtcbiAgICBjb25zdCBoYXNSaWdodCA9IEFycmF5LmZyb20odGhpcy5ub2Rlcy52YWx1ZXMoKSkuc29tZSgobikgPT4gbi5jb2wgPT09IExPT01fQ09MUyAtIDEpO1xuICAgIGlmICghaGFzTGVmdCB8fCAhaGFzUmlnaHQpIHtcbiAgICAgIHRoaXMuaHVkLnNldFN0YXR1cygnQ29ubmVjdCB5b3VyIHBvbHltZXIgdG8gQk9USCB0aGUgbGVmdCBhbmQgcmlnaHQgY2xhbXAgamF3cyBiZWZvcmUgdGVzdGluZyEnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLnBoYXNlID0gJ3Rlc3QnO1xuICAgIHRoaXMuc3BhcmtzID0gW107XG4gICAgdGhpcy5yaW5ncyA9IFtdO1xuICAgIHRoaXMuc2ltLnN0YXJ0VGVzdCh0aGlzLmdldEJsdWVwcmludCgpLCB0aGlzLmN1cnJlbnRDb250cmFjdCwgdGhpcy5hY3RpdmVUZXN0TW9kZSk7XG4gICAgdGhpcy5odWQuc2V0UGhhc2UoJ3Rlc3QnLCB0aGlzLmFjdGl2ZVRlc3RNb2RlKTtcbiAgICB0aGlzLmh1ZC5zZXRTdGF0dXMoXG4gICAgICB0aGlzLmFjdGl2ZVRlc3RNb2RlID09PSAnaW1wYWN0J1xuICAgICAgICA/ICdEcm9wcGluZyB0dW5nc3RlbiBpbXBhY3RvcnMgb250byBwb2x5bWVyIG1lbWJyYW5lLi4uJ1xuICAgICAgICA6ICdSYW1waW5nIHRlbnNpbGUgbG9hZCBcdTIwMTQgd2F0Y2ggY2hhaW5zIHN0cmV0Y2ggYW5kIHRoaW4gdW5kZXIgc3RyYWluISdcbiAgICApO1xuICAgIHRoaXMuc3luY0JlYWRTcHJpdGVzKCk7XG4gIH1cblxuICBwdWJsaWMgc3RvcFRlc3QoKTogdm9pZCB7XG4gICAgdGhpcy5zaW0uc3RvcFRlc3QoKTtcbiAgICB0aGlzLmF1ZGlvPy51cGRhdGVUZW5zaW9uSHVtKDAsIGZhbHNlKTtcbiAgICB0aGlzLmltcGFjdG9yU3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMucGhhc2UgPSAnd2VhdmUnO1xuICAgIHRoaXMuaHVkLnNldFBoYXNlKCd3ZWF2ZScsIHRoaXMuYWN0aXZlVGVzdE1vZGUpO1xuICAgIHRoaXMuaHVkLnJlZnJlc2hQcm9ncmVzcyh0aGlzLnNhdmVEYXRhLCB0aGlzLmN1cnJlbnRDb250cmFjdCwgdGhpcy5hY3RpdmVUZXN0TW9kZSk7XG4gICAgdGhpcy5odWQuc2V0U3RhdHVzKHRoaXMuY3VycmVudENvbnRyYWN0LmhpbnQpO1xuICAgIHRoaXMuc3luY0JlYWRTcHJpdGVzKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0T3ZlcmRyaXZlKGFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNpbSAmJiB0aGlzLnBoYXNlID09PSAndGVzdCcpIHtcbiAgICAgIHRoaXMuc2ltLm92ZXJkcml2ZSA9IGFjdGl2ZTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0UGF1c2VkKHBhdXNlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuaXNQYXVzZWQgPSBwYXVzZWQ7XG4gICAgaWYgKHBhdXNlZCkge1xuICAgICAgdGhpcy5hdWRpbz8udXBkYXRlVGVuc2lvbkh1bSgwLCBmYWxzZSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pc1BhdXNlZCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnRpdGxlV2F2ZVRpbWUgKz0gZHQ7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICd0ZXN0Jykge1xuICAgICAgdGhpcy5zaW0uc3RlcChkdCk7XG5cbiAgICAgIC8vIFByb2Nlc3Mgc25hcCBldmVudHNcbiAgICAgIHdoaWxlICh0aGlzLnNpbS5wZW5kaW5nU25hcHMubGVuZ3RoID4gMCkge1xuICAgICAgICBjb25zdCBzbmFwID0gdGhpcy5zaW0ucGVuZGluZ1NuYXBzLnNoaWZ0KCkhO1xuICAgICAgICB0aGlzLmF1ZGlvPy5wbGF5Qm9uZFNuYXAoc25hcC5icml0dGxlKTtcbiAgICAgICAgdGhpcy5zcGF3blNuYXBTcGFya3Moc25hcC54LCBzbmFwLnksIHNuYXAuY29sb3JIZXgsIHNuYXAuYnJpdHRsZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIFByb2Nlc3MgYm91bmNlIGV2ZW50c1xuICAgICAgd2hpbGUgKHRoaXMuc2ltLnBlbmRpbmdCb3VuY2VzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgY29uc3QgYm91bmNlID0gdGhpcy5zaW0ucGVuZGluZ0JvdW5jZXMuc2hpZnQoKSE7XG4gICAgICAgIHRoaXMuYXVkaW8/LnBsYXlJbXBhY3RCb3VuY2UoYm91bmNlLmludGVuc2l0eSk7XG4gICAgICAgIHRoaXMucmluZ3MucHVzaCh7XG4gICAgICAgICAgeDogYm91bmNlLngsXG4gICAgICAgICAgeTogYm91bmNlLnksXG4gICAgICAgICAgcmFkaXVzOiAxNCxcbiAgICAgICAgICBtYXhSYWRpdXM6IDcyICsgYm91bmNlLmludGVuc2l0eSAqIDQ4LFxuICAgICAgICAgIGFscGhhOiAwLjksXG4gICAgICAgICAgY29sb3I6IDB4ZmY5ZjQzLFxuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5hdWRpbz8udXBkYXRlVGVuc2lvbkh1bSh0aGlzLnNpbS5tZXRyaWNzLnBlYWtTdHJhaW4sICF0aGlzLnNpbS5maW5pc2hlZCk7XG4gICAgICB0aGlzLmh1ZD8udXBkYXRlR2F1Z2VzKHRoaXMuc2ltLm1ldHJpY3MsIHRoaXMuY3VycmVudENvbnRyYWN0KTtcblxuICAgICAgLy8gTGl2ZSBjaGVtaXN0cnkgZmVlZGJhY2sgYmFubmVyXG4gICAgICBpZiAodGhpcy5zaW0ubWV0cmljcy5wZWFrU3RyYWluID4gMC44Mikge1xuICAgICAgICB0aGlzLmh1ZD8uc2V0U3RhdHVzKCdXQVJOSU5HOiBDaGFpbnMgbmVja2luZyBpbnRvIHRoaW4gdGhyZWFkcyBuZWFyIGJyZWFraW5nIHBvaW50IScpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNpbS5tZXRyaWNzLnBlYWtTdHJhaW4gPiAwLjUpIHtcbiAgICAgICAgdGhpcy5odWQ/LnNldFN0YXR1cygnSGlnaCB0ZW5zaWxlIHN0cmVzcyBcdTIwMTQgbGFib3JhdG9yeSBncmlkIHdhcnBpbmcgdG93YXJkIHBlYWsgc3RyYWluIHpvbmUuJyk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnNpbS5maW5pc2hlZCkge1xuICAgICAgICB0aGlzLmZpbmlzaFRlc3QoKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zaW0uc3RlcChkdCk7XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVFZmZlY3RzKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoVGVzdCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvPy51cGRhdGVUZW5zaW9uSHVtKDAsIGZhbHNlKTtcbiAgICB0aGlzLnBoYXNlID0gJ3Jlc3VsdCc7XG5cbiAgICBjb25zdCBtID0gdGhpcy5zaW0ubWV0cmljcztcbiAgICBjb25zdCBjID0gdGhpcy5jdXJyZW50Q29udHJhY3Q7XG4gICAgY29uc3QgdCA9IGMudGFyZ2V0cztcblxuICAgIGxldCBwYXNzZWQgPSB0cnVlO1xuICAgIGlmICghYy5pc1NhbmRib3gpIHtcbiAgICAgIGlmICh0Lm1pblN0cmVzc04gIT09IHVuZGVmaW5lZCAmJiBtLnBlYWtTdHJlc3NOIDwgdC5taW5TdHJlc3NOKSBwYXNzZWQgPSBmYWxzZTtcbiAgICAgIGlmICh0Lm1pblN0cmV0Y2hQY3QgIT09IHVuZGVmaW5lZCAmJiBtLnBlYWtTdHJldGNoUGN0IDwgdC5taW5TdHJldGNoUGN0KSBwYXNzZWQgPSBmYWxzZTtcbiAgICAgIGlmICh0Lm1heFN0cmV0Y2hQY3QgIT09IHVuZGVmaW5lZCAmJiBtLnBlYWtTdHJldGNoUGN0ID4gdC5tYXhTdHJldGNoUGN0KSBwYXNzZWQgPSBmYWxzZTtcbiAgICAgIGlmICh0LnJlcXVpcmVkSW1wYWN0cyAhPT0gdW5kZWZpbmVkICYmIG0uaW1wYWN0c0NhdWdodCA8IHQucmVxdWlyZWRJbXBhY3RzKSBwYXNzZWQgPSBmYWxzZTtcbiAgICAgIGlmICh0Lm1pbkJpb1JhdGlvICE9PSB1bmRlZmluZWQgJiYgbS5iaW9SYXRpbyA8IHQubWluQmlvUmF0aW8pIHBhc3NlZCA9IGZhbHNlO1xuICAgICAgaWYgKG0uaW50ZWdyaXR5UGN0IDwgdC5taW5JbnRlZ3JpdHlQY3QpIHBhc3NlZCA9IGZhbHNlO1xuICAgIH1cblxuICAgIGxldCBzdGFycyA9IDA7XG4gICAgaWYgKHBhc3NlZCAmJiAhYy5pc1NhbmRib3gpIHtcbiAgICAgIHN0YXJzID0gMTtcbiAgICAgIGlmIChtLmludGVncml0eVBjdCA+PSBNYXRoLm1pbig5NSwgdC5taW5JbnRlZ3JpdHlQY3QgKyAxMikpIHtcbiAgICAgICAgc3RhcnMgPSAyO1xuICAgICAgfVxuICAgICAgY29uc3QgZWZmaWNpZW50ID0gdGhpcy5ub2Rlcy5zaXplIDw9IGMucGFyQmVhZENvdW50ICsgNDtcbiAgICAgIGNvbnN0IGVjb0Jvb3N0ID0gbS5iaW9SYXRpbyA+PSAwLjM7XG4gICAgICBpZiAoc3RhcnMgPT09IDIgJiYgKGVmZmljaWVudCB8fCBlY29Cb29zdCB8fCBtLmludGVncml0eVBjdCA+PSA5NSkpIHtcbiAgICAgICAgc3RhcnMgPSAzO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IHByZXZTdGFycyA9IGdldFRvdGFsU3RhcnModGhpcy5zYXZlRGF0YSk7XG4gICAgY29uc3Qgb2xkQmVzdCA9IHRoaXMuc2F2ZURhdGEuc3RhcnNCeUNvbnRyYWN0W2MuaWRdID8/IDA7XG4gICAgY29uc3QgbmV3U3RhcnNFYXJuZWQgPSBNYXRoLm1heCgwLCBzdGFycyAtIG9sZEJlc3QpO1xuICAgIGlmICghYy5pc1NhbmRib3ggJiYgc3RhcnMgPiBvbGRCZXN0KSB7XG4gICAgICB0aGlzLnNhdmVEYXRhLnN0YXJzQnlDb250cmFjdFtjLmlkXSA9IHN0YXJzO1xuICAgICAgc2F2ZUdhbWVEYXRhKHRoaXMuc2F2ZURhdGEpO1xuICAgIH1cbiAgICBjb25zdCBhZnRlclN0YXJzID0gZ2V0VG90YWxTdGFycyh0aGlzLnNhdmVEYXRhKTtcblxuICAgIC8vIENoZWNrIG5ld2x5IHVubG9ja2VkIG1vbm9tZXJzICYgY2F0YWx5c3RzXG4gICAgY29uc3QgbmV3bHlVbmxvY2tlZDogc3RyaW5nW10gPSBbXTtcbiAgICBmb3IgKGNvbnN0IGlkIG9mIE1PTk9NRVJfT1JERVIpIHtcbiAgICAgIGNvbnN0IHNwZWMgPSBNT05PTUVSU1tpZF07XG4gICAgICBpZiAoc3BlYy51bmxvY2tTdGFycyA+IHByZXZTdGFycyAmJiBzcGVjLnVubG9ja1N0YXJzIDw9IGFmdGVyU3RhcnMpIHtcbiAgICAgICAgbmV3bHlVbmxvY2tlZC5wdXNoKGAke3NwZWMubmFtZX0gTW9ub21lcmApO1xuICAgICAgfVxuICAgIH1cbiAgICBmb3IgKGNvbnN0IGlkIG9mIENBVEFMWVNUX09SREVSKSB7XG4gICAgICBjb25zdCBzcGVjID0gQ0FUQUxZU1RTW2lkXTtcbiAgICAgIGlmIChzcGVjLnVubG9ja1N0YXJzID4gcHJldlN0YXJzICYmIHNwZWMudW5sb2NrU3RhcnMgPD0gYWZ0ZXJTdGFycykge1xuICAgICAgICBuZXdseVVubG9ja2VkLnB1c2goYCR7c3BlYy5uYW1lfSBDYXRhbHlzdGApO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IGluc2lnaHQgPSB0aGlzLmJ1aWxkQ2hlbWlzdHJ5SW5zaWdodChwYXNzZWQsIGMsIG0pO1xuICAgIGNvbnN0IHJlc3VsdDogVGVzdFJlc3VsdCA9IHtcbiAgICAgIHBhc3NlZCxcbiAgICAgIHN0YXJzLFxuICAgICAgbmV3U3RhcnNFYXJuZWQsXG4gICAgICBuZXdseVVubG9ja2VkLFxuICAgICAgbWV0cmljczogeyAuLi5tIH0sXG4gICAgICBpbnNpZ2h0LFxuICAgIH07XG5cbiAgICB0aGlzLmF1ZGlvPy5wbGF5Q29udHJhY3RSZXN1bHQocGFzc2VkLCBzdGFycyk7XG4gICAgdGhpcy5odWQucmVmcmVzaFByb2dyZXNzKHRoaXMuc2F2ZURhdGEsIHRoaXMuY3VycmVudENvbnRyYWN0LCB0aGlzLmFjdGl2ZVRlc3RNb2RlKTtcblxuICAgIGNvbnN0IGlkeCA9IENPTlRSQUNUUy5maW5kSW5kZXgoKGl0ZW0pID0+IGl0ZW0uaWQgPT09IGMuaWQpO1xuICAgIGNvbnN0IGhhc05leHQgPSBpZHggPj0gMCAmJiBpZHggPCBDT05UUkFDVFMubGVuZ3RoIC0gMTtcbiAgICB0aGlzLmh1ZC5zaG93UmVzdWx0KHJlc3VsdCwgYywgaGFzTmV4dCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQ2hlbWlzdHJ5SW5zaWdodChwYXNzZWQ6IGJvb2xlYW4sIGM6IENvbnRyYWN0U3BlYywgbTogUG9seW1lclNpbVsnbWV0cmljcyddKTogc3RyaW5nIHtcbiAgICBpZiAoYy5pc1NhbmRib3gpIHtcbiAgICAgIHJldHVybiBgU2FuZGJveCBydW4gcmVjb3JkZWQgJHttLnBlYWtTdHJlc3NOfSBOIHBlYWsgbG9hZCBhbmQgJHttLnBlYWtTdHJldGNoUGN0fSUgZWxvbmdhdGlvbiB3aXRoICR7bS5pbnRlZ3JpdHlQY3R9JSBpbnRhY3QgYm9uZHMuYDtcbiAgICB9XG4gICAgaWYgKHBhc3NlZCkge1xuICAgICAgaWYgKGMuaWQgPT09ICdjbGluZ19maWxtJykge1xuICAgICAgICByZXR1cm4gJ0xpbmVhciB0aGVybW9wbGFzdGljIGNoYWlucyBzbGlkZSBhbmQgdW5jb2lsIHNtb290aGx5IHdoZW4gbGlnaHRseSBjcm9zcy1saW5rZWQsIGdpdmluZyBoaWdoIHN0cmV0Y2ggYmVmb3JlIHlpZWxkLic7XG4gICAgICB9XG4gICAgICBpZiAoYy5tb2RlID09PSAnaW1wYWN0Jykge1xuICAgICAgICByZXR1cm4gJ0NvaWxlZCBlbGFzdG9tZXIgY2hhaW5zIHN0b3JlIGtpbmV0aWMgaW1wYWN0IGVuZXJneSBhbmQgc25hcCBiYWNrIGNsZWFubHkgd2hlbiBjcm9zcy1saW5rcyBwcmV2ZW50IHBlcm1hbmVudCBzbGlwLic7XG4gICAgICB9XG4gICAgICBpZiAoYy50ZWFyTm90Y2gpIHtcbiAgICAgICAgcmV0dXJuICdDcm9zcy1saW5rZWQgY3J5c3RhbGxpbmUgY2hhaW5zIHJlZGlzdHJpYnV0ZSBzdHJlc3MgYXJvdW5kIHRoZSBsYXNlciBub3RjaCwgYXJyZXN0aW5nIHRlYXIgcHJvcGFnYXRpb24uJztcbiAgICAgIH1cbiAgICAgIHJldHVybiAnRGVuc2UgY292YWxlbnQgY3Jvc3MtbGlua2luZyBsb2NrcyBwb2x5bWVyIGNoYWlucyBpbnRvIGEgcmlnaWQgdGhlcm1vc2V0IG5ldHdvcmsgY2FwYWJsZSBvZiByZXNpc3RpbmcgZXh0cmVtZSB0ZW5zaWxlIGxvYWRzLic7XG4gICAgfVxuXG4gICAgaWYgKGMudGFyZ2V0cy5taW5TdHJldGNoUGN0ICYmIG0ucGVha1N0cmV0Y2hQY3QgPCBjLnRhcmdldHMubWluU3RyZXRjaFBjdCkge1xuICAgICAgcmV0dXJuICdUb28gcmlnaWQhIFJlZHVjZSBjcm9zcy1saW5rcyBvciBzd2FwIHRvIGZsZXhpYmxlIEZsZXgtRW5lIGxpbmVhciBjaGFpbnMgc28gdGhlIHBvbHltZXIgY2FuIGVsb25nYXRlIGZ1cnRoZXIuJztcbiAgICB9XG4gICAgaWYgKGMudGFyZ2V0cy5tYXhTdHJldGNoUGN0ICYmIG0ucGVha1N0cmV0Y2hQY3QgPiBjLnRhcmdldHMubWF4U3RyZXRjaFBjdCkge1xuICAgICAgcmV0dXJuICdUb28gc3RyZXRjaHkhIEFkZCBDb3ZhbGVudC9MYXR0aWNlIGNyb3NzLWxpbmtzIGFuZCByaWdpZCBBcmFtaWQtTGluayBvciBUaGVybW8tUmVzaW4gbW9ub21lcnMgdG8gbGltaXQgZGVmb3JtYXRpb24uJztcbiAgICB9XG4gICAgaWYgKGMudGFyZ2V0cy5taW5CaW9SYXRpbyAmJiBtLmJpb1JhdGlvIDwgYy50YXJnZXRzLm1pbkJpb1JhdGlvKSB7XG4gICAgICByZXR1cm4gYEJpby1DZWxsdWxvc2UgY29udGVudCB3YXMgJHtNYXRoLnJvdW5kKG0uYmlvUmF0aW8gKiAxMDApfSUuIFdlYXZlIGF0IGxlYXN0ICR7TWF0aC5yb3VuZChjLnRhcmdldHMubWluQmlvUmF0aW8gKiAxMDApfSUgbmF0dXJhbCBCaW8tQ2VsbHVsb3NlIGJlYWRzLmA7XG4gICAgfVxuICAgIGlmIChjLm1vZGUgPT09ICdpbXBhY3QnKSB7XG4gICAgICByZXR1cm4gJ0ltcGFjdG9yIHB1bmNoZWQgdGhyb3VnaCEgQWRkIG1vcmUgaG9yaXpvbnRhbCBFbGFzdG8tTWVyIGNoYWlucyBhbmQgY29ubmVjdCBhZGphY2VudCByb3dzIHdpdGggRmxleCBCcmlkZ2UgY3Jvc3MtbGlua3MuJztcbiAgICB9XG4gICAgcmV0dXJuICdDaGFpbnMgc25hcHBlZCBiZWZvcmUgbWVldGluZyB0YXJnZXQgdGVuc2lvbi4gQWRkIG1vcmUgcGFyYWxsZWwgY2hhaW5zIG9yIHJlaW5mb3JjZSBoaWdoLXN0cmVzcyB6b25lcyB3aXRoIGNyb3NzLWxpbmtzLic7XG4gIH1cblxuICBwcml2YXRlIHNwYXduU25hcFNwYXJrcyh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlciwgYnJpdHRsZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGNvdW50ID0gYnJpdHRsZSA/IDE0IDogODtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IChNYXRoLlBJICogMiAqIGkpIC8gY291bnQgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjQ7XG4gICAgICBjb25zdCBzcGQgPSAoYnJpdHRsZSA/IDE0MCA6IDk1KSArIE1hdGgucmFuZG9tKCkgKiAxMTA7XG4gICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkLFxuICAgICAgICBsaWZlOiAwLjM1ICsgTWF0aC5yYW5kb20oKSAqIDAuMjUsXG4gICAgICAgIG1heExpZmU6IDAuNTUsXG4gICAgICAgIGNvbG9yOiBicml0dGxlID8gMHhmZjdiZTkgOiBjb2xvcixcbiAgICAgICAgc2l6ZTogYnJpdHRsZSA/IDMuNSA6IDIuNixcbiAgICAgIH0pO1xuICAgIH1cbiAgICB0aGlzLnJpbmdzLnB1c2goe1xuICAgICAgeCxcbiAgICAgIHksXG4gICAgICByYWRpdXM6IDYsXG4gICAgICBtYXhSYWRpdXM6IGJyaXR0bGUgPyA1MiA6IDM0LFxuICAgICAgYWxwaGE6IDAuODUsXG4gICAgICBjb2xvcjogMHhmZjNiNWMsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUVmZmVjdHMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnNwYXJrcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcyA9IHRoaXMuc3BhcmtzW2ldO1xuICAgICAgcy54ICs9IHMudnggKiBkdDtcbiAgICAgIHMueSArPSBzLnZ5ICogZHQ7XG4gICAgICBzLnZ4ICo9IDAuOTQ7XG4gICAgICBzLnZ5ICo9IDAuOTQ7XG4gICAgICBzLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAocy5saWZlIDw9IDApIHRoaXMuc3BhcmtzLnNwbGljZShpLCAxKTtcbiAgICB9XG4gICAgZm9yIChsZXQgaSA9IHRoaXMucmluZ3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLnJpbmdzW2ldO1xuICAgICAgci5yYWRpdXMgKz0gKHIubWF4UmFkaXVzIC0gci5yYWRpdXMpICogTWF0aC5taW4oMSwgZHQgKiAxMCk7XG4gICAgICByLmFscGhhIC09IGR0ICogMi4xO1xuICAgICAgaWYgKHIuYWxwaGEgPD0gMCkgdGhpcy5yaW5ncy5zcGxpY2UoaSwgMSk7XG4gICAgfVxuICB9XG5cbiAgLy8gLS0tIFBvaW50ZXIgV2VhdmluZyBJbnRlcmFjdGlvbiAtLS1cblxuICBwcml2YXRlIGZpbmROZWFyZXN0R3JpZE5vZGUocHg6IG51bWJlciwgcHk6IG51bWJlcik6IHsgY29sOiBudW1iZXI7IHJvdzogbnVtYmVyOyBpZDogc3RyaW5nIH0gfCBudWxsIHtcbiAgICBjb25zdCBiID0gdGhpcy5zaW0uYm91bmRzO1xuICAgIGNvbnN0IGhpdFJhZGl1cyA9IE1hdGgubWF4KDI0LCBNYXRoLm1pbihiLmNlbGxXLCBiLmNlbGxIKSAqIDAuNDYpO1xuICAgIGxldCBiZXN0OiB7IGNvbDogbnVtYmVyOyByb3c6IG51bWJlcjsgaWQ6IHN0cmluZzsgZGlzdDogbnVtYmVyIH0gfCBudWxsID0gbnVsbDtcblxuICAgIGZvciAobGV0IHIgPSAwOyByIDwgTE9PTV9ST1dTOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgTE9PTV9DT0xTOyBjKyspIHtcbiAgICAgICAgY29uc3QgcG9zID0gdGhpcy5zaW0uZ2V0Tm9kZVBvc2l0aW9uKGMsIHIpO1xuICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChweCAtIHBvcy54LCBweSAtIHBvcy55KTtcbiAgICAgICAgaWYgKGRpc3QgPD0gaGl0UmFkaXVzICYmICghYmVzdCB8fCBkaXN0IDwgYmVzdC5kaXN0KSkge1xuICAgICAgICAgIGJlc3QgPSB7IGNvbDogYywgcm93OiByLCBpZDogbm9kZUlkKGMsIHIpLCBkaXN0IH07XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGJlc3QgPyB7IGNvbDogYmVzdC5jb2wsIHJvdzogYmVzdC5yb3csIGlkOiBiZXN0LmlkIH0gOiBudWxsO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVQb2ludGVyRG93bihwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcik6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8/LnVubG9jaygpO1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnd2VhdmUnKSByZXR1cm47XG5cbiAgICB0aGlzLmlzUG9pbnRlckRvd24gPSB0cnVlO1xuICAgIHRoaXMucG9pbnRlclggPSBwb2ludGVyLng7XG4gICAgdGhpcy5wb2ludGVyWSA9IHBvaW50ZXIueTtcblxuICAgIGNvbnN0IGhpdCA9IHRoaXMuZmluZE5lYXJlc3RHcmlkTm9kZShwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgaWYgKCFoaXQpIHJldHVybjtcblxuICAgIGlmICh0aGlzLnNlbGVjdGVkVG9vbCA9PT0gJ2VyYXNlJykge1xuICAgICAgdGhpcy5lcmFzZU5vZGUoaGl0LmlkKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zZWxlY3RlZFRvb2wgPT09ICd3ZWF2ZScpIHtcbiAgICAgIHRoaXMucGxhY2VPclVwZGF0ZU5vZGUoaGl0LmNvbCwgaGl0LnJvdywgdGhpcy5zZWxlY3RlZE1vbm9tZXIpO1xuICAgICAgdGhpcy5kcmFnU3RhcnROb2RlSWQgPSBoaXQuaWQ7XG4gICAgICB0aGlzLmxhc3REcmFnTm9kZUlkID0gaGl0LmlkO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNlbGVjdGVkVG9vbCA9PT0gJ2Nyb3NzbGluaycpIHtcbiAgICAgIGlmICh0aGlzLm5vZGVzLmhhcyhoaXQuaWQpKSB7XG4gICAgICAgIHRoaXMuZHJhZ1N0YXJ0Tm9kZUlkID0gaGl0LmlkO1xuICAgICAgICB0aGlzLmxhc3REcmFnTm9kZUlkID0gaGl0LmlkO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUG9pbnRlck1vdmUocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpOiB2b2lkIHtcbiAgICB0aGlzLnBvaW50ZXJYID0gcG9pbnRlci54O1xuICAgIHRoaXMucG9pbnRlclkgPSBwb2ludGVyLnk7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICd3ZWF2ZScpIHtcbiAgICAgIHRoaXMuaG92ZXJOb2RlSWQgPSBudWxsO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGhpdCA9IHRoaXMuZmluZE5lYXJlc3RHcmlkTm9kZShwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgdGhpcy5ob3Zlck5vZGVJZCA9IGhpdCA/IGhpdC5pZCA6IG51bGw7XG5cbiAgICBpZiAoIXRoaXMuaXNQb2ludGVyRG93biB8fCAhaGl0KSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5zZWxlY3RlZFRvb2wgPT09ICdlcmFzZScpIHtcbiAgICAgIHRoaXMuZXJhc2VOb2RlKGhpdC5pZCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRUb29sID09PSAnd2VhdmUnKSB7XG4gICAgICBpZiAoaGl0LmlkICE9PSB0aGlzLmxhc3REcmFnTm9kZUlkKSB7XG4gICAgICAgIHRoaXMucGxhY2VPclVwZGF0ZU5vZGUoaGl0LmNvbCwgaGl0LnJvdywgdGhpcy5zZWxlY3RlZE1vbm9tZXIpO1xuICAgICAgICBpZiAodGhpcy5sYXN0RHJhZ05vZGVJZCkge1xuICAgICAgICAgIHRoaXMudHJ5Q29ubmVjdE5vZGVzKHRoaXMubGFzdERyYWdOb2RlSWQsIGhpdC5pZCwgZmFsc2UpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMubGFzdERyYWdOb2RlSWQgPSBoaXQuaWQ7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRUb29sID09PSAnY3Jvc3NsaW5rJykge1xuICAgICAgaWYgKHRoaXMubGFzdERyYWdOb2RlSWQgJiYgaGl0LmlkICE9PSB0aGlzLmxhc3REcmFnTm9kZUlkICYmIHRoaXMubm9kZXMuaGFzKGhpdC5pZCkpIHtcbiAgICAgICAgY29uc3QgY29ubmVjdGVkID0gdGhpcy50cnlDb25uZWN0Tm9kZXModGhpcy5sYXN0RHJhZ05vZGVJZCwgaGl0LmlkLCB0cnVlKTtcbiAgICAgICAgaWYgKGNvbm5lY3RlZCkge1xuICAgICAgICAgIHRoaXMubGFzdERyYWdOb2RlSWQgPSBoaXQuaWQ7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVBvaW50ZXJVcCgpOiB2b2lkIHtcbiAgICB0aGlzLmlzUG9pbnRlckRvd24gPSBmYWxzZTtcbiAgICB0aGlzLmRyYWdTdGFydE5vZGVJZCA9IG51bGw7XG4gICAgdGhpcy5sYXN0RHJhZ05vZGVJZCA9IG51bGw7XG4gIH1cblxuICBwcml2YXRlIHBsYWNlT3JVcGRhdGVOb2RlKGNvbDogbnVtYmVyLCByb3c6IG51bWJlciwgdHlwZTogTW9ub21lclR5cGUpOiB2b2lkIHtcbiAgICBjb25zdCBpZCA9IG5vZGVJZChjb2wsIHJvdyk7XG4gICAgY29uc3QgZXhpc3RpbmcgPSB0aGlzLm5vZGVzLmdldChpZCk7XG4gICAgaWYgKCFleGlzdGluZyB8fCBleGlzdGluZy50eXBlICE9PSB0eXBlKSB7XG4gICAgICB0aGlzLm5vZGVzLnNldChpZCwgeyBpZCwgY29sLCByb3csIHR5cGUgfSk7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5QmVhZFBsYWNlKHR5cGUpO1xuICAgICAgdGhpcy5zeW5jQmVhZFNwcml0ZXMoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGVyYXNlTm9kZShpZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLm5vZGVzLmhhcyhpZCkpIHJldHVybjtcbiAgICB0aGlzLm5vZGVzLmRlbGV0ZShpZCk7XG4gICAgdGhpcy5ib25kcyA9IHRoaXMuYm9uZHMuZmlsdGVyKChiKSA9PiBiLmEgIT09IGlkICYmIGIuYiAhPT0gaWQpO1xuICAgIHRoaXMuYXVkaW8/LnBsYXlFcmFzZSgpO1xuICAgIHRoaXMuc3luY0JlYWRTcHJpdGVzKCk7XG4gIH1cblxuICBwcml2YXRlIHRyeUNvbm5lY3ROb2RlcyhhSWQ6IHN0cmluZywgYklkOiBzdHJpbmcsIGlzQ3Jvc3NMaW5rOiBib29sZWFuKTogYm9vbGVhbiB7XG4gICAgaWYgKGFJZCA9PT0gYklkKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgbmEgPSB0aGlzLm5vZGVzLmdldChhSWQpO1xuICAgIGNvbnN0IG5iID0gdGhpcy5ub2Rlcy5nZXQoYklkKTtcbiAgICBpZiAoIW5hIHx8ICFuYikgcmV0dXJuIGZhbHNlO1xuXG4gICAgY29uc3QgZGMgPSBNYXRoLmFicyhuYS5jb2wgLSBuYi5jb2wpO1xuICAgIGNvbnN0IGRyID0gTWF0aC5hYnMobmEucm93IC0gbmIucm93KTtcbiAgICAvLyBBbGxvdyBpbW1lZGlhdGUgbmVpZ2hib3JzIChob3Jpem9udGFsLCB2ZXJ0aWNhbCwgb3IgMS1zdGVwIGRpYWdvbmFsKVxuICAgIGlmIChkYyA+IDEgfHwgZHIgPiAxKSByZXR1cm4gZmFsc2U7XG5cbiAgICBjb25zdCBleGlzdGluZyA9IHRoaXMuYm9uZHMuZmluZChcbiAgICAgIChiKSA9PiAoYi5hID09PSBhSWQgJiYgYi5iID09PSBiSWQpIHx8IChiLmEgPT09IGJJZCAmJiBiLmIgPT09IGFJZClcbiAgICApO1xuICAgIGlmIChleGlzdGluZykge1xuICAgICAgaWYgKGlzQ3Jvc3NMaW5rICYmICghZXhpc3RpbmcuaXNDcm9zc0xpbmsgfHwgZXhpc3RpbmcuY2F0YWx5c3QgIT09IHRoaXMuc2VsZWN0ZWRDYXRhbHlzdCkpIHtcbiAgICAgICAgZXhpc3RpbmcuaXNDcm9zc0xpbmsgPSB0cnVlO1xuICAgICAgICBleGlzdGluZy5jYXRhbHlzdCA9IHRoaXMuc2VsZWN0ZWRDYXRhbHlzdDtcbiAgICAgICAgdGhpcy5hdWRpbz8ucGxheUxpbmtDb25uZWN0KHRydWUpO1xuICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgIH1cbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBWZXJ0aWNhbC9kaWFnb25hbCBsaW5rcyBpbiB3ZWF2ZSB0b29sIGRlZmF1bHQgdG8gY3Jvc3MtbGlua3MgaWYgcm93cyBkaWZmZXIgYW5kIHRvb2wgaXMgY3Jvc3NsaW5rXG4gICAgdGhpcy5ib25kcy5wdXNoKHtcbiAgICAgIGE6IGFJZCxcbiAgICAgIGI6IGJJZCxcbiAgICAgIGlzQ3Jvc3NMaW5rLFxuICAgICAgY2F0YWx5c3Q6IGlzQ3Jvc3NMaW5rID8gdGhpcy5zZWxlY3RlZENhdGFseXN0IDogdW5kZWZpbmVkLFxuICAgIH0pO1xuICAgIHRoaXMuYXVkaW8/LnBsYXlMaW5rQ29ubmVjdChpc0Nyb3NzTGluayk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIHN5bmNCZWFkU3ByaXRlcygpOiB2b2lkIHtcbiAgICBjb25zdCBhY3RpdmVJZHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgICBjb25zdCBiZWFkU2l6ZSA9IE1hdGgubWF4KDIyLCBNYXRoLm1pbigzNiwgTWF0aC5taW4odGhpcy5zaW0uYm91bmRzLmNlbGxXLCB0aGlzLnNpbS5ib3VuZHMuY2VsbEgpICogMC41NikpO1xuICAgIGNvbnN0IHNjYWxlID0gYmVhZFNpemUgLyAyNTY7XG5cbiAgICBmb3IgKGNvbnN0IG5vZGUgb2YgdGhpcy5ub2Rlcy52YWx1ZXMoKSkge1xuICAgICAgYWN0aXZlSWRzLmFkZChub2RlLmlkKTtcbiAgICAgIGNvbnN0IHNwZWMgPSBNT05PTUVSU1tub2RlLnR5cGVdO1xuICAgICAgbGV0IHNwcml0ZSA9IHRoaXMuYmVhZFNwcml0ZXMuZ2V0KG5vZGUuaWQpO1xuICAgICAgaWYgKCFzcHJpdGUpIHtcbiAgICAgICAgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgc3BlYy5zcHJpdGVLZXkpLnNldERlcHRoKDgpO1xuICAgICAgICB0aGlzLmJlYWRTcHJpdGVzLnNldChub2RlLmlkLCBzcHJpdGUpO1xuICAgICAgfSBlbHNlIGlmIChzcHJpdGUudGV4dHVyZS5rZXkgIT09IHNwZWMuc3ByaXRlS2V5KSB7XG4gICAgICAgIHNwcml0ZS5zZXRUZXh0dXJlKHNwZWMuc3ByaXRlS2V5KTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMuc2ltLmdldE5vZGVQb3NpdGlvbihub2RlLmNvbCwgbm9kZS5yb3cpO1xuICAgICAgc3ByaXRlLnNldFBvc2l0aW9uKHBvcy54LCBwb3MueSkuc2V0U2NhbGUoc2NhbGUpLnNldFZpc2libGUodHJ1ZSkuY2xlYXJUaW50KCk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBbaWQsIHNwcml0ZV0gb2YgdGhpcy5iZWFkU3ByaXRlcy5lbnRyaWVzKCkpIHtcbiAgICAgIGlmICghYWN0aXZlSWRzLmhhcyhpZCkpIHtcbiAgICAgICAgc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5iZWFkU3ByaXRlcy5kZWxldGUoaWQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8vIC0tLSBGcmFtZSBVcGRhdGUgJiBSZW5kZXJpbmcgLS0tXG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgIHRoaXMucmVuZGVyRnJhbWUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRnJhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5kcmF3V2FycGluZ0dyaWQoKTtcbiAgICB0aGlzLmRyYXdDaGFtYmVyQW5kUG9seW1lcigpO1xuICAgIHRoaXMuZHJhd0VmZmVjdHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1dhcnBpbmdHcmlkKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmdyaWRHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgZ3JpZCA9IHRoaXMuc2ltLmdyaWQ7XG4gICAgaWYgKGdyaWQubGVuZ3RoID09PSAwKSByZXR1cm47XG5cbiAgICBjb25zdCByb3dzID0gZ3JpZC5sZW5ndGg7XG4gICAgY29uc3QgY29scyA9IGdyaWRbMF0ubGVuZ3RoO1xuXG4gICAgLy8gSG9yaXpvbnRhbCB3YXJwZWQgZ3JpZCBsaW5lc1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgcm93czsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IGNvbHMgLSAxOyBjKyspIHtcbiAgICAgICAgY29uc3QgdjAgPSBncmlkW3JdW2NdO1xuICAgICAgICBjb25zdCB2MSA9IGdyaWRbcl1bYyArIDFdO1xuICAgICAgICBjb25zdCBzdHJlc3MgPSBNYXRoLm1heCh2MC5zdHJlc3MsIHYxLnN0cmVzcyk7XG4gICAgICAgIGNvbnN0IGNvbG9yID0gc3RyZXNzID4gMC4wOCA/IGxlcnBDb2xvcigweDJhNWY4YSwgMHhmZjVhNWYsIE1hdGgubWluKDEsIHN0cmVzcyAqIDEuNCkpIDogMHgyMjQ5NmI7XG4gICAgICAgIGNvbnN0IGFscGhhID0gMC4zNCArIE1hdGgubWluKDAuNiwgc3RyZXNzICogMC43Mik7XG4gICAgICAgIGcubGluZVN0eWxlKHN0cmVzcyA+IDAuMTUgPyAyLjAgOiAxLjAsIGNvbG9yLCBhbHBoYSk7XG4gICAgICAgIGcubGluZUJldHdlZW4odjAueCwgdjAueSwgdjEueCwgdjEueSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVmVydGljYWwgd2FycGVkIGdyaWQgbGluZXNcbiAgICBmb3IgKGxldCBjID0gMDsgYyA8IGNvbHM7IGMrKykge1xuICAgICAgZm9yIChsZXQgciA9IDA7IHIgPCByb3dzIC0gMTsgcisrKSB7XG4gICAgICAgIGNvbnN0IHYwID0gZ3JpZFtyXVtjXTtcbiAgICAgICAgY29uc3QgdjEgPSBncmlkW3IgKyAxXVtjXTtcbiAgICAgICAgY29uc3Qgc3RyZXNzID0gTWF0aC5tYXgodjAuc3RyZXNzLCB2MS5zdHJlc3MpO1xuICAgICAgICBjb25zdCBjb2xvciA9IHN0cmVzcyA+IDAuMDggPyBsZXJwQ29sb3IoMHgyYTVmOGEsIDB4ZmZiZTNiLCBNYXRoLm1pbigxLCBzdHJlc3MgKiAxLjQpKSA6IDB4MjI0OTZiO1xuICAgICAgICBjb25zdCBhbHBoYSA9IDAuMzQgKyBNYXRoLm1pbigwLjYsIHN0cmVzcyAqIDAuNzIpO1xuICAgICAgICBnLmxpbmVTdHlsZShzdHJlc3MgPiAwLjE1ID8gMi4wIDogMS4wLCBjb2xvciwgYWxwaGEpO1xuICAgICAgICBnLmxpbmVCZXR3ZWVuKHYwLngsIHYwLnksIHYxLngsIHYxLnkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFN1YnRsZSBnbG93aW5nIHJhZGlhbCBhdXJhIGluIHRoZSB0ZWFyaW5nIHpvbmUgdW5kZXIgaGlnaCB0ZW5zaW9uXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICd0ZXN0JyAmJiB0aGlzLnNpbS50ZWFyWm9uZVN0cmVuZ3RoID4gMC4yNSkge1xuICAgICAgZy5maWxsU3R5bGUoMHhmZjQ3NTcsIHRoaXMuc2ltLnRlYXJab25lU3RyZW5ndGggKiAwLjEyKTtcbiAgICAgIGcuZmlsbENpcmNsZSh0aGlzLnNpbS50ZWFyWm9uZVgsIHRoaXMuc2ltLnRlYXJab25lWSwgNzIgKyB0aGlzLnNpbS50ZWFyWm9uZVN0cmVuZ3RoICogNDgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NoYW1iZXJBbmRQb2x5bWVyKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmJvbmRHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgYiA9IHRoaXMuc2ltLmJvdW5kcztcbiAgICBjb25zdCBjZW50ZXJZID0gKGIubG9vbVRvcFkgKyBiLmxvb21Cb3R0b21ZKSAqIDAuNTtcblxuICAgIC8vIFVwZGF0ZSBjbGFtcCBqYXcgcG9zaXRpb25zXG4gICAgdGhpcy5sZWZ0SmF3U3ByaXRlLnNldFBvc2l0aW9uKHRoaXMuc2ltLmxlZnRKYXdYLCBjZW50ZXJZKTtcbiAgICB0aGlzLnJpZ2h0SmF3U3ByaXRlLnNldFBvc2l0aW9uKHRoaXMuc2ltLnJpZ2h0SmF3WCwgY2VudGVyWSk7XG5cbiAgICAvLyBEcmF3IGxvb20gc29ja2V0IHBhZHMgZHVyaW5nIFdlYXZpbmcgKGFuZCBzdWJ0bGUgcmFpbHMgZHVyaW5nIFRpdGxlKVxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnd2VhdmUnIHx8IHRoaXMucGhhc2UgPT09ICd0aXRsZScpIHtcbiAgICAgIGZvciAobGV0IHIgPSAwOyByIDwgTE9PTV9ST1dTOyByKyspIHtcbiAgICAgICAgY29uc3Qgcm93WSA9IGIubG9vbVRvcFkgKyByICogYi5jZWxsSDtcbiAgICAgICAgZy5saW5lU3R5bGUoMSwgMHgzOGU0ZmYsIDAuMTIpO1xuICAgICAgICBnLmxpbmVCZXR3ZWVuKGIubG9vbUxlZnRYLCByb3dZLCBiLmxvb21SaWdodFgsIHJvd1kpO1xuXG4gICAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgTE9PTV9DT0xTOyBjKyspIHtcbiAgICAgICAgICBjb25zdCBwb3MgPSB0aGlzLnNpbS5nZXROb2RlUG9zaXRpb24oYywgcik7XG4gICAgICAgICAgY29uc3QgaWQgPSBub2RlSWQoYywgcik7XG4gICAgICAgICAgY29uc3QgaXNBbmNob3IgPSBjID09PSAwIHx8IGMgPT09IExPT01fQ09MUyAtIDE7XG4gICAgICAgICAgY29uc3QgaXNIb3ZlciA9IHRoaXMuaG92ZXJOb2RlSWQgPT09IGlkICYmIHRoaXMucGhhc2UgPT09ICd3ZWF2ZSc7XG5cbiAgICAgICAgICBnLmZpbGxTdHlsZShpc0FuY2hvciA/IDB4MzhlNGZmIDogMHg2ZWE0YzksIGlzSG92ZXIgPyAwLjU1IDogaXNBbmNob3IgPyAwLjI4IDogMC4xNik7XG4gICAgICAgICAgZy5maWxsQ2lyY2xlKHBvcy54LCBwb3MueSwgaXNIb3ZlciA/IDEzIDogaXNBbmNob3IgPyA4IDogNSk7XG4gICAgICAgICAgaWYgKGlzSG92ZXIpIHtcbiAgICAgICAgICAgIGcubGluZVN0eWxlKDIsIDB4NWJmMGZmLCAwLjkpO1xuICAgICAgICAgICAgZy5zdHJva2VDaXJjbGUocG9zLngsIHBvcy55LCAxNik7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRHJhdyB0ZWFyLW5vdGNoIGluZGljYXRvciBpZiBjb250cmFjdCBoYXMgYSBjZW50ZXIgbGFzZXIgbm90Y2hcbiAgICBpZiAodGhpcy5jdXJyZW50Q29udHJhY3QudGVhck5vdGNoIHx8IHRoaXMuYWN0aXZlVGVzdE1vZGUgPT09ICd0ZWFyJykge1xuICAgICAgY29uc3Qgbm90Y2hYID0gKGIubG9vbUxlZnRYICsgYi5sb29tUmlnaHRYKSAqIDAuNTtcbiAgICAgIGNvbnN0IG5vdGNoWSA9IGIubG9vbVRvcFkgKyBNYXRoLmZsb29yKExPT01fUk9XUyAvIDIpICogYi5jZWxsSDtcbiAgICAgIGcubGluZVN0eWxlKDIsIDB4ZmY1YTVmLCAwLjU1KTtcbiAgICAgIGcubGluZUJldHdlZW4obm90Y2hYLCBiLmxvb21Ub3BZIC0gMTgsIG5vdGNoWCwgbm90Y2hZIC0gMTIpO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZjNiNWMsIDAuODUpO1xuICAgICAgZy5maWxsVHJpYW5nbGUobm90Y2hYIC0gNiwgYi5sb29tVG9wWSAtIDIyLCBub3RjaFggKyA2LCBiLmxvb21Ub3BZIC0gMjIsIG5vdGNoWCwgYi5sb29tVG9wWSAtIDEwKTtcbiAgICB9XG5cbiAgICAvLyBEcmF3IGJvbmRzICYgdXBkYXRlIGJlYWQgcG9zaXRpb25zXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICd0ZXN0JyB8fCB0aGlzLnBoYXNlID09PSAncmVzdWx0Jykge1xuICAgICAgLy8gTGl2ZSBwaHlzaWNzIHJlbmRlcmluZ1xuICAgICAgZm9yIChjb25zdCBib25kIG9mIHRoaXMuc2ltLmJvbmRzKSB7XG4gICAgICAgIGlmIChib25kLmJyb2tlbikgY29udGludWU7XG4gICAgICAgIGNvbnN0IHBhID0gdGhpcy5zaW0ucGFydGljbGVzW2JvbmQuYUlkeF07XG4gICAgICAgIGNvbnN0IHBiID0gdGhpcy5zaW0ucGFydGljbGVzW2JvbmQuYklkeF07XG4gICAgICAgIGNvbnN0IHN0cmFpbiA9IE1hdGgubWluKDEsIGJvbmQuc3RyYWluKTtcblxuICAgICAgICAvLyBDb2xvciBzaGlmdHMgZnJvbSBiYXNlIG1vbm9tZXIvY2F0YWx5c3QgY29sb3IgLT4gYW1iZXIgLT4gY3JpbXNvbiBhcyBzdHJhaW4gY2xpbWJzXG4gICAgICAgIGNvbnN0IGNvbG9yID1cbiAgICAgICAgICBzdHJhaW4gPCAwLjQ1XG4gICAgICAgICAgICA/IGxlcnBDb2xvcihib25kLmNvbG9ySGV4LCAweGZmYmUzYiwgc3RyYWluIC8gMC40NSlcbiAgICAgICAgICAgIDogbGVycENvbG9yKDB4ZmZiZTNiLCAweGZmMzA1NSwgKHN0cmFpbiAtIDAuNDUpIC8gMC41NSk7XG5cbiAgICAgICAgLy8gTmVja2luZyAvIHRoaW5uaW5nIGVmZmVjdDogZmliZXJzIHZpc2libHkgbmFycm93IGludG8gd2Vha2VuZWQgdGhyZWFkcyBiZWZvcmUgcGFydGluZyFcbiAgICAgICAgY29uc3Qgd2lkdGggPSBib25kLmlzQ3Jvc3NMaW5rXG4gICAgICAgICAgPyBNYXRoLm1heCgxLjUsIDQuNSAtIHN0cmFpbiAqIDIuNilcbiAgICAgICAgICA6IE1hdGgubWF4KDEuOCwgNy4yIC0gc3RyYWluICogNS4wKTtcblxuICAgICAgICAvLyBNaWNyby1maWJyaWwgdmlicmF0aW9uIGppdHRlciBuZWFyIGJyZWFraW5nIHBvaW50XG4gICAgICAgIGxldCBqeCA9IDA7XG4gICAgICAgIGxldCBqeSA9IDA7XG4gICAgICAgIGlmIChzdHJhaW4gPiAwLjcyKSB7XG4gICAgICAgICAgY29uc3QgYW1wID0gKHN0cmFpbiAtIDAuNzIpICogMTA7XG4gICAgICAgICAganggPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiBhbXA7XG4gICAgICAgICAgankgPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiBhbXA7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTb2Z0IG91dGVyIGdsb3dcbiAgICAgICAgZy5saW5lU3R5bGUod2lkdGggKyA0LCBjb2xvciwgMC4yMiArIHN0cmFpbiAqIDAuMjUpO1xuICAgICAgICBnLmxpbmVCZXR3ZWVuKHBhLngsIHBhLnksIHBiLngsIHBiLnkpO1xuXG4gICAgICAgIC8vIENvcmUgdGF1dCBmaWJlclxuICAgICAgICBnLmxpbmVTdHlsZSh3aWR0aCwgY29sb3IsIDAuOTYpO1xuICAgICAgICBjb25zdCBteCA9IChwYS54ICsgcGIueCkgKiAwLjUgKyBqeDtcbiAgICAgICAgY29uc3QgbXkgPSAocGEueSArIHBiLnkpICogMC41ICsgank7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKHBhLngsIHBhLnkpO1xuICAgICAgICBnLmxpbmVUbyhteCwgbXkpO1xuICAgICAgICBnLmxpbmVUbyhwYi54LCBwYi55KTtcbiAgICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFN5bmMgYmVhZCBzcHJpdGVzIHRvIGxpdmUgVmVybGV0IHBhcnRpY2xlc1xuICAgICAgZm9yIChjb25zdCBwIG9mIHRoaXMuc2ltLnBhcnRpY2xlcykge1xuICAgICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmJlYWRTcHJpdGVzLmdldChwLmlkKTtcbiAgICAgICAgaWYgKCFzcHJpdGUpIGNvbnRpbnVlO1xuICAgICAgICBzcHJpdGUuc2V0UG9zaXRpb24ocC54LCBwLnkpO1xuICAgICAgICBpZiAocC5zdHJhaW4gPiAwLjc1KSB7XG4gICAgICAgICAgc3ByaXRlLnNldFRpbnQoMHhmZjk5YTgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNwcml0ZS5jbGVhclRpbnQoKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBJbXBhY3RvciBzcGhlcmUgcmVuZGVyaW5nXG4gICAgICBpZiAodGhpcy5zaW0uaW1wYWN0b3IgJiYgdGhpcy5zaW0uaW1wYWN0b3IuYWN0aXZlKSB7XG4gICAgICAgIGNvbnN0IGltcCA9IHRoaXMuc2ltLmltcGFjdG9yO1xuICAgICAgICB0aGlzLmltcGFjdG9yU3ByaXRlXG4gICAgICAgICAgLnNldFZpc2libGUodHJ1ZSlcbiAgICAgICAgICAuc2V0UG9zaXRpb24oaW1wLngsIGltcC55KVxuICAgICAgICAgIC5zZXRTY2FsZSgoaW1wLnJhZGl1cyAqIDIpIC8gMjU2KTtcblxuICAgICAgICAvLyBNb3Rpb24gdHJhaWxcbiAgICAgICAgZm9yIChsZXQgaSA9IDE7IGkgPCBpbXAudHJhaWwubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBjb25zdCBwcmV2ID0gaW1wLnRyYWlsW2kgLSAxXTtcbiAgICAgICAgICBjb25zdCBjdXJyID0gaW1wLnRyYWlsW2ldO1xuICAgICAgICAgIGNvbnN0IGEgPSAoaSAvIGltcC50cmFpbC5sZW5ndGgpICogMC40NTtcbiAgICAgICAgICBnLmxpbmVTdHlsZShpbXAucmFkaXVzICogMC43ICogKGkgLyBpbXAudHJhaWwubGVuZ3RoKSwgMHhmZmJlM2IsIGEpO1xuICAgICAgICAgIGcubGluZUJldHdlZW4ocHJldi54LCBwcmV2LnksIGN1cnIueCwgY3Vyci55KTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5pbXBhY3RvclNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gU3RhdGljIFdlYXZpbmcgb3IgZ2VudGxlIFRpdGxlIFdhdmUgcHJldmlld1xuICAgICAgdGhpcy5pbXBhY3RvclNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIGNvbnN0IGdldFBvcyA9IChuOiBMb29tTm9kZSkgPT4ge1xuICAgICAgICBjb25zdCBiYXNlID0gdGhpcy5zaW0uZ2V0Tm9kZVBvc2l0aW9uKG4uY29sLCBuLnJvdyk7XG4gICAgICAgIGlmICh0aGlzLnBoYXNlID09PSAndGl0bGUnICYmIG4uY29sID4gMCAmJiBuLmNvbCA8IExPT01fQ09MUyAtIDEpIHtcbiAgICAgICAgICBjb25zdCB3YXZlID0gTWF0aC5zaW4odGhpcy50aXRsZVdhdmVUaW1lICogMi4xICsgbi5jb2wgKiAwLjY1ICsgbi5yb3cgKiAwLjUpICogOTtcbiAgICAgICAgICByZXR1cm4geyB4OiBiYXNlLngsIHk6IGJhc2UueSArIHdhdmUgfTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm4gYmFzZTtcbiAgICAgIH07XG5cbiAgICAgIGZvciAoY29uc3QgYm9uZCBvZiB0aGlzLmJvbmRzKSB7XG4gICAgICAgIGNvbnN0IG5hID0gdGhpcy5ub2Rlcy5nZXQoYm9uZC5hKTtcbiAgICAgICAgY29uc3QgbmIgPSB0aGlzLm5vZGVzLmdldChib25kLmIpO1xuICAgICAgICBpZiAoIW5hIHx8ICFuYikgY29udGludWU7XG4gICAgICAgIGNvbnN0IHBhID0gZ2V0UG9zKG5hKTtcbiAgICAgICAgY29uc3QgcGIgPSBnZXRQb3MobmIpO1xuXG4gICAgICAgIGlmIChib25kLmlzQ3Jvc3NMaW5rKSB7XG4gICAgICAgICAgY29uc3QgY2F0ID0gQ0FUQUxZU1RTW2JvbmQuY2F0YWx5c3QgPz8gJ2ZsZXhpYmxlJ107XG4gICAgICAgICAgZy5saW5lU3R5bGUoNiwgY2F0LmNvbG9ySGV4LCAwLjIyKTtcbiAgICAgICAgICBnLmxpbmVCZXR3ZWVuKHBhLngsIHBhLnksIHBiLngsIHBiLnkpO1xuICAgICAgICAgIGcubGluZVN0eWxlKGJvbmQuY2F0YWx5c3QgPT09ICdsYXR0aWNlJyA/IDMuNSA6IDIuNSwgY2F0LmNvbG9ySGV4LCAwLjkyKTtcbiAgICAgICAgICBnLmxpbmVCZXR3ZWVuKHBhLngsIHBhLnksIHBiLngsIHBiLnkpO1xuICAgICAgICAgIC8vIENlbnRlciBjYXRhbHlzdCBkaWFtb25kIG5vZGVcbiAgICAgICAgICBjb25zdCBteCA9IChwYS54ICsgcGIueCkgKiAwLjU7XG4gICAgICAgICAgY29uc3QgbXkgPSAocGEueSArIHBiLnkpICogMC41O1xuICAgICAgICAgIGcuZmlsbFN0eWxlKGNhdC5jb2xvckhleCwgMC45NSk7XG4gICAgICAgICAgZy5maWxsQ2lyY2xlKG14LCBteSwgYm9uZC5jYXRhbHlzdCA9PT0gJ2xhdHRpY2UnID8gNC41IDogMy4yKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjb25zdCBjb2wgPSBNT05PTUVSU1tuYS50eXBlXS5jb2xvckhleDtcbiAgICAgICAgICBnLmxpbmVTdHlsZSg5LCBjb2wsIDAuMjIpO1xuICAgICAgICAgIGcubGluZUJldHdlZW4ocGEueCwgcGEueSwgcGIueCwgcGIueSk7XG4gICAgICAgICAgZy5saW5lU3R5bGUoNS4yLCBjb2wsIDAuOTUpO1xuICAgICAgICAgIGcubGluZUJldHdlZW4ocGEueCwgcGEueSwgcGIueCwgcGIueSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIGJlYWQgc3ByaXRlcyAoZm9yIGxpdmUgdGl0bGUgd2F2ZSlcbiAgICAgIGZvciAoY29uc3Qgbm9kZSBvZiB0aGlzLm5vZGVzLnZhbHVlcygpKSB7XG4gICAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYmVhZFNwcml0ZXMuZ2V0KG5vZGUuaWQpO1xuICAgICAgICBpZiAoIXNwcml0ZSkgY29udGludWU7XG4gICAgICAgIGNvbnN0IHBvcyA9IGdldFBvcyhub2RlKTtcbiAgICAgICAgc3ByaXRlLnNldFBvc2l0aW9uKHBvcy54LCBwb3MueSk7XG4gICAgICB9XG5cbiAgICAgIC8vIERyYWcgcnViYmVyLWJhbmQgcHJldmlldyB3aGlsZSB3ZWF2aW5nL2Nyb3NzLWxpbmtpbmdcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnd2VhdmUnICYmIHRoaXMuaXNQb2ludGVyRG93biAmJiB0aGlzLmxhc3REcmFnTm9kZUlkKSB7XG4gICAgICAgIGNvbnN0IHN0YXJ0Tm9kZSA9IHRoaXMubm9kZXMuZ2V0KHRoaXMubGFzdERyYWdOb2RlSWQpO1xuICAgICAgICBpZiAoc3RhcnROb2RlKSB7XG4gICAgICAgICAgY29uc3Qgc3AgPSB0aGlzLnNpbS5nZXROb2RlUG9zaXRpb24oc3RhcnROb2RlLmNvbCwgc3RhcnROb2RlLnJvdyk7XG4gICAgICAgICAgY29uc3QgcHJldmlld0NvbCA9XG4gICAgICAgICAgICB0aGlzLnNlbGVjdGVkVG9vbCA9PT0gJ2Nyb3NzbGluaydcbiAgICAgICAgICAgICAgPyBDQVRBTFlTVFNbdGhpcy5zZWxlY3RlZENhdGFseXN0XS5jb2xvckhleFxuICAgICAgICAgICAgICA6IE1PTk9NRVJTW3RoaXMuc2VsZWN0ZWRNb25vbWVyXS5jb2xvckhleDtcbiAgICAgICAgICBnLmxpbmVTdHlsZSgzLCBwcmV2aWV3Q29sLCAwLjY1KTtcbiAgICAgICAgICBnLmxpbmVCZXR3ZWVuKHNwLngsIHNwLnksIHRoaXMucG9pbnRlclgsIHRoaXMucG9pbnRlclkpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RWZmZWN0cygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5meEdmeDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBmb3IgKGNvbnN0IHIgb2YgdGhpcy5yaW5ncykge1xuICAgICAgZy5saW5lU3R5bGUoMywgci5jb2xvciwgTWF0aC5tYXgoMCwgci5hbHBoYSkpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoci54LCByLnksIHIucmFkaXVzKTtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zcGFya3MpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgcy5saWZlIC8gcy5tYXhMaWZlKTtcbiAgICAgIGcuZmlsbFN0eWxlKHMuY29sb3IsIGFscGhhKTtcbiAgICAgIGcuZmlsbENpcmNsZShzLngsIHMueSwgcy5zaXplKTtcbiAgICB9XG4gIH1cbn1cblxuZnVuY3Rpb24gbGVycENvbG9yKGMxOiBudW1iZXIsIGMyOiBudW1iZXIsIHQ6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCB0KSk7XG4gIGNvbnN0IHIxID0gKGMxID4+IDE2KSAmIDB4ZmY7XG4gIGNvbnN0IGcxID0gKGMxID4+IDgpICYgMHhmZjtcbiAgY29uc3QgYjEgPSBjMSAmIDB4ZmY7XG4gIGNvbnN0IHIyID0gKGMyID4+IDE2KSAmIDB4ZmY7XG4gIGNvbnN0IGcyID0gKGMyID4+IDgpICYgMHhmZjtcbiAgY29uc3QgYjIgPSBjMiAmIDB4ZmY7XG4gIGNvbnN0IHIgPSBNYXRoLnJvdW5kKHIxICsgKHIyIC0gcjEpICogY2xhbXBlZCk7XG4gIGNvbnN0IGcgPSBNYXRoLnJvdW5kKGcxICsgKGcyIC0gZzEpICogY2xhbXBlZCk7XG4gIGNvbnN0IGIgPSBNYXRoLnJvdW5kKGIxICsgKGIyIC0gYjEpICogY2xhbXBlZCk7XG4gIHJldHVybiAociA8PCAxNikgfCAoZyA8PCA4KSB8IGI7XG59XG4iLCAiaW1wb3J0IHR5cGUge1xuICBDYXRhbHlzdFNwZWMsXG4gIENvbnRyYWN0U3BlYyxcbiAgQ3Jvc3NMaW5rVHlwZSxcbiAgTG9vbUJsdWVwcmludCxcbiAgTW9ub21lclNwZWMsXG4gIE1vbm9tZXJUeXBlLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBMT09NX0NPTFMgPSA5O1xuZXhwb3J0IGNvbnN0IExPT01fUk9XUyA9IDU7XG5cbmV4cG9ydCBjb25zdCBNT05PTUVSUzogUmVjb3JkPE1vbm9tZXJUeXBlLCBNb25vbWVyU3BlYz4gPSB7XG4gIGZsZXg6IHtcbiAgICBpZDogJ2ZsZXgnLFxuICAgIG5hbWU6ICdGbGV4LUVuZScsXG4gICAgc2hvcnRUYWc6ICdIaWdoIFN0cmV0Y2gnLFxuICAgIGNoZW1pc3RyeUxhYmVsOiAnTGluZWFyIFRoZXJtb3BsYXN0aWMnLFxuICAgIHVubG9ja1N0YXJzOiAwLFxuICAgIHNwcml0ZUtleTogJ2JlYWRfZmxleCcsXG4gICAgaWNvblBhdGg6ICdhc3NldHMvc3ByaXRlcy9iZWFkX2ZsZXgucG5nJyxcbiAgICBjb2xvckhleDogMHgzOGU0ZmYsXG4gICAgY3NzQ29sb3I6ICcjMzhlNGZmJyxcbiAgICBzdGlmZm5lc3M6IDAuMjgsXG4gICAgbWF4U3RyZXRjaDogMi44NSxcbiAgICB0ZW5zaWxlU3RyZW5ndGg6IDE2LFxuICAgIHJlc3RpdHV0aW9uOiAwLjQ4LFxuICAgIGJyaXR0bGU6IGZhbHNlLFxuICAgIGlzTmF0dXJhbDogZmFsc2UsXG4gIH0sXG4gIGVsYXN0bzoge1xuICAgIGlkOiAnZWxhc3RvJyxcbiAgICBuYW1lOiAnRWxhc3RvLU1lcicsXG4gICAgc2hvcnRUYWc6ICdCb3VuY3knLFxuICAgIGNoZW1pc3RyeUxhYmVsOiAnQ29pbGVkIEVsYXN0b21lcicsXG4gICAgdW5sb2NrU3RhcnM6IDAsXG4gICAgc3ByaXRlS2V5OiAnYmVhZF9lbGFzdG8nLFxuICAgIGljb25QYXRoOiAnYXNzZXRzL3Nwcml0ZXMvYmVhZF9lbGFzdG8ucG5nJyxcbiAgICBjb2xvckhleDogMHhmZjcwNGQsXG4gICAgY3NzQ29sb3I6ICcjZmY3MDRkJyxcbiAgICBzdGlmZm5lc3M6IDAuNDQsXG4gICAgbWF4U3RyZXRjaDogMi4zNSxcbiAgICB0ZW5zaWxlU3RyZW5ndGg6IDI0LFxuICAgIHJlc3RpdHV0aW9uOiAwLjk0LFxuICAgIGJyaXR0bGU6IGZhbHNlLFxuICAgIGlzTmF0dXJhbDogZmFsc2UsXG4gIH0sXG4gIGFyYW1pZDoge1xuICAgIGlkOiAnYXJhbWlkJyxcbiAgICBuYW1lOiAnQXJhbWlkLUxpbmsnLFxuICAgIHNob3J0VGFnOiAnSGlnaCBUZW5zaWxlJyxcbiAgICBjaGVtaXN0cnlMYWJlbDogJ0NyeXN0YWxsaW5lIEFsaWduZWQgRmliZXInLFxuICAgIHVubG9ja1N0YXJzOiAwLFxuICAgIHNwcml0ZUtleTogJ2JlYWRfYXJhbWlkJyxcbiAgICBpY29uUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2JlYWRfYXJhbWlkLnBuZycsXG4gICAgY29sb3JIZXg6IDB4ZmZjMTNiLFxuICAgIGNzc0NvbG9yOiAnI2ZmYzEzYicsXG4gICAgc3RpZmZuZXNzOiAwLjg0LFxuICAgIG1heFN0cmV0Y2g6IDEuNDgsXG4gICAgdGVuc2lsZVN0cmVuZ3RoOiA1MCxcbiAgICByZXN0aXR1dGlvbjogMC41NSxcbiAgICBicml0dGxlOiBmYWxzZSxcbiAgICBpc05hdHVyYWw6IGZhbHNlLFxuICB9LFxuICB0aGVybW86IHtcbiAgICBpZDogJ3RoZXJtbycsXG4gICAgbmFtZTogJ1RoZXJtby1SZXNpbicsXG4gICAgc2hvcnRUYWc6ICdSaWdpZCBBcm1vcicsXG4gICAgY2hlbWlzdHJ5TGFiZWw6ICdSaWdpZCBUaGVybW9zZXQgTmV0d29yaycsXG4gICAgdW5sb2NrU3RhcnM6IDMsXG4gICAgc3ByaXRlS2V5OiAnYmVhZF90aGVybW8nLFxuICAgIGljb25QYXRoOiAnYXNzZXRzL3Nwcml0ZXMvYmVhZF90aGVybW8ucG5nJyxcbiAgICBjb2xvckhleDogMHhkOTViZmYsXG4gICAgY3NzQ29sb3I6ICcjZDk1YmZmJyxcbiAgICBzdGlmZm5lc3M6IDAuOTUsXG4gICAgbWF4U3RyZXRjaDogMS4yNCxcbiAgICB0ZW5zaWxlU3RyZW5ndGg6IDY2LFxuICAgIHJlc3RpdHV0aW9uOiAwLjM1LFxuICAgIGJyaXR0bGU6IHRydWUsXG4gICAgaXNOYXR1cmFsOiBmYWxzZSxcbiAgfSxcbiAgYmlvOiB7XG4gICAgaWQ6ICdiaW8nLFxuICAgIG5hbWU6ICdCaW8tQ2VsbHVsb3NlJyxcbiAgICBzaG9ydFRhZzogJ05hdHVyYWwgRWNvJyxcbiAgICBjaGVtaXN0cnlMYWJlbDogJ05hdHVyYWwgQmlvcG9seW1lcicsXG4gICAgdW5sb2NrU3RhcnM6IDYsXG4gICAgc3ByaXRlS2V5OiAnYmVhZF9iaW8nLFxuICAgIGljb25QYXRoOiAnYXNzZXRzL3Nwcml0ZXMvYmVhZF9iaW8ucG5nJyxcbiAgICBjb2xvckhleDogMHgzOGU1OWIsXG4gICAgY3NzQ29sb3I6ICcjMzhlNTliJyxcbiAgICBzdGlmZm5lc3M6IDAuNjgsXG4gICAgbWF4U3RyZXRjaDogMS43MixcbiAgICB0ZW5zaWxlU3RyZW5ndGg6IDQ0LFxuICAgIHJlc3RpdHV0aW9uOiAwLjY4LFxuICAgIGJyaXR0bGU6IGZhbHNlLFxuICAgIGlzTmF0dXJhbDogdHJ1ZSxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBNT05PTUVSX09SREVSOiBNb25vbWVyVHlwZVtdID0gWydmbGV4JywgJ2VsYXN0bycsICdhcmFtaWQnLCAndGhlcm1vJywgJ2JpbyddO1xuXG5leHBvcnQgY29uc3QgQ0FUQUxZU1RTOiBSZWNvcmQ8Q3Jvc3NMaW5rVHlwZSwgQ2F0YWx5c3RTcGVjPiA9IHtcbiAgZmxleGlibGU6IHtcbiAgICBpZDogJ2ZsZXhpYmxlJyxcbiAgICBuYW1lOiAnRmxleCBCcmlkZ2UnLFxuICAgIHNob3J0VGFnOiAnRWxhc3RpYyBMaW5rJyxcbiAgICB1bmxvY2tTdGFyczogMCxcbiAgICBjb2xvckhleDogMHg2MWYyZmYsXG4gICAgY3NzQ29sb3I6ICcjNjFmMmZmJyxcbiAgICBzdGlmZm5lc3NNdWw6IDAuNzIsXG4gICAgc3RyZXRjaE11bDogMS4yNSxcbiAgICBzdHJlbmd0aEJvbnVzOiA4LFxuICB9LFxuICBjb3ZhbGVudDoge1xuICAgIGlkOiAnY292YWxlbnQnLFxuICAgIG5hbWU6ICdDb3ZhbGVudCBMb2NrJyxcbiAgICBzaG9ydFRhZzogJ1RlYXIgUmVzaXN0JyxcbiAgICB1bmxvY2tTdGFyczogMCxcbiAgICBjb2xvckhleDogMHhmZmQxNWMsXG4gICAgY3NzQ29sb3I6ICcjZmZkMTVjJyxcbiAgICBzdGlmZm5lc3NNdWw6IDEuMTUsXG4gICAgc3RyZXRjaE11bDogMC45MixcbiAgICBzdHJlbmd0aEJvbnVzOiAxOCxcbiAgfSxcbiAgbGF0dGljZToge1xuICAgIGlkOiAnbGF0dGljZScsXG4gICAgbmFtZTogJ1RoZXJtbyBMYXR0aWNlJyxcbiAgICBzaG9ydFRhZzogJ1VsdHJhIFJpZ2lkJyxcbiAgICB1bmxvY2tTdGFyczogNCxcbiAgICBjb2xvckhleDogMHhlNjdhZmYsXG4gICAgY3NzQ29sb3I6ICcjZTY3YWZmJyxcbiAgICBzdGlmZm5lc3NNdWw6IDEuMzgsXG4gICAgc3RyZXRjaE11bDogMC44MixcbiAgICBzdHJlbmd0aEJvbnVzOiAzMCxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBDQVRBTFlTVF9PUkRFUjogQ3Jvc3NMaW5rVHlwZVtdID0gWydmbGV4aWJsZScsICdjb3ZhbGVudCcsICdsYXR0aWNlJ107XG5cbmV4cG9ydCBjb25zdCBDT05UUkFDVFM6IENvbnRyYWN0U3BlY1tdID0gW1xuICB7XG4gICAgaWQ6ICdjbGluZ19maWxtJyxcbiAgICBpbmRleDogMSxcbiAgICBuYW1lOiAnRmxleGlibGUgQ2xpbmcgRmlsbScsXG4gICAgbW9kZTogJ3B1bGwnLFxuICAgIHN1bW1hcnk6ICdXZWF2ZSBsb29zZSBsaW5lYXIgY2hhaW5zIHRoYXQgc3RyZXRjaCBzbW9vdGhseSB3aXRob3V0IHNuYXBwaW5nLicsXG4gICAgaGludDogJ1VzZSBGbGV4LUVuZSBpbiBzdHJhaWdodCBob3Jpem9udGFsIGNoYWlucyB3aXRoIGZldyBvciBubyBjcm9zcy1saW5rcy4nLFxuICAgIHRhcmdldHM6IHtcbiAgICAgIG1pblN0cmVzc046IDQyLFxuICAgICAgbWluU3RyZXRjaFBjdDogNTUsXG4gICAgICBtaW5JbnRlZ3JpdHlQY3Q6IDc1LFxuICAgIH0sXG4gICAgcHVsbFRhcmdldE46IDUwLFxuICAgIHB1bGxNYXhEaXN0UmF0aW86IDAuNjgsXG4gICAgaW1wYWN0Q291bnQ6IDAsXG4gICAgaW1wYWN0TWFzczogMSxcbiAgICBpbXBhY3RTcGVlZDogMCxcbiAgICB0ZWFyTm90Y2g6IGZhbHNlLFxuICAgIHBhckJlYWRDb3VudDogMjcsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Nob2NrX2Fic29yYmVyJyxcbiAgICBpbmRleDogMixcbiAgICBuYW1lOiAnQm91bmN5IFNob2NrLUFic29yYmVyJyxcbiAgICBtb2RlOiAnaW1wYWN0JyxcbiAgICBzdW1tYXJ5OiAnQ2F0Y2ggYW5kIHJlYm91bmQgMyBmYWxsaW5nIHR1bmdzdGVuIGltcGFjdG9ycyBjbGVhbmx5LicsXG4gICAgaGludDogJ1dlYXZlIEVsYXN0by1NZXIgY2hhaW5zIHdpdGggRmxleCBCcmlkZ2UgY3Jvc3MtbGlua3MgdG8gZGlzdHJpYnV0ZSBib3VuY2UuJyxcbiAgICB0YXJnZXRzOiB7XG4gICAgICByZXF1aXJlZEltcGFjdHM6IDMsXG4gICAgICBtaW5JbnRlZ3JpdHlQY3Q6IDY1LFxuICAgIH0sXG4gICAgcHVsbFRhcmdldE46IDAsXG4gICAgcHVsbE1heERpc3RSYXRpbzogMCxcbiAgICBpbXBhY3RDb3VudDogMyxcbiAgICBpbXBhY3RNYXNzOiAxLjAsXG4gICAgaW1wYWN0U3BlZWQ6IDM5MCxcbiAgICB0ZWFyTm90Y2g6IGZhbHNlLFxuICAgIHBhckJlYWRDb3VudDogMzIsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3RlYXJfc2FpbCcsXG4gICAgaW5kZXg6IDMsXG4gICAgbmFtZTogJ1RlYXItUmVzaXN0YW50IFNhaWwnLFxuICAgIG1vZGU6ICd0ZWFyJyxcbiAgICBzdW1tYXJ5OiAnU3Vydml2ZSBhIDExMCBOIHB1bGwgZXZlbiB3aXRoIGEgY2VudGVyIGxhc2VyIG5vdGNoIHRyeWluZyB0byByaXAgdGhlIHNoZWV0LicsXG4gICAgaGludDogJ0FsaWduIEFyYW1pZC1MaW5rIGNoYWlucyBhbmQgcmVpbmZvcmNlIGFyb3VuZCB0aGUgY2VudGVyIHdpdGggQ292YWxlbnQgY3Jvc3MtbGlua3MuJyxcbiAgICB0YXJnZXRzOiB7XG4gICAgICBtaW5TdHJlc3NOOiAxMTAsXG4gICAgICBtaW5JbnRlZ3JpdHlQY3Q6IDcwLFxuICAgIH0sXG4gICAgcHVsbFRhcmdldE46IDEyMCxcbiAgICBwdWxsTWF4RGlzdFJhdGlvOiAwLjM0LFxuICAgIGltcGFjdENvdW50OiAwLFxuICAgIGltcGFjdE1hc3M6IDEsXG4gICAgaW1wYWN0U3BlZWQ6IDAsXG4gICAgdGVhck5vdGNoOiB0cnVlLFxuICAgIHBhckJlYWRDb3VudDogMzYsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NvbXBvc2l0ZV9jdXNoaW9uJyxcbiAgICBpbmRleDogNCxcbiAgICBuYW1lOiAnQ29tcG9zaXRlIEltcGFjdCBTaGllbGQnLFxuICAgIG1vZGU6ICdpbXBhY3QnLFxuICAgIHN1bW1hcnk6ICdBYnNvcmIgNCBoZWF2eSBpbXBhY3RvciBkcm9wcyB3aXRob3V0IHRlYXJpbmcgdGhyb3VnaC4nLFxuICAgIGhpbnQ6ICdDb21iaW5lIGJvdW5jeSBFbGFzdG8tTWVyIG9uIHRoZSB0b3AgbGF5ZXIgd2l0aCBzdHJvbmcgQXJhbWlkLUxpbmsgc3VwcG9ydCBiZWxvdy4nLFxuICAgIHRhcmdldHM6IHtcbiAgICAgIHJlcXVpcmVkSW1wYWN0czogNCxcbiAgICAgIG1pbkludGVncml0eVBjdDogNzIsXG4gICAgfSxcbiAgICBwdWxsVGFyZ2V0TjogMCxcbiAgICBwdWxsTWF4RGlzdFJhdGlvOiAwLFxuICAgIGltcGFjdENvdW50OiA0LFxuICAgIGltcGFjdE1hc3M6IDEuNDUsXG4gICAgaW1wYWN0U3BlZWQ6IDQ1NSxcbiAgICB0ZWFyTm90Y2g6IGZhbHNlLFxuICAgIHBhckJlYWRDb3VudDogNDAsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3RoZXJtb19hcm1vcicsXG4gICAgaW5kZXg6IDUsXG4gICAgbmFtZTogJ1JpZ2lkIFRoZXJtby1Bcm1vcicsXG4gICAgbW9kZTogJ3B1bGwnLFxuICAgIHN1bW1hcnk6ICdXaXRoc3RhbmQgMTc1IE4gZXh0cmVtZSB0ZW5zaW9uIHdpdGggbWluaW1hbCBzdHJldGNoICg8PSAzMCUpLicsXG4gICAgaGludDogJ0hlYXZ5IGNyb3NzLWxpbmtpbmcgd2l0aCBUaGVybW8tUmVzaW4gb3IgQXJhbWlkLUxpbmsgZm9ybXMgYSByaWdpZCBhcm1vciBsYXR0aWNlLicsXG4gICAgdGFyZ2V0czoge1xuICAgICAgbWluU3RyZXNzTjogMTc1LFxuICAgICAgbWF4U3RyZXRjaFBjdDogMzAsXG4gICAgICBtaW5JbnRlZ3JpdHlQY3Q6IDgwLFxuICAgIH0sXG4gICAgcHVsbFRhcmdldE46IDE5MCxcbiAgICBwdWxsTWF4RGlzdFJhdGlvOiAwLjI0LFxuICAgIGltcGFjdENvdW50OiAwLFxuICAgIGltcGFjdE1hc3M6IDEsXG4gICAgaW1wYWN0U3BlZWQ6IDAsXG4gICAgdGVhck5vdGNoOiBmYWxzZSxcbiAgICBwYXJCZWFkQ291bnQ6IDQyLFxuICB9LFxuICB7XG4gICAgaWQ6ICdlY29fbWVtYnJhbmUnLFxuICAgIGluZGV4OiA2LFxuICAgIG5hbWU6ICdFY28tQ29tcG9zaXRlIE1lbWJyYW5lJyxcbiAgICBtb2RlOiAndGVhcicsXG4gICAgc3VtbWFyeTogJ1N1cnZpdmUgYSAxNTUgTiBub3RjaGVkIHRlYXIgcHVsbCB1c2luZyBhdCBsZWFzdCA0MCUgbmF0dXJhbCBCaW8tQ2VsbHVsb3NlLicsXG4gICAgaGludDogJ1dlYXZlIEJpby1DZWxsdWxvc2UgY2hhaW5zIGJhY2tlZCBieSBjb3ZhbGVudCBvciBsYXR0aWNlIGNyb3NzLWxpbmtzLicsXG4gICAgdGFyZ2V0czoge1xuICAgICAgbWluU3RyZXNzTjogMTU1LFxuICAgICAgbWluSW50ZWdyaXR5UGN0OiA3OCxcbiAgICAgIG1pbkJpb1JhdGlvOiAwLjQsXG4gICAgfSxcbiAgICBwdWxsVGFyZ2V0TjogMTY4LFxuICAgIHB1bGxNYXhEaXN0UmF0aW86IDAuMzIsXG4gICAgaW1wYWN0Q291bnQ6IDAsXG4gICAgaW1wYWN0TWFzczogMSxcbiAgICBpbXBhY3RTcGVlZDogMCxcbiAgICB0ZWFyTm90Y2g6IHRydWUsXG4gICAgcGFyQmVhZENvdW50OiA0MixcbiAgfSxcbiAge1xuICAgIGlkOiAnc2FuZGJveCcsXG4gICAgaW5kZXg6IDcsXG4gICAgbmFtZTogJ0ZyZWUgU2FuZGJveCBMYWInLFxuICAgIG1vZGU6ICdwdWxsJyxcbiAgICBzdW1tYXJ5OiAnRXhwZXJpbWVudCBmcmVlbHkgd2l0aCBhbnkgbW9ub21lciwgY3Jvc3MtbGluayBjYXRhbHlzdCwgYW5kIHN0cmVzcyB0ZXN0LicsXG4gICAgaGludDogJ1N3aXRjaCBiZXR3ZWVuIFB1bGwsIFRlYXIsIGFuZCBJbXBhY3QgdGVzdHMgaW4gdGhlIGJvdHRvbSBkb2NrLicsXG4gICAgdGFyZ2V0czoge1xuICAgICAgbWluSW50ZWdyaXR5UGN0OiAxLFxuICAgIH0sXG4gICAgcHVsbFRhcmdldE46IDIyMCxcbiAgICBwdWxsTWF4RGlzdFJhdGlvOiAwLjY1LFxuICAgIGltcGFjdENvdW50OiA1LFxuICAgIGltcGFjdE1hc3M6IDEuMjUsXG4gICAgaW1wYWN0U3BlZWQ6IDQzMCxcbiAgICB0ZWFyTm90Y2g6IGZhbHNlLFxuICAgIHBhckJlYWRDb3VudDogNDUsXG4gICAgaXNTYW5kYm94OiB0cnVlLFxuICB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIG5vZGVJZChjb2w6IG51bWJlciwgcm93OiBudW1iZXIpOiBzdHJpbmcge1xuICByZXR1cm4gYCR7Y29sfSwke3Jvd31gO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYnVpbGRQcmVzZXRCbHVlcHJpbnQocHJlc2V0OiAnZmlsbScgfCAncnViYmVyJyB8ICdhcm1vcicgfCAnY2xlYXInKTogTG9vbUJsdWVwcmludCB7XG4gIGlmIChwcmVzZXQgPT09ICdjbGVhcicpIHtcbiAgICByZXR1cm4geyBub2RlczogW10sIGJvbmRzOiBbXSB9O1xuICB9XG5cbiAgY29uc3Qgbm9kZXM6IExvb21CbHVlcHJpbnRbJ25vZGVzJ10gPSBbXTtcbiAgY29uc3QgYm9uZHM6IExvb21CbHVlcHJpbnRbJ2JvbmRzJ10gPSBbXTtcblxuICBpZiAocHJlc2V0ID09PSAnZmlsbScpIHtcbiAgICAvLyAzIGxvb3NlIGxpbmVhciBGbGV4LUVuZSBjaGFpbnMgKHJvd3MgMSwgMiwgMykgd2l0aCBtaW5pbWFsIGNyb3NzLWxpbmtpbmdcbiAgICBjb25zdCByb3dzID0gWzEsIDIsIDNdO1xuICAgIGZvciAoY29uc3QgciBvZiByb3dzKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IExPT01fQ09MUzsgYysrKSB7XG4gICAgICAgIG5vZGVzLnB1c2goeyBpZDogbm9kZUlkKGMsIHIpLCBjb2w6IGMsIHJvdzogciwgdHlwZTogJ2ZsZXgnIH0pO1xuICAgICAgICBpZiAoYyA+IDApIHtcbiAgICAgICAgICBib25kcy5wdXNoKHsgYTogbm9kZUlkKGMgLSAxLCByKSwgYjogbm9kZUlkKGMsIHIpLCBpc0Nyb3NzTGluazogZmFsc2UgfSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIHsgbm9kZXMsIGJvbmRzIH07XG4gIH1cblxuICBpZiAocHJlc2V0ID09PSAncnViYmVyJykge1xuICAgIC8vIDQgRWxhc3RvLU1lciBjaGFpbnMgKHJvd3MgMS4uNCkgd2l0aCBhbHRlcm5hdGluZyBmbGV4aWJsZSBjcm9zcy1saW5rc1xuICAgIGNvbnN0IHJvd3MgPSBbMSwgMiwgMywgNF07XG4gICAgZm9yIChjb25zdCByIG9mIHJvd3MpIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgTE9PTV9DT0xTOyBjKyspIHtcbiAgICAgICAgbm9kZXMucHVzaCh7IGlkOiBub2RlSWQoYywgciksIGNvbDogYywgcm93OiByLCB0eXBlOiAnZWxhc3RvJyB9KTtcbiAgICAgICAgaWYgKGMgPiAwKSB7XG4gICAgICAgICAgYm9uZHMucHVzaCh7IGE6IG5vZGVJZChjIC0gMSwgciksIGI6IG5vZGVJZChjLCByKSwgaXNDcm9zc0xpbms6IGZhbHNlIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIGZvciAobGV0IHIgPSAxOyByIDwgNDsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMTsgYyA8IExPT01fQ09MUyAtIDE7IGMgKz0gMikge1xuICAgICAgICBib25kcy5wdXNoKHtcbiAgICAgICAgICBhOiBub2RlSWQoYywgciksXG4gICAgICAgICAgYjogbm9kZUlkKGMsIHIgKyAxKSxcbiAgICAgICAgICBpc0Nyb3NzTGluazogdHJ1ZSxcbiAgICAgICAgICBjYXRhbHlzdDogJ2ZsZXhpYmxlJyxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiB7IG5vZGVzLCBib25kcyB9O1xuICB9XG5cbiAgLy8gJ2FybW9yJzogNSBhbGlnbmVkIEFyYW1pZC1MaW5rIGNoYWlucyB3aXRoIGRlbnNlIGNvdmFsZW50IGRpYWdvbmFsICsgdmVydGljYWwgY3Jvc3MtbGlua3NcbiAgZm9yIChsZXQgciA9IDA7IHIgPCBMT09NX1JPV1M7IHIrKykge1xuICAgIGZvciAobGV0IGMgPSAwOyBjIDwgTE9PTV9DT0xTOyBjKyspIHtcbiAgICAgIG5vZGVzLnB1c2goeyBpZDogbm9kZUlkKGMsIHIpLCBjb2w6IGMsIHJvdzogciwgdHlwZTogJ2FyYW1pZCcgfSk7XG4gICAgICBpZiAoYyA+IDApIHtcbiAgICAgICAgYm9uZHMucHVzaCh7IGE6IG5vZGVJZChjIC0gMSwgciksIGI6IG5vZGVJZChjLCByKSwgaXNDcm9zc0xpbms6IGZhbHNlIH0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuICBmb3IgKGxldCByID0gMDsgciA8IExPT01fUk9XUyAtIDE7IHIrKykge1xuICAgIGZvciAobGV0IGMgPSAxOyBjIDwgTE9PTV9DT0xTIC0gMTsgYysrKSB7XG4gICAgICBib25kcy5wdXNoKHtcbiAgICAgICAgYTogbm9kZUlkKGMsIHIpLFxuICAgICAgICBiOiBub2RlSWQoYywgciArIDEpLFxuICAgICAgICBpc0Nyb3NzTGluazogdHJ1ZSxcbiAgICAgICAgY2F0YWx5c3Q6ICdjb3ZhbGVudCcsXG4gICAgICB9KTtcbiAgICAgIGlmIChjICUgMiA9PT0gMSAmJiBjICsgMSA8IExPT01fQ09MUyAtIDEpIHtcbiAgICAgICAgYm9uZHMucHVzaCh7XG4gICAgICAgICAgYTogbm9kZUlkKGMsIHIpLFxuICAgICAgICAgIGI6IG5vZGVJZChjICsgMSwgciArIDEpLFxuICAgICAgICAgIGlzQ3Jvc3NMaW5rOiB0cnVlLFxuICAgICAgICAgIGNhdGFseXN0OiAnY292YWxlbnQnLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHsgbm9kZXMsIGJvbmRzIH07XG59XG4iLCAiaW1wb3J0IHsgQ0FUQUxZU1RTLCBMT09NX0NPTFMsIExPT01fUk9XUywgTU9OT01FUlMgfSBmcm9tICcuLi9kYXRhL2NoZW1pc3RyeSc7XG5pbXBvcnQgdHlwZSB7XG4gIENvbnRyYWN0U3BlYyxcbiAgQ3Jvc3NMaW5rVHlwZSxcbiAgTG9vbUJsdWVwcmludCxcbiAgTW9ub21lclR5cGUsXG4gIFRlc3RNZXRyaWNzLFxuICBUZXN0TW9kZSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNpbVBhcnRpY2xlIHtcbiAgaWQ6IHN0cmluZztcbiAgY29sOiBudW1iZXI7XG4gIHJvdzogbnVtYmVyO1xuICB0eXBlOiBNb25vbWVyVHlwZTtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHByZXZYOiBudW1iZXI7XG4gIHByZXZZOiBudW1iZXI7XG4gIGJhc2VYOiBudW1iZXI7XG4gIGJhc2VZOiBudW1iZXI7XG4gIHBpbm5lZExlZnQ6IGJvb2xlYW47XG4gIHBpbm5lZFJpZ2h0OiBib29sZWFuO1xuICBtYXNzOiBudW1iZXI7XG4gIHJlc3RpdHV0aW9uOiBudW1iZXI7XG4gIHN0cmFpbjogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFNpbUJvbmQge1xuICBhSWR4OiBudW1iZXI7XG4gIGJJZHg6IG51bWJlcjtcbiAgaXNDcm9zc0xpbms6IGJvb2xlYW47XG4gIGNhdGFseXN0PzogQ3Jvc3NMaW5rVHlwZTtcbiAgcmVzdExlbjogbnVtYmVyO1xuICBtYXhMZW46IG51bWJlcjtcbiAgc3RpZmZuZXNzOiBudW1iZXI7XG4gIHRlbnNpbGVTdHJlbmd0aDogbnVtYmVyO1xuICBicml0dGxlOiBib29sZWFuO1xuICBicm9rZW46IGJvb2xlYW47XG4gIHN0cmFpbjogbnVtYmVyOyAvLyAwLi4xK1xuICBjb2xvckhleDogbnVtYmVyO1xuICBub3RjaGVkOiBib29sZWFuO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEltcGFjdG9yQm9keSB7XG4gIGFjdGl2ZTogYm9vbGVhbjtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBtYXNzOiBudW1iZXI7XG4gIGJvdW5jZWQ6IGJvb2xlYW47XG4gIGNhdWdodDogYm9vbGVhbjtcbiAgZmFpbGVkOiBib29sZWFuO1xuICB0cmFpbDogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlciB9Pjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBTbmFwRXZlbnQge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgY29sb3JIZXg6IG51bWJlcjtcbiAgYnJpdHRsZTogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBCb3VuY2VFdmVudCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBpbnRlbnNpdHk6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBHcmlkVmVydGV4IHtcbiAgYmFzZVg6IG51bWJlcjtcbiAgYmFzZVk6IG51bWJlcjtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHN0cmVzczogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIENoYW1iZXJCb3VuZHMge1xuICBsZWZ0WDogbnVtYmVyO1xuICByaWdodFg6IG51bWJlcjtcbiAgdG9wWTogbnVtYmVyO1xuICBib3R0b21ZOiBudW1iZXI7XG4gIGxvb21MZWZ0WDogbnVtYmVyO1xuICBsb29tUmlnaHRYOiBudW1iZXI7XG4gIGxvb21Ub3BZOiBudW1iZXI7XG4gIGxvb21Cb3R0b21ZOiBudW1iZXI7XG4gIGNlbGxXOiBudW1iZXI7XG4gIGNlbGxIOiBudW1iZXI7XG59XG5cbmNvbnN0IEdSSURfQ09MUyA9IDI0O1xuY29uc3QgR1JJRF9ST1dTID0gMTQ7XG5cbmV4cG9ydCBjbGFzcyBQb2x5bWVyU2ltIHtcbiAgcHVibGljIHBhcnRpY2xlczogU2ltUGFydGljbGVbXSA9IFtdO1xuICBwdWJsaWMgYm9uZHM6IFNpbUJvbmRbXSA9IFtdO1xuICBwdWJsaWMgZ3JpZDogR3JpZFZlcnRleFtdW10gPSBbXTtcbiAgcHVibGljIGltcGFjdG9yOiBJbXBhY3RvckJvZHkgfCBudWxsID0gbnVsbDtcbiAgcHVibGljIGJvdW5kczogQ2hhbWJlckJvdW5kcztcblxuICBwdWJsaWMgbGVmdEphd1ggPSAwO1xuICBwdWJsaWMgcmlnaHRKYXdYID0gMDtcbiAgcHVibGljIGJhc2VSaWdodEphd1ggPSAwO1xuICBwdWJsaWMgYWN0aXZlTW9kZTogVGVzdE1vZGUgPSAncHVsbCc7XG4gIHB1YmxpYyBjb250cmFjdDogQ29udHJhY3RTcGVjIHwgbnVsbCA9IG51bGw7XG5cbiAgcHVibGljIHJ1bm5pbmcgPSBmYWxzZTtcbiAgcHVibGljIGZpbmlzaGVkID0gZmFsc2U7XG4gIHB1YmxpYyBvdmVyZHJpdmUgPSBmYWxzZTtcbiAgcHVibGljIG1hbnVhbFB1bGxPZmZzZXQgPSAwO1xuXG4gIHB1YmxpYyBtZXRyaWNzOiBUZXN0TWV0cmljcyA9IHtcbiAgICBzdHJlc3NOOiAwLFxuICAgIHBlYWtTdHJlc3NOOiAwLFxuICAgIHN0cmV0Y2hQY3Q6IDAsXG4gICAgcGVha1N0cmV0Y2hQY3Q6IDAsXG4gICAgaW50ZWdyaXR5UGN0OiAxMDAsXG4gICAgcGVha1N0cmFpbjogMCxcbiAgICBpbnRhY3RCb25kczogMCxcbiAgICB0b3RhbEJvbmRzOiAwLFxuICAgIGltcGFjdHNDYXVnaHQ6IDAsXG4gICAgaW1wYWN0c0Ryb3BwZWQ6IDAsXG4gICAgaW1wYWN0c1JlcXVpcmVkOiAwLFxuICAgIGVsYXBzZWRTZWM6IDAsXG4gICAgcHJvZ3Jlc3MwMTogMCxcbiAgICBiaW9SYXRpbzogMCxcbiAgfTtcblxuICBwdWJsaWMgcGVuZGluZ1NuYXBzOiBTbmFwRXZlbnRbXSA9IFtdO1xuICBwdWJsaWMgcGVuZGluZ0JvdW5jZXM6IEJvdW5jZUV2ZW50W10gPSBbXTtcbiAgcHVibGljIHRlYXJab25lWCA9IDA7XG4gIHB1YmxpYyB0ZWFyWm9uZVkgPSAwO1xuICBwdWJsaWMgdGVhclpvbmVTdHJlbmd0aCA9IDA7XG5cbiAgcHJpdmF0ZSBpbXBhY3RTcGF3blRpbWVyID0gMDtcbiAgcHJpdmF0ZSBwdWxsRHVyYXRpb25TZWMgPSA2LjU7XG5cbiAgY29uc3RydWN0b3IoYm91bmRzOiBDaGFtYmVyQm91bmRzKSB7XG4gICAgdGhpcy5ib3VuZHMgPSBib3VuZHM7XG4gICAgdGhpcy5sZWZ0SmF3WCA9IGJvdW5kcy5sb29tTGVmdFg7XG4gICAgdGhpcy5yaWdodEphd1ggPSBib3VuZHMubG9vbVJpZ2h0WDtcbiAgICB0aGlzLmJhc2VSaWdodEphd1ggPSBib3VuZHMubG9vbVJpZ2h0WDtcbiAgICB0aGlzLnJlYnVpbGRHcmlkKCk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlQm91bmRzKGJvdW5kczogQ2hhbWJlckJvdW5kcyk6IHZvaWQge1xuICAgIHRoaXMuYm91bmRzID0gYm91bmRzO1xuICAgIGlmICghdGhpcy5ydW5uaW5nKSB7XG4gICAgICB0aGlzLmxlZnRKYXdYID0gYm91bmRzLmxvb21MZWZ0WDtcbiAgICAgIHRoaXMucmlnaHRKYXdYID0gYm91bmRzLmxvb21SaWdodFg7XG4gICAgICB0aGlzLmJhc2VSaWdodEphd1ggPSBib3VuZHMubG9vbVJpZ2h0WDtcbiAgICB9XG4gICAgdGhpcy5yZWJ1aWxkR3JpZCgpO1xuICB9XG5cbiAgcHVibGljIHJlYnVpbGRHcmlkKCk6IHZvaWQge1xuICAgIHRoaXMuZ3JpZCA9IFtdO1xuICAgIGNvbnN0IHsgbGVmdFgsIHJpZ2h0WCwgdG9wWSwgYm90dG9tWSB9ID0gdGhpcy5ib3VuZHM7XG4gICAgY29uc3QgdyA9IHJpZ2h0WCAtIGxlZnRYO1xuICAgIGNvbnN0IGggPSBib3R0b21ZIC0gdG9wWTtcbiAgICBmb3IgKGxldCByID0gMDsgciA8PSBHUklEX1JPV1M7IHIrKykge1xuICAgICAgY29uc3Qgcm93OiBHcmlkVmVydGV4W10gPSBbXTtcbiAgICAgIGNvbnN0IHkgPSB0b3BZICsgKGggKiByKSAvIEdSSURfUk9XUztcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDw9IEdSSURfQ09MUzsgYysrKSB7XG4gICAgICAgIGNvbnN0IHggPSBsZWZ0WCArICh3ICogYykgLyBHUklEX0NPTFM7XG4gICAgICAgIHJvdy5wdXNoKHsgYmFzZVg6IHgsIGJhc2VZOiB5LCB4LCB5LCBzdHJlc3M6IDAgfSk7XG4gICAgICB9XG4gICAgICB0aGlzLmdyaWQucHVzaChyb3cpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBnZXROb2RlUG9zaXRpb24oY29sOiBudW1iZXIsIHJvdzogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICByZXR1cm4ge1xuICAgICAgeDogdGhpcy5ib3VuZHMubG9vbUxlZnRYICsgY29sICogdGhpcy5ib3VuZHMuY2VsbFcsXG4gICAgICB5OiB0aGlzLmJvdW5kcy5sb29tVG9wWSArIHJvdyAqIHRoaXMuYm91bmRzLmNlbGxILFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgc3RhcnRUZXN0KGJsdWVwcmludDogTG9vbUJsdWVwcmludCwgY29udHJhY3Q6IENvbnRyYWN0U3BlYywgbW9kZU92ZXJyaWRlPzogVGVzdE1vZGUpOiB2b2lkIHtcbiAgICB0aGlzLmNvbnRyYWN0ID0gY29udHJhY3Q7XG4gICAgdGhpcy5hY3RpdmVNb2RlID0gbW9kZU92ZXJyaWRlID8/IGNvbnRyYWN0Lm1vZGU7XG4gICAgdGhpcy5ydW5uaW5nID0gdHJ1ZTtcbiAgICB0aGlzLmZpbmlzaGVkID0gZmFsc2U7XG4gICAgdGhpcy5vdmVyZHJpdmUgPSBmYWxzZTtcbiAgICB0aGlzLm1hbnVhbFB1bGxPZmZzZXQgPSAwO1xuICAgIHRoaXMucGVuZGluZ1NuYXBzID0gW107XG4gICAgdGhpcy5wZW5kaW5nQm91bmNlcyA9IFtdO1xuICAgIHRoaXMuaW1wYWN0b3IgPSBudWxsO1xuICAgIHRoaXMuaW1wYWN0U3Bhd25UaW1lciA9IDAuMzU7XG5cbiAgICB0aGlzLmxlZnRKYXdYID0gdGhpcy5ib3VuZHMubG9vbUxlZnRYO1xuICAgIHRoaXMucmlnaHRKYXdYID0gdGhpcy5ib3VuZHMubG9vbVJpZ2h0WDtcbiAgICB0aGlzLmJhc2VSaWdodEphd1ggPSB0aGlzLmJvdW5kcy5sb29tUmlnaHRYO1xuXG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICBjb25zdCBpbmRleEJ5SWQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gICAgbGV0IGJpb0NvdW50ID0gMDtcbiAgICBmb3IgKGNvbnN0IG4gb2YgYmx1ZXByaW50Lm5vZGVzKSB7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLmdldE5vZGVQb3NpdGlvbihuLmNvbCwgbi5yb3cpO1xuICAgICAgY29uc3Qgc3BlYyA9IE1PTk9NRVJTW24udHlwZV07XG4gICAgICBpZiAoc3BlYy5pc05hdHVyYWwpIGJpb0NvdW50Kys7XG4gICAgICBjb25zdCBpZHggPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGg7XG4gICAgICBpbmRleEJ5SWQuc2V0KG4uaWQsIGlkeCk7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgaWQ6IG4uaWQsXG4gICAgICAgIGNvbDogbi5jb2wsXG4gICAgICAgIHJvdzogbi5yb3csXG4gICAgICAgIHR5cGU6IG4udHlwZSxcbiAgICAgICAgeDogcG9zLngsXG4gICAgICAgIHk6IHBvcy55LFxuICAgICAgICBwcmV2WDogcG9zLngsXG4gICAgICAgIHByZXZZOiBwb3MueSxcbiAgICAgICAgYmFzZVg6IHBvcy54LFxuICAgICAgICBiYXNlWTogcG9zLnksXG4gICAgICAgIHBpbm5lZExlZnQ6IG4uY29sID09PSAwLFxuICAgICAgICBwaW5uZWRSaWdodDogbi5jb2wgPT09IExPT01fQ09MUyAtIDEsXG4gICAgICAgIG1hc3M6IG4udHlwZSA9PT0gJ3RoZXJtbycgPyAxLjMgOiBuLnR5cGUgPT09ICdhcmFtaWQnID8gMS4xNSA6IDEuMCxcbiAgICAgICAgcmVzdGl0dXRpb246IHNwZWMucmVzdGl0dXRpb24sXG4gICAgICAgIHN0cmFpbjogMCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIENvdW50IGNyb3NzLWxpbmtzIHBlciBwYXJ0aWNsZSBzbyBoZWF2eSBjcm9zcy1saW5raW5nIHZpc2libHkgc3RpZmZlbnMgJiBzdHJlbmd0aGVucyB0aGVybW9zZXRzXG4gICAgY29uc3QgY3Jvc3NDb3VudCA9IG5ldyBBcnJheTxudW1iZXI+KHRoaXMucGFydGljbGVzLmxlbmd0aCkuZmlsbCgwKTtcbiAgICBmb3IgKGNvbnN0IGIgb2YgYmx1ZXByaW50LmJvbmRzKSB7XG4gICAgICBpZiAoYi5pc0Nyb3NzTGluaykge1xuICAgICAgICBjb25zdCBhaSA9IGluZGV4QnlJZC5nZXQoYi5hKTtcbiAgICAgICAgY29uc3QgYmkgPSBpbmRleEJ5SWQuZ2V0KGIuYik7XG4gICAgICAgIGlmIChhaSAhPT0gdW5kZWZpbmVkICYmIGJpICE9PSB1bmRlZmluZWQpIHtcbiAgICAgICAgICBjcm9zc0NvdW50W2FpXSsrO1xuICAgICAgICAgIGNyb3NzQ291bnRbYmldKys7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmJvbmRzID0gW107XG4gICAgY29uc3QgY2VudGVyQ29sID0gTWF0aC5mbG9vcihMT09NX0NPTFMgLyAyKTtcbiAgICBjb25zdCBjZW50ZXJSb3cgPSBNYXRoLmZsb29yKExPT01fUk9XUyAvIDIpO1xuXG4gICAgZm9yIChjb25zdCBiIG9mIGJsdWVwcmludC5ib25kcykge1xuICAgICAgY29uc3QgYWkgPSBpbmRleEJ5SWQuZ2V0KGIuYSk7XG4gICAgICBjb25zdCBiaSA9IGluZGV4QnlJZC5nZXQoYi5iKTtcbiAgICAgIGlmIChhaSA9PT0gdW5kZWZpbmVkIHx8IGJpID09PSB1bmRlZmluZWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgcGEgPSB0aGlzLnBhcnRpY2xlc1thaV07XG4gICAgICBjb25zdCBwYiA9IHRoaXMucGFydGljbGVzW2JpXTtcbiAgICAgIGNvbnN0IHNwZWNBID0gTU9OT01FUlNbcGEudHlwZV07XG4gICAgICBjb25zdCBzcGVjQiA9IE1PTk9NRVJTW3BiLnR5cGVdO1xuICAgICAgY29uc3QgZHggPSBwYi54IC0gcGEueDtcbiAgICAgIGNvbnN0IGR5ID0gcGIueSAtIHBhLnk7XG4gICAgICBjb25zdCByZXN0TGVuID0gTWF0aC5tYXgoOCwgTWF0aC5oeXBvdChkeCwgZHkpKTtcblxuICAgICAgbGV0IHN0aWZmbmVzcyA9IChzcGVjQS5zdGlmZm5lc3MgKyBzcGVjQi5zdGlmZm5lc3MpICogMC41O1xuICAgICAgbGV0IG1heFN0cmV0Y2ggPSAoc3BlY0EubWF4U3RyZXRjaCArIHNwZWNCLm1heFN0cmV0Y2gpICogMC41O1xuICAgICAgbGV0IHRlbnNpbGVTdHJlbmd0aCA9IChzcGVjQS50ZW5zaWxlU3RyZW5ndGggKyBzcGVjQi50ZW5zaWxlU3RyZW5ndGgpICogMC41O1xuICAgICAgbGV0IGJyaXR0bGUgPSBzcGVjQS5icml0dGxlIHx8IHNwZWNCLmJyaXR0bGU7XG4gICAgICBsZXQgY29sb3JIZXggPSBzcGVjQS5jb2xvckhleDtcblxuICAgICAgLy8gQ3Jvc3MtbGluayBuZXR3b3JrIGVmZmVjdDogYWRqYWNlbnQgY3Jvc3MtbGlua3Mgc3RpZmZlbiBhbmQgcmVpbmZvcmNlIGNoYWluc1xuICAgICAgY29uc3QgYXZnQ3Jvc3MgPSAoY3Jvc3NDb3VudFthaV0gKyBjcm9zc0NvdW50W2JpXSkgKiAwLjU7XG4gICAgICBpZiAoYXZnQ3Jvc3MgPiAwKSB7XG4gICAgICAgIHN0aWZmbmVzcyA9IE1hdGgubWluKDAuOTgsIHN0aWZmbmVzcyArIGF2Z0Nyb3NzICogMC4wNTUpO1xuICAgICAgICB0ZW5zaWxlU3RyZW5ndGggKz0gYXZnQ3Jvc3MgKiA0LjU7XG4gICAgICAgIG1heFN0cmV0Y2ggPSBNYXRoLm1heCgxLjE0LCBtYXhTdHJldGNoIC0gYXZnQ3Jvc3MgKiAwLjA2KTtcbiAgICAgIH1cblxuICAgICAgaWYgKGIuaXNDcm9zc0xpbmspIHtcbiAgICAgICAgY29uc3QgY2F0ID0gQ0FUQUxZU1RTW2IuY2F0YWx5c3QgPz8gJ2ZsZXhpYmxlJ107XG4gICAgICAgIHN0aWZmbmVzcyA9IE1hdGgubWluKDAuOTgsIHN0aWZmbmVzcyAqIGNhdC5zdGlmZm5lc3NNdWwpO1xuICAgICAgICBtYXhTdHJldGNoID0gTWF0aC5tYXgoMS4xNSwgbWF4U3RyZXRjaCAqIGNhdC5zdHJldGNoTXVsKTtcbiAgICAgICAgdGVuc2lsZVN0cmVuZ3RoICs9IGNhdC5zdHJlbmd0aEJvbnVzO1xuICAgICAgICBjb2xvckhleCA9IGNhdC5jb2xvckhleDtcbiAgICAgICAgaWYgKGIuY2F0YWx5c3QgPT09ICdsYXR0aWNlJykge1xuICAgICAgICAgIGJyaXR0bGUgPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFRlYXItbm90Y2ggY2hhbGxlbmdlOiBjZW50ZXItdG9wIGhvcml6b250YWwgYm9uZCBzdGFydHMgd2Vha2VuZWQvbm90Y2hlZCB0byBjb25jZW50cmF0ZSB0ZWFyIHN0cmVzc1xuICAgICAgbGV0IG5vdGNoZWQgPSBmYWxzZTtcbiAgICAgIGlmIChcbiAgICAgICAgKHRoaXMuYWN0aXZlTW9kZSA9PT0gJ3RlYXInIHx8IGNvbnRyYWN0LnRlYXJOb3RjaCkgJiZcbiAgICAgICAgIWIuaXNDcm9zc0xpbmsgJiZcbiAgICAgICAgKChwYS5yb3cgPT09IGNlbnRlclJvdyAmJiAocGEuY29sID09PSBjZW50ZXJDb2wgfHwgcGIuY29sID09PSBjZW50ZXJDb2wpKSB8fFxuICAgICAgICAgIChwYS5yb3cgPT09IGNlbnRlclJvdyAtIDEgJiYgKHBhLmNvbCA9PT0gY2VudGVyQ29sIHx8IHBiLmNvbCA9PT0gY2VudGVyQ29sKSkpXG4gICAgICApIHtcbiAgICAgICAgbm90Y2hlZCA9IHRydWU7XG4gICAgICAgIG1heFN0cmV0Y2ggPSBNYXRoLm1heCgxLjEyLCBtYXhTdHJldGNoICogMC44NCk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuYm9uZHMucHVzaCh7XG4gICAgICAgIGFJZHg6IGFpLFxuICAgICAgICBiSWR4OiBiaSxcbiAgICAgICAgaXNDcm9zc0xpbms6IGIuaXNDcm9zc0xpbmssXG4gICAgICAgIGNhdGFseXN0OiBiLmNhdGFseXN0LFxuICAgICAgICByZXN0TGVuLFxuICAgICAgICBtYXhMZW46IHJlc3RMZW4gKiBtYXhTdHJldGNoLFxuICAgICAgICBzdGlmZm5lc3MsXG4gICAgICAgIHRlbnNpbGVTdHJlbmd0aCxcbiAgICAgICAgYnJpdHRsZSxcbiAgICAgICAgYnJva2VuOiBmYWxzZSxcbiAgICAgICAgc3RyYWluOiAwLFxuICAgICAgICBjb2xvckhleCxcbiAgICAgICAgbm90Y2hlZCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMubWV0cmljcyA9IHtcbiAgICAgIHN0cmVzc046IDAsXG4gICAgICBwZWFrU3RyZXNzTjogMCxcbiAgICAgIHN0cmV0Y2hQY3Q6IDAsXG4gICAgICBwZWFrU3RyZXRjaFBjdDogMCxcbiAgICAgIGludGVncml0eVBjdDogMTAwLFxuICAgICAgcGVha1N0cmFpbjogMCxcbiAgICAgIGludGFjdEJvbmRzOiB0aGlzLmJvbmRzLmxlbmd0aCxcbiAgICAgIHRvdGFsQm9uZHM6IHRoaXMuYm9uZHMubGVuZ3RoLFxuICAgICAgaW1wYWN0c0NhdWdodDogMCxcbiAgICAgIGltcGFjdHNEcm9wcGVkOiAwLFxuICAgICAgaW1wYWN0c1JlcXVpcmVkOiBjb250cmFjdC5pbXBhY3RDb3VudCB8fCAzLFxuICAgICAgZWxhcHNlZFNlYzogMCxcbiAgICAgIHByb2dyZXNzMDE6IDAsXG4gICAgICBiaW9SYXRpbzogdGhpcy5wYXJ0aWNsZXMubGVuZ3RoID4gMCA/IGJpb0NvdW50IC8gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIDogMCxcbiAgICB9O1xuXG4gICAgdGhpcy50ZWFyWm9uZVggPSAodGhpcy5ib3VuZHMubG9vbUxlZnRYICsgdGhpcy5ib3VuZHMubG9vbVJpZ2h0WCkgKiAwLjU7XG4gICAgdGhpcy50ZWFyWm9uZVkgPSAodGhpcy5ib3VuZHMubG9vbVRvcFkgKyB0aGlzLmJvdW5kcy5sb29tQm90dG9tWSkgKiAwLjU7XG4gICAgdGhpcy50ZWFyWm9uZVN0cmVuZ3RoID0gMDtcbiAgfVxuXG4gIHB1YmxpYyBzdG9wVGVzdCgpOiB2b2lkIHtcbiAgICB0aGlzLnJ1bm5pbmcgPSBmYWxzZTtcbiAgICB0aGlzLmZpbmlzaGVkID0gZmFsc2U7XG4gICAgdGhpcy5pbXBhY3RvciA9IG51bGw7XG4gICAgdGhpcy5sZWZ0SmF3WCA9IHRoaXMuYm91bmRzLmxvb21MZWZ0WDtcbiAgICB0aGlzLnJpZ2h0SmF3WCA9IHRoaXMuYm91bmRzLmxvb21SaWdodFg7XG4gICAgdGhpcy50ZWFyWm9uZVN0cmVuZ3RoID0gMDtcbiAgICB0aGlzLnJlYnVpbGRHcmlkKCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnJ1bm5pbmcgfHwgdGhpcy5maW5pc2hlZCkge1xuICAgICAgdGhpcy5yZWxheEdyaWQoZHQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKGR0LCAwLjAzMyk7XG4gICAgdGhpcy5tZXRyaWNzLmVsYXBzZWRTZWMgKz0gY2xhbXBlZER0O1xuXG4gICAgaWYgKHRoaXMuYWN0aXZlTW9kZSA9PT0gJ3B1bGwnIHx8IHRoaXMuYWN0aXZlTW9kZSA9PT0gJ3RlYXInKSB7XG4gICAgICB0aGlzLnN0ZXBQdWxsTW9kZShjbGFtcGVkRHQpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0ZXBJbXBhY3RNb2RlKGNsYW1wZWREdCk7XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVXYXJwaW5nR3JpZChjbGFtcGVkRHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwUHVsbE1vZGUoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNvbnRyYWN0ID0gdGhpcy5jb250cmFjdDtcbiAgICBjb25zdCBsb29tVyA9IE1hdGgubWF4KDEwMCwgdGhpcy5ib3VuZHMubG9vbVJpZ2h0WCAtIHRoaXMuYm91bmRzLmxvb21MZWZ0WCk7XG4gICAgY29uc3QgbWF4UHVsbERpc3QgPSBsb29tVyAqIChjb250cmFjdD8ucHVsbE1heERpc3RSYXRpbyA/PyAwLjUyKTtcbiAgICBjb25zdCBwcm9ncmVzcyA9IE1hdGgubWluKDEsIHRoaXMubWV0cmljcy5lbGFwc2VkU2VjIC8gdGhpcy5wdWxsRHVyYXRpb25TZWMpO1xuICAgIHRoaXMubWV0cmljcy5wcm9ncmVzczAxID0gcHJvZ3Jlc3M7XG5cbiAgICAvLyBTbW9vdGhseSByYW1wIHJpZ2h0IGphdyBvdXR3YXJkOyBvdmVyZHJpdmUgYWNjZWxlcmF0ZXMgcHVsbCB0byB0ZXN0IGZhaWx1cmUgbGltaXRcbiAgICBjb25zdCBlYXNlID0gcHJvZ3Jlc3MgPCAwLjg1ID8gcHJvZ3Jlc3MgLyAwLjg1IDogMS4wO1xuICAgIGlmICh0aGlzLm92ZXJkcml2ZSkge1xuICAgICAgdGhpcy5tYW51YWxQdWxsT2Zmc2V0ICs9IGxvb21XICogMC4yNCAqIGR0O1xuICAgIH1cbiAgICBjb25zdCB0YXJnZXRPZmZzZXQgPSBNYXRoLm1pbihsb29tVyAqIDAuOTIsIGVhc2UgKiBtYXhQdWxsRGlzdCArIHRoaXMubWFudWFsUHVsbE9mZnNldCk7XG4gICAgdGhpcy5yaWdodEphd1ggPSB0aGlzLmJhc2VSaWdodEphd1ggKyB0YXJnZXRPZmZzZXQ7XG5cbiAgICBjb25zdCBzdWJzdGVwcyA9IDg7XG4gICAgY29uc3Qgc3ViRHQgPSBkdCAvIHN1YnN0ZXBzO1xuICAgIGZvciAobGV0IHMgPSAwOyBzIDwgc3Vic3RlcHM7IHMrKykge1xuICAgICAgdGhpcy5pbnRlZ3JhdGVQYXJ0aWNsZXMoc3ViRHQsIDApO1xuICAgICAgdGhpcy5zb2x2ZUJvbmRzKHRydWUpO1xuICAgIH1cblxuICAgIHRoaXMuY29tcHV0ZU1ldHJpY3MoKTtcblxuICAgIC8vIENoZWNrIGZpbmlzaCBjb25kaXRpb25zXG4gICAgaWYgKCFjb250cmFjdD8uaXNTYW5kYm94KSB7XG4gICAgICBpZiAodGhpcy5tZXRyaWNzLmludGFjdEJvbmRzID09PSAwIHx8IHRoaXMubWV0cmljcy5pbnRlZ3JpdHlQY3QgPCAxNSkge1xuICAgICAgICB0aGlzLmZpbmlzaGVkID0gdHJ1ZTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5tZXRyaWNzLmVsYXBzZWRTZWMgPj0gdGhpcy5wdWxsRHVyYXRpb25TZWMgJiYgIXRoaXMub3ZlcmRyaXZlKSB7XG4gICAgICAgIHRoaXMuZmluaXNoZWQgPSB0cnVlO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5tZXRyaWNzLmludGFjdEJvbmRzID09PSAwKSB7XG4gICAgICB0aGlzLmZpbmlzaGVkID0gdHJ1ZTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0ZXBJbXBhY3RNb2RlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjb250cmFjdCA9IHRoaXMuY29udHJhY3Q7XG4gICAgY29uc3QgcmVxdWlyZWQgPSBjb250cmFjdD8uaW1wYWN0Q291bnQgPz8gMztcbiAgICB0aGlzLm1ldHJpY3MuaW1wYWN0c1JlcXVpcmVkID0gcmVxdWlyZWQ7XG4gICAgdGhpcy5tZXRyaWNzLnByb2dyZXNzMDEgPSBNYXRoLm1pbigxLCB0aGlzLm1ldHJpY3MuaW1wYWN0c0Ryb3BwZWQgLyBNYXRoLm1heCgxLCByZXF1aXJlZCkpO1xuXG4gICAgLy8gU3Bhd24gbmV4dCBpbXBhY3RvciB3aGVuIHJlYWR5XG4gICAgaWYgKCF0aGlzLmltcGFjdG9yICYmIHRoaXMubWV0cmljcy5pbXBhY3RzRHJvcHBlZCA8IHJlcXVpcmVkKSB7XG4gICAgICB0aGlzLmltcGFjdFNwYXduVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5pbXBhY3RTcGF3blRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5zcGF3bkltcGFjdG9yKGNvbnRyYWN0Py5pbXBhY3RNYXNzID8/IDEuMCwgY29udHJhY3Q/LmltcGFjdFNwZWVkID8/IDM5MCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3Qgc3Vic3RlcHMgPSA4O1xuICAgIGNvbnN0IHN1YkR0ID0gZHQgLyBzdWJzdGVwcztcbiAgICBjb25zdCBncmF2aXR5ID0gNDYwO1xuXG4gICAgZm9yIChsZXQgcyA9IDA7IHMgPCBzdWJzdGVwczsgcysrKSB7XG4gICAgICB0aGlzLmludGVncmF0ZVBhcnRpY2xlcyhzdWJEdCwgNDUpO1xuICAgICAgdGhpcy5zb2x2ZUJvbmRzKGZhbHNlKTtcbiAgICAgIGlmICh0aGlzLmltcGFjdG9yICYmIHRoaXMuaW1wYWN0b3IuYWN0aXZlKSB7XG4gICAgICAgIHRoaXMuc3RlcEltcGFjdG9yU3Vic3RlcChzdWJEdCwgZ3Jhdml0eSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUmVjb3JkIGltcGFjdG9yIHRyYWlsXG4gICAgaWYgKHRoaXMuaW1wYWN0b3IgJiYgdGhpcy5pbXBhY3Rvci5hY3RpdmUpIHtcbiAgICAgIHRoaXMuaW1wYWN0b3IudHJhaWwucHVzaCh7IHg6IHRoaXMuaW1wYWN0b3IueCwgeTogdGhpcy5pbXBhY3Rvci55IH0pO1xuICAgICAgaWYgKHRoaXMuaW1wYWN0b3IudHJhaWwubGVuZ3RoID4gMTQpIHtcbiAgICAgICAgdGhpcy5pbXBhY3Rvci50cmFpbC5zaGlmdCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuY29tcHV0ZU1ldHJpY3MoKTtcblxuICAgIC8vIENoZWNrIGZpbmlzaCBjb25kaXRpb25zXG4gICAgaWYgKCFjb250cmFjdD8uaXNTYW5kYm94KSB7XG4gICAgICBpZiAoXG4gICAgICAgICh0aGlzLm1ldHJpY3MuaW1wYWN0c0Ryb3BwZWQgPj0gcmVxdWlyZWQgJiYgIXRoaXMuaW1wYWN0b3IpIHx8XG4gICAgICAgIHRoaXMubWV0cmljcy5pbnRhY3RCb25kcyA9PT0gMFxuICAgICAgKSB7XG4gICAgICAgIHRoaXMuZmluaXNoZWQgPSB0cnVlO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5tZXRyaWNzLmltcGFjdHNEcm9wcGVkID49IHJlcXVpcmVkICYmICF0aGlzLmltcGFjdG9yKSB7XG4gICAgICB0aGlzLmZpbmlzaGVkID0gdHJ1ZTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduSW1wYWN0b3IobWFzczogbnVtYmVyLCBpbml0aWFsU3BlZWQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNlbnRlclggPSAodGhpcy5ib3VuZHMubG9vbUxlZnRYICsgdGhpcy5ib3VuZHMubG9vbVJpZ2h0WCkgKiAwLjU7XG4gICAgY29uc3Qgaml0dGVyID0gKHRoaXMubWV0cmljcy5pbXBhY3RzRHJvcHBlZCAlIDIgPT09IDAgPyAtMSA6IDEpICogdGhpcy5ib3VuZHMuY2VsbFcgKiAwLjQ1O1xuICAgIGNvbnN0IHggPSB0aGlzLm1ldHJpY3MuaW1wYWN0c0Ryb3BwZWQgPT09IDAgPyBjZW50ZXJYIDogY2VudGVyWCArIGppdHRlcjtcbiAgICBjb25zdCB5ID0gdGhpcy5ib3VuZHMudG9wWSArIDI2O1xuICAgIGNvbnN0IHJhZGl1cyA9IE1hdGgubWF4KDE4LCBNYXRoLm1pbigyOCwgdGhpcy5ib3VuZHMuY2VsbEggKiAwLjQyKSk7XG5cbiAgICB0aGlzLmltcGFjdG9yID0ge1xuICAgICAgYWN0aXZlOiB0cnVlLFxuICAgICAgeCxcbiAgICAgIHksXG4gICAgICB2eDogMCxcbiAgICAgIHZ5OiBpbml0aWFsU3BlZWQgKiAwLjcyLFxuICAgICAgcmFkaXVzLFxuICAgICAgbWFzcyxcbiAgICAgIGJvdW5jZWQ6IGZhbHNlLFxuICAgICAgY2F1Z2h0OiBmYWxzZSxcbiAgICAgIGZhaWxlZDogZmFsc2UsXG4gICAgICB0cmFpbDogW10sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcEltcGFjdG9yU3Vic3RlcChkdDogbnVtYmVyLCBncmF2aXR5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBpbXAgPSB0aGlzLmltcGFjdG9yO1xuICAgIGlmICghaW1wIHx8ICFpbXAuYWN0aXZlKSByZXR1cm47XG5cbiAgICBpbXAudnkgKz0gZ3Jhdml0eSAqIGR0O1xuICAgIGltcC54ICs9IGltcC52eCAqIGR0O1xuICAgIGltcC55ICs9IGltcC52eSAqIGR0O1xuXG4gICAgLy8gQ29sbGlkZSB3aXRoIHBhcnRpY2xlc1xuICAgIGxldCBoaXQgPSBmYWxzZTtcbiAgICBsZXQgYXZnUmVzdGl0dXRpb24gPSAwLjY7XG4gICAgbGV0IGhpdENvdW50ID0gMDtcblxuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhcnRpY2xlcykge1xuICAgICAgY29uc3QgZHggPSBpbXAueCAtIHAueDtcbiAgICAgIGNvbnN0IGR5ID0gaW1wLnkgLSBwLnk7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgY29uc3QgbWluRGlzdCA9IGltcC5yYWRpdXMgKyAxNDtcbiAgICAgIGlmIChkaXN0IDwgbWluRGlzdCAmJiBkaXN0ID4gMC4wMDEpIHtcbiAgICAgICAgY29uc3QgbnggPSBkeCAvIGRpc3Q7XG4gICAgICAgIGNvbnN0IG55ID0gZHkgLyBkaXN0O1xuICAgICAgICBjb25zdCBvdmVybGFwID0gbWluRGlzdCAtIGRpc3Q7XG5cbiAgICAgICAgaWYgKCFwLnBpbm5lZExlZnQgJiYgIXAucGlubmVkUmlnaHQpIHtcbiAgICAgICAgICBwLnggLT0gbnggKiBvdmVybGFwICogMC42MjtcbiAgICAgICAgICBwLnkgLT0gbnkgKiBvdmVybGFwICogMC42MjtcbiAgICAgICAgICAvLyBJbXBhcnQgZG93bndhcmQvb3V0d2FyZCBpbXB1bHNlIHRvIHBvbHltZXIgbm9kZVxuICAgICAgICAgIHAucHJldlggKz0gbnggKiBpbXAubWFzcyAqIDAuODU7XG4gICAgICAgICAgcC5wcmV2WSAtPSBNYXRoLm1heCgwLCBpbXAudnkgKiBkdCkgKiBpbXAubWFzcyAqIDAuNDg7XG4gICAgICAgIH1cbiAgICAgICAgaW1wLnggKz0gbnggKiBvdmVybGFwICogMC4zODtcbiAgICAgICAgaW1wLnkgKz0gbnkgKiBvdmVybGFwICogMC4zODtcblxuICAgICAgICBoaXQgPSB0cnVlO1xuICAgICAgICBhdmdSZXN0aXR1dGlvbiArPSBwLnJlc3RpdHV0aW9uO1xuICAgICAgICBoaXRDb3VudCsrO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENvbGxpZGUgd2l0aCBpbnRhY3QgYm9uZHMgKHByZXZlbnRzIGltcGFjdG9yIHNsaXBwaW5nIGJldHdlZW4gdHdvIGJlYWRzISlcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5ib25kcykge1xuICAgICAgaWYgKGIuYnJva2VuKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHBhID0gdGhpcy5wYXJ0aWNsZXNbYi5hSWR4XTtcbiAgICAgIGNvbnN0IHBiID0gdGhpcy5wYXJ0aWNsZXNbYi5iSWR4XTtcbiAgICAgIGNvbnN0IGFieCA9IHBiLnggLSBwYS54O1xuICAgICAgY29uc3QgYWJ5ID0gcGIueSAtIHBhLnk7XG4gICAgICBjb25zdCBhYkxlblNxID0gYWJ4ICogYWJ4ICsgYWJ5ICogYWJ5O1xuICAgICAgaWYgKGFiTGVuU3EgPCAxKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCAoKGltcC54IC0gcGEueCkgKiBhYnggKyAoaW1wLnkgLSBwYS55KSAqIGFieSkgLyBhYkxlblNxKSk7XG4gICAgICBjb25zdCBjeCA9IHBhLnggKyBhYnggKiB0O1xuICAgICAgY29uc3QgY3kgPSBwYS55ICsgYWJ5ICogdDtcbiAgICAgIGNvbnN0IGR4ID0gaW1wLnggLSBjeDtcbiAgICAgIGNvbnN0IGR5ID0gaW1wLnkgLSBjeTtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgICBjb25zdCBtaW5EaXN0ID0gaW1wLnJhZGl1cyArIDU7XG4gICAgICBpZiAoZGlzdCA8IG1pbkRpc3QgJiYgZGlzdCA+IDAuMDAxKSB7XG4gICAgICAgIGNvbnN0IG54ID0gZHggLyBkaXN0O1xuICAgICAgICBjb25zdCBueSA9IGR5IC8gZGlzdDtcbiAgICAgICAgY29uc3Qgb3ZlcmxhcCA9IG1pbkRpc3QgLSBkaXN0O1xuXG4gICAgICAgIGlmICghcGEucGlubmVkTGVmdCAmJiAhcGEucGlubmVkUmlnaHQpIHtcbiAgICAgICAgICBwYS54IC09IG54ICogb3ZlcmxhcCAqICgxIC0gdCkgKiAwLjY1O1xuICAgICAgICAgIHBhLnkgLT0gbnkgKiBvdmVybGFwICogKDEgLSB0KSAqIDAuNjU7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKCFwYi5waW5uZWRMZWZ0ICYmICFwYi5waW5uZWRSaWdodCkge1xuICAgICAgICAgIHBiLnggLT0gbnggKiBvdmVybGFwICogdCAqIDAuNjU7XG4gICAgICAgICAgcGIueSAtPSBueSAqIG92ZXJsYXAgKiB0ICogMC42NTtcbiAgICAgICAgfVxuICAgICAgICBpbXAueCArPSBueCAqIG92ZXJsYXAgKiAwLjM1O1xuICAgICAgICBpbXAueSArPSBueSAqIG92ZXJsYXAgKiAwLjM1O1xuXG4gICAgICAgIC8vIFN0cmVzcyB0aGUgaW1wYWN0ZWQgYm9uZFxuICAgICAgICBiLnN0cmFpbiA9IE1hdGgubWluKDEuMiwgYi5zdHJhaW4gKyAwLjAzICogaW1wLm1hc3MpO1xuICAgICAgICBoaXQgPSB0cnVlO1xuICAgICAgICBhdmdSZXN0aXR1dGlvbiArPSAocGEucmVzdGl0dXRpb24gKyBwYi5yZXN0aXR1dGlvbikgKiAwLjU7XG4gICAgICAgIGhpdENvdW50Kys7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKGhpdCAmJiBpbXAudnkgPiAzNSkge1xuICAgICAgY29uc3QgcmVzdCA9IGhpdENvdW50ID4gMCA/IGF2Z1Jlc3RpdHV0aW9uIC8gaGl0Q291bnQgOiAwLjY1O1xuICAgICAgY29uc3QgaW1wYWN0SW50ZW5zaXR5ID0gTWF0aC5taW4oMSwgaW1wLnZ5IC8gNDgwKTtcbiAgICAgIGltcC52eSA9IC1pbXAudnkgKiAoMC40MiArIHJlc3QgKiAwLjQ2KTtcbiAgICAgIGltcC52eCArPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA0MDtcbiAgICAgIGlmICghaW1wLmJvdW5jZWQpIHtcbiAgICAgICAgaW1wLmJvdW5jZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLnBlbmRpbmdCb3VuY2VzLnB1c2goeyB4OiBpbXAueCwgeTogaW1wLnksIGludGVuc2l0eTogaW1wYWN0SW50ZW5zaXR5IH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoZWNrIGlmIGNhdWdodCAmIHJlYm91bmRlZCB1cHdhcmQgY2xlYW5seVxuICAgIGlmIChpbXAuYm91bmNlZCAmJiBpbXAudnkgPCAtNDAgJiYgaW1wLnkgPCB0aGlzLmJvdW5kcy5sb29tVG9wWSArIHRoaXMuYm91bmRzLmNlbGxIICogMC41KSB7XG4gICAgICBpbXAuYWN0aXZlID0gZmFsc2U7XG4gICAgICBpbXAuY2F1Z2h0ID0gdHJ1ZTtcbiAgICAgIHRoaXMubWV0cmljcy5pbXBhY3RzQ2F1Z2h0Kys7XG4gICAgICB0aGlzLm1ldHJpY3MuaW1wYWN0c0Ryb3BwZWQrKztcbiAgICAgIHRoaXMuaW1wYWN0b3IgPSBudWxsO1xuICAgICAgdGhpcy5pbXBhY3RTcGF3blRpbWVyID0gMC40NTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBpZiBzZXR0bGVkIHNhZmVseSBvbiB0b3Agb2YgdGhlIHBvbHltZXIgbWVtYnJhbmVcbiAgICBpZiAoaW1wLmJvdW5jZWQgJiYgTWF0aC5hYnMoaW1wLnZ5KSA8IDI4ICYmIGltcC55IDwgdGhpcy5ib3VuZHMubG9vbUJvdHRvbVkgKyAyNCkge1xuICAgICAgaW1wLmFjdGl2ZSA9IGZhbHNlO1xuICAgICAgaW1wLmNhdWdodCA9IHRydWU7XG4gICAgICB0aGlzLm1ldHJpY3MuaW1wYWN0c0NhdWdodCsrO1xuICAgICAgdGhpcy5tZXRyaWNzLmltcGFjdHNEcm9wcGVkKys7XG4gICAgICB0aGlzLmltcGFjdG9yID0gbnVsbDtcbiAgICAgIHRoaXMuaW1wYWN0U3Bhd25UaW1lciA9IDAuNDU7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgcHVuY2hlZCB0aHJvdWdoIHRoZSBib3R0b20hXG4gICAgaWYgKGltcC55ID4gdGhpcy5ib3VuZHMuYm90dG9tWSAtIDEyKSB7XG4gICAgICBpbXAuYWN0aXZlID0gZmFsc2U7XG4gICAgICBpbXAuZmFpbGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWV0cmljcy5pbXBhY3RzRHJvcHBlZCsrO1xuICAgICAgdGhpcy5pbXBhY3RvciA9IG51bGw7XG4gICAgICB0aGlzLmltcGFjdFNwYXduVGltZXIgPSAwLjU1O1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaW50ZWdyYXRlUGFydGljbGVzKGR0OiBudW1iZXIsIGdyYXZpdHlZOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkYW1waW5nID0gMC45NjU7XG4gICAgY29uc3QgamF3RGVsdGEgPSB0aGlzLnJpZ2h0SmF3WCAtIHRoaXMuYmFzZVJpZ2h0SmF3WDtcblxuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhcnRpY2xlcykge1xuICAgICAgcC5zdHJhaW4gPSAwO1xuICAgICAgaWYgKHAucGlubmVkTGVmdCkge1xuICAgICAgICBwLnggPSB0aGlzLmxlZnRKYXdYO1xuICAgICAgICBwLnkgPSBwLmJhc2VZO1xuICAgICAgICBwLnByZXZYID0gcC54O1xuICAgICAgICBwLnByZXZZID0gcC55O1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGlmIChwLnBpbm5lZFJpZ2h0KSB7XG4gICAgICAgIHAueCA9IHRoaXMuYmFzZVJpZ2h0SmF3WCArIGphd0RlbHRhO1xuICAgICAgICBwLnkgPSBwLmJhc2VZO1xuICAgICAgICBwLnByZXZYID0gcC54O1xuICAgICAgICBwLnByZXZZID0gcC55O1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgdnggPSAocC54IC0gcC5wcmV2WCkgKiBkYW1waW5nO1xuICAgICAgY29uc3QgdnkgPSAocC55IC0gcC5wcmV2WSkgKiBkYW1waW5nO1xuICAgICAgcC5wcmV2WCA9IHAueDtcbiAgICAgIHAucHJldlkgPSBwLnk7XG4gICAgICBwLnggKz0gdng7XG4gICAgICBwLnkgKz0gdnkgKyBncmF2aXR5WSAqIGR0ICogZHQ7XG5cbiAgICAgIC8vIEtlZXAgaW5zaWRlIGNoYW1iZXJcbiAgICAgIHAueCA9IE1hdGgubWF4KHRoaXMuYm91bmRzLmxlZnRYICsgMTAsIE1hdGgubWluKHRoaXMuYm91bmRzLnJpZ2h0WCAtIDEwLCBwLngpKTtcbiAgICAgIHAueSA9IE1hdGgubWF4KHRoaXMuYm91bmRzLnRvcFkgKyAxMCwgTWF0aC5taW4odGhpcy5ib3VuZHMuYm90dG9tWSAtIDEwLCBwLnkpKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNvbHZlQm9uZHMoYWxsb3dUZWFyU25hcDogYm9vbGVhbik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5ib25kcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgYiA9IHRoaXMuYm9uZHNbaV07XG4gICAgICBpZiAoYi5icm9rZW4pIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBwYSA9IHRoaXMucGFydGljbGVzW2IuYUlkeF07XG4gICAgICBjb25zdCBwYiA9IHRoaXMucGFydGljbGVzW2IuYklkeF07XG4gICAgICBjb25zdCBkeCA9IHBiLnggLSBwYS54O1xuICAgICAgY29uc3QgZHkgPSBwYi55IC0gcGEueTtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSkgfHwgMC4wMDAxO1xuXG4gICAgICBjb25zdCBzdHJldGNoUmFuZ2UgPSBNYXRoLm1heCg0LCBiLm1heExlbiAtIGIucmVzdExlbik7XG4gICAgICBjb25zdCBzdHJhaW4gPSBNYXRoLm1heCgwLCAoZGlzdCAtIGIucmVzdExlbikgLyBzdHJldGNoUmFuZ2UpO1xuICAgICAgYi5zdHJhaW4gPSBzdHJhaW47XG4gICAgICBwYS5zdHJhaW4gPSBNYXRoLm1heChwYS5zdHJhaW4sIHN0cmFpbik7XG4gICAgICBwYi5zdHJhaW4gPSBNYXRoLm1heChwYi5zdHJhaW4sIHN0cmFpbik7XG5cbiAgICAgIC8vIFNuYXAgY29uZGl0aW9uXG4gICAgICBjb25zdCBzbmFwTGltaXQgPSBhbGxvd1RlYXJTbmFwID8gMS4wIDogMS4xODtcbiAgICAgIGlmIChzdHJhaW4gPj0gc25hcExpbWl0KSB7XG4gICAgICAgIGIuYnJva2VuID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5wZW5kaW5nU25hcHMucHVzaCh7XG4gICAgICAgICAgeDogKHBhLnggKyBwYi54KSAqIDAuNSxcbiAgICAgICAgICB5OiAocGEueSArIHBiLnkpICogMC41LFxuICAgICAgICAgIGNvbG9ySGV4OiBiLmNvbG9ySGV4LFxuICAgICAgICAgIGJyaXR0bGU6IGIuYnJpdHRsZSxcbiAgICAgICAgfSk7XG5cbiAgICAgICAgLy8gQnJpdHRsZSB0aGVybW9zZXQgc2hhdHRlcjogdHJhbnNmZXJzIHNob2NrIGltcHVsc2UgdG8gbmVhcmJ5IGJvbmRzXG4gICAgICAgIGlmIChiLmJyaXR0bGUpIHtcbiAgICAgICAgICBjb25zdCBtaWRYID0gKHBhLnggKyBwYi54KSAqIDAuNTtcbiAgICAgICAgICBjb25zdCBtaWRZID0gKHBhLnkgKyBwYi55KSAqIDAuNTtcbiAgICAgICAgICBmb3IgKGNvbnN0IG90aGVyIG9mIHRoaXMuYm9uZHMpIHtcbiAgICAgICAgICAgIGlmIChvdGhlci5icm9rZW4gfHwgb3RoZXIgPT09IGIpIGNvbnRpbnVlO1xuICAgICAgICAgICAgY29uc3Qgb2EgPSB0aGlzLnBhcnRpY2xlc1tvdGhlci5hSWR4XTtcbiAgICAgICAgICAgIGNvbnN0IG9iID0gdGhpcy5wYXJ0aWNsZXNbb3RoZXIuYklkeF07XG4gICAgICAgICAgICBjb25zdCBveCA9IChvYS54ICsgb2IueCkgKiAwLjU7XG4gICAgICAgICAgICBjb25zdCBveSA9IChvYS55ICsgb2IueSkgKiAwLjU7XG4gICAgICAgICAgICBpZiAoTWF0aC5oeXBvdChveCAtIG1pZFgsIG95IC0gbWlkWSkgPCB0aGlzLmJvdW5kcy5jZWxsVyAqIDEuNCAmJiBvdGhlci5zdHJhaW4gPiAwLjcyKSB7XG4gICAgICAgICAgICAgIG90aGVyLnN0cmFpbiArPSAwLjIyO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgLy8gVmVybGV0IHNwcmluZy1jb25zdHJhaW50IGNvcnJlY3Rpb25cbiAgICAgIGNvbnN0IGRpZmYgPSAoZGlzdCAtIGIucmVzdExlbikgLyBkaXN0O1xuICAgICAgY29uc3QgY29yciA9IGRpZmYgKiBiLnN0aWZmbmVzcyAqIDAuNTtcbiAgICAgIGNvbnN0IGN4ID0gZHggKiBjb3JyO1xuICAgICAgY29uc3QgY3kgPSBkeSAqIGNvcnI7XG5cbiAgICAgIGNvbnN0IGFQaW5uZWQgPSBwYS5waW5uZWRMZWZ0IHx8IHBhLnBpbm5lZFJpZ2h0O1xuICAgICAgY29uc3QgYlBpbm5lZCA9IHBiLnBpbm5lZExlZnQgfHwgcGIucGlubmVkUmlnaHQ7XG5cbiAgICAgIGlmICghYVBpbm5lZCAmJiAhYlBpbm5lZCkge1xuICAgICAgICBwYS54ICs9IGN4O1xuICAgICAgICBwYS55ICs9IGN5O1xuICAgICAgICBwYi54IC09IGN4O1xuICAgICAgICBwYi55IC09IGN5O1xuICAgICAgfSBlbHNlIGlmIChhUGlubmVkICYmICFiUGlubmVkKSB7XG4gICAgICAgIHBiLnggLT0gY3ggKiAxLjg7XG4gICAgICAgIHBiLnkgLT0gY3kgKiAxLjg7XG4gICAgICB9IGVsc2UgaWYgKCFhUGlubmVkICYmIGJQaW5uZWQpIHtcbiAgICAgICAgcGEueCArPSBjeCAqIDEuODtcbiAgICAgICAgcGEueSArPSBjeSAqIDEuODtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVNZXRyaWNzKCk6IHZvaWQge1xuICAgIGxldCBpbnRhY3QgPSAwO1xuICAgIGxldCBwZWFrU3RyYWluID0gMDtcbiAgICBsZXQgdG90YWxGb3JjZSA9IDA7XG4gICAgbGV0IHdlaWdodGVkWCA9IDA7XG4gICAgbGV0IHdlaWdodGVkWSA9IDA7XG4gICAgbGV0IHdlaWdodFN1bSA9IDA7XG5cbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5ib25kcykge1xuICAgICAgaWYgKGIuYnJva2VuKSBjb250aW51ZTtcbiAgICAgIGludGFjdCsrO1xuICAgICAgaWYgKGIuc3RyYWluID4gcGVha1N0cmFpbikgcGVha1N0cmFpbiA9IGIuc3RyYWluO1xuXG4gICAgICBjb25zdCBwYSA9IHRoaXMucGFydGljbGVzW2IuYUlkeF07XG4gICAgICBjb25zdCBwYiA9IHRoaXMucGFydGljbGVzW2IuYklkeF07XG5cbiAgICAgIC8vIEhvcml6b250YWwgdGVuc2lsZSBsb2FkIGNhcnJpZWQgYnkgcmlnaHQtYW5jaG9yZWQgb3IgbG9hZC1iZWFyaW5nIGJvbmRzXG4gICAgICBjb25zdCBkeCA9IE1hdGguYWJzKHBiLnggLSBwYS54KTtcbiAgICAgIGNvbnN0IGR5ID0gTWF0aC5hYnMocGIueSAtIHBhLnkpO1xuICAgICAgY29uc3QgaG9yaXpGYWN0b3IgPSBkeCAvIE1hdGgubWF4KDEsIE1hdGguaHlwb3QoZHgsIGR5KSk7XG4gICAgICBpZiAoYi5zdHJhaW4gPiAwLjAxKSB7XG4gICAgICAgIC8vIE5vcm1hbGl6ZSBhY3Jvc3MgaG9yaXpvbnRhbCBzcGFuICh+OCBzZWdtZW50cyBwZXIgY2hhaW4pXG4gICAgICAgIGNvbnN0IGJvbmRGb3JjZSA9IGIudGVuc2lsZVN0cmVuZ3RoICogTWF0aC5taW4oMS4xOCwgYi5zdHJhaW4gKiAxLjQyKSAqICgwLjM1ICsgaG9yaXpGYWN0b3IgKiAwLjY1KTtcbiAgICAgICAgdG90YWxGb3JjZSArPSBib25kRm9yY2UgKiAwLjIxNTtcbiAgICAgIH1cblxuICAgICAgaWYgKGIuc3RyYWluID4gMC4xNikge1xuICAgICAgICBjb25zdCB3ID0gYi5zdHJhaW4gKiBiLnN0cmFpbjtcbiAgICAgICAgd2VpZ2h0ZWRYICs9ICgocGEueCArIHBiLngpICogMC41KSAqIHc7XG4gICAgICAgIHdlaWdodGVkWSArPSAoKHBhLnkgKyBwYi55KSAqIDAuNSkgKiB3O1xuICAgICAgICB3ZWlnaHRTdW0gKz0gdztcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBsb29tVyA9IE1hdGgubWF4KDEsIHRoaXMuYm91bmRzLmxvb21SaWdodFggLSB0aGlzLmJvdW5kcy5sb29tTGVmdFgpO1xuICAgIGNvbnN0IHN0cmV0Y2hQY3QgPSBNYXRoLm1heCgwLCAoKHRoaXMucmlnaHRKYXdYIC0gdGhpcy5iYXNlUmlnaHRKYXdYKSAvIGxvb21XKSAqIDEwMCk7XG4gICAgY29uc3QgaW50ZWdyaXR5UGN0ID0gdGhpcy5ib25kcy5sZW5ndGggPiAwID8gKGludGFjdCAvIHRoaXMuYm9uZHMubGVuZ3RoKSAqIDEwMCA6IDA7XG5cbiAgICB0aGlzLm1ldHJpY3MuaW50YWN0Qm9uZHMgPSBpbnRhY3Q7XG4gICAgdGhpcy5tZXRyaWNzLmludGVncml0eVBjdCA9IE1hdGgucm91bmQoaW50ZWdyaXR5UGN0KTtcbiAgICB0aGlzLm1ldHJpY3MucGVha1N0cmFpbiA9IE1hdGgubWluKDEsIHBlYWtTdHJhaW4pO1xuICAgIHRoaXMubWV0cmljcy5zdHJlc3NOID0gTWF0aC5yb3VuZCh0b3RhbEZvcmNlKTtcbiAgICB0aGlzLm1ldHJpY3MucGVha1N0cmVzc04gPSBNYXRoLm1heCh0aGlzLm1ldHJpY3MucGVha1N0cmVzc04sIHRoaXMubWV0cmljcy5zdHJlc3NOKTtcbiAgICB0aGlzLm1ldHJpY3Muc3RyZXRjaFBjdCA9IE1hdGgucm91bmQoc3RyZXRjaFBjdCk7XG4gICAgdGhpcy5tZXRyaWNzLnBlYWtTdHJldGNoUGN0ID0gTWF0aC5tYXgodGhpcy5tZXRyaWNzLnBlYWtTdHJldGNoUGN0LCB0aGlzLm1ldHJpY3Muc3RyZXRjaFBjdCk7XG5cbiAgICBpZiAod2VpZ2h0U3VtID4gMC4wMikge1xuICAgICAgdGhpcy50ZWFyWm9uZVggPSB3ZWlnaHRlZFggLyB3ZWlnaHRTdW07XG4gICAgICB0aGlzLnRlYXJab25lWSA9IHdlaWdodGVkWSAvIHdlaWdodFN1bTtcbiAgICAgIHRoaXMudGVhclpvbmVTdHJlbmd0aCA9IE1hdGgubWluKDEsIHBlYWtTdHJhaW4gKiAxLjE1KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50ZWFyWm9uZVN0cmVuZ3RoICo9IDAuOTI7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVXYXJwaW5nR3JpZChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc21vb3RoID0gTWF0aC5taW4oMSwgZHQgKiAxMik7XG4gICAgY29uc3QgcmFkaXVzID0gTWF0aC5tYXgodGhpcy5ib3VuZHMuY2VsbFcgKiAzLjQsIDIxMCk7XG5cbiAgICAvLyBDb2xsZWN0IGhpZ2gtc3RyZXNzIGZvY2FsIHBvaW50cyAodG9wIHN0cmVzc2VkIGJvbmRzICsgaW1wYWN0b3IpXG4gICAgY29uc3QgYXR0cmFjdG9yczogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlcjsgcHVsbDogbnVtYmVyIH0+ID0gW107XG4gICAgaWYgKHRoaXMudGVhclpvbmVTdHJlbmd0aCA+IDAuMDgpIHtcbiAgICAgIGF0dHJhY3RvcnMucHVzaCh7XG4gICAgICAgIHg6IHRoaXMudGVhclpvbmVYLFxuICAgICAgICB5OiB0aGlzLnRlYXJab25lWSxcbiAgICAgICAgcHVsbDogdGhpcy50ZWFyWm9uZVN0cmVuZ3RoICogNDQsXG4gICAgICB9KTtcbiAgICB9XG4gICAgaWYgKHRoaXMuaW1wYWN0b3IgJiYgdGhpcy5pbXBhY3Rvci5hY3RpdmUpIHtcbiAgICAgIGF0dHJhY3RvcnMucHVzaCh7XG4gICAgICAgIHg6IHRoaXMuaW1wYWN0b3IueCxcbiAgICAgICAgeTogdGhpcy5pbXBhY3Rvci55LFxuICAgICAgICBwdWxsOiAzMixcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGZvciAobGV0IHIgPSAwOyByIDwgdGhpcy5ncmlkLmxlbmd0aDsgcisrKSB7XG4gICAgICBjb25zdCByb3cgPSB0aGlzLmdyaWRbcl07XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IHJvdy5sZW5ndGg7IGMrKykge1xuICAgICAgICBjb25zdCB2ID0gcm93W2NdO1xuICAgICAgICBsZXQgdGFyZ2V0WCA9IHYuYmFzZVg7XG4gICAgICAgIGxldCB0YXJnZXRZID0gdi5iYXNlWTtcbiAgICAgICAgbGV0IHN0cmVzcyA9IDA7XG5cbiAgICAgICAgZm9yIChjb25zdCBhIG9mIGF0dHJhY3RvcnMpIHtcbiAgICAgICAgICBjb25zdCBkeCA9IGEueCAtIHYuYmFzZVg7XG4gICAgICAgICAgY29uc3QgZHkgPSBhLnkgLSB2LmJhc2VZO1xuICAgICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgICAgICAgaWYgKGRpc3QgPCByYWRpdXMgJiYgZGlzdCA+IDEpIHtcbiAgICAgICAgICAgIGNvbnN0IGZhbGxvZmYgPSBNYXRoLnBvdygxIC0gZGlzdCAvIHJhZGl1cywgMik7XG4gICAgICAgICAgICB0YXJnZXRYICs9IChkeCAvIGRpc3QpICogYS5wdWxsICogZmFsbG9mZjtcbiAgICAgICAgICAgIHRhcmdldFkgKz0gKGR5IC8gZGlzdCkgKiBhLnB1bGwgKiBmYWxsb2ZmO1xuICAgICAgICAgICAgc3RyZXNzID0gTWF0aC5tYXgoc3RyZXNzLCBmYWxsb2ZmICogKGEucHVsbCAvIDI4KSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgdi54ICs9ICh0YXJnZXRYIC0gdi54KSAqIHNtb290aDtcbiAgICAgICAgdi55ICs9ICh0YXJnZXRZIC0gdi55KSAqIHNtb290aDtcbiAgICAgICAgdi5zdHJlc3MgKz0gKHN0cmVzcyAtIHYuc3RyZXNzKSAqIHNtb290aDtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbGF4R3JpZChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc21vb3RoID0gTWF0aC5taW4oMSwgZHQgKiA4KTtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IHRoaXMuZ3JpZC5sZW5ndGg7IHIrKykge1xuICAgICAgY29uc3Qgcm93ID0gdGhpcy5ncmlkW3JdO1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCByb3cubGVuZ3RoOyBjKyspIHtcbiAgICAgICAgY29uc3QgdiA9IHJvd1tjXTtcbiAgICAgICAgdi54ICs9ICh2LmJhc2VYIC0gdi54KSAqIHNtb290aDtcbiAgICAgICAgdi55ICs9ICh2LmJhc2VZIC0gdi55KSAqIHNtb290aDtcbiAgICAgICAgdi5zdHJlc3MgKz0gKDAgLSB2LnN0cmVzcykgKiBzbW9vdGg7XG4gICAgICB9XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdwb2x5bWVyX2xvb21fc2F2ZV92MSc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBzdGFyc0J5Q29udHJhY3Q6IHt9LFxuICBjdXJyZW50Q29udHJhY3RJZDogJ2NsaW5nX2ZpbG0nLFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5jb25zdCBtZW1vcnlGYWxsYmFjayA9IG5ldyBNYXA8c3RyaW5nLCB1bmtub3duPigpO1xuXG5mdW5jdGlvbiBjbG9uZURlZmF1bHQoKTogU2F2ZURhdGEge1xuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IERFRkFVTFRfU0FWRS5zY2hlbWFWZXJzaW9uLFxuICAgIHN0YXJzQnlDb250cmFjdDoge30sXG4gICAgY3VycmVudENvbnRyYWN0SWQ6IERFRkFVTFRfU0FWRS5jdXJyZW50Q29udHJhY3RJZCxcbiAgICBtdXRlZDogREVGQVVMVF9TQVZFLm11dGVkLFxuICB9O1xufVxuXG5mdW5jdGlvbiBoeWRyYXRlU2F2ZShyYXc6IHVua25vd24pOiBTYXZlRGF0YSB7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIGNsb25lRGVmYXVsdCgpO1xuICB9XG4gIGNvbnN0IG9iaiA9IHJhdyBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPjtcbiAgY29uc3Qgc3RhcnNSYXcgPSBvYmouc3RhcnNCeUNvbnRyYWN0O1xuICBjb25zdCBzdGFyc0J5Q29udHJhY3Q6IFJlY29yZDxzdHJpbmcsIG51bWJlcj4gPSB7fTtcbiAgaWYgKHN0YXJzUmF3ICYmIHR5cGVvZiBzdGFyc1JhdyA9PT0gJ29iamVjdCcpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhzdGFyc1JhdyBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh0eXBlb2YgdiA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKHYpKSB7XG4gICAgICAgIHN0YXJzQnlDb250cmFjdFtrXSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDMsIE1hdGgucm91bmQodikpKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIHN0YXJzQnlDb250cmFjdCxcbiAgICBjdXJyZW50Q29udHJhY3RJZDpcbiAgICAgIHR5cGVvZiBvYmouY3VycmVudENvbnRyYWN0SWQgPT09ICdzdHJpbmcnICYmIG9iai5jdXJyZW50Q29udHJhY3RJZC5sZW5ndGggPiAwXG4gICAgICAgID8gb2JqLmN1cnJlbnRDb250cmFjdElkXG4gICAgICAgIDogREVGQVVMVF9TQVZFLmN1cnJlbnRDb250cmFjdElkLFxuICAgIG11dGVkOiBCb29sZWFuKG9iai5tdXRlZCksXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU2F2ZURhdGEoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBjb25zdCBwZlN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHBmU3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJhdyA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHBmU3RvcmFnZS5nZXQoU0FWRV9LRVksIG51bGwpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA1MDApKSxcbiAgICAgIF0pO1xuICAgICAgcmV0dXJuIGh5ZHJhdGVTYXZlKHJhdyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gY2xvbmVEZWZhdWx0KCk7XG4gICAgfVxuICB9XG5cbiAgdHJ5IHtcbiAgICBjb25zdCByYXdTdHIgPSB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oU0FWRV9LRVkpO1xuICAgIGlmIChyYXdTdHIpIHtcbiAgICAgIHJldHVybiBoeWRyYXRlU2F2ZShKU09OLnBhcnNlKHJhd1N0cikpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgY29uc3QgbWVtID0gbWVtb3J5RmFsbGJhY2suZ2V0KFNBVkVfS0VZKTtcbiAgICBpZiAobWVtKSByZXR1cm4gaHlkcmF0ZVNhdmUobWVtKTtcbiAgfVxuICByZXR1cm4gY2xvbmVEZWZhdWx0KCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzYXZlR2FtZURhdGEoZGF0YTogU2F2ZURhdGEpOiB2b2lkIHtcbiAgY29uc3QgcGZTdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChwZlN0b3JhZ2U/LnNldCkge1xuICAgIHBmU3RvcmFnZS5zZXQoU0FWRV9LRVksIGRhdGEpLmNhdGNoKCgpID0+IHt9KTtcbiAgICByZXR1cm47XG4gIH1cbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oU0FWRV9LRVksIEpTT04uc3RyaW5naWZ5KGRhdGEpKTtcbiAgfSBjYXRjaCB7XG4gICAgbWVtb3J5RmFsbGJhY2suc2V0KFNBVkVfS0VZLCBkYXRhKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShnZXRTbmFwc2hvdDogKCkgPT4gU2F2ZURhdGEpOiAoKSA9PiB2b2lkIHtcbiAgY29uc3QgcGZTdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChwZlN0b3JhZ2U/Lm9uQXV0b1NhdmUpIHtcbiAgICByZXR1cm4gcGZTdG9yYWdlLm9uQXV0b1NhdmUoKCkgPT4gKHsgW1NBVkVfS0VZXTogZ2V0U25hcHNob3QoKSB9KSwge1xuICAgICAgaW50ZXJ2YWxNczogMTIwMDAsXG4gICAgfSk7XG4gIH1cbiAgcmV0dXJuICgpID0+IHt9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0VG90YWxTdGFycyhkYXRhOiBTYXZlRGF0YSk6IG51bWJlciB7XG4gIGxldCBzdW0gPSAwO1xuICBmb3IgKGNvbnN0IHZhbCBvZiBPYmplY3QudmFsdWVzKGRhdGEuc3RhcnNCeUNvbnRyYWN0KSkge1xuICAgIGlmIChOdW1iZXIuaXNGaW5pdGUodmFsKSkgc3VtICs9IHZhbDtcbiAgfVxuICByZXR1cm4gc3VtO1xufVxuIiwgImltcG9ydCB0eXBlIHsgTW9ub21lclR5cGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBTb3VuZE1hbmFnZXIge1xuICBwcml2YXRlIGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYmdtRWw6IEhUTUxBdWRpb0VsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG5cbiAgLy8gQ29udGludW91cyB0ZW5zaW9uIGh1bSBub2Rlc1xuICBwcml2YXRlIHRlbnNpb25Pc2M6IE9zY2lsbGF0b3JOb2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdGVuc2lvbkdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdGVuc2lvbkZpbHRlcjogQmlxdWFkRmlsdGVyTm9kZSB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKGluaXRpYWxNdXRlZCA9IGZhbHNlKSB7XG4gICAgdGhpcy5tdXRlZCA9IGluaXRpYWxNdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2soKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5sb2NrZWQpIHtcbiAgICAgIGlmICh0aGlzLmN0eCAmJiB0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuYmdtRWwgJiYgIXRoaXMubXV0ZWQgJiYgdGhpcy5iZ21FbC5wYXVzZWQpIHtcbiAgICAgICAgdGhpcy5iZ21FbC5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgIGNvbnN0IEF1ZGlvQ3R4ID0gd2luZG93LkF1ZGlvQ29udGV4dCB8fCAod2luZG93IGFzIHVua25vd24gYXMgeyB3ZWJraXRBdWRpb0NvbnRleHQ6IHR5cGVvZiBBdWRpb0NvbnRleHQgfSkud2Via2l0QXVkaW9Db250ZXh0O1xuICAgIGlmIChBdWRpb0N0eCkge1xuICAgICAgdHJ5IHtcbiAgICAgICAgdGhpcy5jdHggPSBuZXcgQXVkaW9DdHgoKTtcbiAgICAgICAgaWYgKHRoaXMuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICAgIHRoaXMuY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnNldHVwVGVuc2lvbkh1bSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHRoaXMuY3R4ID0gbnVsbDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0cnkge1xuICAgICAgY29uc3QgYXVkaW8gPSBuZXcgQXVkaW8oJ2Fzc2V0cy9hdWRpby9sYWJfYmdtLm1wMycpO1xuICAgICAgYXVkaW8ubG9vcCA9IHRydWU7XG4gICAgICBhdWRpby52b2x1bWUgPSAwLjI0O1xuICAgICAgYXVkaW8ubXV0ZWQgPSB0aGlzLm11dGVkO1xuICAgICAgdGhpcy5iZ21FbCA9IGF1ZGlvO1xuICAgICAgaWYgKCF0aGlzLm11dGVkKSB7XG4gICAgICAgIGF1ZGlvLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLmJnbUVsID0gbnVsbDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNldHVwVGVuc2lvbkh1bSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4KSByZXR1cm47XG4gICAgY29uc3Qgb3NjID0gdGhpcy5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGZpbHRlciA9IHRoaXMuY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGNvbnN0IGdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgIG9zYy5mcmVxdWVuY3kudmFsdWUgPSAxMTA7XG4gICAgZmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS52YWx1ZSA9IDI2MDtcbiAgICBmaWx0ZXIuUS52YWx1ZSA9IDMuNTtcbiAgICBnYWluLmdhaW4udmFsdWUgPSAwLjAwMDE7XG5cbiAgICBvc2MuY29ubmVjdChmaWx0ZXIpO1xuICAgIGZpbHRlci5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdCh0aGlzLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgb3NjLnN0YXJ0KCk7XG5cbiAgICB0aGlzLnRlbnNpb25Pc2MgPSBvc2M7XG4gICAgdGhpcy50ZW5zaW9uRmlsdGVyID0gZmlsdGVyO1xuICAgIHRoaXMudGVuc2lvbkdhaW4gPSBnYWluO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGVkO1xuICAgIGlmICh0aGlzLmJnbUVsKSB7XG4gICAgICB0aGlzLmJnbUVsLm11dGVkID0gbXV0ZWQ7XG4gICAgICBpZiAoIW11dGVkICYmIHRoaXMudW5sb2NrZWQgJiYgdGhpcy5iZ21FbC5wYXVzZWQpIHtcbiAgICAgICAgdGhpcy5iZ21FbC5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAobXV0ZWQgJiYgdGhpcy50ZW5zaW9uR2FpbiAmJiB0aGlzLmN0eCkge1xuICAgICAgdGhpcy50ZW5zaW9uR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZSgwLjAwMDEsIHRoaXMuY3R4LmN1cnJlbnRUaW1lLCAwLjA0KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVUZW5zaW9uSHVtKHN0cmFpbjAxOiBudW1iZXIsIGFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHggfHwgIXRoaXMudGVuc2lvbkdhaW4gfHwgIXRoaXMudGVuc2lvbk9zYyB8fCAhdGhpcy50ZW5zaW9uRmlsdGVyKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gdGhpcy5jdHguY3VycmVudFRpbWU7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIWFjdGl2ZSB8fCBzdHJhaW4wMSA8IDAuMDgpIHtcbiAgICAgIHRoaXMudGVuc2lvbkdhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUoMC4wMDAxLCBub3csIDAuMDYpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgc3RyYWluMDEpKTtcbiAgICBjb25zdCB0YXJnZXRGcmVxID0gMTE1ICsgY2xhbXBlZCAqIDI5MDtcbiAgICBjb25zdCB0YXJnZXRDdXRvZmYgPSAyODAgKyBjbGFtcGVkICogMTQwMDtcbiAgICBjb25zdCB0YXJnZXRHYWluID0gMC4wMTIgKyBjbGFtcGVkICogMC4wNDI7XG4gICAgdGhpcy50ZW5zaW9uT3NjLmZyZXF1ZW5jeS5zZXRUYXJnZXRBdFRpbWUodGFyZ2V0RnJlcSwgbm93LCAwLjA1KTtcbiAgICB0aGlzLnRlbnNpb25GaWx0ZXIuZnJlcXVlbmN5LnNldFRhcmdldEF0VGltZSh0YXJnZXRDdXRvZmYsIG5vdywgMC4wNSk7XG4gICAgdGhpcy50ZW5zaW9uR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZSh0YXJnZXRHYWluLCBub3csIDAuMDUpO1xuICB9XG5cbiAgcHVibGljIHBsYXlCZWFkUGxhY2UodHlwZTogTW9ub21lclR5cGUpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBiYXNlRnJlcTogUmVjb3JkPE1vbm9tZXJUeXBlLCBudW1iZXI+ID0ge1xuICAgICAgZmxleDogNTIwLFxuICAgICAgZWxhc3RvOiA0MjAsXG4gICAgICBhcmFtaWQ6IDY4MCxcbiAgICAgIHRoZXJtbzogNzgwLFxuICAgICAgYmlvOiA1OTAsXG4gICAgfTtcbiAgICBjb25zdCBmcmVxID0gYmFzZUZyZXFbdHlwZV0gPz8gNTIwO1xuICAgIGNvbnN0IG9zYyA9IHRoaXMuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gdHlwZSA9PT0gJ2FyYW1pZCcgfHwgdHlwZSA9PT0gJ3RoZXJtbycgPyAndHJpYW5nbGUnIDogJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSAqIDAuODUsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGZyZXEgKiAxLjE1LCBub3cgKyAwLjA2NSk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjExLCBub3cgKyAwLjAxKTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDgsIG5vdyArIDAuMTEpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdCh0aGlzLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4xMik7XG4gIH1cblxuICBwdWJsaWMgcGxheUxpbmtDb25uZWN0KGlzQ3Jvc3NMaW5rOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMuY3R4KSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gdGhpcy5jdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gdGhpcy5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSBpc0Nyb3NzTGluayA/ICd0cmlhbmdsZScgOiAnc2luZSc7XG4gICAgY29uc3Qgc3RhcnRGID0gaXNDcm9zc0xpbmsgPyA3NDAgOiA2MTA7XG4gICAgY29uc3QgZW5kRiA9IGlzQ3Jvc3NMaW5rID8gMTEyMCA6IDg0MDtcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKHN0YXJ0Riwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoZW5kRiwgbm93ICsgMC4wNik7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjA4NSwgbm93ICsgMC4wMDgpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwOCwgbm93ICsgMC4wODUpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdCh0aGlzLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wOSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUVyYXNlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLmN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHRoaXMuY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IHRoaXMuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMzQwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgxNjAsIG5vdyArIDAuMDgpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjA3LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA4NSk7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjA5KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Qm9uZFNuYXAoaXNCcml0dGxlOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMuY3R4KSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gdGhpcy5jdHguY3VycmVudFRpbWU7XG5cbiAgICAvLyBDcmlzcCBub2lzZSB0cmFuc2llbnRcbiAgICBjb25zdCBidWZmZXJTaXplID0gTWF0aC5mbG9vcih0aGlzLmN0eC5zYW1wbGVSYXRlICogMC4wNyk7XG4gICAgY29uc3QgYnVmZmVyID0gdGhpcy5jdHguY3JlYXRlQnVmZmVyKDEsIGJ1ZmZlclNpemUsIHRoaXMuY3R4LnNhbXBsZVJhdGUpO1xuICAgIGNvbnN0IGRhdGEgPSBidWZmZXIuZ2V0Q2hhbm5lbERhdGEoMCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBidWZmZXJTaXplOyBpKyspIHtcbiAgICAgIGRhdGFbaV0gPSAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIE1hdGguZXhwKC1pIC8gKGJ1ZmZlclNpemUgKiAwLjI4KSk7XG4gICAgfVxuICAgIGNvbnN0IG5vaXNlID0gdGhpcy5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgbm9pc2UuYnVmZmVyID0gYnVmZmVyO1xuICAgIGNvbnN0IGZpbHRlciA9IHRoaXMuY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGZpbHRlci50eXBlID0gJ2JhbmRwYXNzJztcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LnZhbHVlID0gaXNCcml0dGxlID8gMjYwMCA6IDEyMDA7XG4gICAgZmlsdGVyLlEudmFsdWUgPSBpc0JyaXR0bGUgPyAyLjIgOiAxLjE7XG4gICAgY29uc3QgbkdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgbkdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZShpc0JyaXR0bGUgPyAwLjIyIDogMC4xNiwgbm93KTtcbiAgICBuR2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDcpO1xuICAgIG5vaXNlLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBmaWx0ZXIuY29ubmVjdChuR2Fpbik7XG4gICAgbkdhaW4uY29ubmVjdCh0aGlzLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgbm9pc2Uuc3RhcnQobm93KTtcblxuICAgIC8vIFJlY29pbCB0d2FuZ1xuICAgIGNvbnN0IG9zYyA9IHRoaXMuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBvR2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9IGlzQnJpdHRsZSA/ICdzYXd0b290aCcgOiAndHJpYW5nbGUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoaXNCcml0dGxlID8gOTgwIDogNDgwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShpc0JyaXR0bGUgPyAyNjAgOiAxMjAsIG5vdyArIDAuMTEpO1xuICAgIG9HYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xMiwgbm93KTtcbiAgICBvR2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMTIpO1xuICAgIG9zYy5jb25uZWN0KG9HYWluKTtcbiAgICBvR2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjEzKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5SW1wYWN0Qm91bmNlKGludGVuc2l0eTAxOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBhbXAgPSAwLjA4ICsgTWF0aC5taW4oMSwgaW50ZW5zaXR5MDEpICogMC4xNDtcbiAgICBjb25zdCBvc2MgPSB0aGlzLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE2MCArIGludGVuc2l0eTAxICogNzAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDU4LCBub3cgKyAwLjE0KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoYW1wLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjE4KTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMTkpO1xuICB9XG5cbiAgcHVibGljIHBsYXlDb250cmFjdFJlc3VsdChwYXNzZWQ6IGJvb2xlYW4sIHN0YXJzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBub3RlcyA9IHBhc3NlZFxuICAgICAgPyBzdGFycyA+PSAzXG4gICAgICAgID8gWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTksIDEwNDYuNV1cbiAgICAgICAgOiBbNTIzLjI1LCA2NTkuMjUsIDc4My45OV1cbiAgICAgIDogWzMzMCwgMjYxLjYzXTtcblxuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmN0eCkgcmV0dXJuO1xuICAgICAgY29uc3QgdCA9IG5vdyArIGlkeCAqIDAuMDk1O1xuICAgICAgY29uc3Qgb3NjID0gdGhpcy5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gcGFzc2VkID8gJ3RyaWFuZ2xlJyA6ICdzYXd0b290aCc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZShwYXNzZWQgPyAwLjEyIDogMC4wNywgdCArIDAuMDE1KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4zNCk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdCh0aGlzLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4zNik7XG4gICAgfSk7XG4gIH1cbn1cbiIsICJpbXBvcnQge1xuICBDQVRBTFlTVF9PUkRFUixcbiAgQ0FUQUxZU1RTLFxuICBDT05UUkFDVFMsXG4gIE1PTk9NRVJfT1JERVIsXG4gIE1PTk9NRVJTLFxufSBmcm9tICcuLi9kYXRhL2NoZW1pc3RyeSc7XG5pbXBvcnQgdHlwZSB7XG4gIENvbnRyYWN0U3BlYyxcbiAgQ3Jvc3NMaW5rVHlwZSxcbiAgTW9ub21lclR5cGUsXG4gIFNhdmVEYXRhLFxuICBUZXN0TWV0cmljcyxcbiAgVGVzdE1vZGUsXG4gIFRlc3RSZXN1bHQsXG4gIFRvb2xNb2RlLFxufSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBnZXRUb3RhbFN0YXJzIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuXG5leHBvcnQgaW50ZXJmYWNlIEh1ZENhbGxiYWNrcyB7XG4gIG9uU3RhcnRHYW1lOiAoKSA9PiB2b2lkO1xuICBvblNlbGVjdFRvb2w6ICh0b29sOiBUb29sTW9kZSkgPT4gdm9pZDtcbiAgb25TZWxlY3RNb25vbWVyOiAobW9ub21lcjogTW9ub21lclR5cGUpID0+IHZvaWQ7XG4gIG9uU2VsZWN0Q2F0YWx5c3Q6IChjYXRhbHlzdDogQ3Jvc3NMaW5rVHlwZSkgPT4gdm9pZDtcbiAgb25QcmVzZXQ6IChwcmVzZXQ6ICdmaWxtJyB8ICdydWJiZXInIHwgJ2FybW9yJyB8ICdjbGVhcicpID0+IHZvaWQ7XG4gIG9uU2FuZGJveE1vZGU6IChtb2RlOiBUZXN0TW9kZSkgPT4gdm9pZDtcbiAgb25SdW5UZXN0OiAoKSA9PiB2b2lkO1xuICBvblN0b3BUZXN0OiAoKSA9PiB2b2lkO1xuICBvbk92ZXJkcml2ZUNoYW5nZTogKGFjdGl2ZTogYm9vbGVhbikgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xuICBvblNlbGVjdENvbnRyYWN0OiAoY29udHJhY3RJZDogc3RyaW5nKSA9PiB2b2lkO1xuICBvbk5leHRDb250cmFjdDogKCkgPT4gdm9pZDtcbiAgb25SZXdlYXZlOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgSHVkQ29udHJvbGxlciB7XG4gIHByaXZhdGUgY2I6IEh1ZENhbGxiYWNrcztcblxuICBwcml2YXRlIHRpdGxlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkUm9vdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3RhcnQ6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGNvbnRyYWN0TW9kZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb250cmFjdE5hbWVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgb2JqZWN0aXZlc0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGFyc0NvdW50RWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGU6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHN0YXR1c1BpbGw6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgZ2F1Z2VTdHJlc3NWYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdhdWdlU3RyZXNzRmlsbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ2F1Z2VTdHJldGNoVmFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnYXVnZVN0cmV0Y2hGaWxsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnYXVnZUludGVncml0eVZhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ2F1Z2VJbnRlZ3JpdHlGaWxsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnYXVnZUltcGFjdENhcmQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdhdWdlSW1wYWN0VmFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnYXVnZUltcGFjdEZpbGw6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgd2VhdmVEb2NrOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0ZXN0RG9jazogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9ub21lclBhbGV0dGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNhdGFseXN0UGFsZXR0ZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2FuZGJveE1vZGVHcm91cDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUnVuVGVzdDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUHVsbEJvb3N0OiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHJlc3VsdE1vZGFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZXNUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVzQmFkZ2U6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlc1N0YXJzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZXNVbmxvY2tCYW5uZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlc1N0cmVzczogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVzU3RyZXRjaDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVzSW50ZWdyaXR5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZXNJbnNpZ2h0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXNOZXh0OiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGNvbnRyYWN0c01vZGFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb250cmFjdHNMaXN0OiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHNlbGVjdGVkVG9vbDogVG9vbE1vZGUgPSAnd2VhdmUnO1xuICBwcml2YXRlIHNlbGVjdGVkTW9ub21lcjogTW9ub21lclR5cGUgPSAnZmxleCc7XG4gIHByaXZhdGUgc2VsZWN0ZWRDYXRhbHlzdDogQ3Jvc3NMaW5rVHlwZSA9ICdmbGV4aWJsZSc7XG4gIHByaXZhdGUgY3VycmVudENvbnRyYWN0OiBDb250cmFjdFNwZWMgPSBDT05UUkFDVFNbMF07XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBIdWRDYWxsYmFja3MpIHtcbiAgICB0aGlzLmNiID0gY2FsbGJhY2tzO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgICB0aGlzLmh1ZFJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJvb3QnKSE7XG4gICAgdGhpcy5idG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtZ2FtZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuY29udHJhY3RNb2RlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWNvbnRyYWN0LW1vZGUnKSE7XG4gICAgdGhpcy5jb250cmFjdE5hbWVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtY29udHJhY3QtbmFtZScpITtcbiAgICB0aGlzLm9iamVjdGl2ZXNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtb2JqZWN0aXZlcycpITtcbiAgICB0aGlzLnN0YXJzQ291bnRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3RhcnMtY291bnQnKSE7XG4gICAgdGhpcy5idG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5zdGF0dXNQaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXR1cy1waWxsJykhO1xuXG4gICAgdGhpcy5nYXVnZVN0cmVzc1ZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYXVnZS1zdHJlc3MtdmFsJykhO1xuICAgIHRoaXMuZ2F1Z2VTdHJlc3NGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhdWdlLXN0cmVzcy1maWxsJykhO1xuICAgIHRoaXMuZ2F1Z2VTdHJldGNoVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhdWdlLXN0cmV0Y2gtdmFsJykhO1xuICAgIHRoaXMuZ2F1Z2VTdHJldGNoRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYXVnZS1zdHJldGNoLWZpbGwnKSE7XG4gICAgdGhpcy5nYXVnZUludGVncml0eVZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYXVnZS1pbnRlZ3JpdHktdmFsJykhO1xuICAgIHRoaXMuZ2F1Z2VJbnRlZ3JpdHlGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhdWdlLWludGVncml0eS1maWxsJykhO1xuICAgIHRoaXMuZ2F1Z2VJbXBhY3RDYXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhdWdlLWltcGFjdC1jYXJkJykhO1xuICAgIHRoaXMuZ2F1Z2VJbXBhY3RWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2F1Z2UtaW1wYWN0LXZhbCcpITtcbiAgICB0aGlzLmdhdWdlSW1wYWN0RmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYXVnZS1pbXBhY3QtZmlsbCcpITtcblxuICAgIHRoaXMud2VhdmVEb2NrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dlYXZlLWRvY2snKSE7XG4gICAgdGhpcy50ZXN0RG9jayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0ZXN0LWRvY2snKSE7XG4gICAgdGhpcy5tb25vbWVyUGFsZXR0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb25vbWVyLXBhbGV0dGUnKSE7XG4gICAgdGhpcy5jYXRhbHlzdFBhbGV0dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2F0YWx5c3QtcGFsZXR0ZScpITtcbiAgICB0aGlzLnNhbmRib3hNb2RlR3JvdXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2FuZGJveC1tb2RlLWdyb3VwJykhO1xuICAgIHRoaXMuYnRuUnVuVGVzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcnVuLXRlc3QnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0blB1bGxCb29zdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcHVsbC1ib29zdCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5yZXN1bHRNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtbW9kYWwnKSE7XG4gICAgdGhpcy5yZXNUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXMtdGl0bGUnKSE7XG4gICAgdGhpcy5yZXNCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXMtYmFkZ2UnKSE7XG4gICAgdGhpcy5yZXNTdGFycyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXMtc3RhcnMnKSE7XG4gICAgdGhpcy5yZXNVbmxvY2tCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLXVubG9jay1iYW5uZXInKSE7XG4gICAgdGhpcy5yZXNTdHJlc3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLXN0cmVzcycpITtcbiAgICB0aGlzLnJlc1N0cmV0Y2ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLXN0cmV0Y2gnKSE7XG4gICAgdGhpcy5yZXNJbnRlZ3JpdHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLWludGVncml0eScpITtcbiAgICB0aGlzLnJlc0luc2lnaHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLWluc2lnaHQnKSE7XG4gICAgdGhpcy5idG5SZXNOZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXMtbmV4dCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5jb250cmFjdHNNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb250cmFjdHMtbW9kYWwnKSE7XG4gICAgdGhpcy5jb250cmFjdHNMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbnRyYWN0cy1saXN0JykhO1xuXG4gICAgdGhpcy5iaW5kU3RhdGljRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRTdGF0aWNFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25TdGFydEdhbWUoKSk7XG5cbiAgICAvLyBUb29sIGJ1dHRvbnNcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsKCcjdG9vbC1idXR0b25zIGJ1dHRvbltkYXRhLXRvb2xdJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IHRvb2wgPSAoYnRuIGFzIEhUTUxFbGVtZW50KS5kYXRhc2V0LnRvb2wgYXMgVG9vbE1vZGU7XG4gICAgICAgIHRoaXMuc2V0VG9vbCh0b29sKTtcbiAgICAgICAgdGhpcy5jYi5vblNlbGVjdFRvb2wodG9vbCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIFByZXNldHMgJiBDbGVhclxuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGwoJyNwcmVzZXQtYnV0dG9ucyBidXR0b25bZGF0YS1wcmVzZXRdJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IHByZXNldCA9IChidG4gYXMgSFRNTEVsZW1lbnQpLmRhdGFzZXQucHJlc2V0IGFzICdmaWxtJyB8ICdydWJiZXInIHwgJ2FybW9yJztcbiAgICAgICAgdGhpcy5jYi5vblByZXNldChwcmVzZXQpO1xuICAgICAgfSk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbGVhcicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25QcmVzZXQoJ2NsZWFyJyk7XG4gICAgfSk7XG5cbiAgICAvLyBTYW5kYm94IHRlc3QgbW9kZSB0b2dnbGVcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsKCcjc2FuZGJveC1tb2RlLWdyb3VwIGJ1dHRvbltkYXRhLXNhbmRib3hdJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IG1vZGUgPSAoYnRuIGFzIEhUTUxFbGVtZW50KS5kYXRhc2V0LnNhbmRib3ggYXMgVGVzdE1vZGU7XG4gICAgICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGwoJyNzYW5kYm94LW1vZGUtZ3JvdXAgYnV0dG9uJykuZm9yRWFjaCgoYikgPT4gYi5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKSk7XG4gICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgICAgICAgdGhpcy5jYi5vblNhbmRib3hNb2RlKG1vZGUpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJ1blRlc3QuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uUnVuVGVzdCgpKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0b3AtdGVzdCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25TdG9wVGVzdCgpKTtcblxuICAgIC8vIE92ZXJkcml2ZSBob2xkIGJ1dHRvbiAobW91c2UgKyB0b3VjaClcbiAgICBjb25zdCBzdGFydEJvb3N0ID0gKGU6IEV2ZW50KSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLmNiLm9uT3ZlcmRyaXZlQ2hhbmdlKHRydWUpO1xuICAgIH07XG4gICAgY29uc3QgZW5kQm9vc3QgPSAoKSA9PiB0aGlzLmNiLm9uT3ZlcmRyaXZlQ2hhbmdlKGZhbHNlKTtcbiAgICB0aGlzLmJ0blB1bGxCb29zdC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIHN0YXJ0Qm9vc3QpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCBlbmRCb29zdCk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCBlbmRCb29zdCk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uVG9nZ2xlTXV0ZSgpKTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29udHJhY3RzJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jb250cmFjdHNNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsb3NlLWNvbnRyYWN0cycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY29udHJhY3RzTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcy1yZXdlYXZlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5yZXN1bHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuY2Iub25SZXdlYXZlKCk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5SZXNOZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5yZXN1bHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuY2Iub25OZXh0Q29udHJhY3QoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93VGl0bGUoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRSb290LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMucmVzdWx0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5jb250cmFjdHNNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93R2FtZXBsYXkoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRSb290LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHNldFBoYXNlKHBoYXNlOiAnd2VhdmUnIHwgJ3Rlc3QnLCBhY3RpdmVNb2RlOiBUZXN0TW9kZSk6IHZvaWQge1xuICAgIGlmIChwaGFzZSA9PT0gJ3dlYXZlJykge1xuICAgICAgdGhpcy53ZWF2ZURvY2suY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnRlc3REb2NrLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5yZXN1bHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy53ZWF2ZURvY2suY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnRlc3REb2NrLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgaWYgKGFjdGl2ZU1vZGUgPT09ICdpbXBhY3QnKSB7XG4gICAgICAgIHRoaXMuYnRuUHVsbEJvb3N0LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5idG5QdWxsQm9vc3QuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldFRvb2wodG9vbDogVG9vbE1vZGUpOiB2b2lkIHtcbiAgICB0aGlzLnNlbGVjdGVkVG9vbCA9IHRvb2w7XG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbCgnI3Rvb2wtYnV0dG9ucyBidXR0b25bZGF0YS10b29sXScpLmZvckVhY2goKGIpID0+IHtcbiAgICAgIGIuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgKGIgYXMgSFRNTEVsZW1lbnQpLmRhdGFzZXQudG9vbCA9PT0gdG9vbCk7XG4gICAgfSk7XG4gICAgaWYgKHRvb2wgPT09ICdjcm9zc2xpbmsnKSB7XG4gICAgICB0aGlzLm1vbm9tZXJQYWxldHRlLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5jYXRhbHlzdFBhbGV0dGUuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubW9ub21lclBhbGV0dGUuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmNhdGFseXN0UGFsZXR0ZS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0U3RhdHVzKHRleHQ6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuc3RhdHVzUGlsbC50ZXh0Q29udGVudCA9IHRleHQ7XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdTRlggT2ZmJyA6ICdTRlggT24nO1xuICB9XG5cbiAgcHVibGljIHJlZnJlc2hQcm9ncmVzcyhzYXZlOiBTYXZlRGF0YSwgY29udHJhY3Q6IENvbnRyYWN0U3BlYywgYWN0aXZlTW9kZTogVGVzdE1vZGUpOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRDb250cmFjdCA9IGNvbnRyYWN0O1xuICAgIGNvbnN0IHRvdGFsU3RhcnMgPSBnZXRUb3RhbFN0YXJzKHNhdmUpO1xuICAgIHRoaXMuc3RhcnNDb3VudEVsLnRleHRDb250ZW50ID0gYCR7dG90YWxTdGFyc30gLyAxOGA7XG5cbiAgICBjb25zdCBtb2RlTGFiZWwgPVxuICAgICAgYWN0aXZlTW9kZSA9PT0gJ3B1bGwnID8gJ1BVTEwgVEVTVCcgOiBhY3RpdmVNb2RlID09PSAndGVhcicgPyAnVEVBUiBURVNUJyA6ICdJTVBBQ1QgVEVTVCc7XG4gICAgdGhpcy5jb250cmFjdE1vZGVFbC50ZXh0Q29udGVudCA9IGNvbnRyYWN0LmlzU2FuZGJveFxuICAgICAgPyBgU0FOREJPWCBcdTIwMjIgJHttb2RlTGFiZWx9YFxuICAgICAgOiBgQ09OVFJBQ1QgJHtjb250cmFjdC5pbmRleH0gXHUyMDIyICR7bW9kZUxhYmVsfWA7XG4gICAgdGhpcy5jb250cmFjdE5hbWVFbC50ZXh0Q29udGVudCA9IGNvbnRyYWN0Lm5hbWU7XG5cbiAgICB0aGlzLnNhbmRib3hNb2RlR3JvdXAuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWNvbnRyYWN0LmlzU2FuZGJveCk7XG4gICAgdGhpcy5nYXVnZUltcGFjdENhcmQuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgYWN0aXZlTW9kZSAhPT0gJ2ltcGFjdCcpO1xuXG4gICAgdGhpcy5yZW5kZXJNb25vbWVyUGFsZXR0ZSh0b3RhbFN0YXJzKTtcbiAgICB0aGlzLnJlbmRlckNhdGFseXN0UGFsZXR0ZSh0b3RhbFN0YXJzKTtcbiAgICB0aGlzLnJlbmRlckNvbnRyYWN0TGlzdChzYXZlLCBjb250cmFjdC5pZCk7XG4gICAgdGhpcy5yZW5kZXJPYmplY3RpdmVzKGNvbnRyYWN0LCBudWxsKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTW9ub21lclBhbGV0dGUodG90YWxTdGFyczogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5tb25vbWVyUGFsZXR0ZS5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGlkIG9mIE1PTk9NRVJfT1JERVIpIHtcbiAgICAgIGNvbnN0IG0gPSBNT05PTUVSU1tpZF07XG4gICAgICBjb25zdCBsb2NrZWQgPSB0b3RhbFN0YXJzIDwgbS51bmxvY2tTdGFycztcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSBgbW9ub21lci1idG4ke3RoaXMuc2VsZWN0ZWRNb25vbWVyID09PSBpZCAmJiAhbG9ja2VkID8gJyBhY3RpdmUnIDogJyd9YDtcbiAgICAgIGJ0bi5kaXNhYmxlZCA9IGxvY2tlZDtcbiAgICAgIGJ0bi50aXRsZSA9IGxvY2tlZFxuICAgICAgICA/IGBVbmxvY2sgYXQgJHttLnVubG9ja1N0YXJzfSBNYXN0ZXJ5IFN0YXJzYFxuICAgICAgICA6IGAke20ubmFtZX0gKCR7bS5jaGVtaXN0cnlMYWJlbH0pIFx1MjAxNCAke20uc2hvcnRUYWd9YDtcbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxpbWcgY2xhc3M9XCJtb25vbWVyLWljb25cIiBzcmM9XCIke20uaWNvblBhdGh9XCIgYWx0PVwiJHttLm5hbWV9XCIgLz5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJtb25vbWVyLW1ldGFcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1vbm9tZXItbmFtZVwiPiR7bS5uYW1lfTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1vbm9tZXItdGFnXCI+JHtsb2NrZWQgPyBgXHUyNjA1ICR7bS51bmxvY2tTdGFyc30gUmVxYCA6IG0uc2hvcnRUYWd9PC9zcGFuPlxuICAgICAgICA8L3NwYW4+XG4gICAgICBgO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBpZiAobG9ja2VkKSByZXR1cm47XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRNb25vbWVyID0gaWQ7XG4gICAgICAgIHRoaXMuc2V0VG9vbCgnd2VhdmUnKTtcbiAgICAgICAgdGhpcy5jYi5vblNlbGVjdFRvb2woJ3dlYXZlJyk7XG4gICAgICAgIHRoaXMuY2Iub25TZWxlY3RNb25vbWVyKGlkKTtcbiAgICAgICAgdGhpcy5yZW5kZXJNb25vbWVyUGFsZXR0ZSh0b3RhbFN0YXJzKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5tb25vbWVyUGFsZXR0ZS5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQ2F0YWx5c3RQYWxldHRlKHRvdGFsU3RhcnM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuY2F0YWx5c3RQYWxldHRlLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgaWQgb2YgQ0FUQUxZU1RfT1JERVIpIHtcbiAgICAgIGNvbnN0IGMgPSBDQVRBTFlTVFNbaWRdO1xuICAgICAgY29uc3QgbG9ja2VkID0gdG90YWxTdGFycyA8IGMudW5sb2NrU3RhcnM7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gYGJ0bi1zZWNvbmRhcnkke3RoaXMuc2VsZWN0ZWRDYXRhbHlzdCA9PT0gaWQgJiYgIWxvY2tlZCA/ICcgYWN0aXZlJyA6ICcnfWA7XG4gICAgICBidG4uZGlzYWJsZWQgPSBsb2NrZWQ7XG4gICAgICBidG4uc3R5bGUuYm9yZGVyQ29sb3IgPSAhbG9ja2VkICYmIHRoaXMuc2VsZWN0ZWRDYXRhbHlzdCA9PT0gaWQgPyBjLmNzc0NvbG9yIDogJyc7XG4gICAgICBidG4udGV4dENvbnRlbnQgPSBsb2NrZWQgPyBgJHtjLm5hbWV9IChcdTI2MDUke2MudW5sb2NrU3RhcnN9KWAgOiBgJHtjLm5hbWV9YDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgaWYgKGxvY2tlZCkgcmV0dXJuO1xuICAgICAgICB0aGlzLnNlbGVjdGVkQ2F0YWx5c3QgPSBpZDtcbiAgICAgICAgdGhpcy5jYi5vblNlbGVjdENhdGFseXN0KGlkKTtcbiAgICAgICAgdGhpcy5yZW5kZXJDYXRhbHlzdFBhbGV0dGUodG90YWxTdGFycyk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuY2F0YWx5c3RQYWxldHRlLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJDb250cmFjdExpc3Qoc2F2ZTogU2F2ZURhdGEsIGFjdGl2ZUlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmNvbnRyYWN0c0xpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBjIG9mIENPTlRSQUNUUykge1xuICAgICAgY29uc3Qgc3RhcnMgPSBzYXZlLnN0YXJzQnlDb250cmFjdFtjLmlkXSA/PyAwO1xuICAgICAgY29uc3Qgc3RhclN0ciA9IGMuaXNTYW5kYm94XG4gICAgICAgID8gJ0ZSRUUgTEFCJ1xuICAgICAgICA6ICdcdTI2MDUnLnJlcGVhdChzdGFycykgKyAnXHUyNjA2Jy5yZXBlYXQoTWF0aC5tYXgoMCwgMyAtIHN0YXJzKSk7XG4gICAgICBjb25zdCBpdGVtID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBpdGVtLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGl0ZW0uY2xhc3NOYW1lID0gYGNvbnRyYWN0LWl0ZW0ke2MuaWQgPT09IGFjdGl2ZUlkID8gJyBhY3RpdmUnIDogJyd9YDtcbiAgICAgIGl0ZW0uaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjb250cmFjdC1pdGVtLXRpdGxlXCI+JHtjLmlzU2FuZGJveCA/IGMubmFtZSA6IGAke2MuaW5kZXh9LiAke2MubmFtZX1gfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjb250cmFjdC1pdGVtLWRlc2NcIj4ke2Muc3VtbWFyeX08L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJjb250cmFjdC1pdGVtLXN0YXJzXCI+JHtzdGFyU3RyfTwvZGl2PlxuICAgICAgYDtcbiAgICAgIGl0ZW0uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuY29udHJhY3RzTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgIHRoaXMuY2Iub25TZWxlY3RDb250cmFjdChjLmlkKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5jb250cmFjdHNMaXN0LmFwcGVuZENoaWxkKGl0ZW0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZW5kZXJPYmplY3RpdmVzKGNvbnRyYWN0OiBDb250cmFjdFNwZWMsIG1ldHJpY3M6IFRlc3RNZXRyaWNzIHwgbnVsbCk6IHZvaWQge1xuICAgIHRoaXMub2JqZWN0aXZlc0VsLmlubmVySFRNTCA9ICcnO1xuICAgIGlmIChjb250cmFjdC5pc1NhbmRib3gpIHtcbiAgICAgIGNvbnN0IGNoaXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBjaGlwLmNsYXNzTmFtZSA9ICdvYmotY2hpcCc7XG4gICAgICBjaGlwLnRleHRDb250ZW50ID0gJ0ZyZWUgRXhwZXJpbWVudCc7XG4gICAgICB0aGlzLm9iamVjdGl2ZXNFbC5hcHBlbmRDaGlsZChjaGlwKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCB0ID0gY29udHJhY3QudGFyZ2V0cztcbiAgICBjb25zdCBjaGlwczogQXJyYXk8eyBsYWJlbDogc3RyaW5nOyBtZXQ6IGJvb2xlYW4gfT4gPSBbXTtcbiAgICBpZiAodC5taW5TdHJlc3NOICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGNoaXBzLnB1c2goe1xuICAgICAgICBsYWJlbDogYFx1MjI2NSAke3QubWluU3RyZXNzTn0gTmAsXG4gICAgICAgIG1ldDogbWV0cmljcyA/IG1ldHJpY3MucGVha1N0cmVzc04gPj0gdC5taW5TdHJlc3NOIDogZmFsc2UsXG4gICAgICB9KTtcbiAgICB9XG4gICAgaWYgKHQubWluU3RyZXRjaFBjdCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBjaGlwcy5wdXNoKHtcbiAgICAgICAgbGFiZWw6IGBTdHJldGNoIFx1MjI2NSAke3QubWluU3RyZXRjaFBjdH0lYCxcbiAgICAgICAgbWV0OiBtZXRyaWNzID8gbWV0cmljcy5wZWFrU3RyZXRjaFBjdCA+PSB0Lm1pblN0cmV0Y2hQY3QgOiBmYWxzZSxcbiAgICAgIH0pO1xuICAgIH1cbiAgICBpZiAodC5tYXhTdHJldGNoUGN0ICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGNoaXBzLnB1c2goe1xuICAgICAgICBsYWJlbDogYFN0cmV0Y2ggXHUyMjY0ICR7dC5tYXhTdHJldGNoUGN0fSVgLFxuICAgICAgICBtZXQ6IG1ldHJpY3MgPyBtZXRyaWNzLnBlYWtTdHJldGNoUGN0IDw9IHQubWF4U3RyZXRjaFBjdCAmJiBtZXRyaWNzLnBlYWtTdHJlc3NOID49ICh0Lm1pblN0cmVzc04gPz8gMCkgOiBmYWxzZSxcbiAgICAgIH0pO1xuICAgIH1cbiAgICBpZiAodC5yZXF1aXJlZEltcGFjdHMgIT09IHVuZGVmaW5lZCkge1xuICAgICAgY2hpcHMucHVzaCh7XG4gICAgICAgIGxhYmVsOiBgQ2F0Y2ggJHt0LnJlcXVpcmVkSW1wYWN0c30gRHJvcHNgLFxuICAgICAgICBtZXQ6IG1ldHJpY3MgPyBtZXRyaWNzLmltcGFjdHNDYXVnaHQgPj0gdC5yZXF1aXJlZEltcGFjdHMgOiBmYWxzZSxcbiAgICAgIH0pO1xuICAgIH1cbiAgICBpZiAodC5taW5CaW9SYXRpbyAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBjaGlwcy5wdXNoKHtcbiAgICAgICAgbGFiZWw6IGBcdTIyNjUgJHtNYXRoLnJvdW5kKHQubWluQmlvUmF0aW8gKiAxMDApfSUgQmlvYCxcbiAgICAgICAgbWV0OiBtZXRyaWNzID8gbWV0cmljcy5iaW9SYXRpbyA+PSB0Lm1pbkJpb1JhdGlvIDogZmFsc2UsXG4gICAgICB9KTtcbiAgICB9XG4gICAgY2hpcHMucHVzaCh7XG4gICAgICBsYWJlbDogYEludGVncml0eSBcdTIyNjUgJHt0Lm1pbkludGVncml0eVBjdH0lYCxcbiAgICAgIG1ldDogbWV0cmljcyA/IG1ldHJpY3MuaW50ZWdyaXR5UGN0ID49IHQubWluSW50ZWdyaXR5UGN0IDogZmFsc2UsXG4gICAgfSk7XG5cbiAgICBmb3IgKGNvbnN0IGMgb2YgY2hpcHMpIHtcbiAgICAgIGNvbnN0IHNwYW4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBzcGFuLmNsYXNzTmFtZSA9IGBvYmotY2hpcCR7Yy5tZXQgPyAnIG1ldCcgOiAnJ31gO1xuICAgICAgc3Bhbi50ZXh0Q29udGVudCA9IGMubWV0ID8gYFx1MjcxMyAke2MubGFiZWx9YCA6IGMubGFiZWw7XG4gICAgICB0aGlzLm9iamVjdGl2ZXNFbC5hcHBlbmRDaGlsZChzcGFuKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlR2F1Z2VzKG1ldHJpY3M6IFRlc3RNZXRyaWNzLCBjb250cmFjdDogQ29udHJhY3RTcGVjKTogdm9pZCB7XG4gICAgY29uc3Qgc3RyZXNzTWF4ID0gTWF0aC5tYXgoMTAwLCBjb250cmFjdC5wdWxsVGFyZ2V0TiB8fCAxODApO1xuICAgIGNvbnN0IHN0cmVzc1BjdCA9IE1hdGgubWluKDEwMCwgKG1ldHJpY3Muc3RyZXNzTiAvIHN0cmVzc01heCkgKiAxMDApO1xuICAgIHRoaXMuZ2F1Z2VTdHJlc3NWYWwudGV4dENvbnRlbnQgPSBgJHttZXRyaWNzLnN0cmVzc059IE5gO1xuICAgIHRoaXMuZ2F1Z2VTdHJlc3NGaWxsLnN0eWxlLndpZHRoID0gYCR7c3RyZXNzUGN0fSVgO1xuICAgIHRoaXMuZ2F1Z2VTdHJlc3NGaWxsLnN0eWxlLmJhY2tncm91bmRDb2xvciA9XG4gICAgICBtZXRyaWNzLnBlYWtTdHJhaW4gPiAwLjggPyAnI2ZmM2I1YycgOiBtZXRyaWNzLnBlYWtTdHJhaW4gPiAwLjUgPyAnI2ZmYmUzYicgOiAnIzM4ZTRmZic7XG5cbiAgICBjb25zdCBzdHJldGNoQmFyID0gTWF0aC5taW4oMTAwLCBtZXRyaWNzLnN0cmV0Y2hQY3QpO1xuICAgIHRoaXMuZ2F1Z2VTdHJldGNoVmFsLnRleHRDb250ZW50ID0gYCR7bWV0cmljcy5zdHJldGNoUGN0fSVgO1xuICAgIHRoaXMuZ2F1Z2VTdHJldGNoRmlsbC5zdHlsZS53aWR0aCA9IGAke3N0cmV0Y2hCYXJ9JWA7XG4gICAgdGhpcy5nYXVnZVN0cmV0Y2hGaWxsLnN0eWxlLmJhY2tncm91bmRDb2xvciA9ICcjNWJmMGZmJztcblxuICAgIHRoaXMuZ2F1Z2VJbnRlZ3JpdHlWYWwudGV4dENvbnRlbnQgPSBgJHttZXRyaWNzLmludGVncml0eVBjdH0lYDtcbiAgICB0aGlzLmdhdWdlSW50ZWdyaXR5RmlsbC5zdHlsZS53aWR0aCA9IGAke01hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgbWV0cmljcy5pbnRlZ3JpdHlQY3QpKX0lYDtcbiAgICB0aGlzLmdhdWdlSW50ZWdyaXR5RmlsbC5zdHlsZS5iYWNrZ3JvdW5kQ29sb3IgPVxuICAgICAgbWV0cmljcy5pbnRlZ3JpdHlQY3QgPCA0NSA/ICcjZmYzYjVjJyA6IG1ldHJpY3MuaW50ZWdyaXR5UGN0IDwgNzUgPyAnI2ZmYmUzYicgOiAnIzM4ZTU5Yic7XG5cbiAgICBpZiAoIXRoaXMuZ2F1Z2VJbXBhY3RDYXJkLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgIGNvbnN0IHJlcSA9IE1hdGgubWF4KDEsIG1ldHJpY3MuaW1wYWN0c1JlcXVpcmVkKTtcbiAgICAgIHRoaXMuZ2F1Z2VJbXBhY3RWYWwudGV4dENvbnRlbnQgPSBgJHttZXRyaWNzLmltcGFjdHNDYXVnaHR9IC8gJHtyZXF9YDtcbiAgICAgIHRoaXMuZ2F1Z2VJbXBhY3RGaWxsLnN0eWxlLndpZHRoID0gYCR7TWF0aC5taW4oMTAwLCAobWV0cmljcy5pbXBhY3RzQ2F1Z2h0IC8gcmVxKSAqIDEwMCl9JWA7XG4gICAgICB0aGlzLmdhdWdlSW1wYWN0RmlsbC5zdHlsZS5iYWNrZ3JvdW5kQ29sb3IgPSAnI2ZmNzA0ZCc7XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXJPYmplY3RpdmVzKGNvbnRyYWN0LCBtZXRyaWNzKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93UmVzdWx0KHJlc3VsdDogVGVzdFJlc3VsdCwgY29udHJhY3Q6IENvbnRyYWN0U3BlYywgaGFzTmV4dDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucmVzVGl0bGUudGV4dENvbnRlbnQgPSByZXN1bHQucGFzc2VkXG4gICAgICA/IGNvbnRyYWN0LmlzU2FuZGJveFxuICAgICAgICA/ICdTYW5kYm94IFRlc3QgQ29tcGxldGUnXG4gICAgICAgIDogJ0NvbnRyYWN0IFBhc3NlZCEnXG4gICAgICA6ICdNYXRlcmlhbCBGYWlsZWQnO1xuICAgIHRoaXMucmVzQmFkZ2UudGV4dENvbnRlbnQgPSByZXN1bHQucGFzc2VkID8gJ01BVEVSSUFMIFZFUklGSUVEJyA6ICdTVFJVQ1RVUkFMIEZBSUxVUkUnO1xuICAgIHRoaXMucmVzQmFkZ2Uuc3R5bGUuY29sb3IgPSByZXN1bHQucGFzc2VkID8gJyMzOGU1OWInIDogJyNmZjNiNWMnO1xuXG4gICAgdGhpcy5yZXNTdGFycy50ZXh0Q29udGVudCA9IGNvbnRyYWN0LmlzU2FuZGJveFxuICAgICAgPyAnTEFCIERBVEEnXG4gICAgICA6ICdcdTI2MDUnLnJlcGVhdChyZXN1bHQuc3RhcnMpICsgJ1x1MjYwNicucmVwZWF0KDMgLSByZXN1bHQuc3RhcnMpO1xuXG4gICAgaWYgKHJlc3VsdC5uZXdseVVubG9ja2VkLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMucmVzVW5sb2NrQmFubmVyLnRleHRDb250ZW50ID0gYFVubG9ja2VkOiAke3Jlc3VsdC5uZXdseVVubG9ja2VkLmpvaW4oJyAmICcpfSFgO1xuICAgICAgdGhpcy5yZXNVbmxvY2tCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucmVzVW5sb2NrQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIHRoaXMucmVzU3RyZXNzLnRleHRDb250ZW50ID0gYCR7cmVzdWx0Lm1ldHJpY3MucGVha1N0cmVzc059IE5gO1xuICAgIHRoaXMucmVzU3RyZXRjaC50ZXh0Q29udGVudCA9IGAke3Jlc3VsdC5tZXRyaWNzLnBlYWtTdHJldGNoUGN0fSVgO1xuICAgIHRoaXMucmVzSW50ZWdyaXR5LnRleHRDb250ZW50ID0gYCR7cmVzdWx0Lm1ldHJpY3MuaW50ZWdyaXR5UGN0fSVgO1xuICAgIHRoaXMucmVzSW5zaWdodC50ZXh0Q29udGVudCA9IHJlc3VsdC5pbnNpZ2h0O1xuXG4gICAgdGhpcy5idG5SZXNOZXh0LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFyZXN1bHQucGFzc2VkIHx8ICFoYXNOZXh0KTtcbiAgICB0aGlzLnJlc3VsdE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7OztBQ1NaLE1BQU0sWUFBWTtBQUNsQixNQUFNLFlBQVk7QUFFbEIsTUFBTSxXQUE2QztBQUFBLElBQ3hELE1BQU07QUFBQSxNQUNKLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLGdCQUFnQjtBQUFBLE1BQ2hCLGFBQWE7QUFBQSxNQUNiLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxNQUNWLFdBQVc7QUFBQSxNQUNYLFlBQVk7QUFBQSxNQUNaLGlCQUFpQjtBQUFBLE1BQ2pCLGFBQWE7QUFBQSxNQUNiLFNBQVM7QUFBQSxNQUNULFdBQVc7QUFBQSxJQUNiO0FBQUEsSUFDQSxRQUFRO0FBQUEsTUFDTixJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixnQkFBZ0I7QUFBQSxNQUNoQixhQUFhO0FBQUEsTUFDYixXQUFXO0FBQUEsTUFDWCxVQUFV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
