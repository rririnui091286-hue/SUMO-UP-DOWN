import { GameState } from './state';
import type { UI } from '../ui/UI';
import type { Renderer } from '../render/Renderer';
import type { InputSnapshot } from '../input/Input';
import { Player } from './player';
import { ObstacleManager } from './obstacles';
import { AudioSystem } from '../audio/Audio';

export class Game {
  private static readonly BASELINE_OFFSET = 2;
  private static readonly WORLD_GROUND_VISUAL_OFFSET = 18;
  private state: GameState = GameState.BOOT;
  private readonly canvas: HTMLCanvasElement;
  private readonly ui: UI;
  private readonly renderer: Renderer;
  private readonly player: Player;
  private readonly obstacles: ObstacleManager;
  private readonly groundY: number;
  private readonly speedBase = 360;
  private readonly speedMax = 620;
  private readonly rampSecondsToMax = 60;
  private speed = this.speedBase;
  private difficulty = 0;
  private readonly audio = new AudioSystem();
  private readonly livesMax = 3;
  private lives = this.livesMax;
  private readonly invulnSeconds = 3.0;
  private readonly knockbackVelocity = -420;
  private invulnTimer = 0;
  private hitFlashTimer = 0;
  private runTimeSeconds = 0;
  private sessionBestSeconds = 0;
  private obstaclesAvoided = 0;
  private readonly deathAnimSeconds = 1.5;
  private deathTimer = 0;
  private readonly readyPromptSeconds = 0.5;
  private readyTimer = 0;
  private countdownValue = 0;
  private countdownTimer = 0;
  private renderTimeSeconds = 0;
  private lastDt = 0;
  private visualDebug = false;
  private pausedByVisibility = false;
  private hasUserInteracted = false;
  private pixelPerfectEnabled = true;
  private debugAabbOnly = false;
  private debugFootpointEnabled = false;
  private lastInput: InputSnapshot = {
    upHeld: false,
    upPressedThisFrame: false,
    downHeld: false,
    pausePressedThisFrame: false,
    restartPressedThisFrame: false,
    startPressedThisFrame: false,
    debugPressedThisFrame: false,
    visualDebugPressedThisFrame: false
  };

  constructor(canvas: HTMLCanvasElement, ui: UI, renderer: Renderer) {
    this.canvas = canvas;
    this.ui = ui;
    this.renderer = renderer;
    this.groundY = canvas.clientHeight - Game.BASELINE_OFFSET - Game.WORLD_GROUND_VISUAL_OFFSET;
    this.player = new Player(this.groundY);
    this.obstacles = new ObstacleManager(canvas.clientWidth, this.groundY);
    this.ui.setResumeHandler(() => this.resume());
    this.ui.setStartHandler(() => this.startFromOverlay());
    this.ui.setRestartHandler(() => this.returnToStart());
    this.ui.setMuteHandler(() => this.toggleMusic());
    this.ui.setState(this.state);
    this.ui.setMusicMuted(this.audio.isMusicMuted());

    if (import.meta.env.DEV) {
      const debugWindow = window as Window & {
        __debug?: {
          forceGameOver: () => void;
          togglePixelPerfect: () => void;
          toggleAabbOnly: () => void;
          toggleFootpointDebug: () => void;
        };
      };
      debugWindow.__debug = {
        forceGameOver: () => {
          this.forceGameOver();
        },
        togglePixelPerfect: () => {
          this.pixelPerfectEnabled = !this.pixelPerfectEnabled;
        },
        toggleAabbOnly: () => {
          this.debugAabbOnly = !this.debugAabbOnly;
        },
        toggleFootpointDebug: () => {
          this.debugFootpointEnabled = !this.debugFootpointEnabled;
          this.renderer.setFootpointDebug(this.debugFootpointEnabled);
        }
      };
    }
  }

  getState(): GameState {
    return this.state;
  }

  getSpeed(): number {
    return this.speed;
  }

  getSpeedMax(): number {
    return this.speedMax;
  }

  start() {
    this.setState(GameState.SPLASH);
  }

  pause() {
    this.setState(GameState.PAUSED);
  }

  resume() {
    this.setState(GameState.RUNNING);
  }

