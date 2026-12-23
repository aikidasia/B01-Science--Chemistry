import Phaser from 'phaser';
import { cafeAudio } from './audio';
import { DISHES, DISH_LIST, INGREDIENTS, resolveRecipe, TRIVIA_QUESTIONS, UPGRADES } from './data';
import { platform } from './platform';
import {
  CarriedItem,
  ChangeType,
  DishId,
  GameScreen,
  IngredientId,
  OrderItem,
  PublicGameState,
  StationKind,
  TriviaQuestion,
  UpgradeId,
} from './types';
import { CafeUI } from './ui';

interface StationEntity {
  kind: StationKind;
  label: string;
  sublabel: string;
  x: number;
  y: number;
  zone: 'physical' | 'chemical' | 'utility' | 'pantry';
  sprite: Phaser.GameObjects.Image;
  highlight: Phaser.GameObjects.Graphics;
  labelBg: Phaser.GameObjects.Rectangle;
  labelText: Phaser.GameObjects.Text;
  progressBg?: Phaser.GameObjects.Rectangle;
  progressFill?: Phaser.GameObjects.Rectangle;
  itemIcon?: Phaser.GameObjects.Image;
  // Prep state
  busy: boolean;
  progress: number;
  duration: number;
  inputIngredient: IngredientId | null;
  readyDish: DishId | null;
  vfxTimer: number;
}

const LOGICAL_W = 960;
const LOGICAL_H = 540;

export class CafeScene extends Phaser.Scene {
  private ui!: CafeUI;
  private screen: GameScreen = 'title';

  // World container & tiled floor
  private floorTile!: Phaser.GameObjects.TileSprite;
  private worldContainer!: Phaser.GameObjects.Container;
  private worldScale = 1;
  private worldOffsetX = 0;
  private worldOffsetY = 0;

  // Entities
  private chef!: Phaser.GameObjects.Sprite;
  private chefShadow!: Phaser.GameObjects.Ellipse;
  private carriedIcon!: Phaser.GameObjects.Image;
  private inspectorSprite!: Phaser.GameObjects.Image;
  private stations: StationEntity[] = [];
  private vfxContainer!: Phaser.GameObjects.Container;

  // Player state
  private chefX = 480;
  private chefY = 305;
  private chefFacingRight = true;
  private carrying: CarriedItem | null = null;
  private targetStation: StationEntity | null = null;
  private moveTarget: { x: number; y: number } | null = null;
  private nearestStation: StationEntity | null = null;

  // Keyboard
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: {
    w: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    e: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
  };
  private gamepadInteractLatch = false;

  // Game progression & scoring
  private score = 0;
  private bestScore = 0;
  private streak = 0;
  private maxStreak = 0;
  private lives = 5;
  private readonly maxLives = 5;
  private tokens = 0;
  private dishesServed = 0;
  private inspectionsPassed = 0;
  private nextOrderUid = 1;
  private orders: OrderItem[] = [];
  private orderSpawnTimer = 0;
  private ordersRenderAccum = 0;
  private inspectionCooldown = 38;
  private dishesSinceInspection = 0;
  private currentTrivia: TriviaQuestion | null = null;
  private usedTriviaIndices = new Set<number>();

  // Upgrades
  private upgradeLevels: Record<UpgradeId, number> = {
    auto_stirrer: 0,
    speed_boots: 0,
    warming_lamps: 0,
    catalyst_flask: 0,
  };

  // Lifecycle flag
  private resizeHandler?: () => void;

  constructor() {
    super('CafeScene');
  }

