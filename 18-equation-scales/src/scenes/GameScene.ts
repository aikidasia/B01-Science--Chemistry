import Phaser from 'phaser';
import {
  BRASS_PINS,
  ELEMENTS,
  REACTIONS,
  evaluateEquation,
  formatFormula,
} from '../chemistry';
import {
  BalanceEvaluation,
  ElementSymbol,
  MoleculeDef,
  ReactionDef,
  SaveData,
} from '../types';
import { DEFAULT_SAVE, registerAutoSave, saveGameData } from '../platform';
import { audio } from '../audio';
import { updateWindowGameState } from '../main';

interface DialWidget {
  side: 'reactant' | 'product';
  index: number;
  container: Phaser.GameObjects.Container;
  wheel: Phaser.GameObjects.Image;
  coeffText: Phaser.GameObjects.Text;
  formulaText: Phaser.GameObjects.Text;
  minusBtn: Phaser.GameObjects.Container;
  plusBtn: Phaser.GameObjects.Container;
  highlightRing: Phaser.GameObjects.Graphics;
  dragStartY: number | null;
  dragAccum: number;
}

interface FloatingAtom {
  sprite: Phaser.GameObjects.Image;
  baseX: number;
  baseY: number;
  phase: number;
  amp: number;
}

interface CatalystEntity {
  container: Phaser.GameObjects.Container;
  ringGfx: Phaser.GameObjects.Graphics;
  life: number;
  maxLife: number;
  startX: number;
  endX: number;
  baseY: number;
  bobPhase: number;
}

export class GameScene extends Phaser.Scene {
  // Persistent & run state
  private saveData: SaveData = { ...DEFAULT_SAVE, unlockedPins: [] };
  private unsubscribeAutoSave: (() => void) | null = null;
  private reactionIndex = 0;
  private cycleCount = 0;
  private score = 0;
  private streak = 0;
  private reactantCoeffs: number[] = [];
  private productCoeffs: number[] = [];
  private selectedDialIdx = 0;
  private evalResult: BalanceEvaluation | null = null;

  // Phase flags
  private isIgniting = false;
  private isCompleteModalOpen = false;
  private balancedHoldTimer = 0;
  private hadSettledSound = false;
  private elapsedTime = 0;

  // Catalyst boost
  private catalystTimer = 0;
  private catalystSpawnCooldown = 10;
  private activeCatalyst: CatalystEntity | null = null;

  // Scale physics
  private beamAngle = 0;
  private beamAngVel = 0;
  private glowIntensity = 0;
  private genCharge = 0;

  // Layout anchors (recomputed in layoutScene)
  private viewW = 1280;
  private viewH = 720;
  private fulcrumX = 640;
  private fulcrumY = 340;
  private armHalfLen = 200;
  private panScale = 0.68;
  private uiScale = 1;
  private compactMode = false;

  // Visual layers
  private bgImage?: Phaser.GameObjects.Image;
  private operator?: Phaser.GameObjects.Image;
  private apronPinsContainer?: Phaser.GameObjects.Container;
  private generator?: Phaser.GameObjects.Image;
  private genGlow?: Phaser.GameObjects.Image;
  private genArcGfx?: Phaser.GameObjects.Graphics;

  private beamGfx?: Phaser.GameObjects.Graphics;
  private pedestal?: Phaser.GameObjects.Image;
  private needleGfx?: Phaser.GameObjects.Graphics;

  private leftPanContainer?: Phaser.GameObjects.Container;
  private leftAtomsContainer?: Phaser.GameObjects.Container;
  private leftGlow?: Phaser.GameObjects.Image;
  private leftTagText?: Phaser.GameObjects.Text;
  private leftAtoms: FloatingAtom[] = [];

  private rightPanContainer?: Phaser.GameObjects.Container;
  private rightAtomsContainer?: Phaser.GameObjects.Container;
  private rightGlow?: Phaser.GameObjects.Image;
  private rightTagText?: Phaser.GameObjects.Text;
  private rightAtoms: FloatingAtom[] = [];

  private fxLayer?: Phaser.GameObjects.Container;

  // HUD & Console
  private topHudContainer?: Phaser.GameObjects.Container;
  private reactionBadgeText?: Phaser.GameObjects.Text;
  private scoreText?: Phaser.GameObjects.Text;
  private streakText?: Phaser.GameObjects.Text;
  private muteBtnText?: Phaser.GameObjects.Text;
  private hudPinTrayBg?: Phaser.GameObjects.Graphics;
  private hudPinIcons: Phaser.GameObjects.Image[] = [];

  private ledgerContainer?: Phaser.GameObjects.Container;
  private catalystBanner?: Phaser.GameObjects.Container;
  private catalystBarFill?: Phaser.GameObjects.Rectangle;
  private catalystLabel?: Phaser.GameObjects.Text;

  private statusBannerBg?: Phaser.GameObjects.Graphics;
  private statusBannerText?: Phaser.GameObjects.Text;

  private consoleContainer?: Phaser.GameObjects.Container;
  private consoleBg?: Phaser.GameObjects.Graphics;
  private dialWidgets: DialWidget[] = [];
  private consoleStaticItems: Phaser.GameObjects.GameObject[] = [];
  private igniteBtn?: Phaser.GameObjects.Container;
  private igniteBg?: Phaser.GameObjects.Graphics;
  private igniteLabel?: Phaser.GameObjects.Text;

  private modalContainer?: Phaser.GameObjects.Container;

  constructor() {
    super({ key: 'GameScene' });
  }

  public init(): void {
    this.reactionIndex = 0;
    this.cycleCount = 0;
    this.score = 0;
    this.streak = 0;
    this.isIgniting = false;
    this.isCompleteModalOpen = false;
    this.balancedHoldTimer = 0;
    this.hadSettledSound = false;
    this.elapsedTime = 0;
    this.catalystTimer = 0;
    this.catalystSpawnCooldown = 9.5;
    this.activeCatalyst = null;
    this.beamAngle = 0;
    this.beamAngVel = 0;
    this.glowIntensity = 0;
    this.genCharge = 0;
    this.selectedDialIdx = 0;
    this.dialWidgets = [];
    this.consoleStaticItems = [];
    this.leftAtoms = [];
    this.rightAtoms = [];
    this.hudPinIcons = [];
  }

  public create(): void {
    const saved = this.registry.get('saveData') as SaveData | undefined;
    this.saveData = saved
      ? { ...DEFAULT_SAVE, ...saved, unlockedPins: [...saved.unlockedPins] }
      : { ...DEFAULT_SAVE, unlockedPins: [] };

    audio.setMuted(this.saveData.muted, this);

    // Background
    this.bgImage = this.add.image(0, 0, 'lab_bg').setOrigin(0.5);

    // Subtle dark gradient backdrop tint for readability
    const backdropTint = this.add
      .rectangle(0, 0, 2000, 1400, 0x0f0b08, 0.22)
      .setOrigin(0.5)
      .setName('backdropTint');

    // Operator (left) + apron pin container
    this.operator = this.add.image(0, 0, 'operator').setOrigin(0.5, 1);
    this.apronPinsContainer = this.add.container(0, 0);

    // Generator (right) + glow + electric arcs
    this.genGlow = this.add
      .image(0, 0, 'fx_glow')
      .setOrigin(0.5)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0.25);
    this.generator = this.add.image(0, 0, 'generator').setOrigin(0.5, 1);
    this.genArcGfx = this.add.graphics();

    // Scale assembly
    this.beamGfx = this.add.graphics();
    this.pedestal = this.add.image(0, 0, 'scale_pedestal').setOrigin(0.5, 1);
    this.needleGfx = this.add.graphics();

    this.leftPanContainer = this.createChamberPan('REACTANTS', 'left');
    this.rightPanContainer = this.createChamberPan('PRODUCTS', 'right');

    // VFX layer (steam puffs, golden sparks, floating catalyst)
    this.fxLayer = this.add.container(0, 0);

    // HUD layers
    this.createTopHud();
    this.ledgerContainer = this.add.container(0, 0);
    this.createCatalystBanner();

