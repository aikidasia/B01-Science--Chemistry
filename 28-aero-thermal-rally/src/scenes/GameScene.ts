import Phaser from 'phaser';
import type { ControlInputs, CourseData, FailureReason, GasPhysicsState, RunResult } from '../types';
import {
  P_REDLINE_KPA,
  P_WARN_KPA,
  V_NEUTRAL,
  WORLD_HEIGHT,
  createInitialPhysicsState,
  stepGasPhysics,
} from '../physics';
import { buildRallyCourse } from '../course';
import { BrassHud } from '../hud';
import { RallyAudio } from '../audio';
import { saveRunProgress } from '../platform';
import { updateWindowGameState } from '../main';

interface PickupVisual {
  defIndex: number;
  sprite: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Image;
  baseY: number;
}

interface CheckpointVisual {
  defIndex: number;
  sprite: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
}

export class GameScene extends Phaser.Scene {
  private course!: CourseData;
  private phys!: GasPhysicsState;
  private hud!: BrassHud;
  private audio!: RallyAudio;

  // Background parallax layers (screen-fixed, scrolled by world X)
  private skyTile!: Phaser.GameObjects.TileSprite;
  private cloudTile!: Phaser.GameObjects.TileSprite;
  private mountainTile!: Phaser.GameObjects.TileSprite;
  private coldTintOverlay!: Phaser.GameObjects.Rectangle;

  // World-space entities
  private worldContainer!: Phaser.GameObjects.Container;
  private zoneGfx!: Phaser.GameObjects.Graphics;
  private windGfx!: Phaser.GameObjects.Graphics;
  private finishContainer!: Phaser.GameObjects.Container;
  private balloonSprite!: Phaser.GameObjects.Image;
  private lanternGlow!: Phaser.GameObjects.Image;
  private burnerFlame!: Phaser.GameObjects.Image;
  private ventSteam!: Phaser.GameObjects.Image;

  private obstacleSprites: Phaser.GameObjects.Image[] = [];
  private pickupVisuals: PickupVisual[] = [];
  private checkpointVisuals: CheckpointVisual[] = [];

  // Weather specks (screen-space snow & wind streaks)
  private weatherParticles: { x: number; y: number; vx: number; vy: number; size: number }[] = [];

  // Keyboard & override inputs
  private keys!: {
    space: Phaser.Input.Keyboard.Key;
    up: Phaser.Input.Keyboard.Key;
    w: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    v: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
  };
  private syntheticInputs: Partial<ControlInputs> = {};

  // Pause overlay
  private pauseOverlay!: Phaser.GameObjects.Container;
  private paused = false;
  private ended = false;

  // Run telemetry
  private elapsedSec = 0;
  private score = 0;
  private checkpointsPassed = 0;
  private peakTempK = 350;
  private minTempK = 350;
  private peakVolumeM3 = 117;
  private peakPressureKPa = 155;
  private lastZoneId = '';
  private worldScale = 1;
  private worldOffsetY = 0;
  private cameraX = 0;

