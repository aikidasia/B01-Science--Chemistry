import * as THREE from 'three';
import { AudioManager } from './audio.js';
import { HudController } from './hud.js';
import {
  ELEMENT_BY_SYMBOL,
  SECTORS,
  evaluateMove,
  getElementAt,
} from './periodicData.js';
import {
  hapticPulse,
  loadProgress,
  registerAutoSave,
  saveProgress,
} from './platform.js';
import { warmupShaders } from './shaderWarmup.js';
import type {
  GameHandle,
  GameSnapshot,
  GridDir,
  PersistentProgress,
  ScreenState,
} from './types.js';
import { PeriodicWorld } from './world.js';

const MAX_SHIELD = 100;
const SHIELD_BURST_DURATION = 4.5;
const SHIELD_BURST_COOLDOWN = 10.0;
const ISOTOPE_FUSE_SECONDS = 2.6;
const ISOTOPE_RESPAWN_SECONDS = 6.0;
const MOVE_COOLDOWN = 0.16;

class PeriodicPeakGame {
  private canvas: HTMLCanvasElement;
  private world: PeriodicWorld;
  private hud: HudController;
  private audio: AudioManager;

  private progress: PersistentProgress = {
    schemaVersion: 1,
    highScore: 0,
    highestSector: 0,
    muted: false,
  };

  private screen: ScreenState = 'title';
  private paused = false;
  private ready = false;

  private sectorIndex = 0;
  private currentSymbol = 'Rb';
  private score = 0;
  private shield = MAX_SHIELD;
  private crystalsCollected = 0;
  private crystalsTotal = 4;
  private spectrometerLevel = 0;
  private totalMoves = 0;
  private legalMoves = 0;

  private shieldBurstRemaining = 0;
  private shieldBurstCooldown = 0;
  private moveCooldown = 0;
  private gamepadCooldown = 0;

  // Pointer click / swipe tracking
  private pointerDownPos: { x: number; y: number } | null = null;
  private timer = new THREE.Timer();
  private rafId = 0;
  private unsubscribeAutoSave: () => void = () => {};

  public readonly handle: GameHandle;

  constructor() {
    this.canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    this.world = new PeriodicWorld(this.canvas);
    this.audio = new AudioManager(false);

    this.hud = new HudController({
      onStart: (idx) => {
        this.audio.unlockAndStartBgm();
        this.audio.play('ui_click');
        this.startSector(idx, true);
      },
      onNextSector: () => {
        this.audio.unlockAndStartBgm();
        this.audio.play('ui_click');
        const next = this.sectorIndex + 1;
        if (next >= SECTORS.length) {
          this.startSector(0, true);
        } else {
          this.startSector(next, false);
        }
      },
      onReplaySector: () => {
        this.audio.unlockAndStartBgm();
        this.audio.play('ui_click');
        this.startSector(this.sectorIndex, false);
      },
      onReturnTitle: () => {
        this.audio.play('ui_click');
        this.screen = 'title';
        this.world.setTitleOrbitMode(true);
        this.hud.setScreen('title');
        this.syncSnapshot();
      },
      onShieldBurst: () => {
        this.audio.unlockAndStartBgm();
        this.triggerShieldBurst();
      },
      onToggleMute: () => {
        this.audio.unlockAndStartBgm();
        const muted = this.audio.toggleMute();
        this.progress.muted = muted;
        this.hud.setMuteVisual(muted);
        void saveProgress(this.progress);
      },
      onToggleHelp: (open) => {
        this.audio.play('ui_click');
        this.paused = open;
      },
    });

    this.handle = {
      state: this.buildSnapshot(),
      sim: (seconds: number) => this.simStep(seconds),
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      start: (idx?: number) => {
        this.startSector(idx ?? 0, true);
      },
      move: (dir: GridDir) => this.tryMoveDir(dir),
      triggerShield: () => this.triggerShieldBurst(),
      moveToTile: (symbol: string) => this.tryMoveToSymbol(symbol),
    };
    window.game = this.handle;

    this.bindInputs();
    void this.boot();
  }

