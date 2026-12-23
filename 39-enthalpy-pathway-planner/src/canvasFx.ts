interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
  kind: 'spark' | 'fume' | 'ring' | 'confetti';
  rotation?: number;
  vRot?: number;
}

interface FloatingPopup {
  x: number;
  y: number;
  vy: number;
  text: string;
  subtext?: string;
  color: string;
  bgColor: string;
  life: number;
  maxLife: number;
}

export interface SlotVisualInfo {
  slotIndex: number;
  x: number;
  y: number;
  w: number;
  h: number;
  occupied: boolean;
  fumeIntensity: number; // 0..1
  shielded: boolean;
  sabotageWarning: number; // 0..1 (1 = imminent)
  sabotaged: boolean;
}

export class TabletopCanvasFX {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private bgImg: HTMLImageElement;
  private bgLoaded = false;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private elapsed = 0;

  private particles: Particle[] = [];
  private popups: FloatingPopup[] = [];
  private dustMotes: Array<{ x: number; y: number; r: number; speed: number; phase: number }> = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = context;

    this.bgImg = new Image();
    this.bgImg.onload = () => {
      this.bgLoaded = true;
    };
    this.bgImg.src = 'assets/backgrounds/tabletop_parchment.png';

    for (let i = 0; i < 24; i++) {
      this.dustMotes.push({
        x: Math.random(),
        y: Math.random(),
        r: 1.2 + Math.random() * 2.0,
        speed: 0.006 + Math.random() * 0.012,
        phase: Math.random() * Math.PI * 2,
      });
    }

