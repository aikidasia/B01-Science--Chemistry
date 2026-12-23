import { LabAudio } from './audio';
import {
  analyzeMolecules,
  computeBondPolarity,
  ELEMENTS,
  evaluateAtomOctets,
  getBondStiffness,
  getRestLength,
  MoleculeComponent,
} from './chemistry';
import { LEVELS } from './levels';
import {
  AtomEntity,
  BondEntity,
  DampenerEntity,
  ElementSymbol,
  FloatingCallout,
  GameScreen,
  LevelSpec,
  OperatorEntity,
  ParticleEntity,
  ShockwaveEntity,
  TargetMolecule,
} from './types';

export interface SimCallbacks {
  onLevelComplete?: (levelIndex: number, bonus: number) => void;
  onScoreChange?: (score: number) => void;
}

export class BondingSimulation {
  public screen: GameScreen = 'title';
  public levelIndex = 0;
  public level: LevelSpec = LEVELS[0];
  public score = 0;
  public lives = 3;
  public elapsed = 0;
  public paused = false;

  public atoms: AtomEntity[] = [];
  public bonds: BondEntity[] = [];
  public dampeners: DampenerEntity[] = [];
  public shockwaves: ShockwaveEntity[] = [];
  public particles: ParticleEntity[] = [];
  public callouts: FloatingCallout[] = [];
  public targets: TargetMolecule[] = [];
  public components: MoleculeComponent[] = [];

  public operator: OperatorEntity = {
    x: 420,
    y: 360,
    vx: 0,
    vy: 0,
    angle: 0,
    radius: 20,
    targetX: null,
    targetY: null,
    thrust: 0,
  };

  public dampenerCharges = 2;
  public activeTool: 'tether' | 'break' | 'dampener' = 'tether';

  // Camera state (world top-left and zoom)
  public camX = 0;
  public camY = 0;
  public camZoom = 1;
  public viewWidth = 1280;
  public viewHeight = 720;

  // Hue shift (0 = cool indigo lab, 1 = serene emerald-teal stabilized)
  public bgHueShift = 0;
  public targetHueShift = 0;
  public screenShake = 0;
  public levelCompleteTimer = 0;
  public stabilizedHoldTimer = 0;

  // Interactive tether drag preview
  public dragAtomId: number | null = null;
  public pointerWorldX = 0;
  public pointerWorldY = 0;
  public hoverAtomId: number | null = null;
  public hoverBondId: number | null = null;

  // Input flags
  public keys = {
    up: false,
    down: false,
    left: false,
    right: false,
  };
  public gamepadMoveX = 0;
  public gamepadMoveY = 0;

  private nextId = 1;
  private prevSatisfiedSet = new Set<string>();
  private audio: LabAudio;
  private callbacks: SimCallbacks;

  constructor(audio: LabAudio, callbacks: SimCallbacks = {}) {
    this.audio = audio;
    this.callbacks = callbacks;
    this.loadLevel(0, false);
    this.setupTitleDemo();
  }

  /**
   * Pre-bond a couple of molecules on the title screen so the live animated
   * backdrop immediately shows stretchy glowing electron clouds and dipole arrows.
   */
  private setupTitleDemo(): void {
    this.screen = 'title';
    if (this.atoms.length >= 4) {
      this.formBond(this.atoms[0].id, this.atoms[1].id, true);
      this.formBond(this.atoms[2].id, this.atoms[3].id, true);
    }
  }

  startGame(levelIndex = 0): void {
    this.score = 0;
    this.lives = 3;
    this.loadLevel(levelIndex, true);
    this.screen = 'playing';
    this.paused = false;
  }

