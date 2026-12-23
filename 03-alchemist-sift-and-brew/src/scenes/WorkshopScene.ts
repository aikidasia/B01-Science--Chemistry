import Phaser from 'phaser';
import { AudioManager } from '../audio';
import {
  CONTAMINANTS,
  POTION_NAMES,
  ROUND_DURATION_SECONDS,
  TOOL_BY_ID,
  TOOLS,
  evaluateSeparation,
  generateJarContaminants,
  getRoyalRank,
} from '../config';
import { JarVisual } from '../jarVisual';
import { loadSaveData, registerAutoSave, saveProgress } from '../platform';
import type { GamePublicState, GameScreen, JarOrder, SaveData, ToolId } from '../types';

interface ToolStationView {
  id: ToolId;
  container: Phaser.GameObjects.Container;
  coaster: Phaser.GameObjects.Graphics;
  sprite: Phaser.GameObjects.Image;
  plateBg: Phaser.GameObjects.Graphics;
  nameText: Phaser.GameObjects.Text;
  subText: Phaser.GameObjects.Text;
  hitZone: Phaser.GameObjects.Zone;
  baseX: number;
  baseY: number;
  // Burner-specific UI
  heatBg?: Phaser.GameObjects.Graphics;
  heatFill?: Phaser.GameObjects.Graphics;
  coldPrompt?: Phaser.GameObjects.Text;
  flameGlow?: Phaser.GameObjects.Arc;
}

export class WorkshopScene extends Phaser.Scene {
  private audio!: AudioManager;
  private saveData: SaveData = {
    schemaVersion: 1,
    highScore: 0,
    bestCrystals: 0,
    totalJarsPurified: 0,
    muted: false,
  };
  private unsubscribeAutoSave: (() => void) | null = null;

  // Game state
  private screen: GameScreen = 'title';
  private paused = false;
  private score = 0;
  private crystals = 0;
  private jarsCompleted = 0;
  private streak = 0;
  private bestStreak = 0;
  private timeLeft = ROUND_DURATION_SECONDS;
  private burnerHeat = 100;
  private draftActive = false;
  private draftTimer = 15;
  private draftVisualTimer = 0;
  private currentJar: JarOrder | null = null;
  private jarCounter = 0;
  private busyRouting = false;
  private firstMoveDone = false;

  // Apprentice state
  private apprenticePose: 'idle' | 'happy' | 'sooty' | 'working' = 'idle';
  private poseTimer = 0;
  private animClock = 0;

  // Gamepad navigation
  private selectedToolIndex = 0;
  private lastGamepadButtons: boolean[] = [];

  // Visuals
  private bgImage!: Phaser.GameObjects.Image;
  private lanternGlows: Phaser.GameObjects.Arc[] = [];
  private apprentice!: Phaser.GameObjects.Sprite;
  private royalBell!: Phaser.GameObjects.Image;
  private intakeTray!: Phaser.GameObjects.Graphics;
  private intakeLabel!: Phaser.GameObjects.Text;
  private dragHintText!: Phaser.GameObjects.Text;
  private stations: Record<ToolId, ToolStationView> = {} as Record<ToolId, ToolStationView>;
  private jarVisual!: JarVisual;
  private jarHomeX = 0;
  private jarHomeY = 0;
  private isDraggingJar = false;
  private hoveredTool: ToolId | null = null;

  // HUD
  private hudContainer!: Phaser.GameObjects.Container;
  private hudBg!: Phaser.GameObjects.Graphics;
  private timerText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private streakText!: Phaser.GameObjects.Text;
  private crystalText!: Phaser.GameObjects.Text;
  private crystalIcon!: Phaser.GameObjects.Image;
  private orderText!: Phaser.GameObjects.Text;
  private muteBtnContainer!: Phaser.GameObjects.Container;
  private muteBtnBg!: Phaser.GameObjects.Graphics;
  private muteBtnText!: Phaser.GameObjects.Text;
  private feedbackBanner!: Phaser.GameObjects.Container;
  private feedbackBg!: Phaser.GameObjects.Graphics;
  private feedbackText!: Phaser.GameObjects.Text;
  private feedbackTimer = 0;

