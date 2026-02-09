# Endless Runner MVP PRD (One Page)

## Scope
Build a desktop browser endless runner game using keyboard controls. The player continuously runs forward and must jump over or slide under obstacles to survive as long as possible. The MVP focuses on the core loop, basic rendering, input responsiveness, and essential UI overlays. Session-best is tracked locally only.

## Non-Goals
- Multiplayer, online leaderboards, or persistence beyond the session
- Power-ups, enemies, or advanced obstacle mechanics
- Custom skins or complex art assets beyond a flat vector style
- Full music score (sound effects only)
- Extensive UI/UX polish beyond MVP overlays

## Controls
- Up Arrow: Jump
- Down Arrow: Slide
- P: Pause

## Core Loop
1. Splash screen appears (skippable).
2. Start overlay presents controls/objective; Start begins countdown.
3. Countdown (3–2–1 + “Get Ready”).
4. Gameplay runs: continuous forward movement, obstacles spawn from the right, player jumps/slides to avoid collisions.
5. Collisions reduce lives with brief invulnerability and knockback.
6. Score is survival time; session-best is shown.
7. Difficulty ramps over time (speed + spawn frequency) up to a cap.
8. Pause toggles overlay and freezes gameplay/audio.
9. Game Over after lives depleted; final stats + restart to Start overlay.

## Acceptance Criteria
- Player can start game via Start overlay.
- Jump/slide inputs respond accurately.
- Obstacles spawn/move correctly; collisions trigger life loss and invulnerability.
- Timer and session-best are visible and update correctly.
- Difficulty ramps smoothly with capped max speed.
- Pause/resume works as specified.
- Game Over triggers with death animation and final stats.
- Restart returns to Start overlay and resets gameplay state.

## Deferred Items
- Simultaneous obstacle collision edge behavior details
- Tab focus behavior for pause/resume
- Minor UI polish (colors, shadows, visual tweaks)
- Optional music track

## Decision Gates Status
All core gameplay mechanics are defined: player jump/slide, obstacles, collision/lives/game over, score/session-best, difficulty ramp, pause/countdown/start flow, and HUD layout. All MVP UI flows are locked. Remaining work is implementation and polish only; future changes should be treated as post-MVP enhancements.
