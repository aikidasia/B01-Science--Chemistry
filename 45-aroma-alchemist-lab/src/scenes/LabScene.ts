import Phaser from 'phaser';
import { AudioManager } from '../audio';
import {
  CUSTOMER_NAMES,
  FUNCTIONAL_GROUPS,
  GROUP_ORDER,
  RECIPES,
  SKELETONS,
  checkUnstableCombo,
  createInitialBeaker,
  evaluateBeaker,
  getRecipeById,
} from '../chemistry';
import { DEFAULT_SAVE, persistSaveData, registerAutoSave } from '../platform';
import {
  BeakerState,
  FunctionalGroupId,
  GamePublicState,
  OrderCard,
  SaveData,
  SkeletonId,
  UpgradeState,
} from '../types';

interface ScentRibbon {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  freq: number;
  amp: number;
  length: number;
  color: number;
  alpha: number;
  life: number;
  maxLife: number;
  width: number;
}

interface FizzBubble {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: number;
  alpha: number;
  life: number;
  maxLife: number;
}

interface DraftStreak {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
}

interface FloatingNote {
  x: number;
  y: number;
  text: Phaser.GameObjects.Text;
  life: number;
  maxLife: number;
}

interface BeakerVisual {
  id: number;
  container: Phaser.GameObjects.Container;
  haloGfx: Phaser.GameObjects.Graphics;
  liquidGfx: Phaser.GameObjects.Graphics;
  glassSprite: Phaser.GameObjects.Image;
  molGfx: Phaser.GameObjects.Graphics;
  siteZones: Phaser.GameObjects.Zone[];
  siteLabels: Phaser.GameObjects.Text[];
  siteBadges: Phaser.GameObjects.Text[];
  nameLabel: Phaser.GameObjects.Text;
  actionBtnBg: Phaser.GameObjects.Graphics;
  actionBtnText: Phaser.GameObjects.Text;
  actionBtnZone: Phaser.GameObjects.Zone;
  actionMode: 'none' | 'esterify' | 'serve' | 'stir';
  worldX: number;
  worldY: number;
  radius: number;
}

interface VialVisual {
  groupId: FunctionalGroupId;
  container: Phaser.GameObjects.Container;
  ringGfx: Phaser.GameObjects.Graphics;
  sprite: Phaser.GameObjects.Image;
  formulaText: Phaser.GameObjects.Text;
  nameText: Phaser.GameObjects.Text;
  homeX: number;
  homeY: number;
  dragging: boolean;
}

export interface LabHudCallbacks {
  onStateChanged: () => void;
  onToast: (message: string) => void;
}

export class LabScene extends Phaser.Scene {
  public screen: 'title' | 'playing' | 'gameover' = 'title';
  public coins = DEFAULT_SAVE.coins;
  public reputation = DEFAULT_SAVE.reputation;
  public ordersCompleted = DEFAULT_SAVE.ordersCompleted;
  public upgrades: UpgradeState = structuredClone(DEFAULT_SAVE.upgrades);
  public beakers: BeakerState[] = [];
  public orders: OrderCard[] = [];
  public activeBeakerId = 0;
  public selectedGroupId: FunctionalGroupId | null = null;
  public fairActive = false;
  public fairTimeRemaining = 0;
  public fairCooldown = 28;

  private audio!: AudioManager;
  private hudCallbacks: LabHudCallbacks | null = null;
  private unsubAutoSave: (() => void) | null = null;
  private orderSeq = 1;
  private simPaused = false;
  private elapsedTime = 0;
  private ambientRibbonTimer = 0;
  private separationCheckTimer = 6;

  // Visuals
  private bgImage!: Phaser.GameObjects.Image;
  private herbLeft!: Phaser.GameObjects.Image;
  private herbRight!: Phaser.GameObjects.Image;
  private shelfGfx!: Phaser.GameObjects.Graphics;
  private ribbonGfx!: Phaser.GameObjects.Graphics;
  private fizzGfx!: Phaser.GameObjects.Graphics;
  private draftGfx!: Phaser.GameObjects.Graphics;
  private beakerVisuals: BeakerVisual[] = [];
  private vialVisuals: VialVisual[] = [];
  private stirrerContainer!: Phaser.GameObjects.Container;
  private stirrerSprite!: Phaser.GameObjects.Image;
  private stirrerRing!: Phaser.GameObjects.Graphics;
  private stirrerLabel!: Phaser.GameObjects.Text;
  private stirrerHomeX = 0;
  private stirrerHomeY = 0;
  private stirrerAnimTimer = 0;
  private stirrerTargetBeakerId = 0;
  private dragGhost: Phaser.GameObjects.Image | null = null;

