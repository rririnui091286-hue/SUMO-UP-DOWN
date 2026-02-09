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
import { ObstacleManager } from '../../src/game/obstacles';
import { GameState } from '../../src/game/state';
import { UI } from '../../src/ui/UI';

describe('smoke', () => {
  it('constructs Game and starts in BOOT', () => {
    const canvas = document.createElement('canvas');
    const overlay = document.createElement('div');
    const hud = document.createElement('div');
    const ui = new UI(overlay, hud);
    const renderer = {
      clear: () => {},
      drawGround: () => {},
      drawPlayer: () => {},
      drawObstacle: () => {}
    };

    const game = new Game(canvas, ui, renderer);
    expect(game.getState()).toBe(GameState.BOOT);
  });

  it('start sets RUNNING and pause toggles state', () => {
    const canvas = document.createElement('canvas');
    const overlay = document.createElement('div');
    const hud = document.createElement('div');
    const ui = new UI(overlay, hud);
    const renderer = {
      clear: () => {},
      drawGround: () => {},
      drawPlayer: () => {},
      drawObstacle: () => {}
    };

    const game = new Game(canvas, ui, renderer);
    game.start();
    expect(game.getState()).toBe(GameState.SPLASH);

    game.update(0.016, {
      upHeld: false,
      upPressedThisFrame: false,
      downHeld: false,
      pausePressedThisFrame: false,
      restartPressedThisFrame: false,
      startPressedThisFrame: true
    });
    expect(game.getState()).toBe(GameState.START);

    game.update(0.016, {
      upHeld: false,
      upPressedThisFrame: false,
      downHeld: false,
      pausePressedThisFrame: false,
      restartPressedThisFrame: false,
      startPressedThisFrame: true
    });
    expect(game.getState()).toBe(GameState.READY_PROMPT);

    game.update(0.5, {
      upHeld: false,
      upPressedThisFrame: false,
      downHeld: false,
      pausePressedThisFrame: false,
      restartPressedThisFrame: false,
      startPressedThisFrame: false
    });
    expect(game.getState()).toBe(GameState.COUNTDOWN);

    game.update(3, {
      upHeld: false,
      upPressedThisFrame: false,
      downHeld: false,
      pausePressedThisFrame: false,
      restartPressedThisFrame: false,
      startPressedThisFrame: false
    });
    expect(game.getState()).toBe(GameState.RUNNING);

    game.update(0.016, {
      upHeld: false,
      upPressedThisFrame: false,
      downHeld: false,
      pausePressedThisFrame: true,
      restartPressedThisFrame: false,
      startPressedThisFrame: false
    });
    expect(game.getState()).toBe(GameState.PAUSED);

    game.update(0.016, {
      upHeld: false,
      upPressedThisFrame: false,
      downHeld: false,
      pausePressedThisFrame: true,
      restartPressedThisFrame: false,
      startPressedThisFrame: false
    });
    expect(game.getState()).toBe(GameState.RUNNING);
  });

  it('obstacle manager never exceeds max count', () => {
    const manager = new ObstacleManager(800, 400);
    const speed = 300;

    for (let i = 0; i < 200; i += 1) {
      manager.update(0.16, speed, 0);
      expect(manager.getObstacles().length).toBeLessThanOrEqual(4);
    }
  });
});
