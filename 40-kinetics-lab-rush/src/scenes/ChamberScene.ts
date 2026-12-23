import Phaser from 'phaser';
import {
  ROUNDS,
  UPGRADES,
  createInitialUpgrades,
  getUpgradeCost,
} from '../config';
import { AudioManager } from '../systems/AudioManager';
import { bus } from '../systems/EventBus';
import { loadSave, persistSave } from '../platform';
import {
  ChamberControls,
  FailReason,
  RoundConfig,
  ScreenState,
  TelemetrySnapshot,
  UpgradeId,
  UpgradeLevels,
} from '../types';

type ParticleKind = 'A' | 'B' | 'SOLID' | 'IMPURITY';

interface SimParticle {
  id: number;
  kind: ParticleKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  angVel: number;
  radius: number;
  solidTier: number; // 3 = large chunk, 2 = medium, 1 = fine powder
  cooldown: number;
  sprite: Phaser.GameObjects.Image;
  ring?: Phaser.GameObjects.Arc;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
  gravity: number;
}

interface ShockRing {
  x: number;
  y: number;
  r: number;
  maxR: number;
  life: number;
  maxLife: number;
  color: number;
  lineWidth: number;
}

interface ProductFlyer {
  sprite: Phaser.GameObjects.Image;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

interface FloatingCue {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
  maxLife: number;
}

interface LaserBeam {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  life: number;
  maxLife: number;
}

export class ChamberScene extends Phaser.Scene {
  public audio!: AudioManager;

  private screen: ScreenState = 'title';
  private failReason: FailReason = null;
  private roundIndex = 0;
  private yieldCount = 0;
  private timeLeft = 45;
  private heat = 15;
  private credits = 0;
  private score = 0;
  private bestScore = 0;
  private bestRound = 1;
  private lastRoundBonus = 0;
  private effectiveCollisions = 0;
  private ineffectiveCollisions = 0;
  private impuritiesZapped = 0;
  private paused = false;

  // Target vs smoothed controls (Precision Dials makes smoothing snappier)
  private targetControls: ChamberControls = {
    temperature: 48,
    concentration: 55,
    catalyst: 30,
  };
  private controls: ChamberControls = {
    temperature: 48,
    concentration: 55,
    catalyst: 30,
  };

  private upgrades: UpgradeLevels = createInitialUpgrades();

  // Timers & boosts
  private multiplier = 1.0;
  private multiplierTimeLeft = 0;
  private solidSpawnTimer = 0;
  private impuritySpawnTimer = 4.5;
  private autoCrushTimer = 4.5;
  private alarmTimer = 0;
  private cyanShowerTimer = 0;
  private cueCooldown = 0;
  private telemetryTimer = 0;
  private nextParticleId = 1;

  // Chamber bounds in viewport pixels
  private chamberRect = new Phaser.Geom.Rectangle(40, 80, 1200, 520);

  // Phaser display layers
  private bgFloor!: Phaser.GameObjects.Image;
  private frameGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private deckFxGfx!: Phaser.GameObjects.Graphics;
  private catalystPads: Phaser.GameObjects.Image[] = [];
  private particles: SimParticle[] = [];
  private sparks: SparkParticle[] = [];
  private deckSparks: SparkParticle[] = [];
  private rings: ShockRing[] = [];
  private flyers: ProductFlyer[] = [];
  private cues: FloatingCue[] = [];
  private lasers: LaserBeam[] = [];

  // Keyboard & resize references
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private keyHandlersBound = false;
  private spaceKey?: Phaser.Input.Keyboard.Key;
  private zKey?: Phaser.Input.Keyboard.Key;
  private gamepadCooldown = 0;

  constructor() {
    super({ key: 'ChamberScene' });
  }

  public preload(): void {
    this.load.image('chamber_floor', 'assets/backgrounds/chamber_floor.png');
    this.load.image('reactant_a', 'assets/sprites/reactant_a.png');
    this.load.image('reactant_b', 'assets/sprites/reactant_b.png');
    this.load.image('solid_chunk', 'assets/sprites/solid_chunk.png');
    this.load.image('impurity', 'assets/sprites/impurity.png');
    this.load.image('product_crystal', 'assets/sprites/product_crystal.png');
    this.load.image('catalyst_pad', 'assets/sprites/catalyst_pad.png');
  }

  public create(): void {
    if (!this.audio) {
      this.audio = new AudioManager();
    }

    // Reset display arrays on scene restart
    this.particles = [];
    this.sparks = [];
    this.deckSparks = [];
    this.rings = [];
    this.flyers = [];
    this.cues = [];
    this.lasers = [];
    this.catalystPads = [];

    // Floor backdrop
    this.bgFloor = this.add.image(0, 0, 'chamber_floor').setDepth(0);

    // Catalyst pads on floor (3 pads across the chamber)
    for (let i = 0; i < 3; i++) {
      const pad = this.add
        .image(0, 0, 'catalyst_pad')
        .setDepth(2)
        .setAlpha(0)
        .setScale(0.42);
      this.catalystPads.push(pad);
    }

    // Chamber frame & in-chamber VFX graphics
    this.frameGfx = this.add.graphics().setDepth(3);
    this.fxGfx = this.add.graphics().setDepth(25);
    this.deckFxGfx = this.add.graphics().setDepth(40);

    this.computeLayout(this.scale.width, this.scale.height);

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.computeLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    // Direct tap/click inside the chamber to zap impurities or crush solid chunks
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.audio.unlock();
      if (this.screen !== 'playing' || this.paused) return;
      this.handleChamberTap(pointer.x, pointer.y);
    });

