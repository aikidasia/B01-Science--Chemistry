import Phaser from 'phaser';
import { LEVELS } from '../levels';
import { COATINGS, COATING_ORDER, CoatingType } from '../types';
import { getSaveData, setTouchGamepad, isCoarsePointer } from '../platform';
import { audio } from '../audio';

export class TitleScene extends Phaser.Scene {
  private bgTile!: Phaser.GameObjects.TileSprite;
  private benchSprite!: Phaser.GameObjects.Image;
  private demoCourier!: Phaser.GameObjects.Sprite;
  private uiRoot!: Phaser.GameObjects.Container;
  private bubbles: Array<{ g: Phaser.GameObjects.Arc; vy: number; sway: number; phase: number }> = [];
  private selectedLevel = 0;
  private starting = false;
  private demoCoatingIdx = 2;
  private demoSwapTimer = 0;
  private demoBounceTime = 0;

  constructor() {
    super('TitleScene');
  }

  public init(): void {
    this.starting = false;
    this.bubbles = [];
    this.demoCoatingIdx = 2;
    this.demoSwapTimer = 0;
    this.demoBounceTime = 0;
  }

  public create(): void {
    setTouchGamepad(false);
    this.cameras.main.setBackgroundColor('#f5ebd6');

    const { width, height } = this.scale;

    // Live animated watercolor lab background
    this.bgTile = this.add.tileSprite(width / 2, height / 2, width, height, 'lab_bg');
    this.bgTile.setDepth(0);

    // Warm paper vignette overlay for title readability
    const wash = this.add.rectangle(width / 2, height / 2, width, height, 0xfff8ea, 0.32);
    wash.setDepth(1);
    wash.setName('wash');

    // Floating glistening watercolor bubbles
    const bubbleColors = [0x2ba8d9, 0xe6a130, 0xa454c4, 0x56c478];
    for (let i = 0; i < 16; i++) {
      const r = 8 + Math.random() * 16;
      const b = this.add.circle(
        Math.random() * width,
        Math.random() * height,
        r,
        bubbleColors[i % bubbleColors.length],
        0.22,
      );
      b.setStrokeStyle(1.5, 0xffffff, 0.55);
      b.setDepth(2);
      this.bubbles.push({
        g: b,
        vy: 14 + Math.random() * 20,
        sway: 10 + Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Live foreground demo bench + bouncy courier droplet
    this.benchSprite = this.add.image(width * 0.5, height * 0.84, 'tile_bench').setDepth(4);
    this.demoCourier = this.add.sprite(width * 0.5, height * 0.84 - 22, 'courier_water').setOrigin(0.5, 1).setDepth(5);

    this.uiRoot = this.add.container(0, 0).setDepth(10);
    this.buildLayout(width, height);

    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
    });

    // Keyboard quick-start
    this.input.keyboard?.on('keydown-ENTER', () => this.launchGame());
    this.input.keyboard?.on('keydown-SPACE', () => this.launchGame());

    this.updateWindowGameHandle();
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    if (!this.scene.isActive()) return;
    this.buildLayout(gameSize.width, gameSize.height);
  }

  private buildLayout(w: number, h: number): void {
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgTile.setPosition(w / 2, h / 2);
    this.bgTile.setSize(w / bgScale, h / bgScale);
    this.bgTile.setScale(bgScale);

    const wash = this.children.getByName('wash') as Phaser.GameObjects.Rectangle | null;
    if (wash) {
      wash.setPosition(w / 2, h / 2);
      wash.setSize(w, h);
    }

    const compact = h < 500 || w < 700;

    // Position demo bench + droplet nicely at bottom-left or bottom-center
    const benchY = h - (compact ? 30 : 48);
    this.benchSprite.setPosition(w * 0.17, benchY);
    this.benchSprite.setScale(compact ? 0.72 : 1.0);
    this.demoCourier.setPosition(w * 0.17, benchY - (compact ? 18 : 26));
    this.applyDemoCoatingVisual(COATING_ORDER[this.demoCoatingIdx], compact ? 0.25 : 0.34);

    // Rebuild UI cleanly
    this.uiRoot.removeAll(true);

    const cx = w / 2;
    const topY = compact ? 18 : Math.max(36, h * 0.08);

    // Watercolor title parchment backing
    const panelW = Math.min(w - 32, compact ? 580 : 660);
    const panelH = compact ? Math.min(h - 24, 345) : Math.min(h - 72, 430);
    const panelY = h / 2;

    const panel = this.add.graphics();
    panel.fillStyle(0xfffaf0, 0.92);
    panel.lineStyle(3.5, 0x6b4c35, 0.9);
    panel.fillRoundedRect(cx - panelW / 2, panelY - panelH / 2, panelW, panelH, 24);
    panel.strokeRoundedRect(cx - panelW / 2, panelY - panelH / 2, panelW, panelH, 24);
    // Decorative inner watercolor wash accent
    panel.fillStyle(0xd2f4ff, 0.38);
    panel.fillRoundedRect(cx - panelW / 2 + 10, panelY - panelH / 2 + 10, panelW - 20, compact ? 64 : 92, 16);
    this.uiRoot.add(panel);

    // Title
    const titleSize = compact ? '34px' : '50px';
    const titleY = panelY - panelH / 2 + (compact ? 34 : 46);
    const title = this.add
      .text(cx, titleY, 'MOLECULAR COURIER', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: titleSize,
        color: '#2c4a66',
        stroke: '#fffaf0',
        strokeThickness: 6,
      })
      .setOrigin(0.5);
    this.uiRoot.add(title);

    const sub = this.add
      .text(cx, titleY + (compact ? 26 : 38), 'Tune Intermolecular Forces  •  Deliver Cargo Droplets', {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: compact ? '13px' : '16px',
        color: '#5a4332',
      })
      .setOrigin(0.5);
    this.uiRoot.add(sub);

    // 3 Molecular Coatings mini-legend
    const cardY = titleY + (compact ? 72 : 112);
    const cardGap = 12;
    const cardW = Math.min(185, (panelW - 56 - cardGap * 2) / 3);
    const cardH = compact ? 64 : 84;
    const coatingBlurbs: Record<CoatingType, string> = {
      alkane: 'Wax Speed\nLow Boil Pt',
      ketone: 'Polar Grip\nMid Boil Pt',
      water: 'Glass Cling\nHeat Shield',
    };

    COATING_ORDER.forEach((cid, idx) => {
      const spec = COATINGS[cid];
      const x = cx + (idx - 1) * (cardW + cardGap);
      const bg = this.add.graphics();
      bg.fillStyle(0xffffff, 0.88);
      bg.lineStyle(2.5, spec.color, 0.95);
      bg.fillRoundedRect(x - cardW / 2, cardY - cardH / 2, cardW, cardH, 12);
      bg.strokeRoundedRect(x - cardW / 2, cardY - cardH / 2, cardW, cardH, 12);
      this.uiRoot.add(bg);

      const badge = this.add
        .text(x, cardY - cardH / 2 + (compact ? 14 : 18), `[${spec.keyNum}] ${spec.shortLabel}`, {
          fontFamily: '"Lilita One", sans-serif',
          fontSize: compact ? '14px' : '16px',
          color: spec.hexColor,
        })
        .setOrigin(0.5);
      this.uiRoot.add(badge);

      const desc = this.add
        .text(x, cardY + (compact ? 10 : 12), coatingBlurbs[cid], {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: compact ? '11px' : '13px',
          color: '#4b3626',
          align: 'center',
          lineSpacing: 2,
        })
        .setOrigin(0.5);
      this.uiRoot.add(desc);
    });

    // Level Selector Pills
    const save = getSaveData();
    const lvlY = cardY + (compact ? 64 : 96);
    const lvlGap = 12;
    const lvlW = Math.min(185, (panelW - 56 - lvlGap * 2) / 3);
    const lvlH = compact ? 48 : 58;

    LEVELS.forEach((lvl, idx) => {
      const lx = cx + (idx - 1) * (lvlW + lvlGap);
      const isSelected = idx === this.selectedLevel;
      const stars = save.starsByLevel[lvl.id] ?? 0;

      const btnContainer = this.add.container(lx, lvlY);
      const g = this.add.graphics();
      g.fillStyle(isSelected ? 0xe0f4fc : 0xf7eedc, 1);
      g.lineStyle(isSelected ? 3 : 2, isSelected ? 0x2ba8d9 : 0x9c8064, 1);
      g.fillRoundedRect(-lvlW / 2, -lvlH / 2, lvlW, lvlH, 12);
      g.strokeRoundedRect(-lvlW / 2, -lvlH / 2, lvlW, lvlH, 12);

      const starStr = '★'.repeat(stars) + '☆'.repeat(3 - stars);
      const t1 = this.add
        .text(0, -9, `Lab ${lvl.id}`, {
          fontFamily: '"Lilita One", sans-serif',
          fontSize: compact ? '15px' : '17px',
          color: isSelected ? '#1a5f7a' : '#5a4332',
        })
        .setOrigin(0.5);
      const t2 = this.add
        .text(0, 11, starStr, {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: compact ? '13px' : '15px',
          color: stars > 0 ? '#d98a18' : '#a8947d',
        })
        .setOrigin(0.5);

      btnContainer.add([g, t1, t2]);
      const hit = this.add
        .zone(0, 0, lvlW, lvlH)
        .setInteractive({ useHandCursor: true })
        .on('pointerdown', () => {
          audio.unlockAndStartBgm(this);
          audio.playClick(this);
          this.selectedLevel = idx;
          this.buildLayout(this.scale.width, this.scale.height);
        });
      btnContainer.add(hit);
      this.uiRoot.add(btnContainer);
    });

    // Primary Start / Play Button
    const playY = lvlY + (compact ? 64 : 90);
    const playW = compact ? 210 : 250;
    const playH = compact ? 48 : 58;
    const playBtn = this.add.container(cx, playY);
    const playBg = this.add.graphics();
    const drawPlayBg = (hover: boolean) => {
      playBg.clear();
      playBg.fillStyle(hover ? 0x2295c4 : 0x2ba8d9, 1);
      playBg.lineStyle(3.5, 0x1b5c78, 1);
      playBg.fillRoundedRect(-playW / 2, -playH / 2, playW, playH, 18);
      playBg.strokeRoundedRect(-playW / 2, -playH / 2, playW, playH, 18);
    };
    drawPlayBg(false);
    const playLabel = this.add
      .text(0, 0, 'START DELIVERY', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: compact ? '21px' : '25px',
        color: '#ffffff',
        stroke: '#1b5c78',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    const playHit = this.add
      .zone(0, 0, playW, playH)
      .setInteractive({ useHandCursor: true })
      .on('pointerover', () => drawPlayBg(true))
      .on('pointerout', () => drawPlayBg(false))
      .on('pointerdown', () => this.launchGame());
    playBtn.add([playBg, playLabel, playHit]);
    this.uiRoot.add(playBtn);

    // Controls hint (device-aware)
    const hintStr = isCoarsePointer()
      ? 'Touch D-Pad to move  •  Jump / Swap / Solvent buttons  •  Tap coating pills'
      : 'A/D or Arrows: Move  •  Space/W: Jump  •  1/2/3 or Q/E: Swap Coating  •  F/Shift: Solvent Capsule';
    const hint = this.add
      .text(cx, playY + (compact ? 38 : 50), hintStr, {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: compact ? '11px' : '13px',
        color: '#6b5340',
        align: 'center',
        wordWrap: { width: panelW - 36 },
      })
      .setOrigin(0.5);
    this.uiRoot.add(hint);
  }

  private applyDemoCoatingVisual(c: CoatingType, baseScale: number): void {
    const spec = COATINGS[c];
    this.demoCourier.setTexture(spec.textureKey);
    const s = baseScale * spec.baseScaleFactor;
    this.demoCourier.setScale(s, s);
  }

  private launchGame(): void {
    if (this.starting) return;
    this.starting = true;
    audio.unlockAndStartBgm(this);
    audio.playClick(this);
    this.scene.start('GameScene', { levelIndex: this.selectedLevel });
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.bgTile.tilePositionX += 18 * dt;

    const { width, height } = this.scale;
    for (const b of this.bubbles) {
      b.phase += dt * 1.4;
      b.g.y -= b.vy * dt;
      b.g.x += Math.sin(b.phase) * b.sway * dt;
      if (b.g.y < -30) {
        b.g.y = height + 30;
        b.g.x = Math.random() * width;
      }
    }

    // Playful bounce & periodic coating showcase on title droplet
    this.demoBounceTime += dt * 4.2;
    this.demoSwapTimer += dt;
    const compact = height < 500 || width < 700;
    const baseScale = compact ? 0.25 : 0.34;
    if (this.demoSwapTimer > 2.2) {
      this.demoSwapTimer = 0;
      this.demoCoatingIdx = (this.demoCoatingIdx + 1) % COATING_ORDER.length;
      this.applyDemoCoatingVisual(COATING_ORDER[this.demoCoatingIdx], baseScale);
    }
    const spec = COATINGS[COATING_ORDER[this.demoCoatingIdx]];
    const s = baseScale * spec.baseScaleFactor;
    const sq = Math.sin(this.demoBounceTime) * 0.08;
    this.demoCourier.setScale(s * (1 - sq), s * (1 + sq));
  }

  private updateWindowGameHandle(): void {
    window.game = {
      state: {
        screen: 'title',
        score: 0,
        lives: 3,
        levelIndex: this.selectedLevel,
        coating: 'water',
        swapsUsed: 0,
        perfectSwaps: 0,
        heat: 0,
        frozen: false,
        enzymeTimer: 0,
        surgePhase: 'idle',
        player: null,
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) {
          this.update(this.time.now + i * 16.67, 16.67);
        }
      },
      pause: () => this.scene.pause(),
      resume: () => this.scene.resume(),
      startLevel: (idx: number) => {
        this.selectedLevel = Phaser.Math.Clamp(idx, 0, LEVELS.length - 1);
        this.launchGame();
      },
    };
  }
}
