export enum ObstacleType {
  JUMP_OVER = 'JUMP_OVER',
  SLIDE_UNDER = 'SLIDE_UNDER'
}

export type Obstacle = {
  x: number;
  y: number;
  width: number;
  height: number;
  type: ObstacleType;
  passed?: boolean;
};

type ObstacleConfig = {
  maxObstacles: number;
  minGapSeconds: number;
  maxGapSeconds: number;
};

const DEBUG = import.meta.env.DEV;

export class ObstacleManager {
  private readonly obstacles: Obstacle[] = [];
  private readonly canvasWidth: number;
  private readonly groundY: number;
  private readonly config: ObstacleConfig = {
    maxObstacles: 4,
    minGapSeconds: 0.8,
    maxGapSeconds: 1.6
  };
  private nextSpawnIn = 0;

  constructor(canvasWidth: number, groundY: number) {
    this.canvasWidth = canvasWidth;
    this.groundY = groundY;
    this.resetSpawnTimer(0);
  }

  update(dt: number, speed: number, difficulty: number) {
    this.nextSpawnIn -= dt;

    for (const obstacle of this.obstacles) {
      obstacle.x -= speed * dt;
    }

    for (let i = this.obstacles.length - 1; i >= 0; i -= 1) {
      const obstacle = this.obstacles[i];
      if (obstacle.x + obstacle.width < 0) {
        if (DEBUG) {
          console.log('[obstacle] removed', {
            type: obstacle.type,
            x: obstacle.x.toFixed(1)
          });
        }
        this.obstacles.splice(i, 1);
      }
    }

    if (this.canSpawn()) {
      this.spawn();
      this.resetSpawnTimer(difficulty);
    }
  }

  getObstacles(): readonly Obstacle[] {
    return this.obstacles;
  }

  getNextSpawnIn(): number {
    return Math.max(0, this.nextSpawnIn);
  }

  getMinGapSeconds(): number {
    return this.config.minGapSeconds;
  }

  getMaxObstacles(): number {
    return this.config.maxObstacles;
  }

  reset(difficulty = 0) {
    this.obstacles.length = 0;
    this.resetSpawnTimer(difficulty);
  }

  private canSpawn() {
    return this.obstacles.length < this.config.maxObstacles && this.nextSpawnIn <= 0;
  }

  private resetSpawnTimer(difficulty: number) {
    const gapBase =
      this.config.maxGapSeconds -
      (this.config.maxGapSeconds - this.config.minGapSeconds) * difficulty;
    const jitter = 0.2 + Math.random() * 0.4;
    this.nextSpawnIn = Math.max(this.config.minGapSeconds, gapBase + jitter);
  }

  private spawn() {
    const type = Math.random() < 0.5 ? ObstacleType.JUMP_OVER : ObstacleType.SLIDE_UNDER;
    const x = this.canvasWidth + 24;
    if (type === ObstacleType.JUMP_OVER) {
      const width = 198;
      const height = 136;
      const y = this.groundY - height;
      this.obstacles.push({ x, y, width, height, type });
      if (DEBUG) {
        console.assert(
          Math.abs(y + height - this.groundY) < 1,
          'Rock baseline mismatch'
        );
      }
      if (DEBUG) {
        console.log('[obstacle] spawned', { type, x, y });
      }
      return;
    }

    const width = 270;
    const height = 108;
    const playerStandingHeight = 270;
    const spearClearance = playerStandingHeight * 0.55;
    const bottom = this.groundY - spearClearance;
    const y = bottom - height;
    this.obstacles.push({ x, y, width, height, type });
    if (DEBUG) {
      console.log('[obstacle] spawned', { type, x, y });
    }
  }
}
