import Phaser from 'phaser';
import {
  BASE_CRYO_RATE,
  BASE_HEAT_RATE,
  BELT_LEFT_X,
  BELT_RIGHT_X,
  BOIL_TEMP,
  CHAMBER_XS,
  DESIGN_H,
  DESIGN_W,
  FLAVOR_LIST,
  FLAVORS,
  getMatterState,
  getRoundConfig,
  getStateColorHex,
  getStateColorNum,
  LANE_CONFIGS,
  MAX_TEMP,
  MELT_TEMP,
  MIN_TEMP,
  PIPE_X,
  SUPER_HEAT_RATE,
  TURBO_CRYO_RATE,
} from '../config';
import { getCachedSave, persistSave, registerAutoSave } from '../platform';
import { audioManager } from '../systems/AudioManager';
import { DeviceType, EngineerMood, FlavorId, MatterState, OrderTicket, RoundConfig, ScreenName } from '../types';

interface ChamberSlotObj {
  id: string;
  laneIndex: number;
  slotIndex: number;
  x: number;
  y: number;
  device: DeviceType | null;
  frameGfx: Phaser.GameObjects.Graphics;
  effectGfx: Phaser.GameObjects.Graphics;
  deviceSprite: Phaser.GameObjects.Image | null;
  removeBtn: Phaser.GameObjects.Container | null;
  hitZone: Phaser.GameObjects.Zone;
}

interface IngredientObj {
  id: number;
  laneIndex: number;
  flavor: FlavorId;
  x: number;
  y: number;
  temp: number;
  state: MatterState;
  jammed: boolean;
  jamTimer: number;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Sprite;
  molGfx: Phaser.GameObjects.Graphics;
  tempPill: Phaser.GameObjects.Text;
  flavorDot: Phaser.GameObjects.Arc;
  jamBadge: Phaser.GameObjects.Container;
  jamRingGfx: Phaser.GameObjects.Graphics;
  hitZone: Phaser.GameObjects.Zone;
  phaseTime: number;
}

interface FloatingFx {
  obj: Phaser.GameObjects.Text | Phaser.GameObjects.Arc;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  scaleGrow?: number;
}

export class FactoryScene extends Phaser.Scene {
  // Display containers
  private bg!: Phaser.GameObjects.Image;
  private stage!: Phaser.GameObjects.Container;
  private beltLayer!: Phaser.GameObjects.Container;
  private chamberLayer!: Phaser.GameObjects.Container;
  private ingredientLayer!: Phaser.GameObjects.Container;
  private fxLayer!: Phaser.GameObjects.Container;
  private hudLayer!: Phaser.GameObjects.Container;
  private modalLayer!: Phaser.GameObjects.Container;

  // Dynamic graphics
  private beltGfx!: Phaser.GameObjects.Graphics;
  private spurtOverlayGfx!: Phaser.GameObjects.Graphics;
  private spurtBanner!: Phaser.GameObjects.Container;
  private spurtBannerText!: Phaser.GameObjects.Text;
  private spurtBarFill!: Phaser.GameObjects.Graphics;
  private hintText!: Phaser.GameObjects.Text;

  // HUD text elements
  private roundText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private starsText!: Phaser.GameObjects.Text;
  private heartsText!: Phaser.GameObjects.Text;
  private progressText!: Phaser.GameObjects.Text;
  private muteLabel!: Phaser.GameObjects.Text;
  private ticketContainer!: Phaser.GameObjects.Container;

  // Engineer mascot
  private engineerSprite!: Phaser.GameObjects.Sprite;
  private speechText!: Phaser.GameObjects.Text;
  private engineerMood: EngineerMood = 'idle';
  private engineerMoodTimer = 0;

  // Tool dock
  private heatCountText!: Phaser.GameObjects.Text;
  private cryoCountText!: Phaser.GameObjects.Text;
  private cryoTitleText!: Phaser.GameObjects.Text;
  private cryoDockIcon!: Phaser.GameObjects.Image;
  private heatCardBg!: Phaser.GameObjects.Graphics;
  private cryoCardBg!: Phaser.GameObjects.Graphics;

  // Drag / select state
  private draggingDevice: { type: DeviceType; fromSlot: ChamberSlotObj | null; ghost: Phaser.GameObjects.Image } | null = null;
  private selectedDockDevice: DeviceType | null = null;

  // Simulation state
  private screenState: ScreenName = 'playing';
  private paused = false;
  private helpOpen = false;
  private score = 0;
  private highScore = 0;
  private stars = 0;
  private lives = 3;
  private round = 1;
  private roundCfg: RoundConfig = getRoundConfig(1);
  private ordersCompleted = 0;
  private totalOrdersFulfilled = 0;

  // Upgrades & pools
  private turboFans = false;
  private superCoils = false;
  private heatPool = 3;
  private cryoPool = 3;

  // Entities
  private slots: ChamberSlotObj[] = [];
  private ingredients: IngredientObj[] = [];
  private orders: OrderTicket[] = [];
  private floatingFx: FloatingFx[] = [];
  private pipeSprites: Phaser.GameObjects.Image[] = [];
  private nextEntityId = 1;
  private nextOrderId = 1;

  // Timers
  private elapsed = 0;
  private beltOffset = 0;
  private spawnTimer = 0.8;
  private spurtCooldown = 18;
  private spurtActive = false;
  private spurtDuration = 0;
  private hasPlacedAnyDevice = false;

  // Stage transform cache for pointer coordinate conversion
  private stageScale = 1;
  private stageOffsetX = 0;
  private stageOffsetY = 0;

  // Cleanup handles
  private unsubAutoSave?: () => void;

  constructor() {
    super({ key: 'FactoryScene' });
  }

  public init(): void {
    this.screenState = 'playing';
    this.paused = false;
    this.helpOpen = false;
    this.score = 0;
    this.highScore = getCachedSave().highScore;
    this.stars = 0;
    this.lives = 3;
    this.round = 1;
    this.roundCfg = getRoundConfig(1);
    this.ordersCompleted = 0;
    this.totalOrdersFulfilled = 0;
    this.turboFans = false;
    this.superCoils = false;
    this.heatPool = 3;
    this.cryoPool = 3;

    this.slots = [];
    this.ingredients = [];
    this.orders = [];
    this.floatingFx = [];
    this.pipeSprites = [];
    this.draggingDevice = null;
    this.selectedDockDevice = null;

    this.elapsed = 0;
    this.beltOffset = 0;
    this.spawnTimer = 0.85;
    this.spurtCooldown = 20;
    this.spurtActive = false;
    this.spurtDuration = 0;
    this.engineerMood = 'idle';
    this.engineerMoodTimer = 0;
    this.hasPlacedAnyDevice = false;
  }

  public create(): void {
    this.cameras.main.setBackgroundColor('#2b1a12');
    audioManager.ensureBgm(this);

    // Full-bleed background
    this.bg = this.add.image(0, 0, 'factory_bg').setOrigin(0.5);

    // Logical 1280x720 stage
    this.stage = this.add.container(0, 0);
    this.beltLayer = this.add.container(0, 0);
    this.chamberLayer = this.add.container(0, 0);
    this.ingredientLayer = this.add.container(0, 0);
    this.fxLayer = this.add.container(0, 0);
    this.hudLayer = this.add.container(0, 0);
    this.modalLayer = this.add.container(0, 0);
    this.stage.add([
      this.beltLayer,
      this.chamberLayer,
      this.ingredientLayer,
      this.fxLayer,
      this.hudLayer,
      this.modalLayer,
    ]);

    this.buildPlayfield();
    this.buildTopHud();
    this.buildBottomDock();
    this.buildSpurtBanner();

    // Seed initial customer orders
    this.refillOrders();
    this.renderOrderTickets();
    this.updateHud();

    // Global pointer listeners for drag-and-drop
    const onPointerMove = (ptr: Phaser.Input.Pointer) => this.handlePointerMove(ptr);
    const onPointerUp = (ptr: Phaser.Input.Pointer) => this.handlePointerUp(ptr);
    this.input.on('pointermove', onPointerMove);
    this.input.on('pointerup', onPointerUp);

    // Responsive layout
    this.applyLayout(this.scale.width, this.scale.height);
    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.applyLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);

