import {
  LightningArc,
  PuzzleSpec,
  RuntimeAtom,
  RuntimeBond,
  SatelliteNode,
  ScreenState,
  SparkParticle,
  StylusTrailPoint,
} from './types';

export interface UiButtonRect {
  id: 'start' | 'restart' | 'inspect' | 'purge' | 'erase' | 'hint' | 'mute';
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface BoardMetrics {
  width: number;
  height: number;
  compact: boolean;
  topBarH: number;
  bottomBarH: number;
  centerX: number;
  centerY: number;
  boardScale: number;
}

export interface RenderContextState {
  screen: ScreenState;
  time: number;
  puzzle: PuzzleSpec;
  levelIndex: number;
  totalLevels: number;
  atoms: RuntimeAtom[];
  bonds: RuntimeBond[];
  satellites: SatelliteNode[];
  particles: SparkParticle[];
  arcs: LightningArc[];
  stylusTrail: StylusTrailPoint[];
  pointerX: number;
  pointerY: number;
  pointerActive: boolean;
  isCoarsePointer: boolean;
  hoveredAtomId: number | null;
  hoveredBondId: number | null;
  hoveredButtonId: UiButtonRect['id'] | null;
  dragFromAtomId: number | null;
  remainingElectrons: number;
  shiftTime: number;
  score: number;
  bestScore: number;
  zaps: number;
  completedCount: number;
  eraseMode: boolean;
  showHint: boolean;
  muted: boolean;
  statusMessage: string;
  statusTone: 'neutral' | 'error' | 'success' | 'warn';
  shakeTime: number;
  shakeMagnitude: number;
  chainProgress: number; // 0..1 when level_clear
  bgImage: HTMLImageElement | null;
}

const COLORS = {
  navyDeep: '#0A1628',
  navyMid: '#0F213E',
  navyPlate: 'rgba(11, 25, 48, 0.90)',
  gridMinor: 'rgba(56, 152, 226, 0.08)',
  gridMajor: 'rgba(56, 152, 226, 0.19)',
  teal: '#00F5D4',
  tealDim: 'rgba(0, 245, 212, 0.35)',
  tealGlow: 'rgba(0, 245, 212, 0.22)',
  gold: '#FFD166',
  goldDim: 'rgba(255, 209, 102, 0.38)',
  cyanLight: '#A8DCFF',
  textPrimary: '#F0F7FF',
  textMuted: '#89B4D8',
  warnAmber: '#FFB703',
  alertRed: '#FF4D6D',
  borderBlueprint: 'rgba(84, 179, 243, 0.38)',
};

export function computeBoardMetrics(width: number, height: number): BoardMetrics {
  const compact = width < 760 || height < 480;
  const topBarH = compact ? 52 : 64;
  const bottomBarH = compact ? 58 : 70;
  const safeTop = topBarH + 14;
  const safeBottom = bottomBarH + 14;
  const availW = Math.max(240, width - (compact ? 48 : 96));
  const availH = Math.max(180, height - safeTop - safeBottom);
  const boardScale = Math.min(availW * 0.44, availH * 0.46, compact ? 155 : 225);

  return {
    width,
    height,
    compact,
    topBarH,
    bottomBarH,
    centerX: width * 0.5,
    centerY: safeTop + availH * 0.5,
    boardScale,
  };
}

export function layoutAtoms(atoms: RuntimeAtom[], metrics: BoardMetrics): void {
  const baseRadius = Math.max(26, Math.min(40, metrics.boardScale * 0.19));
  for (const atom of atoms) {
    atom.x = metrics.centerX + atom.spec.nx * metrics.boardScale;
    atom.y = metrics.centerY + atom.spec.ny * metrics.boardScale;
    atom.radius = atom.spec.symbol === 'H' ? baseRadius * 0.84 : baseRadius;
  }
}

export function computeUiButtons(screen: ScreenState, metrics: BoardMetrics): UiButtonRect[] {
  const { width, height, compact } = metrics;
  const buttons: UiButtonRect[] = [];

  if (screen === 'title') {
    const btnW = compact ? 220 : 260;
    const btnH = compact ? 48 : 54;
    const cardH = compact ? Math.min(height - 32, 310) : 390;
    const cardY = (height - cardH) * 0.5;
    buttons.push({
      id: 'start',
      x: width * 0.5 - btnW * 0.5,
      y: cardY + cardH - btnH - (compact ? 18 : 26),
      w: btnW,
      h: btnH,
    });
    return buttons;
  }

  if (screen === 'gameover') {
    const btnW = compact ? 210 : 250;
    const btnH = compact ? 48 : 54;
    const cardH = compact ? Math.min(height - 32, 310) : 370;
    const cardY = (height - cardH) * 0.5;
    buttons.push({
      id: 'restart',
      x: width * 0.5 - btnW * 0.5,
      y: cardY + cardH - btnH - (compact ? 18 : 26),
      w: btnW,
      h: btnH,
    });
    return buttons;
  }

  // Mute button in top-right
  const muteSize = 44;
  const pad = compact ? 10 : 16;
  buttons.push({
    id: 'mute',
    x: width - pad - muteSize,
    y: pad + (metrics.topBarH - muteSize) * 0.5 - 4,
    w: muteSize,
    h: muteSize,
  });

  // Bottom action buttons (right-aligned)
  const btnH = 44;
  const btnY = height - pad - btnH;
  const gap = compact ? 6 : 10;

  const inspectW = compact ? 112 : 148;
  const purgeW = compact ? 86 : 114;
  const eraseW = compact ? 74 : 92;
  const hintW = compact ? 64 : 80;

  let curX = width - pad;

  curX -= inspectW;
  buttons.push({ id: 'inspect', x: curX, y: btnY, w: inspectW, h: btnH });

  curX -= gap + purgeW;
  buttons.push({ id: 'purge', x: curX, y: btnY, w: purgeW, h: btnH });

  curX -= gap + eraseW;
  buttons.push({ id: 'erase', x: curX, y: btnY, w: eraseW, h: btnH });

  curX -= gap + hintW;
  buttons.push({ id: 'hint', x: curX, y: btnY, w: hintW, h: btnH });

  return buttons;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/**
 * Compute optimal non-overlapping angular directions for an atom's lone pairs
 * by avoiding directions occupied by attached bonds.
 */
function pickLonePairAngles(atom: RuntimeAtom, atoms: RuntimeAtom[], bonds: RuntimeBond[]): number[] {
  const bondAngles: number[] = [];
  for (const b of bonds) {
    let otherId = -1;
    if (b.spec.from === atom.spec.id) otherId = b.spec.to;
    else if (b.spec.to === atom.spec.id) otherId = b.spec.from;
    if (otherId >= 0) {
      const other = atoms.find((a) => a.spec.id === otherId);
      if (other) {
        bondAngles.push(Math.atan2(other.y - atom.y, other.x - atom.x));
      }
    }
  }

  // Generate clean symmetric candidate angles avoiding bond directions
  const candidates: number[] = [];
  if (bondAngles.length === 1) {
    // Terminal atom: opposite the bond first, then +/- 90 deg, then +/- 135 deg
    const opp = bondAngles[0] + Math.PI;
    candidates.push(opp, opp - Math.PI * 0.5, opp + Math.PI * 0.5, opp - Math.PI * 0.72);
  } else if (bondAngles.length === 2 && atom.lonePairs === 2) {
    // Bent/linear atom with 2 lone pairs: place symmetrically on the open bisector
    const a1 = bondAngles[0];
    const a2 = bondAngles[1];
    const sx = Math.cos(a1) + Math.cos(a2);
    const sy = Math.sin(a1) + Math.sin(a2);
    const openBisector = Math.hypot(sx, sy) > 0.15 ? Math.atan2(-sy, -sx) : a1 + Math.PI * 0.5;
    if (Math.hypot(sx, sy) > 0.15) {
      candidates.push(openBisector - 0.52, openBisector + 0.52);
    } else {
      // Linear (e.g. CO2 central atom): top and bottom
      candidates.push(openBisector, openBisector + Math.PI);
    }
  } else {
    // General multi-bonded atom: test 36 angles and greedily pick farthest from existing bonds & chosen pairs
    const step = (Math.PI * 2) / 36;
    const occupied = [...bondAngles];
    for (let k = 0; k < 4; k++) {
      let bestAngle = -Math.PI * 0.5;
      let bestDist = -1;
      for (let i = 0; i < 36; i++) {
        const ang = -Math.PI * 0.5 + i * step;
        let minDiff = Math.PI;
        for (const occ of occupied) {
          const d = Math.abs(Math.atan2(Math.sin(ang - occ), Math.cos(ang - occ)));
          if (d < minDiff) minDiff = d;
        }
        if (minDiff > bestDist) {
          bestDist = minDiff;
          bestAngle = ang;
        }
      }
      candidates.push(bestAngle);
      occupied.push(bestAngle);
    }
  }

  return candidates.slice(0, atom.lonePairs);
}

function formatTime(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function renderGame(
  ctx: CanvasRenderingContext2D,
  state: RenderContextState,
  metrics: BoardMetrics,
  buttons: UiButtonRect[],
): void {
  const { width, height } = metrics;

  ctx.save();

  // Apply subtle camera shake on zap / purge
  if (state.shakeTime > 0) {
    const mag = state.shakeMagnitude * Math.min(1, state.shakeTime * 4);
    const sx = (Math.random() * 2 - 1) * mag;
    const sy = (Math.random() * 2 - 1) * mag;
    ctx.translate(sx, sy);
  }

  // 1. Background drafting surface + blueprint grid
  drawBlueprintBackground(ctx, state, metrics);

  // 2. Ambient perimeter satellite nodes (snap into place on chain reaction)
  drawSatelliteNodes(ctx, state, metrics);

  // 3. Polyatomic ion brackets if charged
  if (state.screen !== 'title' && state.puzzle.charge !== 0) {
    drawIonBrackets(ctx, state, metrics);
  }

  // 4. Molecular graph (bonds + drag preview + atoms + lone pairs + FC badges)
  if (state.screen === 'title') {
    drawTitleShowcaseMolecule(ctx, state, metrics);
  } else {
    drawBonds(ctx, state);
    drawDragTether(ctx, state);
    drawAtoms(ctx, state);
  }

  // 5. Particles & lightning arcs
  drawEffects(ctx, state);

  // 6. Luminous stylus trail & reticle (desktop pointer)
  if (!state.isCoarsePointer && state.pointerActive) {
    drawStylus(ctx, state);
  }

  ctx.restore();

  // 7. HUD or Overlay (unshaken for crisp readability)
  if (state.screen === 'title') {
    drawTitleOverlay(ctx, state, metrics, buttons);
  } else if (state.screen === 'gameover') {
    drawHud(ctx, state, metrics, buttons);
    drawGameOverOverlay(ctx, state, metrics, buttons);
  } else {
    drawHud(ctx, state, metrics, buttons);
  }
}

function drawBlueprintBackground(
  ctx: CanvasRenderingContext2D,
  state: RenderContextState,
  metrics: BoardMetrics,
): void {
  const { width, height } = metrics;

  // Base deep navy fill
  ctx.fillStyle = COLORS.navyDeep;
  ctx.fillRect(0, 0, width, height);

  // Generated blueprint drafting paper texture
  if (state.bgImage && state.bgImage.complete && state.bgImage.naturalWidth > 0) {
    const imgRatio = state.bgImage.naturalWidth / state.bgImage.naturalHeight;
    const viewRatio = width / height;
    let drawW = width;
    let drawH = height;
    let dx = 0;
    let dy = 0;
    if (viewRatio > imgRatio) {
      drawH = width / imgRatio;
      dy = (height - drawH) * 0.5;
    } else {
      drawW = height * imgRatio;
      dx = (width - drawW) * 0.5;
    }
    ctx.save();
    ctx.globalAlpha = 0.82;
    ctx.drawImage(state.bgImage, dx, dy, drawW, drawH);
    ctx.restore();
  }

  // Crisp subtle cyan blueprint grid lines
  const minor = metrics.compact ? 24 : 32;
  const major = minor * 4;
  const offsetX = metrics.centerX % minor;
  const offsetY = metrics.centerY % minor;

  ctx.lineWidth = 1;
  ctx.strokeStyle = COLORS.gridMinor;
  ctx.beginPath();
  for (let x = offsetX; x < width; x += minor) {
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, height);
  }
  for (let y = offsetY; y < height; y += minor) {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(width, y + 0.5);
  }
  ctx.stroke();

  const majOffsetX = metrics.centerX % major;
  const majOffsetY = metrics.centerY % major;
  ctx.strokeStyle = COLORS.gridMajor;
  ctx.beginPath();
  for (let x = majOffsetX; x < width; x += major) {
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, height);
  }
  for (let y = majOffsetY; y < height; y += major) {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(width, y + 0.5);
  }
  ctx.stroke();

  // Subtle radial drafting spotlight in center
  const grad = ctx.createRadialGradient(
    metrics.centerX,
    metrics.centerY,
    20,
    metrics.centerX,
    metrics.centerY,
    Math.max(width, height) * 0.55,
  );
  grad.addColorStop(0, 'rgba(0, 245, 212, 0.045)');
  grad.addColorStop(1, 'rgba(6, 13, 25, 0.35)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);
}

function drawSatelliteNodes(
  ctx: CanvasRenderingContext2D,
  state: RenderContextState,
  metrics: BoardMetrics,
): void {
  const { centerX, centerY, boardScale } = metrics;
  const spanX = Math.max(boardScale * 1.48, metrics.width * 0.36);
  const spanY = Math.max(boardScale * 1.12, metrics.height * 0.28);

  for (const sat of state.satellites) {
    const curNx = sat.nx + (sat.targetNx - sat.nx) * sat.snapped;
    const curNy = sat.ny + (sat.targetNy - sat.ny) * sat.snapped;
    const x = centerX + curNx * spanX;
    const y = centerY + curNy * spanY;
    const tx = centerX + sat.targetNx * spanX;
    const ty = centerY + sat.targetNy * spanY;

    // Blueprint trace stub
    ctx.save();
    const active = sat.snapped > 0.05;
    ctx.strokeStyle = active
      ? `rgba(0, 245, 212, ${0.25 + sat.snapped * 0.55})`
      : 'rgba(84, 179, 243, 0.16)';
    ctx.lineWidth = active ? 2 : 1;
    ctx.setLineDash(active ? [] : [4, 4]);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(tx + Math.cos(sat.traceAngle) * 34, ty + Math.sin(sat.traceAngle) * 34);
    ctx.stroke();
    ctx.setLineDash([]);

    // Satellite pad
    ctx.fillStyle = active ? 'rgba(0, 245, 212, 0.22)' : 'rgba(15, 33, 62, 0.75)';
    ctx.strokeStyle = active ? COLORS.teal : 'rgba(84, 179, 243, 0.28)';
    ctx.lineWidth = active ? 2 : 1.2;
    ctx.beginPath();
    ctx.arc(x, y, sat.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner dot
    ctx.fillStyle = active ? COLORS.gold : 'rgba(137, 180, 216, 0.35)';
    ctx.beginPath();
    ctx.arc(x, y, active ? 3.2 : 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawIonBrackets(
  ctx: CanvasRenderingContext2D,
  state: RenderContextState,
  metrics: BoardMetrics,
): void {
  const padX = metrics.boardScale * 0.92;
  const padY = metrics.boardScale * 0.84;
  const left = metrics.centerX - padX;
  const right = metrics.centerX + padX;
  const top = metrics.centerY - padY;
  const bottom = metrics.centerY + padY;
  const hook = 18;

  ctx.save();
  ctx.strokeStyle = 'rgba(0, 245, 212, 0.45)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  // Left bracket
  ctx.moveTo(left + hook, top);
  ctx.lineTo(left, top);
  ctx.lineTo(left, bottom);
  ctx.lineTo(left + hook, bottom);
  // Right bracket
  ctx.moveTo(right - hook, top);
  ctx.lineTo(right, top);
  ctx.lineTo(right, bottom);
  ctx.lineTo(right - hook, bottom);
  ctx.stroke();

  // Charge superscript
  const chargeText = state.puzzle.charge === -1 ? '1−' : state.puzzle.charge === -2 ? '2−' : `${state.puzzle.charge}`;
  ctx.font = `700 ${metrics.compact ? 18 : 22}px "Space Mono", monospace`;
  ctx.fillStyle = COLORS.gold;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(chargeText, right + 8, top - 6);
  ctx.restore();
}

function drawTitleShowcaseMolecule(
  ctx: CanvasRenderingContext2D,
  state: RenderContextState,
  metrics: BoardMetrics,
): void {
  // Subtle animated background blueprint benzene/circuit ring behind the title card
  const cx = metrics.centerX;
  const cy = metrics.centerY;
  const r = Math.min(metrics.width, metrics.height) * 0.34;
  const rot = state.time * 0.14;

  ctx.save();
  ctx.globalAlpha = 0.28;
  const pts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < 6; i++) {
    const a = rot + (i * Math.PI) / 3;
    pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
  }

  // Bonds
  ctx.strokeStyle = COLORS.teal;
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    const p1 = pts[i];
    const p2 = pts[(i + 1) % 6];
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();

    if (i % 2 === 0) {
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      ctx.beginPath();
      ctx.moveTo(p1.x + nx * 9, p1.y + ny * 9);
      ctx.lineTo(p2.x + nx * 9, p2.y + ny * 9);
      ctx.stroke();
    }
  }

  // Nodes + gold electron dots
  for (let i = 0; i < 6; i++) {
    const p = pts[i];
    ctx.fillStyle = COLORS.navyMid;
    ctx.strokeStyle = COLORS.teal;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const outAng = rot + (i * Math.PI) / 3;
    const ex = p.x + Math.cos(outAng) * 29;
    const ey = p.y + Math.sin(outAng) * 29;
    ctx.fillStyle = COLORS.gold;
    ctx.beginPath();
    ctx.arc(ex, ey, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBonds(ctx: CanvasRenderingContext2D, state: RenderContextState): void {
  for (const bond of state.bonds) {
    const a = state.atoms.find((at) => at.spec.id === bond.spec.from);
    const b = state.atoms.find((at) => at.spec.id === bond.spec.to);
    if (!a || !b) continue;

    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dist = Math.hypot(dx, dy) || 1;
    const ux = dx / dist;
    const uy = dy / dist;
    const nx = -uy;
    const ny = ux;

    const startX = a.x + ux * (a.radius + 4);
    const startY = a.y + uy * (a.radius + 4);
    const endX = b.x - ux * (b.radius + 4);
    const endY = b.y - uy * (b.radius + 4);
    const midX = (startX + endX) * 0.5;
    const midY = (startY + endY) * 0.5;

    const isHovered = state.hoveredBondId === bond.spec.id;
    const isZapped = bond.zapFlash > 0.05;

    ctx.save();

    if (bond.order === 0) {
      // Unlinked blueprint guide slot
      ctx.strokeStyle = isZapped
        ? COLORS.alertRed
        : isHovered
          ? COLORS.teal
          : 'rgba(84, 179, 243, 0.36)';
      ctx.lineWidth = isHovered ? 2.5 : 1.8;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(endX, endY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Interactive midpoint node
      ctx.fillStyle = isHovered ? 'rgba(0, 245, 212, 0.22)' : 'rgba(15, 33, 62, 0.9)';
      ctx.strokeStyle = isZapped ? COLORS.alertRed : isHovered ? COLORS.teal : 'rgba(84, 179, 243, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(midX, midY, isHovered ? 13 : 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isHovered ? COLORS.teal : COLORS.textMuted;
      ctx.font = '700 14px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('+', midX, midY + 0.5);
    } else {
      // Covalent bond traces (1, 2, or 3 parallel neon teal lines)
      const spacing = bond.order === 3 ? 8.5 : 9.5;
      const offsets =
        bond.order === 1 ? [0] : bond.order === 2 ? [-spacing * 0.55, spacing * 0.55] : [-spacing, 0, spacing];

      const strokeCol = isZapped ? COLORS.alertRed : COLORS.teal;

      // Soft outer glow
      ctx.strokeStyle = isZapped
        ? 'rgba(255, 77, 109, 0.35)'
        : isHovered || bond.snapGlow > 0.1
          ? 'rgba(0, 245, 212, 0.42)'
          : 'rgba(0, 245, 212, 0.18)';
      ctx.lineWidth = 10 + bond.snapGlow * 6;
      ctx.lineCap = 'round';
      for (const off of offsets) {
        ctx.beginPath();
        ctx.moveTo(startX + nx * off, startY + ny * off);
        ctx.lineTo(endX + nx * off, endY + ny * off);
        ctx.stroke();
      }

      // Crisp core trace
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = isHovered ? 4 : 3.2;
      for (const off of offsets) {
        ctx.beginPath();
        ctx.moveTo(startX + nx * off, startY + ny * off);
        ctx.lineTo(endX + nx * off, endY + ny * off);
        ctx.stroke();
      }

      // Animated current pulse travelling along bond
      const pulseT = (state.time * 0.75 + bond.spec.id * 0.37) % 1;
      const px = startX + (endX - startX) * pulseT;
      const py = startY + (endY - startY) * pulseT;
      ctx.fillStyle = '#E6FFFA';
      for (const off of offsets) {
        ctx.beginPath();
        ctx.arc(px + nx * off, py + ny * off, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }
}

function drawDragTether(ctx: CanvasRenderingContext2D, state: RenderContextState): void {
  if (state.dragFromAtomId === null) return;
  const fromAtom = state.atoms.find((a) => a.spec.id === state.dragFromAtomId);
  if (!fromAtom) return;

  ctx.save();
  ctx.strokeStyle = COLORS.teal;
  ctx.lineWidth = 2.5;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(fromAtom.x, fromAtom.y);
  ctx.lineTo(state.pointerX, state.pointerY);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = COLORS.gold;
  ctx.beginPath();
  ctx.arc(state.pointerX, state.pointerY, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawAtoms(ctx: CanvasRenderingContext2D, state: RenderContextState): void {
  for (const atom of state.atoms) {
    const isHovered = state.hoveredAtomId === atom.spec.id;
    const isZapped = atom.zapFlash > 0.05;
    const r = atom.radius;

    ctx.save();

    // 1. Outer Octet / Duet Ring
    const ringR = r + 7;
    if (atom.octetState === 'satisfied' && !isZapped) {
      // Glowing satisfied neon teal ring
      ctx.strokeStyle = 'rgba(0, 245, 212, 0.25)';
      ctx.lineWidth = 7 + atom.snapGlow * 5;
      ctx.beginPath();
      ctx.arc(atom.x, atom.y, ringR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = COLORS.teal;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(atom.x, atom.y, ringR, 0, Math.PI * 2);
      ctx.stroke();
    } else if (atom.octetState === 'overfilled' || isZapped) {
      const pulse = 0.55 + 0.45 * Math.sin(state.time * 10 + atom.pulsePhase);
      ctx.strokeStyle = `rgba(255, 77, 109, ${0.45 + pulse * 0.55})`;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(atom.x, atom.y, ringR + pulse * 2, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // Incomplete: subtle track + progress arc
      ctx.strokeStyle = 'rgba(137, 180, 216, 0.25)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(atom.x, atom.y, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      const frac = Math.min(1, atom.electrons / atom.spec.targetElectrons);
      if (frac > 0) {
        ctx.strokeStyle = COLORS.warnAmber;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(atom.x, atom.y, ringR, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * frac);
        ctx.stroke();
      }
    }

    // 2. Atom Circuit Pad
    ctx.fillStyle = isZapped
      ? '#3D1022'
      : isHovered
        ? '#15315C'
        : '#0E203D';
    ctx.strokeStyle = isZapped
      ? COLORS.alertRed
      : isHovered
        ? COLORS.gold
        : atom.octetState === 'satisfied'
          ? COLORS.teal
          : '#4EA8DE';
    ctx.lineWidth = isHovered ? 3 : 2.2;
    ctx.beginPath();
    ctx.arc(atom.x, atom.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner blueprint ring detail
    ctx.strokeStyle = 'rgba(168, 220, 255, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(atom.x, atom.y, r - 5, 0, Math.PI * 2);
    ctx.stroke();

    // 3. Element Symbol + Electron count
    ctx.fillStyle = COLORS.textPrimary;
    ctx.font = `700 ${Math.round(r * 0.72)}px "Chakra Petch", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(atom.spec.symbol, atom.x, atom.y - r * 0.14);

    ctx.fillStyle =
      atom.octetState === 'satisfied'
        ? COLORS.teal
        : atom.octetState === 'overfilled'
          ? COLORS.alertRed
          : COLORS.warnAmber;
    ctx.font = `700 ${Math.max(10, Math.round(r * 0.34))}px "Space Mono", monospace`;
    ctx.fillText(`${atom.electrons}/${atom.spec.targetElectrons}`, atom.x, atom.y + r * 0.44);

    // 4. Lone Pairs (Gold electron dots arranged away from bonds)
    if (atom.lonePairs > 0) {
      const angles = pickLonePairAngles(atom, state.atoms, state.bonds);
      const orbitR = r + 17;
      const dotSep = 6.2;
      for (const ang of angles) {
        const cx = atom.x + Math.cos(ang) * orbitR;
        const cy = atom.y + Math.sin(ang) * orbitR;
        const tx = -Math.sin(ang) * dotSep;
        const ty = Math.cos(ang) * dotSep;

        for (const sign of [-1, 1]) {
          const dx = cx + tx * sign;
          const dy = cy + ty * sign;

          // Glow halo
          ctx.fillStyle = 'rgba(255, 209, 102, 0.28)';
          ctx.beginPath();
          ctx.arc(dx, dy, 8, 0, Math.PI * 2);
          ctx.fill();

          // Gold core dot
          ctx.fillStyle = COLORS.gold;
          ctx.beginPath();
          ctx.arc(dx, dy, 4.3, 0, Math.PI * 2);
          ctx.fill();

          // Specular highlight
          ctx.fillStyle = '#FFF7D6';
          ctx.beginPath();
          ctx.arc(dx - 1.2, dy - 1.2, 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // 5. Live Formal Charge Pill Badge (placed outward away from interior bond links)
    const fc = atom.formalCharge;
    const fcLabel = fc === 0 ? 'FC 0' : fc > 0 ? `FC +${fc}` : `FC ${fc}`;
    const sideDir = atom.spec.nx < -0.1 ? -1 : 1;
    const badgeX = atom.x + sideDir * (r * 0.96);
    const badgeY = atom.y - r * 0.96;
    const badgeW = 46;
    const badgeH = 19;

    const fcBg =
      fc === 0
        ? 'rgba(0, 74, 72, 0.92)'
        : Math.abs(fc) === 1
          ? 'rgba(92, 58, 8, 0.94)'
          : 'rgba(110, 16, 36, 0.95)';
    const fcBorder =
      fc === 0 ? COLORS.teal : Math.abs(fc) === 1 ? COLORS.warnAmber : COLORS.alertRed;
    const fcTextCol =
      fc === 0 ? COLORS.teal : Math.abs(fc) === 1 ? COLORS.gold : '#FF8FA3';

    drawRoundedRect(ctx, badgeX - badgeW * 0.5, badgeY - badgeH * 0.5, badgeW, badgeH, 6);
    ctx.fillStyle = fcBg;
    ctx.fill();
    ctx.strokeStyle = fcBorder;
    ctx.lineWidth = 1.3;
    ctx.stroke();

    ctx.fillStyle = fcTextCol;
    ctx.font = '700 10.5px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(fcLabel, badgeX, badgeY + 0.5);

    ctx.restore();
  }
}

function drawEffects(ctx: CanvasRenderingContext2D, state: RenderContextState): void {
  // Sparks & rings
  for (const p of state.particles) {
    const t = Math.max(0, p.life / p.maxLife);
    ctx.save();
    ctx.globalAlpha = t;
    if (p.kind === 'ring') {
      const radius = p.size * (1 + (1 - t) * 2.6);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2.5 * t;
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * t), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Jagged electric lightning arcs
  for (const arc of state.arcs) {
    if (arc.points.length < 2) continue;
    const alpha = Math.max(0, arc.life / arc.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = arc.color;
    ctx.lineWidth = 4.5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(arc.points[0].x, arc.points[0].y);
    for (let i = 1; i < arc.points.length; i++) {
      ctx.lineTo(arc.points[i].x, arc.points[i].y);
    }
    ctx.stroke();

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  }
}

function drawStylus(ctx: CanvasRenderingContext2D, state: RenderContextState): void {
  // Fading stylus trail
  if (state.stylusTrail.length > 1) {
    ctx.save();
    for (let i = 1; i < state.stylusTrail.length; i++) {
      const p0 = state.stylusTrail[i - 1];
      const p1 = state.stylusTrail[i];
      const alpha = Math.max(0, 1 - p1.age / 0.25) * 0.45;
      if (alpha <= 0.01) continue;
      ctx.strokeStyle = `rgba(0, 245, 212, ${alpha})`;
      ctx.lineWidth = 2.2 * (1 - p1.age / 0.25);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Luminous precision stylus reticle
  const x = state.pointerX;
  const y = state.pointerY;
  ctx.save();
  ctx.strokeStyle = state.eraseMode ? COLORS.warnAmber : COLORS.teal;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y, 10, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = state.eraseMode ? COLORS.warnAmber : COLORS.gold;
  ctx.beginPath();
  ctx.arc(x, y, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHud(
  ctx: CanvasRenderingContext2D,
  state: RenderContextState,
  metrics: BoardMetrics,
  buttons: UiButtonRect[],
): void {
  const { width, height, compact } = metrics;
  const pad = compact ? 10 : 16;
  const barH = metrics.topBarH;

  // --- TOP BAR ---
  // Left Blueprint Plate (shifted slightly right on compact phone viewports to clear host Play menu)
  const leftOffset = compact ? 54 : pad;
  const leftW = compact ? Math.min(200, width * 0.28) : 265;
  drawRoundedRect(ctx, leftOffset, pad, leftW, barH - 8, 8);
  ctx.fillStyle = COLORS.navyPlate;
  ctx.fill();
  ctx.strokeStyle = COLORS.borderBlueprint;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.fillStyle = COLORS.teal;
  ctx.font = `700 ${compact ? 11 : 12}px "Space Mono", monospace`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(
    `BLUEPRINT ${String(state.levelIndex + 1).padStart(2, '0')}/${String(state.totalLevels).padStart(2, '0')}`,
    leftOffset + 12,
    pad + 7,
  );

  ctx.fillStyle = COLORS.textPrimary;
  ctx.font = `700 ${compact ? 15 : 19}px "Chakra Petch", sans-serif`;
  ctx.fillText(`${state.puzzle.formula} · ${state.puzzle.name}`, leftOffset + 12, pad + (compact ? 22 : 25));

  // Center Valence Electron Budget Plate
  const budgetW = compact ? Math.min(220, width * 0.30) : 290;
  const budgetX = width * 0.5 - budgetW * 0.5;
  drawRoundedRect(ctx, budgetX, pad, budgetW, barH - 8, 8);
  ctx.fillStyle = COLORS.navyPlate;
  ctx.fill();
  ctx.strokeStyle = state.remainingElectrons === 0 ? COLORS.teal : COLORS.goldDim;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = COLORS.gold;
  ctx.font = `700 ${compact ? 11 : 12}px "Space Mono", monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(
    `VALENCE BUDGET: ${state.remainingElectrons} / ${state.puzzle.totalValence} e⁻`,
    width * 0.5,
    pad + 7,
  );

  // Visual gold electron pips row
  const maxPips = Math.min(state.puzzle.totalValence, 24);
  const pipSpacing = Math.min(10.5, (budgetW - 28) / Math.max(1, maxPips));
  const pipStartX = width * 0.5 - ((maxPips - 1) * pipSpacing) * 0.5;
  const pipY = pad + (compact ? 31 : 38);
  for (let i = 0; i < maxPips; i++) {
    const filled = i < state.remainingElectrons;
    ctx.fillStyle = filled ? COLORS.gold : 'rgba(137, 180, 216, 0.22)';
    ctx.beginPath();
    ctx.arc(pipStartX + i * pipSpacing, pipY, compact ? 3 : 3.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Right Timer & Score Plate (left of mute button)
  const muteBtn = buttons.find((b) => b.id === 'mute');
  const rightEnd = muteBtn ? muteBtn.x - 8 : width - pad;
  const rightW = compact ? 148 : 196;
  const rightX = rightEnd - rightW;
  const lowTime = state.shiftTime <= 20;

  drawRoundedRect(ctx, rightX, pad, rightW, barH - 8, 8);
  ctx.fillStyle = COLORS.navyPlate;
  ctx.fill();
  ctx.strokeStyle = lowTime ? COLORS.alertRed : COLORS.borderBlueprint;
  ctx.lineWidth = lowTime ? 2 : 1.4;
  ctx.stroke();

  // Timer
  ctx.fillStyle = lowTime ? COLORS.alertRed : COLORS.textPrimary;
  ctx.font = `700 ${compact ? 15 : 18}px "Space Mono", monospace`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(formatTime(state.shiftTime), rightX + 12, pad + (barH - 8) * 0.5);

  // Score
  ctx.fillStyle = COLORS.teal;
  ctx.font = `700 ${compact ? 13 : 15}px "Space Mono", monospace`;
  ctx.textAlign = 'right';
  ctx.fillText(`${state.score} PT`, rightX + rightW - 12, pad + (barH - 8) * 0.5);

  // --- BOTTOM ACTION BAR ---
  const inspectBtn = buttons.find((b) => b.id === 'inspect');
  const hintBtn = buttons.find((b) => b.id === 'hint');
  const statusRight = hintBtn ? hintBtn.x - 10 : width * 0.5;
  const statusW = Math.max(140, statusRight - pad);
  const statusH = 44;
  const statusY = height - pad - statusH;

  // Status / Feedback / Hint Plate
  drawRoundedRect(ctx, pad, statusY, statusW, statusH, 8);
  ctx.fillStyle = COLORS.navyPlate;
  ctx.fill();
  const statusBorder =
    state.statusTone === 'error'
      ? COLORS.alertRed
      : state.statusTone === 'success'
        ? COLORS.teal
        : state.statusTone === 'warn'
          ? COLORS.warnAmber
          : COLORS.borderBlueprint;
  ctx.strokeStyle = statusBorder;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const statusText = state.showHint ? `HINT: ${state.puzzle.hint}` : state.statusMessage;
  ctx.fillStyle =
    state.statusTone === 'error'
      ? '#FF8FA3'
      : state.statusTone === 'success'
        ? COLORS.teal
        : state.showHint
          ? COLORS.gold
          : COLORS.cyanLight;
  ctx.font = `600 ${compact ? 12 : 14}px "Chakra Petch", sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  // Safe clip inside status plate
  ctx.save();
  ctx.beginPath();
  ctx.rect(pad + 10, statusY, statusW - 20, statusH);
  ctx.clip();
  ctx.fillText(statusText, pad + 12, statusY + statusH * 0.5);
  ctx.restore();

  // Render interactive HUD buttons
  for (const btn of buttons) {
    const hovered = state.hoveredButtonId === btn.id;
    drawHudButton(ctx, btn, state, hovered, compact);
  }

  // Suppress unused warning
  void inspectBtn;
}

function drawHudButton(
  ctx: CanvasRenderingContext2D,
  btn: UiButtonRect,
  state: RenderContextState,
  hovered: boolean,
  compact: boolean,
): void {
  ctx.save();
  drawRoundedRect(ctx, btn.x, btn.y, btn.w, btn.h, 8);

  let bg = 'rgba(15, 34, 64, 0.94)';
  let border = COLORS.borderBlueprint;
  let textCol = COLORS.textPrimary;
  let label = '';

  if (btn.id === 'inspect') {
    bg = hovered ? '#00F5D4' : 'rgba(0, 245, 212, 0.18)';
    border = COLORS.teal;
    textCol = hovered ? '#061524' : COLORS.teal;
    label = compact ? 'INSPECT' : 'INSPECT CIRCUIT';
  } else if (btn.id === 'purge') {
    const low = state.shiftTime <= 20;
    bg = hovered ? 'rgba(255, 77, 109, 0.28)' : low ? 'rgba(255, 77, 109, 0.18)' : bg;
    border = low || hovered ? COLORS.alertRed : 'rgba(255, 183, 3, 0.55)';
    textCol = low ? '#FF8FA3' : COLORS.gold;
    label = compact ? 'PURGE' : 'PURGE FUSE';
  } else if (btn.id === 'erase') {
    bg = state.eraseMode ? 'rgba(255, 183, 3, 0.26)' : hovered ? 'rgba(84, 179, 243, 0.22)' : bg;
    border = state.eraseMode ? COLORS.warnAmber : COLORS.borderBlueprint;
    textCol = state.eraseMode ? COLORS.gold : COLORS.cyanLight;
    label = state.eraseMode ? 'ERASE ON' : 'ERASE';
  } else if (btn.id === 'hint') {
    bg = state.showHint ? 'rgba(255, 209, 102, 0.22)' : hovered ? 'rgba(84, 179, 243, 0.22)' : bg;
    border = state.showHint ? COLORS.gold : COLORS.borderBlueprint;
    textCol = state.showHint ? COLORS.gold : COLORS.cyanLight;
    label = 'HINT';
  } else if (btn.id === 'mute') {
    bg = hovered ? 'rgba(84, 179, 243, 0.24)' : COLORS.navyPlate;
    border = state.muted ? COLORS.alertRed : COLORS.borderBlueprint;
    textCol = state.muted ? '#FF8FA3' : COLORS.teal;
    label = state.muted ? 'OFF' : 'SFX';
  }

  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = btn.id === 'inspect' ? 2 : 1.5;
  ctx.stroke();

  ctx.fillStyle = textCol;
  ctx.font = `700 ${compact ? 12 : 13.5}px "Chakra Petch", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, btn.x + btn.w * 0.5, btn.y + btn.h * 0.5 + 0.5);
  ctx.restore();
}

function drawTitleOverlay(
  ctx: CanvasRenderingContext2D,
  state: RenderContextState,
  metrics: BoardMetrics,
  buttons: UiButtonRect[],
): void {
  const { width, height, compact } = metrics;
  const cardW = Math.min(width - 32, compact ? 480 : 580);
  const cardH = compact ? Math.min(height - 32, 310) : 390;
  const cardX = (width - cardW) * 0.5;
  const cardY = (height - cardH) * 0.5;

  ctx.save();
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 14);
  ctx.fillStyle = 'rgba(8, 19, 38, 0.92)';
  ctx.fill();
  ctx.strokeStyle = COLORS.teal;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Technical corner ticks
  const tick = 12;
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cardX + 10, cardY + 10 + tick);
  ctx.lineTo(cardX + 10, cardY + 10);
  ctx.lineTo(cardX + 10 + tick, cardY + 10);
  ctx.moveTo(cardX + cardW - 10 - tick, cardY + 10);
  ctx.lineTo(cardX + cardW - 10, cardY + 10);
  ctx.lineTo(cardX + cardW - 10, cardY + 10 + tick);
  ctx.stroke();

  // Eyebrow badge
  ctx.fillStyle = COLORS.gold;
  ctx.font = `700 ${compact ? 11 : 13}px "Space Mono", monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText('HS CHEMISTRY · LEWIS STRUCTURES & FORMAL CHARGE', width * 0.5, cardY + (compact ? 20 : 30));

  // Main Title
  ctx.fillStyle = COLORS.textPrimary;
  ctx.font = `700 ${compact ? 30 : 44}px "Chakra Petch", sans-serif`;
  ctx.fillText('LEWIS DOT CIRCUIT', width * 0.5, cardY + (compact ? 42 : 56));

  // Subtitle
  ctx.fillStyle = COLORS.cyanLight;
  ctx.font = `400 ${compact ? 13 : 16}px "Chakra Petch", sans-serif`;
  ctx.fillText(
    'Wire valence electrons into stable octets and minimal formal charges.',
    width * 0.5,
    cardY + (compact ? 82 : 114),
  );

  // 3 concise legend chips
  const chipY = cardY + (compact ? 118 : 164);
  const chipH = compact ? 64 : 84;
  const chipGap = compact ? 8 : 14;
  const chipW = (cardW - 44 - chipGap * 2) / 3;
  const items = [
    { title: 'BONDS', desc: 'Tap/drag link\n1 / 2 / 3 order', color: COLORS.teal },
    { title: 'LONE PAIRS', desc: 'Tap atom node\n+2 gold e⁻', color: COLORS.gold },
    { title: 'INSPECT', desc: 'Satisfy octets\nMinimize |FC|', color: '#5AC8FA' },
  ];

  items.forEach((item, idx) => {
    const cx = cardX + 22 + idx * (chipW + chipGap);
    drawRoundedRect(ctx, cx, chipY, chipW, chipH, 8);
    ctx.fillStyle = 'rgba(15, 35, 66, 0.85)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(84, 179, 243, 0.32)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = item.color;
    ctx.font = `700 ${compact ? 12 : 14}px "Space Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(item.title, cx + chipW * 0.5, chipY + (compact ? 9 : 14));

    ctx.fillStyle = COLORS.textMuted;
    ctx.font = `400 ${compact ? 11 : 13}px "Chakra Petch", sans-serif`;
    const lines = item.desc.split('\n');
    lines.forEach((ln, li) => {
      ctx.fillText(ln, cx + chipW * 0.5, chipY + (compact ? 28 : 38) + li * (compact ? 14 : 18));
    });
  });

  // Best score line if played before
  if (state.bestScore > 0) {
    ctx.fillStyle = COLORS.textMuted;
    ctx.font = `700 12px "Space Mono", monospace`;
    ctx.fillText(`BEST SHIFT: ${state.bestScore} PT`, width * 0.5, chipY + chipH + (compact ? 10 : 16));
  }

  // Start button
  const startBtn = buttons.find((b) => b.id === 'start');
  if (startBtn) {
    const hovered = state.hoveredButtonId === 'start';
    drawRoundedRect(ctx, startBtn.x, startBtn.y, startBtn.w, startBtn.h, 10);
    ctx.fillStyle = hovered ? '#29FFE3' : COLORS.teal;
    ctx.fill();

    ctx.fillStyle = '#061524';
    ctx.font = `700 ${compact ? 17 : 20}px "Chakra Petch", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('START SHIFT', startBtn.x + startBtn.w * 0.5, startBtn.y + startBtn.h * 0.5 + 1);
  }

  ctx.restore();
}

function drawGameOverOverlay(
  ctx: CanvasRenderingContext2D,
  state: RenderContextState,
  metrics: BoardMetrics,
  buttons: UiButtonRect[],
): void {
  const { width, height, compact } = metrics;
  const allCleared = state.completedCount >= state.totalLevels;
  const cardW = Math.min(width - 32, compact ? 450 : 520);
  const cardH = compact ? Math.min(height - 32, 310) : 370;
  const cardX = (width - cardW) * 0.5;
  const cardY = (height - cardH) * 0.5;

  ctx.save();
  ctx.fillStyle = 'rgba(4, 10, 20, 0.65)';
  ctx.fillRect(0, 0, width, height);

  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 14);
  ctx.fillStyle = 'rgba(8, 19, 38, 0.96)';
  ctx.fill();
  ctx.strokeStyle = allCleared ? COLORS.teal : COLORS.warnAmber;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = allCleared ? COLORS.teal : COLORS.gold;
  ctx.font = `700 ${compact ? 12 : 14}px "Space Mono", monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(allCleared ? 'ALL BLUEPRINTS STABILIZED' : 'SHIFT FUSE BLOWN', width * 0.5, cardY + 24);

  ctx.fillStyle = COLORS.textPrimary;
  ctx.font = `700 ${compact ? 28 : 38}px "Chakra Petch", sans-serif`;
  ctx.fillText(allCleared ? 'SHIFT COMPLETE' : 'SHIFT TIMEOUT', width * 0.5, cardY + 48);

  // Stats grid (2x2)
  const stats = [
    { label: 'STABILIZED', val: `${state.completedCount} / ${state.totalLevels}` },
    { label: 'FINAL SCORE', val: `${state.score} PT` },
    { label: 'CIRCUIT ZAPS', val: `${state.zaps}` },
    { label: 'BEST SCORE', val: `${Math.max(state.score, state.bestScore)} PT` },
  ];

  const gridY = cardY + (compact ? 102 : 124);
  const cellW = (cardW - 56) * 0.5;
  const cellH = compact ? 54 : 66;
  const gap = 12;

  stats.forEach((st, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const sx = cardX + 22 + col * (cellW + gap);
    const sy = gridY + row * (cellH + gap);

    drawRoundedRect(ctx, sx, sy, cellW, cellH, 8);
    ctx.fillStyle = 'rgba(15, 35, 66, 0.85)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(84, 179, 243, 0.3)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = COLORS.textMuted;
    ctx.font = `700 11px "Space Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(st.label, sx + cellW * 0.5, sy + 10);

    ctx.fillStyle = COLORS.gold;
    ctx.font = `700 ${compact ? 17 : 21}px "Space Mono", monospace`;
    ctx.fillText(st.val, sx + cellW * 0.5, sy + (compact ? 26 : 31));
  });

  const restartBtn = buttons.find((b) => b.id === 'restart');
  if (restartBtn) {
    const hovered = state.hoveredButtonId === 'restart';
    drawRoundedRect(ctx, restartBtn.x, restartBtn.y, restartBtn.w, restartBtn.h, 10);
    ctx.fillStyle = hovered ? '#29FFE3' : COLORS.teal;
    ctx.fill();

    ctx.fillStyle = '#061524';
    ctx.font = `700 ${compact ? 16 : 19}px "Chakra Petch", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('NEW SHIFT', restartBtn.x + restartBtn.w * 0.5, restartBtn.y + restartBtn.h * 0.5 + 1);
  }

  ctx.restore();
}
