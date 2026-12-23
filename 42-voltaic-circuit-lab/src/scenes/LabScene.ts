import Phaser from 'phaser';
import { LabAudio } from '../audio';
import {
  AMBIENT_TEMP_C,
  METAL_ORDER,
  METALS,
  OUTPOST_LEVELS,
  OVERHEAT_TRIP_C,
  OVERHEAT_WARN_C,
  computeRawVoltage,
  evaluateCircuit,
  formatVoltage,
} from '../data/chemistry';
import { FieldJournalUI } from '../journal';
import { DEFAULT_SAVE, loadSaveData, registerAutoSave, writeSaveData } from '../platform';
import { CircuitStatus, GameStateSnapshot, MetalId, SaveData, SlotSide } from '../types';

interface ElectronParticle {
  t: number; // 0..1 along copper wire path
  speed: number;
}

interface IonParticle {
  side: SlotSide;
  x: number; // local offset inside liquid (-1..1)
  y: number; // local offset inside liquid (0..1)
  vx: number;
  vy: number;
  alpha: number;
}

interface BridgeIonParticle {
  kind: 'cation' | 'anion'; // K+ moves right, NO3- moves left
  t: number; // 0..1 along U-tube
}

interface WindStreak {
  x: number;
  y: number;
  vx: number;
  life: number;
  maxLife: number;
}

interface SparkleParticle {
  x: number;
  y: number;
  life: number;
  maxLife: number;
}

interface TrayCard {
  metal: MetalId;
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  stripGfx: Phaser.GameObjects.Graphics;
  symbolText: Phaser.GameObjects.Text;
  e0Text: Phaser.GameObjects.Text;
  badgeText: Phaser.GameObjects.Text;
  w: number;
  h: number;
}

interface BenchLayout {
  w: number;
  h: number;
  compact: boolean;
  topBarH: number;
  trayY: number;
  trayH: number;
  benchCenterX: number;
  leftBeakerX: number;
  rightBeakerX: number;
  beakerY: number;
  beakerScale: number;
  voltmeterX: number;
  voltmeterY: number;
  voltmeterW: number;
  voltmeterH: number;
  bulbX: number;
  bulbY: number;
  bulbScale: number;
  fanX: number;
  fanY: number;
  fanScale: number;
  ocX: number;
  ocY: number;
  ocW: number;
  ocH: number;
  bridgeX: number;
  bridgeYConnected: number;
  bridgeYDisconnected: number;
  bridgeScaleX: number;
  bridgeScaleY: number;
}

export class LabScene extends Phaser.Scene {
  // Persistent save & progression
  private saveData: SaveData = { ...DEFAULT_SAVE, unlockedNotes: [], completedLevels: [] };
  private unsubscribeAutoSave: (() => void) | null = null;
  private audio!: LabAudio;
  private journal!: FieldJournalUI;

  // Game screen & circuit state
  private screen: 'title' | 'playing' | 'gameover' = 'title';
  private levelIndex = 0;
  private score = 0;
  private anode: MetalId | null = null;
  private cathode: MetalId | null = null;
  private saltBridgeConnected = false;
  private overclockActive = false;
  private selectedMetal: MetalId | null = null;
  private status: CircuitStatus = 'incomplete';
  private statusReason = 'Place metal strips in both Anode (−) and Cathode (+) beakers.';
  private measuredVoltage: number | null = null;

  // Live simulation state
  private chargeProgress = 0; // 0..1
  private temperature = AMBIENT_TEMP_C;
  private fanSpinSpeed = 0.6; // rad/sec
  private fanBoostTimer = 0;
  private anodeHealth = 1.0; // shrinks 1.0 -> 0.56 during oxidation
  private cathodePlating = 0.0; // thickens 0.0 -> 1.0 during reduction
  private lockFlashTimer = 0;
  private simTime = 0;
  private paused = false;
  private hintVisible = false;
  private lastNewlyUnlockedNotes: MetalId[] = [];
  private justUnlockedOverclock = false;

  // Particles
  private electrons: ElectronParticle[] = [];
  private ions: IonParticle[] = [];
  private bridgeIons: BridgeIonParticle[] = [];
  private windStreaks: WindStreak[] = [];
  private sparkles: SparkleParticle[] = [];

  // Dragging state
  private draggingMetal: MetalId | null = null;
  private dragGhost!: Phaser.GameObjects.Container;
  private dragGhostGfx!: Phaser.GameObjects.Graphics;
  private dragGhostText!: Phaser.GameObjects.Text;

  // Layout cache
  private layoutInfo!: BenchLayout;

  // Visual Display Objects
  private bgImage!: Phaser.GameObjects.Image;
  private workbenchGfx!: Phaser.GameObjects.Graphics;
  private wireGfx!: Phaser.GameObjects.Graphics;
  private liquidGfx!: Phaser.GameObjects.Graphics;
  private stripGfx!: Phaser.GameObjects.Graphics;
  private particleGfx!: Phaser.GameObjects.Graphics;
  private leftBeakerSprite!: Phaser.GameObjects.Image;
  private rightBeakerSprite!: Phaser.GameObjects.Image;
  private saltBridgeSprite!: Phaser.GameObjects.Image;
  private bulbGlowGfx!: Phaser.GameObjects.Graphics;
  private bulbSprite!: Phaser.GameObjects.Image;
  private fanSprite!: Phaser.GameObjects.Image;

  // Interactive hit zones
  private leftBeakerZone!: Phaser.GameObjects.Zone;
  private rightBeakerZone!: Phaser.GameObjects.Zone;
  private saltBridgeZone!: Phaser.GameObjects.Zone;
  private fanZone!: Phaser.GameObjects.Zone;
  private ocZone!: Phaser.GameObjects.Zone;

  // Dynamic Labels & Meters
  private topBarGfx!: Phaser.GameObjects.Graphics;
  private stationTitleText!: Phaser.GameObjects.Text;
  private targetVoltText!: Phaser.GameObjects.Text;
  private progressText!: Phaser.GameObjects.Text;
  private statusBannerGfx!: Phaser.GameObjects.Graphics;
  private statusBannerText!: Phaser.GameObjects.Text;

  // Top HUD buttons
  private notesBtn!: Phaser.GameObjects.Container;
  private notesBtnLabel!: Phaser.GameObjects.Text;
  private hintBtn!: Phaser.GameObjects.Container;
  private audioBtn!: Phaser.GameObjects.Container;
  private audioBtnLabel!: Phaser.GameObjects.Text;
  private resetBtn!: Phaser.GameObjects.Container;

  // Voltmeter readout
  private voltmeterGfx!: Phaser.GameObjects.Graphics;
  private voltMainText!: Phaser.GameObjects.Text;
  private voltFormulaText!: Phaser.GameObjects.Text;
  private voltStatusText!: Phaser.GameObjects.Text;

  // Beaker labels
  private leftSlotTitle!: Phaser.GameObjects.Text;
  private leftSlotSub!: Phaser.GameObjects.Text;
  private rightSlotTitle!: Phaser.GameObjects.Text;
  private rightSlotSub!: Phaser.GameObjects.Text;
  private bridgePromptText!: Phaser.GameObjects.Text;

  // Outpost bulb & Charge bar
  private bulbLabelText!: Phaser.GameObjects.Text;
  private chargeBarGfx!: Phaser.GameObjects.Graphics;
  private chargePctText!: Phaser.GameObjects.Text;

  // Cooling fan & Thermal gauge
  private fanLabelText!: Phaser.GameObjects.Text;
  private thermalGfx!: Phaser.GameObjects.Graphics;
  private thermalText!: Phaser.GameObjects.Text;
  private flowRateText!: Phaser.GameObjects.Text;

  // Overclock panel
  private ocGfx!: Phaser.GameObjects.Graphics;
  private ocTitleText!: Phaser.GameObjects.Text;
  private ocStateText!: Phaser.GameObjects.Text;

  // Electrode tray
  private trayGfx!: Phaser.GameObjects.Graphics;
  private trayCards: TrayCard[] = [];

  // Title Overlay (in-canvas over live workbench)
  private titleOverlay!: Phaser.GameObjects.Container;
  private titleBg!: Phaser.GameObjects.Graphics;
  private titleHeader!: Phaser.GameObjects.Text;
  private titleSub!: Phaser.GameObjects.Text;
  private titleDesc!: Phaser.GameObjects.Text;
  private startBtn!: Phaser.GameObjects.Container;
  private startBtnBg!: Phaser.GameObjects.Graphics;
  private startBtnText!: Phaser.GameObjects.Text;

  // Victory / Outpost Powered Overlay
  private victoryOverlay!: Phaser.GameObjects.Container;
  private victoryBg!: Phaser.GameObjects.Graphics;
  private victoryTitle!: Phaser.GameObjects.Text;
  private victorySub!: Phaser.GameObjects.Text;
  private victoryNotesText!: Phaser.GameObjects.Text;
  private victoryBtn!: Phaser.GameObjects.Container;
  private victoryBtnBg!: Phaser.GameObjects.Graphics;
  private victoryBtnText!: Phaser.GameObjects.Text;

  // Resize handler ref for cleanup
  private boundResizeHandler!: (gameSize: Phaser.Structs.Size) => void;
  private gamepadPollCooldown = 0;

  constructor() {
    super('LabScene');
  }

  public init(): void {
    this.screen = 'title';
    this.levelIndex = 0;
    this.score = 0;
    this.anode = null;
    this.cathode = null;
    this.saltBridgeConnected = false;
    this.overclockActive = false;
    this.selectedMetal = null;
    this.status = 'incomplete';
    this.chargeProgress = 0;
    this.temperature = AMBIENT_TEMP_C;
    this.fanSpinSpeed = 0.6;
    this.fanBoostTimer = 0;
    this.anodeHealth = 1.0;
    this.cathodePlating = 0.0;
    this.lockFlashTimer = 0;
    this.simTime = 0;
    this.paused = false;
    this.hintVisible = false;
    this.draggingMetal = null;
    this.trayCards = [];
  }

