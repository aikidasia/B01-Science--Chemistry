import Phaser from 'phaser';
import { GasSimulation } from '../simulation';
import { AudioManager } from '../audio';
import { CrackEntity } from '../types';

interface SporeParticle {
  x: number;
  y: number;
  targetCrackId: number;
  speed: number;
  size: number;
  phase: number;
}

interface DustStreak {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
}

interface MistParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  radius: number;
}

interface SealedPatchVisual {
  angle: number;
  radiusFrac: number;
  alpha: number;
}

export class HabitatScene extends Phaser.Scene {
  private sim!: GasSimulation;
  private audio!: AudioManager;
  private onSceneReady?: () => void;

  // Layout geometry (recomputed on resize)
  private cx = 640;
  private floorY = 520;
  private domeR = 250;
  private scaleUnit = 1;

  // Background & environment
  private bgImage!: Phaser.GameObjects.Image;
  private skyOverlay!: Phaser.GameObjects.Graphics;
  private fxBackGraphics!: Phaser.GameObjects.Graphics;
  private domeBackGraphics!: Phaser.GameObjects.Graphics;
  private domeFrontGraphics!: Phaser.GameObjects.Graphics;
  private fxFrontGraphics!: Phaser.GameObjects.Graphics;

  // Sprites
  private auxLeft!: Phaser.GameObjects.Image;
  private auxRight!: Phaser.GameObjects.Image;
  private consoleSprite!: Phaser.GameObjects.Image;
  private officerSprite!: Phaser.GameObjects.Sprite;
  private gasTankSprite!: Phaser.GameObjects.Image;
  private heaterSprite!: Phaser.GameObjects.Image;
  private plantSprites: Phaser.GameObjects.Image[] = [];

  // Draggable sealant patch rack & active drag
  private rackPatch!: Phaser.GameObjects.Image;
  private rackLabel!: Phaser.GameObjects.Text;
  private dragPatch!: Phaser.GameObjects.Image;
  private isDraggingPatch = false;
  private rackX = 0;
  private rackY = 0;

  // Smooth visual states
  private visualAuxExtend = 0.33;
  private alarmFlashTime = 0;
  private starSeed: Array<{ nx: number; ny: number; r: number; phase: number }> = [];
  private dustStreaks: DustStreak[] = [];
  private spores: SporeParticle[] = [];
  private mists: MistParticle[] = [];
  private sealedPatches: SealedPatchVisual[] = [];
  private sporeSpawnAcc = 0;
  private mistSpawnAcc = 0;

  constructor() {
    super('HabitatScene');
  }

  public bindSystems(sim: GasSimulation, audio: AudioManager, onReady?: () => void): void {
    this.sim = sim;
    this.audio = audio;
    this.onSceneReady = onReady;
  }

