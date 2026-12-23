import Phaser from 'phaser';
import { labAudio } from '../audio';
import { analyzeMolecule, checkOrderMatch, getCarbonBondOrderSum } from '../chemistry';
import { CLAMP_LEVELS, getOrderForIndex } from '../orders';
import { saveProgress } from '../platform';
import { updateGlobalGameState } from '../gameStateBridge';
import type {
  BondEdge,
  CarbonNode,
  FuelOrder,
  IsotopeType,
  MoleculeAnalysis,
  SavedProgress,
  ScarcityState,
  ToolMode,
} from '../types';

const GRID_COLS = 7;
const GRID_ROWS = 5;

interface GridLayout {
  w: number;
  h: number;
  compact: boolean;
  topBarH: number;
  bottomBarH: number;
  cellSize: number;
  gridLeft: number;
  gridTop: number;
  gridW: number;
  gridH: number;
}

interface NodeVisual {
  sprite: Phaser.GameObjects.Image;
  badge: Phaser.GameObjects.Text;
  hydrogens: Phaser.GameObjects.Image[];
  snapScale: number;
}

export class LabScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private trackGfx!: Phaser.GameObjects.Graphics;
  private bondGfx!: Phaser.GameObjects.Graphics;
  private sparkGfx!: Phaser.GameObjects.Graphics;
  private uiGfx!: Phaser.GameObjects.Graphics;

  private nodes: CarbonNode[] = [];
  private bonds: BondEdge[] = [];
  private nodeVisuals = new Map<string, NodeVisual>();
  private analysis: MoleculeAnalysis = analyzeMolecule([], []);

  private orderIndex = 0;
  private currentOrder: FuelOrder = getOrderForIndex(0);
  private score = 0;
  private credits = 0;
  private clampLevel = 0;
  private bestScore = 0;
  private highestOrder = 1;

  private tool: ToolMode = 'build';
  private selectedIsotope: IsotopeType = 'C12';
  private scarcity: ScarcityState = {
    active: false,
    scarceIsotope: null,
    remainingStock: 0,
    maxStock: 0,
    timeLeft: 0,
    message: '',
  };

  private orderMatched = false;
  private approving = false;
  private shopOpen = false;
  private elapsed = 0;
  private dragStartNodeId: string | null = null;
  private lastDragNodeId: string | null = null;
  private hoverCell: { col: number; row: number } | null = null;

  private layoutInfo!: GridLayout;
  private onResizeBound?: () => void;

  // Persistent HUD text & container references
  private topHud!: Phaser.GameObjects.Container;
  private bottomHud!: Phaser.GameObjects.Container;
  private scarcityBanner!: Phaser.GameObjects.Container;
  private toastText!: Phaser.GameObjects.Text;
  private toastTimer = 0;
  private stampContainer!: Phaser.GameObjects.Container;
  private shopOverlay!: Phaser.GameObjects.Container;

  // Dynamic HUD texts
  private orderCodeTxt!: Phaser.GameObjects.Text;
  private orderTitleTxt!: Phaser.GameObjects.Text;
  private orderSpecTxt!: Phaser.GameObjects.Text;
  private creditsTxt!: Phaser.GameObjects.Text;
  private progressTxt!: Phaser.GameObjects.Text;
  private muteBtnTxt!: Phaser.GameObjects.Text;

  private iupacNameTxt!: Phaser.GameObjects.Text;
  private formulaTxt!: Phaser.GameObjects.Text;
  private familyTxt!: Phaser.GameObjects.Text;
  private bpValTxt!: Phaser.GameObjects.Text;
  private octaneValTxt!: Phaser.GameObjects.Text;
  private gaugeGfx!: Phaser.GameObjects.Graphics;
  private scarcityTxt!: Phaser.GameObjects.Text;

  private buildBtnBg!: Phaser.GameObjects.Graphics;
  private eraseBtnBg!: Phaser.GameObjects.Graphics;
  private c12BtnBg!: Phaser.GameObjects.Graphics;
  private c13BtnBg!: Phaser.GameObjects.Graphics;
  private c12BtnTxt!: Phaser.GameObjects.Text;
  private c13BtnTxt!: Phaser.GameObjects.Text;
  private approveBtnContainer!: Phaser.GameObjects.Container;
  private approveBtnBg!: Phaser.GameObjects.Graphics;
  private approveBtnTxt!: Phaser.GameObjects.Text;
  private hintTxt!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'LabScene' });
  }

  init(): void {
    this.nodes = [];
    this.bonds = [];
    this.nodeVisuals.clear();
    this.orderIndex = 0;
    this.score = 0;
    this.credits = 0;
    this.tool = 'build';
    this.selectedIsotope = 'C12';
    this.orderMatched = false;
    this.approving = false;
    this.shopOpen = false;
    this.elapsed = 0;
    this.dragStartNodeId = null;
    this.lastDragNodeId = null;
    this.hoverCell = null;

    const saved = this.registry.get('savedProgress') as SavedProgress | undefined;
    this.clampLevel = saved?.clampLevel ?? 0;
    this.bestScore = saved?.bestScore ?? 0;
    this.highestOrder = saved?.highestOrder ?? 1;
  }

  create(): void {
    this.input.mouse?.disableContextMenu();

    this.bg = this.add.image(0, 0, 'lab_workbench').setOrigin(0.5).setDepth(0);
    this.trackGfx = this.add.graphics().setDepth(2);
    this.bondGfx = this.add.graphics().setDepth(4);
    this.sparkGfx = this.add.graphics().setDepth(7);
    this.uiGfx = this.add.graphics().setDepth(14);

    this.topHud = this.add.container(0, 0).setDepth(15);
    this.bottomHud = this.add.container(0, 0).setDepth(15);
    this.scarcityBanner = this.add.container(0, 0).setDepth(16).setVisible(false);
    this.stampContainer = this.add.container(0, 0).setDepth(30).setVisible(false);
    this.shopOverlay = this.add.container(0, 0).setDepth(40).setVisible(false);

    this.toastText = this.add
      .text(0, 0, '', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '15px',
        color: '#ffffff',
        backgroundColor: '#ea580c',
        padding: { left: 12, right: 12, top: 5, bottom: 5 },
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(35)
      .setVisible(false);

    this.layoutInfo = this.computeLayout(this.scale.width, this.scale.height);
    this.buildAllHud();
    this.loadOrder(0);
    this.bindInput();

    this.onResizeBound = () => {
      if (!this.scene.isActive('LabScene')) return;
      this.layoutInfo = this.computeLayout(this.scale.width, this.scale.height);
      this.buildAllHud();
      this.refreshVisuals();
      if (this.shopOpen) {
        this.renderShopOverlay(0, 0);
      }
    };
    this.scale.on('resize', this.onResizeBound);

    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
      this.clearAllNodeVisuals();
    });

    // Wire debug/test helpers on window.game
    if (window.game) {
      window.game.placeCarbon = (col: number, row: number, iso?: IsotopeType) => {
        if (iso) this.selectedIsotope = iso;
        return this.tryPlaceCarbonAt(col, row);
      };
      window.game.cycleBond = (cA: number, rA: number, cB: number, rB: number) => {
        const a = this.getNodeAt(cA, rA);
        const b = this.getNodeAt(cB, rB);
        if (!a || !b) return false;
        const bond = this.findBond(a.id, b.id);
        if (!bond) return false;
        this.cycleBondOrder(bond);
        return true;
      };
      window.game.clearBoard = () => this.clearBoard();
    }

    this.syncGlobalState();
  }

  private computeLayout(w: number, h: number): GridLayout {
    const compact = h < 500 || w < 760;
    const topBarH = compact ? 52 : 66;
    const bottomBarH = compact ? 88 : 114;
    const sidePad = compact ? 22 : 48;
    const availW = Math.max(240, w - sidePad * 2);
    const availH = Math.max(160, h - topBarH - bottomBarH - (compact ? 26 : 42));

    const cellSize = Math.floor(Math.min(availW / GRID_COLS, availH / GRID_ROWS, compact ? 64 : 88));
    const gridW = cellSize * (GRID_COLS - 1);
    const gridH = cellSize * (GRID_ROWS - 1);
    const gridLeft = Math.round((w - gridW) / 2);
    const gridTop = Math.round(topBarH + (h - topBarH - bottomBarH - gridH) / 2);

    return { w, h, compact, topBarH, bottomBarH, cellSize, gridLeft, gridTop, gridW, gridH };
  }

  private gridToWorld(col: number, row: number): { x: number; y: number } {
    return {
      x: this.layoutInfo.gridLeft + col * this.layoutInfo.cellSize,
      y: this.layoutInfo.gridTop + row * this.layoutInfo.cellSize,
    };
  }

  private worldToGrid(x: number, y: number): { col: number; row: number } | null {
    const { gridLeft, gridTop, cellSize } = this.layoutInfo;
    const col = Math.round((x - gridLeft) / cellSize);
    const row = Math.round((y - gridTop) / cellSize);
    if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
    const center = this.gridToWorld(col, row);
    const clampBonus = CLAMP_LEVELS[this.clampLevel]?.snapRadiusBonus ?? 0;
    const snapRadius = cellSize * 0.44 + clampBonus * 0.25;
    if (Phaser.Math.Distance.Between(x, y, center.x, center.y) <= snapRadius) {
      return { col, row };
    }
    return null;
  }

  private findBondAtPoint(x: number, y: number): BondEdge | null {
    const hitDist = Math.max(14, this.layoutInfo.cellSize * 0.22);
    for (const b of this.bonds) {
      const na = this.nodes.find((n) => n.id === b.a);
      const nb = this.nodes.find((n) => n.id === b.b);
      if (!na || !nb) continue;
      const pa = this.gridToWorld(na.col, na.row);
      const pb = this.gridToWorld(nb.col, nb.row);
      const midX = (pa.x + pb.x) / 2;
      const midY = (pa.y + pb.y) / 2;
      if (Phaser.Math.Distance.Between(x, y, midX, midY) <= hitDist) {
        return b;
      }
    }
    return null;
  }

  private buildAllHud(): void {
    const { w, h, compact, topBarH, bottomBarH } = this.layoutInfo;

    // Cover background
    const coverScale = Math.max(w / this.bg.width, h / this.bg.height);
    this.bg.setPosition(w / 2, h / 2).setScale(coverScale);

    this.uiGfx.clear();
    // Top bar frosted lab plate
    this.uiGfx.fillStyle(0xffffff, 0.94);
    this.uiGfx.fillRect(0, 0, w, topBarH);
    this.uiGfx.lineStyle(2, 0xcbd5e1, 1);
    this.uiGfx.lineBetween(0, topBarH, w, topBarH);

    // Bottom bar dark-slate instrumentation console
    const bTop = h - bottomBarH;
    this.uiGfx.fillStyle(0x0f172a, 0.96);
    this.uiGfx.fillRect(0, bTop, w, bottomBarH);
    this.uiGfx.lineStyle(2, 0x10b981, 0.85);
    this.uiGfx.lineBetween(0, bTop, w, bTop);

    this.buildTopHud();
    this.buildBottomHud();
    this.buildScarcityBanner();
    this.toastText.setPosition(w / 2, topBarH + (compact ? 26 : 36));
    this.drawTrackGrid();
  }

  private buildTopHud(): void {
    this.topHud.removeAll(true);
    const { w, compact, topBarH } = this.layoutInfo;
    // Leave safe top-left margin for host Play menu
    const leftStart = compact ? 64 : 76;

    const badgeBg = this.add.graphics();
    badgeBg.fillStyle(0x059669, 1);
    badgeBg.fillRoundedRect(leftStart, compact ? 10 : 14, compact ? 64 : 78, compact ? 32 : 38, 8);

    this.orderCodeTxt = this.add
      .text(leftStart + (compact ? 32 : 39), topBarH / 2, this.currentOrder.code, {
        fontFamily: '"Space Mono", monospace',
        fontSize: compact ? '12px' : '14px',
        color: '#ffffff',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    const titleX = leftStart + (compact ? 74 : 90);
    this.orderTitleTxt = this.add
      .text(titleX, compact ? 8 : 11, `TARGET: ${this.currentOrder.title.toUpperCase()}`, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? '15px' : '20px',
        color: '#0f172a',
        fontStyle: 'bold',
      })
      .setOrigin(0, 0);

    this.orderSpecTxt = this.add
      .text(titleX, compact ? 28 : 37, this.currentOrder.subtitle, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? '12px' : '13px',
        color: '#475569',
        fontStyle: 'bold',
      })
      .setOrigin(0, 0);

    // Right stats & Mute button
    const muteW = 44;
    const muteH = compact ? 34 : 40;
    const muteX = w - 16 - muteW / 2;
    const muteBg = this.add.graphics();
    muteBg.fillStyle(0xf1f5f9, 1);
    muteBg.fillRoundedRect(muteX - muteW / 2, topBarH / 2 - muteH / 2, muteW, muteH, 8);
    muteBg.lineStyle(1.5, 0x94a3b8, 1);
    muteBg.strokeRoundedRect(muteX - muteW / 2, topBarH / 2 - muteH / 2, muteW, muteH, 8);

    this.muteBtnTxt = this.add
      .text(muteX, topBarH / 2, labAudio.isMuted() ? 'OFF' : 'SFX', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '12px',
        color: labAudio.isMuted() ? '#94a3b8' : '#0f766e',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    const muteHit = this.add
      .rectangle(muteX, topBarH / 2, muteW, muteH, 0x000000, 0)
      .setInteractive({ useHandCursor: true });
    muteHit.on('pointerdown', () => {
      labAudio.unlock();
      const muted = labAudio.toggleMute();
      this.muteBtnTxt.setText(muted ? 'OFF' : 'SFX').setColor(muted ? '#94a3b8' : '#0f766e');
      this.persistProgress();
    });

    const rightStatX = muteX - muteW / 2 - 14;
    this.creditsTxt = this.add
      .text(rightStatX, compact ? 8 : 12, `${this.credits} CR`, {
        fontFamily: '"Space Mono", monospace',
        fontSize: compact ? '14px' : '17px',
        color: '#059669',
        fontStyle: 'bold',
      })
      .setOrigin(1, 0);

    this.progressTxt = this.add
      .text(rightStatX, compact ? 28 : 37, `ORDER ${this.orderIndex + 1}/10 • CLAMP LV.${this.clampLevel}`, {
        fontFamily: '"Space Mono", monospace',
        fontSize: compact ? '10px' : '12px',
        color: '#64748b',
        fontStyle: 'bold',
      })
      .setOrigin(1, 0);

    this.topHud.add([
      badgeBg,
      this.orderCodeTxt,
      this.orderTitleTxt,
      this.orderSpecTxt,
      muteBg,
      this.muteBtnTxt,
      muteHit,
      this.creditsTxt,
      this.progressTxt,
    ]);
  }

  private buildBottomHud(): void {
    this.bottomHud.removeAll(true);
    const { w, h, compact, bottomBarH } = this.layoutInfo;
    const bTop = h - bottomBarH;
    const padX = compact ? 12 : 20;

    // 1. Left: Live IUPAC Name Banner
    const iupacW = Math.min(compact ? 255 : 370, w * 0.34);
    const iupacPlate = this.add.graphics();
    iupacPlate.fillStyle(0x1e293b, 1);
    iupacPlate.fillRoundedRect(padX, bTop + 10, iupacW, bottomBarH - 20, 10);
    iupacPlate.lineStyle(1.5, 0x334155, 1);
    iupacPlate.strokeRoundedRect(padX, bTop + 10, iupacW, bottomBarH - 20, 10);

    this.familyTxt = this.add
      .text(padX + 12, bTop + (compact ? 15 : 18), 'IUPAC MONITOR', {
        fontFamily: '"Space Mono", monospace',
        fontSize: compact ? '10px' : '11px',
        color: '#34d399',
        fontStyle: 'bold',
      })
      .setOrigin(0, 0);

    this.formulaTxt = this.add
      .text(padX + iupacW - 12, bTop + (compact ? 15 : 18), '—', {
        fontFamily: '"Space Mono", monospace',
        fontSize: compact ? '12px' : '14px',
        color: '#38bdf8',
        fontStyle: 'bold',
      })
      .setOrigin(1, 0);

    this.iupacNameTxt = this.add
      .text(padX + 12, bTop + (compact ? 34 : 42), 'EMPTY TRACK', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? '16px' : '21px',
        color: '#f8fafc',
        fontStyle: 'bold',
        wordWrap: { width: iupacW - 24 },
      })
      .setOrigin(0, 0);

    this.hintTxt = this.add
      .text(padX + 12, bTop + bottomBarH - (compact ? 24 : 28), this.currentOrder.hint, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? '10px' : '12px',
        color: '#94a3b8',
      })
      .setOrigin(0, 0);

    // 2. Center: Boiling Point & Octane Rating Gauges
    const gaugeX = padX + iupacW + (compact ? 10 : 18);
    const gaugeW = Math.min(compact ? 175 : 230, w * 0.24);
    this.gaugeGfx = this.add.graphics();

    const bpLabel = this.add
      .text(gaugeX, bTop + (compact ? 14 : 18), 'BOILING PT', {
        fontFamily: '"Space Mono", monospace',
        fontSize: compact ? '10px' : '11px',
        color: '#94a3b8',
        fontStyle: 'bold',
      })
      .setOrigin(0, 0);

    this.bpValTxt = this.add
      .text(gaugeX + gaugeW, bTop + (compact ? 14 : 18), '-- °C', {
        fontFamily: '"Space Mono", monospace',
        fontSize: compact ? '11px' : '13px',
        color: '#f8fafc',
        fontStyle: 'bold',
      })
      .setOrigin(1, 0);

    const octLabel = this.add
      .text(gaugeX, bTop + (compact ? 48 : 60), 'OCTANE RON', {
        fontFamily: '"Space Mono", monospace',
        fontSize: compact ? '10px' : '11px',
        color: '#94a3b8',
        fontStyle: 'bold',
      })
      .setOrigin(0, 0);

    this.octaneValTxt = this.add
      .text(gaugeX + gaugeW, bTop + (compact ? 48 : 60), '--', {
        fontFamily: '"Space Mono", monospace',
        fontSize: compact ? '11px' : '13px',
        color: '#34d399',
        fontStyle: 'bold',
      })
      .setOrigin(1, 0);

    // 3. Right: Tool Buttons + Isotope Switcher + Clear + Approve CTA
    const ctrlRight = w - padX;
    const approveW = compact ? 106 : 136;
    const approveH = compact ? 52 : 66;
    const approveX = ctrlRight - approveW / 2;
    const approveY = bTop + bottomBarH / 2;

    this.approveBtnContainer = this.add.container(approveX, approveY);
    this.approveBtnBg = this.add.graphics();
    this.approveBtnTxt = this.add
      .text(0, 0, 'APPROVE\nORDER', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? '13px' : '15px',
        color: '#64748b',
        fontStyle: 'bold',
        align: 'center',
      })
      .setOrigin(0.5);
    const approveHit = this.add
      .rectangle(0, 0, approveW, approveH, 0x000000, 0)
      .setInteractive({ useHandCursor: true });
    approveHit.on('pointerdown', () => {
      labAudio.unlock();
      if (this.orderMatched && !this.approving && !this.shopOpen) {
        this.triggerApprovedSequence();
      } else if (!this.orderMatched) {
        this.showToast('Match the target order specs first!');
      }
    });
    this.approveBtnContainer.add([this.approveBtnBg, this.approveBtnTxt, approveHit]);

    // Compact 2-row tool grid immediately left of Approve button
    const btnW = compact ? 62 : 76;
    const btnH = compact ? 28 : 34;
    const gap = 6;
    const col2X = approveX - approveW / 2 - 12 - btnW / 2;
    const col1X = col2X - btnW - gap;
    const row1Y = bTop + bottomBarH / 2 - btnH / 2 - gap / 2;
    const row2Y = bTop + bottomBarH / 2 + btnH / 2 + gap / 2;

    // BUILD button
    this.buildBtnBg = this.add.graphics();
    const buildTxt = this.add
      .text(col1X, row1Y, 'BUILD', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? '11px' : '13px',
        color: '#ffffff',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    const buildHit = this.add.rectangle(col1X, row1Y, btnW, btnH, 0x000000, 0).setInteractive({ useHandCursor: true });
    buildHit.on('pointerdown', () => {
      labAudio.unlock();
      this.tool = 'build';
      this.refreshToolButtons();
    });

    // ERASE button
    this.eraseBtnBg = this.add.graphics();
    const eraseTxt = this.add
      .text(col2X, row1Y, 'ERASE', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? '11px' : '13px',
        color: '#ffffff',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    const eraseHit = this.add.rectangle(col2X, row1Y, btnW, btnH, 0x000000, 0).setInteractive({ useHandCursor: true });
    eraseHit.on('pointerdown', () => {
      labAudio.unlock();
      this.tool = 'erase';
      this.refreshToolButtons();
    });

    // C-12 / C-13 Isotope buttons
    this.c12BtnBg = this.add.graphics();
    this.c12BtnTxt = this.add
      .text(col1X, row2Y, 'C-12', {
        fontFamily: '"Space Mono", monospace',
        fontSize: compact ? '11px' : '12px',
        color: '#e2e8f0',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    const c12Hit = this.add.rectangle(col1X, row2Y, btnW, btnH, 0x000000, 0).setInteractive({ useHandCursor: true });
    c12Hit.on('pointerdown', () => {
      labAudio.unlock();
      this.selectedIsotope = 'C12';
      this.tool = 'build';
      this.refreshToolButtons();
    });

    this.c13BtnBg = this.add.graphics();
    this.c13BtnTxt = this.add
      .text(col2X, row2Y, 'C-13', {
        fontFamily: '"Space Mono", monospace',
        fontSize: compact ? '11px' : '12px',
        color: '#fde68a',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    const c13Hit = this.add.rectangle(col2X, row2Y, btnW, btnH, 0x000000, 0).setInteractive({ useHandCursor: true });
    c13Hit.on('pointerdown', () => {
      labAudio.unlock();
      this.selectedIsotope = 'C13';
      this.tool = 'build';
      this.refreshToolButtons();
    });

    // CLEAR button to the left of BUILD/C-12
    const clearW = compact ? 52 : 62;
    const clearX = col1X - btnW / 2 - gap - clearW / 2;
    const clearY = bTop + bottomBarH / 2;
    const clearBg = this.add.graphics();
    clearBg.fillStyle(0x334155, 1);
    clearBg.fillRoundedRect(clearX - clearW / 2, clearY - approveH / 2, clearW, approveH, 8);
    clearBg.lineStyle(1, 0x475569, 1);
    clearBg.strokeRoundedRect(clearX - clearW / 2, clearY - approveH / 2, clearW, approveH, 8);
    const clearTxt = this.add
      .text(clearX, clearY, 'CLEAR', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? '11px' : '12px',
        color: '#cbd5e1',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    const clearHit = this.add.rectangle(clearX, clearY, clearW, approveH, 0x000000, 0).setInteractive({ useHandCursor: true });
    clearHit.on('pointerdown', () => {
      labAudio.unlock();
      this.clearBoard();
    });

    this.bottomHud.add([
      iupacPlate,
      this.familyTxt,
      this.formulaTxt,
      this.iupacNameTxt,
      this.hintTxt,
      this.gaugeGfx,
      bpLabel,
      this.bpValTxt,
      octLabel,
      this.octaneValTxt,
      this.approveBtnContainer,
      this.buildBtnBg,
      buildTxt,
      buildHit,
      this.eraseBtnBg,
      eraseTxt,
      eraseHit,
      this.c12BtnBg,
      this.c12BtnTxt,
      c12Hit,
      this.c13BtnBg,
      this.c13BtnTxt,
      c13Hit,
      clearBg,
      clearTxt,
      clearHit,
    ]);

    // Store button coordinates for redrawing active highlights
    this.buildBtnBg.setData('rect', { x: col1X - btnW / 2, y: row1Y - btnH / 2, w: btnW, h: btnH });
    this.eraseBtnBg.setData('rect', { x: col2X - btnW / 2, y: row1Y - btnH / 2, w: btnW, h: btnH });
    this.c12BtnBg.setData('rect', { x: col1X - btnW / 2, y: row2Y - btnH / 2, w: btnW, h: btnH });
    this.c13BtnBg.setData('rect', { x: col2X - btnW / 2, y: row2Y - btnH / 2, w: btnW, h: btnH });
    this.approveBtnBg.setData('size', { w: approveW, h: approveH });
    this.gaugeGfx.setData('bounds', { x: gaugeX, w: gaugeW, bTop, compact });

    this.refreshToolButtons();
    this.refreshHudMetrics();
  }

  private buildScarcityBanner(): void {
    this.scarcityBanner.removeAll(true);
    const { w, topBarH, compact } = this.layoutInfo;
    const bw = Math.min(w - 40, compact ? 380 : 480);
    const bh = compact ? 24 : 28;
    const bg = this.add.graphics();
    bg.fillStyle(0xfef3c7, 0.96);
    bg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 8);
    bg.lineStyle(2, 0xf59e0b, 1);
    bg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 8);

    this.scarcityTxt = this.add
      .text(0, 0, '', {
        fontFamily: '"Space Mono", monospace',
        fontSize: compact ? '10px' : '12px',
        color: '#92400e',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this.scarcityBanner.add([bg, this.scarcityTxt]);
    this.scarcityBanner.setPosition(w / 2, topBarH + bh / 2 + 6);
  }

  private drawTrackGrid(): void {
    const g = this.trackGfx;
    g.clear();
    const { gridLeft, gridTop, gridW, gridH, cellSize } = this.layoutInfo;

    // Bright assembly track backplate
    const pad = cellSize * 0.56;
    g.fillStyle(0xf8fafc, 0.78);
    g.fillRoundedRect(gridLeft - pad, gridTop - pad, gridW + pad * 2, gridH + pad * 2, 16);
    g.lineStyle(2, 0xcbd5e1, 0.95);
    g.strokeRoundedRect(gridLeft - pad, gridTop - pad, gridW + pad * 2, gridH + pad * 2, 16);

    // Subtle track rails between snap sockets
    g.lineStyle(2, 0xdbe5ef, 0.9);
    for (let r = 0; r < GRID_ROWS; r++) {
      const y = gridTop + r * cellSize;
      g.lineBetween(gridLeft, y, gridLeft + gridW, y);
    }
    for (let c = 0; c < GRID_COLS; c++) {
      const x = gridLeft + c * cellSize;
      g.lineBetween(x, gridTop, x, gridTop + gridH);
    }

    // Snap sockets
    const socketR = Math.max(7, cellSize * 0.13);
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const p = this.gridToWorld(c, r);
        const hovered = this.hoverCell && this.hoverCell.col === c && this.hoverCell.row === r;

        g.fillStyle(hovered ? 0xd1fae5 : 0xe2e8f0, 1);
        g.fillCircle(p.x, p.y, socketR);
        g.lineStyle(hovered ? 2.5 : 1.5, hovered ? 0x10b981 : 0x94a3b8, 0.95);
        g.strokeCircle(p.x, p.y, socketR);

        // Show precision clamp corner ticks when upgraded!
        if (this.clampLevel > 0) {
          const br = socketR + 5;
          g.lineStyle(1.5, 0x059669, 0.45 + this.clampLevel * 0.08);
          g.lineBetween(p.x - br, p.y - br, p.x - br + 4, p.y - br);
          g.lineBetween(p.x - br, p.y - br, p.x - br, p.y - br + 4);
          g.lineBetween(p.x + br, p.y + br, p.x + br - 4, p.y + br);
          g.lineBetween(p.x + br, p.y + br, p.x + br, p.y + br - 4);
        }
      }
    }
  }

  private bindInput(): void {
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (this.shopOpen || this.approving) return;
      const cell = this.worldToGrid(p.x, p.y);
      const changed =
        cell?.col !== this.hoverCell?.col || cell?.row !== this.hoverCell?.row;
      this.hoverCell = cell;
      if (changed) this.drawTrackGrid();

      // Drag-chaining carbon atoms in build mode
      if (p.isDown && p.leftButtonDown() && this.tool === 'build' && this.lastDragNodeId && cell) {
        const prevNode = this.nodes.find((n) => n.id === this.lastDragNodeId);
        if (!prevNode) return;
        const dist = Math.abs(prevNode.col - cell.col) + Math.abs(prevNode.row - cell.row);
        if (dist === 1) {
          const existing = this.getNodeAt(cell.col, cell.row);
          if (!existing) {
            // Place new carbon and bond to prevNode
            if (this.tryPlaceCarbonAt(cell.col, cell.row, prevNode.id)) {
              const placed = this.getNodeAt(cell.col, cell.row);
              if (placed) this.lastDragNodeId = placed.id;
            }
          } else if (!this.findBond(prevNode.id, existing.id)) {
            // Connect existing adjacent carbon (enables closing rings!)
            this.tryAddBond(prevNode.id, existing.id);
            this.lastDragNodeId = existing.id;
          }
        }
      }
    });

    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      labAudio.unlock();
      if (this.shopOpen || this.approving) return;
      // Ignore clicks inside top or bottom HUD bars
      if (p.y < this.layoutInfo.topBarH || p.y > this.layoutInfo.h - this.layoutInfo.bottomBarH) {
        return;
      }

      const rightClick = p.rightButtonDown();
      const cell = this.worldToGrid(p.x, p.y);

      if (rightClick || this.tool === 'erase') {
        if (cell) {
          const node = this.getNodeAt(cell.col, cell.row);
          if (node) {
            this.removeNode(node.id);
            return;
          }
        }
        const bond = this.findBondAtPoint(p.x, p.y);
        if (bond) {
          this.removeBond(bond.id);
        }
        return;
      }

      // Build mode: check bond click first if not directly on a carbon node
      if (cell) {
        const existing = this.getNodeAt(cell.col, cell.row);
        if (existing) {
          this.dragStartNodeId = existing.id;
          this.lastDragNodeId = existing.id;
          return;
        }
        if (this.tryPlaceCarbonAt(cell.col, cell.row)) {
          const placed = this.getNodeAt(cell.col, cell.row);
          if (placed) {
            this.dragStartNodeId = placed.id;
            this.lastDragNodeId = placed.id;
          }
        }
        return;
      }

      // Otherwise check if user clicked a bond to cycle 1 -> 2 -> 3 -> 1
      const bond = this.findBondAtPoint(p.x, p.y);
      if (bond) {
        this.cycleBondOrder(bond);
      }
    });

    this.input.on('pointerup', () => {
      this.dragStartNodeId = null;
      this.lastDragNodeId = null;
    });

    this.input.keyboard?.on('keydown-ENTER', () => {
      if (this.orderMatched && !this.approving && !this.shopOpen) {
        this.triggerApprovedSequence();
      }
    });
    this.input.keyboard?.on('keydown-E', () => {
      if (!this.shopOpen) {
        this.tool = this.tool === 'build' ? 'erase' : 'build';
        this.refreshToolButtons();
      }
    });
  }

  private getNodeAt(col: number, row: number): CarbonNode | undefined {
    return this.nodes.find((n) => n.col === col && n.row === row);
  }

  private findBond(idA: string, idB: string): BondEdge | undefined {
    return this.bonds.find(
      (b) => (b.a === idA && b.b === idB) || (b.a === idB && b.b === idA)
    );
  }

  private tryPlaceCarbonAt(col: number, row: number, preferredNeighborId?: string): boolean {
    if (this.getNodeAt(col, row)) return false;

    // Check scarcity limit for selected isotope
    if (
      this.scarcity.active &&
      this.scarcity.scarceIsotope === this.selectedIsotope &&
      this.scarcity.remainingStock <= 0
    ) {
      const alt: IsotopeType = this.selectedIsotope === 'C12' ? 'C13' : 'C12';
      this.showToast(`${this.selectedIsotope} depleted! Switched to ${alt}`);
      this.selectedIsotope = alt;
      this.refreshToolButtons();
    }

    const id = `c_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const node: CarbonNode = { id, col, row, isotope: this.selectedIsotope };
    this.nodes.push(node);

    if (this.scarcity.active && this.scarcity.scarceIsotope === node.isotope) {
      this.scarcity.remainingStock = Math.max(0, this.scarcity.remainingStock - 1);
      this.refreshScarcityBanner();
      this.refreshToolButtons();
    }

    // Auto-bond with orthogonal neighbors that have free valence (< 4)
    const dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    const neighbors: CarbonNode[] = [];
    for (const [dc, dr] of dirs) {
      const nb = this.getNodeAt(col + dc, row + dr);
      if (nb) neighbors.push(nb);
    }

    // Prioritize preferred drag neighbor first
    if (preferredNeighborId) {
      neighbors.sort((a, b) => (a.id === preferredNeighborId ? -1 : b.id === preferredNeighborId ? 1 : 0));
    }

    let bondedAny = false;
    for (const nb of neighbors) {
      const nbSum = getCarbonBondOrderSum(nb.id, this.bonds);
      const mySum = getCarbonBondOrderSum(node.id, this.bonds);
      if (nbSum < 4 && mySum < 4) {
        this.bonds.push({
          id: `b_${node.id}_${nb.id}`,
          a: node.id,
          b: nb.id,
          order: 1,
        });
        bondedAny = true;
      } else if (nbSum >= 4) {
        // Trigger tiny combustion puff on overbonded neighbor!
        const np = this.gridToWorld(nb.col, nb.row);
        this.spawnCombustionPuff(np.x, np.y);
      }
    }

    if (!bondedAny && neighbors.length > 0) {
      this.showToast('Adjacent carbon already has 4 bonds!');
    }

    labAudio.playSnapClick(this.clampLevel);
    this.createNodeVisual(node);
    this.recomputeMolecule();
    return true;
  }

  private tryAddBond(idA: string, idB: string): boolean {
    if (this.findBond(idA, idB)) return false;
    const sumA = getCarbonBondOrderSum(idA, this.bonds);
    const sumB = getCarbonBondOrderSum(idB, this.bonds);
    if (sumA + 1 > 4 || sumB + 1 > 4) {
      const na = this.nodes.find((n) => n.id === idA);
      const nb = this.nodes.find((n) => n.id === idB);
      if (na && nb) {
        const pa = this.gridToWorld(na.col, na.row);
        const pb = this.gridToWorld(nb.col, nb.row);
        this.spawnCombustionPuff((pa.x + pb.x) / 2, (pa.y + pb.y) / 2);
      }
      this.showToast('Unstable >4 bonds! Combustion fizzle');
      return false;
    }

    this.bonds.push({ id: `b_${idA}_${idB}`, a: idA, b: idB, order: 1 });
    labAudio.playBondCycle(1);
    this.recomputeMolecule();
    return true;
  }

  private cycleBondOrder(bond: BondEdge): void {
    const nextOrder = ((bond.order % 3) + 1) as 1 | 2 | 3;
    if (nextOrder > bond.order) {
      const delta = nextOrder - bond.order;
      const sumA = getCarbonBondOrderSum(bond.a, this.bonds);
      const sumB = getCarbonBondOrderSum(bond.b, this.bonds);
      if (sumA + delta > 4 || sumB + delta > 4) {
        // Unstable >4-bond attempt! Fizzle in tiny combustion puff and wrap to 1
        const na = this.nodes.find((n) => n.id === bond.a);
        const nb = this.nodes.find((n) => n.id === bond.b);
        if (na && nb) {
          const pa = this.gridToWorld(na.col, na.row);
          const pb = this.gridToWorld(nb.col, nb.row);
          this.spawnCombustionPuff((pa.x + pb.x) / 2, (pa.y + pb.y) / 2);
        }
        this.showToast('Unstable! Carbon cannot exceed 4 bonds');
        if (bond.order > 1) {
          bond.order = 1;
          this.recomputeMolecule();
        }
        return;
      }
    }

    bond.order = nextOrder;
    labAudio.playBondCycle(bond.order);
    this.recomputeMolecule();
  }

  private removeNode(nodeId: string): void {
    const idx = this.nodes.findIndex((n) => n.id === nodeId);
    if (idx < 0) return;
    const removed = this.nodes[idx];
    this.nodes.splice(idx, 1);
    this.bonds = this.bonds.filter((b) => b.a !== nodeId && b.b !== nodeId);

    // Return stock if scarcity active for that isotope
    if (this.scarcity.active && this.scarcity.scarceIsotope === removed.isotope) {
      this.scarcity.remainingStock = Math.min(this.scarcity.maxStock, this.scarcity.remainingStock + 1);
      this.refreshScarcityBanner();
      this.refreshToolButtons();
    }

    const vis = this.nodeVisuals.get(nodeId);
    if (vis) {
      vis.sprite.destroy();
      vis.badge.destroy();
      vis.hydrogens.forEach((h) => h.destroy());
      this.nodeVisuals.delete(nodeId);
    }

    labAudio.playErase();
    this.recomputeMolecule();
  }

  private removeBond(bondId: string): void {
    this.bonds = this.bonds.filter((b) => b.id !== bondId);
    labAudio.playErase();
    this.recomputeMolecule();
  }

  private clearBoard(): void {
    this.nodes = [];
    this.bonds = [];
    this.clearAllNodeVisuals();
    if (this.scarcity.active) {
      this.scarcity.remainingStock = this.scarcity.maxStock;
      this.refreshScarcityBanner();
    }
    labAudio.playErase();
    this.recomputeMolecule();
  }

  private clearAllNodeVisuals(): void {
    for (const vis of this.nodeVisuals.values()) {
      vis.sprite.destroy();
      vis.badge.destroy();
      vis.hydrogens.forEach((h) => h.destroy());
    }
    this.nodeVisuals.clear();
  }

  private createNodeVisual(node: CarbonNode): void {
    const pos = this.gridToWorld(node.col, node.row);
    const tex = node.isotope === 'C13' ? 'carbon_c13' : 'carbon_c12';
    const sprite = this.add.image(pos.x, pos.y, tex).setDepth(6);
    const badge = this.add
      .text(pos.x, pos.y, node.isotope === 'C13' ? '¹³C' : 'C', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '13px',
        color: node.isotope === 'C13' ? '#fef08a' : '#e2e8f0',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(8);

    const hydrogens: Phaser.GameObjects.Image[] = [];
    for (let i = 0; i < 4; i++) {
      hydrogens.push(this.add.image(pos.x, pos.y, 'hydrogen_cap').setDepth(5).setVisible(false));
    }

    const vis: NodeVisual = { sprite, badge, hydrogens, snapScale: 0.25 };
    this.nodeVisuals.set(node.id, vis);

    // Precision Clamps visibly speed up carbon snap-alignment!
    const snapMs = CLAMP_LEVELS[this.clampLevel]?.snapMs ?? 220;
    this.tweens.add({
      targets: vis,
      snapScale: 1,
      duration: snapMs,
      ease: 'Back.easeOut',
    });
  }

  private spawnCombustionPuff(x: number, y: number): void {
    labAudio.playCombustionPuff();
    this.cameras.main.shake(110, 0.004);

    // Orange-red combustion embers + white smoke puff
    for (let i = 0; i < 10; i++) {
      const ang = (Math.PI * 2 * i) / 10 + Math.random() * 0.4;
      const dist = 16 + Math.random() * 24;
      const p = this.add
        .image(x, y, 'puff_cloud')
        .setDepth(28)
        .setTint(i % 2 === 0 ? 0xf97316 : 0xfef08a)
        .setDisplaySize(14, 14)
        .setAlpha(0.95);
      this.tweens.add({
        targets: p,
        x: x + Math.cos(ang) * dist,
        y: y + Math.sin(ang) * dist,
        alpha: 0,
        scaleX: p.scaleX * 1.6,
        scaleY: p.scaleY * 1.6,
        duration: 280 + Math.random() * 140,
        ease: 'Cubic.easeOut',
        onComplete: () => p.destroy(),
      });
    }
  }

  private showToast(msg: string): void {
    this.toastText.setText(msg).setVisible(true).setAlpha(1);
    this.toastTimer = 2.0;
  }

  private loadOrder(index: number): void {
    this.orderIndex = index;
    this.currentOrder = getOrderForIndex(index);
    this.orderMatched = false;
    this.approving = false;
    this.shopOpen = false;
    this.shopOverlay.setVisible(false);
    this.stampContainer.setVisible(false);

    // Clear grid for fresh order
    this.nodes = [];
    this.bonds = [];
    this.clearAllNodeVisuals();

    // Configure isotope scarcity if triggered on this order
    if (this.currentOrder.scarcityTrigger) {
      const st = this.currentOrder.scarcityTrigger;
      this.scarcity = {
        active: true,
        scarceIsotope: st.scarceIsotope,
        remainingStock: st.limit,
        maxStock: st.limit,
        timeLeft: st.durationSec,
        message: st.message,
      };
    } else {
      this.scarcity = {
        active: false,
        scarceIsotope: null,
        remainingStock: 0,
        maxStock: 0,
        timeLeft: 0,
        message: '',
      };
    }

    this.orderCodeTxt.setText(this.currentOrder.code);
    this.orderTitleTxt.setText(`TARGET: ${this.currentOrder.title.toUpperCase()}`);
    this.orderSpecTxt.setText(this.currentOrder.subtitle);
    this.hintTxt.setText(this.currentOrder.hint);
    this.creditsTxt.setText(`${this.credits} CR`);
    this.progressTxt.setText(`ORDER ${this.orderIndex + 1}/10 • CLAMP LV.${this.clampLevel}`);

    this.refreshScarcityBanner();
    this.refreshToolButtons();
    this.recomputeMolecule();
  }

  private recomputeMolecule(): void {
    this.analysis = analyzeMolecule(this.nodes, this.bonds);
    this.orderMatched = checkOrderMatch(this.analysis, this.currentOrder);
    this.refreshHudMetrics();
    this.refreshToolButtons();
    this.refreshVisuals();
    this.syncGlobalState();
  }

  private refreshHudMetrics(): void {
    if (!this.iupacNameTxt) return;
    const name = this.analysis.displayName;
    const { compact } = this.layoutInfo;
    const fontSize =
      name.length > 24
        ? compact ? 13 : 16
        : name.length > 18
          ? compact ? 14 : 18
          : compact ? 16 : 21;
    this.iupacNameTxt.setFontSize(fontSize).setText(name);
    this.formulaTxt.setText(this.analysis.formula);
    this.familyTxt.setText(
      this.analysis.empty
        ? 'IUPAC MONITOR'
        : this.orderMatched
          ? `MATCHED • ${this.analysis.family.toUpperCase()}`
          : this.analysis.family.toUpperCase()
    );
    this.familyTxt.setColor(this.orderMatched ? '#34d399' : this.analysis.connected ? '#38bdf8' : '#fb923c');

    if (this.analysis.empty || !this.analysis.connected) {
      this.bpValTxt.setText('-- °C');
      this.octaneValTxt.setText('--');
    } else {
      this.bpValTxt.setText(`${this.analysis.boilingPointC.toFixed(1)} °C`);
      this.octaneValTxt.setText(`${this.analysis.octaneRating} RON`);
    }

    // Draw Boiling Point & Octane bars
    const b = this.gaugeGfx.getData('bounds') as
      | { x: number; w: number; bTop: number; compact: boolean }
      | undefined;
    if (!b) return;
    this.gaugeGfx.clear();
    const barH = b.compact ? 8 : 10;
    const bpY = b.bTop + (b.compact ? 32 : 38);
    const octY = b.bTop + (b.compact ? 66 : 80);

    // BP bar (-165°C to 125°C)
    this.gaugeGfx.fillStyle(0x1e293b, 1);
    this.gaugeGfx.fillRoundedRect(b.x, bpY, b.w, barH, 4);
    if (!this.analysis.empty && this.analysis.connected) {
      const bpNorm = Phaser.Math.Clamp((this.analysis.boilingPointC + 165) / 290, 0.04, 1);
      this.gaugeGfx.fillStyle(0x38bdf8, 1);
      this.gaugeGfx.fillRoundedRect(b.x, bpY, b.w * bpNorm, barH, 4);
    }

    // Octane bar (0 to 120)
    this.gaugeGfx.fillStyle(0x1e293b, 1);
    this.gaugeGfx.fillRoundedRect(b.x, octY, b.w, barH, 4);
    if (!this.analysis.empty && this.analysis.connected) {
      const octNorm = Phaser.Math.Clamp(this.analysis.octaneRating / 120, 0.04, 1);
      const octColor = this.analysis.octaneRating >= 90 ? 0x10b981 : this.analysis.octaneRating >= 70 ? 0xf59e0b : 0xf97316;
      this.gaugeGfx.fillStyle(octColor, 1);
      this.gaugeGfx.fillRoundedRect(b.x, octY, b.w * octNorm, barH, 4);
    }
  }

  private refreshToolButtons(): void {
    if (!this.buildBtnBg) return;

    const drawToggle = (g: Phaser.GameObjects.Graphics, active: boolean, activeCol: number, borderCol: number) => {
      const r = g.getData('rect') as { x: number; y: number; w: number; h: number } | undefined;
      if (!r) return;
      g.clear();
      g.fillStyle(active ? activeCol : 0x1e293b, 1);
      g.fillRoundedRect(r.x, r.y, r.w, r.h, 7);
      g.lineStyle(active ? 2 : 1, active ? borderCol : 0x475569, 1);
      g.strokeRoundedRect(r.x, r.y, r.w, r.h, 7);
    };

    drawToggle(this.buildBtnBg, this.tool === 'build', 0x059669, 0x6ee7b7);
    drawToggle(this.eraseBtnBg, this.tool === 'erase', 0xdc2626, 0xfca5a5);
    drawToggle(this.c12BtnBg, this.selectedIsotope === 'C12', 0x0284c7, 0x7dd3fc);
    drawToggle(this.c13BtnBg, this.selectedIsotope === 'C13', 0xb45309, 0xfcd34d);

    // Scarcity stock indicator on isotope buttons
    const c12Label =
      this.scarcity.active && this.scarcity.scarceIsotope === 'C12'
        ? `C12:${this.scarcity.remainingStock}`
        : 'C-12';
    const c13Label =
      this.scarcity.active && this.scarcity.scarceIsotope === 'C13'
        ? `C13:${this.scarcity.remainingStock}`
        : 'C-13';
    this.c12BtnTxt.setText(c12Label);
    this.c13BtnTxt.setText(c13Label);

    // Approve CTA button state
    const sz = this.approveBtnBg.getData('size') as { w: number; h: number } | undefined;
    if (sz) {
      this.approveBtnBg.clear();
      if (this.orderMatched) {
        this.approveBtnBg.fillStyle(0x059669, 1);
        this.approveBtnBg.fillRoundedRect(-sz.w / 2, -sz.h / 2, sz.w, sz.h, 10);
        this.approveBtnBg.lineStyle(2.5, 0x6ee7b7, 1);
        this.approveBtnBg.strokeRoundedRect(-sz.w / 2, -sz.h / 2, sz.w, sz.h, 10);
        this.approveBtnTxt.setText('STAMP\nAPPROVED!').setColor('#ffffff');
      } else {
        this.approveBtnBg.fillStyle(0x1e293b, 1);
        this.approveBtnBg.fillRoundedRect(-sz.w / 2, -sz.h / 2, sz.w, sz.h, 10);
        this.approveBtnBg.lineStyle(1.5, 0x334155, 1);
        this.approveBtnBg.strokeRoundedRect(-sz.w / 2, -sz.h / 2, sz.w, sz.h, 10);
        this.approveBtnTxt.setText('APPROVE\nORDER').setColor('#64748b');
      }
    }
  }

  private refreshScarcityBanner(): void {
    if (!this.scarcity.active) {
      this.scarcityBanner.setVisible(false);
      return;
    }
    this.scarcityBanner.setVisible(true);
    const sec = Math.ceil(this.scarcity.timeLeft);
    this.scarcityTxt.setText(
      `${this.scarcity.message} (${this.scarcity.remainingStock} left • ${sec}s)`
    );
  }

  private refreshVisuals(): void {
    const { cellSize } = this.layoutInfo;
    const carbonSize = cellSize * 0.56;
    const hSize = cellSize * 0.25;
    const hDist = cellSize * 0.41;

    this.bondGfx.clear();

    // Draw auto-filled Hydrogen stems and caps for every carbon
    for (const node of this.nodes) {
      const vis = this.nodeVisuals.get(node.id);
      if (!vis) continue;
      const pos = this.gridToWorld(node.col, node.row);

      // Find occupied orthogonal angles
      const occupiedAngles: number[] = [];
      let bondOrderSum = 0;
      for (const b of this.bonds) {
        if (b.a === node.id || b.b === node.id) {
          bondOrderSum += b.order;
          const otherId = b.a === node.id ? b.b : b.a;
          const other = this.nodes.find((n) => n.id === otherId);
          if (other) {
            occupiedAngles.push(Math.atan2(other.row - node.row, other.col - node.col));
          }
        }
      }

      const openH = Math.max(0, 4 - bondOrderSum);
      const cardinal = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
      const freeCardinal = cardinal.filter(
        (ang) => !occupiedAngles.some((occ) => Math.abs(Phaser.Math.Angle.Wrap(ang - occ)) < 0.35)
      );

      // Compute clean fan angles for hydrogens
      const chosenAngles: number[] = [];
      for (let i = 0; i < openH; i++) {
        if (i < freeCardinal.length) {
          chosenAngles.push(freeCardinal[i]);
        } else {
          // If 2 bonds are at 90 degrees and 2 hydrogens remain, offset slightly
          chosenAngles.push(Math.PI / 4 + i * (Math.PI / 2));
        }
      }

      this.bondGfx.lineStyle(Math.max(2, cellSize * 0.035), 0x94a3b8, 0.9);
      for (let i = 0; i < 4; i++) {
        const hImg = vis.hydrogens[i];
        if (i < chosenAngles.length) {
          const ang = chosenAngles[i];
          const hx = pos.x + Math.cos(ang) * hDist;
          const hy = pos.y + Math.sin(ang) * hDist;
          this.bondGfx.lineBetween(pos.x, pos.y, hx, hy);
          hImg.setVisible(true).setPosition(hx, hy).setDisplaySize(hSize * vis.snapScale, hSize * vis.snapScale);
        } else {
          hImg.setVisible(false);
        }
      }

      vis.sprite.setPosition(pos.x, pos.y).setDisplaySize(carbonSize * vis.snapScale, carbonSize * vis.snapScale);
      vis.badge.setPosition(pos.x, pos.y).setFontSize(Math.max(10, Math.round(cellSize * 0.17)));
    }

    // Draw C-C Single / Double / Triple bonds
    for (const b of this.bonds) {
      const na = this.nodes.find((n) => n.id === b.a);
      const nb = this.nodes.find((n) => n.id === b.b);
      if (!na || !nb) continue;
      const pa = this.gridToWorld(na.col, na.row);
      const pb = this.gridToWorld(nb.col, nb.row);
      const dx = pb.x - pa.x;
      const dy = pb.y - pa.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;

      const offsets =
        b.order === 1 ? [0] : b.order === 2 ? [-5, 5] : [-8, 0, 8];

      for (const off of offsets) {
        const ox = nx * off;
        const oy = ny * off;
        this.bondGfx.lineStyle(Math.max(5, cellSize * 0.075), 0x334155, 1);
        this.bondGfx.lineBetween(pa.x + ox, pa.y + oy, pb.x + ox, pb.y + oy);
        this.bondGfx.lineStyle(Math.max(2, cellSize * 0.028), this.orderMatched ? 0x34d399 : 0x10b981, 0.9);
        this.bondGfx.lineBetween(pa.x + ox, pa.y + oy, pb.x + ox, pb.y + oy);
      }
    }
  }

  private triggerApprovedSequence(): void {
    this.approving = true;
    labAudio.playApprovedStamp();

    const baseReward = this.currentOrder.rewardCredits;
    const c13Bonus = this.analysis.c13Count * 25;
    const totalEarned = baseReward + c13Bonus;
    this.credits += totalEarned;
    this.score += totalEarned;
    if (this.score > this.bestScore) this.bestScore = this.score;
    if (this.orderIndex + 2 > this.highestOrder) this.highestOrder = this.orderIndex + 2;
    this.persistProgress();
    this.creditsTxt.setText(`${this.credits} CR`);

    // 1. Bright chemical cascade sparks across every carbon node!
    for (const node of this.nodes) {
      const pos = this.gridToWorld(node.col, node.row);
      for (let i = 0; i < 10; i++) {
        const ang = (Math.PI * 2 * i) / 10 + Math.random() * 0.3;
        const dist = 28 + Math.random() * 44;
        const sp = this.add
          .image(pos.x, pos.y, 'spark_dot')
          .setDepth(29)
          .setDisplaySize(14, 14)
          .setAlpha(1);
        this.tweens.add({
          targets: sp,
          x: pos.x + Math.cos(ang) * dist,
          y: pos.y + Math.sin(ang) * dist,
          alpha: 0,
          duration: 550 + Math.random() * 250,
          ease: 'Cubic.easeOut',
          onComplete: () => sp.destroy(),
        });
      }
    }

    // 2. Steam valve cloud puffs venting from left & right track rails!
    const { w, h } = this.layoutInfo;
    for (let side of [-1, 1]) {
      for (let i = 0; i < 8; i++) {
        const sx = side < 0 ? 24 : w - 24;
        const sy = h * 0.48 + (Math.random() - 0.5) * 90;
        const cloud = this.add
          .image(sx, sy, 'puff_cloud')
          .setDepth(28)
          .setAlpha(0.75)
          .setDisplaySize(26, 26);
        this.tweens.add({
          targets: cloud,
          x: sx - side * (90 + Math.random() * 70),
          y: sy - 20 + (Math.random() - 0.5) * 40,
          scaleX: cloud.scaleX * 2.4,
          scaleY: cloud.scaleY * 2.4,
          alpha: 0,
          duration: 620 + Math.random() * 220,
          ease: 'Quad.easeOut',
          onComplete: () => cloud.destroy(),
        });
      }
    }

    // 3. Industrial APPROVED Stamp animation
    this.stampContainer.removeAll(true).setVisible(true).setPosition(w / 2, h * 0.47).setScale(2.1).setAlpha(0);
    const stampBg = this.add.graphics();
    stampBg.fillStyle(0xffffff, 0.94);
    stampBg.fillRoundedRect(-150, -46, 300, 92, 12);
    stampBg.lineStyle(5, 0x059669, 1);
    stampBg.strokeRoundedRect(-150, -46, 300, 92, 12);
    const stampTxt = this.add
      .text(0, -6, 'APPROVED', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '42px',
        color: '#059669',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    const stampSub = this.add
      .text(0, 26, `${this.analysis.displayName} • +${totalEarned} CR`, {
        fontFamily: '"Space Mono", monospace',
        fontSize: '12px',
        color: '#0f172a',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.stampContainer.add([stampBg, stampTxt, stampSub]);
    this.stampContainer.setAngle(-6);

    this.tweens.add({
      targets: this.stampContainer,
      scaleX: 1,
      scaleY: 1,
      alpha: 1,
      duration: 210,
      ease: 'Back.easeOut',
    });

    this.time.delayedCall(950, () => {
      if (!this.scene.isActive('LabScene')) return;
      this.stampContainer.setVisible(false);
      this.shopOpen = true;
      this.renderShopOverlay(baseReward, c13Bonus);
      this.syncGlobalState();
    });
  }

  private renderShopOverlay(baseReward: number, c13Bonus: number): void {
    this.shopOverlay.removeAll(true).setVisible(true);
    const { w, h, compact } = this.layoutInfo;

    const backdrop = this.add
      .rectangle(w / 2, h / 2, w, h, 0x0f172a, 0.58)
      .setInteractive();

    const cardW = Math.min(w - 32, compact ? 520 : 580);
    const cardH = Math.min(h - 32, compact ? 290 : 350);
    const cx = w / 2;
    const cy = h / 2;

    const card = this.add.graphics();
    card.fillStyle(0xffffff, 0.98);
    card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
    card.lineStyle(3, 0x059669, 1);
    card.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);

    const header = this.add
      .text(cx, cy - cardH / 2 + (compact ? 24 : 32), `ORDER APPROVED • ${this.currentOrder.title.toUpperCase()}`, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? '19px' : '24px',
        color: '#059669',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    const rewardLine = this.add
      .text(
        cx,
        cy - cardH / 2 + (compact ? 50 : 64),
        `Earned +${baseReward} CR${c13Bonus > 0 ? `  |  C-13 Isotope Bonus +${c13Bonus} CR` : ''}  |  Bank: ${this.credits} CR`,
        {
          fontFamily: '"Space Mono", monospace',
          fontSize: compact ? '11px' : '13px',
          color: '#334155',
          fontStyle: 'bold',
        }
      )
      .setOrigin(0.5);

    // Precision Clamps Shop Box
    const shopBoxW = cardW - 44;
    const shopBoxH = compact ? 116 : 138;
    const shopY = cy - (compact ? 6 : 8);
    const shopBox = this.add.graphics();
    shopBox.fillStyle(0xf1f5f9, 1);
    shopBox.fillRoundedRect(cx - shopBoxW / 2, shopY - shopBoxH / 2, shopBoxW, shopBoxH, 12);
    shopBox.lineStyle(1.5, 0xcbd5e1, 1);
    shopBox.strokeRoundedRect(cx - shopBoxW / 2, shopY - shopBoxH / 2, shopBoxW, shopBoxH, 12);

    const clampImg = this.add
      .image(cx - shopBoxW / 2 + (compact ? 48 : 58), shopY, 'precision_clamp')
      .setDisplaySize(compact ? 72 : 92, compact ? 72 : 92);

    const nextClamp = CLAMP_LEVELS[this.clampLevel + 1];
    const curClamp = CLAMP_LEVELS[this.clampLevel];
    const infoX = cx - shopBoxW / 2 + (compact ? 96 : 118);

    const clampTitle = this.add
      .text(infoX, shopY - (compact ? 36 : 42), nextClamp ? nextClamp.name : 'QUANTUM CLAMPS MAXED', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? '16px' : '19px',
        color: '#0f172a',
        fontStyle: 'bold',
      })
      .setOrigin(0, 0);

    const clampDesc = this.add
      .text(
        infoX,
        shopY - (compact ? 12 : 14),
        nextClamp
          ? `Speeds up carbon snap-alignment:\n${curClamp.snapMs}ms → ${nextClamp.snapMs}ms (+wider magnetic snap)`
          : `Maximum precision unlocked (${curClamp.snapMs}ms snap-lock)!`,
        {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: compact ? '12px' : '14px',
          color: '#475569',
        }
      )
      .setOrigin(0, 0);

    const items: Phaser.GameObjects.GameObject[] = [
      backdrop,
      card,
      header,
      rewardLine,
      shopBox,
      clampImg,
      clampTitle,
      clampDesc,
    ];

    if (nextClamp) {
      const canAfford = this.credits >= nextClamp.cost;
      const buyW = compact ? 116 : 132;
      const buyH = compact ? 42 : 48;
      const buyX = cx + shopBoxW / 2 - buyW / 2 - 14;
      const buyBg = this.add.graphics();
      buyBg.fillStyle(canAfford ? 0x0284c7 : 0x94a3b8, 1);
      buyBg.fillRoundedRect(buyX - buyW / 2, shopY - buyH / 2, buyW, buyH, 10);
      const buyTxt = this.add
        .text(buyX, shopY, `BUY\n${nextClamp.cost} CR`, {
          fontFamily: '"Space Mono", monospace',
          fontSize: compact ? '11px' : '13px',
          color: '#ffffff',
          fontStyle: 'bold',
          align: 'center',
        })
        .setOrigin(0.5);
      const buyHit = this.add
        .rectangle(buyX, shopY, buyW, buyH, 0x000000, 0)
        .setInteractive({ useHandCursor: canAfford });
      if (canAfford) {
        buyHit.on('pointerdown', () => {
          this.credits -= nextClamp.cost;
          this.clampLevel = nextClamp.level;
          labAudio.playUpgrade();
          this.persistProgress();
          this.creditsTxt.setText(`${this.credits} CR`);
          this.progressTxt.setText(`ORDER ${this.orderIndex + 1}/10 • CLAMP LV.${this.clampLevel}`);
          this.drawTrackGrid();
          this.renderShopOverlay(baseReward, c13Bonus);
        });
      }
      items.push(buyBg, buyTxt, buyHit);
    }

    // Next Order primary button
    const nextW = compact ? 210 : 240;
    const nextH = compact ? 44 : 52;
    const nextY = cy + cardH / 2 - (compact ? 36 : 44);
    const nextBg = this.add.graphics();
    nextBg.fillStyle(0x059669, 1);
    nextBg.fillRoundedRect(cx - nextW / 2, nextY - nextH / 2, nextW, nextH, 10);
    nextBg.lineStyle(2, 0x6ee7b7, 1);
    nextBg.strokeRoundedRect(cx - nextW / 2, nextY - nextH / 2, nextW, nextH, 10);
    const nextTxt = this.add
      .text(cx, nextY, 'NEXT FUEL ORDER →', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? '16px' : '19px',
        color: '#ffffff',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    const nextHit = this.add
      .rectangle(cx, nextY, nextW, nextH, 0x000000, 0)
      .setInteractive({ useHandCursor: true });
    nextHit.on('pointerdown', () => {
      labAudio.playSnapClick(this.clampLevel);
      this.loadOrder(this.orderIndex + 1);
    });

    items.push(nextBg, nextTxt, nextHit);
    this.shopOverlay.add(items);
  }

  private persistProgress(): void {
    saveProgress({
      bestScore: this.bestScore,
      highestOrder: this.highestOrder,
      clampLevel: this.clampLevel,
      muted: labAudio.isMuted(),
    });
  }

  private syncGlobalState(): void {
    updateGlobalGameState({
      screen: this.shopOpen ? 'shop' : 'playing',
      score: this.score,
      credits: this.credits,
      lives: 3,
      orderIndex: this.orderIndex,
      orderTitle: this.currentOrder.title,
      clampLevel: this.clampLevel,
      molecule: this.analysis,
      player: {
        tool: this.tool,
        selectedIsotope: this.selectedIsotope,
        carbonCount: this.nodes.length,
        bondCount: this.bonds.length,
      },
    });
  }

  update(_time: number, delta: number): void {
    const dt = delta / 1000;
    this.elapsed += dt;

    // Update toast timer
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) {
        this.toastText.setVisible(false);
      } else if (this.toastTimer < 0.4) {
        this.toastText.setAlpha(this.toastTimer / 0.4);
      }
    }

    // Update scarcity replenish countdown
    if (this.scarcity.active && !this.shopOpen && !this.approving) {
      this.scarcity.timeLeft -= dt;
      if (this.scarcity.timeLeft <= 0) {
        this.scarcity.active = false;
        this.refreshScarcityBanner();
        this.refreshToolButtons();
        this.showToast('Isotope supply replenished!');
      } else {
        this.refreshScarcityBanner();
      }
    }

    // Keep snap-scale animation synced
    this.refreshVisuals();

    // Animate green electric sparks rippling across every valid C-C bond!
    this.sparkGfx.clear();
    if (this.bonds.length > 0 && !this.shopOpen) {
      const speed = this.orderMatched ? 1.85 : 1.05;
      for (let i = 0; i < this.bonds.length; i++) {
        const b = this.bonds[i];
        const na = this.nodes.find((n) => n.id === b.a);
        const nb = this.nodes.find((n) => n.id === b.b);
        if (!na || !nb) continue;
        const pa = this.gridToWorld(na.col, na.row);
        const pb = this.gridToWorld(nb.col, nb.row);

        const t = (this.elapsed * speed + i * 0.31) % 1;
        const sx = Phaser.Math.Linear(pa.x, pb.x, t);
        const sy = Phaser.Math.Linear(pa.y, pb.y, t);

        // Electric green outer glow + crisp white core
        this.sparkGfx.fillStyle(0x10b981, 0.45);
        this.sparkGfx.fillCircle(sx, sy, this.orderMatched ? 9 : 6.5);
        this.sparkGfx.fillStyle(0x34d399, 0.95);
        this.sparkGfx.fillCircle(sx, sy, this.orderMatched ? 5.5 : 4);
        this.sparkGfx.fillStyle(0xffffff, 1);
        this.sparkGfx.fillCircle(sx, sy, 2);

        // Subtle jagged electric arc along double/triple or matched bonds
        if (b.order >= 2 || this.orderMatched) {
          const midX = (pa.x + pb.x) / 2 + Math.sin(this.elapsed * 22 + i * 3) * 3.5;
          const midY = (pa.y + pb.y) / 2 + Math.cos(this.elapsed * 20 + i * 2) * 3.5;
          this.sparkGfx.lineStyle(1.5, 0x6ee7b7, 0.75);
          this.sparkGfx.lineBetween(pa.x, pa.y, midX, midY);
          this.sparkGfx.lineBetween(midX, midY, pb.x, pb.y);
        }
      }
    }

    // Subtle pulse on Approve CTA when order is matched
    if (this.orderMatched && !this.approving && !this.shopOpen) {
      const pulse = 1 + Math.sin(this.elapsed * 6) * 0.035;
      this.approveBtnContainer.setScale(pulse);
    } else {
      this.approveBtnContainer.setScale(1);
    }
  }
}
