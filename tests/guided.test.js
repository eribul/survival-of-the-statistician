import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PHASES, DURATION_PLANS, planGroups, createInitialState, toggleChecklist, checklistProgress,
  markCardDealt, minutesSinceLastCard, toggleTimer, drawFromDeckSubset, sanitiseSession,
  adjustPhaseClock, resetPhaseClock
} from '../src/engine.js';
import { GAME } from '../data/game.js';
import { SCENARIO } from '../data/scenario.js';
import { renderScene } from '../src/scene.js';

const sceneCtx = { game: GAME, scenario: SCENARIO, mode: 'screen', durations: DURATION_PLANS[180], open: {} };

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

test('countdown edits never age the card reminder, and resetting the clock clears its baseline', () => {
  let state = toggleTimer(createInitialState('lung-cancer', 5, 0), 0);
  state = markCardDealt(state, 5 * 60000);
  assert.equal(minutesSinceLastCard(state, 10 * 60000), 5);

  const later = adjustPhaseClock(state, 5, 10 * 60000);
  assert.equal(minutesSinceLastCard(later, 10 * 60000), 5, 'adding time must not age the reminder');
  assert.equal(minutesSinceLastCard(later, 15 * 60000), 10, 'real playing time still counts');

  const earlier = adjustPhaseClock(state, -5, 10 * 60000);
  assert.equal(minutesSinceLastCard(earlier, 10 * 60000), 5, 'removing time must not age the reminder');

  const reset = resetPhaseClock(state, 10 * 60000);
  assert.equal(reset.cardMark, null);
  assert.equal(reset.phasePlayingSeconds, 0);
  assert.equal(minutesSinceLastCard(reset, 10 * 60000), 0, 'a reset clock restarts the reminder');
});

test('an exhausted twist kind is reported instead of recycling a prepared card', () => {
  const cards = [
    { id: 't1', kind: 'change-of-question' }, { id: 't2', kind: 'change-of-question' },
    { id: 't3', kind: 'change-of-question' }, { id: 't4', kind: 'new-information' }
  ];
  const prepared = ['t3'];
  const exhausted = drawFromDeckSubset(cards, { remaining: ['t3', 't4'], cycle: 1 }, c => c.kind === 'change-of-question', () => 0, prepared);
  assert.equal(exhausted.card, null, 'the only unused card of this kind is already prepared');
  assert.deepEqual(exhausted.deck.remaining, ['t3', 't4'], 'an exhausted subset must leave the deck untouched');

  const recycled = drawFromDeckSubset(cards, { remaining: [], cycle: 3 }, c => c.kind === 'change-of-question', () => 0, ['t1', 't2']);
  assert.equal(recycled.card.id, 't3', 'recycling still skips prepared cards');
  assert.equal(recycled.deck.cycle, 4);
});

test('prepared twists stay collapsed and the public stage shows no game-master material', () => {
  const state = { ...createInitialState('lung-cancer', 5, 0), phaseIndex: 5, preparedTwists: ['t05'], twistCount: 1 };
  const consoleView = renderScene(state, sceneCtx, { open: {}, present: false });
  assert.match(consoleView, /<details class="prepared-twist" data-details="prepared:t05">/);
  assert.match(consoleView, /Reveal privately/);
  assert.doesNotMatch(consoleView, /<details class="prepared-twist"[^>]*\sopen/, 'prepared twists must start collapsed');

  const stage = renderScene(state, sceneCtx, { open: { exhibits: true }, present: true });
  assert.match(stage, /scene-stage/);
  assert.doesNotMatch(stage, /GAME MASTER ONLY|Game master note|Say this aloud|If things go quiet/, 'the stage must stay public');
  assert.doesNotMatch(stage, /The question changes/, 'unrevealed twists must not reach the group screen');
});
