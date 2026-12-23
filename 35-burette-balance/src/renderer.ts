import { MAX_BURETTE_ML } from './chemistry';
import type { TitrationSimulation } from './simulation';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface LabLayout {
  width: number;
  height: number;
  isPortrait: boolean;
  labCenterX: number;
  buretteTopY: number;
  buretteBottomY: number;
  buretteWidth: number;
  stopcockY: number;
  tipY: number;
  flaskTopY: number;
  flaskBottomY: number;
  flaskBaseWidth: number;
  flaskNeckWidth: number;
  balanceRect: Rect;
  plotterRect: Rect;
  stopcockHit: Rect;
  flaskHit: Rect;
}

export class LabRenderer {
  private ctx: CanvasRenderingContext2D;
  public layout: LabLayout;

  constructor(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = ctx;
    this.layout = this.computeLayout(canvas.clientWidth || 1280, canvas.clientHeight || 720);
  }

  public computeLayout(width: number, height: number): LabLayout {
    const isPortrait = height > width * 1.05;
    const topSafe = isPortrait ? 64 : 68;
    const bottomSafe = isPortrait ? 132 : 88;
    const usableH = Math.max(220, height - topSafe - bottomSafe);

    if (isPortrait) {
      // Portrait phone: Burette + Flask + Balance on left/center-left, compact pH plotter on right
      const labCenterX = width * 0.34;
      const buretteTopY = topSafe + usableH * 0.03;
      const buretteBottomY = topSafe + usableH * 0.43;
      const buretteWidth = Math.max(22, Math.min(34, width * 0.075));
      const stopcockY = buretteBottomY + usableH * 0.035;
      const tipY = stopcockY + usableH * 0.055;

      const flaskTopY = tipY + usableH * 0.055;
      const flaskBottomY = topSafe + usableH * 0.84;
      const flaskBaseWidth = Math.max(82, Math.min(138, width * 0.32));
      const flaskNeckWidth = flaskBaseWidth * 0.28;

      const balanceW = flaskBaseWidth * 1.38;
      const balanceH = Math.max(40, usableH * 0.12);
      const balanceRect: Rect = {
        x: labCenterX - balanceW / 2,
        y: flaskBottomY + 2,
        w: balanceW,
        h: balanceH,
      };

      const plotX = width * 0.56;
      const plotW = width - plotX - 12;
      const plotH = Math.min(usableH * 0.62, 340);
      const plotY = topSafe + (usableH - plotH) * 0.42;

      return {
        width,
        height,
        isPortrait,
        labCenterX,
        buretteTopY,
        buretteBottomY,
        buretteWidth,
        stopcockY,
        tipY,
        flaskTopY,
        flaskBottomY,
        flaskBaseWidth,
        flaskNeckWidth,
        balanceRect,
        plotterRect: { x: plotX, y: plotY, w: plotW, h: plotH },
        stopcockHit: {
          x: labCenterX - 42,
          y: stopcockY - 26,
          w: 84,
          h: 52,
        },
        flaskHit: {
          x: labCenterX - flaskBaseWidth * 0.6,
          y: flaskTopY,
          w: flaskBaseWidth * 1.2,
          h: flaskBottomY - flaskTopY,
        },
      };
    }

    // Landscape (desktop 1280x720, editor pane ~820px, phone landscape 844x390)
    const labCenterX = width * 0.28;
    const buretteTopY = topSafe + usableH * 0.02;
    const buretteBottomY = topSafe + usableH * 0.44;
    const buretteWidth = Math.max(24, Math.min(38, usableH * 0.068));
    const stopcockY = buretteBottomY + usableH * 0.045;
    const tipY = stopcockY + usableH * 0.06;

    const flaskTopY = tipY + usableH * 0.045;
    const flaskBottomY = topSafe + usableH * 0.83;
    const flaskBaseWidth = Math.max(96, Math.min(168, usableH * 0.29));
    const flaskNeckWidth = flaskBaseWidth * 0.27;

    const balanceW = Math.max(176, flaskBaseWidth * 1.48);
    const balanceH = Math.max(40, Math.min(62, usableH * 0.145));
    const balanceRect: Rect = {
      x: labCenterX - balanceW / 2,
      y: flaskBottomY + 2,
      w: balanceW,
      h: balanceH,
    };

    const plotLeft = Math.max(labCenterX + balanceW * 0.62 + 18, width * 0.49);
    const plotRight = width - Math.max(18, width * 0.03);
    const plotW = Math.max(220, plotRight - plotLeft);
    const plotH = Math.min(usableH * 0.88, 430);
    const plotY = topSafe + (usableH - plotH) * 0.48;

    return {
      width,
      height,
      isPortrait,
      labCenterX,
      buretteTopY,
      buretteBottomY,
      buretteWidth,
      stopcockY,
      tipY,
      flaskTopY,
      flaskBottomY,
      flaskBaseWidth,
      flaskNeckWidth,
      balanceRect,
      plotterRect: { x: plotLeft, y: plotY, w: plotW, h: plotH },
      stopcockHit: {
        x: labCenterX - 48,
        y: stopcockY - 28,
        w: 96,
        h: 56,
      },
      flaskHit: {
        x: labCenterX - flaskBaseWidth * 0.6,
        y: flaskTopY,
        w: flaskBaseWidth * 1.2,
        h: flaskBottomY - flaskTopY,
      },
    };
  }

