import Phaser from 'phaser';
import { getCachedProgress, isTouchPrimary } from '../platform';
import { updateWindowGameState } from '../main';

export class TitleScene extends Phaser.Scene {
  private skyTile!: Phaser.GameObjects.TileSprite;
  private cloudTile!: Phaser.GameObjects.TileSprite;
  private mountainTile!: Phaser.GameObjects.TileSprite;
  private heroBalloon!: Phaser.GameObjects.Image;
  private lanternGlow!: Phaser.GameObjects.Image;
  private burnerGlow!: Phaser.GameObjects.Image;

  private uiContainer!: Phaser.GameObjects.Container;
  private panelGfx!: Phaser.GameObjects.Graphics;
  private titleText!: Phaser.GameObjects.Text;
  private subtitleText!: Phaser.GameObjects.Text;
  private lawsText!: Phaser.GameObjects.Text;
  private controlsText!: Phaser.GameObjects.Text;
  private bestText!: Phaser.GameObjects.Text;
  private startBtn!: Phaser.GameObjects.Container;
  private startBtnGfx!: Phaser.GameObjects.Graphics;

  private elapsed = 0;
  private starting = false;
  private onResizeBound!: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'TitleScene' });
  }

  public create(): void {
    this.starting = false;
    this.elapsed = 0;

    // Live animated painted storybook alpine skyscape
    this.skyTile = this.add.tileSprite(0, 0, 1280, 720, 'sky_backdrop').setOrigin(0, 0);
    this.cloudTile = this.add.tileSprite(0, 0, 1280, 720, 'mid_clouds').setOrigin(0, 0).setAlpha(0.92);
    this.mountainTile = this.add.tileSprite(0, 0, 1280, 720, 'far_mountains').setOrigin(0, 0);

    // Hero hot-air balloon drifting gracefully in the foreground
    this.lanternGlow = this.add
      .image(0, 0, 'glow_dot')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0.75)
      .setScale(1.1);
    this.burnerGlow = this.add
      .image(0, 0, 'glow_dot')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0.35)
      .setScale(1.2);
    this.heroBalloon = this.add.image(0, 0, 'balloon').setOrigin(0.5, 0.5);

    // Diegetic parchment & gilded brass title crest
    this.uiContainer = this.add.container(0, 0).setDepth(20);
    this.panelGfx = this.add.graphics();
    this.uiContainer.add(this.panelGfx);

    this.titleText = this.add
      .text(0, -96, 'AERO THERMAL RALLY', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '42px',
        fontStyle: 'bold',
        color: '#fff4d4',
        stroke: '#321c0c',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    this.subtitleText = this.add
      .text(0, -48, 'Alpine Hot-Air Balloon Navigation & Gas Laws Sim', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '18px',
        color: '#f2d9a2',
        stroke: '#24140a',
        strokeThickness: 3,
      })
      .setOrigin(0.5);

    this.lawsText = this.add
      .text(
        0,
        -6,
        "Charles's Law (V₁/T₁ = V₂/T₂): Heat expands balloon volume for lift.\nGay-Lussac's Law (P₁/T₁ = P₂/T₂): Overheating spikes rigid tank pressure!",
        {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '15px',
          align: 'center',
          color: '#f9ebd0',
          lineSpacing: 5,
        }
      )
      .setOrigin(0.5);

    const touch = isTouchPrimary();
    const controlCopy = touch
      ? 'Hold BURN to climb  ·  VENT to cool tank  ·  ◀ ▶ to trim wind'
      : 'SPACE / W / UP: Pulse Burner  ·  S / DOWN: Vent Pressure  ·  A / D: Wind Trim';

    this.controlsText = this.add
      .text(0, 44, controlCopy, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        align: 'center',
        color: '#ffe29c',
      })
      .setOrigin(0.5);

    // Launch Rally primary CTA button
    this.startBtn = this.add.container(0, 98);
    this.startBtnGfx = this.add.graphics();
    this.drawStartButton(false);

    const startLabel = this.add
      .text(0, 0, 'LAUNCH RALLY', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#fff8e3',
        stroke: '#3a1707',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    this.startBtn.add([this.startBtnGfx, startLabel]);
    const btnHit = new Phaser.Geom.Rectangle(-130, -28, 260, 56);
    this.startBtn.setInteractive(btnHit, Phaser.Geom.Rectangle.Contains);
    this.startBtn.on('pointerover', () => this.drawStartButton(true));
    this.startBtn.on('pointerout', () => this.drawStartButton(false));
    this.startBtn.on('pointerdown', () => this.launchGame());

    const progress = getCachedProgress();
    const bestLine =
      progress.bestScore > 0
        ? `Best Score: ${progress.bestScore}${progress.bestTimeSec ? `  ·  Best Time: ${progress.bestTimeSec.toFixed(1)}s` : ''}`
        : '4,800m Alpine Course · Collect Valves & Fuel · Avoid Redline';

    this.bestText = this.add
      .text(0, 146, bestLine, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        color: '#e5d5b5',
      })
      .setOrigin(0.5);

    this.uiContainer.add([
      this.titleText,
      this.subtitleText,
      this.lawsText,
      this.controlsText,
      this.startBtn,
      this.bestText,
    ]);

    // Keyboard launch shortcuts
    this.input.keyboard?.on('keydown-SPACE', () => this.launchGame());
    this.input.keyboard?.on('keydown-ENTER', () => this.launchGame());

    this.onResizeBound = (size: Phaser.Structs.Size) => this.applyLayout(size.width, size.height);
    this.scale.on('resize', this.onResizeBound);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', this.onResizeBound);
    });

    this.applyLayout(this.scale.width, this.scale.height);

    updateWindowGameState({
      screen: 'title',
      score: 0,
      lives: 1,
      distanceM: 0,
      fuel: 100,
      tempEnvK: 350,
      volumeM3: 117,
      pressureKPa: 155,
      valveTier: 1,
      paused: false,
      player: { x: 180, y: 340, vx: 0, vy: 0 },
    });
  }

  private drawStartButton(hover: boolean): void {
    const g = this.startBtnGfx;
    g.clear();
    g.fillStyle(hover ? 0xc84b1a : 0x9e3612, 1);
    g.fillRoundedRect(-130, -28, 260, 56, 14);
    g.lineStyle(3, hover ? 0xffe89e : 0xe4b358, 1);
    g.strokeRoundedRect(-130, -28, 260, 56, 14);
  }

  private applyLayout(width: number, height: number): void {
    // Scale seamless 2048x1024 skyscape layers cleanly to viewport
    const skyScale = Math.max(height / 1024, width / 2048);
    this.skyTile.setSize(width, height).setTileScale(skyScale, skyScale);

    const cloudScale = Math.max(height / 1024, 0.45);
    this.cloudTile.setSize(width, height).setTileScale(cloudScale, cloudScale);

    const mtnScale = Math.max(height / 940, 0.48);
    this.mountainTile.setPosition(0, 34).setSize(width, height).setTileScale(mtnScale, mtnScale);

    const compact = height < 480 || width < 760;
    const uiScale = compact ? Math.min(0.76, (height - 28) / 340) : Math.min(1, (width - 40) / 720);
    const balloonScale = Math.min(0.62, (height * 0.48) / 512);
    this.heroBalloon.setScale(balloonScale);

    // Position balloon on left third and title plaque slightly right of center on wide screens
    const balloonX = compact ? width * 0.14 : width * 0.18;
    const balloonY = height * 0.48;
    this.heroBalloon.setPosition(balloonX, balloonY);

    const plaqueX = compact ? width * 0.56 : width * 0.56;
    const plaqueY = height * 0.5;
    this.uiContainer.setPosition(plaqueX, plaqueY).setScale(Math.max(0.58, uiScale));

    // Redraw storybook brass/mahogany title plaque
    const g = this.panelGfx;
    g.clear();
    g.fillStyle(0x23150c, 0.84);
    g.fillRoundedRect(-310, -140, 620, 314, 20);
    g.lineStyle(3, 0xdba952, 0.96);
    g.strokeRoundedRect(-310, -140, 620, 314, 20);
    g.lineStyle(1.5, 0x7a5123, 0.9);
    g.strokeRoundedRect(-300, -130, 600, 294, 15);
  }

  public launchGame(): void {
    if (this.starting) return;
    this.starting = true;
    this.scene.start('GameScene');
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.elapsed += dt;

    // Gentle storybook sky parallax drift
    this.skyTile.tilePositionX += 6 * dt;
    this.cloudTile.tilePositionX += 24 * dt;
    this.mountainTile.tilePositionX += 14 * dt;

    // Buoyant hero balloon bobbing + lantern flicker
    const baseY = this.scale.height * 0.48;
    const bobY = baseY + Math.sin(this.elapsed * 1.6) * 14;
    this.heroBalloon.y = bobY;
    this.heroBalloon.rotation = Math.sin(this.elapsed * 1.1) * 0.03;

    const s = this.heroBalloon.scaleY;
    this.lanternGlow.setPosition(this.heroBalloon.x + 56 * s, bobY + 195 * s);
    this.lanternGlow.setAlpha(0.55 + Math.sin(this.elapsed * 7.5) * 0.18);

    // Periodic warm burner pulse on title screen
    const pulse = Math.max(0, Math.sin(this.elapsed * 2.1 - 0.5));
    this.burnerGlow.setPosition(this.heroBalloon.x, bobY + 115 * s);
    this.burnerGlow.setAlpha(pulse * 0.65);
    this.burnerGlow.setScale(0.9 + pulse * 0.55);
  }
}
