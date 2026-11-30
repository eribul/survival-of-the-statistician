import { test } from 'node:test';
import assert from 'node:assert/strict';
import { browserAvailable, openApp } from './helpers/browser.js';

const opts = { skip: browserAvailable ? false : 'Chrome and Node WebSocket are required', timeout: 60000 };

test('teacher, player and rulebook routes work without a session and keep private material hidden', opts, async t => {
  const { evaluate, load, delay } = await openApp(t);
  await load('#teacher');
  assert.deepEqual(await evaluate(`({
    title: document.querySelector('#doc-title').textContent,
    session: localStorage.getItem('sots-session-v1'),
    print: !!document.querySelector('[data-print-item="quickstart"]')
  })`), { title: 'Prepare the game', session: null, print: true });

  await load('#rules');
  const rules = await evaluate("document.querySelector('#doc-content').textContent");
  assert.ok(rules.includes('The Stupid Question'));
  assert.ok(!/immortal|time-dependent|competing risk/i.test(rules), 'rulebook must not spoil methodology');

  await load('#players');
  assert.equal(await evaluate("document.querySelector('#doc-content').textContent.includes('PRIVATE HANDBOOK')"), false);
  await load('#role/professor');
  await delay(100);
  const gate = await evaluate("document.querySelector('#doc-content').textContent.length");
  assert.ok(gate < 1500, 'role page should be gated until the player taps to reveal');
});

test('guided scene: card draw, checklist and twist state survive reload; 4-player setup works', opts, async t => {
  const { evaluate, load, delay } = await openApp(t);
  await load('');
  await evaluate("document.querySelector('#new-game-button').click()");
  await evaluate("document.querySelector('#create-session').click()");
  await delay(100);
  for (let i = 0; i < 2; i++) await evaluate("document.querySelector('[data-action=\"next\"]').click()");
  await delay(50);
  await evaluate("document.querySelector('[data-action=\"draw\"][data-deck=\"behaviour\"]').click()");
  await evaluate("document.querySelector('[data-check=\"0\"]').click()");
  await delay(50);
  const saved = await evaluate("JSON.parse(localStorage.getItem('sots-session-v1'))");
  assert.equal(saved.checklist['consult1:0'], true);
  assert.equal(saved.currentCard.deck, 'behaviour');
  await load('#game');
  await delay(200);
  assert.equal(await evaluate("!!document.querySelector('.scene-card')"), true, 'drawn card restored after reload');
  assert.equal(await evaluate("document.querySelector('[data-check=\"0\"]').checked"), true);

  await evaluate("localStorage.clear()");
  await load('');
  await evaluate("document.querySelector('#new-game-button').click()");
  await evaluate("document.querySelector('#player-count') && (document.querySelector('#player-count').value = '4', document.querySelector('#player-count').dispatchEvent(new Event('change', { bubbles: true })))");
  await evaluate("document.querySelector('#create-session').click()");
  await delay(100);
  const roles = await evaluate("JSON.parse(localStorage.getItem('sots-session-v1')).roles.map(a => a.role)");
  assert.equal(roles.length, 4);
  assert.ok(roles.includes("clinicians"));
});

