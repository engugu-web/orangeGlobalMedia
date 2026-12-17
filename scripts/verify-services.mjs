// Run against the dev server: node scripts/verify-services.mjs
// Optional: SERVICES_BASE_URL, PLAYWRIGHT_MODULE_PATH, PLAYWRIGHT_CHANNEL,
// SERVICES_CHECK_FILTER (regular expression for focused interaction checks),
// SERVICES_REVISION=1 (the annotated navigation/carousel/gallery revision).
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const revision = process.env.SERVICES_REVISION === '1';
const output = path.join(root, 'tmp', revision ? 'services-revision' : 'services-verification');
const base = process.env.SERVICES_BASE_URL || 'http://127.0.0.1:5173';
const checkFilter = process.env.SERVICES_CHECK_FILTER ? new RegExp(process.env.SERVICES_CHECK_FILTER) : revision ? /^(\d+px:|navigation:|carousel:|gallery:)/ : null;
let playwright;
try { playwright = require('playwright'); }
catch {
  playwright = require(process.env.PLAYWRIGHT_MODULE_PATH || path.join(homedir(), '.cache', 'codex-runtimes', 'codex-primary-runtime', 'dependencies', 'node', 'node_modules', 'playwright'));
}
await mkdir(output, { recursive: true });
const browser = await playwright.chromium.launch({ headless: true, channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome' });
const results = [];
const anchors = ['influencer-row', 'community-row', 'music-row', 'ooh-row', 'localized-row', 'celebrity-row', 'partnership-row'];

async function check(name, action) {
  if (checkFilter && !checkFilter.test(name)) return;
  try {
    const detail = await action();
    results.push({ name, passed: true, detail });
    console.log(`PASS ${name}${detail ? `: ${JSON.stringify(detail)}` : ''}`);
  } catch (error) {
    results.push({ name, passed: false, error: error.message });
    console.error(`FAIL ${name}: ${error.message}`);
  }
}

async function ready(page) {
  await page.goto(`${base}/services`, { waitUntil: 'networkidle' });
  await page.locator('#services-title').waitFor();
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(Array.from(document.images, async (img) => {
      img.loading = 'eager';
      try { await img.decode(); } catch { /* Report failures below. */ }
    }));
  });
}

