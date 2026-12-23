import { SoundManager } from './audio';
import { SlotVisualInfo, TabletopCanvasFX } from './canvasFx';
import { computeNetTally, getScaledReaction } from './chemistry';
import {
  formatDeltaH,
  formatFormulaHTML,
  formatSideHTML,
  LEVELS,
} from './levels';
import { loadSaveData, persistSaveData } from './platform';
import {
  DragSelection,
  GameHandle,
  LevelDef,
  NetTally,
  PlacedCard,
  SabotageTarget,
  SaveData,
  ScreenState,
  UtilityKind,
} from './types';

export class EnthalpyGame {
  private fx: TabletopCanvasFX;
  private sound: SoundManager;
  private saveData: SaveData = { completedLevels: [], bestScores: {}, muted: false };

  private screen: ScreenState = 'title';
  private paused = false;
  private rafId = 0;
  private lastTime = 0;

  private levelIndex = 0;
  private score = 0;
  private multiplier = 3.0;
  private levelElapsedSec = 0;
  private movesCount = 0;

  private placed: PlacedCard[] = [];
  private neutralizersLeft = 0;
  private glyphsLeft = 0;

  private rivalCooldownSec = 0;
  private sabotageTarget: SabotageTarget | null = null;

  private lastCancelledMoles = 0;
  private lastTally: NetTally;

  private selected: DragSelection | null = null;
  private dragging: {
    selection: DragSelection;
    pointerId: number;
    startX: number;
    startY: number;
    moved: boolean;
    ghostEl: HTMLElement | null;
  } | null = null;

  private showHint = false;
  private showHelp = false;
  private showLevelModal = false;

  // DOM references
  private titleOverlay: HTMLElement;
  private hudRoot: HTMLElement;
  private levelBadgeEl: HTMLElement;
  private scoreValEl: HTMLElement;
  private multValEl: HTMLElement;
  private muteBtnEl: HTMLButtonElement;
  private targetEqEl: HTMLElement;
  private targetDeltaEl: HTMLElement;
  private targetStatusEl: HTMLElement;
  private targetCardEl: HTMLElement;
  private boardGridEl: HTMLElement;
  private netEqEl: HTMLElement;
  private netDeltaEl: HTMLElement;
  private cancelledListEl: HTMLElement;
  private trayCardsEl: HTMLElement;
  private hintBarEl: HTMLElement;
  private completeModalEl: HTMLElement;
  private helpModalEl: HTMLElement;
  private levelModalEl: HTMLElement;

  private boundResize: () => void;
  private boundKeyDown: (e: KeyboardEvent) => void;
  private boundPointerMove: (e: PointerEvent) => void;
  private boundPointerUp: (e: PointerEvent) => void;

  constructor() {
    const canvas = document.getElementById('board-canvas') as HTMLCanvasElement;
    this.fx = new TabletopCanvasFX(canvas);
    this.sound = new SoundManager(false);

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.hudRoot = document.getElementById('game-ui')!;
    this.levelBadgeEl = document.getElementById('hud-level-name')!;
    this.scoreValEl = document.getElementById('hud-score')!;
    this.multValEl = document.getElementById('hud-mult')!;
    this.muteBtnEl = document.getElementById('btn-mute') as HTMLButtonElement;
    this.targetEqEl = document.getElementById('target-eq')!;
    this.targetDeltaEl = document.getElementById('target-delta')!;
    this.targetStatusEl = document.getElementById('target-status')!;
    this.targetCardEl = document.getElementById('target-banner')!;
    this.boardGridEl = document.getElementById('pathway-board')!;
    this.netEqEl = document.getElementById('net-eq')!;
    this.netDeltaEl = document.getElementById('net-delta')!;
    this.cancelledListEl = document.getElementById('cancelled-pills')!;
    this.trayCardsEl = document.getElementById('card-tray')!;
    this.hintBarEl = document.getElementById('hint-banner')!;
    this.completeModalEl = document.getElementById('complete-modal')!;
    this.helpModalEl = document.getElementById('help-modal')!;
    this.levelModalEl = document.getElementById('level-modal')!;

    this.lastTally = computeNetTally(LEVELS[0], []);

    this.boundResize = () => this.fx.resize();
    this.boundKeyDown = (e) => this.handleKeyDown(e);
    this.boundPointerMove = (e) => this.handlePointerMove(e);
    this.boundPointerUp = (e) => this.handlePointerUp(e);

    this.bindStaticEvents();
    this.loadLevel(0, false);
    this.renderAll();

    // Hydrate saved progress asynchronously without blocking boot
    loadSaveData().then((saved) => {
      this.saveData = saved;
      this.sound.setMuted(saved.muted);
      this.updateMuteButton();
      this.renderLevelModal();
    });

    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  private get level(): LevelDef {
    return LEVELS[this.levelIndex];
  }

  private bindStaticEvents(): void {
    window.addEventListener('resize', this.boundResize);
    window.addEventListener('keydown', this.boundKeyDown);
    window.addEventListener('pointermove', this.boundPointerMove);
    window.addEventListener('pointerup', this.boundPointerUp);
    window.addEventListener('pointercancel', this.boundPointerUp);

    const unlockOnce = () => {
      this.sound.unlock();
    };
    window.addEventListener('pointerdown', unlockOnce, { once: true });
    window.addEventListener('keydown', unlockOnce, { once: true });

    document.getElementById('btn-start')?.addEventListener('click', () => {
      this.sound.unlock();
      this.sound.play('ui_tap');
      this.startGame(0);
    });

    document.getElementById('btn-title-levels')?.addEventListener('click', () => {
      this.sound.unlock();
      this.sound.play('ui_tap');
      this.openLevelModal();
    });

    document.getElementById('btn-title-guide')?.addEventListener('click', () => {
      this.sound.unlock();
      this.sound.play('ui_tap');
      this.toggleHelp(true);
    });

    document.getElementById('btn-levels')?.addEventListener('click', () => {
      this.sound.play('ui_tap');
      this.openLevelModal();
    });

    document.getElementById('btn-hint')?.addEventListener('click', () => {
      this.sound.play('ui_tap');
      this.showHint = !this.showHint;
      this.renderHintBar();
    });

    document.getElementById('btn-reset')?.addEventListener('click', () => {
      this.sound.play('ui_tap');
      this.loadLevel(this.levelIndex, true);
    });

    document.getElementById('btn-help')?.addEventListener('click', () => {
      this.sound.play('ui_tap');
      this.toggleHelp(true);
    });

    document.getElementById('btn-close-help')?.addEventListener('click', () => {
      this.sound.play('ui_tap');
      this.toggleHelp(false);
    });

    document.getElementById('btn-close-levels')?.addEventListener('click', () => {
      this.sound.play('ui_tap');
      this.closeLevelModal();
    });

    this.muteBtnEl.addEventListener('click', () => {
      this.sound.unlock();
      const muted = this.sound.toggleMute();
      this.saveData.muted = muted;
      persistSaveData(this.saveData);
      this.updateMuteButton();
      if (!muted) this.sound.play('ui_tap');
    });

    document.getElementById('btn-next-level')?.addEventListener('click', () => {
      this.sound.play('ui_tap');
      if (this.levelIndex + 1 < LEVELS.length) {
        this.loadLevel(this.levelIndex + 1, true);
        this.screen = 'playing';
      } else {
        this.loadLevel(0, true);
        this.screen = 'playing';
      }
      this.renderAll();
    });

    document.getElementById('btn-replay-level')?.addEventListener('click', () => {
      this.sound.play('ui_tap');
      this.loadLevel(this.levelIndex, true);
      this.screen = 'playing';
      this.renderAll();
    });
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      this.sound.unlock();
      this.startGame(this.levelIndex);
      return;
    }
    if (this.screen === 'level_complete' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      const next = this.levelIndex + 1 < LEVELS.length ? this.levelIndex + 1 : 0;
      this.loadLevel(next, true);
      this.screen = 'playing';
      this.renderAll();
      return;
    }
    if (e.key === 'Escape') {
      this.selected = null;
      this.toggleHelp(false);
      this.closeLevelModal();
      this.renderTray();
    } else if (e.key.toLowerCase() === 'r' && this.screen === 'playing') {
      this.loadLevel(this.levelIndex, true);
    } else if (e.key.toLowerCase() === 'h' && this.screen === 'playing') {
      this.showHint = !this.showHint;
      this.renderHintBar();
    } else if (e.key.toLowerCase() === 'm') {
      const muted = this.sound.toggleMute();
      this.saveData.muted = muted;
      persistSaveData(this.saveData);
      this.updateMuteButton();
    }
  }

