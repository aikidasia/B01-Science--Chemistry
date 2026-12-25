import type Phaser from 'phaser';
import type { SpaceDef } from '../types';

const OUTLINE = '#2B2336';

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawRoundedBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  stroke = OUTLINE,
  lineWidth = 4.5
): void {
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (lineWidth > 0) {
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

function drawCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  fill: string,
  stroke = OUTLINE,
  lineWidth = 4
): void {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (lineWidth > 0) {
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

function drawWindow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  glassColor = '#BAE6FD'
): void {
  drawRoundedBox(ctx, x, y, w, h, 8, glassColor, OUTLINE, 3.5);
  // Specular shine
  ctx.save();
  ctx.beginPath();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.moveTo(x + 7, y + h - 9);
  ctx.lineTo(x + w - 8, y + 8);
  ctx.stroke();
  ctx.restore();
}

function drawDoor(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color = '#D97706'
): void {
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + w / 2);
  ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();
  drawCircle(ctx, x + w - 9, y + h * 0.6, 3.5, '#FDE047', OUTLINE, 2);
}

function drawBadgeLabel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  bg = '#2B2336',
  fg = '#FFFFFF',
  fontSize = 15
): void {
  ctx.save();
  ctx.font = `bold ${fontSize}px "VarelaRound", "Nunito", sans-serif`;
  const m = ctx.measureText(text);
  const pw = m.width + 18;
  const ph = fontSize + 10;
  drawRoundedBox(ctx, x - pw / 2, y - ph / 2, pw, ph, ph / 2, bg, OUTLINE, 3);
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
  ctx.restore();
}

function drawGroundShadow(ctx: CanvasRenderingContext2D, cx = 128, cy = 224, rx = 86, ry = 18): void {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(43, 35, 54, 0.16)';
  ctx.fill();
  ctx.restore();
}

function drawBaseCottage(
  ctx: CanvasRenderingContext2D,
  space: SpaceDef,
  roofStyle: 'gabled' | 'curved' | 'flat' | 'dome' | 'tower'
): void {
  const bx = 48;
  const by = 112;
  const bw = 160;
  const bh = 108;

  if (roofStyle === 'dome') {
    // Sleek dome building
    ctx.beginPath();
    ctx.arc(128, 140, 74, Math.PI, 0);
    ctx.lineTo(202, 218);
    ctx.lineTo(54, 218);
    ctx.closePath();
    ctx.fillStyle = space.wallColor;
    ctx.fill();
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = OUTLINE;
    ctx.stroke();

    // Dome glass cap
    ctx.beginPath();
    ctx.arc(128, 138, 60, Math.PI * 1.05, -0.05);
    ctx.fillStyle = space.roofColor;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = OUTLINE;
    ctx.stroke();

    // Specular curve on dome
    ctx.beginPath();
    ctx.arc(128, 138, 46, Math.PI * 1.18, Math.PI * 1.48);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.stroke();

    drawDoor(ctx, 110, 168, 36, 50, space.accentColor);
    return;
  }

  if (roofStyle === 'tower') {
    drawRoundedBox(ctx, 72, 66, 112, 154, 18, space.wallColor);
    drawRoundedBox(ctx, 64, 52, 128, 26, 12, space.roofColor);
    drawDoor(ctx, 110, 174, 36, 46, space.accentColor);
    return;
  }

  // Standard cozy wall body
  drawRoundedBox(ctx, bx, by, bw, bh, 18, space.wallColor);
  // Subtle wall base trim
  drawRoundedBox(ctx, bx + 2, by + bh - 16, bw - 4, 16, 8, 'rgba(43,35,54,0.08)', 'transparent', 0);

  if (roofStyle === 'gabled') {
    ctx.beginPath();
    ctx.moveTo(34, by + 10);
    ctx.lineTo(128, 52);
    ctx.lineTo(222, by + 10);
    ctx.closePath();
    ctx.fillStyle = space.roofColor;
    ctx.fill();
    ctx.lineWidth = 4.5;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = OUTLINE;
    ctx.stroke();
  } else if (roofStyle === 'curved') {
    drawRoundedBox(ctx, 38, 76, 180, 48, 24, space.roofColor);
    // Highlight stripe
    drawRoundedBox(ctx, 52, 84, 152, 10, 5, 'rgba(255,255,255,0.28)', 'transparent', 0);
  } else {
    // Flat modern lab roof with parapet
    drawRoundedBox(ctx, 40, 96, 176, 26, 12, space.roofColor);
  }

  drawDoor(ctx, 110, 168, 36, 52, space.accentColor);
}