    // Keyboard shortcuts
    if (this.input.keyboard && !this.keyHandlersBound) {
      this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.zKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Z);
      this.keyHandlersBound = true;
    }

    // Load saved bests asynchronously without blocking boot
    void loadSave().then((save) => {
      this.bestScore = save.bestScore;
      this.bestRound = save.bestRound;
    });

    // Wire UI EventBus
    this.bindBusEvents();

    // Cleanup on shutdown
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      this.unbindBusEvents();
      this.keyHandlersBound = false;
    });

    // Seed live attract-mode chamber behind Title screen
    this.screen = 'title';
    this.seedAttractChamber();
    this.emitTelemetry();
  }

  private onStart = (): void => {
    this.audio.unlock();
    this.startNewShift();
  };

  private onControls = (partial: Partial<ChamberControls>): void => {
    this.audio.unlock();
    this.setControls(partial);
  };

  private onCrush = (): void => {
    this.audio.unlock();
    this.crushSolids();
  };

  private onZap = (): void => {
    this.audio.unlock();
    this.zapImpurity();
  };

  private onBuy = (id: UpgradeId): void => {
    this.audio.unlock();
    this.buyUpgrade(id);
  };

  private onNextRound = (): void => {
    this.audio.unlock();
    this.nextRound();
  };

  private onRetry = (): void => {
    this.audio.unlock();
    this.retryRound();
  };

  private onNewShift = (): void => {
    this.audio.unlock();
    this.startNewShift();
  };

  private onToggleMute = (): void => {
    this.audio.unlock();
    this.audio.toggleMute();
    this.emitTelemetry();
  };

  private onTogglePause = (): void => {
    this.audio.unlock();
    if (this.screen !== 'playing') return;
    this.paused = !this.paused;
    this.audio.play('click');
    this.emitTelemetry();
  };

  private bindBusEvents(): void {
    bus.on('ui:start', this.onStart);
    bus.on('ui:controls', this.onControls);
    bus.on('ui:crush', this.onCrush);
    bus.on('ui:zap', this.onZap);
    bus.on('ui:buy', this.onBuy);
    bus.on('ui:nextRound', this.onNextRound);
    bus.on('ui:retry', this.onRetry);
    bus.on('ui:newShift', this.onNewShift);
    bus.on('ui:toggleMute', this.onToggleMute);
    bus.on('ui:togglePause', this.onTogglePause);
  }

  private unbindBusEvents(): void {
    bus.off('ui:start', this.onStart);
    bus.off('ui:controls', this.onControls);
    bus.off('ui:crush', this.onCrush);
    bus.off('ui:zap', this.onZap);
    bus.off('ui:buy', this.onBuy);
    bus.off('ui:nextRound', this.onNextRound);
    bus.off('ui:retry', this.onRetry);
    bus.off('ui:newShift', this.onNewShift);
    bus.off('ui:toggleMute', this.onToggleMute);
    bus.off('ui:togglePause', this.onTogglePause);
  }

  private computeLayout(w: number, h: number): void {
    const compact = w <= 920 || h <= 460;
    const topMargin = compact ? 58 : 74;
    const bottomMargin = compact ? 74 : 96;
    const sideMargin = compact ? 14 : 26;

    const cw = Math.max(260, w - sideMargin * 2);
    const ch = Math.max(160, h - topMargin - bottomMargin);
    this.chamberRect.setTo(sideMargin, topMargin, cw, ch);

    if (this.bgFloor) {
      this.bgFloor.setPosition(w * 0.5, h * 0.5);
      const scaleX = w / this.bgFloor.width;
      const scaleY = h / this.bgFloor.height;
      this.bgFloor.setScale(Math.max(scaleX, scaleY));
    }

    // Position catalyst pads evenly across chamber interior
    const padScale = Phaser.Math.Clamp(Math.min(cw, ch) / 760, 0.24, 0.50);
    this.catalystPads.forEach((pad, idx) => {
      const frac = (idx + 1) / (this.catalystPads.length + 1);
      pad.setPosition(
        this.chamberRect.x + this.chamberRect.width * frac,
        this.chamberRect.centerY
      );
      pad.setScale(padScale);
    });

    // Keep existing particles inside resized chamber bounds
    for (const p of this.particles) {
      p.x = Phaser.Math.Clamp(
        p.x,
        this.chamberRect.left + p.radius + 4,
        this.chamberRect.right - p.radius - 4
      );
      p.y = Phaser.Math.Clamp(
        p.y,
        this.chamberRect.top + p.radius + 4,
        this.chamberRect.bottom - p.radius - 4
      );
      p.sprite.setPosition(p.x, p.y);
    }
  }

  public getCurrentRound(): RoundConfig {
    return ROUNDS[Math.min(this.roundIndex, ROUNDS.length - 1)];
  }

  public startNewShift(): void {
    this.roundIndex = 0;
    this.score = 0;
    this.credits = 0;
    this.upgrades = createInitialUpgrades();
    this.startRound(0);
  }

  public retryRound(): void {
    this.startRound(this.roundIndex);
  }

  public nextRound(): void {
    if (this.roundIndex + 1 >= ROUNDS.length) {
      this.screen = 'victory';
      this.emitTelemetry();
      return;
    }
    this.roundIndex += 1;
    this.startRound(this.roundIndex);
  }

  private startRound(idx: number): void {
    this.roundIndex = idx;
    const cfg = this.getCurrentRound();
    this.screen = 'playing';
    this.failReason = null;
    this.paused = false;
    this.yieldCount = 0;
    this.timeLeft = cfg.durationSec;
    this.heat = 14;
    this.multiplier = 1.0;
    this.multiplierTimeLeft = 0;
    this.effectiveCollisions = 0;
    this.ineffectiveCollisions = 0;
    this.impuritiesZapped = 0;
    this.lastRoundBonus = 0;

    this.targetControls = {
      temperature: 46,
      concentration: 55,
      catalyst: 30,
    };
    this.controls = { ...this.targetControls };

    this.solidSpawnTimer = cfg.solidRespawnSec;
    this.impuritySpawnTimer = Math.max(4.5, cfg.impurityIntervalSec * 0.6);
    this.autoCrushTimer = Math.max(2.2, 6.0 - this.upgrades.autoCrusher * 1.4);

    this.clearEntities();

    // Seed initial reactants + solid chunks
    const targetReactants = this.getDesiredReactantCount();
    for (let i = 0; i < targetReactants; i++) {
      this.spawnParticle(i % 2 === 0 ? 'A' : 'B');
    }
    for (let i = 0; i < cfg.initialSolids; i++) {
      this.spawnSolidChunk(3);
    }

    this.audio.play('click');
    this.emitTelemetry();
  }

  private seedAttractChamber(): void {
    this.clearEntities();
    for (let i = 0; i < 16; i++) {
      this.spawnParticle(i % 2 === 0 ? 'A' : 'B');
    }
    for (let i = 0; i < 3; i++) {
      this.spawnSolidChunk(3);
    }
  }

  private clearEntities(): void {
    for (const p of this.particles) {
      p.sprite.destroy();
      p.ring?.destroy();
    }
    this.particles = [];
    for (const f of this.flyers) {
      f.sprite.destroy();
    }
    this.flyers = [];
    for (const c of this.cues) {
      c.text.destroy();
    }
    this.cues = [];
    this.sparks = [];
    this.deckSparks = [];
    this.rings = [];
    this.lasers = [];
  }

  public setControls(partial: Partial<ChamberControls>): void {
    if (typeof partial.temperature === 'number') {
      this.targetControls.temperature = Phaser.Math.Clamp(partial.temperature, 0, 100);
    }
    if (typeof partial.concentration === 'number') {
      this.targetControls.concentration = Phaser.Math.Clamp(partial.concentration, 15, 100);
    }
    if (typeof partial.catalyst === 'number') {
      this.targetControls.catalyst = Phaser.Math.Clamp(partial.catalyst, 0, 100);
    }
    this.audio.play('click', 90);
    this.emitTelemetry();
  }

  public buyUpgrade(id: UpgradeId): boolean {
    const def = UPGRADES.find((u) => u.id === id);
    if (!def) return false;
    const cur = this.upgrades[id];
    if (cur >= def.maxLevel) return false;
    const cost = getUpgradeCost(def, cur);
    if (this.credits < cost) return false;
    this.credits -= cost;
    this.upgrades[id] = cur + 1;
    this.audio.play('upgrade');
    this.emitTelemetry();
    return true;
  }

  private getDesiredReactantCount(): number {
    // 15%..100% -> 10..34 reactant molecules
    return Math.round(6 + (this.controls.concentration / 100) * 28);
  }

  private getTargetSpeed(): number {
    // Temperature 0..100 -> base speed 95..350 px/s
    return 95 + (this.controls.temperature / 100) * 255;
  }

  private getEffectiveEa(): number {
    const cfg = this.getCurrentRound();
    const catFactor = this.controls.catalyst / 100;
    const matrixBonus = 1 + this.upgrades.catalystMatrix * 0.14;
    // Catalyst lowers activation energy barrier significantly (up to ~46% reduction)
    const reduction = Math.min(0.56, catFactor * 0.36 * matrixBonus);
    return Math.max(18, cfg.baseEa * (1 - reduction));
  }

  private getAvgKENormalized(): number {
    // Maps temperature 0..100 plus boost to 14..98 scale matching Ea meter
    const boostAdd = this.multiplier > 1 ? 10 : 0;
    return Phaser.Math.Clamp(16 + this.controls.temperature * 0.8 + boostAdd, 0, 100);
  }

  private getParticleScale(kind: ParticleKind, solidTier = 3): number {
    const base = Phaser.Math.Clamp(Math.min(this.chamberRect.width, this.chamberRect.height) / 560, 0.72, 1.08);
    if (kind === 'SOLID') {
      if (solidTier === 3) return 0.21 * base;
      if (solidTier === 2) return 0.15 * base;
      return 0.105 * base;
    }
    if (kind === 'IMPURITY') return 0.18 * base;
    return 0.145 * base;
  }

  private spawnParticle(kind: 'A' | 'B'): void {
    const scale = this.getParticleScale(kind);
    const radius = 112 * scale;
    const margin = radius + 10;
    const x = Phaser.Math.FloatBetween(
      this.chamberRect.left + margin,
      this.chamberRect.right - margin
    );
    const y = Phaser.Math.FloatBetween(
      this.chamberRect.top + margin,
      this.chamberRect.bottom - margin
    );
    const spd = this.getTargetSpeed() * Phaser.Math.FloatBetween(0.82, 1.18);
    const dir = Phaser.Math.FloatBetween(0, Math.PI * 2);

    const sprite = this.add
      .image(x, y, kind === 'A' ? 'reactant_a' : 'reactant_b')
      .setScale(scale)
      .setDepth(10);

    this.particles.push({
      id: this.nextParticleId++,
      kind,
      x,
      y,
      vx: Math.cos(dir) * spd,
      vy: Math.sin(dir) * spd,
      angle: Phaser.Math.FloatBetween(0, Math.PI * 2),
      angVel: Phaser.Math.FloatBetween(-2.6, 2.6),
      radius,
      solidTier: 0,
      cooldown: 0.25,
      sprite,
    });
  }

  private spawnSolidChunk(tier: number, x?: number, y?: number): void {
    const scale = this.getParticleScale('SOLID', tier);
    const radius = 115 * scale;
    const margin = radius + 14;
    const px =
      x ??
      Phaser.Math.FloatBetween(
        this.chamberRect.left + margin,
        this.chamberRect.right - margin
      );
    const py =
      y ??
      Phaser.Math.FloatBetween(
        this.chamberRect.top + margin,
        this.chamberRect.bottom - margin
      );
    const baseSpd = tier === 3 ? 36 : tier === 2 ? 78 : 145;
    const dir = Phaser.Math.FloatBetween(0, Math.PI * 2);

    const sprite = this.add
      .image(px, py, 'solid_chunk')
      .setScale(scale)
      .setDepth(9);

    this.particles.push({
      id: this.nextParticleId++,
      kind: 'SOLID',
      x: px,
      y: py,
      vx: Math.cos(dir) * baseSpd,
      vy: Math.sin(dir) * baseSpd,
      angle: Phaser.Math.FloatBetween(0, Math.PI * 2),
      angVel: Phaser.Math.FloatBetween(-1.2, 1.2),
      radius,
      solidTier: tier,
      cooldown: 0.2,
      sprite,
    });
  }

  private spawnImpurity(): void {
    const scale = this.getParticleScale('IMPURITY');
    const radius = 104 * scale;
    // Enter from one of the 4 edges
    const edge = Phaser.Math.Between(0, 3);
    let x = this.chamberRect.centerX;
    let y = this.chamberRect.centerY;
    if (edge === 0) {
      x = this.chamberRect.left + radius + 8;
      y = Phaser.Math.FloatBetween(this.chamberRect.top + 30, this.chamberRect.bottom - 30);
    } else if (edge === 1) {
      x = this.chamberRect.right - radius - 8;
      y = Phaser.Math.FloatBetween(this.chamberRect.top + 30, this.chamberRect.bottom - 30);
    } else if (edge === 2) {
      x = Phaser.Math.FloatBetween(this.chamberRect.left + 30, this.chamberRect.right - 30);
      y = this.chamberRect.top + radius + 8;
    } else {
      x = Phaser.Math.FloatBetween(this.chamberRect.left + 30, this.chamberRect.right - 30);
      y = this.chamberRect.bottom - radius - 8;
    }

    const toCenter = Math.atan2(this.chamberRect.centerY - y, this.chamberRect.centerX - x);
    const spd = 72 + this.roundIndex * 10;

    const sprite = this.add.image(x, y, 'impurity').setScale(scale).setDepth(14);
    const ring = this.add
      .circle(x, y, radius + 10)
      .setStrokeStyle(2, 0x8cff2e, 0.7)
      .setDepth(13);

    this.particles.push({
      id: this.nextParticleId++,
      kind: 'IMPURITY',
      x,
      y,
      vx: Math.cos(toCenter) * spd,
      vy: Math.sin(toCenter) * spd,
      angle: 0,
      angVel: 2.2,
      radius,
      solidTier: 0,
      cooldown: 0,
      sprite,
      ring,
    });

    this.rings.push({
      x,
      y,
      r: radius,
      maxR: radius + 46,
      life: 0.45,
      maxLife: 0.45,
      color: 0x8cff2e,
      lineWidth: 2.5,
    });
  }

  public crushSolids(target?: SimParticle): void {
    if (this.screen !== 'playing' || this.paused) return;
    const candidates = target
      ? [target]
      : this.particles.filter((p) => p.kind === 'SOLID' && p.solidTier > 1);

    if (candidates.length === 0) return;

    // Crush up to 2 chunks per press (or the tapped chunk)
    const toCrush = target ? candidates : candidates.slice(0, 2 + Math.floor(this.upgrades.autoCrusher / 2));
    let crushedAny = false;

    for (const chunk of toCrush) {
      const idx = this.particles.indexOf(chunk);
      if (idx === -1) continue;
      crushedAny = true;
      const cx = chunk.x;
      const cy = chunk.y;
      const nextTier = Math.max(1, chunk.solidTier - 1);
      const count = nextTier === 2 ? 2 : 3 + (this.upgrades.autoCrusher > 0 ? 1 : 0);

      chunk.sprite.destroy();
      chunk.ring?.destroy();
      this.particles.splice(idx, 1);

      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + Phaser.Math.FloatBetween(-0.3, 0.3);
        const offset = 14;
        this.spawnSolidChunk(
          nextTier,
          Phaser.Math.Clamp(cx + Math.cos(ang) * offset, this.chamberRect.left + 16, this.chamberRect.right - 16),
          Phaser.Math.Clamp(cy + Math.sin(ang) * offset, this.chamberRect.top + 16, this.chamberRect.bottom - 16)
        );
      }

      this.emitSparks(cx, cy, 12, 0xffaa2b);
      this.rings.push({
        x: cx,
        y: cy,
        r: 10,
        maxR: 54,
        life: 0.3,
        maxLife: 0.3,
        color: 0xffaa2b,
        lineWidth: 2.5,
      });
    }

    if (crushedAny) {
      this.audio.play('crush', 80);
      this.spawnCue(
        toCrush[0].x,
        toCrush[0].y - 12,
        '+SURFACE AREA',
        '#ffca57'
      );
      this.emitTelemetry();
    }
  }

  public zapImpurity(target?: SimParticle): boolean {
    if (this.screen !== 'playing' || this.paused) return false;
    const imp = target ?? this.particles.find((p) => p.kind === 'IMPURITY');
    if (!imp) return false;

    const idx = this.particles.indexOf(imp);
    if (idx === -1) return false;

    const ix = imp.x;
    const iy = imp.y;
    imp.sprite.destroy();
    imp.ring?.destroy();
    this.particles.splice(idx, 1);

    // Neon cyan zap laser from bottom observation deck center to impurity
    this.lasers.push({
      x1: this.chamberRect.centerX,
      y1: this.chamberRect.bottom + 8,
      x2: ix,
      y2: iy,
      life: 0.24,
      maxLife: 0.24,
    });

    // Trigger 2.0x Cyan Efficiency Speed Multiplier + cyan spark shower across deck!
    this.impuritiesZapped += 1;
    const bonusDuration = 7.0 + this.upgrades.impurityScanner * 2.5;
    this.multiplier = 2.0;
    this.multiplierTimeLeft = Math.max(this.multiplierTimeLeft, bonusDuration);

    const creditReward = 25 + this.upgrades.impurityScanner * 15;
    this.credits += creditReward;
    this.score += 120;

    this.emitSparks(ix, iy, 26, 0x00f0ff);
    this.emitSparks(ix, iy, 12, 0x8cff2e);
    this.rings.push({
      x: ix,
      y: iy,
      r: 8,
      maxR: 88,
      life: 0.42,
      maxLife: 0.42,
      color: 0x00f0ff,
      lineWidth: 3.5,
    });
    this.triggerDeckCyanShower(48);
    this.spawnCue(ix, iy - 16, `2.0x BOOST! +${creditReward} CR`, '#00f0ff');
    this.audio.play('zap', 120);
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(18);
    }
    this.emitTelemetry();
    return true;
  }

  private handleChamberTap(x: number, y: number): void {
    if (!this.chamberRect.contains(x, y)) return;

    // 1. Prioritize rogue impurities with generous touch target (>= 44px radius)
    let bestImp: SimParticle | null = null;
    let bestImpDist = 52;
    for (const p of this.particles) {
      if (p.kind !== 'IMPURITY') continue;
      const d = Phaser.Math.Distance.Between(x, y, p.x, p.y);
      if (d < bestImpDist) {
        bestImpDist = d;
        bestImp = p;
      }
    }
    if (bestImp) {
      this.zapImpurity(bestImp);
      return;
    }

    // 2. Otherwise check if player tapped a crushable solid chunk
    let bestSolid: SimParticle | null = null;
    let bestSolidDist = 48;
    for (const p of this.particles) {
      if (p.kind !== 'SOLID' || p.solidTier <= 1) continue;
      const d = Phaser.Math.Distance.Between(x, y, p.x, p.y);
      if (d < bestSolidDist) {
        bestSolidDist = d;
        bestSolid = p;
      }
    }
    if (bestSolid) {
      this.crushSolids(bestSolid);
    }
  }

  private emitSparks(x: number, y: number, count: number, color: number): void {
    for (let i = 0; i < count; i++) {
      if (this.sparks.length > 260) this.sparks.shift();
      const ang = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const spd = Phaser.Math.FloatBetween(60, 260);
      const maxLife = Phaser.Math.FloatBetween(0.22, 0.55);
      this.sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: maxLife,
        maxLife,
        size: Phaser.Math.FloatBetween(2, 4.5),
        color,
        gravity: 0,
      });
    }
  }

  private triggerDeckCyanShower(count: number): void {
    const w = this.scale.width;
    const h = this.scale.height;
    for (let i = 0; i < count; i++) {
      if (this.deckSparks.length > 220) this.deckSparks.shift();
      const maxLife = Phaser.Math.FloatBetween(0.7, 1.45);
      this.deckSparks.push({
        x: Phaser.Math.FloatBetween(20, w - 20),
        y: Phaser.Math.FloatBetween(10, h * 0.25),
        vx: Phaser.Math.FloatBetween(-55, 55),
        vy: Phaser.Math.FloatBetween(120, 300),
        life: maxLife,
        maxLife,
        size: Phaser.Math.FloatBetween(2.5, 5.5),
        color: i % 3 === 0 ? 0xffffff : 0x00f0ff,
        gravity: 190,
      });
    }
  }

  private spawnCue(x: number, y: number, msg: string, color: string): void {
    if (this.cues.length > 14) {
      const old = this.cues.shift();
      old?.text.destroy();
    }
    const text = this.add
      .text(x, y, msg, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color,
        stroke: '#050812',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(30);

    this.cues.push({
      text,
      vy: -36,
      life: 0.85,
      maxLife: 0.85,
    });
  }

  private spawnProductFlyer(x: number, y: number): void {
    const sprite = this.add
      .image(x, y, 'product_crystal')
      .setScale(0.14)
      .setDepth(18);
    this.flyers.push({
      sprite,
      x,
      y,
      vx: (this.chamberRect.centerX - x) * 1.1,
      vy: -170,
      life: 0.55,
      maxLife: 0.55,
    });
  }

  public update(_time: number, deltaMs: number): void {
    const dt = Math.min(deltaMs / 1000, 0.05);
    this.pollGamepad(dt);
    this.handleKeyboard();
    this.stepSimulation(dt);
    this.renderOverlayGraphics();
  }

  public stepDeterministic(seconds: number): void {
    const step = 1 / 60;
    let remaining = Math.max(0, seconds);
    while (remaining > 0.0001) {
      const dt = Math.min(step, remaining);
      this.stepSimulation(dt);
      remaining -= dt;
    }
    this.renderOverlayGraphics();
    this.emitTelemetry();
  }

  private handleKeyboard(): void {
    if (this.screen !== 'playing' || this.paused) return;
    if (this.spaceKey && Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
      this.crushSolids();
    }
    if (this.zKey && Phaser.Input.Keyboard.JustDown(this.zKey)) {
      this.zapImpurity();
    }
  }

  private pollGamepad(dt: number): void {
    if (this.screen !== 'playing' || this.paused) return;
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const gp = pads?.[0];
    if (!gp) return;

    const deadzone = 0.22;
    const lx = Math.abs(gp.axes[0] ?? 0) > deadzone ? gp.axes[0] : 0;
    const ly = Math.abs(gp.axes[1] ?? 0) > deadzone ? gp.axes[1] : 0;
    if (ly !== 0) {
      this.targetControls.temperature = Phaser.Math.Clamp(
        this.targetControls.temperature - ly * 55 * dt,
        0,
        100
      );
    }
    if (lx !== 0) {
      this.targetControls.concentration = Phaser.Math.Clamp(
        this.targetControls.concentration + lx * 55 * dt,
        15,
        100
      );
    }
    if (gp.buttons[4]?.pressed) {
      this.targetControls.catalyst = Phaser.Math.Clamp(this.targetControls.catalyst - 60 * dt, 0, 100);
    }
    if (gp.buttons[5]?.pressed) {
      this.targetControls.catalyst = Phaser.Math.Clamp(this.targetControls.catalyst + 60 * dt, 0, 100);
    }

    this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
    if (this.gamepadCooldown <= 0) {
      if (gp.buttons[0]?.pressed) {
        this.crushSolids();
        this.gamepadCooldown = 0.28;
      } else if (gp.buttons[1]?.pressed || gp.buttons[2]?.pressed) {
        this.zapImpurity();
        this.gamepadCooldown = 0.28;
      }
    }
  }

  private stepSimulation(dt: number): void {
    // Always animate visual particles (even on title screen for live backdrop)
    this.updateVfx(dt);

    if (this.paused) return;

    if (this.screen === 'title') {
      this.stepAttractParticles(dt);
      return;
    }

    if (this.screen !== 'playing') {
      return;
    }

    const cfg = this.getCurrentRound();

    // Smooth dial interpolation (Precision Dials upgrade accelerates response)
    const dialSpeed = 5.5 + this.upgrades.precisionDials * 3.5;
    const alpha = Math.min(1, dialSpeed * dt);
    this.controls.temperature = Phaser.Math.Linear(
      this.controls.temperature,
      this.targetControls.temperature,
      alpha
    );
    this.controls.concentration = Phaser.Math.Linear(
      this.controls.concentration,
      this.targetControls.concentration,
      alpha
    );
    this.controls.catalyst = Phaser.Math.Linear(
      this.controls.catalyst,
      this.targetControls.catalyst,
      alpha
    );

    // Update catalyst pad visibility & gentle rotation
    const catAlpha = (this.controls.catalyst / 100) * 0.85;
    this.catalystPads.forEach((pad, idx) => {
      pad.setAlpha(catAlpha);
      pad.rotation += (idx % 2 === 0 ? 0.14 : -0.14) * dt * (0.3 + this.controls.catalyst / 100);
    });

    // Countdown deadline timer
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    if (this.timeLeft <= 0 && this.yieldCount < cfg.targetYield) {
      this.triggerFail('deadline');
      return;
    }

    // Efficiency multiplier countdown & continuous cyan spark drizzle while active
    if (this.multiplierTimeLeft > 0) {
      this.multiplierTimeLeft = Math.max(0, this.multiplierTimeLeft - dt);
      this.cyanShowerTimer -= dt;
      if (this.cyanShowerTimer <= 0) {
        this.cyanShowerTimer = 0.22;
        this.triggerDeckCyanShower(6);
      }
      if (this.multiplierTimeLeft <= 0) {
        this.multiplier = 1.0;
      }
    }

    // Heat / Pressure dynamics
    const reinforcedFactor = Math.max(0.42, 1 - this.upgrades.reinforcedChamber * 0.18);
    const coolBonus = 1 + this.upgrades.reinforcedChamber * 0.25;
    const tempOver = Math.max(0, this.controls.temperature - 58);
    const concLoad = 0.65 + (this.controls.concentration / 100) * 0.65;
    const heatGain = Math.pow(tempOver / 42, 1.45) * 18.5 * concLoad * cfg.heatRateScale * reinforcedFactor;
    const passiveCool = (this.controls.temperature < 54 ? 9.5 : 3.2) * coolBonus;
    this.heat = Phaser.Math.Clamp(this.heat + (heatGain - passiveCool) * dt, 0, 100);

    if (this.heat >= 75) {
      this.alarmTimer -= dt;
      if (this.alarmTimer <= 0) {
        this.alarmTimer = this.heat >= 90 ? 0.45 : 0.9;
        this.audio.play('alarm', 350);
      }
    }

    if (this.heat >= 100) {
      this.triggerExplosion();
      return;
    }

    // Maintain reactant population matching Concentration slider
    const desiredReactants = this.getDesiredReactantCount();
    const currentReactants = this.particles.filter((p) => p.kind === 'A' || p.kind === 'B');
    if (currentReactants.length < desiredReactants) {
      const aCount = currentReactants.filter((p) => p.kind === 'A').length;
      const bCount = currentReactants.length - aCount;
      this.spawnParticle(aCount <= bCount ? 'A' : 'B');
    } else if (currentReactants.length > desiredReactants + 2) {
      const rem = currentReactants[currentReactants.length - 1];
      const idx = this.particles.indexOf(rem);
      if (idx !== -1) {
        rem.sprite.destroy();
        this.particles.splice(idx, 1);
      }
    }

    // Solid chunk replenishment
    this.solidSpawnTimer -= dt;
    const solids = this.particles.filter((p) => p.kind === 'SOLID');
    if (this.solidSpawnTimer <= 0 && solids.length < 10) {
      this.solidSpawnTimer = cfg.solidRespawnSec;
      this.spawnSolidChunk(3);
    }

    // Auto-Crusher upgrade
    if (this.upgrades.autoCrusher > 0) {
      this.autoCrushTimer -= dt;
      if (this.autoCrushTimer <= 0) {
        this.autoCrushTimer = Math.max(1.8, 5.6 - this.upgrades.autoCrusher * 1.3);
        const bigChunk = this.particles.find((p) => p.kind === 'SOLID' && p.solidTier > 1);
        if (bigChunk) {
          this.crushSolids(bigChunk);
        }
      }
    }

    // Rogue impurity spawning
    this.impuritySpawnTimer -= dt;
    const impurities = this.particles.filter((p) => p.kind === 'IMPURITY');
    if (this.impuritySpawnTimer <= 0 && impurities.length < cfg.maxImpurities) {
      this.impuritySpawnTimer = cfg.impurityIntervalSec;
      this.spawnImpurity();
    }

    // Move & integrate all particles
    const speedMult = this.multiplier > 1 ? 1.24 : 1.0;
    const targetSpd = this.getTargetSpeed() * speedMult;
    const left = this.chamberRect.left;
    const right = this.chamberRect.right;
    const top = this.chamberRect.top;
    const bottom = this.chamberRect.bottom;

    for (const p of this.particles) {
      p.cooldown = Math.max(0, p.cooldown - dt);

      if (p.kind === 'A' || p.kind === 'B') {
        // Gently steer speed toward temperature-defined kinetic energy
        const curSpd = Math.hypot(p.vx, p.vy) || 1;
        // Impurities dampen nearby reactants
        let damp = 1.0;
        for (const imp of impurities) {
          if (Phaser.Math.Distance.Between(p.x, p.y, imp.x, imp.y) < 110) {
            damp = 0.58;
            break;
          }
        }
        const desired = targetSpd * damp;
        const newSpd = Phaser.Math.Linear(curSpd, desired, Math.min(1, 3.2 * dt));
        p.vx = (p.vx / curSpd) * newSpd;
        p.vy = (p.vy / curSpd) * newSpd;
      } else if (p.kind === 'SOLID') {
        const tierSpd = (p.solidTier === 3 ? 34 : p.solidTier === 2 ? 75 : 155) * (0.65 + (this.controls.temperature / 100) * 0.7);
        const curSpd = Math.hypot(p.vx, p.vy) || 1;
        const newSpd = Phaser.Math.Linear(curSpd, tierSpd, Math.min(1, 2.5 * dt));
        p.vx = (p.vx / curSpd) * newSpd;
        p.vy = (p.vy / curSpd) * newSpd;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.angle += p.angVel * dt;

      // Wall reflections
      if (p.x - p.radius < left) {
        p.x = left + p.radius;
        p.vx = Math.abs(p.vx);
      } else if (p.x + p.radius > right) {
        p.x = right - p.radius;
        p.vx = -Math.abs(p.vx);
      }
      if (p.y - p.radius < top) {
        p.y = top + p.radius;
        p.vy = Math.abs(p.vy);
      } else if (p.y + p.radius > bottom) {
        p.y = bottom - p.radius;
        p.vy = -Math.abs(p.vy);
      }

      p.sprite.setPosition(p.x, p.y);
      p.sprite.setRotation(p.angle);
      if (p.ring) {
        const pulse = 1 + Math.sin(this.time.now * 0.01) * 0.14;
        p.ring.setPosition(p.x, p.y).setScale(pulse);
        p.ring.setStrokeStyle(
          this.upgrades.impurityScanner > 0 ? 3 : 2,
          this.upgrades.impurityScanner > 0 ? 0x00f0ff : 0x8cff2e,
          0.82
        );
      }
    }

    // Pairwise Collision Theory resolution
    this.cueCooldown = Math.max(0, this.cueCooldown - dt);
    this.resolveCollisions();

    // Check round victory
    if (this.yieldCount >= cfg.targetYield) {
      this.completeRound();
      return;
    }

    // Periodic UI telemetry broadcast (~15 Hz)
    this.telemetryTimer += dt;
    if (this.telemetryTimer >= 0.065) {
      this.telemetryTimer = 0;
      this.emitTelemetry();
    }
  }

  private resolveCollisions(): void {
    const n = this.particles.length;
    const eaNorm = this.getEffectiveEa(); // ~18..80
    // Map normalized Ea to relative collision speed threshold (px/s)
    const speedThreshold = 75 + eaNorm * 3.1;
    const alignAssist = this.upgrades.precisionDials * 0.08 + (this.controls.catalyst / 100) * 0.14;

    const toConsume = new Set<SimParticle>();

    for (let i = 0; i < n; i++) {
      const a = this.particles[i];
      if (toConsume.has(a)) continue;

      for (let j = i + 1; j < n; j++) {
        const b = this.particles[j];
        if (toConsume.has(b)) continue;

        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const minDist = a.radius + b.radius;
        const distSq = dx * dx + dy * dy;
        if (distSq >= minDist * minDist || distSq < 0.0001) continue;

        const dist = Math.sqrt(distSq);
        const nx = dx / dist;
        const ny = dy / dist;

        // Separate overlap
        const overlap = (minDist - dist) * 0.52;
        a.x -= nx * overlap;
        a.y -= ny * overlap;
        b.x += nx * overlap;
        b.y += ny * overlap;

        // Relative velocity along normal
        const rvx = b.vx - a.vx;
        const rvy = b.vy - a.vy;
        const relNormal = rvx * nx + rvy * ny;
        if (relNormal > 0) continue;

        // Elastic impulse
        const impulse = -relNormal;
        a.vx -= impulse * nx;
        a.vy -= impulse * ny;
        b.vx += impulse * nx;
        b.vy += impulse * ny;

        // Check if pair is chemically compatible
        const isAB = (a.kind === 'A' && b.kind === 'B') || (a.kind === 'B' && b.kind === 'A');
        const isSolidPair =
          (a.kind === 'SOLID' && (b.kind === 'A' || b.kind === 'B')) ||
          (b.kind === 'SOLID' && (a.kind === 'A' || a.kind === 'B'));

        if ((!isAB && !isSolidPair) || a.cooldown > 0 || b.cooldown > 0) {
          continue;
        }

        const impactSpeed = Math.hypot(rvx, rvy);
        const midX = (a.x + b.x) * 0.5;
        const midY = (a.y + b.y) * 0.5;

        // Catalyst pad proximity bonus
        let onCatalystPad = false;
        if (this.controls.catalyst >= 15) {
          for (const pad of this.catalystPads) {
            if (Phaser.Math.Distance.Between(midX, midY, pad.x, pad.y) < 62 + this.upgrades.catalystMatrix * 14) {
              onCatalystPad = true;
              break;
            }
          }
        }

        const localSpeedReq = onCatalystPad ? speedThreshold * 0.82 : speedThreshold;
        const hasEnergy = impactSpeed >= localSpeedReq;

        // Orientation check: reactive faces pointing toward collision axis
        let hasOrientation = false;
        if (isAB) {
          const dotA = Math.cos(a.angle) * nx + Math.sin(a.angle) * ny;
          const dotB = Math.cos(b.angle) * -nx + Math.sin(b.angle) * -ny;
          const minDot = Math.max(-0.15, 0.16 - alignAssist - (onCatalystPad ? 0.16 : 0));
          hasOrientation = dotA >= minDot && dotB >= minDot;
        } else {
          // Solid reactant: crushed powder (tier 1) exposes huge surface area -> very forgiving orientation!
          const solid = a.kind === 'SOLID' ? a : b;
          const fluid = a.kind === 'SOLID' ? b : a;
          const fnx = solid === a ? -nx : nx;
          const fny = solid === a ? -ny : ny;
          const dotFluid = Math.cos(fluid.angle) * fnx + Math.sin(fluid.angle) * fny;
          const tierTol = solid.solidTier === 1 ? -0.65 : solid.solidTier === 2 ? -0.1 : 0.35;
          hasOrientation = dotFluid >= tierTol - alignAssist;
        }

        a.cooldown = 0.42;
        b.cooldown = 0.42;

        if (hasEnergy && hasOrientation) {
          // EFFECTIVE COLLISION!
          this.effectiveCollisions += 1;
          const yieldGain = this.multiplier >= 2 ? 2 : 1;
          this.yieldCount += yieldGain;
          this.score += 50 * yieldGain;
          this.credits += 4 * yieldGain;

          // Exothermic reaction adds slight chamber heat
          const reinforcedFactor = Math.max(0.42, 1 - this.upgrades.reinforcedChamber * 0.18);
          this.heat = Math.min(100, this.heat + 0.75 * reinforcedFactor);

          // Consume fine powder upon reaction so player keeps crushing fresh chunks
          if (isSolidPair) {
            const solid = a.kind === 'SOLID' ? a : b;
            if (solid.solidTier === 1) {
              toConsume.add(solid);
            }
          }

          this.emitSparks(midX, midY, 18, isSolidPair ? 0xffca57 : 0x00f0ff);
          this.emitSparks(midX, midY, 8, 0xff2eb6);
          this.rings.push({
            x: midX,
            y: midY,
            r: 6,
            maxR: 48,
            life: 0.28,
            maxLife: 0.28,
            color: this.multiplier >= 2 ? 0x00f0ff : 0xffffff,
            lineWidth: 2.8,
          });
          this.spawnProductFlyer(midX, midY);
          this.spawnCue(
            midX,
            midY - 12,
            `+${yieldGain}`,
            this.multiplier >= 2 ? '#00f0ff' : '#39ff9c'
          );
          this.audio.play('spark', 70);
        } else {
          // INEFFECTIVE COLLISION (dull bounce)
          this.ineffectiveCollisions += 1;
          this.rings.push({
            x: midX,
            y: midY,
            r: 4,
            maxR: 22,
            life: 0.2,
            maxLife: 0.2,
            color: 0x4b5f82,
            lineWidth: 1.5,
          });
          this.audio.play('bounce', 150);
          if (this.cueCooldown <= 0) {
            this.cueCooldown = 1.6;
            this.spawnCue(
              midX,
              midY - 8,
              !hasEnergy ? 'LOW E' : 'ANGLE',
              '#7f96b8'
            );
          }
        }
      }
    }

    if (toConsume.size > 0) {
      for (const p of toConsume) {
        const idx = this.particles.indexOf(p);
        if (idx !== -1) {
          p.sprite.destroy();
          p.ring?.destroy();
          this.particles.splice(idx, 1);
        }
      }
    }
  }

  private stepAttractParticles(dt: number): void {
    const left = this.chamberRect.left;
    const right = this.chamberRect.right;
    const top = this.chamberRect.top;
    const bottom = this.chamberRect.bottom;

    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.angle += p.angVel * dt;
      if (p.x - p.radius < left) { p.x = left + p.radius; p.vx = Math.abs(p.vx); }
      if (p.x + p.radius > right) { p.x = right - p.radius; p.vx = -Math.abs(p.vx); }
      if (p.y - p.radius < top) { p.y = top + p.radius; p.vy = Math.abs(p.vy); }
      if (p.y + p.radius > bottom) { p.y = bottom - p.radius; p.vy = -Math.abs(p.vy); }
      p.sprite.setPosition(p.x, p.y).setRotation(p.angle);
    }
  }

  private updateVfx(dt: number): void {
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life -= dt;
      if (s.life <= 0) {
        this.sparks.splice(i, 1);
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= 0.94;
      s.vy *= 0.94;
    }

    for (let i = this.deckSparks.length - 1; i >= 0; i--) {
      const s = this.deckSparks[i];
      s.life -= dt;
      if (s.life <= 0) {
        this.deckSparks.splice(i, 1);
        continue;
      }
      s.vy += s.gravity * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life -= dt;
      if (r.life <= 0) {
        this.rings.splice(i, 1);
        continue;
      }
      const prog = 1 - r.life / r.maxLife;
      r.r = Phaser.Math.Linear(6, r.maxR, prog);
    }

    for (let i = this.flyers.length - 1; i >= 0; i--) {
      const f = this.flyers[i];
      f.life -= dt;
      if (f.life <= 0) {
        f.sprite.destroy();
        this.flyers.splice(i, 1);
        continue;
      }
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      const t = f.life / f.maxLife;
      f.sprite.setPosition(f.x, f.y).setAlpha(t).setScale(0.14 * (0.6 + t * 0.6));
    }

    for (let i = this.cues.length - 1; i >= 0; i--) {
      const c = this.cues[i];
      c.life -= dt;
      if (c.life <= 0) {
        c.text.destroy();
        this.cues.splice(i, 1);
        continue;
      }
      c.text.y += c.vy * dt;
      c.text.setAlpha(Math.min(1, (c.life / c.maxLife) * 1.4));
    }

    for (let i = this.lasers.length - 1; i >= 0; i--) {
      const l = this.lasers[i];
      l.life -= dt;
      if (l.life <= 0) {
        this.lasers.splice(i, 1);
      }
    }
  }

  private renderOverlayGraphics(): void {
    // 1. Glowing chamber perimeter frame (shifts cyan -> amber -> pulsing red with heat)
    this.frameGfx.clear();
    const r = this.chamberRect;
    let borderColor = 0x00f0ff;
    let glowAlpha = 0.22;
    if (this.heat >= 75) {
      borderColor = 0xff3355;
      glowAlpha = 0.35 + Math.sin(this.time.now * 0.018) * 0.18;
    } else if (this.heat >= 52) {
      borderColor = 0xffaa2b;
      glowAlpha = 0.28;
    } else if (this.multiplier > 1) {
      borderColor = 0x00ffff;
      glowAlpha = 0.42;
    }

    // Subtle dark chamber interior backing so particles pop cleanly
    this.frameGfx.fillStyle(0x050914, 0.52);
    this.frameGfx.fillRoundedRect(r.x, r.y, r.width, r.height, 14);

    // Outer glow stroke
    this.frameGfx.lineStyle(6, borderColor, glowAlpha);
    this.frameGfx.strokeRoundedRect(r.x, r.y, r.width, r.height, 14);
    this.frameGfx.lineStyle(2, borderColor, 0.9);
    this.frameGfx.strokeRoundedRect(r.x, r.y, r.width, r.height, 14);

    // 2. In-chamber sparks, rings, and zap lasers
    this.fxGfx.clear();
    for (const ring of this.rings) {
      const alpha = Math.max(0, ring.life / ring.maxLife);
      this.fxGfx.lineStyle(ring.lineWidth, ring.color, alpha);
      this.fxGfx.strokeCircle(ring.x, ring.y, ring.r);
    }

    for (const s of this.sparks) {
      const alpha = Math.max(0, s.life / s.maxLife);
      this.fxGfx.fillStyle(s.color, alpha);
      this.fxGfx.fillCircle(s.x, s.y, s.size * (0.5 + alpha * 0.5));
    }

    for (const l of this.lasers) {
      const alpha = Math.max(0, l.life / l.maxLife);
      this.fxGfx.lineStyle(8, 0x00f0ff, alpha * 0.4);
      this.fxGfx.lineBetween(l.x1, l.y1, l.x2, l.y2);
      this.fxGfx.lineStyle(3, 0xffffff, alpha);
      this.fxGfx.lineBetween(l.x1, l.y1, l.x2, l.y2);
    }

    // 3. Observation deck cyan spark shower
    this.deckFxGfx.clear();
    for (const s of this.deckSparks) {
      const alpha = Math.max(0, s.life / s.maxLife);
      this.deckFxGfx.fillStyle(s.color, alpha);
      this.deckFxGfx.fillCircle(s.x, s.y, s.size);
      this.deckFxGfx.lineStyle(1.5, 0x00f0ff, alpha * 0.7);
      this.deckFxGfx.lineBetween(s.x, s.y, s.x - s.vx * 0.04, s.y - s.vy * 0.04);
    }
  }

  private triggerExplosion(): void {
    this.heat = 100;
    const cx = this.chamberRect.centerX;
    const cy = this.chamberRect.centerY;
    this.emitSparks(cx, cy, 85, 0xff4500);
    this.emitSparks(cx, cy, 55, 0xff2eb6);
    this.emitSparks(cx, cy, 40, 0xffffff);
    this.rings.push({
      x: cx,
      y: cy,
      r: 14,
      maxR: Math.max(this.chamberRect.width, this.chamberRect.height) * 0.65,
      life: 0.65,
      maxLife: 0.65,
      color: 0xff3355,
      lineWidth: 8,
    });
    this.cameras.main.shake(420, 0.018);
    this.audio.play('explosion');
    this.triggerFail('explosion');
  }

  private triggerFail(reason: FailReason): void {
    this.screen = 'gameover';
    this.failReason = reason;
    this.saveProgress();
    this.emitTelemetry();
  }

  private completeRound(): void {
    const timeBonus = Math.round(this.timeLeft * 3);
    const baseReward = 55 + this.roundIndex * 18;
    this.lastRoundBonus = baseReward + timeBonus;
    this.credits += this.lastRoundBonus;
    this.score += 300 + timeBonus * 10;
    this.audio.play('win');
    this.triggerDeckCyanShower(60);

    if (this.roundIndex + 1 >= ROUNDS.length) {
      this.screen = 'victory';
    } else {
      this.screen = 'upgrade';
    }
    this.saveProgress();
    this.emitTelemetry();
  }

  private saveProgress(): void {
    let changed = false;
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      changed = true;
    }
    if (this.roundIndex + 1 > this.bestRound) {
      this.bestRound = this.roundIndex + 1;
      changed = true;
    }
    if (changed) {
      void persistSave({ bestScore: this.bestScore, bestRound: this.bestRound });
    }
  }

  public getTelemetry(): TelemetrySnapshot {
    const cfg = this.getCurrentRound();
    const solidChunksCount = this.particles.filter((p) => p.kind === 'SOLID' && p.solidTier > 1).length;
    const impuritiesCount = this.particles.filter((p) => p.kind === 'IMPURITY').length;

    return {
      screen: this.screen,
      round: cfg.round,
      totalRounds: ROUNDS.length,
      roundName: cfg.name,
      yieldCount: this.yieldCount,
      targetYield: cfg.targetYield,
      timeLeft: this.timeLeft,
      durationSec: cfg.durationSec,
      heat: this.heat,
      avgKE: this.getAvgKENormalized(),
      eaThreshold: this.getEffectiveEa(),
      multiplier: this.multiplier,
      multiplierTimeLeft: this.multiplierTimeLeft,
      solidChunksCount,
      impuritiesCount,
      credits: this.credits,
      score: this.score,
      effectiveCollisions: this.effectiveCollisions,
      ineffectiveCollisions: this.ineffectiveCollisions,
      impuritiesZapped: this.impuritiesZapped,
      failReason: this.failReason,
      controls: { ...this.controls },
      upgrades: { ...this.upgrades },
      muted: this.audio ? this.audio.isMuted() : false,
      paused: this.paused,
      lastRoundBonus: this.lastRoundBonus,
    };
  }

  public setPaused(p: boolean): void {
    this.paused = p;
    this.emitTelemetry();
  }

  private emitTelemetry(): void {
    bus.emit('telemetry', this.getTelemetry());
  }
}
