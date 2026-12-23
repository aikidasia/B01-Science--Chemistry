import Phaser from 'phaser';
import { cafeAudio } from '../audio';
import {
  createBeaker,
  evaluateOrder,
  generateCustomerOrder,
  getSolubility,
  GRAPH_MAX_GRAMS,
  GRAPH_MAX_TEMP,
  resetBeaker,
  scoopSolute,
  SOLUTE_LIST,
  SOLUTES,
  stepBeaker,
  triggerManualStir,
} from '../chemistry';
import {
  DEFAULT_SAVE,
  hapticTap,
  persistSaveData,
  registerAutoSave,
} from '../platform';
import {
  BeakerState,
  CustomerSlot,
  SaveData,
  ShiftSummary,
  SoluteId,
} from '../types';

const SHIFT_DURATION_SEC = 90;
const LOGICAL_W = 1280;
const LOGICAL_H = 720;

interface FloatingToast {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
  maxLife: number;
}

interface BeakerParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: number;
  alpha: number;
  life: number;
  maxLife: number;
  beakerIdx: number;
}

export class CafeScene extends Phaser.Scene {
  private save!: SaveData;
  private shiftTimeLeft = SHIFT_DURATION_SEC;
  private shiftEnding = false;
  private ordersServed = 0;
  private vipsServed = 0;
  private spillsCreated = 0;
  private spillsCleaned = 0;
  private shiftCoinsEarned = 0;

  private beakers: BeakerState[] = [];
  private activeBeakerIdx = 0;
  private selectedSolute: SoluteId = 'sucrose';

  private slots: CustomerSlot[] = [];
  private selectedSlotIdx = 0;
  private spawnCooldown = 1.0;

  private bg!: Phaser.GameObjects.Image;
  private stage!: Phaser.GameObjects.Container;
  private hudContainer!: Phaser.GameObjects.Container;
  private guideContainer!: Phaser.GameObjects.Container;
  private guideVisible = false;

  // Dynamic graphics layers inside stage (1280x720 logical coordinates)
  private graphGfx!: Phaser.GameObjects.Graphics;
  private beakerLiquidGfx!: Phaser.GameObjects.Graphics;
  private eqGlowGfx!: Phaser.GameObjects.Graphics;
  private hoverTooltipBg!: Phaser.GameObjects.Rectangle;
  private hoverTooltipTxt!: Phaser.GameObjects.Text;
  private graphStatePillBg!: Phaser.GameObjects.Rectangle;
  private graphStatePillTxt!: Phaser.GameObjects.Text;

  // Top HUD elements
  private hudBg!: Phaser.GameObjects.Rectangle;
  private shiftTxt!: Phaser.GameObjects.Text;
  private timerTxt!: Phaser.GameObjects.Text;
  private coinsTxt!: Phaser.GameObjects.Text;
  private servedTxt!: Phaser.GameObjects.Text;
  private muteBtnTxt!: Phaser.GameObjects.Text;

  // Customer seat UI objects
  private seatViews: {
    container: Phaser.GameObjects.Container;
    portrait: Phaser.GameObjects.Sprite;
    cardBg: Phaser.GameObjects.Rectangle;
    vipBadgeBg: Phaser.GameObjects.Rectangle;
    vipBadgeTxt: Phaser.GameObjects.Text;
    nameTxt: Phaser.GameObjects.Text;
    soluteDot: Phaser.GameObjects.Arc;
    soluteTxt: Phaser.GameObjects.Text;
    stateBadgeBg: Phaser.GameObjects.Rectangle;
    stateBadgeTxt: Phaser.GameObjects.Text;
    tempTxt: Phaser.GameObjects.Text;
    patienceBg: Phaser.GameObjects.Rectangle;
    patienceFill: Phaser.GameObjects.Rectangle;
    spillSprite: Phaser.GameObjects.Image;
    spillLabelBg: Phaser.GameObjects.Rectangle;
    spillLabelTxt: Phaser.GameObjects.Text;
  }[] = [];

  // Workbench UI objects
  private jarContainers: {
    soluteId: SoluteId;
    sprite: Phaser.GameObjects.Sprite;
    ring: Phaser.GameObjects.Rectangle;
    label: Phaser.GameObjects.Text;
  }[] = [];

  private beakerViews: {
    container: Phaser.GameObjects.Container;
    sprite: Phaser.GameObjects.Image;
    selectBorder: Phaser.GameObjects.Rectangle;
    tempReadout: Phaser.GameObjects.Text;
    gramsReadout: Phaser.GameObjects.Text;
    stateReadout: Phaser.GameObjects.Text;
    autoBadge: Phaser.GameObjects.Text;
    cx: number;
    cy: number;
  }[] = [];

  private serveBtnBg!: Phaser.GameObjects.Rectangle;
  private serveBtnTxt!: Phaser.GameObjects.Text;
  private stirBtnSubTxt!: Phaser.GameObjects.Text;
  private coachBannerBg!: Phaser.GameObjects.Rectangle;
  private coachBannerTxt!: Phaser.GameObjects.Text;

  private toasts: FloatingToast[] = [];
  private particles: BeakerParticle[] = [];
  private animClock = 0;

  // Graph rect in logical 1280x720 coordinates
  private readonly graphRect = {
    x: 685,
    y: 96,
    w: 540,
    h: 248,
    padL: 52,
    padR: 62,
    padT: 26,
    padB: 34,
  };

  private resizeHandler?: () => void;
  private unsubscribeAutoSave?: () => void;
  private activeHoldMode: 'idle' | 'heat' | 'slow_cool' | 'fast_cool' = 'idle';

  constructor() {
    super({ key: 'CafeScene' });
  }

  init(): void {
    this.save = this.registry.get('save') || structuredClone(DEFAULT_SAVE);
    this.shiftTimeLeft = SHIFT_DURATION_SEC;
    this.shiftEnding = false;
    this.ordersServed = 0;
    this.vipsServed = 0;
    this.spillsCreated = 0;
    this.spillsCleaned = 0;
    this.shiftCoinsEarned = 0;
    this.selectedSolute = 'sucrose';
    this.activeBeakerIdx = 0;
    this.selectedSlotIdx = 0;
    this.spawnCooldown = 0.6;
    this.guideVisible = false;
    this.toasts = [];
    this.particles = [];
    this.seatViews = [];
    this.jarContainers = [];
    this.beakerViews = [];
    this.animClock = 0;
    this.activeHoldMode = 'idle';

    // Initialize 1 or 2 beakers depending on upgrade
    this.beakers = [createBeaker(0)];
    if (this.save.upgrades.secondStation) {
      this.beakers.push(createBeaker(1));
    }

    // Initialize 3 customer counter slots
    this.slots = [0, 1, 2].map((idx) => ({
      slotIndex: idx,
      occupied: false,
      isVip: false,
      portraitFrame: 0,
      customerName: '',
      order: null,
      patience: 1,
      maxPatienceSec: 50,
      hasSpill: false,
      spillScrubsLeft: 0,
      arrivalAnim: 0,
      mood: 'waiting',
    }));
  }

