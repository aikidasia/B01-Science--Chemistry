import Phaser from 'phaser';
import { AudioManager } from '../audio';
import { evaluateStoichiometry, MISSIONS } from '../missions';
import { persistSaveData } from '../platform';
import {
  EfficiencyGrade,
  GamePhase,
  MissionConfig,
  SaveData,
  StoichiometryEval,
} from '../types';
import { ConsoleUI } from '../ui/ConsoleUI';

interface ExhaustParticle {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  startScale: number;
  endScale: number;
}

export class SpaceScene extends Phaser.Scene {
  private ui!: ConsoleUI;
  private audio!: AudioManager;
  private saveData!: SaveData;

  public phase: GamePhase = 'title';
  public missionIndex = 0;
  public fuelKg = 0;
  public oxKg = 0;
  public score = 0;
  public altitudeKm = 0;
  public velocityMs = 0;
  public apoapsisKm = 0;
  public dockDistance = 0;

  private evalData!: StoichiometryEval;

  // Scene display objects
  private bgLaunch!: Phaser.GameObjects.Image;
  private bgOrbit!: Phaser.GameObjects.Image;
  private starfield!: Phaser.GameObjects.Graphics;
  private alignGuide!: Phaser.GameObjects.Graphics;
  private gantry!: Phaser.GameObjects.Image;
  private rocket!: Phaser.GameObjects.Image;
  private station!: Phaser.GameObjects.Image;
  private beaconGlow!: Phaser.GameObjects.Image;
  private engineGlow!: Phaser.GameObjects.Image;
  private particles: ExhaustParticle[] = [];

  // Layout anchors
  private viewW = 1280;
  private viewH = 720;
  private padX = 340;
  private padY = 580;

  // Phase timers & physics state
  private phaseTime = 0;
  private lastCountdownStep = 4;
  private propellantRemaining = 1;
  private reserveFuel = 1;
  private reserveHolding = false;
  private usedReserveBurn = false;

  // Docking physics
  private dockX = 240;
  private dockY = 360;
  private dockVx = 0;
  private dockVy = 0;
  private stationX = 960;
  private stationY = 360;
  private rcsFuel = 1;
  private dockLockedTimer = 0;
  private dockImpactSpeed = 0;

  // Controls
  private keys!: {
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
    w: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
    shift: Phaser.Input.Keyboard.Key;
  };
  private touchRcs = {
    up: false,
    down: false,
    left: false,
    right: false,
    brake: false,
  };
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private cryoTimer = 0;
  private sparkleTimer = 0;
  private sceneReady = false;
  private pendingPhase: GamePhase | null = null;

  constructor() {
    super({ key: 'SpaceScene' });
  }

  public injectDependencies(
    ui: ConsoleUI,
    audio: AudioManager,
    saveData: SaveData
  ): void {
    this.ui = ui;
    this.audio = audio;
    this.saveData = saveData;
    this.missionIndex = saveData.lastMissionIndex || 0;
  }

  public preload(): void {
    this.load.image('spaceport_launch', 'assets/backgrounds/spaceport_launch.png');
    this.load.image('space_orbit', 'assets/backgrounds/space_orbit.png');
    this.load.image('rocket_relay', 'assets/sprites/rocket_relay.png');
    this.load.image('rocket_cargo', 'assets/sprites/rocket_cargo.png');
    this.load.image('rocket_heavy', 'assets/sprites/rocket_heavy.png');
    this.load.image('space_station', 'assets/sprites/space_station.png');
    this.load.image('gantry_tower', 'assets/sprites/gantry_tower.png');
  }

