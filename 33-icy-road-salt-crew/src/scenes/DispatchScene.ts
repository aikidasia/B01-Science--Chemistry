import Phaser from 'phaser';
import { audio } from '../audio';
import {
  calcDoseDeltaTf,
  getOptimalSolute,
  KF_WATER,
  predictEffectiveTfAfterDose,
  SOLUTES,
  willSoluteMeltZone,
} from '../chemistry';
import {
  buildTrafficLoop,
  DEPOT_POS,
  PINE_CLUSTERS,
  ROAD_ZONES,
  SHIFTS,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../mapData';
import { saveProgress } from '../platform';
import {
  GameSnapshot,
  Point2D,
  RoadZoneState,
  ScreenState,
  ShiftConfig,
  ShiftStats,
  SoluteId,
} from '../types';
import { DispatchUI } from '../ui';

interface ZoneVisuals {
  badge: Phaser.GameObjects.Container;
  plateGfx: Phaser.GameObjects.Graphics;
  titleText: Phaser.GameObjects.Text;
  tempText: Phaser.GameObjects.Text;
  tfText: Phaser.GameObjects.Text;
  hintText: Phaser.GameObjects.Text;
  alertRing: Phaser.GameObjects.Graphics;
}

interface SaltTruck {
  id: number;
  x: number;
  y: number;
  angle: number;
  state: 'idle' | 'en_route' | 'spreading' | 'returning';
  targetZoneId: string | null;
  soluteId: SoluteId;
  spreadPath: Point2D[];
  spreadIdx: number;
  homePos: Point2D;
  sprite: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Ellipse;
  headlight: Phaser.GameObjects.Graphics;
  beacon: Phaser.GameObjects.Arc;
  particleTimer: number;
}

interface CivilianCar {
  loopPos: number; // 0..loopLength
  baseSpeed: number;
  currentSpeed: number;
  textureKey: string;
  scale: number;
  sprite: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Ellipse;
  headlight: Phaser.GameObjects.Graphics;
  hazardLeft: Phaser.GameObjects.Arc;
  hazardRight: Phaser.GameObjects.Arc;
  highBeamTimer: number;
  honkCooldown: number;
  wobblePhase: number;
}

interface SnowFlake {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
}

interface FloatingParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

export class DispatchScene extends Phaser.Scene {
  private ui: DispatchUI;

  private screen: ScreenState = 'title';
  private paused = false;
  private shiftIndex = 1;
  private currentShift: ShiftConfig = SHIFTS[0];

  private budget = 680;
  private passability = 100;
  private timeRemaining = 55;
  private shiftElapsed = 0;
  private score = 0;
  private selectedSolute: SoluteId = 'nacl';

  // Shift telemetry for chemistry efficiency grade
  private dispatches = 0;
  private optimalDispatches = 0;
  private wastedDispatches = 0;
  private blackIceCleared = 0;
  private firedTempEvents = new Set<number>();
  private firedBlackIceEvents = new Set<number>();

  private zones: RoadZoneState[] = [];
  private zoneVisuals = new Map<string, ZoneVisuals>();
  private trucks: SaltTruck[] = [];
  private cars: CivilianCar[] = [];
  private trafficLoop: { x: number; y: number; zoneId: string; dist: number }[] = [];
  private loopTotalDist = 1;

  private bgImage!: Phaser.GameObjects.Image;
  private roadStaticGfx!: Phaser.GameObjects.Graphics;
  private roadDynamicGfx!: Phaser.GameObjects.Graphics;
  private particleGfx!: Phaser.GameObjects.Graphics;
  private snowGfx!: Phaser.GameObjects.Graphics;
  private snowFlakes: SnowFlake[] = [];
  private saltParticles: FloatingParticle[] = [];

  private clockTime = 0;
  private uiSyncAccum = 0;
  private resizeHandler: ((gameSize: Phaser.Structs.Size) => void) | null = null;

  constructor(ui: DispatchUI) {
    super({ key: 'DispatchScene' });
    this.ui = ui;
  }

  public preload(): void {
    this.load.image('valley_bg', 'assets/backgrounds/valley_snow_bg.png');
    this.load.image('salt_truck', 'assets/sprites/salt_truck.png');
    this.load.image('car_red', 'assets/sprites/car_red.png');
    this.load.image('car_blue', 'assets/sprites/car_blue.png');
    this.load.image('car_van', 'assets/sprites/car_van.png');
    this.load.image('depot', 'assets/sprites/depot.png');
    this.load.image('pine_cluster', 'assets/sprites/pine_cluster.png');
  }

  public create(): void {
    // Reset per-create state cleanly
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

    // Direct canvas click-to-dispatch on road polylines
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.paused) return;
      audio.unlock();
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      const zone = this.findNearestZone(worldPt.x, worldPt.y, 62);
      if (zone) {
        this.dispatchToZone(zone.config.id);
      }
    });

    // Responsive camera layout
    this.layoutCamera(this.scale.width, this.scale.height);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutCamera(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = null;
      }
    });

    this.screen = 'title';
    this.ui.setScreen('title');
    this.ui.setReady();
    this.syncUI();
  }

  private layoutCamera(viewW: number, viewH: number): void {
    if (!this.cameras?.main) return;
    const cam = this.cameras.main;
    cam.setViewport(0, 0, viewW, viewH);

    // Fit the 1280x720 diorama cleanly inside any viewport without clipping road zones
    const zoomX = viewW / WORLD_WIDTH;
    const zoomY = viewH / WORLD_HEIGHT;
    const zoom = Math.min(zoomX, zoomY);
    cam.setZoom(zoom);
    cam.centerOn(WORLD_WIDTH / 2, WORLD_HEIGHT / 2);

    // Scale background image so it always covers the full viewport (no dark letterbox bars)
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

  private buildTrafficLoopDistances(): void {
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

  private initBackgroundAndScenery(): void {
    this.bgImage = this.add.image(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, 'valley_bg').setDepth(0);

    // Subtle twilight winter tint vignette feel via road graphics layers
    this.roadStaticGfx = this.add.graphics().setDepth(5);
    this.roadDynamicGfx = this.add.graphics().setDepth(8);

    // Decorative snow-laden pine clusters
    for (const p of PINE_CLUSTERS) {
      this.add
        .ellipse(p.x + 5, p.y + 8, 92 * p.scale, 86 * p.scale, 0x162a3e, 0.25)
        .setDepth(14);
      this.add
        .image(p.x, p.y, 'pine_cluster')
        .setScale(p.scale)
        .setRotation(p.rot)
        .setDepth(15);
    }

    // Municipal Salt Depot at south-west junction
    this.add.ellipse(DEPOT_POS.x + 4, DEPOT_POS.y + 10, 118, 98, 0x122234, 0.32).setDepth(15);
    this.add.image(DEPOT_POS.x, DEPOT_POS.y, 'depot').setScale(0.46).setDepth(16);

    // Subtle depot sign plate
    this.add
      .text(DEPOT_POS.x, DEPOT_POS.y + 62, 'SALT DEPOT', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        color: '#fef08a',
        backgroundColor: '#162536',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5)
      .setDepth(18);

    this.particleGfx = this.add.graphics().setDepth(28);
    this.snowGfx = this.add.graphics().setDepth(45);
  }

  private initZones(): void {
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
      truckEnRouteId: null,
    }));
  }

  private drawStaticRoads(): void {
    const g = this.roadStaticGfx;
    g.clear();

    // 0. Depot access driveway connecting to south-west highway junction
    this.strokePolyline(
      g,
      [
        { x: DEPOT_POS.x + 28, y: DEPOT_POS.y - 12 },
        { x: 245, y: 495 },
      ],
      22,
      0x3b4858,
      1.0
    );

    // 1. Snowbank road shoulder shadow & outline
    for (const z of ROAD_ZONES) {
      this.strokePolyline(g, z.points, 42, 0x1e354a, 0.45);
      this.strokePolyline(g, z.points, 36, 0x334155, 1.0);
    }

    // 2. Main asphalt deck
    for (const z of ROAD_ZONES) {
      const asphaltColor = z.isBridge ? 0x475569 : 0x3b4858;
      this.strokePolyline(g, z.points, 28, asphaltColor, 1.0);
    }

    // 3. Bridge stone abutments & steel railings on Gorge Arch Bridge
    const bridge = ROAD_ZONES.find((r) => r.isBridge);
    if (bridge && bridge.points.length >= 2) {
      const p0 = bridge.points[0];
      const pEnd = bridge.points[bridge.points.length - 1];
      // Shadow over river
      g.fillStyle(0x0b1a29, 0.38);
      g.fillRect(p0.x + 8, p0.y + 16, pEnd.x - p0.x - 16, 12);

      // Steel side girders
      g.lineStyle(5, 0x94a3b8, 1);
      g.beginPath();
      g.moveTo(p0.x, p0.y - 18);
      g.lineTo(pEnd.x, pEnd.y - 18);
      g.moveTo(p0.x, p0.y + 18);
      g.lineTo(pEnd.x, pEnd.y + 18);
      g.strokePath();

      // Bridge truss posts
      g.fillStyle(0xe2e8f0, 1);
      for (let x = p0.x + 12; x <= pEnd.x - 12; x += 36) {
        g.fillRect(x - 3, p0.y - 22, 6, 7);
        g.fillRect(x - 3, p0.y + 15, 6, 7);
      }

      // Stone abutments
      g.fillStyle(0x64748b, 1);
      g.fillRoundedRect(p0.x - 12, p0.y - 24, 18, 48, 4);
      g.fillRoundedRect(pEnd.x - 6, pEnd.y - 24, 18, 48, 4);
    }

    // 4. Dashed amber center line
    for (const z of ROAD_ZONES) {
      this.strokeDashedPolyline(g, z.points, 2.5, 0xfbbf24, 0.72, 12, 12);
    }
  }

  private initZoneBadges(): void {
    for (const z of this.zones) {
      const pos = z.config.badgePos;
      const alertRing = this.add.graphics().setDepth(9);

      const badge = this.add.container(pos.x, pos.y).setDepth(35);
      const plateGfx = this.add.graphics();

      const titleText = this.add
        .text(0, -22, z.config.shortName, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '14px',
          color: '#ffffff',
          stroke: '#0f1c2b',
          strokeThickness: 3,
        })
        .setOrigin(0.5);

      const tempText = this.add
        .text(-28, -2, '-6.0°C', {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '15px',
          color: '#7dd3fc',
        })
        .setOrigin(0.5);

      const tfText = this.add
        .text(32, -2, 'Tf 0°C', {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '11px',
          color: '#cbd5e1',
        })
        .setOrigin(0.5);

      const hintText = this.add
        .text(0, 17, '✓ MELTS', {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '11px',
          color: '#4ade80',
        })
        .setOrigin(0.5);

      badge.add([plateGfx, titleText, tempText, tfText, hintText]);

      const hitRect = new Phaser.Geom.Rectangle(-74, -36, 148, 66);
      badge.setInteractive(hitRect, Phaser.Geom.Rectangle.Contains);
      badge.on('pointerdown', (
        _p: Phaser.Input.Pointer,
        _lx: number,
        _ly: number,
        event: Phaser.Types.Input.EventData
      ) => {
        event.stopPropagation();
        if (this.screen !== 'playing' || this.paused) return;
        audio.unlock();
        this.dispatchToZone(z.config.id);
      });
      badge.on('pointerover', () => {
        if (this.screen === 'playing') {
          this.tweens.add({ targets: badge, scale: 1.06, duration: 90, ease: 'Sine.easeOut' });
        }
      });
      badge.on('pointerout', () => {
        this.tweens.add({ targets: badge, scale: 1.0, duration: 90, ease: 'Sine.easeOut' });
      });

      this.zoneVisuals.set(z.config.id, {
        badge,
        plateGfx,
        titleText,
        tempText,
        tfText,
        hintText,
        alertRing,
      });
    }
  }

  private spawnTrucks(count: number): void {
    // Destroy any existing trucks cleanly
    for (const t of this.trucks) {
      t.sprite.destroy();
      t.shadow.destroy();
      t.headlight.destroy();
      t.beacon.destroy();
    }
    this.trucks = [];

    const parkOffsets: Point2D[] = [
      { x: DEPOT_POS.x + 56, y: DEPOT_POS.y - 8 },
      { x: DEPOT_POS.x + 106, y: DEPOT_POS.y - 6 },
      { x: DEPOT_POS.x + 156, y: DEPOT_POS.y - 5 },
    ];

    for (let i = 0; i < count; i++) {
      const home = parkOffsets[i % parkOffsets.length];
      const shadow = this.add.ellipse(home.x, home.y + 4, 54, 24, 0x0b1622, 0.35).setDepth(21);
      const headlight = this.add.graphics().setDepth(22);
      const sprite = this.add
        .image(home.x, home.y, 'salt_truck')
        .setScale(0.24)
        .setDepth(23);
      const beacon = this.add.circle(home.x, home.y, 4.5, 0xfbbf24, 0.95).setDepth(24);

      this.trucks.push({
        id: i + 1,
        x: home.x,
        y: home.y,
        angle: 0,
        state: 'idle',
        targetZoneId: null,
        soluteId: 'nacl',
        spreadPath: [],
        spreadIdx: 0,
        homePos: { ...home },
        sprite,
        shadow,
        headlight,
        beacon,
        particleTimer: 0,
      });
    }
  }

  private initTraffic(): void {
    const carConfigs = [
      { key: 'car_red', scale: 0.16, speed: 68 },
      { key: 'car_blue', scale: 0.165, speed: 62 },
      { key: 'car_van', scale: 0.18, speed: 56 },
    ];
    const totalCars = 9;
    for (let i = 0; i < totalCars; i++) {
      const cfg = carConfigs[i % carConfigs.length];
      const startPos = (i / totalCars) * this.loopTotalDist;
      const sample = this.sampleTrafficLoop(startPos);
      const shadow = this.add.ellipse(sample.x, sample.y + 3, 36, 18, 0x0a1522, 0.32).setDepth(17);
      const headlight = this.add.graphics().setDepth(18);
      const sprite = this.add
        .image(sample.x, sample.y, cfg.key)
        .setScale(cfg.scale)
        .setRotation(sample.angle)
        .setDepth(19);
      const hazardLeft = this.add.circle(sample.x, sample.y, 3, 0xf59e0b, 0).setDepth(20);
      const hazardRight = this.add.circle(sample.x, sample.y, 3, 0xf59e0b, 0).setDepth(20);

      this.cars.push({
        loopPos: startPos,
        baseSpeed: cfg.speed + (i % 3) * 5,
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
        wobblePhase: i * 1.3,
      });
    }
  }

  private initSnow(): void {
    this.snowFlakes = [];
    for (let i = 0; i < 85; i++) {
      this.snowFlakes.push({
        x: Math.random() * WORLD_WIDTH,
        y: Math.random() * WORLD_HEIGHT,
        vx: -18 - Math.random() * 24,
        vy: 38 + Math.random() * 44,
        r: 1.4 + Math.random() * 2.2,
        alpha: 0.45 + Math.random() * 0.45,
      });
    }
  }

  // =========================================================================
  // Shift & Game Lifecycle
  // =========================================================================

  public startNewGame(): void {
    this.score = 0;
    this.startShift(1);
  }

  public startShift(index: number): void {
    this.setupShift(index, true);
    this.spawnTrucks(this.currentShift.truckCount);
    this.screen = 'playing';
    this.paused = false;
    this.ui.setScreen('playing');
    this.ui.showRadio(
      {
        tag: `SHIFT ${this.shiftIndex}`,
        text: `${this.currentShift.name} underway! Match solute i-factor to road temps & watch your budget.`,
        urgent: false,
      },
      4600
    );
    this.syncUI();
  }

  private setupShift(index: number, resetScoreOnlyIfFirst: boolean): void {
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
      // Start with Valley Connector briefly pre-treated on Shift 1 so traffic starts lively
      z.effectiveDeltaTf = z.config.id === 'valley' && clamped === 1 ? 5.0 : 0;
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

  public handleSummaryAction(): void {
    if (this.screen === 'shift_summary') {
      this.startShift(this.shiftIndex + 1);
    } else if (this.screen === 'victory') {
      this.startNewGame();
    } else if (this.screen === 'gameover') {
      this.startShift(this.shiftIndex);
    }
  }

  public selectSolute(id: SoluteId): void {
    this.selectedSolute = id;
    this.syncUI();
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  // =========================================================================
  // Dispatching & Chemistry Mechanics
  // =========================================================================

  public dispatchToZone(zoneId: string): boolean {
    if (this.screen !== 'playing' || this.paused) return false;
    const zone = this.zones.find((z) => z.config.id === zoneId);
    if (!zone) return false;

    const solute = SOLUTES[this.selectedSolute];
    if (this.budget < solute.cost) {
      audio.play('insufficient', 0.65);
      this.spawnFloatingText(
        zone.config.dispatchTarget.x,
        zone.config.dispatchTarget.y - 24,
        `Need $${solute.cost}!`,
        '#fca5a5'
      );
      this.ui.showRadio(
        {
          tag: 'BUDGET',
          text: `Not enough municipal funds for ${solute.name} ($${solute.cost})! Try a cheaper solute.`,
          urgent: true,
        },
        3200
      );
      return false;
    }

    // Find closest idle or returning truck
    let chosen: SaltTruck | null = null;
    let bestDist = Infinity;
    for (const t of this.trucks) {
      if (t.state === 'idle' || t.state === 'returning') {
        const d = Math.hypot(t.x - zone.config.dispatchTarget.x, t.y - zone.config.dispatchTarget.y);
        if (d < bestDist) {
          bestDist = d;
          chosen = t;
        }
      }
    }

    if (!chosen) {
      audio.play('insufficient', 0.5);
      this.spawnFloatingText(
        zone.config.dispatchTarget.x,
        zone.config.dispatchTarget.y - 24,
        'All Trucks Busy!',
        '#fde68a'
      );
      return false;
    }

    // Deduct cost and dispatch!
    this.budget -= solute.cost;
    this.dispatches += 1;

    // Evaluate chemistry efficiency for end-of-shift grade
    const optId = getOptimalSolute(zone.roadTemp, zone.isBlackIce);
    const optSolute = SOLUTES[optId];
    if (solute.id === optId) {
      this.optimalDispatches += 1;
    } else if (solute.cost > optSolute.cost + 45 && !zone.isBlackIce) {
      this.wastedDispatches += 1;
    }

    chosen.state = 'en_route';
    chosen.targetZoneId = zone.config.id;
    chosen.soluteId = solute.id;
    chosen.spreadPath = [...zone.config.points];
    chosen.spreadIdx = 0;
    zone.truckEnRouteId = chosen.id;

    audio.play('dispatch', 0.65);
    this.spawnFloatingText(
      zone.config.dispatchTarget.x,
      zone.config.dispatchTarget.y - 22,
      `Dispatching ${solute.name} (i=${solute.vanTHoff})`,
      solute.colorHex
    );
    this.syncUI();
    return true;
  }

  private applySoluteSpread(zone: RoadZoneState, soluteId: SoluteId): void {
    const solute = SOLUTES[soluteId];
    const wasFrozen = zone.isFrozen;
    const wasBlackIce = zone.isBlackIce;

    const doseDrop = calcDoseDeltaTf(solute);
    const newTf = predictEffectiveTfAfterDose(zone, solute);
    zone.effectiveDeltaTf = Math.abs(newTf);
    zone.lastSoluteId = solute.id;
    zone.lastI = solute.vanTHoff;
    zone.lastMolality = solute.doseMolality;

    const clearedBlackIce =
      wasBlackIce && (solute.vanTHoff >= 3 || zone.effectiveDeltaTf >= Math.abs(zone.roadTemp) + 2.5);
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
      audio.play('zone_clear', 0.72);

      this.spawnFloatingText(
        zone.config.dispatchTarget.x,
        zone.config.dispatchTarget.y - 28,
        `ΔT_f = ${doseDrop.toFixed(1)}°C • CLEARED!`,
        '#4ade80'
      );

      // Grateful civilian cars honk & flash headlights!
      this.celebrateCarsNearZone(zone.config.id);

      if (wasBlackIce) {
        this.ui.showRadio(
          {
            tag: 'CLEAR',
            text: `${zone.config.name} Black Ice melted with ${solute.name} (i=${solute.vanTHoff})! Commuters honking thanks!`,
            urgent: false,
          },
          3600
        );
      }
    } else if (zone.isFrozen) {
      this.wastedDispatches += 1;
      audio.play('insufficient', 0.72);
      const hint = zone.isBlackIce
        ? 'Black Ice needs i=3 (CaCl₂/MgCl₂)!'
        : `Still Frozen! T_f −${zone.effectiveDeltaTf.toFixed(1)}°C > ${zone.roadTemp.toFixed(1)}°C`;
      this.spawnFloatingText(
        zone.config.dispatchTarget.x,
        zone.config.dispatchTarget.y - 28,
        hint,
        '#f87171'
      );
      this.ui.showRadio(
        {
          tag: 'CHEM TIP',
          text: `${solute.name} (i=${solute.vanTHoff}) only drops T_f to −${zone.effectiveDeltaTf.toFixed(1)}°C, but ${zone.config.shortName} is ${zone.roadTemp.toFixed(1)}°C! Use higher i!`,
          urgent: true,
        },
        4800
      );
    } else {
      // Preventive maintenance top-up on already clear road
      this.score += 35;
      audio.play('salt_spread', 0.55);
      this.spawnFloatingText(
        zone.config.dispatchTarget.x,
        zone.config.dispatchTarget.y - 24,
        `Brine topped up (T_f −${zone.effectiveDeltaTf.toFixed(1)}°C)`,
        '#bae6fd'
      );
    }
  }

  private celebrateCarsNearZone(zoneId: string): void {
    let honked = 0;
    for (const car of this.cars) {
      const sample = this.sampleTrafficLoop(car.loopPos);
      if (sample.zoneId === zoneId || honked < 2) {
        car.highBeamTimer = 1.8;
        if (car.honkCooldown <= 0 && honked < 2) {
          car.honkCooldown = 3.0;
          honked += 1;
          const phrase = honked === 1 ? 'HONK! ♫' : 'TY CREW!';
          this.spawnFloatingText(car.sprite.x, car.sprite.y - 20, phrase, '#fef08a');
        }
      }
    }
  }

  // =========================================================================
  // Main Loop & Deterministic Simulation Step
  // =========================================================================

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.clockTime += dt;

    // Always animate snow and ambient traffic even on title screen for a living diorama
    this.updateSnow(dt);
    this.updateSaltParticles(dt);

    if (this.screen === 'playing' && !this.paused) {
      this.shiftElapsed += dt;
      this.timeRemaining = Math.max(0, this.timeRemaining - dt);

      this.processShiftEvents();
      this.updateZones(dt);
      this.updateTrucks(dt);
      this.updateTraffic(dt);

      // Check win / loss conditions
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
      // Gentle living traffic on title / summary backdrop
      this.updateTraffic(dt * 0.7);
      this.updateTruckVisualsOnly();
    }

    this.renderDynamicRoads();
    this.updateZoneBadges();
  }

  private processShiftEvents(): void {
    this.currentShift.tempDropEvents.forEach((ev, idx) => {
      if (!this.firedTempEvents.has(idx) && this.shiftElapsed >= ev.timeSec) {
        this.firedTempEvents.add(idx);
        for (const z of this.zones) {
          const factor =
            z.config.elevation === 'high' ? 1.15 : z.config.elevation === 'mid' ? 0.9 : 0.45;
          z.targetTemp = Math.max(z.config.minTemp, z.targetTemp + ev.deltaC * factor);
        }
        audio.play('black_ice', 0.45);
        this.ui.showRadio({ tag: 'WEATHER', text: ev.message, urgent: false }, 4600);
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
          // Sudden black ice washes thin surface film
          zone.effectiveDeltaTf = Math.max(0, zone.effectiveDeltaTf * 0.35);
          zone.isFrozen = true;
          audio.play('black_ice', 0.8);
          this.ui.showRadio({ tag: 'BLACK ICE!', text: ev.message, urgent: true }, 5400);
        }
      }
    });
  }

  private updateZones(dt: number): void {
    let frozenCount = 0;
    let blackIceCount = 0;

    for (const z of this.zones) {
      // Smoothly drift road temperature toward targetTemp
      const diff = z.targetTemp - z.roadTemp;
      z.roadTemp += diff * Math.min(1, dt * 0.45);

      // Snowfall slowly dilutes brine molality (MgCl2 dilutes slower)
      const dilutionMult = z.lastSoluteId === 'mgcl2' ? 0.65 : 1.0;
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

    // Passability drains if passes remain frozen, especially during Black Ice emergencies
    if (frozenCount === 0) {
      this.passability = Math.min(100, this.passability + dt * 2.4);
      this.score += dt * 12;
    } else {
      const drain = frozenCount * 0.62 + blackIceCount * 1.95;
      this.passability = Math.max(0, this.passability - drain * dt);
    }

    // Gentle municipal toll/maintenance income trickle so players aren't permanently soft-locked at $0
    if (frozenCount <= 2) {
      this.budget += dt * 2.2;
    }
  }

  private updateTrucks(dt: number): void {
    const driveSpeed = 240;
    const spreadSpeed = 210;

    for (const t of this.trucks) {
      if (t.state === 'en_route' && t.targetZoneId) {
        const startPt = t.spreadPath[0];
        if (!startPt) {
          t.state = 'idle';
          continue;
        }
        const arrived = this.moveTruckToward(t, startPt.x, startPt.y, driveSpeed * dt);
        if (arrived) {
          t.state = 'spreading';
          t.spreadIdx = 1;
          audio.play('salt_spread', 0.72);
        }
      } else if (t.state === 'spreading' && t.targetZoneId) {
        const pt = t.spreadPath[t.spreadIdx];
        if (!pt) {
          const zone = this.zones.find((z) => z.config.id === t.targetZoneId);
          if (zone) {
            if (zone.truckEnRouteId === t.id) zone.truckEnRouteId = null;
            this.applySoluteSpread(zone, t.soluteId);
          }
          t.targetZoneId = null;
          t.state = 'returning';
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
      } else if (t.state === 'returning') {
        const arrived = this.moveTruckToward(t, t.homePos.x, t.homePos.y, driveSpeed * 0.85 * dt);
        if (arrived) {
          t.state = 'idle';
          t.angle = 0;
        }
      }
    }

    this.updateTruckVisualsOnly();
  }

  private moveTruckToward(t: SaltTruck, tx: number, ty: number, step: number): boolean {
    const dx = tx - t.x;
    const dy = ty - t.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= step || dist < 2) {
      t.x = tx;
      t.y = ty;
      return true;
    }
    t.angle = Math.atan2(dy, dx);
    t.x += (dx / dist) * step;
    t.y += (dy / dist) * step;
    return false;
  }

  private updateTruckVisualsOnly(): void {
    const blink = Math.sin(this.clockTime * 12) > 0;
    for (const t of this.trucks) {
      t.sprite.setPosition(t.x, t.y).setRotation(t.angle);
      t.shadow.setPosition(t.x + 3, t.y + 5).setRotation(t.angle);

      // Roof beacon offset slightly toward cab
      const bx = t.x + Math.cos(t.angle) * 4;
      const by = t.y + Math.sin(t.angle) * 4;
      t.beacon.setPosition(bx, by);
      const isBusy = t.state !== 'idle';
      t.beacon.setFillStyle(isBusy ? 0xf59e0b : 0xfde68a, isBusy ? (blink ? 1 : 0.25) : 0.45);

      // Glowing headlight cone
      this.drawHeadlightCone(t.headlight, t.x, t.y, t.angle, 24, 92, 0.36, 0xfff3b0, 0.28);
    }
  }

  private updateTraffic(dt: number): void {
    const hazardBlink = Math.sin(this.clockTime * 9.5) > 0;

    for (const car of this.cars) {
      const sample = this.sampleTrafficLoop(car.loopPos);
      const zone = this.zones.find((z) => z.config.id === sample.zoneId);

      let speedMult = 1.0;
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
      const beamColor = car.highBeamTimer > 0 ? 0xffffff : 0xfef3c7;
      this.drawHeadlightCone(car.headlight, cx, cy, rot, 16, beamLen, 0.3, beamColor, beamAlpha);

      // Hazard blinkers when crawling on ice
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

  private sampleTrafficLoop(distPos: number): { x: number; y: number; angle: number; zoneId: string } {
    const n = this.trafficLoop.length;
    if (n === 0) return { x: 0, y: 0, angle: 0, zoneId: 'valley' };
    const d = ((distPos % this.loopTotalDist) + this.loopTotalDist) % this.loopTotalDist;

    for (let i = 0; i < n; i++) {
      const a = this.trafficLoop[i];
      const b = this.trafficLoop[(i + 1) % n];
      const segStart = a.dist;
      const segEnd = i === n - 1 ? this.loopTotalDist : b.dist;
      if (d >= segStart && d <= segEnd) {
        const len = Math.max(0.001, segEnd - segStart);
        const t = (d - segStart) / len;
        return {
          x: a.x + (b.x - a.x) * t,
          y: a.y + (b.y - a.y) * t,
          angle: Math.atan2(b.y - a.y, b.x - a.x),
          zoneId: a.zoneId,
        };
      }
    }
    const last = this.trafficLoop[0];
    return { x: last.x, y: last.y, angle: 0, zoneId: last.zoneId };
  }

  private renderDynamicRoads(): void {
    const g = this.roadDynamicGfx;
    g.clear();

    const pulse = 0.5 + 0.5 * Math.sin(this.clockTime * 7.5);

    for (const z of this.zones) {
      if (z.isBlackIce) {
        // Glossy black ice sheen + pulsing crimson outline
        this.strokePolyline(g, z.config.points, 30, 0x0f172a, 0.72);
        this.strokePolyline(g, z.config.points, 22, 0x38bdf8, 0.25 + pulse * 0.25);
        this.strokePolyline(g, z.config.points, 36, 0xef4444, 0.35 + pulse * 0.45);
      } else if (z.isFrozen) {
        // Frosted crystalline ice layer
        this.strokePolyline(g, z.config.points, 27, 0xbae6fd, 0.62);
        this.strokeDashedPolyline(g, z.config.points, 14, 0xe0f2fe, 0.55, 8, 16);
      } else {
        // Clear wet road with subtle melted sheen
        if (z.clearedFlashTimer > 0) {
          this.strokePolyline(
            g,
            z.config.points,
            32,
            0x4ade80,
            Math.min(0.65, z.clearedFlashTimer * 0.5)
          );
        }
        // Subtle brine tint indicator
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

  private updateZoneBadges(): void {
    const selected = SOLUTES[this.selectedSolute];
    const pulse = 0.5 + 0.5 * Math.sin(this.clockTime * 8);

    for (const z of this.zones) {
      const vis = this.zoneVisuals.get(z.config.id);
      if (!vis) continue;

      const g = vis.plateGfx;
      g.clear();

      let borderColor = 0x22c55e; // Clear green
      let fillColor = 0x16293b;
      if (z.isBlackIce) {
        borderColor = 0xef4444;
        fillColor = 0x45121c;
      } else if (z.isFrozen) {
        borderColor = 0x38bdf8;
        fillColor = 0x172d44;
      }

      // Badge plate
      g.fillStyle(fillColor, 0.93);
      g.fillRoundedRect(-74, -35, 148, 64, 11);
      g.lineStyle(z.isBlackIce ? 3.5 : 2.5, borderColor, 1);
      g.strokeRoundedRect(-74, -35, 148, 64, 11);

      // Status LED dot
      g.fillStyle(borderColor, 1);
      g.fillCircle(-61, -22, 4.5);

      // Black ice pulsing alert halo
      vis.alertRing.clear();
      if (z.isBlackIce) {
        const bp = z.config.badgePos;
        vis.alertRing.lineStyle(3, 0xef4444, 0.35 + pulse * 0.55);
        vis.alertRing.strokeRoundedRect(bp.x - 80 - pulse * 3, bp.y - 41 - pulse * 3, 160 + pulse * 6, 76 + pulse * 6, 14);
      }

      vis.tempText.setText(`${z.roadTemp.toFixed(1)}°C`);
      vis.tempText.setColor(z.isBlackIce ? '#fca5a5' : z.isFrozen ? '#7dd3fc' : '#86efac');

      const tfVal = -z.effectiveDeltaTf;
      vis.tfText.setText(z.effectiveDeltaTf > 0.1 ? `Tf ${tfVal.toFixed(1)}°` : 'Tf 0.0°');

      if (z.truckEnRouteId !== null) {
        vis.hintText.setText('TRUCK EN ROUTE...');
        vis.hintText.setColor('#fbbf24');
      } else if (z.isBlackIce) {
        const willMelt = willSoluteMeltZone(z, selected);
        vis.hintText.setText(willMelt ? `⚠ BLACK ICE • MELTS` : `⚠ BLACK ICE • NEED i=3`);
        vis.hintText.setColor(willMelt ? '#fde047' : '#fca5a5');
      } else if (z.isFrozen) {
        const willMelt = willSoluteMeltZone(z, selected);
        vis.hintText.setText(
          willMelt ? `✓ ${selected.name} MELTS` : `✗ NEED HIGHER i`
        );
        vis.hintText.setColor(willMelt ? '#4ade80' : '#fb923c');
      } else {
        vis.hintText.setText('CLEAR • FLOWING');
        vis.hintText.setColor('#86efac');
      }
    }
  }

  private emitSaltSpray(x: number, y: number, angle: number, color: number): void {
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
        color: Math.random() > 0.35 ? 0xffffff : color,
        size: 2.2 + Math.random() * 1.8,
      });
    }
  }

  private updateSaltParticles(dt: number): void {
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

  private updateSnow(dt: number): void {
    const g = this.snowGfx;
    g.clear();
    const windMult = this.shiftIndex === 3 ? 1.75 : this.shiftIndex === 2 ? 1.3 : 1.0;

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
      g.fillStyle(0xffffff, s.alpha);
      g.fillCircle(s.x, s.y, s.r);
    }
  }

  private finishShift(won: boolean): void {
    if (!won) {
      this.screen = 'gameover';
      audio.play('black_ice', 0.75);
      const stats = this.buildShiftStats();
      this.ui.showSummary('gameover', stats);
      this.syncUI();
      return;
    }

    audio.play('shift_win', 0.8);
    this.score += Math.round(this.budget + this.passability * 4);
    void saveProgress({
      bestScore: Math.round(this.score),
      highestShiftCleared: this.shiftIndex,
    });

    const stats = this.buildShiftStats();
    if (this.shiftIndex >= SHIFTS.length) {
      this.screen = 'victory';
      this.ui.showSummary('victory', stats);
    } else {
      this.screen = 'shift_summary';
      this.ui.showSummary('shift_summary', stats);
    }
    this.syncUI();
  }

  private buildShiftStats(): ShiftStats {
    const effRatio =
      this.dispatches > 0 ? this.optimalDispatches / this.dispatches : 1;
    let grade: 'S' | 'A' | 'B' | 'C' = 'B';
    if (this.passability >= 80 && this.budget >= 180 && this.wastedDispatches <= 1) {
      grade = 'S';
    } else if (this.passability >= 65 && effRatio >= 0.45) {
      grade = 'A';
    } else if (this.passability >= 35) {
      grade = 'B';
    } else {
      grade = 'C';
    }

    const note =
      this.wastedDispatches > 2
        ? `Tip: Save CaCl₂/MgCl₂ (i=3) for freezes below −9°C and Black Ice; use Sugar (i=1) or NaCl (i=2) on milder valley roads! (K_f = ${KF_WATER}°C/m)`
        : `Great colligative chemistry! Using i=3 salts on deep freezes and cheaper i=1/i=2 solutes on mild passes saved budget & tons of salt.`;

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
      note,
    };
  }

  // =========================================================================
  // Helpers & Telemetry
  // =========================================================================

  private spawnFloatingText(x: number, y: number, text: string, color: string): void {
    const t = this.add
      .text(x, y, text, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '15px',
        color,
        stroke: '#0d1b2a',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(42);

    this.tweens.add({
      targets: t,
      y: y - 34,
      alpha: 0,
      duration: 1450,
      ease: 'Cubic.easeOut',
      onComplete: () => t.destroy(),
    });
  }

  private drawHeadlightCone(
    g: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    angle: number,
    startOffset: number,
    length: number,
    halfSpreadRad: number,
    color: number,
    alpha: number
  ): void {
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

  private strokePolyline(
    g: Phaser.GameObjects.Graphics,
    pts: Point2D[],
    width: number,
    color: number,
    alpha: number
  ): void {
    if (pts.length < 2) return;
    g.lineStyle(width, color, alpha);
    g.beginPath();
    g.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      g.lineTo(pts[i].x, pts[i].y);
    }
    g.strokePath();
    // Rounded joint caps only on opaque strokes (avoids alpha double-blending at bends)
    if (alpha >= 0.99) {
      g.fillStyle(color, alpha);
      for (const p of pts) {
        g.fillCircle(p.x, p.y, width / 2);
      }
    }
  }

  private strokeDashedPolyline(
    g: Phaser.GameObjects.Graphics,
    pts: Point2D[],
    width: number,
    color: number,
    alpha: number,
    dashLen: number,
    gapLen: number
  ): void {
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
        g.moveTo(a.x + (dx * d) / segLen, a.y + (dy * d) / segLen);
        g.lineTo(a.x + (dx * d2) / segLen, a.y + (dy * d2) / segLen);
        g.strokePath();
        d += dashLen + gapLen;
      }
    }
  }

  private findNearestZone(x: number, y: number, maxDist: number): RoadZoneState | null {
    let best: RoadZoneState | null = null;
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

  private distToSegment(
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
    if (lenSq === 0) return Math.hypot(px - x1, py - y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  private syncUI(): void {
    const idleTrucks = this.trucks.filter(
      (t) => t.state === 'idle' || t.state === 'returning'
    ).length;
    this.ui.updateHud({
      shiftIndex: this.shiftIndex,
      shiftName: this.currentShift.name,
      budget: this.budget,
      passability: this.passability,
      timeRemaining: this.timeRemaining,
      idleTrucks,
      totalTrucks: this.trucks.length,
      selectedSolute: this.selectedSolute,
    });
  }

  public getSnapshot(): GameSnapshot {
    const firstTruck = this.trucks[0];
    const frozenZones = this.zones.filter((z) => z.isFrozen).length;
    return {
      screen: this.screen === 'shift_summary' || this.screen === 'victory' ? 'gameover' : this.screen,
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
        activeTrucks: this.trucks.filter((t) => t.state !== 'idle').length,
      },
    };
  }
}
