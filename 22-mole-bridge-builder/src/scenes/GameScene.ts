import Phaser from 'phaser';
import { audioManager } from '../audio';
import {
  formatQuantity,
  formatSci,
  getLevelById,
  LEVELS,
  UNIT_COLORS,
} from '../data/levels';
import { persistSaveData, registerAutoSave } from '../platform';
import { appState, markLevelCompleted } from '../state';
import { ChemUnit, LevelDef } from '../types';
import { BridgeTile, TILE_LOGICAL_H, TILE_LOGICAL_W } from '../ui/BridgeTile';

interface SlotVisual {
  index: number;
  x: number;
  y: number;
  w: number;
  h: number;
  gfx: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.Text;
  tile: BridgeTile | null;
}

export class GameScene extends Phaser.Scene {
  private currentLevel!: LevelDef;
  private phase: 'building' | 'running' | 'derailed' | 'complete' = 'building';

  // Background & stage objects
  private bgImage!: Phaser.GameObjects.Image;
  private bgDim!: Phaser.GameObjects.Rectangle;
  private stageRailsGfx!: Phaser.GameObjects.Graphics;
  private depotSprite!: Phaser.GameObjects.Image;
  private reactorSprite!: Phaser.GameObjects.Sprite;
  private robotSprite!: Phaser.GameObjects.Sprite;

  // In-world badges for Depot, Reactor, and Railcar cargo
  private depotBadge!: Phaser.GameObjects.Container;
  private reactorBadge!: Phaser.GameObjects.Container;
  private cargoBadge!: Phaser.GameObjects.Container;
  private cargoBg!: Phaser.GameObjects.Graphics;
  private cargoText!: Phaser.GameObjects.Text;

  // Slots & Tiles
  private slots: SlotVisual[] = [];
  private multDots: Phaser.GameObjects.Text[] = [];
  private tiles: BridgeTile[] = [];
  private selectedTile: BridgeTile | null = null;

  // HUD
  private topBarBg!: Phaser.GameObjects.Graphics;
  private levelPillBtn!: Phaser.GameObjects.Container;
  private levelPillText!: Phaser.GameObjects.Text;
  private substancePill!: Phaser.GameObjects.Container;
  private substanceText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private hintBtn!: Phaser.GameObjects.Container;
  private resetBtn!: Phaser.GameObjects.Container;
  private muteBtn!: Phaser.GameObjects.Container;
  private muteBtnText!: Phaser.GameObjects.Text;

  // Bottom dock
  private dockBg!: Phaser.GameObjects.Graphics;
  private dockHintText!: Phaser.GameObjects.Text;
  private launchBtn!: Phaser.GameObjects.Container;
  private launchBtnBg!: Phaser.GameObjects.Graphics;
  private launchBtnText!: Phaser.GameObjects.Text;

  // Toast / feedback banner
  private toastContainer!: Phaser.GameObjects.Container;
  private toastBg!: Phaser.GameObjects.Graphics;
  private toastText!: Phaser.GameObjects.Text;
  private toastTimer?: Phaser.Time.TimerEvent;

  // Overlays (Hint drawer, Level selector, Victory modal)
  private hintOverlay: Phaser.GameObjects.Container | null = null;
  private levelOverlay: Phaser.GameObjects.Container | null = null;
  private victoryOverlay: Phaser.GameObjects.Container | null = null;

  // Layout metrics
  private railY = 360;
  private depotStartX = 160;
  private reactorStopX = 1100;
  private tileScale = 1;
  private trayY = 600;
  private runningValue = 0;
  private runningUnit: ChemUnit = 'g';
  private unsubAutoSave: (() => void) | null = null;

  constructor() {
    super({ key: 'GameScene' });
  }

  public init(data?: { levelId?: number }): void {
    const reqId = data?.levelId ?? appState.save.currentLevelId ?? 1;
    this.currentLevel = getLevelById(reqId);
    this.phase = 'building';
    this.slots = [];
    this.multDots = [];
    this.tiles = [];
    this.selectedTile = null;
    this.hintOverlay = null;
    this.levelOverlay = null;
    this.victoryOverlay = null;
    appState.runtime.screen = 'playing';
    appState.runtime.levelId = this.currentLevel.id;
    appState.runtime.phase = 'building';
  }

