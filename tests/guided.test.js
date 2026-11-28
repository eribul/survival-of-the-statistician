import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PHASES, DURATION_PLANS, planGroups, createInitialState, toggleChecklist, checklistProgress,
  markCardDealt, minutesSinceLastCard, toggleTimer, drawFromDeckSubset, sanitiseSession
} from '../src/engine.js';
import { GAME } from '../data/game.js';
import { SCENARIO } from '../data/scenario.js';

test('planGroups splits a class into groups of four or five', () => {
  assert.deepEqual(planGroups(20), { fives: 4, fours: 0, groups: 4 });
  assert.deepEqual(planGroups(8), { fives: 0, fours: 2, groups: 2 });
  assert.deepEqual(planGroups(13), { fives: 1, fours: 2, groups: 3 });
  assert.equal(planGroups(3), null);
  assert.equal(planGroups(7), null);
});

test('shorter session plans cover every phase', () => {
  for (const plan of Object.values(DURATION_PLANS)) assert.equal(plan.length, PHASES.length);
});

test('checklist progress toggles and is per phase', () => {
  let state = createInitialState('lung-cancer', 5, 0);
  state = toggleChecklist(state, 'consult1', 0);
  state = toggleChecklist(state, 'consult1', 2);
  assert.deepEqual(checklistProgress(state, 'consult1', 4), { done: 2, total: 4 });
  assert.deepEqual(checklistProgress(state, 'intro', 4), { done: 0, total: 4 });
  state = toggleChecklist(state, 'consult1', 0);
  assert.equal(checklistProgress(state, 'consult1', 4).done, 1);
});

test('card timing nudge counts minutes since the last behaviour or patient card', () => {
  let state = createInitialState('lung-cancer', 5, 0);
  state = toggleTimer(state, 0);
  assert.equal(minutesSinceLastCard(state, 3 * 60000), 3);
  state = markCardDealt(state, 3 * 60000);
  assert.equal(minutesSinceLastCard(state, 5 * 60000), 2);
});

test('drawFromDeckSubset leaves other cards in the deck untouched', () => {
  const cards = [{ id: 'a', k: 1 }, { id: 'b', k: 2 }, { id: 'c', k: 2 }];
  const { card, deck } = drawFromDeckSubset(cards, { remaining: ['a', 'b', 'c'] }, c => c.k === 2, () => 0);
  assert.equal(card.k, 2);
  assert.ok(deck.remaining.includes('a'));
  assert.ok(!deck.remaining.includes(card.id));
});

test('sanitiseSession keeps guided-play state and drops malformed values', () => {
  const state = toggleChecklist(createInitialState('lung-cancer', 5, 0), 'intro', 1);
  const clean = sanitiseSession(JSON.parse(JSON.stringify(state)));
  assert.equal(clean.checklist['intro:1'], true);
  const dirty = sanitiseSession({ ...JSON.parse(JSON.stringify(state)), currentCard: 'nonsense', preparedTwists: 'x' });
  assert.ok(dirty.currentCard == null);
  assert.ok(!dirty.preparedTwists || Array.isArray(dirty.preparedTwists));
});

test('every phase has a complete guided scene', () => {
  for (const phase of PHASES) {
    const scene = GAME.scenes[phase.id];
    assert.ok(scene, `scene for ${phase.id}`);
    for (const key of ['objective', 'say', 'tasks', 'stall', 'ready']) assert.ok(scene[key]?.length, `${phase.id}.${key}`);
  }
});

test('every card type answers the information-flow questions', () => {
  for (const type of GAME.cardTypes) {
    for (const key of ['name', 'visibility', 'drawnBy', 'receivedBy', 'mayRead', 'when', 'aloud', 'keep', 'reuse', 'after'])
      assert.ok(type[key], `${type.id}.${key}`);
  }
});

test('all six statistician action cards are present', () => {
  const titles = SCENARIO.actionCards.map(c => c.title);
  for (const t of ['The Stupid Question', 'Explain It to Me', 'Show Me the Data', 'Draw the Timeline', 'Challenge the Assumption', 'Translate the Result'])
    assert.ok(titles.includes(t), t);
});

test('public rulebook and quick-start text does not give away methodology', () => {
  const text = JSON.stringify([GAME.rulebook, GAME.quickStart]);
  assert.doesNotMatch(text, /immortal time|time-dependent|competing risk|left truncation|lead.time/i);
});
