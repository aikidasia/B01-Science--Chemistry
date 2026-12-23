import Phaser from 'phaser';
import { LEVELS } from '../levels';
import {
  COATINGS,
  COATING_ORDER,
  CoatingType,
  LevelDef,
  SurfaceType,
} from '../types';
import { getSaveData, persistSaveData, setTouchGamepad, isCoarsePointer } from '../platform';
import { audio } from '../audio';

interface RuntimeHeatZone {
  x: number;
  y: number;
  w: number;
  h: number;
  burnerY: number;
  gfx: Phaser.GameObjects.Graphics;
  burner: Phaser.GameObjects.Image;
  phase: number;
}

interface RuntimeCryoZone {
  x: number;
  y: number;
  w: number;
  h: number;
  meltedTimer: number;
  gfx: Phaser.GameObjects.Graphics;
  nozzle: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
  phase: number;
}

interface RuntimeEnzyme {
  x: number;
  y: number;
  collected: boolean;
  sprite: Phaser.GameObjects.Image;
  halo: Phaser.GameObjects.Arc;
  phase: number;
}

interface RuntimeCapsule {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  life: number;
}

interface RuntimeCheckpoint {
  x: number;
  y: number;
  activated: boolean;
  flag: Phaser.GameObjects.Graphics;
}

interface WatercolorParticle {
  g: Phaser.GameObjects.Arc;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  grow: number;
}

const PLAYER_BODY_W = 34;
const PLAYER_BODY_H = 42;
const VISUAL_BASE_SCALE = 58 / 248; // ~58px world height for base 248px opaque water droplet
const FROZEN_VISUAL_SCALE = 72 / 740;
const BASE_MOVE_SPEED = 270;
const JUMP_VY = -590;
const WALL_JUMP_VX = 325;
const WALL_JUMP_VY = -565;

export class GameScene extends Phaser.Scene {
  private levelIndex = 0;
  private level!: LevelDef;

  // World & parallax
  private bgTile!: Phaser.GameObjects.TileSprite;
  private uiCamera!: Phaser.Cameras.Scene2D.Camera;
  private platforms!: Phaser.Physics.Arcade.StaticGroup;
  private platformDefs: Array<{ rect: Phaser.Geom.Rectangle; surface: SurfaceType }> = [];

  // Player physics anchor + decoupled visual sprite
  private playerAnchor!: Phaser.GameObjects.Rectangle;
  private playerBody!: Phaser.Physics.Arcade.Body;
  private playerSprite!: Phaser.GameObjects.Sprite;
  private playerAura!: Phaser.GameObjects.Arc;
  private playerShine!: Phaser.GameObjects.Ellipse;

  // Goal
  private goalSprite!: Phaser.GameObjects.Image;
  private goalHalo!: Phaser.GameObjects.Arc;

  // Entities
  private heatZones: RuntimeHeatZone[] = [];
  private cryoZones: RuntimeCryoZone[] = [];
  private enzymes: RuntimeEnzyme[] = [];
  private checkpoints: RuntimeCheckpoint[] = [];
  private capsules: RuntimeCapsule[] = [];
  private particles: WatercolorParticle[] = [];

  // Gameplay state
  private screenState: 'playing' | 'levelcomplete' | 'gameover' = 'playing';
  private coating: CoatingType = 'water';
  private facing = 1;
  private score = 0;
  private lives = 3;
  private swapsUsed = 0;
  private perfectSwaps = 0;
  private swapCooldown = 0;
  private capsuleCooldown = 0;
  private enzymeTimer = 0;
  private heat = 0;
  private frozen = false;
  private freezeThawProgress = 0;
  private invulnTimer = 0;
  private spawnPos = { x: 100, y: 700 };

  // Movement feel
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private wallClingDir = 0; // -1 left wall, 1 right wall, 0 none
  private wallClingSurface: SurfaceType | null = null;
  private groundSurface: SurfaceType = 'bench';
  private wasGrounded = false;
  private wasClinging = false;
  private wallJumpLockTimer = 0;
  private squashX = 1;
  private squashY = 1;

  // Thermal surge state
  private surgeTimer = 0;
  private surgePhase: 'idle' | 'warning' | 'active' = 'idle';
  private surgeOverlay!: Phaser.GameObjects.Rectangle;

  // Input
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: {
    A: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
    W: Phaser.Input.Keyboard.Key;
    SPACE: Phaser.Input.Keyboard.Key;
    ONE: Phaser.Input.Keyboard.Key;
    TWO: Phaser.Input.Keyboard.Key;
    THREE: Phaser.Input.Keyboard.Key;
    Q: Phaser.Input.Keyboard.Key;
    E: Phaser.Input.Keyboard.Key;
    TAB: Phaser.Input.Keyboard.Key;
    F: Phaser.Input.Keyboard.Key;
    SHIFT: Phaser.Input.Keyboard.Key;
    R: Phaser.Input.Keyboard.Key;
  };
  private prevGamepadButtons: boolean[] = [];

  // HUD (screen-space, scrollFactor 0)
  private hudRoot!: Phaser.GameObjects.Container;
  private levelBadgeText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private livesText!: Phaser.GameObjects.Text;
  private swapsText!: Phaser.GameObjects.Text;
  private heatBarBg!: Phaser.GameObjects.Graphics;
  private heatBarFill!: Phaser.GameObjects.Graphics;
  private heatBarLabel!: Phaser.GameObjects.Text;
  private surgeBanner!: Phaser.GameObjects.Container;
  private surgeBannerText!: Phaser.GameObjects.Text;
  private enzymeBanner!: Phaser.GameObjects.Text;
  private frozenPrompt!: Phaser.GameObjects.Text;
  private coatingPills: Map<
    CoatingType,
    { container: Phaser.GameObjects.Container; bg: Phaser.GameObjects.Graphics; w: number; h: number }
  > = new Map();
  private solventPill!: {
    container: Phaser.GameObjects.Container;
    bg: Phaser.GameObjects.Graphics;
    label: Phaser.GameObjects.Text;
    w: number;
    h: number;
  };
  private muteBtnText!: Phaser.GameObjects.Text;
  private modalRoot!: Phaser.GameObjects.Container;

  // Resize tracking
  private hudHeatRect = { x: 0, y: 0, w: 180, h: 14 };

  constructor() {
    super('GameScene');
  }

  public init(data?: { levelIndex?: number; score?: number }): void {
    this.levelIndex = Phaser.Math.Clamp(data?.levelIndex ?? 0, 0, LEVELS.length - 1);
    this.level = LEVELS[this.levelIndex];
    this.screenState = 'playing';
    this.coating = this.level.startCoating;
    this.facing = 1;
    this.score = data?.score ?? 0;
    this.lives = 3;
    this.swapsUsed = 0;
    this.perfectSwaps = 0;
    this.swapCooldown = 0;
    this.capsuleCooldown = 0;
    this.enzymeTimer = 0;
    this.heat = 0;
    this.frozen = false;
    this.freezeThawProgress = 0;
    this.invulnTimer = 0;
    this.spawnPos = { ...this.level.spawn };

    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.wallClingDir = 0;
    this.wallClingSurface = null;
    this.groundSurface = 'bench';
    this.wasGrounded = false;
    this.wasClinging = false;
    this.wallJumpLockTimer = 0;
    this.squashX = 1;
    this.squashY = 1;

    this.surgeTimer = 0;
    this.surgePhase = 'idle';
    this.platformDefs = [];
    this.heatZones = [];
    this.cryoZones = [];
    this.enzymes = [];
    this.checkpoints = [];
    this.capsules = [];
    this.particles = [];
    this.coatingPills = new Map();
    this.prevGamepadButtons = [];
  }

