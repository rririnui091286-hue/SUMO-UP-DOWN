import { describe, expect, it } from 'vitest';
import { Game } from '../../src/game/Game';
import { GameState } from '../../src/game/state';
import { ObstacleManager } from '../../src/game/obstacles';
import { UI } from '../../src/ui/UI';

const emptyInput = {
  upHeld: false,
  upPressedThisFrame: false,
  downHeld: false,
  pausePressedThisFrame: false,
  restartPressedThisFrame: false,
  startPressedThisFrame: false,
  debugPressedThisFrame: false
};

describe('difficulty ramp', () => {
  it('increases speed over time and caps at max', () => {
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 450;
    const overlay = document.createElement('div');
    const hud = document.createElement('div');
    const ui = new UI(overlay, hud);
    const renderer = {
      clear: () => {},
      drawGround: () => {},
      drawPlayer: () => {},
      drawObstacle: () => {},
      drawBackground: () => {}
    };

    const game = new Game(canvas, ui, renderer as any);
    (game as any).state = GameState.RUNNING;

    let lastSpeed = game.getSpeed();
    for (let i = 0; i < 120; i += 1) {
      game.update(1, emptyInput);
      const speed = game.getSpeed();
      expect(speed).toBeGreaterThanOrEqual(lastSpeed - 0.01);
      expect(speed).toBeLessThanOrEqual(game.getSpeedMax() + 0.01);
      lastSpeed = speed;
    }
  });

  it('spawns obstacles with gaps that never drop below min gap', () => {
    const manager = new ObstacleManager(800, 400);
    const minGap = manager.getMinGapSeconds();
    const maxObstacles = manager.getMaxObstacles();
    const speed = 300;
    const dt = 0.1;

    let lastSpawnTime = 0;
    let time = 0;
    let lastCount = manager.getObstacles().length;

    for (let i = 0; i < 400; i += 1) {
      manager.update(dt, speed, 0.5);
      time += dt;

      const count = manager.getObstacles().length;
      if (count > lastCount) {
        const gap = time - lastSpawnTime;
        if (lastSpawnTime > 0) {
          expect(gap).toBeGreaterThanOrEqual(minGap - 0.05);
        }
        lastSpawnTime = time;
      }
      expect(count).toBeLessThanOrEqual(maxObstacles);
      lastCount = count;
    }
  });
});
