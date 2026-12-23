import Phaser from 'phaser';
import {
  ARENA_RADIUS,
  BUFFER_CONVERT_GAIN,
  BUFFER_DEPLOY_COST,
  BUFFER_ENERGY_REGEN_COST,
  BUFFER_FIRE_COOLDOWN_MS,
  BUFFER_PASSIVE_REGEN,
  BUFFER_PROJECTILE_SPEED,
  COLORS,
  CORE_RADIUS,
  ENERGY_PER_HARSH,
  ENERGY_PER_NEUTRALIZE,
  ENERGY_SHIELD_ABSORB_COST,
  FONT_BODY,
  FONT_DISPLAY,
  HITSTOP_HARSH_MS,
  INITIAL_BUFFER,
  INITIAL_ENERGY,
  MAX_BUFFER,
  MAX_ENERGY,
  PH_IMPACT_HARSH,
  PH_IMPACT_NORMAL,
  PH_MAX,
  PH_MIN,
  PH_RECOVERY_ON_NEUTRALIZE,
  PH_TARGET,
  PLAYER_ACCEL,
  PLAYER_DRAG,
  PLAYER_MAX_SPEED,
  PLAYER_RADIUS,
  SURGE_DURATION_SEC,
  SURGE_FORCE_ION,
  SURGE_FORCE_PLAYER,
  SURGE_INTERVAL_MAX,
  SURGE_INTERVAL_MIN,
  SURGE_TELEGRAPH_SEC,
} from '../constants';
import { audioManager } from '../audio';
import { loadRecords, registerAutoSave, saveRecords } from '../platform';
import type { BufferType, FailReason, GameScreen, GameStateSnapshot, IonType } from '../types';

interface IonEntity {
  sprite: Phaser.GameObjects.Sprite;
  label: Phaser.GameObjects.Text;
  ring: Phaser.GameObjects.Arc;
  type: IonType;
  harsh: boolean;
  hp: number;
  maxHp: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  wobblePhase: number;
  baseSpeed: number;
}

interface BufferProjectile {
  sprite: Phaser.GameObjects.Sprite;
  type: BufferType;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  life: number;
}

interface AmbientMote {
  sprite: Phaser.GameObjects.Image;
  x: number;
  y: number;
  speed: number;
  phase: number;
}

export class GameScene extends Phaser.Scene {
  // Core state
  private screen: GameScreen = 'title';
  private paused = false;
  private ph = PH_TARGET;
  private hco3 = INITIAL_BUFFER;
  private h2co3 = INITIAL_BUFFER;
  private energy = INITIAL_ENERGY;
  private score = 0;
  private highScore = 0;
  private bestWave = 1;
  private wave = 1;
  private combo = 0;
  private comboTimer = 0;
  private neutralized = 0;
  private waveNeutralized = 0;
  private waveTarget = 10;
  private failReason: FailReason = 'none';

  // Timers
  private simTime = 0;
  private spawnTimer = 0;
  private fireCooldown = 0;
  private hitStopMs = 0;
  private alarmCooldown = 0;
  private waveBannerTimer = 0;

  // Blood pressure surge state
  private surgeCooldown = 14;
  private surgeState: 'idle' | 'telegraph' | 'active' = 'idle';
  private surgeTimer = 0;
  private surgeAngle = 0;

  // Player state
  private playerX = 0;
  private playerY = 140;
  private playerVx = 0;
  private playerVy = 0;
  private playerAngle = -Math.PI / 2;
  private aimWorldX = 0;
  private aimWorldY = -120;
  private hasPointerAim = false;

  // World display objects
  private bgTile!: Phaser.GameObjects.TileSprite;
  private bgOffsetX = 0;
  private bgOffsetY = 0;
  private worldContainer!: Phaser.GameObjects.Container;
  private worldScale = 0.65;
  private arenaGfx!: Phaser.GameObjects.Graphics;
  private surgeGfx!: Phaser.GameObjects.Graphics;
  private coreSprite!: Phaser.GameObjects.Image;
  private coreAuraGfx!: Phaser.GameObjects.Graphics;
  private playerSprite!: Phaser.GameObjects.Sprite;
  private playerShieldGfx!: Phaser.GameObjects.Graphics;
  private aimGfx!: Phaser.GameObjects.Graphics;

  private ions: IonEntity[] = [];
  private projectiles: BufferProjectile[] = [];
  private motes: AmbientMote[] = [];

