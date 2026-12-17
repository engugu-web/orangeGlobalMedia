// Run against Vite: node scripts/verify-carousel-rendering.mjs
// Optional: CAROUSEL_BASE_URL, PLAYWRIGHT_MODULE_PATH, PLAYWRIGHT_CHANNEL.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'tmp', 'carousel-rendering');
const base = process.env.CAROUSEL_BASE_URL || 'http://127.0.0.1:5173';
let playwright;
try { playwright = require('playwright'); }
catch { playwright = require(process.env.PLAYWRIGHT_MODULE_PATH || path.join(homedir(), '.cache', 'codex-runtimes', 'codex-primary-runtime', 'dependencies', 'node', 'node_modules', 'playwright')); }
const snapshot = JSON.parse(await readFile(path.join(root, 'src/data/carouselSnapshot.json'), 'utf8'));
const bundledNames = new Set(snapshot.images.map(({ src }) => path.posix.basename(src)));
const buffers = await Promise.all(snapshot.images.slice(0, 2).map(({ src }) => readFile(path.join(root, 'src/assets/carousel', path.posix.basename(src)))));
const remoteManifest = { version: 1, images: ['f', 'e'].map(letter => ({ src: `images/${letter.repeat(64)}.png` })) };
const remotePaths = remoteManifest.images.map(({ src }) => `/carousel/${src}`);
const legacyPattern = /\/(?:6a087|0e809|ec0dc|1da4a|6aaf2|08308|23d14|ba6c9|1c354|73c98|56c73|d9c54)(?:-2x)?(?:[.-])/;
const storageKey = 'ogm-carousel-manifest-v1';
const browser = await playwright.chromium.launch({ headless: true, channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome' });
const results = [];
await mkdir(output, { recursive: true });

async function check(name, action) {
  try {
    const detail = await action();
    results.push({ name, passed: true, detail });
    console.log(`PASS ${name}`);
  } catch (error) {
    results.push({ name, passed: false, error: error.message });
    console.error(`FAIL ${name}: ${error.message}`);
  }
}

async function scenario(action, width = 1920) {
  const context = await browser.newContext({ viewport: { width, height: width < 1024 ? 844 : 1080 } });
  const requests = [];
  const errors = [];
  context.on('request', request => { if (legacyPattern.test(new URL(request.url()).pathname)) requests.push(request.url()); });
  await context.addInitScript(() => {
    window.__carouselSeen = [];
    const capture = (node) => {
      if (node.nodeType !== Node.ELEMENT_NODE) return;
      const images = node.matches('.game-tile img') ? [node] : [...node.querySelectorAll('.game-tile img')];
      for (const img of images) if (img.getAttribute('src')) window.__carouselSeen.push(img.getAttribute('src'));
    };
    new MutationObserver(records => {
      for (const record of records) {
        if (record.type === 'attributes') capture(record.target);
        for (const node of record.addedNodes) capture(node);
      }
    }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['src'] });
  });
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  try {
    const detail = await action({ context, page });
    assert.deepEqual(requests, [], 'retired image request detected');
    assert.deepEqual(errors, [], 'browser runtime error');
    return detail;
  } finally { await context.close(); }
}

const paths = sources => sources.map(src => new URL(src, base).pathname);
const isBundled = source => bundledNames.has(path.posix.basename(new URL(source, base).pathname)) && !new URL(source, base).pathname.startsWith('/carousel/');
const currentSources = page => page.locator('.game-tile img').evaluateAll(images => images.map(img => img.getAttribute('src')));
async function assertOnlyBundled(page) {
  const current = await currentSources(page);
  assert.ok(current.length >= 12, `expected twelve frames, got ${current.length}`);
  assert.ok(current.every(isBundled), `unexpected image source: ${JSON.stringify(current)}`);
  const seen = await page.evaluate(() => window.__carouselSeen);
  assert.ok(seen.length >= 12 && seen.every(isBundled), 'non-bundled image appeared during rendering');
}
async function assertOnlyRemote(page) {
  const current = paths(await currentSources(page));
  assert.ok(current.length >= 12 && current.every(src => remotePaths.includes(src)), JSON.stringify(current));
  const seen = paths(await page.evaluate(() => window.__carouselSeen));
  assert.ok(seen.length >= 12 && seen.every(src => remotePaths.includes(src)), 'previous image set flashed after remount');
}
async function readyHome(page) {
  await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
  await page.locator('.game-tile img').first().waitFor({ state: 'attached' });
  await page.waitForFunction(() => [...document.querySelectorAll('.game-tile img')].every(img => img.complete && img.naturalWidth > 0));
}
async function roundTrip(page) {
  await page.locator('#main-nav a[href="/services"]').click();
  await page.locator('#services-title').waitFor();
  await page.evaluate(() => { window.__carouselSeen = []; });
  await page.locator('.brand').click();
  await page.locator('.game-tile img').first().waitFor({ state: 'attached' });
}
async function pauseAtFooter(page) {
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await page.waitForTimeout(750); // Let the active 650ms crossfade finish after visibility pauses the timer.
  await page.waitForFunction(() => document.querySelectorAll('.game-tile img').length === 12);
}

try {
  await check('delayed manifest: only current bundled images on first render, refresh, and route return', () => scenario(async ({ context, page }) => {
    await context.route('**/carousel/manifest.json?*', () => {});
    await readyHome(page);
    await assertOnlyBundled(page);
    await page.screenshot({ path: path.join(output, 'bundled-before-manifest.png') });
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.locator('.game-tile img').first().waitFor({ state: 'attached' });
    await assertOnlyBundled(page);
    await roundTrip(page);
    await assertOnlyBundled(page);
    return { bundledImages: snapshot.images.length, legacyRequests: 0 };
  }));

  await check('failed manifest: bundled published images remain visible', () => scenario(async ({ context, page }) => {
    await context.route('**/carousel/manifest.json?*', route => route.fulfill({ status: 503, body: 'Unavailable' }));
    await readyHome(page);
    await assertOnlyBundled(page);
    assert.equal(await page.evaluate(key => localStorage.getItem(key), storageKey), null);
  }));

  await check('unchanged manifest: no image replacement or carousel phase reset', () => scenario(async ({ context, page }) => {
    let manifestRoute;
    await context.route('**/carousel/manifest.json?*', route => { manifestRoute = route; });
    await readyHome(page);
    const first = (await currentSources(page))[0];
    await page.waitForFunction(initial => {
      const images = document.querySelectorAll('.game-tile img');
      return images.length === 12 && images[0].getAttribute('src') !== initial;
    }, first, { timeout: 6000 });
    await pauseAtFooter(page);
    const before = await currentSources(page);
    assert.notEqual(before[0], first, 'carousel should already have advanced');
    await page.evaluate(() => { window.__savedImages = [...document.querySelectorAll('.game-tile img')]; });
    assert.ok(manifestRoute, 'manifest request missing');
    await manifestRoute.fulfill({ json: snapshot });
    await page.waitForFunction(key => localStorage.getItem(key) !== null, storageKey);
    assert.deepEqual(await currentSources(page), before, 'unchanged manifest reset image order');
    assert.equal(await page.evaluate(() => [...document.querySelectorAll('.game-tile img')].every((img, i) => img === window.__savedImages[i])), true, 'unchanged manifest replaced existing DOM images');
  }));

  await check('new manifest: preload atomically, retain loaded set across route/refresh, never revert on image error', () => scenario(async ({ context, page }) => {
    let manifestRoute;
    let servedManifest = false;
    const pendingImages = new Map();
    let releaseImages = false;
    await context.route('**/carousel/manifest.json?*', route => {
      if (!servedManifest) manifestRoute = route;
      else return route.fulfill({ status: 503, body: 'Offline' });
    });
    await context.route('**/carousel/images/*.png', route => {
      const index = remotePaths.indexOf(new URL(route.request().url()).pathname);
      assert.ok(index >= 0, 'unexpected remote image request');
      if (releaseImages) return route.fulfill({ contentType: 'image/png', body: buffers[index] });
      pendingImages.set(index, route);
    });
    await readyHome(page);
    await pauseAtFooter(page);
    servedManifest = true;
    await manifestRoute.fulfill({ json: remoteManifest });
    await page.waitForFunction(() => performance.getEntriesByType('resource').length > 0);
    for (let i = 0; i < 30 && pendingImages.size < 2; i++) await page.waitForTimeout(50);
    assert.equal(pendingImages.size, 2, 'new set was not preloaded');
    await assertOnlyBundled(page);
    await pendingImages.get(0).fulfill({ contentType: 'image/png', body: buffers[0] });
    await page.waitForTimeout(100);
    await assertOnlyBundled(page);
    releaseImages = true;
    await pendingImages.get(1).fulfill({ contentType: 'image/png', body: buffers[1] });
    await page.waitForFunction(expected => {
      const images = [...document.querySelectorAll('.game-tile img')];
      return images.length === 12 && images.every(img => expected.includes(new URL(img.src).pathname) && img.complete && img.naturalWidth > 0);
    }, remotePaths);
    const after = await currentSources(page);
    await page.locator('.game-tile img').first().dispatchEvent('error');
    assert.deepEqual(await currentSources(page), after, 'image error changed the loaded image set');
    assert.equal(await page.locator('.game-tile img').first().evaluate(img => img.style.visibility), 'hidden');
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await roundTrip(page);
    await assertOnlyRemote(page);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.locator('.game-tile img').first().waitFor({ state: 'attached' });
    await assertOnlyRemote(page);
    return { remoteImages: 2, persistedAcrossRefresh: true };
  }));

  await check('failed new-image preload: retain current set without storing incomplete update', () => scenario(async ({ context, page }) => {
    await context.route('**/carousel/manifest.json?*', route => route.fulfill({ json: remoteManifest }));
    await context.route('**/carousel/images/*.png', route => route.fulfill({ status: 404, body: 'Missing image' }));
    await readyHome(page);
    await assertOnlyBundled(page);
    assert.equal(await page.evaluate(key => localStorage.getItem(key), storageKey), null);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.locator('.game-tile img').first().waitFor({ state: 'attached' });
    await assertOnlyBundled(page);
  }));

  for (const width of [1920, 390]) {
    await check(`footer ${width}px: homepage and services contain only Services / About / Contact`, () => scenario(async ({ context, page }) => {
      await context.route('**/carousel/manifest.json?*', route => route.fulfill({ json: snapshot }));
      for (const route of ['/', '/services']) {
        await page.goto(`${base}${route}`, { waitUntil: 'domcontentloaded' });
        const footer = page.locator('footer#contact .footer-nav');
        await footer.waitFor({ state: 'attached' });
        assert.deepEqual(await footer.locator('a, button').allTextContents(), ['Services', 'About', 'Contact']);
        assert.deepEqual(await footer.locator('a').evaluateAll(links => links.map(link => link.getAttribute('href'))), ['/services', '/#about-row']);
        await footer.scrollIntoViewIfNeeded();
        for (const control of await footer.locator('a, button').all()) assert.equal(await control.isVisible(), true);
      }
    }, width));
  }
} finally {
  await browser.close();
  const report = { scope: 'Homepage carousel does not flash retired images; published image loading and footer navigation', base, recordedAt: new Date().toISOString(), passed: results.filter(result => result.passed).length, total: results.length, results };
  await writeFile(path.join(output, 'results.json'), `${JSON.stringify(report, null, 2)}\n`);
}
assert.equal(results.filter(result => !result.passed).length, 0, 'Carousel rendering verification failed');
