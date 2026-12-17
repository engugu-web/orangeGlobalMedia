// Exercises the real API handler with an in-memory GitHub repository. No remote writes.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { Readable } from 'node:stream';
import { createCarouselAdmin } from '../server/carouselAdmin.js';

const SHA = value => createHash('sha1').update(value).digest('hex');
const PASSWORD = 'local-test-password-123456';
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jF9sAAAAASUVORK5CYII=', 'base64');
const INITIAL_HEAD = SHA('initial commit');
const INITIAL_TREE = SHA('initial tree');
const IMAGE_ONE = SHA('image one');
const IMAGE_TWO = SHA('image two');
const originalFiles = [
  { path: 'README.md', mode: '100644', type: 'blob', sha: SHA('README'), size: 120 },
  { path: '.github/workflows/publish.yml', mode: '100644', type: 'blob', sha: SHA('workflow'), size: 400 },
  { path: 'images/01.png', mode: '100644', type: 'blob', sha: IMAGE_ONE, size: 512 },
  { path: 'images/02.webp', mode: '100644', type: 'blob', sha: IMAGE_TWO, size: 256 },
];

function fixture(envOverrides = {}) {
  let time = Date.UTC(2026, 11, 17, 12);
  let sequence = 0;
  const state = {
    head: INITIAL_HEAD, calls: [], race: false, failure: null,
    workflow: [{ status: 'queued', conclusion: null }],
    commits: new Map([[INITIAL_HEAD, { tree: { sha: INITIAL_TREE }, parents: [] }]]),
    trees: new Map([[INITIAL_TREE, structuredClone(originalFiles)]]),
  };
  const env = { CAROUSEL_ADMIN_PASSWORD: PASSWORD, CAROUSEL_GITHUB_TOKEN: 'mock-server-only-token', VERCEL: '1', ...envOverrides };
  const response = (status, data) => ({ ok: status >= 200 && status < 300, status, json: async () => data });
  const fetchImpl = async (url, options = {}) => {
    assert.ok(url.startsWith('https://api.github.com/repos/engugu-web/orangeGlobalMedia-images/'), 'Only the fixed image repository may be accessed');
    assert.equal(options.headers.Authorization, `Bearer ${env.CAROUSEL_GITHUB_TOKEN}`);
    const path = new URL(url).pathname.replace('/repos/engugu-web/orangeGlobalMedia-images', '');
    const method = options.method || 'GET';
    const body = options.body ? JSON.parse(options.body) : undefined;
    state.calls.push({ path, method, body });
    if (state.failure) return response(state.failure, { message: 'upstream private information must never be returned' });
    if (method === 'GET' && path === '/git/ref/heads/main') return response(200, { object: { sha: state.head } });
    if (method === 'GET' && path.startsWith('/git/commits/')) return response(200, state.commits.get(path.split('/').pop()));
    if (method === 'GET' && path.startsWith('/git/trees/')) return response(200, { truncated: false, tree: state.trees.get(path.split('/').pop()) });
    if (method === 'POST' && path === '/git/blobs') {
      assert.equal(body.encoding, 'base64');
      return response(201, { sha: SHA(Buffer.from(body.content, 'base64')) });
    }
    if (method === 'POST' && path === '/git/trees') {
      assert.ok(state.trees.has(body.base_tree), 'Publishing must preserve the current base tree');
      const tree = new Map(state.trees.get(body.base_tree).map(item => [item.path, item]));
      for (const item of body.tree) {
        assert.match(item.path, /^images\/[^/]+\.(png|jpe?g|webp|avif)$/i);
        if (item.sha === null) { assert.ok(tree.has(item.path)); tree.delete(item.path); }
        else tree.set(item.path, item);
      }
      const sha = SHA(`tree-${++sequence}`);
      state.trees.set(sha, [...tree.values()]);
      return response(201, { sha });
    }
    if (method === 'POST' && path === '/git/commits') {
      const sha = SHA(`commit-${++sequence}`);
      state.commits.set(sha, { tree: { sha: body.tree }, parents: body.parents });
      return response(201, { sha });
    }
    if (method === 'PATCH' && path === '/git/refs/heads/main') {
      assert.equal(body.force, false, 'Never force-push the shared image branch');
      if (state.race) state.head = SHA('concurrent commit');
      if (!state.commits.get(body.sha)?.parents.includes(state.head)) return response(422, {});
      state.head = body.sha;
      return response(200, { object: { sha: state.head } });
    }
    if (method === 'GET' && path === '/actions/workflows/publish.yml/runs') return response(200, { workflow_runs: state.workflow });
    throw new Error(`Unexpected mock request: ${method} ${path}`);
  };
  const handler = createCarouselAdmin({ env, fetchImpl, now: () => time });
  async function request(action, { method = ['login', 'logout', 'upload', 'publish'].includes(action) ? 'POST' : 'GET', body, cookie, origin = 'https://orange.example', headers = {}, query = '', raw } = {}) {
    const req = Readable.from(raw === undefined ? [] : [Buffer.from(raw)]);
    Object.assign(req, {
      method, url: `/api/carousel-admin?action=${action}${query}`,
      headers: { host: 'orange.example', origin, 'content-type': 'application/json', ...(cookie ? { cookie } : {}), ...headers },
      ...(raw === undefined && body !== undefined ? { body } : {}),
    });
    const output = { statusCode: 200, headers: {}, text: '', setHeader(name, value) { this.headers[name.toLowerCase()] = value; }, end(text) { this.text = text; } };
    await handler(req, output);
    output.body = JSON.parse(output.text);
    assert.equal(output.headers['cache-control'], 'no-store, private');
    assert.equal(output.headers['x-content-type-options'], 'nosniff');
    assert.ok(!output.text.includes(env.CAROUSEL_GITHUB_TOKEN || 'mock-server-only-token'));
    return output;
  }
  async function login() {
    const result = await request('login', { body: { password: PASSWORD } });
    assert.equal(result.statusCode, 200, result.text);
    assert.match(result.headers['set-cookie'], /HttpOnly; SameSite=Strict;/);
    assert.match(result.headers['set-cookie'], /; Secure$/);
    return result.headers['set-cookie'].split(';')[0];
  }
  return { state, request, login, advance: ms => { time += ms; } };
}