  loadLevel(index: number, announce = true): void {
    const safeIdx = Math.max(0, Math.min(LEVELS.length - 1, index));
    this.levelIndex = safeIdx;
    this.level = LEVELS[safeIdx];

    this.atoms = [];
    this.bonds = [];
    this.dampeners = [];
    this.shockwaves = [];
    this.particles = [];
    this.callouts = [];
    this.prevSatisfiedSet.clear();
    this.nextId = 1;
    this.dampenerCharges = this.level.dampenerCharges;
    this.activeTool = 'tether';
    this.dragAtomId = null;
    this.stabilizedHoldTimer = 0;
    this.levelCompleteTimer = 0;
    this.bgHueShift = 0;
    this.targetHueShift = 0;

    this.targets = this.level.targets.map((t) => ({
      ...t,
      composition: { ...t.composition },
      satisfied: false,
    }));

    for (const spawn of this.level.atoms) {
      this.spawnAtom(spawn.element, spawn.x, spawn.y);
    }

    // Center operator near first cluster
    const startX = this.atoms.length > 0 ? this.atoms[0].x + 90 : this.level.worldWidth * 0.35;
    const startY = this.level.worldHeight * 0.5;
    this.operator = {
      x: startX,
      y: startY,
      vx: 0,
      vy: 0,
      angle: 0,
      radius: 20,
      targetX: null,
      targetY: null,
      thrust: 0,
    };

    evaluateAtomOctets(this.atoms, this.bonds);
    this.components = analyzeMolecules(this.atoms, this.bonds, this.targets);
    this.snapCamera();

    if (announce && this.screen === 'playing') {
      this.addCallout(
        this.operator.x,
        this.operator.y - 60,
        this.level.title,
        this.level.subtitle,
        '#38bdf8'
      );
    }
  }

  spawnAtom(element: ElementSymbol, x: number, y: number): AtomEntity {
    const def = ELEMENTS[element];
    const atom: AtomEntity = {
      id: this.nextId++,
      element,
      x,
      y,
      vx: (Math.random() - 0.5) * 8,
      vy: (Math.random() - 0.5) * 8,
      radius: def.radius,
      sharedElectrons: 0,
      totalElectrons: def.valenceElectrons,
      isSatisfied: false,
      isOverbonded: false,
      stress: 0,
      wobblePhase: Math.random() * Math.PI * 2,
      pulseTimer: 0,
    };
    this.atoms.push(atom);
    evaluateAtomOctets(this.atoms, this.bonds);
    return atom;
  }

  getAtomById(id: number): AtomEntity | undefined {
    return this.atoms.find((a) => a.id === id);
  }

  findBondBetween(idA: number, idB: number): BondEntity | undefined {
    return this.bonds.find(
      (b) => (b.atomA === idA && b.atomB === idB) || (b.atomA === idB && b.atomB === idA)
    );
  }

