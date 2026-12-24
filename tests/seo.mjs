import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { absolute, categories, ids, path, tools } from '../src/config.ts';

// Parse the static output without running any client scripts.
export async function checkSeo(browser, urls) {
  const files = (await readdir('dist', { recursive: true })).filter((f) =>
    f.endsWith('.html'),
  );
  const titles = new Set(),
    descriptions = new Set();
  const routes = files.map(
    (f) => '/' + f.replaceAll('\\', '/').replace(/index\.html$/, ''),
  );
  assert(!urls.includes('/404.html'));
  assert.deepEqual([...urls, '/404.html'].sort(), [...routes].sort());
  const robots = await readFile('dist/robots.txt', 'utf8');
  assert(robots.includes('Sitemap: ' + absolute('/sitemap.xml')));
  assert.match(robots, /^Allow: \/\s*$/m);
  const png = await readFile('dist/og.png');
  assert.equal(png.toString('ascii', 1, 4), 'PNG');
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
  const page = await browser.newPage();
  try {
    for (const [i, file] of files.entries()) {
      const route = routes[i],
        canonical = absolute(route);
      const data = await page.evaluate(
        (html) => {
          const doc = new DOMParser().parseFromString(html, 'text/html');
          const all = (selector) => Array.from(doc.querySelectorAll(selector));
          const one = (selector) => {
            const matches = all(selector);
            if (matches.length !== 1)
              throw Error(selector + ' count ' + matches.length);
            return matches[0];
          };
          const meta = (key) =>
            one(
              'meta[' +
                (key.startsWith('og:') ? 'property' : 'name') +
                '="' +
                key +
                '"]',
            ).content;
          const keys = [
            'description',
            'og:title',
            'og:description',
            'og:type',
            'og:url',
            'og:site_name',
            'og:locale',
            'og:image',
            'og:image:width',
            'og:image:height',
            'og:image:alt',
            'twitter:card',
            'twitter:title',
            'twitter:description',
            'twitter:image',
          ];
          const words = (selector) =>
            all(selector)
              .map((el) => el.textContent.trim())
              .join(' ')
              .split(/\s+/).length;
          return {
            title: one('title').textContent.trim(),
            h1: one('h1').textContent.trim(),
            canonical: one('link[rel=canonical]').getAttribute('href'),
            levels: all('h1,h2,h3,h4,h5,h6').map((el) => Number(el.tagName[1])),
            tags: Object.fromEntries(keys.map((k) => [k, meta(k)])),
            robots: doc.querySelector('meta[name=robots]')?.content,
            schema: all('script[type="application/ld+json"]').flatMap(
              (el) => JSON.parse(el.textContent)['@graph'],
            ),
            guide: words('article'),
            hub: words('.intro,article p'),
            questions: all('article details').length,
            links: all('article a').map((a) => a.getAttribute('href')),
          };
        },
        await readFile('dist/' + file, 'utf8'),
      );
      const { title, h1, tags, levels, schema } = data;
      const description = tags.description;
      assert(title && !titles.has(title), route);
      assert(description.trim() && !descriptions.has(description), route);
      titles.add(title);
      descriptions.add(description);
      assert(
        h1 && levels.every((n, j) => n <= (levels[j - 1] ?? 0) + 1),
        route,
      );
      assert.equal(data.canonical, canonical, route);
      assert.equal(
        data.robots,
        route === '/404.html' ? 'noindex' : undefined,
        route,
      );
      const image = absolute('/og.png');
      assert(tags['og:image:alt'].trim(), route);
      assert.deepEqual(
        tags,
        {
          description,
          'og:title': title,
          'og:description': description,
          'og:type': 'website',
          'og:url': canonical,
          'og:site_name': 'ProperSums',
          'og:locale': 'en_GB',
          'og:image': image,
          'og:image:width': '1200',
          'og:image:height': '630',
          'og:image:alt': tags['og:image:alt'],
          'twitter:card': 'summary_large_image',
          'twitter:title': title,
          'twitter:description': description,
          'twitter:image': image,
        },
        route,
      );
      const id = ids.find((key) => path(key) === route);
      const types = schema.map((node) => node['@type']);
      assert.doesNotMatch(
        JSON.stringify(schema),
        /FAQPage|HowTo|aggregateRating|ratingValue/,
      );
      if (route === '/') {
        assert.equal(h1, 'Free Unit Converter and Calculators for the UK');
        assert.equal(
          title,
          'Unit Converter UK: Free Online Calculators | ProperSums',
        );
        assert.equal(
          description,
          'Free UK unit converters for weight, cooking, length, dates, storage and more. Instant results, clear formulas and reference tables, no sign-up.',
        );
        assert.deepEqual(types, ['WebSite', 'Organization']);
        assert(data.guide >= 800 && data.guide <= 1200);
        assert.equal(data.questions, 5);
        for (const category of Object.keys(categories))
          assert(data.links.includes('/' + category + '/'));
      } else if (id) {
        assert.equal(h1, tools[id].h1);
        assert.equal(title, tools[id].title);
        assert.equal(description, tools[id].description);
        assert.deepEqual(types, [
          'WebPage',
          'WebApplication',
          'BreadcrumbList',
        ]);
      } else if (Object.hasOwn(categories, route.slice(1, -1))) {
        assert(data.hub >= 80 && data.hub <= 150, route + ' ' + data.hub);
      }
    }
  } finally {
    await page.close();
  }
  console.log(
    'Checked built HTML and social metadata for',
    files.length,
    'pages',
  );
}
