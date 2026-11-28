# Survival of the Statistician

*A university-level biostatistics role-playing game. The assumptions might not survive.*

A three-hour, face-to-face consultation game for master's students in applied biostatistics. Four or five players take the roles of two statisticians, two clinicians and a patient representative who also acts as game master (GM). With four players, one player combines the two clinician roles. There is no formal assessment and no actual survival analysis: the deliverable is a defensible analysis plan, including what cannot be answered.

All people, dates, institutions and records are fictional. This app is a teaching tool, not clinical software.

## Run locally

No build step or package installation is needed. Use a local static web server because the app uses JavaScript modules and a service worker:

```bash
python3 -m http.server 8000
```

Open <http://localhost:8000>. Alternatively, use any static file server. The application has no backend, account system, analytics, paid API or runtime package dependency.

## Deploy free on GitHub Pages

1. Push the contents of this project to the repository's `main` branch.
2. In GitHub, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Choose branch **main** and folder **/(root)**, then save.
5. Wait for GitHub Pages to publish the site. The public URL is shown in the Pages settings.

This repository can be hosted entirely on the free GitHub Pages plan for a public repository. No server, secrets, paid service or build workflow is required. Deployment has not been performed or verified from this development environment.

## Play the game

1. Open the public site on one game-master device per group. Each group has its own independent browser session.
2. Start a session, choose four or five players and enter player names. Random assignment is available, or select roles manually.
3. Give each player their private handbook. The patient representative / GM should keep the game console on their device.
4. Read the public brief. Clinicians reveal relevant facts when asked and must answer honestly; if they do not know, they say so.
5. Run the nine phases. Adjust the timer as needed. Deal behaviour and patient cards roughly every seven minutes. Introduce two compatible twists after the preliminary plan.
6. Reveal evidence exhibits on request. Use hints only when discussion stalls.
7. Complete the final consultation record, present the analysis plan and debrief.

### The 180-minute schedule

| Phase | Minutes |
|---|---:|
| Introduction | 15 |
| Private preparation | 10 |
| Consultation 1 | 35 |
| Preliminary plan | 15 |
| Break | 15 |
| Consultation 2 | 30 |
| Final plan | 20 |
| Group presentation | 25 |
| Debrief | 15 |
| **Total** | **180** |

The console timer can be paused, resumed, reset and adjusted one minute at a time. A phase can be advanced or revisited from the phase rail. The planned phase duration is kept separately from the live countdown.

## Session storage and privacy

- Phase, timer timestamps and remaining time, role assignments, dealt-card history, deck cycles, notes and analysis-plan fields are stored in this browser's `localStorage`.
- There is no cross-device synchronisation. QR codes may point all groups to the same public URL, but sessions are independent.
- The console is not a security boundary. Anyone with access to the GM device or browser storage can inspect all client-side information. Private handbooks should be distributed directly to their players.
- Clearing browser data removes the local session. Export the session record as Markdown before resetting or clearing data.
- No real patient data or personal student data should be entered. Use fictional player names or initials if preferred.

## Materials and printing

The Print panel can create A4 packs for:

- Public case brief, statistician action cards, glossary and blank analysis-plan worksheet.
- Selected private role handbooks. No private handbooks are included by default; select each recipient deliberately before printing.
- Synthetic evidence exhibits.

Choose a pack to open its preview, then select **Print or save as PDF**. In the browser's print dialogue, select your printer or **Save as PDF**; the exact wording depends on your browser. The preview stays available if the dialogue is cancelled. Close it when finished, especially for private material. Use A4 paper; cards include dashed cut guides. The pack uses single-sided pages; duplex alignment is not required. Private handbooks should be printed separately and handed to their recipient.

## Pedagogical content

The first scenario, **The Miracle Cancer Treatment**, concerns an observational cohort of approximately 600 people diagnosed with advanced lung cancer between 2017 and 2025, with treatment availability beginning in 2021. Scenario content is separate from the game engine in `data/scenario.js`, so a future scenario can be added without rewriting the interface.

The content includes five role definitions, clinician fact cards, 20 behaviour prompts, 20 patient questions, eight compatible twists, six statistician action cards, optional side quests, a clinical glossary, four evidence exhibits, hints, debrief questions and a teacher key. The teacher key addresses time-zero alignment, immortal time bias, confounding by indication, calendar time, treatment switching, delayed entry, differing scan schedules, interval observation, competing risks, missingness, censoring, proportional hazards and restricted mean survival time.

The game rewards relevant questions and defensible reasoning, not maximum complexity. A modest association question is acceptable. Unsupported causal claims and unavailable outcomes should be acknowledged rather than manufactured.

## Development and tests

The app is framework-free and uses browser-native APIs. Tests use Node's built-in test runner; there are no npm runtime dependencies.

```bash
npm test
npm run check
```

The test suite covers the session schedule, four/five-player assignments, invalid names in random and manual modes, phase progression, timer pause/resume, deck exhaustion and cycling, note immutability, Markdown export including final reflections, damaged local-storage recovery, app-scoped service-worker cache cleanup, safe session replacement/reset, UI state reset, recoverable card details, the scenario brief and print-to-PDF output. The static structure check verifies unique HTML IDs, local asset paths and app selectors.

Local browser smoke checks verified page loading, five-player setup, phase progression, private role panel navigation, saved-session recovery after reload, and four-player role allocation. At a 390px viewport there was no horizontal page overflow, and the browser console reported no errors. `tests/print-preview.test.js` checks print previews and generates PDFs using Chrome when Chrome and Node's WebSocket API are available (otherwise it skips). Printer output, keyboard-only and screen-reader use, and offline reload on an HTTPS deployment still need manual verification.

## Project files

- `index.html` — accessible app shell, console and dialogs.
- `src/styles.css` — responsive visual system and A4 print layouts.
- `src/app.js` — views, game orchestration, persistence and print/export.
- `src/engine.js` — pure session, timer, role, deck and export functions.
- `data/scenario.js` — scenario facts and teaching content.
- `sw.js` — cache-first static shell for repeat offline use.
- `tests/engine.test.js` — automated engine tests.
- `AGENTS.md` — original project instructions.
- `GAME-DESIGN.md` — consolidated game design. Note: the instructions file refers to `GAME_DESIGN.md`, but the actual repository filename is hyphenated (`GAME-DESIGN.md`).

## Known limitations of this first version

- The application runs on one game-master device; live multi-device play is intentionally out of scope.
- The browser cannot enforce confidentiality for role facts. Private information is hidden in the UI until explicitly revealed, but the source files and browser storage are inspectable.
- The synthetic exhibits are illustrative extracts, not a coherent analysis-ready 600-person dataset. Do not use them to calculate survival estimates.
- The optional 60-second trailer is not included.
- GitHub Pages deployment must be enabled by the repository owner as described above.
