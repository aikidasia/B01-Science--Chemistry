import { CHAMBER_BOUNDS, CHAMBERS } from './chambers';
import {
  AtomParticle,
  ChamberConfig,
  ChasmZone,
  ExitPrism,
  LaserLock,
  LatticeBond,
  LatticeSwitch,
  PhaseState,
  PressureGate,
  RainbowRay,
  SparkParticle,
  ThermalVent,
  Vec2,
  WallRect,
} from './types';

export interface SimCallbacks {
  onCollide?: (intensity: number) => void;
  onFreezeLock?: () => void;
  onGateHit?: (progress: number) => void;
  onGateBreak?: () => void;
  onVentWarn?: () => void;
  onVentBurst?: () => void;
  onSwitchLock?: () => void;
  onChamberClear?: () => void;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function lerpColor(c1: number, c2: number, t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  const r1 = (c1 >> 16) & 0xff;
  const g1 = (c1 >> 8) & 0xff;
  const b1 = c1 & 0xff;
  const r2 = (c2 >> 16) & 0xff;
  const g2 = (c2 >> 8) & 0xff;
  const b2 = c2 & 0xff;
  const r = Math.round(r1 + (r2 - r1) * clamped);
  const g = Math.round(g1 + (g2 - g1) * clamped);
  const b = Math.round(b1 + (b2 - b1) * clamped);
  return (r << 16) | (g << 8) | b;
}

export function tempToColor(temp0to100: number): number {
  const t = Math.max(0, Math.min(100, temp0to100));
  if (t <= 32) {
    return lerpColor(0x28e5ff, 0x58f7ff, t / 32);
  }
  if (t <= 66) {
    return lerpColor(0x58f7ff, 0xffb833, (t - 32) / 34);
  }
  return lerpColor(0xffb833, 0xff3377, (t - 66) / 34);
}

export function getPhaseFromTemp(temp0to100: number): PhaseState {
  if (temp0to100 <= 32) return 'SOLID';
  if (temp0to100 < 68) return 'LIQUID';
  return 'GAS';
}

export function tempToKelvin(temp0to100: number): number {
  return Math.round(20 + (Math.max(0, Math.min(100, temp0to100)) / 100) * 880);
}

export class ParticleSimulation {
  public config: ChamberConfig = CHAMBERS[0];
  public atoms: AtomParticle[] = [];
  public bonds: LatticeBond[] = [];
  public walls: WallRect[] = [];
  public gates: PressureGate[] = [];
  public chasms: ChasmZone[] = [];
  public switches: LatticeSwitch[] = [];
  public lasers: LaserLock[] = [];
  public vents: ThermalVent[] = [];
  public exit: ExitPrism = { x: 960, y: 324, radius: 56, targetCount: 18, capturedCount: 0 };
  public sparks: SparkParticle[] = [];
  public rainbowRays: RainbowRay[] = [];

  public drone: Vec2 = { x: 380, y: 324 };
  public droneVel: Vec2 = { x: 0, y: 0 };
  public droneAngle = 0;

  public temperature = 42; // 0..100
  public piston = 0; // 0..100
  public pistonX = CHAMBER_BOUNDS.left;
  public pressureKpa = 101;
  public phase: PhaseState = 'LIQUID';

  public elapsed = 0;
  public chamberTime = 0;
  public clearTriggered = false;
  public clearTimer = 0;
  public chasmHintTimer = 0;
  public gateHintTimer = 0;

  private prevPhase: PhaseState = 'LIQUID';
  private recentImpulse = 0;
  private rng = mulberry32(1337);
  private callbacks: SimCallbacks;

  constructor(callbacks: SimCallbacks = {}) {
    this.callbacks = callbacks;
    this.loadChamber(0);
  }

