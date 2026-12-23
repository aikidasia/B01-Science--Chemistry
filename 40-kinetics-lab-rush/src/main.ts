import Phaser from 'phaser';
import { ChamberScene } from './scenes/ChamberScene';
import { DeckUI } from './ui/DeckUI';
import { ChamberControls, UpgradeId } from './types';

async function boot(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise<void>((resolve) => setTimeout(resolve, 600)),
      ]);
    } catch {
      // Proceed with fallback fonts if font loading times out
    }
  }

  const uiLayer = document.getElementById('ui-layer');
  if (uiLayer) {
    new DeckUI(uiLayer);
  }

  const chamberScene = new ChamberScene();

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'phaser-mount',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#070a14',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [chamberScene],
  });

  // Handle WebGL context loss gracefully
  game.events.once(Phaser.Core.Events.READY, () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  // Register deterministic window.game handle for playtesting & debugging
  window.game = {
    get state() {
      const snap = chamberScene.getTelemetry();
      return {
        screen: snap.screen,
        score: snap.score,
        lives: snap.screen === 'gameover' ? 0 : 1,
        round: snap.round,
        yieldCount: snap.yieldCount,
        targetYield: snap.targetYield,
        heat: Math.round(snap.heat * 10) / 10,
        timeLeft: Math.round(snap.timeLeft * 10) / 10,
        credits: snap.credits,
        multiplier: snap.multiplier,
        impuritiesCount: snap.impuritiesCount,
        solidChunksCount: snap.solidChunksCount,
        player: {
          temperature: Math.round(snap.controls.temperature),
          concentration: Math.round(snap.controls.concentration),
          catalyst: Math.round(snap.controls.catalyst),
        },
      };
    },
    sim(seconds: number) {
      chamberScene.stepDeterministic(seconds);
    },
    pause() {
      chamberScene.setPaused(true);
    },
    resume() {
      chamberScene.setPaused(false);
    },
    startGame() {
      chamberScene.startNewShift();
    },
    crushSolids() {
      chamberScene.crushSolids();
    },
    zapImpurity() {
      return chamberScene.zapImpurity();
    },
    setControls(partial: Partial<ChamberControls>) {
      chamberScene.setControls(partial);
    },
    buyUpgrade(id: UpgradeId) {
      return chamberScene.buyUpgrade(id);
    },
    nextRound() {
      chamberScene.nextRound();
    },
    retryRound() {
      chamberScene.retryRound();
    },
  };
}

void boot();