  public create(): void {
    this.createParticleTextures();

    this.bgLaunch = this.add.image(0, 0, 'spaceport_launch').setOrigin(0.5, 0.5).setDepth(0);
    this.bgOrbit = this.add.image(0, 0, 'space_orbit').setOrigin(0.5, 0.5).setDepth(1).setAlpha(0);

    this.starfield = this.add.graphics().setDepth(2);
    this.alignGuide = this.add.graphics().setDepth(4);

    this.gantry = this.add.image(0, 0, 'gantry_tower').setOrigin(0.5, 1).setDepth(5);
    this.beaconGlow = this.add
      .image(0, 0, 'pf_glow')
      .setTint(0xffaa2b)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(6)
      .setScale(0.9);

    this.engineGlow = this.add
      .image(0, 0, 'pf_glow')
      .setTint(0x38e8ff)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(6)
      .setVisible(false);

    const mission = this.getMission();
    this.rocket = this.add.image(0, 0, mission.rocketKey).setOrigin(0.5, 1).setDepth(8);

    this.station = this.add
      .image(0, 0, 'space_station')
      .setOrigin(0.5, 0.5)
      .setFlipX(true) // glowing docking collar faces left toward approaching rocket
      .setDepth(7)
      .setVisible(false);

    // Keyboard bindings
    if (this.input.keyboard) {
      this.keys = {
        up: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
        down: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
        left: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
        right: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
        w: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        s: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        a: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        d: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        space: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
        shift: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
      };
    }

    this.applyLayout(this.scale.width, this.scale.height);

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.applyLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      this.sceneReady = false;
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      this.audio?.stopRocketRoar();
      this.audio?.setRcsHiss(false);
    });

    this.sceneReady = true;
    const initialPhase = this.pendingPhase ?? 'title';
    this.pendingPhase = null;
    this.loadMission(this.missionIndex, initialPhase);
  }

  private createParticleTextures(): void {
    if (!this.textures.exists('pf_glow')) {
      const c = this.textures.createCanvas('pf_glow', 64, 64);
      if (c) {
        const ctx = c.getContext();
        const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
        grad.addColorStop(0, 'rgba(255,255,255,1)');
        grad.addColorStop(0.4, 'rgba(255,255,255,0.45)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 64);
        c.refresh();
      }
    }
    if (!this.textures.exists('pf_smoke')) {
      const c = this.textures.createCanvas('pf_smoke', 48, 48);
      if (c) {
        const ctx = c.getContext();
        const grad = ctx.createRadialGradient(24, 24, 4, 24, 24, 24);
        grad.addColorStop(0, 'rgba(235,245,255,0.85)');
        grad.addColorStop(0.6, 'rgba(180,205,230,0.35)');
        grad.addColorStop(1, 'rgba(150,175,200,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 48, 48);
        c.refresh();
      }
    }
  }

  private applyLayout(w: number, h: number): void {
    this.viewW = Math.max(320, w);
    this.viewH = Math.max(240, h);

    // Cover-scale backgrounds
    const scaleLaunch = Math.max(this.viewW / 2048, this.viewH / 1024);
    this.bgLaunch.setScale(scaleLaunch).setPosition(this.viewW * 0.5, this.viewH * 0.5);

    const scaleOrbit = Math.max(this.viewW / 2048, this.viewH / 1024);
    this.bgOrbit.setScale(scaleOrbit).setPosition(this.viewW * 0.5, this.viewH * 0.5);

    const isPortraitNarrow = this.viewW <= 640 && this.viewH > this.viewW;
    // Place rocket cleanly on left side in landscape so fueling console on right never covers it
    this.padX = isPortraitNarrow ? this.viewW * 0.5 : this.viewW * 0.25;
    this.padY = isPortraitNarrow ? this.viewH * 0.42 : this.viewH * 0.87;

    const rocketHeightTarget = Math.min(this.viewH * (isPortraitNarrow ? 0.34 : 0.54), 350);
    const rScale = rocketHeightTarget / 512;
    this.rocket.setScale(rScale);
    this.gantry.setScale(rScale * 0.98);

    const stationScale = Math.min(this.viewH * 0.54, this.viewW * 0.36) / 512;
    this.station.setScale(stationScale);
    this.stationX = this.viewW * 0.77;
    this.stationY = this.viewH * 0.5;

    if (this.phase === 'title' || this.phase === 'fueling') {
      this.positionLaunchpadActors(0);
    } else if (this.phase === 'docking') {
      this.station.setPosition(this.stationX, this.stationY);
    }
  }

  private positionLaunchpadActors(gantryRetractPx: number): void {
    this.rocket.setOrigin(0.5, 1).setAngle(0).setPosition(this.padX, this.padY);
    const gantryOffset = this.rocket.displayWidth * 0.56 + gantryRetractPx;
    this.gantry.setVisible(true).setPosition(this.padX - gantryOffset, this.padY);
    this.beaconGlow.setVisible(true).setPosition(
      this.gantry.x - this.gantry.displayWidth * 0.16,
      this.gantry.y - this.gantry.displayHeight * 0.94
    );
  }

  public getMission(): MissionConfig {
    return MISSIONS[this.missionIndex] || MISSIONS[0];
  }

  public getRocketScreenPos(): { x: number; y: number } {
    return { x: this.rocket?.x ?? 0, y: this.rocket?.y ?? 0 };
  }

  public loadMission(index: number, targetPhase: GamePhase = 'fueling'): void {
    this.missionIndex = Math.max(0, Math.min(MISSIONS.length - 1, index));
    if (!this.sceneReady) {
      this.pendingPhase = targetPhase;
      return;
    }
    this.saveData.lastMissionIndex = this.missionIndex;
    persistSaveData(this.saveData);

    const mission = this.getMission();
    this.audio.stopRocketRoar();
    this.audio.setRcsHiss(false);
    this.clearParticles();

    // Start with a non-zero imbalanced baseline so players immediately see the ratio rings & stoichiometry math in action
    this.fuelKg = Math.round(mission.targetFuelKg * 0.6 / mission.fuelStep) * mission.fuelStep;
    this.oxKg = Math.round(mission.targetOxKg * 0.45 / mission.oxStep) * mission.oxStep;
    this.evalData = evaluateStoichiometry(mission, this.fuelKg, this.oxKg);

    this.altitudeKm = 0;
    this.velocityMs = 0;
    this.apoapsisKm = 0;
    this.propellantRemaining = 1;
    this.reserveFuel = 1;
    this.usedReserveBurn = false;
    this.reserveHolding = false;
    this.dockLockedTimer = 0;

    this.rocket.setTexture(mission.rocketKey).setVisible(true);
    this.station.setVisible(false);
    this.engineGlow.setVisible(false);
    this.alignGuide.clear();
    this.starfield.clear();

    this.bgLaunch.setAlpha(1).setY(this.viewH * 0.5);
    this.bgOrbit.setAlpha(0);

    this.setPhase(targetPhase);
    this.applyLayout(this.viewW, this.viewH);

    this.ui.configureMission(mission, this.fuelKg, this.oxKg);
    this.ui.updateStoichiometryDisplay(this.evalData);
    this.ui.renderMissionChips(this.missionIndex, this.saveData.records);
  }

  public setPhase(next: GamePhase): void {
    this.phase = next;
    this.phaseTime = 0;
    this.ui.setPhase(next);
  }

  public setFuel(fuelKg: number, oxKg: number): void {
    const mission = this.getMission();
    this.fuelKg = Math.max(0, Math.min(mission.maxFuelKg, fuelKg));
    this.oxKg = Math.max(0, Math.min(mission.maxOxKg, oxKg));
    this.evalData = evaluateStoichiometry(mission, this.fuelKg, this.oxKg);
    this.audio.playPumpTick(
      (this.fuelKg / mission.maxFuelKg + this.oxKg / mission.maxOxKg) * 0.5
    );
    this.ui.updateStoichiometryDisplay(this.evalData, () => {
      this.audio.playRatioLock();
    });
  }

  public triggerLaunch(): void {
    if (this.phase !== 'fueling') return;
    if (this.evalData.totalBurnedKg <= 0) {
      this.audio.playFailTone();
      return;
    }
    this.audio.playClick();
    this.lastCountdownStep = 4;
    this.setPhase('countdown');
    this.ui.updateCountdown('T-3', 'UMBILICAL RETRACTION');
  }

  public setReserveBurnHold(holding: boolean): void {
    this.reserveHolding = holding;
  }

  public setTouchRcs(
    dir: 'up' | 'down' | 'left' | 'right' | 'brake',
    active: boolean
  ): void {
    this.touchRcs[dir] = active;
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, Math.max(0.001, delta / 1000));
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.phaseTime += dt;
    this.updateParticles(dt);

    if (this.phase === 'title' || this.phase === 'fueling') {
      this.updateLaunchpadIdle(dt);
    } else if (this.phase === 'countdown') {
      this.updateCountdown(dt);
    } else if (this.phase === 'ascent') {
      this.updateAscent(dt);
    } else if (this.phase === 'bounce') {
      this.updateBounce(dt);
    } else if (this.phase === 'docking') {
      this.updateDocking(dt);
    }
  }

  private updateLaunchpadIdle(dt: number): void {
    // Blinking amber gantry warning beacon
    const pulse = 0.55 + 0.45 * Math.sin(this.phaseTime * 4.2);
    this.beaconGlow.setAlpha(pulse).setScale(0.65 + pulse * 0.45);

    // Gentle cryogenic venting steam from rocket upper tank
    this.cryoTimer += dt;
    if (this.cryoTimer >= 0.14) {
      this.cryoTimer = 0;
      const vx = 18 + Math.random() * 24;
      const vy = -14 - Math.random() * 14;
      this.spawnParticle(
        'pf_smoke',
        this.rocket.x + this.rocket.displayWidth * 0.16,
        this.rocket.y - this.rocket.displayHeight * 0.58,
        vx,
        vy,
        1.1,
        0.22,
        0.85,
        0xcceeff,
        0.38
      );
    }
  }

  private updateCountdown(dt: number): void {
    const duration = 2.4;
    const remain = Math.max(0, duration - this.phaseTime);
    const step = Math.ceil((remain / duration) * 3);

    if (step < this.lastCountdownStep && step >= 1) {
      this.lastCountdownStep = step;
      this.audio.playCountdownBeep(false);
      const subs = ['', 'MAIN ENGINE IGNITION', 'PRESSURIZING TANKS', 'UMBILICAL RETRACTION'];
      this.ui.updateCountdown(`T-${step}`, subs[step] || 'LAUNCH SEQUENCE');
    }

    // Retract gantry smoothly leftward
    const retract = Phaser.Math.Clamp(this.phaseTime / duration, 0, 1) * 70;
    this.positionLaunchpadActors(retract);

    // Pre-ignition steam billow
    this.cryoTimer += dt;
    if (this.cryoTimer >= 0.04) {
      this.cryoTimer = 0;
      const dir = Math.random() < 0.5 ? -1 : 1;
      this.spawnParticle(
        'pf_smoke',
        this.rocket.x + (Math.random() - 0.5) * 28,
        this.rocket.y - 6,
        dir * (50 + Math.random() * 90),
        -12 - Math.random() * 25,
        0.95,
        0.4,
        1.45,
        0xeaf6ff,
        0.55
      );
    }

    this.ui.updateAscentHud(0, 0, 0, this.getMission().targetAltitudeKm, 1);

    if (this.phaseTime >= duration) {
      this.audio.playCountdownBeep(true);
      this.audio.startRocketRoar();
      this.cameras.main.shake(260, 0.004);
      this.setPhase('ascent');
    }
  }

  private updateAscent(dt: number): void {
    const mission = this.getMission();
    const burnDuration = 4.6;
    const t = Math.min(1, this.phaseTime / burnDuration);
    const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

    this.propellantRemaining = Math.max(0, 1 - t);
    this.apoapsisKm = this.evalData.predictedApoapsisKm * ease;
    this.altitudeKm = this.apoapsisKm * (0.42 + 0.58 * t);
    this.velocityMs =
      (2400 + (this.evalData.predictedApoapsisKm / mission.targetAltitudeKm) * 5100) *
      Math.sin(t * Math.PI * 0.5);

    this.audio.setRocketRoarIntensity(0.45 + 0.55 * (1 - t * 0.35));

    // Move rocket toward center-upper viewport and tilt slightly into gravity turn
    const targetX = this.viewW * 0.5;
    const targetY = this.viewH * 0.58;
    const curX = Phaser.Math.Linear(this.padX, targetX, Math.min(1, t * 1.4));
    const curY = Phaser.Math.Linear(this.padY, targetY, Math.min(1, t * 1.3));
    const jitterX = (Math.random() - 0.5) * 3.5;
    const jitterY = (Math.random() - 0.5) * 2.5;
    this.rocket.setPosition(curX + jitterX, curY + jitterY);
    this.rocket.setAngle(Phaser.Math.Linear(0, 18, t));

    // Scroll gantry and launchpad background downward, crossfading to space
    this.gantry.y += 420 * dt;
    this.beaconGlow.setVisible(false);
    this.bgLaunch.y = this.viewH * 0.5 + t * this.viewH * 0.55;
    this.bgLaunch.setAlpha(Math.max(0, 1 - t * 1.35));
    this.bgOrbit.setAlpha(Math.min(1, Math.max(0, (t - 0.25) * 1.45)));

    // Engine glow & billowing exhaust plumes
    const rad = Phaser.Math.DegToRad(this.rocket.angle);
    const nozzleX = this.rocket.x - Math.sin(rad) * 10;
    const nozzleY = this.rocket.y + Math.cos(rad) * 4;
    this.engineGlow
      .setVisible(true)
      .setPosition(nozzleX, nozzleY + 18)
      .setScale(1.6 + Math.random() * 0.6)
      .setTint(this.evalData.isBalanced ? 0x38e8ff : 0xff9922);

    this.cryoTimer += dt;
    if (this.cryoTimer >= 0.018) {
      this.cryoTimer = 0;
      const spread = (Math.random() - 0.5) * 75;
      const speed = 260 + Math.random() * 190;
      const vx = -Math.sin(rad) * speed + spread;
      const vy = Math.cos(rad) * speed;

      // Bright core plasma
      this.spawnParticle(
        'pf_glow',
        nozzleX + (Math.random() - 0.5) * 14,
        nozzleY,
        vx * 0.7,
        vy * 0.7,
        0.34,
        0.65,
        1.5,
        this.evalData.isBalanced ? 0x88f4ff : 0xffaa33,
        0.92
      );
      // Billowing smoke plume
      this.spawnParticle(
        'pf_smoke',
        nozzleX + (Math.random() - 0.5) * 20,
        nozzleY + 12,
        vx * 0.55,
        vy * 0.55,
        0.75,
        0.55,
        2.2,
        0xffd9b3,
        0.48
      );
    }

    // Streaming speed stars in upper atmosphere
    this.drawSpeedLines(t);

    this.ui.updateAscentHud(
      this.altitudeKm,
      this.velocityMs,
      this.apoapsisKm,
      mission.targetAltitudeKm,
      this.propellantRemaining
    );

    if (t >= 1) {
      this.audio.stopRocketRoar();
      this.engineGlow.setVisible(false);
      this.starfield.clear();

      if (this.evalData.predictedApoapsisKm >= mission.targetAltitudeKm * 0.98) {
        this.enterDockingPhase();
      } else if (this.evalData.predictedApoapsisKm >= mission.targetAltitudeKm * 0.58) {
        this.audio.playBounceWarning();
        this.reserveFuel = 1;
        this.setPhase('bounce');
      } else {
        this.audio.playFailTone();
        this.finishMission(false, 'INSUFFICIENT DELTA-V — SUB-ORBITAL ABORT');
      }
    }
  }

  private drawSpeedLines(intensity: number): void {
    this.starfield.clear();
    if (intensity < 0.25) return;
    this.starfield.lineStyle(1.5, 0x99e8ff, 0.25 * intensity);
    for (let i = 0; i < 14; i++) {
      const seed = (i * 97 + Math.floor(this.phaseTime * 60) * 13) % 1000;
      const sx = ((seed * 17) % this.viewW);
      const sy = ((this.phaseTime * 900 + i * 110) % (this.viewH + 120)) - 60;
      this.starfield.lineBetween(sx, sy, sx - 12, sy + 42);
    }
  }

  private updateBounce(dt: number): void {
    const mission = this.getMission();
    const spaceHeld = this.keys?.space?.isDown || false;
    const burning = (this.reserveHolding || spaceHeld) && this.reserveFuel > 0;

    // Rocket skims horizontally along glowing upper atmosphere
    this.rocket.setOrigin(0.5, 0.5);
    const bounceY =
      this.viewH * 0.62 + Math.sin(this.phaseTime * 2.6) * 28 - (burning ? 16 : 0);
    this.rocket.setPosition(this.viewW * 0.42, bounceY);
    this.rocket.setAngle(78 + Math.cos(this.phaseTime * 2.6) * 8);

    if (burning) {
      this.usedReserveBurn = true;
      this.audio.startRocketRoar();
      this.audio.setRocketRoarIntensity(0.75);
      this.reserveFuel = Math.max(0, this.reserveFuel - dt * 0.36);
      const boostRate = mission.targetAltitudeKm * 0.28;
      this.apoapsisKm += boostRate * dt;
      this.altitudeKm = Math.min(this.apoapsisKm, this.altitudeKm + boostRate * 0.7 * dt);
      this.velocityMs += 420 * dt;

      this.spawnParticle(
        'pf_glow',
        this.rocket.x - this.rocket.displayHeight * 0.45,
        this.rocket.y + 8,
        -260 - Math.random() * 140,
        (Math.random() - 0.5) * 60,
        0.35,
        0.55,
        1.4,
        0xffaa2b,
        0.9
      );
    } else {
      this.audio.stopRocketRoar();
      // Atmospheric drag sparks when skimming without thrust
      this.sparkleTimer += dt;
      if (this.sparkleTimer >= 0.05) {
        this.sparkleTimer = 0;
        this.spawnParticle(
          'pf_glow',
          this.rocket.x + 24,
          this.rocket.y + 18,
          -180 - Math.random() * 120,
          -20 + Math.random() * 40,
          0.45,
          0.3,
          0.8,
          0xff6633,
          0.75
        );
      }
    }

    this.ui.updateAscentHud(
      this.altitudeKm,
      this.velocityMs,
      this.apoapsisKm,
      mission.targetAltitudeKm,
      this.reserveFuel
    );
    this.ui.updateBounceHud(this.reserveFuel, this.apoapsisKm, mission.targetAltitudeKm);

    if (this.apoapsisKm >= mission.targetAltitudeKm) {
      this.audio.stopRocketRoar();
      this.enterDockingPhase();
      return;
    }

    if (this.phaseTime >= 6.5 || (this.reserveFuel <= 0 && !burning && this.phaseTime >= 2.0)) {
      this.audio.stopRocketRoar();
      this.audio.playFailTone();
      this.finishMission(false, 'RESERVE DEPLETED — RE-ENTRY ABORT');
    }
  }

  private enterDockingPhase(): void {
    this.clearParticles();
    this.bgLaunch.setAlpha(0);
    this.bgOrbit.setAlpha(1);
    this.gantry.setVisible(false);
    this.beaconGlow.setVisible(false);
    this.engineGlow.setVisible(false);

    this.station.setVisible(true).setPosition(this.stationX, this.stationY);

    // Orient rocket horizontally (nose pointing right toward station docking collar)
    const dockScale = Math.min(this.viewH * 0.36, 220) / 512;
    this.rocket.setOrigin(0.5, 0.5).setScale(dockScale).setAngle(90);

    this.dockX = this.viewW * 0.2;
    this.dockY = this.viewH * (0.44 + (Math.random() - 0.5) * 0.16);
    this.dockVx = 28;
    this.dockVy = (Math.random() - 0.5) * 14;
    this.rcsFuel = 1;
    this.dockLockedTimer = 0;

    this.rocket.setPosition(this.dockX, this.dockY);
    this.setPhase('docking');
  }

  private readDockingInput(): { ax: number; ay: number; brake: boolean } {
    let ax = 0;
    let ay = 0;
    let brake = false;

    if (this.keys) {
      if (this.keys.left.isDown || this.keys.a.isDown) ax -= 1;
      if (this.keys.right.isDown || this.keys.d.isDown) ax += 1;
      if (this.keys.up.isDown || this.keys.w.isDown) ay -= 1;
      if (this.keys.down.isDown || this.keys.s.isDown) ay += 1;
      if (this.keys.space.isDown || this.keys.shift.isDown) brake = true;
    }

    if (this.touchRcs.left) ax -= 1;
    if (this.touchRcs.right) ax += 1;
    if (this.touchRcs.up) ay -= 1;
    if (this.touchRcs.down) ay += 1;
    if (this.touchRcs.brake) brake = true;

    // Hardware gamepad support
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads?.[0];
    if (pad) {
      if (Math.abs(pad.axes[0] || 0) > 0.22) ax += pad.axes[0];
      if (Math.abs(pad.axes[1] || 0) > 0.22) ay += pad.axes[1];
      if (pad.buttons[0]?.pressed || pad.buttons[1]?.pressed) brake = true;
    }

    ax = Phaser.Math.Clamp(ax, -1, 1);
    ay = Phaser.Math.Clamp(ay, -1, 1);
    return { ax, ay, brake };
  }

  private updateDocking(dt: number): void {
    const mission = this.getMission();

    if (this.dockLockedTimer > 0) {
      this.dockLockedTimer -= dt;
      if (this.dockLockedTimer <= 0) {
        this.finishMission(true, 'DOCKING CLAMPS LOCKED');
      }
      return;
    }

    const input = this.readDockingInput();
    const thrusting =
      this.rcsFuel > 0 && (Math.abs(input.ax) > 0.05 || Math.abs(input.ay) > 0.05 || input.brake);

    if (thrusting) {
      this.rcsFuel = Math.max(0, this.rcsFuel - dt * 0.032);
      if (input.brake) {
        const damp = Math.max(0, 1 - dt * 3.8);
        this.dockVx *= damp;
        this.dockVy *= damp;
      } else {
        this.dockVx += input.ax * mission.rcsAccel * dt;
        this.dockVy += input.ay * mission.rcsAccel * dt;
      }

      // Spawn RCS thruster puffs opposite thrust direction
      this.cryoTimer += dt;
      if (this.cryoTimer >= 0.04) {
        this.cryoTimer = 0;
        const puffVx = input.brake ? -this.dockVx * 2 : -input.ax * 140;
        const puffVy = input.brake ? -this.dockVy * 2 : -input.ay * 140;
        this.spawnParticle(
          'pf_smoke',
          this.dockX - input.ax * 16,
          this.dockY - input.ay * 16,
          puffVx + (Math.random() - 0.5) * 25,
          puffVy + (Math.random() - 0.5) * 25,
          0.32,
          0.22,
          0.75,
          0xc8f6ff,
          0.75
        );
      }
    }
    this.audio.setRcsHiss(thrusting);

    // Apply subtle asymmetric cargo momentum drift
    this.dockVx += mission.driftAccelX * dt;
    this.dockVy += mission.driftAccelY * dt;

    // Gentle orbital velocity cap
    this.dockVx = Phaser.Math.Clamp(this.dockVx, -160, 160);
    this.dockVy = Phaser.Math.Clamp(this.dockVy, -140, 140);

    this.dockX += this.dockVx * dt;
    this.dockY += this.dockVy * dt;

    // Keep rocket inside safe viewport corridor
    const marginX = 56;
    const marginY = 74;
    if (this.dockX < marginX) {
      this.dockX = marginX;
      this.dockVx = Math.max(0, this.dockVx);
    }
    if (this.dockY < marginY) {
      this.dockY = marginY;
      this.dockVy = Math.max(0, this.dockVy);
    }
    if (this.dockY > this.viewH - marginY) {
      this.dockY = this.viewH - marginY;
      this.dockVy = Math.min(0, this.dockVy);
    }

    this.rocket.setPosition(this.dockX, this.dockY);

    // Compute nose position and station docking port position
    const noseX = this.dockX + this.rocket.displayHeight * 0.48;
    const noseY = this.dockY;
    const portX = this.stationX - this.station.displayWidth * 0.34;
    const portY = this.stationY;

    const dx = portX - noseX;
    const dy = noseY - portY;
    const speedPx = Math.hypot(this.dockVx, this.dockVy);
    const speedMs = speedPx * 0.65;
    this.dockDistance = Math.max(0, Math.hypot(dx, dy) * 0.5);

    // Draw laser docking alignment corridor
    const aligned = Math.abs(dy) <= 28;
    const guideColor = aligned ? 0x44ff88 : 0x38e8ff;
    this.alignGuide.clear();
    this.alignGuide.lineStyle(1.5, guideColor, aligned ? 0.55 : 0.28);
    this.alignGuide.lineBetween(portX, portY, Math.max(60, this.dockX - 30), portY);
    this.alignGuide.strokeCircle(portX, portY, aligned ? 18 : 22);

    this.ui.updateDockingHud(this.dockDistance, speedMs, dy * 0.5, this.rcsFuel);

    // Check contact with docking collar
    if (dx <= 14 && dx >= -32) {
      if (Math.abs(dy) <= 32) {
        if (speedMs <= 38) {
          // Successful hard lock!
          this.audio.setRcsHiss(false);
          this.audio.playDockingClunk();
          this.cameras.main.shake(220, 0.006);
          this.dockImpactSpeed = speedMs;
          this.dockX = portX - this.rocket.displayHeight * 0.46;
          this.dockY = portY;
          this.rocket.setPosition(this.dockX, this.dockY);
          this.dockLockedTimer = 0.75;

          // Docking clamp spark burst
          for (let i = 0; i < 18; i++) {
            const ang = (i / 18) * Math.PI * 2;
            const spd = 60 + Math.random() * 120;
            this.spawnParticle(
              'pf_glow',
              portX,
              portY,
              Math.cos(ang) * spd,
              Math.sin(ang) * spd,
              0.55,
              0.35,
              0.08,
              i % 2 === 0 ? 0x44ff88 : 0x38e8ff,
              0.95
            );
          }
        } else {
          // Too fast — magnetic bumper rebound
          this.audio.playBounceWarning();
          this.cameras.main.shake(140, 0.004);
          this.dockVx = -Math.max(38, Math.abs(this.dockVx) * 0.55);
          this.dockX = portX - this.rocket.displayHeight * 0.48 - 18;
        }
      } else if (dx <= -10) {
        // Prevent flying behind station hull
        this.dockX = portX - this.rocket.displayHeight * 0.48 + 10;
        this.dockVx = Math.min(0, this.dockVx);
      }
    }
  }

  private finishMission(success: boolean, title: string): void {
    const mission = this.getMission();
    let totalScore = this.evalData.efficiencyScore;
    if (this.usedReserveBurn) {
      totalScore = Math.max(0, totalScore - 10);
    }
    if (success && this.dockImpactSpeed <= 18) {
      totalScore = Math.min(100, totalScore + 3);
    }

    let grade: EfficiencyGrade = 'D';
    if (!success) {
      grade = 'F';
    } else if (totalScore >= 94) {
      grade = 'S';
    } else if (totalScore >= 84) {
      grade = 'A';
    } else if (totalScore >= 72) {
      grade = 'B';
    } else if (totalScore >= 56) {
      grade = 'C';
    }

    if (success) {
      this.score = totalScore;
      const prev = this.saveData.records[mission.id];
      if (!prev || totalScore >= prev.bestScore) {
        this.saveData.records[mission.id] = {
          completed: true,
          bestScore: totalScore,
          bestGrade: grade,
        };
        persistSaveData(this.saveData);
      }
      this.ui.renderMissionChips(this.missionIndex, this.saveData.records);
    }

    const subtitle = success
      ? grade === 'S'
        ? 'Text-book stoichiometric ratio! Zero dead-weight excess and crisp orbital dock.'
        : this.evalData.excessTotalKg > 25
        ? 'Docked safely, but leftover unburned propellant reduced launch efficiency.'
        : 'Orbital rendezvous complete! Fine-tune your reactant ratio for an S-rank.'
      : 'Check your mole-to-mass ratio in the Formula Reference and refuel for target apoapsis.';

    this.setPhase('result');
    this.ui.showResult({
      success,
      title,
      subtitle,
      grade,
      totalScore,
      evalData: this.evalData,
      usedReserveBurn: this.usedReserveBurn,
      dockSpeedMs: this.dockImpactSpeed,
      hasNextMission: this.missionIndex < MISSIONS.length - 1,
    });
  }

  private spawnParticle(
    key: string,
    x: number,
    y: number,
    vx: number,
    vy: number,
    maxLife: number,
    startScale: number,
    endScale: number,
    tint: number,
    alpha: number
  ): void {
    if (this.particles.length > 90) {
      const oldest = this.particles.shift();
      oldest?.sprite.destroy();
    }
    const img = this.add
      .image(x, y, key)
      .setTint(tint)
      .setAlpha(alpha)
      .setScale(startScale)
      .setDepth(key === 'pf_glow' ? 9 : 6);
    if (key === 'pf_glow') {
      img.setBlendMode(Phaser.BlendModes.ADD);
    }
    this.particles.push({
      sprite: img,
      vx,
      vy,
      life: 0,
      maxLife,
      startScale,
      endScale,
    });
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.sprite.destroy();
        this.particles.splice(i, 1);
        continue;
      }
      const u = p.life / p.maxLife;
      p.sprite.x += p.vx * dt;
      p.sprite.y += p.vy * dt;
      p.sprite.setScale(Phaser.Math.Linear(p.startScale, p.endScale, u));
      p.sprite.setAlpha((1 - u) * 0.85);
    }
  }

  private clearParticles(): void {
    for (const p of this.particles) {
      p.sprite.destroy();
    }
    this.particles = [];
  }
}
