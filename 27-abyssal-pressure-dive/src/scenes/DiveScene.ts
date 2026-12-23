import Phaser from 'phaser';
import { AudioManager } from '../audio';
import {
  createInitialSubState,
  FLOOR_Y,
  getSafeThresholds,
  getUpgradeCost,
  PX_PER_METER,
  stepSubmarinePhysics,
  SURFACE_Y,
  UPGRADE_SPECS,
  WORLD_WIDTH,
} from '../physics';
import { DEFAULT_SAVE, loadSaveData, registerAutoSave, saveProgress } from '../platform';
import { GameScreen, InputState, SaveData, SubPhysicsState, UpgradeLevels } from '../types';
import { GameUI } from '../ui';

interface MineralEntity {
  sprite: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Image;
  x: number;
  y: number;
  baseY: number;
  value: number;
  phase: number;
  collected: boolean;
}

interface ThermalVentEntity {
  sprite: Phaser.GameObjects.Image;
  x: number;
  baseY: number;
  plumeHeight: number;
  plumeHalfWidth: number;
  strength: number;
  phase: number;
}

interface BubbleParticle {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

const DOCK_X = 520;
const DOCK_Y = SURFACE_Y - 12;

export class DiveScene extends Phaser.Scene {
  private audio!: AudioManager;
  private ui!: GameUI;
  private saveData: SaveData = structuredClone(DEFAULT_SAVE);
  private unsubAutoSave: (() => void) | null = null;

  private screen: GameScreen = 'title';
  private paused = false;
  private sub!: SubPhysicsState;

  private score = 0;
  private cargoValue = 0;
  private bankedThisDive = 0;
  private mineralsCollected = 0;
  private maxDepthReached = 0;
  private timeSec = 0;
  private alarmTimer = 0;
  private damageFlashTimer = 0;
  private dockCooldown = 0;
  private bubbleSpawnTimer = 0;
  private ventBubbleTimer = 0;

  // World display objects
  private oceanBg!: Phaser.GameObjects.TileSprite;
  private reefParallax!: Phaser.GameObjects.TileSprite;
  private trenchFloor!: Phaser.GameObjects.TileSprite;
  private depthDarkness!: Phaser.GameObjects.Rectangle;
  private waterSurfaceGfx!: Phaser.GameObjects.Graphics;
  private depthRulerGfx!: Phaser.GameObjects.Graphics;
  private plumeGfx!: Phaser.GameObjects.Graphics;
  private bladderGfx!: Phaser.GameObjects.Graphics;
  private headlightGfx!: Phaser.GameObjects.Graphics;
  private dockSprite!: Phaser.GameObjects.Image;
  private dockBeaconGfx!: Phaser.GameObjects.Graphics;
  private subSprite!: Phaser.GameObjects.Image;

  private minerals: MineralEntity[] = [];
  private vents: ThermalVentEntity[] = [];
  private bubbles: BubbleParticle[] = [];
  private ambientSpecks: Array<{ img: Phaser.GameObjects.Image; speedY: number; phase: number }> = [];

  // Keyboard bindings
  private keys!: {
    w: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
    e: Phaser.Input.Keyboard.Key;
    q: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
    shift: Phaser.Input.Keyboard.Key;
  };

  private resizeHandler: ((gameSize: Phaser.Structs.Size) => void) | null = null;

  constructor() {
    super({ key: 'DiveScene' });
  }

  public preload(): void {
    this.load.image('ocean_bg', 'assets/backgrounds/ocean_bg.png');
    this.load.image('reef_parallax', 'assets/backgrounds/reef_parallax.png');
    this.load.image('trench_floor', 'assets/backgrounds/trench_floor.png');

    this.load.image('submarine', 'assets/sprites/submarine.png');
    this.load.image('mineral_cyan', 'assets/sprites/mineral_cyan.png');
    this.load.image('mineral_amber', 'assets/sprites/mineral_amber.png');
    this.load.image('mineral_violet', 'assets/sprites/mineral_violet.png');
    this.load.image('thermal_vent', 'assets/sprites/thermal_vent.png');
    this.load.image('dock_station', 'assets/sprites/dock_station.png');
  }

  public create(): void {
    // Reset singleton per-run collections & timers
    this.minerals = [];
    this.vents = [];
    this.bubbles = [];
    this.ambientSpecks = [];
    this.timeSec = 0;
    this.alarmTimer = 0;
    this.damageFlashTimer = 0;
    this.dockCooldown = 0;
    this.paused = false;

    this.createProceduralTextures();

    if (!this.audio) {
      this.audio = new AudioManager(false);
    }

    if (!this.ui) {
      this.ui = new GameUI({
        onStart: () => this.startDive(),
        onNextDive: () => this.startNextDive(),
        onRestart: () => this.restartDive(),
        onOpenShopFromGameOver: () => this.openShop(0),
        onBuyUpgrade: (id) => this.buyUpgrade(id),
        onToggleMute: () => {
          this.audio.unlock();
          const muted = this.audio.toggleMute();
          this.saveData.muted = muted;
          this.ui.setMutedLabel(muted);
          saveProgress(this.saveData);
        },
      });
    }

    // Hydrate saved state asynchronously without blocking title screen boot
    loadSaveData().then((loaded) => {
      this.saveData = loaded;
      this.audio.setMuted(loaded.muted);
      this.ui.setMutedLabel(loaded.muted);
    });

    if (this.unsubAutoSave) {
      this.unsubAutoSave();
    }
    this.unsubAutoSave = registerAutoSave(() => this.saveData);

    // Build underwater world
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, FLOOR_Y + 80);
    this.cameras.main.setBackgroundColor('#020a18');