    this.statusBannerBg = this.add.graphics();
    this.statusBannerText = this.add
      .text(0, 0, '', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        color: '#f5e6c8',
        align: 'center',
      })
      .setOrigin(0.5);

    // Bottom Equation Console
    this.consoleContainer = this.add.container(0, 0);
    this.consoleBg = this.add.graphics();
    this.consoleContainer.add(this.consoleBg);

    // Keyboard shortcuts
    this.bindKeyboard();

    // First-gesture audio unlock safety
    this.input.once('pointerdown', () => {
      audio.unlockAndStartBgm(this);
    });

    // Auto-save lifecycle
    this.unsubscribeAutoSave = registerAutoSave(() => this.buildSaveSnapshot());

    // Load first reaction & layout
    this.loadReaction(0);
    this.refreshApronPins();
    this.layoutScene(this.scale.width, this.scale.height);

    // Resize listener with clean teardown
    const onResize = (gameSize: Phaser.Structs.Size) => {
      backdropTint.setPosition(gameSize.width * 0.5, gameSize.height * 0.5);
      backdropTint.setSize(gameSize.width, gameSize.height);
      this.layoutScene(gameSize.width, gameSize.height);
    };
    backdropTint.setPosition(this.scale.width * 0.5, this.scale.height * 0.5);
    backdropTint.setSize(this.scale.width, this.scale.height);

    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
        this.unsubscribeAutoSave = null;
      }
    });
  }

  private createChamberPan(
    label: string,
    side: 'left' | 'right'
  ): Phaser.GameObjects.Container {
    const c = this.add.container(0, 0);
    const panBack = this.add.image(0, 0, 'scale_pan_back').setOrigin(0.5, 0.56);
    const glow = this.add
      .image(0, -34, 'fx_glow')
      .setOrigin(0.5)
      .setScale(2.05, 1.55)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0);

    const atomsCont = this.add.container(0, -28);
    const domeFront = this.add.image(0, 0, 'scale_dome_front').setOrigin(0.5, 0.56);

    const tagText = this.add
      .text(0, 62, label, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '18px',
        color: '#fce29f',
        stroke: '#1c120a',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    c.add([panBack, glow, atomsCont, domeFront, tagText]);

    if (side === 'left') {
      this.leftGlow = glow;
      this.leftAtomsContainer = atomsCont;
      this.leftTagText = tagText;
    } else {
      this.rightGlow = glow;
      this.rightAtomsContainer = atomsCont;
      this.rightTagText = tagText;
    }

    return c;
  }

  private createTopHud(): void {
    this.topHudContainer = this.add.container(0, 0);

    // Left reaction plaque
    this.reactionBadgeText = this.add
      .text(0, 0, '', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '17px',
        color: '#fce8be',
        backgroundColor: 'rgba(24, 17, 13, 0.86)',
        padding: { x: 14, y: 7 },
      })
      .setOrigin(0, 0.5);

    // Right stats & pins
    this.scoreText = this.add
      .text(0, 0, 'SCORE: 0', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '16px',
        color: '#f5d799',
        backgroundColor: 'rgba(24, 17, 13, 0.86)',
        padding: { x: 12, y: 7 },
      })
      .setOrigin(1, 0.5);

    this.streakText = this.add
      .text(0, 0, 'STREAK: 0', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '16px',
        color: '#fbbf24',
        backgroundColor: 'rgba(24, 17, 13, 0.86)',
        padding: { x: 12, y: 7 },
      })
      .setOrigin(1, 0.5);

    this.hudPinTrayBg = this.add.graphics();
    this.hudPinIcons = [];
    for (let i = 0; i < BRASS_PINS.length; i++) {
      const pinImg = this.add.image(0, 0, 'brass_pin').setOrigin(0.5).setScale(0.14);
      this.hudPinIcons.push(pinImg);
    }

    // Mute toggle button
    this.muteBtnText = this.add
      .text(0, 0, this.saveData.muted ? 'MUTED' : 'SFX ON', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        color: '#fce8be',
        backgroundColor: 'rgba(42, 30, 20, 0.92)',
        padding: { x: 11, y: 7 },
      })
      .setOrigin(1, 0.5)
      .setInteractive({ useHandCursor: true });

    this.muteBtnText.on('pointerdown', () => {
      const next = !audio.isMuted();
      audio.setMuted(next, this);
      this.saveData.muted = next;
      if (!next) {
        audio.unlockAndStartBgm(this);
        audio.play(this, 'ui_click', 0.5);
      }
      this.muteBtnText?.setText(next ? 'MUTED' : 'SFX ON');
      saveGameData(this.buildSaveSnapshot());
    });

    this.topHudContainer.add([
      this.reactionBadgeText,
      this.scoreText,
      this.streakText,
      this.hudPinTrayBg,
      ...this.hudPinIcons,
      this.muteBtnText,
    ]);
  }

  private createCatalystBanner(): void {
    this.catalystBanner = this.add.container(0, 0).setVisible(false);
    const bg = this.add.graphics();
    bg.fillStyle(0x0b2e26, 0.92);
    bg.fillRoundedRect(-130, -16, 260, 32, 10);
    bg.lineStyle(2, 0x34d399, 1);
    bg.strokeRoundedRect(-130, -16, 260, 32, 10);

    const barBg = this.add.rectangle(0, 10, 232, 5, 0x064e3b).setOrigin(0.5);
    this.catalystBarFill = this.add.rectangle(-116, 10, 232, 5, 0x34d399).setOrigin(0, 0.5);
    this.catalystLabel = this.add
      .text(0, -3, 'CATALYST BOOST 2×  12.0s', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        color: '#a7f3d0',
      })
      .setOrigin(0.5);

    this.catalystBanner.add([bg, barBg, this.catalystBarFill, this.catalystLabel]);
  }

  private bindKeyboard(): void {
    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      if (this.isCompleteModalOpen || this.isIgniting) return;
      audio.unlockAndStartBgm(this);

      const totalDials = this.dialWidgets.length;
      if (totalDials === 0) return;

      if (ev.key >= '1' && ev.key <= '6') {
        const idx = parseInt(ev.key, 10) - 1;
        if (idx < totalDials) {
          this.selectedDialIdx = idx;
          this.refreshDialHighlights();
        }
      } else if (ev.key === 'ArrowLeft') {
        this.selectedDialIdx = (this.selectedDialIdx - 1 + totalDials) % totalDials;
        this.refreshDialHighlights();
      } else if (ev.key === 'ArrowRight') {
        this.selectedDialIdx = (this.selectedDialIdx + 1) % totalDials;
        this.refreshDialHighlights();
      } else if (ev.key === 'ArrowUp' || ev.key === '+' || ev.key === '=') {
        const w = this.dialWidgets[this.selectedDialIdx];
        if (w) this.adjustCoeff(w.side, w.index, 1);
      } else if (ev.key === 'ArrowDown' || ev.key === '-' || ev.key === '_') {
        const w = this.dialWidgets[this.selectedDialIdx];
        if (w) this.adjustCoeff(w.side, w.index, -1);
      } else if (ev.key === ' ' || ev.key === 'Enter') {
        this.handleIgnitePressed();
      }
    });
  }

  private getCurrentReaction(): ReactionDef {
    return REACTIONS[this.reactionIndex % REACTIONS.length];
  }

  private loadReaction(index: number): void {
    this.reactionIndex = index % REACTIONS.length;
    const rxn = this.getCurrentReaction();

    this.reactantCoeffs = rxn.reactants.map((m) => m.startCoeff ?? 1);
    this.productCoeffs = rxn.products.map((m) => m.startCoeff ?? 1);
    this.selectedDialIdx = 0;
    this.isIgniting = false;
    this.balancedHoldTimer = 0;
    this.hadSettledSound = false;
    this.genCharge = 0;

    // Update top reaction badge
    const numDisplay = this.reactionIndex + 1 + this.cycleCount * REACTIONS.length;
    const totalLabel = this.cycleCount > 0 ? `MASTER #${numDisplay}` : `${this.reactionIndex + 1}/${REACTIONS.length}`;
    this.reactionBadgeText?.setText(`${totalLabel}  •  ${rxn.name.toUpperCase()}  (${rxn.category})`);

    this.rebuildEquationConsole();
    this.recomputeBalance(false);
    this.setStatusMessage('Adjust the brass coefficients (never subscripts!) until both chambers balance.', '#f0dec0');
    this.layoutConsole();
  }

  public applyCoefficientsExternal(reactants: number[], products: number[]): void {
    const rxn = this.getCurrentReaction();
    this.reactantCoeffs = rxn.reactants.map((_, i) =>
      Phaser.Math.Clamp(Math.round(reactants[i] ?? 1), 1, 9)
    );
    this.productCoeffs = rxn.products.map((_, i) =>
      Phaser.Math.Clamp(Math.round(products[i] ?? 1), 1, 9)
    );
    this.syncDialTexts();
    this.recomputeBalance(true);
  }

  private adjustCoeff(side: 'reactant' | 'product', idx: number, delta: number): void {
    if (this.isIgniting || this.isCompleteModalOpen) return;
    audio.unlockAndStartBgm(this);

    const arr = side === 'reactant' ? this.reactantCoeffs : this.productCoeffs;
    const prev = arr[idx] ?? 1;
    const next = Phaser.Math.Clamp(prev + delta, 1, 9);
    if (next === prev) return;

    arr[idx] = next;

    // Spin the physical brass dial wheel!
    const widget = this.dialWidgets.find((w) => w.side === side && w.index === idx);
    if (widget) {
      this.selectedDialIdx = this.dialWidgets.indexOf(widget);
      this.refreshDialHighlights();
      const targetAngle = widget.wheel.angle + delta * 36;
      const spinDur = this.catalystTimer > 0 ? 75 : 130;
      this.tweens.add({
        targets: widget.wheel,
        angle: targetAngle,
        duration: spinDur,
        ease: 'Back.easeOut',
      });
      this.tweens.add({
        targets: widget.coeffText,
        scaleX: 1.25,
        scaleY: 1.25,
        duration: 70,
        yoyo: true,
      });
    }

    audio.play(this, 'dial_click', 0.65, delta > 0 ? 110 : -110);
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate(10);
      } catch {
        // ignore
      }
    }

    this.syncDialTexts();
    this.recomputeBalance(true);
  }

  private syncDialTexts(): void {
    for (const w of this.dialWidgets) {
      const val =
        w.side === 'reactant'
          ? (this.reactantCoeffs[w.index] ?? 1)
          : (this.productCoeffs[w.index] ?? 1);
      w.coeffText.setText(String(val));
    }
  }

  private refreshDialHighlights(): void {
    this.dialWidgets.forEach((w, idx) => {
      w.highlightRing.clear();
      if (idx === this.selectedDialIdx) {
        w.highlightRing.lineStyle(2.5, 0xfbbf24, 0.9);
        w.highlightRing.strokeCircle(0, 14, 34);
      }
    });
  }

  private recomputeBalance(animatePop: boolean): void {
    const rxn = this.getCurrentReaction();
    const res = evaluateEquation(rxn, this.reactantCoeffs, this.productCoeffs);
    this.evalResult = res;

    // Rebuild atom clusters inside both domes
    this.rebuildChamberAtoms('left', rxn.reactants, this.reactantCoeffs, animatePop);
    this.rebuildChamberAtoms('right', rxn.products, this.productCoeffs, animatePop);

    // Rebuild per-element Atom Ledger pills
    this.rebuildAtomLedger(res);

    // Update Ignite button visuals
    this.drawIgniteButton(res.isBalanced);

    if (res.isBalanced) {
      if (!this.hadSettledSound) {
        this.hadSettledSound = true;
        audio.play(this, 'scale_settle', 0.72);
      }
      this.setStatusMessage(
        res.isReduced
          ? 'EQUILIBRIUM REACHED! Igniting reactor...'
          : 'BALANCED! (Tip: lowest ratio gives a Pure Ratio Bonus!)',
        '#fde047'
      );
    } else {
      this.hadSettledSound = false;
      this.balancedHoldTimer = 0;
    }

    this.syncWindowState();
  }

  private rebuildChamberAtoms(
    side: 'left' | 'right',
    molecules: MoleculeDef[],
    coeffs: number[],
    animatePop: boolean
  ): void {
    const container = side === 'left' ? this.leftAtomsContainer : this.rightAtomsContainer;
    if (!container) return;

    container.removeAll(true);
    const list: FloatingAtom[] = [];

    // Expand all molecule instances to place cleanly inside the dome interior
    const instances: MoleculeDef[] = [];
    molecules.forEach((m, idx) => {
      const count = coeffs[idx] ?? 1;
      for (let k = 0; k < count; k++) {
        instances.push(m);
      }
    });

    const totalMols = instances.length;
    // Arrange clusters in a neat dome-shaped grid inside [-110..110, -72..22]
    const cols = Math.min(4, Math.max(1, Math.ceil(Math.sqrt(totalMols * 1.4))));
    const rows = Math.ceil(totalMols / cols);
    const clusterScale =
      totalMols <= 3 ? 0.62 : totalMols <= 6 ? 0.5 : totalMols <= 10 ? 0.41 : 0.34;

    const usableW = 200;
    const usableH = 88;

    instances.forEach((mol, mIdx) => {
      const row = Math.floor(mIdx / cols);
      const col = mIdx % cols;
      const itemsInRow = row === rows - 1 ? totalMols - row * cols : cols;

      // Narrower width near the curved top of the dome
      const rowNorm = rows > 1 ? row / (rows - 1) : 0.6;
      const rowWidthFactor = 0.68 + 0.32 * rowNorm;
      const spacingX = itemsInRow > 1 ? (usableW * rowWidthFactor) / (itemsInRow - 1) : 0;
      const cx = itemsInRow > 1 ? -0.5 * usableW * rowWidthFactor + col * spacingX : 0;
      const cy = rows > 1 ? -54 + rowNorm * usableH : -14;

      // Collect individual atoms of this molecule (cap visual atoms per giant glucose molecule cleanly)
      const atomList: ElementSymbol[] = [];
      for (const seg of mol.segments) {
        const visualCount = seg.count > 6 ? 6 : seg.count;
        for (let a = 0; a < visualCount; a++) {
          atomList.push(seg.symbol);
        }
      }
      // Put the heaviest/central atom first so e.g. O sits at center of H2O and C at center of CH4
      atomList.sort((a, b) => ELEMENTS[b].atomicMass - ELEMENTS[a].atomicMass);

      // Arrange atoms in a tight bonded cluster around (cx, cy)
      const bondRadius = (atomList.length <= 2 ? 14 : atomList.length <= 4 ? 19 : 22) * clusterScale * 1.45;
      atomList.forEach((sym, aIdx) => {
        let ax = cx;
        let ay = cy;
        if (atomList.length === 2) {
          ax = cx + (aIdx === 0 ? -bondRadius * 0.72 : bondRadius * 0.72);
        } else if (atomList.length === 3) {
          if (aIdx === 0) {
            ax = cx;
            ay = cy + 3 * clusterScale;
          } else {
            const ang = aIdx === 1 ? -Math.PI * 0.78 : -Math.PI * 0.22;
            ax = cx + Math.cos(ang) * bondRadius;
            ay = cy + Math.sin(ang) * bondRadius;
          }
        } else if (atomList.length > 3) {
          if (aIdx === 0 && atomList.length <= 5) {
            ax = cx;
            ay = cy;
          } else {
            const ringCount = atomList.length <= 5 ? atomList.length - 1 : atomList.length;
            const ringIdx = atomList.length <= 5 ? aIdx - 1 : aIdx;
            const theta = (ringIdx / ringCount) * Math.PI * 2 - Math.PI / 2;
            ax = cx + Math.cos(theta) * bondRadius;
            ay = cy + Math.sin(theta) * bondRadius;
          }
        }

        const sp = this.add.image(ax, ay, `atom_${sym}`);
        const atomInfo = ELEMENTS[sym];
        const sizeFactor = (atomInfo.radius / 15) * clusterScale;
        sp.setScale(animatePop ? sizeFactor * 0.35 : sizeFactor);

        if (animatePop) {
          this.tweens.add({
            targets: sp,
            scaleX: sizeFactor,
            scaleY: sizeFactor,
            duration: 180,
            ease: 'Back.easeOut',
          });
        }

        container.add(sp);
        list.push({
          sprite: sp,
          baseX: ax,
          baseY: ay,
          phase: mIdx * 1.1 + aIdx * 0.65,
          amp: 2.2 + (aIdx % 3) * 0.6,
        });
      });
    });

    if (side === 'left') {
      this.leftAtoms = list;
    } else {
      this.rightAtoms = list;
    }
  }

  private rebuildAtomLedger(res: BalanceEvaluation): void {
    if (!this.ledgerContainer) return;
    this.ledgerContainer.removeAll(true);

    const pillW = this.compactMode ? 128 : 154;
    const pillH = this.compactMode ? 32 : 38;
    const gap = this.compactMode ? 8 : 12;
    const totalW = res.elements.length * pillW + Math.max(0, res.elements.length - 1) * gap;
    const startX = -totalW * 0.5 + pillW * 0.5;

    res.elements.forEach((el, idx) => {
      const px = startX + idx * (pillW + gap);
      const pill = this.add.container(px, 0);

      const bg = this.add.graphics();
      bg.fillStyle(el.balanced ? 0x163222 : 0x261c15, 0.94);
      bg.fillRoundedRect(-pillW * 0.5, -pillH * 0.5, pillW, pillH, 10);
      bg.lineStyle(2.2, el.balanced ? 0x4ade80 : 0xd99b2e, 1);
      bg.strokeRoundedRect(-pillW * 0.5, -pillH * 0.5, pillW, pillH, 10);

      const dot = this.add.image(-pillW * 0.5 + 19, 0, `atom_${el.symbol}`).setScale(this.compactMode ? 0.36 : 0.42);

      const cmpSymbol = el.balanced ? '=' : '≠';
      const statusMark = el.balanced ? ' ✓' : '';
      const countText = this.add
        .text(12, 0, `${el.symbol}: ${el.left} ${cmpSymbol} ${el.right}${statusMark}`, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: this.compactMode ? '13px' : '15px',
          color: el.balanced ? '#86efac' : '#fde68a',
        })
        .setOrigin(0.5);

      pill.add([bg, dot, countText]);
      this.ledgerContainer!.add(pill);
    });
  }

  private rebuildEquationConsole(): void {
    if (!this.consoleContainer) return;

    // Destroy previous dynamic items
    for (const w of this.dialWidgets) {
      w.container.destroy();
    }
    this.dialWidgets = [];

    for (const item of this.consoleStaticItems) {
      item.destroy();
    }
    this.consoleStaticItems = [];

    if (this.igniteBtn) {
      this.igniteBtn.destroy();
      this.igniteBtn = undefined;
    }

    const rxn = this.getCurrentReaction();

    // Create dial widgets for reactants
    rxn.reactants.forEach((mol, idx) => {
      const w = this.createDialWidget('reactant', idx, mol);
      this.dialWidgets.push(w);
      this.consoleContainer!.add(w.container);

      if (idx < rxn.reactants.length - 1) {
        const plus = this.add
          .text(0, 0, '+', {
            fontFamily: 'ChakraPetch, sans-serif',
            fontSize: '28px',
            color: '#d9a441',
          })
          .setOrigin(0.5);
        this.consoleStaticItems.push(plus);
        this.consoleContainer!.add(plus);
      }
    });

    // Reaction arrow →
    const arrow = this.add
      .text(0, 0, '→', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '36px',
        color: '#fce29f',
      })
      .setOrigin(0.5);
    this.consoleStaticItems.push(arrow);
    this.consoleContainer!.add(arrow);

    // Create dial widgets for products
    rxn.products.forEach((mol, idx) => {
      const w = this.createDialWidget('product', idx, mol);
      this.dialWidgets.push(w);
      this.consoleContainer!.add(w.container);

      if (idx < rxn.products.length - 1) {
        const plus = this.add
          .text(0, 0, '+', {
            fontFamily: 'ChakraPetch, sans-serif',
            fontSize: '28px',
            color: '#d9a441',
          })
          .setOrigin(0.5);
        this.consoleStaticItems.push(plus);
        this.consoleContainer!.add(plus);
      }
    });

    // Tactile Brass IGNITE button
    this.igniteBtn = this.add.container(0, 0);
    this.igniteBg = this.add.graphics();
    this.igniteLabel = this.add
      .text(0, 0, 'IGNITE', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '20px',
        color: '#1f1308',
      })
      .setOrigin(0.5);

    const igniteHit = this.add
      .zone(0, 0, 134, 62)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    igniteHit.on('pointerdown', () => this.handleIgnitePressed());
    this.igniteBtn.add([this.igniteBg, this.igniteLabel, igniteHit]);
    this.consoleContainer.add(this.igniteBtn);

    this.drawIgniteButton(false);
    this.refreshDialHighlights();
  }

  private createDialWidget(
    side: 'reactant' | 'product',
    index: number,
    mol: MoleculeDef
  ): DialWidget {
    const c = this.add.container(0, 0);

    // Formula label above dial (subscripts clearly locked!)
    const formulaText = this.add
      .text(0, -34, formatFormula(mol), {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '22px',
        color: '#f8ebd2',
        stroke: '#1c120a',
        strokeThickness: 3,
      })
      .setOrigin(0.5);

    // Brass dial wheel
    const wheel = this.add.image(0, 14, 'brass_dial').setOrigin(0.5).setScale(0.245);
    const highlightRing = this.add.graphics();

    // Dark center backing for crisp coefficient contrast
    const centerDisc = this.add.circle(0, 14, 19, 0x1c130c, 0.94).setStrokeStyle(2, 0xe5b962);

    const coeff =
      side === 'reactant'
        ? (this.reactantCoeffs[index] ?? 1)
        : (this.productCoeffs[index] ?? 1);
    const coeffText = this.add
      .text(0, 14, String(coeff), {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '24px',
        color: '#fde047',
      })
      .setOrigin(0.5);

    // Interactive wheel zone (tap to +1, vertical drag, mouse wheel)
    const wheelZone = this.add
      .zone(0, 14, 58, 58)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    const widget: DialWidget = {
      side,
      index,
      container: c,
      wheel,
      coeffText,
      formulaText,
      minusBtn: this.createStepButton(-50, 14, '−', () => this.adjustCoeff(side, index, -1)),
      plusBtn: this.createStepButton(50, 14, '+', () => this.adjustCoeff(side, index, 1)),
      highlightRing,
      dragStartY: null,
      dragAccum: 0,
    };

    wheelZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      widget.dragStartY = pointer.y;
      widget.dragAccum = 0;
      this.selectedDialIdx = this.dialWidgets.indexOf(widget);
      this.refreshDialHighlights();
    });

    wheelZone.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!pointer.isDown || widget.dragStartY === null) return;
      const dy = widget.dragStartY - pointer.y;
      const stepPx = 22;
      if (Math.abs(dy) >= stepPx) {
        const steps = Math.trunc(dy / stepPx);
        widget.dragStartY -= steps * stepPx;
        widget.dragAccum += Math.abs(steps);
        this.adjustCoeff(side, index, steps > 0 ? 1 : -1);
      }
    });

    wheelZone.on('pointerup', () => {
      if (widget.dragStartY !== null && widget.dragAccum === 0) {
        // Simple tap on dial increments (wrapping 9 -> 1 for quick cycling)
        const arr = side === 'reactant' ? this.reactantCoeffs : this.productCoeffs;
        const cur = arr[index] ?? 1;
        this.adjustCoeff(side, index, cur >= 9 ? -8 : 1);
      }
      widget.dragStartY = null;
      widget.dragAccum = 0;
    });

    wheelZone.on(
      'wheel',
      (_pointer: Phaser.Input.Pointer, _dx: number, deltaY: number) => {
        if (deltaY < 0) this.adjustCoeff(side, index, 1);
        else if (deltaY > 0) this.adjustCoeff(side, index, -1);
      }
    );

    c.add([
      formulaText,
      wheel,
      highlightRing,
      centerDisc,
      coeffText,
      wheelZone,
      widget.minusBtn,
      widget.plusBtn,
    ]);

    return widget;
  }

  private createStepButton(
    x: number,
    y: number,
    symbol: string,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const btn = this.add.container(x, y);
    const bg = this.add.graphics();
    const draw = (pressed: boolean) => {
      bg.clear();
      bg.fillStyle(pressed ? 0xf5b942 : 0x3b2a1b, 1);
      bg.fillRoundedRect(-20, -22, 40, 44, 10);
      bg.lineStyle(2, 0xd4a24c, 1);
      bg.strokeRoundedRect(-20, -22, 40, 44, 10);
    };
    draw(false);

    const lbl = this.add
      .text(0, -1, symbol, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '24px',
        color: '#fce8be',
      })
      .setOrigin(0.5);

    // 44x44 comfortable touch target
    const hit = this.add
      .zone(0, 0, 44, 48)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    hit.on('pointerdown', () => {
      draw(true);
      onClick();
    });
    hit.on('pointerup', () => draw(false));
    hit.on('pointerout', () => draw(false));

    btn.add([bg, lbl, hit]);
    return btn;
  }

  private drawIgniteButton(ready: boolean): void {
    if (!this.igniteBg || !this.igniteLabel) return;
    this.igniteBg.clear();
    const w = 128;
    const h = 58;
    this.igniteBg.fillStyle(ready ? 0xf5b942 : 0x4b3b2c, 1);
    this.igniteBg.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
    this.igniteBg.lineStyle(3, ready ? 0xfff3c4 : 0xa67c3c, 1);
    this.igniteBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);
    if (ready) {
      this.igniteBg.fillStyle(0xffffff, 0.22);
      this.igniteBg.fillRoundedRect(-w / 2 + 5, -h / 2 + 4, w - 10, h * 0.38, 7);
    }
    this.igniteLabel.setColor(ready ? '#1f1308' : '#e5d5bc');
    this.igniteLabel.setText(ready ? 'IGNITE!' : 'TEST');
  }

  private handleIgnitePressed(): void {
    if (this.isIgniting || this.isCompleteModalOpen || !this.evalResult) return;
    audio.unlockAndStartBgm(this);

    if (this.evalResult.isBalanced) {
      this.triggerIgnition();
    } else {
      // Relaxing, harmless steam hiss with zero penalty + friendly hint!
      audio.play(this, 'steam_hiss', 0.6);
      this.spawnSteamPuff(this.evalResult.tiltTarget <= 0 ? 'left' : 'right');
      this.setStatusMessage(this.evalResult.hint, '#fde68a');

      // Gentle wobble on scale beam
      this.beamAngVel += (this.evalResult.tiltTarget <= 0 ? -1 : 1) * 0.55;
    }
  }

  private triggerIgnition(): void {
    if (this.isIgniting || !this.evalResult) return;
    this.isIgniting = true;
    const rxn = this.getCurrentReaction();

    audio.play(this, 'ignite_chime', 0.78);
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate([20, 40, 30]);
      } catch {
        // ignore
      }
    }

    // Score & Streak calculation
    this.streak += 1;
    const basePoints = 100 * rxn.tier;
    const reducedBonus = this.evalResult.isReduced ? 50 : 0;
    const streakBonus = Math.min(200, (this.streak - 1) * 25);
    const mult = this.catalystTimer > 0 ? 2 : 1;
    const earned = (basePoints + reducedBonus + streakBonus) * mult;
    this.score += earned;

    // Update persistent records
    this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
    this.saveData.bestStreak = Math.max(this.saveData.bestStreak, this.streak);
    this.saveData.reactionsCompleted += 1;

    // Check newly unlocked brass chemist pins
    let newlyUnlockedPin: string | null = null;
    for (const pin of BRASS_PINS) {
      if (this.streak >= pin.streakRequired && !this.saveData.unlockedPins.includes(pin.id)) {
        this.saveData.unlockedPins.push(pin.id);
        newlyUnlockedPin = pin.name;
      }
    }

    saveGameData(this.buildSaveSnapshot());
    this.updateTopHudValues();
    this.refreshApronPins();

    // Celebratory message
    const bonusNote = newlyUnlockedPin
      ? `★ UNLOCKED ${newlyUnlockedPin.toUpperCase()}!  +${earned} pts`
      : `+${earned} pts${mult > 1 ? ' (2× CATALYST!)' : ''}  —  ${rxn.flavor}`;
    this.setStatusMessage(bonusNote, '#fef08a');

    if (newlyUnlockedPin) {
      this.time.delayedCall(350, () => audio.play(this, 'pin_unlock', 0.8));
    }

    // Golden energy surge particles from both domes to the lab generator
    this.spawnIgnitionGoldenSurge();

    // Happy operator hop
    if (this.operator) {
      const origY = this.operator.y;
      this.tweens.add({
        targets: this.operator,
        y: origY - 14,
        duration: 180,
        yoyo: true,
        ease: 'Quad.easeOut',
      });
    }

    // Surge generator glow
    this.genCharge = 1.0;

    this.syncWindowState();

    // Advance after warm golden beat
    const advanceDelay = this.catalystTimer > 0 ? 1250 : 1650;
    this.time.delayedCall(advanceDelay, () => {
      if (!this.scene.isActive()) return;
      if (this.reactionIndex + 1 >= REACTIONS.length && this.cycleCount === 0) {
        this.showShiftCompleteModal();
      } else {
        if (this.reactionIndex + 1 >= REACTIONS.length) {
          this.cycleCount += 1;
        }
        this.loadReaction((this.reactionIndex + 1) % REACTIONS.length);
      }
    });
  }

  private spawnSteamPuff(side: 'left' | 'right'): void {
    if (!this.fxLayer) return;
    const pan = side === 'left' ? this.leftPanContainer : this.rightPanContainer;
    if (!pan) return;

    const valveOffsets = [-155 * this.panScale, 155 * this.panScale];
    for (const vx of valveOffsets) {
      for (let i = 0; i < 6; i++) {
        const puff = this.add
          .image(pan.x + vx, pan.y + 8 * this.panScale, 'fx_steam')
          .setScale(0.28 + Math.random() * 0.22)
          .setAlpha(0.75);
        this.fxLayer.add(puff);

        const dir = vx < 0 ? -1 : 1;
        this.tweens.add({
          targets: puff,
          x: puff.x + dir * (28 + Math.random() * 44),
          y: puff.y - (26 + Math.random() * 42),
          scaleX: 1.15,
          scaleY: 1.15,
          alpha: 0,
          duration: 550 + Math.random() * 250,
          ease: 'Cubic.easeOut',
          onComplete: () => puff.destroy(),
        });
      }
    }
  }

  private spawnIgnitionGoldenSurge(): void {
    if (!this.fxLayer || !this.leftPanContainer || !this.rightPanContainer) return;
    const genX = this.generator ? this.generator.x : this.viewW * 0.88;
    const genY = this.generator ? this.generator.y - 220 * this.generator.scaleY : this.viewH * 0.5;

    const origins = [
      { x: this.leftPanContainer.x, y: this.leftPanContainer.y - 24 },
      { x: this.rightPanContainer.x, y: this.rightPanContainer.y - 24 },
    ];

    for (const orig of origins) {
      for (let i = 0; i < 12; i++) {
        const spark = this.add
          .image(
            orig.x + Phaser.Math.Between(-50, 50),
            orig.y + Phaser.Math.Between(-40, 20),
            'fx_glow'
          )
          .setScale(0.18 + Math.random() * 0.22)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setAlpha(0.95);
        this.fxLayer.add(spark);

        this.tweens.add({
          targets: spark,
          x: genX + Phaser.Math.Between(-22, 22),
          y: genY + Phaser.Math.Between(-24, 24),
          scaleX: 0.08,
          scaleY: 0.08,
          alpha: 0,
          duration: 620 + Math.random() * 380,
          delay: i * 35,
          ease: 'Cubic.easeInOut',
          onComplete: () => spark.destroy(),
        });
      }
    }
  }

  private spawnCatalystDrop(): void {
    if (this.activeCatalyst || !this.fxLayer || this.isCompleteModalOpen) return;

    const fromLeft = Math.random() < 0.5;
    const startX = fromLeft ? this.viewW * 0.2 : this.viewW * 0.8;
    const endX = fromLeft ? this.viewW * 0.78 : this.viewW * 0.22;
    const baseY = Math.max(122, this.viewH * 0.22);

    const cont = this.add.container(startX, baseY);
    const aura = this.add
      .image(0, 0, 'fx_glow')
      .setTint(0x34d399)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setScale(0.75)
      .setAlpha(0.65);

    const vial = this.add.image(0, 0, 'catalyst_vial').setScale(this.compactMode ? 0.28 : 0.34);
    const ringGfx = this.add.graphics();
    const label = this.add
      .text(0, this.compactMode ? 38 : 46, 'CATALYST 2×', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        color: '#a7f3d0',
        backgroundColor: 'rgba(6, 46, 36, 0.85)',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5);

    const hit = this.add
      .zone(0, 0, 74, 86)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    hit.on('pointerdown', () => this.collectCatalyst());

    cont.add([aura, ringGfx, vial, label, hit]);
    this.fxLayer.add(cont);

    this.activeCatalyst = {
      container: cont,
      ringGfx,
      life: 0,
      maxLife: 8.0,
      startX,
      endX,
      baseY,
      bobPhase: Math.random() * Math.PI * 2,
    };
  }

  private collectCatalyst(): void {
    if (!this.activeCatalyst) return;
    audio.unlockAndStartBgm(this);
    audio.play(this, 'catalyst_pickup', 0.75);

    const cx = this.activeCatalyst.container.x;
    const cy = this.activeCatalyst.container.y;

    // Emerald burst
    if (this.fxLayer) {
      for (let i = 0; i < 10; i++) {
        const sp = this.add
          .image(cx, cy, 'fx_glow')
          .setTint(0x34d399)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setScale(0.28);
        this.fxLayer.add(sp);
        const ang = (i / 10) * Math.PI * 2;
        this.tweens.add({
          targets: sp,
          x: cx + Math.cos(ang) * 65,
          y: cy + Math.sin(ang) * 65,
          alpha: 0,
          scaleX: 0.05,
          scaleY: 0.05,
          duration: 420,
          ease: 'Quad.easeOut',
          onComplete: () => sp.destroy(),
        });
      }
    }

    this.activeCatalyst.container.destroy();
    this.activeCatalyst = null;

    this.catalystTimer = 12.0;
    this.catalystSpawnCooldown = 16.0;
    this.setStatusMessage('CATALYST ACTIVATED! 2× Score & Turbo Scale Response!', '#6ee7b7');
    this.syncWindowState();
  }

  private showShiftCompleteModal(): void {
    this.isCompleteModalOpen = true;
    this.syncWindowState();

    const cx = this.viewW * 0.5;
    const cy = this.viewH * 0.5;

    this.modalContainer = this.add.container(cx, cy).setDepth(50);

    const scrim = this.add
      .rectangle(0, 0, this.viewW * 2, this.viewH * 2, 0x0e0a07, 0.72)
      .setInteractive();

    const cardW = Math.min(540, this.viewW - 40);
    const cardH = Math.min(340, this.viewH - 40);
    const card = this.add.graphics();
    card.fillStyle(0x1f1712, 0.98);
    card.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 18);
    card.lineStyle(4, 0xe5b962, 1);
    card.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 18);

    const heading = this.add
      .text(0, -cardH * 0.34, 'REACTOR SHIFT COMPLETE!', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: this.compactMode ? '24px' : '32px',
        color: '#fde047',
      })
      .setOrigin(0.5);

    const sub = this.add
      .text(
        0,
        -cardH * 0.14,
        'Not one atom was lost across all 16 chemical reactions!',
        {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: this.compactMode ? '14px' : '17px',
          color: '#e5d5bc',
        }
      )
      .setOrigin(0.5);

    const stats = this.add
      .text(
        0,
        cardH * 0.04,
        `FINAL SCORE: ${this.score}\nBEST STREAK: ${this.saveData.bestStreak}   •   BRASS PINS: ${this.saveData.unlockedPins.length}/${BRASS_PINS.length}`,
        {
          fontFamily: 'SpaceMono, monospace',
          fontSize: this.compactMode ? '14px' : '16px',
          color: '#f5d799',
          align: 'center',
          lineSpacing: 8,
        }
      )
      .setOrigin(0.5);

    // Continue Endless Master Mode button
    const masterBtn = this.createModalButton(-115, cardH * 0.3, 'MASTER LOOP', 0xd99b2e, () => {
      audio.play(this, 'ui_click', 0.7);
      this.modalContainer?.destroy();
      this.modalContainer = undefined;
      this.isCompleteModalOpen = false;
      this.cycleCount += 1;
      this.loadReaction(0);
    });

    // Replay Shift button
    const replayBtn = this.createModalButton(115, cardH * 0.3, 'NEW SHIFT', 0x3b2a1b, () => {
      audio.play(this, 'ui_click', 0.7);
      this.modalContainer?.destroy();
      this.modalContainer = undefined;
      this.isCompleteModalOpen = false;
      this.score = 0;
      this.streak = 0;
      this.cycleCount = 0;
      this.updateTopHudValues();
      this.loadReaction(0);
    });

    this.modalContainer.add([scrim, card, heading, sub, stats, masterBtn, replayBtn]);
  }

  private createModalButton(
    x: number,
    y: number,
    label: string,
    fillColor: number,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const w = 190;
    const h = 50;
    const bg = this.add.graphics();
    bg.fillStyle(fillColor, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
    bg.lineStyle(2.5, 0xf5d799, 1);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);

    const txt = this.add
      .text(0, 0, label, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '18px',
        color: fillColor === 0xd99b2e ? '#1f1308' : '#fce8be',
      })
      .setOrigin(0.5);

    const hit = this.add
      .zone(0, 0, w, h)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    hit.on('pointerdown', onClick);

    c.add([bg, txt, hit]);
    return c;
  }

  private refreshApronPins(): void {
    // Update top-right HUD pin tray
    BRASS_PINS.forEach((pin, idx) => {
      const icon = this.hudPinIcons[idx];
      if (!icon) return;
      const unlocked = this.saveData.unlockedPins.includes(pin.id);
      icon.setAlpha(unlocked ? 1 : 0.42);
      if (unlocked) icon.setTint(pin.tint);
      else icon.setTint(0x7c6a55);
    });

    // Pin unlocked brass medallions directly onto the operator's apron!
    if (!this.apronPinsContainer) return;
    this.apronPinsContainer.removeAll(true);
    const unlockedIds = this.saveData.unlockedPins;
    const pinPositions = [
      [-14, -12],
      [14, -12],
      [-14, 14],
      [14, 14],
    ];
    BRASS_PINS.forEach((pin, idx) => {
      if (!unlockedIds.includes(pin.id)) return;
      const [px, py] = pinPositions[idx % pinPositions.length];
      const badge = this.add
        .image(px, py, 'brass_pin')
        .setScale(0.085)
        .setTint(pin.tint);
      this.apronPinsContainer!.add(badge);
    });
  }

  private updateTopHudValues(): void {
    this.scoreText?.setText(`SCORE: ${this.score}`);
    this.streakText?.setText(`STREAK: ${this.streak}`);
  }

  private setStatusMessage(msg: string, color = '#f0dec0'): void {
    if (!this.statusBannerText || !this.statusBannerBg) return;
    this.statusBannerText.setText(msg).setColor(color);
    this.redrawStatusBannerBg();
  }

  private redrawStatusBannerBg(): void {
    if (!this.statusBannerBg || !this.statusBannerText) return;
    const b = this.statusBannerText.getBounds();
    const padX = 16;
    const padY = 6;
    const w = Math.min(this.viewW - 32, Math.max(240, b.width + padX * 2));
    const h = Math.max(28, b.height + padY * 2);
    this.statusBannerBg.clear();
    this.statusBannerBg.fillStyle(0x18110c, 0.86);
    this.statusBannerBg.fillRoundedRect(
      this.statusBannerText.x - w / 2,
      this.statusBannerText.y - h / 2,
      w,
      h,
      9
    );
    this.statusBannerBg.lineStyle(1.5, 0xb8893c, 0.85);
    this.statusBannerBg.strokeRoundedRect(
      this.statusBannerText.x - w / 2,
      this.statusBannerText.y - h / 2,
      w,
      h,
      9
    );
  }

  private layoutScene(width: number, height: number): void {
    this.viewW = width;
    this.viewH = height;
    this.compactMode = height < 460 || width < 860;
    this.uiScale = Math.min(width / 1280, height / 720, 1.15);

    const cx = width * 0.5;
    const cy = height * 0.5;

    if (this.bgImage) {
      const s = Math.max(width / this.bgImage.width, height / this.bgImage.height);
      this.bgImage.setPosition(cx, cy).setScale(s);
    }

    // Top HUD bar (safe top-left margin for host Play button on mobile/desktop)
    const hudY = this.compactMode ? 22 : 28;
    const leftSafe = this.compactMode ? 64 : 24;
    const rightSafe = width - 18;

    this.reactionBadgeText
      ?.setPosition(leftSafe, hudY)
      .setFontSize(this.compactMode ? '13px' : '16px');

    this.muteBtnText?.setPosition(rightSafe, hudY).setFontSize(this.compactMode ? '12px' : '14px');
    const muteLeft = rightSafe - (this.muteBtnText ? this.muteBtnText.width : 64) - 10;

    // Pin tray left of mute button with crisp dark brass-framed backing
    const pinStep = this.compactMode ? 24 : 30;
    const pinScale = this.compactMode ? 0.1 : 0.13;
    const trayRight = muteLeft - 2;
    const trayW = BRASS_PINS.length * pinStep + 14;
    const trayH = this.compactMode ? 28 : 34;
    const trayLeft = trayRight - trayW;

    if (this.hudPinTrayBg) {
      this.hudPinTrayBg.clear();
      this.hudPinTrayBg.fillStyle(0x18110d, 0.88);
      this.hudPinTrayBg.fillRoundedRect(trayLeft, hudY - trayH / 2, trayW, trayH, 8);
      this.hudPinTrayBg.lineStyle(1.5, 0xb8893c, 0.85);
      this.hudPinTrayBg.strokeRoundedRect(trayLeft, hudY - trayH / 2, trayW, trayH, 8);
    }

    let cursorX = trayRight - 7 - pinStep * 0.5;
    for (let i = this.hudPinIcons.length - 1; i >= 0; i--) {
      this.hudPinIcons[i].setPosition(cursorX, hudY).setScale(pinScale);
      cursorX -= pinStep;
    }

    this.streakText
      ?.setPosition(trayLeft - 8, hudY)
      .setFontSize(this.compactMode ? '13px' : '15px');
    const streakW = this.streakText ? this.streakText.width : 95;
    this.scoreText
      ?.setPosition(trayLeft - 16 - streakW, hudY)
      .setFontSize(this.compactMode ? '13px' : '15px');

    // Atom Ledger directly below top HUD
    const ledgerY = this.compactMode ? 58 : 76;
    this.ledgerContainer?.setPosition(cx, ledgerY);

    // Catalyst active bar right below ledger
    this.catalystBanner?.setPosition(cx, ledgerY + (this.compactMode ? 32 : 40));

    // Console deck height & workbench Y
    const consoleH = this.compactMode ? 96 : 124;
    const consoleY = height - consoleH * 0.5 - (this.compactMode ? 6 : 12);
    const benchTopY = consoleY - consoleH * 0.5 - (this.compactMode ? 24 : 32);

    // Status banner right above console
    if (this.statusBannerText) {
      this.statusBannerText
        .setPosition(cx, benchTopY + (this.compactMode ? 4 : 6))
        .setFontSize(this.compactMode ? '12px' : '15px');
      this.redrawStatusBannerBg();
    }

    // Reactor stage vertical zone
    const stageBottomY = benchTopY - (this.compactMode ? 8 : 14);
    const pedScale = Math.max(0.32, Math.min(0.72, (stageBottomY - ledgerY) / 480));

    if (this.pedestal) {
      this.pedestal.setPosition(cx, stageBottomY).setScale(pedScale);
    }

    // Operator (left) & Generator (right)
    const showSideProps = width >= 660;
    if (this.operator && this.apronPinsContainer) {
      this.operator.setVisible(showSideProps);
      this.apronPinsContainer.setVisible(showSideProps);
      const opScale = Math.max(0.34, pedScale * 0.96);
      const opX = Math.max(66, width * 0.1);
      this.operator.setPosition(opX, stageBottomY).setScale(opScale);
      // Apron chest area relative to operator bottom-center origin
      this.apronPinsContainer
        .setPosition(opX, stageBottomY - 220 * opScale)
        .setScale(opScale * 1.15);
    }

    if (this.generator && this.genGlow) {
      this.generator.setVisible(showSideProps);
      this.genGlow.setVisible(showSideProps);
      const genScale = Math.max(0.34, pedScale * 0.88);
      const genX = Math.min(width - 66, width * 0.9);
      this.generator.setPosition(genX, stageBottomY).setScale(genScale);
      this.genGlow.setPosition(genX, stageBottomY - 300 * genScale).setScale(genScale * 1.6);
    }

    this.fulcrumX = cx;
    this.fulcrumY = stageBottomY - 255 * pedScale;
    this.armHalfLen = Math.min(width * 0.21, 235 * Math.max(0.65, this.uiScale));
    this.panScale = Math.max(0.34, Math.min(0.72, pedScale * 0.98));

    this.leftPanContainer?.setScale(this.panScale);
    this.rightPanContainer?.setScale(this.panScale);

    // Position console container & layout its dials
    this.consoleContainer?.setPosition(cx, consoleY);
    this.layoutConsole();

    // Reposition modal if open
    this.modalContainer?.setPosition(cx, cy);

    // Rebuild ledger sizing on breakpoint switch
    if (this.evalResult) {
      this.rebuildAtomLedger(this.evalResult);
    }
    this.syncWindowState();
  }

  private layoutConsole(): void {
    if (!this.consoleBg || !this.consoleContainer) return;

    const consoleW = Math.min(this.viewW - 24, 1140);
    const consoleH = this.compactMode ? 94 : 120;

    this.consoleBg.clear();
    this.consoleBg.fillStyle(0x1b140f, 0.94);
    this.consoleBg.fillRoundedRect(-consoleW / 2, -consoleH / 2, consoleW, consoleH, 14);
    this.consoleBg.lineStyle(3, 0xc89542, 1);
    this.consoleBg.strokeRoundedRect(-consoleW / 2, -consoleH / 2, consoleW, consoleH, 14);
    this.consoleBg.lineStyle(1, 0x5c3f1a, 0.8);
    this.consoleBg.strokeRoundedRect(
      -consoleW / 2 + 6,
      -consoleH / 2 + 6,
      consoleW - 12,
      consoleH - 12,
      10
    );

    const rxn = this.getCurrentReaction();
    // Build ordered visual slots: reactant dials + '+' + '→' + product dials + '+' + Ignite btn
    const slots: Array<{ obj: Phaser.GameObjects.Container | Phaser.GameObjects.GameObject; w: number }> = [];
    let staticIdx = 0;

    const dialW = 148;
    const opW = 30;
    const arrowW = 46;
    const igniteW = 136;

    rxn.reactants.forEach((_, idx) => {
      const w = this.dialWidgets.find((d) => d.side === 'reactant' && d.index === idx);
      if (w) slots.push({ obj: w.container, w: dialW });
      if (idx < rxn.reactants.length - 1 && this.consoleStaticItems[staticIdx]) {
        slots.push({ obj: this.consoleStaticItems[staticIdx++], w: opW });
      }
    });

    if (this.consoleStaticItems[staticIdx]) {
      slots.push({ obj: this.consoleStaticItems[staticIdx++], w: arrowW });
    }

    rxn.products.forEach((_, idx) => {
      const w = this.dialWidgets.find((d) => d.side === 'product' && d.index === idx);
      if (w) slots.push({ obj: w.container, w: dialW });
      if (idx < rxn.products.length - 1 && this.consoleStaticItems[staticIdx]) {
        slots.push({ obj: this.consoleStaticItems[staticIdx++], w: opW });
      }
    });

    if (this.igniteBtn) {
      slots.push({ obj: this.igniteBtn, w: igniteW });
    }

    const totalNaturalW = slots.reduce((sum, s) => sum + s.w, 0) + (slots.length - 1) * 10;
    const maxInnerW = consoleW - 28;
    const rowScale = Math.min(1, maxInnerW / totalNaturalW, this.compactMode ? 0.78 : 1);

    let cursorX = -(totalNaturalW * rowScale) * 0.5;
    for (const s of slots) {
      const itemCenter = cursorX + (s.w * rowScale) * 0.5;
      const go = s.obj as Phaser.GameObjects.Container;
      go.setPosition(itemCenter, 0);
      go.setScale(rowScale);
      cursorX += (s.w + 10) * rowScale;
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.elapsedTime += dt;

    // 1. Physical spring-damper beam scale simulation
    const targetAngle = (this.evalResult?.tiltTarget ?? 0) * 0.22; // up to ~12.6 deg
    const turbo = this.catalystTimer > 0 ? 1.85 : 1.0;
    const stiffness = 24 * turbo;
    const damping = 5.4 * Math.sqrt(turbo);

    const acc = (targetAngle - this.beamAngle) * stiffness - this.beamAngVel * damping;
    this.beamAngVel += acc * dt;
    this.beamAngle += this.beamAngVel * dt;

    // Render riveted brass beam & central zero-gauge needle
    const dx = Math.cos(this.beamAngle) * this.armHalfLen;
    const dy = Math.sin(this.beamAngle) * this.armHalfLen;

    if (this.beamGfx) {
      this.beamGfx.clear();
      // Drop shadow / dark iron frame
      this.beamGfx.lineStyle(14, 0x2b1b0e, 1);
      this.beamGfx.lineBetween(
        this.fulcrumX - dx,
        this.fulcrumY - dy,
        this.fulcrumX + dx,
        this.fulcrumY + dy
      );
      // Brushed brass bar
      this.beamGfx.lineStyle(8, 0xdca444, 1);
      this.beamGfx.lineBetween(
        this.fulcrumX - dx,
        this.fulcrumY - dy,
        this.fulcrumX + dx,
        this.fulcrumY + dy
      );
      // Center pivot pin
      this.beamGfx.fillStyle(0xf5d799, 1);
      this.beamGfx.fillCircle(this.fulcrumX, this.fulcrumY, 9);
      this.beamGfx.lineStyle(2.5, 0x2b1b0e, 1);
      this.beamGfx.strokeCircle(this.fulcrumX, this.fulcrumY, 9);
    }

    // Zero-alignment gauge needle on top of pedestal
    if (this.needleGfx && this.pedestal) {
      this.needleGfx.clear();
      const gaugeX = this.pedestal.x;
      const gaugeY = this.pedestal.y - 367 * this.pedestal.scaleY;
      const needleLen = 30 * this.pedestal.scaleY;
      const needleAngle = -Math.PI / 2 + this.beamAngle * 2.2;
      const nx = gaugeX + Math.cos(needleAngle) * needleLen;
      const ny = gaugeY + Math.sin(needleAngle) * needleLen;

      const balanced = Boolean(this.evalResult?.isBalanced);
      this.needleGfx.lineStyle(3, balanced ? 0x4ade80 : 0xe63946, 1);
      this.needleGfx.lineBetween(gaugeX, gaugeY, nx, ny);
      this.needleGfx.fillStyle(0xf5d799, 1);
      this.needleGfx.fillCircle(gaugeX, gaugeY, 4 * this.pedestal.scaleY);
    }

    // Position suspended chamber pans upright at beam ends
    const panOffsetY = -26 * this.panScale;
    this.leftPanContainer?.setPosition(this.fulcrumX - dx, this.fulcrumY - dy + panOffsetY);
    this.rightPanContainer?.setPosition(this.fulcrumX + dx, this.fulcrumY + dy + panOffsetY);

    // 2. Gentle floating motion of atom spheres inside transparent glass domes
    for (const a of this.leftAtoms) {
      a.sprite.y = a.baseY + Math.sin(this.elapsedTime * 2.4 + a.phase) * a.amp;
    }
    for (const a of this.rightAtoms) {
      a.sprite.y = a.baseY + Math.sin(this.elapsedTime * 2.4 + a.phase) * a.amp;
    }

    // 3. Warm golden chamber glow & auto-ignition settle
    const isBalanced = Boolean(this.evalResult?.isBalanced);
    const targetGlow = this.isIgniting ? 0.95 : isBalanced ? 0.58 : 0.0;
    this.glowIntensity = Phaser.Math.Linear(this.glowIntensity, targetGlow, Math.min(1, dt * 5));

    const pulse = 0.06 * Math.sin(this.elapsedTime * 6);
    const finalGlow = Math.max(0, this.glowIntensity + (this.glowIntensity > 0.05 ? pulse : 0));
    this.leftGlow?.setAlpha(finalGlow);
    this.rightGlow?.setAlpha(finalGlow);

    // Auto-ignite once balanced and scale settles smoothly
    if (isBalanced && !this.isIgniting && !this.isCompleteModalOpen) {
      const holdTarget = this.catalystTimer > 0 ? 0.55 : 0.95;
      this.balancedHoldTimer += dt;
      if (this.balancedHoldTimer >= holdTarget) {
        this.triggerIgnition();
      }
    }

    // 4. Lab generator glow & golden plasma arcs
    this.genCharge = Math.max(0, this.genCharge - dt * 0.55);
    if (this.genGlow) {
      const baseGenAlpha = isBalanced ? 0.55 : 0.22;
      this.genGlow.setAlpha(
        Math.min(1, baseGenAlpha + this.genCharge * 0.78 + 0.08 * Math.sin(this.elapsedTime * 4))
      );
    }
    if (this.genArcGfx && this.generator) {
      this.genArcGfx.clear();
      if (this.genCharge > 0.08 && this.generator.visible) {
        const bx = this.generator.x;
        const by = this.generator.y - 300 * this.generator.scaleY;
        this.genArcGfx.lineStyle(2.5, 0xfef08a, this.genCharge);
        for (let a = 0; a < 3; a++) {
          const ang = this.elapsedTime * 7 + a * 2.1;
          const r = 28 * this.generator.scaleY;
          this.genArcGfx.lineBetween(
            bx,
            by,
            bx + Math.cos(ang) * r,
            by + Math.sin(ang) * r
          );
        }
      }
    }

    // 5. Catalyst boost timer & periodic catalyst drops
    if (this.catalystTimer > 0) {
      this.catalystTimer = Math.max(0, this.catalystTimer - dt);
      if (this.catalystBanner) {
        this.catalystBanner.setVisible(this.catalystTimer > 0);
        if (this.catalystBarFill) {
          this.catalystBarFill.width = 232 * (this.catalystTimer / 12.0);
        }
        this.catalystLabel?.setText(`CATALYST BOOST 2×  ${this.catalystTimer.toFixed(1)}s`);
      }
      if (this.catalystTimer === 0) {
        this.syncWindowState();
      }
    }

    if (!this.activeCatalyst && !this.isCompleteModalOpen && this.catalystTimer <= 0) {
      this.catalystSpawnCooldown -= dt;
      if (this.catalystSpawnCooldown <= 0) {
        this.spawnCatalystDrop();
        this.catalystSpawnCooldown = 14 + Math.random() * 5;
      }
    }

    if (this.activeCatalyst) {
      const cat = this.activeCatalyst;
      cat.life += dt;
      const t = cat.life / cat.maxLife;
      if (t >= 1) {
        cat.container.destroy();
        this.activeCatalyst = null;
      } else {
        cat.container.x = Phaser.Math.Linear(cat.startX, cat.endX, t);
        cat.container.y = cat.baseY + Math.sin(this.elapsedTime * 3.2 + cat.bobPhase) * 14;
        cat.ringGfx.clear();
        cat.ringGfx.lineStyle(3, 0x34d399, 0.9);
        cat.ringGfx.beginPath();
        cat.ringGfx.arc(
          0,
          0,
          32,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * (1 - t),
          false
        );
        cat.ringGfx.strokePath();
      }
    }
  }

  private buildSaveSnapshot(): SaveData {
    return {
      schemaVersion: 1,
      highScore: Math.max(this.saveData.highScore, this.score),
      bestStreak: Math.max(this.saveData.bestStreak, this.streak),
      reactionsCompleted: this.saveData.reactionsCompleted,
      unlockedPins: [...this.saveData.unlockedPins],
      muted: audio.isMuted(),
    };
  }

  private syncWindowState(): void {
    const rxn = this.getCurrentReaction();
    updateWindowGameState({
      screen: this.isCompleteModalOpen ? 'gameover' : 'playing',
      score: this.score,
      lives: 3,
      streak: this.streak,
      bestStreak: Math.max(this.saveData.bestStreak, this.streak),
      reactionIndex: this.reactionIndex,
      reactionName: rxn.name,
      isBalanced: Boolean(this.evalResult?.isBalanced),
      catalystActive: this.catalystTimer > 0,
      catalystRemaining: Number(this.catalystTimer.toFixed(2)),
      unlockedPins: [...this.saveData.unlockedPins],
      reactantCoeffs: [...this.reactantCoeffs],
      productCoeffs: [...this.productCoeffs],
      player: {
        x: Math.round(this.operator?.x ?? 0),
        y: Math.round(this.operator?.y ?? 0),
        pins: this.saveData.unlockedPins.length,
      },
    });
  }
}