  /**
   * Form a new covalent bond or upgrade single -> double -> triple.
   */
  formBond(idA: number, idB: number, silent = false): boolean {
    if (idA === idB) return false;
    const atomA = this.getAtomById(idA);
    const atomB = this.getAtomById(idB);
    if (!atomA || !atomB) return false;

    const existing = this.findBondBetween(idA, idB);
    if (existing) {
      if (existing.order >= 3) {
        if (!silent) {
          this.addCallout(
            (atomA.x + atomB.x) / 2,
            (atomA.y + atomB.y) / 2 - 24,
            'MAX TRIPLE BOND',
            undefined,
            '#fbbf24'
          );
        }
        return false;
      }
      existing.order = (existing.order + 1) as 1 | 2 | 3;
      existing.createdAt = this.elapsed;
      if (!silent) {
        this.audio.playBondSnap(existing.order);
        this.emitBondParticles(atomA, atomB, existing.order === 3 ? '#c084fc' : '#38bdf8', 14);
        const label = existing.order === 2 ? 'DOUBLE BOND' : 'TRIPLE BOND';
        this.addCallout(
          (atomA.x + atomB.x) / 2,
          (atomA.y + atomB.y) / 2 - 28,
          label,
          `ΔEN ${existing.deltaEN.toFixed(1)}`,
          '#38bdf8'
        );
      }
      this.recomputeChemistry(!silent);
      return true;
    }

    const defA = ELEMENTS[atomA.element];
    const defB = ELEMENTS[atomB.element];
    const { deltaEN, polarity, pullDir } = computeBondPolarity(
      defA.electronegativity,
      defB.electronegativity
    );

    const mx = (atomA.x + atomB.x) * 0.5;
    const my = (atomA.y + atomB.y) * 0.5;
    const alreadyDampened = this.dampeners.some(
      (d) => Math.hypot(mx - d.x, my - d.y) <= d.radius
    );

    const bond: BondEntity = {
      id: this.nextId++,
      atomA: idA,
      atomB: idB,
      order: 1,
      deltaEN,
      polarity,
      pullDir,
      stress: polarity === 'ionic' && !alreadyDampened ? 0.62 : 0,
      wobbleAmp: 0,
      wobbleTimer: 0,
      shockCooldown: 1.0,
      dampened: alreadyDampened,
      electronPhase: Math.random() * Math.PI * 2,
      createdAt: this.elapsed,
    };
    this.bonds.push(bond);

    if (!silent) {
      this.audio.playBondSnap(1);
      const col =
        polarity === 'ionic' ? '#f97316' : polarity === 'polar' ? '#818cf8' : '#38bdf8';
      this.emitBondParticles(atomA, atomB, col, 12);
      const pLabel =
        polarity === 'ionic'
          ? 'IONIC PULL!'
          : polarity === 'polar'
            ? 'POLAR COVALENT'
            : 'NONPOLAR COVALENT';
      this.addCallout(
        (atomA.x + atomB.x) / 2,
        (atomA.y + atomB.y) / 2 - 28,
        pLabel,
        `ΔEN = ${deltaEN.toFixed(1)}`,
        col
      );
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        try {
          navigator.vibrate(12);
        } catch {
          // ignore
        }
      }
    }

