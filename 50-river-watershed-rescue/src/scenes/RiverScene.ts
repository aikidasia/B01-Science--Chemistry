import Phaser from 'phaser';
import { AudioController } from '../audio';
import {
  applyStoichiometricDose,
  createInitialStations,
  getHealthBadgeColor,
  getWaterColorHex,
  stepWatershedSimulation,
} from '../chemistry';
import { loadSaveRecord, persistSaveRecord } from '../platform';
import {
  CrateData,
  GameScreen,
  ReagentType,
  RegionId,
  SaveRecord,
  StationState,
  SupplyInventory,
} from '../types';
import { GameUI } from '../ui';

interface RiverSegment {
  fromId: string;
  toId: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width: number;
  region: RegionId;
}

interface ActiveBoat {
  sprite: Phaser.GameObjects.Image;
  targetStationId: string;
  reagent: ReagentType;
  doseMol: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  progress: number;
  duration: number;
  delivered: boolean;
  leaving: boolean;
}

interface FoamBubble {
  x: number;
  y: number;
  r: number;
  life: number;
  maxLife: number;
  stationId: string;
}

interface FlowStreak {
  segIdx: number;
  t: number;
  offset: number;
  speed: number;
  length: number;
}

interface CrateVisual {
  data: CrateData;
  sprite: Phaser.GameObjects.Image;
  ring: Phaser.GameObjects.Arc;
  label: Phaser.GameObjects.Text;
}

const WORLD_WIDTH = 2500;
const WORLD_HEIGHT = 1180;
const HELIPAD_POS = { x: 760, y: 245 };
const CRANE_POS = { x: 1010, y: 310 };
const BOAT_DOCK_POS = { x: 740, y: 405 };

export class RiverScene extends Phaser.Scene {
  public screen: GameScreen = 'title';
  public stations: StationState[] = [];
  public inventory: SupplyInventory = { base: 240, acid: 180, precip: 180, kits: 4 };
  public score = 0;
  public watershedHealth = 55;
  public deltaUnlocked = false;
  public activeRegion: RegionId = 'valley';
  public selectedStationId: string | null = null;

  private audio!: AudioController;
  private ui!: GameUI;
  private saveRecord: SaveRecord = { bestScore: 0, deltaUnlockedEver: false, muted: false };

  private totalDoses = 0;
  private optimalDoses = 0;
  private collapseTimer = 0;
  private heliTimer = 14;
  private nextCrateId = 1;

  // Visual layers
  private groundTile!: Phaser.GameObjects.TileSprite;
  private riverGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private cableGfx!: Phaser.GameObjects.Graphics;

  private riverSegments: RiverSegment[] = [];
  private flowStreaks: FlowStreak[] = [];
  private foamBubbles: FoamBubble[] = [];

  // Station display objects
  private stationBadges = new Map<
    string,
    {
      container: Phaser.GameObjects.Container;
      ring: Phaser.GameObjects.Arc;
      badgeBg: Phaser.GameObjects.Rectangle;
      nameTxt: Phaser.GameObjects.Text;
      statTxt: Phaser.GameObjects.Text;
      hub: Phaser.GameObjects.Image;
      turbineSprites: Phaser.GameObjects.Image[];
      damSprite?: Phaser.GameObjects.Image;
    }
  >();

  private activeBoats: ActiveBoat[] = [];
  private crates: CrateVisual[] = [];

  // Supply Helicopter
  private heliSprite!: Phaser.GameObjects.Image;
  private heliActive = false;
  private heliProgress = 0;
  private heliDropped = false;

  // Winch Crane
  private craneSprite!: Phaser.GameObjects.Image;
  private activeHaulCrate: CrateVisual | null = null;

