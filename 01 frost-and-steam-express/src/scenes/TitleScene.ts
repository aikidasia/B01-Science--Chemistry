import Phaser from 'phaser';
import { DESIGN_H, DESIGN_W, FLAVORS, getMatterState, getStateColorHex } from '../config';
import { getCachedSave } from '../platform';
import { audioManager } from '../systems/AudioManager';

export class TitleScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private stage!: Phaser.GameObjects.Container;
  private previewSprite!: Phaser.GameObjects.Sprite;
  private previewMolecules!: Phaser.GameObjects.Graphics;
  private previewTempBadge!: Phaser.GameObjects.Text;
  private engineerSprite!: Phaser.GameObjects.Sprite;
  private beltGfx!: Phaser.GameObjects.Graphics;
  private playBtnContainer!: Phaser.GameObjects.Container;
  private demoTime = 0;
  private starting = false;

  constructor() {
    super({ key: 'TitleScene' });
  }

  public init(): void {
    this.starting = false;
    this.demoTime = 0;
  }

  public create(): void {
    this.cameras.main.setBackgroundColor('#2b1a12');

    // Full-viewport background image
    this.bg = this.add.image(0, 0, 'factory_bg').setOrigin(0.5);

    // Subtle warm vignette for storybook readability
    this.stage = this.add.container(0, 0);

    // Warm translucent center backdrop plate behind title card
    const panelGfx = this.add.graphics();
    panelGfx.fillStyle(0x3b2316, 0.86);
    panelGfx.fillRoundedRect(200, 48, 880, 624, 28);
    panelGfx.lineStyle(5, 0xe8a855, 1);
    panelGfx.strokeRoundedRect(200, 48, 880, 624, 28);
    panelGfx.lineStyle(2, 0xfff0d4, 0.35);
    panelGfx.strokeRoundedRect(210, 58, 860, 604, 22);
    this.stage.add(panelGfx);

    // Title Banner
    const titleShadow = this.add
      .text(DESIGN_W / 2, 114, 'FROST & STEAM EXPRESS', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '58px',
        color: '#2b160c',
        stroke: '#2b160c',
        strokeThickness: 10,
      })
      .setOrigin(0.5);
    const titleMain = this.add
      .text(DESIGN_W / 2, 110, 'FROST & STEAM EXPRESS', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '58px',
        color: '#ffe8b8',
        stroke: '#6b3818',
        strokeThickness: 8,
      })
      .setOrigin(0.5);

    const subtitle = this.add
      .text(DESIGN_W / 2, 162, 'Magical Ice-Cream & Tea Phase-Change Factory', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '22px',
        color: '#8ce6f0',
      })
      .setOrigin(0.5);

    this.stage.add([titleShadow, titleMain, subtitle]);

    // Live animated mini-conveyor demonstration!
    this.beltGfx = this.add.graphics();
    this.stage.add(this.beltGfx);

    const lampDemo = this.add.image(490, 268, 'heat_lamp').setScale(0.36);
    const fanDemo = this.add.image(790, 268, 'cryo_fan').setScale(0.36);
    const lampCap = this.add
      .text(490, 326, 'HEAT LAMP (+°C)', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        color: '#ffbe6b',
      })
      .setOrigin(0.5);
    const fanCap = this.add
      .text(790, 326, 'CRYO-FAN (-°C)', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        color: '#7ce8f5',
      })
      .setOrigin(0.5);
    this.stage.add([lampDemo, fanDemo, lampCap, fanCap]);

    this.previewSprite = this.add.sprite(330, 272, 'ingredient_states', 0).setScale(0.24).setOrigin(0.5, 0.72);
    this.previewSprite.setTint(FLAVORS.berry.tint);
    this.previewMolecules = this.add.graphics();
    this.previewTempBadge = this.add
      .text(330, 304, '-15°C SOLID', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '15px',
        color: '#ffffff',
        backgroundColor: '#243c47',
        padding: { x: 8, y: 3 },
      })
      .setOrigin(0.5);
    this.stage.add([this.previewSprite, this.previewMolecules, this.previewTempBadge]);

    // 3 States of Matter Science Cards
    const states = [
      {
        x: 375,
        title: 'SOLID (< 0°C)',
        desc: 'Tight vibrating\nparticles → Chute',
        color: 0x4dd0e1,
        pipe: 'pipe_solid',
      },
      {
        x: 640,
        title: 'LIQUID (0°–99°C)',
        desc: 'Flowing bouncy\nparticles → Funnel',
        color: 0x38d9a9,
        pipe: 'pipe_liquid',
      },
      {
        x: 905,
        title: 'GAS (≥ 100°C)',
        desc: 'Fast zipping\nparticles → Vent',
        color: 0xff9f43,
        pipe: 'pipe_gas',
      },
    ];

    for (const st of states) {
      const card = this.add.graphics();
      card.fillStyle(0x28170e, 0.9);
      card.fillRoundedRect(st.x - 118, 356, 236, 126, 16);
      card.lineStyle(3, st.color, 0.9);
      card.strokeRoundedRect(st.x - 118, 356, 236, 126, 16);

      const pipeIcon = this.add.image(st.x - 72, 420, st.pipe).setScale(0.28);
      const tHead = this.add
        .text(st.x + 28, 384, st.title, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '18px',
          color: `#${st.color.toString(16).padStart(6, '0')}`,
        })
        .setOrigin(0.5);
      const tDesc = this.add
        .text(st.x + 28, 434, st.desc, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '15px',
          color: '#ffefd9',
          align: 'center',
          lineSpacing: 4,
        })
        .setOrigin(0.5);
      this.stage.add([card, pipeIcon, tHead, tDesc]);
    }

    // Cheerful Junior Engineer Mascot on bottom-left of card
    const portGfx = this.add.graphics();
    portGfx.fillStyle(0xf5e2c4, 1);
    portGfx.fillCircle(286, 574, 58);
    portGfx.lineStyle(5, 0xd48b42, 1);
    portGfx.strokeCircle(286, 574, 58);
    this.engineerSprite = this.add.sprite(286, 616, 'engineer_sheet', 1).setScale(0.32).setOrigin(0.5, 0.88);
    this.stage.add([portGfx, this.engineerSprite]);

    // Concise device-aware tip
    const isCoarse = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)')?.matches;
    const tipText = isCoarse
      ? 'Drag Heat Lamps & Cryo-Fans onto chambers • Tap jammed pipes to puff clear!'
      : 'Drag Heat Lamps & Cryo-Fans onto chambers • Click jammed pipes to puff clear!';
    const tip = this.add
      .text(DESIGN_W / 2 + 30, 514, tipText, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '17px',
        color: '#ffe4bc',
      })
      .setOrigin(0.5);
    this.stage.add(tip);

    // High Score badge if saved
    const save = getCachedSave();
    if (save.highScore > 0) {
      const hs = this.add
        .text(970, 574, `BEST SCORE\n${save.highScore}`, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '20px',
          color: '#ffd166',
          align: 'center',
        })
        .setOrigin(0.5);
      this.stage.add(hs);
    }

    // Big Chunky Play Button
    this.playBtnContainer = this.add.container(DESIGN_W / 2 + 20, 586);
    const btnBg = this.add.graphics();
    const drawBtn = (hovered: boolean, pressed: boolean) => {
      btnBg.clear();
      const yOff = pressed ? 4 : 0;
      btnBg.fillStyle(0x7a340e, 1);
      btnBg.fillRoundedRect(-142, -34 + 6, 284, 72, 22);
      btnBg.fillStyle(hovered ? 0xffb347 : 0xf28c28, 1);
      btnBg.fillRoundedRect(-142, -34 + yOff, 284, 72, 22);
      btnBg.lineStyle(4, 0xfff0c9, 1);
      btnBg.strokeRoundedRect(-142, -34 + yOff, 284, 72, 22);
    };
    drawBtn(false, false);

    const btnText = this.add
      .text(0, 0, 'START FACTORY', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '32px',
        color: '#3b1906',
      })
      .setOrigin(0.5);

    this.playBtnContainer.add([btnBg, btnText]);
    this.playBtnContainer.setSize(284, 72);
    this.playBtnContainer.setInteractive({ useHandCursor: true });

    this.playBtnContainer.on('pointerover', () => {
      drawBtn(true, false);
      this.playBtnContainer.setScale(1.04);
    });
    this.playBtnContainer.on('pointerout', () => {
      drawBtn(false, false);
      this.playBtnContainer.setScale(1);
    });
    this.playBtnContainer.on('pointerdown', () => {
      drawBtn(true, true);
      this.startGame();
    });
    this.stage.add(this.playBtnContainer);

    // Keyboard shortcut (Space / Enter)
    const onKeyStart = () => this.startGame();
    this.input.keyboard?.on('keydown-SPACE', onKeyStart);
    this.input.keyboard?.on('keydown-ENTER', onKeyStart);

    // Register layout resize handler
    this.applyLayout(this.scale.width, this.scale.height);
    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.applyLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);

    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      this.input.keyboard?.off('keydown-SPACE', onKeyStart);
      this.input.keyboard?.off('keydown-ENTER', onKeyStart);
    });

    // Update window.game state for playtest inspection
    if (window.game) {
      window.game.state.screen = 'title';
      window.game.state.highScore = save.highScore;
    }
  }

  private startGame(): void {
    if (this.starting) return;
    this.starting = true;
    audioManager.unlockAndStartBgm(this);
    audioManager.playSfx(this, 'sfx_click', 0.6);
    this.scene.start('FactoryScene');
  }

  private applyLayout(w: number, h: number): void {
    // Cover background seamlessly
    const bgScale = Math.max(w / this.bg.width, h / this.bg.height);
    this.bg.setPosition(w / 2, h / 2).setScale(bgScale);

    // Fit 1280x720 stage cleanly centered
    const scale = Math.min(w / DESIGN_W, h / DESIGN_H);
    this.stage.setScale(scale);
    this.stage.setPosition((w - DESIGN_W * scale) / 2, (h - DESIGN_H * scale) / 2);
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.demoTime += dt;

    // Animate demo conveyor belt
    this.beltGfx.clear();
    this.beltGfx.fillStyle(0x4f3a2c, 1);
    this.beltGfx.fillRoundedRect(290, 266, 700, 34, 14);
    this.beltGfx.lineStyle(3, 0xd49a5a, 1);
    this.beltGfx.strokeRoundedRect(290, 266, 700, 34, 14);

    const offset = (this.demoTime * 55) % 28;
    this.beltGfx.lineStyle(3, 0x876a55, 0.8);
    for (let x = 304 + offset; x < 980; x += 28) {
      this.beltGfx.lineBetween(x, 270, x - 6, 296);
    }

    // Demo ingredient cycles across belt: Solid -> Heat Lamp -> Liquid -> Gas -> Cryo Fan -> Solid
    const cycle = (this.demoTime * 0.17) % 1;
    const x = 320 + cycle * 635;
    let temp = -16;
    if (x < 430) {
      temp = -16;
    } else if (x < 710) {
      temp = -16 + ((x - 430) / 280) * 134; // heats up to +118°C
    } else {
      temp = 118 - ((x - 710) / 245) * 136; // cools back to -18°C
    }

    const st = getMatterState(temp);
    const frameIdx = st === 'solid' ? 0 : st === 'liquid' ? 1 : 2;
    this.previewSprite.setFrame(frameIdx);
    const floatY = st === 'gas' ? -14 + Math.sin(this.demoTime * 6) * 5 : 0;
    this.previewSprite.setPosition(x, 272 + floatY);
    this.previewTempBadge.setPosition(x, 306);
    this.previewTempBadge.setText(`${Math.round(temp)}°C ${st.toUpperCase()}`);
    this.previewTempBadge.setColor(getStateColorHex(st));

    // Vibrating molecule particles
    this.previewMolecules.clear();
    const speedMult = st === 'solid' ? 4 : st === 'liquid' ? 9 : 16;
    const spread = st === 'solid' ? 7 : st === 'liquid' ? 13 : 22;
    this.previewMolecules.fillStyle(0xffffff, 0.9);
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + this.demoTime * speedMult * 0.45;
      const jitter = Math.sin(this.demoTime * speedMult * 2.2 + i * 1.9) * (spread * 0.4);
      const px = x + Math.cos(ang) * (spread * 0.65 + jitter);
      const py = 250 + floatY + Math.sin(ang * 1.3) * (spread * 0.55);
      this.previewMolecules.fillCircle(px, py, 3.2);
    }

    // Gentle bounce on engineer mascot
    this.engineerSprite.setY(616 + Math.sin(this.demoTime * 3.2) * 3);
  }
}
