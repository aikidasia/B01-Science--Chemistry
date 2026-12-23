import { LabAudio } from './audio';
import { LEVELS } from './levels';
import {
  DEFAULT_SAVE,
  HardwareGamepadPoller,
  loadSaveData,
  persistSaveData,
  registerAutoSave,
} from './platform';
import { LabRenderer } from './renderer';
import { BondingSimulation } from './simulation';
import { ElementSymbol, SaveData } from './types';

function bootstrap(): void {
  const canvasEl = document.getElementById('game-canvas') as HTMLCanvasElement | null;
  if (!canvasEl) return;
  const ctx = canvasEl.getContext('2d');
  if (!ctx) return;

  const audio = new LabAudio();
  const renderer = new LabRenderer();
  const gamepadPoller = new HardwareGamepadPoller();
  let saveData: SaveData = { ...DEFAULT_SAVE, completedLevels: [] };

  const sim = new BondingSimulation(audio, {
    onLevelComplete: (lvlIdx) => {
      if (!saveData.completedLevels.includes(lvlIdx)) {
        saveData.completedLevels.push(lvlIdx);
      }
      saveData.unlockedLevel = Math.max(saveData.unlockedLevel, Math.min(LEVELS.length - 1, lvlIdx + 1));
      saveData.highScore = Math.max(saveData.highScore, sim.score);
      renderer.completedLevels = [...saveData.completedLevels];
      void persistSaveData(saveData);
    },
    onScoreChange: (newScore) => {
      if (newScore > saveData.highScore) {
        saveData.highScore = newScore;
      }
    },
  });

  // Hydrate persistent save asynchronously without blocking startup
  void loadSaveData().then((loaded) => {
    saveData = loaded;
    audio.setMuted(loaded.muted);
    renderer.muted = loaded.muted;
    renderer.completedLevels = [...loaded.completedLevels];
  });
  registerAutoSave(() => ({
    ...saveData,
    highScore: Math.max(saveData.highScore, sim.score),
    muted: audio.muted,
  }));

  // Responsive high-DPI sizing
  let cssWidth = window.innerWidth || 1280;
  let cssHeight = window.innerHeight || 720;

  const updatePointerMode = () => {
    renderer.isCoarsePointer =
      typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  };
  updatePointerMode();

  const resize = () => {
    cssWidth = Math.max(320, window.innerWidth);
    cssHeight = Math.max(240, window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvasEl.width = Math.round(cssWidth * dpr);
    canvasEl.height = Math.round(cssHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sim.setViewport(cssWidth, cssHeight);
    updatePointerMode();
  };
  resize();
  window.addEventListener('resize', resize);

  // Handle button clicks in canvas HUD/menus
  const handleButtonAction = (id: string): void => {
    audio.unlock();
    audio.playUiClick();

    if (id === 'start_play') {
      renderer.showLevelMenu = false;
      sim.startGame(0);
      return;
    }
    if (id === 'start_sandbox') {
      renderer.showLevelMenu = false;
      sim.startGame(LEVELS.length - 1);
      return;
    }
    if (id === 'mute') {
      renderer.muted = audio.toggleMute();
      saveData.muted = renderer.muted;
      void persistSaveData(saveData);
      return;
    }
    if (id === 'reset') {
      renderer.showLevelMenu = false;
      sim.loadLevel(sim.levelIndex, true);
      sim.screen = 'playing';
      return;
    }
    if (id === 'levels') {
      renderer.showLevelMenu = !renderer.showLevelMenu;
      return;
    }
    if (id === 'close_levels') {
      renderer.showLevelMenu = false;
      return;
    }
    if (id === 'next_level') {
      const nextIdx = sim.levelIndex < LEVELS.length - 1 ? sim.levelIndex + 1 : 0;
      sim.loadLevel(nextIdx, true);
      sim.screen = 'playing';
      return;
    }
    if (id === 'replay_level') {
      sim.loadLevel(sim.levelIndex, true);
      sim.screen = 'playing';
      return;
    }
    if (id === 'tool_tether') {
      sim.activeTool = 'tether';
      return;
    }
    if (id === 'tool_break') {
      sim.activeTool = sim.activeTool === 'break' ? 'tether' : 'break';
      return;
    }
    if (id === 'tool_dampener') {
      if (sim.activeTool === 'dampener') {
        // Second tap drops immediately at operator
        sim.placeDampener();
        sim.activeTool = 'tether';
      } else {
        sim.activeTool = 'dampener';
      }
      return;
    }
    if (id.startsWith('select_level_')) {
      const idx = parseInt(id.replace('select_level_', ''), 10);
      if (Number.isFinite(idx)) {
        renderer.showLevelMenu = false;
        sim.loadLevel(idx, true);
        sim.screen = 'playing';
      }
      return;
    }
    if (id.startsWith('spawn_')) {
      const el = id.replace('spawn_', '') as ElementSymbol;
      const ox = sim.operator.x + (Math.random() - 0.5) * 90;
      const oy = sim.operator.y + (Math.random() - 0.5) * 90;
      sim.spawnAtom(el, Math.max(90, Math.min(sim.level.worldWidth - 90, ox)), Math.max(120, Math.min(sim.level.worldHeight - 120, oy)));
      return;
    }
  };

  // Pointer & Touch input
  let isSteeringGlide = false;
  let pointerDownX = 0;
  let pointerDownY = 0;

  const getCanvasCoords = (e: PointerEvent | MouseEvent) => {
    const rect = canvasEl.getBoundingClientRect();
    return {
      sx: e.clientX - rect.left,
      sy: e.clientY - rect.top,
    };
  };

  canvasEl.addEventListener('contextmenu', (e) => e.preventDefault());

  canvasEl.addEventListener('pointerdown', (e) => {
    audio.unlock();
    if (e.pointerType === 'touch') {
      renderer.isCoarsePointer = true;
    }
    const { sx, sy } = getCanvasCoords(e);
    pointerDownX = sx;
    pointerDownY = sy;

    const hitBtn = renderer.hitTestButton(sx, sy);
    if (hitBtn) {
      handleButtonAction(hitBtn.id);
      return;
    }

    if (sim.screen === 'title') {
      // Allow tapping anywhere on title screen to start if outside Sandbox button
      sim.startGame(0);
      return;
    }
    if (renderer.showLevelMenu || sim.screen !== 'playing') {
      return;
    }

    const world = sim.screenToWorld(sx, sy);
    sim.pointerWorldX = world.x;
    sim.pointerWorldY = world.y;

    // Right-click breaks bond directly
    if (e.button === 2) {
      const bond = sim.findBondAt(world.x, world.y, 28);
      if (bond) {
        sim.removeBondById(bond.id);
      }
      return;
    }

    // Dampener placement mode
    if (sim.activeTool === 'dampener') {
      sim.placeDampener(world.x, world.y);
      sim.activeTool = 'tether';
      return;
    }

    // Break mode: click/tap a bond to remove one bond order
    if (sim.activeTool === 'break') {
      const bond = sim.findBondAt(world.x, world.y, 30);
      if (bond) {
        sim.removeBondById(bond.id);
      }
      return;
    }

    // Tether mode: start dragging from an atom, or glide operator toward empty space
    const atom = sim.findAtomAt(world.x, world.y, 18);
    if (atom) {
      sim.dragAtomId = atom.id;
      try {
        canvasEl.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    } else {
      isSteeringGlide = true;
      sim.operator.targetX = world.x;
      sim.operator.targetY = world.y;
    }
  });

  canvasEl.addEventListener('pointermove', (e) => {
    const { sx, sy } = getCanvasCoords(e);
    const btn = renderer.hitTestButton(sx, sy);
    renderer.hoverButtonId = btn ? btn.id : null;
    canvasEl.style.cursor = btn ? 'pointer' : sim.activeTool === 'break' ? 'not-allowed' : 'crosshair';

    if (sim.screen !== 'playing' || renderer.showLevelMenu) return;

    const world = sim.screenToWorld(sx, sy);
    sim.pointerWorldX = world.x;
    sim.pointerWorldY = world.y;

    const hoveredAtom = sim.findAtomAt(world.x, world.y, 18);
    sim.hoverAtomId = hoveredAtom ? hoveredAtom.id : null;
    const hoveredBond = hoveredAtom ? null : sim.findBondAt(world.x, world.y, 24);
    sim.hoverBondId = hoveredBond ? hoveredBond.id : null;

    if (isSteeringGlide) {
      sim.operator.targetX = world.x;
      sim.operator.targetY = world.y;
    }
  });

  const endPointer = (e: PointerEvent) => {
    const { sx, sy } = getCanvasCoords(e);
    const world = sim.screenToWorld(sx, sy);
    if (sim.dragAtomId !== null) {
      const targetAtom = sim.findAtomAt(world.x, world.y, 22);
      if (targetAtom && targetAtom.id !== sim.dragAtomId) {
        sim.formBond(sim.dragAtomId, targetAtom.id);
      } else if (Math.hypot(sx - pointerDownX, sy - pointerDownY) < 12) {
        // Simple click on an atom glides operator near it
        sim.operator.targetX = world.x;
        sim.operator.targetY = world.y;
      }
      sim.dragAtomId = null;
    }
    isSteeringGlide = false;
  };

  canvasEl.addEventListener('pointerup', endPointer);
  canvasEl.addEventListener('pointercancel', endPointer);

  // Keyboard controls
  window.addEventListener('keydown', (e) => {
    audio.unlock();
    const code = e.code;

    if (sim.screen === 'title' && (code === 'Space' || code === 'Enter')) {
      e.preventDefault();
      sim.startGame(0);
      return;
    }
    if (sim.screen === 'level_complete' && (code === 'Space' || code === 'Enter')) {
      e.preventDefault();
      const nextIdx = sim.levelIndex < LEVELS.length - 1 ? sim.levelIndex + 1 : 0;
      sim.loadLevel(nextIdx, true);
      sim.screen = 'playing';
      return;
    }

    if (code === 'KeyW' || code === 'ArrowUp') {
      sim.keys.up = true;
      e.preventDefault();
    } else if (code === 'KeyS' || code === 'ArrowDown') {
      sim.keys.down = true;
      e.preventDefault();
    } else if (code === 'KeyA' || code === 'ArrowLeft') {
      sim.keys.left = true;
      e.preventDefault();
    } else if (code === 'KeyD' || code === 'ArrowRight') {
      sim.keys.right = true;
      e.preventDefault();
    } else if (code === 'Space' || code === 'KeyE') {
      e.preventDefault();
      if (sim.screen === 'playing') {
        sim.operatorFormNearestBond();
      }
    } else if (code === 'KeyQ' || code === 'Backspace') {
      e.preventDefault();
      if (sim.screen === 'playing') {
        sim.operatorBreakNearestBond();
      }
    } else if (code === 'KeyF' || code === 'ShiftLeft' || code === 'ShiftRight') {
      e.preventDefault();
      if (sim.screen === 'playing') {
        sim.placeDampener();
      }
    } else if (code === 'KeyR') {
      if (sim.screen === 'playing') {
        sim.loadLevel(sim.levelIndex, true);
      }
    } else if (code === 'Escape') {
      renderer.showLevelMenu = false;
      sim.activeTool = 'tether';
    }
  });

  window.addEventListener('keyup', (e) => {
    const code = e.code;
    if (code === 'KeyW' || code === 'ArrowUp') sim.keys.up = false;
    else if (code === 'KeyS' || code === 'ArrowDown') sim.keys.down = false;
    else if (code === 'KeyA' || code === 'ArrowLeft') sim.keys.left = false;
    else if (code === 'KeyD' || code === 'ArrowRight') sim.keys.right = false;
  });

  // Expose deterministic window.game handle for playtesting & inspection
  const syncStateHandle = () => ({
    screen: sim.screen,
    score: sim.score,
    lives: sim.lives,
    levelIndex: sim.levelIndex,
    levelTitle: sim.level.title,
    stabilizedCount: sim.targets.filter((t) => t.satisfied).length,
    totalTargets: sim.targets.length,
    bondCount: sim.bonds.length,
    dampenerCharges: sim.dampenerCharges,
    dampenersPlaced: sim.dampeners.length,
    player: {
      x: Math.round(sim.operator.x),
      y: Math.round(sim.operator.y),
    },
  });

  window.game = {
    get state() {
      return syncStateHandle();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      renderer.render(ctx, sim, cssWidth, cssHeight);
    },
    pause() {
      sim.paused = true;
    },
    resume() {
      sim.paused = false;
    },
    startLevel(index: number) {
      sim.loadLevel(index, true);
      sim.screen = 'playing';
      renderer.showLevelMenu = false;
      renderer.render(ctx, sim, cssWidth, cssHeight);
    },
    formBond(atomIdA: number, atomIdB: number) {
      return sim.formBond(atomIdA, atomIdB);
    },
    removeBond(atomIdA: number, atomIdB: number) {
      return sim.removeBond(atomIdA, atomIdB);
    },
    placeDampener(x?: number, y?: number) {
      return sim.placeDampener(x, y);
    },
  };

  // Main animation loop
  let lastTs = performance.now();
  const loop = (ts: number) => {
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;

    // Hardware gamepad support
    const gp = gamepadPoller.poll();
    sim.gamepadMoveX = gp.moveX;
    sim.gamepadMoveY = gp.moveY;
    if (sim.screen === 'playing') {
      if (gp.bondPressed) sim.operatorFormNearestBond();
      if (gp.breakPressed) sim.operatorBreakNearestBond();
      if (gp.dampenerPressed) sim.placeDampener();
    }

    sim.step(dt);
    renderer.render(ctx, sim, cssWidth, cssHeight);
    requestAnimationFrame(loop);
  };

  // Wait briefly for offline fonts so canvas text renders with ChakraPetch & SpaceMono cleanly
  const startLoop = () => {
    lastTs = performance.now();
    renderer.render(ctx, sim, cssWidth, cssHeight);
    requestAnimationFrame(loop);
  };

  if (document.fonts && document.fonts.ready) {
    Promise.race([
      document.fonts.ready,
      new Promise<void>((resolve) => setTimeout(resolve, 400)),
    ]).then(startLoop);
  } else {
    startLoop();
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
