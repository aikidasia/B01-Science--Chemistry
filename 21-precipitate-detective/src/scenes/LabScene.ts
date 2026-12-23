import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { COMPOUND_POOL, TUBE_LABELS, mixCompounds } from '../chemistry';
import { ReactionResult, TubeState, WellState } from '../types';

interface TubeVisual {
  index: number;
  container: Phaser.GameObjects.Container;
  glowRing: Phaser.GameObjects.Arc;
  vialSprite: Phaser.GameObjects.Image;
  letterBg: Phaser.GameObjects.Arc;
  letterText: Phaser.GameObjects.Text;
  pips: Phaser.GameObjects.Arc[];
  assignedTag: Phaser.GameObjects.Text;
  hitZone: Phaser.GameObjects.Zone;
}

interface WellVisual {
  row: number;
  col: number;
  x: number;
  y: number;
  container: Phaser.GameObjects.Container;
  wellSprite: Phaser.GameObjects.Image;
  rimHighlight: Phaser.GameObjects.Arc;
  liquidDisc: Phaser.GameObjects.Arc;
  cloudSprite: Phaser.GameObjects.Image;
  badgeText: Phaser.GameObjects.Text;
  hitZone: Phaser.GameObjects.Zone;
  cloudTween?: Phaser.Tweens.Tween;
}

export class LabScene extends Phaser.Scene {
  public eventsBus!: EventEmitter;

  private bgImage!: Phaser.GameObjects.Image;
  private benchGraphics!: Phaser.GameObjects.Graphics;
  private flashOverlay!: Phaser.GameObjects.Rectangle;

  private rackBg!: Phaser.GameObjects.Graphics;
  private plateBg!: Phaser.GameObjects.Graphics;
  private headerTexts: Phaser.GameObjects.Text[] = [];
  private mirrorZones: Phaser.GameObjects.Zone[] = [];

  private tubeVisuals: TubeVisual[] = [];
  private wellVisuals: Map<string, WellVisual> = new Map();

  private pipetteContainer!: Phaser.GameObjects.Container;
  private pipetteSprite!: Phaser.GameObjects.Image;
  private pipetteDropBead!: Phaser.GameObjects.Arc;
  private pipetteTag!: Phaser.GameObjects.Text;

  private tubes: TubeState[] = [];
  private wells: Map<string, WellState> = new Map();
  private assignments: (string | null)[] = [null, null, null, null, null, null];
  private selectedTube: number | null = null;
  private isPlaying = false;
  private isAnimatingQuickMix = false;

  // Layout cache
  private benchRect = { x: 0, y: 0, w: 800, h: 600 };
  private tubePositions: { x: number; y: number }[] = [];
  private wellCellSize = 56;
  private vialSize = 64;

  // Pointer tracking for smooth pipette glide
  private pointerTarget = { x: 400, y: 300 };
  private pointerActive = false;

  constructor() {
    super({ key: 'LabScene' });
  }

  init(data?: { bus?: EventEmitter }): void {
    if (data?.bus) {
      this.eventsBus = data.bus;
    }
    this.selectedTube = null;
    this.isAnimatingQuickMix = false;
    this.pointerActive = false;
  }

  preload(): void {
    this.load.image('lab_bench', 'assets/backgrounds/lab_bench.png');
    this.load.image('test_tube_vial', 'assets/sprites/test_tube_vial.png');
    this.load.image('micropipette', 'assets/sprites/micropipette.png');
    this.load.image('spot_plate_well', 'assets/sprites/spot_plate_well.png');
    this.load.image('precipitate_cloud', 'assets/sprites/precipitate_cloud.png');
  }

  create(): void {
    // Generate crisp reusable particle dot texture once
    if (!this.textures.exists('spark_dot')) {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 1);
      g.fillCircle(8, 8, 7);
      g.generateTexture('spark_dot', 16, 16);
      g.destroy();
    }

    // Background lab bench
    this.bgImage = this.add.image(0, 0, 'lab_bench').setOrigin(0.5).setDepth(0);
    this.benchGraphics = this.add.graphics().setDepth(1);
    this.rackBg = this.add.graphics().setDepth(2);
    this.plateBg = this.add.graphics().setDepth(2);

    this.createTubeVisuals();
    this.createWellVisuals();
    this.createPipetteVisual();

    // Soft screen flash overlay for punchy reaction / solve feedback
    this.flashOverlay = this.add
      .rectangle(0, 0, this.scale.width, this.scale.height, 0x38bdf8, 0)
      .setOrigin(0, 0)
      .setDepth(50);

