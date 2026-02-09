import { describe, expect, it, vi } from 'vitest';
import { createTime } from '../../src/game/time';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

const collectFiles = (root: string, acc: string[] = []) => {
  for (const entry of readdirSync(root)) {
    const full = path.join(root, entry);
    const stats = statSync(full);
    if (stats.isDirectory()) {
      collectFiles(full, acc);
    } else if (stats.isFile()) {
      acc.push(full);
    }
  }
  return acc;
};

describe('MVP boundaries', () => {
  it('does not reference localStorage or sessionStorage in src/', () => {
    const srcRoot = path.join(process.cwd(), 'src');
    const files = collectFiles(srcRoot);
    const forbidden = ['localStorage', 'sessionStorage'];

    for (const file of files) {
      const content = readFileSync(file, 'utf-8');
      for (const token of forbidden) {
        expect(content.includes(token), `${path.relative(srcRoot, file)} contains ${token}`).toBe(
          false
        );
      }
    }
  });

  it('clamps dt to the max step in createTime()', () => {
    const nowSpy = vi.spyOn(performance, 'now').mockReturnValue(0);
    const tick = createTime(0.05);
    const { dt } = tick(1000);
    expect(dt).toBeCloseTo(0.05, 4);
    nowSpy.mockRestore();
  });
});