  public resize(width: number, height: number): void {
    this.layout = this.computeLayout(width, height);
  }

  public render(sim: TitrationSimulation): void {
    const ctx = this.ctx;
    const L = this.layout;

    ctx.save();
    this.drawBackdrop(ctx, L, sim);
    this.drawBuretteStand(ctx, L);
    this.drawBalanceScale(ctx, L, sim);
    this.drawFallingStreamAndDrops(ctx, L, sim);
    this.drawErlenmeyerFlask(ctx, L, sim);
    this.drawBurette(ctx, L, sim);
    this.drawDraftStreaks(ctx, L, sim);
    this.drawPhPlotter(ctx, L, sim);
    this.drawSparkles(ctx, L, sim);
    ctx.restore();
  }

  private drawBackdrop(ctx: CanvasRenderingContext2D, L: LabLayout, sim: TitrationSimulation): void {
    // Sleek minimalist laboratory dark-slate studio gradient
    const bg = ctx.createRadialGradient(
      L.labCenterX,
      L.height * 0.38,
      20,
      L.width * 0.5,
      L.height * 0.5,
      Math.max(L.width, L.height) * 0.85
    );
    bg.addColorStop(0, '#16273b');
    bg.addColorStop(0.55, '#0e1928');
    bg.addColorStop(1, '#080e17');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, L.width, L.height);

