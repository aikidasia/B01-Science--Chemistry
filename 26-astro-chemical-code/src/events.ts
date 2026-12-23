import EventEmitter from 'eventemitter3';
import type { StageId, VialBuffType } from './types';

export interface GameEvents {
  'stage:locked': (stage: StageId) => void;
  'stage:mistake': (stage: StageId) => void;
  'pod:cracked': (sampleIndex: number) => void;
  'pod:reset': (sampleIndex: number, coreTint: number) => void;
  'vial:shattered': (buffType: VialBuffType) => void;
  'vials:respawn': () => void;
  'power:fluctuate': (active: boolean) => void;
  'wheel:clicked': () => void;
  'wheel:nudge': () => void;
}

export const gameBus = new EventEmitter<GameEvents>();
