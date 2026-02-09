import { describe, expect, it } from 'vitest';
import { Game } from '../../src/game/Game';
import { GameState } from '../../src/game/state';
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

describe('HUD timing and best', () => {
  it('increments timer only while running', () => {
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

    game.update(1, emptyInput);
    const runningTime = (game as any).runTimeSeconds as number;
    expect(runningTime).toBeGreaterThan(0.9);

    (game as any).state = GameState.PAUSED;
    game.update(1, emptyInput);
    const pausedTime = (game as any).runTimeSeconds as number;
    expect(pausedTime).toBeCloseTo(runningTime, 5);
  });

  it('updates session-best on game over', () => {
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
    (game as any).runTimeSeconds = 12.3;
    (game as any).setState(GameState.GAME_OVER_ANIM);

    const best = (game as any).sessionBestSeconds as number;
    expect(best).toBeGreaterThanOrEqual(12.3);
  });
});

describe('HUD rendering', () => {
  it('renders time, best, and lives labels', () => {
    const overlay = document.createElement('div');
    const hudRoot = document.createElement('div');
    const ui = new UI(overlay, hudRoot);

    ui.setHudData({ timeSeconds: 7, bestSeconds: 12, lives: 3, rampPercent: 40 });

    const text = hudRoot.textContent || '';
    expect(text).toContain('Time');
    expect(text).toContain('Best');
    expect(text).toContain('Lives');
  });
});