  public create(): void {
    setTouchGamepad(true);
    this.cameras.main.setBackgroundColor('#f5ebd6');
    this.physics.world.setBounds(0, 0, this.level.worldWidth, this.level.worldHeight + 220);

    // Parallax watercolor lab background (scrollFactor 0, scrolled manually by camera.scrollX)
    const { width, height } = this.scale;
    this.bgTile = this.add
      .tileSprite(width / 2, height / 2, width, height, 'lab_bg')
      .setScrollFactor(0)
      .setDepth(0);

    // Build level platforms
    this.platforms = this.physics.add.staticGroup();
    this.buildPlatforms();
    this.buildSignposts();
    this.buildHeatZones();
    this.buildCryoZones();
    this.buildEnzymes();
    this.buildCheckpoints();
    this.buildGoal();
    this.buildPlayer();

    // Thermal surge full-screen watercolor heat wash
    this.surgeOverlay = this.add
      .rectangle(width / 2, height / 2, width, height, 0xff7b29, 0)
      .setScrollFactor(0)
      .setDepth(45);

    // Collisions
    this.physics.add.collider(this.playerAnchor, this.platforms);

    // Camera setup
    this.cameras.main.setBounds(0, 0, this.level.worldWidth, this.level.worldHeight);
    this.cameras.main.startFollow(this.playerAnchor, true, 0.11, 0.11, 0, 24);

    // Keyboard input
    this.setupInputs();

    // HUD & Modals rendered on dedicated zoom=1.0 UI camera so main camera zoom never clips HUD
    this.hudRoot = this.add.container(0, 0).setDepth(60);
    this.modalRoot = this.add.container(0, 0).setDepth(80);
    this.uiCamera = this.cameras.add(0, 0, width, height);
    this.uiCamera.setScroll(0, 0);
    this.uiCamera.setZoom(1);

    const uiObjects = new Set<Phaser.GameObjects.GameObject>([
      this.surgeOverlay,
      this.hudRoot,
      this.modalRoot,
    ]);
    this.cameras.main.ignore([this.surgeOverlay, this.hudRoot, this.modalRoot]);
    for (const child of this.children.list) {
      if (!uiObjects.has(child)) {
        this.uiCamera.ignore(child);
      }
    }

    this.buildHud(width, height);
    this.applyCameraAndBgLayout(width, height);

    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
      setTouchGamepad(false);
    });

    // Unlock audio on first pointer or key interaction inside game
    this.input.once('pointerdown', () => audio.unlockAndStartBgm(this));
    this.input.keyboard?.once('keydown', () => audio.unlockAndStartBgm(this));

    this.syncWindowGameHandle();
  }

  private setupInputs(): void {
    const kb = this.input.keyboard!;
    this.cursors = kb.createCursorKeys();
    this.keys = {
      A: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      D: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      W: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      SPACE: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      ONE: kb.addKey(Phaser.Input.Keyboard.KeyCodes.ONE),
      TWO: kb.addKey(Phaser.Input.Keyboard.KeyCodes.TWO),
      THREE: kb.addKey(Phaser.Input.Keyboard.KeyCodes.THREE),
      Q: kb.addKey(Phaser.Input.Keyboard.KeyCodes.Q),
      E: kb.addKey(Phaser.Input.Keyboard.KeyCodes.E),
      TAB: kb.addKey(Phaser.Input.Keyboard.KeyCodes.TAB),
      F: kb.addKey(Phaser.Input.Keyboard.KeyCodes.F),
      SHIFT: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
      R: kb.addKey(Phaser.Input.Keyboard.KeyCodes.R),
    };

    kb.on('keydown-TAB', (e: KeyboardEvent) => {
      e.preventDefault();
      this.cycleCoating(1);
    });
    kb.on('keydown-ONE', () => this.trySwapCoating('alkane'));
    kb.on('keydown-TWO', () => this.trySwapCoating('ketone'));
    kb.on('keydown-THREE', () => this.trySwapCoating('water'));
    kb.on('keydown-Q', () => this.cycleCoating(-1));
    kb.on('keydown-E', () => this.cycleCoating(1));
    kb.on('keydown-F', () => this.dropSolventCapsule());
    kb.on('keydown-SHIFT', () => this.dropSolventCapsule());
    kb.on('keydown-R', () => {
      if (this.screenState === 'playing') {
        audio.playClick(this);
        this.scene.restart({ levelIndex: this.levelIndex, score: 0 });
      }
    });
    kb.on('keydown-SPACE', () => this.onJumpPressed());
    kb.on('keydown-W', () => this.onJumpPressed());
    kb.on('keydown-UP', () => this.onJumpPressed());
  }

  private buildPlatforms(): void {
    for (const p of this.level.platforms) {
      const rect = new Phaser.Geom.Rectangle(p.x, p.y, p.w, p.h);
      this.platformDefs.push({ rect, surface: p.surface });

      // Physics static body rectangle
      const physRect = this.add.rectangle(p.x + p.w / 2, p.y + p.h / 2, p.w, p.h, 0x000000, 0);
      this.platforms.add(physRect);
      const body = physRect.body as Phaser.Physics.Arcade.StaticBody;
      body.setSize(p.w, p.h);
      body.updateFromGameObject();
      physRect.setData('surface', p.surface);

      // Visual watercolor tile artwork
      const texKey =
        p.surface === 'bench'
          ? 'tile_bench'
          : p.surface === 'wax'
            ? 'tile_wax_slide'
            : p.surface === 'polar'
              ? 'tile_polar_panel'
              : 'tile_glass_wall';

      if (p.surface === 'glass' || p.surface === 'polar') {
        const fillCol = p.surface === 'glass' ? 0xd2f4ff : 0xe9d4f7;
        const rimCol = p.surface === 'glass' ? 0x2ba8d9 : 0xa454c4;
        const base = this.add.graphics().setDepth(9);
        base.fillStyle(fillCol, 0.72);
        base.fillRoundedRect(p.x, p.y, p.w, p.h, 6);

        const tileImg = this.add
          .tileSprite(p.x + p.w / 2, p.y + p.h / 2, p.w, p.h, texKey)
          .setDepth(10);
        if (p.surface === 'polar') {
          // tile_polar_panel opaque body is 137px wide centered in 256px
          const sx = p.w / 137;
          tileImg.setTileScale(sx, sx);
          tileImg.setTilePosition(59, 0);
        } else {
          // tile_glass_wall opaque body is 33px wide centered in 64px
          const sx = p.w / 33;
          tileImg.setTileScale(sx, sx);
          tileImg.setTilePosition(15, 0);
        }
        const rim = this.add.graphics().setDepth(11);
        rim.lineStyle(2.5, rimCol, 0.78);
        rim.strokeRoundedRect(p.x, p.y, p.w, p.h, 6);
      } else {
        if (p.surface === 'wax') {
          const waxBase = this.add.graphics().setDepth(9);
          waxBase.fillStyle(0xfbe2a3, 0.92);
          waxBase.fillRoundedRect(p.x, p.y, p.w, p.h, 6);
        }
        const tileImg = this.add
          .tileSprite(p.x + p.w / 2, p.y + p.h / 2, p.w, p.h, texKey)
          .setDepth(10);
        const src = this.textures.get(texKey).getSourceImage() as HTMLImageElement;
        if (p.surface === 'wax') {
          // tile_wax_slide opaque body starts at y=52, height=71 inside 256x128
          const sy = p.h / 71;
          tileImg.setTileScale(sy, sy);
          tileImg.setTilePosition(0, 52);
          const sheen = this.add.graphics().setDepth(11);
          sheen.lineStyle(2.5, 0xe6a130, 0.85);
          sheen.strokeRoundedRect(p.x + 1, p.y + 1, p.w - 2, p.h - 2, 6);
        } else if (src && src.height > 0) {
          const s = p.h / src.height;
          tileImg.setTileScale(s, s);
        }
      }
    }
  }

  private buildSignposts(): void {
    for (const s of this.level.signposts) {
      const container = this.add.container(s.x, s.y).setDepth(8);
      const txt = this.add
        .text(0, 0, s.text, {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: '13px',
          color: '#4b3626',
          align: 'center',
          wordWrap: { width: 220 },
        })
        .setOrigin(0.5);
      const padX = 12;
      const padY = 6;
      const bw = txt.width + padX * 2;
      const bh = txt.height + padY * 2;
      const bg = this.add.graphics();
      bg.fillStyle(0xfffaf0, 0.9);
      bg.lineStyle(2, 0x8f6e50, 0.85);
      bg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
      bg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
      container.add([bg, txt]);
    }
  }

  private buildHeatZones(): void {
    for (const hz of this.level.heatZones) {
      const gfx = this.add.graphics().setDepth(12);
      const burner = this.add
        .image(hz.x + hz.w / 2, hz.burnerY, 'bunsen_vent')
        .setOrigin(0.5, 1)
        .setScale(0.28)
        .setDepth(14);
      this.heatZones.push({
        ...hz,
        gfx,
        burner,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  private buildCryoZones(): void {
    for (const cz of this.level.cryoZones) {
      const gfx = this.add.graphics().setDepth(12);
      const nozzle = this.add
        .image(cz.x + cz.w / 2, cz.y + 8, 'cryo_nozzle')
        .setOrigin(0.5, 0.5)
        .setScale(0.22)
        .setAngle(90)
        .setDepth(14);
      const label = this.add
        .text(cz.x + cz.w / 2, cz.y + 34, 'CRYO', {
          fontFamily: '"Lilita One", sans-serif',
          fontSize: '12px',
          color: '#1b6485',
          stroke: '#eaf9ff',
          strokeThickness: 3,
        })
        .setOrigin(0.5)
        .setDepth(15);
      this.cryoZones.push({
        ...cz,
        meltedTimer: 0,
        gfx,
        nozzle,
        label,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  private buildEnzymes(): void {
    for (const ez of this.level.enzymes) {
      const halo = this.add
        .circle(ez.x, ez.y, 26, 0x56c478, 0.24)
        .setStrokeStyle(2, 0x56c478, 0.55)
        .setDepth(15);
      const sprite = this.add
        .image(ez.x, ez.y, 'enzyme_flask')
        .setScale(0.22)
        .setDepth(16);
      this.enzymes.push({
        x: ez.x,
        y: ez.y,
        collected: false,
        sprite,
        halo,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  private buildCheckpoints(): void {
    for (const cp of this.level.checkpoints) {
      const flag = this.add.graphics().setDepth(13);
      this.drawCheckpointFlag(flag, cp.x, cp.y, false);
      this.checkpoints.push({
        x: cp.x,
        y: cp.y,
        activated: false,
        flag,
      });
    }
  }

  private drawCheckpointFlag(
    g: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    active: boolean,
  ): void {
    g.clear();
    g.lineStyle(3, 0x6b4c35, 1);
    g.lineBetween(x, y + 50, x, y - 6);
    g.fillStyle(active ? 0x2ba8d9 : 0xcbb89d, 1);
    g.fillTriangle(x, y - 6, x + 28, y + 5, x, y + 16);
    g.lineStyle(2, 0x4b3626, 0.8);
    g.strokeTriangle(x, y - 6, x + 28, y + 5, x, y + 16);
  }

  private buildGoal(): void {
    const { x, y } = this.level.goal;
    this.goalHalo = this.add
      .circle(x, y + 10, 52, 0xf2c94c, 0.22)
      .setStrokeStyle(2.5, 0x2ba8d9, 0.55)
      .setDepth(14);
    this.goalSprite = this.add
      .image(x, y + 66, 'goal_flask')
      .setOrigin(0.5, 1)
      .setScale(0.46)
      .setDepth(16);
    this.add
      .text(x, y - 54, 'DELIVERY FLASK', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '14px',
        color: '#2c4a66',
        stroke: '#fffaf0',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(17);
  }

  private buildPlayer(): void {
    this.playerAnchor = this.add.rectangle(
      this.spawnPos.x,
      this.spawnPos.y,
      PLAYER_BODY_W,
      PLAYER_BODY_H,
      0x000000,
      0,
    );
    this.physics.add.existing(this.playerAnchor);
    this.playerBody = this.playerAnchor.body as Phaser.Physics.Arcade.Body;
    this.playerBody.setSize(PLAYER_BODY_W, PLAYER_BODY_H);
    this.playerBody.setCollideWorldBounds(true);
    this.playerBody.setMaxVelocity(520, 780);

    this.playerAura = this.add
      .circle(this.spawnPos.x, this.spawnPos.y, 32, COATINGS[this.coating].color, 0.16)
      .setDepth(19);
    this.playerSprite = this.add
      .sprite(this.spawnPos.x, this.spawnPos.y + PLAYER_BODY_H / 2, COATINGS[this.coating].textureKey)
      .setOrigin(0.5, 1)
      .setDepth(20);
    this.playerShine = this.add
      .ellipse(this.spawnPos.x + 6, this.spawnPos.y - 8, 12, 7, 0xffffff, 0.55)
      .setAngle(-28)
      .setDepth(21);

    this.applyPlayerTexture();
  }

  private applyPlayerTexture(): void {
    if (this.frozen) {
      this.playerSprite.stop();
      this.playerSprite.setTexture('courier_frozen');
      this.playerAura.setFillStyle(0x8be2ff, 0.3);
      return;
    }
    const spec = COATINGS[this.coating];
    this.playerAura.setFillStyle(spec.color, this.enzymeTimer > 0 ? 0.32 : 0.16);
    if (this.coating === 'water' && Math.abs(this.playerBody.velocity.x) > 35 && this.playerBody.blocked.down) {
      if (this.playerSprite.anims.currentAnim?.key !== 'courier_water_hop') {
        this.playerSprite.play('courier_water_hop');
      }
    } else {
      this.playerSprite.stop();
      this.playerSprite.setTexture(spec.textureKey);
    }
  }

  private buildHud(w: number, h: number): void {
    this.hudRoot.removeAll(true);
    this.coatingPills.clear();

    const compact = h < 500 || w < 720;
    const pad = compact ? 12 : 16;
    const leftSafe = isCoarsePointer() ? 58 : pad; // Clear top-left host menu on phones

    // Top-left card: Level + Lives + Score
    const tlW = compact ? 225 : 275;
    const tlH = compact ? 54 : 64;
    const tlBg = this.add.graphics();
    tlBg.fillStyle(0xfffaf0, 0.92);
    tlBg.lineStyle(2.5, 0x6b4c35, 0.85);
    tlBg.fillRoundedRect(leftSafe, pad, tlW, tlH, 14);
    tlBg.strokeRoundedRect(leftSafe, pad, tlW, tlH, 14);
    this.hudRoot.add(tlBg);

    this.levelBadgeText = this.add.text(leftSafe + 12, pad + 7, this.level.title, {
      fontFamily: '"Lilita One", sans-serif',
      fontSize: compact ? '14px' : '16px',
      color: '#2c4a66',
    });
    this.livesText = this.add.text(leftSafe + 12, pad + (compact ? 28 : 34), '', {
      fontFamily: '"Varela Round", sans-serif',
      fontSize: compact ? '13px' : '15px',
      color: '#1b6485',
    });
    this.scoreText = this.add.text(leftSafe + tlW - 12, pad + (compact ? 28 : 34), '', {
      fontFamily: '"Lilita One", sans-serif',
      fontSize: compact ? '14px' : '16px',
      color: '#5a4332',
    }).setOrigin(1, 0);
    this.hudRoot.add([this.levelBadgeText, this.livesText, this.scoreText]);

    // Top-center: Heat / Evaporation Meter
    const heatW = compact ? 140 : 190;
    const heatH = 14;
    const heatX = w / 2 - heatW / 2;
    const heatY = pad + 26;
    this.hudHeatRect = { x: heatX, y: heatY, w: heatW, h: heatH };

    const heatPlate = this.add.graphics();
    heatPlate.fillStyle(0xfffaf0, 0.9);
    heatPlate.lineStyle(2, 0x8f6e50, 0.8);
    heatPlate.fillRoundedRect(heatX - 10, pad, heatW + 20, 48, 12);
    heatPlate.strokeRoundedRect(heatX - 10, pad, heatW + 20, 48, 12);
    this.hudRoot.add(heatPlate);

    this.heatBarLabel = this.add
      .text(w / 2, pad + 11, 'THERMAL HEAT', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '12px',
        color: '#8f4722',
      })
      .setOrigin(0.5);
    this.heatBarBg = this.add.graphics();
    this.heatBarBg.fillStyle(0xe8dcc8, 1);
    this.heatBarBg.fillRoundedRect(heatX, heatY, heatW, heatH, 7);
    this.heatBarFill = this.add.graphics();
    this.hudRoot.add([this.heatBarLabel, this.heatBarBg, this.heatBarFill]);

    // Top-right: Purity Swaps + Audio/Restart/Menu buttons
    const trW = compact ? 200 : 240;
    const trH = compact ? 54 : 64;
    const trX = w - pad - trW;
    const trBg = this.add.graphics();
    trBg.fillStyle(0xfffaf0, 0.92);
    trBg.lineStyle(2.5, 0x6b4c35, 0.85);
    trBg.fillRoundedRect(trX, pad, trW, trH, 14);
    trBg.strokeRoundedRect(trX, pad, trW, trH, 14);
    this.hudRoot.add(trBg);

    this.swapsText = this.add.text(trX + 12, pad + 7, '', {
      fontFamily: '"Lilita One", sans-serif',
      fontSize: compact ? '13px' : '15px',
      color: '#4b3626',
    });
    this.hudRoot.add(this.swapsText);

    const btnY = pad + (compact ? 38 : 44);
    const makeSmallBtn = (bx: number, label: string, onClick: () => void) => {
      const bw = compact ? 54 : 64;
      const bh = 24;
      const c = this.add.container(bx, btnY);
      const g = this.add.graphics();
      g.fillStyle(0xf2e6d0, 1);
      g.lineStyle(1.8, 0x8f6e50, 1);
      g.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 8);
      g.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 8);
      const t = this.add
        .text(0, 0, label, {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: '11px',
          color: '#4b3626',
        })
        .setOrigin(0.5);
      const z = this.add
        .zone(0, 0, bw, bh)
        .setInteractive({ useHandCursor: true })
        .setScrollFactor(0)
        .on('pointerdown', () => {
          audio.unlockAndStartBgm(this);
          audio.playClick(this);
          onClick();
        });
      c.add([g, t, z]);
      this.hudRoot.add(c);
      return t;
    };

    this.muteBtnText = makeSmallBtn(
      trX + (compact ? 36 : 42),
      audio.isMuted() ? 'Muted' : 'Sound',
      () => {
        const m = audio.toggleMute(this);
        this.muteBtnText.setText(m ? 'Muted' : 'Sound');
      },
    );
    makeSmallBtn(trX + trW / 2, 'Reset', () => {
      this.scene.restart({ levelIndex: this.levelIndex, score: 0 });
    });
    makeSmallBtn(trX + trW - (compact ? 36 : 42), 'Menu', () => {
      this.scene.start('TitleScene');
    });

    // Thermal Surge warning banner (below top-center heat meter)
    this.surgeBanner = this.add.container(w / 2, pad + 72).setVisible(false);
    const sbBg = this.add.graphics();
    sbBg.fillStyle(0xd94b1e, 0.94);
    sbBg.lineStyle(2.5, 0xfff0c2, 1);
    sbBg.fillRoundedRect(-195, -18, 390, 36, 12);
    sbBg.strokeRoundedRect(-195, -18, 390, 36, 12);
    this.surgeBannerText = this.add
      .text(0, 0, 'THERMAL SURGE! Switch to [3] H-Bond!', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: compact ? '14px' : '16px',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    this.surgeBanner.add([sbBg, this.surgeBannerText]);
    this.hudRoot.add(this.surgeBanner);

    // Enzyme boost banner
    this.enzymeBanner = this.add
      .text(w / 2, pad + 108, '', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '15px',
        color: '#1d7a3e',
        stroke: '#fffaf0',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setVisible(false);
    this.hudRoot.add(this.enzymeBanner);

    // Frozen thaw prompt
    this.frozenPrompt = this.add
      .text(w / 2, h / 2 - 70, 'FROZEN! Press [F] / [Shift] for Solvent Capsule!', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: compact ? '16px' : '20px',
        color: '#1b5c78',
        stroke: '#ffffff',
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setVisible(false);
    this.hudRoot.add(this.frozenPrompt);

    // Bottom-center Molecular Coating Selector + Solvent Capsule Bar
    // Keep clear of bottom-left & bottom-right touch gamepad corners!
    const pillH = compact ? 44 : 52;
    const pillW = compact ? 84 : 114;
    const gap = compact ? 6 : 10;
    const totalW = pillW * 4 + gap * 3;
    const startX = w / 2 - totalW / 2 + pillW / 2;
    const pillY = h - pad - pillH / 2;

    COATING_ORDER.forEach((cid, idx) => {
      const spec = COATINGS[cid];
      const px = startX + idx * (pillW + gap);
      const c = this.add.container(px, pillY);
      const bg = this.add.graphics();
      const title = this.add
        .text(0, -8, `[${spec.keyNum}] ${spec.shortLabel}`, {
          fontFamily: '"Lilita One", sans-serif',
          fontSize: compact ? '12px' : '14px',
          color: spec.hexColor,
        })
        .setOrigin(0.5);
      const sub = this.add
        .text(0, 10, compact ? spec.forceName.split(' ')[0] : spec.forceName, {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: compact ? '9px' : '10px',
          color: '#5a4332',
        })
        .setOrigin(0.5);
      const hit = this.add
        .zone(0, 0, pillW, pillH)
        .setInteractive({ useHandCursor: true })
        .setScrollFactor(0)
        .on('pointerdown', () => {
          audio.unlockAndStartBgm(this);
          this.trySwapCoating(cid);
        });
      c.add([bg, title, sub, hit]);
      this.hudRoot.add(c);
      this.coatingPills.set(cid, { container: c, bg, w: pillW, h: pillH });
    });

    // Solvent Capsule button pill
    const sx = startX + 3 * (pillW + gap);
    const sc = this.add.container(sx, pillY);
    const sbg = this.add.graphics();
    const stitle = this.add
      .text(0, -8, '[F] Solvent', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: compact ? '12px' : '14px',
        color: '#c9522e',
      })
      .setOrigin(0.5);
    const ssub = this.add
      .text(0, 10, 'Melt Ice', {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: compact ? '9px' : '10px',
        color: '#5a4332',
      })
      .setOrigin(0.5);
    const shit = this.add
      .zone(0, 0, pillW, pillH)
      .setInteractive({ useHandCursor: true })
      .setScrollFactor(0)
      .on('pointerdown', () => {
        audio.unlockAndStartBgm(this);
        this.dropSolventCapsule();
      });
    sc.add([sbg, stitle, ssub, shit]);
    this.hudRoot.add(sc);
    this.solventPill = { container: sc, bg: sbg, label: ssub, w: pillW, h: pillH };

    this.hudRoot.setScrollFactor(0, 0, true);
    this.refreshHudVisuals();
  }

  private refreshHudVisuals(): void {
    const drops = '💧'.repeat(Math.max(0, this.lives)) + '○'.repeat(Math.max(0, 3 - this.lives));
    this.livesText.setText(`Cargo: ${drops}`);
    this.scoreText.setText(`${this.score} pts`);

    const starTarget =
      this.swapsUsed <= this.level.parSwaps3Star
        ? '★★★'
        : this.swapsUsed <= this.level.parSwaps2Star
          ? '★★☆'
          : '★☆☆';
    this.swapsText.setText(`Swaps: ${this.swapsUsed}  ${starTarget}`);

    // Heat bar fill
    this.heatBarFill.clear();
    const ratio = Phaser.Math.Clamp(this.heat / 100, 0, 1);
    if (ratio > 0.01) {
      const col = ratio > 0.7 ? 0xd9381e : ratio > 0.35 ? 0xe68a2e : 0xf2b94b;
      this.heatBarFill.fillStyle(col, 1);
      this.heatBarFill.fillRoundedRect(
        this.hudHeatRect.x + 2,
        this.hudHeatRect.y + 2,
        Math.max(6, (this.hudHeatRect.w - 4) * ratio),
        this.hudHeatRect.h - 4,
        5,
      );
    }

    // Coating pills highlight
    for (const [cid, pill] of this.coatingPills.entries()) {
      const spec = COATINGS[cid];
      const active = cid === this.coating;
      pill.bg.clear();
      pill.bg.fillStyle(active ? 0xffffff : 0xf7eedc, active ? 0.98 : 0.85);
      pill.bg.lineStyle(active ? 3.5 : 2, active ? spec.color : 0xa38b72, 1);
      pill.bg.fillRoundedRect(-pill.w / 2, -pill.h / 2, pill.w, pill.h, 12);
      pill.bg.strokeRoundedRect(-pill.w / 2, -pill.h / 2, pill.w, pill.h, 12);
      pill.container.setScale(active ? 1.06 : 0.96);
    }

    // Solvent pill
    if (this.solventPill) {
      const ready = this.capsuleCooldown <= 0;
      this.solventPill.bg.clear();
      this.solventPill.bg.fillStyle(ready ? 0xfff3eb : 0xe5dac8, 0.94);
      this.solventPill.bg.lineStyle(ready ? 3 : 2, ready ? 0xd95f36 : 0x998776, 1);
      this.solventPill.bg.fillRoundedRect(
        -this.solventPill.w / 2,
        -this.solventPill.h / 2,
        this.solventPill.w,
        this.solventPill.h,
        12,
      );
      this.solventPill.bg.strokeRoundedRect(
        -this.solventPill.w / 2,
        -this.solventPill.h / 2,
        this.solventPill.w,
        this.solventPill.h,
        12,
      );
      this.solventPill.label.setText(ready ? 'Ready!' : `${this.capsuleCooldown.toFixed(1)}s`);
    }
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    if (!this.scene.isActive()) return;
    this.applyCameraAndBgLayout(gameSize.width, gameSize.height);
    this.buildHud(gameSize.width, gameSize.height);
    if (this.screenState !== 'playing') {
      this.modalRoot.removeAll(true);
      if (this.screenState === 'levelcomplete') {
        this.showLevelCompleteModal();
      } else if (this.screenState === 'gameover') {
        this.showGameOverModal();
      }
    }
  }

  private applyCameraAndBgLayout(w: number, h: number): void {
    // Responsive zoom so both desktop and mobile see generous vertical & horizontal context
    const zoom = Phaser.Math.Clamp(Math.min(w / 1080, h / 620), 0.72, 1.15);
    this.cameras.main.setZoom(zoom);

    if (this.uiCamera) {
      this.uiCamera.setSize(w, h);
      this.uiCamera.setScroll(0, 0);
      this.uiCamera.setZoom(1);
    }

    // Cover entire zoomed main-camera viewport with the watercolor lab background
    const viewW = w / zoom;
    const viewH = h / zoom;
    const bgScale = Math.max(viewW / 2048, viewH / 1024);
    this.bgTile.setPosition(w / 2, h / 2);
    this.bgTile.setSize(viewW / bgScale + 4, viewH / bgScale + 4);
    this.bgTile.setScale(bgScale);

    this.surgeOverlay.setPosition(w / 2, h / 2);
    this.surgeOverlay.setSize(w, h);
  }

  private cycleCoating(delta: number): void {
    const idx = COATING_ORDER.indexOf(this.coating);
    const next = COATING_ORDER[(idx + delta + COATING_ORDER.length) % COATING_ORDER.length];
    this.trySwapCoating(next);
  }

  private trySwapCoating(target: CoatingType): void {
    if (this.screenState !== 'playing' || target === this.coating) return;
    if (this.frozen) {
      this.spawnFloatingText(this.playerAnchor.x, this.playerAnchor.y - 36, 'Thaw First [F]!', '#1b6485');
      return;
    }
    if (this.swapCooldown > 0 && this.enzymeTimer <= 0) return;

    const prev = this.coating;
    this.coating = target;
    this.swapCooldown = this.enzymeTimer > 0 ? 0.05 : 0.36;

    // Check if this is a "Perfect Coating Swap"!
    const isPerfect = this.evaluatePerfectSwap(prev, target);
    if (isPerfect) {
      this.perfectSwaps += 1;
      this.score += 150;
      audio.playPerfectChime(this);
      this.spawnWatercolorRipple(this.playerAnchor.x, this.playerAnchor.y, COATINGS[target].color, true);
      this.spawnFloatingText(this.playerAnchor.x, this.playerAnchor.y - 44, 'PERFECT SWAP! +150', COATINGS[target].hexColor);
    } else {
      this.swapsUsed += 1;
      audio.playSwap(this, target);
      this.spawnWatercolorRipple(this.playerAnchor.x, this.playerAnchor.y, COATINGS[target].color, false);
    }

    // Squish feedback
    this.squashX = 1.24;
    this.squashY = 0.78;
    this.applyPlayerTexture();
    this.refreshHudVisuals();
  }

  private evaluatePerfectSwap(_prev: CoatingType, target: CoatingType): boolean {
    const px = this.playerAnchor.x;
    const py = this.playerAnchor.y;

    // 1. Swapping to H-Bond right before/during a Thermal Surge or inside/near a Bunsen heat vent
    if (target === 'water') {
      if (this.surgePhase === 'warning' || this.surgePhase === 'active') return true;
      for (const hz of this.heatZones) {
        if (px >= hz.x - 55 && px <= hz.x + hz.w + 55 && py >= hz.y - 30 && py <= hz.y + hz.h + 30) {
          return true;
        }
      }
      if (this.wallClingSurface === 'glass') return true;
    }

    // 2. Swapping to Alkane on/approaching a nonpolar wax surface
    if (target === 'alkane' && this.groundSurface === 'wax') return true;

    // 3. Swapping to Ketone on a polar wall or near a cryo patch to avoid freezing
    if (target === 'ketone') {
      if (this.wallClingSurface === 'polar') return true;
      for (const cz of this.cryoZones) {
        if (cz.meltedTimer <= 0 && px >= cz.x - 50 && px <= cz.x + cz.w + 50 && py >= cz.y - 30 && py <= cz.y + cz.h + 30) {
          return true;
        }
      }
    }
    return false;
  }

  private dropSolventCapsule(): void {
    if (this.screenState !== 'playing') return;
    if (this.capsuleCooldown > 0) return;

    this.capsuleCooldown = this.enzymeTimer > 0 ? 0.85 : 2.1;
    audio.playCapsule(this);

    // If currently frozen, immediately burst the solvent shield on self to melt!
    if (this.frozen) {
      this.thawPlayer(true);
      for (const cz of this.cryoZones) {
        const dx = this.playerAnchor.x - (cz.x + cz.w / 2);
        const dy = this.playerAnchor.y - (cz.y + cz.h / 2);
        if (Math.hypot(dx, dy) < 160) {
          this.meltCryoZone(cz);
        }
      }
      this.refreshHudVisuals();
      return;
    }

    const spr = this.add
      .image(this.playerAnchor.x + this.facing * 18, this.playerAnchor.y - 4, 'solvent_capsule')
      .setScale(0.14)
      .setDepth(22);
    this.uiCamera?.ignore(spr);
    this.capsules.push({
      sprite: spr,
      vx: this.facing * 240 + this.playerBody.velocity.x * 0.25,
      vy: -150,
      life: 1.5,
    });
    this.refreshHudVisuals();
  }

  private onJumpPressed(): void {
    if (this.screenState !== 'playing') return;
    if (this.frozen) {
      // Mashing jump also chips away at the ice!
      this.freezeThawProgress += 0.36;
      this.squashX = 1.12;
      this.squashY = 0.9;
      if (this.freezeThawProgress >= 1) {
        this.thawPlayer(false);
      }
      return;
    }
    this.jumpBufferTimer = 0.13;
  }

  private thawPlayer(fromSolvent: boolean): void {
    this.frozen = false;
    this.freezeThawProgress = 0;
    this.frozenPrompt.setVisible(false);
    audio.playMelt(this);
    this.spawnWatercolorRipple(this.playerAnchor.x, this.playerAnchor.y, fromSolvent ? 0xe86c43 : 0x62d2ff, true);
    if (fromSolvent) {
      this.score += 100;
      this.spawnFloatingText(this.playerAnchor.x, this.playerAnchor.y - 40, 'MELTED! +100', '#d95f36');
    }
    this.applyPlayerTexture();
  }

  private meltCryoZone(cz: RuntimeCryoZone): void {
    cz.meltedTimer = 6.5;
    audio.playMelt(this);
    this.spawnWatercolorRipple(cz.x + cz.w / 2, cz.y + cz.h / 2, 0xe86c43, true);
    this.score += 100;
    this.spawnFloatingText(cz.x + cz.w / 2, cz.y + 20, 'ICE MELTED! +100', '#d95f36');
  }

  private spawnWatercolorRipple(x: number, y: number, color: number, large: boolean): void {
    const ring = this.add.circle(x, y, 14, color, 0.25).setStrokeStyle(large ? 4.5 : 3, color, 0.9).setDepth(28);
    this.uiCamera?.ignore(ring);
    this.tweens.add({
      targets: ring,
      radius: large ? 88 : 50,
      alpha: 0,
      duration: large ? 480 : 300,
      ease: 'Cubic.Out',
      onComplete: () => ring.destroy(),
    });

    const count = large ? 12 : 6;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = (large ? 110 : 70) + Math.random() * 80;
      this.spawnParticle(x, y, Math.cos(ang) * spd, Math.sin(ang) * spd - 30, color, large ? 6 : 4, 0.45);
    }
  }

  private spawnParticle(
    x: number,
    y: number,
    vx: number,
    vy: number,
    color: number,
    radius: number,
    life: number,
  ): void {
    if (this.particles.length > 75) return;
    const g = this.add.circle(x, y, radius, color, 0.72).setDepth(24);
    this.uiCamera?.ignore(g);
    this.particles.push({ g, vx, vy, life, maxLife: life, grow: 0.4 });
  }

  private spawnFloatingText(x: number, y: number, msg: string, color: string): void {
    const txt = this.add
      .text(x, y, msg, {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '16px',
        color,
        stroke: '#fffaf0',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(35);
    this.uiCamera?.ignore(txt);
    this.tweens.add({
      targets: txt,
      y: y - 34,
      alpha: 0,
      duration: 850,
      ease: 'Quad.Out',
      onComplete: () => txt.destroy(),
    });
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  private stepSimulation(dt: number): void {
    // Scroll background gently with camera
    this.bgTile.tilePositionX = this.cameras.main.scrollX * 0.25;

    // Update particles even on modals
    this.updateParticles(dt);

    if (this.screenState !== 'playing') return;

    this.pollHardwareGamepad();

    // Timers
    if (this.swapCooldown > 0) this.swapCooldown = Math.max(0, this.swapCooldown - dt);
    if (this.capsuleCooldown > 0) this.capsuleCooldown = Math.max(0, this.capsuleCooldown - dt);
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.wallJumpLockTimer > 0) this.wallJumpLockTimer = Math.max(0, this.wallJumpLockTimer - dt);

    if (this.enzymeTimer > 0) {
      this.enzymeTimer = Math.max(0, this.enzymeTimer - dt);
      this.enzymeBanner.setVisible(this.enzymeTimer > 0);
      if (this.enzymeTimer > 0) {
        this.enzymeBanner.setText(`ENZYME CATALYST! Instant Swaps (${this.enzymeTimer.toFixed(1)}s)`);
      }
    }

    // Detect surfaces under feet & against walls
    this.detectSurroundingSurfaces();

    // Movement & Jumping
    this.updatePlayerMovement(dt);

    // Thermal Surge cycle
    this.updateThermalSurge(dt);

    // Heat zones, Cryo zones, Capsules, Enzymes, Checkpoints, Goal
    this.updateHeatZones(dt);
    this.updateCryoZones(dt);
    this.updateCapsules(dt);
    this.updateEnzymes(dt);
    this.updateCheckpoints();
    this.checkGoalReached();

    // Pitfall check
    if (this.playerAnchor.y > this.level.worldHeight + 110) {
      this.handleEvaporateOrFall('Fell off the lab bench!');
    }

    // Sync decoupled visual droplet sprite + squash-and-stretch + specular highlight
    this.updatePlayerVisuals(dt);
    this.refreshHudVisuals();
    this.syncWindowGameHandle();
  }

  private pollHardwareGamepad(): void {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const gp = pads[0];
    if (!gp) return;

    const pressed = (idx: number) => Boolean(gp.buttons[idx]?.pressed);
    const justPressed = (idx: number) => pressed(idx) && !this.prevGamepadButtons[idx];

    if (justPressed(0)) this.onJumpPressed(); // A = Jump
    if (justPressed(1) || justPressed(2)) this.dropSolventCapsule(); // B/X = Solvent
    if (justPressed(4)) this.cycleCoating(-1); // LB
    if (justPressed(5)) this.cycleCoating(1); // RB

    this.prevGamepadButtons = gp.buttons.map((b) => b.pressed);
  }

  private detectSurroundingSurfaces(): void {
    const px = this.playerAnchor.x;
    const py = this.playerAnchor.y;
    const halfW = PLAYER_BODY_W / 2;
    const halfH = PLAYER_BODY_H / 2;

    this.groundSurface = 'bench';
    this.wallClingDir = 0;
    this.wallClingSurface = null;

    for (const p of this.platformDefs) {
      const r = p.rect;
      // Under feet
      if (
        this.playerBody.blocked.down &&
        px + halfW - 4 > r.left &&
        px - halfW + 4 < r.right &&
        Math.abs(py + halfH - r.top) < 12
      ) {
        this.groundSurface = p.surface;
      }

      // Vertical overlap for wall cling
      if (py + halfH - 6 > r.top && py - halfH + 6 < r.bottom) {
        if (Math.abs(px - halfW - r.right) < 8) {
          this.wallClingDir = -1;
          this.wallClingSurface = p.surface;
        } else if (Math.abs(px + halfW - r.left) < 8) {
          this.wallClingDir = 1;
          this.wallClingSurface = p.surface;
        }
      }
    }
  }

  private updatePlayerMovement(dt: number): void {
    if (this.frozen) {
      this.playerBody.setVelocity(0, Math.min(this.playerBody.velocity.y, 0));
      this.playerBody.setAllowGravity(false);
      return;
    }
    this.playerBody.setAllowGravity(true);

    const spec = COATINGS[this.coating];
    const grounded = this.playerBody.blocked.down;

    if (grounded) {
      if (!this.wasGrounded) {
        // Landing squash
        this.squashX = 1.24;
        this.squashY = 0.78;
      }
      this.coyoteTimer = 0.11;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }
    this.wasGrounded = grounded;

    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    // Horizontal input (keyboard + hardware gamepad axis)
    let moveX = 0;
    if (this.cursors.left.isDown || this.keys.A.isDown) moveX -= 1;
    if (this.cursors.right.isDown || this.keys.D.isDown) moveX += 1;
    const gp = navigator.getGamepads?.()?.[0];
    if (gp && Math.abs(gp.axes[0] || 0) > 0.25) {
      moveX = Math.sign(gp.axes[0]);
    }

    if (moveX !== 0) this.facing = moveX;

    // Speed modifiers (Wax slide + Enzyme boost)
    let speed = BASE_MOVE_SPEED;
    if (grounded && this.groundSurface === 'wax') {
      speed *= spec.waxSpeedMult;
      if (this.coating === 'alkane' && Math.abs(this.playerBody.velocity.x) > 120 && Math.random() < 0.35) {
        this.spawnParticle(
          this.playerAnchor.x - this.facing * 12,
          this.playerAnchor.y + PLAYER_BODY_H / 2 - 4,
          -this.facing * 40,
          -20,
          0xe6a130,
          4,
          0.3,
        );
      }
    }
    if (this.enzymeTimer > 0) speed *= 1.18;

    if (this.wallJumpLockTimer <= 0) {
      const targetVx = moveX * speed;
      const accel = grounded && this.groundSurface === 'wax' && this.coating === 'alkane' ? 5.5 : 16;
      const newVx = Phaser.Math.Linear(this.playerBody.velocity.x, targetVx, Math.min(1, accel * dt));
      this.playerBody.setVelocityX(Math.abs(newVx) < 4 && moveX === 0 ? 0 : newVx);
    }

    // Wall clinging (Intermolecular Adhesion!)
    let isClinging = false;
    let canWallJump = false;
    if (!grounded && this.wallClingDir !== 0 && this.wallClingSurface) {
      if (this.wallClingSurface === 'glass') {
        canWallJump = spec.canClingGlass;
        if (this.playerBody.velocity.y > spec.glassSlideSpeed) {
          this.playerBody.setVelocityY(spec.glassSlideSpeed);
        }
        isClinging = spec.canClingGlass;
      } else if (this.wallClingSurface === 'polar') {
        canWallJump = spec.canClingPolar;
        if (this.playerBody.velocity.y > spec.polarSlideSpeed) {
          this.playerBody.setVelocityY(spec.polarSlideSpeed);
        }
        isClinging = spec.canClingPolar;
      }
    }

    if (isClinging && !this.wasClinging) {
      audio.playCling(this);
      this.squashX = 0.84;
      this.squashY = 1.16;
    }
    this.wasClinging = isClinging;

    // Execute buffered jump or wall-jump
    if (this.jumpBufferTimer > 0) {
      if (this.coyoteTimer > 0) {
        this.playerBody.setVelocityY(JUMP_VY);
        this.coyoteTimer = 0;
        this.jumpBufferTimer = 0;
        this.squashX = 0.78;
        this.squashY = 1.26;
        audio.playJump(this, false);
        this.spawnParticle(this.playerAnchor.x, this.playerAnchor.y + 18, -35, 10, spec.color, 4, 0.28);
        this.spawnParticle(this.playerAnchor.x, this.playerAnchor.y + 18, 35, 10, spec.color, 4, 0.28);
      } else if (canWallJump && this.wallClingDir !== 0) {
        this.playerBody.setVelocityY(WALL_JUMP_VY);
        this.playerBody.setVelocityX(-this.wallClingDir * WALL_JUMP_VX);
        this.facing = -this.wallClingDir;
        this.wallJumpLockTimer = 0.16;
        this.jumpBufferTimer = 0;
        this.squashX = 0.76;
        this.squashY = 1.28;
        audio.playJump(this, true);
        this.spawnWatercolorRipple(this.playerAnchor.x + this.wallClingDir * 14, this.playerAnchor.y, spec.color, false);
      }
    }
  }

  private updateThermalSurge(dt: number): void {
    if (!this.level.surge.enabled) return;
    this.surgeTimer += dt;
    const { intervalSec, warningSec, activeSec } = this.level.surge;
    const cycleTotal = intervalSec + warningSec + activeSec;
    const t = this.surgeTimer % cycleTotal;

    const prevPhase = this.surgePhase;
    if (t < intervalSec) {
      this.surgePhase = 'idle';
      this.surgeBanner.setVisible(false);
      this.surgeOverlay.setAlpha(0);
    } else if (t < intervalSec + warningSec) {
      this.surgePhase = 'warning';
      if (prevPhase !== 'warning') {
        audio.playWarning(this);
      }
      const rem = (intervalSec + warningSec - t).toFixed(1);
      this.surgeBanner.setVisible(true);
      this.surgeBannerText.setText(`THERMAL SURGE in ${rem}s! Swap to [3] H-Bond!`);
      this.surgeOverlay.setAlpha(0.08 + 0.06 * Math.sin(t * 14));
    } else {
      this.surgePhase = 'active';
      this.surgeBanner.setVisible(true);
      this.surgeBannerText.setText('THERMAL SURGE ACTIVE! H-Bonding Shields Heat!');
      this.surgeOverlay.setAlpha(0.18 + 0.05 * Math.sin(t * 18));

      const rate = COATINGS[this.coating].surgeHeatRate;
      if (rate > 10 && this.invulnTimer <= 0) {
        this.heat = Math.min(100, this.heat + rate * dt);
        audio.playSizzle(this, this.time.now);
        if (Math.random() < 0.4) {
          this.spawnParticle(this.playerAnchor.x + (Math.random() - 0.5) * 24, this.playerAnchor.y - 10, 0, -65, 0xff9d47, 5, 0.4);
        }
      } else {
        this.heat = Math.max(0, this.heat + rate * dt);
      }
    }
  }

  private updateHeatZones(dt: number): void {
    const px = this.playerAnchor.x;
    const py = this.playerAnchor.y;
    let inHeat = false;

    for (const hz of this.heatZones) {
      hz.phase += dt * 4.5;
      hz.gfx.clear();

      // Soft translucent watercolor rising heat column
      hz.gfx.fillStyle(0xff8c38, 0.16 + 0.05 * Math.sin(hz.phase));
      hz.gfx.fillRoundedRect(hz.x, hz.y, hz.w, hz.h, 14);
      hz.gfx.fillStyle(0xff5a1f, 0.12);
      hz.gfx.fillRoundedRect(hz.x + 12, hz.y + 18, hz.w - 24, hz.h - 18, 10);

      // Wavy rising heat ribbons
      hz.gfx.lineStyle(2.5, 0xff7b29, 0.55);
      for (let i = 0; i < 3; i++) {
        const baseX = hz.x + hz.w * (0.25 + i * 0.25);
        hz.gfx.beginPath();
        for (let step = 0; step <= 8; step++) {
          const sy = hz.y + hz.h - (step / 8) * hz.h;
          const sx = baseX + Math.sin(hz.phase + step * 0.9 + i * 2) * 8;
          if (step === 0) hz.gfx.moveTo(sx, sy);
          else hz.gfx.lineTo(sx, sy);
        }
        hz.gfx.strokePath();
      }

      if (px >= hz.x && px <= hz.x + hz.w && py >= hz.y && py <= hz.y + hz.h) {
        inHeat = true;
      }
    }

    if (inHeat && this.invulnTimer <= 0) {
      const rate = COATINGS[this.coating].ventHeatRate;
      if (rate > 0) {
        this.heat = Math.min(100, this.heat + rate * dt);
        audio.playSizzle(this, this.time.now);
        if (Math.random() < 0.45) {
          this.spawnParticle(px + (Math.random() - 0.5) * 20, py - 12, 0, -75, 0xffffff, 5, 0.35);
        }
      }
    } else if (this.surgePhase !== 'active') {
      // Cool down naturally when out of heat
      this.heat = Math.max(0, this.heat - 32 * dt);
    }

    if (this.heat >= 100 && this.invulnTimer <= 0) {
      this.handleEvaporateOrFall('Evaporated! Use [3] H-Bond in heat!');
    }
  }

  private updateCryoZones(dt: number): void {
    const px = this.playerAnchor.x;
    const py = this.playerAnchor.y;

    for (const cz of this.cryoZones) {
      cz.phase += dt * 3.2;
      if (cz.meltedTimer > 0) {
        cz.meltedTimer = Math.max(0, cz.meltedTimer - dt);
      }

      cz.gfx.clear();
      if (cz.meltedTimer > 0) {
        // Warm melted solvent mist
        cz.gfx.fillStyle(0xf28c5e, 0.14);
        cz.gfx.fillRoundedRect(cz.x, cz.y, cz.w, cz.h, 14);
        cz.label.setText(`MELTED ${cz.meltedTimer.toFixed(0)}s`);
        cz.label.setColor('#c9522e');
        continue;
      }

      // Active freezing patch
      cz.gfx.fillStyle(0x7cd8ff, 0.24 + 0.06 * Math.sin(cz.phase));
      cz.gfx.fillRoundedRect(cz.x, cz.y, cz.w, cz.h, 14);
      cz.gfx.lineStyle(2.5, 0x3da8d9, 0.65);
      cz.gfx.strokeRoundedRect(cz.x, cz.y, cz.w, cz.h, 14);
      cz.label.setText('FREEZING');
      cz.label.setColor('#1b6485');

      // Check freeze lock on H-Bonded droplet
      if (
        !this.frozen &&
        this.invulnTimer <= 0 &&
        COATINGS[this.coating].freezesInCryo &&
        px >= cz.x &&
        px <= cz.x + cz.w &&
        py >= cz.y &&
        py <= cz.y + cz.h
      ) {
        this.frozen = true;
        this.freezeThawProgress = 0;
        this.frozenPrompt.setVisible(true);
        audio.playFreeze(this);
        this.applyPlayerTexture();
        this.spawnWatercolorRipple(px, py, 0x7cd8ff, false);
      }
    }
  }

  private updateCapsules(dt: number): void {
    for (let i = this.capsules.length - 1; i >= 0; i--) {
      const cap = this.capsules[i];
      cap.life -= dt;
      cap.vy += 680 * dt;
      cap.sprite.x += cap.vx * dt;
      cap.sprite.y += cap.vy * dt;
      cap.sprite.angle += 260 * dt;

      let hit = false;
      for (const cz of this.cryoZones) {
        if (
          cz.meltedTimer <= 0 &&
          cap.sprite.x >= cz.x - 16 &&
          cap.sprite.x <= cz.x + cz.w + 16 &&
          cap.sprite.y >= cz.y - 16 &&
          cap.sprite.y <= cz.y + cz.h + 16
        ) {
          this.meltCryoZone(cz);
          hit = true;
          break;
        }
      }

      if (!hit) {
        for (const p of this.platformDefs) {
          if (p.rect.contains(cap.sprite.x, cap.sprite.y)) {
            this.spawnWatercolorRipple(cap.sprite.x, cap.sprite.y, 0xe86c43, false);
            hit = true;
            break;
          }
        }
      }

      if (hit || cap.life <= 0) {
        cap.sprite.destroy();
        this.capsules.splice(i, 1);
      }
    }
  }

  private updateEnzymes(dt: number): void {
    const px = this.playerAnchor.x;
    const py = this.playerAnchor.y;

    for (const ez of this.enzymes) {
      if (ez.collected) continue;
      ez.phase += dt * 3.5;
      const bobY = ez.y + Math.sin(ez.phase) * 6;
      ez.sprite.setY(bobY);
      ez.halo.setY(bobY);
      ez.halo.setScale(1 + 0.1 * Math.sin(ez.phase * 1.4));

      if (Math.hypot(px - ez.x, py - bobY) < 42) {
        ez.collected = true;
        ez.sprite.setVisible(false);
        ez.halo.setVisible(false);
        this.enzymeTimer = 8.0;
        this.swapCooldown = 0;
        this.score += 200;
        audio.playEnzyme(this);
        this.spawnWatercolorRipple(ez.x, bobY, 0x56c478, true);
        this.spawnFloatingText(ez.x, bobY - 24, 'ENZYME BOOST! +200', '#1d7a3e');
      }
    }
  }

  private updateCheckpoints(): void {
    const px = this.playerAnchor.x;
    const py = this.playerAnchor.y;
    for (const cp of this.checkpoints) {
      if (cp.activated) continue;
      if (Math.hypot(px - cp.x, py - cp.y) < 56) {
        cp.activated = true;
        this.spawnPos = { x: cp.x, y: cp.y };
        this.drawCheckpointFlag(cp.flag, cp.x, cp.y, true);
        audio.playPerfectChime(this);
        this.spawnFloatingText(cp.x, cp.y - 26, 'CHECKPOINT!', '#2ba8d9');
      }
    }
  }

  private checkGoalReached(): void {
    const { x, y } = this.level.goal;
    this.goalHalo.setScale(1 + 0.08 * Math.sin(this.time.now * 0.004));
    if (Math.hypot(this.playerAnchor.x - x, this.playerAnchor.y - (y + 18)) < 62) {
      this.onLevelComplete();
    }
  }

  private handleEvaporateOrFall(reason: string): void {
    audio.playEvaporate(this);
    this.spawnWatercolorRipple(this.playerAnchor.x, this.playerAnchor.y, 0xff9d47, true);
    this.lives -= 1;
    this.heat = 0;
    this.frozen = false;
    this.frozenPrompt.setVisible(false);

    if (this.lives <= 0) {
      this.screenState = 'gameover';
      this.playerBody.setVelocity(0, 0);
      this.playerBody.setAllowGravity(false);
      setTouchGamepad(false);
      this.showGameOverModal();
      this.syncWindowGameHandle();
      return;
    }

    // Respawn cleanly at checkpoint
    this.playerAnchor.setPosition(this.spawnPos.x, this.spawnPos.y);
    this.playerBody.setVelocity(0, 0);
    this.invulnTimer = 1.6;
    this.applyPlayerTexture();
    this.spawnFloatingText(this.spawnPos.x, this.spawnPos.y - 44, reason, '#c94524');
  }

  private updatePlayerVisuals(dt: number): void {
    // Recover squash & stretch smoothly
    this.squashX = Phaser.Math.Linear(this.squashX, 1, Math.min(1, 12 * dt));
    this.squashY = Phaser.Math.Linear(this.squashY, 1, Math.min(1, 12 * dt));

    const bx = this.playerAnchor.x;
    const by = this.playerAnchor.y;
    const feetY = by + PLAYER_BODY_H / 2 + 2;

    this.playerAura.setPosition(bx, by);
    this.playerAura.setScale(1 + 0.08 * Math.sin(this.time.now * 0.008));

    this.playerSprite.setPosition(bx, feetY);
    this.playerSprite.setFlipX(this.facing < 0);

    // Maintain 1:1 visual scale across water/alkane/ketone/frozen/hop assets
    let scale = VISUAL_BASE_SCALE;
    if (this.frozen) {
      scale = FROZEN_VISUAL_SCALE;
    } else if (this.playerSprite.anims.isPlaying) {
      scale = VISUAL_BASE_SCALE * (248 / 252); // hop sheet frame 0 is 252px opaque height
    } else {
      scale = VISUAL_BASE_SCALE * COATINGS[this.coating].baseScaleFactor;
    }

    this.playerSprite.setScale(scale * this.squashX, scale * this.squashY);
    this.playerSprite.setAlpha(this.invulnTimer > 0 && Math.floor(this.time.now / 90) % 2 === 0 ? 0.45 : 1);

    // Glistening surface-tension highlight on droplet shoulder
    this.playerShine.setVisible(!this.frozen);
    this.playerShine.setPosition(bx + this.facing * 6, by - 9);
    this.playerShine.setAlpha(0.45 + 0.25 * Math.sin(this.time.now * 0.007));

    // Toggle hop animation when running on ground in water coating
    if (!this.frozen && this.coating === 'water') {
      const running = Math.abs(this.playerBody.velocity.x) > 35 && this.playerBody.blocked.down;
      if (running && this.playerSprite.anims.currentAnim?.key !== 'courier_water_hop') {
        this.playerSprite.play('courier_water_hop');
      } else if (!running && this.playerSprite.anims.isPlaying) {
        this.playerSprite.stop();
        this.playerSprite.setTexture('courier_water');
      }
    }
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        p.g.destroy();
        this.particles.splice(i, 1);
        continue;
      }
      p.g.x += p.vx * dt;
      p.g.y += p.vy * dt;
      p.g.setAlpha((p.life / p.maxLife) * 0.72);
    }
  }

  private computeStars(): number {
    if (this.swapsUsed <= this.level.parSwaps3Star) return 3;
    if (this.swapsUsed <= this.level.parSwaps2Star) return 2;
    return 1;
  }

  private onLevelComplete(): void {
    this.screenState = 'levelcomplete';
    this.playerBody.setVelocity(0, 0);
    this.playerBody.setAllowGravity(false);
    setTouchGamepad(false);
    audio.playWin(this);

    const stars = this.computeStars();
    const purityBonus = stars * 300;
    this.score += 500 + purityBonus;

    // Celebration watercolor splash burst
    for (const col of [0x2ba8d9, 0xe6a130, 0xa454c4, 0x56c478]) {
      this.spawnWatercolorRipple(this.level.goal.x, this.level.goal.y, col, true);
    }

    // Persist best stars & score
    const save = getSaveData();
    const prevStars = save.starsByLevel[this.level.id] ?? 0;
    void persistSaveData({
      starsByLevel: { [this.level.id]: Math.max(prevStars, stars) },
      bestScore: Math.max(save.bestScore, this.score),
    });

    this.showLevelCompleteModal();
    this.syncWindowGameHandle();
  }

  private showLevelCompleteModal(): void {
    this.modalRoot.removeAll(true);
    const { width: w, height: h } = this.scale;
    const compact = h < 500 || w < 700;

    const dim = this.add.rectangle(w / 2, h / 2, w, h, 0x2c2118, 0.45);
    this.modalRoot.add(dim);

    const pw = Math.min(w - 32, compact ? 480 : 540);
    const ph = Math.min(h - 32, compact ? 330 : 410);
    const cx = w / 2;
    const cy = h / 2;

    const card = this.add.graphics();
    card.fillStyle(0xfffaf0, 0.98);
    card.lineStyle(4, 0x2ba8d9, 1);
    card.fillRoundedRect(cx - pw / 2, cy - ph / 2, pw, ph, 22);
    card.strokeRoundedRect(cx - pw / 2, cy - ph / 2, pw, ph, 22);
    this.modalRoot.add(card);

    const stars = this.computeStars();
    const starText = '★'.repeat(stars) + '☆'.repeat(3 - stars);

    this.modalRoot.add(
      this.add
        .text(cx, cy - ph / 2 + (compact ? 30 : 40), 'CARGO DELIVERED!', {
          fontFamily: '"Lilita One", sans-serif',
          fontSize: compact ? '26px' : '34px',
          color: '#2c4a66',
        })
        .setOrigin(0.5),
    );

    this.modalRoot.add(
      this.add
        .text(cx, cy - ph / 2 + (compact ? 68 : 88), starText, {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: compact ? '34px' : '44px',
          color: '#e09619',
        })
        .setOrigin(0.5),
    );

    this.modalRoot.add(
      this.add
        .text(
          cx,
          cy - ph / 2 + (compact ? 104 : 132),
          `Chemical Purity: ${stars}/3 Stars  •  Swaps: ${this.swapsUsed} (Par ≤ ${this.level.parSwaps3Star})  •  Score: ${this.score}`,
          {
            fontFamily: '"Varela Round", sans-serif',
            fontSize: compact ? '12px' : '14px',
            color: '#4b3626',
            align: 'center',
            wordWrap: { width: pw - 40 },
          },
        )
        .setOrigin(0.5),
    );

    // Chemistry takeaway box
    const tipY = cy + (compact ? 16 : 22);
    const tipBg = this.add.graphics();
    tipBg.fillStyle(0xe8f6fc, 0.9);
    tipBg.lineStyle(2, 0x7bc7e3, 1);
    tipBg.fillRoundedRect(cx - pw / 2 + 22, tipY - 40, pw - 44, compact ? 74 : 88, 12);
    tipBg.strokeRoundedRect(cx - pw / 2 + 22, tipY - 40, pw - 44, compact ? 74 : 88, 12);
    this.modalRoot.add(tipBg);

    this.modalRoot.add(
      this.add
        .text(cx, tipY - 3, this.level.chemistryTip, {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: compact ? '11px' : '13px',
          color: '#234a5e',
          align: 'center',
          wordWrap: { width: pw - 68 },
          lineSpacing: 3,
        })
        .setOrigin(0.5),
    );

    const hasNext = this.levelIndex < LEVELS.length - 1;
    const btnY = cy + ph / 2 - (compact ? 38 : 48);

    this.addModalButton(cx - (hasNext ? 95 : 80), btnY, 145, 44, 'Replay', 0xf2e6d0, '#4b3626', () => {
      this.scene.restart({ levelIndex: this.levelIndex, score: 0 });
    });

    if (hasNext) {
      this.addModalButton(cx + 95, btnY, 165, 44, 'Next Lab →', 0x2ba8d9, '#ffffff', () => {
        this.scene.restart({ levelIndex: this.levelIndex + 1, score: this.score });
      });
    } else {
      this.addModalButton(cx + 80, btnY, 145, 44, 'Title Menu', 0x2ba8d9, '#ffffff', () => {
        this.scene.start('TitleScene');
      });
    }

    this.modalRoot.setScrollFactor(0, 0, true);
  }

  private showGameOverModal(): void {
    this.modalRoot.removeAll(true);
    const { width: w, height: h } = this.scale;
    const compact = h < 500 || w < 700;

    this.modalRoot.add(this.add.rectangle(w / 2, h / 2, w, h, 0x2c2118, 0.5));

    const pw = Math.min(w - 32, 440);
    const ph = Math.min(h - 32, 270);
    const cx = w / 2;
    const cy = h / 2;

    const card = this.add.graphics();
    card.fillStyle(0xfffaf0, 0.98);
    card.lineStyle(4, 0xd95f36, 1);
    card.fillRoundedRect(cx - pw / 2, cy - ph / 2, pw, ph, 22);
    card.strokeRoundedRect(cx - pw / 2, cy - ph / 2, pw, ph, 22);
    this.modalRoot.add(card);

    this.modalRoot.add(
      this.add
        .text(cx, cy - 72, 'DROPLET EVAPORATED!', {
          fontFamily: '"Lilita One", sans-serif',
          fontSize: compact ? '26px' : '32px',
          color: '#b8421e',
        })
        .setOrigin(0.5),
    );

    this.modalRoot.add(
      this.add
        .text(
          cx,
          cy - 14,
          'Switch to [3] Hydrogen Bonding in heat vents and thermal surges to keep your droplet from boiling away!',
          {
            fontFamily: '"Varela Round", sans-serif',
            fontSize: '14px',
            color: '#4b3626',
            align: 'center',
            wordWrap: { width: pw - 48 },
          },
        )
        .setOrigin(0.5),
    );

    this.addModalButton(cx - 86, cy + 72, 150, 44, 'Try Again', 0x2ba8d9, '#ffffff', () => {
      this.scene.restart({ levelIndex: this.levelIndex, score: 0 });
    });
    this.addModalButton(cx + 86, cy + 72, 140, 44, 'Title Menu', 0xf2e6d0, '#4b3626', () => {
      this.scene.start('TitleScene');
    });

    this.modalRoot.setScrollFactor(0, 0, true);
  }

  private addModalButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    fillColor: number,
    textColor: string,
    onClick: () => void,
  ): void {
    const c = this.add.container(x, y);
    const g = this.add.graphics();
    g.fillStyle(fillColor, 1);
    g.lineStyle(2.5, 0x5a4332, 0.9);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
    const t = this.add
      .text(0, 0, label, {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '18px',
        color: textColor,
      })
      .setOrigin(0.5);
    const z = this.add
      .zone(0, 0, w, h)
      .setInteractive({ useHandCursor: true })
      .setScrollFactor(0)
      .on('pointerdown', () => {
        audio.playClick(this);
        onClick();
      });
    c.add([g, t, z]);
    this.modalRoot.add(c);
  }

  private syncWindowGameHandle(): void {
    window.game = {
      state: {
        screen: this.screenState,
        score: this.score,
        lives: this.lives,
        levelIndex: this.levelIndex,
        coating: this.coating,
        swapsUsed: this.swapsUsed,
        perfectSwaps: this.perfectSwaps,
        heat: Math.round(this.heat),
        frozen: this.frozen,
        enzymeTimer: Number(this.enzymeTimer.toFixed(2)),
        surgePhase: this.surgePhase,
        player: this.playerAnchor
          ? {
              x: Math.round(this.playerAnchor.x),
              y: Math.round(this.playerAnchor.y),
              vx: Math.round(this.playerBody.velocity.x),
              vy: Math.round(this.playerBody.velocity.y),
              grounded: this.playerBody.blocked.down,
            }
          : null,
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) {
          this.physics.world.step(1 / 60);
          this.stepSimulation(1 / 60);
        }
      },
      pause: () => this.scene.pause(),
      resume: () => this.scene.resume(),
      startLevel: (idx: number) => {
        this.scene.restart({ levelIndex: Phaser.Math.Clamp(idx, 0, LEVELS.length - 1), score: 0 });
      },
      setCoating: (c: CoatingType) => this.trySwapCoating(c),
    };
  }
}
