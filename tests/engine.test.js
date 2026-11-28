import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PHASES, assignRoles, validatePlayerNames, createInitialState, advancePhase, remainingSeconds,
  toggleTimer, drawFromDeck, appendNote, recordCard, buildSessionExport, sanitiseSession
} from '../src/engine.js';
import { SCENARIO } from '../data/scenario.js';

const seededRandom = (() => { let n = 0; return () => ((n++ * 37) % 101) / 101; })();

test('defines the complete 180-minute session schedule', () => {
  assert.equal(PHASES.reduce((sum, phase) => sum + phase.minutes, 0), 180);
  assert.deepEqual(PHASES.map(p => p.minutes), [15, 10, 35, 15, 15, 30, 20, 25, 15]);
});

test('assigns five distinct roles across five players', () => {
  const roles = assignRoles(['A', 'B', 'C', 'D', 'E'], seededRandom);
  assert.equal(roles.length, 5);
  assert.equal(new Set(roles.map(x => x.player)).size, 5);
  assert.deepEqual(roles.map(x => x.role).sort(), ['junior', 'patient', 'professor', 'statistician1', 'statistician2'].sort());
});

test('four players retain both statisticians and patient representative while combining clinicians', () => {
  const roles = assignRoles(['A', 'B', 'C', 'D'], seededRandom);
  assert.equal(roles.length, 4);
  assert.equal(roles.filter(x => x.role === 'statistician1' || x.role === 'statistician2').length, 2);
  assert.equal(roles.filter(x => x.role === 'patient').length, 1);
  assert.equal(roles.filter(x => x.role === 'clinicians').length, 1);
});

test('rejects unsupported player counts and blank names', () => {
  assert.throws(() => assignRoles(['A', 'B', 'C']), /four or five/i);
  assert.throws(() => assignRoles(['A', '', 'C', 'D']), /name/i);
});

test('creates a recoverable session with initial phase, decks and role data', () => {
  const state = createInitialState(SCENARIO.id, 5);
  assert.equal(state.phaseIndex, 0);
  assert.equal(state.remainingSeconds, PHASES[0].minutes * 60);
  assert.equal(state.status, 'ready');
  assert.equal(state.dealtCards.length, 0);
  assert.ok(state.decks.behaviour && state.decks.patient && state.decks.twists);
});

test('advances phase and resets phase clock; final phase cannot advance past the schedule', () => {
  const state = createInitialState(SCENARIO.id, 5);
  const next = advancePhase(state);
  assert.equal(next.phaseIndex, 1);
  assert.equal(next.remainingSeconds, PHASES[1].minutes * 60);
  const last = { ...state, phaseIndex: PHASES.length - 1 };
  assert.equal(advancePhase(last).phaseIndex, PHASES.length - 1);
});

test('calculates a running timer from timestamps and supports pause/resume', () => {
  const running = { remainingSeconds: 120, status: 'running', timerStartedAt: 1_000_000 };
  assert.equal(remainingSeconds(running, 1_030_000), 90);
  const paused = toggleTimer(running, 1_030_000);
  assert.equal(paused.status, 'paused');
  assert.equal(paused.remainingSeconds, 90);
  const resumed = toggleTimer(paused, 1_050_000);
  assert.equal(resumed.status, 'running');
  assert.equal(resumed.timerStartedAt, 1_050_000);
});

test('draws without replacement, then starts a new deck cycle', () => {
  const cards = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  let deck = { remaining: ['a', 'b', 'c'], cycle: 1 };
  const seen = new Set();
  for (let i = 0; i < 3; i++) {
    const result = drawFromDeck(cards, deck, seededRandom);
    deck = result.deck;
    assert.ok(!seen.has(result.card.id));
    seen.add(result.card.id);
  }
  assert.equal(deck.remaining.length, 0);
  const next = drawFromDeck(cards, deck, seededRandom);
  assert.equal(next.deck.cycle, 2);
  assert.ok(cards.some(card => card.id === next.card.id));
});

test('records notes with timestamps without mutating previous session state', () => {
  const state = createInitialState(SCENARIO.id, 5);
  const updated = appendNote(state, 'Patient priorities', 'Time outside hospital');
  assert.equal(state.notes.length, 0);
  assert.equal(updated.notes[0].text, 'Time outside hospital');
});

