import { GameState } from '../game/state';

export class UI {
  private overlayRoot: HTMLElement;
  private hudRoot: HTMLElement;
  private debugTextEl: HTMLDivElement;
  private hudTextEl: HTMLDivElement;
  private hudTimeEl: HTMLDivElement;
  private hudBestEl: HTMLDivElement;
  private hudLivesEl: HTMLDivElement;
  private hudMuteButtonEl: HTMLButtonElement;
  private hudBarFillEl: HTMLDivElement;
  private overlayMessageEl: HTMLDivElement;
  private splashOverlayEl: HTMLDivElement;
  private startOverlayEl: HTMLDivElement;
  private gameOverOverlayEl: HTMLDivElement;
  private gameOverScoreEl: HTMLDivElement;
  private gameOverBestEl: HTMLDivElement;
  private gameOverAvoidedEl: HTMLDivElement;
  private pauseOverlayEl: HTMLDivElement;
  private pauseButtonEl: HTMLButtonElement;
  private debugVisible = false;
  private lastState: GameState | null = null;
  private hudFadeTimeout: number | null = null;
  private resumeHandler: (() => void) | null = null;
  private startHandler: (() => void) | null = null;
  private restartHandler: (() => void) | null = null;
  private muteHandler: (() => void) | null = null;

  constructor(overlayRoot: HTMLElement, hudRoot: HTMLElement) {
    this.overlayRoot = overlayRoot;
    this.hudRoot = hudRoot;
    this.overlayRoot.textContent = '';
    this.hudRoot.textContent = '';

    this.debugTextEl = document.createElement('div');
    this.debugTextEl.id = 'debug';

    this.hudTextEl = document.createElement('div');
    this.hudTextEl.id = 'hud';

    const hudHeader = document.createElement('div');
    hudHeader.className = 'hud-header';

    this.hudTimeEl = document.createElement('div');
    this.hudTimeEl.className = 'hud-time';

    this.hudBestEl = document.createElement('div');
    this.hudBestEl.className = 'hud-best';

    this.hudLivesEl = document.createElement('div');
    this.hudLivesEl.className = 'hud-lives';

    this.hudMuteButtonEl = document.createElement('button');
    this.hudMuteButtonEl.type = 'button';
    this.hudMuteButtonEl.className = 'hud-mute';
    this.hudMuteButtonEl.textContent = 'Music: On';
    this.hudMuteButtonEl.addEventListener('click', () => {
      if (this.muteHandler) this.muteHandler();
    });

    hudHeader.append(this.hudTimeEl, this.hudBestEl, this.hudLivesEl, this.hudMuteButtonEl);

    const hudBar = document.createElement('div');
    hudBar.className = 'hud-bar';
    this.hudBarFillEl = document.createElement('div');
    this.hudBarFillEl.className = 'hud-bar__fill';
    hudBar.append(this.hudBarFillEl);

    this.hudTextEl.append(hudHeader, hudBar);

    this.overlayMessageEl = document.createElement('div');
    this.overlayMessageEl.style.position = 'absolute';
    this.overlayMessageEl.style.inset = '0';
    this.overlayMessageEl.style.display = 'none';
    this.overlayMessageEl.style.alignItems = 'center';
    this.overlayMessageEl.style.justifyContent = 'center';
    this.overlayMessageEl.style.fontSize = '32px';
    this.overlayMessageEl.style.fontWeight = '700';
    this.overlayMessageEl.style.color = '#f5f5f5';
    this.overlayMessageEl.style.textTransform = 'uppercase';
    this.overlayMessageEl.style.letterSpacing = '0.08em';
    this.overlayMessageEl.style.textAlign = 'center';
    this.overlayMessageEl.style.background = 'rgba(0, 0, 0, 0.35)';
    this.overlayMessageEl.style.pointerEvents = 'none';

    this.splashOverlayEl = document.createElement('div');
    this.splashOverlayEl.style.position = 'absolute';
    this.splashOverlayEl.style.inset = '0';
    this.splashOverlayEl.style.display = 'none';
    this.splashOverlayEl.style.alignItems = 'center';
    this.splashOverlayEl.style.justifyContent = 'center';
    this.splashOverlayEl.style.flexDirection = 'column';
    this.splashOverlayEl.style.gap = '12px';
    this.splashOverlayEl.style.background = 'rgba(0, 0, 0, 0.6)';
    this.splashOverlayEl.style.color = '#f8f8f8';
    this.splashOverlayEl.style.textAlign = 'center';
    this.splashOverlayEl.style.pointerEvents = 'none';

    const splashTitle = document.createElement('div');
    splashTitle.textContent = 'Endless Runner';
    splashTitle.style.fontSize = '40px';
    splashTitle.style.fontWeight = '800';
    splashTitle.style.letterSpacing = '0.08em';
    splashTitle.style.textTransform = 'uppercase';

    const splashHint = document.createElement('div');
    splashHint.textContent = 'Press any key to continue';
    splashHint.style.fontSize = '16px';
    splashHint.style.opacity = '0.8';
    splashHint.style.letterSpacing = '0.04em';

    this.splashOverlayEl.append(splashTitle, splashHint);

    this.startOverlayEl = document.createElement('div');
    this.startOverlayEl.style.position = 'absolute';
    this.startOverlayEl.style.inset = '0';
    this.startOverlayEl.style.display = 'none';
    this.startOverlayEl.style.alignItems = 'center';
    this.startOverlayEl.style.justifyContent = 'center';
    this.startOverlayEl.style.flexDirection = 'column';
    this.startOverlayEl.style.gap = '18px';
    this.startOverlayEl.style.background = 'rgba(0, 0, 0, 0.55)';
    this.startOverlayEl.style.color = '#f5f5f5';
    this.startOverlayEl.style.textAlign = 'center';

    const startPanel = document.createElement('div');
    startPanel.style.display = 'flex';
    startPanel.style.flexDirection = 'column';
    startPanel.style.alignItems = 'center';
    startPanel.style.gap = '10px';
    startPanel.style.padding = '22px 28px';
    startPanel.style.borderRadius = '12px';
    startPanel.style.background = 'rgba(0, 0, 0, 0.45)';
    startPanel.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.35)';