    this.resize();
  }

  public resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(320, window.innerWidth);
    this.height = Math.max(320, window.innerHeight);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  public spawnBurst(
    x: number,
    y: number,
    color: string,
    count = 14,
    kind: 'spark' | 'confetti' = 'spark'
  ): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = kind === 'confetti' ? 80 + Math.random() * 160 : 45 + Math.random() * 115;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (kind === 'confetti' ? 40 : 12),
        radius: kind === 'confetti' ? 4 + Math.random() * 3.5 : 2.5 + Math.random() * 3,
        alpha: 1,
        life: 0,
        maxLife: kind === 'confetti' ? 1.0 + Math.random() * 0.5 : 0.48 + Math.random() * 0.28,
        color,
        kind,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 8,
      });
    }
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      radius: 14,
      alpha: 0.75,
      life: 0,
      maxLife: 0.45,
      color,
      kind: 'ring',
    });
  }

  public spawnPopup(
    x: number,
    y: number,
    text: string,
    color = '#24585B',
    bgColor = '#FAF4E4',
    subtext?: string
  ): void {
    this.popups.push({
      x,
      y,
      vy: -42,
      text,
      subtext,
      color,
      bgColor,
      life: 0,
      maxLife: 1.45,
    });
  }

  public update(dt: number, slots: SlotVisualInfo[]): void {
    this.elapsed += dt;

    // Emit creeping fume mist from volatile slots
    for (const s of slots) {
      if (s.fumeIntensity > 0.05 && Math.random() < dt * (4 + s.fumeIntensity * 12)) {
        const rx = s.x + (Math.random() - 0.5) * s.w * 0.85;
        const ry = s.y + (Math.random() - 0.5) * s.h * 0.7;
        this.particles.push({
          x: rx,
          y: ry,
          vx: (Math.random() - 0.5) * 26,
          vy: -14 - Math.random() * 24,
          radius: 16 + Math.random() * 22 * s.fumeIntensity,
          alpha: 0.22 + s.fumeIntensity * 0.22,
          life: 0,
          maxLife: 1.4 + Math.random() * 0.9,
          color: '#4F7A5A',
          kind: 'fume',
        });
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      const progress = p.life / p.maxLife;
      if (p.kind === 'ring') {
        p.radius += dt * 135;
        p.alpha = 0.75 * (1 - progress);
      } else if (p.kind === 'fume') {
        p.x += p.vx * dt + Math.sin(this.elapsed * 2 + i) * 8 * dt;
        p.y += p.vy * dt;
        p.radius += dt * 12;
        p.alpha = (progress < 0.25 ? progress / 0.25 : 1 - (progress - 0.25) / 0.75) * 0.34;
      } else if (p.kind === 'confetti') {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 170 * dt;
        p.vx *= 0.985;
        p.rotation = (p.rotation ?? 0) + (p.vRot ?? 0) * dt;
        p.alpha = 1 - Math.pow(progress, 2);
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.94;
        p.vy *= 0.94;
        p.alpha = 1 - progress;
      }
    }

    // Update floating popups
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.life += dt;
      if (pop.life >= pop.maxLife) {
        this.popups.splice(i, 1);
        continue;
      }
      pop.y += pop.vy * dt;
      pop.vy *= 0.96;
    }
  }

  public render(slots: SlotVisualInfo[]): void {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // 1. Parchment tabletop background
    if (this.bgLoaded && this.bgImg.naturalWidth > 0) {
      const imgRatio = this.bgImg.naturalWidth / this.bgImg.naturalHeight;
      const viewRatio = this.width / this.height;
      let drawW = this.width;
      let drawH = this.height;
      let ox = 0;
      let oy = 0;
      if (viewRatio > imgRatio) {
        drawW = this.width;
        drawH = this.width / imgRatio;
        oy = (this.height - drawH) * 0.5;
      } else {
        drawH = this.height;
        drawW = this.height * imgRatio;
        ox = (this.width - drawW) * 0.5;
      }
      ctx.drawImage(this.bgImg, ox, oy, drawW, drawH);
    } else {
      ctx.fillStyle = '#F5EEDB';
      ctx.fillRect(0, 0, this.width, this.height);
    }

    // 2. Subtle animated elevation surveyor motes
    ctx.save();
    for (const m of this.dustMotes) {
      const mx = ((m.x + this.elapsed * m.speed * 0.35) % 1) * this.width;
      const my =
        ((m.y + Math.sin(this.elapsed * 0.6 + m.phase) * 0.015 + 1) % 1) *
        this.height;
      ctx.fillStyle = 'rgba(155, 118, 60, 0.16)';
      ctx.beginPath();
      ctx.arc(mx, my, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 3. Bold directional elevation pathway connectors between board slots
    if (slots.length >= 2) {
      ctx.save();
      for (let i = 0; i < slots.length - 1; i++) {
        const a = slots[i];
        const b = slots[i + 1];
        // Only draw horizontal connectors when slots are roughly on the same row
        const sameRow = Math.abs(a.y - b.y) < 40;
        if (!sameRow) continue;

        const startX = a.x + a.w * 0.5 + 3;
        const endX = b.x - b.w * 0.5 - 3;
        const midY = (a.y + b.y) * 0.5;
        if (endX - startX < 8) continue;

        const active = a.occupied && b.occupied;
        ctx.strokeStyle = active ? '#2A6B6E' : 'rgba(92, 71, 52, 0.38)';
        ctx.lineWidth = active ? 3.2 : 2.2;
        ctx.setLineDash([6, 4]);
        ctx.lineDashOffset = active ? -this.elapsed * 22 : 0;
        ctx.beginPath();
        ctx.moveTo(startX, midY);
        ctx.lineTo(endX - 6, midY);
        ctx.stroke();

        // Bold arrowhead
        ctx.setLineDash([]);
        ctx.fillStyle = active ? '#2A6B6E' : 'rgba(92, 71, 52, 0.45)';
        ctx.beginPath();
        ctx.moveTo(endX, midY);
        ctx.lineTo(endX - 9, midY - 6);
        ctx.lineTo(endX - 9, midY + 6);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // 4. Slot aura highlights (sabotage warning / shield / fumes)
    for (const s of slots) {
      if (s.sabotageWarning > 0) {
        const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 12);
        ctx.save();
        ctx.strokeStyle = `rgba(184, 59, 46, ${0.35 + pulse * 0.45})`;
        ctx.lineWidth = 3.5;
        ctx.strokeRect(
          s.x - s.w * 0.5 - 5,
          s.y - s.h * 0.5 - 5,
          s.w + 10,
          s.h + 10
        );
        ctx.restore();
      } else if (s.shielded) {
        ctx.save();
        ctx.strokeStyle = 'rgba(184, 134, 59, 0.42)';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(
          s.x - s.w * 0.5 - 4,
          s.y - s.h * 0.5 - 4,
          s.w + 8,
          s.h + 8
        );
        ctx.restore();
      }
    }

    // 5. Particles (fumes, sparks, rings, confetti)
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
      if (p.kind === 'fume') {
        const grad = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.radius);
        grad.addColorStop(0, 'rgba(72, 118, 78, 0.55)');
        grad.addColorStop(1, 'rgba(72, 118, 78, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'ring') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.kind === 'confetti') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation ?? 0);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.radius, -p.radius * 0.55, p.radius * 2, p.radius * 1.1);
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 6. Floating numeric enthalpy & cancellation popups
    for (const pop of this.popups) {
      const progress = pop.life / pop.maxLife;
      const alpha = progress < 0.15 ? progress / 0.15 : 1 - Math.pow((progress - 0.15) / 0.85, 2);
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.font = '700 15px "Space Mono", monospace';
      const metrics = ctx.measureText(pop.text);
      const padX = 12;
      const boxW = Math.max(88, metrics.width + padX * 2);
      const boxH = pop.subtext ? 42 : 28;
      const bx = pop.x - boxW * 0.5;
      const by = pop.y - boxH * 0.5;

      // Editorial pill plate
      ctx.fillStyle = pop.bgColor;
      ctx.strokeStyle = pop.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx, by, boxW, boxH, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = pop.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pop.text, pop.x, pop.subtext ? pop.y - 7 : pop.y + 1);

      if (pop.subtext) {
        ctx.font = '700 11px "Spectral", serif';
        ctx.fillStyle = '#4A3A2C';
        ctx.fillText(pop.subtext, pop.x, pop.y + 10);
      }
      ctx.restore();
    }
  }
}
