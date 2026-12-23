import Phaser from 'phaser';
import { SoundManager } from '../audio/soundManager';
import { PHASES } from '../data/phases';
import { loadHighScore, saveHighScore } from '../platform';
import { ChemistrySimulation } from '../sim/chemistry';
import type { GameHandle, PipeLeak } from '../types';

interface MoleculeParticle {
  kind: 'r1' | 'r2' | 'prod';
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  vAngle: number;
  flash: number;
}

interface GasSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  radius: number;
}

interface FloatingPopup {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
  maxLife: number;
}

interface LeakVisual {
  leakId: number;
  container: Phaser.GameObjects.Container;
  ring: Phaser.GameObjects.Arc;
  wheel: Phaser.GameObjects.Image;
  badge: Phaser.GameObjects.Text;
  hitZone: Phaser.GameObjects.Zone;
}

interface LayoutMetrics {
  w: number;
  h: number;
  compact: boolean;
  padX: number;
  padY: number;
  topHudH: number;
  bottomBarH: number;
  leftColX: number;
  leftColW: number;
  rightColX: number;
  rightColW: number;
  chamberX: number;
  chamberY: number;
  chamberW: number;
  chamberH: number;
  topPipeY: number;
  bottomPipeY: number;
  seesawCenterX: number;
  seesawCenterY: number;
  seesawW: number;
  tempTrackX: number;
  tempTrackY: number;
  tempTrackW: number;
}

export class ReactorScene extends Phaser.Scene {
  private sim!: ChemistrySimulation;
  private sfx!: SoundManager;
  private paused = false;
  private isTouchDevice = false;

  // Background & dynamic graphics layers
  private bgImage!: Phaser.GameObjects.Image;
  private schematicGfx!: Phaser.GameObjects.Graphics;
  private pipeGfx!: Phaser.GameObjects.Graphics;
  private moleculeGfx!: Phaser.GameObjects.Graphics;
  private seesawGfx!: Phaser.GameObjects.Graphics;
  private topHudGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private flashOverlay!: Phaser.GameObjects.Rectangle;

  // Interactive sprites
  private pistonSprite!: Phaser.GameObjects.Image;
  private pistonDragZone!: Phaser.GameObjects.Zone;
  private draggingPiston = false;

  private valveR1Sprite!: Phaser.GameObjects.Image;
  private valveR2Sprite!: Phaser.GameObjects.Image;
  private valveProdSprite!: Phaser.GameObjects.Image;
  private catalystSprite!: Phaser.GameObjects.Image;
  private catalystAura!: Phaser.GameObjects.Arc;

  // Interactive UI controls (hit zones + labels)
  private valveR1Zone!: Phaser.GameObjects.Zone;
  private valveR2Zone!: Phaser.GameObjects.Zone;
  private valveProdZone!: Phaser.GameObjects.Zone;
  private catalystZone!: Phaser.GameObjects.Zone;

  private pressMinusZone!: Phaser.GameObjects.Zone;
  private pressPlusZone!: Phaser.GameObjects.Zone;
  private tempCoolZone!: Phaser.GameObjects.Zone;
  private tempHeatZone!: Phaser.GameObjects.Zone;
  private tempTrackZone!: Phaser.GameObjects.Zone;
  private draggingTemp = false;

  private muteBtnZone!: Phaser.GameObjects.Zone;
  private muteBtnText!: Phaser.GameObjects.Text;

  // HUD text & strategist portrait
  private strategistPortrait!: Phaser.GameObjects.Image;
  private hudPhaseText!: Phaser.GameObjects.Text;
  private hudEqText!: Phaser.GameObjects.Text;
  private hudEnthalpyText!: Phaser.GameObjects.Text;
  private hudScoreText!: Phaser.GameObjects.Text;
  private hudBonusText!: Phaser.GameObjects.Text;
  private hudTimerText!: Phaser.GameObjects.Text;
  private hudContainText!: Phaser.GameObjects.Text;

  private valveR1Label!: Phaser.GameObjects.Text;
  private valveR1Count!: Phaser.GameObjects.Text;
  private valveR2Label!: Phaser.GameObjects.Text;
  private valveR2Count!: Phaser.GameObjects.Text;
  private valveProdLabel!: Phaser.GameObjects.Text;
  private valveProdCount!: Phaser.GameObjects.Text;

  private leftHeaderTxt!: Phaser.GameObjects.Text;
  private rightHeaderTxt!: Phaser.GameObjects.Text;
  private pressValueTxt!: Phaser.GameObjects.Text;
  private pressMinusTxt!: Phaser.GameObjects.Text;
  private pressPlusTxt!: Phaser.GameObjects.Text;
  private catalystTitleTxt!: Phaser.GameObjects.Text;
  private catalystSubTxt!: Phaser.GameObjects.Text;

  private chamberYieldTxt!: Phaser.GameObjects.Text;
  private chamberTargetTxt!: Phaser.GameObjects.Text;
  private seesawFwdTxt!: Phaser.GameObjects.Text;
  private seesawRevTxt!: Phaser.GameObjects.Text;
  private seesawLeftTrayTxt!: Phaser.GameObjects.Text;
  private seesawRightTrayTxt!: Phaser.GameObjects.Text;

  private tempCoolTxt!: Phaser.GameObjects.Text;
  private tempHeatTxt!: Phaser.GameObjects.Text;
  private tempValTxt!: Phaser.GameObjects.Text;
  private commsTxt!: Phaser.GameObjects.Text;

  // Overlays
  private titleContainer!: Phaser.GameObjects.Container;
  private titleStartZone!: Phaser.GameObjects.Zone;
  private modalContainer!: Phaser.GameObjects.Container;
  private modalTitleTxt!: Phaser.GameObjects.Text;
  private modalBodyTxt!: Phaser.GameObjects.Text;
  private modalBtnTxt!: Phaser.GameObjects.Text;
  private modalBtnZone!: Phaser.GameObjects.Zone;

  // Dynamic pools
  private molecules: MoleculeParticle[] = [];
  private sparks: GasSpark[] = [];
  private popups: FloatingPopup[] = [];
  private leakVisuals = new Map<number, LeakVisual>();

