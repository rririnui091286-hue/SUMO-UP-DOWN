import '../styles.css';
import { Game } from './game/Game';
import { createTime } from './game/time';
import { Input } from './input/Input';
import { Renderer } from './render/Renderer';
import { UI } from './ui/UI';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement | null;
const overlayRoot = document.getElementById('overlay-root') as HTMLElement | null;
const hudRoot = document.getElementById('hud-root') as HTMLElement | null;

if (!canvas || !overlayRoot || !hudRoot) {
  throw new Error('Required DOM elements are missing.');
}

const ctx = canvas.getContext('2d');
if (!ctx) {
  throw new Error('Unable to get 2D context.');
}

const ui = new UI(overlayRoot, hudRoot);
const input = new Input();
const renderer = new Renderer(ctx);
const game = new Game(canvas, ui, renderer);
const tick = createTime();

const getDevicePixelRatio = () => {
  const raw = window.devicePixelRatio || 1;
  return Math.max(1, Math.min(2, Math.round(raw * 100) / 100));
};

const resizeCanvas = () => {
  const dpr = getDevicePixelRatio();
  const cssWidth = canvas.clientWidth;
  const cssHeight = canvas.clientHeight;
  canvas.width = Math.round(cssWidth * dpr);
  canvas.height = Math.round(cssHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
};

resizeCanvas();
window.addEventListener('resize', resizeCanvas);

game.start();

const raf =
  window.requestAnimationFrame?.bind(window) ??
  ((cb: FrameRequestCallback) => window.setTimeout(() => cb(performance.now()), 16));

function frame(now: number) {
  const { dt } = tick(now);
  input.beginFrame();
  const snapshot = input.getSnapshot();

  game.update(dt, snapshot);
  game.render(ctx);

  raf(frame);
}

raf(frame);

window.addEventListener('beforeunload', () => {
  input.destroy();
});

document.addEventListener('visibilitychange', () => {
  game.handleVisibility(document.visibilityState === 'visible');
});
