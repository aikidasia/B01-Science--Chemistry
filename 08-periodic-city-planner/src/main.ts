import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { AudioManager } from './audio';
import { CityScene } from './scenes/CityScene';
import { HudController } from './ui/HudController';

function bootstrap(): void {
  const bus = new EventEmitter();
  const audio = new AudioManager();
  const cityScene = new CityScene();
  cityScene.eventsBus = bus;
  cityScene.audio = audio;

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#dce7f7',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      roundPixels: false,
    },
    scene: [cityScene],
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

  const hud = new HudController(cityScene, bus, audio);
  void hud;

  // Expose deterministic debug / playtest handle on window.game
  window.game = {
    get state() {
      return cityScene.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        cityScene.stepSimulation(dt);
      }
    },
    pause() {
      cityScene.setPaused(true);
    },
    resume() {
      cityScene.setPaused(false);
    },
    startGame() {
      const btn = document.getElementById('btn-start-game');
      if (btn) {
        btn.click();
      } else {
        cityScene.startGame();
      }
    },
    selectElement(atomicNumber: number) {
      cityScene.selectElement(atomicNumber);
    },
    placeAt(group: number, period: number) {
      return cityScene.handleCellClick(group, period);
    },
    nextLevel() {
      cityScene.nextLevel();
    },
  };
}

// Wait for OFL fonts so Canvas text uses Lilita One cleanly
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(bootstrap).catch(bootstrap);
} else {
  bootstrap();
}
