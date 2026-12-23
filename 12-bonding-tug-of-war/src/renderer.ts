import { ELEMENTS, getPolarityLabel, SANDBOX_ELEMENTS } from './chemistry';
import { LEVELS } from './levels';
import { BondingSimulation } from './simulation';
import { AtomEntity, BondEntity, UiButtonRect } from './types';

export class LabRenderer {
  public buttons: UiButtonRect[] = [];
  public isCoarsePointer = false;
  public showLevelMenu = false;
  public hoverButtonId: string | null = null;
  public muted = false;
  public completedLevels: number[] = [];

  render(ctx: CanvasRenderingContext2D, sim: BondingSimulation, w: number, h: number): void {
    this.buttons = [];
    ctx.save();

    // 1. Dynamic hue-shifting lab backdrop
    this.drawBackground(ctx, sim, w, h);

    // 2. World space layer (with camera + subtle screen shake)
    ctx.save();
    const shakeX = sim.screenShake > 0 ? (Math.random() - 0.5) * sim.screenShake : 0;
    const shakeY = sim.screenShake > 0 ? (Math.random() - 0.5) * sim.screenShake : 0;
    ctx.scale(sim.camZoom, sim.camZoom);
    ctx.translate(-sim.camX + shakeX, -sim.camY + shakeY);

    this.drawWorldGrid(ctx, sim);
    this.drawDampeners(ctx, sim);
    this.drawShockwaves(ctx, sim);
    this.drawProximityPreview(ctx, sim);
    this.drawBonds(ctx, sim);
    this.drawDragTether(ctx, sim);
    this.drawAtoms(ctx, sim);
    this.drawOperator(ctx, sim);
    this.drawParticles(ctx, sim);
    this.drawCallouts(ctx, sim);

    ctx.restore();

    // 3. Screen-space diegetic HUD & overlays
    if (sim.screen === 'title') {
      this.drawTitleOverlay(ctx, sim, w, h);
    } else {
      this.drawHud(ctx, sim, w, h);
      if (this.showLevelMenu) {
        this.drawLevelMenu(ctx, sim, w, h);
      } else if (sim.screen === 'level_complete') {
        this.drawLevelCompleteOverlay(ctx, sim, w, h);
      }
    }

    ctx.restore();
  }

  private drawBackground(
    ctx: CanvasRenderingContext2D,
    sim: BondingSimulation,
    w: number,
    h: number
  ): void {
    // Shift hue smoothly from deep lab indigo (222deg) toward serene bioluminescent teal (172deg)
    const hueA = 222 - sim.bgHueShift * 48;
    const hueB = 232 - sim.bgHueShift * 44;
    const satA = 46 + sim.bgHueShift * 14;
    const lightA = 8 + sim.bgHueShift * 4;
    const lightB = 13 + sim.bgHueShift * 5;

    const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
    grad.addColorStop(0, `hsl(${hueA.toFixed(1)}, ${satA.toFixed(1)}%, ${lightB.toFixed(1)}%)`);
    grad.addColorStop(1, `hsl(${hueB.toFixed(1)}, 48%, ${lightA.toFixed(1)}%)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle ambient stabilization aurora glow
    if (sim.bgHueShift > 0.05) {
      const aura = ctx.createRadialGradient(
        w * 0.5,
        h * 0.3,
        10,
        w * 0.5,
        h * 0.3,
        Math.max(w, h) * 0.65
      );
      aura.addColorStop(0, `rgba(52, 211, 153, ${(sim.bgHueShift * 0.14).toFixed(3)})`);
      aura.addColorStop(1, 'rgba(52, 211, 153, 0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, w, h);
    }
  }

  private drawWorldGrid(ctx: CanvasRenderingContext2D, sim: BondingSimulation): void {
    const step = 64;
    const worldW = sim.level.worldWidth;
    const worldH = sim.level.worldHeight;

    ctx.save();
    // Minor grid
    ctx.strokeStyle = `rgba(148, 163, 184, ${(0.06 + sim.bgHueShift * 0.03).toFixed(3)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= worldW; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, worldH);
    }
    for (let y = 0; y <= worldH; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(worldW, y);
    }
    ctx.stroke();

    // Major crosshairs every 4 cells
    ctx.strokeStyle = `rgba(56, 189, 248, ${(0.1 + sim.bgHueShift * 0.06).toFixed(3)})`;
    ctx.beginPath();
    for (let x = step * 2; x < worldW; x += step * 4) {
      for (let y = step * 2; y < worldH; y += step * 4) {
        ctx.moveTo(x - 6, y);
        ctx.lineTo(x + 6, y);
        ctx.moveTo(x, y - 6);
        ctx.lineTo(x, y + 6);
      }
    }
    ctx.stroke();

    // Subtle lab chamber border
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 64, worldW - 36, worldH - 120);
    ctx.restore();
  }