    const startTitle = document.createElement('div');
    startTitle.textContent = 'Ready to Run?';
    startTitle.style.fontSize = '28px';
    startTitle.style.fontWeight = '700';
    startTitle.style.letterSpacing = '0.04em';

    const startObjective = document.createElement('div');
    startObjective.textContent = 'Survive as long as possible.';
    startObjective.style.fontSize = '16px';
    startObjective.style.opacity = '0.85';

    const startControls = document.createElement('div');
    startControls.style.fontSize = '14px';
    startControls.style.opacity = '0.85';
    startControls.textContent = 'Jump: Up • Slide: Down • Pause: P';

    const startButton = document.createElement('button');
    startButton.type = 'button';
    startButton.textContent = 'Start';
    startButton.style.marginTop = '6px';
    startButton.style.padding = '10px 24px';
    startButton.style.borderRadius = '999px';
    startButton.style.border = '1px solid rgba(255, 255, 255, 0.4)';
    startButton.style.background = 'rgba(255, 255, 255, 0.15)';
    startButton.style.color = '#f5f5f5';
    startButton.style.fontSize = '15px';
    startButton.style.fontWeight = '600';
    startButton.style.cursor = 'pointer';
    startButton.addEventListener('click', () => {
      if (this.startHandler) this.startHandler();
    });

    startPanel.append(startTitle, startObjective, startControls, startButton);
    this.startOverlayEl.append(startPanel);