    // Track pointer for smooth micropipette movement
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isPlaying || this.isAnimatingQuickMix) return;
      if (pointer.x < this.benchRect.x + this.benchRect.w + 10) {
        this.pointerActive = true;
        this.pointerTarget.x = pointer.x;
        this.pointerTarget.y = pointer.y;
      }
    });

    // Keyboard shortcuts 1-6 or A-F to select tubes
    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      if (!this.isPlaying || this.isAnimatingQuickMix) return;
      const key = ev.key.toUpperCase();
      const idx =
        key >= '1' && key <= '6'
          ? Number(key) - 1
          : TUBE_LABELS.indexOf(key as (typeof TUBE_LABELS)[number]);
      if (idx >= 0 && idx < 6) {
        this.handleTubeClick(idx);
      } else if (key === 'ESCAPE') {
        this.selectTube(null);
      }
    });

    // Initial responsive layout + listener
    this.layoutBench(this.scale.width, this.scale.height);
    this.scale.on('resize', this.handleResize, this);

    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
    });

    this.eventsBus?.emit('scene:ready');
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    if (!this.scene || !this.bgImage) return;
    this.layoutBench(gameSize.width, gameSize.height);
  }

  private createTubeVisuals(): void {
    this.tubeVisuals = [];
    for (let i = 0; i < 6; i++) {
      const container = this.add.container(0, 0).setDepth(10);

      const glowRing = this.add.circle(0, 0, 38, 0x38bdf8, 0).setStrokeStyle(3, 0x38bdf8, 0);
      const vialSprite = this.add.image(0, 0, 'test_tube_vial').setOrigin(0.5);

      const letterBg = this.add
        .circle(0, 0, 14, 0x0f172a, 0.88)
        .setStrokeStyle(1.5, 0x94a3b8, 0.9);
      const letterText = this.add
        .text(0, 0, TUBE_LABELS[i], {
          fontFamily: 'Chakra Petch, sans-serif',
          fontSize: '15px',
          fontStyle: 'bold',
          color: '#f8fafc',
        })
        .setOrigin(0.5);

      const pips: Phaser.GameObjects.Arc[] = [];
      for (let p = 0; p < 5; p++) {
        const pip = this.add.circle(0, 0, 3.2, 0x38bdf8, 1);
        pips.push(pip);
      }

      const assignedTag = this.add
        .text(0, 0, '', {
          fontFamily: 'Space Mono, monospace',
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#e0f2fe',
          backgroundColor: '#0e7490',
          padding: { x: 5, y: 2 },
        })
        .setOrigin(0.5)
        .setVisible(false);

      const hitZone = this.add
        .zone(0, 0, 74, 88)
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true });

      hitZone.on('pointerdown', () => this.handleTubeClick(i));
      hitZone.on('pointerover', () => {
        if (this.isPlaying) {
          this.tweens.add({
            targets: vialSprite,
            scale: (this.vialSize / 256) * 1.07,
            duration: 90,
            ease: 'Quad.easeOut',
          });
        }
      });
      hitZone.on('pointerout', () => {
        this.tweens.add({
          targets: vialSprite,
          scale: this.vialSize / 256,
          duration: 100,
          ease: 'Quad.easeOut',
        });
      });

      container.add([glowRing, vialSprite, letterBg, letterText, ...pips, assignedTag, hitZone]);

      this.tubeVisuals.push({
        index: i,
        container,
        glowRing,
        vialSprite,
        letterBg,
        letterText,
        pips,
        assignedTag,
        hitZone,
      });
    }
  }

  private createWellVisuals(): void {
    this.wellVisuals.clear();
    for (let r = 0; r < 6; r++) {
      for (let c = r + 1; c < 6; c++) {
        const key = `${r}-${c}`;
        const container = this.add.container(0, 0).setDepth(8);

        const wellSprite = this.add
          .image(0, 0, 'spot_plate_well')
          .setOrigin(0.5)
          .setTint(0x6488a6)
          .setAlpha(0.62);

        const rimHighlight = this.add
          .circle(0, 0, 24, 0x38bdf8, 0)
          .setStrokeStyle(2.5, 0x38bdf8, 0);

        const liquidDisc = this.add.circle(0, 0, 15, 0x38bdf8, 0);

        const cloudSprite = this.add
          .image(0, 0, 'precipitate_cloud')
          .setOrigin(0.5)
          .setAlpha(0)
          .setScale(0.01);

        const badgeText = this.add
          .text(0, 0, `${TUBE_LABELS[r]}${TUBE_LABELS[c]}`, {
            fontFamily: 'Space Mono, monospace',
            fontSize: '11px',
            fontStyle: 'bold',
            color: '#94a3b8',
            stroke: '#0b131e',
            strokeThickness: 3,
          })
          .setOrigin(0.5);

        const hitZone = this.add
          .zone(0, 0, 52, 52)
          .setOrigin(0.5)
          .setInteractive({ useHandCursor: true });

        hitZone.on('pointerdown', () => this.handleWellClick(r, c));
        hitZone.on('pointerover', () => {
          if (this.isPlaying) {
            rimHighlight.setStrokeStyle(2.5, 0x38bdf8, 0.85);
          }
        });
        hitZone.on('pointerout', () => {
          this.refreshWellVisual(r, c);
        });

        container.add([wellSprite, rimHighlight, liquidDisc, cloudSprite, badgeText, hitZone]);

        this.wellVisuals.set(key, {
          row: r,
          col: c,
          x: 0,
          y: 0,
          container,
          wellSprite,
          rimHighlight,
          liquidDisc,
          cloudSprite,
          badgeText,
          hitZone,
        });
      }
    }
  }

  private createPipetteVisual(): void {
    this.pipetteContainer = this.add.container(300, 220).setDepth(35);

    // Tip is at bottom-left of the 256x256 sprite (~4%, 96%)
    this.pipetteSprite = this.add
      .image(0, 0, 'micropipette')
      .setOrigin(0.04, 0.96)
      .setScale(0.46);

    this.pipetteDropBead = this.add
      .circle(2, -2, 5, 0x38bdf8, 0)
      .setStrokeStyle(1.5, 0xe0f2fe, 0);

    this.pipetteTag = this.add
      .text(22, -24, '', {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#0b131e',
        backgroundColor: '#38bdf8',
        padding: { x: 5, y: 1 },
      })
      .setOrigin(0.5)
      .setVisible(false);

    this.pipetteContainer.add([this.pipetteSprite, this.pipetteDropBead, this.pipetteTag]);
  }

  public layoutBench(width: number, height: number): void {
    // Cover-scale background
    if (this.bgImage) {
      const bgScale = Math.max(width / 2048, height / 1024);
      this.bgImage.setPosition(width / 2, height / 2).setScale(bgScale);
    }

    if (this.flashOverlay) {
      this.flashOverlay.setSize(width, height);
    }

    const dockWidth = width <= 960 ? 296 : 368;
    const topMargin = width <= 960 ? 48 : 62;
    const bottomMargin = width <= 960 ? 44 : 62;
    const leftMargin = width <= 960 ? 12 : 20;
    const rightMargin = dockWidth + 14;

    const availW = Math.max(260, width - leftMargin - rightMargin);
    const availH = Math.max(220, height - topMargin - bottomMargin);

    this.benchRect = { x: leftMargin, y: topMargin, w: availW, h: availH };

    // Split vertical space: Top ~24% for Test Tube Rack, Bottom ~74% for 6x6 Spot Plate
    const rackH = Math.max(72, Math.min(114, availH * 0.24));
    const rackCenterY = topMargin + rackH * 0.48;
    const rackW = Math.min(availW - 12, 620);
    const rackLeft = leftMargin + (availW - rackW) / 2;

    this.vialSize = Math.max(40, Math.min(68, Math.min(rackW / 6.8, rackH * 0.68)));

    // Draw sleek brushed-aluminum test tube rack
    this.rackBg.clear();
    this.rackBg.fillStyle(0x13202e, 0.86);
    this.rackBg.fillRoundedRect(rackLeft, rackCenterY - rackH * 0.44, rackW, rackH * 0.92, 10);
    this.rackBg.lineStyle(1.5, 0x64748b, 0.5);
    this.rackBg.strokeRoundedRect(rackLeft, rackCenterY - rackH * 0.44, rackW, rackH * 0.92, 10);

    // Position 6 tubes evenly inside rack
    this.tubePositions = [];
    const tubeSpacing = rackW / 6;
    for (let i = 0; i < 6; i++) {
      const tx = rackLeft + tubeSpacing * (i + 0.5);
      const ty = rackCenterY - 4;
      this.tubePositions.push({ x: tx, y: ty });

      const tv = this.tubeVisuals[i];
      if (!tv) continue;
      tv.container.setPosition(tx, ty);
      tv.vialSprite.setScale(this.vialSize / 256);
      tv.glowRing.setRadius(this.vialSize * 0.54);
      tv.letterBg.setRadius(Math.max(10, this.vialSize * 0.22));
      tv.letterText.setFontSize(`${Math.max(11, Math.round(this.vialSize * 0.24))}px`);

      const pipY = this.vialSize * 0.56 + 4;
      const pipGap = Math.max(7, this.vialSize * 0.14);
      tv.pips.forEach((pip, idx) => {
        pip.setPosition((idx - 2) * pipGap, pipY);
        pip.setRadius(Math.max(2.3, this.vialSize * 0.048));
      });

      tv.assignedTag.setPosition(0, -this.vialSize * 0.56 - 4);
      tv.assignedTag.setFontSize(`${width <= 960 ? 9 : 11}px`);
      tv.hitZone.setSize(tubeSpacing * 0.92, rackH * 0.9);
    }

    // Compute 6x6 Glass Spot Plate below rack
    const plateTop = topMargin + rackH + (width <= 960 ? 6 : 12);
    const plateAvailH = Math.max(160, topMargin + availH - plateTop);
    const plateAvailW = availW - 12;

    const gridCols = 6.75; // 6 wells + header column
    const gridRows = 6.65; // 6 wells + header row
    this.wellCellSize = Math.max(
      28,
      Math.min(72, Math.floor(Math.min(plateAvailW / gridCols, plateAvailH / gridRows)))
    );

    const headerOffset = this.wellCellSize * 0.62;
    const plateW = headerOffset + this.wellCellSize * 6 + 18;
    const plateH = headerOffset + this.wellCellSize * 6 + 14;
    const plateLeft = leftMargin + (availW - plateW) / 2;
    const plateStartY = plateTop + (plateAvailH - plateH) / 2;

    // Clear old headers & mirror zones
    this.headerTexts.forEach((t) => t.destroy());
    this.headerTexts = [];
    this.mirrorZones.forEach((z) => z.destroy());
    this.mirrorZones = [];

    // Draw translucent borosilicate glass plate slab
    this.plateBg.clear();
    this.plateBg.fillStyle(0x101c28, 0.84);
    this.plateBg.fillRoundedRect(plateLeft, plateStartY, plateW, plateH, 12);
    this.plateBg.lineStyle(2, 0x7dd3fc, 0.32);
    this.plateBg.strokeRoundedRect(plateLeft, plateStartY, plateW, plateH, 12);

    const gridOriginX = plateLeft + headerOffset + 8;
    const gridOriginY = plateStartY + headerOffset + 6;

    // Draw etched row & column headers A–F
    const headerFontSize = `${Math.max(11, Math.round(this.wellCellSize * 0.28))}px`;
    for (let i = 0; i < 6; i++) {
      const cx = gridOriginX + (i + 0.5) * this.wellCellSize;
      const cy = gridOriginY + (i + 0.5) * this.wellCellSize;

      const colHdr = this.add
        .text(cx, plateStartY + headerOffset * 0.56, TUBE_LABELS[i], {
          fontFamily: 'Chakra Petch, sans-serif',
          fontSize: headerFontSize,
          fontStyle: 'bold',
          color: '#7dd3fc',
        })
        .setOrigin(0.5)
        .setDepth(6);

      const rowHdr = this.add
        .text(plateLeft + headerOffset * 0.56, cy, TUBE_LABELS[i], {
          fontFamily: 'Chakra Petch, sans-serif',
          fontSize: headerFontSize,
          fontStyle: 'bold',
          color: '#7dd3fc',
        })
        .setOrigin(0.5)
        .setDepth(6);

      this.headerTexts.push(colHdr, rowHdr);

      // Subtle diagonal & lower-triangle etched cells
      for (let j = 0; j < 6; j++) {
        const cellX = gridOriginX + (j + 0.5) * this.wellCellSize;
        const cellY = gridOriginY + (i + 0.5) * this.wellCellSize;
        if (i === j) {
          this.plateBg.fillStyle(0x1e293b, 0.55);
          this.plateBg.fillCircle(cellX, cellY, this.wellCellSize * 0.16);
        } else if (i > j) {
          // Subtle frosted mirror indicator — clicking forwards to canonical (j, i)
          this.plateBg.lineStyle(1, 0x475569, 0.3);
          this.plateBg.strokeCircle(cellX, cellY, this.wellCellSize * 0.24);
          const mZone = this.add
            .zone(cellX, cellY, this.wellCellSize * 0.85, this.wellCellSize * 0.85)
            .setOrigin(0.5)
            .setDepth(7)
            .setInteractive({ useHandCursor: true });
          const canonR = j;
          const canonC = i;
          mZone.on('pointerdown', () => this.handleWellClick(canonR, canonC));
          this.mirrorZones.push(mZone);
        }
      }
    }

    // Position the 15 active upper-triangle wells
    const wellSpriteScale = (this.wellCellSize * 0.9) / 256;
    const badgeFontSize = `${Math.max(9, Math.round(this.wellCellSize * 0.22))}px`;

    this.wellVisuals.forEach((wv) => {
      const wx = gridOriginX + (wv.col + 0.5) * this.wellCellSize;
      const wy = gridOriginY + (wv.row + 0.5) * this.wellCellSize;
      wv.x = wx;
      wv.y = wy;
      wv.container.setPosition(wx, wy);
      wv.wellSprite.setScale(wellSpriteScale);
      wv.rimHighlight.setRadius(this.wellCellSize * 0.43);
      wv.liquidDisc.setRadius(this.wellCellSize * 0.27);
      wv.badgeText.setFontSize(badgeFontSize);
      wv.hitZone.setSize(this.wellCellSize * 0.92, this.wellCellSize * 0.92);

      // Keep active precipitate cloud scaled properly on resize
      const state = this.wells.get(`${wv.row}-${wv.col}`);
      if (state?.result?.hasPrecipitate) {
        wv.cloudSprite.setScale((this.wellCellSize * 0.66) / 256);
      }
    });

    // Scale pipette proportionally
    if (this.pipetteSprite) {
      const pipScale = Math.max(0.28, Math.min(0.46, this.wellCellSize / 128));
      this.pipetteSprite.setScale(pipScale);
      if (!this.pointerActive) {
        this.pointerTarget.x = plateLeft + plateW * 0.82;
        this.pointerTarget.y = plateStartY + plateH * 0.78;
        this.pipetteContainer.setPosition(this.pointerTarget.x, this.pointerTarget.y);
      }
    }
  }

  public startNewCase(tubes: TubeState[]): void {
    this.tubes = tubes;
    this.wells.clear();
    for (let r = 0; r < 6; r++) {
      for (let c = r + 1; c < 6; c++) {
        this.wells.set(`${r}-${c}`, { row: r, col: c, drops: [], result: null });
      }
    }
    this.assignments = [null, null, null, null, null, null];
    this.selectedTube = null;
    this.isPlaying = true;
    this.isAnimatingQuickMix = false;

    this.refreshAllVisuals();
  }

  public setPlaying(active: boolean): void {
    this.isPlaying = active;
    if (!active) {
      this.selectTube(null);
    }
  }

  public updateAssignments(assignments: (string | null)[]): void {
    this.assignments = assignments.slice();
    this.refreshTubeVisuals();
  }

  public restockAllVials(): void {
    this.tubes.forEach((t) => {
      t.dropsRemaining = t.maxDrops;
    });
    this.refreshTubeVisuals();
    this.triggerFlash(0x38bdf8, 0.16);
  }

  public washPlate(): void {
    this.wells.forEach((w) => {
      w.drops = [];
      w.result = null;
    });
    this.wellVisuals.forEach((wv) => {
      if (wv.cloudTween) {
        wv.cloudTween.stop();
        wv.cloudTween = undefined;
      }
      wv.cloudSprite.setAlpha(0).setScale(0.01);
    });
    this.refreshAllVisuals();
    this.triggerFlash(0x7dd3fc, 0.12);
  }

  public getPipettePosition(): { x: number; y: number } {
    return {
      x: Math.round(this.pipetteContainer?.x ?? 0),
      y: Math.round(this.pipetteContainer?.y ?? 0),
    };
  }

  public getSelectedTube(): number | null {
    return this.selectedTube;
  }

  public getWellResults(): WellState[] {
    return Array.from(this.wells.values());
  }

  private selectTube(index: number | null): void {
    this.selectedTube = index;
    this.refreshTubeVisuals();

    if (index !== null && this.tubes[index]) {
      this.pipetteDropBead.setFillStyle(0x38bdf8, 0.95).setStrokeStyle(1.5, 0xe0f2fe, 0.95);
      this.pipetteTag.setText(TUBE_LABELS[index]).setVisible(true);
    } else {
      this.pipetteDropBead.setFillStyle(0x38bdf8, 0).setStrokeStyle(1.5, 0xe0f2fe, 0);
      this.pipetteTag.setVisible(false);
    }
    this.eventsBus?.emit('tube:selected', index);
  }

  private handleTubeClick(index: number): void {
    if (!this.isPlaying || this.isAnimatingQuickMix) return;
    const tube = this.tubes[index];
    if (!tube) return;

    if (tube.dropsRemaining <= 0) {
      this.eventsBus?.emit('vial:empty', index);
      this.triggerFlash(0xfb7185, 0.14);
      return;
    }

    // Move pipette smoothly to vial and animate draw
    const pos = this.tubePositions[index];
    if (pos) {
      this.pointerTarget.x = pos.x;
      this.pointerTarget.y = pos.y;
      this.tweens.add({
        targets: this.pipetteContainer,
        x: pos.x,
        y: pos.y,
        duration: 110,
        ease: 'Quad.easeOut',
      });
    }

    if (this.selectedTube === index) {
      this.selectTube(null);
      return;
    }

    this.selectTube(index);
    this.eventsBus?.emit('sfx:play', 'draw');

    // Subtle vial pulse
    const tv = this.tubeVisuals[index];
    if (tv) {
      this.tweens.add({
        targets: tv.vialSprite,
        scale: (this.vialSize / 256) * 1.12,
        yoyo: true,
        duration: 110,
        ease: 'Quad.easeOut',
      });
    }
  }

  private handleWellClick(r: number, c: number): void {
    if (!this.isPlaying || this.isAnimatingQuickMix) return;
    const key = `${r}-${c}`;
    const well = this.wells.get(key);
    const wv = this.wellVisuals.get(key);
    if (!well || !wv) return;

    // If well already reacted, re-announce its observation cleanly
    if (well.result) {
      this.eventsBus?.emit('well:inspect', { row: r, col: c, result: well.result });
      this.eventsBus?.emit('sfx:play', 'click');
      return;
    }

    // Case A: Pipette holds one of the two tubes for this well -> dispense single drop
    if (this.selectedTube !== null && (this.selectedTube === r || this.selectedTube === c)) {
      if (well.drops.includes(this.selectedTube)) {
        // Already has this tube's drop; hint to add the partner
        const partner = this.selectedTube === r ? c : r;
        this.eventsBus?.emit('well:hint', {
          message: `Well ${TUBE_LABELS[r]}+${TUBE_LABELS[c]} already has Tube ${TUBE_LABELS[this.selectedTube]}. Add Tube ${TUBE_LABELS[partner]}!`,
        });
        return;
      }

      const tube = this.tubes[this.selectedTube];
      if (!tube || tube.dropsRemaining <= 0) {
        this.eventsBus?.emit('vial:empty', this.selectedTube);
        this.triggerFlash(0xfb7185, 0.14);
        return;
      }

      this.dispenseDropIntoWell(this.selectedTube, r, c);
      return;
    }

    // Case B: Empty pipette or holding another tube -> Smooth Quick-Mix for missing drops!
    const needed: number[] = [];
    if (!well.drops.includes(r)) needed.push(r);
    if (!well.drops.includes(c)) needed.push(c);

    for (const tid of needed) {
      if (!this.tubes[tid] || this.tubes[tid].dropsRemaining <= 0) {
        this.eventsBus?.emit('vial:empty', tid);
        this.triggerFlash(0xfb7185, 0.14);
        return;
      }
    }

    this.runQuickMixSequence(needed, r, c);
  }

  private runQuickMixSequence(neededTubes: number[], r: number, c: number): void {
    const wv = this.wellVisuals.get(`${r}-${c}`);
    if (!wv || neededTubes.length === 0) return;

    this.isAnimatingQuickMix = true;
    this.selectTube(null);

    const stepNext = (stepIdx: number) => {
      if (stepIdx >= neededTubes.length || !this.isPlaying) {
        this.isAnimatingQuickMix = false;
        this.selectTube(null);
        return;
      }
      const tid = neededTubes[stepIdx];
      const tPos = this.tubePositions[tid];
      if (!tPos) {
        this.isAnimatingQuickMix = false;
        return;
      }

      // Glide to tube, draw, then glide to well and dispense
      this.tweens.add({
        targets: this.pipetteContainer,
        x: tPos.x,
        y: tPos.y,
        duration: 115,
        ease: 'Quad.easeOut',
        onComplete: () => {
          if (!this.isPlaying) {
            this.isAnimatingQuickMix = false;
            return;
          }
          this.selectTube(tid);
          this.eventsBus?.emit('sfx:play', 'draw');

          this.tweens.add({
            targets: this.pipetteContainer,
            x: wv.x,
            y: wv.y,
            duration: 130,
            ease: 'Quad.easeInOut',
            onComplete: () => {
              this.pointerTarget.x = wv.x;
              this.pointerTarget.y = wv.y;
              this.dispenseDropIntoWell(tid, r, c);
              this.time.delayedCall(90, () => stepNext(stepIdx + 1));
            },
          });
        },
      });
    };

    stepNext(0);
  }

  private dispenseDropIntoWell(tubeIndex: number, r: number, c: number): void {
    const key = `${r}-${c}`;
    const well = this.wells.get(key);
    const wv = this.wellVisuals.get(key);
    const tube = this.tubes[tubeIndex];
    if (!well || !wv || !tube || tube.dropsRemaining <= 0) return;

    tube.dropsRemaining -= 1;
    well.drops.push(tubeIndex);
    this.eventsBus?.emit('drop:dispensed', { tubeIndex, row: r, col: c });
    this.eventsBus?.emit('sfx:play', 'drop');

    // Animate pipette plunger press
    this.tweens.add({
      targets: this.pipetteContainer,
      y: wv.y - 6,
      duration: 65,
      yoyo: true,
      ease: 'Quad.easeOut',
    });

    // Clear pipette if tube ran dry or after dispensing
    this.selectTube(null);
    this.refreshTubeVisuals();

    // Check if both drops are now in the well!
    if (well.drops.length === 2) {
      const compA = this.tubes[r].compoundId;
      const compB = this.tubes[c].compoundId;
      const reaction = mixCompounds(compA, compB);
      well.result = reaction;
      this.playReactionAnimation(r, c, reaction);
      this.eventsBus?.emit('well:reacted', { row: r, col: c, result: reaction });
    } else {
      this.refreshWellVisual(r, c);
    }
  }

  private playReactionAnimation(r: number, c: number, result: ReactionResult): void {
    const wv = this.wellVisuals.get(`${r}-${c}`);
    if (!wv) return;

    this.refreshWellVisual(r, c);

    if (result.hasPrecipitate) {
      this.eventsBus?.emit('sfx:play', 'precipitate');
      this.triggerFlash(result.tintHex, 0.14);

      const targetScale = (this.wellCellSize * 0.66) / 256;
      wv.cloudSprite
        .setTint(result.tintHex)
        .setAlpha(0.95)
        .setScale(targetScale * 0.18)
        .setAngle(Phaser.Math.Between(0, 359));

      this.tweens.add({
        targets: wv.cloudSprite,
        scale: targetScale,
        duration: 340,
        ease: 'Back.easeOut',
      });

      // Gentle ongoing swirl
      if (wv.cloudTween) wv.cloudTween.stop();
      wv.cloudTween = this.tweens.add({
        targets: wv.cloudSprite,
        angle: wv.cloudSprite.angle + 360,
        duration: 18000,
        repeat: -1,
        ease: 'Linear',
      });

      // Crystalline particle burst
      const emitter = this.add.particles(wv.x, wv.y, 'spark_dot', {
        speed: { min: 18, max: 65 },
        scale: { start: 0.55, end: 0 },
        alpha: { start: 0.95, end: 0 },
        lifespan: 460,
        tint: result.tintHex,
        quantity: 14,
        emitting: false,
      });
      emitter.setDepth(20);
      emitter.explode(14);
      this.time.delayedCall(520, () => emitter.destroy());
    } else {
      this.eventsBus?.emit('sfx:play', 'clear_nr');
      // Subtle clear ripple
      const ripple = this.add
        .circle(wv.x, wv.y, this.wellCellSize * 0.18, 0x94a3b8, 0)
        .setStrokeStyle(2, 0x94a3b8, 0.7)
        .setDepth(18);
      this.tweens.add({
        targets: ripple,
        scale: 2.1,
        alpha: 0,
        duration: 360,
        ease: 'Quad.easeOut',
        onComplete: () => ripple.destroy(),
      });
    }
  }

  public playVictoryCelebration(): void {
    this.triggerFlash(0x34d399, 0.24);
    const cx = this.benchRect.x + this.benchRect.w * 0.5;
    const cy = this.benchRect.y + this.benchRect.h * 0.45;
    const emitter = this.add.particles(cx, cy, 'spark_dot', {
      speed: { min: 70, max: 220 },
      scale: { start: 0.8, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 950,
      tint: [0x34d399, 0x38bdf8, 0xfacc15, 0xf8fafc],
      emitting: false,
    });
    emitter.setDepth(45);
    emitter.explode(38);
    this.time.delayedCall(1050, () => emitter.destroy());
  }

  public triggerFlash(colorHex: number, peakAlpha = 0.16): void {
    if (!this.flashOverlay) return;
    this.flashOverlay.setFillStyle(colorHex, peakAlpha);
    this.tweens.killTweensOf(this.flashOverlay);
    this.tweens.add({
      targets: this.flashOverlay,
      alpha: 0,
      duration: 340,
      ease: 'Quad.easeOut',
    });
  }

  private refreshAllVisuals(): void {
    this.refreshTubeVisuals();
    for (let r = 0; r < 6; r++) {
      for (let c = r + 1; c < 6; c++) {
        this.refreshWellVisual(r, c);
      }
    }
  }

  private refreshTubeVisuals(): void {
    for (let i = 0; i < 6; i++) {
      const tv = this.tubeVisuals[i];
      const tube = this.tubes[i];
      if (!tv || !tube) continue;

      const isSelected = this.selectedTube === i;
      tv.glowRing.setFillStyle(0x38bdf8, isSelected ? 0.16 : 0);
      tv.glowRing.setStrokeStyle(3, 0x38bdf8, isSelected ? 0.95 : 0);
      tv.letterBg.setStrokeStyle(
        2,
        isSelected ? 0x38bdf8 : tube.dropsRemaining === 0 ? 0xfb7185 : 0x94a3b8,
        0.95
      );

      // Update drop pips
      tv.pips.forEach((pip, idx) => {
        if (idx < tube.dropsRemaining) {
          const color = tube.dropsRemaining === 1 ? 0xfbbf24 : 0x38bdf8;
          pip.setFillStyle(color, 1);
        } else {
          pip.setFillStyle(0x334155, 0.55);
        }
      });

      // Assigned compound label pill
      const assignedId = this.assignments[i];
      if (assignedId && COMPOUND_POOL[assignedId]) {
        tv.assignedTag.setText(COMPOUND_POOL[assignedId].formula).setVisible(true);
      } else {
        tv.assignedTag.setVisible(false);
      }
    }
  }

  private refreshWellVisual(r: number, c: number): void {
    const key = `${r}-${c}`;
    const well = this.wells.get(key);
    const wv = this.wellVisuals.get(key);
    if (!well || !wv) return;

    if (well.result) {
      const res = well.result;
      if (res.hasPrecipitate) {
        wv.wellSprite.setTint(0x94b8d4).setAlpha(0.85);
        wv.rimHighlight.setStrokeStyle(2.5, res.tintHex, 0.9);
        wv.liquidDisc.setFillStyle(res.tintHex, 0.22);
        wv.badgeText.setText(res.shortCode).setColor('#ffffff');
      } else {
        wv.wellSprite.setTint(0x7aa0bd).setAlpha(0.72);
        wv.rimHighlight.setStrokeStyle(1.5, 0x64748b, 0.55);
        wv.liquidDisc.setFillStyle(0xbae6fd, 0.14);
        wv.badgeText.setText('NR').setColor('#94a3b8');
      }
    } else if (well.drops.length === 1) {
      wv.wellSprite.setTint(0x8bb6d6).setAlpha(0.8);
      wv.rimHighlight.setStrokeStyle(2, 0x38bdf8, 0.7);
      wv.liquidDisc.setFillStyle(0x38bdf8, 0.25);
      wv.badgeText.setText(`${TUBE_LABELS[well.drops[0]]}+?`).setColor('#7dd3fc');
    } else {
      wv.wellSprite.setTint(0x5b7c99).setAlpha(0.58);
      wv.rimHighlight.setStrokeStyle(2, 0x38bdf8, 0);
      wv.liquidDisc.setFillStyle(0x38bdf8, 0);
      wv.badgeText.setText(`${TUBE_LABELS[r]}${TUBE_LABELS[c]}`).setColor('#64748b');
    }
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;

    // Gentle idle pipette follow or floating sway on title screen
    if (!this.isPlaying && this.pipetteContainer) {
      const t = this.time.now * 0.0014;
      const cx = this.benchRect.x + this.benchRect.w * 0.55;
      const cy = this.benchRect.y + this.benchRect.h * 0.55;
      this.pipetteContainer.x = cx + Math.cos(t) * 28;
      this.pipetteContainer.y = cy + Math.sin(t * 1.3) * 14;
      return;
    }

    if (this.isPlaying && !this.isAnimatingQuickMix && this.pointerActive && this.pipetteContainer) {
      const lerp = 1 - Math.exp(-18 * dt);
      this.pipetteContainer.x += (this.pointerTarget.x - this.pipetteContainer.x) * lerp;
      this.pipetteContainer.y += (this.pointerTarget.y - this.pipetteContainer.y) * lerp;
    }
  }
}