    const vw = this.scale.width;
    const vh = this.scale.height;

    // 1. Far ocean backdrop (scrollFactor 0 + tilePosition parallax)
    this.oceanBg = this.add
      .tileSprite(0, 0, vw, vh, 'ocean_bg')
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(0);

    // 2. Midground bioluminescent reef parallax
    this.reefParallax = this.add
      .tileSprite(0, 0, vw, vh, 'reef_parallax')
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setAlpha(0.78)
      .setDepth(1);

    // 3. Depth darkness tint overlay (darkens smoothly as sub descends)
    this.depthDarkness = this.add
      .rectangle(0, 0, vw, vh, 0x010716, 0.08)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(2);

    // 4. Depth ruler lines & surface waves in world space
    this.depthRulerGfx = this.add.graphics().setDepth(3);
    this.drawDepthRulers();

    this.waterSurfaceGfx = this.add.graphics().setDepth(4);

    // 5. Trench floor rocky ridge along bottom
    this.trenchFloor = this.add
      .tileSprite(0, FLOOR_Y - 220, WORLD_WIDTH, 320, 'trench_floor')
      .setOrigin(0, 0)
      .setTileScale(0.55, 0.55)
      .setDepth(5);

    // 6. Thermal vents & plume graphics
    this.plumeGfx = this.add.graphics().setDepth(6);
    this.spawnThermalVents();

    // 7. Minerals
    this.spawnMinerals();

    // 8. Surface Research Dock Station
    this.dockBeaconGfx = this.add.graphics().setDepth(7);
    this.dockSprite = this.add
      .image(DOCK_X, DOCK_Y, 'dock_station')
      .setScale(0.58)
      .setOrigin(0.5, 0.5)
      .setDepth(8);

    this.add
      .text(DOCK_X, DOCK_Y - 82, 'RESEARCH DOCK · BANK & UPGRADE', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        color: '#6effc8',
        stroke: '#02121f',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(9);

    // 9. Submarine + Headlight + Flexing Internal Air Bladder
    this.headlightGfx = this.add.graphics().setDepth(9);
    this.subSprite = this.add
      .image(DOCK_X, SURFACE_Y + 95, 'submarine')
      .setScale(0.36)
      .setOrigin(0.5, 0.5)
      .setDepth(10);
    this.bladderGfx = this.add.graphics().setDepth(11);

    // 10. Ambient bioluminescent plankton specks
    for (let i = 0; i < 42; i++) {
      const sx = Phaser.Math.Between(60, WORLD_WIDTH - 60);
      const sy = Phaser.Math.Between(SURFACE_Y + 80, FLOOR_Y - 80);
      const tint = i % 3 === 0 ? 0x4ef2ff : i % 3 === 1 ? 0x5effb0 : 0xffb85c;
      const img = this.add
        .image(sx, sy, 'glow_dot')
        .setScale(Phaser.Math.FloatBetween(0.18, 0.45))
        .setTint(tint)
        .setAlpha(Phaser.Math.FloatBetween(0.25, 0.65))
        .setDepth(4);
      this.ambientSpecks.push({
        img,
        speedY: Phaser.Math.FloatBetween(-10, -24),
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
      });
    }

    // Initialize physics state
    this.sub = createInitialSubState(this.saveData.upgrades);
    this.syncSubSprite();

    // Camera follows submarine smoothly
    this.cameras.main.startFollow(this.subSprite, true, 0.1, 0.1);

    // Keyboard setup
    if (this.input.keyboard) {
      this.keys = {
        w: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        a: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        s: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        d: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        up: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
        down: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
        left: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
        right: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
        e: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E),
        q: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Q),
        space: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
        shift: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
      };
    }

