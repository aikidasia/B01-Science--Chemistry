import Phaser from 'phaser';
import { AudioEngine } from '../audio';
import { CHAMBER_BOUNDS, CHAMBERS, WORLD_H, WORLD_W } from '../chambers';
import { ParticleSimulation, tempToColor, tempToKelvin } from '../physics';
import { loadSaveData, persistSaveData } from '../platform';
import { GameHandleState, GameScreen, SaveData, Vec2 } from '../types';

interface SliderRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export class GameScene extends Phaser.Scene {
  private audio = new AudioEngine();
  private sim!: ParticleSimulation;
  private saveData: SaveData = { highestChamber: 0, bestScore: 0, muted: false };

  private screen: GameScreen = 'title';
  private currentChamberIdx = 0;
  private score = 0;
  private isPaused = false;
  private clearOverlayShown = false;

  // World display objects (scaled & centered inside viewport)
  private worldContainer!: Phaser.GameObjects.Container;
  private bgSprite!: Phaser.GameObjects.Image;
  private worldBackGfx!: Phaser.GameObjects.Graphics;
  private ventSprites: Phaser.GameObjects.Image[] = [];
  private worldLabels: Phaser.GameObjects.Text[] = [];
  private exitSprite!: Phaser.GameObjects.Image;
  private worldMidGfx!: Phaser.GameObjects.Graphics;
  private droneSprite!: Phaser.GameObjects.Image;
  private worldTopGfx!: Phaser.GameObjects.Graphics;
  private worldScale = 1;
  private worldOffsetX = 0;
  private worldOffsetY = 0;

  // Screen-space HUD display objects (scrollFactor 0)
  private hudGfx!: Phaser.GameObjects.Graphics;
  private topChamberText!: Phaser.GameObjects.Text;
  private topTempText!: Phaser.GameObjects.Text;
  private topPhaseText!: Phaser.GameObjects.Text;
  private topPressureText!: Phaser.GameObjects.Text;
  private topSwarmText!: Phaser.GameObjects.Text;
  private objectiveText!: Phaser.GameObjects.Text;
  private hintBannerText!: Phaser.GameObjects.Text;

  private tempSliderLabel!: Phaser.GameObjects.Text;
  private tempSliderVal!: Phaser.GameObjects.Text;
  private pistonSliderLabel!: Phaser.GameObjects.Text;
  private pistonSliderVal!: Phaser.GameObjects.Text;

  private resetBtnRect: SliderRect = { x: 0, y: 0, w: 68, h: 32 };
  private muteBtnRect: SliderRect = { x: 0, y: 0, w: 68, h: 32 };
  private resetBtnText!: Phaser.GameObjects.Text;
  private muteBtnText!: Phaser.GameObjects.Text;

  private tempSliderRect: SliderRect = { x: 0, y: 0, w: 260, h: 44 };
  private pistonSliderRect: SliderRect = { x: 0, y: 0, w: 260, h: 44 };

  // Overlays (Title, Chamber Clear, Victory)
  private overlayContainer!: Phaser.GameObjects.Container;
  private overlayBgGfx!: Phaser.GameObjects.Graphics;
  private overlayTitle!: Phaser.GameObjects.Text;
  private overlaySub!: Phaser.GameObjects.Text;
  private overlayBody!: Phaser.GameObjects.Text;
  private overlayCtaText!: Phaser.GameObjects.Text;
  private overlayCtaRect: SliderRect = { x: 0, y: 0, w: 240, h: 52 };

  // Input state
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: {
    w: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    q: Phaser.Input.Keyboard.Key;
    e: Phaser.Input.Keyboard.Key;
    z: Phaser.Input.Keyboard.Key;
    c: Phaser.Input.Keyboard.Key;
    r: Phaser.Input.Keyboard.Key;
    m: Phaser.Input.Keyboard.Key;
    enter: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
  };
  private activeDrag: 'none' | 'temp' | 'piston' | 'drone' = 'none';
  private pointerWorldTarget: Vec2 | null = null;
  private isCoarsePointer = false;

  private resizeHandler?: () => void;

  constructor() {
    super({ key: 'GameScene' });
  }

  public preload(): void {
    this.load.image('chamber_floor', 'assets/backgrounds/chamber_floor.png');
    this.load.image('nano_drone', 'assets/sprites/nano_drone.png');
    this.load.image('thermal_vent', 'assets/sprites/thermal_vent.png');
    this.load.image('exit_prism', 'assets/sprites/exit_prism.png');
  }

