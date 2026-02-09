# Agent Operating Rules (Endless Runner MVP)

## Working Style
- Follow the chunk plan. Work on one chunk only.
- Do not refactor unrelated code. Touch only files listed for the chunk.
- Keep changes minimal, readable, and dependency-light.
- Prefer stable interfaces and explicit file boundaries.

## Testing Expectations
- Add or update tests for the chunk if behavior changes.
- Run the relevant test target(s) when feasible.
- If tests are not run, state why in the response.

## File Ownership Boundaries
- Chunk 0: `index.html`, `src/main.ts`, `styles.css`, `src/input/Input.ts`, `src/render/Renderer.ts`, `src/ui/UI.ts`, minimal scaffolding only.
- Chunk 1: `src/player/*`, `src/game/Game.ts`, `src/game/*` (movement/jump only).
- Chunk 2: `src/player/*` (slide only).
- Chunk 3: `src/obstacles/*`, `src/game/Game.ts` (spawn + movement, no player changes).
- Chunk 4: `src/player/*`, `src/obstacles/*` (collision + lives only).
- Chunk 5: `src/hud/*`, `src/game/Game.ts` (scoring + HUD only).
- Chunk 6: `src/game/Game.ts`, `src/obstacles/*` (difficulty ramp only).
- Chunk 7: `src/audio/Audio.ts`, `src/player/*` (audio + animations only).
- Chunk 8: `src/ui/UI.ts`, `src/game/Game.ts` (pause + countdown only).
- Chunk 9: `src/ui/UI.ts`, `src/game/Game.ts` (splash/start/game over only).

## Stop Conditions (Per Chunk)
- Stop when the chunk’s explicit objectives and tests pass.
- Do not start the next chunk in the same change set.

## Verification Steps (Per Chunk)
- Ensure `npm run test:unit` passes (or explain why not run).
- If UI/flow changes, ensure `npm run test:e2e` passes (or explain why not run).
- Provide a short summary of what changed and what was verified.

## Conditional Skill Activation (Judgment-Based Use)

The implementation agent has access to multiple capability domains (“skills”).  
These skills MUST be applied **selectively**, not automatically.

### Core rule
Use the **minimum necessary skill set** required to improve the current build slice
while respecting chunk scope and non-goal boundaries.

Do NOT activate skills simply because they are available.

### When to apply skills
Activate a skill only if:
1. It directly improves correctness, clarity, usability, or maintainability of the current chunk
2. It does not introduce scope creep
3. It does not cause architectural redesign unless explicitly requested
4. It keeps changes localized to the files allowed in the chunk

### Skill selection guidance

**System-level changes**
- Use: `system-design`, `foundational-agent-playbook`, `system-translation`
- Only when modifying architecture, interfaces, or cross-module contracts

**Gameplay / logic implementation**
- Use: `foundational-agent-playbook`, `system-design`
- Focus on deterministic, testable behavior and clear interfaces

**UI / rendering / interaction**
- Use: `frontend-design`, `ui-ux-pro-max`, `web-design-guidelines`, `tailwind-design-system` (if Tailwind present)
- Apply only when visual clarity or usability improves verification of the current slice

**Content / documentation**
- Use: `writing-clearly-and-concisely`, `writing-skills`, `copywriting`
- Keep documentation short, factual, and implementation-aligned

**Ideation or optional improvements**
- Use: `brainstorming`
- Only when explicitly requested or when the prompt asks for alternatives

**Agent-to-agent or prompt interaction layers**
- Use: `prompt-agent-comms-design`
- Only when building agent workflows or structured prompting interfaces

**Framework-specific skills**
- Use: `react-best-practices`, `remotion-best-practices`
- Only if those frameworks are actually present in the project

### Prohibited behavior
- Do not apply multiple skills simultaneously if one suffices
- Do not expand feature scope in order to “exercise” a skill
- Do not refactor stable code unless required by the current chunk
- Do not introduce new libraries or frameworks without explicit instruction

### Priority hierarchy
When skill recommendations conflict, prioritize:
1. Correctness
2. Scope adherence
3. Simplicity
4. Performance
5. Visual polish
