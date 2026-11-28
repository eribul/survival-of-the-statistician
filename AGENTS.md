# Project instructions

Build Survival of the Statistician, an English-language, non-assessed classroom role-playing game for master's students in applied biostatistics. Repository: eribul/survival-of-the-statistician. Read GAME_DESIGN.md before implementation.

## Technical constraints
- Free GitHub Pages hosting, static HTML/CSS/JavaScript, no backend, accounts, paid APIs, analytics or personal data. Prefer no external runtime dependencies.
- One game-master device per group; no cross-device synchronisation required. A QR code can link to the same public site for all groups; sessions are independent in local storage. Do not claim that client-side secrets are secure.
- Responsive, accessible interface for phones, tablets and desktops. English UI. Keep screens secondary to face-to-face discussion.
- Separate scenario content from game engine; support adding scenarios without rewriting UI. Use coherent scenario variants, not arbitrary contradictory facts.
- Persist phase, timer, dealt cards, role assignments and notes locally; allow recovery, pause, reset with confirmation, and export of notes. Make timing adjustable. Prefer offline support after initial load if tested.
- Provide print styles for role sheets, physical action cards, clinical handbooks and worksheets, A4 with cut guides; avoid printing spoilers accidentally. If offering duplex cards, verify alignment with long-edge flipping.
- Test core flows, reload, deck exhaustion, four/five players, mobile layout, printing and accessibility. Document deployment and tests in README. Do not claim deployment or testing unless actually verified.
- Keep code maintainable. Use fictional data only. Do not perform actual survival analyses in the game.

## Tone and pedagogy
Dry British academic satire, playful rather than corporate or preachy. Clinicians can be impatient and overconfident but cannot invent facts. Patient representative is outspoken and substantive, not a caricature. Encourage hesitant students to try the statistician role without pressure; keep this brief. No clinical background assumed. Reward relevant questions and defensible reasoning, not maximum complexity or finding every hidden problem. No formal grading.

## Delivery
Implement a usable first version with the lung cancer scenario, then test and document. Make a branch/PR if appropriate to the environment. Explain any remaining limitations and how the owner enables GitHub Pages (main branch, root) if not already enabled. Do not introduce paid services without explicit approval.

## Usability and guidance principles (added after the onboarding overhaul)
- The game must largely teach itself. Acceptance test: a teacher hands out print-outs, shows a QR code and says "You have three hours. Everything you need is on the website."
- Keep three user journeys separate: **Teacher** (`#teacher`, no session needed, print centre, answer key collapsed at the end), **Game master** (`#gm` handbook plus the guided "Current scene" tab in the console) and **Player** (`#rules`, `#players`, `#role/<id>` behind a tap-to-reveal gate). Never put private role content on public pages.
- Guided play: every phase is a scene (objective, say-aloud lines, task checklist, action buttons, stall help, "before moving on"). Contextual buttons draw cards in place. Advanced tabs stay available but are secondary. Do not make scenes rigid.
- Generic content (rulebook, card-type rules, scenes, teacher and GM guides) lives in `data/game.js`; scenario facts in `data/scenario.js` (`sceneExtras` add scenario-specific scene items). Renderers: `src/guide.js`, `src/scene.js`, `src/print.js`; wiring in `src/app.js`.
- Information flow: clinicians get all core facts up front (no random draw may gate an essential fact); twists are genuinely new information; behaviour cards change behaviour only; clinicians never invent facts and say so when information is unavailable. Side quests are printed on role sheets and revealed at the debrief.
- Public rulebook, quick-start and statistician materials must not reveal methodological challenges or the full plan checklist early. Keep the teacher key separate.
- Role assignment text stays short and light-hearted; encourage nervous students to try the statistician role in one sentence, nothing more.