  private async boot(): Promise<void> {
    // Wait for fonts & load 3D models + saved progress concurrently
    const [saved] = await Promise.all([
      loadProgress(),
      this.world.loadAssets(),
      document.fonts?.ready.catch(() => {}),
    ]);

    this.progress = saved;
    this.audio.setMuted(this.progress.muted);
    this.hud.setMuteVisual(this.progress.muted);
    this.unsubscribeAutoSave = registerAutoSave(() => this.progress);

    // Stage Sector 1 behind the live title screen
    this.setupSectorState(0, true);
    this.world.setTitleOrbitMode(true);
    this.world.update(0.016, this.currentSymbol, false);

    // Async WebGL2 shader warm-up before enabling Start CTA
    await warmupShaders({
      renderer: this.world.renderer,
      scene: this.world.scene,
      camera: this.world.camera,
      textures: this.world.getWarmupTextures(),
    });

    this.ready = true;
    this.hud.setReady();
    this.syncSnapshot();

    this.timer.reset();
    this.rafId = requestAnimationFrame(this.loop);
  }

  private setupSectorState(index: number, resetScore: boolean): void {
    this.sectorIndex = Math.max(0, Math.min(SECTORS.length - 1, index));
    const sec = SECTORS[this.sectorIndex];
    if (resetScore) {
      this.score = 0;
      this.spectrometerLevel = index >= 2 ? 1 : 0;
    }
    this.shield = MAX_SHIELD;
    this.crystalsCollected = 0;
    this.crystalsTotal = sec.crystals.length;
    this.totalMoves = 0;
    this.legalMoves = 0;
    this.shieldBurstRemaining = 0;
    this.shieldBurstCooldown = 0;
    this.moveCooldown = 0;
    this.currentSymbol = sec.startSymbol;

    this.world.configureSector(
      sec.trend,
      sec.direction,
      sec.crystals,
      sec.isotopes,
      sec.upgradeTile,
      this.screen === 'title'
    );
    this.world.placeRoverInstant(this.currentSymbol);
    this.world.refreshSpectrometerBeacons(
      this.currentSymbol,
      this.spectrometerLevel,
      false
    );
    this.syncSnapshot();
    const el = ELEMENT_BY_SYMBOL.get(this.currentSymbol);
    if (el) {
      this.hud.updateHud(this.handle.state, el);
    }
  }

  public startSector(index: number, resetScore: boolean): void {
    this.paused = false;
    this.screen = 'playing';
    this.setupSectorState(index, resetScore);
    this.world.setTitleOrbitMode(false);
    // Reset camera to crisp isometric overview aligned with Periodic Table axes
    this.world.camera.position.set(4.0, 14.8, 16.4);
    this.world.controls.target.set(0, 0.75, 0.15);
    this.world.controls.update();

    this.hud.setScreen('playing');
    const sec = SECTORS[this.sectorIndex];
    this.hud.showToast(
      `SECTOR ${sec.id}: ${sec.name.toUpperCase()} — Collect ${sec.crystals.length} Crystals!`,
      'info'
    );
    this.syncSnapshot();
  }

