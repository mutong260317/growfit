const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const version = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8').match(/id="appVersion">(v[\d.]+)/)[1];
const shell = 'growfit-cache-' + version;

function worker() {
  const scope = 'https://example.test/growfit/';
  const handlers = {};
  const deleted = [];
  const caches = {
    keys: async () => ['unrelated-pwa', 'growfit-cache-v1', 'growfit-media-v1',
      shell, 'growfit-media-v2.5', 'growfit-notes'],
    delete: async key => deleted.push(key),
    open: async name => ({match: async () => name}),
    match: async () => 'foreign-cache',
  };
  const self = {
    registration: {scope}, location: new URL(scope + 'sw.js'),
    clients: {claim: async () => {}},
    addEventListener: (key, handler) => handlers[key] = handler,
  };
  const fetch = async () => { throw Error('offline'); };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../sw.js'), 'utf8'), {self, caches, URL, fetch});
  async function request(url, method = 'GET') {
    let response;
    handlers.fetch({request: {url: new URL(url, scope).href, method},
      respondWith: promise => response = promise, waitUntil() {}});
    return response;
  }
  return {handlers, deleted, request};
}

test('升级只清理本应用旧壳和旧媒体缓存', async () => {
  const {handlers, deleted} = worker();
  let done;
  handlers.activate({waitUntil: promise => done = promise});
  await done;
  assert.deepEqual(deleted.sort(), ['growfit-cache-v1', 'growfit-media-v1']);
});

test('断网只读取当前版本，不跨缓存查找', async () => {
  const {request} = worker();
  assert.equal(await request('app.js'), shell);
  assert.equal(await request('assets/gifs/sample.gif'), 'growfit-media-v2.5');
});

test('不拦截同源其他应用、外站或写请求', async () => {
  const {request} = worker();
  assert.equal(await request('/other/index.html'), undefined);
  assert.equal(await request('https://other.test/growfit/app.js'), undefined);
  assert.equal(await request('app.js', 'POST'), undefined);
});