  public startGame(levelIdx = 0): void {
    this.screen = 'playing';
    this.showHelp = false;
    this.showLevelModal = false;
    this.loadLevel(levelIdx, true);
    this.renderAll();
  }

  public loadLevel(idx: number, render = true): void {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, idx));
    const lvl = this.level;
    this.placed = [];
    this.neutralizersLeft = lvl.neutralizers;
    this.glyphsLeft = lvl.glyphs;
    this.multiplier = 3.0;
    this.levelElapsedSec = 0;
    this.movesCount = 0;
    this.lastCancelledMoles = 0;
    this.selected = null;
    this.showHint = false;
    this.sabotageTarget = null;
    this.rivalCooldownSec = lvl.rivalEnabled ? Math.max(7, lvl.rivalIntervalSec * 0.75) : 0;

    this.lastTally = computeNetTally(lvl, this.placed);
    if (render) {
      this.renderAll();
    }
  }

  public pause(): void {
    this.paused = true;
  }

  public resume(): void {
    this.paused = false;
    this.lastTime = performance.now();
  }

  public sim(seconds: number): void {
    const steps = Math.max(1, Math.round(seconds * 60));
    const dt = seconds / steps;
    for (let i = 0; i < steps; i++) {
      this.step(dt);
    }
  }

  private loop = (now: number): void => {
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(0.05, Math.max(0, rawDt));

    if (!this.paused) {
      this.step(dt);
    }
    this.rafId = requestAnimationFrame(this.loop);
  };

  private step(dt: number): void {
    if (this.screen === 'playing' && !this.showHelp && !this.showLevelModal) {
      this.levelElapsedSec += dt;
      this.updateVolatiles(dt);
      this.updateRivalSabotage(dt);
    }

    const slotVisuals = this.collectSlotVisuals();
    this.fx.update(dt, slotVisuals);
    this.fx.render(slotVisuals);
  }

  private updateVolatiles(dt: number): void {
    let fumingCount = 0;
    let uiNeedsStabilityUpdate = false;

    for (const p of this.placed) {
      const def = this.level.cards.find((c) => c.id === p.cardId);
      if (!def?.volatile || p.neutralized) continue;

      const prev = p.stability;
      p.stability = Math.max(0, p.stability - dt * 4.2);
      if (Math.floor(prev) !== Math.floor(p.stability)) {
        uiNeedsStabilityUpdate = true;
      }
      if (p.stability < 68) {
        fumingCount++;
      }
    }

    if (fumingCount > 0) {
      const prevMult = Math.round(this.multiplier * 10);
      this.multiplier = Math.max(1.0, this.multiplier - dt * 0.08 * fumingCount);
      if (Math.round(this.multiplier * 10) !== prevMult) {
        this.renderHudNumbers();
      }
    }

    if (uiNeedsStabilityUpdate) {
      this.updateSlotStabilityBars();
    }
  }

  private updateRivalSabotage(dt: number): void {
    if (!this.level.rivalEnabled) return;

    // Active countdown on a targeted slot
    if (this.sabotageTarget) {
      const targetPlaced = this.placed.find(
        (p) => p.slotIndex === this.sabotageTarget!.slotIndex
      );
      if (!targetPlaced || targetPlaced.sabotaged) {
        this.sabotageTarget = null;
        this.rivalCooldownSec = this.level.rivalIntervalSec;
        this.renderBoard();
        return;
      }

      if (targetPlaced.shielded) {
        // Shield deflected it!
        const pos = this.getSlotCenter(targetPlaced.slotIndex);
        this.sound.play('glyph');
        this.fx.spawnBurst(pos.x, pos.y, '#C59339', 18);
        this.fx.spawnPopup(pos.x, pos.y - 24, 'SABOTAGE DEFLECTED!', '#9A6B1E', '#FFF8E7', '+150 pts');
        this.score += 150;
        this.sabotageTarget = null;
        this.rivalCooldownSec = this.level.rivalIntervalSec;
        this.renderHudNumbers();
        this.renderBoard();
        return;
      }

      const prevSec = Math.ceil(this.sabotageTarget.remainingSec);
      this.sabotageTarget.remainingSec -= dt;
      const nextSec = Math.ceil(this.sabotageTarget.remainingSec);

      if (this.sabotageTarget.remainingSec <= 0) {
        // Sabotage strikes!
        targetPlaced.sabotaged = true;
        // Scramble flip/multiplier to force attention
        targetPlaced.flipped = !targetPlaced.flipped;
        this.multiplier = Math.max(1.0, this.multiplier - 0.3);
        const pos = this.getSlotCenter(targetPlaced.slotIndex);
        this.sound.play('sabotage_hit');
        this.fx.spawnBurst(pos.x, pos.y, '#B83B2E', 16);
        this.fx.spawnPopup(pos.x, pos.y - 24, 'RIVAL SABOTAGE!', '#9E2A20', '#FCECE9', 'Tap seal to break');
        this.sabotageTarget = null;
        this.rivalCooldownSec = this.level.rivalIntervalSec + 2;
        this.recalculateTally(false);
        this.renderAll();
      } else if (prevSec !== nextSec) {
        this.updateSabotageCountdownBadges();
      }
      return;
    }

    // Cooldown until next rival attempt
    const candidates = this.placed.filter((p) => !p.sabotaged && !p.shielded);
    if (candidates.length === 0) return;

    this.rivalCooldownSec -= dt;
    if (this.rivalCooldownSec <= 0) {
      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      this.sabotageTarget = {
        slotIndex: chosen.slotIndex,
        remainingSec: 7.0,
        totalSec: 7.0,
      };
      this.sound.play('sabotage_warn');
      const pos = this.getSlotCenter(chosen.slotIndex);
      this.fx.spawnPopup(pos.x, pos.y - 30, 'RIVAL TARGETING!', '#9E2A20', '#FCECE9', 'Drop Protective Glyph');
      this.renderBoard();
    }
  }

  private getSlotCenter(slotIndex: number): { x: number; y: number } {
    const el = this.boardGridEl.querySelector(
      `[data-slot-index="${slotIndex}"]`
    ) as HTMLElement | null;
    if (!el) return { x: window.innerWidth * 0.5, y: window.innerHeight * 0.45 };
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 };
  }

  private collectSlotVisuals(): SlotVisualInfo[] {
    const els = this.boardGridEl.querySelectorAll<HTMLElement>('[data-slot-index]');
    const list: SlotVisualInfo[] = [];
    els.forEach((el) => {
      const idx = Number(el.dataset.slotIndex);
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      const p = this.placed.find((item) => item.slotIndex === idx);
      const def = p ? this.level.cards.find((c) => c.id === p.cardId) : undefined;
      let fumeIntensity = 0;
      if (p && def?.volatile && !p.neutralized && p.stability < 70) {
        fumeIntensity = Math.min(1, (70 - p.stability) / 55);
      }
      const sabotageWarning =
        this.sabotageTarget && this.sabotageTarget.slotIndex === idx
          ? 1 - this.sabotageTarget.remainingSec / this.sabotageTarget.totalSec
          : 0;
      list.push({
        slotIndex: idx,
        x: r.left + r.width * 0.5,
        y: r.top + r.height * 0.5,
        w: r.width,
        h: r.height,
        occupied: Boolean(p),
        fumeIntensity,
        shielded: Boolean(p?.shielded),
        sabotageWarning,
        sabotaged: Boolean(p?.sabotaged),
      });
    });
    return list;
  }

  // --- Card Actions ---

  private placeReactionCard(cardId: string, slotIndex: number): void {
    if (this.screen !== 'playing') return;
    if (this.placed.some((p) => p.cardId === cardId)) return;
    if (this.placed.some((p) => p.slotIndex === slotIndex)) return;

    this.placed.push({
      slotIndex,
      cardId,
      flipped: false,
      multiplier: 1,
      stability: 100,
      neutralized: false,
      shielded: false,
      sabotaged: false,
    });
    this.movesCount++;
    this.selected = null;
    this.sound.play('card_place');
    navigator.vibrate?.(12);

    const pos = this.getSlotCenter(slotIndex);
    this.fx.spawnBurst(pos.x, pos.y, '#B8863B', 10);

    this.recalculateTally(true, pos.x, pos.y);
    this.renderAll();
  }

  private removePlacedCard(slotIndex: number): void {
    if (this.screen !== 'playing') return;
    const idx = this.placed.findIndex((p) => p.slotIndex === slotIndex);
    if (idx === -1) return;
    if (this.placed[idx].sabotaged) return;

    this.placed.splice(idx, 1);
    if (this.sabotageTarget?.slotIndex === slotIndex) {
      this.sabotageTarget = null;
    }
    this.sound.play('card_pickup');
    this.recalculateTally(false);
    this.renderAll();
  }

  private toggleFlip(slotIndex: number): void {
    if (this.screen !== 'playing') return;
    const p = this.placed.find((item) => item.slotIndex === slotIndex);
    if (!p || p.sabotaged) return;

    p.flipped = !p.flipped;
    this.movesCount++;
    this.sound.play('flip');
    navigator.vibrate?.(10);

    const pos = this.getSlotCenter(slotIndex);
    const def = this.level.cards.find((c) => c.id === p.cardId);
    if (def) {
      const scaled = getScaledReaction(def, p);
      this.fx.spawnPopup(
        pos.x,
        pos.y - 24,
        `ΔH = ${formatDeltaH(scaled.deltaH)}`,
        '#2A6B6E',
        '#FAF4E4',
        p.flipped ? 'Reversed ⇄' : 'Forward →'
      );
    }

    this.recalculateTally(true, pos.x, pos.y);
    this.renderAll();
  }

  private cycleMultiplier(slotIndex: number): void {
    if (this.screen !== 'playing') return;
    const p = this.placed.find((item) => item.slotIndex === slotIndex);
    if (!p || p.sabotaged) return;

    p.multiplier = p.multiplier === 1 ? 2 : p.multiplier === 2 ? 3 : 1;
    this.movesCount++;
    this.sound.play('multiply');
    navigator.vibrate?.(10);

    const pos = this.getSlotCenter(slotIndex);
    const def = this.level.cards.find((c) => c.id === p.cardId);
    if (def) {
      const scaled = getScaledReaction(def, p);
      this.fx.spawnPopup(
        pos.x,
        pos.y - 24,
        `×${p.multiplier} • ${formatDeltaH(scaled.deltaH)}`,
        '#8E5B1E',
        '#FAF4E4'
      );
    }

    this.recalculateTally(true, pos.x, pos.y);
    this.renderAll();
  }

  private applyUtility(utility: UtilityKind, slotIndex: number): void {
    if (this.screen !== 'playing') return;
    const p = this.placed.find((item) => item.slotIndex === slotIndex);
    if (!p) return;

    const pos = this.getSlotCenter(slotIndex);

    if (utility === 'neutralizer') {
      const def = this.level.cards.find((c) => c.id === p.cardId);
      if (this.neutralizersLeft <= 0 || !def?.volatile || p.neutralized) return;

      this.neutralizersLeft--;
      p.neutralized = true;
      p.stability = 100;
      this.multiplier = Math.min(3.0, this.multiplier + 0.5);
      this.score += 120;
      this.selected = null;

      this.sound.play('neutralize');
      navigator.vibrate?.(15);
      this.fx.spawnBurst(pos.x, pos.y, '#2A9D8F', 18);
      this.fx.spawnPopup(pos.x, pos.y - 26, 'FUMES ABSORBED!', '#1F7A6E', '#EAF8F5', '+0.5× Multiplier');
      this.renderAll();
      return;
    }

    if (utility === 'glyph') {
      if (this.glyphsLeft <= 0) return;
      if (p.shielded && !p.sabotaged) return;

      this.glyphsLeft--;
      p.shielded = true;
      if (p.sabotaged) {
        p.sabotaged = false;
      }
      if (this.sabotageTarget?.slotIndex === slotIndex) {
        this.sabotageTarget = null;
        this.rivalCooldownSec = this.level.rivalIntervalSec;
        this.score += 150;
      } else {
        this.score += 80;
      }
      this.selected = null;

      this.sound.play('glyph');
      navigator.vibrate?.(15);
      this.fx.spawnBurst(pos.x, pos.y, '#C59339', 18);
      this.fx.spawnPopup(pos.x, pos.y - 26, 'GLYPH WARDED!', '#8A5E14', '#FFF8E7', 'Protected from Rival');
      this.recalculateTally(true, pos.x, pos.y);
      this.renderAll();
    }
  }

  private breakSabotageSeal(slotIndex: number): void {
    const p = this.placed.find((item) => item.slotIndex === slotIndex);
    if (!p || !p.sabotaged) return;
    p.sabotaged = false;
    this.sound.play('card_place');
    const pos = this.getSlotCenter(slotIndex);
    this.fx.spawnBurst(pos.x, pos.y, '#B8863B', 12);
    this.fx.spawnPopup(pos.x, pos.y - 20, 'SEAL BROKEN', '#3A2E25', '#FAF4E4');
    this.recalculateTally(true, pos.x, pos.y);
    this.renderAll();
  }

  private recalculateTally(triggerJuice: boolean, fxX?: number, fxY?: number): void {
    const tally = computeNetTally(this.level, this.placed);
    const prevCancelled = this.lastCancelledMoles;
    this.lastTally = tally;
    this.lastCancelledMoles = tally.totalCancelledMoles;

    if (triggerJuice && tally.totalCancelledMoles > prevCancelled) {
      this.sound.play('cancel_pop', 0.85);
      const cx = fxX ?? window.innerWidth * 0.5;
      const cy = fxY ?? window.innerHeight * 0.5;
      this.fx.spawnBurst(cx, cy, '#2A6B6E', 16);
      const latest = tally.cancelled[tally.cancelled.length - 1];
      const cancelLabel = latest
        ? `CANCELLED ${latest.amount} ${latest.id.replace(/\(.\)/g, '')}!`
        : 'INTERMEDIATE CANCELLED!';
      this.fx.spawnPopup(
        cx,
        cy - 44,
        `Σ ΔH = ${formatDeltaH(tally.netDeltaH)}`,
        '#1D5B5E',
        '#EBF7F6',
        cancelLabel
      );
      this.score += (tally.totalCancelledMoles - prevCancelled) * 40;
    }

    if (tally.matchesTarget && this.screen === 'playing') {
      this.completeLevel();
    }
  }

  private completeLevel(): void {
    this.screen = 'level_complete';
    this.sabotageTarget = null;

    const basePoints = 500 + this.levelIndex * 150;
    const multBonus = Math.round(basePoints * this.multiplier);
    const speedBonus = Math.max(0, Math.round(250 - this.levelElapsedSec * 3));
    const levelEarned = multBonus + speedBonus;
    this.score += levelEarned;

    if (!this.saveData.completedLevels.includes(this.level.id)) {
      this.saveData.completedLevels.push(this.level.id);
    }
    const prevBest = this.saveData.bestScores[this.level.id] ?? 0;
    if (levelEarned > prevBest) {
      this.saveData.bestScores[this.level.id] = levelEarned;
    }
    persistSaveData(this.saveData);

    this.sound.play('unlock', 0.9, 0);
    navigator.vibrate?.([20, 40, 30]);

    const cx = window.innerWidth * 0.5;
    const cy = window.innerHeight * 0.34;
    this.fx.spawnBurst(cx - 100, cy, '#C59339', 18, 'confetti');
    this.fx.spawnBurst(cx + 100, cy, '#2A6B6E', 18, 'confetti');
    this.fx.spawnPopup(
      cx,
      cy - 10,
      `ROUTE UNLOCKED: ${formatDeltaH(this.level.targetDeltaH)}`,
      '#1F5E5B',
      '#FFFBF0'
    );

    this.renderCompleteModal(levelEarned, speedBonus);
    this.renderAll();
  }

  // --- Drag & Drop Pointer Handling ---

  private startCardPointerDown(e: PointerEvent, selection: DragSelection, labelHtml: string): void {
    if (this.screen !== 'playing') return;
    this.sound.unlock();
    e.preventDefault();

    this.dragging = {
      selection,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
      ghostEl: null,
    };

    const ghost = document.createElement('div');
    ghost.className = 'drag-ghost';
    ghost.innerHTML = labelHtml;
    ghost.style.left = `${e.clientX}px`;
    ghost.style.top = `${e.clientY}px`;
    ghost.style.display = 'none';
    document.body.appendChild(ghost);
    this.dragging.ghostEl = ghost;
  }

  private handlePointerMove(e: PointerEvent): void {
    if (!this.dragging || e.pointerId !== this.dragging.pointerId) return;
    const dx = e.clientX - this.dragging.startX;
    const dy = e.clientY - this.dragging.startY;
    if (!this.dragging.moved && Math.hypot(dx, dy) > 8) {
      this.dragging.moved = true;
      this.selected = this.dragging.selection;
      this.sound.play('card_pickup', 0.55);
      if (this.dragging.ghostEl) {
        this.dragging.ghostEl.style.display = 'flex';
      }
      this.highlightDropTargets(true);
    }

    if (this.dragging.moved && this.dragging.ghostEl) {
      this.dragging.ghostEl.style.left = `${e.clientX}px`;
      this.dragging.ghostEl.style.top = `${e.clientY}px`;
    }
  }

  private handlePointerUp(e: PointerEvent): void {
    if (!this.dragging || e.pointerId !== this.dragging.pointerId) return;
    const drag = this.dragging;
    this.dragging = null;

    if (drag.ghostEl) {
      drag.ghostEl.remove();
    }
    this.highlightDropTargets(false);

    if (!drag.moved) {
      // Treat as a tap/click selection!
      const isSame =
        this.selected &&
        this.selected.kind === drag.selection.kind &&
        ((this.selected.kind === 'reaction' &&
          drag.selection.kind === 'reaction' &&
          this.selected.cardId === drag.selection.cardId) ||
          (this.selected.kind === 'utility' &&
            drag.selection.kind === 'utility' &&
            this.selected.utility === drag.selection.utility));
      this.selected = isSame ? null : drag.selection;
      this.sound.play('ui_tap', 0.6);
      this.renderBoard();
      this.renderTray();
      return;
    }

    // Check drop target under pointer
    const targetEl = document.elementFromPoint(e.clientX, e.clientY);
    const slotEl = targetEl?.closest<HTMLElement>('[data-slot-index]');
    if (slotEl) {
      const slotIndex = Number(slotEl.dataset.slotIndex);
      if (drag.selection.kind === 'reaction') {
        this.placeReactionCard(drag.selection.cardId, slotIndex);
      } else {
        this.applyUtility(drag.selection.utility, slotIndex);
      }
    } else {
      this.selected = null;
      this.renderBoard();
      this.renderTray();
    }
  }

  private highlightDropTargets(active: boolean): void {
    const slots = this.boardGridEl.querySelectorAll<HTMLElement>('[data-slot-index]');
    slots.forEach((el) => {
      const idx = Number(el.dataset.slotIndex);
      const p = this.placed.find((item) => item.slotIndex === idx);
      let valid = false;
      if (active && this.selected) {
        if (this.selected.kind === 'reaction') {
          valid = !p;
        } else if (this.selected.utility === 'neutralizer') {
          const def = p ? this.level.cards.find((c) => c.id === p.cardId) : undefined;
          valid = Boolean(p && def?.volatile && !p.neutralized);
        } else if (this.selected.utility === 'glyph') {
          valid = Boolean(p && (!p.shielded || p.sabotaged));
        }
      }
      el.classList.toggle('drop-ready', valid);
    });
  }

  // --- Rendering ---

  private renderAll(): void {
    this.titleOverlay.classList.toggle('hidden', this.screen !== 'title');
    this.hudRoot.classList.toggle('hidden', this.screen === 'title');
    this.completeModalEl.classList.toggle('hidden', this.screen !== 'level_complete');

    this.renderHudNumbers();
    this.renderTargetBanner();
    this.renderBoard();
    this.renderNetTally();
    this.renderTray();
    this.renderHintBar();
    this.updateMuteButton();
  }

  private renderHudNumbers(): void {
    this.levelBadgeEl.textContent = `${this.level.id}. ${this.level.name}`;
    this.scoreValEl.textContent = `${this.score}`;
    this.multValEl.textContent = `×${this.multiplier.toFixed(1)}`;
    this.multValEl.classList.toggle('mult-low', this.multiplier < 2.0);
  }

  private updateMuteButton(): void {
    const muted = this.sound.isMuted();
    this.muteBtnEl.textContent = muted ? '🔇 Muted' : '🔊 Audio';
    this.muteBtnEl.setAttribute('aria-pressed', String(muted));
  }

  private renderTargetBanner(): void {
    const lvl = this.level;
    const unlocked = this.lastTally.matchesTarget;
    this.targetEqEl.innerHTML = `${formatSideHTML(lvl.targetReactants)} <span class="rxn-arrow">⟶</span> ${formatSideHTML(lvl.targetProducts)}`;
    this.targetDeltaEl.textContent = unlocked
      ? `ΔH = ${formatDeltaH(lvl.targetDeltaH)}`
      : 'ΔH = ? kJ';
    this.targetStatusEl.textContent = unlocked
      ? 'ROUTE UNLOCKED'
      : 'FORBIDDEN DIRECT ROUTE';
    this.targetCardEl.classList.toggle('unlocked', unlocked);
  }

  private renderBoard(): void {
    const lvl = this.level;
    this.boardGridEl.style.setProperty('--slot-count', String(lvl.slotCount));
    this.boardGridEl.innerHTML = '';

    for (let i = 0; i < lvl.slotCount; i++) {
      const p = this.placed.find((item) => item.slotIndex === i);
      const slotEl = document.createElement('div');
      slotEl.className = 'pathway-slot';
      slotEl.dataset.slotIndex = String(i);

      // Highlight if selected item can be applied here
      if (this.selected) {
        if (this.selected.kind === 'reaction' && !p) {
          slotEl.classList.add('drop-ready');
        } else if (this.selected.kind === 'utility' && p) {
          const def = lvl.cards.find((c) => c.id === p.cardId);
          if (
            (this.selected.utility === 'neutralizer' && def?.volatile && !p.neutralized) ||
            (this.selected.utility === 'glyph' && (!p.shielded || p.sabotaged))
          ) {
            slotEl.classList.add('drop-ready');
          }
        }
      }

      if (!p) {
        slotEl.classList.add('empty-slot');
        slotEl.innerHTML = `
          <div class="slot-step-tag">STEP ${i + 1}</div>
          <div class="slot-empty-prompt">${
            this.selected?.kind === 'reaction'
              ? 'Tap to Place Detour'
              : 'Drop Detour Card'
          }</div>
        `;
        slotEl.addEventListener('click', () => {
          if (this.selected?.kind === 'reaction') {
            this.placeReactionCard(this.selected.cardId, i);
          }
        });
      } else {
        const def = lvl.cards.find((c) => c.id === p.cardId)!;
        const scaled = getScaledReaction(def, p);
        const isWarn = this.sabotageTarget?.slotIndex === i;

        slotEl.classList.add('filled-slot');
        if (p.flipped) slotEl.classList.add('card-flipped');
        if (p.shielded) slotEl.classList.add('card-shielded');
        if (p.sabotaged) slotEl.classList.add('card-sabotaged');
        if (def.volatile && !p.neutralized) slotEl.classList.add('card-volatile');

        const statusBadges: string[] = [];
        if (def.volatile) {
          if (p.neutralized) {
            statusBadges.push('<span class="badge badge-neutralized">✓ Stabilized</span>');
          } else {
            statusBadges.push('<span class="badge badge-volatile">☁ Volatile</span>');
          }
        }
        if (p.shielded) {
          statusBadges.push(
            '<span class="badge badge-shield"><img src="assets/sprites/protective_glyph.png" alt="" class="mini-icon"/> Ward</span>'
          );
        }
        if (isWarn && this.sabotageTarget) {
          statusBadges.push(
            `<span class="badge badge-warn" data-sabotage-badge="${i}">⚠ Rival ${Math.ceil(this.sabotageTarget.remainingSec)}s</span>`
          );
        }

        const volatileBar =
          def.volatile && !p.neutralized
            ? `<div class="stability-track" title="Volatile stability">
                 <div class="stability-fill" data-stability-slot="${i}" style="width:${Math.round(p.stability)}%"></div>
               </div>`
            : '';

        const sabotageOverlay = p.sabotaged
          ? `<button type="button" class="sabotage-overlay" data-break-slot="${i}">
               <img src="assets/sprites/rival_sabotage.png" alt="Sabotaged" class="sabotage-seal-img"/>
               <span>RIVAL SEAL — TAP TO BREAK</span>
             </button>`
          : '';

        slotEl.innerHTML = `
          <div class="placed-header">
            <span class="card-code">${def.code}</span>
            <div class="badge-row">${statusBadges.join('')}</div>
            <button type="button" class="btn-remove" data-remove-slot="${i}" title="Return to tray" aria-label="Remove card">×</button>
          </div>
          <div class="placed-eq">
            ${formatSideHTML(scaled.reactants)}
            <span class="rxn-arrow">→</span>
            ${formatSideHTML(scaled.products)}
          </div>
          <div class="placed-delta ${scaled.deltaH < 0 ? 'exo' : 'endo'}">
            ΔH = ${formatDeltaH(scaled.deltaH)}
          </div>
          ${volatileBar}
          <div class="card-controls">
            <button type="button" class="ctrl-btn ${p.flipped ? 'active' : ''}" data-flip-slot="${i}">⇄ Flip</button>
            <button type="button" class="ctrl-btn ${p.multiplier > 1 ? 'active' : ''}" data-mult-slot="${i}">×${p.multiplier}</button>
          </div>
          ${sabotageOverlay}
        `;

        // Allow tapping a placed slot when holding a utility card
        slotEl.addEventListener('click', (e) => {
          const target = e.target as HTMLElement;
          if (target.closest('button')) return;
          if (this.selected?.kind === 'utility') {
            this.applyUtility(this.selected.utility, i);
          }
        });

        slotEl
          .querySelector<HTMLButtonElement>(`[data-remove-slot="${i}"]`)
          ?.addEventListener('click', (e) => {
            e.stopPropagation();
            this.removePlacedCard(i);
          });
        slotEl
          .querySelector<HTMLButtonElement>(`[data-flip-slot="${i}"]`)
          ?.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleFlip(i);
          });
        slotEl
          .querySelector<HTMLButtonElement>(`[data-mult-slot="${i}"]`)
          ?.addEventListener('click', (e) => {
            e.stopPropagation();
            this.cycleMultiplier(i);
          });
        slotEl
          .querySelector<HTMLButtonElement>(`[data-break-slot="${i}"]`)
          ?.addEventListener('click', (e) => {
            e.stopPropagation();
            this.breakSabotageSeal(i);
          });
      }

      this.boardGridEl.appendChild(slotEl);
    }
  }

  private updateSlotStabilityBars(): void {
    for (const p of this.placed) {
      const bar = this.boardGridEl.querySelector<HTMLElement>(
        `[data-stability-slot="${p.slotIndex}"]`
      );
      if (bar) {
        bar.style.width = `${Math.round(p.stability)}%`;
        bar.classList.toggle('danger', p.stability < 45);
      }
    }
  }

  private updateSabotageCountdownBadges(): void {
    if (!this.sabotageTarget) return;
    const badge = this.boardGridEl.querySelector<HTMLElement>(
      `[data-sabotage-badge="${this.sabotageTarget.slotIndex}"]`
    );
    if (badge) {
      badge.textContent = `⚠ Rival ${Math.max(1, Math.ceil(this.sabotageTarget.remainingSec))}s`;
    }
  }

  private renderNetTally(): void {
    const t = this.lastTally;
    if (this.placed.length === 0) {
      this.netEqEl.innerHTML =
        '<span class="net-placeholder">Place detour reaction cards onto the pathway above to sum ΔH.</span>';
      this.netDeltaEl.textContent = 'Σ ΔH = 0 kJ';
      this.cancelledListEl.innerHTML = '';
      return;
    }

    this.netEqEl.innerHTML = `${formatSideHTML(t.reactants)} <span class="rxn-arrow">⟶</span> ${formatSideHTML(t.products)}`;
    this.netDeltaEl.textContent = `Σ ΔH = ${formatDeltaH(t.netDeltaH)}`;
    this.netDeltaEl.classList.toggle('matched', t.matchesTarget);

    if (t.cancelled.length > 0) {
      this.cancelledListEl.innerHTML =
        '<span class="cancel-heading">Cancelled:</span>' +
        t.cancelled
          .map(
            (c) =>
              `<span class="cancel-pill"><s>${c.amount > 1 ? c.amount : ''}${formatFormulaHTML(c.id)}</s></span>`
          )
          .join('');
    } else {
      this.cancelledListEl.innerHTML =
        '<span class="cancel-heading muted">No intermediates cancelled yet</span>';
    }
  }

  private renderTray(): void {
    const lvl = this.level;
    this.trayCardsEl.innerHTML = '';

    // 1. Reaction cards not yet placed
    for (const card of lvl.cards) {
      const isPlaced = this.placed.some((p) => p.cardId === card.id);
      const isSelected =
        this.selected?.kind === 'reaction' && this.selected.cardId === card.id;

      const cardEl = document.createElement('div');
      cardEl.className = 'tray-card';
      if (isPlaced) cardEl.classList.add('placed');
      if (isSelected) cardEl.classList.add('selected');
      if (card.volatile) cardEl.classList.add('volatile-card');

      const eqHtml = `${formatSideHTML(card.reactants)} <span class="rxn-arrow">→</span> ${formatSideHTML(card.products)}`;
      cardEl.innerHTML = `
        <div class="tray-card-top">
          <span class="card-code">${card.code}</span>
          ${card.volatile ? '<span class="badge badge-volatile">☁ Volatile</span>' : ''}
        </div>
        <div class="tray-card-eq">${eqHtml}</div>
        <div class="tray-card-foot">
          <span class="tray-delta ${card.deltaH < 0 ? 'exo' : 'endo'}">ΔH = ${formatDeltaH(card.deltaH)}</span>
          <span class="tray-status">${isPlaced ? 'On Board' : 'Drag / Tap'}</span>
        </div>
      `;

      if (!isPlaced) {
        cardEl.addEventListener('pointerdown', (e) => {
          this.startCardPointerDown(
            e,
            { kind: 'reaction', cardId: card.id },
            `<div class="ghost-code">${card.code}</div><div class="ghost-eq">${eqHtml}</div>`
          );
        });
      }

      this.trayCardsEl.appendChild(cardEl);
    }

    // 2. Utility cards (Neutralizer & Protective Glyph)
    if (lvl.neutralizers > 0) {
      const isSelected =
        this.selected?.kind === 'utility' && this.selected.utility === 'neutralizer';
      const utilEl = document.createElement('div');
      utilEl.className = `tray-card utility-card util-neutralizer ${
        this.neutralizersLeft <= 0 ? 'placed' : ''
      } ${isSelected ? 'selected' : ''}`;
      utilEl.innerHTML = `
        <img src="assets/sprites/neutralizer_vial.png" alt="Neutralizer" class="util-sprite"/>
        <div class="util-info">
          <div class="util-title">Neutralizer</div>
          <div class="util-desc">Absorb volatile fumes</div>
          <div class="util-count">×${this.neutralizersLeft} left</div>
        </div>
      `;
      if (this.neutralizersLeft > 0) {
        utilEl.addEventListener('pointerdown', (e) => {
          this.startCardPointerDown(
            e,
            { kind: 'utility', utility: 'neutralizer' },
            `<img src="assets/sprites/neutralizer_vial.png" class="ghost-icon"/><span>Neutralizer</span>`
          );
        });
      }
      this.trayCardsEl.appendChild(utilEl);
    }

    if (lvl.glyphs > 0) {
      const isSelected =
        this.selected?.kind === 'utility' && this.selected.utility === 'glyph';
      const utilEl = document.createElement('div');
      utilEl.className = `tray-card utility-card util-glyph ${
        this.glyphsLeft <= 0 ? 'placed' : ''
      } ${isSelected ? 'selected' : ''}`;
      utilEl.innerHTML = `
        <img src="assets/sprites/protective_glyph.png" alt="Protective Glyph" class="util-sprite"/>
        <div class="util-info">
          <div class="util-title">Protective Glyph</div>
          <div class="util-desc">Shield from Rival</div>
          <div class="util-count">×${this.glyphsLeft} left</div>
        </div>
      `;
      if (this.glyphsLeft > 0) {
        utilEl.addEventListener('pointerdown', (e) => {
          this.startCardPointerDown(
            e,
            { kind: 'utility', utility: 'glyph' },
            `<img src="assets/sprites/protective_glyph.png" class="ghost-icon"/><span>Protective Glyph</span>`
          );
        });
      }
      this.trayCardsEl.appendChild(utilEl);
    }
  }

  private renderHintBar(): void {
    this.hintBarEl.classList.toggle('hidden', !this.showHint);
    if (this.showHint) {
      this.hintBarEl.textContent = `Cartographer's Note: ${this.level.hint}`;
    }
  }

  private renderCompleteModal(levelEarned: number, speedBonus: number): void {
    const isFinal = this.levelIndex + 1 >= LEVELS.length;
    document.getElementById('complete-title')!.textContent = isFinal
      ? 'Master Cartographer!'
      : `Route ${this.level.id} Mapped!`;
    document.getElementById('complete-route-name')!.textContent = this.level.name;
    document.getElementById('complete-eq')!.innerHTML = `${formatSideHTML(
      this.level.targetReactants
    )} <span class="rxn-arrow">⟶</span> ${formatSideHTML(
      this.level.targetProducts
    )}  <strong class="unlocked-dh">ΔH = ${formatDeltaH(
      this.level.targetDeltaH
    )}</strong>`;
    document.getElementById('complete-stats')!.innerHTML = `
      <div><span>Multiplier</span><strong>×${this.multiplier.toFixed(1)}</strong></div>
      <div><span>Speed Bonus</span><strong>+${speedBonus}</strong></div>
      <div><span>Route Score</span><strong>+${levelEarned}</strong></div>
      <div><span>Total Score</span><strong>${this.score}</strong></div>
    `;
    const nextBtn = document.getElementById('btn-next-level')!;
    nextBtn.textContent = isFinal ? 'Survey Again' : 'Next Route →';
  }

  private toggleHelp(show: boolean): void {
    this.showHelp = show;
    this.helpModalEl.classList.toggle('hidden', !show);
  }

  private openLevelModal(): void {
    this.showLevelModal = true;
    this.renderLevelModal();
    this.levelModalEl.classList.remove('hidden');
  }

  private closeLevelModal(): void {
    this.showLevelModal = false;
    this.levelModalEl.classList.add('hidden');
  }

  private renderLevelModal(): void {
    const listEl = document.getElementById('level-list');
    if (!listEl) return;
    listEl.innerHTML = '';

    LEVELS.forEach((lvl, idx) => {
      const done = this.saveData.completedLevels.includes(lvl.id);
      const best = this.saveData.bestScores[lvl.id];
      const item = document.createElement('button');
      item.type = 'button';
      item.className = `level-item ${idx === this.levelIndex ? 'current' : ''} ${
        done ? 'completed' : ''
      }`;
      item.innerHTML = `
        <div class="level-item-left">
          <div class="level-item-title">${lvl.id}. ${lvl.name}</div>
          <div class="level-item-sub">${lvl.subtitle} • ${lvl.slotCount} Steps</div>
        </div>
        <div class="level-item-right">
          ${done ? `<span class="badge badge-neutralized">✓ ${best ?? 0} pts</span>` : '<span class="badge">Survey</span>'}
        </div>
      `;
      item.addEventListener('click', () => {
        this.sound.play('ui_tap');
        this.closeLevelModal();
        this.startGame(idx);
      });
      listEl.appendChild(item);
    });
  }

  public getHandle(): GameHandle {
    const self = this;
    return {
      get state() {
        const activeFumes = self.placed.filter((p) => {
          const def = self.level.cards.find((c) => c.id === p.cardId);
          return Boolean(def?.volatile && !p.neutralized && p.stability < 68);
        }).length;
        const sabotagedSlots = self.placed.filter((p) => p.sabotaged).length;
        return {
          screen: self.screen,
          score: self.score,
          lives: 3,
          levelIndex: self.levelIndex,
          levelName: self.level.name,
          multiplier: Number(self.multiplier.toFixed(2)),
          placedCount: self.placed.length,
          netDeltaH: self.lastTally.netDeltaH,
          targetDeltaH: self.level.targetDeltaH,
          matchesTarget: self.lastTally.matchesTarget,
          activeFumes,
          sabotagedSlots,
          player: { x: 0, y: 0 },
        };
      },
      sim: (seconds: number) => self.sim(seconds),
      pause: () => self.pause(),
      resume: () => self.resume(),
      startGame: (idx?: number) => self.startGame(idx ?? 0),
      loadLevel: (idx: number) => {
        self.loadLevel(idx, true);
      },
    };
  }
}
