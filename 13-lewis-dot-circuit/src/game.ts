import { SoundEngine } from './audio';
import { loadProgress, saveProgress, vibrate } from './platform';
import { computeUsedElectrons, inspectStructure, PUZZLES, recalcChemistry } from './puzzles';
import {
  BoardMetrics,
  computeBoardMetrics,
  computeUiButtons,
  layoutAtoms,
  renderGame,
  UiButtonRect,
} from './renderer';
import {
  GameHandle,
  GameStateSnapshot,
  InspectionResult,
  LightningArc,
  RuntimeAtom,
  RuntimeBond,
  SatelliteNode,
  ScreenState,
  SparkParticle,
  StylusTrailPoint,
} from './types';

const INITIAL_SHIFT_TIME = 180; // 3:00 shift
const ZAP_TIME_PENALTY = 10;

export class LewisDotCircuitGame {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private sound: SoundEngine;

  private screen: ScreenState = 'title';
  private levelIndex = 0;
  private score = 0;
  private bestScore = 0;
  private bestCleared = 0;
  private zaps = 0;
  private completedCount = 0;
  private shiftTime = INITIAL_SHIFT_TIME;

  private atoms: RuntimeAtom[] = [];
  private bonds: RuntimeBond[] = [];
  private satellites: SatelliteNode[] = [];
  private particles: SparkParticle[] = [];
  private arcs: LightningArc[] = [];
  private stylusTrail: StylusTrailPoint[] = [];

  private metrics: BoardMetrics;
  private buttons: UiButtonRect[] = [];

  private time = 0;
  private paused = false;
  private rafId = 0;
  private lastTimestamp = 0;

  private pointerX = 0;
  private pointerY = 0;
  private pointerActive = false;
  private isCoarsePointer = false;
  private hoveredAtomId: number | null = null;
  private hoveredBondId: number | null = null;
  private hoveredButtonId: UiButtonRect['id'] | null = null;
  private dragFromAtomId: number | null = null;
  private dragMoved = false;
  private pointerDownX = 0;
  private pointerDownY = 0;

  private eraseMode = false;
  private showHint = false;
  private statusMessage = 'Tap atoms for lone pairs · Tap or drag links for bonds';
  private statusTone: 'neutral' | 'error' | 'success' | 'warn' = 'neutral';

  private shakeTime = 0;
  private shakeMagnitude = 0;
  private chainTimer = 0;
  private bgImage: HTMLImageElement | null = null;