try {
  for (const width of revision ? [1920, 390] : checkFilter ? [] : [1920, 1440, 1024, 768, 390, 320]) {
    const context = await browser.newContext({ viewport: { width, height: width > 1000 ? 1080 : 844 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await ready(page);
    await check(`${width}px: no document horizontal overflow`, async () => {
      const size = await page.evaluate(() => ({ client: document.documentElement.clientWidth, document: document.documentElement.scrollWidth, body: document.body.scrollWidth }));
      assert.ok(size.document <= size.client + 1 && size.body <= size.client + 1, JSON.stringify(size));
      return size;
    });
    await check(`${width}px: all image elements load`, async () => {
      const images = await page.evaluate(() => Array.from(document.images, img => ({ src: img.currentSrc, alt: img.alt, loaded: img.complete && img.naturalWidth > 0 })));
      assert.deepEqual(images.filter(img => !img.loaded), []);
      return { count: images.length };
    });
    await check(`${width}px: CSS image resources load`, async () => {
      const urls = await page.evaluate(() => [...new Set(Array.from(document.querySelectorAll('*')).flatMap(el => {
        const style = getComputedStyle(el);
        return [...`${style.backgroundImage} ${style.maskImage}`.matchAll(/url\(["']?([^"')]+)["']?\)/g)].map(match => match[1]);
      }))]);
      for (const url of urls) {
        const response = await page.request.get(url);
        assert.equal(response.ok(), true, `Background image failed: ${url}`);
      }
      return { count: urls.length };
    });
    await check(`${width}px: all seven section anchors exist`, async () => {
      for (const anchor of anchors) assert.equal(await page.locator(`#${anchor}`).count(), 1, anchor);
    });
    await check(`${width}px: no browser runtime errors`, async () => assert.deepEqual(errors, []));
    await page.screenshot({ path: path.join(output, `services-${width}.png`), fullPage: true });
    await context.close();
  }

  const desktop = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'no-preference' });
  const page = await desktop.newPage();
  await ready(page);
  const center = async () => {
    await page.waitForFunction(() => document.querySelector('.poster-carousel')?.dataset.moving === 'false');
    return page.locator('.service-poster').evaluateAll(posters => posters.find(p => Math.abs(Number(p.style.getPropertyValue('--slot'))) < .0001)?.getAttribute('href'));
  };
  const next = page.getByRole('button', { name: 'Next service', exact: true });
  const previous = page.getByRole('button', { name: 'Previous service', exact: true });

  await check('navigation: services links align right at the Figma position', async () => {
    const rect = await page.locator('#main-nav').boundingBox();
    const scale = page.viewportSize().width / 1920;
    const expected = { x: 1455 * scale, y: 38 * scale, width: 354 * scale, height: 25 * scale };
    for (const dimension of Object.keys(expected)) {
      assert.ok(Math.abs(rect[dimension] - expected[dimension]) <= 1, JSON.stringify({ rect, expected }));
    }
    await page.screenshot({ path: path.join(output, 'hero-navigation.png') });
    return { rect, expected };
  });
  await check('carousel: only previous and next buttons remain', async () => {
    assert.equal(await page.locator('.carousel-controls button').count(), 2);
    assert.deepEqual(await page.locator('.carousel-controls button').evaluateAll(buttons => buttons.map(button => button.getAttribute('aria-label'))), ['Previous service', 'Next service']);
    assert.equal(await page.locator('.autoplay-toggle').count(), 0);
  });

  await check('carousel: automatic advance', async () => {
    await page.mouse.move(0, 0);
    const before = await center();
    await page.waitForTimeout(4800);
    assert.notEqual(await center(), before);
  });
  await check('carousel: hover pauses automatic advance', async () => {
    await page.locator('.poster-stage').hover();
    const before = await center();
    await page.waitForTimeout(4800);
    assert.equal(await center(), before);
  });
  await check('carousel: next and previous restore original slide', async () => {
    const before = await center();
    await next.click();
    assert.notEqual(await center(), before);
    await previous.click();
    assert.equal(await center(), before);
  });
  await check('carousel: arrow keys navigate', async () => {
    await next.focus();
    const before = await center();
    await page.keyboard.press('ArrowRight');
    assert.notEqual(await center(), before);
    await page.keyboard.press('ArrowLeft');
    assert.equal(await center(), before);
  });
  await check('carousel: mouse arrow clicks resume autoplay after leaving', async () => {
    await next.click();
    await page.mouse.move(0, 0);
    const before = await center();
    await page.waitForTimeout(4800);
    assert.notEqual(await center(), before);
  });
  await check('carousel: keyboard focus pauses autoplay', async () => {
    await page.locator('#services-title').click();
    await page.keyboard.press('Tab');
    await next.focus();
    await page.mouse.move(0, 0);
    assert.equal(await next.evaluate(el => el.matches(':focus-visible')), true);
    const before = await center();
    await page.waitForTimeout(4800);
    assert.equal(await center(), before);
  });
  await check('carousel: mouse click clears keyboard pause on the same arrow', async () => {
    await next.click();
    await page.mouse.move(0, 0);
    const before = await center();
    await page.waitForTimeout(4800);
    assert.notEqual(await center(), before);
  });
  await check('carousel: reduced motion retains the explicitly requested smooth autoplay', async () => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.locator('#services-title').click();
    await page.mouse.move(0, 0);
    const before = await center();
    await page.waitForFunction(() => document.querySelector('.poster-carousel').dataset.moving === 'true', null, { timeout: 6500 });
    const positions = await page.evaluate(() => new Promise(resolve => {
      const samples = [];
      function sample() {
        samples.push(Number(document.querySelector('.service-poster').style.getPropertyValue('--slot')));
        if (samples.length === 12) resolve(samples);
        else requestAnimationFrame(sample);
      }
      requestAnimationFrame(sample);
    }));
    assert.ok(new Set(positions.map(value => value.toFixed(4))).size > 3, 'Carousel must render intermediate positions');
    assert.notEqual(await center(), before);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
  });

  for (const gallery of [
    { name: 'KOL', card: '.kol-preview', artwork: '.kol-preview-artwork', container: '.kol-gallery' },
    { name: 'OOH', card: '.ooh-card', artwork: '.ooh-card-artwork', container: '.ooh-gallery' },
  ]) {
    await check(`gallery: ${gallery.name} starts uniform and smooth hover matches the reference`, async () => {
      await page.mouse.move(0, 0);
      await page.evaluate(() => document.activeElement?.blur());
      const cards = page.locator(gallery.card);
      await cards.nth(2).scrollIntoViewIfNeeded();
      await page.waitForTimeout(550);
      const initial = await cards.evaluateAll(elements => elements.map(el => {
        const rect = el.getBoundingClientRect();
        return { width: rect.width, height: rect.height };
      }));
      for (const size of initial) {
        assert.ok(Math.abs(size.width - initial[0].width) < .5);
        // The delivered OOH edge images are 894x907; preserve that source ratio.
        if (gallery.name === 'KOL') assert.ok(Math.abs(size.height - initial[0].height) < .5);
      }
      const read = locator => locator.evaluate(el => {
        const style = getComputedStyle(el), matrix = new DOMMatrixReadOnly(style.transform);
        const borderStyle = Number.parseFloat(style.borderTopWidth) > 0 ? style : getComputedStyle(el, '::after');
        return { scale: Math.hypot(matrix.a, matrix.b), angle: Math.atan2(matrix.b, matrix.a) * 180 / Math.PI, duration: style.transitionDuration, border: borderStyle.borderTopWidth, color: borderStyle.borderTopColor, shadow: style.boxShadow };
      });
      for (const artwork of await page.locator(gallery.artwork).all()) {
        const state = await read(artwork);
        assert.ok(Math.abs(state.scale - 1) < .001 && Math.abs(state.angle) < .001, JSON.stringify(state));
      }
      const card = cards.nth(2), art = card.locator(gallery.artwork);
      const before = await card.boundingBox(), rest = await read(art);
      await page.locator(gallery.container).screenshot({ path: path.join(output, `${gallery.name.toLowerCase()}-rest.png`) });
      await card.hover();
      await page.waitForTimeout(80);
      const entering = await read(art);
      assert.ok(entering.scale > 1 && entering.scale < 1.15826, `No smooth enter: ${JSON.stringify(entering)}`);
      await page.waitForTimeout(500);
      const hovered = await read(art);
      assert.ok(Math.abs(hovered.scale - 1.15826) < .001 && Math.abs(hovered.angle + 8) < .01, JSON.stringify(hovered));
      assert.equal(hovered.border, rest.border, 'Border width must not jump');
      assert.equal(hovered.color, 'rgb(234, 90, 46)');
      assert.notEqual(hovered.shadow, 'none');
      assert.ok(Number.parseFloat(hovered.duration.split(',')[0]) >= .4, 'The transform should retain its smooth transition');
      const after = await card.boundingBox();
      for (const key of ['x', 'y', 'width', 'height']) assert.ok(Math.abs(after[key] - before[key]) < .5, `Hit area moved: ${key}`);
      await page.locator(gallery.container).screenshot({ path: path.join(output, `${gallery.name.toLowerCase()}-hover.png`) });
      await page.mouse.move(0, 0);
      await page.waitForTimeout(80);
      const leaving = await read(art);
      assert.ok(leaving.scale > 1 && leaving.scale < hovered.scale, `No smooth exit: ${JSON.stringify(leaving)}`);
      await page.waitForTimeout(500);
      const reset = await read(art);
      assert.ok(Math.abs(reset.scale - 1) < .001 && Math.abs(reset.angle) < .001, JSON.stringify(reset));
      await page.keyboard.press('Tab');
      await card.focus();
      await page.waitForTimeout(550);
      const focused = await read(art);
      assert.ok(Math.abs(focused.scale - hovered.scale) < .001 && Math.abs(focused.angle - hovered.angle) < .01);
      await page.evaluate(() => document.activeElement?.blur());
      return { cards: initial.length, hoverScale: hovered.scale, hoverAngle: hovered.angle, transition: hovered.duration, stableHitArea: true, keyboardFocusMatches: true };
    });
  }
  await check('gallery: KOL active artwork stays above adjacent returning cards', async () => {
    const cards = page.locator('.kol-preview');
    await page.mouse.move(0, 0);
    await page.evaluate(() => document.activeElement?.blur());
    await cards.nth(2).scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    let overlapSamples = 0;
    const assertTopArtwork = async (activeIndex, adjacentIndex) => {
      const sample = await page.evaluate(({ activeIndex, adjacentIndex }) => {
        const cards = [...document.querySelectorAll('.kol-preview')];
        const artwork = cards.map(card => card.querySelector('.kol-preview-artwork'));
        const a = artwork[activeIndex].getBoundingClientRect();
        const b = artwork[adjacentIndex].getBoundingClientRect();
        const bounds = { left: Math.max(a.left, b.left), right: Math.min(a.right, b.right), top: Math.max(a.top, b.top), bottom: Math.min(a.bottom, b.bottom) };
        const originalEvents = artwork.map(element => element.style.pointerEvents);
        // Include the painted artwork in hit testing without changing the pointer position.
        artwork.forEach(element => element.style.pointerEvents = 'auto');
        const overlaps = [];
        try {
          for (let x = bounds.left + 2; x < bounds.right - 2; x += 4) {
            for (let y = bounds.top + 5; y < bounds.bottom - 5; y += 12) {
              const order = [...new Set(document.elementsFromPoint(x, y).map(element => cards.indexOf(element.closest('.kol-preview'))).filter(index => index >= 0))];
              if (order.includes(activeIndex) && order.includes(adjacentIndex)) overlaps.push({ x, y, top: order[0] });
            }
          }
        } finally { artwork.forEach((element, index) => element.style.pointerEvents = originalEvents[index]); }
        return { active: getComputedStyle(cards[activeIndex]).zIndex, adjacent: getComputedStyle(cards[adjacentIndex]).zIndex, overlaps };
      }, { activeIndex, adjacentIndex });
      assert.ok(sample.overlaps.length > 0, `Expected overlapping artwork: ${JSON.stringify(sample)}`);
      assert.ok(sample.overlaps.every(point => point.top === activeIndex), `Active artwork was covered: ${JSON.stringify(sample)}`);
      overlapSamples += sample.overlaps.length;
    };
    await cards.nth(2).hover();
    await page.waitForTimeout(500);
    for (const activeIndex of [1, 2, 1, 2, 1, 2]) {
      const previousIndex = activeIndex === 1 ? 2 : 1;
      await cards.nth(activeIndex).hover();
      await page.waitForTimeout(70);
      await assertTopArtwork(activeIndex, previousIndex);
    }
    await page.mouse.move(0, 0);
    await page.waitForTimeout(70);
    const returning = await cards.nth(2).locator('.kol-preview-artwork').evaluate(element => getComputedStyle(element).zIndex);
    assert.equal(returning, '1', 'Returning artwork should remain above idle cards');
    await page.waitForTimeout(500);
    assert.equal(await cards.nth(2).locator('.kol-preview-artwork').evaluate(element => getComputedStyle(element).zIndex), '0');
    await page.keyboard.press('Tab');
    await cards.nth(2).focus();
    await page.waitForTimeout(500);
    await cards.nth(1).hover();
    await page.waitForTimeout(100);
    await assertTopArtwork(1, 2);
    await page.locator('.kol-gallery').screenshot({ path: path.join(output, 'kol-adjacent-hover.png') });
    await page.evaluate(() => document.activeElement?.blur());
    await page.mouse.move(0, 0);
    return { switches: 6, overlapSamples, returningLayerPreserved: true, pointerAboveKeyboardFocus: true };
  });
  await check('desktop Contact: scrolls to footer like homepage navigation', async () => {
    const contact = page.locator('#main-nav .nav-contact');
    assert.equal(await contact.getAttribute('href'), '#contact');
    await contact.click();
    await page.waitForFunction(() => {
      const rect = document.querySelector('footer#contact').getBoundingClientRect();
      return rect.top < innerHeight && rect.bottom <= innerHeight + 2;
    });
    assert.equal(new URL(page.url()).hash, '#contact');
    assert.equal(await page.locator('dialog[open]').count(), 0);
    await page.screenshot({ path: path.join(output, 'contact-desktop.png') });
    assert.notEqual(await page.evaluate(() => document.documentElement.style.overflow), 'hidden');
  });
  await check('celebrity labels: hover and keyboard focus reveal correct name', async () => {
    const cards = page.locator('.celebrity-card');
    for (let index = 0; index < await cards.count(); index++) {
      const card = cards.nth(index);
      await card.hover();
      const caption = await card.locator('.celebrity-name').elementHandle();
      await page.waitForFunction(el => Number(getComputedStyle(el).opacity) >= .99, caption, { timeout: 2500 });
      assert.equal(await card.locator('.celebrity-name').textContent(), await card.getAttribute('aria-label'));
      await page.mouse.move(0, 0);
      await page.keyboard.press('Tab');
      await card.focus();
      await page.waitForFunction(el => Number(getComputedStyle(el).opacity) >= .99, caption, { timeout: 2500 });
    }
    await page.screenshot({ path: path.join(output, 'celebrity-tooltip.png') });
  });
  await check('home: all seven service links preserved and navigate', async () => {
    await page.goto(base, { waitUntil: 'domcontentloaded' });
    await page.locator('.service-grid .service-item').first().waitFor({ state: 'visible' });
    for (const anchor of anchors) assert.ok(await page.locator(`a[href="/services#${anchor}"]`).count(), `Missing home link: ${anchor}`);
    await page.locator('a[href="/services#music-row"]').click();
    await page.waitForURL('**/services#music-row');
    await page.locator('#music-row').waitFor();
  });
  await desktop.close();

  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', hasTouch: true, isMobile: true });
  const mobilePage = await mobile.newPage();
  await ready(mobilePage);
  await check('mobile Contact: menu closes and scrolls to footer like homepage', async () => {
    await mobilePage.getByRole('button', { name: 'Menu', exact: true }).click();
    assert.equal(await mobilePage.locator('.menu-toggle').getAttribute('aria-expanded'), 'true');
    await mobilePage.locator('#main-nav .nav-contact').click();
    await mobilePage.waitForFunction(() => {
      const rect = document.querySelector('footer#contact').getBoundingClientRect();
      return rect.top < innerHeight && rect.bottom <= innerHeight + 2;
    });
    assert.equal(new URL(mobilePage.url()).hash, '#contact');
    assert.equal(await mobilePage.locator('dialog[open]').count(), 0);
    assert.equal(await mobilePage.locator('.menu-toggle').getAttribute('aria-expanded'), 'false');
    await mobilePage.screenshot({ path: path.join(output, 'contact-mobile.png') });
  });
  await check('navigation: service menu items and destinations match homepage', async () => {
    const links = target => target.locator('#main-nav a').evaluateAll(items => items.map(el => ({ text: el.textContent.trim(), href: el.getAttribute('href') })));
    const servicesLinks = await links(mobilePage);
    await mobilePage.goto(base, { waitUntil: 'domcontentloaded' });
    await mobilePage.locator('.site-header').waitFor();
    assert.deepEqual(servicesLinks, await links(mobilePage));
    assert.deepEqual(servicesLinks, [
      { text: 'Services', href: '/services' },
      { text: 'About', href: '/#about-row' },
      { text: 'Contact', href: '#contact' },
    ]);
    return servicesLinks;
  });
  await mobile.close();
} finally {
  await browser.close();
  const report = { browser: 'Chrome headless', base, recordedAt: new Date().toISOString(), results };
  const reportName = checkFilter ? 'results-focused.json' : 'results.json';
  await writeFile(path.join(output, reportName), JSON.stringify(report, null, 2));
  const failed = results.filter(result => !result.passed);
  if (revision && !process.env.SERVICES_CHECK_FILTER) {
    await writeFile(path.join(root, 'design', 'services-revision-verification.json'), JSON.stringify({
      scope: 'Annotated services revision: Figma right-aligned navigation, automatic carousel without playback button, uniform KOL images, matching smooth KOL/OOH hover',
      browser: report.browser,
      recordedAt: report.recordedAt,
      command: 'SERVICES_REVISION=1 node scripts/verify-services.mjs',
      passed: results.length - failed.length,
      total: results.length,
      viewports: [1920, 390, 1440],
      screenshots: ['services-1920.png', 'services-390.png', 'hero-navigation.png', 'kol-rest.png', 'kol-hover.png', 'ooh-rest.png', 'ooh-hover.png'].map(file => `tmp/services-revision/${file}`),
      results,
    }, null, 2) + '\n');
  }
  if (!checkFilter) {
    await writeFile(path.join(root, 'design', 'services-verification.json'), JSON.stringify({
      scope: 'Services page',
      browser: report.browser,
      recordedAt: report.recordedAt,
      command: 'node scripts/verify-services.mjs',
      passed: results.length - failed.length,
      total: results.length,
      viewports: [1920, 1440, 1024, 768, 390, 320],
      screenshots: [1920, 1440, 1024, 768, 390, 320].map(width => `tmp/services-verification/services-${width}.png`).concat(['tmp/services-verification/contact-desktop.png', 'tmp/services-verification/contact-mobile.png', 'tmp/services-verification/celebrity-tooltip.png']),
      results,
    }, null, 2));
  }
  console.log(`\n${results.length - failed.length}/${results.length} checks passed. Report: ${path.join(output, reportName)}`);
  if (failed.length) process.exitCode = 1;
}