  handleVisibility(isVisible: boolean) {
    if (!isVisible) {
      if (this.state === GameState.RUNNING) {
        this.pausedByVisibility = true;
        this.setState(GameState.PAUSED);
      }
      return;
    }

    if (this.state === GameState.PAUSED && this.pausedByVisibility) {
      this.pausedByVisibility = false;
      this.setState(GameState.RUNNING);
    }
  }

  reset() {
    this.setState(GameState.START);
  }

  update(dt: number, input: InputSnapshot) {
    this.lastDt = dt;
    this.lastInput = input;
    this.detectUserInteraction(input);

    if (this.state !== GameState.GAME_OVER && input.pausePressedThisFrame) {
      if (this.state === GameState.RUNNING) this.setState(GameState.PAUSED);
      else if (this.state === GameState.PAUSED) this.setState(GameState.RUNNING);
    }

    if (import.meta.env.DEV && input.visualDebugPressedThisFrame) {
      this.visualDebug = !this.visualDebug;
    }

    if (this.state === GameState.GAME_OVER) {
      if (input.restartPressedThisFrame) {
        this.returnToStart();
      }
      this.ui.setOverlayText(this.buildDebugText());
      this.ui.setHudData(this.buildHudData());
      this.ui.setGameOverStats(this.buildGameOverStats());
      this.ui.setOverlayMessage(null);
      if (input.debugPressedThisFrame) {
        this.ui.toggleDebugVisible();
      }
      return;
    }

    if (this.state === GameState.GAME_OVER_ANIM) {
      this.renderTimeSeconds += dt;
      this.deathTimer = Math.max(0, this.deathTimer - dt);
      if (this.deathTimer === 0) {
        this.setState(GameState.GAME_OVER);
      }
      this.ui.setOverlayText(this.buildDebugText());
      this.ui.setHudData(this.buildHudData());
      this.ui.setOverlayMessage(null);
      if (input.debugPressedThisFrame) {
        this.ui.toggleDebugVisible();
      }
      return;
    }

    if (this.state === GameState.SPLASH) {
      if (this.isAnyKeyPressed(input)) {
        this.resetGame(GameState.START);
      }
      this.ui.setOverlayText(this.buildDebugText());
      this.ui.setHudData(this.buildHudData());
      this.ui.setOverlayMessage(null);
      if (input.debugPressedThisFrame) {
        this.ui.toggleDebugVisible();
      }
      return;
    }

    if (this.state === GameState.START) {
      if (input.startPressedThisFrame) {
        this.startFromOverlay();
      }
      this.ui.setOverlayText(this.buildDebugText());
      this.ui.setHudData(this.buildHudData());
      this.ui.setOverlayMessage(null);
      if (input.debugPressedThisFrame) {
        this.ui.toggleDebugVisible();
      }
      return;
    }

    if (this.state === GameState.READY_PROMPT) {
      this.renderTimeSeconds += dt;
      this.updateReadyPrompt(dt);
      this.ui.setOverlayText(this.buildDebugText());
      this.ui.setHudData(this.buildHudData());
      this.ui.setOverlayMessage('Get Ready');
      if (input.debugPressedThisFrame) {
        this.ui.toggleDebugVisible();
      }
      return;
    }

    if (this.state === GameState.COUNTDOWN) {
      this.renderTimeSeconds += dt;
      this.updateCountdown(dt);
      this.ui.setOverlayText(this.buildDebugText());
      this.ui.setHudData(this.buildHudData());
      this.ui.setOverlayMessage(this.getCountdownText());
      if (input.debugPressedThisFrame) {
        this.ui.toggleDebugVisible();
      }
      return;
    }

    if (this.state === GameState.RUNNING) {
      this.renderTimeSeconds += dt;
      this.runTimeSeconds += dt;
      this.difficulty = this.computeDifficulty();
      this.speed = this.computeSpeed();
      this.player.setRunSpeedScale(this.speed / this.speedBase);
      const events = this.player.update(dt, input);
      this.obstacles.update(dt, this.speed, this.difficulty);
      this.updateObstaclesAvoided();
      this.updateInvulnerability(dt);
      this.handleCollisions();
      if (events.jumped) this.audio.play('jump');
      if (events.slideStarted) this.audio.play('slide');
    }

    if (input.debugPressedThisFrame) {
      this.ui.toggleDebugVisible();
    }

    this.ui.setOverlayText(this.buildDebugText());
    this.ui.setHudData(this.buildHudData());
    this.ui.setOverlayMessage(null);
  }

