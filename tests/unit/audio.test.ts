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
  (game as any).state = GameState.RUNNING;
  const audio = (game as any).audio as { play: ReturnType<typeof vi.fn> };
  return { game, audio };
};

describe('audio triggers', () => {
  it('plays jump once per jump event', () => {
    const { game, audio } = setupGame();

    game.update(1 / 60, makeInput({ upPressedThisFrame: true, upHeld: true }));
    expect(audio.play).toHaveBeenCalledTimes(1);
    expect(audio.play).toHaveBeenCalledWith('jump');

    audio.play.mockClear();
    game.update(1 / 60, makeInput({ upHeld: true }));
    expect(audio.play).not.toHaveBeenCalled();
  });

  it('plays slide once per slide start', () => {
    const { game, audio } = setupGame();

    game.update(0.1, makeInput({ downHeld: true }));
    expect(audio.play).toHaveBeenCalledTimes(1);
    expect(audio.play).toHaveBeenCalledWith('slide');

    audio.play.mockClear();
    game.update(0.1, makeInput({ downHeld: true }));
    expect(audio.play).not.toHaveBeenCalled();
  });

  it('plays hit and gameover on lethal collision', () => {
    const { game, audio } = setupGame();
    (game as any).lives = 1;
    const playerBox = (game as any).player.getBoundingBox();
    (game as any).obstacles.obstacles = [
      {
        x: playerBox.x + 1,
        y: playerBox.y + 1,
        width: playerBox.width,
        height: playerBox.height,
        type: 'JUMP_OVER'
      }
    ];

    game.update(0, makeInput());

    expect(audio.play).toHaveBeenCalledTimes(2);
    expect(audio.play).toHaveBeenCalledWith('hit');
    expect(audio.play).toHaveBeenCalledWith('gameover');
  });
});
