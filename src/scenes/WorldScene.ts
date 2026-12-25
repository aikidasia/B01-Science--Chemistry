import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import {
  formatSpaceNumber,
  getDistrictAtX,
  getDistrictById,
  getRegion,
  getSpaceById,
} from '../data/regions';
import type { AvatarConfig, DistrictId, GradeTier, RegionDef, RegionId, SpaceDef } from '../types';
import { ensureBuildingTexture } from '../systems/buildingRenderer';
import { renderAvatarTexture } from '../systems/avatarRenderer';
import type { AudioSystem } from '../systems/audio';

interface BuildingNode {
  space: SpaceDef;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  dropRing: Phaser.GameObjects.Arc;
  visitedBadge: Phaser.GameObjects.Container;
  kineticNode?: Phaser.GameObjects.Container;
  animTimer: number;
  baseY: number;
}

interface FloatingParticle {
  gfx: Phaser.GameObjects.Arc;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

interface PendulumToy {
  arm: Phaser.GameObjects.Container;
  phase: number;
  amp: number;
}

const FLAME_TESTS = [
  { label: 'Li⁺ Crimson', color: 0xf43f5e },
  { label: 'Na⁺ Gold', color: 0xfacc15 },
  { label: 'Cu²⁺ Emerald', color: 0x10b981 },
  { label: 'K⁺ Violet', color: 0xa855f7 },
  { label: 'Ba²⁺ Lime', color: 0x84cc16 },
  { label: 'Sr²⁺ Scarlet', color: 0xef4444 },
];

export interface WorldSceneInitData {
  regionId: RegionId;
  eventsBus: EventEmitter;
  audio: AudioSystem;
  avatar: AvatarConfig;
  visitedSpaces: number[];
  initialDistrict: DistrictId;
  initialCameraX: number;
  initialCameraY: number;
  initialZoom: number;
  initialGradeFilter?: GradeTier | 'all';
}

export class WorldScene extends Phaser.Scene {
  public eventsBus!: EventEmitter;
  public audio!: AudioSystem;

  private regionId: RegionId = 'chemistry';
  private region!: RegionDef;

  private daySky!: Phaser.GameObjects.TileSprite;
  private nightSky!: Phaser.GameObjects.TileSprite;
  private buildings: Map<number, BuildingNode> = new Map();
  private avatarContainer!: Phaser.GameObjects.Container;
  private avatarSprite!: Phaser.GameObjects.Image;
  private avatarConfig!: AvatarConfig;
  private avatarPose: 'idle' | 'drag' | 'excited' = 'idle';
  private avatarAccessory: SpaceDef['accessory'] | null = null;
  private avatarDragging = false;
  private hoveredSpaceId: number | null = null;
  private selectedSpaceId: number | null = null;
  private visitedSet: Set<number> = new Set();
  private activeGradeFilter: GradeTier | 'all' = 'all';
  private activeDistrictId: DistrictId = 1;
  private initialCameraX = 720;
  private initialCameraY = 540;

  // Camera pan/drag state
  private isPanning = false;
  private panStartX = 0;
  private panStartY = 0;
  private camStartX = 0;
  private camStartY = 0;
  private targetZoom = 0.92;
  private particles: FloatingParticle[] = [];
  private clouds: Phaser.GameObjects.Container[] = [];
  private boats: Phaser.GameObjects.Container[] = [];
  private pendulums: PendulumToy[] = [];
  private elapsed = 0;
  private simAccumulator = 0;

  constructor() {
    super({ key: 'WorldScene' });
  }

  init(data: WorldSceneInitData): void {
    this.regionId = data.regionId || 'chemistry';
    this.region = getRegion(this.regionId);
    this.eventsBus = data.eventsBus;
    this.audio = data.audio;
    this.avatarConfig = { ...data.avatar };
    this.visitedSet = new Set(data.visitedSpaces);
    this.activeDistrictId = data.initialDistrict || 1;
    this.initialCameraX = data.initialCameraX;
    this.initialCameraY = data.initialCameraY;
    this.targetZoom = Phaser.Math.Clamp(data.initialZoom || 0.92, 0.55, 1.35);
    this.activeGradeFilter = data.initialGradeFilter ?? 'all';
    this.buildings.clear();
    this.particles = [];
    this.clouds = [];
    this.boats = [];
    this.pendulums = [];
    this.avatarDragging = false;
    this.hoveredSpaceId = null;
    this.selectedSpaceId = null;
    this.avatarPose = 'idle';
    this.avatarAccessory = null;
    this.isPanning = false;
    this.panStartX = 0;
    this.panStartY = 0;
    this.camStartX = 0;
    this.camStartY = 0;
    this.elapsed = 0;
  }

  preload(): void {
    if (!this.textures.exists('sky_day')) {
      this.load.image('sky_day', 'assets/backgrounds/sky_day_panorama.png');
    }
    if (!this.textures.exists('sky_night')) {
      this.load.image('sky_night', 'assets/backgrounds/sky_night_panorama.png');
    }
  }

  create(): void {
    const cam = this.cameras.main;
    cam.setBounds(0, 0, this.region.worldWidth, this.region.worldHeight);
    cam.setBackgroundColor(this.regionId === 'black_holes_space' ? '#0f0c29' : '#bfe6ff');
    cam.setZoom(this.targetZoom);

    // 1. Parallax Sky Panoramas (Day + Twilight/Night smoothly crossfaded near night districts)
    this.daySky = this.add
      .tileSprite(0, 0, this.scale.width * 2.2, 620, 'sky_day')
      .setOrigin(0, 0)
      .setScrollFactor(0, 0.12)
      .setDepth(-30);

    this.nightSky = this.add
      .tileSprite(0, 0, this.scale.width * 2.2, 620, 'sky_night')
      .setOrigin(0, 0)
      .setScrollFactor(0, 0.12)
      .setDepth(-29)
      .setAlpha(0);

    // 2. Render 8 District Terrains, Roads, Bridges, Waterfronts & Welcome Archways
    this.buildIslandTerrain();

    // 3. Clickable Environmental Toys (Region-tailored!)
    this.buildEnvironmentalToys();

    // 4. Render all 50 Playable Building Spaces
    this.buildAllSpaces();

    // 5. Customizable Draggable Explorer Avatar
    this.buildAvatar();

    // 6. Camera Pan, Wheel Zoom & Pointer Interactions
    this.setupCameraAndInput();

    // 7. Apply active grade filter if any
    if (this.activeGradeFilter !== 'all') {
      this.setGradeFilter(this.activeGradeFilter);
    }

    // 8. Responsive Resize Handler
    this.handleResize(this.scale.gameSize);
    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
    });

    // Position camera & avatar at saved spot or initial district entrance
    const startDist = getDistrictById(this.regionId, this.activeDistrictId);
    const hasSavedCam =
      Number.isFinite(this.initialCameraX) &&
      this.initialCameraX >= 100 &&
      this.initialCameraX <= this.region.worldWidth - 100;
    const startX = hasSavedCam ? this.initialCameraX : startDist.startX + 420;
    const startY = hasSavedCam ? Phaser.Math.Clamp(this.initialCameraY, 440, 740) : 600;
    this.avatarContainer.setPosition(startX, 665);
    cam.centerOn(startX, startY);

    this.eventsBus.emit('world-ready', this.regionId);
  }

  public getRegionId(): RegionId {
    return this.regionId;
  }

  private buildIslandTerrain(): void {
    const g = this.add.graphics().setDepth(-20);

    this.region.districts.forEach((d, idx) => {
      const w = d.endX - d.startX;

      // Soft rolling hills behind buildings
      g.fillStyle(d.hillColor, 0.85);
      for (let hx = d.startX; hx < d.endX; hx += 260) {
        g.fillEllipse(hx + 130, 468, 320, 145);
      }

      // Main island ground landmass
      g.fillStyle(d.groundColor, 1);
      g.fillRect(d.startX, 455, w, 465);

      // Subtle decorative Toca-style horizontal lawn/terrace band
      g.fillStyle(d.groundStripeColor, 0.65);
      g.fillRect(d.startX, 455, w, 48);
      g.fillRect(d.startX, 650, w, 44);

      // Top grassy/stone edge outline
      g.lineStyle(5, 0x2b2336, 0.85);
      g.beginPath();
      g.moveTo(d.startX, 455);
      g.lineTo(d.endX, 455);
      g.strokePath();

      // Main meandering cobblestone / boulevard road connecting all buildings
      g.fillStyle(d.roadColor, 1);
      g.fillRoundedRect(d.startX, 622, w, 74, 14);
      g.lineStyle(4, 0x2b2336, 0.45);
      g.strokeRect(d.startX, 622, w, 74);

      // Dashed cheerful center road markings
      g.fillStyle(0xffffff, 0.55);
      for (let rx = d.startX + 24; rx < d.endX - 30; rx += 64) {
        g.fillRoundedRect(rx, 655, 32, 8, 4);
      }

      // Waterfront cliff & shimmering bay at bottom
      g.fillStyle(0x9c7b5b, 1);
      g.fillRect(d.startX, 905, w, 26);
      g.lineStyle(4, 0x2b2336, 0.85);
      g.beginPath();
      g.moveTo(d.startX, 905);
      g.lineTo(d.endX, 905);
      g.strokePath();

      g.fillStyle(d.waterColor, 1);
      g.fillRect(d.startX, 931, w, this.region.worldHeight - 931);

      // Animated-look wave highlights
      g.fillStyle(0xffffff, 0.25);
      for (let wx = d.startX + 30; wx < d.endX - 40; wx += 140) {
        g.fillRoundedRect(wx, 962 + (wx % 28), 64, 9, 5);
        g.fillRoundedRect(wx + 45, 1020 + (wx % 20), 48, 8, 4);
      }

      // District Welcome Signpost at entrance
      const signX = d.startX + 78;
      const signY = 442;
      const banner = this.add.container(signX, signY).setDepth(-5);
      const post = this.add.graphics();
      post.fillStyle(0x8d5b34, 1);
      post.lineStyle(4, 0x2b2336, 1);
      post.fillRoundedRect(-6, -24, 12, 48, 4);
      post.strokeRoundedRect(-6, -24, 12, 48, 4);

      const plateW = 264;
      const plateH = 44;
      const colorNum = Phaser.Display.Color.HexStringToColor(d.accentColor).color;
      post.fillStyle(colorNum, 1);
      post.fillRoundedRect(-12, -62, plateW, plateH, 16);
      post.strokeRoundedRect(-12, -62, plateW, plateH, 16);

      const label = this.add
        .text(120, -40, `${d.icon}  D${d.id}: ${d.shortName}`, {
          fontFamily: '"LilitaOne", "VarelaRound", sans-serif',
          fontSize: '18px',
          color: '#FFFFFF',
          stroke: '#2B2336',
          strokeThickness: 4,
        })
        .setOrigin(0.5);

      banner.add([post, label]);

      // Bridge connector between districts
      if (idx > 0) {
        const bx = d.startX;
        const bridgeColor =
          this.regionId === 'industrial_grand_strategy'
            ? 0x0284c7
            : this.regionId === 'early_modern_empires'
            ? 0xbe123c
            : this.regionId === 'global_medieval_empires'
            ? 0x0f766e
            : this.regionId === 'bronze_age_medieval'
            ? 0xb45309
            : this.regionId === 'deep_cosmos_toe'
            ? 0xf97316
            : this.regionId === 'exoplanets_alien_worlds'
            ? 0x6366f1
            : this.regionId === 'outer_solar_system'
            ? 0x0ea5e9
            : this.regionId === 'inner_solar_system'
            ? 0xf59e0b
            : this.regionId === 'econ_science_history'
            ? 0xe85d4a
            : this.regionId === 'mind_society_media'
            ? 0x14b8a6
            : this.regionId === 'anatomy_astronomy_earth'
            ? 0xf43f5e
            : this.regionId === 'cs_ai_engineering'
            ? 0x0d9488
            : this.regionId === 'futurism_science'
            ? 0x8b5cf6
            : this.regionId === 'black_holes_space'
            ? 0xf59e0b
            : this.regionId === 'origin_ecology'
            ? 0x10b981
            : this.regionId === 'human_immune'
            ? 0x14b8a6
            : this.regionId === 'fintech_cs_stem'
            ? 0x10b981
            : this.regionId === 'ela_rhetoric'
              ? 0x0ea5e9
              : this.regionId === 'ela_syntax'
                ? 0x7c3aed
                : this.regionId === 'ela_storybook'
                  ? 0xf43f5e
                : this.regionId === 'civics_econ_geo'
                  ? 0x0d9488
                  : this.regionId === 'us_history'
                    ? 0x2563eb
                    : this.regionId === 'history'
                      ? 0xb45309
                      : this.regionId === 'math_highschool'
                        ? 0xec4899
                        : this.regionId === 'math_prealgebra'
                          ? 0x6366f1
                          : this.regionId === 'math_elementary'
                            ? 0xf59e0b
                            : this.regionId === 'biology'
                              ? 0x16a34a
                              : this.regionId === 'earth_space'
                                ? 0x10b981
                                : this.regionId === 'physics'
                                  ? 0x0284c7
                                  : 0xd97706;
        g.fillStyle(bridgeColor, 1);
        g.fillRoundedRect(bx - 36, 616, 72, 86, 10);
        g.lineStyle(4, 0x2b2336, 0.9);
        g.strokeRoundedRect(bx - 36, 616, 72, 86, 10);
      }
    });
  }

  private buildEnvironmentalToys(): void {
    // 1. Drifting Interactive Clouds (or Berlin Airlift C-47 & GPS Satellites in R30)
    for (let cx = 240; cx < this.region.worldWidth; cx += 620) {
      const cy = 145 + ((cx * 17) % 130);
      const cloud = this.add.container(cx, cy).setDepth(-8);
      const cg = this.add.graphics();
      if (this.regionId === 'industrial_grand_strategy') {
        const variant = ((cx / 620) | 0) % 2;
        if (variant === 0) {
          // Swooping Berlin Airlift C-47 cargo plane trailing parachute supply crate
          cg.fillStyle(0xe2e8f0, 0.96);
          cg.lineStyle(3, 0x1e3a8a, 1);
          cg.fillRoundedRect(-30, -8, 60, 16, 8);
          cg.strokeRoundedRect(-30, -8, 60, 16, 8);
          // Swept wings + tail fin
          cg.fillStyle(0x0284c7, 1);
          cg.fillTriangle(-6, -8, 12, -26, 16, -8);
          cg.strokeTriangle(-6, -8, 12, -26, 16, -8);
          cg.fillTriangle(-28, -8, -36, -20, -20, -8);
          // Trailing parachute & supply crate
          cg.fillStyle(0xf8fafc, 0.95);
          cg.lineStyle(2, 0x0f766e, 1);
          cg.fillCircle(-46, 12, 9);
          cg.strokeCircle(-46, 12, 9);
          cg.fillStyle(0xf59e0b, 1);
          cg.fillRoundedRect(-51, 22, 10, 8, 2);
          cg.strokeRoundedRect(-51, 22, 10, 8, 2);
        } else {
          // Blinking GPS satellite with cyan solar wings & orbital pulse ring
          cg.fillStyle(0x0284c7, 0.96);
          cg.lineStyle(2.5, 0x0f172a, 1);
          cg.fillRoundedRect(-44, -9, 28, 18, 4);
          cg.strokeRoundedRect(-44, -9, 28, 18, 4);
          cg.fillRoundedRect(16, -9, 28, 18, 4);
          cg.strokeRoundedRect(16, -9, 28, 18, 4);
          cg.fillStyle(0xfacc15, 1);
          cg.fillRoundedRect(-12, -12, 24, 24, 6);
          cg.strokeRoundedRect(-12, -12, 24, 24, 6);
          cg.fillStyle(0x38bdf8, 1);
          cg.fillCircle(0, 0, 5);
        }
      } else if (this.regionId === 'early_modern_empires') {
        const variant = ((cx / 620) | 0) % 2;
        if (variant === 0) {
          // Manila Galleon trade-wind ribbon & compass rose parchment cloud
          cg.fillStyle(0xfef3c7, 0.94);
          cg.lineStyle(3, 0x78350f, 1);
          cg.fillRoundedRect(-44, -18, 88, 36, 12);
          cg.strokeRoundedRect(-44, -18, 88, 36, 12);
          // Turquoise trade-wind arc + Ottoman crimson & Prussian-blue pennants
          cg.fillStyle(0x0e7490, 1);
          cg.fillRoundedRect(-34, -8, 22, 16, 4);
          cg.strokeRoundedRect(-34, -8, 22, 16, 4);
          cg.fillStyle(0xfacc15, 1);
          cg.fillCircle(0, 0, 11);
          cg.strokeCircle(0, 0, 11);
          cg.fillStyle(0xbe123c, 1);
          cg.fillRoundedRect(16, -8, 18, 16, 4);
          cg.strokeRoundedRect(16, -8, 18, 16, 4);
        } else {
          // Clicking Chappe optical semaphore hilltop signal cloud
          cg.fillStyle(0xf8fafc, 0.94);
          cg.lineStyle(3, 0x1e3a8a, 1);
          cg.fillCircle(-18, 4, 20);
          cg.fillCircle(6, -6, 24);
          cg.fillCircle(28, 4, 18);
          cg.fillRoundedRect(-36, -6, 74, 24, 12);
          // Mini semaphore T-arm silhouette
          cg.fillStyle(0x1e3a8a, 1);
          cg.fillRect(4, -14, 4, 22);
          cg.fillRect(-10, -14, 32, 4);
          cg.fillStyle(0xfacc15, 1);
          cg.fillCircle(-10, -12, 4);
          cg.fillCircle(22, -12, 4);
        }
      } else if (this.regionId === 'global_medieval_empires') {
        const variant = ((cx / 620) | 0) % 2;
        if (variant === 0) {
          // Galloping Yam courier banner cloud waving a golden paiza tablet
          cg.fillStyle(0xfef3c7, 0.94);
          cg.lineStyle(3, 0x78350f, 1);
          cg.fillRoundedRect(-44, -18, 88, 36, 12);
          cg.strokeRoundedRect(-44, -18, 88, 36, 12);
          // Turquoise & vermilion Silk Road ribbon + golden paiza badge
          cg.fillStyle(0x0f766e, 1);
          cg.fillRoundedRect(-34, -8, 22, 16, 4);
          cg.strokeRoundedRect(-34, -8, 22, 16, 4);
          cg.fillStyle(0xfacc15, 1);
          cg.fillRoundedRect(-6, -11, 16, 22, 6);
          cg.strokeRoundedRect(-6, -11, 16, 22, 6);
          cg.fillStyle(0xdc2626, 1);
          cg.fillRoundedRect(16, -8, 18, 16, 4);
          cg.strokeRoundedRect(16, -8, 18, 16, 4);
        } else {
          // Fluttering Great Wall / Joseon signal-smoke puff cloud
          cg.fillStyle(0xf8fafc, 0.94);
          cg.lineStyle(3, 0x475569, 1);
          cg.fillCircle(-18, 4, 20);
          cg.fillCircle(6, -6, 24);
          cg.fillCircle(28, 4, 18);
          cg.fillRoundedRect(-36, -6, 74, 24, 12);
          // Warm signal-fire ember glow inside puff
          cg.fillStyle(0xea580c, 0.9);
          cg.fillCircle(6, -2, 8);
          cg.fillStyle(0xfacc15, 1);
          cg.fillCircle(6, -2, 4);
        }
      } else if (this.regionId === 'bronze_age_medieval') {
        const variant = ((cx / 620) | 0) % 2;
        if (variant === 0) {
          // Tiny marching rectangular Kings-and-Generals unit-block parade emblem on parchment cloud
          cg.fillStyle(0xfef3c7, 0.94);
          cg.lineStyle(3, 0x78350f, 1);
          cg.fillRoundedRect(-44, -18, 88, 36, 12);
          cg.strokeRoundedRect(-44, -18, 88, 36, 12);
          // Blue/crimson tactical rectangular unit blocks with diagonal X
          cg.fillStyle(0x1d4ed8, 1);
          cg.fillRoundedRect(-32, -8, 22, 16, 3);
          cg.strokeRoundedRect(-32, -8, 22, 16, 3);
          cg.fillStyle(0xb91c1c, 1);
          cg.fillRoundedRect(-4, -8, 22, 16, 3);
          cg.strokeRoundedRect(-4, -8, 22, 16, 3);
          cg.fillStyle(0x047857, 1);
          cg.fillRoundedRect(24, -8, 12, 16, 3);
          cg.strokeRoundedRect(24, -8, 12, 16, 3);
        } else {
          // Trotting Silk Road / Maritime trade-route banner cloud with compass rose
          cg.fillStyle(0xfffbeb, 0.94);
          cg.lineStyle(3, 0x92400e, 1);
          cg.fillCircle(-18, 4, 20);
          cg.fillCircle(6, -6, 24);
          cg.fillCircle(28, 4, 18);
          cg.fillRoundedRect(-36, -6, 74, 24, 12);
          cg.fillStyle(0xd97706, 1);
          cg.fillTriangle(6, -18, 12, -4, 0, -4);
          cg.fillStyle(0x1d4ed8, 1);
          cg.fillTriangle(6, 10, 12, -4, 0, -4);
        }
      } else if (this.regionId === 'deep_cosmos_toe') {
        const isFleet = ((cx / 620) | 0) % 2 === 0;
        if (isFleet) {
          // Gliding mini Hubble / JWST / LISA telescope trio
          cg.lineStyle(2.5, 0xf43f5e, 0.85);
          cg.strokeTriangle(-24, -8, -10, -20, 4, -8);
          cg.fillStyle(0xfacc15, 1);
          cg.lineStyle(2, 0x2b2336, 1);
          cg.fillCircle(-24, -8, 4.5);
          cg.fillCircle(-10, -20, 4.5);
          cg.fillCircle(4, -8, 4.5);
          // Mini JWST golden mirror
          cg.fillStyle(0xf59e0b, 1);
          cg.fillCircle(20, 4, 9);
          cg.strokeCircle(20, 4, 9);
          // Mini Hubble barrel
          cg.fillStyle(0x94a3b8, 1);
          cg.fillRoundedRect(-12, 6, 18, 8, 3);
          cg.strokeRoundedRect(-12, 6, 18, 8, 3);
        } else {
          // Floating butterfly planetary nebula sprite (magenta & emerald wings + white dwarf core)
          cg.fillStyle(0xec4899, 0.88);
          cg.lineStyle(2.5, 0x2b2336, 1);
          cg.fillEllipse(-16, 0, 26, 32);
          cg.strokeEllipse(-16, 0, 26, 32);
          cg.fillEllipse(16, 0, 26, 32);
          cg.strokeEllipse(16, 0, 26, 32);
          cg.fillStyle(0x2dd4bf, 0.8);
          cg.fillEllipse(-12, 0, 14, 18);
          cg.fillEllipse(12, 0, 14, 18);
          cg.fillStyle(0xffffff, 1);
          cg.fillCircle(0, 0, 6);
          cg.strokeCircle(0, 0, 6);
        }
      } else if (this.regionId === 'exoplanets_alien_worlds') {
        const isJwst = ((cx / 620) | 0) % 2 === 0;
        if (isJwst) {
          // Tiny golden JWST hexagon telescope gliding past transiting planets
          cg.fillStyle(0x94a3b8, 0.92);
          cg.lineStyle(2.5, 0x2b2336, 1);
          cg.fillTriangle(-28, 12, 0, 22, 28, 12);
          cg.strokeTriangle(-28, 12, 0, 22, 28, 12);
          cg.fillStyle(0xfacc15, 1);
          cg.beginPath();
          for (let i = 0; i < 6; i++) {
            const a = (Math.PI / 3) * i - Math.PI / 6;
            const px = Math.cos(a) * 14;
            const py = -4 + Math.sin(a) * 14;
            if (i === 0) cg.moveTo(px, py);
            else cg.lineTo(px, py);
          }
          cg.closePath();
          cg.fillPath();
          cg.strokePath();
          cg.fillStyle(0x1e293b, 1);
          cg.fillCircle(0, -4, 4);
          cg.fillStyle(0x38bdf8, 1);
          cg.fillCircle(26, -12, 5);
        } else {
          // Shimmering Einstein-ring microlens halo
          cg.lineStyle(4, 0xfacc15, 0.85);
          cg.strokeCircle(0, 0, 18);
          cg.lineStyle(2, 0x38bdf8, 0.75);
          cg.strokeCircle(0, 0, 25);
          cg.fillStyle(0x1e1b4b, 1);
          cg.fillCircle(0, 0, 7);
          cg.fillStyle(0xfef08a, 1);
          cg.fillCircle(0, 0, 2.5);
        }
      } else if (this.regionId === 'outer_solar_system') {
        const isVoyager = ((cx / 620) | 0) % 2 === 0;
        if (isVoyager) {
          // Tiny golden Voyager probe gliding past lined-up planets
          cg.lineStyle(3, 0x94a3b8, 1);
          cg.lineBetween(-32, 6, 4, 0);
          cg.fillStyle(0xf8fafc, 1);
          cg.lineStyle(3, 0x2b2336, 1);
          cg.fillEllipse(8, 0, 22, 34);
          cg.strokeEllipse(8, 0, 22, 34);
          cg.fillStyle(0xfacc15, 1);
          cg.fillCircle(2, 0, 7);
          cg.strokeCircle(2, 0, 7);
          cg.fillStyle(0x38bdf8, 1);
          cg.fillCircle(14, 0, 4);
        } else {
          // Dancing multi-color planetary aurora ribbon
          cg.lineStyle(6, 0x2dd4bf, 0.72);
          cg.beginPath();
          cg.moveTo(-36, 8);
          cg.lineTo(-14, -12);
          cg.lineTo(12, 6);
          cg.lineTo(36, -10);
          cg.strokePath();
          cg.lineStyle(4, 0xa855f7, 0.78);
          cg.beginPath();
          cg.moveTo(-32, 16);
          cg.lineTo(-10, -4);
          cg.lineTo(16, 14);
          cg.lineTo(38, -2);
          cg.strokePath();
        }
      } else if (this.regionId === 'inner_solar_system') {
        const isSolarSail = ((cx / 620) | 0) % 2 === 0;
        if (isSolarSail) {
          // Shimmering silver-and-gold solar-sail kite
          cg.fillStyle(0xfef3c7, 0.96);
          cg.lineStyle(3, 0x2b2336, 0.9);
          cg.fillTriangle(0, -26, 28, 0, 0, 24);
          cg.strokeTriangle(0, -26, 28, 0, 0, 24);
          cg.fillStyle(0xbae6fd, 0.94);
          cg.fillTriangle(0, -26, -28, 0, 0, 24);
          cg.strokeTriangle(0, -26, -28, 0, 0, 24);
          cg.fillStyle(0xf59e0b, 1);
          cg.fillCircle(0, 0, 6);
          cg.strokeCircle(0, 0, 6);
        } else {
          // Twinkling meteor streak & tiny frosty comet
          cg.lineStyle(4, 0x38bdf8, 0.75);
          cg.lineBetween(-38, -8, 10, 4);
          cg.lineStyle(2.5, 0xfef08a, 0.9);
          cg.lineBetween(-30, -2, 12, 4);
          cg.fillStyle(0xfef08a, 1);
          cg.lineStyle(3, 0x2b2336, 1);
          cg.fillCircle(14, 4, 10);
          cg.strokeCircle(14, 4, 10);
          cg.fillStyle(0x38bdf8, 1);
          cg.fillCircle(14, 4, 4);
        }
      } else if (this.regionId === 'econ_science_history') {
        const isChronicleCloud = ((cx / 620) | 0) % 2 === 0;
        if (isChronicleCloud) {
          // Parchment-ivory cloud with brass chronicle astrolabe medallion
          cg.fillStyle(0xfffbeb, 0.96);
          cg.lineStyle(3.5, 0x2b2336, 0.85);
          cg.fillCircle(-26, 4, 20);
          cg.fillCircle(0, -6, 26);
          cg.fillCircle(26, 4, 20);
          cg.fillRoundedRect(-34, 4, 68, 20, 10);
          cg.fillStyle(0xf59e0b, 1);
          cg.fillCircle(0, -4, 10);
          cg.strokeCircle(0, -4, 10);
          cg.fillStyle(0x0d9488, 1);
          cg.fillCircle(0, -4, 4);
        } else {
          // Warm coral-and-gold CrashCourse airship balloon
          cg.fillStyle(0xe85d4a, 1);
          cg.lineStyle(3, 0x2b2336, 1);
          cg.fillEllipse(0, -8, 56, 32);
          cg.strokeEllipse(0, -8, 56, 32);
          cg.fillStyle(0xfef08a, 1);
          cg.fillRect(-22, -12, 44, 7);
          cg.fillStyle(0x92400e, 1);
          cg.fillRoundedRect(-10, 12, 20, 11, 4);
          cg.strokeRoundedRect(-10, 12, 20, 11, 4);
        }
      } else if (this.regionId === 'mind_society_media') {
        const isThoughtCloud = ((cx / 620) | 0) % 2 === 0;
        if (isThoughtCloud) {
          // Playful pastel thought-bubble cloud with glowing lightbulb idea
          cg.fillStyle(0xffffff, 0.96);
          cg.lineStyle(3.5, 0x2b2336, 0.85);
          cg.fillCircle(-26, 4, 20);
          cg.fillCircle(0, -6, 26);
          cg.fillCircle(26, 4, 20);
          cg.fillRoundedRect(-34, 4, 68, 20, 10);
          cg.fillStyle(0xfef08a, 1);
          cg.fillCircle(0, -4, 9);
          cg.strokeCircle(0, -4, 9);
          cg.fillStyle(0x14b8a6, 0.9);
          cg.fillCircle(-18, 28, 5);
          cg.fillCircle(-26, 36, 3.5);
        } else {
          // Floating CrashCourse coral-and-teal hot-air owl balloon
          cg.fillStyle(0xf43f5e, 1);
          cg.lineStyle(3, 0x2b2336, 1);
          cg.fillCircle(0, -10, 20);
          cg.strokeCircle(0, -10, 20);
          cg.fillStyle(0xfef08a, 1);
          cg.fillCircle(-7, -12, 5.5);
          cg.fillCircle(7, -12, 5.5);
          cg.fillStyle(0x1e293b, 1);
          cg.fillCircle(-7, -12, 2.5);
          cg.fillCircle(7, -12, 2.5);
          cg.fillStyle(0x14b8a6, 1);
          cg.fillRoundedRect(-10, 11, 20, 11, 4);
          cg.strokeRoundedRect(-10, 11, 20, 11, 4);
        }
      } else if (this.regionId === 'anatomy_astronomy_earth') {
        const isStarWisp = ((cx / 620) | 0) % 2 === 0;
        if (isStarWisp) {
          // Twinkling star-nursery nebula wisp
          cg.fillStyle(0x818cf8, 0.85);
          cg.fillEllipse(0, 0, 62, 24);
          cg.fillStyle(0xf472b6, 0.85);
          cg.fillEllipse(10, -4, 34, 16);
          cg.fillStyle(0xfef08a, 1);
          cg.fillCircle(-12, -3, 4.5);
          cg.fillCircle(12, 2, 3.5);
          cg.fillCircle(0, -8, 3);
        } else {
          // Floating observatory balloon / lunar probe
          cg.fillStyle(0xf59e0b, 1);
          cg.lineStyle(3, 0x2b2336, 1);
          cg.fillCircle(0, -10, 18);
          cg.strokeCircle(0, -10, 18);
          cg.fillStyle(0x38bdf8, 1);
          cg.fillRoundedRect(-10, 8, 20, 12, 4);
          cg.strokeRoundedRect(-10, 8, 20, 12, 4);
          cg.fillStyle(0xfef08a, 1);
          cg.fillCircle(0, -10, 6);
        }
      } else if (this.regionId === 'cs_ai_engineering') {
        const isQuadcopter = ((cx / 620) | 0) % 2 === 1;
        if (isQuadcopter) {
          // Hovering mini-quadcopter drone companion
          cg.fillStyle(0x0d9488, 1);
          cg.lineStyle(3, 0x2b2336, 1);
          cg.fillRoundedRect(-26, -6, 52, 14, 6);
          cg.strokeRoundedRect(-26, -6, 52, 14, 6);
          cg.fillStyle(0x38bdf8, 0.9);
          cg.fillEllipse(-26, -12, 22, 6);
          cg.strokeEllipse(-26, -12, 22, 6);
          cg.fillEllipse(26, -12, 22, 6);
          cg.strokeEllipse(26, -12, 22, 6);
          cg.fillStyle(0xfacc15, 1);
          cg.fillCircle(0, 1, 5);
        } else {
          // Zooming TCP/IP packet-courier envelope with glowing wing-trail
          cg.fillStyle(0x0ea5e9, 0.96);
          cg.lineStyle(3, 0x2b2336, 1);
          cg.fillRoundedRect(-24, -14, 48, 28, 7);
          cg.strokeRoundedRect(-24, -14, 48, 28, 7);
          cg.fillStyle(0xfef08a, 1);
          cg.fillCircle(-10, 0, 4.5);
          cg.fillCircle(10, 0, 4.5);
          cg.fillStyle(0xf97316, 1);
          cg.fillRoundedRect(-4, -5, 8, 10, 2);
        }
      } else if (this.regionId === 'futurism_science') {
        const isBalloon = ((cx / 620) | 0) % 2 === 1;
        if (isBalloon) {
          // Stratospheric research balloon with solar sensor gondola
          cg.fillStyle(0xfefce8, 0.96);
          cg.lineStyle(3.5, 0x2b2336, 0.9);
          cg.fillCircle(0, -10, 24);
          cg.strokeCircle(0, -10, 24);
          cg.fillStyle(0x38bdf8, 0.85);
          cg.fillCircle(0, -10, 12);
          cg.lineStyle(2.5, 0x2b2336, 0.85);
          cg.beginPath();
          cg.moveTo(-8, 12);
          cg.lineTo(-5, 24);
          cg.moveTo(8, 12);
          cg.lineTo(5, 24);
          cg.strokePath();
          cg.fillStyle(0xf59e0b, 1);
          cg.fillRoundedRect(-10, 22, 20, 11, 3);
          cg.strokeRoundedRect(-10, 22, 20, 11, 3);
        } else {
          // Sunlit solarpunk cloud with golden solar glider
          cg.fillStyle(0xffffff, 0.95);
          cg.lineStyle(3.5, 0x2b2336, 0.55);
          cg.fillCircle(-30, 8, 22);
          cg.fillCircle(0, -4, 30);
          cg.fillCircle(32, 8, 22);
          cg.fillRoundedRect(-42, 6, 84, 24, 12);
          cg.fillStyle(0xfacc15, 0.95);
          cg.fillRoundedRect(-18, -14, 36, 9, 4);
        }
      } else if (this.regionId === 'black_holes_space') {
        const isDysonRing = ((cx / 620) | 0) % 2 === 1;
        if (isDysonRing) {
          // Orbiting golden Dyson-swarm megastructure silhouette in deep space
          cg.lineStyle(3.5, 0xfacc15, 0.78);
          cg.strokeEllipse(0, 0, 108, 34);
          cg.fillStyle(0xf59e0b, 0.9);
          cg.fillCircle(0, 0, 14);
          cg.fillStyle(0xfef08a, 1);
          cg.fillCircle(-38, -6, 5);
          cg.fillCircle(38, 6, 5);
          cg.fillCircle(12, -14, 4);
        } else {
          // Glowing Kurzgesagt violet-cyan nebula cloud with cute starlight eyes
          cg.fillStyle(0x7c3aed, 0.45);
          cg.fillCircle(-28, 6, 28);
          cg.fillCircle(2, -4, 34);
          cg.fillCircle(32, 8, 24);
          cg.fillStyle(0x38bdf8, 0.35);
          cg.fillEllipse(0, 8, 86, 28);
          cg.fillStyle(0xfef08a, 0.95);
          cg.fillCircle(-12, -2, 3);
          cg.fillCircle(14, 2, 3);
          cg.fillCircle(26, -12, 2.5);
        }
      } else {
        cg.fillStyle(0xffffff, 0.95);
        cg.lineStyle(4, 0x2b2336, 0.55);
        cg.fillCircle(-32, 8, 24);
        cg.fillCircle(0, -4, 32);
        cg.fillCircle(34, 8, 24);
        cg.fillRoundedRect(-44, 6, 88, 26, 13);
        cg.fillStyle(0x2b2336, 0.8);
        cg.fillCircle(-10, 6, 3);
        cg.fillCircle(10, 6, 3);
      }
      cloud.add(cg);
      cloud.setSize(120, 74);
      cloud.setInteractive({ useHandCursor: true });
      cloud.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        if (
          this.regionId === 'black_holes_space' ||
          this.regionId === 'futurism_science' ||
          this.regionId === 'cs_ai_engineering' ||
          this.regionId === 'anatomy_astronomy_earth' ||
          this.regionId === 'mind_society_media' ||
          this.regionId === 'econ_science_history' ||
          this.regionId === 'inner_solar_system' ||
          this.regionId === 'outer_solar_system' ||
          this.regionId === 'exoplanets_alien_worlds' ||
          this.regionId === 'deep_cosmos_toe' ||
          this.regionId === 'bronze_age_medieval' ||
          this.regionId === 'global_medieval_empires' ||
          this.regionId === 'early_modern_empires' ||
          this.regionId === 'industrial_grand_strategy'
        ) {
          this.audio.playStickerChime(false);
        } else {
          this.audio.playRain();
        }
        this.tweens.add({
          targets: cloud,
          scaleX: 1.18,
          scaleY: 0.82,
          duration: 120,
          yoyo: true,
          ease: 'Back.easeOut',
        });
        for (let i = 0; i < 10; i++) {
          this.spawnParticle(
            cloud.x + Phaser.Math.Between(-36, 36),
            cloud.y + 22,
            Phaser.Math.Between(-14, 14),
            Phaser.Math.Between(110, 180),
            this.regionId === 'black_holes_space' ||
            this.regionId === 'futurism_science' ||
            this.regionId === 'cs_ai_engineering' ||
            this.regionId === 'anatomy_astronomy_earth' ||
            this.regionId === 'mind_society_media' ||
            this.regionId === 'econ_science_history' ||
            this.regionId === 'inner_solar_system' ||
            this.regionId === 'outer_solar_system' ||
            this.regionId === 'exoplanets_alien_worlds' ||
            this.regionId === 'deep_cosmos_toe' ||
            this.regionId === 'bronze_age_medieval' ||
            this.regionId === 'global_medieval_empires' ||
            this.regionId === 'early_modern_empires' ||
            this.regionId === 'industrial_grand_strategy'
              ? i % 2 === 0
                ? 0xfacc15
                : 0x38bdf8
              : 0x38bdf8,
            5,
            0.75
          );
        }
      });
      this.clouds.push(cloud);
    }

    // 2. Per-District Interactive Toys
    this.region.districts.forEach((d) => {
      if (this.regionId === 'industrial_grand_strategy') {
        this.buildIndustrialGrandStrategyDistrictToys(d);
      } else if (this.regionId === 'early_modern_empires') {
        this.buildEarlyModernEmpiresDistrictToys(d);
      } else if (this.regionId === 'global_medieval_empires') {
        this.buildGlobalMedievalEmpiresDistrictToys(d);
      } else if (this.regionId === 'bronze_age_medieval') {
        this.buildBronzeAgeMedievalDistrictToys(d);
      } else if (this.regionId === 'deep_cosmos_toe') {
        this.buildDeepCosmosToeDistrictToys(d);
      } else if (this.regionId === 'exoplanets_alien_worlds') {
        this.buildExoplanetsAlienWorldsDistrictToys(d);
      } else if (this.regionId === 'outer_solar_system') {
        this.buildOuterSolarSystemDistrictToys(d);
      } else if (this.regionId === 'inner_solar_system') {
        this.buildInnerSolarSystemDistrictToys(d);
      } else if (this.regionId === 'econ_science_history') {
        this.buildEconScienceHistoryDistrictToys(d);
      } else if (this.regionId === 'mind_society_media') {
        this.buildMindSocietyMediaDistrictToys(d);
      } else if (this.regionId === 'anatomy_astronomy_earth') {
        this.buildAnatomyAstronomyEarthDistrictToys(d);
      } else if (this.regionId === 'cs_ai_engineering') {
        this.buildCsAiEngineeringDistrictToys(d);
      } else if (this.regionId === 'futurism_science') {
        this.buildFuturismScienceDistrictToys(d);
      } else if (this.regionId === 'black_holes_space') {
        this.buildBlackHolesSpaceDistrictToys(d);
      } else if (this.regionId === 'origin_ecology') {
        this.buildOriginEcologyDistrictToys(d);
      } else if (this.regionId === 'human_immune') {
        this.buildHumanImmuneDistrictToys(d);
      } else if (this.regionId === 'fintech_cs_stem') {
        this.buildFintechCsStemDistrictToys(d);
      } else if (this.regionId === 'ela_rhetoric') {
        this.buildElaRhetoricDistrictToys(d);
      } else if (this.regionId === 'ela_syntax') {
        this.buildElaSyntaxDistrictToys(d);
      } else if (this.regionId === 'ela_storybook') {
        this.buildElaStorybookDistrictToys(d);
      } else if (this.regionId === 'civics_econ_geo') {
        this.buildCivicsEconGeoDistrictToys(d);
      } else if (this.regionId === 'us_history') {
        this.buildUsHistoryDistrictToys(d);
      } else if (this.regionId === 'history') {
        this.buildHistoryDistrictToys(d);
      } else if (this.regionId === 'math_highschool') {
        this.buildHighSchoolDistrictToys(d);
      } else if (this.regionId === 'math_prealgebra') {
        this.buildPreAlgebraDistrictToys(d);
      } else if (this.regionId === 'math_elementary') {
        this.buildMathDistrictToys(d);
      } else if (this.regionId === 'biology') {
        this.buildBiologyDistrictToys(d);
      } else if (this.regionId === 'earth_space') {
        this.buildEarthSpaceDistrictToys(d);
      } else if (this.regionId === 'physics') {
        this.buildPhysicsDistrictToys(d);
      } else {
        this.buildChemistryDistrictToys(d);
      }

      // Bobbing Waterfront Boat / Industrial & Modern Companions (R30) / Historical Ships (R27–R29)
      const boatX = (d.startX + d.endX) * 0.5;
      const boatY = 985;
      const boat = this.add.container(boatX, boatY).setDepth(8);
      const btg = this.add.graphics();
      if (this.regionId === 'industrial_grand_strategy') {
        const variant = d.id % 3;
        if (variant === 1) {
          // Puffing Meiji brass locomotive gliding along waterfront rail loop
          btg.fillStyle(0x78350f, 1);
          btg.lineStyle(3, 0x2b2336, 1);
          btg.fillRoundedRect(-32, -8, 56, 20, 6);
          btg.strokeRoundedRect(-32, -8, 56, 20, 6);
          // Cab + brass smokestack + steam puff
          btg.fillStyle(0xb45309, 1);
          btg.fillRoundedRect(-32, -24, 22, 18, 4);
          btg.strokeRoundedRect(-32, -24, 22, 18, 4);
          btg.fillStyle(0xfacc15, 1);
          btg.fillRect(10, -24, 9, 16);
          btg.strokeRect(10, -24, 9, 16);
          btg.fillStyle(0xf8fafc, 0.92);
          btg.fillCircle(15, -31, 6.5);
          btg.fillCircle(23, -35, 5);
          // Brass drive wheels
          btg.fillStyle(0xfacc15, 1);
          btg.fillCircle(-18, 12, 7);
          btg.strokeCircle(-18, 12, 7);
          btg.fillCircle(2, 12, 7);
          btg.strokeCircle(2, 12, 7);
          btg.fillCircle(18, 12, 6);
          btg.strokeCircle(18, 12, 6);
        } else if (variant === 2) {
          // Bobbing colorful Malacca Strait intermodal container ship
          btg.fillStyle(0x0f172a, 1);
          btg.lineStyle(3, 0x2b2336, 1);
          btg.fillRoundedRect(-38, 2, 76, 16, 6);
          btg.strokeRoundedRect(-38, 2, 76, 16, 6);
          // Colorful stacked ISO containers
          btg.fillStyle(0xef4444, 1);
          btg.fillRoundedRect(-28, -10, 16, 12, 2);
          btg.strokeRoundedRect(-28, -10, 16, 12, 2);
          btg.fillStyle(0x0284c7, 1);
          btg.fillRoundedRect(-10, -10, 16, 12, 2);
          btg.strokeRoundedRect(-10, -10, 16, 12, 2);
          btg.fillStyle(0x10b981, 1);
          btg.fillRoundedRect(8, -10, 16, 12, 2);
          btg.strokeRoundedRect(8, -10, 16, 12, 2);
          btg.fillStyle(0xf59e0b, 1);
          btg.fillRoundedRect(-18, -21, 20, 11, 2);
          btg.strokeRoundedRect(-18, -21, 20, 11, 2);
          // White bridge tower
          btg.fillStyle(0xf8fafc, 1);
          btg.fillRoundedRect(18, -24, 12, 26, 3);
          btg.strokeRoundedRect(18, -24, 12, 26, 3);
        } else {
          // Floating Mulberry concrete caisson & spinning Bletchley rotor pontoon
          btg.fillStyle(0x475569, 1);
          btg.lineStyle(3, 0x2b2336, 1);
          btg.fillRoundedRect(-34, 0, 68, 16, 6);
          btg.strokeRoundedRect(-34, 0, 68, 16, 6);
          btg.fillStyle(0x047857, 1);
          btg.fillCircle(0, -8, 14);
          btg.strokeCircle(0, -8, 14);
          btg.fillStyle(0x34d399, 1);
          btg.fillCircle(0, -8, 7);
          btg.fillStyle(0xfacc15, 1);
          btg.fillCircle(-18, 8, 4);
          btg.fillCircle(18, 8, 4);
        }
      } else if (this.regionId === 'early_modern_empires') {
        const variant = d.id % 3;
        if (variant === 1) {
          // Bobbing Manila Galleon riding turquoise wind ribbons
          btg.fillStyle(0x78350f, 1);
          btg.lineStyle(3, 0x2b2336, 1);
          btg.fillRoundedRect(-34, 0, 68, 16, 7);
          btg.strokeRoundedRect(-34, 0, 68, 16, 7);
          // Cream-and-gold billowing galleon sails
          btg.fillStyle(0xfef3c7, 1);
          btg.fillRoundedRect(-22, -32, 22, 28, 5);
          btg.strokeRoundedRect(-22, -32, 22, 28, 5);
          btg.fillRoundedRect(4, -26, 18, 22, 4);
          btg.strokeRoundedRect(4, -26, 18, 22, 4);
          // Turquoise trade-wind pennant & gold trim
          btg.fillStyle(0x0e7490, 1);
          btg.fillTriangle(-12, -34, 8, -39, -12, -44);
          btg.fillStyle(0xfacc15, 1);
          btg.fillCircle(-12, 8, 3.5);
          btg.fillCircle(0, 8, 3.5);
          btg.fillCircle(12, 8, 3.5);
        } else if (variant === 2) {
          // Tiny armored Joseon Geobukseon turtle ship gliding through swirling straits
          btg.fillStyle(0x7c2d12, 1);
          btg.lineStyle(3, 0x2b2336, 1);
          btg.fillRoundedRect(-34, 2, 68, 14, 6);
          btg.strokeRoundedRect(-34, 2, 68, 14, 6);
          // Domed hexagonal iron-plated turtle roof
          btg.fillStyle(0x0f766e, 1);
          btg.fillEllipse(0, -4, 52, 22);
          btg.strokeEllipse(0, -4, 52, 22);
          // Dragon head prow at right
          btg.fillStyle(0xfacc15, 1);
          btg.fillCircle(30, -4, 7);
          btg.strokeCircle(30, -4, 7);
          btg.fillStyle(0xdc2626, 1);
          btg.fillCircle(34, -6, 3);
        } else {
          // Puffing early paddle-steamship & Qing canal barge
          btg.fillStyle(0x334155, 1);
          btg.lineStyle(3, 0x2b2336, 1);
          btg.fillRoundedRect(-34, 2, 68, 14, 6);
          btg.strokeRoundedRect(-34, 2, 68, 14, 6);
          // Brass paddlewheel
          btg.fillStyle(0xd97706, 1);
          btg.fillCircle(0, 10, 10);
          btg.strokeCircle(0, 10, 10);
          // Tall brass-banded smokestack + white steam puff
          btg.fillStyle(0x1e293b, 1);
          btg.fillRect(-10, -24, 12, 26);
          btg.strokeRect(-10, -24, 12, 26);
          btg.fillStyle(0xfacc15, 1);
          btg.fillRect(-10, -16, 12, 4);
          btg.fillStyle(0xf8fafc, 0.9);
          btg.fillCircle(-4, -32, 7);
          btg.fillCircle(5, -36, 6);
        }
      } else if (this.regionId === 'global_medieval_empires') {
        const variant = d.id % 3;
        if (variant === 1) {
          // Gliding Swahili lateen-sail dhow with coral hull & warm ochre sail
          btg.fillStyle(0x9a3412, 1);
          btg.lineStyle(3, 0x2b2336, 1);
          btg.fillRoundedRect(-30, 2, 60, 14, 7);
          btg.strokeRoundedRect(-30, 2, 60, 14, 7);
          // Triangular lateen sail
          btg.fillStyle(0xfef3c7, 1);
          btg.fillTriangle(-20, 0, 18, -32, 22, 0);
          btg.strokeTriangle(-20, 0, 18, -32, 22, 0);
          btg.fillStyle(0x0f766e, 1);
          btg.fillCircle(-6, 8, 3.5);
          btg.fillCircle(8, 8, 3.5);
        } else if (variant === 2) {
          // Towering Ming treasure-ship junk with vermilion-gold ribbed sails
          btg.fillStyle(0x7c2d12, 1);
          btg.lineStyle(3, 0x2b2336, 1);
          btg.fillRoundedRect(-34, 0, 68, 16, 6);
          btg.strokeRoundedRect(-34, 0, 68, 16, 6);
          btg.fillStyle(0xdc2626, 1);
          btg.fillRoundedRect(-20, -32, 24, 28, 4);
          btg.strokeRoundedRect(-20, -32, 24, 28, 4);
          btg.fillStyle(0xfacc15, 1);
          btg.fillRect(-19, -24, 22, 3);
          btg.fillRect(-19, -15, 22, 3);
          btg.fillStyle(0xf59e0b, 1);
          btg.fillRoundedRect(8, -24, 16, 20, 3);
          btg.strokeRoundedRect(8, -24, 16, 20, 3);
        } else {
          // Bobbing Venetian Arsenal modular galley hull with crimson-gold banner
          btg.fillStyle(0x78350f, 1);
          btg.lineStyle(3, 0x2b2336, 1);
          btg.fillRoundedRect(-34, 2, 68, 13, 6);
          btg.strokeRoundedRect(-34, 2, 68, 13, 6);
          btg.fillStyle(0xb91c1c, 1);
          btg.fillTriangle(-14, 0, 0, -28, 18, 0);
          btg.strokeTriangle(-14, 0, 0, -28, 18, 0);
          btg.fillStyle(0xfacc15, 1);
          btg.fillCircle(0, -10, 4);
          // Oar row along hull
          btg.fillStyle(0xfef3c7, 1);
          btg.fillRect(-20, 8, 8, 3);
          btg.fillRect(-6, 8, 8, 3);
          btg.fillRect(8, 8, 8, 3);
        }
      } else if (this.regionId === 'bronze_age_medieval') {
        const variant = d.id % 3;
        if (variant === 1) {
          // Bobbing Bronze-Age tin-and-copper merchant galley with ochre sail & cargo ingots
          btg.fillStyle(0x9a3412, 1);
          btg.lineStyle(3, 0x2b2336, 1);
          btg.fillRoundedRect(-30, 0, 60, 16, 7);
          btg.strokeRoundedRect(-30, 0, 60, 16, 7);
          btg.fillStyle(0xfef3c7, 1);
          btg.fillRoundedRect(-18, -28, 36, 24, 4);
          btg.strokeRoundedRect(-18, -28, 36, 24, 4);
          btg.fillStyle(0xd97706, 1);
          btg.fillRect(-18, -18, 36, 6);
          btg.fillStyle(0x0284c7, 1);
          btg.fillCircle(-12, -2, 4);
          btg.fillCircle(12, -2, 4);
        } else if (variant === 2) {
          // Gliding clinker-planked Viking dragon-prow longship with striped sail & round shields
          btg.fillStyle(0x78350f, 1);
          btg.lineStyle(3, 0x2b2336, 1);
          btg.fillRoundedRect(-34, 2, 68, 13, 6);
          btg.strokeRoundedRect(-34, 2, 68, 13, 6);
          // Curved dragon prow
          btg.fillStyle(0xd97706, 1);
          btg.fillTriangle(-32, 4, -42, -12, -26, -4);
          btg.strokeTriangle(-32, 4, -42, -12, -26, -4);
          // Red & cream striped square sail
          btg.fillStyle(0xb91c1c, 1);
          btg.fillRoundedRect(-16, -28, 32, 26, 3);
          btg.strokeRoundedRect(-16, -28, 32, 26, 3);
          btg.fillStyle(0xfef3c7, 1);
          btg.fillRect(-6, -26, 12, 22);
          // Round shields along gunwale
          btg.fillStyle(0xfacc15, 1);
          btg.fillCircle(-16, 6, 4.5);
          btg.fillCircle(0, 6, 4.5);
          btg.fillCircle(16, 6, 4.5);
        } else {
          // Fluttering Hanseatic cog with high stern castle & white-and-crimson sail
          btg.fillStyle(0x7c2d12, 1);
          btg.lineStyle(3, 0x2b2336, 1);
          btg.fillRoundedRect(-28, -2, 56, 18, 6);
          btg.strokeRoundedRect(-28, -2, 56, 18, 6);
          btg.fillRoundedRect(12, -14, 18, 14, 3);
          btg.strokeRoundedRect(12, -14, 18, 14, 3);
          btg.fillStyle(0xfffbeb, 1);
          btg.fillRoundedRect(-18, -32, 30, 26, 4);
          btg.strokeRoundedRect(-18, -32, 30, 26, 4);
          btg.fillStyle(0xb91c1c, 1);
          btg.fillRect(-18, -22, 30, 6);
          btg.fillRect(-6, -32, 6, 26);
        }
      } else if (this.regionId === 'deep_cosmos_toe') {
        const variant = d.id % 3;
        if (variant === 1) {
          // Tiny spinning lighthouse pulsar beaming twin cyan rays
          btg.lineStyle(5, 0x22d3ee, 0.85);
          btg.lineBetween(-32, -16, 32, 16);
          btg.lineStyle(2.5, 0xecfeff, 0.9);
          btg.lineBetween(-26, -13, 26, 13);
          btg.fillStyle(0x06b6d4, 1);
          btg.lineStyle(3, 0x2b2336, 1);
          btg.fillCircle(0, 0, 12);
          btg.strokeCircle(0, 0, 12);
          btg.fillStyle(0xfef08a, 1);
          btg.fillCircle(0, 0, 5);
        } else if (variant === 2) {
          // Pair of quantum-entangled twin orbs linked by a violet wave
          btg.lineStyle(3, 0xa855f7, 0.9);
          btg.lineBetween(-18, 0, 18, 0);
          btg.fillStyle(0x22d3ee, 1);
          btg.lineStyle(3, 0x2b2336, 1);
          btg.fillCircle(-18, 0, 11);
          btg.strokeCircle(-18, 0, 11);
          btg.fillStyle(0xec4899, 1);
          btg.fillCircle(18, 0, 11);
          btg.strokeCircle(18, 0, 11);
          btg.fillStyle(0xffffff, 0.9);
          btg.fillCircle(-21, -3, 3);
          btg.fillCircle(15, -3, 3);
        } else {
          // Rippling gravitational-wave neutron-star duo
          btg.lineStyle(2.5, 0xfacc15, 0.7);
          btg.strokeCircle(0, 0, 24);
          btg.lineStyle(2, 0x38bdf8, 0.75);
          btg.strokeCircle(0, 0, 16);
          btg.fillStyle(0x38bdf8, 1);
          btg.lineStyle(2.5, 0x2b2336, 1);
          btg.fillCircle(-8, -3, 7);
          btg.strokeCircle(-8, -3, 7);
          btg.fillStyle(0xf59e0b, 1);
          btg.fillCircle(8, 3, 7);
          btg.strokeCircle(8, 3, 7);
        }
      } else if (this.regionId === 'exoplanets_alien_worlds') {
        const variant = d.id % 3;
        if (variant === 1) {
          // Wobbling binary twin-star duo
          btg.lineStyle(2.5, 0xfef08a, 0.75);
          btg.strokeEllipse(0, 0, 52, 20);
          btg.fillStyle(0xf59e0b, 1);
          btg.lineStyle(3, 0x2b2336, 1);
          btg.fillCircle(-16, -2, 13);
          btg.strokeCircle(-16, -2, 13);
          btg.fillStyle(0x38bdf8, 1);
          btg.fillCircle(16, 2, 10);
          btg.strokeCircle(16, 2, 10);
        } else if (variant === 2) {
          // Bobbing marshmallow Super-Puff cotton-candy planet sprite
          btg.fillStyle(0xf9a8d4, 1);
          btg.lineStyle(3.5, 0x2b2336, 1);
          btg.fillCircle(0, 0, 22);
          btg.strokeCircle(0, 0, 22);
          btg.fillStyle(0xfce7f3, 0.9);
          btg.fillEllipse(-4, -7, 22, 10);
          btg.fillStyle(0x2b2336, 1);
          btg.fillCircle(-7, 2, 2.5);
          btg.fillCircle(7, 2, 2.5);
        } else {
          // Darting hypervelocity star-spark
          btg.lineStyle(4, 0x38bdf8, 0.8);
          btg.lineBetween(-30, 8, -4, 0);
          btg.lineStyle(3, 0xfef08a, 0.9);
          btg.lineBetween(-22, 12, -2, 3);
          btg.fillStyle(0xffffff, 1);
          btg.lineStyle(3, 0x2b2336, 1);
          btg.fillCircle(6, 0, 12);
          btg.strokeCircle(6, 0, 12);
          btg.fillStyle(0x67e8f9, 1);
          btg.fillCircle(6, 0, 6);
        }
      } else if (this.regionId === 'outer_solar_system') {
        const variant = d.id % 3;
        if (variant === 1) {
          // Puffing Enceladus ice-plume sprite
          btg.fillStyle(0xecfeff, 1);
          btg.lineStyle(3.5, 0x2b2336, 1);
          btg.fillCircle(0, 0, 22);
          btg.strokeCircle(0, 0, 22);
          btg.lineStyle(3, 0x2dd4bf, 1);
          btg.lineBetween(-12, 8, 12, 4);
          btg.lineBetween(-10, 14, 10, 11);
          btg.fillStyle(0x67e8f9, 0.9);
          btg.fillCircle(-6, -28, 6);
          btg.fillCircle(4, -34, 5);
          btg.fillCircle(10, -25, 4);
        } else if (variant === 2) {
          // Tumbling sponge-like Hyperion moon
          btg.fillStyle(0xd6d3d1, 1);
          btg.lineStyle(3.5, 0x2b2336, 1);
          btg.fillEllipse(0, 0, 52, 34);
          btg.strokeEllipse(0, 0, 52, 34);
          btg.fillStyle(0x78716c, 0.85);
          btg.fillCircle(-12, -5, 6);
          btg.fillCircle(4, -7, 5);
          btg.fillCircle(14, 3, 6);
          btg.fillCircle(-4, 7, 5);
          btg.fillCircle(-17, 6, 4);
        } else {
          // Bobbing red contact-binary snowman Arrokoth
          btg.fillStyle(0xb91c1c, 1);
          btg.lineStyle(3.5, 0x2b2336, 1);
          btg.fillCircle(-11, 6, 17);
          btg.strokeCircle(-11, 6, 17);
          btg.fillCircle(11, -7, 13);
          btg.strokeCircle(11, -7, 13);
          btg.fillStyle(0xfef2f2, 0.85);
          btg.fillCircle(1, -1, 4);
        }
      } else if (this.regionId === 'inner_solar_system') {
        const isRover = d.id % 2 === 1;
        if (isRover) {
          // Cheerful rolling Perseverance-style Mars rover
          btg.fillStyle(0xf8fafc, 1);
          btg.lineStyle(3.5, 0x2b2336, 1);
          btg.fillRoundedRect(-34, -18, 68, 26, 8);
          btg.strokeRoundedRect(-34, -18, 68, 26, 8);
          btg.fillStyle(0xf59e0b, 1);
          btg.fillRect(-28, -10, 56, 8);
          // Camera mast & friendly eye lens
          btg.fillStyle(0x94a3b8, 1);
          btg.fillRect(14, -40, 7, 22);
          btg.strokeRect(14, -40, 7, 22);
          btg.fillStyle(0xf8fafc, 1);
          btg.fillRoundedRect(8, -48, 22, 13, 4);
          btg.strokeRoundedRect(8, -48, 22, 13, 4);
          btg.fillStyle(0x38bdf8, 1);
          btg.fillCircle(22, -41, 4);
          // 3 rocker-bogie wheels
          btg.fillStyle(0x334155, 1);
          btg.fillCircle(-24, 12, 9);
          btg.strokeCircle(-24, 12, 9);
          btg.fillCircle(0, 12, 9);
          btg.strokeCircle(0, 12, 9);
          btg.fillCircle(24, 12, 9);
          btg.strokeCircle(24, 12, 9);
        } else {
          // Orbiting deep-space probe with blue solar wings & golden dish
          btg.fillStyle(0x2563eb, 1);
          btg.lineStyle(3, 0x2b2336, 1);
          btg.fillRoundedRect(-54, -8, 32, 16, 4);
          btg.strokeRoundedRect(-54, -8, 32, 16, 4);
          btg.fillRoundedRect(22, -8, 32, 16, 4);
          btg.strokeRoundedRect(22, -8, 32, 16, 4);
          btg.fillStyle(0xf59e0b, 1);
          btg.fillRoundedRect(-20, -16, 40, 32, 8);
          btg.strokeRoundedRect(-20, -16, 40, 32, 8);
          btg.fillStyle(0xf8fafc, 1);
          btg.fillCircle(0, -24, 12);
          btg.strokeCircle(0, -24, 12);
          btg.fillStyle(0x38bdf8, 1);
          btg.fillCircle(0, -24, 4);
        }
      } else if (this.regionId === 'econ_science_history') {
        const isDhow = d.id % 2 === 1;
        btg.fillStyle(isDhow ? 0x92400e : 0xe85d4a, 1);
        btg.lineStyle(3.5, 0x2b2336, 1);
        btg.fillRoundedRect(-44, -6, 88, 24, 10);
        btg.strokeRoundedRect(-44, -6, 88, 24, 10);
        if (isDhow) {
          // Sailing Monsoon Dhow with billowing lateen sail
          btg.fillStyle(0xfffbeb, 1);
          btg.fillTriangle(-24, -8, 12, -44, 24, -8);
          btg.strokeTriangle(-24, -8, 12, -44, 24, -8);
          btg.fillStyle(0xf59e0b, 1);
          btg.fillRect(-30, 2, 60, 5);
        } else {
          // Comparative-Advantage Cargo / Ming Treasure Junk with ribbed sail
          btg.fillStyle(0x0d9488, 1);
          btg.fillRoundedRect(-22, -38, 44, 30, 6);
          btg.strokeRoundedRect(-22, -38, 44, 30, 6);
          btg.lineStyle(2, 0xfef08a, 1);
          btg.lineBetween(-20, -28, 20, -28);
          btg.lineBetween(-20, -18, 20, -18);
          btg.fillStyle(0xf59e0b, 1);
          btg.fillCircle(0, -44, 5);
        }
      } else if (this.regionId === 'mind_society_media') {
        const isTheseus = d.id % 2 === 0;
        btg.fillStyle(isTheseus ? 0xd97706 : 0x14b8a6, 1);
        btg.lineStyle(3.5, 0x2b2336, 1);
        btg.fillRoundedRect(-42, -6, 84, 24, 10);
        btg.strokeRoundedRect(-42, -6, 84, 24, 10);
        if (isTheseus) {
          btg.fillStyle(0xfef3c7, 1);
          btg.fillTriangle(-2, -36, -2, -8, 24, -14);
          btg.strokeTriangle(-2, -36, -2, -8, 24, -14);
          btg.fillStyle(0xf59e0b, 1);
          btg.fillRoundedRect(-28, 0, 18, 10, 3);
          btg.fillStyle(0x38bdf8, 1);
          btg.fillRoundedRect(10, 0, 18, 10, 3);
        } else {
          btg.fillStyle(0xfff7ed, 1);
          btg.fillRoundedRect(-20, -26, 40, 20, 8);
          btg.strokeRoundedRect(-20, -26, 40, 20, 8);
          btg.fillStyle(0xf43f5e, 1);
          btg.fillCircle(0, -16, 6);
        }
      } else if (this.regionId === 'anatomy_astronomy_earth') {
        const isAxonBoat = d.id % 2 === 1;
        btg.fillStyle(isAxonBoat ? 0xf43f5e : 0x6366f1, 1);
        btg.lineStyle(3.5, 0x2b2336, 1);
        btg.fillRoundedRect(-40, -6, 80, 24, 10);
        btg.strokeRoundedRect(-40, -6, 80, 24, 10);
        if (isAxonBoat) {
          btg.fillStyle(0xfef08a, 1);
          btg.fillRoundedRect(-18, -26, 36, 20, 8);
          btg.strokeRoundedRect(-18, -26, 36, 20, 8);
          btg.fillStyle(0x14b8a6, 1);
          btg.fillCircle(-6, -16, 4);
          btg.fillCircle(6, -16, 4);
        } else {
          btg.fillStyle(0xf8fafc, 1);
          btg.fillRoundedRect(-20, -26, 40, 20, 8);
          btg.strokeRoundedRect(-20, -26, 40, 20, 8);
          btg.fillStyle(0xf59e0b, 1);
          btg.fillCircle(0, -32, 7);
          btg.strokeCircle(0, -32, 7);
        }
        boat.add(btg);
        boat.setSize(92, 62);
        boat.setInteractive({ useHandCursor: true });
        boat.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
          ev.stopPropagation();
          this.audio.playStickerChime(false);
          this.tweens.add({
            targets: boat,
            y: boatY - 14,
            angle: 6,
            duration: 160,
            yoyo: true,
            ease: 'Back.easeOut',
          });
          this.showFloatingToast(
            boat.x,
            boat.y - 48,
            isAxonBoat
              ? '⚡ Bio-Pulse Skiff: Action Potential 120 m/s!'
              : '🌙 Lunar Rover Pod: Celebrating 1,000 STEM Games!',
            '#FFFFFF',
            isAxonBoat ? '#BE123C' : '#312E81'
          );
          this.spawnSparkles(boat.x, boat.y - 12, isAxonBoat ? '#FEF08A' : '#38BDF8', 10);
        });
        this.boats.push(boat);
        return;
      } else if (this.regionId === 'cs_ai_engineering') {
        // Blinking Vacuum-Tube Mascot Skiff / Autonomous LiDAR Hydro-Boat
        const isTubeMascot = d.id % 2 === 1;
        btg.fillStyle(isTubeMascot ? 0xd97706 : 0x0d9488, 1);
        btg.lineStyle(3.5, 0x2b2336, 1);
        btg.fillRoundedRect(-40, -6, 80, 24, 10);
        btg.strokeRoundedRect(-40, -6, 80, 24, 10);
        if (isTubeMascot) {
          // Cute glowing glass vacuum-tube mascot riding the skiff
          btg.fillStyle(0xe0f2fe, 0.9);
          btg.fillRoundedRect(-14, -34, 28, 30, 12);
          btg.strokeRoundedRect(-14, -34, 28, 30, 12);
          btg.fillStyle(0xf97316, 1);
          btg.fillCircle(0, -18, 7);
          btg.fillStyle(0x2b2336, 1);
          btg.fillCircle(-5, -24, 2.5);
          btg.fillCircle(5, -24, 2.5);
        } else {
          // Autonomous sensor-fusion dome with LiDAR spinner
          btg.fillStyle(0x0ea5e9, 1);
          btg.fillRoundedRect(-22, -24, 44, 18, 8);
          btg.strokeRoundedRect(-22, -24, 44, 18, 8);
          btg.fillStyle(0xfacc15, 1);
          btg.fillCircle(0, -28, 7);
          btg.strokeCircle(0, -28, 7);
        }
        boat.add(btg);
        boat.setSize(92, 62);
        boat.setInteractive({ useHandCursor: true });
        boat.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
          ev.stopPropagation();
          this.audio.playCircuitSwitch(true);
          this.tweens.add({
            targets: boat,
            y: boatY - 14,
            angle: 6,
            duration: 160,
            yoyo: true,
            ease: 'Back.easeOut',
          });
          this.showFloatingToast(
            boat.x,
            boat.y - 48,
            isTubeMascot
              ? '💡 Vacuum-Tube Mascot: Filament Warmed Up!'
              : '📡 Autonomous Hydro-Bot: LiDAR + Radar Fused!',
            '#FFFFFF',
            isTubeMascot ? '#B45309' : '#0F766E'
          );
          this.spawnSparkles(boat.x, boat.y - 12, isTubeMascot ? '#FACC15' : '#2DD4BF', 10);
        });
        this.boats.push(boat);
        return;
      } else if (this.regionId === 'futurism_science') {
        // Buzzing solar-powered river-plastic sweeper boat!
        const isSweeper = d.id % 2 === 1;
        btg.fillStyle(isSweeper ? 0x10b981 : 0x06b6d4, 1);
        btg.lineStyle(3.5, 0x2b2336, 1);
        btg.fillRoundedRect(-40, -6, 80, 24, 10);
        btg.strokeRoundedRect(-40, -6, 80, 24, 10);
        // Solar canopy roof
        btg.fillStyle(0xfacc15, 1);
        btg.fillRoundedRect(-26, -24, 52, 14, 5);
        btg.strokeRoundedRect(-26, -24, 52, 14, 5);
        // Conveyor scoop / desalination dome
        btg.fillStyle(0xffffff, 1);
        btg.fillCircle(0, -10, 8);
        btg.strokeCircle(0, -10, 8);
        boat.add(btg);
        boat.setSize(92, 58);
        boat.setInteractive({ useHandCursor: true });
        boat.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
          ev.stopPropagation();
          this.audio.playBubble(5);
          this.tweens.add({
            targets: boat,
            y: boatY - 14,
            angle: 6,
            duration: 170,
            yoyo: true,
            ease: 'Back.easeOut',
          });
          this.showFloatingToast(
            boat.x,
            boat.y - 46,
            isSweeper
              ? '🚤 River-Plastic Interceptor: Waterway Swept Clean!'
              : '☀️ Solar Desal Catamaran: Clean Fresh Water!',
            '#FFFFFF',
            isSweeper ? '#047857' : '#0E7490'
          );
          this.spawnSparkles(boat.x, boat.y - 10, isSweeper ? '#34D399' : '#38BDF8', 10);
        });
        this.boats.push(boat);
        return;
      } else if (this.regionId === 'black_holes_space') {
        // Adorable Kurzgesagt-style floating cosmic companion (smiling neutron-star mascot or golden Dyson-mirror drone)
        const isNeutronMascot = d.id % 2 === 1;
        if (isNeutronMascot) {
          btg.fillStyle(0x38bdf8, 0.25);
          btg.fillCircle(0, -4, 32);
          btg.fillStyle(0x0ea5e9, 1);
          btg.lineStyle(3.5, 0x2b2336, 1);
          btg.fillCircle(0, -4, 22);
          btg.strokeCircle(0, -4, 22);
          btg.lineStyle(3, 0xfacc15, 0.9);
          btg.strokeEllipse(0, -4, 62, 16);
          btg.fillStyle(0xffffff, 1);
          btg.fillCircle(-7, -7, 4.5);
          btg.fillCircle(7, -7, 4.5);
          btg.fillStyle(0x0f172a, 1);
          btg.fillCircle(-7, -7, 2.2);
          btg.fillCircle(7, -7, 2.2);
        } else {
          // Buzzing Golden Dyson-Mirror Drone
          btg.fillStyle(0xf59e0b, 1);
          btg.lineStyle(3.5, 0x2b2336, 1);
          btg.fillRoundedRect(-36, -12, 22, 18, 4);
          btg.strokeRoundedRect(-36, -12, 22, 18, 4);
          btg.fillRoundedRect(14, -12, 22, 18, 4);
          btg.strokeRoundedRect(14, -12, 22, 18, 4);
          btg.fillStyle(0x312e81, 1);
          btg.fillCircle(0, -4, 16);
          btg.strokeCircle(0, -4, 16);
          btg.fillStyle(0x22d3ee, 1);
          btg.fillCircle(0, -4, 7);
        }
        boat.add(btg);
        boat.setSize(86, 60);
        boat.setInteractive({ useHandCursor: true });
        boat.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
          ev.stopPropagation();
          this.audio.playStickerChime(false);
          this.tweens.add({
            targets: boat,
            scaleX: 1.24,
            scaleY: 0.82,
            angle: isNeutronMascot ? 360 : 12,
            duration: isNeutronMascot ? 420 : 180,
            yoyo: !isNeutronMascot,
            ease: 'Back.easeOut',
          });
          this.showFloatingToast(
            boat.x,
            boat.y - 46,
            isNeutronMascot ? '⭐ Neutron-Star Mascot: 700 Spins/Sec!' : '🛰️ Dyson-Mirror Drone: Beaming Type-II Power!',
            '#FEF08A',
            '#1E1B4B'
          );
          this.spawnSparkles(boat.x, boat.y - 10, isNeutronMascot ? '#38BDF8' : '#FACC15', 10);
        });
        this.boats.push(boat);
        return;
      } else if (this.regionId === 'origin_ecology') {
        // Adorable Color-Shifting Bioluminescent Octopus bobbing along the bay!
        const camoPalette = [
          { hex: 0xec4899, label: '🐙 Chromatophore Shift: Coral Pink!', bg: '#BE185D' },
          { hex: 0x06b6d4, label: '🐙 Chromatophore Shift: Abyssal Cyan!', bg: '#0E7490' },
          { hex: 0xf59e0b, label: '🐙 Chromatophore Shift: Amber Reef!', bg: '#B45309' },
          { hex: 0x8b5cf6, label: '🐙 Chromatophore Shift: Twilight Violet!', bg: '#6D28D9' },
        ];
        let octoIdx = d.id % camoPalette.length;
        const drawOcto = (col: number) => {
          btg.clear();
          btg.fillStyle(col, 1);
          btg.lineStyle(3.5, 0x2b2336, 1);
          btg.fillCircle(0, -10, 22);
          btg.strokeCircle(0, -10, 22);
          // Tentacles
          for (let ti = -3; ti <= 3; ti++) {
            btg.fillEllipse(ti * 9, 12, 11, 14);
            btg.strokeEllipse(ti * 9, 12, 11, 14);
          }
          // Expressive eyes
          btg.fillStyle(0xffffff, 1);
          btg.fillCircle(-8, -12, 5.5);
          btg.fillCircle(8, -12, 5.5);
          btg.fillStyle(0x2b2336, 1);
          btg.fillCircle(-8, -12, 2.8);
          btg.fillCircle(8, -12, 2.8);
        };
        drawOcto(camoPalette[octoIdx].hex);
        boat.add(btg);
        boat.setSize(86, 60);
        boat.setInteractive({ useHandCursor: true });
        boat.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
          ev.stopPropagation();
          octoIdx = (octoIdx + 1) % camoPalette.length;
          drawOcto(camoPalette[octoIdx].hex);
          this.audio.playBubble(5);
          this.tweens.add({
            targets: boat,
            scaleX: 1.24,
            scaleY: 0.78,
            duration: 140,
            yoyo: true,
            ease: 'Back.easeOut',
          });
          this.showFloatingToast(boat.x, boat.y - 46, camoPalette[octoIdx].label, '#FFFFFF', camoPalette[octoIdx].bg);
          for (let i = 0; i < 8; i++) {
            this.spawnParticle(
              boat.x + Phaser.Math.Between(-28, 28),
              boat.y - 12,
              Phaser.Math.Between(-24, 24),
              Phaser.Math.Between(-75, -35),
              camoPalette[octoIdx].hex,
              5,
              0.85
            );
          }
        });
      } else if (this.regionId === 'human_immune') {
        // Squishy biconcave Red Blood Cell bobbing along the capillary river!
        btg.fillStyle(0xf43f5e, 1);
        btg.lineStyle(4, 0x2b2336, 1);
        btg.fillEllipse(0, 0, 74, 38);
        btg.strokeEllipse(0, 0, 74, 38);
        btg.fillStyle(0xbe123c, 0.72);
        btg.fillEllipse(0, 1, 38, 16);
        // Cute smiling eyes on the squishy RBC
        btg.fillStyle(0x2b2336, 1);
        btg.fillCircle(-12, -4, 3);
        btg.fillCircle(12, -4, 3);
        boat.add(btg);
        boat.setSize(86, 52);
        boat.setInteractive({ useHandCursor: true });
        boat.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
          ev.stopPropagation();
          this.audio.playBubble(5);
          this.tweens.add({
            targets: boat,
            scaleX: 1.26,
            scaleY: 0.76,
            duration: 140,
            yoyo: true,
            ease: 'Back.easeOut',
          });
          this.showFloatingToast(boat.x, boat.y - 44, '🩸 O₂ Delivery Squish!', '#FFFFFF', '#BE123C');
          for (let i = 0; i < 8; i++) {
            this.spawnParticle(
              boat.x + Phaser.Math.Between(-28, 28),
              boat.y - 10,
              Phaser.Math.Between(-45, 45),
              Phaser.Math.Between(-75, -25),
              i % 2 === 0 ? 0x38bdf8 : 0xfecdd3,
              5,
              0.65
            );
          }
        });
        this.boats.push(boat);
        return;
      }
      const hullColor =
        this.regionId === 'fintech_cs_stem'
          ? d.isNight
            ? 0xea580c
            : 0x10b981
          : this.regionId === 'ela_rhetoric'
            ? d.isNight
              ? 0xe11d48
              : 0x0284c7
            : this.regionId === 'ela_syntax'
              ? d.isNight
                ? 0x4f46e5
                : 0x7c3aed
              : this.regionId === 'ela_storybook'
                ? d.id % 2 === 0
                  ? 0x7c3aed
                  : 0xf43f5e
                : this.regionId === 'civics_econ_geo'
                  ? d.isNight
                    ? 0xea580c
                    : 0x0d9488
                  : this.regionId === 'us_history'
                    ? d.isNight
                      ? 0x1d4ed8
                      : 0xc2410c
                    : this.regionId === 'history'
                      ? d.isNight
                        ? 0x0e7490
                        : 0xb45309
                      : this.regionId === 'math_highschool'
                        ? d.isNight
                          ? 0x06b6d4
                          : 0xf43f5e
                        : this.regionId === 'math_prealgebra'
                          ? d.isNight
                            ? 0xec4899
                            : 0x4f46e5
                          : this.regionId === 'math_elementary'
                            ? d.isNight
                              ? 0x6366f1
                              : 0xf59e0b
                            : this.regionId === 'biology'
                              ? d.isNight
                                ? 0x38bdf8
                                : 0x16a34a
                              : this.regionId === 'earth_space'
                                ? d.isNight
                                  ? 0x14b8a6
                                  : 0x0ea5e9
                                : this.regionId === 'physics'
                                  ? d.isNight
                                    ? 0x3b82f6
                                    : 0xfacc15
                                  : d.isNight
                                    ? 0x6d28d9
                                    : 0xff6b6b;
      btg.fillStyle(hullColor, 1);
      btg.lineStyle(4, 0x2b2336, 1);
      btg.beginPath();
      btg.moveTo(-42, 0);
      btg.lineTo(42, 0);
      btg.lineTo(28, 20);
      btg.lineTo(-28, 20);
      btg.closePath();
      btg.fillPath();
      btg.strokePath();
      btg.fillStyle(0xffffff, 1);
      btg.fillRoundedRect(-16, -20, 32, 20, 6);
      btg.strokeRoundedRect(-16, -20, 32, 20, 6);
      btg.fillStyle(
        this.regionId === 'fintech_cs_stem'
          ? 0xfacc15
          : this.regionId === 'ela_rhetoric'
          ? 0xfacc15
          : this.regionId === 'ela_syntax'
            ? 0xf59e0b
            : this.regionId === 'ela_storybook'
              ? 0xfacc15
            : this.regionId === 'civics_econ_geo'
              ? 0xfacc15
              : this.regionId === 'us_history'
                ? 0xfacc15
                : this.regionId === 'history'
                  ? 0xf59e0b
                  : this.regionId === 'math_highschool'
                    ? 0xfacc15
                    : this.regionId === 'math_prealgebra'
                      ? 0xfacc15
                      : this.regionId === 'math_elementary'
                        ? 0xef4444
                        : this.regionId === 'biology'
                          ? 0x22c55e
                          : this.regionId === 'earth_space'
                            ? 0xf59e0b
                            : this.regionId === 'physics'
                              ? 0x38bdf8
                              : 0xfacc15,
        1
      );
      btg.fillRoundedRect(4, -32, 10, 14, 3);
      btg.strokeRoundedRect(4, -32, 10, 14, 3);
      boat.add(btg);
      boat.setSize(96, 62);
      boat.setInteractive({ useHandCursor: true });
      boat.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        if (d.isNight) {
          this.audio.playFirework();
          this.spawnFireworkBurst(boat.x, boat.y - 160);
        } else {
          this.audio.playBoatHorn();
        }
        this.tweens.add({
          targets: boat,
          y: boatY - 14,
          angle: 6,
          duration: 180,
          yoyo: true,
          ease: 'Sine.easeOut',
        });
        for (let i = 0; i < 6; i++) {
          this.spawnParticle(
            boat.x + Phaser.Math.Between(-30, 30),
            boat.y + 18,
            Phaser.Math.Between(-45, 45),
            Phaser.Math.Between(-40, -15),
            0xe0f2fe,
            5,
            0.55
          );
        }
      });
      this.boats.push(boat);
    });
  }

  private buildChemistryDistrictToys(d: RegionDef['districts'][number]): void {
    // Flame-Test Streetlamp
    const lampX = d.startX + 76;
    const lampY = 696;
    let flameIdx = (d.id - 1) % FLAME_TESTS.length;
    const lamp = this.add.container(lampX, lampY).setDepth(12);
    const lg = this.add.graphics();
    lg.fillStyle(0x334155, 1);
    lg.lineStyle(3.5, 0x2b2336, 1);
    lg.fillRoundedRect(-5, -64, 10, 66, 4);
    lg.strokeRoundedRect(-5, -64, 10, 66, 4);
    lg.fillRoundedRect(-14, -4, 28, 10, 5);
    lg.strokeRoundedRect(-14, -4, 28, 10, 5);
    const bulb = this.add.circle(0, -72, 14, FLAME_TESTS[flameIdx].color, 1).setStrokeStyle(3.5, 0x2b2336);
    const glow = this.add.circle(0, -72, 24, FLAME_TESTS[flameIdx].color, 0.28);
    lamp.add([lg, glow, bulb]);
    lamp.setSize(48, 96);
    lamp.setInteractive({ useHandCursor: true });
    lamp.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      flameIdx = (flameIdx + 1) % FLAME_TESTS.length;
      const ft = FLAME_TESTS[flameIdx];
      bulb.setFillStyle(ft.color, 1);
      glow.setFillStyle(ft.color, 0.35);
      this.audio.playBeakerClink(0.9 + flameIdx * 0.12);
      this.showFloatingToast(lamp.x, lamp.y - 96, ft.label, '#FFFFFF', '#2B2336');
      this.tweens.add({ targets: bulb, scale: 1.32, duration: 110, yoyo: true });
    });

    // Giant Clickable Bubbling Beaker Toy
    const beakerX = d.endX - 76;
    const beakerY = 696;
    const beaker = this.add.container(beakerX, beakerY).setDepth(12);
    const bg = this.add.graphics();
    bg.fillStyle(0xe0f2fe, 0.92);
    bg.lineStyle(3.5, 0x2b2336, 1);
    bg.fillRoundedRect(-18, -42, 36, 44, 8);
    bg.strokeRoundedRect(-18, -42, 36, 44, 8);
    const liquidColor = Phaser.Display.Color.HexStringToColor(d.accentColor).color;
    bg.fillStyle(liquidColor, 0.9);
    bg.fillRoundedRect(-14, -22, 28, 21, 5);
    beaker.add(bg);
    beaker.setSize(52, 60);
    beaker.setInteractive({ useHandCursor: true });
    beaker.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      this.audio.playBubble(5);
      this.tweens.add({ targets: beaker, scaleX: 1.18, scaleY: 0.88, duration: 110, yoyo: true });
      for (let i = 0; i < 8; i++) {
        this.spawnParticle(
          beaker.x + Phaser.Math.Between(-12, 12),
          beaker.y - 36,
          Phaser.Math.Between(-30, 30),
          Phaser.Math.Between(-130, -70),
          liquidColor,
          Phaser.Math.Between(5, 9),
          0.85
        );
      }
    });
  }

  /** Physics World clickable Toca-style environmental toys: Circuit Streetlamp, Brass Pendulum, Optical Prism */
  private buildPhysicsDistrictToys(d: RegionDef['districts'][number]): void {
    // 1. Circuit-Switch Streetlamp (tap to flip circuit switch ON/OFF!)
    const lampX = d.startX + 76;
    const lampY = 696;
    let isOn = d.isNight || d.id % 2 === 1;
    const lamp = this.add.container(lampX, lampY).setDepth(12);
    const lg = this.add.graphics();
    lg.fillStyle(0x334155, 1);
    lg.lineStyle(3.5, 0x2b2336, 1);
    lg.fillRoundedRect(-5, -66, 10, 68, 4);
    lg.strokeRoundedRect(-5, -66, 10, 68, 4);
    lg.fillRoundedRect(-14, -4, 28, 10, 5);
    lg.strokeRoundedRect(-14, -4, 28, 10, 5);
    // Switch box on pole
    lg.fillStyle(0xf59e0b, 1);
    lg.fillRoundedRect(4, -38, 12, 16, 3);
    lg.strokeRoundedRect(4, -38, 12, 16, 3);

    const glow = this.add.circle(0, -74, 28, 0xfde047, isOn ? 0.36 : 0);
    const bulb = this.add
      .circle(0, -74, 14, isOn ? 0xfacc15 : 0x94a3b8, 1)
      .setStrokeStyle(3.5, 0x2b2336);
    lamp.add([lg, glow, bulb]);
    lamp.setSize(52, 98);
    lamp.setInteractive({ useHandCursor: true });
    lamp.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      isOn = !isOn;
      bulb.setFillStyle(isOn ? 0xfacc15 : 0x94a3b8, 1);
      glow.setAlpha(isOn ? 0.4 : 0);
      this.audio.playCircuitSwitch(isOn);
      this.showFloatingToast(
        lamp.x,
        lamp.y - 98,
        isOn ? '⚡ Circuit ON!' : '○ Circuit OFF',
        '#FFFFFF',
        isOn ? '#D97706' : '#475569'
      );
      this.tweens.add({ targets: bulb, scale: 1.32, duration: 110, yoyo: true });
      if (isOn) {
        this.spawnSparkles(lamp.x, lamp.y - 74, '#FACC15', 8);
      }
    });

    // 2. Clickable Swinging Brass Pendulum Toy (mid-district roadside)
    const pendX = d.startX + Math.round((d.endX - d.startX) * 0.5);
    const pendY = 696;
    const pendRoot = this.add.container(pendX, pendY).setDepth(12);
    const stand = this.add.graphics();
    stand.fillStyle(0x78350f, 1);
    stand.lineStyle(3.5, 0x2b2336, 1);
    stand.fillRoundedRect(-20, -4, 40, 10, 5);
    stand.strokeRoundedRect(-20, -4, 40, 10, 5);
    stand.lineStyle(5, 0x2b2336, 1);
    stand.beginPath();
    stand.moveTo(-14, -4);
    stand.lineTo(0, -64);
    stand.lineTo(14, -4);
    stand.strokePath();

    const arm = this.add.container(0, -60);
    const armG = this.add.graphics();
    armG.lineStyle(3.5, 0x2b2336, 1);
    armG.beginPath();
    armG.moveTo(0, 0);
    armG.lineTo(0, 42);
    armG.strokePath();
    armG.fillStyle(0xf59e0b, 1);
    armG.fillCircle(0, 44, 11);
    armG.strokeCircle(0, 44, 11);
    arm.add(armG);

    pendRoot.add([stand, arm]);
    pendRoot.setSize(56, 76);
    pendRoot.setInteractive({ useHandCursor: true });
    const pToy: PendulumToy = { arm, phase: d.id * 0.9, amp: 0.28 };
    this.pendulums.push(pToy);

    pendRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      pToy.amp = 0.85;
      this.audio.playPendulumChime();
      this.spawnSparkles(pendX, pendY - 22, '#F59E0B', 7);
      this.showFloatingToast(pendX, pendY - 82, '♪ Chime! T = 2π√(L/g)', '#FFFFFF', '#B45309');
    });

    // 3. Clickable Optical Glass Prism Toy (far end of district road — splits rainbow!)
    const prismX = d.endX - 76;
    const prismY = 696;
    const prism = this.add.container(prismX, prismY).setDepth(12);
    const pg = this.add.graphics();
    pg.fillStyle(0x475569, 1);
    pg.lineStyle(3.5, 0x2b2336, 1);
    pg.fillRoundedRect(-18, -6, 36, 12, 5);
    pg.strokeRoundedRect(-18, -6, 36, 12, 5);
    // Glass triangle
    pg.fillStyle(0xe0f2fe, 0.92);
    pg.beginPath();
    pg.moveTo(0, -48);
    pg.lineTo(22, -6);
    pg.lineTo(-22, -6);
    pg.closePath();
    pg.fillPath();
    pg.strokePath();
    prism.add(pg);
    prism.setSize(56, 62);
    prism.setInteractive({ useHandCursor: true });
    prism.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      this.audio.playPrismRainbow();
      this.tweens.add({ targets: prism, scale: 1.2, duration: 120, yoyo: true });
      this.showFloatingToast(prismX, prismY - 72, '🌈 Rainbow Spectrum!', '#FFFFFF', '#7E22CE');
      // Shoot a vibrant rainbow dispersion fan across the street!
      const rainbow = [0xef4444, 0xf97316, 0xfacc15, 0x22c55e, 0x3b82f6, 0xa855f7];
      rainbow.forEach((col, idx) => {
        const ang = -0.55 + idx * 0.16;
        for (let step = 0; step < 3; step++) {
          this.spawnParticle(
            prismX + 12,
            prismY - 28,
            Math.cos(ang) * (110 + step * 45),
            Math.sin(ang) * (110 + step * 45),
            col,
            6,
            0.85
          );
        }
      });
    });
  }

  /** Earth & Space World clickable Toca-style environmental toys: Mini Volcano, Lunar-Phase Sky Moon, Wind Turbine */
  private buildEarthSpaceDistrictToys(d: RegionDef['districts'][number]): void {
    // 1. Clickable Cartoon Volcano Toy (tapping puffs harmless cartoon ash rings + magma sparks!)
    const volX = d.startX + 76;
    const volY = 696;
    const volcano = this.add.container(volX, volY).setDepth(12);
    const vg = this.add.graphics();
    vg.fillStyle(0x78350f, 1);
    vg.lineStyle(3.5, 0x2b2336, 1);
    vg.beginPath();
    vg.moveTo(-26, 2);
    vg.lineTo(-10, -48);
    vg.lineTo(10, -48);
    vg.lineTo(26, 2);
    vg.closePath();
    vg.fillPath();
    vg.strokePath();
    // Glowing magma rim
    vg.fillStyle(0xf97316, 1);
    vg.fillEllipse(0, -48, 20, 8);
    vg.strokeEllipse(0, -48, 20, 8);
    volcano.add(vg);
    volcano.setSize(62, 66);
    volcano.setInteractive({ useHandCursor: true });
    volcano.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      this.audio.playVolcanoPuff();
      this.tweens.add({ targets: volcano, scaleX: 1.16, scaleY: 0.86, duration: 120, yoyo: true });
      this.showFloatingToast(volX, volY - 76, '🌋 Ash Ring Puff!', '#FFFFFF', '#EA580C');
      // Spawn harmless rising cartoon ash ring + warm sparks
      const ring = this.add
        .ellipse(volX, volY - 54, 24, 10, 0x94a3b8, 0.25)
        .setStrokeStyle(4, 0xe2e8f0, 0.95)
        .setDepth(625);
      this.tweens.add({
        targets: ring,
        y: volY - 145,
        scaleX: 2.4,
        scaleY: 2.0,
        alpha: 0,
        duration: 950,
        ease: 'Cubic.easeOut',
        onComplete: () => ring.destroy(),
      });
      for (let i = 0; i < 6; i++) {
        this.spawnParticle(
          volX + Phaser.Math.Between(-10, 10),
          volY - 50,
          Phaser.Math.Between(-35, 35),
          Phaser.Math.Between(-110, -55),
          i % 2 === 0 ? 0xf97316 : 0xfacc15,
          5,
          0.7
        );
      }
    });

    // 2. Clickable Lunar-Phase Moon in the Sky (tap to cycle all 8 lunar phases!)
    const MOON_PHASES = [
      { icon: '🌑', name: 'New Moon', shadowOff: 0, lit: false },
      { icon: '🌒', name: 'Waxing Crescent', shadowOff: -12, lit: true },
      { icon: '🌓', name: 'First Quarter', shadowOff: -20, lit: true },
      { icon: '🌔', name: 'Waxing Gibbous', shadowOff: -28, lit: true },
      { icon: '🌕', name: 'Full Moon', shadowOff: 99, lit: true },
      { icon: '🌖', name: 'Waning Gibbous', shadowOff: 28, lit: true },
      { icon: '🌗', name: 'Last Quarter', shadowOff: 20, lit: true },
      { icon: '🌘', name: 'Waning Crescent', shadowOff: 12, lit: true },
    ];
    let phaseIdx = (d.id + 3) % MOON_PHASES.length;
    const moonX = d.startX + Math.round((d.endX - d.startX) * 0.52);
    const moonY = 175;
    const moonWrap = this.add.container(moonX, moonY).setDepth(-7);
    const moonGlow = this.add.circle(0, 0, 36, 0xfef08a, 0.22);
    const moonG = this.add.graphics();
    const moonLabel = this.add
      .text(0, 0, MOON_PHASES[phaseIdx].icon, { fontSize: '36px' })
      .setOrigin(0.5);

    const drawMoonFace = () => {
      const p = MOON_PHASES[phaseIdx];
      moonG.clear();
      moonG.fillStyle(p.lit ? 0xfef08a : 0x334155, 0.92);
      moonG.lineStyle(3.5, 0x2b2336, 0.85);
      moonG.fillCircle(0, 0, 26);
      moonG.strokeCircle(0, 0, 26);
      moonLabel.setText(p.icon);
      moonGlow.setAlpha(p.lit ? 0.26 : 0.08);
    };
    drawMoonFace();
    moonWrap.add([moonGlow, moonG, moonLabel]);
    moonWrap.setSize(68, 68);
    moonWrap.setInteractive({ useHandCursor: true });
    moonWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      phaseIdx = (phaseIdx + 1) % MOON_PHASES.length;
      drawMoonFace();
      this.audio.playMoonChime(phaseIdx);
      this.tweens.add({ targets: moonWrap, scale: 1.24, duration: 130, yoyo: true });
      const p = MOON_PHASES[phaseIdx];
      this.showFloatingToast(moonX, moonY + 46, `${p.icon} ${p.name}`, '#FFFFFF', '#312E81');
      this.spawnSparkles(moonX, moonY, '#FEF08A', 8);
    });

    // 3. Clickable Clean-Energy Wind Turbine Toy (tap to boost spin & emit breeze streaks!)
    const turbX = d.endX - 76;
    const turbY = 696;
    const turbRoot = this.add.container(turbX, turbY).setDepth(12);
    const pole = this.add.graphics();
    pole.fillStyle(0xe2e8f0, 1);
    pole.lineStyle(3.5, 0x2b2336, 1);
    pole.fillRoundedRect(-5, -68, 10, 70, 4);
    pole.strokeRoundedRect(-5, -68, 10, 70, 4);
    pole.fillRoundedRect(-14, -4, 28, 10, 5);
    pole.strokeRoundedRect(-14, -4, 28, 10, 5);

    const blades = this.add.container(0, -68);
    const bg = this.add.graphics();
    bg.fillStyle(0xffffff, 1);
    bg.lineStyle(3, 0x2b2336, 1);
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      bg.fillEllipse(Math.cos(a) * 15, Math.sin(a) * 15, 26, 8);
      bg.strokeEllipse(Math.cos(a) * 15, Math.sin(a) * 15, 26, 8);
    }
    bg.fillStyle(0x10b981, 1);
    bg.fillCircle(0, 0, 7);
    bg.strokeCircle(0, 0, 7);
    blades.add(bg);

    turbRoot.add([pole, blades]);
    turbRoot.setSize(60, 96);
    turbRoot.setInteractive({ useHandCursor: true });
    turbRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      this.audio.playBeakerClink(1.25);
      this.tweens.add({
        targets: blades,
        angle: blades.angle + 540,
        duration: 720,
        ease: 'Cubic.easeOut',
      });
      this.showFloatingToast(turbX, turbY - 96, '🌬️ Clean Wind Boost!', '#FFFFFF', '#047857');
      for (let i = 0; i < 6; i++) {
        this.spawnParticle(
          turbX - 18,
          turbY - 68 + Phaser.Math.Between(-16, 16),
          Phaser.Math.Between(90, 150),
          Phaser.Math.Between(-15, 15),
          0x38bdf8,
          4.5,
          0.65
        );
      }
    });
  }

  /** Biology & Life World clickable Toca-style environmental toys: Blooming Flower, Chloroplast Pod, Swaying Kelp Stalk + Sea Otter */
  private buildBiologyDistrictToys(d: RegionDef['districts'][number]): void {
    // 1. Clickable Blooming Flower (tapping releases golden pollen puffs!)
    const flowerX = d.startX + 76;
    const flowerY = 696;
    const flower = this.add.container(flowerX, flowerY).setDepth(12);
    const fg = this.add.graphics();
    // Stem & leaves
    fg.lineStyle(5, 0x15803d, 1);
    fg.beginPath();
    fg.moveTo(0, 4);
    fg.lineTo(0, -40);
    fg.strokePath();
    fg.fillStyle(0x22c55e, 1);
    fg.lineStyle(3, 0x2b2336, 1);
    fg.fillEllipse(-12, -16, 18, 9);
    fg.strokeEllipse(-12, -16, 18, 9);
    fg.fillEllipse(12, -22, 18, 9);
    fg.strokeEllipse(12, -22, 18, 9);
    // 5 colorful petals
    const petalColor = d.id % 2 === 0 ? 0xf472b6 : 0xfb923c;
    fg.fillStyle(petalColor, 1);
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
      fg.fillCircle(Math.cos(a) * 14, -48 + Math.sin(a) * 14, 10);
      fg.strokeCircle(Math.cos(a) * 14, -48 + Math.sin(a) * 14, 10);
    }
    // Golden pollen center
    fg.fillStyle(0xfacc15, 1);
    fg.fillCircle(0, -48, 10);
    fg.strokeCircle(0, -48, 10);
    flower.add(fg);
    flower.setSize(60, 76);
    flower.setInteractive({ useHandCursor: true });
    flower.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      this.audio.playPollenPuff();
      this.tweens.add({ targets: flower, scaleX: 1.22, scaleY: 0.84, duration: 120, yoyo: true, ease: 'Back.easeOut' });
      this.showFloatingToast(flowerX, flowerY - 82, '🌼 Golden Pollen Puff!', '#FFFFFF', '#D97706');
      for (let i = 0; i < 12; i++) {
        this.spawnParticle(
          flowerX + Phaser.Math.Between(-14, 14),
          flowerY - 48,
          Phaser.Math.Between(-55, 55),
          Phaser.Math.Between(-110, -40),
          i % 2 === 0 ? 0xfde047 : 0xfacc15,
          Phaser.Math.Between(4, 7),
          0.95
        );
      }
    });

    // 2. Clickable Emerald Chloroplast Pod (tapping flashes a sunny ATP sparkle!)
    const chloroX = d.startX + Math.round((d.endX - d.startX) * 0.5);
    const chloroY = 696;
    const chloro = this.add.container(chloroX, chloroY).setDepth(12);
    const glow = this.add.circle(0, -24, 30, 0xfde047, 0.16);
    const cg = this.add.graphics();
    cg.fillStyle(0x16a34a, 1);
    cg.lineStyle(3.5, 0x2b2336, 1);
    cg.fillEllipse(0, -24, 54, 34);
    cg.strokeEllipse(0, -24, 54, 34);
    // Stacked thylakoid discs inside
    cg.fillStyle(0x4ade80, 1);
    cg.lineStyle(2, 0x2b2336, 0.85);
    for (const gx of [-12, 10]) {
      for (let r = 0; r < 3; r++) {
        cg.fillRoundedRect(gx - 7, -16 - r * 7, 14, 5, 2);
        cg.strokeRoundedRect(gx - 7, -16 - r * 7, 14, 5, 2);
      }
    }
    chloro.add([glow, cg]);
    chloro.setSize(66, 52);
    chloro.setInteractive({ useHandCursor: true });
    chloro.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      this.audio.playAtpSparkle();
      this.tweens.add({ targets: chloro, scale: 1.24, duration: 120, yoyo: true, ease: 'Back.easeOut' });
      this.tweens.add({ targets: glow, alpha: 0.85, scale: 1.45, duration: 180, yoyo: true });
      this.showFloatingToast(chloroX, chloroY - 72, '⚡ Sunny ATP Sparkle!', '#2B2336', '#FACC15');
      this.spawnSparkles(chloroX, chloroY - 26, '#FACC15', 12);
    });

    // 3. Clickable Swaying Kelp Stalk (tapping makes a playful sea otter pop out!)
    const kelpX = d.endX - 76;
    const kelpY = 696;
    const kelpWrap = this.add.container(kelpX, kelpY).setDepth(12);
    // Hidden playful sea otter behind kelp
    const otter = this.add.container(0, -18).setAlpha(0).setScale(0.5);
    const og = this.add.graphics();
    og.fillStyle(0x92400e, 1);
    og.lineStyle(3, 0x2b2336, 1);
    og.fillCircle(0, -16, 16);
    og.strokeCircle(0, -16, 16);
    // Cute round ears & cream snout
    og.fillCircle(-12, -28, 5);
    og.strokeCircle(-12, -28, 5);
    og.fillCircle(12, -28, 5);
    og.strokeCircle(12, -28, 5);
    og.fillStyle(0xfef3c7, 1);
    og.fillEllipse(0, -12, 16, 11);
    og.fillStyle(0x2b2336, 1);
    og.fillCircle(-5, -19, 2.5);
    og.fillCircle(5, -19, 2.5);
    og.fillCircle(0, -14, 3);
    otter.add(og);

    // Emerald kelp fronds in front
    const kg = this.add.graphics();
    kg.lineStyle(6, 0x059669, 1);
    kg.beginPath();
    kg.moveTo(-10, 4);
    kg.lineTo(-14, -22);
    kg.lineTo(-8, -48);
    kg.moveTo(8, 4);
    kg.lineTo(14, -26);
    kg.lineTo(6, -54);
    kg.strokePath();
    kg.fillStyle(0x10b981, 1);
    kg.lineStyle(2.5, 0x2b2336, 1);
    kg.fillEllipse(-18, -30, 16, 8);
    kg.strokeEllipse(-18, -30, 16, 8);
    kg.fillEllipse(18, -36, 16, 8);
    kg.strokeEllipse(18, -36, 16, 8);
    kg.fillEllipse(0, -52, 14, 8);
    kg.strokeEllipse(0, -52, 14, 8);

    kelpWrap.add([otter, kg]);
    kelpWrap.setSize(62, 74);
    kelpWrap.setInteractive({ useHandCursor: true });
    let otterBusy = false;
    kelpWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      this.audio.playOtterPop();
      this.tweens.add({ targets: kelpWrap, scaleX: 1.15, scaleY: 0.9, duration: 110, yoyo: true });
      this.showFloatingToast(kelpX, kelpY - 94, '🦦 Playful Sea Otter!', '#FFFFFF', '#0D9488');
      for (let i = 0; i < 6; i++) {
        this.spawnParticle(
          kelpX + Phaser.Math.Between(-18, 18),
          kelpY - 40,
          Phaser.Math.Between(-40, 40),
          Phaser.Math.Between(-95, -40),
          0x38bdf8,
          4.5,
          0.65
        );
      }
      if (!otterBusy) {
        otterBusy = true;
        this.tweens.add({
          targets: otter,
          y: -52,
          alpha: 1,
          scale: 1,
          duration: 240,
          ease: 'Back.easeOut',
          hold: 850,
          yoyo: true,
          onComplete: () => {
            otterBusy = false;
          },
        });
      }
    });
  }

  /** Elementary Math World clickable Toca-style environmental toys: Hopping Frog on Lily Pads, Bell Tower Chime, Jewel-Shifting Stained-Glass Pane */
  private buildMathDistrictToys(d: RegionDef['districts'][number]): void {
    // 1. Clickable Emerald Frog on Twin Lily Pads (tapping hops the frog onto the other lily pad!)
    const frogX = d.startX + 86;
    const frogY = 698;
    const pondWrap = this.add.container(frogX, frogY).setDepth(12);
    const pg = this.add.graphics();
    // Sparkling mini-pond puddle & two numbered lily pads
    pg.fillStyle(0x38bdf8, 0.85);
    pg.lineStyle(3, 0x2b2336, 0.9);
    pg.fillEllipse(0, -4, 96, 30);
    pg.strokeEllipse(0, -4, 96, 30);
    pg.fillStyle(0x22c55e, 1);
    pg.fillEllipse(-22, -4, 30, 16);
    pg.strokeEllipse(-22, -4, 30, 16);
    pg.fillEllipse(22, -4, 30, 16);
    pg.strokeEllipse(22, -4, 30, 16);

    const frog = this.add.container(-22, -12);
    const fg = this.add.graphics();
    fg.fillStyle(0x16a34a, 1);
    fg.lineStyle(3, 0x2b2336, 1);
    fg.fillEllipse(0, 0, 26, 20);
    fg.strokeEllipse(0, 0, 26, 20);
    fg.fillStyle(0xffffff, 1);
    fg.fillCircle(-6, -10, 5.5);
    fg.strokeCircle(-6, -10, 5.5);
    fg.fillCircle(6, -10, 5.5);
    fg.strokeCircle(6, -10, 5.5);
    fg.fillStyle(0x2b2336, 1);
    fg.fillCircle(-6, -10, 2.5);
    fg.fillCircle(6, -10, 2.5);
    frog.add(fg);

    pondWrap.add([pg, frog]);
    pondWrap.setSize(102, 54);
    pondWrap.setInteractive({ useHandCursor: true });
    let onLeftPad = true;
    let frogHopping = false;
    pondWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      if (frogHopping) return;
      frogHopping = true;
      onLeftPad = !onLeftPad;
      const targetX = onLeftPad ? -22 : 22;
      this.audio.playFrogRibbit();
      this.showFloatingToast(frogX, frogY - 64, '🐸 Ribbit! Skip-Hop!', '#FFFFFF', '#15803D');
      this.tweens.add({
        targets: frog,
        x: targetX,
        duration: 340,
        ease: 'Sine.easeInOut',
        onComplete: () => {
          frogHopping = false;
          for (let i = 0; i < 6; i++) {
            this.spawnParticle(
              frogX + targetX + Phaser.Math.Between(-10, 10),
              frogY - 6,
              Phaser.Math.Between(-35, 35),
              Phaser.Math.Between(-50, -15),
              0xbae6fd,
              4,
              0.55
            );
          }
        },
      });
      this.tweens.add({
        targets: frog,
        y: -44,
        duration: 170,
        yoyo: true,
        ease: 'Quad.easeOut',
      });
    });

    // 2. Clickable Village Bell Tower Post (tapping swings the brass bell & rings a cheerful chime!)
    const bellX = d.startX + Math.round((d.endX - d.startX) * 0.5);
    const bellY = 696;
    const bellRoot = this.add.container(bellX, bellY).setDepth(12);
    const post = this.add.graphics();
    post.fillStyle(0x92400e, 1);
    post.lineStyle(3.5, 0x2b2336, 1);
    post.fillRoundedRect(-18, -4, 36, 10, 5);
    post.strokeRoundedRect(-18, -4, 36, 10, 5);
    post.fillRoundedRect(-16, -68, 8, 66, 3);
    post.strokeRoundedRect(-16, -68, 8, 66, 3);
    post.fillRoundedRect(8, -68, 8, 66, 3);
    post.strokeRoundedRect(8, -68, 8, 66, 3);
    post.fillStyle(0xdc2626, 1);
    post.fillRoundedRect(-22, -76, 44, 14, 6);
    post.strokeRoundedRect(-22, -76, 44, 14, 6);

    const bellSwing = this.add.container(0, -62);
    const bg = this.add.graphics();
    bg.fillStyle(0xfacc15, 1);
    bg.lineStyle(3.5, 0x2b2336, 1);
    bg.beginPath();
    bg.moveTo(-12, 24);
    bg.lineTo(-8, 6);
    bg.arc(0, 6, 8, Math.PI, 0);
    bg.lineTo(12, 24);
    bg.closePath();
    bg.fillPath();
    bg.strokePath();
    bg.fillStyle(0xb45309, 1);
    bg.fillCircle(0, 26, 4);
    bellSwing.add(bg);

    bellRoot.add([post, bellSwing]);
    bellRoot.setSize(58, 86);
    bellRoot.setInteractive({ useHandCursor: true });
    bellRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      this.audio.playBellChime();
      this.showFloatingToast(bellX, bellY - 94, '🔔 Ding-Dong!', '#FFFFFF', '#D97706');
      this.spawnSparkles(bellX, bellY - 46, '#FACC15', 9);
      this.tweens.add({
        targets: bellSwing,
        angle: 26,
        duration: 130,
        yoyo: true,
        repeat: 2,
        ease: 'Sine.easeInOut',
        onComplete: () => {
          bellSwing.angle = 0;
        },
      });
    });

    // 3. Clickable Stained-Glass Jewel Pane (tapping shifts its jewel color!)
    const JEWELS = [
      { name: 'Ruby', color: 0xef4444, hex: '#EF4444' },
      { name: 'Sapphire', color: 0x3b82f6, hex: '#3B82F6' },
      { name: 'Emerald', color: 0x10b981, hex: '#10B981' },
      { name: 'Amethyst', color: 0xa855f7, hex: '#A855F7' },
      { name: 'Amber', color: 0xf59e0b, hex: '#F59E0B' },
    ];
    let jewelIdx = (d.id - 1) % JEWELS.length;
    const glassX = d.endX - 78;
    const glassY = 696;
    const glassWrap = this.add.container(glassX, glassY).setDepth(12);
    const frame = this.add.graphics();
    frame.fillStyle(0x334155, 1);
    frame.lineStyle(3.5, 0x2b2336, 1);
    frame.fillRoundedRect(-24, -64, 48, 68, 12);
    frame.strokeRoundedRect(-24, -64, 48, 68, 12);

    const pane1 = this.add
      .rectangle(-9, -44, 16, 22, JEWELS[jewelIdx].color, 0.95)
      .setStrokeStyle(2.5, 0x2b2336);
    const pane2 = this.add
      .rectangle(9, -44, 16, 22, JEWELS[(jewelIdx + 1) % JEWELS.length].color, 0.95)
      .setStrokeStyle(2.5, 0x2b2336);
    const pane3 = this.add
      .rectangle(-9, -18, 16, 22, JEWELS[(jewelIdx + 2) % JEWELS.length].color, 0.95)
      .setStrokeStyle(2.5, 0x2b2336);
    const pane4 = this.add
      .rectangle(9, -18, 16, 22, JEWELS[(jewelIdx + 3) % JEWELS.length].color, 0.95)
      .setStrokeStyle(2.5, 0x2b2336);

    glassWrap.add([frame, pane1, pane2, pane3, pane4]);
    glassWrap.setSize(58, 76);
    glassWrap.setInteractive({ useHandCursor: true });
    glassWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      jewelIdx = (jewelIdx + 1) % JEWELS.length;
      pane1.setFillStyle(JEWELS[jewelIdx].color, 0.95);
      pane2.setFillStyle(JEWELS[(jewelIdx + 1) % JEWELS.length].color, 0.95);
      pane3.setFillStyle(JEWELS[(jewelIdx + 2) % JEWELS.length].color, 0.95);
      pane4.setFillStyle(JEWELS[(jewelIdx + 3) % JEWELS.length].color, 0.95);
      this.audio.playStainedGlassShimmer(jewelIdx);
      this.tweens.add({ targets: glassWrap, scale: 1.18, duration: 110, yoyo: true });
      const j = JEWELS[jewelIdx];
      this.showFloatingToast(glassX, glassY - 84, `💎 ${j.name} Glass!`, '#FFFFFF', j.hex);
      this.spawnSparkles(glassX, glassY - 32, j.hex, 10);
    });
  }

  /** Pre-Algebra World clickable Toca-style environmental toys: Coastal Lighthouse Timer Pulse, Fair Spinner Booth, Rooftop Zipline Pulley */
  private buildPreAlgebraDistrictToys(d: RegionDef['districts'][number]): void {
    // 1. Clickable Coastal Lighthouse Toy (tapping flashes its golden LCM timer pulse beam!)
    const lhX = d.startX + 82;
    const lhY = 696;
    const lhWrap = this.add.container(lhX, lhY).setDepth(12);
    const lhg = this.add.graphics();
    lhg.fillStyle(0xffffff, 1);
    lhg.lineStyle(3.5, 0x2b2336, 1);
    lhg.fillRoundedRect(-14, -66, 28, 68, 6);
    lhg.strokeRoundedRect(-14, -66, 28, 68, 6);
    lhg.fillStyle(0xdc2626, 1);
    lhg.fillRect(-13, -52, 26, 13);
    lhg.fillRect(-13, -26, 26, 13);
    lhg.fillStyle(0x1e293b, 1);
    lhg.fillRoundedRect(-18, -74, 36, 10, 4);
    lhg.strokeRoundedRect(-18, -74, 36, 10, 4);

    const beamGlow = this.add.circle(0, -82, 34, 0xfef08a, 0.22);
    const lampBulb = this.add.circle(0, -82, 11, 0xfacc15, 1).setStrokeStyle(3, 0x2b2336);
    const beamCone = this.add.graphics();
    beamCone.fillStyle(0xfef08a, 0.45);
    beamCone.beginPath();
    beamCone.moveTo(0, -82);
    beamCone.lineTo(86, -108);
    beamCone.lineTo(86, -56);
    beamCone.closePath();
    beamCone.fillPath();
    beamCone.setAlpha(0.18);

    lhWrap.add([beamCone, beamGlow, lhg, lampBulb]);
    lhWrap.setSize(60, 104);
    lhWrap.setInteractive({ useHandCursor: true });
    let pulseCount = 0;
    lhWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      pulseCount += 1;
      const secs = pulseCount * 12;
      this.audio.playLighthousePulse();
      this.tweens.add({ targets: beamCone, alpha: 0.9, duration: 150, yoyo: true, repeat: 1 });
      this.tweens.add({ targets: beamGlow, scale: 1.65, alpha: 0.8, duration: 220, yoyo: true });
      this.showFloatingToast(lhX, lhY - 108, `🗼 LCM Sync! ${secs}s Pulse`, '#FFFFFF', '#4F46E5');
      this.spawnSparkles(lhX, lhY - 82, '#FACC15', 10);
    });

    // 2. Clickable Fair Probability Spinner Booth (tapping spins a colorful 6-sector fair wheel!)
    const spinX = d.startX + Math.round((d.endX - d.startX) * 0.5);
    const spinY = 696;
    const spinRoot = this.add.container(spinX, spinY).setDepth(12);
    const stand = this.add.graphics();
    stand.fillStyle(0x334155, 1);
    stand.lineStyle(3.5, 0x2b2336, 1);
    stand.fillRoundedRect(-18, -4, 36, 10, 5);
    stand.strokeRoundedRect(-18, -4, 36, 10, 5);
    stand.fillRoundedRect(-5, -52, 10, 50, 3);
    stand.strokeRoundedRect(-5, -52, 10, 50, 3);

    const wheel = this.add.container(0, -56);
    const wg = this.add.graphics();
    const sectors = [0xef4444, 0xfacc15, 0x22c55e, 0x3b82f6, 0xa855f7, 0xec4899];
    sectors.forEach((col, i) => {
      const a0 = (i * Math.PI * 2) / sectors.length;
      const a1 = ((i + 1) * Math.PI * 2) / sectors.length;
      wg.fillStyle(col, 1);
      wg.beginPath();
      wg.moveTo(0, 0);
      wg.arc(0, 0, 24, a0, a1);
      wg.closePath();
      wg.fillPath();
    });
    wg.lineStyle(3.5, 0x2b2336, 1);
    wg.strokeCircle(0, 0, 24);
    wg.fillStyle(0xffffff, 1);
    wg.fillCircle(0, 0, 6);
    wg.strokeCircle(0, 0, 6);
    wheel.add(wg);

    const pointer = this.add.triangle(0, -84, -6, -6, 6, -6, 0, 5, 0xfacc15).setStrokeStyle(2.5, 0x2b2336);
    spinRoot.add([stand, wheel, pointer]);
    spinRoot.setSize(62, 92);
    spinRoot.setInteractive({ useHandCursor: true });
    let spinning = false;
    spinRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      if (spinning) return;
      spinning = true;
      this.audio.playSpinnerWheel();
      const extra = 540 + Phaser.Math.Between(0, 359);
      this.tweens.add({
        targets: wheel,
        angle: wheel.angle + extra,
        duration: 760,
        ease: 'Cubic.easeOut',
        onComplete: () => {
          spinning = false;
          const idx = Phaser.Math.Between(1, 6);
          this.showFloatingToast(spinX, spinY - 98, `🎯 Rolled ${idx} • P = 1/6!`, '#FFFFFF', '#DB2777');
          this.spawnSparkles(spinX, spinY - 56, '#EC4899', 9);
        },
      });
    });

    // 3. Clickable Rooftop Zipline Toy (tapping sends a mini pulley zipping across twin towers!)
    const zipX = d.endX - 96;
    const zipY = 696;
    const zipWrap = this.add.container(zipX, zipY).setDepth(12);
    const zg = this.add.graphics();
    // Left tall tower & right shorter tower
    zg.fillStyle(0x475569, 1);
    zg.lineStyle(3, 0x2b2336, 1);
    zg.fillRoundedRect(-44, -74, 20, 76, 4);
    zg.strokeRoundedRect(-44, -74, 20, 76, 4);
    zg.fillRoundedRect(24, -46, 20, 48, 4);
    zg.strokeRoundedRect(24, -46, 20, 48, 4);
    // Steel diagonal zipline cable
    zg.lineStyle(3.5, 0xf59e0b, 1);
    zg.beginPath();
    zg.moveTo(-34, -70);
    zg.lineTo(34, -42);
    zg.strokePath();

    const pulley = this.add.container(-30, -68);
    const pg = this.add.graphics();
    pg.fillStyle(0x14b8a6, 1);
    pg.lineStyle(2.5, 0x2b2336, 1);
    pg.fillCircle(0, 0, 7);
    pg.strokeCircle(0, 0, 7);
    pg.fillStyle(0xfacc15, 1);
    pg.fillRoundedRect(-5, 6, 10, 12, 3);
    pg.strokeRoundedRect(-5, 6, 10, 12, 3);
    pulley.add(pg);

    zipWrap.add([zg, pulley]);
    zipWrap.setSize(96, 86);
    zipWrap.setInteractive({ useHandCursor: true });
    let zipping = false;
    zipWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      if (zipping) return;
      zipping = true;
      this.audio.playZiplineZip();
      pulley.setPosition(-30, -68);
      this.showFloatingToast(zipX, zipY - 94, '⚡ Zip! c = √(a² + b²)', '#FFFFFF', '#0F766E');
      this.tweens.add({
        targets: pulley,
        x: 30,
        y: -44,
        duration: 460,
        ease: 'Quad.easeInOut',
        onComplete: () => {
          this.spawnSparkles(zipX + 30, zipY - 44, '#14B8A6', 8);
          this.tweens.add({
            targets: pulley,
            x: -30,
            y: -68,
            duration: 360,
            delay: 260,
            ease: 'Sine.easeInOut',
            onComplete: () => {
              zipping = false;
            },
          });
        },
      });
    });
  }

  /** High School Math & Calculus World clickable Toca-style environmental toys: Unit-Circle Ferris Wheel, Tessellation Mosaic, Maglev Tangent Spark */
  private buildHighSchoolDistrictToys(d: RegionDef['districts'][number]): void {
    // 1. Clickable Unit-Circle Ferris Wheel Toy (tapping rotates its cabin to the next radian stop!)
    const RADIAN_STOPS = [
      { label: '0 rad (1, 0)', deg: 0 },
      { label: 'π/6 (√3/2, 1/2)', deg: 30 },
      { label: 'π/4 (√2/2, √2/2)', deg: 45 },
      { label: 'π/3 (1/2, √3/2)', deg: 60 },
      { label: 'π/2 (0, 1)', deg: 90 },
      { label: '2π/3 (-1/2, √3/2)', deg: 120 },
      { label: '3π/4 (-√2/2, √2/2)', deg: 135 },
      { label: 'π (-1, 0)', deg: 180 },
    ];
    let radIdx = (d.id - 1) % RADIAN_STOPS.length;
    const fwX = d.startX + 86;
    const fwY = 696;
    const fwWrap = this.add.container(fwX, fwY).setDepth(12);

    const frame = this.add.graphics();
    frame.lineStyle(4.5, 0x2b2336, 1);
    frame.beginPath();
    frame.moveTo(-22, 2);
    frame.lineTo(0, -52);
    frame.lineTo(22, 2);
    frame.strokePath();
    frame.fillStyle(0x334155, 1);
    frame.fillRoundedRect(-26, -2, 52, 9, 4);
    frame.strokeRoundedRect(-26, -2, 52, 9, 4);

    const wheel = this.add.container(0, -52);
    const wg = this.add.graphics();
    wg.lineStyle(3.5, 0x22d3ee, 1);
    wg.strokeCircle(0, 0, 28);
    wg.lineStyle(2, 0xf472b6, 0.85);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      wg.beginPath();
      wg.moveTo(0, 0);
      wg.lineTo(Math.cos(a) * 28, Math.sin(a) * 28);
      wg.strokePath();
      wg.fillStyle(i === 0 ? 0xfacc15 : 0xec4899, 1);
      wg.lineStyle(2, 0x2b2336, 1);
      wg.fillCircle(Math.cos(a) * 28, Math.sin(a) * 28, 5.5);
      wg.strokeCircle(Math.cos(a) * 28, Math.sin(a) * 28, 5.5);
    }
    wg.fillStyle(0xfacc15, 1);
    wg.fillCircle(0, 0, 6);
    wg.strokeCircle(0, 0, 6);
    wheel.add(wg);
    wheel.angle = -RADIAN_STOPS[radIdx].deg;

    fwWrap.add([frame, wheel]);
    fwWrap.setSize(68, 92);
    fwWrap.setInteractive({ useHandCursor: true });
    fwWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      radIdx = (radIdx + 1) % RADIAN_STOPS.length;
      const stop = RADIAN_STOPS[radIdx];
      this.audio.playRadianWheelStep(radIdx);
      this.tweens.add({
        targets: wheel,
        angle: -stop.deg,
        duration: 340,
        ease: 'Back.easeOut',
      });
      this.showFloatingToast(fwX, fwY - 98, `🎡 θ = ${stop.label}`, '#FFFFFF', '#DB2777');
      this.spawnSparkles(fwX, fwY - 52, '#22D3EE', 9);
    });

    // 2. Clickable Geometric Tile Mosaic Toy (tapping snaps a fresh 360° tessellation pattern!)
    const TESS_MODES = [
      { name: 'Hexagon 120°×3', colors: [0x2563eb, 0xfacc15, 0x38bdf8] },
      { name: 'Triangle 60°×6', colors: [0xec4899, 0x22d3ee, 0xfde047] },
      { name: 'Square 90°×4', colors: [0x10b981, 0xf59e0b, 0x6366f1] },
      { name: 'Octagon-Sq 360°', colors: [0x8b5cf6, 0xf43f5e, 0x14b8a6] },
    ];
    let tessIdx = (d.id - 1) % TESS_MODES.length;
    const mosX = d.startX + Math.round((d.endX - d.startX) * 0.5);
    const mosY = 696;
    const mosWrap = this.add.container(mosX, mosY).setDepth(12);
    const mosG = this.add.graphics();

    const drawMosaic = () => {
      const m = TESS_MODES[tessIdx];
      mosG.clear();
      mosG.fillStyle(0x1e293b, 1);
      mosG.lineStyle(3.5, 0x2b2336, 1);
      mosG.fillRoundedRect(-28, -56, 56, 56, 10);
      mosG.strokeRoundedRect(-28, -56, 56, 56, 10);
      // 4 interlocking rotated geometric tiles meeting at 360° center
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + tessIdx * 0.25;
        mosG.fillStyle(m.colors[i % m.colors.length], 1);
        mosG.lineStyle(2, 0xffffff, 0.9);
        const tx = Math.cos(a) * 11;
        const ty = -28 + Math.sin(a) * 11;
        mosG.fillCircle(tx, ty, 10);
        mosG.strokeCircle(tx, ty, 10);
      }
      mosG.fillStyle(0xfef08a, 1);
      mosG.fillCircle(0, -28, 5);
    };
    drawMosaic();
    mosWrap.add(mosG);
    mosWrap.setSize(64, 66);
    mosWrap.setInteractive({ useHandCursor: true });
    mosWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      tessIdx = (tessIdx + 1) % TESS_MODES.length;
      drawMosaic();
      this.audio.playTessellationSnap();
      this.tweens.add({ targets: mosWrap, scale: 1.2, angle: 12, duration: 110, yoyo: true });
      const m = TESS_MODES[tessIdx];
      this.showFloatingToast(mosX, mosY - 76, `💠 ${m.name}`, '#FFFFFF', '#1D4ED8');
      this.spawnSparkles(mosX, mosY - 28, '#FACC15', 10);
    });

    // 3. Clickable Maglev Tangent-Slope Track Toy (tapping shoots a glowing tangent spark!)
    const magX = d.endX - 96;
    const magY = 696;
    const magWrap = this.add.container(magX, magY).setDepth(12);
    const mg = this.add.graphics();
    // Maglev curved rail piers
    mg.fillStyle(0x334155, 1);
    mg.lineStyle(3, 0x2b2336, 1);
    mg.fillRoundedRect(-40, -18, 12, 22, 3);
    mg.strokeRoundedRect(-40, -18, 12, 22, 3);
    mg.fillRoundedRect(28, -48, 12, 52, 3);
    mg.strokeRoundedRect(28, -48, 12, 52, 3);
    // Glowing cyan maglev curve rail
    mg.lineStyle(5, 0x06b6d4, 1);
    mg.beginPath();
    mg.moveTo(-40, -18);
    mg.lineTo(-8, -32);
    mg.lineTo(36, -48);
    mg.strokePath();

    const sparkPod = this.add.circle(-36, -20, 7, 0xfacc15, 1).setStrokeStyle(2.5, 0x2b2336);
    magWrap.add([mg, sparkPod]);
    magWrap.setSize(96, 68);
    magWrap.setInteractive({ useHandCursor: true });
    let magBusy = false;
    magWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      if (magBusy) return;
      magBusy = true;
      this.audio.playTangentSpark();
      sparkPod.setPosition(-36, -20);
      this.showFloatingToast(magX, magY - 76, '🚄 dy/dx Tangent Spark!', '#FFFFFF', '#0891B2');
      this.tweens.add({
        targets: sparkPod,
        x: 36,
        y: -48,
        duration: 360,
        ease: 'Quad.easeOut',
        onComplete: () => {
          this.spawnSparkles(magX + 36, magY - 48, '#FACC15', 10);
          this.tweens.add({
            targets: sparkPod,
            x: -36,
            y: -20,
            duration: 320,
            delay: 220,
            ease: 'Sine.easeInOut',
            onComplete: () => {
              magBusy = false;
            },
          });
        },
      });
    });
  }

  /** Ancient & World History World clickable Toca-style environmental toys:
   *  Clay Stamps, Rising/Falling Nilometer, Ringing Temple Bell, Spinning Brass Astrolabe,
   *  Chugging Steam Whistle, and Tapping Telegraph Key! */
  private buildHistoryDistrictToys(d: RegionDef['districts'][number]): void {
    // 1. Left roadside toy — era-tailored (Clay Stamp / Brass Astrolabe / Steam Whistle)
    const leftX = d.startX + 82;
    const leftY = 696;

    if (d.id <= 3) {
      // Clickable Clay Stamp (presses down & puffs warm terracotta dust!)
      const stampWrap = this.add.container(leftX, leftY).setDepth(12);
      const sg = this.add.graphics();
      sg.fillStyle(0xd97706, 1);
      sg.lineStyle(3.5, 0x2b2336, 1);
      sg.fillRoundedRect(-22, -16, 44, 18, 6);
      sg.strokeRoundedRect(-22, -16, 44, 18, 6);
      sg.fillStyle(0xb45309, 1);
      sg.fillRoundedRect(-10, -48, 20, 34, 8);
      sg.strokeRoundedRect(-10, -48, 20, 34, 8);
      sg.fillStyle(0xfef08a, 1);
      sg.fillCircle(0, -52, 9);
      sg.strokeCircle(0, -52, 9);
      stampWrap.add(sg);
      stampWrap.setSize(60, 72);
      stampWrap.setInteractive({ useHandCursor: true });
      stampWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playClayStamp();
        this.tweens.add({ targets: stampWrap, scaleX: 1.18, scaleY: 0.78, duration: 110, yoyo: true });
        this.showFloatingToast(leftX, leftY - 82, '🏺 Clay Seal Stamped!', '#FFFFFF', '#B45309');
        for (let i = 0; i < 8; i++) {
          this.spawnParticle(
            leftX + Phaser.Math.Between(-20, 20),
            leftY - 8,
            Phaser.Math.Between(-55, 55),
            Phaser.Math.Between(-65, -25),
            i % 2 === 0 ? 0xfde68a : 0xd97706,
            5.5,
            0.75
          );
        }
      });
    } else if (d.id <= 6) {
      // Clickable Spinning Brass Astrolabe
      const astroWrap = this.add.container(leftX, leftY).setDepth(12);
      const stand = this.add.graphics();
      stand.fillStyle(0x78350f, 1);
      stand.lineStyle(3.5, 0x2b2336, 1);
      stand.fillRoundedRect(-18, -6, 36, 12, 5);
      stand.strokeRoundedRect(-18, -6, 36, 12, 5);
      stand.fillRoundedRect(-4, -36, 8, 32, 3);
      stand.strokeRoundedRect(-4, -36, 8, 32, 3);
      const ring = this.add.container(0, -44);
      const rg = this.add.graphics();
      rg.lineStyle(4.5, 0xf59e0b, 1);
      rg.strokeCircle(0, 0, 22);
      rg.lineStyle(2.5, 0x2b2336, 1);
      rg.strokeCircle(0, 0, 24);
      rg.beginPath();
      rg.moveTo(-20, 0);
      rg.lineTo(20, 0);
      rg.moveTo(0, -20);
      rg.lineTo(0, 20);
      rg.strokePath();
      rg.fillStyle(0xfef08a, 1);
      rg.fillCircle(0, 0, 6);
      rg.strokeCircle(0, 0, 6);
      ring.add(rg);
      astroWrap.add([stand, ring]);
      astroWrap.setSize(62, 82);
      astroWrap.setInteractive({ useHandCursor: true });
      astroWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playPrismRainbow();
        this.tweens.add({ targets: ring, angle: ring.angle + 240, duration: 520, ease: 'Back.easeOut' });
        this.showFloatingToast(leftX, leftY - 88, '🧭 Astrolabe Aligned!', '#FFFFFF', '#0F766E');
        this.spawnSparkles(leftX, leftY - 44, '#FACC15', 10);
      });
    } else {
      // Clickable Chugging Steam Whistle (puffs white steam clouds!)
      const stmWrap = this.add.container(leftX, leftY).setDepth(12);
      const stg = this.add.graphics();
      stg.fillStyle(0x9a3412, 1);
      stg.lineStyle(3.5, 0x2b2336, 1);
      stg.fillRoundedRect(-18, -14, 36, 18, 6);
      stg.strokeRoundedRect(-18, -14, 36, 18, 6);
      stg.fillStyle(0xf59e0b, 1);
      stg.fillRoundedRect(-10, -56, 20, 44, 6);
      stg.strokeRoundedRect(-10, -56, 20, 44, 6);
      stg.fillStyle(0xfef08a, 1);
      stg.fillRoundedRect(-14, -62, 28, 10, 4);
      stg.strokeRoundedRect(-14, -62, 28, 10, 4);
      stmWrap.add(stg);
      stmWrap.setSize(58, 76);
      stmWrap.setInteractive({ useHandCursor: true });
      stmWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playSteamWhistle();
        this.tweens.add({ targets: stmWrap, scaleX: 1.15, scaleY: 0.86, duration: 120, yoyo: true });
        this.showFloatingToast(leftX, leftY - 88, '🚂 Choo-Choo Steam!', '#FFFFFF', '#EA580C');
        for (let i = 0; i < 9; i++) {
          this.spawnParticle(
            leftX + Phaser.Math.Between(-12, 12),
            leftY - 64,
            Phaser.Math.Between(-28, 28),
            Phaser.Math.Between(-125, -65),
            0xffffff,
            Phaser.Math.Between(6, 10),
            0.9
          );
        }
      });
    }

    // 2. Mid-district roadside toy — Ringing Bronze Temple / Civic Bell
    const bellX = d.startX + Math.round((d.endX - d.startX) * 0.5);
    const bellY = 696;
    const bellRoot = this.add.container(bellX, bellY).setDepth(12);
    const frame = this.add.graphics();
    frame.fillStyle(0x78350f, 1);
    frame.lineStyle(3.5, 0x2b2336, 1);
    frame.fillRoundedRect(-22, -62, 8, 66, 3);
    frame.strokeRoundedRect(-22, -62, 8, 66, 3);
    frame.fillRoundedRect(14, -62, 8, 66, 3);
    frame.strokeRoundedRect(14, -62, 8, 66, 3);
    frame.fillStyle(0xb91c1c, 1);
    frame.fillRoundedRect(-28, -70, 56, 12, 5);
    frame.strokeRoundedRect(-28, -70, 56, 12, 5);

    const bellSwing = this.add.container(0, -56);
    const bg = this.add.graphics();
    bg.fillStyle(0xd97706, 1);
    bg.lineStyle(3.5, 0x2b2336, 1);
    bg.fillRoundedRect(-12, 4, 24, 26, 8);
    bg.strokeRoundedRect(-12, 4, 24, 26, 8);
    bg.fillStyle(0xfef08a, 1);
    bg.fillCircle(0, 32, 5);
    bg.strokeCircle(0, 32, 5);
    bellSwing.add(bg);
    bellRoot.add([frame, bellSwing]);
    bellRoot.setSize(68, 82);
    bellRoot.setInteractive({ useHandCursor: true });
    bellRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      this.audio.playTempleBell();
      this.tweens.add({
        targets: bellSwing,
        angle: { from: -24, to: 24 },
        duration: 180,
        yoyo: true,
        repeat: 2,
        ease: 'Sine.easeInOut',
        onComplete: () => {
          bellSwing.angle = 0;
        },
      });
      this.showFloatingToast(bellX, bellY - 88, '🔔 Temple Bell Chime!', '#FFFFFF', '#B45309');
      this.spawnSparkles(bellX, bellY - 34, '#FACC15', 8);
    });

    // 3. Right roadside toy — Miniature Rising/Falling Nilometer (D1–D6) or Tapping Telegraph Key (D7–D8)
    const rightX = d.endX - 84;
    const rightY = 696;
    if (d.id <= 6) {
      const SEASONS = [
        { label: '🌊 Akhet: Flood High!', h: 46, color: 0x0ea5e9 },
        { label: '🌱 Peret: Planting Level', h: 30, color: 0x10b981 },
        { label: '🌾 Shemu: Harvest Low', h: 16, color: 0xf59e0b },
      ];
      let sIdx = d.id % SEASONS.length;
      const niloWrap = this.add.container(rightX, rightY).setDepth(12);
      const ng = this.add.graphics();
      const drawNilo = () => {
        const s = SEASONS[sIdx];
        ng.clear();
        ng.fillStyle(0xfef3c7, 1);
        ng.lineStyle(3.5, 0x2b2336, 1);
        ng.fillRoundedRect(-20, -60, 40, 62, 8);
        ng.strokeRoundedRect(-20, -60, 40, 62, 8);
        ng.fillStyle(s.color, 0.88);
        ng.fillRoundedRect(-15, -s.h - 2, 30, s.h, 4);
        ng.lineStyle(2.5, 0x2b2336, 0.7);
        for (let gy = -48; gy <= -12; gy += 12) {
          ng.beginPath();
          ng.moveTo(-12, gy);
          ng.lineTo(12, gy);
          ng.strokePath();
        }
      };
      drawNilo();
      niloWrap.add(ng);
      niloWrap.setSize(56, 72);
      niloWrap.setInteractive({ useHandCursor: true });
      niloWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        sIdx = (sIdx + 1) % SEASONS.length;
        drawNilo();
        this.audio.playBubble(4);
        this.tweens.add({ targets: niloWrap, scale: 1.15, duration: 110, yoyo: true });
        this.showFloatingToast(rightX, rightY - 80, SEASONS[sIdx].label, '#FFFFFF', '#0369A1');
      });
    } else {
      // Clickable Brass Telegraph Key (taps Morse code!)
      const telWrap = this.add.container(rightX, rightY).setDepth(12);
      const base = this.add.graphics();
      base.fillStyle(0x334155, 1);
      base.lineStyle(3.5, 0x2b2336, 1);
      base.fillRoundedRect(-24, -14, 48, 16, 6);
      base.strokeRoundedRect(-24, -14, 48, 16, 6);
      const lever = this.add.container(0, -14);
      const lg = this.add.graphics();
      lg.fillStyle(0xf59e0b, 1);
      lg.lineStyle(3, 0x2b2336, 1);
      lg.fillRoundedRect(-20, -12, 40, 8, 4);
      lg.strokeRoundedRect(-20, -12, 40, 8, 4);
      lg.fillStyle(0x0f172a, 1);
      lg.fillCircle(14, -16, 8);
      lg.strokeCircle(14, -16, 8);
      lever.add(lg);
      telWrap.add([base, lever]);
      telWrap.setSize(62, 52);
      telWrap.setInteractive({ useHandCursor: true });
      telWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playTelegraphKey();
        this.tweens.add({ targets: lever, angle: 12, duration: 75, yoyo: true, repeat: 2 });
        this.showFloatingToast(rightX, rightY - 64, '📡 · · — Dispatch Sent!', '#FFFFFF', '#0F172A');
        this.spawnSparkles(rightX + 14, rightY - 26, '#38BDF8', 7);
      });
    }
  }

  private buildUsHistoryDistrictToys(d: RegionDef['districts'][number]): void {
    // 1. Left roadside toy — District-tailored interactive prop!
    const leftX = d.startX + 86;
    const leftY = 696;

    if (d.id === 1 || d.id === 2) {
      // Ringing Liberty Bell in Colonial Shores & Founding Republic
      const bellWrap = this.add.container(leftX, leftY).setDepth(12);
      const frame = this.add.graphics();
      frame.fillStyle(0x78350f, 1);
      frame.lineStyle(3.5, 0x2b2336, 1);
      frame.fillRoundedRect(-24, -64, 8, 66, 3);
      frame.strokeRoundedRect(-24, -64, 8, 66, 3);
      frame.fillRoundedRect(16, -64, 8, 66, 3);
      frame.strokeRoundedRect(16, -64, 8, 66, 3);
      frame.fillRoundedRect(-28, -68, 56, 10, 4);
      frame.strokeRoundedRect(-28, -68, 56, 10, 4);

      const bellSwing = this.add.container(0, -56);
      const bg = this.add.graphics();
      bg.fillStyle(0xd97706, 1);
      bg.lineStyle(3.5, 0x2b2336, 1);
      bg.fillRoundedRect(-14, 4, 28, 28, 10);
      bg.strokeRoundedRect(-14, 4, 28, 28, 10);
      bg.fillRoundedRect(-18, 26, 36, 8, 4);
      bg.strokeRoundedRect(-18, 26, 36, 8, 4);
      bg.fillStyle(0xfef08a, 1);
      bg.fillCircle(0, 36, 5);
      bellSwing.add(bg);
      bellWrap.add([frame, bellSwing]);
      bellWrap.setSize(68, 76);
      bellWrap.setInteractive({ useHandCursor: true });
      bellWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playPendulumChime();
        this.tweens.add({
          targets: bellSwing,
          angle: 20,
          duration: 120,
          yoyo: true,
          repeat: 3,
          ease: 'Sine.easeInOut',
          onComplete: () => {
            bellSwing.angle = 0;
          },
        });
        this.showFloatingToast(leftX, leftY - 88, '🔔 Ring the Liberty Bell!', '#FFFFFF', '#C2410C');
        this.spawnSparkles(leftX, leftY - 34, '#FACC15', 10);
      });
    } else if (d.id === 3) {
      // Turning Wooden Canal Waterwheel in Market & Reform
      const wheelWrap = this.add.container(leftX, leftY - 26).setDepth(12);
      const wheelRotor = this.add.container(0, 0);
      const wg = this.add.graphics();
      wg.lineStyle(5, 0x92400e, 1);
      wg.strokeCircle(0, 0, 26);
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        wg.lineStyle(4, 0x78350f, 1);
        wg.beginPath();
        wg.moveTo(0, 0);
        wg.lineTo(Math.cos(a) * 28, Math.sin(a) * 28);
        wg.strokePath();
      }
      wg.fillStyle(0x38bdf8, 1);
      wg.lineStyle(3, 0x2b2336, 1);
      wg.fillCircle(0, 0, 8);
      wg.strokeCircle(0, 0, 8);
      wheelRotor.add(wg);
      wheelWrap.add(wheelRotor);
      wheelWrap.setSize(68, 68);
      wheelWrap.setInteractive({ useHandCursor: true });
      wheelWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playBubble(5);
        this.tweens.add({
          targets: wheelRotor,
          angle: wheelRotor.angle + 360,
          duration: 750,
          ease: 'Cubic.easeOut',
        });
        this.showFloatingToast(leftX, leftY - 82, '⚙️ Canal Waterwheel Spinning!', '#FFFFFF', '#0F766E');
        this.spawnSparkles(leftX, leftY - 26, '#38BDF8', 8);
      });
    } else if (d.id === 6) {
      // Honking 1950s Station Wagon in Modern America
      const carWrap = this.add.container(leftX + 12, leftY - 12).setDepth(12);
      const cg = this.add.graphics();
      cg.fillStyle(0x38bdf8, 1);
      cg.lineStyle(3.5, 0x2b2336, 1);
      cg.fillRoundedRect(-34, -14, 68, 22, 8);
      cg.strokeRoundedRect(-34, -14, 68, 22, 8);
      cg.fillStyle(0xe0f2fe, 1);
      cg.fillRoundedRect(-24, -26, 44, 14, 6);
      cg.strokeRoundedRect(-24, -26, 44, 14, 6);
      cg.fillStyle(0x1e293b, 1);
      cg.fillCircle(-18, 10, 8);
      cg.fillCircle(18, 10, 8);
      carWrap.add(cg);
      carWrap.setSize(76, 46);
      carWrap.setInteractive({ useHandCursor: true });
      carWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playBoatHorn();
        this.tweens.add({ targets: carWrap, y: leftY - 20, duration: 90, yoyo: true, ease: 'Back.easeOut' });
        this.showFloatingToast(leftX + 12, leftY - 68, '🚗 Beep Beep! Carpool Ready!', '#FFFFFF', '#2563EB');
        this.spawnSparkles(leftX + 12, leftY - 24, '#FACC15', 7);
      });
    } else if (d.id === 8) {
      // Spinning Khadi Loom in Global Transitions
      const loomWrap = this.add.container(leftX, leftY - 24).setDepth(12);
      const wheel = this.add.container(0, 0);
      const lg = this.add.graphics();
      lg.lineStyle(4, 0x1d4ed8, 1);
      lg.strokeCircle(0, 0, 22);
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        lg.lineStyle(2.5, 0xd97706, 1);
        lg.beginPath();
        lg.moveTo(0, 0);
        lg.lineTo(Math.cos(a) * 22, Math.sin(a) * 22);
        lg.strokePath();
      }
      lg.fillStyle(0xfef08a, 1);
      lg.fillCircle(0, 0, 6);
      wheel.add(lg);
      loomWrap.add(wheel);
      loomWrap.setSize(58, 58);
      loomWrap.setInteractive({ useHandCursor: true });
      loomWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: wheel, angle: wheel.angle + 540, duration: 900, ease: 'Cubic.easeOut' });
        this.showFloatingToast(leftX, leftY - 76, '🧵 Spinning Khadi Loom!', '#FFFFFF', '#D97706');
        this.spawnSparkles(leftX, leftY - 24, '#FACC15', 8);
      });
    } else {
      // Glowing Era Streetlamp / Suffrage Banner / Tricolor Lantern (D4, D5, D7)
      let lit = true;
      const lampWrap = this.add.container(leftX, leftY).setDepth(12);
      const lg = this.add.graphics();
      const drawLamp = () => {
        lg.clear();
        lg.fillStyle(0x334155, 1);
        lg.lineStyle(3.5, 0x2b2336, 1);
        lg.fillRoundedRect(-5, -62, 10, 64, 4);
        lg.strokeRoundedRect(-5, -62, 10, 64, 4);
        const bulbCol =
          d.id === 5 ? (lit ? 0xa855f7 : 0xfacc15) : d.id === 7 ? (lit ? 0xef4444 : 0x3b82f6) : lit ? 0xfef08a : 0x38bdf8;
        lg.fillStyle(bulbCol, 1);
        lg.fillCircle(0, -70, 14);
        lg.strokeCircle(0, -70, 14);
      };
      drawLamp();
      lampWrap.add(lg);
      lampWrap.setSize(46, 92);
      lampWrap.setInteractive({ useHandCursor: true });
      lampWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        lit = !lit;
        drawLamp();
        this.audio.playBeakerClink(lit ? 1.25 : 0.95);
        this.tweens.add({ targets: lampWrap, scale: 1.14, duration: 100, yoyo: true });
        const msg =
          d.id === 5 ? '🎗️ Suffrage & WPA Lantern!' : d.id === 7 ? '🇫🇷 Tricolor Boulevard Glow!' : '🚂 Rail Signal Switched!';
        this.showFloatingToast(leftX, leftY - 94, msg, '#FFFFFF', d.accentColor);
      });
    }

    // 2. Right roadside toy — Telegraph Key (D1–D5, D7), Mini Saturn V Countdown Lights (D6), Candlelight Vigil (D8)
    const rightX = d.endX - 86;
    const rightY = 696;
    if (d.id === 6) {
      // Mini Saturn V Countdown Lights
      let step = 3;
      const padWrap = this.add.container(rightX, rightY).setDepth(12);
      const pg = this.add.graphics();
      const drawPad = () => {
        pg.clear();
        pg.fillStyle(0x1e293b, 1);
        pg.lineStyle(3.5, 0x2b2336, 1);
        pg.fillRoundedRect(-18, -64, 36, 66, 8);
        pg.strokeRoundedRect(-18, -64, 36, 66, 8);
        const cols = [0xef4444, 0xfacc15, 0x22c55e];
        cols.forEach((c, idx) => {
          const active = 3 - step >= idx;
          pg.fillStyle(active ? c : 0x475569, 1);
          pg.fillCircle(0, -48 + idx * 18, 7);
        });
      };
      drawPad();
      padWrap.add(pg);
      padWrap.setSize(48, 76);
      padWrap.setInteractive({ useHandCursor: true });
      padWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        step = step > 0 ? step - 1 : 3;
        drawPad();
        if (step === 0) {
          this.audio.playFirework();
          this.spawnFireworkBurst(rightX, rightY - 120);
          this.showFloatingToast(rightX, rightY - 86, '🚀 T-0 LIFTOFF! Apollo 11!', '#FFFFFF', '#DC2626');
        } else {
          this.audio.playBeakerClink(1.1 + (3 - step) * 0.15);
          this.showFloatingToast(rightX, rightY - 86, `🚀 T-Minus ${step}...`, '#FFFFFF', '#0F172A');
        }
      });
    } else if (d.id === 8) {
      // Glowing Candlelight Vigil
      const vigilWrap = this.add.container(rightX, rightY).setDepth(12);
      const vg = this.add.graphics();
      vg.fillStyle(0xfffbeb, 1);
      vg.lineStyle(3, 0x2b2336, 1);
      [-16, 0, 16].forEach((cx, i) => {
        const h = i === 1 ? 38 : 28;
        vg.fillRoundedRect(cx - 6, -h, 12, h, 3);
        vg.strokeRoundedRect(cx - 6, -h, 12, h, 3);
        vg.fillStyle(0xfacc15, 1);
        vg.fillCircle(cx, -h - 8, 6);
        vg.fillStyle(0xfffbeb, 1);
      });
      vigilWrap.add(vg);
      vigilWrap.setSize(58, 56);
      vigilWrap.setInteractive({ useHandCursor: true });
      vigilWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: vigilWrap, scale: 1.16, duration: 130, yoyo: true });
        this.showFloatingToast(rightX, rightY - 72, '🕯️ Peaceful Candlelight Vigil!', '#FFFFFF', '#B45309');
        this.spawnSparkles(rightX, rightY - 40, '#FEF08A', 12);
      });
    } else {
      // Clicking Brass Telegraph Key
      const telWrap = this.add.container(rightX, rightY).setDepth(12);
      const base = this.add.graphics();
      base.fillStyle(0x334155, 1);
      base.lineStyle(3.5, 0x2b2336, 1);
      base.fillRoundedRect(-24, -14, 48, 16, 6);
      base.strokeRoundedRect(-24, -14, 48, 16, 6);
      const lever = this.add.container(0, -14);
      const lg = this.add.graphics();
      lg.fillStyle(0xf59e0b, 1);
      lg.lineStyle(3, 0x2b2336, 1);
      lg.fillRoundedRect(-20, -12, 40, 8, 4);
      lg.strokeRoundedRect(-20, -12, 40, 8, 4);
      lg.fillStyle(0x0f172a, 1);
      lg.fillCircle(14, -16, 8);
      lg.strokeCircle(14, -16, 8);
      lever.add(lg);
      telWrap.add([base, lever]);
      telWrap.setSize(62, 52);
      telWrap.setInteractive({ useHandCursor: true });
      telWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playTelegraphKey();
        this.tweens.add({ targets: lever, angle: 12, duration: 75, yoyo: true, repeat: 2 });
        this.showFloatingToast(rightX, rightY - 64, '📡 · · — Historic Wire Sent!', '#FFFFFF', '#1D4ED8');
        this.spawnSparkles(rightX + 14, rightY - 26, '#38BDF8', 8);
      });
    }
  }

  /** Region 10 Civics, Economics, Geography & Capstone World clickable Toca-style environmental toys */
  private buildCivicsEconGeoDistrictToys(d: RegionDef['districts'][number]): void {
    const leftX = d.startX + 86;
    const leftY = 696;
    const rightX = d.endX - 86;
    const rightY = 696;

    // 1. Left roadside interactive toy tailored per district
    if (d.id === 1 || d.id === 2) {
      // Tipping Brass Justice Scales that tip with a chime!
      let tiltDir = 1;
      const scaleWrap = this.add.container(leftX, leftY).setDepth(12);
      const post = this.add.graphics();
      post.fillStyle(0xb45309, 1);
      post.lineStyle(3.5, 0x2b2336, 1);
      post.fillRoundedRect(-18, -6, 36, 10, 5);
      post.strokeRoundedRect(-18, -6, 36, 10, 5);
      post.fillRoundedRect(-4, -64, 8, 60, 3);
      post.strokeRoundedRect(-4, -64, 8, 60, 3);

      const beam = this.add.container(0, -60);
      const bg = this.add.graphics();
      bg.lineStyle(4.5, 0xf59e0b, 1);
      bg.beginPath();
      bg.moveTo(-26, 0);
      bg.lineTo(26, 0);
      bg.strokePath();
      bg.lineStyle(2.5, 0x2b2336, 1);
      bg.beginPath();
      bg.moveTo(-24, 0);
      bg.lineTo(-24, 18);
      bg.moveTo(24, 0);
      bg.lineTo(24, 18);
      bg.strokePath();
      bg.fillStyle(0xfacc15, 1);
      bg.fillEllipse(-24, 20, 20, 8);
      bg.strokeEllipse(-24, 20, 20, 8);
      bg.fillEllipse(24, 20, 20, 8);
      bg.strokeEllipse(24, 20, 20, 8);
      beam.add(bg);

      scaleWrap.add([post, beam]);
      scaleWrap.setSize(68, 84);
      scaleWrap.setInteractive({ useHandCursor: true });
      scaleWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        tiltDir = -tiltDir;
        this.audio.playPendulumChime();
        this.tweens.add({
          targets: beam,
          angle: tiltDir * 16,
          duration: 180,
          yoyo: true,
          repeat: 1,
          ease: 'Sine.easeInOut',
          onComplete: () => {
            beam.angle = 0;
          },
        });
        this.showFloatingToast(leftX, leftY - 88, '⚖️ Justice Scales Balanced!', '#FFFFFF', d.accentColor);
        this.spawnSparkles(leftX, leftY - 56, '#FACC15', 9);
      });
    } else if (d.id === 3 || d.id === 4) {
      // Popping Coffee-Bazaar Price Tag Sign
      const prices = ['☕ $3.50 Equilibrium!', '☕ $4.25 High Demand!', '☕ $2.80 Surplus Deal!', '🚲 $120 Market Clear!'];
      let pIdx = d.id % prices.length;
      const tagWrap = this.add.container(leftX, leftY).setDepth(12);
      const tg = this.add.graphics();
      tg.fillStyle(0x92400e, 1);
      tg.lineStyle(3.5, 0x2b2336, 1);
      tg.fillRoundedRect(-4, -56, 8, 58, 3);
      tg.strokeRoundedRect(-4, -56, 8, 58, 3);
      tg.fillStyle(0xfef3c7, 1);
      tg.fillRoundedRect(-24, -76, 48, 30, 8);
      tg.strokeRoundedRect(-24, -76, 48, 30, 8);
      const tagTxt = this.add
        .text(0, -61, '$3.50', {
          fontFamily: '"LilitaOne", sans-serif',
          fontSize: '13px',
          color: '#B45309',
        })
        .setOrigin(0.5);
      tagWrap.add([tg, tagTxt]);
      tagWrap.setSize(62, 88);
      tagWrap.setInteractive({ useHandCursor: true });
      tagWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        pIdx = (pIdx + 1) % prices.length;
        const shortVals = ['$3.50', '$4.25', '$2.80', '$120'];
        tagTxt.setText(shortVals[pIdx]);
        this.audio.playPop(true);
        this.tweens.add({ targets: tagWrap, scaleX: 1.22, scaleY: 0.86, duration: 110, yoyo: true, ease: 'Back.easeOut' });
        this.showFloatingToast(leftX, leftY - 94, prices[pIdx], '#FFFFFF', '#D97706');
        this.spawnSparkles(leftX, leftY - 62, '#FACC15', 8);
      });
    } else if (d.id === 5 || d.id === 6) {
      // Chugging Miniature Light-Rail Tram
      const tramWrap = this.add.container(leftX + 16, leftY - 10).setDepth(12);
      const tr = this.add.graphics();
      tr.fillStyle(0x16a34a, 1);
      tr.lineStyle(3.5, 0x2b2336, 1);
      tr.fillRoundedRect(-36, -24, 72, 26, 8);
      tr.strokeRoundedRect(-36, -24, 72, 26, 8);
      tr.fillStyle(0xbae6fd, 1);
      tr.fillRoundedRect(-28, -19, 16, 12, 4);
      tr.fillRoundedRect(-8, -19, 16, 12, 4);
      tr.fillRoundedRect(12, -19, 16, 12, 4);
      tr.fillStyle(0x1e293b, 1);
      tr.fillCircle(-20, 4, 6);
      tr.fillCircle(20, 4, 6);
      tramWrap.add(tr);
      tramWrap.setSize(80, 46);
      tramWrap.setInteractive({ useHandCursor: true });
      tramWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playBeakerClink(1.3);
        this.tweens.add({
          targets: tramWrap,
          x: leftX + 64,
          duration: 380,
          yoyo: true,
          ease: 'Sine.easeInOut',
        });
        this.showFloatingToast(leftX + 24, leftY - 58, '🚊 Ding-Ding! Eco Light-Rail!', '#FFFFFF', '#15803D');
        this.spawnSparkles(leftX + 20, leftY - 22, '#4ADE80', 8);
      });
    } else {
      // Tiny Mars Rover Toy (D7 & D8)
      const roverWrap = this.add.container(leftX + 14, leftY - 8).setDepth(12);
      const rv = this.add.graphics();
      rv.fillStyle(0xf8fafc, 1);
      rv.lineStyle(3.5, 0x2b2336, 1);
      rv.fillRoundedRect(-24, -18, 48, 18, 6);
      rv.strokeRoundedRect(-24, -18, 48, 18, 6);
      rv.fillStyle(0x38bdf8, 1);
      rv.fillRoundedRect(-12, -32, 14, 12, 4);
      rv.strokeRoundedRect(-12, -32, 14, 12, 4);
      rv.fillStyle(0x334155, 1);
      rv.fillCircle(-16, 4, 7);
      rv.fillCircle(0, 4, 7);
      rv.fillCircle(16, 4, 7);
      roverWrap.add(rv);
      roverWrap.setSize(64, 48);
      roverWrap.setInteractive({ useHandCursor: true });
      roverWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playCircuitSwitch(true);
        this.tweens.add({
          targets: roverWrap,
          x: leftX + 54,
          duration: 420,
          yoyo: true,
          ease: 'Cubic.easeInOut',
        });
        this.showFloatingToast(leftX + 20, leftY - 58, '🤖 Mars Rover Sampling!', '#FFFFFF', '#EA580C');
        this.spawnSparkles(leftX + 14, leftY - 24, '#FACC15', 8);
      });
    }

    // 2. Right roadside interactive toy — Spinning World Clock (D1–D5) or Rotating Clean-Energy Wind Turbine (D6–D8)
    if (d.id <= 5) {
      const cities = ['🕒 Yangon UTC+6:30', '🕕 Tokyo UTC+9', '🕘 London UTC+0', '🕛 San Francisco UTC-8'];
      let cIdx = d.id % cities.length;
      const clockWrap = this.add.container(rightX, rightY).setDepth(12);
      const stand = this.add.graphics();
      stand.fillStyle(0x334155, 1);
      stand.lineStyle(3.5, 0x2b2336, 1);
      stand.fillRoundedRect(-5, -52, 10, 54, 4);
      stand.strokeRoundedRect(-5, -52, 10, 54, 4);
      stand.fillStyle(0xffffff, 1);
      stand.fillCircle(0, -68, 22);
      stand.strokeCircle(0, -68, 22);

      const hands = this.add.container(0, -68);
      const hg = this.add.graphics();
      hg.lineStyle(3.5, 0x0284c7, 1);
      hg.beginPath();
      hg.moveTo(0, 0);
      hg.lineTo(0, -14);
      hg.moveTo(0, 0);
      hg.lineTo(10, 4);
      hg.strokePath();
      hg.fillStyle(0xef4444, 1);
      hg.fillCircle(0, 0, 3.5);
      hands.add(hg);

      clockWrap.add([stand, hands]);
      clockWrap.setSize(56, 94);
      clockWrap.setInteractive({ useHandCursor: true });
      clockWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        cIdx = (cIdx + 1) % cities.length;
        this.audio.playBeakerClink(1.15);
        this.tweens.add({
          targets: hands,
          angle: hands.angle + 360,
          duration: 520,
          ease: 'Cubic.easeOut',
        });
        this.showFloatingToast(rightX, rightY - 102, cities[cIdx], '#FFFFFF', '#0284C7');
        this.spawnSparkles(rightX, rightY - 68, '#38BDF8', 7);
      });
    } else {
      // Rotating Clean-Energy Wind Turbine
      const turbWrap = this.add.container(rightX, rightY).setDepth(12);
      const mast = this.add.graphics();
      mast.fillStyle(0xf8fafc, 1);
      mast.lineStyle(3.5, 0x2b2336, 1);
      mast.fillRoundedRect(-5, -72, 10, 74, 4);
      mast.strokeRoundedRect(-5, -72, 10, 74, 4);

      const blades = this.add.container(0, -72);
      const bg = this.add.graphics();
      bg.fillStyle(0x38bdf8, 1);
      bg.lineStyle(3, 0x2b2336, 1);
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3;
        bg.fillEllipse(Math.cos(a) * 16, Math.sin(a) * 16, i === 0 ? 28 : 14, i === 0 ? 10 : 22);
        bg.strokeEllipse(Math.cos(a) * 16, Math.sin(a) * 16, i === 0 ? 28 : 14, i === 0 ? 10 : 22);
      }
      bg.fillStyle(0xffffff, 1);
      bg.fillCircle(0, 0, 6);
      bg.strokeCircle(0, 0, 6);
      blades.add(bg);

      turbWrap.add([mast, blades]);
      turbWrap.setSize(64, 102);
      turbWrap.setInteractive({ useHandCursor: true });
      turbWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(false);
        this.tweens.add({
          targets: blades,
          angle: blades.angle + 720,
          duration: 950,
          ease: 'Cubic.easeOut',
        });
        this.showFloatingToast(rightX, rightY - 106, '⚡ Clean Wind Power +50 MW!', '#FFFFFF', '#047857');
        this.spawnSparkles(rightX, rightY - 72, '#34D399', 9);
      });
    }
  }

  /** Region 11 Storybook Phonics, Grammar & Reading World clickable Toca-style environmental toys */
  private buildElaStorybookDistrictToys(d: RegionDef['districts'][number]): void {
    const leftX = d.startX + 86;
    const leftY = 696;
    const rightX = d.endX - 86;
    const rightY = 696;

    // 1. Left roadside interactive toy tailored per district
    if (d.id === 1 || d.id === 2) {
      // Squeaky Toy-Factory Phoneme Horn (puffs musical sound-wave rings!)
      const phonemes = ['🔊 /sh/ Ship!', '🔊 /ch/ Choo!', '🔊 /th/ Think!', '🔊 /a/ Apple!'];
      let pIdx = d.id % phonemes.length;
      const hornWrap = this.add.container(leftX, leftY).setDepth(12);
      const hg = this.add.graphics();
      hg.fillStyle(0x475569, 1);
      hg.lineStyle(3.5, 0x2b2336, 1);
      hg.fillRoundedRect(-6, -42, 12, 44, 4);
      hg.strokeRoundedRect(-6, -42, 12, 44, 4);
      // Horn cone
      hg.fillStyle(0xf43f5e, 1);
      hg.beginPath();
      hg.moveTo(-14, -44);
      hg.lineTo(22, -62);
      hg.lineTo(22, -26);
      hg.closePath();
      hg.fillPath();
      hg.strokePath();
      hg.fillStyle(0xfacc15, 1);
      hg.fillCircle(-14, -44, 11);
      hg.strokeCircle(-14, -44, 11);
      hornWrap.add(hg);
      hornWrap.setSize(66, 78);
      hornWrap.setInteractive({ useHandCursor: true });
      hornWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        pIdx = (pIdx + 1) % phonemes.length;
        this.audio.playPop(true);
        this.audio.playBeakerClink(1.15 + pIdx * 0.1);
        this.tweens.add({ targets: hornWrap, scaleX: 1.24, scaleY: 0.84, duration: 120, yoyo: true, ease: 'Back.easeOut' });
        this.showFloatingToast(leftX + 10, leftY - 84, phonemes[pIdx], '#FFFFFF', '#F43F5E');
        const ring = this.add
          .circle(leftX + 26, leftY - 44, 10, 0xf43f5e, 0)
          .setStrokeStyle(4, 0xfacc15, 0.95)
          .setDepth(625);
        this.tweens.add({
          targets: ring,
          x: leftX + 76,
          scale: 2.6,
          alpha: 0,
          duration: 620,
          ease: 'Cubic.easeOut',
          onComplete: () => ring.destroy(),
        });
      });
    } else if (d.id === 3 || d.id === 4) {
      // Puffing Miniature Steam Train on wooden track
      const trainWrap = this.add.container(leftX + 14, leftY - 8).setDepth(12);
      const tg = this.add.graphics();
      tg.fillStyle(0xdc2626, 1);
      tg.lineStyle(3.5, 0x2b2336, 1);
      tg.fillRoundedRect(-30, -24, 54, 24, 7);
      tg.strokeRoundedRect(-30, -24, 54, 24, 7);
      tg.fillStyle(0xfacc15, 1);
      tg.fillRoundedRect(-26, -38, 22, 16, 5);
      tg.strokeRoundedRect(-26, -38, 22, 16, 5);
      tg.fillStyle(0x1e293b, 1);
      tg.fillRoundedRect(10, -38, 10, 16, 3);
      tg.strokeRoundedRect(10, -38, 10, 16, 3);
      tg.fillCircle(-18, 4, 7);
      tg.fillCircle(0, 4, 7);
      tg.fillCircle(16, 4, 7);
      trainWrap.add(tg);
      trainWrap.setSize(74, 54);
      trainWrap.setInteractive({ useHandCursor: true });
      trainWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playBoatHorn();
        this.tweens.add({
          targets: trainWrap,
          x: leftX + 64,
          duration: 420,
          yoyo: true,
          ease: 'Sine.easeInOut',
        });
        this.showFloatingToast(leftX + 20, leftY - 66, '🚂 Choo-Choo! Clause Express!', '#FFFFFF', '#B91C1C');
        for (let i = 0; i < 6; i++) {
          this.spawnParticle(
            trainWrap.x + 14,
            leftY - 46,
            Phaser.Math.Between(-20, 20),
            Phaser.Math.Between(-95, -45),
            0xffffff,
            Phaser.Math.Between(5, 8),
            0.8
          );
        }
      });
    } else if (d.id === 5 || d.id === 6) {
      // Popping Comic-Book "POW!" Bubble Toy
      const bursts = ['💥 POW!', '💨 WHOOSH!', '⚡ ZAP!', '✨ CRACKLE!'];
      let bIdx = d.id % bursts.length;
      const powWrap = this.add.container(leftX, leftY - 26).setDepth(12);
      const pg = this.add.graphics();
      pg.fillStyle(0xfacc15, 1);
      pg.lineStyle(3.5, 0x2b2336, 1);
      pg.beginPath();
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI * 2) / 12;
        const r = i % 2 === 0 ? 30 : 18;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) pg.moveTo(px, py);
        else pg.lineTo(px, py);
      }
      pg.closePath();
      pg.fillPath();
      pg.strokePath();
      const powTxt = this.add
        .text(0, 0, 'POW!', {
          fontFamily: '"LilitaOne", sans-serif',
          fontSize: '14px',
          color: '#DC2626',
        })
        .setOrigin(0.5);
      powWrap.add([pg, powTxt]);
      powWrap.setSize(64, 64);
      powWrap.setInteractive({ useHandCursor: true });
      powWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        bIdx = (bIdx + 1) % bursts.length;
        this.audio.playPop(true);
        this.tweens.add({ targets: powWrap, scale: 1.32, angle: 12, duration: 110, yoyo: true, ease: 'Back.easeOut' });
        this.showFloatingToast(leftX, leftY - 76, bursts[bIdx], '#2B2336', '#FACC15');
        this.spawnSparkles(leftX, leftY - 26, '#EC4899', 10);
      });
    } else {
      // Editorial Garden Flowers & Shears (tapping rustles flowers & releases petals!)
      const flWrap = this.add.container(leftX, leftY).setDepth(12);
      const fg = this.add.graphics();
      fg.lineStyle(5, 0x15803d, 1);
      fg.beginPath();
      fg.moveTo(-10, 4);
      fg.lineTo(-12, -36);
      fg.moveTo(10, 4);
      fg.lineTo(12, -42);
      fg.strokePath();
      fg.fillStyle(0xf472b6, 1);
      fg.lineStyle(3, 0x2b2336, 1);
      fg.fillCircle(-12, -42, 13);
      fg.strokeCircle(-12, -42, 13);
      fg.fillStyle(0x38bdf8, 1);
      fg.fillCircle(12, -48, 13);
      fg.strokeCircle(12, -48, 13);
      fg.fillStyle(0xfacc15, 1);
      fg.fillCircle(-12, -42, 5);
      fg.fillCircle(12, -48, 5);
      flWrap.add(fg);
      flWrap.setSize(62, 72);
      flWrap.setInteractive({ useHandCursor: true });
      flWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playPollenPuff();
        this.tweens.add({ targets: flWrap, angle: 10, duration: 90, yoyo: true, repeat: 2 });
        this.showFloatingToast(leftX, leftY - 82, '✂️ Snip! Crisp Paragraph Bloom!', '#FFFFFF', '#16A34A');
        for (let i = 0; i < 10; i++) {
          this.spawnParticle(
            leftX + Phaser.Math.Between(-18, 18),
            leftY - 44,
            Phaser.Math.Between(-50, 50),
            Phaser.Math.Between(-100, -35),
            i % 2 === 0 ? 0xf472b6 : 0xfacc15,
            5,
            0.85
          );
        }
      });
    }

    // 2. Right roadside interactive toy — Glowing Silent-E Lantern (odd districts) or Ringing Puppet-Theater Bell (even districts)
    if (d.id % 2 === 1) {
      // Glowing Silent-E Magic Lantern that twinkles & transforms short -> long vowels!
      const transforms = ['🏮 cap → cape!', '🏮 hop → hope!', '🏮 kit → kite!', '🏮 cub → cube!'];
      let tIdx = d.id % transforms.length;
      const lanWrap = this.add.container(rightX, rightY).setDepth(12);
      const lg = this.add.graphics();
      lg.fillStyle(0x312e81, 1);
      lg.lineStyle(3.5, 0x2b2336, 1);
      lg.fillRoundedRect(-4, -68, 8, 70, 3);
      lg.strokeRoundedRect(-4, -68, 8, 70, 3);
      lg.fillRoundedRect(-4, -68, 22, 7, 3);
      lg.strokeRoundedRect(-4, -68, 22, 7, 3);
      const glow = this.add.circle(16, -46, 26, 0xfef08a, 0.34);
      const body = this.add.graphics();
      body.fillStyle(0xfacc15, 1);
      body.lineStyle(3, 0x2b2336, 1);
      body.fillRoundedRect(5, -58, 22, 26, 8);
      body.strokeRoundedRect(5, -58, 22, 26, 8);
      const eTxt = this.add
        .text(16, -45, 'e', {
          fontFamily: '"LilitaOne", sans-serif',
          fontSize: '16px',
          color: '#312E81',
        })
        .setOrigin(0.5);
      lanWrap.add([lg, glow, body, eTxt]);
      lanWrap.setSize(60, 92);
      lanWrap.setInteractive({ useHandCursor: true });
      lanWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        tIdx = (tIdx + 1) % transforms.length;
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: glow, alpha: 0.9, scale: 1.5, duration: 180, yoyo: true });
        this.showFloatingToast(rightX, rightY - 96, transforms[tIdx], '#2B2336', '#FEF08A');
        this.spawnSparkles(rightX + 16, rightY - 46, '#FACC15', 10);
      });
    } else {
      // Ringing Puppet-Theater Bell
      const bellWrap = this.add.container(rightX, rightY).setDepth(12);
      const post = this.add.graphics();
      post.fillStyle(0x9f1239, 1);
      post.lineStyle(3.5, 0x2b2336, 1);
      post.fillRoundedRect(-20, -64, 8, 66, 3);
      post.strokeRoundedRect(-20, -64, 8, 66, 3);
      post.fillRoundedRect(12, -64, 8, 66, 3);
      post.strokeRoundedRect(12, -64, 8, 66, 3);
      post.fillRoundedRect(-24, -68, 48, 10, 4);
      post.strokeRoundedRect(-24, -68, 48, 10, 4);

      const bell = this.add.container(0, -58);
      const bg = this.add.graphics();
      bg.fillStyle(0xf59e0b, 1);
      bg.lineStyle(3, 0x2b2336, 1);
      bg.beginPath();
      bg.arc(0, 12, 14, Math.PI, 0);
      bg.lineTo(18, 28);
      bg.lineTo(-18, 28);
      bg.closePath();
      bg.fillPath();
      bg.strokePath();
      bg.fillStyle(0xfef08a, 1);
      bg.fillCircle(0, 30, 5);
      bg.strokeCircle(0, 30, 5);
      bell.add(bg);

      bellWrap.add([post, bell]);
      bellWrap.setSize(62, 86);
      bellWrap.setInteractive({ useHandCursor: true });
      bellWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playPendulumChime();
        this.tweens.add({ targets: bell, angle: 24, duration: 110, yoyo: true, repeat: 2, onComplete: () => { bell.angle = 0; } });
        this.showFloatingToast(rightX, rightY - 92, '🔔 Curtain Up! Storytime!', '#FFFFFF', '#E11D48');
        this.spawnSparkles(rightX, rightY - 40, '#FACC15', 9);
      });
    }
  }

  /** Syntax, Literary Analysis & Argument World (Region 12) interactive Toca-style environmental toys */
  private buildElaSyntaxDistrictToys(d: RegionDef['districts'][number]): void {
    const leftX = d.startX + 76;
    const leftY = 696;
    const rightX = d.endX - 76;
    const rightY = 696;

    // 1. Left roadside interactive toy (district-themed!)
    if (d.id === 1 || d.id === 5) {
      // Chiming Etymology Stone Block that cycles Greek/Latin roots with golden chime!
      const roots = ['🏺 bio = life!', '🏺 chron = time!', '🏺 tele = far!', '🏺 rupt = break!', '🏺 struct = build!'];
      let rIdx = d.id % roots.length;
      const stoneWrap = this.add.container(leftX, leftY).setDepth(12);
      const sg = this.add.graphics();
      sg.fillStyle(0xd97706, 1);
      sg.lineStyle(3.5, 0x2b2336, 1);
      sg.fillRoundedRect(-22, -52, 44, 54, 10);
      sg.strokeRoundedRect(-22, -52, 44, 54, 10);
      sg.fillStyle(0xfef3c7, 1);
      sg.fillRoundedRect(-16, -44, 32, 36, 6);
      sg.strokeRoundedRect(-16, -44, 32, 36, 6);
      const glyph = this.add
        .text(0, -26, 'Ω', { fontFamily: '"LilitaOne", sans-serif', fontSize: '20px', color: '#92400E' })
        .setOrigin(0.5);
      stoneWrap.add([sg, glyph]);
      stoneWrap.setSize(62, 72);
      stoneWrap.setInteractive({ useHandCursor: true });
      stoneWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        rIdx = (rIdx + 1) % roots.length;
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: stoneWrap, scaleX: 1.16, scaleY: 0.88, duration: 110, yoyo: true });
        this.showFloatingToast(leftX, leftY - 82, roots[rIdx], '#2B2336', '#FEF08A');
        this.spawnSparkles(leftX, leftY - 36, '#F59E0B', 10);
      });
    } else if (d.id === 2) {
      // Popping Literal-Modifier Comic Cloud!
      const gags = ['🌧️ Walking raincloud fixed!', '🚲 Rolling backpack rescued!', '🎩 Talking hat relocated!'];
      let gIdx = 0;
      const cloudWrap = this.add.container(leftX, leftY).setDepth(12);
      const cg = this.add.graphics();
      cg.fillStyle(0x38bdf8, 1);
      cg.lineStyle(3.5, 0x2b2336, 1);
      cg.fillCircle(-14, -34, 14);
      cg.strokeCircle(-14, -34, 14);
      cg.fillCircle(0, -44, 18);
      cg.strokeCircle(0, -44, 18);
      cg.fillCircle(14, -34, 14);
      cg.strokeCircle(14, -34, 14);
      // Little cartoon sneakers under the literal raincloud!
      cg.fillStyle(0xf59e0b, 1);
      cg.fillRoundedRect(-14, -14, 12, 10, 4);
      cg.strokeRoundedRect(-14, -14, 12, 10, 4);
      cg.fillRoundedRect(2, -14, 12, 10, 4);
      cg.strokeRoundedRect(2, -14, 12, 10, 4);
      cloudWrap.add(cg);
      cloudWrap.setSize(64, 72);
      cloudWrap.setInteractive({ useHandCursor: true });
      cloudWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        gIdx = (gIdx + 1) % gags.length;
        this.audio.playPop(true);
        this.tweens.add({ targets: cloudWrap, scale: 1.24, duration: 110, yoyo: true });
        this.showFloatingToast(leftX, leftY - 84, gags[gIdx], '#FFFFFF', '#0284C7');
        this.spawnSparkles(leftX, leftY - 38, '#38BDF8', 10);
      });
    } else if (d.id === 3) {
      // Swinging Theater Spotlight!
      const spotWrap = this.add.container(leftX, leftY).setDepth(12);
      const base = this.add.graphics();
      base.fillStyle(0x1e293b, 1);
      base.lineStyle(3.5, 0x2b2336, 1);
      base.fillRoundedRect(-18, -6, 36, 10, 4);
      base.strokeRoundedRect(-18, -6, 36, 10, 4);
      base.fillRoundedRect(-5, -56, 10, 52, 4);
      base.strokeRoundedRect(-5, -56, 10, 52, 4);
      const lampHead = this.add.container(0, -56);
      const beam = this.add.graphics();
      beam.fillStyle(0xfef08a, 0.34);
      beam.beginPath();
      beam.moveTo(0, 0);
      beam.lineTo(-26, -54);
      beam.lineTo(26, -54);
      beam.closePath();
      beam.fillPath();
      beam.fillStyle(0xbe123c, 1);
      beam.lineStyle(3, 0x2b2336, 1);
      beam.fillRoundedRect(-12, -10, 24, 18, 6);
      beam.strokeRoundedRect(-12, -10, 24, 18, 6);
      lampHead.add(beam);
      spotWrap.add([base, lampHead]);
      spotWrap.setSize(64, 92);
      spotWrap.setInteractive({ useHandCursor: true });
      const pToy: PendulumToy = { arm: lampHead, phase: d.id, amp: 0.25 };
      this.pendulums.push(pToy);
      spotWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        pToy.amp = 0.78;
        this.audio.playCircuitSwitch(true);
        this.showFloatingToast(leftX, leftY - 96, '🎭 Cue Spotlight! Mood Shift!', '#FFFFFF', '#BE123C');
        this.spawnSparkles(leftX, leftY - 64, '#FACC15', 10);
      });
    } else if (d.id === 4) {
      // Buzzing Neon Fallacy Stamp!
      const stamps = ['🚫 STRAWMAN!', '🚫 AD HOMINEM!', '🚫 BANDWAGON!', '🚫 FALSE DILEMMA!'];
      let sIdx = 0;
      const stampWrap = this.add.container(leftX, leftY).setDepth(12);
      const sg = this.add.graphics();
      sg.fillStyle(0x1e1b4b, 1);
      sg.lineStyle(3.5, 0xfacc15, 1);
      sg.fillRoundedRect(-22, -26, 44, 26, 7);
      sg.strokeRoundedRect(-22, -26, 44, 26, 7);
      sg.fillStyle(0x7c3aed, 1);
      sg.lineStyle(3, 0x2b2336, 1);
      sg.fillRoundedRect(-8, -54, 16, 30, 6);
      sg.strokeRoundedRect(-8, -54, 16, 30, 6);
      sg.fillStyle(0xef4444, 1);
      sg.fillCircle(0, -56, 12);
      sg.strokeCircle(0, -56, 12);
      stampWrap.add(sg);
      stampWrap.setSize(62, 78);
      stampWrap.setInteractive({ useHandCursor: true });
      stampWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        sIdx = (sIdx + 1) % stamps.length;
        this.audio.playCircuitSwitch(false);
        this.tweens.add({ targets: stampWrap, scaleY: 0.78, y: leftY + 5, duration: 90, yoyo: true });
        this.showFloatingToast(leftX, leftY - 86, stamps[sIdx], '#FEF08A', '#7C3AED');
        this.spawnSparkles(leftX, leftY - 40, '#FACC15', 10);
      });
    } else if (d.id === 6) {
      // Glowing Ethos/Pathos/Logos Persuasion Prism!
      const appeals = ['💚 ETHOS: Credibility!', '❤️ PATHOS: Emotion!', '💙 LOGOS: Logic & Data!'];
      let aIdx = 0;
      const prismWrap = this.add.container(leftX, leftY).setDepth(12);
      const pg = this.add.graphics();
      pg.fillStyle(0xfdf2f8, 0.95);
      pg.lineStyle(3.5, 0x2b2336, 1);
      pg.beginPath();
      pg.moveTo(0, -54);
      pg.lineTo(24, -4);
      pg.lineTo(-24, -4);
      pg.closePath();
      pg.fillPath();
      pg.strokePath();
      pg.fillStyle(0xdb2777, 1);
      pg.fillCircle(0, -24, 7);
      prismWrap.add(pg);
      prismWrap.setSize(62, 68);
      prismWrap.setInteractive({ useHandCursor: true });
      prismWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        aIdx = (aIdx + 1) % appeals.length;
        this.audio.playPrismRainbow();
        this.tweens.add({ targets: prismWrap, scale: 1.2, duration: 110, yoyo: true });
        this.showFloatingToast(leftX, leftY - 84, appeals[aIdx], '#FFFFFF', '#DB2777');
        [0x10b981, 0xf43f5e, 0x2563eb].forEach((col, i) => {
          this.spawnParticle(leftX + 10, leftY - 30, 80 + i * 25, -40 + i * 25, col, 6, 0.8);
        });
      });
    } else if (d.id === 7) {
      // Glowing Constellation Star Pillar!
      const motifs = ['✨ Motif: Broken Compass!', '✨ Motif: Open Cage!', '✨ Motif: Rising Fog!'];
      let mIdx = 0;
      const starWrap = this.add.container(leftX, leftY).setDepth(12);
      const sg = this.add.graphics();
      sg.fillStyle(0x1e1b4b, 1);
      sg.lineStyle(3.5, 0x6366f1, 1);
      sg.fillRoundedRect(-12, -52, 24, 54, 8);
      sg.strokeRoundedRect(-12, -52, 24, 54, 8);
      const glow = this.add.circle(0, -64, 24, 0xfef08a, 0.34);
      const starTxt = this.add.text(0, -64, '✦', { fontSize: '28px', color: '#FEF08A' }).setOrigin(0.5);
      starWrap.add([sg, glow, starTxt]);
      starWrap.setSize(60, 92);
      starWrap.setInteractive({ useHandCursor: true });
      starWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        mIdx = (mIdx + 1) % motifs.length;
        this.audio.playStickerChime(true);
        this.tweens.add({ targets: starTxt, angle: 180, scale: 1.35, duration: 220, yoyo: true });
        this.showFloatingToast(leftX, leftY - 98, motifs[mIdx], '#FEF08A', '#312E81');
        this.spawnSparkles(leftX, leftY - 64, '#FEF08A', 12);
      });
    } else {
      // Rolling Mini Printing Press (District 8)!
      const pressWrap = this.add.container(leftX, leftY).setDepth(12);
      const pg = this.add.graphics();
      pg.fillStyle(0x334155, 1);
      pg.lineStyle(3.5, 0x2b2336, 1);
      pg.fillRoundedRect(-24, -46, 48, 46, 8);
      pg.strokeRoundedRect(-24, -46, 48, 46, 8);
      pg.fillStyle(0xfffbeb, 1);
      pg.fillRoundedRect(-16, -56, 32, 16, 4);
      pg.strokeRoundedRect(-16, -56, 32, 16, 4);
      const roller = this.add.circle(0, -24, 12, 0xea580c, 1).setStrokeStyle(3, 0x2b2336);
      pressWrap.add([pg, roller]);
      pressWrap.setSize(64, 72);
      pressWrap.setInteractive({ useHandCursor: true });
      pressWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playBeakerClink(1.15);
        this.tweens.add({ targets: pressWrap, scaleX: 1.15, scaleY: 0.88, duration: 100, yoyo: true });
        this.showFloatingToast(leftX, leftY - 84, '📰 EXTRA! Special Issue Proof!', '#FFFFFF', '#EA580C');
        this.spawnSparkles(leftX, leftY - 42, '#F59E0B', 10);
      });
    }

    // 2. Right roadside interactive toy — Rolling Mini Proof Press (odd) or Glowing Constellation Star Lamp (even)
    if (d.id % 2 === 1) {
      const pressWrap = this.add.container(rightX, rightY).setDepth(12);
      const pg = this.add.graphics();
      pg.fillStyle(0x1e293b, 1);
      pg.lineStyle(3.5, 0x2b2336, 1);
      pg.fillRoundedRect(-22, -44, 44, 44, 8);
      pg.strokeRoundedRect(-22, -44, 44, 44, 8);
      pg.fillStyle(0xffffff, 1);
      pg.fillRoundedRect(-14, -54, 28, 14, 3);
      pg.strokeRoundedRect(-14, -54, 28, 14, 3);
      pg.fillStyle(0xdc2626, 1);
      pg.fillCircle(0, -22, 10);
      pg.strokeCircle(0, -22, 10);
      pressWrap.add(pg);
      pressWrap.setSize(60, 72);
      pressWrap.setInteractive({ useHandCursor: true });
      pressWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playPop(true);
        this.tweens.add({ targets: pressWrap, scaleX: 1.16, scaleY: 0.88, duration: 100, yoyo: true });
        this.showFloatingToast(rightX, rightY - 82, '✏️ Press Check! Proof Cleared!', '#FFFFFF', '#DC2626');
        this.spawnSparkles(rightX, rightY - 40, '#FACC15', 9);
      });
    } else {
      const starLamp = this.add.container(rightX, rightY).setDepth(12);
      const lg = this.add.graphics();
      lg.fillStyle(0x312e81, 1);
      lg.lineStyle(3.5, 0x2b2336, 1);
      lg.fillRoundedRect(-4, -64, 8, 66, 3);
      lg.strokeRoundedRect(-4, -64, 8, 66, 3);
      const glow = this.add.circle(0, -72, 24, 0xc4b5fd, 0.34);
      const star = this.add.text(0, -72, '★', { fontSize: '26px', color: '#FACC15' }).setOrigin(0.5);
      starLamp.add([lg, glow, star]);
      starLamp.setSize(56, 92);
      starLamp.setInteractive({ useHandCursor: true });
      starLamp.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playPendulumChime();
        this.tweens.add({ targets: star, scale: 1.4, angle: 72, duration: 180, yoyo: true });
        this.showFloatingToast(rightX, rightY - 96, '✒️ Chief Editor Star!', '#FEF08A', '#7C3AED');
        this.spawnSparkles(rightX, rightY - 72, '#A78BFA', 10);
      });
    }
  }

  /** High School Rhetoric, Literature & SAT/ACT World (Region 13) interactive Toca-style environmental toys */
  private buildElaRhetoricDistrictToys(d: RegionDef['districts'][number]): void {
    const leftX = d.startX + 76;
    const leftY = 696;
    const rightX = d.endX - 76;
    const rightY = 696;

    // 1. Left roadside interactive toy (district-themed!)
    if (d.id === 1) {
      // Glowing Rhetorical-Triangle Spinner (cycles Speaker / Audience / Purpose / Exigence!)
      const modes = [
        '🔺 SPEAKER: Ethos & Credibility!',
        '🔺 AUDIENCE: Shared Values!',
        '🔺 PURPOSE: Persuade & Inspire!',
        '🔺 EXIGENCE: Urgent Call to Action!',
      ];
      let mIdx = 0;
      const triWrap = this.add.container(leftX, leftY).setDepth(12);
      const stand = this.add.graphics();
      stand.fillStyle(0x1e293b, 1);
      stand.lineStyle(3.5, 0x2b2336, 1);
      stand.fillRoundedRect(-16, -6, 32, 10, 4);
      stand.strokeRoundedRect(-16, -6, 32, 10, 4);
      stand.fillRoundedRect(-5, -42, 10, 38, 3);
      stand.strokeRoundedRect(-5, -42, 10, 38, 3);
      const spinner = this.add.container(0, -48);
      const tg = this.add.graphics();
      tg.fillStyle(0x38bdf8, 0.92);
      tg.lineStyle(3.5, 0x2b2336, 1);
      tg.beginPath();
      tg.moveTo(0, -24);
      tg.lineTo(22, 16);
      tg.lineTo(-22, 16);
      tg.closePath();
      tg.fillPath();
      tg.strokePath();
      tg.fillStyle(0xfacc15, 1);
      tg.fillCircle(0, -24, 5);
      tg.fillCircle(22, 16, 5);
      tg.fillCircle(-22, 16, 5);
      spinner.add(tg);
      triWrap.add([stand, spinner]);
      triWrap.setSize(66, 86);
      triWrap.setInteractive({ useHandCursor: true });
      triWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        mIdx = (mIdx + 1) % modes.length;
        this.audio.playSpinnerWheel();
        this.tweens.add({ targets: spinner, angle: spinner.angle + 360, duration: 520, ease: 'Back.easeOut' });
        this.showFloatingToast(leftX, leftY - 94, modes[mIdx], '#FFFFFF', '#0284C7');
        this.spawnSparkles(leftX, leftY - 48, '#38BDF8', 10);
      });
    } else if (d.id === 2) {
      // Ringing Globe Theater Stage Bell!
      const cues = [
        '🔔 Act I • Iambic Pentameter!',
        '🔔 Cue Soliloquy • da-DUM!',
        '🔔 Volta Turn • Sonnet Shift!',
      ];
      let cIdx = 0;
      const bellWrap = this.add.container(leftX, leftY).setDepth(12);
      const post = this.add.graphics();
      post.fillStyle(0x78350f, 1);
      post.lineStyle(3.5, 0x2b2336, 1);
      post.fillRoundedRect(-18, -4, 36, 10, 4);
      post.strokeRoundedRect(-18, -4, 36, 10, 4);
      post.fillRoundedRect(-14, -66, 8, 64, 3);
      post.strokeRoundedRect(-14, -66, 8, 64, 3);
      post.fillRoundedRect(6, -66, 8, 64, 3);
      post.strokeRoundedRect(6, -66, 8, 64, 3);
      post.fillStyle(0xb45309, 1);
      post.fillRoundedRect(-20, -74, 40, 12, 5);
      post.strokeRoundedRect(-20, -74, 40, 12, 5);
      const bell = this.add.container(0, -60);
      const bg = this.add.graphics();
      bg.fillStyle(0xfacc15, 1);
      bg.lineStyle(3, 0x2b2336, 1);
      bg.fillRoundedRect(-11, 4, 22, 20, 8);
      bg.strokeRoundedRect(-11, 4, 22, 20, 8);
      bg.fillStyle(0x92400e, 1);
      bg.fillCircle(0, 26, 4);
      bell.add(bg);
      bellWrap.add([post, bell]);
      bellWrap.setSize(60, 88);
      bellWrap.setInteractive({ useHandCursor: true });
      bellWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        cIdx = (cIdx + 1) % cues.length;
        this.audio.playBellChime();
        this.tweens.add({
          targets: bell,
          angle: 28,
          duration: 120,
          yoyo: true,
          repeat: 2,
          onComplete: () => {
            bell.angle = 0;
          },
        });
        this.showFloatingToast(leftX, leftY - 96, cues[cIdx], '#FEF08A', '#92400E');
        this.spawnSparkles(leftX, leftY - 46, '#FACC15', 10);
      });
    } else if (d.id === 3) {
      // Clicking SAT Timer Clock!
      const paces = ['⏱️ 70s/Q • On Pace!', '⏱️ Evidence Locked!', '⏱️ 5-Min Review Buffer!'];
      let pIdx = 0;
      const clockWrap = this.add.container(leftX, leftY).setDepth(12);
      const stand = this.add.graphics();
      stand.fillStyle(0x0f172a, 1);
      stand.lineStyle(3.5, 0x06b6d4, 1);
      stand.fillRoundedRect(-20, -56, 40, 56, 10);
      stand.strokeRoundedRect(-20, -56, 40, 56, 10);
      stand.fillStyle(0xecfeff, 1);
      stand.lineStyle(2.5, 0x2b2336, 1);
      stand.fillCircle(0, -30, 15);
      stand.strokeCircle(0, -30, 15);
      const hand = this.add.container(0, -30);
      const hg = this.add.graphics();
      hg.lineStyle(3, 0x0891b2, 1);
      hg.beginPath();
      hg.moveTo(0, 0);
      hg.lineTo(0, -11);
      hg.strokePath();
      hand.add(hg);
      clockWrap.add([stand, hand]);
      clockWrap.setSize(60, 72);
      clockWrap.setInteractive({ useHandCursor: true });
      clockWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        pIdx = (pIdx + 1) % paces.length;
        this.audio.playCircuitSwitch(true);
        this.tweens.add({ targets: hand, angle: hand.angle + 90, duration: 180, ease: 'Back.easeOut' });
        this.tweens.add({ targets: clockWrap, scale: 1.15, duration: 100, yoyo: true });
        this.showFloatingToast(leftX, leftY - 84, paces[pIdx], '#FFFFFF', '#0891B2');
        this.spawnSparkles(leftX, leftY - 32, '#22D3EE', 10);
      });
    } else if (d.id === 4) {
      // Snapping Headline Hyphen Block!
      const headlines = ['📰 man-eating shark!', '📰 well-known author!', '📰 fast-moving train!'];
      let hIdx = 0;
      const hypWrap = this.add.container(leftX, leftY).setDepth(12);
      const hg = this.add.graphics();
      hg.fillStyle(0x1e293b, 1);
      hg.lineStyle(3.5, 0x2b2336, 1);
      hg.fillRoundedRect(-26, -44, 52, 44, 8);
      hg.strokeRoundedRect(-26, -44, 52, 44, 8);
      const dash = this.add.rectangle(0, -22, 24, 9, 0xf59e0b, 1).setStrokeStyle(2.5, 0x2b2336);
      hypWrap.add([hg, dash]);
      hypWrap.setSize(66, 60);
      hypWrap.setInteractive({ useHandCursor: true });
      hypWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        hIdx = (hIdx + 1) % headlines.length;
        this.audio.playPop(true);
        this.tweens.add({ targets: dash, scaleX: 1.45, scaleY: 0.7, duration: 110, yoyo: true });
        this.showFloatingToast(leftX, leftY - 76, headlines[hIdx], '#1E293B', '#FACC15');
        this.spawnSparkles(leftX, leftY - 24, '#F59E0B', 9);
      });
    } else if (d.id === 5) {
      // Glowing Socratic Roundtable Lamp!
      const prompts = [
        '☕ "What assumption drives this?"',
        '☕ "How might Text 2 respond?"',
        '☕ "Where does the evidence pivot?"',
      ];
      let sIdx = 0;
      const lampWrap = this.add.container(leftX, leftY).setDepth(12);
      const lg = this.add.graphics();
      lg.fillStyle(0x065f46, 1);
      lg.lineStyle(3.5, 0x2b2336, 1);
      lg.fillRoundedRect(-16, -6, 32, 10, 4);
      lg.strokeRoundedRect(-16, -6, 32, 10, 4);
      lg.fillRoundedRect(-4, -52, 8, 48, 3);
      lg.strokeRoundedRect(-4, -52, 8, 48, 3);
      const glow = this.add.circle(0, -58, 26, 0xfef08a, 0.34);
      const shade = this.add.graphics();
      shade.fillStyle(0x10b981, 1);
      shade.lineStyle(3, 0x2b2336, 1);
      shade.beginPath();
      shade.moveTo(-22, -48);
      shade.lineTo(-12, -68);
      shade.lineTo(12, -68);
      shade.lineTo(22, -48);
      shade.closePath();
      shade.fillPath();
      shade.strokePath();
      lampWrap.add([lg, glow, shade]);
      lampWrap.setSize(60, 88);
      lampWrap.setInteractive({ useHandCursor: true });
      lampWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        sIdx = (sIdx + 1) % prompts.length;
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: glow, scale: 1.5, alpha: 0.78, duration: 200, yoyo: true });
        this.showFloatingToast(leftX, leftY - 94, prompts[sIdx], '#FFFFFF', '#059669');
        this.spawnSparkles(leftX, leftY - 58, '#FEF08A', 10);
      });
    } else if (d.id === 6) {
      // Rotating 3D Stage Spotlight!
      const spotWrap = this.add.container(leftX, leftY).setDepth(12);
      const base = this.add.graphics();
      base.fillStyle(0x1e1b4b, 1);
      base.lineStyle(3.5, 0x2b2336, 1);
      base.fillRoundedRect(-18, -6, 36, 10, 4);
      base.strokeRoundedRect(-18, -6, 36, 10, 4);
      base.fillRoundedRect(-5, -56, 10, 52, 4);
      base.strokeRoundedRect(-5, -56, 10, 52, 4);
      const lampHead = this.add.container(0, -56);
      const beam = this.add.graphics();
      beam.fillStyle(0xfef08a, 0.36);
      beam.beginPath();
      beam.moveTo(0, 0);
      beam.lineTo(-28, -56);
      beam.lineTo(28, -56);
      beam.closePath();
      beam.fillPath();
      beam.fillStyle(0x7c3aed, 1);
      beam.lineStyle(3, 0x2b2336, 1);
      beam.fillRoundedRect(-12, -10, 24, 18, 6);
      beam.strokeRoundedRect(-12, -10, 24, 18, 6);
      lampHead.add(beam);
      spotWrap.add([base, lampHead]);
      spotWrap.setSize(64, 92);
      spotWrap.setInteractive({ useHandCursor: true });
      const pToy: PendulumToy = { arm: lampHead, phase: d.id, amp: 0.3 };
      this.pendulums.push(pToy);
      spotWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        pToy.amp = 0.85;
        this.audio.playCircuitSwitch(true);
        this.showFloatingToast(leftX, leftY - 98, '🎬 3D Stage Spotlight Cue!', '#FEF08A', '#7C3AED');
        this.spawnSparkles(leftX, leftY - 64, '#A855F7', 10);
      });
    } else if (d.id === 7) {
      // Animated Newsroom Ticker Board!
      const ticks = [
        '📡 VERIFIED: 2 Independent Sources!',
        '📡 FACT CHECK: Study Abstract Audited!',
        '📡 LIVE DESK: Zero Unattributed Claims!',
      ];
      let tIdx = 0;
      const tickWrap = this.add.container(leftX, leftY).setDepth(12);
      const tg = this.add.graphics();
      tg.fillStyle(0x0f172a, 1);
      tg.lineStyle(3.5, 0xe11d48, 1);
      tg.fillRoundedRect(-28, -54, 56, 40, 8);
      tg.strokeRoundedRect(-28, -54, 56, 40, 8);
      tg.fillStyle(0x334155, 1);
      tg.lineStyle(3, 0x2b2336, 1);
      tg.fillRoundedRect(-6, -14, 12, 16, 3);
      tg.strokeRoundedRect(-6, -14, 12, 16, 3);
      const led = this.add
        .text(0, -34, 'LIVE', { fontFamily: '"LilitaOne", sans-serif', fontSize: '15px', color: '#F43F5E' })
        .setOrigin(0.5);
      tickWrap.add([tg, led]);
      tickWrap.setSize(68, 72);
      tickWrap.setInteractive({ useHandCursor: true });
      tickWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        tIdx = (tIdx + 1) % ticks.length;
        this.audio.playBeakerClink(1.2);
        this.tweens.add({ targets: tickWrap, scale: 1.18, duration: 100, yoyo: true });
        this.showFloatingToast(leftX, leftY - 86, ticks[tIdx], '#FFFFFF', '#E11D48');
        this.spawnSparkles(leftX, leftY - 36, '#38BDF8', 10);
      });
    } else {
      // District 8: Flagship Dossier Signal Beacon!
      const beaconWrap = this.add.container(leftX, leftY).setDepth(12);
      const bg = this.add.graphics();
      bg.fillStyle(0x1e293b, 1);
      bg.lineStyle(3.5, 0xea580c, 1);
      bg.fillRoundedRect(-14, -56, 28, 56, 8);
      bg.strokeRoundedRect(-14, -56, 28, 56, 8);
      const orb = this.add.circle(0, -68, 16, 0xfacc15, 0.92).setStrokeStyle(3, 0x2b2336);
      const glow = this.add.circle(0, -68, 28, 0xf97316, 0.34);
      beaconWrap.add([bg, glow, orb]);
      beaconWrap.setSize(60, 96);
      beaconWrap.setInteractive({ useHandCursor: true });
      beaconWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(true);
        this.tweens.add({ targets: glow, scale: 1.6, alpha: 0.8, duration: 220, yoyo: true });
        this.showFloatingToast(leftX, leftY - 102, '🏆 Flagship Dossier Ready!', '#FEF08A', '#EA580C');
        this.spawnSparkles(leftX, leftY - 68, '#FACC15', 14);
      });
    }

    // 2. Right roadside companion toy — Animated News Ticker Post (odd) or Glowing Socratic Lamp (even)
    if (d.id % 2 === 1) {
      const ticker = this.add.container(rightX, rightY).setDepth(12);
      const tg = this.add.graphics();
      tg.fillStyle(0x0f172a, 1);
      tg.lineStyle(3.5, 0x0ea5e9, 1);
      tg.fillRoundedRect(-24, -46, 48, 32, 7);
      tg.strokeRoundedRect(-24, -46, 48, 32, 7);
      tg.fillStyle(0x475569, 1);
      tg.lineStyle(3, 0x2b2336, 1);
      tg.fillRoundedRect(-5, -14, 10, 16, 3);
      tg.strokeRoundedRect(-5, -14, 10, 16, 3);
      const txt = this.add
        .text(0, -30, 'PRESS', { fontFamily: '"LilitaOne", sans-serif', fontSize: '12px', color: '#38BDF8' })
        .setOrigin(0.5);
      ticker.add([tg, txt]);
      ticker.setSize(60, 68);
      ticker.setInteractive({ useHandCursor: true });
      ticker.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playPop(true);
        this.tweens.add({ targets: ticker, scale: 1.16, duration: 100, yoyo: true });
        this.showFloatingToast(rightX, rightY - 82, '🎙️ Region 13 Press Dispatch!', '#FFFFFF', '#0284C7');
        this.spawnSparkles(rightX, rightY - 34, '#38BDF8', 9);
      });
    } else {
      const starLamp = this.add.container(rightX, rightY).setDepth(12);
      const lg = this.add.graphics();
      lg.fillStyle(0x1e293b, 1);
      lg.lineStyle(3.5, 0x2b2336, 1);
      lg.fillRoundedRect(-4, -64, 8, 66, 3);
      lg.strokeRoundedRect(-4, -64, 8, 66, 3);
      const glow = this.add.circle(0, -72, 24, 0xfef08a, 0.34);
      const star = this.add.text(0, -72, '✦', { fontSize: '26px', color: '#FACC15' }).setOrigin(0.5);
      starLamp.add([lg, glow, star]);
      starLamp.setSize(56, 92);
      starLamp.setInteractive({ useHandCursor: true });
      starLamp.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playPendulumChime();
        this.tweens.add({ targets: star, scale: 1.38, angle: 90, duration: 180, yoyo: true });
        this.showFloatingToast(rightX, rightY - 96, '✨ Rhetoric & Lit Spark!', '#FEF08A', '#0EA5E9');
        this.spawnSparkles(rightX, rightY - 72, '#FACC15', 10);
      });
    }
  }

  /** Region 14: Fintech, Code, Data & Applied STEM World clickable Toca-style environmental toys */
  private buildFintechCsStemDistrictToys(d: RegionDef['districts'][number]): void {
    const leftX = d.startX + 76;
    const leftY = 696;
    const rightX = d.endX - 76;
    const rightY = 696;

    // 1. Left roadside interactive toy (district-themed!)
    if (d.id === 1) {
      // Spinning Tax-Bucket Waterwheel!
      const tiers = ['🪣 10% Tier Filled!', '🪣 12% Bracket Pouring!', '🪣 22% Marginal Slice!', '💳 Effective Rate: 14.2%!'];
      let tIdx = 0;
      const wheelWrap = this.add.container(leftX, leftY).setDepth(12);
      const stand = this.add.graphics();
      stand.fillStyle(0x065f46, 1);
      stand.lineStyle(3.5, 0x2b2336, 1);
      stand.fillRoundedRect(-18, -6, 36, 10, 4);
      stand.strokeRoundedRect(-18, -6, 36, 10, 4);
      stand.fillRoundedRect(-5, -48, 10, 44, 3);
      stand.strokeRoundedRect(-5, -48, 10, 44, 3);
      const wheel = this.add.container(0, -48);
      const wg = this.add.graphics();
      wg.lineStyle(4, 0x2b2336, 1);
      wg.strokeCircle(0, 0, 20);
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        wg.lineStyle(3, 0x10b981, 1);
        wg.beginPath();
        wg.moveTo(0, 0);
        wg.lineTo(Math.cos(a) * 20, Math.sin(a) * 20);
        wg.strokePath();
        wg.fillStyle(i % 2 === 0 ? 0x38bdf8 : 0xfacc15, 1);
        wg.lineStyle(2.5, 0x2b2336, 1);
        wg.fillRoundedRect(Math.cos(a) * 18 - 6, Math.sin(a) * 18 - 6, 12, 12, 3);
        wg.strokeRoundedRect(Math.cos(a) * 18 - 6, Math.sin(a) * 18 - 6, 12, 12, 3);
      }
      wg.fillStyle(0xfacc15, 1);
      wg.fillCircle(0, 0, 6);
      wheel.add(wg);
      wheelWrap.add([stand, wheel]);
      wheelWrap.setSize(68, 92);
      wheelWrap.setInteractive({ useHandCursor: true });
      wheelWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        tIdx = (tIdx + 1) % tiers.length;
        this.audio.playSpinnerWheel();
        this.tweens.add({ targets: wheel, angle: wheel.angle + 360, duration: 540, ease: 'Cubic.easeOut' });
        this.showFloatingToast(leftX, leftY - 96, tiers[tIdx], '#FFFFFF', '#059669');
        this.spawnSparkles(leftX, leftY - 48, '#38BDF8', 10);
      });
    } else if (d.id === 2) {
      // Blinking Binary Bit Switch (toggles 0 / 1 + decimal value!)
      let bitVal = 1;
      const swWrap = this.add.container(leftX, leftY).setDepth(12);
      const board = this.add.graphics();
      board.fillStyle(0x0f172a, 1);
      board.lineStyle(3.5, 0x06b6d4, 1);
      board.fillRoundedRect(-24, -56, 48, 56, 10);
      board.strokeRoundedRect(-24, -56, 48, 56, 10);
      const led = this.add.circle(0, -34, 15, 0x22d3ee, 1).setStrokeStyle(3, 0x2b2336);
      const bitTxt = this.add
        .text(0, -34, '1', { fontFamily: '"LilitaOne", sans-serif', fontSize: '20px', color: '#0F172A' })
        .setOrigin(0.5);
      swWrap.add([board, led, bitTxt]);
      swWrap.setSize(64, 72);
      swWrap.setInteractive({ useHandCursor: true });
      swWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        bitVal = bitVal === 1 ? 0 : 1;
        led.setFillStyle(bitVal === 1 ? 0x22d3ee : 0x475569, 1);
        bitTxt.setText(String(bitVal));
        bitTxt.setColor(bitVal === 1 ? '#0F172A' : '#E2E8F0');
        this.audio.playCircuitSwitch(bitVal === 1);
        this.tweens.add({ targets: led, scale: 1.28, duration: 110, yoyo: true });
        this.showFloatingToast(
          leftX,
          leftY - 86,
          bitVal === 1 ? '⚡ BIT = 1 (HIGH • TRUE)' : '○ BIT = 0 (LOW • FALSE)',
          '#FFFFFF',
          bitVal === 1 ? '#0891B2' : '#334155'
        );
        this.spawnSparkles(leftX, leftY - 34, '#22D3EE', 9);
      });
    } else if (d.id === 3) {
      // Rolling Expected-Value Carnival Spinner!
      const evs = ['🎡 E[X] = +$0.50 Fair Game!', '🎡 House Edge: -5.2%!', '🎡 1,000 Trials Converging!'];
      let eIdx = 0;
      const spWrap = this.add.container(leftX, leftY).setDepth(12);
      const stand = this.add.graphics();
      stand.fillStyle(0x312e81, 1);
      stand.lineStyle(3.5, 0x2b2336, 1);
      stand.fillRoundedRect(-16, -6, 32, 10, 4);
      stand.strokeRoundedRect(-16, -6, 32, 10, 4);
      stand.fillRoundedRect(-5, -48, 10, 44, 3);
      stand.strokeRoundedRect(-5, -48, 10, 44, 3);
      const disc = this.add.container(0, -48);
      const dg = this.add.graphics();
      const segCols = [0xf43f5e, 0xfacc15, 0x38bdf8, 0x10b981];
      segCols.forEach((col, i) => {
        dg.fillStyle(col, 1);
        dg.slice(0, 0, 22, (i * Math.PI) / 2, ((i + 1) * Math.PI) / 2, false);
        dg.fillPath();
      });
      dg.lineStyle(3.5, 0x2b2336, 1);
      dg.strokeCircle(0, 0, 22);
      dg.fillStyle(0xffffff, 1);
      dg.fillCircle(0, 0, 6);
      disc.add(dg);
      spWrap.add([stand, disc]);
      spWrap.setSize(66, 92);
      spWrap.setInteractive({ useHandCursor: true });
      spWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        eIdx = (eIdx + 1) % evs.length;
        this.audio.playSpinnerWheel();
        this.tweens.add({ targets: disc, angle: disc.angle + 540, duration: 580, ease: 'Cubic.easeOut' });
        this.showFloatingToast(leftX, leftY - 96, evs[eIdx], '#FFFFFF', '#4F46E5');
        this.spawnSparkles(leftX, leftY - 48, '#FACC15', 10);
      });
    } else if (d.id === 4) {
      // Polar-Rose Vector Radar Dish!
      const curves = ['🎛️ r = cos(3θ) • 3-Petal Rose!', '🎛️ r = 1 + cos(θ) • Cardioid!', '🎛️ det(A) = +1 • Pure Rotation!'];
      let rIdx = 0;
      const radWrap = this.add.container(leftX, leftY).setDepth(12);
      const rg = this.add.graphics();
      rg.fillStyle(0x1e1b4b, 1);
      rg.lineStyle(3.5, 0x8b5cf6, 1);
      rg.fillCircle(0, -34, 24);
      rg.strokeCircle(0, -34, 24);
      const sweep = this.add.container(0, -34);
      const sg = this.add.graphics();
      sg.lineStyle(3.5, 0x34d399, 1);
      sg.beginPath();
      sg.moveTo(0, 0);
      sg.lineTo(0, -20);
      sg.strokePath();
      sweep.add(sg);
      radWrap.add([rg, sweep]);
      radWrap.setSize(64, 72);
      radWrap.setInteractive({ useHandCursor: true });
      radWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        rIdx = (rIdx + 1) % curves.length;
        this.audio.playPendulumChime();
        this.tweens.add({ targets: sweep, angle: sweep.angle + 360, duration: 500, ease: 'Cubic.easeOut' });
        this.showFloatingToast(leftX, leftY - 84, curves[rIdx], '#FFFFFF', '#7C3AED');
        this.spawnSparkles(leftX, leftY - 34, '#34D399', 10);
      });
    } else if (d.id === 5) {
      // Hovering Mini Light-Show Drone!
      const patterns = ['🛸 Lissajous Sync (3:2)!', '🛸 Parametric Arc Clear!', '🛸 Neon Swarm Locked!'];
      let dIdx = 0;
      const drone = this.add.container(leftX, leftY - 46).setDepth(12);
      const dg = this.add.graphics();
      dg.fillStyle(0x1e1b4b, 1);
      dg.lineStyle(3, 0x2b2336, 1);
      dg.fillRoundedRect(-18, -8, 36, 14, 6);
      dg.strokeRoundedRect(-18, -8, 36, 14, 6);
      dg.fillStyle(0x38bdf8, 1);
      dg.fillCircle(-18, -10, 6);
      dg.fillStyle(0xf472b6, 1);
      dg.fillCircle(18, -10, 6);
      dg.fillStyle(0xfacc15, 1);
      dg.fillCircle(0, -1, 5);
      drone.add(dg);
      drone.setSize(62, 46);
      drone.setInteractive({ useHandCursor: true });
      drone.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        dIdx = (dIdx + 1) % patterns.length;
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: drone, y: leftY - 82, duration: 240, yoyo: true, ease: 'Sine.easeInOut' });
        this.showFloatingToast(leftX, leftY - 102, patterns[dIdx], '#FFFFFF', '#7C3AED');
        this.spawnSparkles(leftX, leftY - 56, '#F472B6', 12);
      });
    } else if (d.id === 6) {
      // Turning Clean-Energy Wind Turbine!
      const turbRoot = this.add.container(leftX, leftY).setDepth(12);
      const pole = this.add.graphics();
      pole.fillStyle(0xe2e8f0, 1);
      pole.lineStyle(3.5, 0x2b2336, 1);
      pole.fillRoundedRect(-5, -68, 10, 70, 4);
      pole.strokeRoundedRect(-5, -68, 10, 70, 4);
      pole.fillRoundedRect(-14, -4, 28, 10, 5);
      pole.strokeRoundedRect(-14, -4, 28, 10, 5);
      const blades = this.add.container(0, -68);
      const bg = this.add.graphics();
      bg.fillStyle(0xffffff, 1);
      bg.lineStyle(3, 0x2b2336, 1);
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3;
        bg.fillEllipse(Math.cos(a) * 15, Math.sin(a) * 15, 26, 8);
        bg.strokeEllipse(Math.cos(a) * 15, Math.sin(a) * 15, 26, 8);
      }
      bg.fillStyle(0x16a34a, 1);
      bg.fillCircle(0, 0, 7);
      bg.strokeCircle(0, 0, 7);
      blades.add(bg);
      turbRoot.add([pole, blades]);
      turbRoot.setSize(62, 96);
      turbRoot.setInteractive({ useHandCursor: true });
      turbRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playBeakerClink(1.25);
        this.tweens.add({ targets: blades, angle: blades.angle + 540, duration: 720, ease: 'Cubic.easeOut' });
        this.showFloatingToast(leftX, leftY - 96, '🌬️ +4.2 MW Clean Grid Power!', '#FFFFFF', '#15803D');
        this.spawnSparkles(leftX, leftY - 68, '#4ADE80', 10);
      });
    } else if (d.id === 7) {
      // Orbital NDVI Satellite Scanner Beacon!
      const scans = ['🛰️ NDVI +0.82 • Healthy Canopy!', '🛰️ PID Settled • Zero Overshoot!', '🛰️ Bullwhip Dampened!'];
      let sIdx = 0;
      const satWrap = this.add.container(leftX, leftY).setDepth(12);
      const sg = this.add.graphics();
      sg.fillStyle(0x0f172a, 1);
      sg.lineStyle(3.5, 0x38bdf8, 1);
      sg.fillRoundedRect(-18, -54, 36, 54, 8);
      sg.strokeRoundedRect(-18, -54, 36, 54, 8);
      const beam = this.add.circle(0, -40, 14, 0x34d399, 0.72).setStrokeStyle(3, 0x2b2336);
      satWrap.add([sg, beam]);
      satWrap.setSize(60, 74);
      satWrap.setInteractive({ useHandCursor: true });
      satWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        sIdx = (sIdx + 1) % scans.length;
        this.audio.playCircuitSwitch(true);
        this.tweens.add({ targets: beam, scale: 1.45, duration: 180, yoyo: true });
        this.showFloatingToast(leftX, leftY - 88, scans[sIdx], '#FFFFFF', '#0284C7');
        this.spawnSparkles(leftX, leftY - 40, '#38BDF8', 10);
      });
    } else {
      // D8: Clicking Hydraulic Shop Lever!
      let leverUp = true;
      const levWrap = this.add.container(leftX, leftY).setDepth(12);
      const base = this.add.graphics();
      base.fillStyle(0x334155, 1);
      base.lineStyle(3.5, 0x2b2336, 1);
      base.fillRoundedRect(-22, -24, 44, 24, 6);
      base.strokeRoundedRect(-22, -24, 44, 24, 6);
      const handle = this.add.container(0, -18);
      const hg = this.add.graphics();
      hg.lineStyle(6, 0x94a3b8, 1);
      hg.beginPath();
      hg.moveTo(0, 0);
      hg.lineTo(0, -40);
      hg.strokePath();
      hg.fillStyle(0xea580c, 1);
      hg.lineStyle(3, 0x2b2336, 1);
      hg.fillCircle(0, -42, 10);
      hg.strokeCircle(0, -42, 10);
      handle.add(hg);
      handle.angle = -26;
      levWrap.add([base, handle]);
      levWrap.setSize(64, 84);
      levWrap.setInteractive({ useHandCursor: true });
      levWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        leverUp = !leverUp;
        this.audio.playCircuitSwitch(leverUp);
        this.tweens.add({ targets: handle, angle: leverUp ? -26 : 26, duration: 180, ease: 'Back.easeOut' });
        this.showFloatingToast(
          leftX,
          leftY - 86,
          leverUp ? '🔧 Hydraulic Lift: 4× Force!' : '⚙️ Gear Ratio 3:1 Engaged!',
          '#FEF08A',
          '#EA580C'
        );
        this.spawnSparkles(leftX, leftY - 44, '#FACC15', 10);
      });
    }

    // 2. Right roadside interactive toy (Hopping Sorting-Bot Crates in D2, 700th Fireworks Plinth in D8, Innovation Beacon elsewhere!)
    if (d.id === 2) {
      // Hopping Sorting-Bot Crates!
      const crateWrap = this.add.container(rightX, rightY).setDepth(12);
      const c1 = this.add.rectangle(-14, -18, 22, 22, 0xec4899, 1).setStrokeStyle(3, 0x2b2336);
      const c2 = this.add.rectangle(14, -26, 22, 34, 0x22d3ee, 1).setStrokeStyle(3, 0x2b2336);
      crateWrap.add([c1, c2]);
      crateWrap.setSize(68, 60);
      crateWrap.setInteractive({ useHandCursor: true });
      crateWrap.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playPop(true);
        this.tweens.add({ targets: c1, y: -38, duration: 150, yoyo: true, ease: 'Back.easeOut' });
        this.tweens.add({ targets: c2, y: -48, duration: 180, yoyo: true, ease: 'Back.easeOut', delay: 60 });
        this.showFloatingToast(rightX, rightY - 76, '📦 Merge Sort: O(n log n)!', '#FFFFFF', '#BE185D');
        this.spawnSparkles(rightX, rightY - 28, '#22D3EE', 10);
      });
    } else if (d.id === 8) {
      // Grand 700th IXL Milestone Fireworks Plinth!
      const plinth = this.add.container(rightX, rightY).setDepth(12);
      const pg = this.add.graphics();
      pg.fillStyle(0x1e293b, 1);
      pg.lineStyle(3.5, 0xfacc15, 1);
      pg.fillRoundedRect(-22, -48, 44, 48, 8);
      pg.strokeRoundedRect(-22, -48, 44, 48, 8);
      const trophy = this.add
        .text(0, -24, '700', { fontFamily: '"LilitaOne", sans-serif', fontSize: '18px', color: '#FACC15' })
        .setOrigin(0.5);
      plinth.add([pg, trophy]);
      plinth.setSize(64, 72);
      plinth.setInteractive({ useHandCursor: true });
      plinth.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playFirework();
        this.tweens.add({ targets: plinth, scale: 1.24, duration: 150, yoyo: true });
        this.spawnFireworkBurst(rightX, rightY - 140);
        this.showFloatingToast(rightX, rightY - 96, '🏆 700th IXL Mastery Milestone!', '#FEF08A', '#EA580C');
      });
    } else {
      // Interactive Solar Light-Rail Innovation Beacon!
      const post = this.add.container(rightX, rightY).setDepth(12);
      const pg = this.add.graphics();
      pg.fillStyle(0x1e293b, 1);
      pg.lineStyle(3.5, 0x2b2336, 1);
      pg.fillRoundedRect(-5, -62, 10, 64, 4);
      pg.strokeRoundedRect(-5, -62, 10, 64, 4);
      pg.fillRoundedRect(-14, -4, 28, 10, 5);
      pg.strokeRoundedRect(-14, -4, 28, 10, 5);
      const orb = this.add.circle(0, -72, 13, 0x10b981, 1).setStrokeStyle(3, 0x2b2336);
      post.add([pg, orb]);
      post.setSize(52, 92);
      post.setInteractive({ useHandCursor: true });
      post.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: orb, scale: 1.38, duration: 160, yoyo: true });
        this.showFloatingToast(rightX, rightY - 96, '🚀 Fiber-Optic Innovation Pulse!', '#FEF08A', '#059669');
        this.spawnSparkles(rightX, rightY - 72, '#34D399', 10);
      });
    }
  }

  /** Human & Immune World (Region 15) clickable Toca-style environmental toys: Cytokine Flares, Circadian Sun/Moon Dial, Heart-Valve Drums, Friendly Microbe & DNA Beacons */
  private buildHumanImmuneDistrictToys(d: RegionDef['districts'][number]): void {
    const leftX = d.startX + 78;
    const leftY = 696;
    const rightX = d.endX - 78;
    const rightY = 696;

    // 1. Left roadside interactive toy tailored per district
    if (d.id === 1 || d.id === 2) {
      // Tappable Cytokine Flare Beacon (bursts into harmless golden & teal sparkles!)
      const msgs = [
        '✨ Cytokine Flare: Macrophages En Route!',
        '✨ IL-6 Signal Burst: Reinforcements Summoned!',
        '✨ Harmless Immune Sparkle Cascade!',
      ];
      let cIdx = 0;
      const flare = this.add.container(leftX, leftY).setDepth(12);
      const fg = this.add.graphics();
      fg.fillStyle(0x0f766e, 1);
      fg.lineStyle(3.5, 0x2b2336, 1);
      fg.fillRoundedRect(-7, -58, 14, 60, 5);
      fg.strokeRoundedRect(-7, -58, 14, 60, 5);
      fg.fillRoundedRect(-18, -6, 36, 12, 5);
      fg.strokeRoundedRect(-18, -6, 36, 12, 5);
      const halo = this.add.circle(0, -68, 24, 0xfacc15, 0.32);
      const orb = this.add.circle(0, -68, 13, 0xfacc15, 1).setStrokeStyle(3.5, 0x2b2336);
      flare.add([fg, halo, orb]);
      flare.setSize(58, 96);
      flare.setInteractive({ useHandCursor: true });
      flare.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        cIdx = (cIdx + 1) % msgs.length;
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: [orb, halo], scale: 1.42, duration: 150, yoyo: true });
        this.showFloatingToast(leftX, leftY - 98, msgs[cIdx], '#FEF08A', '#0F766E');
        this.spawnSparkles(leftX, leftY - 68, '#14B8A6', 14);
        this.spawnSparkles(leftX, leftY - 68, '#FACC15', 10);
      });
    } else if (d.id === 6 || d.id === 5) {
      // Ticking Circadian Sun/Moon Dial (spins between Dawn, Noon, Sunset & Midnight Melatonin!)
      const phases = [
        '🌅 07:00 Dawn • Cortisol Wake-Up!',
        '☀️ 12:00 Noon • Peak Focus!',
        '🌇 19:00 Sunset • Blue Light Down!',
        '🌙 22:00 Night • Melatonin Sleep Wash!',
      ];
      let pIdx = 0;
      const dialRoot = this.add.container(leftX, leftY).setDepth(12);
      const stand = this.add.graphics();
      stand.fillStyle(0x1e3a8a, 1);
      stand.lineStyle(3.5, 0x2b2336, 1);
      stand.fillRoundedRect(-16, -8, 32, 12, 5);
      stand.strokeRoundedRect(-16, -8, 32, 12, 5);
      stand.fillRoundedRect(-5, -42, 10, 36, 4);
      stand.strokeRoundedRect(-5, -42, 10, 36, 4);
      const wheel = this.add.container(0, -56);
      const wg = this.add.graphics();
      wg.fillStyle(0x1e1b4b, 1);
      wg.lineStyle(3.5, 0x2b2336, 1);
      wg.fillCircle(0, 0, 22);
      wg.strokeCircle(0, 0, 22);
      wg.fillStyle(0xfacc15, 1);
      wg.fillCircle(0, -10, 7);
      wg.fillStyle(0x38bdf8, 1);
      wg.fillCircle(0, 10, 6);
      wheel.add(wg);
      dialRoot.add([stand, wheel]);
      dialRoot.setSize(62, 92);
      dialRoot.setInteractive({ useHandCursor: true });
      dialRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        pIdx = (pIdx + 1) % phases.length;
        this.audio.playPendulumChime();
        this.tweens.add({ targets: wheel, angle: wheel.angle + 90, duration: 280, ease: 'Back.easeOut' });
        this.showFloatingToast(leftX, leftY - 94, phases[pIdx], '#FEF08A', '#312E81');
        this.spawnSparkles(leftX, leftY - 56, '#FACC15', 10);
      });
    } else if (d.id === 7) {
      // Pulsing Heart-Valve Drum (Lub-Dub rhythmic beat + pulse ring!)
      const drum = this.add.container(leftX, leftY).setDepth(12);
      const dg = this.add.graphics();
      dg.fillStyle(0xe11d48, 1);
      dg.lineStyle(3.5, 0x2b2336, 1);
      dg.fillRoundedRect(-22, -46, 44, 46, 14);
      dg.strokeRoundedRect(-22, -46, 44, 46, 14);
      dg.fillStyle(0x3b82f6, 1);
      dg.fillRoundedRect(-22, -46, 20, 46, 10);
      dg.strokeRoundedRect(-22, -46, 20, 46, 10);
      const valveRing = this.add.circle(0, -24, 10, 0xfef08a, 0.92).setStrokeStyle(3, 0x2b2336);
      drum.add([dg, valveRing]);
      drum.setSize(64, 68);
      drum.setInteractive({ useHandCursor: true });
      drum.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playPop(true);
        this.tweens.add({ targets: drum, scaleX: 1.24, scaleY: 0.84, duration: 110, yoyo: true, repeat: 1 });
        this.showFloatingToast(leftX, leftY - 76, '🫀 LUB-DUB! 72 BPM Dual-Loop!', '#FFFFFF', '#BE123C');
        this.spawnSparkles(leftX, leftY - 26, '#F43F5E', 12);
      });
    } else {
      // Friendly Smiling Cellular Mascot (Gut Microbe / CRISPR Stem / Defense Sentinel)
      const mascotColor = d.id === 3 ? 0x10b981 : d.id === 4 ? 0xec4899 : 0x06b6d4;
      const toastMsg =
        d.id === 3
          ? '🦠 Friendly Gut Microbe Happy!'
          : d.id === 4
            ? '🧬 Stem Cell Ready to Specialize!'
            : '🛡️ Acid-Mantle Barrier Strong!';
      const mascot = this.add.container(leftX, leftY - 12).setDepth(12);
      const mg = this.add.graphics();
      mg.fillStyle(mascotColor, 1);
      mg.lineStyle(3.5, 0x2b2336, 1);
      mg.fillCircle(0, -18, 22);
      mg.strokeCircle(0, -18, 22);
      mg.fillStyle(0x2b2336, 1);
      mg.fillCircle(-7, -21, 3);
      mg.fillCircle(7, -21, 3);
      mg.lineStyle(3, 0x2b2336, 1);
      mg.beginPath();
      mg.arc(0, -16, 7, 0.15, Math.PI - 0.15);
      mg.strokePath();
      mascot.add(mg);
      mascot.setSize(62, 62);
      mascot.setInteractive({ useHandCursor: true });
      mascot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playBubble(4);
        this.tweens.add({ targets: mascot, y: leftY - 36, scaleX: 1.18, scaleY: 0.86, duration: 150, yoyo: true });
        this.showFloatingToast(leftX, leftY - 76, toastMsg, '#FFFFFF', d.accentColor);
        this.spawnSparkles(leftX, leftY - 30, d.accentColor, 10);
      });
    }

    // 2. Right roadside interactive toy: Cytokine Sparkle Beacon or Grand Defense 750 Plinth
    if (d.id === 8) {
      const plinth = this.add.container(rightX, rightY).setDepth(12);
      const pg = this.add.graphics();
      pg.fillStyle(0x0f172a, 1);
      pg.lineStyle(3.5, 0x14b8a6, 1);
      pg.fillRoundedRect(-22, -48, 44, 48, 8);
      pg.strokeRoundedRect(-22, -48, 44, 48, 8);
      const badge = this.add
        .text(0, -24, '750', { fontFamily: '"LilitaOne", sans-serif', fontSize: '18px', color: '#FACC15' })
        .setOrigin(0.5);
      plinth.add([pg, badge]);
      plinth.setSize(64, 72);
      plinth.setInteractive({ useHandCursor: true });
      plinth.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playFirework();
        this.tweens.add({ targets: plinth, scale: 1.24, duration: 150, yoyo: true });
        this.spawnFireworkBurst(rightX, rightY - 140);
        this.showFloatingToast(rightX, rightY - 96, '🛡️ Grand Immune Defense Citadel!', '#FEF08A', '#0F766E');
      });
    } else {
      // Tappable Cytokine Flare / Antibody Sparkle Post on every district's far corner
      const post = this.add.container(rightX, rightY).setDepth(12);
      const pg = this.add.graphics();
      pg.fillStyle(0x1e293b, 1);
      pg.lineStyle(3.5, 0x2b2336, 1);
      pg.fillRoundedRect(-5, -60, 10, 62, 4);
      pg.strokeRoundedRect(-5, -60, 10, 62, 4);
      pg.fillRoundedRect(-14, -4, 28, 10, 5);
      pg.strokeRoundedRect(-14, -4, 28, 10, 5);
      const flareOrb = this.add.circle(0, -70, 13, 0x2dd4bf, 1).setStrokeStyle(3, 0x2b2336);
      post.add([pg, flareOrb]);
      post.setSize(52, 92);
      post.setInteractive({ useHandCursor: true });
      post.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: flareOrb, scale: 1.4, duration: 150, yoyo: true });
        this.showFloatingToast(rightX, rightY - 96, '✨ Cytokine Sparkle Burst!', '#FEF08A', '#0D9488');
        this.spawnSparkles(rightX, rightY - 70, '#FACC15', 12);
      });
    }
  }

  /** Deep Cosmos, Black Holes & Theory of Everything World (Region 26) clickable environmental toys:
   *  D1: Bubbling red-supergiant Betelgeuse convection dome + spinning 700-Hz lighthouse pulsar beaming twin cyan rays;
   *  D2: Glowing M87* black-hole ring dimmer + quasar twin relativistic plasma jet launcher;
   *  D3: Laniakea golden cosmic-web filament node + warped Einstein-Cross gravitational-lens magnifier arch;
   *  D4: Tappable double-slit electron shooter toggling wave vs. particle patterns + quantum-entangled twin orbs flipping colors in sync;
   *  D5: Translucent South-Pole IceCube Cherenkov-flash ice block + concentric WR 140 Wolf-Rayet dust pinwheel spinner;
   *  D6: Olbers' Paradox night-sky star-density slider + GW170817 rippling gravitational-wave neutron-star chirp pad;
   *  D7: Six-telescope fleet synergy beacon (Hubble/JWST/Chandra/Roman/LISA/Rubin) + Arrow-of-Time low-entropy particle box;
   *  D8: Tappable 61-order-of-magnitude Cosmic Scale wheel (10^-35 m to 10^26 m) + Astrum Deep-Cosmos & ToE Grand Capstone 4-screen console! */
  /** Region 27 (Bronze Age, Classical Empires & Medieval Logistics World) interactive Toca-style environmental toys:
   *  D1: Tappable Kadesh clay peace-treaty tablet (stamps wax seals) + Nile grain & tin-copper balance scale;
   *  D2: Tappable Greek trireme oar-cadence drum + Kings-and-Generals tactical unit-block board;
   *  D3: Roman Corvus hinged boarding bridge + Hannibal Alpine pass signal brazier;
   *  D4: Tappable Roman aqueduct water-gate valve + Ostia Annona grain-fleet harbor crane;
   *  D5: Tappable Red Cliffs southeast-wind weathervane + Silk Road Jade Gate Bactrian camel bell;
   *  D6: Constantinople triple Theodosian wall beacon + Byzantine Greek Fire bronze siphon;
   *  D7: Viking sunstone calcite crystal compass + Tappable Domesday ledger quill;
   *  D8: Krak des Chevaliers concentric castle turret + Hanseatic cog harbor bell! */
  /** Region 29 (Early Modern Empires, Age of Sail & Napoleonic Logistics World) interactive Toca-style environmental toys:
   *  D1: Danube menzil depot calendar dial + Safavid Isfahan turquoise canal sluice-gate;
   *  D2: Tappable star-fort bastion angle protractor + Manila Galleon wind-gyre spinner;
   *  D3: Joseon Geobukseon turtle-ship hull balance fulcrum + Uldolmok 10-knot reversing tidal spinner;
   *  D4: Vauban parallel-trench drafting compass + Peace of Westphalia twin-scroll wax seal;
   *  D5: Qing Grand Canal lock-gate grain barge counter + Ayutthaya Chao Phraya monsoon flood gauge;
   *  D6: Brass Harrison marine chronometer tick-switch + Chesapeake 1781 joint-fleet signal flag;
   *  D7: Minard 1812 temperature-and-logistics flowband dial + Trafalgar double-column wind-gage compass;
   *  D8: Congress of Vienna balance-of-power scale + Chappe semaphore arm-code lever! */
  /** Region 30: Industrial Era Grand Strategy & Modern Systems World clickable environmental toys!
   *  D1: Tappable Nightingale rose-chart dial + clicking Morse telegraph key
   *  D2: Narrow-gauge trench rail switch lever + acoustic sound-ranging oscilloscope
   *  D3: Dowding radar-sweep ping button + spinning Bletchley Enigma Bombe rotor wheel
   *  D4: Liberty Ship modular gantry hoist + Lake Ladoga ice-load thickness gauge
   *  D5: D-Day Stagg Channel barometer dial + Mulberry artificial harbor caisson lock
   *  D6: Berlin Airlift 3-minute landing-slot metronome + Hot-Line dual-sensor radar verifier
   *  D7: Saturn V launch gantry countdown switch + Malacca Strait container-ship flow gate
   *  D8: Globe-projection morph toggle + 5,000-Year Grand Capstone Astrolabe Beacon! */
  private buildIndustrialGrandStrategyDistrictToys(d: RegionDef['districts'][number]): void {
    const leftX = d.startX + 78;
    const leftY = 696;
    const rightX = d.endX - 78;
    const rightY = 696;

    if (d.id === 1) {
      // Left: REQUIRED TOY — Tappable Nightingale Rose-Chart Dial!
      const roseRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const disc = this.add.circle(0, 2, 23, 0xfffbeb).setStrokeStyle(3.5, 0x78350f);
      const wedgeA = this.add.triangle(0, -6, 0, 8, -14, -10, 10, -12, 0x0e7490).setStrokeStyle(2, 0x2b2336);
      const wedgeB = this.add.triangle(4, 6, -4, -4, 15, 2, 6, 15, 0xbe123c).setStrokeStyle(2, 0x2b2336);
      const hub = this.add.circle(0, 2, 5, 0xfacc15).setStrokeStyle(2, 0x2b2336);
      roseRoot.add([disc, wedgeA, wedgeB, hub]);
      roseRoot.setSize(76, 76);
      roseRoot.setInteractive({ useHandCursor: true });
      let monthStep = 0;
      const roseStages = [
        'Jan 1855: Preventable Camp Mortality Peaking',
        'Apr 1855: Sanitary Commission Drains & Ventilation',
        'Aug 1855: Balaclava Supply Railway Delivering Clean Water',
        'Dec 1855: Coxcomb Polar Wedge Cut by 85%!',
      ];
      roseRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        const msg = roseStages[monthStep % roseStages.length];
        monthStep++;
        this.audio.playBeakerClink(1.3);
        this.tweens.add({ targets: [wedgeA, wedgeB], angle: monthStep * 90, duration: 240, ease: 'Back.easeOut' });
        this.showFloatingToast(leftX, leftY - 96, `🌹 Nightingale Rose Chart — ${msg}`, '#FFFBEB', '#78350F');
        this.spawnSparkles(leftX, leftY - 22, '#F59E0B', 14);
      });

      // Right: REQUIRED TOY — Clicking Morse Telegraph Key!
      const morseRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const plinth = this.add.rectangle(0, 12, 46, 16, 0x78350f).setStrokeStyle(3, 0x2b2336);
      const lever = this.add.rectangle(-2, -2, 36, 7, 0xfacc15).setStrokeStyle(2.5, 0x2b2336);
      const knob = this.add.circle(16, -6, 7, 0x1e293b).setStrokeStyle(2.5, 0xfacc15);
      const spark = this.add.circle(-14, 2, 4, 0x38bdf8);
      morseRoot.add([plinth, lever, knob, spark]);
      morseRoot.setSize(76, 76);
      morseRoot.setInteractive({ useHandCursor: true });
      let tapCount = 0;
      const codes = ['· — ·  RAIL CLEAR', '— · —  GAUGE SYNCED', '· · ·  DISPATCH SENT', '— — ·  MEIJI LINE LIVE'];
      morseRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        const code = codes[tapCount % codes.length];
        tapCount++;
        this.audio.playBeakerClink(1.55);
        this.tweens.add({ targets: [lever, knob], y: '+=4', duration: 90, yoyo: true });
        this.tweens.add({ targets: spark, scale: 2.2, alpha: 0.4, duration: 150, yoyo: true });
        this.showFloatingToast(rightX, rightY - 96, `⚡ Morse Telegraph Key Clicked! [${code}]`, '#FEF3C7', '#78350F');
        this.spawnSparkles(rightX, rightY - 22, '#FACC15', 12);
      });
    } else if (d.id === 2) {
      // Left: Narrow-Gauge Decauville Trench Rail Switch Lever
      const switchRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const box = this.add.rectangle(0, 10, 44, 22, 0x475569).setStrokeStyle(3, 0x2b2336);
      const arm = this.add.rectangle(0, -8, 8, 28, 0xfacc15).setStrokeStyle(2.5, 0x2b2336).setAngle(-22);
      const lamp = this.add.circle(0, -22, 6, 0x22c55e).setStrokeStyle(2, 0x2b2336);
      switchRoot.add([box, arm, lamp]);
      switchRoot.setSize(76, 76);
      switchRoot.setInteractive({ useHandCursor: true });
      let trackB = false;
      switchRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        trackB = !trackB;
        this.audio.playBeakerClink(1.15);
        this.tweens.add({ targets: [arm, lamp], angle: trackB ? 22 : -22, duration: 180, ease: 'Back.easeOut' });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          trackB
            ? '🛤️ 60cm Decauville Switch Thrown to Rations & Timber Spur!'
            : '🛤️ Narrow-Gauge Trench Line Cleared for Medical Evacuation Car!',
          '#F1F5F9',
          '#334155'
        );
        this.spawnSparkles(leftX, leftY - 22, '#38BDF8', 12);
      });

      // Right: Bragg Acoustic Sound-Ranging Oscilloscope
      const scopeRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const frame = this.add.rectangle(0, 2, 46, 38, 0x1e293b).setStrokeStyle(3, 0x64748b);
      const wave1 = this.add.rectangle(-8, 2, 10, 18, 0x38bdf8);
      const wave2 = this.add.rectangle(6, 2, 10, 26, 0x34d399);
      scopeRoot.add([frame, wave1, wave2]);
      scopeRoot.setSize(76, 76);
      scopeRoot.setInteractive({ useHandCursor: true });
      scopeRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: [wave1, wave2], scaleY: 1.45, duration: 160, yoyo: true });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          '🎙️ Bragg Hot-Wire Microphone Array Locked! Hyperbolic Sound-Wave Fix Plotted!',
          '#F0FDFA',
          '#0F766E'
        );
        this.spawnSparkles(rightX, rightY - 22, '#34D399', 12);
      });
    } else if (d.id === 3) {
      // Left: REQUIRED TOY — Dowding Radar-Sweep Ping Button!
      const radarRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const screen = this.add.circle(0, 2, 23, 0x064e3b).setStrokeStyle(3.5, 0x34d399);
      const ring = this.add.circle(0, 2, 13, 0x047857, 0.25).setStrokeStyle(2, 0x34d399);
      const sweep = this.add.rectangle(7, -4, 18, 3.5, 0x6ee7b7).setAngle(-35);
      const blip = this.add.circle(10, -8, 3.5, 0xfef08a);
      radarRoot.add([screen, ring, sweep, blip]);
      radarRoot.setSize(76, 76);
      radarRoot.setInteractive({ useHandCursor: true });
      let sweeps = 0;
      radarRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        sweeps++;
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: sweep, angle: -35 + sweeps * 180, duration: 340, ease: 'Cubic.easeOut' });
        this.tweens.add({ targets: blip, scale: 1.9, alpha: 0.3, duration: 200, yoyo: true });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          `📡 Dowding Chain Home Radar Ping #${sweeps}! Uxbridge Filter Room Plotting Bearing!`,
          '#ECFDF5',
          '#065F46'
        );
        this.spawnSparkles(leftX, leftY - 22, '#34D399', 14);
      });

      // Right: Spinning Bletchley Park Enigma Bombe Rotor Wheel
      const bombeRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const drum = this.add.circle(0, 2, 22, 0x78350f).setStrokeStyle(3.5, 0x2b2336);
      const rotor = this.add.circle(0, 2, 14, 0xf59e0b).setStrokeStyle(2.5, 0x064e3b);
      const notch = this.add.rectangle(0, -6, 6, 14, 0x34d399);
      bombeRoot.add([drum, rotor, notch]);
      bombeRoot.setSize(76, 76);
      bombeRoot.setInteractive({ useHandCursor: true });
      let rotorStep = 0;
      bombeRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        rotorStep++;
        this.audio.playBeakerClink(1.4);
        this.tweens.add({ targets: [rotor, notch], angle: rotorStep * 72, duration: 220, ease: 'Back.easeOut' });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          `⚙️ Hut 8 Bombe Rotor Step #${rotorStep}! Contradiction Loop Eliminated 16,900 Settings!`,
          '#FEF3C7',
          '#78350F'
        );
        this.spawnSparkles(rightX, rightY - 22, '#FACC15', 14);
      });
    } else if (d.id === 4) {
      // Left: Liberty Ship Modular Prefab Gantry Hoist
      const craneRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const gantry = this.add.rectangle(0, -14, 48, 8, 0x1e40af).setStrokeStyle(2.5, 0x2b2336);
      const legL = this.add.rectangle(-18, 4, 7, 34, 0x1e3a8a).setStrokeStyle(2, 0x2b2336);
      const legR = this.add.rectangle(18, 4, 7, 34, 0x1e3a8a).setStrokeStyle(2, 0x2b2336);
      const hullBlock = this.add.rectangle(0, 8, 22, 14, 0x60a5fa).setStrokeStyle(2.5, 0x2b2336);
      craneRoot.add([legL, legR, gantry, hullBlock]);
      craneRoot.setSize(76, 76);
      craneRoot.setInteractive({ useHandCursor: true });
      let ships = 0;
      craneRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        ships++;
        this.audio.playBeakerClink(1.2);
        this.tweens.add({ targets: hullBlock, y: -2, duration: 200, yoyo: true, ease: 'Back.easeOut' });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          `🏗️ Liberty Ship Hull Module #${ships} Welded! 10,000-Ton Freighter Launched in 4 Days!`,
          '#EFF6FF',
          '#1E3A8A'
        );
        this.spawnSparkles(leftX, leftY - 22, '#60A5FA', 12);
      });

      // Right: Lake Ladoga Ice-Road Thickness & Axle-Load Gauge
      const iceRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const slab = this.add.rectangle(0, 8, 48, 24, 0xe0f2fe).setStrokeStyle(3, 0x0369a1);
      const meter = this.add.rectangle(0, -8, 18, 14, 0x0284c7).setStrokeStyle(2, 0x2b2336);
      const needle = this.add.circle(0, -8, 4, 0xfacc15);
      iceRoot.add([slab, meter, needle]);
      iceRoot.setSize(76, 76);
      iceRoot.setInteractive({ useHandCursor: true });
      iceRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playBubble();
        this.tweens.add({ targets: slab, scaleX: 1.14, duration: 170, yoyo: true });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          '❄️ Lake Ladoga Ice Core Verified (35 cm)! Road of Life Convoy Spacing Safe!',
          '#F0F9FF',
          '#0C4A6E'
        );
        this.spawnSparkles(rightX, rightY - 22, '#38BDF8', 12);
      });
    } else if (d.id === 5) {
      // Left: D-Day Stagg Synoptic Channel Barometer Dial
      const baroRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const caseCircle = this.add.circle(0, 2, 22, 0xd97706).setStrokeStyle(3.5, 0x2b2336);
      const dial = this.add.circle(0, 2, 16, 0xecfeff).setStrokeStyle(2, 0x0e7490);
      const hand = this.add.rectangle(0, -3, 3.5, 14, 0x0e7490);
      baroRoot.add([caseCircle, dial, hand]);
      baroRoot.setSize(76, 76);
      baroRoot.setInteractive({ useHandCursor: true });
      let forecastIdx = 0;
      const windows = [
        'June 4: Gale Warning — Postpone 24 Hours!',
        'June 6: Brief Pressure Ridge — Narrow Forecast Window Open!',
        'Mulberry Phoenix Caissons & PLUTO Pipeline Towed Across Channel!',
      ];
      baroRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        const msg = windows[forecastIdx % windows.length];
        forecastIdx++;
        this.audio.playBeakerClink(1.35);
        this.tweens.add({ targets: hand, angle: forecastIdx * 65, duration: 220, ease: 'Back.easeOut' });
        this.showFloatingToast(leftX, leftY - 96, `🌦️ Stagg Channel Barometer: ${msg}`, '#ECFEFF', '#155E75');
        this.spawnSparkles(leftX, leftY - 22, '#22D3EE', 12);
      });

      // Right: Mulberry Artificial Harbor Caisson Lock
      const mulbRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const sea = this.add.rectangle(0, 12, 50, 18, 0x0284c7).setStrokeStyle(2.5, 0x2b2336);
      const caisson = this.add.rectangle(0, -2, 34, 18, 0x94a3b8).setStrokeStyle(3, 0x1e293b);
      const pipe = this.add.rectangle(0, -14, 24, 5, 0xfacc15);
      mulbRoot.add([sea, caisson, pipe]);
      mulbRoot.setSize(76, 76);
      mulbRoot.setInteractive({ useHandCursor: true });
      mulbRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playBubble();
        this.tweens.add({ targets: caisson, y: 3, duration: 180, yoyo: true });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          '⚓ Mulberry Artificial Harbor Anchored! Red Ball Express Trucks Rolling Inland!',
          '#CFFAFE',
          '#155E75'
        );
        this.spawnSparkles(rightX, rightY - 22, '#38BDF8', 12);
      });
    } else if (d.id === 6) {
      // Left: REQUIRED TOY — Berlin Airlift 3-Minute Landing-Slot Metronome!
      const metroRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const body = this.add.triangle(0, 4, -20, 20, 0, -24, 20, 20, 0x0d9488).setStrokeStyle(3, 0x2b2336);
      const wand = this.add.rectangle(0, -4, 4, 28, 0xfacc15).setAngle(-20);
      const slotLight = this.add.circle(0, -18, 5, 0x5eead4).setStrokeStyle(2, 0x2b2336);
      metroRoot.add([body, wand, slotLight]);
      metroRoot.setSize(76, 76);
      metroRoot.setInteractive({ useHandCursor: true });
      let slotCount = 0;
      metroRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        slotCount++;
        this.audio.playBeakerClink(1.5);
        this.tweens.add({
          targets: wand,
          angle: slotCount % 2 === 1 ? 22 : -22,
          duration: 180,
          ease: 'Back.easeOut',
        });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          `✈️ Berlin Airlift 3-Minute Slot #${slotCount}! C-47 Touchdown at Tempelhof (4,500+ Tons/Day)!`,
          '#CCFBF1',
          '#115E59'
        );
        this.spawnSparkles(leftX, leftY - 22, '#5EEAD4', 14);
      });

      // Right: Hot-Line Dual-Sensor Early-Warning Verifier
      const hotRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const consoleBox = this.add.rectangle(0, 2, 46, 36, 0x064e3b).setStrokeStyle(3, 0x34d399);
      const sensorA = this.add.circle(-11, 2, 7, 0x22c55e).setStrokeStyle(2, 0xffffff);
      const sensorB = this.add.circle(11, 2, 7, 0x38bdf8).setStrokeStyle(2, 0xffffff);
      hotRoot.add([consoleBox, sensorA, sensorB]);
      hotRoot.setSize(76, 76);
      hotRoot.setInteractive({ useHandCursor: true });
      hotRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: [sensorA, sensorB], scale: 1.35, duration: 150, yoyo: true });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          '📟 Dual-Sensor Cross-Check Complete! Sun-Glint False Echo Safely Filtered!',
          '#ECFDF5',
          '#065F46'
        );
        this.spawnSparkles(rightX, rightY - 22, '#34D399', 12);
      });
    } else if (d.id === 7) {
      // Left: Saturn V Launch Gantry Countdown Switch
      const satRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const pad = this.add.rectangle(0, 18, 46, 10, 0x475569).setStrokeStyle(2.5, 0x2b2336);
      const rocket = this.add.rectangle(0, -2, 14, 34, 0xf8fafc).setStrokeStyle(2.5, 0x0f172a);
      const stripe = this.add.rectangle(0, 4, 14, 7, 0x0f172a);
      const nose = this.add.triangle(0, -24, -7, 6, 0, -8, 7, 6, 0x0284c7).setStrokeStyle(2, 0x0f172a);
      satRoot.add([pad, rocket, stripe, nose]);
      satRoot.setSize(76, 76);
      satRoot.setInteractive({ useHandCursor: true });
      satRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(true);
        this.tweens.add({ targets: [rocket, stripe, nose], y: '-=12', duration: 220, yoyo: true, ease: 'Cubic.easeOut' });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          '🚀 Saturn V PERT Milestones Green! 20,000 Contractors Synchronized for Lunar Orbit!',
          '#E0F2FE',
          '#0369A1'
        );
        this.spawnSparkles(leftX, leftY - 22, '#38BDF8', 14);
      });

      // Right: Malacca Strait Container-Ship & GPS Flow Gate
      const portRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const water = this.add.rectangle(0, 12, 48, 16, 0x0369a1).setStrokeStyle(2.5, 0x2b2336);
      const box1 = this.add.rectangle(-10, -2, 16, 12, 0xef4444).setStrokeStyle(2, 0x2b2336);
      const box2 = this.add.rectangle(10, -2, 16, 12, 0x10b981).setStrokeStyle(2, 0x2b2336);
      const sat = this.add.circle(0, -18, 6, 0x38bdf8).setStrokeStyle(2, 0x0f172a);
      portRoot.add([water, box1, box2, sat]);
      portRoot.setSize(76, 76);
      portRoot.setInteractive({ useHandCursor: true });
      portRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playBubble();
        this.tweens.add({ targets: [box1, box2], y: '-=5', duration: 170, yoyo: true });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          '🌐 Malacca Strait Intermodal Flow & Subsea Fiber Grid Operating at 99.9% Uptime!',
          '#ECFEFF',
          '#0E7490'
        );
        this.spawnSparkles(rightX, rightY - 22, '#06B6D4', 12);
      });
    } else if (d.id === 8) {
      // Left: REQUIRED TOY — Globe-Projection Morph Toggle!
      const projRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const globe = this.add.circle(0, 2, 22, 0x0284c7).setStrokeStyle(3.5, 0x2b2336);
      const gridH = this.add.rectangle(0, 2, 36, 3, 0xfef3c7);
      const gridV = this.add.ellipse(0, 2, 18, 38, 0x38bdf8, 0.2).setStrokeStyle(2, 0xfef3c7);
      projRoot.add([globe, gridH, gridV]);
      projRoot.setSize(76, 76);
      projRoot.setInteractive({ useHandCursor: true });
      let projIdx = 0;
      const projections = [
        { name: 'Mercator Projection (Conformal Bearings, Polar Stretch)', sx: 1.18, sy: 0.92 },
        { name: 'Gall-Peters Equal-Area (True Landmass Proportions)', sx: 0.92, sy: 1.15 },
        { name: 'Robinson Compromise (Balanced Global Atlas View)', sx: 1.1, sy: 0.96 },
        { name: 'Azimuthal Equidistant (Great-Circle Airlift Distances)', sx: 1.0, sy: 1.0 },
      ];
      projRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        const p = projections[projIdx % projections.length];
        projIdx++;
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: [globe, gridH, gridV], scaleX: p.sx, scaleY: p.sy, duration: 240, ease: 'Back.easeOut' });
        this.showFloatingToast(leftX, leftY - 96, `🗺️ Map Projection Morphed: ${p.name}!`, '#F0FDFA', '#0F766E');
        this.spawnSparkles(leftX, leftY - 22, '#38BDF8', 14);
      });

      // Right: 5,000-Year Grand Capstone Astrolabe Beacon (Space 1500 Finale!)
      const capRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const halo = this.add.circle(0, 2, 24, 0xfef3c7).setStrokeStyle(3.5, 0xd97706);
      const inner = this.add.circle(0, 2, 14, 0x0284c7).setStrokeStyle(2.5, 0xfde047);
      const star = this.add.circle(0, 2, 6, 0xfde047);
      capRoot.add([halo, inner, star]);
      capRoot.setSize(76, 76);
      capRoot.setInteractive({ useHandCursor: true });
      capRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(true);
        this.tweens.add({ targets: [halo, inner, star], scale: 1.25, duration: 190, yoyo: true, ease: 'Back.easeOut' });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          '🌟 Space 1500 Grand Finale! All 30 Regions & 1,500 Learning Games Complete!',
          '#FEF3C7',
          '#92400E'
        );
        this.spawnSparkles(rightX, rightY - 22, '#FACC15', 18);
      });
    }
  }

  private buildEarlyModernEmpiresDistrictToys(d: RegionDef['districts'][number]): void {
    const leftX = d.startX + 78;
    const leftY = 696;
    const rightX = d.endX - 78;
    const rightY = 696;

    if (d.id === 1) {
      // Left: Danube Menzil Supply Depot Calendar Dial
      const menzilRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const base = this.add.circle(0, 2, 22, 0xfef3c7).setStrokeStyle(3.5, 0x881337);
      const ring = this.add.circle(0, 2, 14, 0xbe123c, 0.18).setStrokeStyle(2, 0xb45309);
      const hand = this.add.rectangle(0, -4, 4, 18, 0xbe123c);
      const pin = this.add.circle(0, 2, 5, 0xfacc15).setStrokeStyle(2, 0x2b2336);
      menzilRoot.add([base, ring, hand, pin]);
      menzilRoot.setSize(76, 76);
      menzilRoot.setInteractive({ useHandCursor: true });
      let depotIdx = 0;
      const depots = ['Edirne', 'Belgrade', 'Mohács', 'Buda'];
      menzilRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        const depot = depots[depotIdx % depots.length];
        depotIdx++;
        this.audio.playBeakerClink(1.25);
        this.tweens.add({ targets: hand, angle: depotIdx * 90, duration: 240, ease: 'Back.easeOut' });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          `🌉 Danube Menzil Depot #${depotIdx}: ${depot} Grain & Pontoon Train Stocked!`,
          '#FFF1F2',
          '#881337'
        );
        this.spawnSparkles(leftX, leftY - 22, '#FACC15', 12);
      });

      // Right: Safavid Isfahan Turquoise Canal Sluice
      const isfRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const arch = this.add.rectangle(0, 4, 46, 38, 0x0f766e).setStrokeStyle(3, 0x2b2336);
      const canal = this.add.rectangle(0, 12, 36, 14, 0x38bdf8).setStrokeStyle(2, 0x115e59);
      const dome = this.add.circle(0, -14, 14, 0x14b8a6).setStrokeStyle(3, 0x2b2336);
      isfRoot.add([arch, canal, dome]);
      isfRoot.setSize(76, 76);
      isfRoot.setInteractive({ useHandCursor: true });
      isfRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playBubble();
        this.tweens.add({ targets: canal, scaleY: 1.4, duration: 180, yoyo: true });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          '🕌 Isfahan Zayanderud Canals Flowing to Naqsh-e Jahan Square & New Julfa!',
          '#F0FDFA',
          '#0F766E'
        );
        this.spawnSparkles(rightX, rightY - 22, '#14B8A6', 12);
      });
    } else if (d.id === 2) {
      // Left: REQUIRED TOY — Tappable Star-Fort Bastion Angle Protractor!
      const fortRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const starBase = this.add.circle(0, 2, 22, 0xfef3c7).setStrokeStyle(3.5, 0xbe123c);
      const bastion1 = this.add.triangle(0, -8, -14, 12, 0, -16, 14, 12, 0x0e7490).setStrokeStyle(2.5, 0x2b2336);
      const sightline = this.add.rectangle(0, 2, 42, 3.5, 0xdc2626).setAngle(-30);
      const pivot = this.add.circle(0, 2, 5, 0xfacc15).setStrokeStyle(2, 0x2b2336);
      fortRoot.add([starBase, bastion1, sightline, pivot]);
      fortRoot.setSize(76, 76);
      fortRoot.setInteractive({ useHandCursor: true });
      let angleStep = 0;
      const bastionAngles = ['60° Ravelin', '72° Pentagon', '90° Flank Fire', '108° Zero Dead-Zone'];
      fortRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        const label = bastionAngles[angleStep % bastionAngles.length];
        angleStep++;
        this.audio.playBeakerClink(1.3);
        this.tweens.add({ targets: sightline, angle: -30 + angleStep * 45, duration: 240, ease: 'Back.easeOut' });
        this.tweens.add({ targets: bastion1, angle: angleStep * 36, duration: 260, ease: 'Cubic.easeOut' });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          `⭐ Star-Fort Bastion Protractor Set to ${label}! All Moat Dead Zones Eliminated!`,
          '#FFF1F2',
          '#BE123C'
        );
        this.spawnSparkles(leftX, leftY - 22, '#FACC15', 14);
      });

      // Right: REQUIRED TOY — Manila Galleon Wind-Gyre Spinner!
      const gyreRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const ocean = this.add.circle(0, 2, 22, 0x0e7490).setStrokeStyle(3.5, 0x2b2336);
      const arc1 = this.add.rectangle(0, -8, 26, 4, 0xcffafe).setAngle(-15);
      const arc2 = this.add.rectangle(0, 12, 26, 4, 0xfacc15).setAngle(15);
      const miniShip = this.add.triangle(0, 0, -9, 7, 0, -10, 9, 7, 0xfef3c7).setStrokeStyle(2, 0x78350f);
      gyreRoot.add([ocean, arc1, arc2, miniShip]);
      gyreRoot.setSize(76, 76);
      gyreRoot.setInteractive({ useHandCursor: true });
      let gyreSpin = 0;
      gyreRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        gyreSpin++;
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: [arc1, arc2, miniShip], angle: gyreSpin * 180, duration: 360, ease: 'Cubic.easeOut' });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          gyreSpin % 2 === 1
            ? '⛵ Manila Galleon Wind-Gyre! Riding North Pacific Trade Winds West to Manila!'
            : '🌊 Catching the Kuroshio Current East Back to California & Acapulco!',
          '#ECFEFF',
          '#0E7490'
        );
        this.spawnSparkles(rightX, rightY - 22, '#38BDF8', 14);
      });
    } else if (d.id === 3) {
      // Left: Joseon Turtle-Ship (Geobukseon) Hull Balance Fulcrum
      const turtleRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const fulcrum = this.add.triangle(0, 14, -14, 12, 0, -8, 14, 12, 0x7c2d12).setStrokeStyle(2.5, 0x2b2336);
      const hull = this.add.rectangle(0, 0, 50, 12, 0x0f766e).setStrokeStyle(2.5, 0x2b2336);
      const roof = this.add.ellipse(0, -8, 36, 12, 0xc2410c).setStrokeStyle(2, 0x2b2336);
      turtleRoot.add([fulcrum, hull, roof]);
      turtleRoot.setSize(76, 76);
      turtleRoot.setInteractive({ useHandCursor: true });
      let tilt = 1;
      turtleRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        tilt = -tilt;
        this.audio.playBeakerClink(1.1);
        this.tweens.add({ targets: [hull, roof], angle: tilt * 12, duration: 180, yoyo: true });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          '🐢 Geobukseon Armored Roof & Flat-Bottom Panokseon Hull Balanced for Broadside Fire!',
          '#F0FDFA',
          '#0F766E'
        );
        this.spawnSparkles(leftX, leftY - 22, '#14B8A6', 12);
      });

      // Right: Uldolmok 10-Knot Reversing Tidal Current Spinner
      const tideRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const swirl = this.add.circle(0, 2, 21, 0x0f766e).setStrokeStyle(3.5, 0x2b2336);
      const arrow = this.add.rectangle(0, 2, 30, 5, 0xfacc15).setStrokeStyle(1.5, 0x2b2336);
      const eye = this.add.circle(0, 2, 5, 0xcffafe);
      tideRoot.add([swirl, arrow, eye]);
      tideRoot.setSize(76, 76);
      tideRoot.setInteractive({ useHandCursor: true });
      let ebb = false;
      tideRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        ebb = !ebb;
        this.audio.playBubble();
        this.tweens.add({ targets: arrow, angle: ebb ? 180 : 0, duration: 300, ease: 'Back.easeOut' });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          ebb
            ? '🌀 Admiral Yi Myeongnyang Tide REVERSED! 10-Knot Uldolmok Current Sweeping the Strait!'
            : '⚓ Uldolmok Flood Tide Turning — Joseon Fleet Holding the Narrow Chokepoint!',
          '#ECFEFF',
          '#115E59'
        );
        this.spawnSparkles(rightX, rightY - 22, '#38BDF8', 12);
      });
    } else if (d.id === 4) {
      // Left: Vauban Parallel-Trench Drafting Compass
      const vaubRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const board = this.add.rectangle(0, 2, 46, 46, 0x1e40af).setStrokeStyle(3, 0x2b2336);
      const arcA = this.add.rectangle(0, -10, 34, 4, 0xdbeafe);
      const arcB = this.add.rectangle(0, 2, 28, 4, 0xfacc15);
      const arcC = this.add.rectangle(0, 14, 22, 4, 0xdbeafe);
      vaubRoot.add([board, arcA, arcB, arcC]);
      vaubRoot.setSize(76, 76);
      vaubRoot.setInteractive({ useHandCursor: true });
      let parallel = 0;
      vaubRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        parallel = (parallel % 3) + 1;
        this.audio.playBeakerClink(1.2);
        this.tweens.add({ targets: [arcA, arcB, arcC], scaleX: 1.2, duration: 160, yoyo: true });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          `📐 Vauban Parallel Trench #${parallel} Dug! Zigzag Saps Sheltered from Bastion Enfilade!`,
          '#DBEAFE',
          '#1E3A8A'
        );
        this.spawnSparkles(leftX, leftY - 22, '#60A5FA', 12);
      });

      // Right: Peace of Westphalia Twin-Scroll Seal
      const westRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const s1 = this.add.rectangle(-12, 2, 20, 42, 0xfef3c7).setStrokeStyle(2.5, 0x78350f);
      const s2 = this.add.rectangle(12, 2, 20, 42, 0xfef3c7).setStrokeStyle(2.5, 0x78350f);
      const wax = this.add.circle(0, 10, 9, 0xbe123c).setStrokeStyle(2, 0xfacc15);
      westRoot.add([s1, s2, wax]);
      westRoot.setSize(76, 76);
      westRoot.setInteractive({ useHandCursor: true });
      westRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: wax, scale: 1.4, duration: 170, yoyo: true, ease: 'Back.easeOut' });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          '📜 1648 Peace of Westphalia Sealed in Münster & Osnabrück! State Sovereignty Codified!',
          '#FEF3C7',
          '#7C2D12'
        );
        this.spawnSparkles(rightX, rightY - 22, '#FACC15', 12);
      });
    } else if (d.id === 5) {
      // Left: Qing Grand Canal Lock-Gate & Grain Barge Counter
      const canalRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const water = this.add.rectangle(0, 10, 52, 20, 0x0d9488).setStrokeStyle(2.5, 0x2b2336);
      const gate = this.add.rectangle(0, -6, 12, 30, 0xb45309).setStrokeStyle(2.5, 0x2b2336);
      const barge = this.add.rectangle(-14, 8, 22, 10, 0xfacc15).setStrokeStyle(2, 0x78350f);
      canalRoot.add([water, gate, barge]);
      canalRoot.setSize(76, 76);
      canalRoot.setInteractive({ useHandCursor: true });
      let convoys = 0;
      canalRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        convoys++;
        this.audio.playBubble();
        this.tweens.add({ targets: barge, x: convoys % 2 === 1 ? 14 : -14, duration: 280, ease: 'Cubic.easeOut' });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          `🛶 Grand Canal Shandong Lock Cleared! Grain Convoy #${convoys} Heading North to Beijing!`,
          '#FEF3C7',
          '#78350F'
        );
        this.spawnSparkles(leftX, leftY - 22, '#10B981', 12);
      });

      // Right: Ayutthaya Chao Phraya Monsoon Flood Gauge
      const floodRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const post = this.add.rectangle(0, 2, 22, 48, 0xfef3c7).setStrokeStyle(3, 0x065f46);
      const level = this.add.rectangle(0, 14, 16, 18, 0x0d9488);
      floodRoot.add([post, level]);
      floodRoot.setSize(76, 76);
      floodRoot.setInteractive({ useHandCursor: true });
      let monsoon = false;
      floodRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        monsoon = !monsoon;
        this.audio.playBubble();
        this.tweens.add({ targets: level, scaleY: monsoon ? 2.1 : 1.0, y: monsoon ? 4 : 14, duration: 240 });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          monsoon
            ? '🌊 Chao Phraya Autumn Monsoon Peak! Ayutthaya Island Moat Surrounded by Inland Sea!'
            : '☀️ Dry-Season River Level — Irrawaddy & Chao Phraya Trade Barges Moving!',
          '#ECFDF5',
          '#065F46'
        );
        this.spawnSparkles(rightX, rightY - 22, '#0D9488', 12);
      });
    } else if (d.id === 6) {
      // Left: REQUIRED TOY — Brass Harrison Marine Chronometer Tick-Switch!
      const chronoRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const brassCase = this.add.circle(0, 2, 23, 0xd97706).setStrokeStyle(3.5, 0x2b2336);
      const face = this.add.circle(0, 2, 16, 0xfef9c3).setStrokeStyle(2, 0x713f12);
      const secHand = this.add.rectangle(0, -3, 3, 14, 0x1e3a8a);
      const crown = this.add.circle(0, -23, 5, 0xfacc15).setStrokeStyle(2, 0x2b2336);
      chronoRoot.add([brassCase, face, secHand, crown]);
      chronoRoot.setSize(76, 76);
      chronoRoot.setInteractive({ useHandCursor: true });
      let ticks = 0;
      chronoRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        ticks++;
        this.audio.playBeakerClink(1.45);
        this.tweens.add({ targets: secHand, angle: ticks * 30, duration: 150, ease: 'Back.easeOut' });
        const lonDeg = (ticks * 15) % 180;
        this.showFloatingToast(
          leftX,
          leftY - 96,
          `⏱️ Harrison H4 Chronometer Tick! Greenwich Time Locked — Longitude ${lonDeg}° W Verified!`,
          '#FEF9C3',
          '#713F12'
        );
        this.spawnSparkles(leftX, leftY - 22, '#FACC15', 14);
      });

      // Right: Chesapeake 1781 Joint Fleet Signal Flag
      const yorkRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const mast = this.add.rectangle(-12, 2, 6, 48, 0x78350f).setStrokeStyle(2, 0x2b2336);
      const flag = this.add.rectangle(6, -10, 30, 18, 0x1d4ed8).setStrokeStyle(2.5, 0x2b2336);
      const star = this.add.circle(6, -10, 5, 0xfacc15);
      yorkRoot.add([mast, flag, star]);
      yorkRoot.setSize(76, 76);
      yorkRoot.setInteractive({ useHandCursor: true });
      yorkRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: [flag, star], y: -18, duration: 180, yoyo: true });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          '⚓ 1781 Chesapeake Signal Hoisted! Admiral de Grasse & Washington Synchronized at Yorktown!',
          '#EFF6FF',
          '#1E3A8A'
        );
        this.spawnSparkles(rightX, rightY - 22, '#60A5FA', 12);
      });
    } else if (d.id === 7) {
      // Left: Minard 1812 Temperature & Logistics Flowband Dial
      const minardRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const card = this.add.rectangle(0, 2, 52, 42, 0xfef3c7).setStrokeStyle(3, 0x78350f);
      const tanBand = this.add.rectangle(0, -6, 38, 10, 0xd97706).setStrokeStyle(1.5, 0x2b2336);
      const blkBand = this.add.rectangle(0, 6, 34, 6, 0x1e293b);
      const tempBar = this.add.rectangle(0, 15, 36, 4, 0x0284c7);
      minardRoot.add([card, tanBand, blkBand, tempBar]);
      minardRoot.setSize(76, 76);
      minardRoot.setInteractive({ useHandCursor: true });
      let step = 0;
      const temps = ['+18°C Niemen Crossing', '0°C Smolensk Depot', '-15°C Krasnoi Frost', '-30°C Berezina Crossing'];
      minardRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        const tLabel = temps[step % temps.length];
        step++;
        this.audio.playBeakerClink(1.0);
        this.tweens.add({ targets: tanBand, scaleY: Math.max(0.4, 1.15 - (step % 4) * 0.2), duration: 220 });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          `📊 Minard 1812 Chart: ${tLabel} — Distance, Temperature & Supply Attrition Linked!`,
          '#FEF3C7',
          '#451A03'
        );
        this.spawnSparkles(leftX, leftY - 22, '#38BDF8', 12);
      });

      // Right: Trafalgar Double-Column Wind-Gage Compass
      const trafRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const sea = this.add.circle(0, 2, 21, 0x0c4a6e).setStrokeStyle(3.5, 0x2b2336);
      const col1 = this.add.rectangle(-6, 2, 6, 26, 0xfacc15).setAngle(-25);
      const col2 = this.add.rectangle(8, 2, 6, 26, 0x38bdf8).setAngle(-25);
      trafRoot.add([sea, col1, col2]);
      trafRoot.setSize(76, 76);
      trafRoot.setInteractive({ useHandCursor: true });
      let windAngle = -25;
      trafRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        windAngle = windAngle === -25 ? 25 : -25;
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: [col1, col2], angle: windAngle, duration: 260, ease: 'Back.easeOut' });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          '⛵ Trafalgar 1805 Wind-Gage Held! Nelson Double-Column Cutting the Line in Atlantic Swells!',
          '#F0F9FF',
          '#0C4A6E'
        );
        this.spawnSparkles(rightX, rightY - 22, '#FACC15', 12);
      });
    } else if (d.id === 8) {
      // Left: REQUIRED TOY — Congress of Vienna Balance-of-Power Scale!
      const scaleRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const pillar = this.add.rectangle(0, 8, 8, 38, 0x78350f).setStrokeStyle(2.5, 0x2b2336);
      const beam = this.add.rectangle(0, -10, 52, 6, 0xf59e0b).setStrokeStyle(2.5, 0x2b2336);
      const panL = this.add.circle(-18, 4, 10, 0x1e3a8a).setStrokeStyle(2.5, 0xfacc15);
      const panR = this.add.circle(18, 4, 10, 0xbe123c).setStrokeStyle(2.5, 0xfacc15);
      scaleRoot.add([pillar, beam, panL, panR]);
      scaleRoot.setSize(76, 76);
      scaleRoot.setInteractive({ useHandCursor: true });
      let eqState = 0;
      scaleRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        eqState = (eqState + 1) % 3;
        const targetAng = eqState === 0 ? 0 : eqState === 1 ? -14 : 14;
        this.audio.playBeakerClink(1.25);
        this.tweens.add({ targets: beam, angle: targetAng, duration: 240, ease: 'Back.easeOut' });
        this.tweens.add({ targets: panL, y: 4 - targetAng * 0.4, duration: 240 });
        this.tweens.add({ targets: panR, y: 4 + targetAng * 0.4, duration: 240 });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          eqState === 0
            ? '⚖️ Congress of Vienna 1815 Equilibrium Achieved! Concert of Europe Balanced!'
            : '📜 Negotiating Post-Napoleonic Borders on the Vienna Balance-of-Power Scale!',
          '#FFF7ED',
          '#7C2D12'
        );
        this.spawnSparkles(leftX, leftY - 22, '#FACC15', 14);
      });

      // Right: REQUIRED TOY — Chappe Semaphore Arm-Code Lever!
      const chappeRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const tower = this.add.rectangle(0, 12, 18, 30, 0x64748b).setStrokeStyle(2.5, 0x2b2336);
      const mast = this.add.rectangle(0, -10, 6, 26, 0x78350f).setStrokeStyle(2, 0x2b2336);
      const regulator = this.add.rectangle(0, -18, 44, 7, 0x1e293b).setStrokeStyle(2, 0xfacc15);
      const indL = this.add.rectangle(-20, -18, 6, 18, 0xfacc15).setStrokeStyle(2, 0x2b2336);
      const indR = this.add.rectangle(20, -18, 6, 18, 0xfacc15).setStrokeStyle(2, 0x2b2336);
      chappeRoot.add([tower, mast, regulator, indL, indR]);
      chappeRoot.setSize(76, 76);
      chappeRoot.setInteractive({ useHandCursor: true });
      let codeIdx = 0;
      const codes = ['Paris → Lille', 'Paris → Strasbourg', 'Suez Coal Ready', 'All Relays Clear'];
      chappeRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        const msg = codes[codeIdx % codes.length];
        codeIdx++;
        this.audio.playBeakerClink(1.4);
        this.tweens.add({ targets: regulator, angle: (codeIdx % 4) * 45 - 45, duration: 180, ease: 'Back.easeOut' });
        this.tweens.add({ targets: indL, angle: codeIdx * 90, duration: 180 });
        this.tweens.add({ targets: indR, angle: -codeIdx * 90, duration: 180 });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          `🚩 Chappe Semaphore Code #${codeIdx} Sent (${msg})! Optical Relay Transmitted in Minutes!`,
          '#DBEAFE',
          '#1E3A8A'
        );
        this.spawnSparkles(rightX, rightY - 36, '#FACC15', 14);
      });
    }
  }

  private buildGlobalMedievalEmpiresDistrictToys(d: RegionDef['districts'][number]): void {
    const leftX = d.startX + 78;
    const leftY = 696;
    const rightX = d.endX - 78;
    const rightY = 696;

    if (d.id === 1) {
      // Left: REQUIRED TOY — Tappable Yam Relay Bell that sends a mini-rider across three posts!
      const yamRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const post1 = this.add.rectangle(-20, 8, 6, 30, 0x78350f).setStrokeStyle(2, 0x2b2336);
      const post2 = this.add.rectangle(0, 8, 6, 30, 0x78350f).setStrokeStyle(2, 0x2b2336);
      const post3 = this.add.rectangle(20, 8, 6, 30, 0x78350f).setStrokeStyle(2, 0x2b2336);
      const crossbar = this.add.rectangle(0, -10, 48, 6, 0x92400e).setStrokeStyle(2, 0x2b2336);
      const bell = this.add.circle(0, -1, 10, 0xfacc15).setStrokeStyle(2.5, 0x2b2336);
      const miniRider = this.add.circle(-20, 16, 6, 0x4d7c0f).setStrokeStyle(2, 0x2b2336);
      yamRoot.add([post1, post2, post3, crossbar, bell, miniRider]);
      yamRoot.setSize(76, 76);
      yamRoot.setInteractive({ useHandCursor: true });
      let relayPost = 0;
      yamRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        relayPost = (relayPost + 1) % 3;
        const targetX = relayPost === 0 ? -20 : relayPost === 1 ? 0 : 20;
        this.audio.playBeakerClink(1.3);
        this.tweens.add({ targets: bell, angle: 22, duration: 90, yoyo: true, repeat: 2 });
        this.tweens.add({ targets: miniRider, x: targetX, duration: 240, ease: 'Cubic.easeOut' });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          `🔔 Yam Relay Bell! Courier waving golden paiza galloped to Örtöö Post #${relayPost + 1}!`,
          '#FEF3C7',
          '#78350F'
        );
        this.spawnSparkles(leftX, leftY - 22, '#FACC15', 12);
      });

      // Right: REQUIRED TOY — Counterweight Trebuchet Flick-Pad (Huihui Pao)!
      const trebRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const frame = this.add.triangle(0, 10, -22, 16, 0, -18, 22, 16, 0x7c2d12).setStrokeStyle(3, 0x2b2336);
      const arm = this.add.rectangle(0, -10, 50, 6, 0xd97706).setAngle(-26).setStrokeStyle(2, 0x2b2336);
      const weight = this.add.rectangle(-18, -2, 14, 14, 0x475569).setStrokeStyle(2, 0x2b2336);
      const stone = this.add.circle(20, -18, 6, 0xfef3c7).setStrokeStyle(2, 0x2b2336);
      trebRoot.add([frame, arm, weight, stone]);
      trebRoot.setSize(76, 76);
      trebRoot.setInteractive({ useHandCursor: true });
      trebRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playBubble();
        this.tweens.add({ targets: arm, angle: 34, duration: 160, yoyo: true, ease: 'Back.easeOut' });
        this.tweens.add({ targets: stone, y: -48, x: 34, duration: 220, yoyo: true, ease: 'Quad.easeOut' });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          '🪨 Huihui Pao Counterweight Trebuchet Fired! Parabolic Siege Arc Calibrated!',
          '#FFF7ED',
          '#7C2D12'
        );
        this.spawnSparkles(rightX, rightY - 36, '#EA580C', 12);
      });
    } else if (d.id === 2) {
      // Left: REQUIRED TOY — Angkor Sluice-Gate Wheel!
      const sluiceRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const wall = this.add.rectangle(0, 6, 48, 36, 0xd97706).setStrokeStyle(3, 0x2b2336);
      const water = this.add.rectangle(0, -10, 44, 10, 0x0f766e, 0.9).setStrokeStyle(2, 0x115e59);
      const wheel = this.add.circle(0, 10, 13, 0x14b8a6).setStrokeStyle(3, 0x2b2336);
      const spoke1 = this.add.rectangle(0, 10, 22, 4, 0xfef3c7);
      const spoke2 = this.add.rectangle(0, 10, 4, 22, 0xfef3c7);
      sluiceRoot.add([wall, water, wheel, spoke1, spoke2]);
      sluiceRoot.setSize(76, 76);
      sluiceRoot.setInteractive({ useHandCursor: true });
      let spins = 0;
      sluiceRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        spins++;
        this.audio.playBubble();
        this.tweens.add({ targets: [wheel, spoke1, spoke2], angle: spins * 180, duration: 300, ease: 'Cubic.easeOut' });
        this.tweens.add({ targets: water, scaleY: 1.5, duration: 180, yoyo: true });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          spins % 2 === 1
            ? '🪷 Angkor Baray Sluice-Gate OPEN! Monsoon Reservoir Feeding Rice-Paddy Canals!'
            : '💧 Spillway Balanced — Protecting Angkor Through Dry & Monsoon Seasons!',
          '#CCFBF1',
          '#0F766E'
        );
        this.spawnSparkles(leftX, leftY - 26, '#14B8A6', 12);
      });

      // Right: House of Wisdom Brass Astrolabe
      const astroRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const ring = this.add.circle(0, 2, 18, 0xf59e0b).setStrokeStyle(3.5, 0x2b2336);
      const inner = this.add.circle(0, 2, 11, 0x0f766e).setStrokeStyle(2, 0xfef3c7);
      const rule = this.add.rectangle(0, 2, 34, 4, 0xfef3c7).setAngle(-30);
      astroRoot.add([ring, inner, rule]);
      astroRoot.setSize(76, 76);
      astroRoot.setInteractive({ useHandCursor: true });
      let turns = 0;
      astroRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        turns++;
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: rule, angle: -30 + turns * 60, duration: 240, ease: 'Back.easeOut' });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          '🕌 Baghdad House of Wisdom Astrolabe Aligned — Charting Indian Ocean Monsoon Winds!',
          '#F0FDFA',
          '#115E59'
        );
        this.spawnSparkles(rightX, rightY - 22, '#F59E0B', 10);
      });
    } else if (d.id === 3) {
      // Left: Hakata Bay Typhoon Barometer Dial
      const baroRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const dial = this.add.circle(0, 2, 20, 0xeef2ff).setStrokeStyle(3.5, 0x3730a3);
      const needle = this.add.rectangle(0, 2, 26, 4, 0xdc2626).setAngle(-45);
      const pin = this.add.circle(0, 2, 5, 0x3730a3);
      baroRoot.add([dial, needle, pin]);
      baroRoot.setSize(76, 76);
      baroRoot.setInteractive({ useHandCursor: true });
      let storm = false;
      baroRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        storm = !storm;
        this.audio.playBeakerClink(1.1);
        this.tweens.add({ targets: needle, angle: storm ? 48 : -45, duration: 260, ease: 'Back.easeOut' });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          storm
            ? '🌀 1281 Kyushu Barometer Falling! Typhoon Drift Alert Along Hakata Bay!'
            : '🏯 Genko Borui Stone Wall Garrisoned — Fair Skies Over Hakata Bay!',
          '#E0E7FF',
          '#3730A3'
        );
        this.spawnSparkles(leftX, leftY - 22, '#38BDF8', 12);
      });

      // Right: Goryeo Movable-Type Printing Block
      const pressRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const block = this.add.rectangle(0, 2, 42, 48, 0x0d9488).setStrokeStyle(3, 0x2b2336);
      const sheet = this.add.rectangle(0, 2, 28, 34, 0xfef3c7).setStrokeStyle(2, 0x115e59);
      pressRoot.add([block, sheet]);
      pressRoot.setSize(76, 76);
      pressRoot.setInteractive({ useHandCursor: true });
      pressRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: pressRoot, scaleY: 0.84, duration: 120, yoyo: true });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          '📚 Goryeo Movable-Type Archive Printed! Tripitaka Koreana Preserved on Ganghwa Island!',
          '#F0FDFA',
          '#115E59'
        );
        this.spawnSparkles(rightX, rightY - 22, '#14B8A6', 10);
      });
    } else if (d.id === 4) {
      // Left: Hussite Wagenburg Chained Wagon Fort
      const wagRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const w1 = this.add.rectangle(-14, 0, 22, 16, 0xb45309).setStrokeStyle(2.5, 0x2b2336);
      const w2 = this.add.rectangle(14, 0, 22, 16, 0xb45309).setStrokeStyle(2.5, 0x2b2336);
      const chain = this.add.rectangle(0, 0, 14, 4, 0x94a3b8);
      wagRoot.add([w1, w2, chain]);
      wagRoot.setSize(76, 76);
      wagRoot.setInteractive({ useHandCursor: true });
      let locked = false;
      wagRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        locked = !locked;
        this.audio.playBeakerClink(0.95);
        this.tweens.add({ targets: w1, x: locked ? -11 : -16, duration: 180 });
        this.tweens.add({ targets: w2, x: locked ? 11 : 16, duration: 180 });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          locked
            ? '🛞 Hussite Wagenburg CHAINED! Mobile Hilltop Wagon Fort Interlocked!'
            : '🛡️ Wagons Rolling Forward Across the Bohemian Ridge!',
          '#FEF3C7',
          '#78350F'
        );
        this.spawnSparkles(leftX, leftY - 22, '#F59E0B', 10);
      });

      // Right: Bureau Brothers Cast-Iron Bombard
      const bombRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const carriage = this.add.rectangle(0, 12, 46, 12, 0x78350f).setStrokeStyle(2.5, 0x2b2336);
      const barrel = this.add.rectangle(0, -2, 42, 14, 0x334155).setAngle(-12).setStrokeStyle(2.5, 0x2b2336);
      bombRoot.add([carriage, barrel]);
      bombRoot.setSize(76, 76);
      bombRoot.setInteractive({ useHandCursor: true });
      bombRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playBubble();
        this.tweens.add({ targets: barrel, x: -6, duration: 100, yoyo: true });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          '💣 Bureau Brothers Bombard Test! Corned Gunpowder & Standardized Siege Train!',
          '#FEE2E2',
          '#991B1B'
        );
        this.spawnSparkles(rightX + 18, rightY - 28, '#EA580C', 12);
      });
    } else if (d.id === 5) {
      // Left: REQUIRED TOY — Great Wall / Joseon Signal-Fire Beacon Igniter!
      const beaconRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const tower = this.add.rectangle(0, 10, 38, 34, 0x64748b).setStrokeStyle(3, 0x2b2336);
      const brazier = this.add.rectangle(0, -8, 28, 8, 0x7c2d12).setStrokeStyle(2, 0x2b2336);
      const fire = this.add.circle(0, -20, 11, 0xea580c, 0.55).setStrokeStyle(2, 0xfacc15);
      beaconRoot.add([tower, brazier, fire]);
      beaconRoot.setSize(76, 76);
      beaconRoot.setInteractive({ useHandCursor: true });
      let lit = 0;
      beaconRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        lit = (lit % 5) + 1;
        this.audio.playStickerChime(false);
        fire.setFillStyle(lit % 2 === 1 ? 0xf97316 : 0xdc2626, 1);
        this.tweens.add({ targets: fire, scale: 1.45, duration: 180, yoyo: true });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          `🔥 Great Wall & Joseon Bongsu Beacon #${lit} Lit! Smoke & Fire Signal Relayed Across the Ridge!`,
          '#FFF7ED',
          '#9A3412'
        );
        this.spawnSparkles(leftX, leftY - 42, '#FACC15', 14);
      });

      // Right: Zheng He Ming Treasure Compass
      const compRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const box = this.add.rectangle(0, 2, 42, 42, 0xdc2626).setStrokeStyle(3, 0x2b2336);
      const bowl = this.add.circle(0, 2, 14, 0xfef3c7).setStrokeStyle(2, 0x78350f);
      const pointer = this.add.rectangle(0, 2, 4, 22, 0x1d4ed8);
      compRoot.add([box, bowl, pointer]);
      compRoot.setSize(76, 76);
      compRoot.setInteractive({ useHandCursor: true });
      let portIdx = 0;
      const ports = ['Malacca', 'Calicut', 'Hormuz', 'Kilwa'];
      compRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        const dest = ports[portIdx % ports.length];
        portIdx++;
        this.audio.playBeakerClink(1.25);
        this.tweens.add({ targets: pointer, angle: portIdx * 90, duration: 280, ease: 'Cubic.easeOut' });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          `⛵ Zheng He Treasure Fleet Bearing Locked for ${dest} on the Monsoon Winds!`,
          '#DBEAFE',
          '#1E3A8A'
        );
        this.spawnSparkles(rightX, rightY - 22, '#FACC15', 10);
      });
    } else if (d.id === 6) {
      // Left: Mali Trans-Saharan Gold & Salt Scale
      const maliRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const post = this.add.rectangle(0, 8, 8, 40, 0x78350f).setStrokeStyle(2.5, 0x2b2336);
      const beam = this.add.rectangle(0, -10, 50, 6, 0xd97706).setStrokeStyle(2.5, 0x2b2336);
      const goldPan = this.add.circle(-18, 2, 10, 0xfacc15).setStrokeStyle(2.5, 0x2b2336);
      const saltPan = this.add.circle(18, 2, 10, 0xf8fafc).setStrokeStyle(2.5, 0x2b2336);
      maliRoot.add([post, beam, goldPan, saltPan]);
      maliRoot.setSize(76, 76);
      maliRoot.setInteractive({ useHandCursor: true });
      let balanced = false;
      maliRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        balanced = !balanced;
        this.audio.playBeakerClink(1.2);
        this.tweens.add({ targets: beam, angle: balanced ? -12 : 12, duration: 220, yoyo: true });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          balanced
            ? '🪙 Taghaza Rock Salt & Bambuk Gold Dust Balanced on the Timbuktu Caravan Scale!'
            : '📖 Sankore Library Manuscripts Arriving Along the Niger River Bend!',
          '#FEF3C7',
          '#92400E'
        );
        this.spawnSparkles(leftX, leftY - 22, '#FACC15', 12);
      });

      // Right: Great Zimbabwe Dry-Stone Arch
      const zimRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const b1 = this.add.rectangle(0, 14, 48, 12, 0x78716c).setStrokeStyle(2.5, 0x2b2336);
      const b2 = this.add.rectangle(0, 2, 42, 12, 0xa8a29e).setStrokeStyle(2.5, 0x2b2336);
      const b3 = this.add.rectangle(0, -10, 34, 12, 0xd6d3d1).setStrokeStyle(2.5, 0x2b2336);
      zimRoot.add([b1, b2, b3]);
      zimRoot.setSize(76, 76);
      zimRoot.setInteractive({ useHandCursor: true });
      zimRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playBeakerClink(1.0);
        this.tweens.add({ targets: b3, y: -16, duration: 140, yoyo: true });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          '🧱 Great Zimbabwe Mortarless Granite Courses Locked — Battered Wall Statics Holding Strong!',
          '#F5F5F4',
          '#44403C'
        );
        this.spawnSparkles(rightX, rightY - 22, '#D97706', 10);
      });
    } else if (d.id === 7) {
      // Left: Inca Chasqui Quipu Relay Post
      const quipuRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const bar = this.add.rectangle(0, -12, 46, 8, 0xc2410c).setStrokeStyle(2.5, 0x2b2336);
      const c1 = this.add.rectangle(-14, 6, 4, 28, 0x78350f);
      const c2 = this.add.rectangle(0, 8, 4, 32, 0x78350f);
      const c3 = this.add.rectangle(14, 4, 4, 24, 0x78350f);
      const k1 = this.add.circle(-14, 8, 5, 0xdc2626).setStrokeStyle(1.5, 0x2b2336);
      const k2 = this.add.circle(0, 14, 5, 0x0d9488).setStrokeStyle(1.5, 0x2b2336);
      const k3 = this.add.circle(14, 4, 5, 0xfacc15).setStrokeStyle(1.5, 0x2b2336);
      quipuRoot.add([bar, c1, c2, c3, k1, k2, k3]);
      quipuRoot.setSize(76, 76);
      quipuRoot.setInteractive({ useHandCursor: true });
      quipuRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: [k1, k2, k3], scale: 1.35, duration: 150, yoyo: true });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          '🦙 Inca Khipu Knots Tallied! Chasqui Runner Sprinting Along the 40,000-km Qhapaq Ñan!',
          '#FFEDD5',
          '#9A3412'
        );
        this.spawnSparkles(leftX, leftY - 22, '#FACC15', 12);
      });

      // Right: Tenochtitlan Chinampa Floating Garden
      const chinRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const canal = this.add.rectangle(0, 12, 52, 16, 0x0d9488).setStrokeStyle(2.5, 0x2b2336);
      const plot = this.add.rectangle(0, 2, 38, 14, 0x15803d).setStrokeStyle(2.5, 0x2b2336);
      const bloom = this.add.circle(0, -10, 8, 0xfacc15).setStrokeStyle(2, 0x2b2336);
      chinRoot.add([canal, plot, bloom]);
      chinRoot.setSize(76, 76);
      chinRoot.setInteractive({ useHandCursor: true });
      chinRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playBubble();
        this.tweens.add({ targets: bloom, scale: 1.4, duration: 180, yoyo: true });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          '🌿 Tenochtitlan Chinampa Harvest! Floating Lake Texcoco Gardens Irrigated Year-Round!',
          '#F0FDFA',
          '#0F766E'
        );
        this.spawnSparkles(rightX, rightY - 24, '#10B981', 10);
      });
    } else if (d.id === 8) {
      // Left: REQUIRED TOY — Magna Carta Wax-Seal Stamper!
      const cartaRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const parchment = this.add.rectangle(0, 0, 44, 54, 0xfef3c7).setStrokeStyle(3.5, 0x78350f);
      const l1 = this.add.rectangle(0, -14, 28, 4, 0x9a3412);
      const l2 = this.add.rectangle(0, -4, 28, 4, 0x9a3412);
      const l3 = this.add.rectangle(-4, 6, 20, 4, 0x9a3412);
      const seal = this.add.circle(12, 16, 10, 0xdc2626, 0.45).setStrokeStyle(2.5, 0x7f1d1d);
      cartaRoot.add([parchment, l1, l2, l3, seal]);
      cartaRoot.setSize(76, 76);
      cartaRoot.setInteractive({ useHandCursor: true });
      let sealNum = 0;
      cartaRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        sealNum++;
        this.audio.playBeakerClink(1.1);
        seal.setFillStyle(sealNum % 2 === 1 ? 0xdc2626 : 0xb45309, 1);
        this.tweens.add({ targets: seal, scale: 1.38, duration: 160, yoyo: true, ease: 'Back.easeOut' });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          `📜 Magna Carta Wax-Seal Stamped (#${sealNum})! Runnymede 1215 Due-Process Charter Verified!`,
          '#FEF3C7',
          '#7C2D12'
        );
        this.spawnSparkles(leftX, leftY - 22, '#DC2626', 14);
      });

      // Right: Venetian Arsenal Modular Galley Gate
      const venRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const canal = this.add.rectangle(0, 14, 52, 14, 0x0c4a6e).setStrokeStyle(2.5, 0x2b2336);
      const hull = this.add.rectangle(-6, 4, 34, 12, 0x9a3412).setStrokeStyle(2.5, 0x2b2336);
      const sail = this.add.triangle(-6, -10, -10, 8, 0, -14, 12, 8, 0xb91c1c).setStrokeStyle(2, 0x2b2336);
      venRoot.add([canal, hull, sail]);
      venRoot.setSize(76, 76);
      venRoot.setInteractive({ useHandCursor: true });
      let galleys = 0;
      venRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        galleys++;
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: [hull, sail], x: 10, duration: 220, yoyo: true, ease: 'Cubic.easeOut' });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          `🚣 Venetian Arsenal Galley #${galleys} Launched! Standardized Assembly Line Ready in One Day!`,
          '#FFF7ED',
          '#9A3412'
        );
        this.spawnSparkles(rightX, rightY - 22, '#FACC15', 12);
      });
    }
  }

  private buildBronzeAgeMedievalDistrictToys(d: RegionDef['districts'][number]): void {
    const leftX = d.startX + 78;
    const leftY = 696;
    const rightX = d.endX - 78;
    const rightY = 696;

    if (d.id === 1) {
      // Left: REQUIRED TOY — Tappable Kadesh Clay Peace-Treaty Tablet that stamps wax seals!
      const kadeshRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const tablet = this.add.rectangle(0, 0, 44, 54, 0xd97706).setStrokeStyle(3.5, 0x2b2336);
      const line1 = this.add.rectangle(0, -14, 28, 4, 0x78350f);
      const line2 = this.add.rectangle(0, -4, 28, 4, 0x78350f);
      const line3 = this.add.rectangle(-4, 6, 20, 4, 0x78350f);
      const waxSeal = this.add.circle(12, 16, 9, 0xb91c1c, 0.35).setStrokeStyle(2.5, 0x7f1d1d);
      kadeshRoot.add([tablet, line1, line2, line3, waxSeal]);
      kadeshRoot.setSize(76, 76);
      kadeshRoot.setInteractive({ useHandCursor: true });
      let sealCount = 0;
      kadeshRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        sealCount++;
        this.audio.playBeakerClink(1.1);
        waxSeal.setFillStyle(sealCount % 2 === 1 ? 0xdc2626 : 0xb45309, 1);
        this.tweens.add({ targets: waxSeal, scale: 1.32, duration: 150, yoyo: true, ease: 'Back.easeOut' });
        this.tweens.add({ targets: kadeshRoot, angle: -5, duration: 110, yoyo: true });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          `📜 Kadesh Peace Treaty Sealed (#${sealCount})! Royal Egyptian & Hittite Wax Seals Stamped!`,
          '#FEF3C7',
          '#78350F'
        );
        this.spawnSparkles(leftX, leftY - 22, '#DC2626', 12);
      });

      // Right: Bronze-Age Tin & Copper Trade Ingot Scale
      const scaleRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const post = this.add.rectangle(0, 8, 8, 42, 0x78350f).setStrokeStyle(2.5, 0x2b2336);
      const beam = this.add.rectangle(0, -10, 52, 6, 0xd97706).setStrokeStyle(2.5, 0x2b2336);
      const copperPan = this.add.circle(-20, 2, 10, 0xc26d2d).setStrokeStyle(2.5, 0x2b2336);
      const tinPan = this.add.circle(20, 2, 10, 0x94a3b8).setStrokeStyle(2.5, 0x2b2336);
      scaleRoot.add([post, beam, copperPan, tinPan]);
      scaleRoot.setSize(76, 76);
      scaleRoot.setInteractive({ useHandCursor: true });
      let tipped = false;
      scaleRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        tipped = !tipped;
        this.audio.playBeakerClink(1.3);
        this.tweens.add({ targets: beam, angle: tipped ? -14 : 14, duration: 220, yoyo: true });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          tipped
            ? '🏺 Cyprus Copper + Afghanistan Tin Balanced — 90% Copper, 10% Tin Forges Bronze!'
            : '🌾 Nile Grain Barges & Achaemenid Darics Flowing Along the Royal Road!',
          '#FEF3C7',
          '#92400E'
        );
        this.spawnSparkles(rightX, rightY - 22, '#F59E0B', 10);
      });
    } else if (d.id === 2) {
      // Left: REQUIRED TOY — Greek Trireme Oar-Cadence Drum!
      const drumRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const drumBody = this.add.ellipse(0, 6, 46, 32, 0x1d4ed8).setStrokeStyle(3.5, 0x2b2336);
      const drumHead = this.add.ellipse(0, -6, 46, 22, 0xfef3c7).setStrokeStyle(3, 0x2b2336);
      const mallet = this.add.rectangle(14, -14, 24, 6, 0x92400e).setAngle(-30).setStrokeStyle(2, 0x2b2336);
      drumRoot.add([drumBody, drumHead, mallet]);
      drumRoot.setSize(76, 76);
      drumRoot.setInteractive({ useHandCursor: true });
      let cadence = 0;
      const cadences = [
        '🥁 Trireme Oar Cadence: CRUISE (22 strokes/min) — Gliding Through the Aegean!',
        '🥁 Trireme Oar Cadence: RAMMING SPEED (36 strokes/min) — Outflanking at Salamis!',
        '🥁 Trireme Oar Cadence: BACKWATER — Pivoting Tightly in the Narrow Strait!',
      ];
      drumRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        const msg = cadences[cadence % cadences.length];
        cadence++;
        this.audio.playBubble();
        this.tweens.add({ targets: drumRoot, scaleX: 1.15, scaleY: 0.88, duration: 120, yoyo: true });
        this.tweens.add({ targets: mallet, angle: -5, duration: 90, yoyo: true });
        this.showFloatingToast(leftX, leftY - 96, msg, '#DBEAFE', '#1E3A8A');
        this.spawnSparkles(leftX, leftY - 22, '#3B82F6', 12);
      });

      // Right: Kings-and-Generals Tactical Unit-Block Board (Marathon Pincer / Leuctra Oblique)
      const boardRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const board = this.add.rectangle(0, 0, 52, 42, 0xfef3c7).setStrokeStyle(3, 0x78350f);
      const leftBlock = this.add.rectangle(-14, 4, 14, 12, 0x2563eb).setStrokeStyle(2, 0x2b2336);
      const centerBlock = this.add.rectangle(0, 4, 12, 8, 0x2563eb).setStrokeStyle(2, 0x2b2336);
      const rightBlock = this.add.rectangle(14, 4, 14, 12, 0x2563eb).setStrokeStyle(2, 0x2b2336);
      boardRoot.add([board, leftBlock, centerBlock, rightBlock]);
      boardRoot.setSize(76, 76);
      boardRoot.setInteractive({ useHandCursor: true });
      let oblique = false;
      boardRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        oblique = !oblique;
        this.audio.playBeakerClink(1.25);
        this.tweens.add({ targets: leftBlock, y: oblique ? -6 : -4, scaleY: oblique ? 1.5 : 1.0, duration: 220 });
        this.tweens.add({ targets: rightBlock, y: oblique ? 10 : -4, duration: 220 });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          oblique
            ? '↗️ Epaminondas Oblique Order (371 BCE): 50-Rank Left Hammer Stacked!'
            : '📐 Marathon Double Envelopment (490 BCE): Reinforced Flanks Closing the Pincer!',
          '#EFF6FF',
          '#1E40AF'
        );
        this.spawnSparkles(rightX, rightY - 22, '#F59E0B', 10);
      });
    } else if (d.id === 3) {
      // Left: Roman Corvus Hinged Boarding Bridge Lever
      const corvusRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const hull = this.add.rectangle(0, 14, 52, 16, 0x991b1b).setStrokeStyle(3, 0x2b2336);
      const mast = this.add.rectangle(-10, -6, 6, 34, 0x78350f).setStrokeStyle(2, 0x2b2336);
      const bridge = this.add.rectangle(6, -12, 34, 8, 0xd97706).setAngle(-35).setStrokeStyle(2.5, 0x2b2336);
      corvusRoot.add([hull, mast, bridge]);
      corvusRoot.setSize(76, 76);
      corvusRoot.setInteractive({ useHandCursor: true });
      let dropped = false;
      corvusRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        dropped = !dropped;
        this.audio.playBeakerClink(0.95);
        this.tweens.add({ targets: bridge, angle: dropped ? 8 : -35, y: dropped ? 2 : -12, duration: 200, ease: 'Bounce.easeOut' });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          dropped
            ? '🚢 Corvus Boarding Bridge SLAMMED! Landlubber Rome Turns Sea Battles into Infantry Clashes!'
            : '⚓ Corvus Bridge Raised for Seaworthiness Across Mediterranean Swells!',
          '#FEE2E2',
          '#991B1B'
        );
        this.spawnSparkles(leftX, leftY - 22, '#DC2626', 10);
      });

      // Right: Hannibal's Alpine Snow-Pass Signal Brazier
      const alpineRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const peak = this.add.triangle(0, 4, -26, 20, 0, -24, 26, 20, 0xe2e8f0).setStrokeStyle(3, 0x2b2336);
      const flame = this.add.circle(0, -18, 9, 0xf97316, 0.9).setStrokeStyle(2, 0x7c2d12);
      alpineRoot.add([peak, flame]);
      alpineRoot.setSize(76, 76);
      alpineRoot.setInteractive({ useHandCursor: true });
      alpineRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: flame, scale: 1.4, duration: 180, yoyo: true });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          '🐘 Alpine Pass Lit! 40,000 Troops & 37 Elephants Clearing the October Snow Ridge!',
          '#F0F9FF',
          '#075985'
        );
        this.spawnSparkles(rightX, rightY - 36, '#F97316', 12);
      });
    } else if (d.id === 4) {
      // Left: REQUIRED TOY — Roman Aqueduct Water-Gate Valve!
      const valveRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const arch = this.add.rectangle(0, 6, 48, 38, 0xe7d6be).setStrokeStyle(3, 0x2b2336);
      const waterBar = this.add.rectangle(0, -10, 44, 10, 0x0284c7, 0.85).setStrokeStyle(2, 0x075985);
      const wheel = this.add.circle(0, 10, 13, 0xb45309).setStrokeStyle(3, 0x2b2336);
      const spoke1 = this.add.rectangle(0, 10, 22, 4, 0xfef3c7);
      const spoke2 = this.add.rectangle(0, 10, 4, 22, 0xfef3c7);
      valveRoot.add([arch, waterBar, wheel, spoke1, spoke2]);
      valveRoot.setSize(76, 76);
      valveRoot.setInteractive({ useHandCursor: true });
      let valveSpins = 0;
      valveRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        valveSpins++;
        this.audio.playBubble();
        this.tweens.add({ targets: [wheel, spoke1, spoke2], angle: valveSpins * 180, duration: 300, ease: 'Cubic.easeOut' });
        this.tweens.add({ targets: waterBar, scaleY: 1.45, duration: 180, yoyo: true });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          valveSpins % 2 === 1
            ? '🌉 Roman Aqueduct Water-Gate OPEN! Fresh Mountain Water Gravity-Fed to One Million Citizens!'
            : '💧 Aqueduct Sluice Tuned — Balancing Baths, Fountains & Pax Romana Cisterns!',
          '#E0F2FE',
          '#075985'
        );
        this.spawnSparkles(leftX, leftY - 28, '#38BDF8', 12);
      });

      // Right: Ostia Grain-Fleet (Annona) Harbor Crane
      const craneRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const base = this.add.rectangle(0, 14, 44, 14, 0x9a3412).setStrokeStyle(3, 0x2b2336);
      const boom = this.add.rectangle(4, -6, 36, 7, 0xb45309).setAngle(-28).setStrokeStyle(2.5, 0x2b2336);
      const sack = this.add.circle(16, 4, 8, 0xf59e0b).setStrokeStyle(2.5, 0x2b2336);
      craneRoot.add([base, boom, sack]);
      craneRoot.setSize(76, 76);
      craneRoot.setInteractive({ useHandCursor: true });
      craneRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playBeakerClink(1.15);
        this.tweens.add({ targets: sack, y: -10, duration: 220, yoyo: true });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          '⛵ Port of Ostia Annona Unloaded! 200,000 Tons of Egyptian Grain Barged Up the Tiber!',
          '#FFFBEB',
          '#92400E'
        );
        this.spawnSparkles(rightX, rightY - 22, '#F59E0B', 10);
      });
    } else if (d.id === 5) {
      // Left: REQUIRED TOY — Red Cliffs Southeast-Wind Weathervane!
      const vaneRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const pole = this.add.rectangle(0, 8, 6, 44, 0x78350f).setStrokeStyle(2, 0x2b2336);
      const arrow = this.add.container(0, -14);
      const shaft = this.add.rectangle(0, 0, 42, 6, 0x047857).setStrokeStyle(2, 0x2b2336);
      const tip = this.add.triangle(22, 0, -6, -8, 10, 0, -6, 8, 0xdc2626).setStrokeStyle(2, 0x2b2336);
      arrow.add([shaft, tip]);
      vaneRoot.add([pole, arrow]);
      vaneRoot.setSize(76, 76);
      vaneRoot.setInteractive({ useHandCursor: true });
      let seWind = false;
      vaneRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        seWind = !seWind;
        this.audio.playStickerChime(seWind);
        this.tweens.add({ targets: arrow, angle: seWind ? -35 : 145, duration: 340, ease: 'Back.easeOut' });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          seWind
            ? '🌬️ Red Cliffs SOUTHEAST Wind Shift (208 CE)! Zhuge Liang & Zhou Yu Launch the Fire Ships!'
            : '🧭 Winter Northwest Yangtze Wind — Monitoring the Chained Northern Fleet!',
          '#ECFDF5',
          '#065F46'
        );
        this.spawnSparkles(leftX, leftY - 28, seWind ? '#EF4444' : '#10B981', 12);
      });

      // Right: Silk Road Jade Gate Bactrian Camel Bell
      const bellRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const archGate = this.add.rectangle(0, 6, 46, 36, 0xd97706).setStrokeStyle(3, 0x2b2336);
      const jadeDisc = this.add.circle(0, -6, 12, 0x10b981).setStrokeStyle(3, 0x2b2336);
      bellRoot.add([archGate, jadeDisc]);
      bellRoot.setSize(76, 76);
      bellRoot.setInteractive({ useHandCursor: true });
      bellRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playBeakerClink(1.4);
        this.tweens.add({ targets: jadeDisc, scale: 1.28, duration: 180, yoyo: true });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          '🐪 Jade Gate Caravan Departing! Silk, Ferghana Horses & Parthian Supply Camels on the Move!',
          '#D1FAE5',
          '#065F46'
        );
        this.spawnSparkles(rightX, rightY - 22, '#10B981', 10);
      });
    } else if (d.id === 6) {
      // Left: Constantinople Triple Theodosian Wall Signal Tower
      const wallRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const tower = this.add.rectangle(0, 4, 42, 44, 0xf59e0b).setStrokeStyle(3, 0x2b2336);
      const band1 = this.add.rectangle(0, -4, 42, 6, 0x7e22ce);
      const band2 = this.add.rectangle(0, 10, 42, 6, 0x7e22ce);
      const beacon = this.add.circle(0, -22, 9, 0xfef08a).setStrokeStyle(2.5, 0xd97706);
      wallRoot.add([tower, band1, band2, beacon]);
      wallRoot.setSize(76, 76);
      wallRoot.setInteractive({ useHandCursor: true });
      wallRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(true);
        this.tweens.add({ targets: beacon, scale: 1.45, duration: 200, yoyo: true });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          '🏰 Triple Theodosian Walls & Basilica Cisterns Securing the Bosphorus Chokepoint!',
          '#FEF3C7',
          '#78350F'
        );
        this.spawnSparkles(leftX, leftY - 36, '#FACC15', 12);
      });

      // Right: Byzantine Pressurized Greek Fire Bronze Siphon
      const siphonRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const tank = this.add.rectangle(-8, 4, 28, 30, 0xb45309).setStrokeStyle(3, 0x2b2336);
      const nozzle = this.add.rectangle(14, -2, 22, 10, 0xd97706).setStrokeStyle(2.5, 0x2b2336);
      const jet = this.add.circle(26, -2, 9, 0xea580c, 0.85).setStrokeStyle(2, 0xfef08a);
      siphonRoot.add([tank, nozzle, jet]);
      siphonRoot.setSize(76, 76);
      siphonRoot.setInteractive({ useHandCursor: true });
      siphonRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playBubble();
        this.tweens.add({ targets: jet, scale: 1.5, x: 32, duration: 180, yoyo: true });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          '🔥 Pressurized Bronze Siphon Fired! Water-Proof Greek Fire Defends the Golden Horn!',
          '#FFEDD5',
          '#9A3412'
        );
        this.spawnSparkles(rightX + 18, rightY - 24, '#EA580C', 12);
      });
    } else if (d.id === 7) {
      // Left: Viking Sunstone Calcite Crystal Compass Pedestal
      const sunstoneRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const pedestal = this.add.rectangle(0, 12, 40, 24, 0x475569).setStrokeStyle(3, 0x2b2336);
      const crystal = this.add.rectangle(0, -10, 24, 24, 0x38bdf8).setAngle(45).setStrokeStyle(3, 0x2b2336);
      sunstoneRoot.add([pedestal, crystal]);
      sunstoneRoot.setSize(76, 76);
      sunstoneRoot.setInteractive({ useHandCursor: true });
      let sunRot = 0;
      sunstoneRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        sunRot += 90;
        this.audio.playBeakerClink(1.45);
        this.tweens.add({ targets: crystal, angle: 45 + sunRot, duration: 280, ease: 'Back.easeOut' });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          '⛵ Viking Sunstone Polarized! Navigating Clinker Longships Through Overcast North Atlantic Skies!',
          '#E0F2FE',
          '#0C4A6E'
        );
        this.spawnSparkles(leftX, leftY - 28, '#38BDF8', 12);
      });

      // Right: REQUIRED TOY — Tappable Domesday Ledger Quill!
      const quillRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const ledger = this.add.rectangle(0, 6, 46, 38, 0xfef3c7).setStrokeStyle(3.5, 0x2b2336);
      const inkLine1 = this.add.rectangle(0, -2, 30, 3, 0x78350f);
      const inkLine2 = this.add.rectangle(-4, 8, 22, 3, 0x78350f);
      const feather = this.add.ellipse(14, -14, 14, 34, 0xf8fafc).setAngle(28).setStrokeStyle(2.5, 0x2b2336);
      const nib = this.add.circle(5, 0, 4, 0x1e293b);
      quillRoot.add([ledger, inkLine1, inkLine2, feather, nib]);
      quillRoot.setSize(76, 76);
      quillRoot.setInteractive({ useHandCursor: true });
      let shiresAudited = 0;
      const shires = ['Wessex', 'Kent', 'Yorkshire', 'Sussex', 'Norfolk'];
      quillRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        const shire = shires[shiresAudited % shires.length];
        shiresAudited++;
        this.audio.playBeakerClink(1.2);
        this.tweens.add({ targets: feather, angle: 10, x: 4, duration: 140, yoyo: true });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          `🪶 Domesday Book 1086 Audited: ${shire} Shire — Ploughlands, Mills & Manors Tallied!`,
          '#FEF3C7',
          '#78350F'
        );
        this.spawnSparkles(rightX, rightY - 22, '#D97706', 12);
      });
    } else if (d.id === 8) {
      // Left: Krak des Chevaliers Concentric Castle Sightline Turret
      const castleRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const outerWall = this.add.rectangle(0, 10, 50, 26, 0x94a3b8).setStrokeStyle(3, 0x2b2336);
      const innerKeep = this.add.rectangle(0, -8, 28, 26, 0xe2e8f0).setStrokeStyle(3, 0x2b2336);
      const banner = this.add.triangle(0, -26, 0, -6, 16, 0, 0, 6, 0xb91c1c).setStrokeStyle(2, 0x2b2336);
      castleRoot.add([outerWall, innerKeep, banner]);
      castleRoot.setSize(76, 76);
      castleRoot.setInteractive({ useHandCursor: true });
      castleRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playBeakerClink(1.0);
        this.tweens.add({ targets: banner, scaleX: 1.25, duration: 160, yoyo: true });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          '🏰 Concentric Sightlines Verified! Inner Keep Commands Every Flanking Curtain Wall!',
          '#F8FAFC',
          '#334155'
        );
        this.spawnSparkles(leftX, leftY - 26, '#94A3B8', 10);
      });

      // Right: Hanseatic Cog Harbor Bell & Kontor Guild Seal
      const hanseRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const gable = this.add.triangle(0, -14, -24, 12, 0, -14, 24, 12, 0x7c2d12).setStrokeStyle(3, 0x2b2336);
      const warehouse = this.add.rectangle(0, 10, 44, 26, 0xfef3c7).setStrokeStyle(3, 0x2b2336);
      const bell = this.add.circle(0, 10, 9, 0xf59e0b).setStrokeStyle(2.5, 0x2b2336);
      hanseRoot.add([gable, warehouse, bell]);
      hanseRoot.setSize(76, 76);
      hanseRoot.setInteractive({ useHandCursor: true });
      hanseRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(true);
        this.tweens.add({ targets: bell, scale: 1.35, duration: 160, yoyo: true });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          '⚓ Hanseatic Diet Bell Rung! Lübeck, Bruges, Bergen & Novgorod Kontors Linked in Trade!',
          '#FFEDD5',
          '#7C2D12'
        );
        this.spawnSparkles(rightX, rightY - 22, '#F59E0B', 14);
      });
    }
  }

  private buildDeepCosmosToeDistrictToys(d: RegionDef['districts'][number]): void {
    const leftX = d.startX + 78;
    const leftY = 696;
    const rightX = d.endX - 78;
    const rightY = 696;

    if (d.id === 1) {
      // Left: Bubbling Red-Supergiant Betelgeuse Convection Dome!
      const betelRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const starGlow = this.add.circle(0, 0, 26, 0xef4444, 0.35);
      const starBody = this.add.circle(0, 0, 20, 0xdc2626).setStrokeStyle(3, 0x2b2336);
      const dustVeil = this.add.ellipse(6, 4, 24, 16, 0x1c1917, 0.15);
      betelRoot.add([starGlow, starBody, dustVeil]);
      betelRoot.setSize(76, 76);
      betelRoot.setInteractive({ useHandCursor: true });
      let dimmed = false;
      betelRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        dimmed = !dimmed;
        this.audio.playBubble();
        this.tweens.add({ targets: starBody, scale: dimmed ? 0.92 : 1.12, duration: 220, yoyo: true });
        this.tweens.add({ targets: dustVeil, alpha: dimmed ? 0.85 : 0.15, duration: 260 });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          dimmed
            ? '🔴 Betelgeuse Great Dimming! Giant Convective Bubble Belched a Cooling Dust Veil!'
            : '☀️ Dust Cloud Cleared! Betelgeuse Blazing Back at Full Red-Supergiant Brightness!',
          '#FEF2F2',
          '#991B1B'
        );
        this.spawnSparkles(leftX, leftY - 24, dimmed ? '#F97316' : '#EF4444', 10);
      });

      // Right: Spinning 700-Hz Lighthouse Pulsar Beaming Twin Cyan Rays!
      const pulsarRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const beam = this.add.graphics();
      beam.lineStyle(6, 0x22d3ee, 0.85);
      beam.lineBetween(-30, -14, 30, 14);
      beam.lineStyle(2.5, 0xecfeff, 0.95);
      beam.lineBetween(-26, -12, 26, 12);
      const core = this.add.circle(0, 0, 11, 0x06b6d4).setStrokeStyle(3, 0x2b2336);
      pulsarRoot.add([beam, core]);
      pulsarRoot.setSize(76, 76);
      pulsarRoot.setInteractive({ useHandCursor: true });
      let pulsarSpins = 0;
      pulsarRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        pulsarSpins++;
        this.audio.playBeakerClink(1.5);
        this.tweens.add({ targets: pulsarRoot, angle: pulsarSpins * 360, duration: 320, ease: 'Cubic.easeOut' });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          '🧭 700-Hz Millisecond Pulsar Lock! Twin Cyan Lighthouse Beams Synced to Atomic-Clock GPS!',
          '#ECFEFF',
          '#155E75'
        );
        this.spawnSparkles(rightX, rightY - 24, '#22D3EE', 12);
      });
    } else if (d.id === 2) {
      // Left: REQUIRED TOY — Glowing M87* Black-Hole Ring Dimmer!
      const m87Root = this.add.container(leftX, leftY - 22).setDepth(12);
      const outerHalo = this.add.circle(0, 0, 26, 0xf97316, 0.45);
      const ring = this.add.circle(0, 0, 19, 0xf97316, 0).setStrokeStyle(7, 0xf97316, 0.95);
      const brightArc = this.add.circle(0, 4, 15, 0xfef08a, 0).setStrokeStyle(3, 0xfef08a, 0.85);
      const shadow = this.add.circle(0, 0, 11, 0x090608).setStrokeStyle(2, 0x2b2336);
      m87Root.add([outerHalo, ring, brightArc, shadow]);
      m87Root.setSize(80, 80);
      m87Root.setInteractive({ useHandCursor: true });
      const dimmerLevels: Array<[number, number, string]> = [
        [0.35, 0.55, '🕳️ M87* Dimmer (35%): Low-Exposure Horizon — Dark Event-Horizon Shadow Revealed!'],
        [0.7, 0.85, '🔥 M87* Dimmer (70%): Doppler-Beamed Accretion Glow Brightening on Approaching Side!'],
        [1.0, 1.0, '☀️ M87* Dimmer (100%): Full 1.3-mm Event Horizon Telescope Molten Orange Ring!'],
      ];
      let m87Idx = 2;
      m87Root.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        m87Idx = (m87Idx + 1) % dimmerLevels.length;
        const [haloAlpha, ringAlpha, msg] = dimmerLevels[m87Idx];
        this.audio.playStickerChime(m87Idx === 2);
        this.tweens.add({ targets: outerHalo, alpha: haloAlpha, scale: 0.9 + haloAlpha * 0.25, duration: 240 });
        this.tweens.add({ targets: [ring, brightArc], alpha: ringAlpha, duration: 240 });
        this.showFloatingToast(leftX, leftY - 98, msg, '#FFF7ED', '#9A3412');
        this.spawnSparkles(leftX, leftY - 24, '#F97316', 12);
      });

      // Right: Quasar Twin Relativistic Plasma Jet Launcher!
      const jetRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const jetBeam = this.add.rectangle(0, 0, 8, 56, 0xa855f7, 0.85).setStrokeStyle(2, 0xe9d5ff);
      const torus = this.add.ellipse(0, 0, 40, 14, 0xf59e0b).setStrokeStyle(3, 0x2b2336);
      const bhCore = this.add.circle(0, 0, 7, 0x0f172a).setStrokeStyle(2, 0xfef08a);
      jetRoot.add([jetBeam, torus, bhCore]);
      jetRoot.setSize(76, 80);
      jetRoot.setInteractive({ useHandCursor: true });
      jetRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playPrismRainbow();
        this.tweens.add({ targets: jetBeam, scaleY: 1.45, scaleX: 1.4, duration: 200, yoyo: true, ease: 'Back.easeOut' });
        this.showFloatingToast(
          rightX,
          rightY - 98,
          '⚡ TON 618 Quasar Relativistic Jet! 40% Mass-to-Light Efficiency Blasting Across Megaparsecs!',
          '#FAF5FF',
          '#581C87'
        );
        this.spawnSparkles(rightX, rightY - 40, '#C084FC', 12);
      });
    } else if (d.id === 3) {
      // Left: Glowing Golden Laniakea Cosmic-Web Filament Node!
      const webRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const wg = this.add.graphics();
      wg.lineStyle(3.5, 0xf59e0b, 0.9);
      wg.lineBetween(-24, -14, 0, 0);
      wg.lineBetween(24, -12, 0, 0);
      wg.lineBetween(-20, 18, 0, 0);
      wg.lineBetween(22, 16, 0, 0);
      wg.fillStyle(0xfacc15, 1);
      wg.lineStyle(2.5, 0x2b2336, 1);
      wg.fillCircle(0, 0, 10);
      wg.strokeCircle(0, 0, 10);
      wg.fillCircle(-24, -14, 5);
      wg.fillCircle(24, -12, 5);
      wg.fillCircle(-20, 18, 5);
      wg.fillCircle(22, 16, 5);
      webRoot.add(wg);
      webRoot.setSize(76, 76);
      webRoot.setInteractive({ useHandCursor: true });
      webRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: webRoot, scale: 1.2, duration: 180, yoyo: true, ease: 'Back.easeOut' });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          '🕸️ Laniakea Supercluster Watershed! 100,000 Galaxies Streaming at 600 km/s Toward the Great Attractor!',
          '#FEF3C7',
          '#78350F'
        );
        this.spawnSparkles(leftX, leftY - 22, '#FACC15', 12);
      });

      // Right: Warped Einstein-Cross Gravitational-Lens Magnifier Arch!
      const crossRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const cg = this.add.graphics();
      cg.lineStyle(3, 0x38bdf8, 0.8);
      cg.strokeCircle(0, 0, 20);
      cg.fillStyle(0xf59e0b, 1);
      cg.lineStyle(2.5, 0x2b2336, 1);
      cg.fillCircle(0, 0, 8);
      cg.strokeCircle(0, 0, 8);
      const qPts: Array<[number, number]> = [
        [0, -20],
        [20, 0],
        [0, 20],
        [-20, 0],
      ];
      qPts.forEach(([qx, qy]) => {
        cg.fillStyle(0x67e8f9, 1);
        cg.fillCircle(qx, qy, 5.5);
        cg.strokeCircle(qx, qy, 5.5);
      });
      crossRoot.add(cg);
      crossRoot.setSize(76, 76);
      crossRoot.setInteractive({ useHandCursor: true });
      let crossRot = 0;
      crossRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        crossRot++;
        this.audio.playPrismRainbow();
        this.tweens.add({ targets: crossRoot, angle: crossRot * 90, duration: 320, ease: 'Back.easeOut' });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          '✨ Einstein Cross 4-Image Quasar! Warped Spacetime Magnifying Distant Galaxies Like a Cosmic Lens!',
          '#E0F2FE',
          '#0369A1'
        );
        this.spawnSparkles(rightX, rightY - 24, '#38BDF8', 12);
      });
    } else if (d.id === 4) {
      // Left: REQUIRED TOY — Tappable Double-Slit Electron Shooter (Toggles Wave vs. Particle Patterns)!
      const slitRoot = this.add.container(leftX + 6, leftY - 22).setDepth(12);
      const bench = this.add.graphics();
      bench.fillStyle(0x1e1b4b, 1);
      bench.lineStyle(3.5, 0x2b2336, 1);
      bench.fillRoundedRect(-38, -24, 76, 48, 9);
      bench.strokeRoundedRect(-38, -24, 76, 48, 9);
      // Twin-slit barrier in middle
      bench.fillStyle(0x94a3b8, 1);
      bench.fillRect(-3, -20, 6, 10);
      bench.fillRect(-3, -4, 6, 8);
      bench.fillRect(-3, 10, 6, 10);
      const waveStripes = this.add.graphics();
      [-14, -7, 0, 7, 14].forEach((sy, idx) => {
        waveStripes.fillStyle(0x34d399, idx === 2 ? 1 : 0.72);
        waveStripes.fillRect(22, sy - 2, 10, 4);
      });
      const particleDots = this.add.graphics();
      particleDots.fillStyle(0xf472b6, 1);
      particleDots.fillCircle(27, -7, 4.5);
      particleDots.fillCircle(27, 7, 4.5);
      particleDots.setVisible(false);
      const electron = this.add.circle(-28, 0, 4.5, 0x22d3ee).setStrokeStyle(1.5, 0xffffff);
      slitRoot.add([bench, waveStripes, particleDots, electron]);
      slitRoot.setSize(86, 66);
      slitRoot.setInteractive({ useHandCursor: true });
      let waveMode = true;
      slitRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        waveMode = !waveMode;
        this.audio.playBeakerClink(waveMode ? 1.4 : 0.95);
        electron.x = -28;
        this.tweens.add({
          targets: electron,
          x: 24,
          duration: 240,
          ease: 'Quad.easeOut',
          onComplete: () => {
            electron.x = -28;
          },
        });
        waveStripes.setVisible(waveMode);
        particleDots.setVisible(!waveMode);
        this.showFloatingToast(
          leftX + 6,
          leftY - 98,
          waveMode
            ? '〰️ Double-Slit Wave Mode! Detector OFF — Single Electrons Build Emerald Interference Fringes!'
            : '🎯 Double-Slit Particle Mode! Which-Slit Detector ON — Interference Vanishes Into Two Crisp Bands!',
          waveMode ? '#ECFDF5' : '#FDF2F8',
          waveMode ? '#065F46' : '#9D174D'
        );
        this.spawnSparkles(leftX + 6, leftY - 24, waveMode ? '#34D399' : '#F472B6', 12);
      });

      // Right: Quantum-Entangled Twin Orbs Flipping Colors in Sync!
      const entRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const link = this.add.rectangle(0, 0, 40, 4, 0xa855f7, 0.9);
      const orbA = this.add.circle(-20, 0, 12, 0x22d3ee).setStrokeStyle(3, 0x2b2336);
      const orbB = this.add.circle(20, 0, 12, 0xec4899).setStrokeStyle(3, 0x2b2336);
      entRoot.add([link, orbA, orbB]);
      entRoot.setSize(78, 66);
      entRoot.setInteractive({ useHandCursor: true });
      let flipped = false;
      entRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        flipped = !flipped;
        this.audio.playPop(flipped);
        orbA.setFillStyle(flipped ? 0xec4899 : 0x22d3ee);
        orbB.setFillStyle(flipped ? 0x22d3ee : 0xec4899);
        this.tweens.add({ targets: [orbA, orbB], scale: 1.25, duration: 160, yoyo: true, ease: 'Back.easeOut' });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          "🔗 Bell's Inequality Entangled Pair Flipped in Sync! Quantum Correlation Without Faster-Than-Light Texting!",
          '#FAF5FF',
          '#5B21B6'
        );
        this.spawnSparkles(rightX, rightY - 24, '#A855F7', 12);
      });
    } else if (d.id === 5) {
      // Left: REQUIRED TOY — Translucent South-Pole IceCube Cherenkov-Flash Ice Block!
      const iceRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const block = this.add.rectangle(0, 0, 46, 46, 0x0ea5e9, 0.45).setStrokeStyle(3.5, 0xbae6fd);
      const strings = this.add.graphics();
      strings.lineStyle(2, 0x7dd3fc, 0.8);
      [-12, 0, 12].forEach((sx) => {
        strings.lineBetween(sx, -20, sx, 20);
        [-10, 0, 10].forEach((sy) => {
          strings.fillStyle(0xfef08a, 0.9);
          strings.fillCircle(sx, sy, 2.5);
        });
      });
      const cherenkovGlow = this.add.circle(0, 0, 18, 0x38bdf8, 0);
      iceRoot.add([block, strings, cherenkovGlow]);
      iceRoot.setSize(76, 76);
      iceRoot.setInteractive({ useHandCursor: true });
      iceRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playBeakerClink(1.65);
        cherenkovGlow.setAlpha(0.9).setScale(0.4);
        this.tweens.add({ targets: cherenkovGlow, alpha: 0, scale: 1.9, duration: 420, ease: 'Quad.easeOut' });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          '🧊 IceCube Cherenkov Blue Flash! Upward Ghost Neutrino Caught 2 km Deep in Antarctic Ice!',
          '#E0F2FE',
          '#075985'
        );
        this.spawnSparkles(leftX, leftY - 24, '#38BDF8', 14);
      });

      // Right: Concentric WR 140 Wolf-Rayet Dust Pinwheel Spinner!
      const wrRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const pinwheel = this.add.graphics();
      [24, 17, 10].forEach((rad, i) => {
        pinwheel.lineStyle(3, i === 0 ? 0xf59e0b : i === 1 ? 0xfacc15 : 0xfef08a, 0.9);
        pinwheel.strokeRoundedRect(-rad, -rad, rad * 2, rad * 2, rad * 0.65);
      });
      pinwheel.fillStyle(0x38bdf8, 1);
      pinwheel.fillCircle(0, 0, 5);
      wrRoot.add(pinwheel);
      wrRoot.setSize(76, 76);
      wrRoot.setInteractive({ useHandCursor: true });
      let wrSpin = 0;
      wrRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        wrSpin++;
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: wrRoot, angle: wrSpin * 180, duration: 420, ease: 'Cubic.easeOut' });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          '🌀 JWST Wolf-Rayet WR 140! Nested Carbon-Dust Rings Forged Every 8-Year Elliptical Binary Pass!',
          '#FFFBEB',
          '#92400E'
        );
        this.spawnSparkles(rightX, rightY - 24, '#F59E0B', 12);
      });
    } else if (d.id === 6) {
      // Left: REQUIRED TOY — Olbers' Paradox Night-Sky Star-Density Slider!
      const olbersRoot = this.add.container(leftX + 4, leftY - 22).setDepth(12);
      const skyDome = this.add.circle(0, -4, 24, 0x0f172a).setStrokeStyle(3.5, 0x2b2336);
      const starField = this.add.graphics();
      starField.fillStyle(0xfef08a, 1);
      [
        [-10, -12],
        [8, -10],
        [-4, 2],
        [12, 4],
        [-12, 6],
        [2, -16],
      ].forEach(([sx, sy]) => {
        starField.fillCircle(sx, sy, 2.2);
      });
      const sliderTrack = this.add.rectangle(0, 24, 52, 8, 0x334155).setStrokeStyle(2, 0x2b2336);
      const sliderKnob = this.add.circle(-18, 24, 7, 0xfacc15).setStrokeStyle(2.5, 0x2b2336);
      olbersRoot.add([skyDome, starField, sliderTrack, sliderKnob]);
      olbersRoot.setSize(80, 80);
      olbersRoot.setInteractive({ useHandCursor: true });
      const olbersModes: Array<[number, number, number, string]> = [
        [-18, 0x0f172a, 1, "🌌 Olbers' Slider (Real Cosmos): Finite 13.8-Gyr Age + Redshift = Dark Starry Night Sky!"],
        [0, 0x312e81, 0.7, "✨ Olbers' Slider (Static Finite): No Expansion — Distant Starlight Brightens Sky Haze!"],
        [18, 0xfacc15, 0.25, "☀️ Olbers' Slider (Infinite Eternal Static): Every Sightline Hits a Star — Blazing Gold Sky!"],
      ];
      let olbersIdx = 0;
      olbersRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        olbersIdx = (olbersIdx + 1) % olbersModes.length;
        const [kx, skyCol, starAlpha, msg] = olbersModes[olbersIdx];
        this.audio.playPop(olbersIdx === 2);
        this.tweens.add({ targets: sliderKnob, x: kx, duration: 200, ease: 'Back.easeOut' });
        skyDome.setFillStyle(skyCol);
        starField.setAlpha(starAlpha);
        this.showFloatingToast(leftX + 4, leftY - 98, msg, olbersIdx === 2 ? '#FEFCE8' : '#EEF2FF', '#312E81');
        this.spawnSparkles(leftX + 4, leftY - 26, olbersIdx === 2 ? '#FACC15' : '#818CF8', 10);
      });

      // Right: GW170817 Rippling Gravitational-Wave Neutron-Star Chirp Pad!
      const gwRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const ripple = this.add.circle(0, 0, 14, 0xfacc15, 0).setStrokeStyle(3.5, 0xfacc15, 0.9);
      const nsA = this.add.circle(-11, 0, 8, 0x38bdf8).setStrokeStyle(2.5, 0x2b2336);
      const nsB = this.add.circle(11, 0, 8, 0xf59e0b).setStrokeStyle(2.5, 0x2b2336);
      gwRoot.add([ripple, nsA, nsB]);
      gwRoot.setSize(76, 76);
      gwRoot.setInteractive({ useHandCursor: true });
      let gwSpins = 0;
      gwRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        gwSpins++;
        this.audio.playStickerChime(true);
        ripple.setScale(0.6).setAlpha(0.95);
        this.tweens.add({ targets: ripple, scale: 2.5, alpha: 0, duration: 480, ease: 'Quad.easeOut' });
        this.tweens.add({ targets: gwRoot, angle: gwSpins * 360, duration: 360, ease: 'Cubic.easeIn' });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          '🌊 GW170817 Standard Siren Chirp! LIGO Gravity Waves + Fermi Gamma Burst + Kilonova Gold!',
          '#FFFBEB',
          '#92400E'
        );
        this.spawnSparkles(rightX, rightY - 24, '#FACC15', 14);
      });
    } else if (d.id === 7) {
      // Left: Six-Telescope Multi-Wavelength Fleet Synergy Beacon!
      const fleetRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const fg = this.add.graphics();
      fg.lineStyle(3, 0xf43f5e, 0.9);
      fg.strokeTriangle(0, -22, -20, 14, 20, 14);
      fg.fillStyle(0xfacc15, 1);
      fg.lineStyle(2.5, 0x2b2336, 1);
      fg.fillCircle(0, -22, 6);
      fg.strokeCircle(0, -22, 6);
      fg.fillCircle(-20, 14, 6);
      fg.strokeCircle(-20, 14, 6);
      fg.fillCircle(20, 14, 6);
      fg.strokeCircle(20, 14, 6);
      fg.fillStyle(0x38bdf8, 1);
      fg.fillCircle(0, 2, 7);
      fg.strokeCircle(0, 2, 7);
      fleetRoot.add(fg);
      fleetRoot.setSize(76, 76);
      fleetRoot.setInteractive({ useHandCursor: true });
      let fIdx = 0;
      const fleetNames = [
        '🛰️ LISA Space Interferometer: Listening to Supermassive Black-Hole Mergers!',
        '🔭 JWST Infrared Eye: Peering 300 Myr Back to Cosmic Dawn Galaxies!',
        '📡 Vera Rubin Observatory: 10 Million Nightly Transient Sky Alerts!',
        '💫 Chandra + Hubble + Roman: X-Ray, Optical & Dark-Energy Fleet Synergy!',
      ];
      fleetRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        const msg = fleetNames[fIdx % fleetNames.length];
        fIdx++;
        this.audio.playBeakerClink(1.3);
        this.tweens.add({ targets: fleetRoot, angle: fIdx * 120, duration: 340, ease: 'Back.easeOut' });
        this.showFloatingToast(leftX, leftY - 96, msg, '#DBEAFE', '#1E3A8A');
        this.spawnSparkles(leftX, leftY - 24, '#38BDF8', 12);
      });

      // Right: Arrow of Time Low-Entropy Particle Box!
      const entBoxRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const box = this.add.rectangle(0, 0, 50, 38, 0x1e1b4b, 0.92).setStrokeStyle(3, 0x818cf8);
      const dots: Phaser.GameObjects.Arc[] = [];
      for (let i = 0; i < 6; i++) {
        const dot = this.add.circle(-16 + (i % 2) * 8, -8 + Math.floor(i / 2) * 8, 3.5, i % 2 === 0 ? 0x38bdf8 : 0xf472b6);
        dots.push(dot);
      }
      entBoxRoot.add([box, ...dots]);
      entBoxRoot.setSize(76, 66);
      entBoxRoot.setInteractive({ useHandCursor: true });
      let highEntropy = false;
      entBoxRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        highEntropy = !highEntropy;
        this.audio.playPop(highEntropy);
        dots.forEach((dot, i) => {
          const tx = highEntropy ? Phaser.Math.Between(-18, 18) : -16 + (i % 2) * 8;
          const ty = highEntropy ? Phaser.Math.Between(-12, 12) : -8 + Math.floor(i / 2) * 8;
          this.tweens.add({ targets: dot, x: tx, y: ty, duration: 280, ease: 'Sine.easeInOut' });
        });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          highEntropy
            ? '⏳ Entropy Climbed! Particles Spread Out Along the One-Way Arrow of Time!'
            : '✨ Ultra-Low-Entropy Big Bang State Restored! Ordered Corner Ready to Unfold!',
          '#F5F3FF',
          '#4C1D95'
        );
      });
    } else if (d.id === 8) {
      // Left: REQUIRED TOY — Tappable 61-Order-of-Magnitude Cosmic Scale Wheel!
      const scaleRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const wheel = this.add.container(0, 0);
      const wg = this.add.graphics();
      const segCols = [0x8b5cf6, 0x3b82f6, 0x10b981, 0xf59e0b, 0xec4899, 0x06b6d4];
      segCols.forEach((col, i) => {
        const a0 = (Math.PI / 3) * i;
        const a1 = a0 + Math.PI / 3;
        wg.fillStyle(col, 0.92);
        wg.slice(0, 0, 24, a0, a1, false);
        wg.fillPath();
      });
      wg.lineStyle(3.5, 0x2b2336, 1);
      wg.strokeCircle(0, 0, 24);
      wg.fillStyle(0x0f172a, 1);
      wg.fillCircle(0, 0, 8);
      wg.strokeCircle(0, 0, 8);
      wg.fillStyle(0xfef08a, 1);
      wg.fillCircle(0, 0, 3);
      wheel.add(wg);
      const pointer = this.add.triangle(0, -28, -5, -6, 5, -6, 0, 4, 0xfacc15).setStrokeStyle(2, 0x2b2336);
      scaleRoot.add([wheel, pointer]);
      scaleRoot.setSize(78, 80);
      scaleRoot.setInteractive({ useHandCursor: true });
      const scaleStops: Array<[string, string]> = [
        ['10^-35 m Planck Length: Quantum Foam Where Relativity & Quantum Mechanics Clash!', '#8B5CF6'],
        ['10^-15 m Proton Core: Three Quarks Bound Tight by Gluon Color Force!', '#3B82F6'],
        ['10^0 m Human Explorer: Right in the Geometric Middle of the 61-Order Cosmos!', '#10B981'],
        ['10^7 m Planet Earth: Blue Oasis Orbiting a G-Class Yellow Dwarf Star!', '#F59E0B'],
        ['10^21 m Milky Way Galaxy: 100,000-Light-Year Spiral & Giant Fermi Bubbles!', '#EC4899'],
        ['10^26 m Observable Universe: 93-Billion-Light-Year Horizon Spanning 61 Powers of Ten!', '#06B6D4'],
      ];
      let scaleIdx = 0;
      scaleRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        const [msg, sparkHex] = scaleStops[scaleIdx % scaleStops.length];
        scaleIdx++;
        this.audio.playBeakerClink(0.95 + (scaleIdx % 6) * 0.12);
        this.tweens.add({ targets: wheel, angle: scaleIdx * 60, duration: 300, ease: 'Back.easeOut' });
        this.showFloatingToast(leftX, leftY - 98, `📏 Cosmic Scale Wheel — ${msg}`, '#CCFBF1', '#0F766E');
        this.spawnSparkles(leftX, leftY - 24, sparkHex, 12);
      });

      // Right: Astrum Deep-Cosmos & Theory of Everything Grand Capstone 4-Screen Command Beacon!
      const capRoot = this.add.container(rightX, rightY - 20).setDepth(12);
      const cg = this.add.graphics();
      cg.fillStyle(0x0f172a, 1);
      cg.lineStyle(3.5, 0x2b2336, 1);
      cg.fillRoundedRect(-26, -22, 52, 42, 8);
      cg.strokeRoundedRect(-26, -22, 52, 42, 8);
      // Four illuminated Astrum flagship screens
      cg.fillStyle(0x22d3ee, 1);
      cg.fillRoundedRect(-20, -16, 18, 13, 3);
      cg.fillStyle(0xf97316, 1);
      cg.fillRoundedRect(2, -16, 18, 13, 3);
      cg.fillStyle(0xfacc15, 1);
      cg.fillRoundedRect(-20, 1, 18, 13, 3);
      cg.fillStyle(0xa855f7, 1);
      cg.fillRoundedRect(2, 1, 18, 13, 3);
      const pulse = this.add.circle(0, -2, 14, 0x14b8a6, 0).setStrokeStyle(3, 0xfacc15, 0.9);
      pulse.setAlpha(0);
      capRoot.add([pulse, cg]);
      capRoot.setSize(80, 80);
      capRoot.setInteractive({ useHandCursor: true });
      capRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(true);
        pulse.setScale(0.5).setAlpha(0.95);
        this.tweens.add({ targets: pulse, scale: 2.8, alpha: 0, duration: 520, ease: 'Quad.easeOut' });
        this.showFloatingToast(
          rightX,
          rightY - 102,
          '💫 Space 1300 Grand Capstone! All 200 Astrum Space Missions & Theory of Everything Consoles Online!',
          '#CCFBF1',
          '#0F766E'
        );
        this.spawnSparkles(rightX, rightY - 26, '#FACC15', 16);
      });
    }
  }

  /** Exoplanets, Alien Worlds & Star Nurseries World (Region 25) clickable environmental toys:
   *  Transit-dip dimmer switch ringing a chime when a mini-planet crosses a star, cobalt glass-rain dome,
   *  bobbing marshmallow Super-Puff & double-sunset circumbinary arch, unfolding Starshade flower revealing
   *  hidden exoplanets, SETI narrowband radio scanner & wobbling binary twin-star duo,
   *  O-B-A-F-G-K-M star-color piano, crimson-plant sunlamp toggle & ALMA protoplanetary dust-ring turntable,
   *  Einstein-ring microlens halo, and luminous Pillars of Creation discovery beacon! */
  private buildExoplanetsAlienWorldsDistrictToys(d: RegionDef['districts'][number]): void {
    const leftX = d.startX + 78;
    const leftY = 696;
    const rightX = d.endX - 78;
    const rightY = 696;

    if (d.id === 1) {
      // Left: Transit-Dip Dimmer Switch that rings a chime whenever a mini-planet crosses a star!
      const transitRoot = this.add.container(leftX, leftY - 24).setDepth(12);
      const starHalo = this.add.circle(0, -4, 24, 0xfef08a, 0.35);
      const starDisk = this.add.circle(0, -4, 17, 0xfacc15).setStrokeStyle(3, 0x2b2336);
      const orbitTrack = this.add.graphics();
      orbitTrack.lineStyle(2.5, 0x818cf8, 0.85);
      orbitTrack.strokeEllipse(0, -4, 62, 16);
      const miniPlanet = this.add.circle(-28, -4, 6.5, 0x38bdf8).setStrokeStyle(2.5, 0x2b2336);
      transitRoot.add([starHalo, orbitTrack, starDisk, miniPlanet]);
      transitRoot.setSize(78, 74);
      transitRoot.setInteractive({ useHandCursor: true });
      let transiting = false;
      transitRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        if (transiting) return;
        transiting = true;
        miniPlanet.x = -28;
        this.tweens.add({
          targets: miniPlanet,
          x: 0,
          duration: 240,
          ease: 'Sine.easeInOut',
          onComplete: () => {
            this.audio.playBeakerClink(1.35);
            this.tweens.add({ targets: [starDisk, starHalo], alpha: 0.45, duration: 140, yoyo: true });
            this.showFloatingToast(
              leftX,
              leftY - 98,
              '📉 Transit Brightness Dip! Mini-Planet Crossed Starlight — Exoplanet Confirmed!',
              '#EEF2FF',
              '#3730A3'
            );
            this.spawnSparkles(leftX, leftY - 28, '#FACC15', 10);
            this.tweens.add({
              targets: miniPlanet,
              x: 28,
              duration: 240,
              ease: 'Sine.easeInOut',
              onComplete: () => {
                transiting = false;
              },
            });
          },
        });
      });

      // Right: Swirling Cobalt Molten-Glass Rain Dome (HD 189733b)!
      const glassRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const gg = this.add.graphics();
      gg.fillStyle(0x1d4ed8, 1);
      gg.lineStyle(3.5, 0x2b2336, 1);
      gg.fillCircle(0, 0, 22);
      gg.strokeCircle(0, 0, 22);
      gg.lineStyle(3, 0x93c5fd, 0.9);
      gg.lineBetween(-16, -6, 16, -2);
      gg.lineBetween(-18, 4, 18, 8);
      glassRoot.add(gg);
      glassRoot.setSize(74, 74);
      glassRoot.setInteractive({ useHandCursor: true });
      glassRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playPrismRainbow();
        this.tweens.add({ targets: glassRoot, angle: 360, duration: 420, ease: 'Cubic.easeOut' });
        for (let i = 0; i < 10; i++) {
          this.spawnParticle(
            rightX - 14,
            rightY - 22 + Phaser.Math.Between(-12, 12),
            Phaser.Math.Between(95, 160),
            Phaser.Math.Between(-16, 16),
            i % 2 === 0 ? 0x60a5fa : 0xe0f2fe,
            4.5,
            0.7
          );
        }
        this.showFloatingToast(
          rightX,
          rightY - 96,
          '💠 HD 189733b Cobalt Tempest! 8,700 km/h Sideways Silicate-Glass Rain!',
          '#EFF6FF',
          '#1E3A8A'
        );
      });
    } else if (d.id === 2) {
      // Left: Bobbing Marshmallow Super-Puff Cotton-Candy Planet!
      const puffRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const pg = this.add.graphics();
      pg.fillStyle(0xf9a8d4, 1);
      pg.lineStyle(3.5, 0x2b2336, 1);
      pg.fillCircle(0, 0, 23);
      pg.strokeCircle(0, 0, 23);
      pg.fillStyle(0xfce7f3, 0.9);
      pg.fillEllipse(-5, -8, 22, 10);
      pg.fillStyle(0x2b2336, 1);
      pg.fillCircle(-7, 2, 2.5);
      pg.fillCircle(7, 2, 2.5);
      puffRoot.add(pg);
      puffRoot.setSize(74, 74);
      puffRoot.setInteractive({ useHandCursor: true });
      puffRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playBubble();
        this.tweens.add({ targets: puffRoot, scaleX: 1.28, scaleY: 0.78, duration: 170, yoyo: true, ease: 'Back.easeOut' });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          '☁️ Super-Puff Boing! Cotton-Candy Density (<0.1 g/cm³) Lighter Than Styrofoam!',
          '#FDF2F8',
          '#9D174D'
        );
        this.spawnSparkles(leftX, leftY - 24, '#F472B6', 12);
      });

      // Right: Glowing Double-Sunset Circumbinary Arch (Kepler-16b)!
      const twinRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const tg = this.add.graphics();
      tg.lineStyle(4, 0xfb923c, 0.9);
      tg.beginPath();
      tg.arc(0, 12, 28, Math.PI, 0);
      tg.strokePath();
      const sunA = this.add.circle(-11, -2, 11, 0xf59e0b).setStrokeStyle(3, 0x2b2336);
      const sunB = this.add.circle(13, 2, 8.5, 0x38bdf8).setStrokeStyle(3, 0x2b2336);
      twinRoot.add([tg, sunA, sunB]);
      twinRoot.setSize(76, 74);
      twinRoot.setInteractive({ useHandCursor: true });
      let swapped = false;
      twinRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        swapped = !swapped;
        this.audio.playStickerChime(swapped);
        this.tweens.add({ targets: sunA, x: swapped ? 12 : -11, duration: 300, ease: 'Sine.easeInOut' });
        this.tweens.add({ targets: sunB, x: swapped ? -12 : 13, duration: 300, ease: 'Sine.easeInOut' });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          '🌅 Kepler-16b Double Sunset! Two Suns Casting Twin Shadows Across an Alien Horizon!',
          '#FFF7ED',
          '#9A3412'
        );
        this.spawnSparkles(rightX, rightY - 26, '#FACC15', 10);
      });
    } else if (d.id === 3) {
      // Tappable Starshade Flower that unfolds to reveal hidden exoplanets!
      const shadeRoot = this.add.container(leftX, leftY - 24).setDepth(12);
      const hiddenEarth = this.add.circle(26, -16, 6.5, 0x38bdf8).setStrokeStyle(2, 0x2b2336).setAlpha(0);
      const hiddenSuper = this.add.circle(-26, 12, 5.5, 0x34d399).setStrokeStyle(2, 0x2b2336).setAlpha(0);
      const petals = this.add.container(0, 0);
      const petalG = this.add.graphics();
      petalG.fillStyle(0xfacc15, 1);
      petalG.lineStyle(2.5, 0x2b2336, 1);
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI / 4) * i;
        petalG.fillCircle(Math.cos(a) * 16, Math.sin(a) * 16, 8);
        petalG.strokeCircle(Math.cos(a) * 16, Math.sin(a) * 16, 8);
      }
      petalG.fillStyle(0x1e293b, 1);
      petalG.fillCircle(0, 0, 12);
      petalG.strokeCircle(0, 0, 12);
      petals.add(petalG);
      petals.setScale(0.68);
      shadeRoot.add([hiddenEarth, hiddenSuper, petals]);
      shadeRoot.setSize(80, 80);
      shadeRoot.setInteractive({ useHandCursor: true });
      let unfolded = false;
      shadeRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        unfolded = !unfolded;
        this.audio.playStickerChime(unfolded);
        this.tweens.add({
          targets: petals,
          scale: unfolded ? 1.08 : 0.68,
          angle: unfolded ? 45 : 0,
          duration: 340,
          ease: 'Back.easeOut',
        });
        this.tweens.add({
          targets: [hiddenEarth, hiddenSuper],
          alpha: unfolded ? 1 : 0,
          duration: 280,
          ease: 'Quad.easeOut',
        });
        this.showFloatingToast(
          leftX,
          leftY - 98,
          unfolded
            ? '🌸 Starshade Flower Unfolded! Blazing Starlight Blocked 10 Billion× — Hidden Exoplanets Revealed!'
            : '🔭 Starshade Folded! Tap Again to Block Starlight and Reveal Faint Alien Earths!',
          '#E0F2FE',
          '#0369A1'
        );
        this.spawnSparkles(leftX, leftY - 24, '#38BDF8', 12);
      });
    } else if (d.id === 4) {
      // Left: Narrowband SETI Radio Scanner Dish!
      const setiRoot = this.add.container(leftX, leftY - 20).setDepth(12);
      const sg = this.add.graphics();
      sg.fillStyle(0x065f46, 1);
      sg.lineStyle(3.5, 0x2b2336, 1);
      sg.fillRoundedRect(-12, 8, 24, 14, 5);
      sg.strokeRoundedRect(-12, 8, 24, 14, 5);
      const dish = this.add.graphics();
      dish.fillStyle(0xf8fafc, 1);
      dish.lineStyle(3.5, 0x2b2336, 1);
      dish.beginPath();
      dish.arc(0, -6, 20, Math.PI * 0.85, Math.PI * 2.15);
      dish.closePath();
      dish.fillPath();
      dish.strokePath();
      dish.fillStyle(0xf59e0b, 1);
      dish.fillCircle(0, -16, 4.5);
      const ping = this.add.circle(0, -16, 10, 0x10b981, 0).setStrokeStyle(3, 0x34d399, 0.9);
      ping.setAlpha(0);
      setiRoot.add([ping, sg, dish]);
      setiRoot.setSize(76, 76);
      setiRoot.setInteractive({ useHandCursor: true });
      setiRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playBeakerClink(1.45);
        ping.setScale(0.5).setAlpha(0.95);
        this.tweens.add({ targets: ping, scale: 2.6, alpha: 0, duration: 480, ease: 'Quad.easeOut' });
        this.tweens.add({ targets: dish, angle: 16, duration: 180, yoyo: true, ease: 'Sine.easeInOut' });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          '📡 SETI Narrowband Lock! 1-Hz Drifting Signal Isolated Above Cosmic Radio Static!',
          '#ECFDF5',
          '#065F46'
        );
        this.spawnSparkles(leftX, leftY - 32, '#34D399', 10);
      });

      // Right: Wobbling Binary Twin-Star Duo (Alpha Centauri A & B)!
      const binRoot = this.add.container(rightX, rightY - 24).setDepth(12);
      const bg = this.add.graphics();
      bg.lineStyle(2.5, 0xfef08a, 0.8);
      bg.strokeCircle(0, 0, 20);
      bg.fillStyle(0xfacc15, 1);
      bg.lineStyle(3, 0x2b2336, 1);
      bg.fillCircle(-18, 0, 10);
      bg.strokeCircle(-18, 0, 10);
      bg.fillStyle(0xf97316, 1);
      bg.fillCircle(18, 0, 8.5);
      bg.strokeCircle(18, 0, 8.5);
      binRoot.add(bg);
      binRoot.setSize(74, 74);
      binRoot.setInteractive({ useHandCursor: true });
      let spins = 0;
      binRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        spins++;
        this.audio.playPop(true);
        this.tweens.add({ targets: binRoot, angle: spins * 180, duration: 380, ease: 'Cubic.easeOut' });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          '⭐ Alpha Centauri A & B! Sun-Like Twin Stars Orbiting Every 80 Years 4.37 Light-Years Away!',
          '#FEFCE8',
          '#92400E'
        );
        this.spawnSparkles(rightX, rightY - 24, '#FACC15', 10);
      });
    } else if (d.id === 5) {
      // Tappable O-B-A-F-G-K-M Star-Color Piano!
      const pianoRoot = this.add.container(leftX + 10, leftY - 18).setDepth(12);
      const base = this.add.graphics();
      base.fillStyle(0x1e1b4b, 1);
      base.lineStyle(3.5, 0x2b2336, 1);
      base.fillRoundedRect(-44, -18, 88, 38, 8);
      base.strokeRoundedRect(-44, -18, 88, 38, 8);
      pianoRoot.add(base);
      const classes: Array<[string, number, string, number, string]> = [
        ['O', 0x60a5fa, '#60A5FA', 1.6, '🔵 O-Class Blue Supergiant (>30,000 K) — Blazes Bright & Lives Just 3 Myr!'],
        ['B', 0x93c5fd, '#93C5FD', 1.48, '💠 B-Class Blue-White Star (15,000 K) — Rigel & Pleiades Siblings!'],
        ['A', 0xf8fafc, '#F8FAFC', 1.36, '⚪ A-Class White Star (9,000 K) — Sirius & KELT-9 Host!'],
        ['F', 0xfef9c3, '#FEF9C3', 1.24, '🟡 F-Class Yellow-White Star (6,800 K) — Bright & Warm!'],
        ['G', 0xfacc15, '#FACC15', 1.12, '☀️ G-Class Yellow Dwarf (5,800 K) — Our Sun & Solar Twins!'],
        ['K', 0xfb923c, '#FB923C', 1.0, '🟠 K-Class Orange Dwarf (4,500 K) — Long-Lived Super-Habitable Sweet Spot!'],
        ['M', 0xef4444, '#EF4444', 0.88, '🔴 M-Class Red Dwarf (3,000 K) — TRAPPIST-1 & 10-Trillion-Year Lifespan!'],
      ];
      const keyRects: Phaser.GameObjects.Rectangle[] = [];
      classes.forEach(([, hex], idx) => {
        const kx = -36 + idx * 12;
        const key = this.add.rectangle(kx, 0, 10, 26, hex).setStrokeStyle(2, 0x2b2336);
        pianoRoot.add(key);
        keyRects.push(key);
      });
      pianoRoot.setSize(96, 62);
      pianoRoot.setInteractive({ useHandCursor: true });
      let kIdx = 0;
      pianoRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        const [, , sparkHex, pitch, msg] = classes[kIdx];
        const key = keyRects[kIdx];
        kIdx = (kIdx + 1) % classes.length;
        this.audio.playBeakerClink(pitch);
        this.tweens.add({ targets: key, y: -6, scaleY: 1.22, duration: 160, yoyo: true, ease: 'Back.easeOut' });
        this.showFloatingToast(leftX + 10, leftY - 96, msg, '#F3E8FF', '#581C87');
        this.spawnSparkles(leftX + 10, leftY - 28, sparkHex, 10);
      });
    } else if (d.id === 6) {
      // Left: Crimson-Plant Sunlamp Toggle (Yellow G-Star Green Flora <-> Red-Dwarf M-Star Crimson Flora)!
      const lampRoot = this.add.container(leftX, leftY - 18).setDepth(12);
      const pot = this.add.graphics();
      pot.fillStyle(0x7c2d12, 1);
      pot.lineStyle(3, 0x2b2336, 1);
      pot.fillRoundedRect(-14, 6, 28, 16, 5);
      pot.strokeRoundedRect(-14, 6, 28, 16, 5);
      const bulb = this.add.circle(0, -24, 9, 0xef4444).setStrokeStyle(2.5, 0x2b2336);
      const leafL = this.add.ellipse(-9, -2, 16, 9, 0xe11d48).setAngle(-30).setStrokeStyle(2.5, 0x2b2336);
      const leafR = this.add.ellipse(9, -2, 16, 9, 0x9f1239).setAngle(30).setStrokeStyle(2.5, 0x2b2336);
      lampRoot.add([pot, leafL, leafR, bulb]);
      lampRoot.setSize(74, 76);
      lampRoot.setInteractive({ useHandCursor: true });
      let redDwarfMode = true;
      lampRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        redDwarfMode = !redDwarfMode;
        this.audio.playPop(redDwarfMode);
        bulb.setFillStyle(redDwarfMode ? 0xef4444 : 0xfacc15);
        leafL.setFillStyle(redDwarfMode ? 0xe11d48 : 0x10b981);
        leafR.setFillStyle(redDwarfMode ? 0x9f1239 : 0x059669);
        this.tweens.add({ targets: [leafL, leafR], scale: 1.22, duration: 180, yoyo: true, ease: 'Back.easeOut' });
        this.showFloatingToast(
          leftX,
          leftY - 98,
          redDwarfMode
            ? '🍁 Red-Dwarf Sunlamp ON! Kepler-186f Plants Turn Crimson-Black to Soak Up Scarce IR Photons!'
            : '🌿 Yellow Sun-Star Lamp ON! Abundant Blue & Red Light Favors Earth-Like Green Chlorophyll!',
          redDwarfMode ? '#FFF1F2' : '#ECFDF5',
          redDwarfMode ? '#9F1239' : '#065F46'
        );
        this.spawnSparkles(leftX, leftY - 28, redDwarfMode ? '#F43F5E' : '#10B981', 10);
      });

      // Right: ALMA Protoplanetary Dust-Ring Turntable!
      const almaRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const disk = this.add.container(0, 0);
      const ag = this.add.graphics();
      ag.fillStyle(0x1c1917, 1);
      ag.lineStyle(3, 0x2b2336, 1);
      ag.fillCircle(0, 0, 26);
      ag.strokeCircle(0, 0, 26);
      ag.lineStyle(3.5, 0xf59e0b, 0.92);
      ag.strokeCircle(0, 0, 21);
      ag.lineStyle(3, 0xfb923c, 0.85);
      ag.strokeCircle(0, 0, 13);
      ag.fillStyle(0xfef08a, 1);
      ag.fillCircle(0, 0, 5.5);
      // Newborn baby planet carving a gap
      ag.fillStyle(0x38bdf8, 1);
      ag.fillCircle(17, 0, 4);
      disk.add(ag);
      almaRoot.add(disk);
      almaRoot.setSize(76, 76);
      almaRoot.setInteractive({ useHandCursor: true });
      let almaSpins = 0;
      almaRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        almaSpins++;
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: disk, angle: almaSpins * 240, duration: 480, ease: 'Cubic.easeOut' });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          '💿 ALMA Dust-Ring Turntable Spinning! Newborn Baby Planets Sweeping Clear Orbital Lanes in HL Tauri!',
          '#FFFBEB',
          '#92400E'
        );
        this.spawnSparkles(rightX, rightY - 24, '#F59E0B', 12);
      });
    } else if (d.id === 7) {
      // Shimmering Einstein-Ring Gravitational Microlens Halo!
      const lensRoot = this.add.container(leftX, leftY - 24).setDepth(12);
      const ring = this.add.circle(0, 0, 20, 0xfacc15, 0).setStrokeStyle(4, 0xfacc15, 0.95);
      const core = this.add.circle(0, 0, 8, 0x1e1b4b).setStrokeStyle(2.5, 0x38bdf8);
      const blip = this.add.circle(20, 0, 4.5, 0x38bdf8).setStrokeStyle(1.5, 0x2b2336);
      lensRoot.add([ring, core, blip]);
      lensRoot.setSize(76, 76);
      lensRoot.setInteractive({ useHandCursor: true });
      lensRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playPrismRainbow();
        this.tweens.add({ targets: ring, scale: 1.4, duration: 240, yoyo: true, ease: 'Back.easeOut' });
        this.tweens.add({ targets: lensRoot, angle: 180, duration: 420, ease: 'Sine.easeInOut' });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          '✨ Einstein-Ring Microlens Flash! Invisible Rogue Planet Magnifying Background Starlight!',
          '#FEFCE8',
          '#1E3A8A'
        );
        this.spawnSparkles(leftX, leftY - 24, '#FACC15', 14);
      });
    } else if (d.id === 8) {
      // Luminous Pillars of Creation & Exoplanet Discovery Archive Beacon!
      const pilRoot = this.add.container(rightX, rightY - 20).setDepth(12);
      const pg = this.add.graphics();
      pg.fillStyle(0x0f766e, 1);
      pg.lineStyle(3, 0x2b2336, 1);
      pg.fillRoundedRect(-20, -14, 14, 36, 6);
      pg.strokeRoundedRect(-20, -14, 14, 36, 6);
      pg.fillStyle(0xd97706, 1);
      pg.fillRoundedRect(-4, -24, 15, 46, 7);
      pg.strokeRoundedRect(-4, -24, 15, 46, 7);
      pg.fillStyle(0x14b8a6, 1);
      pg.fillRoundedRect(12, -8, 12, 30, 6);
      pg.strokeRoundedRect(12, -8, 12, 30, 6);
      const protostar = this.add.circle(3, -24, 6, 0xfef08a).setStrokeStyle(2, 0xf43f5e);
      const pulse = this.add.circle(3, -24, 12, 0x14b8a6, 0).setStrokeStyle(3, 0xfacc15, 0.9);
      pulse.setAlpha(0);
      pilRoot.add([pulse, pg, protostar]);
      pilRoot.setSize(76, 82);
      pilRoot.setInteractive({ useHandCursor: true });
      pilRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(true);
        pulse.setScale(0.5).setAlpha(0.95);
        this.tweens.add({ targets: pulse, scale: 2.8, alpha: 0, duration: 520, ease: 'Quad.easeOut' });
        this.showFloatingToast(
          rightX,
          rightY - 102,
          '🌠 Pillars of Creation JWST Infrared Scan! Newborn Protostars Igniting Inside Eagle Nebula Spires!',
          '#CCFBF1',
          '#0F766E'
        );
        this.spawnSparkles(rightX, rightY - 38, '#2DD4BF', 14);
      });
    }
  }

  /** Outer Solar System, Moons & Kuiper Frontier World (Region 24) clickable environmental toys:
   *  Orbital-resonance chime box (1:2:4 Galilean harmonies), tappable Saturn hexagon storm spinner,
   *  Enceladus geyser squeeze-pad shooting icy sparkles into the E-ring, sideways-rolling Uranus & Triton toggle,
   *  Pluto nitrogen-heart glacier flipper + bobbing snowman Arrokoth, cryovolcano bench,
   *  diamond-rain cloud shaker + multi-world aurora curtain, Janus/Epimetheus horseshoe orbit swapper,
   *  and golden Voyager Grand Tour beacon! */
  private buildOuterSolarSystemDistrictToys(d: RegionDef['districts'][number]): void {
    const leftX = d.startX + 78;
    const leftY = 696;
    const rightX = d.endX - 78;
    const rightY = 696;

    if (d.id === 1) {
      // Tappable Orbital-Resonance Chime Box playing 1:2:4 Galilean Harmonies (Io, Europa, Ganymede)!
      const chimeRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const cg = this.add.graphics();
      cg.fillStyle(0x78350f, 1);
      cg.lineStyle(3.5, 0x2b2336, 1);
      cg.fillRoundedRect(-26, -12, 52, 34, 8);
      cg.strokeRoundedRect(-26, -12, 52, 34, 8);
      cg.fillStyle(0xf59e0b, 1);
      cg.fillCircle(0, -18, 12);
      cg.strokeCircle(0, -18, 12);
      const ioOrb = this.add.circle(-16, 4, 6, 0xfacc15).setStrokeStyle(2.5, 0x2b2336);
      const europaOrb = this.add.circle(0, 4, 6.5, 0x38bdf8).setStrokeStyle(2.5, 0x2b2336);
      const ganyOrb = this.add.circle(16, 4, 7.5, 0xa5b4fc).setStrokeStyle(2.5, 0x2b2336);
      chimeRoot.add([cg, ioOrb, europaOrb, ganyOrb]);
      chimeRoot.setSize(76, 76);
      chimeRoot.setInteractive({ useHandCursor: true });
      const notes: Array<[number, Phaser.GameObjects.Arc, string]> = [
        [1.0, ioOrb, '🎵 1:2:4 Galilean Harmony — Io (1 Orbit): Sulfur Plumes Singing!'],
        [1.25, europaOrb, '🎵 1:2:4 Galilean Harmony — Europa (2 Orbits): Subsurface Ocean Chord!'],
        [1.5, ganyOrb, '🎵 1:2:4 Galilean Harmony — Ganymede (4 Orbits): Magnetic Lockstep!'],
      ];
      let nIdx = 0;
      chimeRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        const [pitch, orb, msg] = notes[nIdx];
        nIdx = (nIdx + 1) % notes.length;
        this.audio.playBeakerClink(pitch);
        this.tweens.add({ targets: orb, y: -6, scale: 1.35, duration: 180, yoyo: true, ease: 'Back.easeOut' });
        this.showFloatingToast(leftX, leftY - 96, msg, '#FFFBEB', '#92400E');
        this.spawnSparkles(leftX, leftY - 26, '#FACC15', 10);
      });
    } else if (d.id === 2) {
      // Left: Tappable Saturn Hexagon Storm Spinner!
      const hexRoot = this.add.container(leftX, leftY - 24).setDepth(12);
      const hexRing = this.add.graphics();
      hexRing.lineStyle(4, 0xfef08a, 0.9);
      hexRing.strokeEllipse(0, 0, 74, 22);
      const hexVortex = this.add.graphics();
      hexVortex.fillStyle(0xeab308, 1);
      hexVortex.lineStyle(3.5, 0x2b2336, 1);
      hexVortex.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i - Math.PI / 6;
        const px = Math.cos(a) * 20;
        const py = Math.sin(a) * 20;
        if (i === 0) hexVortex.moveTo(px, py);
        else hexVortex.lineTo(px, py);
      }
      hexVortex.closePath();
      hexVortex.fillPath();
      hexVortex.strokePath();
      hexVortex.fillStyle(0x14b8a6, 1);
      hexVortex.fillCircle(0, 0, 7);
      hexRoot.add([hexRing, hexVortex]);
      hexRoot.setSize(80, 72);
      hexRoot.setInteractive({ useHandCursor: true });
      let hexSpins = 0;
      hexRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        hexSpins++;
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: hexVortex, angle: hexSpins * 180, duration: 420, ease: 'Cubic.easeOut' });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          '⬡ Saturn Polar Hexagon Spinning! Standing 6-Sided Rossby Jet Stream Wider Than 2 Earths!',
          '#FEFCE8',
          '#854D0E'
        );
        this.spawnSparkles(leftX, leftY - 24, '#FACC15', 12);
      });

      // Right: Enceladus Geyser Squeeze-Pad that shoots icy sparkles into the E-ring!
      const encRoot = this.add.container(rightX, rightY - 16).setDepth(12);
      const eg = this.add.graphics();
      eg.fillStyle(0xecfeff, 1);
      eg.lineStyle(3.5, 0x2b2336, 1);
      eg.fillCircle(0, 4, 22);
      eg.strokeCircle(0, 4, 22);
      eg.lineStyle(3, 0x2dd4bf, 1);
      eg.lineBetween(-11, -2, 11, -4);
      eg.lineBetween(-12, 5, 12, 3);
      eg.lineBetween(-10, 12, 10, 10);
      encRoot.add(eg);
      encRoot.setSize(74, 74);
      encRoot.setInteractive({ useHandCursor: true });
      encRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playBubble();
        this.tweens.add({ targets: encRoot, scaleX: 1.24, scaleY: 0.78, duration: 150, yoyo: true, ease: 'Back.easeOut' });
        for (let i = 0; i < 12; i++) {
          this.spawnParticle(
            rightX + Phaser.Math.Between(-10, 10),
            rightY - 30,
            Phaser.Math.Between(-45, 45),
            Phaser.Math.Between(-150, -70),
            i % 2 === 0 ? 0x2dd4bf : 0xecfeff,
            5,
            0.85
          );
        }
        this.showFloatingToast(
          rightX,
          rightY - 98,
          "💨 Enceladus Tiger-Stripe Geyser! Shooting Supersonic Ice Crystals into Saturn's E-Ring!",
          '#F0FDFA',
          '#0F766E'
        );
      });
    } else if (d.id === 3) {
      // Sideways-Rolling 98° Uranus & Retrograde Triton Toggle!
      const uraRoot = this.add.container(leftX, leftY - 24).setDepth(12);
      const ug = this.add.graphics();
      ug.lineStyle(3.5, 0xbae6fd, 0.9);
      ug.strokeEllipse(0, 0, 18, 66);
      ug.fillStyle(0x22d3ee, 1);
      ug.lineStyle(3.5, 0x2b2336, 1);
      ug.fillCircle(0, 0, 20);
      ug.strokeCircle(0, 0, 20);
      uraRoot.add(ug);
      uraRoot.setSize(74, 76);
      uraRoot.setInteractive({ useHandCursor: true });
      let solstice = false;
      uraRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        solstice = !solstice;
        this.audio.playPop(true);
        this.tweens.add({ targets: uraRoot, angle: solstice ? 98 : 0, duration: 360, ease: 'Back.easeOut' });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          solstice
            ? '🩵 98° Sideways Roll! 42 Years of Continuous Polar Sunlight on Uranus!'
            : '🔵 Ice Giants Lounge! Supersonic Neptune Winds & Backward-Orbiting Triton!',
          '#ECFEFF',
          '#0E7490'
        );
        this.spawnSparkles(leftX, leftY - 24, '#22D3EE', 10);
      });
    } else if (d.id === 4) {
      // Left: Pluto Nitrogen-Heart Glacier Flipper (Sputnik Planitia)!
      const plutoRoot = this.add.container(leftX, leftY - 24).setDepth(12);
      const pg = this.add.graphics();
      pg.fillStyle(0x9f1239, 1);
      pg.lineStyle(3.5, 0x2b2336, 1);
      pg.fillCircle(0, 0, 23);
      pg.strokeCircle(0, 0, 23);
      // Ivory nitrogen heart (Sputnik Planitia)
      const heart = this.add.graphics();
      heart.fillStyle(0xfff1f2, 1);
      heart.fillCircle(-5, -3, 7);
      heart.fillCircle(5, -3, 7);
      heart.fillTriangle(-12, -1, 12, -1, 0, 12);
      plutoRoot.add([pg, heart]);
      plutoRoot.setSize(74, 74);
      plutoRoot.setInteractive({ useHandCursor: true });
      let convecting = false;
      plutoRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        convecting = !convecting;
        this.audio.playStickerChime(convecting);
        this.tweens.add({ targets: plutoRoot, scaleX: -1, duration: 200, yoyo: true, ease: 'Sine.easeInOut' });
        this.tweens.add({ targets: heart, scale: convecting ? 1.2 : 1.0, duration: 240, ease: 'Back.easeOut' });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          convecting
            ? '🤍 Sputnik Planitia Flipped! Convecting Nitrogen Glaciers Resurfacing Pluto Every Million Years!'
            : '❄️ Pluto Nitrogen Heart! Floating 3-km Water-Ice Mountains on Soft Glacier Ice!',
          '#FFF1F2',
          '#9F1239'
        );
        this.spawnSparkles(leftX, leftY - 24, '#FDA4AF', 12);
      });

      // Right: Bobbing Snowman Arrokoth Tapper!
      const arroRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const ag = this.add.graphics();
      ag.fillStyle(0xb91c1c, 1);
      ag.lineStyle(3.5, 0x2b2336, 1);
      ag.fillCircle(-8, 8, 15);
      ag.strokeCircle(-8, 8, 15);
      ag.fillCircle(9, -6, 12);
      ag.strokeCircle(9, -6, 12);
      ag.fillStyle(0xfee2e2, 0.9);
      ag.fillCircle(1, 0, 4);
      arroRoot.add(ag);
      arroRoot.setSize(70, 70);
      arroRoot.setInteractive({ useHandCursor: true });
      arroRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playPop(true);
        this.tweens.add({ targets: arroRoot, y: rightY - 38, angle: 18, duration: 220, yoyo: true, ease: 'Sine.easeInOut' });
        this.showFloatingToast(
          rightX,
          rightY - 94,
          '⛄ Arrokoth Contact Binary! Two Kuiper Pebbles Gently Merged at Walking Speed 4.5 Bya!',
          '#FEF2F2',
          '#991B1B'
        );
        this.spawnSparkles(rightX, rightY - 24, '#F87171', 10);
      });
    } else if (d.id === 5) {
      // Bubbling Cryovolcanism Ice-Volcano Bench!
      const cryoRoot = this.add.container(leftX, leftY - 14).setDepth(12);
      const crg = this.add.graphics();
      crg.fillStyle(0x0f766e, 1);
      crg.lineStyle(3.5, 0x2b2336, 1);
      crg.fillTriangle(-24, 18, 0, -20, 24, 18);
      crg.strokeTriangle(-24, 18, 0, -20, 24, 18);
      crg.fillStyle(0x5eead4, 1);
      crg.fillEllipse(0, -18, 16, 7);
      cryoRoot.add(crg);
      cryoRoot.setSize(72, 72);
      cryoRoot.setInteractive({ useHandCursor: true });
      cryoRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playBubble();
        this.tweens.add({ targets: cryoRoot, scaleY: 1.18, duration: 160, yoyo: true, ease: 'Back.easeOut' });
        for (let i = 0; i < 10; i++) {
          this.spawnParticle(
            leftX,
            leftY - 36,
            Phaser.Math.Between(-45, 45),
            Phaser.Math.Between(-135, -60),
            i % 2 === 0 ? 0x2dd4bf : 0xa5f3fc,
            5,
            0.8
          );
        }
        this.showFloatingToast(
          leftX,
          leftY - 96,
          '❄️ Cryovolcano Eruption! Salty Water-Ammonia Slush Erupting Through Solid Ice Bedrock!',
          '#CCFBF1',
          '#0F766E'
        );
      });
    } else if (d.id === 6) {
      // Left: Diamond-Rain Cloud Shaker!
      const diaRoot = this.add.container(leftX, leftY - 26).setDepth(12);
      const dg = this.add.graphics();
      dg.fillStyle(0x1e40af, 1);
      dg.lineStyle(3.5, 0x2b2336, 1);
      dg.fillCircle(-14, 0, 14);
      dg.fillCircle(0, -8, 17);
      dg.fillCircle(15, 0, 14);
      dg.fillRoundedRect(-22, -2, 44, 18, 8);
      dg.strokeRoundedRect(-22, -2, 44, 18, 8);
      dg.fillStyle(0x67e8f9, 1);
      dg.fillTriangle(-6, 18, 0, 10, 6, 18);
      dg.fillTriangle(-6, 18, 0, 26, 6, 18);
      diaRoot.add(dg);
      diaRoot.setSize(76, 76);
      diaRoot.setInteractive({ useHandCursor: true });
      diaRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playPrismRainbow();
        this.tweens.add({ targets: diaRoot, x: leftX + 8, duration: 70, yoyo: true, repeat: 3 });
        for (let i = 0; i < 12; i++) {
          this.spawnParticle(
            leftX + Phaser.Math.Between(-22, 22),
            leftY - 12,
            Phaser.Math.Between(-20, 20),
            Phaser.Math.Between(65, 130),
            i % 2 === 0 ? 0x67e8f9 : 0xfef08a,
            5,
            0.8
          );
        }
        this.showFloatingToast(
          leftX,
          leftY - 96,
          '💎 Diamond-Rain Cloud Shaken! Extreme Neptune Pressure Crushing Methane into Falling Diamonds!',
          '#ECFEFF',
          '#1E3A8A'
        );
      });

      // Right: Multi-World Aurora Light-Show Curtain!
      const aurRoot = this.add.container(rightX, rightY - 24).setDepth(12);
      const aurG = this.add.graphics();
      aurG.lineStyle(5, 0x34d399, 0.9);
      aurG.lineBetween(-20, 14, -10, -18);
      aurG.lineStyle(5, 0xa855f7, 0.9);
      aurG.lineBetween(-4, 18, 6, -22);
      aurG.lineStyle(5, 0x22d3ee, 0.9);
      aurG.lineBetween(12, 14, 22, -16);
      aurRoot.add(aurG);
      aurRoot.setSize(74, 76);
      aurRoot.setInteractive({ useHandCursor: true });
      aurRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(true);
        this.tweens.add({ targets: aurRoot, scaleY: 1.25, duration: 220, yoyo: true, ease: 'Sine.easeInOut' });
        this.showFloatingToast(
          rightX,
          rightY - 98,
          "🌌 Multi-World Aurora Curtain! Jupiter's Permanent UV Light Show Powered by Io's Plasma!",
          '#F3E8FF',
          '#6B21A8'
        );
        this.spawnSparkles(rightX, rightY - 28, '#C084FC', 12);
      });
    } else if (d.id === 7) {
      // Janus & Epimetheus Co-Orbital Horseshoe Lane-Swapper!
      const horseRoot = this.add.container(leftX, leftY - 24).setDepth(12);
      const trackG = this.add.graphics();
      trackG.lineStyle(3, 0x38bdf8, 0.85);
      trackG.strokeCircle(0, 0, 24);
      trackG.lineStyle(2.5, 0x93c5fd, 0.7);
      trackG.strokeCircle(0, 0, 15);
      const moonA = this.add.circle(-24, 0, 6.5, 0xfacc15).setStrokeStyle(2.5, 0x2b2336);
      const moonB = this.add.circle(15, 0, 5.5, 0x38bdf8).setStrokeStyle(2.5, 0x2b2336);
      horseRoot.add([trackG, moonA, moonB]);
      horseRoot.setSize(74, 74);
      horseRoot.setInteractive({ useHandCursor: true });
      let swapped = false;
      horseRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        swapped = !swapped;
        this.audio.playBeakerClink(swapped ? 1.3 : 1.0);
        this.tweens.add({ targets: moonA, x: swapped ? -15 : -24, duration: 280, ease: 'Back.easeOut' });
        this.tweens.add({ targets: moonB, x: swapped ? 24 : 15, duration: 280, ease: 'Back.easeOut' });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          '🧲 Janus & Epimetheus Swapped Lanes! Co-Orbital Horseshoe Dance Every 4 Years Without Colliding!',
          '#EFF6FF',
          '#1E40AF'
        );
        this.spawnSparkles(leftX, leftY - 24, '#38BDF8', 10);
      });
    } else if (d.id === 8) {
      // Golden Voyager Interstellar Beacon & Grand Tour Command Console!
      const voyRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const vg = this.add.graphics();
      vg.fillStyle(0x1e1b4b, 1);
      vg.lineStyle(3.5, 0x2b2336, 1);
      vg.fillRoundedRect(-18, -10, 36, 32, 7);
      vg.strokeRoundedRect(-18, -10, 36, 32, 7);
      vg.fillStyle(0xfacc15, 1);
      vg.fillCircle(0, -18, 12);
      vg.strokeCircle(0, -18, 12);
      vg.fillStyle(0x22d3ee, 1);
      vg.fillCircle(0, -18, 4.5);
      const wave = this.add.circle(0, -18, 12, 0xfacc15, 0).setStrokeStyle(3, 0xfacc15, 0.9);
      wave.setAlpha(0);
      voyRoot.add([wave, vg]);
      voyRoot.setSize(74, 80);
      voyRoot.setInteractive({ useHandCursor: true });
      voyRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(true);
        wave.setScale(0.5).setAlpha(0.95);
        this.tweens.add({ targets: wave, scale: 2.8, alpha: 0, duration: 520, ease: 'Quad.easeOut' });
        this.showFloatingToast(
          rightX,
          rightY - 102,
          '🚀 Grand Tour Armada Linked! Europa Clipper, Titan Rotorcraft, Uranus Probe & Voyager Interstellar!',
          '#FEFCE8',
          '#92400E'
        );
        this.spawnSparkles(rightX, rightY - 36, '#FACC15', 14);
      });
    }
  }

  /** Inner Solar System & Robotic Missions World (Region 23) clickable environmental toys:
   *  Tappable Parker Solar Probe heat-shield dimmer, Apollo LOR lunar spinner,
   *  clickable Ingenuity takeoff pad hopping across the crater, bobbing Comet 67P frosty jet puffer,
   *  mini DSN radio dish pinging Voyager/Mars beeps, Shackleton eternal-light relay,
   *  Roche-limit moon squeezer bursting into glittery rings, JWST golden mirror unfold-on-tap demo,
   *  and DSOC optical-laser fleet command beacon! */
  private buildInnerSolarSystemDistrictToys(d: RegionDef['districts'][number]): void {
    const leftX = d.startX + 78;
    const leftY = 696;
    const rightX = d.endX - 78;
    const rightY = 696;

    if (d.id === 1) {
      // Tappable Parker Solar Probe Heat-Shield Dimmer!
      const parkerRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const plasmaGlow = this.add.circle(0, -10, 32, 0xf59e0b, 0.35);
      const shieldG = this.add.graphics();
      shieldG.fillStyle(0x334155, 1);
      shieldG.lineStyle(3.5, 0x2b2336, 1);
      shieldG.fillRoundedRect(-24, -18, 48, 12, 5);
      shieldG.strokeRoundedRect(-24, -18, 48, 12, 5);
      shieldG.fillStyle(0xf59e0b, 1);
      shieldG.fillRect(-20, -21, 40, 4);
      // Probe bus tucked safely in cool shadow behind carbon shield
      shieldG.fillStyle(0xe2e8f0, 1);
      shieldG.fillRoundedRect(-12, -6, 24, 24, 5);
      shieldG.strokeRoundedRect(-12, -6, 24, 24, 5);
      shieldG.fillStyle(0x38bdf8, 1);
      shieldG.fillCircle(0, 6, 6);
      parkerRoot.add([plasmaGlow, shieldG]);
      parkerRoot.setSize(72, 72);
      parkerRoot.setInteractive({ useHandCursor: true });
      const levels: Array<[number, number, string]> = [
        [0.18, 0.85, '☀️ Heat Shield Dimmer: Low Corona Flux — Instruments Cozy at 29°C!'],
        [0.45, 1.12, '☀️ Perihelion Dip! 1,400°C Outside, Room Temp Behind Carbon Shield!'],
        [0.75, 1.35, '🔥 Max Corona Touch! 11.4-cm Carbon-Composite Shield Holding Strong!'],
      ];
      let pIdx = 0;
      parkerRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        pIdx = (pIdx + 1) % levels.length;
        const [alpha, scale, msg] = levels[pIdx];
        this.audio.playBeakerClink(1.0 + pIdx * 0.15);
        this.tweens.add({ targets: plasmaGlow, alpha, scale, duration: 240, ease: 'Sine.easeOut' });
        this.showFloatingToast(leftX, leftY - 92, msg, '#FFFBEB', '#B45309');
        this.spawnSparkles(leftX, leftY - 32, '#F59E0B', 10);
      });
    } else if (d.id === 2) {
      // Spinning Near-Side Mare vs. Far-Side Highlands Globe + Apollo LOR Dock
      const moonRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const mg = this.add.graphics();
      mg.fillStyle(0xe2e8f0, 1);
      mg.lineStyle(3.5, 0x2b2336, 1);
      mg.fillCircle(0, 0, 22);
      mg.strokeCircle(0, 0, 22);
      mg.fillStyle(0x475569, 0.85);
      mg.fillCircle(-6, -4, 7);
      mg.fillCircle(7, 5, 5);
      mg.fillCircle(-2, 9, 4);
      const lm = this.add.circle(26, -14, 6, 0xfacc15).setStrokeStyle(2.5, 0x2b2336);
      moonRoot.add([mg, lm]);
      moonRoot.setSize(72, 70);
      moonRoot.setInteractive({ useHandCursor: true });
      let farSide = false;
      moonRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        farSide = !farSide;
        this.audio.playPop(true);
        this.tweens.add({ targets: moonRoot, angle: farSide ? 180 : 0, duration: 360, ease: 'Back.easeOut' });
        this.showFloatingToast(
          leftX,
          leftY - 92,
          farSide
            ? '🌕 Far-Side Highlands! Thick Pale Cratered Crust & South Pole–Aitken Basin!'
            : '🌙 Near-Side Maria & Apollo LOR Dock! Dark Basalt Seas Locked Toward Earth!',
          '#F8FAFC',
          '#1D4ED8'
        );
        this.spawnSparkles(leftX, leftY - 24, '#38BDF8', 10);
      });
    } else if (d.id === 3) {
      // Clickable Ingenuity Mars Helicopter Takeoff Pad that hops across the crater!
      const padRoot = this.add.container(leftX, leftY - 8).setDepth(12);
      const pg = this.add.graphics();
      pg.fillStyle(0x7c2d12, 1);
      pg.lineStyle(3, 0x2b2336, 1);
      pg.fillEllipse(0, 8, 64, 20);
      pg.strokeEllipse(0, 8, 64, 20);
      pg.fillStyle(0xfed7aa, 0.85);
      pg.fillEllipse(0, 8, 34, 10);
      padRoot.add(pg);

      const heli = this.add.container(0, -8);
      const hg = this.add.graphics();
      // Landing legs
      hg.lineStyle(2.5, 0x2b2336, 1);
      hg.lineBetween(-8, 4, -14, 14);
      hg.lineBetween(8, 4, 14, 14);
      // Golden foil fuselage box
      hg.fillStyle(0xf59e0b, 1);
      hg.fillRoundedRect(-10, -8, 20, 14, 4);
      hg.strokeRoundedRect(-10, -8, 20, 14, 4);
      // Solar panel cap
      hg.fillStyle(0x1d4ed8, 1);
      hg.fillRoundedRect(-12, -24, 24, 5, 2);
      hg.strokeRoundedRect(-12, -24, 24, 5, 2);
      // Coaxial carbon rotor blades
      hg.fillStyle(0xe2e8f0, 1);
      hg.fillRoundedRect(-24, -18, 48, 4, 2);
      hg.fillRoundedRect(-20, -13, 40, 4, 2);
      heli.add(hg);
      padRoot.add(heli);
      padRoot.setSize(76, 74);
      padRoot.setInteractive({ useHandCursor: true });
      let hoppedRight = false;
      padRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        hoppedRight = !hoppedRight;
        this.audio.playStickerChime(false);
        this.tweens.add({
          targets: heli,
          x: hoppedRight ? 26 : -26,
          y: -48,
          duration: 320,
          ease: 'Sine.easeOut',
          onComplete: () => {
            this.tweens.add({
              targets: heli,
              y: -8,
              duration: 280,
              ease: 'Bounce.easeOut',
            });
          },
        });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          '🚁 Ingenuity Takeoff! 2,500+ RPM Carbon Blades Hopping Jezero Crater!',
          '#FFF7ED',
          '#C2410C'
        );
        this.spawnSparkles(leftX, leftY - 26, '#FB923C', 10);
      });
    } else if (d.id === 4) {
      // Bobbing Rubber-Duck Comet 67P Puffing Frosty Sublimation Jets!
      const cometRoot = this.add.container(leftX, leftY - 24).setDepth(12);
      const cg = this.add.graphics();
      cg.fillStyle(0x475569, 1);
      cg.lineStyle(3.5, 0x2b2336, 1);
      // Bi-lobed rubber-duck shape
      cg.fillEllipse(-8, 6, 30, 22);
      cg.strokeEllipse(-8, 6, 30, 22);
      cg.fillEllipse(12, -8, 22, 18);
      cg.strokeEllipse(12, -8, 22, 18);
      cg.fillStyle(0x94a3b8, 1);
      cg.fillCircle(-12, 4, 4);
      cg.fillCircle(14, -10, 3);
      cometRoot.add(cg);
      cometRoot.setSize(70, 68);
      cometRoot.setInteractive({ useHandCursor: true });
      cometRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playBubble();
        this.tweens.add({ targets: cometRoot, y: leftY - 38, angle: -12, duration: 220, yoyo: true, ease: 'Sine.easeInOut' });
        for (let i = 0; i < 8; i++) {
          this.spawnParticle(
            leftX + 10,
            leftY - 32,
            Phaser.Math.Between(30, 95),
            Phaser.Math.Between(-90, -30),
            0x38bdf8,
            5,
            0.7
          );
        }
        this.showFloatingToast(
          leftX,
          leftY - 94,
          '☄️ Comet 67P Frosty Jet! Sublimating Ice Plumes in Microgravity!',
          '#ECFEFF',
          '#0E7490'
        );
      });
    } else if (d.id === 5) {
      // Mini Deep Space Network (DSN) Radio Dish that pings Voyager/Mars beeps!
      const dsnRoot = this.add.container(leftX, leftY - 18).setDepth(12);
      const dg = this.add.graphics();
      dg.fillStyle(0x334155, 1);
      dg.lineStyle(3, 0x2b2336, 1);
      dg.fillRoundedRect(-12, 2, 24, 22, 5);
      dg.strokeRoundedRect(-12, 2, 24, 22, 5);
      const dish = this.add.container(0, -4);
      const dishG = this.add.graphics();
      dishG.fillStyle(0xf8fafc, 1);
      dishG.lineStyle(3.5, 0x2b2336, 1);
      dishG.beginPath();
      dishG.arc(0, 0, 24, Math.PI * 0.85, Math.PI * 2.15);
      dishG.closePath();
      dishG.fillPath();
      dishG.strokePath();
      dishG.fillStyle(0x38bdf8, 1);
      dishG.fillCircle(0, -14, 5);
      dish.add(dishG);
      const pingRing = this.add.circle(0, -18, 10, 0x38bdf8, 0).setStrokeStyle(3, 0x38bdf8, 0.9);
      pingRing.setScale(0.2);
      pingRing.setAlpha(0);
      dsnRoot.add([dg, dish, pingRing]);
      dsnRoot.setSize(74, 74);
      dsnRoot.setInteractive({ useHandCursor: true });
      const relays = [
        '📡 DSN Goldstone Ping! Voyager 1 Whisper Locked (20 Billion× Fainter Than a Watch)!',
        '📡 DSN Madrid Handover! Receiving High-Gain Mars Rover Telemetry!',
        '📡 DSN Canberra Lock! Deep-Space 70-Meter Dish Tracking Outer Fleet!',
      ];
      let rIdx = 0;
      dsnRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        rIdx = (rIdx + 1) % relays.length;
        this.audio.playBeakerClink(1.35);
        this.tweens.add({ targets: dish, angle: rIdx % 2 === 0 ? -18 : 18, duration: 240, ease: 'Sine.easeOut' });
        pingRing.setScale(0.4).setAlpha(0.95);
        this.tweens.add({ targets: pingRing, scale: 2.8, alpha: 0, duration: 520, ease: 'Quad.easeOut' });
        this.showFloatingToast(leftX, leftY - 96, relays[rIdx], '#EEF2FF', '#3730A3');
        this.spawnSparkles(leftX, leftY - 34, '#38BDF8', 10);
      });
    } else if (d.id === 6) {
      // Shackleton Crater Eternal-Light Relay & Torino Asteroid Radar!
      const relayRoot = this.add.container(leftX, leftY - 18).setDepth(12);
      const rg = this.add.graphics();
      rg.fillStyle(0x115e59, 1);
      rg.lineStyle(3, 0x2b2336, 1);
      rg.fillRoundedRect(-10, -20, 20, 42, 5);
      rg.strokeRoundedRect(-10, -20, 20, 42, 5);
      const beacon = this.add.circle(0, -26, 11, 0xfef08a).setStrokeStyle(3, 0x2b2336);
      relayRoot.add([rg, beacon]);
      relayRoot.setSize(68, 76);
      relayRoot.setInteractive({ useHandCursor: true });
      relayRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playPrismRainbow();
        this.tweens.add({ targets: beacon, scale: 1.45, duration: 200, yoyo: true, ease: 'Back.easeOut' });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          '🧊 Shackleton Rim Relay Online! Beaming 90% Sunlit Power to -240°C Ice Floor!',
          '#F0FDFA',
          '#0F766E'
        );
        this.spawnSparkles(leftX, leftY - 40, '#FEF08A', 12);
      });
    } else if (d.id === 7) {
      // Left: Roche-Limit Moon Squeezer that bursts into glittery rings on tap!
      const rocheRoot = this.add.container(leftX, leftY - 24).setDepth(12);
      const planet = this.add.circle(0, 0, 16, 0x6366f1).setStrokeStyle(3, 0x2b2336);
      const moonOrb = this.add.circle(24, -12, 8, 0xe2e8f0).setStrokeStyle(2.5, 0x2b2336);
      const ringBand = this.add.graphics();
      ringBand.lineStyle(4, 0xfacc15, 0.9);
      ringBand.strokeEllipse(0, 0, 62, 20);
      ringBand.lineStyle(2.5, 0x38bdf8, 0.85);
      ringBand.strokeEllipse(0, 0, 74, 24);
      ringBand.setAlpha(0);
      rocheRoot.add([ringBand, planet, moonOrb]);
      rocheRoot.setSize(80, 72);
      rocheRoot.setInteractive({ useHandCursor: true });
      let ringed = false;
      rocheRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        ringed = !ringed;
        this.audio.playStickerChime(true);
        if (ringed) {
          this.tweens.add({ targets: moonOrb, x: 0, y: 0, scale: 0.1, alpha: 0, duration: 220 });
          this.tweens.add({ targets: ringBand, alpha: 1, duration: 300, delay: 140 });
          this.spawnSparkles(leftX, leftY - 24, '#FACC15', 16);
          this.showFloatingToast(
            leftX,
            leftY - 94,
            '🪐 Roche Limit Crossed! Tidal Pull Shredded the Moon into Glittery Rings!',
            '#FAF5FF',
            '#6B21A8'
          );
        } else {
          this.tweens.add({ targets: ringBand, alpha: 0, duration: 200 });
          this.tweens.add({ targets: moonOrb, x: 24, y: -12, scale: 1, alpha: 1, duration: 280, ease: 'Back.easeOut' });
          this.showFloatingToast(
            leftX,
            leftY - 94,
            '🌙 Moon Restored Outside Roche Limit! Tap Again to Squeeze Into Rings!',
            '#EEF2FF',
            '#3730A3'
          );
        }
      });

      // Right: JWST Golden Mirror Unfold-on-Tap Demo!
      const jwstRoot = this.add.container(rightX, rightY - 24).setDepth(12);
      const centerHex = this.add.graphics();
      centerHex.fillStyle(0xfacc15, 1);
      centerHex.lineStyle(3, 0x2b2336, 1);
      centerHex.fillCircle(0, 0, 10);
      centerHex.strokeCircle(0, 0, 10);
      const petals: Phaser.GameObjects.Arc[] = [];
      for (let i = 0; i < 6; i++) {
        const p = this.add.circle(0, 0, 9, 0xeab308).setStrokeStyle(2.5, 0x2b2336);
        petals.push(p);
      }
      jwstRoot.add([...petals, centerHex]);
      jwstRoot.setSize(80, 80);
      jwstRoot.setInteractive({ useHandCursor: true });
      let unfolded = false;
      jwstRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        unfolded = !unfolded;
        this.audio.playPrismRainbow();
        petals.forEach((p, idx) => {
          const ang = (Math.PI / 3) * idx;
          this.tweens.add({
            targets: p,
            x: unfolded ? Math.cos(ang) * 19 : 0,
            y: unfolded ? Math.sin(ang) * 19 : 0,
            duration: 320,
            ease: 'Back.easeOut',
          });
        });
        this.showFloatingToast(
          rightX,
          rightY - 96,
          unfolded
            ? '🔭 JWST Golden Hexagons Unfolded at L2! Catching Ancient Infrared Starlight!'
            : '🔭 JWST Mirrors Folded for Launch! Tap to Deploy Golden Hexagons!',
          '#FEFCE8',
          '#A16207'
        );
        this.spawnSparkles(rightX, rightY - 24, '#FACC15', 14);
      });
    } else if (d.id === 8) {
      // DSOC Interplanetary Laser Beam & Astrum Fleet Command Beacon!
      const laserRoot = this.add.container(rightX, rightY - 22).setDepth(12);
      const lg = this.add.graphics();
      lg.fillStyle(0x1e1b4b, 1);
      lg.lineStyle(3.5, 0x2b2336, 1);
      lg.fillRoundedRect(-18, -12, 36, 34, 7);
      lg.strokeRoundedRect(-18, -12, 36, 34, 7);
      lg.fillStyle(0xf59e0b, 1);
      lg.fillRect(-12, -6, 24, 8);
      const emitter = this.add.circle(0, -18, 9, 0x06b6d4).setStrokeStyle(3, 0x2b2336);
      const beam = this.add.rectangle(0, -56, 6, 72, 0x22d3ee, 0);
      laserRoot.add([beam, lg, emitter]);
      laserRoot.setSize(72, 82);
      laserRoot.setInteractive({ useHandCursor: true });
      laserRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(true);
        beam.setAlpha(0.95);
        this.tweens.add({ targets: beam, alpha: 0, scaleX: 2.2, duration: 480, onComplete: () => beam.setScale(1) });
        this.tweens.add({ targets: emitter, scale: 1.4, duration: 160, yoyo: true });
        this.showFloatingToast(
          rightX,
          rightY - 102,
          '🔦 DSOC Optical Laser Locked! 100× Deep-Space Data Rate Across the Inner System!',
          '#ECFEFF',
          '#155E75'
        );
        this.spawnSparkles(rightX, rightY - 40, '#22D3EE', 14);
      });
    }
  }

  /** Economics, Science History & World History World (Region 22) clickable environmental toys:
   *  Tappable supply-demand seesaw, Eisenhower priority board, bouncing Newton apple,
   *  Photo 51 X-ray lightbox & Galapagos finch, Wayang Kulit shadow-puppet lamp,
   *  Mongol Yam pony, clickable Gutenberg press, Watt steam whistle, Harlem jazz cat,
   *  and 21st-Century Knowledge City celebration chime! */
  private buildEconScienceHistoryDistrictToys(d: RegionDef['districts'][number]): void {
    const leftX = d.startX + 78;
    const leftY = 696;
    const rightX = d.endX - 78;
    const rightY = 696;

    if (d.id === 1) {
      // Tappable Supply-Demand Seesaw that flips market prices!
      const seesawRoot = this.add.container(leftX, leftY - 18).setDepth(12);
      const baseG = this.add.graphics();
      baseG.fillStyle(0x92400e, 1);
      baseG.lineStyle(3, 0x2b2336, 1);
      baseG.fillTriangle(-14, 16, 14, 16, 0, -4);
      baseG.strokeTriangle(-14, 16, 14, 16, 0, -4);
      const beam = this.add.container(0, -4);
      const bg = this.add.graphics();
      bg.fillStyle(0xf59e0b, 1);
      bg.lineStyle(3, 0x2b2336, 1);
      bg.fillRoundedRect(-30, -4, 60, 8, 4);
      bg.strokeRoundedRect(-30, -4, 60, 8, 4);
      bg.fillStyle(0xe85d4a, 1);
      bg.fillCircle(-24, -10, 9);
      bg.strokeCircle(-24, -10, 9);
      bg.fillStyle(0x0d9488, 1);
      bg.fillCircle(24, -10, 9);
      bg.strokeCircle(24, -10, 9);
      beam.add(bg);
      seesawRoot.add([baseG, beam]);
      seesawRoot.setSize(72, 64);
      seesawRoot.setInteractive({ useHandCursor: true });
      const states: Array<[number, string]> = [
        [-18, '⚖️ Demand Surge! Prices Rising & Queues Forming!'],
        [0, '⚖️ Market Equilibrium! Supply Matches Demand!'],
        [18, '⚖️ Harvest Surplus! Clearance Prices Dropping!'],
      ];
      let sIdx = 1;
      seesawRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        sIdx = (sIdx + 1) % states.length;
        const [angle, msg] = states[sIdx];
        this.audio.playBeakerClink(1.15);
        this.tweens.add({ targets: beam, angle, duration: 200, ease: 'Back.easeOut' });
        this.showFloatingToast(leftX, leftY - 88, msg, '#FFF5F3', '#B91C1C');
        this.spawnSparkles(leftX, leftY - 24, '#E85D4A', 10);
      });
    } else if (d.id === 2) {
      // Magnetic Eisenhower Priority Board
      const boardRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const bg = this.add.graphics();
      bg.fillStyle(0xffffff, 1);
      bg.lineStyle(3.5, 0x2b2336, 1);
      bg.fillRoundedRect(-26, -24, 52, 48, 8);
      bg.strokeRoundedRect(-26, -24, 52, 48, 8);
      bg.fillStyle(0xe85d4a, 1);
      bg.fillRoundedRect(-21, -19, 19, 17, 4);
      bg.fillStyle(0x0d9488, 1);
      bg.fillRoundedRect(2, -19, 19, 17, 4);
      bg.fillStyle(0xf59e0b, 1);
      bg.fillRoundedRect(-21, 2, 19, 17, 4);
      bg.fillStyle(0x94a3b8, 1);
      bg.fillRoundedRect(2, 2, 19, 17, 4);
      const magnet = this.add.circle(11, -10, 6, 0xfef08a).setStrokeStyle(2.5, 0x2b2336);
      boardRoot.add([bg, magnet]);
      boardRoot.setSize(68, 66);
      boardRoot.setInteractive({ useHandCursor: true });
      const quads: Array<[number, number, string]> = [
        [11, -10, '📅 Q2 Deep Work Guarded! High-Impact Strategy First!'],
        [-11, -10, '🤝 Q1 Urgent & Important! Resolving Win-Win Deal!'],
        [-11, 10, '💬 Q3 Delegate Noisy Pings! Protecting Focus!'],
        [11, 10, '✨ Q4 Trivial Distractions Cleared!'],
      ];
      let qIdx = 0;
      boardRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        qIdx = (qIdx + 1) % quads.length;
        const [mx, my, msg] = quads[qIdx];
        this.audio.playPop(true);
        this.tweens.add({ targets: magnet, x: mx, y: my, duration: 180, ease: 'Back.easeOut' });
        this.showFloatingToast(leftX, leftY - 88, msg, '#F0FDFA', '#115E59');
        this.spawnSparkles(leftX, leftY - 24, '#0D9488', 10);
      });
    } else if (d.id === 3) {
      // Bouncing Newton Apple & Brass Astrolabe
      const appleRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const ag = this.add.graphics();
      ag.fillStyle(0xe85d4a, 1);
      ag.lineStyle(3.5, 0x2b2336, 1);
      ag.fillCircle(0, 4, 18);
      ag.strokeCircle(0, 4, 18);
      ag.fillStyle(0x22c55e, 1);
      ag.fillEllipse(8, -15, 14, 7);
      ag.strokeEllipse(8, -15, 14, 7);
      ag.fillStyle(0x78350f, 1);
      ag.fillRect(-2, -18, 4, 9);
      appleRoot.add(ag);
      appleRoot.setSize(60, 66);
      appleRoot.setInteractive({ useHandCursor: true });
      appleRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playPrismRainbow();
        this.tweens.add({
          targets: appleRoot,
          y: leftY - 56,
          duration: 180,
          yoyo: true,
          ease: 'Bounce.easeOut',
        });
        this.showFloatingToast(
          leftX,
          leftY - 90,
          '🍎 Universal Gravity! F = Gm₁m₂/r² pulls apples & orbits moons!',
          '#FFFBEB',
          '#92400E'
        );
        this.spawnSparkles(leftX, leftY - 24, '#F59E0B', 12);
      });
    } else if (d.id === 4) {
      // Photo 51 X-Ray Lightbox + Fluttering Galapagos Finch
      const xrayRoot = this.add.container(leftX, leftY - 24).setDepth(12);
      const xg = this.add.graphics();
      xg.fillStyle(0x0f172a, 1);
      xg.lineStyle(3.5, 0x2b2336, 1);
      xg.fillRoundedRect(-26, -24, 52, 48, 8);
      xg.strokeRoundedRect(-26, -24, 52, 48, 8);
      xg.lineStyle(4, 0x38bdf8, 1);
      xg.lineBetween(-15, -15, 15, 15);
      xg.lineBetween(15, -15, -15, 15);
      xg.fillStyle(0xfef08a, 1);
      xg.fillCircle(0, 0, 5);
      xrayRoot.add(xg);
      xrayRoot.setSize(66, 66);
      xrayRoot.setInteractive({ useHandCursor: true });
      xrayRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playAtpSparkle();
        this.tweens.add({ targets: xrayRoot, scale: 1.18, duration: 130, yoyo: true });
        this.showFloatingToast(
          leftX,
          leftY - 88,
          '🧬 Photo 51 Captured! Rosalind Franklin’s X-Ray Reveals the Double Helix!',
          '#ECFDF5',
          '#065F46'
        );
        this.spawnSparkles(leftX, leftY - 24, '#38BDF8', 12);
      });

      // Fluttering Galapagos Finch companion on the right side
      const finchRoot = this.add.container(rightX, rightY - 26).setDepth(12);
      const fg = this.add.graphics();
      fg.fillStyle(0x10b981, 1);
      fg.lineStyle(3, 0x2b2336, 1);
      fg.fillEllipse(0, 0, 34, 24);
      fg.strokeEllipse(0, 0, 34, 24);
      fg.fillStyle(0xf59e0b, 1);
      fg.fillTriangle(14, -4, 26, 2, 14, 7);
      fg.strokeTriangle(14, -4, 26, 2, 14, 7);
      fg.fillStyle(0xffffff, 1);
      fg.fillCircle(6, -4, 4);
      fg.fillStyle(0x2b2336, 1);
      fg.fillCircle(7, -4, 2);
      finchRoot.add(fg);
      finchRoot.setSize(64, 54);
      finchRoot.setInteractive({ useHandCursor: true });
      finchRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playPollenPuff();
        this.tweens.add({ targets: finchRoot, y: rightY - 52, duration: 180, yoyo: true, ease: 'Sine.easeOut' });
        this.showFloatingToast(
          rightX,
          rightY - 90,
          '🐦 Galapagos Finch Flutters! Beak shape adapted to island seeds!',
          '#ECFDF5',
          '#065F46'
        );
        this.spawnSparkles(rightX, rightY - 30, '#10B981', 10);
      });
    } else if (d.id === 5) {
      // Wayang Kulit Shadow-Puppet Lamp that projects dancing silhouettes!
      const lampRoot = this.add.container(leftX, leftY - 24).setDepth(12);
      const lg = this.add.graphics();
      lg.fillStyle(0xfef08a, 1);
      lg.lineStyle(3.5, 0x2b2336, 1);
      lg.fillRoundedRect(-28, -24, 56, 46, 10);
      lg.strokeRoundedRect(-28, -24, 56, 46, 10);
      const puppet = this.add.container(0, 0);
      const pg = this.add.graphics();
      pg.fillStyle(0x2b2336, 1);
      pg.fillCircle(0, -8, 7);
      pg.fillTriangle(-12, 14, 12, 14, 0, -3);
      pg.lineStyle(3, 0x2b2336, 1);
      pg.lineBetween(-16, -2, 16, 4);
      puppet.add(pg);
      lampRoot.add([lg, puppet]);
      lampRoot.setSize(72, 66);
      lampRoot.setInteractive({ useHandCursor: true });
      lampRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playTempleBell();
        this.tweens.add({
          targets: puppet,
          angle: 16,
          scaleX: 1.15,
          duration: 140,
          yoyo: true,
          repeat: 2,
          ease: 'Sine.easeInOut',
        });
        this.showFloatingToast(
          leftX,
          leftY - 88,
          '🎭 Wayang Kulit Lamp Lit! Dancing shadow silhouettes tell an epic tale!',
          '#FAF5FF',
          '#6B21A8'
        );
        this.spawnSparkles(leftX, leftY - 24, '#FACC15', 12);
      });
    } else if (d.id === 6) {
      // Silk Road Compass & Trotting Mongol Yam Pony!
      const ponyRoot = this.add.container(leftX, leftY - 18).setDepth(12);
      const pg = this.add.graphics();
      pg.fillStyle(0xb45309, 1);
      pg.lineStyle(3, 0x2b2336, 1);
      pg.fillRoundedRect(-22, -10, 40, 20, 8);
      pg.strokeRoundedRect(-22, -10, 40, 20, 8);
      pg.fillCircle(18, -14, 10);
      pg.strokeCircle(18, -14, 10);
      pg.fillStyle(0xfef08a, 1);
      pg.fillRoundedRect(-8, -14, 16, 9, 3);
      pg.strokeRoundedRect(-8, -14, 16, 9, 3);
      pg.fillStyle(0x78350f, 1);
      pg.fillRect(-16, 10, 6, 12);
      pg.fillRect(8, 10, 6, 12);
      ponyRoot.add(pg);
      ponyRoot.setSize(70, 62);
      ponyRoot.setInteractive({ useHandCursor: true });
      ponyRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playPop(true);
        this.tweens.add({
          targets: ponyRoot,
          x: leftX + 26,
          y: leftY - 26,
          duration: 160,
          yoyo: true,
          repeat: 1,
          ease: 'Sine.easeInOut',
        });
        this.showFloatingToast(
          leftX,
          leftY - 88,
          '🐎 Mongol Yam Pony Galloping! Golden Paiza Relay Across the Silk Road!',
          '#FFF7ED',
          '#9A3412'
        );
        this.spawnSparkles(leftX, leftY - 22, '#F59E0B', 10);
      });
    } else if (d.id === 7) {
      // Clickable Gutenberg Press that stamps a mini newspaper!
      const pressRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const pg = this.add.graphics();
      pg.fillStyle(0x78350f, 1);
      pg.lineStyle(3.5, 0x2b2336, 1);
      pg.fillRoundedRect(-26, -24, 52, 48, 8);
      pg.strokeRoundedRect(-26, -24, 52, 48, 8);
      pg.fillStyle(0xfffbeb, 1);
      pg.fillRoundedRect(-18, -8, 36, 24, 4);
      pg.strokeRoundedRect(-18, -8, 36, 24, 4);
      const platen = this.add.rectangle(0, -14, 38, 10, 0x2563eb).setStrokeStyle(2.5, 0x2b2336);
      pressRoot.add([pg, platen]);
      pressRoot.setSize(70, 68);
      pressRoot.setInteractive({ useHandCursor: true });
      let edition = 0;
      pressRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        edition += 1;
        this.audio.playClayStamp();
        this.tweens.add({ targets: platen, y: 0, duration: 90, yoyo: true, ease: 'Quad.easeIn' });
        this.showFloatingToast(
          leftX,
          leftY - 88,
          `📰 Gutenberg Press CLACK! Mini Newspaper Edition #${edition} Printed!`,
          '#EFF6FF',
          '#1E3A8A'
        );
        this.spawnSparkles(leftX, leftY - 20, '#2563EB', 10);
      });

      // Mini Watt Steam Whistle that puffs cloud rings!
      const whistleRoot = this.add.container(rightX, rightY - 24).setDepth(12);
      const wg = this.add.graphics();
      wg.fillStyle(0xd97706, 1);
      wg.lineStyle(3.5, 0x2b2336, 1);
      wg.fillRoundedRect(-14, -26, 28, 42, 8);
      wg.strokeRoundedRect(-14, -26, 28, 42, 8);
      wg.fillStyle(0xfef08a, 1);
      wg.fillRoundedRect(-18, -10, 36, 8, 4);
      wg.strokeRoundedRect(-18, -10, 36, 8, 4);
      whistleRoot.add(wg);
      whistleRoot.setSize(62, 68);
      whistleRoot.setInteractive({ useHandCursor: true });
      whistleRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playSteamWhistle();
        this.tweens.add({ targets: whistleRoot, scaleY: 1.2, duration: 120, yoyo: true });
        for (let i = 0; i < 6; i++) {
          this.spawnParticle(
            rightX + Phaser.Math.Between(-12, 12),
            rightY - 50,
            Phaser.Math.Between(-20, 20),
            Phaser.Math.Between(-90, -150),
            0xffffff,
            8,
            0.9
          );
        }
        this.showFloatingToast(
          rightX,
          rightY - 92,
          '🚂 TOOT-TOOT! Watt Steam Whistle Puffing Cloud Rings!',
          '#F8FAFC',
          '#1E293B'
        );
      });
    } else if (d.id === 8) {
      // Cheerful Trumpet-Playing Harlem Jazz Cat!
      const catRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const cg = this.add.graphics();
      cg.fillStyle(0x334155, 1);
      cg.lineStyle(3.5, 0x2b2336, 1);
      cg.fillCircle(0, -4, 18);
      cg.strokeCircle(0, -4, 18);
      cg.fillTriangle(-16, -16, -6, -28, -2, -16);
      cg.fillTriangle(16, -16, 6, -28, 2, -16);
      cg.fillStyle(0xfef08a, 1);
      cg.fillCircle(-6, -6, 3.5);
      cg.fillCircle(6, -6, 3.5);
      // Brass trumpet
      cg.fillStyle(0xf59e0b, 1);
      cg.fillRoundedRect(10, 0, 18, 6, 3);
      cg.fillTriangle(26, -5, 34, 3, 26, 11);
      catRoot.add(cg);
      catRoot.setSize(74, 66);
      catRoot.setInteractive({ useHandCursor: true });
      catRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: catRoot, angle: -10, duration: 110, yoyo: true, repeat: 2 });
        this.showFloatingToast(
          leftX,
          leftY - 88,
          '🎷 ♪ ♫ Harlem Renaissance Jazz Cat Swinging a Golden Solo!',
          '#FEF3C7',
          '#78350F'
        );
        this.spawnSparkles(leftX + 20, leftY - 28, '#F59E0B', 12);
      });

      // 21st-Century Knowledge City Celebration Chime (CrashCourse 200-Game Finale!)
      const chimeRoot = this.add.container(rightX, rightY - 26).setDepth(12);
      const chg = this.add.graphics();
      chg.fillStyle(0xe85d4a, 1);
      chg.lineStyle(3.5, 0x2b2336, 1);
      chg.fillRoundedRect(-24, -26, 48, 12, 5);
      chg.strokeRoundedRect(-24, -26, 48, 12, 5);
      chg.fillStyle(0xf59e0b, 1);
      chg.fillRoundedRect(-16, -14, 8, 30, 4);
      chg.strokeRoundedRect(-16, -14, 8, 30, 4);
      chg.fillStyle(0x0d9488, 1);
      chg.fillRoundedRect(-4, -14, 8, 36, 4);
      chg.strokeRoundedRect(-4, -14, 8, 36, 4);
      chg.fillStyle(0x6366f1, 1);
      chg.fillRoundedRect(8, -14, 8, 26, 4);
      chg.strokeRoundedRect(8, -14, 8, 26, 4);
      chimeRoot.add(chg);
      chimeRoot.setSize(68, 74);
      chimeRoot.setInteractive({ useHandCursor: true });
      chimeRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(true);
        this.audio.playFirework();
        this.tweens.add({ targets: chimeRoot, angle: 12, duration: 100, yoyo: true, repeat: 3 });
        this.showFloatingToast(
          rightX,
          rightY - 94,
          '🏆 21st-Century Knowledge City Chime! 200 CrashCourse Games Complete!',
          '#FFF5F3',
          '#991B1B'
        );
        this.spawnSparkles(rightX, rightY - 40, '#FACC15', 16);
      });
    }
  }

  /** Mind, Society, Philosophy & Media World (Region 21) clickable environmental toys:
   *  Tappable Pavlov bell with floating music notes, clickable Gestalt rabbit-or-duck poster,
   *  glowing Weak-Tie community bridge, mini Ship of Theseus plank swapper, Stoic circle-of-control compass,
   *  IPA vocal-tract vowel pop-up, spin-to-plain-fact headline flipper, and starry REM sleep-wave owl! */
  private buildMindSocietyMediaDistrictToys(d: RegionDef['districts'][number]): void {
    const leftX = d.startX + 78;
    const leftY = 696;
    const rightX = d.endX - 78;
    const rightY = 696;

    if (d.id === 1) {
      // Tappable Pavlov Bell that rings with floating music notes!
      const bellRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const bg = this.add.graphics();
      bg.fillStyle(0x92400e, 1);
      bg.lineStyle(3.5, 0x2b2336, 1);
      bg.fillRoundedRect(-6, -34, 12, 16, 4);
      bg.strokeRoundedRect(-6, -34, 12, 16, 4);
      bg.fillStyle(0xf59e0b, 1);
      bg.fillCircle(0, -8, 22);
      bg.strokeCircle(0, -8, 22);
      bg.fillRoundedRect(-26, -2, 52, 16, 6);
      bg.strokeRoundedRect(-26, -2, 52, 16, 6);
      bg.fillStyle(0xfef08a, 1);
      bg.fillCircle(0, 16, 7);
      bg.strokeCircle(0, 16, 7);
      bellRoot.add(bg);
      bellRoot.setSize(68, 72);
      bellRoot.setInteractive({ useHandCursor: true });
      bellRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: bellRoot, angle: -24, duration: 90, yoyo: true, repeat: 2, ease: 'Sine.easeInOut' });
        this.showFloatingToast(
          leftX,
          leftY - 88,
          '🔔 ♪ ♫ Pavlov Bell Rang! Rescue Dog Wagging for a Treat!',
          '#FEF08A',
          '#0F766E'
        );
        this.spawnSparkles(leftX, leftY - 38, '#FACC15', 12);
      });
    } else if (d.id === 2) {
      // Clickable Gestalt Rabbit-or-Duck Poster that flips on tap!
      const posterRoot = this.add.container(leftX, leftY - 24).setDepth(12);
      const frame = this.add.graphics();
      frame.fillStyle(0xffffff, 1);
      frame.lineStyle(3.5, 0x2b2336, 1);
      frame.fillRoundedRect(-26, -28, 52, 56, 8);
      frame.strokeRoundedRect(-26, -28, 52, 56, 8);
      const glyph = this.add
        .text(0, -4, '🐇', { fontSize: '26px' })
        .setOrigin(0.5);
      const caption = this.add
        .text(0, 18, 'RABBIT?', {
          fontFamily: '"VarelaRound", sans-serif',
          fontSize: '9px',
          fontStyle: 'bold',
          color: '#2B2336',
        })
        .setOrigin(0.5);
      posterRoot.add([frame, glyph, caption]);
      posterRoot.setSize(66, 70);
      posterRoot.setInteractive({ useHandCursor: true });
      let isRabbit = true;
      posterRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        isRabbit = !isRabbit;
        this.audio.playPop(true);
        this.tweens.add({
          targets: posterRoot,
          scaleX: 0.1,
          duration: 100,
          yoyo: true,
          onYoyo: () => {
            glyph.setText(isRabbit ? '🐇' : '🦆');
            caption.setText(isRabbit ? 'RABBIT?' : 'DUCK!');
          },
        });
        this.showFloatingToast(
          leftX,
          leftY - 88,
          isRabbit ? '👁️ Gestalt Flip: Now you see the Rabbit!' : '👁️ Gestalt Flip: Same lines—now it’s a Duck!',
          '#FFFFFF',
          '#C2410C'
        );
        this.spawnSparkles(leftX, leftY - 28, '#F97316', 10);
      });
    } else if (d.id === 3) {
      // Glowing Weak-Tie Network Bridge & Third-Place Cafe Bell
      const netRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const ng = this.add.graphics();
      ng.lineStyle(4, 0x14b8a6, 1);
      ng.lineBetween(-20, -6, 20, -6);
      ng.lineBetween(-20, -6, 0, 14);
      ng.lineBetween(20, -6, 0, 14);
      ng.fillStyle(0xec4899, 1);
      ng.lineStyle(3, 0x2b2336, 1);
      ng.fillCircle(-20, -6, 10);
      ng.strokeCircle(-20, -6, 10);
      ng.fillStyle(0x0ea5e9, 1);
      ng.fillCircle(20, -6, 10);
      ng.strokeCircle(20, -6, 10);
      ng.fillStyle(0xfacc15, 1);
      ng.fillCircle(0, 14, 9);
      ng.strokeCircle(0, 14, 9);
      netRoot.add(ng);
      netRoot.setSize(68, 64);
      netRoot.setInteractive({ useHandCursor: true });
      netRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: netRoot, scale: 1.18, duration: 120, yoyo: true });
        this.showFloatingToast(
          leftX,
          leftY - 86,
          '🌉 Weak-Tie Bridge Lit! Two distant communities connected!',
          '#FDF2F8',
          '#BE185D'
        );
        this.spawnSparkles(leftX, leftY - 22, '#EC4899', 10);
      });
    } else if (d.id === 4) {
      // Mini Ship of Theseus that swaps colorful wooden planks on tap!
      const shipRoot = this.add.container(leftX, leftY - 18).setDepth(12);
      const hull = this.add.graphics();
      hull.fillStyle(0x92400e, 1);
      hull.lineStyle(3.5, 0x2b2336, 1);
      hull.fillRoundedRect(-30, -8, 60, 24, 8);
      hull.strokeRoundedRect(-30, -8, 60, 24, 8);
      hull.fillStyle(0xfef3c7, 1);
      hull.fillTriangle(-2, -36, -2, -10, 22, -14);
      hull.strokeTriangle(-2, -36, -2, -10, 22, -14);
      const plankA = this.add.rectangle(-16, 4, 16, 10, 0xd97706).setStrokeStyle(2, 0x2b2336);
      const plankB = this.add.rectangle(0, 4, 16, 10, 0xf59e0b).setStrokeStyle(2, 0x2b2336);
      const plankC = this.add.rectangle(16, 4, 16, 10, 0xfde68a).setStrokeStyle(2, 0x2b2336);
      shipRoot.add([hull, plankA, plankB, plankC]);
      shipRoot.setSize(72, 68);
      shipRoot.setInteractive({ useHandCursor: true });
      const plankPalette = [0xd97706, 0x14b8a6, 0xf43f5e, 0x6366f1, 0x10b981, 0xf59e0b];
      let swapCount = 0;
      shipRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        swapCount += 1;
        const target = swapCount % 3 === 1 ? plankA : swapCount % 3 === 2 ? plankB : plankC;
        target.setFillStyle(plankPalette[swapCount % plankPalette.length], 1);
        this.audio.playPop(false);
        this.tweens.add({ targets: shipRoot, y: leftY - 24, duration: 110, yoyo: true });
        this.showFloatingToast(
          leftX,
          leftY - 88,
          `⛵ Ship of Theseus: Plank #${swapCount} swapped—still the same ship?`,
          '#FEF3C7',
          '#92400E'
        );
        this.spawnSparkles(leftX, leftY - 20, '#F59E0B', 10);
      });
    } else if (d.id === 5) {
      // Stoic Circle-of-Control Compass
      const stoicRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const sg = this.add.graphics();
      sg.fillStyle(0xd1fae5, 1);
      sg.lineStyle(3.5, 0x2b2336, 1);
      sg.fillCircle(0, 0, 26);
      sg.strokeCircle(0, 0, 26);
      sg.fillStyle(0x10b981, 1);
      sg.fillCircle(0, 0, 14);
      sg.strokeCircle(0, 0, 14);
      const needle = this.add.rectangle(0, -6, 5, 16, 0xfef08a).setStrokeStyle(2, 0x2b2336);
      stoicRoot.add([sg, needle]);
      stoicRoot.setSize(64, 64);
      stoicRoot.setInteractive({ useHandCursor: true });
      stoicRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: needle, angle: needle.angle + 180, duration: 280, ease: 'Back.easeOut' });
        this.showFloatingToast(
          leftX,
          leftY - 86,
          '🧭 Stoic Compass: Focus on Your Effort & Response!',
          '#ECFDF5',
          '#047857'
        );
        this.spawnSparkles(leftX, leftY - 24, '#10B981', 10);
      });
    } else if (d.id === 6) {
      // Vocal-Tract Pop-Up that cycles playful IPA vowel shapes!
      const vowelRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const vg = this.add.graphics();
      vg.fillStyle(0xede9fe, 1);
      vg.lineStyle(3.5, 0x2b2336, 1);
      vg.fillRoundedRect(-28, -24, 56, 48, 12);
      vg.strokeRoundedRect(-28, -24, 56, 48, 12);
      const mouth = this.add.ellipse(0, -2, 22, 16, 0xec4899).setStrokeStyle(3, 0x2b2336);
      const ipaTxt = this.add
        .text(0, 15, '/a/', {
          fontFamily: '"VarelaRound", sans-serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#5B21B6',
        })
        .setOrigin(0.5);
      vowelRoot.add([vg, mouth, ipaTxt]);
      vowelRoot.setSize(68, 66);
      vowelRoot.setInteractive({ useHandCursor: true });
      const vowels: Array<[string, number, number, string]> = [
        ['/a/', 24, 20, 'Open Low Vowel /a/ ("ah")'],
        ['/i/', 28, 8, 'High Front Unrounded /i/ ("ee")'],
        ['/u/', 12, 12, 'High Back Rounded /u/ ("oo")'],
        ['/o/', 16, 16, 'Mid Back Rounded /o/ ("oh")'],
      ];
      let vIdx = 0;
      vowelRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        vIdx = (vIdx + 1) % vowels.length;
        const [sym, mw, mh, desc] = vowels[vIdx];
        mouth.setSize(mw, mh);
        ipaTxt.setText(sym);
        this.audio.playPop(true);
        this.tweens.add({ targets: vowelRoot, scale: 1.15, duration: 120, yoyo: true });
        this.showFloatingToast(leftX, leftY - 86, `🗣️ IPA Vocal Tract: ${desc}`, '#F5F3FF', '#5B21B6');
        this.spawnSparkles(leftX, leftY - 24, '#8B5CF6', 10);
      });
    } else if (d.id === 7) {
      // Spin-to-Plain-Fact Headline Flipper!
      const newsRoot = this.add.container(leftX, leftY - 24).setDepth(12);
      const ng = this.add.graphics();
      ng.fillStyle(0xe0f2fe, 1);
      ng.lineStyle(3.5, 0x2b2336, 1);
      ng.fillRoundedRect(-30, -24, 60, 48, 8);
      ng.strokeRoundedRect(-30, -24, 60, 48, 8);
      ng.fillStyle(0x0369a1, 1);
      ng.fillRoundedRect(-26, -20, 52, 12, 3);
      const modeTxt = this.add
        .text(0, 6, 'PR SPIN', {
          fontFamily: '"VarelaRound", sans-serif',
          fontSize: '10px',
          fontStyle: 'bold',
          color: '#0369A1',
        })
        .setOrigin(0.5);
      newsRoot.add([ng, modeTxt]);
      newsRoot.setSize(70, 66);
      newsRoot.setInteractive({ useHandCursor: true });
      let plainMode = false;
      newsRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        plainMode = !plainMode;
        this.audio.playPop(false);
        this.tweens.add({
          targets: newsRoot,
          scaleY: 0.12,
          duration: 100,
          yoyo: true,
          onYoyo: () => {
            modeTxt.setText(plainMode ? 'PLAIN FACT' : 'PR SPIN');
            modeTxt.setColor(plainMode ? '#047857' : '#0369A1');
          },
        });
        this.showFloatingToast(
          leftX,
          leftY - 88,
          plainMode
            ? '📰 Plain Fact: "Workforce Rightsizing" = Layoffs!'
            : '🗞️ PR Spin: "Strategic Workforce Rightsizing..."',
          '#FFFFFF',
          plainMode ? '#047857' : '#0369A1'
        );
        this.spawnSparkles(leftX, leftY - 24, plainMode ? '#10B981' : '#0EA5E9', 10);
      });
    } else {
      // District 8: Starry REM/NREM Sleep Observatory & Civic-Truth Owl Beacon
      const sleepRoot = this.add.container(leftX, leftY - 24).setDepth(12);
      const sg = this.add.graphics();
      sg.fillStyle(0x1e1b4b, 1);
      sg.lineStyle(3.5, 0xf43f5e, 1);
      sg.fillCircle(0, 0, 26);
      sg.strokeCircle(0, 0, 26);
      sg.fillStyle(0xfef08a, 1);
      sg.fillCircle(-4, -2, 11);
      sg.fillStyle(0x1e1b4b, 1);
      sg.fillCircle(2, -4, 9);
      sleepRoot.add(sg);
      sleepRoot.setSize(64, 64);
      sleepRoot.setInteractive({ useHandCursor: true });
      sleepRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(true);
        this.tweens.add({ targets: sleepRoot, scale: 1.2, duration: 140, yoyo: true });
        this.showFloatingToast(
          leftX,
          leftY - 88,
          '🌙 REM Sleep Observatory: Consolidating Memories & Insights!',
          '#FEF08A',
          '#312E81'
        );
        this.spawnSparkles(leftX, leftY - 28, '#FACC15', 14);
      });
    }

    // 2. Right roadside friendly Region 21 companion (Wise Civic Owl)
    const owl = this.add.container(rightX, rightY - 24).setDepth(12);
    const og = this.add.graphics();
    og.fillStyle(d.id % 2 === 0 ? 0xf43f5e : 0x14b8a6, 1);
    og.lineStyle(3.5, 0x2b2336, 1);
    og.fillCircle(0, 0, 22);
    og.strokeCircle(0, 0, 22);
    og.fillStyle(0xfef08a, 1);
    og.fillCircle(-8, -4, 7);
    og.strokeCircle(-8, -4, 7);
    og.fillCircle(8, -4, 7);
    og.strokeCircle(8, -4, 7);
    og.fillStyle(0x1e293b, 1);
    og.fillCircle(-8, -4, 3);
    og.fillCircle(8, -4, 3);
    og.fillStyle(0xf59e0b, 1);
    og.fillTriangle(-4, 4, 4, 4, 0, 10);
    owl.add(og);
    owl.setSize(56, 56);
    owl.setInteractive({ useHandCursor: true });
    owl.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      this.audio.playStickerChime(false);
      this.tweens.add({ targets: owl, y: rightY - 34, duration: 140, yoyo: true, ease: 'Back.easeOut' });
      this.showFloatingToast(
        rightX,
        rightY - 86,
        `🦉 Civic Owl: Welcome to ${d.shortName} (Region 21)!`,
        '#FEF08A',
        '#1E1B4B'
      );
      this.spawnSparkles(rightX, rightY - 26, '#FACC15', 10);
    });
  }

  /** Anatomy, Astronomy, Earth & Science World (Region 20) clickable environmental toys:
   *  Tappable knee-jerk reflex hammer, hemoglobin O2 pump, clickable Moon-phase crank that swings eclipses into view,
   *  mini volcano puffing rock-cycle crystals, bat-sonar squeak button, falsifiability stamp, Bayesian seesaw,
   *  and 1,000th-game confetti telescope — plus curious meerkat sentinels & waving lunar rovers! */
  private buildAnatomyAstronomyEarthDistrictToys(d: RegionDef['districts'][number]): void {
    const leftX = d.startX + 78;
    const leftY = 696;
    const rightX = d.endX - 78;
    const rightY = 696;

    // 1. Left roadside interactive Region 20 toy tailored per district
    if (d.id === 1) {
      // Tappable Knee-Jerk Reflex Hammer!
      const reflexRoot = this.add.container(leftX, leftY - 20).setDepth(12);
      const stand = this.add.graphics();
      stand.fillStyle(0xffe4e6, 1);
      stand.lineStyle(3.5, 0x2b2336, 1);
      stand.fillRoundedRect(-26, -12, 52, 34, 10);
      stand.strokeRoundedRect(-26, -12, 52, 34, 10);
      // Kickable lower leg + knee cap
      const leg = this.add.container(6, -2);
      const lg = this.add.graphics();
      lg.fillStyle(0xf43f5e, 1);
      lg.lineStyle(3, 0x2b2336, 1);
      lg.fillRoundedRect(-6, 0, 12, 26, 5);
      lg.strokeRoundedRect(-6, 0, 12, 26, 5);
      lg.fillStyle(0xfef08a, 1);
      lg.fillCircle(0, 0, 7);
      lg.strokeCircle(0, 0, 7);
      leg.add(lg);
      // Cute triangular rubber reflex hammer
      const hammer = this.add.container(-16, -24);
      const hg = this.add.graphics();
      hg.fillStyle(0x94a3b8, 1);
      hg.lineStyle(3, 0x2b2336, 1);
      hg.fillRoundedRect(-3, -4, 6, 26, 3);
      hg.strokeRoundedRect(-3, -4, 6, 26, 3);
      hg.fillStyle(0x14b8a6, 1);
      hg.beginPath();
      hg.moveTo(-12, -10);
      hg.lineTo(14, -4);
      hg.lineTo(-12, 4);
      hg.closePath();
      hg.fillPath();
      hg.strokePath();
      hammer.add(hg);

      reflexRoot.add([stand, leg, hammer]);
      reflexRoot.setSize(72, 74);
      reflexRoot.setInteractive({ useHandCursor: true });
      reflexRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playPop(true);
        this.tweens.add({ targets: hammer, angle: 42, duration: 110, yoyo: true, ease: 'Back.easeOut' });
        this.tweens.add({ targets: leg, angle: -58, duration: 170, delay: 80, yoyo: true, ease: 'Back.easeOut' });
        this.showFloatingToast(
          leftX,
          leftY - 88,
          '🔨 Knee-Jerk Reflex Hammer: Instant Spinal Arc Kick!',
          '#FEF08A',
          '#BE123C'
        );
        this.spawnSparkles(leftX + 6, leftY - 22, '#FACC15', 10);
      });
    } else if (d.id === 2) {
      // Hemoglobin O2 Bohr-Effect Mixer Pump
      const pumpRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const pg = this.add.graphics();
      pg.fillStyle(0x14b8a6, 1);
      pg.lineStyle(3.5, 0x2b2336, 1);
      pg.fillRoundedRect(-24, -22, 48, 44, 12);
      pg.strokeRoundedRect(-24, -22, 48, 44, 12);
      const rbc = this.add.circle(0, 0, 13, 0xef4444, 1).setStrokeStyle(3, 0x2b2336);
      const o2Lbl = this.add
        .text(0, 0, 'O₂', {
          fontFamily: '"VarelaRound", sans-serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#FFFFFF',
        })
        .setOrigin(0.5);
      pumpRoot.add([pg, rbc, o2Lbl]);
      pumpRoot.setSize(66, 66);
      pumpRoot.setInteractive({ useHandCursor: true });
      let lungMode = true;
      pumpRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        lungMode = !lungMode;
        rbc.setFillStyle(lungMode ? 0xef4444 : 0x0ea5e9, 1);
        this.audio.playBubble(5);
        this.tweens.add({ targets: pumpRoot, scale: 1.18, duration: 130, yoyo: true });
        this.showFloatingToast(
          leftX,
          leftY - 84,
          lungMode ? '🫁 Lungs: Hemoglobin Locks Onto O₂!' : '💪 Warm Muscle (Bohr Effect): O₂ Delivered!',
          '#FFFFFF',
          lungMode ? '#991B1B' : '#0369A1'
        );
        this.spawnSparkles(leftX, leftY - 26, lungMode ? '#F43F5E' : '#38BDF8', 10);
      });
    } else if (d.id === 3) {
      // Clickable Moon-Phase Crank that swings eclipses into view!
      const crankRoot = this.add.container(leftX, leftY - 24).setDepth(12);
      const orbitBg = this.add.graphics();
      orbitBg.fillStyle(0x1e1b4b, 1);
      orbitBg.lineStyle(3.5, 0xfacc15, 1);
      orbitBg.fillCircle(0, 0, 28);
      orbitBg.strokeCircle(0, 0, 28);
      // Earth at center
      orbitBg.fillStyle(0x38bdf8, 1);
      orbitBg.fillCircle(0, 0, 9);
      orbitBg.fillStyle(0x22c55e, 1);
      orbitBg.fillCircle(-2, -2, 4);
      // Orbiting Moon arm
      const moonArm = this.add.container(0, 0);
      const mg = this.add.graphics();
      mg.lineStyle(2.5, 0xfef08a, 0.7);
      mg.beginPath();
      mg.moveTo(0, 0);
      mg.lineTo(20, 0);
      mg.strokePath();
      mg.fillStyle(0xf8fafc, 1);
      mg.lineStyle(2.5, 0x2b2336, 1);
      mg.fillCircle(20, 0, 7.5);
      mg.strokeCircle(20, 0, 7.5);
      moonArm.add(mg);

      crankRoot.add([orbitBg, moonArm]);
      crankRoot.setSize(70, 70);
      crankRoot.setInteractive({ useHandCursor: true });
      const phases = [
        '🌑 New Moon → Solar Eclipse Node!',
        '🌓 First Quarter: 90° Sun-Earth-Moon!',
        '🌕 Full Moon → Lunar Eclipse Umbra!',
        '🌗 Third Quarter: Neap Tide Geometry!',
      ];
      let phaseIdx = 0;
      crankRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        phaseIdx = (phaseIdx + 1) % phases.length;
        this.audio.playStickerChime(phaseIdx === 0 || phaseIdx === 2);
        this.tweens.add({
          targets: moonArm,
          angle: moonArm.angle + 90,
          duration: 280,
          ease: 'Back.easeOut',
        });
        this.showFloatingToast(leftX, leftY - 88, phases[phaseIdx], '#FEF08A', '#312E81');
        this.spawnSparkles(leftX, leftY - 26, '#FACC15', 12);
      });
    } else if (d.id === 4) {
      // Mini Volcano puffing rock-cycle crystals!
      const volcRoot = this.add.container(leftX, leftY - 12).setDepth(12);
      const vg = this.add.graphics();
      vg.fillStyle(0x92400e, 1);
      vg.lineStyle(3.5, 0x2b2336, 1);
      vg.beginPath();
      vg.moveTo(-28, 16);
      vg.lineTo(-10, -24);
      vg.lineTo(10, -24);
      vg.lineTo(28, 16);
      vg.closePath();
      vg.fillPath();
      vg.strokePath();
      // Glowing magma vent
      vg.fillStyle(0xf97316, 1);
      vg.fillEllipse(0, -23, 18, 7);
      vg.fillStyle(0xfacc15, 1);
      vg.fillEllipse(0, -23, 10, 4);
      volcRoot.add(vg);
      volcRoot.setSize(70, 68);
      volcRoot.setInteractive({ useHandCursor: true });
      const rocks = [
        '🌋 Mini Volcano: Glassy Obsidian Quenched!',
        '💎 Rock-Cycle Puff: Basalt & Granite Crystals!',
        '🪨 Metamorphic Surge: Gneiss & Quartz Formed!',
      ];
      let rockIdx = 0;
      volcRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playPop(true);
        this.tweens.add({ targets: volcRoot, scaleY: 1.2, scaleX: 0.9, duration: 140, yoyo: true });
        this.showFloatingToast(leftX, leftY - 88, rocks[rockIdx], '#FEF08A', '#9A3412');
        rockIdx = (rockIdx + 1) % rocks.length;
        const crystalColors = [0xf97316, 0xfacc15, 0x38bdf8, 0xa855f7, 0xec4899];
        for (let i = 0; i < 14; i++) {
          this.spawnParticle(
            leftX + Phaser.Math.Between(-10, 10),
            leftY - 36,
            Phaser.Math.Between(-55, 55),
            Phaser.Math.Between(-170, -90),
            crystalColors[i % crystalColors.length],
            5.5,
            0.85
          );
        }
      });
    } else if (d.id === 5) {
      // Bat-Sonar Squeak Button!
      const batRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const bg = this.add.graphics();
      bg.fillStyle(0x0f172a, 1);
      bg.lineStyle(3.5, 0x22d3ee, 1);
      bg.fillCircle(0, 0, 26);
      bg.strokeCircle(0, 0, 26);
      // Cute purple bat wings & ears
      bg.fillStyle(0xa855f7, 1);
      bg.lineStyle(2.5, 0x2b2336, 1);
      bg.fillEllipse(-14, 2, 16, 10);
      bg.fillEllipse(14, 2, 16, 10);
      bg.fillCircle(0, 0, 10);
      bg.strokeCircle(0, 0, 10);
      bg.fillStyle(0xfef08a, 1);
      bg.fillCircle(-3.5, -2, 2.5);
      bg.fillCircle(3.5, -2, 2.5);
      batRoot.add(bg);
      batRoot.setSize(68, 68);
      batRoot.setInteractive({ useHandCursor: true });
      batRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(true);
        this.tweens.add({ targets: batRoot, scale: 1.22, duration: 130, yoyo: true });
        // Expanding cyan Doppler sonar rings
        [0, 140].forEach((delay) => {
          const ring = this.add.circle(leftX, leftY - 22, 16, 0x22d3ee, 0).setStrokeStyle(3.5, 0x22d3ee, 1).setDepth(13);
          this.tweens.add({
            targets: ring,
            scale: 3.2,
            alpha: 0,
            delay,
            duration: 560,
            ease: 'Sine.easeOut',
            onComplete: () => ring.destroy(),
          });
        });
        this.showFloatingToast(
          leftX,
          leftY - 88,
          '🦇 Bat-Sonar Squeak: Doppler Echo Locked On!',
          '#CFFAFE',
          '#0E7490'
        );
      });
    } else if (d.id === 6) {
      // Popperian Falsifiability Stamp Button
      const stampRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const sg = this.add.graphics();
      sg.fillStyle(0x0ea5e9, 1);
      sg.lineStyle(3.5, 0x2b2336, 1);
      sg.fillRoundedRect(-24, -18, 48, 36, 10);
      sg.strokeRoundedRect(-24, -18, 48, 36, 10);
      const lbl = this.add
        .text(0, 0, 'TEST!', {
          fontFamily: '"VarelaRound", sans-serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#FFFFFF',
        })
        .setOrigin(0.5);
      stampRoot.add([sg, lbl]);
      stampRoot.setSize(64, 60);
      stampRoot.setInteractive({ useHandCursor: true });
      let valid = true;
      stampRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        valid = !valid;
        this.audio.playCircuitSwitch(valid);
        this.tweens.add({ targets: stampRoot, scaleY: 0.78, duration: 110, yoyo: true });
        this.showFloatingToast(
          leftX,
          leftY - 84,
          valid ? '✅ Falsifiable Hypothesis: Ready for Experiment!' : '🔎 Confounder Alert: Check Third Variable Z!',
          '#FFFFFF',
          valid ? '#047857' : '#0369A1'
        );
        this.spawnSparkles(leftX, leftY - 24, valid ? '#22C55E' : '#38BDF8', 10);
      });
    } else if (d.id === 7) {
      // Bayesian Probability Seesaw (Horses vs. Escaped Zebra!)
      const scaleRoot = this.add.container(leftX, leftY - 14).setDepth(12);
      const base = this.add.graphics();
      base.fillStyle(0x5b21b6, 1);
      base.lineStyle(3, 0x2b2336, 1);
      base.fillTriangle(-12, 12, 12, 12, 0, -10);
      base.strokeTriangle(-12, 12, 12, 12, 0, -10);
      const beam = this.add.container(0, -10);
      const bg = this.add.graphics();
      bg.fillStyle(0xf59e0b, 1);
      bg.lineStyle(3, 0x2b2336, 1);
      bg.fillRoundedRect(-26, -4, 52, 8, 4);
      bg.strokeRoundedRect(-26, -4, 52, 8, 4);
      bg.fillStyle(0x38bdf8, 1);
      bg.fillCircle(-22, -10, 7);
      bg.strokeCircle(-22, -10, 7);
      bg.fillStyle(0xec4899, 1);
      bg.fillCircle(22, -10, 7);
      bg.strokeCircle(22, -10, 7);
      beam.add(bg);
      beam.angle = -14;
      scaleRoot.add([base, beam]);
      scaleRoot.setSize(68, 64);
      scaleRoot.setInteractive({ useHandCursor: true });
      let zebraTip = false;
      scaleRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        zebraTip = !zebraTip;
        this.audio.playBeakerClink(zebraTip ? 1.2 : 0.85);
        this.tweens.add({ targets: beam, angle: zebraTip ? 16 : -14, duration: 240, ease: 'Back.easeOut' });
        this.showFloatingToast(
          leftX,
          leftY - 84,
          zebraTip ? '🦓 Zoo Call Received! Bayesian Posterior: 82% Zebra!' : '🐴 Prior Belief: 95% Horses Before Zebras!',
          '#FEF08A',
          '#5B21B6'
        );
        this.spawnSparkles(leftX, leftY - 26, '#A855F7', 10);
      });
    } else {
      // District 8: 1,000th-Game Confetti Telescope!
      const teleRoot = this.add.container(leftX, leftY - 12).setDepth(12);
      const tripod = this.add.graphics();
      tripod.lineStyle(4, 0x2b2336, 1);
      tripod.beginPath();
      tripod.moveTo(0, -14);
      tripod.lineTo(-16, 14);
      tripod.moveTo(0, -14);
      tripod.lineTo(16, 14);
      tripod.strokePath();
      const tube = this.add.container(0, -18);
      const tg = this.add.graphics();
      tg.fillStyle(0xf59e0b, 1);
      tg.lineStyle(3.5, 0x2b2336, 1);
      tg.fillRoundedRect(-18, -8, 42, 16, 6);
      tg.strokeRoundedRect(-18, -8, 42, 16, 6);
      tg.fillStyle(0x38bdf8, 1);
      tg.fillRoundedRect(20, -10, 10, 20, 4);
      tg.strokeRoundedRect(20, -10, 10, 20, 4);
      tg.fillStyle(0xfef08a, 1);
      tg.fillCircle(0, 0, 4);
      tube.add(tg);
      tube.angle = -28;
      teleRoot.add([tripod, tube]);
      teleRoot.setSize(74, 72);
      teleRoot.setInteractive({ useHandCursor: true });
      teleRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(true);
        this.tweens.add({ targets: tube, angle: -48, scale: 1.15, duration: 180, yoyo: true, ease: 'Back.easeOut' });
        this.showFloatingToast(
          leftX,
          leftY - 94,
          '🎉 1,000th-Game Confetti Telescope: Milestone Blast!',
          '#FEF08A',
          '#312E81'
        );
        const confettiColors = [0xf43f5e, 0xfacc15, 0x22c55e, 0x38bdf8, 0xa855f7, 0xf97316];
        for (let i = 0; i < 20; i++) {
          this.spawnParticle(
            leftX + 18,
            leftY - 40,
            Phaser.Math.Between(-70, 90),
            Phaser.Math.Between(-180, -70),
            confettiColors[i % confettiColors.length],
            5.5,
            0.95
          );
        }
      });
    }

    // 2. Right roadside companion: Curious Meerkat Sentinel (odd) or Waving Lunar Rover (even)
    if (d.id % 2 === 1) {
      const meerkat = this.add.container(rightX, rightY - 12).setDepth(12);
      const mg = this.add.graphics();
      // Sandy lookout mound
      mg.fillStyle(0xd97706, 1);
      mg.lineStyle(3.5, 0x2b2336, 1);
      mg.fillEllipse(0, 10, 46, 20);
      mg.strokeEllipse(0, 10, 46, 20);
      // Upright curious meerkat body & head
      const body = this.add.container(0, -6);
      const bg = this.add.graphics();
      bg.fillStyle(0xfde68a, 1);
      bg.lineStyle(3, 0x2b2336, 1);
      bg.fillRoundedRect(-9, -18, 18, 28, 8);
      bg.strokeRoundedRect(-9, -18, 18, 28, 8);
      bg.fillCircle(0, -22, 10);
      bg.strokeCircle(0, -22, 10);
      bg.fillStyle(0x2b2336, 1);
      bg.fillCircle(-4, -23, 2.5);
      bg.fillCircle(4, -23, 2.5);
      body.add(bg);
      meerkat.add([mg, body]);
      meerkat.setSize(60, 72);
      meerkat.setInteractive({ useHandCursor: true });
      meerkat.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playPop(true);
        this.tweens.add({ targets: body, y: -20, duration: 160, yoyo: true, ease: 'Back.easeOut' });
        this.showFloatingToast(rightX, rightY - 84, '🐾 Meerkat Sentinel: All Clear — rB > C!', '#FEF08A', '#92400E');
        this.spawnSparkles(rightX, rightY - 34, '#F59E0B', 8);
      });
    } else {
      const rover = this.add.container(rightX, rightY - 12).setDepth(12);
      const rg = this.add.graphics();
      rg.fillStyle(0xf8fafc, 1);
      rg.lineStyle(3.5, 0x2b2336, 1);
      rg.fillRoundedRect(-22, -16, 44, 24, 7);
      rg.strokeRoundedRect(-22, -16, 44, 24, 7);
      rg.fillStyle(0x334155, 1);
      [-14, 0, 14].forEach((wx) => {
        rg.fillCircle(wx, 10, 6);
        rg.strokeCircle(wx, 10, 6);
      });
      const arm = this.add.container(10, -16);
      const ag = this.add.graphics();
      ag.lineStyle(3, 0x2b2336, 1);
      ag.beginPath();
      ag.moveTo(0, 0);
      ag.lineTo(0, -18);
      ag.strokePath();
      ag.fillStyle(0xf59e0b, 1);
      ag.fillRoundedRect(0, -24, 16, 10, 3);
      ag.strokeRoundedRect(0, -24, 16, 10, 3);
      arm.add(ag);
      rover.add([rg, arm]);
      rover.setSize(64, 68);
      rover.setInteractive({ useHandCursor: true });
      this.tweens.add({ targets: arm, angle: 18, duration: 850, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      rover.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: rover, y: rightY - 22, duration: 150, yoyo: true, ease: 'Back.easeOut' });
        this.showFloatingToast(rightX, rightY - 84, '🤖 Waving Lunar Rover: Welcome to Region 20!', '#FEF08A', '#312E81');
        this.spawnSparkles(rightX, rightY - 32, '#38BDF8', 10);
      });
    }
  }

  /** CS, AI & Engineering World (Region 19) clickable environmental toys:
   *  Tappable binary switches that flip 0/1 LEDs, TCP/IP packet router, clickable Norman door that swings the wrong way,
   *  mini Bernoulli wind-tunnel fan that floats paper airplanes, 3-phase AC transformer coil, waving IK robot arm,
   *  Betz-limit wind turbine, and tiny 3D printer that extrudes a glowing duck! */
  private buildCsAiEngineeringDistrictToys(d: RegionDef['districts'][number]): void {
    const leftX = d.startX + 78;
    const leftY = 696;
    const rightX = d.endX - 78;
    const rightY = 696;

    // 1. Left roadside interactive CS/AI/Engineering toy tailored per district
    if (d.id === 1) {
      // Tappable Binary Switches that flip 0/1 LEDs (3-bit live counter!)
      const bits = [0, 1, 0];
      const swRoot = this.add.container(leftX, leftY - 24).setDepth(12);
      const panel = this.add.graphics();
      panel.fillStyle(0x1e293b, 1);
      panel.lineStyle(3.5, 0x2b2336, 1);
      panel.fillRoundedRect(-32, -26, 64, 52, 10);
      panel.strokeRoundedRect(-32, -26, 64, 52, 10);
      swRoot.add(panel);

      const ledCircles: Phaser.GameObjects.Arc[] = [];
      const bitTexts: Phaser.GameObjects.Text[] = [];
      [-18, 0, 18].forEach((bx, idx) => {
        const led = this.add
          .circle(bx, -10, 7, bits[idx] ? 0x2dd4bf : 0x475569, 1)
          .setStrokeStyle(2.5, 0x2b2336);
        const txt = this.add
          .text(bx, 10, String(bits[idx]), {
            fontFamily: '"VarelaRound", sans-serif',
            fontSize: '14px',
            fontStyle: 'bold',
            color: bits[idx] ? '#FEF08A' : '#94A3B8',
          })
          .setOrigin(0.5);
        ledCircles.push(led);
        bitTexts.push(txt);
        swRoot.add([led, txt]);
      });

      swRoot.setSize(72, 62);
      swRoot.setInteractive({ useHandCursor: true });
      let flipIdx = 0;
      swRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        bits[flipIdx] = bits[flipIdx] ? 0 : 1;
        ledCircles[flipIdx].setFillStyle(bits[flipIdx] ? 0x2dd4bf : 0x475569, 1);
        bitTexts[flipIdx].setText(String(bits[flipIdx]));
        bitTexts[flipIdx].setColor(bits[flipIdx] ? '#FEF08A' : '#94A3B8');
        this.audio.playCircuitSwitch(Boolean(bits[flipIdx]));
        const val = bits[0] * 4 + bits[1] * 2 + bits[2];
        flipIdx = (flipIdx + 1) % 3;
        this.tweens.add({ targets: swRoot, scale: 1.16, duration: 110, yoyo: true });
        this.showFloatingToast(
          leftX,
          leftY - 82,
          `💡 Binary ${bits.join('')}₂ = ${val}₁₀!`,
          '#FEF08A',
          '#0F766E'
        );
        this.spawnSparkles(leftX, leftY - 34, '#2DD4BF', 8);
      });
    } else if (d.id === 2) {
      // Zooming TCP/IP Packet Router Dish
      const router = this.add.container(leftX, leftY - 24).setDepth(12);
      const rg = this.add.graphics();
      rg.fillStyle(0x0369a1, 1);
      rg.lineStyle(3.5, 0x2b2336, 1);
      rg.fillRoundedRect(-24, -18, 48, 34, 8);
      rg.strokeRoundedRect(-24, -18, 48, 34, 8);
      rg.fillStyle(0x38bdf8, 1);
      rg.fillCircle(-10, -2, 5);
      rg.fillCircle(0, -2, 5);
      rg.fillCircle(10, -2, 5);
      rg.lineStyle(3, 0x2b2336, 1);
      rg.beginPath();
      rg.moveTo(-12, -18);
      rg.lineTo(-18, -36);
      rg.moveTo(12, -18);
      rg.lineTo(18, -36);
      rg.strokePath();
      router.add(rg);
      router.setSize(66, 68);
      router.setInteractive({ useHandCursor: true });
      let pktNum = 1;
      router.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playPop(true);
        this.tweens.add({ targets: router, scale: 1.18, duration: 120, yoyo: true });
        this.showFloatingToast(
          leftX,
          leftY - 84,
          `📡 TCP Packet #${pktNum} Routed via BGP!`,
          '#E0F2FE',
          '#0369A1'
        );
        pktNum = (pktNum % 9) + 1;
        this.spawnSparkles(leftX, leftY - 40, '#38BDF8', 10);
      });
    } else if (d.id === 3) {
      // Clickable Norman Door that playfully swings the wrong way!
      const doorRoot = this.add.container(leftX, leftY - 26).setDepth(12);
      const frame = this.add.graphics();
      frame.fillStyle(0x4c1d95, 1);
      frame.lineStyle(3.5, 0x2b2336, 1);
      frame.fillRoundedRect(-24, -34, 48, 64, 8);
      frame.strokeRoundedRect(-24, -34, 48, 64, 8);
      const panel = this.add.container(-20, 0);
      const pg = this.add.graphics();
      pg.fillStyle(0xec4899, 1);
      pg.lineStyle(3, 0x2b2336, 1);
      pg.fillRoundedRect(0, -30, 40, 56, 6);
      pg.strokeRoundedRect(0, -30, 40, 56, 6);
      // Confusing big handle on a "PUSH" door
      pg.fillStyle(0xfacc15, 1);
      pg.fillRoundedRect(28, -10, 6, 20, 3);
      pg.strokeRoundedRect(28, -10, 6, 20, 3);
      const pushLbl = this.add
        .text(17, -14, 'PUSH', {
          fontFamily: '"VarelaRound", sans-serif',
          fontSize: '10px',
          fontStyle: 'bold',
          color: '#FFFFFF',
        })
        .setOrigin(0.5);
      panel.add([pg, pushLbl]);
      doorRoot.add([frame, panel]);
      doorRoot.setSize(62, 74);
      doorRoot.setInteractive({ useHandCursor: true });
      let wrongWay = false;
      doorRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        wrongWay = !wrongWay;
        this.audio.playBeakerClink(wrongWay ? 0.75 : 1.25);
        this.tweens.add({
          targets: panel,
          scaleX: wrongWay ? -0.78 : 1,
          duration: 240,
          ease: 'Back.easeOut',
        });
        this.showFloatingToast(
          leftX,
          leftY - 88,
          wrongWay ? '🚪 Norman Door! Pushed a Pull Handle!' : '✨ UX Affordance Fixed: Smooth Swing!',
          '#FEF08A',
          '#9D174D'
        );
        this.spawnSparkles(leftX, leftY - 28, '#F472B6', 10);
      });
    } else if (d.id === 4) {
      // Mini Bernoulli Wind-Tunnel Fan that floats paper airplanes!
      const fanRoot = this.add.container(leftX, leftY - 22).setDepth(12);
      const housing = this.add.graphics();
      housing.fillStyle(0x0284c7, 1);
      housing.lineStyle(3.5, 0x2b2336, 1);
      housing.fillRoundedRect(-28, -22, 56, 44, 14);
      housing.strokeRoundedRect(-28, -22, 56, 44, 14);
      housing.fillStyle(0xe0f2fe, 0.9);
      housing.fillCircle(0, 0, 16);
      housing.strokeCircle(0, 0, 16);
      const blades = this.add.container(0, 0);
      const bg = this.add.graphics();
      bg.fillStyle(0xf97316, 1);
      bg.lineStyle(2, 0x2b2336, 1);
      for (let i = 0; i < 4; i++) {
        const a = (Math.PI / 2) * i;
        bg.fillEllipse(Math.cos(a) * 7, Math.sin(a) * 7, 12, 5);
      }
      blades.add(bg);
      // Floating paper airplane above the fan!
      const plane = this.add.container(0, -34);
      const plg = this.add.graphics();
      plg.fillStyle(0xffffff, 1);
      plg.lineStyle(2.5, 0x2b2336, 1);
      plg.beginPath();
      plg.moveTo(16, 0);
      plg.lineTo(-14, -9);
      plg.lineTo(-8, 0);
      plg.lineTo(-14, 9);
      plg.closePath();
      plg.fillPath();
      plg.strokePath();
      plane.add(plg);

      fanRoot.add([housing, blades, plane]);
      fanRoot.setSize(70, 84);
      fanRoot.setInteractive({ useHandCursor: true });
      this.tweens.add({ targets: blades, angle: 360, duration: 1200, repeat: -1, ease: 'Linear' });
      this.tweens.add({ targets: plane, y: -42, duration: 750, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      fanRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playBubble(5);
        this.tweens.add({ targets: plane, y: -68, angle: -18, duration: 240, yoyo: true, ease: 'Back.easeOut' });
        this.showFloatingToast(
          leftX,
          leftY - 94,
          '✈️ Bernoulli Wind Tunnel: Laminar Lift Surge!',
          '#E0F2FE',
          '#0369A1'
        );
        for (let i = 0; i < 10; i++) {
          this.spawnParticle(
            leftX + Phaser.Math.Between(-20, 20),
            leftY - 30,
            Phaser.Math.Between(-10, 10),
            Phaser.Math.Between(-140, -80),
            0x22d3ee,
            4.5,
            0.7
          );
        }
      });
    } else if (d.id === 5) {
      // Three-Phase AC Transformer Coil
      const coil = this.add.container(leftX, leftY - 24).setDepth(12);
      const cg = this.add.graphics();
      cg.fillStyle(0xf59e0b, 1);
      cg.lineStyle(3.5, 0x2b2336, 1);
      cg.fillRoundedRect(-22, -22, 44, 46, 8);
      cg.strokeRoundedRect(-22, -22, 44, 46, 8);
      [-12, 0, 12].forEach((cx) => {
        cg.fillStyle(0x38bdf8, 1);
        cg.fillCircle(cx, -28, 6);
        cg.strokeCircle(cx, -28, 6);
      });
      coil.add(cg);
      coil.setSize(62, 72);
      coil.setInteractive({ useHandCursor: true });
      coil.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playCircuitSwitch(true);
        this.tweens.add({ targets: coil, scale: 1.2, duration: 130, yoyo: true });
        this.showFloatingToast(leftX, leftY - 84, '⚡ 3-Phase Step-Up: 100× Voltage, Low I²R Loss!', '#FEF08A', '#854D0E');
        this.spawnSparkles(leftX, leftY - 42, '#FACC15', 12);
      });
    } else if (d.id === 6) {
      // Waving Inverse-Kinematics Robot Arm!
      const armRoot = this.add.container(leftX, leftY - 6).setDepth(12);
      const base = this.add.graphics();
      base.fillStyle(0x334155, 1);
      base.lineStyle(3.5, 0x2b2336, 1);
      base.fillRoundedRect(-20, -10, 40, 16, 6);
      base.strokeRoundedRect(-20, -10, 40, 16, 6);
      const seg = this.add.container(0, -10);
      const sg = this.add.graphics();
      sg.fillStyle(0x06b6d4, 1);
      sg.lineStyle(3, 0x2b2336, 1);
      sg.fillRoundedRect(-6, -42, 12, 42, 5);
      sg.strokeRoundedRect(-6, -42, 12, 42, 5);
      sg.fillStyle(0xfacc15, 1);
      sg.fillCircle(0, -42, 8);
      sg.strokeCircle(0, -42, 8);
      seg.add(sg);
      armRoot.add([base, seg]);
      armRoot.setSize(64, 72);
      armRoot.setInteractive({ useHandCursor: true });
      this.tweens.add({ targets: seg, angle: 26, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      armRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playPop(true);
        this.tweens.add({ targets: seg, angle: -34, duration: 180, yoyo: true, ease: 'Back.easeOut' });
        this.showFloatingToast(leftX, leftY - 84, '🦾 IK Robot Arm: Target (x, y) Reached!', '#CFFAFE', '#0E7490');
        this.spawnSparkles(leftX, leftY - 48, '#22D3EE', 10);
      });
    } else if (d.id === 7) {
      // Spinning Coastal Betz-Limit Wind Turbine
      const turbRoot = this.add.container(leftX, leftY).setDepth(12);
      const tower = this.add.graphics();
      tower.fillStyle(0xf8fafc, 1);
      tower.lineStyle(3.5, 0x2b2336, 1);
      tower.fillRoundedRect(-5, -58, 10, 60, 4);
      tower.strokeRoundedRect(-5, -58, 10, 60, 4);
      const blades = this.add.container(0, -56);
      const bg = this.add.graphics();
      bg.fillStyle(0x10b981, 1);
      bg.lineStyle(2.5, 0x2b2336, 1);
      for (let i = 0; i < 3; i++) {
        const a = (Math.PI * 2 * i) / 3;
        bg.fillEllipse(Math.cos(a) * 14, Math.sin(a) * 14, 24, 8);
      }
      bg.fillStyle(0xfacc15, 1);
      bg.fillCircle(0, 0, 6);
      bg.strokeCircle(0, 0, 6);
      blades.add(bg);
      turbRoot.add([tower, blades]);
      turbRoot.setSize(68, 92);
      turbRoot.setInteractive({ useHandCursor: true });
      this.tweens.add({ targets: blades, angle: 360, duration: 2200, repeat: -1, ease: 'Linear' });
      turbRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: blades, scale: 1.24, duration: 150, yoyo: true });
        this.showFloatingToast(leftX, leftY - 94, '🌬️ Betz Limit: 59.3% Max Wind Capture!', '#D1FAE5', '#047857');
        this.spawnSparkles(leftX, leftY - 56, '#34D399', 12);
      });
    } else {
      // District 8: Tiny 3D Printer that extrudes a glowing duck!
      const printerRoot = this.add.container(leftX, leftY - 24).setDepth(12);
      const frame = this.add.graphics();
      frame.fillStyle(0x0f172a, 1);
      frame.lineStyle(3.5, 0x0d9488, 1);
      frame.fillRoundedRect(-26, -28, 52, 54, 8);
      frame.strokeRoundedRect(-26, -28, 52, 54, 8);
      frame.fillStyle(0x1e293b, 1);
      frame.fillRoundedRect(-20, -20, 40, 36, 4);
      // Glowing 3D-printed duck on the build plate!
      const duck = this.add.container(0, 4);
      const dg = this.add.graphics();
      dg.fillStyle(0xfacc15, 1);
      dg.lineStyle(2.5, 0x2b2336, 1);
      dg.fillEllipse(0, 4, 24, 15);
      dg.strokeEllipse(0, 4, 24, 15);
      dg.fillCircle(8, -6, 8);
      dg.strokeCircle(8, -6, 8);
      dg.fillStyle(0xf97316, 1);
      dg.fillRoundedRect(14, -8, 8, 5, 2);
      duck.add(dg);
      // Extruder nozzle moving back and forth
      const nozzle = this.add.rectangle(0, -14, 12, 8, 0xf97316, 1).setStrokeStyle(2, 0x2b2336);

      printerRoot.add([frame, duck, nozzle]);
      printerRoot.setSize(66, 70);
      printerRoot.setInteractive({ useHandCursor: true });
      this.tweens.add({ targets: nozzle, x: 10, duration: 550, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      printerRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(true);
        duck.setScale(0.3, 0.1);
        this.tweens.add({
          targets: duck,
          scaleX: 1.25,
          scaleY: 1.25,
          duration: 380,
          yoyo: true,
          hold: 120,
          onComplete: () => duck.setScale(1),
          ease: 'Back.easeOut',
        });
        this.showFloatingToast(
          leftX,
          leftY - 86,
          '🦆 3D Printer: Glowing Duck Extruded (Gyroid Infill)!',
          '#FEF08A',
          '#0F766E'
        );
        this.spawnSparkles(leftX, leftY - 22, '#FACC15', 14);
      });
    }

    // 2. Right roadside interactive toy: Blinking Vacuum-Tube Mascot (odd) or 0/1 Binary Switch LED (even)
    if (d.id % 2 === 1) {
      const tube = this.add.container(rightX, rightY - 22).setDepth(12);
      const tg = this.add.graphics();
      tg.fillStyle(0x334155, 1);
      tg.lineStyle(3.5, 0x2b2336, 1);
      tg.fillRoundedRect(-16, 8, 32, 14, 5);
      tg.strokeRoundedRect(-16, 8, 32, 14, 5);
      tg.fillStyle(0xe0f2fe, 0.9);
      tg.fillRoundedRect(-14, -24, 28, 34, 12);
      tg.strokeRoundedRect(-14, -24, 28, 34, 12);
      const filament = this.add.circle(0, -6, 8, 0xf97316, 0.95);
      const eyeL = this.add.circle(-5, -14, 2.5, 0x2b2336, 1);
      const eyeR = this.add.circle(5, -14, 2.5, 0x2b2336, 1);
      tube.add([tg, filament, eyeL, eyeR]);
      tube.setSize(52, 68);
      tube.setInteractive({ useHandCursor: true });
      this.tweens.add({ targets: filament, alpha: 0.45, duration: 700, yoyo: true, repeat: -1 });
      tube.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playCircuitSwitch(true);
        this.tweens.add({ targets: tube, scaleY: 1.2, scaleX: 0.9, duration: 130, yoyo: true });
        this.showFloatingToast(rightX, rightY - 80, '💡 Vacuum-Tube Mascot: Blink! 1 → 0 → 1!', '#FEF08A', '#B45309');
        this.spawnSparkles(rightX, rightY - 26, '#F97316', 10);
      });
    } else {
      let bitState = 1;
      const bitBox = this.add.container(rightX, rightY - 22).setDepth(12);
      const bg = this.add.graphics();
      bg.fillStyle(0x1e293b, 1);
      bg.lineStyle(3.5, 0x2b2336, 1);
      bg.fillRoundedRect(-20, -24, 40, 48, 10);
      bg.strokeRoundedRect(-20, -24, 40, 48, 10);
      const led = this.add.circle(0, -8, 9, 0x2dd4bf, 1).setStrokeStyle(2.5, 0x2b2336);
      const lbl = this.add
        .text(0, 11, '1', {
          fontFamily: '"VarelaRound", sans-serif',
          fontSize: '15px',
          fontStyle: 'bold',
          color: '#FEF08A',
        })
        .setOrigin(0.5);
      bitBox.add([bg, led, lbl]);
      bitBox.setSize(56, 64);
      bitBox.setInteractive({ useHandCursor: true });
      bitBox.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        bitState = bitState ? 0 : 1;
        led.setFillStyle(bitState ? 0x2dd4bf : 0x475569, 1);
        lbl.setText(String(bitState));
        lbl.setColor(bitState ? '#FEF08A' : '#94A3B8');
        this.audio.playCircuitSwitch(Boolean(bitState));
        this.tweens.add({ targets: bitBox, scale: 1.18, duration: 110, yoyo: true });
        this.showFloatingToast(
          rightX,
          rightY - 80,
          bitState ? '🟢 Binary Switch: 1 (HIGH 5V)' : '⚫ Binary Switch: 0 (LOW 0V)',
          '#FFFFFF',
          bitState ? '#0D9488' : '#475569'
        );
      });
    }
  }

  /** Futurism & Existential Science World (Region 18) clickable environmental toys:
   *  Spinning wind turbines, pulsing tokamak plasma rings, golden quantum chandelier, aeroponic tower,
   *  paperclip-guard console, superconductor maglev pod, pop-open Svalbard seed-vault door,
   *  doubling exponential lily-pond, unfolding origami solar mirrors, and 900 Capstone plinth! */
  private buildFuturismScienceDistrictToys(d: RegionDef['districts'][number]): void {
    const leftX = d.startX + 78;
    const leftY = 696;
    const rightX = d.endX - 78;
    const rightY = 696;

    // 1. Left roadside interactive solarpunk toy tailored per district
    if (d.id === 1) {
      // Spinning Clean-Energy Wind Turbine!
      const turbRoot = this.add.container(leftX, leftY).setDepth(12);
      const tower = this.add.graphics();
      tower.fillStyle(0xf8fafc, 1);
      tower.lineStyle(3.5, 0x2b2336, 1);
      tower.fillRoundedRect(-5, -58, 10, 60, 4);
      tower.strokeRoundedRect(-5, -58, 10, 60, 4);
      const blades = this.add.container(0, -56);
      const bg = this.add.graphics();
      bg.fillStyle(0x10b981, 1);
      bg.lineStyle(2.5, 0x2b2336, 1);
      for (let i = 0; i < 3; i++) {
        const a = (Math.PI * 2 * i) / 3;
        bg.fillEllipse(Math.cos(a) * 14, Math.sin(a) * 14, 24, 8);
      }
      bg.fillStyle(0xfacc15, 1);
      bg.fillCircle(0, 0, 6);
      bg.strokeCircle(0, 0, 6);
      blades.add(bg);
      turbRoot.add([tower, blades]);
      turbRoot.setSize(68, 92);
      turbRoot.setInteractive({ useHandCursor: true });
      this.tweens.add({ targets: blades, angle: 360, duration: 2400, repeat: -1, ease: 'Linear' });
      turbRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: blades, scale: 1.24, duration: 150, yoyo: true });
        this.showFloatingToast(leftX, leftY - 94, '💨 Offshore Wind Turbine: Clean MWh Surge!', '#DCFCE7', '#047857');
        this.spawnSparkles(leftX, leftY - 56, '#34D399', 12);
      });
    } else if (d.id === 2) {
      // Pulsing Purple-Gold Tokamak Plasma Ring!
      const tokRoot = this.add.container(leftX, leftY - 26).setDepth(12);
      const ring = this.add.container(0, 0);
      const rg = this.add.graphics();
      rg.lineStyle(7, 0x8b5cf6, 0.95);
      rg.strokeEllipse(0, 0, 62, 26);
      rg.lineStyle(3, 0xfef08a, 0.95);
      rg.strokeEllipse(0, 0, 52, 20);
      ring.add(rg);
      tokRoot.add(ring);
      tokRoot.setSize(74, 56);
      tokRoot.setInteractive({ useHandCursor: true });
      this.tweens.add({ targets: ring, scaleX: 1.08, scaleY: 1.08, duration: 750, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      tokRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playPendulumChime();
        this.tweens.add({ targets: tokRoot, scale: 1.28, duration: 180, yoyo: true, ease: 'Back.easeOut' });
        this.showFloatingToast(leftX, leftY - 82, '🟣 Tokamak Plasma Ring: 150 Million °C Stable!', '#FEF08A', '#6B21A8');
        this.spawnSparkles(leftX, leftY - 26, '#A855F7', 14);
      });
    } else if (d.id === 3) {
      // Golden Quantum Chandelier Dilution Fridge
      const qRoot = this.add.container(leftX, leftY - 26).setDepth(12);
      const qg = this.add.graphics();
      [
        [-22, -16, 44],
        [-16, -4, 32],
        [-10, 8, 20],
      ].forEach(([rx, ry, rw]) => {
        qg.fillStyle(0xfacc15, 1);
        qg.lineStyle(2.5, 0x2b2336, 1);
        qg.fillRoundedRect(rx, ry, rw, 8, 3);
        qg.strokeRoundedRect(rx, ry, rw, 8, 3);
      });
      qg.fillStyle(0x22d3ee, 1);
      qg.fillCircle(0, 22, 6);
      qRoot.add(qg);
      qRoot.setSize(62, 68);
      qRoot.setInteractive({ useHandCursor: true });
      qRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: qRoot, scale: 1.22, duration: 160, yoyo: true });
        this.showFloatingToast(leftX, leftY - 84, '💠 Quantum Chandelier: Qubits in Superposition!', '#CFFAFE', '#0E7490');
        this.spawnSparkles(leftX, leftY - 26, '#22D3EE', 14);
      });
    } else if (d.id === 4) {
      // Glowing Magenta-Emerald Aeroponic Tower Toy
      const aero = this.add.container(leftX, leftY - 26).setDepth(12);
      const ag = this.add.graphics();
      ag.fillStyle(0xfdf2f8, 1);
      ag.lineStyle(3, 0x2b2336, 1);
      ag.fillRoundedRect(-18, -28, 36, 56, 8);
      ag.strokeRoundedRect(-18, -28, 36, 56, 8);
      [-16, 0, 16].forEach((ty) => {
        ag.fillStyle(0xec4899, 0.9);
        ag.fillRoundedRect(-14, ty - 6, 28, 5, 2);
        ag.fillStyle(0x22c55e, 1);
        ag.fillRoundedRect(-13, ty, 26, 6, 2);
      });
      aero.add(ag);
      aero.setSize(54, 70);
      aero.setInteractive({ useHandCursor: true });
      aero.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playBubble(5);
        this.tweens.add({ targets: aero, scaleY: 1.2, scaleX: 0.9, duration: 150, yoyo: true });
        this.showFloatingToast(leftX, leftY - 86, '🌿 Aeroponic Tower: 95% Less Water Used!', '#DCFCE7', '#15803D');
        this.spawnSparkles(leftX, leftY - 26, '#EC4899', 12);
      });
    } else if (d.id === 5) {
      // Paperclip-Guard AI Alignment Console
      const pc = this.add.container(leftX, leftY - 24).setDepth(12);
      const pg = this.add.graphics();
      pg.fillStyle(0x1e293b, 1);
      pg.lineStyle(3.5, 0xf43f5e, 1);
      pg.fillRoundedRect(-22, -22, 44, 44, 10);
      pg.strokeRoundedRect(-22, -22, 44, 44, 10);
      pg.lineStyle(3.5, 0x38bdf8, 1);
      pg.strokeRoundedRect(-9, -12, 18, 24, 9);
      pc.add(pg);
      pc.setSize(60, 60);
      pc.setInteractive({ useHandCursor: true });
      pc.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playBeakerClink(1.25);
        this.tweens.add({ targets: pc, scale: 1.22, duration: 150, yoyo: true });
        this.showFloatingToast(leftX, leftY - 82, '📎 Paperclip Guard: Human-Value Alignment Active!', '#FCE7F3', '#9F1239');
        this.spawnSparkles(leftX, leftY - 24, '#38BDF8', 12);
      });
    } else if (d.id === 6) {
      // Hovering Superconductor Maglev Pod!
      const magRoot = this.add.container(leftX, leftY - 20).setDepth(12);
      const track = this.add.rectangle(0, 14, 66, 8, 0x0284c7, 1).setStrokeStyle(2.5, 0x2b2336);
      const pod = this.add.rectangle(0, -2, 40, 18, 0xfefce8, 1).setStrokeStyle(3, 0x06b6d4);
      magRoot.add([track, pod]);
      magRoot.setSize(74, 52);
      magRoot.setInteractive({ useHandCursor: true });
      this.tweens.add({ targets: pod, y: -7, duration: 650, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      magRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playPop(true);
        this.tweens.add({ targets: pod, x: 18, duration: 160, yoyo: true, ease: 'Cubic.easeOut' });
        this.showFloatingToast(leftX, leftY - 78, '🚄 Maglev Pod: Zero-Resistance Meissner Glide!', '#E0F2FE', '#0369A1');
        this.spawnSparkles(leftX, leftY - 20, '#38BDF8', 12);
      });
    } else if (d.id === 7) {
      // Miniature Svalbard Seed-Vault Door that pops open to reveal glowing seeds!
      let vaultOpen = false;
      const vault = this.add.container(leftX, leftY - 24).setDepth(12);
      const frame = this.add.graphics();
      frame.fillStyle(0xe0f2fe, 1);
      frame.lineStyle(3.5, 0x2b2336, 1);
      frame.fillRoundedRect(-24, -26, 48, 52, 8);
      frame.strokeRoundedRect(-24, -26, 48, 52, 8);
      // Glowing seeds hidden inside
      const seeds = this.add.graphics();
      seeds.fillStyle(0x0f172a, 1);
      seeds.fillRoundedRect(-16, -16, 32, 34, 5);
      seeds.fillStyle(0xfacc15, 1);
      seeds.fillCircle(-7, -4, 4.5);
      seeds.fillCircle(7, -4, 4.5);
      seeds.fillStyle(0x34d399, 1);
      seeds.fillCircle(0, 7, 5);
      seeds.fillStyle(0x38bdf8, 1);
      seeds.fillCircle(0, -10, 3.5);
      // Hinged Arctic steel vault door
      const door = this.add.rectangle(0, 1, 34, 36, 0x475569, 1).setStrokeStyle(3, 0x2b2336);
      vault.add([frame, seeds, door]);
      vault.setSize(66, 68);
      vault.setInteractive({ useHandCursor: true });
      vault.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        vaultOpen = !vaultOpen;
        this.audio.playStickerChime(vaultOpen);
        this.tweens.add({
          targets: door,
          x: vaultOpen ? 24 : 0,
          scaleX: vaultOpen ? 0.25 : 1,
          duration: 220,
          ease: 'Back.easeOut',
        });
        this.showFloatingToast(
          leftX,
          leftY - 84,
          vaultOpen ? '❄️ Svalbard Seed Vault Opened: Glowing Seeds Safe!' : '❄️ Svalbard Seed Vault Sealed (-18°C)!',
          '#FEF9C3',
          '#0369A1'
        );
        if (vaultOpen) {
          this.spawnSparkles(leftX, leftY - 24, '#34D399', 14);
        }
      });
    } else {
      // District 8 Left: Playful Exponential Lily-Pond that DOUBLES when tapped! (1 -> 2 -> 4 -> 8 -> 16 -> 32)
      let doublingStep = 0;
      const pond = this.add.container(leftX, leftY - 20).setDepth(12);
      const water = this.add.graphics();
      water.fillStyle(0x38bdf8, 0.92);
      water.lineStyle(3.5, 0x2b2336, 1);
      water.fillEllipse(0, 0, 74, 42);
      water.strokeEllipse(0, 0, 74, 42);
      const padsGfx = this.add.graphics();
      const drawLilyPads = (count: number) => {
        padsGfx.clear();
        const capped = Math.min(count, 32);
        for (let i = 0; i < capped; i++) {
          const angle = i * 2.39996;
          const radius = capped === 1 ? 0 : Math.sqrt((i + 0.5) / capped) * 26;
          const px = Math.cos(angle) * radius * 1.15;
          const py = Math.sin(angle) * radius * 0.58;
          const pr = capped <= 4 ? 8 : capped <= 16 ? 5.5 : 4.2;
          padsGfx.fillStyle(i % 2 === 0 ? 0x10b981 : 0x22c55e, 1);
          padsGfx.lineStyle(1.5, 0x064e3b, 0.9);
          padsGfx.fillCircle(px, py, pr);
          padsGfx.strokeCircle(px, py, pr);
        }
      };
      drawLilyPads(1);
      pond.add([water, padsGfx]);
      pond.setSize(82, 54);
      pond.setInteractive({ useHandCursor: true });
      pond.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        doublingStep = (doublingStep + 1) % 6;
        const padCount = 1 << doublingStep;
        drawLilyPads(padCount);
        this.audio.playBubble(4 + doublingStep);
        this.tweens.add({ targets: pond, scaleX: 1.16, scaleY: 0.9, duration: 140, yoyo: true, ease: 'Back.easeOut' });
        this.showFloatingToast(
          leftX,
          leftY - 76,
          padCount === 32
            ? '🪷 Lily Pond: 32 Pads — Pond Full in 1 Final Doubling!'
            : `🪷 Exponential Lily Pond: ${padCount} ${padCount === 1 ? 'Pad (Reset!)' : 'Pads (2× Doubled!)'}`,
          '#ECFDF5',
          '#047857'
        );
        this.spawnSparkles(leftX, leftY - 20, '#34D399', 10);
      });
    }

    // 2. Right roadside interactive toy: 900 Capstone Plinth (D8) or Unfolding Origami Solar Mirror (D1–D7)
    if (d.id === 8) {
      const plinth = this.add.container(rightX, rightY).setDepth(12);
      const pg = this.add.graphics();
      pg.fillStyle(0x6d28d9, 1);
      pg.lineStyle(3.5, 0xfacc15, 1);
      pg.fillRoundedRect(-24, -50, 48, 50, 10);
      pg.strokeRoundedRect(-24, -50, 48, 50, 10);
      const badge = this.add
        .text(0, -25, '900', { fontFamily: '"LilitaOne", sans-serif', fontSize: '18px', color: '#FEF08A' })
        .setOrigin(0.5);
      plinth.add([pg, badge]);
      plinth.setSize(64, 72);
      plinth.setInteractive({ useHandCursor: true });
      plinth.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playFirework();
        this.tweens.add({ targets: plinth, scale: 1.24, duration: 150, yoyo: true });
        this.spawnFireworkBurst(rightX, rightY - 140);
        this.showFloatingToast(rightX, rightY - 96, '🌞 900 Grand Cosmos-to-Civilization Capstone!', '#FEF08A', '#6D28D9');
      });
    } else {
      let unfolded = false;
      const origami = this.add.container(rightX, rightY - 26).setDepth(12);
      const leftWing = this.add.rectangle(-14, 0, 16, 26, 0xfacc15, 1).setStrokeStyle(2.5, 0x2b2336);
      const centerCore = this.add.rectangle(0, 0, 14, 28, 0x38bdf8, 1).setStrokeStyle(2.5, 0x2b2336);
      const rightWing = this.add.rectangle(14, 0, 16, 26, 0xfacc15, 1).setStrokeStyle(2.5, 0x2b2336);
      origami.add([leftWing, rightWing, centerCore]);
      origami.setSize(64, 52);
      origami.setInteractive({ useHandCursor: true });
      origami.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        unfolded = !unfolded;
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: leftWing, x: unfolded ? -22 : -12, scaleX: unfolded ? 1.25 : 0.75, duration: 180 });
        this.tweens.add({ targets: rightWing, x: unfolded ? 22 : 12, scaleX: unfolded ? 1.25 : 0.75, duration: 180 });
        this.showFloatingToast(
          rightX,
          rightY - 82,
          unfolded ? '🛰️ Origami Solar Mirror: Unfolded!' : '🛰️ Origami Solar Mirror: Packed Flat!',
          '#FEF9C3',
          '#854D0E'
        );
        this.spawnSparkles(rightX, rightY - 26, '#FACC15', 10);
      });
    }
  }

  /** Black Holes & Space Megastructures World (Region 17) clickable environmental toys */
  private buildBlackHolesSpaceDistrictToys(d: RegionDef['districts'][number]): void {
    const leftX = d.startX + 78;
    const leftY = 696;
    const rightX = d.endX - 78;
    const rightY = 696;

    // 1. Left roadside interactive cosmic toy tailored per district
    if (d.id === 1) {
      // Tappable Black-Hole Accretion Ring that swirls faster with a chime!
      const bhRoot = this.add.container(leftX, leftY - 26).setDepth(12);
      const ring = this.add.container(0, 0);
      const rg = this.add.graphics();
      rg.lineStyle(5, 0xf59e0b, 0.95);
      rg.strokeEllipse(0, 0, 66, 22);
      rg.lineStyle(2.5, 0xfef08a, 0.95);
      rg.strokeEllipse(0, 0, 52, 16);
      ring.add(rg);
      const core = this.add.circle(0, 0, 15, 0x0f0c29, 1).setStrokeStyle(3, 0xf59e0b);
      bhRoot.add([ring, core]);
      bhRoot.setSize(74, 60);
      bhRoot.setInteractive({ useHandCursor: true });
      bhRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playPendulumChime();
        this.tweens.add({ targets: ring, angle: ring.angle + 720, scaleX: 1.24, scaleY: 1.24, duration: 520, yoyo: true, ease: 'Cubic.easeOut' });
        this.showFloatingToast(leftX, leftY - 82, '🕳️ Accretion Disk: Relativistic Swirl Boost!', '#FEF08A', '#1E1B4B');
        this.spawnSparkles(leftX, leftY - 26, '#F59E0B', 14);
      });
    } else if (d.id === 2) {
      // Shimmering False-Vacuum Soap-Bubble Dome
      const bubble = this.add.container(leftX, leftY - 26).setDepth(12);
      const bg = this.add.graphics();
      bg.fillStyle(0x38bdf8, 0.42);
      bg.lineStyle(3.5, 0xbae6fd, 0.95);
      bg.fillCircle(0, 0, 25);
      bg.strokeCircle(0, 0, 25);
      bg.fillStyle(0xffffff, 0.75);
      bg.fillCircle(-8, -9, 6);
      bubble.add(bg);
      bubble.setSize(62, 62);
      bubble.setInteractive({ useHandCursor: true });
      bubble.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playBubble(6);
        this.tweens.add({ targets: bubble, scale: 1.28, duration: 160, yoyo: true, ease: 'Back.easeOut' });
        this.showFloatingToast(leftX, leftY - 82, '🫧 False Vacuum Bubble: Quantum Horizon Safe!', '#E0F2FE', '#1E3A8A');
        this.spawnSparkles(leftX, leftY - 26, '#38BDF8', 12);
      });
    } else if (d.id === 3) {
      // Orbiting Golden Dyson-Swarm Mirror Drone Beacon
      const dyson = this.add.container(leftX, leftY - 28).setDepth(12);
      const dg = this.add.graphics();
      dg.fillStyle(0xfacc15, 1);
      dg.lineStyle(3, 0x2b2336, 1);
      dg.fillCircle(0, 0, 14);
      dg.strokeCircle(0, 0, 14);
      const ring = this.add.container(0, 0);
      const rg = this.add.graphics();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i;
        rg.fillStyle(0xfef08a, 1);
        rg.lineStyle(2, 0x2b2336, 1);
        rg.fillRoundedRect(Math.cos(a) * 26 - 5, Math.sin(a) * 18 - 4, 10, 8, 2);
        rg.strokeRoundedRect(Math.cos(a) * 26 - 5, Math.sin(a) * 18 - 4, 10, 8, 2);
      }
      ring.add(rg);
      dyson.add([dg, ring]);
      dyson.setSize(70, 64);
      dyson.setInteractive({ useHandCursor: true });
      dyson.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: ring, angle: ring.angle + 360, duration: 500, ease: 'Cubic.easeOut' });
        this.showFloatingToast(leftX, leftY - 84, '🔆 Dyson Swarm: Type-II Solar Harvest!', '#FEF9C3', '#78350F');
        this.spawnSparkles(leftX, leftY - 28, '#FACC15', 14);
      });
    } else if (d.id === 4) {
      // Spinning O'Neill Cylinder Garden!
      const cylRoot = this.add.container(leftX, leftY - 26).setDepth(12);
      const wheel = this.add.container(0, 0);
      const wg = this.add.graphics();
      wg.fillStyle(0x0f172a, 1);
      wg.lineStyle(4, 0x38bdf8, 1);
      wg.fillCircle(0, 0, 26);
      wg.strokeCircle(0, 0, 26);
      wg.fillStyle(0x22c55e, 1);
      wg.fillCircle(0, -14, 7);
      wg.fillCircle(14, 6, 7);
      wg.fillCircle(-14, 6, 7);
      wg.fillStyle(0xfef08a, 1);
      wg.fillCircle(0, 0, 6);
      wheel.add(wg);
      cylRoot.add(wheel);
      cylRoot.setSize(66, 66);
      cylRoot.setInteractive({ useHandCursor: true });
      cylRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playPendulumChime();
        this.tweens.add({ targets: wheel, angle: wheel.angle + 540, duration: 600, ease: 'Cubic.easeOut' });
        this.showFloatingToast(leftX, leftY - 82, "🎡 O'Neill Cylinder: 1-g Spin Garden!", '#DCFCE7', '#15803D');
        this.spawnSparkles(leftX, leftY - 26, '#22C55E', 14);
      });
    } else if (d.id === 5) {
      // Twin Wormhole Portal Arch
      const wh = this.add.container(leftX, leftY - 24).setDepth(12);
      const wg = this.add.graphics();
      wg.fillStyle(0x7c3aed, 1);
      wg.lineStyle(3.5, 0x22d3ee, 1);
      wg.fillCircle(0, 0, 24);
      wg.strokeCircle(0, 0, 24);
      wg.fillStyle(0x0f0c29, 1);
      wg.fillCircle(0, 0, 12);
      wh.add(wg);
      wh.setSize(62, 62);
      wh.setInteractive({ useHandCursor: true });
      wh.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: wh, scale: 1.26, angle: wh.angle + 180, duration: 240, yoyo: true });
        this.showFloatingToast(leftX, leftY - 82, '🌀 Wormhole Arch: Spacetime Shortcut Pulse!', '#F3E8FF', '#4C1D95');
        this.spawnSparkles(leftX, leftY - 24, '#A855F7', 14);
      });
    } else if (d.id === 6) {
      // Floating Diamond Raindrops above Neptune!
      const neptune = this.add.container(leftX, leftY - 22).setDepth(12);
      const ng = this.add.graphics();
      ng.fillStyle(0x1d4ed8, 1);
      ng.lineStyle(3.5, 0x38bdf8, 1);
      ng.fillCircle(0, 4, 22);
      ng.strokeCircle(0, 4, 22);
      // Floating diamond crystals above Neptune
      const diamonds = this.add.container(0, -28);
      const dg = this.add.graphics();
      [-14, 0, 14].forEach((dx, idx) => {
        const dy = idx === 1 ? -6 : 2;
        dg.fillStyle(0xa5f3fc, 1);
        dg.lineStyle(2, 0x2b2336, 1);
        dg.beginPath();
        dg.moveTo(dx, dy - 7);
        dg.lineTo(dx + 5, dy);
        dg.lineTo(dx, dy + 7);
        dg.lineTo(dx - 5, dy);
        dg.closePath();
        dg.fillPath();
        dg.strokePath();
      });
      diamonds.add(dg);
      neptune.add([ng, diamonds]);
      neptune.setSize(66, 76);
      neptune.setInteractive({ useHandCursor: true });
      neptune.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playBeakerClink(1.3);
        this.tweens.add({ targets: diamonds, y: -12, duration: 220, yoyo: true, ease: 'Bounce.easeOut' });
        this.showFloatingToast(leftX, leftY - 86, "💎 Neptune's Diamond Rain Shower!", '#CFFAFE', '#0369A1');
        for (let i = 0; i < 12; i++) {
          this.spawnParticle(
            leftX + Phaser.Math.Between(-20, 20),
            leftY - 52,
            Phaser.Math.Between(-18, 18),
            Phaser.Math.Between(45, 95),
            i % 2 === 0 ? 0xa5f3fc : 0x38bdf8,
            5,
            0.8
          );
        }
      });
    } else if (d.id === 7) {
      // Mini DART Probe playfully nudging a pebble-asteroid!
      const dartRoot = this.add.container(leftX, leftY - 26).setDepth(12);
      const probe = this.add.rectangle(-20, 0, 18, 12, 0x38bdf8, 1).setStrokeStyle(2.5, 0x2b2336);
      const asteroid = this.add.circle(16, 0, 14, 0x78716c, 1).setStrokeStyle(3, 0x2b2336);
      dartRoot.add([probe, asteroid]);
      dartRoot.setSize(76, 56);
      dartRoot.setInteractive({ useHandCursor: true });
      dartRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playPop(true);
        this.tweens.add({
          targets: probe,
          x: 2,
          duration: 140,
          yoyo: true,
          onYoyo: () => {
            this.tweens.add({ targets: asteroid, x: 32, y: -12, angle: 45, duration: 220, yoyo: true, ease: 'Back.easeOut' });
            this.spawnSparkles(leftX + 10, leftY - 26, '#10B981', 12);
          },
        });
        this.showFloatingToast(leftX, leftY - 82, '🎯 Mini DART Probe: Asteroid Safely Nudged!', '#D1FAE5', '#047857');
      });
    } else {
      // District 8 Left: LIGO Gravitational-Wave Laser Dish
      const ligo = this.add.container(leftX, leftY - 22).setDepth(12);
      const lg = this.add.graphics();
      lg.fillStyle(0x1e1b4b, 1);
      lg.lineStyle(3.5, 0x22d3ee, 1);
      lg.fillRoundedRect(-24, -22, 48, 44, 10);
      lg.strokeRoundedRect(-24, -22, 48, 44, 10);
      lg.lineStyle(4, 0xfacc15, 1);
      lg.beginPath();
      lg.moveTo(-12, 10);
      lg.lineTo(-12, -12);
      lg.moveTo(-12, 10);
      lg.lineTo(14, 10);
      lg.strokePath();
      ligo.add(lg);
      ligo.setSize(64, 62);
      ligo.setInteractive({ useHandCursor: true });
      ligo.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(true);
        this.tweens.add({ targets: ligo, scale: 1.2, duration: 150, yoyo: true });
        this.showFloatingToast(leftX, leftY - 84, '〰️ LIGO Interferometer: Black Hole Chirp Detected!', '#CFFAFE', '#0E7490');
        this.spawnSparkles(leftX, leftY - 24, '#22D3EE', 14);
      });
    }

    // 2. Right roadside interactive toy: Cosmic Megastructures 850 Plinth (D8) or Tappable Accretion Beacon
    if (d.id === 8) {
      const plinth = this.add.container(rightX, rightY).setDepth(12);
      const pg = this.add.graphics();
      pg.fillStyle(0x1e1b4b, 1);
      pg.lineStyle(3.5, 0xfacc15, 1);
      pg.fillRoundedRect(-24, -50, 48, 50, 10);
      pg.strokeRoundedRect(-24, -50, 48, 50, 10);
      const badge = this.add
        .text(0, -25, '850', { fontFamily: '"LilitaOne", sans-serif', fontSize: '18px', color: '#FACC15' })
        .setOrigin(0.5);
      plinth.add([pg, badge]);
      plinth.setSize(64, 72);
      plinth.setInteractive({ useHandCursor: true });
      plinth.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playFirework();
        this.tweens.add({ targets: plinth, scale: 1.24, duration: 150, yoyo: true });
        this.spawnFireworkBurst(rightX, rightY - 140);
        this.showFloatingToast(rightX, rightY - 96, '🌟 Type-II Cosmic Megastructures Capstone 850!', '#FEF08A', '#312E81');
      });
    } else {
      const beacon = this.add.container(rightX, rightY).setDepth(12);
      const pg = this.add.graphics();
      pg.fillStyle(0x312e81, 1);
      pg.lineStyle(3.5, 0x2b2336, 1);
      pg.fillRoundedRect(-6, -56, 12, 58, 5);
      pg.strokeRoundedRect(-6, -56, 12, 58, 5);
      pg.fillRoundedRect(-15, -4, 30, 10, 5);
      pg.strokeRoundedRect(-15, -4, 30, 10, 5);
      const orbColor = Phaser.Display.Color.HexStringToColor(d.accentColor).color;
      const orb = this.add.circle(0, -66, 13, orbColor, 1).setStrokeStyle(3, 0xfef08a);
      beacon.add([pg, orb]);
      beacon.setSize(54, 90);
      beacon.setInteractive({ useHandCursor: true });
      beacon.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: orb, scale: 1.38, duration: 150, yoyo: true });
        this.showFloatingToast(rightX, rightY - 96, `${d.icon} ${d.shortName}: Cosmic Relay Active!`, '#FEF08A', '#1E1B4B');
        this.spawnSparkles(rightX, rightY - 66, d.accentColor, 12);
      });
    }
  }

  private buildOriginEcologyDistrictToys(d: RegionDef['districts'][number]): void {
    const leftX = d.startX + 78;
    const leftY = 696;
    const rightX = d.endX - 78;
    const rightY = 696;

    // 1. Left roadside interactive toy tailored per district
    if (d.id === 1) {
      // Marching Leafcutter Ant Terrarium carrying glowing leaf tiles
      const terrarium = this.add.container(leftX, leftY).setDepth(12);
      const tg = this.add.graphics();
      tg.fillStyle(0xd1fae5, 0.92);
      tg.lineStyle(3.5, 0x2b2336, 1);
      tg.fillRoundedRect(-26, -48, 52, 48, 12);
      tg.strokeRoundedRect(-26, -48, 52, 48, 12);
      tg.fillStyle(0x92400e, 1);
      tg.fillRoundedRect(-24, -18, 48, 16, 6);
      // Leaf tile + cute ant silhouette
      const leaf = this.add.ellipse(0, -34, 24, 14, 0x10b981, 1).setStrokeStyle(2.5, 0x2b2336);
      terrarium.add([tg, leaf]);
      terrarium.setSize(64, 68);
      terrarium.setInteractive({ useHandCursor: true });
      terrarium.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playPop(true);
        this.tweens.add({ targets: leaf, x: 10, angle: 16, duration: 150, yoyo: true, repeat: 1 });
        this.showFloatingToast(leftX, leftY - 76, '🐜 Leafcutter Colony: Composting Fungus Farm!', '#ECFDF5', '#047857');
        this.spawnSparkles(leftX, leftY - 36, '#10B981', 12);
      });
    } else if (d.id === 2) {
      // Tappable Hydrothermal Vent that puffs shimmering bubbles!
      const vent = this.add.container(leftX, leftY).setDepth(12);
      const vg = this.add.graphics();
      vg.fillStyle(0x334155, 1);
      vg.lineStyle(3.5, 0x2b2336, 1);
      vg.beginPath();
      vg.moveTo(-24, 0);
      vg.lineTo(-14, -46);
      vg.lineTo(14, -46);
      vg.lineTo(24, 0);
      vg.closePath();
      vg.fillPath();
      vg.strokePath();
      vg.fillStyle(0x22d3ee, 0.9);
      vg.fillEllipse(0, -46, 26, 9);
      vg.strokeEllipse(0, -46, 26, 9);
      const glow = this.add.circle(0, -54, 14, 0x22d3ee, 0.35);
      vent.add([vg, glow]);
      vent.setSize(64, 78);
      vent.setInteractive({ useHandCursor: true });
      vent.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playBubble(7);
        this.tweens.add({ targets: [vent, glow], scaleX: 1.15, scaleY: 0.9, duration: 140, yoyo: true });
        this.showFloatingToast(leftX, leftY - 82, '🫧 Hydrothermal Vent: Shimmering Protocell Bubbles!', '#CFFAFE', '#0E7490');
        for (let i = 0; i < 14; i++) {
          this.spawnParticle(
            leftX + Phaser.Math.Between(-16, 16),
            leftY - 48,
            Phaser.Math.Between(-22, 22),
            Phaser.Math.Between(-110, -55),
            i % 2 === 0 ? 0x22d3ee : 0xfef08a,
            Phaser.Math.Between(4, 7),
            0.95
          );
        }
      });
    } else if (d.id === 3) {
      // Glowing Fungal Roots that pulse nutrients between trees!
      const rootNode = this.add.container(leftX, leftY).setDepth(12);
      const rg = this.add.graphics();
      rg.lineStyle(4, 0xfacc15, 0.92);
      rg.beginPath();
      rg.moveTo(-28, -8);
      rg.lineTo(-10, -24);
      rg.lineTo(10, -14);
      rg.lineTo(28, -28);
      rg.strokePath();
      // Twin mini-trees linked by glowing fungal filaments
      rg.fillStyle(0x059669, 1);
      rg.lineStyle(3, 0x2b2336, 1);
      rg.fillCircle(-24, -44, 14);
      rg.strokeCircle(-24, -44, 14);
      rg.fillCircle(24, -44, 14);
      rg.strokeCircle(24, -44, 14);
      const pulseOrb = this.add.circle(-18, -16, 6, 0xfef08a, 1).setStrokeStyle(2, 0x2b2336);
      rootNode.add([rg, pulseOrb]);
      rootNode.setSize(76, 74);
      rootNode.setInteractive({ useHandCursor: true });
      rootNode.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(false);
        pulseOrb.setPosition(-22, -12);
        this.tweens.add({ targets: pulseOrb, x: 24, y: -26, duration: 420, ease: 'Sine.easeInOut' });
        this.showFloatingToast(leftX, leftY - 82, '🍄 Wood-Wide Web: Sugar & Phosphorus Pulse!', '#FEF08A', '#065F46');
        this.spawnSparkles(leftX, leftY - 24, '#FACC15', 14);
      });
    } else if (d.id === 4) {
      // Waggle-Dancing Honeybee Hive
      const hive = this.add.container(leftX, leftY).setDepth(12);
      const hg = this.add.graphics();
      hg.fillStyle(0xf59e0b, 1);
      hg.lineStyle(3.5, 0x2b2336, 1);
      hg.fillRoundedRect(-22, -48, 44, 48, 16);
      hg.strokeRoundedRect(-22, -48, 44, 48, 16);
      hg.fillStyle(0x2b2336, 1);
      hg.fillCircle(0, -18, 8);
      const bee = this.add.circle(0, -56, 7, 0xfacc15, 1).setStrokeStyle(2.5, 0x2b2336);
      hive.add([hg, bee]);
      hive.setSize(62, 80);
      hive.setInteractive({ useHandCursor: true });
      hive.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playPendulumChime();
        this.tweens.add({ targets: bee, x: 18, duration: 140, yoyo: true, repeat: 2 });
        this.showFloatingToast(leftX, leftY - 84, '🐝 Waggle Dance: 45° Solar Vector Quorum!', '#FEF9C3', '#B45309');
        this.spawnSparkles(leftX, leftY - 52, '#F59E0B', 10);
      });
    } else if (d.id === 5 || d.id === 6) {
      // Storytelling Campfire (D5) or Optimistic Stargazing Compass (D6)
      const isFire = d.id === 5;
      const toy = this.add.container(leftX, leftY).setDepth(12);
      const cg = this.add.graphics();
      if (isFire) {
        cg.fillStyle(0x78350f, 1);
        cg.lineStyle(3, 0x2b2336, 1);
        cg.fillRoundedRect(-22, -12, 44, 12, 5);
        cg.strokeRoundedRect(-22, -12, 44, 12, 5);
        cg.fillStyle(0xf97316, 1);
        cg.fillCircle(0, -26, 16);
        cg.strokeCircle(0, -26, 16);
        cg.fillStyle(0xfef08a, 1);
        cg.fillCircle(0, -24, 8);
      } else {
        cg.fillStyle(0x4c1d95, 1);
        cg.lineStyle(3.5, 0x2b2336, 1);
        cg.fillCircle(0, -30, 22);
        cg.strokeCircle(0, -30, 22);
        cg.fillStyle(0xfacc15, 1);
        cg.fillCircle(0, -30, 8);
      }
      toy.add(cg);
      toy.setSize(62, 68);
      toy.setInteractive({ useHandCursor: true });
      toy.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(false);
        this.tweens.add({ targets: toy, scale: 1.2, duration: 150, yoyo: true });
        this.showFloatingToast(
          leftX,
          leftY - 76,
          isFire ? '🔥 Collective Storytelling: Shared Myths!' : '🌟 Optimistic Nihilism: Curiosity & Kindness!',
          '#FEF08A',
          isFire ? '#9A3412' : '#5B21B6'
        );
        this.spawnSparkles(leftX, leftY - 30, isFire ? '#F97316' : '#A78BFA', 12);
      });
    } else if (d.id === 7) {
      // Spinning Coriolis Globe!
      let spinCount = 0;
      const globeRoot = this.add.container(leftX, leftY).setDepth(12);
      const stand = this.add.graphics();
      stand.fillStyle(0x475569, 1);
      stand.lineStyle(3.5, 0x2b2336, 1);
      stand.fillRoundedRect(-18, -8, 36, 12, 5);
      stand.strokeRoundedRect(-18, -8, 36, 12, 5);
      stand.fillRoundedRect(-5, -36, 10, 30, 4);
      stand.strokeRoundedRect(-5, -36, 10, 30, 4);
      const globe = this.add.container(0, -56);
      const gg = this.add.graphics();
      gg.fillStyle(0x0284c7, 1);
      gg.lineStyle(3.5, 0x2b2336, 1);
      gg.fillCircle(0, 0, 24);
      gg.strokeCircle(0, 0, 24);
      gg.fillStyle(0x10b981, 1);
      gg.fillEllipse(-6, -6, 16, 12);
      gg.fillEllipse(8, 7, 14, 10);
      gg.lineStyle(2.5, 0xffffff, 0.85);
      gg.beginPath();
      gg.arc(0, 0, 15, 0.3, Math.PI * 1.15);
      gg.strokePath();
      globe.add(gg);
      globeRoot.add([stand, globe]);
      globeRoot.setSize(66, 94);
      globeRoot.setInteractive({ useHandCursor: true });
      globeRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        spinCount++;
        this.audio.playPendulumChime();
        this.tweens.add({ targets: globe, angle: globe.angle + 360, duration: 480, ease: 'Cubic.easeOut' });
        this.showFloatingToast(
          leftX,
          leftY - 96,
          spinCount % 2 === 1 ? '🌀 Coriolis Globe: 2× Spin Storm Spirals!' : '🌍 12-Hour Day & Equatorial Bulge!',
          '#CFFAFE',
          '#0E7490'
        );
        this.spawnSparkles(leftX, leftY - 56, '#38BDF8', 12);
      });
    } else {
      // District 8 Left: Mini Aurora Curtain that ripples when tapped!
      const auroraRoot = this.add.container(leftX, leftY).setDepth(12);
      const ribbons: Phaser.GameObjects.Rectangle[] = [];
      const colors = [0x10b981, 0x22d3ee, 0xa855f7, 0x34d399];
      colors.forEach((col, i) => {
        const r = this.add
          .rectangle(-18 + i * 12, -52 + (i % 2) * 6, 10, 56, col, 0.82)
          .setStrokeStyle(2, 0x2b2336, 0.55);
        ribbons.push(r);
        auroraRoot.add(r);
      });
      auroraRoot.setSize(68, 92);
      auroraRoot.setInteractive({ useHandCursor: true });
      auroraRoot.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(false);
        ribbons.forEach((r, idx) => {
          this.tweens.add({
            targets: r,
            scaleY: 1.38,
            y: r.y - 10,
            duration: 180,
            delay: idx * 55,
            yoyo: true,
            ease: 'Sine.easeInOut',
          });
        });
        this.showFloatingToast(leftX, leftY - 98, '🌌 Aurora Curtain: Excited O₂ & N₂ Ripple!', '#A7F3D0', '#065F46');
        this.spawnSparkles(leftX, leftY - 58, '#34D399', 14);
        this.spawnSparkles(leftX, leftY - 58, '#C084FC', 8);
      });
    }

    // 2. Right roadside interactive toy: Rippling Mini Aurora Curtain (D7), Living-Earth 800 Plinth (D8), or Hydrothermal/Ecology Beacon
    if (d.id === 8) {
      const plinth = this.add.container(rightX, rightY).setDepth(12);
      const pg = this.add.graphics();
      pg.fillStyle(0x064e3b, 1);
      pg.lineStyle(3.5, 0x2dd4bf, 1);
      pg.fillRoundedRect(-24, -50, 48, 50, 10);
      pg.strokeRoundedRect(-24, -50, 48, 50, 10);
      const badge = this.add
        .text(0, -25, '800', { fontFamily: '"LilitaOne", sans-serif', fontSize: '18px', color: '#FACC15' })
        .setOrigin(0.5);
      plinth.add([pg, badge]);
      plinth.setSize(64, 72);
      plinth.setInteractive({ useHandCursor: true });
      plinth.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playFirework();
        this.tweens.add({ targets: plinth, scale: 1.24, duration: 150, yoyo: true });
        this.spawnFireworkBurst(rightX, rightY - 140);
        this.showFloatingToast(rightX, rightY - 96, '🌍 Living-Earth Biosphere Capstone 800!', '#FEF08A', '#047857');
      });
    } else if (d.id === 7) {
      // Rippling Mini Aurora Curtain on D7's eastern edge too!
      const auroraCurtain = this.add.container(rightX, rightY).setDepth(12);
      const bars: Phaser.GameObjects.Rectangle[] = [];
      [0x10b981, 0x38bdf8, 0xe879f9, 0x2dd4bf].forEach((col, i) => {
        const b = this.add.rectangle(-18 + i * 12, -52, 10, 56, col, 0.85).setStrokeStyle(2, 0x2b2336, 0.5);
        bars.push(b);
        auroraCurtain.add(b);
      });
      auroraCurtain.setSize(68, 92);
      auroraCurtain.setInteractive({ useHandCursor: true });
      auroraCurtain.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playStickerChime(false);
        bars.forEach((b, idx) => {
          this.tweens.add({ targets: b, scaleY: 1.38, y: b.y - 10, duration: 180, delay: idx * 55, yoyo: true });
        });
        this.showFloatingToast(rightX, rightY - 98, '🌌 Magnetosphere Aurora Ripple!', '#A7F3D0', '#312E81');
        this.spawnSparkles(rightX, rightY - 58, '#10B981', 12);
      });
    } else {
      // Tappable Hydrothermal Bubble Vent / Ecology Sparkle Post on district far corner
      const post = this.add.container(rightX, rightY).setDepth(12);
      const pg = this.add.graphics();
      pg.fillStyle(0x0f766e, 1);
      pg.lineStyle(3.5, 0x2b2336, 1);
      pg.fillRoundedRect(-6, -56, 12, 58, 5);
      pg.strokeRoundedRect(-6, -56, 12, 58, 5);
      pg.fillRoundedRect(-15, -4, 30, 10, 5);
      pg.strokeRoundedRect(-15, -4, 30, 10, 5);
      const orb = this.add.circle(0, -66, 13, 0x34d399, 1).setStrokeStyle(3, 0x2b2336);
      post.add([pg, orb]);
      post.setSize(54, 90);
      post.setInteractive({ useHandCursor: true });
      post.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playBubble(5);
        this.tweens.add({ targets: orb, scale: 1.38, duration: 150, yoyo: true });
        this.showFloatingToast(rightX, rightY - 96, '🌿 Living-Earth Biosphere Pulse!', '#ECFDF5', '#047857');
        this.spawnSparkles(rightX, rightY - 66, '#10B981', 12);
      });
    }
  }

  private buildKineticBuildingProp(space: SpaceDef): Phaser.GameObjects.Container | undefined {
    if (space.animKind === 'nightingale_rose_dial') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0xfffbeb, 1);
      g.lineStyle(2, 0x78350f, 1);
      g.fillCircle(0, 0, 10);
      g.strokeCircle(0, 0, 10);
      g.fillStyle(0x0e7490, 1);
      g.fillTriangle(0, 0, -8, -6, 6, -8);
      g.fillStyle(0xbe123c, 1);
      g.fillTriangle(0, 0, 8, 4, -2, 9);
      g.fillStyle(0xfacc15, 1);
      g.fillCircle(0, 0, 3);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'trench_rail_switch') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0x475569, 1);
      g.lineStyle(2, 0x2b2336, 1);
      g.fillRoundedRect(-12, -2, 24, 10, 3);
      g.strokeRoundedRect(-12, -2, 24, 10, 3);
      g.fillStyle(0xfacc15, 1);
      g.fillRect(-2, -12, 4, 12);
      g.fillStyle(0x22c55e, 1);
      g.fillCircle(0, -12, 4);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'dowding_radar_sweep') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0x064e3b, 1);
      g.lineStyle(2, 0x34d399, 1);
      g.fillCircle(0, 0, 10);
      g.strokeCircle(0, 0, 10);
      g.lineStyle(2, 0x6ee7b7, 1);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(7, -6);
      g.strokePath();
      g.fillStyle(0xfef08a, 1);
      g.fillCircle(5, -4, 2.2);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'liberty_gantry_crane') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0x1e40af, 1);
      g.lineStyle(2, 0x2b2336, 1);
      g.fillRect(-13, -10, 26, 4);
      g.fillRect(-11, -6, 3, 14);
      g.fillRect(8, -6, 3, 14);
      g.fillStyle(0x60a5fa, 1);
      g.fillRoundedRect(-6, -2, 12, 8, 2);
      g.strokeRoundedRect(-6, -2, 12, 8, 2);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'mulberry_caisson_wave') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0x0284c7, 1);
      g.fillRoundedRect(-14, 2, 28, 6, 3);
      g.fillStyle(0x94a3b8, 1);
      g.lineStyle(2, 0x1e293b, 1);
      g.fillRoundedRect(-10, -7, 20, 10, 3);
      g.strokeRoundedRect(-10, -7, 20, 10, 3);
      g.fillStyle(0xfacc15, 1);
      g.fillRect(-6, -11, 12, 3);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'berlin_airlift_corridor') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0xe2e8f0, 1);
      g.lineStyle(2, 0x0f766e, 1);
      g.fillRoundedRect(-12, -3, 24, 6, 3);
      g.strokeRoundedRect(-12, -3, 24, 6, 3);
      g.fillStyle(0x0d9488, 1);
      g.fillTriangle(-2, -3, 6, -11, 8, -3);
      g.fillStyle(0x5eead4, 1);
      g.fillCircle(-13, 6, 3);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'saturn_v_gantry') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0xf8fafc, 1);
      g.lineStyle(2, 0x0f172a, 1);
      g.fillRoundedRect(-4, -10, 8, 18, 3);
      g.strokeRoundedRect(-4, -10, 8, 18, 3);
      g.fillStyle(0x0284c7, 1);
      g.fillTriangle(-4, -10, 0, -16, 4, -10);
      g.fillStyle(0xf59e0b, 1);
      g.fillCircle(0, 10, 3.5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'capstone_globe_dome') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0x0284c7, 1);
      g.lineStyle(2, 0xd97706, 1);
      g.fillCircle(0, 0, 10);
      g.strokeCircle(0, 0, 10);
      g.lineStyle(1.5, 0xfde047, 1);
      g.strokeEllipse(0, 0, 10, 20);
      g.fillStyle(0xfde047, 1);
      g.fillCircle(0, -12, 3);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'danube_pontoon') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0xbe123c, 1);
      g.lineStyle(2, 0x2b2336, 1);
      g.fillEllipse(0, -4, 22, 14);
      g.strokeEllipse(0, -4, 22, 14);
      g.fillStyle(0xfacc15, 1);
      g.fillCircle(0, -12, 4);
      g.fillStyle(0x0e7490, 1);
      g.fillRoundedRect(-14, 2, 28, 6, 3);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'starfort_bastion') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0xfef3c7, 1);
      g.lineStyle(2, 0xbe123c, 1);
      g.fillTriangle(0, -12, 11, 6, -11, 6);
      g.strokeTriangle(0, -12, 11, 6, -11, 6);
      g.fillTriangle(0, 12, 11, -6, -11, -6);
      g.strokeTriangle(0, 12, 11, -6, -11, -6);
      g.fillStyle(0xfacc15, 1);
      g.fillCircle(0, 0, 3.5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'turtle_ship_prow') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0x7c2d12, 1);
      g.lineStyle(2, 0x2b2336, 1);
      g.fillRoundedRect(-14, 1, 28, 7, 3);
      g.strokeRoundedRect(-14, 1, 28, 7, 3);
      g.fillStyle(0x0f766e, 1);
      g.fillEllipse(0, -3, 22, 10);
      g.strokeEllipse(0, -3, 22, 10);
      g.fillStyle(0xfacc15, 1);
      g.fillCircle(12, -3, 3.5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'vauban_zigzag') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0x1e40af, 1);
      g.lineStyle(2, 0x2b2336, 1);
      g.fillRoundedRect(-12, -9, 24, 18, 4);
      g.strokeRoundedRect(-12, -9, 24, 18, 4);
      g.lineStyle(2, 0xfacc15, 1);
      g.beginPath();
      g.moveTo(-8, -4);
      g.lineTo(8, -4);
      g.moveTo(-8, 2);
      g.lineTo(6, 5);
      g.strokePath();
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'qing_grain_barge') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0xb45309, 1);
      g.lineStyle(2, 0x2b2336, 1);
      g.fillRoundedRect(-14, 1, 28, 7, 3);
      g.strokeRoundedRect(-14, 1, 28, 7, 3);
      g.fillStyle(0xfacc15, 1);
      g.fillRoundedRect(-8, -8, 16, 9, 3);
      g.strokeRoundedRect(-8, -8, 16, 9, 3);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'marine_chronometer') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0xd97706, 1);
      g.lineStyle(2, 0x2b2336, 1);
      g.fillCircle(0, 0, 10);
      g.strokeCircle(0, 0, 10);
      g.fillStyle(0xfef9c3, 1);
      g.fillCircle(0, 0, 6.5);
      g.lineStyle(2, 0x1e3a8a, 1);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, -5);
      g.moveTo(0, 0);
      g.lineTo(4, 1);
      g.strokePath();
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'minard_ribbon') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0xfef3c7, 1);
      g.lineStyle(2, 0x78350f, 1);
      g.fillRoundedRect(-14, -9, 28, 18, 4);
      g.strokeRoundedRect(-14, -9, 28, 18, 4);
      g.fillStyle(0xd97706, 1);
      g.fillRect(-10, -5, 20, 5);
      g.fillStyle(0x1e293b, 1);
      g.fillRect(-10, 2, 18, 3.5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'chappe_semaphore') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0x78350f, 1);
      g.fillRect(-2, -6, 4, 14);
      g.fillStyle(0x1e293b, 1);
      g.lineStyle(1.5, 0xfacc15, 1);
      g.fillRect(-13, -9, 26, 4);
      g.strokeRect(-13, -9, 26, 4);
      g.fillStyle(0xfacc15, 1);
      g.fillRect(-14, -14, 4, 9);
      g.fillRect(10, -7, 4, 9);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'yam_courier_post') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0xfacc15, 1);
      g.lineStyle(2, 0x2b2336, 1);
      g.fillRoundedRect(-7, -10, 14, 18, 5);
      g.strokeRoundedRect(-7, -10, 14, 18, 5);
      g.fillStyle(0x4d7c0f, 1);
      g.fillCircle(0, -4, 3);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'angkor_water_baray') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0x0f766e, 1);
      g.lineStyle(2, 0x2b2336, 1);
      g.fillRoundedRect(-14, -4, 28, 10, 4);
      g.strokeRoundedRect(-14, -4, 28, 10, 4);
      g.fillStyle(0xf59e0b, 1);
      g.fillCircle(0, -6, 6);
      g.strokeCircle(0, -6, 6);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'hakata_typhoon_swirl') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.lineStyle(2.5, 0x3730a3, 1);
      g.strokeCircle(0, 0, 9);
      g.fillStyle(0x38bdf8, 1);
      g.fillCircle(0, 0, 4);
      g.fillStyle(0x3730a3, 1);
      g.fillCircle(8, -4, 3);
      g.fillCircle(-8, 4, 3);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'hussite_wagon_fort') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0xb45309, 1);
      g.lineStyle(2, 0x2b2336, 1);
      g.fillRoundedRect(-12, -5, 24, 10, 3);
      g.strokeRoundedRect(-12, -5, 24, 10, 3);
      g.fillStyle(0xb91c1c, 1);
      g.fillTriangle(-6, -5, 8, -11, -6, -15);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'ming_treasure_sail') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0xdc2626, 1);
      g.lineStyle(2, 0x2b2336, 1);
      g.fillRoundedRect(-9, -11, 18, 16, 3);
      g.strokeRoundedRect(-9, -11, 18, 16, 3);
      g.fillStyle(0xfacc15, 1);
      g.fillRect(-8, -6, 16, 2.5);
      g.fillRect(-8, -1, 16, 2.5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'swahili_dhow_sail') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0x9a3412, 1);
      g.lineStyle(2, 0x2b2336, 1);
      g.fillRoundedRect(-12, 2, 24, 6, 3);
      g.strokeRoundedRect(-12, 2, 24, 6, 3);
      g.fillStyle(0xfef3c7, 1);
      g.fillTriangle(-8, 1, 8, -12, 10, 1);
      g.strokeTriangle(-8, 1, 8, -12, 10, 1);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'inca_chinampa_terrace') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0xc2410c, 1);
      g.lineStyle(2, 0x2b2336, 1);
      g.fillRoundedRect(-14, 1, 28, 7, 2);
      g.strokeRoundedRect(-14, 1, 28, 7, 2);
      g.fillStyle(0x15803d, 1);
      g.fillRoundedRect(-10, -7, 20, 8, 2);
      g.strokeRoundedRect(-10, -7, 20, 8, 2);
      g.fillStyle(0xfacc15, 1);
      g.fillCircle(0, -9, 3.5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'venetian_galley_hull') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0x78350f, 1);
      g.lineStyle(2, 0x2b2336, 1);
      g.fillRoundedRect(-14, 2, 28, 6, 3);
      g.strokeRoundedRect(-14, 2, 28, 6, 3);
      g.fillStyle(0xb91c1c, 1);
      g.fillTriangle(-7, 1, 0, -11, 9, 1);
      g.strokeTriangle(-7, 1, 0, -11, 9, 1);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'bronze_trade_galley') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0x9a3412, 1);
      g.lineStyle(2, 0x2b2336, 1);
      g.fillRoundedRect(-12, 2, 24, 7, 3);
      g.strokeRoundedRect(-12, 2, 24, 7, 3);
      g.fillStyle(0xfef3c7, 1);
      g.fillRoundedRect(-7, -10, 14, 11, 2);
      g.strokeRoundedRect(-7, -10, 14, 11, 2);
      g.fillStyle(0xd97706, 1);
      g.fillRect(-7, -6, 14, 3);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'unit_block_parade') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.lineStyle(2, 0x2b2336, 1);
      g.fillStyle(0x2563eb, 1);
      g.fillRoundedRect(-14, -5, 12, 10, 2);
      g.strokeRoundedRect(-14, -5, 12, 10, 2);
      g.fillStyle(0xb91c1c, 1);
      g.fillRoundedRect(2, -5, 12, 10, 2);
      g.strokeRoundedRect(2, -5, 12, 10, 2);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'corvus_trireme') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0xb91c1c, 1);
      g.lineStyle(2, 0x2b2336, 1);
      g.fillRoundedRect(-12, 0, 24, 8, 3);
      g.strokeRoundedRect(-12, 0, 24, 8, 3);
      g.fillStyle(0xf59e0b, 1);
      g.fillRoundedRect(-2, -10, 14, 5, 2);
      g.strokeRoundedRect(-2, -10, 14, 5, 2);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'aqueduct_arches') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0xe7d6be, 1);
      g.lineStyle(2, 0x2b2336, 1);
      g.fillRoundedRect(-14, -6, 28, 12, 3);
      g.strokeRoundedRect(-14, -6, 28, 12, 3);
      g.fillStyle(0x0284c7, 1);
      g.fillRect(-13, -5, 26, 4);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'camel_caravan_wind') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0x047857, 1);
      g.lineStyle(2, 0x2b2336, 1);
      g.fillTriangle(-12, -7, 12, 0, -12, 7);
      g.strokeTriangle(-12, -7, 12, 0, -12, 7);
      g.fillStyle(0xf59e0b, 1);
      g.fillCircle(-12, 0, 4);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'bosphorus_beacon') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0xf59e0b, 1);
      g.lineStyle(2, 0x2b2336, 1);
      g.fillCircle(0, 0, 8);
      g.strokeCircle(0, 0, 8);
      g.fillStyle(0x7e22ce, 1);
      g.fillCircle(0, 0, 4);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'viking_longship_prow') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0x78350f, 1);
      g.lineStyle(2, 0x2b2336, 1);
      g.fillRoundedRect(-14, 2, 28, 6, 3);
      g.strokeRoundedRect(-14, 2, 28, 6, 3);
      g.fillStyle(0xb91c1c, 1);
      g.fillRoundedRect(-6, -10, 12, 11, 2);
      g.strokeRoundedRect(-6, -10, 12, 11, 2);
      g.fillStyle(0xfef3c7, 1);
      g.fillRect(-2, -9, 4, 9);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'hanseatic_cog_sail') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0x7c2d12, 1);
      g.lineStyle(2, 0x2b2336, 1);
      g.fillRoundedRect(-12, 2, 24, 7, 3);
      g.strokeRoundedRect(-12, 2, 24, 7, 3);
      g.fillStyle(0xfffbeb, 1);
      g.fillRoundedRect(-8, -10, 14, 11, 2);
      g.strokeRoundedRect(-8, -10, 14, 11, 2);
      g.fillStyle(0xb91c1c, 1);
      g.fillRect(-8, -6, 14, 3);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'pulsar_lighthouse') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.lineStyle(3.5, 0x22d3ee, 0.9);
      g.lineBetween(-16, -7, 16, 7);
      g.fillStyle(0x06b6d4, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillCircle(0, 0, 7.5);
      g.strokeCircle(0, 0, 7.5);
      g.fillStyle(0xfef08a, 1);
      g.fillCircle(0, 0, 3);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'm87_accretion_ring') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.lineStyle(4.5, 0xf97316, 0.95);
      g.strokeCircle(0, 0, 11);
      g.lineStyle(2, 0xfef08a, 0.85);
      g.strokeCircle(0, 1.5, 8.5);
      g.fillStyle(0x090608, 1);
      g.fillCircle(0, 0, 6.5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'laniakea_filament') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.lineStyle(2.5, 0xf59e0b, 0.9);
      g.lineBetween(-13, -7, 0, 0);
      g.lineBetween(13, -6, 0, 0);
      g.lineBetween(-11, 9, 0, 0);
      g.lineBetween(12, 8, 0, 0);
      g.fillStyle(0xfacc15, 1);
      g.lineStyle(2, 0x2b2336, 1);
      g.fillCircle(0, 0, 5.5);
      g.strokeCircle(0, 0, 5.5);
      g.fillStyle(0x38bdf8, 1);
      g.fillCircle(13, -6, 3);
      g.fillCircle(-13, -7, 3);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'double_slit_wave') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0x1e1b4b, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillRoundedRect(-13, -9, 26, 18, 4);
      g.strokeRoundedRect(-13, -9, 26, 18, 4);
      [-5, 0, 5].forEach((sy) => {
        g.fillStyle(0x34d399, 0.95);
        g.fillRect(-8, sy - 1.5, 16, 3);
      });
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'icecube_cherenkov') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0x0ea5e9, 0.55);
      g.lineStyle(2.5, 0xbae6fd, 1);
      g.fillRoundedRect(-11, -11, 22, 22, 4);
      g.strokeRoundedRect(-11, -11, 22, 22, 4);
      g.fillStyle(0xfef08a, 1);
      g.fillCircle(0, 0, 4.5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'kilonova_ripple') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.lineStyle(2.5, 0xfacc15, 0.9);
      g.strokeCircle(0, 0, 12);
      g.fillStyle(0x38bdf8, 1);
      g.lineStyle(2, 0x2b2336, 1);
      g.fillCircle(-5, 0, 4.5);
      g.strokeCircle(-5, 0, 4.5);
      g.fillStyle(0xf59e0b, 1);
      g.fillCircle(5, 0, 4.5);
      g.strokeCircle(5, 0, 4.5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'cosmic_horizon_dial') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.lineStyle(2.5, 0x3b82f6, 0.9);
      g.strokeCircle(0, 0, 12);
      g.lineStyle(2, 0xf43f5e, 0.9);
      g.strokeTriangle(0, -9, -8, 6, 8, 6);
      g.fillStyle(0xfacc15, 1);
      g.fillCircle(0, -9, 2.8);
      g.fillCircle(-8, 6, 2.8);
      g.fillCircle(8, 6, 2.8);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'cosmic_scale_spiral') {
      const wrap = this.add.container(0, -70);
      const g = this.add.graphics();
      g.lineStyle(3, 0x14b8a6, 0.95);
      g.strokeEllipse(0, 0, 26, 12);
      g.lineStyle(2.5, 0xfacc15, 0.9);
      g.strokeEllipse(0, 0, 12, 26);
      g.fillStyle(0xfef08a, 1);
      g.lineStyle(2, 0x2b2336, 1);
      g.fillCircle(0, 0, 5);
      g.strokeCircle(0, 0, 5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'transit_dip') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0xfacc15, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillCircle(0, 0, 10);
      g.strokeCircle(0, 0, 10);
      g.fillStyle(0x38bdf8, 1);
      g.fillCircle(9, 2, 4.5);
      g.strokeCircle(9, 2, 4.5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'super_ring') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.lineStyle(3, 0xfacc15, 0.95);
      g.strokeEllipse(0, 0, 34, 11);
      g.lineStyle(2, 0xfef08a, 0.85);
      g.strokeEllipse(0, 0, 24, 7);
      g.fillStyle(0xf59e0b, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillCircle(0, 0, 7);
      g.strokeCircle(0, 0, 7);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'starshade_flower') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0xfacc15, 1);
      g.lineStyle(2, 0x2b2336, 1);
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i;
        g.fillCircle(Math.cos(a) * 8, Math.sin(a) * 8, 4.5);
        g.strokeCircle(Math.cos(a) * 8, Math.sin(a) * 8, 4.5);
      }
      g.fillStyle(0x0f172a, 1);
      g.fillCircle(0, 0, 5.5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'seti_waterfall') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0x0f172a, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillRoundedRect(-12, -9, 24, 18, 4);
      g.strokeRoundedRect(-12, -9, 24, 18, 4);
      g.lineStyle(2.5, 0xf59e0b, 0.95);
      g.lineBetween(-7, -5, -4, 5);
      g.lineStyle(2.5, 0x10b981, 0.95);
      g.lineBetween(2, -5, 5, 5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'spectral_barcode') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      const colors = [0x60a5fa, 0xf8fafc, 0xfacc15, 0xfb923c, 0xef4444];
      colors.forEach((c, i) => {
        g.fillStyle(c, 1);
        g.fillRect(-12 + i * 5, -7, 5, 14);
      });
      g.lineStyle(2.5, 0x2b2336, 1);
      g.strokeRoundedRect(-13, -8, 26, 16, 3);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'crimson_flora') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0xe11d48, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillEllipse(-6, 0, 12, 8);
      g.strokeEllipse(-6, 0, 12, 8);
      g.fillStyle(0x9f1239, 1);
      g.fillEllipse(6, 0, 12, 8);
      g.strokeEllipse(6, 0, 12, 8);
      g.fillStyle(0xfef08a, 1);
      g.fillCircle(0, -8, 4);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'einstein_ring') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.lineStyle(3, 0xfacc15, 0.95);
      g.strokeCircle(0, 0, 11);
      g.fillStyle(0x1e1b4b, 1);
      g.fillCircle(0, 0, 5);
      g.fillStyle(0x38bdf8, 1);
      g.fillCircle(11, 0, 3);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'nebula_pillar') {
      const wrap = this.add.container(0, -70);
      const g = this.add.graphics();
      g.fillStyle(0x14b8a6, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillRoundedRect(-11, -5, 8, 16, 3);
      g.strokeRoundedRect(-11, -5, 8, 16, 3);
      g.fillStyle(0xd97706, 1);
      g.fillRoundedRect(-3, -10, 9, 21, 4);
      g.strokeRoundedRect(-3, -10, 9, 21, 4);
      g.fillStyle(0xfef08a, 1);
      g.fillCircle(1, -11, 4);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'jovian_storm') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0xd97706, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillEllipse(0, 0, 24, 15);
      g.strokeEllipse(0, 0, 24, 15);
      g.fillStyle(0xfef3c7, 0.9);
      g.fillEllipse(0, 0, 12, 7);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'saturn_hexagon') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.lineStyle(2.5, 0xfef08a, 0.95);
      g.strokeEllipse(0, 0, 30, 10);
      g.fillStyle(0xeab308, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillCircle(0, 0, 8);
      g.strokeCircle(0, 0, 8);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'ice_giant_tilt') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.lineStyle(2.5, 0xbae6fd, 0.95);
      g.strokeEllipse(0, 0, 8, 28);
      g.fillStyle(0x22d3ee, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillCircle(0, 0, 9);
      g.strokeCircle(0, 0, 9);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'voyager_dish') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0xfacc15, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillCircle(0, 0, 10);
      g.strokeCircle(0, 0, 10);
      g.fillStyle(0xfef3c7, 1);
      g.fillCircle(0, 0, 4);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'cryo_geyser') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0x2dd4bf, 0.9);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillTriangle(-9, 8, 0, -10, 9, 8);
      g.strokeTriangle(-9, 8, 0, -10, 9, 8);
      g.fillStyle(0xecfeff, 1);
      g.fillCircle(0, -13, 4);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'aurora_curtain') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.lineStyle(3.5, 0x34d399, 0.95);
      g.lineBetween(-11, 6, -4, -9);
      g.lineStyle(3.5, 0xa855f7, 0.95);
      g.lineBetween(0, 8, 6, -10);
      g.lineStyle(3, 0x22d3ee, 0.95);
      g.lineBetween(9, 6, 14, -7);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'horseshoe_orbit') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.lineStyle(2, 0x38bdf8, 0.9);
      g.strokeCircle(0, 0, 12);
      g.fillStyle(0xfacc15, 1);
      g.fillCircle(-12, 0, 3.5);
      g.fillStyle(0x67e8f9, 1);
      g.fillCircle(12, 0, 3.5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'grand_tour_fleet') {
      const wrap = this.add.container(0, -70);
      const g = this.add.graphics();
      g.fillStyle(0x1e1b4b, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillRoundedRect(-12, -8, 24, 16, 4);
      g.strokeRoundedRect(-12, -8, 24, 16, 4);
      g.fillStyle(0xfacc15, 1);
      g.fillCircle(-6, 0, 3.5);
      g.fillStyle(0x22d3ee, 1);
      g.fillCircle(2, 0, 3.5);
      g.fillStyle(0x34d399, 1);
      g.fillCircle(8, 0, 3);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'solar_corona') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0xf59e0b, 0.35);
      g.fillCircle(0, 0, 14);
      g.fillStyle(0xfef08a, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillCircle(0, 0, 8);
      g.strokeCircle(0, 0, 8);
      g.lineStyle(2.5, 0xf97316, 1);
      g.strokeCircle(0, 0, 12);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'lunar_orbit') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0xe2e8f0, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillCircle(0, 0, 8);
      g.strokeCircle(0, 0, 8);
      g.lineStyle(2, 0x38bdf8, 0.9);
      g.strokeCircle(0, 0, 13);
      g.fillStyle(0xfacc15, 1);
      g.fillCircle(13, 0, 3.5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'mars_rotor') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0xf59e0b, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillRoundedRect(-6, -3, 12, 8, 3);
      g.strokeRoundedRect(-6, -3, 12, 8, 3);
      g.fillStyle(0xe2e8f0, 1);
      g.fillRoundedRect(-16, -9, 32, 3.5, 2);
      g.fillRoundedRect(-13, -5, 26, 3, 2);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'comet_plume') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.lineStyle(3, 0x38bdf8, 0.8);
      g.lineBetween(-14, -4, 4, 2);
      g.fillStyle(0x64748b, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillEllipse(4, 2, 14, 10);
      g.strokeEllipse(4, 2, 14, 10);
      g.fillEllipse(10, -4, 9, 8);
      g.strokeEllipse(10, -4, 9, 8);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'dsn_dish') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0xf8fafc, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.beginPath();
      g.arc(0, 2, 12, Math.PI * 0.9, Math.PI * 2.1);
      g.closePath();
      g.fillPath();
      g.strokePath();
      g.fillStyle(0x38bdf8, 1);
      g.fillCircle(0, -6, 3.5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'defense_radar') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0x0f172a, 1);
      g.lineStyle(2.5, 0x14b8a6, 1);
      g.fillCircle(0, 0, 11);
      g.strokeCircle(0, 0, 11);
      g.lineStyle(2.5, 0x5eead4, 1);
      g.lineBetween(0, 0, 8, -7);
      g.fillStyle(0xfacc15, 1);
      g.fillCircle(5, -4, 2.5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'jwst_hex') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0xfacc15, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillCircle(0, 0, 7);
      g.strokeCircle(0, 0, 7);
      for (let i = 0; i < 6; i++) {
        const ang = (Math.PI / 3) * i;
        g.fillCircle(Math.cos(ang) * 9, Math.sin(ang) * 9, 4);
      }
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'laser_beam') {
      const wrap = this.add.container(0, -70);
      const g = this.add.graphics();
      g.fillStyle(0x1e1b4b, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillRoundedRect(-12, -8, 24, 16, 4);
      g.strokeRoundedRect(-12, -8, 24, 16, 4);
      g.lineStyle(3, 0x22d3ee, 1);
      g.lineBetween(-7, 0, 9, 0);
      g.fillStyle(0xf59e0b, 1);
      g.fillCircle(-7, 0, 3.5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'supply_seesaw') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0xf59e0b, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillRoundedRect(-16, -2, 32, 5, 2.5);
      g.strokeRoundedRect(-16, -2, 32, 5, 2.5);
      g.fillStyle(0xe85d4a, 1);
      g.fillCircle(-12, -7, 5);
      g.strokeCircle(-12, -7, 5);
      g.fillStyle(0x0d9488, 1);
      g.fillCircle(12, -7, 5);
      g.strokeCircle(12, -7, 5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'pitch_spotlight') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0xfef08a, 0.72);
      g.fillTriangle(0, -10, -15, 10, 15, 10);
      g.fillStyle(0x0d9488, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillCircle(0, -10, 6);
      g.strokeCircle(0, -10, 6);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'astrolabe_orbit') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.lineStyle(2.5, 0xd97706, 1);
      g.strokeCircle(0, 0, 11);
      g.lineBetween(-11, 0, 11, 0);
      g.lineBetween(0, -11, 0, 11);
      g.fillStyle(0xfef08a, 1);
      g.fillCircle(0, -11, 3.5);
      g.fillStyle(0xe85d4a, 1);
      g.fillCircle(0, 0, 4);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'xray_helix') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0x0f172a, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillRoundedRect(-12, -10, 24, 20, 4);
      g.strokeRoundedRect(-12, -10, 24, 20, 4);
      g.lineStyle(2.5, 0x38bdf8, 1);
      g.lineBetween(-7, -6, 7, 6);
      g.lineBetween(7, -6, -7, 6);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'puppet_lantern') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0xfef08a, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillRoundedRect(-12, -10, 24, 20, 6);
      g.strokeRoundedRect(-12, -10, 24, 20, 6);
      g.fillStyle(0x2b2336, 1);
      g.fillCircle(0, -3, 4);
      g.fillTriangle(-6, 6, 6, 6, 0, 0);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'monsoon_dhow') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0x92400e, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillRoundedRect(-15, 0, 30, 8, 4);
      g.strokeRoundedRect(-15, 0, 30, 8, 4);
      g.fillStyle(0xfffbeb, 1);
      g.fillTriangle(-10, -1, 4, -15, 11, -1);
      g.strokeTriangle(-10, -1, 4, -15, 11, -1);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'press_stamp') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0x2563eb, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillRoundedRect(-12, -9, 24, 10, 3);
      g.strokeRoundedRect(-12, -9, 24, 10, 3);
      g.fillStyle(0xfffbeb, 1);
      g.fillRoundedRect(-10, 1, 20, 8, 2);
      g.strokeRoundedRect(-10, 1, 20, 8, 2);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'jazz_marquee') {
      const wrap = this.add.container(0, -70);
      const g = this.add.graphics();
      g.fillStyle(0xf59e0b, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillRoundedRect(-14, -9, 28, 18, 5);
      g.strokeRoundedRect(-14, -9, 28, 18, 5);
      g.fillStyle(0xfef08a, 1);
      g.fillCircle(-7, 0, 3);
      g.fillCircle(0, 0, 3.5);
      g.fillCircle(7, 0, 3);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'pavlov_ring') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0xf59e0b, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillCircle(0, -2, 10);
      g.strokeCircle(0, -2, 10);
      g.fillRoundedRect(-12, 2, 24, 7, 3);
      g.strokeRoundedRect(-12, 2, 24, 7, 3);
      g.fillStyle(0xfef08a, 1);
      g.fillCircle(0, 11, 3.5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'gestalt_flip') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillRoundedRect(-13, -10, 26, 20, 5);
      g.strokeRoundedRect(-13, -10, 26, 20, 5);
      g.fillStyle(0xf97316, 1);
      g.fillCircle(-4, 0, 5);
      g.fillStyle(0x6366f1, 1);
      g.fillCircle(5, 0, 5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'network_bridge') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.lineStyle(2.5, 0x14b8a6, 1);
      g.lineBetween(-14, 4, 0, -8);
      g.lineBetween(0, -8, 14, 4);
      g.lineBetween(-14, 4, 14, 4);
      g.fillStyle(0xec4899, 1);
      g.fillCircle(-14, 4, 4.5);
      g.fillStyle(0x0ea5e9, 1);
      g.fillCircle(14, 4, 4.5);
      g.fillStyle(0xfacc15, 1);
      g.fillCircle(0, -8, 5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'agora_plank') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0xd97706, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillRoundedRect(-16, -4, 32, 9, 4);
      g.strokeRoundedRect(-16, -4, 32, 9, 4);
      g.fillStyle(0xfef3c7, 1);
      g.fillTriangle(-2, -16, -2, -4, 12, -7);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'stoic_dial') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0xd1fae5, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillCircle(0, 0, 12);
      g.strokeCircle(0, 0, 12);
      g.fillStyle(0x10b981, 1);
      g.fillCircle(0, 0, 6);
      g.fillStyle(0xfef08a, 1);
      g.fillTriangle(-2.5, 0, 2.5, 0, 0, -10);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'syntax_mobile') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.lineStyle(2.5, 0x5b21b6, 1);
      g.lineBetween(0, -10, -11, 6);
      g.lineBetween(0, -10, 11, 6);
      g.fillStyle(0xfacc15, 1);
      g.fillCircle(0, -10, 4.5);
      g.fillStyle(0x38bdf8, 1);
      g.fillCircle(-11, 6, 4.5);
      g.fillStyle(0xec4899, 1);
      g.fillCircle(11, 6, 4.5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'news_lens') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.lineStyle(3, 0x0369a1, 1);
      g.fillStyle(0xbae6fd, 0.9);
      g.fillCircle(-3, -3, 9);
      g.strokeCircle(-3, -3, 9);
      g.lineStyle(4, 0x1e293b, 1);
      g.lineBetween(4, 4, 12, 12);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'sleep_wave') {
      const wrap = this.add.container(0, -70);
      const g = this.add.graphics();
      g.lineStyle(3, 0xfef08a, 1);
      g.beginPath();
      g.moveTo(-16, 4);
      g.lineTo(-8, -6);
      g.lineTo(0, 4);
      g.lineTo(8, -8);
      g.lineTo(16, 2);
      g.strokePath();
      g.fillStyle(0xf43f5e, 1);
      g.fillCircle(8, -8, 4);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'axon_wave') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.lineStyle(3, 0xfacc15, 1);
      g.beginPath();
      g.moveTo(-18, 4);
      g.lineTo(-6, 4);
      g.lineTo(0, -10);
      g.lineTo(6, 8);
      g.lineTo(18, 4);
      g.strokePath();
      g.fillStyle(0xf43f5e, 1);
      g.fillCircle(0, -10, 4.5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'heart_valve') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0xef4444, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillCircle(-6, -2, 8);
      g.fillCircle(6, -2, 8);
      g.fillTriangle(-14, 0, 14, 0, 0, 14);
      g.fillStyle(0xfef08a, 0.9);
      g.fillCircle(-4, -4, 3);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'orrery_spin') {
      const wrap = this.add.container(0, -70);
      const g = this.add.graphics();
      g.lineStyle(2.5, 0xfacc15, 0.9);
      g.strokeCircle(0, 0, 14);
      g.fillStyle(0xf59e0b, 1);
      g.fillCircle(0, 0, 5.5);
      g.fillStyle(0x38bdf8, 1);
      g.fillCircle(14, 0, 4.5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'strata_crystal') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0xf97316, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillTriangle(-10, 8, 10, 8, 0, -12);
      g.strokeTriangle(-10, 8, 10, 8, 0, -12);
      g.fillStyle(0xfef08a, 1);
      g.fillCircle(0, 0, 4);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'sonar_ripple') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.lineStyle(2.5, 0x22d3ee, 0.95);
      g.strokeCircle(0, 0, 8);
      g.lineStyle(2, 0xa855f7, 0.8);
      g.strokeCircle(0, 0, 14);
      g.fillStyle(0xfacc15, 1);
      g.fillCircle(0, 0, 3.5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'falsify_stamp') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0x0ea5e9, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillRoundedRect(-12, -9, 24, 18, 5);
      g.strokeRoundedRect(-12, -9, 24, 18, 5);
      g.fillStyle(0x22c55e, 1);
      g.fillCircle(0, 0, 5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'bayes_balance') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0xf59e0b, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillRoundedRect(-18, -3, 36, 6, 3);
      g.strokeRoundedRect(-18, -3, 36, 6, 3);
      g.fillStyle(0x38bdf8, 1);
      g.fillCircle(-15, -7, 4.5);
      g.fillStyle(0xec4899, 1);
      g.fillCircle(15, -7, 4.5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'lunar_beacon') {
      const wrap = this.add.container(0, -74);
      const g = this.add.graphics();
      g.fillStyle(0xfacc15, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillCircle(0, 0, 11);
      g.strokeCircle(0, 0, 11);
      g.fillStyle(0x312e81, 1);
      g.fillCircle(4, -2, 8);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'babbage_gears') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0xf59e0b, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillCircle(0, 0, 12);
      g.strokeCircle(0, 0, 12);
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI * 2 * i) / 6;
        g.fillCircle(Math.cos(a) * 13, Math.sin(a) * 13, 3.5);
      }
      g.fillStyle(0xfef3c7, 1);
      g.fillCircle(0, 0, 4.5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'packet_zoom') {
      const wrap = this.add.container(0, -66);
      const g = this.add.graphics();
      g.fillStyle(0x0ea5e9, 1);
      g.lineStyle(2, 0x2b2336, 1);
      g.fillRoundedRect(-11, -7, 22, 14, 4);
      g.strokeRoundedRect(-11, -7, 22, 14, 4);
      g.fillStyle(0xfef08a, 1);
      g.fillCircle(0, 0, 3.5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'neural_web') {
      const wrap = this.add.container(0, -66);
      const g = this.add.graphics();
      g.lineStyle(2.5, 0xec4899, 0.9);
      g.beginPath();
      g.moveTo(-14, 6);
      g.lineTo(0, -8);
      g.lineTo(14, 6);
      g.moveTo(-14, 6);
      g.lineTo(14, 6);
      g.strokePath();
      g.fillStyle(0x38bdf8, 1);
      g.fillCircle(-14, 6, 4.5);
      g.fillCircle(14, 6, 4.5);
      g.fillStyle(0xfacc15, 1);
      g.fillCircle(0, -8, 5.5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'bernoulli_wing') {
      const wrap = this.add.container(0, -66);
      const g = this.add.graphics();
      g.fillStyle(0x38bdf8, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillEllipse(0, 0, 32, 10);
      g.strokeEllipse(0, 0, 32, 10);
      g.lineStyle(2, 0x22d3ee, 0.9);
      g.beginPath();
      g.moveTo(-22, -8);
      g.lineTo(22, -8);
      g.strokePath();
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'wafer_uv') {
      const wrap = this.add.container(0, -66);
      const g = this.add.graphics();
      g.fillStyle(0x0f172a, 1);
      g.lineStyle(2.5, 0x38bdf8, 1);
      g.fillCircle(0, 0, 12);
      g.strokeCircle(0, 0, 12);
      g.fillStyle(0xa855f7, 0.85);
      g.fillCircle(0, 0, 6);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'robot_arm') {
      const wrap = this.add.container(44, -44);
      const g = this.add.graphics();
      g.fillStyle(0x06b6d4, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillRoundedRect(-4, -24, 8, 24, 3);
      g.strokeRoundedRect(-4, -24, 8, 24, 3);
      g.fillStyle(0xfacc15, 1);
      g.fillCircle(0, -24, 5.5);
      g.strokeCircle(0, -24, 5.5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'betz_turbine') {
      const wrap = this.add.container(0, -70);
      const g = this.add.graphics();
      g.fillStyle(0x0ea5e9, 1);
      g.lineStyle(2, 0x2b2336, 1);
      for (let i = 0; i < 3; i++) {
        const a = (Math.PI * 2 * i) / 3;
        g.fillEllipse(Math.cos(a) * 12, Math.sin(a) * 12, 20, 6);
      }
      g.fillStyle(0xfef08a, 1);
      g.fillCircle(0, 0, 5);
      g.strokeCircle(0, 0, 5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'quadcopter_hover') {
      const wrap = this.add.container(0, -70);
      const g = this.add.graphics();
      g.fillStyle(0x0d9488, 1);
      g.lineStyle(2.5, 0x2b2336, 1);
      g.fillRoundedRect(-18, -5, 36, 10, 4);
      g.strokeRoundedRect(-18, -5, 36, 10, 4);
      g.fillStyle(0x38bdf8, 0.9);
      g.fillEllipse(-18, -9, 14, 4);
      g.fillEllipse(18, -9, 14, 4);
      g.fillStyle(0xfacc15, 1);
      g.fillCircle(0, 0, 4);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'solar_turbine') {
      const wrap = this.add.container(0, -68);
      const g = this.add.graphics();
      g.fillStyle(0x10b981, 1);
      g.lineStyle(2, 0x2b2336, 1);
      for (let i = 0; i < 3; i++) {
        const a = (Math.PI * 2 * i) / 3;
        g.fillEllipse(Math.cos(a) * 11, Math.sin(a) * 11, 18, 6);
      }
      g.fillStyle(0xfacc15, 1);
      g.fillCircle(0, 0, 5);
      g.strokeCircle(0, 0, 5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'tokamak_ring') {
      const wrap = this.add.container(0, -64);
      const g = this.add.graphics();
      g.lineStyle(4.5, 0x8b5cf6, 0.95);
      g.strokeEllipse(0, 0, 42, 16);
      g.lineStyle(2, 0xfef08a, 0.95);
      g.strokeEllipse(0, 0, 34, 11);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'qubit_chandelier') {
      const wrap = this.add.container(0, -66);
      const g = this.add.graphics();
      g.fillStyle(0xfacc15, 1);
      g.lineStyle(2, 0x2b2336, 1);
      g.fillRoundedRect(-14, -8, 28, 6, 2);
      g.strokeRoundedRect(-14, -8, 28, 6, 2);
      g.fillRoundedRect(-9, 0, 18, 5, 2);
      g.strokeRoundedRect(-9, 0, 18, 5, 2);
      g.fillStyle(0x22d3ee, 1);
      g.fillCircle(0, 10, 5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'aeroponic_glow') {
      const wrap = this.add.container(48, -60);
      const g = this.add.graphics();
      g.fillStyle(0xec4899, 0.72);
      g.lineStyle(2, 0x22c55e, 1);
      g.fillCircle(0, 0, 11);
      g.strokeCircle(0, 0, 11);
      g.fillStyle(0xdcfce7, 1);
      g.fillCircle(0, 0, 4.5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'biosensor_ring') {
      const wrap = this.add.container(0, -64);
      const g = this.add.graphics();
      g.lineStyle(3, 0x06b6d4, 0.95);
      g.strokeCircle(0, 0, 14);
      g.lineStyle(2, 0xfacc15, 0.95);
      g.strokeCircle(0, 0, 7);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'maglev_pod') {
      const wrap = this.add.container(0, -64);
      const g = this.add.graphics();
      g.fillStyle(0xfefce8, 1);
      g.lineStyle(2.5, 0x0284c7, 1);
      g.fillRoundedRect(-16, -6, 32, 12, 6);
      g.strokeRoundedRect(-16, -6, 32, 12, 6);
      g.fillStyle(0x38bdf8, 1);
      g.fillCircle(8, 0, 3.5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'origami_mirror') {
      const wrap = this.add.container(0, -66);
      const g = this.add.graphics();
      g.fillStyle(0xfacc15, 1);
      g.lineStyle(2, 0x2b2336, 1);
      g.fillRoundedRect(-18, -7, 12, 14, 2);
      g.strokeRoundedRect(-18, -7, 12, 14, 2);
      g.fillRoundedRect(6, -7, 12, 14, 2);
      g.strokeRoundedRect(6, -7, 12, 14, 2);
      g.fillStyle(0x38bdf8, 1);
      g.fillRoundedRect(-6, -8, 12, 16, 2);
      g.strokeRoundedRect(-6, -8, 12, 16, 2);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'lily_pulse') {
      const wrap = this.add.container(48, -58);
      const g = this.add.graphics();
      g.fillStyle(0x10b981, 0.95);
      g.lineStyle(2.5, 0x064e3b, 1);
      g.fillCircle(0, 0, 12);
      g.strokeCircle(0, 0, 12);
      g.fillStyle(0xf472b6, 1);
      g.fillCircle(0, 0, 4.5);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'accretion_swirl') {
      const wrap = this.add.container(0, -64);
      const g = this.add.graphics();
      g.lineStyle(3.5, 0xf59e0b, 0.95);
      g.strokeEllipse(0, 0, 44, 15);
      g.fillStyle(0x0f0c29, 1);
      g.lineStyle(2, 0xfef08a, 1);
      g.fillCircle(0, 0, 8);
      g.strokeCircle(0, 0, 8);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'vacuum_bubble') {
      const wrap = this.add.container(48, -60);
      const g = this.add.graphics();
      g.fillStyle(0x38bdf8, 0.48);
      g.lineStyle(2.5, 0xbae6fd, 0.95);
      g.fillCircle(0, 0, 12);
      g.strokeCircle(0, 0, 12);
      g.fillStyle(0xffffff, 0.85);
      g.fillCircle(-4, -4, 3);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'dyson_hex') {
      const wrap = this.add.container(0, -66);
      const g = this.add.graphics();
      g.fillStyle(0xfacc15, 1);
      g.lineStyle(2, 0x2b2336, 1);
      g.fillCircle(0, 0, 7);
      g.fillRoundedRect(-22, -4, 10, 8, 2);
      g.strokeRoundedRect(-22, -4, 10, 8, 2);
      g.fillRoundedRect(12, -4, 10, 8, 2);
      g.strokeRoundedRect(12, -4, 10, 8, 2);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'habitat_spin') {
      const wrap = this.add.container(0, -64);
      const g = this.add.graphics();
      g.lineStyle(3, 0x38bdf8, 0.95);
      g.strokeCircle(0, 0, 13);
      g.fillStyle(0x22c55e, 1);
      g.fillCircle(0, -9, 4);
      g.fillCircle(0, 9, 4);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'wormhole_ring') {
      const wrap = this.add.container(0, -64);
      const g = this.add.graphics();
      g.lineStyle(3.5, 0xa855f7, 0.95);
      g.strokeCircle(0, 0, 13);
      g.lineStyle(2, 0x22d3ee, 0.95);
      g.strokeCircle(0, 0, 7);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'diamond_rain') {
      const wrap = this.add.container(48, -56);
      const g = this.add.graphics();
      g.fillStyle(0xa5f3fc, 0.95);
      g.lineStyle(2, 0x2b2336, 0.85);
      [
        [-8, -6],
        [4, 4],
        [10, -10],
      ].forEach(([dx, dy]) => {
        g.beginPath();
        g.moveTo(dx, dy - 6);
        g.lineTo(dx + 4, dy);
        g.lineTo(dx, dy + 6);
        g.lineTo(dx - 4, dy);
        g.closePath();
        g.fillPath();
        g.strokePath();
      });
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'dart_probe') {
      const wrap = this.add.container(0, -66);
      const g = this.add.graphics();
      g.fillStyle(0x10b981, 1);
      g.lineStyle(2, 0x2b2336, 1);
      g.fillRoundedRect(-10, -5, 20, 10, 3);
      g.strokeRoundedRect(-10, -5, 20, 10, 3);
      g.fillStyle(0xfacc15, 1);
      g.fillCircle(12, 0, 4);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'ligo_beam') {
      const wrap = this.add.container(0, -66);
      const g = this.add.graphics();
      g.lineStyle(3.5, 0x22d3ee, 0.95);
      g.beginPath();
      g.moveTo(-14, 6);
      g.lineTo(-14, -10);
      g.moveTo(-14, 6);
      g.lineTo(14, 6);
      g.strokePath();
      g.fillStyle(0xfacc15, 1);
      g.fillCircle(-14, 6, 4);
      wrap.add(g);
      return wrap;
    }

    if (space.animKind === 'ant_trail') {
      const atWrap = this.add.container(0, -64);
      const ag = this.add.graphics();
      ag.fillStyle(0x10b981, 0.95);
      ag.lineStyle(2.5, 0x2b2336, 1);
      ag.fillEllipse(0, -4, 14, 9);
      ag.strokeEllipse(0, -4, 14, 9);
      ag.fillStyle(0x92400e, 1);
      ag.fillCircle(-6, 4, 4);
      ag.fillCircle(0, 4, 4);
      ag.fillCircle(6, 4, 4);
      atWrap.add(ag);
      return atWrap;
    }

    if (space.animKind === 'vent_bubbles') {
      const vbWrap = this.add.container(54, -56);
      const vg = this.add.graphics();
      vg.fillStyle(0x22d3ee, 0.88);
      vg.lineStyle(2, 0x2b2336, 1);
      vg.fillCircle(-4, 6, 5);
      vg.strokeCircle(-4, 6, 5);
      vg.fillCircle(5, -4, 7);
      vg.strokeCircle(5, -4, 7);
      vg.fillCircle(-2, -14, 4);
      vg.strokeCircle(-2, -14, 4);
      vbWrap.add(vg);
      return vbWrap;
    }

    if (space.animKind === 'mycelium_pulse') {
      const mpWrap = this.add.container(0, -66);
      const mg = this.add.graphics();
      mg.fillStyle(0xfacc15, 0.35);
      mg.fillCircle(0, 0, 17);
      mg.fillStyle(0x10b981, 1);
      mg.lineStyle(2.5, 0x2b2336, 1);
      mg.fillCircle(0, 0, 8);
      mg.strokeCircle(0, 0, 8);
      mpWrap.add(mg);
      return mpWrap;
    }

    if (space.animKind === 'bee_waggle') {
      const bwWrap = this.add.container(0, -66);
      const bg = this.add.graphics();
      bg.fillStyle(0xfacc15, 1);
      bg.lineStyle(2.5, 0x2b2336, 1);
      bg.fillEllipse(0, 0, 16, 11);
      bg.strokeEllipse(0, 0, 16, 11);
      bg.fillStyle(0x2b2336, 1);
      bg.fillRect(-3, -5, 3, 10);
      bg.fillRect(2, -5, 3, 10);
      bwWrap.add(bg);
      return bwWrap;
    }

    if (space.animKind === 'neural_prism') {
      const npWrap = this.add.container(56, -56);
      const ng = this.add.graphics();
      ng.lineStyle(3, 0xa855f7, 1);
      ng.strokeCircle(0, 0, 13);
      ng.fillStyle(0xfacc15, 1);
      ng.fillCircle(0, -13, 4);
      ng.fillStyle(0x38bdf8, 1);
      ng.fillCircle(0, 13, 4);
      npWrap.add(ng);
      return npWrap;
    }

    if (space.animKind === 'trust_orbit') {
      const toWrap = this.add.container(56, -54);
      const tg = this.add.graphics();
      tg.lineStyle(2.5, 0xec4899, 0.9);
      tg.strokeCircle(0, 0, 14);
      tg.lineStyle(2.5, 0x10b981, 0.9);
      tg.strokeCircle(0, 0, 8);
      tg.fillStyle(0xfacc15, 1);
      tg.fillCircle(14, 0, 4);
      toWrap.add(tg);
      return toWrap;
    }

    if (space.animKind === 'coriolis_spin') {
      const csWrap = this.add.container(56, -56);
      const cg = this.add.graphics();
      cg.fillStyle(0x0284c7, 1);
      cg.lineStyle(2.5, 0x2b2336, 1);
      cg.fillCircle(0, 0, 14);
      cg.strokeCircle(0, 0, 14);
      cg.lineStyle(2.5, 0xffffff, 0.92);
      cg.beginPath();
      cg.arc(0, 0, 8, 0, Math.PI * 1.2);
      cg.strokePath();
      csWrap.add(cg);
      return csWrap;
    }

    if (space.animKind === 'aurora_ribbon') {
      const arWrap = this.add.container(0, -70);
      const ag = this.add.graphics();
      ag.fillStyle(0x10b981, 0.82);
      ag.fillRoundedRect(-22, -6, 14, 14, 5);
      ag.fillStyle(0x22d3ee, 0.82);
      ag.fillRoundedRect(-6, -10, 14, 18, 5);
      ag.fillStyle(0xc084fc, 0.82);
      ag.fillRoundedRect(10, -6, 14, 14, 5);
      arWrap.add(ag);
      return arWrap;
    }

    if (space.animKind === 'cytokine_flare') {
      const cfWrap = this.add.container(0, -68);
      const cg = this.add.graphics();
      cg.fillStyle(0xfacc15, 0.32);
      cg.fillCircle(0, 0, 18);
      cg.fillStyle(0x2dd4bf, 1);
      cg.lineStyle(2.5, 0x2b2336, 1);
      cg.fillCircle(0, 0, 9);
      cg.strokeCircle(0, 0, 9);
      cfWrap.add(cg);
      return cfWrap;
    }

    if (space.animKind === 'phage_hover') {
      const phWrap = this.add.container(56, -58);
      const pg = this.add.graphics();
      pg.fillStyle(0xa855f7, 1);
      pg.lineStyle(2.5, 0x2b2336, 1);
      pg.beginPath();
      pg.moveTo(0, -12);
      pg.lineTo(10, 0);
      pg.lineTo(0, 10);
      pg.lineTo(-10, 0);
      pg.closePath();
      pg.fillPath();
      pg.strokePath();
      pg.lineStyle(2.5, 0xc084fc, 1);
      pg.beginPath();
      pg.moveTo(0, 10);
      pg.lineTo(0, 18);
      pg.moveTo(0, 18);
      pg.lineTo(-8, 22);
      pg.moveTo(0, 18);
      pg.lineTo(8, 22);
      pg.strokePath();
      phWrap.add(pg);
      return phWrap;
    }

    if (space.animKind === 'microbe_bob') {
      const mbWrap = this.add.container(56, -54);
      const mg = this.add.graphics();
      mg.fillStyle(0x34d399, 1);
      mg.lineStyle(2.5, 0x2b2336, 1);
      mg.fillCircle(0, 0, 12);
      mg.strokeCircle(0, 0, 12);
      mg.fillStyle(0x2b2336, 1);
      mg.fillCircle(-4, -2, 2);
      mg.fillCircle(4, -2, 2);
      mbWrap.add(mg);
      return mbWrap;
    }

    if (space.animKind === 'crispr_helix') {
      const chWrap = this.add.container(56, -54);
      const cg = this.add.graphics();
      cg.lineStyle(3, 0x06b6d4, 1);
      cg.strokeCircle(0, 0, 12);
      cg.fillStyle(0xec4899, 1);
      cg.fillCircle(12, 0, 4);
      cg.fillStyle(0xfacc15, 1);
      cg.fillCircle(-12, 0, 4);
      chWrap.add(cg);
      return chWrap;
    }

    if (space.animKind === 'synapse_spark') {
      const ssWrap = this.add.container(0, -64);
      const sg = this.add.graphics();
      sg.fillStyle(0xfacc15, 0.95);
      sg.lineStyle(2, 0x38bdf8, 1);
      sg.fillCircle(0, 0, 7);
      sg.strokeCircle(0, 0, 7);
      ssWrap.add(sg);
      return ssWrap;
    }

    if (space.animKind === 'circadian_dial') {
      const cdWrap = this.add.container(56, -54);
      const cg = this.add.graphics();
      cg.fillStyle(0x1e3a8a, 1);
      cg.lineStyle(2.5, 0x2b2336, 1);
      cg.fillCircle(0, 0, 14);
      cg.strokeCircle(0, 0, 14);
      cg.fillStyle(0xfacc15, 1);
      cg.fillCircle(0, -6, 4.5);
      cg.fillStyle(0x38bdf8, 1);
      cg.fillCircle(0, 6, 4);
      cdWrap.add(cg);
      return cdWrap;
    }

    if (space.animKind === 'valve_pulse') {
      const vpWrap = this.add.container(0, -66);
      const vg = this.add.graphics();
      vg.fillStyle(0xf43f5e, 0.95);
      vg.lineStyle(2.5, 0x2b2336, 1);
      vg.fillCircle(0, 0, 11);
      vg.strokeCircle(0, 0, 11);
      vg.fillStyle(0xfef08a, 1);
      vg.fillCircle(0, 0, 4);
      vpWrap.add(vg);
      return vpWrap;
    }

    if (space.animKind === 'dna_repair_bot') {
      const dbWrap = this.add.container(0, -64);
      const dg = this.add.graphics();
      dg.fillStyle(0x22d3ee, 1);
      dg.lineStyle(2.5, 0x2b2336, 1);
      dg.fillRoundedRect(-10, -7, 20, 14, 5);
      dg.strokeRoundedRect(-10, -7, 20, 14, 5);
      dg.fillStyle(0xfacc15, 1);
      dg.fillCircle(0, 0, 3.5);
      dbWrap.add(dg);
      return dbWrap;
    }

    if (space.animKind === 'vault_ticker') {
      const vtWrap = this.add.container(0, -68);
      const vg = this.add.graphics();
      vg.fillStyle(0x065f46, 0.94);
      vg.lineStyle(2.5, 0x2b2336, 1);
      vg.fillRoundedRect(-22, -9, 44, 18, 6);
      vg.strokeRoundedRect(-22, -9, 44, 18, 6);
      vg.lineStyle(3, 0x4ade80, 1);
      vg.beginPath();
      vg.moveTo(-14, 4);
      vg.lineTo(-4, 0);
      vg.lineTo(4, 2);
      vg.lineTo(14, -5);
      vg.strokePath();
      vtWrap.add(vg);
      return vtWrap;
    }

    if (space.animKind === 'pcb_pulse') {
      const ppWrap = this.add.container(58, -54);
      const pg = this.add.graphics();
      pg.fillStyle(0x0f172a, 1);
      pg.lineStyle(2.5, 0x22d3ee, 1);
      pg.fillRoundedRect(-12, -12, 24, 24, 5);
      pg.strokeRoundedRect(-12, -12, 24, 24, 5);
      pg.fillStyle(0x22d3ee, 1);
      pg.fillCircle(0, 0, 5);
      ppWrap.add(pg);
      return ppWrap;
    }

    if (space.animKind === 'bell_glow') {
      const bgWrap = this.add.container(0, -64);
      const bg = this.add.graphics();
      bg.fillStyle(0x6366f1, 0.28);
      bg.fillCircle(0, 0, 20);
      bg.lineStyle(3.5, 0x38bdf8, 1);
      bg.beginPath();
      bg.moveTo(-16, 8);
      bg.lineTo(-6, -8);
      bg.lineTo(6, -8);
      bg.lineTo(16, 8);
      bg.strokePath();
      bgWrap.add(bg);
      return bgWrap;
    }

    if (space.animKind === 'matrix_grid') {
      const mgWrap = this.add.container(58, -54);
      const mg = this.add.graphics();
      mg.lineStyle(3, 0xa855f7, 0.95);
      mg.strokeRect(-11, -11, 22, 22);
      mg.fillStyle(0x38bdf8, 1);
      mg.fillCircle(11, -11, 3.5);
      mg.fillCircle(-11, 11, 3.5);
      mgWrap.add(mg);
      return mgWrap;
    }

    if (space.animKind === 'drone_sync') {
      const dsWrap = this.add.container(0, -68);
      const dg = this.add.graphics();
      dg.fillStyle(0x1e1b4b, 1);
      dg.lineStyle(2.5, 0x2b2336, 1);
      dg.fillRoundedRect(-12, -5, 24, 10, 4);
      dg.strokeRoundedRect(-12, -5, 24, 10, 4);
      dg.fillStyle(0x38bdf8, 1);
      dg.fillCircle(-12, -6, 4);
      dg.fillStyle(0xf472b6, 1);
      dg.fillCircle(12, -6, 4);
      dsWrap.add(dg);
      return dsWrap;
    }

    if (space.animKind === 'wind_rotor') {
      const wrWrap = this.add.container(58, -58);
      const wg = this.add.graphics();
      wg.fillStyle(0xffffff, 1);
      wg.lineStyle(2.5, 0x2b2336, 1);
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3;
        wg.fillEllipse(Math.cos(a) * 11, Math.sin(a) * 11, 18, 6);
        wg.strokeEllipse(Math.cos(a) * 11, Math.sin(a) * 11, 18, 6);
      }
      wg.fillStyle(0x10b981, 1);
      wg.fillCircle(0, 0, 5);
      wrWrap.add(wg);
      return wrWrap;
    }

    if (space.animKind === 'orbit_scan') {
      const osWrap = this.add.container(0, -68);
      const og = this.add.graphics();
      og.lineStyle(3, 0x34d399, 0.92);
      og.strokeCircle(0, 0, 15);
      og.lineStyle(3, 0x38bdf8, 1);
      og.beginPath();
      og.moveTo(0, 0);
      og.lineTo(0, -14);
      og.strokePath();
      osWrap.add(og);
      return osWrap;
    }

    if (space.animKind === 'capstone_holo') {
      const chWrap = this.add.container(0, -74);
      const cg = this.add.graphics();
      cg.fillStyle(0xfacc15, 0.34);
      cg.fillCircle(0, 0, 24);
      cg.fillStyle(0xea580c, 1);
      cg.lineStyle(3, 0x2b2336, 1);
      cg.fillCircle(0, 0, 11);
      cg.strokeCircle(0, 0, 11);
      cg.fillStyle(0x38bdf8, 1);
      cg.fillCircle(0, 0, 5);
      chWrap.add(cg);
      return chWrap;
    }

    if (space.animKind === 'triangle_dial') {
      const tdWrap = this.add.container(0, -64);
      const tg = this.add.graphics();
      tg.lineStyle(3, 0x38bdf8, 0.95);
      tg.fillStyle(0x0284c7, 0.25);
      tg.beginPath();
      tg.moveTo(0, -16);
      tg.lineTo(16, 12);
      tg.lineTo(-16, 12);
      tg.closePath();
      tg.fillPath();
      tg.strokePath();
      tg.fillStyle(0xfacc15, 1);
      tg.fillCircle(0, -16, 4);
      tdWrap.add(tg);
      return tdWrap;
    }

    if (space.animKind === 'globe_lantern') {
      const glWrap = this.add.container(58, -54);
      const gg = this.add.graphics();
      gg.fillStyle(0xfef08a, 0.36);
      gg.fillCircle(0, 0, 20);
      gg.fillStyle(0xf59e0b, 1);
      gg.lineStyle(2.5, 0x2b2336, 1);
      gg.fillRoundedRect(-8, -11, 16, 22, 5);
      gg.strokeRoundedRect(-8, -11, 16, 22, 5);
      glWrap.add(gg);
      return glWrap;
    }

    if (space.animKind === 'exam_pulse') {
      const epWrap = this.add.container(58, -54);
      const eg = this.add.graphics();
      eg.lineStyle(3.5, 0x22d3ee, 0.92);
      eg.strokeCircle(0, 0, 14);
      eg.fillStyle(0x0891b2, 1);
      eg.fillCircle(0, 0, 6);
      epWrap.add(eg);
      return epWrap;
    }

    if (space.animKind === 'hyphen_snap') {
      const hsWrap = this.add.container(0, -64);
      const hg = this.add.graphics();
      hg.fillStyle(0xf59e0b, 1);
      hg.lineStyle(2.5, 0x2b2336, 1);
      hg.fillRoundedRect(-16, -5, 32, 10, 4);
      hg.strokeRoundedRect(-16, -5, 32, 10, 4);
      hsWrap.add(hg);
      return hsWrap;
    }

    if (space.animKind === 'socratic_lamp') {
      const slWrap = this.add.container(58, -54);
      const sg = this.add.graphics();
      sg.fillStyle(0xfef08a, 0.38);
      sg.fillCircle(0, 0, 20);
      sg.fillStyle(0x10b981, 1);
      sg.lineStyle(2.5, 0x2b2336, 1);
      sg.fillCircle(0, 0, 9);
      sg.strokeCircle(0, 0, 9);
      slWrap.add(sg);
      return slWrap;
    }

    if (space.animKind === 'stage_3d_beam') {
      const sbWrap = this.add.container(0, -64);
      const sg = this.add.graphics();
      sg.fillStyle(0xfef08a, 0.36);
      sg.beginPath();
      sg.moveTo(0, 0);
      sg.lineTo(-24, 48);
      sg.lineTo(24, 48);
      sg.closePath();
      sg.fillPath();
      sg.fillStyle(0x7c3aed, 1);
      sg.lineStyle(2.5, 0x2b2336, 1);
      sg.fillCircle(0, 0, 8);
      sg.strokeCircle(0, 0, 8);
      sbWrap.add(sg);
      return sbWrap;
    }

    if (space.animKind === 'news_ticker') {
      const ntWrap = this.add.container(0, -68);
      const ng = this.add.graphics();
      ng.fillStyle(0xe11d48, 0.92);
      ng.lineStyle(2.5, 0x2b2336, 1);
      ng.fillRoundedRect(-24, -8, 48, 16, 6);
      ng.strokeRoundedRect(-24, -8, 48, 16, 6);
      ng.fillStyle(0xffffff, 1);
      ng.fillCircle(-12, 0, 3.5);
      ng.fillCircle(0, 0, 3.5);
      ng.fillCircle(12, 0, 3.5);
      ntWrap.add(ng);
      return ntWrap;
    }

    if (space.animKind === 'dossier_beacon') {
      const dbWrap = this.add.container(0, -72);
      const dg = this.add.graphics();
      dg.fillStyle(0xf97316, 0.35);
      dg.fillCircle(0, 0, 22);
      dg.fillStyle(0xfacc15, 1);
      dg.lineStyle(2.5, 0x2b2336, 1);
      dg.fillCircle(0, 0, 10);
      dg.strokeCircle(0, 0, 10);
      dbWrap.add(dg);
      return dbWrap;
    }

    if (space.animKind === 'etymology_glow') {
      const egWrap = this.add.container(0, -68);
      const eg = this.add.graphics();
      eg.fillStyle(0xfef08a, 0.35);
      eg.fillCircle(0, 0, 20);
      eg.fillStyle(0xf59e0b, 1);
      eg.lineStyle(2.5, 0x2b2336, 1);
      eg.fillCircle(0, 0, 10);
      eg.strokeCircle(0, 0, 10);
      egWrap.add(eg);
      return egWrap;
    }

    if (space.animKind === 'monorail_glide') {
      const mrWrap = this.add.container(0, -48);
      const mg = this.add.graphics();
      mg.fillStyle(0xffffff, 1);
      mg.lineStyle(2.5, 0x2b2336, 1);
      mg.fillRoundedRect(-22, -8, 44, 14, 7);
      mg.strokeRoundedRect(-22, -8, 44, 14, 7);
      mg.fillStyle(0x06b6d4, 1);
      mg.fillRoundedRect(-14, -4, 28, 6, 3);
      mrWrap.add(mg);
      return mrWrap;
    }

    if (space.animKind === 'stage_spotlight') {
      const spWrap = this.add.container(0, -64);
      const sg = this.add.graphics();
      sg.fillStyle(0xfef08a, 0.35);
      sg.beginPath();
      sg.moveTo(0, 0);
      sg.lineTo(-22, 46);
      sg.lineTo(22, 46);
      sg.closePath();
      sg.fillPath();
      sg.fillStyle(0xbe123c, 1);
      sg.lineStyle(2.5, 0x2b2336, 1);
      sg.fillCircle(0, 0, 8);
      sg.strokeCircle(0, 0, 8);
      spWrap.add(sg);
      return spWrap;
    }

    if (space.animKind === 'neon_stamp') {
      const nsWrap = this.add.container(58, -56);
      const ng = this.add.graphics();
      ng.fillStyle(0x7c3aed, 0.92);
      ng.lineStyle(3, 0xfacc15, 1);
      ng.fillRoundedRect(-16, -12, 32, 24, 6);
      ng.strokeRoundedRect(-16, -12, 32, 24, 6);
      nsWrap.add(ng);
      return nsWrap;
    }

    if (space.animKind === 'essay_elevator') {
      const elWrap = this.add.container(56, 0);
      const eg = this.add.graphics();
      eg.fillStyle(0x10b981, 1);
      eg.lineStyle(2.5, 0x2b2336, 1);
      eg.fillRoundedRect(-10, -10, 20, 20, 5);
      eg.strokeRoundedRect(-10, -10, 20, 20, 5);
      eg.fillStyle(0xfef08a, 1);
      eg.fillRoundedRect(-6, -6, 12, 12, 3);
      elWrap.add(eg);
      return elWrap;
    }

    if (space.animKind === 'rhetoric_prism') {
      const rpWrap = this.add.container(58, -54);
      const rg = this.add.graphics();
      rg.lineStyle(3.5, 0x10b981, 0.9);
      rg.beginPath();
      rg.moveTo(-12, 0);
      rg.lineTo(16, -12);
      rg.strokePath();
      rg.lineStyle(3.5, 0xf43f5e, 0.9);
      rg.beginPath();
      rg.moveTo(-12, 0);
      rg.lineTo(16, 0);
      rg.strokePath();
      rg.lineStyle(3.5, 0x2563eb, 0.9);
      rg.beginPath();
      rg.moveTo(-12, 0);
      rg.lineTo(16, 12);
      rg.strokePath();
      rpWrap.add(rg);
      return rpWrap;
    }

    if (space.animKind === 'constellation_orbit') {
      const coWrap = this.add.container(0, -62);
      const cg = this.add.graphics();
      cg.lineStyle(2, 0xfef08a, 0.8);
      cg.strokeCircle(0, 0, 20);
      cg.fillStyle(0xfef08a, 1);
      cg.fillCircle(20, 0, 5);
      cg.fillStyle(0x38bdf8, 1);
      cg.fillCircle(-20, 0, 4.5);
      coWrap.add(cg);
      return coWrap;
    }

    if (space.animKind === 'press_roller') {
      const prWrap = this.add.container(58, -50);
      const pg = this.add.graphics();
      pg.fillStyle(0xea580c, 1);
      pg.lineStyle(2.5, 0x2b2336, 1);
      pg.fillCircle(0, 0, 14);
      pg.strokeCircle(0, 0, 14);
      pg.lineStyle(3, 0xfef08a, 1);
      pg.beginPath();
      pg.moveTo(-10, 0);
      pg.lineTo(10, 0);
      pg.moveTo(0, -10);
      pg.lineTo(0, 10);
      pg.strokePath();
      prWrap.add(pg);
      return prWrap;
    }

    if (space.animKind === 'sound_wave') {
      const swWrap = this.add.container(0, -68);
      const sg = this.add.graphics();
      sg.lineStyle(3.5, 0xfacc15, 0.92);
      sg.strokeCircle(0, 0, 14);
      sg.lineStyle(2.5, 0x38bdf8, 0.78);
      sg.strokeCircle(0, 0, 24);
      swWrap.add(sg);
      return swWrap;
    }

    if (space.animKind === 'magic_lantern') {
      const lanWrap = this.add.container(58, -52);
      const lg = this.add.graphics();
      lg.fillStyle(0xfef08a, 0.36);
      lg.fillCircle(0, 0, 22);
      lg.fillStyle(0xfacc15, 1);
      lg.lineStyle(2.5, 0x2b2336, 1);
      lg.fillRoundedRect(-9, -11, 18, 22, 6);
      lg.strokeRoundedRect(-9, -11, 18, 22, 6);
      lanWrap.add(lg);
      return lanWrap;
    }

    if (space.animKind === 'verb_gears') {
      const gearWrap = this.add.container(58, -52);
      const gg = this.add.graphics();
      gg.fillStyle(0xf59e0b, 1);
      gg.lineStyle(2.5, 0x2b2336, 1);
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI * 2) / 6;
        gg.fillCircle(Math.cos(a) * 13, Math.sin(a) * 13, 5);
        gg.strokeCircle(Math.cos(a) * 13, Math.sin(a) * 13, 5);
      }
      gg.fillCircle(0, 0, 12);
      gg.strokeCircle(0, 0, 12);
      gg.fillStyle(0xfffbeb, 1);
      gg.fillCircle(0, 0, 4);
      gearWrap.add(gg);
      return gearWrap;
    }

    if (space.animKind === 'puppet_curtain') {
      const curWrap = this.add.container(0, -64);
      const cg = this.add.graphics();
      cg.fillStyle(0xfacc15, 1);
      cg.lineStyle(2.5, 0x2b2336, 1);
      [-28, 0, 28].forEach((cx) => {
        cg.fillCircle(cx, 0, 6);
        cg.strokeCircle(cx, 0, 6);
      });
      curWrap.add(cg);
      return curWrap;
    }

    if (space.animKind === 'floating_books') {
      const bkWrap = this.add.container(56, -58);
      const bg = this.add.graphics();
      bg.fillStyle(0x7c3aed, 1);
      bg.lineStyle(2.5, 0x2b2336, 1);
      bg.fillRoundedRect(-14, -8, 28, 16, 4);
      bg.strokeRoundedRect(-14, -8, 28, 16, 4);
      bg.fillStyle(0xfffbeb, 1);
      bg.fillRoundedRect(-10, -4, 20, 8, 2);
      bkWrap.add(bg);
      return bkWrap;
    }

    if (space.animKind === 'comic_pop') {
      const popWrap = this.add.container(58, -58);
      const pg = this.add.graphics();
      pg.fillStyle(0xfacc15, 1);
      pg.lineStyle(2.5, 0x2b2336, 1);
      pg.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI * 2) / 10;
        const r = i % 2 === 0 ? 16 : 9;
        if (i === 0) pg.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else pg.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      pg.closePath();
      pg.fillPath();
      pg.strokePath();
      popWrap.add(pg);
      return popWrap;
    }

    if (space.animKind === 'on_air_light') {
      const airWrap = this.add.container(0, -68);
      const ag = this.add.graphics();
      ag.fillStyle(0xef4444, 0.35);
      ag.fillCircle(0, 0, 18);
      ag.fillStyle(0xef4444, 1);
      ag.lineStyle(2.5, 0x2b2336, 1);
      ag.fillCircle(0, 0, 9);
      ag.strokeCircle(0, 0, 9);
      airWrap.add(ag);
      return airWrap;
    }

    if (space.animKind === 'bloom_garden') {
      const blWrap = this.add.container(56, -50);
      const bg = this.add.graphics();
      bg.fillStyle(0xf472b6, 1);
      bg.lineStyle(2, 0x2b2336, 1);
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5;
        bg.fillCircle(Math.cos(a) * 8, Math.sin(a) * 8, 6);
        bg.strokeCircle(Math.cos(a) * 8, Math.sin(a) * 8, 6);
      }
      bg.fillStyle(0xfacc15, 1);
      bg.fillCircle(0, 0, 5);
      blWrap.add(bg);
      return blWrap;
    }

    if (space.animKind === 'justice_scales') {
      const scWrap = this.add.container(56, -54);
      const sg = this.add.graphics();
      sg.lineStyle(3.5, 0xf59e0b, 1);
      sg.beginPath();
      sg.moveTo(-16, 0);
      sg.lineTo(16, 0);
      sg.strokePath();
      sg.fillStyle(0xfacc15, 1);
      sg.lineStyle(2, 0x2b2336, 1);
      sg.fillCircle(-16, 10, 6);
      sg.strokeCircle(-16, 10, 6);
      sg.fillCircle(16, 10, 6);
      sg.strokeCircle(16, 10, 6);
      scWrap.add(sg);
      return scWrap;
    }

    if (space.animKind === 'world_clock') {
      const wcWrap = this.add.container(56, -52);
      const wg = this.add.graphics();
      wg.fillStyle(0xffffff, 1);
      wg.lineStyle(2.5, 0x2b2336, 1);
      wg.fillCircle(0, 0, 14);
      wg.strokeCircle(0, 0, 14);
      wg.lineStyle(3, 0x0284c7, 1);
      wg.beginPath();
      wg.moveTo(0, 0);
      wg.lineTo(0, -10);
      wg.strokePath();
      wcWrap.add(wg);
      return wcWrap;
    }

    if (space.animKind === 'coin_loop') {
      const coinWrap = this.add.container(0, -54);
      const cg = this.add.graphics();
      cg.fillStyle(0xfacc15, 1);
      cg.lineStyle(2.5, 0x2b2336, 1);
      cg.fillCircle(0, 0, 9);
      cg.strokeCircle(0, 0, 9);
      coinWrap.add(cg);
      return coinWrap;
    }

    if (space.animKind === 'light_rail') {
      const railWrap = this.add.container(0, 48);
      const rg = this.add.graphics();
      rg.fillStyle(0x16a34a, 1);
      rg.lineStyle(2.5, 0x2b2336, 1);
      rg.fillRoundedRect(-20, -10, 40, 16, 5);
      rg.strokeRoundedRect(-20, -10, 40, 16, 5);
      rg.fillStyle(0xbae6fd, 1);
      rg.fillRoundedRect(-14, -7, 10, 8, 2);
      rg.fillRoundedRect(4, -7, 10, 8, 2);
      railWrap.add(rg);
      return railWrap;
    }

    if (space.animKind === 'mars_rover') {
      const mrWrap = this.add.container(0, 48);
      const mg = this.add.graphics();
      mg.fillStyle(0xf8fafc, 1);
      mg.lineStyle(2.5, 0x2b2336, 1);
      mg.fillRoundedRect(-14, -10, 28, 12, 4);
      mg.strokeRoundedRect(-14, -10, 28, 12, 4);
      mg.fillStyle(0x334155, 1);
      mg.fillCircle(-8, 4, 4);
      mg.fillCircle(8, 4, 4);
      mrWrap.add(mg);
      return mrWrap;
    }

    if (space.animKind === 'solar_pavilion') {
      const spWrap = this.add.container(0, -68);
      const sg = this.add.graphics();
      sg.fillStyle(0xfacc15, 0.9);
      sg.lineStyle(2.5, 0xb45309, 1);
      sg.fillCircle(0, 0, 13);
      sg.strokeCircle(0, 0, 13);
      spWrap.add(sg);
      return spWrap;
    }

    if (space.animKind === 'liberty_bell') {
      const bellWrap = this.add.container(54, -52);
      const bg = this.add.graphics();
      bg.fillStyle(0xd97706, 1);
      bg.lineStyle(2.5, 0x2b2336, 1);
      bg.fillRoundedRect(-9, 0, 18, 18, 7);
      bg.strokeRoundedRect(-9, 0, 18, 18, 7);
      bg.fillStyle(0xfef08a, 1);
      bg.fillCircle(0, 20, 3.5);
      bellWrap.add(bg);
      return bellWrap;
    }

    if (space.animKind === 'waterwheel' || space.animKind === 'khadi_loom') {
      const wwWrap = this.add.container(58, -46);
      const wg = this.add.graphics();
      const rimCol = space.animKind === 'khadi_loom' ? 0x1d4ed8 : 0x92400e;
      wg.lineStyle(3.5, rimCol, 1);
      wg.strokeCircle(0, 0, 17);
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        wg.lineStyle(2.5, 0xd97706, 1);
        wg.beginPath();
        wg.moveTo(0, 0);
        wg.lineTo(Math.cos(a) * 17, Math.sin(a) * 17);
        wg.strokePath();
      }
      wg.fillStyle(0xfef08a, 1);
      wg.fillCircle(0, 0, 4.5);
      wwWrap.add(wg);
      return wwWrap;
    }

    if (space.animKind === 'telegraph_pulse') {
      const tpWrap = this.add.container(0, -54);
      const tg = this.add.graphics();
      tg.fillStyle(0x22d3ee, 1);
      tg.lineStyle(2, 0xffffff, 1);
      tg.fillCircle(0, 0, 6);
      tg.strokeCircle(0, 0, 6);
      tpWrap.add(tg);
      return tpWrap;
    }

    if (space.animKind === 'saturn_rocket') {
      const srWrap = this.add.container(58, -32);
      const sg = this.add.graphics();
      sg.fillStyle(0xf97316, 1);
      sg.fillCircle(0, 0, 8);
      sg.fillStyle(0xfef08a, 1);
      sg.fillCircle(0, 0, 4);
      srWrap.add(sg);
      return srWrap;
    }

    if (space.animKind === 'vigil_candle') {
      const vcWrap = this.add.container(54, -54);
      const vg = this.add.graphics();
      vg.fillStyle(0xfef08a, 0.45);
      vg.fillCircle(0, 0, 16);
      vg.fillStyle(0xf59e0b, 1);
      vg.fillCircle(0, 0, 6);
      vcWrap.add(vg);
      return vcWrap;
    }

    if (space.animKind === 'nilometer_wave') {
      const waveWrap = this.add.container(0, 20);
      const wg = this.add.graphics();
      wg.fillStyle(0x0ea5e9, 0.55);
      wg.lineStyle(2, 0xbae6fd, 0.9);
      wg.fillRoundedRect(-44, -14, 88, 14, 4);
      wg.strokeRoundedRect(-44, -14, 88, 14, 4);
      waveWrap.add(wg);
      return waveWrap;
    }

    if (space.animKind === 'trireme_sail') {
      const sailWrap = this.add.container(54, -44);
      const sg = this.add.graphics();
      sg.fillStyle(0xffffff, 1);
      sg.lineStyle(2.5, 0x2b2336, 1);
      sg.fillRoundedRect(-14, -16, 28, 22, 6);
      sg.strokeRoundedRect(-14, -16, 28, 22, 6);
      sg.fillStyle(0xdc2626, 1);
      sg.fillRoundedRect(-14, -6, 28, 6, 2);
      sailWrap.add(sg);
      return sailWrap;
    }

    if (space.animKind === 'calendar_wheel') {
      const calWrap = this.add.container(0, -56);
      const cg = this.add.graphics();
      cg.lineStyle(3.5, 0xf59e0b, 1);
      cg.strokeCircle(0, 0, 22);
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        cg.fillStyle(i % 2 === 0 ? 0xfef08a : 0x10b981, 1);
        cg.fillCircle(Math.cos(a) * 22, Math.sin(a) * 22, 4);
      }
      calWrap.add(cg);
      return calWrap;
    }

    if (space.animKind === 'monsoon_wind') {
      const mwWrap = this.add.container(50, -56);
      const mg = this.add.graphics();
      mg.lineStyle(3.5, 0x38bdf8, 0.9);
      mg.beginPath();
      mg.moveTo(-16, -6);
      mg.lineTo(16, -6);
      mg.moveTo(-10, 4);
      mg.lineTo(18, 4);
      mg.strokePath();
      mwWrap.add(mg);
      return mwWrap;
    }

    if (space.animKind === 'steam_loco') {
      const locoWrap = this.add.container(0, 46);
      const lg = this.add.graphics();
      lg.fillStyle(0x1e293b, 1);
      lg.lineStyle(2.5, 0x2b2336, 1);
      lg.fillRoundedRect(-18, -10, 32, 16, 4);
      lg.strokeRoundedRect(-18, -10, 32, 16, 4);
      lg.fillStyle(0xea580c, 1);
      lg.fillRoundedRect(-14, -20, 12, 12, 3);
      lg.strokeRoundedRect(-14, -20, 12, 12, 3);
      lg.fillStyle(0xf59e0b, 1);
      lg.fillCircle(-10, 8, 5);
      lg.fillCircle(6, 8, 5);
      locoWrap.add(lg);
      return locoWrap;
    }

    if (space.animKind === 'orbital_radar') {
      const radWrap = this.add.container(0, -14);
      const rg = this.add.graphics();
      rg.lineStyle(3, 0x22d3ee, 0.95);
      rg.beginPath();
      rg.moveTo(0, 0);
      rg.lineTo(26, 0);
      rg.strokePath();
      rg.fillStyle(0x4ade80, 1);
      rg.fillCircle(26, 0, 4.5);
      radWrap.add(rg);
      return radWrap;
    }

    if (space.animKind === 'ferris_wheel') {
      const wheelWrap = this.add.container(0, -12);
      const wg = this.add.graphics();
      wg.lineStyle(3, 0x22d3ee, 0.95);
      wg.strokeCircle(0, 0, 44);
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        wg.lineStyle(2, 0xf472b6, 0.8);
        wg.beginPath();
        wg.moveTo(0, 0);
        wg.lineTo(Math.cos(a) * 44, Math.sin(a) * 44);
        wg.strokePath();
        wg.fillStyle(i % 2 === 0 ? 0xfacc15 : 0xec4899, 1);
        wg.lineStyle(2, 0x2b2336, 1);
        wg.fillCircle(Math.cos(a) * 44, Math.sin(a) * 44, 6);
        wg.strokeCircle(Math.cos(a) * 44, Math.sin(a) * 44, 6);
      }
      wheelWrap.add(wg);
      return wheelWrap;
    }

    if (space.animKind === 'sine_wave') {
      const waveWrap = this.add.container(0, -14);
      const wg = this.add.graphics();
      wg.fillStyle(0x4ade80, 1);
      wg.lineStyle(2, 0xffffff, 1);
      wg.fillCircle(0, 0, 6.5);
      wg.strokeCircle(0, 0, 6.5);
      waveWrap.add(wg);
      return waveWrap;
    }

    if (space.animKind === 'polar_rose') {
      const roseWrap = this.add.container(0, -12);
      const rg = this.add.graphics();
      rg.lineStyle(3, 0x38bdf8, 0.9);
      rg.beginPath();
      rg.moveTo(-26, 0);
      rg.lineTo(26, 0);
      rg.strokePath();
      rg.fillStyle(0xf43f5e, 1);
      rg.fillCircle(26, 0, 5);
      rg.fillCircle(-26, 0, 5);
      roseWrap.add(rg);
      return roseWrap;
    }

    if (space.animKind === 'integral_water') {
      const waterWrap = this.add.container(0, 6);
      const wg = this.add.graphics();
      wg.fillStyle(0x38bdf8, 0.55);
      wg.lineStyle(2, 0xbae6fd, 0.9);
      wg.fillRoundedRect(-50, -16, 100, 16, 4);
      wg.strokeRoundedRect(-50, -16, 100, 16, 4);
      waterWrap.add(wg);
      return waterWrap;
    }

    if (space.animKind === 'maglev_spark') {
      const sparkWrap = this.add.container(0, -8);
      const sg = this.add.graphics();
      sg.fillStyle(0xfacc15, 1);
      sg.lineStyle(2.5, 0x2b2336, 1);
      sg.fillCircle(0, 0, 7);
      sg.strokeCircle(0, 0, 7);
      sparkWrap.add(sg);
      return sparkWrap;
    }

    if (space.animKind === 'astrolabe_ring') {
      const astroWrap = this.add.container(0, -10);
      const ag = this.add.graphics();
      ag.lineStyle(3.5, 0xf59e0b, 0.95);
      ag.strokeCircle(0, 0, 30);
      ag.fillStyle(0xfef08a, 1);
      ag.fillCircle(30, 0, 5.5);
      ag.fillCircle(-30, 0, 5.5);
      astroWrap.add(ag);
      return astroWrap;
    }

    if (space.animKind === 'parabolic_arc') {
      const arcWrap = this.add.container(0, -24);
      const ag = this.add.graphics();
      ag.fillStyle(0xf97316, 1);
      ag.lineStyle(2.5, 0x2b2336, 1);
      ag.fillRoundedRect(-8, -8, 16, 16, 4);
      ag.strokeRoundedRect(-8, -8, 16, 16, 4);
      arcWrap.add(ag);
      return arcWrap;
    }

    if (space.animKind === 'lighthouse_beam') {
      const beamWrap = this.add.container(0, -56);
      const bg = this.add.graphics();
      bg.fillStyle(0xfef08a, 0.38);
      bg.beginPath();
      bg.moveTo(0, 0);
      bg.lineTo(74, -18);
      bg.lineTo(74, 18);
      bg.closePath();
      bg.fillPath();
      bg.fillStyle(0xfacc15, 0.95);
      bg.fillCircle(0, 0, 6);
      beamWrap.add(bg);
      return beamWrap;
    }

    if (space.animKind === 'balance_crane') {
      const barWrap = this.add.container(0, -44);
      const bg = this.add.graphics();
      bg.lineStyle(4, 0xf59e0b, 1);
      bg.beginPath();
      bg.moveTo(-48, 0);
      bg.lineTo(48, 0);
      bg.strokePath();
      bg.fillStyle(0x38bdf8, 1);
      bg.lineStyle(2.5, 0x2b2336, 1);
      bg.fillRoundedRect(-56, 8, 18, 14, 4);
      bg.strokeRoundedRect(-56, 8, 18, 14, 4);
      bg.fillStyle(0xfacc15, 1);
      bg.fillRoundedRect(38, 8, 18, 14, 4);
      bg.strokeRoundedRect(38, 8, 18, 14, 4);
      barWrap.add(bg);
      return barWrap;
    }

    if (space.animKind === 'origami_box') {
      const boxWrap = this.add.container(58, -54);
      const bg = this.add.graphics();
      bg.fillStyle(0xf472b6, 1);
      bg.lineStyle(2.5, 0x2b2336, 1);
      bg.fillRoundedRect(-12, -12, 24, 24, 4);
      bg.strokeRoundedRect(-12, -12, 24, 24, 4);
      bg.fillStyle(0xfacc15, 1);
      bg.fillRoundedRect(-12, -3, 24, 6, 2);
      bg.fillRoundedRect(-3, -12, 6, 24, 2);
      boxWrap.add(bg);
      return boxWrap;
    }

    if (space.animKind === 'cable_car') {
      const carWrap = this.add.container(0, -34);
      const cg = this.add.graphics();
      cg.fillStyle(0xef4444, 1);
      cg.lineStyle(2.5, 0x2b2336, 1);
      cg.fillRoundedRect(-14, -8, 28, 18, 5);
      cg.strokeRoundedRect(-14, -8, 28, 18, 5);
      cg.fillStyle(0xbae6fd, 1);
      cg.fillRoundedRect(-9, -4, 18, 8, 2);
      carWrap.add(cg);
      return carWrap;
    }

    if (space.animKind === 'neon_polygon') {
      const polyWrap = this.add.container(58, -56);
      const pg = this.add.graphics();
      pg.lineStyle(3.5, 0x22d3ee, 0.95);
      pg.fillStyle(0xec4899, 0.45);
      pg.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI * 2) / 6;
        const px = Math.cos(a) * 16;
        const py = Math.sin(a) * 16;
        if (i === 0) pg.moveTo(px, py);
        else pg.lineTo(px, py);
      }
      pg.closePath();
      pg.fillPath();
      pg.strokePath();
      polyWrap.add(pg);
      return polyWrap;
    }

    if (space.animKind === 'molten_pour') {
      const pourWrap = this.add.container(54, -52);
      const pg = this.add.graphics();
      pg.fillStyle(0xf97316, 1);
      pg.lineStyle(2.5, 0x2b2336, 1);
      pg.fillRoundedRect(-12, -10, 24, 16, 5);
      pg.strokeRoundedRect(-12, -10, 24, 16, 5);
      pg.fillStyle(0xfacc15, 0.95);
      pg.fillRoundedRect(-4, 6, 8, 18, 3);
      pourWrap.add(pg);
      return pourWrap;
    }

    if (space.animKind === 'toy_train') {
      const trainWrap = this.add.container(0, 48);
      const tg = this.add.graphics();
      tg.fillStyle(0xef4444, 1);
      tg.lineStyle(2.5, 0x2b2336, 1);
      tg.fillRoundedRect(-18, -10, 32, 16, 4);
      tg.strokeRoundedRect(-18, -10, 32, 16, 4);
      tg.fillStyle(0xfacc15, 1);
      tg.fillRoundedRect(-16, -20, 14, 12, 3);
      tg.strokeRoundedRect(-16, -20, 14, 12, 3);
      tg.fillStyle(0x334155, 1);
      tg.fillCircle(-10, 8, 5);
      tg.fillCircle(6, 8, 5);
      trainWrap.add(tg);
      return trainWrap;
    }

    if (space.animKind === 'circus_bear') {
      const bearWrap = this.add.container(58, -46);
      const bg = this.add.graphics();
      bg.fillStyle(0xd97706, 1);
      bg.lineStyle(2.5, 0x2b2336, 1);
      bg.fillCircle(-8, -10, 5);
      bg.strokeCircle(-8, -10, 5);
      bg.fillCircle(8, -10, 5);
      bg.strokeCircle(8, -10, 5);
      bg.fillCircle(0, 0, 12);
      bg.strokeCircle(0, 0, 12);
      bg.fillStyle(0xfef3c7, 1);
      bg.fillEllipse(0, 3, 10, 7);
      bg.fillStyle(0x2b2336, 1);
      bg.fillCircle(-4, -3, 2);
      bg.fillCircle(4, -3, 2);
      bearWrap.add(bg);
      return bearWrap;
    }

    if (space.animKind === 'lily_frog') {
      const frogWrap = this.add.container(-44, 34);
      const fg = this.add.graphics();
      fg.fillStyle(0x22c55e, 1);
      fg.lineStyle(2.5, 0x2b2336, 1);
      fg.fillEllipse(0, 0, 22, 15);
      fg.strokeEllipse(0, 0, 22, 15);
      fg.fillStyle(0xffffff, 1);
      fg.fillCircle(-5, -8, 4);
      fg.fillCircle(5, -8, 4);
      fg.fillStyle(0x2b2336, 1);
      fg.fillCircle(-5, -8, 2);
      fg.fillCircle(5, -8, 2);
      frogWrap.add(fg);
      return frogWrap;
    }

    if (space.animKind === 'pizza_dough') {
      const pizzaWrap = this.add.container(58, -56);
      const pg = this.add.graphics();
      pg.fillStyle(0xfde68a, 1);
      pg.lineStyle(3, 0x2b2336, 1);
      pg.fillCircle(0, 0, 16);
      pg.strokeCircle(0, 0, 16);
      pg.fillStyle(0xef4444, 1);
      pg.fillCircle(-5, -4, 3.5);
      pg.fillCircle(6, 2, 3.5);
      pg.fillCircle(-2, 6, 3.5);
      pizzaWrap.add(pg);
      return pizzaWrap;
    }

    if (space.animKind === 'clock_hands') {
      const handWrap = this.add.container(0, -14);
      const hg = this.add.graphics();
      hg.lineStyle(3.5, 0xef4444, 1);
      hg.beginPath();
      hg.moveTo(0, 0);
      hg.lineTo(0, -22);
      hg.strokePath();
      hg.fillStyle(0xfacc15, 1);
      hg.fillCircle(0, 0, 4);
      handWrap.add(hg);
      return handWrap;
    }

    if (space.animKind === 'prism_beam') {
      const beamWrap = this.add.container(56, -56);
      const bg = this.add.graphics();
      bg.lineStyle(3.5, 0xf43f5e, 0.85);
      bg.beginPath();
      bg.moveTo(-14, 0);
      bg.lineTo(16, -12);
      bg.strokePath();
      bg.lineStyle(3.5, 0x38bdf8, 0.85);
      bg.beginPath();
      bg.moveTo(-14, 0);
      bg.lineTo(16, 0);
      bg.strokePath();
      bg.lineStyle(3.5, 0xfacc15, 0.85);
      bg.beginPath();
      bg.moveTo(-14, 0);
      bg.lineTo(16, 12);
      bg.strokePath();
      beamWrap.add(bg);
      return beamWrap;
    }

    if (space.animKind === 'schooner') {
      const shipWrap = this.add.container(56, 38);
      const sg = this.add.graphics();
      sg.fillStyle(0x92400e, 1);
      sg.lineStyle(2.5, 0x2b2336, 1);
      sg.beginPath();
      sg.moveTo(-18, 0);
      sg.lineTo(18, 0);
      sg.lineTo(12, 10);
      sg.lineTo(-12, 10);
      sg.closePath();
      sg.fillPath();
      sg.strokePath();
      sg.fillStyle(0xffffff, 1);
      sg.beginPath();
      sg.moveTo(0, -24);
      sg.lineTo(14, -2);
      sg.lineTo(0, -2);
      sg.closePath();
      sg.fillPath();
      sg.strokePath();
      shipWrap.add(sg);
      return shipWrap;
    }

    if (space.animKind === 'windmill' || space.animKind === 'turbine') {
      const rotor = this.add.container(64, -46);
      const rg = this.add.graphics();
      const col = space.animKind === 'turbine' ? 0x38bdf8 : 0xfacc15;
      rg.fillStyle(col, 1);
      rg.lineStyle(3, 0x2b2336, 1);
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        rg.save();
        rg.translateCanvas(0, 0);
        rg.fillEllipse(Math.cos(a) * 14, Math.sin(a) * 14, i % 2 === 0 ? 24 : 9, i % 2 === 0 ? 9 : 24);
        rg.strokeEllipse(Math.cos(a) * 14, Math.sin(a) * 14, i % 2 === 0 ? 24 : 9, i % 2 === 0 ? 9 : 24);
        rg.restore();
      }
      rg.fillStyle(0xffffff, 1);
      rg.fillCircle(0, 0, 6);
      rg.strokeCircle(0, 0, 6);
      rotor.add(rg);
      return rotor;
    }

    if (space.animKind === 'butterfly') {
      const bfWrap = this.add.container(44, -68);
      const bf = this.add.graphics();
      bf.fillStyle(0xf97316, 1);
      bf.lineStyle(2.5, 0x2b2336, 1);
      bf.fillCircle(-8, -3, 8);
      bf.strokeCircle(-8, -3, 8);
      bf.fillCircle(8, -3, 8);
      bf.strokeCircle(8, -3, 8);
      bf.fillStyle(0xfacc15, 1);
      bf.fillCircle(-6, 5, 5);
      bf.fillCircle(6, 5, 5);
      bf.fillStyle(0x2b2336, 1);
      bf.fillRoundedRect(-2, -9, 4, 18, 2);
      bfWrap.add(bf);
      return bfWrap;
    }

    if (space.animKind === 'dna_helix') {
      const dnaWrap = this.add.container(58, -52);
      const dg = this.add.graphics();
      dg.lineStyle(3.5, 0x22d3ee, 1);
      dg.beginPath();
      dg.moveTo(-12, -16);
      dg.lineTo(12, 16);
      dg.strokePath();
      dg.lineStyle(3.5, 0xec4899, 1);
      dg.beginPath();
      dg.moveTo(12, -16);
      dg.lineTo(-12, 16);
      dg.strokePath();
      dg.fillStyle(0xfacc15, 1);
      dg.fillCircle(0, 0, 5);
      dnaWrap.add(dg);
      return dnaWrap;
    }

    if (space.animKind === 'heartbeat') {
      const hbWrap = this.add.container(58, -50);
      const hg = this.add.graphics();
      hg.fillStyle(0xef4444, 1);
      hg.lineStyle(2.5, 0x2b2336, 1);
      hg.fillCircle(-6, -4, 8);
      hg.fillCircle(6, -4, 8);
      hg.beginPath();
      hg.moveTo(-13, -1);
      hg.lineTo(0, 13);
      hg.lineTo(13, -1);
      hg.closePath();
      hg.fillPath();
      hg.strokePath();
      hbWrap.add(hg);
      return hbWrap;
    }

    if (space.animKind === 'reef_fish') {
      const fishWrap = this.add.container(-42, -56);
      const fg = this.add.graphics();
      fg.fillStyle(0xf97316, 1);
      fg.lineStyle(2.5, 0x2b2336, 1);
      fg.fillEllipse(0, 0, 22, 12);
      fg.strokeEllipse(0, 0, 22, 12);
      fg.beginPath();
      fg.moveTo(-10, 0);
      fg.lineTo(-18, -7);
      fg.lineTo(-18, 7);
      fg.closePath();
      fg.fillPath();
      fg.strokePath();
      fg.fillStyle(0xffffff, 1);
      fg.fillCircle(5, -2, 2.5);
      fishWrap.add(fg);
      return fishWrap;
    }

    if (space.animKind === 'organelle') {
      const orgWrap = this.add.container(58, -54);
      const og = this.add.graphics();
      og.fillStyle(0x22d3ee, 0.35);
      og.fillCircle(0, 0, 18);
      og.fillStyle(0x06b6d4, 0.9);
      og.lineStyle(2.5, 0x2b2336, 1);
      og.fillCircle(0, 0, 10);
      og.strokeCircle(0, 0, 10);
      orgWrap.add(og);
      return orgWrap;
    }

    if (space.animKind === 'hurricane') {
      const swirl = this.add.container(58, -52);
      const sg = this.add.graphics();
      sg.lineStyle(4, 0xffffff, 0.92);
      sg.beginPath();
      sg.arc(0, 0, 18, 0, Math.PI * 1.4);
      sg.strokePath();
      sg.lineStyle(3.5, 0x38bdf8, 0.95);
      sg.beginPath();
      sg.arc(0, 0, 11, Math.PI, Math.PI * 2.4);
      sg.strokePath();
      sg.fillStyle(0xf97316, 1);
      sg.fillCircle(0, 0, 5);
      swirl.add(sg);
      return swirl;
    }

    if (space.animKind === 'planet_ring') {
      const orbWrap = this.add.container(60, -54);
      const og = this.add.graphics();
      og.fillStyle(0xf59e0b, 1);
      og.lineStyle(2.5, 0x2b2336, 1);
      og.fillCircle(0, 0, 11);
      og.strokeCircle(0, 0, 11);
      og.lineStyle(3.5, 0x38bdf8, 0.95);
      og.strokeEllipse(0, 0, 38, 12);
      orbWrap.add(og);
      return orbWrap;
    }

    if (space.animKind === 'aurora') {
      const aurWrap = this.add.container(0, -78);
      const ag = this.add.graphics();
      ag.lineStyle(7, 0x34d399, 0.55);
      ag.beginPath();
      ag.moveTo(-58, 4);
      ag.lineTo(-18, -10);
      ag.lineTo(22, 6);
      ag.lineTo(58, -8);
      ag.strokePath();
      ag.lineStyle(4, 0x22d3ee, 0.72);
      ag.beginPath();
      ag.moveTo(-48, -4);
      ag.lineTo(-6, -16);
      ag.lineTo(30, -2);
      ag.lineTo(54, -14);
      ag.strokePath();
      aurWrap.add(ag);
      return aurWrap;
    }

    if (space.animKind === 'rain_cloud') {
      const rcWrap = this.add.container(48, -62);
      const cg = this.add.graphics();
      cg.fillStyle(0xffffff, 0.95);
      cg.lineStyle(2.5, 0x2b2336, 0.8);
      cg.fillCircle(-12, 2, 10);
      cg.fillCircle(0, -4, 13);
      cg.fillCircle(13, 2, 10);
      cg.fillRoundedRect(-16, 2, 32, 10, 5);
      rcWrap.add(cg);
      return rcWrap;
    }

    if (space.animKind === 'satellite') {
      const satWrap = this.add.container(0, -44);
      const sat = this.add.graphics();
      sat.fillStyle(0x38bdf8, 1);
      sat.lineStyle(2.5, 0x2b2336, 1);
      sat.fillRoundedRect(-14, -4, 28, 8, 3);
      sat.strokeRoundedRect(-14, -4, 28, 8, 3);
      sat.fillStyle(0xfacc15, 1);
      sat.fillCircle(0, 0, 6);
      sat.strokeCircle(0, 0, 6);
      satWrap.add(sat);
      return satWrap;
    }

    if (space.animKind === 'coaster') {
      const carWrap = this.add.container(0, -18);
      const car = this.add.graphics();
      car.fillStyle(0x38bdf8, 1);
      car.lineStyle(3, 0x2b2336, 1);
      car.fillRoundedRect(-12, -7, 24, 14, 5);
      car.strokeRoundedRect(-12, -7, 24, 14, 5);
      carWrap.add(car);
      return carWrap;
    }

    if (space.animKind === 'pendulum') {
      const pWrap = this.add.container(0, 6);
      const pg = this.add.graphics();
      pg.lineStyle(3, 0x2b2336, 1);
      pg.beginPath();
      pg.moveTo(0, 0);
      pg.lineTo(0, 32);
      pg.strokePath();
      pg.fillStyle(0xfacc15, 1);
      pg.fillCircle(0, 34, 8);
      pg.strokeCircle(0, 34, 8);
      pWrap.add(pg);
      return pWrap;
    }

    return undefined;
  }

  private buildAllSpaces(): void {
    this.region.spaces.forEach((space) => {
      const texKey = ensureBuildingTexture(this, space);
      const container = this.add.container(space.worldX, space.worldY).setDepth(space.worldY / 10);

      // Glowing interactive drop-zone pad under the building
      const accentNum = Phaser.Display.Color.HexStringToColor(space.accentColor).color;
      const dropRing = this.add
        .circle(0, 66, 78, accentNum, 0.14)
        .setStrokeStyle(4, accentNum, 0.65);

      const sprite = this.add.image(0, 0, texKey).setDisplaySize(196, 196).setOrigin(0.5, 0.56);

      // Crisp Space Number Pill (top-left of building)
      const numLabel = formatSpaceNumber(this.regionId, space.id);
      const numBg = this.add
        .rectangle(-66, -68, numLabel.length > 2 ? 46 : 40, 26, 0x2b2336, 0.94)
        .setStrokeStyle(3, 0xffffff, 1);
      const numText = this.add
        .text(-66, -68, numLabel, {
          fontFamily: '"LilitaOne", "VarelaRound", sans-serif',
          fontSize: '15px',
          color: '#FFD166',
        })
        .setOrigin(0.5);

      // Readable Title Sign Plate below building
      const signPlate = this.add
        .rectangle(0, 96, 174, 28, 0xffffff, 0.96)
        .setStrokeStyle(3, 0x2b2336, 1);
      const signText = this.add
        .text(0, 96, space.shortTitle, {
          fontFamily: '"VarelaRound", sans-serif',
          fontSize: '13px',
          fontStyle: 'bold',
          color: '#2B2336',
        })
        .setOrigin(0.5);

      // Visited Sticker / World Chronicle Stamp Badge
      const visitedBadge = this.add.container(64, -64);
      const badgeColor =
        this.regionId === 'industrial_grand_strategy'
          ? 0x0284c7
          : this.regionId === 'early_modern_empires'
          ? 0xbe123c
          : this.regionId === 'global_medieval_empires'
          ? 0x0f766e
          : this.regionId === 'bronze_age_medieval'
          ? 0xb45309
          : this.regionId === 'deep_cosmos_toe'
          ? 0xf97316
          : this.regionId === 'exoplanets_alien_worlds'
          ? 0x6366f1
          : this.regionId === 'outer_solar_system'
          ? 0x0ea5e9
          : this.regionId === 'inner_solar_system'
          ? 0xf59e0b
          : this.regionId === 'econ_science_history'
          ? 0xe85d4a
          : this.regionId === 'mind_society_media'
          ? 0x14b8a6
          : this.regionId === 'anatomy_astronomy_earth'
          ? 0xf43f5e
          : this.regionId === 'cs_ai_engineering'
          ? 0x0d9488
          : this.regionId === 'futurism_science'
          ? 0x8b5cf6
          : this.regionId === 'black_holes_space'
          ? 0xf59e0b
          : this.regionId === 'origin_ecology'
          ? 0x10b981
          : this.regionId === 'human_immune'
          ? 0x14b8a6
          : this.regionId === 'fintech_cs_stem'
          ? 0x10b981
          : this.regionId === 'ela_rhetoric'
          ? 0x0ea5e9
          : this.regionId === 'ela_syntax'
            ? 0x7c3aed
            : this.regionId === 'ela_storybook'
              ? 0xf43f5e
            : this.regionId === 'civics_econ_geo'
              ? 0x0d9488
            : this.regionId === 'us_history'
              ? 0x2563eb
              : this.regionId === 'history'
                ? 0xb45309
                : this.regionId === 'math_highschool'
                  ? 0xec4899
                  : this.regionId === 'math_prealgebra'
                    ? 0x4f46e5
                    : this.regionId === 'math_elementary'
                      ? 0xf59e0b
                      : this.regionId === 'biology'
                        ? 0x16a34a
                        : this.regionId === 'earth_space'
                          ? 0x0ea5e9
                          : this.regionId === 'physics'
                            ? 0xf59e0b
                            : 0x10b981;
      const stampCircle = this.add.circle(0, 0, 20, badgeColor, 1).setStrokeStyle(3.5, 0xffffff, 1);
      const stampEmoji = this.add
        .text(0, -1, this.region.stickerStampIcon, {
          fontFamily: '"LilitaOne", sans-serif',
          fontSize:
            this.regionId === 'math_highschool'
              ? '16px'
              : this.regionId === 'chemistry' || this.regionId === 'math_prealgebra'
                ? '22px'
                : '18px',
          color:
            this.regionId === 'math_highschool' || this.regionId === 'math_prealgebra' ? '#FEF08A' : '#FFFFFF',
        })
        .setOrigin(0.5);
      visitedBadge.add([stampCircle, stampEmoji]);
      visitedBadge.setVisible(this.visitedSet.has(space.id));

      const kineticNode = this.buildKineticBuildingProp(space);
      const children: Phaser.GameObjects.GameObject[] = [
        dropRing,
        sprite,
        ...(kineticNode ? [kineticNode] : []),
        numBg,
        numText,
        signPlate,
        signText,
        visitedBadge,
      ];

      container.add(children);
      container.setSize(192, 198);
      container.setInteractive({ useHandCursor: true });

      // Clicking/tapping a building smoothly moves the avatar to it and opens its Space Info Card
      container.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        if (this.avatarDragging) return;
        this.isPanning = false;
        const downX = pointer.x;
        const downY = pointer.y;
        const onUp = (upPtr: Phaser.Input.Pointer) => {
          this.input.off('pointerup', onUp);
          if (Phaser.Math.Distance.Between(downX, downY, upPtr.x, upPtr.y) < 12) {
            this.moveAvatarToSpace(space.id, true);
          }
        };
        this.input.on('pointerup', onUp);
      });

      this.buildings.set(space.id, {
        space,
        container,
        sprite,
        dropRing,
        visitedBadge,
        kineticNode,
        animTimer: Math.random() * 2.5,
        baseY: space.worldY,
      });
    });
  }

  private buildAvatar(): void {
    renderAvatarTexture(this, 'player_avatar', this.avatarConfig, 'idle', null);

    this.avatarContainer = this.add.container(420, 665).setDepth(500);
    this.avatarSprite = this.add
      .image(0, 0, 'player_avatar')
      .setDisplaySize(124, 124)
      .setOrigin(0.5, 0.82);

    const footRing = this.add.ellipse(0, 4, 68, 20, 0xffd166, 0.35).setStrokeStyle(3, 0xff8a5b, 0.85);
    this.avatarContainer.add([footRing, this.avatarSprite]);
    this.avatarContainer.setSize(112, 128);
    this.avatarContainer.setInteractive({ draggable: true, useHandCursor: true });
    this.input.setDraggable(this.avatarContainer);

    this.avatarContainer.on('dragstart', () => {
      this.avatarDragging = true;
      this.isPanning = false;
      this.audio.unlockAndStartBgm();
      this.audio.playPop(true);
      this.setAvatarPose('drag', this.avatarAccessory);
      this.tweens.add({
        targets: this.avatarSprite,
        scaleX: 1.12 * (124 / 256),
        scaleY: 1.12 * (124 / 256),
        duration: 120,
      });
      this.eventsBus.emit('avatar-drag-start');
    });

    this.avatarContainer.on('drag', (_pointer: Phaser.Input.Pointer, dragX: number, dragY: number) => {
      const clampedX = Phaser.Math.Clamp(dragX, 50, this.region.worldWidth - 50);
      const clampedY = Phaser.Math.Clamp(dragY, 390, this.region.worldHeight - 60);
      this.avatarContainer.setPosition(clampedX, clampedY);
      this.avatarContainer.setDepth(650);
      this.checkAvatarHoverSpace();
    });

    this.avatarContainer.on('dragend', () => {
      this.avatarDragging = false;
      this.audio.playPop(false);
      this.tweens.add({
        targets: this.avatarSprite,
        scaleX: 124 / 256,
        scaleY: 124 / 256,
        duration: 140,
        ease: 'Back.easeOut',
      });

      const nearest = this.findNearestSpace(this.avatarContainer.x, this.avatarContainer.y, 145);
      if (nearest) {
        this.landAvatarOnSpace(nearest);
      } else {
        this.hoveredSpaceId = null;
        this.selectedSpaceId = null;
        this.setAvatarPose('idle', null);
        this.avatarContainer.setDepth(500);
        this.eventsBus.emit('space-dismissed');
      }
      this.updateActiveDistrictFromCamera();
    });
  }

  private setupCameraAndInput(): void {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer, currentlyOver: Phaser.GameObjects.GameObject[]) => {
      this.audio.unlockAndStartBgm();
      if (this.avatarDragging) return;
      if (currentlyOver.includes(this.avatarContainer)) return;
      this.isPanning = true;
      this.panStartX = pointer.x;
      this.panStartY = pointer.y;
      this.camStartX = this.cameras.main.scrollX;
      this.camStartY = this.cameras.main.scrollY;
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isPanning || !pointer.isDown || this.avatarDragging) return;
      const zoom = this.cameras.main.zoom;
      const dx = (this.panStartX - pointer.x) / zoom;
      const dy = (this.panStartY - pointer.y) / zoom;
      this.cameras.main.scrollX = this.camStartX + dx;
      this.cameras.main.scrollY = this.camStartY + dy;
      this.updateActiveDistrictFromCamera();
    });

    this.input.on('pointerup', () => {
      this.isPanning = false;
    });

    this.input.on(
      'wheel',
      (_pointer: Phaser.Input.Pointer, _over: Phaser.GameObjects.GameObject[], _dx: number, dy: number) => {
        const delta = dy > 0 ? -0.08 : 0.08;
        this.setZoom(this.targetZoom + delta);
      }
    );
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    if (!this.daySky || !this.nightSky) return;
    const w = Math.max(gameSize.width, 320);
    this.daySky.setSize(w * 2.4, 620);
    this.nightSky.setSize(w * 2.4, 620);
  }

  private setAvatarPose(pose: 'idle' | 'drag' | 'excited', accessory: SpaceDef['accessory'] | null): void {
    if (this.avatarPose === pose && this.avatarAccessory === accessory) return;
    this.avatarPose = pose;
    this.avatarAccessory = accessory;
    renderAvatarTexture(this, 'player_avatar', this.avatarConfig, pose, accessory);
  }

  private findNearestSpace(x: number, y: number, maxDist: number): SpaceDef | null {
    let best: SpaceDef | null = null;
    let bestD = maxDist;
    for (const s of this.region.spaces) {
      if (this.activeGradeFilter !== 'all' && !s.gradeTiers.includes(this.activeGradeFilter)) {
        continue;
      }
      const d = Phaser.Math.Distance.Between(x, y, s.worldX, s.worldY + 34);
      if (d < bestD) {
        bestD = d;
        best = s;
      }
    }
    return best;
  }

  private checkAvatarHoverSpace(): void {
    const nearest = this.findNearestSpace(this.avatarContainer.x, this.avatarContainer.y, 138);
    const nextId = nearest ? nearest.id : null;
    if (nextId !== this.hoveredSpaceId) {
      this.hoveredSpaceId = nextId;
      if (nearest) {
        this.setAvatarPose('excited', nearest.accessory);
        this.audio.playBeakerClink(1.15);
        this.spawnSparkles(this.avatarContainer.x, this.avatarContainer.y - 46, nearest.accentColor, 6);
      } else {
        this.setAvatarPose('drag', null);
      }
    }
  }

  private landAvatarOnSpace(space: SpaceDef): void {
    this.hoveredSpaceId = space.id;
    this.selectedSpaceId = space.id;
    this.setAvatarPose('excited', space.accessory);
    this.avatarContainer.setDepth(520);

    this.tweens.add({
      targets: this.avatarContainer,
      x: space.worldX + 48,
      y: space.worldY + 76,
      duration: 240,
      ease: 'Back.easeOut',
    });

    this.spawnSparkles(space.worldX, space.worldY - 12, space.accentColor, 10);
    this.audio.playBeakerClink(1.25);
    this.eventsBus.emit('space-selected', space);
  }

  public moveAvatarToSpace(spaceId: number, openCard = true): void {
    const space = getSpaceById(this.regionId, spaceId);
    if (!space) return;
    this.selectedSpaceId = space.id;
    this.setAvatarPose('excited', space.accessory);
    this.cameras.main.pan(space.worldX, Math.min(space.worldY, 620), 480, 'Sine.easeInOut');

    this.tweens.add({
      targets: this.avatarContainer,
      x: space.worldX + 48,
      y: space.worldY + 76,
      duration: 420,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.spawnSparkles(space.worldX, space.worldY - 10, space.accentColor, 10);
        this.audio.playBeakerClink(1.2);
        this.updateActiveDistrictFromCamera();
        if (openCard) {
          this.eventsBus.emit('space-selected', space);
        }
      },
    });
  }

  public jumpToDistrict(districtId: DistrictId): void {
    const d = getDistrictById(this.regionId, districtId);
    this.activeDistrictId = d.id;
    const targetX = d.startX + Math.min(540, (d.endX - d.startX) * 0.45);
    this.cameras.main.pan(targetX, 600, 520, 'Cubic.easeInOut');
    this.tweens.add({
      targets: this.avatarContainer,
      x: targetX,
      y: 668,
      duration: 480,
      ease: 'Sine.easeInOut',
    });
    this.setAvatarPose('idle', null);
    this.selectedSpaceId = null;
    this.eventsBus.emit('district-changed', d.id);
    this.eventsBus.emit('space-dismissed');
  }

  public updateAvatarConfig(config: AvatarConfig): void {
    this.avatarConfig = { ...config };
    renderAvatarTexture(this, 'player_avatar', this.avatarConfig, this.avatarPose, this.avatarAccessory);
    this.spawnSparkles(this.avatarContainer.x, this.avatarContainer.y - 44, '#FFD166', 8);
  }

  public markSpaceVisited(spaceId: number): void {
    this.visitedSet.add(spaceId);
    const node = this.buildings.get(spaceId);
    if (node) {
      node.visitedBadge.setVisible(true);
      node.visitedBadge.setScale(0.1);
      this.tweens.add({
        targets: node.visitedBadge,
        scale: 1,
        duration: 420,
        ease: 'Back.easeOut',
      });
      const isBlackHolesSpace = this.regionId === 'black_holes_space';
      const isOriginEcology = this.regionId === 'origin_ecology';
      const isHumanImmune = this.regionId === 'human_immune';
      const isFintechCsStem = this.regionId === 'fintech_cs_stem';
      const isElaRhetoric = this.regionId === 'ela_rhetoric';
      const isElaSyntax = this.regionId === 'ela_syntax';
      const isElaStorybook = this.regionId === 'ela_storybook';
      const isCivics = this.regionId === 'civics_econ_geo';
      const isUsHistory = this.regionId === 'us_history';
      const isHistory = this.regionId === 'history';
      const isHighSchool = this.regionId === 'math_highschool';
      const isPreAlg = this.regionId === 'math_prealgebra';
      const isMath = this.regionId === 'math_elementary';
      const isBio = this.regionId === 'biology';
      const isEarth = this.regionId === 'earth_space';
      const isPhys = this.regionId === 'physics';
      this.spawnSparkles(
        node.space.worldX,
        node.space.worldY - 30,
        isBlackHolesSpace
          ? '#F59E0B'
          : isOriginEcology
          ? '#10B981'
          : isHumanImmune
          ? '#14B8A6'
          : isFintechCsStem
          ? '#10B981'
          : isElaRhetoric
            ? '#0EA5E9'
            : isElaSyntax
              ? '#7C3AED'
              : isElaStorybook
                ? '#F43F5E'
                : isCivics
                  ? '#0D9488'
                  : isUsHistory
                    ? '#2563EB'
                    : isHistory
                      ? '#D97706'
                      : isHighSchool
                        ? '#EC4899'
                        : isPreAlg
                          ? '#6366F1'
                          : isMath
                            ? '#F59E0B'
                            : isBio
                              ? '#22C55E'
                              : isEarth
                                ? '#0EA5E9'
                                : isPhys
                                  ? '#F59E0B'
                                  : '#10B981',
        16
      );
      this.showFloatingToast(
        node.space.worldX,
        node.space.worldY - 90,
        isBlackHolesSpace
          ? '🌟 Galactic Explorer Stamp Earned!'
          : isOriginEcology
          ? '🌿 Living-Earth Stamp Earned!'
          : isHumanImmune
          ? '🛡️ Bio-Explorer Stamp Earned!'
          : isFintechCsStem
          ? '🚀 Innovation Mastery Stamp!'
          : isElaRhetoric
            ? '🎙️ Rhetoric & Press Stamp!'
            : isElaSyntax
              ? '✒️ Chief Editor Stamp!'
              : isElaStorybook
                ? '📖 Storybook Stamp Earned!'
                : isCivics
                  ? '🌐 Global Steward Stamp!'
                  : isUsHistory
                    ? '🗽 Civic Stamp Earned!'
                    : isHistory
                      ? '📜 Chronicle Stamp Earned!'
                      : isHighSchool
                        ? '∫★ Integral & Star Earned!'
                        : isPreAlg
                          ? '🧭π Compass & Pi Earned!'
                          : isMath
                            ? '⭐ Golden Star Earned!'
                            : isBio
                              ? '🌿🧬 Leaf & DNA Earned!'
                              : isEarth
                                ? '🧭 Compass-Star Earned!'
                                : isPhys
                                  ? '⚙️ Gear Sticker Earned!'
                                  : '★ Sticker Earned!',
        '#FFFFFF',
        isBlackHolesSpace
          ? '#312E81'
          : isOriginEcology
          ? '#047857'
          : isHumanImmune
          ? '#0F766E'
          : isFintechCsStem
          ? '#059669'
          : isElaRhetoric
          ? '#0284C7'
          : isElaSyntax
            ? '#7C3AED'
            : isElaStorybook
              ? '#F43F5E'
              : isCivics
                ? '#0F766E'
                : isUsHistory
                  ? '#1D4ED8'
                  : isHistory
                    ? '#B45309'
                    : isHighSchool
                      ? '#DB2777'
                      : isPreAlg
                        ? '#4F46E5'
                        : isMath
                          ? '#D97706'
                          : isBio
                            ? '#16A34A'
                            : isEarth
                              ? '#0284C7'
                              : isPhys
                                ? '#D97706'
                                : '#10B981'
      );
    }
  }

  public setGradeFilter(tier: GradeTier | 'all'): void {
    this.activeGradeFilter = tier;
    this.buildings.forEach((node) => {
      const matches = tier === 'all' || node.space.gradeTiers.includes(tier);
      node.container.setAlpha(matches ? 1 : 0.28);
    });
  }

  public setZoom(nextZoom: number): void {
    this.targetZoom = Phaser.Math.Clamp(Math.round(nextZoom * 100) / 100, 0.55, 1.35);
    this.cameras.main.zoomTo(this.targetZoom, 180, 'Sine.easeOut');
    this.eventsBus.emit('zoom-changed', this.targetZoom);
  }

  public getZoom(): number {
    return this.targetZoom;
  }

  public getCameraSnapshot(): { x: number; y: number; zoom: number; districtId: DistrictId } {
    return {
      x: Math.round(this.cameras.main.midPoint.x),
      y: Math.round(this.cameras.main.midPoint.y),
      zoom: this.targetZoom,
      districtId: this.activeDistrictId,
    };
  }

  public getPlayerSnapshot(): { x: number; y: number; dragging: boolean } {
    return {
      x: Math.round(this.avatarContainer?.x ?? 0),
      y: Math.round(this.avatarContainer?.y ?? 0),
      dragging: this.avatarDragging,
    };
  }

  private updateActiveDistrictFromCamera(): void {
    const midX = this.cameras.main.midPoint.x;
    const dist = getDistrictAtX(this.regionId, midX);
    if (dist.id !== this.activeDistrictId) {
      this.activeDistrictId = dist.id;
      this.eventsBus.emit('district-changed', dist.id);
    }
  }

  private spawnParticle(
    x: number,
    y: number,
    vx: number,
    vy: number,
    color: number,
    radius: number,
    maxLife: number
  ): void {
    if (this.particles.length > 140) return;
    const gfx = this.add.circle(x, y, radius, color, 0.92).setDepth(620);
    this.particles.push({ gfx, vx, vy, life: 0, maxLife });
  }

  private spawnSparkles(x: number, y: number, hexColor: string, count: number): void {
    const col = Phaser.Display.Color.HexStringToColor(hexColor).color;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const spd = Phaser.Math.Between(45, 115);
      this.spawnParticle(
        x,
        y,
        Math.cos(ang) * spd,
        Math.sin(ang) * spd - 35,
        i % 2 === 0 ? col : 0xffd166,
        Phaser.Math.Between(4, 7),
        0.7
      );
    }
  }

  private spawnFireworkBurst(x: number, y: number): void {
    const palette = [0xf43f5e, 0x34d399, 0xfacc15, 0xc084fc, 0x38bdf8];
    for (let i = 0; i < 18; i++) {
      const ang = (i / 18) * Math.PI * 2;
      const spd = Phaser.Math.Between(65, 150);
      this.spawnParticle(
        x,
        y,
        Math.cos(ang) * spd,
        Math.sin(ang) * spd,
        palette[i % palette.length],
        Phaser.Math.Between(4, 7),
        0.95
      );
    }
  }

  private showFloatingToast(x: number, y: number, msg: string, fg: string, bg: string): void {
    const txt = this.add
      .text(x, y, msg, {
        fontFamily: '"LilitaOne", "VarelaRound", sans-serif',
        fontSize: '16px',
        color: fg,
        backgroundColor: bg,
        padding: { x: 10, y: 5 },
      })
      .setOrigin(0.5)
      .setDepth(700);
    this.tweens.add({
      targets: txt,
      y: y - 48,
      alpha: 0,
      duration: 1150,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  public stepSim(seconds: number): void {
    const steps = Math.max(1, Math.round(seconds * 60));
    const dt = (seconds / steps) * 1000;
    for (let i = 0; i < steps; i++) {
      this.update(this.elapsed * 1000, dt);
    }
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.elapsed += dt;

    // Smooth parallax scrolling & Day-to-Night sky crossfade
    const cam = this.cameras.main;
    this.daySky.tilePositionX = cam.scrollX * 0.15 + this.elapsed * 6;
    this.nightSky.tilePositionX = cam.scrollX * 0.15 + this.elapsed * 4;
    const nightAlpha = Phaser.Math.Clamp((cam.midPoint.x - this.region.nightTransitionX) / 1200, 0, 1);
    this.nightSky.setAlpha(nightAlpha);

    // Gentle cloud drift
    for (const c of this.clouds) {
      c.x += dt * 10;
      if (c.x > this.region.worldWidth + 120) c.x = -120;
    }

    // Gentle boat bobbing
    this.boats.forEach((b, i) => {
      b.y = 985 + Math.sin(this.elapsed * 2.1 + i * 1.3) * 5;
      b.rotation = Math.sin(this.elapsed * 1.6 + i) * 0.04;
    });

    // Swinging Physics World / Stagecraft pendulum toys
    for (const p of this.pendulums) {
      p.phase += dt * 3.1;
      p.amp = Phaser.Math.Linear(p.amp, 0.26, dt * 1.1);
      p.arm.rotation = Math.sin(p.phase) * p.amp;
    }

    // Gentle avatar idle breathing
    if (!this.avatarDragging && this.avatarSprite) {
      this.avatarSprite.y = Math.sin(this.elapsed * 3.4) * 3;
    }

    // Animate visible buildings (ambient exterior details, kinetic props & glowing drop rings)
    const viewLeft = cam.worldView.x - 240;
    const viewRight = cam.worldView.right + 240;

    this.buildings.forEach((node) => {
      const isHovered = this.hoveredSpaceId === node.space.id || this.selectedSpaceId === node.space.id;
      node.dropRing.setAlpha(isHovered ? 0.95 : this.avatarDragging ? 0.55 : 0.2);
      node.dropRing.setScale(isHovered ? 1.08 + Math.sin(this.elapsed * 7) * 0.05 : 1);

      if (node.space.worldX < viewLeft || node.space.worldX > viewRight) return;

      // Subtle living bob for boats/balloons/submarines
      if (node.space.animKind === 'bobbing') {
        node.sprite.y = Math.sin(this.elapsed * 2.4 + node.space.id) * 5;
      }

      // Kinetic animated sub-props
      if (node.kineticNode) {
        if (node.space.animKind === 'nightingale_rose_dial') {
          node.kineticNode.rotation += dt * 0.85;
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 2.4 + node.space.id) * 2;
        } else if (node.space.animKind === 'trench_rail_switch') {
          node.kineticNode.rotation = Math.sin(this.elapsed * 3.0 + node.space.id) * 0.16;
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 2.2 + node.space.id) * 2;
        } else if (node.space.animKind === 'dowding_radar_sweep') {
          node.kineticNode.rotation += dt * 1.9;
          node.kineticNode.setScale(0.95 + Math.sin(this.elapsed * 3.4 + node.space.id) * 0.08);
        } else if (node.space.animKind === 'liberty_gantry_crane') {
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 2.6 + node.space.id) * 3;
          node.kineticNode.setScale(0.96 + Math.sin(this.elapsed * 2.2 + node.space.id) * 0.05);
        } else if (node.space.animKind === 'mulberry_caisson_wave') {
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 2.5 + node.space.id) * 3;
          node.kineticNode.rotation = Math.sin(this.elapsed * 1.8 + node.space.id) * 0.09;
        } else if (node.space.animKind === 'berlin_airlift_corridor') {
          node.kineticNode.x = Math.sin(this.elapsed * 2.6 + node.space.id) * 4.5;
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 3.2 + node.space.id) * 2.5;
        } else if (node.space.animKind === 'saturn_v_gantry') {
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 3.4 + node.space.id) * 3.5;
          node.kineticNode.setScale(0.95 + Math.sin(this.elapsed * 4.0 + node.space.id) * 0.07);
        } else if (node.space.animKind === 'capstone_globe_dome') {
          node.kineticNode.rotation += dt * 1.1;
          node.kineticNode.setScale(0.94 + Math.sin(this.elapsed * 2.8 + node.space.id) * 0.09);
        } else if (node.space.animKind === 'danube_pontoon') {
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 2.4 + node.space.id) * 2.5;
          node.kineticNode.setScale(0.96 + Math.sin(this.elapsed * 3.0 + node.space.id) * 0.06);
        } else if (node.space.animKind === 'starfort_bastion') {
          node.kineticNode.rotation += dt * 0.9;
          node.kineticNode.setScale(0.95 + Math.sin(this.elapsed * 2.8 + node.space.id) * 0.07);
        } else if (node.space.animKind === 'turtle_ship_prow') {
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 2.6 + node.space.id) * 3;
          node.kineticNode.rotation = Math.sin(this.elapsed * 2.0 + node.space.id) * 0.1;
        } else if (node.space.animKind === 'vauban_zigzag') {
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 2.2 + node.space.id) * 2;
          node.kineticNode.setScale(0.95 + Math.sin(this.elapsed * 3.1 + node.space.id) * 0.07);
        } else if (node.space.animKind === 'qing_grain_barge') {
          node.kineticNode.x = Math.sin(this.elapsed * 2.0 + node.space.id) * 4;
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 2.8 + node.space.id) * 2.5;
        } else if (node.space.animKind === 'marine_chronometer') {
          node.kineticNode.rotation = Math.sin(this.elapsed * 4.5 + node.space.id) * 0.16;
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 2.4 + node.space.id) * 2;
        } else if (node.space.animKind === 'minard_ribbon') {
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 2.3 + node.space.id) * 2.5;
          node.kineticNode.setScale(0.94 + Math.sin(this.elapsed * 2.6 + node.space.id) * 0.08);
        } else if (node.space.animKind === 'chappe_semaphore') {
          node.kineticNode.rotation = Math.sin(this.elapsed * 3.4 + node.space.id) * 0.22;
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 2.2 + node.space.id) * 2;
        } else if (node.space.animKind === 'yam_courier_post') {
          node.kineticNode.x = Math.sin(this.elapsed * 3.0 + node.space.id) * 4;
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 6.0 + node.space.id) * 2.5;
        } else if (node.space.animKind === 'angkor_water_baray') {
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 2.2 + node.space.id) * 2.5;
          node.kineticNode.setScale(0.95 + Math.sin(this.elapsed * 3.0 + node.space.id) * 0.08);
        } else if (node.space.animKind === 'hakata_typhoon_swirl') {
          node.kineticNode.rotation += dt * 2.2;
          node.kineticNode.setScale(0.94 + Math.sin(this.elapsed * 3.2 + node.space.id) * 0.09);
        } else if (node.space.animKind === 'hussite_wagon_fort') {
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 2.6 + node.space.id) * 2;
          node.kineticNode.rotation = Math.sin(this.elapsed * 2.0 + node.space.id) * 0.08;
        } else if (node.space.animKind === 'ming_treasure_sail') {
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 2.2 + node.space.id) * 3;
          node.kineticNode.rotation = Math.sin(this.elapsed * 1.6 + node.space.id) * 0.1;
        } else if (node.space.animKind === 'swahili_dhow_sail') {
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 2.5 + node.space.id) * 3;
          node.kineticNode.rotation = Math.sin(this.elapsed * 1.9 + node.space.id) * 0.12;
        } else if (node.space.animKind === 'inca_chinampa_terrace') {
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 2.1 + node.space.id) * 2.5;
          node.kineticNode.setScale(0.95 + Math.sin(this.elapsed * 2.8 + node.space.id) * 0.07);
        } else if (node.space.animKind === 'venetian_galley_hull') {
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 2.4 + node.space.id) * 3;
          node.kineticNode.rotation = Math.sin(this.elapsed * 1.8 + node.space.id) * 0.1;
        } else if (node.space.animKind === 'bronze_trade_galley') {
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 2.4 + node.space.id) * 3;
          node.kineticNode.rotation = Math.sin(this.elapsed * 1.8 + node.space.id) * 0.1;
        } else if (node.space.animKind === 'unit_block_parade') {
          node.kineticNode.x = Math.sin(this.elapsed * 2.2 + node.space.id) * 4;
          node.kineticNode.y = -68 + Math.abs(Math.sin(this.elapsed * 4.4 + node.space.id)) * -2;
        } else if (node.space.animKind === 'corvus_trireme') {
          node.kineticNode.rotation = Math.sin(this.elapsed * 2.0 + node.space.id) * 0.12;
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 2.6 + node.space.id) * 2.5;
        } else if (node.space.animKind === 'aqueduct_arches') {
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 2.0 + node.space.id) * 2;
          node.kineticNode.setScale(0.96 + Math.sin(this.elapsed * 3.0 + node.space.id) * 0.06);
        } else if (node.space.animKind === 'camel_caravan_wind') {
          node.kineticNode.rotation = Math.sin(this.elapsed * 2.8 + node.space.id) * 0.18;
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 2.2 + node.space.id) * 2.5;
        } else if (node.space.animKind === 'bosphorus_beacon') {
          node.kineticNode.setScale(0.92 + Math.sin(this.elapsed * 3.4 + node.space.id) * 0.12);
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 2.4 + node.space.id) * 2.5;
        } else if (node.space.animKind === 'viking_longship_prow') {
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 2.6 + node.space.id) * 3;
          node.kineticNode.rotation = Math.sin(this.elapsed * 2.0 + node.space.id) * 0.11;
        } else if (node.space.animKind === 'hanseatic_cog_sail') {
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 2.3 + node.space.id) * 3;
          node.kineticNode.rotation = Math.sin(this.elapsed * 1.7 + node.space.id) * 0.09;
        } else if (node.space.animKind === 'pulsar_lighthouse') {
          node.kineticNode.rotation += dt * 2.4;
          node.kineticNode.setScale(0.94 + Math.sin(this.elapsed * 4.2 + node.space.id) * 0.1);
        } else if (node.space.animKind === 'm87_accretion_ring') {
          node.kineticNode.rotation += dt * 0.9;
          node.kineticNode.setScale(0.93 + Math.sin(this.elapsed * 2.6 + node.space.id) * 0.11);
        } else if (node.space.animKind === 'laniakea_filament') {
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 2.2 + node.space.id) * 3;
          node.kineticNode.rotation = Math.sin(this.elapsed * 1.4 + node.space.id) * 0.16;
        } else if (node.space.animKind === 'double_slit_wave') {
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 3.0 + node.space.id) * 3;
          node.kineticNode.setScale(0.95 + Math.sin(this.elapsed * 3.8 + node.space.id) * 0.08);
        } else if (node.space.animKind === 'icecube_cherenkov') {
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 2.5 + node.space.id) * 3;
          node.kineticNode.setScale(0.92 + Math.sin(this.elapsed * 3.4 + node.space.id) * 0.12);
        } else if (node.space.animKind === 'kilonova_ripple') {
          node.kineticNode.rotation += dt * 1.8;
          node.kineticNode.setScale(0.92 + Math.sin(this.elapsed * 3.2 + node.space.id) * 0.12);
        } else if (node.space.animKind === 'cosmic_horizon_dial') {
          node.kineticNode.rotation += dt * 0.65;
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 2.4 + node.space.id) * 3;
        } else if (node.space.animKind === 'cosmic_scale_spiral') {
          node.kineticNode.rotation += dt * 1.1;
          node.kineticNode.setScale(0.93 + Math.sin(this.elapsed * 2.8 + node.space.id) * 0.11);
        } else if (node.space.animKind === 'transit_dip') {
          node.kineticNode.rotation += dt * 1.05;
          node.kineticNode.setScale(0.94 + Math.sin(this.elapsed * 3.0 + node.space.id) * 0.1);
        } else if (node.space.animKind === 'super_ring') {
          node.kineticNode.rotation = Math.sin(this.elapsed * 1.6 + node.space.id) * 0.22;
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 2.2 + node.space.id) * 3;
        } else if (node.space.animKind === 'starshade_flower') {
          node.kineticNode.rotation += dt * 0.7;
          node.kineticNode.setScale(0.92 + Math.sin(this.elapsed * 2.4 + node.space.id) * 0.12);
        } else if (node.space.animKind === 'seti_waterfall') {
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 3.2 + node.space.id) * 3;
          node.kineticNode.setScale(0.95 + Math.sin(this.elapsed * 4.0 + node.space.id) * 0.08);
        } else if (node.space.animKind === 'spectral_barcode') {
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 2.8 + node.space.id) * 3;
          node.kineticNode.rotation = Math.sin(this.elapsed * 1.8 + node.space.id) * 0.12;
        } else if (node.space.animKind === 'crimson_flora') {
          node.kineticNode.scaleY = 0.92 + Math.sin(this.elapsed * 2.8 + node.space.id) * 0.14;
          node.kineticNode.rotation = Math.sin(this.elapsed * 1.5 + node.space.id) * 0.1;
        } else if (node.space.animKind === 'einstein_ring') {
          node.kineticNode.rotation += dt * 1.2;
          node.kineticNode.setScale(0.92 + Math.sin(this.elapsed * 3.2 + node.space.id) * 0.12);
        } else if (node.space.animKind === 'nebula_pillar') {
          node.kineticNode.y = -70 + Math.sin(this.elapsed * 2.4 + node.space.id) * 3.5;
          node.kineticNode.setScale(0.94 + Math.sin(this.elapsed * 3.0 + node.space.id) * 0.1);
        } else if (node.space.animKind === 'jovian_storm') {
          node.kineticNode.rotation += dt * 1.1;
          node.kineticNode.setScale(0.94 + Math.sin(this.elapsed * 2.6 + node.space.id) * 0.1);
        } else if (node.space.animKind === 'saturn_hexagon') {
          node.kineticNode.rotation = Math.sin(this.elapsed * 1.8 + node.space.id) * 0.22;
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 2.2 + node.space.id) * 3;
        } else if (node.space.animKind === 'ice_giant_tilt') {
          node.kineticNode.rotation += dt * 0.8;
        } else if (node.space.animKind === 'voyager_dish') {
          const pulse = 0.92 + Math.sin(this.elapsed * 3.0 + node.space.id) * 0.12;
          node.kineticNode.setScale(pulse);
          node.kineticNode.rotation += dt * 0.65;
        } else if (node.space.animKind === 'cryo_geyser') {
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 4.0 + node.space.id) * 4;
        } else if (node.space.animKind === 'aurora_curtain') {
          node.kineticNode.scaleY = 0.88 + Math.sin(this.elapsed * 3.2 + node.space.id) * 0.2;
          node.kineticNode.rotation = Math.sin(this.elapsed * 1.6 + node.space.id) * 0.12;
        } else if (node.space.animKind === 'horseshoe_orbit') {
          node.kineticNode.rotation += dt * 1.5;
        } else if (node.space.animKind === 'grand_tour_fleet') {
          const pulse = 0.92 + Math.sin(this.elapsed * 3.8 + node.space.id) * 0.12;
          node.kineticNode.setScale(pulse);
          node.kineticNode.y = -70 + Math.sin(this.elapsed * 2.4 + node.space.id) * 3;
        } else if (node.space.animKind === 'solar_corona') {
          const pulse = 0.9 + Math.sin(this.elapsed * 3.4 + node.space.id) * 0.16;
          node.kineticNode.setScale(pulse);
          node.kineticNode.rotation += dt * 0.9;
        } else if (node.space.animKind === 'lunar_orbit') {
          node.kineticNode.rotation += dt * 1.45;
        } else if (node.space.animKind === 'mars_rotor') {
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 4.2 + node.space.id) * 4;
          node.kineticNode.rotation = Math.sin(this.elapsed * 6.0 + node.space.id) * 0.08;
        } else if (node.space.animKind === 'comet_plume') {
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 2.4 + node.space.id) * 4;
          node.kineticNode.rotation = Math.sin(this.elapsed * 1.9 + node.space.id) * 0.14;
        } else if (node.space.animKind === 'dsn_dish') {
          node.kineticNode.rotation = Math.sin(this.elapsed * 1.8 + node.space.id) * 0.28;
        } else if (node.space.animKind === 'defense_radar') {
          node.kineticNode.rotation += dt * 1.65;
        } else if (node.space.animKind === 'jwst_hex') {
          const shimmer = 0.92 + Math.sin(this.elapsed * 2.8 + node.space.id) * 0.12;
          node.kineticNode.setScale(shimmer);
          node.kineticNode.rotation += dt * 0.45;
        } else if (node.space.animKind === 'laser_beam') {
          const pulse = 0.92 + Math.sin(this.elapsed * 4.2 + node.space.id) * 0.14;
          node.kineticNode.setScale(pulse);
          node.kineticNode.y = -70 + Math.sin(this.elapsed * 2.2 + node.space.id) * 3;
        } else if (node.space.animKind === 'supply_seesaw') {
          node.kineticNode.rotation = Math.sin(this.elapsed * 2.4 + node.space.id) * 0.25;
        } else if (node.space.animKind === 'pitch_spotlight') {
          node.kineticNode.rotation = Math.sin(this.elapsed * 1.9 + node.space.id) * 0.3;
        } else if (node.space.animKind === 'astrolabe_orbit') {
          node.kineticNode.rotation += dt * 1.35;
        } else if (node.space.animKind === 'xray_helix') {
          const pulse = 0.9 + Math.sin(this.elapsed * 3.2 + node.space.id) * 0.14;
          node.kineticNode.setScale(pulse);
        } else if (node.space.animKind === 'puppet_lantern') {
          node.kineticNode.rotation = Math.sin(this.elapsed * 2.8 + node.space.id) * 0.16;
          node.kineticNode.y = -68 + Math.cos(this.elapsed * 2.2 + node.space.id) * 3;
        } else if (node.space.animKind === 'monsoon_dhow') {
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 2.4 + node.space.id) * 4;
          node.kineticNode.rotation = Math.sin(this.elapsed * 1.8 + node.space.id) * 0.12;
        } else if (node.space.animKind === 'press_stamp') {
          node.kineticNode.y = -68 + Math.abs(Math.sin(this.elapsed * 2.6 + node.space.id)) * -5;
        } else if (node.space.animKind === 'jazz_marquee') {
          const pulse = 0.92 + Math.sin(this.elapsed * 3.8 + node.space.id) * 0.14;
          node.kineticNode.setScale(pulse);
          node.kineticNode.y = -70 + Math.sin(this.elapsed * 2.2 + node.space.id) * 3;
        } else if (node.space.animKind === 'pavlov_ring') {
          node.kineticNode.rotation = Math.sin(this.elapsed * 4.5 + node.space.id) * 0.24;
        } else if (node.space.animKind === 'gestalt_flip') {
          node.kineticNode.scaleX = 0.72 + Math.abs(Math.sin(this.elapsed * 2.2 + node.space.id)) * 0.36;
        } else if (node.space.animKind === 'network_bridge') {
          const pulse = 0.9 + Math.sin(this.elapsed * 3.4 + node.space.id) * 0.14;
          node.kineticNode.setScale(pulse);
        } else if (node.space.animKind === 'agora_plank') {
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 2.6 + node.space.id) * 4;
          node.kineticNode.rotation = Math.sin(this.elapsed * 1.9 + node.space.id) * 0.12;
        } else if (node.space.animKind === 'stoic_dial') {
          node.kineticNode.rotation += dt * 1.35;
        } else if (node.space.animKind === 'syntax_mobile') {
          node.kineticNode.rotation = Math.sin(this.elapsed * 2.2 + node.space.id) * 0.2;
          node.kineticNode.y = -68 + Math.cos(this.elapsed * 2.0 + node.space.id) * 3;
        } else if (node.space.animKind === 'news_lens') {
          node.kineticNode.x = Math.sin(this.elapsed * 2.4 + node.space.id) * 10;
          node.kineticNode.y = -68 + Math.cos(this.elapsed * 2.4 + node.space.id) * 3;
        } else if (node.space.animKind === 'sleep_wave') {
          const pulse = 0.9 + Math.sin(this.elapsed * 3.0 + node.space.id) * 0.14;
          node.kineticNode.setScale(pulse);
          node.kineticNode.y = -70 + Math.sin(this.elapsed * 2.2 + node.space.id) * 4;
        } else if (node.space.animKind === 'axon_wave') {
          const pulse = 0.92 + Math.sin(this.elapsed * 4.2 + node.space.id) * 0.14;
          node.kineticNode.setScale(pulse);
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 3.0 + node.space.id) * 3;
        } else if (node.space.animKind === 'heart_valve') {
          const beat = 0.92 + Math.abs(Math.sin(this.elapsed * 3.4 + node.space.id)) * 0.22;
          node.kineticNode.setScale(beat);
        } else if (node.space.animKind === 'orrery_spin') {
          node.kineticNode.rotation += dt * 1.45;
        } else if (node.space.animKind === 'strata_crystal') {
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 2.5 + node.space.id) * 5;
        } else if (node.space.animKind === 'sonar_ripple') {
          const rip = 0.85 + Math.sin(this.elapsed * 3.6 + node.space.id) * 0.22;
          node.kineticNode.setScale(rip);
          node.kineticNode.alpha = 0.72 + Math.sin(this.elapsed * 3.6 + node.space.id) * 0.28;
        } else if (node.space.animKind === 'falsify_stamp') {
          node.kineticNode.y = -68 + Math.abs(Math.sin(this.elapsed * 2.4 + node.space.id)) * -5;
        } else if (node.space.animKind === 'bayes_balance') {
          node.kineticNode.rotation = Math.sin(this.elapsed * 2.1 + node.space.id) * 0.26;
        } else if (node.space.animKind === 'lunar_beacon') {
          node.kineticNode.y = -74 + Math.sin(this.elapsed * 2.6 + node.space.id) * 5;
          node.kineticNode.rotation = Math.sin(this.elapsed * 1.6 + node.space.id) * 0.18;
        } else if (node.space.animKind === 'babbage_gears') {
          node.kineticNode.rotation += dt * 1.85;
        } else if (node.space.animKind === 'packet_zoom') {
          const t = this.elapsed * 2.4 + node.space.id;
          node.kineticNode.x = Math.sin(t) * 34;
          node.kineticNode.y = -66 + Math.cos(t * 2) * 4;
        } else if (node.space.animKind === 'neural_web') {
          const pulse = 0.9 + Math.sin(this.elapsed * 3.2 + node.space.id) * 0.16;
          node.kineticNode.setScale(pulse);
          node.kineticNode.alpha = 0.78 + Math.sin(this.elapsed * 3.2 + node.space.id) * 0.22;
        } else if (node.space.animKind === 'bernoulli_wing') {
          node.kineticNode.y = -66 + Math.sin(this.elapsed * 2.6 + node.space.id) * 4;
          node.kineticNode.rotation = Math.sin(this.elapsed * 1.8 + node.space.id) * 0.12;
        } else if (node.space.animKind === 'wafer_uv') {
          node.kineticNode.rotation += dt * 1.6;
          const pulse = 0.92 + Math.sin(this.elapsed * 3.6 + node.space.id) * 0.12;
          node.kineticNode.setScale(pulse);
        } else if (node.space.animKind === 'robot_arm') {
          node.kineticNode.rotation = Math.sin(this.elapsed * 2.4 + node.space.id) * 0.42;
        } else if (node.space.animKind === 'betz_turbine') {
          node.kineticNode.rotation += dt * 2.8;
        } else if (node.space.animKind === 'quadcopter_hover') {
          node.kineticNode.y = -70 + Math.sin(this.elapsed * 3.2 + node.space.id) * 6;
          node.kineticNode.x = Math.sin(this.elapsed * 1.5 + node.space.id) * 14;
        } else if (node.space.animKind === 'solar_turbine') {
          node.kineticNode.rotation += dt * 2.6;
        } else if (node.space.animKind === 'tokamak_ring') {
          const pulse = 0.92 + Math.sin(this.elapsed * 3.8 + node.space.id) * 0.14;
          node.kineticNode.setScale(pulse);
          node.kineticNode.alpha = 0.78 + Math.sin(this.elapsed * 3.8 + node.space.id) * 0.22;
        } else if (node.space.animKind === 'qubit_chandelier') {
          node.kineticNode.y = -66 + Math.sin(this.elapsed * 2.4 + node.space.id) * 4;
          node.kineticNode.scaleX = 0.85 + Math.abs(Math.cos(this.elapsed * 2.2 + node.space.id)) * 0.25;
        } else if (node.space.animKind === 'aeroponic_glow') {
          const pulse = 0.88 + Math.sin(this.elapsed * 3.2 + node.space.id) * 0.2;
          node.kineticNode.setScale(pulse);
          node.kineticNode.alpha = 0.72 + Math.sin(this.elapsed * 3.2 + node.space.id) * 0.28;
        } else if (node.space.animKind === 'biosensor_ring') {
          const pulse = 0.85 + Math.sin(this.elapsed * 3.4 + node.space.id) * 0.22;
          node.kineticNode.setScale(pulse);
          node.kineticNode.alpha = 0.68 + Math.sin(this.elapsed * 3.4 + node.space.id) * 0.32;
        } else if (node.space.animKind === 'maglev_pod') {
          const t = this.elapsed * 2.2 + node.space.id;
          node.kineticNode.x = Math.sin(t) * 34;
          node.kineticNode.y = -64 + Math.sin(t * 2) * 3;
          node.kineticNode.scaleX = Math.cos(t) >= 0 ? 1 : -1;
        } else if (node.space.animKind === 'origami_mirror') {
          node.kineticNode.scaleX = 0.72 + Math.abs(Math.sin(this.elapsed * 2.0 + node.space.id)) * 0.44;
        } else if (node.space.animKind === 'lily_pulse') {
          const pulse = 0.86 + Math.sin(this.elapsed * 2.8 + node.space.id) * 0.24;
          node.kineticNode.setScale(pulse);
        } else if (node.space.animKind === 'accretion_swirl') {
          node.kineticNode.rotation += dt * 1.9;
          const pulse = 0.92 + Math.sin(this.elapsed * 3.0 + node.space.id) * 0.1;
          node.kineticNode.setScale(pulse);
        } else if (node.space.animKind === 'vacuum_bubble') {
          const pulse = 0.86 + Math.sin(this.elapsed * 2.6 + node.space.id) * 0.2;
          node.kineticNode.setScale(pulse);
          node.kineticNode.y = -60 + Math.sin(this.elapsed * 2.1 + node.space.id) * 5;
        } else if (node.space.animKind === 'dyson_hex') {
          node.kineticNode.rotation += dt * 1.4;
        } else if (node.space.animKind === 'habitat_spin') {
          node.kineticNode.rotation += dt * 2.2;
        } else if (node.space.animKind === 'wormhole_ring') {
          node.kineticNode.rotation -= dt * 1.75;
          const pulse = 0.9 + Math.sin(this.elapsed * 3.2 + node.space.id) * 0.15;
          node.kineticNode.setScale(pulse);
        } else if (node.space.animKind === 'diamond_rain') {
          const fall = (this.elapsed * 0.95 + node.space.id * 0.29) % 1;
          node.kineticNode.y = -64 + fall * 18;
          node.kineticNode.alpha = 1 - fall * 0.5;
        } else if (node.space.animKind === 'dart_probe') {
          const t = this.elapsed * 2.4 + node.space.id;
          node.kineticNode.x = Math.sin(t) * 28;
          node.kineticNode.y = -66 + Math.cos(t * 2) * 5;
          node.kineticNode.scaleX = Math.cos(t) >= 0 ? 1 : -1;
        } else if (node.space.animKind === 'ligo_beam') {
          const pulse = 0.88 + Math.sin(this.elapsed * 4.2 + node.space.id) * 0.18;
          node.kineticNode.setScale(pulse);
          node.kineticNode.alpha = 0.72 + Math.sin(this.elapsed * 4.2 + node.space.id) * 0.28;
        } else if (node.space.animKind === 'ant_trail') {
          const t = this.elapsed * 2.0 + node.space.id;
          node.kineticNode.x = Math.sin(t) * 34;
          node.kineticNode.scaleX = Math.cos(t) >= 0 ? 1 : -1;
        } else if (node.space.animKind === 'vent_bubbles') {
          const rise = (this.elapsed * 0.9 + node.space.id * 0.37) % 1;
          node.kineticNode.y = -48 - rise * 18;
          node.kineticNode.alpha = 1 - rise * 0.55;
        } else if (node.space.animKind === 'mycelium_pulse') {
          const pulse = 0.88 + Math.sin(this.elapsed * 3.4 + node.space.id) * 0.22;
          node.kineticNode.setScale(pulse);
          node.kineticNode.alpha = 0.72 + Math.sin(this.elapsed * 3.4 + node.space.id) * 0.28;
        } else if (node.space.animKind === 'bee_waggle') {
          const t = this.elapsed * 3.2 + node.space.id;
          node.kineticNode.x = Math.sin(t) * 28;
          node.kineticNode.y = -66 + Math.sin(t * 2) * 9;
          node.kineticNode.scaleX = Math.cos(t) >= 0 ? 1 : -1;
        } else if (node.space.animKind === 'neural_prism') {
          node.kineticNode.rotation += dt * 1.8;
          const pulse = 0.9 + Math.sin(this.elapsed * 3.0 + node.space.id) * 0.16;
          node.kineticNode.setScale(pulse);
        } else if (node.space.animKind === 'trust_orbit') {
          node.kineticNode.rotation += dt * 1.35;
        } else if (node.space.animKind === 'coriolis_spin') {
          node.kineticNode.rotation += dt * 2.8;
        } else if (node.space.animKind === 'aurora_ribbon') {
          node.kineticNode.scaleY = 0.84 + Math.sin(this.elapsed * 2.8 + node.space.id) * 0.26;
          node.kineticNode.alpha = 0.75 + Math.sin(this.elapsed * 2.2 + node.space.id) * 0.25;
        } else if (node.space.animKind === 'cytokine_flare') {
          const pulse = 0.88 + Math.sin(this.elapsed * 3.8 + node.space.id) * 0.22;
          node.kineticNode.setScale(pulse);
          node.kineticNode.alpha = 0.72 + Math.sin(this.elapsed * 3.8 + node.space.id) * 0.28;
        } else if (node.space.animKind === 'phage_hover') {
          node.kineticNode.y = -58 + Math.sin(this.elapsed * 2.6 + node.space.id) * 6;
          node.kineticNode.rotation = Math.sin(this.elapsed * 1.8 + node.space.id) * 0.14;
        } else if (node.space.animKind === 'microbe_bob') {
          const hop = Math.abs(Math.sin(this.elapsed * 3.2 + node.space.id));
          node.kineticNode.y = -52 - hop * 8;
          node.kineticNode.setScale(1 + hop * 0.08, 1 - hop * 0.06);
        } else if (node.space.animKind === 'crispr_helix') {
          node.kineticNode.rotation += dt * 2.1;
          node.kineticNode.scaleX = 0.72 + Math.abs(Math.cos(this.elapsed * 2.8 + node.space.id)) * 0.36;
        } else if (node.space.animKind === 'synapse_spark') {
          const t = this.elapsed * 2.4 + node.space.id;
          node.kineticNode.x = Math.sin(t) * 34;
          node.kineticNode.y = -64 + Math.cos(t * 2) * 8;
        } else if (node.space.animKind === 'circadian_dial') {
          node.kineticNode.rotation += dt * 1.1;
        } else if (node.space.animKind === 'valve_pulse') {
          const beat = Math.pow(Math.max(0, Math.sin(this.elapsed * 4.4 + node.space.id)), 4);
          node.kineticNode.setScale(1 + beat * 0.34);
        } else if (node.space.animKind === 'dna_repair_bot') {
          const t = this.elapsed * 2.2 + node.space.id;
          node.kineticNode.x = Math.sin(t) * 32;
          node.kineticNode.y = -64 + Math.sin(t * 2) * 6;
        } else if (node.space.animKind === 'vault_ticker') {
          const pulse = 0.92 + Math.sin(this.elapsed * 3.4 + node.space.id) * 0.12;
          node.kineticNode.setScale(pulse);
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 2.2 + node.space.id) * 3;
        } else if (node.space.animKind === 'pcb_pulse') {
          const pulse = 0.88 + Math.sin(this.elapsed * 4.4 + node.space.id) * 0.2;
          node.kineticNode.setScale(pulse);
          node.kineticNode.alpha = 0.72 + Math.sin(this.elapsed * 4.4 + node.space.id) * 0.28;
        } else if (node.space.animKind === 'bell_glow') {
          const glow = 0.9 + Math.sin(this.elapsed * 2.8 + node.space.id) * 0.16;
          node.kineticNode.setScale(glow);
          node.kineticNode.alpha = 0.75 + Math.sin(this.elapsed * 2.8 + node.space.id) * 0.25;
        } else if (node.space.animKind === 'matrix_grid') {
          node.kineticNode.rotation += dt * 1.25;
          const shear = 0.9 + Math.sin(this.elapsed * 2.6 + node.space.id) * 0.18;
          node.kineticNode.setScale(shear, 1.8 - shear);
        } else if (node.space.animKind === 'drone_sync') {
          const t = this.elapsed * 2.1 + node.space.id;
          node.kineticNode.x = Math.sin(t) * 38;
          node.kineticNode.y = -68 + Math.sin(t * 2) * 12;
        } else if (node.space.animKind === 'wind_rotor') {
          node.kineticNode.rotation += dt * 2.6;
        } else if (node.space.animKind === 'orbit_scan') {
          node.kineticNode.rotation += dt * 2.2;
        } else if (node.space.animKind === 'capstone_holo') {
          const beacon = 0.9 + Math.sin(this.elapsed * 3.8 + node.space.id) * 0.22;
          node.kineticNode.setScale(beacon);
          node.kineticNode.rotation += dt * 1.4;
        } else if (node.space.animKind === 'triangle_dial') {
          node.kineticNode.rotation += dt * 1.1;
          const pulse = 0.92 + Math.sin(this.elapsed * 2.8 + node.space.id) * 0.14;
          node.kineticNode.setScale(pulse);
        } else if (node.space.animKind === 'globe_lantern') {
          node.kineticNode.y = -54 + Math.sin(this.elapsed * 2.4 + node.space.id) * 4;
          const glow = 0.9 + Math.sin(this.elapsed * 4.0 + node.space.id) * 0.16;
          node.kineticNode.setScale(glow);
        } else if (node.space.animKind === 'exam_pulse') {
          const pulse = 0.85 + Math.sin(this.elapsed * 4.2 + node.space.id) * 0.24;
          node.kineticNode.setScale(pulse);
          node.kineticNode.alpha = 0.68 + Math.sin(this.elapsed * 4.2 + node.space.id) * 0.32;
        } else if (node.space.animKind === 'hyphen_snap') {
          const snap = 0.88 + Math.abs(Math.sin(this.elapsed * 3.4 + node.space.id)) * 0.28;
          node.kineticNode.scaleX = snap;
        } else if (node.space.animKind === 'socratic_lamp') {
          const glow = 0.9 + Math.sin(this.elapsed * 3.0 + node.space.id) * 0.18;
          node.kineticNode.setScale(glow);
          node.kineticNode.alpha = 0.75 + Math.sin(this.elapsed * 3.0 + node.space.id) * 0.25;
        } else if (node.space.animKind === 'stage_3d_beam') {
          node.kineticNode.rotation = Math.sin(this.elapsed * 2.0 + node.space.id) * 0.48;
        } else if (node.space.animKind === 'news_ticker') {
          const blink = Math.sin(this.elapsed * 5.0 + node.space.id) > 0 ? 1 : 0.55;
          node.kineticNode.alpha = blink;
          node.kineticNode.x = Math.sin(this.elapsed * 2.2 + node.space.id) * 10;
        } else if (node.space.animKind === 'dossier_beacon') {
          const beacon = 0.88 + Math.sin(this.elapsed * 3.6 + node.space.id) * 0.22;
          node.kineticNode.setScale(beacon);
          node.kineticNode.alpha = 0.72 + Math.sin(this.elapsed * 3.6 + node.space.id) * 0.28;
        } else if (node.space.animKind === 'etymology_glow') {
          const pulse = 0.88 + Math.sin(this.elapsed * 3.2 + node.space.id) * 0.18;
          node.kineticNode.setScale(pulse);
          node.kineticNode.y = -68 + Math.sin(this.elapsed * 2.2 + node.space.id) * 4;
        } else if (node.space.animKind === 'monorail_glide') {
          const t = this.elapsed * 1.8 + node.space.id;
          node.kineticNode.x = Math.sin(t) * 48;
          node.kineticNode.scaleX = Math.cos(t) >= 0 ? 1 : -1;
        } else if (node.space.animKind === 'stage_spotlight') {
          node.kineticNode.rotation = Math.sin(this.elapsed * 1.9 + node.space.id) * 0.42;
        } else if (node.space.animKind === 'neon_stamp') {
          const pulse = 0.9 + Math.abs(Math.sin(this.elapsed * 4.2 + node.space.id)) * 0.2;
          node.kineticNode.setScale(pulse);
          node.kineticNode.alpha = 0.72 + Math.sin(this.elapsed * 5.0 + node.space.id) * 0.28;
        } else if (node.space.animKind === 'essay_elevator') {
          node.kineticNode.y = -12 + Math.sin(this.elapsed * 2.1 + node.space.id) * 32;
        } else if (node.space.animKind === 'rhetoric_prism') {
          node.kineticNode.alpha = 0.7 + Math.sin(this.elapsed * 3.4 + node.space.id) * 0.3;
          node.kineticNode.rotation = Math.sin(this.elapsed * 1.6 + node.space.id) * 0.15;
        } else if (node.space.animKind === 'constellation_orbit') {
          node.kineticNode.rotation += dt * 1.3;
        } else if (node.space.animKind === 'press_roller') {
          node.kineticNode.rotation += dt * 2.8;
        } else if (node.space.animKind === 'sound_wave') {
          const pulse = 0.85 + Math.sin(this.elapsed * 3.8 + node.space.id) * 0.25;
          node.kineticNode.setScale(pulse);
          node.kineticNode.alpha = 0.65 + Math.sin(this.elapsed * 3.8 + node.space.id) * 0.35;
        } else if (node.space.animKind === 'magic_lantern') {
          node.kineticNode.y = -52 + Math.sin(this.elapsed * 2.5 + node.space.id) * 4;
          const glow = 0.9 + Math.sin(this.elapsed * 4.2 + node.space.id) * 0.16;
          node.kineticNode.setScale(glow);
        } else if (node.space.animKind === 'verb_gears') {
          node.kineticNode.rotation += dt * 1.9;
        } else if (node.space.animKind === 'puppet_curtain') {
          node.kineticNode.alpha = 0.68 + Math.sin(this.elapsed * 5.2 + node.space.id) * 0.32;
        } else if (node.space.animKind === 'floating_books') {
          node.kineticNode.y = -58 + Math.sin(this.elapsed * 2.3 + node.space.id) * 7;
          node.kineticNode.rotation = Math.sin(this.elapsed * 1.6 + node.space.id) * 0.14;
        } else if (node.space.animKind === 'comic_pop') {
          const pop = 0.9 + Math.abs(Math.sin(this.elapsed * 3.6 + node.space.id)) * 0.24;
          node.kineticNode.setScale(pop);
          node.kineticNode.rotation = Math.sin(this.elapsed * 2.8 + node.space.id) * 0.16;
        } else if (node.space.animKind === 'on_air_light') {
          const blink = Math.sin(this.elapsed * 4.6 + node.space.id) > 0 ? 1 : 0.42;
          node.kineticNode.alpha = blink;
        } else if (node.space.animKind === 'bloom_garden') {
          node.kineticNode.rotation = Math.sin(this.elapsed * 2.2 + node.space.id) * 0.18;
          const bloom = 0.94 + Math.sin(this.elapsed * 2.8 + node.space.id) * 0.1;
          node.kineticNode.setScale(bloom);
        } else if (node.space.animKind === 'justice_scales') {
          node.kineticNode.rotation = Math.sin(this.elapsed * 2.1 + node.space.id) * 0.22;
        } else if (node.space.animKind === 'world_clock') {
          node.kineticNode.rotation += dt * 1.4;
        } else if (node.space.animKind === 'coin_loop') {
          const ang = this.elapsed * 2.4 + node.space.id;
          node.kineticNode.x = Math.cos(ang) * 52;
          node.kineticNode.y = -52 + Math.sin(ang) * 14;
        } else if (node.space.animKind === 'light_rail') {
          const t = this.elapsed * 1.7 + node.space.id;
          node.kineticNode.x = Math.sin(t) * 46;
          node.kineticNode.scaleX = Math.cos(t) >= 0 ? 1 : -1;
        } else if (node.space.animKind === 'mars_rover') {
          const t = this.elapsed * 1.3 + node.space.id;
          node.kineticNode.x = Math.sin(t) * 38;
          node.kineticNode.y = 48 + Math.abs(Math.sin(t * 4)) * -2;
          node.kineticNode.scaleX = Math.cos(t) >= 0 ? 1 : -1;
        } else if (node.space.animKind === 'solar_pavilion') {
          const pulse = 0.92 + Math.sin(this.elapsed * 3.2 + node.space.id) * 0.18;
          node.kineticNode.setScale(pulse);
          node.kineticNode.alpha = 0.78 + Math.sin(this.elapsed * 2.6 + node.space.id) * 0.22;
        } else if (node.space.animKind === 'liberty_bell') {
          node.kineticNode.rotation = Math.sin(this.elapsed * 3.0 + node.space.id) * 0.28;
        } else if (node.space.animKind === 'waterwheel' || node.space.animKind === 'khadi_loom') {
          node.kineticNode.rotation += dt * (node.space.animKind === 'khadi_loom' ? 2.6 : 1.7);
        } else if (node.space.animKind === 'telegraph_pulse') {
          const u = (this.elapsed * 0.9 + node.space.id * 0.25) % 1;
          node.kineticNode.x = -56 + u * 112;
          node.kineticNode.y = -54 + Math.sin(u * Math.PI) * 14;
          node.kineticNode.alpha = 0.65 + Math.sin(this.elapsed * 8) * 0.35;
        } else if (node.space.animKind === 'saturn_rocket') {
          const flicker = 0.8 + Math.sin(this.elapsed * 14 + node.space.id) * 0.35;
          node.kineticNode.setScale(flicker);
        } else if (node.space.animKind === 'vigil_candle') {
          const glow = 0.88 + Math.sin(this.elapsed * 6.5 + node.space.id) * 0.22;
          node.kineticNode.setScale(glow);
          node.kineticNode.alpha = 0.72 + Math.sin(this.elapsed * 5 + node.space.id) * 0.25;
        } else if (node.space.animKind === 'nilometer_wave') {
          const lvl = 0.6 + (Math.sin(this.elapsed * 1.9 + node.space.id) * 0.5 + 0.5) * 1.1;
          node.kineticNode.scaleY = lvl;
        } else if (node.space.animKind === 'trireme_sail') {
          node.kineticNode.rotation = Math.sin(this.elapsed * 2.1 + node.space.id) * 0.14;
          node.kineticNode.y = -44 + Math.sin(this.elapsed * 2.6 + node.space.id) * 4;
        } else if (node.space.animKind === 'calendar_wheel') {
          node.kineticNode.rotation += dt * 0.85;
        } else if (node.space.animKind === 'monsoon_wind') {
          node.kineticNode.x = 50 + Math.sin(this.elapsed * 2.8 + node.space.id) * 10;
          node.kineticNode.alpha = 0.6 + Math.abs(Math.sin(this.elapsed * 2.4 + node.space.id)) * 0.4;
        } else if (node.space.animKind === 'steam_loco') {
          const t = this.elapsed * 1.8 + node.space.id;
          node.kineticNode.x = Math.sin(t) * 42;
          node.kineticNode.y = 46 + Math.abs(Math.sin(t * 5)) * -3;
          node.kineticNode.scaleX = Math.cos(t) >= 0 ? 1 : -1;
        } else if (node.space.animKind === 'orbital_radar') {
          node.kineticNode.rotation += dt * 2.4;
        } else if (node.space.animKind === 'ferris_wheel') {
          node.kineticNode.rotation += dt * 0.65;
        } else if (node.space.animKind === 'sine_wave') {
          const t = this.elapsed * 2.6 + node.space.id;
          node.kineticNode.x = Math.sin(t * 0.7) * 44;
          node.kineticNode.y = -14 + Math.sin(t * 2.1) * 14;
        } else if (node.space.animKind === 'polar_rose') {
          node.kineticNode.rotation += dt * 1.9;
        } else if (node.space.animKind === 'integral_water') {
          const lvl = 0.55 + (Math.sin(this.elapsed * 1.8 + node.space.id) * 0.5 + 0.5) * 1.15;
          node.kineticNode.scaleY = lvl;
        } else if (node.space.animKind === 'maglev_spark') {
          const u = (this.elapsed * 0.85 + node.space.id * 0.3) % 1;
          node.kineticNode.x = -52 + u * 104;
          node.kineticNode.y = 8 - Math.sin(u * Math.PI) * 28;
        } else if (node.space.animKind === 'astrolabe_ring') {
          node.kineticNode.rotation += dt * 1.15;
        } else if (node.space.animKind === 'parabolic_arc') {
          const u = (this.elapsed * 0.65 + node.space.id * 0.2) % 1;
          const xNorm = u * 2 - 1;
          node.kineticNode.x = xNorm * 58;
          node.kineticNode.y = 12 - (1 - xNorm * xNorm) * 64;
          node.kineticNode.rotation += dt * 3.0;
        } else if (node.space.animKind === 'lighthouse_beam') {
          node.kineticNode.rotation = Math.sin(this.elapsed * 1.45 + node.space.id) * 0.72;
          node.kineticNode.alpha = 0.55 + Math.abs(Math.sin(this.elapsed * 2.4 + node.space.id)) * 0.45;
        } else if (node.space.animKind === 'balance_crane') {
          node.kineticNode.rotation = Math.sin(this.elapsed * 1.9 + node.space.id) * 0.16;
        } else if (node.space.animKind === 'origami_box') {
          const unfold = 0.86 + Math.sin(this.elapsed * 2.5 + node.space.id) * 0.22;
          node.kineticNode.setScale(unfold, 1.72 - unfold);
          node.kineticNode.rotation = Math.sin(this.elapsed * 1.6 + node.space.id) * 0.14;
        } else if (node.space.animKind === 'cable_car') {
          const t = Math.sin(this.elapsed * 1.4 + node.space.id);
          node.kineticNode.x = t * 40;
          node.kineticNode.y = -34 - t * 20;
        } else if (node.space.animKind === 'neon_polygon') {
          node.kineticNode.rotation += dt * 1.9;
          const pulse = 0.92 + Math.sin(this.elapsed * 3.2 + node.space.id) * 0.14;
          node.kineticNode.setScale(pulse);
        } else if (node.space.animKind === 'molten_pour') {
          node.kineticNode.rotation = -0.22 + Math.sin(this.elapsed * 2.4 + node.space.id) * 0.14;
        } else if (node.space.animKind === 'toy_train') {
          const t = this.elapsed * 1.9 + node.space.id;
          node.kineticNode.x = Math.sin(t) * 44;
          node.kineticNode.y = 48 + Math.abs(Math.sin(t * 5)) * -3;
          node.kineticNode.scaleX = Math.cos(t) >= 0 ? 1 : -1;
        } else if (node.space.animKind === 'circus_bear') {
          const hop = Math.abs(Math.sin(this.elapsed * 3.8 + node.space.id));
          node.kineticNode.y = -46 - hop * 16;
          node.kineticNode.rotation = Math.sin(this.elapsed * 3.8 + node.space.id) * 0.14;
        } else if (node.space.animKind === 'lily_frog') {
          const hop = Math.max(0, Math.sin(this.elapsed * 3.2 + node.space.id));
          node.kineticNode.y = 34 - hop * 18;
          node.kineticNode.x = -44 + Math.sin(this.elapsed * 1.6 + node.space.id) * 18;
        } else if (node.space.animKind === 'pizza_dough') {
          node.kineticNode.rotation += dt * 4.2;
          node.kineticNode.y = -56 - Math.abs(Math.sin(this.elapsed * 3.5 + node.space.id)) * 12;
        } else if (node.space.animKind === 'clock_hands') {
          node.kineticNode.rotation += dt * 2.2;
        } else if (node.space.animKind === 'prism_beam') {
          node.kineticNode.alpha = 0.65 + Math.sin(this.elapsed * 3.4 + node.space.id) * 0.35;
          node.kineticNode.rotation = Math.sin(this.elapsed * 1.8 + node.space.id) * 0.16;
        } else if (node.space.animKind === 'schooner') {
          node.kineticNode.y = 38 + Math.sin(this.elapsed * 2.3 + node.space.id) * 5;
          node.kineticNode.rotation = Math.sin(this.elapsed * 1.7 + node.space.id) * 0.1;
        } else if (node.space.animKind === 'windmill') {
          node.kineticNode.rotation += dt * 1.8;
        } else if (node.space.animKind === 'turbine') {
          node.kineticNode.rotation += dt * 4.5;
        } else if (node.space.animKind === 'butterfly') {
          const t = this.elapsed * 2.8 + node.space.id;
          node.kineticNode.x = 44 + Math.cos(t) * 18;
          node.kineticNode.y = -68 + Math.sin(t * 2) * 9;
          node.kineticNode.scaleX = 0.78 + Math.abs(Math.sin(this.elapsed * 11 + node.space.id)) * 0.35;
        } else if (node.space.animKind === 'dna_helix') {
          node.kineticNode.rotation += dt * 2.2;
          node.kineticNode.scaleX = 0.65 + Math.abs(Math.cos(this.elapsed * 3.2 + node.space.id)) * 0.45;
        } else if (node.space.animKind === 'heartbeat') {
          const pulse = Math.pow(Math.max(0, Math.sin(this.elapsed * 4.5 + node.space.id)), 4);
          node.kineticNode.setScale(1 + pulse * 0.28);
        } else if (node.space.animKind === 'reef_fish') {
          const t = this.elapsed * 1.9 + node.space.id;
          node.kineticNode.x = Math.sin(t) * 44;
          node.kineticNode.y = -56 + Math.sin(t * 2.2) * 6;
          node.kineticNode.scaleX = Math.cos(t) >= 0 ? 1 : -1;
        } else if (node.space.animKind === 'organelle') {
          const s = 0.92 + Math.sin(this.elapsed * 3.4 + node.space.id) * 0.16;
          node.kineticNode.setScale(s);
        } else if (node.space.animKind === 'hurricane') {
          node.kineticNode.rotation -= dt * 3.8;
        } else if (node.space.animKind === 'planet_ring') {
          node.kineticNode.rotation = Math.sin(this.elapsed * 1.5 + node.space.id) * 0.25;
          node.kineticNode.y = -54 + Math.sin(this.elapsed * 2.2 + node.space.id) * 4;
        } else if (node.space.animKind === 'aurora') {
          node.kineticNode.alpha = 0.65 + Math.sin(this.elapsed * 2.3 + node.space.id) * 0.3;
          node.kineticNode.y = -78 + Math.sin(this.elapsed * 1.6 + node.space.id) * 5;
        } else if (node.space.animKind === 'rain_cloud') {
          node.kineticNode.x = 48 + Math.sin(this.elapsed * 1.4 + node.space.id) * 10;
        } else if (node.space.animKind === 'satellite') {
          const ang = this.elapsed * 1.4 + node.space.id;
          node.kineticNode.x = Math.cos(ang) * 74;
          node.kineticNode.y = -44 + Math.sin(ang) * 20;
        } else if (node.space.animKind === 'coaster') {
          const ang = this.elapsed * 2.6 + node.space.id;
          node.kineticNode.x = Math.cos(ang) * 38;
          node.kineticNode.y = -18 + Math.sin(ang) * 38;
          node.kineticNode.rotation = ang + Math.PI / 2;
        } else if (node.space.animKind === 'pendulum') {
          node.kineticNode.rotation = Math.sin(this.elapsed * 2.8 + node.space.id) * 0.45;
        }
      }

      // Ambient exterior particles
      node.animTimer -= dt;
      if (node.animTimer <= 0) {
        node.animTimer = node.space.animKind === 'fireworks' ? 1.6 : 0.9 + Math.random() * 0.9;
        const bx = node.space.worldX;
        const by = node.space.worldY - 64;
        const accent = Phaser.Display.Color.HexStringToColor(node.space.accentColor).color;

        if (node.space.animKind === 'polar_rose') {
          const ang = this.elapsed * 2.2 + node.space.id;
          this.spawnParticle(
            bx + Math.cos(ang) * 24,
            node.space.worldY - 12 + Math.sin(ang) * 24,
            Math.cos(ang) * 32,
            Math.sin(ang) * 32,
            Math.random() > 0.45 ? 0xf43f5e : 0x38bdf8,
            4.5,
            0.75
          );
        } else if (node.space.animKind === 'integral_water' || node.space.animKind === 'nilometer_wave') {
          this.spawnParticle(
            bx + Phaser.Math.Between(-36, 36),
            node.space.worldY + 4,
            Phaser.Math.Between(-8, 8),
            -30,
            0x38bdf8,
            4.5,
            0.85
          );
        } else if (node.space.animKind === 'maglev_spark' || node.space.animKind === 'ferris_wheel') {
          this.spawnParticle(
            bx + Phaser.Math.Between(-36, 36),
            by + 16,
            Phaser.Math.Between(-18, 18),
            -28,
            node.space.animKind === 'maglev_spark' ? 0xfacc15 : 0x22d3ee,
            4.5,
            0.75
          );
        } else if (node.space.animKind === 'molten_pour') {
          this.spawnParticle(
            bx + 54 + Phaser.Math.Between(-8, 8),
            by + 16,
            Phaser.Math.Between(-12, 12),
            Phaser.Math.Between(24, 52),
            Math.random() > 0.4 ? 0xf97316 : 0xfacc15,
            5,
            0.75
          );
        } else if (node.space.animKind === 'neon_polygon') {
          this.spawnParticle(
            bx + Phaser.Math.Between(-36, 36),
            by + 8,
            Phaser.Math.Between(-16, 16),
            -26,
            Math.random() > 0.5 ? 0x22d3ee : 0xec4899,
            4.5,
            0.85
          );
        } else if (node.space.animKind === 'toy_train' || node.space.animKind === 'steam_loco') {
          this.spawnParticle(
            bx + Phaser.Math.Between(-24, 24),
            node.space.worldY + 26,
            Phaser.Math.Between(-10, 14),
            -38,
            0xffffff,
            6.5,
            0.95
          );
        } else if (node.space.animKind === 'prism_beam') {
          const gems = [0xef4444, 0x3b82f6, 0x10b981, 0xfacc15, 0xa855f7];
          const col = gems[Math.floor(this.elapsed * 3 + node.space.id) % gems.length];
          this.spawnParticle(bx + 24, by + 10, 28, -16, col, 4.5, 0.9);
        } else if (node.space.animKind === 'dandelion') {
          this.spawnParticle(
            bx + Phaser.Math.Between(-36, 36),
            by + 10,
            Phaser.Math.Between(14, 34),
            Phaser.Math.Between(-24, -10),
            Math.random() > 0.4 ? 0xffffff : 0xfde047,
            4.5,
            1.4
          );
        } else if (node.space.animKind === 'organelle') {
          this.spawnParticle(
            bx + Phaser.Math.Between(-32, 32),
            by + 14,
            Phaser.Math.Between(-12, 12),
            -28,
            Math.random() > 0.5 ? 0x22d3ee : 0xfacc15,
            4.5,
            0.95
          );
        } else if (node.space.animKind === 'dna_helix') {
          this.spawnParticle(
            bx + Phaser.Math.Between(-30, 30),
            by + 8,
            Phaser.Math.Between(-14, 14),
            -32,
            Math.random() > 0.5 ? 0x22d3ee : 0xec4899,
            4.5,
            0.9
          );
        } else if (node.space.animKind === 'reef_fish') {
          this.spawnParticle(
            bx + Phaser.Math.Between(-30, 30),
            by + 24,
            Phaser.Math.Between(-8, 8),
            -38,
            0x7dd3fc,
            4.5,
            0.95
          );
        } else if (node.space.animKind === 'heartbeat') {
          this.spawnParticle(
            bx + Phaser.Math.Between(-24, 24),
            by + 16,
            Phaser.Math.Between(-16, 16),
            -34,
            Math.random() > 0.35 ? 0xef4444 : 0x3b82f6,
            4.5,
            0.85
          );
        } else if (node.space.animKind === 'stem_twinkle') {
          this.spawnParticle(
            bx + Phaser.Math.Between(-42, 42),
            by + 6,
            Phaser.Math.Between(-14, 14),
            -26,
            Math.random() > 0.5 ? 0x2dd4bf : 0xfef08a,
            4.5,
            1.05
          );
        } else if (node.space.animKind === 'steam' || node.space.animKind === 'smoke') {
          this.spawnParticle(bx + Phaser.Math.Between(-28, 28), by, Phaser.Math.Between(-8, 12), -36, 0xffffff, 7, 1.1);
        } else if (node.space.animKind === 'magma') {
          this.spawnParticle(
            bx + Phaser.Math.Between(-22, 22),
            by + 10,
            Phaser.Math.Between(-14, 14),
            -48,
            Math.random() > 0.5 ? 0xf97316 : 0xfacc15,
            5.5,
            0.9
          );
        } else if (node.space.animKind === 'rain_cloud') {
          this.spawnParticle(bx + Phaser.Math.Between(28, 66), by + 6, -4, 64, 0x38bdf8, 3.5, 0.75);
        } else if (node.space.animKind === 'aurora') {
          this.spawnParticle(
            bx + Phaser.Math.Between(-44, 44),
            by - 12,
            Phaser.Math.Between(-12, 12),
            -22,
            Math.random() > 0.5 ? 0x34d399 : 0x22d3ee,
            4.5,
            1.1
          );
        } else if (node.space.animKind === 'tide') {
          this.spawnParticle(bx + Phaser.Math.Between(-36, 36), node.space.worldY + 42, 18, -8, 0x7dd3fc, 4.5, 0.85);
        } else if (node.space.animKind === 'bubbles' || node.space.animKind === 'waves') {
          this.spawnParticle(bx + Phaser.Math.Between(-24, 24), by + 18, Phaser.Math.Between(-10, 10), -46, accent, 5, 0.95);
        } else if (node.space.animKind === 'fireworks') {
          this.spawnFireworkBurst(bx + Phaser.Math.Between(-30, 30), by - 45);
        } else if (node.space.animKind === 'rocket') {
          this.spawnParticle(bx, node.space.worldY + 46, Phaser.Math.Between(-22, 22), 26, 0xf97316, 6, 0.7);
        } else if (node.space.animKind === 'snow') {
          this.spawnParticle(bx + Phaser.Math.Between(-60, 60), by - 20, -12, 42, 0xffffff, 4, 1.3);
        } else if (node.space.animKind === 'prism') {
          const rainbow = [0xef4444, 0xfacc15, 0x22c55e, 0x38bdf8, 0xa855f7];
          const col = rainbow[Math.floor(this.elapsed * 3 + node.space.id) % rainbow.length];
          this.spawnParticle(bx + 18, by + 26, 36, -12, col, 4.5, 0.85);
        } else if (node.space.animKind === 'spark' || node.space.animKind === 'oscilloscope') {
          this.spawnParticle(
            bx + Phaser.Math.Between(-38, 38),
            by + 18,
            Phaser.Math.Between(-18, 18),
            -26,
            node.space.animKind === 'spark' ? 0xfacc15 : accent,
            4,
            0.7
          );
        } else if (node.space.animKind === 'orbit' || node.space.animKind === 'neon' || node.space.animKind === 'sparkle' || node.space.animKind === 'butterfly') {
          this.spawnParticle(bx + Phaser.Math.Between(-42, 42), by + 12, 0, -24, accent, 4, 0.8);
        }
      }
    });

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.gfx.destroy();
        this.particles.splice(i, 1);
      } else {
        p.gfx.x += p.vx * dt;
        p.gfx.y += p.vy * dt;
        p.gfx.setAlpha(1 - p.life / p.maxLife);
      }
    }

    this.simAccumulator += dt;
  }
}