test('print pack: quick-start fits one A4 page and public pack has no private banner', opts, async t => {
  const { call, evaluate, load, delay } = await openApp(t);
  await load('#teacher');
  await evaluate("document.querySelector('[data-print-item=\"quickstart\"]').click()");
  await delay(100);
  await call('Emulation.setEmulatedMedia', { media: 'print' });
  const { data } = await call('Page.printToPDF', { printBackground: true, preferCSSPageSize: true });
  const pages = (Buffer.from(data, 'base64').toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
  assert.equal(pages, 1, 'quick-start sheet must fit on one page');
  await call('Emulation.setEmulatedMedia', { media: '' });
  assert.equal(await evaluate("document.querySelector('#print-content').textContent.includes('PRIVATE HANDBOOK')"), false);
});

test('hiding a card clears both interfaces, survives reload, and the public stage stays public', opts, async t => {
  const { evaluate, load, delay } = await openApp(t);
  await load('');
  await evaluate("document.querySelector('#new-game-button').click()");
  await evaluate("document.querySelector('#create-session').click()");
  await delay(100);

  // Drawn from the advanced deck: hiding there must also clear the guided scene.
  await evaluate("document.querySelector('#draw-behaviour').click()");
  await delay(100);
  assert.equal(await evaluate("document.querySelector('#card-reveal').hidden"), false);
  assert.equal(await evaluate("!!document.querySelector('.scene-card')"), true);
  await evaluate("document.querySelector('#hide-card').click()");
  await delay(100);
  assert.equal(await evaluate("document.querySelector('#card-reveal').hidden"), true);
  assert.equal(await evaluate("!!document.querySelector('.scene-card')"), false, 'guided scene must not keep a hidden card');
  await load('#game');
  await delay(300);
  assert.equal(await evaluate("!!document.querySelector('.scene-card')"), false, 'a hidden card must stay hidden after reload');

  // Drawn from the advanced deck but hidden from the guided scene: the advanced reveal must close too.
  for (let i = 0; i < 2; i++) { await evaluate("document.querySelector('[data-action=\"next\"]').click()"); await delay(100); }
  await evaluate("document.querySelector('#draw-patient').click()");
  await delay(100);
  assert.equal(await evaluate("document.querySelector('#card-reveal').hidden"), false);
  assert.equal(await evaluate("!!document.querySelector('.scene-card')"), true, 'the guided scene shows the same card');
  await evaluate("document.querySelector('.scene-card [data-action=\"hide-card\"]').click()");
  await delay(100);
  assert.equal(await evaluate("document.querySelector('#card-reveal').hidden"), true, 'guided hide must close the advanced reveal');
  assert.equal(await evaluate("JSON.parse(localStorage.getItem('sots-session-v1')).currentCard"), null);

  // Turning the console towards the group shows public material only.
  await evaluate("document.querySelector('#draw-patient').click()");
  await delay(100);
  await evaluate("document.querySelector('.scene-card [data-action=\"present\"]').click()");
  await delay(100);
  assert.equal(await evaluate("!!document.querySelector('.scene-stage')"), true);
  assert.equal(await evaluate("!!document.querySelector('.scene-say')"), false, 'game-master guidance must leave the screen');
  assert.equal(await evaluate("/GAME MASTER ONLY|Reveal privately|If things go quiet/.test(document.querySelector('#scene-root').textContent)"), false);
  await evaluate("document.querySelector('[data-action=\"present-close\"]').click()");
  await delay(100);
  assert.equal(await evaluate("!!document.querySelector('.scene-stage')"), false);
  assert.equal(await evaluate("!!document.querySelector('.scene-say')"), true);
});

test('a recovered session drops prepared twists that this scenario version no longer deals', opts, async t => {
  const { evaluate, load, delay } = await openApp(t);
  await load('');
  await evaluate("document.querySelector('#new-game-button').click()");
  await evaluate("document.querySelector('#create-session').click()");
  await delay(120);
  await evaluate("(() => { const key = 'sots-session-v1'; const s = JSON.parse(localStorage.getItem(key)); s.preparedTwists = ['t02', 't07']; localStorage.setItem(key, JSON.stringify(s)); })()");
  await load('#game');
  await delay(300);
  assert.equal(await evaluate("!!document.querySelector('.prepared-twist')"), false, 'a stale id must not render an empty prepared panel');
  assert.equal(await evaluate("!!document.querySelector('.scene-panel h4')?.textContent.includes('Prepared twists')"), false);
  await evaluate("document.querySelector('[data-check=\"0\"]')?.click()");
  await delay(100);
  assert.deepEqual(await evaluate("JSON.parse(localStorage.getItem('sots-session-v1')).preparedTwists"), []);
});
