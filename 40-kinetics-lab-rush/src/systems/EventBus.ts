import EventEmitter from 'eventemitter3';
import { ChamberControls, TelemetrySnapshot, UpgradeId } from '../types';

export interface GameEvents {
  telemetry: (snap: TelemetrySnapshot) => void;
  'ui:start': () => void;
  'ui:controls': (partial: Partial<ChamberControls>) => void;
  'ui:crush': () => void;
  'ui:zap': () => void;
  'ui:buy': (id: UpgradeId) => void;
  'ui:nextRound': () => void;
  'ui:retry': () => void;
  'ui:newShift': () => void;
  'ui:toggleMute': () => void;
  'ui:togglePause': () => void;
}

export const bus = new EventEmitter<GameEvents>();