  public create(): void {
    // Reset singleton scene state cleanly on restart
    this.screen = 'title';
    this.currentChamberIdx = 0;
    this.score = 0;
    this.isPaused = false;
    this.clearOverlayShown = false;
    this.activeDrag = 'none';
    this.pointerWorldTarget = null;
    this.ventSprites = [];
    this.worldLabels = [];

    this.isCoarsePointer = window.matchMedia?.('(pointer: coarse)')?.matches ?? false;

    this.sim = new ParticleSimulation({
      onCollide: (intensity) => {
        this.audio.play('collide', 0.14 + intensity * 0.18, 0.85 + Math.random() * 0.4, 55);
      },
      onFreezeLock: () => {
        this.audio.play('freeze_lock', 0.45, 1.0, 220);
      },
      onGateHit: (prog) => {
        this.audio.play('gate_hit', 0.32, 0.85 + prog * 0.5, 65);
      },
      onGateBreak: () => {
        this.audio.play('gate_break', 0.65, 1.0, 150);
        this.cameras.main.shake(220, 0.008);
        navigator.vibrate?.(25);
      },
      onVentWarn: () => {
        this.audio.play('vent_warn', 0.35, 1.0, 300);
      },
      onVentBurst: () => {
        this.audio.play('vent_burst', 0.55, 1.0, 200);
        this.cameras.main.shake(140, 0.004);
      },
      onSwitchLock: () => {
        this.audio.play('switch_lock', 0.55, 1.0, 150);
        navigator.vibrate?.(18);
      },
      onChamberClear: () => {
        this.audio.play('rainbow_exit', 0.72, 1.0, 200);
        const timeBonus = Math.max(100, Math.round(600 - this.sim.chamberTime * 10));
        this.score += 500 + timeBonus;
        this.saveData.highestChamber = Math.max(this.saveData.highestChamber, this.currentChamberIdx + 1);
        this.saveData.bestScore = Math.max(this.saveData.bestScore, this.score);
        void persistSaveData(this.saveData);
      },
    });

    // Hydrate saved state asynchronously without blocking boot
    void loadSaveData().then((loaded) => {
      this.saveData = loaded;
      this.audio.setMuted(loaded.muted);
      this.updateMuteLabel();
    });

    // Build World Container
    this.worldContainer = this.add.container(0, 0);
    this.bgSprite = this.add.image(WORLD_W / 2, WORLD_H / 2, 'chamber_floor');
    this.bgSprite.setDisplaySize(WORLD_W, WORLD_H);
    this.worldBackGfx = this.add.graphics();
    this.worldMidGfx = this.add.graphics();
    this.exitSprite = this.add.image(960, 324, 'exit_prism');
    this.exitSprite.setScale(0.46);
    this.droneSprite = this.add.image(380, 324, 'nano_drone');
    this.droneSprite.setScale(0.24);
    this.worldTopGfx = this.add.graphics();

    this.worldContainer.add([
      this.bgSprite,
      this.worldBackGfx,
      this.exitSprite,
      this.worldMidGfx,
      this.droneSprite,
      this.worldTopGfx,
    ]);

    this.syncChamberSprites();

    // Build HUD
    this.hudGfx = this.add.graphics().setScrollFactor(0).setDepth(50);
    const font = 'ChakraPetch, monospace';

    this.topChamberText = this.add.text(0, 0, '', {
      fontFamily: font, fontSize: '15px', fontStyle: 'bold', color: '#e6f7ff',
    }).setScrollFactor(0).setDepth(55);

    this.topTempText = this.add.text(0, 0, '', {
      fontFamily: font, fontSize: '15px', fontStyle: 'bold', color: '#ffb833',
    }).setScrollFactor(0).setDepth(55);

    this.topPhaseText = this.add.text(0, 0, '', {
      fontFamily: font, fontSize: '15px', fontStyle: 'bold', color: '#38e8ff',
    }).setScrollFactor(0).setDepth(55);

    this.topPressureText = this.add.text(0, 0, '', {
      fontFamily: font, fontSize: '15px', fontStyle: 'bold', color: '#9cd8ff',
    }).setScrollFactor(0).setDepth(55);

    this.topSwarmText = this.add.text(0, 0, '', {
      fontFamily: font, fontSize: '15px', fontStyle: 'bold', color: '#70ffbb',
    }).setScrollFactor(0).setDepth(55);

    this.resetBtnText = this.add.text(0, 0, 'RESET', {
      fontFamily: font, fontSize: '13px', fontStyle: 'bold', color: '#cceeff',
    }).setOrigin(0.5).setScrollFactor(0).setDepth(56);

    this.muteBtnText = this.add.text(0, 0, 'SFX ON', {
      fontFamily: font, fontSize: '13px', fontStyle: 'bold', color: '#cceeff',
    }).setOrigin(0.5).setScrollFactor(0).setDepth(56);

    this.objectiveText = this.add.text(0, 0, '', {
      fontFamily: font, fontSize: '13px', fontStyle: 'bold', color: '#9ed6f5',
      stroke: '#040a12', strokeThickness: 3,
    }).setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(55);

    this.hintBannerText = this.add.text(0, 0, '', {
      fontFamily: font, fontSize: '15px', fontStyle: 'bold', color: '#ffffff',
      backgroundColor: '#0c1c30cc', padding: { x: 12, y: 5 },
    }).setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(58).setVisible(false);

    this.tempSliderLabel = this.add.text(0, 0, '', {
      fontFamily: font, fontSize: '13px', fontStyle: 'bold', color: '#d4f1ff',
    }).setScrollFactor(0).setDepth(55);

    this.tempSliderVal = this.add.text(0, 0, '', {
      fontFamily: font, fontSize: '14px', fontStyle: 'bold', color: '#ffb833',
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(55);

    this.pistonSliderLabel = this.add.text(0, 0, '', {
      fontFamily: font, fontSize: '13px', fontStyle: 'bold', color: '#d4f1ff',
    }).setScrollFactor(0).setDepth(55);

    this.pistonSliderVal = this.add.text(0, 0, '', {
      fontFamily: font, fontSize: '14px', fontStyle: 'bold', color: '#38e8ff',
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(55);

    // Build Overlay Container (Title / Chamber Clear / Victory)
    this.overlayContainer = this.add.container(0, 0).setDepth(100);
    this.overlayBgGfx = this.add.graphics().setScrollFactor(0);
    this.overlayTitle = this.add.text(0, 0, '', {
      fontFamily: font, fontSize: '42px', fontStyle: 'bold', color: '#ffffff',
      stroke: '#061322', strokeThickness: 6, align: 'center',
    }).setOrigin(0.5).setScrollFactor(0);
    this.overlaySub = this.add.text(0, 0, '', {
      fontFamily: font, fontSize: '16px', fontStyle: 'bold', color: '#38e8ff', align: 'center',
    }).setOrigin(0.5).setScrollFactor(0);
    this.overlayBody = this.add.text(0, 0, '', {
      fontFamily: font, fontSize: '15px', color: '#cde7f8', align: 'center', lineSpacing: 6,
    }).setOrigin(0.5).setScrollFactor(0);
    this.overlayCtaText = this.add.text(0, 0, '', {
      fontFamily: font, fontSize: '19px', fontStyle: 'bold', color: '#05111e',
    }).setOrigin(0.5).setScrollFactor(0);

    this.overlayContainer.add([
      this.overlayBgGfx,
      this.overlayTitle,
      this.overlaySub,
      this.overlayBody,
      this.overlayCtaText,
    ]);
    this.overlayContainer.setScrollFactor(0, 0, true);

    // Setup Keyboard & Pointer Input
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keys = {
        w: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        a: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        s: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        d: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        q: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Q),
        e: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E),
        z: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Z),
        c: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.C),
        r: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R),
        m: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.M),
        enter: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER),
        space: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      };

      this.keys.r.on('down', () => {
        if (this.screen === 'playing') {
          this.audio.unlock();
          this.audio.play('ui_click', 0.45);
          this.loadChamber(this.currentChamberIdx);
        }
      });
      this.keys.m.on('down', () => {
        this.audio.unlock();
        this.toggleMute();
      });
      const triggerCta = () => {
        if (this.screen === 'title' || this.screen === 'chamber_clear' || this.screen === 'victory') {
          this.handleOverlayAction();
        }
      };
      this.keys.enter.on('down', triggerCta);
      this.keys.space.on('down', triggerCta);
    }

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.audio.unlock();
      if (pointer.wasTouch) {
        this.isCoarsePointer = true;
      }

      if (this.screen !== 'playing') {
        this.handleOverlayAction();
        return;
      }

      // Check top HUD buttons
      if (this.hitRect(pointer.x, pointer.y, this.resetBtnRect)) {
        this.audio.play('ui_click', 0.45);
        this.loadChamber(this.currentChamberIdx);
        return;
      }
      if (this.hitRect(pointer.x, pointer.y, this.muteBtnRect)) {
        this.toggleMute();
        return;
      }

      // Check bottom sliders
      if (this.hitRect(pointer.x, pointer.y, this.tempSliderRect)) {
        this.activeDrag = 'temp';
        this.updateSliderFromPointer(pointer.x, this.tempSliderRect, 'temp');
        return;
      }
      if (this.hitRect(pointer.x, pointer.y, this.pistonSliderRect)) {
        this.activeDrag = 'piston';
        this.updateSliderFromPointer(pointer.x, this.pistonSliderRect, 'piston');
        return;
      }

      // Otherwise steer Nano-Drone inside the chamber
      this.activeDrag = 'drone';
      this.pointerWorldTarget = this.screenToWorld(pointer.x, pointer.y);
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!pointer.isDown) return;
      if (this.activeDrag === 'temp') {
        this.updateSliderFromPointer(pointer.x, this.tempSliderRect, 'temp');
      } else if (this.activeDrag === 'piston') {
        this.updateSliderFromPointer(pointer.x, this.pistonSliderRect, 'piston');
      } else if (this.activeDrag === 'drone' && this.screen === 'playing') {
        this.pointerWorldTarget = this.screenToWorld(pointer.x, pointer.y);
      }
    });

    this.input.on('pointerup', () => {
      this.activeDrag = 'none';
      this.pointerWorldTarget = null;
    });

    // Responsive Layout Hook
    this.resizeHandler = () => this.layout();
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    this.layout();
    this.refreshOverlay();
    this.registerWindowHandle();
  }

  private registerWindowHandle(): void {
    window.game = {
      state: this.buildStateSnapshot(),
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.sim.step(dt, { x: 0, y: 0 }, null, this.screen === 'playing');
        }
        this.syncWindowState();
      },
      pause: () => {
        this.isPaused = true;
      },
      resume: () => {
        this.isPaused = false;
      },
      setTemperature: (v: number) => {
        this.sim.setTemperature(v);
        this.syncWindowState();
      },
      setPiston: (v: number) => {
        this.sim.setPiston(v);
        this.syncWindowState();
      },
      loadChamber: (idx: number) => {
        this.loadChamber(idx);
        this.syncWindowState();
      },
      startGame: () => {
        if (this.screen !== 'playing') {
          this.handleOverlayAction();
        }
      },
    };
  }

  private buildStateSnapshot(): GameHandleState {
    return {
      screen: this.screen,
      score: this.score,
      lives: 1,
      chamber: this.currentChamberIdx + 1,
      totalChambers: CHAMBERS.length,
      temperature: Math.round(this.sim.temperature),
      kelvin: tempToKelvin(this.sim.temperature),
      piston: Math.round(this.sim.piston),
      volumePercent: this.sim.getVolumePercent(),
      pressureKpa: Math.round(this.sim.pressureKpa),
      phase: this.sim.phase,
      captured: this.sim.exit.capturedCount,
      targetCapture: this.sim.exit.targetCount,
      player: { x: Math.round(this.sim.drone.x), y: Math.round(this.sim.drone.y) },
    };
  }

  private syncWindowState(): void {
    if (window.game) {
      window.game.state = this.buildStateSnapshot();
    }
  }

  private toggleMute(): void {
    const muted = this.audio.toggleMute();
    this.saveData.muted = muted;
    void persistSaveData(this.saveData);
    this.updateMuteLabel();
  }

  private updateMuteLabel(): void {
    if (this.muteBtnText) {
      this.muteBtnText.setText(this.audio.isMuted() ? 'SFX OFF' : 'SFX ON');
    }
  }

  private loadChamber(index: number): void {
    this.currentChamberIdx = ((index % CHAMBERS.length) + CHAMBERS.length) % CHAMBERS.length;
    this.sim.loadChamber(this.currentChamberIdx);
    this.clearOverlayShown = false;
    this.syncChamberSprites();
  }

  private syncChamberSprites(): void {
    for (const spr of this.ventSprites) {
      spr.destroy();
    }
    this.ventSprites = [];
    for (const lbl of this.worldLabels) {
      lbl.destroy();
    }
    this.worldLabels = [];

    const labelStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'ChakraPetch, monospace',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#5ca9cc',
      align: 'center',
    };

    for (const c of this.sim.chasms) {
      const lbl = this.add.text(c.x + c.w / 2, c.y + c.h - 18, 'VOID CHASM · SOLID LATTICE ONLY', {
        ...labelStyle,
        color: '#46c6e8',
      }).setOrigin(0.5);
      this.worldContainer.addAt(lbl, 2);
      this.worldLabels.push(lbl);
    }

    for (const sw of this.sim.switches) {
      const lbl = this.add.text(sw.x, sw.y + sw.radius + 16, 'SOLID SWITCH', {
        ...labelStyle,
        color: '#38e8ff',
      }).setOrigin(0.5);
      this.worldContainer.addAt(lbl, 2);
      this.worldLabels.push(lbl);
    }

    const exitLbl = this.add.text(this.sim.exit.x, this.sim.exit.y + this.sim.exit.radius + 20, 'OPTICAL PRISM', {
      ...labelStyle,
      color: '#a3b8ff',
    }).setOrigin(0.5);
    this.worldContainer.addAt(exitLbl, 2);
    this.worldLabels.push(exitLbl);

    for (const vent of this.sim.vents) {
      const spr = this.add.image(vent.x, vent.y, 'thermal_vent');
      spr.setScale((vent.radius * 2.15) / 256);
      this.worldContainer.addAt(spr, 2);
      this.ventSprites.push(spr);
    }
    this.exitSprite.setPosition(this.sim.exit.x, this.sim.exit.y);
    this.droneSprite.setPosition(this.sim.drone.x, this.sim.drone.y);
  }

  private handleOverlayAction(): void {
    this.audio.unlock();
    this.audio.play('ui_click', 0.55);

    if (this.screen === 'title') {
      this.screen = 'playing';
      this.score = 0;
      this.loadChamber(0);
    } else if (this.screen === 'chamber_clear') {
      this.screen = 'playing';
      this.loadChamber(this.currentChamberIdx + 1);
    } else if (this.screen === 'victory') {
      this.screen = 'playing';
      this.score = 0;
      this.loadChamber(0);
    }
    this.refreshOverlay();
    this.syncWindowState();
  }

  private hitRect(px: number, py: number, r: SliderRect): boolean {
    return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
  }

  private screenToWorld(sx: number, sy: number): Vec2 {
    return {
      x: (sx - this.worldOffsetX) / this.worldScale,
      y: (sy - this.worldOffsetY) / this.worldScale,
    };
  }

  private updateSliderFromPointer(px: number, rect: SliderRect, which: 'temp' | 'piston'): void {
    const pad = 16;
    const norm = Math.max(0, Math.min(1, (px - (rect.x + pad)) / Math.max(1, rect.w - pad * 2)));
    if (which === 'temp') {
      this.sim.setTemperature(norm * 100);
    } else {
      this.sim.setPiston(norm * 100);
    }
  }

  private layout(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 480 || w < 720;

    const topBarH = compact ? 44 : 52;
    const bottomBarH = compact ? 66 : 78;
    const availW = Math.max(200, w - 16);
    const availH = Math.max(160, h - topBarH - bottomBarH - 8);

    this.worldScale = Math.min(availW / WORLD_W, availH / WORLD_H);
    this.worldOffsetX = (w - WORLD_W * this.worldScale) * 0.5;
    this.worldOffsetY = topBarH + (availH - WORLD_H * this.worldScale) * 0.5 + 4;

    this.worldContainer.setPosition(this.worldOffsetX, this.worldOffsetY);
    this.worldContainer.setScale(this.worldScale);

    // Top HUD Telemetry Positions (leaving top-left safe margin on compact screens)
    const leftSafe = compact ? 58 : 18;
    const topY = topBarH * 0.5;
    const fontSize = compact ? '13px' : '15px';

    for (const txt of [
      this.topChamberText,
      this.topTempText,
      this.topPhaseText,
      this.topPressureText,
      this.topSwarmText,
    ]) {
      txt.setFontSize(fontSize);
      txt.setOrigin(0, 0.5);
    }

    const btnW = compact ? 58 : 68;
    const btnH = compact ? 30 : 32;
    this.muteBtnRect = { x: w - 14 - btnW, y: topY - btnH / 2, w: btnW, h: btnH };
    this.resetBtnRect = { x: this.muteBtnRect.x - 8 - btnW, y: topY - btnH / 2, w: btnW, h: btnH };
    this.resetBtnText.setPosition(this.resetBtnRect.x + btnW / 2, topY);
    this.muteBtnText.setPosition(this.muteBtnRect.x + btnW / 2, topY);

    const usableTopW = Math.max(280, this.resetBtnRect.x - leftSafe - 12);
    const colW = usableTopW / 5;
    this.topChamberText.setPosition(leftSafe, topY);
    this.topTempText.setPosition(leftSafe + colW * 1.0, topY);
    this.topPhaseText.setPosition(leftSafe + colW * 2.0, topY);
    this.topPressureText.setPosition(leftSafe + colW * 3.05, topY);
    this.topSwarmText.setPosition(leftSafe + colW * 4.1, topY);

    // Objective & dynamic hint banner inside top of chamber view
    this.objectiveText.setPosition(w / 2, topBarH + (compact ? 11 : 14));
    this.objectiveText.setFontSize(compact ? '11px' : '13px');
    this.hintBannerText.setPosition(w / 2, topBarH + (compact ? 36 : 44));

    // Bottom Control Dock: Temperature Slider (left) + Piston Volume Slider (right)
    const dockPad = compact ? 16 : 36;
    const gap = compact ? 18 : 40;
    const sliderW = Math.min(420, Math.max(180, (w - dockPad * 2 - gap) / 2));
    const totalDockW = sliderW * 2 + gap;
    const dockStartX = (w - totalDockW) / 2;
    const sliderH = compact ? 44 : 46;
    const sliderY = h - bottomBarH + (compact ? 16 : 22);

    this.tempSliderRect = { x: dockStartX, y: sliderY, w: sliderW, h: sliderH };
    this.pistonSliderRect = { x: dockStartX + sliderW + gap, y: sliderY, w: sliderW, h: sliderH };

    this.tempSliderLabel.setPosition(this.tempSliderRect.x + 8, this.tempSliderRect.y - (compact ? 14 : 16));
    this.tempSliderVal.setPosition(this.tempSliderRect.x + sliderW - 8, this.tempSliderRect.y - (compact ? 14 : 16));
    this.pistonSliderLabel.setPosition(this.pistonSliderRect.x + 8, this.pistonSliderRect.y - (compact ? 14 : 16));
    this.pistonSliderVal.setPosition(this.pistonSliderRect.x + sliderW - 8, this.pistonSliderRect.y - (compact ? 14 : 16));

    this.refreshOverlay();
  }

  private refreshOverlay(): void {
    const visible = this.screen !== 'playing';
    this.overlayContainer.setVisible(visible);
    if (!visible) return;

    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 480 || w < 720;

    const panelW = Math.min(w - 36, compact ? 580 : 640);
    const panelH = Math.min(h - 32, compact ? 296 : 350);
    const px = (w - panelW) / 2;
    const py = (h - panelH) / 2;

    this.overlayBody.setWordWrapWidth(panelW - 48, true);

    this.overlayBgGfx.clear();
    // Soft darkened glass vignette over live animated chamber
    this.overlayBgGfx.fillStyle(0x050b14, 0.62);
    this.overlayBgGfx.fillRect(0, 0, w, h);

    // Sleek laboratory frame card
    this.overlayBgGfx.fillStyle(0x091423, 0.92);
    this.overlayBgGfx.fillRoundedRect(px, py, panelW, panelH, 16);
    this.overlayBgGfx.lineStyle(2, 0x38e8ff, 0.8);
    this.overlayBgGfx.strokeRoundedRect(px, py, panelW, panelH, 16);
    this.overlayBgGfx.lineStyle(1, 0xff4088, 0.35);
    this.overlayBgGfx.strokeRoundedRect(px + 5, py + 5, panelW - 10, panelH - 10, 12);

    // CTA Button
    const ctaW = compact ? 220 : 260;
    const ctaH = compact ? 44 : 50;
    this.overlayCtaRect = {
      x: w / 2 - ctaW / 2,
      y: py + panelH - ctaH - (compact ? 18 : 24),
      w: ctaW,
      h: ctaH,
    };

    const ctaColor = this.screen === 'victory' ? 0x38ff8c : 0x38e8ff;
    this.overlayBgGfx.fillStyle(ctaColor, 1);
    this.overlayBgGfx.fillRoundedRect(
      this.overlayCtaRect.x,
      this.overlayCtaRect.y,
      this.overlayCtaRect.w,
      this.overlayCtaRect.h,
      10
    );

    this.overlayTitle.setFontSize(compact ? '28px' : '38px');
    this.overlaySub.setFontSize(compact ? '13px' : '15px');
    this.overlayBody.setFontSize(compact ? '13px' : '15px');
    this.overlayCtaText.setFontSize(compact ? '16px' : '18px');

    this.overlayTitle.setPosition(w / 2, py + (compact ? 48 : 64));
    this.overlaySub.setPosition(w / 2, py + (compact ? 82 : 104));
    this.overlayBody.setPosition(w / 2, py + (compact ? 148 : 182));
    this.overlayCtaText.setPosition(w / 2, this.overlayCtaRect.y + ctaH / 2);

    if (this.screen === 'title') {
      const ctrlText = this.isCoarsePointer
        ? 'Drag inside chamber to steer Nano-Drone · Slide Heat & Piston below'
        : 'WASD / Arrows or Drag to steer Drone · Q/E Heat · Z/C Piston';
      this.overlayTitle.setText('THERMAL PARTICLE BOUNCE');
      this.overlaySub.setText('PARTICLE MOTION & THERMAL ENERGY SANDBOX');
      this.overlayBody.setText(
        `Guide the atomic swarm to the Optical Exit Prism.\n` +
        `COOL (Solid) locks a crystalline lattice bridge across chasms.\n` +
        `HEAT (Gas) + COMPRESS shatters kinetic pressure gates.\n` +
        ctrlText
      );
      this.overlayCtaText.setText('START EXPERIMENT');
    } else if (this.screen === 'chamber_clear') {
      this.overlayTitle.setText('PRISM REFRACTION COMPLETE');
      this.overlaySub.setText(`${this.sim.config.name} CLEARED`);
      this.overlayBody.setText(
        `Swarm converted to spectral light in ${this.sim.chamberTime.toFixed(1)}s.\n` +
        `Chamber Score: ${this.score}\n` +
        `Prepare for ${CHAMBERS[this.currentChamberIdx + 1].name}`
      );
      this.overlayCtaText.setText('NEXT CHAMBER');
    } else {
      this.overlayTitle.setText('EXPERIMENT COMPLETE');
      this.overlaySub.setText('ALL 4 REACTION CHAMBERS MASTERED');
      this.overlayBody.setText(
        `Final Score: ${this.score}   ·   Best Score: ${this.saveData.bestScore}\n` +
        `You harnessed Solid Lattices, Liquid Flow, Gas Pressure,\n` +
        `and Optical Prism Refraction across every chamber!`
      );
      this.overlayCtaText.setText('PLAY AGAIN');
    }
  }

  public update(_time: number, delta: number): void {
    if (this.isPaused) return;
    const dt = Math.min(delta / 1000, 0.033);

    // Collect directional input (Keyboard + Hardware Gamepad)
    const inputDir: Vec2 = { x: 0, y: 0 };
    if (this.screen === 'playing') {
      if (this.cursors?.left.isDown || this.keys?.a.isDown) inputDir.x -= 1;
      if (this.cursors?.right.isDown || this.keys?.d.isDown) inputDir.x += 1;
      if (this.cursors?.up.isDown || this.keys?.w.isDown) inputDir.y -= 1;
      if (this.cursors?.down.isDown || this.keys?.s.isDown) inputDir.y += 1;

      // Keyboard Thermal & Piston shortcuts
      const tempRate = 62;
      const pistonRate = 65;
      if (this.keys?.q.isDown) this.sim.setTemperature(this.sim.temperature - tempRate * dt);
      if (this.keys?.e.isDown) this.sim.setTemperature(this.sim.temperature + tempRate * dt);
      if (this.keys?.z.isDown) this.sim.setPiston(this.sim.piston - pistonRate * dt);
      if (this.keys?.c.isDown) this.sim.setPiston(this.sim.piston + pistonRate * dt);

      // Hardware Gamepad support
      const pads = navigator.getGamepads?.();
      if (pads) {
        for (const pad of pads) {
          if (!pad) continue;
          if (Math.abs(pad.axes[0] ?? 0) > 0.15) inputDir.x += pad.axes[0];
          if (Math.abs(pad.axes[1] ?? 0) > 0.15) inputDir.y += pad.axes[1];
          // L1/R1 or LT/RT for temperature & piston
          if (pad.buttons[4]?.pressed) this.sim.setTemperature(this.sim.temperature - tempRate * dt);
          if (pad.buttons[5]?.pressed) this.sim.setTemperature(this.sim.temperature + tempRate * dt);
          if (pad.buttons[6]?.pressed) this.sim.setPiston(this.sim.piston - pistonRate * dt);
          if (pad.buttons[7]?.pressed) this.sim.setPiston(this.sim.piston + pistonRate * dt);
          break;
        }
      }
    }

    // Step Physics Simulation
    this.sim.step(dt, inputDir, this.pointerWorldTarget, this.screen === 'playing');
    this.audio.updateThermalHum(this.sim.temperature, this.screen === 'playing');

    // Check rainbow cascade finish -> advance overlay
    if (this.screen === 'playing' && this.sim.clearTriggered && !this.clearOverlayShown && this.sim.clearTimer >= 1.55) {
      this.clearOverlayShown = true;
      if (this.currentChamberIdx + 1 < CHAMBERS.length) {
        this.screen = 'chamber_clear';
      } else {
        this.screen = 'victory';
      }
      this.refreshOverlay();
    }

    // Sync Sprites & Render Layers
    this.droneSprite.setPosition(this.sim.drone.x, this.sim.drone.y);
    this.droneSprite.setRotation(this.sim.droneAngle);
    this.exitSprite.setRotation(-this.sim.elapsed * 0.55);

    this.renderWorld();
    this.renderHud();
    this.syncWindowState();
  }

  private renderWorld(): void {
    const back = this.worldBackGfx;
    const mid = this.worldMidGfx;
    const top = this.worldTopGfx;
    back.clear();
    mid.clear();
    top.clear();

    // 1. Void Chasms (deep abyssal zone with crystalline rim)
    for (const c of this.sim.chasms) {
      back.fillStyle(0x02060c, 0.88);
      back.fillRoundedRect(c.x, c.y, c.w, c.h, 8);

      // Abyssal diagonal hazard stripes
      back.lineStyle(1, 0x1a4866, 0.4);
      for (let sx = c.x + 16; sx < c.x + c.w; sx += 22) {
        back.lineBetween(sx, c.y + 4, sx, c.y + c.h - 4);
      }
      for (let sy = c.y + 16; sy < c.y + c.h; sy += 22) {
        back.lineBetween(c.x + 4, sy, c.x + c.w - 4, sy);
      }

      const rimColor = c.repelFlash > 0.1 ? 0xff4088 : 0x28e5ff;
      back.lineStyle(2.5, rimColor, 0.55 + c.repelFlash * 0.45);
      back.strokeRoundedRect(c.x, c.y, c.w, c.h, 8);
    }

    // 2. Lattice Resonance Switches
    for (const sw of this.sim.switches) {
      const col = sw.locked ? 0x38ff8c : 0x38e8ff;
      back.fillStyle(col, sw.locked ? 0.22 : 0.1);
      back.fillCircle(sw.x, sw.y, sw.radius);
      back.lineStyle(2, col, 0.75);
      back.strokeCircle(sw.x, sw.y, sw.radius);

      // Charge progress arc
      if (sw.charge > 0.01) {
        back.lineStyle(5, col, 0.95);
        back.beginPath();
        back.arc(sw.x, sw.y, sw.radius + 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * sw.charge);
        back.strokePath();
      }
    }

    // 3. Thermal Vent Telegraphs & Plasma Bursts
    for (const v of this.sim.vents) {
      if (v.state === 'warning') {
        const pulse = 0.5 + 0.5 * Math.sin(this.sim.elapsed * 22);
        back.lineStyle(2.5, 0xff7b29, 0.35 + pulse * 0.55);
        back.strokeCircle(v.x, v.y, v.radius + (v.blastRadius - v.radius) * v.stateProgress);
        back.fillStyle(0xff5a26, 0.14 * pulse);
        back.fillCircle(v.x, v.y, v.blastRadius * 0.85);
      } else if (v.state === 'burst') {
        const fade = 1 - v.stateProgress;
        back.fillStyle(0xff4a1c, 0.32 * fade);
        back.fillCircle(v.x, v.y, v.blastRadius * (0.45 + 0.65 * v.stateProgress));
        back.lineStyle(4, 0xffd13b, 0.9 * fade);
        back.strokeCircle(v.x, v.y, v.blastRadius * (0.35 + 0.75 * v.stateProgress));
      }
    }

    // 4. Chamber Interior Walls (sleek glass-slate baffles)
    for (const w of this.sim.walls) {
      mid.fillStyle(0x13263d, 0.94);
      mid.fillRoundedRect(w.x, w.y, w.w, w.h, 5);
      mid.lineStyle(2, 0x3b8cb8, 0.85);
      mid.strokeRoundedRect(w.x, w.y, w.w, w.h, 5);
    }

    // 5. Kinetic Pressure Gates
    for (const g of this.sim.gates) {
      if (g.broken) continue;
      const pct = g.energy / g.maxEnergy;
      const gateCol = g.hitFlash > 0.1 ? 0xffffff : pct > 0.5 ? 0xff4088 : 0xff8c2b;
      mid.fillStyle(gateCol, 0.28 + pct * 0.35);
      mid.fillRoundedRect(g.x, g.y, g.w, g.h, 5);
      mid.lineStyle(2.5, gateCol, 0.95);
      mid.strokeRoundedRect(g.x, g.y, g.w, g.h, 5);

      // Internal kinetic energy charge bar
      const fillH = (g.h - 8) * pct;
      if (fillH > 1) {
        mid.fillStyle(0xffd13b, 0.9);
        mid.fillRoundedRect(g.x + 4, g.y + g.h - 4 - fillH, g.w - 8, fillH, 3);
      }
    }

    // 6. Laser Locks (linked to Lattice Switches)
    for (const l of this.sim.lasers) {
      if (l.open) continue;
      const flicker = 0.75 + 0.25 * Math.sin(this.sim.elapsed * 18);
      mid.fillStyle(0x38e8ff, 0.22 * flicker);
      mid.fillRect(l.x, l.y, l.w, l.h);
      mid.lineStyle(3, 0x38e8ff, 0.9 * flicker);
      mid.lineBetween(l.x + l.w / 2, l.y, l.x + l.w / 2, l.y + l.h);
    }

    // 7. Movable Hydraulic Piston Wall (left side)
    const px = this.sim.pistonX;
    if (px > CHAMBER_BOUNDS.left + 1) {
      mid.fillStyle(0x0c1b2e, 0.82);
      mid.fillRect(CHAMBER_BOUNDS.left, CHAMBER_BOUNDS.top, px - CHAMBER_BOUNDS.left, CHAMBER_BOUNDS.bottom - CHAMBER_BOUNDS.top);
      // Hydraulic struts
      mid.lineStyle(6, 0x1e3c5c, 0.9);
      mid.lineBetween(CHAMBER_BOUNDS.left, 200, px - 8, 200);
      mid.lineBetween(CHAMBER_BOUNDS.left, 448, px - 8, 448);
      mid.lineStyle(2, 0x38e8ff, 0.5);
      mid.lineBetween(CHAMBER_BOUNDS.left, 200, px - 8, 200);
      mid.lineBetween(CHAMBER_BOUNDS.left, 448, px - 8, 448);
    }
    // Glowing piston compression face
    const pGlow = this.sim.piston > 5 ? 0x38e8ff : 0x2c6f94;
    mid.fillStyle(0x16324f, 0.96);
    mid.fillRoundedRect(px - 14, CHAMBER_BOUNDS.top, 14, CHAMBER_BOUNDS.bottom - CHAMBER_BOUNDS.top, 4);
    mid.lineStyle(3, pGlow, 0.95);
    mid.lineBetween(px, CHAMBER_BOUNDS.top + 2, px, CHAMBER_BOUNDS.bottom - 2);

    // 8. Optical Exit Prism Ring & Capture Progress
    const ex = this.sim.exit;
    const capRatio = Math.min(1, ex.capturedCount / ex.targetCount);
    mid.lineStyle(3, 0x5c7cff, 0.45);
    mid.strokeCircle(ex.x, ex.y, ex.radius + 6);
    if (capRatio > 0) {
      mid.lineStyle(5, 0x38ff8c, 0.95);
      mid.beginPath();
      mid.arc(ex.x, ex.y, ex.radius + 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * capRatio);
      mid.strokePath();
    }

    // 9. Nano-Drone Magnetic Shepherd Ring
    const ringCol = tempToColor(this.sim.temperature);
    const pulse = 1 + 0.04 * Math.sin(this.sim.elapsed * 5);
    mid.lineStyle(1.5, ringCol, 0.25);
    mid.strokeCircle(this.sim.drone.x, this.sim.drone.y, 175 * pulse);
    mid.lineStyle(1.5, 0x38e8ff, 0.45);
    mid.strokeCircle(this.sim.drone.x, this.sim.drone.y, 38);

    // 10. Crystalline Lattice Bonds (Solid Phase)
    for (const bond of this.sim.bonds) {
      const a = this.sim.atoms[bond.a];
      const b = this.sim.atoms[bond.b];
      const alpha = 0.35 + bond.strength * 0.65;
      mid.lineStyle(3.5, 0x38e8ff, alpha * 0.45);
      mid.lineBetween(a.x, a.y, b.x, b.y);
      mid.lineStyle(1.5, 0xb8fbff, alpha);
      mid.lineBetween(a.x, a.y, b.x, b.y);
    }

    // 11. Atom Kinetic Trails & Temperature-Mapped Spheres
    for (const a of this.sim.atoms) {
      const effTemp = Math.min(100, this.sim.temperature + a.localHeat);
      const col = tempToColor(effTemp);

      // Kinetic motion trail
      if (a.trail.length > 1 && !a.captured) {
        for (let k = 1; k < a.trail.length; k++) {
          const frac = k / a.trail.length;
          mid.lineStyle(Math.max(1.2, a.radius * 0.72 * frac), col, frac * 0.42);
          mid.lineBetween(a.trail[k - 1].x, a.trail[k - 1].y, a.trail[k].x, a.trail[k].y);
        }
      }

      const drawR = a.captured ? a.radius * (1 - a.captureT * 0.55) : a.radius;
      // Outer neon halo
      mid.fillStyle(col, a.latticeSupported ? 0.34 : 0.22);
      mid.fillCircle(a.x, a.y, drawR * 1.55);
      // Main sphere body
      mid.fillStyle(col, 0.95);
      mid.fillCircle(a.x, a.y, drawR);
      // Crisp specular highlight
      mid.fillStyle(0xffffff, 0.8);
      mid.fillCircle(a.x - drawR * 0.3, a.y - drawR * 0.3, drawR * 0.34);

      // Hexagonal crystal rim when lattice-locked
      if (a.latticeSupported && !a.captured) {
        mid.lineStyle(1.6, 0xd4fcff, 0.85);
        mid.strokeCircle(a.x, a.y, drawR + 2.5);
      }
    }

    // 12. Sparks
    for (const s of this.sim.sparks) {
      const alpha = Math.max(0, s.life / s.maxLife);
      top.fillStyle(s.color, alpha);
      top.fillCircle(s.x, s.y, s.size * alpha);
    }

    // 13. Rainbow Light Refraction Cascade on Chamber Exit!
    if (this.sim.clearTriggered) {
      const flash = Math.max(0, 1 - this.sim.clearTimer * 1.4);
      if (flash > 0) {
        top.fillStyle(0xffffff, flash * 0.55);
        top.fillCircle(ex.x, ex.y, 40 + this.sim.clearTimer * 260);
      }
      for (const ray of this.sim.rainbowRays) {
        const x2 = ex.x + Math.cos(ray.angle) * ray.length;
        const y2 = ex.y + Math.sin(ray.angle) * ray.length;
        top.lineStyle(ray.width * 1.8, ray.color, 0.25);
        top.lineBetween(ex.x, ex.y, x2, y2);
        top.lineStyle(ray.width * 0.75, ray.color, 0.85);
        top.lineBetween(ex.x, ex.y, x2, y2);
        top.lineStyle(2, 0xffffff, 0.7);
        top.lineBetween(ex.x, ex.y, x2, y2);
      }
    }

    // 14. Subtle Glass Chamber Diagonal Reflection Sheen
    top.fillStyle(0x9ce8ff, 0.03);
    top.beginPath();
    top.moveTo(CHAMBER_BOUNDS.left, CHAMBER_BOUNDS.top);
    top.lineTo(CHAMBER_BOUNDS.left + 260, CHAMBER_BOUNDS.top);
    top.lineTo(CHAMBER_BOUNDS.left + 90, CHAMBER_BOUNDS.bottom);
    top.lineTo(CHAMBER_BOUNDS.left, CHAMBER_BOUNDS.bottom);
    top.closePath();
    top.fillPath();
  }

  private renderHud(): void {
    const g = this.hudGfx;
    g.clear();

    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 480 || w < 720;
    const topBarH = compact ? 44 : 52;
    const bottomBarH = compact ? 66 : 78;

    // Top Telemetry Plate
    g.fillStyle(0x07111e, 0.92);
    g.fillRect(0, 0, w, topBarH);
    g.lineStyle(1.5, 0x265c7e, 0.8);
    g.lineBetween(0, topBarH, w, topBarH);

    // Top Action Buttons (RESET & SFX)
    g.fillStyle(0x10243a, 0.95);
    g.fillRoundedRect(this.resetBtnRect.x, this.resetBtnRect.y, this.resetBtnRect.w, this.resetBtnRect.h, 6);
    g.lineStyle(1.2, 0x38e8ff, 0.65);
    g.strokeRoundedRect(this.resetBtnRect.x, this.resetBtnRect.y, this.resetBtnRect.w, this.resetBtnRect.h, 6);

    g.fillStyle(0x10243a, 0.95);
    g.fillRoundedRect(this.muteBtnRect.x, this.muteBtnRect.y, this.muteBtnRect.w, this.muteBtnRect.h, 6);
    g.lineStyle(1.2, this.audio.isMuted() ? 0xff4088 : 0x38e8ff, 0.65);
    g.strokeRoundedRect(this.muteBtnRect.x, this.muteBtnRect.y, this.muteBtnRect.w, this.muteBtnRect.h, 6);

    // Update Telemetry Texts
    const phaseColor =
      this.sim.phase === 'SOLID' ? '#38e8ff' : this.sim.phase === 'LIQUID' ? '#ffb833' : '#ff4088';

    this.topChamberText.setText(`CHAMBER ${this.currentChamberIdx + 1}/${CHAMBERS.length}`);
    this.topTempText.setText(`TEMP ${tempToKelvin(this.sim.temperature)} K`).setColor(phaseColor);
    this.topPhaseText.setText(`PHASE: ${this.sim.phase}`).setColor(phaseColor);
    this.topPressureText.setText(`PRESSURE ${Math.round(this.sim.pressureKpa)} kPa`);
    this.topSwarmText.setText(`PRISM ${this.sim.exit.capturedCount}/${this.sim.exit.targetCount}`);

    this.objectiveText.setVisible(this.screen === 'playing');
    this.objectiveText.setText(this.sim.config.hint);

    // Dynamic contextual hint when hitting chasm or gate in wrong phase
    if (this.screen === 'playing' && this.sim.chasmHintTimer > 0) {
      this.hintBannerText.setText('COOL TO SOLID (< 280 K) TO BRIDGE THE VOID CHASM').setColor('#38e8ff').setVisible(true);
    } else if (this.screen === 'playing' && this.sim.gateHintTimer > 0) {
      this.hintBannerText.setText('HEAT TO GAS (> 620 K) + COMPRESS PISTON TO BREAK GATE').setColor('#ff6b8b').setVisible(true);
    } else {
      this.hintBannerText.setVisible(false);
    }

    // Bottom Control Dock Plate
    g.fillStyle(0x07111e, 0.94);
    g.fillRect(0, h - bottomBarH, w, bottomBarH);
    g.lineStyle(1.5, 0x265c7e, 0.8);
    g.lineBetween(0, h - bottomBarH, w, h - bottomBarH);

    // Draw Temperature Slider
    this.drawSlider(
      g,
      this.tempSliderRect,
      this.sim.temperature / 100,
      [0x28e5ff, 0xffb833, 0xff3377],
      tempToColor(this.sim.temperature)
    );
    const keyHintTemp = this.isCoarsePointer ? '' : ' [Q / E]';
    this.tempSliderLabel.setText(`THERMAL ENERGY${keyHintTemp}`);
    this.tempSliderVal.setText(`${tempToKelvin(this.sim.temperature)} K · ${this.sim.phase}`).setColor(phaseColor);

    // Draw Piston Volume Slider
    this.drawSlider(
      g,
      this.pistonSliderRect,
      this.sim.piston / 100,
      [0x1e6b8a, 0x38e8ff, 0xffb833],
      this.sim.piston > 60 ? 0xffb833 : 0x38e8ff
    );
    const keyHintPiston = this.isCoarsePointer ? '' : ' [Z / C]';
    this.pistonSliderLabel.setText(`PISTON COMPRESSION${keyHintPiston}`);
    this.pistonSliderVal.setText(`VOL ${this.sim.getVolumePercent()}%`);
  }

  private drawSlider(
    g: Phaser.GameObjects.Graphics,
    rect: SliderRect,
    normValue: number,
    colors: [number, number, number],
    handleCol: number
  ): void {
    const pad = 16;
    const trackX = rect.x + pad;
    const trackW = rect.w - pad * 2;
    const trackY = rect.y + rect.h * 0.52;
    const trackH = 10;

    // Backing trough
    g.fillStyle(0x0e2034, 1);
    g.fillRoundedRect(rect.x, rect.y + 6, rect.w, rect.h - 12, 10);
    g.lineStyle(1, 0x244e6e, 0.7);
    g.strokeRoundedRect(rect.x, rect.y + 6, rect.w, rect.h - 12, 10);

    // 3-segment neon color gradient track
    const segW = trackW / 3;
    g.fillStyle(colors[0], 0.55);
    g.fillRoundedRect(trackX, trackY - trackH / 2, segW + 2, trackH, 4);
    g.fillStyle(colors[1], 0.55);
    g.fillRect(trackX + segW, trackY - trackH / 2, segW + 2, trackH);
    g.fillStyle(colors[2], 0.55);
    g.fillRoundedRect(trackX + segW * 2, trackY - trackH / 2, segW, trackH, 4);

    // Active fill
    const fillW = Math.max(4, trackW * normValue);
    g.fillStyle(handleCol, 0.95);
    g.fillRoundedRect(trackX, trackY - trackH / 2, fillW, trackH, 4);

    // Draggable thumb knob
    const kx = trackX + trackW * normValue;
    g.fillStyle(handleCol, 0.3);
    g.fillCircle(kx, trackY, 17);
    g.fillStyle(0x071321, 1);
    g.fillCircle(kx, trackY, 12);
    g.lineStyle(2.5, handleCol, 1);
    g.strokeCircle(kx, trackY, 12);
    g.fillStyle(0xffffff, 0.95);
    g.fillCircle(kx, trackY, 4);
  }
}
