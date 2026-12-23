import Phaser from 'phaser';
import type { RunResult } from '../types';
import { getCachedProgress } from '../platform';
import { updateWindowGameState } from '../main';

export class ResultScene extends Phaser.Scene {
  private result!: RunResult;
  private skyTile!: Phaser.GameObjects.TileSprite;
  private mountainTile!: Phaser.GameObjects.TileSprite;
  private cardContainer!: Phaser.GameObjects.Container;
  private cardGfx!: Phaser.GameObjects.Graphics;
  private transitioning = false;
  private onResizeBound!: (size: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'ResultScene' });
  }

  public init(data?: Partial<RunResult>): void {
    const defaults: RunResult = {
      reason: 'victory',
      victory: true,
      distanceM: 4800,
      totalDistanceM: 4800,
      elapsedSec: 72.4,
      score: 4200,
      checkpointsPassed: 8,
      totalCheckpoints: 8,
      valveTier: 4,
      peakTempK: 412,
      peakVolumeM3: 137,
      peakPressureKPa: 214,
      minTempK: 292,
      stars: 3,
    };
    this.result = { ...defaults, ...(data && typeof data.elapsedSec === 'number' ? data : {}) };
  }

  public create(): void {
    this.transitioning = false;

    this.skyTile = this.add.tileSprite(0, 0, 1280, 720, 'sky_backdrop').setOrigin(0, 0);
    this.mountainTile = this.add.tileSprite(0, 0, 1280, 720, 'far_mountains').setOrigin(0, 0);

    this.cardContainer = this.add.container(0, 0).setDepth(20);
    this.cardGfx = this.add.graphics();
    this.cardContainer.add(this.cardGfx);

    const r = this.result;
    const progress = getCachedProgress();

    let heading = 'RALLY COMPLETE!';
    let headingColor = '#ffe48f';
    let chemistryNote =
      "Splendid aeronautics! You balanced Charles's Law (V₁/T₁ = V₂/T₂) for alpine lift while keeping Gay-Lussac's canister pressure (P₁/T₁ = P₂/T₂) safely below redline.";

    if (r.reason === 'rupture') {
      heading = 'CANISTER RUPTURE!';
      headingColor = '#ff7b72';
      chemistryNote =
        "Gay-Lussac's Law (P₁/T₁ = P₂/T₂): Sustained burning overheated the rigid reserve tank, spiking pressure to 260 kPa! Pulse the burner or hold VENT to bleed pressure.";
    } else if (r.reason === 'collision') {
      heading = 'ALPINE CRASH!';
      headingColor = '#ffb37a';
      chemistryNote =
        "Charles's Law (V₁/T₁ = V₂/T₂): Cold alpine fronts shrink envelope volume V and drop lift. Pulse the burner early before icy downdrafts and trim past canyon peaks.";
    } else if (r.reason === 'fuel') {
      heading = 'OUT OF PROPANE!';
      headingColor = '#ffd085';
      chemistryNote =
        'Your propane reserves ran dry! Collect floating fuel canisters and Brass Valve Upgrades (Mk.II–IV) to burn less propane per Kelvin gained.';
    }

    const starStr = r.victory ? '★'.repeat(r.stars) + '☆'.repeat(3 - r.stars) : '';

    const titleTxt = this.add
      .text(0, -138, heading, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '36px',
        fontStyle: 'bold',
        color: headingColor,
        stroke: '#2c150a',
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    const starsTxt = this.add
      .text(0, -98, starStr || `Reached ${r.distanceM}m of ${r.totalDistanceM}m`, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: r.victory ? '24px' : '15px',
        fontStyle: 'bold',
        color: r.victory ? '#ffd95e' : '#f2d9b2',
      })
      .setOrigin(0.5);

    const noteTxt = this.add
      .text(0, -44, chemistryNote, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '15px',
        align: 'center',
        color: '#f9edd6',
        wordWrap: { width: 530 },
        lineSpacing: 4,
      })
      .setOrigin(0.5);

    const roman = ['I', 'II', 'III', 'IV'][Math.min(3, Math.max(0, r.valveTier - 1))];
    const statsLeft = [
      `SCORE:       ${r.score}  (BEST ${Math.max(r.score, progress.bestScore)})`,
      `DISTANCE:    ${r.distanceM}m / ${r.totalDistanceM}m`,
      `CHECKPOINTS: ${r.checkpointsPassed} / ${r.totalCheckpoints}   ·   VALVE Mk.${roman}`,
    ].join('\n');

    const statsRight = [
      `TIME:        ${r.elapsedSec.toFixed(1)}s`,
      `PEAK T / V:  ${r.peakTempK} K  /  ${r.peakVolumeM3} m³`,
      `PEAK PRESS:  ${r.peakPressureKPa} kPa  (REDLINE 260)`,
    ].join('\n');

    const leftTxt = this.add
      .text(-260, 22, statsLeft, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        color: '#ffe8b5',
        lineSpacing: 7,
      })
      .setOrigin(0, 0);

    const rightTxt = this.add
      .text(28, 22, statsRight, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        color: '#d8f1ff',
        lineSpacing: 7,
      })
      .setOrigin(0, 0);

    const flyAgainBtn = this.makeButton(-115, 128, 'FLY AGAIN', 0x9e3612, () => this.restartRun());
    const titleBtn = this.makeButton(115, 128, 'TITLE', 0x3b2a1c, () => this.goTitle());

    this.cardContainer.add([titleTxt, starsTxt, noteTxt, leftTxt, rightTxt, flyAgainBtn, titleBtn]);

    this.input.keyboard?.on('keydown-SPACE', () => this.restartRun());
    this.input.keyboard?.on('keydown-ENTER', () => this.restartRun());

    this.onResizeBound = (size: Phaser.Structs.Size) => this.applyLayout(size.width, size.height);
    this.scale.on('resize', this.onResizeBound);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', this.onResizeBound);
    });

    this.applyLayout(this.scale.width, this.scale.height);

    updateWindowGameState({
      screen: 'gameover',
      score: r.score,
      lives: 0,
      distanceM: r.distanceM,
      fuel: r.reason === 'fuel' ? 0 : 50,
      tempEnvK: r.peakTempK,
      volumeM3: r.peakVolumeM3,
      pressureKPa: r.peakPressureKPa,
      valveTier: r.valveTier,
      paused: false,
      player: { x: 180 + r.distanceM * 2.5, y: 340, vx: 0, vy: 0 },
    });
  }

  private makeButton(
    x: number,
    y: number,
    label: string,
    fill: number,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const g = this.add.graphics();
    g.fillStyle(fill, 1).fillRoundedRect(-96, -24, 192, 48, 12);
    g.lineStyle(2.5, 0xe4b358, 1).strokeRoundedRect(-96, -24, 192, 48, 12);
    const t = this.add
      .text(0, 0, label, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '19px',
        fontStyle: 'bold',
        color: '#fff6dd',
      })
      .setOrigin(0.5);
    c.add([g, t]);
    c.setInteractive(new Phaser.Geom.Rectangle(-96, -24, 192, 48), Phaser.Geom.Rectangle.Contains);
    c.on('pointerdown', onClick);
    return c;
  }

  private restartRun(): void {
    if (this.transitioning) return;
    this.transitioning = true;
    this.scene.start('GameScene');
  }

  private goTitle(): void {
    if (this.transitioning) return;
    this.transitioning = true;
    this.scene.start('TitleScene');
  }

  private applyLayout(width: number, height: number): void {
    const skyScale = Math.max(height / 1024, width / 2048);
    this.skyTile.setSize(width, height).setTileScale(skyScale, skyScale);

    const mtnScale = Math.max(height / 940, 0.48);
    this.mountainTile.setPosition(0, 34).setSize(width, height).setTileScale(mtnScale, mtnScale);

    const cardScale = Math.min(1, (width - 36) / 620, (height - 28) / 360);
    this.cardContainer.setPosition(width * 0.5, height * 0.5).setScale(Math.max(0.56, cardScale));

    const g = this.cardGfx;
    g.clear();
    g.fillStyle(0x23150c, 0.90).fillRoundedRect(-300, -172, 600, 344, 20);
    g.lineStyle(3, 0xdba952, 0.96).strokeRoundedRect(-300, -172, 600, 344, 20);
    g.lineStyle(1.5, 0x6e4a21, 0.9).strokeRoundedRect(-290, -162, 580, 324, 15);
    // Divider above chemistry flight log
    g.lineStyle(1, 0xc79543, 0.45).lineBetween(-265, 8, 265, 8);
  }
}
