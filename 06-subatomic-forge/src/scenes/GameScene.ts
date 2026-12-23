import Phaser from 'phaser';
import { audioManager } from '../audio';
import { analyzeAtom, getNextOpenShell, SHELL_CAPACITIES, SHELL_NAMES, TARGET_ATOMS } from '../chemistry';
import { getCachedSave, persistSave, registerAutoSave } from '../platform';
import { AtomAnalysis, AtomTarget, GameStateSnapshot, ParticleType } from '../types';

interface NucleonEntity {
  id: number;
  type: 'proton' | 'neutron';
  sprite: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  phase: number;
}

interface ElectronEntity {
  id: number;
  shell: number; // 0=K, 1=L, 2=M
  sprite: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
  angle: number;
  x: number;
  y: number;
}

interface ConfettiPiece {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  rotSpeed: number;
  life: number;
  maxLife: number;
}

interface DragState {
  type: ParticleType;
  fromChamber: boolean;
  sourceId?: number;
  sprite: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  moved: boolean;
}

interface WellUI {
  type: ParticleType;
  bg: Phaser.GameObjects.Graphics;
  icon: Phaser.GameObjects.Image;
  title: Phaser.GameObjects.Text;
  sub: Phaser.GameObjects.Text;
  zone: Phaser.GameObjects.Zone;
  minusBg: Phaser.GameObjects.Graphics;
  minusText: Phaser.GameObjects.Text;
  minusZone: Phaser.GameObjects.Zone;
  x: number;
  y: number;
  w: number;
  h: number;
}

export class GameScene extends Phaser.Scene {
  // Run state
  private stageIndex = 0;
  private score = 0;
  private streak = 0;
  private stability = 100;
  private showHints = true;
  private paused = false;
  private stabilizing = false;
  private stabilizeTimer = 0;
  private gameOverTriggered = false;
  private simTime = 0;
  private wobbleSoundCooldown = 0;
  private purgeCharge = 0;
  private purgeWaveRadius = -1;
  private nextEntityId = 1;
  private prevGamepadButtons: boolean[] = [];

  private nucleons: NucleonEntity[] = [];
  private electrons: ElectronEntity[] = [];
  private confetti: ConfettiPiece[] = [];
  private dragState: DragState | null = null;
  private activeTarget!: AtomTarget;
  private analysis!: AtomAnalysis;

  // Layout metrics
  private viewW = 1280;
  private viewH = 720;
  private compact = false;
  private arenaX = 640;
  private arenaY = 360;
  private containmentR = 235;
  private nucleusR = 66;
  private shellRadii: [number, number, number] = [115, 165, 208];
  private particleDisplaySize = 32;
  private electronDisplaySize = 26;

  // Scene display objects
  private bg!: Phaser.GameObjects.Image;
  private arenaGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private hudGfx!: Phaser.GameObjects.Graphics;
  private tongsSprite!: Phaser.GameObjects.Image;
  private techMini!: Phaser.GameObjects.Image;
  private shellLabels: Phaser.GameObjects.Text[] = [];

  // Left panel texts
  private targetHeaderText!: Phaser.GameObjects.Text;
  private targetSymbolText!: Phaser.GameObjects.Text;
  private targetNameText!: Phaser.GameObjects.Text;
  private targetMetaText!: Phaser.GameObjects.Text;
  private targetHintsText!: Phaser.GameObjects.Text;
  private wells: WellUI[] = [];

  // Right panel texts
  private stageScoreText!: Phaser.GameObjects.Text;
  private liveHeaderText!: Phaser.GameObjects.Text;
  private liveSymbolText!: Phaser.GameObjects.Text;
  private liveNameText!: Phaser.GameObjects.Text;
  private liveMassText!: Phaser.GameObjects.Text;
  private liveChargeText!: Phaser.GameObjects.Text;
  private liveStatusText!: Phaser.GameObjects.Text;
  private stabilityLabelText!: Phaser.GameObjects.Text;
  private stabilityPctText!: Phaser.GameObjects.Text;

  // Buttons
  private purgeBtnBg!: Phaser.GameObjects.Graphics;
  private purgeBtnText!: Phaser.GameObjects.Text;
  private purgeBtnZone!: Phaser.GameObjects.Zone;
  private hintBtnBg!: Phaser.GameObjects.Graphics;
  private hintBtnText!: Phaser.GameObjects.Text;
  private hintBtnZone!: Phaser.GameObjects.Zone;
  private muteBtnBg!: Phaser.GameObjects.Graphics;
  private muteBtnText!: Phaser.GameObjects.Text;
  private muteBtnZone!: Phaser.GameObjects.Zone;

  // Toast / Celebration banner
  private toastText!: Phaser.GameObjects.Text;
  private toastTimer = 0;
  private bannerBg!: Phaser.GameObjects.Graphics;
  private bannerTitle!: Phaser.GameObjects.Text;
  private bannerSub!: Phaser.GameObjects.Text;

  private pointerPos = { x: 640, y: 360 };
  private pointerActive = false;
  private unsubAutoSave: (() => void) | null = null;

  constructor() {
    super('GameScene');
  }

  public init(data?: { stageIndex?: number; score?: number; streak?: number }): void {
    this.stageIndex = data?.stageIndex ?? 0;
    this.score = data?.score ?? 0;
    this.streak = data?.streak ?? 0;
  }

  public create(): void {
    // Reset all per-run state cleanly
    this.stability = 100;
    this.paused = false;
    this.stabilizing = false;
    this.stabilizeTimer = 0;
    this.gameOverTriggered = false;
    this.simTime = 0;
    this.wobbleSoundCooldown = 0;
    this.purgeCharge = 0;
    this.purgeWaveRadius = -1;
    this.nextEntityId = 1;
    this.nucleons = [];
    this.electrons = [];
    this.confetti = [];
    this.dragState = null;
    this.wells = [];
    this.shellLabels = [];
    this.toastTimer = 0;
    this.prevGamepadButtons = [];

    const save = getCachedSave();
    this.showHints = save.showHints;

    this.activeTarget = TARGET_ATOMS[Math.min(this.stageIndex, TARGET_ATOMS.length - 1)];
    this.analysis = analyzeAtom(0, 0, 0, this.activeTarget);

    // Disable browser context menu on canvas so right-click removes particles smoothly
    this.input.mouse?.disableContextMenu();

    // Layers
    this.bg = this.add.image(0, 0, 'lab_chamber').setOrigin(0.5).setDepth(0);
    this.arenaGfx = this.add.graphics().setDepth(2);
    this.hudGfx = this.add.graphics().setDepth(10);
    this.fxGfx = this.add.graphics().setDepth(28);

    // Shell labels
    for (let i = 0; i < 3; i++) {
      const lbl = this.add
        .text(0, 0, `${SHELL_NAMES[i]}·${SHELL_CAPACITIES[i]}`, {
          fontFamily: '"Space Mono", monospace',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#67e8f9',
          backgroundColor: '#04101d',
          padding: { x: 4, y: 1 },
        })
        .setOrigin(0.5)
        .setDepth(4);
      this.shellLabels.push(lbl);
    }

    // Left Panel: Target Atom Card
    this.techMini = this.add.image(0, 0, 'technician_holo').setOrigin(0.5).setDepth(12);
    this.targetHeaderText = this.add
      .text(0, 0, 'TARGET ATOM', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#38e8ff',
      })
      .setDepth(12);

