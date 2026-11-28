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
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
    return result.result.value;
  };
  await call('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/` });
  for (let i = 0; i < 100 && !(await evaluate("document.readyState === 'complete' && !!document.querySelector('#new-game-button')")); i++) await delay(50);
  for (let i = 0; i < 100; i++) {
    if (await evaluate("document.querySelector('#new-game-button').click(); !document.querySelector('#setup-view').hidden")) break;
    await delay(50);
  }
  assert.equal(await evaluate("document.querySelectorAll('#player-fields input').length"), 5, 'setup did not initialise');
  await evaluate("document.querySelector('#create-session').click(); document.querySelector('[data-panel=\"print\"]').click()");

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
