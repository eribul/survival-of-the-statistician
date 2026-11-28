import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

test('service worker activation only deletes obsolete caches belonging to this app', async () => {
  const source = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
  const handlers = {};
  const deleted = [];
  const context = {
    self: {
      addEventListener: (name, handler) => { handlers[name] = handler; },
      clients: { claim: async () => {} }
    },
    caches: {
      keys: async () => ['sots-shell-v1', 'another-site-cache', 'sots-shell-v3'],
      delete: async name => { deleted.push(name); }
    }
  };
  vm.runInNewContext(source, context);

  let activation;
  handlers.activate({ waitUntil: promise => { activation = promise; } });
  await activation;

  assert.deepEqual(deleted, ['sots-shell-v1']);
});
