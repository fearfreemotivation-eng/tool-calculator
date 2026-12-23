// Run against npm run preview. An optional BEFORE directory enables build comparisons.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { readFileSync, mkdirSync } from 'node:fs';
import { ADS_ENABLED, tools, ids, path, SITE_NAME, SITE_URL } from '../src/config.ts';
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
const base = 'http://127.0.0.1:4321';
const urls = [
  ...(await (await fetch(base + '/sitemap.xml')).text()).matchAll(
    /<loc>(.*?)<\/loc>/g,
  ),
].map((m) => m[1].replace(SITE_URL, ''));
urls.push('/404.html');
const keys = {
  stone: [[14, 98, 100, 112, 140, 150, 180]],
  liquid: [[0.5, 1, 2, 5, 10]],
  ounce: [
    [0.5, 1, 2.5, 4, 5, 8, 16, 28],
    [100, 250, 500],
  ],
  jug: [[50, 100, 200, 250]],
  heat: [[-459.67, -40, 0, 32, 68, 98.6, 212]],
};
const issues = [];
function check(ok, ...info) {
  if (!ok) {
    issues.push(info);
    console.warn(...info);
  }
}
const p = await browser.newPage({ hasTouch: true, reducedMotion: 'reduce' });
p.setDefaultTimeout(3500);
p.on('pageerror', (e) => check(false, String(e)));
const el = (s) => p.locator(s);
const goto = async (url) => {
  await p.goto(base + url);
  await p.evaluate(() => document.fonts.ready);
};
const resize = (width, height = 640) => p.setViewportSize({ width, height });
const measure = async (label) => {
  const data = await p.evaluate(() =>
    ['.amount-row', '#result'].map(
      (s) => document.querySelector(s).getBoundingClientRect().bottom + scrollY,
    ),
  );
  console.log(label, ...data);
  check(
    data.every((v) => v <= 640),
    label,
    data,
  );
  await fit(label);
};
const fit = async (label) =>
  check(
    await p.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
    'overflow',
    label,
  );
const grids = () =>
  el('table').evaluateAll((ts) =>
    ts.map((t) =>
      Array.from(t.rows, (r) =>
        Array.from(r.cells, (c) => c.textContent.replaceAll('\u00a0', ' ')),
      ),
    ),
  );
const match = async (n, i = 0) =>
  assert.deepEqual(
    await el('tbody tr[aria-current]').evaluateAll((rows) =>
      rows.map((r) => [
        +r.cells[0].textContent,
        [...document.querySelectorAll('table')].indexOf(r.closest('table')),
      ]),
    ),
    n === null ? [] : [[n, i]],
  );