  public preload(): void {
    this.load.image('mars_bg', 'assets/backgrounds/mars_exterior.png');
    this.load.image('officer_static', 'assets/sprites/officer.png');
    this.load.spritesheet('officer_idle', 'assets/sprites/officer_idle_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.image('bio_plant', 'assets/sprites/bio_plant.png');
    this.load.image('sealant_patch', 'assets/sprites/sealant_patch.png');
    this.load.image('aux_chamber', 'assets/sprites/aux_chamber.png');
    this.load.image('control_console', 'assets/sprites/control_console.png');
    this.load.image('solar_heater', 'assets/sprites/solar_heater.png');
    this.load.image('gas_tank', 'assets/sprites/gas_tank.png');
  }

  public create(): void {
    this.isDraggingPatch = false;
    this.spores = [];
    this.mists = [];
    this.sealedPatches = [];
    this.plantSprites = [];

    // Deterministic stars for Martian night sky
    this.starSeed = [];
    for (let i = 0; i < 42; i++) {
      this.starSeed.push({
        nx: ((i * 73 + 19) % 100) / 100,
        ny: ((i * 37 + 7) % 52) / 100,
        r: 1 + (i % 3) * 0.65,
        phase: i * 0.7,
      });
    }

    // Dust storm streaks
    this.dustStreaks = [];
    for (let i = 0; i < 36; i++) {
      this.dustStreaks.push({
        x: Math.random() * 1400,
        y: Math.random() * 720,
        len: 45 + Math.random() * 90,
        speed: 480 + Math.random() * 420,
        alpha: 0.25 + Math.random() * 0.4,
      });
    }

    // 1. Exterior Mars background
    this.bgImage = this.add.image(0, 0, 'mars_bg').setOrigin(0.5, 0.5).setDepth(0);
    this.skyOverlay = this.add.graphics().setDepth(1);
    this.fxBackGraphics = this.add.graphics().setDepth(2);

    // 2. Auxiliary expandable chambers (behind dome rim)
    this.auxLeft = this.add.image(0, 0, 'aux_chamber').setOrigin(0.82, 0.5).setDepth(3);
    this.auxRight = this.add.image(0, 0, 'aux_chamber').setOrigin(0.18, 0.5).setFlipX(true).setDepth(3);

    // 3. Dome interior backplate & floor deck
    this.domeBackGraphics = this.add.graphics().setDepth(4);

    // 4. Interior equipment & greenhouse plants
    this.gasTankSprite = this.add.image(0, 0, 'gas_tank').setOrigin(0.5, 1).setDepth(6);
    this.heaterSprite = this.add.image(0, 0, 'solar_heater').setOrigin(0.5, 1).setDepth(6);
    this.consoleSprite = this.add.image(0, 0, 'control_console').setOrigin(0.5, 1).setDepth(7);

    // 3 experimental greenhouse plants
    for (let i = 0; i < 3; i++) {
      const p = this.add.image(0, 0, 'bio_plant').setOrigin(0.5, 1).setDepth(7);
      this.plantSprites.push(p);
    }

    // 5. Mars Colony Life-Support Officer (animated idle spritesheet)
    if (!this.anims.exists('officer_idle_loop')) {
      this.anims.create({
        key: 'officer_idle_loop',
        frames: this.anims.generateFrameNumbers('officer_idle', { start: 0, end: 22 }),
        frameRate: 10,
        repeat: -1,
      });
    }
    this.officerSprite = this.add.sprite(0, 0, 'officer_idle', 0).setOrigin(0.5, 1).setDepth(8);
    this.officerSprite.play('officer_idle_loop');

    // 6. Geodesic Dome Glass, Struts, Cracks & Front FX
    this.domeFrontGraphics = this.add.graphics().setDepth(10);
    this.fxFrontGraphics = this.add.graphics().setDepth(12);

    // 7. Draggable Sealant Patch in Control Bay
    this.rackPatch = this.add
      .image(0, 0, 'sealant_patch')
      .setOrigin(0.5, 0.5)
      .setDepth(14)
      .setInteractive({ useHandCursor: true });

    this.rackLabel = this.add
      .text(0, 0, 'SEALANT\nDRAG', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#ffd88a',
        align: 'center',
        stroke: '#162026',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0)
      .setDepth(14);

    this.dragPatch = this.add
      .image(0, 0, 'sealant_patch')
      .setOrigin(0.5, 0.5)
      .setDepth(20)
      .setVisible(false);

    this.bindDragInput();

    this.layout(this.scale.width, this.scale.height);
    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
    });

