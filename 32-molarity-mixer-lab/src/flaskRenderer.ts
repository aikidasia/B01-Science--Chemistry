import Phaser from 'phaser';
import { REAGENTS, ReagentId } from './types';

interface Bubble {
  xNorm: number; // -1 .. 1 across liquid width at y
  yFrac: number; // 0 (bottom) .. 1 (surface)
  vy: number;
  radius: number;
  alpha: number;
  wobblePhase: number;
}

interface SplashDrop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: number;
  radius: number;
}

/**
 * Volumetric flask fluid physics & Beer-Lambert optical renderer.
 * Draws smooth translucent liquid, concave meniscus curve, spring-damped surface ripples,
 * pouring streams, rising bubbles, and an automatic Meniscus Loupe zoom view near V2.
 */
export class FlaskRenderer {
  private scene: Phaser.Scene;
  private liquidGfx: Phaser.GameObjects.Graphics;
  private overlayGfx: Phaser.GameObjects.Graphics;
  private loupeGfx: Phaser.GameObjects.Graphics;
  private flaskSprite: Phaser.GameObjects.Image;
  private markLabel: Phaser.GameObjects.Text;
  private loupeTitle: Phaser.GameObjects.Text;
  private loupeReadout: Phaser.GameObjects.Text;

  // Layout anchors (updated on resize)
  private cx = 560;
  private bottomY = 590;
  private scale = 0.85;

  // 1D spring-damped surface wave
  private readonly waveCols = 16;
  private waveH: number[] = [];
  private waveV: number[] = [];

  // Visual state
  private displayFillFrac = 0; // smooth animated fill fraction (0 .. 1.15 where 1.0 = V2 calibration mark)
  private targetFillFrac = 0;
  private liquidColorHex = 0x99d9f2;
  private liquidAlpha = 0.45;
  private bubbles: Bubble[] = [];
  private splashes: SplashDrop[] = [];
  private streamActive = false;
  private streamColor = 0x82d8ff;
  private streamFromX = 560;
  private streamFromY = 200;
  private fizzIntensity = 0; // 0 .. 1
  private targetVolumeMl = 100;
  private currentVolumeMl = 0;
  private timeAccum = 0;
  private loupeEnabled = true;

  public setLoupeEnabled(enabled: boolean): void {
    this.loupeEnabled = enabled;
    if (!enabled) {
      this.loupeTitle.setVisible(false);
      this.loupeReadout.setVisible(false);
    }
  }

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    for (let i = 0; i < this.waveCols; i++) {
      this.waveH.push(0);
      this.waveV.push(0);
    }

    // Back-to-front: flask base sprite (slightly translucent glass) -> liquid fill -> glass rim/meniscus/highlights overlay
    this.flaskSprite = scene.add.image(this.cx, this.bottomY, 'volumetric_flask');
    this.flaskSprite.setOrigin(0.5, 1.0);
    this.flaskSprite.setDepth(18);

    this.liquidGfx = scene.add.graphics().setDepth(19);
    this.overlayGfx = scene.add.graphics().setDepth(21);
    this.loupeGfx = scene.add.graphics().setDepth(32);

