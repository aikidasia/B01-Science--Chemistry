import * as THREE from 'three';
import type { AlignmentResult, GeometryId } from './types';

export interface Domain {
  id: number;
  type: 'bond' | 'lone';
  dir: THREE.Vector3;
  vel: THREE.Vector3;
  scale: number;
}

export interface GeometryInfo {
  id: GeometryId;
  label: string;
  idealAngleDeg: number;
}

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

export function classifyGeometry(bonds: number, lonePairs: number): GeometryInfo {
  if (bonds <= 0) return { id: 'none', label: 'Central Atom', idealAngleDeg: 0 };
  if (bonds === 1) return { id: 'single', label: 'Diatomic', idealAngleDeg: 0 };
  if (bonds === 2 && lonePairs === 0) return { id: 'linear', label: 'Linear', idealAngleDeg: 180.0 };
  if (bonds === 3 && lonePairs === 0) return { id: 'trigonal_planar', label: 'Trigonal Planar', idealAngleDeg: 120.0 };
  if (bonds === 4 && lonePairs === 0) return { id: 'tetrahedral', label: 'Tetrahedral', idealAngleDeg: 109.5 };
  if (bonds === 3 && lonePairs === 1) return { id: 'trigonal_pyramidal', label: 'Trigonal Pyramidal', idealAngleDeg: 107.0 };
  if (bonds === 2 && lonePairs === 1) return { id: 'bent_1lp', label: 'Bent (1 LP)', idealAngleDeg: 119.0 };
  if (bonds === 2 && lonePairs >= 2) return { id: 'bent_2lp', label: 'Bent', idealAngleDeg: 104.5 };
  return { id: 'none', label: 'Custom', idealAngleDeg: 109.5 };
}

/**
 * Returns canonical local-space unit vectors for the bonding atoms (and optionally lone pairs)
 * matching exact HS Chemistry VSEPR angles.
 */
export function getIdealBondDirections(bonds: number, lonePairs: number): THREE.Vector3[] {
  if (bonds <= 0) return [];
  if (bonds === 1) return [new THREE.Vector3(1, 0, 0)];

  if (bonds === 2 && lonePairs === 0) {
    // Linear: 180° along X
    return [new THREE.Vector3(-1, 0, 0), new THREE.Vector3(1, 0, 0)];
  }

  if (bonds === 3 && lonePairs === 0) {
    // Trigonal Planar: 120° in XY plane
    return [0, 1, 2].map((i) => {
      const a = (i * 120 + 90) * DEG2RAD;
      return new THREE.Vector3(Math.cos(a), Math.sin(a), 0).normalize();
    });
  }

  if (bonds === 4 && lonePairs === 0) {
    // Tetrahedral: 109.47° (109.5°)
    const dirs = [
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(Math.sqrt(8 / 9), -1 / 3, 0),
      new THREE.Vector3(-Math.sqrt(2 / 9), -1 / 3, Math.sqrt(2 / 3)),
      new THREE.Vector3(-Math.sqrt(2 / 9), -1 / 3, -Math.sqrt(2 / 3)),
    ];
    return dirs.map((v) => v.normalize());
  }

  if (bonds === 3 && lonePairs === 1) {
    // Trigonal Pyramidal: 107.0° between any two bonds, lone pair along +Y
    // For 3-fold symmetry around Y with polar angle theta from -Y (or alpha from +Y):
    // cos(bondAngle) = cos^2(alpha) + sin^2(alpha) * cos(120°) = cos^2(alpha) - 0.5*sin^2(alpha)
    // = 1.5*cos^2(alpha) - 0.5  =>  cos(alpha) = -sqrt((cos(107°) + 0.5) / 1.5)
    const cosBond = Math.cos(107.0 * DEG2RAD);
    const cosAlpha = -Math.sqrt(Math.max(0, (cosBond + 0.5) / 1.5));
    const sinAlpha = Math.sqrt(Math.max(0, 1 - cosAlpha * cosAlpha));
    return [0, 1, 2].map((i) => {
      const phi = (i * 120 + 30) * DEG2RAD;
      return new THREE.Vector3(sinAlpha * Math.cos(phi), cosAlpha, sinAlpha * Math.sin(phi)).normalize();
    });
  }

  if (bonds === 2 && lonePairs === 1) {
    // Bent (1 LP): 119.0° in XY plane, downward V
    const half = (119.0 * 0.5) * DEG2RAD;
    return [
      new THREE.Vector3(-Math.sin(half), -Math.cos(half), 0).normalize(),
      new THREE.Vector3(Math.sin(half), -Math.cos(half), 0).normalize(),
    ];
  }

  // Bent (2 LP): 104.5° in XY plane, downward V (water-style)
  const half = (104.5 * 0.5) * DEG2RAD;
  return [
    new THREE.Vector3(-Math.sin(half), -Math.cos(half), 0).normalize(),
    new THREE.Vector3(Math.sin(half), -Math.cos(half), 0).normalize(),
  ];
}

