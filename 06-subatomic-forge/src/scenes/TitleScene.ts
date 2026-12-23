import Phaser from 'phaser';
import { audioManager } from '../audio';
import { getCachedSave } from '../platform';

export class TitleScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private showcaseGfx!: Phaser.GameObjects.Graphics;
  private showcaseParticles: { sprite: Phaser.GameObjects.Image; shell: number; angle: number; speed: number }[] = [];
  private nucleusSprites: { sprite: Phaser.GameObjects.Image; ox: number; oy: number }[] = [];
  private uiContainer!: Phaser.GameObjects.Container;
  private panelGfx!: Phaser.GameObjects.Graphics;
  private techSprite!: Phaser.GameObjects.Image;
  private titleText!: Phaser.GameObjects.Text;
  private subtitleText!: Phaser.GameObjects.Text;
  private legendText!: Phaser.GameObjects.Text;
  private highScoreText!: Phaser.GameObjects.Text;
  private hintText!: Phaser.GameObjects.Text;
  private startBtnBg!: Phaser.GameObjects.Graphics;
  private startBtnHit!: Phaser.GameObjects.Zone;
  private startBtnLabel!: Phaser.GameObjects.Text;
  private muteBtnBg!: Phaser.GameObjects.Graphics;
  private muteBtnLabel!: Phaser.GameObjects.Text;
  private muteBtnHit!: Phaser.GameObjects.Zone;

  private orbitTime = 0;
  private starting = false;
  private btnHovered = false;
  private centerX = 640;
  private centerY = 360;
  private ringScale = 1;

  constructor() {
    super('TitleScene');
  }

  public create(): void {
    this.starting = false;
    this.btnHovered = false;
    this.orbitTime = 0;
    this.showcaseParticles = [];
    this.nucleusSprites = [];

    this.bg = this.add.image(0, 0, 'lab_chamber').setOrigin(0.5);
    this.showcaseGfx = this.add.graphics();

    // Decorative orbiting Carbon-12 showcase atom in background
    const nucCount = 12;
    for (let i = 0; i < nucCount; i++) {
      const isProton = i % 2 === 0;
      const r = i === 0 ? 0 : Math.sqrt(i) * 9.5;
      const a = i * 2.39996;
      const sprite = this.add.image(0, 0, isProton ? 'proton' : 'neutron').setAlpha(0.75);
      this.nucleusSprites.push({ sprite, ox: Math.cos(a) * r, oy: Math.sin(a) * r });
    }
    for (let i = 0; i < 6; i++) {
      const shell = i < 2 ? 0 : 1;
      const idxInShell = shell === 0 ? i : i - 2;
      const countInShell = shell === 0 ? 2 : 4;
      const sprite = this.add.image(0, 0, 'electron').setAlpha(0.88);
      this.showcaseParticles.push({
        sprite,
        shell,
        angle: (idxInShell / countInShell) * Math.PI * 2,
        speed: shell === 0 ? 1.1 : 0.65,
      });
    }

    // Foreground holographic title card
    this.uiContainer = this.add.container(0, 0);
    this.panelGfx = this.add.graphics();
    this.techSprite = this.add.image(0, 0, 'technician_holo').setOrigin(0.5);

    this.titleText = this.add
      .text(0, 0, 'SUBATOMIC FORGE', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '46px',
        fontStyle: 'bold',
        color: '#e0f7ff',
        stroke: '#04121f',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    this.subtitleText = this.add
      .text(0, 0, 'QUANTUM PRECISION ATOM ASSEMBLY', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#38e8ff',
      })
      .setOrigin(0.5);

    this.legendText = this.add
      .text(0, 0, 'PROTON (+) = Element   •   NEUTRON (0) = Stability   •   ELECTRON (-) = Charge', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '15px',
        color: '#cbd5e1',
      })
      .setOrigin(0.5);

    const save = getCachedSave();
    this.highScoreText = this.add
      .text(0, 0, save.highScore > 0 ? `BEST SCORE: ${save.highScore.toLocaleString()}  •  ELEMENTS FORGED: ${save.bestStage}/12` : 'ASSEMBLE 12 STABLE ELEMENTS BEFORE CONTAINMENT BREACH', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '13px',
        color: '#fbbf24',
      })
      .setOrigin(0.5);

    const isTouch = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
    this.hintText = this.add
      .text(0, 0, isTouch ? 'Drag or tap particles into the accelerator chamber' : 'Drag or click particles into the nucleus & cyan orbital shells', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '14px',
        color: '#94a3b8',
      })
      .setOrigin(0.5);

    this.startBtnBg = this.add.graphics();
    this.startBtnLabel = this.add
      .text(0, 0, 'INITIATE FORGE', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#03131d',
      })
      .setOrigin(0.5);

    this.startBtnHit = this.add.zone(0, 0, 260, 56).setInteractive({ useHandCursor: true });
    this.startBtnHit.on('pointerover', () => {
      this.btnHovered = true;
      this.drawStartButton();
    });
    this.startBtnHit.on('pointerout', () => {
      this.btnHovered = false;
      this.drawStartButton();
    });
    this.startBtnHit.on('pointerdown', () => this.launchGame());

    this.muteBtnBg = this.add.graphics();
    this.muteBtnLabel = this.add
      .text(0, 0, audioManager.isMuted() ? 'AUDIO: OFF' : 'AUDIO: ON', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#67e8f9',
      })
      .setOrigin(0.5);
    this.muteBtnHit = this.add.zone(0, 0, 120, 44).setInteractive({ useHandCursor: true });
    this.muteBtnHit.on('pointerdown', () => {
      audioManager.unlockAndStartBgm();
      const muted = audioManager.toggleMute();
      this.muteBtnLabel.setText(muted ? 'AUDIO: OFF' : 'AUDIO: ON');
    });

    this.uiContainer.add([
      this.panelGfx,
      this.techSprite,
      this.titleText,
      this.subtitleText,
      this.legendText,
      this.highScoreText,
      this.hintText,
      this.startBtnBg,
      this.startBtnLabel,
      this.startBtnHit,
    ]);

    // Keyboard shortcut
    this.input.keyboard?.on('keydown-ENTER', () => this.launchGame());
    this.input.keyboard?.on('keydown-SPACE', () => this.launchGame());

    this.layout(this.scale.width, this.scale.height);
    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
    });
  }

  public launchGame(): void {
    if (this.starting) return;
    this.starting = true;
    audioManager.unlockAndStartBgm();
    audioManager.play('ui_click');
    this.scene.start('GameScene', { stageIndex: 0, score: 0, streak: 0 });
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layout(gameSize.width, gameSize.height);
  }

  private drawStartButton(): void {
    const w = 260;
    const h = 54;
    const bx = this.startBtnHit.x - w / 2;
    const by = this.startBtnHit.y - h / 2;
    this.startBtnBg.clear();
    this.startBtnBg.fillStyle(this.btnHovered ? 0x67f3ff : 0x22d3ee, 1);
    this.startBtnBg.fillRoundedRect(bx, by, w, h, 10);
    this.startBtnBg.lineStyle(2, 0xfef08a, this.btnHovered ? 1 : 0.75);
    this.startBtnBg.strokeRoundedRect(bx, by, w, h, 10);
  }

  private layout(w: number, h: number): void {
    this.centerX = w / 2;
    this.centerY = h / 2;
    const compact = h < 480 || w < 800;

    // Cover background proportionally
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(this.centerX, this.centerY).setScale(bgScale);

    this.ringScale = Math.min(w, h) / 720;

    // Update mute button top-right
    const muteX = w - 76;
    const muteY = compact ? 30 : 34;
    this.muteBtnBg.clear();
    this.muteBtnBg.fillStyle(0x071426, 0.85);
    this.muteBtnBg.fillRoundedRect(muteX - 58, muteY - 20, 116, 40, 8);
    this.muteBtnBg.lineStyle(1.5, 0x22d3ee, 0.6);
    this.muteBtnBg.strokeRoundedRect(muteX - 58, muteY - 20, 116, 40, 8);
    this.muteBtnLabel.setPosition(muteX, muteY);
    this.muteBtnHit.setPosition(muteX, muteY);

    // Center holographic frame
    const cardW = Math.min(w - 32, compact ? 640 : 720);
    const cardH = Math.min(h - 28, compact ? 320 : 410);
    const cardX = this.centerX - cardW / 2;
    const cardY = this.centerY - cardH / 2;

    this.panelGfx.clear();
    this.panelGfx.fillStyle(0x050e1c, 0.84);
    this.panelGfx.fillRoundedRect(cardX, cardY, cardW, cardH, 16);
    this.panelGfx.lineStyle(2, 0x22d3ee, 0.75);
    this.panelGfx.strokeRoundedRect(cardX, cardY, cardW, cardH, 16);
    // Gold accent top bar
    this.panelGfx.fillStyle(0xfbbf24, 0.9);
    this.panelGfx.fillRect(this.centerX - 90, cardY + 2, 180, 3);

    const techSize = compact ? 74 : 108;
    this.techSprite
      .setPosition(this.centerX, cardY + (compact ? 48 : 72))
      .setScale(techSize / 256);

    this.titleText
      .setFontSize(compact ? '32px' : '46px')
      .setPosition(this.centerX, cardY + (compact ? 104 : 154));

    this.subtitleText
      .setFontSize(compact ? '13px' : '15px')
      .setPosition(this.centerX, cardY + (compact ? 132 : 190));

    this.legendText
      .setFontSize(compact ? '13px' : '15px')
      .setWordWrapWidth(cardW - 36)
      .setAlign('center')
      .setPosition(this.centerX, cardY + (compact ? 166 : 230));

    this.highScoreText
      .setFontSize(compact ? '12px' : '13px')
      .setPosition(this.centerX, cardY + (compact ? 198 : 264));

    const btnY = cardY + cardH - (compact ? 64 : 82);
    this.startBtnHit.setPosition(this.centerX, btnY);
    this.startBtnLabel.setPosition(this.centerX, btnY);
    this.drawStartButton();

    this.hintText
      .setFontSize(compact ? '13px' : '14px')
      .setPosition(this.centerX, cardY + cardH - (compact ? 20 : 28));
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.orbitTime += dt;

    // Draw background orbital rings
    this.showcaseGfx.clear();
    const r1 = 155 * this.ringScale;
    const r2 = 245 * this.ringScale;
    const rOuter = 310 * this.ringScale;

    this.showcaseGfx.lineStyle(2, 0x22d3ee, 0.28);
    this.showcaseGfx.strokeCircle(this.centerX, this.centerY, r1);
    this.showcaseGfx.strokeCircle(this.centerX, this.centerY, r2);
    this.showcaseGfx.lineStyle(3, 0xfbbf24, 0.22);
    this.showcaseGfx.strokeCircle(this.centerX, this.centerY, rOuter);

    const nucScale = (28 * this.ringScale) / 256;
    for (let i = 0; i < this.nucleusSprites.length; i++) {
      const n = this.nucleusSprites[i];
      const wobble = Math.sin(this.orbitTime * 2.5 + i) * 1.5;
      n.sprite
        .setPosition(this.centerX + (n.ox + wobble) * this.ringScale, this.centerY + (n.oy + wobble) * this.ringScale)
        .setScale(nucScale);
    }

    const eScale = (24 * this.ringScale) / 256;
    for (const p of this.showcaseParticles) {
      p.angle += p.speed * dt;
      const r = p.shell === 0 ? r1 : r2;
      p.sprite
        .setPosition(this.centerX + Math.cos(p.angle) * r, this.centerY + Math.sin(p.angle) * r)
        .setScale(eScale);
    }

    // Check gamepad start
    const pads = navigator.getGamepads?.();
    if (pads) {
      for (const pad of pads) {
        if (pad && (pad.buttons[0]?.pressed || pad.buttons[9]?.pressed)) {
          this.launchGame();
          break;
        }
      }
    }
  }
}