  public preload(): void {
    this.load.image('lab_workbench', 'assets/backgrounds/lab_workbench.png');
    this.load.image('beaker', 'assets/sprites/beaker.png');
    this.load.image('salt_bridge', 'assets/sprites/salt_bridge.png');
    this.load.image('cooling_fan', 'assets/sprites/cooling_fan.png');
    this.load.image('outpost_bulb', 'assets/sprites/outpost_bulb.png');

    this.load.audio('lab_bgm', 'assets/audio/lab_bgm.mp3');
    this.load.audio('beaker_clink', 'assets/audio/beaker_clink.wav');
    this.load.audio('wire_snap', 'assets/audio/wire_snap.wav');
    this.load.audio('fan_whirr', 'assets/audio/fan_whirr.wav');
    this.load.audio('success_chime', 'assets/audio/success_chime.wav');
    this.load.audio('lock_buzz', 'assets/audio/lock_buzz.wav');
    this.load.audio('overclock_on', 'assets/audio/overclock_on.wav');
    this.load.audio('ui_click', 'assets/audio/ui_click.wav');
  }

  public create(): void {
    this.audio = new LabAudio(this, false);
    this.journal = new FieldJournalUI(() => {
      this.audio.play('ui_click', 0.45);
    });

    this.initParticles();
    this.buildDisplayObjects();
    this.setupInputs();

    this.boundResizeHandler = (gameSize: Phaser.Structs.Size) => {
      if (!this.scene || !this.scene.isActive()) return;
      this.applyLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.boundResizeHandler);

    this.events.once('shutdown', () => {
      this.scale.off('resize', this.boundResizeHandler);
      this.unsubscribeAutoSave?.();
      this.unsubscribeAutoSave = null;
      this.audio?.destroy();
      this.journal?.close();
    });

    this.applyLayout(this.scale.width, this.scale.height);
    this.refreshUI();
    this.registerWindowHandle();

    // Hydrate saved progression asynchronously without blocking boot
    loadSaveData().then((loaded) => {
      if (!this.scene || !this.scene.isActive()) return;
      this.saveData = loaded;
      this.score = loaded.bestScore;
      this.audio.setMuted(loaded.muted);
      if (this.screen === 'title' && loaded.currentLevelIndex > 0) {
        this.levelIndex = Math.min(loaded.currentLevelIndex, OUTPOST_LEVELS.length - 1);
      }
      this.refreshUI();
      this.unsubscribeAutoSave = registerAutoSave(() => this.buildCurrentSaveData());
    });
  }

  private initParticles(): void {
    this.electrons = [];
    for (let i = 0; i < 16; i++) {
      this.electrons.push({ t: i / 16, speed: 0.24 });
    }

    this.ions = [];
    for (let i = 0; i < 24; i++) {
      this.ions.push({
        side: i % 2 === 0 ? 'anode' : 'cathode',
        x: (Math.random() - 0.5) * 1.4,
        y: Math.random(),
        vx: (Math.random() - 0.5) * 0.25,
        vy: -0.15 - Math.random() * 0.2,
        alpha: 0.5 + Math.random() * 0.5,
      });
    }

    this.bridgeIons = [];
    for (let i = 0; i < 10; i++) {
      this.bridgeIons.push({
        kind: i % 2 === 0 ? 'cation' : 'anion',
        t: (i / 10) % 1,
      });
    }
    this.windStreaks = [];
    this.sparkles = [];
  }