export class VseprSolver {
  public domains: Domain[] = [];
  private nextId = 1;
  private tmpForce = new THREE.Vector3();
  private tmpDiff = new THREE.Vector3();
  private tmpTang = new THREE.Vector3();

  public get bondCount(): number {
    let c = 0;
    for (const d of this.domains) if (d.type === 'bond') c++;
    return c;
  }

  public get lonePairCount(): number {
    let c = 0;
    for (const d of this.domains) if (d.type === 'lone') c++;
    return c;
  }

  public get totalDomains(): number {
    return this.domains.length;
  }

  public reset(bonds: number, lonePairs: number): void {
    this.domains = [];
    const idealBonds = getIdealBondDirections(bonds, lonePairs);
    for (let i = 0; i < bonds; i++) {
      this.domains.push({
        id: this.nextId++,
        type: 'bond',
        dir: idealBonds[i] ? idealBonds[i].clone() : this.pickSpawnDir(),
        vel: new THREE.Vector3(),
        scale: 1,
      });
    }
    // Add lone pairs in complementary positions
    for (let i = 0; i < lonePairs; i++) {
      let dir = new THREE.Vector3(0, 1, 0);
      if (bonds === 2 && lonePairs === 2) {
        dir = i === 0
          ? new THREE.Vector3(0, 0.58, 0.81).normalize()
          : new THREE.Vector3(0, 0.58, -0.81).normalize();
      } else if (bonds === 2 && lonePairs === 1) {
        dir = new THREE.Vector3(0, 1, 0);
      } else if (bonds === 3 && lonePairs === 1) {
        dir = new THREE.Vector3(0, 1, 0);
      } else {
        dir = this.pickSpawnDir();
      }
      this.domains.push({
        id: this.nextId++,
        type: 'lone',
        dir,
        vel: new THREE.Vector3(),
        scale: 1,
      });
    }
  }

  private pickSpawnDir(): THREE.Vector3 {
    if (this.domains.length === 0) return new THREE.Vector3(1, 0, 0);
    // Pick direction maximizing minimum distance from existing domains (deterministic Fibonacci candidates)
    let bestDir = new THREE.Vector3(0, 1, 0);
    let bestMinDot = 2;
    const samples = 24;
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < samples; i++) {
      const y = 1 - (i / (samples - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i + this.nextId * 0.37;
      const cand = new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r).normalize();
      let maxDot = -2;
      for (const d of this.domains) {
        const dot = cand.dot(d.dir);
        if (dot > maxDot) maxDot = dot;
      }
      if (maxDot < bestMinDot) {
        bestMinDot = maxDot;
        bestDir = cand;
      }
    }
    return bestDir;
  }

  public addDomain(type: 'bond' | 'lone'): boolean {
    if (this.domains.length >= 4) return false;
    if (type === 'lone' && this.lonePairCount >= 2) return false;
    if (type === 'bond' && this.bondCount >= 4) return false;
    const dir = this.pickSpawnDir();
    this.domains.push({
      id: this.nextId++,
      type,
      dir,
      vel: new THREE.Vector3(),
      scale: 0.05,
    });
    return true;
  }

  public removeDomain(type: 'bond' | 'lone'): boolean {
    for (let i = this.domains.length - 1; i >= 0; i--) {
      if (this.domains[i].type === type) {
        this.domains.splice(i, 1);
        return true;
      }
    }
    return false;
  }

