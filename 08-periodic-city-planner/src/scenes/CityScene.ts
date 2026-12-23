import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import {
  ELEMENTS,
  ELEMENT_BY_NUMBER,
  FAMILY_META,
  LEVELS,
  UPGRADES,
  getCellFamily,
  isValidPeriodicCell,
} from '../data/elements';
import {
  ElementData,
  GameStateSnapshot,
  LevelConfig,
  PlacedTile,
  UpgradeId,
} from '../types';
import { AudioManager } from '../audio';

const TILE_W = 86;
const TILE_H = 43;
const TILE_THICKNESS = 11;

interface BuildingVisual {
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  badgeBg: Phaser.GameObjects.Graphics;
  badgeText: Phaser.GameObjects.Text;
  auraRing?: Phaser.GameObjects.Ellipse;
  faultyTween?: Phaser.Tweens.Tween;
  placed: PlacedTile;
}

export class CityScene extends Phaser.Scene {
  public eventsBus!: EventEmitter;
  public audio!: AudioManager;

  // Game state
  private screen: GameStateSnapshot['screen'] = 'title';
  private levelIndex = 0;
  private credits = 150;
  private score = 0;
  private lives = 3;
  private streak = 0;
  private auditTimer = 38;
  private auditInterval = 38;
  private paused = false;
  private selectedAtomicNumber: number | null = null;
  private queue: ElementData[] = [];
  private placedMap = new Map<string, PlacedTile>();
  private upgrades: Record<UpgradeId, boolean> = {
    scanner: false,
    stabilizer: false,
    fast_zoning: false,
  };
  private hintActiveFor: number | null = null;

  // World display objects
  private bgSky!: Phaser.GameObjects.Image;
  private gridContainer!: Phaser.GameObjects.Container;
  private tileGraphics!: Phaser.GameObjects.Graphics;
  private highlightGraphics!: Phaser.GameObjects.Graphics;
  private fxGraphics!: Phaser.GameObjects.Graphics;
  private buildingsContainer!: Phaser.GameObjects.Container;
  private labelsContainer!: Phaser.GameObjects.Container;
  private hoverGhost!: Phaser.GameObjects.Image;
  private hoverLabel!: Phaser.GameObjects.Text;
  private inspectorSprite!: Phaser.GameObjects.Sprite;
  private inspectorBubble!: Phaser.GameObjects.Text;

  private buildingVisuals = new Map<string, BuildingVisual>();
  private hoveredCell: { group: number; period: number } | null = null;