  private ribbons: ScentRibbon[] = [];
  private bubbles: FizzBubble[] = [];
  private draftStreaks: DraftStreak[] = [];
  private floatingNotes: FloatingNote[] = [];

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super('LabScene');
  }

  public bindExternal(audio: AudioManager, callbacks: LabHudCallbacks): void {
    this.audio = audio;
    this.hudCallbacks = callbacks;
  }

  public applySaveData(save: SaveData): void {
    this.coins = save.coins;
    this.reputation = save.reputation;
    this.ordersCompleted = save.ordersCompleted;
    this.upgrades = structuredClone(save.upgrades);
    for (let i = 0; i < this.beakers.length; i++) {
      this.beakers[i].unlocked = i < this.upgrades.beakerCount;
    }
    this.layoutAll();
    this.hudCallbacks?.onStateChanged();
  }

  public getSaveSnapshot(): SaveData {
    return {
      schemaVersion: 1,
      coins: this.coins,
      reputation: this.reputation,
      ordersCompleted: this.ordersCompleted,
      upgrades: structuredClone(this.upgrades),
      muted: this.audio ? this.audio.isMuted() : false,
    };
  }

  public preload(): void {
    this.load.image('workbench_bg', 'assets/backgrounds/workbench_bg.png');
    this.load.image('beaker_glass', 'assets/sprites/beaker_glass.png');
    this.load.image('vial_oh', 'assets/sprites/vial_oh.png');
    this.load.image('vial_cooh', 'assets/sprites/vial_cooh.png');
    this.load.image('vial_coo', 'assets/sprites/vial_coo.png');
    this.load.image('vial_cho', 'assets/sprites/vial_cho.png');
    this.load.image('vial_nh2', 'assets/sprites/vial_nh2.png');
    this.load.image('stirrer_rod', 'assets/sprites/stirrer_rod.png');
    this.load.image('potted_herbs', 'assets/sprites/potted_herbs.png');
    this.load.image('perfume_bottle', 'assets/sprites/perfume_bottle.png');
  }

  public create(): void {
    this.elapsedTime = 0;
    this.simPaused = false;
    this.ribbons = [];
    this.bubbles = [];
    this.draftStreaks = [];
    this.floatingNotes = [];
    this.beakerVisuals = [];
    this.vialVisuals = [];
    this.selectedGroupId = null;
    this.stirrerAnimTimer = 0;

    // Initialize 3 beakers (unlock based on upgrades)
    this.beakers = [
      createInitialBeaker(0, true),
      createInitialBeaker(1, this.upgrades.beakerCount >= 2),
      createInitialBeaker(2, this.upgrades.beakerCount >= 3),
    ];
    this.activeBeakerId = 0;

    // Initial orders
    this.orders = [];
    this.spawnOrder(false, 'banana_isoamyl');
    this.spawnOrder(false, 'wintergreen_salicyl');
    this.spawnOrder(false, 'vanilla_vanillin');

    // Background workbench
    this.bgImage = this.add.image(0, 0, 'workbench_bg').setOrigin(0.5).setDepth(0);

    // Decorative corner potted herbs
    this.herbLeft = this.add.image(0, 0, 'potted_herbs').setOrigin(0.5).setDepth(2).setAlpha(0.95);
    this.herbRight = this.add.image(0, 0, 'potted_herbs').setOrigin(0.5).setDepth(2).setAlpha(0.95);

    // Shelf backdrop graphics
    this.shelfGfx = this.add.graphics().setDepth(4);

    // Draft currents graphics (behind ribbons)
    this.draftGfx = this.add.graphics().setDepth(6);
    for (let i = 0; i < 14; i++) {
      this.draftStreaks.push({
        x: Math.random() * 1400,
        y: 90 + Math.random() * 480,
        len: 70 + Math.random() * 110,
        speed: 130 + Math.random() * 140,
        alpha: 0.14 + Math.random() * 0.22,
      });
    }

    // Create 3 Beaker visual assemblies
    for (let i = 0; i < 3; i++) {
      this.beakerVisuals.push(this.createBeakerVisual(i));
    }

    // Create 5 Reagent Vials + Brass Stirrer on bottom shelf
    for (const gid of GROUP_ORDER) {
      this.vialVisuals.push(this.createVialVisual(gid));
    }
    this.createStirrerVisual();

    // Ribbon & Fizz particle overlays (above beakers so scent trails float across shop!)
    this.ribbonGfx = this.add.graphics().setDepth(22);
    this.fizzGfx = this.add.graphics().setDepth(24);

    // Seed gentle pastel ambient ribbons for live animated title backdrop
    for (let i = 0; i < 5; i++) {
      this.spawnScentRibbon(
        260 + i * 180,
        240 + (i % 2) * 110,
        [0xf7ddb2, 0xb8f0e4, 0xd5b3f2, 0xf5b0c4, 0xfae27a][i % 5],
        false
      );
    }

    // Keyboard shortcuts
    this.input.keyboard?.on('keydown-SPACE', () => {
      if (this.screen === 'playing') {
        this.stirActiveBeaker();
      }
    });
    this.input.keyboard?.on('keydown-E', () => {
      if (this.screen === 'playing') {
        this.catalyzeEster(this.activeBeakerId);
      }
    });
    this.input.keyboard?.on('keydown-ONE', () => this.selectBeaker(0));
    this.input.keyboard?.on('keydown-TWO', () => this.selectBeaker(1));
    this.input.keyboard?.on('keydown-THREE', () => this.selectBeaker(2));

    // Layout & resize binding
    this.layoutAll();
    this.resizeHandler = () => this.layoutAll();
    this.scale.on('resize', this.resizeHandler);

    // Register auto-save
    this.unsubAutoSave = registerAutoSave(() => this.getSaveSnapshot());

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      if (this.unsubAutoSave) {
        this.unsubAutoSave();
        this.unsubAutoSave = null;
      }
    });

    this.hudCallbacks?.onStateChanged();
  }

  private createBeakerVisual(id: number): BeakerVisual {
    const container = this.add.container(0, 0).setDepth(10);
    const haloGfx = this.add.graphics();
    const liquidGfx = this.add.graphics();
    const glassSprite = this.add.image(0, 0, 'beaker_glass').setOrigin(0.5);
    const molGfx = this.add.graphics();

    const nameLabel = this.add
      .text(0, -118, `Beaker #${id + 1}`, {
        fontFamily: '"Spectral", Georgia, serif',
        fontSize: '15px',
        color: '#fff8ea',
        stroke: '#3a2510',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    const actionBtnBg = this.add.graphics();
    const actionBtnText = this.add
      .text(0, 120, '', {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '13px',
        color: '#2b1905',
      })
      .setOrigin(0.5);
    const actionBtnZone = this.add
      .zone(0, 120, 150, 34)
      .setInteractive({ useHandCursor: true });

    const siteZones: Phaser.GameObjects.Zone[] = [];
    const siteLabels: Phaser.GameObjects.Text[] = [];
    const siteBadges: Phaser.GameObjects.Text[] = [];

    for (let s = 0; s < 2; s++) {
      const z = this.add.zone(0, 0, 56, 56).setInteractive({ useHandCursor: true });
      z.on('pointerdown', () => {
        this.audio?.unlock();
        if (this.screen !== 'playing') return;
        this.selectBeaker(id);
        if (this.selectedGroupId) {
          this.attachGroup(id, s, this.selectedGroupId);
        } else if (this.beakers[id].attachedGroups[s]) {
          // Clicking an attached site with no vial selected detaches it
          this.beakers[id].attachedGroups[s] = null;
          this.beakers[id].esterified = false;
          this.beakers[id].esterBonus = false;
          evaluateBeaker(this.beakers[id]);
          this.audio?.play('clink', 0.45);
          this.hudCallbacks?.onStateChanged();
        } else {
          this.hudCallbacks?.onToast('Drag a reagent vial here, or tap a vial below first!');
        }
      });

      const lbl = this.add
        .text(0, 0, '', {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: '10px',
          color: '#5a4634',
        })
        .setOrigin(0.5);

      const badge = this.add
        .text(0, 0, '+', {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: '13px',
          color: '#2c2117',
          fontStyle: 'bold',
        })
        .setOrigin(0.5);

      siteZones.push(z);
      siteLabels.push(lbl);
      siteBadges.push(badge);
    }

    // Selecting beaker by tapping glass body
    glassSprite.setInteractive({ useHandCursor: true });
    glassSprite.on('pointerdown', () => {
      this.audio?.unlock();
      if (this.screen !== 'playing') return;
      this.selectBeaker(id);
    });

    const bv: BeakerVisual = {
      id,
      container,
      haloGfx,
      liquidGfx,
      glassSprite,
      molGfx,
      siteZones,
      siteLabels,
      siteBadges,
      nameLabel,
      actionBtnBg,
      actionBtnText,
      actionBtnZone,
      actionMode: 'none',
      worldX: 0,
      worldY: 0,
      radius: 90,
    };

    actionBtnZone.on('pointerdown', () => {
      this.audio?.unlock();
      if (this.screen !== 'playing') return;
      this.selectBeaker(id);
      if (bv.actionMode === 'esterify') {
        this.catalyzeEster(id);
      } else if (bv.actionMode === 'serve') {
        this.serveBeaker(id);
      } else if (bv.actionMode === 'stir') {
        this.stirBeaker(id);
      }
    });

    container.add([
      haloGfx,
      liquidGfx,
      glassSprite,
      molGfx,
      ...siteZones,
      ...siteLabels,
      ...siteBadges,
      nameLabel,
      actionBtnBg,
      actionBtnText,
      actionBtnZone,
    ]);

    return bv;
  }

  private createVialVisual(groupId: FunctionalGroupId): VialVisual {
    const def = FUNCTIONAL_GROUPS[groupId];
    const container = this.add.container(0, 0).setDepth(16);
    const ringGfx = this.add.graphics();
    const sprite = this.add.image(0, -10, def.spriteKey).setOrigin(0.5);
    const formulaText = this.add
      .text(0, 29, def.formula, {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '14px',
        color: '#2c2117',
        backgroundColor: 'rgba(253,247,234,0.92)',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5);
    const nameText = this.add
      .text(0, 47, def.shortName, {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '11px',
        color: '#fff7e6',
        stroke: '#3a2510',
        strokeThickness: 3,
      })
      .setOrigin(0.5);

    container.add([ringGfx, sprite, formulaText, nameText]);

    const hitZone = this.add.zone(0, 4, 78, 96).setInteractive({ useHandCursor: true, draggable: true });
    container.add(hitZone);

    const vv: VialVisual = {
      groupId,
      container,
      ringGfx,
      sprite,
      formulaText,
      nameText,
      homeX: 0,
      homeY: 0,
      dragging: false,
    };

    hitZone.on('pointerdown', () => {
      this.audio?.unlock();
      if (this.screen !== 'playing') return;
      this.audio?.play('clink', 0.4);
      this.selectedGroupId = this.selectedGroupId === groupId ? null : groupId;
      this.hudCallbacks?.onStateChanged();
    });

    hitZone.on('dragstart', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing') return;
      vv.dragging = true;
      this.selectedGroupId = groupId;
      if (this.dragGhost) {
        this.dragGhost.destroy();
      }
      this.dragGhost = this.add
        .image(pointer.x, pointer.y, def.spriteKey)
        .setScale(0.32)
        .setAngle(-14)
        .setDepth(30)
        .setAlpha(0.92);
    });

    hitZone.on('drag', (pointer: Phaser.Input.Pointer) => {
      if (!vv.dragging || !this.dragGhost) return;
      this.dragGhost.setPosition(pointer.x, pointer.y);
    });

    hitZone.on('dragend', (pointer: Phaser.Input.Pointer) => {
      vv.dragging = false;
      if (this.dragGhost) {
        this.dragGhost.destroy();
        this.dragGhost = null;
      }
      if (this.screen !== 'playing') return;
      this.tryDropVialAt(pointer.x, pointer.y, groupId);
    });

    return vv;
  }

  private createStirrerVisual(): void {
    this.stirrerContainer = this.add.container(0, 0).setDepth(18);
    this.stirrerRing = this.add.graphics();
    this.stirrerSprite = this.add.image(0, -8, 'stirrer_rod').setOrigin(0.5);
    this.stirrerLabel = this.add
      .text(0, 36, 'Stirrer', {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '12px',
        color: '#fff7e6',
        stroke: '#3a2510',
        strokeThickness: 3,
      })
      .setOrigin(0.5);

    const zone = this.add.zone(0, 0, 82, 92).setInteractive({ useHandCursor: true });
    zone.on('pointerdown', () => {
      this.audio?.unlock();
      if (this.screen !== 'playing') return;
      this.stirActiveBeaker();
    });

    this.stirrerContainer.add([this.stirrerRing, this.stirrerSprite, this.stirrerLabel, zone]);
  }

  private tryDropVialAt(x: number, y: number, groupId: FunctionalGroupId): void {
    let bestBeaker = -1;
    let bestSite = -1;
    let bestDist = 145;

    for (const bv of this.beakerVisuals) {
      const beaker = this.beakers[bv.id];
      if (!beaker.unlocked) continue;
      const skel = SKELETONS[beaker.skeletonId];
      for (let s = 0; s < skel.sites.length; s++) {
        const sx = bv.worldX + skel.sites[s].x * bv.radius * 0.72;
        const sy = bv.worldY + skel.sites[s].y * bv.radius * 0.72;
        const d = Phaser.Math.Distance.Between(x, y, sx, sy);
        if (d < bestDist) {
          bestDist = d;
          bestBeaker = bv.id;
          bestSite = s;
        }
      }
      // Also allow dropping anywhere inside the beaker to auto-fill first empty slot
      const centerDist = Phaser.Math.Distance.Between(x, y, bv.worldX, bv.worldY);
      if (bestBeaker === -1 && centerDist < bv.radius * 1.1) {
        bestBeaker = bv.id;
        bestSite = beaker.attachedGroups[0] === null ? 0 : beaker.attachedGroups[1] === null ? 1 : 0;
      }
    }

    if (bestBeaker !== -1 && bestSite !== -1) {
      this.selectBeaker(bestBeaker);
      this.attachGroup(bestBeaker, bestSite, groupId);
    }
  }

  public layoutAll(): void {
    if (!this.scale || !this.bgImage || !this.shelfGfx) return;
    const w = this.scale.width || window.innerWidth;
    const h = this.scale.height || window.innerHeight;

    // Cover background
    const scaleX = w / 2048;
    const scaleY = h / 1024;
    const bgScale = Math.max(scaleX, scaleY);
    this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);

    const isCompact = w < 960 || h < 500;
    const herbScale = isCompact ? 0.28 : 0.42;
    this.herbLeft?.setPosition(isCompact ? 34 : 58, h - (isCompact ? 42 : 66)).setScale(herbScale);
    this.herbRight?.setPosition(w - (isCompact ? 34 : 58), h - (isCompact ? 42 : 66)).setScale(herbScale);

    // Safe central workspace between left orders rail and right inspector rail
    const leftMargin = w < 960 ? 210 : 272;
    const rightMargin = w < 960 ? 210 : 268;
    const centerLeft = Math.min(leftMargin, w * 0.25);
    const centerRight = Math.max(w - rightMargin, w * 0.75);
    const centerW = Math.max(240, centerRight - centerLeft);
    const centerX = centerLeft + centerW / 2;

    const topSafe = h < 460 ? 54 : 80;
    const shelfHeight = h < 460 ? 86 : 116;
    const shelfY = h - shelfHeight / 2 - 8;
    const workCenterY = topSafe + (h - topSafe - shelfHeight) * 0.48;

    // Unlocked beakers layout
    const unlockedCount = Math.max(1, Math.min(3, this.upgrades.beakerCount));
    const maxRadiusByH = (h - topSafe - shelfHeight) * 0.34;
    const maxRadiusByW = centerW / (unlockedCount * 2.38);
    const beakerRadius = Phaser.Math.Clamp(Math.min(maxRadiusByH, maxRadiusByW), 56, 118);

    const spacing = unlockedCount === 1 ? 0 : Math.min(beakerRadius * 2.38, centerW / unlockedCount);
    const startX = centerX - ((unlockedCount - 1) * spacing) / 2;

    for (let i = 0; i < this.beakerVisuals.length; i++) {
      const bv = this.beakerVisuals[i];
      const unlocked = i < unlockedCount;
      this.beakers[i].unlocked = unlocked;
      bv.container.setVisible(unlocked);
      if (!unlocked) continue;

      bv.worldX = startX + i * spacing;
      bv.worldY = workCenterY;
      bv.radius = beakerRadius;
      bv.container.setPosition(bv.worldX, bv.worldY);

      // beaker_glass.png is 512x512 with inner body 318px (~0.62 of width)
      const glassScale = (beakerRadius * 2.45) / 512;
      bv.glassSprite.setScale(glassScale);
      bv.nameLabel.setPosition(0, -beakerRadius - 18);

      bv.actionBtnText.setPosition(0, beakerRadius + 24);
      bv.actionBtnZone.setPosition(0, beakerRadius + 24);
    }

    // Bottom reagent shelf (5 vials + 1 stirrer = 6 items)
    const itemCount = this.vialVisuals.length + 1;
    const shelfW = Math.min(w - (isCompact ? 100 : 180), isCompact ? 520 : 650);
    const shelfLeft = w / 2 - shelfW / 2;

    this.shelfGfx.clear();
    this.shelfGfx.fillStyle(0x4b321c, 0.72);
    this.shelfGfx.fillRoundedRect(shelfLeft - 14, shelfY - (isCompact ? 38 : 48), shelfW + 28, isCompact ? 80 : 102, 20);
    this.shelfGfx.lineStyle(2, 0xc89a47, 0.9);
    this.shelfGfx.strokeRoundedRect(shelfLeft - 14, shelfY - (isCompact ? 38 : 48), shelfW + 28, isCompact ? 80 : 102, 20);

    const stepX = shelfW / itemCount;
    const vialScale = isCompact ? 0.21 : 0.28;

    for (let i = 0; i < this.vialVisuals.length; i++) {
      const vv = this.vialVisuals[i];
      const x = shelfLeft + stepX * (i + 0.5);
      const y = shelfY;
      vv.homeX = x;
      vv.homeY = y;
      vv.container.setPosition(x, y);
      vv.sprite.setScale(vialScale);
      vv.formulaText.setPosition(0, isCompact ? 20 : 28).setFontSize(isCompact ? '11px' : '13px');
      vv.nameText.setPosition(0, isCompact ? 34 : 44).setFontSize(isCompact ? '10px' : '11px');
    }

    this.stirrerHomeX = shelfLeft + stepX * (itemCount - 0.5);
    this.stirrerHomeY = shelfY;
    if (this.stirrerAnimTimer <= 0) {
      this.stirrerContainer.setPosition(this.stirrerHomeX, this.stirrerHomeY);
    }
    this.stirrerSprite.setScale(isCompact ? 0.22 : 0.29);
    this.stirrerLabel.setPosition(0, isCompact ? 30 : 40).setFontSize(isCompact ? '10px' : '12px');
  }

  public startGame(): void {
    this.audio?.unlock();
    this.screen = 'playing';
    this.audio?.play('bell_chime', 0.45);
    this.hudCallbacks?.onStateChanged();
  }

  public selectBeaker(id: number): void {
    if (id < 0 || id >= this.beakers.length || !this.beakers[id].unlocked) return;
    this.activeBeakerId = id;
    this.hudCallbacks?.onStateChanged();
  }

  public setBeakerSkeleton(beakerId: number, skeletonId: SkeletonId): void {
    const beaker = this.beakers[beakerId];
    if (!beaker || !beaker.unlocked) return;
    beaker.skeletonId = skeletonId;
    beaker.attachedGroups = [null, null];
    beaker.esterified = false;
    beaker.esterBonus = false;
    beaker.stability = 100;
    beaker.separating = false;
    evaluateBeaker(beaker);
    this.audio?.play('clink', 0.5);
    this.hudCallbacks?.onStateChanged();
  }

  public clearBeaker(beakerId: number): void {
    const beaker = this.beakers[beakerId];
    if (!beaker || !beaker.unlocked) return;
    beaker.attachedGroups = [null, null];
    beaker.esterified = false;
    beaker.esterBonus = false;
    beaker.stability = 100;
    beaker.separating = false;
    evaluateBeaker(beaker);
    this.audio?.play('clink', 0.45);
    this.hudCallbacks?.onStateChanged();
  }

  public attachGroup(beakerId: number, siteIndex: number, groupId: FunctionalGroupId): void {
    const beaker = this.beakers[beakerId];
    if (!beaker || !beaker.unlocked || siteIndex < 0 || siteIndex > 1) return;

    beaker.attachedGroups[siteIndex] = groupId;
    beaker.esterified = false;
    beaker.esterBonus = false;
    beaker.stability = Math.max(beaker.stability, 82);
    beaker.separating = false;

    const present = beaker.attachedGroups.filter((g): g is FunctionalGroupId => g !== null);
    const unstableReason = checkUnstableCombo(beaker.skeletonId, present);

    if (unstableReason) {
      this.triggerFizzCloud(beakerId, unstableReason);
      return;
    }

    evaluateBeaker(beaker);
    this.audio?.play('attach', 0.65);

    const bv = this.beakerVisuals[beakerId];
    if (bv) {
      const col = FUNCTIONAL_GROUPS[groupId].colorHex;
      for (let i = 0; i < 6; i++) {
        this.spawnBubble(bv.worldX, bv.worldY, col);
      }
      if (beaker.matchedRecipeId) {
        const rec = getRecipeById(beaker.matchedRecipeId);
        if (rec) {
          this.spawnScentBurst(bv.worldX, bv.worldY, rec.ribbonColors, 3);
          this.spawnFloatingNote(bv.worldX, bv.worldY - bv.radius * 0.7, `${rec.scentName}!`, '#2c5a37');
        }
      }
    }

    this.hudCallbacks?.onStateChanged();
  }

  public catalyzeEster(beakerId: number): boolean {
    const beaker = this.beakers[beakerId];
    if (!beaker || !beaker.unlocked || !beaker.canEsterify) return false;

    // Transform -OH + -COOH into Esterification!
    beaker.esterified = true;
    beaker.esterBonus = true;
    beaker.attachedGroups = beaker.skeletonId === 'salicyl' ? ['OH', 'COO'] : ['COO', null];
    beaker.stability = 100;
    beaker.separating = false;
    evaluateBeaker(beaker);

    this.audio?.play('ester_shimmer', 0.75);
    const bv = this.beakerVisuals[beakerId];
    const rec = beaker.matchedRecipeId ? getRecipeById(beaker.matchedRecipeId) : null;
    if (bv) {
      const colors = rec ? rec.ribbonColors : [0xfae27a, 0xf7b977, 0xb8f0e4];
      this.spawnScentBurst(bv.worldX, bv.worldY, colors, 7);
      this.spawnFloatingNote(
        bv.worldX,
        bv.worldY - bv.radius * 0.85,
        rec ? `Esterified: ${rec.scentName}!` : 'Esterification!',
        '#8a5308'
      );
    }

    this.hudCallbacks?.onToast(
      rec
        ? `Esterification complete! ${rec.scentName} (${rec.chemicalName}) fills the studio with pastel scent ribbons!`
        : 'Esterification complete! Sweet ester aroma fills the greenhouse!'
    );
    this.hudCallbacks?.onStateChanged();
    return true;
  }

  public stirActiveBeaker(): void {
    // Prioritize any beaker currently separating, otherwise stir the active beaker
    const urgent = this.beakers.find((b) => b.unlocked && b.separating);
    this.stirBeaker(urgent ? urgent.id : this.activeBeakerId);
  }

  public stirBeaker(beakerId: number): void {
    const beaker = this.beakers[beakerId];
    if (!beaker || !beaker.unlocked) return;

    const wasSeparating = beaker.separating;
    const boost = 45 + this.upgrades.stirrerLevel * 20;
    beaker.stability = Math.min(100, beaker.stability + boost);
    if (beaker.stability >= 70) {
      beaker.separating = false;
    }

    this.stirrerTargetBeakerId = beakerId;
    this.stirrerAnimTimer = 0.55 - this.upgrades.stirrerLevel * 0.1;
    this.audio?.play('stir_swirl', 0.65);

    const bv = this.beakerVisuals[beakerId];
    if (bv) {
      for (let i = 0; i < 8; i++) {
        this.spawnBubble(bv.worldX, bv.worldY, 0xfff0b8);
      }
      if (wasSeparating) {
        this.spawnFloatingNote(bv.worldX, bv.worldY - bv.radius * 0.75, 'Rescued!', '#2f7a44');
      }
    }
    this.hudCallbacks?.onStateChanged();
  }

  public triggerFizzCloud(beakerId: number, reason: string): void {
    const beaker = this.beakers[beakerId];
    if (!beaker) return;
    beaker.attachedGroups = [null, null];
    beaker.esterified = false;
    beaker.esterBonus = false;
    beaker.stability = 100;
    beaker.separating = false;
    beaker.fizzing = true;
    beaker.fizzTimer = 0.9;
    evaluateBeaker(beaker);

    this.audio?.play('fizz_cloud', 0.7);
    const bv = this.beakerVisuals[beakerId];
    if (bv) {
      const fizzColors = [0xf7d8eb, 0xd4eefc, 0xfff3c4, 0xd8f5dc];
      for (let i = 0; i < 22; i++) {
        this.spawnBubble(
          bv.worldX + Phaser.Math.Between(-36, 36),
          bv.worldY + Phaser.Math.Between(-24, 24),
          fizzColors[i % fizzColors.length],
          true
        );
      }
      this.spawnFloatingNote(bv.worldX, bv.worldY - bv.radius * 0.7, 'FIZZ! Poof!', '#b84b68');
    }
    this.hudCallbacks?.onToast(reason);
    this.hudCallbacks?.onStateChanged();
  }

  public findMatchingOrderForBeaker(beakerId: number): OrderCard | undefined {
    const beaker = this.beakers[beakerId];
    if (!beaker || !beaker.matchedRecipeId) return undefined;
    return this.orders.find((o) => o.recipeId === beaker.matchedRecipeId);
  }

  public serveBeaker(beakerId: number): boolean {
    const order = this.findMatchingOrderForBeaker(beakerId);
    if (!order) return false;
    return this.serveOrder(order.uid, beakerId);
  }

  public serveOrder(orderUid?: string, preferredBeakerId?: number): boolean {
    let targetOrder: OrderCard | undefined;
    let targetBeaker: BeakerState | undefined;

    if (orderUid) {
      targetOrder = this.orders.find((o) => o.uid === orderUid);
      if (!targetOrder) return false;
      if (
        preferredBeakerId !== undefined &&
        this.beakers[preferredBeakerId]?.unlocked &&
        this.beakers[preferredBeakerId]?.matchedRecipeId === targetOrder.recipeId
      ) {
        targetBeaker = this.beakers[preferredBeakerId];
      } else {
        targetBeaker = this.beakers.find(
          (b) => b.unlocked && b.matchedRecipeId === targetOrder!.recipeId
        );
      }
    } else {
      for (const ord of this.orders) {
        const b = this.beakers.find((bk) => bk.unlocked && bk.matchedRecipeId === ord.recipeId);
        if (b) {
          targetOrder = ord;
          targetBeaker = b;
          break;
        }
      }
    }

    if (!targetOrder || !targetBeaker) return false;

    const recipe = getRecipeById(targetOrder.recipeId);
    if (!recipe) return false;

    const infuserMult = 1 + this.upgrades.infuserLevel * 0.25;
    const esterBonusCoins = targetBeaker.esterBonus ? 12 : 0;
    const earnedCoins = Math.round((recipe.rewardCoins + targetOrder.bonusCoins + esterBonusCoins) * infuserMult);
    const earnedRep = recipe.rewardRep + (targetOrder.isRushOrder ? 8 : 0);

    this.coins += earnedCoins;
    this.reputation += earnedRep;
    this.ordersCompleted += 1;

    // Celebration VFX + Golden glow + Bell chime!
    this.audio?.play('bell_chime', 0.78);
    const bv = this.beakerVisuals[targetBeaker.id];
    if (bv) {
      this.spawnScentBurst(bv.worldX, bv.worldY, recipe.ribbonColors, 8);
      this.spawnFloatingNote(
        bv.worldX,
        bv.worldY - bv.radius * 0.9,
        `+${earnedCoins} Coins!`,
        '#9c6508'
      );
      // Animate ornate perfume flacon rising out of the beaker
      const flacon = this.add
        .image(bv.worldX, bv.worldY, 'perfume_bottle')
        .setScale(0.18)
        .setDepth(28);
      this.tweens.add({
        targets: flacon,
        y: bv.worldY - 95,
        scale: 0.34,
        alpha: 0,
        duration: 900,
        ease: 'Cubic.easeOut',
        onComplete: () => flacon.destroy(),
      });
    }

    // Reset beaker cleanly for next craft
    targetBeaker.attachedGroups = [null, null];
    targetBeaker.esterified = false;
    targetBeaker.esterBonus = false;
    targetBeaker.stability = 100;
    targetBeaker.separating = false;
    evaluateBeaker(targetBeaker);

    // Remove fulfilled order and replace
    this.orders = this.orders.filter((o) => o.uid !== targetOrder!.uid);
    this.spawnOrder(this.fairActive);

    // Every 4 completed orders automatically invite an Autumn Harvest Fair!
    if (!this.fairActive && this.ordersCompleted > 0 && this.ordersCompleted % 4 === 0) {
      this.triggerAutumnFair();
    }

    persistSaveData(this.getSaveSnapshot());
    this.hudCallbacks?.onToast(
      `Delivered ${recipe.scentName} to ${targetOrder.customerName}! (+${earnedCoins} coins)`
    );
    this.hudCallbacks?.onStateChanged();
    return true;
  }

  public triggerAutumnFair(): void {
    if (this.fairActive) return;
    this.fairActive = true;
    this.fairTimeRemaining = 48;
    this.audio?.play('fair_horn', 0.7);

    // Add a timed rush order if fewer than 4 orders
    if (this.orders.length < 4) {
      this.spawnOrder(true);
    } else {
      // Upgrade an existing order to a rush order
      const target = this.orders[this.orders.length - 1];
      target.isRushOrder = true;
      target.maxTime = 42;
      target.timeRemaining = 42;
      target.bonusCoins = 24;
    }

    // Burst of autumn scent ribbons carried by the fair draft!
    const w = this.scale.width || 1280;
    const h = this.scale.height || 720;
    this.spawnScentBurst(w * 0.25, h * 0.42, [0xe89968, 0xf4c47a, 0xd96b52, 0xf5b0c4], 6);

    this.hudCallbacks?.onToast(
      'Autumn Harvest Fair has begun! Rush orders pay bonus coins while warm breezes carry aromas across the lab!'
    );
    this.hudCallbacks?.onStateChanged();
  }

  public buyUpgrade(key: 'beaker' | 'stirrer' | 'infuser'): boolean {
    if (key === 'beaker') {
      if (this.upgrades.beakerCount >= 3) return false;
      const cost = this.upgrades.beakerCount === 1 ? 60 : 140;
      if (this.coins < cost) return false;
      this.coins -= cost;
      this.upgrades.beakerCount += 1;
      this.beakers[this.upgrades.beakerCount - 1].unlocked = true;
      this.layoutAll();
      this.audio?.play('upgrade', 0.75);
      this.hudCallbacks?.onToast(`Unlocked Beaker #${this.upgrades.beakerCount}! Brew multiple scents at once!`);
    } else if (key === 'stirrer') {
      if (this.upgrades.stirrerLevel >= 2) return false;
      const cost = this.upgrades.stirrerLevel === 0 ? 50 : 110;
      if (this.coins < cost) return false;
      this.coins -= cost;
      this.upgrades.stirrerLevel += 1;
      this.audio?.play('upgrade', 0.75);
      this.hudCallbacks?.onToast(`Brass Stirrer upgraded to Tier ${this.upgrades.stirrerLevel + 1}!`);
    } else if (key === 'infuser') {
      if (this.upgrades.infuserLevel >= 2) return false;
      const cost = this.upgrades.infuserLevel === 0 ? 75 : 150;
      if (this.coins < cost) return false;
      this.coins -= cost;
      this.upgrades.infuserLevel += 1;
      this.audio?.play('upgrade', 0.75);
      this.hudCallbacks?.onToast(`Aromatic Infuser Tier ${this.upgrades.infuserLevel + 1}! Higher payouts & calmer brews!`);
    }

    persistSaveData(this.getSaveSnapshot());
    this.hudCallbacks?.onStateChanged();
    return true;
  }

  private spawnOrder(isRush: boolean, forcedRecipeId?: string): void {
    const activeIds = new Set(this.orders.map((o) => o.recipeId));
    let pool = RECIPES.filter((r) => !activeIds.has(r.id));
    if (isRush) {
      const autumnPool = pool.filter((r) => r.isAutumnSpecial || r.esterificationPath);
      if (autumnPool.length > 0) pool = autumnPool;
    }
    if (pool.length === 0) pool = RECIPES;

    const chosen = forcedRecipeId
      ? getRecipeById(forcedRecipeId) ?? pool[0]
      : pool[Math.floor(Math.random() * pool.length)];

    const customer = CUSTOMER_NAMES[(this.orderSeq + Math.floor(Math.random() * 3)) % CUSTOMER_NAMES.length];
    this.orders.push({
      uid: `ord_${this.orderSeq++}`,
      recipeId: chosen.id,
      customerName: customer,
      isRushOrder: isRush,
      maxTime: isRush ? 44 : 0,
      timeRemaining: isRush ? 44 : 0,
      bonusCoins: isRush ? 22 : 0,
    });
  }

  private spawnScentRibbon(x: number, y: number, color: number, fast = true): void {
    this.ribbons.push({
      x,
      y,
      vx: fast ? Phaser.Math.FloatBetween(26, 68) : Phaser.Math.FloatBetween(14, 30),
      vy: fast ? Phaser.Math.FloatBetween(-28, -8) : Phaser.Math.FloatBetween(-10, 6),
      phase: Math.random() * Math.PI * 2,
      freq: Phaser.Math.FloatBetween(0.03, 0.055),
      amp: Phaser.Math.FloatBetween(12, 26),
      length: Phaser.Math.FloatBetween(85, 165),
      color,
      alpha: 0.78,
      life: 0,
      maxLife: fast ? Phaser.Math.FloatBetween(3.2, 5.0) : Phaser.Math.FloatBetween(5.5, 8.0),
      width: Phaser.Math.FloatBetween(5, 10),
    });
  }

  private spawnScentBurst(x: number, y: number, colors: number[], count: number): void {
    for (let i = 0; i < count; i++) {
      this.spawnScentRibbon(
        x + Phaser.Math.Between(-28, 28),
        y + Phaser.Math.Between(-24, 24),
        colors[i % colors.length],
        true
      );
    }
  }

  private spawnBubble(x: number, y: number, color: number, large = false): void {
    this.bubbles.push({
      x,
      y,
      vx: Phaser.Math.FloatBetween(large ? -45 : -18, large ? 45 : 18),
      vy: Phaser.Math.FloatBetween(large ? -95 : -42, large ? -38 : -16),
      r: large ? Phaser.Math.FloatBetween(7, 16) : Phaser.Math.FloatBetween(3, 7),
      color,
      alpha: 0.9,
      life: 0,
      maxLife: large ? Phaser.Math.FloatBetween(0.65, 1.15) : Phaser.Math.FloatBetween(0.4, 0.8),
    });
  }

  private spawnFloatingNote(x: number, y: number, msg: string, color: string): void {
    const txt = this.add
      .text(x, y, msg, {
        fontFamily: '"Spectral", Georgia, serif',
        fontSize: '18px',
        color,
        stroke: '#fffaf0',
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(29);
    this.floatingNotes.push({ x, y, text: txt, life: 0, maxLife: 1.35 });
  }

  public setPaused(paused: boolean): void {
    this.simPaused = paused;
  }

  public stepSimulation(dt: number): void {
    if (this.simPaused) return;
    this.elapsedTime += dt;

    // Gentle herb sway
    const sway = Math.sin(this.elapsedTime * 1.4) * 3.5;
    this.herbLeft?.setAngle(sway);
    this.herbRight?.setAngle(-sway * 0.9);

    // Ambient pastel scent wisps
    this.ambientRibbonTimer -= dt;
    if (this.ambientRibbonTimer <= 0) {
      this.ambientRibbonTimer = this.fairActive ? 0.65 : 2.1;
      const w = this.scale.width || 1280;
      const h = this.scale.height || 720;
      const palette = this.fairActive
        ? [0xe89968, 0xf4c47a, 0xd96b52, 0xf5d6a7]
        : [0xb8f0e4, 0xf7ddb2, 0xd5b3f2, 0xf5b0c4];
      this.spawnScentRibbon(
        this.fairActive ? w * 0.12 : w * 0.28 + Math.random() * w * 0.44,
        h * 0.22 + Math.random() * h * 0.4,
        palette[Math.floor(Math.random() * palette.length)],
        false
      );
    }

    // Gameplay timers only advance while playing
    if (this.screen === 'playing') {
      // Autumn Harvest Fair timer
      if (this.fairActive) {
        this.fairTimeRemaining -= dt;
        if (this.fairTimeRemaining <= 0) {
          this.fairActive = false;
          this.fairTimeRemaining = 0;
          this.fairCooldown = 36;
          this.hudCallbacks?.onToast('The Autumn Harvest Fair winds settle down. Great crafting!');
          this.hudCallbacks?.onStateChanged();
        }
      } else {
        this.fairCooldown -= dt;
        if (this.fairCooldown <= 0) {
          this.triggerAutumnFair();
        }
      }

      // Rush order countdowns
      let ordersDirty = false;
      for (let i = this.orders.length - 1; i >= 0; i--) {
        const o = this.orders[i];
        if (o.isRushOrder) {
          o.timeRemaining -= dt;
          ordersDirty = true;
          if (o.timeRemaining <= 0) {
            this.orders.splice(i, 1);
            this.spawnOrder(this.fairActive);
            this.hudCallbacks?.onToast(`${o.customerName}'s rush order drifted away — a new guest arrived!`);
          }
        }
      }

      // Compound separation mechanic (rescued by Emergency Stirrer!)
      this.separationCheckTimer -= dt;
      const sepInterval = 9.5 + this.upgrades.infuserLevel * 3.5;
      if (this.separationCheckTimer <= 0) {
        this.separationCheckTimer = this.fairActive ? sepInterval * 0.72 : sepInterval;
        const candidates = this.beakers.filter(
          (b) =>
            b.unlocked &&
            !b.separating &&
            b.attachedGroups.some((g) => g !== null)
        );
        if (candidates.length > 0) {
          const pick = candidates[Math.floor(Math.random() * candidates.length)];
          pick.separating = true;
          this.hudCallbacks?.onToast(
            `Beaker #${pick.id + 1} is separating! Stir it (Space) before it fizzes out!`
          );
          ordersDirty = true;
        }
      }

      for (const b of this.beakers) {
        if (!b.unlocked) continue;
        if (b.fizzing) {
          b.fizzTimer -= dt;
          if (b.fizzTimer <= 0) b.fizzing = false;
        }
        if (b.separating) {
          const drainRate = Math.max(4.5, 9.5 - this.upgrades.infuserLevel * 1.8);
          b.stability = Math.max(0, b.stability - drainRate * dt);
          ordersDirty = true;
          if (b.stability <= 0) {
            this.triggerFizzCloud(
              b.id,
              `Beaker #${b.id + 1} separated and fizzed over! Use the Stirrer next time.`
            );
          }
        }
      }

      if (ordersDirty && Math.floor(this.elapsedTime * 4) !== Math.floor((this.elapsedTime - dt) * 4)) {
        this.hudCallbacks?.onStateChanged();
      }
    }

    // Stirrer swirl animation
    if (this.stirrerAnimTimer > 0) {
      this.stirrerAnimTimer -= dt;
      const bv = this.beakerVisuals[this.stirrerTargetBeakerId];
      if (bv && this.stirrerAnimTimer > 0) {
        const angle = this.elapsedTime * 16;
        this.stirrerContainer.setPosition(
          bv.worldX + Math.cos(angle) * 26,
          bv.worldY + Math.sin(angle) * 20 - 12
        );
        this.stirrerSprite.setAngle(Math.sin(angle) * 18);
        this.stirrerLabel.setVisible(false);
      } else {
        this.stirrerContainer.setPosition(this.stirrerHomeX, this.stirrerHomeY);
        this.stirrerSprite.setAngle(0);
        this.stirrerLabel.setVisible(true);
      }
    }

    // Update ribbons (with Autumn Harvest Fair draft wind!)
    const windBoost = this.fairActive ? 115 : 0;
    for (let i = this.ribbons.length - 1; i >= 0; i--) {
      const r = this.ribbons[i];
      r.life += dt;
      if (r.life >= r.maxLife) {
        this.ribbons.splice(i, 1);
        continue;
      }
      r.x += (r.vx + windBoost) * dt;
      r.y += r.vy * dt + Math.sin(this.elapsedTime * 2.5 + r.phase) * 12 * dt;
    }

    // Update bubbles
    for (let i = this.bubbles.length - 1; i >= 0; i--) {
      const b = this.bubbles[i];
      b.life += dt;
      if (b.life >= b.maxLife) {
        this.bubbles.splice(i, 1);
        continue;
      }
      b.x += (b.vx + (this.fairActive ? 28 : 0)) * dt;
      b.y += b.vy * dt;
    }

    // Update draft streaks
    const w = this.scale.width || 1280;
    for (const d of this.draftStreaks) {
      d.x += (this.fairActive ? d.speed * 2.1 : d.speed * 0.35) * dt;
      if (d.x - d.len > w + 40) {
        d.x = -d.len;
        d.y = 80 + Math.random() * Math.max(200, (this.scale.height || 720) - 220);
      }
    }

    // Update floating notes
    for (let i = this.floatingNotes.length - 1; i >= 0; i--) {
      const n = this.floatingNotes[i];
      n.life += dt;
      if (n.life >= n.maxLife) {
        n.text.destroy();
        this.floatingNotes.splice(i, 1);
        continue;
      }
      n.text.y -= 28 * dt;
      n.text.setAlpha(1 - n.life / n.maxLife);
    }

    this.renderDynamicVisuals();
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }

  private renderDynamicVisuals(): void {
    // 1. Draft currents during Autumn Harvest Fair
    this.draftGfx.clear();
    if (this.fairActive) {
      for (const d of this.draftStreaks) {
        this.draftGfx.lineStyle(2.5, 0xffe4a8, d.alpha * 1.4);
        this.draftGfx.beginPath();
        this.draftGfx.moveTo(d.x, d.y);
        this.draftGfx.lineTo(d.x + d.len, d.y - 14);
        this.draftGfx.strokePath();
      }
    }

    // 2. Beakers (liquid, halo, skeletal chemistry diagram, attachment sockets, contextual action button)
    for (const bv of this.beakerVisuals) {
      const b = this.beakers[bv.id];
      if (!b.unlocked) continue;
      const r = bv.radius;
      const isSelected = bv.id === this.activeBeakerId;
      const matchingOrder = this.findMatchingOrderForBeaker(bv.id);

      // Halo & stability arc
      bv.haloGfx.clear();
      if (matchingOrder) {
        const pulse = 0.45 + 0.3 * Math.sin(this.elapsedTime * 5);
        bv.haloGfx.lineStyle(6, 0xf5cb5c, pulse);
        bv.haloGfx.strokeCircle(0, 0, r + 10);
      } else if (isSelected) {
        bv.haloGfx.lineStyle(3.5, 0xf2d179, 0.85);
        bv.haloGfx.strokeCircle(0, 0, r + 8);
      }

      if (b.separating) {
        const warnPulse = 0.55 + 0.45 * Math.sin(this.elapsedTime * 11);
        bv.haloGfx.lineStyle(6, 0xe86f2c, warnPulse);
        const startAng = -Math.PI / 2;
        const endAng = startAng + (Math.PI * 2 * b.stability) / 100;
        bv.haloGfx.beginPath();
        bv.haloGfx.arc(0, 0, r + 13, startAng, endAng, false);
        bv.haloGfx.strokePath();
      }

      // Liquid interior
      bv.liquidGfx.clear();
      bv.liquidGfx.fillStyle(b.liquidColor, b.attachedGroups.some((g) => g !== null) ? 0.62 : 0.32);
      bv.liquidGfx.fillCircle(0, 0, r * 0.78);
      // Gentle swirling highlight
      const swirlAngle = this.elapsedTime * (b.separating ? 3.5 : 1.2) + bv.id;
      bv.liquidGfx.lineStyle(2.5, 0xffffff, 0.32);
      bv.liquidGfx.beginPath();
      bv.liquidGfx.arc(0, 0, r * 0.58, swirlAngle, swirlAngle + 1.4, false);
      bv.liquidGfx.strokePath();

      // Organic Carbon Skeleton Diagram
      const skel = SKELETONS[b.skeletonId];
      const molScale = r * 0.72;
      bv.molGfx.clear();

      // Draw bonds
      for (const bond of skel.bonds) {
        const n1 = skel.nodes[bond.from];
        const n2 = skel.nodes[bond.to];
        const x1 = n1.x * molScale;
        const y1 = n1.y * molScale;
        const x2 = n2.x * molScale;
        const y2 = n2.y * molScale;

        bv.molGfx.lineStyle(3, 0x3b2a19, 0.9);
        bv.molGfx.beginPath();
        bv.molGfx.moveTo(x1, y1);
        bv.molGfx.lineTo(x2, y2);
        bv.molGfx.strokePath();

        if (bond.double) {
          const dx = x2 - x1;
          const dy = y2 - y1;
          const len = Math.hypot(dx, dy) || 1;
          const nx = (-dy / len) * 4.5;
          const ny = (dx / len) * 4.5;
          bv.molGfx.lineStyle(1.8, 0x7a5628, 0.85);
          bv.molGfx.beginPath();
          bv.molGfx.moveTo(x1 + nx, y1 + ny);
          bv.molGfx.lineTo(x2 + nx, y2 + ny);
          bv.molGfx.strokePath();
        }
      }

      // Draw carbon nodes
      for (const node of skel.nodes) {
        const nx = node.x * molScale;
        const ny = node.y * molScale;
        bv.molGfx.fillStyle(0x4b3520, 0.92);
        bv.molGfx.fillCircle(nx, ny, 3.8);
      }

      // Draw bond connectors & interactive Attachment Sites
      const anchorNode = skel.nodes[Math.min(skel.nodes.length - 1, 2)];
      for (let s = 0; s < skel.sites.length; s++) {
        const site = skel.sites[s];
        const sx = site.x * molScale;
        const sy = site.y * molScale;
        const attached = b.attachedGroups[s];

        // Dashed/solid bond connector from skeleton to site
        bv.molGfx.lineStyle(2.2, attached ? 0x3b2a19 : 0x99743a, attached ? 0.9 : 0.65);
        bv.molGfx.beginPath();
        bv.molGfx.moveTo(anchorNode.x * molScale, anchorNode.y * molScale);
        bv.molGfx.lineTo(sx, sy);
        bv.molGfx.strokePath();

        const sockR = Math.max(17, r * 0.22);
        if (attached) {
          const gDef = FUNCTIONAL_GROUPS[attached];
          bv.molGfx.fillStyle(gDef.colorHex, 0.95);
          bv.molGfx.fillCircle(sx, sy, sockR);
          bv.molGfx.lineStyle(2.5, 0xfff8ea, 0.95);
          bv.molGfx.strokeCircle(sx, sy, sockR);
          bv.siteBadges[s].setText(gDef.formula).setColor('#23160a').setFontSize(r < 72 ? '10px' : '12px');
        } else {
          const pulse = this.selectedGroupId ? 0.55 + 0.45 * Math.sin(this.elapsedTime * 6) : 0.7;
          bv.molGfx.fillStyle(0xfff8ea, 0.85);
          bv.molGfx.fillCircle(sx, sy, sockR);
          bv.molGfx.lineStyle(2.2, this.selectedGroupId ? 0xd99b2e : 0x9c763a, pulse);
          bv.molGfx.strokeCircle(sx, sy, sockR);
          bv.siteBadges[s].setText('+').setColor('#7d5921').setFontSize('16px');
        }

        bv.siteZones[s].setPosition(sx, sy);
        bv.siteBadges[s].setPosition(sx, sy);
        const labelOffsetY = s === 0 ? -(sockR + 9) : sockR + 9;
        bv.siteLabels[s]
          .setPosition(sx, sy + labelOffsetY)
          .setText(site.label)
          .setVisible(!attached);
      }

      // Contextual Action Pill underneath beaker
      bv.actionBtnBg.clear();
      if (b.separating) {
        bv.actionMode = 'stir';
        bv.actionBtnBg.fillStyle(0xf29f4b, 0.96);
        bv.actionBtnBg.fillRoundedRect(-74, r + 8, 148, 30, 14);
        bv.actionBtnBg.lineStyle(2, 0x8a3d0a, 1);
        bv.actionBtnBg.strokeRoundedRect(-74, r + 8, 148, 30, 14);
        bv.actionBtnText.setText('Separating! Stir!').setColor('#2b1102').setVisible(true);
      } else if (b.canEsterify) {
        bv.actionMode = 'esterify';
        bv.actionBtnBg.fillStyle(0xf5cf6b, 0.98);
        bv.actionBtnBg.fillRoundedRect(-78, r + 8, 156, 30, 14);
        bv.actionBtnBg.lineStyle(2, 0x7d5514, 1);
        bv.actionBtnBg.strokeRoundedRect(-78, r + 8, 156, 30, 14);
        bv.actionBtnText.setText('Catalyze Ester! (E)').setColor('#2b1905').setVisible(true);
      } else if (matchingOrder) {
        bv.actionMode = 'serve';
        bv.actionBtnBg.fillStyle(0x4b8759, 0.98);
        bv.actionBtnBg.fillRoundedRect(-76, r + 8, 152, 30, 14);
        bv.actionBtnBg.lineStyle(2, 0xf2d179, 1);
        bv.actionBtnBg.strokeRoundedRect(-76, r + 8, 152, 30, 14);
        bv.actionBtnText.setText('Bottle & Serve!').setColor('#fffaf0').setVisible(true);
      } else {
        bv.actionMode = 'none';
        bv.actionBtnText.setVisible(false);
      }
    }

    // 3. Reagent vial selection halos
    for (const vv of this.vialVisuals) {
      vv.ringGfx.clear();
      if (this.selectedGroupId === vv.groupId) {
        vv.ringGfx.fillStyle(0xf5d47a, 0.35);
        vv.ringGfx.fillCircle(0, -6, 34);
        vv.ringGfx.lineStyle(2.5, 0xffe8a3, 0.95);
        vv.ringGfx.strokeCircle(0, -6, 34);
      }
    }

    // 4. Stirrer urgency pulse
    this.stirrerRing.clear();
    const anySeparating = this.beakers.some((b) => b.unlocked && b.separating);
    if (anySeparating) {
      const p = 0.5 + 0.5 * Math.sin(this.elapsedTime * 10);
      this.stirrerRing.fillStyle(0xf29f4b, 0.38 * p);
      this.stirrerRing.fillCircle(0, -6, 36);
      this.stirrerRing.lineStyle(3, 0xffd27d, p);
      this.stirrerRing.strokeCircle(0, -6, 36);
    }

    // 5. Pastel Scent Ribbons
    this.ribbonGfx.clear();
    for (const r of this.ribbons) {
      const t = r.life / r.maxLife;
      const fade = t < 0.15 ? t / 0.15 : t > 0.72 ? (1 - t) / 0.28 : 1;
      const alpha = r.alpha * Math.max(0, fade);

      // Soft outer glow
      this.ribbonGfx.lineStyle(r.width * 2.1, r.color, alpha * 0.24);
      this.drawRibbonPath(r);

      // Crisp pastel core
      this.ribbonGfx.lineStyle(r.width, r.color, alpha * 0.78);
      this.drawRibbonPath(r);
    }

    // 6. Effervescent Fizz & Sparkle Bubbles
    this.fizzGfx.clear();
    for (const b of this.bubbles) {
      const alpha = b.alpha * (1 - b.life / b.maxLife);
      this.fizzGfx.fillStyle(b.color, alpha);
      this.fizzGfx.fillCircle(b.x, b.y, b.r);
      this.fizzGfx.lineStyle(1.5, 0xffffff, alpha * 0.8);
      this.fizzGfx.strokeCircle(b.x, b.y, b.r);
    }
  }

  private drawRibbonPath(r: ScentRibbon): void {
    const segs = 12;
    this.ribbonGfx.beginPath();
    for (let i = 0; i <= segs; i++) {
      const f = i / segs;
      const px = r.x - f * r.length;
      const py = r.y + Math.sin(r.phase + f * 6.2 + this.elapsedTime * 3.2) * r.amp * (0.4 + 0.6 * f);
      if (i === 0) {
        this.ribbonGfx.moveTo(px, py);
      } else {
        this.ribbonGfx.lineTo(px, py);
      }
    }
    this.ribbonGfx.strokePath();
  }

  public getPublicState(): GamePublicState {
    const activeBv = this.beakerVisuals[this.activeBeakerId];
    return {
      screen: this.screen,
      score: this.coins + this.reputation * 5,
      coins: this.coins,
      reputation: this.reputation,
      ordersCompleted: this.ordersCompleted,
      lives: 3,
      activeBeakerId: this.activeBeakerId,
      fairActive: this.fairActive,
      fairTimeRemaining: Math.ceil(this.fairTimeRemaining),
      beakerCount: this.upgrades.beakerCount,
      orderCount: this.orders.length,
      player: {
        x: Math.round(activeBv?.worldX ?? 640),
        y: Math.round(activeBv?.worldY ?? 360),
      },
    };
  }
}
