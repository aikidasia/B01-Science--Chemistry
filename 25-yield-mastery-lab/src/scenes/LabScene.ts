import Phaser from 'phaser';
import { LabAudio } from '../audio';
import { DEFAULT_SAVE, persistSaveData, registerAutoSave } from '../platform';
import { getRecipeById, RECIPES, UPGRADES } from '../recipes';
import { ProcessSim } from '../sim';
import type {
  PurificationStageId,
  SaveData,
  ScreenState,
  SimEvent,
  SimSnapshot,
  SynthesisRecipe,
} from '../types';
import { AnalogGauge } from '../ui/AnalogGauge';

interface Bubble {
  x: number; // normalized 0..1 inside tube
  y: number; // normalized 0..1 inside liquid
  r: number;
  speed: number;
}

interface SplashDrop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: number;
}

interface FloatingNotice {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
}

interface SliderRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export class LabScene extends Phaser.Scene {
  private saveData: SaveData = structuredClone(DEFAULT_SAVE);
  private unsubscribeAutoSave: (() => void) | null = null;
  private audio!: LabAudio;
  private sim!: ProcessSim;

  private screen: ScreenState = 'title';
  private paused = false;
  private shopOpen = false;
  private currentRecipeId = 'aspirin_warmup';
  private isTouchDevice = false;

  // Visual layers
  private bgImage!: Phaser.GameObjects.Image;
  private panelGfx!: Phaser.GameObjects.Graphics;
  private liquidGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;

  private reactorLeftImg!: Phaser.GameObjects.Image;
  private reactorRightImg!: Phaser.GameObjects.Image;
  private autoValveImg!: Phaser.GameObjects.Image;
  private reactorLeftLabel!: Phaser.GameObjects.Text;
  private reactorRightLabel!: Phaser.GameObjects.Text;
  private autoValveLabel!: Phaser.GameObjects.Text;

  // 4 Analog Dial Gauges (twin top + twin bottom)
  private tempGauge!: AnalogGauge;
  private pressureGauge!: AnalogGauge;
  private yieldGauge!: AnalogGauge;
  private purityGauge!: AnalogGauge;

  // Top telemetry texts & buttons
  private recipeTitleText!: Phaser.GameObjects.Text;
  private recipeFormulaText!: Phaser.GameObjects.Text;
  private yieldMainText!: Phaser.GameObjects.Text;
  private yieldFormulaText!: Phaser.GameObjects.Text;
  private timerText!: Phaser.GameObjects.Text;
  private grantsText!: Phaser.GameObjects.Text;
  private shopBtn!: Phaser.GameObjects.Container;
  private shopBtnBg!: Phaser.GameObjects.Graphics;
  private shopBtnLabel!: Phaser.GameObjects.Text;
  private muteBtn!: Phaser.GameObjects.Container;
  private muteBtnBg!: Phaser.GameObjects.Graphics;
  private muteBtnLabel!: Phaser.GameObjects.Text;

  // Bottom status bar
  private statusText!: Phaser.GameObjects.Text;
  private lossText!: Phaser.GameObjects.Text;

  // Right control panel elements
  private controlsGfx!: Phaser.GameObjects.Graphics;
  private tempSliderLabel!: Phaser.GameObjects.Text;
  private tempSliderVal!: Phaser.GameObjects.Text;
  private stirSliderLabel!: Phaser.GameObjects.Text;
  private stirSliderVal!: Phaser.GameObjects.Text;
  private purifHeaderText!: Phaser.GameObjects.Text;
  private stageBtns: Array<{
    container: Phaser.GameObjects.Container;
    bg: Phaser.GameObjects.Graphics;
    label: Phaser.GameObjects.Text;
    sub: Phaser.GameObjects.Text;
    rect: SliderRect;
  }> = [];

  private coolingBtnContainer!: Phaser.GameObjects.Container;
  private coolingBtnImg!: Phaser.GameObjects.Image;
  private coolingRingGfx!: Phaser.GameObjects.Graphics;
  private coolingTitleText!: Phaser.GameObjects.Text;
  private coolingSubText!: Phaser.GameObjects.Text;

  // Sliders hitboxes
  private tempSliderRect: SliderRect = { x: 0, y: 0, w: 200, h: 36 };
  private stirSliderRect: SliderRect = { x: 0, y: 0, w: 200, h: 36 };
  private activeSlider: 'temp' | 'stir' | null = null;

  // Reactor screen bounds for liquid/bubble rendering
  private leftTube = { x: 0, y: 0, w: 60, h: 200 };
  private rightTube = { x: 0, y: 0, w: 60, h: 200 };

  // Overlays
  private titleOverlay!: Phaser.GameObjects.Container;
  private summaryOverlay!: Phaser.GameObjects.Container;
  private shopOverlay!: Phaser.GameObjects.Container;

  // Particles & ambient animation
  private bubblesLeft: Bubble[] = [];
  private bubblesRight: Bubble[] = [];
  private splashes: SplashDrop[] = [];
  private notices: FloatingNotice[] = [];
  private shakeTimer = 0;

  // Input keys
  private keys!: {
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
    w: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
    c: Phaser.Input.Keyboard.Key;
    one: Phaser.Input.Keyboard.Key;
    two: Phaser.Input.Keyboard.Key;
    three: Phaser.Input.Keyboard.Key;
    m: Phaser.Input.Keyboard.Key;
    enter: Phaser.Input.Keyboard.Key;
  };
  private prevGamepadButtons: boolean[] = [];

  constructor() {
    super({ key: 'LabScene' });
  }

  public init(data?: { saveData?: SaveData }): void {
    this.saveData = data?.saveData ? structuredClone(data.saveData) : structuredClone(DEFAULT_SAVE);
    this.screen = 'title';
    this.paused = false;
    this.shopOpen = false;
    this.activeSlider = null;
    this.currentRecipeId = 'aspirin_warmup';
    this.stageBtns = [];
    this.splashes = [];
    this.notices = [];
    this.shakeTimer = 0;
    this.prevGamepadButtons = [];
    this.isTouchDevice =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(pointer: coarse)').matches);
  }

