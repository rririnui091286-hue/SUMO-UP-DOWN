## A) Build Strategy (short bullets)
- Start with minimal skeleton: canvas, basic render loop, keyboard input capture.
- Incrementally implement core mechanics: character movement → jump/slide → obstacles → collision/lives.
- Layer HUD and visual elements only after core gameplay loop works.
- Add difficulty ramp and scoring logic next.
- Integrate audio cues and simple animations.
- Implement pause, countdown, splash/start overlays, and Game Over handling.
- Use test-driven development: after each feature chunk, run unit/integration tests to verify behavior.
- Keep each chunk small, reversible, and independently testable.
---
## B) Chunked Plan (Chunk 0..N)
### Chunk 0 — Project Skeleton & Canvas
- Purpose: Initialize project structure, HTML canvas, main game loop, keyboard input capture.
- Likely files touched: index.html, main.js/game.ts, basic CSS.
- Tests: Canvas renders, keyboard input logs correctly.
- Stop condition: Canvas appears, input events fire, main loop runs without errors.
### Chunk 1 — Character Movement
- Purpose: Implement continuous forward movement and vertical jump physics.
- Likely files touched: player.js/ts, gameLoop.js/ts.
- Tests: Character moves forward automatically; jump responds to Up key; landing resets jump availability.
- Stop condition: Character moves and jumps reliably in canvas.
### Chunk 2 — Slide Mechanics
- Purpose: Implement fixed-duration slide action, slide animation, jump-cancel behavior.
- Likely files touched: player.js/ts.
- Tests: Down key triggers slide; cannot slide mid-air except buffered; jump can cancel slide.
- Stop condition: Slide works as specified; hitbox changes correctly.
### Chunk 3 — Obstacles
- Purpose: Spawn random obstacles (jump-over and slide-under), max 4 simultaneously, speed scales with game speed, enforce minimum spacing.
- Likely files touched: obstacles.js/ts, gameLoop.js/ts.
- Tests: Obstacles appear off-screen, move toward player, collision detection triggers.
- Stop condition: Obstacles spawn, move, and obey max count & spacing rules.
### Chunk 4 — Collision & Lives
- Purpose: Implement collision detection, knockback, flashing invulnerability (3s), safe spawn margin (~1.5s), lose life logic.
- Likely files touched: player.js/ts, obstacles.js/ts.
- Tests: Life decrements on collision, invulnerability active, flashing visible, knockback occurs.
- Stop condition: Lives system works; invulnerability logic correct.
### Chunk 5 — Scoring & HUD
- Purpose: Implement time-based survival score, session-best display, hearts, speed progress bar, HUD fade-in.
- Likely files touched: hud.js/ts, gameLoop.js/ts.
- Tests: Timer counts correctly, session-best updates, hearts decrement correctly, progress bar reflects speed.
- Stop condition: HUD fully functional and visually accurate.
### Chunk 6 — Difficulty Ramp
- Purpose: Smoothly increase speed and obstacle frequency over elapsed time, cap max speed.
- Likely files touched: gameLoop.js/ts, obstacles.js/ts.
- Tests: Speed ramps; obstacle frequency ramps; capped correctly; gameplay remains playable.
- Stop condition: Difficulty progression functional.
### Chunk 7 — Audio & Animations
- Purpose: Add sound effects (jump, slide, collision, countdown, death) and running/landing animations.
- Likely files touched: audio.js/ts, player.js/ts.
- Tests: Sound triggers on events; animations display correctly.
- Stop condition: Audio and animations fully integrated.
### Chunk 8 — Pause & Countdown
- Purpose: Implement pause (P key), overlay with Resume button, countdown 3–2–1 with “Get Ready” prompt (~0.5s).
- Likely files touched: ui.js/ts, gameLoop.js/ts.
- Tests: Pause freezes gameplay, timer, and audio; Resume works; countdown displays & delays input.
- Stop condition: Pause/countdown fully functional.
### Chunk 9 — Splash, Start Overlay & Game Over
- Purpose: Implement splash screen (skippable), Start overlay (controls + objective), Game Over screen (death animation 1.5s, final stats, Restart returns to Start overlay).
- Likely files touched: ui.js/ts, gameLoop.js/ts.
- Tests: Splash skippable, overlays appear correctly, Game Over triggers correctly, Restart returns to Start overlay.
- Stop condition: Start and Game Over flows functional and testable.
---
## C) Code Gen Prompts (one per chunk, fenced)
### Chunk 0 Prompt:
Objective: Initialize project skeleton with canvas, main game loop, and keyboard input capture.
Allowed files: index.html, main.js/ts, basic CSS
Do NOT change: game mechanics, visuals, scoring, obstacles
Tests to run: Canvas renders correctly; keyboard input events log
### Chunk 1 Prompt:
Objective: Implement continuous forward movement and variable-height jump.
Allowed files: player.js/ts, gameLoop.js/ts
Do NOT change: slide, obstacles, HUD
Tests to run: Character moves forward; jump responds; landing resets jump
### Chunk 2 Prompt:
Objective: Implement fixed-duration slide, slide animation, and jump-cancel behavior.
Allowed files: player.js/ts
Do NOT change: jump physics, obstacles, HUD
Tests to run: Slide triggers with Down key; jump can cancel slide; slide only grounded
### Chunk 3 Prompt:
Objective: Spawn random obstacles (jump-over and slide-under), max 4 simultaneously, speed scales with game speed, enforce min spacing.
Allowed files: obstacles.js/ts, gameLoop.js/ts
Do NOT change: player mechanics, HUD
Tests to run: Obstacles spawn/move correctly; collision triggers; max count enforced
### Chunk 4 Prompt:
Objective: Implement collision detection, knockback, flashing invulnerability, safe spawn margin, and life decrement logic.
Allowed files: player.js/ts, obstacles.js/ts
Do NOT change: obstacle spawn logic, scoring, HUD
Tests to run: Life decrements; invulnerability lasts 3s; knockback occurs; flashing visible
### Chunk 5 Prompt:
Objective: Implement time-based survival scoring, session-best, HUD (hearts, timer, speed progress bar), fade-in.
Allowed files: hud.js/ts, gameLoop.js/ts
Do NOT change: collisions, obstacles, audio
Tests to run: Timer counts; session-best updates; HUD elements visible and correct
### Chunk 6 Prompt:
Objective: Implement smooth difficulty ramp: speed and obstacle frequency increase, capped at max.
Allowed files: gameLoop.js/ts, obstacles.js/ts
Do NOT change: player mechanics, HUD
Tests to run: Speed ramps; obstacle frequency ramps; maximum speed enforced
### Chunk 7 Prompt:
Objective: Integrate audio cues and running/landing animations.
Allowed files: audio.js/ts, player.js/ts
Do NOT change: core mechanics, obstacles, HUD
Tests to run: Sound plays on events; animations display correctly
### Chunk 8 Prompt:
Objective: Implement pause (P key), overlay with Resume button, countdown 3–2–1 with “Get Ready” prompt (~0.5s)
Allowed files: ui.js/ts, gameLoop.js/ts
Do NOT change: gameplay mechanics, HUD, audio
Tests to run: Pause freezes gameplay/audio; countdown displays; input activates post-countdown
### Chunk 9 Prompt:
Objective: Implement splash screen, Start overlay, and Game Over screen with death animation and Restart to Start overlay.
Allowed files: ui.js/ts, gameLoop.js/ts
Do NOT change: player mechanics, obstacles, HUD, audio
Tests to run: Splash skippable; Start overlay displays controls/objective; Game Over triggers; Restart resets state
---
===BLUEPRINT_TDD_COMPLETE===
