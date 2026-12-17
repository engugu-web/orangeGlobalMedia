// Run against Vite: node scripts/verify-services-carousel.mjs
// Optional: SERVICES_BASE_URL, PLAYWRIGHT_MODULE_PATH, PLAYWRIGHT_CHANNEL.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'tmp/services-carousel');
const base = process.env.SERVICES_BASE_URL || 'http://127.0.0.1:5173';
let playwright;
try { playwright = require('playwright'); }
catch { playwright = require(process.env.PLAYWRIGHT_MODULE_PATH || path.join(homedir(), '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')); }
await mkdir(output, { recursive: true });
const browser = await playwright.chromium.launch({ headless: true, channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome' });
const results = [], screenshots = [];
const modulo = n => ((n % 7) + 7) % 7;
async function check(name, action) {
  try { const detail = await action(); results.push({ name, passed: true, detail }); console.log(`PASS ${name}: ${JSON.stringify(detail)}`); }
  catch (error) { results.push({ name, passed: false, error: error.message }); console.error(`FAIL ${name}: ${error.message}`); }
}
async function ready(page) {
  await page.goto(`${base}/services`);
  await page.locator('.poster-carousel[data-moving]').waitFor();
  await page.locator('.poster-stage').hover();
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.querySelectorAll('.service-poster img')].map(image => image.decode()));
  });
  await settled(page);
}
const index = page => page.locator('.poster-carousel').getAttribute('data-active-index').then(Number);
async function settled(page, expected) {
  await page.waitForFunction(expected => {
    const el = document.querySelector('.poster-carousel');
    return el?.dataset.moving === 'false' && (expected == null || Number(el.dataset.activeIndex) === expected);
  }, expected, { timeout: 15000 });
}
async function screenshot(page, name) {
  await page.locator('.services-hero').screenshot({ path: path.join(output, name) });
  screenshots.push(`tmp/services-carousel/${name}`);
}
async function startTrace(page) {
  await page.evaluate(() => {
    const trace = { frames: [], running: true };
    window.__servicesCarouselTrace = trace;
    const tick = time => {
      if (!trace.running) return;
      const stage = document.querySelector('.poster-stage').getBoundingClientRect();
      trace.frames.push({ time, moving: document.querySelector('.poster-carousel').dataset.moving === 'true', stage: { left: stage.left, right: stage.right, width: stage.width }, cards: [...document.querySelectorAll('.service-poster')].map(el => {
        const r = el.getBoundingClientRect(), style = getComputedStyle(el), img = el.querySelector('img');
        return { slot: Number(el.style.getPropertyValue('--slot')), x: r.x, right: r.right, width: r.width, opacity: Number(style.opacity), visibility: style.visibility, loaded: img.complete && img.naturalWidth > 0, src: img.currentSrc };
      }) });
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}
async function endTrace(page, filename) {
  const frames = await page.evaluate(() => { const trace = window.__servicesCarouselTrace; trace.running = false; return trace.frames; });
  await writeFile(path.join(output, filename), JSON.stringify(frames));
  return frames;
}
function analyzeTrace(frames, expectedSteps = 1) {
  assert.ok(frames.length >= 15, `Too few sampled frames: ${frames.length}`);
  const sources = frames[0].cards.map(c => c.src);
  assert.equal(new Set(sources).size, 7);
  let wraps = 0, maxVisibleStep = 0;
  const distinct = new Set();
  for (let i = 0; i < frames.length; i++) {
    const f = frames[i];
    assert.deepEqual(f.cards.map(c => c.src), sources, 'Image sources changed during motion');
    assert.ok(f.cards.every(c => c.opacity === 1 && c.visibility === 'visible' && c.loaded), 'A card was hidden, faded or unloaded');
    assert.ok(f.cards.some(c => c.right > f.stage.left + f.stage.width * .25 && c.x < f.stage.right - f.stage.width * .25), 'Center became blank');
    distinct.add(f.cards[0].slot.toFixed(4));
    if (!i) continue;
    const previous = frames[i - 1], dt = f.time - previous.time;
    // Vue's DOM flush can follow this rAF observer, so the geometry can belong
    // to the preceding paint. Account for that frame's actual interval too.
    const paintInterval = Math.max(dt, i > 1 ? previous.time - frames[i - 2].time : dt);
    for (let j = 0; j < 7; j++) {
      const a = previous.cards[j], b = f.cards[j];
      const delta = Math.abs(b.slot - a.slot);
      if (delta > 6) {
        wraps++;
        const offscreen = (card, stage) => card.right <= stage.left || card.x >= stage.right;
        assert.ok(offscreen(a, previous.stage) && offscreen(b, f.stage), 'A recycled card crossed the visible stage');
      } else {
        // The 900ms sine easing cannot jump a full card in one rendered frame.
        assert.ok(delta <= Math.min(paintInterval, 64) * .002 + .035, `Discontinuous slot movement: ${delta} in ${paintInterval}ms`);
        if (a.right > previous.stage.left && a.x < previous.stage.right && b.right > f.stage.left && b.x < f.stage.right) maxVisibleStep = Math.max(maxVisibleStep, delta);
      }
    }
  }
  assert.ok(distinct.size >= 12 * expectedSteps, `Insufficient intermediate states: ${distinct.size}`);
  return { frames: frames.length, distinctPositions: distinct.size, wrapsOutsideViewport: wraps, maxVisibleSlotStep: Number(maxVisibleStep.toFixed(4)), imageSourcesStable: true, allFramesOpaque: true };
}
async function clickDirection(page, direction) {
  const before = await index(page);
  await page.getByRole('button', { name: direction > 0 ? 'Next service' : 'Previous service', exact: true }).click();
  await settled(page, modulo(before + direction));
}

try {
  for (const width of [1920, 1440, 390, 320]) {
    const context = await browser.newContext({ viewport: { width, height: width > 1000 ? 1080 : 844 }, reducedMotion: 'no-preference' });
    const page = await context.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await ready(page);
    await check(`${width}px: image dimensions, inner-edge alignment and overflow`, async () => {
      const geometry = await page.evaluate(() => {
        const cards = [...document.querySelectorAll('.service-poster')];
        const points = {};
        for (const el of cards) {
          const slot = Number(el.style.getPropertyValue('--slot'));
          if (![0, -1, 1].includes(slot)) continue;
          points[slot] = {};
          for (const [name, left, top] of [['tl','0','0'],['tr','100%','0'],['bl','0','100%'],['br','100%','100%']]) {
            const mark = document.createElement('span');
            Object.assign(mark.style, { position: 'absolute', left, top, width: '0', height: '0', pointerEvents: 'none' });
            el.append(mark);
            const r = mark.getBoundingClientRect();
            points[slot][name] = { x: r.x, y: r.y };
            mark.remove();
          }
        }
        const sizes = cards.map(el => ({ width: parseFloat(getComputedStyle(el).width), height: parseFloat(getComputedStyle(el).height), loaded: el.querySelector('img').complete && el.querySelector('img').naturalWidth > 0 }));
        return { viewport: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth, points, sizes };
      });
      assert.ok(geometry.scrollWidth <= geometry.viewport + 1);
      assert.equal(geometry.sizes.length, 7);
      const size = geometry.sizes[0], unit = size.width / 380;
      for (const s of geometry.sizes) {
        assert.ok(s.loaded && Math.abs(s.width - size.width) < .1 && Math.abs(s.height - 383 * unit) < .1);
      }
      const center = geometry.points[0], left = geometry.points[-1], right = geometry.points[1];
      const alignment = [Math.abs(left.tr.y - center.tl.y), Math.abs(left.br.y - center.bl.y), Math.abs(right.tl.y - center.tr.y), Math.abs(right.bl.y - center.br.y)];
      assert.ok(Math.max(...alignment) <= 2 * unit, `Inner edges stepped: ${alignment}`);
      if (width === 1920) {
        assert.ok(Math.abs(center.tl.x - 770) < 1 && Math.abs(center.tr.x - 1150) < 1);
        assert.ok(Math.abs(right.tl.x - 1158) < 2 && Math.abs(right.tr.x - 1577) < 2);
      }
      assert.deepEqual(errors, []);
      await screenshot(page, `geometry-${width}.png`);
      return { width: size.width, height: size.height, maxInnerEdgeDifference: Number(Math.max(...alignment).toFixed(3)), noHorizontalOverflow: true, sevenImagesLoaded: true, points: geometry.points };
    });
    await context.close();
  }

  for (const motion of ['no-preference', 'reduce']) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: motion });
    const page = await context.newPage();
    await ready(page);
    await check(`${motion}: actual smooth transition includes rendered intermediate frames`, async () => {
      const before = await index(page);
      await startTrace(page);
      await page.getByRole('button', { name: 'Next service', exact: true }).click();
      await settled(page, modulo(before + 1));
      const frames = await endTrace(page, `transition-${motion}.json`);
      const result = analyzeTrace(frames);
      assert.ok(frames.filter(f => f.moving).length >= 12);
      // Capture a separate transition: screenshot work can stall the browser's
      // rendering pipeline and must not perturb the frame-continuity sample.
      await page.getByRole('button', { name: 'Next service', exact: true }).click();
      await page.waitForTimeout(350);
      await screenshot(page, `transition-${motion}.png`);
      await settled(page, modulo(before + 2));
      return result;
    });
    await check(`${motion}: complete forward and reverse cycles recycle only outside the viewport`, async () => {
      const initial = await index(page);
      await startTrace(page);
      for (let i = 0; i < 7; i++) await clickDirection(page, 1);
      assert.equal(await index(page), initial);
      for (let i = 0; i < 7; i++) await clickDirection(page, -1);
      assert.equal(await index(page), initial);
      const result = analyzeTrace(await endTrace(page, `loops-${motion}.json`), 7);
      assert.ok(result.wrapsOutsideViewport >= 14);
      return result;
    });
    await check(`${motion}: rapid controls preserve the queued order without jumps`, async () => {
      const before = await index(page);
      await startTrace(page);
      await page.evaluate(() => {
        const next = document.querySelector('[aria-label="Next service"]'), previous = document.querySelector('[aria-label="Previous service"]');
        [next, next, previous, next].forEach(button => button.click());
      });
      await settled(page, modulo(before + 2));
      const result = analyzeTrace(await endTrace(page, `rapid-${motion}.json`), 2);
      return { ...result, finalIndex: await index(page), expectedIndex: modulo(before + 2) };
    });
    await check(`${motion}: autoplay uses the same smooth motion`, async () => {
      await page.locator('#services-title').click();
      await page.mouse.move(0, 0);
      const before = await index(page);
      await startTrace(page);
      await page.waitForFunction(() => document.querySelector('.poster-carousel').dataset.moving === 'true', null, { timeout: 6500 });
      await settled(page, modulo(before + 1));
      return analyzeTrace(await endTrace(page, `autoplay-${motion}.json`));
    });
    await context.close();
  }
} finally {
  await browser.close();
  const failed = results.filter(r => !r.passed);
  const report = { scope: 'Services carousel continuity and original-design perspective', browser: 'Chrome headless', recordedAt: new Date().toISOString(), command: 'node scripts/verify-services-carousel.mjs', passed: results.length - failed.length, total: results.length, viewports: [1920,1440,390,320], motionModes: ['no-preference','reduce'], screenshots, results };
  await writeFile(path.join(root, 'design/services-carousel-verification.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(`${report.passed}/${report.total} checks passed`);
  if (failed.length) process.exitCode = 1;
}
