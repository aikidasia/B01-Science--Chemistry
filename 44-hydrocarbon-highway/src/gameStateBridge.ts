import type { GameHandle } from './types';
import { analyzeMolecule } from './chemistry';

export const sharedGameState: GameHandle['state'] = {
  screen: 'title',
  score: 0,
  credits: 0,
  lives: 3,
  orderIndex: 0,
  orderTitle: 'Title Screen',
  clampLevel: 0,
  molecule: analyzeMolecule([], []),
  player: {
    tool: 'build',
    selectedIsotope: 'C12',
    carbonCount: 0,
    bondCount: 0,
  },
};

export function updateGlobalGameState(patch: Partial<GameHandle['state']>): void {
  Object.assign(sharedGameState, patch);
  if (window.game) {
    window.game.state = sharedGameState;
  }
}
