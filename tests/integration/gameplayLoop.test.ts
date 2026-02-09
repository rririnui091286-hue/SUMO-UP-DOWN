import { describe, expect, it, vi } from 'vitest';

vi.mock('../../src/audio/Audio', () => {
  class AudioSystem {
    play = vi.fn();
    unlock = vi.fn();
    startMusic = vi.fn();
    setMusicMuted = vi.fn();
    isMusicMuted = vi.fn(() => false);
  }
  return { AudioSystem };
});

import { Game } from '../../src/game/Game';
import { GameState } from '../../src/game/state';
import { UI } from '../../src/ui/UI';

const baseInput = {
  upHeld: false,
  upPressedThisFrame: false,
  downHeld: false,
  pausePressedThisFrame: false,
  restartPressedThisFrame: false,
  startPressedThisFrame: false,
  debugPressedThisFrame: false,
  visualDebugPressedThisFrame: false
};

const makeInput = (overrides: Partial<typeof baseInput> = {}) => ({
  ...baseInput,
  ...overrides
});

const setupGame = () => {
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
  return { game, ui };
};

describe('gameplay loop integration', () => {
  it('handles movement, pause, invulnerability, and HUD updates', () => {
    const { game, ui } = setupGame();
    (game as any).state = GameState.RUNNING;

    game.update(1 / 60, makeInput({ upPressedThisFrame: true, upHeld: true }));
    const player = (game as any).player;
    expect(player.isGrounded).toBe(false);

    game.update(0.5, makeInput({ downHeld: true }));
    expect(player.isSliding).toBe(true);

    const obstacles = (game as any).obstacles.obstacles as Array<any>;
    obstacles.push({
      x: player.x,
      y: player.y,
      width: player.width,
      height: player.height,
      type: 'JUMP_OVER'
    });

    game.update(1 / 60, makeInput());
    const livesAfterHit = (game as any).lives as number;
    const invulnAfterHit = (game as any).invulnTimer as number;
    expect(livesAfterHit).toBe(2);
    expect(invulnAfterHit).toBeGreaterThan(0);

    game.update(1 / 60, makeInput());
    expect((game as any).lives).toBe(2);

    const scoreBeforePause = (game as any).runTimeSeconds as number;
    game.update(1 / 60, makeInput({ pausePressedThisFrame: true }));
    expect(game.getState()).toBe(GameState.PAUSED);
    game.update(1, makeInput());
    expect((game as any).runTimeSeconds).toBeCloseTo(scoreBeforePause, 4);

    const hudTimeText = (ui as any).hudTimeEl.textContent as string;
    const hudLivesText = (ui as any).hudLivesEl.textContent as string;
    expect(hudTimeText).toContain('Time:');
    expect(hudLivesText).toContain('Lives: 2');
  });
});
