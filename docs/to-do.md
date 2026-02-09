# Endless Runner Game — Implementation Checklist (todo.md)
---
## Overview
MVP desktop browser endless runner with keyboard controls (Up = Jump, Down = Slide, P = Pause). Core mechanics include continuous running, jump/slide input with buffers, two obstacle types, time-based scoring, difficulty ramp, HUD, audio, animations, pause, countdown, splash/start overlays, and Game Over screen. Session-best tracked locally. All deferred items and optional polish excluded.
---
## Decision Gates (if any)
- [x] None remain; all core gameplay mechanics and UI flows have been locked and specified.
---
## Milestones
### Milestone 1 — Project Skeleton & Core Input
- [x] Initialize project folder, HTML canvas, CSS.
- [x] Implement main game loop and render cycle.
- [x] Capture keyboard input (Up, Down, P).
- [x] Test: Canvas renders; keyboard events trigger logs.
### Milestone 2 — Player Mechanics
- [x] Implement continuous forward movement.
- [x] Implement variable-height jump with jump buffer.
- [x] Enforce grounded-only slide start + cancel on release/air.
- [x] Implement fixed-duration slide (~1s) with jump-cancel.
- [x] Test: Jump and slide respond correctly; slide only grounded; jump-cancel works.
### Milestone 3 — Obstacles & Collision
- [x] Implement two obstacle types (jump-over, slide-under).
- [x] Random spawn, max 4 simultaneous, min gap 0.8s.
- [x] Collision detection: life decrement, knockback, flashing invulnerability 3s, safe spawn margin 1.5s.
- [x] Dev-only obstacle spawn/remove logging.
- [x] Test: Obstacles spawn/move correctly; collision triggers life loss and invulnerability; max obstacle count enforced.
### Milestone 4 — Scoring & HUD
- [x] Implement time-based survival score; session-best for session.
- [x] Display HUD: timer, hearts, session-best, speed progress bar; fade-in at run start.
- [x] Test: Timer counts correctly; session-best updates; HUD elements display correctly.
### Milestone 5 — Difficulty & Gameplay Progression
- [x] Implement smooth speed and obstacle frequency ramp; cap maximum speed.
- [x] Test: Speed ramps; obstacle frequency ramps; cap enforced; gameplay playable.
### Milestone 6 — Audio & Animations
- [x] Integrate sound effects for jump, slide, collision, countdown, death.
- [x] Implement running and landing animations scaling with speed.
- [x] Test: Sound triggers correctly; animations display properly.
### Milestone 7 — Pause & Countdown
- [x] Implement pause (P key), overlay with Resume button; freeze gameplay, HUD, audio.
- [x] Countdown 3–2–1 + “Get Ready” prompt (~0.5s) before control activation.
- [x] Test: Pause freezes gameplay/audio; countdown works; input activates after countdown.
### Milestone 8 — Splash, Start Overlay & Game Over
- [x] Splash screen with skippable key press.
- [x] Start overlay with Start button, controls instructions, short objective line.
- [x] Game Over screen with death animation (~1.5s), final score, session-best, obstacles avoided; Restart returns to Start overlay.
- [x] Test: Splash skippable; Start overlay displays correctly; Game Over triggers; Restart resets game.
---
## Testing / Verification
- [x] Unit tests: collision detection, input buffering, scoring logic.
- [x] Integration tests: gameplay loop including jump/slide, pause, invulnerability, HUD updates.
- [x] Integration test: collision invulnerability + obstacle cap.
- [x] Visual checks: animation sync, background scrolling, HUD positioning.
- [ ] Edge cases: simultaneous obstacles, rapid input, max speed, tab focus (DEFERRED).
- [x] Audio checks: effects play correctly.
---
## Release / Rollout
- [x] MVP can be deployed as static HTML/CSS/JS package.
- [x] Verify cross-browser behavior for desktop.
- [x] No backend or persistent storage beyond session.
---
## Deferred / Backlog
- [x] Simultaneous obstacle collision edge behavior.
- [x] Tab focus behavior for pause/resume.
- [x] Minor UI polish (colors, shadows).
- [x] Optional music track.
---
===TODO_COMPLETE===
