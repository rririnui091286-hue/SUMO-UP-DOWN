# Endless Runner MVP

Minimal desktop browser endless runner scaffold. This repo is intentionally lean and focuses on a clean skeleton for incremental feature development.

## How To Run

```bash
npm install
npm run dev
```

Open the dev server URL printed in the terminal.

## Tests

```bash
npm run test:unit
npm run test:e2e
```

## Build

```bash
npm run build
npm run preview
```

Preview serves the `dist/` folder locally.

## Compatibility Notes

- Tested browsers: Chrome, Edge, Firefox, Safari (desktop).
- Audio may require a first key press before sounds play (browser autoplay policies).
- Canvas uses devicePixelRatio scaling for crisp rendering on HiDPI displays.

## Deploy (Static)

```bash
npm install
npm run build
npm run preview
```

Assets are served from `public/assets` and referenced as `/assets/...`.
Deploy the `dist/` folder as static content.

## Data & Storage

- No backend.
- No persistence beyond session (no localStorage/sessionStorage/indexedDB).

## Non-Goals / Scope

- No backend services or API calls.
- No database or persistence (no localStorage/sessionStorage/indexedDB).
- Session-best resets on refresh; state is in-memory only.

## Deferred Edge Cases

- Simultaneous obstacles: validate spawn rules and collision handling when multiple obstacles overlap or appear in rapid succession; add unit coverage for spawn timing and overlap scenarios.
- Rapid repeated input: verify jump/slide buffering and state transitions under high-frequency key presses; add unit tests for input debouncing and buffer behavior.
- Max-speed stress behavior: confirm animation timing and obstacle updates remain stable at max speed; add unit tests with clamped max speed and long-run updates.
- Tab focus handling: ensure pause/resume and timing deltas behave correctly when the tab loses/gains focus; add e2e coverage for focus changes and dt clamping.

## Structure
- `index.html`: App shell with canvas and UI mounts.
- `styles.css`: Minimal layout and container styling.
- `src/main.ts`: Bootstraps app and RAF loop.
- `src/game/*`: Game state and time helpers (no gameplay logic yet).
- `src/input/*`: Keyboard input capture.
- `src/render/*`: Canvas renderer wrapper.
- `src/ui/*`: Overlay and HUD mounts.
- `src/audio/*`: Audio stub API.
- `tests/`: Unit and e2e smoke tests.