    this.targetSymbolText = this.add
      .text(0, 0, this.activeTarget.symbol, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '40px',
        fontStyle: 'bold',
        color: '#fef08a',
      })
      .setOrigin(0.5)
      .setDepth(12);

    this.targetNameText = this.add
      .text(0, 0, this.activeTarget.name, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#f8fafc',
      })
      .setDepth(12);

    this.targetMetaText = this.add
      .text(0, 0, `Z=${this.activeTarget.z}  MASS=${this.activeTarget.mass}`, {
        fontFamily: '"Space Mono", monospace',
        fontSize: '13px',
        color: '#94a3b8',
      })
      .setDepth(12);

    this.targetHintsText = this.add
      .text(0, 0, '', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#67e8f9',
      })
      .setDepth(12);

    // 3 Particle Dispenser Wells
    const wellSpecs: { type: ParticleType; title: string; sub: string; color: string }[] = [
      { type: 'proton', title: 'PROTON (+)', sub: 'Nucleus • +1', color: '#fbbf24' },
      { type: 'neutron', title: 'NEUTRON (0)', sub: 'Nucleus • 0', color: '#cbd5e1' },
      { type: 'electron', title: 'ELECTRON (-)', sub: 'Shells • -1', color: '#38e8ff' },
    ];

    for (const spec of wellSpecs) {
      const bg = this.add.graphics().setDepth(11);
      const icon = this.add.image(0, 0, spec.type).setOrigin(0.5).setDepth(13);
      const title = this.add
        .text(0, 0, spec.title, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '15px',
          fontStyle: 'bold',
          color: spec.color,
        })
        .setDepth(13);
      const sub = this.add
        .text(0, 0, spec.sub, {
          fontFamily: '"Space Mono", monospace',
          fontSize: '11px',
          color: '#94a3b8',
        })
        .setDepth(13);
      const zone = this.add.zone(0, 0, 160, 54).setInteractive({ useHandCursor: true }).setDepth(15);

      const minusBg = this.add.graphics().setDepth(12);
      const minusText = this.add
        .text(0, 0, '−', {
          fontFamily: '"Space Mono", monospace',
          fontSize: '20px',
          fontStyle: 'bold',
          color: '#fca5a5',
        })
        .setOrigin(0.5)
        .setDepth(13);
      const minusZone = this.add.zone(0, 0, 44, 44).setInteractive({ useHandCursor: true }).setDepth(16);

      const well: WellUI = {
        type: spec.type,
        bg,
        icon,
        title,
        sub,
        zone,
        minusBg,
        minusText,
        minusZone,
        x: 0,
        y: 0,
        w: 180,
        h: 56,
      };
      this.wells.push(well);

      zone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        audioManager.unlockAndStartBgm();
        if (this.stabilizing || this.gameOverTriggered || this.paused) return;
        if (pointer.rightButtonDown()) {
          this.removeOneParticle(spec.type);
          return;
        }
        this.startDragNew(spec.type, pointer.x, pointer.y);
      });

      minusZone.on('pointerdown', () => {
        audioManager.unlockAndStartBgm();
        if (this.stabilizing || this.gameOverTriggered || this.paused) return;
        this.removeOneParticle(spec.type);
      });
    }

    // Right Panel: Telemetry & Live Readout
    this.stageScoreText = this.add
      .text(0, 0, '', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#fef08a',
      })
      .setDepth(12);

    this.liveHeaderText = this.add
      .text(0, 0, 'LIVE READOUT', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#38e8ff',
      })
      .setDepth(12);

    this.liveSymbolText = this.add
      .text(0, 0, '--', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '38px',
        fontStyle: 'bold',
        color: '#e2e8f0',
      })
      .setOrigin(0.5)
      .setDepth(12);

    this.liveNameText = this.add
      .text(0, 0, 'Vacuum', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '17px',
        fontStyle: 'bold',
        color: '#f8fafc',
      })
      .setDepth(12);

    this.liveMassText = this.add
      .text(0, 0, 'MASS: 0', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '13px',
        color: '#cbd5e1',
      })
      .setDepth(12);

    this.liveChargeText = this.add
      .text(0, 0, 'CHARGE: NEUTRAL (0)', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#34d399',
      })
      .setDepth(12);

    this.liveStatusText = this.add
      .text(0, 0, 'CHAMBER EMPTY', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#94a3b8',
      })
      .setOrigin(0.5)
      .setDepth(12);

    this.stabilityLabelText = this.add
      .text(0, 0, 'RING STABILITY', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#94a3b8',
      })
      .setDepth(12);

    this.stabilityPctText = this.add
      .text(0, 0, '100%', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#38e8ff',
      })
      .setOrigin(1, 0)
      .setDepth(12);

    // Utility buttons on right panel
    this.purgeBtnBg = this.add.graphics().setDepth(11);
    this.purgeBtnText = this.add
      .text(0, 0, 'PURGE ALL', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#fda4af',
      })
      .setOrigin(0.5)
      .setDepth(13);
    this.purgeBtnZone = this.add.zone(0, 0, 120, 44).setInteractive({ useHandCursor: true }).setDepth(15);
    this.purgeBtnZone.on('pointerdown', () => {
      audioManager.unlockAndStartBgm();
      this.purgeAllParticles(true);
    });

    this.hintBtnBg = this.add.graphics().setDepth(11);
    this.hintBtnText = this.add
      .text(0, 0, this.showHints ? 'HINTS: ON' : 'HINTS: OFF', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#67e8f9',
      })
      .setOrigin(0.5)
      .setDepth(13);
    this.hintBtnZone = this.add.zone(0, 0, 100, 44).setInteractive({ useHandCursor: true }).setDepth(15);
    this.hintBtnZone.on('pointerdown', () => {
      audioManager.unlockAndStartBgm();
      audioManager.play('ui_click');
      this.showHints = !this.showHints;
      persistSave({ showHints: this.showHints });
      this.refreshHudTexts();
    });

    this.muteBtnBg = this.add.graphics().setDepth(11);
    this.muteBtnText = this.add
      .text(0, 0, audioManager.isMuted() ? 'SFX: OFF' : 'SFX: ON', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#67e8f9',
      })
      .setOrigin(0.5)
      .setDepth(13);
    this.muteBtnZone = this.add.zone(0, 0, 100, 44).setInteractive({ useHandCursor: true }).setDepth(15);
    this.muteBtnZone.on('pointerdown', () => {
      audioManager.unlockAndStartBgm();
      const muted = audioManager.toggleMute();
      persistSave({ muted });
      this.muteBtnText.setText(muted ? 'SFX: OFF' : 'SFX: ON');
    });

    // Toast & Celebration Banner
    this.toastText = this.add
      .text(0, 0, '', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#fef08a',
        backgroundColor: '#071426',
        padding: { x: 12, y: 6 },
      })
      .setOrigin(0.5)
      .setDepth(35)
      .setAlpha(0);

    this.bannerBg = this.add.graphics().setDepth(40).setVisible(false);
    this.bannerTitle = this.add
      .text(0, 0, 'STABLE ATOM LOCKED!', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '34px',
        fontStyle: 'bold',
        color: '#fef08a',
        stroke: '#03101d',
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setDepth(41)
      .setVisible(false);
    this.bannerSub = this.add
      .text(0, 0, '', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#67e8f9',
      })
      .setOrigin(0.5)
      .setDepth(41)
      .setVisible(false);

    // Magnetic Tongs cursor sprite (tip is at upper-right of image: origin 0.86, 0.14)
    this.tongsSprite = this.add
      .image(0, 0, 'tongs')
      .setOrigin(0.86, 0.14)
      .setDepth(32)
      .setVisible(false);

    // Global pointer events for dragging, chamber pickup, and magnetic tongs tracking
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      this.pointerPos.x = pointer.x;
      this.pointerPos.y = pointer.y;
      this.pointerActive = true;
      if (this.dragState) {
        this.dragState.currentX = pointer.x;
        this.dragState.currentY = pointer.y;
        const dist = Phaser.Math.Distance.Between(this.dragState.startX, this.dragState.startY, pointer.x, pointer.y);
        if (dist > 10) {
          this.dragState.moved = true;
        }
        this.dragState.sprite.setPosition(pointer.x, pointer.y);
        this.dragState.label.setPosition(pointer.x, pointer.y);
      }
    });

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      audioManager.unlockAndStartBgm();
      this.pointerPos.x = pointer.x;
      this.pointerPos.y = pointer.y;
      this.pointerActive = true;
      if (this.stabilizing || this.gameOverTriggered || this.paused) return;
      if (this.dragState) return; // already started from a well

      // Check if clicking an existing particle in the chamber to grab or right-click remove
      const hit = this.findChamberParticleAt(pointer.x, pointer.y);
      if (hit) {
        if (pointer.rightButtonDown()) {
          this.removeSpecificParticle(hit.kind, hit.id);
        } else {
          this.startDragFromChamber(hit.kind, hit.id, pointer.x, pointer.y);
        }
      }
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (!this.dragState) return;
      this.finishDrag(pointer.x, pointer.y);
    });

    // Keyboard shortcuts
    this.input.keyboard?.on('keydown-P', () => this.quickAddParticle('proton'));
    this.input.keyboard?.on('keydown-N', () => this.quickAddParticle('neutron'));
    this.input.keyboard?.on('keydown-E', () => this.quickAddParticle('electron'));
    this.input.keyboard?.on('keydown-R', () => this.purgeAllParticles(true));
    this.input.keyboard?.on('keydown-H', () => {
      this.showHints = !this.showHints;
      persistSave({ showHints: this.showHints });
      this.refreshHudTexts();
    });

    // Auto-save lifecycle
    this.unsubAutoSave = registerAutoSave(() => ({
      highScore: this.score,
      bestStage: this.stageIndex,
      muted: audioManager.isMuted(),
      showHints: this.showHints,
    }));

    this.layout(this.scale.width, this.scale.height);
    this.refreshAnalysis();

    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
      if (this.unsubAutoSave) {
        this.unsubAutoSave();
        this.unsubAutoSave = null;
      }
    });
  }

  public getStateSnapshot(): GameStateSnapshot {
    const save = getCachedSave();
    return {
      screen: 'playing',
      score: this.score,
      highScore: Math.max(save.highScore, this.score),
      lives: this.stability > 0 ? 1 : 0,
      stage: this.stageIndex + 1,
      totalStages: TARGET_ATOMS.length,
      stability: Math.round(this.stability),
      streak: this.streak,
      victory: false,
      target: {
        name: this.activeTarget.name,
        symbol: this.activeTarget.symbol,
        p: this.activeTarget.z,
        n: this.activeTarget.n,
        e: this.activeTarget.e,
        mass: this.activeTarget.mass,
      },
      current: {
        p: this.analysis.p,
        n: this.analysis.n,
        e: this.analysis.e,
        symbol: this.analysis.symbol,
        mass: this.analysis.massNumber,
        charge: this.analysis.netCharge,
        isRadioactive: this.analysis.isRadioactive,
      },
      player: {
        x: Math.round(this.pointerPos.x),
        y: Math.round(this.pointerPos.y),
      },
    };
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public quickAddParticle(type: ParticleType): void {
    if (this.stabilizing || this.gameOverTriggered || this.paused) return;
    if (type === 'proton' || type === 'neutron') {
      const count = this.nucleons.length;
      if (count >= 40) {
        this.showToast('NUCLEUS AT CAPACITY');
        return;
      }
      this.spawnNucleon(type, this.arenaX + (Math.random() - 0.5) * 24, this.arenaY + (Math.random() - 0.5) * 24);
    } else {
      const shellCounts = this.getShellCounts();
      const shell = getNextOpenShell(shellCounts);
      if (shell < 0) {
        this.showToast('ALL ELECTRON SHELLS FULL');
        return;
      }
      this.spawnElectron(shell, Math.random() * Math.PI * 2);
    }
    this.refreshAnalysis();
  }

  public purgeAllParticles(userTriggered: boolean): void {
    if (this.stabilizing || this.gameOverTriggered) return;
    if (this.nucleons.length === 0 && this.electrons.length === 0) return;
    for (const n of this.nucleons) {
      n.sprite.destroy();
      n.label.destroy();
    }
    for (const e of this.electrons) {
      e.sprite.destroy();
      e.label.destroy();
    }
    this.nucleons = [];
    this.electrons = [];
    this.purgeWaveRadius = 12;
    this.purgeCharge = 0;
    audioManager.play('purge');
    if (userTriggered) {
      this.showToast('CHAMBER PURGED');
    }
    this.refreshAnalysis();
  }

  private getShellCounts(): [number, number, number] {
    const counts: [number, number, number] = [0, 0, 0];
    for (const e of this.electrons) {
      if (e.shell >= 0 && e.shell <= 2) counts[e.shell]++;
    }
    return counts;
  }

  private createParticleVisual(type: ParticleType, x: number, y: number, depth: number): { sprite: Phaser.GameObjects.Image; label: Phaser.GameObjects.Text } {
    const size = type === 'electron' ? this.electronDisplaySize : this.particleDisplaySize;
    const sprite = this.add.image(x, y, type).setScale(size / 256).setDepth(depth);
    const sym = type === 'proton' ? '+' : type === 'neutron' ? '0' : '−';
    const color = type === 'proton' ? '#fffbeb' : type === 'neutron' ? '#f8fafc' : '#ecfeff';
    const label = this.add
      .text(x, y, sym, {
        fontFamily: '"Space Mono", monospace',
        fontSize: type === 'electron' ? '14px' : '15px',
        fontStyle: 'bold',
        color,
        stroke: '#030b16',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(depth + 0.1);
    return { sprite, label };
  }

  private spawnNucleon(type: 'proton' | 'neutron', x: number, y: number): void {
    const { sprite, label } = this.createParticleVisual(type, x, y, 8);
    this.nucleons.push({
      id: this.nextEntityId++,
      type,
      sprite,
      label,
      x,
      y,
      targetX: this.arenaX,
      targetY: this.arenaY,
      phase: Math.random() * Math.PI * 2,
    });
    this.recomputeNucleusPacking();
    audioManager.play(type === 'proton' ? 'place_proton' : 'place_neutron');
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(12);
    }
  }

  private spawnElectron(shell: number, angle: number): void {
    const r = this.shellRadii[shell];
    const x = this.arenaX + Math.cos(angle) * r;
    const y = this.arenaY + Math.sin(angle) * r;
    const { sprite, label } = this.createParticleVisual('electron', x, y, 9);
    this.electrons.push({
      id: this.nextEntityId++,
      shell,
      sprite,
      label,
      angle,
      x,
      y,
    });
    this.rebalanceShellAngles(shell);
    audioManager.play('place_electron');
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(10);
    }
  }

  private recomputeNucleusPacking(): void {
    const count = this.nucleons.length;
    const spacing = Math.max(12, this.particleDisplaySize * 0.44);
    for (let i = 0; i < count; i++) {
      const n = this.nucleons[i];
      if (i === 0) {
        n.targetX = this.arenaX;
        n.targetY = this.arenaY;
      } else {
        const r = Math.min(this.nucleusR - 12, Math.sqrt(i) * spacing);
        const a = i * 2.3999632; // Golden angle for crisp circular packing
        n.targetX = this.arenaX + Math.cos(a) * r;
        n.targetY = this.arenaY + Math.sin(a) * r;
      }
    }
  }

  private rebalanceShellAngles(shell: number): void {
    const inShell = this.electrons.filter((e) => e.shell === shell);
    if (inShell.length === 0) return;
    const baseAngle = inShell[0].angle;
    for (let i = 0; i < inShell.length; i++) {
      inShell[i].angle = baseAngle + (i / inShell.length) * Math.PI * 2;
    }
  }

  private removeOneParticle(type: ParticleType): void {
    if (type === 'proton' || type === 'neutron') {
      for (let i = this.nucleons.length - 1; i >= 0; i--) {
        if (this.nucleons[i].type === type) {
          this.removeSpecificParticle('nucleon', this.nucleons[i].id);
          return;
        }
      }
    } else if (this.electrons.length > 0) {
      // Remove from outermost occupied shell first
      let best = this.electrons[this.electrons.length - 1];
      for (const e of this.electrons) {
        if (e.shell >= best.shell) best = e;
      }
      this.removeSpecificParticle('electron', best.id);
    }
  }

  private removeSpecificParticle(kind: 'nucleon' | 'electron', id: number): void {
    if (kind === 'nucleon') {
      const idx = this.nucleons.findIndex((n) => n.id === id);
      if (idx >= 0) {
        const n = this.nucleons[idx];
        n.sprite.destroy();
        n.label.destroy();
        this.nucleons.splice(idx, 1);
        this.recomputeNucleusPacking();
        audioManager.play('remove');
        this.refreshAnalysis();
      }
    } else {
      const idx = this.electrons.findIndex((e) => e.id === id);
      if (idx >= 0) {
        const e = this.electrons[idx];
        const shell = e.shell;
        e.sprite.destroy();
        e.label.destroy();
        this.electrons.splice(idx, 1);
        this.rebalanceShellAngles(shell);
        audioManager.play('remove');
        this.refreshAnalysis();
      }
    }
  }

  private findChamberParticleAt(x: number, y: number): { kind: 'nucleon' | 'electron'; id: number } | null {
    // Check electrons first (smaller, on outer rings)
    for (let i = this.electrons.length - 1; i >= 0; i--) {
      const e = this.electrons[i];
      if (Phaser.Math.Distance.Between(x, y, e.x, e.y) <= this.electronDisplaySize * 0.72) {
        return { kind: 'electron', id: e.id };
      }
    }
    // Check nucleons
    for (let i = this.nucleons.length - 1; i >= 0; i--) {
      const n = this.nucleons[i];
      if (Phaser.Math.Distance.Between(x, y, n.x, n.y) <= this.particleDisplaySize * 0.65) {
        return { kind: 'nucleon', id: n.id };
      }
    }
    return null;
  }

  private startDragNew(type: ParticleType, x: number, y: number): void {
    const { sprite, label } = this.createParticleVisual(type, x, y, 30);
    sprite.setScale((sprite.scaleX) * 1.15);
    this.dragState = {
      type,
      fromChamber: false,
      sprite,
      label,
      startX: x,
      startY: y,
      currentX: x,
      currentY: y,
      moved: false,
    };
    audioManager.play('pickup');
  }

  private startDragFromChamber(kind: 'nucleon' | 'electron', id: number, x: number, y: number): void {
    let type: ParticleType = 'electron';
    if (kind === 'nucleon') {
      const idx = this.nucleons.findIndex((n) => n.id === id);
      if (idx < 0) return;
      const n = this.nucleons[idx];
      type = n.type;
      n.sprite.destroy();
      n.label.destroy();
      this.nucleons.splice(idx, 1);
      this.recomputeNucleusPacking();
    } else {
      const idx = this.electrons.findIndex((e) => e.id === id);
      if (idx < 0) return;
      const e = this.electrons[idx];
      const shell = e.shell;
      e.sprite.destroy();
      e.label.destroy();
      this.electrons.splice(idx, 1);
      this.rebalanceShellAngles(shell);
    }

    const { sprite, label } = this.createParticleVisual(type, x, y, 30);
    sprite.setScale(sprite.scaleX * 1.15);
    this.dragState = {
      type,
      fromChamber: true,
      sourceId: id,
      sprite,
      label,
      startX: x,
      startY: y,
      currentX: x,
      currentY: y,
      moved: false,
    };
    audioManager.play('pickup');
    this.refreshAnalysis();
  }

  private finishDrag(x: number, y: number): void {
    const drag = this.dragState;
    if (!drag) return;
    this.dragState = null;
    drag.sprite.destroy();
    drag.label.destroy();

    const distToCenter = Phaser.Math.Distance.Between(x, y, this.arenaX, this.arenaY);

    // Quick-tap on a dispenser well auto-places into the valid zone
    if (!drag.fromChamber && !drag.moved) {
      this.quickAddParticle(drag.type);
      return;
    }

    // Quick-tap on an already placed particle removes it
    if (drag.fromChamber && !drag.moved) {
      audioManager.play('remove');
      this.refreshAnalysis();
      return;
    }

    // Dropped outside the containment ring -> discard/eject
    if (distToCenter > this.containmentR + 24) {
      audioManager.play('remove');
      this.refreshAnalysis();
      return;
    }

    if (drag.type === 'proton' || drag.type === 'neutron') {
      // Snap into nucleus
      if (this.nucleons.length >= 40) {
        this.showToast('NUCLEUS AT CAPACITY');
        return;
      }
      this.spawnNucleon(drag.type, x, y);
      this.refreshAnalysis();
    } else {
      // Electron: snap to nearest open shell, or lowest open shell if dropped near nucleus
      const shellCounts = this.getShellCounts();
      let chosenShell = -1;
      let bestDelta = Infinity;
      for (let s = 0; s < 3; s++) {
        if (shellCounts[s] < SHELL_CAPACITIES[s]) {
          const d = Math.abs(distToCenter - this.shellRadii[s]);
          if (d < bestDelta) {
            bestDelta = d;
            chosenShell = s;
          }
        }
      }
      if (chosenShell < 0) {
        this.showToast('ALL SHELLS FULL');
        return;
      }
      const angle = Math.atan2(y - this.arenaY, x - this.arenaX);
      this.spawnElectron(chosenShell, angle);
      this.refreshAnalysis();
    }
  }

  private refreshAnalysis(): void {
    let p = 0;
    let n = 0;
    for (const nuc of this.nucleons) {
      if (nuc.type === 'proton') p++;
      else n++;
    }
    const e = this.electrons.length;
    this.analysis = analyzeAtom(p, n, e, this.activeTarget);
    this.refreshHudTexts();

    if (this.analysis.isExactMatch && !this.stabilizing && !this.gameOverTriggered) {
      this.triggerAtomStabilized();
    }
  }

  private refreshHudTexts(): void {
    const t = this.activeTarget;
    const a = this.analysis;

    this.targetSymbolText.setText(t.symbol);
    this.targetNameText.setText(t.name);
    this.targetMetaText.setText(`Z=${t.z}  MASS=${t.mass}`);

    if (this.showHints) {
      this.targetHintsText.setText(`NEED: ${t.z}p+  ${t.n}n0  ${t.e}e-`).setColor('#67e8f9');
    } else {
      this.targetHintsText.setText('HINTS OFF (+250 BONUS)').setColor('#fbbf24');
    }
    this.hintBtnText.setText(this.showHints ? 'HINTS: ON' : 'HINTS: OFF');

    this.stageScoreText.setText(`ATOM ${this.stageIndex + 1}/${TARGET_ATOMS.length}   SCORE ${this.score.toLocaleString()}`);
    this.liveSymbolText.setText(a.symbol);
    this.liveSymbolText.setColor(a.isProtonMatch ? '#34d399' : a.p === 0 ? '#64748b' : '#fbbf24');
    this.liveNameText.setText(`${a.elementName}${a.p > 0 ? `-${a.massNumber}` : ''}`);
    this.liveMassText.setText(`MASS: ${a.massNumber} / ${t.mass}   (${a.p}p ${a.n}n ${a.e}e)`);
    this.liveChargeText.setText(`ION: ${a.chargeText}`);
    this.liveChargeText.setColor(a.netCharge === 0 ? '#34d399' : '#38bdf8');
    this.liveStatusText.setText(a.statusText);
    this.liveStatusText.setColor(`#${a.statusColor.toString(16).padStart(6, '0')}`);

    const pct = Math.max(0, Math.round(this.stability));
    this.stabilityPctText.setText(`${pct}%`);
    this.stabilityPctText.setColor(pct > 50 ? '#38e8ff' : pct > 25 ? '#fbbf24' : '#f43f5e');
  }

  private triggerAtomStabilized(): void {
    this.stabilizing = true;
    this.stabilizeTimer = 1.85;
    this.streak++;

    const baseScore = 400 + this.activeTarget.z * 75;
    const stabilityBonus = Math.round(this.stability * 6);
    const noHintBonus = this.showHints ? 0 : 250;
    const streakBonus = (this.streak - 1) * 100;
    const totalBurst = baseScore + stabilityBonus + noHintBonus + streakBonus;
    this.score += totalBurst;

    persistSave({
      highScore: this.score,
      bestStage: Math.max(getCachedSave().bestStage, this.stageIndex + 1),
    });

    this.refreshHudTexts();
    audioManager.play('stabilize');
    this.cameras.main.flash(260, 120, 240, 255, false);
    this.spawnStarConfetti(48);

    // Show celebratory banner
    const bw = Math.min(this.viewW - 40, 440);
    const bh = 98;
    this.bannerBg.clear();
    this.bannerBg.fillStyle(0x051526, 0.92);
    this.bannerBg.fillRoundedRect(this.arenaX - bw / 2, this.arenaY - bh / 2, bw, bh, 14);
    this.bannerBg.lineStyle(2.5, 0xfef08a, 1);
    this.bannerBg.strokeRoundedRect(this.arenaX - bw / 2, this.arenaY - bh / 2, bw, bh, 14);
    this.bannerBg.setVisible(true);

    this.bannerTitle.setText(`${this.activeTarget.name.toUpperCase()} STABILIZED!`).setPosition(this.arenaX, this.arenaY - 16).setVisible(true);
    this.bannerSub
      .setText(`+${totalBurst.toLocaleString()} PTS${noHintBonus > 0 ? ' (NO-HINT BONUS!)' : ''}`)
      .setPosition(this.arenaX, this.arenaY + 20)
      .setVisible(true);
  }

  private advanceStage(): void {
    this.bannerBg.setVisible(false);
    this.bannerTitle.setVisible(false);
    this.bannerSub.setVisible(false);

    if (this.stageIndex + 1 >= TARGET_ATOMS.length) {
      // Victory!
      persistSave({ highScore: this.score, bestStage: TARGET_ATOMS.length });
      this.scene.start('GameOverScene', {
        victory: true,
        score: this.score,
        stagesCleared: TARGET_ATOMS.length,
        lastAtom: this.activeTarget.name,
      });
      return;
    }

    this.stageIndex++;
    this.activeTarget = TARGET_ATOMS[this.stageIndex];
    this.stability = 100;
    this.stabilizing = false;
    this.purgeCharge = 0;

    // Clear chamber for next element
    for (const n of this.nucleons) {
      n.sprite.destroy();
      n.label.destroy();
    }
    for (const e of this.electrons) {
      e.sprite.destroy();
      e.label.destroy();
    }
    this.nucleons = [];
    this.electrons = [];

    this.showToast(`NEXT TARGET: ${this.activeTarget.name.toUpperCase()}`);
    this.refreshAnalysis();
  }

  private triggerMagneticPurgeEvent(): void {
    // Shake loose 1-2 misplaced particles if any excess exists
    const t = this.activeTarget;
    const a = this.analysis;
    let ejected = 0;

    if (a.p > t.z) {
      this.removeOneParticle('proton');
      ejected++;
    }
    if (a.n > t.n && ejected < 2) {
      this.removeOneParticle('neutron');
      ejected++;
    }
    if (a.e > t.e && ejected < 2) {
      this.removeOneParticle('electron');
      ejected++;
    }

    // If no excess, shake loose 1 random particle if radioactive
    if (ejected === 0 && a.isRadioactive && this.nucleons.length > 0) {
      const rand = this.nucleons[Math.floor(Math.random() * this.nucleons.length)];
      this.removeSpecificParticle('nucleon', rand.id);
      ejected++;
    }

    if (ejected > 0) {
      this.purgeWaveRadius = 15;
      audioManager.play('purge');
      this.cameras.main.shake(180, 0.005);
      this.showToast(`MAGNETIC PURGE! ${ejected} PARTICLE${ejected > 1 ? 'S' : ''} SHAKEN LOOSE`);
    }
  }

  private spawnStarConfetti(count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 130 + Math.random() * 340;
      const s = this.add
        .image(this.arenaX, this.arenaY, 'star_confetti')
        .setScale((14 + Math.random() * 20) / 256)
        .setDepth(38)
        .setBlendMode(Phaser.BlendModes.ADD);
      this.confetti.push({
        sprite: s,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        rotSpeed: (Math.random() - 0.5) * 8,
        life: 0,
        maxLife: 1.1 + Math.random() * 0.7,
      });
    }
  }

  private showToast(msg: string): void {
    this.toastText.setText(msg).setAlpha(1);
    this.toastTimer = 2.0;
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layout(gameSize.width, gameSize.height);
  }

  private layout(w: number, h: number): void {
    this.viewW = w;
    this.viewH = h;
    this.compact = h < 500 || w < 900;

    // Cover background
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(w / 2, h / 2).setScale(bgScale);

    const sidePad = this.compact ? 12 : 20;
    const topPad = this.compact ? 48 : 20; // Extra top clearance on mobile landscape for host menu
    const leftW = this.compact ? Math.min(200, Math.floor(w * 0.25)) : Math.min(256, Math.floor(w * 0.22));
    const rightW = this.compact ? Math.min(206, Math.floor(w * 0.25)) : Math.min(266, Math.floor(w * 0.23));

    // Center Arena geometry
    const arenaLeft = sidePad + leftW + 12;
    const arenaRight = w - sidePad - rightW - 12;
    this.arenaX = (arenaLeft + arenaRight) / 2;
    this.arenaY = h / 2;
    const availW = Math.max(180, arenaRight - arenaLeft);
    const availH = Math.max(180, h - (this.compact ? 28 : 48));
    this.containmentR = Math.min(availW, availH) * 0.46;
    this.nucleusR = this.containmentR * 0.28;
    this.shellRadii = [this.containmentR * 0.49, this.containmentR * 0.69, this.containmentR * 0.87];
    this.particleDisplaySize = Math.max(20, Math.min(34, this.containmentR * 0.145));
    this.electronDisplaySize = Math.max(17, Math.min(26, this.containmentR * 0.115));

    // Rescale existing particles & recompute packing
    for (const n of this.nucleons) {
      n.sprite.setScale(this.particleDisplaySize / 256);
    }
    for (const e of this.electrons) {
      e.sprite.setScale(this.electronDisplaySize / 256);
    }
    this.recomputeNucleusPacking();

    // Shell labels
    for (let i = 0; i < 3; i++) {
      this.shellLabels[i]
        .setFontSize(this.compact ? '10px' : '12px')
        .setPosition(this.arenaX, this.arenaY - this.shellRadii[i] - 2);
    }

    // Left Panel: Target Card + 3 Dispenser Wells
    const targetH = this.compact ? 116 : 158;
    const leftX = sidePad;
    const targetY = topPad;

    this.techMini
      .setPosition(leftX + leftW - (this.compact ? 26 : 36), targetY + (this.compact ? 30 : 38))
      .setScale((this.compact ? 42 : 56) / 256);

    this.targetHeaderText.setFontSize(this.compact ? '11px' : '12px').setPosition(leftX + 12, targetY + 8);
    this.targetSymbolText
      .setFontSize(this.compact ? '30px' : '40px')
      .setPosition(leftX + (this.compact ? 34 : 42), targetY + (this.compact ? 50 : 66));
    this.targetNameText
      .setFontSize(this.compact ? '15px' : '18px')
      .setPosition(leftX + (this.compact ? 68 : 82), targetY + (this.compact ? 34 : 46));
    this.targetMetaText
      .setFontSize(this.compact ? '11px' : '13px')
      .setPosition(leftX + (this.compact ? 68 : 82), targetY + (this.compact ? 54 : 72));
    this.targetHintsText
      .setFontSize(this.compact ? '11px' : '13px')
      .setPosition(leftX + 12, targetY + targetH - (this.compact ? 24 : 32));

    // Wells stacked cleanly below target card
    const wellGap = this.compact ? 8 : 12;
    const wellsTop = targetY + targetH + (this.compact ? 10 : 16);
    const wellAvailH = h - wellsTop - 12;
    const wellH = Math.max(46, Math.min(72, Math.floor((wellAvailH - wellGap * 2) / 3)));
    const minusW = 44;

    for (let i = 0; i < this.wells.length; i++) {
      const well = this.wells[i];
      well.x = leftX;
      well.y = wellsTop + i * (wellH + wellGap);
      well.w = leftW - minusW - 6;
      well.h = wellH;

      well.bg.clear();
      well.bg.fillStyle(0x071528, 0.88);
      well.bg.fillRoundedRect(well.x, well.y, well.w, well.h, 10);
      const borderCol = well.type === 'proton' ? 0xfbbf24 : well.type === 'neutron' ? 0x94a3b8 : 0x22d3ee;
      well.bg.lineStyle(1.5, borderCol, 0.78);
      well.bg.strokeRoundedRect(well.x, well.y, well.w, well.h, 10);

      const iconSize = this.compact ? 28 : 36;
      well.icon.setPosition(well.x + (this.compact ? 20 : 26), well.y + well.h / 2).setScale(iconSize / 256);
      well.title
        .setFontSize(this.compact ? '13px' : '15px')
        .setPosition(well.x + (this.compact ? 38 : 50), well.y + well.h * 0.24);
      well.sub
        .setFontSize(this.compact ? '10px' : '11px')
        .setPosition(well.x + (this.compact ? 38 : 50), well.y + well.h * 0.56);
      well.zone.setPosition(well.x + well.w / 2, well.y + well.h / 2).setSize(well.w, well.h);

      const mx = well.x + well.w + 6;
      well.minusBg.clear();
      well.minusBg.fillStyle(0x1f1020, 0.86);
      well.minusBg.fillRoundedRect(mx, well.y, minusW, well.h, 10);
      well.minusBg.lineStyle(1.5, 0xf43f5e, 0.65);
      well.minusBg.strokeRoundedRect(mx, well.y, minusW, well.h, 10);
      well.minusText.setPosition(mx + minusW / 2, well.y + well.h / 2);
      well.minusZone.setPosition(mx + minusW / 2, well.y + well.h / 2).setSize(minusW, well.h);
    }

    // Right Panel: Score + Live Atom Readout + Stability + Controls
    const rightX = w - sidePad - rightW;
    const rightY = this.compact ? 12 : 20;

    this.stageScoreText
      .setFontSize(this.compact ? '12px' : '14px')
      .setPosition(rightX + 12, rightY + 10);

    const liveY = rightY + (this.compact ? 38 : 48);
    const liveH = this.compact ? 174 : 230;

    this.liveHeaderText.setFontSize(this.compact ? '11px' : '12px').setPosition(rightX + 12, liveY + 8);
    this.liveSymbolText
      .setFontSize(this.compact ? '30px' : '38px')
      .setPosition(rightX + (this.compact ? 34 : 42), liveY + (this.compact ? 48 : 62));
    this.liveNameText
      .setFontSize(this.compact ? '14px' : '17px')
      .setPosition(rightX + (this.compact ? 68 : 82), liveY + (this.compact ? 36 : 48));
    this.liveMassText
      .setFontSize(this.compact ? '11px' : '13px')
      .setPosition(rightX + 12, liveY + (this.compact ? 78 : 102));
    this.liveChargeText
      .setFontSize(this.compact ? '11px' : '13px')
      .setPosition(rightX + 12, liveY + (this.compact ? 98 : 128));
    this.liveStatusText
      .setFontSize(this.compact ? '12px' : '14px')
      .setPosition(rightX + rightW / 2, liveY + (this.compact ? 132 : 170));

    this.stabilityLabelText
      .setFontSize(this.compact ? '10px' : '12px')
      .setPosition(rightX + 12, liveY + liveH - (this.compact ? 26 : 34));
    this.stabilityPctText
      .setFontSize(this.compact ? '12px' : '14px')
      .setPosition(rightX + rightW - 12, liveY + liveH - (this.compact ? 28 : 36));

    // Action Buttons at bottom of right panel
    const btnTop = liveY + liveH + (this.compact ? 10 : 18);
    const btnH = 44;
    this.purgeBtnBg.clear();
    this.purgeBtnBg.fillStyle(0x260c18, 0.9);
    this.purgeBtnBg.fillRoundedRect(rightX, btnTop, rightW, btnH, 10);
    this.purgeBtnBg.lineStyle(1.5, 0xf43f5e, 0.8);
    this.purgeBtnBg.strokeRoundedRect(rightX, btnTop, rightW, btnH, 10);
    this.purgeBtnText.setPosition(rightX + rightW / 2, btnTop + btnH / 2);
    this.purgeBtnZone.setPosition(rightX + rightW / 2, btnTop + btnH / 2).setSize(rightW, btnH);

    const row2Y = btnTop + btnH + (this.compact ? 8 : 12);
    const halfW = (rightW - 8) / 2;

    this.hintBtnBg.clear();
    this.hintBtnBg.fillStyle(0x071528, 0.9);
    this.hintBtnBg.fillRoundedRect(rightX, row2Y, halfW, btnH, 10);
    this.hintBtnBg.lineStyle(1.5, 0x22d3ee, 0.65);
    this.hintBtnBg.strokeRoundedRect(rightX, row2Y, halfW, btnH, 10);
    this.hintBtnText.setPosition(rightX + halfW / 2, row2Y + btnH / 2);
    this.hintBtnZone.setPosition(rightX + halfW / 2, row2Y + btnH / 2).setSize(halfW, btnH);

    const muteX = rightX + halfW + 8;
    this.muteBtnBg.clear();
    this.muteBtnBg.fillStyle(0x071528, 0.9);
    this.muteBtnBg.fillRoundedRect(muteX, row2Y, halfW, btnH, 10);
    this.muteBtnBg.lineStyle(1.5, 0x22d3ee, 0.65);
    this.muteBtnBg.strokeRoundedRect(muteX, row2Y, halfW, btnH, 10);
    this.muteBtnText.setPosition(muteX + halfW / 2, row2Y + btnH / 2);
    this.muteBtnZone.setPosition(muteX + halfW / 2, row2Y + btnH / 2).setSize(halfW, btnH);

    // Toast position
    this.toastText.setPosition(this.arenaX, this.compact ? 22 : 30);

    // Tongs scale
    this.tongsSprite.setScale((this.compact ? 52 : 68) / 256);

    // Draw static HUD plates
    this.drawHudPanels(leftX, targetY, leftW, targetH, rightX, rightY, rightW, liveY, liveH);
  }

  private drawHudPanels(
    leftX: number,
    targetY: number,
    leftW: number,
    targetH: number,
    rightX: number,
    rightY: number,
    rightW: number,
    liveY: number,
    liveH: number
  ): void {
    this.hudGfx.clear();

    // Target Atom Card plate
    this.hudGfx.fillStyle(0x061324, 0.88);
    this.hudGfx.fillRoundedRect(leftX, targetY, leftW, targetH, 12);
    this.hudGfx.lineStyle(2, 0xfbbf24, 0.8);
    this.hudGfx.strokeRoundedRect(leftX, targetY, leftW, targetH, 12);

    // Score header plate
    this.hudGfx.fillStyle(0x061324, 0.88);
    this.hudGfx.fillRoundedRect(rightX, rightY, rightW, this.compact ? 32 : 38, 10);
    this.hudGfx.lineStyle(1.5, 0x22d3ee, 0.65);
    this.hudGfx.strokeRoundedRect(rightX, rightY, rightW, this.compact ? 32 : 38, 10);

    // Live Atom Readout plate
    this.hudGfx.fillStyle(0x061324, 0.88);
    this.hudGfx.fillRoundedRect(rightX, liveY, rightW, liveH, 12);
    this.hudGfx.lineStyle(2, 0x22d3ee, 0.78);
    this.hudGfx.strokeRoundedRect(rightX, liveY, rightW, liveH, 12);

    // Status pill backing inside live panel
    const pillY = liveY + (this.compact ? 120 : 156);
    this.hudGfx.fillStyle(0x0b1f38, 0.92);
    this.hudGfx.fillRoundedRect(rightX + 10, pillY, rightW - 20, this.compact ? 24 : 28, 6);
  }

  public stepSimulation(dt: number): void {
    if (this.paused || this.gameOverTriggered) return;

    this.simTime += dt;

    // Toast fade
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0.4) {
        this.toastText.setAlpha(Math.max(0, this.toastTimer / 0.4));
      }
    }

    // Update star confetti
    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const c = this.confetti[i];
      c.life += dt;
      c.vy += 120 * dt;
      c.sprite.x += c.vx * dt;
      c.sprite.y += c.vy * dt;
      c.sprite.rotation += c.rotSpeed * dt;
      c.sprite.setAlpha(Math.max(0, 1 - c.life / c.maxLife));
      if (c.life >= c.maxLife) {
        c.sprite.destroy();
        this.confetti.splice(i, 1);
      }
    }

    // Purge shockwave expansion
    if (this.purgeWaveRadius >= 0) {
      this.purgeWaveRadius += dt * 420;
      if (this.purgeWaveRadius > this.containmentR * 1.25) {
        this.purgeWaveRadius = -1;
      }
    }

    // Stabilization celebration countdown
    if (this.stabilizing) {
      this.stabilizeTimer -= dt;
      this.updateParticlePositions(dt);
      this.drawArenaAndFx();
      if (this.stabilizeTimer <= 0) {
        this.advanceStage();
      }
      return;
    }

    // Stability drain (faster if radioactive wobble or large ion imbalance)
    let drainRate = 100 / this.activeTarget.timeBudget;
    if (this.analysis.isRadioactive) {
      drainRate *= 1.85;
      this.wobbleSoundCooldown -= dt;
      if (this.wobbleSoundCooldown <= 0) {
        audioManager.play('wobble_warn');
        this.wobbleSoundCooldown = 1.6;
      }
    }
    if (Math.abs(this.analysis.netCharge) >= 3) {
      drainRate *= 1.25;
    }

    this.stability = Math.max(0, this.stability - drainRate * dt);
    const pct = Math.max(0, Math.round(this.stability));
    this.stabilityPctText.setText(`${pct}%`);
    this.stabilityPctText.setColor(pct > 50 ? '#38e8ff' : pct > 25 ? '#fbbf24' : '#f43f5e');

    // Magnetic purge buildup when misplaced/excess particles sit in chamber
    const hasExcess =
      this.analysis.p > this.activeTarget.z ||
      this.analysis.n > this.activeTarget.n ||
      this.analysis.e > this.activeTarget.e ||
      this.analysis.isRadioactive;
    if (hasExcess) {
      this.purgeCharge += dt;
      if (this.purgeCharge >= 8.5) {
        this.purgeCharge = 0;
        this.triggerMagneticPurgeEvent();
      }
    } else {
      this.purgeCharge = Math.max(0, this.purgeCharge - dt * 0.5);
    }

    if (this.stability <= 0) {
      this.gameOverTriggered = true;
      audioManager.play('gameover');
      persistSave({ highScore: this.score, bestStage: this.stageIndex });
      this.scene.start('GameOverScene', {
        victory: false,
        score: this.score,
        stagesCleared: this.stageIndex,
        lastAtom: this.activeTarget.name,
      });
      return;
    }

    this.updateParticlePositions(dt);
    this.drawArenaAndFx();
    this.pollGamepad();
  }

  private updateParticlePositions(dt: number): void {
    const wobbleAmp = this.analysis.isRadioactive ? 5.2 : 0.7;
    const wobbleFreq = this.analysis.isRadioactive ? 28 : 3.5;

    for (const n of this.nucleons) {
      n.x = Phaser.Math.Linear(n.x, n.targetX, Math.min(1, dt * 12));
      n.y = Phaser.Math.Linear(n.y, n.targetY, Math.min(1, dt * 12));
      const wx = Math.sin(this.simTime * wobbleFreq + n.phase) * wobbleAmp;
      const wy = Math.cos(this.simTime * (wobbleFreq * 1.13) + n.phase) * wobbleAmp;
      n.sprite.setPosition(n.x + wx, n.y + wy);
      n.label.setPosition(n.x + wx, n.y + wy);
    }

    const shellSpeeds = [1.45, 0.92, 0.64];
    for (const e of this.electrons) {
      e.angle += shellSpeeds[e.shell] * dt;
      const r = this.shellRadii[e.shell];
      const jitter = this.analysis.isIon ? Math.sin(this.simTime * 18 + e.id) * 1.6 : 0;
      e.x = this.arenaX + Math.cos(e.angle) * (r + jitter);
      e.y = this.arenaY + Math.sin(e.angle) * (r + jitter);
      e.sprite.setPosition(e.x, e.y);
      e.label.setPosition(e.x, e.y);
    }
  }

  private drawArenaAndFx(): void {
    const g = this.arenaGfx;
    g.clear();

    // Subtle dark energy backdrop disc
    g.fillStyle(0x030a15, 0.62);
    g.fillCircle(this.arenaX, this.arenaY, this.containmentR + 8);

    // Central Nucleus containment zone
    const nucColor = this.analysis.isRadioactive ? 0xf43f5e : this.analysis.isExactMatch ? 0x34d399 : 0xfbbf24;
    const nucPulse = 0.25 + 0.15 * Math.sin(this.simTime * (this.analysis.isRadioactive ? 16 : 3));
    g.fillStyle(nucColor, this.analysis.isRadioactive ? 0.22 : 0.10);
    g.fillCircle(this.arenaX, this.arenaY, this.nucleusR);
    g.lineStyle(2, nucColor, 0.55 + nucPulse);
    g.strokeCircle(this.arenaX, this.arenaY, this.nucleusR);

    // Highlight nucleus drop zone when dragging proton or neutron
    if (this.dragState && (this.dragState.type === 'proton' || this.dragState.type === 'neutron')) {
      g.lineStyle(3.5, 0xfef08a, 0.9);
      g.strokeCircle(this.arenaX, this.arenaY, this.nucleusR + 5);
    }

    // Quantized Electron Shells (K, L, M)
    const showMShell = this.activeTarget.e > 10 || this.electrons.some((e) => e.shell === 2);
    const shellCounts = this.getShellCounts();
    let highlightShell = -1;
    if (this.dragState?.type === 'electron') {
      const dist = Phaser.Math.Distance.Between(this.dragState.currentX, this.dragState.currentY, this.arenaX, this.arenaY);
      let best = Infinity;
      for (let s = 0; s < 3; s++) {
        if (shellCounts[s] < SHELL_CAPACITIES[s]) {
          const d = Math.abs(dist - this.shellRadii[s]);
          if (d < best) {
            best = d;
            highlightShell = s;
          }
        }
      }
    }

    for (let s = 0; s < 3; s++) {
      const visible = s < 2 || showMShell || highlightShell === 2;
      this.shellLabels[s].setVisible(visible);
      if (!visible) continue;

      const isHl = s === highlightShell;
      const isFull = shellCounts[s] >= SHELL_CAPACITIES[s];
      const ringCol = isHl ? 0xe0f7ff : isFull ? 0x34d399 : 0x22d3ee;
      const alpha = isHl ? 0.95 : isFull ? 0.65 : 0.42;
      g.lineStyle(isHl ? 3 : 2, ringCol, alpha);
      g.strokeCircle(this.arenaX, this.arenaY, this.shellRadii[s]);
    }

    // Outer Containment Ring Track + Live Radial Stability Arc
    g.lineStyle(8, 0x0d2137, 0.85);
    g.strokeCircle(this.arenaX, this.arenaY, this.containmentR);

    const stabFrac = Math.max(0, Math.min(1, this.stability / 100));
    const stabCol = this.stabilizing
      ? 0xfef08a
      : stabFrac > 0.5
        ? 0x22d3ee
        : stabFrac > 0.25
          ? 0xfbbf24
          : 0xf43f5e;
    g.lineStyle(7, stabCol, 0.95);
    g.beginPath();
    g.arc(
      this.arenaX,
      this.arenaY,
      this.containmentR,
      -Math.PI / 2,
      -Math.PI / 2 + Math.PI * 2 * stabFrac,
      false
    );
    g.strokePath();

    // Subtle rotating telemetry ticks on outer ring
    for (let i = 0; i < 12; i++) {
      const a = this.simTime * 0.25 + (i / 12) * Math.PI * 2;
      const rIn = this.containmentR + 7;
      const rOut = this.containmentR + 13;
      g.lineStyle(1.5, stabCol, 0.45);
      g.lineBetween(
        this.arenaX + Math.cos(a) * rIn,
        this.arenaY + Math.sin(a) * rIn,
        this.arenaX + Math.cos(a) * rOut,
        this.arenaY + Math.sin(a) * rOut
      );
    }

    // FX Layer: Stability bar on right panel, Purge Shockwave, Ion arcs, & Magnetic Tongs Tractor Beam
    const fx = this.fxGfx;
    fx.clear();

    // Right-panel horizontal stability bar
    const rightW = this.compact ? Math.min(206, Math.floor(this.viewW * 0.25)) : Math.min(266, Math.floor(this.viewW * 0.23));
    const rightX = this.viewW - (this.compact ? 12 : 20) - rightW;
    const liveY = (this.compact ? 12 : 20) + (this.compact ? 38 : 48);
    const liveH = this.compact ? 174 : 230;
    const barX = rightX + 12;
    const barY = liveY + liveH - 12;
    const barW = rightW - 24;
    fx.fillStyle(0x0f253f, 1);
    fx.fillRoundedRect(barX, barY, barW, 7, 3);
    fx.fillStyle(stabCol, 1);
    fx.fillRoundedRect(barX, barY, Math.max(2, barW * stabFrac), 7, 3);

    // Purge shockwave ring
    if (this.purgeWaveRadius >= 0) {
      const alpha = Math.max(0, 1 - this.purgeWaveRadius / (this.containmentR * 1.25));
      fx.lineStyle(5, 0xf472b6, alpha);
      fx.strokeCircle(this.arenaX, this.arenaY, this.purgeWaveRadius);
      fx.lineStyle(2, 0x38e8ff, alpha * 0.8);
      fx.strokeCircle(this.arenaX, this.arenaY, Math.max(4, this.purgeWaveRadius - 10));
    }

    // Magnetic Tongs & Tractor Beam
    if (this.pointerActive) {
      this.tongsSprite.setVisible(true);
      const offsetX = this.dragState ? -12 : -4;
      const offsetY = this.dragState ? 14 : 4;
      this.tongsSprite.setPosition(this.pointerPos.x + offsetX, this.pointerPos.y + offsetY);

      if (this.dragState) {
        fx.lineStyle(3, 0x38e8ff, 0.85);
        fx.lineBetween(this.tongsSprite.x, this.tongsSprite.y, this.dragState.currentX, this.dragState.currentY);
        fx.lineStyle(1.5, 0xe0f7ff, 0.95);
        fx.strokeCircle(this.dragState.currentX, this.dragState.currentY, this.particleDisplaySize * 0.72);
      }
    }
  }

  private pollGamepad(): void {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads[0];
    if (!pad) return;

    const pressed = pad.buttons.map((b) => Boolean(b?.pressed));
    const justPressed = (idx: number) => pressed[idx] && !this.prevGamepadButtons[idx];

    if (justPressed(0)) this.quickAddParticle('proton');   // A / Cross
    if (justPressed(2)) this.quickAddParticle('neutron');  // X / Square
    if (justPressed(1)) this.quickAddParticle('electron'); // B / Circle
    if (justPressed(3)) this.purgeAllParticles(true);      // Y / Triangle

    this.prevGamepadButtons = pressed;
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }
}
