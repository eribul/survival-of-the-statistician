import test from 'node:test';
import assert from 'node:assert/strict';
import { SCENARIO } from '../data/scenario.js';

test('scenario has substantive private facts for every separate role', () => {
  for (const role of ['professor', 'junior', 'statistician1', 'statistician2', 'patient']) {
    assert.ok(SCENARIO.roles[role], `missing role ${role}`);
    assert.ok(Array.isArray(SCENARIO.handbooks[role]));
    assert.ok(SCENARIO.handbooks[role].length >= 3, `${role} should receive role-specific facts`);
  }
});

test('behaviour and patient decks meet the minimum design inventory', () => {
  assert.ok(SCENARIO.behaviourCards.length >= 18);
  assert.ok(SCENARIO.patientCards.length >= 18);
  assert.ok(SCENARIO.twists.length >= 6);
  for (const deck of [SCENARIO.behaviourCards, SCENARIO.patientCards, SCENARIO.twists]) {
    assert.equal(new Set(deck.map(card => card.id)).size, deck.length);
  }
});

test('synthetic exhibits cover patients, treatment, scans and follow-up', () => {
  assert.deepEqual(SCENARIO.exhibits.map(exhibit => exhibit.id), ['patients', 'episodes', 'scans', 'followup']);
  for (const exhibit of SCENARIO.exhibits) {
    assert.ok(exhibit.headers.length > 3);
    assert.ok(exhibit.rows.length >= 4);
    assert.ok(exhibit.rows.every(row => row.length === exhibit.headers.length));
  }
});

test('plan worksheet and teacher key include core survival-analysis design issues', () => {
  const fields = SCENARIO.finalPlanFields.map(field => field[0]);
  for (const key of ['question', 'population', 'strategies', 'timezero', 'outcome', 'followup', 'biases', 'primary', 'diagnostics', 'patient', 'limits']) assert.ok(fields.includes(key));
  const key = SCENARIO.teacherKey.join(' ').toLowerCase();
  for (const concept of ['immortal time', 'confounding by indication', 'calendar time', 'competing risks', 'interval', 'restricted mean survival time']) assert.ok(key.includes(concept), `teacher key lacks ${concept}`);
});

test('fictional and no-analysis framing is explicit', () => {
  assert.match(SCENARIO.fictionalNotice, /fictional/i);
  assert.match(SCENARIO.publicBrief, /600/);
  assert.match(SCENARIO.publicBrief, /2017.*2025/);
});

test('patient, treatment and scan exhibits do not place recorded events after death', () => {
  const patients = SCENARIO.exhibits.find(exhibit => exhibit.id === 'patients');
  const episodes = SCENARIO.exhibits.find(exhibit => exhibit.id === 'episodes');
  const scans = SCENARIO.exhibits.find(exhibit => exhibit.id === 'scans');
  const byId = new Map(patients.rows.map(row => [row[0], { death: row[4], lastContact: row[5] }]));
  for (const row of episodes.rows) {
    if (row[4].includes('/ death')) assert.equal(byId.get(row[0]).death, row[4].split(' / ')[0], `death date disagrees for patient ${row[0]}`);
  }
  for (const row of scans.rows) {
    const death = byId.get(row[0]).death;
    if (death !== '—') assert.ok(row[3] <= death, `scan for patient ${row[0]} occurs after death`);
  }
});

test('replaced twists keep their legacy wording for saved history only', () => {
  const live = new Set(SCENARIO.twists.map(card => card.id));
  assert.ok(SCENARIO.twists.every(card => card.kind), 'every dealt twist has a kind');
  for (const old of SCENARIO.legacyTwists) assert.ok(!live.has(old.id), `${old.id} must not be dealt again`);
  const ids = [...SCENARIO.twists, ...SCENARIO.legacyTwists].map(card => card.id);
  assert.equal(new Set(ids).size, ids.length, 'legacy ids must not collide with current cards');
});
