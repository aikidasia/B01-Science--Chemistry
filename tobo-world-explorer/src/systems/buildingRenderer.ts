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
    default: {
      // Distinct archetype variation for remaining spaces (20, 21, 24, 25, 26, 30-34, 36, 39, 40, 43-47)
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
