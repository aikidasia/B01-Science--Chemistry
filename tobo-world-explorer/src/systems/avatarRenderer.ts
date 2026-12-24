import type Phaser from 'phaser';
import type { AccessoryKind, AvatarConfig } from '../types';
import { RARE_HATS } from '../data/chemistryData';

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
  const hat = RARE_HATS.find((h) => h.id === hatId);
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
