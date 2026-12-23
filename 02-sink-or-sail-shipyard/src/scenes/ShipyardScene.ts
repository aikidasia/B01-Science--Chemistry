import Phaser from 'phaser';
import { SoundManager } from '../audio/soundManager';
import { GRID_COLS, GRID_ROWS, LEVELS } from '../data/levels';
import { LIQUIDS, MATERIALS } from '../data/materials';
import { DEFAULT_SAVE, loadSaveData, persistSaveData, registerAutoSave } from '../platform';
import {
  analyzeBarge,
  BargeSimulation,
  getWaveHeight,
  GridCell,
} from '../sim/bargePhysics';
import {
  BargeStats,
  BuildableMaterialId,
  GamePhase,
  LevelDef,
  MedalTier,
  SaveData,
  ToolId,
} from '../types';
import { HudController } from '../ui/hudController';

const CELL_SIZE = 48;
const GRID_ORIGIN_X = 280;
const GRID_ORIGIN_Y = 230;
const WATER_BASE_Y = 505;
const WORLD_HEIGHT = 760;

interface WaterParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  radius: number;
  color: number;
  gravity: number;
}

interface SeagullActor {
  sprite: Phaser.GameObjects.Image;
  speed: number;
  baseY: number;
  phase: number;
}

export class ShipyardScene extends Phaser.Scene {
  private soundMgr!: SoundManager;
  private hud!: HudController;

  private saveData: SaveData = { ...DEFAULT_SAVE, medals: {} };
  private unsubscribeAutoSave: () => void = () => {};

  private phase: GamePhase = 'title';
  private levelIndex = 0;
  private selectedTool: ToolId = 'wood';
  private grid: GridCell[][] = [];
  private currentStats!: BargeStats;

  private sim: BargeSimulation | null = null;
  private simTime = 0;
  private keyboardThrottle = 0;
  private uiThrottle = 0;
  private gamepadThrottle = 0;
  private isPainting = false;
  private paintMode: 'place' | 'erase' = 'place';
  private lastPaintedCell = '';
  private hoverCell: { col: number; row: number } | null = null;

  // World display objects
  private skyTile!: Phaser.GameObjects.TileSprite;
  private townTile!: Phaser.GameObjects.TileSprite;
  private gulls: SeagullActor[] = [];
  private leftDock!: Phaser.GameObjects.Image;
  private rightDock!: Phaser.GameObjects.Image;
  private crane!: Phaser.GameObjects.Image;
  private harborMaster!: Phaser.GameObjects.Image;
  private deliveryFlagGfx!: Phaser.GameObjects.Graphics;

  private waterBackGfx!: Phaser.GameObjects.Graphics;
  private waterFrontGfx!: Phaser.GameObjects.Graphics;
  private drydockGfx!: Phaser.GameObjects.Graphics;
  private plimsollGfx!: Phaser.GameObjects.Graphics;
  private vfxGfx!: Phaser.GameObjects.Graphics;

  // Dynamic block sprites for build & sail
  private blockSprites: Phaser.GameObjects.Image[] = [];
  private ghostSprite!: Phaser.GameObjects.Image;
  private particles: WaterParticle[] = [];

  // Keyboard
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyA?: Phaser.Input.Keyboard.Key;
  private keyD?: Phaser.Input.Keyboard.Key;
  private keySpace?: Phaser.Input.Keyboard.Key;
  private keyEnter?: Phaser.Input.Keyboard.Key;
  private keyR?: Phaser.Input.Keyboard.Key;

  // Demo barge for live title screen animation
  private titleDemoSim: BargeSimulation | null = null;

  // Camera smoothing
  private camFocusX = 460;
  private camFocusY = 395;

  private resizeHandler?: () => void;
  private failModalTimer = 0;
  private victoryModalTimer = 0;
  private modalShownForRun = false;

  constructor() {
    super('ShipyardScene');
  }

  public preload(): void {
    this.load.image('harbor_sky', 'assets/backgrounds/harbor_sky.png');
    this.load.image('harbor_town', 'assets/backgrounds/harbor_town.png');
    this.load.image('harbor_master', 'assets/sprites/harbor_master.png');
    this.load.image('dock_pier', 'assets/sprites/dock_pier.png');
    this.load.image('harbor_crane', 'assets/sprites/harbor_crane.png');
    this.load.image('seagull', 'assets/sprites/seagull.png');

    this.load.image('block_cork', 'assets/sprites/block_cork.png');
    this.load.image('block_wood', 'assets/sprites/block_wood.png');
    this.load.image('block_aluminum', 'assets/sprites/block_aluminum.png');
    this.load.image('block_steel', 'assets/sprites/block_steel.png');
    this.load.image('block_ballast', 'assets/sprites/block_ballast.png');
    this.load.image('block_crate', 'assets/sprites/block_crate.png');

    this.load.audio('harbor_theme', 'assets/audio/harbor_theme.mp3');
    this.load.audio('block_place', 'assets/audio/block_place.wav');
    this.load.audio('block_remove', 'assets/audio/block_remove.wav');
    this.load.audio('splash', 'assets/audio/splash.wav');
    this.load.audio('creak', 'assets/audio/creak.wav');
    this.load.audio('snap', 'assets/audio/snap.wav');
    this.load.audio('horn', 'assets/audio/horn.wav');
    this.load.audio('medal', 'assets/audio/medal.wav');
    this.load.audio('sink', 'assets/audio/sink.wav');
    this.load.audio('ui_click', 'assets/audio/ui_click.wav');
  }

