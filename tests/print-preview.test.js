import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const chrome = [process.env.CHROME_BIN, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser']
  .find(path => path && existsSync(path));

test('print previews survive afterprint, generate PDFs and keep private materials separate', {
  skip: !chrome || typeof WebSocket === 'undefined' ? 'Chrome and Node WebSocket are required' : false,
  timeout: 30000
}, async t => {
  const server = createServer((request, response) => {
    const path = resolve(root, `.${new URL(request.url, 'http://localhost').pathname === '/' ? '/index.html' : new URL(request.url, 'http://localhost').pathname}`);
    if (!path.startsWith(root + sep)) { response.writeHead(403).end(); return; }
    try {
      const type = path.endsWith('.html') ? 'text/html' : path.endsWith('.js') ? 'text/javascript' : path.endsWith('.css') ? 'text/css' : 'application/octet-stream';
      response.writeHead(200, { 'Content-Type': type }).end(readFileSync(path));
    } catch { response.writeHead(404).end(); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());

  const profile = mkdtempSync(join(tmpdir(), 'sots-print-test-'));
  const browser = spawn(chrome, ['--headless', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--remote-debugging-address=127.0.0.1', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
  t.after(async () => {
    if (browser.exitCode === null) {
      const exited = new Promise(resolve => browser.once('exit', resolve));
      browser.kill();
      await exited;
    }
    rmSync(profile, { recursive: true, force: true });
  });
  const portFile = join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 100 && !existsSync(portFile); i++) await delay(50);
  assert.ok(existsSync(portFile), 'Chrome did not start');
  const port = readFileSync(portFile, 'utf8').split('\n')[0];
  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  t.after(() => socket.close());

  let nextId = 0;
  const pending = new Map();
  socket.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    if (!message.id || !pending.has(message.id)) return;
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(message.error.message));
    else resolve(message.result);
  });
  const call = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++nextId;
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async expression => {
    const result = await call('Runtime.evaluate', { expression, returnByValue: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
    return result.result.value;
  };
  await call('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/` });
  for (let i = 0; i < 100 && !(await evaluate("document.readyState === 'complete' && !!document.querySelector('#new-game-button')")); i++) await delay(50);
  for (let i = 0; i < 100; i++) {
    if (await evaluate("document.querySelector('#new-game-button').click(); !document.querySelector('#setup-view').hidden")) break;
    await delay(50);
  }
  assert.equal(await evaluate("document.querySelectorAll('#player-fields input').length"), 5, 'setup did not initialise');
  await evaluate("document.querySelector('#create-session').click()");
  assert.deepEqual(await evaluate(`({
    brief: document.querySelector('#public-brief').textContent.includes('roughly 600 people diagnosed'),
    fictionalNotice: document.querySelector('#fiction-note').textContent.includes('fictional')
  })`), { brief: true, fictionalNotice: true });
  await evaluate(`(() => {
    window.__alerts = [];
    window.alert = message => window.__alerts.push(message);
    document.querySelector('#note-category').value = 'Before reset';
    document.querySelector('#note-text').value = 'A saved note';
    document.querySelector('#note-form').requestSubmit();
    document.querySelector('#show-hint').click();
    document.querySelector('#reveal-quests').click();
    document.querySelector('#glossary-search').value = 'RECIST';
    document.querySelector('#glossary-search').dispatchEvent(new Event('input', { bubbles: true }));
    document.querySelector('[data-panel="debrief"]').click();
    document.querySelector('#reflection').value = 'A previous reflection';
    document.querySelector('#reflection').dispatchEvent(new Event('input', { bubbles: true }));
    document.querySelector('#save-reflection').click();
    document.querySelector('[data-panel="cards"]').click();
    document.querySelector('#draw-twist').click();
    document.querySelector('#card-history details').open = true;
    sessionStorage.setItem('__savedBeforeReplace', localStorage.getItem('sots-session-v1'));
  })()`);
  const appUrl = `http://127.0.0.1:${server.address().port}/`;
  await call('Page.navigate', { url: appUrl });
  for (let i = 0; i < 100; i++) {
    if (await evaluate("document.readyState === 'complete' && !document.querySelector('#resume-button').hidden")) break;
    await delay(50);
  }
  await evaluate("document.querySelector('#resume-button').click(); document.querySelector('[data-panel=\"cards\"]').click()");
  assert.deepEqual(await evaluate(`(() => {
    const history = document.querySelector('#card-history details');
    history.open = true;
    return {
      count: document.querySelectorAll('#card-history details').length,
      restoredCard: history.textContent.includes(JSON.parse(localStorage.getItem('sots-session-v1')).dealtCards[0].title),
      instruction: history.textContent.includes('How to play')
    };
  })()`), { count: 1, restoredCard: true, instruction: true });
  await evaluate("document.querySelector('.brand').click(); document.querySelector('#new-game-button').click(); document.querySelector('#create-session').click()");
  assert.deepEqual(await evaluate(`(() => {
    const dialog = document.querySelector('#confirm-dialog');
    return {
      setup: !document.querySelector('#setup-view').hidden,
      savedUnchanged: localStorage.getItem('sots-session-v1') === sessionStorage.getItem('__savedBeforeReplace'),
      replaceConfirmation: dialog.open && document.querySelector('#dialog-title').textContent === 'Replace the saved session?',
      historyHasCardDetails: !!document.querySelector('#card-history details .history-detail p')
    };
  })()`), { setup: true, savedUnchanged: true, replaceConfirmation: true, historyHasCardDetails: true });
  await evaluate("document.querySelector('#confirm-dialog [value=\"cancel\"]').click()");
  await delay(20);
  await evaluate(`(() => {
    window.__alerts = [];
    window.alert = message => window.__alerts.push(message);
    document.querySelector('input[name="assignment-mode"][value="manual"]').click();
    const names = document.querySelectorAll('#player-fields input');
    names[0].value = '';
    names[0].dispatchEvent(new Event('input', { bubbles: true }));
    document.querySelector('#create-session').click();
  })()`);
  assert.deepEqual(await evaluate(`({
    message: window.__alerts.at(-1),
    savedUnchanged: localStorage.getItem('sots-session-v1') === sessionStorage.getItem('__savedBeforeReplace')
  })`), { message: 'Every player needs a name.', savedUnchanged: true });
  await evaluate(`(() => {
    const names = document.querySelectorAll('#player-fields input');
    names[0].value = 'Alex';
    names[0].dispatchEvent(new Event('input', { bubbles: true }));
    names[1].value = ' alex ';
    names[1].dispatchEvent(new Event('input', { bubbles: true }));
    document.querySelector('#create-session').click();
  })()`);
  assert.equal(await evaluate("window.__alerts.at(-1)"), 'Player names must be unique.');

  await evaluate(`(() => {
    const names = document.querySelectorAll('#player-fields input');
    names[1].value = 'Sam';
    document.querySelector('#create-session').click();
  })()`);
  assert.equal(await evaluate("document.querySelector('#confirm-dialog').open"), true);
  await evaluate("document.querySelector('#dialog-confirm').click()");
  await delay(20);
  assert.deepEqual(await evaluate(`({
    savedNotes: JSON.parse(localStorage.getItem('sots-session-v1')).notes.length,
    savedReflection: JSON.parse(localStorage.getItem('sots-session-v1')).plan.reflection || '',
    panel: document.querySelector('.tool-tab.active').dataset.panel,
    revealedCardHidden: document.querySelector('#card-reveal').hidden,
    historyEmpty: document.querySelector('#card-history').textContent.includes('No cards dealt yet'),
    hint: document.querySelector('#hint-text').textContent,
    questsHidden: document.querySelector('#quests-list').hidden && !document.querySelector('#quests-hint').hidden && !document.querySelector('#reveal-quests').hidden,
    reflectionEmpty: document.querySelector('#reflection').value === '',
    glossaryEmpty: document.querySelector('#glossary-search').value === '',
    roleBriefHidden: [...document.querySelectorAll('.private-facts')].every(element => element.hidden)
  })`), {
    savedNotes: 0,
    savedReflection: '',
    panel: 'overview',
    revealedCardHidden: true,
    historyEmpty: true,
    hint: 'Use a hint only when the discussion has stalled. One thoughtful prompt is usually enough.',
    questsHidden: true,
    reflectionEmpty: true,
    glossaryEmpty: true,
    roleBriefHidden: true
  });
  await evaluate("document.querySelector('#reset-button').click(); document.querySelector('#dialog-confirm').click()");
  await delay(20);
  assert.equal(await evaluate("localStorage.getItem('sots-session-v1')"), null);
  await evaluate("document.querySelector('#new-game-button').click(); document.querySelector('#create-session').click(); document.querySelector('#reset-button').click()");
  assert.equal(await evaluate("document.querySelector('#confirm-dialog').returnValue"), 'cancel');
  await call('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 });
  await call('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 });
  assert.deepEqual(await evaluate(`({
    dialogClosed: !document.querySelector('#confirm-dialog').open,
    savedSessionKept: !!localStorage.getItem('sots-session-v1'),
    contrast: (() => {
      const luminance = colour => {
        const channels = colour.startsWith('#')
          ? [1, 3, 5].map(index => parseInt(colour.slice(index, index + 2), 16) / 255)
          : colour.match(/[\\d.]+/g).slice(0, 3).map(Number).map(value => value / 255);
        const values = channels.map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
        return values[0] * .2126 + values[1] * .7152 + values[2] * .0722;
      };
      const ratio = (foreground, background) => {
        const a = luminance(foreground), b = luminance(background);
        return (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
      };
      const style = getComputedStyle(document.documentElement);
      const muted = style.getPropertyValue('--muted').trim();
      const paper = style.getPropertyValue('--paper').trim();
      const white = style.getPropertyValue('--white').trim();
      const darkNote = getComputedStyle(document.querySelector('.setup-aside .muted-note')).color;
      const darkPanel = getComputedStyle(document.querySelector('.setup-aside')).backgroundColor;
      const focus = [...document.styleSheets].flatMap(sheet => [...sheet.cssRules]).some(rule => rule.selectorText?.replaceAll(' ', '') === '.segmentedinput:focus-visible+span');
      return { paper: ratio(muted, paper) >= 4.5, white: ratio(muted, white) >= 4.5, darkPanel: ratio(darkNote, darkPanel) >= 4.5, focus };
    })()
  })`), { dialogClosed: true, savedSessionKept: true, contrast: { paper: true, white: true, darkPanel: true, focus: true } });
  await evaluate("document.querySelector('[data-panel=\"print\"]').click()");

  const assertPdf = async () => {
    await call('Emulation.setEmulatedMedia', { media: 'print' });
    assert.deepEqual(await evaluate(`({
      preview: getComputedStyle(document.querySelector('#print-root')).display,
      controls: getComputedStyle(document.querySelector('.print-preview-controls')).display,
      content: getComputedStyle(document.querySelector('#print-content .print-page')).display
    })`), { preview: 'block', controls: 'none', content: 'block' });
    const { data } = await call('Page.printToPDF', { printBackground: true, preferCSSPageSize: true });
    const pdf = Buffer.from(data, 'base64');
    assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
    assert.ok(pdf.length > 10000, 'expected a non-empty PDF with content');
    await call('Emulation.setEmulatedMedia', { media: '' });
  };
  await evaluate("document.querySelector('#print-public').click(); window.dispatchEvent(new Event('afterprint'))");
  assert.deepEqual(await evaluate(`({
    title: document.querySelector('#print-preview-title').textContent,
    pages: document.querySelectorAll('#print-content .print-page').length,
    private: document.querySelector('#print-content').textContent.includes('PRIVATE HANDBOOK')
  })`), { title: 'Public pack preview', pages: 3, private: false });
  await assertPdf();

  await evaluate("document.querySelector('#close-print-preview').click()");
  assert.equal(await evaluate("document.querySelector('#print-root').hidden && !document.querySelector('#print-content').textContent"), true);
  await evaluate("document.querySelector('#print-role-select input').click(); document.querySelector('#print-private').click(); window.dispatchEvent(new Event('afterprint'))");
  assert.deepEqual(await evaluate(`({
    title: document.querySelector('#print-preview-title').textContent,
    pages: document.querySelectorAll('#print-content .print-page').length,
    private: document.querySelector('#print-content').textContent.includes('PRIVATE HANDBOOK')
  })`), { title: 'Private handbook preview', pages: 1, private: true });
  await assertPdf();
  await evaluate("document.querySelector('#close-print-preview').click(); document.querySelector('#print-exhibits').click()");
  assert.deepEqual(await evaluate(`({
    title: document.querySelector('#print-preview-title').textContent,
    pages: document.querySelectorAll('#print-content .print-page').length,
    private: document.querySelector('#print-content').textContent.includes('PRIVATE HANDBOOK')
  })`), { title: 'Evidence pack preview', pages: 4, private: false });
  await assertPdf();
});
