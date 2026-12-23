import Phaser from 'phaser';
import { LoomScene } from './scenes/LoomScene';
import { SoundManager } from './audio/SoundManager';
import { HudController } from './ui/HudController';
import { DEFAULT_SAVE, getTotalStars, loadSaveData, registerAutoSave, saveGameData } from './platform';
import { MONOMER_ORDER, MONOMERS } from './data/chemistry';
import type { SaveData } from './types';

async function bootstrap(): Promise<void> {
  // Wait briefly for offline @font-face fonts so typography is sharp on boot
  if (document.fonts?.ready) {
    await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 400))]);
  }

  let saveData: SaveData = { ...DEFAULT_SAVE, starsByContract: {} };
  const sound = new SoundManager(false);
  const loomScene = new LoomScene();

  const hud = new HudController({
    onStartGame: () => loomScene.startGame(),
    onSelectTool: (tool) => loomScene.setTool(tool),
    onSelectMonomer: (monomer) => loomScene.setMonomer(monomer),
    onSelectCatalyst: (cat) => loomScene.setCatalyst(cat),
    onPreset: (preset) => loomScene.loadPreset(preset),
    onSandboxMode: (mode) => loomScene.setSandboxMode(mode),
    onRunTest: () => loomScene.runTest(),
    onStopTest: () => loomScene.stopTest(),
    onOverdriveChange: (active) => loomScene.setOverdrive(active),
    onToggleMute: () => {
      sound.unlock();
      const next = !sound.isMuted();
      sound.setMuted(next);
      hud.setMuted(next);
      saveData.muted = next;
      saveGameData(saveData);
    },
    onSelectContract: (id) => loomScene.selectContract(id),
    onNextContract: () => loomScene.nextContract(),
    onReweave: () => loomScene.stopTest(),
  });

  loomScene.attachServices(saveData, sound, hud);

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#09111d',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [loomScene],
  };

  const phaserGame = new Phaser.Game(config);

  // Handle WebGL context loss gracefully
  phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Hydrate save data asynchronously without blocking initial boot
  loadSaveData().then((loaded) => {
    saveData = loaded;
    sound.setMuted(saveData.muted);
    hud.setMuted(saveData.muted);
    loomScene.saveData = saveData;
    if (loomScene.scene?.isActive()) {
      hud.refreshProgress(saveData, loomScene.currentContract, loomScene.activeTestMode);
    }
  });

  registerAutoSave(() => saveData);

  // Keyboard shortcuts for desktop ergonomics
  window.addEventListener('keydown', (e) => {
    if (loomScene.phase === 'title') {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        loomScene.startGame();
      }
      return;
    }

    if (loomScene.phase === 'test') {
      if (e.code === 'Space') {
        e.preventDefault();
        loomScene.setOverdrive(true);
      } else if (e.code === 'Escape') {
        loomScene.stopTest();
      }
      return;
    }

    if (loomScene.phase === 'weave') {
      if (e.code === 'Space') {
        e.preventDefault();
        loomScene.runTest();
      } else if (e.key === 'w' || e.key === 'W') {
        hud.setTool('weave');
        loomScene.setTool('weave');
      } else if (e.key === 'c' || e.key === 'C') {
        hud.setTool('crosslink');
        loomScene.setTool('crosslink');
      } else if (e.key === 'e' || e.key === 'E') {
        hud.setTool('erase');
        loomScene.setTool('erase');
      } else if (e.key >= '1' && e.key <= '5') {
        const idx = Number(e.key) - 1;
        const mId = MONOMER_ORDER[idx];
        const totalStars = getTotalStars(saveData);
        if (mId && totalStars >= MONOMERS[mId].unlockStars) {
          hud.setTool('weave');
          loomScene.setTool('weave');
          loomScene.setMonomer(mId);
          hud.refreshProgress(saveData, loomScene.currentContract, loomScene.activeTestMode);
        }
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space') {
      loomScene.setOverdrive(false);
    }
  });

  // Expose typed window.game handle for deterministic inspection and playtesting
  window.game = {
    get state() {
      const stars = getTotalStars(saveData);
      const bp = loomScene.getBlueprint();
      return {
        screen:
          loomScene.phase === 'title'
            ? 'title'
            : loomScene.phase === 'result'
              ? 'gameover'
              : 'playing',
        score: stars * 100 + (loomScene.sim?.metrics.peakStressN ?? 0),
        stars,
        contractId: loomScene.currentContract.id,
        phase: loomScene.phase,
        nodeCount: bp.nodes.length,
        bondCount: bp.bonds.length,
        metrics: loomScene.sim?.metrics ?? {
          stressN: 0,
          peakStressN: 0,
          stretchPct: 0,
          peakStretchPct: 0,
          integrityPct: 100,
          peakStrain: 0,
          intactBonds: 0,
          totalBonds: 0,
          impactsCaught: 0,
          impactsDropped: 0,
          impactsRequired: 0,
          elapsedSec: 0,
          progress01: 0,
          bioRatio: 0,
        },
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      for (let i = 0; i < steps; i++) {
        loomScene.stepSimulation(1 / 60);
      }
    },
    pause() {
      loomScene.setPaused(true);
    },
    resume() {
      loomScene.setPaused(false);
    },
    startGame() {
      loomScene.startGame();
    },
    loadPreset(preset) {
      loomScene.loadPreset(preset);
    },
    runTest() {
      loomScene.runTest();
    },
    stopTest() {
      loomScene.stopTest();
    },
    selectContract(contractId: string) {
      loomScene.selectContract(contractId);
    },
  };
}

bootstrap();
