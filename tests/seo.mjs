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
  assert.equal(
    robots,
    ['User-agent: *', 'Allow: /', 'Disallow: /cdn-cgi/', '', 'Sitemap: ' + absolute('/sitemap.xml'), ''].join('\n'),
  );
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
              (el) => {
                if (el.textContent.includes('<')) throw Error('Unescaped < in JSON-LD');
                const graph = JSON.parse(el.textContent);
                if (graph['@context'] !== 'https://schema.org') throw Error('Unexpected context');
                return graph['@graph'] ?? graph;
              },
            ),
            guide: words('article'),
            hub: words('.intro,article p'),
            questions: all('article > details').map(el => [
              el.querySelector('summary').textContent.trim(),
              el.querySelector('p').textContent.trim(),
            ]),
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
        /HowTo|aggregateRating|ratingValue|"rating"|"offers"|"Offer"|"Rating"/i,
      );
      const faq = schema.filter(node => node['@type'] === 'FAQPage');
      assert.equal(faq.length, Number(Boolean(id) || route === '/'), route);
      if (faq.length) {
        const names = data.questions.map(([name]) => name.toLowerCase().replace(/\s+/g, ' '));
        assert(names.length && names.length === new Set(names).size, route);
        assert.deepEqual(faq[0], {
          '@type': 'FAQPage',
          inLanguage: 'en-GB',
          mainEntity: data.questions.map(([name, text]) => ({
            '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text },
          })),
        }, route);
        checkAnswers(id, data.questions);
      }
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
        assert.deepEqual(types, ['WebSite', 'Organization', 'FAQPage']);
        assert(data.guide >= 800 && data.guide <= 1200);
        assert.equal(data.questions.length, 5);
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
          'FAQPage',
        ]);
      } else if (Object.hasOwn(categories, route.slice(1, -1))) {
        assert(data.hub >= 80, route + ' ' + data.hub);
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

// Expected numerical examples in the five answers, in display order.
const figures = {
 rental:[[],[],[],[],[],[]],
 portion:[[75],[300,75],[],[],[],[]],
 rise:[[],[5.71],[45],[],[],[]],
 ukMpg:[[4.54609],[4.54609],[],[],[8.8],[4.54609]],
  stone: [[14, 7], [14, 150, 10, 10, 100, 7.1429], [14, 7.2, 7, 2.8, 7, 11.5, 11, 7, 11, 5], [16, 146, 8, 146.5, 10, 6.5, 14], [14, 7, 2, 7, 14, 2, 100]],
  liquid: [[], [1, 1.03], [0.971, 1.089, 1.03, 0.918], [0.52, 0.918], [2.06, 2, 1.03]],
  ounce: [[28.349523125, 28.35, 5, 141.75], [28.349523125, 28, 793.79, 100, 3.53], [3.5, 0.1235, 3.5, 28.349523125], [31.1034768, 28.349523125], [28.41, 29.57, 1]],
  jug: [[], [1, 1, 1, 1.09], [100, 97.09, 1.03], [100, 191.94, 0.521], [100, 91.8, 0.918]],
  heat: [[459.67, 5, 9, 459.67, 32, 273.15], [-459.67, 0], [-40, 233.15, -40], [1, 5, 9, 9, 5], [9, 5, 459.67, 273.15, 32]],
  weight: [[0.45359237, 14, 80, 176.37, 12, 8.37], [70, 11, 0.32], [0.45359237, 14, 14], [260, 18, 8, 280, 20, 0], [7, 2, 7, 2, 14]],
  height: [[12, 2.54, 5, 10, 177.8], [2.54, 12, 178, 5, 10.08], [5.1, 155.448, 10], [12, 12], [100]],
  angle: [[180, 10, 18, 100, 5, 9, 180], [90, 2, 1.570796], [180, 3, 180, 3, 60], [90, 1.570796], [-45, 4]],
  area: [[25.4], [144, 360, 2.5], [1550, 39.3701], [], []],
  kilos: [[6.35029318], [14, 0.45359237, 10, 7, 66.68, 7], [0.7, 9.8, 2.8, 7], [14, 0], [12, 76.2]],
  pints: [[0.56826125, 0.473176473], [0.56826125, 0.473176473, 2.273045], [2, 3, 5, 3.52, 5.28, 8.8, 4.23, 6.34, 10.57], [284.13, 236.59], [1.7598, 0.56826125]],
  birthDate:[[],[],[],[18,15,2005,18,15,2023],[29,28,1,29],[]],
  birthday: [[],  [], [365, 182, 12, 183], [31, 28, 29], [29]],
  power: [[3], [13, 230, 2990, 1, 2392, 0.8], [60, 12, 5, 3], [], [3]],
  until: [[], [0, 0], [31], [23, 25], []],
  bytes: [[1000000, 1048576], [1000000, 48576], [1000000, 1048576], [0.000001], []],
  megabytes: [[1000000, 1048576], [1000000, 2.5, 2500000], [1000, 1, 1, 1024], [], []],
  fluidOz: [[28.4130625, 29.5735295625], [28.41, 29.57], [8, 16, 32, 227.3, 454.61, 909.22, 236.59, 473.18, 946.35], [20, 16], []],
  pounds: [[2.204623, 0.45359237], [50, 50, 100, 10, 110, 110.23], [200, 0.2, 0.440925, 1000], [16], [14, 0.45359237]],
  linear: [[12, 10, 120, 3.048], [12], [12], [], []],
  gramCups: [[], [200, 1.67, 120, 236.59], [90, 148.5, 236.59], [250, 236.59], []],
  mlCups: [[250, 236.5882365, 240], [250, 1, 3], [100, 0.4, 250, 236.59, 0.423], [500, 2, 250, 2.113, 236.59], [0.32, 250, 83.33, 80, 240]],
  birthYear: [[], [15, 15, 17, 17, 21, 21], [], [], [18]],
  patio: [[1, 60, 3, 3000, 60, 50], [1, 80, 12.5, 1, 60, 16.7], [], [], [], [1, 80, 12.5, 4, 50], [2, 20, 1, 50]],
  freezing: [[3, 4, 20, 20, -18, 0.1, 72, 1, 12], [0, 32], [], [], [0, -273.15, 0], [], [-18, 3, 4]],
  mpg: [[1.609344, 4.54609, 3.785411784], [40, 14.16, 7.06, 100, 14], [4.54609, 3.785411784], [1.609344], [100, 100, 100]],
  exam: [[100], [25, 22, 30, 90, 1, 52, 30, 112.5], [90, 9, 0, 25, 10, 52, 30], [], [22, 30, 23], [25, 15, 1, 15, 2, 30]],
  knots: [[1.15, 15, 1], [1.852, 1.609344, 1.15078, 50, 57.54], [], [1.609344, 1.852], []],
  terabytes: [[1000, 1024, 1024, 1.024], [1000, 0.25, 0.00025], [1000, 1024], [1000, 1024], [1, 1000000000000, 931.32]],
  tbToGb: [[1000, 1000], [1000, 1024, 1024], [0.5, 500, 1000, 500], [512, 1024, 24, 1, 1, 488, 512], [1, 931.32]],
  hebrew: [[], [], [], [1], [5700, 5900, 14, 9, 1939, 11, 9, 2140, 30]],
  hoursToDays: [[24, 1440, 86400, 23, 25], [72, 3, 72, 24, 3], [100, 4, 4, 4.17, 96, 4], [24, 6.25, 0.25, 24, 6, 6.25, 6, 6], [8, 40, 5, 7.5, 40, 5, 2, 30], [168, 7, 7, 24, 168]],
  weeksBetween: [[365, 52, 1, 52.14, 366, 52, 2, 52.29], [28, 4, 29, 30, 4, 2, 31, 4, 3], [30, 4, 2, 4.29], [29, 365, 52, 1, 366, 52, 2], [], []],
  daysToWeeks: [[7, 168, 10080], [10, 1, 3, 1.43], [30, 4, 2, 4.29], [100, 14, 2, 14.29], [28, 29, 30, 31], [52, 364, 52, 7, 364, 1, 365, 2]],
  sqm: [[10000],[20],[10.7639],[],[],[]],
  tons: [[500],[5000,5080.23,4535.92],[10000],[1016.0469088],[907.18474],[1000]],
  tonnes: [[],[92.82],[11.0231],[98.4207],[2240,2000],[0.90718474]],
  yards: [[0.9144],[10.9361],[54.6807],[8.56],[1609.344],[0.9144]],
  graduation: [[], [2024, 2027, 2027, 3], [], [], [], []],
};

const leadingQuestions = {"rental":["Can I get a buy-to-let mortgage with a 20% deposit?","How is rental income used to calculate borrowing?","What is the difference between LTV and ICR?","Does rental income need to cover the mortgage?","Can I use this calculator for an interest-only mortgage?","Does the calculator include stamp duty and other fees?"],"portion":["How much pasta should I cook per person?","How much rice do I need for four people?","How do I calculate portions for a large group?","Should I measure rice before or after cooking?","Can I calculate portions for children?","How do I calculate how many packs to buy?"],"rise":["How do I find the angle from rise and run?","What angle is a 1 in 10 slope?","Is a 100% slope the same as 45 degrees?","What does a negative slope mean?","What happens when the run is zero?","Can I calculate the rise if I know the angle?"],"ukMpg":["How do I calculate MPG from miles and litres?","How many litres are in a UK gallon?","Is UK MPG higher than US MPG?","How do I calculate MPG using odometer readings?","How many miles per litre is 40 MPG?","How do I calculate average MPG over several journeys?"],
  stone: ["How many pounds are in a stone?", "How do I convert pounds to stone and pounds?"],
  liquid: ["How do I convert litres to kg?", "Does 1 litre weigh 1 kg?"],
  ounce: ["How many grams are in an ounce?", "How do I convert ounces to grams?"],
  jug: ["How do I convert grams to ml?", "Is 1 gram the same as 1 ml?"],
  heat: ["How do I convert Fahrenheit to kelvin?", "What is absolute zero in Fahrenheit?"],
  weight: ["How do I convert kg to stone and pounds?", "What is 70 kg in stone and pounds?"],
  height: ["How do I convert feet and inches to cm?", "How do I convert cm to feet and inches?"],
  angle: ["How do I convert degrees to radians?", "How many radians are in 90 degrees?"],
  area: ["How do I calculate square inches?", "How do I convert square inches to square feet?"],
  kilos: ["How many kg are in one stone?", "How do I convert stone and pounds to kg?"],
  pints: ["How many litres are in a pint?", "How do I convert pints to litres?"],
  birthDate:["When is my birthday this year?","How many days until my birthday?","How old am I based on my date of birth?","When was my 18th birthday?","How do I calculate my birthday in a non-leap year?","When is my half birthday?"],
  birthday: ["When is my half birthday?", "What is a half birthday?"],
  power: ["How do I convert amps to watts?", "How many watts is 13 amps at 230 volts?"],
  until: ["How do I count the days until a date?", "Does the countdown include today?"],
  bytes: ["How do I convert bytes to MB?", "How many bytes are in 1 MB?"],
  megabytes: ["How many bytes are in 1 MB?", "How do I convert MB to bytes?"],
  fluidOz: ["How do I convert oz to ml?", "How many ml are in 1 fluid ounce?"],
  pounds: ["How many pounds are in 1 kg?", "How do I convert kg to lb without a calculator?"],
  linear: ["What is a linear foot?", "How do I calculate linear feet?"],
  gramCups: ["How do I convert grams to cups?", "How many cups is 200 g of flour?"],
  mlCups: ["How many ml are in a cup?", "How do I convert ml to cups?"],
  birthYear: ["How do I work out what year I was born?", "What year was I born if I’m 15, 17 or 21?"],
  patio: ["How do I calculate the slope of a patio?", "How much fall does a patio need?"],
  freezing: ["How long does it take for water to freeze?", "What temperature does water freeze at?"],
  mpg: ["How do I convert MPG to km per litre?", "What is 40 UK MPG in km per litre?"],
  exam: ["How do I calculate extra time in an exam?", "How much is 25% extra time on a 90-minute exam?"],
  knots: ["How many mph is one knot?", "How do I convert knots to mph?"],
  terabytes: ["How many GB are in 1 TB?", "How do I convert GB to TB?"],
  tbToGb: ["How many gigabytes are in 1 TB?", "Is 1 TB equal to 1,000 GB or 1,024 GB?"],
  hebrew: ["How do I convert a date to the Hebrew calendar?", "How do I convert a Hebrew date to a Gregorian date?"],
  hoursToDays: ["How many hours are in a day?", "How many days is 72 hours?"],
  weeksBetween: ["How many weeks are there in a year?", "How many weeks are in a month?"],
  daysToWeeks: ["How many days are in a week?", "How many weeks is 10 days?"],
  sqm: ["How do I calculate square metres from centimetres?","How many square metres is a 4 by 5 metre room?","How many square feet are in a square metre?","How do I calculate square metres for flooring?","Can I calculate square metres for a wall?","What is the difference between metres and square metres?"],
  tons: ["How many kilograms are in half a tonne?","How much is 5 tons in kg?","How many kilograms are in 10 tonnes?","How many kg are in a British ton?","How many kilograms are in a US ton?","How do I convert kilograms back to tonnes?"],
  tonnes: ["What is a standard ton?","Is a metric tonne heavier than a US ton?","How many US tons are in 10 metric tonnes?","How much is 100 metric tonnes in UK tons?","Why are British and American tons different?","How do I convert US tons back to metric tonnes?"],
  yards: ["How many metres are in a yard?","How many yards are in 10 metres?","How many yards are in 50 metres?","Is 100 metres the same as 100 yards?","How many metres are in 1,760 yards?","How do I convert yards back to metres?"],
  graduation: ["How do I work out what year I will graduate?", "When will I graduate from a three-year course?"],
};

export const toolFaqCount = 5;
export const toolFaqCounts = { rental:6,portion:6,rise:6,ukMpg:6, sqm:6, tons:6, tonnes:6, yards:6, birthDate: 6, freezing: 7, exam: 6, patio: 7, hoursToDays: 6, weeksBetween: 6, daysToWeeks: 6, graduation: 6 };

function checkAnswers(id, questions) {
  if (!id) return;
  assert.equal(questions.length, toolFaqCounts[id] ?? toolFaqCount, id);
  if(id==='birthDate')assert.deepEqual(questions,[["When is my birthday this year?","Enter your birth day and month to see which day of the week your birthday falls on. If it has already passed, the calculator will show your next birthday."],["How many days until my birthday?","Enter your birthday to see exactly how many days are left. The live countdown also shows the remaining hours, minutes and seconds."],["How old am I based on my date of birth?","Enter your full date of birth, including the year, to see your age in years, months and days. You’ll also see how old you’ll be on your next birthday."],["When was my 18th birthday?","Add 18 years to your date of birth. For example, if you were born on 15 June 2005, your 18th birthday was on 15 June 2023."],["How do I calculate my birthday in a non-leap year?","If you were born on 29 February, you can choose to celebrate on 28 February or 1 March in a non-leap year. You can also check when your next 29 February birthday falls."],["When is my half birthday?","Your half birthday is six months after your birthday. Use our Half Birthday Calculator to find the exact date."]]);
  const first = leadingQuestions[id];
  assert.deepEqual(questions.slice(0, first.length).map(([name]) => name), first, id);
  const answers = questions.map(([, text]) => text);
  const numbers = answers.map(text => {
    const plain = text.replaceAll('\u2212', '-').replace(/\b[A-D]1\b/g, '').replace(/,(?=\d{3}\b)/g, '');
    return (plain.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  });
  assert.deepEqual(numbers, figures[id], id);
  if (id === 'kilos') assert.equal(questions.at(-1)[0], 'How many kg is 12 stone?');
  if (id === 'birthYear') {
    assert.doesNotMatch(questions.flat().join(' '), /\b\d{4}\b/);
    assert.match(answers[0], /subtract your age from this year/i);
    assert.match(answers[1], /subtract one more/i);
  }
  if (id === 'power') {
    assert.match(answers[2], /60 W at 12 V DC gives 5 A/);
    assert.doesNotMatch(answers.join(' '), /230 V DC/);
  }
  if (id === 'weight') {
    assert.match(answers[2], /=A1\/0\.45359237 in B1/);
    assert.match(answers[2], /=INT\(B1\/14\) in C1/);
    assert.match(answers[2], /=MOD\(B1,14\) in D1/);
    const lb = 80 / 0.45359237;
    assert.equal(Math.floor(lb / 14), 12);
    assert.equal((lb % 14).toFixed(2), '8.37');
  }
  if (id === 'angle') {
    assert.match(answers[3], /=RADIANS\(A1\)/);
    assert.equal((90 * Math.PI / 180).toFixed(6), '1.570796');
  }
  if (id === 'bytes') {
    assert.match(answers[2], /=A1\/1000000 .*?=A1\/1048576 /);
    assert.equal(2000000 / 1000 ** 2, 2);
    assert.equal(2097152 / 1024 ** 2, 2);
  }
}

if (import.meta.main) {
  const { chromium } = await import('playwright');
  const xml = await readFile('dist/sitemap.xml', 'utf8');
  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => new URL(m[1]).pathname);
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    await checkSeo(browser, urls);
  } finally {
    await browser.close();
  }
}
