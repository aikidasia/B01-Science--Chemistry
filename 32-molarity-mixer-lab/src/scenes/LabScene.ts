import Phaser from 'phaser';
import { labAudio } from '../audio';
import { FlaskRenderer } from '../flaskRenderer';
import { generateOrder, SHIFT_TOTAL_ORDERS } from '../orders';
import { getCachedSave, persistSaveData, registerAutoSave } from '../platform';
import {
  BatchEvaluation,
  BatchVerdict,
  LabOrder,
  REAGENT_LIST,
  REAGENTS,
  ReagentId,
  ShiftSummaryData,
} from '../types';
import { createLabButton, LabButton } from '../uiHelpers';

interface BottleSlot {
  id: ReagentId;
  sprite: Phaser.GameObjects.Image;
  ring: Phaser.GameObjects.Graphics;
  tagBg: Phaser.GameObjects.Graphics;
  tagText: Phaser.GameObjects.Text;
  nameText: Phaser.GameObjects.Text;
  baseX: number;
  baseY: number;
}

interface SteamPuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
}

export class LabScene extends Phaser.Scene {
  // Mode & Shift progression
  private mode: 'shift' | 'endless' = 'shift';
  private orderIndex = 1;
  private ordersTotal = SHIFT_TOTAL_ORDERS;
  private currentOrder!: LabOrder;
  private score = 0;
  private streak = 0;
  private exactMatches = 0;
  private accuracySum = 0;
  private ordersEvaluated = 0;
  private reagentWastedMl = 0;
  private efficiencyPct = 100;
  private usedCalcThisOrder = false;

  // Mixing state
  private selectedReagent: ReagentId = 'cobalt';
  private flaskReagent: ReagentId | null = null;
  private flaskStockMl = 0;
  private flaskWaterMl = 0;
  private flaskStockMolarity = 2.0;
  private pipetteSetMl = 20.0;
  private pipetteBusy = false;
  private pouringWater = false;
  private verdictOpen = false;
  private calcOpen = false;
  private orderElapsedSec = 0;

  // Dynamic Hazards
  private fizzActive = false;
  private fizzTimer = 0;
  private nextFizzDelay = 8;
  private pressure = 0; // 0 .. 100
  private fizzSoundCooldown = 0;
  private steamPuffs: SteamPuff[] = [];

  private powerOut = false;
  private surgeTimer = 0;
  private nextSurgeDelay = 12;
  private surgeFlickerTimer = 0;

  // Scene Display Objects
  private bg!: Phaser.GameObjects.Image;
  private hudBarGfx!: Phaser.GameObjects.Graphics;
  private hudOrderText!: Phaser.GameObjects.Text;
  private hudScoreText!: Phaser.GameObjects.Text;
  private hudEffText!: Phaser.GameObjects.Text;
  private hudStreakText!: Phaser.GameObjects.Text;
  private calcToggleBtn!: LabButton;
  private muteBtn!: LabButton;
  private endShiftBtn!: LabButton;

  // Order Clipboard
  private clipGfx!: Phaser.GameObjects.Graphics;
  private clipHeader!: Phaser.GameObjects.Text;
  private clipReagentBadge!: Phaser.GameObjects.Text;
  private clipSpecs!: Phaser.GameObjects.Text;
  private clipHazardNote!: Phaser.GameObjects.Text;

  // Bottles & Pipette
  private bottles: BottleSlot[] = [];
  private pipetteSprite!: Phaser.GameObjects.Image;
  private pipetteLiquidGfx!: Phaser.GameObjects.Graphics;
  private pipettePanelGfx!: Phaser.GameObjects.Graphics;
  private pipetteReadout!: Phaser.GameObjects.Text;
  private stepBtns: LabButton[] = [];
  private dispenseBtn!: LabButton;
  private rinseBtn!: LabButton;

  // Flask & Water
  private flask!: FlaskRenderer;
  private waterSprite!: Phaser.GameObjects.Image;
  private waterLabel!: Phaser.GameObjects.Text;
  private pourBtn!: LabButton;
  private dropBtn!: LabButton;

  // Spectrophotometer
  private spectroSprite!: Phaser.GameObjects.Image;
  private spectroGfx!: Phaser.GameObjects.Graphics;
  private spectroTitle!: Phaser.GameObjects.Text;
  private spectroMolarityText!: Phaser.GameObjects.Text;
  private spectroVolumeText!: Phaser.GameObjects.Text;
  private spectroStatusText!: Phaser.GameObjects.Text;
  private submitBtn!: LabButton;

  // Hazards UI
  private hazardGfx!: Phaser.GameObjects.Graphics;
  private valveSprite!: Phaser.GameObjects.Image;
  private valveLabel!: Phaser.GameObjects.Text;
  private pressureLabel!: Phaser.GameObjects.Text;
  private genSprite!: Phaser.GameObjects.Image;
  private genLabel!: Phaser.GameObjects.Text;
  private surgeOverlay!: Phaser.GameObjects.Rectangle;
  private surgeBanner!: Phaser.GameObjects.Text;
  private steamGfx!: Phaser.GameObjects.Graphics;

  // Toast / Floating Feedback
  private toastText!: Phaser.GameObjects.Text;
  private toastTimer = 0;

  // Verdict Modal
  private verdictContainer!: Phaser.GameObjects.Container;
  private verdictBg!: Phaser.GameObjects.Graphics;
  private verdictTitle!: Phaser.GameObjects.Text;
  private verdictDetail!: Phaser.GameObjects.Text;
  private verdictMath!: Phaser.GameObjects.Text;
  private verdictPrimaryBtn!: LabButton;
  private verdictSecondaryBtn!: LabButton;
  private lastEval: BatchEvaluation | null = null;

  // Formula + Mini-Calculator Drawer
  private calcContainer!: Phaser.GameObjects.Container;
  private calcBg!: Phaser.GameObjects.Graphics;
  private calcDisplayText!: Phaser.GameObjects.Text;
  private calcExpr = '';

  // Layout cache
  private viewW = 1280;
  private viewH = 720;
  private compact = false;
  private spectroRect = { x: 0, y: 0, w: 0, h: 0 };
  private hazardRect = { x: 0, y: 0, w: 0, h: 0 };
  private pipetteRestPos = { x: 400, y: 260 };

  private onResizeHandler?: (size: Phaser.Structs.Size) => void;
  private unsubscribeAutoSave?: () => void;
  private spaceKey?: Phaser.Input.Keyboard.Key;

  constructor() {
    super('LabScene');
  }

  public init(data?: { mode?: 'shift' | 'endless' }): void {
    this.mode = data?.mode ?? 'shift';
    this.orderIndex = 1;
    this.ordersTotal = this.mode === 'shift' ? SHIFT_TOTAL_ORDERS : 999;
    this.score = 0;
    this.streak = 0;
    this.exactMatches = 0;
    this.accuracySum = 0;
    this.ordersEvaluated = 0;
    this.reagentWastedMl = 0;
    this.efficiencyPct = 100;
    this.usedCalcThisOrder = false;

    this.selectedReagent = 'cobalt';
    this.flaskReagent = null;
    this.flaskStockMl = 0;
    this.flaskWaterMl = 0;
    this.pipetteSetMl = 20.0;
    this.pipetteBusy = false;
    this.pouringWater = false;
    this.verdictOpen = false;
    this.calcOpen = false;
    this.calcExpr = '';

    this.fizzActive = false;
    this.pressure = 0;
    this.steamPuffs = [];
    this.powerOut = false;
    this.toastTimer = 0;
    this.lastEval = null;
  }

  public create(): void {
    labAudio.bind(this);
    labAudio.unlockAndStartBgm();

    this.bg = this.add.image(0, 0, 'lab_bench').setDepth(0);

    this.createTopHud();
    this.createClipboard();
    this.createStockBottles();
    this.createFlaskAndWater();
    this.createPipetteStation();
    this.createSpectrophotometer();
    this.createHazardStation();
    this.createVerdictModal();
    this.createCalcDrawer();

    this.toastText = this.add
      .text(0, 0, '', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#ffffff',
        backgroundColor: '#0f4c5c',
        padding: { x: 14, y: 6 },
      })
      .setOrigin(0.5)
      .setDepth(85)
      .setVisible(false);

    // Keyboard shortcuts
    this.spaceKey = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.input.keyboard?.on('keydown-V', () => this.onVentValveClick());
    this.input.keyboard?.on('keydown-G', () => this.onGeneratorClick());
    this.input.keyboard?.on('keydown-UP', () => this.adjustPipette(1));
    this.input.keyboard?.on('keydown-DOWN', () => this.adjustPipette(-1));
    this.input.keyboard?.on('keydown-RIGHT', () => this.adjustPipette(0.5));
    this.input.keyboard?.on('keydown-LEFT', () => this.adjustPipette(-0.5));

    // Stop water pouring if pointer released anywhere
    this.input.on('pointerup', () => {
      if (this.pouringWater) {
        this.setPouringWater(false);
      }
    });

    // Responsive layout first so bottle/flask anchors exist before loadOrder positions pipette
    this.layoutScene(this.scale.width, this.scale.height);

    // Load first order
    this.loadOrder(1);

    this.onResizeHandler = (size: Phaser.Structs.Size) => {
      this.layoutScene(size.width, size.height);
    };
    this.scale.on('resize', this.onResizeHandler);

    // Register auto-save
    this.unsubscribeAutoSave = registerAutoSave(() => {
      const prev = getCachedSave();
      return {
        bestShiftScore:
          this.mode === 'shift' ? Math.max(prev.bestShiftScore, this.score) : prev.bestShiftScore,
        bestEndlessScore:
          this.mode === 'endless'
            ? Math.max(prev.bestEndlessScore, this.score)
            : prev.bestEndlessScore,
      };
    });