    // Responsive layout helper
    this.applyLayout(vw, vh);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.applyLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = null;
      }
      if (this.unsubAutoSave) {
        this.unsubAutoSave();
        this.unsubAutoSave = null;
      }
    });

    // Enable Start CTA now that scene is fully ready
    this.ui.setScreen('title');
    this.ui.setReady();
    this.registerWindowHandle();
  }

  private createProceduralTextures(): void {
    if (!this.textures.exists('glow_dot')) {
      const c = this.textures.createCanvas('glow_dot', 32, 32);
      if (c) {
        const ctx = c.getContext();
        const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
        grad.addColorStop(0, 'rgba(255,255,255,1)');
        grad.addColorStop(0.45, 'rgba(180,245,255,0.65)');
        grad.addColorStop(1, 'rgba(56,232,255,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 32, 32);
        c.refresh();
      }
    }

    if (!this.textures.exists('bubble_ring')) {
      const c = this.textures.createCanvas('bubble_ring', 24, 24);
      if (c) {
        const ctx = c.getContext();
        ctx.strokeStyle = 'rgba(190, 248, 255, 0.9)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(12, 12, 9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
        ctx.beginPath();
        ctx.arc(9, 8, 2.5, 0, Math.PI * 2);
        ctx.fill();
        c.refresh();
      }
    }
  }

  private applyLayout(w: number, h: number): void {
    if (!this.oceanBg || !this.reefParallax || !this.depthDarkness) return;
    // Zoom slightly out on compact mobile screens so player sees enough trench ahead
    const zoom = w < 700 || h < 440 ? 0.76 : w < 960 ? 0.88 : 1.0;
    this.cameras.main.setZoom(zoom);

    const coverW = Math.ceil(w / zoom) + 16;
    const coverH = Math.ceil(h / zoom) + 16;
    const offX = Math.floor((w - coverW) / 2);
    const offY = Math.floor((h - coverH) / 2);

    this.oceanBg.setPosition(offX, offY).setSize(coverW, coverH);
    const bgScale = Math.max(coverW / 2048, coverH / 1024);
    this.oceanBg.setTileScale(bgScale, bgScale);

    this.reefParallax.setPosition(offX, offY).setSize(coverW, coverH);
    const reefScale = Math.max(0.55, coverH / 1024);
    this.reefParallax.setTileScale(reefScale, reefScale);

    this.depthDarkness.setPosition(offX, offY).setSize(coverW, coverH);
  }

  private drawDepthRulers(): void {
    const g = this.depthRulerGfx;
    g.clear();
    for (let m = 10; m <= 95; m += 10) {
      const y = SURFACE_Y + m * PX_PER_METER;
      const p = (1 + m / 10).toFixed(1);
      g.lineStyle(1, 0x38e8ff, 0.14);
      for (let x = 80; x < WORLD_WIDTH - 80; x += 48) {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + 22, y);
        g.strokePath();
      }
      // Periodic depth labels across trench width
      for (let x = 280; x < WORLD_WIDTH; x += 820) {
        this.add
          .text(x, y - 16, `${m}m · ${p} atm`, {
            fontFamily: 'SpaceMono, monospace',
            fontSize: '12px',
            color: '#6ad8ee',
          })
          .setAlpha(0.48)
          .setDepth(3);
      }
    }
  }

  private spawnThermalVents(): void {
    const ventConfigs = [
      { x: 960, plumeHeight: 480, strength: 1.0 },
      { x: 1620, plumeHeight: 560, strength: 1.15 },
      { x: 2240, plumeHeight: 520, strength: 1.08 },
      { x: 2880, plumeHeight: 610, strength: 1.2 },
      { x: 3300, plumeHeight: 540, strength: 1.12 },
    ];

    for (const cfg of ventConfigs) {
      const sprite = this.add
        .image(cfg.x, FLOOR_Y - 120, 'thermal_vent')
        .setScale(0.6)
        .setOrigin(0.5, 0.5)
        .setDepth(7);

      this.vents.push({
        sprite,
        x: cfg.x,
        baseY: FLOOR_Y - 210,
        plumeHeight: cfg.plumeHeight,
        plumeHalfWidth: 56,
        strength: cfg.strength,
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
      });
    }
  }

  private spawnMinerals(): void {
    // Destroy any existing mineral sprites cleanly
    for (const m of this.minerals) {
      m.sprite.destroy();
      m.glow.destroy();
    }
    this.minerals = [];

    // Deterministic-feel curated + varied layout across 3 depth tiers
    const placements: Array<{ x: number; depthM: number; tier: 'cyan' | 'amber' | 'violet' }> = [
      // Shallow / Mid Cyan Quartz (25 cr)
      { x: 740, depthM: 18, tier: 'cyan' },
      { x: 1120, depthM: 25, tier: 'cyan' },
      { x: 1460, depthM: 22, tier: 'cyan' },
      { x: 1920, depthM: 32, tier: 'cyan' },
      { x: 2480, depthM: 28, tier: 'cyan' },
      { x: 3060, depthM: 35, tier: 'cyan' },
      { x: 420, depthM: 38, tier: 'cyan' },
      // Deep Amber Hydrothermal (60 cr)
      { x: 640, depthM: 52, tier: 'amber' },
      { x: 1220, depthM: 58, tier: 'amber' },
      { x: 1780, depthM: 54, tier: 'amber' },
      { x: 2120, depthM: 66, tier: 'amber' },
      { x: 2660, depthM: 60, tier: 'amber' },
      { x: 3180, depthM: 68, tier: 'amber' },
      { x: 860, depthM: 70, tier: 'amber' },
      // Abyssal Violet Crystals near trench floor (125 cr)
      { x: 520, depthM: 88, tier: 'violet' },
      { x: 1320, depthM: 92, tier: 'violet' },
      { x: 1960, depthM: 94, tier: 'violet' },
      { x: 2540, depthM: 91, tier: 'violet' },
      { x: 3080, depthM: 95, tier: 'violet' },
      { x: 3420, depthM: 90, tier: 'violet' },
    ];

    for (const p of placements) {
      const x = p.x + Phaser.Math.Between(-35, 35);
      const y = SURFACE_Y + p.depthM * PX_PER_METER;
      const key =
        p.tier === 'cyan'
          ? 'mineral_cyan'
          : p.tier === 'amber'
            ? 'mineral_amber'
            : 'mineral_violet';
      const value = p.tier === 'cyan' ? 25 : p.tier === 'amber' ? 60 : 125;
      const glowTint =
        p.tier === 'cyan' ? 0x38e8ff : p.tier === 'amber' ? 0xffbb38 : 0xe85eff;
      const scale = p.tier === 'violet' ? 0.3 : 0.26;

      const glow = this.add
        .image(x, y, 'glow_dot')
        .setScale(2.6)
        .setTint(glowTint)
        .setAlpha(0.38)
        .setDepth(7);

      const sprite = this.add
        .image(x, y, key)
        .setScale(scale)
        .setOrigin(0.5, 0.5)
        .setDepth(8);

      this.minerals.push({
        sprite,
        glow,
        x,
        y,
        baseY: y,
        value,
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
        collected: false,
      });
    }
  }

  public startDive(): void {
    this.audio.unlock();
    this.audio.play('click', 0.5, 50);
    this.cargoValue = 0;
    this.bankedThisDive = 0;
    this.sub = createInitialSubState(this.saveData.upgrades);
    this.dockCooldown = 2.0;
    this.screen = 'playing';
    this.ui.setScreen('playing');
    this.syncSubSprite();
    this.syncWindowState();
  }

  private startNextDive(): void {
    this.audio.unlock();
    this.audio.play('click', 0.5, 50);
    this.saveData.round += 1;
    saveProgress(this.saveData);
    this.spawnMinerals();
    this.startDive();
  }

  public restartDive(): void {
    this.audio.unlock();
    this.audio.play('click', 0.5, 50);
    this.score = 0;
    this.mineralsCollected = 0;
    this.maxDepthReached = 0;
    this.spawnMinerals();
    this.startDive();
  }

  public openShop(bankedAmount = 0): void {
    this.bankedThisDive = bankedAmount;
    this.screen = 'shop';
    this.ui.renderShop(
      this.bankedThisDive,
      this.saveData.credits,
      this.saveData.highScore,
      this.saveData.upgrades
    );
    this.ui.setScreen('shop');
    this.syncWindowState();
  }

  private buyUpgrade(id: keyof UpgradeLevels): void {
    this.audio.unlock();
    const spec = UPGRADE_SPECS.find((s) => s.id === id);
    if (!spec) return;
    const lvl = this.saveData.upgrades[id];
    if (lvl >= spec.maxLevel) return;
    const cost = getUpgradeCost(spec, lvl);
    if (this.saveData.credits < cost) return;

    this.saveData.credits -= cost;
    this.saveData.upgrades[id] = lvl + 1;
    saveProgress(this.saveData);
    this.audio.play('dock', 0.55, 60);
    this.ui.renderShop(
      this.bankedThisDive,
      this.saveData.credits,
      this.saveData.highScore,
      this.saveData.upgrades
    );
    this.syncWindowState();
  }

  private triggerGameOver(reason: 'oxygen' | 'crush' | 'rupture'): void {
    this.screen = 'gameover';
    this.audio.play('hull_hit', 0.7, 100);
    if (this.score > this.saveData.highScore) {
      this.saveData.highScore = this.score;
      saveProgress(this.saveData);
    }
    this.ui.renderGameOver(
      reason,
      this.score,
      this.saveData.highScore,
      this.maxDepthReached,
      this.mineralsCollected
    );
    this.ui.setScreen('gameover');
    this.syncWindowState();
  }

  private pollInput(): InputState {
    const t = this.ui.touchInput;
    const k = this.keys;
    let left = t.left || Boolean(k?.a.isDown || k?.left.isDown);
    let right = t.right || Boolean(k?.d.isDown || k?.right.isDown);
    let up = t.up || Boolean(k?.w.isDown || k?.up.isDown);
    let down = t.down || Boolean(k?.s.isDown || k?.down.isDown);
    let pump = t.pump || Boolean(k?.e.isDown || k?.space.isDown);
    let vent = t.vent || Boolean(k?.q.isDown || k?.shift.isDown);

    // Hardware gamepad support
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads[0];
    if (pad) {
      const ax0 = pad.axes[0] ?? 0;
      const ax1 = pad.axes[1] ?? 0;
      if (ax0 < -0.25 || pad.buttons[14]?.pressed) left = true;
      if (ax0 > 0.25 || pad.buttons[15]?.pressed) right = true;
      if (ax1 < -0.25 || pad.buttons[12]?.pressed) up = true;
      if (ax1 > 0.25 || pad.buttons[13]?.pressed) down = true;
      // A / RT = Pump, B / LT = Vent
      if (pad.buttons[0]?.pressed || pad.buttons[7]?.pressed) pump = true;
      if (pad.buttons[1]?.pressed || pad.buttons[6]?.pressed) vent = true;
    }

    return { left, right, up, down, pump, vent };
  }

  public update(_time: number, delta: number): void {
    if (this.paused) return;
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.timeSec += dt;

    // Gentle idle underwater drift on title/shop/gameover screens so world feels alive
    if (this.screen !== 'playing') {
      this.sub.x = DOCK_X + Math.sin(this.timeSec * 0.45) * 40;
      this.sub.y = SURFACE_Y + 125 + Math.sin(this.timeSec * 1.1) * 14;
      this.sub.facingRight = Math.cos(this.timeSec * 0.45) >= 0;
      this.syncSubSprite();
      this.renderWorldEffects(dt);
      this.syncWindowState();
      return;
    }

    if (this.dockCooldown > 0) {
      this.dockCooldown = Math.max(0, this.dockCooldown - dt);
    }

    const input = this.pollInput();

    // Check if submarine is inside any thermal vent plume
    let inPlume = false;
    let maxPlumeStrength = 0;
    for (const v of this.vents) {
      const dx = Math.abs(this.sub.x - v.x);
      const dy = v.baseY - this.sub.y; // positive when above vent nozzle
      if (dx < v.plumeHalfWidth && dy > -20 && dy < v.plumeHeight) {
        inPlume = true;
        const heightFalloff = 1 - Math.max(0, dy) / v.plumeHeight;
        maxPlumeStrength = Math.max(maxPlumeStrength, v.strength * (0.55 + 0.45 * heightFalloff));
      }
    }

    const stepRes = stepSubmarinePhysics(
      this.sub,
      input,
      this.saveData.upgrades,
      dt,
      inPlume,
      maxPlumeStrength
    );

    if (this.sub.depthMeters > this.maxDepthReached) {
      this.maxDepthReached = this.sub.depthMeters;
    }

    // Audio feedback for pump, vent, plume, warnings, and hull damage
    if (this.sub.pumping) {
      this.audio.play('pump', 0.34, 190);
    } else if (this.sub.venting) {
      this.audio.play('vent', 0.38, 175);
    }

    if (inPlume) {
      this.audio.play('vent_plume', 0.38, 360);
      this.cameras.main.shake(90, 0.0025);
    }

    // Rhythmic high-pitched warning alarm beeps when pressure nears/exceeds limit
    if (this.sub.zone === 'crush' || this.sub.zone === 'rupture') {
      this.alarmTimer -= dt;
      if (this.alarmTimer <= 0) {
        this.audio.play('alarm', 0.55, 120);
        this.alarmTimer = 0.34;
      }
    } else if (this.sub.zone === 'low_warn' || this.sub.zone === 'high_warn') {
      this.alarmTimer -= dt;
      if (this.alarmTimer <= 0) {
        this.audio.play('alarm', 0.32, 220);
        this.alarmTimer = 0.68;
      }
    } else {
      this.alarmTimer = 0;
    }

    if (stepRes.hullDamaged) {
      this.damageFlashTimer = 0.14;
      this.audio.play('hull_hit', 0.48, 420);
      this.cameras.main.shake(110, 0.004);
    }

    if (this.damageFlashTimer > 0) {
      this.damageFlashTimer = Math.max(0, this.damageFlashTimer - dt);
      if (this.damageFlashTimer > 0) {
        this.subSprite.setTint(0xff5263).setTintMode(Phaser.TintModes.FILL);
      } else {
        this.subSprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
      }
    }

    // Spawn venting / thruster bubbles
    this.bubbleSpawnTimer -= dt;
    if (this.bubbleSpawnTimer <= 0) {
      if (this.sub.venting) {
        this.spawnBubble(this.sub.x, this.sub.y + 18, Phaser.Math.FloatBetween(-26, 26), -110);
        this.spawnBubble(this.sub.x + Phaser.Math.Between(-14, 14), this.sub.y + 16, Phaser.Math.FloatBetween(-20, 20), -95);
        this.bubbleSpawnTimer = 0.045;
      } else if (input.left || input.right || input.up || input.down) {
        const dir = this.sub.facingRight ? -1 : 1;
        this.spawnBubble(this.sub.x + dir * 74, this.sub.y + 4, dir * 35, -45);
        this.bubbleSpawnTimer = 0.09;
      }
    }

    // Collect minerals
    for (const m of this.minerals) {
      if (m.collected) continue;
      const dx = this.sub.x - m.x;
      const dy = this.sub.y - m.y;
      if (dx * dx + dy * dy < 68 * 68) {
        m.collected = true;
        m.sprite.setVisible(false);
        m.glow.setVisible(false);
        this.cargoValue += m.value;
        this.score += m.value;
        this.mineralsCollected += 1;
        this.audio.play('mineral', 0.6, 50);
        this.spawnFloatingText(m.x, m.y - 18, `+${m.value} ◆`, '#ffe066');
        for (let i = 0; i < 6; i++) {
          this.spawnBubble(
            m.x + Phaser.Math.Between(-16, 16),
            m.y + Phaser.Math.Between(-16, 16),
            Phaser.Math.FloatBetween(-45, 45),
            Phaser.Math.FloatBetween(-90, -35)
          );
        }
      }
    }

    // Check docking at Surface Research Vessel
    const distToDock = Phaser.Math.Distance.Between(this.sub.x, this.sub.y, DOCK_X, DOCK_Y + 62);
    const nearDock = distToDock < 118;
    if (nearDock && this.dockCooldown <= 0 && this.cargoValue > 0) {
      const banked = this.cargoValue;
      this.saveData.credits += banked;
      this.cargoValue = 0;
      if (this.score > this.saveData.highScore) {
        this.saveData.highScore = this.score;
      }
      saveProgress(this.saveData);
      this.audio.play('dock', 0.65, 100);
      this.openShop(banked);
      return;
    }

    // Check fail states
    if (this.sub.hull <= 0) {
      this.triggerGameOver(stepRes.damageReason ?? (this.sub.volumeLiters < 100 ? 'crush' : 'rupture'));
      return;
    }
    if (this.sub.oxygen <= 0) {
      this.triggerGameOver('oxygen');
      return;
    }

    this.syncSubSprite();
    this.renderWorldEffects(dt);
    this.ui.updateHud(
      this.sub,
      this.saveData.upgrades,
      this.cargoValue,
      this.saveData.credits,
      this.saveData.round,
      nearDock,
      this.timeSec
    );
    this.syncWindowState();
  }

  private syncSubSprite(): void {
    this.subSprite.setPosition(this.sub.x, this.sub.y);
    this.subSprite.setFlipX(!this.sub.facingRight);
    // Subtle pitch tilt based on vertical velocity
    const tilt = Phaser.Math.Clamp(this.sub.vy * 0.00055, -0.18, 0.18);
    this.subSprite.setRotation(this.sub.facingRight ? tilt : -tilt);
  }

  private renderWorldEffects(dt: number): void {
    const cam = this.cameras.main;

    // Parallax scrolling
    this.oceanBg.tilePositionX = cam.scrollX * 0.14;
    this.oceanBg.tilePositionY = cam.scrollY * 0.08;
    this.reefParallax.tilePositionX = cam.scrollX * 0.36;
    this.reefParallax.tilePositionY = Math.max(0, (cam.scrollY - 300) * 0.18);

    // Depth darkness shading (bright teal near surface -> dark indigo in abyss)
    const depthRatio = Phaser.Math.Clamp(this.sub.depthMeters / 100, 0, 1);
    this.depthDarkness.setAlpha(0.05 + depthRatio * 0.56);

    // Surface water wave ribbon
    this.waterSurfaceGfx.clear();
    this.waterSurfaceGfx.fillStyle(0x4ef2ff, 0.22);
    this.waterSurfaceGfx.fillRect(0, SURFACE_Y - 12, WORLD_WIDTH, 10);
    this.waterSurfaceGfx.lineStyle(3, 0x9cf7ff, 0.72);
    this.waterSurfaceGfx.beginPath();
    for (let x = 0; x <= WORLD_WIDTH; x += 60) {
      const wy = SURFACE_Y - 10 + Math.sin(x * 0.015 + this.timeSec * 2.4) * 4;
      if (x === 0) this.waterSurfaceGfx.moveTo(x, wy);
      else this.waterSurfaceGfx.lineTo(x, wy);
    }
    this.waterSurfaceGfx.strokePath();

    // Dock glowing bay beacon
    this.dockBeaconGfx.clear();
    const beaconPulse = 0.22 + 0.12 * Math.sin(this.timeSec * 3.5);
    this.dockBeaconGfx.fillStyle(0x38f2a2, beaconPulse);
    this.dockBeaconGfx.fillTriangle(
      DOCK_X - 42,
      DOCK_Y + 34,
      DOCK_X + 42,
      DOCK_Y + 34,
      DOCK_X + 86,
      DOCK_Y + 135
    );
    this.dockBeaconGfx.fillTriangle(
      DOCK_X - 42,
      DOCK_Y + 34,
      DOCK_X + 86,
      DOCK_Y + 135,
      DOCK_X - 86,
      DOCK_Y + 135
    );

    // Thermal vent plumes (animated rising heat shimmer columns + bubbles)
    this.plumeGfx.clear();
    this.ventBubbleTimer -= dt;
    for (const v of this.vents) {
      const topY = v.baseY - v.plumeHeight;
      const sway = Math.sin(this.timeSec * 3.2 + v.phase) * 14;
      // Outer warm current glow
      this.plumeGfx.fillStyle(0xff6b2b, 0.12);
      this.plumeGfx.fillTriangle(
        v.x - 16,
        v.baseY,
        v.x + 16,
        v.baseY,
        v.x + v.plumeHalfWidth + sway,
        topY
      );
      this.plumeGfx.fillTriangle(
        v.x - 16,
        v.baseY,
        v.x + v.plumeHalfWidth + sway,
        topY,
        v.x - v.plumeHalfWidth + sway,
        topY
      );
      // Inner rising hydrothermal ribbons
      for (let i = 0; i < 4; i++) {
        const prog = ((this.timeSec * 0.9 + i * 0.25 + v.phase) % 1);
        const ry = v.baseY - prog * v.plumeHeight;
        const rw = 14 + prog * 36;
        const rx = v.x + Math.sin(prog * 8 + this.timeSec * 4 + v.phase) * 10;
        this.plumeGfx.lineStyle(3, 0xffa64d, (1 - prog) * 0.55);
        this.plumeGfx.strokeEllipse(rx, ry, rw * 1.5, 14);
      }

      if (this.ventBubbleTimer <= 0 && Math.abs(v.x - this.sub.x) < 1100) {
        this.spawnBubble(
          v.x + Phaser.Math.Between(-16, 16),
          v.baseY - 12,
          Phaser.Math.FloatBetween(-18, 18),
          Phaser.Math.FloatBetween(-210, -145)
        );
      }
    }
    if (this.ventBubbleTimer <= 0) {
      this.ventBubbleTimer = 0.14;
    }

    // Submarine volumetric headlight beam (layered soft cones)
    this.headlightGfx.clear();
    const dir = this.sub.facingRight ? 1 : -1;
    const noseX = this.sub.x + dir * 70;
    const noseY = this.sub.y + 4;
    const baseAlpha = 0.05 + depthRatio * 0.09;
    this.headlightGfx.fillStyle(0xfff1a8, baseAlpha * 0.55);
    this.headlightGfx.fillTriangle(
      noseX,
      noseY - 6,
      noseX + dir * 340,
      noseY - 102,
      noseX + dir * 340,
      noseY + 106
    );
    this.headlightGfx.fillStyle(0xfff6c2, baseAlpha * 0.85);
    this.headlightGfx.fillTriangle(
      noseX,
      noseY - 5,
      noseX + dir * 240,
      noseY - 58,
      noseX + dir * 240,
      noseY + 62
    );
    this.headlightGfx.fillStyle(0xffffff, baseAlpha * 0.95);
    this.headlightGfx.fillTriangle(
      noseX,
      noseY - 3,
      noseX + dir * 130,
      noseY - 24,
      noseX + dir * 130,
      noseY + 28
    );

    // Visible FLEXING INTERNAL AIR BLADDER right inside the submarine's lower window!
    this.drawFlexingBladder();

    // Mineral gentle bob & pulse
    for (const m of this.minerals) {
      if (m.collected) continue;
      const bob = Math.sin(this.timeSec * 2.4 + m.phase) * 4;
      m.y = m.baseY + bob;
      m.sprite.y = m.y;
      m.glow.y = m.y;
      m.glow.setAlpha(0.28 + 0.16 * Math.sin(this.timeSec * 3.4 + m.phase));
    }

    // Ambient bioluminescent plankton drift
    for (const sp of this.ambientSpecks) {
      sp.img.y += sp.speedY * dt;
      sp.img.x += Math.sin(this.timeSec * 1.2 + sp.phase) * 8 * dt;
      if (sp.img.y < SURFACE_Y + 30) {
        sp.img.y = FLOOR_Y - 60;
      }
    }

    // Update bubbles
    for (let i = this.bubbles.length - 1; i >= 0; i--) {
      const b = this.bubbles[i];
      b.life += dt;
      if (b.life >= b.maxLife || b.sprite.y < SURFACE_Y) {
        b.sprite.destroy();
        this.bubbles.splice(i, 1);
        continue;
      }
      b.sprite.x += b.vx * dt + Math.sin(b.life * 8) * 14 * dt;
      b.sprite.y += b.vy * dt;
      b.sprite.setAlpha(1 - b.life / b.maxLife);
    }
  }

  private drawFlexingBladder(): void {
    const g = this.bladderGfx;
    g.clear();

    const dir = this.sub.facingRight ? 1 : -1;
    // Lower window chamber position on the yellow submarine hull
    const cx = this.sub.x - dir * 10;
    const cy = this.sub.y + 22;

    // Volume ratio: 100 L = 1.0; clamp visual flex between 0.32 (crushed) and 1.75 (bulging!)
    const volRatio = Phaser.Math.Clamp(this.sub.volumeLiters / 100, 0.32, 1.75);
    const breath = Math.sin(this.timeSec * (this.sub.zone === 'safe' ? 3 : 11)) * 1.4;
    const bw = 54 * (0.72 + 0.28 * volRatio);
    const bh = Math.max(8, 16 * volRatio + breath);

    const thresholds = getSafeThresholds(this.saveData.upgrades.hull);
    let fillColor = 0x38e8ff;
    let strokeColor = 0xc8fbff;
    if (this.sub.volumeLiters < thresholds.crush || this.sub.volumeLiters > thresholds.rupture) {
      fillColor = 0xff3b52;
      strokeColor = 0xffd0d6;
    } else if (this.sub.volumeLiters < thresholds.lowWarn || this.sub.volumeLiters > thresholds.highWarn) {
      fillColor = 0xffae2b;
      strokeColor = 0xfff0c2;
    }

    // Outer glow aura when over-expanding or pumping
    if (volRatio > 1.25 || this.sub.pumping) {
      g.fillStyle(fillColor, 0.24);
      g.fillRoundedRect(cx - bw / 2 - 4, cy - bh / 2 - 4, bw + 8, bh + 8, (bh + 8) * 0.45);
    }

    // Flexing bladder membrane
    g.fillStyle(fillColor, 0.85);
    g.fillRoundedRect(cx - bw / 2, cy - bh / 2, bw, bh, bh * 0.45);
    g.lineStyle(2, strokeColor, 0.95);
    g.strokeRoundedRect(cx - bw / 2, cy - bh / 2, bw, bh, bh * 0.45);

    // Internal highlight stripe
    g.fillStyle(0xffffff, 0.45);
    g.fillRoundedRect(cx - bw * 0.34, cy - bh * 0.26, bw * 0.68, Math.max(2, bh * 0.2), 2);
  }

  private spawnBubble(x: number, y: number, vx: number, vy: number): void {
    if (this.bubbles.length > 75) return;
    const sprite = this.add
      .image(x, y, 'bubble_ring')
      .setScale(Phaser.Math.FloatBetween(0.32, 0.72))
      .setDepth(12);
    this.bubbles.push({
      sprite,
      vx,
      vy,
      life: 0,
      maxLife: Phaser.Math.FloatBetween(0.7, 1.4),
    });
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string): void {
    const label = this.add
      .text(x, y, text, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '18px',
        color,
        stroke: '#031222',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(15);

    this.tweens.add({
      targets: label,
      y: y - 48,
      alpha: 0,
      duration: 850,
      ease: 'Cubic.easeOut',
      onComplete: () => label.destroy(),
    });
  }

  private registerWindowHandle(): void {
    window.game = {
      state: {
        screen: this.screen,
        score: this.score,
        lives: 1,
        round: this.saveData.round,
        credits: this.saveData.credits,
        cargoValue: this.cargoValue,
        mineralsCollected: this.mineralsCollected,
        maxDepth: this.maxDepthReached,
        player: {
          x: this.sub.x,
          y: this.sub.y,
          depthMeters: this.sub.depthMeters,
          pressureAtm: this.sub.pressureAtm,
          volumeLiters: this.sub.volumeLiters,
          gasAmount: this.sub.gasAmount,
          hull: this.sub.hull,
          oxygen: this.sub.oxygen,
          zone: this.sub.zone,
          inThermalPlume: this.sub.inThermalPlume,
        },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(stepDt);
        }
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      startDive: () => this.startDive(),
      openShop: () => this.openShop(this.cargoValue),
      restart: () => this.restartDive(),
    };
  }

  private syncWindowState(): void {
    if (!window.game) return;
    const s = window.game.state;
    s.screen = this.screen;
    s.score = this.score;
    s.lives = this.sub.hull > 0 ? 1 : 0;
    s.round = this.saveData.round;
    s.credits = this.saveData.credits;
    s.cargoValue = this.cargoValue;
    s.mineralsCollected = this.mineralsCollected;
    s.maxDepth = Math.round(this.maxDepthReached * 10) / 10;
    s.player.x = Math.round(this.sub.x);
    s.player.y = Math.round(this.sub.y);
    s.player.depthMeters = Math.round(this.sub.depthMeters * 10) / 10;
    s.player.pressureAtm = Math.round(this.sub.pressureAtm * 100) / 100;
    s.player.volumeLiters = Math.round(this.sub.volumeLiters * 10) / 10;
    s.player.gasAmount = Math.round(this.sub.gasAmount * 10) / 10;
    s.player.hull = Math.round(this.sub.hull * 10) / 10;
    s.player.oxygen = Math.round(this.sub.oxygen * 10) / 10;
    s.player.zone = this.sub.zone;
    s.player.inThermalPlume = this.sub.inThermalPlume;
  }
}