test('exports a readable session record and sanitises damaged stored state', () => {
  const state = appendNote(createInitialState(SCENARIO.id, 5), 'Discussion', 'Need clarify time zero.');
  const exported = buildSessionExport(state, SCENARIO);
  assert.match(exported, /Survival of the Statistician/);
  assert.match(exported, /Need clarify time zero/);
  assert.equal(sanitiseSession('{bad json'), null);
  assert.equal(sanitiseSession(JSON.stringify({ phaseIndex: 999, notes: 'oops' })).phaseIndex, 0);
});

test('timer never restores expired time when it reaches zero', () => {
  const expired = { remainingSeconds: 5, status: 'running', timerStartedAt: 1_000 };
  assert.equal(remainingSeconds(expired, 7_000), 0);
  const paused = toggleTimer(expired, 7_000);
  assert.equal(paused.remainingSeconds, 0);
  assert.equal(paused.status, 'paused');
});

test('role assignment rejects case-insensitive duplicate names', () => {
  assert.throws(() => assignRoles(['Alex', 'alex', 'Taylor', 'Morgan']), /unique/i);
});

test('shared player-name validation trims names and rejects invalid manual assignments', () => {
  assert.deepEqual(validatePlayerNames([' Alex ', 'Sam', 'Taylor', 'Morgan']), ['Alex', 'Sam', 'Taylor', 'Morgan']);
  assert.throws(() => validatePlayerNames(['Alex', ' ', 'Taylor', 'Morgan']), /name/i);
  assert.throws(() => validatePlayerNames(['Alex', 'alex', 'Taylor', 'Morgan']), /unique/i);
});

test('deck draws each card once per cycle and increments cycle only after exhaustion', () => {
  const cards = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  let deck = { remaining: ['a', 'b', 'c'], cycle: 4 };
  const drawn = [];
  for (let i = 0; i < 3; i++) {
    const result = drawFromDeck(cards, deck, () => 0.4);
    drawn.push(result.card.id);
    deck = result.deck;
    assert.equal(deck.cycle, 4);
  }
  assert.equal(new Set(drawn).size, 3);
  const restarted = drawFromDeck(cards, deck, () => 0);
  assert.equal(restarted.deck.cycle, 5);
});

test('sanitises invalid player counts, phase durations and timestamps', () => {
  const recovered = sanitiseSession(JSON.stringify({ playerCount: 99, phaseDurations: [0, -1], createdAt: 'yesterday' }));
  assert.equal(recovered.playerCount, 5);
  assert.equal(recovered.phaseDurations.length, PHASES.length);
  assert.ok(recovered.phaseDurations.every(x => x > 0));
  assert.ok(Number.isFinite(recovered.createdAt));
});

test('drops malformed or unknown role and dealt-card entries during recovery', () => {
  const recovered = sanitiseSession(JSON.stringify({
    roles: [{ player: 'Alex', role: 'admin' }, { player: 'Sam', role: 'statistician1' }, null],
    dealtCards: [null, { deck: 'unknown' }, { deck: 'patient', cardId: 'q01', title: 'A question', dealtAt: '2026-01-01T10:00:00.000Z' }]
  }));
  assert.deepEqual(recovered.roles, [{ player: 'Sam', role: 'statistician1' }]);
  assert.equal(recovered.dealtCards.length, 1);
});

test('tracks public twist introductions separately from other card draws', () => {
  let state = createInitialState(SCENARIO.id, 5);
  state = recordCard(state, 'behaviour', { id: 'b01', title: 'Behaviour' });
  assert.equal(state.twistCount, 0);
  state = recordCard(state, 'twists', { id: 't01', title: 'New evidence' });
  assert.equal(state.twistCount, 1);
});

test('includes the saved final reflection in the session export', () => {
  const state = { ...createInitialState(SCENARIO.id, 5), plan: { reflection: 'Time zero changed the question.' } };
  assert.match(buildSessionExport(state, SCENARIO), /## Final reflection\nTime zero changed the question\./);
});

test('exports recovered notes and plan when the reflection is not a string', () => {
  const [key, label] = SCENARIO.finalPlanFields[0];
  for (const reflection of [42, false, null, {}, []]) {
    const state = sanitiseSession(JSON.stringify({
      plan: { [key]: 'A recoverable plan', reflection },
      notes: [{ category: 'Discussion', text: 'A recoverable note', createdAt: '2026-01-01' }]
    }));
    const exported = buildSessionExport(state, SCENARIO);
    assert.ok(exported.includes(`### ${label}\nA recoverable plan`));
    assert.match(exported, /A recoverable note/);
    assert.doesNotMatch(exported, /## Final reflection/);
  }
});