  public loadChamber(index: number): void {
    const safeIdx = ((index % CHAMBERS.length) + CHAMBERS.length) % CHAMBERS.length;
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
      breakAnim: 0,
    }));
    this.chasms = cfg.chasms.map((c) => ({ ...c, repelFlash: 0 }));
    this.switches = cfg.switches.map((s) => ({ ...s, charge: 0, locked: false }));
    this.lasers = cfg.lasers.map((l) => ({ ...l, open: false, openAnim: 0 }));
    this.vents = cfg.vents.map((v) => ({
      ...v,
      timer: v.phaseOffset,
      state: 'idle',
      stateProgress: 0,
    }));
    this.exit = {
      x: cfg.exit.x,
      y: cfg.exit.y,
      radius: cfg.exit.radius,
      targetCount: cfg.targetCapture,
      capturedCount: 0,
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

    // Spawn atoms in a neat hex-like cluster around spawnCenter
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
        captureT: 0,
      });
    }
  }

  public computeTargetPistonX(): number {
    const p = Math.max(0, Math.min(100, this.piston)) / 100;
    return CHAMBER_BOUNDS.left + p * (this.config.pistonMaxX - CHAMBER_BOUNDS.left);
  }

  public getVolumePercent(): number {
    const fullW = CHAMBER_BOUNDS.right - CHAMBER_BOUNDS.left;
    const curW = CHAMBER_BOUNDS.right - this.pistonX;
    return Math.round((curW / fullW) * 100);
  }

  public setTemperature(value: number): void {
    this.temperature = Math.max(0, Math.min(100, value));
    this.phase = getPhaseFromTemp(this.temperature);
    if (this.phase === 'SOLID' && this.prevPhase !== 'SOLID') {
      this.callbacks.onFreezeLock?.();
    }
    this.prevPhase = this.phase;
  }

  public setPiston(value: number): void {
    this.piston = Math.max(0, Math.min(100, value));
  }

  public spawnSparks(x: number, y: number, color: number, count: number, speed = 170): void {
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
        size: 2 + this.rng() * 3.2,
      });
    }
    if (this.sparks.length > 260) {
      this.sparks.splice(0, this.sparks.length - 260);
    }
  }

  private triggerRainbowCascade(): void {
    if (this.clearTriggered) return;
    this.clearTriggered = true;
    this.clearTimer = 0;
    const spectrum = [0xff2a6d, 0xff7b29, 0xffd13b, 0x38ff8c, 0x28e5ff, 0x5c7cff, 0xc74bff];
    this.rainbowRays = [];
    for (let i = 0; i < 24; i++) {
      this.rainbowRays.push({
        angle: (i / 24) * Math.PI * 2 + (this.rng() - 0.5) * 0.08,
        color: spectrum[i % spectrum.length],
        width: 5 + this.rng() * 9,
        length: 60,
        speed: 520 + this.rng() * 340,
        alpha: 0.9,
      });
    }
    for (let i = 0; i < spectrum.length; i++) {
      this.spawnSparks(this.exit.x, this.exit.y, spectrum[i], 12, 260);
    }
    this.callbacks.onChamberClear?.();
  }

  public step(
    dt: number,
    inputDir: Vec2,
    pointerTarget: Vec2 | null,
    isPlaying: boolean
  ): void {
    const clampedDt = Math.min(dt, 0.033);
    this.elapsed += clampedDt;
    if (isPlaying && !this.clearTriggered) {
      this.chamberTime += clampedDt;
    }

    if (this.chasmHintTimer > 0) this.chasmHintTimer = Math.max(0, this.chasmHintTimer - clampedDt);
    if (this.gateHintTimer > 0) this.gateHintTimer = Math.max(0, this.gateHintTimer - clampedDt);

    // 1. Update piston position smoothly
    const targetPistonX = this.computeTargetPistonX();
    const prevPistonX = this.pistonX;
    this.pistonX += (targetPistonX - this.pistonX) * Math.min(1, clampedDt * 9);
    const pistonVelX = (this.pistonX - prevPistonX) / Math.max(clampedDt, 0.001);

    // 2. Update Nano-Drone movement
    if (isPlaying && !this.clearTriggered) {
      const droneMaxSpeed = 385;
      let targetVx = 0;
      let targetVy = 0;

      if (Math.hypot(inputDir.x, inputDir.y) > 0.08) {
        const len = Math.hypot(inputDir.x, inputDir.y);
        targetVx = (inputDir.x / len) * droneMaxSpeed;
        targetVy = (inputDir.y / len) * droneMaxSpeed;
      } else if (pointerTarget) {
        const dx = pointerTarget.x - this.drone.x;
        const dy = pointerTarget.y - this.drone.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 6) {
          const speed = Math.min(droneMaxSpeed, dist * 6.5);
          targetVx = (dx / dist) * speed;
          targetVy = (dy / dist) * speed;
        }
      }

      const accel = Math.min(1, clampedDt * 12);
      this.droneVel.x += (targetVx - this.droneVel.x) * accel;
      this.droneVel.y += (targetVy - this.droneVel.y) * accel;
      this.drone.x += this.droneVel.x * clampedDt;
      this.drone.y += this.droneVel.y * clampedDt;
      this.droneAngle += clampedDt * 1.4;
    } else if (!isPlaying) {
      // Gentle figure-8 hover on title screen
      this.drone.x = this.config.droneStart.x + Math.cos(this.elapsed * 0.8) * 55;
      this.drone.y = this.config.droneStart.y + Math.sin(this.elapsed * 1.6) * 42;
      this.droneAngle += clampedDt * 1.1;
    }

    // Clamp drone to chamber + solid barriers (drone can fly over chasms)
    const droneR = 24;
    this.drone.x = Math.max(this.pistonX + droneR, Math.min(CHAMBER_BOUNDS.right - droneR, this.drone.x));
    this.drone.y = Math.max(CHAMBER_BOUNDS.top + droneR, Math.min(CHAMBER_BOUNDS.bottom - droneR, this.drone.y));
    this.resolveCircleRects(this.drone, droneR, false);

    // 3. Update Thermal Vents
    for (const vent of this.vents) {
      vent.timer = (vent.timer + clampedDt) % vent.period;
      const warnDuration = 1.25;
      const burstDuration = 0.45;
      const idleDuration = Math.max(1.2, vent.period - warnDuration - burstDuration);

      const prevState = vent.state;
      if (vent.timer < idleDuration) {
        vent.state = 'idle';
        vent.stateProgress = vent.timer / idleDuration;
      } else if (vent.timer < idleDuration + warnDuration) {
        vent.state = 'warning';
        vent.stateProgress = (vent.timer - idleDuration) / warnDuration;
        if (prevState !== 'warning' && isPlaying) {
          this.callbacks.onVentWarn?.();
        }
      } else {
        vent.state = 'burst';
        vent.stateProgress = (vent.timer - idleDuration - warnDuration) / burstDuration;
        if (prevState !== 'burst' && isPlaying) {
          this.callbacks.onVentBurst?.();
          this.applyVentBurst(vent);
        }
      }
    }

    // 4. Build Lattice Bonds when cool (SOLID phase)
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
      const adj: number[][] = Array.from({ length: this.atoms.length }, () => []);
      for (let i = 0; i < this.atoms.length; i++) {
        const a = this.atoms[i];
        if (a.captured || a.localHeat > 22) continue;
        for (let j = i + 1; j < this.atoms.length; j++) {
          const b = this.atoms[j];
          if (b.captured || b.localHeat > 22) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          if (dist < bondRange && dist > 0.001 && a.bondCount < 5 && b.bondCount < 5) {
            const strength = Math.max(0, Math.min(1, (34 - this.temperature) / 18)) * (1 - dist / (bondRange * 1.15));
            this.bonds.push({ a: i, b: j, strength });
            a.bondCount++;
            b.bondCount++;
            adj[i].push(j);
            adj[j].push(i);

            // Rigid crystal spring-damper force
            const stretch = dist - eqDist;
            const nx = dx / dist;
            const ny = dy / dist;
            const kSpring = 28 * (0.5 + strength);
            const fx = nx * stretch * kSpring;
            const fy = ny * stretch * kSpring;

            // Relative velocity damping along bond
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

      // BFS connected lattice components: cluster >= 4 forms a rigid bridge!
      const visited = new Uint8Array(this.atoms.length);
      for (let i = 0; i < this.atoms.length; i++) {
        if (visited[i] || adj[i].length === 0) continue;
        const queue = [i];
        const comp: number[] = [];
        visited[i] = 1;
        while (queue.length > 0) {
          const u = queue.pop()!;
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

    // 5. Update Atom Physics (Shepherd field, Thermal Thermostat, Liquid Cohesion)
    const shepherdRadius = 205;
    const shepherdStrength = this.phase === 'SOLID' ? 420 : this.phase === 'LIQUID' ? 350 : 280;

    for (let i = 0; i < this.atoms.length; i++) {
      const a = this.atoms[i];

      if (a.captured) {
        // Orbit & converge into exit prism core
        a.captureT = Math.min(1, a.captureT + clampedDt * 2.2);
        const dx = this.exit.x - a.x;
        const dy = this.exit.y - a.y;
        a.x += dx * Math.min(1, clampedDt * 7);
        a.y += dy * Math.min(1, clampedDt * 7);
        continue;
      }

      // Gentle magnetic shepherd pull from Nano-Drone
      const ddx = this.drone.x - a.x;
      const ddy = this.drone.y - a.y;
      const dDist = Math.hypot(ddx, ddy);
      if (dDist < shepherdRadius && dDist > 16) {
        const falloff = 1 - dDist / shepherdRadius;
        const pull = shepherdStrength * (0.35 + 0.65 * falloff);
        a.vx += (ddx / dDist) * pull * clampedDt;
        a.vy += (ddy / dDist) * pull * clampedDt;
      }

      // Thermal thermostat: target kinetic speed from effective temperature
      const effTemp = Math.min(100, this.temperature + a.localHeat);
      const targetSpeed =
        effTemp <= 32
          ? 14 + (effTemp / 32) * 32
          : effTemp <= 68
            ? 46 + ((effTemp - 32) / 36) * 140
            : 186 + ((effTemp - 68) / 32) * 265;

      const speed = Math.hypot(a.vx, a.vy);
      if (speed < 0.001) {
        const ang = this.rng() * Math.PI * 2;
        a.vx = Math.cos(ang) * targetSpeed;
        a.vy = Math.sin(ang) * targetSpeed;
      } else {
        // Gentle thermal Brownian kick in liquid/gas
        if (effTemp > 35) {
          const jitter = (effTemp - 35) * 4.2;
          a.vx += (this.rng() - 0.5) * jitter * clampedDt;
          a.vy += (this.rng() - 0.5) * jitter * clampedDt;
        }

        // Relax speed toward target thermal speed
        const relaxRate = effTemp <= 32 ? 4.2 : effTemp <= 68 ? 2.4 : 1.9;
        const newSpeed = speed + (targetSpeed - speed) * Math.min(1, clampedDt * relaxRate);
        const maxSpeed = 540;
        const clampedSpd = Math.min(maxSpeed, newSpeed);
        a.vx = (a.vx / speed) * clampedSpd;
        a.vy = (a.vy / speed) * clampedSpd;
      }

      // Integrate position
      a.x += a.vx * clampedDt;
      a.y += a.vy * clampedDt;

      // Record kinetic trail
      a.trail.push({ x: a.x, y: a.y });
      const maxTrail = effTemp > 65 ? 11 : effTemp > 32 ? 7 : 4;
      while (a.trail.length > maxTrail) {
        a.trail.shift();
      }
    }

    // 6. Atom-Atom Elastic Collisions + Liquid Cohesion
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

        if (distSq < minDist * minDist && distSq > 0.0001) {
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
            const restitution = this.phase === 'SOLID' ? 0.45 : this.phase === 'LIQUID' ? 0.85 : 0.99;
            const imp = (-(1 + restitution) * velAlongNormal) * 0.5;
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
          // Mild intermolecular cohesion in liquid phase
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

    // 7. Boundary, Piston, Wall, Gate, Laser & Chasm Collisions for Atoms
    for (const a of this.atoms) {
      if (a.captured) continue;

      // Movable Left Piston Wall
      if (a.x - a.radius < this.pistonX) {
        a.x = this.pistonX + a.radius;
        a.vx = Math.abs(a.vx) * 0.96 + Math.max(0, pistonVelX * 0.8);
        this.recentImpulse += Math.abs(a.vx) * 0.04;
      }
      // Right, Top, Bottom Chamber Walls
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

      // Solid walls, Pressure Gates, Laser Locks
      this.resolveAtomObstacles(a, isPlaying);

      // Void Chasms: loose (non-lattice) atoms bounce off chasm edges!
      for (const chasm of this.chasms) {
        if (!a.latticeSupported) {
          const hit = this.pushCircleOutOfRect(a, a.radius, chasm.x, chasm.y, chasm.w, chasm.h, 0.72);
          if (hit) {
            chasm.repelFlash = 1;
            if (this.chasmHintTimer <= 0 && isPlaying) {
              this.chasmHintTimer = 2.6;
            }
            this.spawnSparks(a.x, a.y, 0x38e8ff, 3, 95);
          }
        }
      }

      // Exit Prism Capture Check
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

    // 8. Update Lattice Resonance Switches
    for (const sw of this.switches) {
      if (sw.locked) continue;
      let solidCount = 0;
      for (const a of this.atoms) {
        if (a.captured) continue;
        const d = Math.hypot(a.x - sw.x, a.y - sw.y);
        if (d < sw.radius + a.radius && this.phase === 'SOLID' && a.localHeat < 25) {
          solidCount++;
        }
      }
      if (solidCount >= 4) {
        sw.charge = Math.min(1, sw.charge + clampedDt * 0.85);
        if (sw.charge >= 1) {
          sw.locked = true;
          this.callbacks.onSwitchLock?.();
          this.spawnSparks(sw.x, sw.y, 0x38e8ff, 22, 210);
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

    // 9. Animate gates, lasers, chasms, sparks, rainbow rays
    for (const g of this.gates) {
      g.hitFlash = Math.max(0, g.hitFlash - clampedDt * 4.5);
      if (g.broken) g.breakAnim = Math.min(1, g.breakAnim + clampedDt * 2.5);
    }
    for (const l of this.lasers) {
      if (l.open) l.openAnim = Math.min(1, l.openAnim + clampedDt * 3.0);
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

    // 10. Compute Realistic Pressure (kPa) from Ideal Gas Law P ∝ T / V + collision impulse
    const volRatio = Math.max(0.35, this.getVolumePercent() / 100);
    const kelvin = tempToKelvin(this.temperature);
    const idealKpa = (kelvin / 300) * (101 / volRatio);
    this.recentImpulse *= Math.pow(0.2, clampedDt);
    const targetPressure = Math.round(idealKpa + Math.min(180, this.recentImpulse * 1.4));
    this.pressureKpa += (targetPressure - this.pressureKpa) * Math.min(1, clampedDt * 6);
  }

  private applyVentBurst(vent: ThermalVent): void {
    this.spawnSparks(vent.x, vent.y, 0xff5a26, 20, 290);
    this.spawnSparks(vent.x, vent.y, 0xffd13b, 12, 220);
    for (const a of this.atoms) {
      if (a.captured) continue;
      const dx = a.x - vent.x;
      const dy = a.y - vent.y;
      const dist = Math.hypot(dx, dy);
      if (dist < vent.blastRadius && dist > 0.001) {
        const power = 1 - dist / vent.blastRadius;
        const boost = 240 + power * 300;
        a.vx += (dx / dist) * boost;
        a.vy += (dy / dist) * boost;
        a.localHeat = Math.min(100, a.localHeat + 75 + power * 35);
      }
    }
  }

  private resolveCircleRects(pos: Vec2, radius: number, _isAtom: boolean): void {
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

  private resolveAtomObstacles(a: AtomParticle, isPlaying: boolean): void {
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
          this.spawnSparks(a.x, a.y, 0xff4088, 4, 160);
          this.callbacks.onGateHit?.(g.energy / g.maxEnergy);
          if (g.energy >= g.maxEnergy) {
            g.broken = true;
            this.spawnSparks(g.x + g.w / 2, g.y + g.h / 2, 0xff4088, 22, 310);
            this.spawnSparks(g.x + g.w / 2, g.y + g.h / 2, 0xffd13b, 16, 260);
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

  private pushPosOutOfRect(pos: Vec2, r: number, rx: number, ry: number, rw: number, rh: number): boolean {
    const cx = Math.max(rx, Math.min(pos.x, rx + rw));
    const cy = Math.max(ry, Math.min(pos.y, ry + rh));
    const dx = pos.x - cx;
    const dy = pos.y - cy;
    const distSq = dx * dx + dy * dy;
    if (distSq >= r * r) return false;
    if (distSq > 0.0001) {
      const dist = Math.sqrt(distSq);
      pos.x = cx + (dx / dist) * r;
      pos.y = cy + (dy / dist) * r;
    } else {
      // Inside rect center fallback: push left or right
      const dLeft = Math.abs(pos.x - rx);
      const dRight = Math.abs(rx + rw - pos.x);
      if (dLeft < dRight) pos.x = rx - r;
      else pos.x = rx + rw + r;
    }
    return true;
  }

  private pushCircleOutOfRect(
    a: AtomParticle,
    r: number,
    rx: number,
    ry: number,
    rw: number,
    rh: number,
    restitution: number
  ): boolean {
    const cx = Math.max(rx, Math.min(a.x, rx + rw));
    const cy = Math.max(ry, Math.min(a.y, ry + rh));
    const dx = a.x - cx;
    const dy = a.y - cy;
    const distSq = dx * dx + dy * dy;
    if (distSq >= r * r) return false;

    let nx = 0;
    let ny = 0;
    if (distSq > 0.0001) {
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
}