    this.markLabel = scene.add
      .text(0, 0, '100 mL', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        color: '#0f4c5c',
        backgroundColor: '#e8fbff',
        padding: { x: 4, y: 2 },
      })
      .setOrigin(0, 0.5)
      .setDepth(22);

    this.loupeTitle = scene.add
      .text(0, 0, 'MENISCUS LOUPE', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#0f4c5c',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(33)
      .setVisible(false);

    this.loupeReadout = scene.add
      .text(0, 0, '0.0 mL', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        color: '#0b3b49',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(33)
      .setVisible(false);
  }

  public setLayout(cx: number, bottomY: number, scale: number): void {
    this.cx = cx;
    this.bottomY = bottomY;
    this.scale = scale;
    this.flaskSprite.setPosition(cx, bottomY);
    this.flaskSprite.setScale(scale);
  }

  public getFlaskSprite(): Phaser.GameObjects.Image {
    return this.flaskSprite;
  }

  public getNeckTopPoint(): { x: number; y: number } {
    // In 256x512 volumetric_flask.png, top rim is at y=88 (424px above bottom y=512)
    return {
      x: this.cx,
      y: this.bottomY - 418 * this.scale,
    };
  }

  public getCalibrationMarkY(): number {
    // Etched calibration ring sits at y=220 in 512px sprite -> 292px above bottom
    return this.bottomY - 292 * this.scale;
  }

  public setState(params: {
    currentVolumeMl: number;
    targetVolumeMl: number;
    stockMl: number;
    stockMolarity: number;
    reagent: ReagentId | null;
    fizzIntensity: number;
  }): void {
    this.targetVolumeMl = Math.max(1, params.targetVolumeMl);
    this.currentVolumeMl = Math.max(0, params.currentVolumeMl);
    this.fizzIntensity = Phaser.Math.Clamp(params.fizzIntensity, 0, 1);

    // Map volume fraction smoothly onto flask visual geometry:
    // Bulb holds ~80% of V2 (from y=500 up to y=308), neck holds 80%..100% up to calibration ring (y=220),
    // and overfill 100%..118% rises above calibration mark up toward rim (y=120).
    this.targetFillFrac = Phaser.Math.Clamp(this.currentVolumeMl / this.targetVolumeMl, 0, 1.18);

    // Compute Beer-Lambert translucent color & alpha from concentration
    if (params.reagent && params.stockMl > 0.01 && this.currentVolumeMl > 0.01) {
      const spec = REAGENTS[params.reagent];
      const currentM = (params.stockMolarity * params.stockMl) / this.currentVolumeMl;
      // Optical density saturates smoothly around 1.5M - 3.0M
      const opticalT = Phaser.Math.Clamp(Math.pow(currentM / 1.8, 0.65), 0.14, 1.0);
      const baseColor = Phaser.Display.Color.IntegerToColor(spec.hexColor);
      const lightColor = Phaser.Display.Color.IntegerToColor(spec.lightHex);
      const darkColor = Phaser.Display.Color.IntegerToColor(spec.darkHex);

      let r: number;
      let g: number;
      let b: number;
      if (opticalT < 0.6) {
        const k = opticalT / 0.6;
        r = Phaser.Math.Linear(lightColor.red, baseColor.red, k);
        g = Phaser.Math.Linear(lightColor.green, baseColor.green, k);
        b = Phaser.Math.Linear(lightColor.blue, baseColor.blue, k);
      } else {
        const k = (opticalT - 0.6) / 0.4;
        r = Phaser.Math.Linear(baseColor.red, darkColor.red, k);
        g = Phaser.Math.Linear(baseColor.green, darkColor.green, k);
        b = Phaser.Math.Linear(baseColor.blue, darkColor.blue, k);
      }
      this.liquidColorHex = Phaser.Display.Color.GetColor(Math.round(r), Math.round(g), Math.round(b));
      this.liquidAlpha = Phaser.Math.Linear(0.36, 0.86, opticalT);
    } else {
      // Pure distilled water
      this.liquidColorHex = 0xbae6fd;
      this.liquidAlpha = 0.42;
    }

    this.markLabel.setText(`${Math.round(this.targetVolumeMl)} mL`);
  }

  public setStream(active: boolean, color: number, fromX?: number, fromY?: number): void {
    this.streamActive = active;
    this.streamColor = color;
    if (fromX !== undefined) this.streamFromX = fromX;
    if (fromY !== undefined) this.streamFromY = fromY;
    if (active) {
      this.disturbSurface(1.4);
    }
  }

  public disturbSurface(strength = 3.0): void {
    const mid = Math.floor(this.waveCols / 2);
    for (let i = 0; i < this.waveCols; i++) {
      const dist = Math.abs(i - mid);
      if (dist <= 3) {
        this.waveV[i] += strength * (1 - dist * 0.25) * (Math.random() > 0.5 ? 1 : -1);
      }
    }
  }

  public reset(): void {
    this.displayFillFrac = 0;
    this.targetFillFrac = 0;
    this.currentVolumeMl = 0;
    this.bubbles = [];
    this.splashes = [];
    this.streamActive = false;
    this.fizzIntensity = 0;
    for (let i = 0; i < this.waveCols; i++) {
      this.waveH[i] = 0;
      this.waveV[i] = 0;
    }
  }

  /**
   * Returns half-width in source sprite pixels of the interior glass cavity at spriteY (88..500).
   */
  private getInteriorHalfWidth(spriteY: number): number {
    // Neck: y = 88 .. 308 -> inner half-width ~22px
    if (spriteY <= 308) {
      return 21;
    }
    // Pear bulb widens smoothly from y = 308 (half-width 21) down to y = 448 (half-width 82),
    // then rounds inward to flat bottom at y = 500 (half-width 58).
    if (spriteY <= 448) {
      const t = (spriteY - 308) / (448 - 308);
      // Smooth pear curve
      const ease = Math.sin(t * Math.PI * 0.5);
      return 21 + ease * 60;
    }
    const t = Phaser.Math.Clamp((spriteY - 448) / (502 - 448), 0, 1);
    return 81 - t * t * 24;
  }

  /**
   * Maps fillFrac (0..1.18, where 1.0 = calibration mark V2) to spriteY (500 down to 120).
   */
  private fillFracToSpriteY(fillFrac: number): number {
    if (fillFrac <= 0.001) return 500;
    // 0 .. 0.78 fills the wide pear bulb (y = 500 -> y = 308)
    if (fillFrac <= 0.78) {
      const u = fillFrac / 0.78;
      // Volumetric curve: bottom is wide, so height rises slightly faster near neck transition
      const h = Math.pow(u, 0.78);
      return 500 - h * (500 - 308);
    }
    // 0.78 .. 1.00 rises smoothly up the narrow neck to the calibration mark (y = 308 -> y = 220)
    if (fillFrac <= 1.0) {
      const u = (fillFrac - 0.78) / 0.22;
      return 308 - u * (308 - 220);
    }
    // Overfill 1.00 .. 1.18 rises above calibration mark toward rim (y = 220 -> y = 122)
    const u = Math.min((fillFrac - 1.0) / 0.18, 1);
    return 220 - u * (220 - 122);
  }

  public update(dt: number): void {
    this.timeAccum += dt;

    // Smoothly approach target fill
    this.displayFillFrac = Phaser.Math.Linear(
      this.displayFillFrac,
      this.targetFillFrac,
      Math.min(1, dt * 12)
    );

    // Update 1D spring-damped surface wave
    const k = 110;
    const damp = 0.88;
    const spread = 0.22;
    for (let i = 0; i < this.waveCols; i++) {
      const force = -k * this.waveH[i];
      this.waveV[i] = (this.waveV[i] + force * dt) * damp;
      this.waveH[i] += this.waveV[i] * dt;
    }
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < this.waveCols; i++) {
        if (i > 0) {
          const d = spread * (this.waveH[i] - this.waveH[i - 1]);
          this.waveV[i - 1] += d;
        }
        if (i < this.waveCols - 1) {
          const d = spread * (this.waveH[i] - this.waveH[i + 1]);
          this.waveV[i + 1] += d;
        }
      }
    }

    // Spawn bubbles if streaming or fizzing
    const bubbleRate = (this.streamActive ? 14 : 0) + this.fizzIntensity * 38;
    if (this.displayFillFrac > 0.04 && Math.random() < bubbleRate * dt) {
      this.bubbles.push({
        xNorm: (Math.random() - 0.5) * 1.5,
        yFrac: Math.random() * 0.25,
        vy: 0.45 + Math.random() * 0.7 + this.fizzIntensity * 0.65,
        radius: 2 + Math.random() * (3.2 + this.fizzIntensity * 2.5),
        alpha: 0.45 + Math.random() * 0.4,
        wobblePhase: Math.random() * Math.PI * 2,
      });
    }
    if (this.bubbles.length > 65) {
      this.bubbles.splice(0, this.bubbles.length - 65);
    }

    for (let i = this.bubbles.length - 1; i >= 0; i--) {
      const b = this.bubbles[i];
      b.yFrac += b.vy * dt;
      if (b.yFrac >= 1.0) {
        this.bubbles.splice(i, 1);
      }
    }

    // Spawn splash droplets when streaming
    const surfSpriteY = this.fillFracToSpriteY(this.displayFillFrac);
    const surfWorldY = this.bottomY - (512 - surfSpriteY) * this.scale;
    if (this.streamActive && Math.random() < 18 * dt) {
      this.splashes.push({
        x: this.cx + (Math.random() - 0.5) * 10 * this.scale,
        y: surfWorldY,
        vx: (Math.random() - 0.5) * 55,
        vy: -45 - Math.random() * 55,
        life: 0.32,
        color: this.streamColor,
        radius: 2 + Math.random() * 2,
      });
    }
    for (let i = this.splashes.length - 1; i >= 0; i--) {
      const s = this.splashes[i];
      s.life -= dt;
      s.vy += 260 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.life <= 0) {
        this.splashes.splice(i, 1);
      }
    }

    this.render(surfSpriteY, surfWorldY);
  }

  private render(surfSpriteY: number, surfWorldY: number): void {
    this.liquidGfx.clear();
    this.overlayGfx.clear();
    this.loupeGfx.clear();

    // 1. Draw translucent liquid body inside volumetric flask cavity
    if (this.displayFillFrac > 0.004) {
      const stepPx = 6;
      const leftPts: Phaser.Math.Vector2[] = [];
      const rightPts: Phaser.Math.Vector2[] = [];

      // Sample contour from surface down to bottom (y=498)
      const startY = Math.min(496, surfSpriteY);
      for (let sy = startY; sy <= 498; sy += stepPx) {
        const hw = this.getInteriorHalfWidth(sy) * this.scale;
        const wy = this.bottomY - (512 - sy) * this.scale;
        leftPts.push(new Phaser.Math.Vector2(this.cx - hw, wy));
        rightPts.push(new Phaser.Math.Vector2(this.cx + hw, wy));
      }
      // Ensure exact bottom row
      const botHw = this.getInteriorHalfWidth(500) * this.scale;
      const botWy = this.bottomY - 12 * this.scale;
      leftPts.push(new Phaser.Math.Vector2(this.cx - botHw, botWy));
      rightPts.push(new Phaser.Math.Vector2(this.cx + botHw, botWy));

      // Build top meniscus + wave surface points from left to right
      const topHw = this.getInteriorHalfWidth(startY) * this.scale;
      const meniscusDepth = Math.min(6 * this.scale, topHw * 0.24);
      const surfacePts: Phaser.Math.Vector2[] = [];
      for (let i = 0; i < this.waveCols; i++) {
        const u = i / (this.waveCols - 1); // 0..1
        const x = this.cx - topHw + u * topHw * 2;
        // Concave meniscus: climbs slightly up the glass walls at u=0 and u=1, dips smoothly in middle
        const edgeClimb = Math.pow(Math.abs(u * 2 - 1), 2.4) * meniscusDepth;
        const ripple = this.waveH[i] * this.scale * 0.65;
        const y = surfWorldY - edgeClimb + ripple;
        surfacePts.push(new Phaser.Math.Vector2(x, y));
      }

      // Assemble closed polygon: surface L->R, right wall top->bottom, left wall bottom->top
      const poly: Phaser.Math.Vector2[] = [
        ...surfacePts,
        ...rightPts,
        ...leftPts.reverse(),
      ];

      this.liquidGfx.fillStyle(this.liquidColorHex, this.liquidAlpha);
      this.liquidGfx.fillPoints(poly, true);

      // Subtle brighter meniscus highlight ribbon across the top surface
      this.liquidGfx.lineStyle(Math.max(2, 3 * this.scale), 0xffffff, 0.55);
      this.liquidGfx.beginPath();
      for (let i = 0; i < surfacePts.length; i++) {
        if (i === 0) this.liquidGfx.moveTo(surfacePts[i].x, surfacePts[i].y);
        else this.liquidGfx.lineTo(surfacePts[i].x, surfacePts[i].y);
      }
      this.liquidGfx.strokePath();

      // Rising bubbles inside liquid
      for (const b of this.bubbles) {
        const sy = Phaser.Math.Linear(495, startY + 6, b.yFrac);
        const hw = Math.max(4, this.getInteriorHalfWidth(sy) - 5) * this.scale;
        const bx =
          this.cx +
          b.xNorm * hw * 0.65 +
          Math.sin(this.timeAccum * 6 + b.wobblePhase) * 2.5 * this.scale;
        const by = this.bottomY - (512 - sy) * this.scale;
        this.liquidGfx.fillStyle(0xffffff, b.alpha);
        this.liquidGfx.fillCircle(bx, by, b.radius * this.scale);
      }

      // Volatile fizz foam collar at top of liquid when fizzing
      if (this.fizzIntensity > 0.05) {
        const foamH = (6 + this.fizzIntensity * 16) * this.scale;
        this.liquidGfx.fillStyle(0xffffff, 0.55 + this.fizzIntensity * 0.35);
        for (let i = 0; i < 9; i++) {
          const u = (i + 0.5) / 9;
          const fx = this.cx - topHw * 0.85 + u * topHw * 1.7;
          const fy =
            surfWorldY -
            Math.abs(Math.sin(this.timeAccum * 8 + i * 1.3)) * foamH * 0.65;
          this.liquidGfx.fillCircle(fx, fy, (4 + this.fizzIntensity * 4.5) * this.scale);
        }
      }
    }

    // 2. Pouring stream & splash droplets
    if (this.streamActive) {
      const neckTop = this.getNeckTopPoint();
      const targetY = this.displayFillFrac > 0.01 ? surfWorldY : this.bottomY - 14 * this.scale;
      const streamW = Math.max(3, 5.5 * this.scale);
      this.overlayGfx.lineStyle(streamW, this.streamColor, 0.82);
      this.overlayGfx.beginPath();
      this.overlayGfx.moveTo(this.streamFromX, this.streamFromY);
      this.overlayGfx.lineTo(neckTop.x, neckTop.y);
      this.overlayGfx.lineTo(this.cx, targetY);
      this.overlayGfx.strokePath();

      // Inner specular core of pouring stream
      this.overlayGfx.lineStyle(Math.max(1.5, 2 * this.scale), 0xffffff, 0.65);
      this.overlayGfx.beginPath();
      this.overlayGfx.moveTo(this.cx - 1, neckTop.y);
      this.overlayGfx.lineTo(this.cx - 1, targetY);
      this.overlayGfx.strokePath();
    }

    for (const s of this.splashes) {
      this.overlayGfx.fillStyle(s.color, Math.min(1, s.life * 3));
      this.overlayGfx.fillCircle(s.x, s.y, s.radius * this.scale);
    }

    // 3. Crisp etched Meniscus Calibration Mark on neck + label
    const markY = this.getCalibrationMarkY();
    const neckHw = 25 * this.scale;
    const nearMark = Math.abs(this.displayFillFrac - 1.0) <= 0.025;
    const overfilled = this.displayFillFrac > 1.025;
    const markColor = overfilled ? 0xef4444 : nearMark ? 0x10b981 : 0x0f4c5c;

    this.overlayGfx.lineStyle(Math.max(2, 2.5 * this.scale), markColor, 0.95);
    this.overlayGfx.lineBetween(this.cx - neckHw - 5, markY, this.cx + neckHw + 5, markY);

    // Subtle glass vertical specular highlight on top of liquid
    this.overlayGfx.lineStyle(Math.max(2, 3 * this.scale), 0xffffff, 0.35);
    this.overlayGfx.lineBetween(
      this.cx - 12 * this.scale,
      this.bottomY - 390 * this.scale,
      this.cx - 12 * this.scale,
      this.bottomY - 220 * this.scale
    );

    this.markLabel.setPosition(this.cx + neckHw + 10, markY);
    this.markLabel.setColor(overfilled ? '#dc2626' : nearMark ? '#047857' : '#0f4c5c');

    // 4. Meniscus Loupe (auto-appears when liquid >= 72% of V2 so player can nail the exact mark!)
    const showLoupe = this.loupeEnabled && this.displayFillFrac >= 0.72;
    this.loupeTitle.setVisible(showLoupe);
    this.loupeReadout.setVisible(showLoupe);
    if (showLoupe) {
      const loupeR = Math.max(38, 48 * this.scale);
      const lx = this.cx - neckHw - loupeR - 22;
      const ly = markY - 8;

      // Connector line from neck mark to loupe
      this.loupeGfx.lineStyle(1.5, 0x0f4c5c, 0.45);
      this.loupeGfx.lineBetween(this.cx - neckHw - 5, markY, lx + loupeR, ly);

      // Loupe circular clinical backdrop
      this.loupeGfx.fillStyle(0xf0fbff, 0.95);
      this.loupeGfx.fillCircle(lx, ly, loupeR);

      // Zoomed meniscus level inside loupe: 1.00 = center (ly), +/- 0.12 maps to +/- loupeR * 0.78
      const deltaFrac = this.displayFillFrac - 1.0; // positive = above mark
      const zoomedSurfY = Phaser.Math.Clamp(
        ly - (deltaFrac / 0.12) * (loupeR * 0.72),
        ly - loupeR + 8,
        ly + loupeR - 6
      );

      // Clipped liquid inside loupe circle (approximated cleanly with horizontal slices)
      const sliceStep = 3;
      this.loupeGfx.fillStyle(this.liquidColorHex, Math.max(0.55, this.liquidAlpha));
      for (let py = Math.ceil(zoomedSurfY); py < ly + loupeR - 2; py += sliceStep) {
        const dy = py - ly;
        const maxChord = Math.sqrt(Math.max(0, (loupeR - 3) * (loupeR - 3) - dy * dy));
        if (maxChord > 1) {
          this.loupeGfx.fillRect(lx - maxChord, py, maxChord * 2, sliceStep + 0.5);
        }
      }

      // Concave meniscus curve inside loupe
      const dySurf = zoomedSurfY - ly;
      const surfChord = Math.sqrt(Math.max(0, (loupeR - 4) * (loupeR - 4) - dySurf * dySurf));
      if (surfChord > 6) {
        this.loupeGfx.lineStyle(3, 0xffffff, 0.9);
        this.loupeGfx.beginPath();
        for (let i = 0; i <= 12; i++) {
          const u = i / 12;
          const x = lx - surfChord + u * surfChord * 2;
          const curve = Math.pow(Math.abs(u * 2 - 1), 2.2) * 8;
          const y = zoomedSurfY - curve;
          if (i === 0) this.loupeGfx.moveTo(x, y);
          else this.loupeGfx.lineTo(x, y);
        }
        this.loupeGfx.strokePath();
      }

      // Target V2 calibration crosshair line across center of loupe
      this.loupeGfx.lineStyle(2.5, markColor, 0.95);
      this.loupeGfx.lineBetween(lx - loupeR + 6, ly, lx + loupeR - 6, ly);

      // Loupe outer ring
      this.loupeGfx.lineStyle(3, markColor, 1);
      this.loupeGfx.strokeCircle(lx, ly, loupeR);

      this.loupeTitle.setPosition(lx, ly - loupeR - 12);
      this.loupeReadout.setPosition(lx, ly + loupeR + 14);
      this.loupeReadout.setText(`${this.currentVolumeMl.toFixed(1)} / ${this.targetVolumeMl} mL`);
      this.loupeReadout.setColor(overfilled ? '#dc2626' : nearMark ? '#047857' : '#0f4c5c');
    }
  }

  public destroy(): void {
    this.flaskSprite.destroy();
    this.liquidGfx.destroy();
    this.overlayGfx.destroy();
    this.loupeGfx.destroy();
    this.markLabel.destroy();
    this.loupeTitle.destroy();
    this.loupeReadout.destroy();
  }
}
