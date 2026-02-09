type AlphaMask = {
  width: number;
  height: number;
  data: Uint8Array;
};

export class Renderer {
  private static readonly FOOT_ALPHA_THRESHOLD = 32;
  private ctx: CanvasRenderingContext2D;
  private spriteImage: HTMLImageElement | null = null;
  private spriteReady = false;
  private spriteFrameWidth = 0;
  private spriteMasks: Array<AlphaMask | null> = [];
  private spriteMaskHeight = 0;
  private playerBottomPadPx: number | null = null;
  private playerBottomPadStats: { min: number; median: number; max: number } | null = null;
  private playerFrameBottomPadPx: number[] | null = null;
  private obstacleMasks: Partial<Record<'JUMP_OVER' | 'SLIDE_UNDER', AlphaMask>> = {};
  private obstacleBottomPadPx: Partial<Record<'JUMP_OVER' | 'SLIDE_UNDER', number>> = {};
  private debugRenderOffsetX = 0;
  private debugRenderOffsetY = 0;
  private debugFootpoint = false;
  private debugFootpointLogCounter = 0;
  private debugPixelRects:
    | {
        player: { x: number; y: number; width: number; height: number };
        obstacle: { x: number; y: number; width: number; height: number };
      }
    | null = null;
  private bgImages: Record<'beach' | 'jungle' | 'city' | 'space', HTMLImageElement> | null = null;
  private bgReady: Record<'beach' | 'jungle' | 'city' | 'space', boolean> | null = null;
  private obstacleImages: Record<'JUMP_OVER' | 'SLIDE_UNDER', HTMLImageElement> | null = null;
  private obstacleReady: Record<'JUMP_OVER' | 'SLIDE_UNDER', boolean> | null = null;
  private bgScrollX = 0;
  private lastBgTime = 0;
  private activeBiome: 'beach' | 'jungle' | 'city' | 'space' = 'beach';
  private targetBiome: 'beach' | 'jungle' | 'city' | 'space' | null = null;
  private transitionTimer = 0;
  private readonly transitionDuration = 0.6;
  private readonly bgScrollScale = 0.15;
  private readonly spriteYOffset = 0;

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx;
    this.loadSprite();
    this.loadBackgrounds();
    this.loadObstacles();
  }

  private loadSprite() {
    const img = new Image();
    img.onload = () => {
      this.spriteImage = img;
      this.spriteFrameWidth = Math.floor(img.width / 5);
      this.spriteMaskHeight = img.height;
      this.spriteMasks = new Array(5).fill(null);
      if (this.spriteFrameWidth > 0 && this.spriteMaskHeight > 0) {
        const pads: number[] = [];
        for (let i = 0; i < 5; i += 1) {
          const pad = this.getBottomOpaquePadding(img, Renderer.FOOT_ALPHA_THRESHOLD, {
            sx: i * this.spriteFrameWidth,
            sy: 0,
            sw: this.spriteFrameWidth,
            sh: this.spriteMaskHeight
          });
          pads.push(pad);
        }
        const median = this.getMedian(pads);
        const min = Math.min(...pads);
        const max = Math.max(...pads);
        this.playerBottomPadPx = median;
        this.playerBottomPadStats = { min, median, max };
        this.playerFrameBottomPadPx = pads;
        if (import.meta.env.DEV) {
          const spread = max - min;
          if (spread > 20) {
            console.warn(
              `[padding] player spread=${spread}px min=${min} median=${median} max=${max}`
            );
          } else {
            console.log(`[padding] player min=${min} median=${median} max=${max}`);
          }
        }
      }
      this.spriteReady = this.spriteFrameWidth > 0;
    };
    img.src = `${import.meta.env.BASE_URL}assets/player/player_sumo_runner_sprites.png`;
  }

  private loadBackgrounds() {
    const createImage = (src: string) => {
      const img = new Image();
      img.src = src;
      return img;
    };
    this.bgImages = {
      beach: createImage(`${import.meta.env.BASE_URL}assets/backgrounds/bg_beach.png`),
      jungle: createImage(`${import.meta.env.BASE_URL}assets/backgrounds/bg_jungle.png`),
      city: createImage(`${import.meta.env.BASE_URL}assets/backgrounds/bg_city.png`),
      space: createImage(`${import.meta.env.BASE_URL}assets/backgrounds/bg_space.png`)
    };
    this.bgReady = {
      beach: false,
      jungle: false,
      city: false,
      space: false
    };
    for (const [key, img] of Object.entries(this.bgImages)) {
      img.onload = () => {
        if (!this.bgReady) return;
        this.bgReady[key as keyof typeof this.bgReady] = true;
      };
    }
  }

  private loadObstacles() {
    const createImage = (src: string) => {
      const img = new Image();
      img.src = src;
      return img;
    };
    this.obstacleImages = {
      JUMP_OVER: createImage(`${import.meta.env.BASE_URL}assets/obstacles/obstacle_rock.png`),
      SLIDE_UNDER: createImage(`${import.meta.env.BASE_URL}assets/obstacles/obstacle_spear.png`)
    };
    this.obstacleReady = {
      JUMP_OVER: false,
      SLIDE_UNDER: false
    };
    for (const [key, img] of Object.entries(this.obstacleImages)) {
      img.onload = () => {
        if (!this.obstacleReady) return;
        this.obstacleReady[key as keyof typeof this.obstacleReady] = true;
        if (!this.obstacleMasks[key as keyof typeof this.obstacleMasks]) {
          const mask = this.buildMaskFromImage(img, 0, 0, img.width, img.height);
          if (mask) {
            this.obstacleMasks[key as keyof typeof this.obstacleMasks] = mask;
          }
        }
        if (this.obstacleBottomPadPx[key as keyof typeof this.obstacleBottomPadPx] === undefined) {
          const pad = this.getBottomOpaquePadding(img, Renderer.FOOT_ALPHA_THRESHOLD);
          this.obstacleBottomPadPx[key as keyof typeof this.obstacleBottomPadPx] = pad;
          if (import.meta.env.DEV) {
            const label = key === 'JUMP_OVER' ? 'rock' : 'spear';
            console.log(`[padding] ${label}=${pad}`);
          }
        }
      };
    }
  }

  clear() {
    const { canvas } = this.ctx;
    this.ctx.fillStyle = '#1b1b1b';
    this.ctx.fillRect(0, 0, canvas.clientWidth, canvas.clientHeight);
  }

  drawBackground(speed: number, timeSeconds: number, speedBase: number, speedMax: number) {
    const { canvas } = this.ctx;
    const viewWidth = canvas.clientWidth;
    const viewHeight = canvas.clientHeight;
    const clampedTime = Math.max(0, timeSeconds);
    if (clampedTime < this.lastBgTime) {
      this.lastBgTime = clampedTime;
    }
    const dt = Math.max(0, clampedTime - this.lastBgTime);
    this.lastBgTime = clampedTime;
    this.bgScrollX += speed * dt * this.bgScrollScale;

    if (!this.bgImages || !this.bgReady) {
      return;
    }

    const biome = this.getBiomeForSpeed(speed, speedBase, speedMax);
    if (biome !== this.activeBiome && this.targetBiome !== biome) {
      this.targetBiome = biome;
      this.transitionTimer = this.transitionDuration;
    }

    const drawBiome = (name: keyof typeof this.bgReady, alpha: number) => {
      if (!this.bgImages || !this.bgReady) return;
      if (!this.bgReady[name]) return;
      const img = this.bgImages[name];
      const scale = viewHeight / img.height;
      const drawWidth = img.width * scale;
      if (drawWidth <= 0) return;
      const offset = ((this.bgScrollX % drawWidth) + drawWidth) % drawWidth;
      let x = -offset;
      this.ctx.save();
      this.ctx.globalAlpha = alpha;
      while (x < viewWidth) {
        this.ctx.drawImage(img, x, 0, drawWidth, viewHeight);
        x += drawWidth;
      }
      this.ctx.restore();
    };

    if (this.targetBiome && this.transitionTimer > 0) {
      const progress = 1 - this.transitionTimer / this.transitionDuration;
      drawBiome(this.activeBiome, 1 - progress);
      drawBiome(this.targetBiome, progress);
      this.transitionTimer = Math.max(0, this.transitionTimer - dt);
      if (this.transitionTimer === 0) {
        this.activeBiome = this.targetBiome;
        this.targetBiome = null;
      }
      return;
    }

    drawBiome(this.activeBiome, 1);
  }

  drawGround(y: number) {
    this.ctx.strokeStyle = '#3b3b3b';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.moveTo(0, y);
    this.ctx.lineTo(this.ctx.canvas.clientWidth, y);
    this.ctx.stroke();
  }

  drawPlayer(
    x: number,
    y: number,
    width: number,
    groundY: number,
    visualGroundY: number,
    standingHeight: number,
    renderState: {
      runCyclePhase: number;
      landingTimer: number;
      landingDuration: number;
      isSliding: boolean;
      isGrounded: boolean;
    },
    renderVisible: boolean,
    invulnerable: boolean,
    deathProgress?: number
  ) {
    if (!renderVisible) return;
    this.ctx.save();
    if (invulnerable) {
      this.ctx.globalAlpha = 0.6;
    }
    let drawX = x;
    let drawY = y;
    if (deathProgress !== undefined) {
      const clamped = Math.max(0, Math.min(1, deathProgress));
      const fall = clamped * 42;
      const spin = clamped * 0.2;
      this.ctx.globalAlpha *= 1 - clamped * 0.7;
      this.ctx.translate(x + width * 0.5, drawY + standingHeight * 0.5 + fall);
      this.ctx.rotate(spin);
      drawX = -width * 0.5;
      drawY = -standingHeight * 0.5;
    }

    const visualWidth = width;
    const visualHeight = standingHeight;
    const visualX = drawX;
    const visualY = drawY + this.spriteYOffset;
    const shadowAlpha = renderState.isGrounded ? 0.22 : 0.12;
    const shadowWidth = visualWidth * (renderState.isGrounded ? 0.55 : 0.45);
    const shadowHeight = visualHeight * 0.08;
    this.ctx.save();
    this.ctx.globalAlpha *= shadowAlpha;
    this.ctx.fillStyle = '#000000';
    this.ctx.beginPath();
    this.ctx.ellipse(
      visualX + visualWidth * 0.5,
      visualGroundY + 2,
      shadowWidth * 0.5,
      shadowHeight * 0.5,
      0,
      0,
      Math.PI * 2
    );
    this.ctx.fill();
    this.ctx.restore();

    if (this.spriteReady && this.spriteImage) {
      const frameIndex = this.getSpriteFrameIndex(renderState);
      const sw = this.spriteFrameWidth;
      const sh = this.spriteImage.height;
      const sxBase = frameIndex * sw;
      const scale = Math.min(visualWidth / sw, visualHeight / sh);
      const drawWidth = sw * scale;
      const drawHeight = sh * scale;
      const alignedX = visualX + (visualWidth - drawWidth) * 0.5;
      const framePad =
        this.playerFrameBottomPadPx && this.playerFrameBottomPadPx[frameIndex] !== undefined
          ? this.playerFrameBottomPadPx[frameIndex]
          : this.playerBottomPadPx ?? 0;
      const opaqueBottom = Math.max(0, (sh - framePad) * scale);
      const bottomY = visualY + visualHeight;
      const bottomOffset = bottomY - groundY;
      const alignedY = visualGroundY + bottomOffset - opaqueBottom;
      if (import.meta.env.DEV && this.debugFootpoint) {
        const footpointY = alignedY + opaqueBottom;
        const footpointX = alignedX + drawWidth * 0.5;
        this.ctx.save();
        this.ctx.fillStyle = '#00e5ff';
        this.ctx.beginPath();
        this.ctx.arc(footpointX, footpointY, 3, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.restore();
        this.debugFootpointLogCounter += 1;
        if (this.debugFootpointLogCounter % 30 === 0) {
          console.log('[footpoint]', {
            frameIndex,
            framePad,
            spriteHeight: sh,
            opaqueBottom: Math.round(opaqueBottom),
            alignedY: Math.round(alignedY),
            footpointY: Math.round(footpointY),
            visualGroundY: Math.round(visualGroundY)
          });
        }
      }
      const sx = sxBase;
      const sy = 0;
      this.ctx.drawImage(
        this.spriteImage,
        sx,
        sy,
        sw,
        sh,
        alignedX,
        alignedY,
        drawWidth,
        drawHeight
      );
      if (import.meta.env.DEV) {
        this.drawDebugTick(visualX + visualWidth * 0.5, visualGroundY, '#ff3b30');
        this.drawDebugTick(visualX + visualWidth * 0.5, visualY + visualHeight, '#ffb000');
      }
      this.ctx.restore();
      return;
    }
    const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
    const baseX = visualX;
    const baseY = visualY;
    const baseWidth = visualWidth;
    const baseHeight = visualHeight;
    const phase = renderState.runCyclePhase;
    const landingT = renderState.landingDuration > 0 ? renderState.landingTimer / renderState.landingDuration : 0;
    const squash = clamp(landingT, 0, 1) * 0.12;
    const squashScale = 1 - squash;
    const squashOffset = baseHeight * (1 - squashScale);

    const bodyBob =
      renderState.isGrounded && !renderState.isSliding ? Math.sin(phase * 2) * baseHeight * 0.02 : 0;
    const baseYPos = baseY + squashOffset + bodyBob;

    const isJumping = !renderState.isGrounded;
    const isSliding = renderState.isSliding;

    const bodyHeight = isSliding ? baseHeight * 0.5 : isJumping ? baseHeight * 0.58 : baseHeight * 0.62;
    const bodyWidth = baseWidth * 0.68;
    const bodyX = baseX + (baseWidth - bodyWidth) * 0.5;
    const bodyY = baseYPos + (baseHeight - bodyHeight) * (isSliding ? 0.5 : 0.2);

    const headRadius = baseWidth * 0.18;
    let headCenterY = bodyY - headRadius * 0.55;
    headCenterY = clamp(headCenterY, baseY + headRadius, baseY + baseHeight - headRadius);

    this.ctx.fillStyle = '#f7c24d';
    this.ctx.beginPath();
    this.ctx.arc(baseX + baseWidth * 0.5, headCenterY, headRadius, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.fillStyle = '#f2a93b';
    this.ctx.fillRect(bodyX, bodyY, bodyWidth, bodyHeight * squashScale);

    const limbColor = '#d9892b';
    this.ctx.fillStyle = limbColor;

    const armWidth = baseWidth * 0.16;
    const armHeight = baseHeight * 0.18 * squashScale;
    let armY = bodyY + bodyHeight * 0.1;
    let leftArmX = baseX + baseWidth * 0.08;
    let rightArmX = baseX + baseWidth * 0.76;

    if (isSliding) {
      armY = baseY + baseHeight * 0.62;
      leftArmX = baseX + baseWidth * 0.14;
      rightArmX = baseX + baseWidth * 0.7;
    } else if (isJumping) {
      armY = baseY + baseHeight * 0.1;
    } else {
      const armSwing = Math.sin(phase) * baseWidth * 0.04;
      leftArmX += armSwing;
      rightArmX -= armSwing;
    }

    leftArmX = clamp(leftArmX, baseX, baseX + baseWidth - armWidth);
    rightArmX = clamp(rightArmX, baseX, baseX + baseWidth - armWidth);
    armY = clamp(armY, baseY, baseY + baseHeight - armHeight);
    this.ctx.fillRect(leftArmX, armY, armWidth, armHeight);
    this.ctx.fillRect(rightArmX, armY, armWidth, armHeight);

    const legWidth = baseWidth * 0.18;
    const legHeight = baseHeight * 0.2 * squashScale;
    let legY = baseY + baseHeight - legHeight;
    let leftLegX = baseX + baseWidth * 0.1;
    let rightLegX = baseX + baseWidth * 0.72;

    if (isSliding) {
      legY = baseY + baseHeight * 0.75;
      leftLegX = baseX + baseWidth * 0.06;
      rightLegX = baseX + baseWidth * 0.76;
    } else if (isJumping) {
      legY = baseY + baseHeight * 0.72;
      leftLegX = baseX + baseWidth * 0.02;
      rightLegX = baseX + baseWidth * 0.8;
    } else {
      const legSwing = Math.sin(phase) * baseWidth * 0.08;
      leftLegX -= legSwing;
      rightLegX += legSwing;
    }

    leftLegX = clamp(leftLegX, baseX, baseX + baseWidth - legWidth);
    rightLegX = clamp(rightLegX, baseX, baseX + baseWidth - legWidth);
    legY = clamp(legY, baseY, baseY + baseHeight - legHeight);
    this.ctx.fillRect(leftLegX, legY, legWidth, legHeight);
    this.ctx.fillRect(rightLegX, legY, legWidth, legHeight);
    if (import.meta.env.DEV) {
      this.drawDebugTick(visualX + visualWidth * 0.5, visualGroundY, '#ff3b30');
      this.drawDebugTick(visualX + visualWidth * 0.5, visualY + visualHeight, '#ffb000');
    }
    this.ctx.restore();
  }

  drawObstacle(
    x: number,
    y: number,
    width: number,
    height: number,
    groundY: number,
    visualGroundY: number,
    type: 'JUMP_OVER' | 'SLIDE_UNDER'
  ) {
    if (this.obstacleImages && this.obstacleReady && this.obstacleReady[type]) {
      const img = this.obstacleImages[type];
      const scale = Math.min(width / img.width, height / img.height);
      const drawWidth = img.width * scale;
      const drawHeight = img.height * scale;
      const drawX = x + (width - drawWidth) * 0.5;
      const bottomPad = this.obstacleBottomPadPx[type] ?? 0;
      const opaqueBottom = Math.max(0, (img.height - bottomPad) * scale);
      const bottomY = y + height;
      const bottomOffset = bottomY - groundY;
      const drawY = visualGroundY + bottomOffset - opaqueBottom;
      this.ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
      if (import.meta.env.DEV) {
        this.drawDebugTick(drawX + drawWidth * 0.5, visualGroundY, '#ff3b30');
        this.drawDebugTick(drawX + drawWidth * 0.5, y + height, '#4cd964');
      }
      return;
    }
    this.ctx.fillStyle = type === 'JUMP_OVER' ? '#5dd39e' : '#5fa8ff';
    this.ctx.fillRect(x, y, width, height);
    if (import.meta.env.DEV) {
      this.drawDebugTick(x + width * 0.5, visualGroundY, '#ff3b30');
      this.drawDebugTick(x + width * 0.5, y + height, '#4cd964');
    }
  }

  private drawDebugTick(x: number, y: number, color: string) {
    this.ctx.save();
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    this.ctx.moveTo(x - 6, y);
    this.ctx.lineTo(x + 6, y);
    this.ctx.stroke();
    this.ctx.restore();
  }

  drawDebugBox(x: number, y: number, width: number, height: number, color: string) {
    this.ctx.save();
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(x, y, width, height);
    this.ctx.restore();
  }

  drawDebugLine(y: number, color: string) {
    this.ctx.save();
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    this.ctx.moveTo(0, y);
    this.ctx.lineTo(this.ctx.canvas.clientWidth, y);
    this.ctx.stroke();
    this.ctx.restore();
  }

  drawDebugLabeledRect(x: number, y: number, width: number, height: number, color: string, label: string) {
    this.ctx.save();
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(x, y, width, height);
    this.ctx.fillStyle = color;
    this.ctx.font = '12px monospace';
    this.ctx.fillText(label, x + 2, y - 4);
    this.ctx.restore();
  }

  drawPixelPerfectDebugRects() {
    if (!this.debugPixelRects) return;
    const { player, obstacle } = this.debugPixelRects;
    const ox = this.debugRenderOffsetX;
    const oy = this.debugRenderOffsetY;
    this.drawDebugLabeledRect(
      player.x + ox,
      player.y + oy,
      player.width,
      player.height,
      '#ff9500',
      'playerDraw'
    );
    this.drawDebugLabeledRect(
      obstacle.x + ox,
      obstacle.y + oy,
      obstacle.width,
      obstacle.height,
      '#34c759',
      'obstacleDraw'
    );
  }

  setDebugRenderOffset(x: number, y: number) {
    this.debugRenderOffsetX = x;
    this.debugRenderOffsetY = y;
  }

  setFootpointDebug(enabled: boolean) {
    this.debugFootpoint = enabled;
  }
  pixelPerfectHit(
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
  ): boolean | null {
    if (!this.spriteReady || !this.spriteImage || !this.spriteFrameWidth) return null;
    if (!this.obstacleImages || !this.obstacleReady || !this.obstacleReady[type]) return null;
    const playerMask = this.getSpriteMask(this.getSpriteFrameIndex(renderState));
    const obstacleMask = this.getObstacleMask(type);
    if (!playerMask || !obstacleMask) return null;

    const playerDraw = this.getSpriteDrawRect(
      {
        x: playerRect.x,
        y: playerRect.y + yOffset,
        width: playerRect.width,
        height: playerRect.height
      },
      this.spriteFrameWidth,
      this.spriteMaskHeight,
      this.playerBottomPadPx ?? 0
    );
    const obstacleDraw = this.getSpriteDrawRect(
      {
        x: obstacleRect.x,
        y: obstacleRect.y + yOffset,
        width: obstacleRect.width,
        height: obstacleRect.height
      },
      obstacleMask.width,
      obstacleMask.height,
      this.obstacleBottomPadPx[type] ?? 0
    );
    if (import.meta.env.DEV) {
      const playerCenter = playerDraw.x + playerDraw.width * 0.5;
      const obstacleCenter = obstacleDraw.x + obstacleDraw.width * 0.5;
      if (Math.abs(playerCenter - obstacleCenter) < 200) {
        this.debugPixelRects = { player: playerDraw, obstacle: obstacleDraw };
      }
    }
    return this.pixelPerfectOverlap(playerDraw, playerMask, obstacleDraw, obstacleMask);
  }

  private getSpriteDrawRect(
    rect: { x: number; y: number; width: number; height: number },
    sourceWidth: number,
    sourceHeight: number,
    bottomPadPx: number
  ) {
    const scale = Math.min(rect.width / sourceWidth, rect.height / sourceHeight);
    const drawWidth = sourceWidth * scale;
    const drawHeight = sourceHeight * scale;
    const drawX = rect.x + (rect.width - drawWidth) * 0.5;
    const opaqueBottom = Math.max(0, (sourceHeight - bottomPadPx) * scale);
    const bottomY = rect.y + rect.height;
    const drawY = bottomY - opaqueBottom;
    return { x: drawX, y: drawY, width: drawWidth, height: drawHeight };
  }

  private getBottomOpaquePadding(
    img: HTMLImageElement,
    alphaThreshold: number,
    frame?: { sx: number; sy: number; sw: number; sh: number }
  ) {
    const sx = frame?.sx ?? 0;
    const sy = frame?.sy ?? 0;
    const sw = frame?.sw ?? img.width;
    const sh = frame?.sh ?? img.height;
    if (!sw || !sh) return 0;
    const canvas = document.createElement('canvas');
    canvas.width = sw;
    canvas.height = sh;
    const ctx = canvas.getContext('2d');
    if (!ctx) return 0;
    ctx.clearRect(0, 0, sw, sh);
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
    const data = ctx.getImageData(0, 0, sw, sh).data;
    for (let y = sh - 1; y >= 0; y -= 1) {
      const rowStart = y * sw * 4;
      for (let x = 0; x < sw; x += 1) {
        if (data[rowStart + x * 4 + 3] > alphaThreshold) {
          return sh - 1 - y;
        }
      }
    }
    return sh;
  }

  private getMedian(values: number[]) {
    if (values.length === 0) return 0;
    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    if (sorted.length % 2 === 1) return sorted[mid];
    return Math.round((sorted[mid - 1] + sorted[mid]) / 2);
  }

  private getSpriteMask(frameIndex: number) {
    if (frameIndex < 0 || frameIndex >= 5) return null;
    if (this.spriteMasks[frameIndex]) return this.spriteMasks[frameIndex];
    if (!this.spriteImage || !this.spriteFrameWidth) return null;
    const mask = this.buildMaskFromImage(
      this.spriteImage,
      frameIndex * this.spriteFrameWidth,
      0,
      this.spriteFrameWidth,
      this.spriteMaskHeight
    );
    this.spriteMasks[frameIndex] = mask;
    return mask;
  }

  private getObstacleMask(type: 'JUMP_OVER' | 'SLIDE_UNDER') {
    return this.obstacleMasks[type] || null;
  }

  private buildMaskFromImage(
    image: HTMLImageElement,
    sx: number,
    sy: number,
    sw: number,
    sh: number
  ) {
    if (!sw || !sh) return null;
    const canvas = document.createElement('canvas');
    canvas.width = sw;
    canvas.height = sh;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.clearRect(0, 0, sw, sh);
    ctx.drawImage(image, sx, sy, sw, sh, 0, 0, sw, sh);
    const data = ctx.getImageData(0, 0, sw, sh).data;
    const mask = new Uint8Array(sw * sh);
    for (let i = 0, j = 0; i < data.length; i += 4, j += 1) {
      mask[j] = data[i + 3] > 10 ? 1 : 0;
    }
    return { width: sw, height: sh, data: mask };
  }

  private pixelPerfectOverlap(
    a: { x: number; y: number; width: number; height: number },
    aMask: AlphaMask,
    b: { x: number; y: number; width: number; height: number },
    bMask: AlphaMask
  ) {
    const aWidth = aMask.width;
    const aHeight = aMask.height;
    const bWidth = bMask.width;
    const bHeight = bMask.height;
    if (!aWidth || !aHeight || !bWidth || !bHeight) return false;

    const xStart = Math.max(a.x, b.x);
    const xEnd = Math.min(a.x + a.width, b.x + b.width);
    const yStart = Math.max(a.y, b.y);
    const yEnd = Math.min(a.y + a.height, b.y + b.height);
    if (xStart >= xEnd || yStart >= yEnd) return false;

    const axScale = aWidth / a.width;
    const ayScale = aHeight / a.height;
    const bxScale = bWidth / b.width;
    const byScale = bHeight / b.height;

    for (let y = Math.floor(yStart); y < Math.ceil(yEnd); y += 1) {
      const ay = Math.floor((y - a.y) * ayScale);
      const by = Math.floor((y - b.y) * byScale);
      if (ay < 0 || ay >= aHeight || by < 0 || by >= bHeight) continue;
      const aRow = ay * aWidth;
      const bRow = by * bWidth;
      for (let x = Math.floor(xStart); x < Math.ceil(xEnd); x += 1) {
        const ax = Math.floor((x - a.x) * axScale);
        const bx = Math.floor((x - b.x) * bxScale);
        if (ax < 0 || ax >= aWidth || bx < 0 || bx >= bWidth) continue;
        if (aMask.data[aRow + ax] && bMask.data[bRow + bx]) {
          return true;
        }
      }
    }
    return false;
  }


  private getSpriteFrameIndex(renderState: {
    runCyclePhase: number;
    landingTimer: number;
    landingDuration: number;
    isSliding: boolean;
    isGrounded: boolean;
  }) {
    if (renderState.isSliding) return 4;
    if (!renderState.isGrounded) return 3;
    if (renderState.landingTimer > 0) return 2;
    const cycle = renderState.runCyclePhase % (Math.PI * 2);
    return cycle < Math.PI ? 0 : 1;
  }

  private getBiomeForSpeed(speed: number, speedBase: number, speedMax: number) {
    const denom = Math.max(1, speedMax - speedBase);
    const t = Math.max(0, Math.min(1, (speed - speedBase) / denom));
    const jungleAt = 0.53;
    const cityAt = 0.77;
    const spaceAt = 1.0;
    if (t < jungleAt) return 'beach';
    if (t < cityAt) return 'jungle';
    if (t < spaceAt) return 'city';
    return 'space';
  }

}
