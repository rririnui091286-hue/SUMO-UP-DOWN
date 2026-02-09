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
  const audio = (game as any).audio as { play: ReturnType<typeof vi.fn> };
  return { game, audio };
};

describe('state flow validation', () => {
  it('halts gameplay timers and audio while paused', () => {
    const { game, audio } = setupGame();
    (game as any).state = GameState.RUNNING;

    game.update(1, makeInput());
    const timeBeforePause = (game as any).runTimeSeconds as number;
    const renderBeforePause = (game as any).renderTimeSeconds as number;

    audio.play.mockClear();
    game.update(0.016, makeInput({ pausePressedThisFrame: true }));
    expect(game.getState()).toBe(GameState.PAUSED);

    game.update(1, makeInput());
    const timeAfterPause = (game as any).runTimeSeconds as number;
    const renderAfterPause = (game as any).renderTimeSeconds as number;

    expect(timeAfterPause).toBeCloseTo(timeBeforePause, 4);
    expect(renderAfterPause).toBeCloseTo(renderBeforePause, 4);
    expect(audio.play).not.toHaveBeenCalled();
  });

  it('ignores player input during READY_PROMPT and COUNTDOWN', () => {
    const { game } = setupGame();
    (game as any).state = GameState.READY_PROMPT;
    (game as any).readyTimer = 0.5;
    const player = (game as any).player;
    const vyBefore = player.vy;

    game.update(0.1, makeInput({ upPressedThisFrame: true, upHeld: true, downHeld: true }));
    expect(player.isGrounded).toBe(true);
    expect(player.vy).toBe(vyBefore);

    (game as any).state = GameState.COUNTDOWN;
    (game as any).countdownValue = 3;
    (game as any).countdownTimer = 1;
    const vyBeforeCountdown = player.vy;

    game.update(0.1, makeInput({ upPressedThisFrame: true, upHeld: true, downHeld: true }));
    expect(player.isGrounded).toBe(true);
    expect(player.vy).toBe(vyBeforeCountdown);
  });

  it('accepts input once countdown completes', () => {
    const { game } = setupGame();
    (game as any).state = GameState.READY_PROMPT;
    (game as any).readyTimer = 0.5;

    game.update(0.5, makeInput());
    expect(game.getState()).toBe(GameState.COUNTDOWN);

    game.update(3, makeInput());
    expect(game.getState()).toBe(GameState.RUNNING);

    const player = (game as any).player;
    game.update(1 / 60, makeInput({ upPressedThisFrame: true, upHeld: true }));
    expect(player.isGrounded).toBe(false);
    expect(player.vy).toBeLessThan(0);
  });

  it('advances from splash to start on any key press', () => {
    const { game } = setupGame();
    (game as any).state = GameState.SPLASH;

    game.update(0.016, makeInput({ upPressedThisFrame: true, upHeld: true }));
    expect(game.getState()).toBe(GameState.START);
  });
});
