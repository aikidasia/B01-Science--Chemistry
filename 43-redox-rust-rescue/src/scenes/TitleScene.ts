import Phaser from 'phaser';
import { DECK_Y, PIER_X, WATER_Y, WORLD_HEIGHT, WORLD_WIDTH } from '../config';
import { isCoarsePointer, setTouchGamepad } from '../platform';
import { audioManager } from '../audio';
import { AnimMeta, SaveRecord } from '../types';

export class TitleScene extends Phaser.Scene {
  private worldContainer!: Phaser.GameObjects.Container;
  private skyTile!: Phaser.GameObjects.TileSprite;
  private oceanTile!: Phaser.GameObjects.TileSprite;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private uiContainer!: Phaser.GameObjects.Container;
  private uiCam!: Phaser.Cameras.Scene2D.Camera;
  private elapsed = 0;
  private starting = false;

  constructor() {
    super({ key: 'TitleScene' });
  }

  init(): void {
    this.starting = false;
    this.elapsed = 0;
  }

  create(): void {
    setTouchGamepad(false);
    this.cameras.main.setBackgroundColor('#0b141c');

    this.worldContainer = this.add.container(0, 0);

    // Full-coverage stormy coastal sky
    this.skyTile = this.add
      .tileSprite(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, WORLD_WIDTH + 1200, WORLD_HEIGHT + 400, 'sky_storm');
    this.worldContainer.add(this.skyTile);

    // Bridge piers
    for (const px of PIER_X) {
      const pier = this.add.image(px, 395, 'pier_column').setDisplaySize(136, 326);
      this.worldContainer.add(pier);
    }

    // Bridge deck spans
    for (let x = 160; x < WORLD_WIDTH + 160; x += 380) {
      const span = this.add.image(x, DECK_Y + 34, 'girder_span').setDisplaySize(390, 96);
      this.worldContainer.add(span);
    }

    // Animated engineer standing on bridge deck
    const hasIdleAnim = this.anims.exists('engineer_idle');
    const idleMeta = this.cache.json.get('engineer_idle__anims') as AnimMeta | undefined;
    const eng = hasIdleAnim
      ? this.add.sprite(700, DECK_Y + 2, 'engineer_idle__f000')
      : this.add.sprite(700, DECK_Y + 2, 'engineer_fallback');
    if (hasIdleAnim) {
      const origin = idleMeta?.origin ?? [0.5, 0.96];
      eng.setOrigin(origin[0], origin[1]);
      eng.play('engineer_idle');
    } else {
      eng.setOrigin(0.5, 1.0);
    }
    this.worldContainer.add(eng);

    // Foreground ocean waves lapping at the pier footings
    this.oceanTile = this.add
      .tileSprite(WORLD_WIDTH / 2, WATER_Y - 10, WORLD_WIDTH + 1200, 420, 'ocean_waves')
      .setTileScale(0.5, 0.42)
      .setAlpha(0.95);
    this.worldContainer.add(this.oceanTile);

    this.fxGfx = this.add.graphics();
    this.worldContainer.add(this.fxGfx);

    // Dedicated 1:1 UI camera so title UI never zooms or clips on any viewport
    this.uiContainer = this.add.container(0, 0).setDepth(50);
    this.uiCam = this.cameras.add(0, 0, this.scale.width, this.scale.height);
    this.cameras.main.ignore(this.uiContainer);
    this.uiCam.ignore(this.worldContainer);

    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    this.applyResponsiveLayout(this.scale.width, this.scale.height);
    const onResize = (size: Phaser.Structs.Size) => {
      this.applyResponsiveLayout(size.width, size.height);
    };
    this.scale.on('resize', onResize);

    const onKey = (ev: KeyboardEvent) => {
      if (ev.code === 'Enter' || ev.code === 'Space') {
        this.launchGame();
      }
    };
    window.addEventListener('keydown', onKey);

    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      window.removeEventListener('keydown', onKey);
    });

    const rec = (this.registry.get('records') as SaveRecord | undefined) ?? {
      highScore: 0,
      bestWave: 1,
    };
    window.game = {
      state: {
        screen: 'title',
        score: 0,
        credits: 0,
        highScore: rec.highScore,
        wave: 1,
        maxWaves: 5,
        waveTimeLeft: 36,
        integrity: 100,
        lives: 1,
        radarLevel: 1,
        sonarCooldown: 0,
        fogDensity: 0,
        activeAlarms: 0,
        player: { x: 700, y: DECK_Y, rappelling: false, pierIndex: 1, stunned: false },
        nearestNode: null,
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) {
          this.update(this.time.now, 1000 / 60);
        }
      },
      pause: () => this.scene.pause(),
      resume: () => this.scene.resume(),
      startGame: () => this.launchGame(),
    };
  }

  private buildTitleUi(): void {
    this.uiContainer.removeAll(true);
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 480 || w < 720;
    const rec = (this.registry.get('records') as SaveRecord | undefined) ?? {
      highScore: 0,
      bestWave: 1,
    };

    const panelW = Math.min(w - 32, compact ? 640 : 720);
    const panelH = compact ? Math.min(h - 24, 340) : Math.min(h - 48, 430);
    const cx = w / 2;
    const cy = h / 2;
    const top = cy - panelH / 2;

    const plate = this.add.graphics();
    plate.fillStyle(0x07121b, 0.82);
    plate.fillRoundedRect(cx - panelW / 2, top, panelW, panelH, 10);
    plate.lineStyle(2, 0x38bdf8, 0.7);
    plate.strokeRoundedRect(cx - panelW / 2, top, panelW, panelH, 10);
    plate.fillStyle(0xf59e0b, 0.92);
    plate.fillRect(cx - panelW / 2 + 14, top, 52, 4);
    plate.fillRect(cx + panelW / 2 - 66, top + panelH - 4, 52, 4);
    this.uiContainer.add(plate);

    const badge = this.add
      .text(cx, top + (compact ? 22 : 30), 'COASTAL CORROSION DEFENSE • ELECTROCHEMISTRY OPS', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: compact ? '10px' : '12px',
        color: '#38bdf8',
      })
      .setOrigin(0.5);
    this.uiContainer.add(badge);

    const titleTxt = this.add
      .text(cx, top + (compact ? 58 : 76), 'REDOX RUST RESCUE', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: compact ? '32px' : '46px',
        color: '#f1f9ff',
        stroke: '#04101a',
        strokeThickness: 6,
      })
      .setOrigin(0.5);
    this.uiContainer.add(titleTxt);

    const sub = this.add
      .text(
        cx,
        top + (compact ? 116 : 148),
        'Scan steel piers for oxidation (Fe → Fe²⁺/Fe³⁺) and bolt sacrificial Zinc or Magnesium\nanodes to trigger cathodic electron cascades before saltwater & rogue barges sink the bridge.',
        {
          fontFamily: 'SpaceMono, monospace',
          fontSize: compact ? '11px' : '13px',
          color: '#cbd5e1',
          align: 'center',
          wordWrap: { width: panelW - 44 },
          lineSpacing: 4,
        }
      )
      .setOrigin(0.5);
    this.uiContainer.add(sub);

    const chemText = this.add
      .text(
        cx,
        top + (compact ? 174 : 216),
        'Zn (-0.76V): Moderate Fe²⁺  •  Mg (-2.37V): Severe Fe³⁺  •  Sealant: -78% Rust  •  Sonar: Cuts Fog',
        {
          fontFamily: 'SpaceMono, monospace',
          fontSize: compact ? '10px' : '12px',
          color: '#7dd3fc',
          align: 'center',
          wordWrap: { width: panelW - 36 },
        }
      )
      .setOrigin(0.5);
    this.uiContainer.add(chemText);

    const controlsCopy = isCoarsePointer()
      ? 'D-PAD: Move & Rappel Piers  •  Buttons: Scan, Zn, Mg, Sealant  •  Tap Sonar & Radar'
      : 'WASD/ARROWS: Move & Rappel  •  E/SPACE: Scan  •  1: Zn  2: Mg  3: Sealant  •  Q: Sonar  •  U: Radar';
    const ctrlText = this.add
      .text(cx, top + (compact ? 212 : 258), controlsCopy, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: compact ? '10px' : '11px',
        color: '#fbbf24',
        align: 'center',
        wordWrap: { width: panelW - 36 },
      })
      .setOrigin(0.5);
    this.uiContainer.add(ctrlText);

    const btnW = compact ? 224 : 268;
    const btnH = compact ? 46 : 52;
    const btnY = top + panelH - (compact ? 48 : 66);

    const btnBg = this.add
      .rectangle(cx, btnY, btnW, btnH, 0x0ea5e9)
      .setStrokeStyle(2, 0xe0f2fe, 0.9)
      .setScrollFactor(0)
      .setInteractive({ useHandCursor: true });

    const btnLabel = this.add
      .text(cx, btnY, 'DEPLOY ENGINEER', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: compact ? '19px' : '23px',
        color: '#04121d',
      })
      .setOrigin(0.5);

    btnBg.on('pointerover', () => {
      btnBg.setFillStyle(0x38bdf8);
      btnBg.setScale(1.03);
      btnLabel.setScale(1.03);
    });
    btnBg.on('pointerout', () => {
      btnBg.setFillStyle(0x0ea5e9);
      btnBg.setScale(1.0);
      btnLabel.setScale(1.0);
    });
    btnBg.on('pointerdown', () => {
      this.launchGame();
    });

    this.uiContainer.add([btnBg, btnLabel]);

    if (rec.highScore > 0) {
      const hs = this.add
        .text(cx, btnY + (compact ? 30 : 38), `BEST SCORE: ${rec.highScore}  •  HIGHEST WAVE: ${rec.bestWave}/5`, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '11px',
          color: '#94a3b8',
        })
        .setOrigin(0.5);
      this.uiContainer.add(hs);
    }

    this.uiContainer.setScrollFactor(0, 0, true);
    btnBg.setScrollFactor(0);
  }

  private applyResponsiveLayout(width: number, height: number): void {
    const cam = this.cameras.main;
    const zoom = Phaser.Math.Clamp(height / WORLD_HEIGHT, 0.62, 1.25);
    cam.setZoom(zoom);
    cam.centerOn(780, 340);
    if (this.uiCam) {
      this.uiCam.setSize(width, height);
    }
    this.buildTitleUi();
  }

  private launchGame(): void {
    if (this.starting) return;
    this.starting = true;
    audioManager.unlockAndStartBgm(this);
    audioManager.playSfx(this, 'sfx_click', 0.6);
    this.scene.start('GameScene');
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.elapsed += dt;

    this.skyTile.tilePositionX += dt * 10;
    this.oceanTile.tilePositionX += dt * 48;
    this.oceanTile.y = WATER_Y - 10 + Math.sin(this.elapsed * 2.1) * 5;

    this.fxGfx.clear();
    const pulseX = 300 + ((this.elapsed * 260) % 1600);
    this.fxGfx.lineStyle(2, 0x38bdf8, 0.55);
    this.fxGfx.beginPath();
    this.fxGfx.moveTo(pulseX - 90, DECK_Y + 34);
    for (let i = -3; i <= 3; i++) {
      this.fxGfx.lineTo(
        pulseX + i * 28,
        DECK_Y + 34 + Math.sin(this.elapsed * 14 + i * 1.7) * 7
      );
    }
    this.fxGfx.strokePath();

    this.fxGfx.lineStyle(1, 0xbae6fd, 0.18);
    for (let i = 0; i < 36; i++) {
      const rx = (i * 73 + this.elapsed * 240) % WORLD_WIDTH;
      const ry = (i * 97 + this.elapsed * 520) % WORLD_HEIGHT;
      this.fxGfx.lineBetween(rx, ry, rx - 8, ry + 22);
    }
  }
}
