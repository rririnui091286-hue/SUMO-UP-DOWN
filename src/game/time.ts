export type TimeStep = {
  now: number;
  dt: number;
};

export function createTime(maxDtSeconds = 0.05) {
  let last = performance.now();

  return function tick(now: number): TimeStep {
    const raw = Math.max(0, (now - last) / 1000);
    const dt = Math.min(raw, maxDtSeconds);
    last = now;
    return { now, dt };
  };
}