const results = [];
async function check(name, test) {
  try { await test(); results.push({ name, passed: true }); console.log(`PASS ${name}`); }
  catch (error) { results.push({ name, passed: false }); console.error(`FAIL ${name}: ${error.message}`); }
}

await check('configuration fails closed and unauthenticated operations cannot access storage', async () => {
  const unconfigured = fixture({ CAROUSEL_GITHUB_TOKEN: '' });
  assert.deepEqual((await unconfigured.request('session')).body, { configured: false, authenticated: false });
  assert.equal((await unconfigured.request('login', { body: { password: PASSWORD } })).statusCode, 503);
  const f = fixture();
  for (const action of ['images', 'upload', 'publish', 'status']) assert.equal((await f.request(action, { body: {} })).statusCode, 401);
  assert.equal(f.state.calls.length, 0);
});
await check('cross-origin writes, wrong methods, invalid JSON and forged sessions are rejected', async () => {
  const f = fixture();
  const cookie = await f.login();
  for (const action of ['login', 'logout', 'upload', 'publish']) {
    assert.equal((await f.request(action, { cookie, origin: 'https://attacker.example', body: {} })).statusCode, 403);
    assert.equal((await f.request(action, { cookie, origin: undefined, body: {}, headers: { origin: '' } })).statusCode, 403);
  }
  assert.equal((await f.request('images', { method: 'POST', cookie, body: {} })).statusCode, 405);
  assert.equal((await f.request('login', { raw: '{oops' })).statusCode, 400);
  assert.equal((await f.request('login', { body: { password: PASSWORD }, headers: { 'content-type': 'text/plain' } })).statusCode, 415);
  assert.equal((await f.request('images', { cookie: `${cookie}forged` })).statusCode, 401);
  assert.equal(f.state.calls.length, 0);
});
await check('secure sessions expire; logout clears the browser cookie', async () => {
  const f = fixture();
  const cookie = await f.login();
  assert.equal((await f.request('session', { cookie })).body.authenticated, true);
  const logout = await f.request('logout', { cookie, body: {} });
  assert.equal(logout.statusCode, 200);
  assert.match(logout.headers['set-cookie'], /Max-Age=0/);
  f.advance(8 * 60 * 60 * 1000 + 1);
  assert.equal((await f.request('session', { cookie })).body.authenticated, false);
  assert.equal((await f.request('images', { cookie })).statusCode, 401);
});
await check('repeated invalid passwords are throttled and recover after the cooldown', async () => {
  const f = fixture();
  for (let count = 0; count < 10; count++) assert.equal((await f.request('login', { body: { password: 'wrong' } })).statusCode, 401);
  assert.equal((await f.request('login', { body: { password: PASSWORD } })).statusCode, 429);
  f.advance(15 * 60 * 1000 + 1);
  await f.login();
});
await check('image list uses an immutable revision and exposes neither secrets nor non-image files', async () => {
  const f = fixture(), cookie = await f.login();
  const result = await f.request('images', { cookie });
  assert.equal(result.statusCode, 200);
  assert.equal(result.body.revision, INITIAL_HEAD);
  assert.deepEqual(result.body.images.map(item => item.path), ['images/01.png', 'images/02.webp']);
  assert.ok(result.body.images.every(item => item.url.includes(`/${INITIAL_HEAD}/images/`)));
  assert.equal(result.body.limits.maxImages, 48);
});
await check('upload validates byte format and size and stages a blob without changing main', async () => {
  const f = fixture(), cookie = await f.login();
  for (const base64 of [Buffer.from('<svg onload="alert(1)"></svg>').toString('base64'), 'not base64', '', 'A'.repeat(4 * 1024 * 1024 + 4)]) {
    assert.equal((await f.request('upload', { cookie, body: { name: 'pretend.png', base64 } })).statusCode, 400);
  }
  assert.equal(f.state.calls.length, 0);
  const result = await f.request('upload', { cookie, body: { name: '../../fake.html', base64: PNG.toString('base64') } });
  assert.equal(result.statusCode, 200, result.text);
  assert.equal(result.body.extension, 'png');
  assert.equal(f.state.head, INITIAL_HEAD);
  assert.deepEqual(f.state.calls.map(call => call.path), ['/git/blobs']);
});
await check('forged, expired and cross-session upload tickets and arbitrary paths cannot be published', async () => {
  const f = fixture(), cookie = await f.login();
  const upload = (await f.request('upload', { cookie, body: { name: 'new.png', base64: PNG.toString('base64') } })).body;
  const wrongItems = [
    { ...upload, uploadToken: `${upload.uploadToken}x` },
    { ...upload, sha: SHA('another blob') },
    { ...upload, extension: '../../README.md' },
    { path: '../README.md', sha: IMAGE_ONE },
    { path: 'images/01.png', sha: SHA('another blob') },
  ];
  for (const item of wrongItems) assert.equal((await f.request('publish', { cookie, body: { revision: INITIAL_HEAD, images: [item] } })).statusCode, 400);
  const otherSession = await f.login();
  assert.equal((await f.request('publish', { cookie: otherSession, body: { revision: INITIAL_HEAD, images: [upload] } })).statusCode, 400);
  f.advance(8 * 60 * 60 * 1000 + 1);
  const renewedSession = await f.login();
  assert.equal((await f.request('publish', { cookie: renewedSession, body: { revision: INITIAL_HEAD, images: [upload] } })).statusCode, 400);
  assert.equal(f.state.head, INITIAL_HEAD);
  assert.equal(f.state.calls.filter(call => call.method !== 'GET').length, 1, 'Only the initial blob may have been created');
});
await check('the documented upload size limit accepts 3 MiB and rejects larger images', async () => {
  const f = fixture(), cookie = await f.login();
  const bytes = Buffer.alloc(3 * 1024 * 1024);
  PNG.copy(bytes);
  const maximum = await f.request('upload', { cookie, body: { name: 'large.png', base64: bytes.toString('base64') } });
  assert.equal(maximum.statusCode, 200, maximum.text);
  assert.equal(maximum.body.size, bytes.length);
  const tooLarge = await f.request('upload', { cookie, body: { name: 'large.png', base64: Buffer.concat([bytes, Buffer.from([0])]).toString('base64') } });
  assert.equal(tooLarge.statusCode, 400);
});
await check('publishing is atomic, ordered, limited to images and preserves the rest of the repository', async () => {
  const f = fixture(), cookie = await f.login();
  const upload = (await f.request('upload', { cookie, body: { name: 'new.png', base64: PNG.toString('base64') } })).body;
  const result = await f.request('publish', { cookie, body: { revision: INITIAL_HEAD, images: [{ path: 'images/02.webp', sha: IMAGE_TWO }, upload] } });
  assert.equal(result.statusCode, 200, result.text);
  assert.equal(result.body.status, 'publishing');
  assert.equal(result.body.count, 2);
  assert.equal(result.body.revision, f.state.head);
  const files = f.state.trees.get(f.state.commits.get(f.state.head).tree.sha);
  assert.deepEqual(files.filter(file => !file.path.startsWith('images/')), originalFiles.filter(file => !file.path.startsWith('images/')));
  assert.deepEqual(files.filter(file => file.path.startsWith('images/')).map(file => [file.path, file.sha]), [['images/001.webp', IMAGE_TWO], ['images/002.png', upload.sha]]);
  assert.equal(f.state.calls.filter(call => call.method === 'PATCH').length, 1);
});
await check('empty, excessive and stale batches are rejected before mutation', async () => {
  const f = fixture(), cookie = await f.login();
  const item = { path: 'images/01.png', sha: IMAGE_ONE };
  for (const images of [[], Array(49).fill(item)]) assert.equal((await f.request('publish', { cookie, body: { revision: INITIAL_HEAD, images } })).statusCode, 400);
  const stale = await f.request('publish', { cookie, body: { revision: SHA('old revision'), images: [item] } });
  assert.equal(stale.statusCode, 409);
  assert.equal(stale.body.code, 'CONFLICT');
  assert.ok(f.state.calls.every(call => call.method === 'GET'));
});
await check('retrying an unchanged image batch triggers publication instead of reporting false success', async () => {
  const f = fixture(), cookie = await f.login();
  const first = await f.request('publish', { cookie, body: { revision: INITIAL_HEAD, images: [{ path: 'images/01.png', sha: IMAGE_ONE }] } });
  assert.equal(first.statusCode, 200);
  const priorHead = f.state.head;
  const priorTree = f.state.commits.get(priorHead).tree.sha;
  const result = await f.request('publish', { cookie, body: { revision: priorHead, images: [{ path: 'images/001.png', sha: IMAGE_ONE }] } });
  assert.equal(result.statusCode, 200, result.text);
  assert.equal(result.body.status, 'publishing');
  assert.notEqual(f.state.head, priorHead);
  assert.equal(f.state.commits.get(f.state.head).tree.sha, priorTree, 'The retry should preserve the identical image tree');
  assert.equal(f.state.calls.filter(call => call.method === 'PATCH').length, 2);
});
await check('a concurrent branch change fails safely instead of force-pushing', async () => {
  const f = fixture(), cookie = await f.login();
  f.state.race = true;
  const result = await f.request('publish', { cookie, body: { revision: INITIAL_HEAD, images: [{ path: 'images/01.png', sha: IMAGE_ONE }] } });
  assert.equal(result.statusCode, 409);
  assert.equal(f.state.head, SHA('concurrent commit'));
});
await check('workflow status distinguishes pending, completed and failed publication', async () => {
  const f = fixture(), cookie = await f.login();
  for (const [workflow, status] of [[[], 'publishing'], [[{ status: 'in_progress', conclusion: null }], 'publishing'], [[{ status: 'completed', conclusion: 'success' }], 'published'], [[{ status: 'completed', conclusion: 'failure' }], 'failed']]) {
    f.state.workflow = workflow;
    const result = await f.request('status', { cookie, query: `&revision=${INITIAL_HEAD}` });
    assert.equal(result.statusCode, 200);
    assert.equal(result.body.status, status);
  }
  assert.equal((await f.request('status', { cookie, query: '&revision=../../foo' })).statusCode, 400);
});
await check('upstream errors are sanitized and never reveal credentials or private messages', async () => {
  const f = fixture(), cookie = await f.login();
  f.state.failure = 403;
  const result = await f.request('images', { cookie });
  assert.equal(result.statusCode, 502);
  assert.equal(result.body.code, 'STORAGE_ACCESS');
  assert.ok(!result.text.includes('private information'));
});

const failed = results.filter(result => !result.passed);
console.log(`\n${results.length - failed.length}/${results.length} API checks passed. All storage calls were mocked.`);
if (failed.length) process.exitCode = 1;