  render(_ctx: CanvasRenderingContext2D) {
    let xOffset = 0;
    let yOffset = 0;
    if (this.hitFlashTimer > 0) {
      xOffset = (Math.random() * 2 - 1) * 4;
      yOffset = (Math.random() * 2 - 1) * 3;
    }
    if (import.meta.env.DEV) {
      this.renderer.setDebugRenderOffset(xOffset, yOffset);
    }

    const bgSpeed = this.state === GameState.RUNNING ? this.speed : 0;
    this.renderer.clear();
    this.renderer.drawBackground(bgSpeed, this.renderTimeSeconds, this.speedBase, this.speedMax);
    const visualGroundY = this.groundY;
    this.renderer.drawGround(visualGroundY);
    const playerBox = this.player.getBoundingBox();
    const renderState = this.player.getRenderState();
    const flicker = this.invulnTimer > 0 && Math.floor(this.invulnTimer * 14) % 2 === 0;
    const renderVisible = this.invulnTimer <= 0 || flicker;
    const deathProgress =
      this.state === GameState.GAME_OVER_ANIM && this.deathAnimSeconds > 0
        ? 1 - this.deathTimer / this.deathAnimSeconds
        : undefined;
    this.renderer.drawPlayer(
      this.player.x + xOffset,
      this.player.y + yOffset,
      this.player.width,
      this.groundY,
      visualGroundY,
      this.player.standingHeight,
      renderState,
      renderVisible,
      this.invulnTimer > 0,
      deathProgress
    );
    if (this.visualDebug) {
      this.renderer.drawDebugLabeledRect(
        playerBox.x + xOffset,
        playerBox.y + yOffset,
        playerBox.width,
        playerBox.height,
        '#ffeb3b',
        'playerBox'
      );
      this.renderer.drawDebugLine(this.groundY, '#ff5252');
      if (import.meta.env.DEV) {
        this.renderer.drawPixelPerfectDebugRects();
      }
    }
    for (const obstacle of this.obstacles.getObstacles()) {
      this.renderer.drawObstacle(
        obstacle.x + xOffset,
        obstacle.y + yOffset,
        obstacle.width,
        obstacle.height,
        this.groundY,
        visualGroundY,
        obstacle.type
      );
      if (this.visualDebug) {
        this.renderer.drawDebugLabeledRect(
          obstacle.x + xOffset,
          obstacle.y + yOffset,
          obstacle.width,
          obstacle.height,
          '#4dd0e1',
          'obstacleBox'
        );
      }
    }
  }

  private setState(next: GameState) {
    if (next === GameState.GAME_OVER_ANIM && this.state !== GameState.GAME_OVER_ANIM) {
      this.sessionBestSeconds = Math.max(this.sessionBestSeconds, this.runTimeSeconds);
    }
    this.state = next;
    this.ui.setState(next);
  }

  private resetGame(nextState: GameState) {
    this.lives = this.livesMax;
    this.invulnTimer = 0;
    this.hitFlashTimer = 0;
    this.runTimeSeconds = 0;
    this.renderTimeSeconds = 0;
    this.difficulty = 0;
    this.speed = this.speedBase;
    this.obstaclesAvoided = 0;
    this.deathTimer = 0;
    this.readyTimer = 0;
    this.countdownValue = 0;
    this.countdownTimer = 0;
    this.player.reset();
    this.obstacles.reset(0);
    this.setState(nextState);
  }

