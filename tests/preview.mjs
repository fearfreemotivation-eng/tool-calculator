import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import {
  ADS_ENABLED,
  SITE_URL,
  tools,
  ids,
  path,
  updated,
} from '../src/config.ts';
import { preview } from 'astro';
const server = await preview({
  server: { host: '127.0.0.1', port: 0 },
  logLevel: 'error',
});
const base = 'http://127.0.0.1:' + server.port;
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
const errors = [],
  links = new Set();
const expected = {
  weight: '11 st 0.32 lb',
  height: '5 ft 10.08 in',
  angle: 'π/18 rad',
  area: '288 in²',
  stone: '7 st 2 lb',
  liquid: '1 kg',
  jug: '100 ml',
  heat: '255.37 K',
  ounce: '28.35 g',
};
const swapped = {
  weight: '70 kg',
  height: '178 cm',
  angle: '10 °',
  stone: '100 lb',
  liquid: '1 L',
  jug: '100 g',
  heat: '0 °F',
  ounce: '1 oz',
};
try {
  await mkdir('screenshots', { recursive: true });
  const xml = await (await fetch(base + '/sitemap.xml')).text();
  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) =>
    m[1].replace(SITE_URL, ''),
  );
  assert.equal(new Set(urls).size, 19);
  // Check each guide's answers and examples on its own route. Allow the
  // questions to be phrased naturally, including spaces between values and units.
  const guideChecks = {
    weight: [
      /70 kg is about 11 st 0.32 lb/,
      /20 st 0 lb/,
      /18 st 8 lb/,
      /7 st 2 lb/,
    ],
    height: [/177.8 cm/, /155.448 cm/, /5 ft 10.08 in/],
    angle: [/π\/18/, /5π\/9/, /5π\/2/],
    area: [/279.00 in²/, /113.10 in²/],
    stone: [
      /100 lb is 7 st 2 lb/i,
      /divide .*pounds by 14/i,
      /100 ÷ 14.*remainder of 2/i,
      /7\.2 st is 7 st 2\.8 lb/i,
      /150 lb is 10 st 10 lb/i,
      /7 × 14 \+ 2 = 100 lb/i,
    ],
    liquid: [
      /litre of water weighs about 1 kg/i,
      /kg = L × density/i,
      /four-pint UK bottle.*2\.34 kg/i,
      /litre of milk.*1\.03 kg/i,
      /UK pint of olive oil.*0\.52 kg/i,
      /2\.06 kg of milk.*2 L/i,
    ],
    jug: [
      /mass.*grams.*volume.*millilitres/i,
      /divide .*grams by .*density in g\/ml/i,
      /100 g of milk.*97\.09 ml/i,
      /100 g of wheat flour.*191\.94 ml/i,
      /100 ml of olive oil.*91\.8 g/i,
    ],
    ounce: [
      /5 oz.*141\.75 g/i,
      /28 oz.*793\.79 g/i,
      /100 g is about 3\.53 regular ounces/i,
      /troy ounce weighs 31\.1034768 g/i,
      /UK fluid ounce of water.*28\.41 g/i,
      /divide the grams by the same number/i,
    ],
    heat: [
      /0 °F is about 255\.37 K/i,
      /−17\.78 °C/,
      /K = \(°F \+ 459\.67\) × 5\/9/,
      /−459\.67 °F/,
      /−40 °F is 233\.15 K/,
      /−40 °C/,
      /°F = K × 9\/5 − 459\.67/,
      /273\.15 K equals 32 °F/,
    ],
  };
  for (const width of [320, 360, 375, 768, 1366, 1440]) {
    const height = width === 360 ? 640 : 768;
    const page = await browser.newPage({
      viewport: { width, height },
      permissions: ['clipboard-read', 'clipboard-write'],
    });
    page.setDefaultTimeout(3000);
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(page.url() + ': ' + msg.text());
    });
    let copy = '';
    const titles = new Set(),
      descriptions = new Set();
    const el = (s) => page.locator(s);
    const result = async (v) =>
      assert.equal(
        await el('#error:visible, #result:not(:empty)')
          .innerText()
          .then((t) => t.replaceAll('\u00a0', ' ')),
        v,
        page.url() +
          ' expected ' +
          v +
          ' got ' +
          (await el('#error:visible, #result:not(:empty)')
            .innerText()
            .then((t) => t.replaceAll('\u00a0', ' '))),
      );
    const click = (s) => el('#' + s).click();
    const fill = (v) => el('#amount').fill(v);
    const select = (key, v) => el('#' + key).selectOption(v);
    const visible = async (selector) => {
      const box = await el(selector).boundingBox();
      assert(
        box && box.y >= 0 && box.y + box.height <= height,
        selector + ' outside viewport ' + JSON.stringify(box),
      );
    };
    for (const url of [...urls, '/404.html', '/robots.txt', '/sitemap.xml']) {
      const res = await page.goto(base + url);
      assert(res.ok(), url + ' ' + res.status());
      if (url.endsWith('.txt') || url.endsWith('.xml')) continue;
      await page.evaluate(() => document.fonts.ready);
      const title = await page.title();
      assert(title.length < 60 && !titles.has(title), title);
      titles.add(title);
      const desc = await el('meta[name=description]').getAttribute('content');
      assert(desc && !descriptions.has(desc));
      descriptions.add(desc);
      assert.equal(await el('html').getAttribute('lang'), 'en-GB');
      assert.equal(
        await el('link[rel=canonical]').getAttribute('href'),
        SITE_URL + url,
      );
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        url,
      );
      for (const a of await el('a').evaluateAll((as) => as.map((a) => a.href)))
        if (a.startsWith(base)) links.add(a);
      if (url === '/') {
        await el('#search').fill('milk');
        assert.equal(await el('[data-search]:visible').count(), 2);
        await el('#search').fill('zzzzz');
        assert.equal(await el('[data-search]:visible').count(), 0);
        if (width === 360) {
          await click('menu');
          assert(await el('#categories').isVisible());
          await click('menu');
        }
      }
      const id = ids.find((i) => path(i) === url);
      if (!id) continue;
      await visible('#amount');
      await visible('#result');
      await result(expected[id]);
      assert(
        (await res.text()).includes('id="result"') &&
          (await page.evaluate(
            ([html, value]) =>
              new DOMParser()
                .parseFromString(html, 'text/html')
                .querySelector('output#result')
                ?.textContent.replaceAll('\u00a0', ' ') === value,
            [await res.text(), expected[id]],
          )),
      );
      assert.equal(await el('.ad').count(), ADS_ENABLED ? 2 : 0);
      const questions = await el('details summary').allTextContents();
      assert([5, 6].includes(questions.length));
      assert.equal(new Set(questions).size, questions.length);
      const guide = await el(
        'article section > p, article li, article details',
      ).evaluateAll((nodes) =>
        nodes
          .map((n) => n.textContent)
          .join(' ')
          .replace(/\s+/g, ' '),
      );
      for (const answer of guideChecks[id])
        assert.match(guide, answer, url + ' ' + answer);
      assert.equal(
        await el('time').innerText(),
        new Date(updated).toLocaleDateString('en-GB', {
          dateStyle: 'long',
          timeZone: 'UTC',
        }),
      );
      const graph = JSON.parse(
        await el('script[type="application/ld+json"]').textContent(),
      )['@graph'];
      assert.deepEqual(
        graph.map((o) => o['@type']),
        ['WebPage', 'WebApplication', 'BreadcrumbList'],
      );
      assert.equal(graph[0].name, title);
      assert.deepEqual(
        await el('#calculator :is(input,button,select):visible').evaluateAll(
          (nodes) =>
            nodes
              .filter((n) => n.offsetHeight < 44 || n.offsetWidth < 44)
              .map((n) => n.outerHTML),
        ),
        [],
      );
      assert.equal(
        await el('.ad').evaluateAll(
          (nodes, height) =>
            nodes.every(
              (n) => !n.childElementCount && n.offsetHeight === height,
            ),
          width < 768 ? 278 : 118,
        ),
        true,
      );
      copy += await page
        .locator('main')
        .evaluate((main) =>
          main.textContent.toLowerCase().replace(/\s+/g, ' '),
        );
      if (!process.env.SKIP_SCREENSHOTS && width === 360)
        await page.screenshot({
          path: 'screenshots/' + tools[id].slug + '.png',
        });
      await click('copy');
      await page.waitForFunction(
        () => document.querySelector('#status').textContent === 'Copied',
      );
      assert.equal(
        await page.evaluate(() => navigator.clipboard.readText()),
        expected[id],
      );
      if (['weight', 'height', 'angle', 'area'].includes(id)) {
        assert.equal(await el('tbody tr').count(), id === 'angle' ? 9 : 7);
        if (id !== 'area') {
          await click('swap');
          await result(swapped[id]);
          await click('swap');
          assert.equal(
            await el('#amount').inputValue(),
            String(tools[id].initial),
          );
        }
        await fill('');
        assert(await el('#copy').isDisabled());
        assert.equal(await el('#result').textContent(), '');
        await fill('invalid');
        assert(await el('#copy').isDisabled());
        await click('reset');
        if (id === 'weight') {
          await select('mode', 'lb');
          await fill('280');
          await result('20 st 0 lb');
          await fill('13.999');
          await result('1 st 0 lb');
          await select('mode', 'st');
          await fill('7');
          await el('#extra').fill('2');
          await result('45.36 kg');
        }
        if (id === 'height') {
          await fill('5′10″');
          await result('177.8 cm');
          await select('mode', 'pair');
          await fill('5');
          await el('#extra').fill('12');
          assert(await el('#copy').isDisabled());
          await el('#extra').fill('10');
          await result('177.8 cm');
        }
        if (id === 'angle') {
          await fill('100');
          await result('5π/9 rad');
          await select('places', '3');
          assert.match(await el('#detail').innerText(), /1\.745/);
          await click('swap');
          await fill('pi/2');
          await result('90 °');
          await fill('π/0');
          assert(await el('#copy').isDisabled());
        }
        if (id === 'area') {
          await select('mode', 'circle');
          assert(await el('#extra').isHidden());
          await fill('12');
          await result('113.1 in²');
          await select('mode', 'triangle');
          await el('#quantity').fill('2');
          await result('144 in²');
          await select('mode', 'rectangle');
          await select('unit', 'mm');
          await select('second', 'mm');
          await fill('600');
          await el('#extra').fill('300');
          await el('#quantity').fill('1');
          await result('279 in²');
        }
        await click('reset');
        await result(expected[id]);
        console.log(width, id, 'passed');
        continue;
      }
      await click('swap');
      await result(swapped[id]);
      await click('swap');
      assert.equal(await el('#amount').inputValue(), String(tools[id].initial));
      await click('swap');
      if (id === 'stone') {
        assert.equal(await el('#extra').inputValue(), '2');
        await el('#extra').fill('3');
        await result('101 lb');
      }
      if (id === 'heat') {
        await fill('-1');
        await el('#amount').blur();
        await result('Kelvin cannot be negative.');
      }
      await click('reset');
      await result(expected[id]);
      await fill('');
      assert(await el('#error').isHidden());
      await el('#amount').blur();
      await result('Enter a valid number.');
      await fill('invalid');
      await el('#amount').blur();
      await result('Enter a valid number.');
      await fill('-460');
      assert(await el('#copy').isDisabled());
      await click('reset');
      for (const button of await el('[data-preset]').all()) {
        await button.click();
        assert.equal(
          await el('#amount').inputValue(),
          await button.getAttribute('data-preset'),
        );
        assert(!(await el('#copy').isDisabled()));
      }
      const row = async (i = 0) =>
        el('tbody')
          .first()
          .locator('tr')
          .nth(i)
          .locator('th,td')
          .allTextContents();
      if (id === 'liquid') {
        await select('food', 'Milk');
        await fill('2');
        await result('2.06 kg');
        assert.equal((await row(2))[1], '2.06');
        await click('swap');
        await result('2 L');
        await click('swap');
        await select('food', 'Custom');
        await el('#custom').fill('1.5');
        await result('3 kg');
        await visible('#result');
        assert.equal((await row(2))[1], '3');
        await el('#custom').fill('0');
        assert(await el('table').isHidden());
        await select('food', 'Milk');
        await select('volume', 'UK pint');
        await fill('4');
        await result('2.34 kg');
        await select('volume', 'UK gallon');
        await fill('1');
        await result('4.68 kg');
        assert.equal(await el('th').first().innerText(), 'UK gallon');
      }
      if (id === 'jug') {
        await el('[data-food="Wheat flour"]').click();
        await result('191.94 ml');
        assert(await el('#warning').isVisible());
        assert.equal((await row(1))[1], '191.94');
        await el('[data-food=Custom]').click();
        await el('#custom').fill('2');
        await result('50 ml');
        await visible('#result');
        await click('swap');
        await result('100 g');
      }
      if (id === 'ounce') {
        assert.equal((await row(4))[1], '141.75');
        assert.equal((await row(7))[1], '793.79');
        assert.equal(
          await el('table').nth(1).locator('td').first().innerText(),
          '3.53',
        );
        await fill('2 1/2');
        await result('70.87 g');
        await fill('1/2');
        await result('14.17 g');
        await fill('1');
        await select('mode', 'troy oz');
        await result('31.1 g');
        await select('mode', 'fluid');
        await result('28.41 g');
        await select('region', 'US fl oz');
        await result('29.57 g');
        await select('food', 'Milk');
        await result('30.46 g');
        await visible('#result');
        assert.equal((await row(1))[1], '30.46');
      }
      if (id === 'heat') {
        await fill('40');
        await click('sign');
        await result('233.15 K');
        await fill('-459.67');
        await result('0 K');
      }
      if (id === 'stone') {
        await fill('13.999999');
        await result('1 st 0 lb');
      }
      await click('reset');
      await result(expected[id]);
      console.log(width, id, 'passed');
    }
    for (const excluded of [
      'suggested next step',
      'cite or embed',
      'common mistakes',
    ])
      assert(!copy.includes(excluded));
    console.log(width, titles.size, 'pages + robots and sitemap');
    await page.close();
  }
  for (const href of links) {
    const response = await fetch(href);
    assert(response.ok, href);
    if (href.includes('#'))
      assert(
        (await response.text()).includes(
          'id="' + new URL(href).hash.slice(1) + '"',
        ),
      );
  }
  console.log(links.size, 'internal destinations, zero broken');
  assert.deepEqual(errors, []);
  console.log('Zero console or page errors');
} finally {
  await browser.close();
  await server.stop();
}
