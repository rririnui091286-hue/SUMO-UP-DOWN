import type { InputSnapshot } from '../input/Input';

export type PlayerBounds = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export class Player {
  x: number;
  y: number;
  vy: number;
  width: number;
  height: number;
  isGrounded: boolean;
  isSliding: boolean;
  jumpHoldTimer: number;
  jumpBufferTimer: number;

  readonly gravity = 3240;
  readonly jumpVelocity = -3507;
  readonly jumpHoldAcceleration = -8100;
  readonly maxJumpHoldTime = 0.5;
  readonly jumpBufferMax = 0.12;
  readonly jumpOverObstacleHeight = 136;
  readonly jumpOverClearance = 46;
  readonly slideHeight = 126;
  readonly standingHeight = 270;
  readonly slideDuration = 1.5;
  readonly landingDuration = 0.12;
  readonly runCycleRate = 8;

  private readonly groundY: number;
  private readonly maxJumpApexY: number;
  private readonly slideHeadOffset: number;
  private slideTimer: number;
  private runCyclePhase: number;
  private landingTimer: number;
  private runSpeedScale: number;

  constructor(groundY: number) {
    this.groundY = groundY;
    this.maxJumpApexY =
      this.groundY -
      this.jumpOverObstacleHeight -
      this.standingHeight -
      this.jumpOverClearance;
    this.slideHeadOffset = this.standingHeight - this.slideHeight;
    this.x = 80;
    this.width = 162;
    this.height = this.standingHeight;
    this.y = this.groundY - this.height;
    this.vy = 0;
    this.isGrounded = true;
    this.isSliding = false;
    this.jumpHoldTimer = 0;
    this.jumpBufferTimer = 0;
    this.slideTimer = 0;
    this.runCyclePhase = 0;
    this.landingTimer = 0;
    this.runSpeedScale = 1;
  }

  update(dt: number, input: InputSnapshot) {
    let jumped = false;
    const wasSliding = this.isSliding;
    const wasGrounded = this.isGrounded;

    if (input.upPressedThisFrame) {
      this.jumpBufferTimer = this.jumpBufferMax;
    }
    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    const shouldStartSlide = input.downHeld && this.isGrounded && !this.isSliding;

    if (shouldStartSlide) {
      this.isSliding = true;
      this.slideTimer = this.slideDuration;
    }

    if (this.isSliding) {
      this.slideTimer = Math.max(0, this.slideTimer - dt);
      if (input.upPressedThisFrame && this.isGrounded) {
        this.isSliding = false;
        this.slideTimer = 0;
        this.startJump();
        this.jumpBufferTimer = 0;
        jumped = true;
      } else if (!input.downHeld || !this.isGrounded || this.slideTimer <= 0) {
        this.isSliding = false;
      }
    }

    this.height = this.standingHeight;
    if (wasSliding !== this.isSliding && this.isGrounded) {
      this.y = this.groundY - this.height;
    }

    if (this.isGrounded && this.jumpBufferTimer > 0) {
      this.startJump();
      this.jumpBufferTimer = 0;
      jumped = true;
    }

    if (!input.upHeld) {
      this.jumpHoldTimer = 0;
    }

    if (!this.isGrounded && input.upHeld && this.jumpHoldTimer > 0) {
      this.vy += this.jumpHoldAcceleration * dt;
      this.jumpHoldTimer = Math.max(0, this.jumpHoldTimer - dt);
    }

    this.vy += this.gravity * dt;
    this.y += this.vy * dt;

    if (this.y < this.maxJumpApexY) {
      this.y = this.maxJumpApexY;
      this.vy = Math.max(0, this.vy);
    }

    const bottom = this.y + this.height;
    if (bottom >= this.groundY) {
      this.y = this.groundY - this.height;
      this.vy = 0;
      const wasAirborne = !this.isGrounded;
      this.isGrounded = true;
      if (wasAirborne && this.jumpBufferTimer > 0) {
        this.startJump();
        this.jumpBufferTimer = 0;
        jumped = true;
      }
      if (wasAirborne) {
        this.landingTimer = this.landingDuration;
      }
    }

    if (this.isGrounded && !this.isSliding) {
      const speedScale = Math.max(0.4, this.runSpeedScale);
      this.runCyclePhase += dt * this.runCycleRate * speedScale;
      if (this.runCyclePhase > Math.PI * 2) {
        this.runCyclePhase -= Math.PI * 2;
      }
    } else if (!this.isGrounded && wasGrounded) {
      this.runCyclePhase = 0;
    }

    if (this.landingTimer > 0) {
      this.landingTimer = Math.max(0, this.landingTimer - dt);
    }

    const slideStarted = this.isSliding && !wasSliding;
    return { jumped, slideStarted };
  }

  getBoundingBox(): PlayerBounds {
    if (this.isSliding) {
      return {
        x: this.x,
        y: this.y + this.slideHeadOffset,
        width: this.width,
        height: this.standingHeight - this.slideHeadOffset
      };
    }
    return {
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height
    };
  }

  reset() {
    this.height = this.standingHeight;
    this.y = this.groundY - this.height;
    this.vy = 0;
    this.isGrounded = true;
    this.isSliding = false;
    this.jumpHoldTimer = 0;
    this.jumpBufferTimer = 0;
    this.slideTimer = 0;
    this.runCyclePhase = 0;
    this.landingTimer = 0;
    this.runSpeedScale = 1;
  }

  private startJump() {
    this.vy = this.jumpVelocity;
    this.isGrounded = false;
    this.jumpHoldTimer = this.maxJumpHoldTime;
  }

  setRunSpeedScale(scale: number) {
    this.runSpeedScale = scale;
  }

  getRenderState() {
    return {
      runCyclePhase: this.runCyclePhase,
      landingTimer: this.landingTimer,
      landingDuration: this.landingDuration,
      isSliding: this.isSliding,
      isGrounded: this.isGrounded
    };
  }
}