  private drawDampeners(ctx: CanvasRenderingContext2D, sim: BondingSimulation): void {
    for (const d of sim.dampeners) {
      ctx.save();
      ctx.translate(d.x, d.y);

      const pulse = 1 + Math.sin(d.pulsePhase) * 0.035;
      const r = d.radius * pulse;

      // Soft field fill
      const grad = ctx.createRadialGradient(0, 0, 8, 0, 0, r);
      grad.addColorStop(0, 'rgba(45, 212, 191, 0.22)');
      grad.addColorStop(0.75, 'rgba(45, 212, 191, 0.08)');
      grad.addColorStop(1, 'rgba(45, 212, 191, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();

      // Dashed outer boundary ring
      ctx.strokeStyle = 'rgba(45, 212, 191, 0.55)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Hexagonal emitter core
      ctx.fillStyle = '#0f292e';
      ctx.strokeStyle = '#2dd4bf';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const ang = (Math.PI / 3) * i + d.pulsePhase * 0.2;
        const hx = Math.cos(ang) * 14;
        const hy = Math.sin(ang) * 14;
        if (i === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#5eead4';
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  private drawShockwaves(ctx: CanvasRenderingContext2D, sim: BondingSimulation): void {
    for (const sw of sim.shockwaves) {
      ctx.save();
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = Math.max(0, sw.alpha * 0.75);
      ctx.lineWidth = sw.dampened ? 2.5 : 4;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawProximityPreview(ctx: CanvasRenderingContext2D, sim: BondingSimulation): void {
    if (sim.screen !== 'playing' || sim.dragAtomId !== null) return;
    const pair = sim.getNearestAtomPairToOperator(230);
    if (!pair) return;
    const [a, b] = pair;
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  private drawDragTether(ctx: CanvasRenderingContext2D, sim: BondingSimulation): void {
    if (sim.dragAtomId === null) return;
    const a = sim.getAtomById(sim.dragAtomId);
    if (!a) return;

    const targetAtom = sim.hoverAtomId !== null && sim.hoverAtomId !== a.id
      ? sim.getAtomById(sim.hoverAtomId)
      : null;
    const tx = targetAtom ? targetAtom.x : sim.pointerWorldX;
    const ty = targetAtom ? targetAtom.y : sim.pointerWorldY;

    ctx.save();
    ctx.strokeStyle = targetAtom ? '#34d399' : '#38bdf8';
    ctx.lineWidth = targetAtom ? 4 : 2.5;
    ctx.setLineDash(targetAtom ? [] : [8, 6]);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(tx, ty);
    ctx.stroke();
    ctx.setLineDash([]);

    if (targetAtom) {
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.65)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(targetAtom.x, targetAtom.y, targetAtom.radius + 14, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawBonds(ctx: CanvasRenderingContext2D, sim: BondingSimulation): void {
    for (const bond of sim.bonds) {
      const a = sim.getAtomById(bond.atomA);
      const b = sim.getAtomById(bond.atomB);
      if (!a || !b) continue;
      this.drawSingleBond(ctx, sim, bond, a, b);
    }
  }

  private drawSingleBond(
    ctx: CanvasRenderingContext2D,
    sim: BondingSimulation,
    bond: BondEntity,
    a: AtomEntity,
    b: AtomEntity
  ): void {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dist = Math.hypot(dx, dy) || 1;
    const angle = Math.atan2(dy, dx);

    // Determine color: smoothly blend from calm blue/polar indigo -> hazard orange on stress
    const stressT = Math.min(1, bond.stress * 1.15);
    const baseColor =
      bond.polarity === 'ionic'
        ? [249, 115, 22] // hazard orange
        : bond.polarity === 'polar'
          ? [99, 102, 241] // electric indigo
          : [56, 189, 248]; // calm cyan-blue
    const hazardColor = [249, 115, 22];
    const r = Math.round(baseColor[0] + (hazardColor[0] - baseColor[0]) * stressT);
    const g = Math.round(baseColor[1] + (hazardColor[1] - baseColor[1]) * stressT);
    const bl = Math.round(baseColor[2] + (hazardColor[2] - baseColor[2]) * stressT);
    const mainRgb = `${r}, ${g}, ${bl}`;

    const wobbleOffset =
      bond.wobbleAmp > 0.2 ? Math.sin(sim.elapsed * 26 + bond.id * 1.7) * bond.wobbleAmp : 0;

    // Skew factor: 0 = symmetric, positive = cloud bulges toward B, negative = toward A
    const skewAmount = bond.pullDir * Math.min(0.42, bond.deltaEN * 0.22);
    const cloudCenterX = dist * (0.5 + skewAmount * 0.55);

    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.rotate(angle);

    // 1. Stretchy glowing electron cloud envelope (asymmetric pear/peanut shape)
    const bulbA = (18 + bond.order * 5) * (1 - skewAmount * 0.85);
    const bulbB = (18 + bond.order * 5) * (1 + skewAmount * 0.95);
    const waist = (13 + bond.order * 4) + Math.abs(wobbleOffset) * 0.3;

    // Outer glow cloud
    const cloudGrad = ctx.createLinearGradient(0, 0, dist, 0);
    if (bond.pullDir > 0) {
      cloudGrad.addColorStop(0, `rgba(${mainRgb}, 0.14)`);
      cloudGrad.addColorStop(0.55, `rgba(${mainRgb}, 0.34)`);
      cloudGrad.addColorStop(1, `rgba(${mainRgb}, 0.52)`);
    } else if (bond.pullDir < 0) {
      cloudGrad.addColorStop(0, `rgba(${mainRgb}, 0.52)`);
      cloudGrad.addColorStop(0.45, `rgba(${mainRgb}, 0.34)`);
      cloudGrad.addColorStop(1, `rgba(${mainRgb}, 0.14)`);
    } else {
      cloudGrad.addColorStop(0, `rgba(${mainRgb}, 0.28)`);
      cloudGrad.addColorStop(0.5, `rgba(${mainRgb}, 0.40)`);
      cloudGrad.addColorStop(1, `rgba(${mainRgb}, 0.28)`);
    }

    ctx.fillStyle = cloudGrad;
    ctx.beginPath();
    ctx.moveTo(a.radius * 0.55, -bulbA * 0.55);
    ctx.bezierCurveTo(
      dist * 0.32,
      -bulbA + wobbleOffset * 0.7,
      dist * 0.68,
      -bulbB + wobbleOffset * 0.7,
      dist - b.radius * 0.55,
      -bulbB * 0.55
    );
    ctx.lineTo(dist - b.radius * 0.55, bulbB * 0.55);
    ctx.bezierCurveTo(
      dist * 0.68,
      bulbB + wobbleOffset * 0.7,
      dist * 0.32,
      bulbA + wobbleOffset * 0.7,
      a.radius * 0.55,
      bulbA * 0.55
    );
    ctx.closePath();
    ctx.fill();

    // Cloud highlight outline
    ctx.strokeStyle = `rgba(${mainRgb}, ${bond.id === sim.hoverBondId ? 0.9 : 0.45})`;
    ctx.lineWidth = bond.id === sim.hoverBondId ? 2.5 : 1.5;
    ctx.stroke();

    // 2. Shared electron-pair tracks (1, 2, or 3 parallel glowing strands)
    const spacing = bond.order === 1 ? 0 : bond.order === 2 ? 9 : 8.5;
    for (let k = 0; k < bond.order; k++) {
      const trackY = (k - (bond.order - 1) / 2) * spacing;
      ctx.strokeStyle = `rgba(${mainRgb}, 0.85)`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(a.radius * 0.75, trackY);
      ctx.quadraticCurveTo(cloudCenterX, trackY + wobbleOffset, dist - b.radius * 0.75, trackY);
      ctx.stroke();

      // Two orbiting shared electrons per bond order, pulled toward higher EN atom
      for (let eIdx = 0; eIdx < 2; eIdx++) {
        const phase = bond.electronPhase + k * 2.1 + eIdx * Math.PI;
        const rawT = 0.5 + Math.sin(phase) * 0.28;
        // Bias t toward the higher electronegativity atom
        const biasedT = Math.max(0.2, Math.min(0.8, rawT + skewAmount * 0.42));
        const ex = biasedT * dist;
        const ey = trackY + Math.cos(phase) * 3.2 + wobbleOffset * (1 - Math.abs(biasedT - 0.5) * 2);

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex, ey, 3.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(${mainRgb}, 0.9)`;
        ctx.beginPath();
        ctx.arc(ex, ey, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 3. Live Dipole Arrow (+---> from low EN to high EN)
    if (bond.pullDir !== 0 && bond.deltaEN >= 0.4) {
      const arrowY = -(Math.max(bulbA, bulbB) + 15);
      const halfLen = Math.min(34, dist * 0.24);
      const midX = dist * 0.5;
      const startX = bond.pullDir > 0 ? midX - halfLen : midX + halfLen;
      const endX = bond.pullDir > 0 ? midX + halfLen : midX - halfLen;
      const dir = bond.pullDir;

      ctx.strokeStyle = bond.polarity === 'ionic' ? '#fb923c' : '#e0e7ff';
      ctx.fillStyle = bond.polarity === 'ionic' ? '#fb923c' : '#e0e7ff';
      ctx.lineWidth = 2.2;

      // Shaft
      ctx.beginPath();
      ctx.moveTo(startX, arrowY);
      ctx.lineTo(endX, arrowY);
      ctx.stroke();

      // Plus-tail crossbar (δ+ end)
      const crossX = startX + dir * 7;
      ctx.beginPath();
      ctx.moveTo(crossX, arrowY - 5);
      ctx.lineTo(crossX, arrowY + 5);
      ctx.stroke();

      // Arrowhead (δ- end)
      ctx.beginPath();
      ctx.moveTo(endX, arrowY);
      ctx.lineTo(endX - dir * 8, arrowY - 4.5);
      ctx.lineTo(endX - dir * 8, arrowY + 4.5);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();

    // 4. Upright world-space ΔEN & polarity pill + δ+/δ- tags
    const mx = (a.x + b.x) * 0.5;
    const my = (a.y + b.y) * 0.5;
    const perpX = -dy / dist;
    const perpY = dx / dist;
    // Always place badge cleanly below/away from the dipole arrow and atom valence labels
    const labelSign = perpY >= 0 ? 1 : -1;
    const lx = mx + perpX * (waist + 36) * labelSign;
    const ly = my + perpY * (waist + 36) * labelSign;

    const pillText = `ΔEN ${bond.deltaEN.toFixed(1)} · ${getPolarityLabel(bond.polarity)}`;
    ctx.save();
    ctx.font = '700 11px SpaceMono, monospace';
    const tw = ctx.measureText(pillText).width;
    const pw = tw + 14;
    const ph = 20;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
    ctx.strokeStyle = `rgba(${mainRgb}, 0.85)`;
    ctx.lineWidth = 1.4;
    roundRect(ctx, lx - pw * 0.5, ly - ph * 0.5, pw, ph, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = bond.polarity === 'ionic' ? '#fdba74' : '#e2e8f0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pillText, lx, ly + 0.5);

    // Draw δ+ and δ- badges near the atoms for polar/ionic bonds
    if (bond.pullDir !== 0 && bond.deltaEN >= 0.4) {
      const plusAtom = bond.pullDir > 0 ? a : b;
      const minusAtom = bond.pullDir > 0 ? b : a;
      ctx.font = '700 12px ChakraPetch, sans-serif';
      ctx.fillStyle = '#38bdf8';
      ctx.fillText('δ+', plusAtom.x, plusAtom.y - plusAtom.radius - 20);
      ctx.fillStyle = bond.polarity === 'ionic' ? '#fb923c' : '#c084fc';
      ctx.fillText('δ−', minusAtom.x, minusAtom.y - minusAtom.radius - 20);
    }

    ctx.restore();
  }

  private drawAtoms(ctx: CanvasRenderingContext2D, sim: BondingSimulation): void {
    for (const atom of sim.atoms) {
      const def = ELEMENTS[atom.element];
      const isHovered = atom.id === sim.hoverAtomId || atom.id === sim.dragAtomId;

      ctx.save();
      ctx.translate(atom.x, atom.y);

      // Outer glow halo
      const haloColor = atom.isOverbonded
        ? 'rgba(239, 68, 68, 0.42)'
        : atom.isSatisfied
          ? 'rgba(52, 211, 153, 0.36)'
          : def.glowColor;
      const haloR = atom.radius + (atom.isSatisfied ? 22 + Math.sin(atom.pulseTimer) * 3 : 16);
      const halo = ctx.createRadialGradient(0, 0, atom.radius * 0.4, 0, 0, haloR);
      halo.addColorStop(0, haloColor);
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, haloR, 0, Math.PI * 2);
      ctx.fill();

      // Valence shell ring
      const shellR = atom.radius + 10;
      ctx.strokeStyle = atom.isOverbonded
        ? '#f97316'
        : atom.isSatisfied
          ? '#34d399'
          : isHovered
            ? '#38bdf8'
            : 'rgba(148, 163, 184, 0.42)';
      ctx.lineWidth = atom.isSatisfied || isHovered ? 2.4 : 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, shellR, 0, Math.PI * 2);
      ctx.stroke();

      // Valence electron slots around the ring (2 for H, 8 for octet elements)
      const slots = def.targetShell;
      const filled = Math.min(slots, atom.totalElectrons);
      const overflow = Math.max(0, atom.totalElectrons - slots);
      for (let i = 0; i < slots; i++) {
        const ang = (Math.PI * 2 * i) / slots - Math.PI / 2 + sim.elapsed * 0.25;
        const sx = Math.cos(ang) * shellR;
        const sy = Math.sin(ang) * shellR;

        if (i < filled) {
          ctx.fillStyle = atom.isOverbonded
            ? '#f97316'
            : atom.isSatisfied
              ? '#34d399'
              : '#7dd3fc';
          ctx.beginPath();
          ctx.arc(sx, sy, 3.6, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Empty valence slot socket
          ctx.fillStyle = '#0f172a';
          ctx.strokeStyle = 'rgba(226, 232, 240, 0.65)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(sx, sy, 3.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }

      // Show extra over-bonded hazard sparks
      for (let i = 0; i < overflow; i++) {
        const ang = (Math.PI * 2 * i) / Math.max(1, overflow) + sim.elapsed * 3.5;
        const sx = Math.cos(ang) * (shellR + 7);
        const sy = Math.sin(ang) * (shellR + 7);
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(sx, sy, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Core sphere with crisp radial gradient
      const coreGrad = ctx.createRadialGradient(
        -atom.radius * 0.3,
        -atom.radius * 0.3,
        2,
        0,
        0,
        atom.radius
      );
      coreGrad.addColorStop(0, def.accentColor);
      coreGrad.addColorStop(0.55, def.coreColor);
      coreGrad.addColorStop(1, '#0f172a');
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(0, 0, atom.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = atom.isSatisfied
        ? '#34d399'
        : atom.isOverbonded
          ? '#ef4444'
          : isHovered
            ? '#ffffff'
            : 'rgba(255,255,255,0.45)';
      ctx.lineWidth = isHovered ? 2.8 : 1.8;
      ctx.stroke();

      // Element Symbol
      ctx.fillStyle = '#ffffff';
      ctx.font = `700 ${atom.radius > 30 ? 20 : 17}px ChakraPetch, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(atom.element, 0, -4);

      // Electronegativity value inside lower core
      ctx.fillStyle = 'rgba(241, 245, 249, 0.92)';
      ctx.font = '700 10px SpaceMono, monospace';
      ctx.fillText(`EN ${def.electronegativity.toFixed(1)}`, 0, 12);

      // Valence progress pill beneath atom (e.g. "6/8 e-")
      const statusText = atom.isOverbonded
        ? `${atom.totalElectrons}/${def.targetShell} !`
        : `${atom.totalElectrons}/${def.targetShell} e⁻`;
      ctx.font = '700 10px SpaceMono, monospace';
      ctx.fillStyle = atom.isOverbonded
        ? '#fb923c'
        : atom.isSatisfied
          ? '#34d399'
          : '#94a3b8';
      ctx.fillText(statusText, 0, shellR + 14);

      ctx.restore();
    }
  }

  private drawOperator(ctx: CanvasRenderingContext2D, sim: BondingSimulation): void {
    const op = sim.operator;
    ctx.save();
    ctx.translate(op.x, op.y);

    // Outer magnetic tether ring
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, op.radius + 7 + Math.sin(sim.elapsed * 5) * 1.5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.rotate(op.angle);

    // Thruster glow
    if (op.thrust > 0.05) {
      const tLen = 10 + op.thrust * 18;
      const tGrad = ctx.createLinearGradient(-op.radius, 0, -op.radius - tLen, 0);
      tGrad.addColorStop(0, 'rgba(56, 189, 248, 0.85)');
      tGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = tGrad;
      ctx.beginPath();
      ctx.moveTo(-op.radius + 4, -6);
      ctx.lineTo(-op.radius - tLen, 0);
      ctx.lineTo(-op.radius + 4, 6);
      ctx.closePath();
      ctx.fill();
    }

    // Sleek vector tether-operator hull
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(op.radius + 4, 0);
    ctx.lineTo(-op.radius + 4, -op.radius * 0.78);
    ctx.lineTo(-op.radius * 0.45, 0);
    ctx.lineTo(-op.radius + 4, op.radius * 0.78);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner core beacon
    ctx.fillStyle = sim.activeTool === 'dampener' ? '#2dd4bf' : sim.activeTool === 'break' ? '#fb923c' : '#7dd3fc';
    ctx.beginPath();
    ctx.arc(2, 0, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawParticles(ctx: CanvasRenderingContext2D, sim: BondingSimulation): void {
    for (const p of sim.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawCallouts(ctx: CanvasRenderingContext2D, sim: BondingSimulation): void {
    for (const c of sim.callouts) {
      const alpha = Math.min(1, (c.life / c.maxLife) * 1.4);
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 15px ChakraPetch, sans-serif';
      ctx.fillStyle = '#0b1120';
      ctx.fillText(c.text, c.x + 1, c.y + 1);
      ctx.fillStyle = c.color;
      ctx.fillText(c.text, c.x, c.y);

      if (c.subtext) {
        ctx.font = '700 11px SpaceMono, monospace';
        ctx.fillStyle = '#e2e8f0';
        ctx.fillText(c.subtext, c.x, c.y + 16);
      }
      ctx.restore();
    }
  }

  private drawHud(
    ctx: CanvasRenderingContext2D,
    sim: BondingSimulation,
    w: number,
    h: number
  ): void {
    const isCompact = w < 900;
    const pad = isCompact ? 12 : 18;
    // Leave top-left breathing room on phones for host Play menu
    const topLeftSafe = this.isCoarsePointer ? 60 : pad;

    // --- Top-Left: Level Badge ---
    const levelLabel = sim.level.title;
    ctx.save();
    ctx.font = `700 ${isCompact ? 14 : 16}px ChakraPetch, sans-serif`;
    const lvlW = Math.min(w * 0.34, ctx.measureText(levelLabel).width + 28);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
    ctx.lineWidth = 1.5;
    roundRect(ctx, topLeftSafe, pad, lvlW, 38, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(levelLabel, topLeftSafe + 14, pad + 19);

    // --- Top-Center: Target Molecule Pills ---
    if (sim.targets.length > 0) {
      const pillH = 36;
      const gap = 8;
      const pillWidths = sim.targets.map((t) => {
        ctx.font = '700 14px SpaceMono, monospace';
        return Math.max(76, ctx.measureText(`${t.formula} ○`).width + 24);
      });
      const totalW = pillWidths.reduce((a, b) => a + b, 0) + gap * (sim.targets.length - 1);
      let startX = Math.max(topLeftSafe + lvlW + 12, (w - totalW) * 0.5);
      // Avoid colliding with top-right buttons
      const rightReserve = 240;
      if (startX + totalW > w - rightReserve) {
        startX = Math.max(topLeftSafe + lvlW + 8, w - rightReserve - totalW);
      }

      sim.targets.forEach((t, i) => {
        const pw = pillWidths[i];
        ctx.fillStyle = t.satisfied ? 'rgba(16, 185, 129, 0.24)' : 'rgba(15, 23, 42, 0.84)';
        ctx.strokeStyle = t.satisfied ? '#34d399' : 'rgba(148, 163, 184, 0.45)';
        ctx.lineWidth = t.satisfied ? 2 : 1.4;
        roundRect(ctx, startX, pad + 1, pw, pillH, 18);
        ctx.fill();
        ctx.stroke();

        ctx.font = '700 14px SpaceMono, monospace';
        ctx.fillStyle = t.satisfied ? '#6ee7b7' : '#e2e8f0';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${t.formula} ${t.satisfied ? '✓' : '○'}`, startX + pw * 0.5, pad + 19);
        startX += pw + gap;
      });
    }

    // --- Top-Right: Score + Levels + Reset + Audio ---
    const btnH = 38;
    let rx = w - pad;

    const muteBtn = this.addButton(rx - 44, pad, 44, btnH, 'mute', this.muted ? '🔇' : '🔊');
    rx -= 52;
    const resetBtn = this.addButton(rx - 44, pad, 44, btnH, 'reset', '↺');
    rx -= 52;
    const levelsBtn = this.addButton(rx - 74, pad, 74, btnH, 'levels', 'LABS');
    rx -= 82;

    // Score plate
    const scoreStr = `PTS ${sim.score}`;
    ctx.font = '700 14px SpaceMono, monospace';
    const scoreW = Math.max(82, ctx.measureText(scoreStr).width + 20);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 1.4;
    roundRect(ctx, rx - scoreW, pad, scoreW, btnH, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(scoreStr, rx - scoreW * 0.5, pad + 19);

    this.drawUiButton(ctx, muteBtn);
    this.drawUiButton(ctx, resetBtn);
    this.drawUiButton(ctx, levelsBtn);

    // --- Bottom-Left: Polarity Legend & Minimal Onboarding Hint ---
    const botY = h - pad - 46;
    if (!sim.level.isSandbox) {
      const hintText = this.isCoarsePointer
        ? 'Drag atom→atom to bond · Tap space to glide'
        : sim.level.hint;
      ctx.font = `400 ${isCompact ? 12 : 13}px ChakraPetch, sans-serif`;
      const maxHintW = Math.max(240, w - 380);
      const clippedHint = truncateText(ctx, hintText, maxHintW - 24);
      const plateW = Math.min(maxHintW, ctx.measureText(clippedHint).width + 24);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
      ctx.lineWidth = 1.2;
      roundRect(ctx, pad, botY + 8, plateW, 38, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#cbd5e1';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(clippedHint, pad + 12, botY + 27);
    } else {
      // Sandbox Element Spawner Strip
      let sx = pad;
      const elBtnW = isCompact ? 38 : 44;
      for (const el of SANDBOX_ELEMENTS) {
        const def = ELEMENTS[el];
        const b = this.addButton(sx, botY, elBtnW, 44, `spawn_${el}`, `+${el}`, undefined, false, false, def.coreColor);
        this.drawUiButton(ctx, b);
        sx += elBtnW + 6;
      }
    }

    // --- Bottom-Right: Tactile Tool Buttons (Bond, Break, Dampener) ---
    let bx = w - pad;
    const dampLabel = sim.level.isSandbox ? 'DAMPEN ∞' : `DAMPEN (${sim.dampenerCharges})`;
    const dampW = isCompact ? 102 : 118;
    const dampBtn = this.addButton(
      bx - dampW,
      botY,
      dampW,
      44,
      'tool_dampener',
      dampLabel,
      undefined,
      sim.activeTool === 'dampener',
      sim.dampenerCharges <= 0 && !sim.level.isSandbox,
      '#2dd4bf'
    );
    bx -= dampW + 8;

    const breakW = isCompact ? 76 : 86;
    const breakBtn = this.addButton(
      bx - breakW,
      botY,
      breakW,
      44,
      'tool_break',
      'BREAK',
      undefined,
      sim.activeTool === 'break',
      false,
      '#f97316'
    );
    bx -= breakW + 8;

    const bondW = isCompact ? 76 : 86;
    const bondBtn = this.addButton(
      bx - bondW,
      botY,
      bondW,
      44,
      'tool_tether',
      'BOND',
      undefined,
      sim.activeTool === 'tether',
      false,
      '#38bdf8'
    );

    this.drawUiButton(ctx, dampBtn);
    this.drawUiButton(ctx, breakBtn);
    this.drawUiButton(ctx, bondBtn);

    // Compact Polarity Scale Pill above bottom-right buttons on desktop
    if (!isCompact) {
      const legText = 'ΔEN: <0.4 Nonpolar  |  0.4–1.6 Polar  |  ≥1.7 Ionic Pull';
      ctx.font = '700 11px SpaceMono, monospace';
      const lw = ctx.measureText(legText).width + 20;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
      ctx.lineWidth = 1;
      roundRect(ctx, w - pad - lw, botY - 28, lw, 22, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#94a3b8';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(legText, w - pad - lw * 0.5, botY - 17);
    }

    ctx.restore();
  }

  private drawTitleOverlay(
    ctx: CanvasRenderingContext2D,
    _sim: BondingSimulation,
    w: number,
    h: number
  ): void {
    ctx.save();
    // Soft vignette over live animated molecular playground
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, 80, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
    vig.addColorStop(0, 'rgba(11, 17, 32, 0.52)');
    vig.addColorStop(1, 'rgba(11, 17, 32, 0.86)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.46;
    const isSmall = h < 480 || w < 700;

    // Chemistry badge pill
    const badge = 'HS CHEMISTRY · COVALENT BONDING & POLARITY';
    ctx.font = `700 ${isSmall ? 11 : 13}px SpaceMono, monospace`;
    const bw = ctx.measureText(badge).width + 26;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.lineWidth = 1.5;
    roundRect(ctx, cx - bw * 0.5, cy - (isSmall ? 95 : 126), bw, 28, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#7dd3fc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badge, cx, cy - (isSmall ? 81 : 112));

    // Main Title
    ctx.font = `700 ${isSmall ? 34 : 52}px ChakraPetch, sans-serif`;
    ctx.fillStyle = '#0b1120';
    ctx.fillText('BONDING TUG OF WAR', cx + 2, cy - (isSmall ? 46 : 62) + 2);
    ctx.fillStyle = '#f8fafc';
    ctx.fillText('BONDING TUG OF WAR', cx, cy - (isSmall ? 46 : 62));

    // Subtitle
    ctx.font = `400 ${isSmall ? 14 : 18}px ChakraPetch, sans-serif`;
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(
      'Share electron pairs, satisfy octets, and balance electronegativity pull.',
      cx,
      cy - (isSmall ? 12 : 16)
    );

    // Primary PLAY button & SANDBOX button
    const btnW = isSmall ? 164 : 190;
    const btnH = isSmall ? 48 : 54;
    const playBtn = this.addButton(
      cx - btnW - 10,
      cy + (isSmall ? 18 : 26),
      btnW,
      btnH,
      'start_play',
      'START LAB',
      undefined,
      true,
      false,
      '#38bdf8'
    );
    const sandboxBtn = this.addButton(
      cx + 10,
      cy + (isSmall ? 18 : 26),
      btnW,
      btnH,
      'start_sandbox',
      'SANDBOX',
      undefined,
      false,
      false,
      '#2dd4bf'
    );
    this.drawUiButton(ctx, playBtn, true);
    this.drawUiButton(ctx, sandboxBtn, true);

    // Controls strip at bottom
    const ctrlText = this.isCoarsePointer
      ? 'Drag between atoms to bond · Tap space to glide · Place Polarity Dampeners'
      : 'WASD / Arrows: Glide  ·  Drag Atom→Atom or SPACE: Bond  ·  Right-Click / Q: Break  ·  F / Shift: Dampener';
    ctx.font = `400 ${isSmall ? 12 : 14}px ChakraPetch, sans-serif`;
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(ctrlText, cx, h - (isSmall ? 26 : 38));

    ctx.restore();
  }

  private drawLevelCompleteOverlay(
    ctx: CanvasRenderingContext2D,
    sim: BondingSimulation,
    w: number,
    h: number
  ): void {
    ctx.save();
    ctx.fillStyle = 'rgba(11, 17, 32, 0.65)';
    ctx.fillRect(0, 0, w, h);

    const cardW = Math.min(460, w - 40);
    const cardH = Math.min(270, h - 48);
    const cx = w * 0.5;
    const cy = h * 0.5;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2.5;
    roundRect(ctx, cx - cardW * 0.5, cy - cardH * 0.5, cardW, cardH, 18);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 13px SpaceMono, monospace';
    ctx.fillStyle = '#6ee7b7';
    ctx.fillText('ALL OCTETS SATISFIED', cx, cy - cardH * 0.5 + 36);

    ctx.font = '700 30px ChakraPetch, sans-serif';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText('MOLECULES STABILIZED!', cx, cy - 36);

    ctx.font = '400 16px ChakraPetch, sans-serif';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(
      `${sim.level.title} Complete · Score: ${sim.score}`,
      cx,
      cy + 8
    );

    const hasNext = sim.levelIndex < LEVELS.length - 1;
    const nextLabel = hasNext
      ? LEVELS[sim.levelIndex + 1].isSandbox
        ? 'FREE SANDBOX'
        : 'NEXT LEVEL'
      : 'PLAY AGAIN';

    const btnW = 160;
    const btnH = 46;
    const nextBtn = this.addButton(
      cx + 8,
      cy + cardH * 0.5 - 68,
      btnW,
      btnH,
      'next_level',
      nextLabel,
      undefined,
      true,
      false,
      '#34d399'
    );
    const replayBtn = this.addButton(
      cx - btnW - 8,
      cy + cardH * 0.5 - 68,
      btnW,
      btnH,
      'replay_level',
      'REPLAY',
      undefined,
      false,
      false,
      '#38bdf8'
    );
    this.drawUiButton(ctx, replayBtn, true);
    this.drawUiButton(ctx, nextBtn, true);

    ctx.restore();
  }

  private drawLevelMenu(
    ctx: CanvasRenderingContext2D,
    sim: BondingSimulation,
    w: number,
    h: number
  ): void {
    ctx.save();
    ctx.fillStyle = 'rgba(11, 17, 32, 0.78)';
    ctx.fillRect(0, 0, w, h);

    const panelW = Math.min(540, w - 36);
    const panelH = Math.min(430, h - 40);
    const px = (w - panelW) * 0.5;
    const py = (h - panelH) * 0.5;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.96)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.lineWidth = 2;
    roundRect(ctx, px, py, panelW, panelH, 16);
    ctx.fill();
    ctx.stroke();

    ctx.font = '700 22px ChakraPetch, sans-serif';
    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('SELECT CHEMISTRY LAB', px + 22, py + 32);

    const closeBtn = this.addButton(px + panelW - 56, py + 14, 38, 36, 'close_levels', '✕');
    this.drawUiButton(ctx, closeBtn);

    const rowH = Math.min(52, (panelH - 76) / LEVELS.length - 6);
    LEVELS.forEach((lvl, idx) => {
      const ry = py + 62 + idx * (rowH + 6);
      const done = this.completedLevels.includes(idx);
      const active = sim.levelIndex === idx;
      const b = this.addButton(
        px + 20,
        ry,
        panelW - 40,
        rowH,
        `select_level_${idx}`,
        `${lvl.title}${done ? '  ✓' : ''}`,
        lvl.subtitle,
        active,
        false,
        done ? '#34d399' : '#38bdf8'
      );
      this.drawUiButton(ctx, b, false, true);
    });

    ctx.restore();
  }

  private addButton(
    x: number,
    y: number,
    w: number,
    h: number,
    id: string,
    label: string,
    sublabel?: string,
    active = false,
    disabled = false,
    accent = '#38bdf8'
  ): UiButtonRect {
    const rect: UiButtonRect = { id, x, y, w, h, label, sublabel, active, disabled, accent };
    this.buttons.push(rect);
    return rect;
  }

  private drawUiButton(
    ctx: CanvasRenderingContext2D,
    btn: UiButtonRect,
    large = false,
    leftAlign = false
  ): void {
    const hovered = this.hoverButtonId === btn.id && !btn.disabled;
    const accent = btn.accent ?? '#38bdf8';

    ctx.save();
    ctx.fillStyle = btn.disabled
      ? 'rgba(15, 23, 42, 0.45)'
      : btn.active
        ? hexToRgba(accent, hovered ? 0.34 : 0.24)
        : hovered
          ? 'rgba(30, 41, 59, 0.94)'
          : 'rgba(15, 23, 42, 0.86)';
    ctx.strokeStyle = btn.disabled
      ? 'rgba(100, 116, 139, 0.3)'
      : btn.active || hovered
        ? accent
        : 'rgba(148, 163, 184, 0.4)';
    ctx.lineWidth = btn.active || hovered ? 2 : 1.4;

    roundRect(ctx, btn.x, btn.y, btn.w, btn.h, large ? 12 : 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = btn.disabled ? '#64748b' : btn.active ? '#ffffff' : '#e2e8f0';
    ctx.font = `700 ${large ? 17 : 13}px ChakraPetch, sans-serif`;
    ctx.textBaseline = 'middle';

    if (leftAlign) {
      ctx.textAlign = 'left';
      ctx.fillText(btn.label, btn.x + 14, btn.y + (btn.sublabel ? btn.h * 0.36 : btn.h * 0.5));
      if (btn.sublabel) {
        ctx.font = '400 12px ChakraPetch, sans-serif';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(btn.sublabel, btn.x + 14, btn.y + btn.h * 0.72);
      }
    } else {
      ctx.textAlign = 'center';
      ctx.fillText(btn.label, btn.x + btn.w * 0.5, btn.y + btn.h * 0.5 + 0.5);
    }

    ctx.restore();
  }

  hitTestButton(sx: number, sy: number): UiButtonRect | null {
    for (let i = this.buttons.length - 1; i >= 0; i--) {
      const b = this.buttons[i];
      if (!b.disabled && sx >= b.x && sx <= b.x + b.w && sy >= b.y && sy <= b.y + b.h) {
        return b;
      }
    }
    return null;
  }
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function truncateText(ctx: CanvasRenderingContext2D, text: string, maxW: number): string {
  if (ctx.measureText(text).width <= maxW) return text;
  let out = text;
  while (out.length > 4 && ctx.measureText(out + '…').width > maxW) {
    out = out.slice(0, -1);
  }
  return out + '…';
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(56, 189, 248, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