  // Camera pan/zoom state
  private isDragging = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private camStartX = 0;
  private camStartY = 0;
  private dragMoved = false;
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd?: Record<'W' | 'A' | 'S' | 'D', Phaser.Input.Keyboard.Key>;
  private elapsedTime = 0;
  private auditMarchActive = false;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super('CityScene');
  }

  public init(): void {
    this.placedMap.clear();
    this.buildingVisuals.clear();
    this.hoveredCell = null;
    this.isDragging = false;
    this.dragMoved = false;
    this.dragStartX = 0;
    this.dragStartY = 0;
    this.camStartX = 0;
    this.camStartY = 0;
    this.auditMarchActive = false;
  }

  public preload(): void {
    this.load.image('pastel_sky', 'assets/backgrounds/pastel_sky.png');
    this.load.image('bldg_alkali', 'assets/sprites/bldg_alkali.png');
    this.load.image('bldg_alkaline_earth', 'assets/sprites/bldg_alkaline_earth.png');
    this.load.image('bldg_transition', 'assets/sprites/bldg_transition.png');
    this.load.image('bldg_nonmetal', 'assets/sprites/bldg_nonmetal.png');
    this.load.image('bldg_halogen', 'assets/sprites/bldg_halogen.png');
    this.load.image('bldg_noble', 'assets/sprites/bldg_noble.png');
    this.load.image('architect', 'assets/sprites/architect.png');
    this.load.image('inspector_static', 'assets/sprites/inspector.png');
    this.load.spritesheet('inspector_walk', 'assets/sprites/inspector_walk_8x4.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
  }

  public create(): void {
    // Background sky fixed to screen
    this.bgSky = this.add.image(0, 0, 'pastel_sky').setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(-100);
    this.layoutBackground();

    // Main world layers
    this.gridContainer = this.add.container(0, 0).setDepth(0);
    this.tileGraphics = this.add.graphics().setDepth(1);
    this.highlightGraphics = this.add.graphics().setDepth(2);
    this.labelsContainer = this.add.container(0, 0).setDepth(3);
    this.buildingsContainer = this.add.container(0, 0).setDepth(10);
    this.fxGraphics = this.add.graphics().setDepth(50);

    // Hover preview ghost building
    this.hoverGhost = this.add
      .image(0, 0, 'bldg_alkali')
      .setAlpha(0.52)
      .setVisible(false)
      .setDepth(25);

    this.hoverLabel = this.add
      .text(0, 0, '', {
        fontFamily: 'Lilita One, sans-serif',
        fontSize: '15px',
        color: '#3c2f42',
        backgroundColor: '#fffaf2',
        padding: { x: 7, y: 3 },
      })
      .setOrigin(0.5, 1)
      .setVisible(false)
      .setDepth(60);

    // Inspector walk animation
    if (!this.anims.exists('inspector_scurry')) {
      this.anims.create({
        key: 'inspector_scurry',
        frames: this.anims.generateFrameNumbers('inspector_walk', { start: 0, end: 15 }),
        frameRate: 11,
        repeat: -1,
      });
    }

    this.inspectorSprite = this.add
      .sprite(-500, -500, 'inspector_walk', 0)
      .setScale(0.46)
      .setOrigin(0.5, 0.85)
      .setVisible(false)
      .setDepth(45);

    this.inspectorBubble = this.add
      .text(-500, -560, '☢️ AUDIT!', {
        fontFamily: 'Lilita One, sans-serif',
        fontSize: '16px',
        color: '#991b1b',
        backgroundColor: '#fef08a',
        padding: { x: 8, y: 3 },
      })
      .setOrigin(0.5, 1)
      .setVisible(false)
      .setDepth(46);

    // Keyboard controls for pan
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = {
        W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      };
    }

    // Pointer interactions (pan + click-to-place)
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.audio?.unlock();
      if (this.screen !== 'playing') return;
      this.isDragging = true;
      this.dragMoved = false;
      this.dragStartX = pointer.x;
      this.dragStartY = pointer.y;
      this.camStartX = this.cameras.main.scrollX;
      this.camStartY = this.cameras.main.scrollY;
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing') return;
      if (this.isDragging && pointer.isDown) {
        const dx = pointer.x - this.dragStartX;
        const dy = pointer.y - this.dragStartY;
        if (Math.hypot(dx, dy) > 8) {
          this.dragMoved = true;
        }
        if (this.dragMoved) {
          const z = this.cameras.main.zoom;
          this.cameras.main.scrollX = this.camStartX - dx / z;
          this.cameras.main.scrollY = this.camStartY - dy / z;
        }
      }
      this.updateHover(pointer.worldX, pointer.worldY);
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing') {
        this.isDragging = false;
        return;
      }
      const wasDrag = this.dragMoved;
      this.isDragging = false;
      this.dragMoved = false;
      if (!wasDrag) {
        const cell = this.screenToCell(pointer.worldX, pointer.worldY);
        if (cell) {
          this.handleCellClick(cell.group, cell.period);
        }
      }
    });

    this.input.on(
      'wheel',
      (_pointer: Phaser.Input.Pointer, _gos: unknown, _dx: number, dy: number) => {
        if (this.screen !== 'playing') return;
        const factor = dy > 0 ? 0.9 : 1.1;
        this.adjustZoom(factor);
      }
    );

    // Resize listener (cleaned up on shutdown)
    this.resizeHandler = () => {
      this.layoutBackground();
      this.fitCameraToLevel();
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    // Build live animated title diorama immediately!
    this.loadLevel(0, true);
    this.eventsBus.emit('scene:ready');
  }

  private layoutBackground(): void {
    if (!this.bgSky) return;
    const w = this.scale.width;
    const h = this.scale.height;
    const zoom = this.cameras?.main?.zoom ?? 1;
    this.bgSky.setPosition(w / 2, h / 2);
    const scaleX = w / this.bgSky.width;
    const scaleY = h / this.bgSky.height;
    this.bgSky.setScale((Math.max(scaleX, scaleY) / Math.max(0.25, zoom)) * 1.06);
  }

  // Isometric math: col = group - 1 (0..17), row = period - 1 (0..6)
  public cellToIso(group: number, period: number): { x: number; y: number } {
    const c = group - 1;
    const r = period - 1;
    const x = (c - r) * (TILE_W / 2);
    const y = (c + r) * (TILE_H / 2);
    return { x, y };
  }

  public screenToCell(worldX: number, worldY: number): { group: number; period: number } | null {
    const halfW = TILE_W / 2;
    const halfH = TILE_H / 2;
    const c = Math.round((worldX / halfW + worldY / halfH) / 2);
    const r = Math.round((worldY / halfH - worldX / halfW) / 2);
    const group = c + 1;
    const period = r + 1;
    if (!isValidPeriodicCell(group, period)) return null;
    if (period > this.getCurrentLevel().maxPeriod) return null;
    return { group, period };
  }

  public getCurrentLevel(): LevelConfig {
    return LEVELS[Math.min(this.levelIndex, LEVELS.length - 1)];
  }

  public startGame(): void {
    this.audio?.unlock();
    this.screen = 'playing';
    this.levelIndex = 0;
    this.credits = 150;
    this.score = 0;
    this.lives = 3;
    this.streak = 0;
    this.upgrades = { scanner: false, stabilizer: false, fast_zoning: false };
    this.loadLevel(0, false);
    this.emitState();
  }

  public nextLevel(): void {
    if (this.levelIndex + 1 < LEVELS.length) {
      this.levelIndex += 1;
      this.screen = 'playing';
      this.loadLevel(this.levelIndex, false);
      this.emitState();
    } else {
      this.screen = 'victory';
      this.audio?.playSfx('victory', 0.8);
      this.emitState();
    }
  }

  public restartGame(): void {
    this.startGame();
  }

  private loadLevel(idx: number, isTitlePreview: boolean): void {
    this.levelIndex = idx;
    const lvl = this.getCurrentLevel();
    this.placedMap.clear();
    this.clearBuildingVisuals();
    this.hintActiveFor = null;

    this.auditInterval = this.upgrades.stabilizer
      ? Math.round(lvl.auditInterval * 1.35)
      : lvl.auditInterval;
    this.auditTimer = this.auditInterval;

    // Draw the isometric periodic grid for this level's maxPeriod
    this.drawGrid(lvl.maxPeriod);

    // Place anchor landmarks
    lvl.anchors.forEach((num) => {
      const el = ELEMENT_BY_NUMBER.get(num);
      if (el) {
        this.placeTileInternal(el, el.group, el.period, true, true, false);
      }
    });

    // On title screen, also showcase a few extra colorful buildings so the diorama pops!
    if (isTitlePreview) {
      [3, 4, 9, 11, 17, 18].forEach((num) => {
        const el = ELEMENT_BY_NUMBER.get(num);
        if (el && !this.placedMap.has(`${el.group},${el.period}`)) {
          this.placeTileInternal(el, el.group, el.period, true, true, false);
        }
      });
    }

    // Populate resident queue (deterministically shuffled for variety)
    this.queue = lvl.residents
      .map((num) => ELEMENT_BY_NUMBER.get(num))
      .filter((e): e is ElementData => Boolean(e));

    this.selectedAtomicNumber = this.queue.length > 0 ? this.queue[0].atomicNumber : null;
    this.fitCameraToLevel();
    this.redrawHighlights();
    this.emitState();
    this.eventsBus.emit('queue:updated', {
      queue: this.queue,
      selected: this.selectedAtomicNumber,
      level: lvl,
    });
  }

  private clearBuildingVisuals(): void {
    this.buildingVisuals.forEach((vis) => {
      vis.faultyTween?.stop();
      vis.container.destroy(true);
    });
    this.buildingVisuals.clear();
  }

  private drawGrid(maxPeriod: number): void {
    this.tileGraphics.clear();
    this.labelsContainer.removeAll(true);
    this.labelsContainer.setDepth(2000);

    // Draw Period floor labels along left edge (group 0)
    for (let p = 1; p <= maxPeriod; p++) {
      const pos = this.cellToIso(0.15, p);
      const lbl = this.add
        .text(pos.x - 10, pos.y - 2, `P${p}`, {
          fontFamily: 'Lilita One, sans-serif',
          fontSize: '16px',
          color: '#5a4663',
          backgroundColor: 'rgba(255,250,242,0.92)',
          padding: { x: 6, y: 2 },
        })
        .setOrigin(1, 0.5);
      this.labelsContainer.add(lbl);
    }

    // In District 1 (maxPeriod < 4), draw a soft pastel sky-bridge linking West (G1-2) and East (G13-18)
    if (maxPeriod < 4) {
      for (let g = 3; g <= 12; g++) {
        const { x, y } = this.cellToIso(g, maxPeriod);
        this.drawIsoTile(this.tileGraphics, x, y, 0xebf3f5, 0xb6ccd1, 0.55);
      }
      const bridgeMid = this.cellToIso(7.5, maxPeriod);
      const bridgeLbl = this.add
        .text(bridgeMid.x, bridgeMid.y + 2, 'Transition Bridge (Unlocks in District 2)', {
          fontFamily: 'Varela Round, sans-serif',
          fontSize: '13px',
          color: '#5c737d',
          backgroundColor: 'rgba(255,250,242,0.82)',
          padding: { x: 8, y: 3 },
        })
        .setOrigin(0.5, 0.5);
      this.labelsContainer.add(bridgeLbl);
    }

    // Draw isometric beveled tiles back-to-front
    for (let p = 1; p <= maxPeriod; p++) {
      for (let g = 1; g <= 18; g++) {
        if (!isValidPeriodicCell(g, p)) continue;
        const { x, y } = this.cellToIso(g, p);
        const fam = FAMILY_META[getCellFamily(g, p)];
        this.drawIsoTile(this.tileGraphics, x, y, fam.tileFill, fam.tileStroke, 1);
      }
    }

    // Draw Group column headers (1..18) cleanly along the unobstructed bottom-front edge
    for (let g = 1; g <= 18; g++) {
      let hasCell = false;
      for (let p = 1; p <= maxPeriod; p++) {
        if (isValidPeriodicCell(g, p)) {
          hasCell = true;
          break;
        }
      }
      if (!hasCell) continue;
      const pos = this.cellToIso(g, maxPeriod + 0.72);
      const fam = FAMILY_META[getCellFamily(g, maxPeriod)];
      const lbl = this.add
        .text(pos.x, pos.y + 4, `${g}`, {
          fontFamily: 'Lilita One, sans-serif',
          fontSize: '14px',
          color: '#3c2f42',
          backgroundColor: 'rgba(255,250,242,0.94)',
          padding: { x: 5, y: 1 },
        })
        .setOrigin(0.5, 0.5);
      lbl.setStroke(fam.hexColor, 2);
      this.labelsContainer.add(lbl);
    }

    // Neighborhood signs cleanly below the Group numbers (never occluded by buildings)
    const signs: Array<{ g: number; p: number; text: string; color: string }> = [
      { g: 1, p: maxPeriod + 1.45, text: 'Alkali', color: '#ff7e6b' },
      { g: 2.3, p: maxPeriod + 1.45, text: 'Alk. Earth', color: '#f4a259' },
      { g: 14.5, p: maxPeriod + 1.45, text: 'Main Block', color: '#9b89c9' },
      { g: 16.9, p: maxPeriod + 1.45, text: 'Halogens', color: '#7b6be0' },
      { g: 18.2, p: maxPeriod + 1.45, text: 'Noble Gases', color: '#5ca4d6' },
    ];
    if (maxPeriod >= 4) {
      signs.push({ g: 7.5, p: maxPeriod + 1.45, text: 'Transition Metals (3–12)', color: '#4ea89e' });
    }
    signs.forEach((s) => {
      const pos = this.cellToIso(s.g, s.p);
      const t = this.add
        .text(pos.x, pos.y + 6, s.text, {
          fontFamily: 'Lilita One, sans-serif',
          fontSize: '13px',
          color: '#ffffff',
          backgroundColor: s.color,
          padding: { x: 7, y: 2 },
        })
        .setOrigin(0.5, 0.5);
      this.labelsContainer.add(t);
    });
  }

  private drawIsoTile(
    g: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    fill: number,
    stroke: number,
    alpha: number
  ): void {
    const hw = TILE_W / 2 - 2;
    const hh = TILE_H / 2 - 1;
    const th = TILE_THICKNESS;

    // Left extruded side
    g.fillStyle(Phaser.Display.Color.IntegerToColor(fill).darken(14).color, alpha);
    g.beginPath();
    g.moveTo(cx - hw, cy);
    g.lineTo(cx, cy + hh);
    g.lineTo(cx, cy + hh + th);
    g.lineTo(cx - hw, cy + th);
    g.closePath();
    g.fillPath();

    // Right extruded side
    g.fillStyle(Phaser.Display.Color.IntegerToColor(fill).darken(26).color, alpha);
    g.beginPath();
    g.moveTo(cx + hw, cy);
    g.lineTo(cx, cy + hh);
    g.lineTo(cx, cy + hh + th);
    g.lineTo(cx + hw, cy + th);
    g.closePath();
    g.fillPath();

    // Top diamond face
    g.fillStyle(fill, alpha);
    g.lineStyle(2, stroke, 0.9);
    g.beginPath();
    g.moveTo(cx, cy - hh);
    g.lineTo(cx + hw, cy);
    g.lineTo(cx, cy + hh);
    g.lineTo(cx - hw, cy);
    g.closePath();
    g.fillPath();
    g.strokePath();
  }

  public fitCameraToLevel(): void {
    const lvl = this.getCurrentLevel();
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (let p = 1; p <= lvl.maxPeriod; p++) {
      for (let g = 1; g <= 18; g++) {
        if (!isValidPeriodicCell(g, p)) continue;
        const pt = this.cellToIso(g, p);
        minX = Math.min(minX, pt.x - TILE_W);
        maxX = Math.max(maxX, pt.x + TILE_W);
        minY = Math.min(minY, pt.y - 105);
        maxY = Math.max(maxY, pt.y + TILE_H + 78);
      }
    }
    const worldW = Math.max(400, maxX - minX);
    const worldH = Math.max(250, maxY - minY);
    const viewW = this.scale.width;
    const viewH = this.scale.height;

    // Reserve safe room for top bar (62px) and bottom dock (124px on desktop, 90px on compact)
    const topReserve = viewH < 460 ? 48 : 64;
    const bottomReserve = viewH < 460 ? 86 : 132;
    const availW = Math.max(260, viewW - 56);
    const availH = Math.max(160, viewH - topReserve - bottomReserve);

    const zoom = Phaser.Math.Clamp(Math.min(availW / worldW, availH / worldH), 0.42, 1.35);
    this.cameras.main.setZoom(zoom);
    this.layoutBackground();

    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2 + (bottomReserve - topReserve) / (2 * zoom);
    this.cameras.main.centerOn(centerX, centerY);
  }

  public adjustZoom(multiplier: number): void {
    const next = Phaser.Math.Clamp(this.cameras.main.zoom * multiplier, 0.42, 1.8);
    this.cameras.main.setZoom(next);
    this.layoutBackground();
  }

  public selectElement(atomicNumber: number): void {
    const found = this.queue.find((e) => e.atomicNumber === atomicNumber);
    if (!found) return;
    this.selectedAtomicNumber = atomicNumber;
    this.audio?.playSfx('pickup', 0.55);
    this.redrawHighlights();
    this.emitState();
    this.eventsBus.emit('selection:changed', found);
  }

  public triggerHint(): boolean {
    if (!this.selectedAtomicNumber) return false;
    const el = ELEMENT_BY_NUMBER.get(this.selectedAtomicNumber);
    if (!el) return false;
    const cost = 40;
    if (this.credits < cost) {
      this.eventsBus.emit('toast', { text: 'Need 40 ⚡ Credits for a Blueprint Hint!', tone: 'danger' });
      this.audio?.playSfx('error', 0.45);
      return false;
    }
    this.credits -= cost;
    this.hintActiveFor = el.atomicNumber;
    this.audio?.playSfx('upgrade', 0.5);
    this.redrawHighlights();
    this.eventsBus.emit('toast', {
      text: `💡 Hint: ${el.name} belongs in Period ${el.period} (${FAMILY_META[el.family].label})!`,
      tone: 'calm',
    });
    this.emitState();
    return true;
  }

  public buyUpgrade(id: UpgradeId): boolean {
    if (this.upgrades[id]) return false;
    const def = UPGRADES.find((u) => u.id === id);
    if (!def) return false;
    if (this.credits < def.cost) {
      this.eventsBus.emit('toast', { text: `Need ${def.cost} ⚡ Credits for ${def.name}!`, tone: 'danger' });
      this.audio?.playSfx('error', 0.45);
      return false;
    }
    this.credits -= def.cost;
    this.upgrades[id] = true;
    if (id === 'stabilizer') {
      const lvl = this.getCurrentLevel();
      this.auditInterval = Math.round(lvl.auditInterval * 1.35);
      this.auditTimer = Math.min(this.auditInterval, this.auditTimer + 10);
    }
    this.audio?.playSfx('upgrade', 0.7);
    this.redrawHighlights();
    this.eventsBus.emit('toast', { text: `${def.icon} Unlocked ${def.name}!`, tone: 'success' });
    this.emitState();
    return true;
  }

  private updateHover(worldX: number, worldY: number): void {
    const cell = this.screenToCell(worldX, worldY);
    this.hoveredCell = cell;

    if (!cell) {
      this.hoverGhost.setVisible(false);
      this.hoverLabel.setVisible(false);
      this.redrawHighlights();
      return;
    }

    const { x, y } = this.cellToIso(cell.group, cell.period);
    const key = `${cell.group},${cell.period}`;
    const existing = this.placedMap.get(key);

    if (existing && !existing.isCorrect) {
      this.hoverGhost.setVisible(false);
      this.hoverLabel
        .setText(`Click to relocate ⚠ ${existing.element.symbol}`)
        .setPosition(x, y - 62)
        .setVisible(true);
    } else if (!existing && this.selectedAtomicNumber) {
      const el = ELEMENT_BY_NUMBER.get(this.selectedAtomicNumber);
      if (el) {
        const fam = FAMILY_META[el.family];
        const scale = (TILE_W * 1.05) / fam.spriteBaseWidth;
        this.hoverGhost
          .setTexture(fam.spriteKey)
          .setScale(scale)
          .setOrigin(0.5, fam.spriteBaseBottom / 256)
          .setPosition(x, y + TILE_H / 2)
          .setVisible(true);
        this.hoverLabel
          .setText(`G${cell.group} • P${cell.period}`)
          .setPosition(x, y - 54)
          .setVisible(true);
      }
    } else {
      this.hoverGhost.setVisible(false);
      this.hoverLabel
        .setText(existing ? `${existing.element.symbol} (${existing.element.name})` : `G${cell.group} • P${cell.period}`)
        .setPosition(x, y - 54)
        .setVisible(true);
    }

    this.redrawHighlights();
  }

  private redrawHighlights(): void {
    this.highlightGraphics.clear();
    const maxP = this.getCurrentLevel().maxPeriod;
    const selectedEl = this.selectedAtomicNumber
      ? ELEMENT_BY_NUMBER.get(this.selectedAtomicNumber)
      : null;

    // Valence Scanner upgrade: highlight target Group column!
    if (this.upgrades.scanner && selectedEl) {
      for (let p = 1; p <= maxP; p++) {
        if (!isValidPeriodicCell(selectedEl.group, p)) continue;
        const { x, y } = this.cellToIso(selectedEl.group, p);
        this.strokeIsoDiamond(this.highlightGraphics, x, y, 0x3ca374, 3, 0.35);
      }
    }

    // Active Hint: highlight exact Period row AND target cell glow
    if (this.hintActiveFor && selectedEl && selectedEl.atomicNumber === this.hintActiveFor) {
      for (let g = 1; g <= 18; g++) {
        if (!isValidPeriodicCell(g, selectedEl.period)) continue;
        const { x, y } = this.cellToIso(g, selectedEl.period);
        this.strokeIsoDiamond(this.highlightGraphics, x, y, 0xf59e0b, 2.5, 0.25);
      }
      const targetPos = this.cellToIso(selectedEl.group, selectedEl.period);
      this.strokeIsoDiamond(this.highlightGraphics, targetPos.x, targetPos.y, 0x10b981, 4, 0.55);
    }

    // Hovered tile highlight
    if (this.hoveredCell) {
      const { x, y } = this.cellToIso(this.hoveredCell.group, this.hoveredCell.period);
      this.strokeIsoDiamond(this.highlightGraphics, x, y, 0x3c2f42, 3.5, 0.22);
    }
  }

  private strokeIsoDiamond(
    g: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    color: number,
    lineWidth: number,
    fillAlpha: number
  ): void {
    const hw = TILE_W / 2 - 3;
    const hh = TILE_H / 2 - 2;
    g.fillStyle(color, fillAlpha);
    g.lineStyle(lineWidth, color, 0.95);
    g.beginPath();
    g.moveTo(cx, cy - hh);
    g.lineTo(cx + hw, cy);
    g.lineTo(cx, cy + hh);
    g.lineTo(cx - hw, cy);
    g.closePath();
    g.fillPath();
    g.strokePath();
  }

  public handleCellClick(group: number, period: number): boolean {
    const key = `${group},${period}`;
    const existing = this.placedMap.get(key);

    // Clicking a faulty building picks it back up so the player can relocate it!
    if (existing && !existing.isCorrect) {
      this.removePlacedTile(key);
      this.queue.unshift(existing.element);
      this.selectedAtomicNumber = existing.element.atomicNumber;
      this.audio?.playSfx('pickup', 0.6);
      this.eventsBus.emit('toast', {
        text: `Picked up ⚠ ${existing.element.name} — place it in its true home!`,
        tone: 'calm',
      });
      this.eventsBus.emit('queue:updated', {
        queue: this.queue,
        selected: this.selectedAtomicNumber,
        level: this.getCurrentLevel(),
      });
      this.emitState();
      return true;
    }

    if (existing) {
      this.eventsBus.emit('toast', {
        text: `${existing.element.name} is already happily settled here!`,
        tone: 'calm',
      });
      return false;
    }

    if (!this.selectedAtomicNumber) return false;
    const el = ELEMENT_BY_NUMBER.get(this.selectedAtomicNumber);
    if (!el) return false;

    const isCorrect = el.group === group && el.period === period;

    // Remove from queue
    this.queue = this.queue.filter((item) => item.atomicNumber !== el.atomicNumber);
    this.placeTileInternal(el, group, period, isCorrect, false, true);

    if (this.hintActiveFor === el.atomicNumber) {
      this.hintActiveFor = null;
    }

    if (isCorrect) {
      this.streak += 1;
      const baseReward = 100 + Math.min(this.streak - 1, 5) * 20;
      const reward = this.upgrades.fast_zoning ? Math.round(baseReward * 1.5) : baseReward;
      this.credits += reward;
      this.score += reward;
      this.audio?.playSfx('bloom', 0.72);
      this.spawnBloomParticles(group, period, FAMILY_META[el.family].tileStroke);
      this.spawnFloatingText(group, period, `+${reward} ⚡`, '#1f7a4c');

      // Special Chemistry Reactions!
      if (el.family === 'noble') {
        this.eventsBus.emit('toast', {
          text: `✨ ${el.name} (${el.symbol}) settles calmly on the far right! Full valence shell.`,
          tone: 'calm',
        });
      } else if (this.checkIonicPairSynergy(el)) {
        const bonus = 50;
        this.credits += bonus;
        this.score += bonus;
        this.audio?.playSfx('spark', 0.65);
        this.spawnIonicArc(el.period);
        this.eventsBus.emit('toast', {
          text: `⚡ Ionic Pair Resonance on Period ${el.period}! Alkali + Halogen synergy (+${bonus} ⚡)!`,
          tone: 'spark',
        });
      } else {
        this.eventsBus.emit('toast', {
          text: `🏡 ${el.name} (${el.symbol}) bloomed in Group ${group}, Period ${period}!`,
          tone: 'success',
        });
      }

      this.eventsBus.emit('architect:say', el.architectNote);
    } else {
      this.streak = 0;
      const basePen = 30;
      const penalty = this.upgrades.stabilizer ? Math.round(basePen / 2) : basePen;
      this.credits = Math.max(0, this.credits - penalty);

      // Check if player placed an Alkali Metal directly adjacent to a Halogen (or vice versa)!
      const sparkNeighbor = this.findAdjacentAlkaliHalogen(el, group, period);
      if (sparkNeighbor) {
        this.audio?.playSfx('spark', 0.8);
        this.spawnSparkExplosion(group, period, sparkNeighbor.placedGroup, sparkNeighbor.placedPeriod);
        this.eventsBus.emit('toast', {
          text: `⚡ EXOTHERMIC SPARK! Alkali Metals & Halogens react violently when neighbors! (-${penalty} ⚡)`,
          tone: 'spark',
        });
        this.eventsBus.emit(
          'architect:say',
          `Whoa! Keep Alkali Metals (Group 1) far away from Halogens (Group 17) — click the ⚠ building to relocate it!`
        );
      } else {
        this.audio?.playSfx('error', 0.65);
        this.spawnFloatingText(group, period, `⚠ FAULTY -${penalty}⚡`, '#c62828');
        this.eventsBus.emit('toast', {
          text: `⚠ Faulty Isotope! ${el.name} doesn't match G${group}, P${period}. Click it to relocate before Audit!`,
          tone: 'danger',
        });
        this.eventsBus.emit(
          'architect:say',
          `Check ${el.name}'s clues: ${el.valence} & ${el.waterReactivity}. Click the wobbling building to move it!`
        );
      }
    }

    // Select next card in queue
    this.selectedAtomicNumber = this.queue.length > 0 ? this.queue[0].atomicNumber : null;
    this.hoverGhost.setVisible(false);
    this.redrawHighlights();
    this.eventsBus.emit('queue:updated', {
      queue: this.queue,
      selected: this.selectedAtomicNumber,
      level: this.getCurrentLevel(),
    });
    this.checkLevelCompletion();
    this.emitState();
    return isCorrect;
  }

  private placeTileInternal(
    el: ElementData,
    group: number,
    period: number,
    isCorrect: boolean,
    isAnchor: boolean,
    animateBloom: boolean
  ): void {
    const key = `${group},${period}`;
    const placed: PlacedTile = {
      element: el,
      placedGroup: group,
      placedPeriod: period,
      isCorrect,
      isAnchor,
    };
    this.placedMap.set(key, placed);

    const { x, y } = this.cellToIso(group, period);
    const fam = FAMILY_META[el.family];
    const scale = (TILE_W * 1.06) / fam.spriteBaseWidth;

    const container = this.add.container(x, y + TILE_H / 2);
    // Isometric painter's depth sorting: larger (group + period) renders in front
    container.setDepth(100 + (group + period) * 10);

    let auraRing: Phaser.GameObjects.Ellipse | undefined;
    if (isCorrect && el.family === 'noble') {
      const ring = this.add.ellipse(0, -TILE_H / 2, TILE_W * 0.92, TILE_H * 0.92, 0x9bd7ff, 0.28);
      ring.setStrokeStyle(2.5, 0xffffff, 0.85);
      container.add(ring);
      auraRing = ring;
      this.tweens.add({
        targets: ring,
        scaleX: 1.12,
        scaleY: 1.12,
        alpha: 0.48,
        duration: 1600,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    const sprite = this.add
      .image(0, 0, fam.spriteKey)
      .setOrigin(0.5, fam.spriteBaseBottom / 256)
      .setScale(scale);

    if (!isCorrect) {
      sprite.setTint(0xffb4a2);
    }

    // Crisp symbol badge on top of the building
    const badgeY = -Math.min(115, Math.max(66, (256 - (256 - fam.spriteBaseBottom)) * scale * 0.65));
    const badgeBg = this.add.graphics();
    badgeBg.fillStyle(isCorrect ? 0xfffaf2 : 0xffe4e4, 0.95);
    badgeBg.lineStyle(2, isCorrect ? 0x3c2f42 : 0xdc2626, 1);
    badgeBg.fillRoundedRect(-21, badgeY - 13, 42, 24, 8);
    badgeBg.strokeRoundedRect(-21, badgeY - 13, 42, 24, 8);

    const badgeText = this.add
      .text(0, badgeY - 1, isCorrect ? el.symbol : `⚠${el.symbol}`, {
        fontFamily: 'Lilita One, sans-serif',
        fontSize: '14px',
        color: isCorrect ? '#3c2f42' : '#b91c1c',
      })
      .setOrigin(0.5, 0.5);

    container.add([sprite, badgeBg, badgeText]);
    this.buildingsContainer.add(container);

    let faultyTween: Phaser.Tweens.Tween | undefined;
    if (!isCorrect) {
      faultyTween = this.tweens.add({
        targets: sprite,
        angle: { from: -4, to: 4 },
        duration: 280,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    } else if (animateBloom) {
      sprite.setScale(scale * 0.2);
      this.tweens.add({
        targets: sprite,
        scaleX: scale,
        scaleY: scale,
        duration: 420,
        ease: 'Back.easeOut',
      });
    }

    this.buildingVisuals.set(key, {
      container,
      sprite,
      badgeBg,
      badgeText,
      auraRing,
      faultyTween,
      placed,
    });
  }

  private removePlacedTile(key: string): void {
    this.placedMap.delete(key);
    const vis = this.buildingVisuals.get(key);
    if (vis) {
      vis.faultyTween?.stop();
      vis.container.destroy(true);
      this.buildingVisuals.delete(key);
    }
  }

  private findAdjacentAlkaliHalogen(el: ElementData, group: number, period: number): PlacedTile | null {
    if (el.family !== 'alkali' && el.family !== 'halogen') return null;
    const targetFam = el.family === 'alkali' ? 'halogen' : 'alkali';
    const dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    for (const [dg, dp] of dirs) {
      const neighbor = this.placedMap.get(`${group + dg},${period + dp}`);
      if (neighbor && neighbor.element.family === targetFam) {
        return neighbor;
      }
    }
    return null;
  }

  private checkIonicPairSynergy(el: ElementData): boolean {
    if (el.family !== 'alkali' && el.family !== 'halogen') return false;
    const partnerGroup = el.family === 'alkali' ? 17 : 1;
    const partner = this.placedMap.get(`${partnerGroup},${el.period}`);
    return Boolean(partner && partner.isCorrect);
  }

  private spawnBloomParticles(group: number, period: number, color: number): void {
    const { x, y } = this.cellToIso(group, period);
    const palette = [color, 0xffd166, 0xff8fab, 0x80ed99, 0x90dbf4];
    for (let i = 0; i < 16; i++) {
      const ang = (Math.PI * 2 * i) / 16 + Math.random() * 0.25;
      const dist = 26 + Math.random() * 34;
      const dot = this.add
        .circle(x, y - 14, 4 + Math.random() * 3, palette[i % palette.length])
        .setDepth(55);
      this.tweens.add({
        targets: dot,
        x: x + Math.cos(ang) * dist,
        y: y - 24 + Math.sin(ang) * (dist * 0.55) - 18,
        alpha: 0,
        scale: 0.2,
        duration: 560 + Math.random() * 180,
        ease: 'Cubic.easeOut',
        onComplete: () => dot.destroy(),
      });
    }
  }

  private spawnSparkExplosion(g1: number, p1: number, g2: number, p2: number): void {
    const a = this.cellToIso(g1, p1);
    const b = this.cellToIso(g2, p2);
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2 - 22;

    this.drawLightningBolt(a.x, a.y - 20, b.x, b.y - 20, 0xffe066, 500);
    for (let i = 0; i < 20; i++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = 22 + Math.random() * 44;
      const spark = this.add
        .star(mx, my, 4, 2, 6, i % 2 === 0 ? 0xffe066 : 0xff6b6b)
        .setDepth(58);
      this.tweens.add({
        targets: spark,
        x: mx + Math.cos(ang) * dist,
        y: my + Math.sin(ang) * dist - 14,
        alpha: 0,
        angle: 180,
        duration: 460 + Math.random() * 200,
        onComplete: () => spark.destroy(),
      });
    }
  }

  private spawnIonicArc(period: number): void {
    const left = this.cellToIso(1, period);
    const right = this.cellToIso(17, period);
    this.drawLightningBolt(left.x, left.y - 32, right.x, right.y - 32, 0x72efdd, 750);
  }

  private drawLightningBolt(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: number,
    durationMs: number
  ): void {
    const g = this.add.graphics().setDepth(56);
    g.lineStyle(4, color, 1);
    g.beginPath();
    g.moveTo(x1, y1);
    const steps = 8;
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const px = Phaser.Math.Linear(x1, x2, t) + (Math.random() - 0.5) * 20;
      const py = Phaser.Math.Linear(y1, y2, t) - Math.sin(t * Math.PI) * 40 + (Math.random() - 0.5) * 18;
      g.lineTo(px, py);
    }
    g.lineTo(x2, y2);
    g.strokePath();
    this.tweens.add({
      targets: g,
      alpha: 0,
      duration: durationMs,
      onComplete: () => g.destroy(),
    });
  }

  private spawnFloatingText(group: number, period: number, text: string, color: string): void {
    const { x, y } = this.cellToIso(group, period);
    const txt = this.add
      .text(x, y - 55, text, {
        fontFamily: 'Lilita One, sans-serif',
        fontSize: '18px',
        color,
        stroke: '#ffffff',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(65);
    this.tweens.add({
      targets: txt,
      y: y - 108,
      alpha: 0,
      duration: 950,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  private runRadioactiveAudit(): void {
    const faultyTiles = Array.from(this.placedMap.values()).filter((p) => !p.isCorrect);
    const faultyCount = faultyTiles.length;
    this.audio?.playSfx('audit', 0.72);

    // Scurry the Radioactive Inspector across the Periodic City!
    const maxP = this.getCurrentLevel().maxPeriod;
    const startPos = this.cellToIso(1, Math.ceil(maxP / 2));
    const endPos = this.cellToIso(18, Math.ceil(maxP / 2));
    this.inspectorSprite
      .setPosition(startPos.x - 80, startPos.y)
      .setVisible(true)
      .play('inspector_scurry');
    this.inspectorBubble
      .setText(faultyCount > 0 ? `☢️ ${faultyCount} FAULTY!` : '✅ CLEAN CITY!')
      .setPosition(startPos.x - 80, startPos.y - 64)
      .setVisible(true);

    this.auditMarchActive = true;
    this.tweens.add({
      targets: [this.inspectorSprite, this.inspectorBubble],
      x: endPos.x + 80,
      y: `+=${endPos.y - startPos.y}`,
      duration: 2800,
      ease: 'Linear',
      onComplete: () => {
        this.inspectorSprite.setVisible(false).stop();
        this.inspectorBubble.setVisible(false);
        this.auditMarchActive = false;
      },
    });

    if (faultyCount === 0) {
      const bonus = this.upgrades.fast_zoning ? 90 : 60;
      this.credits += bonus;
      this.score += bonus;
      this.eventsBus.emit('toast', {
        text: `✅ Radioactive Audit Passed! Zero faulty isotopes (+${bonus} ⚡ Clean City Bonus!)`,
        tone: 'success',
      });
      this.eventsBus.emit('architect:say', 'Bravo! The Inspector found zero unstable isotopes!');
    } else {
      // Penalty doubles for every faulty isotope currently on the grid!
      const rawPenalty = 25 * Math.pow(2, Math.min(faultyCount, 5));
      const penalty = this.upgrades.stabilizer ? Math.round(rawPenalty / 2) : rawPenalty;
      this.credits = Math.max(0, this.credits - penalty);

      // Flash faulty tiles
      faultyTiles.forEach((ft) => {
        this.spawnFloatingText(ft.placedGroup, ft.placedPeriod, `☢️ DOUBLED FINE!`, '#b91c1c');
      });

      this.eventsBus.emit('toast', {
        text: `☢️ Audit Fine! ${faultyCount} faulty isotope${faultyCount > 1 ? 's' : ''} doubled penalties (-${penalty} ⚡)!`,
        tone: 'danger',
      });
      this.eventsBus.emit(
        'architect:say',
        `Yikes! Click any wobbling ⚠ building to relocate it before the next Audit!`
      );
    }

    this.emitState();
  }

  private checkLevelCompletion(): void {
    const lvl = this.getCurrentLevel();
    const correctTargets = Array.from(this.placedMap.values()).filter(
      (p) => !p.isAnchor && p.isCorrect
    ).length;

    if (correctTargets >= lvl.residents.length && this.queue.length === 0) {
      this.audio?.playSfx('victory', 0.78);
      this.credits += 120;
      this.score += 250;
      this.screen = this.levelIndex + 1 < LEVELS.length ? 'level_complete' : 'victory';
      this.emitState();
    }
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public stepSimulation(dtSec: number): void {
    this.elapsedTime += dtSec;

    // Gentle live diorama sway on title screen
    if (this.screen === 'title') {
      return;
    }

    if (this.screen !== 'playing' || this.paused) return;

    // Keyboard & hardware gamepad panning
    const panSpeed = 360 / this.cameras.main.zoom;
    let vx = 0;
    let vy = 0;
    if (this.cursors?.left.isDown || this.wasd?.A.isDown) vx -= 1;
    if (this.cursors?.right.isDown || this.wasd?.D.isDown) vx += 1;
    if (this.cursors?.up.isDown || this.wasd?.W.isDown) vy -= 1;
    if (this.cursors?.down.isDown || this.wasd?.S.isDown) vy += 1;

    // Poll hardware gamepad if connected
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads && pads[0];
    if (pad) {
      if (Math.abs(pad.axes[0]) > 0.25) vx += pad.axes[0];
      if (Math.abs(pad.axes[1]) > 0.25) vy += pad.axes[1];
    }

    if (vx !== 0 || vy !== 0) {
      this.cameras.main.scrollX += vx * panSpeed * dtSec;
      this.cameras.main.scrollY += vy * panSpeed * dtSec;
    }

    // Countdown Radioactive Inspector Audit timer
    if (!this.auditMarchActive) {
      this.auditTimer -= dtSec;
      if (this.auditTimer <= 0) {
        this.auditTimer = this.auditInterval;
        this.runRadioactiveAudit();
      }
    }
  }

  public update(_time: number, delta: number): void {
    const dtSec = Math.min(delta / 1000, 0.1);
    this.stepSimulation(dtSec);
    // Emit lightweight timer tick to HUD
    if (this.screen === 'playing') {
      this.eventsBus.emit('hud:tick', {
        auditTimer: this.auditTimer,
        auditInterval: this.auditInterval,
      });
    }
  }

  public getSnapshot(): GameStateSnapshot {
    const lvl = this.getCurrentLevel();
    let placedCorrect = 0;
    let faultyCount = 0;
    this.placedMap.forEach((p) => {
      if (!p.isAnchor && p.isCorrect) placedCorrect++;
      if (!p.isCorrect) faultyCount++;
    });

    return {
      screen: this.screen,
      levelIndex: this.levelIndex,
      levelName: lvl.name,
      score: this.score,
      credits: this.credits,
      lives: this.lives,
      placedCorrect,
      totalTargets: lvl.residents.length,
      faultyCount,
      streak: this.streak,
      auditTimer: Math.max(0, Math.ceil(this.auditTimer)),
      auditInterval: this.auditInterval,
      selectedAtomicNumber: this.selectedAtomicNumber,
      upgrades: { ...this.upgrades },
      player: {
        x: Math.round(this.cameras?.main?.scrollX ?? 0),
        y: Math.round(this.cameras?.main?.scrollY ?? 0),
        hoveredGroup: this.hoveredCell?.group ?? null,
        hoveredPeriod: this.hoveredCell?.period ?? null,
      },
    };
  }

  private emitState(): void {
    this.eventsBus.emit('state:changed', this.getSnapshot());
  }
}