    // Auto-save high score
    this.unsubAutoSave = registerAutoSave(() => ({
      highScore: Math.max(this.highScore, this.score),
      bestRound: Math.max(getCachedSave().bestRound, this.round),
      muted: audioManager.isMuted(),
    }));

    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      this.input.off('pointermove', onPointerMove);
      this.input.off('pointerup', onPointerUp);
      if (this.unsubAutoSave) {
        this.unsubAutoSave();
        this.unsubAutoSave = undefined;
      }
    });

    this.sayEngineer('Drag Heat Lamps & Cryo-Fans onto chambers!', 'idle', 6);
    this.syncGameHandle();
  }

  private toStagePoint(ptr: Phaser.Input.Pointer): { x: number; y: number } {
    return {
      x: (ptr.x - this.stageOffsetX) / this.stageScale,
      y: (ptr.y - this.stageOffsetY) / this.stageScale,
    };
  }

  private applyLayout(w: number, h: number): void {
    const bgScale = Math.max(w / this.bg.width, h / this.bg.height);
    this.bg.setPosition(w / 2, h / 2).setScale(bgScale);

    this.stageScale = Math.min(w / DESIGN_W, h / DESIGN_H);
    this.stageOffsetX = (w - DESIGN_W * this.stageScale) / 2;
    this.stageOffsetY = (h - DESIGN_H * this.stageScale) / 2;
    this.stage.setScale(this.stageScale);
    this.stage.setPosition(this.stageOffsetX, this.stageOffsetY);
  }

  // ---------------------------------------------------------------------------
  // BUILD PLAYFIELD (Conveyors, Dispensers, Chambers, Exit Pipes)
  // ---------------------------------------------------------------------------
  private buildPlayfield(): void {
    // Subtle dark-warm glass panel behind conveyors so belts & ingredients pop cleanly
    const backPlate = this.add.graphics();
    backPlate.fillStyle(0x2d1b12, 0.52);
    backPlate.fillRoundedRect(130, 128, 1118, 424, 24);
    backPlate.lineStyle(3, 0xd49a5a, 0.7);
    backPlate.strokeRoundedRect(130, 128, 1118, 424, 24);
    this.beltLayer.add(backPlate);

    // Animated conveyor belt graphics
    this.beltGfx = this.add.graphics();
    this.beltLayer.add(this.beltGfx);

    // Spurt heat wash overlay
    this.spurtOverlayGfx = this.add.graphics();
    this.fxLayer.add(this.spurtOverlayGfx);

    // Per-lane dispensers, exit pipes, and thermal chamber slots
    for (const lane of LANE_CONFIGS) {
      // Brass dispenser nozzle on the left
      const disp = this.add.graphics();
      disp.fillStyle(0x8c5327, 1);
      disp.fillRoundedRect(142, lane.y - 34, 66, 68, 12);
      disp.lineStyle(3, 0x3b1f0e, 1);
      disp.strokeRoundedRect(142, lane.y - 34, 66, 68, 12);
      disp.fillStyle(0xe8a855, 1);
      disp.fillRoundedRect(194, lane.y - 24, 16, 48, 4);
      disp.fillStyle(lane.accentColor, 0.9);
      disp.fillCircle(172, lane.y, 10);
      disp.lineStyle(2, 0x2b160c, 1);
      disp.strokeCircle(172, lane.y, 10);
      this.beltLayer.add(disp);

      // Exit pipe sprite on the right
      const pipe = this.add.image(PIPE_X, lane.y - 6, lane.pipeKey).setScale(0.47).setOrigin(0.5);
      this.pipeSprites.push(pipe);
      this.beltLayer.add(pipe);

      // Clear diegetic pipe sign underneath/beside pipe
      const badgeBg = this.add.graphics();
      badgeBg.fillStyle(0x28160d, 0.94);
      badgeBg.fillRoundedRect(PIPE_X - 70, lane.y + 32, 140, 28, 8);
      badgeBg.lineStyle(2, lane.accentColor, 1);
      badgeBg.strokeRoundedRect(PIPE_X - 70, lane.y + 32, 140, 28, 8);
      const badgeTxt = this.add
        .text(PIPE_X, lane.y + 46, `${lane.shortLabel} ${lane.rangeText}`, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '15px',
          color: lane.accentHex,
        })
        .setOrigin(0.5);
      this.beltLayer.add([badgeBg, badgeTxt]);

      // Two thermal chamber slots per lane
      CHAMBER_XS.forEach((cx, sIdx) => {
        const frameGfx = this.add.graphics();
        const effectGfx = this.add.graphics();
        const hitZone = this.add.zone(cx, lane.y - 10, 158, 114).setInteractive({ useHandCursor: true });

        const slot: ChamberSlotObj = {
          id: `L${lane.index}_S${sIdx}`,
          laneIndex: lane.index,
          slotIndex: sIdx,
          x: cx,
          y: lane.y,
          device: null,
          frameGfx,
          effectGfx,
          deviceSprite: null,
          removeBtn: null,
          hitZone,
        };

        hitZone.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
          audioManager.unlockAndStartBgm(this);
          if (this.screenState !== 'playing' || this.paused) return;

          if (this.selectedDockDevice) {
            this.tryPlaceDeviceInSlot(this.selectedDockDevice, slot, null);
            this.selectedDockDevice = null;
            this.refreshDockSelectionVisuals();
            return;
          }

          if (slot.device) {
            // Start dragging the placed device to reposition or remove it
            const devType = slot.device;
            const ghostKey = devType === 'heat' ? 'heat_lamp' : this.turboFans ? 'turbo_fan' : 'cryo_fan';
            const pt = this.toStagePoint(ptr);
            const ghost = this.add.image(pt.x, pt.y, ghostKey).setScale(0.36).setAlpha(0.92);
            this.fxLayer.add(ghost);
            if (slot.deviceSprite) slot.deviceSprite.setAlpha(0.25);
            this.draggingDevice = { type: devType, fromSlot: slot, ghost };
            this.redrawAllSlots();
          }
        });

        this.chamberLayer.add([frameGfx, effectGfx, hitZone]);
        this.slots.push(slot);
      });
    }

    // Gentle starter hint above first chamber until player places first device
    this.hintText = this.add
      .text(CHAMBER_XS[0], 132, '↓ Drop Heat Lamp or Cryo-Fan in any chamber! ↓', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '16px',
        color: '#ffe8b8',
        backgroundColor: '#3b2113',
        padding: { x: 10, y: 4 },
      })
      .setOrigin(0.5);
    this.fxLayer.add(this.hintText);

    this.redrawAllSlots();
  }

  private redrawAllSlots(): void {
    const highlightEmpty = Boolean(this.draggingDevice || this.selectedDockDevice);

    for (const slot of this.slots) {
      slot.frameGfx.clear();
      const left = slot.x - 74;
      const top = slot.y - 62;
      const w = 148;
      const h = 104;

      if (slot.device === 'heat') {
        slot.frameGfx.fillStyle(0xff8c2b, 0.22);
        slot.frameGfx.fillRoundedRect(left, top, w, h, 14);
        slot.frameGfx.lineStyle(3.5, 0xffa63b, 0.95);
        slot.frameGfx.strokeRoundedRect(left, top, w, h, 14);
      } else if (slot.device === 'cryo') {
        slot.frameGfx.fillStyle(0x4dd0e1, 0.22);
        slot.frameGfx.fillRoundedRect(left, top, w, h, 14);
        slot.frameGfx.lineStyle(3.5, this.turboFans ? 0x80f7ff : 0x4dd0e1, 0.95);
        slot.frameGfx.strokeRoundedRect(left, top, w, h, 14);
      } else {
        slot.frameGfx.fillStyle(0x1f120b, highlightEmpty ? 0.42 : 0.25);
        slot.frameGfx.fillRoundedRect(left, top, w, h, 14);
        slot.frameGfx.lineStyle(highlightEmpty ? 3.5 : 2, highlightEmpty ? 0xffd166 : 0xc7955b, highlightEmpty ? 0.95 : 0.55);
        slot.frameGfx.strokeRoundedRect(left, top, w, h, 14);
      }
    }
  }

  private setSlotDeviceVisual(slot: ChamberSlotObj): void {
    if (slot.deviceSprite) {
      slot.deviceSprite.destroy();
      slot.deviceSprite = null;
    }
    if (slot.removeBtn) {
      slot.removeBtn.destroy();
      slot.removeBtn = null;
    }

    if (!slot.device) {
      this.redrawAllSlots();
      return;
    }

    const texKey = slot.device === 'heat' ? 'heat_lamp' : this.turboFans ? 'turbo_fan' : 'cryo_fan';
    const spr = this.add.image(slot.x, slot.y - 36, texKey).setScale(0.30).setOrigin(0.5);
    this.chamberLayer.add(spr);
    slot.deviceSprite = spr;

    // Small × remove badge at top-right of chamber
    const rem = this.add.container(slot.x + 60, slot.y - 50);
    const rBg = this.add.graphics();
    rBg.fillStyle(0xb8332a, 1);
    rBg.fillCircle(0, 0, 13);
    rBg.lineStyle(2, 0xffe8cc, 1);
    rBg.strokeCircle(0, 0, 13);
    const rTxt = this.add
      .text(0, -1, '×', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '18px',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    rem.add([rBg, rTxt]);
    rem.setSize(52, 52);
    rem.setInteractive({ useHandCursor: true });
    rem.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
      ptr.event.stopPropagation();
      if (this.screenState !== 'playing' || this.paused) return;
      this.removeDeviceFromSlot(slot);
    });
    this.chamberLayer.add(rem);
    slot.removeBtn = rem;

    this.redrawAllSlots();
  }

  private tryPlaceDeviceInSlot(type: DeviceType, targetSlot: ChamberSlotObj, fromSlot: ChamberSlotObj | null): void {
    if (fromSlot === targetSlot) {
      if (targetSlot.deviceSprite) targetSlot.deviceSprite.setAlpha(1);
      this.redrawAllSlots();
      return;
    }

    // Check pool availability if placing from dock
    if (!fromSlot) {
      if (type === 'heat' && this.heatPool <= 0) {
        this.sayEngineer('No Heat Lamps left! Move one or clear a slot.', 'worried', 3);
        return;
      }
      if (type === 'cryo' && this.cryoPool <= 0) {
        this.sayEngineer('No Cryo-Fans left! Move one or clear a slot.', 'worried', 3);
        return;
      }
    }

    // If target already has a device, return it to pool
    if (targetSlot.device) {
      if (targetSlot.device === 'heat') this.heatPool++;
      else this.cryoPool++;
      targetSlot.device = null;
    }

    // If moved from another slot, vacate old slot
    if (fromSlot) {
      fromSlot.device = null;
      this.setSlotDeviceVisual(fromSlot);
    } else {
      if (type === 'heat') this.heatPool--;
      else this.cryoPool--;
    }

    targetSlot.device = type;
    this.setSlotDeviceVisual(targetSlot);
    this.hasPlacedAnyDevice = true;
    this.hintText.setVisible(false);

    audioManager.playSfx(this, 'sfx_place', 0.65);
    this.spawnPopRing(targetSlot.x, targetSlot.y - 20, type === 'heat' ? 0xffa63b : 0x4dd0e1);
    this.updateHud();
    this.syncGameHandle();
  }

  private removeDeviceFromSlot(slot: ChamberSlotObj): void {
    if (!slot.device) return;
    if (slot.device === 'heat') this.heatPool++;
    else this.cryoPool++;
    slot.device = null;
    this.setSlotDeviceVisual(slot);
    audioManager.playSfx(this, 'sfx_remove', 0.55);
    this.updateHud();
    this.syncGameHandle();
  }

  private clearAllSlots(): void {
    let removed = false;
    for (const slot of this.slots) {
      if (slot.device) {
        if (slot.device === 'heat') this.heatPool++;
        else this.cryoPool++;
        slot.device = null;
        this.setSlotDeviceVisual(slot);
        removed = true;
      }
    }
    if (removed) {
      audioManager.playSfx(this, 'sfx_remove', 0.6);
      this.sayEngineer('All chambers cleared and ready!', 'idle', 2.5);
      this.updateHud();
      this.syncGameHandle();
    }
  }

  // ---------------------------------------------------------------------------
  // BUILD TOP HUD & CUSTOMER ORDER TICKETS
  // ---------------------------------------------------------------------------
  private buildTopHud(): void {
    // Warm wooden/brass header bar
    const topBar = this.add.graphics();
    topBar.fillStyle(0x3a2114, 0.94);
    topBar.fillRect(0, 0, DESIGN_W, 108);
    topBar.lineStyle(4, 0xd49a5a, 1);
    topBar.lineBetween(0, 108, DESIGN_W, 108);
    this.hudLayer.add(topBar);

    // Left stats block (offset x >= 76 for mobile top-left host menu safe zone!)
    const statBg = this.add.graphics();
    statBg.fillStyle(0x24130b, 0.85);
    statBg.fillRoundedRect(76, 12, 260, 84, 14);
    statBg.lineStyle(2, 0xc98c4b, 0.8);
    statBg.strokeRoundedRect(76, 12, 260, 84, 14);
    this.hudLayer.add(statBg);

    this.roundText = this.add.text(92, 20, 'ROUND 1', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '21px',
      color: '#ffd166',
    });
    this.heartsText = this.add
      .text(320, 20, '♥♥♥', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '22px',
        color: '#ff6b6b',
      })
      .setOrigin(1, 0);

    this.scoreText = this.add.text(92, 56, 'SCORE 0', {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '18px',
      color: '#ffefd9',
    });
    this.starsText = this.add
      .text(320, 56, '★ 0', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '20px',
        color: '#ffe066',
      })
      .setOrigin(1, 0);

    this.hudLayer.add([this.roundText, this.heartsText, this.scoreText, this.starsText]);

    // Center Order Tickets container
    this.ticketContainer = this.add.container(0, 0);
    this.hudLayer.add(this.ticketContainer);

    // Right progress + utility buttons
    const progBg = this.add.graphics();
    progBg.fillStyle(0x24130b, 0.85);
    progBg.fillRoundedRect(992, 16, 152, 76, 14);
    progBg.lineStyle(2, 0xc98c4b, 0.8);
    progBg.strokeRoundedRect(992, 16, 152, 76, 14);
    this.hudLayer.add(progBg);

    const progCap = this.add
      .text(1068, 34, 'ORDERS', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '13px',
        color: '#d9b99b',
      })
      .setOrigin(0.5);
    this.progressText = this.add
      .text(1068, 66, '0 / 4', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '28px',
        color: '#8ce6f0',
      })
      .setOrigin(0.5);
    this.hudLayer.add([progCap, this.progressText]);

    // Mute button (44x44+ tap target)
    const muteBtn = this.createIconBtn(1176, 54, audioManager.isMuted() ? '🔇' : '🔊', () => {
      const muted = audioManager.toggleMute(this);
      this.muteLabel.setText(muted ? '🔇' : '🔊');
    });
    this.muteLabel = muteBtn.label;

    // Help (?) button
    this.createIconBtn(1234, 54, '?', () => {
      audioManager.unlockAndStartBgm(this);
      audioManager.playSfx(this, 'sfx_click', 0.5);
      this.toggleHelpModal();
    });
  }

  private createIconBtn(
    x: number,
    y: number,
    symbol: string,
    onClick: () => void
  ): { container: Phaser.GameObjects.Container; label: Phaser.GameObjects.Text } {
    const c = this.add.container(x, y);
    const bg = this.add.graphics();
    bg.fillStyle(0x5c3621, 1);
    bg.fillRoundedRect(-23, -23, 46, 46, 12);
    bg.lineStyle(2.5, 0xe8a855, 1);
    bg.strokeRoundedRect(-23, -23, 46, 46, 12);
    const label = this.add
      .text(0, 0, symbol, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '22px',
        color: '#ffefd9',
      })
      .setOrigin(0.5);
    c.add([bg, label]);
    c.setSize(56, 56);
    c.setInteractive({ useHandCursor: true });
    c.on('pointerdown', () => onClick());
    this.hudLayer.add(c);
    return { container: c, label };
  }

  private renderOrderTickets(): void {
    this.ticketContainer.removeAll(true);

    const startX = 360;
    const cardW = 198;
    const gap = 12;

    this.orders.forEach((order, i) => {
      const x = startX + i * (cardW + gap);
      const y = 12;
      const flav = FLAVORS[order.flavor];
      const stColor = getStateColorNum(order.targetState);
      const stHex = getStateColorHex(order.targetState);
      const frameIdx = order.targetState === 'solid' ? 0 : order.targetState === 'liquid' ? 1 : 2;

      const card = this.add.graphics();
      card.fillStyle(0xfff5e4, 1);
      card.fillRoundedRect(x, y, cardW, 84, 12);
      card.lineStyle(3, stColor, 1);
      card.strokeRoundedRect(x, y, cardW, 84, 12);
      // Brass ticket pin
      card.fillStyle(0xd48b42, 1);
      card.fillCircle(x + cardW / 2, y + 4, 5);

      const icon = this.add
        .sprite(x + 36, y + 54, 'ingredient_states', frameIdx)
        .setScale(0.16)
        .setOrigin(0.5, 0.78)
        .setTint(flav.tint);

      const fName = this.add.text(x + 70, y + 18, flav.name, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '17px',
        color: '#3b2113',
      });

      const badgeBg = this.add.graphics();
      badgeBg.fillStyle(0x28160d, 1);
      badgeBg.fillRoundedRect(x + 70, y + 44, 116, 28, 7);
      const sLabel = this.add
        .text(
          x + 128,
          y + 58,
          order.targetState === 'solid'
            ? 'SOLID <0°C'
            : order.targetState === 'liquid'
            ? 'LIQUID 0-99°'
            : 'GAS ≥100°C',
          {
            fontFamily: 'VarelaRound, sans-serif',
            fontSize: '13px',
            color: stHex,
          }
        )
        .setOrigin(0.5);

      this.ticketContainer.add([card, icon, fName, badgeBg, sLabel]);
    });
  }

  // ---------------------------------------------------------------------------
  // BUILD BOTTOM ENGINEER STATION & DEVICE DOCK
  // ---------------------------------------------------------------------------
  private buildBottomDock(): void {
    const dockBar = this.add.graphics();
    dockBar.fillStyle(0x3a2114, 0.96);
    dockBar.fillRect(0, 562, DESIGN_W, 158);
    dockBar.lineStyle(4, 0xd49a5a, 1);
    dockBar.lineBetween(0, 562, DESIGN_W, 562);
    this.hudLayer.add(dockBar);

    // Junior Factory Engineer Porthole (Bottom-Left)
    const portGfx = this.add.graphics();
    portGfx.fillStyle(0xf5e2c4, 1);
    portGfx.fillCircle(86, 642, 56);
    portGfx.lineStyle(5, 0xd48b42, 1);
    portGfx.strokeCircle(86, 642, 56);
    this.engineerSprite = this.add.sprite(86, 682, 'engineer_sheet', 0).setScale(0.31).setOrigin(0.5, 0.88);
    this.hudLayer.add([portGfx, this.engineerSprite]);

    // Speech Bubble
    const bub = this.add.graphics();
    bub.fillStyle(0xfff4e0, 0.96);
    bub.fillRoundedRect(154, 586, 232, 108, 16);
    bub.lineStyle(3, 0xd48b42, 1);
    bub.strokeRoundedRect(154, 586, 232, 108, 16);
    this.speechText = this.add
      .text(270, 640, 'Drag Heat Lamps & Cryo-Fans onto chambers!', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '16px',
        color: '#3b2113',
        align: 'center',
        wordWrap: { width: 208 },
      })
      .setOrigin(0.5);
    this.hudLayer.add([bub, this.speechText]);

    // Heat Lamp Draggable Dock Card
    this.heatCardBg = this.add.graphics();
    this.hudLayer.add(this.heatCardBg);
    const heatIcon = this.add.image(464, 636, 'heat_lamp').setScale(0.34);
    const heatTitle = this.add.text(516, 602, 'HEAT LAMP', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '20px',
      color: '#ffb74d',
    });
    const heatSub = this.add.text(516, 628, 'Raises °C (+Heat)', {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '14px',
      color: '#ffefd9',
    });
    this.heatCountText = this.add.text(516, 654, 'Available: 3', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '17px',
      color: '#ffe082',
    });
    const heatZone = this.add.zone(528, 640, 236, 114).setInteractive({ useHandCursor: true });
    heatZone.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
      audioManager.unlockAndStartBgm(this);
      if (this.screenState !== 'playing' || this.paused) return;
      this.startDockDrag('heat', ptr);
    });
    this.hudLayer.add([heatIcon, heatTitle, heatSub, this.heatCountText, heatZone]);

    // Cryo-Fan / Turbo Fan Draggable Dock Card
    this.cryoCardBg = this.add.graphics();
    this.hudLayer.add(this.cryoCardBg);
    this.cryoDockIcon = this.add.image(724, 636, 'cryo_fan').setScale(0.34);
    this.cryoTitleText = this.add.text(776, 602, 'CRYO-FAN', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '20px',
      color: '#4dd0e1',
    });
    const cryoSub = this.add.text(776, 628, 'Lowers °C (-Chill)', {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '14px',
      color: '#ffefd9',
    });
    this.cryoCountText = this.add.text(776, 654, 'Available: 3', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '17px',
      color: '#80f7ff',
    });
    const cryoZone = this.add.zone(788, 640, 236, 114).setInteractive({ useHandCursor: true });
    cryoZone.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
      audioManager.unlockAndStartBgm(this);
      if (this.screenState !== 'playing' || this.paused) return;
      this.startDockDrag('cryo', ptr);
    });
    this.hudLayer.add([this.cryoDockIcon, this.cryoTitleText, cryoSub, this.cryoCountText, cryoZone]);

    // Clear All button
    const clrBtn = this.add.container(966, 640);
    const clrBg = this.add.graphics();
    clrBg.fillStyle(0x633522, 1);
    clrBg.fillRoundedRect(-44, -46, 88, 92, 14);
    clrBg.lineStyle(2.5, 0xd49a5a, 1);
    clrBg.strokeRoundedRect(-44, -46, 88, 92, 14);
    const clrTxt = this.add
      .text(0, 0, 'CLEAR\nSLOTS', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '17px',
        color: '#ffe4bc',
        align: 'center',
      })
      .setOrigin(0.5);
    clrBtn.add([clrBg, clrTxt]);
    clrBtn.setSize(88, 92);
    clrBtn.setInteractive({ useHandCursor: true });
    clrBtn.on('pointerdown', () => {
      audioManager.unlockAndStartBgm(this);
      if (this.screenState !== 'playing' || this.paused) return;
      this.clearAllSlots();
    });
    this.hudLayer.add(clrBtn);

    // Phase Thermometer Reference Card (Bottom-Right)
    const legBg = this.add.graphics();
    legBg.fillStyle(0x24130b, 0.9);
    legBg.fillRoundedRect(1028, 584, 232, 112, 14);
    legBg.lineStyle(2, 0xc98c4b, 0.85);
    legBg.strokeRoundedRect(1028, 584, 232, 112, 14);
    // Color scale bar
    legBg.fillStyle(0x4dd0e1, 1);
    legBg.fillRoundedRect(1042, 622, 64, 12, 4);
    legBg.fillStyle(0x38d9a9, 1);
    legBg.fillRect(1110, 622, 68, 12);
    legBg.fillStyle(0xff9f43, 1);
    legBg.fillRoundedRect(1182, 622, 64, 12, 4);

    const legTitle = this.add
      .text(1144, 602, 'PHASE THERMOMETER', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '15px',
        color: '#ffd166',
      })
      .setOrigin(0.5);
    const legLabels = this.add
      .text(1144, 656, 'SOLID   |  LIQUID  |   GAS\n< 0°C     0°–99°C    ≥ 100°C', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '13px',
        color: '#ffefd9',
        align: 'center',
        lineSpacing: 4,
      })
      .setOrigin(0.5);
    this.hudLayer.add([legBg, legTitle, legLabels]);

    this.refreshDockSelectionVisuals();
  }

  private refreshDockSelectionVisuals(): void {
    this.heatCardBg.clear();
    const hSel = this.selectedDockDevice === 'heat';
    this.heatCardBg.fillStyle(hSel ? 0x5c3014 : 0x26150c, 0.95);
    this.heatCardBg.fillRoundedRect(410, 584, 236, 112, 16);
    this.heatCardBg.lineStyle(hSel ? 4 : 2.5, hSel ? 0xffd166 : 0xff9f43, 1);
    this.heatCardBg.strokeRoundedRect(410, 584, 236, 112, 16);

    this.cryoCardBg.clear();
    const cSel = this.selectedDockDevice === 'cryo';
    this.cryoCardBg.fillStyle(cSel ? 0x15414d : 0x26150c, 0.95);
    this.cryoCardBg.fillRoundedRect(670, 584, 236, 112, 16);
    this.cryoCardBg.lineStyle(cSel ? 4 : 2.5, cSel ? 0x80f7ff : 0x4dd0e1, 1);
    this.cryoCardBg.strokeRoundedRect(670, 584, 236, 112, 16);

    this.redrawAllSlots();
  }

  private startDockDrag(type: DeviceType, ptr: Phaser.Input.Pointer): void {
    if ((type === 'heat' && this.heatPool <= 0) || (type === 'cryo' && this.cryoPool <= 0)) {
      this.sayEngineer(
        type === 'heat' ? 'No Heat Lamps left! Move one or clear slots.' : 'No Cryo-Fans left! Move one or clear slots.',
        'worried',
        2.8
      );
      return;
    }

    // Also toggle tap-select so tapping a dock item then tapping a chamber works seamlessly!
    this.selectedDockDevice = this.selectedDockDevice === type ? null : type;
    this.refreshDockSelectionVisuals();

    const ghostKey = type === 'heat' ? 'heat_lamp' : this.turboFans ? 'turbo_fan' : 'cryo_fan';
    const pt = this.toStagePoint(ptr);
    const ghost = this.add.image(pt.x, pt.y, ghostKey).setScale(0.36).setAlpha(0.92);
    this.fxLayer.add(ghost);
    this.draggingDevice = { type, fromSlot: null, ghost };
    this.redrawAllSlots();
  }

  private handlePointerMove(ptr: Phaser.Input.Pointer): void {
    if (!this.draggingDevice) return;
    const pt = this.toStagePoint(ptr);
    this.draggingDevice.ghost.setPosition(pt.x, pt.y);
  }

  private handlePointerUp(ptr: Phaser.Input.Pointer): void {
    if (!this.draggingDevice) return;
    const drag = this.draggingDevice;
    this.draggingDevice = null;
    drag.ghost.destroy();

    const pt = this.toStagePoint(ptr);

    // Find nearest chamber slot within generous drop radius
    let bestSlot: ChamberSlotObj | null = null;
    let bestDist = 105;
    for (const slot of this.slots) {
      const d = Phaser.Math.Distance.Between(pt.x, pt.y, slot.x, slot.y - 10);
      if (d < bestDist) {
        bestDist = d;
        bestSlot = slot;
      }
    }

    if (bestSlot) {
      this.tryPlaceDeviceInSlot(drag.type, bestSlot, drag.fromSlot);
      this.selectedDockDevice = null;
      this.refreshDockSelectionVisuals();
    } else if (drag.fromSlot) {
      // Dragged off a slot -> return device to pool!
      this.removeDeviceFromSlot(drag.fromSlot);
    } else {
      // Dropped outside chambers from dock (keep tap-selection active if it was a quick tap!)
      this.redrawAllSlots();
    }
  }

  // ---------------------------------------------------------------------------
  // SUPERHEATED SPURT BANNER
  // ---------------------------------------------------------------------------
  private buildSpurtBanner(): void {
    this.spurtBanner = this.add.container(DESIGN_W / 2, 128);
    const bg = this.add.graphics();
    bg.fillStyle(0xb82914, 0.96);
    bg.fillRoundedRect(-270, -22, 540, 44, 14);
    bg.lineStyle(3, 0xffd166, 1);
    bg.strokeRoundedRect(-270, -22, 540, 44, 14);

    this.spurtBannerText = this.add
      .text(0, -3, 'SUPERHEATED SPURT! COOL THE BELTS!', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '20px',
        color: '#fff2cc',
      })
      .setOrigin(0.5);

    this.spurtBarFill = this.add.graphics();
    this.spurtBanner.add([bg, this.spurtBannerText, this.spurtBarFill]);
    this.spurtBanner.setVisible(false);
    this.hudLayer.add(this.spurtBanner);
  }

  public triggerSuperheatedSpurt(): void {
    if (this.screenState !== 'playing' || this.spurtActive) return;
    this.spurtActive = true;
    this.spurtDuration = 6.0;
    this.spurtBanner.setVisible(true);
    audioManager.playSfx(this, 'sfx_spurt', 0.72);
    this.sayEngineer('WHOA! Superheated Spurt! Chill those vats!', 'worried', 5);

    // Every active ingredient surges into boiling gas at once!
    for (const ing of this.ingredients) {
      if (ing.jammed) continue;
      const oldState = ing.state;
      ing.temp = Math.max(ing.temp, 114);
      ing.state = getMatterState(ing.temp);
      if (oldState !== ing.state) {
        this.applyIngredientPhaseVisual(ing, true);
      }
    }
    this.syncGameHandle();
  }

  // ---------------------------------------------------------------------------
  // ORDERS & INGREDIENT SPAWNING
  // ---------------------------------------------------------------------------
  private refillOrders(): void {
    while (this.orders.length < 3 && this.ordersCompleted + this.orders.length < this.roundCfg.ordersTarget) {
      const flavor = FLAVOR_LIST[Math.floor(Math.random() * FLAVOR_LIST.length)];
      const laneIdx = this.roundCfg.activeLanes[Math.floor(Math.random() * this.roundCfg.activeLanes.length)];
      const targetState = LANE_CONFIGS[laneIdx].targetState;
      this.orders.push({
        id: this.nextOrderId++,
        flavor,
        targetState,
        rewardScore: 150,
        rewardStars: 2,
      });
    }
  }

  private spawnIngredient(): void {
    // Pick a lane that isn't jammed and doesn't have an ingredient right at the dispenser
    const candidateLanes = this.roundCfg.activeLanes.filter((idx) => {
      const laneIngs = this.ingredients.filter((ing) => ing.laneIndex === idx);
      if (laneIngs.some((ing) => ing.jammed)) return false;
      if (laneIngs.some((ing) => ing.x < BELT_LEFT_X + 165)) return false;
      return true;
    });

    if (candidateLanes.length === 0) return;

    // Prefer a lane & flavor matching an active customer order!
    let chosenLane = candidateLanes[Math.floor(Math.random() * candidateLanes.length)];
    let chosenFlavor: FlavorId = FLAVOR_LIST[Math.floor(Math.random() * FLAVOR_LIST.length)];

    const matchingOrders = this.orders.filter((ord) =>
      candidateLanes.some((l) => LANE_CONFIGS[l].targetState === ord.targetState)
    );
    if (matchingOrders.length > 0 && Math.random() < 0.8) {
      const ord = matchingOrders[Math.floor(Math.random() * matchingOrders.length)];
      const laneForOrder = LANE_CONFIGS.find((l) => l.targetState === ord.targetState);
      if (laneForOrder) {
        chosenLane = laneForOrder.index;
        chosenFlavor = ord.flavor;
      }
    }

    const laneCfg = LANE_CONFIGS[chosenLane];
    // Pick an initial temperature that encourages phase-change play
    let startTemp = 28;
    if (laneCfg.targetState === 'gas') {
      // Needs heating to boil (>= 100°C)
      startTemp = Math.random() < 0.65 ? 36 : -8;
    } else if (laneCfg.targetState === 'solid') {
      // Needs cooling to freeze (< 0°C)
      startTemp = Math.random() < 0.7 ? 38 : 65;
    } else {
      // Liquid funnel (0°–99°C): spawn either frozen solid or super-hot steam so player melts/condenses!
      startTemp = Math.random() < 0.55 ? -18 : 116;
    }
    if (this.spurtActive) {
      startTemp = 115;
    }

    const state = getMatterState(startTemp);
    const flav = FLAVORS[chosenFlavor];
    const frameIdx = state === 'solid' ? 0 : state === 'liquid' ? 1 : 2;

    const container = this.add.container(BELT_LEFT_X + 16, laneCfg.y - 6);
    const sprite = this.add
      .sprite(0, 8, 'ingredient_states', frameIdx)
      .setScale(0.22)
      .setOrigin(0.5, 0.76)
      .setTint(flav.tint);

    const molGfx = this.add.graphics();
    const flavorDot = this.add.circle(-36, 20, 6, flav.tint).setStrokeStyle(2, 0x2b160c);
    const tempPill = this.add
      .text(4, 20, `${Math.round(startTemp)}°C`, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '15px',
        color: getStateColorHex(state),
        backgroundColor: '#23130b',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5);

    // Jammed pulsing badge + timer ring (hidden until jammed)
    const jamRingGfx = this.add.graphics();
    const jamBadge = this.add.container(0, -48);
    const jbBg = this.add.graphics();
    jbBg.fillStyle(0xd92b2b, 1);
    jbBg.fillRoundedRect(-68, -16, 136, 32, 10);
    jbBg.lineStyle(2.5, 0xfff0c9, 1);
    jbBg.strokeRoundedRect(-68, -16, 136, 32, 10);
    const jbTxt = this.add
      .text(0, 0, 'TAP TO PUFF!', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '16px',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    jamBadge.add([jbBg, jbTxt]);
    jamBadge.setVisible(false);

    const hitZone = this.add.zone(0, -8, 128, 108).setInteractive({ useHandCursor: true });

    container.add([sprite, molGfx, flavorDot, tempPill, jamRingGfx, jamBadge, hitZone]);
    this.ingredientLayer.add(container);

    const ing: IngredientObj = {
      id: this.nextEntityId++,
      laneIndex: chosenLane,
      flavor: chosenFlavor,
      x: BELT_LEFT_X + 16,
      y: laneCfg.y - 6,
      temp: startTemp,
      state,
      jammed: false,
      jamTimer: 0,
      container,
      sprite,
      molGfx,
      tempPill,
      flavorDot,
      jamBadge,
      jamRingGfx,
      hitZone,
      phaseTime: Math.random() * 10,
    };

    hitZone.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
      ptr.event.stopPropagation();
      audioManager.unlockAndStartBgm(this);
      if (this.screenState !== 'playing' || this.paused) return;
      if (ing.jammed) {
        this.unjamIngredientWithPuff(ing);
      }
    });

    this.ingredients.push(ing);
  }

  private applyIngredientPhaseVisual(ing: IngredientObj, announce: boolean): void {
    const frameIdx = ing.state === 'solid' ? 0 : ing.state === 'liquid' ? 1 : 2;
    ing.sprite.setFrame(frameIdx);

    if (announce) {
      // Pop animation
      this.tweens.add({
        targets: ing.sprite,
        scaleX: 0.27,
        scaleY: 0.19,
        duration: 95,
        yoyo: true,
        ease: 'Quad.easeOut',
      });

      const msg =
        ing.state === 'solid'
          ? 'FROZE! (Solid)'
          : ing.state === 'liquid'
          ? 'MELTED! (Liquid)'
          : 'BOILED! (Gas)';
      const sfx = ing.state === 'solid' ? 'sfx_freeze' : ing.state === 'liquid' ? 'sfx_melt' : 'sfx_boil';
      audioManager.playSfx(this, sfx, 0.55);
      this.spawnFloatingText(ing.x, ing.y - 42, msg, getStateColorHex(ing.state), '16px');
      this.spawnPopRing(ing.x, ing.y - 12, getStateColorNum(ing.state));
    }
  }

  private unjamIngredientWithPuff(ing: IngredientObj): void {
    audioManager.playSfx(this, 'sfx_puff', 0.72);
    this.spawnSteamPuffBurst(ing.x, ing.y - 8);
    this.spawnFloatingText(ing.x - 16, ing.y - 46, 'PUFF! CLEARED!', '#ffffff', '19px');
    this.sayEngineer('Nice steam puff! Belt is clear!', 'happy', 2.5);
    this.destroyIngredient(ing);
    this.syncGameHandle();
  }

  private destroyIngredient(ing: IngredientObj): void {
    const idx = this.ingredients.indexOf(ing);
    if (idx !== -1) this.ingredients.splice(idx, 1);
    ing.container.destroy();
  }

  // ---------------------------------------------------------------------------
  // SIMULATION LOOP (Also called deterministically by window.game.sim)
  // ---------------------------------------------------------------------------
  public update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.stepInternal(dt);
  }

  public stepSim(seconds: number): void {
    const step = 1 / 60;
    let remaining = Math.max(0, seconds);
    while (remaining > 0.0001) {
      const dt = Math.min(step, remaining);
      this.stepInternal(dt);
      remaining -= dt;
    }
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  private stepInternal(dt: number): void {
    this.elapsed += dt;
    this.updateFloatingFx(dt);

    // Subtle idle bounce on engineer
    this.engineerSprite.setY(682 + Math.sin(this.elapsed * 3.4) * 2.5);
    if (this.engineerMoodTimer > 0) {
      this.engineerMoodTimer -= dt;
      if (this.engineerMoodTimer <= 0 && !this.spurtActive) {
        this.setEngineerMood('idle');
      }
    }

    if (this.screenState !== 'playing' || this.paused) {
      this.drawBelts();
      return;
    }

    this.beltOffset = (this.beltOffset + this.roundCfg.beltSpeed * dt) % 28;
    this.drawBelts();
    this.drawChamberEffects();

    // Superheated Spurt countdown / active heat surge
    if (this.spurtActive) {
      this.spurtDuration -= dt;
      const frac = Phaser.Math.Clamp(this.spurtDuration / 6.0, 0, 1);
      this.spurtBarFill.clear();
      this.spurtBarFill.fillStyle(0xffd166, 1);
      this.spurtBarFill.fillRoundedRect(-240, 11, 480 * frac, 6, 3);

      // Warm amber pulsing screen wash
      this.spurtOverlayGfx.clear();
      const pulse = 0.09 + Math.sin(this.elapsed * 9) * 0.05;
      this.spurtOverlayGfx.fillStyle(0xff6b2b, pulse);
      this.spurtOverlayGfx.fillRect(130, 128, 1118, 424);

      if (this.spurtDuration <= 0) {
        this.spurtActive = false;
        this.spurtBanner.setVisible(false);
        this.spurtOverlayGfx.clear();
        this.spurtCooldown = this.roundCfg.spurtIntervalSec;
        this.score += 200;
        this.spawnFloatingText(DESIGN_W / 2, 168, 'SPURT SURVIVED! +200', '#ffe066', '24px');
        this.sayEngineer('Awesome cooling! We survived the spurt!', 'proud', 3.5);
        audioManager.playSfx(this, 'sfx_order', 0.6);
        this.updateHud();
        this.syncGameHandle();
      }
    } else if (this.roundCfg.spurtEnabled) {
      this.spurtCooldown -= dt;
      if (this.spurtCooldown <= 0) {
        this.triggerSuperheatedSpurt();
      }
    }

    // Spawn new ingredients
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnIngredient();
      this.spawnTimer = this.roundCfg.spawnIntervalSec;
    }

    // Update ingredients
    for (let i = this.ingredients.length - 1; i >= 0; i--) {
      const ing = this.ingredients[i];
      ing.phaseTime += dt;

      if (ing.jammed) {
        ing.jamTimer += dt;
        // Shake violently at the pipe entrance
        const shakeX = Math.sin(this.elapsed * 42) * 4;
        ing.container.setPosition(ing.x + shakeX, ing.y);
        ing.jamBadge.setScale(1 + Math.sin(this.elapsed * 10) * 0.08);

        // Draw pressure countdown ring
        const remFrac = Phaser.Math.Clamp(1 - ing.jamTimer / 10, 0, 1);
        ing.jamRingGfx.clear();
        ing.jamRingGfx.lineStyle(4, remFrac < 0.35 ? 0xff4d4d : 0xffd166, 0.95);
        ing.jamRingGfx.beginPath();
        ing.jamRingGfx.arc(0, -10, 38, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * remFrac, false);
        ing.jamRingGfx.strokePath();

        if (ing.jamTimer >= 10) {
          // Pressure pop! Lose 1 heart and auto-clear
          this.spawnSteamPuffBurst(ing.x, ing.y);
          this.spawnFloatingText(ing.x - 20, ing.y - 45, 'PIPE OVERPRESSURE! -1 ♥', '#ff6b6b', '18px');
          audioManager.playSfx(this, 'sfx_jam', 0.8);
          this.destroyIngredient(ing);
          this.loseLife();
          if (this.screenState !== 'playing') return;
        }
        continue;
      }

      // Pause movement if this lane has a jammed ingredient ahead
      const laneBlocked = this.ingredients.some((other) => other.laneIndex === ing.laneIndex && other.jammed);
      if (!laneBlocked) {
        ing.x += this.roundCfg.beltSpeed * dt;
      }

      // Apply thermal energy from overlapping chamber slots
      let deltaTempPerSec = this.spurtActive ? 16 : 0;
      for (const slot of this.slots) {
        if (slot.laneIndex !== ing.laneIndex || !slot.device) continue;
        if (Math.abs(ing.x - slot.x) <= 78) {
          if (slot.device === 'heat') {
            deltaTempPerSec += this.superCoils ? SUPER_HEAT_RATE : BASE_HEAT_RATE;
          } else {
            deltaTempPerSec += this.turboFans ? TURBO_CRYO_RATE : BASE_CRYO_RATE;
          }
        }
      }

      if (deltaTempPerSec !== 0) {
        ing.temp = Phaser.Math.Clamp(ing.temp + deltaTempPerSec * dt, MIN_TEMP, MAX_TEMP);
        const newState = getMatterState(ing.temp);
        if (newState !== ing.state) {
          ing.state = newState;
          this.applyIngredientPhaseVisual(ing, true);
        }
      }

      // Update position & visual particle vibration
      const gasLift = ing.state === 'gas' ? -12 + Math.sin(ing.phaseTime * 6.5) * 4 : 0;
      const liqBob = ing.state === 'liquid' ? Math.sin(ing.phaseTime * 5) * 2 : 0;
      ing.container.setPosition(ing.x, ing.y + gasLift + liqBob);
      ing.tempPill.setText(`${Math.round(ing.temp)}°C`);
      ing.tempPill.setColor(getStateColorHex(ing.state));

      this.drawIngredientMolecules(ing);

      // Check pipe arrival
      if (ing.x >= BELT_RIGHT_X) {
        this.handlePipeArrival(ing);
        if (this.screenState !== 'playing') return;
      }
    }

    this.syncGameHandle();
  }

  private drawBelts(): void {
    this.beltGfx.clear();

    for (const lane of LANE_CONFIGS) {
      const isJammed = this.ingredients.some((ing) => ing.laneIndex === lane.index && ing.jammed);
      const y = lane.y + 8;

      // Conveyor frame
      this.beltGfx.fillStyle(0x4a3528, 1);
      this.beltGfx.fillRoundedRect(BELT_LEFT_X, y - 14, BELT_RIGHT_X - BELT_LEFT_X + 24, 28, 12);
      this.beltGfx.lineStyle(3, isJammed ? 0xff5252 : 0xd49a5a, 1);
      this.beltGfx.strokeRoundedRect(BELT_LEFT_X, y - 14, BELT_RIGHT_X - BELT_LEFT_X + 24, 28, 12);

      // Moving tread chevrons
      const off = isJammed ? 0 : this.beltOffset;
      this.beltGfx.lineStyle(3, 0x876853, 0.85);
      for (let x = BELT_LEFT_X + 14 + off; x < BELT_RIGHT_X + 12; x += 28) {
        this.beltGfx.lineBetween(x, y - 10, x - 6, y + 10);
      }

      // Brass rollers
      this.beltGfx.fillStyle(0xe8a855, 1);
      this.beltGfx.fillCircle(BELT_LEFT_X + 10, y, 7);
      this.beltGfx.fillCircle(BELT_RIGHT_X + 12, y, 7);
    }
  }

  private drawChamberEffects(): void {
    for (const slot of this.slots) {
      slot.effectGfx.clear();
      if (!slot.device) continue;

      if (slot.device === 'heat') {
        // Warm rising heat shimmer waves
        const wave = (this.elapsed * 32) % 36;
        slot.effectGfx.lineStyle(2.5, 0xffb347, 0.55);
        for (let i = -1; i <= 1; i++) {
          const bx = slot.x + i * 32;
          const by = slot.y + 24 - wave;
          slot.effectGfx.lineBetween(bx - 5, by, bx + 5, by - 12);
        }
      } else {
        // Frosty cyan swirling chill arcs
        const spin = this.elapsed * (this.turboFans ? 9 : 4.5);
        slot.effectGfx.lineStyle(2.5, this.turboFans ? 0x99fbff : 0x4dd0e1, 0.65);
        slot.effectGfx.beginPath();
        slot.effectGfx.arc(slot.x, slot.y - 6, 36, spin, spin + 1.4);
        slot.effectGfx.strokePath();
        slot.effectGfx.beginPath();
        slot.effectGfx.arc(slot.x, slot.y - 6, 36, spin + Math.PI, spin + Math.PI + 1.4);
        slot.effectGfx.strokePath();
      }
    }
  }

  private drawIngredientMolecules(ing: IngredientObj): void {
    ing.molGfx.clear();
    const flav = FLAVORS[ing.flavor];
    // Map temp (-30..130) to normalized energy (0..1)
    const energy = Phaser.Math.Clamp((ing.temp - MIN_TEMP) / (MAX_TEMP - MIN_TEMP), 0, 1);
    const speed = 3.5 + energy * 18;
    const radius = ing.state === 'solid' ? 7 : ing.state === 'liquid' ? 14 : 23;

    ing.molGfx.fillStyle(flav.particleColor, 0.92);
    for (let i = 0; i < 7; i++) {
      let px = 0;
      let py = 0;
      if (ing.state === 'solid') {
        // Tight vibrating crystal lattice
        const row = Math.floor(i / 3) - 1;
        const col = (i % 3) - 1;
        const jx = Math.sin(ing.phaseTime * speed * 3.1 + i * 2.3) * 1.8;
        const jy = Math.cos(ing.phaseTime * speed * 2.7 + i * 1.7) * 1.8;
        px = col * 8 + jx;
        py = -14 + row * 7 + jy;
      } else if (ing.state === 'liquid') {
        // Flowing medium-speed swirl
        const ang = (i / 7) * Math.PI * 2 + ing.phaseTime * speed * 0.35;
        px = Math.cos(ang) * (radius * 0.85);
        py = -14 + Math.sin(ang * 1.4) * (radius * 0.55);
      } else {
        // Fast energetic zipping gas particles
        const ang = (i / 7) * Math.PI * 2 + ing.phaseTime * speed * 0.65;
        const r = radius * (0.6 + 0.4 * Math.sin(ing.phaseTime * 7 + i * 1.5));
        px = Math.cos(ang) * r;
        py = -18 + Math.sin(ang * 1.7) * (r * 0.72);
      }
      ing.molGfx.fillCircle(px, py, ing.state === 'gas' ? 2.8 : 3.2);
    }
  }

  private handlePipeArrival(ing: IngredientObj): void {
    const laneCfg = LANE_CONFIGS[ing.laneIndex];

    if (ing.state !== laneCfg.targetState) {
      // WRONG STATE -> JAM THE PIPE!
      ing.jammed = true;
      ing.jamTimer = 0;
      ing.x = BELT_RIGHT_X - 4;
      ing.jamBadge.setVisible(true);
      audioManager.playSfx(this, 'sfx_jam', 0.7);

      const pipe = this.pipeSprites[ing.laneIndex];
      if (pipe) {
        this.tweens.add({
          targets: pipe,
          x: PIPE_X + 8,
          duration: 60,
          yoyo: true,
          repeat: 3,
        });
      }

      const needMsg =
        laneCfg.targetState === 'gas'
          ? 'Needs GAS (≥100°C)! Tap jam to puff!'
          : laneCfg.targetState === 'liquid'
          ? 'Needs LIQUID (0–99°C)! Tap jam to puff!'
          : 'Needs SOLID (<0°C)! Tap jam to puff!';
      this.sayEngineer(needMsg, 'worried', 4);
      this.syncGameHandle();
      return;
    }

    // CORRECT STATE -> PASSES THROUGH PIPE!
    const pipe = this.pipeSprites[ing.laneIndex];
    if (pipe) {
      this.tweens.add({
        targets: pipe,
        scaleX: 0.53,
        scaleY: 0.43,
        duration: 100,
        yoyo: true,
      });
    }

    // Check if it fulfills an active Customer Order Ticket!
    const orderIdx = this.orders.findIndex(
      (o) => o.flavor === ing.flavor && o.targetState === ing.state
    );

    if (orderIdx !== -1) {
      const ord = this.orders.splice(orderIdx, 1)[0];
      this.score += ord.rewardScore;
      this.stars += ord.rewardStars;
      this.ordersCompleted++;
      this.totalOrdersFulfilled++;
      audioManager.playSfx(this, 'sfx_order', 0.7);
      this.spawnFloatingText(PIPE_X - 40, ing.y - 38, `ORDER FILLED! +${ord.rewardScore}`, '#ffe066', '20px');
      this.spawnPopRing(PIPE_X - 24, ing.y - 8, 0xffe066);
      this.sayEngineer(`Yum! ${FLAVORS[ord.flavor].name} ${ord.targetState.toUpperCase()} delivered!`, 'happy', 3);

      this.refillOrders();
      this.renderOrderTickets();
    } else {
      // Correct phase for pipe, bonus points even if not on a ticket
      this.score += 35;
      audioManager.playSfx(this, 'sfx_click', 0.45);
      this.spawnFloatingText(PIPE_X - 30, ing.y - 32, '+35 SORTED!', laneCfg.accentHex, '17px');
    }

    if (this.score > this.highScore) {
      this.highScore = this.score;
      persistSave({ highScore: this.highScore });
    }

    this.destroyIngredient(ing);
    this.updateHud();

    // Check round completion
    if (this.ordersCompleted >= this.roundCfg.ordersTarget) {
      this.openUpgradeShop();
    }
    this.syncGameHandle();
  }

  private loseLife(): void {
    this.lives = Math.max(0, this.lives - 1);
    this.updateHud();
    if (this.lives <= 0) {
      this.triggerGameOver();
    } else {
      this.sayEngineer('Careful! Tap jammed pipes quickly to puff them clear!', 'worried', 4);
    }
    this.syncGameHandle();
  }

  // ---------------------------------------------------------------------------
  // BETWEEN-ROUND WORKSHOP UPGRADE MODAL & GAME OVER
  // ---------------------------------------------------------------------------
  private openUpgradeShop(): void {
    this.screenState = 'upgrade';
    this.spurtActive = false;
    this.spurtBanner.setVisible(false);
    this.spurtOverlayGfx.clear();

    // Clear active ingredients cleanly between rounds
    while (this.ingredients.length > 0) {
      this.destroyIngredient(this.ingredients[0]);
    }

    persistSave({
      highScore: Math.max(this.highScore, this.score),
      bestRound: Math.max(getCachedSave().bestRound, this.round + 1),
    });

    this.setEngineerMood('proud');
    this.renderUpgradeModal();
    this.syncGameHandle();
  }

  private renderUpgradeModal(): void {
    this.modalLayer.removeAll(true);

    const dim = this.add.graphics();
    dim.fillStyle(0x140b06, 0.72);
    dim.fillRect(0, 0, DESIGN_W, DESIGN_H);
    this.modalLayer.add(dim);

    const panel = this.add.graphics();
    panel.fillStyle(0x3b2316, 0.98);
    panel.fillRoundedRect(210, 74, 860, 572, 26);
    panel.lineStyle(5, 0xe8a855, 1);
    panel.strokeRoundedRect(210, 74, 860, 572, 26);
    this.modalLayer.add(panel);

    const title = this.add
      .text(DESIGN_W / 2, 124, `ROUND ${this.round} COMPLETE!`, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '44px',
        color: '#ffe8b8',
      })
      .setOrigin(0.5);

    const starBal = this.add
      .text(DESIGN_W / 2, 174, `Workshop Stars Available: ★ ${this.stars}`, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '24px',
        color: '#ffd166',
      })
      .setOrigin(0.5);

    const nextHint =
      this.round === 1
        ? 'Heads up! Round 2 brings SUPERHEATED SPURTS — equip Turbo Fans!'
        : `Round ${this.round + 1} rush hour is faster! Upgrade your station below.`;
    const sub = this.add
      .text(DESIGN_W / 2, 210, nextHint, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '18px',
        color: '#8ce6f0',
      })
      .setOrigin(0.5);

    this.modalLayer.add([title, starBal, sub]);

    const upgrades: {
      title: string;
      desc: string;
      cost: number;
      icon: string;
      owned: boolean;
      disabled?: boolean;
      onBuy: () => void;
    }[] = [
      {
        title: 'TURBO CRYO-FANS',
        desc: 'Chill ingredients 2× faster!\nEssential for Superheated Spurts.',
        cost: 3,
        icon: 'turbo_fan',
        owned: this.turboFans,
        onBuy: () => {
          this.turboFans = true;
          this.cryoDockIcon.setTexture('turbo_fan');
          this.cryoTitleText.setText('TURBO FAN 2×');
          // Upgrade visuals of any already-placed cryo fans
          for (const s of this.slots) {
            if (s.device === 'cryo') this.setSlotDeviceVisual(s);
          }
        },
      },
      {
        title: 'SUPER HEAT COILS',
        desc: 'Boil liquids to gas 60% faster\nwith glowing amber coils.',
        cost: 3,
        icon: 'heat_lamp',
        owned: this.superCoils,
        onBuy: () => {
          this.superCoils = true;
        },
      },
      {
        title: 'EXTRA TOOL KIT',
        desc: '+1 Heat Lamp & +1 Cryo-Fan\nto cover more chambers.',
        cost: 2,
        icon: 'cryo_fan',
        owned: false,
        onBuy: () => {
          this.heatPool++;
          this.cryoPool++;
        },
      },
      {
        title: 'REPAIR HEART',
        desc: 'Restore +1 Factory Heart ♥\n(Max 3 Hearts).',
        cost: 2,
        icon: 'pipe_liquid',
        owned: this.lives >= 3,
        onBuy: () => {
          this.lives = Math.min(3, this.lives + 1);
        },
      },
    ];

    upgrades.forEach((u, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cx = 435 + col * 410;
      const cy = 308 + row * 124;

      const card = this.add.container(cx, cy);
      const canAfford = !u.owned && this.stars >= u.cost;
      const bg = this.add.graphics();
      bg.fillStyle(u.owned ? 0x223828 : 0x26150c, 0.96);
      bg.fillRoundedRect(-190, -52, 380, 104, 16);
      bg.lineStyle(3, u.owned ? 0x38d9a9 : canAfford ? 0xffd166 : 0x70513c, 1);
      bg.strokeRoundedRect(-190, -52, 380, 104, 16);

      const ic = this.add.image(-140, 0, u.icon).setScale(0.28);
      const t = this.add.text(-90, -34, u.title, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '19px',
        color: '#ffe8b8',
      });
      const d = this.add.text(-90, -8, u.desc, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '13px',
        color: '#e6d3bd',
      });

      const badgeLabel = u.owned ? 'EQUIPPED' : `BUY ★ ${u.cost}`;
      const bBg = this.add.graphics();
      bBg.fillStyle(u.owned ? 0x2d7a5b : canAfford ? 0xf28c28 : 0x4d3a2d, 1);
      bBg.fillRoundedRect(82, -20, 96, 40, 10);
      const bTxt = this.add
        .text(130, 0, badgeLabel, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '16px',
          color: u.owned ? '#d4ffea' : canAfford ? '#3b1906' : '#9c8674',
        })
        .setOrigin(0.5);

      card.add([bg, ic, t, d, bBg, bTxt]);
      if (canAfford) {
        card.setSize(380, 104);
        card.setInteractive({ useHandCursor: true });
        card.on('pointerdown', () => {
          this.stars -= u.cost;
          u.onBuy();
          audioManager.playSfx(this, 'sfx_order', 0.65);
          this.updateHud();
          this.renderUpgradeModal();
        });
      }
      this.modalLayer.add(card);
    });

    // Next Round Button
    const nextBtn = this.add.container(DESIGN_W / 2, 586);
    const nBg = this.add.graphics();
    nBg.fillStyle(0x7a340e, 1);
    nBg.fillRoundedRect(-156, -28 + 5, 312, 62, 18);
    nBg.fillStyle(0xf28c28, 1);
    nBg.fillRoundedRect(-156, -28, 312, 62, 18);
    nBg.lineStyle(3.5, 0xfff0c9, 1);
    nBg.strokeRoundedRect(-156, -28, 312, 62, 18);
    const nTxt = this.add
      .text(0, 3, `START ROUND ${this.round + 1}`, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '28px',
        color: '#3b1906',
      })
      .setOrigin(0.5);
    nextBtn.add([nBg, nTxt]);
    nextBtn.setSize(312, 62);
    nextBtn.setInteractive({ useHandCursor: true });
    nextBtn.on('pointerdown', () => {
      audioManager.playSfx(this, 'sfx_click', 0.65);
      this.startNextRound();
    });
    this.modalLayer.add(nextBtn);
  }

  private startNextRound(): void {
    this.modalLayer.removeAll(true);
    this.round++;
    this.roundCfg = getRoundConfig(this.round);
    this.ordersCompleted = 0;
    this.orders = [];
    this.refillOrders();
    this.renderOrderTickets();
    this.spawnTimer = 0.9;
    this.spurtCooldown = Math.max(10, this.roundCfg.spurtIntervalSec - 4);
    this.screenState = 'playing';
    this.updateHud();
    this.sayEngineer(
      this.turboFans
        ? `Round ${this.round}! Turbo Cryo-Fans are humming!`
        : `Round ${this.round}! Watch out for Superheated Spurts!`,
      'happy',
      4
    );
    this.syncGameHandle();
  }

  private triggerGameOver(): void {
    this.screenState = 'gameover';
    this.spurtActive = false;
    this.spurtBanner.setVisible(false);
    this.spurtOverlayGfx.clear();

    persistSave({
      highScore: Math.max(this.highScore, this.score),
      bestRound: Math.max(getCachedSave().bestRound, this.round),
    });

    this.modalLayer.removeAll(true);
    const dim = this.add.graphics();
    dim.fillStyle(0x140b06, 0.78);
    dim.fillRect(0, 0, DESIGN_W, DESIGN_H);
    this.modalLayer.add(dim);

    const panel = this.add.graphics();
    panel.fillStyle(0x3b2316, 0.98);
    panel.fillRoundedRect(310, 130, 660, 456, 26);
    panel.lineStyle(5, 0xe8a855, 1);
    panel.strokeRoundedRect(310, 130, 660, 456, 26);
    this.modalLayer.add(panel);

    const eng = this.add.sprite(DESIGN_W / 2, 268, 'engineer_sheet', 3).setScale(0.32).setOrigin(0.5, 0.88);
    const title = this.add
      .text(DESIGN_W / 2, 294, 'SHIFT COMPLETE!', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '46px',
        color: '#ffe8b8',
      })
      .setOrigin(0.5);

    const stats = this.add
      .text(
        DESIGN_W / 2,
        384,
        `Final Score: ${this.score}   •   Best Score: ${this.highScore}\nRound Reached: ${this.round}   •   Orders Filled: ${this.totalOrdersFulfilled}`,
        {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '21px',
          color: '#ffefd9',
          align: 'center',
          lineSpacing: 10,
        }
      )
      .setOrigin(0.5);

    const retryBtn = this.add.container(DESIGN_W / 2, 496);
    const rBg = this.add.graphics();
    rBg.fillStyle(0x7a340e, 1);
    rBg.fillRoundedRect(-140, -30 + 5, 280, 64, 18);
    rBg.fillStyle(0xf28c28, 1);
    rBg.fillRoundedRect(-140, -30, 280, 64, 18);
    rBg.lineStyle(3.5, 0xfff0c9, 1);
    rBg.strokeRoundedRect(-140, -30, 280, 64, 18);
    const rTxt = this.add
      .text(0, 2, 'PLAY AGAIN', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '30px',
        color: '#3b1906',
      })
      .setOrigin(0.5);
    retryBtn.add([rBg, rTxt]);
    retryBtn.setSize(280, 64);
    retryBtn.setInteractive({ useHandCursor: true });
    retryBtn.on('pointerdown', () => {
      audioManager.playSfx(this, 'sfx_click', 0.65);
      this.scene.restart();
    });

    this.modalLayer.add([eng, title, stats, retryBtn]);
    this.syncGameHandle();
  }

  private toggleHelpModal(): void {
    if (this.screenState !== 'playing') return;
    this.helpOpen = !this.helpOpen;
    this.paused = this.helpOpen;
    this.modalLayer.removeAll(true);

    if (!this.helpOpen) return;

    const dim = this.add.graphics();
    dim.fillStyle(0x140b06, 0.72);
    dim.fillRect(0, 0, DESIGN_W, DESIGN_H);
    this.modalLayer.add(dim);

    const panel = this.add.graphics();
    panel.fillStyle(0x3b2316, 0.98);
    panel.fillRoundedRect(260, 120, 760, 470, 24);
    panel.lineStyle(5, 0xe8a855, 1);
    panel.strokeRoundedRect(260, 120, 760, 470, 24);
    this.modalLayer.add(panel);

    const head = this.add
      .text(DESIGN_W / 2, 168, 'STATES OF MATTER FIELD GUIDE', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '34px',
        color: '#ffe8b8',
      })
      .setOrigin(0.5);

    const body = this.add
      .text(
        DESIGN_W / 2,
        336,
        '• SOLID (< 0°C): Particles vibrate tightly in place → Fits SOLID CHUTE\n\n' +
          '• LIQUID (0°C – 99°C): Particles flow & bounce → Fits LIQUID FUNNEL\n\n' +
          '• GAS (≥ 100°C): Particles zip around fast → Fits GAS VENT\n\n' +
          '• DRAG Heat Lamps (+°C) & Cryo-Fans (-°C) onto chamber slots.\n' +
          '• TAP any jammed ingredient to fire a Steam Puff and clear it!',
        {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '19px',
          color: '#ffefd9',
          lineSpacing: 6,
          align: 'left',
          wordWrap: { width: 680 },
        }
      )
      .setOrigin(0.5);

    const closeBtn = this.add.container(DESIGN_W / 2, 526);
    const cBg = this.add.graphics();
    cBg.fillStyle(0xf28c28, 1);
    cBg.fillRoundedRect(-110, -24, 220, 48, 14);
    cBg.lineStyle(3, 0xfff0c9, 1);
    cBg.strokeRoundedRect(-110, -24, 220, 48, 14);
    const cTxt = this.add
      .text(0, 0, 'GOT IT!', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '24px',
        color: '#3b1906',
      })
      .setOrigin(0.5);
    closeBtn.add([cBg, cTxt]);
    closeBtn.setSize(220, 48);
    closeBtn.setInteractive({ useHandCursor: true });
    closeBtn.on('pointerdown', () => {
      audioManager.playSfx(this, 'sfx_click', 0.5);
      this.toggleHelpModal();
    });

    this.modalLayer.add([head, body, closeBtn]);
  }

  // ---------------------------------------------------------------------------
  // FX & HUD HELPERS
  // ---------------------------------------------------------------------------
  private spawnFloatingText(x: number, y: number, text: string, color: string, fontSize = '18px'): void {
    const t = this.add
      .text(x, y, text, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize,
        color,
        stroke: '#261208',
        strokeThickness: 5,
      })
      .setOrigin(0.5);
    this.fxLayer.add(t);
    this.floatingFx.push({ obj: t, vx: 0, vy: -42, life: 1.15, maxLife: 1.15 });
  }

  private spawnPopRing(x: number, y: number, color: number): void {
    const c = this.add.circle(x, y, 16).setStrokeStyle(4, color, 0.95).setFillStyle(color, 0.15);
    this.fxLayer.add(c);
    this.floatingFx.push({ obj: c, vx: 0, vy: 0, life: 0.36, maxLife: 0.36, scaleGrow: 2.6 });
  }

  private spawnSteamPuffBurst(x: number, y: number): void {
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2 + Math.random() * 0.4;
      const spd = 55 + Math.random() * 75;
      const puff = this.add.circle(x, y, 10 + Math.random() * 9, 0xffffff, 0.92);
      this.fxLayer.add(puff);
      this.floatingFx.push({
        obj: puff,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        life: 0.52,
        maxLife: 0.52,
        scaleGrow: 1.6,
      });
    }
  }

  private updateFloatingFx(dt: number): void {
    for (let i = this.floatingFx.length - 1; i >= 0; i--) {
      const fx = this.floatingFx[i];
      fx.life -= dt;
      if (fx.life <= 0) {
        fx.obj.destroy();
        this.floatingFx.splice(i, 1);
        continue;
      }
      const prog = 1 - fx.life / fx.maxLife;
      fx.obj.x += fx.vx * dt;
      fx.obj.y += fx.vy * dt;
      fx.obj.setAlpha(1 - prog);
      if (fx.scaleGrow) {
        fx.obj.setScale(1 + prog * fx.scaleGrow);
      }
    }
  }

  private setEngineerMood(mood: EngineerMood): void {
    this.engineerMood = mood;
    const frame = mood === 'idle' ? 0 : mood === 'happy' ? 1 : mood === 'worried' ? 2 : 3;
    this.engineerSprite.setFrame(frame);
  }

  private sayEngineer(msg: string, mood: EngineerMood, durationSec: number): void {
    this.speechText.setText(msg);
    this.setEngineerMood(mood);
    this.engineerMoodTimer = durationSec;
  }

  private updateHud(): void {
    this.roundText.setText(`ROUND ${this.round}`);
    this.scoreText.setText(`SCORE ${this.score}`);
    this.starsText.setText(`★ ${this.stars}`);
    this.heartsText.setText('♥'.repeat(this.lives) + '♡'.repeat(Math.max(0, 3 - this.lives)));
    this.progressText.setText(`${this.ordersCompleted} / ${this.roundCfg.ordersTarget}`);
    this.heatCountText.setText(`Available: ${this.heatPool}`);
    this.cryoCountText.setText(`Available: ${this.cryoPool}`);
  }

  private syncGameHandle(): void {
    if (!window.game) return;
    const placed = this.slots.filter((s) => s.device !== null).length;
    const jammed = this.ingredients.filter((i) => i.jammed).length;
    window.game.state.screen = this.screenState;
    window.game.state.score = this.score;
    window.game.state.highScore = this.highScore;
    window.game.state.lives = this.lives;
    window.game.state.round = this.round;
    window.game.state.stars = this.stars;
    window.game.state.ordersCompleted = this.ordersCompleted;
    window.game.state.ordersTarget = this.roundCfg.ordersTarget;
    window.game.state.turboFans = this.turboFans;
    window.game.state.superCoils = this.superCoils;
    window.game.state.spurtActive = this.spurtActive;
    window.game.state.jammedCount = jammed;
    window.game.state.player = {
      mood: this.engineerMood,
      heatPool: this.heatPool,
      cryoPool: this.cryoPool,
      placedDevices: placed,
    };
  }
}