    this.gameOverOverlayEl = document.createElement('div');
    this.gameOverOverlayEl.style.position = 'absolute';
    this.gameOverOverlayEl.style.inset = '0';
    this.gameOverOverlayEl.style.display = 'none';
    this.gameOverOverlayEl.style.alignItems = 'center';
    this.gameOverOverlayEl.style.justifyContent = 'center';
    this.gameOverOverlayEl.style.flexDirection = 'column';
    this.gameOverOverlayEl.style.background = 'rgba(0, 0, 0, 0.6)';
    this.gameOverOverlayEl.style.color = '#f5f5f5';

    const gameOverPanel = document.createElement('div');
    gameOverPanel.style.display = 'flex';
    gameOverPanel.style.flexDirection = 'column';
    gameOverPanel.style.alignItems = 'center';
    gameOverPanel.style.gap = '10px';
    gameOverPanel.style.padding = '22px 28px';
    gameOverPanel.style.borderRadius = '12px';
    gameOverPanel.style.background = 'rgba(0, 0, 0, 0.45)';
    gameOverPanel.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.35)';

    const gameOverTitle = document.createElement('div');
    gameOverTitle.textContent = 'Game Over';
    gameOverTitle.style.fontSize = '30px';
    gameOverTitle.style.fontWeight = '700';
    gameOverTitle.style.letterSpacing = '0.06em';
    gameOverTitle.style.textTransform = 'uppercase';

    this.gameOverScoreEl = document.createElement('div');
    this.gameOverScoreEl.style.fontSize = '16px';

    this.gameOverBestEl = document.createElement('div');
    this.gameOverBestEl.style.fontSize = '16px';
    this.gameOverBestEl.style.opacity = '0.85';

    this.gameOverAvoidedEl = document.createElement('div');
    this.gameOverAvoidedEl.style.fontSize = '16px';
    this.gameOverAvoidedEl.style.opacity = '0.85';

    const gameOverButton = document.createElement('button');
    gameOverButton.type = 'button';
    gameOverButton.textContent = 'Restart';
    gameOverButton.style.marginTop = '8px';
    gameOverButton.style.padding = '10px 24px';
    gameOverButton.style.borderRadius = '999px';
    gameOverButton.style.border = '1px solid rgba(255, 255, 255, 0.4)';
    gameOverButton.style.background = 'rgba(255, 255, 255, 0.15)';
    gameOverButton.style.color = '#f5f5f5';
    gameOverButton.style.fontSize = '15px';
    gameOverButton.style.fontWeight = '600';
    gameOverButton.style.cursor = 'pointer';
    gameOverButton.addEventListener('click', () => {
      if (this.restartHandler) this.restartHandler();
    });

    gameOverPanel.append(
      gameOverTitle,
      this.gameOverScoreEl,
      this.gameOverBestEl,
      this.gameOverAvoidedEl,
      gameOverButton
    );
    this.gameOverOverlayEl.append(gameOverPanel);

    this.pauseOverlayEl = document.createElement('div');
    this.pauseOverlayEl.className = 'pause-overlay';
    this.pauseOverlayEl.style.display = 'none';

    const pausePanel = document.createElement('div');
    pausePanel.className = 'pause-panel';
    const pauseTitle = document.createElement('div');
    pauseTitle.className = 'pause-title';
    pauseTitle.textContent = 'Paused';
    const pauseHint = document.createElement('div');
    pauseHint.className = 'pause-hint';
    pauseHint.textContent = 'Press P to resume';
    this.pauseButtonEl = document.createElement('button');
    this.pauseButtonEl.type = 'button';
    this.pauseButtonEl.className = 'pause-button';
    this.pauseButtonEl.textContent = 'Resume';
    this.pauseButtonEl.addEventListener('click', () => {
      if (this.resumeHandler) this.resumeHandler();
    });

    pausePanel.append(pauseTitle, pauseHint, this.pauseButtonEl);
    this.pauseOverlayEl.append(pausePanel);

    this.overlayRoot.append(
      this.debugTextEl,
      this.overlayMessageEl,
      this.splashOverlayEl,
      this.startOverlayEl,
      this.gameOverOverlayEl,
      this.pauseOverlayEl
    );
    this.hudRoot.append(this.hudTextEl);
    this.setDebugVisible(false);
  }

  setState(state: GameState) {
    if (state === GameState.RUNNING && this.lastState !== GameState.RUNNING) {
      this.triggerHudFade();
    }
    this.setSplashOverlay(state === GameState.SPLASH);
    this.setStartOverlay(state === GameState.START);
    this.setGameOverOverlay(state === GameState.GAME_OVER);
    this.setPauseOverlay(state === GameState.PAUSED);
    this.lastState = state;
    this.overlayRoot.setAttribute('data-state', state);
  }

  setOverlayText(text: string) {
    this.debugTextEl.textContent = text;
  }

  setHudText(text: string) {
    this.hudTextEl.textContent = text;
  }

  setHudData(params: { timeSeconds: number; bestSeconds: number; lives: number; rampPercent: number }) {
    this.hudTimeEl.textContent = `Time: ${params.timeSeconds}s`;
    this.hudBestEl.textContent = `Best: ${params.bestSeconds}s`;
    this.hudLivesEl.textContent = `Lives: ${params.lives}`;
    this.hudBarFillEl.style.width = `${Math.max(0, Math.min(100, params.rampPercent))}%`;
  }

  setMusicMuted(muted: boolean) {
    this.hudMuteButtonEl.textContent = muted ? 'Music: Off' : 'Music: On';
  }

  setDebugVisible(visible: boolean) {
    this.debugVisible = visible;
    this.debugTextEl.style.display = visible ? 'block' : 'none';
  }

  toggleDebugVisible() {
    this.setDebugVisible(!this.debugVisible);
  }

  setOverlayMessage(text: string | null) {
    if (text) {
      this.overlayMessageEl.textContent = text;
      this.overlayMessageEl.style.display = 'flex';
    } else {
      this.overlayMessageEl.style.display = 'none';
      this.overlayMessageEl.textContent = '';
    }
  }

  setPauseOverlay(isVisible: boolean) {
    this.pauseOverlayEl.style.display = isVisible ? 'flex' : 'none';
  }

  setSplashOverlay(isVisible: boolean) {
    this.splashOverlayEl.style.display = isVisible ? 'flex' : 'none';
  }

  setStartOverlay(isVisible: boolean) {
    this.startOverlayEl.style.display = isVisible ? 'flex' : 'none';
  }

  setGameOverOverlay(isVisible: boolean) {
    this.gameOverOverlayEl.style.display = isVisible ? 'flex' : 'none';
  }

  setGameOverStats(params: { finalSeconds: number; bestSeconds: number; obstaclesAvoided: number }) {
    this.gameOverScoreEl.textContent = `Final Score: ${params.finalSeconds}s`;
    this.gameOverBestEl.textContent = `Session Best: ${params.bestSeconds}s`;
    this.gameOverAvoidedEl.textContent = `Obstacles Avoided: ${params.obstaclesAvoided}`;
  }

  setResumeHandler(handler: () => void) {
    this.resumeHandler = handler;
  }

  setStartHandler(handler: () => void) {
    this.startHandler = handler;
  }

  setRestartHandler(handler: () => void) {
    this.restartHandler = handler;
  }

  setMuteHandler(handler: () => void) {
    this.muteHandler = handler;
  }

  private triggerHudFade() {
    this.hudTextEl.classList.remove('hud--fadein');
    // Force reflow to restart animation.
    void this.hudTextEl.offsetWidth;
    this.hudTextEl.classList.add('hud--fadein');
    if (this.hudFadeTimeout !== null) {
      window.clearTimeout(this.hudFadeTimeout);
    }
    this.hudFadeTimeout = window.setTimeout(() => {
      this.hudTextEl.classList.remove('hud--fadein');
      this.hudFadeTimeout = null;
    }, 400);
  }
}
