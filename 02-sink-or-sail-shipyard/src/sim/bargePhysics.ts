import { GRID_COLS, GRID_ROWS } from '../data/levels';
import { LIQUIDS, MATERIALS } from '../data/materials';
import { BargeStats, LiquidDef, LiquidId, MaterialId } from '../types';

export type GridCell = MaterialId | null;

export interface BlockInstance {
  col: number;
  row: number;
  material: MaterialId;
  mass: number;
  volume: number;
  strength: number;
}

export interface HullHalf {
  blocks: BlockInstance[];
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  angVel: number;
  comLocalX: number;
  comLocalY: number;
}

export type SailOutcome =
  | 'sailing'
  | 'delivered'
  | 'sunk_density'
  | 'sunk_plimsoll'
  | 'sunk_crate'
  | 'buckled';

export function getWaveHeight(worldX: number, time: number, liquid: LiquidDef, baseWaterY: number): number {
  const w1 = Math.sin(worldX * 0.014 + time * 2.1) * liquid.waveAmp;
  const w2 = Math.sin(worldX * 0.031 - time * 1.45) * (liquid.waveAmp * 0.45);
  return baseWaterY + w1 + w2;
}

export function analyzeBarge(grid: GridCell[][], liquidId: LiquidId): BargeStats {
  const liquid = LIQUIDS[liquidId];
  const blocks: BlockInstance[] = [];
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
        strength: mat.strength,
      });
      totalMass += mat.mass;
      totalVolume += mat.volume;
      cost += mat.cost;
      if (matId === 'crate' || matId === 'heavy_crate') {
        crateCount++;
      }
      weightedCol += c * mat.mass;
      weightedRow += r * mat.mass;
    }
  }

  const avgDensity = totalVolume > 0 ? totalMass / totalVolume : 0;
  const comCol = totalMass > 0 ? weightedCol / totalMass : (GRID_COLS - 1) / 2;
  const comRow = totalMass > 0 ? weightedRow / totalMass : (GRID_ROWS - 1) / 2;

  // Connectivity check via BFS (4-neighbors)
  let isConnected = true;
  if (blocks.length > 1) {
    const visited = new Set<string>();
    const queue: Array<[number, number]> = [[blocks[0].col, blocks[0].row]];
    visited.add(`${blocks[0].col},${blocks[0].row}`);
    while (queue.length > 0) {
      const [cc, cr] = queue.shift()!;
      const dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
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

  // Structural buckling analysis:
  // 1) Direct crushing under heavy crates / ballast
  // 2) Bending moment across vertical column slices (span torque vs column strength)
  let maxStressRatio = 0;
  let weakestCol = Math.round(comCol);

  // Per-column stats
  const colMass = new Array<number>(GRID_COLS).fill(0);
  const colVol = new Array<number>(GRID_COLS).fill(0);
  const colStrength = new Array<number>(GRID_COLS).fill(0);
  const colHasHull = new Array<boolean>(GRID_COLS).fill(false);

  for (const b of blocks) {
    colMass[b.col] += b.mass;
    colVol[b.col] += b.volume;
    if (b.material !== 'crate' && b.material !== 'heavy_crate') {
      colStrength[b.col] += b.strength;
      colHasHull[b.col] = true;
    }
  }

  // Check crushing directly beneath each crate
  for (const b of blocks) {
    if (b.material === 'crate' || b.material === 'heavy_crate') {
      const below = b.row + 1 < GRID_ROWS ? grid[b.row + 1][b.col] : null;
      if (!below) {
        // Hanging crate with no direct support underneath!
        const stress = 1.15;
        if (stress > maxStressRatio) {
          maxStressRatio = stress;
          weakestCol = b.col;
        }
      } else {
        const belowMat = MATERIALS[below];
        // Also give a small bonus if stacked hull directly below
        const below2 = b.row + 2 < GRID_ROWS ? grid[b.row + 2][b.col] : null;
        const supportStrength =
          belowMat.strength + (below2 ? MATERIALS[below2].strength * 0.45 : 0);
        // Heavy crate (3.0) on lone Cork (2.2) -> 3.0 / 2.2 = 1.36 -> BUCKLES!
        // Standard crate (2.2) on lone Cork (2.2) -> 2.2 / 2.2 = 1.0 -> borderline creak
        // Heavy crate (3.0) on Wood (5.4) -> 0.55 -> safe!
        const crushStress = b.mass / Math.max(0.5, supportStrength);
        if (crushStress > maxStressRatio) {
          maxStressRatio = crushStress;
          weakestCol = b.col;
        }
      }
    }
  }

  // Check horizontal bending moment at each column between leftmost and rightmost block
  let minCol = GRID_COLS;
  let maxCol = -1;
  for (const b of blocks) {
    if (b.col < minCol) minCol = b.col;
    if (b.col > maxCol) maxCol = b.col;
  }

  if (maxCol - minCol >= 2) {
    for (let c = minCol + 1; c <= maxCol - 1; c++) {
      // Net load = downward weight - upward buoyancy share per column
      let leftMoment = 0;
      let rightMoment = 0;
      for (let i = minCol; i <= maxCol; i++) {
        const netColForce = colMass[i] - colVol[i] * avgDensity;
        const dist = Math.abs(i - c);
        if (i < c) leftMoment += netColForce * dist;
        if (i > c) rightMoment += netColForce * dist;
      }
      const bending = Math.abs(leftMoment) + Math.abs(rightMoment);
      // Effective bending capacity of column c (hull blocks at column c)
      const cap = colHasHull[c] ? colStrength[c] * 1.15 : 0.8;
      const bendStress = (bending * 0.42) / Math.max(0.5, cap);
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
    willFloat: totalVolume > 0 && avgDensity < liquid.density,
  };
}

export class BargeSimulation {
  public blocks: BlockInstance[] = [];
  public cellSize: number;
  public stats: BargeStats;
  public liquid: LiquidDef;

  // Rigid-body state (world coordinates of the barge's center of mass)
  public x = 0;
  public y = 0;
  public vx = 0;
  public vy = 0;
  public angle = 0;
  public angVel = 0;

  // Local COM offset in pixels relative to grid (0,0) top-left
  public comLocalX = 0;
  public comLocalY = 0;

  // Plimsoll waterline (in local grid Y coordinates relative to COM)
  public plimsollLocalY = 0;
  public plimsollSubmerged = false;
  public plimsollTimer = 0;
  public crateWetTimer = 0;
  public sinkDensityTimer = 0;

  // Hull buckling state
  public flexAmount = 0;
  public buckleTimer = 0;
  public hasBuckled = false;
  public halves: HullHalf[] = [];
  public creakPending = false;
  public snapPending = false;
  public splashPending = false;
  public hasSplashed = false;

  public elapsedSec = 0;
  public outcome: SailOutcome = 'sailing';
  public failReason = '';

  constructor(
    grid: GridCell[][],
    liquidId: LiquidId,
    cellSize: number,
    startWorldX: number,
    startWorldY: number
  ) {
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
          strength: mat.strength,
        });
      }
    }

    this.comLocalX = (this.stats.comCol + 0.5) * cellSize;
    this.comLocalY = (this.stats.comRow + 0.5) * cellSize;

    // Place Plimsoll waterline right near the top of the hull / bottom of lowest crate
    let lowestCrateRow = -1;
    let minHullRow = GRID_ROWS;
    let maxHullRow = 0;
    for (const b of this.blocks) {
      if (b.material === 'crate' || b.material === 'heavy_crate') {
        if (b.row > lowestCrateRow) lowestCrateRow = b.row;
      } else {
        if (b.row < minHullRow) minHullRow = b.row;
        if (b.row > maxHullRow) maxHullRow = b.row;
      }
    }
    // Plimsoll mark sits at 20% below top of main hull deck (above which cargo floods)
    const deckLineY =
      lowestCrateRow >= 0
        ? (lowestCrateRow + 0.85) * cellSize
        : (minHullRow + 0.25) * cellSize;
    this.plimsollLocalY = deckLineY - this.comLocalY;

    this.x = startWorldX;
    this.y = startWorldY;
    this.vy = 25; // gentle drop into water
  }

  public getBlockWorldPos(b: BlockInstance): { wx: number; wy: number } {
    const lx = (b.col + 0.5) * this.cellSize - this.comLocalX;
    const ly = (b.row + 0.5) * this.cellSize - this.comLocalY;
    // Add subtle V-bend flex when stressed
    const bendOffset =
      this.flexAmount * Math.abs(b.col - this.stats.weakestCol) * 3.2;
    const cos = Math.cos(this.angle);
    const sin = Math.sin(this.angle);
    return {
      wx: this.x + lx * cos - (ly + bendOffset) * sin,
      wy: this.y + lx * sin + (ly + bendOffset) * cos,
    };
  }

  public getPlimsollWorldPos(): { wx: number; wy: number } {
    const cos = Math.cos(this.angle);
    const sin = Math.sin(this.angle);
    return {
      wx: this.x - this.plimsollLocalY * sin,
      wy: this.y + this.plimsollLocalY * cos,
    };
  }

  public step(
    dt: number,
    throttle: number, // -1 astern, 0 auto-cruise, +1 ahead boost
    waterBaseY: number,
    deliveryX: number,
    time: number
  ): void {
    this.elapsedSec += dt;

    if (this.hasBuckled) {
      this.stepBuckledHalves(dt, waterBaseY, time);
      return;
    }

    if (this.outcome !== 'sailing') {
      // Gentle settle after victory or sinking
      this.vx *= 0.94;
      this.vy *= 0.94;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      return;
    }

    const GRAVITY = 420; // px/s^2 feel
    let netFy = 0;
    let netTorque = 0;
    let submergedCount = 0;
    let crateWetCount = 0;
    let momentOfInertia = 0;

    for (const b of this.blocks) {
      const lx = (b.col + 0.5) * this.cellSize - this.comLocalX;
      const ly = (b.row + 0.5) * this.cellSize - this.comLocalY;
      momentOfInertia += b.mass * (lx * lx + ly * ly + (this.cellSize * this.cellSize) / 6);

      const { wx, wy } = this.getBlockWorldPos(b);
      const waterY = getWaveHeight(wx, time, this.liquid, waterBaseY);

      // Gravity downward
      const fg = b.mass * GRAVITY;
      netFy += fg;

      // Archimedes upward buoyancy proportional to submerged fraction
      const sub = Math.max(0, Math.min(1, (wy + this.cellSize * 0.5 - waterY) / this.cellSize));
      if (sub > 0) {
        submergedCount += sub;
        // If density > liquid.density, buoyancy can't match weight even at 100% submerged
        const fb = this.liquid.density * b.volume * sub * GRAVITY;
        netFy -= fb;

        // Torque around COM from buoyancy offset (lx_world * upward_force)
        const rX = wx - this.x;
        netTorque -= rX * fb * 0.85;

        if ((b.material === 'crate' || b.material === 'heavy_crate') && sub > 0.55) {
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

    // Restoring righting torque (keeps gentle hulls from flipping instantaneously)
    netTorque -= Math.sin(this.angle) * totalMass * 950;

    // Linear & angular accelerations
    const ay = netFy / totalMass;
    const alpha = netTorque / momentOfInertia;

    this.vy += ay * dt;
    this.angVel += alpha * dt;

    // Hydrodynamic water damping
    const waterRatio = Math.min(1, submergedCount / Math.max(1, this.blocks.length * 0.45));
    const linDamp = Math.exp(-(1.2 + 3.4 * waterRatio * this.liquid.viscosity) * dt);
    const angDamp = Math.exp(-(1.8 + 4.2 * waterRatio * this.liquid.viscosity) * dt);
    this.vy *= linDamp;
    this.angVel *= angDamp;

    // Propulsion: gentle automatic harbor cruise once splashed, boosted by player throttle
    if (this.hasSplashed) {
      let targetSpeed = 88; // relaxed auto-cruise speed
      if (throttle > 0) targetSpeed = 162; // Full Ahead!
      else if (throttle < 0) targetSpeed = -42; // Astern / Brake

      // Heavier/deeper barges accelerate slightly slower
      const accel = 180 / Math.max(0.8, Math.sqrt(totalMass * 0.25));
      const diff = targetSpeed - this.vx;
      this.vx += Math.sign(diff) * Math.min(Math.abs(diff), accel * dt);
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.angle += this.angVel * dt;
    this.angle = Math.max(-1.15, Math.min(1.15, this.angle));

    // Don't back up past the launch dock
    if (this.x < 180) {
      this.x = 180;
      if (this.vx < 0) this.vx = 0;
    }

    // Check Hull Buckling!
    if (this.hasSplashed && this.stats.maxStressRatio > 0.72) {
      const targetFlex = Math.min(1.5, (this.stats.maxStressRatio - 0.68) * 1.9);
      this.flexAmount += (targetFlex - this.flexAmount) * Math.min(1, dt * 4);
      if (this.stats.maxStressRatio > 1.0) {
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

    // Check Plimsoll Waterline
    const plim = this.getPlimsollWorldPos();
    const plimWaterY = getWaveHeight(plim.wx, time, this.liquid, waterBaseY);
    this.plimsollSubmerged = plim.wy > plimWaterY + 3;

    // 1) Density exceeds liquid density -> sinks!
    if (this.stats.avgDensity >= this.liquid.density) {
      this.sinkDensityTimer += dt;
      // Extra flood pull once underwater
      if (this.plimsollSubmerged) {
        this.vy += 45 * dt;
      }
      if (this.sinkDensityTimer > 1.65) {
        this.outcome = 'sunk_density';
        this.failReason = `Sunk! Average density (${this.stats.avgDensity.toFixed(2)} g/cm³) was not below ${this.liquid.name}'s density (${this.liquid.density.toFixed(2)} g/cm³). Add lighter Cork or Wood blocks to increase volume!`;
        return;
      }
    } else {
      this.sinkDensityTimer = 0;
    }

    // 2) Plimsoll line flooded (e.g. severe tilt or overloaded)
    if (this.plimsollSubmerged && this.hasSplashed) {
      this.plimsollTimer += dt;
      if (this.plimsollTimer > 2.2) {
        this.outcome = 'sunk_plimsoll';
        this.failReason = `Flooded below the Plimsoll waterline! Lower your average density or balance your hull with Ballast / wider pontoons.`;
        return;
      }
    } else {
      this.plimsollTimer = Math.max(0, this.plimsollTimer - dt * 1.5);
    }

    // 3) Cargo Crate submerged
    if (crateWetCount > 0 && this.hasSplashed) {
      this.crateWetTimer += dt;
      if (this.crateWetTimer > 1.45) {
        this.outcome = 'sunk_crate';
        this.failReason = `Cargo soaked! A crate dipped underwater due to heavy tilt or low freeboard. Balance left/right weight!`;
        return;
      }
    } else {
      this.crateWetTimer = Math.max(0, this.crateWetTimer - dt * 1.5);
    }

    // 4) Victory: reached the right delivery dock!
    if (this.x >= deliveryX) {
      this.outcome = 'delivered';
      this.vx *= 0.2;
    }
  }

  private triggerBuckleSnap(): void {
    this.hasBuckled = true;
    this.snapPending = true;
    this.outcome = 'buckled';
    this.failReason = `Hull Buckled! Heavy cargo snapped weak blocks at column ${this.stats.weakestCol + 1}. Reinforce under crates with Aluminum or Steel!`;

    const splitCol = this.stats.weakestCol;
    const leftBlocks = this.blocks.filter((b) => b.col <= splitCol);
    const rightBlocks = this.blocks.filter((b) => b.col > splitCol);

    const makeHalf = (list: BlockInstance[], dir: number): HullHalf => {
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
          comLocalY: this.comLocalY,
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
        angVel: dir * -0.95, // V-snap inward!
        comLocalX: lx,
        comLocalY: ly,
      };
    };

    this.halves = [makeHalf(leftBlocks, -1), makeHalf(rightBlocks, 1)];
  }

  private stepBuckledHalves(dt: number, _waterBaseY: number, _time: number): void {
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
}