    // Subtle scientific grid pattern on lab wall
    ctx.strokeStyle = 'rgba(148, 197, 255, 0.035)';
    ctx.lineWidth = 1;
    const step = 36;
    ctx.beginPath();
    for (let x = (L.labCenterX % step); x < L.width; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, L.height);
    }
    for (let y = 0; y < L.height; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(L.width, y);
    }
    ctx.stroke();

    // Lab bench surface horizon
    const benchY = L.balanceRect.y + L.balanceRect.h - 4;
    const benchGrad = ctx.createLinearGradient(0, benchY, 0, L.height);
    benchGrad.addColorStop(0, '#172536');
    benchGrad.addColorStop(0.15, '#101b29');
    benchGrad.addColorStop(1, '#09101a');
    ctx.fillStyle = benchGrad;
    ctx.fillRect(0, benchY, L.width, L.height - benchY);

    ctx.strokeStyle = 'rgba(148, 210, 255, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, benchY);
    ctx.lineTo(L.width, benchY);
    ctx.stroke();

    // Soft indicator bounce light on bench under flask
    const ind = sim.getIndicator();
    const glowGrad = ctx.createRadialGradient(
      L.labCenterX,
      L.flaskBottomY,
      8,
      L.labCenterX,
      L.flaskBottomY,
      L.flaskBaseWidth * 1.15
    );
    glowGrad.addColorStop(0, `rgba(${ind.r}, ${ind.g}, ${ind.b}, ${ind.state === 'clear' ? 0.12 : 0.28})`);
    glowGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glowGrad;
    ctx.fillRect(
      L.labCenterX - L.flaskBaseWidth * 1.2,
      L.flaskBottomY - 40,
      L.flaskBaseWidth * 2.4,
      90
    );
  }

  private drawBuretteStand(ctx: CanvasRenderingContext2D, L: LabLayout): void {
    const rodX = L.labCenterX - L.flaskBaseWidth * 0.72;
    const rodTop = L.buretteTopY - 12;
    const rodBottom = L.balanceRect.y + L.balanceRect.h;

    // Brushed steel vertical rod
    const rodGrad = ctx.createLinearGradient(rodX - 5, 0, rodX + 5, 0);
    rodGrad.addColorStop(0, '#334155');
    rodGrad.addColorStop(0.45, '#94a3b8');
    rodGrad.addColorStop(1, '#1e293b');
    ctx.fillStyle = rodGrad;
    ctx.fillRect(rodX - 4.5, rodTop, 9, rodBottom - rodTop);

    // Clamp arm holding the burette
    const clampY = L.buretteTopY + (L.buretteBottomY - L.buretteTopY) * 0.42;
    ctx.fillStyle = '#475569';
    ctx.fillRect(rodX - 7, clampY - 7, 14, 14);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(rodX + 5, clampY - 3, L.labCenterX - rodX - L.buretteWidth * 0.5 - 3, 6);

    // Clamp jaws around burette
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(L.labCenterX - L.buretteWidth * 0.56, clampY - 6);
    ctx.lineTo(L.labCenterX - L.buretteWidth * 0.56, clampY + 6);
    ctx.moveTo(L.labCenterX + L.buretteWidth * 0.56, clampY - 6);
    ctx.lineTo(L.labCenterX + L.buretteWidth * 0.56, clampY + 6);
    ctx.stroke();
  }

  private drawBurette(ctx: CanvasRenderingContext2D, L: LabLayout, sim: TitrationSimulation): void {
    const cx = L.labCenterX;
    const bw = L.buretteWidth;
    const left = cx - bw / 2;
    const right = cx + bw / 2;
    const topY = L.buretteTopY;
    const botY = L.buretteBottomY;
    const bodyH = botY - topY;

    // Liquid column inside burette (starts at 0.0 mL near top, drains down to 50.0 mL near bottom)
    const fracRemaining = Math.max(0, Math.min(1, 1 - sim.volumeAddedMl / MAX_BURETTE_ML));
    const liqTopY = topY + 12 + (1 - fracRemaining) * (bodyH - 18);

    // Clear NaOH solution inside burette
    const liqGrad = ctx.createLinearGradient(left, 0, right, 0);
    liqGrad.addColorStop(0, 'rgba(125, 211, 252, 0.28)');
    liqGrad.addColorStop(0.35, 'rgba(224, 242, 254, 0.34)');
    liqGrad.addColorStop(0.8, 'rgba(56, 189, 248, 0.22)');
    liqGrad.addColorStop(1, 'rgba(186, 230, 253, 0.30)');
    ctx.fillStyle = liqGrad;
    ctx.fillRect(left + 2.5, liqTopY, bw - 5, botY - liqTopY + (L.tipY - botY) * 0.65);

    // Concave meniscus curve
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.92)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(left + 3, liqTopY - 2);
    ctx.quadraticCurveTo(cx, liqTopY + 5, right - 3, liqTopY - 2);
    ctx.stroke();

    // Meniscus readout callout arrow on right side of burette
    if (sim.screen === 'playing' || sim.screen === 'analyze') {
      const tagX = right + 10;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
      ctx.lineWidth = 1;
      const tagW = 68;
      const tagH = 20;
      const tagY = Math.max(topY + 4, Math.min(botY - tagH - 2, liqTopY - tagH / 2));
      this.roundRect(ctx, tagX, tagY, tagW, tagH, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#7dd3fc';
      ctx.font = '700 11px "Space Mono", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${sim.volumeAddedMl.toFixed(2)}mL`, tagX + 6, tagY + tagH / 2 + 0.5);

      // Pointer line to meniscus
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)';
      ctx.beginPath();
      ctx.moveTo(right + 1, liqTopY);
      ctx.lineTo(tagX, tagY + tagH / 2);
      ctx.stroke();
    }

    // Burette glass walls + taper to tip
    ctx.strokeStyle = 'rgba(226, 242, 255, 0.75)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    // Flared rim at top
    ctx.moveTo(left - 3, topY);
    ctx.lineTo(left, topY + 5);
    ctx.lineTo(left, botY);
    ctx.lineTo(cx - 3.5, L.tipY);
    ctx.moveTo(right + 3, topY);
    ctx.lineTo(right, topY + 5);
    ctx.lineTo(right, botY);
    ctx.lineTo(cx + 3.5, L.tipY);
    ctx.stroke();

    // Crystal glass specular reflections along burette tube
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(left + 4.5, topY + 8);
    ctx.lineTo(left + 4.5, botY - 4);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(right - 4, topY + 8);
    ctx.lineTo(right - 4, botY - 4);
    ctx.stroke();

    // Graduated tick marks (0 to 50 mL)
    ctx.font = '400 9px "Space Mono", monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let ml = 0; ml <= 50; ml += 2) {
      const y = topY + 12 + (ml / MAX_BURETTE_ML) * (bodyH - 18);
      const isMajor = ml % 10 === 0;
      const tickLen = isMajor ? bw * 0.42 : bw * 0.22;
      ctx.strokeStyle = isMajor ? 'rgba(226, 242, 255, 0.72)' : 'rgba(226, 242, 255, 0.34)';
      ctx.lineWidth = isMajor ? 1.2 : 0.9;
      ctx.beginPath();
      ctx.moveTo(left + 2, y);
      ctx.lineTo(left + 2 + tickLen, y);
      ctx.stroke();

      if (isMajor && !L.isPortrait) {
        ctx.fillStyle = 'rgba(186, 214, 240, 0.65)';
        ctx.fillText(`${ml}`, left - 5, y);
      }
    }

    // Warm Equivalence Indicator Light pulsing at the burette tip
    if (sim.tipGlow > 0.02) {
      const glowRadius = 18 + sim.tipGlow * 22;
      const tipGrad = ctx.createRadialGradient(cx, L.tipY, 1, cx, L.tipY, glowRadius);
      tipGrad.addColorStop(0, `rgba(254, 240, 138, ${0.85 * sim.tipGlow})`);
      tipGrad.addColorStop(0.45, `rgba(251, 191, 36, ${0.52 * sim.tipGlow})`);
      tipGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = tipGrad;
      ctx.beginPath();
      ctx.arc(cx, L.tipY, glowRadius, 0, Math.PI * 2);
      ctx.fill();

      // Tiny warm jewel LED ring on tip collar
      ctx.fillStyle = `rgba(254, 243, 199, ${0.5 + 0.5 * sim.tipGlow})`;
      ctx.beginPath();
      ctx.arc(cx, L.tipY - 2, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Interactive PTFE Glass Stopcock Valve
    this.drawStopcock(ctx, cx, L.stopcockY, bw, sim.valveOpen);
  }

  private drawStopcock(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    bw: number,
    valveOpen: number
  ): void {
    // Glass barrel collar
    ctx.fillStyle = 'rgba(30, 41, 59, 0.92)';
    ctx.strokeStyle = 'rgba(148, 210, 255, 0.7)';
    ctx.lineWidth = 1.6;
    this.roundRect(ctx, cx - bw * 0.56, cy - 7, bw * 1.12, 14, 4);
    ctx.fill();
    ctx.stroke();

    // Rotating PTFE valve handle (horizontal = closed 0, vertical = full stream 1)
    ctx.save();
    ctx.translate(cx + bw * 0.58, cy);
    const angle = valveOpen * (Math.PI / 2); // 0 rad (horizontal closed) -> PI/2 rad (vertical open)
    ctx.rotate(angle);

    // Stem & handle bar
    const handleColor = valveOpen > 0.65 ? '#38bdf8' : valveOpen > 0.05 ? '#34d399' : '#cbd5e1';
    ctx.fillStyle = handleColor;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.4;
    this.roundRect(ctx, -18, -4.5, 36, 9, 4.5);
    ctx.fill();
    ctx.stroke();

    // Center hub screw
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(0, 0, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawFallingStreamAndDrops(
    ctx: CanvasRenderingContext2D,
    L: LabLayout,
    sim: TitrationSimulation
  ): void {
    const cx = L.labCenterX;
    const liquidSurfaceY = this.getFlaskLiquidSurfaceY(L, sim);

    // Continuous laminar stream when valve >= 0.65
    if (sim.screen === 'playing' && sim.valveOpen >= 0.65 && sim.volumeAddedMl < MAX_BURETTE_ML) {
      const streamW = 2.2 + (sim.valveOpen - 0.65) * 4.2;
      const sway = sim.draftActive && sim.shieldTimer <= 0 ? Math.sin(sim.elapsed * 16) * 2.4 : 0;
      const grad = ctx.createLinearGradient(0, L.tipY, 0, liquidSurfaceY);
      grad.addColorStop(0, 'rgba(224, 242, 254, 0.92)');
      grad.addColorStop(1, 'rgba(125, 211, 252, 0.65)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = streamW;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, L.tipY + 1);
      ctx.quadraticCurveTo(cx + sway, (L.tipY + liquidSurfaceY) * 0.5, cx + sway * 0.5, liquidSurfaceY);
      ctx.stroke();
    }

    // Individual falling droplets
    for (const d of sim.fallingDrops) {
      const x = cx + d.x * 26;
      const y = L.tipY + 2 + d.y * (liquidSurfaceY - L.tipY - 2);
      ctx.fillStyle = 'rgba(224, 242, 254, 0.92)';
      ctx.beginPath();
      ctx.moveTo(x, y - d.radius * 1.45);
      ctx.quadraticCurveTo(x + d.radius, y, x, y + d.radius);
      ctx.quadraticCurveTo(x - d.radius, y, x, y - d.radius * 1.45);
      ctx.fill();

      // Tiny specular highlight on droplet
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.beginPath();
      ctx.arc(x - d.radius * 0.25, y, d.radius * 0.28, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private getFlaskLiquidSurfaceY(L: LabLayout, sim: TitrationSimulation): number {
    const neckEndY = L.flaskTopY + (L.flaskBottomY - L.flaskTopY) * 0.34;
    const bodyH = L.flaskBottomY - neckEndY;
    const fillFrac = Math.min(0.76, 0.34 + (sim.volumeAddedMl / MAX_BURETTE_ML) * 0.38);
    return L.flaskBottomY - bodyH * fillFrac;
  }

  private drawErlenmeyerFlask(
    ctx: CanvasRenderingContext2D,
    L: LabLayout,
    sim: TitrationSimulation
  ): void {
    const cx = L.labCenterX;
    const topY = L.flaskTopY;
    const botY = L.flaskBottomY;
    const neckHalf = L.flaskNeckWidth / 2;
    const baseHalf = L.flaskBaseWidth / 2;
    const neckEndY = topY + (botY - topY) * 0.34;
    const liqY = this.getFlaskLiquidSurfaceY(L, sim);

    // Helper path for the conical Erlenmeyer interior
    const traceFlaskPath = (inset = 0) => {
      ctx.beginPath();
      ctx.moveTo(cx - neckHalf + inset, topY);
      ctx.lineTo(cx - neckHalf + inset, neckEndY);
      ctx.lineTo(cx - baseHalf + inset, botY - 12);
      ctx.quadraticCurveTo(cx - baseHalf + inset, botY - inset, cx - baseHalf + 14 + inset, botY - inset);
      ctx.lineTo(cx + baseHalf - 14 - inset, botY - inset);
      ctx.quadraticCurveTo(cx + baseHalf - inset, botY - inset, cx + baseHalf - inset, botY - 12);
      ctx.lineTo(cx + neckHalf - inset, neckEndY);
      ctx.lineTo(cx + neckHalf - inset, topY);
    };

    // Clip to interior to render swirling phenolphthalein liquid & plumes
    ctx.save();
    traceFlaskPath(3);
    ctx.closePath();
    ctx.clip();

    const ind = sim.getIndicator();
    const tiltWave = Math.sin(sim.swirlAngle) * (2.2 + sim.swirlEnergy * 5.2);

    // Liquid body with animated wave surface
    const liqGrad = ctx.createLinearGradient(0, liqY, 0, botY);
    liqGrad.addColorStop(0, `rgba(${ind.r}, ${ind.g}, ${ind.b}, ${Math.min(0.95, ind.alpha * 0.85)})`);
    liqGrad.addColorStop(1, `rgba(${Math.max(0, ind.r - 22)}, ${Math.max(0, ind.g - 24)}, ${Math.max(0, ind.b - 12)}, ${Math.min(0.95, ind.alpha + 0.14)})`);

    ctx.fillStyle = liqGrad;
    ctx.beginPath();
    ctx.moveTo(cx - baseHalf - 10, botY + 10);
    ctx.lineTo(cx - baseHalf - 10, liqY + tiltWave);
    ctx.bezierCurveTo(
      cx - baseHalf * 0.35,
      liqY - tiltWave * 1.1,
      cx + baseHalf * 0.35,
      liqY + tiltWave * 1.1,
      cx + baseHalf + 10,
      liqY - tiltWave
    );
    ctx.lineTo(cx + baseHalf + 10, botY + 10);
    ctx.closePath();
    ctx.fill();

    // Animated transient phenolphthalein pink swirl plumes
    for (const p of sim.pinkPlumes) {
      const fade = Math.max(0, 1 - p.life / p.maxLife);
      const px = cx + Math.cos(p.angle) * p.x * baseHalf * 0.85;
      const py = liqY + p.y * (botY - liqY) * 0.8;
      const pr = p.radius * baseHalf * 0.65;
      const plumeGrad = ctx.createRadialGradient(px, py, 2, px, py, pr);
      plumeGrad.addColorStop(0, `rgba(244, 114, 182, ${p.alpha * fade})`);
      plumeGrad.addColorStop(0.6, `rgba(249, 168, 212, ${p.alpha * fade * 0.45})`);
      plumeGrad.addColorStop(1, 'rgba(249, 168, 212, 0)');
      ctx.fillStyle = plumeGrad;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Animated swirl ripples on liquid surface
    const liqHalfAtSurface =
      neckHalf + ((liqY - neckEndY) / Math.max(1, botY - neckEndY)) * (baseHalf - neckHalf);
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.32 + Math.min(0.35, sim.swirlEnergy * 0.25)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(cx, liqY, Math.max(8, liqHalfAtSurface - 4), 4.5 + sim.swirlEnergy * 2.2, 0, 0, Math.PI * 2);
    ctx.stroke();

    for (const r of sim.swirlRipples) {
      const t = r.life / r.maxLife;
      const rx = (0.2 + t * 0.78) * Math.max(10, liqHalfAtSurface - 4);
      const ry = 2 + t * 5;
      ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - t) * 0.55 * r.amplitude})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(cx, liqY + 1, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // Borosilicate glass outer outline
    traceFlaskPath(0);
    ctx.strokeStyle = 'rgba(226, 242, 255, 0.82)';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Flared flask lip at top
    ctx.strokeStyle = 'rgba(226, 242, 255, 0.9)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx - neckHalf - 4, topY);
    ctx.lineTo(cx + neckHalf + 4, topY);
    ctx.stroke();

    // Crystal glass reflections along left and right conical walls
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.36)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - neckHalf + 4, neckEndY + 6);
    ctx.lineTo(cx - baseHalf + 14, botY - 16);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx + neckHalf - 5, neckEndY + 10);
    ctx.lineTo(cx + baseHalf - 16, botY - 22);
    ctx.stroke();

    // Subtle volumetric graduation markings on flask wall
    ctx.strokeStyle = 'rgba(226, 242, 255, 0.42)';
    ctx.lineWidth = 1.1;
    const markYs = [botY - (botY - neckEndY) * 0.25, botY - (botY - neckEndY) * 0.5, botY - (botY - neckEndY) * 0.72];
    for (const my of markYs) {
      ctx.beginPath();
      ctx.moveTo(cx + 10, my);
      ctx.lineTo(cx + 22, my);
      ctx.stroke();
    }

    // Glass draft shield aura when player steadies the balance
    if (sim.shieldTimer > 0) {
      const shieldAlpha = Math.min(0.45, sim.shieldTimer * 0.25);
      ctx.strokeStyle = `rgba(52, 211, 153, ${shieldAlpha})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      this.roundRect(
        ctx,
        cx - baseHalf - 16,
        topY - 8,
        (baseHalf + 16) * 2,
        botY - topY + 14,
        10
      );
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  private drawBalanceScale(
    ctx: CanvasRenderingContext2D,
    L: LabLayout,
    sim: TitrationSimulation
  ): void {
    const b = L.balanceRect;

    // Stainless weighing pan
    ctx.fillStyle = '#64748b';
    this.roundRect(ctx, b.x + b.w * 0.12, b.y - 4, b.w * 0.76, 6, 3);
    ctx.fill();

    // Matte slate housing
    const bodyGrad = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
    bodyGrad.addColorStop(0, '#1e293b');
    bodyGrad.addColorStop(1, '#0f172a');
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = sim.draftActive && sim.shieldTimer <= 0 ? 'rgba(251, 191, 36, 0.8)' : 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 1.5;
    this.roundRect(ctx, b.x, b.y + 2, b.w, b.h - 2, 8);
    ctx.fill();
    ctx.stroke();

    // Digital LCD screen
    const lcdPad = 8;
    const lcdH = Math.max(22, b.h - 16);
    const lcdW = b.w - lcdPad * 2;
    const lcdX = b.x + lcdPad;
    const lcdY = b.y + (b.h - lcdH) / 2 + 1;

    ctx.fillStyle = '#07131e';
    this.roundRect(ctx, lcdX, lcdY, lcdW, lcdH, 4);
    ctx.fill();

    // Stability status dot + text
    const isUnstable = sim.draftActive && sim.shieldTimer <= 0;
    const isShielded = sim.shieldTimer > 0;
    const statusColor = isUnstable ? '#fbbf24' : isShielded ? '#34d399' : '#38bdf8';
    const statusLabel = isUnstable ? 'DRAFT' : isShielded ? 'SHIELD' : 'STABLE';

    ctx.fillStyle = statusColor;
    ctx.beginPath();
    ctx.arc(lcdX + 10, lcdY + lcdH / 2, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '700 9px "Space Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(statusLabel, lcdX + 16, lcdY + lcdH / 2 + 0.5);

    // Live mass readout
    ctx.fillStyle = isUnstable ? '#fde68a' : '#e0f2fe';
    const massFontSize = b.w < 190 ? 11 : L.isPortrait ? 12 : 14;
    ctx.font = `700 ${massFontSize}px "Space Mono", monospace`;
    ctx.textAlign = 'right';
    ctx.fillText(`${sim.balanceDisplayGrams.toFixed(2)} g`, lcdX + lcdW - 8, lcdY + lcdH / 2 + 0.5);
  }

  private drawDraftStreaks(
    ctx: CanvasRenderingContext2D,
    L: LabLayout,
    sim: TitrationSimulation
  ): void {
    if (sim.draftStreaks.length === 0) return;
    ctx.save();
    for (const st of sim.draftStreaks) {
      const x0 = st.x * L.width;
      const y0 = st.y * L.height;
      const len = st.length * L.width;
      const grad = ctx.createLinearGradient(x0, y0, x0 + len, y0);
      grad.addColorStop(0, 'rgba(186, 230, 253, 0)');
      grad.addColorStop(0.5, `rgba(186, 230, 253, ${st.alpha})`);
      grad.addColorStop(1, 'rgba(186, 230, 253, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(x0 + len * 0.5, y0 - 8, x0 + len, y0 + 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawPhPlotter(
    ctx: CanvasRenderingContext2D,
    L: LabLayout,
    sim: TitrationSimulation
  ): void {
    const p = L.plotterRect;
    const compact = p.w < 240 || p.h < 220;

    // Frosted glass instrument frame
    ctx.fillStyle = 'rgba(10, 18, 30, 0.84)';
    ctx.strokeStyle = 'rgba(148, 197, 255, 0.25)';
    ctx.lineWidth = 1.5;
    this.roundRect(ctx, p.x, p.y, p.w, p.h, 12);
    ctx.fill();
    ctx.stroke();

    // Header telemetry bar inside plotter
    const headerH = compact ? 38 : 48;
    ctx.fillStyle = 'rgba(15, 29, 46, 0.75)';
    this.roundRect(ctx, p.x + 1, p.y + 1, p.w - 2, headerH, 11);
    ctx.fill();

    // Live pH & Volume readouts
    const ind = sim.getIndicator();
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#94a3b8';
    ctx.font = `700 ${compact ? 10 : 11}px "Chakra Petch", sans-serif`;
    ctx.fillText('LIVE pH CURVE', p.x + 12, p.y + (compact ? 12 : 15));

    ctx.fillStyle = '#38bdf8';
    ctx.font = `700 ${compact ? 12 : 16}px "Space Mono", monospace`;
    ctx.fillText(`pH ${sim.currentPh.toFixed(2)}`, p.x + 12, p.y + (compact ? 27 : 33));

    // Right-aligned indicator color badge
    const badgeColor =
      ind.state === 'overshot'
        ? '#f43f5e'
        : ind.state === 'endpoint'
          ? '#f9a8d4'
          : ind.state === 'faint'
            ? '#fbcfe8'
            : '#cbd5e1';
    ctx.textAlign = 'right';
    ctx.fillStyle = badgeColor;
    ctx.font = `700 ${compact ? 9 : 11}px "Space Mono", monospace`;
    const shortLabel = compact
      ? ind.state === 'overshot'
        ? 'MAGENTA!'
        : ind.state === 'endpoint'
          ? 'PALE PINK'
          : ind.state === 'faint'
            ? 'FAINT PINK'
            : 'CLEAR'
      : ind.label;
    ctx.fillText(shortLabel, p.x + p.w - 12, p.y + (compact ? 27 : 33));

    ctx.fillStyle = '#cbd5e1';
    ctx.font = `700 ${compact ? 10 : 11}px "Space Mono", monospace`;
    ctx.fillText(`Vb ${sim.volumeAddedMl.toFixed(2)} mL`, p.x + p.w - 12, p.y + (compact ? 12 : 15));

    // Plot area bounds
    const padL = compact ? 30 : 42;
    const padR = 14;
    const padT = headerH + 14;
    const padB = compact ? 26 : 34;
    const gx = p.x + padL;
    const gy = p.y + padT;
    const gw = p.w - padL - padR;
    const gh = p.h - padT - padB;

    if (gw < 40 || gh < 40) return;

    const maxX = Math.max(40, Math.ceil((sim.volumeAddedMl + 5) / 10) * 10);
    const toX = (vMl: number) => gx + (Math.min(maxX, vMl) / maxX) * gw;
    const toY = (ph: number) => gy + (1 - Math.max(0, Math.min(14, ph)) / 14) * gh;

    // Phenolphthalein pale-pink transition band (pH 8.2 – 10.0)
    const y10 = toY(10.0);
    const y82 = toY(8.2);
    ctx.fillStyle = 'rgba(249, 168, 212, 0.14)';
    ctx.fillRect(gx, y10, gw, y82 - y10);

    // Dashed equivalence reference line at pH 8.2
    ctx.strokeStyle = 'rgba(249, 168, 212, 0.55)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(gx, y82);
    ctx.lineTo(gx + gw, y82);
    ctx.stroke();
    ctx.setLineDash([]);

    if (!compact) {
      ctx.fillStyle = 'rgba(249, 168, 212, 0.78)';
      ctx.font = '700 9px "Space Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText('Phenolphthalein 8.2', gx + gw - 4, y82 - 6);
    }

    // Gridlines (pH 0..14 every 2)
    ctx.strokeStyle = 'rgba(148, 197, 255, 0.12)';
    ctx.lineWidth = 1;
    ctx.font = '400 10px "Space Mono", monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let ph = 0; ph <= 14; ph += 2) {
      const y = toY(ph);
      ctx.beginPath();
      ctx.moveTo(gx, y);
      ctx.lineTo(gx + gw, y);
      ctx.stroke();
      if (!compact || ph % 4 === 0 || ph === 14) {
        ctx.fillText(`${ph}`, gx - 6, y);
      }
    }

    // Vertical gridlines (mL)
    const xStep = maxX <= 40 ? 10 : 15;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let v = 0; v <= maxX; v += xStep) {
      const x = toX(v);
      ctx.beginPath();
      ctx.moveTo(x, gy);
      ctx.lineTo(x, gy + gh);
      ctx.stroke();
      ctx.fillText(`${v}`, x, gy + gh + 5);
    }

    // Axis border
    ctx.strokeStyle = 'rgba(148, 197, 255, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(gx, gy, gw, gh);

    if (!compact) {
      ctx.fillStyle = '#64748b';
      ctx.font = '700 10px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('NaOH Added (mL)', gx + gw / 2, gy + gh + 18);
    }

    // Plotted live S-shaped titration curve
    if (sim.phHistory.length > 0) {
      const curveGrad = ctx.createLinearGradient(0, gy + gh, 0, gy);
      curveGrad.addColorStop(0, '#38bdf8');
      curveGrad.addColorStop(0.58, '#f9a8d4');
      curveGrad.addColorStop(0.8, '#e11d74');
      curveGrad.addColorStop(1, '#be123c');

      ctx.strokeStyle = curveGrad;
      ctx.lineWidth = 2.8;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i < sim.phHistory.length; i++) {
        const pt = sim.phHistory[i];
        const px = toX(pt.vMl);
        const py = toY(pt.ph);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      // Connect to exact current point
      const curX = toX(sim.volumeAddedMl);
      const curY = toY(sim.currentPh);
      ctx.lineTo(curX, curY);
      ctx.stroke();

      // Current glowing dot
      const dotColor =
        ind.state === 'overshot' ? '#fb7185' : ind.state === 'endpoint' ? '#fbcfe8' : '#7dd3fc';
      ctx.fillStyle = dotColor;
      ctx.beginPath();
      ctx.arc(curX, curY, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(curX, curY, 6.5 + Math.sin(sim.elapsed * 6) * 1.5, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  private drawSparkles(
    ctx: CanvasRenderingContext2D,
    L: LabLayout,
    sim: TitrationSimulation
  ): void {
    if (sim.sparkles.length === 0) return;
    const originX = L.labCenterX;
    const originY = (L.flaskTopY + L.flaskBottomY) * 0.52;

    ctx.save();
    for (const s of sim.sparkles) {
      if (s.life < 0) continue;
      ctx.globalAlpha = s.alpha;
      const px = originX + s.x;
      const py = originY + s.y;

      if (s.kind === 'ring') {
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(px, py, s.size, 0, Math.PI * 2);
        ctx.stroke();
      } else if (s.kind === 'star') {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(s.rotation);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        const rOuter = s.size;
        const rInner = s.size * 0.32;
        for (let i = 0; i < 8; i++) {
          const r = i % 2 === 0 ? rOuter : rInner;
          const a = (Math.PI * i) / 4;
          if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else {
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(px, py, s.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
  ): void {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }
}