  // Overlays
  private titleOverlay!: Phaser.GameObjects.Container;
  private gameoverOverlay!: Phaser.GameObjects.Container;
  private gameoverSeal: Phaser.GameObjects.Image | null = null;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'WorkshopScene' });
  }

  public init(): void {
    this.screen = 'title';
    this.paused = false;
    this.score = 0;
    this.crystals = 0;
    this.jarsCompleted = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.timeLeft = ROUND_DURATION_SECONDS;
    this.burnerHeat = 100;
    this.draftActive = false;
    this.draftTimer = 15;
    this.draftVisualTimer = 0;
    this.currentJar = null;
    this.jarCounter = 0;
    this.busyRouting = false;
    this.firstMoveDone = false;
    this.apprenticePose = 'idle';
    this.poseTimer = 0;
    this.isDraggingJar = false;
    this.hoveredTool = null;
    this.lanternGlows = [];
  }

  public create(): void {
    this.audio = new AudioManager(this, this.saveData.muted);

    // Hydrate saved progress asynchronously without blocking startup
    loadSaveData().then((loaded) => {
      this.saveData = loaded;
      this.audio.setMuted(loaded.muted);
      this.refreshMuteLabel();
      this.syncPublicState();
    });
    this.unsubscribeAutoSave = registerAutoSave(() => this.saveData);

    // 1. Background + cozy lantern glows
    this.bgImage = this.add.image(0, 0, 'workshop_bg').setOrigin(0.5, 0.5).setDepth(0);
    for (let i = 0; i < 4; i++) {
      const glow = this.add
        .circle(0, 0, 56, 0xffb347, 0.16)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(1);
      this.lanternGlows.push(glow);
    }

    // 2. Apprentice Apothecary
    this.apprentice = this.add
      .sprite(0, 0, 'apprentice', 0)
      .setOrigin(0.5, 1.0)
      .setDepth(4);

    // 3. Royal Inspection Bell on the workbench right edge
    this.royalBell = this.add
      .image(0, 0, 'royal_bell')
      .setOrigin(0.5, 0.5)
      .setDepth(4);

    // 4. Intake Tray on the foreground workbench
    this.intakeTray = this.add.graphics().setDepth(3);
    this.intakeLabel = this.add
      .text(0, 0, 'ACTIVE MIXTURE', {
        fontFamily: 'Silkscreen, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#f5deb3',
      })
      .setOrigin(0.5)
      .setDepth(5);
    this.dragHintText = this.add
      .text(0, 0, 'DRAG JAR TO A TOOL (OR TAP TOOL)', {
        fontFamily: 'Silkscreen, monospace',
        fontSize: '12px',
        color: '#ffe49e',
        stroke: '#26160c',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(14);

    // 5. Four Isometric Tool Stations
    this.createToolStations();

    // 6. Active Mixed Jar (draggable)
    this.jarVisual = new JarVisual(this, 0, 0);
    this.jarVisual.setDepth(20);
    this.jarVisual.setSize(120, 150);
    this.jarVisual.setInteractive({ useHandCursor: true, draggable: true });
    this.input.setDraggable(this.jarVisual);

    this.bindDragAndKeyboard();

    // 7. Top HUD & Feedback Banner
    this.createHud();
    this.createFeedbackBanner();

    // 8. Title & Game Over Overlays
    this.createTitleOverlay();
    this.createGameOverOverlay();

    // Spawn a preview jar on the workbench so the live title world looks alive
    this.spawnNextJar(false);

    // Layout for current viewport & subscribe to resizes
    this.layout(this.scale.width, this.scale.height);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      if (!this.scene || !this.scene.isActive()) return;
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    // Register window.game handle
    this.registerWindowHandle();
    this.syncPublicState();

    // Clean shutdown
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
        this.unsubscribeAutoSave = null;
      }
      this.audio.destroy();
    });
  }

  private createToolStations(): void {
    for (const tool of TOOLS) {
      const container = this.add.container(0, 0).setDepth(8);
      const coaster = this.add.graphics();
      const sprite = this.add.image(0, -14, tool.textureKey).setOrigin(0.5, 0.5).setScale(0.46);
      const plateBg = this.add.graphics();

      const nameText = this.add
        .text(0, 48, `${tool.keyNum}. ${tool.shortLabel}`, {
          fontFamily: 'Silkscreen, monospace',
          fontSize: '13px',
          fontStyle: 'bold',
          color: '#fff6e0',
        })
        .setOrigin(0.5, 0.5);

      const subText = this.add
        .text(0, 64, CONTAMINANTS[tool.target].shortLabel, {
          fontFamily: 'Silkscreen, monospace',
          fontSize: '10px',
          color: tool.accentHex,
        })
        .setOrigin(0.5, 0.5);

      const hitZone = this.add.zone(0, 8, 132, 136).setInteractive({ useHandCursor: true });

      container.add([coaster, sprite, plateBg, nameText, subText, hitZone]);

      const station: ToolStationView = {
        id: tool.id,
        container,
        coaster,
        sprite,
        plateBg,
        nameText,
        subText,
        hitZone,
        baseX: 0,
        baseY: 0,
      };

      if (tool.id === 'burner') {
        station.flameGlow = this.add
          .circle(0, -4, 34, 0xff9b35, 0.25)
          .setBlendMode(Phaser.BlendModes.ADD);
        station.heatBg = this.add.graphics();
        station.heatFill = this.add.graphics();
        station.coldPrompt = this.add
          .text(0, -76, 'COLD! TAP TO RELIGHT', {
            fontFamily: 'Silkscreen, monospace',
            fontSize: '11px',
            fontStyle: 'bold',
            color: '#e0f7ff',
            backgroundColor: '#1d4ed8',
            padding: { x: 6, y: 3 },
          })
          .setOrigin(0.5, 0.5)
          .setVisible(false);
        container.add([station.flameGlow, station.heatBg, station.heatFill, station.coldPrompt]);
      }

      hitZone.on('pointerdown', () => {
        this.audio.unlockAndStartBgm();
        if (this.screen !== 'playing' || this.paused) return;
        if (tool.id === 'burner' && this.burnerHeat < 65) {
          this.relightBurner();
          return;
        }
        this.routeJarToTool(tool.id);
      });

      hitZone.on('pointerover', () => {
        if (this.screen === 'playing' && !this.isDraggingJar) {
          this.drawToolCoaster(station, true, false);
        }
      });

      hitZone.on('pointerout', () => {
        if (!this.isDraggingJar) {
          this.drawToolCoaster(station, false, false);
        }
      });

      this.stations[tool.id] = station;
    }
  }

  private drawToolCoaster(station: ToolStationView, highlight: boolean, selected: boolean): void {
    const tool = TOOL_BY_ID[station.id];
    const g = station.coaster;
    g.clear();

    // Soft drop shadow
    g.fillStyle(0x180e08, 0.45);
    g.fillEllipse(0, 26, 114, 44);

    // Brass coaster ring
    const ringColor = highlight ? 0xffe066 : selected ? 0x7be3f5 : 0x9c6c3b;
    const ringAlpha = highlight ? 0.95 : selected ? 0.85 : 0.72;
    g.lineStyle(highlight ? 4 : 2.5, ringColor, ringAlpha);
    g.fillStyle(highlight ? tool.accentColor : 0x3b2416, highlight ? 0.34 : 0.55);
    g.fillEllipse(0, 22, 108, 40);
    g.strokeEllipse(0, 22, 108, 40);

    // Nameplate background
    const p = station.plateBg;
    p.clear();
    p.fillStyle(0x21140d, 0.9);
    p.lineStyle(2, highlight ? 0xffe066 : 0xb38248, 0.95);
    p.fillRoundedRect(-58, 36, 116, 38, 6);
    p.strokeRoundedRect(-58, 36, 116, 38, 6);
  }

  private drawBurnerHeatBar(): void {
    const burner = this.stations.burner;
    if (!burner || !burner.heatBg || !burner.heatFill) return;

    const barW = 92;
    const barH = 10;
    const bx = -barW / 2;
    const by = -62;

    burner.heatBg.clear();
    burner.heatBg.fillStyle(0x1a110b, 0.92);
    burner.heatBg.lineStyle(1.5, 0xd4a459, 0.9);
    burner.heatBg.fillRoundedRect(bx - 2, by - 2, barW + 4, barH + 4, 4);
    burner.heatBg.strokeRoundedRect(bx - 2, by - 2, barW + 4, barH + 4, 4);

    burner.heatFill.clear();
    const frac = Phaser.Math.Clamp(this.burnerHeat / 100, 0, 1);
    const col = this.burnerHeat < 40 ? 0x38bdf8 : this.burnerHeat < 75 ? 0xf59e0b : 0xff6b2b;
    burner.heatFill.fillStyle(col, 1);
    if (frac > 0.02) {
      burner.heatFill.fillRoundedRect(bx, by, Math.max(4, barW * frac), barH, 3);
    }

    if (burner.flameGlow) {
      burner.flameGlow.setAlpha(0.06 + frac * 0.26);
      burner.flameGlow.setFillStyle(this.burnerHeat < 40 ? 0x38bdf8 : 0xff9b35);
    }
    if (burner.coldPrompt) {
      const showCold = this.screen === 'playing' && this.burnerHeat < 50;
      burner.coldPrompt.setVisible(showCold);
    }
  }

  private createHud(): void {
    this.hudContainer = this.add.container(0, 0).setDepth(40);
    this.hudBg = this.add.graphics();

    this.timerText = this.add.text(0, 0, '1:30', {
      fontFamily: 'Silkscreen, monospace',
      fontSize: '20px',
      fontStyle: 'bold',
      color: '#ffe49e',
    });

    this.scoreText = this.add.text(0, 0, 'PURITY 0', {
      fontFamily: 'Silkscreen, monospace',
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#fff6e0',
    });

    this.streakText = this.add.text(0, 0, '', {
      fontFamily: 'Silkscreen, monospace',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#9ee88e',
    });

    this.crystalIcon = this.add.image(0, 0, 'crystal_reward').setScale(0.14);
    this.crystalText = this.add.text(0, 0, '0', {
      fontFamily: 'Silkscreen, monospace',
      fontSize: '17px',
      fontStyle: 'bold',
      color: '#7be3f5',
    });

    this.orderText = this.add
      .text(0, 0, 'JAR #1', {
        fontFamily: 'Silkscreen, monospace',
        fontSize: '13px',
        color: '#f5deb3',
      })
      .setOrigin(0.5, 0.5);

    // Mute toggle button
    this.muteBtnContainer = this.add.container(0, 0);
    this.muteBtnBg = this.add.graphics();
    this.muteBtnText = this.add
      .text(0, 0, 'SFX ON', {
        fontFamily: 'Silkscreen, monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#ffe49e',
      })
      .setOrigin(0.5, 0.5);
    const muteZone = this.add.zone(0, 0, 82, 34).setInteractive({ useHandCursor: true });
    muteZone.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      const muted = this.audio.toggleMute();
      this.saveData.muted = muted;
      saveProgress(this.saveData);
      this.refreshMuteLabel();
      if (!muted) this.audio.playSfx('click', 0.45);
      this.syncPublicState();
    });
    this.muteBtnContainer.add([this.muteBtnBg, this.muteBtnText, muteZone]);

    this.hudContainer.add([
      this.hudBg,
      this.timerText,
      this.scoreText,
      this.streakText,
      this.crystalIcon,
      this.crystalText,
      this.orderText,
      this.muteBtnContainer,
    ]);
    this.hudContainer.setScrollFactor(0, 0, true);
    this.refreshMuteLabel();
  }

  private refreshMuteLabel(): void {
    if (!this.muteBtnText || !this.muteBtnBg) return;
    const muted = this.audio ? this.audio.isMuted() : this.saveData.muted;
    this.muteBtnText.setText(muted ? 'MUTED' : 'SOUND');
    this.muteBtnText.setColor(muted ? '#f87171' : '#ffe49e');
    this.muteBtnBg.clear();
    this.muteBtnBg.fillStyle(0x24160e, 0.92);
    this.muteBtnBg.lineStyle(2, muted ? 0xef4444 : 0xc28f49, 0.9);
    this.muteBtnBg.fillRoundedRect(-40, -16, 80, 32, 6);
    this.muteBtnBg.strokeRoundedRect(-40, -16, 80, 32, 6);
  }

  private createFeedbackBanner(): void {
    this.feedbackBanner = this.add.container(0, 0).setDepth(45).setAlpha(0);
    this.feedbackBg = this.add.graphics();
    this.feedbackText = this.add
      .text(0, 0, '', {
        fontFamily: 'Silkscreen, monospace',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#fff8e7',
        align: 'center',
      })
      .setOrigin(0.5, 0.5);
    this.feedbackBanner.add([this.feedbackBg, this.feedbackText]);
  }

  private showBanner(message: string, kind: 'good' | 'bad' | 'info' = 'info'): void {
    const palette = {
      good: { bg: 0x16422d, border: 0x6ee7b7, text: '#ecfdf5' },
      bad: { bg: 0x5c1919, border: 0xfca5a5, text: '#fef2f2' },
      info: { bg: 0x1e3552, border: 0x7dd3fc, text: '#f0f9ff' },
    }[kind];

    this.feedbackText.setText(message);
    this.feedbackText.setColor(palette.text);
    const padX = 18;
    const padY = 10;
    const bw = Math.max(240, this.feedbackText.width + padX * 2);
    const bh = Math.max(36, this.feedbackText.height + padY * 2);

    this.feedbackBg.clear();
    this.feedbackBg.fillStyle(palette.bg, 0.94);
    this.feedbackBg.lineStyle(2.5, palette.border, 1);
    this.feedbackBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 8);
    this.feedbackBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 8);

    this.feedbackBanner.setAlpha(1);
    this.feedbackBanner.setScale(0.92);
    this.tweens.killTweensOf(this.feedbackBanner);
    this.tweens.add({
      targets: this.feedbackBanner,
      scale: 1,
      duration: 140,
      ease: 'Back.easeOut',
    });
    this.feedbackTimer = kind === 'bad' ? 2.4 : 1.7;
  }

  private createTitleOverlay(): void {
    this.titleOverlay = this.add.container(0, 0).setDepth(60);

    const scrim = this.add.rectangle(0, 0, 2000, 1200, 0x140c07, 0.52);
    scrim.setInteractive(); // captures stray clicks cleanly

    const panel = this.add.graphics();
    panel.fillStyle(0x2a1a10, 0.96);
    panel.lineStyle(4, 0xd9a54c, 1);
    panel.fillRoundedRect(-290, -172, 580, 344, 14);
    panel.strokeRoundedRect(-290, -172, 580, 344, 14);
    panel.lineStyle(1.5, 0x6b4725, 0.9);
    panel.strokeRoundedRect(-280, -162, 560, 324, 10);

    const badge = this.add
      .text(0, -136, 'POTION FILTER PANTRY', {
        fontFamily: 'Silkscreen, monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#7be3f5',
      })
      .setOrigin(0.5);

    const title = this.add
      .text(0, -96, 'ALCHEMIST SIFT & BREW', {
        fontFamily: 'Silkscreen, monospace',
        fontSize: '28px',
        fontStyle: 'bold',
        color: '#ffe08a',
        stroke: '#1b0f07',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    const subtitle = this.add
      .text(
        0,
        -46,
        'Purify mixed jars in the right order\nbefore the Royal Inspection Bell rings!',
        {
          fontFamily: 'Silkscreen, monospace',
          fontSize: '13px',
          color: '#f5e6cc',
          align: 'center',
          lineSpacing: 4,
        }
      )
      .setOrigin(0.5);

    // 4-step order legend row
    const legendBg = this.add.graphics();
    legendBg.fillStyle(0x1b100a, 0.85);
    legendBg.lineStyle(1.5, 0x8c6239, 0.85);
    legendBg.fillRoundedRect(-256, -8, 512, 66, 8);
    legendBg.strokeRoundedRect(-256, -8, 512, 66, 8);

    const stepItems = [
      { key: 'tool_magnet', txt: '1. MAGNET\nIron' },
      { key: 'tool_sieve', txt: '2. SIEVE\nPebbles' },
      { key: 'tool_filter', txt: '3. FILTER\nSand' },
      { key: 'tool_burner', txt: '4. BURNER\nSalt' },
    ];
    const stepNodes: Phaser.GameObjects.GameObject[] = [];
    stepItems.forEach((st, idx) => {
      const sx = -190 + idx * 126;
      const icon = this.add.image(sx - 34, 25, st.key).setScale(0.18);
      const label = this.add
        .text(sx + 16, 25, st.txt, {
          fontFamily: 'Silkscreen, monospace',
          fontSize: '10px',
          color: '#fcebd2',
          align: 'center',
        })
        .setOrigin(0.5);
      stepNodes.push(icon, label);
    });

    // Primary Start CTA button
    const btnBg = this.add.graphics();
    const drawStartBtn = (hover: boolean) => {
      btnBg.clear();
      btnBg.fillStyle(hover ? 0x3b9e63 : 0x2c7d4d, 1);
      btnBg.lineStyle(3, 0xffe08a, 1);
      btnBg.fillRoundedRect(-130, 86, 260, 56, 10);
      btnBg.strokeRoundedRect(-130, 86, 260, 56, 10);
    };
    drawStartBtn(false);

    const btnText = this.add
      .text(0, 114, 'START BREWING', {
        fontFamily: 'Silkscreen, monospace',
        fontSize: '19px',
        fontStyle: 'bold',
        color: '#fffbeb',
      })
      .setOrigin(0.5);

    const btnZone = this.add.zone(0, 114, 268, 64).setInteractive({ useHandCursor: true });
    btnZone.on('pointerover', () => drawStartBtn(true));
    btnZone.on('pointerout', () => drawStartBtn(false));
    btnZone.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click', 0.6);
      this.startGame();
    });

    this.titleOverlay.add([
      scrim,
      panel,
      badge,
      title,
      subtitle,
      legendBg,
      ...stepNodes,
      btnBg,
      btnText,
      btnZone,
    ]);
  }

  private createGameOverOverlay(): void {
    this.gameoverOverlay = this.add.container(0, 0).setDepth(70).setVisible(false);
  }

  private showGameOverSheet(): void {
    this.gameoverOverlay.removeAll(true);
    this.gameoverOverlay.setVisible(true);

    const rank = getRoyalRank(this.score);

    const scrim = this.add.rectangle(0, 0, 2000, 1200, 0x120a05, 0.68);
    scrim.setInteractive();

    // Parchment Royal Inspection Score Sheet
    const sheet = this.add.graphics();
    sheet.fillStyle(0xf2e3c6, 1);
    sheet.lineStyle(5, 0x6b4226, 1);
    sheet.fillRoundedRect(-270, -184, 540, 368, 12);
    sheet.strokeRoundedRect(-270, -184, 540, 368, 12);
    sheet.lineStyle(2, 0xb88b4a, 0.9);
    sheet.strokeRoundedRect(-258, -172, 516, 344, 8);

    const header = this.add
      .text(0, -142, 'ROYAL INSPECTION REPORT', {
        fontFamily: 'Silkscreen, monospace',
        fontSize: '21px',
        fontStyle: 'bold',
        color: '#4a2511',
      })
      .setOrigin(0.5);

    const divider = this.add.graphics();
    divider.lineStyle(2, 0xa87c45, 0.8);
    divider.lineBetween(-220, -116, 220, -116);

    const statsLines = [
      `PURITY SCORE:   ${this.score}`,
      `JARS PURIFIED:  ${this.jarsCompleted}`,
      `CRYSTALS:       ${this.crystals}`,
      `BEST STREAK:    x${this.bestStreak}`,
      `HIGH SCORE:     ${this.saveData.highScore}`,
    ];

    const statsText = this.add
      .text(-210, -96, statsLines.join('\n'), {
        fontFamily: 'Silkscreen, monospace',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#3b2010',
        lineSpacing: 11,
      })
      .setOrigin(0, 0);

    const rankLabel = this.add
      .text(138, -88, `RANK ${rank.grade}`, {
        fontFamily: 'Silkscreen, monospace',
        fontSize: '24px',
        fontStyle: 'bold',
        color: '#8c1d18',
      })
      .setOrigin(0.5);

    const rankTitle = this.add
      .text(138, 66, rank.title, {
        fontFamily: 'Silkscreen, monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#5c2e14',
        align: 'center',
        wordWrap: { width: 170 },
      })
      .setOrigin(0.5);

    // Heavy Crimson Wax Seal stamping down cleanly at top-level depth
    if (this.gameoverSeal) {
      this.gameoverSeal.destroy();
      this.gameoverSeal = null;
    }
    const overlayScale = this.gameoverOverlay.scaleX || 1;
    const sealX = this.gameoverOverlay.x + 146 * overlayScale;
    const sealY = this.gameoverOverlay.y - 8 * overlayScale;
    const seal = this.add
      .image(sealX, sealY, 'wax_seal')
      .setOrigin(0.5, 0.5)
      .setDepth(75)
      .setScale(1.6 * overlayScale)
      .setAlpha(0);
    this.gameoverSeal = seal;

    this.tweens.add({
      targets: seal,
      scale: 0.44 * overlayScale,
      alpha: 1,
      duration: 260,
      delay: 140,
      ease: 'Cubic.easeIn',
      onComplete: () => {
        this.audio.playSfx('wax_seal', 0.85);
        this.cameras.main.shake(180, 0.009);
      },
    });

    // Play Again CTA
    const btnBg = this.add.graphics();
    const drawReplay = (hover: boolean) => {
      btnBg.clear();
      btnBg.fillStyle(hover ? 0x3b9e63 : 0x2c7d4d, 1);
      btnBg.lineStyle(3, 0x4a2511, 1);
      btnBg.fillRoundedRect(-124, 108, 248, 52, 9);
      btnBg.strokeRoundedRect(-124, 108, 248, 52, 9);
    };
    drawReplay(false);

    const btnTxt = this.add
      .text(0, 134, 'BREW AGAIN', {
        fontFamily: 'Silkscreen, monospace',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#fffbeb',
      })
      .setOrigin(0.5);

    const btnZone = this.add.zone(0, 134, 254, 58).setInteractive({ useHandCursor: true });
    btnZone.on('pointerover', () => drawReplay(true));
    btnZone.on('pointerout', () => drawReplay(false));
    btnZone.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click', 0.6);
      this.startGame();
    });

    this.gameoverOverlay.add([
      scrim,
      sheet,
      header,
      divider,
      statsText,
      rankLabel,
      rankTitle,
      btnBg,
      btnTxt,
      btnZone,
    ]);
  }

  private bindDragAndKeyboard(): void {
    this.input.on('dragstart', (_pointer: Phaser.Input.Pointer, obj: Phaser.GameObjects.GameObject) => {
      if (obj !== this.jarVisual || this.screen !== 'playing' || this.paused || this.busyRouting) {
        return;
      }
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('clink', 0.5);
      this.isDraggingJar = true;
      this.tweens.killTweensOf(this.jarVisual);
      this.jarVisual.setScale(this.getJarBaseScale() * 1.08);
      this.setApprenticePose('working', 0);
    });

    this.input.on(
      'drag',
      (
        _pointer: Phaser.Input.Pointer,
        obj: Phaser.GameObjects.GameObject,
        dragX: number,
        dragY: number
      ) => {
        if (!this.isDraggingJar || obj !== this.jarVisual) return;
        this.jarVisual.setPosition(dragX, dragY);
        this.hoveredTool = this.findNearestTool(dragX, dragY, 115 * this.getWorldScale());
        for (const tool of TOOLS) {
          this.drawToolCoaster(this.stations[tool.id], this.hoveredTool === tool.id, false);
        }
      }
    );

    this.input.on('dragend', (_pointer: Phaser.Input.Pointer, obj: Phaser.GameObjects.GameObject) => {
      if (!this.isDraggingJar || obj !== this.jarVisual) return;
      this.isDraggingJar = false;
      const target = this.hoveredTool;
      this.hoveredTool = null;
      for (const tool of TOOLS) {
        this.drawToolCoaster(this.stations[tool.id], false, false);
      }

      if (target) {
        this.routeJarToTool(target);
      } else {
        this.returnJarHome();
        if (this.apprenticePose === 'working') {
          this.setApprenticePose('idle', 0);
        }
      }
    });

    // Keyboard shortcuts (1-4 tools, R/Space relight or start, Enter start/restart)
    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
      this.audio.unlockAndStartBgm();
      if (this.screen === 'title' && (event.code === 'Enter' || event.code === 'Space')) {
        this.audio.playSfx('click', 0.6);
        this.startGame();
        return;
      }
      if (this.screen === 'gameover' && (event.code === 'Enter' || event.code === 'Space')) {
        this.audio.playSfx('click', 0.6);
        this.startGame();
        return;
      }
      if (this.screen !== 'playing' || this.paused) return;

      if (event.key === '1') this.routeJarToTool('magnet');
      else if (event.key === '2') this.routeJarToTool('sieve');
      else if (event.key === '3') this.routeJarToTool('filter');
      else if (event.key === '4') this.routeJarToTool('burner');
      else if (event.code === 'KeyR' || event.code === 'Space') {
        if (this.burnerHeat < 75) {
          this.relightBurner();
        }
      }
    });
  }

  private findNearestTool(x: number, y: number, maxDist: number): ToolId | null {
    let best: ToolId | null = null;
    let bestDist = maxDist;
    for (const tool of TOOLS) {
      const st = this.stations[tool.id];
      const d = Phaser.Math.Distance.Between(x, y, st.baseX, st.baseY);
      if (d < bestDist) {
        bestDist = d;
        best = tool.id;
      }
    }
    return best;
  }

  public startGame(): void {
    this.screen = 'playing';
    this.paused = false;
    this.score = 0;
    this.crystals = 0;
    this.jarsCompleted = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.timeLeft = ROUND_DURATION_SECONDS;
    this.burnerHeat = 100;
    this.draftActive = false;
    this.draftTimer = 15;
    this.draftVisualTimer = 0;
    this.jarCounter = 0;
    this.busyRouting = false;
    this.firstMoveDone = false;
    this.isDraggingJar = false;

    this.titleOverlay.setVisible(false);
    this.gameoverOverlay.setVisible(false);
    this.dragHintText.setVisible(true);
    this.setApprenticePose('idle', 0);

    this.spawnNextJar(true);
    this.drawBurnerHeatBar();
    this.refreshHud();
    this.showBanner('PURIFY EACH JAR: MAGNET > SIEVE > FILTER > BURNER', 'info');
    this.syncPublicState();
  }

  private spawnNextJar(animate: boolean): void {
    const contaminants = generateJarContaminants(this.jarCounter);
    const name = POTION_NAMES[this.jarCounter % POTION_NAMES.length];
    this.jarCounter += 1;

    this.currentJar = {
      id: this.jarCounter,
      name,
      contaminants: [...contaminants],
      remaining: [...contaminants],
      hadMistake: false,
    };

    this.jarVisual.setContaminants(this.currentJar.remaining);
    const baseScale = this.getJarBaseScale();
    this.jarVisual.setAlpha(1);
    this.jarVisual.setScale(baseScale);

    if (animate) {
      this.jarVisual.setPosition(this.jarHomeX, this.jarHomeY + 90);
      this.tweens.add({
        targets: this.jarVisual,
        x: this.jarHomeX,
        y: this.jarHomeY,
        duration: 240,
        ease: 'Back.easeOut',
      });
    } else {
      this.jarVisual.setPosition(this.jarHomeX, this.jarHomeY);
    }

    this.refreshHud();
    this.syncPublicState();
  }

  public routeJarToTool(toolId: ToolId): { ok: boolean; reason: string } {
    if (this.screen !== 'playing' || this.paused || this.busyRouting || !this.currentJar) {
      return { ok: false, reason: 'Not ready' };
    }

    const check = evaluateSeparation(this.currentJar.remaining, toolId, this.burnerHeat);
    const station = this.stations[toolId];
    this.busyRouting = true;
    this.firstMoveDone = true;
    this.dragHintText.setVisible(false);

    // Smoothly arc jar onto the chosen tool station, then resolve
    this.tweens.killTweensOf(this.jarVisual);
    this.tweens.add({
      targets: this.jarVisual,
      x: station.baseX,
      y: station.baseY - 22 * this.getWorldScale(),
      scale: this.getJarBaseScale() * 0.9,
      duration: 150,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        if (check.ok) {
          this.handleCleanSeparation(toolId, station, check.shortTip);
        } else {
          this.handleBackfire(toolId, station, check.reason, check.shortTip);
        }
      },
    });

    return { ok: check.ok, reason: check.reason };
  }

  private handleCleanSeparation(toolId: ToolId, station: ToolStationView, shortTip: string): void {
    if (!this.currentJar) {
      this.busyRouting = false;
      return;
    }

    const tool = TOOL_BY_ID[toolId];
    this.audio.playSfx(toolId, 0.72);
    if (navigator.vibrate) navigator.vibrate(14);

    // Remove the separated contaminant
    this.currentJar.remaining = this.currentJar.remaining.filter((c) => c !== tool.target);
    this.jarVisual.setContaminants(this.currentJar.remaining);

    // Score & streak
    this.streak += 1;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    const stepPoints = 50 + Math.min(this.streak - 1, 6) * 15;
    this.score += stepPoints;

    // Station bounce & themed separation particles
    this.tweens.add({
      targets: station.sprite,
      scaleY: station.sprite.scaleY * 1.18,
      scaleX: station.sprite.scaleX * 0.92,
      yoyo: true,
      duration: 110,
      ease: 'Quad.easeOut',
    });

    this.spawnSparkles(station.baseX, station.baseY - 20, tool.accentColor, 14);
    this.spawnFloatingText(station.baseX, station.baseY - 64, `+${stepPoints} ${shortTip}`, '#a7f3d0');
    this.setApprenticePose('happy', 1.1);

    // Check if the jar is completely purified!
    if (this.currentJar.remaining.length === 0) {
      this.completeCurrentJar(station);
    } else {
      this.showBanner(TOOL_BY_ID[toolId].actionVerb, 'good');
      this.time.delayedCall(220, () => {
        this.returnJarHome();
        this.busyRouting = false;
      });
    }

    this.refreshHud();
    this.syncPublicState();
  }

  private completeCurrentJar(station: ToolStationView): void {
    const cleanBonus = this.currentJar && !this.currentJar.hadMistake ? 150 : 75;
    const crystalGain = this.currentJar && !this.currentJar.hadMistake ? 2 : 1;

    this.score += cleanBonus;
    this.crystals += crystalGain;
    this.jarsCompleted += 1;
    this.timeLeft = Math.min(ROUND_DURATION_SECONDS, this.timeLeft + 4);

    // Update persistent high score immediately on milestone
    let dirty = false;
    if (this.score > this.saveData.highScore) {
      this.saveData.highScore = this.score;
      dirty = true;
    }
    if (this.crystals > this.saveData.bestCrystals) {
      this.saveData.bestCrystals = this.crystals;
      dirty = true;
    }
    this.saveData.totalJarsPurified += 1;
    dirty = true;
    if (dirty) saveProgress(this.saveData);

    this.audio.playSfx('crystal', 0.78);
    this.setApprenticePose('happy', 1.5);
    this.showBanner(
      cleanBonus >= 150
        ? `PURE BATCH! +${cleanBonus} & +${crystalGain} CRYSTALS!`
        : `JAR PURIFIED! +${cleanBonus} & +${crystalGain} CRYSTAL`,
      'good'
    );

    // Spawn sparkling crystal reward flying up from the station to the HUD crystal counter
    const crystal = this.add
      .image(station.baseX, station.baseY - 24, 'crystal_reward')
      .setScale(0.32 * this.getWorldScale())
      .setDepth(50);

    this.spawnSparkles(station.baseX, station.baseY - 24, 0x7be3f5, 22);
    this.tweens.add({
      targets: this.jarVisual,
      alpha: 0,
      scale: this.getJarBaseScale() * 0.4,
      duration: 200,
    });

    this.tweens.add({
      targets: crystal,
      x: this.crystalIcon.x,
      y: this.crystalIcon.y,
      scale: 0.14,
      duration: 520,
      ease: 'Cubic.easeInOut',
      onComplete: () => {
        crystal.destroy();
        this.tweens.add({
          targets: this.crystalIcon,
          scale: 0.2,
          yoyo: true,
          duration: 110,
        });
      },
    });

    this.time.delayedCall(420, () => {
      if (this.screen === 'playing') {
        this.spawnNextJar(true);
      }
      this.busyRouting = false;
    });
  }

  private handleBackfire(
    toolId: ToolId,
    station: ToolStationView,
    reason: string,
    shortTip: string
  ): void {
    if (this.currentJar) {
      this.currentJar.hadMistake = true;
    }
    this.streak = 0;
    this.score = Math.max(0, this.score - 35);
    this.timeLeft = Math.max(0, this.timeLeft - 3);

    this.audio.playSfx('backfire', 0.78);
    if (navigator.vibrate) navigator.vibrate([25, 30, 25]);
    this.cameras.main.shake(200, 0.007);

    // Harmless puff of dark soot smoke + orange sparks
    this.spawnSmokePuff(station.baseX, station.baseY - 24);
    this.spawnSparkles(station.baseX, station.baseY - 20, 0xff9233, 12);
    this.spawnFloatingText(station.baseX, station.baseY - 68, `${shortTip} -3s`, '#fca5a5');
    this.setApprenticePose('sooty', 1.45);
    this.showBanner(reason, 'bad');

    // Slight flash on the station sprite
    station.sprite.setTint(0xffa07a).setTintMode(Phaser.TintModes.FILL);
    this.time.delayedCall(160, () => {
      station.sprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
    });

    // If burner was cold, nudge player to tap it
    if (toolId === 'burner' && this.burnerHeat < 40) {
      this.drawBurnerHeatBar();
    }

    this.time.delayedCall(280, () => {
      this.returnJarHome();
      this.busyRouting = false;
    });

    this.refreshHud();
    this.syncPublicState();
  }

  private returnJarHome(): void {
    this.tweens.killTweensOf(this.jarVisual);
    this.tweens.add({
      targets: this.jarVisual,
      x: this.jarHomeX,
      y: this.jarHomeY,
      scale: this.getJarBaseScale(),
      duration: 180,
      ease: 'Back.easeOut',
    });
  }

  public triggerDraft(): void {
    if (this.screen !== 'playing') return;
    this.draftActive = true;
    this.draftVisualTimer = 2.6;
    this.burnerHeat = Math.max(12, this.burnerHeat - 78);
    this.audio.playSfx('draft', 0.65);
    this.drawBurnerHeatBar();
    this.showBanner('SUDDEN DRAFT! TAP THE BURNER TO RELIGHT!', 'info');
    this.spawnDraftWindStreaks();
    this.syncPublicState();
  }

  public relightBurner(): boolean {
    if (this.screen !== 'playing' || this.paused) return false;
    this.burnerHeat = 100;
    this.draftActive = false;
    this.audio.playSfx('relight', 0.72);
    const burner = this.stations.burner;
    this.spawnSparkles(burner.baseX, burner.baseY - 10, 0xff9b35, 16);
    this.spawnFloatingText(burner.baseX, burner.baseY - 66, 'FLAME RELIT!', '#fde68a');
    this.drawBurnerHeatBar();
    this.syncPublicState();
    return true;
  }

  private finishInspectionRound(): void {
    if (this.screen === 'gameover') return;
    this.screen = 'gameover';
    this.timeLeft = 0;
    this.busyRouting = false;
    this.isDraggingJar = false;

    if (this.score > this.saveData.highScore) {
      this.saveData.highScore = this.score;
    }
    if (this.crystals > this.saveData.bestCrystals) {
      this.saveData.bestCrystals = this.crystals;
    }
    saveProgress(this.saveData);

    // Ring the royal inspection bell!
    this.audio.playSfx('bell', 0.82);
    this.tweens.add({
      targets: this.royalBell,
      angle: { from: -14, to: 14 },
      duration: 65,
      yoyo: true,
      repeat: 5,
      onComplete: () => this.royalBell.setAngle(0),
    });

    this.refreshHud();
    this.showGameOverSheet();
    this.syncPublicState();
  }

  private setApprenticePose(pose: 'idle' | 'happy' | 'sooty' | 'working', duration: number): void {
    this.apprenticePose = pose;
    this.poseTimer = duration;
    const frameMap = { idle: 0, happy: 1, sooty: 2, working: 3 };
    this.apprentice.setFrame(frameMap[pose]);
  }

  private spawnSparkles(x: number, y: number, tint: number, count: number): void {
    const emitter = this.add.particles(x, y, 'px_spark', {
      speed: { min: 45, max: 145 },
      angle: { min: 0, max: 360 },
      scale: { start: 1.3, end: 0 },
      lifespan: { min: 280, max: 520 },
      tint,
      emitting: false,
    });
    emitter.setDepth(48);
    emitter.explode(count);
    this.time.delayedCall(600, () => emitter.destroy());
  }

  private spawnSmokePuff(x: number, y: number): void {
    const emitter = this.add.particles(x, y, 'px_smoke', {
      speed: { min: 25, max: 85 },
      angle: { min: 200, max: 340 },
      scale: { start: 0.9, end: 2.1 },
      alpha: { start: 0.85, end: 0 },
      lifespan: { min: 450, max: 750 },
      tint: [0x52525b, 0x71717a, 0x3f3f46],
      emitting: false,
    });
    emitter.setDepth(47);
    emitter.explode(14);
    this.time.delayedCall(820, () => emitter.destroy());
  }

  private spawnDraftWindStreaks(): void {
    const { width, height } = this.scale;
    const burner = this.stations.burner;
    for (let i = 0; i < 8; i++) {
      const startX = width + 30 + i * 28;
      const startY = height * 0.22 + i * 26;
      const streak = this.add
        .image(startX, startY, 'px_wind')
        .setScale(1.8 + (i % 3) * 0.5, 1.3)
        .setAlpha(0.75)
        .setDepth(46);

      this.tweens.add({
        targets: streak,
        x: burner.baseX - 180 - i * 20,
        y: burner.baseY + (i % 2 === 0 ? -24 : 18),
        alpha: 0,
        duration: 750 + i * 70,
        delay: i * 55,
        ease: 'Sine.easeInOut',
        onComplete: () => streak.destroy(),
      });
    }
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string): void {
    const label = this.add
      .text(x, y, text, {
        fontFamily: 'Silkscreen, monospace',
        fontSize: '14px',
        fontStyle: 'bold',
        color,
        stroke: '#1c1008',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(52);

    this.tweens.add({
      targets: label,
      y: y - 42,
      alpha: 0,
      duration: 850,
      ease: 'Cubic.easeOut',
      onComplete: () => label.destroy(),
    });
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.1);
    this.stepSimulation(dt);
    this.pollHardwareGamepad();
  }

  private stepSimulation(dt: number): void {
    this.animClock += dt;

    // Subtle warm lantern flicker
    this.lanternGlows.forEach((glow, idx) => {
      glow.setAlpha(0.13 + Math.sin(this.animClock * 3.1 + idx * 1.7) * 0.045);
    });

    // Gentle breathing bob on apprentice
    if (this.apprentice) {
      const baseScale = this.getApprenticeScale();
      const bob = Math.sin(this.animClock * 3.2) * 0.018;
      this.apprentice.setScale(baseScale, baseScale * (1 + bob));
    }

    // Update animated liquid & iron shimmer inside active jar
    this.jarVisual.updateVisual(dt);

    if (this.paused) return;

    // Apprentice reaction pose timer
    if (this.poseTimer > 0) {
      this.poseTimer -= dt;
      if (this.poseTimer <= 0 && !this.isDraggingJar) {
        this.setApprenticePose('idle', 0);
      }
    }

    // Feedback banner fade-out
    if (this.feedbackTimer > 0) {
      this.feedbackTimer -= dt;
      if (this.feedbackTimer <= 0) {
        this.tweens.add({
          targets: this.feedbackBanner,
          alpha: 0,
          duration: 240,
        });
      }
    }

    if (this.screen !== 'playing') return;

    // Royal Inspection countdown
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    if (this.timeLeft <= 0) {
      this.finishInspectionRound();
      return;
    }

    // Sudden Draft scheduling
    this.draftTimer -= dt;
    if (this.draftTimer <= 0) {
      this.draftTimer = 18 + (this.jarCounter % 3) * 3;
      this.triggerDraft();
    }

    if (this.draftVisualTimer > 0) {
      this.draftVisualTimer -= dt;
      if (this.draftVisualTimer <= 0) {
        this.draftActive = false;
      }
    }

    // Burner slowly self-reheats so player is never soft-locked
    if (this.burnerHeat < 100) {
      this.burnerHeat = Math.min(100, this.burnerHeat + dt * 11);
      this.drawBurnerHeatBar();
    }

    // Drag hint subtle pulse
    if (!this.firstMoveDone && this.dragHintText.visible) {
      this.dragHintText.setAlpha(0.68 + Math.sin(this.animClock * 4.5) * 0.3);
    }

    this.refreshHud();
    this.syncPublicState();
  }

  private pollHardwareGamepad(): void {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads && pads[0];
    if (!pad) return;

    const pressed = (idx: number) => Boolean(pad.buttons[idx]?.pressed);
    const justPressed = (idx: number) => pressed(idx) && !this.lastGamepadButtons[idx];

    if (this.screen === 'title' || this.screen === 'gameover') {
      if (justPressed(0) || justPressed(9)) {
        this.audio.unlockAndStartBgm();
        this.startGame();
      }
    } else if (this.screen === 'playing' && !this.paused) {
      if (justPressed(14) || justPressed(4)) {
        this.selectedToolIndex = (this.selectedToolIndex + TOOLS.length - 1) % TOOLS.length;
        this.updateGamepadSelectionHighlight();
      } else if (justPressed(15) || justPressed(5)) {
        this.selectedToolIndex = (this.selectedToolIndex + 1) % TOOLS.length;
        this.updateGamepadSelectionHighlight();
      } else if (justPressed(0)) {
        this.routeJarToTool(TOOLS[this.selectedToolIndex].id);
      } else if (justPressed(2)) {
        this.relightBurner();
      }
    }

    this.lastGamepadButtons = pad.buttons.map((b) => b.pressed);
  }

  private updateGamepadSelectionHighlight(): void {
    TOOLS.forEach((t, idx) => {
      this.drawToolCoaster(this.stations[t.id], false, idx === this.selectedToolIndex);
    });
  }

  private refreshHud(): void {
    const secs = Math.ceil(this.timeLeft);
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    this.timerText.setText(`${mins}:${rem < 10 ? '0' : ''}${rem}`);
    this.timerText.setColor(secs <= 15 ? '#ff7b7b' : '#ffe49e');

    this.scoreText.setText(`PURITY ${this.score}`);
    this.streakText.setText(this.streak >= 2 ? `x${this.streak}` : '');
    this.crystalText.setText(`${this.crystals}`);

    if (this.currentJar) {
      this.orderText.setText(`#${this.currentJar.id} ${this.currentJar.name.toUpperCase()}`);
    }
  }

  private getWorldScale(): number {
    const { width, height } = this.scale;
    return Phaser.Math.Clamp(Math.min(width / 1280, height / 720), 0.56, 1.15);
  }

  private getJarBaseScale(): number {
    return this.getWorldScale() * 1.0;
  }

  private getApprenticeScale(): number {
    return this.getWorldScale() * 0.5;
  }

  private layout(width: number, height: number): void {
    const s = this.getWorldScale();
    const isCompact = width < 920 || height < 460;

    // 1. Cover-fit background
    const bgScale = Math.max(width / 2048, height / 1024);
    this.bgImage.setPosition(width / 2, height / 2).setScale(bgScale);

    // Position ambient lantern glows over the 4 workshop lanterns
    const lanternNorms: [number, number][] = [
      [0.05, 0.36],
      [0.28, 0.16],
      [0.61, 0.10],
      [0.92, 0.32],
    ];
    this.lanternGlows.forEach((g, idx) => {
      const [nx, ny] = lanternNorms[idx];
      const lx = width / 2 + (nx - 0.5) * 2048 * bgScale;
      const ly = height / 2 + (ny - 0.5) * 1024 * bgScale;
      g.setPosition(lx, ly).setRadius(54 * bgScale);
    });

    // 2. Top HUD Bar (with safe margins & left clearance on compact/mobile viewports)
    const hudPadX = isCompact ? 58 : 20;
    const hudH = isCompact ? 46 : 54;
    const hudTop = isCompact ? 8 : 14;
    const hudW = width - hudPadX - 16;

    this.hudBg.clear();
    this.hudBg.fillStyle(0x1f130c, 0.88);
    this.hudBg.lineStyle(2, 0xc28f49, 0.92);
    this.hudBg.fillRoundedRect(hudPadX, hudTop, hudW, hudH, 10);
    this.hudBg.strokeRoundedRect(hudPadX, hudTop, hudW, hudH, 10);

    const hudMidY = hudTop + hudH / 2;
    this.timerText
      .setFontSize(isCompact ? '16px' : '21px')
      .setOrigin(0, 0.5)
      .setPosition(hudPadX + 16, hudMidY);

    this.scoreText
      .setFontSize(isCompact ? '14px' : '17px')
      .setOrigin(0, 0.5)
      .setPosition(hudPadX + (isCompact ? 92 : 122), hudMidY);

    this.streakText
      .setFontSize(isCompact ? '12px' : '14px')
      .setOrigin(0, 0.5)
      .setPosition(hudPadX + (isCompact ? 215 : 276), hudMidY);

    this.orderText
      .setFontSize(isCompact ? '11px' : '13px')
      .setPosition(hudPadX + hudW * 0.54, hudMidY)
      .setVisible(width >= 680);

    this.muteBtnContainer
      .setPosition(hudPadX + hudW - 50, hudMidY)
      .setScale(isCompact ? 0.86 : 1);

    const crysX = hudPadX + hudW - (isCompact ? 132 : 158);
    this.crystalIcon.setPosition(crysX, hudMidY).setScale(isCompact ? 0.12 : 0.15);
    this.crystalText
      .setFontSize(isCompact ? '14px' : '18px')
      .setOrigin(0, 0.5)
      .setPosition(crysX + 20, hudMidY);

    // Feedback banner cleanly below HUD bar
    this.feedbackBanner.setPosition(width / 2, hudTop + hudH + (isCompact ? 24 : 30));

    // 3. Workbench Tool Stations arranged across the wooden table surface
    const stationY = height * (isCompact ? 0.48 : 0.47);
    const arcOffsets = [0.02, -0.03, -0.03, 0.02];
    const startX = width * (isCompact ? 0.22 : 0.25);
    const endX = width * (isCompact ? 0.84 : 0.81);
    const spanX = endX - startX;

    TOOLS.forEach((tool, idx) => {
      const st = this.stations[tool.id];
      const frac = idx / (TOOLS.length - 1);
      st.baseX = startX + spanX * frac;
      st.baseY = stationY + height * arcOffsets[idx];
      st.container.setPosition(st.baseX, st.baseY).setScale(s);
      this.drawToolCoaster(st, this.hoveredTool === tool.id, false);
    });
    this.drawBurnerHeatBar();

    // 4. Apprentice Apothecary standing on left side of workbench
    this.apprentice.setPosition(width * (isCompact ? 0.09 : 0.11), height * 0.78);
    this.apprentice.setScale(this.getApprenticeScale());

    // 5. Royal Inspection Bell on the right side of the workbench
    this.royalBell
      .setPosition(width * 0.92, height * 0.72)
      .setScale(0.32 * s);

    // 6. Active Jar Intake Tray (foreground center-bottom)
    this.jarHomeX = width * 0.51;
    this.jarHomeY = height * (isCompact ? 0.75 : 0.77);

    this.intakeTray.clear();
    const trayW = 240 * s;
    const trayH = 82 * s;
    this.intakeTray.fillStyle(0x2b180e, 0.68);
    this.intakeTray.lineStyle(3, 0xc79248, 0.85);
    this.intakeTray.fillEllipse(this.jarHomeX, this.jarHomeY + 34 * s, trayW, trayH);
    this.intakeTray.strokeEllipse(this.jarHomeX, this.jarHomeY + 34 * s, trayW, trayH);

    this.intakeLabel
      .setFontSize(isCompact ? '10px' : '12px')
      .setPosition(this.jarHomeX, this.jarHomeY - 76 * s);

    this.dragHintText
      .setFontSize(isCompact ? '11px' : '13px')
      .setPosition(this.jarHomeX, Math.min(height - 16, this.jarHomeY + 106 * s));

    if (!this.isDraggingJar && !this.busyRouting) {
      this.jarVisual.setPosition(this.jarHomeX, this.jarHomeY);
      this.jarVisual.setScale(this.getJarBaseScale());
    }

    // 7. Center overlays with safe scaling so they never clip on phones
    const overlayScale = Phaser.Math.Clamp(Math.min((width - 32) / 620, (height - 28) / 390), 0.58, 1.05);
    this.titleOverlay.setPosition(width / 2, height / 2).setScale(overlayScale);
    this.gameoverOverlay.setPosition(width / 2, height / 2).setScale(overlayScale);
    if (this.gameoverSeal) {
      this.gameoverSeal
        .setPosition(width / 2 + 146 * overlayScale, height / 2 - 8 * overlayScale)
        .setScale(0.44 * overlayScale);
    }
  }

  private getPublicState(): GamePublicState {
    return {
      screen: this.screen,
      score: this.score,
      lives: 1,
      crystals: this.crystals,
      jarsCompleted: this.jarsCompleted,
      streak: this.streak,
      bestStreak: this.bestStreak,
      timeLeft: Math.round(this.timeLeft * 10) / 10,
      burnerHeat: Math.round(this.burnerHeat),
      draftActive: this.draftActive,
      muted: this.audio ? this.audio.isMuted() : this.saveData.muted,
      highScore: this.saveData.highScore,
      currentJar: this.currentJar
        ? {
            name: this.currentJar.name,
            remaining: [...this.currentJar.remaining],
          }
        : null,
      player: {
        pose: this.apprenticePose,
      },
    };
  }

  private syncPublicState(): void {
    if (window.game) {
      window.game.state = this.getPublicState();
    }
  }

  private registerWindowHandle(): void {
    window.game = {
      state: this.getPublicState(),
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(dt);
        }
        this.syncPublicState();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      startGame: () => this.startGame(),
      routeToTool: (toolId: ToolId) => this.routeJarToTool(toolId),
      relightBurner: () => this.relightBurner(),
      triggerDraft: () => this.triggerDraft(),
    };
  }
}
