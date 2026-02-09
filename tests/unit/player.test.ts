import { describe, expect, it } from 'vitest';
import { Player } from '../../src/game/player';
import type { InputSnapshot } from '../../src/input/Input';

const baseInput: InputSnapshot = {
  upHeld: false,
  upPressedThisFrame: false,
  downHeld: false,
  pausePressedThisFrame: false,
  restartPressedThisFrame: false,
  startPressedThisFrame: false,
  debugPressedThisFrame: false,
  visualDebugPressedThisFrame: false
};

const makeInput = (overrides: Partial<InputSnapshot> = {}): InputSnapshot => ({
  ...baseInput,
  ...overrides
});

const simulateJumpMinY = (holdSeconds: number) => {
  const groundY = 300;
  const player = new Player(groundY);
  const dt = 1 / 60;
  let time = 0;
  let minY = player.y;
  let holdRemaining = holdSeconds;

  for (let i = 0; i < 240; i += 1) {
    const pressThisFrame = time === 0;
    const upHeld = holdRemaining > 0;
    player.update(
      dt,
      makeInput({
        upPressedThisFrame: pressThisFrame,
        upHeld
      })
    );

    time += dt;
    holdRemaining = Math.max(0, holdRemaining - dt);
    minY = Math.min(minY, player.y);

    if (player.isGrounded && time > 0.3) break;
  }

  return minY;
};

const simulateJumpMinYForPlayer = (player: Player, holdSeconds: number) => {
  const dt = 1 / 60;
  let time = 0;
  let minY = player.y;
  let holdRemaining = holdSeconds;

  for (let i = 0; i < 240; i += 1) {
    const pressThisFrame = time === 0;
    const upHeld = holdRemaining > 0;
    player.update(
      dt,
      makeInput({
        upPressedThisFrame: pressThisFrame,
        upHeld
      })
    );

    time += dt;
    holdRemaining = Math.max(0, holdRemaining - dt);
    minY = Math.min(minY, player.y);

    if (player.isGrounded && time > 0.3) break;
  }

  return minY;
};

describe('Player jump behavior', () => {
  it('allows variable jump height based on hold duration', () => {
    const tapMinY = simulateJumpMinY(0);
    const holdMinY = simulateJumpMinY(0.2);

    expect(holdMinY).toBeLessThanOrEqual(tapMinY);
  });

  it('buffers jump input shortly before landing', () => {
    const groundY = 300;
    const player = new Player(groundY);
    player.y = groundY - player.height - 5;
    player.vy = 200;
    player.isGrounded = false;

    let jumped = false;
    let result = player.update(1 / 60, makeInput({ upPressedThisFrame: true }));
    jumped = jumped || result.jumped;

    for (let i = 0; i < 10 && !jumped; i += 1) {
      result = player.update(1 / 60, makeInput());
      jumped = jumped || result.jumped;
    }

    expect(jumped).toBe(true);
    expect(player.isGrounded).toBe(false);
    expect(player.vy).toBeLessThan(0);
    expect(player.jumpBufferTimer).toBe(0);
  });

  it('caps jump apex below slide-under obstacles', () => {
    const groundY = 300;
    const player = new Player(groundY);
    const minY = simulateJumpMinYForPlayer(player, 0.2);
    const maxJumpApexY =
      groundY -
      player.jumpOverObstacleHeight -
      player.standingHeight -
      player.jumpOverClearance;
    expect(minY).toBeGreaterThanOrEqual(maxJumpApexY);
  });
});

describe('Player slide behavior', () => {
  it('does not start sliding while airborne', () => {
    const player = new Player(300);
    player.isGrounded = false;
    player.vy = 100;

    player.update(0.1, makeInput({ downHeld: true }));

    expect(player.isSliding).toBe(false);
  });

  it('slides for the fixed duration then ends', () => {
    const player = new Player(300);

    player.update(0.1, makeInput({ downHeld: true }));
    expect(player.isSliding).toBe(true);

    for (let i = 0; i < 13; i += 1) {
      player.update(0.1, makeInput({ downHeld: true }));
    }
    expect(player.isSliding).toBe(true);

    player.update(0.2, makeInput({ downHeld: true }));
    expect(player.isSliding).toBe(false);
  });

  it('jump cancels a slide and triggers upward velocity', () => {
    const player = new Player(300);

    player.update(0.1, makeInput({ downHeld: true }));
    expect(player.isSliding).toBe(true);

    player.update(0.016, makeInput({ downHeld: true, upPressedThisFrame: true, upHeld: true }));

    expect(player.isSliding).toBe(false);
    expect(player.vy).toBeLessThan(0);
    expect(player.isGrounded).toBe(false);
  });
});

describe('Player animation state', () => {
  it('advances run cycle only while grounded and not sliding', () => {
    const player = new Player(300);
    player.setRunSpeedScale(1);

    const initialPhase = player.getRenderState().runCyclePhase;
    player.update(0.1, makeInput());
    const groundedPhase = player.getRenderState().runCyclePhase;
    expect(groundedPhase).toBeGreaterThan(initialPhase);

    player.update(0.1, makeInput({ downHeld: true }));
    const slidePhase = player.getRenderState().runCyclePhase;
    expect(slidePhase).toBeCloseTo(groundedPhase, 4);

    player.update(0.016, makeInput({ downHeld: true, upPressedThisFrame: true, upHeld: true }));
    const airPhase = player.getRenderState().runCyclePhase;
    expect(airPhase).toBeCloseTo(0, 4);
  });

  it('scales run cycle speed based on run speed scale', () => {
    const player = new Player(300);
    const dt = 0.1;

    player.setRunSpeedScale(1);
    player.update(dt, makeInput());
    const phaseNormal = player.getRenderState().runCyclePhase;

    player.reset();
    player.setRunSpeedScale(2);
    player.update(dt, makeInput());
    const phaseFast = player.getRenderState().runCyclePhase;

    expect(phaseFast).toBeGreaterThan(phaseNormal * 1.7);
  });

  it('starts landing timer when touching down', () => {
    const groundY = 300;
    const player = new Player(groundY);
    player.y = groundY - player.height - 5;
    player.vy = 200;
    player.isGrounded = false;
    const dt = 1 / 60;

    for (let i = 0; i < 120; i += 1) {
      player.update(dt, makeInput());
      if (player.isGrounded) break;
    }

    const renderState = player.getRenderState();
    expect(player.isGrounded).toBe(true);
    expect(renderState.landingTimer).toBeGreaterThan(0);
  });
});
