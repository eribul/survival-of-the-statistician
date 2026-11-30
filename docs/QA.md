# First-version verification record

## Automated checks

Last checked in the implementation workspace:

- `npm test` — 26 tests passed, 0 failed, including Chrome print-preview and app-flow tests.
- `npm run check` — JavaScript syntax checks passed for the app, engine, scenario and service worker; static structure check passed.
- Static structure check: 98 unique HTML IDs, all 86 literal app ID selectors resolve, both local linked assets exist, 40 static buttons have visible text or accessible names, and CSS does not fetch external assets.

The automated engine and scenario tests cover:

- 180-minute phase schedule and four-/five-player assignment invariants.
- Duplicate and blank player names.
- Session creation, phase progression, timer pause/resume/expiry and timer recovery.
- Deck exhaustion, no replacement within a cycle and a new cycle after exhaustion.
- Notes, plan export and recovery from malformed local session data, including invalid roles and card history.
- Shared name validation, final-reflection export, and service-worker cleanup limited to this app's cache namespace.
- Role-specific handbook coverage, deck inventory, exhibit table consistency, clinical chronology across exhibits, twist-count tracking and teacher-key learning objectives.

## Browser smoke checks

Local browser smoke checks verified:

- The app loads from a local HTTP server without console errors.
- Five-player setup, phase advancement and the roles/facts panel render.
- The saved session can be resumed after reloading the page, preserving the current phase.
- Four-player setup retains the combined clinician role, both statisticians and the patient representative / GM.
- At a 390px viewport, the page has no horizontal overflow.

The automated browser test covers replacement confirmation, manual name validation, reset cancellation with Escape, clearing transient state between sessions, briefing content, expandable saved card details after reload, text contrast, and PDF generation for public, selected private and evidence packs. It also checks print-media visibility, preview retention after `afterprint`, and private-material cleanup. The test skips if Chrome or Node's WebSocket API is unavailable. Actual printer output, keyboard-only and screen-reader use, and service-worker offline reload still need manual verification. After publishing to GitHub Pages, test on an actual browser:

1. Create both four- and five-player sessions using random and manual assignments.
2. Start, pause, adjust and resume the timer; reload while running and confirm the remaining time is correct.
3. Deal all deck types through one complete cycle and verify that no card repeats before exhaustion.
4. Reveal/hide private role facts, then print one selected handbook and verify that unselected private material is absent.
5. Print the public pack and evidence exhibits; inspect A4 pagination and cut guides.
6. Test at phone, tablet and desktop widths, keyboard-only navigation and screen-reader announcements.
7. Load once online, then test an offline reload on the HTTPS GitHub Pages origin.

## Onboarding and guided-play update

Automated (all run and passing in this workspace, 45 tests, including the Chrome browser tests):
- `tests/guided.test.js`: group planning, checklist progress, card-timing nudge, countdown edits that leave the card reminder alone, a reset clock that clears the reminder, subset deck draws, exhaustion of one twist kind without recycling a prepared card, sanitising of new state fields, prepared twists collapsed behind a private reveal, a public stage free of game-master material, complete scene and card-type content, six action cards, no methodology spoilers in public rulebook text.
- `tests/scenario.test.js`: replaced twist ids keep their legacy wording for saved history and are never dealt again.
- `tests/journeys.test.js` (Chrome via CDP): teacher/rules/players/role-gate routes without a session; guided card draw and checklist persisting across reload; four-player setup; quick-start sheet prints on exactly one A4 page with no private banner; hiding a card from either interface clearing both and surviving reload; the public stage showing no guidance or unprepared twists.

Manual checks performed with Playwright/Chrome: landing page and Prepare-the-game page on desktop and a 390px viewport (no horizontal overflow on teacher, rules, GM, players or quick-start pages after a table `white-space` fix); the guided scene across Acts III and V-VI (card draw, twist preparation and reveal, reload); print PDFs for the action cards (single-sided, cut guides), public pack (4 pages), full pack (about 40 pages), GM handbook (6), role sheet (3) and rulebook (about 10) inspected via PDF page counts and rendered images.

Not tested: real printers, duplex printing (not offered), screen readers, keyboard-only walkthrough of every page, offline reload on HTTPS, deployed GitHub Pages site, multiple real classroom sessions. Not every phase scene was inspected visually on mobile.
