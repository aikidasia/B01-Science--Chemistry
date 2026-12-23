import Phaser from 'phaser';
import { AudioManager } from './audio';
import { loadSaveData, persistSaveData, registerAutoSave } from './platform';
import { SpaceScene } from './scenes/SpaceScene';
import { GameHandleState, SaveData } from './types';
import { ConsoleUI } from './ui/ConsoleUI';

function boot(): void {
  const saveData: SaveData = {
    schemaVersion: 1,
    records: {},
    lastMissionIndex: 0,
    muted: false,
  };
  const audio = new AudioManager(saveData.muted);
  const scene = new SpaceScene();

  const ui = new ConsoleUI({
    onUserGesture: () => {
      audio.unlock();
    },
    onStartMission: (missionIndex) => {
      audio.playClick();
      scene.loadMission(missionIndex, 'fueling');
    },
    onSelectMission: (missionIndex) => {
      audio.playClick();
      scene.loadMission(missionIndex, 'title');
    },
    onOpenMissionSelect: () => {
      audio.playClick();
      scene.loadMission(scene.missionIndex, 'title');
    },
    onFuelChange: (fuelKg, oxKg) => {
      scene.setFuel(fuelKg, oxKg);
    },
    onLaunch: () => {
      scene.triggerLaunch();
    },
    onReserveBurnHold: (holding) => {
      scene.setReserveBurnHold(holding);
    },
    onRcsInput: (dir, active) => {
      scene.setTouchRcs(dir, active);
    },
    onRetry: () => {
      audio.playClick();
      scene.loadMission(scene.missionIndex, 'fueling');
    },
    onNextMission: () => {
      audio.playClick();
      scene.loadMission(scene.missionIndex + 1, 'fueling');
    },
    onToggleMute: () => {
      const muted = audio.toggleMute();
      saveData.muted = muted;
      persistSaveData(saveData);
      return muted;
    },
  });

  ui.setMuteLabel(saveData.muted);
  ui.renderMissionChips(0, saveData.records);
  scene.injectDependencies(ui, audio, saveData);

  // Hydrate saved progression asynchronously without blocking boot
  loadSaveData().then((loaded) => {
    saveData.records = loaded.records;
    saveData.lastMissionIndex = loaded.lastMissionIndex;
    saveData.muted = loaded.muted;
    audio.setMuted(loaded.muted);
    ui.setMuteLabel(loaded.muted);
    ui.renderMissionChips(scene.missionIndex, saveData.records);
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#060a14',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      roundPixels: false,
    },
    scene: [scene],
  });

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  registerAutoSave(() => saveData);

  // Expose deterministic window.game debug & playtest handle
  window.game = {
    get state(): GameHandleState {
      const screen =
        scene.phase === 'title'
          ? 'title'
          : scene.phase === 'result'
          ? 'gameover'
          : 'playing';
      return {
        screen,
        phase: scene.phase,
        missionIndex: scene.missionIndex,
        score: scene.score,
        lives: 1,
        fuelKg: scene.fuelKg,
        oxKg: scene.oxKg,
        altitudeKm: Math.round(scene.altitudeKm * 10) / 10,
        velocityMs: Math.round(scene.velocityMs),
        apoapsisKm: Math.round(scene.apoapsisKm),
        dockDistance: Math.round(scene.dockDistance),
        player: scene.getRocketScreenPos(),
      };
    },
    sim(seconds: number): void {
      const step = 1 / 60;
      const steps = Math.max(1, Math.round(seconds / step));
      for (let i = 0; i < steps; i++) {
        scene.stepSimulation(step);
      }
    },
    pause(): void {
      game.scene.pause('SpaceScene');
    },
    resume(): void {
      game.scene.resume('SpaceScene');
    },
    setFuel(fuelKg: number, oxKg: number): void {
      scene.setFuel(fuelKg, oxKg);
    },
    triggerLaunch(): void {
      scene.triggerLaunch();
    },
    selectMission(index: number): void {
      scene.loadMission(index, 'fueling');
    },
  };
}

boot();
