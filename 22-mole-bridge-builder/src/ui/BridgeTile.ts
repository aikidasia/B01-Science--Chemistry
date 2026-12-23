import Phaser from 'phaser';
import { getEffectiveTerms, UNIT_COLORS } from '../data/levels';
import { ChemUnit, QuantityTerm, TileSpec } from '../types';

export interface BridgeTileCallbacks {
  onClick: (tile: BridgeTile) => void;
  onFlip: (tile: BridgeTile) => void;
  onRemove: (tile: BridgeTile) => void;
  onDragStart: (tile: BridgeTile) => void;
  onDragMove: (tile: BridgeTile, x: number, y: number) => void;
  onDragEnd: (tile: BridgeTile, x: number, y: number) => void;
}

export const TILE_LOGICAL_W = 248;
export const TILE_LOGICAL_H = 128;

export class BridgeTile {
  public readonly spec: TileSpec;
  public readonly container: Phaser.GameObjects.Container;
  public flipped: boolean;
  public slotIndex: number | null = null;
  public trayIndex: number;
  public homeX = 0;
  public homeY = 0;

  private scene: Phaser.Scene;
  private frameSprite: Phaser.GameObjects.Image;
  private innerGroup: Phaser.GameObjects.Container;
  private highlightGfx: Phaser.GameObjects.Graphics;
  private numBg: Phaser.GameObjects.Graphics;
  private numValText: Phaser.GameObjects.Text;
  private numUnitBg: Phaser.GameObjects.Graphics;
  private numUnitText: Phaser.GameObjects.Text;
  private divBar: Phaser.GameObjects.Rectangle;
  private denBg: Phaser.GameObjects.Graphics;
  private denValText: Phaser.GameObjects.Text;
  private denUnitBg: Phaser.GameObjects.Graphics;
  private denUnitText: Phaser.GameObjects.Text;
  private slashGfx: Phaser.GameObjects.Graphics;

  private flipBtn: Phaser.GameObjects.Container;
  private removeBtn: Phaser.GameObjects.Container;
  private isDragging = false;
  private dragMoved = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private callbacks: BridgeTileCallbacks;

  constructor(
    scene: Phaser.Scene,
    spec: TileSpec,
    trayIndex: number,
    callbacks: BridgeTileCallbacks
  ) {
    this.scene = scene;
    this.spec = spec;
    this.trayIndex = trayIndex;
    this.flipped = Boolean(spec.startFlipped);
    this.callbacks = callbacks;

    this.container = scene.add.container(0, 0);
    this.container.setSize(TILE_LOGICAL_W, TILE_LOGICAL_H);
    this.container.setDepth(20);

    // Highlight ring behind/around tile
    this.highlightGfx = scene.add.graphics();
    this.container.add(this.highlightGfx);

    // Raster bridge tile frame (opaque body is 288x147 centered at (256, 177.5) in 512x256)
    this.frameSprite = scene.add.image(0, 0, 'bridge_tile');
    this.frameSprite.setOrigin(0.5, 177.5 / 256);
    const frameScale = TILE_LOGICAL_W / 288;
    this.frameSprite.setScale(frameScale);
    this.container.add(this.frameSprite);

    // Inner content container (flips cleanly on scaleY)
    this.innerGroup = scene.add.container(-10, 4);
    this.container.add(this.innerGroup);

    // Numerator row (y = -24)
    this.numBg = scene.add.graphics();
    this.numValText = scene.add
      .text(0, -24, '', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#f8fafc',
      })
      .setOrigin(0.5);
    this.numUnitBg = scene.add.graphics();
    this.numUnitText = scene.add
      .text(0, -24, '', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    // Fraction bar
    this.divBar = scene.add.rectangle(0, 0, 174, 3, 0x38bdf8, 0.92).setOrigin(0.5);

    // Denominator row (y = +24)
    this.denBg = scene.add.graphics();
    this.denValText = scene.add
      .text(0, 24, '', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#f8fafc',
      })
      .setOrigin(0.5);
    this.denUnitBg = scene.add.graphics();
    this.denUnitText = scene.add
      .text(0, 24, '', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    // Slash overlay for unit cancellation
    this.slashGfx = scene.add.graphics();

    this.innerGroup.add([
      this.numBg,
      this.numValText,
      this.numUnitBg,
      this.numUnitText,
      this.divBar,
      this.denBg,
      this.denValText,
      this.denUnitBg,
      this.denUnitText,
      this.slashGfx,
    ]);

    // Dedicated Flip button on right edge of tile
    this.flipBtn = this.createIconButton(92, 8, 30, 34, '⇅', 0x0e7490, 0x67e8f9, () => {
      this.callbacks.onFlip(this);
    });
    this.container.add(this.flipBtn);

    // Remove button at top-right (visible only when placed in a slot)
    this.removeBtn = this.createIconButton(106, -42, 24, 24, '×', 0x991b1b, 0xfca5a5, () => {
      this.callbacks.onRemove(this);
    });
    this.removeBtn.setVisible(false);
    this.container.add(this.removeBtn);

    this.refreshVisuals();
    this.setupInteraction();
  }

