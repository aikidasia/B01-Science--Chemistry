import Phaser from 'phaser';
import { labAudio } from '../audio';
import { updateGlobalGameState } from '../gameStateBridge';

interface DemoCarbon {
  rx: number;
  ry: number;
  isotope: 'C12' | 'C13';
  sprite?: Phaser.GameObjects.Image;
}

export class TitleScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private moleculeGfx!: Phaser.GameObjects.Graphics;
  private sparkGfx!: Phaser.GameObjects.Graphics;
  private titleGroup!: Phaser.GameObjects.Container;
  private startBtn!: Phaser.GameObjects.Container;
  private demoCarbons: DemoCarbon[] = [];
  private demoBonds: Array<[number, number, number]> = [];
  private demoHydrogens: Phaser.GameObjects.Image[] = [];
  private elapsed = 0;
  private _starting = false;
  private onResizeBound?: () => void;

  constructor() {
    super({ key: 'TitleScene' });
  }

  init(): void {
    this._starting = false;
    this.elapsed = 0;
  }

  create(): void {
    const { width, height } = this.scale;

    updateGlobalGameState({
      screen: 'title',
      score: 0,
      credits: 0,
      orderIndex: 0,
      orderTitle: 'Title Screen',
    });

    this.bg = this.add.image(width / 2, height / 2, 'lab_workbench').setOrigin(0.5);

    this.moleculeGfx = this.add.graphics();
    this.sparkGfx = this.add.graphics();

    // Showcase molecule: Isopentane (2-methylbutane) floating smoothly on the bright lab track
    this.demoCarbons = [
      { rx: -1.5, ry: 0.35, isotope: 'C12' },
      { rx: -0.5, ry: 0.35, isotope: 'C12' },
      { rx: 0.5, ry: 0.35, isotope: 'C13' },
      { rx: 1.5, ry: 0.35, isotope: 'C12' },
      { rx: -0.5, ry: -0.65, isotope: 'C12' },
    ];
    this.demoBonds = [
      [0, 1, 1],
      [1, 2, 1],
      [2, 3, 1],
      [1, 4, 1],
    ];

    this.demoHydrogens = [];
    for (const c of this.demoCarbons) {
      c.sprite = this.add.image(0, 0, c.isotope === 'C13' ? 'carbon_c13' : 'carbon_c12').setDepth(4);
    }
    // 12 hydrogen caps around isopentane
    for (let i = 0; i < 12; i++) {
      this.demoHydrogens.push(this.add.image(0, 0, 'hydrogen_cap').setDepth(3));
    }

    // Title Banner & Start Button
    this.titleGroup = this.add.container(0, 0).setDepth(20);
    this.startBtn = this.add.container(0, 0).setDepth(25);

    this.buildTitleUI();
    this.layout(width, height);

    this.onResizeBound = () => {
      if (!this.scene.isActive('TitleScene')) return;
      this.layout(this.scale.width, this.scale.height);
    };
    this.scale.on('resize', this.onResizeBound);

    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
    });

    // Keyboard quick start
    this.input.keyboard?.on('keydown-ENTER', () => this.launchLab());
    this.input.keyboard?.on('keydown-SPACE', () => this.launchLab());

    if (window.game) {
      window.game.startGame = () => this.launchLab();
    }
  }

  private buildTitleUI(): void {
    this.titleGroup.removeAll(true);
    this.startBtn.removeAll(true);

    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 480 || w < 700;

    // Crisp bright scientific header plate
    const plateW = Math.min(w - 40, compact ? 470 : 620);
    const plateH = compact ? 92 : 124;
    const plate = this.add.graphics();
    plate.fillStyle(0xffffff, 0.92);
    plate.fillRoundedRect(-plateW / 2, -plateH / 2, plateW, plateH, 16);
    plate.lineStyle(3, 0x0f766e, 0.85);
    plate.strokeRoundedRect(-plateW / 2, -plateH / 2, plateW, plateH, 16);

    const badge = this.add
      .text(0, compact ? -30 : -40, 'ORGANIC CHEMISTRY PUZZLE LAB', {
        fontFamily: '"Space Mono", monospace',
        fontSize: compact ? '11px' : '13px',
        color: '#059669',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    const title = this.add
      .text(0, compact ? 2 : 2, 'HYDROCARBON HIGHWAY', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? '28px' : '42px',
        color: '#0f172a',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    const sub = this.add
      .text(0, compact ? 30 : 40, 'Snap Carbon Backbones • Balance 4 Bonds • Fulfill Fuel Orders', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? '12px' : '15px',
        color: '#475569',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this.titleGroup.add([plate, badge, title, sub]);

    // Primary Start CTA button
    const btnW = compact ? 220 : 260;
    const btnH = compact ? 48 : 58;
    const btnBg = this.add.graphics();
    const drawBtn = (hovered: boolean) => {
      btnBg.clear();
      btnBg.fillStyle(hovered ? 0x047857 : 0x059669, 1);
      btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 12);
      btnBg.lineStyle(2, 0x6ee7b7, 1);
      btnBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 12);
    };
    drawBtn(false);

    const btnText = this.add
      .text(0, 0, 'START SYNTHESIS', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? '18px' : '22px',
        color: '#ffffff',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    const hit = this.add
      .rectangle(0, 0, btnW, btnH, 0x000000, 0)
      .setInteractive({ useHandCursor: true });

    hit.on('pointerover', () => drawBtn(true));
    hit.on('pointerout', () => drawBtn(false));
    hit.on('pointerdown', () => this.launchLab());

    this.startBtn.add([btnBg, btnText, hit]);
  }

  private layout(w: number, h: number): void {
    const scaleX = w / this.bg.width;
    const scaleY = h / this.bg.height;
    const coverScale = Math.max(scaleX, scaleY);
    this.bg.setPosition(w / 2, h / 2).setScale(coverScale);

    const compact = h < 480 || w < 700;
    this.buildTitleUI();
    this.titleGroup.setPosition(w / 2, compact ? 64 : Math.max(92, h * 0.16));
    this.startBtn.setPosition(w / 2, h - (compact ? 48 : 74));
  }

  private launchLab(): void {
    if (this._starting) return;
    this._starting = true;
    labAudio.unlock();
    labAudio.playSnapClick(2);
    this.scene.start('LabScene');
  }

  update(_time: number, delta: number): void {
    this.elapsed += delta / 1000;
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 480 || w < 700;

    const cx = w / 2;
    const cy = h * (compact ? 0.54 : 0.53) + Math.sin(this.elapsed * 1.8) * 5;
    const spacing = Math.min(w * 0.16, h * 0.22, compact ? 76 : 108);
    const carbonSize = spacing * 0.56;
    const hSize = spacing * 0.26;
    const hDist = spacing * 0.42;

    const positions = this.demoCarbons.map((c) => ({
      x: cx + c.rx * spacing,
      y: cy + c.ry * spacing,
    }));

    this.moleculeGfx.clear();
    this.sparkGfx.clear();

    // Draw hydrogens around each carbon in demo isopentane
    const hAngles: number[][] = [
      [Math.PI, -Math.PI / 2, Math.PI / 2], // C0
      [Math.PI / 2], // C1 (branched)
      [-Math.PI / 2, Math.PI / 2], // C2
      [0, -Math.PI / 2, Math.PI / 2], // C3
      [-Math.PI / 2, Math.PI, 0], // C4 (methyl branch)
    ];

    let hIdx = 0;
    this.moleculeGfx.lineStyle(Math.max(2, spacing * 0.035), 0x94a3b8, 0.9);
    positions.forEach((p, ci) => {
      for (const ang of hAngles[ci]) {
        const hx = p.x + Math.cos(ang) * hDist;
        const hy = p.y + Math.sin(ang) * hDist;
        this.moleculeGfx.lineBetween(p.x, p.y, hx, hy);
        const hImg = this.demoHydrogens[hIdx++];
        if (hImg) {
          hImg.setPosition(hx, hy).setDisplaySize(hSize, hSize);
        }
      }
    });

    // Draw C-C bonds and rippling green electric sparks
    for (let bi = 0; bi < this.demoBonds.length; bi++) {
      const [a, b] = this.demoBonds[bi];
      const pa = positions[a];
      const pb = positions[b];

      this.moleculeGfx.lineStyle(Math.max(6, spacing * 0.085), 0x334155, 1);
      this.moleculeGfx.lineBetween(pa.x, pa.y, pb.x, pb.y);
      this.moleculeGfx.lineStyle(Math.max(2, spacing * 0.028), 0x10b981, 0.85);
      this.moleculeGfx.lineBetween(pa.x, pa.y, pb.x, pb.y);

      // Animated electric spark ripple
      const t = (this.elapsed * 1.15 + bi * 0.27) % 1;
      const sx = Phaser.Math.Linear(pa.x, pb.x, t);
      const sy = Phaser.Math.Linear(pa.y, pb.y, t);
      this.sparkGfx.fillStyle(0x34d399, 0.9);
      this.sparkGfx.fillCircle(sx, sy, Math.max(4, spacing * 0.055));
      this.sparkGfx.fillStyle(0xffffff, 1);
      this.sparkGfx.fillCircle(sx, sy, Math.max(2, spacing * 0.025));
    }

    // Position carbon sprites
    this.demoCarbons.forEach((c, i) => {
      c.sprite?.setPosition(positions[i].x, positions[i].y).setDisplaySize(carbonSize, carbonSize);
    });
  }
}