  private buildDisplayObjects(): void {
    // 1. Background image
    this.bgImage = this.add.image(0, 0, 'lab_workbench').setOrigin(0.5, 0.5).setDepth(0);

    // 2. Workbench deck / subtle framing graphics
    this.workbenchGfx = this.add.graphics().setDepth(1);

    // 3. Copper wires & animated electron pulses
    this.wireGfx = this.add.graphics().setDepth(3);

    // 4. Electrolyte liquid & strips behind front beaker glass
    this.liquidGfx = this.add.graphics().setDepth(5);
    this.stripGfx = this.add.graphics().setDepth(6);

    // 5. Glass beakers (semi-transparent so liquid & strips show inside cleanly)
    this.leftBeakerSprite = this.add.image(0, 0, 'beaker').setOrigin(0.5, 0.65).setAlpha(0.84).setDepth(8);
    this.rightBeakerSprite = this.add.image(0, 0, 'beaker').setOrigin(0.5, 0.65).setAlpha(0.84).setDepth(8);

    // 6. Salt bridge
    this.saltBridgeSprite = this.add.image(0, 0, 'salt_bridge').setOrigin(0.5, 0.72).setDepth(9);

    // 7. Particle overlay (ions, electrons, sparks, cooling wind)
    this.particleGfx = this.add.graphics().setDepth(11);

    // 8. Outpost Bulb & Glow
    this.bulbGlowGfx = this.add.graphics().setDepth(7);
    this.bulbSprite = this.add.image(0, 0, 'outpost_bulb').setOrigin(0.5, 0.72).setDepth(8);

    // 9. Cooling Fan
    this.fanSprite = this.add.image(0, 0, 'cooling_fan').setOrigin(0.5, 0.5).setDepth(8);

    // 10. Voltmeter panel (above copper wire & electron particles so wires enter/exit cleanly)
    this.voltmeterGfx = this.add.graphics().setDepth(13);
    this.voltMainText = this.add
      .text(0, 0, '--- V', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '28px',
        fontStyle: 'bold',
        color: '#38bdf8',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(14);
    this.voltFormulaText = this.add
      .text(0, 0, 'E°cell = E°cath − E°an', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '11px',
        color: '#94a3b8',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(14);
    this.voltStatusText = this.add
      .text(0, 0, 'STANDBY', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#f59e0b',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(14);

    // 11. Beaker labels & Salt Bridge prompt
    this.leftSlotTitle = this.add
      .text(0, 0, 'ANODE (−) OXIDATION', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#7dd3fc',
        stroke: '#07111b',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(12);
    this.leftSlotSub = this.add
      .text(0, 0, 'Drop or Tap Strip', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '11px',
        color: '#cbd5e1',
        stroke: '#07111b',
        strokeThickness: 2,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(12);

    this.rightSlotTitle = this.add
      .text(0, 0, 'CATHODE (+) REDUCTION', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#fbbf24',
        stroke: '#07111b',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(12);
    this.rightSlotSub = this.add
      .text(0, 0, 'Drop or Tap Strip', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '11px',
        color: '#cbd5e1',
        stroke: '#07111b',
        strokeThickness: 2,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(12);

    this.bridgePromptText = this.add
      .text(0, 0, 'TAP TO CONNECT SALT BRIDGE', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#7dd3fc',
        backgroundColor: '#0b1c2cee',
        padding: { x: 6, y: 3 },
      })
      .setOrigin(0.5, 0.5)
      .setDepth(13);

    // 12. Outpost Bulb label & Charge Bar
    this.bulbLabelText = this.add
      .text(0, 0, 'OUTPOST LOAD', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#fde68a',
        stroke: '#07111b',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(12);
    this.chargeBarGfx = this.add.graphics().setDepth(12);
    this.chargePctText = this.add
      .text(0, 0, 'CHARGE 0%', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '11px',
        color: '#e2e8f0',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(13);

    // 13. Cooling Fan label & Thermal gauge
    this.fanLabelText = this.add
      .text(0, 0, 'COOLING FAN (TAP)', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#7dd3fc',
        stroke: '#07111b',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(12);
    this.thermalGfx = this.add.graphics().setDepth(12);
    this.thermalText = this.add
      .text(0, 0, '24°C', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '12px',
        color: '#34d399',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(13);
    this.flowRateText = this.add
      .text(0, 0, 'ION FLOW 100%', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#a5f3fc',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(13);

    // 14. Overclock Circuit Module
    this.ocGfx = this.add.graphics().setDepth(10);
    this.ocTitleText = this.add
      .text(0, 0, 'OVERCLOCK ×1.25', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#94a3b8',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(12);
    this.ocStateText = this.add
      .text(0, 0, 'LOCKED (0/5 NOTES)', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '10px',
        color: '#64748b',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(12);

    // 15. Top HUD Bar
    this.topBarGfx = this.add.graphics().setDepth(20);
    this.stationTitleText = this.add
      .text(0, 0, 'STN-01: WEATHER BEACON', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#e0f2fe',
      })
      .setOrigin(0, 0.5)
      .setDepth(22);
    this.targetVoltText = this.add
      .text(0, 0, 'TARGET: +1.10 V', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#fbbf24',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(22);
    this.progressText = this.add
      .text(0, 0, 'OUTPOST 1/6', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '12px',
        color: '#7dd3fc',
      })
      .setOrigin(0, 0.5)
      .setDepth(22);

    // Top HUD Buttons
    const notesBtnBuilt = this.createHudButton('NOTES 0/5', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('ui_click', 0.45);
      this.journal.toggle(this.saveData.unlockedNotes, this.saveData.overclockUnlocked);
    });
    this.notesBtn = notesBtnBuilt.container;
    this.notesBtnLabel = notesBtnBuilt.label;

    const hintBtnBuilt = this.createHudButton('HINT', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('ui_click', 0.45);
      this.hintVisible = !this.hintVisible;
      this.refreshUI();
    });
    this.hintBtn = hintBtnBuilt.container;

    const audioBtnBuilt = this.createHudButton('SFX ON', () => {
      this.audio.unlockAndStartBgm();
      const muted = this.audio.toggleMute();
      this.saveData.muted = muted;
      writeSaveData(this.saveData);
      this.refreshUI();
    });
    this.audioBtn = audioBtnBuilt.container;
    this.audioBtnLabel = audioBtnBuilt.label;

    const resetBtnBuilt = this.createHudButton('CLEAR', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('ui_click', 0.45);
      this.clearBench();
    });
    this.resetBtn = resetBtnBuilt.container;

    // 16. Status Diagnostic Banner
    this.statusBannerGfx = this.add.graphics().setDepth(18);
    this.statusBannerText = this.add
      .text(0, 0, this.statusReason, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#e0f2fe',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(19);

    // 17. Bottom Electrode Tray
    this.trayGfx = this.add.graphics().setDepth(15);
    this.buildElectrodeTray();

    // 18. Interactive Zones (beakers, salt bridge, fan, overclock)
    this.leftBeakerZone = this.add.zone(0, 0, 140, 170).setInteractive({ useHandCursor: true }).setDepth(14);
    this.rightBeakerZone = this.add.zone(0, 0, 140, 170).setInteractive({ useHandCursor: true }).setDepth(14);
    this.saltBridgeZone = this.add.zone(0, 0, 150, 110).setInteractive({ useHandCursor: true }).setDepth(14);
    this.fanZone = this.add.zone(0, 0, 120, 120).setInteractive({ useHandCursor: true }).setDepth(14);
    this.ocZone = this.add.zone(0, 0, 140, 80).setInteractive({ useHandCursor: true }).setDepth(14);

    // 19. Drag Ghost
    this.dragGhost = this.add.container(0, 0).setDepth(40).setVisible(false);
    this.dragGhostGfx = this.add.graphics();
    this.dragGhostText = this.add
      .text(0, 0, '', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#0f172a',
      })
      .setOrigin(0.5, 0.5);
    this.dragGhost.add([this.dragGhostGfx, this.dragGhostText]);

    // 20. Title Overlay & Victory Overlay
    this.buildTitleOverlay();
    this.buildVictoryOverlay();
  }

  private createHudButton(
    text: string,
    onClick: () => void,
  ): { container: Phaser.GameObjects.Container; bg: Phaser.GameObjects.Graphics; label: Phaser.GameObjects.Text } {
    const container = this.add.container(0, 0).setDepth(23);
    const bg = this.add.graphics();
    const label = this.add
      .text(0, 0, text, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#e0f2fe',
      })
      .setOrigin(0.5, 0.5);
    container.add([bg, label]);
    container.setSize(88, 34);
    container.setInteractive({ useHandCursor: true });
    container.on('pointerdown', () => {
      if (this.screen === 'title') return;
      onClick();
    });
    container.on('pointerover', () => {
      label.setColor('#38bdf8');
    });
    container.on('pointerout', () => {
      label.setColor('#e0f2fe');
    });
    return { container, bg, label };
  }

  private buildElectrodeTray(): void {
    for (const metal of METAL_ORDER) {
      const spec = METALS[metal];
      const container = this.add.container(0, 0).setDepth(17);
      const bg = this.add.graphics();
      const stripGfx = this.add.graphics();
      const symbolText = this.add
        .text(0, -10, `${spec.id}`, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '18px',
          fontStyle: 'bold',
          color: '#f8fafc',
        })
        .setOrigin(0.5, 0.5);
      const e0Text = this.add
        .text(0, 12, formatVoltage(spec.e0), {
          fontFamily: '"Space Mono", monospace',
          fontSize: '13px',
          fontStyle: 'bold',
          color: spec.e0 >= 0 ? '#fbbf24' : '#7dd3fc',
        })
        .setOrigin(0.5, 0.5);
      const badgeText = this.add
        .text(0, 28, spec.ionFormula, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '11px',
          color: '#94a3b8',
        })
        .setOrigin(0.5, 0.5);

      container.add([bg, stripGfx, symbolText, e0Text, badgeText]);
      const card: TrayCard = {
        metal,
        container,
        bg,
        stripGfx,
        symbolText,
        e0Text,
        badgeText,
        w: 112,
        h: 72,
      };
      container.setSize(card.w, card.h);
      container.setInteractive({ useHandCursor: true });

      container.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        if (this.screen !== 'playing' || this.status === 'powered') return;
        this.audio.unlockAndStartBgm();
        this.audio.play('ui_click', 0.4);
        this.selectedMetal = metal;
        this.draggingMetal = metal;
        this.showDragGhost(metal, pointer.x, pointer.y);
        this.refreshTrayCards();
      });

      this.trayCards.push(card);
    }
  }

  private buildTitleOverlay(): void {
    this.titleOverlay = this.add.container(0, 0).setDepth(50);
    this.titleBg = this.add.graphics();
    this.titleHeader = this.add
      .text(0, -76, 'VOLTAIC CIRCUIT LAB', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '42px',
        fontStyle: 'bold',
        color: '#e0f2fe',
        stroke: '#07131e',
        strokeThickness: 6,
      })
      .setOrigin(0.5, 0.5);
    this.titleSub = this.add
      .text(0, -32, 'OFF-GRID ELECTROCHEMISTRY WORKBENCH', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '15px',
        color: '#fbbf24',
      })
      .setOrigin(0.5, 0.5);
    this.titleDesc = this.add
      .text(
        0,
        14,
        'Pair metal half-cells (E°cell = E°cathode − E°anode) & connect the KNO₃ salt bridge\nto power remote research outposts. Tap the cooling fan during thermal surges.',
        {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '15px',
          color: '#cbd5e1',
          align: 'center',
          lineSpacing: 5,
        },
      )
      .setOrigin(0.5, 0.5);

    this.startBtn = this.add.container(0, 86);
    this.startBtnBg = this.add.graphics();
    this.startBtnText = this.add
      .text(0, 0, 'ENTER LAB', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#07131e',
      })
      .setOrigin(0.5, 0.5);
    this.startBtn.add([this.startBtnBg, this.startBtnText]);
    this.startBtn.setSize(220, 54);
    this.startBtn.setInteractive({ useHandCursor: true });
    this.startBtn.on('pointerdown', () => this.startGame());
    this.startBtn.on('pointerover', () => this.drawStartButton(true));
    this.startBtn.on('pointerout', () => this.drawStartButton(false));
    this.drawStartButton(false);

    this.titleOverlay.add([this.titleBg, this.titleHeader, this.titleSub, this.titleDesc, this.startBtn]);
  }

  private drawStartButton(hover: boolean): void {
    this.startBtnBg.clear();
    this.startBtnBg.fillStyle(hover ? 0x7dd3fc : 0x38bdf8, 1);
    this.startBtnBg.fillRoundedRect(-110, -27, 220, 54, 8);
    this.startBtnBg.lineStyle(2, 0xe0f2fe, 1);
    this.startBtnBg.strokeRoundedRect(-110, -27, 220, 54, 8);
  }

  private buildVictoryOverlay(): void {
    this.victoryOverlay = this.add.container(0, 0).setDepth(45).setVisible(false);
    this.victoryBg = this.add.graphics();
    this.victoryTitle = this.add
      .text(0, -82, 'OUTPOST POWERED!', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '32px',
        fontStyle: 'bold',
        color: '#34d399',
      })
      .setOrigin(0.5, 0.5);
    this.victorySub = this.add
      .text(0, -40, '', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '15px',
        color: '#fde68a',
      })
      .setOrigin(0.5, 0.5);
    this.victoryNotesText = this.add
      .text(0, 12, '', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '15px',
        color: '#e0f2fe',
        align: 'center',
        lineSpacing: 6,
      })
      .setOrigin(0.5, 0.5);

    this.victoryBtn = this.add.container(0, 82);
    this.victoryBtnBg = this.add.graphics();
    this.victoryBtnText = this.add
      .text(0, 0, 'NEXT OUTPOST', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#062019',
      })
      .setOrigin(0.5, 0.5);
    this.victoryBtn.add([this.victoryBtnBg, this.victoryBtnText]);
    this.victoryBtn.setSize(220, 48);
    this.victoryBtn.setInteractive({ useHandCursor: true });
    this.victoryBtn.on('pointerdown', () => this.advanceToNextLevel());
    this.drawVictoryButton();

    this.victoryOverlay.add([
      this.victoryBg,
      this.victoryTitle,
      this.victorySub,
      this.victoryNotesText,
      this.victoryBtn,
    ]);
  }

  private drawVictoryButton(): void {
    this.victoryBtnBg.clear();
    this.victoryBtnBg.fillStyle(0x34d399, 1);
    this.victoryBtnBg.fillRoundedRect(-110, -24, 220, 48, 8);
    this.victoryBtnBg.lineStyle(2, 0xa7f3d0, 1);
    this.victoryBtnBg.strokeRoundedRect(-110, -24, 220, 48, 8);
  }

  private setupInputs(): void {
    // Beaker tap placement
    this.leftBeakerZone.on('pointerdown', () => {
      if (this.screen !== 'playing' || this.status === 'powered') return;
      this.audio.unlockAndStartBgm();
      if (this.selectedMetal) {
        this.placeElectrode('anode', this.selectedMetal);
      } else if (this.anode) {
        // Cycle or clear hint
        this.statusReason = 'Select a metal strip from the tray below, then tap or drag it into the Anode beaker.';
        this.refreshUI();
      }
    });

    this.rightBeakerZone.on('pointerdown', () => {
      if (this.screen !== 'playing' || this.status === 'powered') return;
      this.audio.unlockAndStartBgm();
      if (this.selectedMetal) {
        this.placeElectrode('cathode', this.selectedMetal);
      } else if (this.cathode) {
        this.statusReason = 'Select a metal strip from the tray below, then tap or drag it into the Cathode beaker.';
        this.refreshUI();
      }
    });

    // Salt bridge toggle
    this.saltBridgeZone.on('pointerdown', () => {
      if (this.screen !== 'playing' || this.status === 'powered') return;
      this.audio.unlockAndStartBgm();
      this.toggleSaltBridge();
    });

    // Cooling fan tap
    this.fanZone.on('pointerdown', () => {
      if (this.screen !== 'playing') return;
      this.audio.unlockAndStartBgm();
      this.pulseFan();
    });

    // Overclock switch tap
    this.ocZone.on('pointerdown', () => {
      if (this.screen !== 'playing' || this.status === 'powered') return;
      this.audio.unlockAndStartBgm();
      this.toggleOverclock();
    });

    // Global pointer move & pointer up for drag-and-drop
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.draggingMetal && pointer.isDown) {
        this.dragGhost.setPosition(pointer.x, pointer.y);
      }
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (!this.draggingMetal) return;
      const metal = this.draggingMetal;
      this.draggingMetal = null;
      this.dragGhost.setVisible(false);

      const L = this.layoutInfo;
      const distLeft = Phaser.Math.Distance.Between(pointer.x, pointer.y, L.leftBeakerX, L.beakerY);
      const distRight = Phaser.Math.Distance.Between(pointer.x, pointer.y, L.rightBeakerX, L.beakerY);
      const dropRadius = 115 * L.beakerScale / 0.48;

      if (distLeft < dropRadius && distLeft <= distRight) {
        this.placeElectrode('anode', metal);
      } else if (distRight < dropRadius) {
        this.placeElectrode('cathode', metal);
      }
    });

    // Keyboard shortcuts
    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      if (this.screen === 'title') {
        if (ev.code === 'Space' || ev.code === 'Enter') {
          this.startGame();
        }
        return;
      }

      if (this.status === 'powered' && (ev.code === 'Space' || ev.code === 'Enter')) {
        this.advanceToNextLevel();
        return;
      }

      if (ev.code === 'Space' || ev.code === 'KeyF') {
        this.audio.unlockAndStartBgm();
        this.pulseFan();
      } else if (ev.code === 'KeyS') {
        this.audio.unlockAndStartBgm();
        this.toggleSaltBridge();
      } else if (ev.code === 'KeyO') {
        this.audio.unlockAndStartBgm();
        this.toggleOverclock();
      } else if (ev.code === 'KeyJ') {
        this.journal.toggle(this.saveData.unlockedNotes, this.saveData.overclockUnlocked);
      } else if (ev.code === 'KeyM') {
        const muted = this.audio.toggleMute();
        this.saveData.muted = muted;
        writeSaveData(this.saveData);
        this.refreshUI();
      } else if (ev.code === 'Digit1') {
        this.selectedMetal = 'Mg';
        this.refreshTrayCards();
      } else if (ev.code === 'Digit2') {
        this.selectedMetal = 'Zn';
        this.refreshTrayCards();
      } else if (ev.code === 'Digit3') {
        this.selectedMetal = 'Fe';
        this.refreshTrayCards();
      } else if (ev.code === 'Digit4') {
        this.selectedMetal = 'Cu';
        this.refreshTrayCards();
      } else if (ev.code === 'Digit5') {
        this.selectedMetal = 'Ag';
        this.refreshTrayCards();
      } else if (ev.code === 'KeyQ' && this.selectedMetal) {
        this.placeElectrode('anode', this.selectedMetal);
      } else if (ev.code === 'KeyE' && this.selectedMetal) {
        this.placeElectrode('cathode', this.selectedMetal);
      }
    });
  }

  private showDragGhost(metal: MetalId, x: number, y: number): void {
    const spec = METALS[metal];
    this.dragGhostGfx.clear();
    this.dragGhostGfx.fillStyle(spec.stripColor, 0.96);
    this.dragGhostGfx.fillRoundedRect(-22, -46, 44, 92, 5);
    this.dragGhostGfx.lineStyle(2, spec.stripHighlight, 1);
    this.dragGhostGfx.strokeRoundedRect(-22, -46, 44, 92, 5);
    this.dragGhostText.setText(spec.id);
    this.dragGhost.setPosition(x, y).setVisible(true);
  }

  public startGame(): void {
    if (this.screen === 'playing') return;
    this.audio.unlockAndStartBgm();
    this.audio.play('ui_click', 0.55);
    this.screen = 'playing';
    this.titleOverlay.setVisible(false);
    this.victoryOverlay.setVisible(false);
    this.clearBench(true);
    this.refreshUI();
  }

  public placeElectrode(side: SlotSide, metal: MetalId): void {
    if (this.status === 'powered') return;
    if (side === 'anode') {
      this.anode = metal;
    } else {
      this.cathode = metal;
    }
    this.anodeHealth = 1.0;
    this.cathodePlating = 0.0;
    this.chargeProgress = 0;
    this.temperature = Math.max(AMBIENT_TEMP_C, this.temperature - 10);
    this.audio.play('beaker_clink', 0.6);
    this.reevaluateCircuit(true);
  }

  public toggleSaltBridge(): void {
    if (this.status === 'powered') return;
    this.saltBridgeConnected = !this.saltBridgeConnected;
    this.audio.play('wire_snap', 0.55);
    if (!this.saltBridgeConnected) {
      this.chargeProgress = 0;
    }
    this.reevaluateCircuit(true);
  }

  public toggleOverclock(): void {
    if (this.status === 'powered') return;
    if (!this.saveData.overclockUnlocked) {
      this.audio.play('lock_buzz', 0.35);
      this.statusReason = `OVERCLOCK LOCKED: Collect all 5 Metal Data Notes (${this.saveData.unlockedNotes.length}/5) to unlock ×1.25 boost!`;
      this.refreshUI();
      return;
    }
    this.overclockActive = !this.overclockActive;
    this.audio.play(this.overclockActive ? 'overclock_on' : 'ui_click', 0.6);
    this.chargeProgress = 0;
    this.reevaluateCircuit(true);
  }

  public pulseFan(): void {
    this.fanBoostTimer = 1.35;
    this.fanSpinSpeed = Math.min(26, this.fanSpinSpeed + 12);
    this.temperature = Math.max(AMBIENT_TEMP_C, this.temperature - 16);
    this.audio.play('fan_whirr', 0.5);

    // Spawn cooling wind streaks toward the beakers
    const L = this.layoutInfo;
    for (let i = 0; i < 6; i++) {
      this.windStreaks.push({
        x: L.fanX - 30 - Math.random() * 15,
        y: L.fanY + (Math.random() - 0.5) * 65,
        vx: -260 - Math.random() * 140,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.25,
      });
    }

    // If overheated lock was active, cooling below 55°C lets player resume
    if (this.status === 'locked_overheat' && this.temperature < 55) {
      this.reevaluateCircuit(false);
    }
  }

  private clearBench(silent = false): void {
    this.anode = null;
    this.cathode = null;
    this.saltBridgeConnected = false;
    this.selectedMetal = null;
    this.chargeProgress = 0;
    this.temperature = AMBIENT_TEMP_C;
    this.anodeHealth = 1.0;
    this.cathodePlating = 0.0;
    this.status = 'incomplete';
    this.measuredVoltage = null;
    this.statusReason = 'Place metal strips in both Anode (−) and Cathode (+) beakers.';
    if (!silent) {
      this.audio.setElectricHum(false, 0, 0);
    }
    this.refreshUI();
  }

  private reevaluateCircuit(triggerSfx: boolean): void {
    const level = OUTPOST_LEVELS[this.levelIndex];
    const result = evaluateCircuit(
      this.anode,
      this.cathode,
      this.saltBridgeConnected,
      this.overclockActive,
      level,
    );
    this.status = result.status;
    this.measuredVoltage = result.voltage;
    this.statusReason = result.reason;

    if (triggerSfx) {
      if (result.status === 'locked_reverse' || result.status === 'locked_mismatch') {
        this.lockFlashTimer = 0.85;
        this.audio.play('lock_buzz', 0.6);
        this.cameras.main.shake(140, 0.004);
      } else if (result.status === 'running') {
        this.audio.play('wire_snap', 0.65);
      }
    }

    this.refreshUI();
  }

  private completeCurrentOutpost(): void {
    const level = OUTPOST_LEVELS[this.levelIndex];
    this.status = 'powered';
    this.chargeProgress = 1;
    this.audio.setElectricHum(false, 0, 0);
    this.audio.play('success_chime', 0.7);

    // Award score based on thermal control & level
    const thermalBonus = Math.round(Math.max(0, 100 - this.temperature) * 4);
    const levelPoints = 250 + level.id * 100 + thermalBonus;
    this.score += levelPoints;

    // Unlock electrochemical data notes for used metals
    const newlyUnlocked: MetalId[] = [];
    for (const m of [this.anode, this.cathode]) {
      if (m && !this.saveData.unlockedNotes.includes(m)) {
        this.saveData.unlockedNotes.push(m);
        newlyUnlocked.push(m);
      }
    }
    this.lastNewlyUnlockedNotes = newlyUnlocked;

    // Check if complete 5-metal set unlocked Overclock Circuit
    const wasOcUnlocked = this.saveData.overclockUnlocked;
    if (this.saveData.unlockedNotes.length >= METAL_ORDER.length) {
      this.saveData.overclockUnlocked = true;
    }
    this.justUnlockedOverclock = !wasOcUnlocked && this.saveData.overclockUnlocked;
    if (this.justUnlockedOverclock) {
      this.audio.play('overclock_on', 0.65);
    }

    if (!this.saveData.completedLevels.includes(level.id)) {
      this.saveData.completedLevels.push(level.id);
    }
    this.saveData.bestScore = Math.max(this.saveData.bestScore, this.score);
    this.saveData.currentLevelIndex = Math.min(this.levelIndex + 1, OUTPOST_LEVELS.length - 1);
    writeSaveData(this.saveData);

    // Show victory modal
    const isFinal = this.levelIndex >= OUTPOST_LEVELS.length - 1;
    this.victoryTitle.setText(isFinal ? 'ALL OUTPOSTS ENERGIZED!' : `${level.code}: ${level.name.toUpperCase()} ONLINE`);
    this.victorySub.setText(
      `CELL OUTPUT: ${formatVoltage(this.measuredVoltage ?? level.targetVoltage)}   •   +${levelPoints} PTS`,
    );

    const lines: string[] = [];
    if (newlyUnlocked.length > 0) {
      lines.push(
        `NEW FIELD NOTES UNLOCKED: ${newlyUnlocked
          .map((m) => `${m} (${formatVoltage(METALS[m].e0)})`)
          .join(', ')}`,
      );
    } else {
      lines.push(`FIELD JOURNAL: ${this.saveData.unlockedNotes.length} / ${METAL_ORDER.length} NOTES COLLECTED`);
    }
    if (this.justUnlockedOverclock) {
      lines.push('★ OVERCLOCK CIRCUIT (×1.25) UNLOCKED! ★');
    } else if (isFinal) {
      lines.push('Master Field Electrochemist — all off-grid research stations powered!');
    }
    this.victoryNotesText.setText(lines.join('\n'));
    this.victoryBtnText.setText(isFinal ? 'REPLAY CAMPAIGN' : 'NEXT OUTPOST');
    this.victoryOverlay.setVisible(true);

    if (isFinal) {
      this.screen = 'gameover';
    }
    this.refreshUI();
  }

  private advanceToNextLevel(): void {
    this.audio.play('ui_click', 0.55);
    this.victoryOverlay.setVisible(false);
    if (this.levelIndex >= OUTPOST_LEVELS.length - 1) {
      this.levelIndex = 0;
      this.screen = 'playing';
      this.overclockActive = false;
    } else {
      this.levelIndex += 1;
      this.screen = 'playing';
      // Auto-disable overclock on non-overclock stations so player sees standard E° first
      if (!OUTPOST_LEVELS[this.levelIndex].requiresOverclock) {
        this.overclockActive = false;
      }
    }
    this.hintVisible = false;
    this.clearBench(true);
    this.refreshUI();
  }

  public stepSimulation(dt: number): void {
    this.simTime += dt;
    if (this.lockFlashTimer > 0) {
      this.lockFlashTimer = Math.max(0, this.lockFlashTimer - dt);
    }

    // Fan spin & boost decay
    if (this.fanBoostTimer > 0) {
      this.fanBoostTimer = Math.max(0, this.fanBoostTimer - dt);
      this.temperature = Math.max(AMBIENT_TEMP_C, this.temperature - 10 * dt);
    } else {
      this.fanSpinSpeed = Phaser.Math.Linear(this.fanSpinSpeed, 0.7, Math.min(1, dt * 2.2));
    }
    this.fanSprite.rotation += this.fanSpinSpeed * dt;

    // Update cooling wind streaks
    for (let i = this.windStreaks.length - 1; i >= 0; i--) {
      const w = this.windStreaks[i];
      w.life += dt;
      w.x += w.vx * dt;
      if (w.life >= w.maxLife) {
        this.windStreaks.splice(i, 1);
      }
    }

    // Update cathode sparkles
    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const s = this.sparkles[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        this.sparkles.splice(i, 1);
      }
    }

    // Active circuit simulation
    const level = OUTPOST_LEVELS[this.levelIndex];
    const isRunning = this.screen === 'playing' && this.status === 'running';

    if (isRunning) {
      const tempRatio = Phaser.Math.Clamp(
        (this.temperature - AMBIENT_TEMP_C) / (OVERHEAT_TRIP_C - AMBIENT_TEMP_C),
        0,
        1,
      );
      // Thermal efficiency drops above 64°C
      const flowEfficiency =
        this.temperature <= OVERHEAT_WARN_C
          ? 1.0
          : Phaser.Math.Clamp(
              1.0 - ((this.temperature - OVERHEAT_WARN_C) / (OVERHEAT_TRIP_C - OVERHEAT_WARN_C)) * 0.58,
              0.42,
              1.0,
            );

      // Heat buildup
      const ocHeatMult = this.overclockActive ? 1.25 : 1.0;
      this.temperature = Math.min(
        OVERHEAT_TRIP_C,
        this.temperature + level.heatRate * ocHeatMult * dt,
      );

      // Charge outpost load
      this.chargeProgress = Math.min(
        1.0,
        this.chargeProgress + (dt * flowEfficiency) / level.loadDuration,
      );

      // Anode oxidizes & shrinks; Cathode reduces & plates
      this.anodeHealth = 1.0 - this.chargeProgress * 0.42;
      this.cathodePlating = this.chargeProgress;

      // Advance electrons along copper wire
      const eSpeed = (0.28 + (this.measuredVoltage ?? 1) * 0.08) * flowEfficiency;
      for (const e of this.electrons) {
        e.t = (e.t + eSpeed * dt) % 1;
      }

      // Advance salt bridge ions
      for (const bi of this.bridgeIons) {
        const dir = bi.kind === 'cation' ? 1 : -1;
        bi.t = (bi.t + dir * 0.25 * flowEfficiency * dt + 1) % 1;
      }

      // Advance beaker ions
      for (const ion of this.ions) {
        ion.y += ion.vy * flowEfficiency * dt;
        ion.x += Math.sin(this.simTime * 3 + ion.y * 8) * 0.15 * dt;
        if (ion.y < 0.05) {
          ion.y = 0.92;
          ion.x = (Math.random() - 0.5) * 1.25;
        }
      }

      // Occasional cathode plating sparkles
      if (Math.random() < dt * 10) {
        const L = this.layoutInfo;
        this.sparkles.push({
          x: L.rightBeakerX + (Math.random() - 0.5) * 34 * L.beakerScale / 0.48,
          y: L.beakerY + (Math.random() - 0.3) * 70 * L.beakerScale / 0.48,
          life: 0,
          maxLife: 0.45,
        });
      }

      this.audio.setElectricHum(true, this.measuredVoltage ?? 1.1, tempRatio);

      // Thermal shutdown check
      if (this.temperature >= OVERHEAT_TRIP_C) {
        this.status = 'locked_overheat';
        this.statusReason = 'THERMAL SHUTDOWN (100°C)! Tap Cooling Fan to cool cell below 55°C.';
        this.lockFlashTimer = 1.0;
        this.audio.setElectricHum(false, 0, 0);
        this.audio.play('lock_buzz', 0.65);
        this.cameras.main.shake(180, 0.005);
        this.refreshUI();
      } else if (this.chargeProgress >= 1.0) {
        this.completeCurrentOutpost();
      }
    } else {
      // Passive cooling when not running
      if (this.temperature > AMBIENT_TEMP_C) {
        this.temperature = Math.max(AMBIENT_TEMP_C, this.temperature - 6.5 * dt);
      }
      // Subtle ambient electron preview on title screen
      if (this.screen === 'title') {
        for (const e of this.electrons) {
          e.t = (e.t + 0.14 * dt) % 1;
        }
      }
      this.audio.setElectricHum(false, 0, 0);
    }

    this.renderDynamicWorkbench();
  }

  public update(_time: number, delta: number): void {
    if (this.paused) return;
    const dt = Math.min(delta / 1000, 0.05);
    this.pollHardwareGamepad(dt);
    this.stepSimulation(dt);
  }

  private pollHardwareGamepad(dt: number): void {
    if (this.gamepadPollCooldown > 0) {
      this.gamepadPollCooldown -= dt;
      return;
    }
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    for (const pad of pads) {
      if (!pad) continue;
      // A button (0): Start or Tap Cooling Fan
      if (pad.buttons[0]?.pressed) {
        this.gamepadPollCooldown = 0.25;
        if (this.screen === 'title') {
          this.startGame();
        } else if (this.status === 'powered') {
          this.advanceToNextLevel();
        } else {
          this.pulseFan();
        }
      } else if (pad.buttons[1]?.pressed && this.screen === 'playing') {
        // B button (1): Toggle Salt Bridge
        this.gamepadPollCooldown = 0.28;
        this.toggleSaltBridge();
      } else if (pad.buttons[3]?.pressed && this.screen === 'playing') {
        // Y button (3): Toggle Overclock
        this.gamepadPollCooldown = 0.28;
        this.toggleOverclock();
      }
    }
  }

  private computeLayout(w: number, h: number): BenchLayout {
    const compact = h < 500 || w < 880;
    const topBarH = compact ? 48 : 58;
    const trayH = compact ? 84 : 102;
    const trayY = h - trayH / 2 - (compact ? 6 : 10);
    const benchCenterX = w * 0.5;
    const playableTop = topBarH + (compact ? 26 : 34);
    const playableBottom = trayY - trayH / 2 - 12;
    const playableH = Math.max(200, playableBottom - playableTop);

    const beakerScale = Phaser.Math.Clamp(
      Math.min((playableH * (compact ? 0.44 : 0.52)) / 360, (w * 0.16) / 280),
      0.24,
      0.56,
    );
    const beakerSpacing = Math.min(w * 0.28, Math.max(145, 390 * beakerScale));
    const leftBeakerX = benchCenterX - beakerSpacing * 0.52;
    const rightBeakerX = benchCenterX + beakerSpacing * 0.52;
    const beakerY = playableTop + playableH * (compact ? 0.59 : 0.66);

    const voltmeterW = compact ? 168 : 224;
    const voltmeterH = compact ? 66 : 92;
    const voltmeterX = benchCenterX;
    const voltmeterY = playableTop + playableH * (compact ? 0.14 : 0.16);

    const bulbScale = beakerScale * (compact ? 0.88 : 0.92);
    const bulbX = compact
      ? Math.min(w - 172, rightBeakerX + beakerSpacing * 0.58)
      : Math.min(w - 108, rightBeakerX + beakerSpacing * 0.62);
    const bulbY = playableTop + playableH * (compact ? 0.36 : 0.24);

    const fanScale = Phaser.Math.Clamp(beakerScale * 0.85, 0.24, 0.44);
    const fanX = compact ? Math.min(w - 64, bulbX + 112) : bulbX;
    const fanY = compact ? playableTop + playableH * 0.48 : beakerY + 8;

    const ocW = compact ? 116 : 148;
    const ocH = compact ? 66 : 82;
    const ocX = Math.max(ocW / 2 + 14, leftBeakerX - beakerSpacing * 0.62);
    const ocY = playableTop + playableH * 0.44;

    const bridgeX = benchCenterX;
    const bridgeSpanPx = rightBeakerX - leftBeakerX;
    // Salt bridge sprite inner U width is ~164px at scale 1
    const bridgeScaleX = Phaser.Math.Clamp((bridgeSpanPx * 0.72) / 164, 0.55, 1.55);
    const bridgeScaleY = beakerScale * 1.02;
    const bridgeYConnected = beakerY - 38 * beakerScale;
    const bridgeYDisconnected = beakerY - 125 * beakerScale;

    return {
      w,
      h,
      compact,
      topBarH,
      trayY,
      trayH,
      benchCenterX,
      leftBeakerX,
      rightBeakerX,
      beakerY,
      beakerScale,
      voltmeterX,
      voltmeterY,
      voltmeterW,
      voltmeterH,
      bulbX,
      bulbY,
      bulbScale,
      fanX,
      fanY,
      fanScale,
      ocX,
      ocY,
      ocW,
      ocH,
      bridgeX,
      bridgeYConnected,
      bridgeYDisconnected,
      bridgeScaleX,
      bridgeScaleY,
    };
  }

  private applyLayout(w: number, h: number): void {
    const L = this.computeLayout(w, h);
    this.layoutInfo = L;

    // Cover background proportionally
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);

    // Beakers
    this.leftBeakerSprite.setPosition(L.leftBeakerX, L.beakerY).setScale(L.beakerScale);
    this.rightBeakerSprite.setPosition(L.rightBeakerX, L.beakerY).setScale(L.beakerScale);

    const beakerHitW = 280 * L.beakerScale;
    const beakerHitH = 360 * L.beakerScale;
    this.leftBeakerZone.setPosition(L.leftBeakerX, L.beakerY).setSize(beakerHitW, beakerHitH);
    this.rightBeakerZone.setPosition(L.rightBeakerX, L.beakerY).setSize(beakerHitW, beakerHitH);

    // Beaker Labels
    const labelY = L.beakerY + 190 * L.beakerScale + (L.compact ? 12 : 16);
    this.leftSlotTitle.setPosition(L.leftBeakerX, labelY).setFontSize(L.compact ? '12px' : '14px');
    this.leftSlotSub.setPosition(L.leftBeakerX, labelY + (L.compact ? 14 : 18)).setFontSize(L.compact ? '10px' : '11px');

    this.rightSlotTitle.setPosition(L.rightBeakerX, labelY).setFontSize(L.compact ? '12px' : '14px');
    this.rightSlotSub.setPosition(L.rightBeakerX, labelY + (L.compact ? 14 : 18)).setFontSize(L.compact ? '10px' : '11px');

    // Salt Bridge
    const bridgeY = this.saltBridgeConnected ? L.bridgeYConnected : L.bridgeYDisconnected;
    this.saltBridgeSprite.setPosition(L.bridgeX, bridgeY).setScale(L.bridgeScaleX, L.bridgeScaleY);
    this.saltBridgeZone
      .setPosition(L.bridgeX, (L.bridgeYConnected + L.bridgeYDisconnected) * 0.5)
      .setSize(Math.max(120, (L.rightBeakerX - L.leftBeakerX) * 0.65), 110);
    this.bridgePromptText.setPosition(L.bridgeX, L.bridgeYDisconnected - 56 * L.beakerScale);

    // Voltmeter
    this.voltMainText.setPosition(L.voltmeterX, L.voltmeterY - (L.compact ? 10 : 12)).setFontSize(L.compact ? '22px' : '28px');
    this.voltFormulaText.setPosition(L.voltmeterX, L.voltmeterY + (L.compact ? 12 : 16)).setFontSize(L.compact ? '10px' : '11px');
    this.voltStatusText.setPosition(L.voltmeterX, L.voltmeterY + (L.compact ? 26 : 33)).setFontSize(L.compact ? '10px' : '12px');

    // Outpost Bulb
    this.bulbSprite.setPosition(L.bulbX, L.bulbY).setScale(L.bulbScale);
    this.bulbLabelText.setPosition(L.bulbX, L.bulbY + 94 * L.bulbScale + 10).setFontSize(L.compact ? '11px' : '12px');
    this.chargePctText.setPosition(L.bulbX, L.bulbY + 94 * L.bulbScale + 44).setFontSize(L.compact ? '10px' : '11px');

    // Cooling Fan
    this.fanSprite.setPosition(L.fanX, L.fanY).setScale(L.fanScale);
    this.fanZone.setPosition(L.fanX, L.fanY).setSize(Math.max(76, 240 * L.fanScale), Math.max(76, 240 * L.fanScale));
    this.fanLabelText.setPosition(L.fanX, L.fanY - 128 * L.fanScale - 12).setFontSize(L.compact ? '11px' : '12px');
    this.thermalText.setPosition(L.fanX, L.fanY + 128 * L.fanScale + 11);
    this.flowRateText.setPosition(L.fanX, L.fanY + 128 * L.fanScale + 44);

    // Overclock Module
    this.ocZone.setPosition(L.ocX, L.ocY).setSize(L.ocW, L.ocH);
    this.ocTitleText.setPosition(L.ocX, L.ocY - 14).setFontSize(L.compact ? '11px' : '12px');
    this.ocStateText.setPosition(L.ocX, L.ocY + 12).setFontSize(L.compact ? '9px' : '10px');

    // Top HUD Bar
    this.topBarGfx.clear();
    this.topBarGfx.fillStyle(0x091522, 0.92);
    this.topBarGfx.fillRect(0, 0, w, L.topBarH);
    this.topBarGfx.lineStyle(2, 0x1e3a5f, 1);
    this.topBarGfx.lineBetween(0, L.topBarH, w, L.topBarH);

    // Leave top-left breathing room on compact mobile for host Play menu
    const leftPad = L.compact ? 52 : 18;
    this.stationTitleText.setPosition(leftPad, L.topBarH * 0.36).setFontSize(L.compact ? '14px' : '18px');
    this.progressText.setPosition(leftPad, L.topBarH * 0.74).setFontSize(L.compact ? '10px' : '12px');
    this.targetVoltText.setPosition(w * 0.5, L.topBarH * 0.5).setFontSize(L.compact ? '14px' : '17px');

    // Right-aligned HUD buttons
    const btnGap = L.compact ? 6 : 10;
    const btnW = L.compact ? 68 : 86;
    const btnH = L.compact ? 32 : 34;
    const btns = [this.notesBtn, this.hintBtn, this.audioBtn, this.resetBtn];
    let curX = w - 14 - btnW / 2;
    for (let i = btns.length - 1; i >= 0; i--) {
      const b = btns[i];
      b.setPosition(curX, L.topBarH * 0.5);
      b.setSize(btnW, btnH);
      const bg = b.list[0] as Phaser.GameObjects.Graphics;
      bg.clear();
      bg.fillStyle(0x132b42, 0.95);
      bg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 5);
      bg.lineStyle(1.5, 0x38bdf8, 0.65);
      bg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 5);
      const lbl = b.list[1] as Phaser.GameObjects.Text;
      lbl.setFontSize(L.compact ? '11px' : '12px');
      curX -= btnW + btnGap;
    }

    // Status Banner right beneath top HUD bar
    const bannerY = L.topBarH + (L.compact ? 14 : 18);
    this.statusBannerText.setPosition(w * 0.5, bannerY).setFontSize(L.compact ? '12px' : '14px');

    // Bottom Electrode Tray
    const cardGap = L.compact ? 8 : 14;
    const cardW = Math.min(L.compact ? 104 : 126, (w - 40 - cardGap * 4) / 5);
    const cardH = L.compact ? 68 : 80;
    const totalTrayW = cardW * 5 + cardGap * 4;
    const startX = (w - totalTrayW) / 2 + cardW / 2;

    this.trayGfx.clear();
    this.trayGfx.fillStyle(0x091623, 0.9);
    this.trayGfx.fillRoundedRect(startX - cardW / 2 - 12, L.trayY - cardH / 2 - 8, totalTrayW + 24, cardH + 16, 10);
    this.trayGfx.lineStyle(1.5, 0x25496b, 0.9);
    this.trayGfx.strokeRoundedRect(startX - cardW / 2 - 12, L.trayY - cardH / 2 - 8, totalTrayW + 24, cardH + 16, 10);

    this.trayCards.forEach((card, idx) => {
      card.w = cardW;
      card.h = cardH;
      card.container.setPosition(startX + idx * (cardW + cardGap), L.trayY);
      card.container.setSize(cardW, cardH);
      card.symbolText.setPosition(10, -cardH * 0.2).setFontSize(L.compact ? '15px' : '18px');
      card.e0Text.setPosition(10, cardH * 0.08).setFontSize(L.compact ? '11px' : '13px');
      card.badgeText.setPosition(10, cardH * 0.32).setFontSize(L.compact ? '10px' : '11px');
    });

    // Center Title & Victory Overlays
    this.titleOverlay.setPosition(w / 2, h / 2);
    this.titleBg.clear();
    const tw = Math.min(620, w - 32);
    const th = Math.min(310, h - 40);
    this.titleBg.fillStyle(0x07131e, 0.88);
    this.titleBg.fillRoundedRect(-tw / 2, -th / 2, tw, th, 12);
    this.titleBg.lineStyle(2, 0x38bdf8, 0.9);
    this.titleBg.strokeRoundedRect(-tw / 2, -th / 2, tw, th, 12);
    this.titleHeader.setFontSize(L.compact ? '28px' : '40px');
    this.titleSub.setFontSize(L.compact ? '12px' : '15px');
    this.titleDesc.setFontSize(L.compact ? '12px' : '14px');

    this.victoryOverlay.setPosition(w / 2, h / 2);
    this.victoryBg.clear();
    const vw = Math.min(620, w - 32);
    const vh = Math.min(286, h - 40);
    this.victoryBg.fillStyle(0x071722, 0.94);
    this.victoryBg.fillRoundedRect(-vw / 2, -vh / 2, vw, vh, 12);
    this.victoryBg.lineStyle(2, 0x34d399, 0.95);
    this.victoryBg.strokeRoundedRect(-vw / 2, -vh / 2, vw, vh, 12);
    this.victoryTitle.setFontSize(L.compact ? '21px' : '27px');
    this.victorySub.setFontSize(L.compact ? '12px' : '15px');
    this.victoryNotesText.setFontSize(L.compact ? '12px' : '14px');

    this.refreshTrayCards();
    this.renderDynamicWorkbench();
  }

  private refreshTrayCards(): void {
    for (const card of this.trayCards) {
      const spec = METALS[card.metal];
      const isSelected = this.selectedMetal === card.metal;
      const inAnode = this.anode === card.metal;
      const inCathode = this.cathode === card.metal;

      card.bg.clear();
      card.bg.fillStyle(isSelected ? 0x183c5c : 0x0f2438, 0.96);
      card.bg.fillRoundedRect(-card.w / 2, -card.h / 2, card.w, card.h, 7);
      const borderCol = isSelected
        ? 0x38bdf8
        : inAnode
          ? 0x7dd3fc
          : inCathode
            ? 0xfbbf24
            : 0x2a4b6a;
      card.bg.lineStyle(isSelected ? 2.5 : 1.5, borderCol, 1);
      card.bg.strokeRoundedRect(-card.w / 2, -card.h / 2, card.w, card.h, 7);

      // Draw mini metal strip swatch on left side of card
      card.stripGfx.clear();
      const sw = 14;
      const sh = card.h - 20;
      const sx = -card.w / 2 + 12;
      const sy = -sh / 2;
      card.stripGfx.fillStyle(spec.stripColor, 1);
      card.stripGfx.fillRoundedRect(sx, sy, sw, sh, 3);
      card.stripGfx.fillStyle(spec.stripHighlight, 0.65);
      card.stripGfx.fillRect(sx + 2, sy + 2, 4, sh - 4);
      card.stripGfx.lineStyle(1, spec.stripDark, 1);
      card.stripGfx.strokeRoundedRect(sx, sy, sw, sh, 3);
    }
  }

  private refreshUI(): void {
    const level = OUTPOST_LEVELS[this.levelIndex];
    const L = this.layoutInfo;

    this.stationTitleText.setText(`${level.code}: ${level.name.toUpperCase()}`);
    this.targetVoltText.setText(
      `TARGET: ${formatVoltage(level.targetVoltage)}${level.requiresOverclock ? ' [OC]' : ''}`,
    );
    this.progressText.setText(
      `OUTPOST ${this.levelIndex + 1}/${OUTPOST_LEVELS.length}  •  SCORE ${this.score}`,
    );

    this.notesBtnLabel.setText(`NOTES ${this.saveData.unlockedNotes.length}/${METAL_ORDER.length}`);
    this.audioBtnLabel.setText(this.audio.isMuted() ? 'SFX OFF' : 'SFX ON');

    // Update Beaker sublabels
    if (this.anode) {
      const m = METALS[this.anode];
      this.leftSlotSub.setText(`${m.id} (${formatVoltage(m.e0)}) • ${m.solutionFormula}`);
    } else {
      this.leftSlotSub.setText('Tap or Drag Metal Strip');
    }

    if (this.cathode) {
      const m = METALS[this.cathode];
      this.rightSlotSub.setText(`${m.id} (${formatVoltage(m.e0)}) • ${m.solutionFormula}`);
    } else {
      this.rightSlotSub.setText('Tap or Drag Metal Strip');
    }

    // Update Salt Bridge position & prompt
    if (L) {
      const targetBridgeY = this.saltBridgeConnected ? L.bridgeYConnected : L.bridgeYDisconnected;
      this.saltBridgeSprite.setY(targetBridgeY);
      this.bridgePromptText.setVisible(!this.saltBridgeConnected && this.screen === 'playing');
    }

    // Update Status Banner
    const msg = this.hintVisible ? `HINT: ${level.hint}` : this.statusReason;
    this.statusBannerText.setText(msg);

    const isLocked =
      this.status === 'locked_reverse' ||
      this.status === 'locked_mismatch' ||
      this.status === 'locked_overheat';
    const bannerColor = this.hintVisible
      ? 0x1e3a5f
      : isLocked
        ? 0x7f1d1d
        : this.status === 'running' || this.status === 'powered'
          ? 0x064e3b
          : 0x0f253a;
    const bannerStroke = this.hintVisible
      ? 0x38bdf8
      : isLocked
        ? 0xf87171
        : this.status === 'running' || this.status === 'powered'
          ? 0x34d399
          : 0x2b5073;

    if (L) {
      const bw = Math.min(L.w - 28, Math.max(320, this.statusBannerText.width + 32));
      const bh = L.compact ? 24 : 28;
      const by = L.topBarH + (L.compact ? 14 : 18);
      this.statusBannerGfx.clear();
      this.statusBannerGfx.fillStyle(bannerColor, 0.92);
      this.statusBannerGfx.fillRoundedRect(L.w / 2 - bw / 2, by - bh / 2, bw, bh, 6);
      this.statusBannerGfx.lineStyle(1.5, bannerStroke, 0.95);
      this.statusBannerGfx.strokeRoundedRect(L.w / 2 - bw / 2, by - bh / 2, bw, bh, 6);
    }

    // Update Voltmeter Readout
    if (this.measuredVoltage !== null) {
      this.voltMainText.setText(formatVoltage(this.measuredVoltage));
      const raw = this.anode && this.cathode ? computeRawVoltage(this.anode, this.cathode) : 0;
      const formula =
        this.anode && this.cathode
          ? `${formatVoltage(METALS[this.cathode].e0)} − (${formatVoltage(METALS[this.anode].e0)})${
              this.overclockActive && raw > 0 ? ' ×1.25' : ''
            }`
          : 'E°cell = E°cath − E°an';
      this.voltFormulaText.setText(formula);
    } else {
      this.voltMainText.setText('--- V');
      this.voltFormulaText.setText('E°cell = E°cath − E°an');
    }

    if (isLocked) {
      this.voltMainText.setColor('#f87171');
      this.voltStatusText.setText('CIRCUIT LOCKED').setColor('#f87171');
    } else if (this.status === 'running') {
      this.voltMainText.setColor('#34d399');
      this.voltStatusText
        .setText(this.overclockActive ? 'OVERCLOCK ACTIVE' : 'CIRCUIT ACTIVE')
        .setColor('#34d399');
    } else if (this.status === 'powered') {
      this.voltMainText.setColor('#34d399');
      this.voltStatusText.setText('OUTPOST ONLINE').setColor('#34d399');
    } else {
      this.voltMainText.setColor('#38bdf8');
      this.voltStatusText.setText('STANDBY').setColor('#fbbf24');
    }

    // Overclock module text
    if (!this.saveData.overclockUnlocked) {
      this.ocTitleText.setColor('#94a3b8');
      this.ocStateText
        .setText(`LOCKED (${this.saveData.unlockedNotes.length}/5 NOTES)`)
        .setColor('#64748b');
    } else if (this.overclockActive) {
      this.ocTitleText.setColor('#fbbf24');
      this.ocStateText.setText('ENGAGED (×1.25)').setColor('#34d399');
    } else {
      this.ocTitleText.setColor('#7dd3fc');
      this.ocStateText.setText('READY — TAP TO ENGAGE').setColor('#cbd5e1');
    }

    this.refreshTrayCards();
  }

  private renderDynamicWorkbench(): void {
    const L = this.layoutInfo;
    if (!L) return;

    const isRunning = this.screen === 'playing' && this.status === 'running';
    const isPowered = this.status === 'powered';
    const isLocked =
      this.status === 'locked_reverse' ||
      this.status === 'locked_mismatch' ||
      this.status === 'locked_overheat';

    // 1. Copper Wire Path: Anode clamp -> Voltmeter -> Outpost Bulb -> Cathode clamp
    const anodeTopX = L.leftBeakerX - 28 * L.beakerScale;
    const anodeTopY = L.beakerY - 145 * L.beakerScale;
    const cathodeTopX = L.rightBeakerX + 28 * L.beakerScale;
    const cathodeTopY = L.beakerY - 145 * L.beakerScale;

    const wirePts = [
      new Phaser.Math.Vector2(anodeTopX, anodeTopY),
      new Phaser.Math.Vector2(anodeTopX, L.voltmeterY),
      new Phaser.Math.Vector2(L.voltmeterX, L.voltmeterY),
      new Phaser.Math.Vector2(L.bulbX, L.voltmeterY),
      new Phaser.Math.Vector2(L.bulbX, L.bulbY + 40 * L.bulbScale),
      new Phaser.Math.Vector2(cathodeTopX, L.bulbY + 40 * L.bulbScale),
      new Phaser.Math.Vector2(cathodeTopX, cathodeTopY),
    ];

    this.wireGfx.clear();
    // Outer glow when active or locked
    if (isRunning || isPowered) {
      this.wireGfx.lineStyle(10, this.overclockActive ? 0xf59e0b : 0x38bdf8, 0.25 + Math.sin(this.simTime * 6) * 0.08);
      this.strokePolyline(this.wireGfx, wirePts);
    } else if (isLocked) {
      const pulse = 0.25 + Math.abs(Math.sin(this.simTime * 10)) * 0.4;
      this.wireGfx.lineStyle(10, 0xef4444, pulse);
      this.strokePolyline(this.wireGfx, wirePts);
    }

    // Copper core wire
    this.wireGfx.lineStyle(5, isLocked ? 0xef4444 : 0xd97742, 1);
    this.strokePolyline(this.wireGfx, wirePts);
    this.wireGfx.lineStyle(2, isLocked ? 0xfca5a5 : 0xfdba74, 0.85);
    this.strokePolyline(this.wireGfx, wirePts);

    // 2. Electrolyte Liquids inside both beakers
    this.liquidGfx.clear();
    this.drawBeakerLiquid(L.leftBeakerX, L.beakerY, L.beakerScale, this.anode);
    this.drawBeakerLiquid(L.rightBeakerX, L.beakerY, L.beakerScale, this.cathode);

    // 3. Metal Electrode Strips inside beakers (with oxidation shrink & reduction plating!)
    this.stripGfx.clear();
    if (this.anode) {
      this.drawElectrodeStrip(
        anodeTopX,
        L.beakerY,
        L.beakerScale,
        this.anode,
        'anode',
        this.anodeHealth,
        0,
      );
    }
    if (this.cathode) {
      this.drawElectrodeStrip(
        cathodeTopX,
        L.beakerY,
        L.beakerScale,
        this.cathode,
        'cathode',
        1.0,
        this.cathodePlating,
      );
    }

    // 4. Voltmeter Housing
    this.voltmeterGfx.clear();
    const vx = L.voltmeterX - L.voltmeterW / 2;
    const vy = L.voltmeterY - L.voltmeterH / 2;
    this.voltmeterGfx.fillStyle(0x0b1927, 0.96);
    this.voltmeterGfx.fillRoundedRect(vx, vy, L.voltmeterW, L.voltmeterH, 8);
    const vmBorder = isLocked ? 0xef4444 : isRunning || isPowered ? 0x34d399 : 0x38bdf8;
    this.voltmeterGfx.lineStyle(2.5, vmBorder, 1);
    this.voltmeterGfx.strokeRoundedRect(vx, vy, L.voltmeterW, L.voltmeterH, 8);
    // Inner LCD screen recess
    this.voltmeterGfx.fillStyle(0x061019, 1);
    this.voltmeterGfx.fillRoundedRect(vx + 8, vy + 7, L.voltmeterW - 16, L.voltmeterH * 0.52, 5);

    // 5. Outpost Bulb Filament Glow & Charge Bar
    this.bulbGlowGfx.clear();
    const bulbLight = isPowered
      ? 1.0
      : isRunning
        ? 0.35 + this.chargeProgress * 0.65
        : this.screen === 'title'
          ? 0.25 + Math.sin(this.simTime * 2) * 0.08
          : 0;
    if (bulbLight > 0.02) {
      const glowY = L.bulbY - 30 * L.bulbScale;
      const r1 = 88 * L.bulbScale * (0.85 + bulbLight * 0.45);
      const r2 = 46 * L.bulbScale * (0.85 + bulbLight * 0.3);
      this.bulbGlowGfx.fillStyle(this.overclockActive ? 0x38bdf8 : 0xfbbf24, 0.16 * bulbLight);
      this.bulbGlowGfx.fillCircle(L.bulbX, glowY, r1);
      this.bulbGlowGfx.fillStyle(0xfef08a, 0.38 * bulbLight);
      this.bulbGlowGfx.fillCircle(L.bulbX, glowY, r2);
    }

    this.chargeBarGfx.clear();
    const cbW = L.compact ? 94 : 118;
    const cbH = 12;
    const cbX = L.bulbX - cbW / 2;
    const cbY = L.bulbY + 94 * L.bulbScale + 22;
    this.chargeBarGfx.fillStyle(0x0b1927, 0.95);
    this.chargeBarGfx.fillRoundedRect(cbX, cbY, cbW, cbH, 4);
    this.chargeBarGfx.fillStyle(isPowered ? 0x34d399 : 0xfbbf24, 1);
    this.chargeBarGfx.fillRoundedRect(cbX + 2, cbY + 2, (cbW - 4) * this.chargeProgress, cbH - 4, 3);
    this.chargeBarGfx.lineStyle(1, 0x38bdf8, 0.7);
    this.chargeBarGfx.strokeRoundedRect(cbX, cbY, cbW, cbH, 4);
    this.chargePctText.setText(`CHARGE ${Math.round(this.chargeProgress * 100)}%`);

    // 6. Thermal Gauge beneath Cooling Fan
    this.thermalGfx.clear();
    const tgW = L.compact ? 94 : 118;
    const tgH = 11;
    const tgX = L.fanX - tgW / 2;
    const tgY = L.fanY + 128 * L.fanScale + 23;
    const tempPct = Phaser.Math.Clamp(
      (this.temperature - AMBIENT_TEMP_C) / (OVERHEAT_TRIP_C - AMBIENT_TEMP_C),
      0,
      1,
    );
    const tempColor =
      this.temperature >= 80 ? 0xef4444 : this.temperature >= OVERHEAT_WARN_C ? 0xf59e0b : 0x34d399;
    this.thermalGfx.fillStyle(0x0b1927, 0.95);
    this.thermalGfx.fillRoundedRect(tgX, tgY, tgW, tgH, 4);
    this.thermalGfx.fillStyle(tempColor, 1);
    this.thermalGfx.fillRoundedRect(tgX + 2, tgY + 2, (tgW - 4) * tempPct, tgH - 4, 3);
    this.thermalGfx.lineStyle(1, tempColor, 0.8);
    this.thermalGfx.strokeRoundedRect(tgX, tgY, tgW, tgH, 4);

    const eff =
      this.temperature <= OVERHEAT_WARN_C
        ? 100
        : Math.round(
            Phaser.Math.Clamp(
              100 - ((this.temperature - OVERHEAT_WARN_C) / (OVERHEAT_TRIP_C - OVERHEAT_WARN_C)) * 58,
              42,
              100,
            ),
          );
    this.thermalText
      .setText(`${Math.round(this.temperature)}°C`)
      .setColor(this.temperature >= 80 ? '#f87171' : this.temperature >= OVERHEAT_WARN_C ? '#fbbf24' : '#34d399');
    this.flowRateText.setText(`ION FLOW ${eff}%`);

    // 7. Overclock Circuit Panel
    this.ocGfx.clear();
    const ox = L.ocX - L.ocW / 2;
    const oy = L.ocY - L.ocH / 2;
    this.ocGfx.fillStyle(this.overclockActive ? 0x2c1b08 : 0x0c1d2e, 0.94);
    this.ocGfx.fillRoundedRect(ox, oy, L.ocW, L.ocH, 8);
    const ocBorder = !this.saveData.overclockUnlocked
      ? 0x475569
      : this.overclockActive
        ? 0xf59e0b
        : 0x38bdf8;
    this.ocGfx.lineStyle(2, ocBorder, 1);
    this.ocGfx.strokeRoundedRect(ox, oy, L.ocW, L.ocH, 8);

    // 8. Particles: Electrons, Beaker Ions, Salt Bridge Ions, Sparkles, Cooling Wind
    this.particleGfx.clear();

    // Electrons flowing Anode -> Cathode
    if (isRunning || this.screen === 'title') {
      for (const e of this.electrons) {
        const pt = this.samplePolyline(wirePts, e.t);
        this.particleGfx.fillStyle(this.overclockActive ? 0xfbbf24 : 0x38bdf8, 0.45);
        this.particleGfx.fillCircle(pt.x, pt.y, 7.5);
        this.particleGfx.fillStyle(0xe0f2fe, 1);
        this.particleGfx.fillCircle(pt.x, pt.y, 3.6);
      }
    }

    // Beaker Ions
    if (isRunning) {
      for (const ion of this.ions) {
        const bx = ion.side === 'anode' ? L.leftBeakerX : L.rightBeakerX;
        const metalId = ion.side === 'anode' ? this.anode : this.cathode;
        if (!metalId) continue;
        const col = METALS[metalId].ionColor;
        const px = bx + ion.x * 78 * L.beakerScale;
        const py = L.beakerY - 20 * L.beakerScale + ion.y * 150 * L.beakerScale;
        this.particleGfx.fillStyle(col, ion.alpha * 0.85);
        this.particleGfx.fillCircle(px, py, 3.5);
      }

      // Salt Bridge migrating ions (K+ cyan right, NO3- amber left)
      if (this.saltBridgeConnected) {
        for (const bi of this.bridgeIons) {
          const angle = Math.PI * (1 - bi.t);
          const rx = (L.rightBeakerX - L.leftBeakerX) * 0.34;
          const ry = 82 * L.beakerScale;
          const px = L.bridgeX + Math.cos(angle) * rx;
          const py = L.bridgeYConnected + 12 * L.beakerScale - Math.sin(angle) * ry;
          this.particleGfx.fillStyle(bi.kind === 'cation' ? 0x38bdf8 : 0xfbbf24, 0.95);
          this.particleGfx.fillCircle(px, py, 4);
        }
      }
    }

    // Cathode plating sparkles
    for (const sp of this.sparkles) {
      const a = 1 - sp.life / sp.maxLife;
      this.particleGfx.fillStyle(0xfef08a, a);
      this.particleGfx.fillCircle(sp.x, sp.y, 3.5 * a + 1.5);
    }

    // Cooling fan wind streaks
    for (const w of this.windStreaks) {
      const a = 1 - w.life / w.maxLife;
      this.particleGfx.lineStyle(2.5, 0x7dd3fc, a * 0.85);
      this.particleGfx.lineBetween(w.x, w.y, w.x + 28, w.y);
    }
  }

  private drawBeakerLiquid(cx: number, cy: number, scale: number, metal: MetalId | null): void {
    const liqW = 240 * scale;
    const liqH = 200 * scale;
    const x = cx - liqW / 2;
    const y = cy - 26 * scale;
    const color = metal ? METALS[metal].solutionColor : 0x38bdf8;
    const alpha = metal ? METALS[metal].solutionAlpha : 0.14;

    this.liquidGfx.fillStyle(color, alpha);
    this.liquidGfx.fillRoundedRect(x, y, liqW, liqH, { tl: 4, tr: 4, bl: 24 * scale, br: 24 * scale });

    // Subtle meniscus highlight line
    const wave = Math.sin(this.simTime * 3.2) * 2 * scale;
    this.liquidGfx.lineStyle(2, 0xe0f2fe, 0.48);
    this.liquidGfx.lineBetween(x + 6, y + wave, x + liqW - 6, y - wave);
  }

  private drawElectrodeStrip(
    x: number,
    beakerY: number,
    scale: number,
    metal: MetalId,
    side: SlotSide,
    health: number,
    plating: number,
  ): void {
    const spec = METALS[metal];
    const baseW = 46 * scale;
    const w = side === 'anode' ? baseW * health : baseW * (1 + plating * 0.34);
    const h = 270 * scale;
    const topY = beakerY - 140 * scale;

    // Metal bar body
    this.stripGfx.fillStyle(spec.stripColor, 1);
    this.stripGfx.fillRoundedRect(x - w / 2, topY, w, h, 4);

    // Metallic highlight stripe
    this.stripGfx.fillStyle(spec.stripHighlight, 0.55);
    this.stripGfx.fillRect(x - w / 2 + 4 * scale, topY + 6 * scale, w * 0.25, h - 12 * scale);

    // If cathode is plating, draw gleaming freshly reduced metallic crust on submerged portion
    if (side === 'cathode' && plating > 0.05) {
      const subY = beakerY - 30 * scale;
      const subH = 155 * scale;
      this.stripGfx.lineStyle(3 + plating * 4, spec.stripHighlight, 0.85);
      this.stripGfx.strokeRoundedRect(x - w / 2 - 1, subY, w + 2, subH, 4);
    }

    // Crisp outline
    this.stripGfx.lineStyle(2, spec.stripDark, 1);
    this.stripGfx.strokeRoundedRect(x - w / 2, topY, w, h, 4);

    // Copper alligator clip at top
    this.stripGfx.fillStyle(0xd97742, 1);
    this.stripGfx.fillRoundedRect(x - 16 * scale, topY - 14 * scale, 32 * scale, 22 * scale, 3);
    this.stripGfx.lineStyle(1.5, 0xfdba74, 1);
    this.stripGfx.strokeRoundedRect(x - 16 * scale, topY - 14 * scale, 32 * scale, 22 * scale, 3);
  }

  private strokePolyline(gfx: Phaser.GameObjects.Graphics, pts: Phaser.Math.Vector2[]): void {
    if (pts.length < 2) return;
    gfx.beginPath();
    gfx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      gfx.lineTo(pts[i].x, pts[i].y);
    }
    gfx.strokePath();
  }

  private samplePolyline(pts: Phaser.Math.Vector2[], t: number): Phaser.Math.Vector2 {
    let totalLen = 0;
    const segLens: number[] = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const d = Phaser.Math.Distance.Between(pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y);
      segLens.push(d);
      totalLen += d;
    }
    let target = Phaser.Math.Clamp(t, 0, 1) * totalLen;
    for (let i = 0; i < segLens.length; i++) {
      if (target <= segLens[i] || i === segLens.length - 1) {
        const frac = segLens[i] > 0 ? target / segLens[i] : 0;
        return new Phaser.Math.Vector2(
          Phaser.Math.Linear(pts[i].x, pts[i + 1].x, frac),
          Phaser.Math.Linear(pts[i].y, pts[i + 1].y, frac),
        );
      }
      target -= segLens[i];
    }
    return pts[pts.length - 1];
  }

  private buildCurrentSaveData(): SaveData {
    return {
      ...this.saveData,
      bestScore: Math.max(this.saveData.bestScore, this.score),
      currentLevelIndex: this.levelIndex,
    };
  }

  private buildStateSnapshot(): GameStateSnapshot {
    const level = OUTPOST_LEVELS[this.levelIndex];
    return {
      screen: this.screen,
      score: this.score,
      lives: 3,
      levelIndex: this.levelIndex,
      levelName: level.name,
      targetVoltage: level.targetVoltage,
      measuredVoltage: this.measuredVoltage,
      anode: this.anode,
      cathode: this.cathode,
      saltBridgeConnected: this.saltBridgeConnected,
      overclockUnlocked: this.saveData.overclockUnlocked,
      overclockActive: this.overclockActive,
      status: this.status,
      chargeProgress: Math.round(this.chargeProgress * 1000) / 1000,
      temperature: Math.round(this.temperature * 10) / 10,
      notesCollected: this.saveData.unlockedNotes.length,
      completedLevels: this.saveData.completedLevels.length,
      player: { x: this.layoutInfo?.benchCenterX ?? 0, y: this.layoutInfo?.beakerY ?? 0 },
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state(): GameStateSnapshot {
        return self.buildStateSnapshot();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(stepDt);
        }
      },
      pause(): void {
        self.paused = true;
      },
      resume(): void {
        self.paused = false;
      },
      startGame(): void {
        self.startGame();
      },
      placeElectrode(side: SlotSide, metal: MetalId): void {
        self.placeElectrode(side, metal);
      },
      toggleSaltBridge(): void {
        self.toggleSaltBridge();
      },
      pulseFan(): void {
        self.pulseFan();
      },
      toggleOverclock(): void {
        self.toggleOverclock();
      },
    };
  }
}