  public create(): void {
    // Background
    this.bgImage = this.add.image(0, 0, 'lab_bg').setOrigin(0.5).setDepth(0);
    this.bgDim = this.add.rectangle(0, 0, 100, 100, 0x07101d, 0.32).setOrigin(0.5).setDepth(1);

    this.stageRailsGfx = this.add.graphics().setDepth(4);

    // Stage props
    this.depotSprite = this.add.image(0, 0, 'supply_depot').setOrigin(0.5, 1).setDepth(6);
    this.reactorSprite = this.add.sprite(0, 0, 'reactor_states', 0).setOrigin(0.5, 1).setDepth(6);
    this.robotSprite = this.add.sprite(0, 0, 'robot_railcar_ride', 0).setOrigin(0.5, 1).setDepth(25);

    // Depot & Reactor badges
    this.depotBadge = this.add.container(0, 0).setDepth(28);
    this.reactorBadge = this.add.container(0, 0).setDepth(28);

    // Live floating cargo badge above robot
    this.cargoBadge = this.add.container(0, 0).setDepth(32);
    this.cargoBg = this.add.graphics();
    this.cargoText = this.add
      .text(0, 0, '', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    this.cargoBadge.add([this.cargoBg, this.cargoText]);

    // Top HUD & Bottom Dock
    this.createTopHud();
    this.createBottomDock();
    this.createToastBanner();

    // Keyboard shortcuts
    this.input.keyboard?.on('keydown-SPACE', () => {
      if (this.victoryOverlay) {
        this.goNextLevel();
        return;
      }
      if (this.phase === 'building' && !this.levelOverlay) {
        this.launchRailcar();
      }
    });
    this.input.keyboard?.on('keydown-R', () => {
      if (this.phase !== 'building') return;
      if (this.selectedTile) {
        this.handleTileFlip(this.selectedTile);
      } else {
        const lastPlaced = [...this.slots].reverse().find((s) => s.tile !== null)?.tile;
        if (lastPlaced) this.handleTileFlip(lastPlaced);
      }
    });

    // Unlock audio on first pointer down anywhere in scene
    this.input.on('pointerdown', () => {
      audioManager.unlockAndStartBgm();
    });

    // Register auto-save
    this.unsubAutoSave = registerAutoSave(() => appState.save);

    // Build level elements and lay out
    this.buildLevel();

    const onResize = (size: Phaser.Structs.Size) => {
      this.layoutScene(size.width, size.height);
    };
    this.scale.on('resize', onResize);

    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      if (this.unsubAutoSave) {
        this.unsubAutoSave();
        this.unsubAutoSave = null;
      }
      this.clearLevelObjects();
    });
  }

  private createTopHud(): void {
    this.topBarBg = this.add.graphics().setDepth(35);

    // Level selector pill button
    this.levelPillBtn = this.makeHudButton(0, 0, 232, 38, 'LVL 1/8 · Water Supply', 0x0f2942, 0x38bdf8, () => {
      audioManager.playSfx('sfx_click', 0.5);
      this.toggleLevelOverlay();
    });
    this.levelPillBtn.setDepth(36);
    this.levelPillText = this.levelPillBtn.getAt(1) as Phaser.GameObjects.Text;

    // Substance & Molar Mass reference pill
    this.substancePill = this.add.container(0, 0).setDepth(36);
    const subBg = this.add.graphics();
    this.substanceText = this.add
      .text(0, 0, 'H₂O · 18.0 g/mol', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#fde68a',
      })
      .setOrigin(0.5);
    this.substancePill.add([subBg, this.substanceText]);

    // Score readout
    this.scoreText = this.add
      .text(0, 0, 'SCORE: 0', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#6ee7b7',
      })
      .setOrigin(1, 0.5)
      .setDepth(36);

    // Action buttons (Hint, Reset, Mute)
    this.hintBtn = this.makeHudButton(0, 0, 74, 36, 'HINT', 0x1e293b, 0x38bdf8, () => {
      audioManager.playSfx('sfx_click', 0.5);
      this.toggleHintOverlay();
    }).setDepth(36);

    this.resetBtn = this.makeHudButton(0, 0, 78, 36, 'RESET', 0x1e293b, 0xf59e0b, () => {
      audioManager.playSfx('sfx_click', 0.5);
      this.loadLevel(this.currentLevel.id);
    }).setDepth(36);

    const muteLabel = audioManager.isMuted() ? 'MUTE' : 'SFX';
    this.muteBtn = this.makeHudButton(0, 0, 68, 36, muteLabel, 0x1e293b, 0x94a3b8, () => {
      const muted = audioManager.toggleMute();
      appState.save.muted = muted;
      persistSaveData(appState.save);
      this.muteBtnText.setText(muted ? 'MUTE' : 'SFX');
      if (!muted) audioManager.playSfx('sfx_click', 0.5);
    }).setDepth(36);
    this.muteBtnText = this.muteBtn.getAt(1) as Phaser.GameObjects.Text;
  }

  private createBottomDock(): void {
    this.dockBg = this.add.graphics().setDepth(12);

    const isCoarse = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
    this.dockHintText = this.add
      .text(
        0,
        0,
        isCoarse
          ? 'Tap a tile to snap into bridge · Tap placed tile to FLIP ⇅'
          : 'Click or drag tile into bridge slot · Click placed tile or press R to FLIP ⇅',
        {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '14px',
          color: '#94a3b8',
        }
      )
      .setOrigin(0.5)
      .setDepth(14);

    // Big LAUNCH RAILCAR CTA button
    this.launchBtn = this.add.container(0, 0).setDepth(30);
    this.launchBtnBg = this.add.graphics();
    this.launchBtnText = this.add
      .text(0, 0, 'LAUNCH RAILCAR', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#042f2e',
      })
      .setOrigin(0.5);
    this.drawLaunchButton(false, true);

    this.launchBtn.add([this.launchBtnBg, this.launchBtnText]);
    this.launchBtn.setSize(206, 56);
    this.launchBtn.setInteractive({ useHandCursor: true });

    this.launchBtn.on('pointerover', () => {
      if (this.phase === 'building') this.drawLaunchButton(true, true);
    });
    this.launchBtn.on('pointerout', () => {
      this.drawLaunchButton(false, this.phase === 'building');
    });
    this.launchBtn.on('pointerdown', () => {
      this.launchRailcar();
    });
  }

  private drawLaunchButton(hover: boolean, enabled: boolean): void {
    this.launchBtnBg.clear();
    const fill = !enabled ? 0x334155 : hover ? 0x34d399 : 0x10b981;
    const stroke = !enabled ? 0x64748b : hover ? 0xd1fae5 : 0x6ee7b7;
    this.launchBtnBg.fillStyle(fill, 1);
    this.launchBtnBg.lineStyle(3, stroke, 1);
    this.launchBtnBg.fillRoundedRect(-103, -28, 206, 56, 12);
    this.launchBtnBg.strokeRoundedRect(-103, -28, 206, 56, 12);
    if (this.launchBtnText && this.launchBtnText.active) {
      this.launchBtnText.setColor(enabled ? '#042f2e' : '#94a3b8');
    }
  }

  private createToastBanner(): void {
    this.toastContainer = this.add.container(0, 0).setDepth(60).setVisible(false);
    this.toastBg = this.add.graphics();
    this.toastText = this.add
      .text(0, 0, '', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#ffffff',
        align: 'center',
      })
      .setOrigin(0.5);
    this.toastContainer.add([this.toastBg, this.toastText]);
  }

  private showToast(message: string, kind: 'info' | 'error' | 'success', durationMs = 2400): void {
    if (this.toastTimer) {
      this.toastTimer.remove(false);
    }
    this.toastText.setText(message);
    const padX = 24;
    const w = Math.max(260, this.toastText.width + padX * 2);
    const h = 42;
    const colors = {
      info: { fill: 0x0f2942, stroke: 0x38bdf8 },
      error: { fill: 0x450a0a, stroke: 0xf43f5e },
      success: { fill: 0x064e3b, stroke: 0x34d399 },
    }[kind];

    this.toastBg.clear();
    this.toastBg.fillStyle(colors.fill, 0.96);
    this.toastBg.lineStyle(2.5, colors.stroke, 1);
    this.toastBg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
    this.toastBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);

    this.toastContainer.setVisible(true).setAlpha(1).setScale(0.92);
    this.tweens.killTweensOf(this.toastContainer);
    this.tweens.add({
      targets: this.toastContainer,
      scale: 1,
      duration: 140,
      ease: 'Back.easeOut',
    });

    this.toastTimer = this.time.delayedCall(durationMs, () => {
      this.tweens.add({
        targets: this.toastContainer,
        alpha: 0,
        duration: 240,
        onComplete: () => this.toastContainer.setVisible(false),
      });
    });
  }

  private hideToast(): void {
    if (this.toastTimer) {
      this.toastTimer.remove(false);
      this.toastTimer = undefined;
    }
    this.tweens.killTweensOf(this.toastContainer);
    this.toastContainer.setVisible(false);
  }

  private makeHudButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    fill: number,
    stroke: number,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const bg = this.add.graphics();
    const draw = (hover: boolean) => {
      bg.clear();
      bg.fillStyle(hover ? Phaser.Display.Color.IntegerToColor(fill).lighten(18).color : fill, 0.95);
      bg.lineStyle(2, stroke, hover ? 1 : 0.8);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, 9);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 9);
    };
    draw(false);

    const txt = this.add
      .text(0, 0, label, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#f1f5f9',
      })
      .setOrigin(0.5);

    c.add([bg, txt]);
    c.setSize(w, h);
    c.setInteractive({ useHandCursor: true });
    c.on('pointerover', () => draw(true));
    c.on('pointerout', () => draw(false));
    c.on('pointerdown', () => onClick());
    return c;
  }

  public loadLevel(levelId: number): void {
    this.tweens.killAll();
    this.hideToast();
    this.closeAllOverlays();
    this.currentLevel = getLevelById(levelId);
    appState.runtime.levelId = this.currentLevel.id;
    this.phase = 'building';
    appState.runtime.phase = 'building';
    this.clearLevelObjects();
    this.buildLevel();
  }

  private clearLevelObjects(): void {
    for (const s of this.slots) {
      s.gfx.destroy();
      s.label.destroy();
    }
    this.slots = [];
    for (const d of this.multDots) d.destroy();
    this.multDots = [];
    for (const t of this.tiles) t.destroy();
    this.tiles = [];
    this.selectedTile = null;
  }

  private buildLevel(): void {
    const lvl = this.currentLevel;

    // Update HUD text
    this.levelPillText.setText(`LVL ${lvl.id}/${LEVELS.length} · ${lvl.title}`);
    this.substanceText.setText(`${lvl.substanceFormula} (${lvl.substanceName}) · ${lvl.molarMassDisplay} g/mol`);
    const subBg = this.substancePill.getAt(0) as Phaser.GameObjects.Graphics;
    const subW = Math.max(220, this.substanceText.width + 32);
    subBg.clear();
    subBg.fillStyle(0x162436, 0.94);
    subBg.lineStyle(2, 0xf59e0b, 0.85);
    subBg.fillRoundedRect(-subW / 2, -19, subW, 38, 10);
    subBg.strokeRoundedRect(-subW / 2, -19, subW, 38, 10);

    this.scoreText.setText(`SCORE: ${appState.runtime.score}`);

    // Reset reactor to dormant state
    this.reactorSprite.setFrame(0);
    this.drawLaunchButton(false, true);

    // Build Depot & Reactor badges
    this.buildStationBadge(
      this.depotBadge,
      'SUPPLY DEPOT',
      `${lvl.startDisplay} ${lvl.startUnit} ${lvl.substanceFormula}`,
      lvl.startUnit
    );
    this.buildStationBadge(
      this.reactorBadge,
      'TARGET REACTOR',
      `${lvl.targetDisplay} ${lvl.targetUnit} ${lvl.substanceFormula}`,
      lvl.targetUnit
    );

    // Create Bridge Slots
    for (let i = 0; i < lvl.slotCount; i++) {
      const gfx = this.add.graphics().setDepth(8);
      const label = this.add
        .text(0, 0, `STEP ${i + 1}\nDROP RATIO TILE`, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '13px',
          fontStyle: 'bold',
          color: '#67e8f9',
          align: 'center',
        })
        .setOrigin(0.5)
        .setDepth(9);
      this.slots.push({ index: i, x: 0, y: 0, w: TILE_LOGICAL_W, h: TILE_LOGICAL_H, gfx, label, tile: null });

      if (i > 0) {
        const dot = this.add
          .text(0, 0, '×', {
            fontFamily: 'ChakraPetch, sans-serif',
            fontSize: '28px',
            fontStyle: 'bold',
            color: '#38bdf8',
          })
          .setOrigin(0.5)
          .setDepth(10);
        this.multDots.push(dot);
      }
    }

    // Create Conversion Tiles in Tray
    lvl.tiles.forEach((spec, idx) => {
      const tile = new BridgeTile(this, spec, idx, {
        onClick: (t) => this.handleTileClick(t),
        onFlip: (t) => this.handleTileFlip(t),
        onRemove: (t) => this.returnTileToTray(t),
        onDragStart: (t) => this.handleTileDragStart(t),
        onDragMove: (t, x, y) => this.handleTileDragMove(t, x, y),
        onDragEnd: (t, x, y) => this.handleTileDragEnd(t, x, y),
      });
      this.tiles.push(tile);
    });

    // Reset robot & cargo readout
    this.runningValue = lvl.startValue;
    this.runningUnit = lvl.startUnit;
    this.updateCargoBadge(this.runningValue, this.runningUnit);
    this.robotSprite.stop();
    this.robotSprite.setFrame(0);

    // Layout everything responsively
    this.layoutScene(this.scale.width, this.scale.height);
  }

  private buildStationBadge(
    container: Phaser.GameObjects.Container,
    heading: string,
    qtyText: string,
    unit: ChemUnit
  ): void {
    container.removeAll(true);
    const style = UNIT_COLORS[unit];

    const hText = this.add
      .text(0, -14, heading, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#94a3b8',
        letterSpacing: 1,
      })
      .setOrigin(0.5);

    const qText = this.add
      .text(0, 8, qtyText, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '17px',
        fontStyle: 'bold',
        color: style.text,
      })
      .setOrigin(0.5);

    const w = Math.max(152, qText.width + 28);
    const h = 50;
    const bg = this.add.graphics();
    bg.fillStyle(0x0b1626, 0.94);
    bg.lineStyle(2.5, style.fill, 0.95);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);

    // Colored top accent bar
    bg.fillStyle(style.fill, 1);
    bg.fillRoundedRect(-w / 2 + 12, -h / 2, w - 24, 4, 2);

    container.add([bg, hText, qText]);
  }

  private updateCargoBadge(value: number, unit: ChemUnit): void {
    const style = UNIT_COLORS[unit];
    const label = formatQuantity(value, unit);
    this.cargoText.setText(label);
    const w = Math.max(88, this.cargoText.width + 20);
    const h = 28;
    this.cargoBg.clear();
    this.cargoBg.fillStyle(style.fill, 0.96);
    this.cargoBg.lineStyle(2, style.border, 1);
    this.cargoBg.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
    this.cargoBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);

    appState.runtime.player.currentValue = value;
    appState.runtime.player.currentUnit = unit;
  }

  private layoutScene(w: number, h: number): void {
    const cx = w / 2;
    const cy = h / 2;
    const isShort = h < 450;
    const isNarrow = w < 900;

    // Background cover
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(cx, cy).setScale(bgScale);
    this.bgDim.setPosition(cx, cy).setSize(w, h);

    // --- TOP HUD BAR ---
    const topH = isShort ? 48 : 56;
    const topY = topH / 2 + 4;
    this.topBarBg.clear();
    this.topBarBg.fillStyle(0x08111e, 0.88);
    this.topBarBg.fillRect(0, 0, w, topH + 6);
    this.topBarBg.lineStyle(1.5, 0x1e3a5f, 0.9);
    this.topBarBg.lineBetween(0, topH + 6, w, topH + 6);

    // Leave safe margin on left (extra on phone for host menu)
    const safeLeft = isShort ? 54 : 18;
    const hudScale = isShort ? 0.82 : isNarrow ? 0.88 : 1;

    this.levelPillBtn.setScale(hudScale).setPosition(safeLeft + 116 * hudScale, topY);
    this.substancePill.setScale(hudScale).setPosition(cx, topY);

    const rightEdge = w - 16;
    this.muteBtn.setScale(hudScale).setPosition(rightEdge - 34 * hudScale, topY);
    this.resetBtn.setScale(hudScale).setPosition(this.muteBtn.x - 80 * hudScale, topY);
    this.hintBtn.setScale(hudScale).setPosition(this.resetBtn.x - 82 * hudScale, topY);

    const showScore = w >= 920;
    this.scoreText
      .setVisible(showScore)
      .setScale(hudScale)
      .setPosition(this.hintBtn.x - 50 * hudScale, topY);

    // Toast below top bar
    this.toastContainer.setPosition(cx, topH + 34).setScale(hudScale);

    // --- BOTTOM DOCK ---
    const dockH = isShort ? 124 : 164;
    const dockTop = h - dockH;
    this.dockBg.clear();
    this.dockBg.fillStyle(0x08111e, 0.92);
    this.dockBg.fillRect(0, dockTop, w, dockH);
    this.dockBg.lineStyle(2, 0x1e3a5f, 0.95);
    this.dockBg.lineBetween(0, dockTop, w, dockTop);

    this.dockHintText
      .setPosition(cx, dockTop + (isShort ? 14 : 18))
      .setScale(isShort ? 0.85 : 1);

    // --- PLAYFIELD STAGE (between topH and dockTop) ---
    const stageTop = topH + 12;
    const stageH = dockTop - stageTop;
    this.railY = stageTop + stageH * (isShort ? 0.52 : 0.62);

    const propScale = Math.min(0.42, Math.max(0.24, (Math.min(w, stageH * 2.2) / 1100) * 0.44));
    const depotX = Math.max(w * 0.125, 92 * (propScale / 0.34));
    const reactorX = Math.min(w * 0.875, w - 92 * (propScale / 0.34));

    // Align depot & reactor bottom so their rail decks meet railY
    this.depotSprite.setPosition(depotX, this.railY + 68 * propScale).setScale(propScale);
    this.reactorSprite.setPosition(reactorX, this.railY + 42 * propScale).setScale(propScale);

    // Station badges cleanly positioned well above depot & reactor
    const badgeScale = Math.min(1, Math.max(0.72, w / 1120));
    const badgeY = Math.max(stageTop + 32, this.railY - 230 * propScale);
    this.depotBadge.setPosition(Math.max(depotX, 94 * badgeScale + 12), badgeY).setScale(badgeScale);
    this.reactorBadge.setPosition(Math.min(reactorX, w - 94 * badgeScale - 12), badgeY).setScale(badgeScale);

    // Bridge gap between depot right deck and reactor left deck
    const gapLeft = depotX + 112 * propScale;
    const gapRight = reactorX - 108 * propScale;
    const gapW = Math.max(220, gapRight - gapLeft);

    // Compute bridge tile scale so slots fit comfortably with spacing
    const slotCount = this.slots.length;
    const multSpace = slotCount > 1 ? 44 : 0;
    const maxSlotW = (gapW - multSpace * (slotCount - 1) - 24) / slotCount;
    const maxSlotH = Math.min(stageH * 0.42, isShort ? 82 : 128);
    this.tileScale = Math.min(1, maxSlotW / TILE_LOGICAL_W, maxSlotH / TILE_LOGICAL_H);
    const slotW = TILE_LOGICAL_W * this.tileScale;
    const slotH = TILE_LOGICAL_H * this.tileScale;

    // Position bridge slots centered in the chasm, top rail aligned to railY
    const totalSlotsW = slotCount * slotW + (slotCount - 1) * multSpace;
    const startSlotX = cx - totalSlotsW / 2 + slotW / 2;
    const slotCenterY = this.railY + slotH * 0.46;

    // Draw structural support piers and depot/reactor connector rails
    this.stageRailsGfx.clear();
    this.stageRailsGfx.fillStyle(0x1e293b, 0.95);
    this.stageRailsGfx.fillRect(depotX + 40 * propScale, this.railY - 4, startSlotX - slotW / 2 - (depotX + 40 * propScale), 12);
    this.stageRailsGfx.fillRect(startSlotX + totalSlotsW - slotW / 2, this.railY - 4, (reactorX - 30 * propScale) - (startSlotX + totalSlotsW - slotW / 2), 12);
    this.stageRailsGfx.fillStyle(0x22d3ee, 0.9);
    this.stageRailsGfx.fillRect(depotX + 40 * propScale, this.railY - 2, startSlotX - slotW / 2 - (depotX + 40 * propScale), 3);
    this.stageRailsGfx.fillRect(startSlotX + totalSlotsW - slotW / 2, this.railY - 2, (reactorX - 30 * propScale) - (startSlotX + totalSlotsW - slotW / 2), 3);

    this.slots.forEach((slot, i) => {
      slot.x = startSlotX + i * (slotW + multSpace);
      slot.y = slotCenterY;
      slot.w = slotW;
      slot.h = slotH;
      this.drawSlotOutline(slot, false);
      slot.label.setPosition(slot.x, slot.y).setScale(Math.max(0.75, this.tileScale));
      slot.label.setVisible(slot.tile === null);

      if (slot.tile) {
        slot.tile.container.setPosition(slot.x, slot.y).setScale(this.tileScale);
      }

      if (i > 0 && this.multDots[i - 1]) {
        this.multDots[i - 1].setPosition(slot.x - slotW / 2 - multSpace / 2, slot.y).setScale(this.tileScale);
      }
    });

    // Robot start & stop positions
    this.depotStartX = depotX + 86 * propScale;
    this.reactorStopX = reactorX - 78 * propScale;
    const robotScale = propScale * 0.66;
    this.robotSprite.setScale(robotScale);
    if (this.phase === 'building') {
      this.robotSprite.setPosition(this.depotStartX, this.railY - 2);
      appState.runtime.player.x = this.robotSprite.x;
      appState.runtime.player.y = this.robotSprite.y;
    } else {
      this.robotSprite.y = this.railY - 2;
    }
    this.cargoBadge
      .setPosition(this.robotSprite.x, this.robotSprite.y - 160 * robotScale - 16)
      .setScale(badgeScale)
      .setVisible(this.phase === 'running' || this.phase === 'derailed');

    // --- TRAY TILES & LAUNCH BUTTON ---
    const launchScale = isShort ? 0.8 : isNarrow ? 0.88 : 1;
    const launchW = 206 * launchScale;
    const launchX = w - launchW / 2 - 20;
    const dockCenterY = dockTop + dockH * 0.57;
    this.launchBtn.setPosition(launchX, dockCenterY).setScale(launchScale);

    // Tray area spans left edge to launch button left edge
    const trayAreaLeft = 20;
    const trayAreaRight = launchX - launchW / 2 - 20;
    const trayAreaW = Math.max(240, trayAreaRight - trayAreaLeft);
    const tileCount = Math.max(1, this.tiles.length);
    const trayScale = Math.min(
      this.tileScale,
      (dockH - (isShort ? 34 : 46)) / TILE_LOGICAL_H,
      (trayAreaW - (tileCount - 1) * 14) / (tileCount * TILE_LOGICAL_W)
    );
    const trayStep = TILE_LOGICAL_W * trayScale + 14;
    const totalTrayW = tileCount * TILE_LOGICAL_W * trayScale + (tileCount - 1) * 14;
    const trayStartX = trayAreaLeft + (trayAreaW - totalTrayW) / 2 + (TILE_LOGICAL_W * trayScale) / 2;
    this.trayY = dockCenterY;

    this.tiles.forEach((tile, idx) => {
      tile.homeX = trayStartX + idx * trayStep;
      tile.homeY = this.trayY;
      if (tile.slotIndex === null) {
        tile.container.setPosition(tile.homeX, tile.homeY).setScale(trayScale);
      }
    });

    // Re-center any active modal overlays
    if (this.hintOverlay) this.hintOverlay.setPosition(cx, cy).setScale(Math.min(1, w / 680, h / 420));
    if (this.levelOverlay) this.levelOverlay.setPosition(cx, cy).setScale(Math.min(1, w / 760, h / 480));
    if (this.victoryOverlay) this.victoryOverlay.setPosition(cx, cy).setScale(Math.min(1, w / 680, h / 420));
  }

  private drawSlotOutline(slot: SlotVisual, activeHover: boolean): void {
    slot.gfx.clear();
    const x = slot.x - slot.w / 2;
    const y = slot.y - slot.h / 2;
    slot.gfx.fillStyle(activeHover ? 0x0e7490 : 0x0b1726, activeHover ? 0.45 : 0.72);
    slot.gfx.fillRoundedRect(x, y, slot.w, slot.h, 12);
    slot.gfx.lineStyle(activeHover ? 3 : 2, activeHover ? 0x67e8f9 : 0x38bdf8, activeHover ? 1 : 0.65);
    slot.gfx.strokeRoundedRect(x, y, slot.w, slot.h, 12);
  }

  // --- TILE INTERACTION ---

  private handleTileClick(tile: BridgeTile): void {
    if (this.phase !== 'building') return;
    audioManager.unlockAndStartBgm();

    if (tile.slotIndex !== null) {
      // Clicking a placed tile flips it!
      this.handleTileFlip(tile);
      return;
    }

    // Clicking a tray tile snaps it into the first empty slot
    const emptySlot = this.slots.find((s) => s.tile === null);
    if (emptySlot) {
      this.snapTileToSlot(tile, emptySlot);
    } else {
      this.showToast('All bridge slots full — tap × on a tile to swap!', 'info', 1800);
      audioManager.playSfx('sfx_click', 0.4);
    }
  }

  private handleTileFlip(tile: BridgeTile): void {
    if (this.phase !== 'building') return;
    audioManager.unlockAndStartBgm();
    audioManager.playSfx('sfx_flip', 0.65);
    this.selectedTile = tile;
    tile.flipAnimated();
  }

  private handleTileDragStart(tile: BridgeTile): void {
    if (this.phase !== 'building') return;
    audioManager.unlockAndStartBgm();
    this.selectedTile = tile;
  }

  private handleTileDragMove(_tile: BridgeTile, x: number, y: number): void {
    if (this.phase !== 'building') return;
    for (const slot of this.slots) {
      const over = Math.abs(x - slot.x) < slot.w * 0.6 && Math.abs(y - slot.y) < slot.h * 0.75;
      this.drawSlotOutline(slot, over);
    }
  }

  private handleTileDragEnd(tile: BridgeTile, x: number, y: number): void {
    for (const slot of this.slots) {
      this.drawSlotOutline(slot, false);
    }
    if (this.phase !== 'building') {
      this.returnTileToCurrentAnchor(tile);
      return;
    }

    // Check if dropped over a bridge slot
    let bestSlot: SlotVisual | null = null;
    let bestDist = Infinity;
    for (const slot of this.slots) {
      const dx = Math.abs(x - slot.x);
      const dy = Math.abs(y - slot.y);
      if (dx < slot.w * 0.65 && dy < slot.h * 0.85) {
        const d = dx + dy;
        if (d < bestDist) {
          bestDist = d;
          bestSlot = slot;
        }
      }
    }

    if (bestSlot) {
      // If tile was in another slot, vacate old slot
      if (tile.slotIndex !== null && tile.slotIndex !== bestSlot.index) {
        const oldSlot = this.slots[tile.slotIndex];
        if (bestSlot.tile) {
          // Swap tiles!
          const other = bestSlot.tile;
          oldSlot.tile = other;
          other.setPlacedState(oldSlot.index);
          this.animateTileTo(other, oldSlot.x, oldSlot.y, this.tileScale);
        } else {
          oldSlot.tile = null;
          oldSlot.label.setVisible(true);
        }
      } else if (bestSlot.tile && bestSlot.tile !== tile) {
        // Bump existing tile back to tray
        this.returnTileToTray(bestSlot.tile, true);
      }
      this.snapTileToSlot(tile, bestSlot);
    } else if (tile.slotIndex !== null && y > this.railY + this.slots[0].h * 0.9) {
      // Dragged down to tray -> remove from slot
      this.returnTileToTray(tile);
    } else {
      this.returnTileToCurrentAnchor(tile);
    }
  }

  private snapTileToSlot(tile: BridgeTile, slot: SlotVisual): void {
    slot.tile = tile;
    slot.label.setVisible(false);
    tile.setPlacedState(slot.index);
    this.selectedTile = tile;
    audioManager.playSfx('sfx_snap', 0.7);
    this.animateTileTo(tile, slot.x, slot.y, this.tileScale, true);
  }

  private returnTileToTray(tile: BridgeTile, silent = false): void {
    if (this.phase !== 'building' && !silent) return;
    if (tile.slotIndex !== null) {
      const slot = this.slots[tile.slotIndex];
      if (slot && slot.tile === tile) {
        slot.tile = null;
        slot.label.setVisible(true);
      }
    }
    tile.setPlacedState(null);
    tile.clearCancelSlash();
    if (!silent) audioManager.playSfx('sfx_click', 0.45);
    const trayScale = this.computeTrayScale();
    this.animateTileTo(tile, tile.homeX, tile.homeY, trayScale);
  }

  private returnTileToCurrentAnchor(tile: BridgeTile): void {
    if (tile.slotIndex !== null) {
      const slot = this.slots[tile.slotIndex];
      this.animateTileTo(tile, slot.x, slot.y, this.tileScale);
    } else {
      this.animateTileTo(tile, tile.homeX, tile.homeY, this.computeTrayScale());
    }
  }

  private computeTrayScale(): number {
    const w = this.scale.width;
    const h = this.scale.height;
    const isShort = h < 450;
    const isNarrow = w < 900;
    const dockH = isShort ? 124 : 164;
    const launchScale = isShort ? 0.8 : isNarrow ? 0.88 : 1;
    const launchW = 206 * launchScale;
    const trayAreaW = Math.max(240, w - launchW - 60);
    const tileCount = Math.max(1, this.tiles.length);
    return Math.min(
      this.tileScale,
      (dockH - (isShort ? 34 : 46)) / TILE_LOGICAL_H,
      (trayAreaW - (tileCount - 1) * 14) / (tileCount * TILE_LOGICAL_W)
    );
  }

  private animateTileTo(
    tile: BridgeTile,
    x: number,
    y: number,
    scale: number,
    bounce = false
  ): void {
    this.tweens.killTweensOf(tile.container);
    this.tweens.add({
      targets: tile.container,
      x,
      y,
      scaleX: scale,
      scaleY: scale,
      duration: bounce ? 190 : 160,
      ease: bounce ? 'Back.easeOut' : 'Quad.easeOut',
    });
  }

  // --- PROGRAMMATIC HELPERS FOR WINDOW.GAME ---

  public placeTrayTileByIndex(tileIndex: number, slotIndex?: number): boolean {
    if (this.phase !== 'building') return false;
    const tile = this.tiles[tileIndex];
    if (!tile) return false;
    const slot =
      slotIndex !== undefined ? this.slots[slotIndex] : this.slots.find((s) => s.tile === null);
    if (!slot) return false;
    if (slot.tile && slot.tile !== tile) {
      this.returnTileToTray(slot.tile, true);
    }
    this.snapTileToSlot(tile, slot);
    return true;
  }

  public flipSlotTile(slotIndex: number): boolean {
    if (this.phase !== 'building') return false;
    const slot = this.slots[slotIndex];
    if (!slot || !slot.tile) return false;
    this.handleTileFlip(slot.tile);
    return true;
  }

  // --- RAILCAR LAUNCH & DIMENSIONAL ANALYSIS SIMULATION ---

  public launchRailcar(): boolean {
    if (this.phase !== 'building') return false;
    audioManager.unlockAndStartBgm();
    this.closeAllOverlays();

    // Ensure every bridge slot has a tile
    const emptySlot = this.slots.find((s) => s.tile === null);
    if (emptySlot) {
      audioManager.playSfx('sfx_click', 0.5);
      this.showToast(`Fill Step ${emptySlot.index + 1} before launching the railcar!`, 'info', 2000);
      this.drawSlotOutline(emptySlot, true);
      this.time.delayedCall(450, () => this.drawSlotOutline(emptySlot, false));
      return false;
    }

    this.phase = 'running';
    appState.runtime.phase = 'running';
    this.drawLaunchButton(false, false);

    // Reset running dimensional value
    this.runningValue = this.currentLevel.startValue;
    this.runningUnit = this.currentLevel.startUnit;
    this.updateCargoBadge(this.runningValue, this.runningUnit);
    for (const s of this.slots) {
      s.tile?.clearCancelSlash();
    }

    audioManager.playSfx('sfx_launch', 0.7);
    this.robotSprite.play('robot_ride');

    this.advanceToSlot(0);
    return true;
  }

  private advanceToSlot(slotIdx: number): void {
    if (slotIdx >= this.slots.length) {
      this.driveToReactor();
      return;
    }

    const slot = this.slots[slotIdx];
    const targetX = slot.x;

    this.tweens.add({
      targets: this.robotSprite,
      x: targetX,
      duration: 620,
      ease: 'Sine.easeInOut',
      onUpdate: () => {
        this.syncCargoToRobot();
      },
      onComplete: () => {
        this.evaluateSlot(slotIdx);
      },
    });
  }

  private evaluateSlot(slotIdx: number): void {
    const slot = this.slots[slotIdx];
    const tile = slot.tile;
    if (!tile) {
      this.triggerDerailment(slotIdx, 'Bridge gap ahead!');
      return;
    }

    const { num, den } = tile.getTerms();

    if (this.runningUnit === den.unit) {
      // SUCCESSFUL UNIT CANCELLATION!
      const canceledUnit = this.runningUnit;
      const nextValue = (this.runningValue * num.value) / den.value;
      const nextUnit = num.unit;

      audioManager.playSfx('sfx_cancel', 0.75);
      tile.showCancelSlash(canceledUnit);
      this.spawnBurst(slot.x, this.railY - 12, 0x34d399, 18);

      // Flash bright green dimensional number floating above the bridge!
      const formattedNext = `${formatSci(nextValue)} ${nextUnit}`;
      this.spawnFloatingGreenNumber(slot.x, this.railY - 70, `${canceledUnit} canceled!`, `→ ${formattedNext}`);

      this.runningValue = nextValue;
      this.runningUnit = nextUnit;
      this.updateCargoBadge(this.runningValue, this.runningUnit);

      // Brief crisp beat to let the student read the cancellation
      this.time.delayedCall(520, () => {
        this.advanceToSlot(slotIdx + 1);
      });
    } else {
      // UNIT MISMATCH DERAILMENT!
      const reason = `UNIT MISMATCH! "${this.runningUnit}" can't cancel "${den.unit}" — flip tile!`;
      this.triggerDerailment(slotIdx, reason);
    }
  }

  private driveToReactor(): void {
    this.tweens.add({
      targets: this.robotSprite,
      x: this.reactorStopX,
      duration: 640,
      ease: 'Sine.easeOut',
      onUpdate: () => {
        this.syncCargoToRobot();
      },
      onComplete: () => {
        this.evaluateReactorArrival();
      },
    });
  }

  private evaluateReactorArrival(): void {
    const lvl = this.currentLevel;
    const relErr = Math.abs(this.runningValue - lvl.targetValue) / Math.max(1e-12, lvl.targetValue);

    if (this.runningUnit === lvl.targetUnit && relErr < 0.025) {
      // REACTOR FUELED!
      this.phase = 'complete';
      appState.runtime.phase = 'complete';
      this.robotSprite.stop();
      this.robotSprite.setFrame(0);
      this.cargoBadge.setVisible(false);
      this.reactorSprite.setFrame(1);
      audioManager.playSfx('sfx_reactor', 0.85);

      this.spawnBurst(this.reactorSprite.x, this.reactorSprite.y - 75, 0x34d399, 32);
      this.spawnBurst(this.reactorSprite.x, this.reactorSprite.y - 95, 0x22d3ee, 20);

      const pts = markLevelCompleted(lvl.id);
      this.scoreText.setText(`SCORE: ${appState.runtime.score}`);

      this.time.delayedCall(550, () => {
        this.showVictoryOverlay(pts);
      });
    } else {
      // Wrong output unit at reactor -> clear last tile and retry
      const lastIdx = this.slots.length - 1;
      const reason = `WRONG OUTPUT! Reactor needs ${lvl.targetUnit}, got ${this.runningUnit} — tile cleared!`;
      this.triggerDerailment(lastIdx, reason);
    }
  }

  private triggerDerailment(badSlotIdx: number, message: string): void {
    this.phase = 'derailed';
    appState.runtime.phase = 'derailed';
    this.robotSprite.stop();

    audioManager.playSfx('sfx_derail', 0.8);
    this.cameras.main.shake(200, 0.008);
    this.spawnBurst(this.robotSprite.x, this.railY - 10, 0xf43f5e, 24);
    this.spawnBurst(this.robotSprite.x, this.railY - 10, 0xfbbf24, 14);

    const badSlot = this.slots[badSlotIdx];
    const badTile = badSlot?.tile;
    if (badTile) {
      badTile.setHighlight('error');
    }

    this.showToast(message, 'error', 2800);

    // Instant clear of the broken tile so the player can retry right away
    this.time.delayedCall(380, () => {
      if (badTile) {
        this.returnTileToTray(badTile, true);
      }
      // Clear any previous green slashes so next attempt starts fresh
      for (const s of this.slots) {
        s.tile?.clearCancelSlash();
      }
      // Glide robot smoothly back to Supply Depot
      this.tweens.add({
        targets: this.robotSprite,
        x: this.depotStartX,
        duration: 420,
        ease: 'Quad.easeOut',
        onUpdate: () => this.syncCargoToRobot(),
        onComplete: () => {
          this.runningValue = this.currentLevel.startValue;
          this.runningUnit = this.currentLevel.startUnit;
          this.updateCargoBadge(this.runningValue, this.runningUnit);
          this.cargoBadge.setVisible(false);
          this.robotSprite.setFrame(0);
          this.phase = 'building';
          appState.runtime.phase = 'building';
          this.drawLaunchButton(false, true);
        },
      });
    });
  }

  private syncCargoToRobot(): void {
    const robotScale = this.robotSprite.scaleY;
    this.cargoBadge.setPosition(this.robotSprite.x, this.robotSprite.y - 160 * robotScale - 16);
    appState.runtime.player.x = Math.round(this.robotSprite.x);
    appState.runtime.player.y = Math.round(this.robotSprite.y);
  }

  private spawnBurst(x: number, y: number, color: number, count: number): void {
    const emitter = this.add.particles(x, y, 'particle_spark', {
      speed: { min: 70, max: 240 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.9, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: { min: 320, max: 620 },
      tint: color,
      blendMode: 'ADD',
      emitting: false,
    });
    emitter.setDepth(45);
    emitter.explode(count);
    this.time.delayedCall(700, () => emitter.destroy());
  }

  private spawnFloatingGreenNumber(x: number, y: number, subLabel: string, valueLabel: string): void {
    const c = this.add.container(x, y).setDepth(52);

    const valTxt = this.add
      .text(0, 4, valueLabel, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#4ade80',
        stroke: '#052e16',
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    const subTxt = this.add
      .text(0, -18, subLabel, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#bbf7d0',
        stroke: '#052e16',
        strokeThickness: 3,
      })
      .setOrigin(0.5);

    const bgW = Math.max(valTxt.width, subTxt.width) + 26;
    const bg = this.add.graphics();
    bg.fillStyle(0x064e3b, 0.9);
    bg.lineStyle(2, 0x4ade80, 1);
    bg.fillRoundedRect(-bgW / 2, -32, bgW, 54, 10);
    bg.strokeRoundedRect(-bgW / 2, -32, bgW, 54, 10);

    c.add([bg, subTxt, valTxt]);
    c.setScale(0.6);

    this.tweens.add({
      targets: c,
      scale: 1.04,
      y: y - 34,
      duration: 240,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.tweens.add({
          targets: c,
          y: y - 62,
          alpha: 0,
          delay: 950,
          duration: 450,
          onComplete: () => c.destroy(),
        });
      },
    });
  }

  // --- OVERLAYS: HINT, LEVEL SELECTOR, VICTORY ---

  private closeAllOverlays(): void {
    if (this.hintOverlay) {
      this.hintOverlay.destroy();
      this.hintOverlay = null;
    }
    if (this.levelOverlay) {
      this.levelOverlay.destroy();
      this.levelOverlay = null;
    }
    if (this.victoryOverlay) {
      this.victoryOverlay.destroy();
      this.victoryOverlay = null;
    }
  }

  private toggleHintOverlay(): void {
    if (this.hintOverlay) {
      this.hintOverlay.destroy();
      this.hintOverlay = null;
      return;
    }
    this.closeAllOverlays();

    const cx = this.scale.width / 2;
    const cy = this.scale.height / 2;
    const c = this.add.container(cx, cy).setDepth(70);
    const w = 540;
    const h = 250;

    const bg = this.add.graphics();
    bg.fillStyle(0x0b1626, 0.97);
    bg.lineStyle(3, 0x38bdf8, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);

    const title = this.add
      .text(0, -94, 'MOLE CONVERSION MAP & HINT', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#67e8f9',
      })
      .setOrigin(0.5);

    const formula = this.add
      .text(0, -48, 'Grams (g)  ⇄  Moles (mol)  ⇄  Particles (6.022 × 10²³)', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '17px',
        fontStyle: 'bold',
        color: '#fde68a',
      })
      .setOrigin(0.5);

    const rule = this.add
      .text(0, -18, 'Put the unit you want to CANCEL in the DENOMINATOR (bottom).', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        color: '#94a3b8',
      })
      .setOrigin(0.5);

    const hintBody = this.add
      .text(0, 32, this.currentLevel.hint, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        color: '#f1f5f9',
        align: 'center',
        wordWrap: { width: w - 56 },
      })
      .setOrigin(0.5);

    const closeBtn = this.makeHudButton(0, 92, 130, 38, 'GOT IT', 0x0e7490, 0x67e8f9, () => {
      audioManager.playSfx('sfx_click', 0.5);
      this.closeAllOverlays();
    });

    c.add([bg, title, formula, rule, hintBody, closeBtn]);
    c.setScale(Math.min(1, this.scale.width / 620, this.scale.height / 360));
    this.hintOverlay = c;
  }

  private toggleLevelOverlay(): void {
    if (this.levelOverlay) {
      this.levelOverlay.destroy();
      this.levelOverlay = null;
      return;
    }
    this.closeAllOverlays();

    const cx = this.scale.width / 2;
    const cy = this.scale.height / 2;
    const c = this.add.container(cx, cy).setDepth(70);
    const w = 640;
    const h = 340;

    const bg = this.add.graphics();
    bg.fillStyle(0x0b1626, 0.97);
    bg.lineStyle(3, 0x38bdf8, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);

    const title = this.add
      .text(0, -138, 'SELECT CHEMISTRY LEVEL', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#67e8f9',
      })
      .setOrigin(0.5);

    c.add([bg, title]);

    const cols = 2;
    const cardW = 276;
    const cardH = 48;
    const gapX = 18;
    const gapY = 12;
    const startX = -(cardW + gapX) / 2;
    const startY = -80;

    LEVELS.forEach((lvl, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = startX + col * (cardW + gapX);
      const y = startY + row * (cardH + gapY);
      const done = appState.save.completedLevels.includes(lvl.id);
      const isCurrent = lvl.id === this.currentLevel.id;
      const fill = isCurrent ? 0x0e7490 : done ? 0x064e3b : 0x162436;
      const stroke = isCurrent ? 0x67e8f9 : done ? 0x34d399 : 0x334155;
      const check = done ? '✓ ' : '';
      const btn = this.makeHudButton(
        x,
        y,
        cardW,
        cardH,
        `${check}L${lvl.id}: ${lvl.title} (${lvl.substanceFormula})`,
        fill,
        stroke,
        () => {
          audioManager.playSfx('sfx_click', 0.5);
          this.loadLevel(lvl.id);
        }
      );
      c.add(btn);
    });

    const closeBtn = this.makeHudButton(0, 134, 130, 38, 'CLOSE', 0x1e293b, 0x94a3b8, () => {
      audioManager.playSfx('sfx_click', 0.5);
      this.closeAllOverlays();
    });
    c.add(closeBtn);

    c.setScale(Math.min(1, this.scale.width / 720, this.scale.height / 420));
    this.levelOverlay = c;
  }

  private showVictoryOverlay(pointsAwarded: number): void {
    this.closeAllOverlays();

    const lvl = this.currentLevel;
    const cx = this.scale.width / 2;
    const cy = this.scale.height / 2;
    const c = this.add.container(cx, cy).setDepth(75);
    const w = 560;
    const h = 264;

    const bg = this.add.graphics();
    bg.fillStyle(0x06201b, 0.97);
    bg.lineStyle(3, 0x34d399, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 16);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 16);

    const heading = this.add
      .text(0, -96, 'REACTOR FUELED!', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '30px',
        fontStyle: 'bold',
        color: '#4ade80',
      })
      .setOrigin(0.5);

    const sub = this.add
      .text(0, -58, `Level ${lvl.id} Complete · +${pointsAwarded} pts`, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#a7f3d0',
      })
      .setOrigin(0.5);

    // Build equation recap string
    const factors = this.slots
      .map((s) => {
        if (!s.tile) return '';
        const { num, den } = s.tile.getTerms();
        return `× (${num.displayValue} ${num.unit} / ${den.displayValue} ${den.unit})`;
      })
      .join(' ');
    const eqStr = `${lvl.startDisplay} ${lvl.startUnit} ${factors}\n= ${lvl.targetDisplay} ${lvl.targetUnit} ${lvl.substanceFormula}`;

    const eqBg = this.add.graphics();
    eqBg.fillStyle(0x0b1626, 0.92);
    eqBg.lineStyle(1.5, 0x34d399, 0.6);
    eqBg.fillRoundedRect(-w / 2 + 24, -34, w - 48, 78, 10);
    eqBg.strokeRoundedRect(-w / 2 + 24, -34, w - 48, 78, 10);

    const eqText = this.add
      .text(0, 5, eqStr, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#fde68a',
        align: 'center',
        wordWrap: { width: w - 68 },
      })
      .setOrigin(0.5);

    const hasNext = lvl.id < LEVELS.length;
    const nextLabel = hasNext ? `NEXT LEVEL (${lvl.id + 1}/${LEVELS.length})` : 'ALL LEVELS CLEARED · REPLAY L1';

    const nextBtn = this.makeHudButton(0, 88, 280, 48, nextLabel, 0x10b981, 0xd1fae5, () => {
      audioManager.playSfx('sfx_click', 0.6);
      this.goNextLevel();
    });
    (nextBtn.getAt(1) as Phaser.GameObjects.Text).setColor('#042f2e').setFontSize('17px');

    c.add([bg, heading, sub, eqBg, eqText, nextBtn]);
    const targetScale = Math.min(1, this.scale.width / 640, this.scale.height / 360);
    c.setScale(targetScale * 0.85).setAlpha(0);
    this.tweens.add({
      targets: c,
      scale: targetScale,
      alpha: 1,
      duration: 220,
      ease: 'Back.easeOut',
    });

    this.victoryOverlay = c;
  }

  private goNextLevel(): void {
    const nextId = this.currentLevel.id < LEVELS.length ? this.currentLevel.id + 1 : 1;
    this.loadLevel(nextId);
  }
}