  private createIconButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    fillColor: number,
    strokeColor: number,
    onPress: () => void
  ): Phaser.GameObjects.Container {
    const c = this.scene.add.container(x, y);
    const bg = this.scene.add.graphics();
    bg.fillStyle(fillColor, 0.96);
    bg.lineStyle(2, strokeColor, 0.95);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);

    const txt = this.scene.add
      .text(0, -1, label, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: label === '×' ? '18px' : '19px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    c.add([bg, txt]);
    c.setSize(Math.max(48, w + 18), Math.max(48, h + 18));
    c.setInteractive({ useHandCursor: true });
    c.on('pointerdown', (pointer: Phaser.Input.Pointer, _lx: number, _ly: number, event: Phaser.Types.Input.EventData) => {
      event.stopPropagation();
      void pointer;
      onPress();
    });
    return c;
  }

  private setupInteraction(): void {
    this.container.setInteractive({ useHandCursor: true, draggable: true });

    this.container.on('pointerover', () => {
      this.setHighlight('hover');
    });

    this.container.on('pointerout', () => {
      if (!this.isDragging) {
        this.setHighlight('none');
      }
    });

    this.container.on('dragstart', (pointer: Phaser.Input.Pointer) => {
      this.isDragging = true;
      this.dragMoved = false;
      this.dragStartX = pointer.x;
      this.dragStartY = pointer.y;
      this.container.setDepth(50);
      this.callbacks.onDragStart(this);
    });

    this.container.on('drag', (pointer: Phaser.Input.Pointer, dragX: number, dragY: number) => {
      const dist = Phaser.Math.Distance.Between(this.dragStartX, this.dragStartY, pointer.x, pointer.y);
      if (dist > 10) {
        this.dragMoved = true;
      }
      if (this.dragMoved) {
        this.container.setPosition(dragX, dragY);
        this.callbacks.onDragMove(this, dragX, dragY);
      }
    });

    this.container.on('dragend', (pointer: Phaser.Input.Pointer) => {
      this.isDragging = false;
      this.container.setDepth(this.slotIndex !== null ? 15 : 20);
      if (!this.dragMoved) {
        this.callbacks.onClick(this);
      } else {
        this.callbacks.onDragEnd(this, this.container.x, this.container.y);
      }
      void pointer;
    });
  }

  public getTerms(): { num: QuantityTerm; den: QuantityTerm } {
    return getEffectiveTerms(this.spec, this.flipped);
  }

  public flipAnimated(): void {
    this.flipped = !this.flipped;
    this.scene.tweens.killTweensOf(this.innerGroup);
    this.scene.tweens.add({
      targets: this.innerGroup,
      scaleY: 0.08,
      duration: 85,
      ease: 'Quad.easeIn',
      onComplete: () => {
        this.refreshVisuals();
        this.scene.tweens.add({
          targets: this.innerGroup,
          scaleY: 1,
          duration: 105,
          ease: 'Back.easeOut',
        });
      },
    });
  }

  public refreshVisuals(): void {
    const { num, den } = this.getTerms();
    this.renderRow(num, -24, this.numBg, this.numValText, this.numUnitBg, this.numUnitText);
    this.renderRow(den, 24, this.denBg, this.denValText, this.denUnitBg, this.denUnitText);
    this.removeBtn.setVisible(this.slotIndex !== null);
  }

  private renderRow(
    term: QuantityTerm,
    y: number,
    rowBg: Phaser.GameObjects.Graphics,
    valText: Phaser.GameObjects.Text,
    unitBg: Phaser.GameObjects.Graphics,
    unitText: Phaser.GameObjects.Text
  ): void {
    rowBg.clear();
    unitBg.clear();

    const style = UNIT_COLORS[term.unit];
    const isLong = term.displayValue.length > 6;
    valText.setFontSize(isLong ? '14px' : '18px');
    valText.setText(term.displayValue);

    const unitLabel = term.unit === 'particles' ? 'part.' : term.unit;
    unitText.setText(unitLabel);
    unitText.setColor(style.text);

    const valW = valText.width;
    const pillW = Math.max(38, unitText.width + 16);
    const pillH = 24;
    const gap = 8;
    const totalW = valW + gap + pillW;
    const leftX = -totalW / 2;

    valText.setPosition(leftX + valW / 2, y);

    const pillCx = leftX + valW + gap + pillW / 2;
    unitBg.fillStyle(style.fill, 1);
    unitBg.lineStyle(1.5, style.border, 0.95);
    unitBg.fillRoundedRect(pillCx - pillW / 2, y - pillH / 2, pillW, pillH, 7);
    unitBg.strokeRoundedRect(pillCx - pillW / 2, y - pillH / 2, pillW, pillH, 7);
    unitText.setPosition(pillCx, y);
  }

  public setHighlight(mode: 'none' | 'hover' | 'selected' | 'match' | 'error'): void {
    this.highlightGfx.clear();
    if (mode === 'none') return;
    const colors: Record<string, number> = {
      hover: 0x38bdf8,
      selected: 0x22d3ee,
      match: 0x34d399,
      error: 0xf43f5e,
    };
    const col = colors[mode] ?? 0x38bdf8;
    this.highlightGfx.lineStyle(mode === 'hover' ? 3 : 4, col, 0.95);
    this.highlightGfx.strokeRoundedRect(
      -TILE_LOGICAL_W / 2 - 4,
      -TILE_LOGICAL_H / 2 - 2,
      TILE_LOGICAL_W + 8,
      TILE_LOGICAL_H + 4,
      12
    );
  }

  public showCancelSlash(unit: ChemUnit): void {
    void unit;
    this.slashGfx.clear();
    this.slashGfx.lineStyle(4, 0x4ade80, 1);
    const px = this.denUnitText.x;
    const py = this.denUnitText.y;
    const halfW = Math.max(22, this.denUnitText.width / 2 + 8);
    this.slashGfx.beginPath();
    this.slashGfx.moveTo(px - halfW, py + 12);
    this.slashGfx.lineTo(px + halfW, py - 12);
    this.slashGfx.strokePath();
    this.setHighlight('match');
  }

  public clearCancelSlash(): void {
    this.slashGfx.clear();
    this.setHighlight('none');
  }

  public setPlacedState(slotIndex: number | null): void {
    this.slotIndex = slotIndex;
    this.removeBtn.setVisible(slotIndex !== null);
    this.container.setDepth(slotIndex !== null ? 15 : 20);
  }

  public destroy(): void {
    this.container.destroy();
  }
}