  public preload(): void {
    this.load.image('cafe_tile', 'assets/backgrounds/cafe_tile.png');
    this.load.image('chef_idle', 'assets/sprites/chef.png');
    this.load.spritesheet('chef_walk', 'assets/sprites/chef_walk_8x4.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.image('inspector', 'assets/sprites/inspector.png');

    this.load.spritesheet('stations_physical', 'assets/sprites/stations_physical_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('stations_chemical', 'assets/sprites/stations_chemical_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('stations_utility', 'assets/sprites/stations_utility_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });

    this.load.image('dish_fruit', 'assets/sprites/dish_fruit.png');
    this.load.image('dish_icepop', 'assets/sprites/dish_icepop.png');
    this.load.image('dish_sugarwater', 'assets/sprites/dish_sugarwater.png');
    this.load.image('dish_crate', 'assets/sprites/dish_crate.png');
    this.load.image('dish_caramel', 'assets/sprites/dish_caramel.png');
    this.load.image('dish_bread', 'assets/sprites/dish_bread.png');
    this.load.image('dish_lemonade', 'assets/sprites/dish_lemonade.png');
    this.load.image('dish_scrap', 'assets/sprites/dish_scrap.png');
  }

  public create(): void {
    // Reset per-run state cleanly on singleton scene reuse
    this.screen = 'title';
    this.stations = [];
    this.orders = [];
    this.carrying = null;
    this.targetStation = null;
    this.moveTarget = null;
    this.nearestStation = null;
    this.chefX = 480;
    this.chefY = 305;

    // Generate soft circle particle texture once
    if (!this.textures.exists('soft_dot')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xffffff, 1);
      g.fillCircle(16, 16, 16);
      g.generateTexture('soft_dot', 32, 32);
      g.destroy();
    }

    // Create chef walk animation once (clean loop frames 0..11 from 27-frame sheet)
    if (!this.anims.exists('chef_run')) {
      this.anims.create({
        key: 'chef_run',
        frames: this.anims.generateFrameNumbers('chef_walk', { start: 0, end: 11 }),
        frameRate: 12,
        repeat: -1,
      });
    }

    // Seamless full-viewport café tile background
    this.floorTile = this.add.tileSprite(0, 0, this.scale.width, this.scale.height, 'cafe_tile').setOrigin(0, 0);
    this.floorTile.setTileScale(0.32, 0.32);

    // Centered logical world container (960 x 540)
    this.worldContainer = this.add.container(0, 0);
    this.buildCafeRoom();
    this.buildStations();
    this.buildCharacters();

    this.vfxContainer = this.add.container(0, 0);
    this.worldContainer.add(this.vfxContainer);

    // Input setup
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keys = {
        w: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        a: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        s: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        d: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        e: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E),
        space: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      };
      this.keys.space.on('down', () => this.onInteractInput());
      this.keys.e.on('down', () => this.onInteractInput());
    }

    // Click / tap anywhere on canvas to walk to a station or floor spot
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      cafeAudio.unlock();
      if (this.screen !== 'playing') return;
      const wx = (pointer.x - this.worldOffsetX) / this.worldScale;
      const wy = (pointer.y - this.worldOffsetY) / this.worldScale;

      // Check if player tapped a station
      let clicked: StationEntity | null = null;
      let bestDist = 74;
      for (const st of this.stations) {
        const d = Phaser.Math.Distance.Between(wx, wy, st.x, st.y);
        if (d < bestDist) {
          bestDist = d;
          clicked = st;
        }
      }
      if (clicked) {
        this.targetStation = clicked;
        this.moveTarget = this.getApproachPoint(clicked);
        this.spawnTapRipple(clicked.x, clicked.y, clicked.zone === 'chemical' ? 0xf97316 : 0x0ea5e9);
      } else {
        this.targetStation = null;
        this.moveTarget = {
          x: Phaser.Math.Clamp(wx, 210, 750),
          y: Phaser.Math.Clamp(wy, 195, 420),
        };
        this.spawnTapRipple(this.moveTarget.x, this.moveTarget.y, 0x4a2a16);
      }
    });

    // Responsive layout
    this.layoutViewport();
    this.resizeHandler = () => this.layoutViewport();
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    // Wire UI
    this.ui = new CafeUI({
      onStartGame: () => this.startGame(),
      onRestartGame: () => this.startGame(),
      onToggleMute: () => {
        cafeAudio.unlock();
        return cafeAudio.toggleMute();
      },
      onOpenUpgrades: () => this.openUpgrades(),
      onCloseUpgrades: () => this.closeUpgrades(),
      onBuyUpgrade: (id) => this.buyUpgrade(id),
      onAnswerInspection: (choice) => this.answerInspection(choice),
      onContinueAfterInspection: () => this.resumeFromInspection(),
    });

    // Load saved best score asynchronously without blocking boot
    platform.loadBestScore().then((best) => {
      this.bestScore = best;
    });

    this.ui.showTitle();
    this.ui.setReady();
  }

  private layoutViewport(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    this.floorTile.setSize(w, h);

    // Reserve top space for HUD/orders and bottom space for carrying bar
    const padTop = Math.min(82, Math.max(58, h * 0.14));
    const padBottom = Math.min(54, Math.max(46, h * 0.11));
    const availW = Math.max(320, w - 16);
    const availH = Math.max(220, h - padTop - padBottom);

    this.worldScale = Math.min(availW / LOGICAL_W, availH / LOGICAL_H);
    this.worldOffsetX = (w - LOGICAL_W * this.worldScale) * 0.5;
    this.worldOffsetY = padTop + (availH - LOGICAL_H * this.worldScale) * 0.5;

    this.worldContainer.setScale(this.worldScale);
    this.worldContainer.setPosition(this.worldOffsetX, this.worldOffsetY);
  }

  private buildCafeRoom(): void {
    const g = this.add.graphics();

    // Warm kitchen rug / wooden border frame
    g.fillStyle(0xfef3c7, 0.55);
    g.fillRoundedRect(46, 78, 868, 444, 26);
    g.lineStyle(5, 0x4a2a16, 0.9);
    g.strokeRoundedRect(46, 78, 868, 444, 26);

    // Left Wing: Cool Blue Physical Zone mat
    g.fillStyle(0xbae6fd, 0.62);
    g.fillRoundedRect(64, 152, 152, 352, 18);
    g.lineStyle(3, 0x0284c7, 0.9);
    g.strokeRoundedRect(64, 152, 152, 352, 18);

    // Right Wing: Warm Orange Chemical Zone mat
    g.fillStyle(0xfed7aa, 0.65);
    g.fillRoundedRect(744, 152, 152, 352, 18);
    g.lineStyle(3, 0xea580c, 0.9);
    g.strokeRoundedRect(744, 152, 152, 352, 18);

    // Bottom Pantry Strip mat
    g.fillStyle(0xfde68a, 0.6);
    g.fillRoundedRect(246, 420, 468, 86, 16);
    g.lineStyle(3, 0x92400e, 0.8);
    g.strokeRoundedRect(246, 420, 468, 86, 16);

    this.worldContainer.add(g);

    // Zone headers
    const physHeader = this.add
      .text(140, 168, '❄️ PHYSICAL', {
        fontFamily: 'Lilita One, sans-serif',
        fontSize: '18px',
        color: '#0369a1',
        stroke: '#ffffff',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    const chemHeader = this.add
      .text(820, 168, '🔥 CHEMICAL', {
        fontFamily: 'Lilita One, sans-serif',
        fontSize: '18px',
        color: '#c2410c',
        stroke: '#ffffff',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    const pantryHeader = this.add
      .text(480, 431, 'INGREDIENT PANTRY', {
        fontFamily: 'Lilita One, sans-serif',
        fontSize: '13px',
        color: '#78350f',
        stroke: '#fffbeb',
        strokeThickness: 3,
      })
      .setOrigin(0.5);

    this.worldContainer.add([physHeader, chemHeader, pantryHeader]);
  }

  private buildStations(): void {
    // Top Utility Counters (bottom-anchored 512x512 cells)
    this.addStation('serve', 'SERVE', 'Order Window', 330, 130, 'utility', 'stations_utility', 0, 0.31);
    this.addStation('recycle', 'RECYCLE', '+1 ♻️ Token', 515, 130, 'utility', 'stations_utility', 1, 0.28);
    this.addStation('workbench', 'WORKBENCH', 'Upgrades', 675, 130, 'utility', 'stations_utility', 2, 0.31);

    // Left Physical Prep Stations (Cool Blue)
    this.addStation('prep_chop', 'CHOP', 'Physical', 140, 232, 'physical', 'stations_physical', 0, 0.31);
    this.addStation('prep_freeze', 'FREEZE', 'Physical', 140, 340, 'physical', 'stations_physical', 1, 0.31);
    this.addStation('prep_dissolve', 'DISSOLVE', 'Physical', 140, 448, 'physical', 'stations_physical', 2, 0.31);

    // Right Chemical Prep Stations (Warm Orange)
    this.addStation('prep_caramelize', 'CARAMELIZE', 'Chemical', 820, 232, 'chemical', 'stations_chemical', 0, 0.31);
    this.addStation('prep_bake', 'FERMENT/BAKE', 'Chemical', 820, 340, 'chemical', 'stations_chemical', 1, 0.31);
    this.addStation('prep_react', 'ACID-BASE', 'Chemical', 820, 448, 'chemical', 'stations_chemical', 2, 0.31);

    // Bottom Ingredient Pantry Crates
    this.addStation('pantry_fruit', 'FRUIT', 'Raw Crate', 308, 464, 'pantry', 'dish_crate', undefined, 0.24);
    this.addStation('pantry_sugar', 'SUGAR', 'Raw Jar', 422, 464, 'pantry', 'dish_sugarwater', undefined, 0.24);
    this.addStation('pantry_dough', 'DOUGH', 'Flour+Yeast', 538, 464, 'pantry', 'dish_bread', undefined, 0.24);
    this.addStation('pantry_lemon', 'LEMON+SODA', 'Acid+Base', 652, 464, 'pantry', 'dish_lemonade', undefined, 0.24);
  }

  private addStation(
    kind: StationKind,
    label: string,
    sublabel: string,
    x: number,
    y: number,
    zone: StationEntity['zone'],
    texture: string,
    frame: number | undefined,
    scale: number
  ): void {
    const highlight = this.add.graphics();
    highlight.setVisible(false);

    // Station spritesheet frames are bottom-center anchored inside 512x512 cells,
    // so originY=0.78 centers the actual counter artwork cleanly on (x, y).
    const originY = zone === 'pantry' ? 0.5 : 0.78;
    const sprite = this.add.image(x, y, texture, frame).setScale(scale).setOrigin(0.5, originY);

    const badgeColor =
      zone === 'physical'
        ? 0x0369a1
        : zone === 'chemical'
          ? 0xc2410c
          : zone === 'pantry'
            ? 0x78350f
            : 0x3f6212;

    const labelY = zone === 'pantry' ? y + 28 : y + 40;
    const labelBg = this.add.rectangle(x, labelY, Math.max(76, label.length * 8.5 + 16), 20, badgeColor, 0.95);
    labelBg.setStrokeStyle(2, 0x4a2a16);

    const labelText = this.add
      .text(x, labelY, label, {
        fontFamily: 'Lilita One, sans-serif',
        fontSize: '12px',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    this.worldContainer.add([highlight, sprite, labelBg, labelText]);

    const entity: StationEntity = {
      kind,
      label,
      sublabel,
      x,
      y,
      zone,
      sprite,
      highlight,
      labelBg,
      labelText,
      busy: false,
      progress: 0,
      duration: 2.2,
      inputIngredient: null,
      readyDish: null,
      vfxTimer: 0,
    };

    if (zone === 'physical' || zone === 'chemical') {
      const progressBg = this.add.rectangle(x, y - 38, 72, 10, 0x4a2a16, 0.9).setVisible(false);
      const progressFill = this.add
        .rectangle(x - 34, y - 38, 0, 6, zone === 'chemical' ? 0xf97316 : 0x38bdf8, 1)
        .setOrigin(0, 0.5)
        .setVisible(false);
      const itemIcon = this.add.image(x, y - 16, 'dish_fruit').setScale(0.18).setVisible(false);
      this.worldContainer.add([progressBg, progressFill, itemIcon]);
      entity.progressBg = progressBg;
      entity.progressFill = progressFill;
      entity.itemIcon = itemIcon;
    }

    this.stations.push(entity);
  }

  private buildCharacters(): void {
    // Lab Inspector (waits off-screen behind serving counter until spot-check!)
    this.inspectorSprite = this.add
      .image(330, 88, 'inspector')
      .setScale(0.32)
      .setOrigin(0.5)
      .setVisible(false);
    this.worldContainer.add(this.inspectorSprite);

    // Chef shadow & sprite
    this.chefShadow = this.add.ellipse(this.chefX, this.chefY + 34, 48, 18, 0x4a2a16, 0.28);
    this.chef = this.add.sprite(this.chefX, this.chefY, 'chef_idle').setScale(0.34).setOrigin(0.5);
    this.carriedIcon = this.add.image(this.chefX + 26, this.chefY - 12, 'dish_fruit').setScale(0.18).setVisible(false);

    this.worldContainer.add([this.chefShadow, this.chef, this.carriedIcon]);
  }

  public startGame(): void {
    cafeAudio.unlock();
    cafeAudio.play('bell', 0.6);

    this.screen = 'playing';
    this.score = 0;
    this.streak = 0;
    this.maxStreak = 0;
    this.lives = this.maxLives;
    this.tokens = 0;
    this.dishesServed = 0;
    this.inspectionsPassed = 0;
    this.orders = [];
    this.carrying = null;
    this.targetStation = null;
    this.moveTarget = null;
    this.chefX = 480;
    this.chefY = 305;
    this.orderSpawnTimer = 0.5;
    this.inspectionCooldown = 36;
    this.dishesSinceInspection = 0;
    this.usedTriviaIndices.clear();
    this.upgradeLevels = {
      auto_stirrer: 0,
      speed_boots: 0,
      warming_lamps: 0,
      catalyst_flask: 0,
    };

    for (const st of this.stations) {
      st.busy = false;
      st.progress = 0;
      st.inputIngredient = null;
      st.readyDish = null;
      st.progressBg?.setVisible(false);
      st.progressFill?.setVisible(false);
      st.itemIcon?.setVisible(false);
    }

    this.inspectorSprite.setVisible(false);
    this.carriedIcon.setVisible(false);

    // Spawn 2 inviting starter orders right away (1 Physical, 1 Chemical)
    this.spawnOrder('sliced_fruit');
    this.spawnOrder('caramel_sugar');

    this.ui.showPlaying();
    this.syncHUD();
    this.ui.renderOrders(this.orders);
  }

  private getApproachPoint(st: StationEntity): { x: number; y: number } {
    if (st.zone === 'physical') return { x: st.x + 86, y: st.y };
    if (st.zone === 'chemical') return { x: st.x - 86, y: st.y };
    if (st.zone === 'pantry') return { x: st.x, y: st.y - 68 };
    return { x: st.x, y: st.y + 72 };
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    // Gentle idle animation on title screen so the live café feels alive!
    if (this.screen === 'title') {
      const t = (this.time.now || 0) * 0.002;
      this.chef.setPosition(480 + Math.sin(t) * 26, 305 + Math.cos(t * 1.4) * 8);
      this.chefShadow.setPosition(this.chef.x, this.chef.y + 34);
      this.chef.setFlipX(Math.cos(t) < 0);
      if (!this.chef.anims.isPlaying) {
        this.chef.play('chef_run', true);
      }
      return;
    }

    if (this.screen !== 'playing') {
      if (this.chef.anims.isPlaying) {
        this.chef.stop();
        this.chef.setTexture('chef_idle');
      }
      return;
    }

    this.updateMovement(dt);
    this.updateNearestStation();
    this.updateStations(dt);
    this.updateOrders(dt);
    this.updateInspectionTimer(dt);
  }

  private updateMovement(dt: number): void {
    let vx = 0;
    let vy = 0;

    if (this.cursors && this.keys) {
      if (this.cursors.left.isDown || this.keys.a.isDown) vx -= 1;
      if (this.cursors.right.isDown || this.keys.d.isDown) vx += 1;
      if (this.cursors.up.isDown || this.keys.w.isDown) vy -= 1;
      if (this.cursors.down.isDown || this.keys.s.isDown) vy += 1;
    }

    // Hardware gamepad polling
    const pads = navigator.getGamepads?.();
    const pad = pads ? pads[0] : null;
    if (pad) {
      const ax = pad.axes[0] || 0;
      const ay = pad.axes[1] || 0;
      if (Math.abs(ax) > 0.25) vx += ax;
      if (Math.abs(ay) > 0.25) vy += ay;
      if (pad.buttons[14]?.pressed) vx -= 1;
      if (pad.buttons[15]?.pressed) vx += 1;
      if (pad.buttons[12]?.pressed) vy -= 1;
      if (pad.buttons[13]?.pressed) vy += 1;
      const interactPressed = Boolean(pad.buttons[0]?.pressed || pad.buttons[2]?.pressed);
      if (interactPressed && !this.gamepadInteractLatch) {
        this.onInteractInput();
      }
      this.gamepadInteractLatch = interactPressed;
    }

    const baseSpeed = 285 * (1 + this.upgradeLevels.speed_boots * 0.18);

    if (vx !== 0 || vy !== 0) {
      // Manual input overrides tap-to-move
      this.moveTarget = null;
      this.targetStation = null;
      const len = Math.hypot(vx, vy);
      vx /= len;
      vy /= len;
      this.chefX += vx * baseSpeed * dt;
      this.chefY += vy * baseSpeed * dt;
    } else if (this.moveTarget) {
      const dx = this.moveTarget.x - this.chefX;
      const dy = this.moveTarget.y - this.chefY;
      const dist = Math.hypot(dx, dy);
      if (dist <= 10) {
        this.chefX = this.moveTarget.x;
        this.chefY = this.moveTarget.y;
        this.moveTarget = null;
        if (this.targetStation) {
          const st = this.targetStation;
          this.targetStation = null;
          this.interactWithStation(st);
        }
      } else {
        vx = dx / dist;
        vy = dy / dist;
        const step = Math.min(dist, baseSpeed * dt);
        this.chefX += vx * step;
        this.chefY += vy * step;
      }
    }

    // Clamp to open kitchen floor
    this.chefX = Phaser.Math.Clamp(this.chefX, 224, 736);
    this.chefY = Phaser.Math.Clamp(this.chefY, 198, 398);

    const moving = Math.hypot(vx, vy) > 0.05;
    if (Math.abs(vx) > 0.05) {
      this.chefFacingRight = vx > 0;
    }

    this.chef.setPosition(this.chefX, this.chefY);
    this.chefShadow.setPosition(this.chefX, this.chefY + 34);
    this.chef.setFlipX(!this.chefFacingRight);

    if (moving) {
      if (!this.chef.anims.isPlaying) {
        this.chef.play('chef_run', true);
      }
      this.chef.anims.timeScale = 1 + this.upgradeLevels.speed_boots * 0.15;
    } else if (this.chef.anims.isPlaying) {
      this.chef.stop();
      this.chef.setTexture('chef_idle');
    }

    // Update carried item icon position
    if (this.carrying) {
      const offsetX = this.chefFacingRight ? 26 : -26;
      this.carriedIcon.setPosition(this.chefX + offsetX, this.chefY - 14);
      this.carriedIcon.setVisible(true);
    } else {
      this.carriedIcon.setVisible(false);
    }
  }

  private updateNearestStation(): void {
    let closest: StationEntity | null = null;
    let bestDist = 115;

    for (const st of this.stations) {
      const d = Phaser.Math.Distance.Between(this.chefX, this.chefY, st.x, st.y);
      if (d < bestDist) {
        bestDist = d;
        closest = st;
      }
    }

    if (this.nearestStation !== closest) {
      if (this.nearestStation) {
        this.nearestStation.highlight.setVisible(false);
      }
      this.nearestStation = closest;
      if (closest) {
        const color =
          closest.zone === 'physical'
            ? 0x0ea5e9
            : closest.zone === 'chemical'
              ? 0xf97316
              : 0x22c55e;
        closest.highlight.clear();
        closest.highlight.lineStyle(4, color, 0.95);
        closest.highlight.strokeRoundedRect(closest.x - 50, closest.y - 44, 100, 88, 16);
        closest.highlight.setVisible(true);
      }
    }
  }

  private onInteractInput(): void {
    cafeAudio.unlock();
    if (this.screen !== 'playing') return;
    if (this.nearestStation) {
      this.interactWithStation(this.nearestStation);
    }
  }

  private interactWithStation(st: StationEntity): void {
    // 1. Ingredient Pantry Crates
    if (st.zone === 'pantry') {
      const map: Record<string, IngredientId> = {
        pantry_fruit: 'fruit',
        pantry_sugar: 'sugar',
        pantry_dough: 'dough',
        pantry_lemon: 'lemon_soda',
      };
      const ingId = map[st.kind];
      if (!ingId) return;
      const ing = INGREDIENTS[ingId];
      this.carrying = { kind: 'ingredient', id: ingId, label: ing.label, icon: ing.icon };
      this.carriedIcon.setTexture(this.iconPathToTextureKey(ing.icon));
      cafeAudio.play('pop', 0.65);
      this.bounceSprite(st.sprite);
      this.spawnFloatingText(st.x, st.y - 34, `Got ${ing.shortLabel}!`, '#78350f');
      this.ui.updateCarrying(this.carrying);
      return;
    }

    // 2. Workbench Upgrades
    if (st.kind === 'workbench') {
      this.openUpgrades();
      return;
    }

    // 3. Recycle Bin
    if (st.kind === 'recycle') {
      if (!this.carrying) {
        this.spawnFloatingText(st.x, st.y - 34, 'Hands Empty!', '#4a2a16');
        return;
      }
      const isScrap = this.carrying.kind === 'dish' && this.carrying.id === 'scrap';
      this.carrying = null;
      this.ui.updateCarrying(null);
      this.bounceSprite(st.sprite);
      if (isScrap) {
        this.tokens += 1;
        cafeAudio.play('correct', 0.65);
        this.spawnFloatingText(st.x, st.y - 38, '+1 ♻️ RECYCLE TOKEN!', '#15803d');
        this.spawnParticles(st.x, st.y - 10, 0x22c55e, 10);
      } else {
        cafeAudio.play('pop', 0.5);
        this.spawnFloatingText(st.x, st.y - 38, 'Cleared!', '#4a2a16');
      }
      this.syncHUD();
      return;
    }

    // 4. Serving Counter
    if (st.kind === 'serve') {
      if (!this.carrying || this.carrying.kind !== 'dish') {
        cafeAudio.play('wrong', 0.4);
        this.spawnFloatingText(st.x, st.y - 36, 'Prep a Dish First!', '#b91c1c');
        return;
      }
      if (this.carrying.id === 'scrap') {
        cafeAudio.play('wrong', 0.6);
        this.spawnFloatingText(st.x, st.y - 36, 'Burnt! Take to Recycle!', '#b91c1c');
        return;
      }
      const dishId = this.carrying.id;
      const orderIdx = this.orders.findIndex((o) => o.dishId === dishId);
      if (orderIdx === -1) {
        cafeAudio.play('wrong', 0.6);
        this.spawnFloatingText(st.x, st.y - 36, 'Not Ordered! Recycle it!', '#b91c1c');
        return;
      }

      // Match! Serve dish!
      const def = DISHES[dishId];
      this.orders.splice(orderIdx, 1);
      this.carrying = null;
      this.ui.updateCarrying(null);
      this.bounceSprite(st.sprite);

      this.streak += 1;
      if (this.streak > this.maxStreak) this.maxStreak = this.streak;
      const mult = Math.min(5, 1 + Math.floor(this.streak / 2));
      const bonus = this.upgradeLevels.catalyst_flask * 50;
      const earned = (def.baseScore + bonus) * mult;
      this.score += earned;
      this.dishesServed += 1;
      this.dishesSinceInspection += 1;

      if (this.dishesServed % 2 === 0) {
        this.tokens += 1;
      }
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        platform.saveBestScore(this.bestScore);
      }

      cafeAudio.play('bell', 0.65);
      cafeAudio.play('correct', 0.55);

      const accent = def.changeType === 'chemical' ? '#ea580c' : '#0284c7';
      this.spawnFloatingText(st.x, st.y - 44, `+${earned}  ${def.clueCallout}`, accent);
      this.spawnParticles(st.x, st.y - 16, def.changeType === 'chemical' ? 0xf97316 : 0x38bdf8, 14);

      this.syncHUD();
      this.ui.renderOrders(this.orders);

      // Keep orders flowing smoothly
      if (this.orders.length === 0) {
        this.orderSpawnTimer = 0.6;
      }

      // Trigger periodic Lab Safety Inspection after every 3 served dishes
      if (this.dishesSinceInspection >= 3) {
        this.dishesSinceInspection = 0;
        this.inspectionCooldown = 42;
        this.time.delayedCall(650, () => {
          if (this.screen === 'playing') {
            this.triggerInspection();
          }
        });
      }
      return;
    }

    // 5. Physical or Chemical Prep Stations
    if (st.zone === 'physical' || st.zone === 'chemical') {
      // Pick up ready dish
      if (st.readyDish && !this.carrying) {
        const dId = st.readyDish;
        st.readyDish = null;
        st.itemIcon?.setVisible(false);
        this.bounceSprite(st.sprite);

        if (dId === 'scrap') {
          this.carrying = {
            kind: 'dish',
            id: 'scrap',
            label: 'Scraped Debris',
            icon: 'assets/sprites/dish_scrap.png',
          };
          this.carriedIcon.setTexture('dish_scrap');
          cafeAudio.play('wrong', 0.5);
          this.spawnFloatingText(st.x, st.y - 42, 'Wrong Station! Recycle for ♻️!', '#b91c1c');
        } else {
          const def = DISHES[dId];
          this.carrying = {
            kind: 'dish',
            id: dId,
            label: def.name,
            icon: def.icon,
            changeType: def.changeType,
          };
          this.carriedIcon.setTexture(this.iconPathToTextureKey(def.icon));
          cafeAudio.play('pop', 0.7);
          const color = def.changeType === 'chemical' ? '#ea580c' : '#0284c7';
          this.spawnFloatingText(st.x, st.y - 42, `${def.name} Ready!`, color);
        }
        this.ui.updateCarrying(this.carrying);
        return;
      }

      // Start prepping if carrying an ingredient and station is free
      if (!st.busy && !st.readyDish && this.carrying && this.carrying.kind === 'ingredient') {
        st.busy = true;
        st.progress = 0;
        const speedFactor = 1 + this.upgradeLevels.auto_stirrer * 0.35;
        st.duration = 2.0 / speedFactor;
        st.inputIngredient = this.carrying.id;
        st.vfxTimer = 0;

        this.carrying = null;
        this.ui.updateCarrying(null);
        this.bounceSprite(st.sprite);
        st.progressBg?.setVisible(true);
        st.progressFill?.setVisible(true);
        st.progressFill?.setSize(0, 6);

        // Station-specific crisp SFX
        if (st.kind === 'prep_chop') cafeAudio.play('chop', 0.75);
        else if (st.kind === 'prep_freeze') cafeAudio.play('freeze', 0.7);
        else if (st.kind === 'prep_dissolve') cafeAudio.play('dissolve', 0.7);
        else if (st.kind === 'prep_caramelize' || st.kind === 'prep_bake') cafeAudio.play('sizzle', 0.7);
        else if (st.kind === 'prep_react') cafeAudio.play('fizz', 0.75);
      }
    }
  }

  private updateStations(dt: number): void {
    for (const st of this.stations) {
      if (!st.busy) continue;
      st.progress += dt;
      st.vfxTimer += dt;

      const pct = Math.min(1, st.progress / st.duration);
      st.progressFill?.setSize(Math.round(68 * pct), 6);

      // Expressive ongoing physical/chemical VFX
      if (st.vfxTimer >= 0.24) {
        st.vfxTimer = 0;
        if (st.zone === 'chemical') {
          this.spawnChemicalClueVfx(st);
        } else {
          this.spawnPhysicalClueVfx(st);
        }
      }

      if (st.progress >= st.duration) {
        st.busy = false;
        st.progressBg?.setVisible(false);
        st.progressFill?.setVisible(false);

        const result = resolveRecipe(st.inputIngredient!, st.kind);
        st.inputIngredient = null;
        st.readyDish = result;

        const texKey =
          result === 'scrap' ? 'dish_scrap' : this.iconPathToTextureKey(DISHES[result].icon);
        st.itemIcon?.setTexture(texKey).setVisible(true);
        this.bounceSprite(st.sprite);

        if (result === 'scrap') {
          cafeAudio.play('wrong', 0.55);
          this.spawnFloatingText(st.x, st.y - 46, 'Wrong Change! Scrap!', '#dc2626');
          this.spawnParticles(st.x, st.y - 16, 0x57534e, 8);
        } else {
          const def = DISHES[result];
          cafeAudio.play('pop', 0.65);
          if (def.changeType === 'chemical') {
            const clue = def.clues[Math.floor(Math.random() * def.clues.length)];
            this.spawnFloatingText(st.x, st.y - 46, `✨ ${clue}!`, '#ea580c');
            this.spawnParticles(st.x, st.y - 18, 0xf97316, 12);
          } else {
            this.spawnFloatingText(st.x, st.y - 46, `❄️ ${def.clues[0]}!`, '#0284c7');
            this.spawnParticles(st.x, st.y - 18, 0x38bdf8, 8);
          }
        }
      }
    }
  }

  private spawnChemicalClueVfx(st: StationEntity): void {
    const color =
      st.kind === 'prep_react' ? 0xfacc15 : st.kind === 'prep_caramelize' ? 0xf97316 : 0xfb923c;
    // Rising gas bubbles / heat steam / aroma swirls
    for (let i = 0; i < 3; i++) {
      const bx = st.x + Phaser.Math.Between(-24, 24);
      const by = st.y - 10;
      const dot = this.add.image(bx, by, 'soft_dot').setTint(color).setScale(Phaser.Math.FloatBetween(0.25, 0.5));
      this.vfxContainer.add(dot);
      this.tweens.add({
        targets: dot,
        y: by - Phaser.Math.Between(34, 58),
        x: bx + Phaser.Math.Between(-16, 16),
        alpha: 0,
        scale: 0.08,
        duration: 520,
        ease: 'Sine.easeOut',
        onComplete: () => dot.destroy(),
      });
    }
  }

  private spawnPhysicalClueVfx(st: StationEntity): void {
    const color = st.kind === 'prep_freeze' ? 0x7dd3fc : st.kind === 'prep_dissolve' ? 0x38bdf8 : 0x2dd4bf;
    for (let i = 0; i < 2; i++) {
      const bx = st.x + Phaser.Math.Between(-22, 22);
      const by = st.y - 8;
      const dot = this.add.image(bx, by, 'soft_dot').setTint(color).setScale(0.28);
      this.vfxContainer.add(dot);
      this.tweens.add({
        targets: dot,
        y: by - Phaser.Math.Between(20, 36),
        alpha: 0,
        duration: 400,
        onComplete: () => dot.destroy(),
      });
    }
  }

  private updateOrders(dt: number): void {
    const patienceScale = 1 / (1 + this.upgradeLevels.warming_lamps * 0.25);

    let expired = false;
    for (let i = this.orders.length - 1; i >= 0; i--) {
      this.orders[i].patience -= dt * patienceScale;
      if (this.orders[i].patience <= 0) {
        this.orders.splice(i, 1);
        expired = true;
        this.lives -= 1;
        this.streak = 0;
        cafeAudio.play('wrong', 0.7);
        this.spawnFloatingText(330, 120, 'Diner Left! -1 ❤️', '#dc2626');
        this.syncHUD();
        if (this.lives <= 0) {
          this.triggerGameOver();
          return;
        }
      }
    }

    this.orderSpawnTimer -= dt;
    const maxConcurrent = this.dishesServed >= 6 ? 3 : 2;
    if (this.orderSpawnTimer <= 0 && this.orders.length < maxConcurrent) {
      this.spawnOrder();
      this.orderSpawnTimer = Math.max(5.5, 9.5 - this.dishesServed * 0.25);
      expired = true;
    }

    this.ordersRenderAccum += dt;
    if (expired || this.ordersRenderAccum >= 0.15) {
      this.ordersRenderAccum = 0;
      this.ui.renderOrders(this.orders);
    }
  }

  private spawnOrder(forcedId?: Exclude<DishId, 'scrap'>): void {
    const def = forcedId
      ? DISHES[forcedId]
      : DISH_LIST[Math.floor(Math.random() * DISH_LIST.length)];
    // After 5 served dishes, occasionally hide the Physical/Chemical badge so students apply their skill!
    const hideTypeBadge = this.dishesServed >= 5 && Math.random() < 0.45;
    const maxPatience = Math.max(24, 38 - Math.min(10, this.dishesServed * 0.5));
    this.orders.push({
      uid: this.nextOrderUid++,
      dishId: def.id,
      patience: maxPatience,
      maxPatience,
      hideTypeBadge,
    });
  }

  private updateInspectionTimer(dt: number): void {
    this.inspectionCooldown -= dt;
    if (this.inspectionCooldown <= 0) {
      this.inspectionCooldown = 42;
      this.triggerInspection();
    }
  }

  public triggerInspection(): void {
    if (this.screen !== 'playing') return;
    this.screen = 'inspection';
    this.moveTarget = null;
    this.targetStation = null;

    // Pick a fresh trivia question
    if (this.usedTriviaIndices.size >= TRIVIA_QUESTIONS.length) {
      this.usedTriviaIndices.clear();
    }
    let idx = Math.floor(Math.random() * TRIVIA_QUESTIONS.length);
    while (this.usedTriviaIndices.has(idx)) {
      idx = (idx + 1) % TRIVIA_QUESTIONS.length;
    }
    this.usedTriviaIndices.add(idx);
    this.currentTrivia = TRIVIA_QUESTIONS[idx];

    // Show inspector sliding up to the serving counter
    this.inspectorSprite.setPosition(330, 74).setVisible(true);
    this.tweens.add({
      targets: this.inspectorSprite,
      y: 96,
      duration: 280,
      ease: 'Back.easeOut',
    });

    cafeAudio.play('inspector', 0.75);
    this.ui.showInspection(this.currentTrivia);
  }

  private answerInspection(choice: ChangeType): { correct: boolean; explanation: string } {
    const q = this.currentTrivia!;
    const correct = choice === q.answer;
    if (correct) {
      this.score += 250;
      this.tokens += 2;
      this.inspectionsPassed += 1;
      if (this.lives < this.maxLives) {
        this.lives += 1;
      }
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        platform.saveBestScore(this.bestScore);
      }
      cafeAudio.play('upgrade', 0.75);
    } else {
      cafeAudio.play('wrong', 0.65);
    }
    this.syncHUD();
    return { correct, explanation: q.explanation };
  }

  private resumeFromInspection(): void {
    this.inspectorSprite.setVisible(false);
    this.screen = 'playing';
  }

  private openUpgrades(): void {
    if (this.screen !== 'playing') return;
    cafeAudio.play('pop', 0.6);
    this.screen = 'upgrades';
    this.moveTarget = null;
    this.targetStation = null;
    this.ui.showUpgrades(this.tokens, this.upgradeLevels);
  }

  private closeUpgrades(): void {
    this.ui.hideUpgrades();
    this.screen = 'playing';
  }

  private buyUpgrade(id: UpgradeId): void {
    const def = UPGRADES.find((u) => u.id === id);
    if (!def) return;
    const lv = this.upgradeLevels[id];
    const cost = def.baseCost + lv * def.costStep;
    if (lv >= def.maxLevel || this.tokens < cost) return;

    this.tokens -= cost;
    this.upgradeLevels[id] = lv + 1;
    cafeAudio.play('upgrade', 0.75);
    this.syncHUD();
    this.ui.showUpgrades(this.tokens, this.upgradeLevels);
  }

  private triggerGameOver(): void {
    this.screen = 'gameover';
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      platform.saveBestScore(this.bestScore);
    }
    this.ui.showGameOver(this.score, this.bestScore, this.dishesServed, this.inspectionsPassed);
  }

  private syncHUD(): void {
    this.ui.updateStats(this.score, this.streak, this.lives, this.maxLives, this.tokens);
  }

  private iconPathToTextureKey(path: string): string {
    const file = path.split('/').pop() || 'dish_fruit.png';
    return file.replace('.png', '');
  }

  private bounceSprite(sprite: Phaser.GameObjects.Image): void {
    const base = sprite.scaleX;
    this.tweens.killTweensOf(sprite);
    this.tweens.add({
      targets: sprite,
      scaleX: base * 1.12,
      scaleY: base * 0.9,
      duration: 90,
      yoyo: true,
      ease: 'Quad.easeOut',
      onComplete: () => sprite.setScale(base),
    });
  }

  private spawnTapRipple(x: number, y: number, color: number): void {
    const ring = this.add.circle(x, y, 10, color, 0).setStrokeStyle(3, color, 0.9);
    this.vfxContainer.add(ring);
    this.tweens.add({
      targets: ring,
      scale: 2.8,
      alpha: 0,
      duration: 320,
      ease: 'Quad.easeOut',
      onComplete: () => ring.destroy(),
    });
  }

  private spawnParticles(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Phaser.Math.FloatBetween(-0.2, 0.2);
      const dist = Phaser.Math.Between(24, 58);
      const dot = this.add.image(x, y, 'soft_dot').setTint(color).setScale(Phaser.Math.FloatBetween(0.25, 0.45));
      this.vfxContainer.add(dot);
      this.tweens.add({
        targets: dot,
        x: x + Math.cos(ang) * dist,
        y: y + Math.sin(ang) * dist - 14,
        alpha: 0,
        scale: 0.05,
        duration: 460,
        ease: 'Cubic.easeOut',
        onComplete: () => dot.destroy(),
      });
    }
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string): void {
    const t = this.add
      .text(x, y, text, {
        fontFamily: 'Lilita One, sans-serif',
        fontSize: '18px',
        color,
        stroke: '#ffffff',
        strokeThickness: 5,
      })
      .setOrigin(0.5);
    this.vfxContainer.add(t);
    this.tweens.add({
      targets: t,
      y: y - 44,
      alpha: 0,
      duration: 1150,
      ease: 'Cubic.easeOut',
      onComplete: () => t.destroy(),
    });
  }

  public getPublicState(): PublicGameState {
    return {
      screen: this.screen,
      score: this.score,
      bestScore: this.bestScore,
      streak: this.streak,
      maxStreak: this.maxStreak,
      lives: this.lives,
      maxLives: this.maxLives,
      tokens: this.tokens,
      dishesServed: this.dishesServed,
      inspectionsPassed: this.inspectionsPassed,
      activeOrders: this.orders.length,
      carrying: this.carrying ? this.carrying.label : null,
      player: { x: Math.round(this.chefX), y: Math.round(this.chefY) },
    };
  }
}
