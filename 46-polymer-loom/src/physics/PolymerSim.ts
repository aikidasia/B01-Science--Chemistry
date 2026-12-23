import { CATALYSTS, LOOM_COLS, LOOM_ROWS, MONOMERS } from '../data/chemistry';
import type {
  ContractSpec,
  CrossLinkType,
  LoomBlueprint,
  MonomerType,
  TestMetrics,
  TestMode,
} from '../types';

export interface SimParticle {
  id: string;
  col: number;
  row: number;
  type: MonomerType;
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  baseX: number;
  baseY: number;
  pinnedLeft: boolean;
  pinnedRight: boolean;
  mass: number;
  restitution: number;
  strain: number;
}

export interface SimBond {
  aIdx: number;
  bIdx: number;
  isCrossLink: boolean;
  catalyst?: CrossLinkType;
  restLen: number;
  maxLen: number;
  stiffness: number;
  tensileStrength: number;
  brittle: boolean;
  broken: boolean;
  strain: number; // 0..1+
  colorHex: number;
  notched: boolean;
}

export interface ImpactorBody {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  mass: number;
  bounced: boolean;
  caught: boolean;
  failed: boolean;
  trail: Array<{ x: number; y: number }>;
}

export interface SnapEvent {
  x: number;
  y: number;
  colorHex: number;
  brittle: boolean;
}

export interface BounceEvent {
  x: number;
  y: number;
  intensity: number;
}

export interface GridVertex {
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  stress: number;
}

export interface ChamberBounds {
  leftX: number;
  rightX: number;
  topY: number;
  bottomY: number;
  loomLeftX: number;
  loomRightX: number;
  loomTopY: number;
  loomBottomY: number;
  cellW: number;
  cellH: number;
}

const GRID_COLS = 24;
const GRID_ROWS = 14;

export class PolymerSim {
  public particles: SimParticle[] = [];
  public bonds: SimBond[] = [];
  public grid: GridVertex[][] = [];
  public impactor: ImpactorBody | null = null;
  public bounds: ChamberBounds;

  public leftJawX = 0;
  public rightJawX = 0;
  public baseRightJawX = 0;
  public activeMode: TestMode = 'pull';
  public contract: ContractSpec | null = null;

  public running = false;
  public finished = false;
  public overdrive = false;
  public manualPullOffset = 0;

  public metrics: TestMetrics = {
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
    bioRatio: 0,
  };

  public pendingSnaps: SnapEvent[] = [];
  public pendingBounces: BounceEvent[] = [];
  public tearZoneX = 0;
  public tearZoneY = 0;
  public tearZoneStrength = 0;

  private impactSpawnTimer = 0;
  private pullDurationSec = 6.5;

  constructor(bounds: ChamberBounds) {
    this.bounds = bounds;
    this.leftJawX = bounds.loomLeftX;
    this.rightJawX = bounds.loomRightX;
    this.baseRightJawX = bounds.loomRightX;
    this.rebuildGrid();
  }

  public updateBounds(bounds: ChamberBounds): void {
    this.bounds = bounds;
    if (!this.running) {
      this.leftJawX = bounds.loomLeftX;
      this.rightJawX = bounds.loomRightX;
      this.baseRightJawX = bounds.loomRightX;
    }
    this.rebuildGrid();
  }

  public rebuildGrid(): void {
    this.grid = [];
    const { leftX, rightX, topY, bottomY } = this.bounds;
    const w = rightX - leftX;
    const h = bottomY - topY;
    for (let r = 0; r <= GRID_ROWS; r++) {
      const row: GridVertex[] = [];
      const y = topY + (h * r) / GRID_ROWS;
      for (let c = 0; c <= GRID_COLS; c++) {
        const x = leftX + (w * c) / GRID_COLS;
        row.push({ baseX: x, baseY: y, x, y, stress: 0 });
      }
      this.grid.push(row);
    }
  }

  public getNodePosition(col: number, row: number): { x: number; y: number } {
    return {
      x: this.bounds.loomLeftX + col * this.bounds.cellW,
      y: this.bounds.loomTopY + row * this.bounds.cellH,
    };
  }

