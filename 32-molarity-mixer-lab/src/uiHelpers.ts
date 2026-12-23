import Phaser from 'phaser';
import { labAudio } from './audio';

export interface LabButtonOptions {
  width: number;
  height: number;
  label: string;
  sublabel?: string;
  bgColor?: number;
  hoverColor?: number;
  borderColor?: number;
  textColor?: string;
  fontSize?: number;
  fontFamily?: string;
  radius?: number;
  onClick?: () => void;
  onDown?: () => void;
  onUp?: () => void;
}

export interface LabButton {
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  text: Phaser.GameObjects.Text;
  subtext?: Phaser.GameObjects.Text;
  hitZone: Phaser.GameObjects.Zone;
  setLabel(label: string): void;
  setColors(bgColor: number, hoverColor?: number, borderColor?: number, textColor?: string): void;
  setEnabled(enabled: boolean): void;
  resize(width: number, height: number): void;
}

export function createLabButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  opts: LabButtonOptions
): LabButton {
  let w = opts.width;
  let h = opts.height;
  let bgCol = opts.bgColor ?? 0x0f766e;
  let hoverCol = opts.hoverColor ?? 0x14b8a6;
  let borderCol = opts.borderColor ?? 0x0d5c56;
  let textCol = opts.textColor ?? '#ffffff';
  const radius = opts.radius ?? 10;

  let isHovered = false;
  let isDown = false;
  let enabled = true;

  const container = scene.add.container(x, y);
  const bg = scene.add.graphics();
  const text = scene.add
    .text(0, opts.sublabel ? -7 : 0, opts.label, {
      fontFamily: opts.fontFamily ?? 'ChakraPetch, sans-serif',
      fontSize: `${opts.fontSize ?? 16}px`,
      fontStyle: 'bold',
      color: textCol,
      align: 'center',
    })
    .setOrigin(0.5);

  let subtext: Phaser.GameObjects.Text | undefined;
  if (opts.sublabel) {
    subtext = scene.add
      .text(0, 11, opts.sublabel, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        color: textCol,
        align: 'center',
      })
      .setOrigin(0.5)
      .setAlpha(0.88);
  }

  const hitZone = scene.add
    .zone(0, 0, w, h)
    .setOrigin(0.5)
    .setInteractive({ useHandCursor: true });

  container.add([bg, text]);
  if (subtext) container.add(subtext);
  container.add(hitZone);

  const redraw = () => {
    bg.clear();
    const fill = !enabled ? 0x94a3b8 : isDown ? borderCol : isHovered ? hoverCol : bgCol;
    const yOff = isDown && enabled ? 2 : 0;

    // Subtle clinical drop shadow
    if (!isDown && enabled) {
      bg.fillStyle(0x0f172a, 0.16);
      bg.fillRoundedRect(-w / 2, -h / 2 + 3, w, h, radius);
    }

    bg.fillStyle(fill, 1);
    bg.fillRoundedRect(-w / 2, -h / 2 + yOff, w, h, radius);
    bg.lineStyle(2, enabled ? borderCol : 0x64748b, 0.95);
    bg.strokeRoundedRect(-w / 2, -h / 2 + yOff, w, h, radius);

    // Top crisp highlight
    bg.lineStyle(1.5, 0xffffff, enabled ? 0.35 : 0.15);
    bg.lineBetween(-w / 2 + radius, -h / 2 + 2 + yOff, w / 2 - radius, -h / 2 + 2 + yOff);

    text.setY((opts.sublabel ? -7 : 0) + yOff);
    if (subtext) subtext.setY(11 + yOff);
  };

  redraw();

  hitZone.on('pointerover', () => {
    isHovered = true;
    redraw();
  });
  hitZone.on('pointerout', () => {
    isHovered = false;
    if (isDown) {
      isDown = false;
      opts.onUp?.();
    }
    redraw();
  });
  hitZone.on('pointerdown', () => {
    if (!enabled) return;
    labAudio.unlockAndStartBgm();
    isDown = true;
    redraw();
    opts.onDown?.();
  });
  hitZone.on('pointerup', () => {
    if (!enabled) return;
    const wasDown = isDown;
    isDown = false;
    redraw();
    opts.onUp?.();
    if (wasDown) {
      opts.onClick?.();
    }
  });

  return {
    container,
    bg,
    text,
    subtext,
    hitZone,
    setLabel(label: string) {
      text.setText(label);
    },
    setColors(newBg: number, newHover?: number, newBorder?: number, newText?: string) {
      bgCol = newBg;
      if (newHover !== undefined) hoverCol = newHover;
      if (newBorder !== undefined) borderCol = newBorder;
      if (newText !== undefined) {
        textCol = newText;
        text.setColor(newText);
        if (subtext) subtext.setColor(newText);
      }
      redraw();
    },
    setEnabled(next: boolean) {
      enabled = next;
      if (!enabled) {
        isDown = false;
        isHovered = false;
      }
      redraw();
    },
    resize(newW: number, newH: number) {
      w = newW;
      h = newH;
      hitZone.setSize(w, h);
      redraw();
    },
  };
}
