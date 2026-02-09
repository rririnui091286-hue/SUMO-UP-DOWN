export type InputSnapshot = {
  upHeld: boolean;
  upPressedThisFrame: boolean;
  downHeld: boolean;
  pausePressedThisFrame: boolean;
  restartPressedThisFrame: boolean;
  startPressedThisFrame: boolean;
  debugPressedThisFrame: boolean;
  visualDebugPressedThisFrame: boolean;
};

export class Input {
  private static listenersBound = false;
  private upHeld = false;
  private upPressed = false;
  private upPressedThisFrame = false;
  private downHeld = false;
  private pausePressed = false;
  private pausePressedThisFrame = false;
  private restartPressed = false;
  private restartPressedThisFrame = false;
  private startPressed = false;
  private startPressedThisFrame = false;
  private debugPressed = false;
  private debugPressedThisFrame = false;
  private visualDebugPressed = false;
  private visualDebugPressedThisFrame = false;

  constructor() {
    if (!Input.listenersBound) {
      window.addEventListener('keydown', this.onKeyDown);
      window.addEventListener('keyup', this.onKeyUp);
      Input.listenersBound = true;
    }
  }

  beginFrame() {
    this.upPressedThisFrame = this.upPressed;
    this.upPressed = false;
    this.pausePressedThisFrame = this.pausePressed;
    this.pausePressed = false;
    this.restartPressedThisFrame = this.restartPressed;
    this.restartPressed = false;
    this.startPressedThisFrame = this.startPressed;
    this.startPressed = false;
    this.debugPressedThisFrame = this.debugPressed;
    this.debugPressed = false;
    this.visualDebugPressedThisFrame = this.visualDebugPressed;
    this.visualDebugPressed = false;
  }

  getSnapshot(): InputSnapshot {
    return {
      upHeld: this.upHeld,
      upPressedThisFrame: this.upPressedThisFrame,
      downHeld: this.downHeld,
      pausePressedThisFrame: this.pausePressedThisFrame,
      restartPressedThisFrame: this.restartPressedThisFrame,
      startPressedThisFrame: this.startPressedThisFrame,
      debugPressedThisFrame: this.debugPressedThisFrame,
      visualDebugPressedThisFrame: this.visualDebugPressedThisFrame
    };
  }

  destroy() {
    if (Input.listenersBound) {
      window.removeEventListener('keydown', this.onKeyDown);
      window.removeEventListener('keyup', this.onKeyUp);
      Input.listenersBound = false;
    }
  }

  private onKeyDown = (event: KeyboardEvent) => {
    if (event.repeat) return;
    if (this.shouldLogKey(event.code)) {
      console.log(`[input] ${event.code} down`);
    }
    if (event.code === 'ArrowUp' || event.code === 'ArrowDown' || event.code === 'Space') {
      event.preventDefault();
    }
    if (event.code === 'ArrowUp') {
      this.upHeld = true;
      this.upPressed = true;
    }
    if (event.code === 'ArrowDown') this.downHeld = true;
    if (event.code === 'KeyP') this.pausePressed = true;
    if (event.code === 'Enter') this.restartPressed = true;
    if (event.code === 'Enter' || event.code === 'Space') this.startPressed = true;
    if (event.code === 'KeyD') this.debugPressed = true;
    if (event.code === 'KeyV') this.visualDebugPressed = true;
  };

  private onKeyUp = (event: KeyboardEvent) => {
    if (event.code === 'ArrowUp') this.upHeld = false;
    if (event.code === 'ArrowDown') this.downHeld = false;
  };

  private shouldLogKey(code: string) {
    return (
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'KeyP' ||
      code === 'Enter' ||
      code === 'KeyV'
    );
  }
}
