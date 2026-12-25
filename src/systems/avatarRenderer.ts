import type Phaser from 'phaser';
import type { AccessoryKind, AvatarConfig } from '../types';
import { ALL_RARE_HATS } from '../data/regions';

const OUTLINE = '#2B2336';

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  lineWidth = 5
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (lineWidth > 0) {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function drawCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  fill: string,
  lineWidth = 4.5
): void {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (lineWidth > 0) {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function drawRoleHat(ctx: CanvasRenderingContext2D, accessory: AccessoryKind): void {
  switch (accessory) {
    case 'nightingale_rose_scroll': {
      // Victorian brass-trimmed railway engineer cap + Nightingale rose-chart scroll
      drawRoundRect(ctx, 74, 40, 108, 28, 12, '#78350F', 4);
      drawRoundRect(ctx, 84, 50, 88, 10, 5, '#FACC15', 2.5);
      drawCircle(ctx, 128, 42, 7.5, '#FEF3C7', 2.5);
      // Nightingale polar-area rose scroll at right
      drawRoundRect(ctx, 178, 94, 30, 34, 5, '#FFFBEB', 3.5);
      drawCircle(ctx, 193, 111, 10, '#F59E0B', 2);
      ctx.fillStyle = '#0E7490';
      ctx.beginPath();
      ctx.moveTo(193, 111);
      ctx.arc(193, 111, 10, -Math.PI / 2, 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#BE123C';
      ctx.beginPath();
      ctx.moveTo(193, 111);
      ctx.arc(193, 111, 7, 0.3, 2.2);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'trench_rail_lantern': {
      // Steel-slate blueprint campaign cap + narrow-gauge trench rail signal lantern
      drawRoundRect(ctx, 74, 42, 108, 26, 12, '#475569', 4);
      drawRoundRect(ctx, 86, 50, 84, 10, 5, '#CBD5E1', 2.5);
      drawCircle(ctx, 128, 42, 7, '#38BDF8', 2.5);
      // Brass rail signal lantern at right
      drawRoundRect(ctx, 181, 96, 24, 30, 6, '#334155', 3.5);
      drawCircle(ctx, 193, 111, 8, '#FACC15', 2);
      drawRoundRect(ctx, 185, 90, 16, 6, 3, '#D97706', 2);
      break;
    }
    case 'dowding_radar_rod': {
      // Radar-emerald phosphor filter-room visor + Dowding plotting rod & rotor
      drawRoundRect(ctx, 74, 42, 108, 26, 12, '#047857', 4);
      drawRoundRect(ctx, 86, 50, 84, 10, 5, '#34D399', 2.5);
      drawCircle(ctx, 128, 42, 7, '#A7F3D0', 2.5);
      // Phosphor radar scope & plotting rod at right
      drawCircle(ctx, 193, 111, 14, '#064E3B', 3.5);
      drawCircle(ctx, 193, 111, 9, '#047857', 1.5);
      ctx.strokeStyle = '#34D399';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(193, 111);
      ctx.lineTo(203, 103);
      ctx.stroke();
      drawCircle(ctx, 199, 107, 2.5, '#A7F3D0', 0);
      break;
    }
    case 'liberty_welding_visor': {
      // Atlantic navy shipyard welding visor + modular Liberty hull blueprint
      drawRoundRect(ctx, 72, 40, 112, 28, 12, '#1E40AF', 4);
      drawRoundRect(ctx, 86, 48, 84, 14, 5, '#0F172A', 2.5);
      drawRoundRect(ctx, 94, 52, 68, 6, 3, '#38BDF8', 0);
      // Modular hull wrench/caliper at right
      drawRoundRect(ctx, 179, 94, 28, 34, 5, '#DBEAFE', 3.5);
      drawRoundRect(ctx, 184, 102, 18, 7, 2, '#1E40AF', 1.5);
      drawRoundRect(ctx, 184, 113, 18, 7, 2, '#0284C7', 1.5);
      break;
    }
    case 'dday_barometer': {
      // Allied oceanic naval cap + D-Day synoptic barometer
      drawRoundRect(ctx, 72, 40, 112, 28, 12, '#0E7490', 4);
      drawRoundRect(ctx, 84, 50, 88, 10, 5, '#FACC15', 2.5);
      drawCircle(ctx, 128, 42, 7, '#CFFAFE', 2.5);
      // Brass synoptic barometer at right
      drawCircle(ctx, 193, 112, 14, '#D97706', 3.5);
      drawCircle(ctx, 193, 112, 10, '#ECFEFF', 2);
      ctx.strokeStyle = '#0E7490';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(193, 112);
      ctx.lineTo(199, 105);
      ctx.stroke();
      break;
    }
    case 'berlin_radar_wand': {
      // Marshall-mint air-traffic headset + Berlin Airlift radar wand
      drawRoundRect(ctx, 74, 42, 108, 24, 11, '#0D9488', 4);
      drawCircle(ctx, 74, 62, 10, '#115E59', 3);
      drawCircle(ctx, 182, 62, 10, '#115E59', 3);
      drawCircle(ctx, 128, 43, 6.5, '#5EEAD4', 2);
      // Glowing air-traffic marshaling wand at right
      drawRoundRect(ctx, 189, 112, 8, 16, 3, '#334155', 2.5);
      drawRoundRect(ctx, 187, 90, 12, 24, 5, '#22D3EE', 3);
      break;
    }
    case 'saturn_v_checklist': {
      // Apollo-white mission-control headset cap + Saturn V launch checklist
      drawRoundRect(ctx, 74, 40, 108, 28, 12, '#F8FAFC', 4);
      drawRoundRect(ctx, 86, 50, 84, 10, 5, '#0284C7', 2.5);
      drawCircle(ctx, 128, 42, 7, '#38BDF8', 2);
      // Saturn V mission checklist clipboard at right
      drawRoundRect(ctx, 178, 94, 30, 34, 5, '#F8FAFC', 3.5);
      drawRoundRect(ctx, 186, 90, 14, 7, 3, '#0284C7', 2);
      drawRoundRect(ctx, 183, 103, 20, 4, 2, '#0284C7', 0);
      drawRoundRect(ctx, 183, 111, 16, 4, 2, '#10B981', 0);
      drawRoundRect(ctx, 183, 119, 18, 4, 2, '#F59E0B', 0);
      break;
    }
    case 'capstone_astrolabe': {
      // 5,000-Year Grand Historian golden-trimmed observatory crown + golden astrolabe
      drawRoundRect(ctx, 72, 40, 112, 28, 13, '#D97706', 4);
      drawRoundRect(ctx, 84, 50, 88, 10, 5, '#FDE047', 2.5);
      drawCircle(ctx, 128, 41, 8, '#38BDF8', 2.5);
      // Golden 5,000-Year Capstone astrolabe at right
      drawCircle(ctx, 193, 111, 15, '#F59E0B', 3.5);
      drawCircle(ctx, 193, 111, 10, '#FEF3C7', 2);
      drawCircle(ctx, 193, 111, 4, '#0284C7', 2);
      drawCircle(ctx, 193, 94, 4, '#FDE047', 2);
      break;
    }
    case 'ottoman_sextant': {
      // Ottoman tulip-crimson & Isfahan turquoise diplomat cap + brass sextant
      drawRoundRect(ctx, 74, 40, 108, 30, 14, '#BE123C', 4);
      drawRoundRect(ctx, 84, 50, 88, 12, 6, '#0E7490', 2.5);
      drawCircle(ctx, 128, 42, 7.5, '#FACC15', 2.5);
      // Brass sextant arc at right
      ctx.fillStyle = '#F59E0B';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(193, 94);
      ctx.lineTo(177, 124);
      ctx.quadraticCurveTo(193, 132, 209, 124);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawCircle(ctx, 193, 110, 5, '#FEF3C7', 2);
      break;
    }
    case 'starfort_compass': {
      // VOC maritime-teal navigator tricorn + star-fort drafting compass
      drawRoundRect(ctx, 72, 42, 112, 26, 12, '#0E7490', 4);
      drawRoundRect(ctx, 86, 50, 84, 10, 5, '#FACC15', 2.5);
      drawCircle(ctx, 128, 43, 7, '#CFFAFE', 2.5);
      // Brass star-fort drafting dividers at right
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(193, 94);
      ctx.lineTo(181, 128);
      ctx.moveTo(193, 94);
      ctx.lineTo(205, 128);
      ctx.stroke();
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(193, 94);
      ctx.lineTo(181, 128);
      ctx.moveTo(193, 94);
      ctx.lineTo(205, 128);
      ctx.stroke();
      drawCircle(ctx, 193, 95, 5.5, '#F59E0B', 2.5);
      break;
    }
    case 'joseon_tidal_chart': {
      // Sengoku lacquer-vermilion headband + Joseon tidal chart scroll
      drawRoundRect(ctx, 76, 44, 104, 24, 10, '#C2410C', 4);
      drawRoundRect(ctx, 86, 51, 84, 10, 5, '#FACC15', 2.5);
      drawCircle(ctx, 128, 44, 7, '#0F766E', 2.5);
      // Joseon tidal chart scroll at right
      drawRoundRect(ctx, 179, 94, 28, 34, 5, '#F0FDFA', 3.5);
      drawRoundRect(ctx, 176, 91, 34, 6, 3, '#7C2D12', 2);
      drawRoundRect(ctx, 176, 124, 34, 6, 3, '#7C2D12', 2);
      ctx.strokeStyle = '#0F766E';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(183, 106);
      ctx.quadraticCurveTo(193, 100, 203, 106);
      ctx.moveTo(183, 115);
      ctx.quadraticCurveTo(193, 121, 203, 115);
      ctx.stroke();
      break;
    }
    case 'vauban_chain': {
      // Royal blueprint-indigo engineer beret + Vauban surveying compass & chain
      drawRoundRect(ctx, 74, 42, 108, 26, 12, '#1D4ED8', 4);
      drawRoundRect(ctx, 86, 50, 84, 10, 5, '#DBEAFE', 2.5);
      drawCircle(ctx, 128, 42, 7, '#F59E0B', 2.5);
      // Vauban parallel-trench blueprint board at right
      drawRoundRect(ctx, 179, 94, 28, 34, 5, '#1E40AF', 3.5);
      ctx.strokeStyle = '#DBEAFE';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(184, 102);
      ctx.lineTo(202, 102);
      ctx.moveTo(184, 110);
      ctx.lineTo(198, 114);
      ctx.lineTo(186, 120);
      ctx.lineTo(202, 122);
      ctx.stroke();
      break;
    }
    case 'grand_canal_seal': {
      // Imperial amber-jade canal cap + grain-tribute jade seal
      drawRoundRect(ctx, 74, 40, 108, 28, 12, '#B45309', 4);
      drawRoundRect(ctx, 86, 50, 84, 12, 5, '#10B981', 2.5);
      drawCircle(ctx, 128, 42, 7, '#FACC15', 2.5);
      // Jade seal & grain scroll at right
      drawRoundRect(ctx, 181, 96, 24, 30, 6, '#10B981', 3.5);
      drawRoundRect(ctx, 186, 102, 14, 14, 3, '#FEF3C7', 2);
      drawCircle(ctx, 193, 93, 5, '#FACC15', 2);
      break;
    }
    case 'harrison_chronometer': {
      // Admiralty brass-trimmed tricorn + Harrison marine chronometer
      drawRoundRect(ctx, 72, 40, 112, 28, 12, '#1E3A8A', 4);
      drawRoundRect(ctx, 84, 50, 88, 10, 5, '#FACC15', 2.5);
      drawCircle(ctx, 128, 42, 7, '#FEF9C3', 2.5);
      // Brass Harrison marine chronometer at right
      drawCircle(ctx, 193, 112, 15, '#F59E0B', 3.5);
      drawCircle(ctx, 193, 112, 11, '#FEF9C3', 2);
      ctx.strokeStyle = '#1E3A8A';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(193, 112);
      ctx.lineTo(193, 104);
      ctx.moveTo(193, 112);
      ctx.lineTo(200, 114);
      ctx.stroke();
      drawCircle(ctx, 193, 95, 4, '#FACC15', 2);
      break;
    }
    case 'minard_scroll': {
      // Napoleonic Prussian-blue bicorn + Minard flow-chart scroll
      drawRoundRect(ctx, 70, 40, 116, 28, 14, '#1E3A8A', 4.5);
      drawRoundRect(ctx, 84, 50, 88, 10, 5, '#FACC15', 2.5);
      drawCircle(ctx, 128, 43, 7, '#DC2626', 2);
      // Minard tan-and-black flow-chart scroll at right
      drawRoundRect(ctx, 178, 94, 30, 34, 5, '#FEF3C7', 3.5);
      drawRoundRect(ctx, 182, 100, 22, 8, 2, '#D97706', 1.5);
      drawRoundRect(ctx, 184, 112, 18, 5, 2, '#1E293B', 1.5);
      drawRoundRect(ctx, 182, 120, 22, 3, 1, '#0284C7', 0);
      break;
    }
    case 'chappe_paddle': {
      // Diplomatic brass-plum cap + Chappe optical semaphore signal paddle
      drawRoundRect(ctx, 74, 40, 108, 30, 14, '#7C2D12', 4.5);
      drawRoundRect(ctx, 86, 50, 84, 12, 6, '#FACC15', 2.5);
      drawCircle(ctx, 128, 42, 7.5, '#0E7490', 2.5);
      // Chappe semaphore signal paddle at right
      drawRoundRect(ctx, 190, 92, 6, 40, 2, '#78350F', 2);
      drawRoundRect(ctx, 178, 96, 30, 7, 3, '#1E293B', 2);
      drawRoundRect(ctx, 177, 88, 6, 14, 2, '#FACC15', 2);
      drawRoundRect(ctx, 203, 98, 6, 14, 2, '#FACC15', 2);
      break;
    }
    case 'mongol_paiza': {
      // Fur-trimmed steppe riding cap + golden Mongol paiza passport tablet
      drawRoundRect(ctx, 74, 40, 108, 28, 12, '#4D7C0F', 4);
      drawRoundRect(ctx, 78, 56, 100, 12, 6, '#FEF3C7', 3);
      drawCircle(ctx, 128, 42, 7.5, '#FACC15', 2.5);
      // Golden Mongol paiza passport tablet at right
      drawRoundRect(ctx, 181, 92, 24, 38, 10, '#FACC15', 3.5);
      drawCircle(ctx, 193, 98, 4, '#78350F', 1.5);
      drawRoundRect(ctx, 187, 106, 12, 4, 2, '#92400E', 1);
      drawRoundRect(ctx, 187, 114, 12, 4, 2, '#92400E', 1);
      drawRoundRect(ctx, 187, 122, 12, 4, 2, '#92400E', 1);
      break;
    }
    case 'baghdad_astrolabe': {
      // Baghdad turquoise-and-gold scholarly wrap + brass astrolabe & Angkor hydraulic gauge
      drawRoundRect(ctx, 74, 40, 108, 30, 14, '#0F766E', 4);
      drawRoundRect(ctx, 84, 50, 88, 12, 6, '#F59E0B', 2.5);
      drawCircle(ctx, 128, 44, 7, '#CCFBF1', 2.5);
      // Brass astrolabe disc at right
      drawCircle(ctx, 193, 112, 15, '#F59E0B', 3.5);
      drawCircle(ctx, 193, 112, 9, '#0F766E', 2);
      drawCircle(ctx, 193, 95, 4.5, '#FACC15', 2);
      ctx.strokeStyle = '#FEF3C7';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(183, 104);
      ctx.lineTo(203, 120);
      ctx.stroke();
      break;
    }
    case 'typhoon_barometer': {
      // Cedar-and-indigo coastal commander band + brass typhoon barometer
      drawRoundRect(ctx, 76, 44, 104, 24, 10, '#3730A3', 4);
      drawRoundRect(ctx, 86, 51, 84, 10, 5, '#38BDF8', 2.5);
      drawCircle(ctx, 128, 45, 7, '#F59E0B', 2.5);
      // Brass nautical barometer dial at right
      drawCircle(ctx, 193, 112, 14, '#FEF3C7', 3.5);
      drawCircle(ctx, 193, 112, 4, '#3730A3', 1.5);
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(193, 112);
      ctx.lineTo(202, 103);
      ctx.stroke();
      break;
    }
    case 'heraldic_pennant': {
      // Heraldic crimson-gold campaign beret + mini courier banner
      drawRoundRect(ctx, 74, 42, 108, 26, 12, '#B91C1C', 4);
      drawRoundRect(ctx, 86, 50, 84, 10, 5, '#FACC15', 2.5);
      drawCircle(ctx, 128, 42, 6.5, '#FEF3C7', 2);
      // Heraldic pennant banner at right
      drawRoundRect(ctx, 182, 90, 5, 44, 2, '#78350F', 2);
      ctx.fillStyle = '#B91C1C';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(187, 92);
      ctx.lineTo(212, 102);
      ctx.lineTo(187, 112);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawCircle(ctx, 195, 102, 3.5, '#FACC15', 1);
      break;
    }
    case 'ming_compass': {
      // Samarkand cobalt-tile & Ming vermilion-gold envoy cap + Zheng He magnetic compass
      drawRoundRect(ctx, 74, 40, 108, 28, 12, '#1D4ED8', 4);
      drawRoundRect(ctx, 86, 50, 84, 12, 5, '#DC2626', 2.5);
      drawCircle(ctx, 128, 42, 7, '#FACC15', 2.5);
      // Zheng He magnetic compass at right
      drawRoundRect(ctx, 179, 98, 28, 28, 6, '#DC2626', 3.5);
      drawCircle(ctx, 193, 112, 10, '#FEF3C7', 2.5);
      ctx.strokeStyle = '#1D4ED8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(193, 104);
      ctx.lineTo(193, 120);
      ctx.stroke();
      drawCircle(ctx, 193, 112, 3.5, '#FACC15', 1.5);
      break;
    }
    case 'timbuktu_manuscript': {
      // Saharan ochre-and-indigo scholarly wrap + Timbuktu leather-bound manuscript
      drawRoundRect(ctx, 74, 40, 108, 30, 14, '#B45309', 4);
      drawRoundRect(ctx, 84, 50, 88, 12, 6, '#FACC15', 2.5);
      drawCircle(ctx, 128, 43, 7, '#0F766E', 2.5);
      // Leather-bound Timbuktu manuscript at right
      drawRoundRect(ctx, 179, 94, 28, 34, 5, '#78350F', 3.5);
      drawRoundRect(ctx, 185, 98, 18, 26, 3, '#FEF3C7', 2);
      drawRoundRect(ctx, 188, 104, 12, 3, 1, '#B45309', 0);
      drawRoundRect(ctx, 188, 111, 12, 3, 1, '#0F766E', 0);
      drawRoundRect(ctx, 188, 118, 9, 3, 1, '#B45309', 0);
      break;
    }
    case 'inca_quipu': {
      // Andean woven-terracotta band + Inca knotted quipu cord
      drawRoundRect(ctx, 76, 44, 104, 24, 10, '#C2410C', 4);
      drawRoundRect(ctx, 84, 51, 88, 10, 5, '#FACC15', 2.5);
      drawCircle(ctx, 128, 44, 7, '#10B981', 2.5);
      // Inca knotted quipu cord at right
      drawRoundRect(ctx, 178, 94, 30, 6, 3, '#D97706', 2);
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(184, 100);
      ctx.lineTo(184, 128);
      ctx.moveTo(193, 100);
      ctx.lineTo(193, 130);
      ctx.moveTo(202, 100);
      ctx.lineTo(202, 124);
      ctx.stroke();
      drawCircle(ctx, 184, 112, 4, '#DC2626', 1.5);
      drawCircle(ctx, 193, 120, 4, '#0D9488', 1.5);
      drawCircle(ctx, 202, 110, 4, '#FACC15', 1.5);
      break;
    }
    case 'magna_carta_scroll': {
      // Venetian crimson-gold magistrate cap + Magna Carta wax-sealed parchment scroll
      drawRoundRect(ctx, 74, 40, 108, 30, 14, '#9A3412', 4.5);
      drawRoundRect(ctx, 86, 50, 84, 12, 6, '#FACC15', 2.5);
      drawCircle(ctx, 128, 42, 7.5, '#FEF3C7', 2.5);
      // Magna Carta parchment scroll with crimson wax seal at right
      drawRoundRect(ctx, 179, 92, 28, 38, 5, '#FEF3C7', 3.5);
      drawRoundRect(ctx, 176, 90, 34, 7, 3, '#78350F', 2);
      drawRoundRect(ctx, 176, 125, 34, 7, 3, '#78350F', 2);
      drawRoundRect(ctx, 184, 103, 18, 3, 1, '#9A3412', 0);
      drawRoundRect(ctx, 184, 109, 14, 3, 1, '#9A3412', 0);
      drawCircle(ctx, 198, 118, 6.5, '#DC2626', 2);
      break;
    }
    case 'cuneiform_tablet': {
      // Lapis-and-bronze royal scribe headband + cuneiform clay treaty tablet with wax seal
      drawRoundRect(ctx, 76, 44, 104, 24, 10, '#1D4ED8', 4);
      drawRoundRect(ctx, 84, 51, 88, 10, 5, '#F59E0B', 2.5);
      drawCircle(ctx, 128, 46, 7, '#C26D2D', 2.5);
      // Cuneiform clay peace-treaty tablet at right
      drawRoundRect(ctx, 179, 94, 28, 36, 5, '#D97706', 3.5);
      drawRoundRect(ctx, 184, 100, 18, 4, 2, '#78350F', 1);
      drawRoundRect(ctx, 184, 108, 18, 4, 2, '#78350F', 1);
      drawRoundRect(ctx, 184, 116, 12, 4, 2, '#78350F', 1);
      drawCircle(ctx, 200, 122, 6, '#B91C1C', 2);
      break;
    }
    case 'greek_dividers': {
      // Aegean cobalt-and-gold strategist fillet + bronze drafting dividers
      drawRoundRect(ctx, 76, 44, 104, 24, 10, '#1E40AF', 4);
      drawCircle(ctx, 104, 48, 6, '#FACC15', 2);
      drawCircle(ctx, 128, 45, 7, '#FACC15', 2);
      drawCircle(ctx, 152, 48, 6, '#FACC15', 2);
      // Greek bronze drafting dividers at right
      ctx.strokeStyle = '#B45309';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(194, 88);
      ctx.lineTo(182, 128);
      ctx.moveTo(194, 88);
      ctx.lineTo(206, 128);
      ctx.stroke();
      drawCircle(ctx, 194, 88, 6, '#FACC15', 2.5);
      break;
    }
    case 'roman_groma': {
      // Republican Roman crimson crest band + groma surveyor's cross
      drawRoundRect(ctx, 76, 44, 104, 24, 10, '#B91C1C', 4);
      drawRoundRect(ctx, 94, 34, 68, 14, 7, '#DC2626', 3.5);
      drawRoundRect(ctx, 88, 52, 80, 9, 4, '#F59E0B', 2);
      // Roman groma surveyor's cross at right
      drawRoundRect(ctx, 192, 92, 5, 40, 2, '#92400E', 2);
      drawRoundRect(ctx, 178, 94, 33, 5, 2, '#D97706', 2);
      drawCircle(ctx, 180, 108, 3.5, '#FACC15', 1.5);
      drawCircle(ctx, 209, 108, 3.5, '#FACC15', 1.5);
      break;
    }
    case 'aqueduct_scroll': {
      // Imperial limestone-and-gold headband + Ostia grain-fleet & aqueduct blueprint scroll
      drawRoundRect(ctx, 76, 44, 104, 24, 10, '#9A3412', 4);
      drawRoundRect(ctx, 86, 51, 84, 10, 5, '#FEF3C7', 2.5);
      drawCircle(ctx, 128, 45, 7, '#38BDF8', 2.5);
      // Rolled imperial parchment scroll at right
      drawRoundRect(ctx, 180, 94, 26, 36, 5, '#FEF3C7', 3.5);
      drawRoundRect(ctx, 177, 92, 32, 7, 3, '#B45309', 2);
      drawRoundRect(ctx, 177, 125, 32, 7, 3, '#B45309', 2);
      drawCircle(ctx, 193, 112, 6, '#0284C7', 2);
      break;
    }
    case 'silk_jade_seal': {
      // Silk Road jade-and-cinnabar envoy cap + carved jade imperial seal
      drawRoundRect(ctx, 76, 42, 104, 28, 12, '#047857', 4);
      drawRoundRect(ctx, 90, 50, 76, 12, 5, '#D97706', 2.5);
      drawCircle(ctx, 128, 42, 7, '#B91C1C', 2.5);
      // Carved jade seal at right
      drawRoundRect(ctx, 180, 98, 28, 28, 5, '#10B981', 3.5);
      drawRoundRect(ctx, 187, 90, 14, 10, 4, '#047857', 2.5);
      drawRoundRect(ctx, 186, 106, 16, 12, 2, '#B91C1C', 2);
      break;
    }
    case 'byzantine_siphon': {
      // Byzantine mosaic-gold & imperial-purple diadem + bronze Greek Fire siphon nozzle
      drawRoundRect(ctx, 76, 42, 104, 28, 12, '#7E22CE', 4);
      drawRoundRect(ctx, 84, 50, 88, 12, 5, '#F59E0B', 2.5);
      drawCircle(ctx, 128, 44, 7.5, '#FACC15', 2.5);
      // Bronze siphon & flame emblem at right
      drawRoundRect(ctx, 181, 104, 24, 12, 4, '#B45309', 3);
      drawCircle(ctx, 208, 110, 8, '#EA580C', 2.5);
      drawCircle(ctx, 208, 110, 4, '#FEF08A', 0);
      break;
    }
    case 'viking_sunstone': {
      // Timber-and-fjord-blue navigator band + Viking sunstone crystal & Domesday quill
      drawRoundRect(ctx, 76, 44, 104, 24, 10, '#334155', 4);
      drawRoundRect(ctx, 86, 51, 84, 10, 5, '#38BDF8', 2.5);
      drawCircle(ctx, 128, 45, 7, '#FACC15', 2.5);
      // Glowing calcite sunstone crystal + parchment ledger at right
      drawRoundRect(ctx, 179, 100, 26, 30, 4, '#FEF3C7', 3);
      drawCircle(ctx, 192, 92, 9, '#38BDF8', 2.5);
      drawCircle(ctx, 192, 92, 4, '#FEF08A', 0);
      break;
    }
    case 'hanseatic_manifest': {
      // Hanseatic alderman crimson-ochre cap + harbor trade manifest & brass compass
      drawRoundRect(ctx, 74, 40, 108, 30, 14, '#7C2D12', 4.5);
      drawRoundRect(ctx, 86, 50, 84, 12, 6, '#F59E0B', 2.5);
      drawCircle(ctx, 128, 42, 7, '#FEF3C7', 2.5);
      // Hanseatic harbor manifest clipboard at right
      drawRoundRect(ctx, 179, 94, 28, 36, 5, '#FEF3C7', 3.5);
      drawRoundRect(ctx, 186, 90, 14, 7, 3, '#B45309', 2);
      drawRoundRect(ctx, 184, 104, 18, 4, 2, '#7C2D12', 1);
      drawRoundRect(ctx, 184, 112, 18, 4, 2, '#0284C7', 1);
      drawCircle(ctx, 193, 122, 5, '#D97706', 1.5);
      break;
    }
    case 'pulsar_metronome': {
      // Blazing stellar-observatory crimson visor + glowing cyan millisecond-pulsar metronome
      drawRoundRect(ctx, 76, 42, 104, 30, 14, '#7F1D1D', 4.5);
      drawRoundRect(ctx, 88, 50, 80, 15, 7, '#22D3EE', 3);
      drawCircle(ctx, 128, 42, 6, '#FACC15', 2.5);
      // Glowing pulsar metronome at right
      drawRoundRect(ctx, 191, 108, 6, 26, 3, '#1E293B', 2.5);
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(176, 86);
      ctx.lineTo(212, 108);
      ctx.stroke();
      drawCircle(ctx, 194, 97, 10, '#06B6D4', 3);
      drawCircle(ctx, 194, 97, 4, '#FEF08A', 0);
      break;
    }
    case 'eht_radio_dish': {
      // M87* accretion-orange visor helm + miniature Event Horizon Telescope radio dish
      drawRoundRect(ctx, 76, 42, 104, 30, 14, '#1E1B4B', 4.5);
      drawRoundRect(ctx, 88, 50, 80, 15, 7, '#F97316', 3);
      drawCircle(ctx, 128, 42, 6, '#FEF08A', 2.5);
      // Miniature EHT VLBI radio dish at right
      drawRoundRect(ctx, 191, 108, 6, 26, 3, '#334155', 2.5);
      ctx.beginPath();
      ctx.arc(194, 98, 15, Math.PI * 0.85, Math.PI * 2.15);
      ctx.closePath();
      ctx.fillStyle = '#FFF7ED';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawCircle(ctx, 194, 91, 4.5, '#F97316', 2);
      break;
    }
    case 'laniakea_web_lens': {
      // Gravitational-lens glasses visor + Laniakea golden filament wand
      drawRoundRect(ctx, 76, 42, 104, 30, 14, '#1E293B', 4.5);
      drawCircle(ctx, 108, 57, 11, '#FDE047', 3);
      drawCircle(ctx, 148, 57, 11, '#38BDF8', 3);
      drawCircle(ctx, 108, 57, 4, '#0F172A', 1.5);
      drawCircle(ctx, 148, 57, 4, '#0F172A', 1.5);
      // Golden cosmic-web node wand at right
      drawRoundRect(ctx, 191, 108, 6, 26, 3, '#78350F', 2.5);
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(182, 88);
      ctx.lineTo(194, 97);
      ctx.lineTo(207, 89);
      ctx.moveTo(194, 97);
      ctx.lineTo(205, 108);
      ctx.stroke();
      drawCircle(ctx, 194, 97, 7, '#FACC15', 2.5);
      drawCircle(ctx, 182, 88, 3.5, '#FEF08A', 1.5);
      drawCircle(ctx, 207, 89, 3.5, '#38BDF8', 1.5);
      break;
    }
    case 'double_slit_laser': {
      // Quantum-violet visor + double-slit laser pointer & entangled twin-orb wand
      drawRoundRect(ctx, 76, 42, 104, 30, 14, '#4C1D95', 4.5);
      drawRoundRect(ctx, 88, 50, 80, 15, 7, '#A78BFA', 3);
      drawCircle(ctx, 128, 42, 6, '#34D399', 2.5);
      // Double-slit laser & twin entangled orbs at right
      drawRoundRect(ctx, 191, 108, 6, 26, 3, '#312E81', 2.5);
      drawCircle(ctx, 185, 95, 7.5, '#22D3EE', 2.5);
      drawCircle(ctx, 203, 95, 7.5, '#EC4899', 2.5);
      ctx.strokeStyle = '#34D399';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(192, 95);
      ctx.lineTo(196, 95);
      ctx.stroke();
      break;
    }
    case 'icecube_lantern': {
      // Deep-sapphire Antarctic visor + glowing blue IceCube Cherenkov neutrino lantern
      drawRoundRect(ctx, 76, 42, 104, 30, 14, '#075985', 4.5);
      drawRoundRect(ctx, 88, 50, 80, 15, 7, '#67E8F9', 3);
      drawCircle(ctx, 128, 42, 6, '#E0F2FE', 2.5);
      // Translucent IceCube neutrino lantern at right
      drawRoundRect(ctx, 182, 90, 24, 30, 6, '#38BDF8', 3.5);
      drawRoundRect(ctx, 186, 94, 16, 22, 4, '#BAE6FD', 2);
      drawCircle(ctx, 194, 105, 5, '#FEF08A', 2);
      drawRoundRect(ctx, 188, 84, 12, 7, 3, '#0C4A6E', 2);
      break;
    }
    case 'siren_wave_scope': {
      // Kilonova-magenta & gold visor + GW170817 gravitational-wave siren scope
      drawRoundRect(ctx, 76, 42, 104, 30, 14, '#831843', 4.5);
      drawRoundRect(ctx, 88, 50, 80, 15, 7, '#F472B6', 3);
      drawCircle(ctx, 128, 42, 6, '#FACC15', 2.5);
      // Rippling neutron-star chirp scope at right
      drawRoundRect(ctx, 191, 110, 6, 24, 3, '#4C1D95', 2.5);
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(194, 96, 14, 0, Math.PI * 2);
      ctx.stroke();
      drawCircle(ctx, 189, 96, 5, '#38BDF8', 2);
      drawCircle(ctx, 199, 96, 5, '#FACC15', 2);
      break;
    }
    case 'lisa_laser_pack': {
      // Multi-wavelength fleet headset + mini LISA laser-triangle interferometer beacon
      ctx.strokeStyle = '#1E3A8A';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(128, 66, 46, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
      drawRoundRect(ctx, 74, 58, 16, 26, 6, '#3B82F6', 3.5);
      drawRoundRect(ctx, 166, 58, 16, 26, 6, '#3B82F6', 3.5);
      // Mini LISA laser triangle at right
      drawRoundRect(ctx, 191, 110, 6, 24, 3, '#1E293B', 2.5);
      ctx.strokeStyle = '#F43F5E';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(194, 82);
      ctx.lineTo(180, 106);
      ctx.lineTo(208, 106);
      ctx.closePath();
      ctx.stroke();
      drawCircle(ctx, 194, 82, 4.5, '#FACC15', 2);
      drawCircle(ctx, 180, 106, 4.5, '#FACC15', 2);
      drawCircle(ctx, 208, 106, 4.5, '#FACC15', 2);
      break;
    }
    case 'toe_unification_badge': {
      // Chief Cosmologist Unification Crown + Messier star-atlas notebook & ToE badge
      drawRoundRect(ctx, 74, 40, 108, 32, 15, '#0F172A', 4.5);
      drawRoundRect(ctx, 86, 49, 84, 16, 7, '#14B8A6', 3);
      drawCircle(ctx, 128, 41, 7.5, '#FACC15', 2.5);
      // Messier star-atlas & Theory-of-Everything unification badge at right
      drawRoundRect(ctx, 178, 96, 30, 38, 6, '#0F172A', 3.5);
      drawRoundRect(ctx, 186, 92, 14, 7, 3, '#F97316', 2.5);
      drawCircle(ctx, 193, 109, 7, '#FACC15', 2);
      drawCircle(ctx, 193, 109, 3, '#0F172A', 0);
      drawRoundRect(ctx, 183, 121, 20, 4, 2, '#22D3EE', 1.5);
      drawRoundRect(ctx, 183, 127, 15, 4, 2, '#A855F7', 1.5);
      break;
    }
    case 'transit_photometer': {
      // Deep-sky indigo observatory visor helm + transit-photometer lens
      drawRoundRect(ctx, 76, 42, 104, 30, 14, '#312E81', 4.5);
      drawRoundRect(ctx, 88, 50, 80, 15, 7, '#818CF8', 3);
      drawCircle(ctx, 128, 42, 6, '#FACC15', 2.5);
      // Transit-photometer lens at right
      drawRoundRect(ctx, 190, 106, 7, 28, 3, '#3730A3', 2.5);
      drawCircle(ctx, 194, 98, 13, '#C7D2FE', 3);
      drawCircle(ctx, 194, 98, 6, '#FACC15', 2);
      drawCircle(ctx, 198, 98, 2.5, '#1E1B4B', 1.5);
      break;
    }
    case 'jwst_hex_mirror': {
      // Golden JWST honeycomb mirror visor + miniature gold hex-mirror wand
      drawRoundRect(ctx, 76, 42, 104, 30, 14, '#1E1B4B', 4.5);
      drawRoundRect(ctx, 88, 50, 80, 15, 7, '#F59E0B', 3);
      drawCircle(ctx, 128, 42, 6, '#FEF08A', 2.5);
      // Miniature golden JWST hexagon mirror at right
      drawRoundRect(ctx, 191, 108, 6, 26, 3, '#475569', 2.5);
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i - Math.PI / 6;
        const px = 194 + Math.cos(a) * 14;
        const py = 96 + Math.sin(a) * 14;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = '#FACC15';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawCircle(ctx, 194, 96, 4, '#1E293B', 1.5);
      break;
    }
    case 'starshade_petal': {
      // Precision optical-bench cyan visor + coronagraph starshade flower petal wand
      drawRoundRect(ctx, 76, 42, 104, 30, 14, '#0369A1', 4.5);
      drawRoundRect(ctx, 88, 50, 80, 15, 7, '#7DD3FC', 3);
      drawCircle(ctx, 128, 42, 6, '#FDE047', 2.5);
      // Flower-shaped starshade coronagraph at right
      drawRoundRect(ctx, 191, 108, 6, 26, 3, '#0C4A6E', 2.5);
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i;
        drawCircle(ctx, 194 + Math.cos(a) * 9, 96 + Math.sin(a) * 9, 5, '#FACC15', 2);
      }
      drawCircle(ctx, 194, 96, 6, '#1E293B', 2.5);
      break;
    }
    case 'seti_radio_dish': {
      // SETI narrowband headset + portable parabolic radio dish
      ctx.strokeStyle = '#065F46';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(128, 66, 46, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
      drawRoundRect(ctx, 74, 58, 16, 26, 6, '#10B981', 3.5);
      drawRoundRect(ctx, 166, 58, 16, 26, 6, '#10B981', 3.5);
      // Portable SETI radio dish at right
      drawRoundRect(ctx, 191, 108, 6, 26, 3, '#334155', 2.5);
      ctx.beginPath();
      ctx.arc(194, 98, 15, Math.PI * 0.85, Math.PI * 2.15);
      ctx.closePath();
      ctx.fillStyle = '#F8FAFC';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawCircle(ctx, 194, 91, 4, '#F59E0B', 2);
      break;
    }
    case 'spectral_prism_wand': {
      // O-B-A-F-G-K-M spectral studio visor + glowing rainbow spectral prism wand
      drawRoundRect(ctx, 76, 42, 104, 30, 14, '#581C87', 4.5);
      drawRoundRect(ctx, 88, 50, 80, 15, 7, '#C084FC', 3);
      drawCircle(ctx, 128, 42, 6, '#38BDF8', 2.5);
      // Spectral prism wand at right
      drawRoundRect(ctx, 191, 108, 6, 26, 3, '#3B0764', 2.5);
      ctx.beginPath();
      ctx.moveTo(194, 82);
      ctx.lineTo(180, 108);
      ctx.lineTo(208, 108);
      ctx.closePath();
      ctx.fillStyle = '#E0F2FE';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      ctx.strokeStyle = '#F43F5E';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(202, 96);
      ctx.lineTo(214, 92);
      ctx.stroke();
      ctx.strokeStyle = '#38BDF8';
      ctx.beginPath();
      ctx.moveTo(202, 100);
      ctx.lineTo(214, 103);
      ctx.stroke();
      break;
    }
    case 'crimson_leaf_sample': {
      // Astro-botanist visor + crimson red-dwarf leaf sample vial
      drawRoundRect(ctx, 76, 42, 104, 30, 14, '#881337', 4.5);
      drawRoundRect(ctx, 88, 50, 80, 15, 7, '#FDA4AF', 3);
      drawCircle(ctx, 128, 42, 6, '#FB7185', 2.5);
      // Crimson leaf specimen at right
      drawRoundRect(ctx, 184, 92, 20, 38, 9, '#FFF1F2', 3);
      ctx.beginPath();
      ctx.ellipse(194, 111, 6, 11, -0.25, 0, Math.PI * 2);
      ctx.fillStyle = '#E11D48';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 186, 88, 16, 7, 3, '#9F1239', 2);
      break;
    }
    case 'einstein_ring_lens': {
      // Deep-sky forensics visor + shimmering golden Einstein-ring microlens
      drawRoundRect(ctx, 76, 42, 104, 30, 14, '#1E3A8A', 4.5);
      drawRoundRect(ctx, 88, 50, 80, 15, 7, '#93C5FD', 3);
      drawCircle(ctx, 128, 42, 6, '#FACC15', 2.5);
      // Golden Einstein-ring microlens at right
      drawRoundRect(ctx, 191, 110, 6, 24, 3, '#1E293B', 2.5);
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(194, 97, 13, 0, Math.PI * 2);
      ctx.stroke();
      drawCircle(ctx, 194, 97, 5, '#1E1B4B', 2);
      drawCircle(ctx, 194, 97, 2, '#FEF08A', 0);
      break;
    }
    case 'exoplanet_dossier': {
      // Chief Exoplanet Discovery Director gold-teal helm + glowing exoplanet discovery dossier
      drawRoundRect(ctx, 74, 40, 108, 32, 15, '#0F172A', 4.5);
      drawRoundRect(ctx, 86, 49, 84, 16, 7, '#FACC15', 3);
      drawCircle(ctx, 128, 41, 7, '#2DD4BF', 2.5);
      // Glowing Exoplanet Discovery Dossier at right
      drawRoundRect(ctx, 178, 96, 30, 38, 6, '#1E1B4B', 3.5);
      drawRoundRect(ctx, 186, 92, 14, 7, 3, '#14B8A6', 2.5);
      drawCircle(ctx, 193, 108, 6, '#FACC15', 2);
      drawRoundRect(ctx, 183, 118, 20, 4, 2, '#2DD4BF', 1.5);
      drawRoundRect(ctx, 183, 125, 15, 4, 2, '#F43F5E', 1.5);
      break;
    }
    case 'europa_radar': {
      // Jovian ochre storm-deck visor helm + glowing cyan Europa ice-penetrating radar wand
      drawRoundRect(ctx, 76, 42, 104, 30, 14, '#78350F', 4.5);
      drawRoundRect(ctx, 88, 50, 80, 15, 7, '#F59E0B', 3);
      drawCircle(ctx, 128, 43, 6, '#38BDF8', 2.5);
      // Europa ice-penetrating radar wand at right
      drawRoundRect(ctx, 190, 102, 8, 32, 3, '#0E7490', 3);
      drawCircle(ctx, 194, 96, 12, '#22D3EE', 3);
      ctx.strokeStyle = '#E0F2FE';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(194, 96, 17, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      break;
    }
    case 'ring_shepherd': {
      // Cassini-gold ringed visor helm + Saturn ring-shepherd baton
      drawRoundRect(ctx, 76, 42, 104, 30, 14, '#854D0E', 4.5);
      drawRoundRect(ctx, 88, 50, 80, 15, 7, '#FEF08A', 3);
      // Golden Saturn ring arc across helm crown
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(128, 43, 30, 7, -0.15, 0, Math.PI * 2);
      ctx.stroke();
      // Shepherd-moon baton at right
      drawRoundRect(ctx, 191, 98, 6, 36, 3, '#CA8A04', 2.5);
      drawCircle(ctx, 194, 94, 10, '#FEF9C3', 3);
      ctx.strokeStyle = '#EAB308';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(194, 94, 18, 6, -0.3, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'ice_giant_helm': {
      // Cryo-cyan & cobalt Uranus/Neptune explorer helm + nitrogen-geyser probe
      drawRoundRect(ctx, 76, 40, 104, 32, 15, '#1E3A8A', 4.5);
      drawRoundRect(ctx, 88, 49, 80, 16, 7, '#22D3EE', 3);
      drawCircle(ctx, 128, 42, 6, '#CFFAFE', 2.5);
      // Tilted ice-giant orb wand at right
      drawRoundRect(ctx, 191, 108, 6, 26, 3, '#1D4ED8', 2.5);
      drawCircle(ctx, 194, 102, 12, '#67E8F9', 3);
      ctx.strokeStyle = '#E0F2FE';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(194, 102, 5, 19, 0.15, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'voyager_record': {
      // Cosmic-navy Grand Tour flight helm + miniature golden Voyager Record
      drawRoundRect(ctx, 76, 42, 104, 30, 14, '#1E1B4B', 4.5);
      drawRoundRect(ctx, 88, 50, 80, 15, 7, '#818CF8', 3);
      drawCircle(ctx, 128, 42, 6, '#FACC15', 2.5);
      // Miniature Golden Voyager Record at right
      drawCircle(ctx, 194, 110, 18, '#FACC15', 3.5);
      ctx.strokeStyle = '#92400E';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(194, 110, 12, 0, Math.PI * 2);
      ctx.stroke();
      drawCircle(ctx, 194, 110, 5, '#FEF3C7', 2);
      break;
    }
    case 'plume_scoop': {
      // Cryovolcano-mint aerospace visor + Enceladus plume scoop
      drawRoundRect(ctx, 76, 42, 104, 30, 14, '#0F766E', 4.5);
      drawRoundRect(ctx, 88, 50, 80, 15, 7, '#5EEAD4', 3);
      drawCircle(ctx, 128, 42, 6, '#CCFBF1', 2.5);
      // Enceladus icy plume collector scoop at right
      drawRoundRect(ctx, 191, 106, 6, 28, 3, '#14B8A6', 2.5);
      ctx.beginPath();
      ctx.arc(194, 100, 14, Math.PI * 0.9, Math.PI * 2.1);
      ctx.closePath();
      ctx.fillStyle = '#CCFBF1';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawCircle(ctx, 190, 91, 3.5, '#2DD4BF', 1.5);
      drawCircle(ctx, 199, 89, 3, '#38BDF8', 1.5);
      break;
    }
    case 'star_sextant': {
      // Aurora-tinted violet-emerald visor + star-tracker optical-nav sextant
      drawRoundRect(ctx, 76, 42, 104, 30, 14, '#581C87', 4.5);
      drawRoundRect(ctx, 88, 50, 80, 15, 7, '#34D399', 3);
      drawCircle(ctx, 128, 42, 6, '#C084FC', 2.5);
      // Star-tracker sextant arc at right
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(186, 104, 18, 0.1, Math.PI * 0.65);
      ctx.stroke();
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(186, 104);
      ctx.lineTo(203, 108);
      ctx.moveTo(186, 104);
      ctx.lineTo(194, 121);
      ctx.stroke();
      drawCircle(ctx, 186, 104, 5, '#38BDF8', 2);
      break;
    }
    case 'meteorite_loupe': {
      // Radio-science observatory headset + cosmochemist meteorite magnifying loupe
      ctx.strokeStyle = '#1E3A8A';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(128, 66, 46, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
      drawRoundRect(ctx, 74, 58, 16, 26, 6, '#3B82F6', 3.5);
      drawRoundRect(ctx, 166, 58, 16, 26, 6, '#3B82F6', 3.5);
      // Magnifying loupe at right
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(184, 126);
      ctx.lineTo(194, 114);
      ctx.stroke();
      drawCircle(ctx, 198, 102, 14, '#DBEAFE', 3.5);
      drawCircle(ctx, 198, 102, 6, '#D97706', 2);
      break;
    }
    case 'grand_tour_clipboard': {
      // Flagship Astrum Grand Tour Commander gold helm + glowing flight clipboard
      drawRoundRect(ctx, 74, 40, 108, 32, 15, '#1E1B4B', 4.5);
      drawRoundRect(ctx, 86, 49, 84, 16, 7, '#FACC15', 3);
      drawCircle(ctx, 128, 41, 7, '#22D3EE', 2.5);
      // Grand Tour flight clipboard at right
      drawRoundRect(ctx, 178, 96, 30, 38, 6, '#1E293B', 3.5);
      drawRoundRect(ctx, 186, 92, 14, 7, 3, '#F59E0B', 2.5);
      drawRoundRect(ctx, 183, 103, 20, 5, 2, '#22D3EE', 1.5);
      drawRoundRect(ctx, 183, 112, 16, 4, 2, '#FACC15', 1.5);
      drawRoundRect(ctx, 183, 120, 18, 4, 2, '#34D399', 1.5);
      break;
    }
    case 'parker_shield': {
      // Blazing solar-amber spacesuit visor helm + miniature Parker carbon heat shield
      drawRoundRect(ctx, 76, 42, 104, 30, 14, '#1E1B4B', 4.5);
      drawRoundRect(ctx, 88, 50, 80, 16, 7, '#F59E0B', 3);
      drawCircle(ctx, 128, 44, 6, '#FEF08A', 2.5);
      // Miniature hexagonal Parker carbon-composite heat shield at right
      ctx.save();
      ctx.translate(194, 112);
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i - Math.PI / 6;
        const px = Math.cos(a) * 19;
        const py = Math.sin(a) * 19;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = '#334155';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#F59E0B';
      ctx.stroke();
      drawCircle(ctx, 0, 0, 6, '#FEF08A', 2);
      ctx.restore();
      break;
    }
    case 'apollo_radar': {
      // Crisp silver-and-cobalt Apollo commander helmet + LOR docking radar dish
      drawRoundRect(ctx, 76, 40, 104, 32, 15, '#E2E8F0', 4.5);
      drawRoundRect(ctx, 88, 49, 80, 16, 7, '#1D4ED8', 3);
      drawCircle(ctx, 128, 42, 5, '#38BDF8', 2);
      // Apollo LOR docking radar dish at right
      drawRoundRect(ctx, 191, 112, 6, 22, 3, '#94A3B8', 2.5);
      ctx.beginPath();
      ctx.arc(194, 108, 17, Math.PI * 0.9, Math.PI * 2.1);
      ctx.closePath();
      ctx.fillStyle = '#F8FAFC';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawCircle(ctx, 194, 96, 4.5, '#38BDF8', 2);
      break;
    }
    case 'ingenuity_controller': {
      // Rust-terracotta Martian rotorcraft pilot helmet + Ingenuity rotor controller
      drawRoundRect(ctx, 76, 42, 104, 30, 14, '#EA580C', 4.5);
      drawRoundRect(ctx, 88, 50, 80, 15, 7, '#FEF3C7', 3);
      drawCircle(ctx, 128, 42, 6, '#F59E0B', 2.5);
      // Ingenuity helicopter controller + mini coaxial rotor at right
      drawRoundRect(ctx, 178, 102, 32, 26, 6, '#334155', 3.5);
      drawRoundRect(ctx, 184, 107, 20, 10, 3, '#38BDF8', 2);
      drawRoundRect(ctx, 192, 86, 4, 16, 2, '#94A3B8', 2);
      drawRoundRect(ctx, 174, 88, 40, 5, 2.5, '#F59E0B', 2);
      drawRoundRect(ctx, 178, 82, 32, 4, 2, '#FEF08A', 1.5);
      break;
    }
    case 'bennu_sampler': {
      // Deep-space asteroid explorer visor + OSIRIS-REx Bennu sample-tag arm
      drawRoundRect(ctx, 76, 42, 104, 30, 14, '#334155', 4.5);
      drawRoundRect(ctx, 88, 50, 80, 15, 7, '#38BDF8', 3);
      drawCircle(ctx, 128, 42, 6, '#FACC15', 2.5);
      // TAGSAM Bennu sample-tag collector arm at right
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(182, 130);
      ctx.lineTo(192, 108);
      ctx.lineTo(202, 98);
      ctx.stroke();
      drawCircle(ctx, 202, 98, 11, '#F59E0B', 3);
      drawCircle(ctx, 202, 98, 5, '#1E293B', 2);
      break;
    }
    case 'dsn_headset': {
      // Mission-control flight-director headset + glowing DSN radio dish wand
      ctx.strokeStyle = '#1E1B4B';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(128, 66, 46, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
      drawRoundRect(ctx, 74, 58, 16, 26, 6, '#6366F1', 3.5);
      drawRoundRect(ctx, 166, 58, 16, 26, 6, '#6366F1', 3.5);
      drawCircle(ctx, 174, 71, 4, '#38BDF8', 1.5);
      // Mini DSN dish + signal wave at right
      drawRoundRect(ctx, 191, 112, 6, 22, 3, '#6366F1', 2.5);
      ctx.beginPath();
      ctx.arc(194, 108, 16, Math.PI * 0.85, Math.PI * 2.15);
      ctx.closePath();
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(194, 96, 9, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      break;
    }
    case 'shackleton_beacon': {
      // Frontier engineering bay visor + Shackleton eternal-light relay beacon
      drawRoundRect(ctx, 76, 42, 104, 30, 14, '#0F766E', 4.5);
      drawRoundRect(ctx, 88, 50, 80, 15, 7, '#5EEAD4', 3);
      drawCircle(ctx, 128, 42, 6, '#FEF08A', 2.5);
      // Eternal-light relay tower wand at right
      drawRoundRect(ctx, 190, 102, 8, 32, 3, '#14B8A6', 3);
      drawCircle(ctx, 194, 96, 12, '#FEF08A', 3);
      drawCircle(ctx, 194, 96, 5, '#F59E0B', 2);
      break;
    }
    case 'jwst_mirror': {
      // Orbital shipyard gold-accented visor + golden JWST hexagonal mirror tile & cyan ion wand
      drawRoundRect(ctx, 76, 42, 104, 30, 14, '#1E3A8A', 4.5);
      drawRoundRect(ctx, 88, 50, 80, 15, 7, '#EAB308', 3);
      drawCircle(ctx, 128, 42, 6, '#38BDF8', 2.5);
      // Golden JWST hexagonal mirror tile at right
      ctx.save();
      ctx.translate(194, 110);
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i - Math.PI / 6;
        const px = Math.cos(a) * 18;
        const py = Math.sin(a) * 18;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = '#FACC15';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawCircle(ctx, 0, 0, 5, '#38BDF8', 2);
      ctx.restore();
      break;
    }
    case 'dsoc_laser': {
      // Flagship Astrum Space Commander helmet + DSOC optical-laser emitter
      drawRoundRect(ctx, 74, 40, 108, 32, 15, '#1E1B4B', 4.5);
      drawRoundRect(ctx, 86, 49, 84, 16, 7, '#F59E0B', 3);
      drawCircle(ctx, 128, 41, 7, '#38BDF8', 2.5);
      // DSOC optical laser emitter at right
      drawRoundRect(ctx, 178, 104, 28, 18, 5, '#334155', 3.5);
      drawCircle(ctx, 206, 113, 6, '#06B6D4', 2.5);
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(212, 113);
      ctx.lineTo(228, 106);
      ctx.stroke();
      break;
    }
    case 'market_scale': {
      // Harbor market visor cap + brass balance scale prop
      drawRoundRect(ctx, 74, 58, 108, 13, 6, '#B91C1C', 4);
      ctx.beginPath();
      ctx.arc(128, 60, 38, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#E85D4A';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawCircle(ctx, 128, 42, 6, '#FEF08A', 2.5);
      // Brass market balance scale at right
      drawRoundRect(ctx, 191, 94, 6, 38, 3, '#D97706', 2.5);
      drawRoundRect(ctx, 172, 98, 44, 6, 3, '#F59E0B', 2.5);
      drawCircle(ctx, 176, 114, 9, '#FEF08A', 2.5);
      drawCircle(ctx, 212, 114, 9, '#5EEAD4', 2.5);
      break;
    }
    case 'negotiation_pad': {
      // Sleek modern teal leadership cap + win-win negotiation notepad
      drawRoundRect(ctx, 76, 58, 104, 13, 6, '#115E59', 4);
      drawRoundRect(ctx, 88, 40, 80, 22, 9, '#0D9488', 4);
      drawCircle(ctx, 128, 51, 5, '#FEF08A', 2);
      // Win-win negotiation notepad at right
      drawRoundRect(ctx, 178, 94, 32, 40, 6, '#FFFBEB', 3.5);
      drawRoundRect(ctx, 184, 88, 20, 9, 4, '#0D9488', 2.5);
      ctx.strokeStyle = '#0D9488';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(185, 108);
      ctx.lineTo(203, 108);
      ctx.moveTo(185, 117);
      ctx.lineTo(203, 117);
      ctx.moveTo(185, 126);
      ctx.lineTo(198, 126);
      ctx.stroke();
      break;
    }
    case 'wisdom_astrolabe': {
      // Sunlit brass-chronicle scholar beret + House of Wisdom astrolabe
      ctx.beginPath();
      ctx.ellipse(128, 54, 46, 18, -0.06, 0, Math.PI * 2);
      ctx.fillStyle = '#D97706';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawCircle(ctx, 128, 38, 6, '#FEF3C7', 2.5);
      // Brass House of Wisdom astrolabe at right
      drawCircle(ctx, 194, 112, 19, '#F59E0B', 3.5);
      drawCircle(ctx, 194, 112, 12, '#1E3A8A', 2.5);
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(182, 112);
      ctx.lineTo(206, 112);
      ctx.moveTo(194, 100);
      ctx.lineTo(194, 124);
      ctx.stroke();
      drawCircle(ctx, 194, 112, 3.5, '#FEF08A', 1.5);
      break;
    }
    case 'photo51_slide': {
      // Emerald discovery visor + glowing Photo 51 X-ray slide
      drawRoundRect(ctx, 76, 56, 104, 14, 7, '#065F46', 4);
      drawRoundRect(ctx, 88, 42, 80, 18, 8, '#10B981', 4);
      drawCircle(ctx, 128, 51, 5, '#BAE6FD', 2);
      // Photo 51 X-ray diffraction slide at right
      drawRoundRect(ctx, 176, 94, 36, 36, 6, '#0F172A', 3.5);
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(183, 101);
      ctx.lineTo(205, 123);
      ctx.moveTo(205, 101);
      ctx.lineTo(183, 123);
      ctx.stroke();
      drawCircle(ctx, 194, 112, 4, '#FEF08A', 1.5);
      break;
    }
    case 'wayang_puppet': {
      // Royal theater beret + ornate Wayang Kulit shadow-puppet medallion
      ctx.beginPath();
      ctx.ellipse(128, 54, 46, 18, 0.08, 0, Math.PI * 2);
      ctx.fillStyle = '#9333EA';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawCircle(ctx, 128, 40, 6, '#FACC15', 2.5);
      // Glowing Wayang shadow-puppet lantern at right
      drawRoundRect(ctx, 192, 118, 5, 22, 2, '#78350F', 2);
      drawCircle(ctx, 194, 104, 17, '#FEF08A', 3.5);
      drawCircle(ctx, 194, 101, 7, '#2B2336', 0);
      drawRoundRect(ctx, 185, 107, 18, 8, 3, '#2B2336', 0);
      break;
    }
    case 'silkroad_compass': {
      // Silk Road explorer turban-band + golden monsoon compass
      drawRoundRect(ctx, 78, 46, 100, 26, 12, '#EA580C', 4.5);
      drawRoundRect(ctx, 90, 56, 76, 10, 5, '#FDE68A', 2.5);
      drawCircle(ctx, 128, 52, 7, '#0D9488', 2.5);
      // Golden monsoon compass at right
      drawCircle(ctx, 194, 112, 18, '#FEF3C7', 3.5);
      drawCircle(ctx, 194, 112, 13, '#0D9488', 2);
      ctx.fillStyle = '#E85D4A';
      ctx.beginPath();
      ctx.moveTo(194, 98);
      ctx.lineTo(199, 112);
      ctx.lineTo(194, 126);
      ctx.lineTo(189, 112);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'gutenberg_block': {
      // Cobalt printer's cap + brass Gutenberg movable-type block
      drawRoundRect(ctx, 74, 60, 108, 12, 6, '#1E3A8A', 4);
      drawRoundRect(ctx, 86, 40, 84, 24, 10, '#2563EB', 4);
      drawRoundRect(ctx, 116, 46, 24, 12, 4, '#FEF08A', 2.5);
      // Movable-type printing block at right
      drawRoundRect(ctx, 178, 96, 32, 34, 6, '#92400E', 3.5);
      drawRoundRect(ctx, 184, 102, 20, 22, 4, '#FDE68A', 2.5);
      drawRoundRect(ctx, 189, 107, 10, 12, 2, '#1E293B', 0);
      break;
    }
    case 'harlem_sax': {
      // Golden Harlem Renaissance laurel-beret + gleaming brass saxophone
      ctx.beginPath();
      ctx.ellipse(128, 54, 46, 18, -0.08, 0, Math.PI * 2);
      ctx.fillStyle = '#1E293B';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawCircle(ctx, 128, 42, 7, '#F59E0B', 2.5);
      // Gleaming brass saxophone at right
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(186, 94);
      ctx.lineTo(186, 122);
      ctx.quadraticCurveTo(186, 134, 198, 130);
      ctx.lineTo(206, 118);
      ctx.stroke();
      drawCircle(ctx, 207, 114, 8, '#FEF08A', 3);
      break;
    }
    case 'pavlov_bell': {
      // Pastel-mint mind-lab beret + brass Pavlov bell prop
      ctx.beginPath();
      ctx.ellipse(128, 56, 46, 18, -0.08, 0, Math.PI * 2);
      ctx.fillStyle = '#14B8A6';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawCircle(ctx, 128, 40, 6, '#FEF08A', 2.5);
      // Brass Pavlov bell at right
      drawRoundRect(ctx, 190, 92, 8, 12, 4, '#92400E', 2.5);
      ctx.beginPath();
      ctx.arc(194, 114, 15, Math.PI, 0);
      ctx.lineTo(212, 128);
      ctx.lineTo(176, 128);
      ctx.closePath();
      ctx.fillStyle = '#F59E0B';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawCircle(ctx, 194, 131, 5, '#FEF08A', 2);
      break;
    }
    case 'gestalt_glasses': {
      // Cozy studio beret + Gestalt prism glasses
      drawRoundRect(ctx, 82, 84, 34, 22, 8, 'rgba(249, 115, 22, 0.85)', 3.5);
      drawRoundRect(ctx, 140, 84, 34, 22, 8, 'rgba(56, 189, 248, 0.85)', 3.5);
      drawRoundRect(ctx, 116, 91, 24, 6, 3, '#2B2336', 0);
      drawCircle(ctx, 99, 95, 5, '#FEF08A', 1.5);
      drawCircle(ctx, 157, 95, 5, '#FFFFFF', 1.5);
      break;
    }
    case 'civic_binoculars': {
      // Civic plaza cap + dual-scale sociological binoculars
      drawRoundRect(ctx, 74, 62, 108, 13, 6, '#BE185D', 4);
      ctx.beginPath();
      ctx.arc(128, 64, 38, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#EC4899';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      // Dual-scale binoculars at right
      drawRoundRect(ctx, 176, 104, 18, 28, 6, '#334155', 3);
      drawRoundRect(ctx, 196, 104, 18, 28, 6, '#334155', 3);
      drawCircle(ctx, 185, 110, 5, '#38BDF8', 2);
      drawCircle(ctx, 205, 110, 5, '#FACC15', 2);
      break;
    }
    case 'agora_scroll': {
      // Terracotta agora laurel + marble philosopher's scroll
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(128, 68, 42, Math.PI * 1.1, -0.1);
      ctx.stroke();
      drawCircle(ctx, 92, 54, 6, '#FACC15', 2);
      drawCircle(ctx, 128, 44, 7, '#F59E0B', 2);
      drawCircle(ctx, 164, 54, 6, '#FACC15', 2);
      // Rolled marble-cream scroll at right
      drawRoundRect(ctx, 180, 96, 28, 38, 6, '#FEF3C7', 3.5);
      drawRoundRect(ctx, 176, 94, 36, 9, 4, '#D97706', 2.5);
      drawRoundRect(ctx, 176, 128, 36, 9, 4, '#D97706', 2.5);
      break;
    }
    case 'stoic_compass': {
      // Serene sage-green scholar cap + Stoic circle-of-control compass
      drawRoundRect(ctx, 76, 60, 104, 14, 7, '#047857', 4);
      drawRoundRect(ctx, 88, 44, 80, 20, 8, '#10B981', 4);
      drawCircle(ctx, 128, 54, 5, '#FEF08A', 2);
      // Circle-of-control compass at right
      drawCircle(ctx, 194, 114, 18, '#ECFDF5', 3.5);
      drawCircle(ctx, 194, 114, 9, '#10B981', 2.5);
      drawCircle(ctx, 194, 114, 3.5, '#FEF08A', 1.5);
      break;
    }
    case 'syntax_wand': {
      // Multilingual recording headphones + branching syntax-tree wand
      ctx.beginPath();
      ctx.arc(128, 76, 48, Math.PI * 1.05, -0.05);
      ctx.strokeStyle = '#5B21B6';
      ctx.lineWidth = 8;
      ctx.stroke();
      drawRoundRect(ctx, 70, 86, 18, 34, 8, '#8B5CF6', 4);
      drawRoundRect(ctx, 168, 86, 18, 34, 8, '#8B5CF6', 4);
      // Branching syntax-tree wand at right
      drawRoundRect(ctx, 191, 110, 6, 32, 3, '#5B21B6', 2.5);
      drawCircle(ctx, 194, 96, 8, '#FACC15', 2.5);
      drawCircle(ctx, 182, 110, 6, '#38BDF8', 2);
      drawCircle(ctx, 206, 110, 6, '#EC4899', 2);
      break;
    }
    case 'press_loupe': {
      // Newsroom press-badge fedora + fact-check magnifying glass
      drawRoundRect(ctx, 68, 62, 120, 12, 6, '#0369A1', 4);
      drawRoundRect(ctx, 86, 38, 84, 28, 10, '#0EA5E9', 4);
      drawRoundRect(ctx, 134, 42, 24, 14, 3, '#FEF08A', 2.5);
      // Fact-check magnifying glass at right
      drawRoundRect(ctx, 191, 118, 8, 26, 4, '#1E293B', 3);
      drawCircle(ctx, 195, 102, 15, '#BAE6FD', 4);
      drawCircle(ctx, 195, 102, 7, '#FFFFFF', 2);
      break;
    }
    case 'civic_truth_compass': {
      // Civic-Truth Owl Capstone beret + starry sleep-wave & truth compass
      ctx.beginPath();
      ctx.ellipse(128, 56, 48, 20, -0.08, 0, Math.PI * 2);
      ctx.fillStyle = '#F43F5E';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawCircle(ctx, 114, 54, 7, '#FEF08A', 2.5);
      drawCircle(ctx, 142, 54, 7, '#FEF08A', 2.5);
      drawCircle(ctx, 114, 54, 3, '#1E293B', 0);
      drawCircle(ctx, 142, 54, 3, '#1E293B', 0);
      // Starry civic-truth compass at right
      drawCircle(ctx, 194, 114, 18, '#312E81', 3.5);
      drawCircle(ctx, 194, 114, 8, '#FACC15', 2.5);
      drawCircle(ctx, 184, 104, 3.5, '#38BDF8', 0);
      drawCircle(ctx, 204, 122, 3.5, '#F43F5E', 0);
      break;
    }
    case 'brass_microscope': {
      // Coral-and-teal histology visor + miniature brass microscope prop
      drawRoundRect(ctx, 76, 62, 104, 14, 7, '#9F1239', 4);
      drawRoundRect(ctx, 84, 74, 88, 16, 8, 'rgba(244, 63, 94, 0.85)', 3.5);
      drawCircle(ctx, 128, 69, 5, '#FEF08A', 2);
      // Miniature brass microscope at right
      drawRoundRect(ctx, 180, 128, 28, 10, 4, '#B45309', 3);
      drawRoundRect(ctx, 190, 96, 12, 34, 4, '#F59E0B', 3);
      drawRoundRect(ctx, 184, 90, 18, 10, 4, '#FEF08A', 2.5);
      drawCircle(ctx, 188, 118, 5, '#2DD4BF', 2);
      break;
    }
    case 'neuron_sparkler': {
      // Glowing neural headband + sparkling golden axon-wave sparkler
      drawRoundRect(ctx, 76, 62, 104, 14, 7, '#0F766E', 4);
      drawCircle(ctx, 104, 69, 5.5, '#FACC15', 2);
      drawCircle(ctx, 128, 69, 6.5, '#F43F5E', 2);
      drawCircle(ctx, 152, 69, 5.5, '#38BDF8', 2);
      // Glowing neuron sparkler at right
      drawRoundRect(ctx, 190, 108, 8, 36, 4, '#0F172A', 3);
      drawCircle(ctx, 194, 98, 14, '#F59E0B', 3.5);
      drawCircle(ctx, 194, 98, 6, '#FEF08A', 2);
      drawCircle(ctx, 182, 88, 5, '#38BDF8', 2);
      drawCircle(ctx, 206, 88, 5, '#F43F5E', 2);
      break;
    }
    case 'pocket_refractor': {
      // Star-gazing indigo visor + brass pocket refractor telescope
      drawRoundRect(ctx, 76, 60, 104, 14, 7, '#312E81', 4);
      drawRoundRect(ctx, 82, 72, 92, 18, 9, 'rgba(99, 102, 241, 0.85)', 3.5);
      drawCircle(ctx, 128, 67, 5.5, '#FACC15', 2);
      // Pocket brass refractor telescope at right
      ctx.save();
      ctx.translate(194, 112);
      ctx.rotate(-0.45);
      drawRoundRect(ctx, -20, -8, 40, 16, 6, '#F59E0B', 3.5);
      drawRoundRect(ctx, 14, -10, 10, 20, 4, '#38BDF8', 3);
      ctx.restore();
      break;
    }
    case 'rock_hammer': {
      // Sandstone canyon field hat + geologist's rock hammer
      drawRoundRect(ctx, 68, 64, 120, 12, 6, '#D97706', 4);
      drawRoundRect(ctx, 86, 40, 84, 28, 12, '#F59E0B', 4);
      drawRoundRect(ctx, 86, 56, 84, 8, 3, '#92400E', 2);
      // Geologist rock hammer at right
      drawRoundRect(ctx, 191, 104, 8, 40, 4, '#92400E', 3);
      drawRoundRect(ctx, 176, 94, 34, 13, 5, '#64748B', 3.5);
      drawCircle(ctx, 208, 100, 4, '#FEF08A', 2);
      break;
    }
    case 'wildlife_fossil_brush': {
      // Emerald wildlife safari cap + paleontologist fossil brush
      drawRoundRect(ctx, 72, 62, 112, 13, 6, '#047857', 4);
      ctx.beginPath();
      ctx.arc(128, 64, 38, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#10B981';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawCircle(ctx, 128, 52, 7, '#FEF08A', 2.5);
      // Fossil brush at right
      drawRoundRect(ctx, 190, 108, 9, 34, 4, '#B45309', 3);
      drawRoundRect(ctx, 183, 90, 22, 20, 5, '#FDE68A', 3);
      break;
    }
    case 'inquiry_lens': {
      // Crisp sky-blue inquiry visor + falsifiability magnifying lens
      drawRoundRect(ctx, 76, 60, 104, 14, 7, '#0369A1', 4);
      drawRoundRect(ctx, 82, 72, 92, 18, 9, 'rgba(56, 189, 248, 0.85)', 3.5);
      drawCircle(ctx, 128, 66, 5, '#22C55E', 2);
      // Magnifying glass at right
      drawRoundRect(ctx, 191, 118, 8, 26, 4, '#1E293B', 3);
      drawCircle(ctx, 195, 102, 16, '#BAE6FD', 4);
      drawCircle(ctx, 195, 102, 8, '#FFFFFF', 2);
      break;
    }
    case 'bayesian_scale': {
      // Violet analyst beret + proportional Bayesian balance scale
      ctx.beginPath();
      ctx.ellipse(128, 56, 48, 20, -0.1, 0, Math.PI * 2);
      ctx.fillStyle = '#7C3AED';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawCircle(ctx, 128, 40, 6, '#FACC15', 2.5);
      // Mini balance scale at right
      drawRoundRect(ctx, 192, 100, 6, 36, 3, '#5B21B6', 2.5);
      drawRoundRect(ctx, 174, 100, 42, 6, 3, '#F59E0B', 2.5);
      drawCircle(ctx, 178, 114, 7, '#38BDF8', 2.5);
      drawCircle(ctx, 212, 110, 7, '#F43F5E', 2.5);
      break;
    }
    case 'lunar_blueprint': {
      // 1,000th-Game Lunar Commander golden-visor helmet + lunar habitat blueprint scroll
      ctx.beginPath();
      ctx.arc(128, 72, 44, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#F8FAFC';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 82, 68, 92, 22, 10, '#F59E0B', 4);
      drawRoundRect(ctx, 94, 72, 34, 6, 3, '#FEF08A', 0);
      drawCircle(ctx, 128, 44, 7, '#6366F1', 2.5);
      // Rolled blue lunar habitat blueprint at right
      drawRoundRect(ctx, 176, 98, 36, 32, 6, '#2563EB', 3.5);
      ctx.strokeStyle = '#BAE6FD';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(194, 114, 9, Math.PI, 0);
      ctx.moveTo(182, 114);
      ctx.lineTo(206, 114);
      ctx.stroke();
      break;
    }
    case 'babbage_gear': {
      // Coding headphones + gleaming brass Babbage mechanical gear prop
      ctx.beginPath();
      ctx.arc(128, 76, 48, Math.PI * 1.05, -0.05);
      ctx.strokeStyle = '#92400E';
      ctx.lineWidth = 8;
      ctx.stroke();
      drawRoundRect(ctx, 70, 86, 18, 34, 8, '#D97706', 4);
      drawRoundRect(ctx, 168, 86, 18, 34, 8, '#D97706', 4);
      drawCircle(ctx, 79, 103, 5, '#FEF08A', 2);
      drawCircle(ctx, 177, 103, 5, '#FEF08A', 2);
      // Brass Babbage gear at right
      drawCircle(ctx, 194, 118, 20, '#F59E0B', 4);
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * 2 * i) / 8;
        drawCircle(ctx, 194 + Math.cos(a) * 20, 118 + Math.sin(a) * 20, 4.5, '#D97706', 2);
      }
      drawCircle(ctx, 194, 118, 8, '#FEF3C7', 3);
      break;
    }
    case 'packet_visor': {
      // Blueprint-blue network visor + numbered TCP/IP data packet badge
      drawRoundRect(ctx, 76, 60, 104, 14, 7, '#0369A1', 4);
      drawRoundRect(ctx, 82, 72, 92, 18, 9, 'rgba(56, 189, 248, 0.85)', 3.5);
      drawCircle(ctx, 128, 66, 5, '#FEF08A', 2);
      // Glowing TCP packet cube at right
      drawRoundRect(ctx, 176, 98, 36, 36, 8, '#0EA5E9', 3.5);
      drawRoundRect(ctx, 182, 104, 24, 24, 4, '#E0F2FE', 2);
      drawCircle(ctx, 194, 116, 6, '#F97316', 2);
      break;
    }
    case 'neural_dial': {
      // Pastel-cyber AI headband + glowing neural-network weight dial
      drawRoundRect(ctx, 76, 62, 104, 14, 7, '#9D174D', 4);
      drawCircle(ctx, 106, 69, 5.5, '#38BDF8', 2);
      drawCircle(ctx, 128, 69, 6.5, '#FACC15', 2);
      drawCircle(ctx, 150, 69, 5.5, '#F472B6', 2);
      // Neural weight dial prop at right
      drawCircle(ctx, 194, 114, 20, '#EC4899', 4);
      drawCircle(ctx, 194, 114, 12, '#FDF2F8', 2.5);
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(194, 114);
      ctx.lineTo(203, 105);
      ctx.stroke();
      drawCircle(ctx, 194, 114, 4, '#06B6D4', 0);
      break;
    }
    case 'wind_wing': {
      // Safety goggles + miniature Bernoulli wind-tunnel aerofoil wing
      drawRoundRect(ctx, 76, 64, 104, 14, 6, '#C2410C', 4);
      drawCircle(ctx, 108, 72, 15, '#38BDF8', 4);
      drawCircle(ctx, 148, 72, 15, '#38BDF8', 4);
      drawCircle(ctx, 108, 72, 7, '#E0F2FE', 2);
      drawCircle(ctx, 148, 72, 7, '#E0F2FE', 2);
      // Streamlined aerofoil wing at right
      ctx.beginPath();
      ctx.moveTo(174, 118);
      ctx.quadraticCurveTo(192, 94, 214, 116);
      ctx.quadraticCurveTo(194, 124, 174, 118);
      ctx.closePath();
      ctx.fillStyle = '#0EA5E9';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      break;
    }
    case 'cleanroom_helm': {
      // Yellow engineering hard hat + iridescent silicon wafer prop
      ctx.beginPath();
      ctx.arc(128, 72, 44, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#FACC15';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 74, 66, 108, 12, 6, '#CA8A04', 4);
      drawCircle(ctx, 128, 48, 8, '#38BDF8', 2.5);
      // Iridescent silicon wafer disc at right
      drawCircle(ctx, 194, 114, 19, '#0F172A', 4);
      drawCircle(ctx, 194, 114, 12, '#38BDF8', 2.5);
      drawCircle(ctx, 194, 114, 5, '#FACC15', 0);
      break;
    }
    case 'fiber_wand': {
      // Crisp teal robotics visor + glowing rainbow fiber-optic wand
      drawRoundRect(ctx, 76, 60, 104, 14, 7, '#0E7490', 4);
      drawRoundRect(ctx, 82, 72, 92, 18, 9, 'rgba(34, 211, 238, 0.85)', 3.5);
      drawCircle(ctx, 128, 66, 5, '#F43F5E', 2);
      // Glowing fiber-optic wand at right
      drawRoundRect(ctx, 189, 102, 10, 42, 4, '#1E293B', 3);
      drawCircle(ctx, 194, 96, 13, '#EC4899', 3);
      drawCircle(ctx, 184, 90, 6, '#38BDF8', 2);
      drawCircle(ctx, 204, 90, 6, '#FACC15', 2);
      drawCircle(ctx, 194, 84, 6, '#10B981', 2);
      break;
    }
    case 'eva_gold_visor': {
      // Orbital EVA helmet with reflective gold-foil visor + wind-blade emblem
      ctx.beginPath();
      ctx.arc(128, 72, 44, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#F8FAFC';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 82, 68, 92, 22, 10, '#F59E0B', 4);
      drawRoundRect(ctx, 94, 72, 32, 6, 3, '#FEF08A', 0);
      // Mini eco wind-turbine badge at right
      drawCircle(ctx, 194, 114, 18, '#10B981', 3.5);
      drawCircle(ctx, 194, 114, 6, '#FEF08A', 2);
      break;
    }
    case 'soldering_drone': {
      // Flagship Maker-Engineer teal hard hat + soldering iron & quadcopter controller
      ctx.beginPath();
      ctx.arc(128, 72, 44, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#0D9488';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 74, 66, 108, 12, 6, '#F59E0B', 4);
      drawCircle(ctx, 128, 48, 8, '#FEF08A', 2.5);
      // Handheld quadcopter controller + glowing tip at right
      drawRoundRect(ctx, 174, 106, 40, 28, 8, '#0F172A', 3.5);
      drawCircle(ctx, 184, 120, 5.5, '#2DD4BF', 2);
      drawCircle(ctx, 204, 120, 5.5, '#F97316', 2);
      drawRoundRect(ctx, 191, 92, 6, 14, 3, '#FACC15', 2);
      break;
    }
    case 'solar_visor': {
      // Solarpunk emerald-and-gold visor + carbon-curve holographic wrist-pad
      drawRoundRect(ctx, 76, 60, 104, 14, 7, '#047857', 4);
      drawRoundRect(ctx, 82, 72, 92, 18, 9, 'rgba(250, 204, 21, 0.85)', 3.5);
      drawCircle(ctx, 128, 66, 5, '#34D399', 2);
      // Mini clean-energy cost-curve tablet at right
      drawRoundRect(ctx, 174, 98, 36, 42, 7, '#064E3B', 3.5);
      drawRoundRect(ctx, 179, 104, 26, 30, 4, '#ECFDF5', 2);
      ctx.strokeStyle = '#10B981';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(183, 110);
      ctx.quadraticCurveTo(192, 126, 201, 130);
      ctx.stroke();
      break;
    }
    case 'fusion_lantern': {
      // Fusion-violet helmet + glowing miniature fusion-plasma tokamak lantern
      ctx.beginPath();
      ctx.arc(128, 70, 43, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#6D28D9';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 76, 65, 104, 12, 6, '#F59E0B', 4);
      drawCircle(ctx, 128, 48, 8, '#FACC15', 2.5);
      // Glowing miniature fusion-plasma lantern at right
      drawCircle(ctx, 193, 114, 21, 'rgba(168, 85, 247, 0.35)', 0);
      drawCircle(ctx, 193, 114, 16, '#8B5CF6', 3.5);
      drawCircle(ctx, 193, 114, 8, '#FEF08A', 2.5);
      break;
    }
    case 'qubit_prism': {
      // Electric-cyan quantum visor + golden quantum-qubit chandelier prism
      drawRoundRect(ctx, 76, 60, 104, 14, 7, '#0E7490', 4);
      drawRoundRect(ctx, 82, 72, 92, 18, 9, 'rgba(34, 211, 238, 0.85)', 3.5);
      drawCircle(ctx, 128, 66, 5, '#FACC15', 2);
      // Golden quantum-qubit prism at right
      ctx.beginPath();
      ctx.moveTo(193, 90);
      ctx.lineTo(211, 114);
      ctx.lineTo(193, 138);
      ctx.lineTo(175, 114);
      ctx.closePath();
      ctx.fillStyle = '#FACC15';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawCircle(ctx, 193, 114, 6, '#22D3EE', 2);
      break;
    }
    case 'farm_drone': {
      // Vertical-garden eco-cap + hovering mini watering drone
      drawRoundRect(ctx, 76, 66, 104, 12, 6, '#15803D', 4);
      drawRoundRect(ctx, 90, 40, 76, 28, 10, '#22C55E', 4.5);
      drawCircle(ctx, 128, 52, 8, '#F472B6', 2.5);
      // Hovering vertical-farm watering drone at right
      drawRoundRect(ctx, 174, 104, 38, 18, 8, '#EC4899', 3.5);
      drawRoundRect(ctx, 170, 96, 16, 6, 3, '#38BDF8', 2);
      drawRoundRect(ctx, 200, 96, 16, 6, 3, '#38BDF8', 2);
      drawCircle(ctx, 193, 113, 5, '#DCFCE7', 2);
      break;
    }
    case 'bio_sentinel': {
      // Sleek civic-health resilience visor + glowing biosurveillance shield badge
      drawRoundRect(ctx, 76, 62, 104, 14, 7, '#9D174D', 4);
      drawRoundRect(ctx, 82, 74, 92, 17, 8, 'rgba(236, 72, 153, 0.82)', 3.5);
      drawCircle(ctx, 128, 66, 5, '#38BDF8', 2);
      // Biosurveillance shield badge at right
      ctx.beginPath();
      ctx.moveTo(193, 92);
      ctx.lineTo(211, 102);
      ctx.lineTo(207, 128);
      ctx.lineTo(193, 140);
      ctx.lineTo(179, 128);
      ctx.lineTo(175, 102);
      ctx.closePath();
      ctx.fillStyle = '#06B6D4';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawCircle(ctx, 193, 114, 7, '#FEF08A', 2);
      break;
    }
    case 'geothermal_helm': {
      // 15-minute eco-metro helmet + glowing amber geothermal core cell
      ctx.beginPath();
      ctx.arc(128, 72, 43, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#F59E0B';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 76, 66, 104, 12, 6, '#15803D', 4);
      drawCircle(ctx, 128, 48, 8, '#FEF9C3', 2.5);
      // Glowing geothermal battery core at right
      drawRoundRect(ctx, 180, 94, 26, 42, 7, '#1E293B', 3.5);
      drawRoundRect(ctx, 185, 102, 16, 26, 4, '#F97316', 2);
      drawCircle(ctx, 193, 115, 5, '#FEF08A', 0);
      break;
    }
    case 'origami_keycard': {
      // Arctic archivist visor + unfolding golden origami solar-array & seed-vault keycard
      drawRoundRect(ctx, 76, 62, 104, 14, 7, '#0369A1', 4);
      drawRoundRect(ctx, 82, 74, 92, 17, 8, 'rgba(56, 189, 248, 0.82)', 3.5);
      drawCircle(ctx, 128, 66, 5, '#FACC15', 2);
      // Origami solar-array fold / Svalbard keycard at right
      drawRoundRect(ctx, 174, 96, 38, 34, 6, '#EAB308', 3.5);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(193, 96);
      ctx.lineTo(193, 130);
      ctx.moveTo(174, 113);
      ctx.lineTo(212, 113);
      ctx.stroke();
      drawCircle(ctx, 193, 113, 5, '#38BDF8', 2);
      break;
    }
    case 'steward_crown': {
      // Grand 1,000-Year Futurist-Steward crown + radiant Type-I horizon compass
      ctx.beginPath();
      ctx.arc(128, 70, 44, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#EAB308';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#6D28D9';
      ctx.stroke();
      drawRoundRect(ctx, 74, 65, 108, 12, 6, '#6D28D9', 4);
      drawCircle(ctx, 128, 46, 9, '#22D3EE', 2.5);
      // Radiant Type-I compass emblem at right
      drawCircle(ctx, 193, 114, 20, '#6D28D9', 4);
      drawCircle(ctx, 193, 114, 12, '#FEF08A', 2.5);
      drawCircle(ctx, 193, 114, 5, '#10B981', 0);
      break;
    }
    case 'gravity_compass': {
      // Bubble space helmet + glowing Schwarzschild gravity compass with amber accretion ring
      ctx.beginPath();
      ctx.arc(128, 72, 46, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = 'rgba(186, 230, 253, 0.42)';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = '#38BDF8';
      ctx.stroke();
      drawRoundRect(ctx, 74, 66, 108, 12, 6, '#1E1B4B', 4);
      drawCircle(ctx, 128, 46, 9, '#F59E0B', 3);
      // Schwarzschild gravity compass prop at right
      drawCircle(ctx, 193, 114, 21, '#F59E0B', 4);
      drawCircle(ctx, 193, 114, 12, '#0F0C29', 3);
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(193, 114, 24, 7, -0.35, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'horizon_visor': {
      // Sleek cosmic star-visor + translucent false-vacuum horizon bubble
      drawRoundRect(ctx, 76, 60, 104, 14, 7, '#172554', 4);
      drawRoundRect(ctx, 82, 72, 92, 18, 9, 'rgba(56, 189, 248, 0.82)', 3.5);
      drawCircle(ctx, 128, 66, 5, '#FEF08A', 2);
      // Iridescent cosmic horizon bubble at right
      drawCircle(ctx, 193, 112, 20, 'rgba(56, 189, 248, 0.55)', 3.5);
      drawCircle(ctx, 187, 105, 6, 'rgba(255, 255, 255, 0.85)', 0);
      drawCircle(ctx, 198, 118, 4, '#A855F7', 0);
      break;
    }
    case 'dyson_mirror': {
      // Golden solar-architect helmet + miniature hexagonal Dyson mirror tile
      ctx.beginPath();
      ctx.arc(128, 70, 42, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#EAB308';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 76, 65, 104, 12, 6, '#78350F', 4);
      drawCircle(ctx, 128, 48, 9, '#FEF08A', 2.5);
      // Hexagonal golden Dyson mirror tile prop at right
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const ang = (Math.PI / 3) * i - Math.PI / 6;
        const hx = 193 + Math.cos(ang) * 19;
        const hy = 114 + Math.sin(ang) * 19;
        if (i === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.fillStyle = '#FACC15';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawCircle(ctx, 193, 114, 6, '#FEF9C3', 2);
      break;
    }
    case 'venus_lantern': {
      // Interplanetary colony helmet + glowing Venus aerostat lantern
      ctx.beginPath();
      ctx.arc(128, 72, 43, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#F97316';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 76, 66, 104, 12, 6, '#9A3412', 4);
      drawCircle(ctx, 128, 48, 8, '#FED7AA', 2.5);
      // Glowing Venus aerostat cloud-balloon lantern at right
      drawCircle(ctx, 193, 104, 18, '#FACC15', 3.5);
      drawCircle(ctx, 193, 104, 10, '#FEF9C3', 0);
      drawRoundRect(ctx, 185, 124, 16, 14, 4, '#EA580C', 3);
      break;
    }
    case 'antimatter_orb': {
      // Neon-violet quantum spacetime visor + glowing magenta-cyan antimatter containment orb
      drawRoundRect(ctx, 76, 60, 104, 14, 7, '#4C1D95', 4);
      drawRoundRect(ctx, 82, 72, 92, 18, 9, 'rgba(168, 85, 247, 0.85)', 3.5);
      drawCircle(ctx, 128, 66, 5, '#22D3EE', 2);
      // Magnetic Penning-trap antimatter containment orb at right
      drawCircle(ctx, 193, 114, 21, 'rgba(34, 211, 238, 0.4)', 3.5);
      drawCircle(ctx, 193, 114, 11, '#EC4899', 3);
      drawCircle(ctx, 193, 114, 4, '#FFFFFF', 0);
      break;
    }
    case 'nebula_spectrometer': {
      // Celestial conservatory helmet + sparkling Neptune diamond-rain prism
      ctx.beginPath();
      ctx.arc(128, 70, 42, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#0891B2';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 76, 65, 104, 12, 6, '#164E63', 4);
      drawCircle(ctx, 128, 48, 8, '#A5F3FC', 2.5);
      // Sparkling cyan diamond crystal prop at right
      ctx.beginPath();
      ctx.moveTo(193, 92);
      ctx.lineTo(209, 112);
      ctx.lineTo(193, 134);
      ctx.lineTo(177, 112);
      ctx.closePath();
      ctx.fillStyle = '#38BDF8';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawCircle(ctx, 190, 108, 4, '#FFFFFF', 0);
      break;
    }
    case 'dart_shield': {
      // High-orbit planetary defense visor + DART kinetic-impactor deflector badge
      drawRoundRect(ctx, 76, 62, 104, 14, 7, '#064E3B', 4);
      drawRoundRect(ctx, 82, 74, 92, 17, 8, 'rgba(16, 185, 129, 0.85)', 3.5);
      drawCircle(ctx, 128, 66, 5, '#FACC15', 2);
      // Mini DART probe & orbital shield at right
      drawRoundRect(ctx, 176, 104, 34, 20, 6, '#10B981', 3.5);
      drawRoundRect(ctx, 187, 92, 12, 44, 4, '#38BDF8', 3);
      drawCircle(ctx, 193, 114, 6, '#FACC15', 2);
      break;
    }
    case 'ligo_scope': {
      // Grand Kardashev Summit gold-and-indigo helmet + LIGO laser-scope
      ctx.beginPath();
      ctx.arc(128, 70, 44, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#312E81';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#FACC15';
      ctx.stroke();
      drawRoundRect(ctx, 74, 65, 108, 12, 6, '#F59E0B', 4);
      drawCircle(ctx, 128, 46, 9, '#22D3EE', 2.5);
      // LIGO L-shaped laser interferometer scope at right
      drawRoundRect(ctx, 180, 92, 10, 42, 4, '#22D3EE', 3);
      drawRoundRect(ctx, 180, 124, 34, 10, 4, '#FACC15', 3);
      drawCircle(ctx, 185, 129, 6, '#FFFFFF', 2.5);
      break;
    }
    case 'ant_magnifier': {
      // Naturalist safari hat + glowing emerald ant-colony magnifying lens
      drawRoundRect(ctx, 72, 64, 112, 13, 6, '#D97706', 4);
      ctx.beginPath();
      ctx.arc(128, 66, 38, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#FDE68A';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 90, 56, 76, 9, 4, '#10B981', 3);
      // Glowing ant-colony magnifying lens at right
      drawRoundRect(ctx, 189, 124, 9, 28, 4, '#92400E', 3);
      drawCircle(ctx, 193, 108, 17, '#A7F3D0', 4);
      drawCircle(ctx, 193, 108, 9, '#10B981', 2);
      break;
    }
    case 'fossil_brush': {
      // Paleontologist field hat + amber fossil excavation brush
      drawRoundRect(ctx, 72, 64, 112, 13, 6, '#92400E', 4);
      drawRoundRect(ctx, 88, 40, 80, 26, 10, '#F59E0B', 4.5);
      drawRoundRect(ctx, 88, 56, 80, 8, 3, '#FEF3C7', 2.5);
      // Fossil brush at right
      drawRoundRect(ctx, 188, 112, 10, 34, 4, '#B45309', 3.5);
      drawRoundRect(ctx, 182, 92, 22, 22, 5, '#FDE68A', 3.5);
      drawRoundRect(ctx, 185, 108, 16, 6, 2, '#94A3B8', 2);
      break;
    }
    case 'deepsea_lantern': {
      // Deep-sea brass diving helmet + bioluminescent cyan lantern
      ctx.beginPath();
      ctx.arc(128, 68, 42, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#0E7490';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 78, 64, 100, 12, 6, '#F59E0B', 4);
      drawCircle(ctx, 128, 48, 11, '#22D3EE', 3.5);
      // Bioluminescent deep-sea lantern at right
      drawCircle(ctx, 192, 118, 22, 'rgba(34, 211, 238, 0.35)', 0);
      drawRoundRect(ctx, 178, 100, 28, 36, 9, '#A5F3FC', 3.5);
      drawRoundRect(ctx, 174, 94, 36, 9, 4, '#0E7490', 3);
      drawCircle(ctx, 192, 118, 7, '#06B6D4', 0);
      break;
    }
    case 'honeybee_compass': {
      // Sunlit naturalist cap + golden hexagonal honeybee solar compass
      drawRoundRect(ctx, 76, 66, 104, 12, 6, '#15803D', 4);
      drawRoundRect(ctx, 90, 40, 76, 28, 10, '#22C55E', 4.5);
      drawCircle(ctx, 128, 52, 8, '#FACC15', 2.5);
      // Golden honeybee solar compass at right
      drawCircle(ctx, 192, 114, 18, '#F59E0B', 4);
      drawCircle(ctx, 192, 114, 11, '#FEF9C3', 2.5);
      drawCircle(ctx, 192, 114, 4, '#EA580C', 0);
      break;
    }
    case 'story_torch': {
      // Warm ochre anthropologist headband + glowing campfire torch
      drawRoundRect(ctx, 76, 62, 104, 14, 7, '#EA580C', 4);
      drawCircle(ctx, 110, 69, 5, '#FEF08A', 2);
      drawCircle(ctx, 128, 69, 6, '#38BDF8', 2);
      drawCircle(ctx, 146, 69, 5, '#FEF08A', 2);
      // Storytelling torch at right
      drawRoundRect(ctx, 188, 110, 10, 36, 4, '#9A3412', 3.5);
      drawCircle(ctx, 193, 98, 14, '#F97316', 3.5);
      drawCircle(ctx, 193, 99, 7, '#FEF08A', 0);
      break;
    }
    case 'meaning_prism': {
      // Cozy modern indigo spectacles + cosmic sunrise meaning compass
      drawRoundRect(ctx, 76, 64, 104, 14, 6, '#4C1D95', 4);
      drawCircle(ctx, 108, 72, 15, '#A78BFA', 4);
      drawCircle(ctx, 148, 72, 15, '#F59E0B', 4);
      drawCircle(ctx, 108, 72, 7, '#EEF2FF', 2);
      drawCircle(ctx, 148, 72, 7, '#FEF3C7', 2);
      // Cosmic prism compass at right
      ctx.beginPath();
      ctx.moveTo(192, 92);
      ctx.lineTo(208, 118);
      ctx.lineTo(176, 118);
      ctx.closePath();
      ctx.fillStyle = '#8B5CF6';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawCircle(ctx, 192, 110, 5, '#FACC15', 0);
      break;
    }
    case 'magma_thermometer': {
      // Geophysics storm visor + glowing crimson-amber magma thermometer
      drawRoundRect(ctx, 76, 62, 104, 14, 7, '#1E1B4B', 4);
      drawRoundRect(ctx, 82, 74, 92, 18, 8, 'rgba(244, 63, 94, 0.85)', 3.5);
      drawCircle(ctx, 128, 66, 5, '#FACC15', 2);
      // Magma thermometer at right
      drawRoundRect(ctx, 187, 92, 12, 42, 6, '#F1F5F9', 3.5);
      drawRoundRect(ctx, 190, 106, 6, 26, 3, '#EF4444', 0);
      drawCircle(ctx, 193, 136, 10, '#EF4444', 3.5);
      break;
    }
    case 'biosphere_globe': {
      // Living-Earth Summit crown + miniature glass biosphere-in-a-bottle
      ctx.beginPath();
      ctx.arc(128, 72, 42, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#065F46';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#2DD4BF';
      ctx.stroke();
      drawRoundRect(ctx, 76, 66, 104, 12, 6, '#14B8A6', 4);
      drawCircle(ctx, 128, 48, 8, '#FACC15', 2.5);
      // Miniature glass biosphere terrarium at right
      drawCircle(ctx, 192, 114, 20, 'rgba(167, 243, 208, 0.85)', 4);
      drawCircle(ctx, 188, 118, 7, '#10B981', 2);
      drawCircle(ctx, 197, 115, 6, '#22C55E', 2);
      drawRoundRect(ctx, 182, 130, 20, 8, 3, '#92400E', 2.5);
      break;
    }
    case 'macrophage_shield': {
      // Luminous teal cellular explorer helmet + glowing macrophage patrol shield at right
      ctx.beginPath();
      ctx.arc(128, 72, 42, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#14B8A6';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 76, 66, 104, 12, 6, '#0F766E', 4);
      drawCircle(ctx, 128, 48, 8, '#FACC15', 3);
      // Macrophage patrol shield prop at right
      ctx.beginPath();
      ctx.moveTo(192, 92);
      ctx.lineTo(212, 102);
      ctx.lineTo(208, 128);
      ctx.lineTo(192, 142);
      ctx.lineTo(176, 128);
      ctx.lineTo(172, 102);
      ctx.closePath();
      ctx.fillStyle = '#2DD4BF';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawCircle(ctx, 192, 114, 8, '#FEF08A', 2.5);
      break;
    }
    case 'phage_visor': {
      // High-security violet bio-quarantine visor + icosahedral phage badge
      drawRoundRect(ctx, 76, 62, 104, 14, 7, '#4C1D95', 4);
      drawRoundRect(ctx, 82, 74, 92, 18, 8, 'rgba(139, 92, 246, 0.82)', 3.5);
      drawCircle(ctx, 128, 66, 5, '#38BDF8', 2);
      // Tiny crystal phage prop at right
      ctx.beginPath();
      ctx.moveTo(192, 94);
      ctx.lineTo(206, 106);
      ctx.lineTo(192, 118);
      ctx.lineTo(178, 106);
      ctx.closePath();
      ctx.fillStyle = '#A855F7';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 189, 118, 6, 18, 2, '#C084FC', 2.5);
      break;
    }
    case 'microbe_pipette': {
      // Emerald microbiome explorer cap + glowing culture pipette at right
      drawRoundRect(ctx, 76, 66, 104, 12, 6, '#047857', 4);
      drawRoundRect(ctx, 90, 40, 76, 28, 10, '#10B981', 4.5);
      drawCircle(ctx, 128, 52, 8, '#A7F3D0', 2.5);
      // Glowing pipette at right
      drawRoundRect(ctx, 186, 94, 12, 46, 5, '#34D399', 3.5);
      drawCircle(ctx, 192, 90, 9, '#F43F5E', 3);
      drawCircle(ctx, 192, 144, 4, '#22D3EE', 0);
      break;
    }
    case 'crispr_pipette': {
      // Sunlit double-helix headband + glowing turquoise/magenta CRISPR gene-editing pipette
      drawRoundRect(ctx, 78, 62, 100, 14, 7, '#0E7490', 4);
      drawCircle(ctx, 108, 69, 6, '#EC4899', 2);
      drawCircle(ctx, 128, 69, 6, '#22D3EE', 2);
      drawCircle(ctx, 148, 69, 6, '#FACC15', 2);
      // CRISPR molecular scalpel pipette at right
      drawRoundRect(ctx, 186, 92, 12, 48, 5, '#06B6D4', 3.5);
      drawRoundRect(ctx, 182, 86, 20, 12, 5, '#EC4899', 3);
      drawCircle(ctx, 192, 144, 5, '#FEF08A', 2);
      break;
    }
    case 'synapse_lantern': {
      // Twilight indigo neural halo + glowing golden neural synapse lantern at right
      drawRoundRect(ctx, 76, 62, 104, 13, 6, '#312E81', 4);
      drawCircle(ctx, 104, 68, 5, '#38BDF8', 2);
      drawCircle(ctx, 128, 68, 6, '#FACC15', 2);
      drawCircle(ctx, 152, 68, 5, '#38BDF8', 2);
      // Glowing synapse starlight lantern
      drawCircle(ctx, 192, 118, 20, 'rgba(250, 204, 21, 0.35)', 0);
      drawRoundRect(ctx, 178, 100, 28, 36, 9, '#FEF08A', 3.5);
      drawRoundRect(ctx, 174, 94, 36, 9, 4, '#312E81', 3);
      drawCircle(ctx, 192, 118, 7, '#38BDF8', 0);
      break;
    }
    case 'circadian_glasses': {
      // Sunrise-to-starlight circadian optical goggles
      drawRoundRect(ctx, 76, 64, 104, 14, 6, '#1E3A8A', 4);
      drawCircle(ctx, 108, 72, 16, '#F59E0B', 4.5);
      drawCircle(ctx, 148, 72, 16, '#38BDF8', 4.5);
      drawCircle(ctx, 108, 72, 8, '#FEF08A', 2.5);
      drawCircle(ctx, 148, 72, 8, '#E0F2FE', 2.5);
      break;
    }
    case 'bio_stethoscope': {
      // Crimson cardiac-rhythm cap + glowing teal/coral stethoscope around neck
      drawRoundRect(ctx, 76, 66, 104, 12, 6, '#BE123C', 4);
      drawRoundRect(ctx, 90, 40, 76, 28, 10, '#F43F5E', 4.5);
      drawCircle(ctx, 128, 52, 8, '#FFFFFF', 2.5);
      // Stethoscope chestpiece & tubing
      ctx.strokeStyle = '#0F766E';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(128, 152, 24, 0.15, Math.PI - 0.15);
      ctx.stroke();
      drawCircle(ctx, 128, 178, 10, '#2DD4BF', 3.5);
      drawCircle(ctx, 128, 178, 4, '#FFFFFF', 0);
      break;
    }
    case 'dna_wrench': {
      // Gleaming cyan-and-gold outer-barrier defense helmet + neon DNA repair wrench
      ctx.beginPath();
      ctx.arc(128, 72, 43, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#0F172A';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#FACC15';
      ctx.stroke();
      drawRoundRect(ctx, 76, 66, 104, 12, 6, '#06B6D4', 4);
      drawCircle(ctx, 128, 48, 8, '#FACC15', 2.5);
      // Glowing neon DNA repair wrench at right
      drawRoundRect(ctx, 187, 98, 10, 44, 4, '#22D3EE', 3.5);
      drawCircle(ctx, 192, 94, 13, '#FACC15', 3.5);
      drawCircle(ctx, 192, 89, 5, '#0F172A', 0);
      break;
    }
    case 'fintech_tablet': {
      // Modern emerald fintech cap + glowing compounding-chart tablet held at right
      drawRoundRect(ctx, 76, 66, 104, 12, 6, '#065F46', 4);
      drawRoundRect(ctx, 90, 40, 76, 28, 10, '#10B981', 4.5);
      drawRoundRect(ctx, 90, 56, 76, 8, 3, '#FACC15', 2.5);
      // Glowing fintech tablet
      drawRoundRect(ctx, 174, 98, 36, 44, 7, '#0F172A', 3.5);
      drawRoundRect(ctx, 179, 104, 26, 32, 4, '#ECFDF5', 2);
      ctx.strokeStyle = '#10B981';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(183, 130);
      ctx.quadraticCurveTo(192, 126, 201, 109);
      ctx.stroke();
      break;
    }
    case 'smoothie_apron': {
      // Warm orange entrepreneur barista cap + smoothie cafe apron bib
      ctx.beginPath();
      ctx.arc(128, 70, 40, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#F97316';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 78, 66, 100, 12, 6, '#EA580C', 4);
      // Cafe apron bib + smoothie cup emblem
      drawRoundRect(ctx, 102, 152, 52, 42, 8, '#EA580C', 4);
      drawRoundRect(ctx, 118, 162, 20, 22, 4, '#FEF08A', 2.5);
      drawRoundRect(ctx, 126, 154, 4, 10, 2, '#10B981', 0);
      break;
    }
    case 'circuit_goggles': {
      // Dark-PCB soldering goggles with glowing cyan LED lenses
      drawRoundRect(ctx, 76, 64, 104, 14, 6, '#0F172A', 4);
      drawCircle(ctx, 108, 72, 16, '#06B6D4', 4.5);
      drawCircle(ctx, 148, 72, 16, '#06B6D4', 4.5);
      drawCircle(ctx, 108, 72, 9, '#A5F3FC', 2.5);
      drawCircle(ctx, 148, 72, 9, '#A5F3FC', 2.5);
      drawCircle(ctx, 128, 64, 5, '#FACC15', 2);
      break;
    }
    case 'cipher_wheel': {
      // Cryptanalyst slate beret + gleaming brass modular cipher wheel at right
      ctx.beginPath();
      ctx.ellipse(128, 56, 48, 22, -0.08, 0, Math.PI * 2);
      ctx.fillStyle = '#1E293B';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 84, 64, 88, 9, 4, '#D97706', 3);
      // Brass cipher wheel prop
      drawCircle(ctx, 194, 118, 19, '#F59E0B', 4);
      drawCircle(ctx, 194, 118, 11, '#1E293B', 3);
      drawCircle(ctx, 194, 118, 4, '#FEF08A', 0);
      break;
    }
    case 'data_visor': {
      // Indigo data-scientist holographic bell-curve visor
      drawRoundRect(ctx, 76, 62, 104, 14, 7, '#312E81', 4);
      drawRoundRect(ctx, 82, 74, 92, 18, 8, 'rgba(99, 102, 241, 0.82)', 3.5);
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(92, 87);
      ctx.quadraticCurveTo(128, 73, 164, 87);
      ctx.stroke();
      break;
    }
    case 'pilot_headset': {
      // Backcountry vector navigator aviation headset + sky-blue boom mic
      ctx.beginPath();
      ctx.arc(128, 78, 48, Math.PI * 1.05, -0.05);
      ctx.strokeStyle = '#0369A1';
      ctx.lineWidth = 8;
      ctx.stroke();
      drawRoundRect(ctx, 70, 88, 18, 36, 8, '#0284C7', 4);
      drawRoundRect(ctx, 168, 88, 18, 36, 8, '#0284C7', 4);
      drawCircle(ctx, 79, 106, 5, '#FACC15', 2);
      drawCircle(ctx, 177, 106, 5, '#FACC15', 2);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(176, 118);
      ctx.quadraticCurveTo(160, 134, 140, 128);
      ctx.stroke();
      drawCircle(ctx, 138, 128, 5, '#38BDF8', 2);
      break;
    }
    case 'drone_controller': {
      // Twilight drone-choreographer neon headband + dual-stick flight controller
      drawRoundRect(ctx, 78, 64, 100, 13, 6, '#312E81', 4);
      drawCircle(ctx, 108, 70, 5, '#38BDF8', 2);
      drawCircle(ctx, 128, 70, 5, '#A855F7', 2);
      drawCircle(ctx, 148, 70, 5, '#F472B6', 2);
      // Handheld dual-stick drone controller at right
      drawRoundRect(ctx, 174, 106, 38, 28, 8, '#1E293B', 3.5);
      drawCircle(ctx, 184, 120, 5, '#38BDF8', 2);
      drawCircle(ctx, 202, 120, 5, '#F472B6', 2);
      break;
    }
    case 'eco_hardhat': {
      // Green-tech & civil engineering safety hard hat with emerald leaf emblem
      ctx.beginPath();
      ctx.arc(128, 74, 44, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#FACC15';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 74, 68, 108, 12, 6, '#EAB308', 4);
      drawCircle(ctx, 128, 48, 11, '#16A34A', 3);
      drawCircle(ctx, 128, 48, 4, '#FEF08A', 0);
      break;
    }
    case 'pid_wrench': {
      // Robotics & shop mechanic cap + gleaming steel wrench at right
      drawRoundRect(ctx, 76, 66, 104, 12, 6, '#334155', 4);
      drawRoundRect(ctx, 90, 42, 76, 26, 9, '#F97316', 4.5);
      drawRoundRect(ctx, 90, 56, 76, 8, 3, '#38BDF8', 2.5);
      // Steel shop wrench held at right
      drawRoundRect(ctx, 188, 96, 10, 46, 4, '#CBD5E1', 3.5);
      drawCircle(ctx, 193, 92, 12, '#94A3B8', 3.5);
      drawCircle(ctx, 193, 88, 5, '#FFFFFF', 0);
      break;
    }
    case 'mission_commander': {
      // Grand 700th IXL Mastery Command Hub gold-and-cobalt commander crown + badge
      drawRoundRect(ctx, 74, 66, 108, 13, 6, '#1E293B', 4);
      drawRoundRect(ctx, 90, 36, 76, 32, 10, '#EA580C', 4.5);
      drawRoundRect(ctx, 90, 54, 76, 10, 3, '#FACC15', 2.5);
      drawCircle(ctx, 128, 44, 8, '#38BDF8', 2.5);
      // Glowing 700 Mission Commander badge on chest
      drawRoundRect(ctx, 134, 156, 28, 28, 7, '#0F172A', 3);
      drawCircle(ctx, 148, 170, 8, '#FACC15', 2);
      break;
    }
    case 'speechwriter_headset': {
      // Rhetoric War-Room sleek civic headset + luminous golden triangle lapel badge
      ctx.beginPath();
      ctx.arc(128, 78, 48, Math.PI * 1.05, -0.05);
      ctx.strokeStyle = '#0369A1';
      ctx.lineWidth = 8;
      ctx.stroke();
      drawRoundRect(ctx, 70, 88, 18, 36, 8, '#0284C7', 4);
      drawRoundRect(ctx, 168, 88, 18, 36, 8, '#0284C7', 4);
      drawCircle(ctx, 79, 106, 5, '#38BDF8', 2);
      drawCircle(ctx, 177, 106, 5, '#38BDF8', 2);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(176, 118);
      ctx.quadraticCurveTo(160, 134, 140, 128);
      ctx.stroke();
      drawCircle(ctx, 138, 128, 5, '#FACC15', 2);
      // Glowing rhetorical triangle badge on coat
      ctx.beginPath();
      ctx.moveTo(148, 156);
      ctx.lineTo(159, 176);
      ctx.lineTo(137, 176);
      ctx.closePath();
      ctx.fillStyle = '#FACC15';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      break;
    }
    case 'elizabethan_quill': {
      // Velvet crimson-and-amber Elizabethan playwright beret + golden feather quill at right
      ctx.beginPath();
      ctx.ellipse(128, 56, 50, 23, -0.08, 0, Math.PI * 2);
      ctx.fillStyle = '#92400E';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 84, 64, 88, 10, 5, '#FACC15', 3);
      // Golden Elizabethan feather quill held at right
      ctx.save();
      ctx.translate(192, 106);
      ctx.rotate(0.28);
      ctx.beginPath();
      ctx.ellipse(0, -14, 11, 28, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#FEF08A';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, -3, 6, 6, 32, 3, '#D97706', 2.5);
      ctx.restore();
      break;
    }
    case 'sat_stopwatch': {
      // Sleek dark-slate & cyan SAT/ACT strategist visor + handheld pace stopwatch
      drawRoundRect(ctx, 76, 62, 104, 14, 7, '#0F172A', 4);
      drawRoundRect(ctx, 84, 74, 88, 16, 8, 'rgba(6, 182, 212, 0.78)', 3.5);
      drawCircle(ctx, 128, 66, 5, '#22D3EE', 2);
      // Strategist stopwatch at right
      drawRoundRect(ctx, 188, 92, 12, 10, 3, '#0891B2', 2.5);
      drawCircle(ctx, 194, 118, 18, '#0F172A', 4);
      drawCircle(ctx, 194, 118, 12, '#ECFEFF', 2);
      ctx.strokeStyle = '#06B6D4';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(194, 118);
      ctx.lineTo(194, 109);
      ctx.moveTo(194, 118);
      ctx.lineTo(202, 118);
      ctx.stroke();
      break;
    }
    case 'typographer_loupe': {
      // Black-and-amber executive print cap + brass typographer loupe over right eye
      drawRoundRect(ctx, 74, 66, 108, 12, 6, '#1E293B', 4);
      drawRoundRect(ctx, 90, 40, 76, 28, 10, '#D97706', 4.5);
      drawRoundRect(ctx, 90, 56, 76, 9, 3, '#FEF08A', 2.5);
      drawCircle(ctx, 148, 105, 16, '#F59E0B', 4.5);
      drawCircle(ctx, 148, 105, 9, '#FFFBEB', 2.5);
      drawCircle(ctx, 144, 101, 3, '#FFFFFF', 0);
      break;
    }
    case 'socratic_mug': {
      // Collegiate emerald-and-tweed scholar cap + steaming Socratic seminar mug at right
      ctx.beginPath();
      ctx.ellipse(128, 58, 48, 22, -0.06, 0, Math.PI * 2);
      ctx.fillStyle = '#065F46';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 82, 66, 92, 10, 5, '#10B981', 3.5);
      // Warm seminar ceramic coffee mug held at right
      drawRoundRect(ctx, 178, 108, 28, 30, 6, '#FEF3C7', 3.5);
      ctx.beginPath();
      ctx.arc(206, 123, 8, -Math.PI / 2, Math.PI / 2);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 4;
      ctx.stroke();
      drawRoundRect(ctx, 182, 114, 20, 8, 3, '#059669', 0);
      break;
    }
    case 'dramaturg_remote': {
      // Obsidian-and-violet Deep Craft beret + glowing 3D spotlight cue remote
      ctx.beginPath();
      ctx.ellipse(128, 56, 50, 23, -0.08, 0, Math.PI * 2);
      ctx.fillStyle = '#2E1065';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawCircle(ctx, 128, 52, 8, '#FACC15', 2.5);
      // Stagecraft spotlight cue remote at right
      drawRoundRect(ctx, 180, 102, 26, 40, 7, '#1E293B', 3.5);
      drawCircle(ctx, 193, 114, 5, '#F43F5E', 0);
      drawCircle(ctx, 187, 128, 4, '#38BDF8', 0);
      drawCircle(ctx, 199, 128, 4, '#FACC15', 0);
      break;
    }
    case 'investigative_press_pass': {
      // Newsroom reporter fedora + bright cyan-and-crimson PRESS lanyard pass
      drawRoundRect(ctx, 68, 68, 120, 12, 6, '#0F172A', 4);
      drawRoundRect(ctx, 90, 38, 76, 32, 10, '#1E293B', 4.5);
      drawRoundRect(ctx, 90, 58, 76, 9, 3, '#E11D48', 2.5);
      drawRoundRect(ctx, 134, 42, 24, 18, 3, '#FFFFFF', 2.5);
      // Glowing PRESS badge on chest
      drawRoundRect(ctx, 134, 156, 26, 30, 5, '#FFFFFF', 3);
      drawRoundRect(ctx, 137, 159, 20, 9, 2, '#E11D48', 0);
      drawRoundRect(ctx, 138, 172, 18, 8, 2, '#38BDF8', 0);
      break;
    }
    case 'flagship_dossier_crown': {
      // Flagship Synthesis gold-and-navy laureate cap + illuminated special-report dossier
      drawRoundRect(ctx, 74, 66, 108, 13, 6, '#1E3A8A', 4);
      drawRoundRect(ctx, 90, 38, 76, 30, 10, '#EA580C', 4.5);
      drawRoundRect(ctx, 90, 56, 76, 9, 3, '#FACC15', 2.5);
      drawCircle(ctx, 128, 47, 7, '#FEF08A', 2.5);
      // Illuminated Flagship Dossier folder at right
      drawRoundRect(ctx, 174, 102, 34, 40, 6, '#1E293B', 3.5);
      drawRoundRect(ctx, 179, 108, 24, 10, 3, '#F59E0B', 0);
      drawRoundRect(ctx, 179, 122, 24, 14, 3, '#38BDF8', 0);
      break;
    }
    case 'archaeologist_brush': {
      // Field-expedition khaki pith hat + golden archaeologist dusting brush at right
      drawRoundRect(ctx, 62, 68, 132, 12, 6, '#D97706', 4.5);
      ctx.beginPath();
      ctx.arc(128, 70, 38, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#F59E0B';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 88, 60, 80, 9, 4, '#78350F', 3);
      // Dusting brush held at right
      drawRoundRect(ctx, 188, 108, 10, 40, 4, '#92400E', 3);
      drawRoundRect(ctx, 182, 86, 22, 24, 6, '#FEF08A', 3.5);
      break;
    }
    case 'locksmith_loupe': {
      // Brass locksmith cap + magnifying jeweler's loupe over right eye
      drawRoundRect(ctx, 76, 66, 104, 12, 6, '#334155', 4);
      drawRoundRect(ctx, 92, 40, 72, 28, 10, '#475569', 4.5);
      drawRoundRect(ctx, 92, 56, 72, 9, 3, '#D97706', 2.5);
      // Brass jeweler's loupe on right eye
      drawCircle(ctx, 148, 105, 16, '#F59E0B', 4.5);
      drawCircle(ctx, 148, 105, 9, '#BAE6FD', 2.5);
      drawCircle(ctx, 144, 101, 3, '#FFFFFF', 0);
      break;
    }
    case 'typographer_apron': {
      // Dark-slate master typographer cap + brass-buckled apron bib
      ctx.beginPath();
      ctx.ellipse(128, 58, 48, 22, -0.08, 0, Math.PI * 2);
      ctx.fillStyle = '#1E293B';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 84, 66, 88, 9, 4, '#F59E0B', 3);
      // Typographer apron bib
      drawRoundRect(ctx, 102, 152, 52, 42, 8, '#334155', 4);
      drawRoundRect(ctx, 114, 164, 28, 16, 4, '#F59E0B', 2.5);
      break;
    }
    case 'theater_headphones': {
      // Velvet-crimson theatrical stagecraft headset + cue mic
      ctx.beginPath();
      ctx.arc(128, 78, 48, Math.PI * 1.05, -0.05);
      ctx.strokeStyle = '#9F1239';
      ctx.lineWidth = 8;
      ctx.stroke();
      drawRoundRect(ctx, 70, 88, 18, 36, 8, '#BE123C', 4);
      drawRoundRect(ctx, 168, 88, 18, 36, 8, '#BE123C', 4);
      drawCircle(ctx, 79, 106, 5, '#FACC15', 2);
      drawCircle(ctx, 177, 106, 5, '#FACC15', 2);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(176, 118);
      ctx.quadraticCurveTo(160, 134, 142, 128);
      ctx.stroke();
      drawCircle(ctx, 140, 128, 5, '#F43F5E', 2);
      break;
    }
    case 'bouncer_sunglasses': {
      // Retro-neon Logic Lounge purple-and-gold cap + dark shades
      drawRoundRect(ctx, 76, 66, 104, 12, 6, '#1E1B4B', 4);
      drawRoundRect(ctx, 90, 42, 76, 26, 9, '#7C3AED', 4.5);
      drawRoundRect(ctx, 90, 56, 76, 8, 3, '#FACC15', 2.5);
      // Cool neon-rimmed sunglasses
      drawRoundRect(ctx, 88, 94, 36, 22, 7, '#0F172A', 3.5);
      drawRoundRect(ctx, 132, 94, 36, 22, 7, '#0F172A', 3.5);
      drawRoundRect(ctx, 122, 100, 12, 5, 2, '#FACC15', 0);
      break;
    }
    case 'telescope_lens': {
      // Midnight-indigo observatory beret + glowing brass telescope lens prop
      ctx.beginPath();
      ctx.ellipse(128, 56, 50, 23, -0.06, 0, Math.PI * 2);
      ctx.fillStyle = '#312E81';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawCircle(ctx, 128, 52, 8, '#FACC15', 2.5);
      // Brass handheld telescope at right
      ctx.save();
      ctx.translate(192, 114);
      ctx.rotate(-0.45);
      drawRoundRect(ctx, -10, -28, 20, 52, 6, '#D97706', 3.5);
      drawRoundRect(ctx, -13, -32, 26, 10, 4, '#38BDF8', 3);
      ctx.restore();
      break;
    }
    case 'red_pencil_visor': {
      // Classic green/crimson Chief Editor's newsroom eyeshade visor + red pencil behind ear
      drawRoundRect(ctx, 76, 64, 104, 13, 6, '#DC2626', 4);
      drawRoundRect(ctx, 84, 75, 88, 15, 7, 'rgba(239, 68, 68, 0.72)', 3.5);
      // Red copy-editing pencil tucked at right
      ctx.save();
      ctx.translate(188, 106);
      ctx.rotate(0.32);
      drawRoundRect(ctx, -5, -24, 10, 48, 3, '#EF4444', 3);
      drawRoundRect(ctx, -5, -28, 10, 8, 2, '#FDE68A', 2.5);
      ctx.restore();
      break;
    }
    case 'bakery_toque': {
      // Pastel mint-trimmed word-bakery chef toque + cookie stamp held at right
      drawCircle(ctx, 104, 48, 22, '#FFFFFF');
      drawCircle(ctx, 152, 48, 22, '#FFFFFF');
      drawCircle(ctx, 128, 36, 26, '#FFFFFF');
      drawRoundRect(ctx, 94, 54, 68, 24, 8, '#FFFBEB');
      drawRoundRect(ctx, 94, 68, 68, 9, 4, '#34D399', 2.5);
      // Cookie stamp prop
      drawCircle(ctx, 192, 118, 16, '#F59E0B', 4);
      drawCircle(ctx, 192, 118, 9, '#FEF3C7', 2.5);
      break;
    }
    case 'lantern_goggles': {
      // Twilight lantern apprentice goggles + glowing golden 'e' crystal lantern
      drawRoundRect(ctx, 80, 66, 96, 12, 6, '#312E81', 4);
      drawCircle(ctx, 108, 72, 15, '#F59E0B', 4);
      drawCircle(ctx, 148, 72, 15, '#F59E0B', 4);
      drawCircle(ctx, 108, 72, 8, '#FEF08A', 2.5);
      drawCircle(ctx, 148, 72, 8, '#FEF08A', 2.5);
      // Glowing amber lantern held at right
      drawRoundRect(ctx, 178, 100, 28, 38, 9, '#FEF08A', 3.5);
      drawRoundRect(ctx, 174, 94, 36, 9, 4, '#312E81', 3);
      drawCircle(ctx, 192, 119, 7, '#F59E0B', 0);
      break;
    }
    case 'drum_major_shako': {
      // Festive red-and-gold marching drumline shako hat with tall golden plume
      drawRoundRect(ctx, 76, 66, 104, 12, 6, '#1E293B', 4);
      drawRoundRect(ctx, 92, 34, 72, 34, 9, '#DC2626', 4.5);
      drawRoundRect(ctx, 92, 54, 72, 9, 3, '#FACC15', 2.5);
      drawCircle(ctx, 128, 22, 12, '#FDE047', 3.5);
      // Drumstick held at right
      drawRoundRect(ctx, 188, 86, 8, 56, 4, '#D97706', 3);
      drawCircle(ctx, 192, 84, 7, '#FFFBEB', 3);
      break;
    }
    case 'telegraph_visor': {
      // Vintage green-tinted telegraph operator visor + brass plug
      drawRoundRect(ctx, 76, 62, 104, 14, 7, '#065F46', 4);
      drawRoundRect(ctx, 84, 74, 88, 16, 8, 'rgba(52, 211, 153, 0.72)', 3.5);
      drawCircle(ctx, 128, 66, 6, '#F59E0B', 2.5);
      break;
    }
    case 'theater_clipboard': {
      // Velvet director beret + glowing script clipboard at right hand
      ctx.beginPath();
      ctx.ellipse(124, 58, 48, 22, -0.12, 0, Math.PI * 2);
      ctx.fillStyle = '#E11D48';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 84, 66, 88, 9, 4, '#FACC15', 3);
      // Script clipboard
      drawRoundRect(ctx, 176, 98, 34, 44, 6, '#9F1239', 3.5);
      drawRoundRect(ctx, 181, 105, 24, 32, 3, '#FFFBEB', 2);
      drawRoundRect(ctx, 186, 94, 14, 9, 3, '#FACC15', 2.5);
      break;
    }
    case 'press_badge_hat': {
      // Newsroom reporter fedora with tucked white PRESS card
      drawRoundRect(ctx, 70, 68, 116, 12, 6, '#1E293B', 4);
      drawRoundRect(ctx, 92, 38, 72, 32, 10, '#334155', 4.5);
      drawRoundRect(ctx, 92, 58, 72, 9, 3, '#0284C7', 2.5);
      // Tucked PRESS badge card
      drawRoundRect(ctx, 134, 42, 24, 18, 3, '#FFFFFF', 2.5);
      break;
    }
    case 'garden_sunhat': {
      // Sunny editorial gardener straw sunhat with blooming flower
      drawRoundRect(ctx, 56, 68, 144, 14, 7, '#FDE047', 4.5);
      ctx.beginPath();
      ctx.arc(128, 70, 38, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#FACC15';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 88, 60, 80, 9, 4, '#16A34A', 3);
      drawCircle(ctx, 160, 56, 10, '#F472B6', 3);
      drawCircle(ctx, 160, 56, 4, '#FEF08A', 0);
      break;
    }
    case 'detective_magnifier': {
      // Cozy storybook detective cap + glowing amber magnifying glass
      ctx.beginPath();
      ctx.ellipse(128, 58, 48, 22, -0.05, 0, Math.PI * 2);
      ctx.fillStyle = '#78350F';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 78, 66, 100, 10, 5, '#D97706', 3.5);
      // Amber magnifying glass at right
      drawRoundRect(ctx, 190, 122, 10, 30, 4, '#78350F', 3);
      drawCircle(ctx, 194, 105, 17, '#FDE68A', 4.5);
      drawCircle(ctx, 189, 100, 5, '#FFFFFF', 0);
      break;
    }
    case 'judge_gavel': {
      // Neoclassical magistrate cap + wooden judge's gavel at right hand
      drawRoundRect(ctx, 76, 64, 104, 13, 6, '#1E293B', 4);
      drawRoundRect(ctx, 90, 40, 76, 26, 10, '#1D4ED8', 4.5);
      drawRoundRect(ctx, 90, 56, 76, 8, 3, '#FACC15', 2.5);
      // Wooden gavel held at right
      drawRoundRect(ctx, 188, 102, 10, 44, 4, '#92400E', 3.5);
      drawRoundRect(ctx, 174, 88, 38, 18, 6, '#B45309', 4);
      drawRoundRect(ctx, 188, 88, 10, 18, 2, '#FACC15', 2);
      break;
    }
    case 'fact_loupe': {
      // Press / diplomatic cap + magnifying glass held at right hand
      ctx.beginPath();
      ctx.ellipse(128, 58, 46, 20, -0.06, 0, Math.PI * 2);
      ctx.fillStyle = '#0284C7';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 84, 66, 88, 10, 5, '#F8FAFC', 3);
      // Fact-checker magnifying glass
      drawRoundRect(ctx, 190, 122, 10, 30, 4, '#334155', 3);
      drawCircle(ctx, 194, 106, 17, '#BAE6FD', 4.5);
      drawCircle(ctx, 189, 101, 5, '#FFFFFF', 0);
      break;
    }
    case 'market_clipboard': {
      // Sunlit bazaar visor cap + market clipboard at right hand
      drawRoundRect(ctx, 76, 66, 104, 12, 6, '#D97706', 4);
      ctx.beginPath();
      ctx.arc(128, 68, 38, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#F59E0B';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      // Market clipboard with chart lines
      drawRoundRect(ctx, 176, 98, 34, 44, 6, '#B45309', 3.5);
      drawRoundRect(ctx, 181, 105, 24, 32, 3, '#FFFBEB', 2);
      drawRoundRect(ctx, 186, 94, 14, 9, 3, '#64748B', 2.5);
      ctx.strokeStyle = '#16A34A';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(185, 130);
      ctx.lineTo(193, 120);
      ctx.lineTo(201, 112);
      ctx.stroke();
      break;
    }
    case 'banker_spectacles': {
      // Swiss central-banker cap + brass spectacles
      drawRoundRect(ctx, 74, 66, 108, 12, 6, '#065F46', 4);
      drawRoundRect(ctx, 92, 38, 72, 30, 10, '#047857', 4.5);
      drawRoundRect(ctx, 92, 56, 72, 9, 3, '#FACC15', 2.5);
      // Central banker brass spectacles
      drawCircle(ctx, 108, 105, 15, 'rgba(254, 249, 195, 0.55)', 4);
      drawCircle(ctx, 148, 105, 15, 'rgba(254, 249, 195, 0.55)', 4);
      ctx.strokeStyle = '#B45309';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(123, 105);
      ctx.lineTo(133, 105);
      ctx.stroke();
      break;
    }
    case 'cartographer_compass': {
      // Wide-brim explorer hat + brass cartographer compass at right hand
      drawRoundRect(ctx, 64, 68, 128, 12, 6, '#0F766E', 4.5);
      ctx.beginPath();
      ctx.arc(128, 70, 38, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#0D9488';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 88, 60, 80, 9, 4, '#FACC15', 3);
      // Brass compass dial held at right
      drawCircle(ctx, 194, 116, 17, '#F59E0B', 4);
      drawCircle(ctx, 194, 116, 11, '#FFFBEB', 2.5);
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(194, 107);
      ctx.lineTo(194, 125);
      ctx.stroke();
      break;
    }
    case 'gis_tablet': {
      // Urbanist headset + glowing GIS map tablet at right hand
      ctx.beginPath();
      ctx.arc(128, 76, 46, Math.PI * 1.05, -0.05);
      ctx.strokeStyle = '#15803D';
      ctx.lineWidth = 8;
      ctx.stroke();
      drawRoundRect(ctx, 72, 90, 16, 32, 7, '#22C55E', 4);
      drawRoundRect(ctx, 168, 90, 16, 32, 7, '#22C55E', 4);
      // Glowing GIS tablet
      drawRoundRect(ctx, 174, 98, 38, 44, 7, '#1E293B', 3.5);
      drawRoundRect(ctx, 180, 104, 26, 32, 4, '#38BDF8', 2);
      drawCircle(ctx, 193, 120, 6, '#4ADE80', 2);
      break;
    }
    case 'civic_hardhat': {
      // STEM & Society clean-energy engineer hard hat with lightning emblem
      ctx.beginPath();
      ctx.arc(128, 74, 44, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#FACC15';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 74, 68, 108, 12, 6, '#EAB308', 4);
      drawCircle(ctx, 128, 48, 10, '#0D9488', 3);
      break;
    }
    case 'mars_helmet': {
      // Red-Sand Mars mission / Grand Olympiad clear dome helmet with gold visor rim
      ctx.beginPath();
      ctx.arc(128, 98, 56, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(186, 230, 253, 0.34)';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#EA580C';
      ctx.stroke();
      drawRoundRect(ctx, 84, 52, 88, 12, 6, '#FACC15', 3.5);
      drawCircle(ctx, 178, 78, 7, '#38BDF8', 2.5);
      break;
    }
    case 'colonial_tricorn': {
      // Colonial tricorn hat + parchment ledger at right hand
      ctx.beginPath();
      ctx.moveTo(72, 72);
      ctx.quadraticCurveTo(128, 32, 184, 72);
      ctx.lineTo(170, 82);
      ctx.lineTo(86, 82);
      ctx.closePath();
      ctx.fillStyle = '#1E3A8A';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 86, 66, 84, 10, 5, '#FACC15', 3);
      // Colonial parchment ledger held at right
      drawRoundRect(ctx, 178, 102, 30, 38, 6, '#FEF3C7', 3.5);
      ctx.strokeStyle = '#92400E';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(184, 114);
      ctx.lineTo(202, 114);
      ctx.moveTo(184, 124);
      ctx.lineTo(200, 124);
      ctx.stroke();
      break;
    }
    case 'ink_roller': {
      // Printer's cloth cap + ink brayer roller at right hand
      ctx.beginPath();
      ctx.ellipse(128, 58, 46, 20, -0.06, 0, Math.PI * 2);
      ctx.fillStyle = '#78350F';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 82, 66, 92, 10, 5, '#F59E0B', 3);
      // Ink roller handle & cylinder
      drawRoundRect(ctx, 188, 112, 10, 34, 4, '#B45309', 3);
      drawRoundRect(ctx, 174, 98, 38, 16, 6, '#1E293B', 3.5);
      break;
    }
    case 'canal_lever': {
      // Civil engineer cap + wooden canal-lock lever at right
      drawRoundRect(ctx, 80, 64, 96, 14, 6, '#0F766E', 4);
      ctx.beginPath();
      ctx.arc(128, 66, 38, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#14B8A6';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      // Wooden canal-lock lever
      drawRoundRect(ctx, 186, 76, 12, 72, 5, '#B45309', 3.5);
      drawCircle(ctx, 192, 76, 9, '#FACC15', 3);
      break;
    }
    case 'rail_lantern': {
      // Conductor / stationmaster cap + glowing twilight lantern at right
      drawRoundRect(ctx, 76, 66, 104, 13, 6, '#1E293B', 4);
      drawRoundRect(ctx, 90, 42, 76, 26, 8, '#334155', 4.5);
      drawRoundRect(ctx, 90, 58, 76, 8, 3, '#FACC15', 2.5);
      // Glowing lantern
      drawRoundRect(ctx, 178, 104, 28, 36, 8, '#FEF08A', 3.5);
      drawRoundRect(ctx, 174, 98, 36, 9, 4, '#475569', 3);
      drawCircle(ctx, 192, 122, 7, '#F97316', 0);
      break;
    }
    case 'ranger_badge': {
      // National Park wide-brim campaign hat + brass ranger badge on coat
      drawRoundRect(ctx, 64, 68, 128, 12, 6, '#166534', 4.5);
      ctx.beginPath();
      ctx.moveTo(92, 68);
      ctx.lineTo(106, 36);
      ctx.lineTo(150, 36);
      ctx.lineTo(164, 68);
      ctx.closePath();
      ctx.fillStyle = '#15803D';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 92, 58, 72, 9, 4, '#F59E0B', 3);
      // Brass ranger shield badge on chest
      drawCircle(ctx, 146, 166, 10, '#FACC15', 3);
      break;
    }
    case 'nasa_headset': {
      // 1960s NASA flight-director headset with glowing telemetry mic
      ctx.beginPath();
      ctx.arc(128, 78, 48, Math.PI * 1.05, -0.05);
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 8;
      ctx.stroke();
      drawRoundRect(ctx, 70, 90, 18, 34, 8, '#2563EB', 4);
      drawRoundRect(ctx, 168, 90, 18, 34, 8, '#2563EB', 4);
      drawCircle(ctx, 79, 107, 5, '#38BDF8', 2);
      drawCircle(ctx, 177, 107, 5, '#38BDF8', 2);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(176, 118);
      ctx.quadraticCurveTo(160, 134, 140, 128);
      ctx.stroke();
      drawCircle(ctx, 138, 128, 5, '#FACC15', 2);
      break;
    }
    case 'tricolor_cockade': {
      // Revolutionary hat with blue-white-red tricolor cockade rosette
      ctx.beginPath();
      ctx.ellipse(128, 58, 48, 22, -0.05, 0, Math.PI * 2);
      ctx.fillStyle = '#1E293B';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawCircle(ctx, 152, 54, 15, '#DC2626', 3.5);
      drawCircle(ctx, 152, 54, 10, '#FFFFFF', 2);
      drawCircle(ctx, 152, 54, 5, '#2563EB', 0);
      break;
    }
    case 'treaty_portfolio': {
      // Civic diplomat cap + sealed treaty portfolio at right hand
      drawRoundRect(ctx, 78, 66, 100, 12, 6, '#1E3A8A', 4);
      drawRoundRect(ctx, 94, 42, 68, 26, 9, '#2563EB', 4.5);
      drawRoundRect(ctx, 94, 58, 68, 8, 3, '#FACC15', 2.5);
      // Treaty portfolio with gold ribbon seal
      drawRoundRect(ctx, 176, 108, 34, 30, 6, '#92400E', 3.5);
      drawCircle(ctx, 193, 123, 6, '#FACC15', 2);
      break;
    }
    case 'reed_rod': {
      // River-valley linen headband + reed surveying rod held at right
      drawRoundRect(ctx, 82, 64, 92, 13, 6, '#D97706', 4);
      drawCircle(ctx, 128, 70, 7, '#0EA5E9', 2.5);
      // Reed surveying rod with measurement notches
      drawRoundRect(ctx, 190, 62, 10, 88, 5, '#CA8A04', 3.5);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.5;
      for (let ry = 78; ry <= 134; ry += 16) {
        ctx.beginPath();
        ctx.moveTo(190, ry);
        ctx.lineTo(200, ry);
        ctx.stroke();
      }
      break;
    }
    case 'papyrus_scroll': {
      // Ancient scribe nemes-band + rolled papyrus scroll at right hand
      drawRoundRect(ctx, 82, 62, 92, 15, 7, '#1D4ED8', 4);
      drawRoundRect(ctx, 86, 66, 84, 5, 2, '#FACC15', 0);
      // Rolled papyrus scroll with wax tie
      drawRoundRect(ctx, 180, 96, 26, 44, 9, '#FEF3C7', 3.5);
      drawRoundRect(ctx, 178, 114, 30, 8, 4, '#DC2626', 2.5);
      break;
    }
    case 'laurel_wreath': {
      // Classical Mediterranean golden-green laurel wreath crown
      ctx.strokeStyle = '#16A34A';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(128, 76, 44, Math.PI * 1.12, -0.12);
      ctx.stroke();
      for (let i = 0; i < 7; i++) {
        const a = Math.PI * 1.15 + (i / 6) * (Math.PI * 0.7);
        const lx = 128 + Math.cos(a) * 44;
        const ly = 76 + Math.sin(a) * 44;
        drawCircle(ctx, lx, ly, 7, i % 2 === 0 ? '#22C55E' : '#FACC15', 2.5);
      }
      break;
    }
    case 'jade_headdress': {
      // Mesoamerican & Andean jade band with vibrant emerald quetzal plumes
      drawRoundRect(ctx, 82, 64, 92, 14, 7, '#059669', 4);
      drawCircle(ctx, 128, 70, 9, '#FACC15', 3);
      // Quetzal feathers fanning upward
      const angles = [-0.45, -0.22, 0, 0.22, 0.45];
      angles.forEach((ang, idx) => {
        ctx.save();
        ctx.translate(128, 60);
        ctx.rotate(ang);
        drawRoundRect(ctx, -6, -34, 12, 34, 6, idx % 2 === 0 ? '#10B981' : '#34D399', 3);
        ctx.restore();
      });
      break;
    }
    case 'turban_astrolabe': {
      // Silk Road & Crossroads scholar turban + brass astrolabe at right hand
      ctx.beginPath();
      ctx.ellipse(128, 56, 48, 26, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#0D9488';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 84, 62, 88, 12, 6, '#F59E0B', 3.5);
      drawCircle(ctx, 128, 52, 9, '#FEF08A', 3);
      // Mini brass astrolabe held at right
      drawCircle(ctx, 194, 118, 16, 'rgba(245, 158, 11, 0.85)', 4);
      drawCircle(ctx, 194, 118, 9, '#1E3A8A', 2.5);
      drawCircle(ctx, 194, 118, 3, '#FEF08A', 0);
      break;
    }
    case 'feudal_tally': {
      // Feudal bailiff / heraldic velvet cap + wooden tally stick
      ctx.beginPath();
      ctx.ellipse(128, 56, 48, 22, -0.08, 0, Math.PI * 2);
      ctx.fillStyle = '#B91C1C';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 84, 64, 88, 11, 5, '#FACC15', 3.5);
      // Wooden tally stick at right
      drawRoundRect(ctx, 188, 86, 12, 54, 4, '#B45309', 3.5);
      break;
    }
    case 'printer_apron': {
      // Renaissance print-shop cap + leather apron & brass spectacles
      ctx.beginPath();
      ctx.ellipse(128, 56, 46, 20, 0.08, 0, Math.PI * 2);
      ctx.fillStyle = '#78350F';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawCircle(ctx, 108, 104, 14, 'rgba(255, 251, 235, 0.5)', 3.5);
      drawCircle(ctx, 148, 104, 14, 'rgba(255, 251, 235, 0.5)', 3.5);
      // Print-shop apron bib
      drawRoundRect(ctx, 102, 152, 52, 42, 8, '#92400E', 4);
      drawRoundRect(ctx, 112, 164, 32, 16, 4, '#FEF3C7', 2.5);
      break;
    }
    case 'steam_tophat': {
      // Industrial Victorian top hat with gleaming brass steam-goggles band
      drawRoundRect(ctx, 72, 68, 112, 13, 6, '#1E293B');
      drawRoundRect(ctx, 94, 28, 68, 42, 10, '#334155');
      drawRoundRect(ctx, 94, 56, 68, 11, 4, '#EA580C', 3);
      drawCircle(ctx, 114, 61, 8, '#FACC15', 2.5);
      drawCircle(ctx, 142, 61, 8, '#FACC15', 2.5);
      break;
    }
    case 'diplomat_hat': {
      // 20th-Century Modern Era diplomat fedora + diplomatic briefcase at right
      drawRoundRect(ctx, 70, 68, 116, 12, 6, '#0F172A');
      drawRoundRect(ctx, 92, 38, 72, 32, 10, '#1E3A8A');
      drawRoundRect(ctx, 92, 58, 72, 9, 3, '#06B6D4', 2.5);
      // Mini diplomatic briefcase
      drawRoundRect(ctx, 178, 118, 34, 26, 6, '#78350F', 3.5);
      drawRoundRect(ctx, 190, 112, 10, 8, 3, '#FACC15', 2.5);
      break;
    }
    case 'tactical_visor': {
      // Tactical logistics & constraint-zone glowing amber/cyan visor + headband
      drawRoundRect(ctx, 82, 64, 92, 12, 6, '#0F172A', 4);
      drawRoundRect(ctx, 82, 92, 92, 26, 12, 'rgba(6, 182, 212, 0.82)', 4.5);
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(94, 105);
      ctx.lineTo(122, 105);
      ctx.moveTo(136, 105);
      ctx.lineTo(162, 105);
      ctx.stroke();
      drawCircle(ctx, 128, 70, 6, '#F59E0B', 2.5);
      break;
    }
    case 'astronomer_hat': {
      // Renaissance midnight-indigo astronomer beret-cap with golden brass astrolabe crest
      ctx.beginPath();
      ctx.ellipse(128, 56, 50, 24, -0.08, 0, Math.PI * 2);
      ctx.fillStyle = '#1E1B4B';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 84, 64, 88, 11, 5, '#D97706', 3.5);
      drawCircle(ctx, 128, 52, 12, 'rgba(250, 204, 21, 0.35)', 3);
      drawCircle(ctx, 128, 52, 5, '#FEF08A', 2);
      break;
    }
    case 'metrology_goggles': {
      // Aerospace metrology & maglev precision dual-lens goggles with laser crosshair
      drawRoundRect(ctx, 80, 66, 96, 12, 6, '#334155', 4);
      drawCircle(ctx, 108, 72, 16, '#0284C7', 4.5);
      drawCircle(ctx, 148, 72, 16, '#0284C7', 4.5);
      drawCircle(ctx, 108, 72, 9, '#BAE6FD', 2.5);
      drawCircle(ctx, 148, 72, 9, '#BAE6FD', 2.5);
      drawCircle(ctx, 148, 72, 3, '#F43F5E', 0);
      break;
    }
    case 'sound_headphones': {
      // Retro-modern acoustics & sinusoidal synthesizer studio headphones
      ctx.beginPath();
      ctx.arc(128, 78, 48, Math.PI * 1.05, -0.05);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 9;
      ctx.stroke();
      drawRoundRect(ctx, 70, 88, 18, 36, 8, '#10B981', 4);
      drawRoundRect(ctx, 168, 88, 18, 36, 8, '#10B981', 4);
      drawCircle(ctx, 79, 106, 5, '#FEF08A', 2);
      drawCircle(ctx, 177, 106, 5, '#FEF08A', 2);
      break;
    }
    case 'mission_control_headset': {
      // Orbital mission-control telemetry headset with glowing magenta boom mic & cap
      ctx.beginPath();
      ctx.arc(128, 74, 42, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#0F172A';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 82, 68, 96, 11, 5, '#F43F5E', 3.5);
      drawRoundRect(ctx, 72, 92, 16, 30, 7, '#38BDF8', 4);
      drawRoundRect(ctx, 168, 92, 16, 30, 7, '#38BDF8', 4);
      ctx.strokeStyle = '#2B2336';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(174, 114);
      ctx.quadraticCurveTo(162, 130, 142, 128);
      ctx.stroke();
      drawCircle(ctx, 140, 128, 5, '#EC4899', 2);
      break;
    }
    case 'pyro_visor': {
      // Pyrotechnics / neon rollercoaster shield visor with glowing parabola arc
      ctx.beginPath();
      ctx.arc(128, 72, 42, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#7C3AED';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 84, 92, 88, 25, 12, 'rgba(244, 63, 94, 0.8)', 4.5);
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(96, 110);
      ctx.quadraticCurveTo(128, 92, 160, 110);
      ctx.stroke();
      break;
    }
    case 'surveyor_hat': {
      // Coastal & botanical surveyor wide-brim field hat with brass compass pin
      drawRoundRect(ctx, 66, 68, 124, 13, 6, '#D97706');
      ctx.beginPath();
      ctx.arc(128, 70, 38, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#F59E0B';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 88, 60, 80, 9, 4, '#0EA5E9', 3);
      drawCircle(ctx, 128, 52, 8, '#FEF08A', 2.5);
      break;
    }
    case 'editorial_glasses': {
      // Crisp strategist / editorial round tortoiseshell glasses & subtle brow cap
      drawRoundRect(ctx, 88, 58, 80, 14, 7, '#78350F', 4);
      drawCircle(ctx, 108, 104, 15, 'rgba(255, 251, 235, 0.55)', 4);
      drawCircle(ctx, 148, 104, 15, 'rgba(255, 251, 235, 0.55)', 4);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(123, 104);
      ctx.lineTo(133, 104);
      ctx.stroke();
      break;
    }
    case 'dye_apron': {
      // Indigo & saffron artisan headscarf + dye-splashed apron collar
      ctx.beginPath();
      ctx.arc(128, 72, 42, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#4F46E5';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 84, 62, 88, 12, 6, '#F59E0B', 3.5);
      // Indigo apron bib on torso
      drawRoundRect(ctx, 102, 152, 52, 42, 8, '#4338CA', 4);
      drawCircle(ctx, 118, 174, 5, '#FACC15', 0);
      drawCircle(ctx, 138, 168, 4, '#38BDF8', 0);
      break;
    }
    case 'caliper_goggles': {
      // Brass steampunk caliper goggles resting on forehead/eyes
      drawRoundRect(ctx, 82, 66, 92, 12, 6, '#78350F', 3.5);
      drawCircle(ctx, 108, 72, 16, '#D97706', 4.5);
      drawCircle(ctx, 148, 72, 16, '#D97706', 4.5);
      drawCircle(ctx, 108, 72, 9, '#BAE6FD', 2.5);
      drawCircle(ctx, 148, 72, 9, '#BAE6FD', 2.5);
      // Mini brass caliper held at right side
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(188, 92);
      ctx.lineTo(188, 134);
      ctx.moveTo(188, 98);
      ctx.lineTo(202, 106);
      ctx.moveTo(188, 118);
      ctx.lineTo(202, 126);
      ctx.stroke();
      break;
    }
    case 'crane_hardhat': {
      // Bright orange maritime gantry crane hard hat with blueprint stripe
      ctx.beginPath();
      ctx.arc(128, 74, 44, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#F97316';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 76, 68, 104, 12, 6, '#EA580C');
      drawRoundRect(ctx, 120, 32, 16, 36, 5, '#FEF08A', 3);
      break;
    }
    case 'radar_headset': {
      // Coast-guard / logistics tactical radar headset with glowing cyan mic
      ctx.beginPath();
      ctx.arc(128, 76, 46, Math.PI * 1.05, -0.05);
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 8;
      ctx.stroke();
      drawRoundRect(ctx, 72, 90, 16, 34, 7, '#06B6D4', 4);
      drawRoundRect(ctx, 168, 90, 16, 34, 7, '#06B6D4', 4);
      ctx.strokeStyle = '#2B2336';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(174, 116);
      ctx.quadraticCurveTo(164, 132, 144, 130);
      ctx.stroke();
      drawCircle(ctx, 142, 130, 5, '#10B981', 2);
      break;
    }
    case 'glassblower_visor': {
      // Foundry heat-shield headband + glowing amber glassblower visor
      drawRoundRect(ctx, 82, 66, 92, 14, 7, '#334155', 4);
      drawRoundRect(ctx, 84, 92, 88, 28, 12, 'rgba(249, 115, 22, 0.78)', 4.5);
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(96, 102);
      ctx.lineTo(120, 102);
      ctx.stroke();
      break;
    }
    case 'cipher_monocle': {
      // Art-Deco cryptanalyst navy fedora + golden brass monocle
      drawRoundRect(ctx, 70, 68, 116, 12, 6, '#1E1B4B');
      drawRoundRect(ctx, 92, 38, 72, 32, 10, '#312E81');
      drawRoundRect(ctx, 92, 58, 72, 9, 3, '#F59E0B', 2.5);
      drawCircle(ctx, 146, 106, 15, 'rgba(254, 240, 138, 0.45)', 4);
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(161, 110);
      ctx.lineTo(166, 148);
      ctx.stroke();
      break;
    }
    case 'choreographer_visor': {
      // Neon coordinate dance floor visor with glowing geometric triangle badge
      drawRoundRect(ctx, 82, 92, 92, 26, 13, 'rgba(236, 72, 153, 0.82)', 4.5);
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(96, 111);
      ctx.lineTo(112, 98);
      ctx.lineTo(128, 111);
      ctx.lineTo(144, 98);
      ctx.lineTo(160, 111);
      ctx.stroke();
      drawCircle(ctx, 128, 66, 10, '#EC4899', 3);
      break;
    }
    case 'zipline_helmet': {
      // High-altitude Pythagorean zipline helmet with amber visor & pulley clip
      ctx.beginPath();
      ctx.arc(128, 74, 44, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#14B8A6';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 82, 68, 92, 11, 5, '#0F766E');
      drawCircle(ctx, 128, 50, 9, '#FACC15', 3);
      // Harness cross-strap on torso
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(104, 148);
      ctx.lineTo(152, 188);
      ctx.stroke();
      break;
    }
    case 'stationmaster_cap': {
      // Navy-and-gold stationmaster cap + shiny brass whistle badge
      ctx.beginPath();
      ctx.arc(128, 70, 42, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#1E3A8A';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 82, 66, 98, 12, 6, '#0F172A');
      drawRoundRect(ctx, 86, 58, 84, 9, 4, '#F59E0B', 3);
      drawCircle(ctx, 128, 48, 9, '#FACC15', 3);
      // Brass whistle hanging at collar
      drawRoundRect(ctx, 146, 160, 22, 13, 6, '#F59E0B', 3.5);
      drawCircle(ctx, 152, 166, 4, '#FEF08A', 2);
      break;
    }
    case 'ringmaster_hat': {
      // Playful red-and-gold circus ringmaster top hat
      drawRoundRect(ctx, 72, 68, 112, 13, 6, '#DC2626');
      drawRoundRect(ctx, 94, 28, 68, 42, 10, '#EF4444');
      drawRoundRect(ctx, 94, 56, 68, 12, 4, '#FACC15', 3);
      drawCircle(ctx, 128, 62, 6, '#FEF08A', 2);
      break;
    }
    case 'frog_backpack': {
      // Bright emerald tree-frog hood ears + leaf backpack straps
      ctx.beginPath();
      ctx.arc(128, 72, 42, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#22C55E';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      // Cute frog eyes perched on top of hood
      drawCircle(ctx, 104, 44, 14, '#22C55E', 4);
      drawCircle(ctx, 152, 44, 14, '#22C55E', 4);
      drawCircle(ctx, 104, 44, 8, '#FFFFFF', 2.5);
      drawCircle(ctx, 152, 44, 8, '#FFFFFF', 2.5);
      drawCircle(ctx, 104, 44, 4, OUTLINE, 0);
      drawCircle(ctx, 152, 44, 4, OUTLINE, 0);
      // Leaf backpack peeking behind shoulders
      ctx.beginPath();
      ctx.ellipse(80, 166, 16, 24, -0.25, 0, Math.PI * 2);
      ctx.fillStyle = '#16A34A';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      break;
    }
    case 'watchmaker_loupe': {
      // Master watchmaker brass headband + optical magnifying loupe over right eye
      drawRoundRect(ctx, 84, 70, 88, 10, 5, '#B45309', 3.5);
      drawCircle(ctx, 148, 106, 19, '#D97706', 4.5);
      drawCircle(ctx, 148, 106, 12, 'rgba(224, 242, 254, 0.85)', 3);
      drawCircle(ctx, 144, 102, 4, '#FFFFFF', 0);
      break;
    }
    case 'museum_beret': {
      // Artistic indigo museum architect beret with little stem
      ctx.beginPath();
      ctx.ellipse(124, 58, 48, 22, -0.14, 0, Math.PI * 2);
      ctx.fillStyle = '#4F46E5';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 122, 30, 8, 12, 4, '#312E81', 3);
      drawRoundRect(ctx, 86, 66, 84, 10, 5, '#3730A3', 3.5);
      break;
    }
    case 'pizza_toque': {
      // Oversized flour-dusted baker/pizzaiolo toque with warm trim
      drawCircle(ctx, 104, 48, 22, '#FFFFFF');
      drawCircle(ctx, 152, 48, 22, '#FFFFFF');
      drawCircle(ctx, 128, 36, 26, '#FFFFFF');
      drawRoundRect(ctx, 94, 54, 68, 24, 8, '#FFFBEB');
      drawRoundRect(ctx, 94, 68, 68, 9, 4, '#EF4444', 2.5);
      break;
    }
    case 'origami_crown': {
      // Folded pastel origami paper crown with symmetry crease
      ctx.beginPath();
      ctx.moveTo(86, 72);
      ctx.lineTo(94, 34);
      ctx.lineTo(114, 54);
      ctx.lineTo(128, 26);
      ctx.lineTo(142, 54);
      ctx.lineTo(162, 34);
      ctx.lineTo(170, 72);
      ctx.closePath();
      ctx.fillStyle = '#F472B6';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawCircle(ctx, 128, 54, 8, '#FEF08A', 3);
      break;
    }
    case 'synth_visor': {
      // Retro-neon PEMDAS synth visor with magenta-cyan LED pulse
      drawRoundRect(ctx, 84, 94, 88, 26, 12, 'rgba(236, 72, 153, 0.8)', 4.5);
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(94, 107);
      ctx.lineTo(108, 107);
      ctx.lineTo(118, 99);
      ctx.lineTo(132, 114);
      ctx.lineTo(144, 103);
      ctx.lineTo(162, 103);
      ctx.stroke();
      break;
    }
    case 'nautical_cap': {
      // Crisp maritime cartographer cap with golden compass emblem
      ctx.beginPath();
      ctx.arc(128, 70, 42, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 82, 66, 98, 13, 6, '#0F766E');
      drawCircle(ctx, 128, 49, 10, '#FACC15', 3);
      break;
    }
    case 'botanist_sunhat': {
      // Wide-brim woven sunlit botanist sunhat with emerald ribbon & daisy blossom
      drawRoundRect(ctx, 64, 68, 128, 14, 7, '#FDE047');
      ctx.beginPath();
      ctx.arc(128, 70, 38, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#FACC15';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      // Leafy green ribbon band + daisy flower
      drawRoundRect(ctx, 88, 60, 80, 10, 5, '#16A34A', 3.5);
      drawCircle(ctx, 156, 58, 9, '#FFFFFF', 3);
      drawCircle(ctx, 156, 58, 4, '#F59E0B', 1.5);
      break;
    }
    case 'microscope_goggles': {
      // Glowing cyan binocular microscopy goggles with dual lenses
      drawRoundRect(ctx, 84, 68, 88, 11, 5, '#0891B2', 3.5);
      drawCircle(ctx, 108, 104, 17, '#06B6D4', 4.5);
      drawCircle(ctx, 148, 104, 17, '#06B6D4', 4.5);
      drawCircle(ctx, 108, 104, 10, '#CFFAFE', 2.5);
      drawCircle(ctx, 148, 104, 10, '#CFFAFE', 2.5);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(125, 104);
      ctx.lineTo(131, 104);
      ctx.stroke();
      break;
    }
    case 'wildlife_binoculars': {
      // Safari pith hat + hanging wildlife ranger binoculars on chest
      drawRoundRect(ctx, 70, 68, 116, 13, 6, '#D97706');
      ctx.beginPath();
      ctx.arc(128, 70, 38, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#F59E0B';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 90, 60, 76, 9, 4, '#15803D', 3);
      // Binoculars strapped across chest
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(106, 144);
      ctx.lineTo(116, 166);
      ctx.moveTo(150, 144);
      ctx.lineTo(140, 166);
      ctx.stroke();
      drawCircle(ctx, 116, 172, 12, '#334155', 3.5);
      drawCircle(ctx, 140, 172, 12, '#334155', 3.5);
      drawCircle(ctx, 116, 172, 6, '#38BDF8', 2);
      drawCircle(ctx, 140, 172, 6, '#38BDF8', 2);
      break;
    }
    case 'stethoscope': {
      // Friendly wellness clinic headband + turquoise stethoscope draped around neck
      drawRoundRect(ctx, 84, 68, 88, 12, 6, '#FFFFFF', 4);
      drawCircle(ctx, 128, 74, 9, '#EF4444', 3);
      // Stethoscope tubing around collar
      ctx.beginPath();
      ctx.arc(128, 148, 28, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.strokeStyle = '#0D9488';
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.stroke();
      drawCircle(ctx, 152, 174, 10, '#E2E8F0', 3.5);
      drawCircle(ctx, 152, 174, 5, '#14B8A6', 2);
      break;
    }
    case 'butterfly_net': {
      // Meadow sunhat + miniature butterfly net held at right hand
      drawRoundRect(ctx, 74, 68, 108, 12, 6, '#86EFAC');
      ctx.beginPath();
      ctx.arc(128, 70, 36, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#4ADE80';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      // Butterfly net handle + mesh hoop on right
      drawRoundRect(ctx, 190, 96, 8, 54, 4, '#B45309', 3);
      ctx.beginPath();
      ctx.ellipse(194, 78, 20, 16, -0.2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(224, 242, 254, 0.72)';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      break;
    }
    case 'dna_visor': {
      // Fluorescent magenta-cyan genetics visor with glowing DNA crest
      drawRoundRect(ctx, 84, 96, 88, 24, 12, 'rgba(168, 85, 247, 0.76)', 4.5);
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(94, 106);
      ctx.quadraticCurveTo(112, 98, 128, 106);
      ctx.quadraticCurveTo(144, 114, 162, 106);
      ctx.stroke();
      drawCircle(ctx, 128, 66, 10, '#22D3EE', 3);
      break;
    }
    case 'lab_pipette': {
      // Futuristic biotech headband + glowing cyan micropipette held on right
      drawRoundRect(ctx, 84, 68, 88, 11, 5, '#14B8A6', 3.5);
      drawCircle(ctx, 128, 73, 8, '#CCFBF1', 2.5);
      // Glowing pipette at right hand
      drawRoundRect(ctx, 188, 88, 12, 46, 5, '#E2E8F0', 3.5);
      drawRoundRect(ctx, 190, 118, 8, 18, 3, '#2DD4BF', 2);
      drawCircle(ctx, 194, 84, 7, '#0D9488', 3);
      break;
    }
    case 'barometer_hat': {
      // Meteorologist sky cap + brass barometer held at right hand
      ctx.beginPath();
      ctx.arc(128, 72, 40, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#0EA5E9';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 84, 66, 94, 12, 6, '#0369A1');
      drawCircle(ctx, 128, 52, 9, '#E0F2FE', 3);
      // Brass barometer held near right hand
      drawCircle(ctx, 194, 118, 17, '#F59E0B', 4);
      drawCircle(ctx, 194, 118, 11, '#FFFBEB', 2.5);
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(194, 118);
      ctx.lineTo(201, 111);
      ctx.stroke();
      break;
    }
    case 'geologist_headlamp': {
      // Geologist field helmet with glowing LED headlamp + beam
      ctx.beginPath();
      ctx.arc(128, 74, 43, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#D97706';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 80, 68, 96, 12, 6, '#92400E');
      // Headlamp housing + bright beam glow
      drawRoundRect(ctx, 114, 44, 28, 18, 7, '#334155', 3.5);
      drawCircle(ctx, 128, 53, 7, '#FEF08A', 2.5);
      break;
    }
    case 'paleo_brush': {
      // Wide-brim paleontologist field hat + fossil excavation brush held up
      drawRoundRect(ctx, 72, 68, 112, 13, 6, '#B45309');
      drawRoundRect(ctx, 96, 44, 64, 26, 12, '#D97706');
      drawRoundRect(ctx, 96, 60, 64, 8, 4, '#78350F', 2.5);
      // Paleontologist brush beside right hand
      drawRoundRect(ctx, 188, 96, 9, 44, 4, '#92400E', 3.5);
      drawRoundRect(ctx, 182, 80, 21, 18, 5, '#FEF3C7', 3.5);
      break;
    }
    case 'eclipse_glasses': {
      // Solar eclipse viewing glasses with dark reflective lenses + starry headband
      drawRoundRect(ctx, 84, 72, 88, 9, 4, '#6366F1', 3);
      drawCircle(ctx, 128, 76, 7, '#FFD166', 2.5);
      drawRoundRect(ctx, 86, 96, 38, 22, 8, '#1E1B4B', 4);
      drawRoundRect(ctx, 132, 96, 38, 22, 8, '#1E1B4B', 4);
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(94, 104);
      ctx.lineTo(114, 104);
      ctx.moveTo(140, 104);
      ctx.lineTo(160, 104);
      ctx.stroke();
      break;
    }
    case 'dive_mask': {
      // Marine conservation teal dive mask + yellow snorkel
      drawRoundRect(ctx, 88, 95, 80, 28, 12, 'rgba(20, 184, 166, 0.72)', 4.5);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(98, 104);
      ctx.lineTo(116, 104);
      ctx.stroke();
      drawRoundRect(ctx, 170, 56, 12, 58, 6, '#FACC15', 4);
      drawCircle(ctx, 176, 56, 7, '#FB7185', 3);
      break;
    }
    case 'ranger_hat': {
      // Mountain & forest ranger campaign hat with emerald pine badge
      drawRoundRect(ctx, 68, 68, 120, 12, 6, '#15803D');
      ctx.beginPath();
      ctx.moveTo(94, 68);
      ctx.lineTo(112, 36);
      ctx.lineTo(144, 36);
      ctx.lineTo(162, 68);
      ctx.closePath();
      ctx.fillStyle = '#16A34A';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawCircle(ctx, 128, 54, 8, '#FFD166', 3);
      break;
    }
    case 'volcano_visor': {
      // Volcanologist heat-shield helmet with glowing amber thermal visor
      ctx.beginPath();
      ctx.arc(128, 76, 44, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#E2E8F0';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 84, 94, 88, 26, 12, 'rgba(249, 115, 22, 0.76)', 4.5);
      drawCircle(ctx, 128, 52, 8, '#EF4444', 3);
      break;
    }
    case 'eco_visor': {
      // Sustainable planet emerald sun visor with golden Earth emblem
      drawRoundRect(ctx, 82, 66, 92, 16, 8, '#10B981', 4.5);
      drawRoundRect(ctx, 90, 78, 76, 10, 5, '#047857', 3.5);
      drawCircle(ctx, 128, 72, 8, '#38BDF8', 2.5);
      break;
    }
    case 'toy_mallet': {
      // Cozy workshop cap + mini wooden mallet held up on right
      ctx.beginPath();
      ctx.arc(128, 72, 40, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#D97706';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 84, 66, 92, 12, 6, '#92400E');
      // Wooden mallet raised beside right hand
      drawRoundRect(ctx, 188, 90, 10, 46, 4, '#B45309', 3.5);
      drawRoundRect(ctx, 174, 78, 38, 20, 6, '#F59E0B', 4);
      break;
    }
    case 'safety_helmet': {
      // Bright safety helmet with racing/builder crest & headlamp
      ctx.beginPath();
      ctx.arc(128, 74, 44, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#FACC15';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 78, 68, 100, 12, 6, '#F97316');
      drawRoundRect(ctx, 120, 32, 16, 36, 6, '#FB923C', 3.5);
      drawCircle(ctx, 128, 56, 8, '#E0F2FE', 3);
      break;
    }
    case 'studio_headphones': {
      // Oversized neon studio headphones
      ctx.beginPath();
      ctx.arc(128, 98, 50, Math.PI * 1.06, -0.06);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 13;
      ctx.stroke();
      ctx.strokeStyle = '#EC4899';
      ctx.lineWidth = 6;
      ctx.stroke();
      drawRoundRect(ctx, 70, 92, 18, 34, 9, '#38BDF8', 4);
      drawRoundRect(ctx, 168, 92, 18, 34, 9, '#38BDF8', 4);
      break;
    }
    case 'wire_spool': {
      // Electrician cap + glowing copper wire spool badge
      ctx.beginPath();
      ctx.arc(128, 72, 41, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#2563EB';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 82, 68, 96, 12, 6, '#1E3A8A');
      drawCircle(ctx, 128, 52, 11, '#F59E0B', 3.5);
      drawCircle(ctx, 128, 52, 5, '#FEF08A', 2);
      // Mini copper coil held near right hand
      drawRoundRect(ctx, 180, 116, 26, 22, 6, '#D97706', 3.5);
      drawRoundRect(ctx, 184, 121, 18, 12, 3, '#FACC15', 2);
      break;
    }
    case 'astronaut_visor': {
      // Sleek bubble space helmet with reflective gold-cyan visor
      ctx.beginPath();
      ctx.arc(128, 102, 54, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(224, 242, 254, 0.28)';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 86, 90, 84, 30, 14, 'rgba(250, 204, 21, 0.78)', 4);
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.moveTo(96, 99);
      ctx.lineTo(122, 99);
      ctx.stroke();
      break;
    }
    case 'aviator_goggles': {
      // Mirrored desert aviator sunglasses
      drawRoundRect(ctx, 88, 96, 36, 22, 10, '#38BDF8', 4);
      drawRoundRect(ctx, 132, 96, 36, 22, 10, '#38BDF8', 4);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(124, 104);
      ctx.lineTo(132, 104);
      ctx.stroke();
      break;
    }
    case 'brass_spectacles': {
      // Horologist brass magnifying spectacles
      drawCircle(ctx, 108, 106, 15, 'rgba(254, 240, 138, 0.45)', 4);
      drawCircle(ctx, 148, 106, 17, 'rgba(254, 240, 138, 0.55)', 4.5);
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(123, 106);
      ctx.lineTo(131, 106);
      ctx.stroke();
      break;
    }
    case 'loupe_glasses': {
      // Optician brass loupe over right eye
      drawCircle(ctx, 148, 106, 18, 'rgba(196, 181, 253, 0.55)', 4.5);
      drawCircle(ctx, 148, 106, 11, 'rgba(255, 255, 255, 0.45)', 2.5);
      drawRoundRect(ctx, 86, 72, 84, 8, 4, '#A855F7', 3);
      break;
    }
    case 'whistle_cap': {
      // Robotics coach cap with red visor & glowing whistle
      ctx.beginPath();
      ctx.arc(128, 72, 41, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#EF4444';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 84, 68, 98, 12, 6, '#B91C1C');
      drawCircle(ctx, 128, 52, 8, '#FFFFFF', 3);
      break;
    }
    case 'captain_helm': {
      // Nautical white-and-navy riverboat captain cap
      ctx.beginPath();
      ctx.arc(128, 70, 42, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 84, 66, 92, 13, 6, '#1E3A8A');
      drawCircle(ctx, 128, 50, 9, '#FACC15', 3);
      break;
    }
    case 'chef_hat': {
      drawCircle(ctx, 110, 52, 20, '#FFFFFF');
      drawCircle(ctx, 146, 52, 20, '#FFFFFF');
      drawCircle(ctx, 128, 42, 24, '#FFFFFF');
      drawRoundRect(ctx, 98, 56, 60, 22, 8, '#FFFFFF');
      break;
    }
    case 'hard_hat':
    case 'supervisor_cap':
    case 'marine_helmet':
    case 'reactor_helm': {
      ctx.beginPath();
      ctx.arc(128, 72, 42, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = accessory === 'marine_helmet' ? '#38BDF8' : '#FACC15';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 80, 68, 96, 12, 6, '#F59E0B');
      break;
    }
    case 'apothecary_hat':
    case 'archaeology_hat':
    case 'explorer_hat':
    case 'biologist_hat':
    case 'cartographer_hat': {
      // Wide-brim explorer/apothecary hat
      drawRoundRect(ctx, 74, 68, 108, 14, 7, accessory === 'apothecary_hat' ? '#7C3AED' : '#B45309');
      ctx.beginPath();
      ctx.moveTo(96, 68);
      ctx.lineTo(128, 24);
      ctx.lineTo(160, 68);
      ctx.closePath();
      ctx.fillStyle = accessory === 'apothecary_hat' ? '#8B5CF6' : '#D97706';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      break;
    }
    case 'quantum_visor':
    case 'magnifying_visor':
    case 'tether_visor':
    case 'process_visor':
    case 'astro_visor':
    case 'mars_visor':
    case 'nuclear_visor': {
      // Sleek glowing sci-fi visor over eyes
      drawRoundRect(ctx, 86, 98, 84, 24, 12, 'rgba(56, 189, 248, 0.72)', 4.5);
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 4;
      ctx.moveTo(96, 106);
      ctx.lineTo(120, 106);
      ctx.stroke();
      break;
    }
    case 'scuba_mask':
    case 'sub_helm': {
      drawRoundRect(ctx, 90, 96, 76, 28, 12, 'rgba(34, 211, 238, 0.72)', 4.5);
      // Snorkel tube
      drawRoundRect(ctx, 168, 60, 12, 56, 6, '#FACC15', 4);
      break;
    }
    case 'guild_crown':
    case 'geometry_halo':
    case 'bio_halo': {
      // Floating glowing halo / crown
      ctx.beginPath();
      ctx.ellipse(128, 44, 38, 12, 0, 0, Math.PI * 2);
      ctx.strokeStyle = '#FFD166';
      ctx.lineWidth = 7;
      ctx.stroke();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.stroke();
      break;
    }
    case 'winter_beanie':
    case 'alpine_beanie': {
      ctx.beginPath();
      ctx.arc(128, 76, 42, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#38BDF8';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawCircle(ctx, 128, 30, 12, '#FFFFFF');
      drawRoundRect(ctx, 84, 68, 88, 14, 7, '#E0F2FE');
      break;
    }
    case 'pyro_glasses':
    case 'goggles':
    case 'smith_goggles':
    case 'aeronaut_goggles':
    case 'spark_goggles':
    case 'analyst_glasses': {
      // Oversized colorful safety goggles
      drawRoundRect(ctx, 84, 68, 88, 12, 6, '#F59E0B', 3.5);
      drawCircle(ctx, 108, 76, 16, '#FDE047');
      drawCircle(ctx, 148, 76, 16, '#FDE047');
      drawCircle(ctx, 108, 76, 10, '#38BDF8', 2.5);
      drawCircle(ctx, 148, 76, 10, '#F472B6', 2.5);
      break;
    }
    default: {
      // Smart captain / concierge / inspector / barista / eco cap
      ctx.beginPath();
      ctx.arc(128, 72, 40, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#2563EB';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      drawRoundRect(ctx, 82, 68, 98, 12, 6, '#1E3A8A');
      drawCircle(ctx, 128, 52, 8, '#FFD166', 3);
      break;
    }
  }
}

function drawRareHat(ctx: CanvasRenderingContext2D, hatId: string): void {
  const hat = ALL_RARE_HATS.find((h) => h.id === hatId);
  if (!hat) return;
  // Golden scalloped scientist crown / halo matching the district accent
  ctx.beginPath();
  ctx.moveTo(88, 72);
  ctx.lineTo(94, 34);
  ctx.lineTo(112, 54);
  ctx.lineTo(128, 24);
  ctx.lineTo(144, 54);
  ctx.lineTo(162, 34);
  ctx.lineTo(168, 72);
  ctx.closePath();
  ctx.fillStyle = hat.accent;
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();
  drawCircle(ctx, 128, 54, 10, hat.color, 3.5);
}

export function renderAvatarTexture(
  scene: Phaser.Scene,
  key: string,
  config: AvatarConfig,
  pose: 'idle' | 'drag' | 'excited',
  roleAccessory: AccessoryKind | null
): void {
  let canvasTex = scene.textures.get(key) as Phaser.Textures.CanvasTexture | undefined;
  if (!scene.textures.exists(key)) {
    canvasTex = scene.textures.createCanvas(key, 256, 256) ?? undefined;
  }
  if (!canvasTex) return;
  const ctx = canvasTex.getContext();
  ctx.clearRect(0, 0, 256, 256);

  // Ground shadow (smaller when lifted/dragging)
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(128, 236, pose === 'drag' ? 28 : 42, pose === 'drag' ? 9 : 13, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(43, 35, 54, 0.22)';
  ctx.fill();
  ctx.restore();

  const bodyOffsetY = pose === 'drag' ? -10 : pose === 'excited' ? -6 : 0;
  ctx.save();
  ctx.translate(0, bodyOffsetY);

  // Legs & sneakers
  drawRoundRect(ctx, 104, 196, 18, 30, 8, '#334155', 4.5);
  drawRoundRect(ctx, 134, 196, 18, 30, 8, '#334155', 4.5);
  drawRoundRect(ctx, 98, 218, 28, 16, 8, '#EF4444', 4.5);
  drawRoundRect(ctx, 130, 218, 28, 16, 8, '#EF4444', 4.5);

  // Arms (raised excitedly when excited or dragging!)
  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  const armY = pose === 'excited' ? 128 : pose === 'drag' ? 142 : 176;
  const armXOff = pose === 'excited' ? 60 : 54;
  ctx.beginPath();
  ctx.moveTo(96, 158);
  ctx.lineTo(128 - armXOff, armY);
  ctx.moveTo(160, 158);
  ctx.lineTo(128 + armXOff, armY);
  ctx.stroke();

  ctx.strokeStyle = config.coatColor;
  ctx.lineWidth = 10;
  ctx.stroke();
  drawCircle(ctx, 128 - armXOff, armY, 10, config.skinColor, 4);
  drawCircle(ctx, 128 + armXOff, armY, 10, config.skinColor, 4);
  ctx.restore();

  // Lab coat body
  drawRoundRect(ctx, 92, 146, 72, 62, 20, config.coatColor, 5);
  // Inner shirt V
  ctx.beginPath();
  ctx.moveTo(114, 148);
  ctx.lineTo(142, 148);
  ctx.lineTo(136, 198);
  ctx.lineTo(120, 198);
  ctx.closePath();
  ctx.fillStyle = config.shirtColor;
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();

  // Cute bubbling mini-flask held when idle
  if (pose === 'idle') {
    ctx.beginPath();
    ctx.moveTo(122, 164);
    ctx.lineTo(134, 164);
    ctx.lineTo(142, 186);
    ctx.lineTo(114, 186);
    ctx.closePath();
    ctx.fillStyle = '#34D399';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = OUTLINE;
    ctx.stroke();
  }

  // Hair back (for pigtails/bob)
  if (config.hairStyle === 'pigtails') {
    drawCircle(ctx, 76, 104, 20, config.hairColor);
    drawCircle(ctx, 180, 104, 20, config.hairColor);
  }

  // Head
  drawCircle(ctx, 128, 106, 44, config.skinColor, 5);

  // Rosy cheeks
  drawCircle(ctx, 102, 118, 7, 'rgba(244, 114, 182, 0.45)', 0);
  drawCircle(ctx, 154, 118, 7, 'rgba(244, 114, 182, 0.45)', 0);

  // Eyes
  if (pose === 'excited') {
    // Happy crescent eyes
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(110, 108, 7, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(146, 108, 7, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  } else {
    drawCircle(ctx, 110, 106, 6.5, OUTLINE, 0);
    drawCircle(ctx, 146, 106, 6.5, OUTLINE, 0);
    drawCircle(ctx, 108, 104, 2.2, '#FFFFFF', 0);
    drawCircle(ctx, 144, 104, 2.2, '#FFFFFF', 0);
  }

  // Smile
  ctx.beginPath();
  if (pose === 'excited' || pose === 'drag') {
    ctx.arc(128, 118, 12, 0, Math.PI);
    ctx.fillStyle = '#F43F5E';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = OUTLINE;
    ctx.stroke();
  } else {
    ctx.arc(128, 116, 10, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.strokeStyle = OUTLINE;
    ctx.stroke();
  }

  // Hair front bangs
  ctx.beginPath();
  ctx.arc(128, 96, 44, Math.PI * 1.05, -0.05);
  if (config.hairStyle === 'spiky') {
    ctx.lineTo(156, 86);
    ctx.lineTo(142, 74);
    ctx.lineTo(128, 88);
    ctx.lineTo(114, 74);
    ctx.lineTo(98, 88);
  } else if (config.hairStyle === 'curly') {
    ctx.quadraticCurveTo(154, 96, 142, 86);
    ctx.quadraticCurveTo(128, 96, 114, 86);
    ctx.quadraticCurveTo(100, 96, 86, 88);
  } else {
    ctx.quadraticCurveTo(128, 76, 84, 92);
  }
  ctx.closePath();
  ctx.fillStyle = config.hairColor;
  ctx.fill();
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();

  // Dynamic role accessory when over a space, else equipped rare hat, else default forehead goggles!
  if (roleAccessory) {
    drawRoleHat(ctx, roleAccessory);
  } else if (config.equippedRareHat) {
    drawRareHat(ctx, config.equippedRareHat);
  } else {
    // Classic forehead explorer goggles
    drawRoundRect(ctx, 88, 66, 80, 10, 5, '#D97706', 3.5);
    drawCircle(ctx, 110, 72, 13, '#FDE047', 4);
    drawCircle(ctx, 146, 72, 13, '#FDE047', 4);
    drawCircle(ctx, 110, 72, 7, '#BAE6FD', 2);
    drawCircle(ctx, 146, 72, 7, '#BAE6FD', 2);
  }

  ctx.restore();
  canvasTex.refresh();
}
