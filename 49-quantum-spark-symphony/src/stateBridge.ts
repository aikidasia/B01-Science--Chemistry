import { GameStateSnapshot } from './types';

let currentSnapshot: GameStateSnapshot = {
  screen: 'title',
  score: 0,
  lives: 5,
  combo: 0,
  multiplier: 1,
  act: 1,
  packedSalt: 'Li',
  shieldActive: false,
  shieldCooldown: 0,
  overloadActive: false,
  overloadCharge: 0,
  windActive: false,
  cuesResolved: 0,
  cuesTotal: 36,
  accuracy: 100,
  player: { x: 0, y: 0, pose: 'idle' },
};

let simCallback: ((seconds: number) => void) | null = null;
let pauseCallback: (() => void) | null = null;
let resumeCallback: (() => void) | null = null;

export function syncWindowGameState(next: Partial<GameStateSnapshot>): void {
  currentSnapshot = {
    ...currentSnapshot,
    ...next,
  };
  if (window.game) {
    window.game.state = currentSnapshot;
  }
}

export function registerSimHooks(hooks: {
  sim: (seconds: number) => void;
  pause: () => void;
  resume: () => void;
}): void {
  simCallback = hooks.sim;
  pauseCallback = hooks.pause;
  resumeCallback = hooks.resume;
}

export function installWindowGameHandle(): void {
  window.game = {
    state: currentSnapshot,
    sim(seconds: number) {
      if (simCallback) {
        simCallback(seconds);
      }
    },
    pause() {
      if (pauseCallback) {
        pauseCallback();
      }
    },
    resume() {
      if (resumeCallback) {
        resumeCallback();
      }
    },
  };
}
