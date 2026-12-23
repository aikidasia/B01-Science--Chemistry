import Phaser from 'phaser';
import { gameBus } from '../events';
import type { StageId, VialBuffType } from '../types';

interface VialActor {
  buffType: VialBuffType;
  tint: number;
  label: string;
  glow: Phaser.GameObjects.Image;
  sprite: Phaser.GameObjects.Sprite;
  tag: Phaser.GameObjects.Text;
  shattered: boolean;
}

export class WorkbenchScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private podSprite!: Phaser.GameObjects.Sprite;
  private coreSprite!: Phaser.GameObjects.Sprite;
  private coreGlow!: Phaser.GameObjects.Image;
  private wheelSprite!: Phaser.GameObjects.Image;
  private wheelRingGlow!: Phaser.GameObjects.Arc;
  private stageLeds: Phaser.GameObjects.Arc[] = [];
  private vials: VialActor[] = [];

  private scanlineBar!: Phaser.GameObjects.Rectangle;
  private scanlineGrid!: Phaser.GameObjects.Graphics;
  private powerDimOverlay!: Phaser.GameObjects.Rectangle;
  private boostAura!: Phaser.GameObjects.Arc;

  private wheelTargetAngle = 0;
  private isPodOpen = false;
  private isPowerFluctuating = false;
  private boostActive = false;
  private pulseTime = 0;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'WorkbenchScene' });
  }

  public init(): void {
    this.wheelTargetAngle = 0;
    this.isPodOpen = false;
    this.isPowerFluctuating = false;
    this.boostActive = false;
    this.pulseTime = 0;
    this.stageLeds = [];
    this.vials = [];
  }

  public preload(): void {
    this.load.image('lab_workbench', 'assets/backgrounds/lab_workbench.png');
    this.load.spritesheet('containment_pod', 'assets/sprites/containment_pod_2x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('meteorite_core_anim', 'assets/sprites/meteorite_core_pulse_8x4.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.image('decoder_wheel', 'assets/sprites/decoder_wheel.png');
    this.load.spritesheet('vials_sheet', 'assets/sprites/vials_sheet_2x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
  }

  public create(): void {
    this.createParticleTextures();

    // Background workbench
    this.bg = this.add.image(0, 0, 'lab_workbench').setOrigin(0.5, 0.5).setDepth(0);

    // Subtle analytical boost aura under the dock
    this.boostAura = this.add
      .circle(0, 0, 120, 0x32ff9a, 0)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(2);

    // Meteorite core glow halo
    this.coreGlow = this.add
      .image(0, 0, 'soft_glow')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0.45)
      .setTint(0x38e8ff)
      .setDepth(4);

    // Containment Pod (Frame 0 = closed, Frame 1 = popped open)
    this.podSprite = this.add
      .sprite(0, 0, 'containment_pod', 0)
      .setOrigin(0.5, 0.5)
      .setDepth(5);

    // Animated alien meteorite core inside/above pod
    if (!this.anims.exists('core_pulse')) {
      this.anims.create({
        key: 'core_pulse',
        frames: this.anims.generateFrameNumbers('meteorite_core_anim', {
          start: 0,
          end: 18,
        }),
        frameRate: 10,
        repeat: -1,
      });
    }
    this.coreSprite = this.add
      .sprite(0, 0, 'meteorite_core_anim', 0)
      .setOrigin(0.5, 0.5)
      .setDepth(6)
      .setAlpha(0.55)
      .play('core_pulse');

    // 3-Stage Mechanical Decoder Wheel
    this.wheelRingGlow = this.add
      .circle(0, 0, 90, 0x38e8ff, 0.08)
      .setStrokeStyle(2, 0x38e8ff, 0.4)
      .setDepth(4);

    this.wheelSprite = this.add
      .image(0, 0, 'decoder_wheel')
      .setOrigin(0.5, 0.5)
      .setDepth(7)
      .setInteractive({ useHandCursor: true });

    this.wheelSprite.on('pointerdown', () => {
      gameBus.emit('wheel:clicked');
    });

    // 3 Stage LED indicators around the decoder wheel
    for (let i = 0; i < 3; i++) {
      const led = this.add
        .circle(0, 0, 6, 0x2f4354, 1)
        .setStrokeStyle(1.5, 0x7799aa, 0.8)
        .setDepth(8);
      this.stageLeds.push(led);
    }

    // 3 Interactive Breakable Workbench Vials
    const vialDefs: Array<{ buffType: VialBuffType; tint: number; glowTint: number; label: string }> = [
      { buffType: 'credits', tint: 0xffaa44, glowTint: 0xff9922, label: '2× CR' },
      { buffType: 'stabilize', tint: 0x66f0ff, glowTint: 0x38e8ff, label: 'FREEZE' },
      { buffType: 'calibrate', tint: 0x66ffaa, glowTint: 0x32ff9a, label: 'AUTO' },
    ];

    for (const def of vialDefs) {
      const glow = this.add
        .image(0, 0, 'soft_glow')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setTint(def.glowTint)
        .setAlpha(0.5)
        .setDepth(8);

      const sprite = this.add
        .sprite(0, 0, 'vials_sheet', 0)
        .setOrigin(0.5, 0.5)
        .setTint(def.tint)
        .setDepth(9)
        .setInteractive({ useHandCursor: true });

      const tag = this.add
        .text(0, 0, def.label, {
          fontFamily: '"Space Mono", monospace',
          fontSize: '11px',
          color: '#e8f9ff',
          backgroundColor: 'rgba(6, 12, 20, 0.85)',
          padding: { x: 4, y: 2 },
        })
        .setOrigin(0.5, 0)
        .setDepth(10);

      const actor: VialActor = {
        buffType: def.buffType,
        tint: def.glowTint,
        label: def.label,
        glow,
        sprite,
        tag,
        shattered: false,
      };

      sprite.on('pointerdown', () => {
        this.shatterVial(actor);
      });

      this.vials.push(actor);
    }

    // Bright Green Scanline Data Wave (hidden until upload)
    this.scanlineGrid = this.add.graphics().setDepth(20).setAlpha(0);
    this.scanlineBar = this.add
      .rectangle(0, -60, 1280, 18, 0x32ff9a, 0.85)
      .setOrigin(0, 0.5)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(21)
      .setVisible(false);

    // Power fluctuation atmospheric dimmer
    this.powerDimOverlay = this.add
      .rectangle(0, 0, 1280, 720, 0x02060c, 0)
      .setOrigin(0, 0)
      .setDepth(18);

    // Subscribe to game events
    this.bindEvents();

    // Initial responsive layout + resize listener
    this.layout(this.scale.width, this.scale.height);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      this.unbindEvents();
    });
  }

  private createParticleTextures(): void {
    if (!this.textures.exists('soft_glow')) {
      const canvasTex = this.textures.createCanvas('soft_glow', 128, 128);
      if (canvasTex) {
        const ctx = canvasTex.getContext();
        const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
        grad.addColorStop(0, 'rgba(255,255,255,0.95)');
        grad.addColorStop(0.45, 'rgba(180,255,255,0.35)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 128, 128);
        canvasTex.refresh();
      }
    }
    if (!this.textures.exists('smoke_puff')) {
      const canvasTex = this.textures.createCanvas('smoke_puff', 64, 64);
      if (canvasTex) {
        const ctx = canvasTex.getContext();
        const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
        grad.addColorStop(0, 'rgba(255,255,255,0.85)');
        grad.addColorStop(0.6, 'rgba(255,255,255,0.35)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 64);
        canvasTex.refresh();
      }
    }
    if (!this.textures.exists('glass_shard')) {
      const canvasTex = this.textures.createCanvas('glass_shard', 16, 16);
      if (canvasTex) {
        const ctx = canvasTex.getContext();
        ctx.fillStyle = '#e8fbff';
        ctx.beginPath();
        ctx.moveTo(8, 1);
        ctx.lineTo(14, 11);
        ctx.lineTo(3, 14);
        ctx.closePath();
        ctx.fill();
        canvasTex.refresh();
      }
    }
  }

  private onStageLocked = (stage: StageId): void => {
    this.wheelTargetAngle += 120;
    this.tweens.add({
      targets: this.wheelSprite,
      angle: this.wheelTargetAngle,
      duration: 420,
      ease: 'Back.easeOut',
    });
    this.updateStageLeds(stage);
  };

  private onWheelNudge = (): void => {
    this.tweens.add({
      targets: this.wheelSprite,
      angle: this.wheelSprite.angle + 18,
      duration: 140,
      ease: 'Sine.easeOut',
    });
  };

  private onStageMistake = (): void => {
    // Shake wheel & vent harmless colored smoke
    const baseX = this.wheelSprite.x;
    this.tweens.add({
      targets: this.wheelSprite,
      x: baseX + 8,
      duration: 55,
      yoyo: true,
      repeat: 3,
      onComplete: () => {
        this.wheelSprite.x = baseX;
      },
    });
    this.spawnColoredSmoke(this.wheelSprite.x, this.wheelSprite.y);
    this.spawnColoredSmoke(this.podSprite.x, this.podSprite.y);
  };

  private onPodCracked = (): void => {
    this.isPodOpen = true;
    this.podSprite.setFrame(1);
    this.updateStageLeds(3, true);

    // Pop open animation for meteorite core
    this.tweens.add({
      targets: this.coreSprite,
      alpha: 1,
      scaleX: this.coreSprite.scaleX * 1.24,
      scaleY: this.coreSprite.scaleY * 1.24,
      duration: 380,
      ease: 'Back.easeOut',
    });
    this.tweens.add({
      targets: this.coreGlow,
      alpha: 0.95,
      scale: this.coreGlow.scale * 1.45,
      duration: 420,
      ease: 'Sine.easeOut',
    });

    this.playGreenScanlineWave();
  };

  private onPodReset = (_sampleIndex: number, coreTint: number): void => {
    this.isPodOpen = false;
    this.podSprite.setFrame(0);
    this.coreSprite.setTint(coreTint).setAlpha(0.55);
    this.coreGlow.setTint(coreTint).setAlpha(0.42);
    this.updateStageLeds(0);
    this.layout(this.scale.width, this.scale.height);
  };

  private onVialsRespawn = (): void => {
    for (const v of this.vials) {
      v.shattered = false;
      v.glow.setAlpha(0.5);
      v.sprite.setFrame(0).setAlpha(1).setInteractive({ useHandCursor: true });
      v.tag.setAlpha(1);
    }
  };

  private onPowerFluctuate = (active: boolean): void => {
    this.isPowerFluctuating = active;
    if (!active) {
      this.powerDimOverlay.setAlpha(0);
    }
  };

  private bindEvents(): void {
    gameBus.on('stage:locked', this.onStageLocked);
    gameBus.on('wheel:nudge', this.onWheelNudge);
    gameBus.on('stage:mistake', this.onStageMistake);
    gameBus.on('pod:cracked', this.onPodCracked);
    gameBus.on('pod:reset', this.onPodReset);
    gameBus.on('vials:respawn', this.onVialsRespawn);
    gameBus.on('power:fluctuate', this.onPowerFluctuate);
  }

  private unbindEvents(): void {
    gameBus.off('stage:locked', this.onStageLocked);
    gameBus.off('wheel:nudge', this.onWheelNudge);
    gameBus.off('stage:mistake', this.onStageMistake);
    gameBus.off('pod:cracked', this.onPodCracked);
    gameBus.off('pod:reset', this.onPodReset);
    gameBus.off('vials:respawn', this.onVialsRespawn);
    gameBus.off('power:fluctuate', this.onPowerFluctuate);
  }

  public setBoostVisual(active: boolean): void {
    this.boostActive = active;
  }

  private updateStageLeds(completedStages: number, allGreen = false): void {
    this.stageLeds.forEach((led, idx) => {
      if (allGreen || idx < completedStages) {
        led.setFillStyle(0x32ff9a, 1);
      } else if (idx === completedStages) {
        led.setFillStyle(0xffaa33, 1);
      } else {
        led.setFillStyle(0x2f4354, 1);
      }
    });
  }

  private shatterVial(actor: VialActor): void {
    if (actor.shattered) return;
    actor.shattered = true;
    actor.glow.setAlpha(0.12);
    actor.sprite.setFrame(1).disableInteractive();
    actor.tag.setAlpha(0.35);

    // Spawn glass shards & chemical splash
    const shards = this.add.particles(actor.sprite.x, actor.sprite.y, 'glass_shard', {
      speed: { min: 45, max: 165 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.9, end: 0.2 },
      alpha: { start: 1, end: 0 },
      tint: [0xffffff, actor.tint],
      lifespan: 480,
      quantity: 14,
      emitting: false,
    });
    shards.setDepth(15);
    shards.explode(14);
    this.time.delayedCall(550, () => shards.destroy());

    gameBus.emit('vial:shattered', actor.buffType);
  }

  private spawnColoredSmoke(x: number, y: number): void {
    const palette = [0xff6b8b, 0xffaa33, 0xb56bff, 0x38e8ff];
    const puff = this.add.particles(x, y, 'smoke_puff', {
      speed: { min: 25, max: 115 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.5, end: 2.3 },
      alpha: { start: 0.72, end: 0 },
      tint: palette,
      lifespan: 900,
      quantity: 16,
      emitting: false,
    });
    puff.setDepth(16);
    puff.explode(16);
    this.time.delayedCall(980, () => puff.destroy());
  }

  private playGreenScanlineWave(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    this.scanlineGrid.clear();
    this.scanlineGrid.lineStyle(1, 0x32ff9a, 0.22);
    for (let y = 0; y < h; y += 14) {
      this.scanlineGrid.lineBetween(0, y, w, y);
    }
    this.scanlineGrid.setAlpha(0.75);
    this.tweens.add({
      targets: this.scanlineGrid,
      alpha: 0,
      duration: 950,
      ease: 'Quad.easeOut',
    });

    this.scanlineBar
      .setPosition(0, -24)
      .setSize(w, 26)
      .setAlpha(0.9)
      .setVisible(true);

    this.tweens.add({
      targets: this.scanlineBar,
      y: h + 30,
      alpha: 0.15,
      duration: 780,
      ease: 'Cubic.easeInOut',
      onComplete: () => {
        this.scanlineBar.setVisible(false);
      },
    });
  }

  public layout(w: number, h: number): void {
    if (!this.bg) return;

    // Cover viewport with lab_workbench.png
    const scaleX = w / this.bg.width;
    const scaleY = h / this.bg.height;
    const bgScale = Math.max(scaleX, scaleY);
    this.bg.setPosition(w * 0.5, h * 0.5).setScale(bgScale);

    // Left interactive workbench dock occupies x in [0, w * 0.39]
    const dockCenterX = w * 0.195;
    const compact = h < 480 || w < 880;
    const podY = compact ? h * 0.43 : h * 0.41;
    const wheelY = compact ? h * 0.72 : h * 0.72;

    const unit = Math.min(w * 0.36, h * 0.55);
    const podScale = Math.max(0.24, Math.min(0.46, (unit * 0.62) / 512));
    const coreScale = podScale * (this.isPodOpen ? 1.18 : 0.92);
    const wheelScale = Math.max(0.22, Math.min(0.42, (unit * 0.54) / 512));

    this.podSprite.setPosition(dockCenterX, podY).setScale(podScale);
    this.coreSprite.setPosition(dockCenterX, podY).setScale(coreScale);
    this.coreGlow.setPosition(dockCenterX, podY).setScale(podScale * 3.1);
    this.boostAura.setPosition(dockCenterX, podY).setRadius(unit * 0.48);

    this.wheelSprite.setPosition(dockCenterX, wheelY).setScale(wheelScale);
    this.wheelRingGlow
      .setPosition(dockCenterX, wheelY)
      .setRadius(Math.max(42, wheelScale * 215));

    // Position 3 stage LEDs around top rim of the decoder wheel
    const ledR = Math.max(46, wheelScale * 230);
    const ledAngles = [-Math.PI * 0.75, -Math.PI * 0.5, -Math.PI * 0.25];
    this.stageLeds.forEach((led, idx) => {
      const a = ledAngles[idx];
      led.setPosition(
        dockCenterX + Math.cos(a) * ledR,
        wheelY + Math.sin(a) * ledR
      );
    });

    // Position 3 breakable workbench vials cleanly flanking the pod/wheel
    const vialScale = Math.max(0.16, Math.min(0.27, (unit * 0.34) / 512));
    const vialOffsets = [
      { x: dockCenterX - unit * 0.37, y: podY + unit * 0.08 },
      { x: dockCenterX + unit * 0.37, y: podY + unit * 0.08 },
      { x: dockCenterX + unit * 0.37, y: wheelY - unit * 0.02 },
    ];
    this.vials.forEach((v, idx) => {
      const pos = vialOffsets[idx];
      const clampedX = Math.max(32, Math.min(w * 0.37, pos.x));
      const clampedY = Math.max(96, Math.min(h - 52, pos.y));
      v.glow.setPosition(clampedX, clampedY).setScale(vialScale * 4.2);
      v.sprite.setPosition(clampedX, clampedY).setScale(vialScale);
      v.tag.setPosition(clampedX, clampedY + vialScale * 138);
    });

    this.powerDimOverlay.setSize(w, h);
  }

  public update(_time: number, delta: number): void {
    const dt = delta / 1000;
    this.pulseTime += dt;

    // Gentle core glow breathing
    const glowBase = this.isPodOpen ? 0.85 : 0.38;
    this.coreGlow.setAlpha(glowBase + Math.sin(this.pulseTime * 3.1) * 0.14);

    // Analytical boost aura pulse
    if (this.boostActive) {
      this.boostAura.setAlpha(0.14 + Math.sin(this.pulseTime * 5.5) * 0.06);
    } else {
      this.boostAura.setAlpha(0);
    }

    // Power fluctuation atmospheric flicker
    if (this.isPowerFluctuating) {
      const flicker =
        0.26 + Math.abs(Math.sin(this.pulseTime * 27)) * 0.16;
      this.powerDimOverlay.setAlpha(flicker);
    }
  }
}