  private updateInvulnerability(dt: number) {
    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    }
    if (this.hitFlashTimer > 0) {
      this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);
    }
  }

  private handleCollisions() {
    if (this.invulnTimer > 0) return;
    const playerBox = this.player.getBoundingBox();
    const renderState = this.player.getRenderState();
    const rendererAny = this.renderer as Renderer & {
      pixelPerfectHit?: (
        playerRect: { x: number; y: number; width: number; height: number },
        renderState: {
          runCyclePhase: number;
          landingTimer: number;
          landingDuration: number;
          isSliding: boolean;
          isGrounded: boolean;
        },
        obstacleRect: { x: number; y: number; width: number; height: number },
        type: 'JUMP_OVER' | 'SLIDE_UNDER',
        yOffset: number
      ) => boolean | null;
    };
    const yOffset = 0;
    let anyHit = false;
    for (const obstacle of this.obstacles.getObstacles()) {
      const aabbHit = this.intersects(playerBox, obstacle);
      let pixelHit: boolean | null = null;
      let hit: boolean | null = null;
      if (!this.debugAabbOnly && rendererAny.pixelPerfectHit && this.pixelPerfectEnabled) {
        pixelHit = rendererAny.pixelPerfectHit(playerBox, renderState, obstacle, obstacle.type, yOffset);
        hit = pixelHit;
      }
      if (hit === null) {
        hit = aabbHit;
      }
      if (import.meta.env.DEV) {
        const playerCenter = playerBox.x + playerBox.width * 0.5;
        const obstacleCenter = obstacle.x + obstacle.width * 0.5;
        if (Math.abs(playerCenter - obstacleCenter) < 200) {
          console.assert(
            Number.isFinite(playerBox.y) && Number.isFinite(obstacle.y),
            'Invalid rect Y'
          );
          console.log('[collision]', {
            playerBox,
            obstacle: { x: obstacle.x, y: obstacle.y, width: obstacle.width, height: obstacle.height, type: obstacle.type },
            aabbHit,
            pixelHit,
            hit
          });
        }
      }
      if (hit) {
        anyHit = true;
      }
    }

    if (anyHit) {
      this.lives -= 1;
      this.invulnTimer = this.invulnSeconds;
      this.hitFlashTimer = 0.15;
      this.player.vy += this.knockbackVelocity;
      this.audio.play('hit');
      if (this.lives <= 0) {
        this.deathTimer = this.deathAnimSeconds;
        this.setState(GameState.GAME_OVER_ANIM);
        this.audio.play('gameover');
      }
    }
  }

  private intersects(
    a: { x: number; y: number; width: number; height: number },
    b: { x: number; y: number; width: number; height: number }
  ) {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  }

  private overlapsHorizontally(
    a: { x: number; width: number },
    b: { x: number; width: number }
  ) {
    return a.x < b.x + b.width && a.x + a.width > b.x;
  }

  private buildDebugText() {
    const dtMs = Math.round(this.lastDt * 1000);
    const renderState = this.player.getRenderState();
    const scrollSpeed = this.state === GameState.RUNNING ? this.speed : 0;
    return [
      `State: ${this.state}`,
      `dt: ${dtMs}ms`,
      ...(import.meta.env.DEV
        ? [
            `pixelPerfectEnabled: ${this.pixelPerfectEnabled}`,
            `aabbOnly: ${this.debugAabbOnly}`,
            `visualOffsetY: 0`
          ]
        : []),
      `Up Held: ${this.lastInput.upHeld}`,
      `Up Pressed: ${this.lastInput.upPressedThisFrame}`,
      `Down Held: ${this.lastInput.downHeld}`,
      `Pause Pressed: ${this.lastInput.pausePressedThisFrame}`,
      `Restart Pressed: ${this.lastInput.restartPressedThisFrame}`,
      `Start Pressed: ${this.lastInput.startPressedThisFrame}`,
      `Player y: ${Math.round(this.player.y)}`,
      `Grounded: ${this.player.isGrounded}`,
      `Sliding: ${this.player.isSliding}`,
      `Lives: ${this.lives}`,
      `Invuln: ${this.invulnTimer.toFixed(2)}s`,
      `Flash: ${this.hitFlashTimer.toFixed(2)}s`,
      `Score: ${Math.floor(this.runTimeSeconds)}s`,
      `Best: ${Math.floor(this.sessionBestSeconds)}s`,
      `Speed: ${this.speed.toFixed(0)}`,
      ...(this.visualDebug
        ? [
            `Anim Phase: ${renderState.runCyclePhase.toFixed(2)}`,
            `Scroll: ${scrollSpeed.toFixed(0)}`
          ]
        : []),
      `Ramp: ${(this.difficulty * 100).toFixed(0)}%`,
      `Obstacles: ${this.obstacles.getObstacles().length}`,
      `Next Spawn: ${this.obstacles.getNextSpawnIn().toFixed(2)}s`
    ].join('\n');
  }

  private buildHudData() {
    return {
      timeSeconds: Math.floor(this.runTimeSeconds),
      bestSeconds: Math.floor(this.sessionBestSeconds),
      lives: this.lives,
      rampPercent: Math.round(this.difficulty * 100)
    };
  }

  private buildGameOverStats() {
    return {
      finalSeconds: Math.floor(this.runTimeSeconds),
      bestSeconds: Math.floor(this.sessionBestSeconds),
      obstaclesAvoided: this.obstaclesAvoided
    };
  }

  private beginReadyPrompt() {
    this.readyTimer = this.readyPromptSeconds;
  }

  private updateReadyPrompt(dt: number) {
    if (this.readyTimer <= 0) return;
    this.readyTimer = Math.max(0, this.readyTimer - dt);
    if (this.readyTimer === 0) {
      this.beginCountdown();
    }
  }

  private beginCountdown() {
    this.countdownValue = 3;
    this.countdownTimer = 1;
    this.setState(GameState.COUNTDOWN);
    this.audio.play('countdown');
  }

  private updateCountdown(dt: number) {
    if (this.countdownValue <= 0) return;
    let remaining = dt;
    while (remaining > 0 && this.countdownValue > 0) {
      const step = Math.min(this.countdownTimer, remaining);
      this.countdownTimer = Math.max(0, this.countdownTimer - step);
      remaining -= step;
      if (this.countdownTimer === 0) {
        this.countdownValue -= 1;
        if (this.countdownValue > 0) {
          this.countdownTimer = 1;
          this.audio.play('countdown');
        } else {
          this.setState(GameState.RUNNING);
        }
      }
    }
  }

  private getCountdownText() {
    if (this.countdownValue > 0) {
      return `${this.countdownValue}`;
    }
    return null;
  }

  private startFromOverlay() {
    this.resetGame(GameState.READY_PROMPT);
    this.beginReadyPrompt();
    this.onUserInteraction();
  }

  private isAnyKeyPressed(input: InputSnapshot) {
    return (
      input.upPressedThisFrame ||
      input.upHeld ||
      input.downHeld ||
      input.pausePressedThisFrame ||
      input.restartPressedThisFrame ||
      input.startPressedThisFrame ||
      input.debugPressedThisFrame
    );
  }

  private detectUserInteraction(input: InputSnapshot) {
    if (this.hasUserInteracted) return;
    if (this.isAnyKeyPressed(input)) {
      this.onUserInteraction();
    }
  }

  private onUserInteraction() {
    if (this.hasUserInteracted) return;
    this.hasUserInteracted = true;
    this.audio.unlock();
    this.audio.startMusic();
  }

  private toggleMusic() {
    const nextMuted = !this.audio.isMusicMuted();
    this.audio.setMusicMuted(nextMuted);
    this.ui.setMusicMuted(nextMuted);
    if (!nextMuted) {
      this.onUserInteraction();
    }
  }

  private computeDifficulty() {
    if (this.rampSecondsToMax <= 0) return 1;
    return Math.min(1, Math.max(0, this.runTimeSeconds / this.rampSecondsToMax));
  }

  private computeSpeed() {
    return (
      this.speedBase + (this.speedMax - this.speedBase) * this.difficulty
    );
  }

  private updateObstaclesAvoided() {
    const playerBox = this.player.getBoundingBox();
    for (const obstacle of this.obstacles.getObstacles()) {
      if (!obstacle.passed && obstacle.x + obstacle.width < playerBox.x) {
        obstacle.passed = true;
        this.obstaclesAvoided += 1;
      }
    }
  }

  private returnToStart() {
    this.resetGame(GameState.START);
  }

  private forceGameOver() {
    this.lives = 0;
    this.invulnTimer = 0;
    this.deathTimer = this.deathAnimSeconds;
    this.setState(GameState.GAME_OVER_ANIM);
  }

}