  public startTest(blueprint: LoomBlueprint, contract: ContractSpec, modeOverride?: TestMode): void {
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
    const indexById = new Map<string, number>();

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
        mass: n.type === 'thermo' ? 1.3 : n.type === 'aramid' ? 1.15 : 1.0,
        restitution: spec.restitution,
        strain: 0,
      });
    }

    // Count cross-links per particle so heavy cross-linking visibly stiffens & strengthens thermosets
    const crossCount = new Array<number>(this.particles.length).fill(0);
    for (const b of blueprint.bonds) {
      if (b.isCrossLink) {
        const ai = indexById.get(b.a);
        const bi = indexById.get(b.b);
        if (ai !== undefined && bi !== undefined) {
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
      if (ai === undefined || bi === undefined) continue;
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

      // Cross-link network effect: adjacent cross-links stiffen and reinforce chains
      const avgCross = (crossCount[ai] + crossCount[bi]) * 0.5;
      if (avgCross > 0) {
        stiffness = Math.min(0.98, stiffness + avgCross * 0.055);
        tensileStrength += avgCross * 4.5;
        maxStretch = Math.max(1.14, maxStretch - avgCross * 0.06);
      }

      if (b.isCrossLink) {
        const cat = CATALYSTS[b.catalyst ?? 'flexible'];
        stiffness = Math.min(0.98, stiffness * cat.stiffnessMul);
        maxStretch = Math.max(1.15, maxStretch * cat.stretchMul);
        tensileStrength += cat.strengthBonus;
        colorHex = cat.colorHex;
        if (b.catalyst === 'lattice') {
          brittle = true;
        }
      }

      // Tear-notch challenge: center-top horizontal bond starts weakened/notched to concentrate tear stress
      let notched = false;
      if (
        (this.activeMode === 'tear' || contract.tearNotch) &&
        !b.isCrossLink &&
        ((pa.row === centerRow && (pa.col === centerCol || pb.col === centerCol)) ||
          (pa.row === centerRow - 1 && (pa.col === centerCol || pb.col === centerCol)))
      ) {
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
        notched,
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
      bioRatio: this.particles.length > 0 ? bioCount / this.particles.length : 0,
    };

    this.tearZoneX = (this.bounds.loomLeftX + this.bounds.loomRightX) * 0.5;
    this.tearZoneY = (this.bounds.loomTopY + this.bounds.loomBottomY) * 0.5;
    this.tearZoneStrength = 0;
  }

  public stopTest(): void {
    this.running = false;
    this.finished = false;
    this.impactor = null;
    this.leftJawX = this.bounds.loomLeftX;
    this.rightJawX = this.bounds.loomRightX;
    this.tearZoneStrength = 0;
    this.rebuildGrid();
  }

  public step(dt: number): void {
    if (!this.running || this.finished) {
      this.relaxGrid(dt);
      return;
    }

    const clampedDt = Math.min(dt, 0.033);
    this.metrics.elapsedSec += clampedDt;

    if (this.activeMode === 'pull' || this.activeMode === 'tear') {
      this.stepPullMode(clampedDt);
    } else {
      this.stepImpactMode(clampedDt);
    }

    this.updateWarpingGrid(clampedDt);
  }

  private stepPullMode(dt: number): void {
    const contract = this.contract;
    const loomW = Math.max(100, this.bounds.loomRightX - this.bounds.loomLeftX);
    const maxPullDist = loomW * (contract?.pullMaxDistRatio ?? 0.52);
    const progress = Math.min(1, this.metrics.elapsedSec / this.pullDurationSec);
    this.metrics.progress01 = progress;

    // Smoothly ramp right jaw outward; overdrive accelerates pull to test failure limit
    const ease = progress < 0.85 ? progress / 0.85 : 1.0;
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

    // Check finish conditions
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

  private stepImpactMode(dt: number): void {
    const contract = this.contract;
    const required = contract?.impactCount ?? 3;
    this.metrics.impactsRequired = required;
    this.metrics.progress01 = Math.min(1, this.metrics.impactsDropped / Math.max(1, required));

    // Spawn next impactor when ready
    if (!this.impactor && this.metrics.impactsDropped < required) {
      this.impactSpawnTimer -= dt;
      if (this.impactSpawnTimer <= 0) {
        this.spawnImpactor(contract?.impactMass ?? 1.0, contract?.impactSpeed ?? 390);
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

    // Record impactor trail
    if (this.impactor && this.impactor.active) {
      this.impactor.trail.push({ x: this.impactor.x, y: this.impactor.y });
      if (this.impactor.trail.length > 14) {
        this.impactor.trail.shift();
      }
    }

    this.computeMetrics();

    // Check finish conditions
    if (!contract?.isSandbox) {
      if (
        (this.metrics.impactsDropped >= required && !this.impactor) ||
        this.metrics.intactBonds === 0
      ) {
        this.finished = true;
      }
    } else if (this.metrics.impactsDropped >= required && !this.impactor) {
      this.finished = true;
    }
  }

  private spawnImpactor(mass: number, initialSpeed: number): void {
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
      trail: [],
    };
  }

  private stepImpactorSubstep(dt: number, gravity: number): void {
    const imp = this.impactor;
    if (!imp || !imp.active) return;

    imp.vy += gravity * dt;
    imp.x += imp.vx * dt;
    imp.y += imp.vy * dt;

    // Collide with particles
    let hit = false;
    let avgRestitution = 0.6;
    let hitCount = 0;

    for (const p of this.particles) {
      const dx = imp.x - p.x;
      const dy = imp.y - p.y;
      const dist = Math.hypot(dx, dy);
      const minDist = imp.radius + 14;
      if (dist < minDist && dist > 0.001) {
        const nx = dx / dist;
        const ny = dy / dist;
        const overlap = minDist - dist;

        if (!p.pinnedLeft && !p.pinnedRight) {
          p.x -= nx * overlap * 0.62;
          p.y -= ny * overlap * 0.62;
          // Impart downward/outward impulse to polymer node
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

    // Collide with intact bonds (prevents impactor slipping between two beads!)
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
      if (dist < minDist && dist > 0.001) {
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

        // Stress the impacted bond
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

    // Check if caught & rebounded upward cleanly
    if (imp.bounced && imp.vy < -40 && imp.y < this.bounds.loomTopY + this.bounds.cellH * 0.5) {
      imp.active = false;
      imp.caught = true;
      this.metrics.impactsCaught++;
      this.metrics.impactsDropped++;
      this.impactor = null;
      this.impactSpawnTimer = 0.45;
      return;
    }

    // Check if settled safely on top of the polymer membrane
    if (imp.bounced && Math.abs(imp.vy) < 28 && imp.y < this.bounds.loomBottomY + 24) {
      imp.active = false;
      imp.caught = true;
      this.metrics.impactsCaught++;
      this.metrics.impactsDropped++;
      this.impactor = null;
      this.impactSpawnTimer = 0.45;
      return;
    }

    // Check if punched through the bottom!
    if (imp.y > this.bounds.bottomY - 12) {
      imp.active = false;
      imp.failed = true;
      this.metrics.impactsDropped++;
      this.impactor = null;
      this.impactSpawnTimer = 0.55;
    }
  }

  private integrateParticles(dt: number, gravityY: number): void {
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

      // Keep inside chamber
      p.x = Math.max(this.bounds.leftX + 10, Math.min(this.bounds.rightX - 10, p.x));
      p.y = Math.max(this.bounds.topY + 10, Math.min(this.bounds.bottomY - 10, p.y));
    }
  }

  private solveBonds(allowTearSnap: boolean): void {
    for (let i = 0; i < this.bonds.length; i++) {
      const b = this.bonds[i];
      if (b.broken) continue;

      const pa = this.particles[b.aIdx];
      const pb = this.particles[b.bIdx];
      const dx = pb.x - pa.x;
      const dy = pb.y - pa.y;
      const dist = Math.hypot(dx, dy) || 0.0001;

      const stretchRange = Math.max(4, b.maxLen - b.restLen);
      const strain = Math.max(0, (dist - b.restLen) / stretchRange);
      b.strain = strain;
      pa.strain = Math.max(pa.strain, strain);
      pb.strain = Math.max(pb.strain, strain);

      // Snap condition
      const snapLimit = allowTearSnap ? 1.0 : 1.18;
      if (strain >= snapLimit) {
        b.broken = true;
        this.pendingSnaps.push({
          x: (pa.x + pb.x) * 0.5,
          y: (pa.y + pb.y) * 0.5,
          colorHex: b.colorHex,
          brittle: b.brittle,
        });

        // Brittle thermoset shatter: transfers shock impulse to nearby bonds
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

      // Verlet spring-constraint correction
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

  private computeMetrics(): void {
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

      // Horizontal tensile load carried by right-anchored or load-bearing bonds
      const dx = Math.abs(pb.x - pa.x);
      const dy = Math.abs(pb.y - pa.y);
      const horizFactor = dx / Math.max(1, Math.hypot(dx, dy));
      if (b.strain > 0.01) {
        // Normalize across horizontal span (~8 segments per chain)
        const bondForce = b.tensileStrength * Math.min(1.18, b.strain * 1.42) * (0.35 + horizFactor * 0.65);
        totalForce += bondForce * 0.215;
      }

      if (b.strain > 0.16) {
        const w = b.strain * b.strain;
        weightedX += ((pa.x + pb.x) * 0.5) * w;
        weightedY += ((pa.y + pb.y) * 0.5) * w;
        weightSum += w;
      }
    }

    const loomW = Math.max(1, this.bounds.loomRightX - this.bounds.loomLeftX);
    const stretchPct = Math.max(0, ((this.rightJawX - this.baseRightJawX) / loomW) * 100);
    const integrityPct = this.bonds.length > 0 ? (intact / this.bonds.length) * 100 : 0;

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

  private updateWarpingGrid(dt: number): void {
    const smooth = Math.min(1, dt * 12);
    const radius = Math.max(this.bounds.cellW * 3.4, 210);

    // Collect high-stress focal points (top stressed bonds + impactor)
    const attractors: Array<{ x: number; y: number; pull: number }> = [];
    if (this.tearZoneStrength > 0.08) {
      attractors.push({
        x: this.tearZoneX,
        y: this.tearZoneY,
        pull: this.tearZoneStrength * 44,
      });
    }
    if (this.impactor && this.impactor.active) {
      attractors.push({
        x: this.impactor.x,
        y: this.impactor.y,
        pull: 32,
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
            targetX += (dx / dist) * a.pull * falloff;
            targetY += (dy / dist) * a.pull * falloff;
            stress = Math.max(stress, falloff * (a.pull / 28));
          }
        }

        v.x += (targetX - v.x) * smooth;
        v.y += (targetY - v.y) * smooth;
        v.stress += (stress - v.stress) * smooth;
      }
    }
  }

  private relaxGrid(dt: number): void {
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
}