    this.onSceneReady?.();
  }

  private bindDragInput(): void {
    this.rackPatch.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (!this.sim || this.sim.state.screen !== 'playing') return;
      this.audio?.unlock();
      this.audio?.playSfx('click', 0.45);
      this.isDraggingPatch = true;
      this.dragPatch.setVisible(true).setPosition(pointer.x, pointer.y).setScale(0.28 * this.scaleUnit);
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.isDraggingPatch) {
        this.dragPatch.setPosition(pointer.x, pointer.y);
      }
    });

    const endDrag = (pointer: Phaser.Input.Pointer) => {
      if (!this.isDraggingPatch) return;
      this.isDraggingPatch = false;
      this.dragPatch.setVisible(false);
      this.trySealAt(pointer.x, pointer.y);
    };

    this.input.on('pointerup', endDrag);
    this.input.on('pointerupoutside', endDrag);
  }

  private getCrackWorldPos(crack: CrackEntity): { x: number; y: number } {
    const r = this.domeR * crack.radiusFrac;
    return {
      x: this.cx + Math.cos(crack.angle) * r,
      y: this.floorY + Math.sin(crack.angle) * r,
    };
  }

  private trySealAt(px: number, py: number): void {
    if (!this.sim || this.sim.state.screen !== 'playing') return;
    const hitRadius = Math.max(58, 72 * this.scaleUnit);
    let bestCrack: CrackEntity | null = null;
    let bestDist = hitRadius;

    for (const crack of this.sim.state.cracks) {
      const pos = this.getCrackWorldPos(crack);
      const d = Phaser.Math.Distance.Between(px, py, pos.x, pos.y);
      if (d < bestDist) {
        bestDist = d;
        bestCrack = crack;
      }
    }

    if (bestCrack) {
      const pos = this.getCrackWorldPos(bestCrack);
      this.sealedPatches.push({
        angle: bestCrack.angle,
        radiusFrac: bestCrack.radiusFrac,
        alpha: 1,
      });
      // Burst of cyan-amber seal sparks
      for (let i = 0; i < 14; i++) {
        const ang = (Math.PI * 2 * i) / 14;
        const spd = 65 + Math.random() * 90;
        this.mists.push({
          x: pos.x,
          y: pos.y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.45,
          maxLife: 0.45,
          color: i % 2 === 0 ? 0x35c4b5 : 0xffc857,
          radius: 4 * this.scaleUnit,
        });
      }
      this.sim.sealCrack(bestCrack.id);
      this.audio?.playSfx('patch', 0.8);
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(18);
      }
    }
  }

  public spawnInjectBurst(): void {
    const gx = this.gasTankSprite.x;
    const gy = this.gasTankSprite.y - 70 * this.scaleUnit;
    for (let i = 0; i < 12; i++) {
      this.mists.push({
        x: gx + (Math.random() - 0.5) * 34 * this.scaleUnit,
        y: gy + (Math.random() - 0.5) * 20 * this.scaleUnit,
        vx: (Math.random() - 0.5) * 85,
        vy: -70 - Math.random() * 90,
        life: 0.65,
        maxLife: 0.65,
        color: 0x6ef7d8,
        radius: (4 + Math.random() * 4) * this.scaleUnit,
      });
    }
  }

  public spawnVentBurst(): void {
    const vx = this.cx;
    const vy = this.floorY - this.domeR * 1.02;
    for (let i = 0; i < 14; i++) {
      this.mists.push({
        x: vx + (Math.random() - 0.5) * 20 * this.scaleUnit,
        y: vy,
        vx: (Math.random() - 0.5) * 110,
        vy: -130 - Math.random() * 110,
        life: 0.6,
        maxLife: 0.6,
        color: 0xf4efe8,
        radius: (5 + Math.random() * 5) * this.scaleUnit,
      });
    }
  }

  private layout(w: number, h: number): void {
    // Cover-scale background
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);

    // Reserve top bar (~72px) and bottom control deck (~108px on desktop, ~82px compact)
    const compact = w <= 900 || h <= 460;
    const topSafe = compact ? 58 : 78;
    const bottomSafe = compact ? 86 : 112;
    const rightSafe = compact ? 96 : 124;

    const availH = Math.max(160, h - topSafe - bottomSafe);
    const availW = Math.max(280, w - rightSafe - 24);

    // Center dome slightly left of right-side pressure meter so it never collides
    this.cx = Math.min(w * 0.47, (w - rightSafe) * 0.5 + 8);
    this.domeR = Math.min(availH * 0.80, availW * 0.36, 310);
    this.floorY = topSafe + availH * 0.87;
    this.scaleUnit = Math.max(0.52, this.domeR / 260);

    // Position interior props proportionally along dome floor
    const s = this.scaleUnit;

    // Control console on left bay
    this.consoleSprite.setPosition(this.cx - this.domeR * 0.48, this.floorY + 3 * s).setScale(0.32 * s);

    // Officer standing at console (officer_idle frame is 512x512; base body height ~326px -> scale ~0.34*s)
    this.officerSprite.setPosition(this.cx - this.domeR * 0.66, this.floorY + 4 * s).setScale(0.34 * s);

    // Gas tank rack left-center
    this.gasTankSprite.setPosition(this.cx - this.domeR * 0.21, this.floorY + 2 * s).setScale(0.38 * s);

    // Experimental greenhouse plants in center-right bio-bay
    const plantOffsets = [0.02, 0.21, 0.40];
    this.plantSprites.forEach((p, idx) => {
      p.setPosition(this.cx + this.domeR * plantOffsets[idx], this.floorY + 2 * s).setScale(0.34 * s);
    });

    // Solar heater on far right of interior
    this.heaterSprite.setPosition(this.cx + this.domeR * 0.64, this.floorY + 2 * s).setScale(0.37 * s);

    // Sealant patch dispenser rack mounted clearly above control console (no overlap with officer)
    this.rackX = this.cx - this.domeR * 0.44;
    this.rackY = this.floorY - 146 * s;
    this.rackPatch.setPosition(this.rackX, this.rackY).setScale(0.23 * s);
    this.rackLabel
      .setPosition(this.rackX, this.rackY + 32 * s)
      .setFontSize(`${Math.max(10, Math.round(11 * s))}px`);

    // Aux chambers base Y
    this.auxLeft.setScale(0.46 * s);
    this.auxRight.setScale(0.46 * s);
    this.updateAuxChamberPositions();
  }

  private updateAuxChamberPositions(): void {
    const s = this.scaleUnit;
    const podY = this.floorY - 46 * s;
    // visualAuxExtend in [0, 1] maps volumeIndex [0..3]
    const slide = (0.14 + this.visualAuxExtend * 0.36) * this.domeR;
    this.auxLeft.setPosition(this.cx - this.domeR * 0.84 - slide * 0.45, podY);
    this.auxRight.setPosition(this.cx + this.domeR * 0.84 + slide * 0.45, podY);
  }

  public update(_time: number, delta: number): void {
    if (!this.sim) return;
    const dt = Math.min(delta / 1000, 0.05);
    const st = this.sim.state;

    // Smooth auxiliary chamber slide animation
    const targetExtend = st.volumeIndex / 3;
    this.visualAuxExtend += (targetExtend - this.visualAuxExtend) * Math.min(1, dt * 8);
    this.updateAuxChamberPositions();

    this.alarmFlashTime += dt;

    // Spawn continuous visual particles for active states
    this.mistSpawnAcc += dt;
    if (this.mistSpawnAcc >= 0.09) {
      this.mistSpawnAcc = 0;
      if (st.injecting && st.screen === 'playing') {
        this.spawnInjectBurst();
      }
      if (st.venting && st.screen === 'playing') {
        this.spawnVentBurst();
      }
      if (st.heaterOn && st.screen === 'playing') {
        this.mists.push({
          x: this.heaterSprite.x + (Math.random() - 0.5) * 44 * this.scaleUnit,
          y: this.heaterSprite.y - 30 * this.scaleUnit,
          vx: (Math.random() - 0.5) * 18,
          vy: -42 - Math.random() * 30,
          life: 0.9,
          maxLife: 0.9,
          color: 0xffa834,
          radius: (3.5 + Math.random() * 3) * this.scaleUnit,
        });
      }
    }

    // Spawn protective spores from greenhouse plants toward active micro-cracks!
    if (st.cracks.length > 0 && st.screen === 'playing') {
      this.sporeSpawnAcc += dt;
      if (this.sporeSpawnAcc >= 0.22 && this.spores.length < 36) {
        this.sporeSpawnAcc = 0;
        const plant = this.plantSprites[Math.floor(Math.random() * this.plantSprites.length)];
        const crack = st.cracks[Math.floor(Math.random() * st.cracks.length)];
        this.spores.push({
          x: plant.x + (Math.random() - 0.5) * 28 * this.scaleUnit,
          y: plant.y - 54 * this.scaleUnit,
          targetCrackId: crack.id,
          speed: (65 + Math.random() * 45) * this.scaleUnit,
          size: (3 + Math.random() * 2.5) * this.scaleUnit,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }

    // Update spores
    for (let i = this.spores.length - 1; i >= 0; i--) {
      const sp = this.spores[i];
      const target = st.cracks.find((c) => c.id === sp.targetCrackId);
      if (!target) {
        this.spores.splice(i, 1);
        continue;
      }
      const pos = this.getCrackWorldPos(target);
      const dx = pos.x - sp.x;
      const dy = pos.y - sp.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 12 * this.scaleUnit) {
        this.spores.splice(i, 1);
      } else {
        sp.phase += dt * 6;
        sp.x += (dx / dist) * sp.speed * dt + Math.cos(sp.phase) * 18 * dt;
        sp.y += (dy / dist) * sp.speed * dt;
      }
    }

    // Update mists
    for (let i = this.mists.length - 1; i >= 0; i--) {
      const m = this.mists[i];
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.life -= dt;
      if (m.life <= 0) this.mists.splice(i, 1);
    }

    // Fade sealed patches gently
    for (let i = this.sealedPatches.length - 1; i >= 0; i--) {
      this.sealedPatches[i].alpha -= dt * 0.25;
      if (this.sealedPatches[i].alpha <= 0) this.sealedPatches.splice(i, 1);
    }

    // Pulse rack sealant patch when cracks exist
    if (st.cracks.length > 0 && st.screen === 'playing') {
      const pulse = 1 + 0.14 * Math.sin(this.alarmFlashTime * 9);
      this.rackPatch.setScale(0.25 * this.scaleUnit * pulse);
      this.rackLabel.setColor('#ffcf5c');
    } else {
      this.rackPatch.setScale(0.23 * this.scaleUnit);
      this.rackLabel.setColor('#c9d5da');
    }

    // Tint solar heater slightly brighter when ON
    if (st.heaterOn) {
      this.heaterSprite.setTint(0xffdfaa);
    } else {
      this.heaterSprite.clearTint();
    }

    this.renderEnvironment(dt);
    this.renderDomeBack();
    this.renderDomeFront();
  }

  private renderEnvironment(dt: number): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const st = this.sim.state;

    this.skyOverlay.clear();
    this.fxBackGraphics.clear();

    // Night darkening + starry sky
    if (st.nightFactor > 0.02) {
      this.skyOverlay.fillStyle(0x0b1633, st.nightFactor * 0.62);
      this.skyOverlay.fillRect(0, 0, w, h);

      if (st.nightFactor > 0.3) {
        for (const star of this.starSeed) {
          const twinkle = 0.45 + 0.55 * Math.sin(this.alarmFlashTime * 2.4 + star.phase);
          this.skyOverlay.fillStyle(0xe8f4ff, (st.nightFactor - 0.25) * twinkle * 0.9);
          this.skyOverlay.fillCircle(star.nx * w, star.ny * h, star.r);
        }
      }
    }

    // Solar surge warm glare
    if (st.weather === 'surge') {
      this.skyOverlay.fillStyle(0xffa03b, 0.22);
      this.skyOverlay.fillRect(0, 0, w, h);
    }

    // Dust storm ochre haze + fast wind streaks
    if (st.stormIntensity > 0.04) {
      this.skyOverlay.fillStyle(0xb85224, st.stormIntensity * 0.38);
      this.skyOverlay.fillRect(0, 0, w, h);

      this.fxBackGraphics.lineStyle(2, 0xf2a66d, st.stormIntensity * 0.55);
      for (const d of this.dustStreaks) {
        d.x -= d.speed * (0.6 + st.stormIntensity * 0.7) * dt;
        d.y += 42 * dt;
        if (d.x < -d.len) {
          d.x = w + Math.random() * 140;
          d.y = Math.random() * h;
        }
        if (d.y > h) d.y = 0;
        this.fxBackGraphics.beginPath();
        this.fxBackGraphics.moveTo(d.x, d.y);
        this.fxBackGraphics.lineTo(d.x + d.len, d.y - 8);
        this.fxBackGraphics.strokePath();
      }
    }
  }

  private renderDomeBack(): void {
    const g = this.domeBackGraphics;
    const st = this.sim.state;
    const s = this.scaleUnit;
    g.clear();

    // Interior subtle atmospheric backdrop inside geodesic dome
    const isCold = st.tempK < 270;
    const isHot = st.tempK > 318 || st.heaterOn;
    let fillCol = 0x1c313a;
    let fillAlpha = 0.34;
    if (isCold) {
      fillCol = 0x1a4468;
      fillAlpha = 0.44;
    } else if (isHot) {
      fillCol = 0x4f2c1b;
      fillAlpha = 0.36;
    }

    g.fillStyle(fillCol, fillAlpha);
    g.beginPath();
    g.arc(this.cx, this.floorY, this.domeR, Math.PI, Math.PI * 2, false);
    g.closePath();
    g.fillPath();

    // Red hull alarm strobe glow inside dome when in danger
    if (st.pressureZone === 'high_danger' || st.pressureZone === 'low_danger') {
      const pulse = 0.14 + 0.18 * (0.5 + 0.5 * Math.sin(this.alarmFlashTime * 11));
      g.fillStyle(0xff2a2a, pulse);
      g.beginPath();
      g.arc(this.cx, this.floorY, this.domeR * 0.99, Math.PI, Math.PI * 2, false);
      g.closePath();
      g.fillPath();
    }

    // Crisp terracotta-and-white habitat foundation deck
    const deckW = this.domeR * 2.16;
    const deckH = 38 * s;
    const deckX = this.cx - deckW * 0.5;
    const deckY = this.floorY;

    // White composite upper rim
    g.fillStyle(0xf4efe8, 1);
    g.fillRoundedRect(deckX, deckY - 6 * s, deckW, 14 * s, 5 * s);
    // Terracotta structural girder base
    g.fillStyle(0xc85a32, 1);
    g.fillRoundedRect(deckX + 8 * s, deckY + 7 * s, deckW - 16 * s, deckH - 8 * s, 6 * s);
    // Slate-teal mechanical trim stripe
    g.fillStyle(0x253842, 1);
    g.fillRect(deckX + 18 * s, deckY + 14 * s, deckW - 36 * s, 8 * s);
    // Crisp dark outline
    g.lineStyle(2.5, 0x1c2930, 1);
    g.strokeRoundedRect(deckX, deckY - 6 * s, deckW, deckH + 5 * s, 6 * s);

    // Sealant dispenser backing plate
    g.fillStyle(0x1c2930, 0.85);
    g.fillRoundedRect(this.rackX - 36 * s, this.rackY - 36 * s, 72 * s, 72 * s, 8 * s);
    g.lineStyle(2, st.cracks.length > 0 ? 0xffb833 : 0xd8cfc4, 1);
    g.strokeRoundedRect(this.rackX - 36 * s, this.rackY - 36 * s, 72 * s, 72 * s, 8 * s);
  }

  private renderDomeFront(): void {
    const g = this.domeFrontGraphics;
    const fx = this.fxFrontGraphics;
    const st = this.sim.state;
    const s = this.scaleUnit;
    g.clear();
    fx.clear();

    // 1. Geodesic Dome Glass Arcs & Triangular Struts
    const r = this.domeR;
    // Subtle cyan-white glass rim sheen
    g.lineStyle(6 * s, 0xdff7ff, 0.28);
    g.beginPath();
    g.arc(this.cx, this.floorY, r - 3 * s, Math.PI, Math.PI * 2, false);
    g.strokePath();

    // Geodesic horizontal latitude rings (2 rings)
    g.lineStyle(1.8 * s, 0xf4efe8, 0.42);
    const latHeights = [0.36, 0.68];
    for (const lh of latHeights) {
      const y = this.floorY - r * lh;
      const halfSpan = Math.sqrt(Math.max(0, r * r - (r * lh) * (r * lh)));
      g.beginPath();
      g.moveTo(this.cx - halfSpan, y);
      g.lineTo(this.cx + halfSpan, y);
      g.strokePath();
    }

    // Geodesic radial/ribbed struts
    const ribCount = 6;
    for (let i = 1; i < ribCount; i++) {
      const frac = i / ribCount;
      const ang = Math.PI + frac * Math.PI;
      const ex = this.cx + Math.cos(ang) * r;
      const ey = this.floorY + Math.sin(ang) * r;
      const baseX = this.cx + (frac - 0.5) * r * 1.45;
      g.lineStyle(1.8 * s, 0xf4efe8, 0.36);
      g.beginPath();
      g.moveTo(baseX, this.floorY);
      g.lineTo(ex, ey);
      g.strokePath();
    }

    // Main outer structural dome arch (white + slate-teal border)
    g.lineStyle(5 * s, 0x1c2930, 0.95);
    g.beginPath();
    g.arc(this.cx, this.floorY, r, Math.PI, Math.PI * 2, false);
    g.strokePath();

    g.lineStyle(2.6 * s, 0xf4efe8, 0.95);
    g.beginPath();
    g.arc(this.cx, this.floorY, r, Math.PI, Math.PI * 2, false);
    g.strokePath();

    // Top pressure vent valve cap
    g.fillStyle(0xc85a32, 1);
    g.fillRoundedRect(this.cx - 18 * s, this.floorY - r - 9 * s, 36 * s, 14 * s, 4 * s);
    g.lineStyle(2, 0x1c2930, 1);
    g.strokeRoundedRect(this.cx - 18 * s, this.floorY - r - 9 * s, 36 * s, 14 * s, 4 * s);

    // 2. Frost crystals on glass rim during freezing temperatures
    if (st.tempK < 274) {
      const frostAlpha = Math.min(0.65, (274 - st.tempK) / 38);
      g.lineStyle(8 * s, 0xa8e6ff, frostAlpha);
      g.beginPath();
      g.arc(this.cx, this.floorY, r - 6 * s, Math.PI * 1.03, Math.PI * 1.97, false);
      g.strokePath();
    }

    // 3. Protective spores drifting from plants to cracks
    for (const sp of this.spores) {
      fx.fillStyle(0x5ef2a8, 0.85);
      fx.fillCircle(sp.x, sp.y, sp.size);
      fx.fillStyle(0xd9fff0, 0.9);
      fx.fillCircle(sp.x, sp.y, sp.size * 0.45);
    }

    // 4. Mist / heat / seal burst particles
    for (const m of this.mists) {
      const a = Math.max(0, m.life / m.maxLife);
      fx.fillStyle(m.color, a * 0.78);
      fx.fillCircle(m.x, m.y, m.radius * (0.6 + 0.5 * (1 - a)));
    }

    // 5. Active Micro-Cracks on the geodesic dome
    for (const crack of st.cracks) {
      const pos = this.getCrackWorldPos(crack);
      const pulse = 0.75 + 0.25 * Math.sin(this.alarmFlashTime * 10 + crack.id);

      // Spore protective ring around crack
      if (crack.sporeCover > 0.08) {
        fx.lineStyle(3 * s, 0x5ef2a8, crack.sporeCover * 0.75);
        fx.strokeCircle(pos.x, pos.y, 26 * s);
      }

      // Target highlight ring when dragging sealant patch
      if (this.isDraggingPatch) {
        fx.lineStyle(3 * s, 0xffd166, 0.9 * pulse);
        fx.strokeCircle(pos.x, pos.y, 38 * s);
      } else {
        fx.lineStyle(2 * s, 0xff5a36, 0.75 * pulse);
        fx.strokeCircle(pos.x, pos.y, 22 * s + 6 * s * pulse);
      }

      // Jagged crack fracture lines
      fx.lineStyle(2.5 * s, 0xe8fbff, 0.95);
      const branches = [
        [-18, -10, -5, 2],
        [-5, 2, 16, -12],
        [-5, 2, 14, 14],
        [-5, 2, -14, 16],
      ];
      for (const [x1, y1, x2, y2] of branches) {
        fx.beginPath();
        fx.moveTo(pos.x + x1 * s, pos.y + y1 * s);
        fx.lineTo(pos.x + x2 * s, pos.y + y2 * s);
        fx.strokePath();
      }

      // Escaping gas stream outward from dome
      const outX = Math.cos(crack.angle);
      const outY = Math.sin(crack.angle);
      fx.lineStyle(3 * s, 0xbef5ff, 0.55 * pulse);
      for (let k = 0; k < 3; k++) {
        const len = (18 + ((this.alarmFlashTime * 90 + k * 14) % 34)) * s;
        const spread = (k - 1) * 7 * s;
        fx.beginPath();
        fx.moveTo(pos.x, pos.y);
        fx.lineTo(pos.x + outX * len - outY * spread, pos.y + outY * len + outX * spread);
        fx.strokePath();
      }
    }

    // 6. Recently sealed patches fading cleanly
    for (const sp of this.sealedPatches) {
      const rPos = this.domeR * sp.radiusFrac;
      const sx = this.cx + Math.cos(sp.angle) * rPos;
      const sy = this.floorY + Math.sin(sp.angle) * rPos;
      fx.fillStyle(0xf5a623, sp.alpha * 0.7);
      fx.fillCircle(sx, sy, 16 * s);
      fx.lineStyle(2, 0x35c4b5, sp.alpha);
      fx.strokeCircle(sx, sy, 18 * s);
    }

    // 7. Drag trajectory line from rack to pointer
    if (this.isDraggingPatch) {
      fx.lineStyle(2.5, 0xffd166, 0.7);
      fx.beginPath();
      fx.moveTo(this.rackX, this.rackY);
      fx.lineTo(this.dragPatch.x, this.dragPatch.y);
      fx.strokePath();
    }
  }
}