    this.recomputeChemistry(!silent);
    return true;
  }

  /**
   * Downgrade a bond (triple->double->single->removed).
   */
  removeBond(idA: number, idB: number, silent = false): boolean {
    const idx = this.bonds.findIndex(
      (b) => (b.atomA === idA && b.atomB === idB) || (b.atomA === idB && b.atomB === idA)
    );
    if (idx < 0) return false;
    return this.removeBondById(this.bonds[idx].id, silent);
  }

  removeBondById(bondId: number, silent = false): boolean {
    const idx = this.bonds.findIndex((b) => b.id === bondId);
    if (idx < 0) return false;
    const bond = this.bonds[idx];
    const atomA = this.getAtomById(bond.atomA);
    const atomB = this.getAtomById(bond.atomB);

    if (bond.order > 1) {
      bond.order = (bond.order - 1) as 1 | 2 | 3;
    } else {
      this.bonds.splice(idx, 1);
    }

    if (!silent && atomA && atomB) {
      this.audio.playBondBreak();
      this.emitBondParticles(atomA, atomB, '#94a3b8', 10);
    }
    this.recomputeChemistry(!silent);
    return true;
  }

  /**
   * Operator proximity action: bond the two closest atoms to the operator.
   */
  operatorFormNearestBond(): boolean {
    const pair = this.getNearestAtomPairToOperator(250);
    if (!pair) return false;
    return this.formBond(pair[0].id, pair[1].id);
  }

  /**
   * Operator proximity action: break the nearest bond to the operator.
   */
  operatorBreakNearestBond(): boolean {
    let bestBond: BondEntity | null = null;
    let bestDist = 170;
    for (const b of this.bonds) {
      const a = this.getAtomById(b.atomA);
      const c = this.getAtomById(b.atomB);
      if (!a || !c) continue;
      const mx = (a.x + c.x) * 0.5;
      const my = (a.y + c.y) * 0.5;
      const d = Math.hypot(mx - this.operator.x, my - this.operator.y);
      if (d < bestDist) {
        bestDist = d;
        bestBond = b;
      }
    }
    if (!bestBond) return false;
    return this.removeBondById(bestBond.id);
  }

  /**
   * Place a Polarity Dampener field at (x, y) or operator position.
   */
  placeDampener(x?: number, y?: number): boolean {
    if (this.dampenerCharges <= 0 && !this.level.isSandbox) {
      this.addCallout(
        this.operator.x,
        this.operator.y - 36,
        'NO DAMPENERS LEFT',
        undefined,
        '#f97316'
      );
      return false;
    }
    const px = x ?? this.operator.x;
    const py = y ?? this.operator.y;
    const dampener: DampenerEntity = {
      id: this.nextId++,
      x: px,
      y: py,
      radius: 155,
      pulsePhase: 0,
    };
    this.dampeners.push(dampener);
    if (!this.level.isSandbox) {
      this.dampenerCharges--;
    }
    this.audio.playDampenerPulse();
    this.shockwaves.push({
      id: this.nextId++,
      x: px,
      y: py,
      radius: 16,
      maxRadius: 155,
      alpha: 0.75,
      color: '#2dd4bf',
      dampened: true,
    });
    this.addCallout(px, py - 34, 'DAMPENER ACTIVE', 'Shockwave -70%', '#2dd4bf');
    return true;
  }

  getNearestAtomPairToOperator(maxRange = 230): [AtomEntity, AtomEntity] | null {
    if (this.atoms.length < 2) return null;
    const sorted = [...this.atoms]
      .map((a) => ({ atom: a, d: Math.hypot(a.x - this.operator.x, a.y - this.operator.y) }))
      .filter((item) => item.d <= maxRange)
      .sort((a, b) => a.d - b.d);
    if (sorted.length < 2) return null;
    const a = sorted[0].atom;
    const b = sorted[1].atom;
    if (Math.hypot(a.x - b.x, a.y - b.y) > 360) return null;
    return [a, b];
  }

  findAtomAt(wx: number, wy: number, pad = 16): AtomEntity | null {
    for (let i = this.atoms.length - 1; i >= 0; i--) {
      const a = this.atoms[i];
      if (Math.hypot(wx - a.x, wy - a.y) <= a.radius + pad) {
        return a;
      }
    }
    return null;
  }

  findBondAt(wx: number, wy: number, threshold = 24): BondEntity | null {
    for (const b of this.bonds) {
      const a = this.getAtomById(b.atomA);
      const c = this.getAtomById(b.atomB);
      if (!a || !c) continue;
      const dist = pointToSegmentDist(wx, wy, a.x, a.y, c.x, c.y);
      if (dist <= threshold) return b;
    }
    return null;
  }

  private recomputeChemistry(playFeedback: boolean): void {
    evaluateAtomOctets(this.atoms, this.bonds);
    this.components = analyzeMolecules(this.atoms, this.bonds, this.targets);

    // Check newly stabilized target molecules
    const nowSatisfied = new Set<string>();
    let stabilizedCount = 0;
    this.targets.forEach((t, idx) => {
      const key = `${idx}_${t.formula}`;
      if (t.satisfied) {
        stabilizedCount++;
        nowSatisfied.add(key);
        if (playFeedback && !this.prevSatisfiedSet.has(key)) {
          this.score += 250;
          this.callbacks.onScoreChange?.(this.score);
          this.audio.playStabilizeChime(idx);
          // Find matching component for particles
          const comp = this.components.find(
            (c) => c.allSatisfied && c.formula === t.formula
          );
          if (comp) {
            this.spawnStabilizationBurst(comp.centerX, comp.centerY, t.formula);
          }
        }
      }
    });
    this.prevSatisfiedSet = nowSatisfied;

    // Update target background hue shift
    if (this.targets.length > 0) {
      this.targetHueShift = stabilizedCount / this.targets.length;
    } else {
      // Sandbox: hue shifts based on fraction of satisfied atoms
      const satAtoms = this.atoms.filter((a) => a.isSatisfied).length;
      this.targetHueShift = this.atoms.length > 0 ? satAtoms / this.atoms.length : 0;
    }
  }

  private spawnStabilizationBurst(x: number, y: number, formula: string): void {
    this.shockwaves.push({
      id: this.nextId++,
      x,
      y,
      radius: 20,
      maxRadius: 190,
      alpha: 0.85,
      color: '#34d399',
      dampened: true,
    });
    for (let i = 0; i < 24; i++) {
      const ang = (Math.PI * 2 * i) / 24 + Math.random() * 0.2;
      const spd = 65 + Math.random() * 110;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.8 + Math.random() * 0.45,
        maxLife: 1.25,
        size: 3 + Math.random() * 3.5,
        color: i % 2 === 0 ? '#34d399' : '#38bdf8',
      });
    }
    this.addCallout(x, y - 48, `${formula} STABILIZED!`, '+250', '#34d399');
  }

  private emitBondParticles(a: AtomEntity, b: AtomEntity, color: string, count: number): void {
    const mx = (a.x + b.x) * 0.5;
    const my = (a.y + b.y) * 0.5;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 90;
      this.particles.push({
        x: mx + (Math.random() - 0.5) * 24,
        y: my + (Math.random() - 0.5) * 24,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        size: 2.5 + Math.random() * 2.5,
        color,
      });
    }
  }

  addCallout(x: number, y: number, text: string, subtext: string | undefined, color: string): void {
    let targetY = y;
    for (let pass = 0; pass < 4; pass++) {
      const collides = this.callouts.some(
        (c) => Math.abs(c.x - x) < 130 && Math.abs(c.y - targetY) < 42
      );
      if (!collides) break;
      targetY -= 42;
    }
    this.callouts.push({
      x,
      y: targetY,
      vy: -32,
      text,
      subtext,
      color,
      life: 1.5,
      maxLife: 1.5,
    });
  }

  setViewport(w: number, h: number): void {
    this.viewWidth = Math.max(320, w);
    this.viewHeight = Math.max(240, h);
    // Fit vertical height smoothly while allowing horizontal side-scrolling
    const fitY = this.viewHeight / this.level.worldHeight;
    this.camZoom = Math.max(0.65, Math.min(1.25, fitY));
  }

  private snapCamera(): void {
    const visibleW = this.viewWidth / this.camZoom;
    const maxCamX = Math.max(0, this.level.worldWidth - visibleW);
    this.camX = Math.max(0, Math.min(maxCamX, this.operator.x - visibleW * 0.5));
    const visibleH = this.viewHeight / this.camZoom;
    this.camY = (this.level.worldHeight - visibleH) * 0.5;
  }

  screenToWorld(sx: number, sy: number): { x: number; y: number } {
    return {
      x: sx / this.camZoom + this.camX,
      y: sy / this.camZoom + this.camY,
    };
  }

  worldToScreen(wx: number, wy: number): { x: number; y: number } {
    return {
      x: (wx - this.camX) * this.camZoom,
      y: (wy - this.camY) * this.camZoom,
    };
  }

  /**
   * Main fixed/clamped timestep update.
   */
  step(dt: number): void {
    if (this.paused) return;
    const clampedDt = Math.min(0.05, Math.max(0.001, dt));
    this.elapsed += clampedDt;

    // Smooth background hue interpolation
    this.bgHueShift += (this.targetHueShift - this.bgHueShift) * Math.min(1, clampedDt * 2.2);
    if (this.screenShake > 0) {
      this.screenShake = Math.max(0, this.screenShake - clampedDt * 24);
    }

    // Update operator movement
    this.updateOperator(clampedDt);

    // Update dampeners
    for (const d of this.dampeners) {
      d.pulsePhase += clampedDt * 2.4;
    }

    // Atom-atom soft repulsion
    for (let i = 0; i < this.atoms.length; i++) {
      const a = this.atoms[i];
      for (let j = i + 1; j < this.atoms.length; j++) {
        const b = this.atoms[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 0.01;
        const minDist = a.radius + b.radius + 46;
        if (dist < minDist) {
          const force = (minDist - dist) * 5.2;
          const nx = dx / dist;
          const ny = dy / dist;
          a.vx -= nx * force * clampedDt;
          a.vy -= ny * force * clampedDt;
          b.vx += nx * force * clampedDt;
          b.vy += ny * force * clampedDt;
        }
      }
    }

    // Spring-damper bond physics & stress/wobble chain reaction
    const bondsToSnap: number[] = [];
    for (const bond of this.bonds) {
      const a = this.getAtomById(bond.atomA);
      const b = this.getAtomById(bond.atomB);
      if (!a || !b) continue;

      bond.electronPhase += clampedDt * (2.6 + bond.order * 0.8 + bond.deltaEN * 0.9);

      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy) || 0.01;
      const nx = dx / dist;
      const ny = dy / dist;

      const rest = getRestLength(bond.order, a.radius, b.radius);
      const k = getBondStiffness(bond.order);
      const stretch = dist - rest;

      const fx = nx * stretch * k;
      const fy = ny * stretch * k;
      a.vx += fx * clampedDt;
      a.vy += fy * clampedDt;
      b.vx -= fx * clampedDt;
      b.vy -= fy * clampedDt;

      // Check if bond midpoint is inside a Polarity Dampener field
      const mx = (a.x + b.x) * 0.5;
      const my = (a.y + b.y) * 0.5;
      bond.dampened = this.dampeners.some(
        (d) => Math.hypot(mx - d.x, my - d.y) <= d.radius
      );

      // Compute target stress
      const overbonded = a.isOverbonded || b.isOverbonded;
      const ionicExtreme = bond.polarity === 'ionic';
      let stressRate = -0.35; // natural calm recovery
      if (overbonded) {
        stressRate = 0.65;
      } else if (ionicExtreme) {
        stressRate = bond.dampened ? -0.45 : 0.34;
      } else if (bond.dampened) {
        stressRate = -0.7;
      }

      bond.stress = Math.max(0, Math.min(1, bond.stress + stressRate * clampedDt));
      bond.wobbleAmp = bond.stress > 0.2 ? bond.stress * (bond.dampened ? 3.5 : 10.5) : 0;

      if (bond.stress > 0.45) {
        bond.wobbleTimer += clampedDt;
        bond.shockCooldown -= clampedDt;
        // Apply perpendicular wobble impulse to atoms
        const perpX = -ny;
        const perpY = nx;
        const osc = Math.sin(this.elapsed * 22 + bond.id) * bond.stress * (bond.dampened ? 18 : 55);
        a.vx += perpX * osc * clampedDt;
        a.vy += perpY * osc * clampedDt;
        b.vx -= perpX * osc * clampedDt;
        b.vy -= perpY * osc * clampedDt;

        // Emit wobble shockwave chain reaction
        if (bond.shockCooldown <= 0 && this.screen === 'playing') {
          bond.shockCooldown = bond.dampened ? 2.4 : 1.55;
          const shockRadius = bond.dampened ? 95 : 290; // Dampener cuts shockwave radius by ~67-70%
          this.triggerWobbleShockwave(mx, my, shockRadius, bond.id, bond.dampened);
        }
      } else {
        bond.wobbleTimer = Math.max(0, bond.wobbleTimer - clampedDt);
      }

      // If severely over-bonded at max stress for too long, snap the extra bond!
      if (overbonded && bond.stress >= 0.99 && bond.wobbleTimer > 2.2 && this.screen === 'playing') {
        bondsToSnap.push(bond.id);
      }
    }

    for (const bid of bondsToSnap) {
      const b = this.bonds.find((x) => x.id === bid);
      if (b) {
        const a = this.getAtomById(b.atomA);
        const c = this.getAtomById(b.atomB);
        if (a && c) {
          this.addCallout(
            (a.x + c.x) * 0.5,
            (a.y + c.y) * 0.5 - 24,
            'OCTET OVERLOAD!',
            'Bond shifted',
            '#ef4444'
          );
        }
      }
      this.removeBondById(bid);
    }

    // Integrate atom velocities with gentle drag & arena bounds
    const padX = 74;
    const padTop = 104;
    const padBot = 92;
    for (const a of this.atoms) {
      // Subtle ambient float
      a.wobblePhase += clampedDt * 1.4;
      a.vx += Math.cos(a.wobblePhase) * 3.5 * clampedDt;
      a.vy += Math.sin(a.wobblePhase * 1.2) * 3.5 * clampedDt;

      // Viscous damping
      const drag = Math.pow(0.14, clampedDt);
      a.vx *= drag;
      a.vy *= drag;

      a.x += a.vx * clampedDt;
      a.y += a.vy * clampedDt;

      if (a.x < padX) {
        a.x = padX;
        a.vx = Math.abs(a.vx) * 0.5;
      } else if (a.x > this.level.worldWidth - padX) {
        a.x = this.level.worldWidth - padX;
        a.vx = -Math.abs(a.vx) * 0.5;
      }
      if (a.y < padTop) {
        a.y = padTop;
        a.vy = Math.abs(a.vy) * 0.5;
      } else if (a.y > this.level.worldHeight - padBot) {
        a.y = this.level.worldHeight - padBot;
        a.vy = -Math.abs(a.vy) * 0.5;
      }

      if (a.isSatisfied) {
        a.pulseTimer += clampedDt * 2.5;
      }
    }

    // Update shockwaves
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.radius += (sw.maxRadius - sw.radius) * Math.min(1, clampedDt * 5.5) + 45 * clampedDt;
      sw.alpha = Math.max(0, 1 - sw.radius / sw.maxRadius);
      if (sw.radius >= sw.maxRadius) {
        this.shockwaves.splice(i, 1);
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= clampedDt;
      p.x += p.vx * clampedDt;
      p.y += p.vy * clampedDt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    // Update floating callouts
    for (let i = this.callouts.length - 1; i >= 0; i--) {
      const c = this.callouts[i];
      c.life -= clampedDt;
      c.y += c.vy * clampedDt;
      c.vy *= 0.96;
      if (c.life <= 0) this.callouts.splice(i, 1);
    }

    // Re-evaluate targets continuously (so dampening an ionic bond stabilizes the molecule!)
    if (this.screen === 'playing') {
      this.recomputeChemistry(true);
      this.checkLevelCompletion(clampedDt);
    }

    // Smooth camera follow
    this.updateCamera(clampedDt);
  }

  private triggerWobbleShockwave(
    x: number,
    y: number,
    maxRadius: number,
    sourceBondId: number,
    dampened: boolean
  ): void {
    this.shockwaves.push({
      id: this.nextId++,
      x,
      y,
      radius: 14,
      maxRadius,
      alpha: dampened ? 0.45 : 0.85,
      color: dampened ? '#fbbf24' : '#f97316',
      dampened,
    });
    if (!dampened) {
      this.screenShake = Math.min(8, this.screenShake + 3.5);
      this.audio.playWobbleWarning();
    }

    // Chain reaction: nudge nearby atoms and add stress to nearby bonds
    for (const a of this.atoms) {
      const dx = a.x - x;
      const dy = a.y - y;
      const d = Math.hypot(dx, dy);
      if (d > 1 && d < maxRadius) {
        const push = (1 - d / maxRadius) * (dampened ? 35 : 135);
        a.vx += (dx / d) * push;
        a.vy += (dy / d) * push;
      }
    }

    for (const b of this.bonds) {
      if (b.id === sourceBondId) continue;
      const a = this.getAtomById(b.atomA);
      const c = this.getAtomById(b.atomB);
      if (!a || !c) continue;
      const mx = (a.x + c.x) * 0.5;
      const my = (a.y + c.y) * 0.5;
      const d = Math.hypot(mx - x, my - y);
      if (d < maxRadius) {
        const impact = (1 - d / maxRadius) * (dampened ? 0.12 : 0.48);
        b.stress = Math.min(1, b.stress + impact);
      }
    }
  }

  private checkLevelCompletion(dt: number): void {
    if (this.level.isSandbox || this.targets.length === 0) return;
    const allDone = this.targets.every((t) => t.satisfied);
    if (allDone) {
      this.stabilizedHoldTimer += dt;
      if (this.stabilizedHoldTimer >= 1.15) {
        this.screen = 'level_complete';
        const bonus = this.dampenerCharges * 100 + 300;
        this.score += bonus;
        this.audio.playLevelCompleteChime();
        this.callbacks.onScoreChange?.(this.score);
        this.callbacks.onLevelComplete?.(this.levelIndex, bonus);
      }
    } else {
      this.stabilizedHoldTimer = 0;
    }
  }

  private updateOperator(dt: number): void {
    if (this.screen === 'title') {
      // Gentle figure-eight patrol on title backdrop
      this.operator.x = 640 + Math.cos(this.elapsed * 0.7) * 210;
      this.operator.y = 350 + Math.sin(this.elapsed * 1.4) * 75;
      this.operator.angle = Math.atan2(
        Math.cos(this.elapsed * 1.4) * 1.4 * 75,
        -Math.sin(this.elapsed * 0.7) * 0.7 * 210
      );
      this.operator.thrust = 0.6;
      return;
    }

    let ix = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0) + this.gamepadMoveX;
    let iy = (this.keys.down ? 1 : 0) - (this.keys.up ? 1 : 0) + this.gamepadMoveY;

    const accel = 1350;
    if (Math.abs(ix) > 0.05 || Math.abs(iy) > 0.05) {
      // Manual keyboard/gamepad input clears click-to-glide target
      this.operator.targetX = null;
      this.operator.targetY = null;
      const len = Math.hypot(ix, iy);
      if (len > 1) {
        ix /= len;
        iy /= len;
      }
      this.operator.vx += ix * accel * dt;
      this.operator.vy += iy * accel * dt;
      this.operator.thrust = Math.min(1, this.operator.thrust + dt * 6);
    } else if (this.operator.targetX !== null && this.operator.targetY !== null) {
      const dx = this.operator.targetX - this.operator.x;
      const dy = this.operator.targetY - this.operator.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 10) {
        const speed = Math.min(440, dist * 5.2);
        this.operator.vx += ((dx / dist) * speed - this.operator.vx) * Math.min(1, dt * 8);
        this.operator.vy += ((dy / dist) * speed - this.operator.vy) * Math.min(1, dt * 8);
        this.operator.thrust = Math.min(1, dist / 120);
      } else {
        this.operator.targetX = null;
        this.operator.targetY = null;
        this.operator.thrust = Math.max(0, this.operator.thrust - dt * 5);
      }
    } else {
      this.operator.thrust = Math.max(0, this.operator.thrust - dt * 5);
    }

    const drag = Math.pow(0.035, dt);
    this.operator.vx *= drag;
    this.operator.vy *= drag;

    this.operator.x += this.operator.vx * dt;
    this.operator.y += this.operator.vy * dt;

    // Clamp to world
    this.operator.x = Math.max(40, Math.min(this.level.worldWidth - 40, this.operator.x));
    this.operator.y = Math.max(84, Math.min(this.level.worldHeight - 76, this.operator.y));

    const spd = Math.hypot(this.operator.vx, this.operator.vy);
    if (spd > 15) {
      const desiredAngle = Math.atan2(this.operator.vy, this.operator.vx);
      let diff = desiredAngle - this.operator.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.operator.angle += diff * Math.min(1, dt * 12);
    }
  }

  private updateCamera(dt: number): void {
    const visibleW = this.viewWidth / this.camZoom;
    const maxCamX = Math.max(0, this.level.worldWidth - visibleW);
    const desiredX = Math.max(0, Math.min(maxCamX, this.operator.x - visibleW * 0.5));
    this.camX += (desiredX - this.camX) * Math.min(1, dt * 5.5);

    const visibleH = this.viewHeight / this.camZoom;
    this.camY = (this.level.worldHeight - visibleH) * 0.5;
  }
}

function pointToSegmentDist(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 0.0001) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}
