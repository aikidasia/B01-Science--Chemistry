import { LewisDotCircuitGame } from './game';

async function bootstrap(): Promise<void> {
  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement | null;
  if (!canvas) {
    throw new Error('Missing #game-canvas element');
  }

  // Wait briefly for offline OFL @font-face fonts to be ready before first canvas render
  if (document.fonts?.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise<void>((resolve) => setTimeout(resolve, 600)),
    ]);
  }

  const game = new LewisDotCircuitGame(canvas);
  game.start();
}

bootstrap().catch((err) => {
  console.error('Failed to initialize Lewis Dot Circuit:', err);
});