  private pipeFlowPhase = 0;
  private greenFlashAlpha = 0;
  private layout!: LayoutMetrics;
  private boundResizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'ReactorScene' });
  }

  public create(): void {
    this.paused = false;
    this.draggingPiston = false;
    this.draggingTemp = false;
    this.molecules = [];
    this.sparks = [];
    this.popups = [];
    this.leakVisuals.clear();
    this.isTouchDevice =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window);

    this.sfx = new SoundManager(this);

    this.sim = new ChemistrySimulation({
      onYieldFlash: (bonusPts, count) => {
        this.triggerGreenFlash(bonusPts, count);
      },
      onLeakSpawn: (leak) => {
        this.sfx.play('sfx_leak_alarm', 0.52);
        this.createLeakVisual(leak);
      },
      onLeakSealed: (leak, bonusPts) => {
        this.sfx.play('sfx_seal_lock', 0.62);
        this.removeLeakVisual(leak.id);
        this.spawnPopup(
          this.layout.chamberX + this.layout.chamberW * leak.normX,
          leak.pipe === 'top' ? this.layout.topPipeY : this.layout.bottomPipeY,
          `SEALED! +${bonusPts}`,
          '#34d399'
        );
        if (navigator.vibrate) navigator.vibrate(15);
      },
      onPhaseClear: (_phaseIdx, totalScore) => {
        this.sfx.play('sfx_success', 0.7);
        saveHighScore(totalScore);
        this.showModal(
          `${this.sim.phase.code} COMPLETE!`,
          `${this.sim.phase.title} Quota Reached!\nYield Bonuses: ×${this.sim.yieldBonusCount}   •   Total Score: ${Math.round(totalScore)}`,
          'NEXT PHASE →'
        );
      },
      onVictory: (totalScore) => {
        this.sfx.play('sfx_success', 0.75);
        saveHighScore(totalScore);
        this.showModal(
          'PLANT MASTERED!',
          `All 4 Industrial Equilibrium Phases Completed!\nFinal Score: ${Math.round(totalScore)}   •   Best: ${this.sim.highScore}`,
          'PLAY AGAIN'
        );
      },
      onGameOver: (reason, totalScore) => {
        this.sfx.play('sfx_leak_alarm', 0.6);
        saveHighScore(totalScore);
        this.showModal(
          'REACTOR SHUTDOWN',
          `${reason}\nFinal Score: ${Math.round(totalScore)}   •   Best: ${this.sim.highScore}`,
          'RETRY SHIFT'
        );
      },
      onStressShift: (dir) => {
        if (dir === 'catalyst') {
          this.spawnChamberBurst(0xfbbf24, 14);
        } else if (dir === 'right') {
          this.spawnChamberBurst(0x34d399, 10);
        } else {
          this.spawnChamberBurst(0xf59e0b, 8);
        }
      },
    });

    // Hydrate high score asynchronously without blocking boot
    void loadHighScore().then((hs) => {
      if (this.sim) this.sim.setHighScore(hs);
    });

    this.buildSceneObjects();
    this.bindInputs();
    this.layoutScene(this.scale.width, this.scale.height);
    this.syncMolecules(true);
    this.registerWindowHandle();

    // Responsive resize listener (cleaned up on shutdown)
    this.boundResizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.boundResizeHandler);

    this.events.once('shutdown', () => {
      if (this.boundResizeHandler) {
        this.scale.off('resize', this.boundResizeHandler);
        this.boundResizeHandler = undefined;
      }
      this.sfx.destroy();
    });
  }

  private buildSceneObjects(): void {
    // 1. Backdrop
    this.bgImage = this.add.image(0, 0, 'reactor_bg').setOrigin(0.5);

    // 2. Layered Graphics
    this.schematicGfx = this.add.graphics().setDepth(2);
    this.pipeGfx = this.add.graphics().setDepth(4);
    this.moleculeGfx = this.add.graphics().setDepth(6);
    this.seesawGfx = this.add.graphics().setDepth(8);
    this.topHudGfx = this.add.graphics().setDepth(10);
    this.fxGfx = this.add.graphics().setDepth(14);

    // Full-screen glowing green flash overlay
    this.flashOverlay = this.add
      .rectangle(0, 0, 100, 100, 0x10b981, 0)
      .setOrigin(0, 0)
      .setDepth(18);

    // 3. Interactive Mechanical Sprites
    this.pistonSprite = this.add.image(0, 0, 'piston_head').setOrigin(0.5, 1).setDepth(7);
    this.pistonDragZone = this.add
      .zone(0, 0, 200, 60)
      .setOrigin(0.5, 1)
      .setDepth(12)
      .setInteractive({ useHandCursor: true });

    this.valveR1Sprite = this.add.image(0, 0, 'valve_wheel').setDepth(9);
    this.valveR1Zone = this.add.zone(0, 0, 96, 96).setDepth(12).setInteractive({ useHandCursor: true });

    this.valveR2Sprite = this.add.image(0, 0, 'valve_wheel').setDepth(9);
    this.valveR2Zone = this.add.zone(0, 0, 96, 96).setDepth(12).setInteractive({ useHandCursor: true });

    this.valveProdSprite = this.add.image(0, 0, 'valve_wheel').setDepth(9).setTint(0x6ee7b7);
    this.valveProdZone = this.add.zone(0, 0, 96, 96).setDepth(12).setInteractive({ useHandCursor: true });

    this.catalystAura = this.add.circle(0, 0, 42, 0x10b981, 0).setDepth(8);
    this.catalystSprite = this.add.image(0, 0, 'catalyst_core').setDepth(9);
    this.catalystZone = this.add.zone(0, 0, 110, 96).setDepth(12).setInteractive({ useHandCursor: true });

    // Pressure & Temperature buttons
    this.pressMinusZone = this.add.zone(0, 0, 48, 44).setDepth(12).setInteractive({ useHandCursor: true });
    this.pressPlusZone = this.add.zone(0, 0, 48, 44).setDepth(12).setInteractive({ useHandCursor: true });
    this.tempCoolZone = this.add.zone(0, 0, 74, 44).setDepth(12).setInteractive({ useHandCursor: true });
    this.tempHeatZone = this.add.zone(0, 0, 74, 44).setDepth(12).setInteractive({ useHandCursor: true });
    this.tempTrackZone = this.add.zone(0, 0, 220, 44).setDepth(12).setInteractive({ useHandCursor: true });

    // 4. Strategist Portrait & Top HUD
    this.strategistPortrait = this.add.image(0, 0, 'strategist_portrait').setDepth(11);

    const fontTitle = 'Chakra Petch, sans-serif';
    const fontMono = 'Space Mono, monospace';

    this.hudPhaseText = this.add.text(0, 0, 'PHASE 01 • AMMONIA', {
      fontFamily: fontTitle,
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#67e8f9',
    }).setDepth(11);

    this.hudEqText = this.add.text(0, 0, '', {
      fontFamily: fontTitle,
      fontSize: '20px',
      fontStyle: 'bold',
      color: '#f0fdfa',
    }).setOrigin(0.5, 0).setDepth(11);

    this.hudEnthalpyText = this.add.text(0, 0, '', {
      fontFamily: fontMono,
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#fbbf24',
    }).setOrigin(0.5, 0).setDepth(11);

    this.hudScoreText = this.add.text(0, 0, 'SCORE 0', {
      fontFamily: fontMono,
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#f8fafc',
    }).setOrigin(1, 0).setDepth(11);

    this.hudBonusText = this.add.text(0, 0, 'YIELD BONUS ×0', {
      fontFamily: fontMono,
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#34d399',
    }).setOrigin(1, 0).setDepth(11);

    this.hudTimerText = this.add.text(0, 0, '01:35', {
      fontFamily: fontMono,
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#38bdf8',
    }).setOrigin(1, 0).setDepth(11);

    this.hudContainText = this.add.text(0, 0, 'SEAL 100%', {
      fontFamily: fontMono,
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#67e8f9',
    }).setOrigin(1, 0).setDepth(11);

    this.muteBtnText = this.add.text(0, 0, 'SFX ON', {
      fontFamily: fontTitle,
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#67e8f9',
    }).setOrigin(0.5).setDepth(11);
    this.muteBtnZone = this.add.zone(0, 0, 58, 36).setDepth(12).setInteractive({ useHandCursor: true });

    // 5. Left & Right Control Column Labels
    this.leftHeaderTxt = this.add.text(0, 0, 'CONCENTRATION', {
      fontFamily: fontTitle,
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#94a3b8',
    }).setOrigin(0.5, 0).setDepth(10);

    this.valveR1Label = this.add.text(0, 0, '+N₂ INJECT', {
      fontFamily: fontTitle,
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#38bdf8',
    }).setOrigin(0.5, 0).setDepth(10);

    this.valveR1Count = this.add.text(0, 0, '2.0 M', {
      fontFamily: fontMono,
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#e2e8f0',
    }).setOrigin(0.5, 0).setDepth(10);

    this.valveR2Label = this.add.text(0, 0, '+H₂ INJECT', {
      fontFamily: fontTitle,
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#a78bfa',
    }).setOrigin(0.5, 0).setDepth(10);

    this.valveR2Count = this.add.text(0, 0, '2.0 M', {
      fontFamily: fontMono,
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#e2e8f0',
    }).setOrigin(0.5, 0).setDepth(10);

    this.rightHeaderTxt = this.add.text(0, 0, 'PRESSURE & BOOST', {
      fontFamily: fontTitle,
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#94a3b8',
    }).setOrigin(0.5, 0).setDepth(10);

    this.pressValueTxt = this.add.text(0, 0, '1.0 atm', {
      fontFamily: fontMono,
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#38bdf8',
    }).setOrigin(0.5).setDepth(10);

    this.pressMinusTxt = this.add.text(0, 0, '−', {
      fontFamily: fontTitle,
      fontSize: '22px',
      fontStyle: 'bold',
      color: '#e2e8f0',
    }).setOrigin(0.5).setDepth(11);

    this.pressPlusTxt = this.add.text(0, 0, '+', {
      fontFamily: fontTitle,
      fontSize: '22px',
      fontStyle: 'bold',
      color: '#34d399',
    }).setOrigin(0.5).setDepth(11);

    this.valveProdLabel = this.add.text(0, 0, 'HARVEST NH₃', {
      fontFamily: fontTitle,
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#34d399',
    }).setOrigin(0.5, 0).setDepth(10);

    this.valveProdCount = this.add.text(0, 0, '1.0 M', {
      fontFamily: fontMono,
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#d1fae5',
    }).setOrigin(0.5, 0).setDepth(10);

    this.catalystTitleTxt = this.add.text(0, 0, 'CATALYST: OFF', {
      fontFamily: fontTitle,
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#cbd5e1',
    }).setOrigin(0.5, 0).setDepth(10);

    this.catalystSubTxt = this.add.text(0, 0, '2.8× RATE • SAME K', {
      fontFamily: fontMono,
      fontSize: '10px',
      fontStyle: 'bold',
      color: '#94a3b8',
    }).setOrigin(0.5, 0).setDepth(10);

    // 6. Chamber & Seesaw Readouts
    this.chamberYieldTxt = this.add.text(0, 0, 'YIELD 20%', {
      fontFamily: fontMono,
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#34d399',
    }).setOrigin(1, 0).setDepth(11);

    this.chamberTargetTxt = this.add.text(0, 0, 'TARGET 74%', {
      fontFamily: fontMono,
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#94a3b8',
    }).setOrigin(1, 0).setDepth(11);

    this.seesawFwdTxt = this.add.text(0, 0, 'FWD → 0.5', {
      fontFamily: fontMono,
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#34d399',
    }).setOrigin(0.5).setDepth(10);

    this.seesawRevTxt = this.add.text(0, 0, '← REV 0.5', {
      fontFamily: fontMono,
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#fbbf24',
    }).setOrigin(0.5).setDepth(10);

    this.seesawLeftTrayTxt = this.add.text(0, 0, 'REACTANTS', {
      fontFamily: fontTitle,
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#67e8f9',
    }).setOrigin(0.5).setDepth(10);

    this.seesawRightTrayTxt = this.add.text(0, 0, 'PRODUCTS', {
      fontFamily: fontTitle,
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#34d399',
    }).setOrigin(0.5).setDepth(10);

    // 7. Bottom Thermal & Comms Bar
    this.tempCoolTxt = this.add.text(0, 0, '❄ COOL', {
      fontFamily: fontTitle,
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#38bdf8',
    }).setOrigin(0.5).setDepth(11);

    this.tempHeatTxt = this.add.text(0, 0, '🔥 HEAT', {
      fontFamily: fontTitle,
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#fb923c',
    }).setOrigin(0.5).setDepth(11);

    this.tempValTxt = this.add.text(0, 0, '560°C', {
      fontFamily: fontMono,
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#f8fafc',
    }).setOrigin(0.5).setDepth(11);

    this.commsTxt = this.add.text(0, 0, '', {
      fontFamily: fontTitle,
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#e0f2fe',
    }).setOrigin(0, 0.5).setDepth(10);

    // 8. Title & Modal Overlays
    this.buildTitleOverlay();
    this.buildModalOverlay();
  }

  private buildTitleOverlay(): void {
    this.titleContainer = this.add.container(0, 0).setDepth(30);

    const backdrop = this.add.rectangle(0, 0, 2200, 1400, 0x040b12, 0.78).setName('backdrop');
    const frame = this.add
      .rectangle(0, 0, 620, 390, 0x0b1926, 0.96)
      .setStrokeStyle(2.5, 0x22d3ee, 0.9)
      .setName('frame');

    const portraitBg = this.add
      .circle(-215, -92, 54, 0x0f2538, 1)
      .setStrokeStyle(2.5, 0x34d399, 0.9);
    const portrait = this.add.image(-215, -92, 'strategist_portrait').setScale(0.38);

    const eyebrow = this.add
      .text(-135, -138, 'HS CHEMISTRY • LE CHATELIER’S PRINCIPLE', {
        fontFamily: 'Space Mono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#34d399',
      })
      .setOrigin(0, 0.5);

    const title = this.add
      .text(-135, -94, 'EQUILIBRIUM\nSEESAW', {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: '36px',
        fontStyle: 'bold',
        color: '#f0fdfa',
        lineSpacing: -4,
      })
      .setOrigin(0, 0.5);

    const sub = this.add
      .text(0, -16, 'Industrial Equilibrium Balancer — Maximize Ammonia & Dye Yield', {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#93c5fd',
      })
      .setOrigin(0.5);

    const controlHint = this.isTouchDevice
      ? 'Tap valves • Drag piston & thermal slider • Tap leaks to seal'
      : 'Click/Drag valves, piston & thermal slider • Catalyst speeds rate without shifting K';

    const bullets = this.add
      .text(
        0,
        40,
        `• Spike Reactants, Squeeze Pressure & Shift Temp to tilt the Seesaw RIGHT\n• Engage Turbo Catalyst for 2.8× reaction speed with zero ratio shift\n• ${controlHint}`,
        {
          fontFamily: 'Chakra Petch, sans-serif',
          fontSize: '14px',
          color: '#cbd5e1',
          align: 'center',
          lineSpacing: 6,
        }
      )
      .setOrigin(0.5);

    const btnBg = this.add
      .rectangle(0, 134, 270, 56, 0x10b981, 1)
      .setStrokeStyle(2, 0xa7f3d0, 1);

    const btnText = this.add
      .text(0, 134, 'START REACTOR', {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#04120e',
      })
      .setOrigin(0.5);

    this.titleStartZone = this.add
      .zone(0, 134, 300, 68)
      .setInteractive({ useHandCursor: true });

    this.titleStartZone.on('pointerover', () => btnBg.setFillStyle(0x34d399));
    this.titleStartZone.on('pointerout', () => btnBg.setFillStyle(0x10b981));
    this.titleStartZone.on('pointerdown', () => {
      this.startFromTitle();
    });

    this.titleContainer.add([
      backdrop,
      frame,
      portraitBg,
      portrait,
      eyebrow,
      title,
      sub,
      bullets,
      btnBg,
      btnText,
      this.titleStartZone,
    ]);
  }

  private buildModalOverlay(): void {
    this.modalContainer = this.add.container(0, 0).setDepth(35).setVisible(false);

    const backdrop = this.add.rectangle(0, 0, 2200, 1400, 0x040b12, 0.78);
    const frame = this.add
      .rectangle(0, 0, 520, 270, 0x0c1b29, 0.97)
      .setStrokeStyle(2.5, 0x34d399, 0.95);

    this.modalTitleTxt = this.add
      .text(0, -78, 'PHASE COMPLETE', {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: '30px',
        fontStyle: 'bold',
        color: '#34d399',
      })
      .setOrigin(0.5);

    this.modalBodyTxt = this.add
      .text(0, -10, '', {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: '16px',
        color: '#e2e8f0',
        align: 'center',
        lineSpacing: 8,
      })
      .setOrigin(0.5);

    const btnBg = this.add
      .rectangle(0, 82, 240, 52, 0x10b981, 1)
      .setStrokeStyle(2, 0xa7f3d0, 1);

    this.modalBtnTxt = this.add
      .text(0, 82, 'NEXT PHASE →', {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#04120e',
      })
      .setOrigin(0.5);

    this.modalBtnZone = this.add
      .zone(0, 82, 260, 62)
      .setInteractive({ useHandCursor: true });

    this.modalBtnZone.on('pointerover', () => btnBg.setFillStyle(0x34d399));
    this.modalBtnZone.on('pointerout', () => btnBg.setFillStyle(0x10b981));
    this.modalBtnZone.on('pointerdown', () => {
      this.sfx.unlockAndStartBgm();
      this.sfx.play('sfx_click', 0.55);
      this.modalContainer.setVisible(false);
      if (this.sim.screen === 'phase_clear') {
        this.clearAllLeakVisuals();
        this.sim.startNextPhase();
        this.syncMolecules(true);
      } else {
        this.clearAllLeakVisuals();
        this.sim.startNewGame();
        this.syncMolecules(true);
      }
    });

    this.modalContainer.add([
      backdrop,
      frame,
      this.modalTitleTxt,
      this.modalBodyTxt,
      btnBg,
      this.modalBtnTxt,
      this.modalBtnZone,
    ]);
  }

  private showModal(title: string, body: string, btnLabel: string): void {
    this.modalTitleTxt.setText(title);
    this.modalTitleTxt.setColor(this.sim.screen === 'gameover' ? '#f87171' : '#34d399');
    this.modalBodyTxt.setText(body);
    this.modalBtnTxt.setText(btnLabel);
    this.modalContainer.setVisible(true);
  }

  private startFromTitle(): void {
    if (this.sim.screen !== 'title') return;
    this.sfx.unlockAndStartBgm();
    this.sfx.play('sfx_click', 0.6);
    this.titleContainer.setVisible(false);
    this.clearAllLeakVisuals();
    this.sim.startNewGame();
    this.syncMolecules(true);
  }

  private bindInputs(): void {
    // Unlock audio on any pointerdown
    this.input.on('pointerdown', () => {
      this.sfx.unlockAndStartBgm();
    });

    // Reactant 1 Valve
    this.valveR1Zone.on('pointerdown', () => {
      if (this.sim.screen !== 'playing') return;
      this.sim.spikeReactant(1);
      this.sfx.play('sfx_valve_hiss', 0.55);
      this.spinSprite(this.valveR1Sprite, 120);
      this.spawnPopup(this.valveR1Sprite.x, this.valveR1Sprite.y - 34, `+${this.sim.phase.reactant1.formula}`, this.sim.phase.reactant1.hex);
    });

    // Reactant 2 Valve
    this.valveR2Zone.on('pointerdown', () => {
      if (this.sim.screen !== 'playing') return;
      this.sim.spikeReactant(2);
      this.sfx.play('sfx_valve_hiss', 0.55);
      this.spinSprite(this.valveR2Sprite, 120);
      this.spawnPopup(this.valveR2Sprite.x, this.valveR2Sprite.y - 34, `+${this.sim.phase.reactant2.formula}`, this.sim.phase.reactant2.hex);
    });

    // Product Harvest Valve
    this.valveProdZone.on('pointerdown', () => {
      if (this.sim.screen !== 'playing') return;
      this.sim.extractProduct();
      this.sfx.play('sfx_valve_hiss', 0.55);
      this.spinSprite(this.valveProdSprite, -135);
      this.spawnPopup(this.valveProdSprite.x, this.valveProdSprite.y - 34, `HARVEST ${this.sim.phase.product.formula}`, '#34d399');
    });

    // Turbo Catalyst Switch
    this.catalystZone.on('pointerdown', () => {
      if (this.sim.screen !== 'playing') return;
      this.sim.toggleCatalyst();
      this.sfx.play('sfx_catalyst', 0.6);
      this.tweens.add({
        targets: this.catalystSprite,
        scaleX: this.catalystSprite.scaleX * 1.14,
        scaleY: this.catalystSprite.scaleY * 1.14,
        duration: 110,
        yoyo: true,
      });
    });

    // Pressure buttons
    this.pressMinusZone.on('pointerdown', () => {
      if (this.sim.screen !== 'playing') return;
      this.sim.setPressure(this.sim.pressureAtm - 0.5);
      this.sfx.play('sfx_piston_clunk', 0.52);
    });

    this.pressPlusZone.on('pointerdown', () => {
      if (this.sim.screen !== 'playing') return;
      this.sim.setPressure(this.sim.pressureAtm + 0.5);
      this.sfx.play('sfx_piston_clunk', 0.52);
    });

    // Draggable Hydraulic Piston
    this.pistonDragZone.on('pointerdown', () => {
      if (this.sim.screen !== 'playing') return;
      this.draggingPiston = true;
      this.sfx.play('sfx_piston_clunk', 0.35);
    });

    // Temperature buttons & draggable slider
    this.tempCoolZone.on('pointerdown', () => {
      if (this.sim.screen !== 'playing') return;
      this.sim.setTemperature(this.sim.tempC - 65);
      this.sfx.play('sfx_thermal', 0.5);
    });

    this.tempHeatZone.on('pointerdown', () => {
      if (this.sim.screen !== 'playing') return;
      this.sim.setTemperature(this.sim.tempC + 65);
      this.sfx.play('sfx_thermal', 0.5);
    });

    this.tempTrackZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.sim.screen !== 'playing') return;
      this.draggingTemp = true;
      this.applyTempFromPointer(pointer.x);
      this.sfx.play('sfx_thermal', 0.4);
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!pointer.isDown) {
        this.draggingPiston = false;
        this.draggingTemp = false;
        return;
      }
      if (this.draggingPiston && this.sim.screen === 'playing') {
        const minY = this.layout.chamberY + this.layout.chamberH * 0.16;
        const maxY = this.layout.chamberY + this.layout.chamberH * 0.56;
        const t = Phaser.Math.Clamp((pointer.y - minY) / Math.max(1, maxY - minY), 0, 1);
        this.sim.setPressure(0.5 + t * 3.5);
      } else if (this.draggingTemp && this.sim.screen === 'playing') {
        this.applyTempFromPointer(pointer.x);
      }
    });

    this.input.on('pointerup', () => {
      this.draggingPiston = false;
      this.draggingTemp = false;
    });

    // Mute toggle
    this.muteBtnZone.on('pointerdown', () => {
      const muted = this.sfx.toggleMute();
      this.muteBtnText.setText(muted ? 'SFX OFF' : 'SFX ON');
      this.muteBtnText.setColor(muted ? '#f87171' : '#67e8f9');
    });

    // Keyboard shortcuts
    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
      if (this.sim.screen === 'title' && (event.code === 'Space' || event.code === 'Enter')) {
        this.startFromTitle();
        return;
      }
      if (this.sim.screen !== 'playing') return;
      switch (event.code) {
        case 'Digit1':
          this.sim.spikeReactant(1);
          this.sfx.play('sfx_valve_hiss', 0.5);
          this.spinSprite(this.valveR1Sprite, 120);
          break;
        case 'Digit2':
          this.sim.spikeReactant(2);
          this.sfx.play('sfx_valve_hiss', 0.5);
          this.spinSprite(this.valveR2Sprite, 120);
          break;
        case 'Digit3':
          this.sim.extractProduct();
          this.sfx.play('sfx_valve_hiss', 0.5);
          this.spinSprite(this.valveProdSprite, -135);
          break;
        case 'ArrowUp':
        case 'KeyW':
          this.sim.setPressure(this.sim.pressureAtm + 0.45);
          this.sfx.play('sfx_piston_clunk', 0.48);
          break;
        case 'ArrowDown':
        case 'KeyS':
          this.sim.setPressure(this.sim.pressureAtm - 0.45);
          this.sfx.play('sfx_piston_clunk', 0.48);
          break;
        case 'KeyQ':
        case 'ArrowLeft':
          this.sim.setTemperature(this.sim.tempC - 55);
          this.sfx.play('sfx_thermal', 0.45);
          break;
        case 'KeyE':
        case 'ArrowRight':
          this.sim.setTemperature(this.sim.tempC + 55);
          this.sfx.play('sfx_thermal', 0.45);
          break;
        case 'KeyC':
          this.sim.toggleCatalyst();
          this.sfx.play('sfx_catalyst', 0.58);
          break;
        case 'Space':
          this.sim.sealFirstActiveLeak();
          break;
      }
    });
  }

  private applyTempFromPointer(px: number): void {
    const t = Phaser.Math.Clamp(
      (px - this.layout.tempTrackX) / Math.max(1, this.layout.tempTrackW),
      0,
      1
    );
    this.sim.setTemperature(150 + t * 550);
  }

  private spinSprite(sprite: Phaser.GameObjects.Image, deltaDeg: number): void {
    this.tweens.add({
      targets: sprite,
      angle: sprite.angle + deltaDeg,
      duration: 240,
      ease: 'Cubic.easeOut',
    });
  }

  private layoutScene(w: number, h: number): void {
    const compact = h < 480 || w < 860;
    const padX = Math.max(12, Math.round(w * 0.016));
    const padY = Math.max(8, Math.round(h * 0.015));
    const topHudH = compact ? Math.max(58, Math.round(h * 0.16)) : Math.max(76, Math.round(h * 0.13));
    const bottomBarH = compact ? Math.max(50, Math.round(h * 0.145)) : Math.max(62, Math.round(h * 0.11));

    const leftColW = Math.max(132, Math.min(220, Math.round(w * 0.19)));
    const rightColW = Math.max(148, Math.min(238, Math.round(w * 0.21)));
    const leftColX = padX;
    const rightColX = w - padX - rightColW;

    const midLeft = leftColX + leftColW + (compact ? 10 : 18);
    const midRight = rightColX - (compact ? 10 : 18);
    const chamberW = Math.max(220, midRight - midLeft);
    const chamberX = midLeft;

    const usableMidH = Math.max(180, h - topHudH - bottomBarH - padY * 2 - 12);
    const seesawH = compact ? Math.round(usableMidH * 0.29) : Math.round(usableMidH * 0.27);
    const chamberH = Math.max(115, usableMidH - seesawH - (compact ? 16 : 24));
    const chamberY = topHudH + padY + (compact ? 6 : 10);

    const topPipeY = chamberY + 14;
    const bottomPipeY = chamberY + chamberH - 14;
    const seesawCenterX = chamberX + chamberW / 2;
    const seesawCenterY = chamberY + chamberH + seesawH * 0.56 + (compact ? 6 : 10);
    const seesawW = Math.min(chamberW * 0.88, 480);

    // Bottom thermal slider track
    const tempBtnW = compact ? 66 : 82;
    const tempTrackX = padX + tempBtnW + 14;
    const tempTrackW = Math.max(110, Math.min(260, Math.round(w * 0.23)));
    const tempTrackY = h - padY - bottomBarH * 0.5;

    this.layout = {
      w,
      h,
      compact,
      padX,
      padY,
      topHudH,
      bottomBarH,
      leftColX,
      leftColW,
      rightColX,
      rightColW,
      chamberX,
      chamberY,
      chamberW,
      chamberH,
      topPipeY,
      bottomPipeY,
      seesawCenterX,
      seesawCenterY,
      seesawW,
      tempTrackX,
      tempTrackY,
      tempTrackW,
    };

    // Scale backdrop to cover viewport cleanly
    this.bgImage.setPosition(w / 2, h / 2);
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setScale(bgScale);

    this.flashOverlay.setSize(w, h);

    // Top HUD positioning (clear of mobile top-left host menu)
    const portraitSafeOffset = compact && h < 450 ? 48 : 0;
    const portSize = compact ? 44 : 58;
    const portX = padX + portraitSafeOffset + portSize / 2 + 4;
    const portY = padY + topHudH * 0.5;
    this.strategistPortrait.setPosition(portX, portY).setScale(portSize / 256);

    this.hudPhaseText
      .setPosition(portX + portSize / 2 + 10, padY + (compact ? 8 : 12))
      .setFontSize(compact ? '12px' : '14px');

    // Center equation banner
    const centerX = chamberX + chamberW / 2;
    this.hudEqText
      .setPosition(centerX, padY + (compact ? 4 : 8))
      .setFontSize(compact ? '15px' : '20px');
    this.hudEnthalpyText
      .setPosition(centerX, padY + (compact ? 23 : 33))
      .setFontSize(compact ? '10px' : '12px');

    // Right stats & mute button
    const muteW = compact ? 54 : 62;
    const muteX = w - padX - muteW / 2;
    const muteY = padY + topHudH * 0.5;
    this.muteBtnText.setPosition(muteX, muteY).setFontSize(compact ? '11px' : '12px');
    this.muteBtnZone.setPosition(muteX, muteY).setSize(muteW, Math.max(36, topHudH * 0.65));

    const statsRightX = w - padX - muteW - 12;
    this.hudScoreText
      .setPosition(statsRightX, padY + (compact ? 4 : 8))
      .setFontSize(compact ? '13px' : '16px');
    this.hudBonusText
      .setPosition(statsRightX, padY + (compact ? 20 : 28))
      .setFontSize(compact ? '10px' : '12px');
    this.hudTimerText
      .setPosition(statsRightX - (compact ? 92 : 124), padY + (compact ? 4 : 8))
      .setFontSize(compact ? '13px' : '16px');
    this.hudContainText
      .setPosition(statsRightX - (compact ? 92 : 124), padY + (compact ? 20 : 28))
      .setFontSize(compact ? '10px' : '12px');

    // Left Column: Reactant Valves
    const leftCx = leftColX + leftColW / 2;
    const colTop = chamberY;
    const colBot = chamberY + chamberH + seesawH * 0.85;
    const colSpan = colBot - colTop;
    const valveScale = compact ? 0.2 : 0.31;

    this.leftHeaderTxt.setPosition(leftCx, colTop + 4).setFontSize(compact ? '11px' : '13px');

    const v1Y = colTop + colSpan * (compact ? 0.29 : 0.31);
    this.valveR1Sprite.setPosition(leftCx, v1Y).setScale(valveScale);
    this.valveR1Zone.setPosition(leftCx, v1Y).setSize(Math.max(64, leftColW * 0.85), Math.max(60, colSpan * 0.36));
    this.valveR1Label.setPosition(leftCx, v1Y + (compact ? 25 : 42)).setFontSize(compact ? '11px' : '14px');
    this.valveR1Count.setPosition(leftCx, v1Y + (compact ? 38 : 59)).setFontSize(compact ? '10px' : '12px');

    const v2Y = colTop + colSpan * (compact ? 0.72 : 0.74);
    this.valveR2Sprite.setPosition(leftCx, v2Y).setScale(valveScale);
    this.valveR2Zone.setPosition(leftCx, v2Y).setSize(Math.max(64, leftColW * 0.85), Math.max(60, colSpan * 0.36));
    this.valveR2Label.setPosition(leftCx, v2Y + (compact ? 25 : 42)).setFontSize(compact ? '11px' : '14px');
    this.valveR2Count.setPosition(leftCx, v2Y + (compact ? 38 : 59)).setFontSize(compact ? '10px' : '12px');

    // Right Column: Pressure Controls, Harvest Valve, Turbo Catalyst
    const rightCx = rightColX + rightColW / 2;
    this.rightHeaderTxt.setPosition(rightCx, colTop + 4).setFontSize(compact ? '11px' : '13px');

    // Pressure row
    const pressY = colTop + colSpan * (compact ? 0.16 : 0.18);
    const pBtnOff = Math.min(54, rightColW * 0.32);
    this.pressValueTxt.setPosition(rightCx, pressY).setFontSize(compact ? '13px' : '15px');
    this.pressMinusTxt.setPosition(rightCx - pBtnOff, pressY).setFontSize(compact ? '20px' : '24px');
    this.pressPlusTxt.setPosition(rightCx + pBtnOff, pressY).setFontSize(compact ? '20px' : '24px');
    this.pressMinusZone.setPosition(rightCx - pBtnOff, pressY).setSize(44, 44);
    this.pressPlusZone.setPosition(rightCx + pBtnOff, pressY).setSize(44, 44);

    // Product Harvest Valve
    const vProdY = colTop + colSpan * (compact ? 0.41 : 0.48);
    this.valveProdSprite.setPosition(rightCx, vProdY).setScale(compact ? 0.175 : valveScale * 0.92);
    this.valveProdZone.setPosition(rightCx, vProdY).setSize(Math.max(64, rightColW * 0.85), Math.max(52, colSpan * 0.27));
    this.valveProdLabel.setPosition(rightCx, vProdY + (compact ? 21 : 39)).setFontSize(compact ? '10px' : '13px');
    this.valveProdCount.setPosition(rightCx, vProdY + (compact ? 33 : 55)).setFontSize(compact ? '10px' : '12px');

    // Turbo Catalyst Core
    const catY = colTop + colSpan * (compact ? 0.77 : 0.81);
    const catScale = compact ? 0.185 : 0.31;
    this.catalystAura.setPosition(rightCx, catY).setRadius(compact ? 24 : 40);
    this.catalystSprite.setPosition(rightCx, catY).setScale(catScale);
    this.catalystZone.setPosition(rightCx, catY).setSize(Math.max(72, rightColW * 0.88), Math.max(58, colSpan * 0.3));
    this.catalystTitleTxt.setPosition(rightCx, catY + (compact ? 23 : 39)).setFontSize(compact ? '10px' : '13px');
    this.catalystSubTxt.setPosition(rightCx, catY + (compact ? 35 : 55)).setFontSize(compact ? '9px' : '10px');

    // Chamber Yield Overlay (positioned cleanly below the top flow pipe)
    this.chamberYieldTxt
      .setPosition(chamberX + chamberW - 14, chamberY + (compact ? 25 : 28))
      .setFontSize(compact ? '14px' : '17px');
    this.chamberTargetTxt
      .setPosition(chamberX + chamberW - 14, chamberY + (compact ? 41 : 49))
      .setFontSize(compact ? '10px' : '11px');

    // Bottom Thermal & Comms Bar
    const coolX = padX + tempBtnW / 2;
    const heatX = tempTrackX + tempTrackW + 14 + tempBtnW / 2;
    this.tempCoolTxt.setPosition(coolX, tempTrackY).setFontSize(compact ? '12px' : '14px');
    this.tempCoolZone.setPosition(coolX, tempTrackY).setSize(tempBtnW, Math.max(40, bottomBarH * 0.72));
    this.tempHeatTxt.setPosition(heatX, tempTrackY).setFontSize(compact ? '12px' : '14px');
    this.tempHeatZone.setPosition(heatX, tempTrackY).setSize(tempBtnW, Math.max(40, bottomBarH * 0.72));
    this.tempTrackZone.setPosition(tempTrackX + tempTrackW / 2, tempTrackY).setSize(tempTrackW + 12, 44);

    const tempReadoutX = heatX + tempBtnW / 2 + (compact ? 32 : 42);
    this.tempValTxt.setPosition(tempReadoutX, tempTrackY).setFontSize(compact ? '12px' : '14px');

    const commsX = tempReadoutX + (compact ? 34 : 44);
    const commsMaxW = Math.max(120, w - padX - commsX - 10);
    this.commsTxt
      .setPosition(commsX, tempTrackY)
      .setFontSize(compact ? '12px' : '14px')
      .setWordWrapWidth(commsMaxW, true);

    // Center overlays & scale to fit cleanly on mobile
    const overlayScale = Math.min(1, (w - 32) / 640, (h - 24) / 420);
    this.titleContainer.setPosition(w / 2, h / 2).setScale(overlayScale);
    this.modalContainer.setPosition(w / 2, h / 2).setScale(Math.min(1, (w - 32) / 560, (h - 24) / 310));

    // Reposition active leak visuals
    for (const leak of this.sim.leaks) {
      const vis = this.leakVisuals.get(leak.id);
      if (vis) {
        const lx = chamberX + chamberW * leak.normX;
        const ly = leak.pipe === 'top' ? topPipeY : bottomPipeY;
        vis.container.setPosition(lx, ly);
      }
    }
  }

  private getPistonBottomY(): number {
    const t = Phaser.Math.Clamp((this.sim.pressureAtm - 0.5) / 3.5, 0, 1);
    return this.layout.chamberY + this.layout.chamberH * (0.22 + t * 0.36);
  }

  private syncMolecules(resetPositions: boolean): void {
    const totalConc = Math.max(0.1, this.sim.r1Conc + this.sim.r2Conc + this.sim.prodConc);
    const targetTotal = this.layout.compact ? 30 : 42;
    const targetR1 = Math.max(2, Math.round((this.sim.r1Conc / totalConc) * targetTotal));
    const targetR2 = Math.max(2, Math.round((this.sim.r2Conc / totalConc) * targetTotal));
    const targetProd = Math.max(2, targetTotal - targetR1 - targetR2);

    const pistonY = this.getPistonBottomY();
    const minX = this.layout.chamberX + 18;
    const maxX = this.layout.chamberX + this.layout.chamberW - 18;
    const minY = pistonY + 14;
    const maxY = this.layout.chamberY + this.layout.chamberH - 18;

    if (resetPositions || this.molecules.length === 0) {
      this.molecules = [];
      const spawn = (kind: 'r1' | 'r2' | 'prod', count: number) => {
        for (let i = 0; i < count; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 45 + Math.random() * 55;
          this.molecules.push({
            kind,
            x: Phaser.Math.FloatBetween(minX, maxX),
            y: Phaser.Math.FloatBetween(minY, Math.max(minY + 10, maxY)),
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            angle: Math.random() * Math.PI * 2,
            vAngle: Phaser.Math.FloatBetween(-2.2, 2.2),
            flash: 0,
          });
        }
      };
      spawn('r1', targetR1);
      spawn('r2', targetR2);
      spawn('prod', targetProd);
      return;
    }

    // Smoothly convert molecules to match current Le Chatelier counts
    const countKind = (k: 'r1' | 'r2' | 'prod') => this.molecules.filter((m) => m.kind === k).length;
    const convertOne = (from: 'r1' | 'r2' | 'prod', to: 'r1' | 'r2' | 'prod') => {
      const m = this.molecules.find((item) => item.kind === from);
      if (m) {
        m.kind = to;
        m.flash = 1.0;
      }
    };

    const curProd = countKind('prod');
    if (curProd < targetProd) {
      const donor: 'r1' | 'r2' = countKind('r1') >= countKind('r2') ? 'r1' : 'r2';
      convertOne(donor, 'prod');
    } else if (curProd > targetProd) {
      const dest: 'r1' | 'r2' = countKind('r1') <= countKind('r2') ? 'r1' : 'r2';
      convertOne('prod', dest);
    }
  }

  private createLeakVisual(leak: PipeLeak): void {
    const lx = this.layout.chamberX + this.layout.chamberW * leak.normX;
    const ly = leak.pipe === 'top' ? this.layout.topPipeY : this.layout.bottomPipeY;

    const container = this.add.container(lx, ly).setDepth(16);
    const ring = this.add.circle(0, 0, 28, 0xef4444, 0.22).setStrokeStyle(3, 0xf87171, 0.95);
    const wheel = this.add.image(0, 0, 'valve_wheel').setScale(0.18).setTint(0xfca5a5);
    const badge = this.add
      .text(0, -34, 'TAP TO SEAL!', {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#fef2f2',
        backgroundColor: '#b91c1c',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5);

    const hitZone = this.add
      .zone(0, 0, 74, 74)
      .setInteractive({ useHandCursor: true });

    hitZone.on('pointerdown', () => {
      this.sim.sealLeak(leak.id);
    });

    container.add([ring, wheel, badge, hitZone]);
    this.leakVisuals.set(leak.id, { leakId: leak.id, container, ring, wheel, badge, hitZone });
  }

  private removeLeakVisual(leakId: number): void {
    const vis = this.leakVisuals.get(leakId);
    if (!vis) return;
    vis.container.destroy();
    this.leakVisuals.delete(leakId);
  }

  private clearAllLeakVisuals(): void {
    for (const vis of this.leakVisuals.values()) {
      vis.container.destroy();
    }
    this.leakVisuals.clear();
  }

  private triggerGreenFlash(bonusPts: number, count: number): void {
    this.greenFlashAlpha = 0.34;
    this.sfx.play('sfx_success', 0.42);
    this.spawnChamberBurst(0x34d399, 18);
    const popupY = Math.min(
      this.layout.chamberY + this.layout.chamberH - 36,
      this.getPistonBottomY() + 34
    );
    this.spawnPopup(
      this.layout.chamberX + this.layout.chamberW / 2,
      popupY,
      `EQUILIBRIUM YIELD +${bonusPts} (×${count})`,
      '#6ee7b7'
    );
    if (navigator.vibrate) navigator.vibrate(12);
  }

  private spawnChamberBurst(color: number, count: number): void {
    const cx = this.layout.chamberX + this.layout.chamberW / 2;
    const cy = this.layout.chamberY + this.layout.chamberH * 0.6;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 130;
      this.sparks.push({
        x: cx + Phaser.Math.FloatBetween(-this.layout.chamberW * 0.3, this.layout.chamberW * 0.3),
        y: cy + Phaser.Math.FloatBetween(-25, 25),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.35,
        color,
        radius: 2.5 + Math.random() * 3.5,
      });
    }
  }

  private spawnPopup(x: number, y: number, label: string, color: string): void {
    const txt = this.add
      .text(x, y, label, {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: this.layout.compact ? '13px' : '16px',
        fontStyle: 'bold',
        color,
        stroke: '#041019',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(22);
    this.popups.push({ text: txt, vy: -42, life: 0, maxLife: 1.05 });
  }

  public update(_time: number, deltaMs: number): void {
    if (this.paused) return;
    const dt = Math.min(0.05, deltaMs / 1000);
    this.stepSimulation(dt);
  }

  private stepSimulation(dt: number): void {
    this.sim.step(dt);
    this.syncMolecules(false);

    // Update flow pulse phase
    const avgRate = Math.max(0.25, (this.sim.rateFwd + this.sim.rateRev) * 0.5);
    this.pipeFlowPhase += dt * (1.2 + Math.min(4.5, avgRate * 0.65));

    // Update molecule physics inside compressed chamber
    const pistonY = this.getPistonBottomY();
    const minX = this.layout.chamberX + 16;
    const maxX = this.layout.chamberX + this.layout.chamberW - 16;
    const minY = pistonY + 12;
    const maxY = this.layout.chamberY + this.layout.chamberH - 16;
    const thermalMult = 0.55 + ((this.sim.tempC - 150) / 550) * 1.65;
    const catSpeedMult = this.sim.catalystActive ? 1.45 : 1.0;

    for (const m of this.molecules) {
      m.x += m.vx * thermalMult * catSpeedMult * dt;
      m.y += m.vy * thermalMult * catSpeedMult * dt;
      m.angle += m.vAngle * dt;
      if (m.flash > 0) m.flash = Math.max(0, m.flash - dt * 2.5);

      if (m.x < minX) {
        m.x = minX;
        m.vx = Math.abs(m.vx);
      } else if (m.x > maxX) {
        m.x = maxX;
        m.vx = -Math.abs(m.vx);
      }
      if (m.y < minY) {
        m.y = minY;
        m.vy = Math.abs(m.vy);
      } else if (m.y > maxY) {
        m.y = maxY;
        m.vy = -Math.abs(m.vy);
      }
    }

    // Spawn hissing leak gas sparks
    for (const leak of this.sim.leaks) {
      const vis = this.leakVisuals.get(leak.id);
      if (vis) {
        vis.wheel.angle += dt * 160;
        const pulse = 1 + Math.sin(this.time.now * 0.015) * 0.22;
        vis.ring.setScale(pulse);
      }
      if (Math.random() < 0.45) {
        const lx = this.layout.chamberX + this.layout.chamberW * leak.normX;
        const ly = leak.pipe === 'top' ? this.layout.topPipeY : this.layout.bottomPipeY;
        this.sparks.push({
          x: lx,
          y: ly,
          vx: Phaser.Math.FloatBetween(-35, 35),
          vy: leak.pipe === 'top' ? Phaser.Math.FloatBetween(-95, -35) : Phaser.Math.FloatBetween(35, 95),
          life: 0,
          maxLife: 0.45,
          color: 0xf87171,
          radius: 3.5,
        });
      }
    }

    // Update sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life += dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.life >= s.maxLife) {
        this.sparks.splice(i, 1);
      }
    }

    // Update popups
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const p = this.popups[i];
      p.life += dt;
      p.text.y += p.vy * dt;
      p.text.setAlpha(Math.max(0, 1 - p.life / p.maxLife));
      if (p.life >= p.maxLife) {
        p.text.destroy();
        this.popups.splice(i, 1);
      }
    }

    // Decay green yield flash
    if (this.greenFlashAlpha > 0) {
      this.greenFlashAlpha = Math.max(0, this.greenFlashAlpha - dt * 0.9);
    }
    this.flashOverlay.setAlpha(this.greenFlashAlpha);

    // Update piston sprite position
    const pistonScale = Math.min((this.layout.chamberW - 22) / 360, this.layout.compact ? 0.55 : 0.78);
    this.pistonSprite
      .setPosition(this.layout.chamberX + this.layout.chamberW / 2, pistonY + 4)
      .setScale(pistonScale);
    this.pistonDragZone
      .setPosition(this.layout.chamberX + this.layout.chamberW / 2, pistonY + 14)
      .setSize(this.layout.chamberW - 18, 56);

    // Catalyst aura animation
    if (this.sim.catalystActive) {
      const a = 0.25 + Math.sin(this.time.now * 0.009) * 0.14;
      this.catalystAura.setFillStyle(0x10b981, a).setStrokeStyle(2, 0xfbbf24, 0.9);
      this.catalystSprite.setTint(0xd1fae5);
    } else {
      this.catalystAura.setFillStyle(0x0f172a, 0.0).setStrokeStyle(0, 0x000000, 0);
      this.catalystSprite.clearTint();
    }

    this.renderSchematic();
    this.updateHudTexts();
  }

  private renderSchematic(): void {
    const L = this.layout;
    const p = this.sim.phase;

    // 1. Structural panels & chamber frame
    const sg = this.schematicGfx;
    sg.clear();

    const hg = this.topHudGfx;
    hg.clear();

    // Top HUD backing plate (opaque enough to cleanly mask piston rods)
    hg.fillStyle(0x07131f, 0.97);
    hg.fillRoundedRect(L.padX, L.padY, L.w - L.padX * 2, L.topHudH, 10);
    hg.lineStyle(1.5, 0x22d3ee, 0.55);
    hg.strokeRoundedRect(L.padX, L.padY, L.w - L.padX * 2, L.topHudH, 10);

    // Strategist portrait ring
    hg.lineStyle(2, 0x38bdf8, 0.85);
    hg.strokeCircle(this.strategistPortrait.x, this.strategistPortrait.y, L.compact ? 23 : 30);

    // Batch Progress Bar inside Top HUD center
    const barW = Math.min(340, L.chamberW * 0.85);
    const barH = L.compact ? 8 : 10;
    const barX = L.chamberX + L.chamberW / 2 - barW / 2;
    const barY = L.padY + L.topHudH - barH - (L.compact ? 7 : 10);
    hg.fillStyle(0x0f2538, 1);
    hg.fillRoundedRect(barX, barY, barW, barH, 4);
    const fillW = Math.max(0, (this.sim.batchProgressPct / 100) * barW);
    if (fillW > 1) {
      hg.fillStyle(this.sim.isOptimalYield ? 0x34d399 : 0x38bdf8, 1);
      hg.fillRoundedRect(barX, barY, fillW, barH, 4);
    }
    hg.lineStyle(1, 0x67e8f9, 0.45);
    hg.strokeRoundedRect(barX, barY, barW, barH, 4);

    // Mute button plate
    hg.fillStyle(0x0d2133, 0.95);
    hg.fillRoundedRect(
      this.muteBtnZone.x - this.muteBtnZone.width / 2,
      this.muteBtnZone.y - this.muteBtnZone.height / 2,
      this.muteBtnZone.width,
      this.muteBtnZone.height,
      6
    );
    hg.lineStyle(1.5, this.sfx.isMuted() ? 0xf87171 : 0x38bdf8, 0.7);
    hg.strokeRoundedRect(
      this.muteBtnZone.x - this.muteBtnZone.width / 2,
      this.muteBtnZone.y - this.muteBtnZone.height / 2,
      this.muteBtnZone.width,
      this.muteBtnZone.height,
      6
    );

    // Left & Right Control Column plates
    const colH = L.h - L.topHudH - L.bottomBarH - L.padY * 2 - 14;
    sg.fillStyle(0x081523, 0.82);
    sg.fillRoundedRect(L.leftColX, L.chamberY, L.leftColW, colH, 10);
    sg.lineStyle(1.5, 0x38bdf8, 0.35);
    sg.strokeRoundedRect(L.leftColX, L.chamberY, L.leftColW, colH, 10);

    sg.fillStyle(0x081523, 0.82);
    sg.fillRoundedRect(L.rightColX, L.chamberY, L.rightColW, colH, 10);
    sg.lineStyle(1.5, 0x34d399, 0.35);
    sg.strokeRoundedRect(L.rightColX, L.chamberY, L.rightColW, colH, 10);

    // Pressure - / + button plates
    for (const zone of [this.pressMinusZone, this.pressPlusZone]) {
      sg.fillStyle(0x10293e, 0.95);
      sg.fillRoundedRect(zone.x - 18, zone.y - 17, 36, 34, 6);
      sg.lineStyle(1.5, 0x38bdf8, 0.65);
      sg.strokeRoundedRect(zone.x - 18, zone.y - 17, 36, 34, 6);
    }

    // Reactor Chamber Glass & Thermal Glow
    const normT = Phaser.Math.Clamp((this.sim.tempC - 150) / 550, 0, 1);
    const chamberTint = normT > 0.55 ? 0x261510 : normT < 0.35 ? 0x091f30 : 0x0b1c2a;
    sg.fillStyle(chamberTint, 0.88);
    sg.fillRoundedRect(L.chamberX, L.chamberY, L.chamberW, L.chamberH, 12);

    // Subtle compressed volume tint below piston
    const pistonY = this.getPistonBottomY();
    sg.fillStyle(this.sim.isOptimalYield ? 0x064e3b : 0x0c2438, 0.38);
    sg.fillRect(
      L.chamberX + 4,
      pistonY,
      L.chamberW - 8,
      Math.max(0, L.chamberY + L.chamberH - pistonY - 4)
    );

    // Chamber outer rim (glows emerald when hitting target yield!)
    const rimColor = this.sim.leaks.length > 0 ? 0xef4444 : this.sim.isOptimalYield ? 0x34d399 : 0x22d3ee;
    sg.lineStyle(this.sim.isOptimalYield ? 3 : 2, rimColor, 0.9);
    sg.strokeRoundedRect(L.chamberX, L.chamberY, L.chamberW, L.chamberH, 12);

    // Bottom Bar backing plate
    const botY = L.h - L.padY - L.bottomBarH;
    sg.fillStyle(0x07131f, 0.9);
    sg.fillRoundedRect(L.padX, botY, L.w - L.padX * 2, L.bottomBarH, 10);
    sg.lineStyle(1.5, 0x22d3ee, 0.4);
    sg.strokeRoundedRect(L.padX, botY, L.w - L.padX * 2, L.bottomBarH, 10);

    // Cool / Heat buttons
    sg.fillStyle(0x0c2c44, 0.95);
    sg.fillRoundedRect(
      this.tempCoolZone.x - this.tempCoolZone.width / 2,
      this.tempCoolZone.y - 18,
      this.tempCoolZone.width,
      36,
      7
    );
    sg.lineStyle(1.5, 0x38bdf8, 0.8);
    sg.strokeRoundedRect(
      this.tempCoolZone.x - this.tempCoolZone.width / 2,
      this.tempCoolZone.y - 18,
      this.tempCoolZone.width,
      36,
      7
    );

    sg.fillStyle(0x3a1c0d, 0.95);
    sg.fillRoundedRect(
      this.tempHeatZone.x - this.tempHeatZone.width / 2,
      this.tempHeatZone.y - 18,
      this.tempHeatZone.width,
      36,
      7
    );
    sg.lineStyle(1.5, 0xfb923c, 0.8);
    sg.strokeRoundedRect(
      this.tempHeatZone.x - this.tempHeatZone.width / 2,
      this.tempHeatZone.y - 18,
      this.tempHeatZone.width,
      36,
      7
    );

    // Thermal slider track + knob
    sg.fillStyle(0x132638, 1);
    sg.fillRoundedRect(L.tempTrackX, L.tempTrackY - 6, L.tempTrackW, 12, 6);
    const knobX = L.tempTrackX + normT * L.tempTrackW;
    sg.fillStyle(normT < 0.45 ? 0x38bdf8 : normT > 0.65 ? 0xfb923c : 0xfbbf24, 1);
    sg.fillRoundedRect(L.tempTrackX, L.tempTrackY - 6, Math.max(8, knobX - L.tempTrackX), 12, 6);
    sg.fillStyle(0xf8fafc, 1);
    sg.fillCircle(knobX, L.tempTrackY, 10);
    sg.lineStyle(2, 0x0f172a, 1);
    sg.strokeCircle(knobX, L.tempTrackY, 10);

    // 2. Dual Pulsing Flow Pipes (Top = Forward cyan-emerald, Bottom = Reverse amber)
    const pg = this.pipeGfx;
    pg.clear();

    const pipeLeft = L.leftColX + L.leftColW - 4;
    const pipeRight = L.rightColX + 4;
    const pipeSpan = pipeRight - pipeLeft;

    // Top pipe casing
    pg.fillStyle(0x0f2536, 0.95);
    pg.fillRect(pipeLeft, L.topPipeY - 7, pipeSpan, 14);
    pg.lineStyle(1.5, 0x38bdf8, 0.75);
    pg.strokeRect(pipeLeft, L.topPipeY - 7, pipeSpan, 14);

    // Bottom pipe casing
    pg.fillStyle(0x1c1b18, 0.95);
    pg.fillRect(pipeLeft, L.bottomPipeY - 7, pipeSpan, 14);
    pg.lineStyle(1.5, 0xfbbf24, 0.7);
    pg.strokeRect(pipeLeft, L.bottomPipeY - 7, pipeSpan, 14);

    // Animated pulsing energy beads along top pipe (left -> right)
    const segCount = 12;
    const fwdAlpha = Phaser.Math.Clamp(0.35 + this.sim.rateFwd * 0.25, 0.35, 1.0);
    const revAlpha = Phaser.Math.Clamp(0.35 + this.sim.rateRev * 0.25, 0.35, 1.0);
    for (let i = 0; i < segCount; i++) {
      const fNorm = ((i / segCount) + this.pipeFlowPhase * 0.14) % 1;
      const fx = pipeLeft + fNorm * pipeSpan;
      pg.fillStyle(this.sim.catalystActive ? 0x6ee7b7 : 0x38bdf8, fwdAlpha);
      pg.fillRoundedRect(fx - 10, L.topPipeY - 3, 20, 6, 3);

      const rNorm = 1 - (((i / segCount) + this.pipeFlowPhase * 0.12) % 1);
      const rx = pipeLeft + rNorm * pipeSpan;
      pg.fillStyle(0xfbbf24, revAlpha);
      pg.fillRoundedRect(rx - 9, L.bottomPipeY - 3, 18, 6, 3);
    }

    // 3. Color-coded Molecule Clouds inside chamber
    const mg = this.moleculeGfx;
    mg.clear();
    for (const m of this.molecules) {
      const spec = m.kind === 'r1' ? p.reactant1 : m.kind === 'r2' ? p.reactant2 : p.product;
      const r = L.compact ? spec.radius * 0.8 : spec.radius;

      // Soft glow halo
      mg.fillStyle(spec.color, m.flash > 0 ? 0.5 : 0.2);
      mg.fillCircle(m.x, m.y, r * (1.5 + m.flash * 0.7));

      // Multi-atom bonded geometry
      if (spec.atomCount === 2) {
        const dx = Math.cos(m.angle) * (r * 0.55);
        const dy = Math.sin(m.angle) * (r * 0.55);
        mg.fillStyle(spec.color, 0.95);
        mg.fillCircle(m.x - dx, m.y - dy, r * 0.62);
        mg.fillCircle(m.x + dx, m.y + dy, r * 0.62);
        mg.fillStyle(0xffffff, 0.45);
        mg.fillCircle(m.x - dx - 1.5, m.y - dy - 1.5, r * 0.22);
      } else {
        // Central atom + satellite bonded atoms (NH3, SO3, Dye, CH3OH)
        mg.fillStyle(spec.color, 0.96);
        mg.fillCircle(m.x, m.y, r * 0.72);
        const satCount = Math.min(3, spec.atomCount - 1);
        for (let s = 0; s < satCount; s++) {
          const sa = m.angle + (s * Math.PI * 2) / satCount;
          const sx = m.x + Math.cos(sa) * (r * 0.82);
          const sy = m.y + Math.sin(sa) * (r * 0.82);
          mg.fillStyle(0xe2e8f0, 0.92);
          mg.fillCircle(sx, sy, r * 0.36);
        }
      }
    }

    // 4. Equilibrium Seesaw & Forward/Reverse Rate Arrows
    const eg = this.seesawGfx;
    eg.clear();
    const cx = L.seesawCenterX;
    const cy = L.seesawCenterY;
    const halfW = L.seesawW * 0.5;
    const ang = this.sim.seesawAngle;

    // Fulcrum triangle
    eg.fillStyle(0x1e3a52, 0.95);
    eg.fillTriangle(cx, cy + 2, cx - 18, cy + 26, cx + 18, cy + 26);
    eg.lineStyle(1.5, 0x38bdf8, 0.85);
    eg.strokeTriangle(cx, cy + 2, cx - 18, cy + 26, cx + 18, cy + 26);

    // Tilting beam endpoints
    const lx = cx - Math.cos(ang) * halfW;
    const ly = cy - Math.sin(ang) * halfW;
    const rx = cx + Math.cos(ang) * halfW;
    const ry = cy + Math.sin(ang) * halfW;

    // Beam bar
    eg.lineStyle(7, 0x334155, 1);
    eg.lineBetween(lx, ly, rx, ry);
    eg.lineStyle(2.5, this.sim.isOptimalYield ? 0x34d399 : 0x38bdf8, 0.95);
    eg.lineBetween(lx, ly, rx, ry);

    // Fulcrum pivot pin
    eg.fillStyle(0x67e8f9, 1);
    eg.fillCircle(cx, cy, 6);

    // Left (Reactant) & Right (Product) Tray Plates
    eg.fillStyle(0x0e2a42, 0.95);
    eg.fillRoundedRect(lx - 44, ly - 16, 88, 22, 5);
    eg.lineStyle(1.5, 0x38bdf8, 0.85);
    eg.strokeRoundedRect(lx - 44, ly - 16, 88, 22, 5);

    eg.fillStyle(0x0b2f26, 0.95);
    eg.fillRoundedRect(rx - 44, ry - 16, 88, 22, 5);
    eg.lineStyle(1.5, 0x34d399, 0.9);
    eg.strokeRoundedRect(rx - 44, ry - 16, 88, 22, 5);

    this.seesawLeftTrayTxt.setPosition(lx, ly - 5);
    this.seesawRightTrayTxt.setPosition(rx, ry - 5);

    // Forward Rate Arrow (Top, pointing RIGHT ->)
    const fwdLen = Phaser.Math.Clamp(44 + this.sim.rateFwd * 32, 46, halfW * 0.78);
    const fwdThick = Phaser.Math.Clamp(3 + this.sim.rateFwd * 1.8, 3, 9);
    const fwdY = cy - (L.compact ? 22 : 26);
    eg.lineStyle(fwdThick, 0x34d399, 0.95);
    eg.lineBetween(cx - fwdLen * 0.5, fwdY, cx + fwdLen * 0.5 - 8, fwdY);
    eg.fillStyle(0x34d399, 1);
    eg.fillTriangle(
      cx + fwdLen * 0.5 + 4,
      fwdY,
      cx + fwdLen * 0.5 - 10,
      fwdY - 7,
      cx + fwdLen * 0.5 - 10,
      fwdY + 7
    );
    this.seesawFwdTxt.setPosition(cx, fwdY - (L.compact ? 11 : 13));

    // Reverse Rate Arrow (Bottom, pointing LEFT <-)
    const revLen = Phaser.Math.Clamp(44 + this.sim.rateRev * 32, 46, halfW * 0.78);
    const revThick = Phaser.Math.Clamp(3 + this.sim.rateRev * 1.8, 3, 9);
    const revY = cy + (L.compact ? 22 : 26);
    eg.lineStyle(revThick, 0xfbbf24, 0.95);
    eg.lineBetween(cx + revLen * 0.5, revY, cx - revLen * 0.5 + 8, revY);
    eg.fillStyle(0xfbbf24, 1);
    eg.fillTriangle(
      cx - revLen * 0.5 - 4,
      revY,
      cx - revLen * 0.5 + 10,
      revY - 7,
      cx - revLen * 0.5 + 10,
      revY + 7
    );
    this.seesawRevTxt.setPosition(cx, revY + (L.compact ? 11 : 13));

    // 5. Sparks VFX
    const fg = this.fxGfx;
    fg.clear();
    for (const s of this.sparks) {
      const a = Math.max(0, 1 - s.life / s.maxLife);
      fg.fillStyle(s.color, a);
      fg.fillCircle(s.x, s.y, s.radius * a);
    }
  }

  private updateHudTexts(): void {
    const p = this.sim.phase;
    const shortTitle = p.title.split(' ')[0].toUpperCase();
    this.hudPhaseText.setText(
      this.layout.compact ? `${p.code}\n${shortTitle}` : `${p.code} • ${p.title.toUpperCase()}`
    );
    this.hudEqText.setText(p.equationDisplay);
    this.hudEnthalpyText
      .setText(`${p.deltaHText}  •  BATCH ${Math.round(this.sim.batchProgressPct)}%`)
      .setColor(p.enthalpyType === 'exothermic' ? '#fbbf24' : '#38bdf8');

    this.hudScoreText.setText(`SCORE ${Math.round(this.sim.score)}`);
    this.hudBonusText.setText(`BONUS ×${this.sim.yieldBonusCount}`);

    const secs = Math.ceil(this.sim.timeRemainingSec);
    const mm = Math.floor(secs / 60);
    const ss = secs % 60;
    this.hudTimerText
      .setText(`${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`)
      .setColor(secs <= 15 ? '#f87171' : '#38bdf8');
    this.hudContainText
      .setText(`SEAL ${Math.round(this.sim.containmentPct)}%`)
      .setColor(this.sim.containmentPct < 45 ? '#f87171' : '#67e8f9');

    this.valveR1Label.setText(`+${p.reactant1.formula} SPIKE`).setColor(p.reactant1.hex);
    this.valveR1Count.setText(`${this.sim.r1Conc.toFixed(1)} M`);
    this.valveR2Label.setText(`+${p.reactant2.formula} SPIKE`).setColor(p.reactant2.hex);
    this.valveR2Count.setText(`${this.sim.r2Conc.toFixed(1)} M`);

    this.pressValueTxt.setText(`${this.sim.pressureAtm.toFixed(1)} atm`);
    this.valveProdLabel.setText(`HARVEST ${p.product.formula}`);
    this.valveProdCount.setText(`${this.sim.prodConc.toFixed(1)} M`);

    this.catalystTitleTxt
      .setText(this.sim.catalystActive ? 'CATALYST: ON' : 'CATALYST: OFF')
      .setColor(this.sim.catalystActive ? '#34d399' : '#cbd5e1');
    this.catalystSubTxt.setColor(this.sim.catalystActive ? '#fbbf24' : '#94a3b8');

    this.chamberYieldTxt
      .setText(`YIELD ${Math.round(this.sim.yieldPct)}%`)
      .setColor(this.sim.isOptimalYield ? '#34d399' : '#f8fafc');
    this.chamberTargetTxt.setText(`TARGET ${p.targetYieldPct}%`);

    this.seesawFwdTxt.setText(`FWD → ${this.sim.rateFwd.toFixed(2)}`);
    this.seesawRevTxt.setText(`← REV ${this.sim.rateRev.toFixed(2)}`);
    this.seesawLeftTrayTxt.setText(`R: ${(this.sim.r1Conc + this.sim.r2Conc).toFixed(1)}M`);
    this.seesawRightTrayTxt.setText(`P: ${this.sim.prodConc.toFixed(1)}M`);

    this.tempValTxt
      .setText(`${Math.round(this.sim.tempC)}°C`)
      .setColor(this.sim.tempC < 320 ? '#38bdf8' : this.sim.tempC > 500 ? '#fb923c' : '#fde047');

    const commsColor =
      this.sim.calloutType === 'good'
        ? '#6ee7b7'
        : this.sim.calloutType === 'warn'
        ? '#fca5a5'
        : this.sim.calloutType === 'catalyst'
        ? '#fde047'
        : '#bae6fd';
    this.commsTxt.setText(this.sim.calloutText).setColor(commsColor);
  }

  private registerWindowHandle(): void {
    const handle: GameHandle = {
      get state() {
        return sceneRef.sim.getSnapshot();
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(dt);
        }
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      startGame: () => {
        this.startFromTitle();
      },
      nextPhase: () => {
        this.modalContainer.setVisible(false);
        this.clearAllLeakVisuals();
        this.sim.startNextPhase();
        this.syncMolecules(true);
      },
      restartGame: () => {
        this.titleContainer.setVisible(false);
        this.modalContainer.setVisible(false);
        this.clearAllLeakVisuals();
        this.sim.startNewGame();
        this.syncMolecules(true);
      },
      spikeReactant: (which: 1 | 2) => {
        this.sim.spikeReactant(which);
      },
      extractProduct: () => {
        this.sim.extractProduct();
      },
      setPressure: (atm: number) => {
        this.sim.setPressure(atm);
      },
      setTemperature: (tempC: number) => {
        this.sim.setTemperature(tempC);
      },
      toggleCatalyst: () => {
        this.sim.toggleCatalyst();
      },
      sealActiveLeak: () => this.sim.sealFirstActiveLeak(),
    };
    const sceneRef = this;
    window.game = handle;
  }
}
