# First-version verification record

## Automated checks

Last checked in the implementation workspace:

- `npm test` — 23 tests passed, 0 failed, including the Chrome print-preview test.
- `npm run check` — JavaScript syntax checks passed for the app, engine, scenario and service worker; static structure check passed.
- Static structure check: 98 unique HTML IDs, all 84 literal app ID selectors resolve, both local linked assets exist, 40 static buttons have visible text or accessible names, and CSS does not fetch external assets.

The automated engine and scenario tests cover:

- 180-minute phase schedule and four-/five-player assignment invariants.
- Duplicate and blank player names.
- Session creation, phase progression, timer pause/resume/expiry and timer recovery.
- Deck exhaustion, no replacement within a cycle and a new cycle after exhaustion.
- Notes, plan export and recovery from malformed local session data, including invalid roles and card history.
- Role-specific handbook coverage, deck inventory, exhibit table consistency, clinical chronology across exhibits, twist-count tracking and teacher-key learning objectives.

## Browser smoke checks

Local browser smoke checks verified:

- The app loads from a local HTTP server without console errors.
- Five-player setup, phase advancement and the roles/facts panel render.
- The saved session can be resumed after reloading the page, preserving the current phase.
- Four-player setup retains the combined clinician role, both statisticians and the patient representative / GM.
- At a 390px viewport, the page has no horizontal overflow.

The automated browser test generates PDFs for public, selected private and evidence packs, checks their print-media visibility, and verifies that the preview remains after `afterprint` and that private material is cleared when closed. The test skips if Chrome or Node's WebSocket API is unavailable. Actual printer output, keyboard-only and screen-reader use, and service-worker offline reload still need manual verification. After publishing to GitHub Pages, test on an actual browser:

1. Create both four- and five-player sessions using random and manual assignments.
2. Start, pause, adjust and resume the timer; reload while running and confirm the remaining time is correct.
3. Deal all deck types through one complete cycle and verify that no card repeats before exhaustion.
4. Reveal/hide private role facts, then print one selected handbook and verify that unselected private material is absent.
5. Print the public pack and evidence exhibits; inspect A4 pagination and cut guides.
6. Test at phone, tablet and desktop widths, keyboard-only navigation and screen-reader announcements.
7. Load once online, then test an offline reload on the HTTPS GitHub Pages origin.
