import Phaser from 'phaser';
import { CONTAMINANTS } from './config';
import type { ContaminantId } from './types';

/**
 * Isometric apothecary glass jar container with layered visual contents
 * (dissolved salt water + bubbles, golden sand, chunky pebbles, metallic iron filings)
 * and crisp color-coded contaminant pills underneath for instant readability.
 */
export class JarVisual extends Phaser.GameObjects.Container {
  private contentsGfx: Phaser.GameObjects.Graphics;
  private jarSprite: Phaser.GameObjects.Image;
  private pillContainer: Phaser.GameObjects.Container;
  private remaining: ContaminantId[] = [];
  private animTime = 0;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);

    this.jarSprite = scene.add.image(0, 0, 'jar_base').setOrigin(0.5, 0.5);
    // Keep jar_base crisp at ~136px display height (source is 256x256)
    this.jarSprite.setScale(0.54);
    this.contentsGfx = scene.add.graphics();

    this.pillContainer = scene.add.container(0, 76);

    // Draw jar base, then vivid interior contents + glass specular sheen, then contaminant pills
    this.add([this.jarSprite, this.contentsGfx, this.pillContainer]);
    scene.add.existing(this);
  }

  public setContaminants(remaining: ContaminantId[]): void {
    this.remaining = [...remaining];
    this.rebuildPills();
    this.redrawContents();
  }

  public updateVisual(dt: number): void {
    this.animTime += dt;
    this.redrawContents();
  }

  private rebuildPills(): void {
    this.pillContainer.removeAll(true);
    if (this.remaining.length === 0) return;

    const pillH = 22;
    const gap = 6;
    const items: { label: string; bg: number; textHex: string; w: number }[] = [];

    for (const id of this.remaining) {
      const meta = CONTAMINANTS[id];
      const w = Math.max(54, meta.shortLabel.length * 10 + 14);
      items.push({
        label: meta.shortLabel,
        bg: meta.color,
        textHex: meta.textHex,
        w,
      });
    }

    const totalW = items.reduce((acc, it) => acc + it.w, 0) + gap * (items.length - 1);
    let cursorX = -totalW / 2;

    for (const it of items) {
      const cx = cursorX + it.w / 2;
      const bg = this.scene.add.graphics();
      bg.fillStyle(0x1f130c, 0.92);
      bg.fillRoundedRect(cx - it.w / 2 - 2, -pillH / 2 - 2, it.w + 4, pillH + 4, 5);
      bg.fillStyle(it.bg, 1);
      bg.fillRoundedRect(cx - it.w / 2, -pillH / 2, it.w, pillH, 4);

      const txt = this.scene.add
        .text(cx, 0, it.label, {
          fontFamily: 'Silkscreen, monospace',
          fontSize: '11px',
          fontStyle: 'bold',
          color: it.textHex,
        })
        .setOrigin(0.5, 0.5);

      this.pillContainer.add([bg, txt]);
      cursorX += it.w + gap;
    }
  }

  private redrawContents(): void {
    const g = this.contentsGfx;
    g.clear();

    const hasSalt = this.remaining.includes('salt');
    const hasSand = this.remaining.includes('sand');
    const hasPebbles = this.remaining.includes('pebbles');
    const hasIron = this.remaining.includes('iron');

    // Interior bounds neatly framed inside jar_base glass body at scale 0.54
    const innerLeft = -27;
    const innerW = 54;
    const bottomY = 54;

    // 1. Dissolved salt water fill (shimmering cyan-aqua liquid with gentle wave & bubbles)
    if (hasSalt) {
      const wave = Math.sin(this.animTime * 3.5) * 1.5;
      g.fillStyle(0x28b8cc, 0.62);
      g.fillRoundedRect(innerLeft, -4 + wave, innerW, bottomY - (-4 + wave), 10);
      // Liquid meniscus highlight
      g.fillStyle(0x9ff3fc, 0.78);
      g.fillEllipse(0, -2 + wave, innerW - 2, 10);

      // Floating dissolved salt sparkles & rising bubbles
      g.fillStyle(0xffffff, 0.9);
      for (let i = 0; i < 6; i++) {
        const bx = -18 + ((i * 17 + 5) % 36);
        const phase = (this.animTime * 0.7 + i * 0.37) % 1;
        const by = bottomY - 10 - phase * 42;
        const r = i % 2 === 0 ? 2.2 : 1.5;
        g.fillCircle(bx, by, r);
      }
    }

    // 2. Fine golden sand layer settled near bottom
    if (hasSand) {
      g.fillStyle(0xd99e3c, 0.95);
      g.fillRoundedRect(innerLeft + 1, bottomY - 21, innerW - 2, 21, 8);
      g.fillStyle(0xf6d37f, 0.95);
      for (let i = 0; i < 14; i++) {
        const sx = innerLeft + 5 + ((i * 15) % (innerW - 10));
        const sy = bottomY - 17 + ((i * 11) % 13);
        g.fillRect(sx, sy, 3, 2);
      }
    }

    // 3. Chunky pebbles resting inside
    if (hasPebbles) {
      const pebbleCoords: [number, number, number, number, number][] = [
        [-14, bottomY - 13, 14, 10, 0x8b6f56],
        [4, bottomY - 11, 15, 11, 0x6f5a47],
        [15, bottomY - 16, 12, 9, 0xa38569],
        [-3, bottomY - 21, 13, 9, 0x7b6553],
        [-17, bottomY - 22, 11, 8, 0x997c62],
      ];
      for (const [px, py, pw, ph, col] of pebbleCoords) {
        g.fillStyle(0x2a1b12, 0.9);
        g.fillEllipse(px, py, pw + 3, ph + 3);
        g.fillStyle(col, 1);
        g.fillEllipse(px, py, pw, ph);
        g.fillStyle(0xc8b29b, 0.65);
        g.fillEllipse(px - 2, py - 2, pw * 0.45, ph * 0.35);
      }
    }

    // 4. Dark metallic iron filings (jagged dark-slate shards with silver glint)
    if (hasIron) {
      const ironCoords: [number, number][] = [
        [-17, 14], [-6, 23], [9, 16], [17, 27],
        [-12, 35], [2, 31], [14, 40], [-2, 11],
        [-19, 28], [10, 7], [-9, 43], [7, 44],
      ];
      for (let i = 0; i < ironCoords.length; i++) {
        const [ix, iy] = ironCoords[i];
        const shimmer = Math.sin(this.animTime * 5 + i * 1.4) > 0.3;
        g.fillStyle(0x18202c, 1);
        g.fillRect(ix - 3, iy - 1, 7, 3);
        g.fillRect(ix - 1, iy - 3, 3, 7);
        if (shimmer) {
          g.fillStyle(0xe2e8f0, 0.95);
          g.fillRect(ix - 1, iy - 1, 2, 2);
        }
      }
    }

    // 5. Crisp translucent glass highlight vertical sheen over contents
    g.fillStyle(0xffffff, 0.28);
    g.fillRoundedRect(-22, 2, 5, 44, 2);
    g.fillStyle(0xffffff, 0.16);
    g.fillRoundedRect(16, 6, 3, 36, 1);
  }
}
