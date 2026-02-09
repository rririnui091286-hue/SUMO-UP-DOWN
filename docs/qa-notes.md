# Visual QA Notes (Endless Runner MVP)

## Visual Checks (Run `npm run dev`)
- Player animation cycles during run: NOT RUN
- Jump/land/slide frame switches: NOT RUN
- Invulnerability flash timing: NOT RUN
- Background scrolling speed matches game speed: NOT RUN
- Background loop seams/jumps: NOT RUN
- HUD positioning avoids play space: NOT RUN
- HUD contrast/readability: NOT RUN

Notes:
- No visual fixes applied (visual run not performed in this QA pass).

## Edge Cases (DEFERRED)
- Simultaneous obstacles
- Rapid input spamming
- Max speed readability
- Tab focus/backgrounding behavior

Guardrails:
- `createTime()` already clamps `dt` to `0.05s` to avoid large time jumps on tab focus changes.

## Cross-Browser Smoke Checklist (Desktop)
- Chrome: NOT RUN (keyboard input, canvas render, audio unlock)
- Edge: NOT RUN (keyboard input, canvas render, audio unlock)
- Firefox: NOT RUN (keyboard input, canvas render, audio unlock)