  private bindInputs(): void {
    window.addEventListener('resize', this.onResize);
    this.canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      cancelAnimationFrame(this.rafId);
    });
    this.canvas.addEventListener('webglcontextrestored', () => {
      this.timer.reset();
      this.rafId = requestAnimationFrame(this.loop);
    });

    window.addEventListener('keydown', this.onKeyDown);
    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    this.canvas.addEventListener('pointermove', this.onPointerMove);
    this.canvas.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('beforeunload', () => this.unsubscribeAutoSave());
  }

  private onResize = (): void => {
    const parent = this.canvas.parentElement;
    const w = parent ? parent.clientWidth : window.innerWidth;
    const h = parent ? parent.clientHeight : window.innerHeight;
    this.world.resize(w, h);
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    if (this.screen !== 'playing' || this.paused) {
      if (e.code === 'Enter' && this.screen === 'title' && this.ready) {
        this.audio.unlockAndStartBgm();
        this.startSector(0, true);
      }
      return;
    }

    this.audio.unlockAndStartBgm();

    switch (e.code) {
      case 'KeyW':
      case 'ArrowUp':
        e.preventDefault();
        this.tryMoveDir('up');
        break;
      case 'KeyS':
      case 'ArrowDown':
        e.preventDefault();
        this.tryMoveDir('down');
        break;
      case 'KeyA':
      case 'ArrowLeft':
        e.preventDefault();
        this.tryMoveDir('left');
        break;
      case 'KeyD':
      case 'ArrowRight':
        e.preventDefault();
        this.tryMoveDir('right');
        break;
      case 'Space':
      case 'KeyE':
        e.preventDefault();
        this.triggerShieldBurst();
        break;
    }
  };

  private onPointerDown = (e: PointerEvent): void => {
    if (this.screen !== 'playing' || this.paused) return;
    this.audio.unlockAndStartBgm();
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
  };

  private onPointerMove = (e: PointerEvent): void => {
    if (this.screen !== 'playing' || this.paused) return;
    const picked = this.world.pickTileAtClientPos(e.clientX, e.clientY);
    this.world.setHoveredTile(picked, this.currentSymbol);
    this.world.refreshSpectrometerBeacons(
      this.currentSymbol,
      this.spectrometerLevel,
      this.shieldBurstRemaining > 0
    );
  };

  private onPointerUp = (e: PointerEvent): void => {
    if (this.screen !== 'playing' || this.paused || !this.pointerDownPos) return;
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    const dist = Math.hypot(dx, dy);
    this.pointerDownPos = null;

    // Quick tap/click -> move to clicked adjacent tile
    if (dist < 14) {
      const picked = this.world.pickTileAtClientPos(e.clientX, e.clientY);
      if (picked && picked !== this.currentSymbol) {
        this.tryMoveToSymbol(picked);
      }
      return;
    }

    // Touch swipe gesture (only on touch pointers so desktop mouse orbit stays smooth)
    if (e.pointerType === 'touch' && dist >= 36) {
      if (Math.abs(dx) > Math.abs(dy)) {
        this.tryMoveDir(dx > 0 ? 'right' : 'left');
      } else {
        this.tryMoveDir(dy > 0 ? 'down' : 'up');
      }
    }
  };

  public tryMoveDir(dir: GridDir): boolean {
    if (this.screen !== 'playing' || this.paused || this.moveCooldown > 0) return false;
    const cur = ELEMENT_BY_SYMBOL.get(this.currentSymbol);
    if (!cur) return false;

    const dCol = dir === 'right' ? 1 : dir === 'left' ? -1 : 0;
    const dRow = dir === 'down' ? 1 : dir === 'up' ? -1 : 0;
    const target = getElementAt(cur.col + dCol, cur.row + dRow);
    if (!target) return false;

    return this.executeMoveTo(target.symbol);
  }

  public tryMoveToSymbol(symbol: string): boolean {
    if (this.screen !== 'playing' || this.paused || this.moveCooldown > 0) return false;
    const cur = ELEMENT_BY_SYMBOL.get(this.currentSymbol);
    const target = ELEMENT_BY_SYMBOL.get(symbol);
    if (!cur || !target) return false;

    const dist = Math.abs(target.col - cur.col) + Math.abs(target.row - cur.row);
    if (dist !== 1) return false;

    return this.executeMoveTo(target.symbol);
  }

  private executeMoveTo(targetSymbol: string): boolean {
    const curEl = ELEMENT_BY_SYMBOL.get(this.currentSymbol);
    const targetEl = ELEMENT_BY_SYMBOL.get(targetSymbol);
    const targetTile = this.world.getTileRuntime(targetSymbol);
    if (!curEl || !targetEl || !targetTile) return false;

    if (targetTile.isotopeState === 'collapsed') {
      this.hud.showToast('Isotope tile collapsed — wait for regeneration!', 'bad');
      this.audio.play('move_bad');
      return false;
    }

    const sec = SECTORS[this.sectorIndex];
    const evaluation = evaluateMove(curEl, targetEl, sec.trend, sec.direction);
    this.totalMoves++;
    this.moveCooldown = MOVE_COOLDOWN;

    // Update position & hop animation
    this.currentSymbol = targetSymbol;
    this.world.hopRoverTo(targetSymbol);

    const shielded = this.shieldBurstRemaining > 0;
    if (evaluation.legal) {
      this.legalMoves++;
      this.score += 50;
      this.shield = Math.min(MAX_SHIELD, this.shield + evaluation.shieldDelta);
      this.audio.play('move_ok');
      hapticPulse(10);
      this.hud.showToast(evaluation.reason, 'good');
      this.world.spawnBurst(
        new THREE.Vector3(targetTile.worldX, targetTile.targetHeight + 0.25, targetTile.worldZ),
        '#38e89e',
        6
      );
    } else if (shielded) {
      this.legalMoves++; // Shielded strategic move counts cleanly
      this.audio.play('move_ok');
      hapticPulse(12);
      this.hud.showToast('SHIELD ABSORBED • Trend drain neutralized!', 'info');
      this.world.spawnBurst(
        new THREE.Vector3(targetTile.worldX, targetTile.targetHeight + 0.35, targetTile.worldZ),
        '#4cf0ff',
        8
      );
    } else {
      this.shield = Math.max(0, this.shield + evaluation.shieldDelta);
      this.audio.play('move_bad');
      hapticPulse(28);
      this.hud.showToast(evaluation.reason, 'bad');
      this.world.spawnBurst(
        new THREE.Vector3(targetTile.worldX, targetTile.targetHeight + 0.35, targetTile.worldZ),
        '#ff5b69',
        12
      );
    }

    // Trigger unstable isotope fuse if intact
    if (targetTile.isIsotope && targetTile.isotopeState === 'intact') {
      targetTile.isotopeState = 'cracking';
      targetTile.isotopeTimer = ISOTOPE_FUSE_SECONDS;
      this.audio.play('isotope_crack');
    }

    // Collect Spectrometer Upgrade Pod
    if (targetTile.hasUpgrade && !targetTile.upgradeCollected) {
      this.world.collectUpgradeVisual(targetSymbol);
      this.spectrometerLevel = Math.min(2, this.spectrometerLevel + 1);
      this.score += 150;
      this.audio.play('upgrade');
      hapticPulse(18);
      const msg =
        this.spectrometerLevel === 1
          ? 'SPECTROMETER Mk.I ONLINE • Adjacent trend arrows enabled!'
          : 'SPECTROMETER Mk.II ONLINE • Exact trend values unlocked!';
      this.hud.showToast(msg, 'info');
    }

    // Collect Energy Crystal
    if (targetTile.hasCrystal && !targetTile.crystalCollected) {
      this.world.collectCrystalVisual(targetSymbol);
      this.crystalsCollected++;
      this.score += 250;
      this.shield = Math.min(MAX_SHIELD, this.shield + 10);
      this.audio.play('crystal');
      hapticPulse(20);
      this.hud.showToast(
        `ENERGY CRYSTAL COLLECTED (${this.crystalsCollected}/${this.crystalsTotal}) • +250`,
        'good'
      );
    }

    this.world.refreshSpectrometerBeacons(
      this.currentSymbol,
      this.spectrometerLevel,
      this.shieldBurstRemaining > 0
    );

    // Check loss / win conditions
    if (this.shield <= 0) {
      this.triggerGameOver();
    } else if (this.crystalsCollected >= this.crystalsTotal) {
      this.triggerSectorClear();
    } else {
      this.syncSnapshot();
      this.hud.updateHud(this.handle.state, targetEl);
    }

    return true;
  }

  public triggerShieldBurst(): boolean {
    if (this.screen !== 'playing' || this.paused) return false;
    if (this.shieldBurstRemaining > 0 || this.shieldBurstCooldown > 0) return false;

    this.shieldBurstRemaining = SHIELD_BURST_DURATION;
    this.shieldBurstCooldown = SHIELD_BURST_COOLDOWN;
    this.audio.play('shield_burst');
    hapticPulse(22);
    this.hud.showToast('SHIELD BURST ACTIVE • Immune to trend drain for 4.5s!', 'info');
    this.world.spawnBurst(this.world.getRoverWorldPos().clone().add(new THREE.Vector3(0, 0.5, 0)), '#4cf0ff', 14);
    this.world.refreshSpectrometerBeacons(this.currentSymbol, this.spectrometerLevel, true);
    this.syncSnapshot();
    return true;
  }

  private triggerSectorClear(): void {
    this.screen = 'sector_clear';
    this.score += 500 + Math.round(this.shield * 3);
    if (this.score > this.progress.highScore) {
      this.progress.highScore = this.score;
    }
    if (this.sectorIndex + 1 > this.progress.highestSector) {
      this.progress.highestSector = Math.min(SECTORS.length - 1, this.sectorIndex + 1);
    }
    void saveProgress(this.progress);

    const acc = this.totalMoves > 0 ? Math.round((this.legalMoves / this.totalMoves) * 100) : 100;
    this.audio.play('sector_clear');
    this.syncSnapshot();
    this.hud.showSectorClear(
      this.sectorIndex,
      this.score,
      acc,
      this.progress.highScore,
      SECTORS[this.sectorIndex].takeaway
    );
  }

  private triggerGameOver(): void {
    this.screen = 'gameover';
    if (this.score > this.progress.highScore) {
      this.progress.highScore = this.score;
      void saveProgress(this.progress);
    }
    this.audio.play('game_over');
    this.syncSnapshot();
    this.hud.showGameOver(
      this.score,
      this.crystalsCollected,
      this.crystalsTotal,
      this.progress.highScore
    );
  }

  private pollGamepad(dt: number): void {
    if (this.screen !== 'playing' || this.paused) return;
    if (this.gamepadCooldown > 0) {
      this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
      return;
    }
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    for (const pad of pads) {
      if (!pad) continue;
      if (pad.buttons[0]?.pressed || pad.buttons[2]?.pressed) {
        this.triggerShieldBurst();
      }
      const ax = pad.axes[0] ?? 0;
      const ay = pad.axes[1] ?? 0;
      if (pad.buttons[12]?.pressed || ay < -0.55) {
        this.tryMoveDir('up');
        this.gamepadCooldown = 0.22;
        return;
      }
      if (pad.buttons[13]?.pressed || ay > 0.55) {
        this.tryMoveDir('down');
        this.gamepadCooldown = 0.22;
        return;
      }
      if (pad.buttons[14]?.pressed || ax < -0.55) {
        this.tryMoveDir('left');
        this.gamepadCooldown = 0.22;
        return;
      }
      if (pad.buttons[15]?.pressed || ax > 0.55) {
        this.tryMoveDir('right');
        this.gamepadCooldown = 0.22;
        return;
      }
    }
  }

  private updateSimulation(dt: number): void {
    if (this.screen !== 'playing' || this.paused) return;

    if (this.moveCooldown > 0) {
      this.moveCooldown = Math.max(0, this.moveCooldown - dt);
    }

    const wasShielded = this.shieldBurstRemaining > 0;
    if (this.shieldBurstRemaining > 0) {
      this.shieldBurstRemaining = Math.max(0, this.shieldBurstRemaining - dt);
      if (this.shieldBurstRemaining === 0 && wasShielded) {
        this.world.refreshSpectrometerBeacons(this.currentSymbol, this.spectrometerLevel, false);
      }
    }
    if (this.shieldBurstCooldown > 0) {
      this.shieldBurstCooldown = Math.max(0, this.shieldBurstCooldown - dt);
    }

    // Update unstable isotope timers
    for (const tile of this.world.getAllTileRuntimes()) {
      if (!tile.isIsotope) continue;
      if (tile.isotopeState === 'cracking') {
        tile.isotopeTimer -= dt;
        if (tile.isotopeTimer <= 0) {
          tile.isotopeState = 'collapsed';
          tile.isotopeTimer = ISOTOPE_RESPAWN_SECONDS;
          this.audio.play('isotope_collapse');
          this.world.spawnBurst(
            new THREE.Vector3(tile.worldX, tile.currentHeight + 0.1, tile.worldZ),
            '#ff7b3b',
            14
          );

          // If rover is still standing on the collapsing isotope, emergency-hop to intact neighbor!
          if (this.currentSymbol === tile.key) {
            this.shield = Math.max(0, this.shield - 25);
            this.hud.showToast('−25 Shield • Unstable isotope collapsed beneath rover!', 'bad');
            hapticPulse(35);
            const fallback = this.findNearestIntactNeighbor(tile.element.col, tile.element.row);
            if (fallback) {
              this.currentSymbol = fallback;
              this.world.hopRoverTo(fallback);
            }
            if (this.shield <= 0) {
              this.triggerGameOver();
              return;
            }
          }
          this.world.refreshSpectrometerBeacons(
            this.currentSymbol,
            this.spectrometerLevel,
            this.shieldBurstRemaining > 0
          );
        }
      } else if (tile.isotopeState === 'collapsed') {
        tile.isotopeTimer -= dt;
        if (tile.isotopeTimer <= 0) {
          tile.isotopeState = 'intact';
          tile.isotopeTimer = 0;
          this.world.refreshSpectrometerBeacons(
            this.currentSymbol,
            this.spectrometerLevel,
            this.shieldBurstRemaining > 0
          );
        }
      }
    }

    this.pollGamepad(dt);
    this.syncSnapshot();
    const curEl = ELEMENT_BY_SYMBOL.get(this.currentSymbol);
    if (curEl) {
      this.hud.updateHud(this.handle.state, curEl);
    }
  }

  private findNearestIntactNeighbor(col: number, row: number): string | null {
    const dirs: Array<[number, number]> = [
      [1, 0],
      [-1, 0],
      [0, -1],
      [0, 1],
    ];
    for (const [dc, dr] of dirs) {
      const el = getElementAt(col + dc, row + dr);
      if (!el) continue;
      const rt = this.world.getTileRuntime(el.symbol);
      if (rt && rt.isotopeState !== 'collapsed') {
        return el.symbol;
      }
    }
    return SECTORS[this.sectorIndex].startSymbol;
  }

  private simStep(seconds: number): void {
    const step = 1 / 60;
    let remaining = Math.max(0, seconds);
    while (remaining > 0.0001) {
      const dt = Math.min(step, remaining);
      this.updateSimulation(dt);
      this.world.update(dt, this.currentSymbol, this.shieldBurstRemaining > 0);
      remaining -= dt;
    }
    this.syncSnapshot();
  }

  private buildSnapshot(): GameSnapshot {
    const sec = SECTORS[this.sectorIndex];
    const el = ELEMENT_BY_SYMBOL.get(this.currentSymbol) ?? ELEMENT_BY_SYMBOL.get('Rb')!;
    const pos = this.world.getRoverWorldPos();
    return {
      screen: this.screen,
      score: this.score,
      lives: Math.ceil(this.shield / 20),
      shield: this.shield,
      maxShield: MAX_SHIELD,
      sectorIndex: this.sectorIndex,
      sectorName: sec.name,
      trend: sec.trend,
      direction: sec.direction,
      crystalsCollected: this.crystalsCollected,
      crystalsTotal: this.crystalsTotal,
      spectrometerLevel: this.spectrometerLevel,
      shieldBurstActive: this.shieldBurstRemaining > 0,
      shieldBurstRemaining: this.shieldBurstRemaining,
      shieldBurstCooldown: this.shieldBurstCooldown,
      player: {
        symbol: el.symbol,
        col: el.col,
        row: el.row,
        x: Math.round(pos.x * 100) / 100,
        y: Math.round(pos.y * 100) / 100,
        z: Math.round(pos.z * 100) / 100,
      },
      ready: this.ready,
    };
  }

  private syncSnapshot(): void {
    Object.assign(this.handle.state, this.buildSnapshot());
  }

  private loop = (time: number): void => {
    this.rafId = requestAnimationFrame(this.loop);
    this.timer.update(time);
    const dt = Math.min(this.timer.getDelta(), 0.05);

    this.updateSimulation(dt);
    this.world.update(dt, this.currentSymbol, this.shieldBurstRemaining > 0);
    this.world.render();
  };
}

new PeriodicPeakGame();