  public create(): void {
    this.audio = new LabAudio(this, this.saveData.muted);
    this.sim = new ProcessSim(getRecipeById(this.currentRecipeId), this.saveData.upgrades);

    // Register auto-save
    this.unsubscribeAutoSave = registerAutoSave(() => this.saveData);

    // Initialize ambient bubbles
    this.bubblesLeft = Array.from({ length: 18 }, () => ({
      x: 0.12 + Math.random() * 0.76,
      y: Math.random(),
      r: 2 + Math.random() * 3.5,
      speed: 0.25 + Math.random() * 0.45,
    }));
    this.bubblesRight = Array.from({ length: 12 }, () => ({
      x: 0.15 + Math.random() * 0.7,
      y: Math.random(),
      r: 1.8 + Math.random() * 2.8,
      speed: 0.18 + Math.random() * 0.3,
    }));

    // Background & panel graphics
    this.bgImage = this.add.image(0, 0, 'lab_console_bg').setOrigin(0.5);
    this.panelGfx = this.add.graphics();
    this.liquidGfx = this.add.graphics();

    // Glass reactor columns
    this.reactorLeftImg = this.add.image(0, 0, 'reactor_column').setOrigin(0.5);
    this.reactorRightImg = this.add.image(0, 0, 'reactor_column').setOrigin(0.5);
    this.autoValveImg = this.add.image(0, 0, 'valve_wheel').setOrigin(0.5);

    this.reactorLeftLabel = this.add.text(0, 0, 'SYNTHESIS REACTOR', {
      fontFamily: '"Chakra Petch", sans-serif',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#94a3b8',
    }).setOrigin(0.5);

    this.reactorRightLabel = this.add.text(0, 0, 'PRODUCT COLLECTOR', {
      fontFamily: '"Chakra Petch", sans-serif',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#94a3b8',
    }).setOrigin(0.5);

    this.autoValveLabel = this.add.text(0, 0, 'VALVE OFF', {
      fontFamily: '"Space Mono", monospace',
      fontSize: '9px',
      fontStyle: 'bold',
      color: '#94a3b8',
      backgroundColor: '#07101ddd',
      padding: { x: 4, y: 2 },
    }).setOrigin(0.5);

    this.fxGfx = this.add.graphics();

    // 4 Analog Dial Gauges
    const r = this.sim.getRecipe();
    this.tempGauge = new AnalogGauge(this, 0, 0, 64, {
      label: 'TEMP',
      unit: '°C',
      min: r.tempMin,
      max: r.tempMax,
      sweetMin: r.tempSweetMin,
      sweetMax: r.tempSweetMax,
      dangerAt: r.tempDanger,
      accentColor: 0x38bdf8,
    });
    this.pressureGauge = new AnalogGauge(this, 0, 0, 64, {
      label: 'PRESSURE',
      unit: 'bar',
      min: 0,
      max: r.pressureMax,
      sweetMin: 15,
      sweetMax: r.pressureDanger - 12,
      dangerAt: r.pressureDanger,
      accentColor: 0xf472b6,
    });
    this.yieldGauge = new AnalogGauge(this, 0, 0, 64, {
      label: 'YIELD',
      unit: '%',
      min: 0,
      max: 100,
      sweetMin: 90,
      sweetMax: 100,
      accentColor: 0x22d3ee,
    });
    this.purityGauge = new AnalogGauge(this, 0, 0, 64, {
      label: 'PURITY',
      unit: '%',
      min: 0,
      max: 100,
      sweetMin: 85,
      sweetMax: 100,
      accentColor: 0x34d399,
    });

    // Top telemetry HUD
    this.recipeTitleText = this.add.text(0, 0, '', {
      fontFamily: '"Chakra Petch", sans-serif',
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#e2e8f0',
    }).setOrigin(0, 0.5);

    this.recipeFormulaText = this.add.text(0, 0, '', {
      fontFamily: '"Space Mono", monospace',
      fontSize: '11px',
      color: '#38bdf8',
    }).setOrigin(0, 0.5);

    this.yieldMainText = this.add.text(0, 0, '', {
      fontFamily: '"Space Mono", monospace',
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#34d399',
    }).setOrigin(0.5, 0.5);

    this.yieldFormulaText = this.add.text(0, 0, 'Percent Yield = (Actual / Theoretical) x 100%', {
      fontFamily: '"Chakra Petch", sans-serif',
      fontSize: '11px',
      color: '#94a3b8',
    }).setOrigin(0.5, 0.5);

    this.timerText = this.add.text(0, 0, '60.0s', {
      fontFamily: '"Space Mono", monospace',
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#f8fafc',
    }).setOrigin(0.5, 0.5);

    this.grantsText = this.add.text(0, 0, '$0', {
      fontFamily: '"Space Mono", monospace',
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#fbbf24',
    }).setOrigin(1, 0.5);

    // Header buttons (LAB SHOP & MUTE)
    this.shopBtnBg = this.add.graphics();
    this.shopBtnLabel = this.add.text(0, 0, 'LAB SHOP', {
      fontFamily: '"Chakra Petch", sans-serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#e0f2fe',
    }).setOrigin(0.5);
    this.shopBtn = this.add.container(0, 0, [this.shopBtnBg, this.shopBtnLabel]);
    this.shopBtn.setInteractive(new Phaser.Geom.Rectangle(-48, -18, 96, 36), Phaser.Geom.Rectangle.Contains);
    this.shopBtn.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('sfx_valve_open', 0.45);
      this.openShop();
    });

    this.muteBtnBg = this.add.graphics();
    this.muteBtnLabel = this.add.text(0, 0, this.saveData.muted ? 'MUTED' : 'AUDIO', {
      fontFamily: '"Chakra Petch", sans-serif',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#cbd5e1',
    }).setOrigin(0.5);
    this.muteBtn = this.add.container(0, 0, [this.muteBtnBg, this.muteBtnLabel]);
    this.muteBtn.setInteractive(new Phaser.Geom.Rectangle(-34, -18, 68, 36), Phaser.Geom.Rectangle.Contains);
    this.muteBtn.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      const m = this.audio.toggleMute();
      this.saveData.muted = m;
      this.muteBtnLabel.setText(m ? 'MUTED' : 'AUDIO');
      persistSaveData(this.saveData);
    });

    // Bottom status bar
    this.statusText = this.add.text(0, 0, '', {
      fontFamily: '"Chakra Petch", sans-serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#e2e8f0',
    }).setOrigin(0, 0.5);

    this.lossText = this.add.text(0, 0, '', {
      fontFamily: '"Space Mono", monospace',
      fontSize: '12px',
      color: '#fda4af',
    }).setOrigin(1, 0.5);

    // Right control panel
    this.controlsGfx = this.add.graphics();
    this.tempSliderLabel = this.add.text(0, 0, 'REACTION TEMP', {
      fontFamily: '"Chakra Petch", sans-serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#cbd5e1',
    }).setOrigin(0, 0.5);
    this.tempSliderVal = this.add.text(0, 0, '72°C', {
      fontFamily: '"Space Mono", monospace',
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#38bdf8',
    }).setOrigin(1, 0.5);

    this.stirSliderLabel = this.add.text(0, 0, 'STIR RATE', {
      fontFamily: '"Chakra Petch", sans-serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#cbd5e1',
    }).setOrigin(0, 0.5);
    this.stirSliderVal = this.add.text(0, 0, '420 RPM', {
      fontFamily: '"Space Mono", monospace',
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#38bdf8',
    }).setOrigin(1, 0.5);

    this.purifHeaderText = this.add.text(0, 0, 'PURIFICATION STAGES (KEYS 1 / 2 / 3)', {
      fontFamily: '"Chakra Petch", sans-serif',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#94a3b8',
    }).setOrigin(0, 0.5);

    for (let i = 0; i < 3; i++) {
      const stageId = i as PurificationStageId;
      const bg = this.add.graphics();
      const label = this.add.text(0, -6, ['1. FILTER', '2. WASH', '3. DRY'][i], {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#f8fafc',
      }).setOrigin(0.5);
      const sub = this.add.text(0, 10, 'WAIT', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '10px',
        color: '#94a3b8',
      }).setOrigin(0.5);
      const container = this.add.container(0, 0, [bg, label, sub]);
      const rect: SliderRect = { x: 0, y: 0, w: 80, h: 48 };
      container.setInteractive(new Phaser.Geom.Rectangle(-40, -24, 80, 48), Phaser.Geom.Rectangle.Contains);
      container.on('pointerdown', () => {
        if (this.screen !== 'playing' || this.shopOpen) return;
        this.audio.unlockAndStartBgm();
        this.triggerStage(stageId);
      });
      this.stageBtns.push({ container, bg, label, sub, rect });
    }

    // Cooling Coils Emergency Button
    this.coolingRingGfx = this.add.graphics();
    this.coolingBtnImg = this.add.image(0, 0, 'cooling_coil_btn').setOrigin(0.5);
    this.coolingTitleText = this.add.text(0, 0, 'BACKUP COOLING COILS', {
      fontFamily: '"Chakra Petch", sans-serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#e0f2fe',
    }).setOrigin(0, 0.5);
    this.coolingSubText = this.add.text(0, 0, 'READY  [SPACE / C]', {
      fontFamily: '"Space Mono", monospace',
      fontSize: '11px',
      color: '#38bdf8',
    }).setOrigin(0, 0.5);
    this.coolingBtnContainer = this.add.container(0, 0, [
      this.coolingRingGfx,
      this.coolingBtnImg,
      this.coolingTitleText,
      this.coolingSubText,
    ]);
    this.coolingBtnContainer.setInteractive(
      new Phaser.Geom.Rectangle(-140, -34, 280, 68),
      Phaser.Geom.Rectangle.Contains
    );
    this.coolingBtnContainer.on('pointerdown', () => {
      if (this.screen !== 'playing' || this.shopOpen) return;
      this.audio.unlockAndStartBgm();
      this.triggerCooling();
    });

    // Overlays
    this.titleOverlay = this.add.container(0, 0).setDepth(30);
    this.summaryOverlay = this.add.container(0, 0).setDepth(40).setVisible(false);
    this.shopOverlay = this.add.container(0, 0).setDepth(50).setVisible(false);

    // Pointer drag for sliders
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.shopOpen) return;
      this.audio.unlockAndStartBgm();
      if (this.hitRect(pointer.x, pointer.y, this.tempSliderRect, 14)) {
        this.activeSlider = 'temp';
        this.applySliderPointer(pointer.x);
      } else if (this.hitRect(pointer.x, pointer.y, this.stirSliderRect, 14)) {
        this.activeSlider = 'stir';
        this.applySliderPointer(pointer.x);
      }
    });
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.activeSlider && pointer.isDown && this.screen === 'playing' && !this.shopOpen) {
        this.applySliderPointer(pointer.x);
      }
    });
    this.input.on('pointerup', () => {
      this.activeSlider = null;
    });

    // Keyboard bindings
    const kb = this.input.keyboard!;
    this.keys = {
      up: kb.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
      down: kb.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
      left: kb.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
      right: kb.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
      w: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      s: kb.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      a: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      d: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      space: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      c: kb.addKey(Phaser.Input.Keyboard.KeyCodes.C),
      one: kb.addKey(Phaser.Input.Keyboard.KeyCodes.ONE),
      two: kb.addKey(Phaser.Input.Keyboard.KeyCodes.TWO),
      three: kb.addKey(Phaser.Input.Keyboard.KeyCodes.THREE),
      m: kb.addKey(Phaser.Input.Keyboard.KeyCodes.M),
      enter: kb.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER),
    };

    kb.on('keydown-SPACE', () => {
      if (this.screen === 'title') {
        this.startRecipe('aspirin_warmup');
      } else if (this.screen === 'playing' && !this.shopOpen) {
        this.triggerCooling();
      }
    });
    kb.on('keydown-C', () => {
      if (this.screen === 'playing' && !this.shopOpen) this.triggerCooling();
    });
    kb.on('keydown-ENTER', () => {
      if (this.screen === 'title') {
        this.startRecipe('aspirin_warmup');
      } else if (this.screen === 'gameover' && !this.shopOpen) {
        this.startRecipe(this.currentRecipeId);
      }
    });
    kb.on('keydown-ONE', () => {
      if (this.screen === 'playing' && !this.shopOpen) this.triggerStage(0);
    });
    kb.on('keydown-TWO', () => {
      if (this.screen === 'playing' && !this.shopOpen) this.triggerStage(1);
    });
    kb.on('keydown-THREE', () => {
      if (this.screen === 'playing' && !this.shopOpen) this.triggerStage(2);
    });
    kb.on('keydown-M', () => {
      const m = this.audio.toggleMute();
      this.saveData.muted = m;
      this.muteBtnLabel.setText(m ? 'MUTED' : 'AUDIO');
      persistSaveData(this.saveData);
    });

    // Resize listener with clean teardown
    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      this.audio.destroy();
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
        this.unsubscribeAutoSave = null;
      }
    });

    this.syncGaugeConfigs();
    this.buildTitleOverlay();
    this.layout(this.scale.width, this.scale.height);
    this.exposeWindowGameHandle();
  }

  private exposeWindowGameHandle(): void {
    const self = this;
    window.game = {
      get state() {
        const snap = self.sim.getSnapshot();
        return {
          screen: self.screen,
          score: Math.round(snap.percentYield * 10),
          lives: snap.overheated ? 0 : 1,
          percentYield: Number(snap.percentYield.toFixed(1)),
          actualGrams: Number(snap.actualGrams.toFixed(1)),
          theoreticalGrams: snap.theoreticalGrams,
          grants: self.saveData.grants,
          recipeId: self.currentRecipeId,
          overheated: snap.overheated,
          remainingSec: Number(snap.remainingSec.toFixed(1)),
          player: {
            targetTemp: Math.round(snap.targetTemp),
            stirRate: Math.round(snap.stirRate),
            autoValveLevel: self.saveData.upgrades.autoValve,
          },
        };
      },
      sim(seconds: number) {
        if (self.screen !== 'playing') {
          self.startRecipe(self.currentRecipeId);
        }
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          const evs = self.sim.step(dt);
          self.handleSimEvents(evs);
        }
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
    };
  }

  private syncGaugeConfigs(): void {
    const r = this.sim.getRecipe();
    this.tempGauge.setConfig({
      label: 'TEMP',
      unit: '°C',
      min: r.tempMin,
      max: r.tempMax,
      sweetMin: r.tempSweetMin,
      sweetMax: r.tempSweetMax,
      dangerAt: r.tempDanger,
      accentColor: 0x38bdf8,
    });
    this.pressureGauge.setConfig({
      label: 'PRESSURE',
      unit: 'bar',
      min: 0,
      max: r.pressureMax,
      sweetMin: 15,
      sweetMax: r.pressureDanger - 12,
      dangerAt: r.pressureDanger,
      accentColor: 0xf472b6,
    });
    this.recipeTitleText.setText(r.name.toUpperCase());
    this.recipeFormulaText.setText(r.formula);
  }

  private startRecipe(recipeId: string): void {
    this.audio.unlockAndStartBgm();
    this.audio.play('sfx_valve_open', 0.55);
    this.currentRecipeId = recipeId;
    this.sim.reset(getRecipeById(recipeId), this.saveData.upgrades);
    this.syncGaugeConfigs();
    this.screen = 'playing';
    this.shopOpen = false;
    this.titleOverlay.setVisible(false);
    this.summaryOverlay.setVisible(false);
    this.shopOverlay.setVisible(false);
    this.splashes = [];
  }

  private triggerCooling(): void {
    const ev = this.sim.triggerCoolingCoils();
    if (ev) {
      this.audio.play('sfx_cooling_hiss', 0.72);
      this.spawnNotice('CRYO COOLING ACTIVE', '#38bdf8');
      this.tweens.add({
        targets: this.coolingBtnImg,
        scaleX: this.coolingBtnImg.scaleX * 0.86,
        scaleY: this.coolingBtnImg.scaleY * 0.86,
        duration: 90,
        yoyo: true,
      });
    }
  }

  private triggerStage(stageId: PurificationStageId): void {
    const snap = this.sim.getSnapshot();
    const st = snap.purificationStages[stageId];
    if (!st || st.completed || st.active) return;
    if (stageId > 0 && !snap.purificationStages[stageId - 1].completed) {
      this.spawnNotice('COMPLETE PREVIOUS STAGE', '#fbbf24');
      return;
    }
    this.sim.triggerPurificationStage(stageId);
    this.audio.play('sfx_valve_open', 0.6);
  }

  private handleSimEvents(events: SimEvent[]): void {
    const now = this.time.now;
    for (const ev of events) {
      if (ev.type === 'purity_surge') {
        this.purityGauge.triggerPuritySurge();
        this.audio.playPuritySurgeClicks();
        this.spawnNotice(ev.message, '#34d399');
      } else if (ev.type === 'spill') {
        this.audio.playSpillIfDue(now);
        this.spawnSplashParticles(6);
      } else if (ev.type === 'side_reaction') {
        this.spawnNotice('SIDE REACTION — LOWER TEMP', '#fbbf24');
      } else if (ev.type === 'thermal_spike') {
        this.audio.playWarningBeepIfDue(now, true);
        this.spawnNotice('THERMAL SPIKE! HIT COOLING!', '#f59e0b');
        this.shakeTimer = 0.25;
      } else if (ev.type === 'auto_valve_trigger') {
        this.audio.play('sfx_valve_open', 0.35, 1.25);
        this.spawnNotice(ev.message, '#34d399');
      } else if (ev.type === 'boilover') {
        this.audio.play('sfx_boilover', 0.78);
        this.shakeTimer = 0.55;
        this.spawnSplashParticles(18);
        this.spawnNotice(ev.message, '#f43f5e');
      } else if (ev.type === 'batch_complete') {
        this.onBatchComplete();
      }
    }
  }

  private onBatchComplete(): void {
    const snap = this.sim.getSnapshot();
    this.screen = 'gameover';

    // Update persistent save data
    const prevBest = this.saveData.bestYields[snap.recipeId] ?? 0;
    if (snap.percentYield > prevBest) {
      this.saveData.bestYields[snap.recipeId] = Number(snap.percentYield.toFixed(1));
    }
    if (snap.grantEarned > 0) {
      this.saveData.grants += snap.grantEarned;
      if (!this.saveData.completedRecipes.includes(snap.recipeId)) {
        this.saveData.completedRecipes.push(snap.recipeId);
      }
      this.audio.play('sfx_grant_chime', 0.8);
    } else {
      this.audio.play('sfx_valve_open', 0.5, 0.8);
    }
    persistSaveData(this.saveData);
    this.buildSummaryOverlay(snap);
    this.summaryOverlay.setVisible(true);
  }

  private spawnSplashParticles(count: number): void {
    const cx = this.leftTube.x + this.leftTube.w * 0.5;
    const cy = this.leftTube.y + this.leftTube.h * 0.14;
    for (let i = 0; i < count; i++) {
      this.splashes.push({
        x: cx + (Math.random() - 0.5) * this.leftTube.w * 0.7,
        y: cy,
        vx: (Math.random() - 0.5) * 140,
        vy: -70 - Math.random() * 110,
        life: 0.75 + Math.random() * 0.4,
        color: 0x38bdf8,
      });
    }
  }

  private spawnNotice(msg: string, color: string): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const t = this.add.text(w * 0.5, h * 0.18, msg, {
      fontFamily: '"Chakra Petch", sans-serif',
      fontSize: w < 900 ? '13px' : '16px',
      fontStyle: 'bold',
      color,
      backgroundColor: '#09111cee',
      padding: { x: 10, y: 4 },
    }).setOrigin(0.5).setDepth(25);
    this.notices.push({ text: t, vy: -24, life: 1.8 });
  }

  private hitRect(px: number, py: number, r: SliderRect, pad = 0): boolean {
    return px >= r.x - pad && px <= r.x + r.w + pad && py >= r.y - pad && py <= r.y + r.h + pad;
  }

  private applySliderPointer(px: number): void {
    const r = this.sim.getRecipe();
    const now = this.time.now;
    if (this.activeSlider === 'temp') {
      const t = Phaser.Math.Clamp((px - this.tempSliderRect.x) / Math.max(1, this.tempSliderRect.w), 0, 1);
      this.sim.setTargetTemp(r.tempMin + t * (r.tempMax - r.tempMin));
      this.audio.playDialTick(now);
    } else if (this.activeSlider === 'stir') {
      const t = Phaser.Math.Clamp((px - this.stirSliderRect.x) / Math.max(1, this.stirSliderRect.w), 0, 1);
      this.sim.setStirRate(r.stirMin + t * (r.stirMax - r.stirMin));
      this.audio.playDialTick(now);
    }
  }

  private pollInputs(dt: number): void {
    if (this.screen !== 'playing' || this.shopOpen) return;
    const snap = this.sim.getSnapshot();
    const r = this.sim.getRecipe();

    // Keyboard slider adjustments
    let tempDir = 0;
    if (this.keys.up.isDown || this.keys.w.isDown) tempDir += 1;
    if (this.keys.down.isDown || this.keys.s.isDown) tempDir -= 1;

    let stirDir = 0;
    if (this.keys.right.isDown || this.keys.d.isDown) stirDir += 1;
    if (this.keys.left.isDown || this.keys.a.isDown) stirDir -= 1;

    // Hardware gamepad support
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads?.[0];
    if (pad) {
      const ly = pad.axes[1] ?? 0;
      const lx = pad.axes[0] ?? 0;
      if (Math.abs(ly) > 0.2) tempDir -= ly;
      if (Math.abs(lx) > 0.2) stirDir += lx;

      const btns = pad.buttons.map((b) => Boolean(b?.pressed));
      const justPressed = (idx: number) => Boolean(btns[idx] && !this.prevGamepadButtons[idx]);
      if (justPressed(0)) this.triggerStage(0);
      if (justPressed(2)) this.triggerStage(1);
      if (justPressed(3)) this.triggerStage(2);
      if (justPressed(1) || justPressed(5)) this.triggerCooling();
      this.prevGamepadButtons = btns;
    }

    if (tempDir !== 0) {
      this.sim.setTargetTemp(snap.targetTemp + tempDir * (r.tempMax - r.tempMin) * 0.42 * dt);
    }
    if (stirDir !== 0) {
      this.sim.setStirRate(snap.stirRate + stirDir * (r.stirMax - r.stirMin) * 0.48 * dt);
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    const now = this.time.now;

    if (!this.paused && this.screen === 'playing' && !this.shopOpen) {
      this.pollInputs(dt);
      const events = this.sim.step(dt);
      this.handleSimEvents(events);
    }

    const snap = this.sim.getSnapshot();

    // Amber warning beep when temp or pressure enters danger zone
    if (this.screen === 'playing' && !this.shopOpen && (snap.tempInDanger || snap.pressureInDanger)) {
      this.audio.playWarningBeepIfDue(now, snap.pressure >= this.sim.getRecipe().pressureMax - 12);
    }

    // Update analog gauges
    this.tempGauge.setValue(snap.temperature, snap.tempInDanger);
    this.pressureGauge.setValue(snap.pressure, snap.pressureInDanger);
    this.yieldGauge.setValue(snap.percentYield, false);
    this.purityGauge.setValue(snap.purity, false);

    this.tempGauge.update(dt, now, 0);
    this.pressureGauge.update(dt, now, 0);
    this.yieldGauge.update(dt, now, 1);
    this.purityGauge.update(dt, now, 0);

    // Update HUD texts
    this.yieldMainText.setText(
      `ACTUAL ${snap.actualGrams.toFixed(1)}g / THEOR ${snap.theoreticalGrams.toFixed(1)}g  |  YIELD ${snap.percentYield.toFixed(1)}%`
    );
    this.yieldMainText.setColor(snap.percentYield >= 90 ? '#34d399' : snap.percentYield >= 75 ? '#38bdf8' : '#f8fafc');
    this.timerText.setText(`${snap.remainingSec.toFixed(1)}s`);
    this.timerText.setColor(snap.remainingSec <= 10 ? '#fbbf24' : '#f8fafc');
    this.grantsText.setText(
      this.scale.width < 900 ? `$${this.saveData.grants}` : `GRANTS $${this.saveData.grants}`
    );

    this.statusText.setText(snap.statusMessage);
    this.statusText.setColor(
      snap.tempInDanger || snap.pressureInDanger ? '#fbbf24' : '#e2e8f0'
    );
    this.lossText.setText(
      `Side -${snap.sideReactionLossG.toFixed(1)}g | Spill -${snap.spillLossG.toFixed(1)}g | Filter -${snap.filtrationLossG.toFixed(1)}g`
    );

    // Automated valve visual
    if (this.saveData.upgrades.autoValve > 0) {
      this.autoValveImg.setAlpha(1);
      this.autoValveImg.rotation += dt * (snap.autoValvePulse > 0 ? 5.5 : 0.7);
      this.autoValveLabel.setText(`AUTO LV.${this.saveData.upgrades.autoValve}`);
      this.autoValveLabel.setColor(snap.autoValvePulse > 0 ? '#6ee7b7' : '#34d399');
    } else {
      this.autoValveImg.setAlpha(0.42);
      this.autoValveLabel.setText('VALVE OFF');
      this.autoValveLabel.setColor('#94a3b8');
    }

    // Screen shake decay
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      const mag = this.shakeTimer * 7;
      this.cameras.main.setScroll((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    } else {
      this.cameras.main.setScroll(0, 0);
    }

    // Floating notices
    for (let i = this.notices.length - 1; i >= 0; i--) {
      const n = this.notices[i];
      n.life -= dt;
      n.text.y += n.vy * dt;
      n.text.setAlpha(Phaser.Math.Clamp(n.life / 0.5, 0, 1));
      if (n.life <= 0) {
        n.text.destroy();
        this.notices.splice(i, 1);
      }
    }

    this.renderReactors(snap, dt, now);
    this.renderControls(snap, now);
  }

  private renderReactors(snap: SimSnapshot, dt: number, now: number): void {
    const r = this.sim.getRecipe();
    const g = this.liquidGfx;
    const fx = this.fxGfx;
    g.clear();
    fx.clear();

    // Transfer manifold pipe connecting left reactor to right collector
    const pipeY1 = this.leftTube.y + this.leftTube.h * 0.25;
    const pipeY2 = this.leftTube.y + this.leftTube.h * 0.72;
    const x1 = this.leftTube.x + this.leftTube.w + 4;
    const x2 = this.rightTube.x - 4;

    g.lineStyle(8, 0x1e293b, 1);
    g.beginPath();
    g.moveTo(x1, pipeY1);
    g.lineTo(x2, pipeY1);
    g.moveTo(x1, pipeY2);
    g.lineTo(x2, pipeY2);
    g.strokePath();

    g.lineStyle(2, 0x38bdf8, 0.55);
    g.beginPath();
    g.moveTo(x1, pipeY1);
    g.lineTo(x2, pipeY1);
    g.moveTo(x1, pipeY2);
    g.lineTo(x2, pipeY2);
    g.strokePath();

    // Animated transfer flow pulses along pipe
    if (snap.reactionProgress > 0.01) {
      const pulseT = (now * 0.0008) % 1;
      const px = x1 + (x2 - x1) * pulseT;
      g.fillStyle(0x34d399, 0.9);
      g.fillCircle(px, pipeY2, 4);
    }

    // Left synthesis reactor liquid color shifts with state
    let leftColor = r.liquidColorHex;
    if (snap.tempInDanger || snap.pressureInDanger) {
      leftColor = 0xf59e0b;
    } else if (snap.temperature > r.tempSweetMax + 3) {
      leftColor = 0xa855f7; // murky violet side-reaction hue
    } else if (
      snap.temperature >= r.tempSweetMin &&
      snap.temperature <= r.tempSweetMax &&
      snap.stirRate >= r.stirSweetMin &&
      snap.stirRate <= r.stirSweetMax
    ) {
      leftColor = 0x10b981; // glowing optimal emerald
    }

    // Left column liquid level (starts full ~0.82 and slowly converts/drains slightly)
    const leftFill = Phaser.Math.Clamp(0.84 - snap.reactionProgress * 0.34, 0.35, 0.88);
    this.drawColumnLiquid(fx, this.leftTube, leftFill, leftColor, this.bubblesLeft, dt, snap.stirRate / 450, now);

    // Right collector column liquid level grows with actual yield
    const rightFill = Phaser.Math.Clamp(0.08 + (snap.percentYield / 100) * 0.84, 0.08, 0.94);
    const rightColor = snap.purity >= 80 ? 0x34d399 : 0x22d3ee;
    this.drawColumnLiquid(fx, this.rightTube, rightFill, rightColor, this.bubblesRight, dt, 0.55, now);

    // Cryo frost glow when cooling coils are active
    if (snap.coolingActiveTimer > 0) {
      const a = Math.min(1, snap.coolingActiveTimer / 0.8);
      fx.lineStyle(5, 0x38bdf8, a * 0.8);
      fx.strokeRoundedRect(
        this.leftTube.x - 10,
        this.leftTube.y - 8,
        this.leftTube.w + 20,
        this.leftTube.h + 16,
        12
      );
    }

    // Auto-valve emerald glow halo when active
    if (snap.autoValvePulse > 0) {
      fx.lineStyle(3, 0x34d399, snap.autoValvePulse);
      fx.strokeCircle(this.autoValveImg.x, this.autoValveImg.y, this.autoValveImg.displayWidth * 0.58);
    }

    // Update & render splash droplets
    for (let i = this.splashes.length - 1; i >= 0; i--) {
      const p = this.splashes[i];
      p.life -= dt;
      p.vy += 320 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.life <= 0) {
        this.splashes.splice(i, 1);
      } else {
        fx.fillStyle(p.color, Math.min(1, p.life * 1.4));
        fx.fillCircle(p.x, p.y, 3.2);
      }
    }
  }

  private drawColumnLiquid(
    g: Phaser.GameObjects.Graphics,
    tube: { x: number; y: number; w: number; h: number },
    fillFrac: number,
    color: number,
    bubbles: Bubble[],
    dt: number,
    agitation: number,
    now: number
  ): void {
    const liqH = tube.h * fillFrac;
    const liqTop = tube.y + tube.h - liqH;

    // Translucent luminous liquid fill
    g.fillStyle(color, 0.58);
    g.fillRoundedRect(tube.x, liqTop, tube.w, liqH, { tl: 4, tr: 4, bl: 8, br: 8 });

    // Glowing meniscus wave at top
    const wave = Math.sin(now * 0.006 * Math.max(0.6, agitation)) * 2.5;
    g.fillStyle(0xffffff, 0.35);
    g.fillEllipse(tube.x + tube.w * 0.5, liqTop + 2 + wave * 0.4, tube.w * 0.92, 6);

    // Specular vertical glass highlight
    g.fillStyle(0xffffff, 0.22);
    g.fillRect(tube.x + tube.w * 0.14, tube.y + 6, Math.max(3, tube.w * 0.1), tube.h - 12);

    // Animated rising bubbles inside liquid
    for (const b of bubbles) {
      b.y -= b.speed * Math.max(0.4, agitation) * dt;
      if (b.y < 0.04) {
        b.y = 0.96;
        b.x = 0.14 + Math.random() * 0.72;
      }
      const bx = tube.x + b.x * tube.w;
      const by = liqTop + b.y * liqH;
      if (by > liqTop + 4 && by < tube.y + tube.h - 4) {
        g.fillStyle(0xffffff, 0.55);
        g.fillCircle(bx, by, b.r);
      }
    }
  }

  private renderControls(snap: SimSnapshot, now: number): void {
    const r = this.sim.getRecipe();
    const g = this.controlsGfx;
    g.clear();

    // Temp slider
    this.tempSliderVal.setText(`${Math.round(snap.targetTemp)}°C`);
    const tempInSweet = snap.targetTemp >= r.tempSweetMin && snap.targetTemp <= r.tempSweetMax;
    this.tempSliderVal.setColor(
      snap.targetTemp >= r.tempDanger ? '#fbbf24' : tempInSweet ? '#34d399' : '#38bdf8'
    );
    this.drawSlider(
      g,
      this.tempSliderRect,
      r.tempMin,
      r.tempMax,
      snap.targetTemp,
      r.tempSweetMin,
      r.tempSweetMax,
      r.tempDanger
    );

    // Stir slider
    this.stirSliderVal.setText(`${Math.round(snap.stirRate)} RPM`);
    const stirInSweet = snap.stirRate >= r.stirSweetMin && snap.stirRate <= r.stirSweetMax;
    this.stirSliderVal.setColor(
      snap.stirRate > r.stirSweetMax ? '#f43f5e' : stirInSweet ? '#34d399' : '#38bdf8'
    );
    this.drawSlider(
      g,
      this.stirSliderRect,
      r.stirMin,
      r.stirMax,
      snap.stirRate,
      r.stirSweetMin,
      r.stirSweetMax,
      r.stirSweetMax + 1
    );

    // Purification stage buttons
    for (let i = 0; i < 3; i++) {
      const btn = this.stageBtns[i];
      const st = snap.purificationStages[i];
      const prevDone = i === 0 || snap.purificationStages[i - 1].completed;
      const ready = prevDone && !st.completed && !st.active && snap.reactionProgress >= st.unlockProgress;
      const bw = btn.rect.w;
      const bh = btn.rect.h;
      btn.bg.clear();

      let borderCol = 0x334155;
      let fillCol = 0x0f172a;
      if (st.completed) {
        borderCol = 0x10b981;
        fillCol = 0x064e3b;
        btn.sub.setText('DONE ✓').setColor('#6ee7b7');
      } else if (st.active) {
        borderCol = 0x38bdf8;
        fillCol = 0x0c4a6e;
        btn.sub.setText(`${Math.round(st.progress * 100)}%`).setColor('#7dd3fc');
      } else if (ready) {
        const pulse = 0.55 + 0.45 * Math.sin(now * 0.01);
        borderCol = 0x34d399;
        fillCol = 0x065f46;
        btn.bg.lineStyle(3, 0x34d399, pulse);
        btn.sub.setText('READY!').setColor('#6ee7b7');
      } else if (prevDone) {
        btn.sub.setText(`${Math.round(st.unlockProgress * 100)}% RXN`).setColor('#94a3b8');
      } else {
        btn.sub.setText('LOCKED').setColor('#475569');
      }

      btn.bg.fillStyle(fillCol, 0.92);
      btn.bg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 8);
      btn.bg.lineStyle(2, borderCol, 0.95);
      btn.bg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 8);

      // Active progress bar inside button
      if (st.active) {
        btn.bg.fillStyle(0x38bdf8, 0.4);
        btn.bg.fillRoundedRect(-bw / 2 + 2, bh / 2 - 7, (bw - 4) * st.progress, 5, 2);
      }
    }

    // Cooling button cooldown / urgent pulse ring
    this.coolingRingGfx.clear();
    const imgR = this.coolingBtnImg.displayWidth * 0.5;
    if (snap.coolingCooldown > 0) {
      this.coolingSubText.setText(`RECHARGE ${snap.coolingCooldown.toFixed(1)}s`).setColor('#94a3b8');
      this.coolingBtnImg.setAlpha(0.55);
      const frac = 1 - snap.coolingCooldown / Math.max(3, 5.5 - this.saveData.upgrades.condenser * 1.1);
      this.coolingRingGfx.lineStyle(4, 0x38bdf8, 0.85);
      this.coolingRingGfx.beginPath();
      this.coolingRingGfx.arc(
        this.coolingBtnImg.x,
        this.coolingBtnImg.y,
        imgR + 4,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * frac,
        false
      );
      this.coolingRingGfx.strokePath();
    } else {
      this.coolingBtnImg.setAlpha(1);
      const urgent = snap.tempInDanger || snap.pressureInDanger || snap.thermalSpikeTimer > 0;
      this.coolingSubText
        .setText(urgent ? 'SLAM NOW! [SPACE]' : this.isTouchDevice ? 'TAP TO COOL' : 'READY [SPACE / C]')
        .setColor(urgent ? '#fbbf24' : '#38bdf8');
      if (urgent) {
        const pulse = 0.4 + 0.6 * Math.sin(now * 0.015);
        this.coolingRingGfx.lineStyle(4, 0xf59e0b, pulse);
        this.coolingRingGfx.strokeCircle(this.coolingBtnImg.x, this.coolingBtnImg.y, imgR + 5);
      }
    }
  }

  private drawSlider(
    g: Phaser.GameObjects.Graphics,
    rect: SliderRect,
    min: number,
    max: number,
    val: number,
    sweetMin: number,
    sweetMax: number,
    dangerAt: number
  ): void {
    const trackH = 10;
    const cy = rect.y + rect.h * 0.5;
    const range = Math.max(1, max - min);
    const toX = (v: number) => rect.x + Phaser.Math.Clamp((v - min) / range, 0, 1) * rect.w;

    // Base track
    g.fillStyle(0x0f172a, 0.95);
    g.fillRoundedRect(rect.x, cy - trackH / 2, rect.w, trackH, 5);
    g.lineStyle(1, 0x334155, 0.9);
    g.strokeRoundedRect(rect.x, cy - trackH / 2, rect.w, trackH, 5);

    // Optimal green sweet-spot bar
    const sx1 = toX(sweetMin);
    const sx2 = toX(sweetMax);
    g.fillStyle(0x10b981, 0.85);
    g.fillRect(sx1, cy - trackH / 2 + 1, Math.max(4, sx2 - sx1), trackH - 2);

    // Danger red/amber bar
    if (dangerAt < max) {
      const dx1 = toX(dangerAt);
      g.fillStyle(0xf59e0b, 0.72);
      g.fillRect(dx1, cy - trackH / 2 + 1, Math.max(4, rect.x + rect.w - dx1), trackH - 2);
    }

    // Glowing thumb knob
    const tx = toX(val);
    g.fillStyle(0x0ea5e9, 0.3);
    g.fillCircle(tx, cy, 15);
    g.fillStyle(0xf8fafc, 1);
    g.fillCircle(tx, cy, 10);
    g.lineStyle(2.5, 0x38bdf8, 1);
    g.strokeCircle(tx, cy, 10);
  }

  private buildTitleOverlay(): void {
    this.titleOverlay.removeAll(true);
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 480 || w < 900;

    const dim = this.add.graphics();
    dim.fillStyle(0x040911, 0.76);
    dim.fillRect(0, 0, w, h);

    const cardW = Math.min(w - 32, compact ? 520 : 600);
    const cardH = Math.min(h - 28, compact ? 275 : 340);
    const cx = w * 0.5;
    const cy = h * 0.5;

    const card = this.add.graphics();
    card.fillStyle(0x0b1524, 0.96);
    card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
    card.lineStyle(2, 0x22d3ee, 0.85);
    card.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);

    const badge = this.add.text(cx, cy - cardH * 0.36, 'FINE-CHEMICAL PROCESS CONTROL', {
      fontFamily: '"Space Mono", monospace',
      fontSize: compact ? '11px' : '12px',
      fontStyle: 'bold',
      color: '#38bdf8',
    }).setOrigin(0.5);

    const title = this.add.text(cx, cy - cardH * 0.18, 'YIELD MASTERY LAB', {
      fontFamily: '"Chakra Petch", sans-serif',
      fontSize: compact ? '30px' : '42px',
      fontStyle: 'bold',
      color: '#f8fafc',
    }).setOrigin(0.5);

    const sub = this.add.text(
      cx,
      cy + cardH * 0.01,
      'Balance Temperature, Stir Rate & Purification to beat >90% Yield.\nAvoid side reactions, spills, and thermal runaways to win Grants!',
      {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? '13px' : '15px',
        color: '#cbd5e1',
        align: 'center',
        lineSpacing: 5,
      }
    ).setOrigin(0.5);

    const controlsHint = this.add.text(
      cx,
      cy + cardH * 0.18,
      this.isTouchDevice
        ? 'Drag sliders • Tap 1-2-3 to purify • Tap Cooling Coils on spikes'
        : 'Drag sliders or WASD/Arrows • Keys 1-2-3 Purify • SPACE Cooling Coils',
      {
        fontFamily: '"Space Mono", monospace',
        fontSize: compact ? '10px' : '12px',
        color: '#94a3b8',
      }
    ).setOrigin(0.5);

    const btnW = compact ? 230 : 270;
    const btnH = compact ? 46 : 52;
    const btnY = cy + cardH * 0.34;
    const btnBg = this.add.graphics();
    btnBg.fillStyle(0x10b981, 1);
    btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 10);
    btnBg.lineStyle(2, 0x6ee7b7, 1);
    btnBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 10);

    const btnTxt = this.add.text(0, 0, 'START 60s WARMUP', {
      fontFamily: '"Chakra Petch", sans-serif',
      fontSize: compact ? '16px' : '19px',
      fontStyle: 'bold',
      color: '#04120c',
    }).setOrigin(0.5);

    const startBtn = this.add.container(cx, btnY, [btnBg, btnTxt]);
    startBtn.setInteractive(new Phaser.Geom.Rectangle(-btnW / 2, -btnH / 2, btnW, btnH), Phaser.Geom.Rectangle.Contains);
    startBtn.on('pointerdown', () => this.startRecipe('aspirin_warmup'));

    this.titleOverlay.add([dim, card, badge, title, sub, controlsHint, startBtn]);
  }

  private buildSummaryOverlay(snap: SimSnapshot): void {
    this.summaryOverlay.removeAll(true);
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 480 || w < 900;
    const r = this.sim.getRecipe();

    const dim = this.add.graphics();
    dim.fillStyle(0x040911, 0.8);
    dim.fillRect(0, 0, w, h);

    const cardW = Math.min(w - 32, compact ? 540 : 620);
    const cardH = Math.min(h - 24, compact ? 310 : 390);
    const cx = w * 0.5;
    const cy = h * 0.5;

    const wonGrant = snap.grantEarned > 0;
    const card = this.add.graphics();
    card.fillStyle(0x0b1524, 0.97);
    card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
    card.lineStyle(2, wonGrant ? 0x34d399 : 0x38bdf8, 0.9);
    card.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);

    const header = this.add.text(
      cx,
      cy - cardH * 0.39,
      wonGrant ? 'SYNTHESIS OPTIMIZED — GRANT EARNED!' : 'BATCH COMPLETE — YIELD REPORT',
      {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? '18px' : '24px',
        fontStyle: 'bold',
        color: wonGrant ? '#34d399' : '#38bdf8',
      }
    ).setOrigin(0.5);

    const bigYield = this.add.text(
      cx,
      cy - cardH * 0.19,
      `${snap.percentYield.toFixed(1)}% YIELD  (${snap.actualGrams.toFixed(1)}g / ${snap.theoreticalGrams.toFixed(1)}g)`,
      {
        fontFamily: '"Space Mono", monospace',
        fontSize: compact ? '17px' : '22px',
        fontStyle: 'bold',
        color: '#f8fafc',
      }
    ).setOrigin(0.5);

    const grantLine = this.add.text(
      cx,
      cy - cardH * 0.04,
      wonGrant
        ? `+$${snap.grantEarned} Research Grant Awarded! (Total: $${this.saveData.grants})`
        : snap.overheated
        ? 'Overheat boilover voided the Research Grant — slam Cooling Coils earlier!'
        : `Need >= 90.0% yield without overheating to earn $${r.grantReward} Grant.`,
      {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? '12px' : '15px',
        fontStyle: 'bold',
        color: wonGrant ? '#fbbf24' : '#fda4af',
        align: 'center',
      }
    ).setOrigin(0.5);

    const breakdown = this.add.text(
      cx,
      cy + cardH * 0.13,
      `Purity: ${Math.round(snap.purity)}%   |   Side Rxn: -${snap.sideReactionLossG.toFixed(1)}g   |   Spills: -${snap.spillLossG.toFixed(1)}g   |   Filtration: -${snap.filtrationLossG.toFixed(1)}g`,
      {
        fontFamily: '"Space Mono", monospace',
        fontSize: compact ? '10px' : '12px',
        color: '#94a3b8',
      }
    ).setOrigin(0.5);

    const btnY = cy + cardH * 0.33;
    const btnW = compact ? 150 : 175;
    const btnH = compact ? 42 : 46;

    const retryBtn = this.makeActionButton(cx - btnW * 0.62, btnY, btnW, btnH, 'RUN AGAIN', 0x0ea5e9, '#031522', () => {
      this.startRecipe(this.currentRecipeId);
    });
    const shopBtn = this.makeActionButton(cx + btnW * 0.62, btnY, btnW, btnH, 'LAB SHOP', 0xf59e0b, '#1c1203', () => {
      this.openShop();
    });

    this.summaryOverlay.add([dim, card, header, bigYield, grantLine, breakdown, retryBtn, shopBtn]);
  }

  private openShop(): void {
    this.shopOpen = true;
    this.buildShopOverlay();
    this.shopOverlay.setVisible(true);
  }

  private closeShop(): void {
    this.shopOpen = false;
    this.shopOverlay.setVisible(false);
  }

  private buildShopOverlay(): void {
    this.shopOverlay.removeAll(true);
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 480 || w < 900;

    const dim = this.add.graphics();
    dim.fillStyle(0x040911, 0.84);
    dim.fillRect(0, 0, w, h);

    const cardW = Math.min(w - 24, compact ? 760 : 860);
    const cardH = Math.min(h - 20, compact ? 350 : 500);
    const left = (w - cardW) * 0.5;
    const top = (h - cardH) * 0.5;

    const card = this.add.graphics();
    card.fillStyle(0x0b1524, 0.98);
    card.fillRoundedRect(left, top, cardW, cardH, 14);
    card.lineStyle(2, 0x38bdf8, 0.85);
    card.strokeRoundedRect(left, top, cardW, cardH, 14);

    const title = this.add.text(left + 20, top + 24, 'RESEARCH GRANTS & SYNTHESIS PLANT', {
      fontFamily: '"Chakra Petch", sans-serif',
      fontSize: compact ? '16px' : '22px',
      fontStyle: 'bold',
      color: '#f8fafc',
    }).setOrigin(0, 0.5);

    const grantTxt = this.add.text(left + cardW - 110, top + 24, `GRANTS: $${this.saveData.grants}`, {
      fontFamily: '"Space Mono", monospace',
      fontSize: compact ? '14px' : '17px',
      fontStyle: 'bold',
      color: '#fbbf24',
    }).setOrigin(1, 0.5);

    const closeBtn = this.makeActionButton(left + cardW - 52, top + 24, 80, 32, 'CLOSE', 0x334155, '#f8fafc', () => {
      this.closeShop();
    });

    this.shopOverlay.add([dim, card, title, grantTxt, closeBtn]);

    // Left column: Upgrades
    const colW = (cardW - 48) * 0.47;
    const upX = left + 18;
    const recX = left + colW + 30;
    const startY = top + (compact ? 54 : 68);

    const upHdr = this.add.text(upX, startY, 'EQUIPMENT UPGRADES', {
      fontFamily: '"Chakra Petch", sans-serif',
      fontSize: compact ? '12px' : '14px',
      fontStyle: 'bold',
      color: '#34d399',
    });
    const recHdr = this.add.text(recX, startY, 'CHEMICAL SYNTHESES', {
      fontFamily: '"Chakra Petch", sans-serif',
      fontSize: compact ? '12px' : '14px',
      fontStyle: 'bold',
      color: '#38bdf8',
    });
    this.shopOverlay.add([upHdr, recHdr]);

    const rowH = (cardH - (compact ? 84 : 110)) / 3;
    UPGRADES.forEach((up, idx) => {
      const y = startY + 24 + idx * rowH;
      const lvl = this.saveData.upgrades[up.key];
      const maxed = lvl >= up.maxLevel;
      const cost = maxed ? 0 : up.costs[lvl];
      const canBuy = !maxed && this.saveData.grants >= cost;

      const box = this.add.graphics();
      box.fillStyle(0x111e33, 0.95);
      box.fillRoundedRect(upX, y, colW, rowH - 8, 8);
      box.lineStyle(1, 0x1e293b, 1);
      box.strokeRoundedRect(upX, y, colW, rowH - 8, 8);

      const nm = this.add.text(upX + 10, y + 8, `${up.name} (Lv.${lvl}/${up.maxLevel})`, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? '12px' : '14px',
        fontStyle: 'bold',
        color: '#f8fafc',
      });
      const desc = this.add.text(upX + 10, y + (compact ? 25 : 30), up.description, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? '10px' : '12px',
        color: '#94a3b8',
        wordWrap: { width: colW - 102 },
      });

      const buyLabel = maxed ? 'MAXED' : `$${cost}`;
      const buyBtn = this.makeActionButton(
        upX + colW - 46,
        y + (rowH - 8) * 0.5,
        76,
        compact ? 30 : 34,
        buyLabel,
        maxed ? 0x1e293b : canBuy ? 0x10b981 : 0x334155,
        maxed ? '#64748b' : canBuy ? '#04120c' : '#94a3b8',
        () => {
          if (!canBuy) return;
          this.saveData.grants -= cost;
          this.saveData.upgrades[up.key] = lvl + 1;
          persistSaveData(this.saveData);
          this.audio.play('sfx_grant_chime', 0.65);
          this.buildShopOverlay();
        }
      );

      this.shopOverlay.add([box, nm, desc, buyBtn]);
    });

    // Right column: 4 Recipes
    const recRowH = (cardH - (compact ? 84 : 110)) / RECIPES.length;
    RECIPES.forEach((rec: SynthesisRecipe, idx) => {
      const y = startY + 24 + idx * recRowH;
      const unlocked = this.saveData.unlockedRecipes.includes(rec.id);
      const canUnlock = !unlocked && this.saveData.grants >= rec.unlockCost;
      const best = this.saveData.bestYields[rec.id];

      const box = this.add.graphics();
      box.fillStyle(rec.id === this.currentRecipeId ? 0x0c2c3f : 0x111e33, 0.95);
      box.fillRoundedRect(recX, y, colW, recRowH - 6, 8);
      box.lineStyle(1, unlocked ? 0x38bdf8 : 0x334155, 0.85);
      box.strokeRoundedRect(recX, y, colW, recRowH - 6, 8);

      const nm = this.add.text(recX + 10, y + 6, `${rec.name} (${rec.theoreticalGrams}g)`, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? '12px' : '14px',
        fontStyle: 'bold',
        color: '#f8fafc',
      });
      const meta = this.add.text(
        recX + 10,
        y + (compact ? 22 : 26),
        `${rec.tempSweetMin}-${rec.tempSweetMax}°C • Grant +$${rec.grantReward}${best !== undefined ? ` • Best ${best}%` : ''}`,
        {
          fontFamily: '"Space Mono", monospace',
          fontSize: compact ? '9px' : '11px',
          color: '#94a3b8',
        }
      );

      const actionLabel = unlocked ? 'RUN' : `$${rec.unlockCost}`;
      const actionBtn = this.makeActionButton(
        recX + colW - 44,
        y + (recRowH - 6) * 0.5,
        74,
        compact ? 28 : 34,
        actionLabel,
        unlocked ? 0x0ea5e9 : canUnlock ? 0xf59e0b : 0x334155,
        unlocked ? '#031522' : canUnlock ? '#1c1203' : '#94a3b8',
        () => {
          if (unlocked) {
            this.startRecipe(rec.id);
          } else if (canUnlock) {
            this.saveData.grants -= rec.unlockCost;
            this.saveData.unlockedRecipes.push(rec.id);
            persistSaveData(this.saveData);
            this.audio.play('sfx_grant_chime', 0.72);
            this.startRecipe(rec.id);
          }
        }
      );

      this.shopOverlay.add([box, nm, meta, actionBtn]);
    });
  }

  private makeActionButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    fillHex: number,
    textColor: string,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const bg = this.add.graphics();
    bg.fillStyle(fillHex, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
    const txt = this.add.text(0, 0, label, {
      fontFamily: '"Chakra Petch", sans-serif',
      fontSize: h < 34 ? '12px' : '14px',
      fontStyle: 'bold',
      color: textColor,
    }).setOrigin(0.5);
    const c = this.add.container(x, y, [bg, txt]);
    c.setInteractive(new Phaser.Geom.Rectangle(-w / 2, -h / 2, w, h), Phaser.Geom.Rectangle.Contains);
    c.on('pointerdown', onClick);
    return c;
  }

  private layout(w: number, h: number): void {
    const compact = h < 480 || w < 900;
    const padX = compact ? 10 : 16;
    const topH = Phaser.Math.Clamp(h * 0.125, 50, 72);
    const botH = Phaser.Math.Clamp(h * 0.068, 28, 38);
    const mainTop = topH + 8;
    const mainH = Math.max(180, h - topH - botH - 16);

    // Background cover fit
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);

    // Draw structural dark-slate dashboard panels
    const p = this.panelGfx;
    p.clear();

    // Top telemetry header plate
    p.fillStyle(0x07101d, 0.9);
    p.fillRoundedRect(padX, 6, w - padX * 2, topH - 6, 10);
    p.lineStyle(1.5, 0x1e3a5f, 0.9);
    p.strokeRoundedRect(padX, 6, w - padX * 2, topH - 6, 10);

    // Bottom status bar plate
    p.fillStyle(0x07101d, 0.9);
    p.fillRoundedRect(padX, h - botH - 4, w - padX * 2, botH, 8);
    p.lineStyle(1, 0x1e3a5f, 0.85);
    p.strokeRoundedRect(padX, h - botH - 4, w - padX * 2, botH, 8);

    // 3 main columns
    const gap = compact ? 8 : 12;
    const usableW = w - padX * 2 - gap * 2;
    const col1W = Math.round(usableW * 0.30);
    const col2W = Math.round(usableW * 0.36);
    const col3W = usableW - col1W - col2W;

    const col1X = padX;
    const col2X = col1X + col1W + gap;
    const col3X = col2X + col2W + gap;

    const drawPanel = (x: number, y: number, pw: number, ph: number) => {
      p.fillStyle(0x091322, 0.84);
      p.fillRoundedRect(x, y, pw, ph, 12);
      p.lineStyle(1.5, 0x1e3a5f, 0.8);
      p.strokeRoundedRect(x, y, pw, ph, 12);
    };
    drawPanel(col1X, mainTop, col1W, mainH);
    drawPanel(col2X, mainTop, col2W, mainH);
    drawPanel(col3X, mainTop, col3W, mainH);

    // Position Top Header Elements
    const hdrY = 6 + (topH - 6) * 0.5;
    this.recipeTitleText
      .setPosition(padX + 12, hdrY - (compact ? 8 : 10))
      .setFontSize(compact ? 14 : 18);
    this.recipeFormulaText
      .setPosition(padX + 12, hdrY + (compact ? 9 : 11))
      .setFontSize(compact ? 10 : 11);

    this.yieldMainText
      .setPosition(w * (compact ? 0.44 : 0.46), hdrY - (compact ? 7 : 9))
      .setFontSize(compact ? 11 : 16);
    this.yieldFormulaText
      .setPosition(w * (compact ? 0.44 : 0.46), hdrY + (compact ? 9 : 11))
      .setFontSize(compact ? 9 : 11);

    this.timerText
      .setPosition(w * (compact ? 0.67 : 0.72), hdrY)
      .setFontSize(compact ? 14 : 19);

    this.grantsText
      .setPosition(w - padX - (compact ? 146 : 186), hdrY)
      .setFontSize(compact ? 12 : 15);

    const shopW = compact ? 74 : 92;
    const muteW = compact ? 56 : 66;
    const btnH = compact ? 30 : 34;

    this.shopBtn.setPosition(w - padX - muteW - 10 - shopW * 0.5, hdrY);
    this.shopBtnBg.clear();
    this.shopBtnBg.fillStyle(0x0c4a6e, 0.95).fillRoundedRect(-shopW / 2, -btnH / 2, shopW, btnH, 7);
    this.shopBtnBg.lineStyle(1.5, 0x38bdf8, 0.9).strokeRoundedRect(-shopW / 2, -btnH / 2, shopW, btnH, 7);
    this.shopBtnLabel.setFontSize(compact ? 11 : 13);

    this.muteBtn.setPosition(w - padX - muteW * 0.5 - 4, hdrY);
    this.muteBtnBg.clear();
    this.muteBtnBg.fillStyle(0x1e293b, 0.95).fillRoundedRect(-muteW / 2, -btnH / 2, muteW, btnH, 7);
    this.muteBtnBg.lineStyle(1, 0x475569, 0.9).strokeRoundedRect(-muteW / 2, -btnH / 2, muteW, btnH, 7);
    this.muteBtnLabel.setFontSize(compact ? 10 : 12);

    // Bottom status bar texts
    const botY = h - botH * 0.5 - 4;
    this.statusText.setPosition(padX + 12, botY).setFontSize(compact ? 11 : 13);
    this.lossText.setPosition(w - padX - 12, botY).setFontSize(compact ? 10 : 12);

    // Column 1: Twin Glass Reactor Columns
    const colH = mainH * (compact ? 0.78 : 0.80);
    const colScale = Math.min(colH / 512, (col1W * 0.36) / 128);
    const dispW = 128 * colScale;
    const dispH = 512 * colScale;
    const rxCenterY = mainTop + mainH * 0.48;
    const leftX = col1X + col1W * 0.27;
    const rightX = col1X + col1W * 0.73;

    this.reactorLeftImg.setPosition(leftX, rxCenterY).setScale(colScale);
    this.reactorRightImg.setPosition(rightX, rxCenterY).setScale(colScale);

    // Inner glass bounds for liquid rendering
    const innerW = dispW * 0.56;
    const innerH = dispH * 0.78;
    this.leftTube = { x: leftX - innerW * 0.5, y: rxCenterY - innerH * 0.5, w: innerW, h: innerH };
    this.rightTube = { x: rightX - innerW * 0.5, y: rxCenterY - innerH * 0.5, w: innerW, h: innerH };

    this.reactorLeftLabel
      .setText(compact ? 'REACTOR' : 'SYNTHESIS REACTOR')
      .setPosition(leftX, mainTop + mainH - (compact ? 14 : 18))
      .setFontSize(compact ? 10 : 12);
    this.reactorRightLabel
      .setText(compact ? 'COLLECTOR' : 'PRODUCT COLLECTOR')
      .setPosition(rightX, mainTop + mainH - (compact ? 14 : 18))
      .setFontSize(compact ? 10 : 12);

    const valveSize = Math.min(col1W * 0.22, compact ? 42 : 56);
    this.autoValveImg
      .setPosition(col1X + col1W * 0.5, rxCenterY - dispH * 0.04)
      .setScale(valveSize / 256);
    this.autoValveLabel
      .setPosition(col1X + col1W * 0.5, rxCenterY + valveSize * 0.62)
      .setFontSize(compact ? 9 : 10);

    // Column 2: 2x2 Analog Dial Gauges
    const gaugeR = Math.min(col2W * 0.22, mainH * 0.22, compact ? 64 : 88);
    const gx1 = col2X + col2W * 0.27;
    const gx2 = col2X + col2W * 0.73;
    const gy1 = mainTop + mainH * 0.27;
    const gy2 = mainTop + mainH * 0.73;

    this.tempGauge.resize(gx1, gy1, gaugeR);
    this.pressureGauge.resize(gx2, gy1, gaugeR);
    this.yieldGauge.resize(gx1, gy2, gaugeR);
    this.purityGauge.resize(gx2, gy2, gaugeR);

    // Column 3: Process Controls
    const ctrlPad = compact ? 12 : 18;
    const ctrlW = col3W - ctrlPad * 2;
    const ctrlX = col3X + ctrlPad;

    // Temp slider
    const tLabelY = mainTop + mainH * 0.09;
    this.tempSliderLabel.setPosition(ctrlX, tLabelY).setFontSize(compact ? 11 : 13);
    this.tempSliderVal.setPosition(ctrlX + ctrlW, tLabelY).setFontSize(compact ? 12 : 14);
    this.tempSliderRect = { x: ctrlX, y: tLabelY + (compact ? 10 : 14), w: ctrlW, h: compact ? 24 : 30 };

    // Stir slider
    const sLabelY = mainTop + mainH * 0.29;
    this.stirSliderLabel.setPosition(ctrlX, sLabelY).setFontSize(compact ? 11 : 13);
    this.stirSliderVal.setPosition(ctrlX + ctrlW, sLabelY).setFontSize(compact ? 12 : 14);
    this.stirSliderRect = { x: ctrlX, y: sLabelY + (compact ? 10 : 14), w: ctrlW, h: compact ? 24 : 30 };

    // Purification 3 stages
    const pHeaderY = mainTop + mainH * 0.50;
    this.purifHeaderText
      .setPosition(ctrlX, pHeaderY)
      .setFontSize(compact ? 10 : 12)
      .setText(this.isTouchDevice ? 'PURIFICATION STAGES (TAP IN ORDER)' : 'PURIFICATION STAGES (KEYS 1 / 2 / 3)');

    const stGap = 8;
    const stW = (ctrlW - stGap * 2) / 3;
    const stH = compact ? 42 : 52;
    const stY = pHeaderY + (compact ? 30 : 38);
    for (let i = 0; i < 3; i++) {
      const sx = ctrlX + stW * 0.5 + i * (stW + stGap);
      const btn = this.stageBtns[i];
      btn.rect = { x: sx - stW * 0.5, y: stY - stH * 0.5, w: stW, h: stH };
      btn.container.setPosition(sx, stY);
      btn.container.setInteractive(new Phaser.Geom.Rectangle(-stW / 2, -stH / 2, stW, stH), Phaser.Geom.Rectangle.Contains);
      btn.label.setFontSize(compact ? 10 : 12).setPosition(0, -7);
      btn.sub.setFontSize(compact ? 9 : 10).setPosition(0, 9);
    }

    // Backup Cooling Coils Button
    const coolY = mainTop + mainH * 0.83;
    const coolIconSize = compact ? 48 : 66;
    this.coolingBtnContainer.setPosition(col3X + col3W * 0.5, coolY);
    this.coolingBtnImg
      .setPosition(-ctrlW * 0.34, 0)
      .setScale(coolIconSize / 256);
    this.coolingTitleText
      .setPosition(-ctrlW * 0.34 + coolIconSize * 0.62, -9)
      .setFontSize(compact ? 12 : 14);
    this.coolingSubText
      .setPosition(-ctrlW * 0.34 + coolIconSize * 0.62, 10)
      .setFontSize(compact ? 10 : 12);

    // Rebuild overlays if currently visible so they stay centered on resize
    if (this.titleOverlay.visible) {
      this.buildTitleOverlay();
    }
    if (this.summaryOverlay.visible) {
      this.buildSummaryOverlay(this.sim.getSnapshot());
    }
    if (this.shopOverlay.visible) {
      this.buildShopOverlay();
    }
  }
}