  // Camera drag / pan
  private isDragging = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private camStartX = 0;
  private camStartY = 0;
  private keys!: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
    UP: Phaser.Input.Keyboard.Key;
    DOWN: Phaser.Input.Keyboard.Key;
    LEFT: Phaser.Input.Keyboard.Key;
    RIGHT: Phaser.Input.Keyboard.Key;
  };

  private simTime = 0;
  private uiSyncAccum = 0;
  private resizeHandler?: () => void;

  constructor() {
    super({ key: 'RiverScene' });
  }

  public preload(): void {
    this.load.image('ground_tile', 'assets/backgrounds/valley_ground_tile.png');
    this.load.image('barge_neutralizer', 'assets/sprites/barge_neutralizer.png');
    this.load.image('barge_precipitant', 'assets/sprites/barge_precipitant.png');
    this.load.image('aeration_turbine', 'assets/sprites/aeration_turbine.png');
    this.load.image('filtration_dam', 'assets/sprites/filtration_dam.png');
    this.load.image('supply_heli', 'assets/sprites/supply_heli.png');
    this.load.image('winch_crane', 'assets/sprites/winch_crane.png');
    this.load.image('supply_crate', 'assets/sprites/supply_crate.png');
    this.load.image('station_hub', 'assets/sprites/station_hub.png');
    this.load.image('factory_spill', 'assets/sprites/factory_spill.png');
    this.load.image('town_intake', 'assets/sprites/town_intake.png');
    this.load.image('trees_cluster', 'assets/sprites/trees_cluster.png');
    this.load.image('helipad_dock', 'assets/sprites/helipad_dock.png');
  }

  public create(): void {
    // Reset per-run state cleanly
    this.stations = createInitialStations();
    this.inventory = { base: 240, acid: 180, precip: 180, kits: 4 };
    this.score = 0;
    this.totalDoses = 0;
    this.optimalDoses = 0;
    this.collapseTimer = 0;
    this.deltaUnlocked = false;
    this.activeRegion = 'valley';
    this.selectedStationId = null;
    this.heliTimer = 14;
    this.heliActive = false;
    this.activeBoats = [];
    this.crates = [];
    this.activeHaulCrate = null;
    this.foamBubbles = [];
    this.stationBadges.clear();
    this.isDragging = false;
    this.dragStartX = 0;
    this.dragStartY = 0;
    this.camStartX = 0;
    this.camStartY = 0;

    this.audio = new AudioController(false);
    this.ui = new GameUI({
      onStartGame: () => this.startGame(),
      onRestartGame: () => this.restartRun(),
      onToggleMute: () => {
        this.audio.unlock();
        const muted = this.audio.toggleMute();
        this.ui.setMutedLabel(muted);
        this.saveRecord.muted = muted;
        persistSaveRecord(this.saveRecord);
      },
      onSelectStation: (id) => this.selectStation(id),
      onDeployDose: (stId, reagent, dose) => this.dispatchChemicalBoat(stId, reagent, dose),
      onDeployTurbine: (stId) => this.installTurbine(stId),
      onDeployDam: (stId) => this.installDam(stId),
      onHaulCrate: () => this.haulNextMisplacedCrate(),
      onToggleRegion: () => this.toggleRegionView(),
    });

    // Hydrate saved record asynchronously without blocking boot
    loadSaveRecord().then((rec) => {
      this.saveRecord = rec;
      this.audio.setMuted(rec.muted);
      this.ui.setMutedLabel(rec.muted);
    });

    // Camera & world bounds
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.cameras.main.setBackgroundColor('#2b5c34');

    // Seamless tiled valley ground
    this.groundTile = this.add.tileSprite(0, 0, WORLD_WIDTH, WORLD_HEIGHT, 'ground_tile');
    this.groundTile.setOrigin(0, 0).setDepth(0);

    // River & dynamic effects graphics layers
    this.riverGfx = this.add.graphics().setDepth(10);
    this.fxGfx = this.add.graphics().setDepth(35);
    this.cableGfx = this.add.graphics().setDepth(95);

    this.buildRiverTopology();
    this.placeSceneryAndLandmarks();
    this.buildStationVisuals();
    this.createSupplyHelicopter();
    this.setupInput();

    // Responsive camera framing
    this.applyResponsiveCamera();
    this.resizeHandler = () => this.applyResponsiveCamera();
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    // Focus camera nicely on the valley for the live animated title backdrop
    this.focusCameraOn(840, 445, true);
    this.ui.setScreen(this.screen);
    this.syncHUD();
  }

  private buildRiverTopology(): void {
    const byId = new Map(this.stations.map((s) => [s.id, s]));
    this.riverSegments = [];

    // Upstream source entry into Headwaters
    const head = byId.get('headwaters')!;
    this.riverSegments.push({
      fromId: 'headwaters',
      toId: 'headwaters',
      x1: 60,
      y1: 120,
      x2: head.x,
      y2: head.y,
      width: 68,
      region: 'valley',
    });

    for (const st of this.stations) {
      for (const nextId of st.downstreamIds) {
        const next = byId.get(nextId);
        if (!next) continue;
        this.riverSegments.push({
          fromId: st.id,
          toId: next.id,
          x1: st.x,
          y1: st.y,
          x2: next.x,
          y2: next.y,
          width: next.region === 'delta' ? 88 : 74 + Math.min(22, st.flowRate),
          region: next.region,
        });
      }
    }

    // Coastal ocean outlet past Delta Reef
    const reef = byId.get('delta_reef')!;
    this.riverSegments.push({
      fromId: 'delta_reef',
      toId: 'delta_reef',
      x1: reef.x,
      y1: reef.y,
      x2: WORLD_WIDTH + 60,
      y2: reef.y + 70,
      width: 140,
      region: 'delta',
    });

    // Initialize animated flow streaks
    this.flowStreaks = [];
    for (let i = 0; i < this.riverSegments.length; i++) {
      for (let k = 0; k < 6; k++) {
        this.flowStreaks.push({
          segIdx: i,
          t: (k / 6) + Math.random() * 0.1,
          offset: (Math.random() - 0.5) * 0.56,
          speed: 0.16 + Math.random() * 0.08,
          length: 0.06 + Math.random() * 0.04,
        });
      }
    }
  }

  private placeSceneryAndLandmarks(): void {
    // Industrial Chemical Plant near Headwaters Spill
    this.add
      .image(210, 145, 'factory_spill')
      .setScale(0.46)
      .setOrigin(0.5, 0.72)
      .setDepth(42);

    // Second industrial smelter in the Delta Region
    this.add
      .image(1730, 945, 'factory_spill')
      .setScale(0.42)
      .setOrigin(0.5, 0.72)
      .setDepth(42);

    // Town Waterworks at Town Intake
    this.add
      .image(885, 345, 'town_intake')
      .setScale(0.46)
      .setOrigin(0.5, 0.72)
      .setDepth(40);

    // Supply Helipad Dock
    this.add
      .image(HELIPAD_POS.x, HELIPAD_POS.y, 'helipad_dock')
      .setScale(0.48)
      .setOrigin(0.5, 0.6)
      .setDepth(38);

    // Overhead Winch Crane Tower
    this.craneSprite = this.add
      .image(CRANE_POS.x, CRANE_POS.y, 'winch_crane')
      .setScale(0.54)
      .setOrigin(0.5, 0.78)
      .setDepth(55)
      .setInteractive({ useHandCursor: true });

    this.craneSprite.on('pointerdown', () => {
      if (this.screen === 'playing') {
        this.haulNextMisplacedCrate();
      }
    });

    // Scenic tree clusters across the river valley and delta banks
    const treeSpots = [
      [110, 340, 0.48],
      [390, 175, 0.44],
      [440, 495, 0.5],
      [620, 210, 0.42],
      [675, 575, 0.48],
      [1015, 195, 0.46],
      [990, 675, 0.52],
      [1265, 420, 0.46],
      [1250, 770, 0.48],
      [1520, 450, 0.45],
      [1560, 880, 0.5],
      [1960, 380, 0.46],
      [2040, 960, 0.48],
      [2260, 480, 0.44],
    ];
    for (const [tx, ty, sc] of treeSpots) {
      this.add
        .image(tx, ty, 'trees_cluster')
        .setScale(sc)
        .setOrigin(0.5, 0.75)
        .setDepth(Math.round(ty * 0.05) + 20);
    }
  }

  private buildStationVisuals(): void {
    for (const st of this.stations) {
      // Monitoring dock sprite
      const hub = this.add
        .image(st.x + 48, st.y - 44, 'station_hub')
        .setScale(0.36)
        .setOrigin(0.5, 0.7)
        .setDepth(45)
        .setInteractive({ useHandCursor: true });

      // Clickable water target ring
      const ring = this.add
        .circle(st.x, st.y, 44, 0x2dd4bf, 0.14)
        .setStrokeStyle(3, 0x2dd4bf, 0.9)
        .setDepth(36)
        .setInteractive({ useHandCursor: true });

      // In-world floating status badge
      const container = this.add.container(st.x, st.y + 52).setDepth(75);
      const badgeBg = this.add
        .rectangle(0, 0, 148, 38, 0x0b1f28, 0.9)
        .setStrokeStyle(2, 0x2dd4bf, 0.85)
        .setInteractive({ useHandCursor: true });
      const nameTxt = this.add
        .text(0, -8, st.name, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#ffffff',
        })
        .setOrigin(0.5);
      const statTxt = this.add
        .text(0, 8, `pH ${st.params.ph.toFixed(1)} | ${st.health}%`, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '11px',
          color: '#99f6e4',
        })
        .setOrigin(0.5);
      container.add([badgeBg, nameTxt, statTxt]);

      const onSelect = () => {
        if (this.screen !== 'playing') return;
        if (st.region === 'delta' && !this.deltaUnlocked) {
          this.ui.showToast('Stabilize all 5 Valley stations to unlock the Delta Region!', 'warn');
          return;
        }
        this.audio.unlock();
        this.audio.play('click', 0.45);
        this.selectStation(st.id);
      };

      ring.on('pointerdown', onSelect);
      hub.on('pointerdown', onSelect);
      badgeBg.on('pointerdown', onSelect);

      this.stationBadges.set(st.id, {
        container,
        ring,
        badgeBg,
        nameTxt,
        statTxt,
        hub,
        turbineSprites: [],
      });
    }
  }

  private createSupplyHelicopter(): void {
    this.heliSprite = this.add
      .image(-160, 120, 'supply_heli')
      .setScale(0.46)
      .setDepth(110)
      .setVisible(false);
  }

  private setupInput(): void {
    if (this.input.keyboard) {
      this.keys = {
        W: this.input.keyboard.addKey('W'),
        A: this.input.keyboard.addKey('A'),
        S: this.input.keyboard.addKey('S'),
        D: this.input.keyboard.addKey('D'),
        UP: this.input.keyboard.addKey('UP'),
        DOWN: this.input.keyboard.addKey('DOWN'),
        LEFT: this.input.keyboard.addKey('LEFT'),
        RIGHT: this.input.keyboard.addKey('RIGHT'),
      };
    }

    // Drag camera panning on empty canvas
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer, currentlyOver: Phaser.GameObjects.GameObject[]) => {
      this.audio.unlock();
      if (currentlyOver.length === 0) {
        this.isDragging = true;
        this.dragStartX = pointer.x;
        this.dragStartY = pointer.y;
        this.camStartX = this.cameras.main.scrollX;
        this.camStartY = this.cameras.main.scrollY;
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isDragging || !pointer.isDown) return;
      const zoom = this.cameras.main.zoom || 1;
      const dx = (this.dragStartX - pointer.x) / zoom;
      const dy = (this.dragStartY - pointer.y) / zoom;
      this.cameras.main.scrollX = this.camStartX + dx;
      this.cameras.main.scrollY = this.camStartY + dy;
    });

    this.input.on('pointerup', () => {
      this.isDragging = false;
    });
  }

  private applyResponsiveCamera(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    // Choose comfortable zoom so 5 valley stations frame cleanly on desktop and mobile landscape
    const zoom = Math.max(0.62, Math.min(1.05, Math.min(w / 1450, h / 780)));
    this.cameras.main.setZoom(zoom);
  }

  public focusCameraOn(worldX: number, worldY: number, instant = false): void {
    const cam = this.cameras.main;
    if (instant) {
      cam.centerOn(worldX, worldY);
    } else {
      cam.pan(worldX, worldY, 450, 'Sine.easeInOut', true);
    }
  }

  public startGame(): void {
    this.audio.unlock();
    this.audio.play('click', 0.6);
    this.screen = 'playing';
    this.ui.setScreen('playing');
    this.selectStation('headwaters');
    this.ui.showToast('SPILL ALERT! Diagnose Headwaters Spill and neutralize the acid plume.', 'warn');
    this.syncHUD();
  }

  public restartRun(): void {
    this.audio.unlock();
    this.audio.play('click', 0.6);
    this.screen = 'playing';
    this.scene.restart();
  }

  public selectStation(id: string | null): void {
    this.selectedStationId = id;
    if (!id) {
      this.ui.selectStation(null);
      return;
    }
    const st = this.stations.find((s) => s.id === id);
    if (!st) return;
    this.activeRegion = st.region;
    this.ui.selectStation(st);
    // Offset slightly left of center so the right-side drawer doesn't cover the station
    this.focusCameraOn(st.x + 120, st.y);
    this.syncHUD();
  }

  public toggleRegionView(): void {
    if (!this.deltaUnlocked) return;
    this.audio.play('click', 0.5);
    if (this.activeRegion === 'valley') {
      this.activeRegion = 'delta';
      this.focusCameraOn(1920, 690);
      this.selectStation('estuary_n');
    } else {
      this.activeRegion = 'valley';
      this.focusCameraOn(840, 445);
      this.selectStation('town');
    }
  }

  public unlockDeltaRegion(): void {
    if (this.deltaUnlocked) return;
    this.deltaUnlocked = true;
    this.score += 500;
    this.inventory.base += 140;
    this.inventory.acid += 140;
    this.inventory.precip += 140;
    this.inventory.kits += 3;
    this.saveRecord.deltaUnlockedEver = true;
    persistSaveRecord(this.saveRecord);

    this.audio.play('stabilized', 0.85);
    this.ui.showToast('DELTA REGION UNLOCKED! Estuary industrial runoffs detected (+500 & Bonus Supplies)', 'good');
    this.activeRegion = 'delta';
    this.focusCameraOn(1920, 690);
    this.syncHUD();
  }

  private dispatchChemicalBoat(stationId: string, reagent: ReagentType, doseMol: number): void {
    const st = this.stations.find((s) => s.id === stationId);
    if (!st) return;

    // Deduct chemical inventory
    if (reagent === 'base') {
      if (this.inventory.base < doseMol) return;
      this.inventory.base -= doseMol;
    } else if (reagent === 'acid') {
      if (this.inventory.acid < doseMol) return;
      this.inventory.acid -= doseMol;
    } else {
      if (this.inventory.precip < doseMol) return;
      this.inventory.precip -= doseMol;
    }

    this.audio.play('deploy', 0.65);

    const texture = reagent === 'precip' ? 'barge_precipitant' : 'barge_neutralizer';
    const startX = st.region === 'delta' ? 1480 : BOAT_DOCK_POS.x;
    const startY = st.region === 'delta' ? 700 : BOAT_DOCK_POS.y;
    const sprite = this.add
      .image(startX, startY, texture)
      .setScale(0.32)
      .setDepth(65);
    sprite.setFlipX(st.x < startX);

    this.activeBoats.push({
      sprite,
      targetStationId: stationId,
      reagent,
      doseMol,
      startX,
      startY,
      targetX: st.x - 12,
      targetY: st.y + 4,
      progress: 0,
      duration: 1.35,
      delivered: false,
      leaving: false,
    });

    this.syncHUD();
  }

  private installTurbine(stationId: string): void {
    const st = this.stations.find((s) => s.id === stationId);
    if (!st || st.turbines >= 2 || this.inventory.kits < 1) return;

    this.inventory.kits -= 1;
    st.turbines += 1;
    this.score += 60;
    this.audio.play('deploy', 0.65);

    const badge = this.stationBadges.get(st.id);
    if (badge) {
      const offsetX = st.turbines === 1 ? -34 : 32;
      const offsetY = st.turbines === 1 ? -14 : 16;
      const sp = this.add
        .image(st.x + offsetX, st.y + offsetY, 'aeration_turbine')
        .setScale(0.24)
        .setDepth(52);
      badge.turbineSprites.push(sp);
    }

    this.ui.showToast(`Aeration Turbine deployed at ${st.name}! O₂ rising & cooling active.`, 'good');
    this.syncHUD();
  }

  private installDam(stationId: string): void {
    const st = this.stations.find((s) => s.id === stationId);
    if (!st || st.hasDam || this.inventory.kits < 1) return;

    this.inventory.kits -= 1;
    st.hasDam = true;
    this.score += 80;
    this.audio.play('deploy', 0.7);

    const badge = this.stationBadges.get(st.id);
    if (badge) {
      badge.damSprite = this.add
        .image(st.x + 28, st.y + 18, 'filtration_dam')
        .setScale(0.28)
        .setDepth(50);
    }

    this.ui.showToast(`Filtration Dam installed at ${st.name}! Downstream runoff cut by 70%.`, 'good');
    this.syncHUD();
  }

  private triggerHelicopterDrop(): void {
    if (this.heliActive) return;
    this.heliActive = true;
    this.heliProgress = 0;
    this.heliDropped = false;
    this.heliSprite.setVisible(true);
    this.heliSprite.setPosition(HELIPAD_POS.x - 520, HELIPAD_POS.y - 260);
    this.audio.play('heli', 0.5);
    this.ui.showToast('Supply Helicopter inbound with chemical & equipment batch!', 'info');
  }

  private dropSupplyBatch(): void {
    // Auto-collected pad shipment
    this.inventory.base += 55;
    this.inventory.acid += 45;
    this.inventory.precip += 45;
    this.inventory.kits += 1;
    this.audio.play('crate', 0.6);
    this.spawnFloatingText(HELIPAD_POS.x, HELIPAD_POS.y - 30, '+55 NaOH / +45 H₂SO₄ / +1 Kit', '#5eead4');

    // Spawn 1-2 drifted / misplaced crates on the riverbank/eddy for the Overhead Winch Crane!
    const existingDrifted = this.crates.filter((c) => c.data.drifted).length;
    if (existingDrifted < 3) {
      const driftSpots = [
        { x: 930, y: 410 },
        { x: 1085, y: 470 },
        { x: 860, y: 505 },
        { x: 1185, y: 525 },
      ];
      const spot = driftSpots[Math.floor(Math.random() * driftSpots.length)];
      const jitterX = (Math.random() - 0.5) * 40;
      const jitterY = (Math.random() - 0.5) * 30;
      this.spawnDriftedCrate(spot.x + jitterX, spot.y + jitterY);
    }
  }

  private spawnDriftedCrate(x: number, y: number): void {
    const id = this.nextCrateId++;
    const bonusKit = Math.random() < 0.45 ? 1 : 0;
    const data: CrateData = {
      id,
      x,
      y,
      drifted: true,
      hauling: false,
      haulProgress: 0,
      contents: { base: 40, acid: 35, precip: 35, kits: bonusKit },
      label: bonusKit ? '+Chem & Kit' : '+110 mol Chem',
    };

    const ring = this.add
      .circle(x, y, 26, 0xfbbf24, 0.2)
      .setStrokeStyle(2.5, 0xfbbf24, 0.95)
      .setDepth(58);
    const sprite = this.add
      .image(x, y, 'supply_crate')
      .setScale(0.22)
      .setDepth(60)
      .setInteractive({ useHandCursor: true });
    const label = this.add
      .text(x, y + 24, 'HAUL CRATE', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#fef3c7',
        backgroundColor: '#78350f',
        padding: { x: 4, y: 2 },
      })
      .setOrigin(0.5)
      .setDepth(62);

    const visual: CrateVisual = { data, sprite, ring, label };
    sprite.on('pointerdown', () => {
      if (this.screen === 'playing') {
        this.startHaulCrate(visual);
      }
    });

    this.crates.push(visual);
    this.ui.showToast('Misplaced crate drifted into the river! Click it or use the Winch Crane.', 'warn');
  }

  public haulNextMisplacedCrate(): void {
    if (this.activeHaulCrate) return;
    const next = this.crates.find((c) => c.data.drifted && !c.data.hauling);
    if (next) {
      this.startHaulCrate(next);
    }
  }

  private startHaulCrate(crate: CrateVisual): void {
    if (this.activeHaulCrate || crate.data.hauling) return;
    crate.data.hauling = true;
    crate.data.haulProgress = 0;
    this.activeHaulCrate = crate;
    this.audio.play('winch', 0.65);
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string): void {
    const txt = this.add
      .text(x, y, text, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color,
        stroke: '#071a21',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(120);

    this.tweens.add({
      targets: txt,
      y: y - 42,
      alpha: 0,
      duration: 1500,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  public stepSimulation(dt: number): void {
    this.simTime += dt;

    // Update animated river flow streaks always (keeps title screen alive!)
    for (const f of this.flowStreaks) {
      f.t += f.speed * dt;
      if (f.t > 1) f.t -= 1;
    }

    // Spawn stagnant danger foam bubbles on stressed/danger stations
    for (const st of this.stations) {
      if (st.region === 'delta' && !this.deltaUnlocked) continue;
      if (st.health < 45 && Math.random() < dt * (st.health < 30 ? 7.5 : 3.2)) {
        this.foamBubbles.push({
          x: st.x + (Math.random() - 0.5) * 76,
          y: st.y + (Math.random() - 0.5) * 44,
          r: 3 + Math.random() * 6,
          life: 0,
          maxLife: 1.2 + Math.random() * 0.9,
          stationId: st.id,
        });
      }
      // Also spawn crisp white oxygen bubbles around aeration turbines
      if (st.turbines > 0 && Math.random() < dt * 4 * st.turbines) {
        this.foamBubbles.push({
          x: st.x + (Math.random() - 0.5) * 64,
          y: st.y + (Math.random() - 0.5) * 34,
          r: 2.5 + Math.random() * 3.5,
          life: 0,
          maxLife: 0.85,
          stationId: 'aeration',
        });
      }
    }

    for (let i = this.foamBubbles.length - 1; i >= 0; i--) {
      const b = this.foamBubbles[i];
      b.life += dt;
      b.y -= dt * 10;
      if (b.life >= b.maxLife) {
        this.foamBubbles.splice(i, 1);
      }
    }

    if (this.screen !== 'playing') {
      this.renderDynamicRiver();
      this.renderStationIndicators();
      return;
    }

    // Keyboard camera panning
    const panSpeed = 480 * dt;
    if (this.keys) {
      if (this.keys.A.isDown || this.keys.LEFT.isDown) this.cameras.main.scrollX -= panSpeed;
      if (this.keys.D.isDown || this.keys.RIGHT.isDown) this.cameras.main.scrollX += panSpeed;
      if (this.keys.W.isDown || this.keys.UP.isDown) this.cameras.main.scrollY -= panSpeed;
      if (this.keys.S.isDown || this.keys.DOWN.isDown) this.cameras.main.scrollY += panSpeed;
    }

    // 1. Step environmental chemistry & downstream flow
    const { newlyStabilized, dangerAlerts } = stepWatershedSimulation(
      this.stations,
      dt,
      this.deltaUnlocked
    );

    for (const st of newlyStabilized) {
      this.score += 250;
      this.audio.play('stabilized', 0.75);
      this.spawnFloatingText(st.x, st.y - 38, `${st.name} STABILIZED! +250`, '#34d399');
      this.ui.showToast(`${st.name} stabilized in healthy water targets!`, 'good');
    }

    for (const st of dangerAlerts) {
      this.audio.play('alert', 0.45);
      this.ui.showToast(`DANGER: ${st.name} water quality critical — foam building!`, 'danger');
    }

    // 2. Check Valley -> Delta Region unlock & Victory / Collapse
    const valleyStations = this.stations.filter((s) => s.region === 'valley');
    const deltaStations = this.stations.filter((s) => s.region === 'delta');

    if (!this.deltaUnlocked && valleyStations.every((s) => s.stabilized)) {
      this.unlockDeltaRegion();
    } else if (this.deltaUnlocked && valleyStations.every((s) => s.stabilized) && deltaStations.every((s) => s.stabilized)) {
      this.finishGame(true);
      return;
    }

    const activeStations = this.deltaUnlocked ? this.stations : valleyStations;
    const avgHealth = activeStations.reduce((acc, s) => acc + s.health, 0) / activeStations.length;
    this.watershedHealth = Math.round(avgHealth);

    if (this.watershedHealth <= 14) {
      this.collapseTimer += dt;
      if (this.collapseTimer >= 8) {
        this.finishGame(false);
        return;
      }
    } else {
      this.collapseTimer = Math.max(0, this.collapseTimer - dt);
    }

    // 3. Update active chemical response boats
    this.updateBoats(dt);

    // 4. Timed Supply Helicopter delivery
    this.heliTimer -= dt;
    if (this.heliTimer <= 0) {
      this.heliTimer = 18;
      this.triggerHelicopterDrop();
    }
    this.updateHelicopter(dt);

    // 5. Update Overhead Winch Crane grappling cable & crate hauling
    this.updateWinchCrane(dt);

    // 6. Render river water-color health gradients, foam, and badges
    this.renderDynamicRiver();
    this.renderStationIndicators();

    this.uiSyncAccum += dt;
    if (this.uiSyncAccum >= 0.14) {
      this.uiSyncAccum = 0;
      this.syncHUD();
    }
  }

  private updateBoats(dt: number): void {
    for (let i = this.activeBoats.length - 1; i >= 0; i--) {
      const b = this.activeBoats[i];
      b.progress += dt / b.duration;

      if (!b.delivered) {
        const t = Math.min(1, b.progress);
        const ease = t * (2 - t);
        const bob = Math.sin(this.simTime * 8 + i) * 3;
        b.sprite.setPosition(
          Phaser.Math.Linear(b.startX, b.targetX, ease),
          Phaser.Math.Linear(b.startY, b.targetY, ease) + bob
        );

        if (t >= 1) {
          b.delivered = true;
          b.progress = 0;
          const st = this.stations.find((s) => s.id === b.targetStationId);
          if (st) {
            const outcome = applyStoichiometricDose(st, b.reagent, b.doseMol);
            this.totalDoses += 1;
            if (outcome.quality === 'optimal') this.optimalDoses += 1;
            this.score = Math.max(0, this.score + outcome.scoreDelta);

            const tone =
              outcome.quality === 'optimal'
                ? 'good'
                : outcome.quality === 'underdose'
                ? 'warn'
                : 'danger';
            this.audio.play(tone === 'danger' ? 'overdose' : 'dose', 0.72);
            this.ui.showToast(outcome.message, tone);
            this.spawnFloatingText(
              st.x,
              st.y - 26,
              outcome.quality === 'optimal'
                ? 'OPTIMAL DOSE!'
                : outcome.quality === 'underdose'
                ? 'UNDER-DOSED'
                : 'OVER-DOSED!',
              tone === 'good' ? '#34d399' : tone === 'warn' ? '#fbbf24' : '#f87171'
            );
            this.syncHUD();
          }
        }
      } else {
        // Fade out after dosing spray completes
        b.sprite.setAlpha(Math.max(0, 1 - b.progress * 1.4));
        if (b.progress >= 0.75) {
          b.sprite.destroy();
          this.activeBoats.splice(i, 1);
        }
      }
    }
  }

  private updateHelicopter(dt: number): void {
    if (!this.heliActive) return;
    this.heliProgress += dt * 0.24;
    const t = this.heliProgress;

    const x = Phaser.Math.Linear(HELIPAD_POS.x - 560, HELIPAD_POS.x + 680, t);
    const y = HELIPAD_POS.y - 160 + Math.sin(t * Math.PI) * 110;
    this.heliSprite.setPosition(x, y);

    if (!this.heliDropped && t >= 0.46) {
      this.heliDropped = true;
      this.dropSupplyBatch();
    }

    if (t >= 1) {
      this.heliActive = false;
      this.heliSprite.setVisible(false);
    }
  }

  private updateWinchCrane(dt: number): void {
    this.cableGfx.clear();

    // Gentle bobbing on drifted crates
    for (const c of this.crates) {
      if (!c.data.hauling) {
        c.sprite.y = c.data.y + Math.sin(this.simTime * 3.5 + c.data.id) * 3;
        c.ring.setScale(1 + Math.sin(this.simTime * 4.5) * 0.08);
      }
    }

    if (!this.activeHaulCrate) return;

    const crate = this.activeHaulCrate;
    crate.data.haulProgress += dt * 0.85;
    const p = crate.data.haulProgress;

    const tipX = CRANE_POS.x + 36;
    const tipY = CRANE_POS.y - 78;

    let hookX = crate.data.x;
    let hookY = crate.data.y;

    if (p < 0.35) {
      // Phase 1: Grappling cable extends from crane boom tip to crate
      const t = p / 0.35;
      hookX = Phaser.Math.Linear(tipX, crate.data.x, t);
      hookY = Phaser.Math.Linear(tipY, crate.data.y, t);
    } else if (p < 1.0) {
      // Phase 2: Reel crate back to crane dock
      const t = (p - 0.35) / 0.65;
      hookX = Phaser.Math.Linear(crate.data.x, CRANE_POS.x + 12, t);
      hookY = Phaser.Math.Linear(crate.data.y, CRANE_POS.y + 8, t);
      crate.sprite.setPosition(hookX, hookY);
      crate.ring.setPosition(hookX, hookY);
      crate.label.setPosition(hookX, hookY + 24);
    } else {
      // Crate recovered!
      const c = crate.data.contents;
      this.inventory.base += c.base ?? 0;
      this.inventory.acid += c.acid ?? 0;
      this.inventory.precip += c.precip ?? 0;
      this.inventory.kits += c.kits ?? 0;
      this.score += 75;
      this.audio.play('crate', 0.72);
      this.spawnFloatingText(CRANE_POS.x, CRANE_POS.y - 36, `RECOVERED ${crate.data.label}! +75`, '#fde68a');
      this.ui.showToast(`Winch Crane recovered drifted crate (${crate.data.label})!`, 'good');

      crate.sprite.destroy();
      crate.ring.destroy();
      crate.label.destroy();
      const idx = this.crates.indexOf(crate);
      if (idx >= 0) this.crates.splice(idx, 1);
      this.activeHaulCrate = null;
      this.syncHUD();
      return;
    }

    // Draw taut steel grappling cable + grapple claw
    this.cableGfx.lineStyle(3, 0x1e293b, 0.95);
    this.cableGfx.beginPath();
    this.cableGfx.moveTo(tipX, tipY);
    this.cableGfx.lineTo(hookX, hookY);
    this.cableGfx.strokePath();

    this.cableGfx.lineStyle(1.5, 0xfbbf24, 0.95);
    this.cableGfx.strokeCircle(hookX, hookY, 7);
    this.cableGfx.fillStyle(0xf59e0b, 1);
    this.cableGfx.fillCircle(hookX, hookY, 4);
  }

  private renderDynamicRiver(): void {
    this.riverGfx.clear();
    this.fxGfx.clear();

    const byId = new Map(this.stations.map((s) => [s.id, s]));

    // 1. Earthen banks underneath river channel
    for (const seg of this.riverSegments) {
      if (seg.region === 'delta' && !this.deltaUnlocked) continue;
      this.riverGfx.lineStyle(seg.width + 24, 0x6b5c43, 0.9);
      this.riverGfx.beginPath();
      this.riverGfx.moveTo(seg.x1, seg.y1);
      this.riverGfx.lineTo(seg.x2, seg.y2);
      this.riverGfx.strokePath();
      this.riverGfx.fillStyle(0x6b5c43, 0.9);
      this.riverGfx.fillCircle(seg.x1, seg.y1, (seg.width + 24) * 0.5);
      this.riverGfx.fillCircle(seg.x2, seg.y2, (seg.width + 24) * 0.5);
    }

    // 2. Dynamic health-colored river water segments
    for (const seg of this.riverSegments) {
      if (seg.region === 'delta' && !this.deltaUnlocked) continue;
      const fromSt = byId.get(seg.fromId);
      const toSt = byId.get(seg.toId);
      const avgH = fromSt && toSt ? (fromSt.health + toSt.health) * 0.5 : 50;
      const waterColor = getWaterColorHex(avgH);

      this.riverGfx.lineStyle(seg.width, waterColor, 0.97);
      this.riverGfx.beginPath();
      this.riverGfx.moveTo(seg.x1, seg.y1);
      this.riverGfx.lineTo(seg.x2, seg.y2);
      this.riverGfx.strokePath();

      this.riverGfx.fillStyle(waterColor, 0.97);
      this.riverGfx.fillCircle(seg.x1, seg.y1, seg.width * 0.5);
      this.riverGfx.fillCircle(seg.x2, seg.y2, seg.width * 0.5);
    }

    // 3. Animated water current streaks
    for (const f of this.flowStreaks) {
      const seg = this.riverSegments[f.segIdx];
      if (!seg || (seg.region === 'delta' && !this.deltaUnlocked)) continue;
      const dx = seg.x2 - seg.x1;
      const dy = seg.y2 - seg.y1;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;

      const t1 = f.t;
      const t2 = Math.min(1, f.t + f.length);
      const off = f.offset * seg.width * 0.6;
      const sx1 = seg.x1 + dx * t1 + nx * off;
      const sy1 = seg.y1 + dy * t1 + ny * off;
      const sx2 = seg.x1 + dx * t2 + nx * off;
      const sy2 = seg.y1 + dy * t2 + ny * off;

      this.fxGfx.lineStyle(2.5, 0xffffff, 0.34);
      this.fxGfx.beginPath();
      this.fxGfx.moveTo(sx1, sy1);
      this.fxGfx.lineTo(sx2, sy2);
      this.fxGfx.strokePath();
    }

    // 4. Stagnant danger foam bubbles & aeration oxygen bubbles
    for (const b of this.foamBubbles) {
      const alpha = Math.sin((b.life / b.maxLife) * Math.PI) * 0.85;
      if (b.stationId === 'aeration') {
        this.fxGfx.fillStyle(0xe0f2fe, alpha);
        this.fxGfx.fillCircle(b.x, b.y, b.r);
      } else {
        // Stagnant murky foam bubble
        this.fxGfx.fillStyle(0xd6cca9, alpha);
        this.fxGfx.fillCircle(b.x, b.y, b.r);
        this.fxGfx.lineStyle(1.2, 0x7c6f52, alpha);
        this.fxGfx.strokeCircle(b.x, b.y, b.r);
      }
    }
  }

  private renderStationIndicators(): void {
    const pulse = 1 + Math.sin(this.simTime * 5.2) * 0.08;
    for (const st of this.stations) {
      const vis = this.stationBadges.get(st.id);
      if (!vis) continue;

      const visible = st.region === 'valley' || this.deltaUnlocked;
      vis.container.setVisible(visible);
      vis.ring.setVisible(visible);
      vis.hub.setVisible(visible);
      if (!visible) continue;

      const selected = st.id === this.selectedStationId;
      const badgeColorHex = Phaser.Display.Color.HexStringToColor(
        st.stabilized ? '#34d399' : getHealthBadgeColor(st.health)
      ).color;

      vis.ring.setStrokeStyle(selected ? 4.5 : 2.8, selected ? 0xffffff : badgeColorHex, 0.95);
      vis.ring.setFillStyle(badgeColorHex, st.health < 40 ? 0.25 : 0.12);
      vis.ring.setScale(st.health < 40 || selected ? pulse : 1);

      vis.badgeBg.setStrokeStyle(selected ? 2.8 : 1.8, badgeColorHex, 0.95);
      vis.nameTxt.setText(st.stabilized ? `${st.name} ✓` : st.name);
      vis.statTxt.setText(`pH ${st.params.ph.toFixed(1)} | ${st.health}%`);
      vis.statTxt.setColor(st.stabilized ? '#6ee7b7' : st.health < 40 ? '#fca5a5' : '#99f6e4');
    }
  }

  private finishGame(victory: boolean): void {
    this.screen = victory ? 'victory' : 'gameover';
    if (this.score > this.saveRecord.bestScore) {
      this.saveRecord.bestScore = Math.round(this.score);
      persistSaveRecord(this.saveRecord);
    }
    const accuracy = this.totalDoses > 0 ? (this.optimalDoses / this.totalDoses) * 100 : 100;
    this.ui.showEndSummary(victory, this.score, accuracy, this.saveRecord.bestScore);
    this.ui.setScreen(this.screen);
    if (victory) {
      this.audio.play('stabilized', 0.9);
    } else {
      this.audio.play('overdose', 0.8);
    }
  }

  public getMisplacedCrateCount(): number {
    return this.crates.filter((c) => c.data.drifted).length;
  }

  private syncHUD(): void {
    const misplaced = this.getMisplacedCrateCount();
    this.ui.sync(
      this.stations,
      this.inventory,
      this.watershedHealth,
      this.score,
      this.heliTimer,
      misplaced,
      this.deltaUnlocked,
      this.activeRegion
    );
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }
}