try {
  const staticPage = await browser.newPage({
    javaScriptEnabled: false,
    viewport: { width: 360, height: 640 },
  });
  if (!process.env.INTERACTIONS_ONLY)
    for (const w of [360, 1366, 320, 390, 639, 640, 768, 1024, 1440]) {
      const h = w === 1366 ? 768 : 640;
      await resize(w, h);
      for (const url of urls) {
        await goto(url);
        const id = ids.find((k) => path(k) === url);
        await fit([w, url]);
        assert.equal(await el('.logo').innerText(), SITE_NAME);
        const small = await el(
          'a:visible,button:visible,input:visible,select:visible,summary:visible',
        ).evaluateAll((nodes) =>
          nodes
            .filter((n) => n.offsetWidth < 44 || n.offsetHeight < 44)
            .map((n) => n.outerHTML.slice(0, 65)),
        );
        check(!small.length, 'targets', url, w, small);
        if (w === 360 && process.env.BEFORE) {
          const html = readFileSync(
            process.env.BEFORE + url + (url.endsWith('/') ? 'index.html' : ''),
            'utf8',
          );
          const [a, b] = await p.evaluate((html) => {
            const snapshot = (d) =>
              [
                ...d.querySelectorAll(
                  'title,meta,link[rel=canonical],script[type="application/ld+json"],h1,article h2,article section>p,article li,article details,article a,time',
                ),
              ].map((n) =>
                n.matches('meta,link') ? n.outerHTML : n.textContent.trim(),
              );
            return [
              snapshot(new DOMParser().parseFromString(html, 'text/html')),
              snapshot(document),
            ];
          }, html);
          assert.deepEqual(a, b);
          if (id) {
            const old = await p.evaluate(
              (html) =>
                [
                  ...new DOMParser()
                    .parseFromString(html, 'text/html')
                    .querySelectorAll('table'),
                ].map((t) =>
                  Array.from(t.rows, (r) =>
                    Array.from(r.cells, (c) => c.textContent),
                  ),
                ),
              html,
            );
            assert.deepEqual(await grids(), old);
            console.log(
              id,
              await el('h1').innerText(),
              JSON.stringify(old[0][0]),
            );
          }
        }
        if (
          !process.env.SKIP_SCREENSHOTS &&
          (id || url === '/') &&
          [360, 1366].includes(w)
        ) {
          const dir = 'design-screenshots/' + w + 'x' + h;
          mkdirSync(dir, { recursive: true });
          await p.screenshot({
            path: dir + '/' + (id ? tools[id].slug : 'home') + '.png',
          });
        }
        if (id) {
          const frames = await el('.reference-frame').evaluateAll((fs) =>
            fs.map((f) => [
              f.scrollWidth - f.clientWidth,
              f.getAttribute('tabindex'),
            ]),
          );
          for (const [dx, tab] of frames)
            check(tab === (dx ? '0' : null), 'table focus', w, url, dx, tab);
          if (w === 360) {
            await staticPage.goto(base + url);
            await staticPage.evaluate(() => document.fonts.ready);
            const initial = (page) =>
              page.evaluate(() =>
                ['#amount', '#result', '#calculator'].map((s) => {
                  const e = document.querySelector(s);
                  return [e.value ?? e.innerText, e.offsetTop, e.offsetHeight];
                }),
              );
            assert.deepEqual(await initial(p), await initial(staticPage));
            await measure(id);
            assert.equal(frames[0][0], { jug: 170, liquid: 66 }[id] || 0);
            const data = await grids();
            assert.deepEqual(
              data.map((t) => t.slice(1).map((row) => Number(row[0]))),
              keys[id],
            );
            await match(tools[id].initial);
            for (const n of keys[id][0]) {
              await p.fill('#amount', String(n));
              await match(n);
            }
            for (const raw of ['101.23456', '', 'bad']) {
              await p.fill('#amount', raw);
              await match(null);
            }
            await p.locator('#amount').blur();
            await measure(id + ' invalid');
            assert.deepEqual(await grids(), data);
            await p.click('#reset');
            await measure(id + ' reset');
            await p.click('#swap');
            await match(null);
            assert.equal(await el('h1').innerText(), tools[id].h1);
            if (id === 'stone') await measure('mixed');
            if (id === 'ounce') {
              await p.fill('#amount', '100');
              await match(100, 1);
            }
          }
        }
        if (w === 320 || w === 1440) {
          await p.evaluate(
            () => (document.documentElement.style.fontSize = '200%'),
          );
          await fit(['200%', w, url]);
        }
      }
      console.log(w, 'complete');
    }
  await resize(360);
  await goto('/');
  await p.click('#menu');
  assert(await el('#categories').isVisible());
  await p.keyboard.press('Escape');
  assert(await el('#menu:focus').count());
  assert(!(await el('#categories').isVisible()));
  await p.click('#find');
  await p.waitForURL(base + '/#search');
  await p.fill('#search', '  MiLK ');
  assert.equal(await el('main [data-search]:visible').count(), 2);
  await p.click('main .finder button');
  assert(await el('#search:focus').count());
  const cdp = await p.context().newCDPSession(p);
  await cdp.send('DOM.enable');
  await cdp.send('CSS.enable');
  await p.evaluate(() => {
    for (const [i, c] of Array.from('½−≈°').entries()) {
      const span = document.createElement('span');
      span.id = 'glyph' + i;
      span.textContent = c;
      document.body.prepend(span);
    }
  });
  await p.screenshot();
  const { root } = await cdp.send('DOM.getDocument');
  for (let i = 0; i < 4; i++) {
    const { nodeId } = await cdp.send('DOM.querySelector', {
      nodeId: root.nodeId,
      selector: '#glyph' + i,
    });
    const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId });
    console.log('½−≈°'[i], fonts);
    assert(
      fonts.length === 1 &&
        fonts[0].isCustomFont &&
        fonts[0].familyName.includes('Source Sans 3'),
    );
  }
  for (const id of ['liquid', 'jug']) {
    await goto(path(id));
    const frame = el('.reference-frame');
    await frame.focus();
    for (let i = 0; i < 8; i++) await p.keyboard.press('ArrowRight');
    await p.waitForTimeout(350);
    const end = () =>
      frame.evaluate((f) => {
        const row = f.querySelector('tbody tr'),
          x = f.getBoundingClientRect();
        return (
          f.scrollLeft > 0 &&
          Math.abs(row.cells[0].getBoundingClientRect().left - x.left - 1) <
            2 &&
          row.lastElementChild.getBoundingClientRect().right <= x.right + 1
        );
      });
    assert(await end(), 'keyboard ' + id);
    await frame.evaluate((f) => {
      f.scrollLeft = 0;
      f.scrollIntoView({ block: 'center' });
    });
    const y = (await frame.boundingBox()).y + 90;
    for (const [type, x] of [
      ['touchStart', 300],
      ['touchMove', 245],
      ['touchMove', 170],
      ['touchMove', 53],
      ['touchEnd', 0],
    ]) {
      await cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: x ? [{ x, y }] : [],
      });
    }
    await p.waitForTimeout(400);
    assert(await end(), 'touch ' + id);
    await p.evaluate(() => scrollTo(0, 0));
    if (id === 'liquid') {
      for (const unit of ['L', 'UK pint', 'UK gallon']) {
        await p.selectOption('#volume', unit);
        await match(unit === 'L' ? 1 : null);
        await measure(unit);
        await p.selectOption('#food', 'Custom');
        await p.fill('#custom', '1.5');
        await measure(unit + ' custom');
        await p.click('#swap');
        await measure(unit + ' reverse');
        await p.click('#reset');
      }
    } else {
      await p.click('[data-food=Custom]');
      await p.fill('#custom', '0');
      await p.keyboard.press('Enter');
      await measure('jug invalid density');
      await p.fill('#custom', '0.8');
      await measure('jug custom');
    }
  }
  await goto(path('ounce'));
  await p.fill('#amount', '2.50');
  await match(2.5);
  await p.fill('#amount', '1/2');
  await match(0.5);
  await p.selectOption('#mode', 'troy oz');
  await match(null);
  await measure('troy');
  await p.selectOption('#mode', 'fluid');
  for (const unit of ['UK fl oz', 'US fl oz']) {
    await p.selectOption('#region', unit);
    await p.selectOption('#food', 'Milk');
    await measure(unit);
    await match(null);
    await p.selectOption('#food', 'Custom');
    await p.fill('#custom', '0');
    await p.keyboard.press('Enter');
    await measure(unit + ' invalid density');
    await p.fill('#custom', '1.2');
    await measure(unit + ' custom');
    await p.click('#swap');
    await measure(unit + ' reverse');
    await p.click('#swap');
    assert.equal(await el('h1').innerText(), tools.ounce.h1);
  }
  for (const id of ['ounce', 'heat']) {
    await goto(path(id));
    const values = () =>
      el('[data-preset]').evaluateAll((bs) =>
        bs.map((b) => Number(b.dataset.preset)),
      );
    const mobile =
      id === 'heat' ? [-40, 0, 32, 68, 212] : [5, 28, 0.5, 2.5, 8, 16];
    for (const width of [639, 640, 360]) {
      await resize(width);
      await p.waitForTimeout(100);
      const ordered = width < 640 ? mobile : [...mobile].sort((a, b) => a - b);
      assert.deepEqual(await values(), ordered);
      const chips = el('[data-preset]');
      await chips.first().focus();
      for (const n of ordered) {
        assert.equal(
          await el('[data-preset]:focus').getAttribute('data-preset'),
          String(n),
        );
        await p.keyboard.press('Enter');
        assert.equal(await el('#amount').inputValue(), String(n));
        assert.equal(
          await el('[data-preset][aria-pressed=true]').getAttribute(
            'data-preset',
          ),
          String(n),
        );
        assert.equal(await el('h1').innerText(), tools[id].h1);
        await p.keyboard.press('Tab');
      }
      await chips.first().tap();
      await chips.first().focus();
      const first = ordered[0];
      await resize(width === 639 ? 640 : 639);
      await p.waitForTimeout(120);
      assert.equal(
        await el('[data-preset]:focus').getAttribute('data-preset'),
        String(first),
      );
      assert.equal(
        await el('[data-preset][aria-pressed=true]').getAttribute(
          'data-preset',
        ),
        String(first),
      );
    }
    await resize(360);
    await el('[data-preset]')
      .first()
      .evaluate((b) => {
        for (let n = 300; n < 342; n++) {
          const copy = b.cloneNode(true);
          copy.dataset.preset = n;
          copy.textContent = n === 341 ? '1234567890'.repeat(12) : n;
          copy.setAttribute('aria-pressed', 'false');
          b.parentElement.append(copy);
        }
      });
    assert.equal(await el('[data-preset]:visible').count(), mobile.length + 42);
    await fit('synthetic');
  }
  await goto(path('heat'));
  await p.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined }),
  );
  await p.click('#copy');
  assert(await el('#fallback').innerText());
  await p.fill('#amount', '-460');
  await p.keyboard.press('Enter');
  assert.equal(await el('#fallback').innerText(), '');
  assert.equal(await el('#amount').getAttribute('aria-invalid'), 'true');
  assert.equal(await el('#result').innerText(), '');
  await p.keyboard.press('Tab');
  assert.equal(
    await p.evaluate(
      () => getComputedStyle(document.activeElement).outlineWidth,
    ),
    '3px',
  );
  assert.equal(
    await el('#swap').evaluate((b) => getComputedStyle(b).transitionDuration),
    '0s',
  );
  await p.route(/ads|doubleclick/, (route) => route.abort());
  await p.reload();
  assert.deepEqual(
    await el('.ad').evaluateAll((as) => as.map((a) => a.offsetHeight)),
    ADS_ENABLED ? [278, 278] : [],
  );
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 320,
    height: 200,
    deviceScaleFactor: 4,
    mobile: false,
  });
  for (const url of urls) {
    await goto(url);
    await fit('400% ' + url);
  }
  console.log('interaction checks complete');
} finally {
  await browser.close();
}
assert.deepEqual(issues, []);