  private boundResize: () => void;
  private boundKeyDown: (e: KeyboardEvent) => void;
  private boundPointerDown: (e: PointerEvent) => void;
  private boundPointerMove: (e: PointerEvent) => void;
  private boundPointerUp: (e: PointerEvent) => void;
  private boundContextMenu: (e: MouseEvent) => void;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not acquire 2D canvas context');
    }
    this.ctx = ctx;
    this.sound = new SoundEngine(false);
    this.isCoarsePointer = window.matchMedia?.('(pointer: coarse)')?.matches ?? false;
    this.metrics = computeBoardMetrics(window.innerWidth || 1280, window.innerHeight || 720);

    // Load generated blueprint drafting surface
    const img = new Image();
    img.src = 'assets/backgrounds/blueprint_bg.png';
    this.bgImage = img;

    // Bind listeners
    this.boundResize = () => this.handleResize();
    this.boundKeyDown = (e) => this.handleKeyDown(e);
    this.boundPointerDown = (e) => this.handlePointerDown(e);
    this.boundPointerMove = (e) => this.handlePointerMove(e);
    this.boundPointerUp = (e) => this.handlePointerUp(e);
    this.boundContextMenu = (e) => this.handleContextMenu(e);

    window.addEventListener('resize', this.boundResize);
    window.addEventListener('keydown', this.boundKeyDown);
    this.canvas.addEventListener('pointerdown', this.boundPointerDown);
    window.addEventListener('pointermove', this.boundPointerMove);
    window.addEventListener('pointerup', this.boundPointerUp);
    this.canvas.addEventListener('contextmenu', this.boundContextMenu);

    this.loadLevel(0);
    this.handleResize();
    this.registerWindowHandle();

    // Hydrate saved progress asynchronously without blocking startup
    loadProgress().then((saved) => {
      this.bestScore = saved.bestScore;
      this.bestCleared = saved.bestCleared;
      this.sound.setMuted(saved.muted);
    });
  }

  public start(): void {
    this.lastTimestamp = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - this.lastTimestamp) / 1000));
      this.lastTimestamp = now;
      if (!this.paused) {
        this.step(dt);
      }
      this.render();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  public destroy(): void {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.boundResize);
    window.removeEventListener('keydown', this.boundKeyDown);
    this.canvas.removeEventListener('pointerdown', this.boundPointerDown);
    window.removeEventListener('pointermove', this.boundPointerMove);
    window.removeEventListener('pointerup', this.boundPointerUp);
    this.canvas.removeEventListener('contextmenu', this.boundContextMenu);
  }

  private registerWindowHandle(): void {
    const handle: GameHandle = {
      get state(): GameStateSnapshot {
        return self.getSnapshot();
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.step(dt);
        }
        this.render();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
        this.lastTimestamp = performance.now();
      },
      startShift: () => this.startShift(),
      inspectCircuit: () => this.inspectCircuit(),
      purgeFuse: () => this.purgeFuse(),
      solveCurrentForTest: () => this.solveCurrentForTest(),
    };
    const self = this;
    window.game = handle;
  }

  private getSnapshot(): GameStateSnapshot {
    const puzzle = PUZZLES[this.levelIndex] ?? PUZZLES[0];
    const used = computeUsedElectrons(this.atoms, this.bonds);
    const stabilized = this.atoms.filter((a) => a.octetState === 'satisfied').length;
    return {
      screen: this.screen === 'level_clear' ? 'playing' : this.screen,
      score: this.score,
      lives: Math.max(0, Math.ceil(this.shiftTime / 30)),
      levelIndex: this.levelIndex,
      totalLevels: PUZZLES.length,
      formula: puzzle.formula,
      remainingElectrons: puzzle.totalValence - used,
      totalValence: puzzle.totalValence,
      shiftTime: Number(this.shiftTime.toFixed(2)),
      zaps: this.zaps,
      completedCount: this.completedCount,
      eraseMode: this.eraseMode,
      muted: this.sound.isMuted(),
      player: {
        x: Math.round(this.pointerX),
        y: Math.round(this.pointerY),
        atomsStabilized: stabilized,
        totalAtoms: this.atoms.length,
      },
    };
  }

  private handleResize(): void {
    const w = Math.max(320, window.innerWidth || 1280);
    const h = Math.max(240, window.innerHeight || 720);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    this.metrics = computeBoardMetrics(w, h);
    layoutAtoms(this.atoms, this.metrics);
    this.buttons = computeUiButtons(this.screen, this.metrics);
    this.render();
  }

  private loadLevel(index: number): void {
    this.levelIndex = Math.max(0, Math.min(PUZZLES.length - 1, index));
    const puzzle = PUZZLES[this.levelIndex];

    this.atoms = puzzle.atoms.map((spec, idx) => ({
      spec,
      lonePairs: 0,
      x: 0,
      y: 0,
      radius: 34,
      electrons: 0,
      formalCharge: spec.valence,
      octetState: 'incomplete',
      pulsePhase: idx * 1.1,
      zapFlash: 0,
      snapGlow: 0,
    }));

    this.bonds = puzzle.bonds.map((spec) => ({
      spec,
      order: 0,
      zapFlash: 0,
      snapGlow: 0,
      hoverAmount: 0,
    }));

    // Create 6 ambient perimeter satellite nodes on left/right flanks clear of HUD bars
    const satAngles = [-0.46, 0, 0.46, Math.PI - 0.46, Math.PI, Math.PI + 0.46];
    this.satellites = satAngles.map((ang) => {
      const targetNx = Math.cos(ang) * 0.96;
      const targetNy = Math.sin(ang) * 0.84;
      return {
        nx: targetNx * 1.18,
        ny: targetNy * 1.18,
        targetNx,
        targetNy,
        snapped: 0,
        radius: 7,
        traceAngle: ang,
      };
    });

    recalcChemistry(this.atoms, this.bonds);
    layoutAtoms(this.atoms, this.metrics);

    this.showHint = false;
    this.eraseMode = false;
    this.statusTone = 'neutral';
    this.statusMessage = this.isCoarsePointer
      ? 'Tap links for bonds · Tap atoms for lone pairs'
      : 'Click/drag links for bonds · Click atoms for lone pairs · Right-click removes';
  }

  public startShift(): void {
    this.sound.unlock();
    this.sound.playUiClick();
    this.screen = 'playing';
    this.score = 0;
    this.zaps = 0;
    this.completedCount = 0;
    this.shiftTime = INITIAL_SHIFT_TIME;
    this.particles = [];
    this.arcs = [];
    this.chainTimer = 0;
    this.loadLevel(0);
    this.buttons = computeUiButtons(this.screen, this.metrics);
  }

  private getRemainingElectrons(): number {
    const puzzle = PUZZLES[this.levelIndex];
    return puzzle.totalValence - computeUsedElectrons(this.atoms, this.bonds);
  }

  private modifyBond(bond: RuntimeBond, decrement: boolean): void {
    if (this.screen !== 'playing') return;
    this.sound.unlock();

    if (decrement) {
      if (bond.order > 0) {
        bond.order = (bond.order - 1) as 0 | 1 | 2 | 3;
        recalcChemistry(this.atoms, this.bonds);
        this.sound.playBondSnap(bond.order);
        this.spawnBondSparks(bond, '#FFD166', 6);
        vibrate(10);
      }
      return;
    }

    const remaining = this.getRemainingElectrons();
    if (bond.order < 3 && remaining >= 2) {
      bond.order = (bond.order + 1) as 0 | 1 | 2 | 3;
      bond.snapGlow = 0.8;
      recalcChemistry(this.atoms, this.bonds);
      this.sound.playBondSnap(bond.order);
      this.spawnBondSparks(bond, '#00F5D4', 8);
      vibrate(12);
    } else if (bond.order > 0) {
      // Cycle back to 0 to refund electrons
      bond.order = 0;
      recalcChemistry(this.atoms, this.bonds);
      this.sound.playBondSnap(0);
      this.spawnBondSparks(bond, '#FFD166', 6);
      vibrate(8);
    } else {
      this.sound.playBudgetEmpty();
      this.setStatus('NO ELECTRONS LEFT: Remove a bond or lone pair to reallocate', 'warn');
    }
  }

  private modifyAtomLonePairs(atom: RuntimeAtom, decrement: boolean): void {
    if (this.screen !== 'playing') return;
    this.sound.unlock();

    const maxPairs = atom.spec.symbol === 'H' ? 1 : 4;
    if (decrement) {
      if (atom.lonePairs > 0) {
        atom.lonePairs -= 1;
        recalcChemistry(this.atoms, this.bonds);
        this.sound.playElectronTick(false, atom.lonePairs);
        this.spawnRadialSparks(atom.x, atom.y, '#FFD166', 5);
        vibrate(8);
      }
      return;
    }

    const remaining = this.getRemainingElectrons();
    if (atom.lonePairs < maxPairs && remaining >= 2) {
      atom.lonePairs += 1;
      recalcChemistry(this.atoms, this.bonds);
      this.sound.playElectronTick(true, atom.lonePairs);
      this.spawnRadialSparks(atom.x, atom.y, '#FFD166', 7);
      vibrate(10);
    } else if (atom.lonePairs > 0) {
      // Cycle back to 0 to refund
      atom.lonePairs = 0;
      recalcChemistry(this.atoms, this.bonds);
      this.sound.playElectronTick(false, 0);
      this.spawnRadialSparks(atom.x, atom.y, '#89B4D8', 5);
      vibrate(8);
    } else {
      this.sound.playBudgetEmpty();
      this.setStatus('NO ELECTRONS LEFT: Remove a bond or lone pair to reallocate', 'warn');
    }
  }

  public purgeFuse(): void {
    if (this.screen !== 'playing') return;
    this.sound.unlock();
    this.sound.playFusePurge();
    vibrate(25);

    // Scatter all placed electrons back to budget with dramatic sparks
    for (const atom of this.atoms) {
      if (atom.lonePairs > 0) {
        this.spawnRadialSparks(atom.x, atom.y, '#FFD166', 10);
        atom.lonePairs = 0;
      }
      atom.zapFlash = 0.5;
    }
    for (const bond of this.bonds) {
      if (bond.order > 0) {
        this.spawnBondSparks(bond, '#00F5D4', 10);
        bond.order = 0;
      }
      bond.zapFlash = 0.5;
    }

    recalcChemistry(this.atoms, this.bonds);
    this.shakeTime = 0.28;
    this.shakeMagnitude = 7;
    this.setStatus('FUSE PURGED: All valence electrons scattered back to budget', 'warn');
  }

  public inspectCircuit(): InspectionResult | null {
    if (this.screen !== 'playing') return null;
    this.sound.unlock();

    const puzzle = PUZZLES[this.levelIndex];
    const result = inspectStructure(puzzle, this.atoms, this.bonds);

    if (result.valid) {
      // Chain reaction completion!
      this.completedCount += 1;
      const basePoints = 250 + this.levelIndex * 50;
      const timeBonus = Math.round(Math.min(120, this.shiftTime * 0.5));
      this.score += basePoints + timeBonus;
      this.shiftTime = Math.min(INITIAL_SHIFT_TIME, this.shiftTime + 15); // +15s shift bonus

      this.sound.playChainReaction();
      vibrate(30);
      this.setStatus(`${result.reason} (+${basePoints + timeBonus} PT, +15s)`, 'success');

      for (const atom of this.atoms) {
        atom.snapGlow = 1.0;
        this.spawnRadialSparks(atom.x, atom.y, '#00F5D4', 14);
        this.particles.push({
          x: atom.x,
          y: atom.y,
          vx: 0,
          vy: 0,
          life: 0.65,
          maxLife: 0.65,
          color: '#00F5D4',
          size: atom.radius,
          kind: 'ring',
        });
      }
      for (const bond of this.bonds) {
        bond.snapGlow = 1.0;
      }

      this.screen = 'level_clear';
      this.chainTimer = 1.35;
      this.persistBest();
    } else {
      // Electrical zap + time penalty!
      this.zaps += 1;
      this.shiftTime = Math.max(0, this.shiftTime - ZAP_TIME_PENALTY);
      this.sound.playZap();
      vibrate(40);
      this.shakeTime = 0.35;
      this.shakeMagnitude = 10;

      this.setStatus(`ZAP (-${ZAP_TIME_PENALTY}s): ${result.reason}`, 'error');

      for (const atomId of result.unstableAtomIds) {
        const atom = this.atoms.find((a) => a.spec.id === atomId);
        if (atom) {
          atom.zapFlash = 1.0;
          this.spawnRadialSparks(atom.x, atom.y, '#FF4D6D', 12);
          this.spawnLightningArc(atom.x, atom.y, atom.x + (Math.random() - 0.5) * 90, atom.y + (Math.random() - 0.5) * 90, '#FF4D6D');
        }
      }
      for (const bondId of result.unstableBondIds) {
        const bond = this.bonds.find((b) => b.spec.id === bondId);
        if (bond) {
          bond.zapFlash = 1.0;
          const a = this.atoms.find((at) => at.spec.id === bond.spec.from);
          const b = this.atoms.find((at) => at.spec.id === bond.spec.to);
          if (a && b) {
            this.spawnLightningArc(a.x, a.y, b.x, b.y, '#FF4D6D');
          }
        }
      }

      if (this.shiftTime <= 0) {
        this.triggerShiftTimeout();
      }
    }

    return result;
  }

  private triggerShiftTimeout(): void {
    this.sound.playFusePurge();
    this.screen = 'gameover';
    this.buttons = computeUiButtons(this.screen, this.metrics);
    this.persistBest();
  }

  private persistBest(): void {
    if (this.score > this.bestScore || this.completedCount > this.bestCleared) {
      this.bestScore = Math.max(this.bestScore, this.score);
      this.bestCleared = Math.max(this.bestCleared, this.completedCount);
      saveProgress({
        bestScore: this.bestScore,
        bestCleared: this.bestCleared,
        muted: this.sound.isMuted(),
      });
    }
  }

  private setStatus(message: string, tone: 'neutral' | 'error' | 'success' | 'warn'): void {
    this.statusMessage = message;
    this.statusTone = tone;
  }

  private spawnRadialSparks(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 145;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6,
        color,
        size: 2.5 + Math.random() * 2.5,
        kind: 'spark',
      });
    }
  }

  private spawnBondSparks(bond: RuntimeBond, color: string, count: number): void {
    const a = this.atoms.find((at) => at.spec.id === bond.spec.from);
    const b = this.atoms.find((at) => at.spec.id === bond.spec.to);
    if (!a || !b) return;
    const mx = (a.x + b.x) * 0.5;
    const my = (a.y + b.y) * 0.5;
    this.spawnRadialSparks(mx, my, color, count);
  }

  private spawnLightningArc(x1: number, y1: number, x2: number, y2: number, color: string): void {
    const segments = 6;
    const pts: Array<{ x: number; y: number }> = [{ x: x1, y: y1 }];
    for (let i = 1; i < segments; i++) {
      const t = i / segments;
      pts.push({
        x: x1 + (x2 - x1) * t + (Math.random() - 0.5) * 26,
        y: y1 + (y2 - y1) * t + (Math.random() - 0.5) * 26,
      });
    }
    pts.push({ x: x2, y: y2 });
    this.arcs.push({ points: pts, life: 0.28, maxLife: 0.28, color });
  }

  public solveCurrentForTest(): void {
    // Deterministic helper for automated verification
    const puzzle = PUZZLES[this.levelIndex];
    for (const b of this.bonds) b.order = 0;
    for (const a of this.atoms) a.lonePairs = 0;

    switch (puzzle.id) {
      case 'h2o':
        this.bonds[0].order = 1;
        this.bonds[1].order = 1;
        this.atoms[0].lonePairs = 2;
        break;
      case 'ch4':
        this.bonds.forEach((b) => (b.order = 1));
        break;
      case 'nh3':
        this.bonds.forEach((b) => (b.order = 1));
        this.atoms[0].lonePairs = 1;
        break;
      case 'co2':
        this.bonds[0].order = 2;
        this.bonds[1].order = 2;
        this.atoms[0].lonePairs = 2;
        this.atoms[2].lonePairs = 2;
        break;
      case 'n2':
        this.bonds[0].order = 3;
        this.atoms[0].lonePairs = 1;
        this.atoms[1].lonePairs = 1;
        break;
      case 'hcn':
        this.bonds[0].order = 1;
        this.bonds[1].order = 3;
        this.atoms[2].lonePairs = 1;
        break;
      case 'ch2o':
        this.bonds[0].order = 2;
        this.bonds[1].order = 1;
        this.bonds[2].order = 1;
        this.atoms[1].lonePairs = 2;
        break;
      case 'o3':
        this.bonds[0].order = 2;
        this.bonds[1].order = 1;
        this.atoms[0].lonePairs = 1;
        this.atoms[1].lonePairs = 2;
        this.atoms[2].lonePairs = 3;
        break;
      case 'no3':
        this.bonds[0].order = 2;
        this.bonds[1].order = 1;
        this.bonds[2].order = 1;
        this.atoms[1].lonePairs = 2;
        this.atoms[2].lonePairs = 3;
        this.atoms[3].lonePairs = 3;
        break;
      case 'co3':
        this.bonds[0].order = 2;
        this.bonds[1].order = 1;
        this.bonds[2].order = 1;
        this.atoms[1].lonePairs = 2;
        this.atoms[2].lonePairs = 3;
        this.atoms[3].lonePairs = 3;
        break;
    }
    recalcChemistry(this.atoms, this.bonds);
  }

  public step(dt: number): void {
    this.time += dt;

    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
    }

    // Countdown shift timer during active play
    if (this.screen === 'playing') {
      this.shiftTime = Math.max(0, this.shiftTime - dt);
      if (this.shiftTime <= 0) {
        this.triggerShiftTimeout();
      }
    } else if (this.screen === 'level_clear') {
      this.chainTimer -= dt;
      // Snap perimeter satellite nodes smoothly into locked circuit position
      for (const sat of this.satellites) {
        sat.snapped = Math.min(1, sat.snapped + dt * 2.6);
      }
      if (this.chainTimer <= 0) {
        if (this.levelIndex + 1 < PUZZLES.length) {
          this.screen = 'playing';
          this.loadLevel(this.levelIndex + 1);
          this.buttons = computeUiButtons(this.screen, this.metrics);
        } else {
          this.screen = 'gameover';
          this.buttons = computeUiButtons(this.screen, this.metrics);
          this.persistBest();
        }
      }
    }

    // Decay atom/bond flashes
    for (const atom of this.atoms) {
      atom.zapFlash = Math.max(0, atom.zapFlash - dt * 2.2);
      atom.snapGlow = Math.max(0, atom.snapGlow - dt * 1.4);
    }
    for (const bond of this.bonds) {
      bond.zapFlash = Math.max(0, bond.zapFlash - dt * 2.2);
      bond.snapGlow = Math.max(0, bond.snapGlow - dt * 1.4);
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }

    // Update lightning arcs
    for (let i = this.arcs.length - 1; i >= 0; i--) {
      this.arcs[i].life -= dt;
      if (this.arcs[i].life <= 0) {
        this.arcs.splice(i, 1);
      }
    }

    // Update stylus trail
    for (let i = this.stylusTrail.length - 1; i >= 0; i--) {
      this.stylusTrail[i].age += dt;
      if (this.stylusTrail[i].age > 0.26) {
        this.stylusTrail.splice(i, 1);
      }
    }

    this.pollGamepad();
  }

  private pollGamepad(): void {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads[0];
    if (!pad) return;
    // A button (0) starts or inspects
    if (pad.buttons[0]?.pressed) {
      if (this.screen === 'title' || this.screen === 'gameover') {
        this.startShift();
      }
    }
  }

  private hitTestButton(x: number, y: number): UiButtonRect | null {
    for (const btn of this.buttons) {
      if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
        return btn;
      }
    }
    return null;
  }

  private hitTestAtom(x: number, y: number): RuntimeAtom | null {
    for (const atom of this.atoms) {
      const dist = Math.hypot(x - atom.x, y - atom.y);
      if (dist <= atom.radius + 14) {
        return atom;
      }
    }
    return null;
  }

  private hitTestBond(x: number, y: number): RuntimeBond | null {
    let best: RuntimeBond | null = null;
    let bestDist = 28;
    for (const bond of this.bonds) {
      const a = this.atoms.find((at) => at.spec.id === bond.spec.from);
      const b = this.atoms.find((at) => at.spec.id === bond.spec.to);
      if (!a || !b) continue;

      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const lenSq = dx * dx + dy * dy;
      if (lenSq < 1) continue;
      let t = ((x - a.x) * dx + (y - a.y) * dy) / lenSq;
      t = Math.max(0.18, Math.min(0.82, t));
      const px = a.x + t * dx;
      const py = a.y + t * dy;
      const d = Math.hypot(x - px, y - py);
      if (d < bestDist) {
        bestDist = d;
        best = bond;
      }
    }
    return best;
  }

  private getCanvasCoords(e: PointerEvent | MouseEvent): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }

  private handlePointerMove(e: PointerEvent): void {
    const { x, y } = this.getCanvasCoords(e);
    this.pointerX = x;
    this.pointerY = y;
    this.pointerActive = true;
    if (e.pointerType === 'touch') {
      this.isCoarsePointer = true;
    }

    this.stylusTrail.push({ x, y, age: 0 });
    if (this.stylusTrail.length > 20) {
      this.stylusTrail.shift();
    }

    if (this.dragFromAtomId !== null) {
      if (Math.hypot(x - this.pointerDownX, y - this.pointerDownY) > 16) {
        this.dragMoved = true;
      }
    }

    const btn = this.hitTestButton(x, y);
    this.hoveredButtonId = btn ? btn.id : null;
    if (btn || this.screen !== 'playing') {
      this.hoveredAtomId = null;
      this.hoveredBondId = null;
      return;
    }

    const atom = this.hitTestAtom(x, y);
    if (atom) {
      this.hoveredAtomId = atom.spec.id;
      this.hoveredBondId = null;
    } else {
      this.hoveredAtomId = null;
      const bond = this.hitTestBond(x, y);
      this.hoveredBondId = bond ? bond.spec.id : null;
    }
  }

  private handlePointerDown(e: PointerEvent): void {
    this.sound.unlock();
    const { x, y } = this.getCanvasCoords(e);
    this.pointerX = x;
    this.pointerY = y;
    this.pointerDownX = x;
    this.pointerDownY = y;
    this.pointerActive = true;
    this.dragMoved = false;

    if (e.pointerType === 'touch') {
      this.isCoarsePointer = true;
    }

    const isRightClick = e.button === 2;

    // 1. Check UI buttons first
    const btn = this.hitTestButton(x, y);
    if (btn) {
      this.handleButtonAction(btn.id);
      return;
    }

    // Allow tapping anywhere on title card / gameover to start if desired? Keep explicit CTA crisp.
    if (this.screen !== 'playing') {
      return;
    }

    // 2. Check Atom node
    const atom = this.hitTestAtom(x, y);
    if (atom) {
      if (isRightClick || this.eraseMode) {
        this.modifyAtomLonePairs(atom, true);
      } else {
        // Start potential drag-to-bond; if released on same atom, adds lone pair!
        this.dragFromAtomId = atom.spec.id;
      }
      return;
    }

    // 3. Check Bond slot
    const bond = this.hitTestBond(x, y);
    if (bond) {
      this.modifyBond(bond, isRightClick || this.eraseMode);
    }
  }

  private handlePointerUp(e: PointerEvent): void {
    if (this.dragFromAtomId === null) return;
    const fromId = this.dragFromAtomId;
    this.dragFromAtomId = null;

    if (this.screen !== 'playing') return;

    const { x, y } = this.getCanvasCoords(e);
    const targetAtom = this.hitTestAtom(x, y);

    if (this.dragMoved && targetAtom && targetAtom.spec.id !== fromId) {
      // Dragged between two adjacent atoms → increment connecting bond!
      const bond = this.bonds.find(
        (b) =>
          (b.spec.from === fromId && b.spec.to === targetAtom.spec.id) ||
          (b.spec.from === targetAtom.spec.id && b.spec.to === fromId),
      );
      if (bond) {
        this.modifyBond(bond, false);
        return;
      }
    }

    // Simple click/tap on atom → cycle/add lone pair
    if (!this.dragMoved || (targetAtom && targetAtom.spec.id === fromId)) {
      const atom = this.atoms.find((a) => a.spec.id === fromId);
      if (atom) {
        this.modifyAtomLonePairs(atom, false);
      }
    }
  }

  private handleContextMenu(e: MouseEvent): void {
    e.preventDefault();
  }

  private handleButtonAction(id: UiButtonRect['id']): void {
    this.sound.unlock();
    switch (id) {
      case 'start':
      case 'restart':
        this.startShift();
        break;
      case 'inspect':
        this.inspectCircuit();
        break;
      case 'purge':
        this.purgeFuse();
        break;
      case 'erase':
        this.eraseMode = !this.eraseMode;
        this.sound.playUiClick();
        this.setStatus(
          this.eraseMode
            ? 'ERASE MODE ON: Tap any bond or atom to refund 2 e⁻'
            : 'ERASE MODE OFF: Tap links for bonds · Tap atoms for lone pairs',
          'neutral',
        );
        break;
      case 'hint':
        this.showHint = !this.showHint;
        this.sound.playUiClick();
        break;
      case 'mute': {
        const muted = this.sound.toggleMute();
        saveProgress({
          bestScore: this.bestScore,
          bestCleared: this.bestCleared,
          muted,
        });
        break;
      }
    }
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      if (this.screen === 'title' || this.screen === 'gameover') {
        this.startShift();
      } else if (this.screen === 'playing') {
        this.inspectCircuit();
      }
    } else if (e.code === 'KeyR' || e.code === 'Backspace') {
      if (this.screen === 'playing') {
        e.preventDefault();
        this.purgeFuse();
      }
    } else if (e.code === 'KeyE') {
      if (this.screen === 'playing') {
        this.handleButtonAction('erase');
      }
    } else if (e.code === 'KeyH') {
      if (this.screen === 'playing') {
        this.handleButtonAction('hint');
      }
    } else if (e.code === 'KeyM') {
      this.handleButtonAction('mute');
    }
  }

  private render(): void {
    const puzzle = PUZZLES[this.levelIndex] ?? PUZZLES[0];
    renderGame(
      this.ctx,
      {
        screen: this.screen,
        time: this.time,
        puzzle,
        levelIndex: this.levelIndex,
        totalLevels: PUZZLES.length,
        atoms: this.atoms,
        bonds: this.bonds,
        satellites: this.satellites,
        particles: this.particles,
        arcs: this.arcs,
        stylusTrail: this.stylusTrail,
        pointerX: this.pointerX,
        pointerY: this.pointerY,
        pointerActive: this.pointerActive,
        isCoarsePointer: this.isCoarsePointer,
        hoveredAtomId: this.hoveredAtomId,
        hoveredBondId: this.hoveredBondId,
        hoveredButtonId: this.hoveredButtonId,
        dragFromAtomId: this.dragFromAtomId,
        remainingElectrons: this.getRemainingElectrons(),
        shiftTime: this.shiftTime,
        score: this.score,
        bestScore: this.bestScore,
        zaps: this.zaps,
        completedCount: this.completedCount,
        eraseMode: this.eraseMode,
        showHint: this.showHint,
        muted: this.sound.isMuted(),
        statusMessage: this.statusMessage,
        statusTone: this.statusTone,
        shakeTime: this.shakeTime,
        shakeMagnitude: this.shakeMagnitude,
        chainProgress: this.screen === 'level_clear' ? 1 - Math.max(0, this.chainTimer / 1.35) : 0,
        bgImage: this.bgImage,
      },
      this.metrics,
      this.buttons,
    );
  }
}