  // Input
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
    Q: Phaser.Input.Keyboard.Key;
    E: Phaser.Input.Keyboard.Key;
    SPACE: Phaser.Input.Keyboard.Key;
    SHIFT: Phaser.Input.Keyboard.Key;
    P: Phaser.Input.Keyboard.Key;
    ENTER: Phaser.Input.Keyboard.Key;
    M: Phaser.Input.Keyboard.Key;
  };
  private isTouchDevice = false;
  private joyPointerId: number | null = null;
  private joyOriginX = 0;
  private joyOriginY = 0;
  private joyVecX = 0;
  private joyVecY = 0;
  private joyGfx!: Phaser.GameObjects.Graphics;

  // HUD & Overlays (all in-canvas with scrollFactor 0)
  private hudContainer!: Phaser.GameObjects.Container;
  private vignetteGfx!: Phaser.GameObjects.Graphics;
  private vignetteAlpha = 0;
  private vignetteColor: number = COLORS.coral;

  // HUD elements
  private phMeterGfx!: Phaser.GameObjects.Graphics;
  private phValueText!: Phaser.GameObjects.Text;
  private phStatusText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private waveText!: Phaser.GameObjects.Text;
  private comboText!: Phaser.GameObjects.Text;
  private bannerText!: Phaser.GameObjects.Text;
  private bannerBg!: Phaser.GameObjects.Graphics;

  private bufferPanelGfx!: Phaser.GameObjects.Graphics;
  private hco3Label!: Phaser.GameObjects.Text;
  private hco3ValText!: Phaser.GameObjects.Text;
  private h2co3Label!: Phaser.GameObjects.Text;
  private h2co3ValText!: Phaser.GameObjects.Text;
  private energyLabel!: Phaser.GameObjects.Text;
  private hintText!: Phaser.GameObjects.Text;

  // Top-right mute & pause buttons
  private muteBtnBg!: Phaser.GameObjects.Graphics;
  private muteBtnText!: Phaser.GameObjects.Text;
  private muteBtnZone!: Phaser.GameObjects.Zone;

  // Mobile deploy buttons
  private mobileBtnContainer!: Phaser.GameObjects.Container;
  private mobileHco3Bg!: Phaser.GameObjects.Graphics;
  private mobileH2co3Bg!: Phaser.GameObjects.Graphics;
  private mobileHco3Zone!: Phaser.GameObjects.Zone;
  private mobileH2co3Zone!: Phaser.GameObjects.Zone;
  private mobileHco3Label!: Phaser.GameObjects.Text;
  private mobileH2co3Label!: Phaser.GameObjects.Text;

  // Title & GameOver overlays
  private titleContainer!: Phaser.GameObjects.Container;
  private titlePanelGfx!: Phaser.GameObjects.Graphics;
  private titleStartBtnBg!: Phaser.GameObjects.Graphics;
  private titleStartZone!: Phaser.GameObjects.Zone;
  private titleBestText!: Phaser.GameObjects.Text;
  private titleControlsText!: Phaser.GameObjects.Text;

  private gameOverContainer!: Phaser.GameObjects.Container;
  private gameOverPanelGfx!: Phaser.GameObjects.Graphics;
  private goReasonText!: Phaser.GameObjects.Text;
  private goStatsText!: Phaser.GameObjects.Text;
  private goRestartBtnBg!: Phaser.GameObjects.Graphics;
  private goRestartZone!: Phaser.GameObjects.Zone;

  private unsubscribeAutoSave: (() => void) | null = null;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private viewW = 1280;
  private viewH = 720;

  constructor() {
    super({ key: 'GameScene' });
  }

  init(): void {
    this.screen = 'title';
    this.paused = false;
    this.ph = PH_TARGET;
    this.hco3 = INITIAL_BUFFER;
    this.h2co3 = INITIAL_BUFFER;
    this.energy = INITIAL_ENERGY;
    this.score = 0;
    this.wave = 1;
    this.combo = 0;
    this.comboTimer = 0;
    this.neutralized = 0;
    this.waveNeutralized = 0;
    this.waveTarget = 10;
    this.failReason = 'none';
    this.simTime = 0;
    this.spawnTimer = 1.0;
    this.fireCooldown = 0;
    this.hitStopMs = 0;
    this.alarmCooldown = 0;
    this.waveBannerTimer = 0;
    this.surgeCooldown = 14;
    this.surgeState = 'idle';
    this.surgeTimer = 0;
    this.surgeAngle = 0;
    this.playerX = 0;
    this.playerY = 140;
    this.playerVx = 0;
    this.playerVy = 0;
    this.playerAngle = -Math.PI / 2;
    this.ions = [];
    this.projectiles = [];
    this.motes = [];
    this.joyPointerId = null;
    this.joyVecX = 0;
    this.joyVecY = 0;
    this.vignetteAlpha = 0;
  }

  create(): void {
    this.viewW = this.scale.width || 1280;
    this.viewH = this.scale.height || 720;
    this.isTouchDevice =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window);

    // Disable browser context menu on right-click so RMB deploys H2CO3 cleanly
    this.input.mouse?.disableContextMenu();

    // Hydrate saved records asynchronously (non-blocking)
    loadRecords().then((rec) => {
      this.highScore = rec.highScore;
      this.bestWave = rec.bestWave;
      audioManager.setMuted(rec.muted);
      this.updateMuteLabel();
      this.updateTitleBestText();
    });

    this.unsubscribeAutoSave = registerAutoSave(() => ({
      highScore: Math.max(this.highScore, this.score),
      bestWave: Math.max(this.bestWave, this.wave),
      muted: audioManager.isMuted(),
    }));

    // 1. Background seamless plasma TileSprite (fills 100% of viewport at 1:1 scale)
    this.bgTile = this.add
      .tileSprite(0, 0, this.viewW, this.viewH, 'plasma_vessel')
      .setOrigin(0, 0)
      .setDepth(0);

    // 2. World container centered in viewport and scaled responsively
    this.worldContainer = this.add.container(this.viewW / 2, this.viewH / 2).setDepth(2);

    // Arena membrane & plasma current graphics
    this.arenaGfx = this.add.graphics();
    this.surgeGfx = this.add.graphics();
    this.worldContainer.add([this.arenaGfx, this.surgeGfx]);

    // Ambient plasma motes
    this.spawnAmbientMotes();

    // 3. Central Protected Vessel Core
    this.coreAuraGfx = this.add.graphics();
    this.coreSprite = this.add
      .image(0, 0, 'vessel_core')
      .setOrigin(0.5, 0.5)
      .setScale((CORE_RADIUS * 2.3) / 320);

    // 4. Bio-Guardian Player
    this.playerShieldGfx = this.add.graphics();
    this.aimGfx = this.add.graphics();
    this.playerSprite = this.add
      .sprite(this.playerX, this.playerY, 'bio_guardian_swim', 2)
      .setOrigin(0.5, 0.5)
      .setScale(0.24);
    this.playerSprite.play('guardian_swim');

    this.worldContainer.add([
      this.coreAuraGfx,
      this.coreSprite,
      this.playerShieldGfx,
      this.aimGfx,
      this.playerSprite,
    ]);

    // 5. Build HUD, Title, and GameOver layers (all at crisp 1:1 viewport scale)
    this.buildHUD();
    this.buildMobileControls();
    this.buildTitleOverlay();
    this.buildGameOverOverlay();

    // 7. Input bindings
    this.bindInputs();

    // 8. Responsive layout
    this.layoutAll(this.viewW, this.viewH);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.viewW = gameSize.width;
      this.viewH = gameSize.height;
      this.layoutAll(this.viewW, this.viewH);
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
        this.unsubscribeAutoSave = null;
      }
    });

    // Spawn a few gentle decorative ions for the live animated title background
    this.spawnTitlePreviewIons();

    // Expose window.game handle
    this.exposeGameHandle();
  }

  private spawnAmbientMotes(): void {
    const tints = [COLORS.gold, COLORS.coralBright, COLORS.tealBright];
    for (let i = 0; i < 28; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * (ARENA_RADIUS + 180);
      const x = Math.cos(angle) * dist;
      const y = Math.sin(angle) * dist;
      const sprite = this.add
        .image(x, y, 'glow_dot')
        .setTint(tints[i % tints.length])
        .setAlpha(0.14 + Math.random() * 0.2)
        .setScale(0.12 + Math.random() * 0.22);
      this.worldContainer.add(sprite);
      this.motes.push({
        sprite,
        x,
        y,
        speed: 14 + Math.random() * 24,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  private screenToWorld(sx: number, sy: number): { x: number; y: number } {
    return {
      x: (sx - this.viewW / 2) / this.worldScale,
      y: (sy - this.viewH / 2) / this.worldScale,
    };
  }

  private spawnTitlePreviewIons(): void {
    // Gentle orbiting ions so the title screen is alive
    for (let i = 0; i < 6; i++) {
      const type: IonType = i % 2 === 0 ? 'acid' : 'base';
      const angle = (i / 6) * Math.PI * 2;
      this.createIon(type, false, Math.cos(angle) * 340, Math.sin(angle) * 260);
    }
  }

  private bindInputs(): void {
    const kb = this.input.keyboard;
    if (kb) {
      this.cursors = kb.createCursorKeys();
      this.keys = {
        W: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: kb.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        Q: kb.addKey(Phaser.Input.Keyboard.KeyCodes.Q),
        E: kb.addKey(Phaser.Input.Keyboard.KeyCodes.E),
        SPACE: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
        SHIFT: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
        P: kb.addKey(Phaser.Input.Keyboard.KeyCodes.P),
        ENTER: kb.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER),
        M: kb.addKey(Phaser.Input.Keyboard.KeyCodes.M),
      };

      this.keys.Q.on('down', () => {
        if (this.screen === 'playing' && !this.paused) this.tryDeployBuffer('hco3');
      });
      this.keys.SPACE.on('down', () => {
        audioManager.unlock();
        if (this.screen === 'title') {
          this.startGame();
        } else if (this.screen === 'gameover') {
          this.restartGame();
        } else if (this.screen === 'playing' && !this.paused) {
          this.tryDeployBuffer('hco3');
        }
      });
      this.keys.E.on('down', () => {
        if (this.screen === 'playing' && !this.paused) this.tryDeployBuffer('h2co3');
      });
      this.keys.SHIFT.on('down', () => {
        if (this.screen === 'playing' && !this.paused) this.tryDeployBuffer('h2co3');
      });
      this.keys.ENTER.on('down', () => {
        audioManager.unlock();
        if (this.screen === 'title') this.startGame();
        else if (this.screen === 'gameover') this.restartGame();
      });
      this.keys.P.on('down', () => {
        if (this.screen === 'playing') this.paused = !this.paused;
      });
      this.keys.M.on('down', () => {
        audioManager.unlock();
        audioManager.toggleMute();
        this.updateMuteLabel();
        saveRecords({ highScore: this.highScore, bestWave: this.bestWave, muted: audioManager.isMuted() });
      });
    }

    // Pointer aim + click deploy + touch left-side virtual joystick
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      audioManager.unlock();
      if (pointer.wasTouch) {
        if (!this.isTouchDevice) {
          this.isTouchDevice = true;
          this.layoutAll(this.viewW, this.viewH);
        }
      }

      if (this.screen !== 'playing' || this.paused) return;

      // Ignore clicks in top-right mute button area
      if (pointer.x > this.viewW - 72 && pointer.y < 72) return;

      if (pointer.wasTouch) {
        // Ignore right-side mobile deploy buttons area
        if (pointer.x > this.viewW - 210 && pointer.y > this.viewH - 160) return;
        // Start virtual joystick on touch
        if (this.joyPointerId === null) {
          this.joyPointerId = pointer.id;
          this.joyOriginX = pointer.x;
          this.joyOriginY = pointer.y;
          this.joyVecX = 0;
          this.joyVecY = 0;
        }
      } else {
        // Desktop mouse click: Left = HCO3- (neutralizes Acid H+), Right = H2CO3 (neutralizes Base OH-)
        const worldPt = this.screenToWorld(pointer.x, pointer.y);
        this.aimWorldX = worldPt.x;
        this.aimWorldY = worldPt.y;
        this.hasPointerAim = true;
        if (pointer.rightButtonDown()) {
          this.tryDeployBuffer('h2co3');
        } else {
          this.tryDeployBuffer('hco3');
        }
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing') return;
      if (pointer.wasTouch && pointer.id === this.joyPointerId) {
        const dx = pointer.x - this.joyOriginX;
        const dy = pointer.y - this.joyOriginY;
        const maxR = 54;
        const dist = Math.hypot(dx, dy);
        if (dist > 4) {
          const clamped = Math.min(dist, maxR) / maxR;
          this.joyVecX = (dx / dist) * clamped;
          this.joyVecY = (dy / dist) * clamped;
          this.playerAngle = Math.atan2(dy, dx);
        } else {
          this.joyVecX = 0;
          this.joyVecY = 0;
        }
      } else if (!pointer.wasTouch) {
        const worldPt = this.screenToWorld(pointer.x, pointer.y);
        this.aimWorldX = worldPt.x;
        this.aimWorldY = worldPt.y;
        this.hasPointerAim = true;
      }
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (pointer.id === this.joyPointerId) {
        this.joyPointerId = null;
        this.joyVecX = 0;
        this.joyVecY = 0;
      }
    });
  }

  private buildHUD(): void {
    this.vignetteGfx = this.add.graphics().setScrollFactor(0).setDepth(45);
    this.hudContainer = this.add.container(0, 0).setDepth(50);

    // Top-center pH Meter
    this.phMeterGfx = this.add.graphics();
    this.phValueText = this.add
      .text(0, 0, 'pH 7.40', {
        fontFamily: FONT_DISPLAY,
        fontSize: '20px',
        fontStyle: 'bold',
        color: COLORS.creamHex,
        stroke: '#160912',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5);

    this.phStatusText = this.add
      .text(0, 0, 'HOMEOSTASIS', {
        fontFamily: FONT_DISPLAY,
        fontSize: '12px',
        fontStyle: 'bold',
        color: COLORS.safeHex,
      })
      .setOrigin(0.5, 0.5);

    // Top-left Wave / Score / Combo
    this.waveText = this.add
      .text(0, 0, 'WAVE 1', {
        fontFamily: FONT_DISPLAY,
        fontSize: '18px',
        fontStyle: 'bold',
        color: COLORS.goldHex,
        stroke: '#160912',
        strokeThickness: 4,
      })
      .setOrigin(0, 0);

    this.scoreText = this.add
      .text(0, 0, 'SCORE 0', {
        fontFamily: FONT_DISPLAY,
        fontSize: '16px',
        fontStyle: 'bold',
        color: COLORS.creamHex,
        stroke: '#160912',
        strokeThickness: 3,
      })
      .setOrigin(0, 0);

    this.comboText = this.add
      .text(0, 0, '', {
        fontFamily: FONT_DISPLAY,
        fontSize: '14px',
        fontStyle: 'bold',
        color: COLORS.tealHex,
        stroke: '#160912',
        strokeThickness: 3,
      })
      .setOrigin(0, 0);

    // Center-top event banner (Wave / Blood Pressure Surge)
    this.bannerBg = this.add.graphics();
    this.bannerText = this.add
      .text(0, 0, '', {
        fontFamily: FONT_DISPLAY,
        fontSize: '16px',
        fontStyle: 'bold',
        color: COLORS.goldHex,
        stroke: '#160912',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5);

    // Bottom Buffer Reserves Panel
    this.bufferPanelGfx = this.add.graphics();
    this.hco3Label = this.add
      .text(0, 0, 'HCO₃⁻  (vs H⁺ Acid)', {
        fontFamily: FONT_DISPLAY,
        fontSize: '14px',
        fontStyle: 'bold',
        color: COLORS.goldHex,
      })
      .setOrigin(0, 0.5);

    this.hco3ValText = this.add
      .text(0, 0, '52%', {
        fontFamily: FONT_DISPLAY,
        fontSize: '14px',
        fontStyle: 'bold',
        color: COLORS.creamHex,
      })
      .setOrigin(1, 0.5);

    this.h2co3Label = this.add
      .text(0, 0, 'H₂CO₃  (vs OH⁻ Base)', {
        fontFamily: FONT_DISPLAY,
        fontSize: '14px',
        fontStyle: 'bold',
        color: COLORS.tealHex,
      })
      .setOrigin(0, 0.5);

    this.h2co3ValText = this.add
      .text(0, 0, '52%', {
        fontFamily: FONT_DISPLAY,
        fontSize: '14px',
        fontStyle: 'bold',
        color: COLORS.creamHex,
      })
      .setOrigin(1, 0.5);

    this.energyLabel = this.add
      .text(0, 0, 'SHIELD', {
        fontFamily: FONT_DISPLAY,
        fontSize: '11px',
        fontStyle: 'bold',
        color: COLORS.goldHex,
      })
      .setOrigin(0.5, 0.5);

    this.hintText = this.add
      .text(0, 0, 'LMB / Q: Deploy HCO₃⁻   •   RMB / E: Deploy H₂CO₃', {
        fontFamily: FONT_BODY,
        fontSize: '12px',
        color: COLORS.mutedHex,
      })
      .setOrigin(0.5, 0.5);

    // Mute button top-right
    this.muteBtnBg = this.add.graphics();
    this.muteBtnText = this.add
      .text(0, 0, 'SFX ON', {
        fontFamily: FONT_DISPLAY,
        fontSize: '13px',
        fontStyle: 'bold',
        color: COLORS.creamHex,
      })
      .setOrigin(0.5, 0.5);
    this.muteBtnZone = this.add.zone(0, 0, 68, 38).setInteractive({ useHandCursor: true });
    this.muteBtnZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation?.();
      audioManager.unlock();
      audioManager.toggleMute();
      audioManager.play('ui_click', 0.5, 0);
      this.updateMuteLabel();
      saveRecords({ highScore: this.highScore, bestWave: this.bestWave, muted: audioManager.isMuted() });
    });

    this.joyGfx = this.add.graphics();

    this.hudContainer.add([
      this.phMeterGfx,
      this.phValueText,
      this.phStatusText,
      this.waveText,
      this.scoreText,
      this.comboText,
      this.bannerBg,
      this.bannerText,
      this.bufferPanelGfx,
      this.hco3Label,
      this.hco3ValText,
      this.h2co3Label,
      this.h2co3ValText,
      this.energyLabel,
      this.hintText,
      this.muteBtnBg,
      this.muteBtnText,
      this.muteBtnZone,
      this.joyGfx,
    ]);
    this.hudContainer.setScrollFactor(0, 0, true);
    this.hudContainer.setVisible(false);
  }

  private buildMobileControls(): void {
    this.mobileBtnContainer = this.add.container(0, 0).setDepth(55);

    this.mobileHco3Bg = this.add.graphics();
    this.mobileHco3Label = this.add
      .text(0, 0, 'HCO₃⁻\nvs H⁺', {
        fontFamily: FONT_DISPLAY,
        fontSize: '14px',
        fontStyle: 'bold',
        color: COLORS.creamHex,
        align: 'center',
      })
      .setOrigin(0.5, 0.5);
    this.mobileHco3Zone = this.add.zone(0, 0, 72, 72).setInteractive({ useHandCursor: true });
    this.mobileHco3Zone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation?.();
      audioManager.unlock();
      if (this.screen === 'playing' && !this.paused) this.tryDeployBuffer('hco3');
    });

    this.mobileH2co3Bg = this.add.graphics();
    this.mobileH2co3Label = this.add
      .text(0, 0, 'H₂CO₃\nvs OH⁻', {
        fontFamily: FONT_DISPLAY,
        fontSize: '14px',
        fontStyle: 'bold',
        color: COLORS.creamHex,
        align: 'center',
      })
      .setOrigin(0.5, 0.5);
    this.mobileH2co3Zone = this.add.zone(0, 0, 72, 72).setInteractive({ useHandCursor: true });
    this.mobileH2co3Zone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation?.();
      audioManager.unlock();
      if (this.screen === 'playing' && !this.paused) this.tryDeployBuffer('h2co3');
    });

    this.mobileBtnContainer.add([
      this.mobileHco3Bg,
      this.mobileHco3Label,
      this.mobileHco3Zone,
      this.mobileH2co3Bg,
      this.mobileH2co3Label,
      this.mobileH2co3Zone,
    ]);
    this.mobileBtnContainer.setScrollFactor(0, 0, true);
    this.mobileBtnContainer.setVisible(false);
  }

  private buildTitleOverlay(): void {
    this.titleContainer = this.add.container(0, 0).setDepth(70);
    this.titlePanelGfx = this.add.graphics();

    const titleText = this.add
      .text(0, -112, 'PLASMA BUFFER SHIELD', {
        fontFamily: FONT_DISPLAY,
        fontSize: '42px',
        fontStyle: 'bold',
        color: COLORS.goldHex,
        stroke: '#1a0a16',
        strokeThickness: 6,
      })
      .setOrigin(0.5, 0.5);

    const subText = this.add
      .text(0, -64, 'Maintain bloodstream pH 7.35–7.45 with conjugate buffers', {
        fontFamily: FONT_BODY,
        fontSize: '16px',
        color: COLORS.creamHex,
      })
      .setOrigin(0.5, 0.5);

    const acidRule = this.add
      .text(-138, -14, 'HCO₃⁻  neutralizes  H⁺ Acid', {
        fontFamily: FONT_DISPLAY,
        fontSize: '15px',
        fontStyle: 'bold',
        color: COLORS.coralHex,
      })
      .setOrigin(0.5, 0.5);

    const baseRule = this.add
      .text(138, -14, 'H₂CO₃  neutralizes  OH⁻ Base', {
        fontFamily: FONT_DISPLAY,
        fontSize: '15px',
        fontStyle: 'bold',
        color: COLORS.tealHex,
      })
      .setOrigin(0.5, 0.5);

    const warnRule = this.add
      .text(0, 22, 'Depleting either buffer half breaks capacity and crashes pH!', {
        fontFamily: FONT_BODY,
        fontSize: '14px',
        color: COLORS.goldHex,
      })
      .setOrigin(0.5, 0.5);

    this.titleStartBtnBg = this.add.graphics();
    const startLabel = this.add
      .text(0, 78, 'START PATROL', {
        fontFamily: FONT_DISPLAY,
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#180a14',
      })
      .setOrigin(0.5, 0.5);

    this.titleStartZone = this.add.zone(0, 78, 236, 54).setInteractive({ useHandCursor: true });
    this.titleStartZone.on('pointerdown', () => {
      audioManager.unlock();
      audioManager.play('ui_click', 0.6, 0);
      this.startGame();
    });
    this.titleStartZone.on('pointerover', () => this.drawStartButton(true));
    this.titleStartZone.on('pointerout', () => this.drawStartButton(false));

    this.titleControlsText = this.add
      .text(0, 128, 'WASD / Arrows: Glide   •   LMB / Q: HCO₃⁻   •   RMB / E: H₂CO₃', {
        fontFamily: FONT_BODY,
        fontSize: '13px',
        color: COLORS.mutedHex,
      })
      .setOrigin(0.5, 0.5);

    this.titleBestText = this.add
      .text(0, 154, '', {
        fontFamily: FONT_DISPLAY,
        fontSize: '14px',
        fontStyle: 'bold',
        color: COLORS.goldHex,
      })
      .setOrigin(0.5, 0.5);

    this.titleContainer.add([
      this.titlePanelGfx,
      titleText,
      subText,
      acidRule,
      baseRule,
      warnRule,
      this.titleStartBtnBg,
      startLabel,
      this.titleStartZone,
      this.titleControlsText,
      this.titleBestText,
    ]);
    this.titleContainer.setScrollFactor(0, 0, true);
    this.drawTitlePanel();
    this.drawStartButton(false);
  }

  private drawTitlePanel(): void {
    this.titlePanelGfx.clear();
    this.titlePanelGfx.fillStyle(COLORS.bgPanel, 0.86);
    this.titlePanelGfx.fillRoundedRect(-300, -162, 600, 344, 24);
    this.titlePanelGfx.lineStyle(2, COLORS.gold, 0.55);
    this.titlePanelGfx.strokeRoundedRect(-300, -162, 600, 344, 24);

    // Acid & Base pill plates
    this.titlePanelGfx.fillStyle(COLORS.coral, 0.14);
    this.titlePanelGfx.fillRoundedRect(-268, -32, 260, 36, 12);
    this.titlePanelGfx.lineStyle(1.5, COLORS.coral, 0.55);
    this.titlePanelGfx.strokeRoundedRect(-268, -32, 260, 36, 12);

    this.titlePanelGfx.fillStyle(COLORS.teal, 0.14);
    this.titlePanelGfx.fillRoundedRect(8, -32, 260, 36, 12);
    this.titlePanelGfx.lineStyle(1.5, COLORS.teal, 0.55);
    this.titlePanelGfx.strokeRoundedRect(8, -32, 260, 36, 12);
  }

  private drawStartButton(hover: boolean): void {
    this.titleStartBtnBg.clear();
    this.titleStartBtnBg.fillStyle(hover ? COLORS.goldBright : COLORS.gold, 1);
    this.titleStartBtnBg.fillRoundedRect(-118, 51, 236, 54, 27);
    this.titleStartBtnBg.lineStyle(2, 0xffffff, hover ? 0.9 : 0.45);
    this.titleStartBtnBg.strokeRoundedRect(-118, 51, 236, 54, 27);
  }

  private updateTitleBestText(): void {
    if (this.highScore > 0) {
      this.titleBestText.setText(`BEST SCORE: ${this.highScore}   •   BEST WAVE: ${this.bestWave}`);
    } else {
      this.titleBestText.setText('');
    }
  }

  private buildGameOverOverlay(): void {
    this.gameOverContainer = this.add.container(0, 0).setDepth(75);
    this.gameOverPanelGfx = this.add.graphics();

    const header = this.add
      .text(0, -110, 'HOMEOSTASIS FAILED', {
        fontFamily: FONT_DISPLAY,
        fontSize: '36px',
        fontStyle: 'bold',
        color: COLORS.coralHex,
        stroke: '#160912',
        strokeThickness: 6,
      })
      .setOrigin(0.5, 0.5);

    this.goReasonText = this.add
      .text(0, -64, '', {
        fontFamily: FONT_BODY,
        fontSize: '16px',
        color: COLORS.creamHex,
        align: 'center',
      })
      .setOrigin(0.5, 0.5);

    this.goStatsText = this.add
      .text(0, 0, '', {
        fontFamily: FONT_DISPLAY,
        fontSize: '18px',
        fontStyle: 'bold',
        color: COLORS.goldHex,
        align: 'center',
        lineSpacing: 8,
      })
      .setOrigin(0.5, 0.5);

    this.goRestartBtnBg = this.add.graphics();
    const restartLabel = this.add
      .text(0, 88, 'RESTART PATROL', {
        fontFamily: FONT_DISPLAY,
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#180a14',
      })
      .setOrigin(0.5, 0.5);

    this.goRestartZone = this.add.zone(0, 88, 236, 52).setInteractive({ useHandCursor: true });
    this.goRestartZone.on('pointerdown', () => {
      audioManager.unlock();
      audioManager.play('ui_click', 0.6, 0);
      this.restartGame();
    });
    this.goRestartZone.on('pointerover', () => this.drawRestartButton(true));
    this.goRestartZone.on('pointerout', () => this.drawRestartButton(false));

    this.gameOverContainer.add([
      this.gameOverPanelGfx,
      header,
      this.goReasonText,
      this.goStatsText,
      this.goRestartBtnBg,
      restartLabel,
      this.goRestartZone,
    ]);
    this.gameOverContainer.setScrollFactor(0, 0, true);
    this.gameOverContainer.setVisible(false);

    this.gameOverPanelGfx.fillStyle(COLORS.bgPanel, 0.9);
    this.gameOverPanelGfx.fillRoundedRect(-260, -152, 520, 290, 22);
    this.gameOverPanelGfx.lineStyle(2, COLORS.coral, 0.7);
    this.gameOverPanelGfx.strokeRoundedRect(-260, -152, 520, 290, 22);
    this.drawRestartButton(false);
  }

  private drawRestartButton(hover: boolean): void {
    this.goRestartBtnBg.clear();
    this.goRestartBtnBg.fillStyle(hover ? COLORS.tealBright : COLORS.teal, 1);
    this.goRestartBtnBg.fillRoundedRect(-118, 62, 236, 52, 26);
    this.goRestartBtnBg.lineStyle(2, 0xffffff, hover ? 0.9 : 0.45);
    this.goRestartBtnBg.strokeRoundedRect(-118, 62, 236, 52, 26);
  }

  private updateMuteLabel(): void {
    if (!this.muteBtnText) return;
    this.muteBtnText.setText(audioManager.isMuted() ? 'MUTED' : 'SFX ON');
    this.muteBtnText.setColor(audioManager.isMuted() ? COLORS.mutedHex : COLORS.goldHex);
  }

  private layoutAll(w: number, h: number): void {
    this.bgTile.setSize(w, h);

    // Scale worldContainer to fit the circular arena comfortably while keeping background & HUD 1:1
    const minDim = Math.min(w, h);
    const desiredWorldSpan = ARENA_RADIUS * 2.26;
    this.worldScale = Phaser.Math.Clamp(minDim / desiredWorldSpan, 0.34, 0.96);
    this.worldContainer.setPosition(w / 2, h / 2).setScale(this.worldScale);

    const compact = w < 900 || h < 500;
    const safeTop = compact ? 10 : 16;
    const safeLeft = compact ? 64 : 20; // Leave top-left breathing room for mobile host menu

    // Top-left wave/score
    this.waveText.setPosition(safeLeft, safeTop).setFontSize(compact ? '15px' : '18px');
    this.scoreText.setPosition(safeLeft, safeTop + (compact ? 20 : 24)).setFontSize(compact ? '14px' : '16px');
    this.comboText.setPosition(safeLeft, safeTop + (compact ? 38 : 46));

    // Top-right mute button
    const muteX = w - 48;
    const muteY = safeTop + 19;
    this.muteBtnBg.clear();
    this.muteBtnBg.fillStyle(COLORS.bgPanel, 0.8);
    this.muteBtnBg.fillRoundedRect(muteX - 34, muteY - 19, 68, 38, 12);
    this.muteBtnBg.lineStyle(1.5, COLORS.panelStroke, 0.9);
    this.muteBtnBg.strokeRoundedRect(muteX - 34, muteY - 19, 68, 38, 12);
    this.muteBtnText.setPosition(muteX, muteY);
    this.muteBtnZone.setPosition(muteX, muteY);

    // Top-center pH Meter position
    const phX = w / 2;
    const phY = safeTop;
    this.phValueText.setPosition(phX, phY + (compact ? 14 : 16)).setFontSize(compact ? '16px' : '19px');
    this.phStatusText.setPosition(phX, phY + (compact ? 43 : 50)).setFontSize(compact ? '10px' : '11px');

    // Center-top event banner
    this.bannerText.setPosition(w / 2, phY + (compact ? 70 : 80));

    // Bottom Buffer Panel
    const panelW = compact ? Math.min(w - 220, 420) : Math.min(w - 80, 620);
    const panelX = this.isTouchDevice && compact ? Math.max(16, (w - 190 - panelW) / 2) : (w - panelW) / 2;
    const panelH = compact ? 54 : 70;
    const panelY = h - panelH - (compact ? 10 : 16);

    const barGap = 86;
    const barW = (panelW - 36 - barGap) / 2;
    this.hco3Label.setPosition(panelX + 18, panelY + 16).setFontSize(compact ? '11px' : '13px');
    this.hco3ValText.setPosition(panelX + 18 + barW, panelY + 16).setFontSize(compact ? '11px' : '13px');

    const rightBarX = panelX + 18 + barW + barGap;
    this.h2co3Label.setPosition(rightBarX, panelY + 16).setFontSize(compact ? '11px' : '13px');
    this.h2co3ValText.setPosition(rightBarX + barW, panelY + 16).setFontSize(compact ? '11px' : '13px');

    this.energyLabel.setPosition(panelX + panelW / 2, panelY + 16);

    this.hintText
      .setPosition(panelX + panelW / 2, panelY + panelH - 12)
      .setVisible(!this.isTouchDevice && !compact);

    // Mobile right-side thumb buttons
    const btnR = 36;
    const hco3X = w - 128;
    const hco3Y = h - 56;
    const h2co3X = w - 48;
    const h2co3Y = h - 98;

    this.mobileHco3Bg.clear();
    this.mobileHco3Bg.fillStyle(COLORS.bgPanel, 0.85);
    this.mobileHco3Bg.fillCircle(hco3X, hco3Y, btnR);
    this.mobileHco3Bg.lineStyle(3, COLORS.gold, 0.9);
    this.mobileHco3Bg.strokeCircle(hco3X, hco3Y, btnR);
    this.mobileHco3Label.setPosition(hco3X, hco3Y);
    this.mobileHco3Zone.setPosition(hco3X, hco3Y);

    this.mobileH2co3Bg.clear();
    this.mobileH2co3Bg.fillStyle(COLORS.bgPanel, 0.85);
    this.mobileH2co3Bg.fillCircle(h2co3X, h2co3Y, btnR);
    this.mobileH2co3Bg.lineStyle(3, COLORS.teal, 0.9);
    this.mobileH2co3Bg.strokeCircle(h2co3X, h2co3Y, btnR);
    this.mobileH2co3Label.setPosition(h2co3X, h2co3Y);
    this.mobileH2co3Zone.setPosition(h2co3X, h2co3Y);

    this.mobileBtnContainer.setVisible(this.screen === 'playing' && this.isTouchDevice);

    // Title & Game Over overlays centered and scaled to fit small viewports
    const overlayScale = Math.min(1, (w - 32) / 620, (h - 32) / 370);
    this.titleContainer.setPosition(w / 2, h / 2).setScale(overlayScale);
    this.titleControlsText.setText(
      this.isTouchDevice
        ? 'Drag Left: Glide Bio-Guardian   •   Tap Buttons: Deploy Buffer'
        : 'WASD / Arrows: Glide   •   LMB / Q / Space: HCO₃⁻   •   RMB / E / Shift: H₂CO₃'
    );

    const goScale = Math.min(1, (w - 32) / 540, (h - 32) / 310);
    this.gameOverContainer.setPosition(w / 2, h / 2).setScale(goScale);
  }

  public startGame(): void {
    if (this.screen === 'playing') return;
    this.clearEntities();
    this.screen = 'playing';
    this.paused = false;
    this.ph = PH_TARGET;
    this.hco3 = INITIAL_BUFFER;
    this.h2co3 = INITIAL_BUFFER;
    this.energy = INITIAL_ENERGY;
    this.score = 0;
    this.wave = 1;
    this.combo = 0;
    this.comboTimer = 0;
    this.neutralized = 0;
    this.waveNeutralized = 0;
    this.waveTarget = 10;
    this.failReason = 'none';
    this.spawnTimer = 0.7;
    this.fireCooldown = 0;
    this.hitStopMs = 0;
    this.surgeCooldown = 14;
    this.surgeState = 'idle';
    this.surgeTimer = 0;
    this.playerX = 0;
    this.playerY = 140;
    this.playerVx = 0;
    this.playerVy = 0;
    this.playerAngle = -Math.PI / 2;

    this.titleContainer.setVisible(false);
    this.gameOverContainer.setVisible(false);
    this.hudContainer.setVisible(true);
    this.mobileBtnContainer.setVisible(this.isTouchDevice);

    this.showBanner('WAVE 1 — PROTECT HOMEOSTASIS', COLORS.goldHex, 2.2);
    this.layoutAll(this.viewW, this.viewH);
  }

  public restartGame(): void {
    this.startGame();
  }

  private clearEntities(): void {
    for (const ion of this.ions) {
      ion.sprite.destroy();
      ion.label.destroy();
      ion.ring.destroy();
    }
    this.ions = [];

    for (const p of this.projectiles) {
      p.sprite.destroy();
    }
    this.projectiles = [];
  }

  private showBanner(text: string, colorHex: string, durationSec: number): void {
    this.bannerText.setText(text).setColor(colorHex).setVisible(true);
    this.waveBannerTimer = durationSec;
  }

  private createIon(type: IonType, harsh: boolean, x: number, y: number): IonEntity {
    const tex = type === 'acid' ? 'ion_acid' : 'ion_base';
    const radius = harsh ? 30 : 21;
    const scale = harsh ? 0.34 : 0.23;
    const sprite = this.add.sprite(x, y, tex).setOrigin(0.5, 0.5).setScale(scale);

    const ringColor = type === 'acid' ? COLORS.coral : COLORS.teal;
    const ring = this.add
      .circle(x, y, radius + (harsh ? 8 : 3))
      .setStrokeStyle(harsh ? 3 : 1.5, ringColor, harsh ? 0.85 : 0.35);

    const labelStr = harsh ? (type === 'acid' ? '2× H⁺' : '2× OH⁻') : type === 'acid' ? 'H⁺' : 'OH⁻';
    const label = this.add
      .text(x, y - radius - 10, labelStr, {
        fontFamily: FONT_DISPLAY,
        fontSize: harsh ? '13px' : '12px',
        fontStyle: 'bold',
        color: type === 'acid' ? COLORS.coralHex : COLORS.tealHex,
        stroke: '#160912',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5);

    this.worldContainer.add([ring, sprite, label]);

    const baseSpeed = (46 + this.wave * 6.5) * (harsh ? 0.8 : 1) * (0.9 + Math.random() * 0.25);
    const ion: IonEntity = {
      sprite,
      label,
      ring,
      type,
      harsh,
      hp: harsh ? 2 : 1,
      maxHp: harsh ? 2 : 1,
      x,
      y,
      vx: 0,
      vy: 0,
      radius,
      wobblePhase: Math.random() * Math.PI * 2,
      baseSpeed,
    };
    this.ions.push(ion);
    return ion;
  }

  private tryDeployBuffer(type: BufferType): void {
    if (this.fireCooldown > 0) return;

    // Check reserve
    if (type === 'hco3') {
      this.hco3 = Math.max(0, this.hco3 - BUFFER_DEPLOY_COST);
      if (this.hco3 <= 0) {
        this.triggerBufferCrash('hco3_depleted');
        return;
      }
    } else {
      this.h2co3 = Math.max(0, this.h2co3 - BUFFER_DEPLOY_COST);
      if (this.h2co3 <= 0) {
        this.triggerBufferCrash('h2co3_depleted');
        return;
      }
    }

    this.fireCooldown = BUFFER_FIRE_COOLDOWN_MS;
    audioManager.play('deploy', 0.55, 0.08);

    // Determine launch direction: aim toward cursor on desktop, or nearest matching ion / facing direction on touch/keyboard
    let angle = this.playerAngle;
    const targetIonType: IonType = type === 'hco3' ? 'acid' : 'base';

    if (this.hasPointerAim && !this.isTouchDevice) {
      angle = Math.atan2(this.aimWorldY - this.playerY, this.aimWorldX - this.playerX);
      this.playerAngle = angle;
    } else {
      // Smart assist: lock onto closest matching ion within 380px for intuitive touch/keyboard play
      let bestDist = 380;
      let bestIon: IonEntity | null = null;
      for (const ion of this.ions) {
        if (ion.type !== targetIonType) continue;
        const d = Math.hypot(ion.x - this.playerX, ion.y - this.playerY);
        if (d < bestDist) {
          bestDist = d;
          bestIon = ion;
        }
      }
      if (bestIon) {
        angle = Math.atan2(bestIon.y - this.playerY, bestIon.x - this.playerX);
        this.playerAngle = angle;
      }
    }

    const spawnX = this.playerX + Math.cos(angle) * 24;
    const spawnY = this.playerY + Math.sin(angle) * 24;
    const tex = type === 'hco3' ? 'buffer_hco3' : 'buffer_h2co3';
    const sprite = this.add.sprite(spawnX, spawnY, tex).setOrigin(0.5, 0.5).setScale(0.18);
    this.worldContainer.add(sprite);

    this.projectiles.push({
      sprite,
      type,
      x: spawnX,
      y: spawnY,
      vx: Math.cos(angle) * BUFFER_PROJECTILE_SPEED,
      vy: Math.sin(angle) * BUFFER_PROJECTILE_SPEED,
      radius: 16,
      life: 1.5,
    });
  }

  private triggerBufferCrash(reason: 'hco3_depleted' | 'h2co3_depleted'): void {
    // Depleting either half of the buffer breaks capacity and causes an immediate pH crash!
    this.ph = reason === 'hco3_depleted' ? 7.31 : 7.49;
    this.triggerVignette(reason === 'hco3_depleted' ? COLORS.coral : COLORS.teal, 0.72);
    this.cameras.main.shake(320, 0.015);
    this.triggerGameOver(reason);
  }

  private triggerGameOver(reason: FailReason): void {
    if (this.screen === 'gameover') return;
    this.screen = 'gameover';
    this.failReason = reason;
    audioManager.play('buffer_crash', 0.8, 0);

    if (this.score > this.highScore) this.highScore = this.score;
    if (this.wave > this.bestWave) this.bestWave = this.wave;
    saveRecords({ highScore: this.highScore, bestWave: this.bestWave, muted: audioManager.isMuted() });
    this.updateTitleBestText();

    const reasonCopy: Record<FailReason, string> = {
      none: '',
      acidosis: `ACIDOSIS: Bloodstream pH dropped to ${this.ph.toFixed(2)} (< 7.35)`,
      alkalosis: `ALKALOSIS: Bloodstream pH rose to ${this.ph.toFixed(2)} (> 7.45)`,
      hco3_depleted: 'HCO₃⁻ DEPLETED: Buffer capacity collapsed → Sudden Acidosis!',
      h2co3_depleted: 'H₂CO₃ DEPLETED: Buffer capacity collapsed → Sudden Alkalosis!',
    };

    this.goReasonText.setText(reasonCopy[reason]);
    this.goStatsText.setText(
      `SCORE: ${this.score}   •   BEST: ${this.highScore}\nWAVE REACHED: ${this.wave}   •   NEUTRALIZED: ${this.neutralized}`
    );

    this.mobileBtnContainer.setVisible(false);
    this.gameOverContainer.setVisible(true);
    this.layoutAll(this.viewW, this.viewH);
  }

  private spawnBurst(x: number, y: number, color: number, count: number, ringRadius = 48): void {
    // Expanding bio-luminescent shock ring
    const ring = this.add.circle(x, y, 8).setStrokeStyle(3, color, 0.9);
    this.worldContainer.add(ring);
    this.tweens.add({
      targets: ring,
      radius: ringRadius,
      alpha: 0,
      duration: 280,
      ease: 'Cubic.easeOut',
      onUpdate: () => {
        ring.setStrokeStyle(2.5 * ring.alpha, color, ring.alpha);
      },
      onComplete: () => ring.destroy(),
    });

    // Luminous particles
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const dist = 24 + Math.random() * ringRadius * 0.9;
      const dot = this.add
        .image(x, y, 'glow_dot')
        .setTint(i % 2 === 0 ? color : COLORS.goldBright)
        .setScale(0.18 + Math.random() * 0.22);
      this.worldContainer.add(dot);
      this.tweens.add({
        targets: dot,
        x: x + Math.cos(a) * dist,
        y: y + Math.sin(a) * dist,
        alpha: 0,
        scale: 0.04,
        duration: 260 + Math.random() * 180,
        ease: 'Quad.easeOut',
        onComplete: () => dot.destroy(),
      });
    }
  }

  private spawnFloatingText(x: number, y: number, text: string, colorHex: string, fontSize = '14px'): void {
    const label = this.add
      .text(x, y, text, {
        fontFamily: FONT_DISPLAY,
        fontSize,
        fontStyle: 'bold',
        color: colorHex,
        stroke: '#160912',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5);
    this.worldContainer.add(label);

    this.tweens.add({
      targets: label,
      y: y - 42,
      alpha: 0,
      duration: 780,
      ease: 'Cubic.easeOut',
      onComplete: () => label.destroy(),
    });
  }

  private triggerVignette(color: number, alpha: number): void {
    this.vignetteColor = color;
    this.vignetteAlpha = Math.max(this.vignetteAlpha, alpha);
  }

  override update(_time: number, delta: number): void {
    const dtMs = Math.min(delta, 50);
    this.stepSimulation(dtMs / 1000);
  }

  public stepSimulation(dt: number): void {
    this.simTime += dt;

    // Hit-stop freeze frame when absorbing a harsh spike
    if (this.hitStopMs > 0) {
      this.hitStopMs = Math.max(0, this.hitStopMs - dt * 1000);
      this.renderWorldVisuals(dt);
      this.renderHUD();
      return;
    }

    // Background plasma flow scroll
    const surgeSpeedMult = this.surgeState === 'active' ? 4.8 : this.surgeState === 'telegraph' ? 1.8 : 1.0;
    const flowAngle = this.surgeState !== 'idle' ? this.surgeAngle : 0.25;
    this.bgOffsetX -= Math.cos(flowAngle) * 18 * surgeSpeedMult * dt;
    this.bgOffsetY -= Math.sin(flowAngle) * 18 * surgeSpeedMult * dt;
    this.bgTile.tilePositionX = this.bgOffsetX;
    this.bgTile.tilePositionY = this.bgOffsetY;

    // Update ambient plasma motes
    for (const m of this.motes) {
      const mSpeed = m.speed * (this.surgeState === 'active' ? 3.5 : 1);
      m.x += Math.cos(flowAngle) * mSpeed * dt;
      m.y += Math.sin(flowAngle) * mSpeed * dt + Math.sin(this.simTime * 1.4 + m.phase) * 6 * dt;
      if (Math.hypot(m.x, m.y) > ARENA_RADIUS + 200) {
        const backA = flowAngle + Math.PI + (Math.random() - 0.5) * 1.4;
        m.x = Math.cos(backA) * (ARENA_RADIUS + 140);
        m.y = Math.sin(backA) * (ARENA_RADIUS + 140);
      }
      m.sprite.setPosition(m.x, m.y);
    }

    if (this.screen === 'title') {
      // Gentle idle animation on title screen
      this.playerAngle = this.simTime * 0.65;
      this.playerX = Math.cos(this.playerAngle) * 155;
      this.playerY = Math.sin(this.playerAngle) * 155;
      this.playerSprite.setPosition(this.playerX, this.playerY).setRotation(this.playerAngle + Math.PI / 2);

      for (let i = 0; i < this.ions.length; i++) {
        const ion = this.ions[i];
        const a = this.simTime * 0.28 + (i / this.ions.length) * Math.PI * 2;
        ion.x = Math.cos(a) * 330;
        ion.y = Math.sin(a) * 260;
        ion.sprite.setPosition(ion.x, ion.y).setRotation(this.simTime * (ion.type === 'base' ? 1.2 : -0.8));
        ion.ring.setPosition(ion.x, ion.y);
        ion.label.setPosition(ion.x, ion.y - ion.radius - 10);
      }

      this.renderWorldVisuals(dt);
      return;
    }

    if (this.screen !== 'playing' || this.paused) {
      this.renderWorldVisuals(dt);
      this.renderHUD();
      return;
    }

    // Gameplay timers
    if (this.fireCooldown > 0) this.fireCooldown = Math.max(0, this.fireCooldown - dt * 1000);
    if (this.alarmCooldown > 0) this.alarmCooldown -= dt;
    if (this.waveBannerTimer > 0) {
      this.waveBannerTimer -= dt;
      if (this.waveBannerTimer <= 0) this.bannerText.setVisible(false);
    }
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }

    // 1. Update Blood Pressure Surge state machine
    this.updateBloodPressureSurge(dt);

    // 2. Player movement (WASD / Arrows / Touch Joystick / Hardware Gamepad)
    this.updatePlayerMovement(dt);

    // 3. Passive buffer synthesis powered by Shield Energy
    if (this.energy > 1) {
      const regen = BUFFER_PASSIVE_REGEN * dt;
      const needHco3 = this.hco3 < MAX_BUFFER;
      const needH2co3 = this.h2co3 < MAX_BUFFER;
      if (needHco3 || needH2co3) {
        if (needHco3) this.hco3 = Math.min(MAX_BUFFER, this.hco3 + regen);
        if (needH2co3) this.h2co3 = Math.min(MAX_BUFFER, this.h2co3 + regen);
        this.energy = Math.max(0, this.energy - BUFFER_ENERGY_REGEN_COST * dt);
      }
    }

    // 4. Spawn incoming metabolic acid/base ions
    this.updateSpawner(dt);

    // 5. Update projectiles & check neutralization collisions
    this.updateProjectiles(dt);

    // 6. Update ions & check Vessel Core / Player Shield collisions
    this.updateIons(dt);

    // 7. Warning beep when pH is near bounds or buffer is critically low
    const nearEdge = this.ph <= PH_MIN + 0.015 || this.ph >= PH_MAX - 0.015;
    const lowBuffer = this.hco3 < 16 || this.h2co3 < 16;
    if ((nearEdge || lowBuffer) && this.alarmCooldown <= 0) {
      audioManager.play('ph_alarm', 0.35, 0);
      this.alarmCooldown = 1.15;
    }

    // 8. Vignette decay
    if (this.vignetteAlpha > 0) {
      this.vignetteAlpha = Math.max(0, this.vignetteAlpha - dt * 1.4);
    }

    this.renderWorldVisuals(dt);
    this.renderHUD();
  }

  private updateBloodPressureSurge(dt: number): void {
    if (this.surgeState === 'idle') {
      this.surgeCooldown -= dt;
      if (this.surgeCooldown <= 0) {
        this.surgeState = 'telegraph';
        this.surgeTimer = SURGE_TELEGRAPH_SEC;
        this.surgeAngle = Math.random() * Math.PI * 2;
        this.showBanner('BLOOD PRESSURE SURGE INCOMING!', COLORS.coralHex, SURGE_TELEGRAPH_SEC);
      }
    } else if (this.surgeState === 'telegraph') {
      this.surgeTimer -= dt;
      if (this.surgeTimer <= 0) {
        this.surgeState = 'active';
        this.surgeTimer = SURGE_DURATION_SEC;
        audioManager.play('surge_whoosh', 0.72, 0);
        this.showBanner('SYSTOLIC CURRENT SURGE!', COLORS.goldHex, 1.5);
      }
    } else if (this.surgeState === 'active') {
      this.surgeTimer -= dt;
      if (this.surgeTimer <= 0) {
        this.surgeState = 'idle';
        this.surgeCooldown =
          SURGE_INTERVAL_MIN + Math.random() * (SURGE_INTERVAL_MAX - SURGE_INTERVAL_MIN);
      }
    }
  }

  private updatePlayerMovement(dt: number): void {
    let ix = 0;
    let iy = 0;

    if (this.keys?.A.isDown || this.cursors?.left.isDown) ix -= 1;
    if (this.keys?.D.isDown || this.cursors?.right.isDown) ix += 1;
    if (this.keys?.W.isDown || this.cursors?.up.isDown) iy -= 1;
    if (this.keys?.S.isDown || this.cursors?.down.isDown) iy += 1;

    // Touch joystick
    if (Math.abs(this.joyVecX) > 0.05 || Math.abs(this.joyVecY) > 0.05) {
      ix += this.joyVecX;
      iy += this.joyVecY;
    }

    // Hardware gamepad support
    const pads = navigator.getGamepads?.();
    if (pads && pads[0]) {
      const gp = pads[0];
      if (Math.abs(gp.axes[0] || 0) > 0.18) ix += gp.axes[0];
      if (Math.abs(gp.axes[1] || 0) > 0.18) iy += gp.axes[1];
      if (gp.buttons[0]?.pressed || gp.buttons[4]?.pressed) this.tryDeployBuffer('hco3');
      if (gp.buttons[1]?.pressed || gp.buttons[5]?.pressed) this.tryDeployBuffer('h2co3');
    }

    const len = Math.hypot(ix, iy);
    if (len > 1) {
      ix /= len;
      iy /= len;
    }

    this.playerVx += ix * PLAYER_ACCEL * dt;
    this.playerVy += iy * PLAYER_ACCEL * dt;

    // Blood pressure surge current force
    if (this.surgeState === 'active') {
      this.playerVx += Math.cos(this.surgeAngle) * SURGE_FORCE_PLAYER * dt * 2.2;
      this.playerVy += Math.sin(this.surgeAngle) * SURGE_FORCE_PLAYER * dt * 2.2;
    }

    // Smooth plasma fluid drag
    const drag = Math.pow(PLAYER_DRAG, dt * 60);
    this.playerVx *= drag;
    this.playerVy *= drag;

    const speed = Math.hypot(this.playerVx, this.playerVy);
    if (speed > PLAYER_MAX_SPEED) {
      this.playerVx = (this.playerVx / speed) * PLAYER_MAX_SPEED;
      this.playerVy = (this.playerVy / speed) * PLAYER_MAX_SPEED;
    }

    this.playerX += this.playerVx * dt;
    this.playerY += this.playerVy * dt;

    // Keep player inside the circular vessel arena and outside the central core
    const distFromCenter = Math.hypot(this.playerX, this.playerY);
    const minDist = CORE_RADIUS + PLAYER_RADIUS + 8;
    const maxDist = ARENA_RADIUS - PLAYER_RADIUS - 10;

    if (distFromCenter < minDist && distFromCenter > 0.001) {
      this.playerX = (this.playerX / distFromCenter) * minDist;
      this.playerY = (this.playerY / distFromCenter) * minDist;
    } else if (distFromCenter > maxDist) {
      this.playerX = (this.playerX / distFromCenter) * maxDist;
      this.playerY = (this.playerY / distFromCenter) * maxDist;
    }

    // Facing orientation
    if (this.hasPointerAim && !this.isTouchDevice) {
      this.playerAngle = Math.atan2(this.aimWorldY - this.playerY, this.aimWorldX - this.playerX);
    } else if (speed > 20) {
      this.playerAngle = Math.atan2(this.playerVy, this.playerVx);
    }

    this.playerSprite.setPosition(this.playerX, this.playerY).setRotation(this.playerAngle);
    this.playerSprite.anims.timeScale = Phaser.Math.Clamp(0.75 + speed / 260, 0.75, 1.55);
  }

  private updateSpawner(dt: number): void {
    this.spawnTimer -= dt;
    if (this.spawnTimer > 0) return;

    const maxIons = Math.min(14, 5 + this.wave * 2);
    if (this.ions.length < maxIons) {
      const angle = Math.random() * Math.PI * 2;
      const spawnDist = ARENA_RADIUS + 26;
      // Wave bias: alternate occasional acid/base surges so players actively balance both buffer halves
      const bias = Math.sin(this.simTime * 0.18 + this.wave) * 0.22;
      const type: IonType = Math.random() < 0.5 + bias ? 'acid' : 'base';
      const harshChance = Math.min(0.32, 0.08 + (this.wave - 1) * 0.05);
      const harsh = this.wave >= 1 && Math.random() < harshChance;

      this.createIon(type, harsh, Math.cos(angle) * spawnDist, Math.sin(angle) * spawnDist);
    }

    const baseInterval = Math.max(0.62, 1.75 - this.wave * 0.14);
    this.spawnTimer = baseInterval * (0.85 + Math.random() * 0.3);
  }

  private updateProjectiles(dt: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life -= dt;

      // Gentle magnetic homing toward closest matching ion within 150px
      const matchType: IonType = p.type === 'hco3' ? 'acid' : 'base';
      let nearest: IonEntity | null = null;
      let nearestDist = 165;
      for (const ion of this.ions) {
        if (ion.type !== matchType) continue;
        const d = Math.hypot(ion.x - p.x, ion.y - p.y);
        if (d < nearestDist) {
          nearestDist = d;
          nearest = ion;
        }
      }
      if (nearest) {
        const desiredAngle = Math.atan2(nearest.y - p.y, nearest.x - p.x);
        const curAngle = Math.atan2(p.vy, p.vx);
        const diff = Phaser.Math.Angle.Wrap(desiredAngle - curAngle);
        const newAngle = curAngle + Phaser.Math.Clamp(diff, -5.5 * dt, 5.5 * dt);
        p.vx = Math.cos(newAngle) * BUFFER_PROJECTILE_SPEED;
        p.vy = Math.sin(newAngle) * BUFFER_PROJECTILE_SPEED;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.sprite.setPosition(p.x, p.y).setRotation(this.simTime * 4);

      let hit = false;
      for (let j = this.ions.length - 1; j >= 0; j--) {
        const ion = this.ions[j];
        const d = Math.hypot(ion.x - p.x, ion.y - p.y);
        if (d <= p.radius + ion.radius) {
          hit = true;
          const isMatch =
            (p.type === 'hco3' && ion.type === 'acid') ||
            (p.type === 'h2co3' && ion.type === 'base');

          if (isMatch) {
            this.handleNeutralization(ion, j, p.type);
          } else {
            // Wrong buffer type! Show clear chemistry mismatch feedback
            this.spawnBurst(p.x, p.y, 0xaaaaaa, 5, 22);
            this.spawnFloatingText(p.x, p.y - 12, 'MISMATCH!', COLORS.mutedHex, '12px');
            audioManager.play('ui_click', 0.35, 0.2);
          }
          break;
        }
      }

      if (hit || p.life <= 0 || Math.hypot(p.x, p.y) > ARENA_RADIUS + 90) {
        p.sprite.destroy();
        this.projectiles.splice(i, 1);
      }
    }
  }

  private handleNeutralization(ion: IonEntity, ionIndex: number, bufferType: BufferType): void {
    ion.hp -= 1;

    if (ion.hp > 0) {
      // Harsh spike damaged (needs 1 more buffer molecule)
      ion.label.setText(ion.type === 'acid' ? 'H⁺ (1)' : 'OH⁻ (1)');
      ion.sprite.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
      this.time.delayedCall(70, () => {
        if (ion.sprite.active) {
          ion.sprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
        }
      });
      this.spawnBurst(ion.x, ion.y, COLORS.gold, 8, 34);
      audioManager.play(ion.type === 'acid' ? 'neutralize_acid' : 'neutralize_base', 0.6, 0.08);
      return;
    }

    // Full neutralization!
    const wasHarsh = ion.harsh;
    const ix = ion.x;
    const iy = ion.y;

    ion.sprite.destroy();
    ion.label.destroy();
    ion.ring.destroy();
    this.ions.splice(ionIndex, 1);

    // Conjugate conversion: H+ + HCO3- -> H2CO3, OH- + H2CO3 -> HCO3- + H2O
    const gain = wasHarsh ? BUFFER_CONVERT_GAIN * 1.45 : BUFFER_CONVERT_GAIN;
    if (bufferType === 'hco3') {
      this.h2co3 = Math.min(MAX_BUFFER, this.h2co3 + gain);
    } else {
      this.hco3 = Math.min(MAX_BUFFER, this.hco3 + gain);
    }

    // Restore chemical energy for shields
    this.energy = Math.min(MAX_ENERGY, this.energy + (wasHarsh ? ENERGY_PER_HARSH : ENERGY_PER_NEUTRALIZE));

    // Gently stabilize pH toward 7.40
    if (this.ph < PH_TARGET) {
      this.ph = Math.min(PH_TARGET, this.ph + PH_RECOVERY_ON_NEUTRALIZE);
    } else if (this.ph > PH_TARGET) {
      this.ph = Math.max(PH_TARGET, this.ph - PH_RECOVERY_ON_NEUTRALIZE);
    }

    // Combo & Score
    this.combo += 1;
    this.comboTimer = 3.4;
    this.neutralized += 1;
    this.waveNeutralized += 1;
    const pts = (wasHarsh ? 250 : 100) * Math.min(5, 1 + Math.floor(this.combo / 4));
    this.score += pts;

    // Reaction VFX & Audio
    const color = bufferType === 'hco3' ? COLORS.coralBright : COLORS.tealBright;
    const eqText = bufferType === 'hco3' ? 'H⁺ + HCO₃⁻ → H₂CO₃' : 'OH⁻ + H₂CO₃ → HCO₃⁻';
    this.spawnFloatingText(ix, iy, eqText, bufferType === 'hco3' ? COLORS.goldHex : COLORS.tealHex, wasHarsh ? '15px' : '13px');
    this.spawnBurst(ix, iy, color, wasHarsh ? 18 : 10, wasHarsh ? 76 : 46);

    if (wasHarsh) {
      // Split-second hit-stop freeze frame on harsh spike absorption!
      this.hitStopMs = HITSTOP_HARSH_MS;
      this.cameras.main.shake(110, 0.006);
      audioManager.play('harsh_absorb', 0.85, 0.03);
      navigator.vibrate?.(20);
    } else {
      audioManager.play(bufferType === 'hco3' ? 'neutralize_acid' : 'neutralize_base', 0.65, 0.08);
      navigator.vibrate?.(10);
    }

    // Wave progression
    if (this.waveNeutralized >= this.waveTarget) {
      this.wave += 1;
      this.waveNeutralized = 0;
      this.waveTarget = 10 + (this.wave - 1) * 4;
      this.showBanner(`WAVE ${this.wave} — METABOLIC SPIKE!`, COLORS.goldHex, 2.2);
      if (this.wave > this.bestWave) this.bestWave = this.wave;
      if (this.score > this.highScore) this.highScore = this.score;
      saveRecords({ highScore: this.highScore, bestWave: this.bestWave, muted: audioManager.isMuted() });
    }
  }

  private updateIons(dt: number): void {
    for (let i = this.ions.length - 1; i >= 0; i--) {
      const ion = this.ions[i];

      // Drift toward the protected central vessel core with organic plasma wobble
      const toCoreAngle = Math.atan2(-ion.y, -ion.x);
      const perpAngle = toCoreAngle + Math.PI / 2;
      const wobble = Math.sin(this.simTime * 2.6 + ion.wobblePhase) * 26;

      let vx = Math.cos(toCoreAngle) * ion.baseSpeed + Math.cos(perpAngle) * wobble;
      let vy = Math.sin(toCoreAngle) * ion.baseSpeed + Math.sin(perpAngle) * wobble;

      if (this.surgeState === 'active') {
        vx += Math.cos(this.surgeAngle) * SURGE_FORCE_ION;
        vy += Math.sin(this.surgeAngle) * SURGE_FORCE_ION;
      }

      ion.vx = vx;
      ion.vy = vy;
      ion.x += vx * dt;
      ion.y += vy * dt;

      // Keep surge-pushed ions from escaping infinitely
      const distCenter = Math.hypot(ion.x, ion.y);
      if (distCenter > ARENA_RADIUS + 70) {
        ion.x = (ion.x / distCenter) * (ARENA_RADIUS + 68);
        ion.y = (ion.y / distCenter) * (ARENA_RADIUS + 68);
      }

      ion.sprite.setPosition(ion.x, ion.y).setRotation(this.simTime * (ion.type === 'base' ? 1.8 : -1.1));
      const pulseScale = ion.harsh ? 1 + Math.sin(this.simTime * 7 + ion.wobblePhase) * 0.08 : 1;
      ion.ring.setPosition(ion.x, ion.y).setScale(pulseScale);
      ion.label.setPosition(ion.x, ion.y - ion.radius - 11);

      // Check player bio-shield intercept (consumes Shield Energy to block non-harsh ions!)
      const distPlayer = Math.hypot(ion.x - this.playerX, ion.y - this.playerY);
      if (distPlayer <= ion.radius + PLAYER_RADIUS + 4) {
        if (!ion.harsh && this.energy >= ENERGY_SHIELD_ABSORB_COST) {
          this.energy -= ENERGY_SHIELD_ABSORB_COST;
          this.spawnBurst(ion.x, ion.y, COLORS.gold, 10, 42);
          this.spawnFloatingText(ion.x, ion.y, 'SHIELD BLOCK', COLORS.goldHex, '13px');
          audioManager.play('deploy', 0.6, 0.1);
          ion.sprite.destroy();
          ion.label.destroy();
          ion.ring.destroy();
          this.ions.splice(i, 1);
          continue;
        } else {
          // Knock player back slightly
          const pushA = Math.atan2(this.playerY - ion.y, this.playerX - ion.x);
          this.playerVx += Math.cos(pushA) * 180;
          this.playerVy += Math.sin(pushA) * 180;
        }
      }

      // Check Vessel Core impact -> Unbuffered pH shock!
      if (distCenter <= CORE_RADIUS + ion.radius - 4) {
        const shift = ion.harsh ? PH_IMPACT_HARSH : PH_IMPACT_NORMAL;
        if (ion.type === 'acid') {
          this.ph -= shift;
          this.triggerVignette(COLORS.coral, 0.52);
          this.spawnBurst(ion.x, ion.y, COLORS.coral, 16, 70);
          this.spawnFloatingText(0, -CORE_RADIUS - 14, `-${shift.toFixed(3)} pH (H⁺)`, COLORS.coralHex, '15px');
        } else {
          this.ph += shift;
          this.triggerVignette(COLORS.teal, 0.52);
          this.spawnBurst(ion.x, ion.y, COLORS.teal, 16, 70);
          this.spawnFloatingText(0, -CORE_RADIUS - 14, `+${shift.toFixed(3)} pH (OH⁻)`, COLORS.tealHex, '15px');
        }

        this.combo = 0;
        this.cameras.main.shake(180, ion.harsh ? 0.014 : 0.009);
        audioManager.play('ph_shock', 0.75, 0.05);
        navigator.vibrate?.(35);

        ion.sprite.destroy();
        ion.label.destroy();
        ion.ring.destroy();
        this.ions.splice(i, 1);

        if (this.ph < PH_MIN) {
          this.triggerGameOver('acidosis');
          return;
        } else if (this.ph > PH_MAX) {
          this.triggerGameOver('alkalosis');
          return;
        }
      }
    }
  }

  private renderWorldVisuals(_dt: number): void {
    // 1. Arena membrane rings
    this.arenaGfx.clear();
    const pulse = Math.sin(this.simTime * 2.2) * 3;
    this.arenaGfx.lineStyle(12, COLORS.coral, 0.1);
    this.arenaGfx.strokeCircle(0, 0, ARENA_RADIUS + 8 + pulse);
    this.arenaGfx.lineStyle(3, COLORS.gold, 0.42);
    this.arenaGfx.strokeCircle(0, 0, ARENA_RADIUS);
    this.arenaGfx.lineStyle(1.5, COLORS.teal, 0.16);
    this.arenaGfx.strokeCircle(0, 0, ARENA_RADIUS * 0.62);

    // 2. Blood Pressure Surge directional current cues
    this.surgeGfx.clear();
    if (this.surgeState === 'telegraph' || this.surgeState === 'active') {
      const isAct = this.surgeState === 'active';
      const color = isAct ? COLORS.goldBright : COLORS.coralBright;
      const alpha = isAct ? 0.42 : 0.25 + Math.sin(this.simTime * 10) * 0.14;
      const cos = Math.cos(this.surgeAngle);
      const sin = Math.sin(this.surgeAngle);
      const px = -sin;
      const py = cos;
      const speed = isAct ? 360 : 120;
      const travel = (this.simTime * speed) % 220;

      this.surgeGfx.lineStyle(isAct ? 3.5 : 2.5, color, alpha);
      for (let lane = -3; lane <= 3; lane++) {
        const offset = lane * 110;
        for (let step = -2; step <= 2; step++) {
          const along = step * 220 + travel - 110;
          const cx = cos * along + px * offset;
          const cy = sin * along + py * offset;
          if (Math.hypot(cx, cy) > ARENA_RADIUS - 30) continue;
          // Draw chevron pointing along surgeAngle
          const tipX = cx + cos * 18;
          const tipY = cy + sin * 18;
          const lX = cx - cos * 10 + px * 14;
          const lY = cy - sin * 10 + py * 14;
          const rX = cx - cos * 10 - px * 14;
          const rY = cy - sin * 10 - py * 14;
          this.surgeGfx.beginPath();
          this.surgeGfx.moveTo(lX, lY);
          this.surgeGfx.lineTo(tipX, tipY);
          this.surgeGfx.lineTo(rX, rY);
          this.surgeGfx.strokePath();
        }
      }
    }

    // 3. Central Vessel Core homeostasis aura
    this.coreAuraGfx.clear();
    const phRatio = Phaser.Math.Clamp((this.ph - PH_MIN) / (PH_MAX - PH_MIN), 0, 1);
    const coreColor =
      phRatio < 0.3 ? COLORS.coral : phRatio > 0.7 ? COLORS.teal : COLORS.gold;
    const corePulse = Math.sin(this.simTime * 3.4) * 4;
    this.coreAuraGfx.fillStyle(coreColor, 0.12);
    this.coreAuraGfx.fillCircle(0, 0, CORE_RADIUS + 18 + corePulse);
    this.coreAuraGfx.lineStyle(2.5, coreColor, 0.65);
    this.coreAuraGfx.strokeCircle(0, 0, CORE_RADIUS + 6 + corePulse * 0.5);
    this.coreSprite.setRotation(this.simTime * 0.14);

    // 4. Player Chemical Energy Shield Ring & Aim Guide
    this.playerShieldGfx.clear();
    this.aimGfx.clear();
    if (this.screen === 'playing') {
      const shieldFrac = this.energy / MAX_ENERGY;
      const canBlock = this.energy >= ENERGY_SHIELD_ABSORB_COST;
      this.playerShieldGfx.lineStyle(2.5, canBlock ? COLORS.gold : COLORS.panelStroke, canBlock ? 0.55 : 0.25);
      this.playerShieldGfx.beginPath();
      this.playerShieldGfx.arc(
        this.playerX,
        this.playerY,
        PLAYER_RADIUS + 10,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * shieldFrac
      );
      this.playerShieldGfx.strokePath();

      // Subtle directional aim chevron
      const ax = this.playerX + Math.cos(this.playerAngle) * 44;
      const ay = this.playerY + Math.sin(this.playerAngle) * 44;
      this.aimGfx.fillStyle(COLORS.goldBright, 0.7);
      this.aimGfx.fillCircle(ax, ay, 3.5);
    }

    // 5. Screen-space pH shock vignette
    this.vignetteGfx.clear();
    if (this.vignetteAlpha > 0.01) {
      this.vignetteGfx.lineStyle(26, this.vignetteColor, this.vignetteAlpha * 0.75);
      this.vignetteGfx.strokeRect(0, 0, this.viewW, this.viewH);
      this.vignetteGfx.fillStyle(this.vignetteColor, this.vignetteAlpha * 0.14);
      this.vignetteGfx.fillRect(0, 0, this.viewW, this.viewH);
    }
  }

  private renderHUD(): void {
    if (this.screen === 'title') return;
    const w = this.viewW;
    const h = this.viewH;
    const compact = w < 900 || h < 500;
    const safeTop = compact ? 10 : 16;

    // 1. Top-left texts
    this.waveText.setText(`WAVE ${this.wave}  (${this.waveNeutralized}/${this.waveTarget})`);
    this.scoreText.setText(`SCORE ${this.score}`);
    this.comboText.setText(this.combo >= 2 ? `${this.combo}× COMBO` : '');

    // 2. Top-center pH Equilibrium Meter
    const meterW = compact ? 220 : 280;
    const meterX = w / 2 - meterW / 2;
    const meterY = safeTop;
    const meterH = compact ? 54 : 62;

    this.phMeterGfx.clear();
    this.phMeterGfx.fillStyle(COLORS.bgPanel, 0.84);
    this.phMeterGfx.fillRoundedRect(meterX - 16, meterY, meterW + 32, meterH, 16);
    this.phMeterGfx.lineStyle(1.5, COLORS.panelStroke, 0.9);
    this.phMeterGfx.strokeRoundedRect(meterX - 16, meterY, meterW + 32, meterH, 16);

    // Track bar (coral left -> gold/safe center -> teal right)
    const trackY = meterY + (compact ? 26 : 30);
    const trackH = 8;
    this.phMeterGfx.fillStyle(COLORS.coral, 0.85);
    this.phMeterGfx.fillRoundedRect(meterX, trackY, meterW * 0.25, trackH, { tl: 4, bl: 4, tr: 0, br: 0 });
    this.phMeterGfx.fillStyle(COLORS.gold, 0.9);
    this.phMeterGfx.fillRect(meterX + meterW * 0.25, trackY, meterW * 0.5, trackH);
    this.phMeterGfx.fillStyle(COLORS.teal, 0.85);
    this.phMeterGfx.fillRoundedRect(meterX + meterW * 0.75, trackY, meterW * 0.25, trackH, { tl: 0, bl: 0, tr: 4, br: 4 });

    // Needle position
    const phFrac = Phaser.Math.Clamp((this.ph - PH_MIN) / (PH_MAX - PH_MIN), 0, 1);
    const needleX = meterX + phFrac * meterW;
    this.phMeterGfx.fillStyle(0xffffff, 1);
    this.phMeterGfx.fillCircle(needleX, trackY + trackH / 2, 6);
    this.phMeterGfx.lineStyle(2, 0x160912, 1);
    this.phMeterGfx.strokeCircle(needleX, trackY + trackH / 2, 6);

    this.phValueText.setText(`pH ${this.ph.toFixed(2)}`);
    if (this.ph <= PH_MIN + 0.015) {
      this.phStatusText.setText('ACIDOSIS RISK (< 7.35)').setColor(COLORS.coralHex);
    } else if (this.ph >= PH_MAX - 0.015) {
      this.phStatusText.setText('ALKALOSIS RISK (> 7.45)').setColor(COLORS.tealHex);
    } else {
      this.phStatusText.setText('7.35  •  HOMEOSTASIS  •  7.45').setColor(COLORS.safeHex);
    }

    // 3. Event Banner pill backing
    this.bannerBg.clear();
    if (this.bannerText.visible && this.bannerText.text.length > 0) {
      const bw = this.bannerText.width + 28;
      const bh = 28;
      this.bannerBg.fillStyle(COLORS.bgPanel, 0.85);
      this.bannerBg.fillRoundedRect(this.bannerText.x - bw / 2, this.bannerText.y - bh / 2, bw, bh, 12);
      this.bannerBg.lineStyle(1.5, COLORS.gold, 0.6);
      this.bannerBg.strokeRoundedRect(this.bannerText.x - bw / 2, this.bannerText.y - bh / 2, bw, bh, 12);
    }

    // 4. Bottom Buffer Reserve Bars + Shield Energy
    const panelW = compact ? Math.min(w - 220, 420) : Math.min(w - 80, 620);
    const panelX = this.isTouchDevice && compact ? Math.max(16, (w - 190 - panelW) / 2) : (w - panelW) / 2;
    const panelH = compact ? 54 : 70;
    const panelY = h - panelH - (compact ? 10 : 16);

    const barGap = 86;
    const barW = (panelW - 36 - barGap) / 2;
    const barY = panelY + 28;
    const barH = 12;

    this.bufferPanelGfx.clear();
    this.bufferPanelGfx.fillStyle(COLORS.bgPanel, 0.84);
    this.bufferPanelGfx.fillRoundedRect(panelX, panelY, panelW, panelH, 16);
    this.bufferPanelGfx.lineStyle(1.5, COLORS.panelStroke, 0.9);
    this.bufferPanelGfx.strokeRoundedRect(panelX, panelY, panelW, panelH, 16);

    // HCO3- bar (left)
    const hco3Frac = Phaser.Math.Clamp(this.hco3 / MAX_BUFFER, 0, 1);
    const hco3Low = this.hco3 < 18 && Math.floor(this.simTime * 8) % 2 === 0;
    this.bufferPanelGfx.fillStyle(0x2d1727, 1);
    this.bufferPanelGfx.fillRoundedRect(panelX + 18, barY, barW, barH, 6);
    if (hco3Frac > 0) {
      this.bufferPanelGfx.fillStyle(hco3Low ? COLORS.coral : COLORS.gold, 1);
      this.bufferPanelGfx.fillRoundedRect(panelX + 18, barY, Math.max(6, barW * hco3Frac), barH, 6);
    }
    this.hco3ValText.setText(`${Math.round(this.hco3)}%`).setColor(this.hco3 < 18 ? COLORS.dangerHex : COLORS.creamHex);

    // Center Shield Energy mini-bar
    const enX = panelX + 18 + barW + 10;
    const enW = barGap - 20;
    const enFrac = Phaser.Math.Clamp(this.energy / MAX_ENERGY, 0, 1);
    this.bufferPanelGfx.fillStyle(0x2d1727, 1);
    this.bufferPanelGfx.fillRoundedRect(enX, barY + 2, enW, 8, 4);
    if (enFrac > 0) {
      this.bufferPanelGfx.fillStyle(COLORS.goldBright, 0.95);
      this.bufferPanelGfx.fillRoundedRect(enX, barY + 2, Math.max(4, enW * enFrac), 8, 4);
    }

    // H2CO3 bar (right)
    const rightBarX = panelX + 18 + barW + barGap;
    const h2co3Frac = Phaser.Math.Clamp(this.h2co3 / MAX_BUFFER, 0, 1);
    const h2co3Low = this.h2co3 < 18 && Math.floor(this.simTime * 8) % 2 === 0;
    this.bufferPanelGfx.fillStyle(0x2d1727, 1);
    this.bufferPanelGfx.fillRoundedRect(rightBarX, barY, barW, barH, 6);
    if (h2co3Frac > 0) {
      this.bufferPanelGfx.fillStyle(h2co3Low ? COLORS.coral : COLORS.teal, 1);
      this.bufferPanelGfx.fillRoundedRect(rightBarX, barY, Math.max(6, barW * h2co3Frac), barH, 6);
    }
    this.h2co3ValText.setText(`${Math.round(this.h2co3)}%`).setColor(this.h2co3 < 18 ? COLORS.dangerHex : COLORS.creamHex);

    // 5. Virtual joystick visual when active on touch
    this.joyGfx.clear();
    if (this.joyPointerId !== null) {
      this.joyGfx.lineStyle(2.5, COLORS.gold, 0.5);
      this.joyGfx.strokeCircle(this.joyOriginX, this.joyOriginY, 48);
      this.joyGfx.fillStyle(COLORS.gold, 0.45);
      this.joyGfx.fillCircle(
        this.joyOriginX + this.joyVecX * 42,
        this.joyOriginY + this.joyVecY * 42,
        20
      );
    }
  }

  public getStateSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      highScore: this.highScore,
      wave: this.wave,
      bestWave: this.bestWave,
      lives: this.screen === 'gameover' ? 0 : 1,
      ph: Math.round(this.ph * 1000) / 1000,
      hco3: Math.round(this.hco3 * 10) / 10,
      h2co3: Math.round(this.h2co3 * 10) / 10,
      energy: Math.round(this.energy * 10) / 10,
      combo: this.combo,
      neutralized: this.neutralized,
      surgeActive: this.surgeState === 'active',
      failReason: this.failReason,
      player: {
        x: Math.round(this.playerX * 10) / 10,
        y: Math.round(this.playerY * 10) / 10,
        vx: Math.round(this.playerVx * 10) / 10,
        vy: Math.round(this.playerVy * 10) / 10,
        angle: Math.round(this.playerAngle * 100) / 100,
        hco3: Math.round(this.hco3 * 10) / 10,
        h2co3: Math.round(this.h2co3 * 10) / 10,
        energy: Math.round(this.energy * 10) / 10,
      },
    };
  }

  private exposeGameHandle(): void {
    const scene = this;
    window.game = {
      get state(): GameStateSnapshot {
        return scene.getStateSnapshot();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(stepDt);
        }
      },
      pause(): void {
        scene.paused = true;
      },
      resume(): void {
        scene.paused = false;
      },
      startGame(): void {
        scene.startGame();
      },
      restartGame(): void {
        scene.restartGame();
      },
    };
  }
}