  public create(): void {
    this.phase = 'title';
    this.sim = null;
    this.particles = [];
    this.blockSprites = [];
    this.gulls = [];
    this.modalShownForRun = false;
    this.failModalTimer = 0;
    this.victoryModalTimer = 0;

    this.input.mouse?.disableContextMenu();

    this.soundMgr = new SoundManager(this, false);
    this.hud = new HudController({
      onStartGame: () => this.enterBuildPhase(),
      onSelectTool: (tool) => this.selectTool(tool),
      onLaunchOrReset: () => this.handleLaunchOrReset(),
      onClearHull: () => this.clearHullBlocks(),
      onToggleMute: () => this.toggleMute(),
      onSelectLevel: (levelId) => this.loadLevel(levelId, true),
      onNextLevel: () => this.advanceLevel(),
      onThrottleChange: (dir) => {
        this.uiThrottle = dir;
      },
    });

    this.createWorldVisuals();
    this.setupInputs();
    this.loadLevel(1, false);
    this.createTitleDemoBarge();
    this.hud.setPhase('title', this.getCurrentLevel());
    this.hud.setActiveTool(this.selectedTool);

    this.layoutViewport();
    this.resizeHandler = () => this.layoutViewport();
    this.scale.on('resize', this.resizeHandler);

    // Hydrate saved progress asynchronously without blocking boot
    void loadSaveData(LEVELS.length).then((loaded) => {
      this.saveData = loaded;
      this.soundMgr.setMuted(loaded.muted);
      this.hud.setMuted(loaded.muted);
      this.hud.setMedals(loaded.medals);
      if (this.phase === 'title') {
        this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, loaded.currentLevel - 1));
      }
    });

    this.unsubscribeAutoSave = registerAutoSave(() => this.saveData);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      this.unsubscribeAutoSave();
      this.soundMgr.destroy();
    });

    this.syncWindowHandle();
  }

  private createWorldVisuals(): void {
    // 1. Seamless parallax harbor sky & distant town (extended left of x=0 for ultra-wide viewports)
    this.skyTile = this.add
      .tileSprite(-600, -120, 3400, 860, 'harbor_sky')
      .setOrigin(0, 0)
      .setTileScale(0.68, 0.68)
      .setScrollFactor(0.12, 0.2)
      .setDepth(0);

    this.townTile = this.add
      .tileSprite(-600, 178, 3400, 345, 'harbor_town')
      .setOrigin(0, 0)
      .setTileScale(0.35, 0.35)
      .setScrollFactor(0.32, 0.35)
      .setTint(0xdbe8f2)
      .setAlpha(0.86)
      .setDepth(1);

    // Gliding seagulls
    for (let i = 0; i < 4; i++) {
      const gull = this.add
        .image(250 + i * 420, 115 + (i % 2) * 52, 'seagull')
        .setScale(0.24 + (i % 2) * 0.05)
        .setDepth(2)
        .setAlpha(0.92);
      this.gulls.push({
        sprite: gull,
        speed: 26 + i * 7,
        baseY: gull.y,
        phase: i * 1.7,
      });
    }

    // Back ocean wave layer
    this.waterBackGfx = this.add.graphics().setDepth(3);

    // Left shipyard dock (deck surface sits cleanly at y ≈ 476, above WATER_BASE_Y = 505)
    this.leftDock = this.add
      .image(132, 488, 'dock_pier')
      .setOrigin(0.5, 0.6)
      .setScale(0.72)
      .setDepth(4);

    // Left shipyard crane mounted solidly on the right half of the dock
    this.crane = this.add
      .image(204, 476, 'harbor_crane')
      .setOrigin(0.35, 0.96)
      .setScale(0.64)
      .setDepth(5);

    // Cheerful Harbor Master standing solidly on the wooden dock planks
    this.harborMaster = this.add
      .image(96, 474, 'harbor_master')
      .setOrigin(0.5, 1)
      .setScale(0.33)
      .setDepth(6);

    // Right delivery dock
    this.rightDock = this.add
      .image(1600, 488, 'dock_pier')
      .setOrigin(0.5, 0.6)
      .setScale(0.72)
      .setDepth(4);

    this.deliveryFlagGfx = this.add.graphics().setDepth(6);

    // Drydock blueprint grid overlay
    this.drydockGfx = this.add.graphics().setDepth(7);

    // Ghost placement preview
    this.ghostSprite = this.add
      .image(0, 0, 'block_wood')
      .setDisplaySize(CELL_SIZE, CELL_SIZE)
      .setAlpha(0.52)
      .setVisible(false)
      .setDepth(12);

    // Plimsoll waterline overlay on barge
    this.plimsollGfx = this.add.graphics().setDepth(14);

    // Foreground translucent ocean wave crest layer (gives real submerged depth!)
    this.waterFrontGfx = this.add.graphics().setDepth(16);

    // Water splash, bubble, splinter, and confetti particles
    this.vfxGfx = this.add.graphics().setDepth(18);
  }

  private setupInputs(): void {
    const kb = this.input.keyboard;
    if (kb) {
      this.cursors = kb.createCursorKeys();
      this.keyA = kb.addKey(Phaser.Input.Keyboard.KeyCodes.A);
      this.keyD = kb.addKey(Phaser.Input.Keyboard.KeyCodes.D);
      this.keySpace = kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.keyEnter = kb.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
      this.keyR = kb.addKey(Phaser.Input.Keyboard.KeyCodes.R);

      this.keySpace.on('down', () => {
        if (this.phase === 'title') {
          this.enterBuildPhase();
        } else if (this.phase === 'build') {
          this.launchBarge();
        }
      });
      this.keyEnter.on('down', () => {
        if (this.phase === 'title') {
          this.enterBuildPhase();
        } else if (this.phase === 'build') {
          this.launchBarge();
        }
      });
      this.keyR.on('down', () => {
        if (this.phase === 'sail' || this.phase === 'failed' || this.phase === 'victory') {
          this.resetToDrydock();
        }
      });
    }

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.soundMgr.unlockAndStartBgm();
      if (this.phase !== 'build') return;
      const cell = this.pointerToGridCell(pointer);
      if (!cell) return;

      this.isPainting = true;
      this.paintMode = pointer.rightButtonDown() || this.selectedTool === 'erase' ? 'erase' : 'place';
      this.lastPaintedCell = '';
      this.applyGridEdit(cell.col, cell.row, this.paintMode);
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.phase !== 'build') {
        this.hoverCell = null;
        return;
      }
      const cell = this.pointerToGridCell(pointer);
      this.hoverCell = cell;
      if (this.isPainting && cell) {
        this.applyGridEdit(cell.col, cell.row, this.paintMode);
      }
    });

    this.input.on('pointerup', () => {
      this.isPainting = false;
      this.lastPaintedCell = '';
    });
  }

  private pointerToGridCell(pointer: Phaser.Input.Pointer): { col: number; row: number } | null {
    const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
    const col = Math.floor((wp.x - GRID_ORIGIN_X) / CELL_SIZE);
    const row = Math.floor((wp.y - GRID_ORIGIN_Y) / CELL_SIZE);
    if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
    return { col, row };
  }

  private applyGridEdit(col: number, row: number, mode: 'place' | 'erase'): void {
    const key = `${col},${row}`;
    if (key === this.lastPaintedCell) return;
    this.lastPaintedCell = key;

    const existing = this.grid[row][col];
    // Required cargo crates are locked
    if (existing === 'crate' || existing === 'heavy_crate') return;

    if (mode === 'erase') {
      if (existing) {
        this.grid[row][col] = null;
        this.soundMgr.play('block_remove', 0.55, 0.95 + Math.random() * 0.1);
        this.refreshBuildDisplay();
      }
      return;
    }

    if (this.selectedTool === 'erase') return;
    const matId: BuildableMaterialId = this.selectedTool;
    if (existing !== matId) {
      this.grid[row][col] = matId;
      this.soundMgr.play('block_place', 0.6, 0.92 + Math.random() * 0.14);
      this.refreshBuildDisplay();
    }
  }

  private getCurrentLevel(): LevelDef {
    return LEVELS[this.levelIndex] ?? LEVELS[0];
  }

  private getDeliveryWorldX(): number {
    return GRID_ORIGIN_X + (GRID_COLS * CELL_SIZE) * 0.5 + this.getCurrentLevel().harborLength;
  }

  public loadLevel(levelId: number, enterBuild = true): void {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, levelId - 1));
    const level = this.getCurrentLevel();

    this.grid = Array.from({ length: GRID_ROWS }, () =>
      Array.from({ length: GRID_COLS }, () => null as GridCell)
    );

    for (const c of level.crates) {
      this.grid[c.row][c.col] = c.heavy ? 'heavy_crate' : 'crate';
    }
    if (level.starterBlocks) {
      for (const b of level.starterBlocks) {
        if (!this.grid[b.row][b.col]) {
          this.grid[b.row][b.col] = b.material;
        }
      }
    }

    const deliveryX = this.getDeliveryWorldX();
    this.rightDock.setPosition(deliveryX + 135, 488);
    this.drawDeliveryFlag(deliveryX + 82, 434);

    this.sim = null;
    this.modalShownForRun = false;
    this.saveData.currentLevel = level.id;
    persistSaveData(this.saveData);

    if (enterBuild) {
      this.phase = 'build';
      this.hud.closeModal();
      this.hud.setPhase('build', level);
      this.camFocusX = 460;
      this.camFocusY = 385;
    }

    this.refreshBuildDisplay();
    this.syncWindowHandle();
  }

  private createTitleDemoBarge(): void {
    const demoGrid: GridCell[][] = Array.from({ length: GRID_ROWS }, () =>
      Array.from({ length: GRID_COLS }, () => null as GridCell)
    );
    demoGrid[2][4] = 'crate';
    demoGrid[3][2] = 'cork';
    demoGrid[3][3] = 'wood';
    demoGrid[3][4] = 'wood';
    demoGrid[3][5] = 'wood';
    demoGrid[3][6] = 'cork';
    this.titleDemoSim = new BargeSimulation(demoGrid, 'freshwater', CELL_SIZE, 540, 488);
    this.titleDemoSim.hasSplashed = true;
    this.titleDemoSim.vy = 0;
  }

  public enterBuildPhase(): void {
    this.soundMgr.unlockAndStartBgm();
    this.soundMgr.play('ui_click', 0.65);
    this.titleDemoSim = null;
    this.loadLevel(this.levelIndex + 1, true);
  }

  private selectTool(tool: ToolId): void {
    this.soundMgr.unlockAndStartBgm();
    this.soundMgr.play('ui_click', 0.5);
    this.selectedTool = tool;
    this.hud.setActiveTool(tool);
  }

  private clearHullBlocks(): void {
    this.soundMgr.unlockAndStartBgm();
    if (this.phase !== 'build') return;
    this.soundMgr.play('block_remove', 0.6);
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const cell = this.grid[r][c];
        if (cell && cell !== 'crate' && cell !== 'heavy_crate') {
          this.grid[r][c] = null;
        }
      }
    }
    this.refreshBuildDisplay();
  }

  private toggleMute(): void {
    this.soundMgr.unlockAndStartBgm();
    const muted = this.soundMgr.toggleMute();
    this.hud.setMuted(muted);
    this.saveData.muted = muted;
    persistSaveData(this.saveData);
  }

  private handleLaunchOrReset(): void {
    this.soundMgr.unlockAndStartBgm();
    this.soundMgr.play('ui_click', 0.6);
    if (this.phase === 'build') {
      this.launchBarge();
    } else {
      this.resetToDrydock();
    }
  }

  public launchBarge(): void {
    if (this.phase !== 'build') return;
    const level = this.getCurrentLevel();
    const stats = analyzeBarge(this.grid, level.liquid);
    if (stats.blockCount === 0) return;

    if (!stats.isConnected) {
      // Gently flash warning in tip
      const tipEl = document.getElementById('harbor-tip');
      if (tipEl) {
        tipEl.innerHTML =
          '<b style="color:#ff9387;">Connect all blocks!</b> Every piece of your barge must touch horizontally or vertically before launch.';
      }
      this.soundMgr.play('creak', 0.55);
      return;
    }

    this.phase = 'sail';
    this.modalShownForRun = false;
    this.failModalTimer = 0;
    this.victoryModalTimer = 0;
    this.ghostSprite.setVisible(false);

    const startWorldX = GRID_ORIGIN_X + (stats.comCol + 0.5) * CELL_SIZE;
    const startWorldY = GRID_ORIGIN_Y + (stats.comRow + 0.5) * CELL_SIZE;
    this.sim = new BargeSimulation(this.grid, level.liquid, CELL_SIZE, startWorldX, startWorldY);

    this.hud.setPhase('sail', level);
    this.rebuildSpritesForSim(this.sim);
    this.syncWindowHandle();
  }

  public resetToDrydock(): void {
    const level = this.getCurrentLevel();
    this.phase = 'build';
    this.sim = null;
    this.modalShownForRun = false;
    this.uiThrottle = 0;
    this.camFocusX = 460;
    this.camFocusY = 385;
    this.hud.closeModal();
    this.hud.setPhase('build', level);
    this.refreshBuildDisplay();
    this.syncWindowHandle();
  }

  private advanceLevel(): void {
    const nextId = this.levelIndex + 2 <= LEVELS.length ? this.levelIndex + 2 : 1;
    this.loadLevel(nextId, true);
  }

  private clearBlockSprites(): void {
    for (const s of this.blockSprites) {
      s.destroy();
    }
    this.blockSprites = [];
  }

  private refreshBuildDisplay(): void {
    const level = this.getCurrentLevel();
    this.currentStats = analyzeBarge(this.grid, level.liquid);
    this.hud.updateStats(this.currentStats, level, this.phase, false);

    if (this.phase === 'build') {
      this.clearBlockSprites();
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const matId = this.grid[r][c];
          if (!matId) continue;
          const mat = MATERIALS[matId];
          const wx = GRID_ORIGIN_X + (c + 0.5) * CELL_SIZE;
          const wy = GRID_ORIGIN_Y + (r + 0.5) * CELL_SIZE;
          const img = this.add
            .image(wx, wy, mat.textureKey)
            .setDisplaySize(CELL_SIZE, CELL_SIZE)
            .setDepth(10);
          if (matId === 'heavy_crate') {
            img.setTint(0xdba77b);
          }
          this.blockSprites.push(img);
        }
      }
    }
    this.syncWindowHandle();
  }

  private rebuildSpritesForSim(sim: BargeSimulation): void {
    this.clearBlockSprites();
    for (const b of sim.blocks) {
      const mat = MATERIALS[b.material];
      const img = this.add
        .image(sim.x, sim.y, mat.textureKey)
        .setDisplaySize(CELL_SIZE, CELL_SIZE)
        .setDepth(10);
      if (b.material === 'heavy_crate') {
        img.setTint(0xdba77b);
      }
      this.blockSprites.push(img);
    }
  }

  private drawDeliveryFlag(x: number, y: number): void {
    this.deliveryFlagGfx.clear();
    // Wooden flagpole
    this.deliveryFlagGfx.lineStyle(5, 0x3b2615, 1);
    this.deliveryFlagGfx.lineBetween(x, y + 36, x, y - 92);
    // Brass finial
    this.deliveryFlagGfx.fillStyle(0xe5b143, 1);
    this.deliveryFlagGfx.fillCircle(x, y - 96, 6);
    // Pennant flag
    this.deliveryFlagGfx.fillStyle(0xd94638, 1);
    this.deliveryFlagGfx.fillTriangle(x + 2, y - 90, x + 72, y - 72, x + 2, y - 54);
    this.deliveryFlagGfx.lineStyle(2.5, 0x14283e, 1);
    this.deliveryFlagGfx.strokeTriangle(x + 2, y - 90, x + 72, y - 72, x + 2, y - 54);
    // White anchor stripe
    this.deliveryFlagGfx.fillStyle(0xfaf2dc, 1);
    this.deliveryFlagGfx.fillCircle(x + 22, y - 72, 7);
  }

  private layoutViewport(): void {
    const vw = this.scale.width;
    const vh = this.scale.height;
    const cam = this.cameras.main;
    if (!cam) return;

    // Fit the harbor height + drydock cleanly across desktop, 820px editor, and 844x390 phone
    const zoomX = vw / 980;
    const zoomY = vh / 610;
    const zoom = Phaser.Math.Clamp(Math.min(zoomX, zoomY), 0.56, 1.32);
    cam.setZoom(zoom);
    cam.centerOn(this.camFocusX, this.camFocusY);

    // Stretch parallax tiles to always cover full viewport including wide negative-x margins
    const coverW = Math.ceil(vw / zoom) + 1400;
    this.skyTile.setSize(coverW, 860);
    this.townTile.setSize(coverW, 345);
  }

  private pollGamepad(): void {
    const pads = navigator.getGamepads?.();
    this.gamepadThrottle = 0;
    if (!pads) return;
    for (const p of pads) {
      if (!p) continue;
      const axis = p.axes[0] ?? 0;
      if (axis > 0.35 || p.buttons[15]?.pressed) this.gamepadThrottle = 1;
      else if (axis < -0.35 || p.buttons[14]?.pressed) this.gamepadThrottle = -1;
      if (p.buttons[0]?.pressed && this.phase === 'title') {
        this.enterBuildPhase();
      }
    }
  }

  public stepFixed(dt: number): void {
    this.simTime += dt;

    // Animate seagulls
    for (const g of this.gulls) {
      g.sprite.x += g.speed * dt;
      g.sprite.y = g.baseY + Math.sin(this.simTime * 2.2 + g.phase) * 9;
      if (g.sprite.x > this.camFocusX + 1100) {
        g.sprite.x = this.camFocusX - 950;
      }
    }

    // Gentle Harbor Master breathing & clipboard nod
    if (this.harborMaster) {
      this.harborMaster.scaleY = 0.33 + Math.sin(this.simTime * 2.8) * 0.004;
      this.harborMaster.rotation = Math.sin(this.simTime * 1.6) * 0.025;
    }

    // Title screen demo barge bobbing smoothly in the harbor
    if (this.phase === 'title' && this.titleDemoSim) {
      this.titleDemoSim.step(dt, 0, WATER_BASE_Y, 99999, this.simTime);
      // Keep demo barge gently looping in front of the dock
      if (this.titleDemoSim.x > 780) {
        this.titleDemoSim.x = 340;
      }
      if (this.blockSprites.length !== this.titleDemoSim.blocks.length) {
        this.rebuildSpritesForSim(this.titleDemoSim);
      }
      this.renderSimBlocks(this.titleDemoSim);
      this.camFocusX = 500;
      this.camFocusY = 395;
    }

    // Active sailing simulation
    if (this.phase === 'sail' && this.sim) {
      this.pollGamepad();
      const kbLeft = Boolean(this.cursors?.left.isDown || this.keyA?.isDown);
      const kbRight = Boolean(this.cursors?.right.isDown || this.keyD?.isDown);
      this.keyboardThrottle = kbRight ? 1 : kbLeft ? -1 : 0;
      const throttle = this.uiThrottle !== 0 ? this.uiThrottle : this.keyboardThrottle !== 0 ? this.keyboardThrottle : this.gamepadThrottle;

      const deliveryX = this.getDeliveryWorldX();
      this.sim.step(dt, throttle, WATER_BASE_Y, deliveryX, this.simTime);

      // Audio & particle triggers
      if (this.sim.splashPending) {
        this.sim.splashPending = false;
        this.soundMgr.play('splash', 0.75);
        this.spawnSplash(this.sim.x, WATER_BASE_Y, 22, this.sim.liquid.foamColor);
      }
      if (this.sim.creakPending) {
        this.sim.creakPending = false;
        this.soundMgr.play('creak', 0.7);
      }
      if (this.sim.snapPending) {
        this.sim.snapPending = false;
        this.soundMgr.play('snap', 0.85);
        this.spawnSplash(this.sim.x, this.sim.y, 26, 0xd8a86a);
      }

      // Wake foam while moving
      if (this.sim.hasSplashed && Math.abs(this.sim.vx) > 25 && Math.random() < 0.45) {
        this.particles.push({
          x: this.sim.x - Math.sign(this.sim.vx) * 55 + (Math.random() - 0.5) * 24,
          y: getWaveHeight(this.sim.x, this.simTime, this.sim.liquid, WATER_BASE_Y) + 2,
          vx: -this.sim.vx * 0.25 + (Math.random() - 0.5) * 16,
          vy: -14 - Math.random() * 18,
          life: 0.55,
          maxLife: 0.55,
          radius: 3 + Math.random() * 3.5,
          color: this.sim.liquid.foamColor,
          gravity: 55,
        });
      }

      // Sinking bubbles
      if ((this.sim.plimsollSubmerged || this.sim.hasBuckled) && Math.random() < 0.55) {
        this.particles.push({
          x: this.sim.x + (Math.random() - 0.5) * 120,
          y: this.sim.y + 16,
          vx: (Math.random() - 0.5) * 15,
          vy: -38 - Math.random() * 30,
          life: 0.8,
          maxLife: 0.8,
          radius: 2.5 + Math.random() * 3,
          color: 0xe8f9ff,
          gravity: -15,
        });
      }

      this.renderSimBlocks(this.sim);
      this.hud.updateStats(this.sim.stats, this.getCurrentLevel(), this.phase, this.sim.plimsollSubmerged);

      // Camera follows barge smoothly
      const targetCamX = Phaser.Math.Clamp(this.sim.x + 110, 460, deliveryX - 40);
      this.camFocusX += (targetCamX - this.camFocusX) * Math.min(1, dt * 4.5);
      this.camFocusY += (405 - this.camFocusY) * Math.min(1, dt * 4.0);

      // Check run completion
      if (this.sim.outcome === 'delivered') {
        this.phase = 'victory';
        this.soundMgr.play('horn', 0.8);
        this.spawnCelebrationConfetti(this.sim.x, this.sim.y - 60);
        this.victoryModalTimer = 0.75;
      } else if (this.sim.outcome !== 'sailing') {
        this.phase = 'failed';
        if (this.sim.outcome !== 'buckled') {
          this.soundMgr.play('sink', 0.75);
        }
        this.failModalTimer = 0.85;
      }
    } else if (this.phase === 'failed' && this.sim) {
      this.sim.step(dt, 0, WATER_BASE_Y, this.getDeliveryWorldX(), this.simTime);
      this.renderSimBlocks(this.sim);
      if (!this.modalShownForRun) {
        this.failModalTimer -= dt;
        if (this.failModalTimer <= 0) {
          this.modalShownForRun = true;
          this.hud.showFailModal(this.sim.failReason, this.sim.stats, this.sim.liquid.density);
        }
      }
    } else if (this.phase === 'victory' && this.sim) {
      this.sim.step(dt, 0, WATER_BASE_Y, this.getDeliveryWorldX(), this.simTime);
      this.renderSimBlocks(this.sim);
      if (!this.modalShownForRun) {
        this.victoryModalTimer -= dt;
        if (this.victoryModalTimer <= 0) {
          this.modalShownForRun = true;
          const level = this.getCurrentLevel();
          const medal = this.computeMedal(level, this.sim.stats, this.sim.elapsedSec);
          this.recordMedal(level.id, medal);
          this.soundMgr.play('medal', 0.8);
          this.hud.showVictoryModal(level, this.sim.stats, this.sim.elapsedSec, medal);
        }
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    // Keep camera centered
    const cam = this.cameras.main;
    cam.centerOn(this.camFocusX, this.camFocusY);
    this.skyTile.tilePositionX = cam.scrollX * 0.14;
    this.townTile.tilePositionX = cam.scrollX * 0.35;

    this.drawDrydockOverlay();
    this.drawPlimsollOverlay();
    this.drawOceanWaves();
    this.drawParticles();
    this.syncWindowHandle();
  }

  public update(_time: number, delta: number): void {
    const clampedDt = Math.min(0.05, delta / 1000);
    this.stepFixed(clampedDt);
  }

  private renderSimBlocks(sim: BargeSimulation): void {
    if (sim.hasBuckled && sim.halves.length === 2) {
      let idx = 0;
      for (const h of sim.halves) {
        const cos = Math.cos(h.angle);
        const sin = Math.sin(h.angle);
        for (const b of h.blocks) {
          const sprite = this.blockSprites[idx++];
          if (!sprite) continue;
          const lx = (b.col + 0.5) * CELL_SIZE - h.comLocalX;
          const ly = (b.row + 0.5) * CELL_SIZE - h.comLocalY;
          sprite.setPosition(h.x + lx * cos - ly * sin, h.y + lx * sin + ly * cos);
          sprite.setRotation(h.angle);
        }
      }
      return;
    }

    for (let i = 0; i < sim.blocks.length; i++) {
      const b = sim.blocks[i];
      const sprite = this.blockSprites[i];
      if (!sprite) continue;
      const { wx, wy } = sim.getBlockWorldPos(b);
      sprite.setPosition(wx, wy);
      const localBendAngle =
        sim.flexAmount * Math.sign(b.col - sim.stats.weakestCol) * -0.06;
      sprite.setRotation(sim.angle + localBendAngle);
    }
  }

  private drawDrydockOverlay(): void {
    this.drydockGfx.clear();
    if (this.phase !== 'build') {
      this.ghostSprite.setVisible(false);
      return;
    }

    const w = GRID_COLS * CELL_SIZE;
    const h = GRID_ROWS * CELL_SIZE;

    // Blueprint backing plate
    this.drydockGfx.fillStyle(0x14283e, 0.24);
    this.drydockGfx.fillRoundedRect(GRID_ORIGIN_X - 6, GRID_ORIGIN_Y - 6, w + 12, h + 12, 10);
    this.drydockGfx.lineStyle(3, 0xfaf2dc, 0.72);
    this.drydockGfx.strokeRoundedRect(GRID_ORIGIN_X - 6, GRID_ORIGIN_Y - 6, w + 12, h + 12, 10);

    // Subtle blueprint frame corner accents
    this.drydockGfx.lineStyle(4, 0xd9a441, 0.9);
    const fx = GRID_ORIGIN_X - 6;
    const fy = GRID_ORIGIN_Y - 6;
    const fw = w + 12;
    const fh = h + 12;
    const bLen = 18;
    // Top-left, top-right, bottom-left, bottom-right brass corner brackets
    this.drydockGfx.lineBetween(fx, fy + bLen, fx, fy);
    this.drydockGfx.lineBetween(fx, fy, fx + bLen, fy);
    this.drydockGfx.lineBetween(fx + fw - bLen, fy, fx + fw, fy);
    this.drydockGfx.lineBetween(fx + fw, fy, fx + fw, fy + bLen);
    this.drydockGfx.lineBetween(fx, fy + fh - bLen, fx, fy + fh);
    this.drydockGfx.lineBetween(fx, fy + fh, fx + bLen, fy + fh);
    this.drydockGfx.lineBetween(fx + fw - bLen, fy + fh, fx + fw, fy + fh);
    this.drydockGfx.lineBetween(fx + fw, fy + fh - bLen, fx + fw, fy + fh);

    // Grid lines
    this.drydockGfx.lineStyle(1.2, 0xfaf2dc, 0.34);
    for (let c = 1; c < GRID_COLS; c++) {
      const gx = GRID_ORIGIN_X + c * CELL_SIZE;
      this.drydockGfx.lineBetween(gx, GRID_ORIGIN_Y, gx, GRID_ORIGIN_Y + h);
    }
    for (let r = 1; r < GRID_ROWS; r++) {
      const gy = GRID_ORIGIN_Y + r * CELL_SIZE;
      this.drydockGfx.lineBetween(GRID_ORIGIN_X, gy, GRID_ORIGIN_X + w, gy);
    }

    // Highlight weak column if hull has buckle risk
    if (this.currentStats && this.currentStats.maxStressRatio > 0.95) {
      const wx = GRID_ORIGIN_X + this.currentStats.weakestCol * CELL_SIZE;
      this.drydockGfx.fillStyle(0xe04838, 0.22);
      this.drydockGfx.fillRect(wx, GRID_ORIGIN_Y, CELL_SIZE, h);
    }

    // Hover cell preview
    if (this.hoverCell) {
      const { col, row } = this.hoverCell;
      const cx = GRID_ORIGIN_X + (col + 0.5) * CELL_SIZE;
      const cy = GRID_ORIGIN_Y + (row + 0.5) * CELL_SIZE;
      const existing = this.grid[row][col];
      const locked = existing === 'crate' || existing === 'heavy_crate';

      if (!locked && this.selectedTool !== 'erase') {
        const mat = MATERIALS[this.selectedTool];
        this.ghostSprite
          .setTexture(mat.textureKey)
          .setPosition(cx, cy)
          .setDisplaySize(CELL_SIZE, CELL_SIZE)
          .setVisible(true);
      } else {
        this.ghostSprite.setVisible(false);
        this.drydockGfx.lineStyle(3, locked ? 0xe5b143 : 0xe04838, 0.9);
        this.drydockGfx.strokeRect(
          GRID_ORIGIN_X + col * CELL_SIZE + 2,
          GRID_ORIGIN_Y + row * CELL_SIZE + 2,
          CELL_SIZE - 4,
          CELL_SIZE - 4
        );
      }
    } else {
      this.ghostSprite.setVisible(false);
    }
  }

  private drawPlimsollOverlay(): void {
    this.plimsollGfx.clear();

    const activeSim = this.phase === 'sail' || this.phase === 'victory' || this.phase === 'failed'
      ? this.sim
      : this.phase === 'title'
      ? this.titleDemoSim
      : null;

    if (!activeSim || activeSim.hasBuckled) return;

    const plim = activeSim.getPlimsollWorldPos();
    const color = activeSim.plimsollSubmerged ? 0xff5a4f : 0xfaf2dc;
    const outline = 0x14283e;

    // Classic maritime Plimsoll mark: circle bisected by horizontal waterline bar
    this.plimsollGfx.lineStyle(4.5, outline, 0.92);
    this.plimsollGfx.strokeCircle(plim.wx, plim.wy, 10);
    this.plimsollGfx.lineBetween(plim.wx - 22, plim.wy, plim.wx + 22, plim.wy);

    this.plimsollGfx.lineStyle(2.5, color, 1);
    this.plimsollGfx.strokeCircle(plim.wx, plim.wy, 10);
    this.plimsollGfx.lineBetween(plim.wx - 20, plim.wy, plim.wx + 20, plim.wy);
  }

  private drawOceanWaves(): void {
    const level = this.getCurrentLevel();
    const liquid = LIQUIDS[level.liquid];
    const cam = this.cameras.main;
    const leftX = Math.floor((cam.worldView.left - 80) / 24) * 24;
    const rightX = Math.ceil((cam.worldView.right + 80) / 24) * 24;
    const bottomY = WORLD_HEIGHT + 240;

    // Back wave band
    this.waterBackGfx.clear();
    this.waterBackGfx.fillStyle(liquid.deepColor, 0.88);
    this.waterBackGfx.beginPath();
    this.waterBackGfx.moveTo(leftX, bottomY);
    for (let x = leftX; x <= rightX; x += 24) {
      const y = getWaveHeight(x + 90, this.simTime * 0.85, liquid, WATER_BASE_Y - 6);
      this.waterBackGfx.lineTo(x, y);
    }
    this.waterBackGfx.lineTo(rightX, bottomY);
    this.waterBackGfx.closePath();
    this.waterBackGfx.fillPath();

    // Front translucent wave band (submerges lower hull realistically)
    this.waterFrontGfx.clear();
    this.waterFrontGfx.fillStyle(liquid.surfaceColor, 0.56);
    this.waterFrontGfx.beginPath();
    this.waterFrontGfx.moveTo(leftX, bottomY);
    for (let x = leftX; x <= rightX; x += 20) {
      const y = getWaveHeight(x, this.simTime, liquid, WATER_BASE_Y + 3);
      this.waterFrontGfx.lineTo(x, y);
    }
    this.waterFrontGfx.lineTo(rightX, bottomY);
    this.waterFrontGfx.closePath();
    this.waterFrontGfx.fillPath();

    // Crisp foam crest line
    this.waterFrontGfx.lineStyle(3.2, liquid.foamColor, 0.85);
    this.waterFrontGfx.beginPath();
    let first = true;
    for (let x = leftX; x <= rightX; x += 20) {
      const y = getWaveHeight(x, this.simTime, liquid, WATER_BASE_Y + 3);
      if (first) {
        this.waterFrontGfx.moveTo(x, y);
        first = false;
      } else {
        this.waterFrontGfx.lineTo(x, y);
      }
    }
    this.waterFrontGfx.strokePath();
  }

  private spawnSplash(x: number, y: number, count: number, color: number): void {
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI * (0.15 + Math.random() * 0.7);
      const speed = 60 + Math.random() * 150;
      this.particles.push({
        x: x + (Math.random() - 0.5) * 90,
        y: y + (Math.random() - 0.5) * 14,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.65 + Math.random() * 0.35,
        maxLife: 1.0,
        radius: 3 + Math.random() * 4.5,
        color,
        gravity: 340,
      });
    }
  }

  private spawnCelebrationConfetti(x: number, y: number): void {
    const colors = [0xffe066, 0x3bb273, 0xe05848, 0x5bc0eb, 0xfaf2dc];
    for (let i = 0; i < 36; i++) {
      const angle = -Math.PI * (0.1 + Math.random() * 0.8);
      const speed = 90 + Math.random() * 190;
      this.particles.push({
        x: x + (Math.random() - 0.5) * 80,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1.4 + Math.random() * 0.6,
        maxLife: 2.0,
        radius: 4 + Math.random() * 3,
        color: colors[i % colors.length],
        gravity: 210,
      });
    }
  }

  private drawParticles(): void {
    this.vfxGfx.clear();
    for (const p of this.particles) {
      const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      this.vfxGfx.fillStyle(p.color, alpha);
      this.vfxGfx.fillCircle(p.x, p.y, p.radius);
    }
  }

  private computeMedal(level: LevelDef, stats: BargeStats, timeSec: number): MedalTier {
    if (stats.cost <= level.goldBudget && timeSec <= level.goldTimeSec) {
      return 'gold';
    }
    if (stats.cost <= level.silverBudget) {
      return 'silver';
    }
    return 'bronze';
  }

  private recordMedal(levelId: number, medal: MedalTier): void {
    const rank: Record<MedalTier, number> = { none: 0, bronze: 1, silver: 2, gold: 3 };
    const prev = this.saveData.medals[levelId] ?? 'none';
    if (rank[medal] > rank[prev]) {
      this.saveData.medals[levelId] = medal;
    }
    if (levelId + 1 <= LEVELS.length && this.saveData.unlockedLevel < levelId + 1) {
      this.saveData.unlockedLevel = levelId + 1;
    }
    this.hud.setMedals(this.saveData.medals);
    persistSaveData(this.saveData);
  }

  private computeScore(): number {
    let score = 0;
    for (const m of Object.values(this.saveData.medals)) {
      if (m === 'gold') score += 300;
      else if (m === 'silver') score += 200;
      else if (m === 'bronze') score += 100;
    }
    return score;
  }

  private syncWindowHandle(): void {
    if (!window.game) return;
    const level = this.getCurrentLevel();
    const liquid = LIQUIDS[level.liquid];
    const deliveryX = this.getDeliveryWorldX();
    const startX = GRID_ORIGIN_X + (GRID_COLS * CELL_SIZE) * 0.5;
    const progress = this.sim
      ? Phaser.Math.Clamp((this.sim.x - startX) / Math.max(1, deliveryX - startX), 0, 1)
      : 0;

    window.game.state = {
      screen: this.phase === 'title' ? 'title' : this.phase === 'failed' ? 'gameover' : 'playing',
      phase: this.phase,
      level: level.id,
      score: this.computeScore(),
      lives: this.phase === 'failed' ? 0 : 1,
      avgDensity: Number((this.sim?.stats.avgDensity ?? this.currentStats?.avgDensity ?? 0).toFixed(3)),
      liquidDensity: liquid.density,
      cost: this.sim?.stats.cost ?? this.currentStats?.cost ?? 0,
      sailProgress: Number(progress.toFixed(3)),
      player: {
        x: Math.round(this.sim?.x ?? this.harborMaster?.x ?? 0),
        y: Math.round(this.sim?.y ?? this.harborMaster?.y ?? 0),
      },
    };
  }
}