  create(): void {
    cafeAudio.unlockAndStartBgm(this);

    this.bg = this.add.image(0, 0, 'cafe_bg').setOrigin(0.5);
    this.stage = this.add.container(0, 0);

    this.buildCounterAndSeats();
    this.buildSolubilityBackboard();
    this.buildWorkbench();
    this.buildTopHud();
    this.buildGuideModal();
    this.bindKeyboard();

    // Spawn 2 initial customers immediately (1 regular + 1 VIP critic!) so gameplay starts lively
    this.spawnCustomerInSlot(0, false);
    this.spawnCustomerInSlot(1, true);
    this.selectedSlotIdx = 0;
    this.syncSelectedSoluteToCustomer(0);

    this.relayout(this.scale.width, this.scale.height);
    this.resizeHandler = () => this.relayout(this.scale.width, this.scale.height);
    this.scale.on('resize', this.resizeHandler);

    this.unsubscribeAutoSave = registerAutoSave(() => this.save);

    // Stop thermal hold if pointer released anywhere
    this.input.on('pointerup', () => {
      this.setHoldThermal('idle');
    });

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
      }
    });

    this.syncWindowHandle();
  }

  private buildTopHud(): void {
    this.hudContainer = this.add.container(0, 0).setDepth(50);

    this.hudBg = this.add
      .rectangle(0, 0, 1280, 48, 0x1e120a, 0.92)
      .setOrigin(0, 0)
      .setStrokeStyle(1, 0x9b6e35);

    this.shiftTxt = this.add
      .text(64, 24, `Shift ${this.save.shift}`, {
        fontFamily: 'SpectralTitle, Georgia, serif',
        fontSize: '20px',
        color: '#fce6b8',
      })
      .setOrigin(0, 0.5);

    this.timerTxt = this.add
      .text(200, 24, '01:30', {
        fontFamily: 'VarelaUI, sans-serif',
        fontSize: '18px',
        color: '#8ce6ff',
      })
      .setOrigin(0, 0.5);

    this.coinsTxt = this.add
      .text(320, 24, `Coins: ${this.save.coins}`, {
        fontFamily: 'VarelaUI, sans-serif',
        fontSize: '18px',
        color: '#ffd25a',
      })
      .setOrigin(0, 0.5);

    this.servedTxt = this.add
      .text(470, 24, 'Served: 0', {
        fontFamily: 'VarelaUI, sans-serif',
        fontSize: '17px',
        color: '#b9f0be',
      })
      .setOrigin(0, 0.5);

    // Quick Guide '?' button
    const guideBtnBg = this.add
      .rectangle(0, 24, 96, 32, 0x3b2516)
      .setStrokeStyle(1.5, 0xd4a45a)
      .setInteractive({ useHandCursor: true });
    const guideBtnTxt = this.add
      .text(0, 24, '? Guide', {
        fontFamily: 'VarelaUI, sans-serif',
        fontSize: '14px',
        color: '#fce6b8',
      })
      .setOrigin(0.5);
    guideBtnBg.setName('guideBtnBg');
    guideBtnTxt.setName('guideBtnTxt');
    guideBtnBg.on('pointerdown', () => {
      cafeAudio.playSfx(this, 'sfx_click', 0.5);
      this.toggleGuide(!this.guideVisible);
    });

    // Audio mute button
    const muteBtnBg = this.add
      .rectangle(0, 24, 86, 32, 0x3b2516)
      .setStrokeStyle(1.5, 0xd4a45a)
      .setInteractive({ useHandCursor: true });
    this.muteBtnTxt = this.add
      .text(0, 24, cafeAudio.isMuted() ? '🔇 Off' : '🔊 On', {
        fontFamily: 'VarelaUI, sans-serif',
        fontSize: '14px',
        color: '#fce6b8',
      })
      .setOrigin(0.5);
    muteBtnBg.setName('muteBtnBg');
    this.muteBtnTxt.setName('muteBtnTxt');
    muteBtnBg.on('pointerdown', () => {
      const muted = cafeAudio.toggleMute(this);
      this.save.muted = muted;
      persistSaveData(this.save);
      this.muteBtnTxt.setText(muted ? '🔇 Off' : '🔊 On');
    });

    this.hudContainer.add([
      this.hudBg,
      this.shiftTxt,
      this.timerTxt,
      this.coinsTxt,
      this.servedTxt,
      guideBtnBg,
      guideBtnTxt,
      muteBtnBg,
      this.muteBtnTxt,
    ]);
  }

  private buildCounterAndSeats(): void {
    // Subtle dark-wood backing behind customer seats so order cards pop cleanly
    const seatXs = [132, 336, 540];
    const seatY = 365;

    seatXs.forEach((sx, idx) => {
      const container = this.add.container(sx, seatY);

      // Customer portrait (anchored at bottom-center behind counter)
      const portrait = this.add
        .sprite(0, 12, 'customers', idx % 4)
        .setOrigin(0.5, 1)
        .setScale(0.42)
        .setInteractive({ useHandCursor: true });

      portrait.on('pointerdown', () => this.onClickSeat(idx));

      // Order card directly above portrait
      const cardY = -205;
      const cardBg = this.add
        .rectangle(0, cardY, 186, 124, 0x26170e, 0.94)
        .setStrokeStyle(2, 0xb88948)
        .setInteractive({ useHandCursor: true });
      cardBg.on('pointerdown', () => this.onClickSeat(idx));

      const vipBadgeBg = this.add
        .rectangle(0, cardY - 62, 108, 22, 0x9b5a14)
        .setStrokeStyle(1.5, 0xffe484);
      const vipBadgeTxt = this.add
        .text(0, cardY - 62, '★ VIP CRITIC', {
          fontFamily: 'VarelaUI, sans-serif',
          fontSize: '11px',
          color: '#fff4c2',
        })
        .setOrigin(0.5);

      const nameTxt = this.add
        .text(0, cardY - 40, 'Customer', {
          fontFamily: 'SpectralTitle, Georgia, serif',
          fontSize: '15px',
          color: '#f9e3b4',
        })
        .setOrigin(0.5);

      const soluteDot = this.add.circle(-74, cardY - 14, 7, 0xffb84d);
      const soluteTxt = this.add
        .text(-60, cardY - 14, 'Rock Sugar', {
          fontFamily: 'VarelaUI, sans-serif',
          fontSize: '14px',
          color: '#fff2d6',
        })
        .setOrigin(0, 0.5);

      const stateBadgeBg = this.add
        .rectangle(0, cardY + 14, 166, 24, 0x3b2618)
        .setStrokeStyle(1, 0x8c6334);
      const stateBadgeTxt = this.add
        .text(0, cardY + 14, 'SATURATED', {
          fontFamily: 'VarelaUI, sans-serif',
          fontSize: '12px',
          color: '#ffd470',
        })
        .setOrigin(0.5);

      const tempTxt = this.add
        .text(0, cardY + 38, 'Target: 60°C', {
          fontFamily: 'VarelaUI, sans-serif',
          fontSize: '13px',
          color: '#c9e8ff',
        })
        .setOrigin(0.5);

      const patienceBg = this.add.rectangle(0, cardY + 55, 166, 8, 0x160d08);
      const patienceFill = this.add
        .rectangle(-83, cardY + 55, 166, 8, 0x62d478)
        .setOrigin(0, 0.5);

      // Sticky spill hazard sprite (shown when VIP/customer storms out)
      const spillSprite = this.add
        .image(0, -14, 'spill')
        .setOrigin(0.5)
        .setScale(0.68)
        .setVisible(false)
        .setInteractive({ useHandCursor: true });
      spillSprite.on('pointerdown', () => this.scrubSpill(idx));

      const spillLabelBg = this.add
        .rectangle(0, -68, 138, 30, 0x6e1f14, 0.96)
        .setStrokeStyle(2, 0xffa07a)
        .setVisible(false)
        .setInteractive({ useHandCursor: true });
      spillLabelBg.on('pointerdown', () => this.scrubSpill(idx));

      const spillLabelTxt = this.add
        .text(0, -68, 'SCRUB SPILL (3)', {
          fontFamily: 'VarelaUI, sans-serif',
          fontSize: '13px',
          color: '#ffe5d4',
        })
        .setOrigin(0.5)
        .setVisible(false);

      container.add([
        portrait,
        cardBg,
        vipBadgeBg,
        vipBadgeTxt,
        nameTxt,
        soluteDot,
        soluteTxt,
        stateBadgeBg,
        stateBadgeTxt,
        tempTxt,
        patienceBg,
        patienceFill,
        spillSprite,
        spillLabelBg,
        spillLabelTxt,
      ]);

      this.stage.add(container);
      this.seatViews.push({
        container,
        portrait,
        cardBg,
        vipBadgeBg,
        vipBadgeTxt,
        nameTxt,
        soluteDot,
        soluteTxt,
        stateBadgeBg,
        stateBadgeTxt,
        tempTxt,
        patienceBg,
        patienceFill,
        spillSprite,
        spillLabelBg,
        spillLabelTxt,
      });
    });
  }

  private buildSolubilityBackboard(): void {
    const g = this.graphRect;

    // Ornate walnut & brass chalkboard frame
    const frameOuter = this.add
      .rectangle(g.x + g.w / 2, g.y + g.h / 2 - 8, g.w + 20, g.h + 44, 0x3b2313, 0.98)
      .setStrokeStyle(3, 0xd4a45a);
    const boardBg = this.add
      .rectangle(g.x + g.w / 2, g.y + g.h / 2 - 4, g.w + 4, g.h + 28, 0x131b21, 0.96)
      .setStrokeStyle(1.5, 0x5c7585);

    const headerTxt = this.add
      .text(g.x + 12, g.y - 16, 'Solubility Curve  (g solute / 100g H₂O)', {
        fontFamily: 'SpectralTitle, Georgia, serif',
        fontSize: '17px',
        color: '#f9e3b4',
      })
      .setOrigin(0, 0.5);

    this.graphStatePillBg = this.add
      .rectangle(g.x + g.w - 78, g.y - 16, 152, 24, 0x263540)
      .setStrokeStyle(1.5, 0x8cd9ff);
    this.graphStatePillTxt = this.add
      .text(g.x + g.w - 78, g.y - 16, 'EMPTY', {
        fontFamily: 'VarelaUI, sans-serif',
        fontSize: '12px',
        color: '#d4f0ff',
      })
      .setOrigin(0.5);

    this.graphGfx = this.add.graphics();

    // Axis tick labels (static, crisp)
    const plotX = g.x + g.padL;
    const plotY = g.y + g.padT;
    const plotW = g.w - g.padL - g.padR;
    const plotH = g.h - g.padT - g.padB;

    const axisLabels: Phaser.GameObjects.GameObject[] = [];
    for (let t = 0; t <= 100; t += 20) {
      const px = plotX + (t / GRAPH_MAX_TEMP) * plotW;
      axisLabels.push(
        this.add
          .text(px, plotY + plotH + 14, `${t}°C`, {
            fontFamily: 'VarelaUI, sans-serif',
            fontSize: '12px',
            color: '#b7c9d4',
          })
          .setOrigin(0.5)
      );
    }
    for (let gr = 0; gr <= 200; gr += 50) {
      const py = plotY + plotH - (gr / GRAPH_MAX_GRAMS) * plotH;
      axisLabels.push(
        this.add
          .text(plotX - 8, py, `${gr}g`, {
            fontFamily: 'VarelaUI, sans-serif',
            fontSize: '12px',
            color: '#b7c9d4',
          })
          .setOrigin(1, 0.5)
      );
    }

    // Curve end labels on the right margin
    SOLUTE_LIST.forEach((sol) => {
      const s100 = getSolubility(sol.id, 100);
      const py = plotY + plotH - (s100 / GRAPH_MAX_GRAMS) * plotH;
      // Offset Sugar & KNO3 slightly since both are near 195-199g at 100°C
      const yOff = sol.id === 'kno3' ? -9 : sol.id === 'sucrose' ? 9 : 0;
      axisLabels.push(
        this.add
          .text(plotX + plotW + 6, py + yOff, sol.shortName, {
            fontFamily: 'VarelaUI, sans-serif',
            fontSize: '13px',
            color: sol.colorHex,
          })
          .setOrigin(0, 0.5)
      );
    });

    // Interactive hover/tap zone over plot area to read exact curve values
    const hoverZone = this.add
      .rectangle(plotX + plotW / 2, plotY + plotH / 2, plotW, plotH, 0x000000, 0)
      .setInteractive({ useHandCursor: true });

    this.hoverTooltipBg = this.add
      .rectangle(plotX + 80, plotY + 18, 178, 24, 0x1e2c36, 0.94)
      .setStrokeStyle(1, 0x99d9ff)
      .setVisible(false);
    this.hoverTooltipTxt = this.add
      .text(plotX + 80, plotY + 18, '', {
        fontFamily: 'VarelaUI, sans-serif',
        fontSize: '12px',
        color: '#eef8ff',
      })
      .setOrigin(0.5)
      .setVisible(false);

    const updateHover = (ptr: Phaser.Input.Pointer) => {
      const local = this.stage.getLocalPoint(ptr.x, ptr.y);
      const normX = Phaser.Math.Clamp((local.x - plotX) / plotW, 0, 1);
      const tC = Math.round(normX * GRAPH_MAX_TEMP);
      const solId = this.getActiveBeaker().soluteId || this.selectedSolute;
      const sat = Math.round(getSolubility(solId, tC));
      this.hoverTooltipTxt.setText(`${tC}°C → ${SOLUTES[solId].shortName}: ${sat}g`);
      const tx = Phaser.Math.Clamp(local.x, plotX + 90, plotX + plotW - 90);
      this.hoverTooltipBg.setPosition(tx, plotY + 14).setVisible(true);
      this.hoverTooltipTxt.setPosition(tx, plotY + 14).setVisible(true);
    };

    hoverZone.on('pointermove', updateHover);
    hoverZone.on('pointerdown', updateHover);
    hoverZone.on('pointerout', () => {
      this.hoverTooltipBg.setVisible(false);
      this.hoverTooltipTxt.setVisible(false);
    });

    this.stage.add([
      frameOuter,
      boardBg,
      headerTxt,
      this.graphStatePillBg,
      this.graphStatePillTxt,
      this.graphGfx,
      ...axisLabels,
      hoverZone,
      this.hoverTooltipBg,
      this.hoverTooltipTxt,
    ]);
  }

  private buildWorkbench(): void {
    // Rich warm walnut countertop panel across lower half (y: 374..704)
    const counterBg = this.add
      .rectangle(640, 540, 1236, 316, 0x26160d, 0.94)
      .setStrokeStyle(3, 0xa8783c);

    // Glowing equilibrium border graphics (drawn dynamically when in equilibrium!)
    this.eqGlowGfx = this.add.graphics();

    // Subtle column dividers
    const div1 = this.add.rectangle(412, 540, 2, 286, 0x6b4826, 0.7);
    const div2 = this.add.rectangle(850, 540, 2, 286, 0x6b4826, 0.7);

    // Coach banner along top edge of workbench
    this.coachBannerBg = this.add
      .rectangle(640, 386, 760, 26, 0x3a2415, 0.96)
      .setStrokeStyle(1, 0xd4a45a);
    this.coachBannerTxt = this.add
      .text(
        640,
        386,
        '1. Pick a Crystal Jar & scoop solute   •   2. Heat / Slow-Cool to target   •   3. Serve!',
        {
          fontFamily: 'VarelaUI, sans-serif',
          fontSize: '13px',
          color: '#f9dfaa',
        }
      )
      .setOrigin(0.5);

    this.stage.add([counterBg, this.eqGlowGfx, div1, div2, this.coachBannerBg, this.coachBannerTxt]);

    // --- LEFT COLUMN: 3 Shimmering Crystal Jars + Scoop Buttons ---
    const leftTitle = this.add
      .text(216, 412, 'Crystal Jars & Scoops', {
        fontFamily: 'SpectralTitle, Georgia, serif',
        fontSize: '19px',
        color: '#fce6b8',
      })
      .setOrigin(0.5);
    this.stage.add(leftTitle);

    SOLUTE_LIST.forEach((sol, idx) => {
      const jx = 98 + idx * 118;
      const jy = 492;

      const ring = this.add
        .rectangle(jx, jy + 4, 104, 122, 0x392416, 0.9)
        .setStrokeStyle(2, sol.colorInt)
        .setInteractive({ useHandCursor: true });

      const sprite = this.add
        .sprite(jx, jy - 8, 'jars', sol.jarFrame)
        .setOrigin(0.5)
        .setScale(0.35)
        .setInteractive({ useHandCursor: true });

      const label = this.add
        .text(jx, jy + 48, sol.shortName, {
          fontFamily: 'VarelaUI, sans-serif',
          fontSize: '14px',
          color: sol.colorHex,
        })
        .setOrigin(0.5);

      const selectFn = () => {
        this.selectedSolute = sol.id;
        cafeAudio.playSfx(this, 'sfx_click', 0.5);
        hapticTap(8);
        this.refreshJarSelection();
      };
      ring.on('pointerdown', selectFn);
      sprite.on('pointerdown', selectFn);

      this.stage.add([ring, sprite, label]);
      this.jarContainers.push({ soluteId: sol.id, sprite, ring, label });
    });

    // Scoop gram buttons (+5g, +15g, +30g) + Rinse
    const scoopValues = [5, 15, 30];
    scoopValues.forEach((grams, idx) => {
      const bx = 86 + idx * 92;
      const by = 600;
      const btn = this.add
        .rectangle(bx, by, 82, 46, 0x4b301c)
        .setStrokeStyle(2, 0xd4a45a)
        .setInteractive({ useHandCursor: true });
      const txt = this.add
        .text(bx, by, `+${grams}g`, {
          fontFamily: 'VarelaUI, sans-serif',
          fontSize: '17px',
          color: '#fff0cc',
        })
        .setOrigin(0.5);

      btn.on('pointerover', () => btn.setFillStyle(0x633f24));
      btn.on('pointerout', () => btn.setFillStyle(0x4b301c));
      btn.on('pointerdown', () => this.doScoop(grams));
      this.stage.add([btn, txt]);
    });

    const rinseBtn = this.add
      .rectangle(362, 600, 74, 46, 0x5c2620)
      .setStrokeStyle(2, 0xe88a7d)
      .setInteractive({ useHandCursor: true });
    const rinseTxt = this.add
      .text(362, 600, 'Rinse', {
        fontFamily: 'VarelaUI, sans-serif',
        fontSize: '15px',
        color: '#ffdcd6',
      })
      .setOrigin(0.5);
    rinseBtn.on('pointerover', () => rinseBtn.setFillStyle(0x78322a));
    rinseBtn.on('pointerout', () => rinseBtn.setFillStyle(0x5c2620));
    rinseBtn.on('pointerdown', () => this.doRinse());
    this.stage.add([rinseBtn, rinseTxt]);

    const scoopHint = this.add
      .text(216, 650, 'Tap a jar, then scoop solute into 100g H₂O', {
        fontFamily: 'VarelaUI, sans-serif',
        fontSize: '13px',
        color: '#c9af87',
      })
      .setOrigin(0.5);
    this.stage.add(scoopHint);

    // --- CENTER COLUMN: Glass Brewing Beaker(s) ---
    const centerTitle = this.add
      .text(631, 412, this.beakers.length > 1 ? 'Brew Stations (Tap to Switch)' : 'Brewing Beaker (100g H₂O)', {
        fontFamily: 'SpectralTitle, Georgia, serif',
        fontSize: '19px',
        color: '#fce6b8',
      })
      .setOrigin(0.5);
    this.stage.add(centerTitle);

    this.beakerLiquidGfx = this.add.graphics();
    this.stage.add(this.beakerLiquidGfx);

    const beakerXs = this.beakers.length > 1 ? [532, 730] : [631];
    beakerXs.forEach((bx, idx) => {
      const by = 528;
      const container = this.add.container(bx, by);

      const selectBorder = this.add
        .rectangle(0, 12, this.beakers.length > 1 ? 184 : 260, 224, 0x321f13, 0.45)
        .setStrokeStyle(2.5, idx === 0 ? 0xffd25a : 0x6b4a2b)
        .setInteractive({ useHandCursor: true });

      selectBorder.on('pointerdown', () => {
        this.activeBeakerIdx = idx;
        cafeAudio.playSfx(this, 'sfx_click', 0.45);
        this.refreshBeakerSelection();
      });

      const sprite = this.add
        .image(0, -14, 'beaker')
        .setOrigin(0.5)
        .setScale(0.64);

      const autoBadge = this.add
        .text(0, -90, '⚙ AUTO-STIR', {
          fontFamily: 'VarelaUI, sans-serif',
          fontSize: '11px',
          color: '#a3f5b2',
        })
        .setOrigin(0.5)
        .setVisible(this.save.upgrades.autoStirrer);

      const tempReadout = this.add
        .text(0, 72, '25°C', {
          fontFamily: 'SpectralTitle, Georgia, serif',
          fontSize: '21px',
          color: '#fce6b8',
        })
        .setOrigin(0.5);

      const gramsReadout = this.add
        .text(0, 95, '0g dissolved', {
          fontFamily: 'VarelaUI, sans-serif',
          fontSize: '14px',
          color: '#d9c29c',
        })
        .setOrigin(0.5);

      const stateReadout = this.add
        .text(0, 115, 'EMPTY', {
          fontFamily: 'VarelaUI, sans-serif',
          fontSize: '13px',
          color: '#9ec5d6',
        })
        .setOrigin(0.5);

      container.add([
        selectBorder,
        sprite,
        autoBadge,
        tempReadout,
        gramsReadout,
        stateReadout,
      ]);
      this.stage.add(container);

      this.beakerViews.push({
        container,
        sprite,
        selectBorder,
        tempReadout,
        gramsReadout,
        stateReadout,
        autoBadge,
        cx: bx,
        cy: by,
      });
    });

    // Keep liquid, bubbles, stirrer paddle, crystals, and flame effects visibly layered over the glass beaker
    this.stage.bringToTop(this.beakerLiquidGfx);

    // --- RIGHT COLUMN: Thermal, Stir & Serve Controls ---
    const rightTitle = this.add
      .text(1054, 412, 'Thermal & Serving Controls', {
        fontFamily: 'SpectralTitle, Georgia, serif',
        fontSize: '19px',
        color: '#fce6b8',
      })
      .setOrigin(0.5);
    this.stage.add(rightTitle);

    const makeHoldBtn = (
      x: number,
      y: number,
      w: number,
      h: number,
      label: string,
      sub: string,
      fill: number,
      stroke: number,
      mode: 'heat' | 'slow_cool' | 'fast_cool'
    ) => {
      const bg = this.add
        .rectangle(x, y, w, h, fill)
        .setStrokeStyle(2, stroke)
        .setInteractive({ useHandCursor: true });
      const t1 = this.add
        .text(x, y - 9, label, {
          fontFamily: 'VarelaUI, sans-serif',
          fontSize: '16px',
          color: '#fff6e6',
        })
        .setOrigin(0.5);
      const t2 = this.add
        .text(x, y + 12, sub, {
          fontFamily: 'VarelaUI, sans-serif',
          fontSize: '11px',
          color: '#e5d4be',
        })
        .setOrigin(0.5);

      bg.on('pointerdown', () => {
        this.setHoldThermal(mode);
        cafeAudio.playSfx(this, 'sfx_bubble', 0.45);
        hapticTap(8);
        // Also apply a small immediate tap nudge so single clicks feel responsive!
        this.applyThermalNudge(mode);
      });
      bg.on('pointerup', () => this.setHoldThermal('idle'));
      bg.on('pointerout', () => {
        if (this.activeHoldMode === mode) this.setHoldThermal('idle');
      });
      this.stage.add([bg, t1, t2]);
    };

    makeHoldBtn(956, 466, 178, 54, '🔥 HEAT ▲', 'Hold to warm up', 0x7d321c, 0xff9b6a, 'heat');
    makeHoldBtn(1150, 466, 178, 54, '✨ SLOW COOL ▼', 'Safe for Rock Candy', 0x244a63, 0x7be0ff, 'slow_cool');
    makeHoldBtn(956, 534, 178, 54, '❄ FAST COOL', 'Quick chill (crashes!)', 0x1d345c, 0x80aaff, 'fast_cool');

    // Stir button
    const stirBtnBg = this.add
      .rectangle(1150, 534, 178, 54, 0x4a3822)
      .setStrokeStyle(2, 0xe8c27a)
      .setInteractive({ useHandCursor: true });
    const stirBtnTxt = this.add
      .text(1150, 525, '↻ STIR', {
        fontFamily: 'VarelaUI, sans-serif',
        fontSize: '16px',
        color: '#fff4dc',
      })
      .setOrigin(0.5);
    this.stirBtnSubTxt = this.add
      .text(
        1150,
        546,
        this.save.upgrades.autoStirrer ? 'Auto-Stirrer Active' : 'Dissolve faster',
        {
          fontFamily: 'VarelaUI, sans-serif',
          fontSize: '11px',
          color: this.save.upgrades.autoStirrer ? '#9ff5ac' : '#dec7a0',
        }
      )
      .setOrigin(0.5);

    stirBtnBg.on('pointerover', () => stirBtnBg.setFillStyle(0x61492d));
    stirBtnBg.on('pointerout', () => stirBtnBg.setFillStyle(0x4a3822));
    stirBtnBg.on('pointerdown', () => this.doStir());
    this.stage.add([stirBtnBg, stirBtnTxt, this.stirBtnSubTxt]);

    // Serve CTA button
    this.serveBtnBg = this.add
      .rectangle(1053, 622, 372, 62, 0x2f7d4a)
      .setStrokeStyle(3, 0x9ef0b5)
      .setInteractive({ useHandCursor: true });
    this.serveBtnTxt = this.add
      .text(1053, 622, '★ SERVE DRINK', {
        fontFamily: 'SpectralTitle, Georgia, serif',
        fontSize: '22px',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    this.serveBtnBg.on('pointerover', () => this.serveBtnBg.setScale(1.02));
    this.serveBtnBg.on('pointerout', () => this.serveBtnBg.setScale(1));
    this.serveBtnBg.on('pointerdown', () => this.doServe());
    this.stage.add([this.serveBtnBg, this.serveBtnTxt]);

    this.refreshJarSelection();
    this.refreshBeakerSelection();
  }

  private buildGuideModal(): void {
    this.guideContainer = this.add.container(0, 0).setDepth(80).setVisible(false);

    const backdrop = this.add
      .rectangle(0, 0, 2600, 1600, 0x0f0805, 0.72)
      .setInteractive();
    const card = this.add
      .rectangle(0, 0, 620, 360, 0x24160e, 0.98)
      .setStrokeStyle(3, 0xd4a45a);

    const title = this.add
      .text(0, -142, 'Brewing & Solubility Curve Guide', {
        fontFamily: 'SpectralTitle, Georgia, serif',
        fontSize: '28px',
        color: '#fce6b8',
      })
      .setOrigin(0.5);

    const body = this.add
      .text(
        0,
        -12,
        [
          '• UNSATURATED (Below the Curve): Scoop solute below the glowing line',
          '  for smooth, clear hot or iced tonics.',
          '',
          '• SATURATED (On the Curve): Dissolve right up to the line so gentle',
          '  equilibrium crystals form. Hitting equilibrium chimes & glows!',
          '',
          '• SUPERSATURATED (Above the Curve — Rock Candy!):',
          '  1) Heat water hot (75–95°C) and dissolve a large load completely.',
          '  2) Use SLOW COOL (never Fast Cool!) to glide above the curve.',
          '  3) Don\'t add extra crystals or stir hard once supersaturated, or it crashes!',
          '',
          '• VIP CRITICS: High tips! If patience runs out, they leave a sticky spill.',
        ].join('\n'),
        {
          fontFamily: 'VarelaUI, sans-serif',
          fontSize: '14px',
          color: '#ebd4b0',
          lineSpacing: 4,
        }
      )
      .setOrigin(0.5);

    const closeBtn = this.add
      .rectangle(0, 140, 160, 40, 0xd98a2b)
      .setStrokeStyle(2, 0xffe096)
      .setInteractive({ useHandCursor: true });
    const closeTxt = this.add
      .text(0, 140, 'Got It!', {
        fontFamily: 'SpectralTitle, Georgia, serif',
        fontSize: '20px',
        color: '#221206',
      })
      .setOrigin(0.5);

    closeBtn.on('pointerdown', () => {
      cafeAudio.playSfx(this, 'sfx_click', 0.5);
      this.toggleGuide(false);
    });
    backdrop.on('pointerdown', () => this.toggleGuide(false));

    this.guideContainer.add([backdrop, card, title, body, closeBtn, closeTxt]);
  }

  private toggleGuide(show: boolean): void {
    this.guideVisible = show;
    this.guideContainer.setVisible(show);
  }

  private bindKeyboard(): void {
    const kb = this.input.keyboard;
    if (!kb) return;
    kb.on('keydown-ONE', () => {
      this.selectedSolute = 'sucrose';
      this.refreshJarSelection();
    });
    kb.on('keydown-TWO', () => {
      this.selectedSolute = 'kno3';
      this.refreshJarSelection();
    });
    kb.on('keydown-THREE', () => {
      this.selectedSolute = 'nacl';
      this.refreshJarSelection();
    });
    kb.on('keydown-Q', () => this.doScoop(5));
    kb.on('keydown-W', () => this.doScoop(15));
    kb.on('keydown-E', () => this.doScoop(30));
    kb.on('keydown-R', () => this.doRinse());
    kb.on('keydown-S', () => this.doStir());
    kb.on('keydown-SPACE', () => this.doStir());
    kb.on('keydown-ENTER', () => this.doServe());
    kb.on('keydown-UP', () => this.setHoldThermal('heat'));
    kb.on('keyup-UP', () => this.setHoldThermal('idle'));
    kb.on('keydown-DOWN', (ev: KeyboardEvent) =>
      this.setHoldThermal(ev.shiftKey ? 'fast_cool' : 'slow_cool')
    );
    kb.on('keyup-DOWN', () => this.setHoldThermal('idle'));
  }

  private getActiveBeaker(): BeakerState {
    return this.beakers[this.activeBeakerIdx] || this.beakers[0];
  }

  private setHoldThermal(mode: 'idle' | 'heat' | 'slow_cool' | 'fast_cool'): void {
    this.activeHoldMode = mode;
    const b = this.getActiveBeaker();
    b.thermalMode = mode;
  }

  private applyThermalNudge(mode: 'heat' | 'slow_cool' | 'fast_cool'): void {
    const b = this.getActiveBeaker();
    if (mode === 'heat') {
      b.tempC = Math.min(GRAPH_MAX_TEMP, b.tempC + 2.5);
    } else if (mode === 'slow_cool') {
      b.tempC = Math.max(0, b.tempC - 2.0);
    } else if (mode === 'fast_cool') {
      b.tempC = Math.max(0, b.tempC - 4.0);
    }
  }

  private doScoop(grams: number): void {
    if (this.guideVisible) return;
    const b = this.getActiveBeaker();
    const res = scoopSolute(b, this.selectedSolute, grams);
    hapticTap(10);

    if (res.crashed) {
      cafeAudio.playSfx(this, 'sfx_crash', 0.7);
      this.spawnToast(631, 460, 'Seeded Crystal Crash!', '#ff8c7a');
    } else {
      cafeAudio.playSfx(this, 'sfx_scoop', 0.6);
      const col = SOLUTES[this.selectedSolute].colorHex;
      this.spawnToast(
        this.beakerViews[this.activeBeakerIdx].cx,
        446,
        `+${grams}g ${SOLUTES[this.selectedSolute].shortName}`,
        col
      );
      this.emitBeakerSparkles(this.activeBeakerIdx, SOLUTES[this.selectedSolute].colorInt, 8);
    }
  }

  private doRinse(): void {
    if (this.guideVisible) return;
    const b = this.getActiveBeaker();
    resetBeaker(b);
    cafeAudio.playSfx(this, 'sfx_rinse', 0.55);
    hapticTap(8);
    this.spawnToast(this.beakerViews[this.activeBeakerIdx].cx, 446, 'Beaker Rinsed', '#a8d8ff');
  }

  private doStir(): void {
    if (this.guideVisible) return;
    const b = this.getActiveBeaker();
    const res = triggerManualStir(b);
    if (res.crashed) {
      cafeAudio.playSfx(this, 'sfx_crash', 0.7);
      this.spawnToast(this.beakerViews[this.activeBeakerIdx].cx, 446, 'Stirred too hard — Crashed!', '#ff8c7a');
    } else {
      cafeAudio.playSfx(this, 'sfx_stir', 0.55);
      hapticTap(8);
    }
  }

  private doServe(): void {
    if (this.guideVisible) return;
    const slot = this.slots[this.selectedSlotIdx];
    if (!slot || !slot.occupied || !slot.order) {
      this.spawnToast(1053, 575, 'Select a waiting customer first!', '#ffd27a');
      return;
    }

    const b = this.getActiveBeaker();
    const evalRes = evaluateOrder(b, slot.order, slot.isVip, this.save.upgrades);

    if (!evalRes.accepted) {
      cafeAudio.playSfx(this, 'sfx_click', 0.6);
      this.spawnToast(640, 355, evalRes.feedback, '#ff9a85');
      return;
    }

    // Success!
    cafeAudio.playSfx(this, 'sfx_serve_good', 0.7);
    hapticTap(20);

    // Slight tip penalty if any sticky spill is sitting uncleaned on the counter
    const spills = this.slots.filter((s) => s.hasSpill).length;
    const finalPay = Math.max(5, evalRes.payout - spills * 4);

    this.ordersServed += 1;
    if (slot.isVip) this.vipsServed += 1;
    this.shiftCoinsEarned += finalPay;
    this.save.coins += finalPay;
    this.save.bestScore = Math.max(this.save.bestScore, this.save.coins);
    persistSaveData(this.save);

    const view = this.seatViews[slot.slotIndex];
    this.spawnToast(
      view.container.x,
      view.container.y - 250,
      `${evalRes.feedback} +${finalPay} 🪙`,
      evalRes.grade === 'perfect' ? '#ffe066' : '#a8f5b4'
    );

    // Clear customer & reset beaker
    slot.occupied = false;
    slot.order = null;
    resetBeaker(b);
    this.spawnCooldown = Math.min(this.spawnCooldown, 1.8);

    // Auto-select next waiting customer
    const nextIdx = this.slots.findIndex((s) => s.occupied);
    if (nextIdx >= 0) {
      this.selectedSlotIdx = nextIdx;
      this.syncSelectedSoluteToCustomer(nextIdx);
    }
  }

  private onClickSeat(idx: number): void {
    if (this.guideVisible) return;
    const slot = this.slots[idx];
    if (slot.hasSpill) {
      this.scrubSpill(idx);
      return;
    }
    if (!slot.occupied) return;

    this.selectedSlotIdx = idx;
    this.syncSelectedSoluteToCustomer(idx);
    cafeAudio.playSfx(this, 'sfx_click', 0.45);
    hapticTap(8);
  }

  private syncSelectedSoluteToCustomer(idx: number): void {
    const slot = this.slots[idx];
    if (slot?.occupied && slot.order) {
      this.selectedSolute = slot.order.soluteId;
      this.refreshJarSelection();
    }
  }

  private scrubSpill(idx: number): void {
    const slot = this.slots[idx];
    if (!slot.hasSpill) return;

    cafeAudio.playSfx(this, 'sfx_scrub', 0.6);
    hapticTap(10);

    const step = this.save.upgrades.polishCloth ? 3 : 1;
    slot.spillScrubsLeft = Math.max(0, slot.spillScrubsLeft - step);

    const view = this.seatViews[idx];
    if (slot.spillScrubsLeft <= 0) {
      slot.hasSpill = false;
      this.spillsCleaned += 1;
      this.spawnToast(view.container.x, view.container.y - 95, 'Counter Sparkling Clean!', '#9ef5b8');
    } else {
      this.tweens.add({
        targets: view.spillSprite,
        scaleX: 0.58,
        scaleY: 0.74,
        duration: 80,
        yoyo: true,
      });
    }
  }

  private spawnCustomerInSlot(idx: number, forceVip?: boolean): void {
    const slot = this.slots[idx];
    if (slot.occupied || slot.hasSpill) return;

    const vipChance = Math.min(0.55, 0.28 + (this.save.shift - 1) * 0.08);
    const isVip = forceVip !== undefined ? forceVip : Math.random() < vipChance;
    const excludeFrames = this.slots.filter((s) => s.occupied).map((s) => s.portraitFrame);
    const excludeNames = this.slots.filter((s) => s.occupied).map((s) => s.customerName);
    const gen = generateCustomerOrder(this.save.shift, isVip, excludeFrames, excludeNames);

    slot.occupied = true;
    slot.isVip = isVip;
    slot.portraitFrame = gen.portraitFrame;
    slot.customerName = gen.customerName;
    slot.order = gen.order;
    slot.patience = 1;
    slot.maxPatienceSec = gen.maxPatienceSec;
    slot.arrivalAnim = 0;
    slot.mood = 'waiting';
  }

  private refreshJarSelection(): void {
    for (const jc of this.jarContainers) {
      const sel = jc.soluteId === this.selectedSolute;
      jc.ring.setFillStyle(sel ? 0x54351e : 0x321f13, 0.94);
      jc.ring.setStrokeStyle(sel ? 3 : 1.5, sel ? 0xffe494 : SOLUTES[jc.soluteId].colorInt);
      jc.sprite.setScale(sel ? 0.39 : 0.34);
    }
  }

  private refreshBeakerSelection(): void {
    this.beakerViews.forEach((bv, idx) => {
      const active = idx === this.activeBeakerIdx;
      bv.selectBorder.setStrokeStyle(active ? 3 : 1.5, active ? 0xffd86b : 0x6b4a2b);
      bv.selectBorder.setFillStyle(active ? 0x3b2516 : 0x2b1a10, 0.55);
    });
  }

  private emitBeakerSparkles(beakerIdx: number, color: number, count: number): void {
    const bv = this.beakerViews[beakerIdx];
    if (!bv) return;
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: bv.cx + Phaser.Math.FloatBetween(-26, 26),
        y: bv.cy - 26 + Phaser.Math.FloatBetween(-24, 18),
        vx: Phaser.Math.FloatBetween(-18, 18),
        vy: Phaser.Math.FloatBetween(-45, -18),
        r: Phaser.Math.FloatBetween(2, 4.5),
        color,
        alpha: 0.95,
        life: 0,
        maxLife: Phaser.Math.FloatBetween(0.45, 0.85),
        beakerIdx,
      });
    }
  }

  private spawnToast(x: number, y: number, message: string, color: string): void {
    const txt = this.add
      .text(x, y, message, {
        fontFamily: 'VarelaUI, sans-serif',
        fontSize: '16px',
        color,
        stroke: '#1d1008',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    this.stage.add(txt);
    this.toasts.push({
      text: txt,
      vy: -36,
      life: 0,
      maxLife: 1.45,
    });
  }

  public setShiftTimeLeft(seconds: number): void {
    this.shiftTimeLeft = Math.max(0, seconds);
  }

  public simStep(seconds: number): void {
    const step = 1 / 30;
    let rem = Math.max(0, seconds);
    while (rem > 0) {
      const dt = Math.min(step, rem);
      this.stepSimulation(dt);
      rem -= dt;
    }
    this.renderFrame();
    this.syncWindowHandle();
  }

  update(_time: number, delta: number): void {
    if (this.guideVisible || this.shiftEnding) return;
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
    this.renderFrame();
    this.syncWindowHandle();
  }

  private stepSimulation(dt: number): void {
    this.animClock += dt;

    // Shift timer
    this.shiftTimeLeft = Math.max(0, this.shiftTimeLeft - dt);
    if (this.shiftTimeLeft <= 0 && !this.shiftEnding) {
      this.finishShift();
      return;
    }

    // Step each beaker's chemistry simulation
    this.beakers.forEach((b, idx) => {
      // Only active beaker receives live pointer hold thermal mode
      if (idx !== this.activeBeakerIdx) {
        b.thermalMode = 'idle';
      }
      stepBeaker(b, dt, this.save.upgrades);

      if (b.justHitEquilibrium) {
        cafeAudio.playSfx(this, 'sfx_equilibrium', 0.58);
        hapticTap(14);
        const label =
          b.state === 'supersaturated'
            ? '✦ Supersaturated Rock Candy!'
            : '★ Equilibrium Reached!';
        this.spawnToast(
          this.beakerViews[idx].cx,
          446,
          label,
          b.state === 'supersaturated' ? '#ff9ee8' : '#ffe066'
        );
        this.emitBeakerSparkles(
          idx,
          b.state === 'supersaturated' ? 0xff9ee8 : 0xffe066,
          12
        );
      }
      if (b.justCrashed) {
        cafeAudio.playSfx(this, 'sfx_crash', 0.65);
        this.spawnToast(
          this.beakerViews[idx].cx,
          446,
          'Fast Cool Crashed Crystals!',
          '#ff8a75'
        );
      }

      // Ambient heating/cooling/supersaturated particles
      if (b.thermalMode === 'heat' && Math.random() < dt * 14) {
        this.emitBeakerSparkles(idx, 0xffd9a3, 1);
      } else if (b.state === 'supersaturated' && Math.random() < dt * 8) {
        this.emitBeakerSparkles(idx, 0xffb3f0, 1);
      }
    });

    // Customer spawning & patience countdown
    const occupiedCount = this.slots.filter((s) => s.occupied).length;
    this.spawnCooldown -= dt;
    if (this.spawnCooldown <= 0 && occupiedCount < 3) {
      const openIdx = this.slots.findIndex((s) => !s.occupied && !s.hasSpill);
      if (openIdx >= 0) {
        this.spawnCustomerInSlot(openIdx);
        if (occupiedCount === 0) {
          this.selectedSlotIdx = openIdx;
          this.syncSelectedSoluteToCustomer(openIdx);
        }
        this.spawnCooldown = Math.max(4.5, 9.5 - this.save.shift * 0.8);
      } else {
        this.spawnCooldown = 2.0;
      }
    }

    for (const slot of this.slots) {
      if (!slot.occupied) continue;
      slot.arrivalAnim = Math.min(1, slot.arrivalAnim + dt * 3.5);
      slot.patience -= dt / slot.maxPatienceSec;

      if (slot.patience <= 0) {
        // Order cancelled! VIP or frustrated customer storms out leaving a sticky spill!
        slot.occupied = false;
        slot.order = null;
        slot.hasSpill = true;
        slot.spillScrubsLeft = 3;
        this.spillsCreated += 1;
        cafeAudio.playSfx(this, 'sfx_spill', 0.65);
        hapticTap(24);

        const view = this.seatViews[slot.slotIndex];
        this.spawnToast(
          view.container.x,
          view.container.y - 170,
          slot.isVip ? 'VIP Stormed Out! Sticky Spill!' : 'Order Cancelled! Sticky Spill!',
          '#ff8570'
        );

        if (this.selectedSlotIdx === slot.slotIndex) {
          const nextIdx = this.slots.findIndex((s) => s.occupied);
          if (nextIdx >= 0) {
            this.selectedSlotIdx = nextIdx;
            this.syncSelectedSoluteToCustomer(nextIdx);
          }
        }
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.alpha = Math.max(0, 1 - p.life / p.maxLife);
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
      }
    }

    // Update floating toasts
    for (let i = this.toasts.length - 1; i >= 0; i--) {
      const t = this.toasts[i];
      t.life += dt;
      t.text.y += t.vy * dt;
      t.text.setAlpha(Math.max(0, 1 - t.life / t.maxLife));
      if (t.life >= t.maxLife) {
        t.text.destroy();
        this.toasts.splice(i, 1);
      }
    }
  }

  private renderFrame(): void {
    // 1. Update Top HUD
    const mins = Math.floor(this.shiftTimeLeft / 60);
    const secs = Math.floor(this.shiftTimeLeft % 60);
    this.timerTxt.setText(
      `⏱ ${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
    );
    this.timerTxt.setColor(this.shiftTimeLeft <= 15 ? '#ff8b78' : '#8ce6ff');
    this.coinsTxt.setText(`🪙 ${this.save.coins}`);
    this.servedTxt.setText(`Served: ${this.ordersServed}`);

    // 2. Update Customer Seats
    this.slots.forEach((slot, idx) => {
      const v = this.seatViews[idx];
      const selected = idx === this.selectedSlotIdx && slot.occupied;

      if (slot.hasSpill) {
        v.portrait.setVisible(false);
        v.cardBg.setVisible(false);
        v.vipBadgeBg.setVisible(false);
        v.vipBadgeTxt.setVisible(false);
        v.nameTxt.setVisible(false);
        v.soluteDot.setVisible(false);
        v.soluteTxt.setVisible(false);
        v.stateBadgeBg.setVisible(false);
        v.stateBadgeTxt.setVisible(false);
        v.tempTxt.setVisible(false);
        v.patienceBg.setVisible(false);
        v.patienceFill.setVisible(false);

        v.spillSprite.setVisible(true);
        v.spillLabelBg.setVisible(true);
        v.spillLabelTxt
          .setVisible(true)
          .setText(`SCRUB SPILL (${slot.spillScrubsLeft})`);
        return;
      }

      v.spillSprite.setVisible(false);
      v.spillLabelBg.setVisible(false);
      v.spillLabelTxt.setVisible(false);

      if (!slot.occupied || !slot.order) {
        v.portrait.setVisible(false);
        v.cardBg.setVisible(false);
        v.vipBadgeBg.setVisible(false);
        v.vipBadgeTxt.setVisible(false);
        v.nameTxt.setVisible(false);
        v.soluteDot.setVisible(false);
        v.soluteTxt.setVisible(false);
        v.stateBadgeBg.setVisible(false);
        v.stateBadgeTxt.setVisible(false);
        v.tempTxt.setVisible(false);
        v.patienceBg.setVisible(false);
        v.patienceFill.setVisible(false);
        return;
      }

      const sol = SOLUTES[slot.order.soluteId];
      v.portrait.setVisible(true).setFrame(slot.portraitFrame);
      v.portrait.setY(12 + (1 - slot.arrivalAnim) * 40);
      v.portrait.setAlpha(slot.arrivalAnim);

      v.cardBg.setVisible(true);
      v.cardBg.setStrokeStyle(selected ? 3.5 : 2, selected ? 0xffe484 : slot.isVip ? 0xd99b38 : 0x8d6332);
      v.cardBg.setFillStyle(selected ? 0x362013 : 0x26170e, 0.95);

      v.vipBadgeBg.setVisible(slot.isVip);
      v.vipBadgeTxt.setVisible(slot.isVip);

      v.nameTxt.setVisible(true).setText(slot.customerName);
      v.soluteDot.setVisible(true).setFillStyle(sol.colorInt);
      v.soluteTxt.setVisible(true).setText(sol.name);

      const stateColors: Record<string, { bg: number; txt: string; label: string }> = {
        unsaturated: { bg: 0x1d3b4d, txt: '#8ce0ff', label: 'UNSATURATED' },
        saturated: { bg: 0x4f3915, txt: '#ffd466', label: 'SATURATED ★' },
        supersaturated: { bg: 0x4c1d4f, txt: '#ff9ee8', label: 'SUPERSATURATED ✦' },
      };
      const sc = stateColors[slot.order.targetState];
      v.stateBadgeBg.setVisible(true).setFillStyle(sc.bg);
      v.stateBadgeTxt.setVisible(true).setText(sc.label).setColor(sc.txt);
      v.tempTxt
        .setVisible(true)
        .setText(`Temp: ${slot.order.targetTempC}°C (±${slot.order.tempToleranceC}°)`);

      v.patienceBg.setVisible(true);
      v.patienceFill.setVisible(true);
      const pClamp = Phaser.Math.Clamp(slot.patience, 0, 1);
      v.patienceFill.width = 166 * pClamp;
      v.patienceFill.setFillStyle(
        pClamp > 0.5 ? 0x62d478 : pClamp > 0.25 ? 0xf2b544 : 0xf05c4f
      );
    });

    // 3. Draw Interactive Glowing Solubility Curve Graph
    this.drawSolubilityGraph();

    // 4. Draw Beaker Liquids, Crystals, Auto-Stirrer & Equilibrium Border
    this.drawBeakersAndGlow();

    // 5. Update Serve Button Readiness & Coach Tip
    const activeBeaker = this.getActiveBeaker();
    const selSlot = this.slots[this.selectedSlotIdx];
    const readyToServe =
      Boolean(selSlot?.occupied && selSlot.order) &&
      evaluateOrder(activeBeaker, selSlot.order!, selSlot.isVip, this.save.upgrades)
        .accepted;

    if (readyToServe) {
      const pulse = 0.5 + 0.5 * Math.sin(this.animClock * 6);
      this.serveBtnBg.setFillStyle(0x3ba860);
      this.serveBtnBg.setStrokeStyle(3 + pulse * 1.5, 0xd4ffdf);
      this.serveBtnTxt.setText('★ READY — SERVE NOW! ★');
    } else {
      this.serveBtnBg.setFillStyle(0x2d6942);
      this.serveBtnBg.setStrokeStyle(2, 0x8ad69f);
      this.serveBtnTxt.setText('★ SERVE DRINK');
    }

    // Dynamic contextual coach tip
    if (selSlot?.occupied && selSlot.order) {
      const ord = selSlot.order;
      const solName = SOLUTES[ord.soluteId].name;
      if (ord.targetState === 'supersaturated') {
        this.coachBannerTxt.setText(
          `Rock Candy Tip: Heat ${solName} to ~85°C, dissolve >${Math.round(
            getSolubility(ord.soluteId, ord.targetTempC) + 20
          )}g, then SLOW COOL to ${ord.targetTempC}°C!`
        );
      } else if (ord.targetState === 'saturated') {
        const satAtT = Math.round(getSolubility(ord.soluteId, ord.targetTempC));
        this.coachBannerTxt.setText(
          `Saturated Tip: Set ${ord.targetTempC}°C & scoop ~${satAtT}g of ${solName} right onto the curve!`
        );
      } else {
        const satAtT = Math.round(getSolubility(ord.soluteId, ord.targetTempC));
        this.coachBannerTxt.setText(
          `Unsaturated Tip: Keep ${solName} BELOW ${satAtT}g at ${ord.targetTempC}°C for a smooth tonic!`
        );
      }
    }
  }

  private drawSolubilityGraph(): void {
    const g = this.graphRect;
    const plotX = g.x + g.padL;
    const plotY = g.y + g.padT;
    const plotW = g.w - g.padL - g.padR;
    const plotH = g.h - g.padT - g.padB;

    const toX = (t: number) => plotX + (Phaser.Math.Clamp(t, 0, GRAPH_MAX_TEMP) / GRAPH_MAX_TEMP) * plotW;
    const toY = (gr: number) =>
      plotY + plotH - (Phaser.Math.Clamp(gr, 0, GRAPH_MAX_GRAMS) / GRAPH_MAX_GRAMS) * plotH;

    const gfx = this.graphGfx;
    gfx.clear();

    // Subtle chalkboard gridlines
    gfx.lineStyle(1, 0x2a3b47, 0.75);
    for (let t = 0; t <= 100; t += 20) {
      const px = toX(t);
      gfx.lineBetween(px, plotY, px, plotY + plotH);
    }
    for (let gr = 0; gr <= 200; gr += 50) {
      const py = toY(gr);
      gfx.lineBetween(plotX, py, plotX + plotW, py);
    }

    // Crisp axes
    gfx.lineStyle(2, 0x7c9eb2, 0.9);
    gfx.lineBetween(plotX, plotY, plotX, plotY + plotH);
    gfx.lineBetween(plotX, plotY + plotH, plotX + plotW, plotY + plotH);

    const activeBeaker = this.getActiveBeaker();
    const selSlot = this.slots[this.selectedSlotIdx];
    const focusSolute: SoluteId =
      activeBeaker.soluteId || selSlot?.order?.soluteId || this.selectedSolute;

    // Draw selected customer target window on the graph
    if (selSlot?.occupied && selSlot.order) {
      const ord = selSlot.order;
      const tMin = Math.max(0, ord.targetTempC - ord.tempToleranceC);
      const tMax = Math.min(100, ord.targetTempC + ord.tempToleranceC);
      const x1 = toX(tMin);
      const x2 = toX(tMax);
      const satAtTarget = getSolubility(ord.soluteId, ord.targetTempC);
      const yCurve = toY(satAtTarget);

      // Vertical temperature band
      gfx.fillStyle(0xffe699, 0.08);
      gfx.fillRect(x1, plotY, x2 - x1, plotH);

      const pulse = 0.5 + 0.5 * Math.sin(this.animClock * 5);

      if (ord.targetState === 'unsaturated') {
        gfx.fillStyle(0x6ce5ff, 0.14 + pulse * 0.06);
        gfx.fillRect(x1, yCurve + 6, x2 - x1, plotY + plotH - (yCurve + 6));
      } else if (ord.targetState === 'saturated') {
        gfx.lineStyle(2.5, 0xffe066, 0.7 + pulse * 0.3);
        gfx.strokeCircle(toX(ord.targetTempC), yCurve, 10 + pulse * 3);
      } else if (ord.targetState === 'supersaturated') {
        const superY = Math.max(plotY + 14, yCurve - 34);
        gfx.fillStyle(0xff9ee8, 0.16 + pulse * 0.08);
        gfx.fillRect(x1, plotY + 4, x2 - x1, Math.max(12, yCurve - plotY - 10));
        gfx.lineStyle(2.5, 0xff9ee8, 0.75 + pulse * 0.25);
        gfx.strokeCircle(toX(ord.targetTempC), superY, 9 + pulse * 3);
      }
    }

    // Draw all 3 solubility curves (glow pass + bright core pass)
    for (const sol of SOLUTE_LIST) {
      const isFocus = sol.id === focusSolute;
      const glowAlpha = isFocus ? 0.34 : 0.08;
      const coreAlpha = isFocus ? 1.0 : 0.36;

      // Outer glow
      gfx.lineStyle(isFocus ? 7 : 3, sol.colorInt, glowAlpha);
      gfx.beginPath();
      for (let t = 0; t <= 100; t += 4) {
        const px = toX(t);
        const py = toY(sol.curveFn(t));
        if (t === 0) gfx.moveTo(px, py);
        else gfx.lineTo(px, py);
      }
      gfx.strokePath();

      // Inner bright line
      gfx.lineStyle(isFocus ? 3 : 1.75, sol.colorInt, coreAlpha);
      gfx.beginPath();
      for (let t = 0; t <= 100; t += 4) {
        const px = toX(t);
        const py = toY(sol.curveFn(t));
        if (t === 0) gfx.moveTo(px, py);
        else gfx.lineTo(px, py);
      }
      gfx.strokePath();
    }

    // Plot active beaker state on the graph!
    const bx = toX(activeBeaker.tempC);
    const byDissolved = toY(activeBeaker.dissolvedGrams);
    const byAdded = toY(activeBeaker.addedGrams);

    // Subtle crosshair guide for current temperature
    gfx.lineStyle(1, 0xffffff, 0.22);
    gfx.lineBetween(bx, plotY, bx, plotY + plotH);

    // If undissolved crystals exist, show hollow circle at addedGrams + connecting line
    if (activeBeaker.precipitateGrams > 2) {
      gfx.lineStyle(1.5, 0xffd27a, 0.6);
      gfx.lineBetween(bx, byDissolved, bx, byAdded);
      gfx.lineStyle(2, 0xffd27a, 0.9);
      gfx.strokeCircle(bx, byAdded, 5);
    }

    // Live glowing beaker dot
    const dotColor =
      activeBeaker.state === 'supersaturated'
        ? 0xff9ee8
        : activeBeaker.state === 'saturated'
        ? 0xffe066
        : activeBeaker.state === 'crashed'
        ? 0xff6b5c
        : activeBeaker.soluteId
        ? SOLUTES[activeBeaker.soluteId].colorInt
        : 0xffffff;

    const pulseR = 9 + 2.5 * Math.sin(this.animClock * 6);
    gfx.fillStyle(dotColor, 0.28);
    gfx.fillCircle(bx, byDissolved, pulseR);
    gfx.fillStyle(dotColor, 1);
    gfx.fillCircle(bx, byDissolved, 5.5);
    gfx.lineStyle(2, 0xffffff, 0.95);
    gfx.strokeCircle(bx, byDissolved, 5.5);

    // Update top-right state pill on backboard
    const pillMap: Record<string, { label: string; bg: number; stroke: number; txt: string }> = {
      empty: { label: 'EMPTY', bg: 0x263540, stroke: 0x7c9eb2, txt: '#c8dce8' },
      unsaturated: { label: 'UNSATURATED', bg: 0x1a3b4c, stroke: 0x7be0ff, txt: '#a6edff' },
      saturated: { label: 'SATURATED ★', bg: 0x4d3814, stroke: 0xffe066, txt: '#ffe680' },
      supersaturated: { label: 'SUPERSATURATED ✦', bg: 0x4f1e54, stroke: 0xff9ee8, txt: '#ffc2f2' },
      crashed: { label: 'CRYSTAL CRASH!', bg: 0x5c1f1a, stroke: 0xff7b6b, txt: '#ffb4aa' },
    };
    const pm = pillMap[activeBeaker.state];
    this.graphStatePillBg.setFillStyle(pm.bg).setStrokeStyle(1.5, pm.stroke);
    this.graphStatePillTxt.setText(pm.label).setColor(pm.txt);
  }

  private drawBeakersAndGlow(): void {
    // 1. Glowing equilibrium border around workbench when active beaker is in equilibrium!
    const eqGfx = this.eqGlowGfx;
    eqGfx.clear();
    const active = this.getActiveBeaker();
    if (active.equilibriumActive) {
      const pulse = 0.55 + 0.45 * Math.sin(this.animClock * 4.5);
      const glowCol = active.state === 'supersaturated' ? 0xff9ee8 : 0xffd866;
      eqGfx.lineStyle(10, glowCol, 0.18 * pulse);
      eqGfx.strokeRoundedRect(22, 382, 1236, 316, 8);
      eqGfx.lineStyle(4, glowCol, 0.65 * pulse);
      eqGfx.strokeRoundedRect(22, 382, 1236, 316, 8);
    }

    // 2. Render liquid, crystals, stirrer paddle, and particles inside each beaker
    const lg = this.beakerLiquidGfx;
    lg.clear();

    this.beakers.forEach((b, idx) => {
      const bv = this.beakerViews[idx];
      if (!bv) return;

      const cx = bv.cx;
      const liquidBottomY = bv.cy - 18;
      const liquidW = 62;
      const liquidH = 54;

      // Burner flame glow under beaker when heating, frost glow when cooling
      if (b.thermalMode === 'heat') {
        const flicker = 0.7 + 0.3 * Math.sin(this.animClock * 18);
        lg.fillStyle(0xff6b2b, 0.55 * flicker);
        lg.fillEllipse(cx, bv.cy + 34, 52, 18);
        lg.fillStyle(0xffd25a, 0.75 * flicker);
        lg.fillEllipse(cx, bv.cy + 32, 28, 10);
      } else if (b.thermalMode === 'slow_cool' || b.thermalMode === 'fast_cool') {
        const chillCol = b.thermalMode === 'fast_cool' ? 0x5ea6ff : 0x7be8ff;
        lg.fillStyle(chillCol, 0.42);
        lg.fillEllipse(cx, bv.cy + 33, 54, 16);
      }

      // Water / solution fill
      const baseColor = b.soluteId ? SOLUTES[b.soluteId].colorInt : 0x8cd2f0;
      const fillAlpha = b.soluteId ? 0.52 + Math.min(0.28, b.dissolvedGrams / 450) : 0.28;
      lg.fillStyle(baseColor, fillAlpha);
      lg.fillRoundedRect(cx - liquidW / 2, liquidBottomY - liquidH, liquidW, liquidH, 5);

      // Surface meniscus highlight
      lg.fillStyle(0xffffff, 0.36);
      lg.fillEllipse(cx, liquidBottomY - liquidH + 2, liquidW - 4, 7);

      // Rotating Auto-Stirrer brass paddle (or manual stir swirl!)
      if (this.save.upgrades.autoStirrer || b.stirVelocity > 0.08) {
        const spin = this.animClock * (this.save.upgrades.autoStirrer ? 7 : 12);
        const paddleW = 14 + 10 * Math.abs(Math.cos(spin));
        lg.lineStyle(3, 0xe8bc6b, 0.85);
        lg.lineBetween(cx, liquidBottomY - liquidH - 18, cx, liquidBottomY - 12);
        lg.fillStyle(0xd4a45a, 0.9);
        lg.fillRect(cx - paddleW, liquidBottomY - 22, paddleW * 2, 6);
      }

      // Precipitate crystals settled at bottom of beaker
      if (b.precipitateGrams > 1.5 && b.soluteId) {
        const pileH = Math.min(22, 4 + b.precipitateGrams * 0.22);
        lg.fillStyle(SOLUTES[b.soluteId].colorInt, 0.92);
        lg.fillRoundedRect(
          cx - liquidW / 2 + 4,
          liquidBottomY - pileH,
          liquidW - 8,
          pileH,
          4
        );
        // Sparkling crystal facets
        lg.fillStyle(0xffffff, 0.7);
        for (let i = -2; i <= 2; i++) {
          lg.fillTriangle(
            cx + i * 11,
            liquidBottomY - pileH - 3,
            cx + i * 11 - 4,
            liquidBottomY - pileH + 4,
            cx + i * 11 + 4,
            liquidBottomY - pileH + 4
          );
        }
      }

      // Supersaturated shimmering rock candy crystal needles!
      if (b.state === 'supersaturated') {
        const shimmer = 0.65 + 0.35 * Math.sin(this.animClock * 7);
        lg.fillStyle(0xffccf5, shimmer);
        lg.fillTriangle(cx, liquidBottomY - liquidH + 6, cx - 10, liquidBottomY - 10, cx + 10, liquidBottomY - 10);
        lg.fillStyle(0xffffff, 0.75 * shimmer);
        lg.fillTriangle(cx - 14, liquidBottomY - liquidH + 22, cx - 22, liquidBottomY - 8, cx - 6, liquidBottomY - 8);
        lg.fillTriangle(cx + 14, liquidBottomY - liquidH + 20, cx + 6, liquidBottomY - 8, cx + 22, liquidBottomY - 8);
      }

      // Update beaker readout texts
      bv.tempReadout.setText(`${Math.round(b.tempC)}°C`);
      const precipTxt = b.precipitateGrams >= 2 ? ` (+${Math.round(b.precipitateGrams)}g solid)` : '';
      bv.gramsReadout.setText(`${Math.round(b.dissolvedGrams)}g${precipTxt}`);

      const stateTextMap: Record<string, { label: string; color: string }> = {
        empty: { label: 'EMPTY WATER', color: '#9ec5d6' },
        unsaturated: { label: 'UNSATURATED', color: '#8ce0ff' },
        saturated: { label: 'SATURATED ★', color: '#ffe066' },
        supersaturated: { label: 'SUPERSATURATED ✦', color: '#ff9ee8' },
        crashed: { label: 'CRYSTAL CRASH!', color: '#ff8a75' },
      };
      const st = stateTextMap[b.state];
      bv.stateReadout.setText(st.label).setColor(st.color);
    });

    // Draw floating beaker particles
    for (const p of this.particles) {
      lg.fillStyle(p.color, p.alpha);
      lg.fillCircle(p.x, p.y, p.r);
    }
  }

  private finishShift(): void {
    this.shiftEnding = true;
    persistSaveData(this.save);
    cafeAudio.playSfx(this, 'sfx_equilibrium', 0.65);

    const summary: ShiftSummary = {
      shift: this.save.shift,
      ordersServed: this.ordersServed,
      vipsServed: this.vipsServed,
      spillsCreated: this.spillsCreated,
      spillsCleaned: this.spillsCleaned,
      coinsEarned: this.shiftCoinsEarned,
      totalCoins: this.save.coins,
    };
    this.scene.start('ShopScene', { summary });
  }

  private relayout(w: number, h: number): void {
    // Full-bleed background
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(w / 2, h / 2).setScale(bgScale);

    // Top HUD spans full width, leaving safe top-left room for host Play menu
    const hudH = 48;
    this.hudBg.setSize(w, hudH);
    const leftSafe = w < 900 ? 64 : 24;
    this.shiftTxt.setPosition(leftSafe, 24);
    const spacing = Math.min(135, Math.max(88, (w - 280) / 4));
    this.timerTxt.setPosition(leftSafe + spacing * 0.9, 24);
    this.coinsTxt.setPosition(leftSafe + spacing * 1.85, 24);
    this.servedTxt.setPosition(leftSafe + spacing * 2.8, 24);

    const muteBtnBg = this.hudContainer.getByName('muteBtnBg') as Phaser.GameObjects.Rectangle | null;
    const muteBtnTxt = this.hudContainer.getByName('muteBtnTxt') as Phaser.GameObjects.Text | null;
    const guideBtnBg = this.hudContainer.getByName('guideBtnBg') as Phaser.GameObjects.Rectangle | null;
    const guideBtnTxt = this.hudContainer.getByName('guideBtnTxt') as Phaser.GameObjects.Text | null;

    if (muteBtnBg && muteBtnTxt) {
      muteBtnBg.setPosition(w - 58, 24);
      muteBtnTxt.setPosition(w - 58, 24);
    }
    if (guideBtnBg && guideBtnTxt) {
      guideBtnBg.setPosition(w - 156, 24);
      guideBtnTxt.setPosition(w - 156, 24);
    }

    // Fit 1280x672 playable logical stage below the 48px HUD bar
    const availH = Math.max(200, h - hudH);
    const stageScale = Math.min(w / LOGICAL_W, availH / (LOGICAL_H - hudH));
    const stageOffsetX = (w - LOGICAL_W * stageScale) / 2;
    const stageOffsetY = hudH + (availH - (LOGICAL_H - hudH) * stageScale) / 2 - hudH * stageScale;
    this.stage.setPosition(stageOffsetX, stageOffsetY).setScale(stageScale);

    // Guide modal centered
    const modalScale = Math.min((w - 28) / 650, (h - 28) / 390, 1.05);
    this.guideContainer.setPosition(w / 2, h / 2).setScale(modalScale);
  }

  private syncWindowHandle(): void {
    if (!window.game) return;
    const b = this.getActiveBeaker();
    window.game.state.screen = 'playing';
    window.game.state.score = this.save.coins;
    window.game.state.coins = this.save.coins;
    window.game.state.shift = this.save.shift;
    window.game.state.timeLeft = Math.round(this.shiftTimeLeft * 10) / 10;
    window.game.state.served = this.ordersServed;
    window.game.state.customersWaiting = this.slots.filter((s) => s.occupied).length;
    window.game.state.spillsActive = this.slots.filter((s) => s.hasSpill).length;
    window.game.state.activeBeaker = b
      ? {
          soluteId: b.soluteId,
          tempC: Math.round(b.tempC * 10) / 10,
          addedGrams: Math.round(b.addedGrams),
          dissolvedGrams: Math.round(b.dissolvedGrams),
          state: b.state,
          equilibriumActive: b.equilibriumActive,
        }
      : null;
  }
}