  private onResizeBound!: (size: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'GameScene' });
  }

  public create(): void {
    // Reset all per-run flags & arrays cleanly
    this.paused = false;
    this.ended = false;
    this.elapsedSec = 0;
    this.score = 0;
    this.checkpointsPassed = 0;
    this.lastZoneId = '';
    this.syntheticInputs = {};
    this.obstacleSprites = [];
    this.pickupVisuals = [];
    this.checkpointVisuals = [];

    this.course = buildRallyCourse();
    this.phys = createInitialPhysicsState();
    this.peakTempK = this.phys.tempEnvK;
    this.minTempK = this.phys.tempEnvK;
    this.peakVolumeM3 = this.phys.volumeM3;
    this.peakPressureKPa = this.phys.pressureKPa;

    // Audio
    this.audio = new RallyAudio(this);
    this.audio.unlockAndStartBgm();

    // Screen-fixed parallax skyscape
    this.skyTile = this.add.tileSprite(0, 0, 1280, 720, 'sky_backdrop').setOrigin(0, 0).setDepth(0);
    this.cloudTile = this.add.tileSprite(0, 0, 1280, 720, 'mid_clouds').setOrigin(0, 0).setAlpha(0.9).setDepth(1);
    this.mountainTile = this.add.tileSprite(0, 0, 1280, 720, 'far_mountains').setOrigin(0, 0).setDepth(2);

    // World container scaled to viewport height (virtual worldHeight = 720)
    this.worldContainer = this.add.container(0, 0).setDepth(10);

    // Zone atmosphere visuals (cold storm fronts & gale ribbons)
    this.zoneGfx = this.add.graphics();
    this.worldContainer.add(this.zoneGfx);
    this.drawCourseZones();

    // Build obstacles (snow-capped peaks & overhanging ice arches)
    for (const obs of this.course.obstacles) {
      if (obs.kind === 'peak') {
        const spr = this.add
          .image(obs.x, WORLD_HEIGHT + 14, 'mountain_peak')
          .setOrigin(0.5, 1)
          .setDisplaySize(obs.width * 1.25, obs.height * 1.15);
        this.worldContainer.add(spr);
        this.obstacleSprites.push(spr);
      } else {
        const spr = this.add
          .image(obs.x, -12, 'ice_arch')
          .setOrigin(0.5, 0)
          .setDisplaySize(obs.width * 1.22, obs.height * 1.2);
        this.worldContainer.add(spr);
        this.obstacleSprites.push(spr);
      }
    }

    // Build rally checkpoints
    this.course.checkpoints.forEach((cp, idx) => {
      const spr = this.add
        .image(cp.x, cp.y, 'checkpoint_banner')
        .setOrigin(0.5, 0.55)
        .setScale(0.48);
      const lbl = this.add
        .text(cp.x, cp.y - 108, `CHECKPOINT ${cp.index}`, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '13px',
          fontStyle: 'bold',
          color: '#fff4cf',
          stroke: '#2c190b',
          strokeThickness: 3,
        })
        .setOrigin(0.5);
      this.worldContainer.add([spr, lbl]);
      this.checkpointVisuals.push({ defIndex: idx, sprite: spr, label: lbl });
    });

    // Build collectibles (Propane Canisters & Upgraded Brass Valves)
    this.course.pickups.forEach((p, idx) => {
      const glow = this.add
        .image(p.x, p.y, 'glow_dot')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setAlpha(p.kind === 'valve' ? 0.65 : 0.45)
        .setScale(p.kind === 'valve' ? 1.45 : 1.15);
      const spr = this.add
        .image(p.x, p.y, p.kind === 'valve' ? 'valve_upgrade' : 'fuel_canister')
        .setOrigin(0.5)
        .setScale(p.kind === 'valve' ? 0.28 : 0.34);
      this.worldContainer.add([glow, spr]);
      this.pickupVisuals.push({ defIndex: idx, sprite: spr, glow, baseY: p.y });
    });

    // Build Rally Finish Banner Arch
    this.finishContainer = this.add.container(this.course.finishX, 0);
    const finGfx = this.add.graphics();
    // Twin timber & brass finish pylons spanning the sky
    finGfx.fillStyle(0x5c361a, 1);
    finGfx.fillRect(-16, 40, 14, WORLD_HEIGHT - 40);
    finGfx.fillRect(102, 40, 14, WORLD_HEIGHT - 40);
    finGfx.lineStyle(3, 0xf2c25b, 1);
    finGfx.strokeRect(-16, 40, 14, WORLD_HEIGHT - 40);
    finGfx.strokeRect(102, 40, 14, WORLD_HEIGHT - 40);
    // Checkered crimson & gold overhead finish banner
    finGfx.fillStyle(0xa82a1e, 1);
    finGfx.fillRoundedRect(-28, 70, 156, 54, 10);
    finGfx.lineStyle(3, 0xffd97d, 1);
    finGfx.strokeRoundedRect(-28, 70, 156, 54, 10);
    const finTxt = this.add
      .text(50, 97, 'RALLY FINISH', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#fff6da',
        stroke: '#351408',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    this.finishContainer.add([finGfx, finTxt]);
    this.worldContainer.add(this.finishContainer);

    // Player Hot-Air Balloon + warm lantern glow + burner flame + steam vent
    this.lanternGlow = this.add
      .image(this.phys.x, this.phys.y, 'glow_dot')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0.6)
      .setScale(0.85);
    this.burnerFlame = this.add
      .image(this.phys.x, this.phys.y, 'glow_dot')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0)
      .setScale(0.95);
    this.ventSteam = this.add
      .image(this.phys.x, this.phys.y, 'steam_puff')
      .setAlpha(0)
      .setScale(1.1);
    this.balloonSprite = this.add
      .image(this.phys.x, this.phys.y, 'balloon')
      .setOrigin(0.5, 0.5)
      .setScale(0.32);
    this.worldContainer.add([this.lanternGlow, this.burnerFlame, this.ventSteam, this.balloonSprite]);

    // Screen-space cold front tint & dynamic wind/snow streaks
    this.coldTintOverlay = this.add
      .rectangle(0, 0, 1280, 720, 0x3b8cc4, 0)
      .setOrigin(0, 0)
      .setDepth(25);
    this.windGfx = this.add.graphics().setDepth(26);

    // Seed ambient weather particles
    this.weatherParticles = [];
    for (let i = 0; i < 42; i++) {
      this.weatherParticles.push({
        x: Math.random() * 1280,
        y: Math.random() * 720,
        vx: -40 - Math.random() * 50,
        vy: 30 + Math.random() * 60,
        size: 2 + Math.random() * 3,
      });
    }

    // Brass HUD
    this.hud = new BrassHud(this, {
      onTogglePause: () => this.togglePause(),
      onToggleMute: () => {
        const m = this.audio.toggleMute();
        this.hud.setMutedVisual(m);
      },
    });
    this.hud.showAlert('PULSE BURNER TO CLIMB · WATCH TANK PRESSURE!', '#ffe8a8', 3.0);

    // Pause Overlay (hidden initially)
    this.createPauseOverlay();

    // Keyboard bindings
    const kb = this.input.keyboard!;
    this.keys = {
      space: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      up: kb.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
      w: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      down: kb.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
      s: kb.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      v: kb.addKey(Phaser.Input.Keyboard.KeyCodes.V),
      left: kb.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
      a: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      right: kb.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
      d: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
    };

    kb.on('keydown-P', () => this.togglePause());
    kb.on('keydown-ESC', () => this.togglePause());
    kb.on('keydown-M', () => {
      const m = this.audio.toggleMute();
      this.hud.setMutedVisual(m);
    });

    // Resize listener with clean shutdown unsubscribe
    this.onResizeBound = (size: Phaser.Structs.Size) => this.applyLayout(size.width, size.height);
    this.scale.on('resize', this.onResizeBound);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', this.onResizeBound);
      this.audio.destroy();
      this.hud.destroy();
    });

    this.applyLayout(this.scale.width, this.scale.height);
    this.syncWorldVisuals(0.016);
    this.publishState();
  }

  private drawCourseZones(): void {
    const g = this.zoneGfx;
    g.clear();
    for (const z of this.course.zones) {
      const w = z.xEnd - z.xStart;
      if (z.kind === 'cold_front') {
        // Icy translucent glacial downdraft column
        g.fillStyle(0x52b6ec, 0.16);
        g.fillRect(z.xStart, 0, w, WORLD_HEIGHT);
        g.lineStyle(2, 0x9ce3ff, 0.32);
        g.strokeRect(z.xStart, 0, w, WORLD_HEIGHT);
        // Subtle downward chevron indicators
        g.lineStyle(2.5, 0xb8eeff, 0.34);
        for (let x = z.xStart + 70; x < z.xEnd - 50; x += 140) {
          for (let y = 130; y < 560; y += 160) {
            g.beginPath();
            g.moveTo(x - 14, y - 8);
            g.lineTo(x, y + 8);
            g.lineTo(x + 14, y - 8);
            g.strokePath();
          }
        }
      } else {
        // Alpine Gale horizontal wind corridor
        const isTail = (z.windX ?? 0) >= 0;
        g.fillStyle(isTail ? 0x62d99b : 0xf59f5b, 0.10);
        g.fillRect(z.xStart, 60, w, WORLD_HEIGHT - 120);
        g.lineStyle(2, isTail ? 0x9df5c5 : 0xffc68f, 0.35);
        for (let y = 140; y < 580; y += 110) {
          for (let x = z.xStart + 40; x < z.xEnd - 70; x += 150) {
            const dir = isTail ? 1 : -1;
            g.beginPath();
            g.moveTo(x, y);
            g.lineTo(x + 48 * dir, y);
            g.lineTo(x + 36 * dir, y - 7);
            g.moveTo(x + 48 * dir, y);
            g.lineTo(x + 36 * dir, y + 7);
            g.strokePath();
          }
        }
      }
    }
  }

  private createPauseOverlay(): void {
    this.pauseOverlay = this.add.container(0, 0).setDepth(80).setVisible(false);
    const dimmer = this.add.rectangle(0, 0, 2000, 1200, 0x101822, 0.62);
    const box = this.add.graphics();
    box.fillStyle(0x28190e, 0.95).fillRoundedRect(-170, -110, 340, 220, 16);
    box.lineStyle(3, 0xdba952, 1).strokeRoundedRect(-170, -110, 340, 220, 16);

    const header = this.add
      .text(0, -64, 'FLIGHT PAUSED', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '28px',
        fontStyle: 'bold',
        color: '#fff4d4',
      })
      .setOrigin(0.5);

    const resumeBtn = this.makeOverlayButton(0, -4, 'RESUME', 0x9e3612, () => this.setPaused(false));
    const restartBtn = this.makeOverlayButton(0, 58, 'RESTART RALLY', 0x3b2a1c, () =>
      this.scene.restart()
    );

    this.pauseOverlay.add([dimmer, box, header, resumeBtn, restartBtn]);
    this.pauseOverlay.setScrollFactor(0, 0, true);
  }

  private makeOverlayButton(
    x: number,
    y: number,
    label: string,
    fillColor: number,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const bg = this.add.graphics();
    bg.fillStyle(fillColor, 1).fillRoundedRect(-108, -22, 216, 44, 10);
    bg.lineStyle(2, 0xe0b055, 1).strokeRoundedRect(-108, -22, 216, 44, 10);
    const txt = this.add
      .text(0, 0, label, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#fff4d4',
      })
      .setOrigin(0.5);
    c.add([bg, txt]);
    c.setInteractive(new Phaser.Geom.Rectangle(-108, -22, 216, 44), Phaser.Geom.Rectangle.Contains);
    c.on('pointerdown', onClick);
    return c;
  }

  public setPaused(p: boolean): void {
    if (this.ended) return;
    this.paused = p;
    this.pauseOverlay.setVisible(p);
    if (p) {
      this.audio.setBurnerActive(false);
    }
    this.publishState();
  }

  public togglePause(): void {
    this.setPaused(!this.paused);
  }

  public setSyntheticInputs(inputs: Partial<ControlInputs>): void {
    this.syntheticInputs = { ...this.syntheticInputs, ...inputs };
  }

  private applyLayout(width: number, height: number): void {
    const skyScale = Math.max(height / 1024, width / 2048);
    this.skyTile.setSize(width, height).setTileScale(skyScale, skyScale);

    const cloudScale = Math.max(height / 1024, 0.45);
    this.cloudTile.setSize(width, height).setTileScale(cloudScale, cloudScale);

    const mtnScale = Math.max(height / 940, 0.48);
    this.mountainTile.setPosition(0, 34).setSize(width, height).setTileScale(mtnScale, mtnScale);

    this.coldTintOverlay.setSize(width, height);

    // Scale virtual 720px world height to fit viewport cleanly
    this.worldScale = height / WORLD_HEIGHT;
    this.worldOffsetY = 0;
    this.worldContainer.setScale(this.worldScale);

    this.hud.layout(width, height);
    this.pauseOverlay.setPosition(width * 0.5, height * 0.5);
  }

  private sampleInputs(): ControlInputs {
    let burner =
      this.keys.space.isDown ||
      this.keys.up.isDown ||
      this.keys.w.isDown ||
      this.hud.pointerBurner ||
      Boolean(this.syntheticInputs.burner);

    let vent =
      this.keys.down.isDown ||
      this.keys.s.isDown ||
      this.keys.v.isDown ||
      this.hud.pointerVent ||
      Boolean(this.syntheticInputs.vent);

    let trim = 0;
    if (this.keys.left.isDown || this.keys.a.isDown || this.hud.pointerTrimLeft) trim -= 1;
    if (this.keys.right.isDown || this.keys.d.isDown || this.hud.pointerTrimRight) trim += 1;
    if (typeof this.syntheticInputs.trim === 'number') trim = this.syntheticInputs.trim;

    // Hardware gamepad support
    try {
      const pads = navigator.getGamepads?.();
      if (pads) {
        for (const pad of pads) {
          if (!pad) continue;
          if (pad.buttons[0]?.pressed || pad.buttons[7]?.pressed || pad.buttons[12]?.pressed) {
            burner = true;
          }
          if (pad.buttons[1]?.pressed || pad.buttons[6]?.pressed || pad.buttons[13]?.pressed) {
            vent = true;
          }
          const axisX = pad.axes[0] ?? 0;
          if (Math.abs(axisX) > 0.25) trim = Math.sign(axisX);
          if (pad.buttons[14]?.pressed) trim = -1;
          if (pad.buttons[15]?.pressed) trim = 1;
        }
      }
    } catch {
      // Ignore gamepad access errors
    }

    return { burner, vent, trim: Phaser.Math.Clamp(trim, -1, 1) };
  }

  public stepSimulation(dt: number): void {
    if (this.paused || this.ended) return;

    const inputs = this.sampleInputs();
    const prevVent = this.phys.venting;

    const outcome = stepGasPhysics(this.phys, inputs, this.course.zones, dt);
    this.elapsedSec += dt;

    // Track telemetry for Chemistry Flight Log
    this.peakTempK = Math.max(this.peakTempK, this.phys.tempEnvK);
    this.minTempK = Math.min(this.minTempK, this.phys.tempEnvK);
    this.peakVolumeM3 = Math.max(this.peakVolumeM3, this.phys.volumeM3);
    this.peakPressureKPa = Math.max(this.peakPressureKPa, this.phys.pressureKPa);

    // Distance score
    const distanceM = Math.max(0, (this.phys.x - 180) / this.course.pixelsPerMeter);
    this.score = Math.max(this.score, Math.floor(distanceM * 0.5) + this.checkpointsPassed * 250);

    // Zone entry banner notifications
    let activeZoneId = '';
    for (const z of this.course.zones) {
      if (this.phys.x >= z.xStart && this.phys.x <= z.xEnd) {
        activeZoneId = z.id;
        if (this.lastZoneId !== z.id) {
          this.lastZoneId = z.id;
          if (z.kind === 'cold_front') {
            this.hud.showAlert(`❄ ${z.label} (${z.ambientTempK}K) — ENVELOPE COOLING!`, '#9de8ff', 2.4);
          } else {
            const arrow = (z.windX ?? 0) > 0 ? '▶▶' : '◀◀';
            this.hud.showAlert(`${arrow} ${z.label} — USE TRIM!`, '#ffe199', 2.2);
          }
          this.audio.playOneShot('sfx_wind', 0.35);
        }
        break;
      }
    }
    if (!activeZoneId) this.lastZoneId = '';

    // Audio updates
    this.audio.setBurnerActive(this.phys.burnerOn);
    if (this.phys.venting && !prevVent) {
      this.audio.playOneShot('sfx_vent', 0.45);
    }
    const warnRatio =
      this.phys.pressureKPa >= P_WARN_KPA
        ? Phaser.Math.Clamp(
            (this.phys.pressureKPa - P_WARN_KPA) / (P_REDLINE_KPA - P_WARN_KPA),
            0.05,
            1
          )
        : 0;
    this.audio.update(dt, warnRatio, this.phys.inColdFront || Math.abs(this.phys.windX) > 20);

    // Check pickups (Fuel canisters & Valve upgrades)
    this.checkPickups();

    // Check rally checkpoints
    this.checkCheckpoints();

    // Check failure conditions
    if (outcome.ruptured) {
      this.finishRun('rupture');
      return;
    }
    if (outcome.outOfFuelAndGrounded) {
      this.finishRun('fuel');
      return;
    }
    if (this.checkObstacleCollision()) {
      this.finishRun('collision');
      return;
    }

    // Check Victory (Finish Banner crossed)
    if (this.phys.x >= this.course.finishX) {
      this.finishRun('victory');
      return;
    }

    this.syncWorldVisuals(dt);
    this.hud.update(this.phys, distanceM, this.course.totalDistanceM, this.score, dt);
    this.publishState();
  }

  private checkPickups(): void {
    for (const pv of this.pickupVisuals) {
      const def = this.course.pickups[pv.defIndex];
      if (def.collected) continue;
      const dx = this.phys.x - def.x;
      const dy = this.phys.y - def.y;
      if (dx * dx + dy * dy <= 76 * 76) {
        def.collected = true;
        pv.sprite.setVisible(false);
        pv.glow.setVisible(false);

        if (def.kind === 'fuel') {
          this.phys.fuel = Math.min(100, this.phys.fuel + 30);
          this.score += 100;
          this.audio.playOneShot('sfx_fuel', 0.55);
          this.hud.showAlert('+30% PROPANE REFILL!', '#ffea9f', 1.6);
        } else {
          this.phys.valveTier = Math.max(this.phys.valveTier, def.tier ?? this.phys.valveTier + 1);
          this.score += 300;
          this.audio.playOneShot('sfx_upgrade', 0.65);
          const roman = ['I', 'II', 'III', 'IV'][Math.min(3, this.phys.valveTier - 1)];
          this.hud.showAlert(`VALVE UPGRADED TO Mk.${roman} · HIGHER FUEL EFFICIENCY!`, '#ffe27a', 2.4);
        }
      }
    }
  }

  private checkCheckpoints(): void {
    for (const cv of this.checkpointVisuals) {
      const def = this.course.checkpoints[cv.defIndex];
      if (def.passed) continue;
      if (this.phys.x >= def.x - 10) {
        def.passed = true;
        const dy = Math.abs(this.phys.y - def.y);
        if (dy <= 140) {
          this.checkpointsPassed += 1;
          this.score += 250;
          this.audio.playOneShot('sfx_checkpoint', 0.6);
          cv.sprite.setTint(0xffe999);
          cv.label.setText(`✓ CHECKPOINT ${def.index}`);
          cv.label.setColor('#a7f7b5');
          this.hud.showAlert(`CHECKPOINT ${def.index} CLEARED · +250`, '#b5ffc2', 1.8);
        } else {
          cv.label.setText(`MISSED CP ${def.index}`);
          cv.label.setColor('#d9b89c');
        }
      }
    }
  }

  private checkObstacleCollision(): boolean {
    // Core balloon silhouette (forgiving inset inside envelope + basket)
    const bx = this.phys.x;
    const by = this.phys.y;
    const bRadX = 24;
    const bRadY = 44;

    for (const obs of this.course.obstacles) {
      if (Math.abs(bx - obs.x) > obs.width * 0.65) continue;

      if (obs.kind === 'peak') {
        // Tapered triangle silhouette rising from WORLD_HEIGHT
        const peakTopY = WORLD_HEIGHT - obs.height;
        if (by + bRadY > peakTopY + 18) {
          const depthRatio = Phaser.Math.Clamp((by + bRadY - peakTopY) / obs.height, 0, 1);
          const halfWidthAtY = obs.width * 0.44 * depthRatio;
          if (Math.abs(bx - obs.x) < halfWidthAtY + bRadX * 0.65) {
            return true;
          }
        }
      } else {
        // Overhanging tapered ice arch hanging from y = 0
        const archBottomY = obs.height;
        if (by - bRadY < archBottomY - 18) {
          const depthRatio = Phaser.Math.Clamp((archBottomY - (by - bRadY)) / obs.height, 0, 1);
          const halfWidthAtY = obs.width * 0.44 * depthRatio;
          if (Math.abs(bx - obs.x) < halfWidthAtY + bRadX * 0.65) {
            return true;
          }
        }
      }
    }
    return false;
  }

  private syncWorldVisuals(dt: number): void {
    // Smooth horizontal camera anchor (balloon rides at ~28% screen width)
    const viewW = this.scale.width;
    const viewH = this.scale.height;
    const anchorScreenX = viewW * 0.28;
    this.cameraX = this.phys.x - anchorScreenX / this.worldScale;
    this.worldContainer.setPosition(-this.cameraX * this.worldScale, this.worldOffsetY);

    // Parallax scrolling driven by cameraX
    this.skyTile.tilePositionX = this.cameraX * 0.06;
    this.cloudTile.tilePositionX = this.cameraX * 0.22 + this.elapsedSec * 12;
    this.mountainTile.tilePositionX = this.cameraX * 0.14;

    // Balloon visual expansion/contraction via Charles's Law (V / V_neutral)
    const volScaleRatio = Phaser.Math.Clamp(this.phys.volumeM3 / V_NEUTRAL, 0.85, 1.18);
    const baseSpriteScale = 0.31;
    this.balloonSprite.setPosition(this.phys.x, this.phys.y);
    this.balloonSprite.setScale(baseSpriteScale * volScaleRatio, baseSpriteScale * (0.94 + volScaleRatio * 0.06));
    const targetRot = Phaser.Math.Clamp(this.phys.trimInput * 0.08 + this.phys.windX * 0.0009, -0.16, 0.16);
    this.balloonSprite.rotation = Phaser.Math.Linear(this.balloonSprite.rotation, targetRot, Math.min(1, dt * 8));

    // Warm glowing lantern beside wicker basket
    this.lanternGlow.setPosition(this.phys.x + 18, this.phys.y + 62);
    this.lanternGlow.setAlpha(0.55 + Math.sin(this.elapsedSec * 9) * 0.16);

    // Burner roar flame glow under envelope mouth
    this.burnerFlame.setPosition(this.phys.x, this.phys.y + 34);
    if (this.phys.burnerOn) {
      this.burnerFlame.setAlpha(0.85 + Math.random() * 0.15);
      this.burnerFlame.setScale(1.15 + Math.random() * 0.35);
    } else {
      this.burnerFlame.setAlpha(Math.max(0, this.burnerFlame.alpha - dt * 5));
    }

    // Vent steam puff
    this.ventSteam.setPosition(this.phys.x - 16, this.phys.y + 42);
    if (this.phys.venting) {
      this.ventSteam.setAlpha(0.75);
      this.ventSteam.setScale(1.1 + Math.sin(this.elapsedSec * 22) * 0.25);
    } else {
      this.ventSteam.setAlpha(Math.max(0, this.ventSteam.alpha - dt * 5));
    }

    // Gentle float bob on pickups
    for (const pv of this.pickupVisuals) {
      if (!pv.sprite.visible) continue;
      const bob = Math.sin(this.elapsedSec * 2.8 + pv.defIndex * 1.4) * 9;
      pv.sprite.y = pv.baseY + bob;
      pv.glow.y = pv.baseY + bob;
    }

    // Cold front atmospheric blue screen tint
    const targetColdAlpha = this.phys.inColdFront ? 0.24 : 0;
    this.coldTintOverlay.setAlpha(
      Phaser.Math.Linear(this.coldTintOverlay.alpha, targetColdAlpha, Math.min(1, dt * 4))
    );

    // Snowflakes & wind ribbons in screen space
    this.windGfx.clear();
    const showSnow = this.phys.inColdFront;
    const showGale = Math.abs(this.phys.windX) > 15;

    for (const p of this.weatherParticles) {
      const windVx = showGale ? this.phys.windX * 4.5 : -65;
      const snowVy = showSnow ? 210 : 25;
      p.x += (windVx + p.vx * 0.3) * dt;
      p.y += (snowVy + p.vy * 0.4) * dt;

      if (p.x < -30) p.x = viewW + 20;
      if (p.x > viewW + 30) p.x = -20;
      if (p.y > viewH + 20) {
        p.y = -10;
        p.x = Math.random() * viewW;
      }

      if (showSnow) {
        this.windGfx.fillStyle(0xe6f8ff, 0.78);
        this.windGfx.fillCircle(p.x, p.y, p.size);
      } else if (showGale) {
        this.windGfx.lineStyle(2, this.phys.windX > 0 ? 0xcfffe0 : 0xffdfba, 0.48);
        const len = 28 + p.size * 6;
        this.windGfx.beginPath();
        this.windGfx.moveTo(p.x, p.y);
        this.windGfx.lineTo(p.x + Math.sign(this.phys.windX) * len, p.y);
        this.windGfx.strokePath();
      }
    }
  }

  private finishRun(reason: FailureReason): void {
    if (this.ended) return;
    this.ended = true;
    this.audio.stopLoops();

    const victory = reason === 'victory';
    if (victory) {
      this.audio.playOneShot('sfx_victory', 0.7);
      this.score += Math.round(this.phys.fuel * 8) + 500;
    } else {
      this.audio.playOneShot('sfx_crash', 0.7);
      this.cameras.main.shake(260, 0.012);
    }

    const distanceM = Math.min(
      this.course.totalDistanceM,
      Math.max(0, (this.phys.x - 180) / this.course.pixelsPerMeter)
    );

    let stars = 0;
    if (victory) {
      stars = 1;
      if (this.checkpointsPassed >= 5) stars = 2;
      if (this.checkpointsPassed >= 7 && this.phys.valveTier >= 3) stars = 3;
    }

    const result: RunResult = {
      reason,
      victory,
      distanceM: Math.round(distanceM),
      totalDistanceM: this.course.totalDistanceM,
      elapsedSec: Math.round(this.elapsedSec * 10) / 10,
      score: Math.round(this.score),
      checkpointsPassed: this.checkpointsPassed,
      totalCheckpoints: this.course.checkpoints.length,
      valveTier: this.phys.valveTier,
      peakTempK: Math.round(this.peakTempK),
      peakVolumeM3: Math.round(this.peakVolumeM3),
      peakPressureKPa: Math.round(this.peakPressureKPa),
      minTempK: Math.round(this.minTempK),
      stars,
    };

    void saveRunProgress(result.score, result.elapsedSec, victory);
    this.publishState();

    // Brief dramatic beat before showing ResultScene
    this.time.delayedCall(victory ? 450 : 550, () => {
      this.scene.start('ResultScene', result);
    });
  }

  private publishState(): void {
    const distanceM = Math.max(0, Math.round((this.phys.x - 180) / this.course.pixelsPerMeter));
    updateWindowGameState({
      screen: this.ended ? 'gameover' : 'playing',
      score: Math.round(this.score),
      lives: this.ended ? 0 : 1,
      distanceM,
      fuel: Math.round(this.phys.fuel),
      tempEnvK: Math.round(this.phys.tempEnvK),
      volumeM3: Math.round(this.phys.volumeM3),
      pressureKPa: Math.round(this.phys.pressureKPa),
      valveTier: this.phys.valveTier,
      paused: this.paused,
      player: {
        x: Math.round(this.phys.x),
        y: Math.round(this.phys.y),
        vx: Math.round(this.phys.vx),
        vy: Math.round(this.phys.vy),
      },
    });
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }
}
