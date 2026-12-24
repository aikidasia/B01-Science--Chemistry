import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import {
  DISTRICTS,
  SPACES,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  getDistrictAtX,
  getDistrictById,
  getSpaceById,
} from '../data/chemistryData';
import type { AvatarConfig, DistrictId, GradeTier, SpaceDef } from '../types';
import { ensureBuildingTexture } from '../systems/buildingRenderer';
import { renderAvatarTexture } from '../systems/avatarRenderer';
import type { AudioSystem } from '../systems/audio';

interface BuildingNode {
  space: SpaceDef;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  dropRing: Phaser.GameObjects.Arc;
  visitedBadge: Phaser.GameObjects.Container;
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

const FLAME_TESTS = [
  { label: 'Li⁺ Crimson', color: 0xf43f5e },
  { label: 'Na⁺ Gold', color: 0xfacc15 },
  { label: 'Cu²⁺ Emerald', color: 0x10b981 },
  { label: 'K⁺ Violet', color: 0xa855f7 },
  { label: 'Ba²⁺ Lime', color: 0x84cc16 },
  { label: 'Sr²⁺ Scarlet', color: 0xef4444 },
];

export class WorldScene extends Phaser.Scene {
  public eventsBus!: EventEmitter;
  public audio!: AudioSystem;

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
  private elapsed = 0;
  private simAccumulator = 0;

  constructor() {
    super({ key: 'WorldScene' });
  }

  init(data: {
    eventsBus: EventEmitter;
    audio: AudioSystem;
    avatar: AvatarConfig;
    visitedSpaces: number[];
    initialDistrict: DistrictId;
    initialCameraX: number;
    initialCameraY: number;
    initialZoom: number;
  }): void {
    this.eventsBus = data.eventsBus;
    this.audio = data.audio;
    this.avatarConfig = { ...data.avatar };
    this.visitedSet = new Set(data.visitedSpaces);
    this.activeDistrictId = data.initialDistrict || 1;
    this.targetZoom = Phaser.Math.Clamp(data.initialZoom || 0.92, 0.55, 1.35);
    this.buildings.clear();
    this.particles = [];
    this.clouds = [];
    this.boats = [];
    this.avatarDragging = false;
    this.hoveredSpaceId = null;
    this.selectedSpaceId = null;
    this.isPanning = false;
    this.panStartX = 0;
    this.panStartY = 0;
    this.camStartX = 0;
    this.camStartY = 0;
    this.elapsed = 0;
  }

  preload(): void {
    this.load.image('sky_day', 'assets/backgrounds/sky_day_panorama.png');
    this.load.image('sky_night', 'assets/backgrounds/sky_night_panorama.png');
  }

  create(): void {
    const cam = this.cameras.main;
    cam.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    cam.setBackgroundColor('#bfe6ff');
    cam.setZoom(this.targetZoom);

    // 1. Parallax Sky Panoramas (Day + Twilight/Night smoothly crossfaded near District 8)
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

    // 3. Clickable Environmental Toys (Clouds, Flame-Test Streetlamps, Bubbling Beakers, Boats, Fireworks)
    this.buildEnvironmentalToys();

    // 4. Render all 50 Playable Building Spaces
    this.buildAllSpaces();

    // 5. Customizable Draggable Explorer Avatar
    this.buildAvatar();

    // 6. Camera Pan, Wheel Zoom & Pointer Interactions
    this.setupCameraAndInput();

    // 7. Responsive Resize Handler
    this.handleResize(this.scale.gameSize);
    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
    });

    // Position camera at initial district
    const startDist = getDistrictById(this.activeDistrictId);
    const startX = startDist.startX + 420;
    this.avatarContainer.setPosition(startX, 665);
    cam.centerOn(startX, 600);