  /**
   * Real-time electrostatic repulsion step on the unit sphere with VSEPR weighting
   * (LP-LP > LP-BP > BP-BP) + smooth angle-lock spring so angles settle crisply to exact VSEPR values.
   */
  public step(dt: number): void {
    const n = this.domains.length;
    const info = classifyGeometry(this.bondCount, this.lonePairCount);
    const idealCos = Math.cos(info.idealAngleDeg * DEG2RAD);

    for (let i = 0; i < n; i++) {
      const d = this.domains[i];
      d.scale = Math.min(1, d.scale + dt * 7.5);
    }

    if (n <= 1) return;

    const forces = this.domains.map(() => new THREE.Vector3());

    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const a = this.domains[i];
        const b = this.domains[j];
        this.tmpDiff.subVectors(a.dir, b.dir);
        const distSq = Math.max(0.06, this.tmpDiff.lengthSq());
        const dist = Math.sqrt(distSq);

        // VSEPR electrostatic weight: LP-LP > LP-BP > BP-BP
        let weight = 1.0;
        if (a.type === 'lone' && b.type === 'lone') weight = 1.72;
        else if (a.type !== b.type) weight = 1.36;

        const mag = (weight * 14.0) / (distSq * dist);
        this.tmpForce.copy(this.tmpDiff).multiplyScalar(mag);
        forces[i].add(this.tmpForce);
        forces[j].sub(this.tmpForce);

        // Exact VSEPR bond-bond angle spring so angles converge crisply to 180, 120, 109.5, 107, 104.5
        if (a.type === 'bond' && b.type === 'bond' && info.idealAngleDeg > 0) {
          const curCos = THREE.MathUtils.clamp(a.dir.dot(b.dir), -1, 1);
          // Positive error means bonds are too close together -> push apart
          const err = curCos - idealCos;
          if (Math.abs(err) > 1e-4) {
            const springMag = err * 58.0;
            this.tmpForce.copy(this.tmpDiff).normalize().multiplyScalar(springMag);
            forces[i].add(this.tmpForce);
            forces[j].sub(this.tmpForce);
          }
        }
      }
    }

    // Integrate on the unit sphere with smooth damping
    const damping = Math.exp(-8.5 * dt);
    for (let i = 0; i < n; i++) {
      const d = this.domains[i];
      // Project force onto tangent plane of unit sphere
      const radial = forces[i].dot(d.dir);
      this.tmpTang.copy(forces[i]).addScaledVector(d.dir, -radial);
      d.vel.addScaledVector(this.tmpTang, dt);
      d.vel.multiplyScalar(damping);
      // Remove any radial drift in velocity
      d.vel.addScaledVector(d.dir, -d.vel.dot(d.dir));
      d.dir.addScaledVector(d.vel, dt).normalize();
    }
  }

  public getBondDomains(): Domain[] {
    return this.domains.filter((d) => d.type === 'bond');
  }

  public getAverageBondAngleDeg(): number {
    const bonds = this.getBondDomains();
    if (bonds.length < 2) return 0;
    let sum = 0;
    let count = 0;
    for (let i = 0; i < bonds.length; i++) {
      for (let j = i + 1; j < bonds.length; j++) {
        const dot = THREE.MathUtils.clamp(bonds[i].dir.dot(bonds[j].dir), -1, 1);
        sum += Math.acos(dot) * RAD2DEG;
        count++;
      }
    }
    return count > 0 ? sum / count : 0;
  }
}

function getPermutations(n: number): number[][] {
  if (n <= 1) return [[0]];
  const res: number[][] = [];
  const used = new Array<boolean>(n).fill(false);
  const cur: number[] = [];
  function backtrack() {
    if (cur.length === n) {
      res.push([...cur]);
      return;
    }
    for (let i = 0; i < n; i++) {
      if (!used[i]) {
        used[i] = true;
        cur.push(i);
        backtrack();
        cur.pop();
        used[i] = false;
      }
    }
  }
  backtrack();
  return res;
}

const PERM_CACHE: Record<number, number[][]> = {
  1: getPermutations(1),
  2: getPermutations(2),
  3: getPermutations(3),
  4: getPermutations(4),
};

export const ALIGN_TOLERANCE_DEG = 22.0;

/**
 * Evaluates whether the player's current molecule geometry and 3D world orientation
 * match the lock gate's target cutout directions.
 */
export function evaluateGateAlignment(
  playerBondCount: number,
  playerLoneCount: number,
  targetBondCount: number,
  targetLoneCount: number,
  playerWorldBondDirs: THREE.Vector3[],
  gateWorldTargetDirs: THREE.Vector3[]
): AlignmentResult {
  const geometryMatches =
    playerBondCount === targetBondCount && playerLoneCount === targetLoneCount;

  if (!geometryMatches || playerWorldBondDirs.length === 0 || playerWorldBondDirs.length !== gateWorldTargetDirs.length) {
    return {
      maxErrorDeg: 180,
      avgErrorDeg: 180,
      alignment01: 0,
      geometryMatches,
      isAligned: false,
    };
  }

  const n = playerWorldBondDirs.length;
  const perms = PERM_CACHE[n] ?? getPermutations(n);
  let bestMaxErr = 180;
  let bestAvgErr = 180;

  for (const perm of perms) {
    let maxErr = 0;
    let sumErr = 0;
    for (let i = 0; i < n; i++) {
      const dot = THREE.MathUtils.clamp(playerWorldBondDirs[i].dot(gateWorldTargetDirs[perm[i]]), -1, 1);
      const err = Math.acos(dot) * RAD2DEG;
      if (err > maxErr) maxErr = err;
      sumErr += err;
    }
    if (maxErr < bestMaxErr) {
      bestMaxErr = maxErr;
      bestAvgErr = sumErr / n;
    }
  }

  // Smooth 0..1 alignment score (1.0 when <= 6 deg, 0.0 when >= 70 deg)
  const alignment01 = THREE.MathUtils.clamp(1 - (bestMaxErr - 6) / 64, 0, 1);
  const isAligned = geometryMatches && bestMaxErr <= ALIGN_TOLERANCE_DEG;

  return {
    maxErrorDeg: bestMaxErr,
    avgErrorDeg: bestAvgErr,
    alignment01,
    geometryMatches,
    isAligned,
  };
}
