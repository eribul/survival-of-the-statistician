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