    this.eventsBus.emit('world-ready');
  }

  private buildIslandTerrain(): void {
    const g = this.add.graphics().setDepth(-20);

    DISTRICTS.forEach((d, idx) => {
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

      // Waterfront cliff & shimmering chemistry bay at bottom
      g.fillStyle(0x9c7b5b, 1);
      g.fillRect(d.startX, 905, w, 26);
      g.lineStyle(4, 0x2b2336, 0.85);
      g.beginPath();
      g.moveTo(d.startX, 905);
      g.lineTo(d.endX, 905);
      g.strokePath();

      g.fillStyle(d.waterColor, 1);
      g.fillRect(d.startX, 931, w, WORLD_HEIGHT - 931);

      // Animated-look wave highlights
      g.fillStyle(0xffffff, 0.25);
      for (let wx = d.startX + 30; wx < d.endX - 40; wx += 140) {
        g.fillRoundedRect(wx, 962 + (wx % 28), 64, 9, 5);
        g.fillRoundedRect(wx + 45, 1020 + (wx % 20), 48, 8, 4);
      }

      // District Welcome Signpost at entrance
      if (idx >= 0) {
        const signX = d.startX + 78;
        const signY = 442;
        const banner = this.add.container(signX, signY).setDepth(-5);
        const post = this.add.graphics();
        post.fillStyle(0x8d5b34, 1);
        post.lineStyle(4, 0x2b2336, 1);
        post.fillRoundedRect(-6, -24, 12, 48, 4);
        post.strokeRoundedRect(-6, -24, 12, 48, 4);

        const plateW = 248;
        const plateH = 44;
        const colorNum = Phaser.Display.Color.HexStringToColor(d.accentColor).color;
        post.fillStyle(colorNum, 1);
        post.fillRoundedRect(-12, -62, plateW, plateH, 16);
        post.strokeRoundedRect(-12, -62, plateW, plateH, 16);

        const label = this.add
          .text(112, -40, `${d.icon}  D${d.id}: ${d.shortName}`, {
            fontFamily: '"LilitaOne", "VarelaRound", sans-serif',
            fontSize: '18px',
            color: '#FFFFFF',
            stroke: '#2B2336',
            strokeThickness: 4,
          })
          .setOrigin(0.5);

        banner.add([post, label]);
      }

      // Bridge connector between districts
      if (idx > 0) {
        const bx = d.startX;
        g.fillStyle(0xd97706, 1);
        g.fillRoundedRect(bx - 36, 616, 72, 86, 10);
        g.lineStyle(4, 0x2b2336, 0.9);
        g.strokeRoundedRect(bx - 36, 616, 72, 86, 10);
      }
    });
  }

  private buildEnvironmentalToys(): void {
    // 1. Drifting Interactive Clouds (Tap to squish & rain!)
    for (let cx = 240; cx < WORLD_WIDTH; cx += 620) {
      const cy = 145 + ((cx * 17) % 130);
      const cloud = this.add.container(cx, cy).setDepth(-8);
      const cg = this.add.graphics();
      cg.fillStyle(0xffffff, 0.95);
      cg.lineStyle(4, 0x2b2336, 0.55);
      cg.fillCircle(-32, 8, 24);
      cg.fillCircle(0, -4, 32);
      cg.fillCircle(34, 8, 24);
      cg.fillRoundedRect(-44, 6, 88, 26, 13);
      // Cute sleepy eyes
      cg.fillStyle(0x2b2336, 0.8);
      cg.fillCircle(-10, 6, 3);
      cg.fillCircle(10, 6, 3);
      cloud.add(cg);
      cloud.setSize(120, 74);
      cloud.setInteractive({ useHandCursor: true });
      cloud.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.playRain();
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
            0x38bdf8,
            5,
            0.75
          );
        }
      });
      this.clouds.push(cloud);
    }

    // 2. Per-District Clickable Flame-Test Streetlamps, Bubbling Beakers & Boats
    DISTRICTS.forEach((d) => {
      // Flame-Test Streetlamp (clearly placed beside the road entrance)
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

      // Giant Clickable Bubbling Beaker Toy (at the far end of each district's road)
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

      // Bobbing Waterfront Boat Toy
      const boatX = (d.startX + d.endX) * 0.5;
      const boatY = 985;
      const boat = this.add.container(boatX, boatY).setDepth(8);
      const btg = this.add.graphics();
      btg.fillStyle(d.isNight ? 0x6d28d9 : 0xff6b6b, 1);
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
      btg.fillStyle(0xfacc15, 1);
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

  private buildAllSpaces(): void {
    SPACES.forEach((space) => {
      const texKey = ensureBuildingTexture(this, space);
      const container = this.add.container(space.worldX, space.worldY).setDepth(space.worldY / 10);

      // Glowing interactive drop-zone pad under the building
      const accentNum = Phaser.Display.Color.HexStringToColor(space.accentColor).color;
      const dropRing = this.add
        .circle(0, 66, 78, accentNum, 0.14)
        .setStrokeStyle(4, accentNum, 0.65);

      const sprite = this.add.image(0, 0, texKey).setDisplaySize(196, 196).setOrigin(0.5, 0.56);

      // Crisp Space Number Pill (top-left of building)
      const numBg = this.add
        .rectangle(-68, -68, 40, 26, 0x2b2336, 0.94)
        .setStrokeStyle(3, 0xffffff, 1);
      const numText = this.add
        .text(-68, -68, String(space.id).padStart(2, '0'), {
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

      // Visited Chemistry Sticker Stamp Badge (top-right, visible once visited)
      const visitedBadge = this.add.container(64, -64);
      const stampCircle = this.add.circle(0, 0, 20, 0x10b981, 1).setStrokeStyle(3.5, 0xffffff, 1);
      const stampEmoji = this.add
        .text(0, -1, '✓', {
          fontFamily: '"LilitaOne", sans-serif',
          fontSize: '20px',
          color: '#FFFFFF',
        })
        .setOrigin(0.5);
      visitedBadge.add([stampCircle, stampEmoji]);
      visitedBadge.setVisible(this.visitedSet.has(space.id));

      container.add([dropRing, sprite, numBg, numText, signPlate, signText, visitedBadge]);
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

    // Subtle friendly "Drag Me!" halo under feet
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
      const clampedX = Phaser.Math.Clamp(dragX, 50, WORLD_WIDTH - 50);
      const clampedY = Phaser.Math.Clamp(dragY, 390, WORLD_HEIGHT - 60);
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
    // Drag empty canvas to pan camera smoothly
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer, currentlyOver: Phaser.GameObjects.GameObject[]) => {
      this.audio.unlockAndStartBgm();
      if (this.avatarDragging) return;
      // Don't start panning if clicking the avatar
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

    // Mouse wheel zoom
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
    for (const s of SPACES) {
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
        // Dynamic costume morphing on hover!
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

    // Gently settle avatar at the front entrance of the building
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
    const space = getSpaceById(spaceId);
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
    const d = getDistrictById(districtId);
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
      this.spawnSparkles(node.space.worldX, node.space.worldY - 30, '#10B981', 16);
      this.showFloatingToast(node.space.worldX, node.space.worldY - 90, '★ Sticker Earned!', '#FFFFFF', '#10B981');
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
    const dist = getDistrictAtX(midX);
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

    // Smooth parallax scrolling & Day-to-Night sky crossfade approaching District 8
    const cam = this.cameras.main;
    this.daySky.tilePositionX = cam.scrollX * 0.15 + this.elapsed * 6;
    this.nightSky.tilePositionX = cam.scrollX * 0.15 + this.elapsed * 4;
    const nightAlpha = Phaser.Math.Clamp((cam.midPoint.x - 12600) / 1200, 0, 1);
    this.nightSky.setAlpha(nightAlpha);

    // Gentle cloud drift
    for (const c of this.clouds) {
      c.x += dt * 10;
      if (c.x > WORLD_WIDTH + 120) c.x = -120;
    }

    // Gentle boat bobbing
    this.boats.forEach((b, i) => {
      b.y = 985 + Math.sin(this.elapsed * 2.1 + i * 1.3) * 5;
      b.rotation = Math.sin(this.elapsed * 1.6 + i) * 0.04;
    });

    // Gentle avatar idle breathing
    if (!this.avatarDragging && this.avatarSprite) {
      this.avatarSprite.y = Math.sin(this.elapsed * 3.4) * 3;
    }

    // Animate visible buildings (ambient exterior details & glowing drop rings)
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

      // Ambient exterior particles (steam, bubbles, neon sparks, fireworks, snow)
      node.animTimer -= dt;
      if (node.animTimer <= 0) {
        node.animTimer = node.space.animKind === 'fireworks' ? 1.6 : 0.9 + Math.random() * 0.9;
        const bx = node.space.worldX;
        const by = node.space.worldY - 64;
        const accent = Phaser.Display.Color.HexStringToColor(node.space.accentColor).color;

        if (node.space.animKind === 'steam' || node.space.animKind === 'smoke') {
          this.spawnParticle(bx + Phaser.Math.Between(-28, 28), by, Phaser.Math.Between(-8, 12), -36, 0xffffff, 7, 1.1);
        } else if (node.space.animKind === 'bubbles') {
          this.spawnParticle(bx + Phaser.Math.Between(-24, 24), by + 18, Phaser.Math.Between(-10, 10), -46, accent, 5, 0.95);
        } else if (node.space.animKind === 'fireworks') {
          this.spawnFireworkBurst(bx + Phaser.Math.Between(-30, 30), by - 45);
        } else if (node.space.animKind === 'rocket') {
          this.spawnParticle(bx, node.space.worldY + 46, Phaser.Math.Between(-22, 22), 26, 0xf97316, 6, 0.7);
        } else if (node.space.animKind === 'snow') {
          this.spawnParticle(bx + Phaser.Math.Between(-60, 60), by - 20, -12, 42, 0xffffff, 4, 1.3);
        } else if (node.space.animKind === 'orbit' || node.space.animKind === 'neon' || node.space.animKind === 'sparkle') {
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