function drawSpecificBuilding(ctx: CanvasRenderingContext2D, space: SpaceDef): void {
  drawGroundShadow(ctx);

  switch (space.id) {
    case 1: {
      // Frost & Steam Express: Kettle + freezer car factory
      // Left amber heat coil chimney
      drawRoundedBox(ctx, 56, 52, 24, 52, 8, '#F97316');
      drawRoundedBox(ctx, 174, 48, 24, 56, 8, '#38BDF8');
      drawBaseCottage(ctx, space, 'curved');
      // Left amber coil window, right frosty window
      drawWindow(ctx, 58, 134, 42, 34, '#FDBA74');
      drawWindow(ctx, 156, 134, 42, 34, '#BAE6FD');
      // Kettle lid knob
      drawCircle(ctx, 128, 66, 14, '#FFD166');
      drawBadgeLabel(ctx, 128, 100, 'ICE & TEA', '#2B2336', '#FFF', 12);
      break;
    }
    case 2: {
      // Sink or Sail Shipyard: Waterfront pier, crane, barge
      // Pier deck
      drawRoundedBox(ctx, 28, 178, 200, 26, 10, '#C28550');
      // Wooden pilings
      drawRoundedBox(ctx, 44, 200, 14, 24, 4, '#8D5B34');
      drawRoundedBox(ctx, 198, 200, 14, 24, 4, '#8D5B34');
      // Boathouse
      drawRoundedBox(ctx, 42, 106, 98, 74, 14, space.wallColor);
      drawRoundedBox(ctx, 36, 92, 110, 22, 10, space.roofColor);
      drawWindow(ctx, 56, 124, 30, 26, '#7DD3FC');
      drawDoor(ctx, 96, 138, 28, 42, '#0284C7');
      // Shipyard crane
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(164, 178);
      ctx.lineTo(164, 62);
      ctx.lineTo(220, 82);
      ctx.stroke();
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 3;
      ctx.stroke();
      // Hanging crate
      ctx.beginPath();
      ctx.moveTo(212, 84);
      ctx.lineTo(212, 126);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      ctx.stroke();
      drawRoundedBox(ctx, 196, 126, 32, 28, 6, '#F59E0B');
      break;
    }
    case 3: {
      // Potion Filter Pantry: Crooked apothecary cottage with flasks
      drawRoundedBox(ctx, 54, 112, 148, 108, 18, space.wallColor);
      // Crooked witchy/apothecary roof
      ctx.beginPath();
      ctx.moveTo(32, 122);
      ctx.quadraticCurveTo(106, 86, 146, 36);
      ctx.quadraticCurveTo(176, 86, 224, 122);
      ctx.closePath();
      ctx.fillStyle = space.roofColor;
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      // Glowing potion windows
      drawCircle(ctx, 84, 152, 18, '#C084FC');
      drawCircle(ctx, 172, 152, 18, '#34D399');
      drawDoor(ctx, 110, 166, 36, 54, '#92400E');
      // Hanging horseshoe magnet sign
      ctx.beginPath();
      ctx.arc(128, 128, 12, Math.PI, 0);
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 6;
      ctx.stroke();
      break;
    }
    case 4: {
      // Kitchen Alchemy Cafe: Striped awning & sizzling counter
      drawBaseCottage(ctx, space, 'flat');
      // Striped awning
      const stripes = 6;
      const awW = 168 / stripes;
      for (let i = 0; i < stripes; i++) {
        drawRoundedBox(
          ctx,
          44 + i * awW,
          106,
          awW + 1,
          26,
          6,
          i % 2 === 0 ? '#FF595E' : '#FFFFFF',
          OUTLINE,
          3.5
        );
      }
      drawWindow(ctx, 58, 144, 44, 34, '#FEF08A');
      drawWindow(ctx, 154, 144, 44, 34, '#A7F3D0');
      // Giant chef hat sign on roof
      drawCircle(ctx, 116, 68, 16, '#FFFFFF');
      drawCircle(ctx, 140, 68, 16, '#FFFFFF');
      drawCircle(ctx, 128, 58, 18, '#FFFFFF');
      drawRoundedBox(ctx, 106, 74, 44, 18, 6, '#FFFFFF');
      break;
    }
    case 5: {
      // Particle Bounce Arena: Dark glass stadium with neon atoms
      drawBaseCottage(ctx, space, 'dome');
      // Glowing atoms inside glass
      drawCircle(ctx, 94, 122, 8, '#38BDF8', '#FFF', 2);
      drawCircle(ctx, 128, 102, 9, '#F43F5E', '#FFF', 2);
      drawCircle(ctx, 160, 126, 8, '#FACC15', '#FFF', 2);
      break;
    }
    case 6: {
      // Subatomic Forge: Cosmic particle accelerator dome with orbital ring
      drawBaseCottage(ctx, space, 'dome');
      ctx.save();
      ctx.translate(128, 112);
      ctx.rotate(-0.22);
      ctx.beginPath();
      ctx.ellipse(0, 0, 88, 22, 0, 0, Math.PI * 2);
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 5;
      ctx.stroke();
      drawCircle(ctx, 88, 0, 8, '#FFD166', OUTLINE, 2.5);
      drawCircle(ctx, -88, 0, 8, '#F472B6', OUTLINE, 2.5);
      ctx.restore();
      break;
    }
    case 7: {
      // Isotope Vault: Steampunk teal bank vault with brass scales
      drawBaseCottage(ctx, space, 'flat');
      // Vault round door
      drawCircle(ctx, 128, 174, 34, '#D97706');
      drawCircle(ctx, 128, 174, 22, '#FDE68A');
      drawCircle(ctx, 128, 174, 7, '#2B2336', OUTLINE, 2);
      // Balance scales on roof
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(128, 96);
      ctx.lineTo(128, 56);
      ctx.moveTo(86, 62);
      ctx.lineTo(170, 62);
      ctx.stroke();
      drawCircle(ctx, 86, 78, 12, '#FDE047');
      drawCircle(ctx, 170, 78, 12, '#34D399');
      break;
    }
    case 8: {
      // Periodic City Planner: Miniature pastel skyline of element towers
      drawRoundedBox(ctx, 36, 198, 184, 22, 10, '#C4B5FD');
      drawRoundedBox(ctx, 44, 104, 40, 96, 10, '#FDA4AF');
      drawRoundedBox(ctx, 88, 134, 42, 66, 10, '#FDE68A');
      drawRoundedBox(ctx, 134, 118, 40, 82, 10, '#93C5FD');
      drawRoundedBox(ctx, 178, 82, 36, 118, 10, '#A7F3D0');
      drawWindow(ctx, 54, 118, 20, 18, '#FFF');
      drawWindow(ctx, 144, 132, 20, 18, '#FFF');
      drawWindow(ctx, 186, 98, 20, 18, '#FFF');
      drawBadgeLabel(ctx, 128, 66, 'Li  C  Ne', '#7C3AED', '#FFF', 13);
      break;
    }
    case 9: {
      // Trend Climber: Terraced 3D periodic mountains with crystals
      ctx.beginPath();
      ctx.moveTo(28, 218);
      ctx.lineTo(74, 116);
      ctx.lineTo(120, 152);
      ctx.lineTo(166, 66);
      ctx.lineTo(226, 218);
      ctx.closePath();
      ctx.fillStyle = '#38BDF8';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      // Snow peak + crystal
      ctx.beginPath();
      ctx.moveTo(148, 102);
      ctx.lineTo(166, 66);
      ctx.lineTo(186, 108);
      ctx.closePath();
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.stroke();
      // Glowing crystal on left peak
      drawRoundedBox(ctx, 64, 92, 18, 28, 6, '#F472B6');
      // Rover at base
      drawRoundedBox(ctx, 84, 186, 56, 28, 10, '#FACC15');
      drawCircle(ctx, 96, 214, 9, '#334155');
      drawCircle(ctx, 128, 214, 9, '#334155');
      break;
    }
    case 10: {
      // Electron Shell Architect: Mid-century Quantum Hotel with orbital floors
      drawRoundedBox(ctx, 62, 46, 132, 174, 18, '#FEF3C7');
      drawRoundedBox(ctx, 54, 38, 148, 22, 10, '#6366F1');
      // Labeled floors
      const floors = ['2p', '2s', '1s'];
      floors.forEach((lbl, idx) => {
        const fy = 72 + idx * 42;
        drawRoundedBox(ctx, 74, fy, 108, 32, 8, '#E0E7FF', OUTLINE, 3);
        ctx.fillStyle = '#312E81';
        ctx.font = 'bold 14px "VarelaRound", sans-serif';
        ctx.fillText(lbl, 84, fy + 21);
        drawCircle(ctx, 126, fy + 16, 7, '#F59E0B', OUTLINE, 2);
        drawCircle(ctx, 152, fy + 16, 7, '#22D3EE', OUTLINE, 2);
      });
      drawDoor(ctx, 112, 194, 32, 26, '#F59E0B');
      break;
    }
    case 11: {
      // Ion Matchmaker: Crystal ballroom with + and - lights
      drawBaseCottage(ctx, space, 'gabled');
      drawBadgeLabel(ctx, 76, 146, 'Na⁺', '#EC4899', '#FFF', 13);
      drawBadgeLabel(ctx, 180, 146, 'Cl⁻', '#3B82F6', '#FFF', 13);
      // Giant crystal on roof
      ctx.beginPath();
      ctx.moveTo(128, 28);
      ctx.lineTo(148, 56);
      ctx.lineTo(128, 80);
      ctx.lineTo(108, 56);
      ctx.closePath();
      ctx.fillStyle = '#F472B6';
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 12: {
      // Covalent Tug-of-War: Open-air arena with stretchy bond cables
      drawBaseCottage(ctx, space, 'curved');
      // Stretchy bond rope across roof
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(68, 68);
      ctx.lineTo(188, 68);
      ctx.stroke();
      drawCircle(ctx, 68, 68, 18, '#60A5FA');
      drawCircle(ctx, 188, 68, 18, '#F472B6');
      drawWindow(ctx, 64, 138, 36, 30, '#DBEAFE');
      drawWindow(ctx, 156, 138, 36, 30, '#DBEAFE');
      break;
    }
    case 13: {
      // Lewis Dot Circuit: Navy blueprint workshop with glowing gold dots
      drawBaseCottage(ctx, space, 'flat');
      // Blueprint grid lines
      ctx.strokeStyle = 'rgba(20, 184, 166, 0.35)';
      ctx.lineWidth = 2;
      for (let gx = 64; gx < 200; gx += 22) {
        ctx.beginPath();
        ctx.moveTo(gx, 124);
        ctx.lineTo(gx, 214);
        ctx.stroke();
      }
      // Gold Lewis dots on roof sign
      drawBadgeLabel(ctx, 128, 74, ':O::C::O:', '#0F172A', '#FACC15', 14);
      break;
    }
    case 14: {
      // VSEPR 3D Lab: Modern white sculpture studio with tetrahedral spheres
      drawBaseCottage(ctx, space, 'flat');
      drawWindow(ctx, 60, 134, 42, 42, '#EDE9FE');
      drawWindow(ctx, 154, 134, 42, 42, '#EDE9FE');
      // 3D molecule sculpture on roof
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(128, 66);
      ctx.lineTo(96, 86);
      ctx.moveTo(128, 66);
      ctx.lineTo(160, 86);
      ctx.moveTo(128, 66);
      ctx.lineTo(128, 38);
      ctx.stroke();
      drawCircle(ctx, 128, 66, 14, '#8B5CF6');
      drawCircle(ctx, 96, 86, 10, '#38BDF8');
      drawCircle(ctx, 160, 86, 10, '#38BDF8');
      drawCircle(ctx, 128, 38, 10, '#F472B6');
      break;
    }
    case 15: {
      // Polarity Courier: Vertical delivery tower with water droplets
      drawBaseCottage(ctx, space, 'tower');
      drawWindow(ctx, 90, 92, 32, 26, '#BAE6FD');
      drawWindow(ctx, 134, 92, 32, 26, '#BAE6FD');
      drawWindow(ctx, 90, 132, 76, 26, '#7DD3FC');
      // Droplet emblem on top
      ctx.beginPath();
      ctx.moveTo(128, 22);
      ctx.quadraticCurveTo(148, 48, 128, 56);
      ctx.quadraticCurveTo(108, 48, 128, 22);
      ctx.fillStyle = '#38BDF8';
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 16: {
      // Metallic Sea Conductor: Copper blacksmith forge with anvil sign
      drawBaseCottage(ctx, space, 'gabled');
      drawWindow(ctx, 60, 140, 38, 32, '#FB923C');
      drawWindow(ctx, 158, 140, 38, 32, '#38BDF8');
      // Anvil silhouette on roof
      drawRoundedBox(ctx, 96, 62, 64, 18, 6, '#475569');
      drawRoundedBox(ctx, 110, 78, 36, 16, 4, '#64748B');
      break;
    }
    case 17: {
      // Nomenclature Detective: Port customs station with crates
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 26, 184, 34, 34, 6, '#D97706');
      drawRoundedBox(ctx, 196, 184, 34, 34, 6, '#B45309');
      drawWindow(ctx, 62, 136, 40, 32, '#FEF08A');
      drawWindow(ctx, 154, 136, 40, 32, '#FEF08A');
      drawBadgeLabel(ctx, 128, 76, 'PORT CUSTOMS', '#92400E', '#FFF', 11);
      break;
    }
    case 18: {
      // Equation Scales: Twin-chamber reactor with giant balance beam
      drawRoundedBox(ctx, 48, 124, 64, 94, 16, '#FFFBEB');
      drawRoundedBox(ctx, 144, 124, 64, 94, 16, '#FFFBEB');
      drawRoundedBox(ctx, 108, 142, 40, 76, 10, '#B45309');
      // Balance beam on top
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(128, 142);
      ctx.lineTo(128, 74);
      ctx.moveTo(64, 80);
      ctx.lineTo(192, 80);
      ctx.stroke();
      drawCircle(ctx, 64, 96, 16, '#EF4444');
      drawCircle(ctx, 192, 96, 16, '#3B82F6');
      break;
    }
    case 19: {
      // Reaction Classifier Express: Railway control tower & tracks
      drawBaseCottage(ctx, space, 'tower');
      // Control tower glass cab
      drawRoundedBox(ctx, 56, 56, 144, 44, 12, '#BAE6FD');
      drawRoundedBox(ctx, 48, 44, 160, 18, 9, '#DC2626');
      // Track ties at bottom
      drawRoundedBox(ctx, 24, 210, 208, 12, 5, '#64748B');
      drawBadgeLabel(ctx, 128, 134, 'EXPRESS', '#DC2626', '#FFF', 12);
      break;
    }
    case 22: {
      // Mole Bridge Builder: Suspension bridge with 6.02x10^23 pylons
      // Left & right towers
      drawRoundedBox(ctx, 46, 62, 26, 156, 8, '#EA580C');
      drawRoundedBox(ctx, 184, 62, 26, 156, 8, '#EA580C');
      // Roadway deck
      drawRoundedBox(ctx, 20, 162, 216, 24, 8, '#FFEDD5');
      // Suspension cables
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(58, 72);
      ctx.quadraticCurveTo(128, 156, 198, 72);
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 114, '6.02×10²³', '#2B2336', '#FFD166', 13);
      break;
    }
    case 23: {
      // Stoichiometry Rocket Fuel: Orbital rocket on launchpad
      // Launchpad base
      drawRoundedBox(ctx, 44, 188, 168, 32, 10, '#475569');
      // Fuel tanks H2 / O2
      drawRoundedBox(ctx, 48, 120, 32, 68, 14, '#38BDF8');
      drawRoundedBox(ctx, 176, 120, 32, 68, 14, '#F97316');
      // Sleek white rocket
      ctx.beginPath();
      ctx.moveTo(128, 32);
      ctx.quadraticCurveTo(158, 78, 154, 176);
      ctx.lineTo(102, 176);
      ctx.quadraticCurveTo(98, 78, 128, 32);
      ctx.closePath();
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      // Rocket nose & window
      drawCircle(ctx, 128, 104, 14, '#38BDF8');
      // Fins
      ctx.beginPath();
      ctx.moveTo(102, 148);
      ctx.lineTo(84, 184);
      ctx.lineTo(104, 176);
      ctx.closePath();
      ctx.fillStyle = '#EF4444';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(154, 148);
      ctx.lineTo(172, 184);
      ctx.lineTo(152, 176);
      ctx.closePath();
      ctx.fillStyle = '#EF4444';
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 27: {
      // Submarine Pressure Dive: Bright yellow submarine over deep-sea dock
      drawRoundedBox(ctx, 36, 182, 184, 34, 14, '#0369A1');
      // Yellow submarine hull
      drawRoundedBox(ctx, 54, 106, 148, 68, 34, '#FACC15');
      // Conning tower
      drawRoundedBox(ctx, 104, 72, 48, 40, 14, '#FACC15');
      // Periscope
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(128, 72);
      ctx.lineTo(128, 48);
      ctx.lineTo(146, 48);
      ctx.stroke();
      // Portholes
      drawCircle(ctx, 92, 140, 15, '#7DD3FC');
      drawCircle(ctx, 128, 140, 15, '#7DD3FC');
      drawCircle(ctx, 164, 140, 15, '#7DD3FC');
      break;
    }
    case 28: {
      // Hot Air Balloon Rally: Giant colorful striped balloon + basket
      // Basket
      drawRoundedBox(ctx, 104, 176, 48, 38, 10, '#D97706');
      // Ropes
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(112, 176);
      ctx.lineTo(104, 146);
      ctx.moveTo(144, 176);
      ctx.lineTo(152, 146);
      ctx.stroke();
      // Balloon envelope
      drawCircle(ctx, 128, 92, 62, '#F43F5E');
      ctx.beginPath();
      ctx.ellipse(128, 92, 34, 61, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#FACC15';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(128, 92, 14, 61, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#38BDF8';
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 29: {
      // Mars Habitat Dome: Terracotta base + geodesic glass dome with plants
      drawRoundedBox(ctx, 36, 178, 184, 40, 16, '#C2410C');
      ctx.beginPath();
      ctx.arc(128, 178, 76, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = 'rgba(186, 230, 253, 0.82)';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      // Green plants inside dome
      drawCircle(ctx, 98, 162, 18, '#22C55E');
      drawCircle(ctx, 128, 152, 22, '#16A34A');
      drawCircle(ctx, 158, 164, 16, '#4ADE80');
      drawBadgeLabel(ctx, 128, 198, 'PV = nRT', '#2B2336', '#FED7AA', 12);
      break;
    }
    case 35: {
      // Titration Dropper Challenge: Giant glass burette & pink Erlenmeyer flask
      // Flask base
      ctx.beginPath();
      ctx.moveTo(106, 122);
      ctx.lineTo(150, 122);
      ctx.lineTo(188, 212);
      ctx.lineTo(68, 212);
      ctx.closePath();
      ctx.fillStyle = '#FDF2F8';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      // Pale pink liquid inside
      ctx.beginPath();
      ctx.moveTo(86, 172);
      ctx.lineTo(170, 172);
      ctx.lineTo(184, 208);
      ctx.lineTo(72, 208);
      ctx.closePath();
      ctx.fillStyle = '#F9A8D4';
      ctx.fill();
      // Giant burette above
      drawRoundedBox(ctx, 114, 34, 28, 80, 10, '#E0F2FE');
      drawRoundedBox(ctx, 102, 86, 52, 10, 5, '#EC4899');
      break;
    }
    case 37: {
      // Calorimeter Campfire: Cozy wilderness tent + campfire
      ctx.beginPath();
      ctx.moveTo(42, 214);
      ctx.lineTo(118, 74);
      ctx.lineTo(194, 214);
      ctx.closePath();
      ctx.fillStyle = '#FB923C';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      // Tent opening
      ctx.beginPath();
      ctx.moveTo(92, 214);
      ctx.lineTo(118, 134);
      ctx.lineTo(144, 214);
      ctx.closePath();
      ctx.fillStyle = '#431407';
      ctx.fill();
      ctx.stroke();
      // Campfire on right
      drawCircle(ctx, 204, 198, 16, '#F97316');
      drawCircle(ctx, 204, 194, 9, '#FDE047', 'transparent', 0);
      break;
    }
    case 38: {
      // Endo vs Exo Thermal Pack Lab: Split icy-blue & ember-orange cabin
      drawRoundedBox(ctx, 48, 112, 80, 108, 12, '#BAE6FD');
      drawRoundedBox(ctx, 128, 112, 80, 108, 12, '#FED7AA');
      ctx.beginPath();
      ctx.moveTo(34, 120);
      ctx.lineTo(128, 52);
      ctx.lineTo(222, 120);
      ctx.closePath();
      ctx.fillStyle = '#7C2D12';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawBadgeLabel(ctx, 88, 152, 'ENDO', '#0284C7', '#FFF', 11);
      drawBadgeLabel(ctx, 168, 152, 'EXO', '#EA580C', '#FFF', 11);
      break;
    }
    case 41: {
      // Equilibrium Seesaw: Industrial reactor with giant ⇌ roof sign
      drawBaseCottage(ctx, space, 'flat');
      drawWindow(ctx, 60, 136, 40, 34, '#BAE6FD');
      drawWindow(ctx, 156, 136, 40, 34, '#A7F3D0');
      drawBadgeLabel(ctx, 128, 68, 'A ⇌ B', '#0369A1', '#FFF', 18);
      break;
    }
    case 42: {
      // Voltaic Battery Builder: Twin glowing beaker cells + voltmeter
      drawRoundedBox(ctx, 44, 114, 68, 102, 14, '#FEF9C3');
      drawRoundedBox(ctx, 144, 114, 68, 102, 14, '#BAE6FD');
      // Salt bridge arch
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(128, 122, 42, Math.PI, 0);
      ctx.stroke();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 4;
      ctx.stroke();
      // Voltmeter badge
      drawBadgeLabel(ctx, 128, 60, '1.10 V', '#2B2336', '#FACC15', 15);
      break;
    }
    case 48: {
      // Nuclear Chain Reactor Control: Cherenkov-blue glowing power dome
      drawBaseCottage(ctx, space, 'dome');
      // Glowing Cherenkov core window
      drawCircle(ctx, 128, 124, 24, '#38BDF8', '#E0F2FE', 4);
      // Boron control rods
      drawRoundedBox(ctx, 112, 64, 8, 42, 4, '#334155');
      drawRoundedBox(ctx, 136, 64, 8, 42, 4, '#334155');
      break;
    }
    case 49: {
      // Flame Test Fireworks Factory: Rooftop fireworks barge
      // Barge hull
      ctx.beginPath();
      ctx.moveTo(32, 174);
      ctx.lineTo(224, 174);
      ctx.lineTo(204, 214);
      ctx.lineTo(52, 214);
      ctx.closePath();
      ctx.fillStyle = '#4C1D95';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      // Launch tubes
      drawRoundedBox(ctx, 74, 126, 22, 48, 6, '#F43F5E');
      drawRoundedBox(ctx, 117, 118, 22, 56, 6, '#10B981');
      drawRoundedBox(ctx, 160, 126, 22, 48, 6, '#FACC15');
      // Starburst above
      const colors = ['#F43F5E', '#34D399', '#FACC15', '#C084FC', '#38BDF8'];
      colors.forEach((c, idx) => {
        const ang = (idx / colors.length) * Math.PI * 2;
        drawCircle(ctx, 128 + Math.cos(ang) * 34, 68 + Math.sin(ang) * 24, 7, c, '#FFF', 2);
      });
      drawCircle(ctx, 128, 68, 9, '#FFFFFF', OUTLINE, 2.5);
      break;
    }
    case 50: {
      // Green Chemistry Cleanup Crew: River-valley eco-rescue HQ
      drawBaseCottage(ctx, space, 'curved');
      drawWindow(ctx, 60, 136, 42, 32, '#A7F3D0');
      drawWindow(ctx, 154, 136, 42, 32, '#BAE6FD');
      // Sparkling river ribbon in front
      drawRoundedBox(ctx, 26, 202, 204, 18, 9, '#38BDF8');
      drawBadgeLabel(ctx, 128, 64, 'ECO HQ', '#059669', '#FFF', 13);
      break;
    }

    // ==================== REGION 02: PHYSICS WORLD LANDMARKS (51-100) ====================
    case 51: {
      // Push, Pull & Ramp Workshop: Cozy sunlit attic woodshop with ramp & wooden crate
      drawBaseCottage(ctx, space, 'gabled');
      drawWindow(ctx, 60, 134, 40, 32, '#FEF08A');
      drawWindow(ctx, 156, 134, 40, 32, '#FED7AA');
      // Angled wooden ramp + toy crate in front
      ctx.beginPath();
      ctx.moveTo(26, 216);
      ctx.lineTo(96, 186);
      ctx.lineTo(96, 216);
      ctx.closePath();
      ctx.fillStyle = '#D97706';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundedBox(ctx, 44, 172, 26, 24, 5, '#F59E0B');
      drawBadgeLabel(ctx, 128, 72, 'PUSH • PULL', '#B45309', '#FFF', 11);
      break;
    }
    case 52: {
      // Friction Terrain Rally: Off-road garage with 4 surface strips
      drawBaseCottage(ctx, space, 'flat');
      drawWindow(ctx, 60, 134, 42, 30, '#BAE6FD');
      drawWindow(ctx, 154, 134, 42, 30, '#FDE68A');
      // 4 mini terrain strips (ice, mud, gravel, rubber)
      drawRoundedBox(ctx, 28, 204, 50, 14, 5, '#7DD3FC', OUTLINE, 3);
      drawRoundedBox(ctx, 78, 204, 50, 14, 5, '#92400E', OUTLINE, 3);
      drawRoundedBox(ctx, 128, 204, 50, 14, 5, '#9CA3AF', OUTLINE, 3);
      drawRoundedBox(ctx, 178, 204, 50, 14, 5, '#1F2937', OUTLINE, 3);
      drawBadgeLabel(ctx, 128, 74, 'GRIP RALLY', '#CA8A04', '#FFF', 12);
      break;
    }
    case 53: {
      // Simple Machine Castle: Medieval stone keep with battlements & hoist pulley
      drawRoundedBox(ctx, 56, 86, 144, 132, 12, '#E7E5E4');
      // Battlements
      for (let i = 0; i < 4; i++) {
        drawRoundedBox(ctx, 52 + i * 40, 66, 28, 26, 5, '#D6D3D1');
      }
      drawDoor(ctx, 108, 162, 40, 56, '#78350F');
      drawWindow(ctx, 72, 114, 24, 30, '#FEF08A');
      drawWindow(ctx, 160, 114, 24, 30, '#FEF08A');
      // Pulley beam & hoisted stone
      drawRoundedBox(ctx, 166, 74, 54, 10, 4, '#92400E');
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(210, 84);
      ctx.lineTo(210, 138);
      ctx.stroke();
      drawRoundedBox(ctx, 194, 138, 32, 26, 6, '#A8A29E');
      break;
    }
    case 54: {
      // Tug-of-War Net Force Arena: Comic stadium with glowing rope & N badge
      drawBaseCottage(ctx, space, 'curved');
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(56, 68);
      ctx.lineTo(200, 68);
      ctx.stroke();
      drawCircle(ctx, 128, 68, 14, '#EF4444');
      drawBadgeLabel(ctx, 128, 106, 'ΣF = ma', '#DC2626', '#FFF', 13);
      drawWindow(ctx, 60, 142, 38, 30, '#FECACA');
      drawWindow(ctx, 158, 142, 38, 30, '#BFDBFE');
      break;
    }
    case 55: {
      // Gravity Drop Observatory: Tall tri-panel Moon/Mars/Earth tower
      drawRoundedBox(ctx, 76, 44, 104, 174, 18, '#E0E7FF');
      drawRoundedBox(ctx, 84, 56, 88, 44, 10, '#334155', OUTLINE, 3); // Moon
      drawRoundedBox(ctx, 84, 106, 88, 44, 10, '#C2410C', OUTLINE, 3); // Mars
      drawRoundedBox(ctx, 84, 156, 88, 46, 10, '#38BDF8', OUTLINE, 3); // Earth
      drawCircle(ctx, 128, 78, 10, '#E2E8F0', OUTLINE, 2.5);
      drawCircle(ctx, 128, 128, 10, '#FB923C', OUTLINE, 2.5);
      drawCircle(ctx, 128, 178, 10, '#22C55E', OUTLINE, 2.5);
      break;
    }
    case 56: {
      // Speed Trap Express: Sleek neon commuter rail station
      drawBaseCottage(ctx, space, 'curved');
      drawRoundedBox(ctx, 26, 198, 204, 18, 8, '#0F172A');
      drawRoundedBox(ctx, 46, 186, 164, 16, 8, '#06B6D4');
      drawWindow(ctx, 58, 134, 44, 30, '#67E8F9');
      drawWindow(ctx, 154, 134, 44, 30, '#67E8F9');
      drawBadgeLabel(ctx, 128, 68, 'v = d / t', '#0E7490', '#FFF', 13);
      break;
    }
    case 57: {
      // Graph Runner: Dark-slate oscilloscope hall with cyan position-time trace
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 58, 126, 140, 56, 10, '#0F172A');
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(68, 172);
      ctx.lineTo(100, 144);
      ctx.lineTo(140, 144);
      ctx.lineTo(186, 134);
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 76, 'x(t) LAB', '#0F172A', '#22D3EE', 13);
      break;
    }
    case 58: {
      // Velocity Slope Circuit: Sleek EV dragstrip & finish gate
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 26, 198, 204, 20, 8, '#1E293B');
      drawRoundedBox(ctx, 84, 184, 88, 18, 9, '#10B981');
      drawBadgeLabel(ctx, 128, 72, 'v–t CIRCUIT', '#0F172A', '#34D399', 12);
      break;
    }
    case 60: {
      // Trebuchet Arc Master: Sunlit canyon tower + wooden counterweight trebuchet
      drawRoundedBox(ctx, 42, 174, 172, 44, 12, '#D97706');
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(84, 174);
      ctx.lineTo(116, 94);
      ctx.lineTo(148, 174);
      ctx.moveTo(56, 126);
      ctx.lineTo(192, 62);
      ctx.stroke();
      drawRoundedBox(ctx, 48, 126, 26, 28, 6, '#78350F');
      drawCircle(ctx, 194, 62, 11, '#FACC15');
      break;
    }
    case 62: {
      // Space Station Spin: Rotating orbital wheel station
      drawCircle(ctx, 128, 128, 74, '#1E3A8A');
      drawCircle(ctx, 128, 128, 52, '#E0F2FE');
      drawCircle(ctx, 128, 128, 24, '#2563EB');
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(128, 54);
      ctx.lineTo(128, 202);
      ctx.moveTo(54, 128);
      ctx.lineTo(202, 128);
      ctx.stroke();
      drawCircle(ctx, 128, 128, 16, '#FACC15');
      break;
    }
    case 64: {
      // Rocket Sled F=ma Lab: Salt-flat rail with sleek aluminum rocket sled
      drawRoundedBox(ctx, 22, 186, 212, 26, 10, '#FED7AA');
      drawRoundedBox(ctx, 30, 178, 196, 10, 4, '#64748B');
      drawRoundedBox(ctx, 62, 134, 126, 44, 20, '#E2E8F0');
      drawRoundedBox(ctx, 40, 146, 28, 20, 6, '#F97316');
      drawCircle(ctx, 152, 156, 12, '#38BDF8');
      drawBadgeLabel(ctx, 128, 86, 'F = ma', '#EA580C', '#FFF', 16);
      break;
    }
    case 68: {
      // Truss Bridge Load Test: Triangular steel-and-wood truss span
      drawRoundedBox(ctx, 20, 174, 216, 24, 8, '#EA580C');
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(32, 174);
      ctx.lineTo(78, 96);
      ctx.lineTo(128, 174);
      ctx.lineTo(178, 96);
      ctx.lineTo(224, 174);
      ctx.moveTo(78, 96);
      ctx.lineTo(178, 96);
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 66, 'TRUSS BRIDGE', '#9A3412', '#FFF', 11);
      break;
    }
    case 69: {
      // Roller Coaster Energy Architect: Colorful steel coaster loop + hills
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(26, 202);
      ctx.quadraticCurveTo(64, 118, 98, 184);
      ctx.moveTo(158, 184);
      ctx.quadraticCurveTo(192, 118, 230, 202);
      ctx.stroke();
      ctx.strokeStyle = '#EC4899';
      ctx.lineWidth = 5;
      ctx.stroke();
      // Vertical loop
      ctx.beginPath();
      ctx.arc(128, 126, 52, 0, Math.PI * 2);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 12;
      ctx.stroke();
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 6;
      ctx.stroke();
      // Coaster car at top of loop
      drawRoundedBox(ctx, 110, 62, 36, 18, 7, '#38BDF8');
      drawBadgeLabel(ctx, 128, 204, 'KE + PE', '#DB2777', '#FFF', 13);
      break;
    }
    case 73: {
      // Spring Launcher & Hooke's Law: Retro pinball pavilion with giant coiled spring
      drawBaseCottage(ctx, space, 'curved');
      drawRoundedBox(ctx, 56, 124, 144, 52, 10, '#1E1B4B');
      // Coiled zigzag spring
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(72, 150);
      for (let i = 0; i < 6; i++) {
        ctx.lineTo(82 + i * 16, i % 2 === 0 ? 136 : 164);
      }
      ctx.lineTo(176, 150);
      ctx.stroke();
      drawCircle(ctx, 184, 150, 11, '#E2E8F0');
      drawBadgeLabel(ctx, 128, 68, 'F = -kx', '#BE123C', '#FFF', 13);
      break;
    }
    case 74: {
      // Pendulum Clockmaker: Antique golden horology clock tower
      drawBaseCottage(ctx, space, 'tower');
      drawCircle(ctx, 128, 112, 34, '#FFFBEB');
      // Clock hands
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(128, 112);
      ctx.lineTo(128, 90);
      ctx.moveTo(128, 112);
      ctx.lineTo(146, 112);
      ctx.stroke();
      // Pendulum rod below
      ctx.beginPath();
      ctx.moveTo(128, 146);
      ctx.lineTo(142, 190);
      ctx.stroke();
      drawCircle(ctx, 144, 196, 12, '#F59E0B');
      break;
    }
    case 75: {
      // Archimedes Submarine Salvage: Yellow ROV sub & lift balloons
      drawRoundedBox(ctx, 36, 182, 184, 34, 14, '#0284C7');
      drawRoundedBox(ctx, 56, 108, 144, 64, 30, '#FACC15');
      drawCircle(ctx, 98, 140, 16, '#BAE6FD');
      drawCircle(ctx, 152, 140, 16, '#BAE6FD');
      drawCircle(ctx, 128, 64, 24, '#FB923C');
      break;
    }
    case 77: {
      // Airfoil Wind Tunnel: Sleek dark-slate tunnel with airfoil wing & streamlines
      drawBaseCottage(ctx, space, 'curved');
      drawRoundedBox(ctx, 54, 124, 148, 56, 12, '#0F172A');
      // White smoke streamlines
      ctx.strokeStyle = '#BAE6FD';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(62, 138);
      ctx.quadraticCurveTo(128, 124, 194, 138);
      ctx.moveTo(62, 166);
      ctx.quadraticCurveTo(128, 174, 194, 166);
      ctx.stroke();
      // Airfoil wing
      ctx.beginPath();
      ctx.moveTo(88, 152);
      ctx.quadraticCurveTo(124, 136, 168, 154);
      ctx.quadraticCurveTo(124, 160, 88, 152);
      ctx.closePath();
      ctx.fillStyle = '#38BDF8';
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 78: {
      // Cabin Insulation Challenge: Split snowy-arctic & sunny-desert cabin
      drawRoundedBox(ctx, 48, 112, 80, 108, 12, '#BAE6FD');
      drawRoundedBox(ctx, 128, 112, 80, 108, 12, '#FED7AA');
      ctx.beginPath();
      ctx.moveTo(34, 120);
      ctx.lineTo(128, 52);
      ctx.lineTo(222, 120);
      ctx.closePath();
      ctx.fillStyle = '#0369A1';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawBadgeLabel(ctx, 88, 152, 'SNOW', '#0284C7', '#FFF', 11);
      drawBadgeLabel(ctx, 168, 152, 'SOLAR', '#EA580C', '#FFF', 11);
      break;
    }
    case 79: {
      // Steam Engine Cycle Master: Locomotive boiler hall with brass dials
      drawBaseCottage(ctx, space, 'curved');
      drawRoundedBox(ctx, 64, 46, 26, 42, 8, '#7C2D12');
      drawCircle(ctx, 86, 148, 22, '#F59E0B');
      drawCircle(ctx, 170, 148, 22, '#EF4444');
      drawBadgeLabel(ctx, 128, 92, 'P–V CYCLE', '#7C2D12', '#FEF08A', 12);
      break;
    }
    case 80: {
      // Wave Tank Sculptor: Translucent glass wave tank with glowing sine wave
      drawRoundedBox(ctx, 36, 98, 184, 118, 18, '#E0F2FE');
      ctx.beginPath();
      ctx.moveTo(42, 162);
      ctx.bezierCurveTo(74, 118, 104, 198, 134, 152);
      ctx.bezierCurveTo(164, 108, 194, 188, 214, 150);
      ctx.lineTo(214, 210);
      ctx.lineTo(42, 210);
      ctx.closePath();
      ctx.fillStyle = '#06B6D4';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 72, 'v = f λ', '#0E7490', '#FFF', 14);
      break;
    }
    case 81: {
      // Sound Studio Synthesizer: Neon recording booth with dancing equalizer bars
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 56, 126, 144, 52, 10, '#1E1B4B');
      const eqColors = ['#F43F5E', '#FACC15', '#34D399', '#38BDF8', '#C084FC'];
      const eqH = [26, 38, 22, 42, 30];
      eqColors.forEach((c, idx) => {
        drawRoundedBox(ctx, 70 + idx * 24, 172 - eqH[idx], 16, eqH[idx], 4, c, OUTLINE, 2.5);
      });
      drawBadgeLabel(ctx, 128, 70, 'ON AIR', '#EC4899', '#FFF', 12);
      break;
    }
    case 84: {
      // Laser Mirror Temple: Golden ancient sanctuary with sunbeam laser
      drawRoundedBox(ctx, 48, 118, 160, 100, 10, '#FEF3C7');
      ctx.beginPath();
      ctx.moveTo(32, 122);
      ctx.lineTo(128, 52);
      ctx.lineTo(224, 122);
      ctx.closePath();
      ctx.fillStyle = '#D97706';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      // Golden laser reflection path
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(40, 168);
      ctx.lineTo(128, 134);
      ctx.lineTo(216, 168);
      ctx.stroke();
      drawCircle(ctx, 128, 134, 12, '#38BDF8');
      break;
    }
    case 85: {
      // Prism & Lens Optician: Glass prism splitting rainbow beam
      drawBaseCottage(ctx, space, 'gabled');
      // Rainbow fan
      const rainbow = ['#EF4444', '#F97316', '#FACC15', '#22C55E', '#3B82F6', '#A855F7'];
      rainbow.forEach((c, idx) => {
        ctx.strokeStyle = c;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(142, 148);
        ctx.lineTo(226, 124 + idx * 10);
        ctx.stroke();
      });
      // Glass prism triangle
      ctx.beginPath();
      ctx.moveTo(128, 114);
      ctx.lineTo(160, 172);
      ctx.lineTo(96, 172);
      ctx.closePath();
      ctx.fillStyle = 'rgba(224, 242, 254, 0.9)';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      break;
    }
    case 86: {
      // Stage Lighting Color Mixer: Grand theater with R/G/B spotlights
      drawBaseCottage(ctx, space, 'flat');
      drawCircle(ctx, 98, 152, 24, 'rgba(239, 68, 68, 0.72)', OUTLINE, 2.5);
      drawCircle(ctx, 158, 152, 24, 'rgba(59, 130, 246, 0.72)', OUTLINE, 2.5);
      drawCircle(ctx, 128, 134, 24, 'rgba(34, 197, 94, 0.72)', OUTLINE, 2.5);
      drawBadgeLabel(ctx, 128, 70, 'RGB STAGE', '#F43F5E', '#FFF', 12);
      break;
    }
    case 88: {
      // Light the Town: Cozy twilight row-houses with glowing golden windows
      drawRoundedBox(ctx, 42, 114, 76, 104, 14, '#1E3A8A');
      drawRoundedBox(ctx, 126, 98, 88, 120, 14, '#312E81');
      drawWindow(ctx, 56, 134, 22, 24, '#FDE047');
      drawWindow(ctx, 84, 134, 22, 24, '#FDE047');
      drawWindow(ctx, 140, 120, 24, 24, '#FDE047');
      drawWindow(ctx, 174, 120, 24, 24, '#FDE047');
      drawWindow(ctx, 140, 156, 58, 22, '#FACC15');
      drawBadgeLabel(ctx, 128, 68, 'CIRCUIT TOWN', '#FACC15', '#1E1B4B', 11);
      break;
    }
    case 90: {
      // Magnet Maze Navigator: Harbor lighthouse with giant red/blue bar magnet
      drawBaseCottage(ctx, space, 'tower');
      drawRoundedBox(ctx, 76, 86, 52, 26, 6, '#EF4444');
      drawRoundedBox(ctx, 128, 86, 52, 26, 6, '#2563EB');
      drawBadgeLabel(ctx, 102, 99, 'N', 'transparent', '#FFF', 13);
      drawBadgeLabel(ctx, 154, 99, 'S', 'transparent', '#FFF', 13);
      drawCircle(ctx, 128, 44, 16, '#FEF08A');
      break;
    }
    case 92: {
      // Faraday's Dynamo Dam: Mountain hydroelectric dam with rushing waterfall
      drawRoundedBox(ctx, 42, 92, 172, 126, 14, '#94A3B8');
      drawRoundedBox(ctx, 92, 114, 72, 102, 10, '#38BDF8');
      drawCircle(ctx, 128, 166, 22, '#F59E0B');
      drawBadgeLabel(ctx, 128, 66, 'DYNAMO DAM', '#1E40AF', '#FFF', 12);
      break;
    }
    case 94: {
      // Kepler's Orbit Slingshot: Deep-indigo observatory dome with ringed planet
      drawBaseCottage(ctx, space, 'dome');
      ctx.save();
      ctx.translate(128, 96);
      ctx.rotate(-0.25);
      ctx.beginPath();
      ctx.ellipse(0, 0, 82, 22, 0, 0, Math.PI * 2);
      ctx.strokeStyle = '#A855F7';
      ctx.lineWidth = 5;
      ctx.stroke();
      drawCircle(ctx, 0, 0, 20, '#F59E0B');
      drawCircle(ctx, 76, 0, 8, '#38BDF8', OUTLINE, 2.5);
      ctx.restore();
      break;
    }
    case 98: {
      // Geothermal Heat Pump Town: Snow-dusted Nordic cottage + underground coils
      drawBaseCottage(ctx, space, 'gabled');
      drawWindow(ctx, 62, 134, 38, 30, '#FEF08A');
      drawWindow(ctx, 156, 134, 38, 30, '#FEF08A');
      // Red/Blue underground geothermal loop
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(104, 212, 22, 0, Math.PI);
      ctx.stroke();
      ctx.strokeStyle = '#38BDF8';
      ctx.beginPath();
      ctx.arc(152, 212, 22, 0, Math.PI);
      ctx.stroke();
      break;
    }
    case 99: {
      // Gyroscope Satellite Pointer: Gold-foil space telescope with solar wings
      drawRoundedBox(ctx, 28, 110, 56, 36, 8, '#2563EB');
      drawRoundedBox(ctx, 172, 110, 56, 36, 8, '#2563EB');
      drawCircle(ctx, 128, 128, 44, '#F59E0B');
      drawCircle(ctx, 128, 128, 28, '#1E1B4B');
      drawCircle(ctx, 128, 128, 12, '#38BDF8');
      drawBadgeLabel(ctx, 128, 62, 'L = Iω', '#1E1B4B', '#FACC15', 14);
      break;
    }
    case 100: {
      // Mars Rover Engineering Capstone: Red Planet command deck + Mars rover
      drawRoundedBox(ctx, 32, 168, 192, 48, 16, '#991B1B');
      drawBaseCottage(ctx, space, 'dome');
      // Mini Mars Rover on deck
      drawRoundedBox(ctx, 88, 164, 80, 26, 10, '#FACC15');
      drawCircle(ctx, 98, 194, 11, '#334155');
      drawCircle(ctx, 128, 194, 11, '#334155');
      drawCircle(ctx, 158, 194, 11, '#334155');
      drawBadgeLabel(ctx, 128, 56, 'MARS CAPSTONE', '#DC2626', '#FFF', 11);
      break;
    }
    // ================= REGION 03: EARTH & SPACE WORLD LANDMARKS =================
    case 101: {
      // Cloud Hopper: Water Cycle Relay — Bay rising into misty mountain peaks + reservoir
      ctx.beginPath();
      ctx.moveTo(28, 218);
      ctx.lineTo(86, 86);
      ctx.lineTo(136, 146);
      ctx.lineTo(182, 74);
      ctx.lineTo(228, 218);
      ctx.closePath();
      ctx.fillStyle = '#38BDF8';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      // Snow caps
      ctx.beginPath();
      ctx.moveTo(72, 118);
      ctx.lineTo(86, 86);
      ctx.lineTo(104, 118);
      ctx.closePath();
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.stroke();
      // Sparkling reservoir basin
      drawRoundedBox(ctx, 42, 178, 172, 40, 14, '#0284C7');
      drawCircle(ctx, 108, 62, 18, '#FFFFFF');
      drawCircle(ctx, 134, 58, 22, '#FFFFFF');
      drawCircle(ctx, 160, 64, 16, '#FFFFFF');
      drawBadgeLabel(ctx, 128, 198, 'WATER CYCLE', '#0369A1', '#FFF', 11);
      break;
    }
    case 102: {
      // Dew Point Cloud Sculptor — Sky-weather observatory tower with brass hygrometer dial
      drawBaseCottage(ctx, space, 'tower');
      drawCircle(ctx, 128, 114, 28, '#F59E0B');
      drawCircle(ctx, 128, 114, 20, '#FFFBEB', OUTLINE, 3);
      ctx.strokeStyle = '#0284C7';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(128, 114);
      ctx.lineTo(140, 102);
      ctx.stroke();
      drawCircle(ctx, 64, 92, 18, '#FFFFFF');
      drawCircle(ctx, 194, 98, 18, '#E0F2FE');
      break;
    }
    case 103: {
      // Weather Front Forecaster — Broadcast radar center with spinning Doppler dome
      drawBaseCottage(ctx, space, 'flat');
      drawCircle(ctx, 128, 66, 30, '#FFFFFF');
      ctx.strokeStyle = '#3B82F6';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(128, 66, 18, -0.5, 1.8);
      ctx.stroke();
      drawWindow(ctx, 58, 134, 44, 34, '#93C5FD');
      drawWindow(ctx, 154, 134, 44, 34, '#FCA5A5');
      drawBadgeLabel(ctx, 128, 108, 'DOPPLER', '#1D4ED8', '#FFF', 11);
      break;
    }
    case 106: {
      // Hurricane Tracker & Surge Shield — Coastal emergency post + sea wall
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 30, 192, 196, 26, 8, '#64748B');
      drawWindow(ctx, 56, 132, 46, 34, '#FED7AA');
      drawWindow(ctx, 154, 132, 46, 34, '#BAE6FD');
      drawBadgeLabel(ctx, 128, 72, 'STORM SHIELD', '#EA580C', '#FFF', 11);
      break;
    }
    case 109: {
      // Ocean Conveyor Navigator — Deep-water research pier with crimson & sapphire currents
      drawRoundedBox(ctx, 28, 168, 200, 50, 14, '#0369A1');
      // Warm surface stream (crimson) & cold deep stream (sapphire)
      ctx.strokeStyle = '#FB7185';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(40, 182);
      ctx.bezierCurveTo(96, 170, 160, 196, 216, 182);
      ctx.stroke();
      ctx.strokeStyle = '#38BDF8';
      ctx.beginPath();
      ctx.moveTo(40, 204);
      ctx.bezierCurveTo(96, 214, 160, 192, 216, 204);
      ctx.stroke();
      drawRoundedBox(ctx, 54, 96, 148, 74, 14, space.wallColor);
      drawRoundedBox(ctx, 46, 82, 164, 22, 10, space.roofColor);
      drawWindow(ctx, 70, 114, 36, 26, '#7DD3FC');
      drawWindow(ctx, 150, 114, 36, 26, '#FDA4AF');
      break;
    }
    case 111: {
      // Albedo & Greenhouse Thermostat — Planetary climate dome with glowing thermostat dial
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 128, 118, 28, '#FFFFFF');
      ctx.beginPath();
      ctx.arc(128, 118, 20, Math.PI * 0.85, Math.PI * 1.6);
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(128, 118, 20, Math.PI * 1.6, Math.PI * 2.15);
      ctx.strokeStyle = '#F97316';
      ctx.lineWidth = 6;
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 56, 'ALBEDO 15°C', '#0284C7', '#FFF', 11);
      break;
    }
    case 114: {
      // Tidal Harbor Lockmaster — Maritime lock & drawbridge with brass tide dial
      drawRoundedBox(ctx, 28, 174, 200, 44, 12, '#0284C7');
      drawRoundedBox(ctx, 36, 106, 56, 112, 10, '#E2E8F0');
      drawRoundedBox(ctx, 164, 106, 56, 112, 10, '#E2E8F0');
      drawRoundedBox(ctx, 84, 134, 88, 16, 6, '#F59E0B');
      drawCircle(ctx, 128, 76, 26, '#1E3A8A');
      drawCircle(ctx, 128, 76, 12, '#38BDF8');
      drawCircle(ctx, 148, 66, 6, '#FEF08A', OUTLINE, 2);
      break;
    }
    case 115: {
      // Mohs Mineral Lab Detective — Jewel-box geology lab with giant faceted crystal
      drawBaseCottage(ctx, space, 'gabled');
      drawWindow(ctx, 56, 136, 40, 32, '#DDD6FE');
      drawWindow(ctx, 160, 136, 40, 32, '#A7F3D0');
      // Giant amethyst crystal on roof
      ctx.beginPath();
      ctx.moveTo(128, 30);
      ctx.lineTo(152, 62);
      ctx.lineTo(140, 94);
      ctx.lineTo(116, 94);
      ctx.lineTo(104, 62);
      ctx.closePath();
      ctx.fillStyle = '#A855F7';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      break;
    }
    case 116: {
      // Rock Cycle Forge — Subterranean geology workshop with glowing magma crucible
      drawBaseCottage(ctx, space, 'curved');
      drawCircle(ctx, 84, 152, 20, '#F97316');
      drawCircle(ctx, 172, 152, 20, '#FACC15');
      drawBadgeLabel(ctx, 128, 64, 'ROCK FORGE', '#9A3412', '#FEF08A', 11);
      break;
    }
    case 117: {
      // Canyon Carver — Red sandstone arch carved by flowing water
      ctx.beginPath();
      ctx.moveTo(30, 218);
      ctx.lineTo(44, 96);
      ctx.quadraticCurveTo(128, 48, 212, 96);
      ctx.lineTo(226, 218);
      ctx.lineTo(176, 218);
      ctx.arc(128, 174, 48, 0, Math.PI, true);
      ctx.lineTo(80, 218);
      ctx.closePath();
      ctx.fillStyle = '#EA580C';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundedBox(ctx, 64, 198, 128, 20, 10, '#38BDF8');
      break;
    }
    case 122: {
      // Journey to the Core — Cross-sectional planetary dome showing Crust/Mantle/Core
      drawCircle(ctx, 128, 134, 78, '#0284C7');
      drawCircle(ctx, 128, 134, 62, '#EA580C');
      drawCircle(ctx, 128, 134, 42, '#F59E0B');
      drawCircle(ctx, 128, 134, 22, '#FEF08A');
      drawBadgeLabel(ctx, 128, 206, "EARTH'S CORE", '#7C2D12', '#FEF08A', 11);
      break;
    }
    case 123: {
      // Pangaea Jigsaw Drift — Illuminated ocean museum table with puzzle continents
      drawRoundedBox(ctx, 34, 104, 188, 114, 20, '#0284C7');
      drawRoundedBox(ctx, 56, 124, 58, 44, 14, '#34D399');
      drawRoundedBox(ctx, 136, 134, 62, 48, 14, '#86EFAC');
      drawRoundedBox(ctx, 98, 166, 48, 34, 12, '#FDE047');
      drawBadgeLabel(ctx, 128, 76, 'PANGAEA', '#0369A1', '#FFF', 13);
      break;
    }
    case 126: {
      // Quake-Proof Skyscraper Shake Table — Steel skyscraper atop hydraulic shake table
      drawRoundedBox(ctx, 34, 192, 188, 26, 8, '#475569');
      drawRoundedBox(ctx, 76, 56, 104, 138, 14, '#E2E8F0');
      drawWindow(ctx, 90, 74, 28, 24, '#38BDF8');
      drawWindow(ctx, 138, 74, 28, 24, '#38BDF8');
      drawWindow(ctx, 90, 112, 28, 24, '#38BDF8');
      drawWindow(ctx, 138, 112, 28, 24, '#38BDF8');
      // Cross-bracing X
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(84, 148);
      ctx.lineTo(172, 188);
      ctx.moveTo(172, 148);
      ctx.lineTo(84, 188);
      ctx.stroke();
      break;
    }
    case 127: {
      // Volcano Observatory: Shield vs. Composite — Twin volcanoes with glowing magma vent
      // Left gentle shield volcano
      ctx.beginPath();
      ctx.moveTo(24, 218);
      ctx.quadraticCurveTo(78, 136, 132, 218);
      ctx.closePath();
      ctx.fillStyle = '#78350F';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      // Right steep composite stratovolcano
      ctx.beginPath();
      ctx.moveTo(106, 218);
      ctx.lineTo(164, 72);
      ctx.lineTo(186, 72);
      ctx.lineTo(234, 218);
      ctx.closePath();
      ctx.fillStyle = '#57534E';
      ctx.fill();
      ctx.stroke();
      // Glowing magma vent
      drawRoundedBox(ctx, 166, 70, 18, 28, 6, '#F97316', OUTLINE, 3);
      drawCircle(ctx, 175, 56, 14, '#FACC15');
      break;
    }
    case 129: {
      // Strata Detective — Striped desert canyon cliff with colorful rock layers
      drawRoundedBox(ctx, 38, 84, 180, 134, 16, '#FDBA74');
      drawRoundedBox(ctx, 40, 110, 176, 24, 4, '#EA580C', OUTLINE, 3);
      drawRoundedBox(ctx, 40, 138, 176, 24, 4, '#FDE047', OUTLINE, 3);
      drawRoundedBox(ctx, 40, 166, 176, 24, 4, '#B45309', OUTLINE, 3);
      drawBadgeLabel(ctx, 128, 62, 'STRATA CLIFF', '#9A3412', '#FFF', 11);
      break;
    }
    case 132: {
      // Fossilization Conditions Sim — Golden glowing amber dome over prehistoric ferns
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 128, 114, 30, '#F59E0B');
      drawCircle(ctx, 128, 114, 18, '#FDE047', OUTLINE, 2.5);
      drawBadgeLabel(ctx, 128, 56, 'AMBER MARSH', '#B45309', '#FFF', 11);
      break;
    }
    case 134: {
      // Axial Tilt Seasons Simulator — Twin winter & summer botanical domes
      // Left snowy winter dome
      ctx.beginPath();
      ctx.arc(82, 164, 46, Math.PI, 0);
      ctx.lineTo(128, 218);
      ctx.lineTo(36, 218);
      ctx.closePath();
      ctx.fillStyle = '#BAE6FD';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      // Right sunlit summer dome
      ctx.beginPath();
      ctx.arc(174, 164, 46, Math.PI, 0);
      ctx.lineTo(220, 218);
      ctx.lineTo(128, 218);
      ctx.closePath();
      ctx.fillStyle = '#86EFAC';
      ctx.fill();
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 86, '23.5° TILT', '#047857', '#FFF', 12);
      break;
    }
    case 135: {
      // Lunar Phase Navigator — Indigo coastal observatory with gleaming brass lunarium
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 128, 62, 24, '#FEF08A');
      drawCircle(ctx, 138, 58, 18, '#312E81', 'transparent', 0);
      break;
    }
    case 136: {
      // Eclipse Chaser Expedition — Camper van beneath solar-corona diamond ring
      drawRoundedBox(ctx, 44, 146, 168, 62, 18, '#FEF3C7');
      drawRoundedBox(ctx, 48, 164, 160, 14, 4, '#F59E0B', OUTLINE, 2.5);
      drawWindow(ctx, 64, 152, 46, 24, '#BAE6FD');
      drawWindow(ctx, 126, 152, 60, 24, '#BAE6FD');
      drawCircle(ctx, 84, 210, 16, '#334155');
      drawCircle(ctx, 172, 210, 16, '#334155');
      // Solar eclipse corona overhead
      drawCircle(ctx, 128, 78, 30, '#FACC15');
      drawCircle(ctx, 128, 78, 22, '#1E1B4B');
      break;
    }
    case 137: {
      // Solar System Scale Architect — Ringed planetarium dome
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 128, 108, 22, '#F59E0B');
      ctx.save();
      ctx.translate(128, 108);
      ctx.rotate(-0.24);
      ctx.beginPath();
      ctx.ellipse(0, 0, 56, 14, 0, 0, Math.PI * 2);
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.restore();
      break;
    }
    case 139: {
      // Star Life Cycle & H-R Diagram Forge — Luminous nebula observatory
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 92, 118, 12, '#38BDF8', '#FFF', 2);
      drawCircle(ctx, 128, 96, 15, '#FACC15', '#FFF', 2);
      drawCircle(ctx, 162, 120, 17, '#F43F5E', '#FFF', 2);
      drawBadgeLabel(ctx, 128, 56, 'H-R FORGE', '#831843', '#FFF', 11);
      break;
    }
    case 142: {
      // Renewable Grid Weather Balancer — Clean energy solar & wind island hub
      drawBaseCottage(ctx, space, 'flat');
      // Solar panel roof array
      drawRoundedBox(ctx, 56, 74, 144, 24, 6, '#1D4ED8');
      drawWindow(ctx, 58, 134, 44, 34, '#A7F3D0');
      drawWindow(ctx, 154, 134, 44, 34, '#FEF08A');
      break;
    }
    case 144: {
      // Coral Reef Acidification Rescue — Vibrant tropical coral sanctuary dome
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 94, 156, 16, '#FB7185');
      drawCircle(ctx, 162, 156, 16, '#F97316');
      drawCircle(ctx, 128, 142, 18, '#2DD4BF');
      drawBadgeLabel(ctx, 128, 58, 'CORAL REEF', '#0284C7', '#FFF', 11);
      break;
    }
    case 148: {
      // Atmospheric Layers Balloon Probe — Launchpad + rising high-altitude helium balloon
      drawRoundedBox(ctx, 48, 178, 160, 40, 12, '#0E7490');
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(128, 178);
      ctx.lineTo(128, 116);
      ctx.stroke();
      drawCircle(ctx, 128, 78, 38, '#22D3EE');
      drawCircle(ctx, 128, 78, 22, '#FEF08A', OUTLINE, 3);
      drawRoundedBox(ctx, 112, 124, 32, 22, 6, '#F59E0B');
      break;
    }
    case 150: {
      // Planet Earth Systems Capstone — Grand Island-and-Sky Observatory
      drawRoundedBox(ctx, 30, 174, 196, 44, 16, '#10B981');
      drawBaseCottage(ctx, space, 'dome');
      // Four Earth-sphere glowing gems on dome
      drawCircle(ctx, 94, 118, 11, '#38BDF8', '#FFF', 2);
      drawCircle(ctx, 116, 102, 11, '#34D399', '#FFF', 2);
      drawCircle(ctx, 140, 102, 11, '#F59E0B', '#FFF', 2);
      drawCircle(ctx, 162, 118, 11, '#A855F7', '#FFF', 2);
      drawBadgeLabel(ctx, 128, 54, 'EARTH CAPSTONE', '#065F46', '#FEF08A', 11);
      break;
    }
    // ================= REGION 04: BIOLOGY & LIFE WORLD (151-200) =================
    case 151: {
      // Seed Dispersal Wind & Wildlife — Sunlit botanical hillside greenhouse with dandelion puff
      drawBaseCottage(ctx, space, 'gabled');
      drawWindow(ctx, 56, 136, 42, 34, '#DCFCE7');
      drawWindow(ctx, 158, 136, 42, 34, '#FEF08A');
      // Giant fluffy dandelion puff emblem on roof
      ctx.strokeStyle = '#15803D';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(128, 92);
      ctx.lineTo(128, 52);
      ctx.stroke();
      drawCircle(ctx, 128, 48, 20, '#FFFFFF', OUTLINE, 3.5);
      drawCircle(ctx, 128, 48, 8, '#FACC15', OUTLINE, 2);
      break;
    }
    case 152: {
      // Pollinator Meadow Match — Arched glass orchard greenhouse with giant golden blossom
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 98, 124, 14, '#FDE047');
      drawCircle(ctx, 158, 124, 14, '#F472B6');
      drawCircle(ctx, 128, 102, 18, '#FACC15');
      drawCircle(ctx, 128, 102, 8, '#EA580C', OUTLINE, 2.5);
      break;
    }
    case 153: {
      // Metamorphosis Meadow — Lily-pond pavilion with giant monarch butterfly sign
      drawBaseCottage(ctx, space, 'curved');
      drawWindow(ctx, 58, 136, 40, 32, '#BAE6FD');
      drawWindow(ctx, 158, 136, 40, 32, '#DCFCE7');
      // Monarch butterfly wings on roof
      drawCircle(ctx, 108, 62, 18, '#F97316');
      drawCircle(ctx, 148, 62, 18, '#F97316');
      drawCircle(ctx, 112, 74, 12, '#FACC15');
      drawCircle(ctx, 144, 74, 12, '#FACC15');
      drawRoundedBox(ctx, 123, 52, 10, 30, 5, '#2B2336', OUTLINE, 2);
      break;
    }
    case 156: {
      // Cell City Command — Translucent cyan eukaryotic cell dome with glowing nucleus & mitochondria
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 128, 114, 26, '#7C3AED');
      drawCircle(ctx, 128, 114, 12, '#C4B5FD', OUTLINE, 2.5);
      drawRoundedBox(ctx, 74, 134, 24, 14, 7, '#F97316', OUTLINE, 2.5);
      drawRoundedBox(ctx, 158, 134, 24, 14, 7, '#10B981', OUTLINE, 2.5);
      drawBadgeLabel(ctx, 128, 56, 'CELL CITY', '#0891B2', '#FFF', 12);
      break;
    }
    case 157: {
      // Plant vs. Animal Cell Architect — Side-by-side rectangular plant cell & round animal cell domes
      drawRoundedBox(ctx, 34, 96, 86, 122, 14, '#86EFAC');
      drawRoundedBox(ctx, 46, 110, 62, 54, 10, '#22C55E', OUTLINE, 3);
      drawCircle(ctx, 174, 158, 56, '#DDD6FE');
      drawCircle(ctx, 174, 154, 20, '#8B5CF6', OUTLINE, 3);
      drawBadgeLabel(ctx, 128, 66, 'PLANT vs ANIMAL', '#047857', '#FFF', 11);
      break;
    }
    case 160: {
      // Macromolecule Bistro — Colorful culinary café with glucose hexagon sign
      drawBaseCottage(ctx, space, 'flat');
      drawWindow(ctx, 58, 136, 44, 34, '#FEF08A');
      drawWindow(ctx, 154, 136, 44, 34, '#FED7AA');
      // Glucose hexagon emblem on roof
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 - Math.PI / 6;
        const hx = 128 + Math.cos(a) * 24;
        const hy = 62 + Math.sin(a) * 24;
        if (i === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.fillStyle = '#FACC15';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 102, 'BISTRO', '#B45309', '#FFF', 12);
      break;
    }
    case 162: {
      // Chloroplast Solar Factory — Emerald chloroplast oval dome with stacked thylakoid grana
      drawBaseCottage(ctx, space, 'dome');
      for (let row = 0; row < 3; row++) {
        drawRoundedBox(ctx, 84, 134 - row * 12, 30, 10, 5, '#16A34A', OUTLINE, 2.5);
        drawRoundedBox(ctx, 142, 134 - row * 12, 30, 10, 5, '#16A34A', OUTLINE, 2.5);
      }
      drawCircle(ctx, 128, 56, 18, '#FACC15');
      break;
    }
    case 163: {
      // Mitochondria Powerhouse — Crimson bean-shaped ATP powerhouse with golden lightning badge
      drawBaseCottage(ctx, space, 'curved');
      drawWindow(ctx, 58, 136, 40, 32, '#FECACA');
      drawWindow(ctx, 158, 136, 40, 32, '#FEF08A');
      drawBadgeLabel(ctx, 128, 66, '⚡ 36 ATP', '#B91C1C', '#FEF08A', 14);
      break;
    }
    case 166: {
      // DNA Zipper Replication Race — Neon double-helix speedway archway
      drawBaseCottage(ctx, space, 'flat');
      // Twisting double helix strands above roof
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#06B6D4';
      ctx.beginPath();
      ctx.moveTo(64, 72);
      ctx.quadraticCurveTo(96, 36, 128, 72);
      ctx.quadraticCurveTo(160, 108, 192, 72);
      ctx.stroke();
      ctx.strokeStyle = '#EC4899';
      ctx.beginPath();
      ctx.moveTo(64, 72);
      ctx.quadraticCurveTo(96, 108, 128, 72);
      ctx.quadraticCurveTo(160, 36, 192, 72);
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 134, 'A-T  C-G', '#0E7490', '#FFF', 13);
      break;
    }
    case 167: {
      // Ribosome Codon Kitchen — Glowing ribosome counter with triplet codon ticket sign
      drawBaseCottage(ctx, space, 'curved');
      drawWindow(ctx, 56, 136, 44, 34, '#FFEDD5');
      drawWindow(ctx, 156, 136, 44, 34, '#DDD6FE');
      drawBadgeLabel(ctx, 128, 64, 'AUG • UAA', '#EA580C', '#FFF', 13);
      break;
    }
    case 169: {
      // Greenhouse Pea & Snapdragon Breeder — Sunlit abbey conservatory with 2x2 Punnett window
      drawBaseCottage(ctx, space, 'gabled');
      drawRoundedBox(ctx, 58, 126, 44, 44, 8, '#DCFCE7', OUTLINE, 3);
      drawRoundedBox(ctx, 154, 126, 44, 44, 8, '#F3E8FF', OUTLINE, 3);
      drawBadgeLabel(ctx, 128, 64, 'Aa × Aa', '#15803D', '#FFF', 13);
      break;
    }
    case 171: {
      // Pedigree Mystery Manor — Tall Victorian manor with glowing pedigree lineage chart
      drawBaseCottage(ctx, space, 'tower');
      drawWindow(ctx, 88, 92, 30, 28, '#FEF08A');
      drawWindow(ctx, 138, 92, 30, 28, '#FEF08A');
      drawCircle(ctx, 103, 146, 10, '#C084FC');
      drawRoundedBox(ctx, 143, 136, 20, 20, 4, '#38BDF8', OUTLINE, 3);
      break;
    }
    case 173: {
      // Darwin's Finch Island — Volcanic Galapagos cove with cactus & finch crest
      ctx.beginPath();
      ctx.moveTo(26, 218);
      ctx.lineTo(86, 106);
      ctx.lineTo(170, 106);
      ctx.lineTo(230, 218);
      ctx.closePath();
      ctx.fillStyle = '#92400E';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundedBox(ctx, 48, 184, 160, 34, 12, '#86EFAC');
      drawDoor(ctx, 110, 166, 36, 52, '#D97706');
      drawBadgeLabel(ctx, 128, 76, 'GALAPAGOS', '#B45309', '#FFF', 12);
      break;
    }
    case 177: {
      // Cladogram Tree Detective — Deep forest museum hall with branching tree diagram
      drawBaseCottage(ctx, space, 'gabled');
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(80, 166);
      ctx.lineTo(128, 126);
      ctx.lineTo(176, 166);
      ctx.moveTo(104, 146);
      ctx.lineTo(104, 126);
      ctx.moveTo(152, 146);
      ctx.lineTo(152, 126);
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 66, 'CLADOGRAM', '#065F46', '#FEF08A', 11);
      break;
    }
    case 180: {
      // The 10% Energy Pyramid — Stacked golden savanna trophic pyramid
      ctx.beginPath();
      ctx.moveTo(32, 216);
      ctx.lineTo(128, 52);
      ctx.lineTo(224, 216);
      ctx.closePath();
      ctx.fillStyle = '#FACC15';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      // Tier stripes
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(64, 162);
      ctx.lineTo(192, 162);
      ctx.moveTo(92, 114);
      ctx.lineTo(164, 114);
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 190, '10% RULE', '#92400E', '#FFF', 12);
      break;
    }
    case 183: {
      // Keystone Trophic Cascade — Emerald underwater kelp-forest cove with swaying fronds
      drawBaseCottage(ctx, space, 'dome');
      ctx.strokeStyle = '#10B981';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      for (const kx of [88, 114, 142, 168]) {
        ctx.beginPath();
        ctx.moveTo(kx, 174);
        ctx.quadraticCurveTo(kx - 10, 140, kx + 6, 108);
        ctx.stroke();
      }
      drawBadgeLabel(ctx, 128, 58, 'KELP COVE', '#0F766E', '#FFF', 12);
      break;
    }
    case 187: {
      // Heartbeat Express — Scarlet-and-cobalt heart transit station
      drawBaseCottage(ctx, space, 'curved');
      drawWindow(ctx, 56, 136, 42, 34, '#FCA5A5');
      drawWindow(ctx, 158, 136, 42, 34, '#93C5FD');
      // Heart emblem on roof
      drawCircle(ctx, 116, 58, 14, '#EF4444');
      drawCircle(ctx, 140, 58, 14, '#EF4444');
      ctx.beginPath();
      ctx.moveTo(103, 64);
      ctx.lineTo(128, 88);
      ctx.lineTo(153, 64);
      ctx.closePath();
      ctx.fillStyle = '#EF4444';
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 190: {
      // Reflex Arc Lightning — Dark-navy neural dome with glowing cyan lightning synapse
      drawBaseCottage(ctx, space, 'dome');
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(86, 124);
      ctx.lineTo(118, 108);
      ctx.lineTo(112, 132);
      ctx.lineTo(170, 108);
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 58, 'SYNAPSE', '#1E3A8A', '#22D3EE', 12);
      break;
    }
    case 195: {
      // Plant Vascular Plumbing — Towering giant redwood trunk with xylem blue & phloem gold tubes
      drawRoundedBox(ctx, 80, 62, 96, 156, 14, '#92400E');
      drawRoundedBox(ctx, 98, 76, 18, 134, 8, '#38BDF8', OUTLINE, 3);
      drawRoundedBox(ctx, 140, 76, 18, 134, 8, '#FACC15', OUTLINE, 3);
      // Leafy canopy top
      drawCircle(ctx, 96, 56, 26, '#16A34A');
      drawCircle(ctx, 160, 56, 26, '#16A34A');
      drawCircle(ctx, 128, 42, 32, '#22C55E');
      break;
    }
    case 198: {
      // Stem Cell Differentiation Studio — Futuristic teal biotech atrium with branching fate gems
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 128, 136, 16, '#FFFFFF');
      drawCircle(ctx, 92, 102, 12, '#F43F5E');
      drawCircle(ctx, 128, 92, 12, '#FACC15');
      drawCircle(ctx, 164, 102, 12, '#38BDF8');
      drawBadgeLabel(ctx, 128, 54, 'STEM CELLS', '#0D9488', '#FFF', 11);
      break;
    }
    case 200: {
      // Biosphere Sanctuary Capstone — Luminous orbital glass biodome overflowing with terraced life
      drawRoundedBox(ctx, 28, 174, 200, 44, 18, '#0284C7');
      drawBaseCottage(ctx, space, 'dome');
      // Lush interior forest & water terrace inside glass biodome
      drawCircle(ctx, 94, 144, 18, '#22C55E');
      drawCircle(ctx, 128, 130, 22, '#16A34A');
      drawCircle(ctx, 162, 144, 18, '#4ADE80');
      drawRoundedBox(ctx, 92, 154, 72, 12, 6, '#38BDF8', OUTLINE, 2.5);
      drawBadgeLabel(ctx, 128, 52, 'ORBITAL BIODOME', '#0369A1', '#FEF08A', 11);
      break;
    }
    // ================= REGION 05: ELEMENTARY MATH & NUMBER WORLD (201-250) =================
    case 201: {
      // Subitize Express — Wooden-toy storybook train station with dot-pattern blocks & railcar
      drawBaseCottage(ctx, space, 'gabled');
      drawWindow(ctx, 56, 134, 42, 34, '#FEF08A');
      drawWindow(ctx, 158, 134, 42, 34, '#BAE6FD');
      // Ten-frame dot sign on roof
      drawRoundedBox(ctx, 86, 56, 84, 34, 8, '#FFFFFF', OUTLINE, 3.5);
      for (let i = 0; i < 5; i++) {
        drawCircle(ctx, 98 + i * 15, 67, 4.5, '#EF4444', OUTLINE, 1.5);
        if (i < 3) drawCircle(ctx, 98 + i * 15, 80, 4.5, '#3B82F6', OUTLINE, 1.5);
      }
      // Track rail bar at base
      drawRoundedBox(ctx, 26, 210, 204, 12, 5, '#92400E');
      break;
    }
    case 202: {
      // Balance Beam Bears — Vintage circus big-top tent with pastel stripes & < > = banner
      drawRoundedBox(ctx, 46, 118, 164, 100, 14, '#FFF1F2');
      // Striped circus roof
      ctx.beginPath();
      ctx.moveTo(30, 126);
      ctx.lineTo(128, 42);
      ctx.lineTo(226, 126);
      ctx.closePath();
      ctx.fillStyle = '#FB7185';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      // White center stripe on tent
      ctx.beginPath();
      ctx.moveTo(96, 126);
      ctx.lineTo(128, 42);
      ctx.lineTo(160, 126);
      ctx.closePath();
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.stroke();
      drawDoor(ctx, 106, 162, 44, 56, '#F43F5E');
      drawBadgeLabel(ctx, 128, 134, '<  =  >', '#2B2336', '#FFD166', 14);
      break;
    }
    case 203: {
      // Ten-Frame Bakery — Cozy golden morning bakery with 2x5 muffin tray awning
      drawBaseCottage(ctx, space, 'curved');
      drawWindow(ctx, 56, 136, 44, 34, '#FEF08A');
      drawWindow(ctx, 156, 136, 44, 34, '#FBCFE8');
      // Giant cupcake sign on roof
      drawRoundedBox(ctx, 106, 62, 44, 24, 6, '#D97706');
      drawCircle(ctx, 116, 56, 14, '#F472B6');
      drawCircle(ctx, 140, 56, 14, '#F472B6');
      drawCircle(ctx, 128, 46, 16, '#FBCFE8');
      drawCircle(ctx, 128, 34, 6, '#EF4444');
      break;
    }
    case 204: {
      // Pattern Bridge Builder — Swaying canyon rope bridge with colorful patterned planks
      drawRoundedBox(ctx, 36, 94, 28, 124, 8, '#C2410C');
      drawRoundedBox(ctx, 192, 94, 28, 124, 8, '#C2410C');
      const patCols = ['#EF4444', '#FACC15', '#38BDF8', '#EF4444', '#FACC15', '#38BDF8'];
      patCols.forEach((col, i) => {
        drawRoundedBox(ctx, 64 + i * 21, 156, 20, 22, 5, col, OUTLINE, 3);
      });
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(50, 102);
      ctx.quadraticCurveTo(128, 154, 206, 102);
      ctx.stroke();
      drawCircle(ctx, 50, 86, 10, '#FACC15');
      drawCircle(ctx, 206, 86, 10, '#FACC15');
      break;
    }
    case 206: {
      // Skip-Hop Lily Pads — Watercolor frog pond pavilion with emerald lily pads
      drawRoundedBox(ctx, 28, 170, 200, 48, 22, '#38BDF8');
      drawBaseCottage(ctx, space, 'curved');
      // Numbered lily pads in front pond
      drawCircle(ctx, 72, 196, 18, '#22C55E');
      drawCircle(ctx, 128, 200, 18, '#16A34A');
      drawCircle(ctx, 184, 196, 18, '#22C55E');
      drawBadgeLabel(ctx, 128, 68, '2 • 4 • 6 • 8', '#047857', '#FEF08A', 12);
      break;
    }
    case 207: {
      // Odd & Even Orchard — Autumn red cider barn surrounded by ruby apples
      drawBaseCottage(ctx, space, 'gabled');
      drawWindow(ctx, 58, 134, 38, 32, '#FEF08A');
      drawWindow(ctx, 160, 134, 38, 32, '#FEF08A');
      drawCircle(ctx, 98, 66, 14, '#EF4444');
      drawCircle(ctx, 128, 56, 14, '#22C55E');
      drawCircle(ctx, 158, 66, 14, '#EF4444');
      drawBadgeLabel(ctx, 128, 104, 'ODD / EVEN', '#991B1B', '#FFF', 11);
      break;
    }
    case 209: {
      // Base-Ten Vault — Brass steampunk bank facade with turquoise cubes, rods & flats
      drawBaseCottage(ctx, space, 'flat');
      drawCircle(ctx, 128, 172, 34, '#D97706');
      drawCircle(ctx, 128, 172, 22, '#FEF08A');
      // Base-10 blocks on roof
      drawRoundedBox(ctx, 64, 58, 34, 34, 5, '#14B8A6');
      drawRoundedBox(ctx, 114, 58, 14, 34, 4, '#2DD4BF');
      drawRoundedBox(ctx, 144, 78, 14, 14, 3, '#5EEAD4');
      drawBadgeLabel(ctx, 128, 114, '100 • 10 • 1', '#0F766E', '#FFF', 12);
      break;
    }
    case 210: {
      // Fact Family Clockwork — Village bell tower with triangular copper gear triad
      drawBaseCottage(ctx, space, 'tower');
      // Triangular gear triad on tower facade
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(128, 92);
      ctx.lineTo(96, 142);
      ctx.lineTo(160, 142);
      ctx.closePath();
      ctx.stroke();
      drawCircle(ctx, 128, 92, 13, '#F59E0B');
      drawCircle(ctx, 96, 142, 13, '#FBBF24');
      drawCircle(ctx, 160, 142, 13, '#FBBF24');
      break;
    }
    case 214: {
      // Clocktower Synchronizer — Grand European railway clocktower with crisp enamel face
      drawBaseCottage(ctx, space, 'tower');
      // Enamel clock face
      drawCircle(ctx, 128, 114, 34, '#FFFFFF', OUTLINE, 4.5);
      // Clock hands
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(128, 114);
      ctx.lineTo(128, 90);
      ctx.moveTo(128, 114);
      ctx.lineTo(146, 120);
      ctx.stroke();
      drawCircle(ctx, 128, 114, 4, '#EF4444', OUTLINE, 1.5);
      break;
    }
    case 217: {
      // Array Architect — Walled botanical courtyard with rectangular flowerbed rows & columns
      drawBaseCottage(ctx, space, 'flat');
      const cols = ['#F43F5E', '#FACC15', '#38BDF8', '#A855F7'];
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 4; c++) {
          drawCircle(ctx, 74 + c * 36, 138 + r * 24, 9, cols[c], OUTLINE, 2.5);
        }
      }
      drawBadgeLabel(ctx, 128, 72, '3 × 4 ARRAY', '#15803D', '#FFF', 12);
      break;
    }
    case 218: {
      // Distributive Splitter — Sleek blue solar array rooftop sliced by cyan laser
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 48, 62, 74, 34, 6, '#1D4ED8');
      drawRoundedBox(ctx, 134, 62, 74, 34, 6, '#0284C7');
      // Cyan laser split line
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(128, 52);
      ctx.lineTo(128, 108);
      ctx.stroke();
      drawWindow(ctx, 58, 136, 40, 32, '#BAE6FD');
      drawWindow(ctx, 158, 136, 40, 32, '#BAE6FD');
      break;
    }
    case 219: {
      // Fair-Share Harbor — Maritime port crane swinging equal cargo barrels
      drawRoundedBox(ctx, 28, 178, 200, 28, 10, '#0F766E');
      drawRoundedBox(ctx, 44, 108, 96, 72, 14, space.wallColor);
      drawRoundedBox(ctx, 38, 92, 108, 22, 10, space.roofColor);
      drawDoor(ctx, 84, 136, 30, 44, '#0D9488');
      // Dock crane & barrels
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(168, 178);
      ctx.lineTo(168, 62);
      ctx.lineTo(218, 78);
      ctx.stroke();
      drawRoundedBox(ctx, 194, 118, 32, 26, 6, '#F59E0B');
      break;
    }
    case 224: {
      // Rounding Rocket Fuel — Retro-futuristic orange rocket launchpad
      drawRoundedBox(ctx, 42, 186, 172, 32, 10, '#334155');
      drawRoundedBox(ctx, 50, 126, 30, 60, 12, '#38BDF8');
      drawRoundedBox(ctx, 176, 126, 30, 60, 12, '#FACC15');
      ctx.beginPath();
      ctx.moveTo(128, 34);
      ctx.quadraticCurveTo(156, 76, 152, 176);
      ctx.lineTo(104, 176);
      ctx.quadraticCurveTo(100, 76, 128, 34);
      ctx.closePath();
      ctx.fillStyle = '#F97316';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawCircle(ctx, 128, 102, 14, '#FEF08A');
      break;
    }
    case 225: {
      // Unit Fraction Pizza Kitchen — Italian trattoria with equal-slice pizza wheel sign
      drawBaseCottage(ctx, space, 'gabled');
      drawWindow(ctx, 56, 138, 42, 32, '#FEF08A');
      drawWindow(ctx, 158, 138, 42, 32, '#FECACA');
      // Giant equal-slice fraction pizza wheel on roof
      drawCircle(ctx, 128, 66, 26, '#F59E0B');
      drawCircle(ctx, 128, 66, 20, '#FDE047', OUTLINE, 2.5);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(128 - Math.cos(a) * 20, 66 - Math.sin(a) * 20);
        ctx.lineTo(128 + Math.cos(a) * 20, 66 + Math.sin(a) * 20);
        ctx.stroke();
      }
      break;
    }
    case 227: {
      // Factor Tree Sawmill — Pacific-NW cedar sawmill with branching factor tree emblem
      drawBaseCottage(ctx, space, 'gabled');
      drawCircle(ctx, 128, 66, 12, '#F59E0B');
      drawCircle(ctx, 102, 92, 11, '#22C55E');
      drawCircle(ctx, 154, 92, 11, '#22C55E');
      drawWindow(ctx, 58, 138, 38, 30, '#DCFCE7');
      drawWindow(ctx, 160, 138, 38, 30, '#FEF08A');
      break;
    }
    case 228: {
      // Multiple Laser Grid — Dark slate neon laser vault
      drawBaseCottage(ctx, space, 'flat');
      ctx.strokeStyle = '#EC4899';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(58, 126);
      ctx.lineTo(198, 174);
      ctx.stroke();
      ctx.strokeStyle = '#22D3EE';
      ctx.beginPath();
      ctx.moveTo(198, 126);
      ctx.lineTo(58, 174);
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 72, 'LASER ×2×3×5', '#1E293B', '#22D3EE', 11);
      break;
    }
    case 231: {
      // Equivalent Fraction Aqueduct — Mediterranean arched stone aqueduct with turquoise flow
      drawRoundedBox(ctx, 30, 86, 196, 30, 8, '#FDE68A');
      drawRoundedBox(ctx, 34, 72, 188, 18, 6, '#38BDF8');
      // 3 Roman arches
      for (let i = 0; i < 3; i++) {
        const ax = 44 + i * 58;
        drawRoundedBox(ctx, ax, 116, 46, 102, 12, '#FEF3C7');
        drawDoor(ctx, ax + 9, 150, 28, 68, '#0284C7');
      }
      break;
    }
    case 234: {
      // Tenths & Hundredths Mosaic — Cathedral stained-glass studio with jewel 10x10 window
      drawBaseCottage(ctx, space, 'gabled');
      const gems = ['#EF4444', '#3B82F6', '#10B981', '#F59E0B', '#A855F7', '#EC4899'];
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 3; c++) {
          drawRoundedBox(ctx, 84 + c * 30, 124 + r * 22, 26, 18, 4, gems[r * 3 + c], OUTLINE, 2.5);
        }
      }
      drawBadgeLabel(ctx, 128, 66, '0.1 • 0.01', '#5B21B6', '#FEF08A', 13);
      break;
    }
    case 235: {
      // Protractor Prism Maze — Ancient sandstone light-temple with golden protractor arch
      drawBaseCottage(ctx, space, 'flat');
      ctx.beginPath();
      ctx.arc(128, 96, 44, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#FACC15';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 138, '90° • 180°', '#B45309', '#FFF', 12);
      break;
    }
    case 239: {
      // Powers-of-Ten Shifter — Deep-space starport scale-elevator
      drawBaseCottage(ctx, space, 'dome');
      drawBadgeLabel(ctx, 128, 114, '×10   ÷10', '#312E81', '#FACC15', 14);
      drawCircle(ctx, 128, 64, 12, '#FACC15');
      break;
    }
    case 245: {
      // PEMDAS Circuit Board — Retro-neon analog synth workshop
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 56, 128, 144, 34, 8, '#1E1B4B', OUTLINE, 3.5);
      drawCircle(ctx, 82, 145, 8, '#EC4899');
      drawCircle(ctx, 112, 145, 8, '#22D3EE');
      drawCircle(ctx, 144, 145, 8, '#FACC15');
      drawCircle(ctx, 174, 145, 8, '#34D399');
      drawBadgeLabel(ctx, 128, 72, '( P E M D A S )', '#831843', '#22D3EE', 12);
      break;
    }
    case 246: {
      // Voxel Volume Architects — Holographic 3D voxel hull drydock
      drawRoundedBox(ctx, 30, 178, 196, 38, 14, '#0284C7');
      // Stacked colorful voxel cubes
      const cubeCols = ['#38BDF8', '#22D3EE', '#FACC15', '#FB7185'];
      for (let i = 0; i < 4; i++) {
        drawRoundedBox(ctx, 54 + i * 38, 136, 34, 34, 6, cubeCols[i]);
      }
      drawRoundedBox(ctx, 92, 98, 34, 34, 6, '#A855F7');
      drawRoundedBox(ctx, 130, 98, 34, 34, 6, '#34D399');
      drawBadgeLabel(ctx, 128, 66, 'L × W × H', '#0E7490', '#FFF', 12);
      break;
    }
    case 247: {
      // Metric Staircase Express — 7-step futuristic metric escalator station
      drawBaseCottage(ctx, space, 'flat');
      for (let step = 0; step < 5; step++) {
        drawRoundedBox(ctx, 64 + step * 24, 166 - step * 10, 22, 12 + step * 10, 4, '#8B5CF6', OUTLINE, 2.5);
      }
      drawBadgeLabel(ctx, 128, 68, 'k h da • d c m', '#5B21B6', '#FEF08A', 11);
      break;
    }
    case 248: {
      // Customary Kitchen Scale — Medieval castle hearth kitchen with copper pitchers
      drawBaseCottage(ctx, space, 'gabled');
      drawWindow(ctx, 58, 136, 40, 32, '#FDBA74');
      drawWindow(ctx, 158, 136, 40, 32, '#FDBA74');
      // Copper cauldron on roof
      drawCircle(ctx, 128, 68, 20, '#D97706');
      drawRoundedBox(ctx, 108, 52, 40, 10, 4, '#92400E');
      break;
    }
    case 249: {
      // Quadrant-One Treasure Fleet — Nautical chart harbor lookout with coordinate grid
      drawRoundedBox(ctx, 28, 178, 200, 38, 14, '#0F766E');
      drawBaseCottage(ctx, space, 'curved');
      drawBadgeLabel(ctx, 128, 68, '(x, y) FLEET', '#0F766E', '#FEF08A', 12);
      drawWindow(ctx, 58, 134, 40, 32, '#CCFBF1');
      drawWindow(ctx, 158, 134, 40, 32, '#FEF08A');
      break;
    }
    case 250: {
      // Quadrilateral Hierarchy Tower — Minimalist marble geometry museum with concentric Venn rings
      drawRoundedBox(ctx, 34, 186, 188, 32, 10, '#E2E8F0');
      drawBaseCottage(ctx, space, 'dome');
      // Concentric Venn gallery rings on facade
      drawCircle(ctx, 128, 118, 36, 'rgba(99, 102, 241, 0.35)', '#4F46E5', 3.5);
      drawCircle(ctx, 128, 118, 23, 'rgba(56, 189, 248, 0.45)', '#0284C7', 3);
      drawCircle(ctx, 128, 118, 11, '#FACC15', OUTLINE, 2.5);
      drawBadgeLabel(ctx, 128, 54, 'GEOMETRY MUSEUM', '#312E81', '#FEF08A', 11);
      break;
    }
    case 251: {
      // Ratio Alchemy Mixer — Sunlit artisan textile workshop with copper indigo & saffron vats
      drawBaseCottage(ctx, space, 'gabled');
      // Twin copper dye vats in front
      drawRoundedBox(ctx, 44, 152, 54, 58, 12, '#B45309');
      drawRoundedBox(ctx, 50, 158, 42, 18, 6, '#4F46E5', OUTLINE, 2.5);
      drawRoundedBox(ctx, 158, 152, 54, 58, 12, '#B45309');
      drawRoundedBox(ctx, 164, 158, 42, 18, 6, '#F59E0B', OUTLINE, 2.5);
      drawBadgeLabel(ctx, 128, 70, '3 : 2 DYE', '#4F46E5', '#FEF08A', 13);
      break;
    }
    case 254: {
      // Percent Grid Vault — Sleek charcoal solar-battery bunker with glowing 100-cell emerald grid
      drawBaseCottage(ctx, space, 'flat');
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 4; c++) {
          const lit = r * 4 + c < 9;
          drawRoundedBox(
            ctx,
            66 + c * 32,
            118 + r * 20,
            26,
            15,
            3,
            lit ? '#10B981' : '#1E293B',
            OUTLINE,
            2
          );
        }
      }
      drawBadgeLabel(ctx, 128, 72, '75% VAULT', '#065F46', '#6EE7B7', 12);
      break;
    }
    case 256: {
      // GCF & LCM Signal Towers — Twin striped coastal lighthouses
      drawRoundedBox(ctx, 30, 190, 196, 28, 10, '#0284C7');
      // Left lighthouse
      drawRoundedBox(ctx, 56, 62, 46, 132, 10, '#FFFFFF');
      drawRoundedBox(ctx, 56, 92, 46, 22, 4, '#DC2626', OUTLINE, 2.5);
      drawRoundedBox(ctx, 56, 138, 46, 22, 4, '#DC2626', OUTLINE, 2.5);
      drawCircle(ctx, 79, 54, 16, '#FACC15');
      // Right lighthouse
      drawRoundedBox(ctx, 154, 78, 46, 116, 10, '#FFFFFF');
      drawRoundedBox(ctx, 154, 106, 46, 20, 4, '#2563EB', OUTLINE, 2.5);
      drawRoundedBox(ctx, 154, 146, 46, 20, 4, '#2563EB', OUTLINE, 2.5);
      drawCircle(ctx, 177, 70, 15, '#FACC15');
      drawBadgeLabel(ctx, 128, 204, 'GCF • LCM', '#1E293B', '#FEF08A', 12);
      break;
    }
    case 257: {
      // Zero-Pair Submarine — Pier with bright yellow research sub and sea-level 0m gauge
      drawRoundedBox(ctx, 28, 178, 200, 38, 14, '#0284C7');
      drawRoundedBox(ctx, 46, 116, 144, 62, 30, '#FACC15');
      drawRoundedBox(ctx, 102, 82, 36, 36, 10, '#EAB308');
      drawCircle(ctx, 84, 146, 14, '#BAE6FD');
      drawCircle(ctx, 124, 146, 14, '#BAE6FD');
      drawCircle(ctx, 160, 146, 12, '#BAE6FD');
      drawBadgeLabel(ctx, 128, 62, '0m |−x|', '#0369A1', '#FFF', 13);
      break;
    }
    case 258: {
      // Four-Quadrant Star Chart — Deep-navy observatory dome with gold x/y axes
      drawBaseCottage(ctx, space, 'dome');
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(86, 118);
      ctx.lineTo(170, 118);
      ctx.moveTo(128, 84);
      ctx.lineTo(128, 152);
      ctx.stroke();
      drawCircle(ctx, 106, 100, 5, '#38BDF8', '#FFF', 2);
      drawCircle(ctx, 150, 100, 5, '#F472B6', '#FFF', 2);
      drawCircle(ctx, 150, 136, 5, '#34D399', '#FFF', 2);
      break;
    }
    case 262: {
      // One-Step Equation Balance — Apothecary shop with brass twin-pan scales
      drawBaseCottage(ctx, space, 'gabled');
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(128, 96);
      ctx.lineTo(128, 52);
      ctx.moveTo(76, 62);
      ctx.lineTo(180, 62);
      ctx.stroke();
      drawCircle(ctx, 76, 80, 14, '#A855F7');
      drawCircle(ctx, 180, 80, 14, '#FACC15');
      drawBadgeLabel(ctx, 128, 134, 'x + 4 = 9', '#78350F', '#FEF08A', 12);
      break;
    }
    case 265: {
      // Origami Net Packer — Pastel craft studio with unfolded cross-net sign
      drawBaseCottage(ctx, space, 'flat');
      const netCol = '#F472B6';
      drawRoundedBox(ctx, 116, 48, 24, 24, 4, netCol, OUTLINE, 2.5);
      drawRoundedBox(ctx, 92, 72, 24, 24, 4, '#38BDF8', OUTLINE, 2.5);
      drawRoundedBox(ctx, 116, 72, 24, 24, 4, '#FACC15', OUTLINE, 2.5);
      drawRoundedBox(ctx, 140, 72, 24, 24, 4, '#34D399', OUTLINE, 2.5);
      drawWindow(ctx, 56, 138, 42, 30, '#FCE7F3');
      drawWindow(ctx, 158, 138, 42, 30, '#E0F2FE');
      break;
    }
    case 267: {
      // Constant of Proportionality Foundry — Blueprint grid with radiant gold origin ray
      drawBaseCottage(ctx, space, 'flat');
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(62, 166);
      ctx.lineTo(194, 116);
      ctx.stroke();
      drawCircle(ctx, 62, 166, 6, '#F59E0B', '#FFF', 2);
      drawBadgeLabel(ctx, 128, 70, 'k = y / x', '#1E293B', '#FACC15', 13);
      break;
    }
    case 270: {
      // Integer Chip Reactor — High-contrast particle chamber with amber (+1) & cyan (-1) orbs
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 96, 118, 16, '#F59E0B', '#FFF', 3);
      drawCircle(ctx, 160, 118, 16, '#06B6D4', '#FFF', 3);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 18px "VarelaRound", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('+', 96, 119);
      ctx.fillText('−', 160, 119);
      break;
    }
    case 274: {
      // Two-Step Equation Crane — Maritime gantry crane with counterbalanced platforms
      drawRoundedBox(ctx, 36, 186, 184, 30, 10, '#475569');
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(128, 186);
      ctx.lineTo(128, 56);
      ctx.moveTo(52, 66);
      ctx.lineTo(204, 66);
      ctx.stroke();
      ctx.strokeStyle = '#F97316';
      ctx.lineWidth = 4;
      ctx.stroke();
      drawRoundedBox(ctx, 50, 112, 46, 32, 6, '#FACC15');
      drawRoundedBox(ctx, 160, 112, 46, 32, 6, '#38BDF8');
      drawBadgeLabel(ctx, 128, 44, 'px + q = r', '#EA580C', '#FFF', 12);
      break;
    }
    case 275: {
      // Flip-the-Sign Vault — Reflective optical puzzle vault with emerald & crimson lasers
      drawBaseCottage(ctx, space, 'flat');
      drawCircle(ctx, 128, 168, 32, '#94A3B8');
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(54, 124);
      ctx.lineTo(202, 152);
      ctx.stroke();
      ctx.strokeStyle = '#10B981';
      ctx.beginPath();
      ctx.moveTo(202, 124);
      ctx.lineTo(54, 152);
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 70, '≤  FLIP  ≥', '#1E293B', '#F43F5E', 12);
      break;
    }
    case 279: {
      // Pi-Wheel Workshop — Steampunk bicycle shop with giant brass π wheel on roof
      drawBaseCottage(ctx, space, 'gabled');
      drawCircle(ctx, 128, 68, 26, '#F59E0B');
      drawCircle(ctx, 128, 68, 18, '#FEF3C7', OUTLINE, 3);
      drawBadgeLabel(ctx, 128, 134, 'C = π d', '#92400E', '#FEF08A', 13);
      break;
    }
    case 282: {
      // Sample Space Spinner Fair — Carnival booth with striped awning & colorful spinner wheel
      drawBaseCottage(ctx, space, 'curved');
      drawCircle(ctx, 128, 66, 26, '#FFFFFF');
      const cols = ['#EF4444', '#FACC15', '#22C55E', '#3B82F6', '#A855F7', '#EC4899'];
      cols.forEach((col, i) => {
        const a0 = (i * Math.PI * 2) / cols.length;
        const a1 = ((i + 1) * Math.PI * 2) / cols.length;
        ctx.beginPath();
        ctx.moveTo(128, 66);
        ctx.arc(128, 66, 22, a0, a1);
        ctx.closePath();
        ctx.fillStyle = col;
        ctx.fill();
      });
      drawCircle(ctx, 128, 66, 6, '#2B2336', '#FFF', 2);
      break;
    }
    case 284: {
      // Exponent Law Engine — Brass & neon quantum clockwork hall
      drawBaseCottage(ctx, space, 'flat');
      drawCircle(ctx, 88, 146, 22, '#D97706');
      drawCircle(ctx, 168, 146, 22, '#8B5CF6');
      drawBadgeLabel(ctx, 128, 68, 'aᵐ · aⁿ = aᵐ⁺ⁿ', '#4C1D95', '#FDE047', 12);
      break;
    }
    case 287: {
      // Slope-Triangle Cable Car — Alpine mountain station with diagonal cable & rise/run triangle
      drawRoundedBox(ctx, 34, 176, 80, 42, 10, '#CBD5E1');
      drawRoundedBox(ctx, 150, 96, 72, 122, 12, '#F8FAFC');
      drawRoundedBox(ctx, 144, 84, 84, 20, 8, '#DC2626');
      // Rise/run slope triangle
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(56, 176);
      ctx.lineTo(156, 176);
      ctx.lineTo(156, 104);
      ctx.closePath();
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 54, 'RISE / RUN', '#B91C1C', '#FFF', 12);
      break;
    }
    case 290: {
      // Systems Intersection Radar — Coast-guard watchtower with glowing green radar dish
      drawBaseCottage(ctx, space, 'tower');
      drawCircle(ctx, 128, 114, 34, '#064E3B', '#10B981', 4);
      ctx.strokeStyle = '#34D399';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(100, 128);
      ctx.lineTo(156, 100);
      ctx.moveTo(100, 96);
      ctx.lineTo(156, 132);
      ctx.stroke();
      drawCircle(ctx, 128, 114, 6, '#FACC15', '#FFF', 2);
      break;
    }
    case 291: {
      // Substitution & Elimination Vault — Art-Deco brass twin-lock cipher vault
      drawBaseCottage(ctx, space, 'flat');
      drawCircle(ctx, 96, 152, 22, '#D97706');
      drawCircle(ctx, 160, 152, 22, '#F59E0B');
      drawBadgeLabel(ctx, 128, 68, 'CIPHER {x,y}', '#78350F', '#FEF08A', 12);
      break;
    }
    case 294: {
      // Rigid Motion Dance Floor — Neon stage pavilion with glowing coordinate tiles
      drawBaseCottage(ctx, space, 'curved');
      drawRoundedBox(ctx, 56, 124, 144, 46, 10, '#1E1B4B', '#22D3EE', 3.5);
      // Glowing dance polygon
      ctx.beginPath();
      ctx.moveTo(128, 132);
      ctx.lineTo(148, 160);
      ctx.lineTo(108, 160);
      ctx.closePath();
      ctx.fillStyle = '#EC4899';
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 62, 'SLIDE•FLIP•TURN', '#831843', '#22D3EE', 11);
      break;
    }
    case 297: {
      // Pythagorean Rooftop Zipline — Twin night-city towers connected by diagonal zipline
      drawRoundedBox(ctx, 36, 72, 62, 146, 10, '#334155');
      drawRoundedBox(ctx, 158, 108, 62, 110, 10, '#475569');
      drawWindow(ctx, 48, 92, 16, 16, '#FDE047');
      drawWindow(ctx, 70, 92, 16, 16, '#38BDF8');
      drawWindow(ctx, 170, 126, 16, 16, '#FDE047');
      drawWindow(ctx, 192, 126, 16, 16, '#34D399');
      // Zipline cable
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(86, 74);
      ctx.lineTo(176, 112);
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 48, 'a² + b² = c²', '#0F172A', '#FACC15', 13);
      break;
    }
    case 299: {
      // Cone, Cylinder & Sphere Foundry — Luminous glassblowing studio with amber crucibles
      drawBaseCottage(ctx, space, 'dome');
      // Glowing cylinder, cone, and sphere silhouettes
      drawRoundedBox(ctx, 76, 116, 26, 38, 6, '#F97316', '#FEF08A', 2.5);
      ctx.beginPath();
      ctx.moveTo(128, 112);
      ctx.lineTo(144, 154);
      ctx.lineTo(112, 154);
      ctx.closePath();
      ctx.fillStyle = '#FACC15';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      drawCircle(ctx, 168, 136, 16, '#FB923C', '#FEF08A', 2.5);
      break;
    }
    case 300: {
      // Line-of-Best-Fit Forecaster — Clean-energy teal analytics dome with scatter plot & trendline
      drawBaseCottage(ctx, space, 'dome');
      ctx.strokeStyle = '#2DD4BF';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(84, 146);
      ctx.lineTo(172, 98);
      ctx.stroke();
      drawCircle(ctx, 96, 134, 4.5, '#FACC15', '#FFF', 1.5);
      drawCircle(ctx, 116, 130, 4.5, '#FACC15', '#FFF', 1.5);
      drawCircle(ctx, 138, 112, 4.5, '#FACC15', '#FFF', 1.5);
      drawCircle(ctx, 160, 108, 4.5, '#FACC15', '#FFF', 1.5);
      drawBadgeLabel(ctx, 128, 56, 'SOLAR TREND', '#0F766E', '#FEF08A', 12);
      break;
    }
    // =========================================================================
    // REGION 07: High School Math & Calculus World (Spaces 301–350)
    // =========================================================================
    case 301: {
      // Feasible Region Fortress — Tactical blueprint center with glowing intersecting half-planes
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 56, 120, 144, 48, 8, '#0F172A', '#38BDF8', 3.5);
      // Intersecting amber & cyan half-plane feasibility polygon
      ctx.fillStyle = 'rgba(245, 158, 11, 0.48)';
      ctx.beginPath();
      ctx.moveTo(64, 162);
      ctx.lineTo(106, 126);
      ctx.lineTo(156, 134);
      ctx.lineTo(142, 162);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 3;
      ctx.stroke();
      drawCircle(ctx, 156, 134, 6, '#FACC15', '#FFF', 2);
      drawBadgeLabel(ctx, 128, 70, 'MAX VERTEX', '#0284C7', '#FEF08A', 12);
      break;
    }
    case 307: {
      // Discriminant Artillery Range — Twilight harbor fireworks pier with parabolic flare arc
      drawRoundedBox(ctx, 32, 182, 192, 24, 8, '#475569');
      drawRoundedBox(ctx, 48, 112, 160, 74, 14, '#1E1B4B');
      // Parabolic spark arc across horizon
      ctx.strokeStyle = '#F43F5E';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(62, 174);
      ctx.quadraticCurveTo(128, 76, 194, 174);
      ctx.stroke();
      drawCircle(ctx, 62, 174, 5, '#FACC15', '#FFF', 2);
      drawCircle(ctx, 194, 174, 5, '#FACC15', '#FFF', 2);
      drawBadgeLabel(ctx, 128, 64, 'b² - 4ac', '#BE123C', '#FEF08A', 13);
      break;
    }
    case 308: {
      // Parabola Vertex Catapult — Alpine canyon ridge with wooden catapult & dashed parabola
      drawRoundedBox(ctx, 44, 168, 168, 50, 12, '#78350F');
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 3.5;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.moveTo(52, 166);
      ctx.quadraticCurveTo(128, 44, 206, 166);
      ctx.stroke();
      ctx.setLineDash([]);
      drawCircle(ctx, 128, 104, 8, '#F97316', '#FFF', 2.5);
      drawBadgeLabel(ctx, 128, 48, 'a(x-h)²+k', '#92400E', '#FEF08A', 12);
      break;
    }
    case 309: {
      // Exponential Growth & Decay Greenhouse — Emerald botanical bio-dome with soaring curve
      drawBaseCottage(ctx, space, 'dome');
      ctx.strokeStyle = '#34D399';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(74, 152);
      ctx.quadraticCurveTo(132, 146, 174, 92);
      ctx.stroke();
      drawCircle(ctx, 174, 92, 6, '#FEF08A', OUTLINE, 2);
      drawBadgeLabel(ctx, 128, 56, 'a(1+r)ᵗ', '#047857', '#ECFDF5', 13);
      break;
    }
    case 313: {
      // Two-Column Proof Bridge — Classical marble arch bridge with glowing keystone
      drawRoundedBox(ctx, 34, 126, 188, 92, 14, '#F8FAFC');
      // Arch cutout
      ctx.beginPath();
      ctx.arc(128, 218, 52, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#38BDF8';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      // Golden logical keystone at apex
      drawRoundedBox(ctx, 114, 134, 28, 28, 6, '#F59E0B', OUTLINE, 3.5);
      drawBadgeLabel(ctx, 128, 88, 'Q.E.D. PROOF', '#1E3A8A', '#FEF08A', 12);
      break;
    }
    case 317: {
      // SOH-CAH-TOA Lighthouse — Cliffside dusk lighthouse with right triangle projection
      drawRoundedBox(ctx, 94, 62, 68, 156, 14, '#FFFFFF');
      drawRoundedBox(ctx, 96, 98, 64, 24, 4, '#DC2626', OUTLINE, 3);
      drawRoundedBox(ctx, 96, 148, 64, 24, 4, '#DC2626', OUTLINE, 3);
      drawRoundedBox(ctx, 84, 46, 88, 20, 8, '#1E293B');
      drawCircle(ctx, 128, 36, 14, '#FACC15');
      drawBadgeLabel(ctx, 128, 198, 'SOH•CAH•TOA', '#0F172A', '#FEF08A', 11);
      break;
    }
    case 318: {
      // Circle Chord & Tangent Observatory — Ornate Renaissance brass astrolabe dome
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 128, 116, 36, 'rgba(30, 58, 138, 0.78)', '#F59E0B', 4.5);
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(96, 104);
      ctx.lineTo(158, 130);
      ctx.moveTo(106, 144);
      ctx.lineTo(150, 88);
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 54, 'ASTROLABE', '#1E3A8A', '#FDE68A', 12);
      break;
    }
    case 322: {
      // Polygon Interior Angle Forge — Cobalt-and-gold interlocking geometric tile palace
      drawBaseCottage(ctx, space, 'curved');
      drawRoundedBox(ctx, 58, 124, 140, 44, 8, '#1E3A8A', '#F59E0B', 3.5);
      // Interlocking hex tiles
      const hxCols = ['#38BDF8', '#FACC15', '#F472B6', '#34D399'];
      hxCols.forEach((col, i) => {
        drawCircle(ctx, 82 + i * 30, 146, 11, col, OUTLINE, 2.5);
      });
      drawBadgeLabel(ctx, 128, 62, '(n-2)·180°', '#1D4ED8', '#FEF08A', 12);
      break;
    }
    case 327: {
      // End-Behavior Rollercoaster — Neon polynomial coaster hills
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 54, 116, 148, 52, 10, '#1E1B4B', '#EC4899', 3.5);
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(62, 158);
      ctx.bezierCurveTo(92, 114, 116, 168, 146, 128);
      ctx.quadraticCurveTo(170, 110, 194, 124);
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 66, 'P(x) COASTER', '#831843', '#22D3EE', 12);
      break;
    }
    case 331: {
      // Conic Section Planetarium — Deep-space dome with ellipse & hyperbola arcs
      drawBaseCottage(ctx, space, 'dome');
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(128, 116, 44, 22, -0.2, 0, Math.PI * 2);
      ctx.stroke();
      drawCircle(ctx, 108, 118, 5, '#F472B6', '#FFF', 1.5);
      drawCircle(ctx, 148, 114, 5, '#38BDF8', '#FFF', 1.5);
      drawBadgeLabel(ctx, 128, 56, 'CONICS', '#312E81', '#FDE047', 13);
      break;
    }
    case 335: {
      // Unit Circle Ferris Wheel — Twilight boardwalk glowing neon Ferris wheel
      // Support A-frame legs
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(74, 218);
      ctx.lineTo(128, 114);
      ctx.lineTo(182, 218);
      ctx.stroke();
      ctx.strokeStyle = '#EC4899';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      // Glowing outer unit circle rim
      drawCircle(ctx, 128, 114, 62, 'rgba(30, 27, 75, 0.72)', '#22D3EE', 5);
      drawCircle(ctx, 128, 114, 10, '#FACC15', OUTLINE, 3);
      drawBadgeLabel(ctx, 128, 206, 'cosθ, sinθ', '#831843', '#FEF08A', 12);
      break;
    }
    case 336: {
      // Sinusoidal Wave Synthesizer — Retro-oscilloscope booth with phosphor-green sine wave
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 56, 120, 144, 48, 10, '#022C22', '#10B981', 3.5);
      ctx.strokeStyle = '#4ADE80';
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let sx = 0; sx <= 128; sx += 8) {
        const px = 64 + sx;
        const py = 144 + Math.sin((sx / 128) * Math.PI * 3) * 14;
        if (sx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 68, 'A·sin(Bx)', '#065F46', '#A7F3D0', 13);
      break;
    }
    case 340: {
      // Polar Rose Garden — Circular watercolor botanical dome with polar radar rings
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 128, 118, 36, 'rgba(255, 241, 242, 0.88)', '#16A34A', 3.5);
      // 4-petal rose emblem
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        drawCircle(ctx, 128 + Math.cos(a) * 14, 118 + Math.sin(a) * 14, 11, '#F43F5E', OUTLINE, 2.5);
      }
      drawCircle(ctx, 128, 118, 7, '#FACC15', OUTLINE, 2);
      drawBadgeLabel(ctx, 128, 56, 'r = cos(nθ)', '#BE123C', '#FFF', 12);
      break;
    }
    case 342: {
      // Secant-to-Tangent Speedometer — Futuristic maglev curve track with tangent beam
      drawBaseCottage(ctx, space, 'curved');
      drawRoundedBox(ctx, 54, 120, 148, 48, 10, '#0F172A', '#F59E0B', 3.5);
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(64, 158);
      ctx.quadraticCurveTo(128, 118, 192, 130);
      ctx.stroke();
      // Glowing tangent line
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(86, 150);
      ctx.lineTo(176, 120);
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 64, 'dy / dx', '#B45309', '#FEF08A', 13);
      break;
    }
    case 344: {
      // Riemann Sum & Integral Reservoir — Hydroelectric dam basin with translucent blue rectangles
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 54, 118, 148, 54, 8, '#0C4A6E', '#38BDF8', 3.5);
      const heights = [18, 28, 38, 32, 22];
      heights.forEach((h, i) => {
        drawRoundedBox(ctx, 64 + i * 26, 168 - h, 22, h, 3, 'rgba(56, 189, 248, 0.85)', '#BAE6FD', 2);
      });
      drawBadgeLabel(ctx, 128, 66, '∫ f(x) dx', '#0369A1', '#FEF08A', 13);
      break;
    }
    case 350: {
      // GED Formula-Sheet Mission Control — Four-panel launch console & rocket gantry
      drawRoundedBox(ctx, 36, 114, 130, 104, 14, '#1E293B');
      drawRoundedBox(ctx, 32, 98, 138, 22, 10, '#F43F5E');
      // Four glowing telemetry panels
      drawWindow(ctx, 48, 126, 48, 28, '#38BDF8');
      drawWindow(ctx, 104, 126, 48, 28, '#FACC15');
      drawWindow(ctx, 48, 162, 48, 28, '#34D399');
      drawWindow(ctx, 104, 162, 48, 28, '#F472B6');
      // Launchpad rocket on right side
      drawRoundedBox(ctx, 182, 68, 32, 118, 14, '#FFFFFF');
      ctx.beginPath();
      ctx.moveTo(182, 74);
      ctx.lineTo(198, 36);
      ctx.lineTo(214, 74);
      ctx.closePath();
      ctx.fillStyle = '#F43F5E';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawCircle(ctx, 198, 102, 8, '#38BDF8', OUTLINE, 2.5);
      drawBadgeLabel(ctx, 101, 74, 'LAUNCH HQ', '#0F172A', '#FEF08A', 12);
      break;
    }
    // =========================================================================
    // REGION 08: Ancient & World History World (Spaces 351–400)
    // =========================================================================
    case 351: {
      // Neolithic Hearth & Harvest — Mudbrick hut, golden wheat patch, cozy hearth
      drawBaseCottage(ctx, space, 'curved');
      drawWindow(ctx, 58, 138, 36, 30, '#FDE68A');
      drawWindow(ctx, 162, 138, 36, 30, '#FDE68A');
      // Golden wheat sheaves on sides
      drawRoundedBox(ctx, 26, 178, 22, 40, 8, '#FACC15', OUTLINE, 3.5);
      drawRoundedBox(ctx, 208, 178, 22, 40, 8, '#EAB308', OUTLINE, 3.5);
      drawBadgeLabel(ctx, 128, 66, 'NEOLITHIC', '#B45309', '#FEF08A', 12);
      break;
    }
    case 353: {
      // Hammurabi's Clay Tablet Court — Lapis-lazuli archway & basalt stele
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 56, 122, 144, 42, 8, '#1E3A8A', '#FACC15', 3.5);
      // Miniature basalt stele beside door
      drawRoundedBox(ctx, 182, 152, 26, 64, 12, '#334155', OUTLINE, 3.5);
      drawBadgeLabel(ctx, 128, 70, 'CODE OF LAW', '#1E3A8A', '#FEF08A', 12);
      break;
    }
    case 355: {
      // Nile Flood-Cycle Steward — Papyrus temple & turquoise stone Nilometer
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 56, 122, 144, 44, 8, '#0D9488', '#FACC15', 3.5);
      // Stone Nilometer scale marks
      for (let ny = 132; ny <= 156; ny += 8) {
        drawRoundedBox(ctx, 114, ny, 28, 4, 2, '#FEF08A', 'transparent', 0);
      }
      drawBadgeLabel(ctx, 128, 68, 'NILOMETER', '#0F766E', '#FEF08A', 12);
      break;
    }
    case 356: {
      // Pyramid Logistics Overseer — Sunlit stepped limestone pyramid & Nile barge
      ctx.beginPath();
      ctx.moveTo(32, 214);
      ctx.lineTo(128, 52);
      ctx.lineTo(224, 214);
      ctx.closePath();
      ctx.fillStyle = '#FDE68A';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      // Pyramid stone course lines
      ctx.strokeStyle = 'rgba(180, 83, 9, 0.45)';
      ctx.lineWidth = 3;
      for (let py = 96; py <= 186; py += 30) {
        const hw = ((py - 52) / 162) * 92;
        ctx.beginPath();
        ctx.moveTo(128 - hw, py);
        ctx.lineTo(128 + hw, py);
        ctx.stroke();
      }
      drawDoor(ctx, 112, 174, 32, 40, '#92400E');
      drawBadgeLabel(ctx, 128, 46, 'GIZA SUPPLY', '#B45309', '#FFF', 12);
      break;
    }
    case 360: {
      // Silk Road Caravan Dispatcher — Turquoise-domed desert caravanserai
      drawBaseCottage(ctx, space, 'dome');
      drawRoundedBox(ctx, 44, 152, 168, 66, 14, '#FEF3C7');
      drawDoor(ctx, 108, 168, 40, 50, '#D97706');
      drawBadgeLabel(ctx, 128, 56, 'SILK ROAD', '#0284C7', '#FEF08A', 12);
      break;
    }
    case 363: {
      // Athenian Assembly & Ostracism — Marble Parthenon-style colonnade
      drawRoundedBox(ctx, 38, 196, 180, 22, 6, '#E2E8F0');
      // Four Doric marble columns
      [54, 96, 144, 186].forEach((cx) => {
        drawRoundedBox(ctx, cx, 114, 18, 84, 5, '#FFFFFF', OUTLINE, 3.5);
      });
      // Classical pediment triangle
      ctx.beginPath();
      ctx.moveTo(30, 118);
      ctx.lineTo(128, 56);
      ctx.lineTo(226, 118);
      ctx.closePath();
      ctx.fillStyle = '#0369A1';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 98, 'ATHENS PNYX', '#C2410C', '#FFF', 11);
      break;
    }
    case 367: {
      // Via Appia Legion & Trade Network — Sweeping Roman stone aqueduct arches
      drawRoundedBox(ctx, 28, 96, 200, 28, 8, '#F1F5F9');
      // Three stone arches
      [40, 104, 168].forEach((ax) => {
        drawRoundedBox(ctx, ax, 124, 48, 92, 10, '#E2E8F0', OUTLINE, 4);
        ctx.beginPath();
        ctx.arc(ax + 24, 216, 18, Math.PI, 0);
        ctx.closePath();
        ctx.fillStyle = '#38BDF8';
        ctx.fill();
        ctx.stroke();
      });
      drawBadgeLabel(ctx, 128, 72, 'PAX ROMANA', '#991B1B', '#FEF08A', 12);
      break;
    }
    case 369: {
      // Mayan Calendar & Milpa Steward — Stepped limestone Mesoamerican observatory
      drawRoundedBox(ctx, 36, 174, 184, 44, 8, '#D1FAE5');
      drawRoundedBox(ctx, 56, 134, 144, 42, 8, '#A7F3D0');
      drawRoundedBox(ctx, 78, 96, 100, 40, 8, '#6EE7B7');
      drawDoor(ctx, 112, 174, 32, 44, '#047857');
      drawCircle(ctx, 128, 66, 24, '#F59E0B', OUTLINE, 4);
      drawCircle(ctx, 128, 66, 12, '#FEF08A', OUTLINE, 2.5);
      break;
    }
    case 370: {
      // Tenochtitlan Chinampa Builder — Lake-island white temple & turquoise canals
      drawRoundedBox(ctx, 28, 182, 200, 34, 12, '#0D9488');
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 54, 184, 52, 18, 6, '#22C55E', OUTLINE, 3);
      drawRoundedBox(ctx, 150, 184, 52, 18, 6, '#4ADE80', OUTLINE, 3);
      drawBadgeLabel(ctx, 128, 68, 'CHINAMPAS', '#0F766E', '#FEF08A', 12);
      break;
    }
    case 372: {
      // Constantinople Crossroads Siege — Twin Byzantine sea towers & golden dome
      drawBaseCottage(ctx, space, 'dome');
      drawRoundedBox(ctx, 34, 96, 30, 122, 8, '#FEF3C7');
      drawRoundedBox(ctx, 192, 96, 30, 122, 8, '#FEF3C7');
      drawBadgeLabel(ctx, 128, 56, 'GOLDEN HORN', '#1E3A8A', '#FACC15', 11);
      break;
    }
    case 373: {
      // House of Wisdom Translator — Turquoise-tiled Baghdad dome & pointed arches
      drawBaseCottage(ctx, space, 'dome');
      drawWindow(ctx, 64, 146, 34, 32, '#FEF08A');
      drawWindow(ctx, 158, 146, 34, 32, '#FEF08A');
      drawBadgeLabel(ctx, 128, 56, 'BAGHDAD', '#0F766E', '#FEF08A', 12);
      break;
    }
    case 376: {
      // Angkor Hydraulic Kingdom — Three lotus-bud sandstone towers over moat
      drawRoundedBox(ctx, 28, 188, 200, 28, 10, '#0D9488');
      drawRoundedBox(ctx, 50, 114, 42, 76, 12, '#D6D3D1');
      drawRoundedBox(ctx, 102, 74, 52, 116, 16, '#E7E5E4');
      drawRoundedBox(ctx, 164, 114, 42, 76, 12, '#D6D3D1');
      drawDoor(ctx, 114, 148, 28, 42, '#047857');
      drawBadgeLabel(ctx, 128, 54, 'ANGKOR', '#047857', '#FEF08A', 12);
      break;
    }
    case 381: {
      // Pax Mongolica Yam Relay — Bright white felt yurt (ger) with golden crown
      drawBaseCottage(ctx, space, 'dome');
      drawRoundedBox(ctx, 48, 144, 160, 74, 16, '#FFFFFF');
      drawRoundedBox(ctx, 48, 158, 160, 12, 4, '#0284C7', OUTLINE, 3);
      drawDoor(ctx, 110, 166, 36, 52, '#DC2626');
      drawBadgeLabel(ctx, 128, 56, 'YAM RELAY', '#B45309', '#FEF08A', 12);
      break;
    }
    case 382: {
      // Shogunate Castle Town — Tiered Japanese white-plaster castle with curved indigo roofs
      drawRoundedBox(ctx, 44, 168, 168, 50, 10, '#FFFFFF');
      drawRoundedBox(ctx, 32, 154, 192, 18, 8, '#1E3A8A');
      drawRoundedBox(ctx, 64, 114, 128, 42, 10, '#FFFFFF');
      drawRoundedBox(ctx, 50, 100, 156, 18, 8, '#1E3A8A');
      drawRoundedBox(ctx, 88, 66, 80, 36, 8, '#FFFFFF');
      drawRoundedBox(ctx, 74, 54, 108, 16, 8, '#DC2626');
      drawDoor(ctx, 112, 176, 32, 42, '#DC2626');
      break;
    }
    case 383: {
      // Zheng He Treasure Fleet — Giant multi-masted red-and-gold Ming treasure junk
      drawRoundedBox(ctx, 32, 174, 192, 36, 16, '#B91C1C');
      drawRoundedBox(ctx, 48, 158, 160, 20, 8, '#F59E0B');
      // Ribbed junk sails
      drawRoundedBox(ctx, 68, 66, 46, 86, 10, '#FEF3C7');
      drawRoundedBox(ctx, 132, 54, 54, 98, 10, '#FDE68A');
      drawBadgeLabel(ctx, 128, 192, 'MING FLEET', '#7F1D1D', '#FEF08A', 12);
      break;
    }
    case 385: {
      // Gutenberg Print Shop — Half-timbered workshop & hanging printed pages
      drawBaseCottage(ctx, space, 'gabled');
      drawWindow(ctx, 58, 134, 40, 34, '#FEF08A');
      drawWindow(ctx, 158, 134, 40, 34, '#FEF08A');
      drawBadgeLabel(ctx, 128, 86, 'MOVABLE TYPE', '#78350F', '#FEF08A', 11);
      break;
    }
    case 390: {
      // Galileo's Starry Messenger Lab — Midnight-blue Padua observatory with brass telescope
      drawBaseCottage(ctx, space, 'dome');
      // Brass telescope tube angling toward stars
      ctx.save();
      ctx.translate(154, 82);
      ctx.rotate(-0.55);
      drawRoundedBox(ctx, -10, -8, 64, 16, 6, '#F59E0B', OUTLINE, 3.5);
      ctx.restore();
      drawBadgeLabel(ctx, 128, 52, '1610 PADUA', '#1E1B4B', '#FEF08A', 12);
      break;
    }
    case 392: {
      // Manchester Mill & Steam Grid — Red-brick Victorian factory with twin smokestacks
      drawRoundedBox(ctx, 54, 44, 24, 72, 6, '#7C2D12');
      drawRoundedBox(ctx, 178, 52, 24, 64, 6, '#7C2D12');
      drawBaseCottage(ctx, space, 'flat');
      drawWindow(ctx, 58, 136, 42, 32, '#FEF08A');
      drawWindow(ctx, 156, 136, 42, 32, '#FEF08A');
      drawBadgeLabel(ctx, 128, 96, 'STEAM MILL', '#9A3412', '#FEF08A', 12);
      break;
    }
    case 395: {
      // July 1914 Alliance Dominoes — Telegraph dispatch office with brass wires
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 56, 120, 144, 44, 8, '#1E293B', '#F59E0B', 3.5);
      drawBadgeLabel(ctx, 128, 68, 'JULY 1914', '#92400E', '#FEF08A', 12);
      break;
    }
    case 398: {
      // WWII Atlantic Convoy Command — Olive-and-navy radar plotting room
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 56, 120, 144, 44, 8, '#0F172A', '#22C55E', 3.5);
      drawCircle(ctx, 128, 142, 16, 'rgba(34, 197, 94, 0.25)', '#4ADE80', 2.5);
      drawBadgeLabel(ctx, 128, 68, 'CONVOY HQ', '#15803D', '#FEF08A', 12);
      break;
    }
    case 399: {
      // Bandung Decolonization Summit — Mid-century conference hall with colorful flags
      drawBaseCottage(ctx, space, 'curved');
      const flagCols = ['#EF4444', '#FACC15', '#10B981', '#3B82F6', '#EC4899'];
      flagCols.forEach((fc, idx) => {
        const fx = 60 + idx * 32;
        drawRoundedBox(ctx, fx, 54, 16, 12, 3, fc, OUTLINE, 2.5);
      });
      drawBadgeLabel(ctx, 128, 96, 'BANDUNG 1955', '#0F766E', '#FEF08A', 11);
      break;
    }
    case 400: {
      // Cold War Space Race Telemetry — Sleek orbital radar dome & satellite dish
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 128, 118, 32, 'rgba(15, 23, 42, 0.85)', '#22D3EE', 4);
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(128, 118, 20, 0, Math.PI * 1.4);
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 54, 'SPACE RACE', '#0F172A', '#22D3EE', 12);
      break;
    }
    // =========================================================================
    // REGION 09: U.S. History & Global Revolutions World (Spaces 401–450)
    // =========================================================================
    case 401: {
      // Jamestown & Plymouth Survival Ledger — Timber palisade fort & corn barrels
      drawRoundedBox(ctx, 36, 120, 184, 98, 12, '#B45309');
      // Palisade log tips
      for (let lx = 40; lx <= 204; lx += 20) {
        drawRoundedBox(ctx, lx, 96, 16, 122, 6, '#92400E', OUTLINE, 3);
      }
      drawDoor(ctx, 108, 160, 40, 58, '#78350F');
      // Stacked corn barrels
      drawCircle(ctx, 56, 200, 16, '#FACC15', OUTLINE, 3.5);
      drawCircle(ctx, 200, 200, 16, '#F59E0B', OUTLINE, 3.5);
      drawBadgeLabel(ctx, 128, 64, 'COLONY 1607', '#9A3412', '#FEF08A', 12);
      break;
    }
    case 404: {
      // Valley Forge Winter Logistics — Snow-dusted log hut & warm hearth glow
      drawBaseCottage(ctx, space, 'gabled');
      // Snow cap on roof
      ctx.beginPath();
      ctx.moveTo(46, 114);
      ctx.lineTo(128, 52);
      ctx.lineTo(210, 114);
      ctx.lineTo(192, 114);
      ctx.lineTo(128, 70);
      ctx.lineTo(64, 114);
      ctx.closePath();
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawWindow(ctx, 58, 138, 38, 30, '#FDBA74');
      drawWindow(ctx, 160, 138, 38, 30, '#FDBA74');
      drawBadgeLabel(ctx, 128, 46, 'VALLEY FORGE', '#1E3A8A', '#FEF08A', 11);
      break;
    }
    case 406: {
      // Philadelphia 1787 Compromise Floor — Brick Independence Hall & white steeple
      drawBaseCottage(ctx, space, 'gabled');
      drawRoundedBox(ctx, 108, 28, 40, 52, 8, '#FFFFFF', OUTLINE, 4);
      drawCircle(ctx, 128, 52, 12, '#FEF08A', OUTLINE, 3);
      drawWindow(ctx, 58, 136, 36, 34, '#FDE68A');
      drawWindow(ctx, 162, 136, 36, 34, '#FDE68A');
      drawBadgeLabel(ctx, 128, 96, '1787 HALL', '#1D4ED8', '#FFFFFF', 12);
      break;
    }
    case 408: {
      // Hamilton's National Bank — Marble neoclassical columns & gold eagle emblem
      drawRoundedBox(ctx, 36, 196, 184, 22, 6, '#E2E8F0');
      [52, 92, 146, 186].forEach((cx) => {
        drawRoundedBox(ctx, cx, 114, 18, 84, 5, '#FFFFFF', OUTLINE, 3.5);
      });
      ctx.beginPath();
      ctx.moveTo(28, 118);
      ctx.lineTo(128, 54);
      ctx.lineTo(228, 118);
      ctx.closePath();
      ctx.fillStyle = '#065F46';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawCircle(ctx, 128, 92, 14, '#FACC15', OUTLINE, 3);
      drawBadgeLabel(ctx, 128, 166, 'TREASURY', '#047857', '#FEF08A', 12);
      break;
    }
    case 411: {
      // Erie Canal & Steamboat Freight — Stepped wooden lock gates & water basin
      drawRoundedBox(ctx, 28, 174, 200, 44, 12, '#0EA5E9');
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 52, 162, 40, 56, 6, '#92400E', OUTLINE, 3.5);
      drawRoundedBox(ctx, 164, 162, 40, 56, 6, '#92400E', OUTLINE, 3.5);
      drawBadgeLabel(ctx, 128, 68, 'ERIE CANAL', '#0F766E', '#FEF08A', 12);
      break;
    }
    case 415: {
      // Underground Railroad Safe-House Relay — Twilight timber barn & glowing attic lantern
      drawBaseCottage(ctx, space, 'gabled');
      drawWindow(ctx, 110, 74, 36, 30, '#FEF08A');
      drawCircle(ctx, 128, 89, 8, '#F97316', 'transparent', 0);
      drawWindow(ctx, 58, 138, 36, 30, '#334155');
      drawWindow(ctx, 162, 138, 36, 30, '#334155');
      drawBadgeLabel(ctx, 128, 44, 'NORTH STAR', '#1E3A8A', '#FEF08A', 12);
      break;
    }
    case 417: {
      // Civil War Rail & Telegraph Command — Timber dispatch depot & telegraph insulators
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 56, 122, 144, 42, 8, '#1E293B', '#F59E0B', 3.5);
      // Overhead telegraph poles
      drawRoundedBox(ctx, 42, 54, 10, 56, 4, '#78350F', OUTLINE, 3);
      drawRoundedBox(ctx, 204, 54, 10, 56, 4, '#78350F', OUTLINE, 3);
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(47, 66);
      ctx.quadraticCurveTo(128, 84, 209, 66);
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 52, 'TELEGRAPH HQ', '#991B1B', '#FEF08A', 11);
      break;
    }
    case 420: {
      // Transcontinental Rail Summit — Four-clock time-zone arch & golden spike
      drawBaseCottage(ctx, space, 'curved');
      [64, 106, 150, 192].forEach((cx) => {
        drawCircle(ctx, cx, 98, 13, '#FFFFFF', OUTLINE, 3);
        drawCircle(ctx, cx, 98, 3, '#D97706', 'transparent', 0);
      });
      drawBadgeLabel(ctx, 128, 58, 'GOLDEN SPIKE', '#B45309', '#FEF08A', 11);
      break;
    }
    case 424: {
      // 19th Amendment Ratification Map — Purple, white & gold suffrage headquarters
      drawBaseCottage(ctx, space, 'gabled');
      drawRoundedBox(ctx, 44, 118, 168, 14, 5, '#7C3AED', OUTLINE, 3);
      drawRoundedBox(ctx, 44, 132, 168, 12, 4, '#FFFFFF', OUTLINE, 2.5);
      drawRoundedBox(ctx, 44, 144, 168, 14, 5, '#FACC15', OUTLINE, 3);
      drawBadgeLabel(ctx, 128, 70, 'VOTES 1920', '#6D28D9', '#FEF08A', 12);
      break;
    }
    case 425: {
      // Harlem Renaissance Cultural Crossroads — Art-Deco brownstone & neon jazz marquee
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 46, 118, 164, 38, 10, '#1E293B', '#FACC15', 4);
      drawBadgeLabel(ctx, 128, 137, 'HARLEM JAZZ', '#D97706', '#FEF08A', 12);
      drawWindow(ctx, 60, 164, 34, 30, '#FDE68A');
      drawWindow(ctx, 162, 164, 34, 30, '#FDE68A');
      break;
    }
    case 427: {
      // New Deal Alphabet Agency Board — Modernist concrete TVA hydroelectric dam
      drawRoundedBox(ctx, 32, 86, 192, 132, 14, '#CBD5E1');
      // Cascading water spillways
      [56, 108, 160].forEach((sx) => {
        drawRoundedBox(ctx, sx, 114, 36, 102, 8, '#38BDF8', OUTLINE, 3);
      });
      drawBadgeLabel(ctx, 128, 66, 'NEW DEAL WPA', '#0369A1', '#FEF08A', 11);
      break;
    }
    case 431: {
      // Montgomery Bus Boycott Carpool — Brick community church hub & pastel station wagon
      drawBaseCottage(ctx, space, 'gabled');
      drawWindow(ctx, 60, 134, 34, 30, '#FEF08A');
      drawWindow(ctx, 162, 134, 34, 30, '#FEF08A');
      // Mini 1950s station wagon parked in front
      drawRoundedBox(ctx, 142, 184, 72, 26, 8, '#38BDF8', OUTLINE, 3.5);
      drawRoundedBox(ctx, 152, 172, 46, 16, 6, '#E0F2FE', OUTLINE, 3);
      drawCircle(ctx, 158, 212, 9, '#1E293B', OUTLINE, 2.5);
      drawCircle(ctx, 198, 212, 9, '#1E293B', OUTLINE, 2.5);
      drawBadgeLabel(ctx, 128, 68, '381 DAYS', '#B45309', '#FFFFFF', 12);
      break;
    }
    case 432: {
      // 1964 Civil Rights & Voting Rights Floor — White U.S. Capitol dome
      drawBaseCottage(ctx, space, 'dome');
      drawRoundedBox(ctx, 36, 148, 184, 70, 10, '#FFFFFF');
      [56, 92, 146, 182].forEach((cx) => {
        drawRoundedBox(ctx, cx, 154, 14, 62, 4, '#E2E8F0', OUTLINE, 2.5);
      });
      drawDoor(ctx, 112, 166, 32, 52, '#1D4ED8');
      drawBadgeLabel(ctx, 128, 52, 'CAPITOL 1964', '#1D4ED8', '#FEF08A', 11);
      break;
    }
    case 433: {
      // Apollo 11 Mission Budget & Orbit — Red launch gantry & towering Saturn V rocket
      drawRoundedBox(ctx, 38, 128, 114, 90, 14, '#1E293B');
      drawWindow(ctx, 52, 142, 86, 32, '#4ADE80');
      // Red launch gantry tower
      drawRoundedBox(ctx, 160, 62, 16, 156, 4, '#DC2626', OUTLINE, 3.5);
      // Saturn V white-and-black rocket
      drawRoundedBox(ctx, 182, 60, 30, 136, 12, '#FFFFFF', OUTLINE, 4);
      drawRoundedBox(ctx, 182, 112, 30, 22, 2, '#0F172A', OUTLINE, 2);
      ctx.beginPath();
      ctx.moveTo(182, 64);
      ctx.lineTo(197, 28);
      ctx.lineTo(212, 64);
      ctx.closePath();
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawBadgeLabel(ctx, 96, 102, 'APOLLO 11', '#0F172A', '#38BDF8', 12);
      break;
    }
    case 436: {
      // Silicon Valley & ARPANET Packet Lab — Glowing terminal racks & node map
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 56, 122, 144, 44, 8, '#0F172A', '#06B6D4', 3.5);
      drawCircle(ctx, 84, 144, 7, '#F59E0B', 'transparent', 0);
      drawCircle(ctx, 128, 136, 7, '#22D3EE', 'transparent', 0);
      drawCircle(ctx, 172, 148, 7, '#4ADE80', 'transparent', 0);
      drawBadgeLabel(ctx, 128, 68, 'ARPANET 1969', '#0F172A', '#22D3EE', 11);
      break;
    }
    case 437: {
      // Estates-General 1789 — Gilded Versailles gate & tricolor banner
      drawBaseCottage(ctx, space, 'curved');
      drawRoundedBox(ctx, 50, 124, 52, 20, 4, '#2563EB', OUTLINE, 3);
      drawRoundedBox(ctx, 102, 124, 52, 20, 4, '#FFFFFF', OUTLINE, 3);
      drawRoundedBox(ctx, 154, 124, 52, 20, 4, '#DC2626', OUTLINE, 3);
      drawBadgeLabel(ctx, 128, 68, 'VERSAILLES', '#B45309', '#FEF08A', 12);
      break;
    }
    case 439: {
      // Saint-Domingue 1791 Liberation — Stone Caribbean coastal fort over turquoise sea
      drawRoundedBox(ctx, 28, 184, 200, 32, 10, '#0D9488');
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 44, 88, 28, 30, 5, '#FEF3C7', OUTLINE, 3.5);
      drawRoundedBox(ctx, 184, 88, 28, 30, 5, '#FEF3C7', OUTLINE, 3.5);
      drawBadgeLabel(ctx, 128, 66, 'HAITI 1804', '#0F766E', '#FEF08A', 12);
      break;
    }
    case 444: {
      // 1930 Salt March & Swadeshi Loom — Warm Gujarat courtyard & spinning wheel emblem
      drawBaseCottage(ctx, space, 'curved');
      drawCircle(ctx, 128, 134, 22, '#FEF3C7', '#1D4ED8', 4);
      drawCircle(ctx, 128, 134, 7, '#D97706', OUTLINE, 2.5);
      drawBadgeLabel(ctx, 128, 68, 'SALT MARCH', '#C2410C', '#FEF08A', 12);
      break;
    }
    case 448: {
      // Poland 1980s Solidarity — Towering yellow Gdansk shipyard cranes
      drawBaseCottage(ctx, space, 'flat');
      // Tall yellow crane mast + jib
      drawRoundedBox(ctx, 174, 42, 16, 174, 4, '#EAB308', OUTLINE, 3.5);
      drawRoundedBox(ctx, 118, 46, 98, 14, 5, '#FACC15', OUTLINE, 3.5);
      drawBadgeLabel(ctx, 106, 86, 'GDANSK 1980', '#DC2626', '#FFFFFF', 11);
      break;
    }
    case 449: {
      // Fall of the Berlin Wall 1989 — Checkpoint arch with colorful graffiti & glowing candles
      drawRoundedBox(ctx, 32, 118, 192, 98, 10, '#E2E8F0');
      // Colorful mural bands on wall
      drawRoundedBox(ctx, 44, 132, 50, 26, 6, '#38BDF8', OUTLINE, 2.5);
      drawRoundedBox(ctx, 162, 132, 50, 26, 6, '#F472B6', OUTLINE, 2.5);
      // Open breach doorway in center
      drawDoor(ctx, 106, 148, 44, 68, '#F59E0B');
      drawBadgeLabel(ctx, 128, 72, 'BERLIN 1989', '#1E293B', '#FEF08A', 12);
      break;
    }
    case 450: {
      // South Africa 1994 Democratic Transition — Sunlit rainbow ballot plaza
      drawBaseCottage(ctx, space, 'curved');
      const cols = ['#16A34A', '#FACC15', '#1D4ED8', '#DC2626'];
      cols.forEach((c, i) => {
        drawRoundedBox(ctx, 56 + i * 38, 124, 30, 18, 5, c, OUTLINE, 2.5);
      });
      drawBadgeLabel(ctx, 128, 66, 'BALLOT 1994', '#15803D', '#FEF08A', 12);
      break;
    }
    // =========================================================================
    // REGION 10: Civics, Economics, Geography & Capstone World (Spaces 451–500)
    // =========================================================================
    case 451: {
      // Three-Branch Veto Circuit — Three sunlit white marble domes linked by gold & teal conduits
      drawRoundedBox(ctx, 28, 178, 200, 40, 10, '#E2E8F0');
      // Glowing gold & teal power conduits
      ctx.strokeStyle = '#0D9488';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(64, 146);
      ctx.lineTo(128, 126);
      ctx.lineTo(192, 146);
      ctx.stroke();
      // Left, Center, Right miniature domes
      [
        { x: 64, y: 150, r: 28, col: '#1D4ED8' },
        { x: 128, y: 122, r: 36, col: '#0D9488' },
        { x: 192, y: 150, r: 28, col: '#D97706' },
      ].forEach((dm) => {
        ctx.beginPath();
        ctx.arc(dm.x, dm.y, dm.r, Math.PI, 0);
        ctx.lineTo(dm.x + dm.r, 182);
        ctx.lineTo(dm.x - dm.r, 182);
        ctx.closePath();
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = OUTLINE;
        ctx.stroke();
        drawCircle(ctx, dm.x, dm.y - dm.r - 4, 6, dm.col, OUTLINE, 2.5);
      });
      drawDoor(ctx, 112, 166, 32, 52, '#1D4ED8');
      drawBadgeLabel(ctx, 128, 54, '3 BRANCHES', '#1D4ED8', '#FEF08A', 12);
      break;
    }
    case 454: {
      // Bill of Rights Courtroom — Mahogany courtroom & ten illuminated amendment tablets
      drawBaseCottage(ctx, space, 'gabled');
      drawRoundedBox(ctx, 52, 128, 42, 46, 8, '#FEF3C7', '#B45309', 3.5);
      drawRoundedBox(ctx, 162, 128, 42, 46, 8, '#FEF3C7', '#B45309', 3.5);
      drawBadgeLabel(ctx, 128, 72, '1st–10th', '#92400E', '#FEF08A', 12);
      break;
    }
    case 459: {
      // Media Literacy & Fact-Check Desk — Glass newsroom with glowing checkmarks
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 54, 120, 148, 44, 10, '#0F172A', '#38BDF8', 3.5);
      drawCircle(ctx, 88, 142, 12, '#22C55E', OUTLINE, 2.5);
      drawCircle(ctx, 128, 142, 12, '#38BDF8', OUTLINE, 2.5);
      drawCircle(ctx, 168, 142, 12, '#FACC15', OUTLINE, 2.5);
      drawBadgeLabel(ctx, 128, 68, 'FACT CHECK', '#0284C7', '#FFFFFF', 12);
      break;
    }
    case 461: {
      // UN Security & Humanitarian Council — Curving glass assembly hall & world flags
      drawBaseCottage(ctx, space, 'curved');
      const flagCols = ['#0284C7', '#22C55E', '#FACC15', '#EF4444', '#A855F7'];
      flagCols.forEach((fc, idx) => {
        drawRoundedBox(ctx, 56 + idx * 32, 54, 18, 12, 3, fc, OUTLINE, 2.5);
      });
      drawWindow(ctx, 58, 134, 42, 34, '#BAE6FD');
      drawWindow(ctx, 156, 134, 42, 34, '#BAE6FD');
      drawBadgeLabel(ctx, 128, 96, 'UN COUNCIL', '#0369A1', '#FFFFFF', 12);
      break;
    }
    case 462: {
      // Constitutional Amendment Marathon — Twin stone arches labeled 2/3 and 3/4
      drawRoundedBox(ctx, 32, 114, 88, 104, 14, '#FEF3C7');
      drawRoundedBox(ctx, 136, 114, 88, 104, 14, '#FDE68A');
      drawDoor(ctx, 56, 158, 40, 60, '#B45309');
      drawDoor(ctx, 160, 158, 40, 60, '#92400E');
      drawBadgeLabel(ctx, 76, 86, '2/3 VOTE', '#1D4ED8', '#FFFFFF', 12);
      drawBadgeLabel(ctx, 180, 86, '3/4 STATES', '#B45309', '#FEF08A', 12);
      break;
    }
    case 466: {
      // Supply & Demand Equilibrium Bazaar — Striped market awning & crossing curve sign
      drawBaseCottage(ctx, space, 'flat');
      const stripes = 6;
      const awW = 168 / stripes;
      for (let i = 0; i < stripes; i++) {
        drawRoundedBox(
          ctx,
          44 + i * awW,
          104,
          awW + 1,
          24,
          6,
          i % 2 === 0 ? '#EA580C' : '#FFFFFF',
          OUTLINE,
          3
        );
      }
      // Crossing Supply/Demand X billboard on roof
      drawRoundedBox(ctx, 84, 44, 88, 46, 10, '#FFFBEB', OUTLINE, 3.5);
      ctx.strokeStyle = '#16A34A';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(96, 80);
      ctx.lineTo(160, 54);
      ctx.stroke();
      ctx.strokeStyle = '#DC2626';
      ctx.beginPath();
      ctx.moveTo(96, 54);
      ctx.lineTo(160, 80);
      ctx.stroke();
      drawCircle(ctx, 128, 67, 6, '#FACC15', OUTLINE, 2);
      break;
    }
    case 471: {
      // Central Bank Interest Rate Helm — Grand Swiss stone reserve bank with twin brass dials
      drawRoundedBox(ctx, 36, 196, 184, 22, 6, '#CBD5E1');
      [52, 92, 146, 186].forEach((cx) => {
        drawRoundedBox(ctx, cx, 114, 18, 84, 5, '#F8FAFC', OUTLINE, 3.5);
      });
      drawRoundedBox(ctx, 32, 86, 192, 32, 10, '#065F46');
      drawCircle(ctx, 94, 62, 18, '#FACC15', OUTLINE, 3.5);
      drawCircle(ctx, 162, 62, 18, '#34D399', OUTLINE, 3.5);
      drawBadgeLabel(ctx, 128, 166, 'CENTRAL BANK', '#047857', '#FEF08A', 11);
      break;
    }
    case 473: {
      // Progressive vs. Regressive Tax Table — Stacked glowing glass tax-bracket cylinders
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 56, 148, 36, 68, 8, '#38BDF8', OUTLINE, 3.5);
      drawRoundedBox(ctx, 110, 124, 36, 92, 8, '#0EA5E9', OUTLINE, 3.5);
      drawRoundedBox(ctx, 164, 96, 36, 120, 8, '#0284C7', OUTLINE, 3.5);
      drawBadgeLabel(ctx, 128, 66, 'TAX BUCKETS', '#0369A1', '#FEF08A', 11);
      break;
    }
    case 478: {
      // Entrepreneurship Break-Even Cafe — Cozy bookstore-cafe with espresso cup sign
      drawBaseCottage(ctx, space, 'gabled');
      drawWindow(ctx, 58, 134, 40, 34, '#FEF08A');
      drawWindow(ctx, 158, 134, 40, 34, '#FDBA74');
      drawRoundedBox(ctx, 106, 56, 44, 34, 10, '#FFFFFF', OUTLINE, 3.5);
      drawBadgeLabel(ctx, 128, 102, 'BREAK-EVEN', '#92400E', '#FEF08A', 11);
      break;
    }
    case 479: {
      // Latitude & Longitude Rescue Grid — Coastal rescue hangar with glowing coordinate globe
      drawBaseCottage(ctx, space, 'curved');
      drawCircle(ctx, 128, 60, 26, '#38BDF8', OUTLINE, 4);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(102, 60);
      ctx.lineTo(154, 60);
      ctx.moveTo(128, 34);
      ctx.lineTo(128, 86);
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 104, 'LAT / LON', '#0284C7', '#FFFFFF', 12);
      break;
    }
    case 481: {
      // Topographic Contour Trailblazer — Stepped green contour-ring hills & wooden lodge
      ctx.beginPath();
      ctx.moveTo(26, 218);
      ctx.lineTo(80, 96);
      ctx.lineTo(132, 132);
      ctx.lineTo(176, 62);
      ctx.lineTo(230, 218);
      ctx.closePath();
      ctx.fillStyle = '#22C55E';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      // Contour rings
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(56, 178);
      ctx.lineTo(204, 178);
      ctx.moveTo(74, 146);
      ctx.lineTo(190, 146);
      ctx.stroke();
      drawRoundedBox(ctx, 88, 172, 76, 46, 10, '#FEF3C7');
      drawDoor(ctx, 114, 186, 24, 32, '#92400E');
      break;
    }
    case 482: {
      // Time Zone & International Date Line Flight — Sleek 24-clock airport control tower
      drawBaseCottage(ctx, space, 'tower');
      drawRoundedBox(ctx, 48, 54, 160, 44, 12, '#BAE6FD');
      drawRoundedBox(ctx, 42, 42, 172, 18, 9, '#1E293B');
      [78, 128, 178].forEach((cx) => {
        drawCircle(ctx, cx, 76, 12, '#FFFFFF', OUTLINE, 3);
      });
      drawBadgeLabel(ctx, 128, 130, 'UTC 24H', '#2563EB', '#FFFFFF', 12);
      break;
    }
    case 487: {
      // Urban Zoning & Transit Heat Island — Eco-city rooftop garden & greenway plaza
      drawBaseCottage(ctx, space, 'flat');
      // Rooftop trees
      drawCircle(ctx, 72, 78, 18, '#22C55E', OUTLINE, 3.5);
      drawCircle(ctx, 128, 72, 22, '#16A34A', OUTLINE, 3.5);
      drawCircle(ctx, 184, 78, 18, '#4ADE80', OUTLINE, 3.5);
      drawWindow(ctx, 58, 136, 40, 32, '#BAE6FD');
      drawWindow(ctx, 158, 136, 40, 32, '#BAE6FD');
      drawBadgeLabel(ctx, 128, 106, 'ECO TRANSIT', '#15803D', '#FFFFFF', 11);
      break;
    }
    case 492: {
      // Clean-Grid Transition Architect — Sleek energy dispatch dome & solar array
      drawBaseCottage(ctx, space, 'dome');
      drawRoundedBox(ctx, 44, 168, 52, 24, 6, '#1D4ED8', '#38BDF8', 3);
      drawRoundedBox(ctx, 160, 168, 52, 24, 6, '#1D4ED8', '#38BDF8', 3);
      drawBadgeLabel(ctx, 128, 56, 'CLEAN GRID', '#047857', '#FEF08A', 12);
      break;
    }
    case 495: {
      // Bridge Collapse Investigation Board — Steel truss engineering span
      drawRoundedBox(ctx, 24, 168, 208, 22, 8, '#CBD5E1');
      // Steel truss triangles
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(36, 168);
      ctx.lineTo(82, 92);
      ctx.lineTo(128, 168);
      ctx.lineTo(174, 92);
      ctx.lineTo(220, 168);
      ctx.moveTo(82, 92);
      ctx.lineTo(174, 92);
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 62, 'TRUSS LAB', '#DC2626', '#FFFFFF', 12);
      break;
    }
    case 498: {
      // Red-Sand Mars Greenhouse Dome — Terracotta Mars dome with lush hydroponic plants
      drawRoundedBox(ctx, 32, 178, 192, 40, 16, '#C2410C');
      ctx.beginPath();
      ctx.arc(128, 178, 78, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = 'rgba(186, 230, 253, 0.85)';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawCircle(ctx, 94, 160, 18, '#22C55E', OUTLINE, 3.5);
      drawCircle(ctx, 128, 148, 22, '#16A34A', OUTLINE, 3.5);
      drawCircle(ctx, 162, 160, 18, '#4ADE80', OUTLINE, 3.5);
      drawBadgeLabel(ctx, 128, 198, 'MARS DOME', '#7C2D12', '#FEF08A', 12);
      break;
    }
    case 500: {
      // Grand Curriculum Olympiad Pavilion — Radiant Southeast Asian solar river-valley pavilion
      drawRoundedBox(ctx, 26, 188, 204, 30, 12, '#0D9488');
      drawRoundedBox(ctx, 46, 118, 164, 72, 14, '#FFFBEB');
      // Tiered golden Southeast Asian pavilion roof
      ctx.beginPath();
      ctx.moveTo(22, 124);
      ctx.quadraticCurveTo(128, 86, 234, 124);
      ctx.lineTo(194, 92);
      ctx.lineTo(62, 92);
      ctx.closePath();
      ctx.fillStyle = '#D97706';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(52, 94);
      ctx.lineTo(128, 42);
      ctx.lineTo(204, 94);
      ctx.closePath();
      ctx.fillStyle = '#F59E0B';
      ctx.fill();
      ctx.stroke();
      drawDoor(ctx, 110, 142, 36, 48, '#0D9488');
      drawBadgeLabel(ctx, 128, 34, '500th OLYMPIAD', '#B45309', '#FEF08A', 11);
      break;
    }
    case 501: {
      // Phoneme Sound-Wave Sorter — Pastel audio toy factory puffing sound-wave rings
      drawBaseCottage(ctx, space, 'curved');
      drawWindow(ctx, 58, 136, 40, 34, '#BAE6FD');
      drawWindow(ctx, 158, 136, 40, 34, '#FBCFE8');
      // Curved horn chimney on roof
      drawRoundedBox(ctx, 114, 34, 28, 44, 10, '#F43F5E');
      drawCircle(ctx, 128, 34, 16, '#FACC15', OUTLINE, 3.5);
      drawBadgeLabel(ctx, 128, 100, 'A • B • C', '#F43F5E', '#FFFFFF', 13);
      break;
    }
    case 502: {
      // CVC Blend Conveyor Forge — Mint-and-cream striped cookie bakery
      drawBaseCottage(ctx, space, 'flat');
      const stripes = 6;
      const awW = 168 / stripes;
      for (let i = 0; i < stripes; i++) {
        drawRoundedBox(
          ctx,
          44 + i * awW,
          106,
          awW + 1,
          24,
          6,
          i % 2 === 0 ? '#34D399' : '#FFFBEB',
          OUTLINE,
          3.5
        );
      }
      drawWindow(ctx, 56, 142, 46, 34, '#FEF08A');
      drawWindow(ctx, 154, 142, 46, 34, '#FBCFE8');
      drawBadgeLabel(ctx, 128, 72, 'C • A • T', '#EC4899', '#FFFFFF', 13);
      break;
    }
    case 503: {
      // Silent-E Magic Lantern — Twilight workshop with glowing golden 'e' lantern
      drawBaseCottage(ctx, space, 'gabled');
      drawWindow(ctx, 58, 138, 40, 34, '#FEF08A');
      drawWindow(ctx, 158, 138, 40, 34, '#FDE68A');
      drawCircle(ctx, 128, 66, 20, '#FACC15', OUTLINE, 4);
      drawBadgeLabel(ctx, 128, 66, 'e', '#312E81', '#FEF08A', 18);
      break;
    }
    case 505: {
      // Syllable Beat Drumline — Red-and-gold festival bandstand with marching drum
      drawBaseCottage(ctx, space, 'curved');
      drawRoundedBox(ctx, 88, 36, 80, 44, 12, '#DC2626');
      drawRoundedBox(ctx, 88, 44, 80, 28, 6, '#FEF3C7', OUTLINE, 3);
      drawWindow(ctx, 58, 138, 40, 32, '#FDE68A');
      drawWindow(ctx, 158, 138, 40, 32, '#FDE68A');
      drawBadgeLabel(ctx, 128, 102, 'SYL•LA•BLE', '#B91C1C', '#FEF08A', 11);
      break;
    }
    case 507: {
      // Sight-Word Express Switchyard — Miniature red brick railway depot
      drawBaseCottage(ctx, space, 'gabled');
      drawRoundedBox(ctx, 24, 210, 208, 12, 5, '#64748B');
      drawWindow(ctx, 58, 138, 40, 32, '#BAE6FD');
      drawWindow(ctx, 158, 138, 40, 32, '#BAE6FD');
      drawBadgeLabel(ctx, 128, 76, 'EXPRESS', '#B91C1C', '#FEF08A', 12);
      break;
    }
    case 512: {
      // Contraction Apostrophe Press — Brick print-shop with giant brass apostrophe sign
      drawBaseCottage(ctx, space, 'flat');
      drawWindow(ctx, 58, 138, 42, 34, '#FEF3C7');
      drawWindow(ctx, 156, 138, 42, 34, '#FEF3C7');
      drawCircle(ctx, 128, 64, 24, '#F59E0B', OUTLINE, 4);
      drawBadgeLabel(ctx, 128, 64, "don't", '#78350F', '#FEF08A', 13);
      break;
    }
    case 515: {
      // Prefix & Suffix Rocket Staging — Retro word-rocket on striped launchpad
      drawRoundedBox(ctx, 42, 188, 172, 32, 10, '#334155');
      ctx.beginPath();
      ctx.moveTo(128, 28);
      ctx.quadraticCurveTo(160, 74, 156, 178);
      ctx.lineTo(100, 178);
      ctx.quadraticCurveTo(96, 74, 128, 28);
      ctx.closePath();
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 76, 'PRE', '#1D4ED8', '#FFFFFF', 11);
      drawBadgeLabel(ctx, 128, 114, 'ROOT', '#F97316', '#FFFFFF', 11);
      drawBadgeLabel(ctx, 128, 152, 'FUL', '#10B981', '#FFFFFF', 11);
      break;
    }
    case 518: {
      // Verb Tense Time-Machine Console — Steampunk brass clocktower
      drawBaseCottage(ctx, space, 'tower');
      drawCircle(ctx, 128, 108, 30, '#FFFBEB', OUTLINE, 4.5);
      drawBadgeLabel(ctx, 128, 42, 'PAST•NOW•NEXT', '#7C3AED', '#FEF08A', 10);
      break;
    }
    case 524: {
      // Quotation Marks Dialogue Theater — Red velvet puppet stage with quote marquee
      drawBaseCottage(ctx, space, 'flat');
      // Velvet curtains flanking center stage
      drawRoundedBox(ctx, 48, 114, 34, 102, 10, '#E11D48');
      drawRoundedBox(ctx, 174, 114, 34, 102, 10, '#E11D48');
      drawRoundedBox(ctx, 82, 126, 92, 62, 10, '#FEF3C7');
      drawBadgeLabel(ctx, 128, 72, '“ DIALOGUE ”', '#9F1239', '#FEF08A', 12);
      break;
    }
    case 530: {
      // Alphabetical Library Sorter — Grand sunlit oak library with tall arched windows
      drawBaseCottage(ctx, space, 'gabled');
      drawWindow(ctx, 56, 130, 40, 48, '#FEF08A');
      drawWindow(ctx, 160, 130, 40, 48, '#FEF08A');
      drawBadgeLabel(ctx, 128, 74, 'A → Z LIBRARY', '#7C3AED', '#FFFFFF', 11);
      break;
    }
    case 534: {
      // Idiom & Adage Literal-vs-Figurative Mirror — Two-way mirror pavilion
      drawBaseCottage(ctx, space, 'curved');
      drawRoundedBox(ctx, 54, 130, 46, 50, 12, '#BAE6FD', '#EC4899', 4);
      drawRoundedBox(ctx, 156, 130, 46, 50, 12, '#DDD6FE', '#7C3AED', 4);
      drawBadgeLabel(ctx, 128, 72, 'IDIOM MIRROR', '#8B5CF6', '#FFFFFF', 11);
      break;
    }
    case 536: {
      // Onomatopoeia & Alliteration Soundboard — Pop-art comic studio
      drawBaseCottage(ctx, space, 'flat');
      drawWindow(ctx, 58, 136, 42, 34, '#BAE6FD');
      drawWindow(ctx, 156, 136, 42, 34, '#FEF08A');
      drawBadgeLabel(ctx, 128, 66, 'POW! WHOOSH!', '#FACC15', '#2B2336', 12);
      break;
    }
    case 537: {
      // Story-Arc Plot Mountain Builder — Mountain-shaped movie soundstage
      ctx.beginPath();
      ctx.moveTo(26, 218);
      ctx.lineTo(84, 126);
      ctx.lineTo(128, 56);
      ctx.lineTo(176, 132);
      ctx.lineTo(230, 218);
      ctx.closePath();
      ctx.fillStyle = '#6366F1';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawDoor(ctx, 110, 166, 36, 52, '#F59E0B');
      drawBadgeLabel(ctx, 128, 44, 'CLIMAX', '#F59E0B', '#FFFFFF', 12);
      break;
    }
    case 541: {
      // Main Idea & Supporting Pillars — Classical marble Idea Temple
      drawRoundedBox(ctx, 36, 196, 184, 22, 8, '#CBD5E1');
      // Four supporting columns
      [56, 94, 144, 182].forEach((cx) => {
        drawRoundedBox(ctx, cx, 116, 18, 82, 5, '#F8FAFC');
      });
      // Classical pediment roof
      ctx.beginPath();
      ctx.moveTo(28, 120);
      ctx.lineTo(128, 54);
      ctx.lineTo(228, 120);
      ctx.closePath();
      ctx.fillStyle = '#F59E0B';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 96, 'MAIN IDEA', '#0284C7', '#FFFFFF', 12);
      break;
    }
    case 544: {
      // Fact vs. Opinion Filter Press — Glass newsroom with News Wire & Op-Ed chutes
      drawBaseCottage(ctx, space, 'flat');
      drawWindow(ctx, 54, 134, 48, 38, '#BAE6FD');
      drawWindow(ctx, 154, 134, 48, 38, '#FDE68A');
      drawBadgeLabel(ctx, 128, 72, 'FACT | OP-ED', '#2563EB', '#FFFFFF', 12);
      break;
    }
    case 547: {
      // Author's Purpose Broadcast Studio — Community TV tower with P-I-E monitors
      drawBaseCottage(ctx, space, 'flat');
      // Broadcast antenna mast
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(128, 96);
      ctx.lineTo(128, 36);
      ctx.stroke();
      drawCircle(ctx, 128, 34, 10, '#EF4444', OUTLINE, 3);
      drawBadgeLabel(ctx, 128, 74, 'P • I • E  TV', '#EF4444', '#FFFFFF', 12);
      drawWindow(ctx, 56, 138, 44, 34, '#BAE6FD');
      drawWindow(ctx, 156, 138, 44, 34, '#FEF08A');
      break;
    }
    case 549: {
      // Paragraph Unity & Off-Topic Pruner — Sunlit botanical greenhouse
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 90, 146, 15, '#F472B6', OUTLINE, 3);
      drawCircle(ctx, 128, 134, 18, '#22C55E', OUTLINE, 3);
      drawCircle(ctx, 166, 146, 15, '#FACC15', OUTLINE, 3);
      drawBadgeLabel(ctx, 128, 56, 'PARAGRAPH BED', '#16A34A', '#FFFFFF', 11);
      break;
    }
    case 550: {
      // Summary Condenser Press — Sleek brass-and-glass digest workshop
      drawBaseCottage(ctx, space, 'curved');
      drawWindow(ctx, 58, 136, 42, 34, '#CCFBF1');
      drawWindow(ctx, 156, 136, 42, 34, '#FEF08A');
      drawBadgeLabel(ctx, 128, 70, 'SUMMARY PRESS', '#0D9488', '#FEF08A', 11);
      break;
    }
    case 551: {
      // Greek & Latin Root Archeology — Striped canvas etymology dig tent & carved stone tablets
      ctx.beginPath();
      ctx.moveTo(30, 218);
      ctx.lineTo(54, 106);
      ctx.lineTo(128, 42);
      ctx.lineTo(202, 106);
      ctx.lineTo(226, 218);
      ctx.closePath();
      ctx.fillStyle = '#FEF3C7';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      // Striped awning stripes
      drawRoundedBox(ctx, 64, 104, 28, 114, 4, '#D97706', OUTLINE, 3);
      drawRoundedBox(ctx, 164, 104, 28, 114, 4, '#D97706', OUTLINE, 3);
      drawDoor(ctx, 106, 146, 44, 72, '#78350F');
      drawBadgeLabel(ctx, 128, 74, 'BIO • CHRON', '#B45309', '#FEF08A', 11);
      break;
    }
    case 552: {
      // Connotation & Denotation Thermostat — Glass studio with blue-to-amber tone thermometer
      drawBaseCottage(ctx, space, 'flat');
      drawWindow(ctx, 54, 134, 48, 36, '#BAE6FD');
      drawWindow(ctx, 154, 134, 48, 36, '#FDE68A');
      // Giant glowing tone thermometer above roof
      drawRoundedBox(ctx, 54, 52, 148, 26, 13, '#38BDF8', OUTLINE, 3.5);
      drawRoundedBox(ctx, 128, 52, 74, 26, 13, '#F59E0B', OUTLINE, 3.5);
      drawCircle(ctx, 128, 65, 11, '#FFFFFF', OUTLINE, 3);
      break;
    }
    case 553: {
      // Analogy Relationship Locksmith — Twin gleaming brass combination tumblers
      drawBaseCottage(ctx, space, 'curved');
      drawCircle(ctx, 84, 154, 26, '#F59E0B', OUTLINE, 4);
      drawCircle(ctx, 84, 154, 14, '#FEF3C7', OUTLINE, 2.5);
      drawCircle(ctx, 172, 154, 26, '#F59E0B', OUTLINE, 4);
      drawCircle(ctx, 172, 154, 14, '#FEF3C7', OUTLINE, 2.5);
      drawBadgeLabel(ctx, 128, 68, 'A : B :: C : D', '#334155', '#FEF08A', 12);
      break;
    }
    case 556: {
      // Misplaced & Dangling Modifier Rescue — Animation studio with comical walking raincloud billboard
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 58, 36, 140, 48, 12, '#FFFFFF', OUTLINE, 4);
      drawCircle(ctx, 108, 56, 12, '#38BDF8', OUTLINE, 3);
      drawCircle(ctx, 128, 52, 14, '#38BDF8', OUTLINE, 3);
      drawCircle(ctx, 148, 56, 12, '#38BDF8', OUTLINE, 3);
      drawWindow(ctx, 56, 136, 44, 34, '#BAE6FD');
      drawWindow(ctx, 156, 136, 44, 34, '#FEF08A');
      break;
    }
    case 557: {
      // Parallel Structure Track Aligner — Modernist monorail station with twin cyan rails
      drawBaseCottage(ctx, space, 'curved');
      drawRoundedBox(ctx, 24, 96, 208, 12, 6, '#06B6D4', OUTLINE, 3.5);
      drawRoundedBox(ctx, 24, 112, 208, 12, 6, '#22D3EE', OUTLINE, 3.5);
      drawWindow(ctx, 56, 140, 44, 32, '#ECFEFF');
      drawWindow(ctx, 156, 140, 44, 32, '#ECFEFF');
      drawBadgeLabel(ctx, 128, 64, 'PARALLEL RAIL', '#0F172A', '#22D3EE', 11);
      break;
    }
    case 559: {
      // Semicolon, Colon & Dash Precision Forge — Dark-slate typography forge with glowing brass glyphs
      drawBaseCottage(ctx, space, 'flat');
      drawWindow(ctx, 56, 136, 44, 34, '#F59E0B');
      drawWindow(ctx, 156, 136, 44, 34, '#F59E0B');
      drawBadgeLabel(ctx, 128, 66, ';   :   —', '#1E293B', '#FACC15', 18);
      break;
    }
    case 560: {
      // Restrictive vs. Nonrestrictive Clause Gate — Overhead yellow gantry crane
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 36, 46, 184, 18, 6, '#EAB308', OUTLINE, 4);
      drawRoundedBox(ctx, 44, 62, 16, 50, 4, '#CA8A04', OUTLINE, 3.5);
      drawRoundedBox(ctx, 196, 62, 16, 50, 4, '#CA8A04', OUTLINE, 3.5);
      drawBadgeLabel(ctx, 128, 82, ', CLAUSE ,', '#0284C7', '#FFFFFF', 12);
      break;
    }
    case 566: {
      // Irony Radar — Dramatic theater marquee with comedy/tragedy vibe
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 42, 64, 172, 36, 10, '#BE123C', OUTLINE, 4);
      drawBadgeLabel(ctx, 128, 82, 'IRONY RADAR', '#0F172A', '#2DD4BF', 12);
      drawWindow(ctx, 56, 138, 42, 34, '#FECDD3');
      drawWindow(ctx, 158, 138, 42, 34, '#CCFBF1');
      break;
    }
    case 567: {
      // Tone & Mood Atmospheric Mixer — Glass lighting booth overlooking miniature stage
      drawBaseCottage(ctx, space, 'curved');
      drawRoundedBox(ctx, 52, 128, 152, 40, 10, '#1E1B4B', OUTLINE, 3.5);
      drawCircle(ctx, 84, 148, 10, '#A855F7', OUTLINE, 2.5);
      drawCircle(ctx, 128, 148, 10, '#FACC15', OUTLINE, 2.5);
      drawCircle(ctx, 172, 148, 10, '#38BDF8', OUTLINE, 2.5);
      drawBadgeLabel(ctx, 128, 68, 'TONE • MOOD', '#7C3AED', '#FEF08A', 12);
      break;
    }
    case 570: {
      // Poetry Meter & Rhyme-Scheme Loom — Weaver's cottage with colorful ABAB loom ribbons
      drawBaseCottage(ctx, space, 'gabled');
      drawRoundedBox(ctx, 56, 130, 42, 42, 8, '#BE123C', OUTLINE, 3);
      drawRoundedBox(ctx, 158, 130, 42, 42, 8, '#D97706', OUTLINE, 3);
      drawBadgeLabel(ctx, 128, 72, 'A • B • A • B', '#9F1239', '#FEF08A', 12);
      break;
    }
    case 572: {
      // Claim, Evidence & Reasoning (CER) Courtroom — Columned moot-court hall
      drawRoundedBox(ctx, 36, 196, 184, 22, 8, '#CBD5E1');
      [62, 118, 174].forEach((cx) => {
        drawRoundedBox(ctx, cx, 116, 20, 82, 5, '#F8FAFC');
      });
      ctx.beginPath();
      ctx.moveTo(28, 120);
      ctx.lineTo(128, 52);
      ctx.lineTo(228, 120);
      ctx.closePath();
      ctx.fillStyle = '#1D4ED8';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 96, 'C • E • R', '#92400E', '#FEF08A', 13);
      break;
    }
    case 574: {
      // Logical Fallacy Bouncer — Retro-neon purple & gold Logic Lounge with velvet rope
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 40, 56, 176, 38, 12, '#7C3AED', '#FACC15', 4);
      drawBadgeLabel(ctx, 128, 75, 'LOGIC LOUNGE', '#1E1B4B', '#FACC15', 12);
      // Velvet rope posts flanking entrance
      drawCircle(ctx, 88, 186, 7, '#FACC15', OUTLINE, 2.5);
      drawCircle(ctx, 168, 186, 7, '#FACC15', OUTLINE, 2.5);
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(88, 188);
      ctx.quadraticCurveTo(128, 202, 168, 188);
      ctx.stroke();
      break;
    }
    case 578: {
      // Thesis Statement Forge — Modern smithy with three interlocking rings
      drawBaseCottage(ctx, space, 'curved');
      drawCircle(ctx, 98, 66, 16, 'rgba(234, 88, 12, 0.85)', OUTLINE, 3.5);
      drawCircle(ctx, 128, 66, 16, 'rgba(250, 204, 21, 0.9)', OUTLINE, 3.5);
      drawCircle(ctx, 158, 66, 16, 'rgba(16, 185, 129, 0.85)', OUTLINE, 3.5);
      drawWindow(ctx, 56, 138, 42, 34, '#FED7AA');
      drawWindow(ctx, 158, 138, 42, 34, '#FED7AA');
      break;
    }
    case 579: {
      // Transition Logic Highway — Green-and-gold highway gantry
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 36, 46, 184, 38, 10, '#15803D', '#FFFFFF', 4);
      drawBadgeLabel(ctx, 128, 65, 'HOWEVER ⇄', '#16A34A', '#FEF08A', 12);
      drawWindow(ctx, 56, 138, 42, 34, '#DCFCE7');
      drawWindow(ctx, 158, 138, 42, 34, '#FEF08A');
      break;
    }
    case 580: {
      // Essay Outline Architecture Tower — Five-story glowing skyscraper
      drawRoundedBox(ctx, 64, 38, 128, 182, 14, '#E0F2FE', OUTLINE, 4.5);
      const floorColors = ['#059669', '#0284C7', '#0EA5E9', '#38BDF8', '#10B981'];
      floorColors.forEach((fc, i) => {
        drawRoundedBox(ctx, 76, 50 + i * 26, 104, 18, 5, fc, OUTLINE, 2.5);
      });
      drawDoor(ctx, 110, 180, 36, 40, '#059669');
      drawBadgeLabel(ctx, 128, 30, '5-FLOOR ESSAY', '#0F172A', '#FEF08A', 11);
      break;
    }
    case 585: {
      // Propaganda & Persuasive Appeals Studio — Tri-color Ethos/Pathos/Logos glass prism
      drawBaseCottage(ctx, space, 'flat');
      ctx.beginPath();
      ctx.moveTo(128, 34);
      ctx.lineTo(174, 98);
      ctx.lineTo(82, 98);
      ctx.closePath();
      ctx.fillStyle = '#FDF2F8';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawCircle(ctx, 114, 82, 8, '#10B981', OUTLINE, 2);
      drawCircle(ctx, 128, 62, 8, '#F43F5E', OUTLINE, 2);
      drawCircle(ctx, 142, 82, 8, '#2563EB', OUTLINE, 2);
      drawWindow(ctx, 56, 138, 42, 34, '#A7F3D0');
      drawWindow(ctx, 158, 138, 42, 34, '#BAE6FD');
      break;
    }
    case 589: {
      // Research Question Narrowing Lens — Copper-domed observatory with focus telescope
      drawBaseCottage(ctx, space, 'dome');
      ctx.save();
      ctx.translate(154, 72);
      ctx.rotate(-0.6);
      drawRoundedBox(ctx, -10, -34, 20, 48, 6, '#D97706', OUTLINE, 3.5);
      drawCircle(ctx, 0, -34, 12, '#38BDF8', OUTLINE, 3);
      ctx.restore();
      drawBadgeLabel(ctx, 128, 118, 'INQUIRY LENS', '#312E81', '#FEF08A', 11);
      break;
    }
    case 593: {
      // Symbolism & Motif Constellation — Midnight-indigo planetarium dome
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 96, 108, 5, '#FEF08A', OUTLINE, 1.5);
      drawCircle(ctx, 128, 86, 6, '#38BDF8', OUTLINE, 1.5);
      drawCircle(ctx, 160, 106, 5, '#FEF08A', OUTLINE, 1.5);
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(96, 108);
      ctx.lineTo(128, 86);
      ctx.lineTo(160, 106);
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 54, 'MOTIF DOME', '#1E1B4B', '#FEF08A', 11);
      break;
    }
    case 597: {
      // Editing & Proofreading Press-Run — Rotary newspaper press with red-pencil marks
      drawBaseCottage(ctx, space, 'flat');
      drawWindow(ctx, 52, 134, 152, 38, '#FFFFFF');
      drawCircle(ctx, 94, 153, 13, '#475569', OUTLINE, 3);
      drawCircle(ctx, 162, 153, 13, '#475569', OUTLINE, 3);
      drawBadgeLabel(ctx, 128, 68, 'PROOF PRESS', '#DC2626', '#FFFFFF', 12);
      break;
    }
    case 600: {
      // Middle-School ELA Master Editorial Capstone — Four-desk Magazine Special-Issue Hub
      drawRoundedBox(ctx, 26, 186, 204, 32, 12, '#EA580C');
      drawRoundedBox(ctx, 42, 104, 172, 84, 14, '#FFFBEB');
      drawRoundedBox(ctx, 34, 82, 188, 28, 12, '#F59E0B');
      // Four glowing editorial desk windows
      [54, 92, 130, 168].forEach((wx, idx) => {
        const cols = ['#38BDF8', '#F43F5E', '#A855F7', '#10B981'];
        drawWindow(ctx, wx, 120, 30, 32, cols[idx]);
      });
      drawDoor(ctx, 110, 158, 36, 46, '#EA580C');
      drawBadgeLabel(ctx, 128, 48, '600 SPECIAL ISSUE', '#B45309', '#FEF08A', 11);
      break;
    }
    case 601: {
      // Rhetorical Situation Triangle Console — Luminous triangular glass civic pavilion
      drawRoundedBox(ctx, 38, 198, 180, 22, 8, '#CBD5E1');
      ctx.beginPath();
      ctx.moveTo(128, 44);
      ctx.lineTo(214, 200);
      ctx.lineTo(42, 200);
      ctx.closePath();
      ctx.fillStyle = '#E0F2FE';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      // Glowing inner triangle & 3 corner nodes (Speaker, Audience, Purpose)
      drawCircle(ctx, 128, 76, 12, '#0284C7', OUTLINE, 3);
      drawCircle(ctx, 84, 168, 12, '#F59E0B', OUTLINE, 3);
      drawCircle(ctx, 172, 168, 12, '#10B981', OUTLINE, 3);
      drawDoor(ctx, 112, 150, 32, 48, '#0284C7');
      drawBadgeLabel(ctx, 128, 36, 'RHETORIC TRIANGLE', '#0369A1', '#FFFFFF', 10);
      break;
    }
    case 602: {
      // Rhetorical Device Soundboard — Curved broadcast soundstage with golden symmetry wave
      drawBaseCottage(ctx, space, 'curved');
      drawRoundedBox(ctx, 50, 126, 156, 38, 10, '#0F172A', OUTLINE, 3.5);
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(60, 145);
      ctx.quadraticCurveTo(84, 126, 108, 145);
      ctx.quadraticCurveTo(128, 164, 148, 145);
      ctx.quadraticCurveTo(172, 126, 196, 145);
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 68, 'CADENCE LAB', '#B45309', '#FEF08A', 11);
      break;
    }
    case 603: {
      // Toulmin Argument Blueprint Studio — Dark-blueprint drafting studio with illuminated Warrant keystone
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 48, 48, 160, 44, 10, '#1E3A8A', OUTLINE, 4);
      // Glowing bridge truss & Warrant keystone
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(62, 82);
      ctx.lineTo(128, 56);
      ctx.lineTo(194, 82);
      ctx.stroke();
      drawCircle(ctx, 128, 60, 10, '#FACC15', OUTLINE, 2.5);
      drawWindow(ctx, 56, 138, 42, 34, '#BAE6FD');
      drawWindow(ctx, 158, 138, 42, 34, '#BAE6FD');
      drawBadgeLabel(ctx, 128, 104, 'TOULMIN TRUSS', '#1D4ED8', '#FEF08A', 10);
      break;
    }
    case 608: {
      // Shakespearean Syntax & Meter Unscrambler — Half-timbered Elizabethan Globe Theater
      drawRoundedBox(ctx, 44, 102, 168, 118, 16, '#FEF3C7', OUTLINE, 4.5);
      // Half-timbered dark oak beams
      drawRoundedBox(ctx, 44, 102, 168, 12, 4, '#78350F', OUTLINE, 2.5);
      drawRoundedBox(ctx, 44, 152, 168, 10, 4, '#78350F', OUTLINE, 2.5);
      drawRoundedBox(ctx, 92, 102, 10, 118, 3, '#78350F', OUTLINE, 2);
      drawRoundedBox(ctx, 154, 102, 10, 118, 3, '#78350F', OUTLINE, 2);
      // Steep thatched theater roof
      ctx.beginPath();
      ctx.moveTo(30, 108);
      ctx.lineTo(128, 44);
      ctx.lineTo(226, 108);
      ctx.closePath();
      ctx.fillStyle = '#B45309';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawDoor(ctx, 108, 166, 40, 54, '#92400E');
      drawBadgeLabel(ctx, 128, 86, 'GLOBE STAGE', '#78350F', '#FEF08A', 11);
      break;
    }
    case 610: {
      // Archetype & Hero's Journey Compass — Starry indigo rotunda with giant bronze compass wheel
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 128, 112, 26, '#D97706', OUTLINE, 3.5);
      drawCircle(ctx, 128, 112, 15, '#1E1B4B', OUTLINE, 2.5);
      drawCircle(ctx, 128, 112, 5, '#FEF08A', OUTLINE, 1.5);
      drawBadgeLabel(ctx, 128, 54, 'MYTHIC COMPASS', '#312E81', '#FEF08A', 10);
      break;
    }
    case 611: {
      // Literary Lens Switcher — Triple overlapping amber, violet & teal optical lens rings
      drawBaseCottage(ctx, space, 'flat');
      drawCircle(ctx, 98, 66, 20, 'rgba(245, 158, 11, 0.78)', OUTLINE, 3.5);
      drawCircle(ctx, 128, 66, 20, 'rgba(139, 92, 246, 0.78)', OUTLINE, 3.5);
      drawCircle(ctx, 158, 66, 20, 'rgba(20, 184, 166, 0.78)', OUTLINE, 3.5);
      drawWindow(ctx, 56, 138, 42, 34, '#DDD6FE');
      drawWindow(ctx, 158, 138, 42, 34, '#CCFBF1');
      break;
    }
    case 613: {
      // SAT/ACT Words-in-Context Precision Lock — Dark-slate & cyan testing pavilion with word-lock tumblers
      drawRoundedBox(ctx, 44, 104, 168, 116, 16, '#1E293B', OUTLINE, 4.5);
      drawRoundedBox(ctx, 38, 86, 180, 26, 10, '#0891B2', OUTLINE, 4);
      drawWindow(ctx, 56, 130, 44, 34, '#22D3EE');
      drawWindow(ctx, 156, 130, 44, 34, '#22D3EE');
      drawDoor(ctx, 110, 166, 36, 54, '#06B6D4');
      drawBadgeLabel(ctx, 128, 62, 'SAT LEXICON', '#0F172A', '#22D3EE', 11);
      break;
    }
    case 615: {
      // SAT/ACT Cross-Text Connections Bridge — Twin university journal wings linked by glass skybridge
      drawRoundedBox(ctx, 36, 108, 64, 112, 12, '#EFF6FF', OUTLINE, 4);
      drawRoundedBox(ctx, 156, 108, 64, 112, 12, '#EFF6FF', OUTLINE, 4);
      drawRoundedBox(ctx, 32, 92, 72, 20, 8, '#2563EB', OUTLINE, 3.5);
      drawRoundedBox(ctx, 152, 92, 72, 20, 8, '#2563EB', OUTLINE, 3.5);
      // Luminous glass skybridge connecting Text 1 <-> Text 2
      drawRoundedBox(ctx, 92, 126, 72, 28, 8, '#BAE6FD', OUTLINE, 3.5);
      drawBadgeLabel(ctx, 128, 64, 'TEXT 1 ⇄ TEXT 2', '#1D4ED8', '#FFFFFF', 10);
      break;
    }
    case 617: {
      // SAT/ACT Standard English Conventions Gauntlet — Fast editorial hub with green checkmarks
      drawRoundedBox(ctx, 44, 104, 168, 116, 16, '#0F172A', OUTLINE, 4.5);
      drawRoundedBox(ctx, 38, 84, 180, 26, 10, '#16A34A', OUTLINE, 4);
      drawWindow(ctx, 56, 130, 44, 34, '#4ADE80');
      drawWindow(ctx, 156, 130, 44, 34, '#4ADE80');
      drawDoor(ctx, 110, 166, 36, 54, '#22C55E');
      drawBadgeLabel(ctx, 128, 60, '✓ CONVENTIONS', '#15803D', '#FFFFFF', 10);
      break;
    }
    case 620: {
      // Concision & Redundancy Precision Editor — Gleaming brass editorial balance scale pavilion
      drawBaseCottage(ctx, space, 'curved');
      ctx.strokeStyle = '#B45309';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(86, 66);
      ctx.lineTo(170, 66);
      ctx.moveTo(128, 66);
      ctx.lineTo(128, 88);
      ctx.stroke();
      drawCircle(ctx, 86, 76, 10, '#FACC15', OUTLINE, 2.5);
      drawCircle(ctx, 170, 76, 10, '#FACC15', OUTLINE, 2.5);
      drawWindow(ctx, 56, 138, 42, 34, '#FEF3C7');
      drawWindow(ctx, 158, 138, 42, 34, '#FEF3C7');
      break;
    }
    case 621: {
      // Hyphenated Compound-Modifier Workshop — Black-and-amber newspaper print shop
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 40, 50, 176, 38, 10, '#1E293B', '#F59E0B', 4);
      drawBadgeLabel(ctx, 128, 69, 'WELL - KNOWN', '#F59E0B', '#1E293B', 11);
      drawWindow(ctx, 56, 138, 42, 34, '#FED7AA');
      drawWindow(ctx, 158, 138, 42, 34, '#FED7AA');
      break;
    }
    case 626: {
      // Seminar Discussion & Socratic Questioning Deck — Glass campus pavilion around glowing round table
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 128, 140, 26, '#B45309', OUTLINE, 3.5);
      drawCircle(ctx, 128, 140, 12, '#FEF08A', OUTLINE, 2);
      drawBadgeLabel(ctx, 128, 54, 'SOCRATIC QUAD', '#0D9488', '#FFFFFF', 10);
      break;
    }
    case 627: {
      // World Literature Cultural-Context Atlas — Domed global-literature gallery with story pins
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 100, 118, 8, '#EF4444', OUTLINE, 2);
      drawCircle(ctx, 128, 102, 8, '#FACC15', OUTLINE, 2);
      drawCircle(ctx, 156, 118, 8, '#38BDF8', OUTLINE, 2);
      drawBadgeLabel(ctx, 128, 54, 'WORLD ATLAS', '#15803D', '#FEF08A', 10);
      break;
    }
    case 631: {
      // GED Extended-Response Evidence Arena — Civic courtroom with side-by-side scoring scales
      drawRoundedBox(ctx, 36, 196, 184, 22, 8, '#CBD5E1');
      [62, 118, 174].forEach((cx) => {
        drawRoundedBox(ctx, cx, 116, 20, 82, 5, '#F8FAFC');
      });
      ctx.beginPath();
      ctx.moveTo(28, 120);
      ctx.lineTo(128, 52);
      ctx.lineTo(228, 120);
      ctx.closePath();
      ctx.fillStyle = '#1D4ED8';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 96, 'GED ARENA', '#0F172A', '#FACC15', 11);
      break;
    }
    case 634: {
      // Etymology & Academic Word-Family Constellation — Obsidian-and-gold word planetarium
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 96, 110, 6, '#FACC15', OUTLINE, 2);
      drawCircle(ctx, 128, 86, 8, '#F59E0B', OUTLINE, 2);
      drawCircle(ctx, 160, 110, 6, '#FACC15', OUTLINE, 2);
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(96, 110);
      ctx.lineTo(128, 86);
      ctx.lineTo(160, 110);
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 52, 'STARFORGE', '#0F172A', '#FACC15', 11);
      break;
    }
    case 636: {
      // Drama Stagecraft & Blocking Director — Cutaway miniature 3D proscenium theater
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 48, 122, 160, 56, 10, '#1E1B4B', OUTLINE, 3.5);
      // Warm velvet curtains & glowing stage floor
      drawRoundedBox(ctx, 48, 122, 24, 56, 6, '#BE123C', OUTLINE, 2.5);
      drawRoundedBox(ctx, 184, 122, 24, 56, 6, '#BE123C', OUTLINE, 2.5);
      drawCircle(ctx, 128, 152, 16, 'rgba(254, 240, 138, 0.5)', 'transparent', 0);
      drawBadgeLabel(ctx, 128, 68, '3D STAGECRAFT', '#9F1239', '#FEF08A', 10);
      break;
    }
    case 638: {
      // Journalism Ethics & Verification Newsroom — Breaking-news city desk with ticker
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 36, 54, 184, 34, 10, '#0F172A', '#E11D48', 3.5);
      drawBadgeLabel(ctx, 128, 71, 'LIVE VERIFY', '#E11D48', '#FFFFFF', 11);
      drawWindow(ctx, 56, 138, 44, 34, '#FECDD3');
      drawWindow(ctx, 156, 138, 44, 34, '#BAE6FD');
      break;
    }
    case 646: {
      // Comparative Poetry Synthesis Studio — Twin framed poem easels in art gallery
      drawBaseCottage(ctx, space, 'curved');
      drawRoundedBox(ctx, 56, 128, 42, 46, 6, '#FFFBEB', '#BE123C', 3.5);
      drawRoundedBox(ctx, 158, 128, 42, 46, 6, '#FFFBEB', '#BE123C', 3.5);
      drawBadgeLabel(ctx, 128, 68, 'TWIN VERSES', '#9F1239', '#FEF08A', 11);
      break;
    }
    case 648: {
      // Multimodal Rhetoric & Documentary Storyboard — 3-track cinema editing bungalow
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 52, 126, 152, 12, 5, '#38BDF8', OUTLINE, 2);
      drawRoundedBox(ctx, 52, 142, 152, 12, 5, '#FACC15', OUTLINE, 2);
      drawRoundedBox(ctx, 52, 158, 152, 12, 5, '#F472B6', OUTLINE, 2);
      drawBadgeLabel(ctx, 128, 68, 'DOCU TIMELINE', '#6D28D9', '#FEF08A', 10);
      break;
    }
    case 650: {
      // High School ELA Rhetoric & Synthesis Capstone — Illuminated Flagship Dossier Tower
      drawRoundedBox(ctx, 56, 36, 144, 184, 16, '#1E293B', OUTLINE, 4.5);
      drawRoundedBox(ctx, 48, 28, 160, 26, 10, '#EA580C', OUTLINE, 4);
      // Four illuminated capstone station panels
      const panelCols = ['#38BDF8', '#F59E0B', '#A855F7', '#10B981'];
      panelCols.forEach((col, i) => {
        const px = i % 2 === 0 ? 70 : 134;
        const py = i < 2 ? 70 : 114;
        drawWindow(ctx, px, py, 52, 34, col);
      });
      drawDoor(ctx, 110, 164, 36, 56, '#F97316');
      drawBadgeLabel(ctx, 128, 22, '650 FLAGSHIP TOWER', '#B45309', '#FEF08A', 10);
      break;
    }
    case 651: {
      // Compound Interest Time-Vault — Twin racing savings vaults + exponential curve roof
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 56, 128, 44, 52, 8, '#059669', OUTLINE, 3.5);
      drawCircle(ctx, 78, 154, 13, '#FACC15', OUTLINE, 3);
      drawRoundedBox(ctx, 156, 128, 44, 52, 8, '#10B981', OUTLINE, 3.5);
      drawCircle(ctx, 178, 154, 13, '#FEF08A', OUTLINE, 3);
      drawBadgeLabel(ctx, 128, 66, 'TIME-VAULT 40Y', '#065F46', '#FEF08A', 10);
      break;
    }
    case 654: {
      // Tax Bracket Staircase Explorer — Cascading color-coded glass tax-tier tanks
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 54, 156, 36, 44, 6, '#38BDF8', OUTLINE, 3);
      drawRoundedBox(ctx, 96, 136, 36, 64, 6, '#0EA5E9', OUTLINE, 3);
      drawRoundedBox(ctx, 138, 116, 36, 84, 6, '#0284C7', OUTLINE, 3);
      drawRoundedBox(ctx, 180, 98, 26, 102, 6, '#1D4ED8', OUTLINE, 3);
      drawBadgeLabel(ctx, 128, 64, 'TAX TIERS', '#0369A1', '#FFFFFF', 11);
      break;
    }
    case 660: {
      // Entrepreneur Break-Even Smoothie Cafe — Striped awning + giant smoothie cup sign
      drawBaseCottage(ctx, space, 'curved');
      for (let i = 0; i < 6; i++) {
        drawRoundedBox(ctx, 44 + i * 28, 106, 28, 18, 4, i % 2 === 0 ? '#F97316' : '#FFFBEB', OUTLINE, 2.5);
      }
      drawWindow(ctx, 56, 136, 44, 34, '#FED7AA');
      drawWindow(ctx, 156, 136, 44, 34, '#FEF08A');
      drawBadgeLabel(ctx, 128, 68, 'SMOOTHIE CAFE', '#EA580C', '#FFFBEB', 10);
      break;
    }
    case 661: {
      // Boolean Logic-Gate Circuit Factory — Glass greenhouse with glowing PCB chips
      drawBaseCottage(ctx, space, 'dome');
      drawRoundedBox(ctx, 68, 116, 36, 26, 5, '#0F172A', '#22D3EE', 3);
      drawRoundedBox(ctx, 152, 116, 36, 26, 5, '#0F172A', '#FACC15', 3);
      drawBadgeLabel(ctx, 128, 54, 'AND / OR / NOT', '#0E7490', '#A5F3FC', 10);
      break;
    }
    case 663: {
      // Algorithm Sorting-Race Visualizer — Neon bar-chart warehouse facade
      drawBaseCottage(ctx, space, 'flat');
      const barH = [22, 34, 46, 58, 70];
      barH.forEach((h, i) => {
        drawRoundedBox(ctx, 56 + i * 28, 186 - h, 20, h, 4, i % 2 === 0 ? '#EC4899' : '#22D3EE', OUTLINE, 2.5);
      });
      drawBadgeLabel(ctx, 128, 66, 'NEON SORT', '#BE185D', '#FFFFFF', 11);
      break;
    }
    case 666: {
      // Cryptography & Cipher-Wheel Vault — Slate vault with giant brass cipher ring
      drawBaseCottage(ctx, space, 'flat');
      drawCircle(ctx, 128, 150, 34, '#F59E0B', OUTLINE, 4);
      drawCircle(ctx, 128, 150, 20, '#1E293B', OUTLINE, 3);
      drawCircle(ctx, 128, 150, 7, '#FEF08A', OUTLINE, 2);
      drawBadgeLabel(ctx, 128, 66, 'CIPHER VAULT', '#1E293B', '#FACC15', 10);
      break;
    }
    case 668: {
      // AI Training-Data & Bias Inspector — Robotics test track with sunny & rainy tunnels
      drawBaseCottage(ctx, space, 'curved');
      drawRoundedBox(ctx, 54, 134, 46, 44, 14, '#FEF08A', OUTLINE, 3.5);
      drawRoundedBox(ctx, 156, 134, 46, 44, 14, '#38BDF8', OUTLINE, 3.5);
      drawBadgeLabel(ctx, 128, 68, 'FAIRBOT AI LAB', '#5B21B6', '#FFFFFF', 10);
      break;
    }
    case 669: {
      // Normal Distribution & Z-Score Observatory — Luminous Gaussian bell-curve dome
      drawBaseCottage(ctx, space, 'dome');
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(68, 152);
      ctx.bezierCurveTo(96, 152, 108, 96, 128, 96);
      ctx.bezierCurveTo(148, 96, 160, 152, 188, 152);
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 52, 'Z-SCORE DOME', '#312E81', '#C7D2FE', 10);
      break;
    }
    case 674: {
      // Expected Value & Fair-Game Carnival Auditor — Festive striped carnival booth
      drawBaseCottage(ctx, space, 'gabled');
      drawCircle(ctx, 128, 134, 24, '#FACC15', OUTLINE, 3.5);
      drawCircle(ctx, 128, 134, 12, '#F43F5E', OUTLINE, 2.5);
      drawBadgeLabel(ctx, 128, 68, 'CARNIVAL E[X]', '#E11D48', '#FEF08A', 10);
      break;
    }
    case 675: {
      // Matrix Transformations & 2D Graphics Studio — Glowing 2x2 matrix grid viewport
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 56, 122, 144, 54, 8, '#1E1B4B', '#A78bfa', 3.5);
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(128, 166);
      ctx.lineTo(156, 148);
      ctx.moveTo(128, 166);
      ctx.lineTo(110, 134);
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 66, '2x2 MATRIX LAB', '#6D28D9', '#FFFFFF', 10);
      break;
    }
    case 681: {
      // Parametric Motion & Dual-Clock Animator — Twilight drone light-show amphitheater
      drawBaseCottage(ctx, space, 'curved');
      drawRoundedBox(ctx, 52, 124, 152, 46, 10, '#1E1B4B', '#A855F7', 3.5);
      drawCircle(ctx, 96, 146, 8, '#38BDF8', OUTLINE, 2);
      drawCircle(ctx, 160, 146, 8, '#F472B6', OUTLINE, 2);
      drawBadgeLabel(ctx, 128, 66, 'DRONE SYNC', '#312E81', '#E9D5FF', 10);
      break;
    }
    case 684: {
      // Structural Bridge Truss — Triangular steel truss with blue tension & red compression
      drawBaseCottage(ctx, space, 'flat');
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#EF4444';
      ctx.beginPath();
      ctx.moveTo(52, 174);
      ctx.lineTo(90, 124);
      ctx.lineTo(128, 174);
      ctx.lineTo(166, 124);
      ctx.lineTo(204, 174);
      ctx.stroke();
      ctx.strokeStyle = '#38BDF8';
      ctx.beginPath();
      ctx.moveTo(52, 174);
      ctx.lineTo(204, 174);
      ctx.moveTo(90, 124);
      ctx.lineTo(166, 124);
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 66, 'VECTOR TRUSS', '#334155', '#FEF08A', 10);
      break;
    }
    case 685: {
      // Renewable Microgrid — Solar roof panels + glowing battery storage bank
      drawBaseCottage(ctx, space, 'gabled');
      drawRoundedBox(ctx, 56, 134, 42, 40, 6, '#0F766E', OUTLINE, 3);
      drawRoundedBox(ctx, 64, 144, 26, 22, 4, '#4ADE80', OUTLINE, 2);
      drawWindow(ctx, 158, 134, 42, 34, '#FEF08A');
      drawBadgeLabel(ctx, 128, 66, 'GRIDPULSE 24', '#0F766E', '#FEF08A', 10);
      break;
    }
    case 697: {
      // ASVAB Mechanical & Shop-Physics Workbench — Roll-up door industrial garage
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 58, 128, 140, 88, 8, '#CBD5E1', OUTLINE, 3.5);
      for (let ry = 144; ry <= 192; ry += 16) {
        ctx.strokeStyle = '#64748B';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(62, ry);
        ctx.lineTo(194, ry);
        ctx.stroke();
      }
      drawBadgeLabel(ctx, 128, 66, 'ASVAB GARAGE', '#EA580C', '#FFFFFF', 10);
      break;
    }
    case 700: {
      // Full-Spectrum IXL K–12 Mastery Grand Capstone — Five-wing 700th Command Hub Citadel
      drawRoundedBox(ctx, 48, 34, 160, 186, 18, '#0F172A', '#FACC15', 4.5);
      drawRoundedBox(ctx, 40, 26, 176, 26, 10, '#EA580C', OUTLINE, 4);
      // Five illuminated cross-curricular command panels
      const wingCols = ['#10B981', '#06B6D4', '#8B5CF6', '#F59E0B', '#F43F5E'];
      wingCols.forEach((col, i) => {
        drawRoundedBox(ctx, 58 + i * 29, 70, 24, 48, 6, col, OUTLINE, 2.5);
      });
      drawWindow(ctx, 68, 128, 120, 26, '#38BDF8');
      drawDoor(ctx, 110, 164, 36, 56, '#FACC15');
      drawBadgeLabel(ctx, 128, 20, '700 MASTERY HUB', '#B45309', '#FEF08A', 10);
      break;
    }
    case 701: {
      // Macrophage Patrol: First Responders — Luminous teal living-tissue citadel with smiling macrophage emblem
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 128, 108, 26, '#2DD4BF', OUTLINE, 4);
      drawCircle(ctx, 118, 104, 4, OUTLINE, OUTLINE, 0);
      drawCircle(ctx, 138, 104, 4, OUTLINE, OUTLINE, 0);
      ctx.beginPath();
      ctx.arc(128, 111, 8, 0.15, Math.PI - 0.15);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 56, 'MACROPHAGE HQ', '#0F766E', '#FEF08A', 10);
      break;
    }
    case 703: {
      // Complement System Domino Cascade — Hexagonal snapping protein-bomb reactor
      drawBaseCottage(ctx, space, 'flat');
      drawCircle(ctx, 84, 146, 16, '#22D3EE', OUTLINE, 3.5);
      drawCircle(ctx, 128, 136, 18, '#FACC15', OUTLINE, 3.5);
      drawCircle(ctx, 172, 146, 16, '#F43F5E', OUTLINE, 3.5);
      drawBadgeLabel(ctx, 128, 66, 'COMPLEMENT C3', '#0E7490', '#FFFFFF', 10);
      break;
    }
    case 706: {
      // Antibody Factory & Agglutination Glue — Bright plasma foundry with Y-shaped antibody sign
      drawBaseCottage(ctx, space, 'curved');
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(128, 160);
      ctx.lineTo(128, 136);
      ctx.lineTo(110, 120);
      ctx.moveTo(128, 136);
      ctx.lineTo(146, 120);
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 64, 'ANTIBODY LAB', '#0891B2', '#FEF08A', 10);
      break;
    }
    case 709: {
      // Bacteriophage Precision Hunter — Crystal neon-violet phage dome
      drawBaseCottage(ctx, space, 'dome');
      ctx.beginPath();
      ctx.moveTo(128, 74);
      ctx.lineTo(152, 98);
      ctx.lineTo(128, 122);
      ctx.lineTo(104, 98);
      ctx.closePath();
      ctx.fillStyle = '#A855F7';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundedBox(ctx, 123, 122, 10, 26, 4, '#C084FC', OUTLINE, 3);
      drawBadgeLabel(ctx, 128, 52, 'PHAGE DOME', '#6D28D9', '#FEF08A', 10);
      break;
    }
    case 711: {
      // Ebola Immune-Hijack Crisis (Pending) — Bio-containment chamber with coming-soon amber banner
      drawBaseCottage(ctx, space, 'dome');
      drawRoundedBox(ctx, 78, 114, 100, 32, 8, '#312E81', '#F43F5E', 3.5);
      drawBadgeLabel(ctx, 128, 130, 'PENDING', '#FDE68A', '#92400E', 11);
      drawBadgeLabel(ctx, 128, 54, 'BIO-CONTAIN', '#BE123C', '#FFFFFF', 10);
      break;
    }
    case 713: {
      // Vaccine Blueprint Trainer — Bright immune-dojo with mRNA blueprint card
      drawBaseCottage(ctx, space, 'gabled');
      drawWindow(ctx, 58, 134, 42, 34, '#99F6E4');
      drawWindow(ctx, 156, 134, 42, 34, '#FEF08A');
      drawBadgeLabel(ctx, 128, 64, 'IMMUNE DOJO', '#0F766E', '#FFFFFF', 10);
      break;
    }
    case 717: {
      // Gut Microbiome Metropolis — Friendly coral-reef microbe hub
      drawBaseCottage(ctx, space, 'curved');
      drawCircle(ctx, 82, 146, 14, '#34D399', OUTLINE, 3.5);
      drawCircle(ctx, 174, 146, 14, '#F472B6', OUTLINE, 3.5);
      drawCircle(ctx, 78, 144, 2.5, OUTLINE, OUTLINE, 0);
      drawCircle(ctx, 86, 144, 2.5, OUTLINE, OUTLINE, 0);
      drawCircle(ctx, 170, 144, 2.5, OUTLINE, OUTLINE, 0);
      drawCircle(ctx, 178, 144, 2.5, OUTLINE, OUTLINE, 0);
      drawBadgeLabel(ctx, 128, 64, 'MICROBE CITY', '#059669', '#FEF08A', 10);
      break;
    }
    case 724: {
      // CRISPR Gene-Editing Scalpel — Turquoise & magenta double-helix conservatory
      drawBaseCottage(ctx, space, 'dome');
      ctx.strokeStyle = '#EC4899';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(92, 144);
      ctx.bezierCurveTo(114, 114, 142, 156, 164, 124);
      ctx.stroke();
      ctx.strokeStyle = '#06B6D4';
      ctx.beginPath();
      ctx.moveTo(92, 124);
      ctx.bezierCurveTo(114, 156, 142, 114, 164, 144);
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 54, 'CRISPR-CAS9', '#BE185D', '#FFFFFF', 10);
      break;
    }
    case 729: {
      // Mitochondria ATP Power Plant — Bean-shaped electric-orange turbine dome
      drawBaseCottage(ctx, space, 'curved');
      drawRoundedBox(ctx, 64, 128, 128, 36, 18, '#F97316', OUTLINE, 4);
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(78, 146);
      ctx.lineTo(94, 136);
      ctx.lineTo(110, 154);
      ctx.lineTo(126, 136);
      ctx.lineTo(142, 154);
      ctx.lineTo(158, 136);
      ctx.lineTo(174, 146);
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 64, 'ATP TURBINE', '#312E81', '#FEF08A', 10);
      break;
    }
    case 731: {
      // Sleep Deprivation Brain-Wash Cycle — Dreamy midnight-blue neural sanctuary
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 128, 114, 24, '#38BDF8', OUTLINE, 3.5);
      drawCircle(ctx, 136, 108, 16, '#1E3A8A', 'transparent', 0);
      drawBadgeLabel(ctx, 128, 54, 'SLEEP WASH', '#1E3A8A', '#FEF08A', 10);
      break;
    }
    case 738: {
      // Circadian Clock & Melatonin Horizon — Rotating 24-hour sun/moon observatory
      drawBaseCottage(ctx, space, 'tower');
      drawCircle(ctx, 128, 114, 28, '#1E3A8A', OUTLINE, 4);
      ctx.beginPath();
      ctx.arc(128, 114, 24, Math.PI, 0);
      ctx.fillStyle = '#FACC15';
      ctx.fill();
      drawBadgeLabel(ctx, 128, 42, '24H CLOCK', '#B45309', '#FFFFFF', 10);
      break;
    }
    case 739: {
      // Eye, Retina & Optical-Illusion Camera — Giant camera-lens retina dome
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 128, 118, 28, '#FFFFFF', OUTLINE, 4);
      drawCircle(ctx, 128, 118, 17, '#0EA5E9', OUTLINE, 3.5);
      drawCircle(ctx, 128, 118, 8, '#0F172A', OUTLINE, 0);
      drawCircle(ctx, 122, 112, 4, '#FFFFFF', 'transparent', 0);
      drawBadgeLabel(ctx, 128, 52, 'RETINA CAM', '#7C3AED', '#FFFFFF', 10);
      break;
    }
    case 741: {
      // Heart Pacemaker & Double-Loop Circulation — Crimson & cobalt dual-pump engine house
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 58, 128, 42, 42, 12, '#3B82F6', OUTLINE, 3.5);
      drawRoundedBox(ctx, 156, 128, 42, 42, 12, '#E11D48', OUTLINE, 3.5);
      drawBadgeLabel(ctx, 128, 66, 'DUAL-LOOP', '#BE123C', '#FEF08A', 10);
      break;
    }
    case 746: {
      // Skin Microbiome & Acid-Mantle Fortress — Warm battlement barrier fort
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 48, 82, 26, 22, 4, '#D97706', OUTLINE, 3.5);
      drawRoundedBox(ctx, 115, 82, 26, 22, 4, '#D97706', OUTLINE, 3.5);
      drawRoundedBox(ctx, 182, 82, 26, 22, 4, '#D97706', OUTLINE, 3.5);
      drawWindow(ctx, 60, 134, 38, 32, '#FEF08A');
      drawWindow(ctx, 158, 134, 38, 32, '#FEF08A');
      drawBadgeLabel(ctx, 128, 64, 'SKIN ARMOR', '#92400E', '#FEF08A', 10);
      break;
    }
    case 749: {
      // DNA Repair Crew vs. UV & Cosmic Rays — Luminous neon-helix gantry
      drawBaseCottage(ctx, space, 'tower');
      drawRoundedBox(ctx, 84, 88, 88, 72, 10, '#0F172A', '#22D3EE', 3.5);
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(96, 146);
      ctx.lineTo(160, 102);
      ctx.moveTo(96, 102);
      ctx.lineTo(160, 146);
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 42, 'DNA PIT CREW', '#6D28D9', '#FEF08A', 10);
      break;
    }
    case 750: {
      // Immune System Grand Defense Capstone — Flagship four-panel Command Hall Citadel
      drawRoundedBox(ctx, 46, 34, 164, 186, 18, '#0F172A', '#FACC15', 4.5);
      drawRoundedBox(ctx, 38, 26, 180, 26, 10, '#14B8A6', OUTLINE, 4);
      const panelCols = ['#14B8A6', '#F43F5E', '#FACC15', '#6366F1'];
      panelCols.forEach((col, i) => {
        drawRoundedBox(ctx, 56 + i * 37, 68, 32, 48, 7, col, OUTLINE, 2.5);
      });
      drawWindow(ctx, 66, 126, 124, 28, '#22D3EE');
      drawDoor(ctx, 110, 164, 36, 56, '#FACC15');
      drawBadgeLabel(ctx, 128, 20, '750 DEFENSE HQ', '#0F766E', '#FEF08A', 10);
      break;
    }
    case 801: {
      // Event Horizon & Schwarzschild Radius Forge — Deep-indigo observatory with glowing amber accretion disk
      drawBaseCottage(ctx, space, 'dome');
      ctx.save();
      ctx.translate(128, 114);
      ctx.rotate(-0.18);
      ctx.beginPath();
      ctx.ellipse(0, 0, 74, 20, 0, 0, Math.PI * 2);
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
      drawCircle(ctx, 128, 114, 24, '#0F0C29', '#F59E0B', 4);
      drawBadgeLabel(ctx, 128, 48, 'r_s = 2GM/c²', '#1E1B4B', '#FEF08A', 10);
      break;
    }
    case 804: {
      // Black Hole Bomb & Penrose Superradiance Engine — Neon-cyan & gold mirror shell around spinning vortex
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 128, 118, 34, '#0E7490', '#FACC15', 5);
      drawCircle(ctx, 128, 118, 18, '#0F0C29', '#22D3EE', 3.5);
      drawBadgeLabel(ctx, 128, 48, 'MIRROR SHELL', '#0F172A', '#22D3EE', 10);
      break;
    }
    case 806: {
      // Neutron Star Crust & Nuclear Pasta Lab — Electric-blue layered sphere dome
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 128, 116, 30, '#38BDF8', OUTLINE, 4);
      drawCircle(ctx, 128, 116, 20, '#F43F5E', OUTLINE, 3);
      drawCircle(ctx, 128, 116, 10, '#FEF08A', OUTLINE, 2.5);
      drawBadgeLabel(ctx, 128, 48, 'NUCLEAR PASTA', '#0284C7', '#FFFFFF', 10);
      break;
    }
    case 808: {
      // Vacuum Decay: False Vacuum Bubble Explorer — Translucent shimmering bubble observatory
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 128, 116, 32, 'rgba(56, 189, 248, 0.5)', '#BAE6FD', 4);
      drawCircle(ctx, 116, 104, 8, 'rgba(255, 255, 255, 0.85)', 'transparent', 0);
      drawBadgeLabel(ctx, 128, 48, 'FALSE VACUUM', '#1E3A8A', '#BAE6FD', 10);
      break;
    }
    case 811: {
      // Dyson Swarm Solar-Collector Architect — Radiant golden sun core with hexagonal mirror rings
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 128, 116, 24, '#FACC15', '#F97316', 4.5);
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i;
        drawRoundedBox(ctx, 128 + Math.cos(a) * 44 - 8, 116 + Math.sin(a) * 26 - 6, 16, 12, 3, '#FEF08A', OUTLINE, 2.5);
      }
      drawBadgeLabel(ctx, 128, 48, 'DYSON SWARM', '#78350F', '#FEF08A', 10);
      break;
    }
    case 814: {
      // Space Elevator Tension-Cable Engineer — Tall orbital tether tower rising to counterweight
      drawBaseCottage(ctx, space, 'tower');
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(128, 174);
      ctx.lineTo(128, 22);
      ctx.stroke();
      drawRoundedBox(ctx, 110, 72, 36, 22, 6, '#FACC15', OUTLINE, 3);
      drawCircle(ctx, 128, 26, 12, '#14B8A6', OUTLINE, 3.5);
      drawBadgeLabel(ctx, 128, 128, '100,000 KM', '#0F766E', '#FFFFFF', 10);
      break;
    }
    case 817: {
      // Venus Cloud-City Aerostat Colony — Golden cloudscape floating airship balloon
      drawRoundedBox(ctx, 56, 174, 144, 44, 16, '#FDE68A', OUTLINE, 4);
      drawCircle(ctx, 128, 96, 54, '#F59E0B', OUTLINE, 4.5);
      ctx.beginPath();
      ctx.ellipse(128, 96, 26, 53, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#FEF08A';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawDoor(ctx, 112, 182, 32, 36, '#D97706');
      drawBadgeLabel(ctx, 128, 152, '50 KM DECK', '#92400E', '#FEF9C3', 10);
      break;
    }
    case 819: {
      // O'Neill Cylinder Artificial-Gravity Habitat — Rotating cutaway green park cylinder
      drawBaseCottage(ctx, space, 'curved');
      drawRoundedBox(ctx, 56, 118, 144, 48, 24, '#0F172A', '#38BDF8', 4);
      drawRoundedBox(ctx, 68, 126, 120, 14, 6, '#22C55E', OUTLINE, 2.5);
      drawRoundedBox(ctx, 68, 144, 120, 14, 6, '#38BDF8', OUTLINE, 2.5);
      drawBadgeLabel(ctx, 128, 56, '1-G HABITAT', '#15803D', '#FFFFFF', 10);
      break;
    }
    case 826: {
      // Antimatter Propulsion & Containment Vault — Electric-cyan & magenta magnetic Penning-trap cage
      drawBaseCottage(ctx, space, 'flat');
      drawCircle(ctx, 128, 144, 28, '#0F172A', '#22D3EE', 4);
      drawCircle(ctx, 128, 144, 14, '#EC4899', '#FFFFFF', 3);
      drawBadgeLabel(ctx, 128, 66, 'E = mc²', '#BE185D', '#FEF08A', 12);
      break;
    }
    case 830: {
      // Wormholes, Exotic Matter & Paradox Guard — Twin glowing violet-amber spacetime tunnel arches
      drawBaseCottage(ctx, space, 'flat');
      drawCircle(ctx, 84, 148, 24, '#8B5CF6', '#FACC15', 4);
      drawCircle(ctx, 84, 148, 12, '#0F0C29', '#22D3EE', 2.5);
      drawCircle(ctx, 172, 148, 24, '#F59E0B', '#A855F7', 4);
      drawCircle(ctx, 172, 148, 12, '#0F0C29', '#22D3EE', 2.5);
      drawBadgeLabel(ctx, 128, 66, 'WORMHOLE', '#4C1D95', '#FEF08A', 10);
      break;
    }
    case 833: {
      // Milky Way–Andromeda Galactic Merger Sim — Twin swirling cyan & gold spiral galaxies
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 102, 118, 20, '#38BDF8', '#FFFFFF', 3);
      drawCircle(ctx, 154, 118, 20, '#F59E0B', '#FEF08A', 3);
      drawBadgeLabel(ctx, 128, 48, 'MILKOMEDA', '#4C1D95', '#FFFFFF', 10);
      break;
    }
    case 835: {
      // Neptune's Diamond Rain & Ice-Giant Interior — Deep-cobalt dome with sparkling cyan diamonds
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 128, 118, 30, '#1D4ED8', '#38BDF8', 4);
      [
        [104, 110],
        [128, 102],
        [152, 116],
        [128, 130],
      ].forEach(([dx, dy]) => {
        ctx.beginPath();
        ctx.moveTo(dx, dy - 8);
        ctx.lineTo(dx + 6, dy);
        ctx.lineTo(dx, dy + 8);
        ctx.lineTo(dx - 6, dy);
        ctx.closePath();
        ctx.fillStyle = '#A5F3FC';
        ctx.fill();
      });
      drawBadgeLabel(ctx, 128, 48, 'DIAMOND RAIN', '#0369A1', '#A5F3FC', 10);
      break;
    }
    case 841: {
      // Asteroid Deflection & DART Kinetic Impactor — Orbital launchpad with trajectory arc
      drawBaseCottage(ctx, space, 'flat');
      ctx.strokeStyle = '#10B981';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(64, 160);
      ctx.quadraticCurveTo(128, 110, 192, 144);
      ctx.stroke();
      drawCircle(ctx, 184, 144, 14, '#78716C', OUTLINE, 3.5);
      drawRoundedBox(ctx, 90, 132, 22, 14, 4, '#38BDF8', OUTLINE, 3);
      drawBadgeLabel(ctx, 128, 66, 'DART IMPACT', '#047857', '#FEF08A', 10);
      break;
    }
    case 847: {
      // Gravitational Waves & LIGO Laser Interferometer — Twin L-shaped cyan/gold laser arms
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 62, 120, 132, 46, 10, '#0F172A', '#22D3EE', 3.5);
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(86, 154);
      ctx.lineTo(86, 128);
      ctx.moveTo(86, 154);
      ctx.lineTo(176, 154);
      ctx.stroke();
      drawCircle(ctx, 86, 154, 7, '#FACC15', OUTLINE, 2);
      drawBadgeLabel(ctx, 128, 66, 'LIGO CHIRP', '#0E7490', '#FEF08A', 10);
      break;
    }
    case 850: {
      // Cosmic Megastructures & Deep-Space Capstone — Flagship four-panel Type-II Civilization Citadel
      drawRoundedBox(ctx, 44, 34, 168, 186, 18, '#1E1B4B', '#FACC15', 4.5);
      drawRoundedBox(ctx, 36, 26, 184, 26, 10, '#F59E0B', OUTLINE, 4);
      const capCols = ['#F59E0B', '#38BDF8', '#A855F7', '#10B981'];
      capCols.forEach((col, i) => {
        drawRoundedBox(ctx, 56 + i * 37, 68, 32, 48, 7, col, OUTLINE, 2.5);
      });
      drawWindow(ctx, 64, 126, 128, 28, '#FEF08A');
      drawDoor(ctx, 110, 164, 36, 56, '#FACC15');
      drawBadgeLabel(ctx, 128, 20, '850 TYPE-II HQ', '#312E81', '#FEF08A', 10);
      break;
    }
    case 851: {
      // Climate Doomism vs. Systemic Action Dashboard — Emerald-and-sky-blue energy-transition dashboard
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 60, 122, 136, 44, 10, '#064E3B', '#34D399', 3.5);
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(74, 132);
      ctx.quadraticCurveTo(124, 158, 182, 156);
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 66, '-85% SOLAR', '#047857', '#FEF08A', 10);
      break;
    }
    case 852: {
      // Carbon Budget & Cumulative Emissions Bathtub — Giant transparent carbon-budget bathtub
      drawRoundedBox(ctx, 42, 122, 172, 92, 26, '#E0F2FE', OUTLINE, 4.5);
      drawRoundedBox(ctx, 50, 154, 156, 52, 18, '#38BDF8', OUTLINE, 3);
      // Inflow faucet pipe
      drawRoundedBox(ctx, 56, 62, 22, 54, 6, '#64748B', OUTLINE, 3.5);
      drawRoundedBox(ctx, 56, 62, 52, 18, 6, '#64748B', OUTLINE, 3.5);
      // Outflow forest drain badge
      drawCircle(ctx, 182, 188, 14, '#10B981', OUTLINE, 3);
      drawBadgeLabel(ctx, 128, 96, 'NET ZERO', '#0369A1', '#FFFFFF', 11);
      break;
    }
    case 858: {
      // Nuclear Fusion Tokamak Plasma Cage — Radiant purple-gold magnetic plasma torus dome
      drawBaseCottage(ctx, space, 'dome');
      ctx.save();
      ctx.translate(128, 118);
      ctx.beginPath();
      ctx.ellipse(0, 0, 56, 24, 0, 0, Math.PI * 2);
      ctx.strokeStyle = '#A855F7';
      ctx.lineWidth = 10;
      ctx.stroke();
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.restore();
      drawBadgeLabel(ctx, 128, 48, '150M °C FUSION', '#6B21A8', '#FEF08A', 10);
      break;
    }
    case 863: {
      // Quantum Computer Qubit & Superposition Lab — Golden dilution-fridge chandelier tower
      drawBaseCottage(ctx, space, 'tower');
      drawRoundedBox(ctx, 84, 82, 88, 84, 12, '#0F172A', '#22D3EE', 3.5);
      [96, 114, 132, 148].forEach((y, idx) => {
        const w = 66 - idx * 10;
        drawRoundedBox(ctx, 128 - w / 2, y, w, 9, 4, '#FACC15', OUTLINE, 2);
      });
      drawBadgeLabel(ctx, 128, 42, 'QUBIT LAB', '#0E7490', '#FEF08A', 10);
      break;
    }
    case 866: {
      // Vertical Farming & Indoor Aeroponics Tower — Neon-magenta-and-emerald glass cutaway tower
      drawBaseCottage(ctx, space, 'tower');
      [88, 116, 144].forEach((y) => {
        drawRoundedBox(ctx, 84, y, 88, 20, 6, '#FDF2F8', '#EC4899', 2.5);
        drawRoundedBox(ctx, 90, y + 10, 76, 8, 3, '#22C55E', OUTLINE, 1.5);
      });
      drawBadgeLabel(ctx, 128, 42, '-95% WATER', '#15803D', '#FFFFFF', 10);
      break;
    }
    case 870: {
      // Synthetic Biology & Engineered Bacteria Factory — Turquoise-and-amber modular plasmid lab (Pending)
      drawBaseCottage(ctx, space, 'curved');
      drawCircle(ctx, 128, 142, 26, '#0F172A', '#14B8A6', 4.5);
      drawCircle(ctx, 128, 142, 14, '#F59E0B', '#FEF08A', 3);
      drawBadgeLabel(ctx, 128, 64, 'COMING SOON', '#92400E', '#FEF3C7', 10);
      break;
    }
    case 877: {
      // Super-Intelligent AI Alignment & Paperclip Maximizer — Neon-paperclip & safety console vault
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 64, 122, 128, 44, 10, '#1E293B', '#F43F5E', 3.5);
      drawCircle(ctx, 102, 144, 12, '#38BDF8', OUTLINE, 2.5);
      drawCircle(ctx, 154, 144, 12, '#FACC15', OUTLINE, 2.5);
      drawBadgeLabel(ctx, 128, 66, 'AI ALIGNMENT', '#9F1239', '#FEF08A', 10);
      break;
    }
    case 880: {
      // Mega-Cities, Density & 15-Minute Urban Design — Leafy walkable eco-metropolis with rooftop gardens
      drawRoundedBox(ctx, 46, 94, 52, 124, 12, '#FEFCE8', OUTLINE, 4);
      drawRoundedBox(ctx, 102, 68, 52, 150, 12, '#ECFDF5', OUTLINE, 4);
      drawRoundedBox(ctx, 158, 104, 52, 114, 12, '#F0F9FF', OUTLINE, 4);
      // Rooftop gardens
      drawRoundedBox(ctx, 44, 84, 56, 14, 7, '#22C55E', OUTLINE, 3);
      drawRoundedBox(ctx, 100, 58, 56, 14, 7, '#10B981', OUTLINE, 3);
      drawRoundedBox(ctx, 156, 94, 56, 14, 7, '#22C55E', OUTLINE, 3);
      drawBadgeLabel(ctx, 128, 42, '15-MIN CITY', '#15803D', '#FFFFFF', 10);
      break;
    }
    case 885: {
      // Superconductors & Zero-Loss Power-Grid Dream — Frost-cyan Meissner levitation track lab
      drawBaseCottage(ctx, space, 'curved');
      drawRoundedBox(ctx, 56, 148, 144, 14, 6, '#0284C7', OUTLINE, 3);
      drawRoundedBox(ctx, 88, 124, 80, 18, 9, '#BAE6FD', '#38BDF8', 3.5);
      drawBadgeLabel(ctx, 128, 64, '0 Ω MAGLEV', '#0369A1', '#FEF08A', 10);
      break;
    }
    case 887: {
      // Origami Engineering & Space-Telescope Unfolding — Gold Miura-ori hexagonal mirror studio
      drawBaseCottage(ctx, space, 'dome');
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i;
        drawRoundedBox(ctx, 128 + Math.cos(a) * 26 - 9, 116 + Math.sin(a) * 20 - 8, 18, 16, 4, '#FACC15', OUTLINE, 2.5);
      }
      drawCircle(ctx, 128, 116, 9, '#38BDF8', OUTLINE, 2.5);
      drawBadgeLabel(ctx, 128, 48, 'MIURA-ORI', '#475569', '#FEF08A', 10);
      break;
    }
    case 892: {
      // Civilizational Resilience & Backup Seed-Vault Network — Iconic Arctic Svalbard cliff portal
      ctx.beginPath();
      ctx.moveTo(32, 218);
      ctx.lineTo(128, 56);
      ctx.lineTo(224, 218);
      ctx.closePath();
      ctx.fillStyle = '#E0F2FE';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundedBox(ctx, 96, 112, 64, 106, 10, '#334155', OUTLINE, 4);
      drawRoundedBox(ctx, 108, 124, 40, 26, 5, '#38BDF8', '#FEF08A', 3);
      drawDoor(ctx, 112, 164, 32, 54, '#0EA5E9');
      drawBadgeLabel(ctx, 128, 48, 'SEED VAULT', '#0369A1', '#FFFFFF', 10);
      break;
    }
    case 895: {
      // Exponential Thinking & Lily-Pond Surprise Lab — Emerald lily-pond dome with 2^n badge
      drawBaseCottage(ctx, space, 'curved');
      drawRoundedBox(ctx, 56, 134, 144, 36, 18, '#0EA5E9', OUTLINE, 3.5);
      drawCircle(ctx, 88, 152, 11, '#22C55E', OUTLINE, 2.5);
      drawCircle(ctx, 122, 150, 13, '#10B981', OUTLINE, 2.5);
      drawCircle(ctx, 158, 152, 12, '#34D399', OUTLINE, 2.5);
      drawBadgeLabel(ctx, 128, 64, '2ⁿ DOUBLING', '#047857', '#FEF08A', 10);
      break;
    }
    case 898: {
      // Global Energy Transition 2050 Simulator — Radiant continental clean-grid control hub
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 60, 122, 136, 44, 10, '#0F172A', '#FACC15', 3.5);
      drawCircle(ctx, 86, 144, 9, '#FACC15', OUTLINE, 2);
      drawCircle(ctx, 128, 144, 9, '#22D3EE', OUTLINE, 2);
      drawCircle(ctx, 170, 144, 9, '#10B981', OUTLINE, 2);
      drawBadgeLabel(ctx, 128, 66, '2050 GRID', '#0E7490', '#FEF08A', 10);
      break;
    }
    case 900: {
      // Kurzgesagt Grand Cosmos-to-Civilization Capstone — Flagship four-panel Type-I Solarpunk Citadel
      drawRoundedBox(ctx, 44, 34, 168, 186, 18, '#FEFCE8', '#6D28D9', 4.5);
      drawRoundedBox(ctx, 36, 26, 184, 26, 10, '#EAB308', OUTLINE, 4);
      const r18CapCols = ['#10B981', '#8B5CF6', '#06B6D4', '#F59E0B'];
      r18CapCols.forEach((col, i) => {
        drawRoundedBox(ctx, 56 + i * 37, 68, 32, 48, 7, col, OUTLINE, 2.5);
      });
      drawWindow(ctx, 64, 126, 128, 28, '#BAE6FD');
      drawDoor(ctx, 110, 164, 36, 56, '#8B5CF6');
      drawBadgeLabel(ctx, 128, 20, '900 TYPE-I HQ', '#6D28D9', '#FEF08A', 10);
      break;
    }
    case 901: {
      // Abacus-to-Babbage Mechanical Adder — Brass clockwork gears & abacus facade
      drawBaseCottage(ctx, space, 'gabled');
      drawCircle(ctx, 84, 146, 20, '#F59E0B', OUTLINE, 3.5);
      drawCircle(ctx, 84, 146, 7, '#FFFBEB', OUTLINE, 2.5);
      drawCircle(ctx, 172, 146, 18, '#D97706', OUTLINE, 3.5);
      drawCircle(ctx, 172, 146, 6, '#FEF3C7', OUTLINE, 2.5);
      drawBadgeLabel(ctx, 128, 66, 'BABBAGE 901', '#92400E', '#FEF08A', 10);
      break;
    }
    case 903: {
      // ALU Bit-Adder Forge — Dark-slate PCB with glowing carry-bit LEDs
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 60, 126, 136, 40, 10, '#0F172A', '#2DD4BF', 3.5);
      [82, 106, 130, 154, 174].forEach((cx, i) => {
        drawCircle(ctx, cx, 146, 7, i % 2 === 0 ? '#2DD4BF' : '#FACC15', OUTLINE, 2);
      });
      drawBadgeLabel(ctx, 128, 66, '8-BIT ALU', '#0D9488', '#FFFFFF', 11);
      break;
    }
    case 905: {
      // CPU Fetch-Decode-Execute Clockworks — Pulsing CPU clock tower
      drawBaseCottage(ctx, space, 'tower');
      drawCircle(ctx, 128, 114, 30, '#0F172A', '#F97316', 4);
      drawCircle(ctx, 128, 114, 20, '#FFF7ED', OUTLINE, 2.5);
      ctx.strokeStyle = '#EA580C';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(128, 114);
      ctx.lineTo(128, 98);
      ctx.moveTo(128, 114);
      ctx.lineTo(140, 118);
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 40, 'CPU CLOCK', '#9A3412', '#FEF08A', 10);
      break;
    }
    case 910: {
      // Packet-Switching Internet Router — Luminous mesh globe & satellite dish
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 128, 118, 28, '#0EA5E9', '#E0F2FE', 3.5);
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(106, 118);
      ctx.lineTo(150, 118);
      ctx.moveTo(128, 96);
      ctx.lineTo(128, 140);
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 48, 'TCP/IP DNS', '#0369A1', '#FFFFFF', 10);
      break;
    }
    case 913: {
      // Perceptron & Neural-Network Weight Tuner — Glowing pastel-cyber neural graph
      drawBaseCottage(ctx, space, 'curved');
      ctx.strokeStyle = '#EC4899';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(78, 134);
      ctx.lineTo(128, 148);
      ctx.moveTo(78, 162);
      ctx.lineTo(128, 148);
      ctx.moveTo(128, 148);
      ctx.lineTo(178, 148);
      ctx.stroke();
      drawCircle(ctx, 78, 134, 9, '#38BDF8', OUTLINE, 2.5);
      drawCircle(ctx, 78, 162, 9, '#38BDF8', OUTLINE, 2.5);
      drawCircle(ctx, 128, 148, 12, '#FACC15', OUTLINE, 2.5);
      drawCircle(ctx, 178, 148, 10, '#EC4899', OUTLINE, 2.5);
      drawBadgeLabel(ctx, 128, 64, 'NEURAL NET', '#9D174D', '#FFFFFF', 10);
      break;
    }
    case 917: {
      // Transformer Attention Web — Violet word-constellation hall
      drawBaseCottage(ctx, space, 'dome');
      const pts: Array<[number, number]> = [
        [96, 116],
        [128, 98],
        [160, 116],
        [128, 136],
      ];
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 2.5;
      pts.forEach(([x1, y1], i) => {
        const [x2, y2] = pts[(i + 1) % pts.length];
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      });
      pts.forEach(([px, py]) => drawCircle(ctx, px, py, 7, '#A855F7', '#FFF', 2));
      drawBadgeLabel(ctx, 128, 48, 'ATTENTION', '#4C1D95', '#FEF08A', 10);
      break;
    }
    case 920: {
      // HCI & UX Affordance Studio — Friendly Norman-door facade
      drawBaseCottage(ctx, space, 'flat');
      drawWindow(ctx, 58, 134, 40, 34, '#FCE7F3');
      drawWindow(ctx, 158, 134, 40, 34, '#BAE6FD');
      drawBadgeLabel(ctx, 128, 156, 'PUSH?', '#BE185D', '#FEF08A', 10);
      drawBadgeLabel(ctx, 128, 66, 'UX STUDIO', '#9D174D', '#FFFFFF', 11);
      break;
    }
    case 923: {
      // Bernoulli Aerofoil Wind Tunnel — Glass cobalt tunnel with laminar cyan streaks
      drawBaseCottage(ctx, space, 'curved');
      drawRoundedBox(ctx, 56, 128, 144, 38, 16, '#0F172A', '#38BDF8', 3.5);
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(66, 140);
      ctx.quadraticCurveTo(128, 126, 190, 142);
      ctx.moveTo(66, 154);
      ctx.quadraticCurveTo(128, 160, 190, 154);
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 64, 'WIND TUNNEL', '#0369A1', '#FFFFFF', 10);
      break;
    }
    case 928: {
      // Three-Phase AC Transformer Plaza — High-voltage coils & sine wave
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 64, 124, 34, 42, 6, '#F59E0B', OUTLINE, 3);
      drawRoundedBox(ctx, 158, 124, 34, 42, 6, '#F59E0B', OUTLINE, 3);
      drawBadgeLabel(ctx, 128, 66, '3-PHASE AC', '#854D0E', '#FEF08A', 10);
      break;
    }
    case 929: {
      // Semiconductor Photolithography Cleanroom Fab — Amber cleanroom + iridescent silicon wafer
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 128, 120, 26, '#0F172A', '#38BDF8', 4);
      drawCircle(ctx, 128, 120, 14, '#A855F7', '#FACC15', 2.5);
      drawBadgeLabel(ctx, 128, 48, 'EUV FAB', '#92400E', '#FEF08A', 11);
      break;
    }
    case 934: {
      // Aerospace Propulsion — De Laval rocket nozzle test stand
      drawBaseCottage(ctx, space, 'tower');
      ctx.beginPath();
      ctx.moveTo(114, 88);
      ctx.lineTo(142, 88);
      ctx.lineTo(156, 138);
      ctx.lineTo(100, 138);
      ctx.closePath();
      ctx.fillStyle = '#334155';
      ctx.fill();
      ctx.stroke();
      drawCircle(ctx, 128, 150, 12, '#F97316', '#FEF08A', 3);
      drawBadgeLabel(ctx, 128, 40, 'MACH NOZZLE', '#9F1239', '#FEF08A', 10);
      break;
    }
    case 936: {
      // Robotics Inverse-Kinematics Arm Studio — Articulated servo studio
      drawBaseCottage(ctx, space, 'flat');
      ctx.strokeStyle = '#06B6D4';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(86, 166);
      ctx.lineTo(114, 134);
      ctx.lineTo(164, 142);
      ctx.stroke();
      drawCircle(ctx, 114, 134, 8, '#FACC15', OUTLINE, 2.5);
      drawCircle(ctx, 164, 142, 7, '#F43F5E', OUTLINE, 2.5);
      drawBadgeLabel(ctx, 128, 66, 'IK ROBOTICS', '#0E7490', '#FFFFFF', 10);
      break;
    }
    case 939: {
      // Fiber Optics Backbone — Dark glass prism with rainbow lasers
      drawBaseCottage(ctx, space, 'curved');
      drawRoundedBox(ctx, 56, 128, 144, 36, 12, '#0F172A', '#EC4899', 3.5);
      ['#EF4444', '#FACC15', '#10B981', '#38BDF8', '#A855F7'].forEach((col, i) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(64, 136 + i * 5);
        ctx.lineTo(192, 156 - i * 5);
        ctx.stroke();
      });
      drawBadgeLabel(ctx, 128, 64, 'FIBER OPTIC', '#9D174D', '#FFFFFF', 10);
      break;
    }
    case 941: {
      // Betz-Limit Wind-Turbine Studio — Coastal turbine tower
      drawBaseCottage(ctx, space, 'tower');
      drawWindow(ctx, 94, 96, 68, 30, '#BAE6FD');
      drawBadgeLabel(ctx, 128, 40, 'BETZ 59.3%', '#0369A1', '#FEF08A', 10);
      break;
    }
    case 945: {
      // PCB Trace Router — Emerald solder-mask with gold pads
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 58, 124, 140, 42, 8, '#065F46', '#FACC15', 3.5);
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(74, 145);
      ctx.lineTo(108, 145);
      ctx.lineTo(124, 134);
      ctx.lineTo(180, 134);
      ctx.stroke();
      drawCircle(ctx, 74, 145, 5, '#FEF08A', OUTLINE, 2);
      drawCircle(ctx, 180, 134, 5, '#FEF08A', OUTLINE, 2);
      drawBadgeLabel(ctx, 128, 66, 'PCB ROUTER', '#047857', '#FEF08A', 10);
      break;
    }
    case 946: {
      // Quadcopter Flight Arena — Sleek drone hangar
      drawBaseCottage(ctx, space, 'dome');
      drawRoundedBox(ctx, 96, 114, 64, 14, 6, '#0EA5E9', OUTLINE, 3);
      drawCircle(ctx, 92, 114, 11, '#BAE6FD', OUTLINE, 2.5);
      drawCircle(ctx, 164, 114, 11, '#BAE6FD', OUTLINE, 2.5);
      drawBadgeLabel(ctx, 128, 48, 'QUADROTOR', '#0369A1', '#FFFFFF', 10);
      break;
    }
    case 947: {
      // 3D Printing Slicer Lab — Translucent printer gantry
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 68, 122, 120, 46, 8, '#FFF7ED', '#F97316', 3.5);
      drawRoundedBox(ctx, 110, 146, 36, 18, 5, '#FACC15', OUTLINE, 2.5);
      drawBadgeLabel(ctx, 128, 66, '3D SLICER', '#C2410C', '#FFFFFF', 11);
      break;
    }
    case 949: {
      // Git Branch-Merge Coordinator — Neon commit graph facade
      drawBaseCottage(ctx, space, 'curved');
      drawRoundedBox(ctx, 58, 128, 140, 38, 10, '#1E1B4B', '#EC4899', 3);
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(74, 148);
      ctx.lineTo(182, 148);
      ctx.moveTo(104, 148);
      ctx.quadraticCurveTo(128, 130, 152, 148);
      ctx.stroke();
      [74, 104, 152, 182].forEach((cx) => drawCircle(ctx, cx, 148, 5.5, '#FACC15', OUTLINE, 2));
      drawCircle(ctx, 128, 136, 5.5, '#EC4899', OUTLINE, 2);
      drawBadgeLabel(ctx, 128, 64, 'GIT MERGE', '#9D174D', '#FFFFFF', 10);
      break;
    }
    case 950: {
      // CrashCourse CS, AI & Engineering Systems Capstone — Flagship 4-panel Command Center
      drawRoundedBox(ctx, 44, 34, 168, 186, 18, '#F0FDFA', '#0D9488', 4.5);
      drawRoundedBox(ctx, 36, 26, 184, 26, 10, '#0F172A', '#F59E0B', 4);
      const r19CapCols = ['#D97706', '#0EA5E9', '#EC4899', '#10B981'];
      r19CapCols.forEach((col, i) => {
        drawRoundedBox(ctx, 56 + i * 37, 68, 32, 48, 7, col, OUTLINE, 2.5);
      });
      drawWindow(ctx, 64, 126, 128, 28, '#CCFBF1');
      drawDoor(ctx, 110, 164, 36, 56, '#0D9488');
      drawBadgeLabel(ctx, 128, 20, '950 CAPSTONE', '#0D9488', '#FEF08A', 10);
      break;
    }
    case 951: {
      // Tissue Classification Microscope Lab — Stained-glass histology lenses
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 104, 122, 18, '#F43F5E', OUTLINE, 3.5);
      drawCircle(ctx, 152, 122, 18, '#A855F7', OUTLINE, 3.5);
      drawCircle(ctx, 104, 122, 7, '#FFE4E6', OUTLINE, 2);
      drawCircle(ctx, 152, 122, 7, '#F3E8FF', OUTLINE, 2);
      drawBadgeLabel(ctx, 128, 48, 'HISTOLOGY', '#9F1239', '#FEF08A', 10);
      break;
    }
    case 952: {
      // Action Potential & Sodium-Potassium Pump Wave — Oscilloscope spike facade
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 56, 124, 144, 42, 10, '#0F172A', '#F59E0B', 3.5);
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(66, 152);
      ctx.lineTo(96, 152);
      ctx.lineTo(116, 130);
      ctx.lineTo(132, 158);
      ctx.lineTo(150, 152);
      ctx.lineTo(190, 152);
      ctx.stroke();
      drawBadgeLabel(ctx, 128, 66, '+30mV AXON', '#B45309', '#FEF08A', 10);
      break;
    }
    case 954: {
      // Cranial Nerves & Brain-Lobe Mapping Console — Pastel cortex atlas
      drawBaseCottage(ctx, space, 'curved');
      drawCircle(ctx, 112, 144, 20, '#F472B6', OUTLINE, 3);
      drawCircle(ctx, 144, 144, 20, '#A855F7', OUTLINE, 3);
      drawCircle(ctx, 128, 132, 16, '#38BDF8', OUTLINE, 3);
      drawBadgeLabel(ctx, 128, 64, 'CORTEX LAB', '#581C87', '#FFFFFF', 10);
      break;
    }
    case 956: {
      // Inner-Ear Cochlea & Vestibular Balance Gyro — Golden spiral cochlea
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 128, 120, 26, '#F97316', OUTLINE, 3.5);
      drawCircle(ctx, 128, 120, 16, '#FACC15', OUTLINE, 3);
      drawCircle(ctx, 128, 120, 7, '#FFF7ED', OUTLINE, 2.5);
      drawBadgeLabel(ctx, 128, 48, 'COCHLEA', '#9A3412', '#FEF08A', 10);
      break;
    }
    case 958: {
      // Digestive Assembly Line & Enzyme pH Kitchen — Bubbling pH meter wall
      drawBaseCottage(ctx, space, 'flat');
      const phCols = ['#EF4444', '#F59E0B', '#22C55E', '#0EA5E9'];
      phCols.forEach((col, i) => {
        drawRoundedBox(ctx, 64 + i * 33, 126, 26, 40, 6, col, OUTLINE, 2.5);
      });
      drawBadgeLabel(ctx, 128, 66, 'ENZYME pH', '#065F46', '#FEF08A', 10);
      break;
    }
    case 960: {
      // Respiratory Hemoglobin & Bohr-Effect Oxygen Delivery — Crimson/Sky O2 lab
      drawBaseCottage(ctx, space, 'curved');
      drawCircle(ctx, 102, 144, 18, '#EF4444', OUTLINE, 3.5);
      drawCircle(ctx, 154, 144, 18, '#0EA5E9', OUTLINE, 3.5);
      drawBadgeLabel(ctx, 128, 64, 'O₂ BOHR LAB', '#991B1B', '#FFFFFF', 10);
      break;
    }
    case 963: {
      // Naked-Eye Astronomy & Celestial Sphere Navigator — Astrolabe observatory dome
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 128, 118, 28, '#1E1B4B', '#FACC15', 4);
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(128, 118, 26, 10, -0.4, 0, Math.PI * 2);
      ctx.stroke();
      drawCircle(ctx, 128, 118, 6, '#38BDF8', OUTLINE, 2);
      drawBadgeLabel(ctx, 128, 48, 'CELESTIAL', '#312E81', '#FEF08A', 10);
      break;
    }
    case 964: {
      // Moon Phases, Tidal Bulges & Eclipse Geometry — Eclipse umbra dome
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 128, 118, 24, '#0F172A', '#FACC15', 4);
      drawCircle(ctx, 136, 118, 20, '#312E81', '#312E81', 0);
      drawBadgeLabel(ctx, 128, 48, 'ECLIPSE 5°', '#1E1B4B', '#FEF08A', 10);
      break;
    }
    case 966: {
      // H-R Star-Life Classifier — Starfield scatter observatory
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 58, 124, 140, 42, 8, '#0F172A', '#6366F1', 3.5);
      const hrStars: Array<[number, number, string]> = [
        [76, 134, '#38BDF8'],
        [100, 142, '#F8FAFC'],
        [128, 148, '#FACC15'],
        [156, 156, '#F97316'],
        [174, 136, '#EF4444'],
      ];
      hrStars.forEach(([sx, sy, sc]) => drawCircle(ctx, sx, sy, 6, sc, OUTLINE, 1.5));
      drawBadgeLabel(ctx, 128, 66, 'H-R DIAGRAM', '#312E81', '#FEF08A', 10);
      break;
    }
    case 968: {
      // Nebulae, Star Nurseries & Protoplanetary Disks — Pastel nebula dome
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 128, 118, 26, '#4C1D95', '#EC4899', 3.5);
      drawCircle(ctx, 128, 118, 14, '#F472B6', '#FEF08A', 2.5);
      drawCircle(ctx, 128, 118, 6, '#FEF08A', OUTLINE, 1.5);
      drawBadgeLabel(ctx, 128, 48, 'STAR NURSERY', '#831843', '#FEF08A', 9);
      break;
    }
    case 970: {
      // Geologic Time & Stratigraphy Core-Sample Detective — Layered sandstone strata
      drawBaseCottage(ctx, space, 'flat');
      const strataCols = ['#92400E', '#D97706', '#F59E0B', '#FDE68A'];
      strataCols.forEach((col, i) => {
        drawRoundedBox(ctx, 56, 124 + i * 11, 144, 11, 3, col, OUTLINE, 2);
      });
      drawBadgeLabel(ctx, 128, 66, 'STRATIGRAPHY', '#78350F', '#FEF08A', 9);
      break;
    }
    case 971: {
      // Rock Cycle & Bowen's Reaction-Series Forge — Glowing magma crystal forge
      drawBaseCottage(ctx, space, 'tower');
      drawCircle(ctx, 128, 114, 24, '#7C2D12', '#F97316', 4);
      drawCircle(ctx, 128, 114, 12, '#FACC15', OUTLINE, 2.5);
      drawBadgeLabel(ctx, 128, 40, 'ROCK FORGE', '#9A3412', '#FEF08A', 10);
      break;
    }
    case 975: {
      // Glacier Mass-Balance & Moraine Sculptor — Icy-cyan alpine cutaway
      drawBaseCottage(ctx, space, 'gabled');
      drawRoundedBox(ctx, 64, 128, 128, 38, 10, '#E0F2FE', '#06B6D4', 3.5);
      drawBadgeLabel(ctx, 128, 66, 'GLACIER LAB', '#155E75', '#FFFFFF', 10);
      break;
    }
    case 979: {
      // Animal Sensory Superpowers Lab — Neon sonar/UV sensory dome
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 128, 118, 26, '#0F172A', '#22D3EE', 3.5);
      drawCircle(ctx, 128, 118, 16, '#0F172A', '#EC4899', 2.5);
      drawCircle(ctx, 128, 118, 7, '#FACC15', OUTLINE, 2);
      drawBadgeLabel(ctx, 128, 48, 'WILD SENSE', '#0E7490', '#FEF08A', 10);
      break;
    }
    case 986: {
      // Deep-Time Paleontology & Transitional Fossil Finder — Fossil excavation tent
      drawBaseCottage(ctx, space, 'gabled');
      drawRoundedBox(ctx, 64, 128, 128, 38, 8, '#FEF3C7', '#92400E', 3.5);
      drawCircle(ctx, 104, 147, 10, '#F59E0B', OUTLINE, 2.5);
      drawCircle(ctx, 152, 147, 10, '#D97706', OUTLINE, 2.5);
      drawBadgeLabel(ctx, 128, 66, 'TIKTAALIK', '#78350F', '#FEF08A', 10);
      break;
    }
    case 987: {
      // Scientific Thinking: Hypothesis vs. Falsifiability Forge — Glass inquiry hall
      drawBaseCottage(ctx, space, 'flat');
      drawWindow(ctx, 60, 128, 58, 36, '#D1FAE5');
      drawWindow(ctx, 138, 128, 58, 36, '#FFE4E6');
      drawBadgeLabel(ctx, 128, 66, 'FALSIFY LAB', '#0369A1', '#FFFFFF', 10);
      break;
    }
    case 995: {
      // Occam's Razor & Bayesian Evidence Updater — Probability slider studio
      drawBaseCottage(ctx, space, 'curved');
      drawRoundedBox(ctx, 58, 130, 140, 34, 10, '#EDE9FE', '#7C3AED', 3.5);
      drawCircle(ctx, 96, 147, 10, '#38BDF8', OUTLINE, 2.5);
      drawCircle(ctx, 160, 147, 10, '#F43F5E', OUTLINE, 2.5);
      drawBadgeLabel(ctx, 128, 64, 'BAYES P(H|E)', '#5B21B6', '#FEF08A', 9);
      break;
    }
    case 999: {
      // Cross-Disciplinary Field Expedition Simulator — 4-panel volcanic island camp
      drawBaseCottage(ctx, space, 'gabled');
      const expCols = ['#D97706', '#10B981', '#6366F1', '#0EA5E9'];
      expCols.forEach((col, i) => {
        drawRoundedBox(ctx, 60 + i * 35, 128, 30, 36, 6, col, OUTLINE, 2.5);
      });
      drawBadgeLabel(ctx, 128, 66, 'EXPEDITION', '#065F46', '#FEF08A', 10);
      break;
    }
    case 1000: {
      // CrashCourse STEM 1,000th-Game Milestone Capstone — Flagship Lunar Command Station!
      drawRoundedBox(ctx, 40, 30, 176, 190, 20, '#0F172A', '#F59E0B', 5);
      drawRoundedBox(ctx, 32, 22, 192, 28, 12, '#312E81', '#FACC15', 4.5);
      const r20CapCols = ['#F43F5E', '#6366F1', '#D97706', '#10B981'];
      r20CapCols.forEach((col, i) => {
        drawRoundedBox(ctx, 54 + i * 38, 66, 34, 50, 8, col, '#FEF08A', 2.5);
      });
      drawWindow(ctx, 62, 126, 132, 28, '#BAE6FD');
      drawDoor(ctx, 108, 164, 40, 56, '#F59E0B');
      drawBadgeLabel(ctx, 128, 16, '1000 LUNAR HQ', '#F59E0B', '#0F172A', 10);
      break;
    }
    case 1001: {
      // Classical & Operant Conditioning Trainer — Pastel psychology studio with brass Pavlov bell
      drawBaseCottage(ctx, space, 'gabled');
      drawRoundedBox(ctx, 64, 126, 128, 40, 10, '#CCFBF1', '#0F766E', 3.5);
      drawCircle(ctx, 128, 146, 14, '#F59E0B', OUTLINE, 3);
      drawCircle(ctx, 128, 160, 4.5, '#FEF08A', OUTLINE, 2);
      drawBadgeLabel(ctx, 128, 64, 'PAVLOV LAB', '#0F766E', '#FEF08A', 10);
      break;
    }
    case 1009: {
      // Gestalt Visual Perception & Grouping Studio — Swiss-modernist poster facade
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 58, 124, 140, 44, 8, '#FFFFFF', '#3730A3', 3.5);
      drawCircle(ctx, 94, 146, 12, '#2B2336', OUTLINE, 2);
      drawCircle(ctx, 162, 146, 12, '#2B2336', OUTLINE, 2);
      drawCircle(ctx, 128, 134, 10, '#F97316', OUTLINE, 2);
      drawBadgeLabel(ctx, 128, 66, 'GESTALT', '#3730A3', '#FEF08A', 10);
      break;
    }
    case 1014: {
      // Urbanization, Third Places & Community Vitality Builder — Cozy cafe & library awning
      drawBaseCottage(ctx, space, 'curved');
      const awningCols = ['#EC4899', '#FEF3C7', '#EC4899', '#FEF3C7', '#EC4899'];
      awningCols.forEach((col, i) => {
        drawRoundedBox(ctx, 56 + i * 28, 118, 28, 16, 4, col, OUTLINE, 2.5);
      });
      drawWindow(ctx, 64, 140, 44, 28, '#FEF08A');
      drawWindow(ctx, 148, 140, 44, 28, '#BAE6FD');
      drawBadgeLabel(ctx, 128, 64, '3RD PLACE', '#BE185D', '#FFFFFF', 10);
      break;
    }
    case 1018: {
      // Ship of Theseus & Personal Identity Lab — Nautical drydock with wooden planks
      drawBaseCottage(ctx, space, 'gabled');
      drawRoundedBox(ctx, 58, 134, 140, 32, 10, '#0284C7', OUTLINE, 3);
      drawRoundedBox(ctx, 72, 142, 34, 14, 3, '#D97706', OUTLINE, 2);
      drawRoundedBox(ctx, 111, 142, 34, 14, 3, '#F59E0B', OUTLINE, 2);
      drawRoundedBox(ctx, 150, 142, 34, 14, 3, '#FDE68A', OUTLINE, 2);
      drawBadgeLabel(ctx, 128, 64, 'THESEUS', '#0C4A6E', '#FEF08A', 10);
      break;
    }
    case 1020: {
      // Plato's Allegory of the Cave — Firelight-to-sunlight arch
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 128, 122, 26, '#1E293B', '#EA580C', 4);
      drawCircle(ctx, 128, 122, 12, '#FACC15', OUTLINE, 2);
      drawBadgeLabel(ctx, 128, 48, 'PLATO CAVE', '#7C2D12', '#FEF08A', 10);
      break;
    }
    case 1026: {
      // Phonetics & IPA Vocal-Tract Synthesizer — Acoustic wave studio
      drawBaseCottage(ctx, space, 'flat');
      drawRoundedBox(ctx, 58, 126, 140, 40, 8, '#1E1B4B', '#8B5CF6', 3.5);
      const bars = [14, 24, 18, 30, 22, 16];
      bars.forEach((bh, i) => {
        drawRoundedBox(ctx, 72 + i * 20, 162 - bh, 12, bh, 3, i % 2 === 0 ? '#38BDF8' : '#F472B6', OUTLINE, 1.5);
      });
      drawBadgeLabel(ctx, 128, 66, 'IPA SYNTH', '#5B21B6', '#FEF08A', 10);
      break;
    }
    case 1031: {
      // Writing Systems Atlas — Global script tiles (Burmese, Kana, Latin, Arabic)
      drawBaseCottage(ctx, space, 'curved');
      const scriptTiles: Array<[string, string]> = [
        ['က', '#F59E0B'],
        ['あ', '#EC4899'],
        ['A', '#0EA5E9'],
        ['ع', '#10B981'],
      ];
      scriptTiles.forEach(([glyph, col], i) => {
        drawRoundedBox(ctx, 56 + i * 37, 126, 33, 38, 6, col, OUTLINE, 2.5);
        ctx.font = 'bold 17px sans-serif';
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(glyph, 72 + i * 37, 146);
      });
      drawBadgeLabel(ctx, 128, 64, 'SCRIPTS', '#3730A3', '#FEF08A', 10);
      break;
    }
    case 1033: {
      // Media Literacy: Decoding Persuasion & Ownership Trails — Glass newsroom
      drawBaseCottage(ctx, space, 'flat');
      drawWindow(ctx, 56, 124, 144, 42, '#BAE6FD');
      drawCircle(ctx, 128, 145, 14, '#FFFFFF', '#0369A1', 3.5);
      drawBadgeLabel(ctx, 128, 66, 'NEWS AUDIT', '#0369A1', '#FEF08A', 10);
      break;
    }
    case 1042: {
      // Sleep, Dreams & Circadian Psychology Lab — Starry REM/NREM observatory
      drawBaseCottage(ctx, space, 'dome');
      drawCircle(ctx, 128, 118, 26, '#1E1B4B', '#818CF8', 3.5);
      drawCircle(ctx, 124, 116, 11, '#FEF08A', OUTLINE, 2);
      drawCircle(ctx, 130, 114, 9, '#1E1B4B', '#1E1B4B', 0);
      drawBadgeLabel(ctx, 128, 48, 'SLEEP LAB', '#312E81', '#FEF08A', 10);
      break;
    }
    case 1050: {
      // CrashCourse Mind, Society & Media Synthesis Capstone — Flagship 4-desk Civic-Truth HQ!
      drawRoundedBox(ctx, 40, 30, 176, 190, 20, '#1E1B4B', '#F43F5E', 5);
      drawRoundedBox(ctx, 32, 22, 192, 28, 12, '#0F766E', '#FEF08A', 4.5);
      const r21CapCols = ['#14B8A6', '#D97706', '#8B5CF6', '#0EA5E9'];
      r21CapCols.forEach((col, i) => {
        drawRoundedBox(ctx, 54 + i * 38, 66, 34, 50, 8, col, '#FEF08A', 2.5);
      });
      drawWindow(ctx, 62, 126, 132, 28, '#FEF3C7');
      drawDoor(ctx, 108, 164, 40, 56, '#F43F5E');
      drawBadgeLabel(ctx, 128, 16, 'CIVIC TRUTH HQ', '#F43F5E', '#FEF08A', 9);
      break;
    }
    default: {
      // Distinct archetype variation for remaining spaces
      const styles: Array<'gabled' | 'curved' | 'flat' | 'dome' | 'tower'> = [
        'gabled',
        'curved',
        'flat',
        'dome',
        'tower',
      ];
      const roof = styles[space.id % styles.length];
      drawBaseCottage(ctx, space, roof);
      if (roof !== 'dome') {
        drawWindow(ctx, 60, 136, 40, 32, '#BAE6FD');
        drawWindow(ctx, 156, 136, 40, 32, '#FEF08A');
      }
      // Roof emblem medallion with space sticker emoji
      drawCircle(ctx, 128, 68, 22, '#FFFFFF', OUTLINE, 4);
      ctx.font = '22px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(space.stickerEmoji, 128, 70);
      break;
    }
  }
}

export function ensureBuildingTexture(scene: Phaser.Scene, space: SpaceDef): string {
  const key = `building_${space.id}`;
  if (scene.textures.exists(key)) return key;

  const canvasTex = scene.textures.createCanvas(key, 256, 256);
  if (!canvasTex) return key;
  const ctx = canvasTex.getContext();
  ctx.clearRect(0, 0, 256, 256);
  drawSpecificBuilding(ctx, space);
  canvasTex.refresh();
  return key;
}
