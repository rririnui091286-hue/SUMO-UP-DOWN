# Endless Runner Game — Developer-Ready Specification
---
## 1. Overview
Build a minimal side-scrolling endless runner game for desktop browsers using keyboard controls. The player controls a continuously running character that must jump over or slide under obstacles to survive as long as possible. The MVP focuses on practicing rendering loops, animation timing, input-driven gameplay, and basic visual/audio feedback, with additional mechanics deferred.
---
## 2. Goals
- Provide responsive jump and slide mechanics.
- Track time-based survival score with session-best display.
- Implement increasing difficulty (speed and obstacle frequency) up to a capped maximum.
- Include basic HUD (timer, lives, session-best, speed progress bar).
- Support pause functionality with visual feedback and Resume button.
- Include minimal sound effects and animations for feedback.
---
## 3. Non Goals
- Multiplayer, online leaderboards, or persistent storage beyond session.
- Power-ups, enemies, or advanced obstacle mechanics.
- Custom skins, character selection, or complex art assets beyond flat vector style.
- Full music score (sound effects only).
- Advanced UI/UX polish beyond MVP overlays.
---
## 4. Users & Roles
- Player: Uses keyboard (Up = Jump, Down = Slide, P = Pause) to navigate obstacles.
- No additional roles for MVP.
---
## 5. Core Workflows (step by step)
1. Splash screen appears with game title; can be skipped via key press.
2. Start overlay appears with Start button, controls instructions, and short objective line.
3. Player presses Start → countdown begins (3–2–1) with visual + optional sound cues.
4. Gameplay begins:
  - Character moves forward automatically on fixed ground.
  - Obstacles spawn from off-screen right; multiple types allowed (jump-over and slide-under).
  - Player uses Up to jump, Down to slide.
  - Slide is fixed-duration (~1s); jump height variable based on key press duration.
  - Jump/slide buffers (~100–150ms) applied for responsive input.
5. Collision handling:
  - Player loses a life (total 3 per run), slight knockback, flashes for 3s invulnerability, safe obstacle spawn margin (~1.5s).
  - Jump-cancel allowed during slides; slide only allowed when grounded.
6. Scoring:
  - Survival time counts continuously, visible in HUD.
  - Session-best displayed after each run.
7. Difficulty progression:
  - Speed and obstacle frequency increase smoothly with elapsed time until capped.
8. Pause:
  - Press P to pause; screen shows “Paused” overlay and Resume button, HUD freezes, audio mutes.
9. Game Over:
  - Triggered when all 3 lives lost.
  - Death animation (~1.5s) plays, then Game Over screen appears with final score and session-best.
  - Restart returns player to Start overlay.
---
## 6. Functional Requirements
1. Controls
  - Up = Jump, Down = Slide, P = Pause.
  - Slide is fixed-duration; jump variable height.
  - Jump/slide buffers implemented (~100–150ms).
  - Jump-cancel allowed; slide only allowed when grounded.
2. Lives
  - Player starts with 3 lives per run.
  - Invulnerability duration after hit: 3s; character flashes during this period.
  - Knockback occurs on collision.
  - Hearts displayed in HUD.
3. Obstacles
  - Two types: jump-over and slide-under.
  - Maximum of 4 obstacles simultaneously.
  - Random spawn with minimum gap ~0.8s.
  - Obstacle speed scales with game speed.
4. Scoring
  - Time-based survival score, visible during play.
  - Session-best stored for session duration; shown on Start overlay and Game Over screen.
5. Difficulty
  - Speed and obstacle frequency increase smoothly over elapsed time.
  - Maximum speed capped at high difficulty (survivable ~1–2 minutes for skilled player).
6. HUD
  - Timer, hearts, session-best, and speed progress bar.
  - HUD fades in briefly at start; elements positioned in screen corners.
  - Progress bar resets each run.
7. Audio & Visuals
  - Flat vector visual style.
  - Scrolling background and moving ground texture.
  - Running animation scales with speed.
  - Sound effects for jump, slide, collision, countdown, and death.
  - Landing effect included; near-miss effects excluded.
8. Pause
  - Press P to toggle pause; gameplay and timer freeze; audio mutes.
  - Resume via button; overlay visible during pause.
9. Start & Countdown
  - Splash screen skippable with key press.
  - Countdown: 3–2–1 with visual + sound cue, followed by “Get Ready” prompt (~0.5s) before control activation.
10. Game Over
  - Death animation (~1.5s), then Game Over screen displays final score, session-best, obstacles avoided.
  - Restart returns to Start overlay; no persistent storage across page refresh.
---
## 7. Data & Integrations
- No backend integrations.
- Local session storage: session-best (resets on refresh).
- No external APIs required.
---
## 8. Error Handling
- Unknown / missing input defaults to ignoring extra inputs.
- Collision detection strict; overlapping obstacles handled as one collision event per life lost.
- Out-of-bounds or other edge-case scenarios: UNKNOWN (assume player cannot leave visible play area).
---
## 9. Security / Privacy
- Not applicable for MVP; no user accounts or persistent data.
---
## 10. Acceptance Criteria
- Player can start the game via Start overlay.
- Character responds to jump and slide inputs accurately.
- Obstacles spawn and move correctly; collision handling triggers life loss and invulnerability.
- Timer and session-best visible and update correctly.
- Difficulty ramps smoothly; speed and obstacle frequency capped.
- Pause/resume works as specified.
- Game Over triggers correctly with death animation and final stats.
- Restart returns to Start overlay and resets gameplay state.
---
## 11. Testing Plan
- Unit tests: collision detection, input buffering, scoring logic.
- Integration tests: gameplay loop including jump/slide, pause, invulnerability, HUD updates.
- Visual checks: animation sync, background scrolling, HUD positioning.
- Edge cases: simultaneous obstacles, rapid input, loss of focus, max speed.
- Sound checks: effects play correctly on actions.
---
## 12. Open Questions / Deferred Items
- Handling of simultaneous obstacle collisions in detail: labeled DEFERRED.
- Tab focus behavior for pause / continue: DEFERRED.
- Minor UI polish (colors, shadows, visual tweaks) beyond MVP: DEFERRED.
- Optional music track: DEFERRED.
---
===SPEC_COMPLETE===
