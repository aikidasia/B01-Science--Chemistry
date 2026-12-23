import Phaser from 'phaser';
import { soundManager } from '../audio';
import {
  buildOrder,
  buildTrayForOrder,
  evaluatePad,
  MINERAL_EXHIBITS,
} from '../data/chemistry';
import { persistSaveState, registerAutoSave, vibrateLight } from '../platform';
import { CompoundOrder, IonDef, MineralExhibit, SaveState } from '../types';
import { GalleryModal } from '../ui/galleryModal';

interface PadIonSlot {
  def: IonDef;
  container: Phaser.GameObjects.Container;
  slotIndex: number;
}

interface TrayToken {
  def: IonDef;
  container: Phaser.GameObjects.Container;
  homeX: number;
  homeY: number;
}

const MAX_PAD_IONS = 6;

export class PlayScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private pad!: Phaser.GameObjects.Image;
  private padAura!: Phaser.GameObjects.Graphics;
  private arcGfx!: Phaser.GameObjects.Graphics;
  private hudGfx!: Phaser.GameObjects.Graphics;
  private matchmaker!: Phaser.GameObjects.Sprite;
  private wandGlow!: Phaser.GameObjects.Image;
  private matchmakerSpeech!: Phaser.GameObjects.Text;

  // HUD text & interactive buttons
  private scoreText!: Phaser.GameObjects.Text;
  private orderTitleText!: Phaser.GameObjects.Text;
  private orderDetailText!: Phaser.GameObjects.Text;
  private chargeBadgeBg!: Phaser.GameObjects.Graphics;
  private chargeValueText!: Phaser.GameObjects.Text;
  private chargeHintText!: Phaser.GameObjects.Text;

  private galleryBtn!: Phaser.GameObjects.Container;
  private galleryBtnBg!: Phaser.GameObjects.Graphics;
  private galleryBtnLabel!: Phaser.GameObjects.Text;
  private muteBtn!: Phaser.GameObjects.Container;
  private muteBtnBg!: Phaser.GameObjects.Graphics;
  private muteBtnLabel!: Phaser.GameObjects.Text;

  private bondBtn!: Phaser.GameObjects.Container;
  private bondBtnBg!: Phaser.GameObjects.Graphics;
  private bondBtnLabel!: Phaser.GameObjects.Text;

  private clearBtn!: Phaser.GameObjects.Container;
  private clearBtnBg!: Phaser.GameObjects.Graphics;
  private clearBtnLabel!: Phaser.GameObjects.Text;

  private skipBtn!: Phaser.GameObjects.Container;
  private skipBtnBg!: Phaser.GameObjects.Graphics;
  private skipBtnLabel!: Phaser.GameObjects.Text;

  private cationHeaderText!: Phaser.GameObjects.Text;
  private anionHeaderText!: Phaser.GameObjects.Text;

  // Gameplay state
  private saveState!: SaveState;
  private score = 0;
  private streak = 0;
  private roundIndex = 0;
  private currentOrder!: CompoundOrder;
  private trayCations: IonDef[] = [];
  private trayAnions: IonDef[] = [];
  private trayTokens: TrayToken[] = [];
  private padSlots: PadIonSlot[] = [];

  // Dragging state
  private dragGhost: Phaser.GameObjects.Container | null = null;
  private draggingDef: IonDef | null = null;
  private dragStartX = 0;
  private dragStartY = 0;

  // Layout metrics
  private padX = 0;
  private padY = 0;
  private padRadius = 120;
  private tokenSize = 68;
  private isCompact = false;
  private isPortrait = false;

  // Timers & juice
  private elapsed = 0;
  private busy = false;
  private shockFlash = 0;
  private neutralBeam = 0;
  private galleryModal!: GalleryModal;
  private unsubscribeAutoSave: (() => void) | null = null;
  private sparkEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor() {
    super({ key: 'PlayScene' });
  }

  public init(): void {
    this.score = 0;
    this.streak = 0;
    this.roundIndex = 0;
    this.padSlots = [];
    this.trayTokens = [];
    this.dragGhost = null;
    this.draggingDef = null;
    this.elapsed = 0;
    this.busy = false;
    this.shockFlash = 0;
    this.neutralBeam = 0;
  }

  public create(): void {
    const existingSave = this.registry.get('saveState') as SaveState | undefined;
    this.saveState = existingSave
      ? {
          ...existingSave,
          unlockedExhibits: [...existingSave.unlockedExhibits],
          synthesizedFormulas: [...existingSave.synthesizedFormulas],
        }
      : {
          schemaVersion: 1,
          gems: 0,
          highScore: 0,
          unlockedExhibits: [],
          synthesizedFormulas: [],
          muted: false,
        };

    soundManager.unlockAndStartBgm();

    const w = this.scale.width;
    const h = this.scale.height;

    this.bg = this.add.image(w / 2, h / 2, 'crystal_floor').setDepth(0);
    this.hudGfx = this.add.graphics().setDepth(2);
    this.padAura = this.add.graphics().setDepth(3);
    this.pad = this.add.image(w / 2, h / 2, 'crystal_pad').setDepth(4);
    this.arcGfx = this.add.graphics().setDepth(15);

    // Particle burst emitter for gem synthesis & electro shock
    this.sparkEmitter = this.add
      .particles(0, 0, 'spark_dot', {
        speed: { min: 60, max: 260 },
        scale: { start: 0.7, end: 0 },
        alpha: { start: 1, end: 0 },
        lifespan: 650,
        blendMode: 'ADD',
        emitting: false,
      })
      .setDepth(24);

    // Crystalline Matchmaker sprite + wand orb glow
    this.wandGlow = this.add
      .image(0, 0, 'spark_dot')
      .setDepth(6)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(0xb58cff);

    this.matchmaker = this.add
      .sprite(0, 0, 'matchmaker_idle', 0)
      .setDepth(7)
      .play('matchmaker_hover');

    this.matchmakerSpeech = this.add
      .text(0, 0, 'Tap or drag ions!', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '13px',
        color: '#f5f0ff',
        align: 'center',
        backgroundColor: '#191038cc',
        padding: { x: 8, y: 5 },
      })
      .setOrigin(0.5)
      .setDepth(12);

    // Top HUD texts
    this.scoreText = this.add
      .text(0, 0, 'SCORE 0 · ×1', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '16px',
        color: '#fff2be',
        stroke: '#120826',
        strokeThickness: 4,
      })
      .setOrigin(0, 0.5)
      .setDepth(12);

    this.orderTitleText = this.add
      .text(0, 0, 'ORDER: Sodium Chloride', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '18px',
        color: '#ffe382',
        stroke: '#120826',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(12);

    this.orderDetailText = this.add
      .text(0, 0, 'Pair Na⁺ & Cl⁻  ·  Bonus +15 ◆', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '13px',
        color: '#c9efff',
      })
      .setOrigin(0.5)
      .setDepth(12);

    // Charge meter plate
    this.chargeBadgeBg = this.add.graphics().setDepth(11);
    this.chargeValueText = this.add
      .text(0, 0, 'NET CHARGE: 0', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '19px',
        color: '#e5dcff',
        stroke: '#100722',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(12);

    this.chargeHintText = this.add
      .text(0, 0, 'Place metal (+) and nonmetal (−) ions!', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '13px',
        color: '#c7c0e8',
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(12);

    // Tray section headers
    this.cationHeaderText = this.add
      .text(0, 0, 'METAL CATIONS (+)', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        color: '#ffb07c',
        stroke: '#120826',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(12);

    this.anionHeaderText = this.add
      .text(0, 0, 'NONMETAL ANIONS (−)', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        color: '#7eeaff',
        stroke: '#120826',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(12);

    // Gallery Button (Top Right)
    this.galleryBtn = this.add.container(0, 0).setDepth(14);
    this.galleryBtnBg = this.add.graphics();
    this.galleryBtnLabel = this.add
      .text(0, 0, '◆ 0  GALLERY', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        color: '#ffe58f',
      })
      .setOrigin(0.5);
    this.galleryBtn.add([this.galleryBtnBg, this.galleryBtnLabel]);
    this.galleryBtn.setSize(150, 44).setInteractive({ useHandCursor: true });
    this.galleryBtn.on('pointerdown', () => {
      soundManager.play('click');
      this.openGallery();
    });

    // Mute Button (Top Right)
    this.muteBtn = this.add.container(0, 0).setDepth(14);
    this.muteBtnBg = this.add.graphics();
    this.muteBtnLabel = this.add
      .text(0, 0, this.saveState.muted ? 'MUTE' : 'SFX', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        color: '#e6deff',
      })
      .setOrigin(0.5);
    this.muteBtn.add([this.muteBtnBg, this.muteBtnLabel]);
    this.muteBtn.setSize(56, 44).setInteractive({ useHandCursor: true });
    this.muteBtn.on('pointerdown', () => {
      const muted = soundManager.toggleMute();
      this.saveState.muted = muted;
      this.muteBtnLabel.setText(muted ? 'MUTE' : 'SFX');
      this.drawTopButtons();
      void persistSaveState(this.saveState);
      if (!muted) soundManager.play('click');
    });

    // Action Buttons: BOND, CLEAR, SKIP
    this.bondBtn = this.add.container(0, 0).setDepth(14);
    this.bondBtnBg = this.add.graphics();
    this.bondBtnLabel = this.add
      .text(0, 0, 'BOND!', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '20px',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    this.bondBtn.add([this.bondBtnBg, this.bondBtnLabel]);
    this.bondBtn.setSize(134, 52).setInteractive({ useHandCursor: true });
    this.bondBtn.on('pointerdown', () => this.attemptBond());

    this.clearBtn = this.add.container(0, 0).setDepth(14);
    this.clearBtnBg = this.add.graphics();
    this.clearBtnLabel = this.add
      .text(0, 0, 'CLEAR', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        color: '#e0d6ff',
      })
      .setOrigin(0.5);
    this.clearBtn.add([this.clearBtnBg, this.clearBtnLabel]);
    this.clearBtn.setSize(134, 44).setInteractive({ useHandCursor: true });
    this.clearBtn.on('pointerdown', () => this.clearPad(true));

    this.skipBtn = this.add.container(0, 0).setDepth(14);
    this.skipBtnBg = this.add.graphics();
    this.skipBtnLabel = this.add
      .text(0, 0, 'NEW ORDER', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        color: '#b6e6ff',
      })
      .setOrigin(0.5);
    this.skipBtn.add([this.skipBtnBg, this.skipBtnLabel]);
    this.skipBtn.setSize(134, 44).setInteractive({ useHandCursor: true });
    this.skipBtn.on('pointerdown', () => {
      if (this.busy) return;
      soundManager.play('click');
      this.clearPad(false);
      this.roundIndex += 1;
      this.loadRound();
    });

    // Global pointer handlers for drag-and-drop
    this.input.on('pointermove', this.onPointerMove, this);
    this.input.on('pointerup', this.onPointerUp, this);

    // Keyboard shortcuts for desktop accessibility
    this.input.keyboard?.on('keydown-ENTER', () => this.attemptBond());
    this.input.keyboard?.on('keydown-SPACE', () => this.attemptBond());
    this.input.keyboard?.on('keydown-BACKSPACE', () => this.removeLastIon());
    this.input.keyboard?.on('keydown-C', () => this.clearPad(true));
    this.input.keyboard?.on('keydown-G', () => {
      if (this.galleryModal.openState) this.galleryModal.close();
      else this.openGallery();
    });

    // Mineral Gallery Modal
    this.galleryModal = new GalleryModal({
      getSave: () => this.saveState,
      onUnlock: (exhibit: MineralExhibit, paidCost: number) => {
        this.saveState.gems = Math.max(0, this.saveState.gems - paidCost);
        if (!this.saveState.unlockedExhibits.includes(exhibit.id)) {
          this.saveState.unlockedExhibits.push(exhibit.id);
        }
        this.registry.set('saveState', this.saveState);
        void persistSaveState(this.saveState);
        this.refreshHudText();
        this.syncWindowState();
      },
      onClose: () => {
        this.syncWindowState();
      },
    });

    // Register auto-save
    this.unsubscribeAutoSave = registerAutoSave(() => this.saveState);

    // Load first compound order & layout
    this.loadRound();
    this.layout(w, h);

    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
      this.input.off('pointermove', this.onPointerMove, this);
      this.input.off('pointerup', this.onPointerUp, this);
      this.unsubscribeAutoSave?.();
      this.unsubscribeAutoSave = null;
      this.galleryModal?.close();
    });

    this.syncWindowState();
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layout(gameSize.width, gameSize.height);
  }

  private openGallery(): void {
    this.galleryModal.open();
    this.syncWindowState();
  }

  private loadRound(): void {
    this.currentOrder = buildOrder(this.roundIndex);
    const tray = buildTrayForOrder(this.currentOrder);
    this.trayCations = tray.cations;
    this.trayAnions = tray.anions;
    this.rebuildTrayTokens();
    this.refreshOrderBanner();
    this.refreshChargeUI();
    this.layout(this.scale.width, this.scale.height);
    this.syncWindowState();
  }

  private rebuildTrayTokens(): void {
    for (const t of this.trayTokens) {
      t.container.destroy();
    }
    this.trayTokens = [];

    const allDefs = [...this.trayCations, ...this.trayAnions];
    for (const def of allDefs) {
      const container = this.createIonTokenContainer(def, this.tokenSize, true);
      container.setDepth(16);
      const hitRadius = Math.max(36, this.tokenSize * 0.56);
      container.setSize(hitRadius * 2, hitRadius * 2);
      container.setInteractive({ useHandCursor: true });

      container.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        if (this.busy || this.galleryModal.openState) return;
        soundManager.unlockAndStartBgm();
        this.startDraggingIon(def, pointer.x, pointer.y);
      });

      this.trayTokens.push({ def, container, homeX: 0, homeY: 0 });
    }
  }

  private createIonTokenContainer(
    def: IonDef,
    size: number,
    showNameCaption: boolean
  ): Phaser.GameObjects.Container {
    const c = this.add.container(0, 0);
    const gemKey = def.kind === 'cation' ? 'cation_gem' : 'anion_gem';
    const gem = this.add.image(0, 0, gemKey).setDisplaySize(size, size);

    const symFontSize = Math.round(size * 0.34);
    const chgFontSize = Math.round(size * 0.21);

    const sym = this.add
      .text(-size * 0.08, size * 0.04, def.symbol, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: `${symFontSize}px`,
        color: '#ffffff',
        stroke: '#16092c',
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    const chg = this.add
      .text(size * 0.2, -size * 0.16, def.chargeLabel, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: `${chgFontSize}px`,
        color: def.kind === 'cation' ? '#ffe89c' : '#a8f9ff',
        stroke: '#14082a',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    c.add([gem, sym, chg]);

    if (showNameCaption) {
      const caption = this.add
        .text(0, size * 0.54, def.name, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '12px',
          color: '#e5dcff',
          stroke: '#100722',
          strokeThickness: 3,
        })
        .setOrigin(0.5, 0);
      caption.setName('caption');
      c.add(caption);
    }

    return c;
  }

  private startDraggingIon(def: IonDef, x: number, y: number): void {
    this.draggingDef = def;
    this.dragStartX = x;
    this.dragStartY = y;

    if (this.dragGhost) {
      this.dragGhost.destroy();
    }
    this.dragGhost = this.createIonTokenContainer(def, this.tokenSize * 1.08, false)
      .setPosition(x, y)
      .setDepth(30)
      .setAlpha(0.95);
    soundManager.play('click', def.kind === 'cation' ? 1.08 : 0.94);
  }

  private onPointerMove(pointer: Phaser.Input.Pointer): void {
    if (!this.dragGhost) return;
    this.dragGhost.setPosition(pointer.x, pointer.y);
  }

  private onPointerUp(pointer: Phaser.Input.Pointer): void {
    if (!this.draggingDef || !this.dragGhost) return;
    const def = this.draggingDef;
    const distMoved = Phaser.Math.Distance.Between(this.dragStartX, this.dragStartY, pointer.x, pointer.y);
    const distToPad = Phaser.Math.Distance.Between(pointer.x, pointer.y, this.padX, this.padY);

    this.dragGhost.destroy();
    this.dragGhost = null;
    this.draggingDef = null;

    // Accept either a quick tap/click (< 16px movement) OR dropping near the crystal pad
    if (distMoved < 16 || distToPad <= this.padRadius * 1.45) {
      this.addIonToPad(def, pointer.x, pointer.y);
    }
  }

  private addIonToPad(def: IonDef, startX: number, startY: number): void {
    if (this.busy) return;

    if (this.padSlots.length >= MAX_PAD_IONS) {
      // Pad is full & unbalanced -> trigger Electro Shock!
      this.triggerElectroShock('Pad overloaded! Net charge was not 0.');
      return;
    }

    const slotIndex = this.padSlots.length;
    const ionSize = Math.max(46, Math.min(72, this.padRadius * 0.56));
    const container = this.createIonTokenContainer(def, ionSize, false)
      .setPosition(startX, startY)
      .setDepth(18)
      .setScale(0.5);

    container.setSize(ionSize, ionSize).setInteractive({ useHandCursor: true });

    const slotObj: PadIonSlot = { def, container, slotIndex };
    container.on('pointerdown', () => {
      if (this.busy || this.galleryModal.openState) return;
      this.removePadSlot(slotObj);
    });

    this.padSlots.push(slotObj);
    this.repositionPadSlots(true);

    soundManager.play('place', 0.92 + this.padSlots.length * 0.05);
    vibrateLight(12);

    this.refreshChargeUI();
    this.syncWindowState();
  }

  private removePadSlot(target: PadIonSlot): void {
    const idx = this.padSlots.indexOf(target);
    if (idx === -1) return;
    this.padSlots.splice(idx, 1);

    this.tweens.add({
      targets: target.container,
      scale: 0.2,
      alpha: 0,
      duration: 140,
      onComplete: () => target.container.destroy(),
    });

    soundManager.play('remove');
    this.repositionPadSlots(true);
    this.refreshChargeUI();
    this.syncWindowState();
  }

  private removeLastIon(): void {
    if (this.busy || this.padSlots.length === 0) return;
    const last = this.padSlots[this.padSlots.length - 1];
    this.removePadSlot(last);
  }

  private clearPad(playSfx: boolean): void {
    if (this.busy) return;
    if (this.padSlots.length === 0) return;
    for (const s of this.padSlots) {
      s.container.destroy();
    }
    this.padSlots = [];
    if (playSfx) soundManager.play('remove');
    this.refreshChargeUI();
    this.syncWindowState();
  }

  private repositionPadSlots(animate: boolean): void {
    const count = this.padSlots.length;
    const ringR = count <= 1 ? 0 : Math.min(this.padRadius * 0.48, 36 + count * 9);

    this.padSlots.forEach((slot, i) => {
      slot.slotIndex = i;
      const angle = count === 2 ? i * Math.PI : -Math.PI / 2 + (i / Math.max(1, count)) * Math.PI * 2;
      const tx = this.padX + Math.cos(angle) * ringR;
      const ty = this.padY + Math.sin(angle) * ringR;

      if (animate) {
        this.tweens.add({
          targets: slot.container,
          x: tx,
          y: ty,
          scale: 1,
          duration: 200,
          ease: 'Back.easeOut',
        });
      } else {
        slot.container.setPosition(tx, ty).setScale(1);
      }
    });
  }

  private attemptBond(): void {
    if (this.busy || this.galleryModal.openState) return;
    if (this.padSlots.length === 0) {
      this.showFloatingBanner('Place ions on the pad first!', '#ffd466');
      soundManager.play('click', 0.8);
      return;
    }

    const evalRes = evaluatePad(this.padSlots.map((s) => s.def));
    if (!evalRes.isValidNeutral) {
      this.triggerElectroShock(evalRes.reason);
      return;
    }

    // SUCCESSFUL NEUTRAL IONIC BOND!
    this.busy = true;
    soundManager.play('bond');
    vibrateLight(28);

    const isOrderMatch = evalRes.formulaPlain === this.currentOrder.formulaPlain;
    const mineralMatch = MINERAL_EXHIBITS.find((m) => m.formulaPlain === evalRes.formulaPlain);
    const isNewFormula = !this.saveState.synthesizedFormulas.includes(evalRes.formulaPlain);
    if (isNewFormula) {
      this.saveState.synthesizedFormulas.push(evalRes.formulaPlain);
    }

    this.streak += 1;
    const basePoints = 50 + (evalRes.cationCount + evalRes.anionCount) * 15;
    const streakBonus = Math.min(this.streak, 5);
    const gainedScore = basePoints * streakBonus + (isOrderMatch ? 100 : 0);
    const baseGems = 10 + (evalRes.cationCount + evalRes.anionCount) * 3;
    const gainedGems = baseGems + (isOrderMatch ? this.currentOrder.bonusGems : 0) + (isNewFormula ? 5 : 0);

    this.score += gainedScore;
    this.saveState.gems += gainedGems;
    if (this.score > this.saveState.highScore) {
      this.saveState.highScore = this.score;
    }
    this.registry.set('saveState', this.saveState);
    void persistSaveState(this.saveState);

    // Swirl all pad ions into the center and burst into crystal particles!
    const slotsToClear = [...this.padSlots];
    for (const s of slotsToClear) {
      this.tweens.add({
        targets: s.container,
        x: this.padX,
        y: this.padY,
        scale: 0.25,
        angle: 180,
        alpha: 0,
        duration: 360,
        ease: 'Cubic.easeIn',
        onComplete: () => s.container.destroy(),
      });
    }
    this.padSlots = [];

    this.time.delayedCall(260, () => {
      this.sparkEmitter.setParticleTint([0xffe58f, 0x7dffce, 0x7eeaff, 0xff9ef5]);
      this.sparkEmitter.explode(36, this.padX, this.padY);

      const subtitle = isOrderMatch
        ? `ORDER COMPLETE!  +${gainedGems} ◆`
        : `+${gainedGems} ◆  ${evalRes.simplified ? '(Simplified ratio!)' : ''}`;
      this.showFloatingBanner(`${evalRes.formulaDisplay}  ${evalRes.compoundName}\n${subtitle}`, '#7dffce');

      if (mineralMatch && !this.saveState.unlockedExhibits.includes(mineralMatch.id)) {
        this.matchmakerSpeech.setText(`★ ${mineralMatch.mineralName} 50% off in Gallery!`);
      } else {
        this.matchmakerSpeech.setText(`Sparkling ${evalRes.formulaDisplay}!`);
      }

      this.refreshHudText();
      this.refreshChargeUI();
      this.syncWindowState();
    });

    this.time.delayedCall(920, () => {
      this.busy = false;
      if (isOrderMatch) {
        this.roundIndex += 1;
        this.loadRound();
      }
      this.syncWindowState();
    });
  }

  private triggerElectroShock(reason: string): void {
    this.busy = true;
    this.shockFlash = 0.45;
    this.streak = 0;
    this.score = Math.max(0, this.score - 10);

    soundManager.play('shock');
    vibrateLight(40);
    this.cameras.main.shake(200, 0.009);

    this.sparkEmitter.setParticleTint([0xff5c8a, 0xffb347, 0xd966ff]);
    this.sparkEmitter.explode(24, this.padX, this.padY);

    // Repel all ions outward off the pad!
    const slots = [...this.padSlots];
    this.padSlots = [];
    for (const s of slots) {
      const ang = Phaser.Math.Angle.Between(this.padX, this.padY, s.container.x, s.container.y) + (Math.random() - 0.5) * 0.5;
      this.tweens.add({
        targets: s.container,
        x: s.container.x + Math.cos(ang) * 140,
        y: s.container.y + Math.sin(ang) * 140,
        alpha: 0,
        scale: 0.3,
        duration: 320,
        ease: 'Quad.easeOut',
        onComplete: () => s.container.destroy(),
      });
    }

    this.showFloatingBanner(`⚡ ELECTRO SHOCK! (−10)\n${reason}`, '#ff85a2');
    this.matchmakerSpeech.setText('Zzzap! Balance to 0!');
    this.refreshHudText();
    this.refreshChargeUI();
    this.syncWindowState();

    this.time.delayedCall(460, () => {
      this.busy = false;
      this.syncWindowState();
    });
  }

  private showFloatingBanner(message: string, color: string): void {
    const txt = this.add
      .text(this.padX, this.padY - this.padRadius * 0.2, message, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: this.isCompact ? '18px' : '24px',
        color,
        align: 'center',
        stroke: '#120726',
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setDepth(28);

    this.tweens.add({
      targets: txt,
      y: txt.y - 54,
      alpha: { from: 1, to: 0 },
      duration: 1250,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  private refreshOrderBanner(): void {
    const c = this.currentOrder.cationId;
    const a = this.currentOrder.anionId;
    const cIon = this.trayCations.find((x) => x.id === c);
    const aIon = this.trayAnions.find((x) => x.id === a);
    const mineral = this.currentOrder.mineralId
      ? MINERAL_EXHIBITS.find((m) => m.id === this.currentOrder.mineralId)
      : undefined;

    const tag = mineral ? ` · ★ ${mineral.mineralName}` : '';
    this.orderTitleText.setText(`ORDER: ${this.currentOrder.compoundName}${tag}`);
    this.orderDetailText.setText(
      `Pair ${cIon?.symbol ?? c}${cIon?.chargeLabel ?? '+'} & ${aIon?.symbol ?? a}${aIon?.chargeLabel ?? '−'}  ·  Bonus +${this.currentOrder.bonusGems} ◆`
    );
  }

  private refreshHudText(): void {
    const mult = Math.min(Math.max(1, this.streak + 1), 5);
    this.scoreText.setText(`SCORE ${this.score} · ×${mult}`);
    const unlockedCount = this.saveState.unlockedExhibits.length;
    this.galleryBtnLabel.setText(`◆ ${this.saveState.gems}  GALLERY ${unlockedCount}/${MINERAL_EXHIBITS.length}`);
    this.drawTopButtons();
  }

  private refreshChargeUI(): void {
    const evalRes = evaluatePad(this.padSlots.map((s) => s.def));
    const chargeStr =
      evalRes.netCharge > 0 ? `+${evalRes.netCharge}` : evalRes.netCharge < 0 ? `−${Math.abs(evalRes.netCharge)}` : '0';

    if (this.padSlots.length === 0) {
      this.chargeValueText.setText('NET CHARGE: 0').setColor('#d9d0ff');
      this.chargeHintText.setText('Tap or drag cations (+) and anions (−) onto the pad').setColor('#c2b8e8');
      this.wandGlow.setTint(0xb58cff);
      this.matchmakerSpeech.setText('Ready to bond!');
    } else if (evalRes.isValidNeutral) {
      this.chargeValueText.setText(`NET CHARGE: 0 ✓  (${evalRes.formulaDisplay})`).setColor('#7dffce');
      this.chargeHintText.setText(`${evalRes.compoundName} — Press BOND!`).setColor('#a8ffe0');
      this.wandGlow.setTint(0x63ffbd);
      this.matchmakerSpeech.setText(`Perfect 0! Bond ${evalRes.formulaDisplay}!`);
    } else if (evalRes.netCharge > 0) {
      this.chargeValueText.setText(`NET CHARGE: ${chargeStr}`).setColor('#ff9d76');
      this.chargeHintText.setText(evalRes.reason).setColor('#ffd4b8');
      this.wandGlow.setTint(0xff7b54);
      this.matchmakerSpeech.setText(`Too positive (${chargeStr})!`);
    } else if (evalRes.netCharge < 0) {
      this.chargeValueText.setText(`NET CHARGE: ${chargeStr}`).setColor('#7ee8ff');
      this.chargeHintText.setText(evalRes.reason).setColor('#bfefff');
      this.wandGlow.setTint(0x4dd0e1);
      this.matchmakerSpeech.setText(`Too negative (${chargeStr})!`);
    } else {
      this.chargeValueText.setText('NET CHARGE: 0').setColor('#ffd466');
      this.chargeHintText.setText(evalRes.reason).setColor('#ffe7a8');
      this.wandGlow.setTint(0xffc83d);
      this.matchmakerSpeech.setText('One metal + one nonmetal!');
    }

    this.drawActionButtons(evalRes.isValidNeutral, this.padSlots.length > 0);
    this.drawChargePlate(evalRes.isValidNeutral, evalRes.netCharge, this.padSlots.length > 0);
  }

  private drawTopButtons(): void {
    const canAffordAny = MINERAL_EXHIBITS.some((ex) => {
      if (this.saveState.unlockedExhibits.includes(ex.id)) return false;
      const syn = this.saveState.synthesizedFormulas.includes(ex.formulaPlain);
      const cost = syn ? Math.ceil(ex.cost * 0.5) : ex.cost;
      return this.saveState.gems >= cost;
    });

    const gw = this.isCompact ? 154 : 188;
    const gh = 42;
    this.galleryBtn.setSize(gw, gh);
    this.galleryBtnBg.clear();
    this.galleryBtnBg.fillStyle(canAffordAny ? 0x452b85 : 0x24174a, 0.94);
    this.galleryBtnBg.fillRoundedRect(-gw / 2, -gh / 2, gw, gh, 12);
    this.galleryBtnBg.lineStyle(2, canAffordAny ? 0xffd466 : 0x9b74ff, 1);
    this.galleryBtnBg.strokeRoundedRect(-gw / 2, -gh / 2, gw, gh, 12);

    const mw = 54;
    const mh = 42;
    this.muteBtn.setSize(mw, mh);
    this.muteBtnBg.clear();
    this.muteBtnBg.fillStyle(0x211644, 0.92);
    this.muteBtnBg.fillRoundedRect(-mw / 2, -mh / 2, mw, mh, 12);
    this.muteBtnBg.lineStyle(1.5, 0x8f6de8, 0.9);
    this.muteBtnBg.strokeRoundedRect(-mw / 2, -mh / 2, mw, mh, 12);
  }

  private drawActionButtons(isReadyNeutral: boolean, hasIons: boolean): void {
    const bw = this.isCompact ? 112 : 138;
    const bh = this.isCompact ? 46 : 52;
    const sh = this.isCompact ? 38 : 44;

    this.bondBtn.setSize(bw, bh);
    this.bondBtnBg.clear();
    if (isReadyNeutral) {
      this.bondBtnBg.fillStyle(0x28c98e, 1);
      this.bondBtnBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 14);
      this.bondBtnBg.lineStyle(3, 0xb8ffdf, 1);
      this.bondBtnBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 14);
      this.bondBtnLabel.setText('BOND!').setColor('#07261a');
    } else if (hasIons) {
      this.bondBtnBg.fillStyle(0x4b2a7a, 0.95);
      this.bondBtnBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 14);
      this.bondBtnBg.lineStyle(2, 0xc78cff, 0.9);
      this.bondBtnBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 14);
      this.bondBtnLabel.setText('BOND').setColor('#f0e5ff');
    } else {
      this.bondBtnBg.fillStyle(0x241942, 0.85);
      this.bondBtnBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 14);
      this.bondBtnBg.lineStyle(1.5, 0x6b569e, 0.7);
      this.bondBtnBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 14);
      this.bondBtnLabel.setText('BOND').setColor('#9184b8');
    }

    this.clearBtn.setSize(bw, sh);
    this.clearBtnBg.clear();
    this.clearBtnBg.fillStyle(0x241748, 0.92);
    this.clearBtnBg.fillRoundedRect(-bw / 2, -sh / 2, bw, sh, 12);
    this.clearBtnBg.lineStyle(1.5, 0x9b74ff, 0.85);
    this.clearBtnBg.strokeRoundedRect(-bw / 2, -sh / 2, bw, sh, 12);

    this.skipBtn.setSize(bw, sh);
    this.skipBtnBg.clear();
    this.skipBtnBg.fillStyle(0x1b1a46, 0.92);
    this.skipBtnBg.fillRoundedRect(-bw / 2, -sh / 2, bw, sh, 12);
    this.skipBtnBg.lineStyle(1.5, 0x66c4ff, 0.85);
    this.skipBtnBg.strokeRoundedRect(-bw / 2, -sh / 2, bw, sh, 12);
  }

  private drawChargePlate(isNeutral: boolean, netCharge: number, hasIons: boolean): void {
    const g = this.chargeBadgeBg;
    g.clear();
    const plateW = Math.min(this.scale.width - 28, this.isCompact ? 340 : 410);
    const plateH = this.isCompact ? 46 : 54;
    const cx = this.chargeValueText.x;
    const cy = this.chargeValueText.y + (this.isCompact ? 8 : 11);

    const borderColor = !hasIons
      ? 0x7c5fd1
      : isNeutral
      ? 0x4df2b2
      : netCharge > 0
      ? 0xff8a5c
      : 0x4dd0e1;

    g.fillStyle(0x130c2e, 0.9);
    g.fillRoundedRect(cx - plateW / 2, cy - plateH / 2, plateW, plateH, 14);
    g.lineStyle(2, borderColor, 0.95);
    g.strokeRoundedRect(cx - plateW / 2, cy - plateH / 2, plateW, plateH, 14);
  }

  private layout(w: number, h: number): void {
    this.isCompact = h < 500 || w < 700;
    this.isPortrait = h > w * 1.05;

    const bgScale = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(w / 2, h / 2).setScale(bgScale);

    // Top bar geometry (leave safe room at top-left on phone viewports)
    const leftSafe = w < 900 && h < 500 ? 56 : 16;
    const topY = this.isCompact ? 26 : 34;

    this.scoreText.setFontSize(this.isCompact ? 13 : 16).setPosition(leftSafe + 10, topY);

    const muteW = 54;
    const galW = this.isCompact ? 154 : 188;
    this.muteBtn.setPosition(w - 14 - muteW / 2, topY);
    this.galleryBtn.setPosition(this.muteBtn.x - muteW / 2 - 8 - galW / 2, topY);
    this.galleryBtnLabel.setFontSize(this.isCompact ? 12 : 14);

    // Order banner: centered in top bar when wide enough (desktop & landscape phone), stacked below on narrow screens
    const orderInTopBar = w >= 740;
    const orderY = orderInTopBar ? topY + 2 : topY + 46;
    const orderX = orderInTopBar ? (leftSafe + 145 + (this.galleryBtn.x - galW / 2)) / 2 : w / 2;
    this.orderTitleText.setFontSize(this.isCompact ? 14 : 18).setPosition(orderX, orderY - 9);
    this.orderDetailText.setFontSize(this.isCompact ? 11 : 13).setPosition(orderX, orderY + 10);

    // Bottom tray region
    const trayH = this.isCompact ? 92 : 126;
    const trayTop = h - trayH;

    // Center arena region
    const arenaTop = orderY + (this.isCompact ? 26 : 32);
    const chargeAreaH = this.isCompact ? 50 : 66;
    const arenaBottom = trayTop - chargeAreaH;
    const arenaH = Math.max(120, arenaBottom - arenaTop);

    this.padX = w / 2;
    this.padY = arenaTop + arenaH * 0.5;
    const padSize = Math.min(w * (this.isPortrait ? 0.56 : 0.34), arenaH * 0.96, 290);
    this.padRadius = padSize * 0.5;
    this.pad.setPosition(this.padX, this.padY).setDisplaySize(padSize, padSize);

    // Matchmaker on the left of the pad
    const mmScale = Math.max(0.24, Math.min(0.46, (padSize * 0.85) / 512));
    const mmX = this.isPortrait
      ? Math.max(58, this.padX - this.padRadius - 30)
      : Math.max(92, this.padX - this.padRadius - Math.min(130, w * 0.13));
    const mmY = this.padY;
    this.matchmaker.setPosition(mmX, mmY).setScale(mmScale);
    this.wandGlow
      .setPosition(mmX - padSize * 0.14, mmY - padSize * 0.04)
      .setDisplaySize(padSize * 0.24, padSize * 0.24);
    this.matchmakerSpeech
      .setPosition(mmX, mmY + padSize * 0.44)
      .setFontSize(this.isCompact ? 11 : 13)
      .setVisible(!this.isPortrait && h >= 420);

    // Action buttons on the right of the pad (or below on portrait)
    const rightX = Math.min(w - 76, this.padX + this.padRadius + Math.min(130, w * 0.13));
    if (this.isPortrait) {
      const btnY = arenaBottom + 4;
      this.bondBtn.setPosition(w / 2, btnY);
      this.clearBtn.setPosition(w / 2 - 120, btnY);
      this.skipBtn.setPosition(w / 2 + 120, btnY);
    } else {
      const gap = this.isCompact ? 46 : 56;
      this.bondBtn.setPosition(rightX, this.padY - gap);
      this.clearBtn.setPosition(rightX, this.padY);
      this.skipBtn.setPosition(rightX, this.padY + gap);
    }

    // Charge plate right below the pad
    const chargeY = this.isPortrait ? this.padY + this.padRadius + 24 : arenaBottom + (this.isCompact ? 15 : 20);
    this.chargeValueText.setFontSize(this.isCompact ? 14 : 18).setPosition(this.padX, chargeY);
    this.chargeHintText.setFontSize(this.isCompact ? 11 : 13).setPosition(this.padX, chargeY + (this.isCompact ? 16 : 21));

    // Tray layout: 3 cations on left half, 3 anions on right half
    const halfW = w / 2;
    this.tokenSize = Math.max(46, Math.min(68, (halfW - 44) / 3.4, trayH * 0.56));
    const trayCenterY = trayTop + (this.isCompact ? trayH * 0.56 : trayH * 0.50);

    this.cationHeaderText.setPosition(w * 0.25, trayTop + 13).setFontSize(this.isCompact ? 11 : 13);
    this.anionHeaderText.setPosition(w * 0.75, trayTop + 13).setFontSize(this.isCompact ? 11 : 13);

    const spacing = Math.min(92, (halfW - 36) / 3);
    const catStart = w * 0.25 - spacing;
    const aniStart = w * 0.75 - spacing;

    let cIdx = 0;
    let aIdx = 0;
    for (const t of this.trayTokens) {
      const x = t.def.kind === 'cation' ? catStart + cIdx++ * spacing : aniStart + aIdx++ * spacing;
      t.homeX = x;
      t.homeY = trayCenterY;
      t.container.setPosition(x, trayCenterY);
      const scaleFactor = this.tokenSize / 68;
      t.container.setScale(scaleFactor);
      const cap = t.container.getByName('caption') as Phaser.GameObjects.Text | null;
      if (cap) cap.setVisible(!this.isCompact);
    }

    // Draw diegetic HUD plates (top bar + bottom tray dock)
    this.hudGfx.clear();

    // Score backing plate
    const scorePillW = this.isCompact ? 124 : 150;
    this.hudGfx.fillStyle(0x160e36, 0.88);
    this.hudGfx.fillRoundedRect(leftSafe, topY - 19, scorePillW, 38, 12);
    this.hudGfx.lineStyle(1.5, 0x9b74ff, 0.75);
    this.hudGfx.strokeRoundedRect(leftSafe, topY - 19, scorePillW, 38, 12);

    // Order banner plate
    const maxOrderW = orderInTopBar
      ? Math.max(200, (this.galleryBtn.x - galW / 2) - (leftSafe + scorePillW) - 20)
      : w - 24;
    const bannerW = Math.min(maxOrderW, 400);
    if (bannerW > 180) {
      this.hudGfx.fillStyle(0x160e36, 0.88);
      this.hudGfx.fillRoundedRect(orderX - bannerW / 2, orderY - 22, bannerW, 44, 14);
      this.hudGfx.lineStyle(1.5, 0xffd466, 0.75);
      this.hudGfx.strokeRoundedRect(orderX - bannerW / 2, orderY - 22, bannerW, 44, 14);
    }
    // Bottom tray dock
    this.hudGfx.fillStyle(0x110a29, 0.9);
    this.hudGfx.fillRoundedRect(10, trayTop, w - 20, trayH - 6, 16);
    this.hudGfx.lineStyle(1.5, 0x8e67e8, 0.65);
    this.hudGfx.strokeRoundedRect(10, trayTop, w - 20, trayH - 6, 16);
    // Center divider in tray
    this.hudGfx.lineStyle(1, 0x7256b8, 0.5);
    this.hudGfx.beginPath();
    this.hudGfx.moveTo(w / 2, trayTop + 12);
    this.hudGfx.lineTo(w / 2, h - 14);
    this.hudGfx.strokePath();

    this.repositionPadSlots(false);
    this.refreshHudText();
    this.refreshChargeUI();
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.elapsed += dt;
    if (this.shockFlash > 0) this.shockFlash = Math.max(0, this.shockFlash - dt);

    const evalRes = evaluatePad(this.padSlots.map((s) => s.def));
    this.neutralBeam = Phaser.Math.Linear(this.neutralBeam, evalRes.isValidNeutral ? 1 : 0, dt * 6);

    // Subtle wand glow pulse
    const glowPulse = 0.68 + 0.32 * Math.sin(this.elapsed * 5.2);
    this.wandGlow.setAlpha(glowPulse);

    // Gentle button pulse when ready to bond
    if (evalRes.isValidNeutral && !this.busy) {
      this.bondBtn.setScale(1 + 0.045 * Math.sin(this.elapsed * 6.5));
    } else {
      this.bondBtn.setScale(1);
    }

    // Draw crystal pad aura & live crackling electrostatic arcs
    this.padAura.clear();
    if (this.shockFlash > 0) {
      this.padAura.lineStyle(6, 0xff4d79, this.shockFlash * 2);
      this.padAura.strokeCircle(this.padX, this.padY, this.padRadius * 1.08);
    } else if (evalRes.isValidNeutral) {
      this.padAura.lineStyle(5, 0x5effc4, 0.55 + 0.35 * Math.sin(this.elapsed * 7));
      this.padAura.strokeCircle(this.padX, this.padY, this.padRadius * 1.05);
    } else if (this.padSlots.length > 0) {
      const col = evalRes.netCharge > 0 ? 0xff8a5c : evalRes.netCharge < 0 ? 0x4dd0e1 : 0xffd466;
      this.padAura.lineStyle(3, col, 0.4 + 0.25 * Math.sin(this.elapsed * 5));
      this.padAura.strokeCircle(this.padX, this.padY, this.padRadius * 1.04);
    }

    this.arcGfx.clear();
    // Draw beam from matchmaker wand to pad when neutral
    if (this.neutralBeam > 0.05) {
      this.drawJaggedArc(
        this.wandGlow.x,
        this.wandGlow.y,
        this.padX,
        this.padY,
        0x7dffce,
        0.55 * this.neutralBeam,
        3
      );
    }

    // Draw electrostatic arcs between ions on the pad
    for (let i = 0; i < this.padSlots.length; i++) {
      for (let j = i + 1; j < this.padSlots.length; j++) {
        const a = this.padSlots[i];
        const b = this.padSlots[j];
        if (a.def.kind !== b.def.kind) {
          const col = evalRes.isValidNeutral ? 0x9effdb : 0x80eaff;
          this.drawJaggedArc(a.container.x, a.container.y, b.container.x, b.container.y, col, 0.65, 2.2);
        }
      }
    }
  }

  private drawJaggedArc(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: number,
    alpha: number,
    width: number
  ): void {
    const segments = 5;
    this.arcGfx.lineStyle(width, color, alpha);
    this.arcGfx.beginPath();
    this.arcGfx.moveTo(x1, y1);
    for (let s = 1; s < segments; s++) {
      const t = s / segments;
      const jitter = Math.sin(this.elapsed * 28 + s * 3.7 + x1 * 0.05) * 8;
      const mx = Phaser.Math.Linear(x1, x2, t) + jitter;
      const my = Phaser.Math.Linear(y1, y2, t) - jitter * 0.7;
      this.arcGfx.lineTo(mx, my);
    }
    this.arcGfx.lineTo(x2, y2);
    this.arcGfx.strokePath();
  }

  private syncWindowState(): void {
    if (!window.game) return;
    const evalRes = evaluatePad(this.padSlots.map((s) => s.def));
    window.game.state = {
      screen: 'playing',
      score: this.score,
      gems: this.saveState.gems,
      streak: this.streak,
      netCharge: evalRes.netCharge,
      padCount: this.padSlots.length,
      unlockedCount: this.saveState.unlockedExhibits.length,
      galleryOpen: this.galleryModal?.openState ?? false,
      targetFormula: this.currentOrder?.formulaPlain ?? '',
      lives: 3,
      player: { x: Math.round(this.matchmaker.x), y: Math.round(this.matchmaker.y) },
    };
  }
}