    // Bind window.game debug/sim helpers
    if (window.game) {
      window.game.triggerFizz = () => this.activateFizz();
      window.game.triggerSurge = () => this.activatePowerSurge();
    }
    this.syncWindowState();

    this.events.once('shutdown', () => {
      labAudio.stopWaterPour();
      if (this.onResizeHandler) {
        this.scale.off('resize', this.onResizeHandler);
      }
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
      }
      this.flask.destroy();
    });
  }

  private createTopHud(): void {
    this.hudBarGfx = this.add.graphics().setDepth(45);

    this.hudOrderText = this.add
      .text(0, 0, 'ORDER 1/6', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#0b3b49',
      })
      .setOrigin(0, 0.5)
      .setDepth(46);

    this.hudScoreText = this.add
      .text(0, 0, 'SCORE: 0', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '15px',
        color: '#0f766e',
      })
      .setOrigin(0, 0.5)
      .setDepth(46);

    this.hudEffText = this.add
      .text(0, 0, 'EFFICIENCY: 100%', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        color: '#047857',
      })
      .setOrigin(0, 0.5)
      .setDepth(46);

    this.hudStreakText = this.add
      .text(0, 0, 'STREAK: 0', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        color: '#1d4ed8',
      })
      .setOrigin(0, 0.5)
      .setDepth(46);

    this.calcToggleBtn = createLabButton(this, 0, 0, {
      width: 112,
      height: 32,
      label: 'M₁V₁ CALC',
      bgColor: 0xe0f2fe,
      hoverColor: 0xbae6fd,
      borderColor: 0x0284c7,
      textColor: '#0c4a6e',
      fontSize: 13,
      radius: 8,
      onClick: () => {
        labAudio.play('ui_click', 0.5);
        this.toggleCalc(!this.calcOpen);
      },
    });
    this.calcToggleBtn.container.setDepth(47);

    this.muteBtn = createLabButton(this, 0, 0, {
      width: 78,
      height: 32,
      label: labAudio.isMuted() ? 'MUTE' : 'SFX ON',
      bgColor: 0xf0fdfa,
      hoverColor: 0xccfbf1,
      borderColor: 0x0f766e,
      textColor: '#0f4c5c',
      fontSize: 12,
      radius: 8,
      onClick: () => {
        const muted = labAudio.toggleMute();
        this.muteBtn.setLabel(muted ? 'MUTE' : 'SFX ON');
        if (!muted) labAudio.play('ui_click', 0.5);
      },
    });
    this.muteBtn.container.setDepth(47);

    this.endShiftBtn = createLabButton(this, 0, 0, {
      width: 82,
      height: 32,
      label: 'FINISH',
      bgColor: 0xfee2e2,
      hoverColor: 0xfecaca,
      borderColor: 0xdc2626,
      textColor: '#991b1b',
      fontSize: 12,
      radius: 8,
      onClick: () => this.finishShift(),
    });
    this.endShiftBtn.container.setDepth(47);
    this.endShiftBtn.container.setVisible(this.mode === 'endless');
  }

  private createClipboard(): void {
    this.clipGfx = this.add.graphics().setDepth(25);
    this.clipHeader = this.add
      .text(0, 0, 'ORDER RX-117 • IV DRIP', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0, 0.5)
      .setDepth(26);

    this.clipReagentBadge = this.add
      .text(0, 0, 'COBALT BLUE', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#ffffff',
        backgroundColor: '#1e6bff',
        padding: { x: 8, y: 3 },
      })
      .setOrigin(0, 0.5)
      .setDepth(26);

    this.clipSpecs = this.add
      .text(0, 0, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        color: '#0f2937',
        lineSpacing: 5,
      })
      .setOrigin(0, 0)
      .setDepth(26);

    this.clipHazardNote = this.add
      .text(0, 0, '', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#b45309',
      })
      .setOrigin(0, 0.5)
      .setDepth(26);
  }

  private createStockBottles(): void {
    this.bottles = REAGENT_LIST.map((id) => {
      const spec = REAGENTS[id];
      const ring = this.add.graphics().setDepth(13);
      const sprite = this.add
        .image(0, 0, spec.bottleKey)
        .setOrigin(0.5, 1)
        .setDepth(15)
        .setInteractive({ useHandCursor: true });

      const tagBg = this.add.graphics().setDepth(16);
      const tagText = this.add
        .text(0, 0, '2.0 M', {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '13px',
          fontStyle: 'bold',
          color: '#0f172a',
        })
        .setOrigin(0.5)
        .setDepth(17);

      const nameText = this.add
        .text(0, 0, spec.name.split(' ')[0].toUpperCase(), {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '11px',
          fontStyle: 'bold',
          color: spec.cssColor,
        })
        .setOrigin(0.5)
        .setDepth(17);

      sprite.on('pointerdown', () => {
        if (this.verdictOpen || this.pipetteBusy) return;
        labAudio.unlockAndStartBgm();
        this.selectReagent(id);
      });

      return { id, sprite, ring, tagBg, tagText, nameText, baseX: 0, baseY: 0 };
    });
  }

  private createFlaskAndWater(): void {
    this.flask = new FlaskRenderer(this);

    this.waterSprite = this.add
      .image(0, 0, 'water_dispenser')
      .setOrigin(0.5, 1)
      .setDepth(15)
      .setInteractive({ useHandCursor: true });

    this.waterLabel = this.add
      .text(0, 0, 'DISTILLED H₂O', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#0369a1',
        backgroundColor: '#e0f2fe',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5)
      .setDepth(17);

    this.waterSprite.on('pointerdown', () => {
      if (this.verdictOpen || this.pipetteBusy) return;
      labAudio.unlockAndStartBgm();
      this.setPouringWater(true);
    });

    this.pourBtn = createLabButton(this, 0, 0, {
      width: 152,
      height: 44,
      label: 'HOLD: ADD H₂O',
      bgColor: 0x0284c7,
      hoverColor: 0x0ea5e9,
      borderColor: 0x0369a1,
      fontSize: 14,
      onDown: () => {
        if (!this.verdictOpen && !this.pipetteBusy) {
          this.setPouringWater(true);
        }
      },
      onUp: () => {
        this.setPouringWater(false);
      },
    });
    this.pourBtn.container.setDepth(30);

    this.dropBtn = createLabButton(this, 0, 0, {
      width: 112,
      height: 44,
      label: '+0.5 mL DROP',
      bgColor: 0xe0f2fe,
      hoverColor: 0xbae6fd,
      borderColor: 0x0284c7,
      textColor: '#0c4a6e',
      fontSize: 12,
      onClick: () => this.addFineWaterDrop(),
    });
    this.dropBtn.container.setDepth(30);
  }

  private createPipetteStation(): void {
    this.pipetteSprite = this.add
      .image(0, 0, 'pipette')
      .setOrigin(0.5, 0.5)
      .setDepth(28);
    this.pipetteLiquidGfx = this.add.graphics().setDepth(27);

    this.pipettePanelGfx = this.add.graphics().setDepth(25);
    this.pipetteReadout = this.add
      .text(0, 0, 'PIPETTE V₁: 20.0 mL', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        color: '#0b3b49',
      })
      .setOrigin(0.5)
      .setDepth(26);

    const deltas = [-10, -1, -0.5, 0.5, 1, 10];
    this.stepBtns = deltas.map((d) => {
      const label = d > 0 ? `+${d}` : `${d}`;
      const btn = createLabButton(this, 0, 0, {
        width: 44,
        height: 34,
        label,
        bgColor: d < 0 ? 0xf1f5f9 : 0xecfdf5,
        hoverColor: d < 0 ? 0xe2e8f0 : 0xd1fae5,
        borderColor: d < 0 ? 0x64748b : 0x059669,
        textColor: d < 0 ? '#334155' : '#065f46',
        fontSize: 13,
        radius: 7,
        onClick: () => this.adjustPipette(d),
      });
      btn.container.setDepth(30);
      return btn;
    });

    this.dispenseBtn = createLabButton(this, 0, 0, {
      width: 174,
      height: 44,
      label: 'DRAW & DISPENSE',
      bgColor: 0x0f766e,
      hoverColor: 0x14b8a6,
      borderColor: 0x0a534d,
      fontSize: 14,
      onClick: () => this.dispenseStock(),
    });
    this.dispenseBtn.container.setDepth(30);

    this.rinseBtn = createLabButton(this, 0, 0, {
      width: 96,
      height: 44,
      label: 'RINSE',
      bgColor: 0xfef2f2,
      hoverColor: 0xfee2e2,
      borderColor: 0xdc2626,
      textColor: '#b91c1c',
      fontSize: 13,
      onClick: () => this.rinseFlask(false),
    });
    this.rinseBtn.container.setDepth(30);
  }

  private createSpectrophotometer(): void {
    this.spectroSprite = this.add
      .image(0, 0, 'spectrophotometer')
      .setOrigin(0.5, 1)
      .setDepth(15);

    this.spectroGfx = this.add.graphics().setDepth(25);

    this.spectroTitle = this.add
      .text(0, 0, 'SPECTROPHOTOMETER', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#67e8f9',
      })
      .setOrigin(0, 0.5)
      .setDepth(26);

    this.spectroMolarityText = this.add
      .text(0, 0, 'M: 0.000 M', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '16px',
        color: '#f8fafc',
      })
      .setOrigin(0, 0.5)
      .setDepth(26);

    this.spectroVolumeText = this.add
      .text(0, 0, 'VOL: 0.0 / 100 mL', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        color: '#cbd5e1',
      })
      .setOrigin(0, 0.5)
      .setDepth(26);

    this.spectroStatusText = this.add
      .text(0, 0, 'READY — ADD STOCK', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#94a3b8',
      })
      .setOrigin(0, 0.5)
      .setDepth(26);

    this.submitBtn = createLabButton(this, 0, 0, {
      width: 210,
      height: 46,
      label: 'ANALYZE & SUBMIT',
      bgColor: 0x059669,
      hoverColor: 0x10b981,
      borderColor: 0x047857,
      fontSize: 15,
      onClick: () => this.submitBatch(),
    });
    this.submitBtn.container.setDepth(30);
  }

  private createHazardStation(): void {
    this.hazardGfx = this.add.graphics().setDepth(25);
    this.steamGfx = this.add.graphics().setDepth(60);

    this.valveSprite = this.add
      .image(0, 0, 'vent_valve')
      .setOrigin(0.5, 0.5)
      .setDepth(27)
      .setInteractive({ useHandCursor: true });

    this.valveSprite.on('pointerdown', () => {
      labAudio.unlockAndStartBgm();
      this.onVentValveClick();
    });

    this.valveLabel = this.add
      .text(0, 0, 'VENT [V]', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#991b1b',
      })
      .setOrigin(0.5)
      .setDepth(28);

    this.pressureLabel = this.add
      .text(0, 0, 'PSI: 0%', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        color: '#334155',
      })
      .setOrigin(0.5)
      .setDepth(28);

    this.genSprite = this.add
      .image(0, 0, 'generator_switch')
      .setOrigin(0.5, 0.5)
      .setDepth(57) // Above surge overlay so player can clearly see and click it during blackout!
      .setInteractive({ useHandCursor: true });

    this.genSprite.on('pointerdown', () => {
      labAudio.unlockAndStartBgm();
      this.onGeneratorClick();
    });

    this.genLabel = this.add
      .text(0, 0, 'POWER OK', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#065f46',
      })
      .setOrigin(0.5)
      .setDepth(58);

    this.surgeOverlay = this.add
      .rectangle(0, 0, 100, 100, 0x071521, 0)
      .setDepth(52)
      .setVisible(false);

    this.surgeBanner = this.add
      .text(0, 0, '⚡ POWER SURGE — ACTIVATE BACKUP GENERATOR [G]', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#fef08a',
        backgroundColor: '#7c2d12',
        padding: { x: 14, y: 6 },
      })
      .setOrigin(0.5)
      .setDepth(59)
      .setVisible(false);
  }

  private createVerdictModal(): void {
    this.verdictContainer = this.add.container(0, 0).setDepth(90).setVisible(false);
    this.verdictBg = this.add.graphics();
    this.verdictTitle = this.add
      .text(0, -104, 'EXACT MATCH!', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '28px',
        fontStyle: 'bold',
        color: '#047857',
      })
      .setOrigin(0.5);

    this.verdictDetail = this.add
      .text(0, -44, '', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        color: '#1e293b',
        align: 'center',
        wordWrap: { width: 440 },
      })
      .setOrigin(0.5);

    this.verdictMath = this.add
      .text(0, 26, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        color: '#0f4c5c',
        backgroundColor: '#f0fdfa',
        padding: { x: 12, y: 8 },
        align: 'center',
      })
      .setOrigin(0.5);

    this.verdictPrimaryBtn = createLabButton(this, 90, 102, {
      width: 170,
      height: 44,
      label: 'NEXT ORDER',
      bgColor: 0x0f766e,
      hoverColor: 0x14b8a6,
      borderColor: 0x0a534d,
      fontSize: 15,
      onClick: () => this.onVerdictContinue(),
    });

    this.verdictSecondaryBtn = createLabButton(this, -95, 102, {
      width: 150,
      height: 44,
      label: 'RETRY BATCH',
      bgColor: 0xf1f5f9,
      hoverColor: 0xe2e8f0,
      borderColor: 0x64748b,
      textColor: '#1e293b',
      fontSize: 14,
      onClick: () => this.onVerdictRetry(),
    });

    this.verdictContainer.add([
      this.verdictBg,
      this.verdictTitle,
      this.verdictDetail,
      this.verdictMath,
      this.verdictPrimaryBtn.container,
      this.verdictSecondaryBtn.container,
    ]);
  }

  private createCalcDrawer(): void {
    this.calcContainer = this.add.container(0, 0).setDepth(80).setVisible(false);
    this.calcBg = this.add.graphics();
    const w = 232;
    const h = 294;
    this.calcBg.fillStyle(0xffffff, 0.97);
    this.calcBg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
    this.calcBg.lineStyle(2.5, 0x0284c7, 0.95);
    this.calcBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);

    const formulaText = this.add
      .text(0, -h / 2 + 22, 'M₁·V₁ = M₂·V₂\nV₁ = (M₂ × V₂) / M₁', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        color: '#0369a1',
        align: 'center',
      })
      .setOrigin(0.5);

    this.calcBg.fillStyle(0x0f172a, 1);
    this.calcBg.fillRoundedRect(-w / 2 + 12, -h / 2 + 48, w - 24, 34, 6);

    this.calcDisplayText = this.add
      .text(w / 2 - 20, -h / 2 + 65, '0', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '16px',
        color: '#38bdf8',
      })
      .setOrigin(1, 0.5);

    this.calcContainer.add([this.calcBg, formulaText, this.calcDisplayText]);

    const keys = [
      ['7', '8', '9', '/'],
      ['4', '5', '6', '*'],
      ['1', '2', '3', '-'],
      ['C', '0', '.', '='],
    ];
    const startY = -h / 2 + 106;
    const cellW = 48;
    const cellH = 38;
    const gap = 6;

    keys.forEach((row, rIdx) => {
      row.forEach((key, cIdx) => {
        const kx = -((3 * (cellW + gap)) / 2) + cIdx * (cellW + gap);
        const ky = startY + rIdx * (cellH + gap);
        const isOp = ['/', '*', '-', '=', 'C'].includes(key);
        const btn = createLabButton(this, kx, ky, {
          width: cellW,
          height: cellH,
          label: key,
          bgColor: key === '=' ? 0x0f766e : isOp ? 0xe0f2fe : 0xf8fafc,
          hoverColor: key === '=' ? 0x14b8a6 : 0xbae6fd,
          borderColor: key === '=' ? 0x0a534d : 0x94a3b8,
          textColor: key === '=' ? '#ffffff' : '#0f172a',
          fontSize: 15,
          radius: 7,
          onClick: () => this.onCalcKey(key),
        });
        this.calcContainer.add(btn.container);
      });
    });

    const closeBtn = createLabButton(this, 0, h / 2 - 22, {
      width: 110,
      height: 28,
      label: 'CLOSE',
      bgColor: 0xf1f5f9,
      hoverColor: 0xe2e8f0,
      borderColor: 0x64748b,
      textColor: '#334155',
      fontSize: 12,
      radius: 6,
      onClick: () => this.toggleCalc(false),
    });
    this.calcContainer.add(closeBtn.container);
  }

  private onCalcKey(key: string): void {
    labAudio.play('pipette_click', 0.35);
    if (key === 'C') {
      this.calcExpr = '';
      this.calcDisplayText.setText('0');
      return;
    }
    if (key === '=') {
      const result = this.safeEvalCalc(this.calcExpr);
      if (result !== null) {
        const formatted = Number.isInteger(result) ? `${result}` : `${Math.round(result * 100) / 100}`;
        this.calcExpr = formatted;
        this.calcDisplayText.setText(formatted);
      } else {
        this.calcExpr = '';
        this.calcDisplayText.setText('ERR');
      }
      return;
    }
    if (this.calcExpr.length < 14) {
      this.calcExpr += key;
      this.calcDisplayText.setText(this.calcExpr);
    }
  }

  private safeEvalCalc(expr: string): number | null {
    // Simple safe left-to-right arithmetic parser (no eval)
    const tokens = expr.match(/(\d+\.?\d*|\.\d+|[+\-*/])/g);
    if (!tokens || tokens.length === 0) return null;
    try {
      // First handle * and /
      const pass1: (number | string)[] = [];
      let i = 0;
      while (i < tokens.length) {
        const tok = tokens[i];
        if ((tok === '*' || tok === '/') && pass1.length > 0 && i + 1 < tokens.length) {
          const left = Number(pass1.pop());
          const right = Number(tokens[i + 1]);
          if (!Number.isFinite(left) || !Number.isFinite(right)) return null;
          if (tok === '/' && Math.abs(right) < 1e-9) return null;
          pass1.push(tok === '*' ? left * right : left / right);
          i += 2;
        } else {
          pass1.push(tok === '+' || tok === '-' ? tok : Number(tok));
          i += 1;
        }
      }
      let acc = Number(pass1[0]);
      if (!Number.isFinite(acc)) return null;
      for (let j = 1; j < pass1.length; j += 2) {
        const op = pass1[j];
        const rhs = Number(pass1[j + 1]);
        if (!Number.isFinite(rhs)) return null;
        acc = op === '+' ? acc + rhs : acc - rhs;
      }
      return Number.isFinite(acc) ? acc : null;
    } catch {
      return null;
    }
  }

  private toggleCalc(open: boolean): void {
    this.calcOpen = open;
    if (open) {
      this.usedCalcThisOrder = true;
    }
    this.calcContainer.setVisible(open);
  }

  private loadOrder(orderNum: number): void {
    this.orderIndex = orderNum;
    this.currentOrder = generateOrder(orderNum, this.mode);
    this.usedCalcThisOrder = false;
    this.orderElapsedSec = 0;

    // Reset flask & mixing state
    this.flaskReagent = null;
    this.flaskStockMl = 0;
    this.flaskWaterMl = 0;
    this.flaskStockMolarity = this.currentOrder.bottleMolarities[this.selectedReagent];
    this.pipetteSetMl = 20.0;
    this.pipetteBusy = false;
    this.setPouringWater(false);
    this.flask.reset();

    // Reset hazards for new order
    this.fizzActive = false;
    this.pressure = 0;
    this.fizzTimer = 0;
    this.nextFizzDelay = 6.5 + Math.random() * 4.5;
    this.powerOut = false;
    this.surgeTimer = 0;
    this.nextSurgeDelay = 9.0 + Math.random() * 5.0;
    this.surgeOverlay.setVisible(false);
    this.surgeBanner.setVisible(false);

    // Update bottle concentration tags
    for (const b of this.bottles) {
      const m1 = this.currentOrder.bottleMolarities[b.id];
      b.tagText.setText(`${m1.toFixed(1)} M`);
    }

    this.selectReagent(this.currentOrder.reagent, true);
    this.updateOrderUI();
    this.updatePipetteReadout();
    this.syncFlaskVisuals();
    this.syncWindowState();
  }

  private updateOrderUI(): void {
    const o = this.currentOrder;
    const spec = REAGENTS[o.reagent];
    const orderStr =
      this.mode === 'shift'
        ? `ORDER ${this.orderIndex}/${this.ordersTotal}`
        : `ORDER #${this.orderIndex}`;
    this.hudOrderText.setText(orderStr);
    this.hudScoreText.setText(`SCORE: ${this.score}`);
    this.hudEffText.setText(`EFFICIENCY: ${Math.round(this.efficiencyPct)}%`);
    this.hudEffText.setColor(
      this.efficiencyPct >= 80 ? '#047857' : this.efficiencyPct >= 55 ? '#b45309' : '#dc2626'
    );
    this.hudStreakText.setText(`STREAK: ${this.streak}`);

    this.clipHeader.setText(`${o.batchCode}  •  ${o.batchType}`);
    this.clipReagentBadge.setText(`${spec.name.toUpperCase()} (${spec.formula})`);
    this.clipReagentBadge.setBackgroundColor(spec.cssColor);

    const tolPct = Math.round(o.tolerancePct * 1000) / 10;
    this.clipSpecs.setText(
      `TARGET M₂:  ${o.targetMolarity.toFixed(2)} M\n` +
        `TARGET V₂:  ${o.targetVolumeMl} mL\n` +
        `STOCK  M₁:  ${o.stockMolarity.toFixed(1)} M\n` +
        `TOLERANCE:  ±${tolPct}%`
    );

    const hazards: string[] = [];
    if (o.volatileFizz) hazards.push('⚠ VOLATILE FIZZ');
    if (o.powerSurgeEnabled) hazards.push('⚡ POWER SURGE RISK');
    this.clipHazardNote.setText(hazards.length > 0 ? hazards.join('  •  ') : '✓ STABLE REAGENT');
    this.clipHazardNote.setColor(hazards.length > 0 ? '#c2410c' : '#047857');
  }

  private selectReagent(id: ReagentId, silent = false): void {
    this.selectedReagent = id;
    if (!silent) {
      labAudio.play('pipette_click', 0.55);
    }
    this.redrawBottleHighlights();
    this.updatePipetteReadout();

    // Glide pipette smoothly above selected bottle
    const slot = this.bottles.find((b) => b.id === id);
    if (slot && !this.pipetteBusy) {
      this.tweens.killTweensOf(this.pipetteSprite);
      this.tweens.add({
        targets: this.pipetteSprite,
        x: slot.baseX,
        y: slot.baseY - (this.compact ? 112 : 168),
        angle: 0,
        duration: 210,
        ease: 'Cubic.easeOut',
      });
    }
    this.syncWindowState();
  }

  private redrawBottleHighlights(): void {
    for (const b of this.bottles) {
      const selected = b.id === this.selectedReagent;
      const spec = REAGENTS[b.id];
      b.ring.clear();
      if (selected) {
        b.ring.fillStyle(spec.hexColor, 0.22);
        b.ring.fillEllipse(b.baseX, b.baseY - 4, this.compact ? 64 : 88, 22);
        b.ring.lineStyle(3, spec.hexColor, 0.95);
        b.ring.strokeEllipse(b.baseX, b.baseY - 4, this.compact ? 64 : 88, 22);
      }
      b.sprite.setY(selected ? b.baseY - 6 : b.baseY);
    }
  }

  private adjustPipette(delta: number): void {
    if (this.verdictOpen || this.pipetteBusy) return;
    labAudio.play('pipette_click', 0.45);
    this.pipetteSetMl = Phaser.Math.Clamp(
      Math.round((this.pipetteSetMl + delta) * 2) / 2,
      0.5,
      120.0
    );
    this.updatePipetteReadout();
    this.syncWindowState();
  }

  private updatePipetteReadout(): void {
    const spec = REAGENTS[this.selectedReagent];
    const m1 = this.currentOrder ? this.currentOrder.bottleMolarities[this.selectedReagent] : 2.0;
    this.pipetteReadout.setText(
      `V₁: ${this.pipetteSetMl.toFixed(1)} mL  (${spec.name.split(' ')[0]} ${m1.toFixed(1)}M)`
    );
  }

  private dispenseStock(): void {
    if (this.verdictOpen || this.pipetteBusy) return;
    const drawMl = this.pipetteSetMl;
    const spec = REAGENTS[this.selectedReagent];
    const bottleSlot = this.bottles.find((b) => b.id === this.selectedReagent);
    const neckTop = this.flask.getNeckTopPoint();

    // Prevent mixing two incompatible colored reagents in the same flask
    if (this.flaskReagent && this.flaskReagent !== this.selectedReagent && this.flaskStockMl > 0) {
      this.showToast('RINSE FLASK BEFORE SWITCHING REAGENTS!', '#b91c1c');
      labAudio.play('batch_fail', 0.45);
      return;
    }

    const totalAfter = this.flaskStockMl + this.flaskWaterMl + drawMl;
    if (totalAfter > this.currentOrder.targetVolumeMl * 1.18) {
      this.showToast('FLASK FULL — RINSE TO START FRESH', '#b45309');
      labAudio.play('batch_fail', 0.45);
      return;
    }

    this.pipetteBusy = true;
    this.setPouringWater(false);
    labAudio.play('pipette_draw', 0.65);

    const startX = bottleSlot ? bottleSlot.baseX : this.pipetteRestPos.x;
    const dipY = bottleSlot ? bottleSlot.baseY - (this.compact ? 86 : 134) : this.pipetteRestPos.y;
    const hoverNeckY = neckTop.y - (this.compact ? 58 : 78);

    this.tweens.killTweensOf(this.pipetteSprite);

    // Step 1: Dip into bottle -> Step 2: Glide over flask neck -> Step 3: Dispense stream -> Step 4: Return
    this.tweens.chain({
      targets: this.pipetteSprite,
      tweens: [
        {
          x: startX,
          y: dipY,
          duration: 160,
          ease: 'Sine.easeInOut',
        },
        {
          x: neckTop.x,
          y: hoverNeckY,
          duration: 240,
          ease: 'Cubic.easeInOut',
          onComplete: () => {
            labAudio.play('pipette_dispense', 0.7);
            this.flask.setStream(true, spec.hexColor, neckTop.x, neckTop.y - 16);
            this.flaskReagent = this.selectedReagent;
            this.flaskStockMolarity = this.currentOrder.bottleMolarities[this.selectedReagent];
            this.flaskStockMl = Math.round((this.flaskStockMl + drawMl) * 10) / 10;
            this.syncFlaskVisuals();
            this.flask.disturbSurface(3.6);
            this.syncWindowState();
          },
        },
        {
          y: hoverNeckY + 8,
          duration: 340,
          ease: 'Sine.easeInOut',
          onComplete: () => {
            this.flask.setStream(false, spec.hexColor);
          },
        },
        {
          x: startX,
          y: dipY - 26,
          duration: 220,
          ease: 'Cubic.easeOut',
          onComplete: () => {
            this.pipetteBusy = false;
            this.syncWindowState();
          },
        },
      ],
    });
  }

  private setPouringWater(active: boolean): void {
    if (this.pouringWater === active) return;
    this.pouringWater = active;
    if (active) {
      labAudio.startWaterPour();
      const neckTop = this.flask.getNeckTopPoint();
      this.flask.setStream(true, 0x7dd3fc, neckTop.x + 2, neckTop.y - 24);
    } else {
      labAudio.stopWaterPour();
      this.flask.setStream(false, 0x7dd3fc);
    }
  }

  private addFineWaterDrop(): void {
    if (this.verdictOpen || this.pipetteBusy) return;
    const total = this.flaskStockMl + this.flaskWaterMl;
    if (total >= this.currentOrder.targetVolumeMl * 1.16) {
      this.showToast('FLASK AT MAX CAPACITY!', '#dc2626');
      return;
    }
    labAudio.play('pipette_click', 0.45, 1.25);
    this.flaskWaterMl = Math.round((this.flaskWaterMl + 0.5) * 10) / 10;
    this.flask.disturbSurface(1.8);
    this.syncFlaskVisuals();
    this.syncWindowState();
  }

  private rinseFlask(fromSpill: boolean): void {
    if (this.verdictOpen) return;
    this.setPouringWater(false);
    const wasted = this.flaskStockMl;
    if (wasted > 0) {
      this.reagentWastedMl += wasted;
      this.efficiencyPct = Math.max(10, this.efficiencyPct - (fromSpill ? 14 : Math.min(12, wasted * 0.3)));
    }
    this.flaskReagent = null;
    this.flaskStockMl = 0;
    this.flaskWaterMl = 0;
    this.fizzActive = false;
    this.pressure = 0;
    this.flask.reset();
    this.syncFlaskVisuals();
    this.updateOrderUI();
    if (!fromSpill) {
      labAudio.play('valve_hiss', 0.45, 1.15);
      this.showToast(
        wasted > 0 ? `RINSED FLASK (-${wasted.toFixed(1)} mL STOCK WASTED)` : 'FLASK RINSED',
        wasted > 0 ? '#b45309' : '#0f4c5c'
      );
    }
    this.syncWindowState();
  }

  private getCurrentMolarity(): number {
    const totalMl = this.flaskStockMl + this.flaskWaterMl;
    if (totalMl <= 0.01 || this.flaskStockMl <= 0.01) return 0;
    return (this.flaskStockMolarity * this.flaskStockMl) / totalMl;
  }

  private syncFlaskVisuals(): void {
    const totalMl = this.flaskStockMl + this.flaskWaterMl;
    this.flask.setState({
      currentVolumeMl: totalMl,
      targetVolumeMl: this.currentOrder.targetVolumeMl,
      stockMl: this.flaskStockMl,
      stockMolarity: this.flaskStockMolarity,
      reagent: this.flaskReagent,
      fizzIntensity: this.fizzActive ? Phaser.Math.Clamp(this.pressure / 100, 0.25, 1) : 0,
    });
  }

  private submitBatch(): void {
    if (this.verdictOpen || this.pipetteBusy) return;
    if (this.powerOut) {
      labAudio.play('batch_fail', 0.55);
      this.showToast('SPECTROPHOTOMETER OFFLINE — FLIP BACKUP GEN [G]!', '#b45309');
      return;
    }

    const totalMl = this.flaskStockMl + this.flaskWaterMl;
    if (totalMl < 1) {
      labAudio.play('batch_fail', 0.5);
      this.showToast('FLASK IS EMPTY — ADD STOCK & DISTILLED H₂O!', '#b45309');
      return;
    }

    this.setPouringWater(false);
    const o = this.currentOrder;
    const measuredM = this.getCurrentMolarity();
    const volErrPct = (totalMl - o.targetVolumeMl) / o.targetVolumeMl;
    const molErrPct = (measuredM - o.targetMolarity) / o.targetMolarity;
    const absMolErr = Math.abs(molErrPct);
    const absVolErr = Math.abs(volErrPct);

    let verdict: BatchVerdict = 'EXACT_MATCH';
    let passed = false;
    let label = 'EXACT MATCH';
    let detail = '';

    if (this.flaskReagent !== o.reagent) {
      verdict = 'WRONG_REAGENT';
      label = 'WRONG REAGENT';
      detail = `Order required ${REAGENTS[o.reagent].name}, but flask contains ${
        this.flaskReagent ? REAGENTS[this.flaskReagent].name : 'plain water'
      }.`;
    } else if (absVolErr > 0.04) {
      if (volErrPct < -0.04) {
        verdict = 'VOLUME_SHORT';
        label = 'UNDER-FILLED FLASK';
        detail = `Fill to the ${o.targetVolumeMl} mL meniscus mark with distilled H₂O (currently ${totalMl.toFixed(1)} mL).`;
      } else {
        verdict = 'VOLUME_OVERFILL';
        label = 'OVER-FILLED / OVER-DILUTED';
        detail = `Liquid exceeded the ${o.targetVolumeMl} mL calibration line (${totalMl.toFixed(1)} mL).`;
      }
    } else if (absMolErr > o.tolerancePct) {
      if (molErrPct < 0) {
        verdict = 'OVER_DILUTED';
        label = 'OVER-DILUTED';
        detail = `Measured ${measuredM.toFixed(3)} M is below target ${o.targetMolarity.toFixed(2)} M.`;
      } else {
        verdict = 'TOXIC_CONCENTRATED';
        label = 'TOXIC / OVER-CONCENTRATED';
        detail = `Measured ${measuredM.toFixed(3)} M exceeds safe clinical limit for ${o.targetMolarity.toFixed(2)} M!`;
      }
    } else {
      verdict = 'EXACT_MATCH';
      passed = true;
      label = 'EXACT MATCH';
      detail = `Spectrophotometer confirms ${measuredM.toFixed(3)} M at ${totalMl.toFixed(1)} mL — approved for clinical dispatch!`;
    }

    const accuracyPct = passed
      ? Math.max(85, Math.min(100, (1 - (absMolErr * 0.7 + absVolErr * 0.3)) * 100))
      : Math.max(0, (1 - Math.min(1, absMolErr + absVolErr)) * 100);

    let pointsAwarded = 0;
    let mentalMathBonus = 0;

    if (passed) {
      this.streak += 1;
      this.exactMatches += 1;
      const basePts = Math.round(150 + accuracyPct * 1.5);
      const streakBonus = Math.min(150, (this.streak - 1) * 35);
      mentalMathBonus = this.usedCalcThisOrder ? 0 : 50;
      pointsAwarded = basePts + streakBonus + mentalMathBonus;
      this.score += pointsAwarded;
      labAudio.play('spectro_chime', 0.75);
    } else {
      this.streak = 0;
      this.reagentWastedMl += this.flaskStockMl;
      this.efficiencyPct = Math.max(10, this.efficiencyPct - 10);
      labAudio.play('batch_fail', 0.7);
    }

    this.ordersEvaluated += 1;
    this.accuracySum += accuracyPct;

    this.lastEval = {
      verdict,
      passed,
      label,
      detail,
      measuredMolarity: measuredM,
      targetMolarity: o.targetMolarity,
      measuredVolumeMl: totalMl,
      targetVolumeMl: o.targetVolumeMl,
      accuracyPct,
      pointsAwarded,
      mentalMathBonus,
    };

    this.updateOrderUI();
    this.showVerdictModal(this.lastEval);
    this.syncWindowState();
  }

  private showVerdictModal(ev: BatchEvaluation): void {
    this.verdictOpen = true;
    this.toggleCalc(false);
    this.verdictContainer.setVisible(true);

    const o = this.currentOrder;
    const cardW = Math.min(this.viewW - 32, 500);
    const cardH = 290;
    const borderCol = ev.passed ? 0x059669 : ev.verdict === 'TOXIC_CONCENTRATED' ? 0xdc2626 : 0xd97706;

    this.verdictBg.clear();
    this.verdictBg.fillStyle(0x0b1f2a, 0.45);
    this.verdictBg.fillRect(-this.viewW / 2, -this.viewH / 2, this.viewW, this.viewH);

    this.verdictBg.fillStyle(0xffffff, 0.98);
    this.verdictBg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 16);
    this.verdictBg.lineStyle(3.5, borderCol, 1);
    this.verdictBg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 16);

    this.verdictTitle.setText(ev.label);
    this.verdictTitle.setColor(
      ev.passed ? '#047857' : ev.verdict === 'TOXIC_CONCENTRATED' ? '#dc2626' : '#b45309'
    );

    const bonusStr = ev.passed
      ? `\n+${ev.pointsAwarded} PTS  (Accuracy: ${ev.accuracyPct.toFixed(1)}%${
          ev.mentalMathBonus > 0 ? ' • +50 Mental Math!' : ''
        })`
      : '';
    this.verdictDetail.setText(ev.detail + bonusStr);

    this.verdictMath.setText(
      `M₁V₁ = M₂V₂  ⇒  V₁ = (${o.targetMolarity.toFixed(2)} × ${o.targetVolumeMl}) / ${o.stockMolarity.toFixed(1)} = ${o.requiredStockMl.toFixed(1)} mL\n` +
        `YOUR MIX: ${this.flaskStockMl.toFixed(1)} mL Stock + ${this.flaskWaterMl.toFixed(1)} mL H₂O = ${ev.measuredVolumeMl.toFixed(1)} mL`
    );

    if (ev.passed) {
      const isLast = this.mode === 'shift' && this.orderIndex >= this.ordersTotal;
      this.verdictPrimaryBtn.setLabel(isLast ? 'SHIFT REPORT' : 'NEXT ORDER');
      this.verdictPrimaryBtn.container.setPosition(0, 102);
      this.verdictSecondaryBtn.container.setVisible(false);
    } else {
      this.verdictPrimaryBtn.setLabel('SKIP ORDER');
      this.verdictPrimaryBtn.container.setPosition(92, 102);
      this.verdictSecondaryBtn.setLabel('RETRY BATCH');
      this.verdictSecondaryBtn.container.setPosition(-92, 102);
      this.verdictSecondaryBtn.container.setVisible(true);
    }
  }

  private onVerdictContinue(): void {
    labAudio.play('ui_click', 0.55);
    this.verdictOpen = false;
    this.verdictContainer.setVisible(false);

    if (this.mode === 'shift' && this.orderIndex >= this.ordersTotal) {
      this.finishShift();
      return;
    }
    this.loadOrder(this.orderIndex + 1);
  }

  private onVerdictRetry(): void {
    labAudio.play('ui_click', 0.55);
    this.verdictOpen = false;
    this.verdictContainer.setVisible(false);
    this.rinseFlask(false);
  }

  private activateFizz(): void {
    if (this.fizzActive || this.verdictOpen) return;
    this.fizzActive = true;
    this.pressure = Math.max(this.pressure, 18);
    labAudio.play('fizz_bubble', 0.7);
    this.showToast('⚠ VOLATILE FIZZ — TAP VENT VALVE [V]!', '#c2410c');
    this.syncFlaskVisuals();
    this.syncWindowState();
  }

  private onVentValveClick(): void {
    if (this.verdictOpen) return;
    labAudio.play('valve_hiss', 0.65);

    // Spin valve wheel
    this.tweens.add({
      targets: this.valveSprite,
      angle: this.valveSprite.angle + 120,
      duration: 240,
      ease: 'Cubic.easeOut',
    });

    // Spawn steam puffs
    for (let i = 0; i < 8; i++) {
      this.steamPuffs.push({
        x: this.valveSprite.x + (Math.random() - 0.5) * 16,
        y: this.valveSprite.y - 20,
        vx: (Math.random() - 0.5) * 70,
        vy: -55 - Math.random() * 65,
        r: 6 + Math.random() * 7,
        life: 0.65,
      });
    }

    if (this.fizzActive || this.pressure > 0) {
      this.pressure = Math.max(0, this.pressure - 38);
      if (this.pressure <= 4) {
        this.pressure = 0;
        this.fizzActive = false;
        this.fizzTimer = 0;
        this.nextFizzDelay = 9 + Math.random() * 5;
        this.score += 25;
        this.updateOrderUI();
        this.showToast('✓ PRESSURE VENTED (+25 PTS)', '#047857');
      }
      this.syncFlaskVisuals();
      this.syncWindowState();
    }
  }

  private activatePowerSurge(): void {
    if (this.powerOut || this.verdictOpen) return;
    this.powerOut = true;
    this.surgeFlickerTimer = 0.55;
    this.surgeOverlay.setVisible(true).setAlpha(0.56);
    this.surgeBanner.setVisible(true);
    labAudio.play('power_surge', 0.75);
    this.syncWindowState();
  }

  private onGeneratorClick(): void {
    if (this.verdictOpen) return;
    labAudio.play('generator_clunk', 0.75);
    this.tweens.add({
      targets: this.genSprite,
      scaleX: this.genSprite.scaleX * 1.12,
      scaleY: this.genSprite.scaleY * 0.9,
      duration: 90,
      yoyo: true,
    });

    if (this.powerOut) {
      this.powerOut = false;
      this.surgeTimer = 0;
      this.nextSurgeDelay = 12 + Math.random() * 6;
      this.surgeOverlay.setVisible(false);
      this.surgeBanner.setVisible(false);
      this.score += 25;
      this.updateOrderUI();
      this.showToast('⚡ BACKUP POWER RESTORED (+25 PTS)', '#047857');
      this.syncWindowState();
    }
  }

  private showToast(msg: string, bgHex: string): void {
    this.toastText.setText(msg);
    this.toastText.setBackgroundColor(bgHex);
    this.toastText.setVisible(true);
    this.toastText.setAlpha(1);
    this.toastTimer = 2.4;
  }

  private finishShift(): void {
    labAudio.stopWaterPour();
    const avgAcc = this.ordersEvaluated > 0 ? this.accuracySum / this.ordersEvaluated : 0;
    const prev = getCachedSave();
    const bestScore =
      this.mode === 'shift'
        ? Math.max(prev.bestShiftScore, this.score)
        : Math.max(prev.bestEndlessScore, this.score);

    void persistSaveData({
      bestShiftScore: this.mode === 'shift' ? bestScore : prev.bestShiftScore,
      bestEndlessScore: this.mode === 'endless' ? bestScore : prev.bestEndlessScore,
      totalBatchesPrepared: prev.totalBatchesPrepared + this.exactMatches,
    });

    let grade: 'S' | 'A' | 'B' | 'C' = 'C';
    if (this.exactMatches >= (this.mode === 'shift' ? 6 : 5) && this.efficiencyPct >= 85 && avgAcc >= 95) {
      grade = 'S';
    } else if (this.exactMatches >= 4 && this.efficiencyPct >= 70) {
      grade = 'A';
    } else if (this.exactMatches >= 2) {
      grade = 'B';
    }

    const summary: ShiftSummaryData = {
      mode: this.mode,
      score: this.score,
      ordersCompleted: Math.max(1, this.ordersEvaluated),
      ordersTotal: this.mode === 'shift' ? this.ordersTotal : this.ordersEvaluated,
      exactMatches: this.exactMatches,
      avgAccuracyPct: avgAcc,
      efficiencyPct: this.efficiencyPct,
      reagentWastedMl: this.reagentWastedMl,
      bestScore,
      grade,
    };

    this.scene.start('ShiftSummaryScene', summary);
  }

  private layoutScene(w: number, h: number): void {
    this.viewW = w;
    this.viewH = h;
    this.compact = h < 460 || w < 860;
    const c = this.compact;

    // Background cover
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(w / 2, h / 2).setScale(bgScale);

    // 1. Top Clinical HUD Bar
    const hudH = c ? 42 : 48;
    this.hudBarGfx.clear();
    this.hudBarGfx.fillStyle(0xffffff, 0.92);
    this.hudBarGfx.fillRect(0, 0, w, hudH);
    this.hudBarGfx.lineStyle(2, 0x0f766e, 0.35);
    this.hudBarGfx.lineBetween(0, hudH, w, hudH);

    const hudY = hudH / 2;
    const safeLeft = c ? 56 : 18; // leave clearance for host top-left button on phones
    this.hudOrderText.setFontSize(c ? '13px' : '16px').setPosition(safeLeft, hudY);
    this.hudScoreText.setFontSize(c ? '13px' : '15px').setPosition(safeLeft + (c ? 96 : 138), hudY);
    this.hudEffText
      .setFontSize(c ? '12px' : '14px')
      .setPosition(safeLeft + (c ? 198 : 284), hudY);
    this.hudStreakText
      .setFontSize(c ? '12px' : '14px')
      .setVisible(!c || w > 720)
      .setPosition(safeLeft + (c ? 336 : 458), hudY);

    let rightCursor = w - 14;
    this.muteBtn.resize(c ? 68 : 78, c ? 28 : 32);
    this.muteBtn.container.setPosition(rightCursor - (c ? 34 : 39), hudY);
    rightCursor -= c ? 76 : 88;

    this.calcToggleBtn.resize(c ? 96 : 112, c ? 28 : 32);
    this.calcToggleBtn.container.setPosition(rightCursor - (c ? 48 : 56), hudY);
    rightCursor -= c ? 104 : 122;

    if (this.mode === 'endless') {
      this.endShiftBtn.resize(c ? 68 : 82, c ? 28 : 32);
      this.endShiftBtn.container.setPosition(rightCursor - (c ? 34 : 41), hudY);
    }

    // 2. Left Zone: Order Clipboard (top-left) + 3 Stock Bottles (bottom-left)
    const leftPad = 14;
    const clipW = c ? Math.min(242, w * 0.3) : Math.min(286, w * 0.24);
    const clipH = c ? 142 : 176;
    const clipX = leftPad;
    const clipY = hudH + (c ? 6 : 14);

    this.clipGfx.clear();
    this.clipGfx.fillStyle(0xffffff, 0.94);
    this.clipGfx.fillRoundedRect(clipX, clipY, clipW, clipH, 12);
    this.clipGfx.lineStyle(2, 0x0f766e, 0.75);
    this.clipGfx.strokeRoundedRect(clipX, clipY, clipW, clipH, 12);
    this.clipGfx.fillStyle(0x0f4c5c, 1);
    this.clipGfx.fillRoundedRect(clipX, clipY, clipW, c ? 22 : 30, { tl: 12, tr: 12, bl: 0, br: 0 });

    this.clipHeader
      .setFontSize(c ? '11px' : '13px')
      .setPosition(clipX + 10, clipY + (c ? 11 : 15));
    this.clipReagentBadge
      .setFontSize(c ? '11px' : '13px')
      .setPosition(clipX + 10, clipY + (c ? 36 : 48));
    this.clipSpecs
      .setFontSize(c ? '11px' : '13px')
      .setLineSpacing(c ? 2 : 5)
      .setPosition(clipX + 10, clipY + (c ? 52 : 68));
    this.clipHazardNote
      .setFontSize(c ? '10px' : '11px')
      .setPosition(clipX + 10, clipY + clipH - (c ? 11 : 16));

    // Stock bottles grounded along lower-left bench
    const benchY = h - (c ? 62 : 76);
    const bottleScale = c ? Math.min(0.36, h / 1150) : Math.min(0.56, h / 1280);
    const bottleSpacing = c ? Math.min(72, w * 0.085) : Math.min(96, w * 0.082);
    const firstBottleX = leftPad + bottleSpacing * 0.62;

    this.bottles.forEach((b, idx) => {
      b.baseX = firstBottleX + idx * bottleSpacing;
      b.baseY = benchY;
      b.sprite.setPosition(b.baseX, b.baseY).setScale(bottleScale);

      const tagW = c ? 54 : 66;
      const tagH = c ? 20 : 24;
      const tagY = b.baseY - (c ? 42 : 64);
      b.tagBg.clear();
      b.tagBg.fillStyle(0xffffff, 0.94);
      b.tagBg.fillRoundedRect(b.baseX - tagW / 2, tagY - tagH / 2, tagW, tagH, 6);
      b.tagBg.lineStyle(1.5, REAGENTS[b.id].hexColor, 0.9);
      b.tagBg.strokeRoundedRect(b.baseX - tagW / 2, tagY - tagH / 2, tagW, tagH, 6);

      b.tagText.setFontSize(c ? '11px' : '13px').setPosition(b.baseX, tagY);
      b.nameText.setFontSize(c ? '10px' : '11px').setPosition(b.baseX, b.baseY + 11);
    });
    this.redrawBottleHighlights();

    // 3. Center Zone: Volumetric Flask + Distilled Water Dispenser + Pipette Control Strip
    const flaskX = w * (c ? 0.51 : 0.49);
    const flaskBottomY = benchY + (c ? 4 : 6);
    const flaskScale = c ? Math.min(0.56, (h - 140) / 470) : Math.min(0.86, (h - 190) / 500);
    this.flask.setLayout(flaskX, flaskBottomY, flaskScale);

    const waterX = flaskX - (c ? 98 : 146);
    const waterScale = c ? bottleScale * 0.98 : bottleScale * 1.02;
    this.waterSprite.setPosition(waterX, benchY).setScale(waterScale);
    this.waterLabel
      .setFontSize(c ? '10px' : '11px')
      .setPosition(waterX, benchY - (c ? 36 : 56));

    // Pipette resting above selected bottle
    const selSlot = this.bottles.find((b) => b.id === this.selectedReagent) ?? this.bottles[0];
    this.pipetteRestPos = {
      x: selSlot.baseX,
      y: selSlot.baseY - (c ? 112 : 168),
    };
    if (!this.pipetteBusy) {
      this.tweens.killTweensOf(this.pipetteSprite);
      this.pipetteSprite
        .setPosition(this.pipetteRestPos.x, this.pipetteRestPos.y)
        .setScale(c ? 0.34 : 0.5);
    }

    // Bottom Action Control Dock (Pipette stepper + Dispense + Water Pour + Drop + Rinse)
    const dockY = h - (c ? 26 : 32);
    const panelW = Math.min(w - 28, c ? 800 : 940);
    const panelH = c ? 48 : 56;
    const panelX = w / 2 - panelW / 2;
    const panelTop = h - panelH - 4;

    this.pipettePanelGfx.clear();
    this.pipettePanelGfx.fillStyle(0xffffff, 0.94);
    this.pipettePanelGfx.fillRoundedRect(panelX, panelTop, panelW, panelH, 12);
    this.pipettePanelGfx.lineStyle(2, 0x0f766e, 0.55);
    this.pipettePanelGfx.strokeRoundedRect(panelX, panelTop, panelW, panelH, 12);

    // Pipette Readout badge cleanly positioned under the Order Clipboard (zero overlap with bottles)
    this.pipetteReadout
      .setFontSize(c ? '11px' : '13px')
      .setBackgroundColor('#eefcf9')
      .setPadding(8, 3, 8, 3)
      .setPosition(clipX + clipW / 2, clipY + clipH + (c ? 14 : 20));

    // Step buttons on left side of dock
    const stepW = c ? 38 : 44;
    const stepH = c ? 32 : 36;
    const stepGap = 4;
    let cursorX = panelX + 12 + stepW / 2;
    this.stepBtns.forEach((btn) => {
      btn.resize(stepW, stepH);
      btn.container.setPosition(cursorX, dockY);
      cursorX += stepW + stepGap;
    });

    // Dispense button
    const dispW = c ? 132 : 164;
    const actH = c ? 36 : 42;
    cursorX += (dispW - stepW) / 2 + 6;
    this.dispenseBtn.resize(dispW, actH);
    this.dispenseBtn.container.setPosition(cursorX, dockY);
    cursorX += dispW / 2 + 10;

    // Pour H2O button
    const pourW = c ? 124 : 150;
    this.pourBtn.resize(pourW, actH);
    this.pourBtn.container.setPosition(cursorX + pourW / 2, dockY);
    cursorX += pourW + 8;

    // Fine Drop button
    const dropW = c ? 92 : 108;
    this.dropBtn.resize(dropW, actH);
    this.dropBtn.container.setPosition(cursorX + dropW / 2, dockY);
    cursorX += dropW + 8;

    // Rinse button
    const rinseW = c ? 68 : 84;
    this.rinseBtn.resize(rinseW, actH);
    this.rinseBtn.container.setPosition(Math.min(panelX + panelW - rinseW / 2 - 10, cursorX + rinseW / 2), dockY);

    // 4. Right Zone: Spectrophotometer Telemetry + Submit + Hazard Station
    const rightColW = c ? Math.min(250, w * 0.31) : Math.min(310, w * 0.26);
    const rightX = w - rightColW - 14;

    // Hazard Station (top-right under HUD)
    const hazY = hudH + (c ? 6 : 14);
    const hazH = c ? 92 : 120;
    this.hazardRect = { x: rightX, y: hazY, w: rightColW, h: hazH };

    const valveX = rightX + rightColW * 0.28;
    const genX = rightX + rightColW * 0.74;
    const hazSpriteY = hazY + hazH * 0.33;
    this.valveSprite.setPosition(valveX, hazSpriteY).setScale(c ? 0.19 : 0.27);
    this.valveLabel.setFontSize(c ? '10px' : '11px').setPosition(valveX, hazY + hazH - 34);
    this.pressureLabel.setFontSize(c ? '10px' : '11px').setPosition(valveX, hazY + hazH - 21);

    this.genSprite.setPosition(genX, hazSpriteY).setScale(c ? 0.19 : 0.27);
    this.genLabel.setFontSize(c ? '10px' : '11px').setPosition(genX, hazY + hazH - 22);

    // Spectrophotometer OLED Telemetry Panel + Hardware Sprite (middle-right)
    const specY = hazY + hazH + (c ? 6 : 14);
    const specH = c ? 118 : 164;
    this.spectroRect = { x: rightX, y: specY, w: rightColW, h: specH };

    this.spectroTitle
      .setFontSize(c ? '11px' : '13px')
      .setPosition(rightX + 12, specY + (c ? 14 : 18));
    this.spectroMolarityText
      .setFontSize(c ? '14px' : '17px')
      .setPosition(rightX + 12, specY + (c ? 35 : 46));
    this.spectroVolumeText
      .setFontSize(c ? '11px' : '12px')
      .setPosition(rightX + 12, specY + (c ? 54 : 70));
    this.spectroStatusText
      .setFontSize(c ? '11px' : '12px')
      .setPosition(rightX + 12, specY + specH - (c ? 14 : 18));

    // Hardware spectrophotometer sprite sitting on right bench behind/below panel
    this.spectroSprite
      .setPosition(rightX + rightColW * 0.5, benchY + (c ? 12 : 16))
      .setScale(c ? 0.34 : 0.52)
      .setVisible(!c || h > 400);

    // Submit Batch button right under spectrophotometer telemetry
    const submitY = specY + specH + (c ? 23 : 32);
    this.submitBtn.resize(rightColW, c ? 36 : 46);
    this.submitBtn.container.setPosition(rightX + rightColW / 2, submitY);

    // Surge overlay & banner (separated vertically from toastText)
    this.surgeOverlay.setPosition(w / 2, h / 2).setSize(w, h);
    this.surgeBanner.setFontSize(c ? '13px' : '15px').setPosition(w / 2, hudH + 22);

    // Toast & Modals
    this.toastText.setFontSize(c ? '12px' : '14px').setPosition(w / 2, hudH + (c ? 50 : 58));
    this.verdictContainer.setPosition(w / 2, h / 2);
    this.calcContainer.setPosition(w - 134, hudH + 160);
  }

  public stepSimulation(dt: number): void {
    if (this.verdictOpen) return;

    this.orderElapsedSec += dt;

    // Hold-to-pour water via button, dispenser sprite, or Spacebar
    const spaceHeld = Boolean(this.spaceKey?.isDown);
    const activePour = (this.pouringWater || spaceHeld) && !this.pipetteBusy;
    if (spaceHeld && !this.pouringWater && !this.pipetteBusy) {
      this.setPouringWater(true);
    } else if (!spaceHeld && this.pouringWater && !this.input.activePointer.isDown) {
      this.setPouringWater(false);
    }

    if (activePour) {
      const total = this.flaskStockMl + this.flaskWaterMl;
      const targetV = this.currentOrder.targetVolumeMl;
      // Smoothly slow down near the narrow neck (>78% full) so the player can nail the meniscus!
      const nearNeck = total >= targetV * 0.78;
      const rateMlPerSec = nearNeck ? targetV * 0.14 : targetV * 0.42;
      const maxCap = targetV * 1.16;

      if (total < maxCap) {
        this.flaskWaterMl = Math.min(maxCap - this.flaskStockMl, this.flaskWaterMl + rateMlPerSec * dt);
        this.syncFlaskVisuals();
      } else {
        this.setPouringWater(false);
      }
    }

    // Dynamic Hazard 1: Volatile Fizz & Pressure Gauge
    if (this.currentOrder.volatileFizz && this.flaskStockMl > 0) {
      if (!this.fizzActive) {
        this.fizzTimer += dt;
        if (this.fizzTimer >= this.nextFizzDelay) {
          this.activateFizz();
        }
      } else {
        this.pressure = Math.min(100, this.pressure + 12.5 * dt);
        this.fizzSoundCooldown -= dt;
        if (this.fizzSoundCooldown <= 0) {
          this.fizzSoundCooldown = 1.6;
          labAudio.play('fizz_bubble', 0.45);
        }
        this.syncFlaskVisuals();
        if (this.pressure >= 100) {
          // Messy foam spill!
          labAudio.play('batch_fail', 0.75);
          this.cameras.main.shake(220, 0.008);
          this.showToast('VOLATILE SPILL! FLASK OVERFLOWED — VENT IN TIME!', '#dc2626');
          this.rinseFlask(true);
        }
      }
    }

    // Dynamic Hazard 2: Random Power Surges
    if (this.currentOrder.powerSurgeEnabled && !this.powerOut) {
      this.surgeTimer += dt;
      if (this.surgeTimer >= this.nextSurgeDelay) {
        this.activatePowerSurge();
      }
    }

    if (this.powerOut) {
      if (this.surgeFlickerTimer > 0) {
        this.surgeFlickerTimer -= dt;
        this.surgeOverlay.setAlpha(Math.random() > 0.4 ? 0.62 : 0.25);
      } else {
        this.surgeOverlay.setAlpha(0.58 + Math.sin(this.orderElapsedSec * 5) * 0.05);
      }
    }

    // Update steam puffs
    this.steamGfx.clear();
    for (let i = this.steamPuffs.length - 1; i >= 0; i--) {
      const p = this.steamPuffs[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += 16 * dt;
      if (p.life <= 0) {
        this.steamPuffs.splice(i, 1);
      } else {
        this.steamGfx.fillStyle(0xffffff, Math.min(0.85, p.life * 1.4));
        this.steamGfx.fillCircle(p.x, p.y, p.r);
      }
    }

    // Toast fade
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0.4) {
        this.toastText.setAlpha(Math.max(0, this.toastTimer / 0.4));
      }
      if (this.toastTimer <= 0) {
        this.toastText.setVisible(false);
      }
    }

    this.flask.update(dt);
    this.renderSpectrophotometerPanel();
    this.renderHazardStation();
    this.syncWindowState();
  }

  private renderSpectrophotometerPanel(): void {
    const r = this.spectroRect;
    this.spectroGfx.clear();

    // Dark clinical OLED bezel
    this.spectroGfx.fillStyle(0x0f172a, 0.94);
    this.spectroGfx.fillRoundedRect(r.x, r.y, r.w, r.h, 12);
    this.spectroGfx.lineStyle(2.5, this.powerOut ? 0xd97706 : 0x06b6d4, 0.9);
    this.spectroGfx.strokeRoundedRect(r.x, r.y, r.w, r.h, 12);

    if (this.powerOut) {
      this.spectroTitle.setText('SPECTROPHOTOMETER • OFFLINE').setColor('#fbbf24');
      this.spectroMolarityText.setText('NO POWER').setColor('#f59e0b');
      this.spectroVolumeText.setText('ACTIVATE BACKUP GEN [G]').setColor('#fde68a');
      this.spectroStatusText.setText('TELEMETRY SUSPENDED').setColor('#f87171');
      return;
    }

    const o = this.currentOrder;
    const totalMl = this.flaskStockMl + this.flaskWaterMl;
    const currM = this.getCurrentMolarity();
    const spec = this.flaskReagent ? REAGENTS[this.flaskReagent] : REAGENTS[o.reagent];

    this.spectroTitle
      .setText(`SPECTROPHOTOMETER (${spec.wavelengthNm} nm)`)
      .setColor('#67e8f9');
    this.spectroMolarityText
      .setText(`M: ${currM.toFixed(3)} M`)
      .setColor('#f8fafc');
    this.spectroVolumeText
      .setText(`VOL: ${totalMl.toFixed(1)} / ${o.targetVolumeMl} mL`)
      .setColor('#cbd5e1');

    // Live Beer-Lambert absorbance bar + cuvette beam graphic
    const barX = r.x + 12;
    const barY = r.y + r.h - (this.compact ? 48 : 64);
    const barW = r.w - 24;
    const barH = this.compact ? 16 : 20;

    // Bar track
    this.spectroGfx.fillStyle(0x1e293b, 1);
    this.spectroGfx.fillRoundedRect(barX, barY, barW, barH, 6);

    // Scale molarity onto bar where targetMolarity sits at 65% of bar width
    const maxDisplayM = o.targetMolarity / 0.65;
    const currFrac = Phaser.Math.Clamp(currM / maxDisplayM, 0, 1);
    const targetX = barX + barW * 0.65;

    if (currFrac > 0.005) {
      this.spectroGfx.fillStyle(spec.hexColor, 0.92);
      this.spectroGfx.fillRoundedRect(barX, barY, Math.max(6, barW * currFrac), barH, 6);
    }

    // Target tolerance band on absorbance bar
    const tolHalfW = barW * 0.65 * o.tolerancePct;
    this.spectroGfx.fillStyle(0x10b981, 0.25);
    this.spectroGfx.fillRect(targetX - tolHalfW, barY - 2, tolHalfW * 2, barH + 4);
    this.spectroGfx.lineStyle(2.5, 0x34d399, 1);
    this.spectroGfx.lineBetween(targetX, barY - 4, targetX, barY + barH + 4);

    // Real-time optical status
    if (totalMl < 1) {
      this.spectroStatusText.setText('READY — DISPENSE STOCK V₁').setColor('#94a3b8');
    } else if (this.flaskReagent !== o.reagent) {
      this.spectroStatusText.setText('⚠ WRONG REAGENT DETECTED').setColor('#f87171');
    } else {
      const molErr = (currM - o.targetMolarity) / o.targetMolarity;
      const volErr = (totalMl - o.targetVolumeMl) / o.targetVolumeMl;
      if (Math.abs(molErr) <= o.tolerancePct && Math.abs(volErr) <= 0.04) {
        this.spectroStatusText.setText('✓ IN SPEC — READY TO SUBMIT').setColor('#34d399');
      } else if (totalMl < o.targetVolumeMl * 0.96) {
        this.spectroStatusText.setText('ADD DISTILLED H₂O TO MARK').setColor('#38bdf8');
      } else if (molErr > o.tolerancePct) {
        this.spectroStatusText.setText('⚠ HIGH CONCENTRATION (TOXIC)').setColor('#f87171');
      } else {
        this.spectroStatusText.setText('⚠ OVER-DILUTED SOLUTION').setColor('#fbbf24');
      }
    }
  }

  private renderHazardStation(): void {
    const r = this.hazardRect;
    this.hazardGfx.clear();

    this.hazardGfx.fillStyle(0xffffff, 0.92);
    this.hazardGfx.fillRoundedRect(r.x, r.y, r.w, r.h, 12);
    const borderCol = this.powerOut
      ? 0xd97706
      : this.fizzActive
        ? 0xdc2626
        : 0x94a3b8;
    this.hazardGfx.lineStyle(2, borderCol, 0.85);
    this.hazardGfx.strokeRoundedRect(r.x, r.y, r.w, r.h, 12);

    // Pressure gauge bar cleanly anchored along bottom of left hazard column
    const barX = r.x + 12;
    const barW = r.w * 0.44;
    const barH = 7;
    const barY = r.y + r.h - 11;
    this.hazardGfx.fillStyle(0xe2e8f0, 1);
    this.hazardGfx.fillRoundedRect(barX, barY, barW, barH, 3.5);
    if (this.pressure > 0.5) {
      const pCol = this.pressure > 70 ? 0xdc2626 : this.pressure > 40 ? 0xf59e0b : 0x0ea5e9;
      this.hazardGfx.fillStyle(pCol, 1);
      this.hazardGfx.fillRoundedRect(barX, barY, barW * (this.pressure / 100), barH, 3.5);
    }

    this.pressureLabel.setText(`PSI: ${Math.round(this.pressure)}%`);
    this.pressureLabel.setColor(this.pressure > 70 ? '#dc2626' : '#334155');

    // Pulse valve tint when fizzing
    if (this.fizzActive) {
      const pulse = 0.85 + Math.sin(this.orderElapsedSec * 14) * 0.15;
      this.valveSprite.setAlpha(pulse);
      this.valveLabel.setText('VENT NOW! [V]').setColor('#dc2626');
    } else {
      this.valveSprite.setAlpha(1);
      this.valveLabel.setText('VENT [V]').setColor('#475569');
    }

    // Power lamp state
    if (this.powerOut) {
      this.genLabel.setText('FLIP GEN! [G]').setColor('#dc2626');
    } else {
      this.genLabel.setText('POWER OK').setColor('#047857');
    }
  }

  private syncWindowState(): void {
    if (!window.game) return;
    const totalMl = Math.round((this.flaskStockMl + this.flaskWaterMl) * 10) / 10;
    window.game.state = {
      screen: 'playing',
      mode: this.mode,
      score: this.score,
      lives: Math.max(1, Math.round(this.efficiencyPct / 20)),
      orderIndex: this.orderIndex,
      ordersTotal: this.ordersTotal,
      efficiencyPct: Math.round(this.efficiencyPct),
      selectedReagent: this.selectedReagent,
      pipetteMl: this.pipetteSetMl,
      flaskStockMl: this.flaskStockMl,
      flaskWaterMl: Math.round(this.flaskWaterMl * 10) / 10,
      flaskTotalMl: totalMl,
      targetVolumeMl: this.currentOrder?.targetVolumeMl ?? 100,
      targetMolarity: this.currentOrder?.targetMolarity ?? 0.5,
      requiredStockMl: this.currentOrder?.requiredStockMl ?? 25,
      currentMolarity: Math.round(this.getCurrentMolarity() * 1000) / 1000,
      pressure: Math.round(this.pressure),
      fizzActive: this.fizzActive,
      powerOut: this.powerOut,
      player: { x: Math.round(this.pipetteSprite.x), y: Math.round(this.pipetteSprite.y) },
    };
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }
}
