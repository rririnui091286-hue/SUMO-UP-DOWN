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

describe('gameplay interaction', () => {
  it('applies single hit, then ignores collisions during invulnerability', () => {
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

    const player = (game as any).player;
    const playerBox = player.getBoundingBox();
    const obstacle = {
      x: playerBox.x + 1,
      y: playerBox.y + 1,
      width: playerBox.width,
      height: playerBox.height,
      type: 'JUMP_OVER' as const
    };

    (game as any).obstacles.obstacles = [obstacle];
    const livesBefore = (game as any).lives;

    game.update(0, emptyInput);

    const livesAfter = (game as any).lives;
    const invulnTimer = (game as any).invulnTimer as number;

    expect(livesAfter).toBe(livesBefore - 1);
    expect(invulnTimer).toBeGreaterThan(2.9);

    game.update(0.1, emptyInput);
    const livesDuringInvuln = (game as any).lives;
    expect(livesDuringInvuln).toBe(livesAfter);
  });

  it('never exceeds the max obstacle count during updates', () => {
    const manager = new ObstacleManager(800, 400);
    const speed = 300;

    for (let i = 0; i < 200; i += 1) {
      manager.update(0.16, speed, 0);
      expect(manager.getObstacles().length).toBeLessThanOrEqual(4);
    }
  });
});
