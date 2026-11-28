# Survival of the Statistician — First playable version implementation plan

**Goal:** Deliver a complete, non-assessed classroom role-playing game for master's students in applied biostatistics, hosted as a free static site on GitHub Pages.

**Architecture:** A framework-free HTML/CSS/JavaScript application separates scenario content from game engine and presentation. A single game-master device stores its session in localStorage; a service worker caches the app shell for repeat offline use. Print views provide role handbooks, physical prompt cards, exhibits and worksheets.

**Tech Stack:** Semantic HTML, CSS, modern browser JavaScript modules, browser localStorage, service worker, Node's built-in test runner. No runtime dependencies or backend.

**Spec:** `GAME-DESIGN.md` (the repository file is hyphenated; `AGENTS.md` references the underscore spelling).

## Global constraints
- Free GitHub Pages hosting, static HTML/CSS/JavaScript, no backend, accounts, paid APIs, analytics or personal data.
- One game-master device per group; no cross-device synchronisation required.
- Responsive, accessible interface for phones, tablets and desktops. English UI.
- Separate scenario content from game engine; support adding scenarios without rewriting UI.
- Persist phase, timer, dealt cards, role assignments and notes locally; allow recovery, pause, reset with confirmation, and export of notes.
- Provide print styles for role sheets, physical action cards, clinical handbooks and worksheets, A4 with cut guides; avoid printing spoilers accidentally.
- Use fictional data only. Do not perform actual survival analyses.
- No formal grading; reward relevant questions and defensible reasoning rather than complexity.

## File map
- `index.html`: accessible app shell, views and dialogs.
- `src/engine.js`: pure game-state, role, timer, deck and export helpers.
- `data/scenario.js`: scenario facts, roles, decks, exhibits, glossary, hints and debrief guidance.
- `src/app.js`: state orchestration, rendering and interaction handlers.
- `src/styles.css`: responsive visual system and print layouts.
- `sw.js`: app-shell offline cache.
- `tests/engine.test.js`: deterministic tests for game invariants and edge cases.
- `README.md`: setup, play, local persistence, printing, tests and GitHub Pages deployment.

## Tasks
1. **Engine and scenario foundations:** define coherent scenario content and pure helpers; test role assignment, phase transitions, timer and deck exhaustion before implementing helpers.
2. **Game-master console:** build session setup, random/manual role allocation, phase timer, pause/resume, history, prompts, reveal/hide and local recovery.
3. **Teaching materials:** add role handbooks, action cards, evidence exhibits, glossary, hints and spoiler-safe print selection with A4/cut-guides.
4. **Consultation record and debrief:** persist structured plan fields and notes, export the session record, and provide debrief questions and optional informal reflection.
5. **Offline, accessibility and delivery:** add service-worker cache, responsive/print styles, keyboard and screen-reader support, comprehensive automated verification and GitHub Pages documentation.

## Review focus
- Reload during a running timer: elapsed time must remain correct and pause state recover safely.
- Four-person allocation: exactly one person doubles the clinician roles, with two statisticians and one patient representative/GM.
- Exhausted decks: no duplicate card in a cycle; a fresh cycle must eventually be available.
- Empty or malformed localStorage: application must recover without losing access to a new session.
- Print selection: secrets must not appear unless the user explicitly selects the relevant private materials.
