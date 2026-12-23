import { DEFAULT_SAVE, persistSaveData } from './platform';
import { RuntimeGameState, SaveData } from './types';

export const appState: {
  save: SaveData;
  runtime: RuntimeGameState;
} = {
  save: { ...DEFAULT_SAVE, completedLevels: [] },
  runtime: {
    screen: 'title',
    score: 0,
    lives: 3,
    levelId: 1,
    completedLevels: [],
    phase: 'building',
    player: {
      x: 0,
      y: 0,
      currentValue: 36,
      currentUnit: 'g',
    },
  },
};

export function applyLoadedSave(save: SaveData): void {
  appState.save = save;
  appState.runtime.score = save.score;
  appState.runtime.levelId = save.currentLevelId;
  appState.runtime.completedLevels = [...save.completedLevels];
}

export function markLevelCompleted(levelId: number): number {
  const isFirstClear = !appState.save.completedLevels.includes(levelId);
  const points = isFirstClear ? 100 : 25;
  if (isFirstClear) {
    appState.save.completedLevels = [...appState.save.completedLevels, levelId].sort((a, b) => a - b);
  }
  appState.save.score += points;
  appState.save.currentLevelId = Math.min(8, levelId + 1);
  appState.runtime.score = appState.save.score;
  appState.runtime.completedLevels = [...appState.save.completedLevels];
  persistSaveData(appState.save);
  return points;
}
