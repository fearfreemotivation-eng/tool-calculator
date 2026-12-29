import {checkPlanner,defaults as plannerDefaults} from './planners.mjs';
import {checkNewTool} from './batch9.mjs';
import { checkSeo, toolFaqCount, toolFaqCounts } from './seo.mjs';
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import {
  ADS_ENABLED,
  SITE_URL,
  categories,
  tools,
  ids,
  path,
  updated,
} from '../src/config.ts';
import {checkSearch} from './search.mjs';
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
const batch4={bytes:15,megabytes:15,fluidOz:13,pounds:8,linear:15}
const batch5={gramCups:13,mlCups:16,birthYear:10,patio:14,freezing:7}
const batch6={mpg:15,exam:16,knots:15,terabytes:15,tbToGb:15,hebrew:13}
const batch8={hoursToDays:25,weeksBetween:18,daysToWeeks:31,graduation:6}
const expected = {
  hoursToDays:'6 days 6 hours',weeksBetween:'4 weeks 2 days',daysToWeeks:'3 weeks 4 days',graduation:'June 2027',
  mpg:'14.16 km/L',exam:'22 min 30 sec',knots:'57.54 mph',terabytes:'1 TB',tbToGb:'1,000 GB',hebrew:'19 Adar II 5787',
  gramCups:'0.9464 cups',mlCups:'0.32 cups',birthYear:'2008 or 2009',patio:'50 mm',freezing:'1 hr 12 min',
  bytes:'1 MB',megabytes:'1,000,000 bytes',fluidOz:'28.41 ml',pounds:'0.440925 lb',linear:'10 ft',
  kilos:'63.5 kg', pints:'0.568 L',birthday:'1 July 2027',birthDate:'',power:'1,150 W',until:'11 hours left',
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
  assert.equal(ids.length,43);
  assert.equal(new Set(urls).size, 59);
  await checkSeo(browser, urls);
  // Check each guide's answers and examples on its own route. Allow the
  // questions to be phrased naturally, including spaces between values and units.
  const guideChecks = {
    hoursToDays:[/10 hours is approximately 0\.42 days/,/150 hours equals 6 days and 6 hours/,/5 × 24 = 120 hours/],
    weeksBetween:[/7 days \(1 week\)/,/8 days \(1 week and 1 day\)/,/End: Today/],
    daysToWeeks:[/20 days is 2 weeks and 6 days/,/25 days equals 3 weeks and 4 days/,/4 × 7 = 28/],
    graduation:[/June 2027/,/September 2027/,/Placement years/],
    mpg:[/40 × 0\.354006 ≈ 14\.16 km\/L/,/14\.16 km\/L, while 40 US MPG is approximately 17\.01 km\/L/],exam:[/22 min 30 sec/,/112\.5 minutes/,/10:52:30/],
    knots:[/20 × 1\.15078 = 23\.0156/,/50 knots is approximately 57\.54 miles per hour/],terabytes:[/0\.00025 TB/,/1,024 GiB/],tbToGb:[/2,000 − 750 = 1,250 GB/,/931\.32 GiB/],hebrew:[/1 Tishri 5787/,/11 September 2026/,/1 October 2027/,/385 days/],
    gramCups:[/0.8333 cup/,/0.5051 cup/],mlCups:[/83.33 ml/,/3.33 ml/],
    birthYear:[/2027 − 18 = 2009/,/2027 − 18 − 1 = 2008/],birthDate:[/15 January 2000 was a Saturday/,/next actual leap day/],patio:[/5 cm lower/,/2% slope, or 1 in 50/,/12\.5 mm/],freezing:[/3 to 4 hours/,/0 °C \(32 °F\)/,/1 hr 12 min/],
    bytes:[/242,880 B over/,/1.048576 MB/],megabytes:[/1,214,400 bytes/,/1.5 bytes/],
    fluidOz:[/3,549 ml \(3.55 litres\)/,/3,410 ml \(3.41 litres\)/,/ml = fl oz × 28\.4130625/,/ml = fl oz × 29\.5735295625/],pounds:[/200 g is 0\.2 kg, or about 0\.440925 lb/,/approximately 0\.44 lb, or 7\.05 oz/,/11 st 0.32 lb/],
    linear:[/12 \+ 10 \+ 8 = 30 linear feet/,/5\.5 × 3 = 16\.5 linear feet/,/27 × 1\.10 = 29\.7 linear feet/],
    kilos:[/67.95 kg/,/66.68 kg/],pints:[/2.273045/,/284.13/],
    birthday:[/182 days and 12 hours/,/29 August/],power:[/230 × 13 = 2,990 watts/,/230 × 13 × 0\.8 = 2,392 watts/],until:[/23 hours/],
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
      /151 lb is 10 st 11 lb/i,
      /divide .*pounds by 14/i,
      /Which number should I copy into a form/i,
      /7\.2 st is 7 st 2\.8 lb/i,
      /150 lb is 10 st 10 lb/i,
      /7 × 14 \+ 2 = 100 lb/i,
    ],
    liquid: [
      /litre of water weighs about 1 kg/i,
      /Kilograms = Litres × Density \(kg\/L\)/,
      /four-pint UK bottle.*2\.34 kg/i,
      /1\.836 kg.*2 L/i,
      /litre of milk.*1\.03 kg/i,
      /UK pint of olive oil.*0\.52 kg/i,
      /2\.06 kg of milk.*2 L/i,
    ],
    jug: [
      /Millilitres = Grams ÷ Density \(g\/ml\)/,
      /250 g of milk.*divide 250 by 1\.03.*about 243 ml/i,
      /150 ml.*154\.5 g/i,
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
      /234\.12 g.*243\.69 g/i,
      /divide the grams by the same number/i,
    ],
    heat: [
      /68°F is equal to 293\.15 K/i,
      /1°F is approximately 255\.93 K or −17\.22°C/,
      /K = \(°F − 32\) × 5\/9 \+ 273\.15/,
      /300 K.*80\.33 °F/i,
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
    await page.clock.setFixedTime(new Date('2027-03-28T12:00:00Z'));
    page.setDefaultTimeout(3000);
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(page.url() + ': ' + msg.text());
    });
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
        const hrefs = selector => el(selector).evaluateAll(links => links.map(a => a.pathname));
        assert.deepEqual(await hrefs('.initial a'), ['stone','jug','ounce','weight','pints','kilos'].map(path));
        assert.deepEqual(await hrefs('.finder h3 a'), Object.keys(categories).map(key => '/' + key + '/'));
        assert.deepEqual((await hrefs('.finder section .tile:visible')).sort(), ids.map(path).sort());
        assert(await page.evaluate(() => [...document.querySelectorAll('.finder section')].every(group =>
          [...group.querySelectorAll('.tile')].every(a => a.pathname.startsWith(group.querySelector('h3 a').pathname))
        )));
        await page.keyboard.press('Tab');
        assert(await el('.logo:focus-visible').evaluate(a => getComputedStyle(a).outlineStyle === 'solid'));
        assert.equal(await el('.logo').evaluate(a => getComputedStyle(a).textDecorationLine), 'none');
        for (const w of [1023, 1024, width]) {
          await page.setViewportSize({width:w, height});
          assert.equal(await el('#menu').isVisible(), w < 1024);
          assert.equal(await el('#categories a:visible').count(), w < 1024 ? 0 : Object.keys(categories).length);
        }
        await el('#search').fill('milk');
        assert.equal(await el('[data-search]:visible').count(), 6);
        for(const [term,key] of [['buy to rent mortgage','rental'],['portion calculator','portion'],['rise run','rise'],['us mpg to uk','ukMpg'],['square meter','sqm'],['tons to kg','tons'],['metric tonnes to tons','tonnes'],['metres to yards','yards'],['hours to days','hoursToDays'],['weeks between dates','weeksBetween'],['days to weeks','daysToWeeks'],['graduation date','graduation'],['mpg','mpg'],['exam extra time','exam'],['knots to mph','knots'],['gb to tb','terabytes'],['tb to gb','tbToGb'],['hebrew calendar','hebrew'],['grams to cups','gramCups'],['ml to cups','mlCups'],['birth year','birthYear'],['patio slope','patio'],['freezing time','freezing'],['bytes to mb','bytes'],['mb to bytes','megabytes'],['ounces to ml','fluidOz'],['kg to lb','pounds'],['linear feet','linear'],['stones to kilograms','kilos'],['pints','pints'],['half birthday','birthday'],['dob','birthDate'],['amps','power'],['days until','until']]){
          await el('#search').fill(term)
          assert(await el('[data-search]:visible a[href="'+path(key)+'"]').isVisible())
        }
        await el('#search').fill('zzzzz');
        assert.equal(await el('[data-search]:visible').count(), 0);
        await el('.finder button').click();
        assert.equal(await el('.finder section .tile:visible').count(), ids.length);
        assert.equal(await el('.initial .tile:visible').count(), 6);
        if (width === 360) {
          await click('menu');
          assert(await el('#categories').isVisible());
          await click('menu');
        }
      }
      const id = ids.find((i) => path(i) === url);
      if (!id) continue;
      if((id in batch5||id in batch6)&&[320,360].includes(width)&&process.env.REVIEW_DIR)await page.screenshot({path:process.env.REVIEW_DIR+'/'+id+width+'.png'})
      await visible('#amount');
      await visible('#result');
      if(id==='mpg')assert(await el('main a[href="'+path('ukMpg')+'"]').count())
      if(id in plannerDefaults){
        await checkPlanner(page,id);
        console.log(width,id,'passed');continue;
      }
      if(['sqm','tons','tonnes','yards'].includes(id)){
        await checkNewTool(page,id,await res.text());
        console.log(width,id,'passed');continue;
      }
      const dated=['birthday','birthDate','until'].includes(id);
      const fresh=id in batch8||id in batch6||id in batch5||id in batch4||['kilos','pints','birthday','birthDate','power','until'].includes(id);
      assert.equal(title, tools[id].title);
      assert.equal(desc, tools[id].description);
      assert.equal(await el('h1').innerText(), tools[id].h1);
      if(fresh){
        assert.deepEqual(await page.evaluate(html=>{
          const doc=new DOMParser().parseFromString(html,'text/html')
          return [doc.querySelectorAll('article > details p').length,doc.querySelectorAll('tbody tr').length]
        },await res.text()),[toolFaqCounts[id]??toolFaqCount,id==='bytes'?17:id==='megabytes'?19:id==='terabytes'?22:id==='tbToGb'?18:id==='power'?21:id==='linear'?25:id==='knots'?19:id==='mpg'?21:id==='freezing'?11:id==='exam'?22:id==='patio'?18:batch8[id]??batch6[id]??batch5[id]??batch4[id]??(id==='pints'?13:id==='kilos'?26:id==='until'?4:id==='birthDate'?0:6)])

      }
      if(id==='birthDate'){assert.equal(await el('#result').textContent(),'');assert(await el('#copy').isDisabled());assert(await el('#calendar').isDisabled())}else await result(expected[id]);
      assert(
        (await res.text()).includes('id="result"') &&
          (await page.evaluate(
            ([html, value,year]) => {
              const doc=new DOMParser().parseFromString(html,'text/html')
              const initial=doc.querySelector('output#result')?.textContent.replaceAll('\u00a0',' ')
              if(year==='hebrew')return /^\d{1,2} .+ \d{4}$/.test(initial)
              return year ? /^\d{4}( or \d{4})?$/.test(initial) : initial===value
            },
            [await res.text(),dated?'':expected[id],id==='hebrew'?'hebrew':id==='birthYear'],
          )),
      );
      assert.equal(await el('.ad').count(), ADS_ENABLED ? 2 : 0);
      const questions = await el(id==='area'||id==='height'||id==='angle'||id==='birthday'||id==='birthYear'||id==='mlCups'||id==='gramCups'||id==='megabytes'||id==='freezing'||id==='exam'||id==='patio'||id==='hebrew'||id in batch8?'article > details summary':'details summary').allTextContents();
      assert.equal(questions.length, toolFaqCounts[id]??toolFaqCount, id);
      assert.equal(new Set(questions).size, questions.length);
      const guide = await el(
        'article section > p, #age-example p, article h3, article li, article details',
      ).evaluateAll((nodes) =>
        nodes
          .map((n) => n.textContent)
          .join(' ')
          .replace(/\s+/g, ' '),
      );
      assert.doesNotMatch(guide, /0\.2 kg to lb|\bltr (?:to )?kg\b/i);
      for (const answer of guideChecks[id])
        assert.match(guide, answer, url + ' ' + answer);
      assert.equal(
        await el('time').innerText(),
        new Date(['stone','heat','ounce','weight','pounds','area','height','angle','birthday','birthDate','birthYear','until'].includes(id)?'2026-12-27':id==='jug'?'2026-12-26':fresh?'2026-12-24':updated).toLocaleDateString('en-GB', {
          dateStyle: 'long',
          timeZone: 'UTC',
        }),
      );
      const graph = JSON.parse(
        await el('script[type="application/ld+json"]').textContent(),
      )['@graph'];
      assert.deepEqual(
        graph.map((o) => o['@type']),
        ['WebPage', 'WebApplication', 'BreadcrumbList', 'FAQPage'],
      );
      assert.equal(graph[0].name, title);
      assert.deepEqual(
        await el('#calculator :is(input,button,select):visible').evaluateAll(
          (nodes) =>
            nodes
              .filter((n) => {
                const target = n.type === 'checkbox' ? n.closest('label') ?? n : n;
                return target.offsetHeight < 44 || target.offsetWidth < 44;
              })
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
      const copy = await page
        .locator('main')
        .evaluate((main) =>
          main.textContent.toLowerCase().replace(/\s+/g, ' '),
        );
      for (const excluded of ['suggested next step', 'cite or embed'])
        assert(!copy.includes(excluded), url + ' ' + excluded);
      assert.equal(copy.match(/common mistakes/g)?.length ?? 0, id === 'stone'||id==='birthDate'||id==='tbToGb'||id==='power'||id==='linear'||id==='knots'||id==='mpg'||id==='hebrew'||id==='freezing'||id==='exam'||id==='patio'||id in batch8 ? 0 : 1, url);
      const related = await el('main .cards a').evaluateAll(links => links.map(link => link.pathname));
      const datePeers={birthday:['until','birthYear','birthDate'],birthDate:['birthday','birthYear','until'],birthYear:['birthday','until','birthDate'],until:['birthday','birthYear']};
      if(id in datePeers)assert.deepEqual(await el('#date-links a').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href'))),[...datePeers[id].map(path),'/date-time/',...(id==='until'?['#caption-0']:[])]);
      const peers = id==='hoursToDays'?['daysToWeeks','weeksBetween','until','exam'].map(path):id==='weeksBetween'?['daysToWeeks','until','hoursToDays','birthday'].map(path):id==='daysToWeeks'?['weeksBetween','hoursToDays','until','graduation'].map(path):id==='graduation'?['until','weeksBetween','exam','birthYear'].map(path):id==='power'||id==='linear'||id==='knots'||id==='mpg'||id==='exam'?[]:id==='hebrew'?['birthDate','until','birthYear','birthday'].map(path):id==='freezing'?['heat','jug','pints','fluidOz'].map(path):id==='patio'?['linear','area','angle','sqm'].map(path):id==='tbToGb'?['terabytes','bytes','megabytes'].map(path):id==='terabytes'?['tbToGb','bytes','megabytes'].map(path):id==='bytes'?['megabytes','terabytes','tbToGb'].map(path):id==='megabytes'?['bytes','terabytes','tbToGb'].map(path):id==='pints'?['fluidOz','jug','mlCups','liquid'].map(path):id==='fluidOz'?['pints','jug','ounce','mlCups'].map(path):id==='gramCups'?['jug','mlCups','fluidOz','ounce'].map(path):id==='mlCups'?['gramCups','pints','fluidOz','jug'].map(path):id in datePeers?datePeers[id].map(path):id==='angle'?[]:id==='height'?['linear','yards'].map(path):id==='area'?['linear','patio','sqm'].map(path):id==='weight'?['pounds','kilos','stone'].map(path):
        id==='pounds'?['weight','stone','kilos','ounce'].map(path):id==='ounce'?['jug','gramCups','fluidOz','pounds'].map(path):
        id==='stone'?['weight','kilos','pounds'].map(path):id==='jug'?['gramCups','mlCups','fluidOz','liquid'].map(path):id==='liquid'?['jug','pints','fluidOz','pounds'].map(path):id==='kilos'?['stone','pounds','ounce','weight'].map(path):ids.filter(other => other !== id && tools[other].category === tools[id].category).map(path);
      assert(related.length <= 4 && !related.includes(url), url);
      assert.deepEqual(related.slice(0, peers.length), peers.slice(0, 4), url);
      assert.doesNotMatch(copy, /what this converter does|how to use it/);
      if (id === 'stone' || id === 'liquid' || id === 'jug' || id === 'megabytes' || id === 'terabytes' || id === 'tbToGb' || id === 'linear' || id === 'knots') assert.equal(await el('#amount-help').count(), 0);
      else assert(await el('#amount-help').isVisible());
      assert.equal(
        (await el('#amount').getAttribute('aria-describedby') ?? '')
          .split(/\s+/)
          .includes('amount-help'),
        id !== 'stone' && id !== 'liquid' && id !== 'jug' && id !== 'megabytes' && id !== 'terabytes' && id !== 'tbToGb' && id !== 'linear' && id !== 'knots',
        url + ' amount-help',
      );
      if(id==='birthday'||id==='birthDate'){
        await fill('15');await el('#month').fill('1')
        await el('#year').fill('2000')
        assert(await el('#amount-help').isHidden())
        assert.equal(await el('#year').getAttribute('aria-describedby'),'error')
        await el('#year').fill('')
        assert(await el('#amount-help').isVisible())
        await el('#year').fill('2999')
        assert(await el('#error').isVisible())
        await el('#year').fill('2000')
        await click('reset')
        assert(await el('#amount-help').isVisible())
      }
      if(id==='birthDate'){
        assert.equal(await el('article > section').count(),3);
        assert.equal(await el('#date-extras:visible').count(),0);
        await fill('15');await el('#month').fill('1');await el('#year').fill('2000');
        await result('293 days left');
        assert.equal(await el('#upcoming tbody tr').count(),10);
        await click('copy');
        await page.waitForSelector('#copy.copied');
        const summary=await page.evaluate(()=>navigator.clipboard.readText());
        assert.match(summary,/Saturday, 15 January 2028/);
        assert(!summary.includes('2000'));
        await click('reset');
        assert.equal(await el('#result').textContent(),'');
        assert(await el('#calendar').isDisabled());
        console.log(width,id,'passed');
        continue;
      }
      if (id !== 'stone') {
        const topics = title => el('article > section').filter({ has: page.getByRole('heading', {name: title, exact: true}) }).locator('h3');
        const examples = await topics('Worked examples').count();
        const mistakes = await topics('Common mistakes').count();
        if (id === 'pints') {
          assert.equal(examples, 0);
          assert.equal(await topics('How to convert pints to litres').count(), 3);
          assert.match(guide, /How many litres are in 4 pints of milk/);
        } else if (id === 'heat') {
          assert.equal(examples, 0);
          assert.doesNotMatch(guide, /Worked examples/i);
          assert.equal(await topics('How to convert Fahrenheit to kelvin').count(), 3);
        } else if(id==='gramCups'){assert.equal(examples,0);assert.equal(await topics('How to convert grams to cups').count(),1);assert.match(guide,/180 ÷ 120 = 1½ cups/)} else if(id==='mlCups'){assert.equal(examples,0);assert.equal(await topics('How to convert ml to cups').count(),1);assert.match(guide,/125 ÷ 250 = 0.5 cups/)} else if(id==='birthYear'){assert.equal(examples,0);assert.equal(await el('#age-example strong').count(),6)} else if(id==='tbToGb'||id==='power'||id==='linear'||id==='knots'||id==='mpg'||id==='hebrew'||id==='freezing'||id==='exam'||id==='patio'||id in batch8){assert.equal(examples,0);assert.equal(mistakes,0)} else assert(examples > 0 && examples <= 3);
        if(id!=='tbToGb'&&id!=='power'&&id!=='linear'&&id!=='knots'&&id!=='mpg'&&id!=='hebrew'&&id!=='freezing'&&id!=='exam'&&id!=='patio'&&!(id in batch8)) assert(mistakes > 0 && mistakes <= 2);
        if (id === 'weight') assert.equal(mistakes, 1);
        const rows = {
          ...Object.fromEntries(Object.entries({...batch4,...batch5,...batch6,...batch8}).map(([id,n])=>[id,[n]])),
          bytes:[15,2],megabytes:[15,4],terabytes:[15,5,2],tbToGb:[15,3],mlCups:[13,3],kilos:[26],pints:[13],birthday:[3,6],power:[15,6],linear:[15,3,5,2],knots:[15,4],mpg:[2,15,4],until:[4],freezing:[7,4],exam:[6,16],patio:[4,14],weeksBetween:[0,18],
          weight: [10],
          height: [10, 2],
          angle: [20],
          area: [7],
          liquid: [5],
          ounce: [8, 3],
          jug: [13],
          heat: [12],
        };
        assert.deepEqual(await el('tbody').evaluateAll(nodes => nodes.map(n => n.rows.length)), rows[id]);
      }
      if (id === 'stone') {
        assert.deepEqual(await el('article h2').allTextContents(), [
          'How to convert lbs to stones', 'Pounds to stone conversion chart', 'Common pounds to stone conversions',
          'Decimal stone vs stone and pounds', 'Worked examples',
          'How to convert stone back to pounds', 'How to read stone and pounds in the UK',
          'Why does 100 lb show as 7.1429 st?', 'How to enter your weight on a form', 'Frequently asked questions', 'Sources',
        ]);
        assert.match(guide, /100 lb is 7 st 2 lb/);
        assert.doesNotMatch(guide, /\b72 kg\b|Counting the stones twice/i);
        assert.equal(await el('table').count(), 1);
        assert(await el('table').isVisible());
        assert.deepEqual(await page.evaluate(html => {
          const doc = new DOMParser().parseFromString(html, 'text/html');
          return [...doc.querySelectorAll('tbody')].map(body => body.rows.length);
        }, await res.text()), [25]);
        assert.equal(await el('details table').count(), 0);
        assert.equal(await el('details[open]').count(), 0);
        assert.equal(await el('tbody tr[aria-current] th').textContent(), '100');
        assert.match(guide, /10\.5 st.*10 st 7 lb/);
      }
      if (!process.env.SKIP_SCREENSHOTS && width === 360)
        await page.screenshot({
          path: 'screenshots/' + tools[id].slug + '.png',
        });
      await click('copy');
      await page.waitForFunction(
        (expected) => document.querySelector('#status').textContent === expected,
        id === 'megabytes' || id === 'tbToGb' ? 'Copied!' : 'Copied',
      );
      assert.equal(
        (await page.evaluate(() => navigator.clipboard.readText())).replaceAll('\r\n','\n'),
        id==='hoursToDays'?'6 days 6 hours (6.25 days)':id==='weeksBetween'?'4 weeks 2 days (30 days, 4.29 weeks)':id==='daysToWeeks'?'3 weeks 4 days (3.57 weeks)':id==='graduation'?'June 2027 (3-year course starting September 2024)':id==='exam'?'Extra time · 22 min 30 sec\nTotal exam time · 1 hr 52 min 30 sec\nFinish time · 10:52:30':id==='freezing'?'1 hr 12 min · Assumed K 0.10 W/K':id==='patio'?'50 mm (1 in 60)':id==='hebrew'?'19 Adar II 5787 (י״ט באדר ב׳ תשפ״ז)':id==='megabytes'?'1000000':id==='tbToGb'?'1000 GB':id==='knots'?'57.538972 mph':id==='mpg'?'14.1602 km/L':id==='birthday'?'Thursday, 1 July 2027':id==='birthYear'?"2008 or 2009 · As of 28 March 2027 · London time\n2009 — You've already had your birthday this year.\n2008 — Your birthday is still coming up.":id==='until'?'11 hours left · Until midnight · 29/03/2027 00:00 London time · 0d 11h 0m 0s left':expected[id],
      );
      if (fresh) {
        if(id==='hoursToDays'){
          await el('#h2d-work-toggle').click()
          assert.match(await el('#h2d-work-text').innerText(),/18 working days and 6 hours/)
          await click('swap');await result('150 hours')
          assert.equal(await el('#caption-0').innerText(),'Days to hours conversion chart')
          await el('[data-preset="5"]').click();await result('120 hours')
          await click('swap');await result('5 days')
          await fill('10');await result('0.42 days')
          await click('reset')
        }
        if(id==='weeksBetween'){
          await fill('01/01/2026');await el('#endDate').fill('08/01/2026');await result('1 week')
          await el('#wb-inclusive').check();await result('1 week 1 day')
          await click('swap');assert(await el('#wb-reversed').isVisible())
          await el('#wb-break-toggle').click();assert.equal(await el('#wb-break-table tbody tr').count(),2)
          await click('reset')
        }
        if(id==='daysToWeeks'){
          await el('#d2w-more-toggle').click();assert.match(await el('#d2w-u-hours').innerText(),/600 hours/)
          await fill('10.5');await result('1 week 3 days 12 hours')
          await click('swap');await result('10.5 days')
          assert.equal(await el('#caption-0').innerText(),'Weeks to days conversion chart')
          await el('[data-preset="52"]').click();await result('364 days')
          await click('reset')
        }
        if(id==='graduation'){
          await click('tab-calendar');await result('September 2027')
          await el('#gr-adjust summary').click();await el('#gr-placement').fill('12');await result('September 2028')
          await click('reset');await result('June 2027')
        }
        if(id==='mpg'){
          await select('gallon','US');await result('17.01 km/L')
          await select('gallon','UK');await click('swap');await fill('15');await result('42.37 UK MPG')
          assert(await el('#presets').isVisible())
          assert.equal(await el('#caption-0').innerText(),'km/L to MPG conversion chart')
          await click('reset');await fill('0');assert.match(await el('#detail').innerText(),/Not defined at 0/)
          await click('reset')
          await click('cmp-toggle');assert.match(await el('#cmp-body').innerText(),/33\.31 US MPG/)
          await click('cost-toggle');assert.match(await el('#j-cost').innerText(),/£16\.48/)
          await click('range-toggle');assert.match(await el('#r-km').innerText(),/708\.01/)
        }
        if(id==='exam'){
          await el('#start').fill('23:30');await el('#minutes').fill('0')
          assert.match(await el('#detail').innerText(),/00:45\snext day/)
          await el('#rate').fill('10');await result('6 min')
          await el('[data-preset="25"]').click();await result('15 min')
          await el('#ex-dur-presets [data-ex-dur="2:0"]').click();await result('30 min')
          await el('#ex-cmp-toggle').click();assert.match(await el('#ex-cmp-table').innerText(),/2 hrs 30 min|02:00/)
          await el('#start').fill('');assert.match(await el('#detail').innerText(),/2 hrs 30 min/)
        }
        if(id==='knots'){
          await select('places','0');await result('58 mph')
          await click('reset');await click('swap');await fill('60');await result('52.14 kn')
          assert(await el('#presets').isVisible())
          assert.equal(await el('#caption-0').innerText(),'MPH to knots conversion chart')
          await click('reset')
          await click('speedo-toggle');assert(await el('#speedo-wrap svg').isVisible())
          await click('dist-toggle');assert.match(await el('#dist-miles').innerText(),/57\.54 miles/)
        }
        if(id==='terabytes'){
          assert.equal(await el('#detail').innerText(),'1,000 GB')
          assert(await el('#breakdown').isHidden())
          await el('#more-units').press('Enter')
          assert.equal(await el('#more-units').innerText(),'Hide units ↑')
          assert.match(await el('#breakdown').innerText(),/1,000,000 MB[\s\S]*931\.32 GiB[\s\S]*0\.9095 TiB/)
          await el('[data-preset="512"]').click();await result('0.512 TB')
          await el('#calc-toggle').press('Enter')
          assert.equal(await el('#calc-toggle').innerText(),'Hide calculation')
          assert.match(await el('#calc-body').innerText(),/512 ÷ 1,000 = 0\.512/)
          await el('#compare-toggle').press('Enter')
          assert.equal(await el('#compare-toggle').innerText(),'Hide storage comparison')
          assert.match(await el('#compare-body').innerText(),/51\.2% of 1 TB[\s\S]*488 GB to reach 1 TB/)
          await click('swap')
          assert(await el('#presets').isVisible())
          assert.equal(await el('#caption-0').innerText(),'TB to GB conversion chart')
          assert.equal(await el('#chart-link').innerText(),'TB to GB conversion chart ↓')
          await click('tab-binary');await fill('1024')
          assert.equal(await el('#caption-0').innerText(),'TiB to GiB conversion chart')
          await click('swap');await fill('1024');await result('1 TiB')
          assert.equal(await el('table[aria-labelledby="caption-0"] tr[aria-current] th').innerText(),'1,024 GiB')
          await click('swap');await fill('2');await result('2,048 GiB')
          await click('tab-decimal');await result('2,000 GB')
          assert.equal(await el('table[aria-labelledby="caption-0"] tr[aria-current] th').innerText(),'2 TB')
        }
        if(id==='tbToGb'){
          assert.match(await el('table[aria-labelledby="tb-vs-tib"]').innerText(),/1,099\.51 GB/)
          assert.equal(await el('#detail').innerText(),'1 TB = 1,000 GB')
          assert(await el('#breakdown').isHidden())
          await el('#more-units').press('Enter')
          assert.equal(await el('#more-units').innerText(),'Hide units ↑')
          assert.match(await el('#breakdown').innerText(),/1,000,000 MB[\s\S]*1,000,000,000 KB[\s\S]*1,000,000,000,000 bytes[\s\S]*931\.32 GiB[\s\S]*0\.9095 TiB/)
          await el('#calc-toggle').press('Enter')
          assert.equal(await el('#calc-toggle').innerText(),'Hide calculation')
          await fill('2.5')
          assert.match(await el('#calc-body').innerText(),/2\.5 × 1,000 = 2,500/)
          await el('#est-toggle').press('Enter')
          assert.equal(await el('#est-toggle').innerText(),'Hide storage estimator')
          assert.equal(await el('#est-heading').innerText(),'How much can 2.5 TB store?')
          await el('[data-preset="1"]').click()
          assert.equal(await el('#est-count').innerText(),'250,000 complete files')
          await el('#est-preset').selectOption('games')
          assert.equal(await el('#est-count').innerText(),'10 complete files')
          await el('#est-size').fill('3')
          await el('#est-unit').selectOption('GB')
          assert.equal(await el('#est-count').innerText(),'333 complete files')
          assert.equal(await el('#est-remaining').innerText(),'1 GB remaining')
          await el('#est-size').fill('0')
          assert(await el('#est-error').isVisible())
          await el('#est-size').fill('4')
          await el('#est-unit').selectOption('MB')
          await click('swap')
          assert.equal(await el('#caption-0').innerText(),'GB to TB conversion chart')
          assert.equal(await el('#chart-link').innerText(),'GB to TB conversion chart ↓')
          assert.equal(await el('table[aria-labelledby="caption-0"] tr[aria-current] th').innerText(),'1,000 GB')
          await el('[data-preset="512"]').click()
          await result('0.512 TB')
          await click('tab-binary')
          await result('0.5 TiB')
          assert.equal(await el('#caption-0').innerText(),'GiB to TiB conversion chart')
          await click('swap')
          await fill('2')
          await result('2,048 GiB')
          assert.equal(await el('#caption-0').innerText(),'TiB to GiB conversion chart')
          assert.equal(await el('table[aria-labelledby="caption-0"] tr[aria-current] th').innerText(),'2 TiB')
          await click('tab-decimal')
          await result('2,000 GB')
          assert.equal(await el('table[aria-labelledby="caption-0"] tr[aria-current] th').innerText(),'2 TB')
          await click('reset')
          assert(await el('#est-body').isHidden())
          assert(await el('#calc-body').isHidden())
          assert(await el('#breakdown').isHidden())
        }
        if(id==='hebrew'){
          await fill('11/09/2026');await result('29 Elul 5786')
          await select('sunset','after');await result('1 Tishri 5787')
          assert.equal(await el('#he-script').innerText(),'א׳ בתשרי תשפ״ז')
          assert.equal(await el('#caption-0').innerText(),'Hebrew calendar for 5787')
          await el('#he-next-year').click()
          assert.equal(await el('#caption-0').innerText(),'Hebrew calendar for 5788')
          assert.equal(await el('#amount').inputValue(),'11/09/2026')
          await click('swap');await result('12/09/2026')
          await select('month','Adar II');await result('10/03/2027')
          await el('#day').fill('30');assert(await el('#copy').isDisabled())
          await el('#year').fill('5786');assert.equal(await el('#month option[value="Adar II"]').count(),0)
          await click('tab-range');await el('#year').fill('5787');await result('Hebrew year 5787')
          assert.equal(await el('#he-y-days').innerText(),'385')
          await click('reset')
        }
        if(id==='gramCups'){
          assert.equal(await el('#ingredient option').count(),20)
          await select('basis','us');await result('1 cup')
          await fill('180');await result('1½ cups')
          await el('#cup-options summary').press('Enter')
          assert.equal(await el('#cup-part .liquid').getAttribute('height'),'50')
          assert(await el('#cup-full').isVisible())
          await select('ingredient','Granulated sugar');await fill('99');await result('½ cup')
          assert.match(await el('#detail').innerText(),/0.5\s+cups/)
          assert.equal(await el('[data-ingredient="Granulated sugar"]').getAttribute('aria-pressed'),'true')
          await click('swap');await result('99 g');await click('reset')
          await select('basis','metric');assert.notEqual(await el('#result').innerText(),'1 cup')
          await select('basis','custom');assert(await el('#copy').isDisabled())
          await el('#custom').fill('60');await result('2 cups')
        }
        if(id==='mlCups'){
          assert.equal((await el('#detail').innerText()).replace(/\s+/g,' '),'Almost ⅓ cup A full ⅓ cup holds about 3.33 ml more.')
          assert.equal(await el('#cup-exact').textContent(),'8⁄25 cup')
          assert.equal(await el('#cup-part .liquid').getAttribute('height'),'32')
          assert.equal(await el('#spoon-result').textContent(),'5 tablespoons + 1 teaspoon')
          assert.equal(await el('tbody [aria-current] th').innerText(),'80')
          await click('swap');await result('80 ml');await click('swap');assert.equal(await el('#amount').inputValue(),'80')
          await select('basis','label');assert.match(await el('#detail').innerText(),/⅓/)
          await click('swap');await result('80 ml')
          await click('reset');await el('[data-preset="250"]').click();await result('1 cup')
        }
        if(id==='birthYear'){
          assert.match(await el('#caption-0 + p').innerText(),/28\/03\/2027/)
          await select('year-range','90')
          assert.equal(await el('article tbody tr:last-child th').innerText(),'100')
          assert.equal(await el('#amount').inputValue(),'18')
          await select('year-range','10')
          await select('had','no');await result('2008')
          await select('mode','turn');await result('2009')
          await click('swap');await fill('28/03/2009');await result('18 years old')
          await fill('29/03/2009');await result('17 years old')
        }
        if(id==='patio'){
          await select('mode','percent');await fill('2');await result('60 mm')
          assert((await el('#fall-figure svg').boundingBox()).height>60)
          await click('reset');await click('swap');await fill('60');await result('2%')
          assert.equal(await el('#caption-0').innerText(),'Measured drop to gradient chart')
          await fill('0');await result('Flat')
          await fill('-60');assert.match(await el('#fall-arrow').getAttribute('d'),/^M200/)
          await click('reset');await el('#high').fill('1200')
          assert.match(await el('#right-edge').innerText(),/1,150|1150/)
          await el('#pt-mark-toggle').click()
          assert.equal(await el('#pt-mark-table thead th').count(),3)
        }
        if(id==='freezing'){
          assert.match(await el('#detail').innerText(),/assumed heat transfer rate/)
          await el('#count').fill('6');await result('1 hr 12 min')
          assert.equal(await el('#fz-water').innerText(),'120 ml')
          await el('#fz-advanced summary').click()
          await select('mode','timing');await el('#observed').fill('90');await result('1 hr 30 min')
          await el('#freezer').fill('0');assert(await el('#copy').isDisabled())
          await click('reset')
        }
        if(id in batch4){
          if(width===320&&process.env.REVIEW_DIR)await page.screenshot({path:process.env.REVIEW_DIR+'/'+id+'.png'})
          for(const invalid of ['-1','wrong']){
            await fill(invalid);assert(await el('#copy').isDisabled());assert.equal(await el('#result').textContent(),'')
          }
          await click('reset')
        }
        if(id==='bytes'){
          assert.equal(await el('#detail').innerText(),'1,000,000 bytes')
          assert(await el('#breakdown').isHidden())
          await el('#more-units').press('Enter')
          assert.equal(await el('#more-units').innerText(),'Hide units ↑')
          assert.equal(await el('#breakdown').innerText(),'0.953674 MiB\n1,000 KB\n0.001 GB\n8,000,000 bits')
          await el('#more-units').press('Space')
          assert(await el('#breakdown').isHidden())
          await click('swap');await result('1,000,000 B')
          assert.equal(await el('#caption-0').innerText(),'MB to bytes conversion chart')
          assert(await el('#bytes-extras').isHidden())
          assert(await el('#units').isHidden())
          await click('swap');assert.equal(await el('#caption-0').innerText(),'Bytes to MB conversion chart')
          await select('places','2');await el('[data-limit-preset="5"]').click()
          await el('#file').setInputFiles({name:'sample.bin',mimeType:'application/octet-stream',buffer:Buffer.alloc(5242880)})
          await result('5.24 MB')
          assert.equal(await el('#limit-status').getAttribute('data-state'),'over')
          assert.match(await el('#limit-headline').innerText(),/242,880 B/)
          assert.equal(await el('#limit-bar').getAttribute('aria-valuenow'),'100')
          await click('copy')
          assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'5.24288 MB')
          await el('[data-preset="1000"]').click();await result('0.001 MB')
          await el('#limit').fill('0');assert(await el('#limit-error').isVisible())
          await click('reset');await result('1 MB')
          await fill('1');await result('0.000001 MB')
        }
        if(id==='megabytes'){
          assert.equal(await el('#detail').textContent(),'')
          assert(await el('#breakdown').isHidden())
          await el('#more-units').press('Enter')
          assert.equal(await el('#more-units').innerText(),'Hide units ↑')
          assert.equal(await el('#breakdown').innerText(),'1,000 KB\n8,000,000 bits\n0.001 GB\n0.953674 MiB')
          await el('#more-units').press('Space')
          await fill('5')
          await el('#compare-mb summary').press('Enter')
          assert.match(await el('#compare-mb-body').innerText(),/5 MB = 5,000,000 bytes[\s\S]*5 MiB = 5,242,880 bytes[\s\S]*Difference = 242,880 bytes/)
          await click('reset');assert.equal(await el('#compare-mb[open]').count(),0)
          await click('swap');await result('1 MB');assert.equal(await el('#caption-0').innerText(),'Bytes to MB conversion chart')
          assert(await el('#compare-mb').isHidden());assert(await el('#units').isHidden())
          await click('swap')
          await select('unit','MiB');await el('[data-preset="2.5"]').click();await result('2,621,440 bytes')
          assert.deepEqual(await el('table[aria-labelledby="caption-0"] thead th').allTextContents(),['Size','MiB in bytes','MB in bytes'])
          await select('unit','MB');await fill('0.0000015');await result('1.5 bytes')
          assert.match(await el('#detail').innerText(),/1 whole byte/)
          await click('copy');assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'1')
        }
        if(id==='fluidOz'){
          const current = () => el('tbody tr[aria-current] th').innerText()
          assert.equal(await current(),'1')
          assert.equal(await el('#us-result').innerText(),'29.57 ml')
          await click('us-copy')
          await page.waitForFunction(()=>document.querySelector('#us-status').textContent==='Copied')
          assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'29.57 ml')
          assert(await el('#breakdown').isHidden())
          await el('#more-units').press('Enter')
          assert.match(await el('#breakdown').innerText(),/28.4130625 ml.*[\s\S]*29.5735295625 ml/)
          await el('#more-units').press('Space')
          assert(await el('#breakdown').isHidden())
          await fill('1/2');assert.equal(await current(),'½')
          await el('[data-preset="8"]').click();assert.equal(await current(),'8')
          await click('swap');assert.equal(await el('#amount').inputValue(),'227.3')
          await select('places','6');assert.equal(await el('#amount').inputValue(),'227.3045')
          await result('8 fl oz')
          await select('places','2');await fill('100');await result('3.52 fl oz')
          assert.equal(await current(),'100')
          assert.equal(await el('#us-result').innerText(),'3.38 fl oz')
          await click('reset');await select('mode','weight');await result('28.35 ml')
          assert(await el('#us-reading').isHidden())
          await el('[data-ingredient="Wheat flour"]').press('Enter')
          assert.equal(await el('#ingredient').inputValue(),'Wheat flour')
          await select('ingredient','Milk')
          assert.equal(await el('[data-ingredient="Milk"]').getAttribute('aria-pressed'),'true')
          await select('ingredient','Custom');assert(await el('#copy').isDisabled())
          assert.equal(await el('#density').getAttribute('aria-invalid'),'true')
          await fill('abc');assert.equal(await el('#amount').getAttribute('aria-invalid'),'true')
          assert.equal(await el('#density').getAttribute('aria-invalid'),null)
          await fill('1');assert.equal(await el('#density').getAttribute('aria-invalid'),'true')
          await el('#density').fill('1');await result('28.35 ml')
          await click('swap');await result('1 oz')
          assert.equal(await el('#density').inputValue(),'1')
          await click('swap');await result('28.35 ml')
          await el('#density').fill('0');assert(await el('table').isHidden())
          await el('#density').fill('1');assert(await el('table').isVisible())
          await select('mode','fluid');assert(await el('#us-reading').isVisible())
          await fill('-1');assert(await el('#us-copy').isDisabled())
          assert(await el('#copy').isDisabled())
          // Compare final disabled colours after both CSS transitions finish.
          await el('#us-copy, #copy').evaluateAll(buttons =>
            Promise.all(buttons.flatMap(b => b.getAnimations().map(a => a.finished))))
          assert.equal(await el('#us-copy').evaluate(b=>getComputedStyle(b).backgroundColor),await el('#copy').evaluate(b=>getComputedStyle(b).backgroundColor))
        }
        if(id==='pounds'){
          assert.equal(await el('#detail').innerText().then(t=>t.replaceAll('\u00a0',' ')), '200 g · 7.05 oz')
          assert(await el('#breakdown').isHidden())
          await el('#more-units').press('Enter')
          assert(await el('#breakdown').isVisible())
          for(let i=0;i<3;i++){
            await click('swap')
            assert.equal(await el('#amount').inputValue(),'0.440925')
            await result('0.2 kg')
            assert.equal(await el('#caption-0').innerText(),'Pounds to KG Conversion Chart')
            await select('places','2')
            assert.equal(await el('#amount').inputValue(),'0.44')
            await click('swap')
            assert.equal(await el('#amount').inputValue(),'0.2')
            await select('places','6')
          }
          await click('swap');await fill('1');await result('0.453592 kg')
          assert.equal(await el('tbody [aria-current] th').innerText(),'1')
          await click('swap');await result('1 lb')
          await fill('invalid');assert.equal(await el('#breakdown').textContent(),'')
          await click('reset');await el('[data-preset="70"]').click();await result('154.323584 lb')
          assert(await el('#breakdown').isHidden())
          await click('more-units')
          assert.match(await el('#breakdown').innerText(),/11\sst 0\.32\slb/)
        }
        if(id==='linear'){
          await click('add-opening');assert(await el('#error').isHidden())
          await click('reset')
          await click('add-run');await el('#run1').fill('5');await el('#run1Qty').fill('2');await result('20 ft')
          await click('add-opening');await el('#opening2').fill('3');await result('17 ft')
          await select('joints','no');assert.match(await el('#detail').innerText(),/separate lengths/)
          await select('joints','yes')
          await el('#pieces button').last().click();await result('20 ft')
          await el('#pieces button').first().click();await result('10 ft')
          await select('stock','custom');await el('#customStock').fill('3.048')
          assert.match(await el('#detail').innerText(),/Minimum boards · 1/)
          await select('waste','custom');await el('#extraWaste').fill('10')
          assert.match(await el('#detail').innerText(),/11\sft/)
          await click('tab-room');await result('43.3071 ft')
          await click('room-toggle');assert(await el('#room-svg-wrap svg').isVisible())
          await click('reset')
          await fill('5');await el('#quantity').fill('3');await select('stock','8ft');await select('joints','no')
          await click('plan-toggle');assert(await el('#plan-diagrams svg').count()>0)
          assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
        }
        if(id==='kilos'){
          assert.equal(await el('#lb').inputValue(),'')
          assert.equal(await el('#lb').getAttribute('placeholder'),'0')
          assert.equal(await el('#caption-0').innerText(),'Stone to kg conversion chart')
          assert.equal(await el('#chart-link').innerText(),'Stone to kg conversion chart ↓')
          await click('swap')
          assert.equal(await el('#amount').inputValue(),'63.50')
          assert.equal(await el('#chart-link').innerText(),'Kg to stone and pounds conversion chart ↓')
          await fill('70')
          assert.equal(await el('tbody tr[aria-current] th').innerText(),'70')
          await click('reset')
          await select('stone-view','st')
          await select('stone-band','12')
          assert.equal(await el('tbody tr').count(),14)
          assert.equal(await el('tbody tr:last-child th').innerText(),'12 st 13 lb')
          assert.equal(await el('#amount').inputValue(),'10')
          assert.equal(await el('tbody tr[aria-current]').count(),0)
          await fill('12');await result('76.2 kg')
          await fill('10');await el('#lb').fill('7')
          await click('swap');await result('10 st 7 lb')
          assert.equal(await el('#amount').inputValue(),'66.68')
          await select('places','4')
          assert.equal(await el('#amount').inputValue(),'66.6781')
          await select('places','2')
          await click('swap');await el('#lb').fill('14');await result('69.85 kg')
          assert.match((await el('#detail').innerText()).replaceAll('\u00a0',' '),/10 st 14 lb = 11 st 0 lb/)
          await fill('10.5')
          await result('Use whole stones. For 10.5 st, choose Decimal stone.')
          await select('mode','decimal');await fill('10.7');await result('67.95 kg')
        }
        if(id==='pints'){
          assert.equal(await el('#places').inputValue(),'3')
          assert.match(guide,/4 × 0\.56826125 = 2\.273045 litres/)
          assert.doesNotMatch(guide,/overflow/i)
          const current = () => el('tbody tr[aria-current] th').innerText()
          assert.equal(await current(), '1')
          await fill('1 1/2');assert.equal(await current(),'1½')
          await select('standard','US');await result('0.710 L')
          await fill('1/2');await select('places','0');await result('0.237 L')
          assert.equal(await current(),'½')
          await click('swap');assert.equal(await el('#amount').inputValue(),'0.237')
          assert.equal(await el('#amount-label').innerText(),'Litres')
          assert.equal(await el('#chart-link').innerText(),'Litres to pints conversion chart ↓')
          assert.deepEqual(await el('thead th').allTextContents(),['Litres','UK pints','US pints'])
          await select('places','10');assert.equal(await el('#amount').inputValue(),'0.2365882365')
          await click('swap');await select('places','10');await result('0.2365882365 L')
          await el('[data-preset="4"]').click();await result('1.892705892 L')
          assert.equal(await current(),'4')
          await select('places','3')
          for(let i=0;i<20;i++) await click('swap')
          await result('1.893 L');assert.equal(await current(),'4')
          await click('swap');await fill('1');await result('2.113 US pints')
          assert.equal(await current(),'1')
          await select('standard','UK');await result('1.760 UK pints')
          await fill('1/0');assert(await el('#copy').isDisabled())
          await click('reset');assert.equal(await current(),'1')
          assert.equal(await el('#chart-link').innerText(),'Pints to litres conversion chart ↓')
        }
        if(id==='birthday'){
          await fill('29');await el('#month').fill('02');await el('#year').fill('2023')
          assert(await el('#calendar').isDisabled())
          await el('#year').fill('2024');await result('29 August 2027')
          assert.match(await el('#date-note').innerText(),/29 August 2024/)
          const [file]=await Promise.all([page.waitForEvent('download'),click('calendar')])
          assert.equal(file.suggestedFilename(),'half-birthday.ics')
          assert.equal(new URL(page.url()).search,'')
        }
        if(id==='power'){
          await el('#factor').fill('0.8');await result('920 W');await click('swap');await result('5 A')
          await click('swap');await el('#factor').fill('0');assert(await el('#swap').isDisabled())
          await el('#factor').fill('');await result('1,150 VA')
          assert.equal(await el('#caption-0').innerText(),'Amps to VA reference chart')
          await select('mode','dc');await result('1,150 W')
          assert(await el('#pf-guide').isHidden())
          await select('mode','three');await el('#volts').fill('400');await el('#factor').fill('.8');await fill('10');await result('5,542.56 W')
          await click('reset')
          await click('cost-toggle');assert.match(await el('#cost-year').innerText(),/£209\.88/)
        }
        if(id==='until'){
          await fill('9999-12-31');await result('Choose an earlier date.')
          await fill('2027-03-28');await result('0 days · Today')
          await el('#time').fill('01:30');assert(await el('#copy').isDisabled())
          await fill('2027-10-31');assert(await el('#fold').isVisible())
          const first=await el('#detail').textContent()
          await select('fold','GMT');assert.notEqual(await el('#detail').textContent(),first)
          for(const [key,date] of [['christmas','2027-12-25'],['newyear','2028-01-01'],['midnight','2027-03-29']]){
            await el('[data-preset="'+key+'"]').click();assert.equal(await el('#amount').inputValue(),date)
          }
        }
        await fill('');assert(await el('#copy').isDisabled())
        await click('reset');await result(expected[id])
        console.log(width,id,'passed')
        continue
      }
      if (['weight', 'height', 'angle', 'area'].includes(id)) {
        assert.equal(await el('tbody tr').count(), id === 'height' ? 12 : id === 'weight' ? 10 : id === 'angle' ? 20 : 7);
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
          await click('swap')
          assert.equal(await el('#extra').inputValue(),'0.32')
          await select('places','3')
          assert.equal(await el('#extra').inputValue(),'0.324')
          await result('70 kg')
          await click('reset')
          assert.equal(await el('#weight-range').inputValue(),'70')
          await select('weight-range','190')
          assert.equal(await el('#amount').inputValue(),'70')
          assert.equal(await el('tbody tr:last-child th').innerText(),'200')
          assert.equal(await el('tbody [aria-current]').count(),0)
          await fill('95.5')
          assert.equal(await el('#weight-range').inputValue(),'90')
          assert.equal(await el('tbody [aria-current]').count(),0)
          await fill('95')
          assert.equal(await el('tbody [aria-current] th').innerText(),'95')
          await select('mode', 'lb');
          await fill('280');
          await result('20 st 0 lb');
          assert.equal(await el('tbody [aria-current] th').innerText(),'280')
          await fill('13.999');
          await result('1 st 0 lb');
          await select('mode', 'st');
          await fill('10');
          await el('#extra').fill('');
          await result('63.5 kg');
          await el('#extra').fill('14');
          await result('69.85 kg');
          assert.equal(await el('tbody [aria-current] th').innerText(),'11 st 0 lb')
          await fill('7');
          await el('#extra').fill('2');
          await result('45.36 kg');
        }
        if (id === 'height') {
          assert.equal(await el('#height-range').inputValue(),'170');
          assert.equal(await el('#height-table tr[aria-current] th').innerText(),'178');
          assert.equal(await el('#secondary').innerText(),'Approximately 5′10″');
          await select('height-range','140');
          assert.equal(await el('#amount').inputValue(),'178');
          assert.equal(await el('#height-table tr[aria-current]').count(),0);
          await click('reset');
          for(let i=0;i<3;i++){
            await click('swap');
            assert.equal(await el('#extra').inputValue(),'10.08');
            await result('178 cm');
            assert.equal(await el('#height-table tr[aria-current]').count(),0);
            await click('swap');
            assert.equal(await el('#amount').inputValue(),'178');
          }
          await click('swap');
          await el('#extra').fill('10');
          await result('177.8 cm');
          await el('#extra').fill('');
          await result('152.4 cm');
          await click('reset');
          await fill('5′10″');
          await result('177.8 cm');
          await select('mode', 'pair');
          await fill('5');
          await el('#extra').fill('12');
          await result('182.88 cm');
          await el('#extra').press('Enter');
          assert.equal(await el('#amount').inputValue(),'6');
          assert.equal(await el('#extra').inputValue(),'0');
          await fill('5');
          await el('#extra').fill('10');
          await result('177.8 cm');
          await click('reset');
          await el('#compare-heights summary').press('Enter');
          assert.match(await el('#height-difference').innerText(),/13\scm or about 5\.12\sin/);
          await el('#person-1 input').first().fill('178');
          assert.match(await el('#height-difference').innerText(),/same height/);
          await el('#person-1 input').first().fill('190');
          assert.match(await el('#height-difference').innerText(),/second person is taller/);
          assert.equal(await el('#amount').inputValue(),'178');
          await click('reset');
          assert.equal(await el('#compare-heights[open]').count(),0);
        }
        if (id === 'angle') {
          const angleText = async selector => (await el(selector).innerText()).replaceAll('\u00a0',' ');
          const copied = async (id, expected) => {
            await click(id);
            await page.waitForSelector('#'+id+'.copied');
            assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),expected);
          };
          assert.equal(title,'Deg to Rad Converter – Exact π Values & Formula');
          assert.equal(desc,'Convert degrees to radians instantly with our free calculator. See the exact answer in terms of π, its decimal value and the conversion formula.');
          assert.equal(await angleText('.intro'),'Enter an angle in degrees to get the answer in radians, both in terms of π and as a decimal.');
          assert.deepEqual(related,[]);
          assert.deepEqual(await el('#angle-links a').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href'))),
            ['#formula','#caption-0',path('patio'),'/maths-geometry/']);
          assert.deepEqual(await page.evaluate(html=>{
            const doc=new DOMParser().parseFromString(html,'text/html');
            return [doc.querySelectorAll('h1').length,doc.querySelectorAll('table').length,doc.querySelectorAll('tbody tr').length,doc.querySelector('#formula').textContent,doc.querySelector('article').textContent.includes('10 × π ÷ 180 = π/18')];
          },await res.text()),[1,1,20,'How to convert degrees to radians',true]);
          assert.equal(await el('#angle-details details[open]').count(),0);
          assert.deepEqual(await el('#presets button').allTextContents(),['30°','45°','60°','90°','180°','270°','360°']);
          await el('#presets [data-preset="45"]').click();
          await copied('copy','π/4 rad');
          await copied('copy-decimal','0.785398 rad');
          await el('#angle-details summary').first().press('Enter');
          await el('#angle-details summary').last().press('Space');
          assert.match(await angleText('#angle-steps'),/45π\/180 = π\/4/);
          assert.match(await angleText('#angle-steps'),/π\/4 ≈ 0.785398 rad/);
          await select('places','0');
          await result('π/4 rad');
          assert.equal(await angleText('#detail'),'Decimal: 1 rad');
          assert.match(await angleText('#angle-description'),/1\/8 turn counterclockwise/);
          await fill('-450');
          await result('−5π/2 rad');
          assert.match(await angleText('#angle-description'),/1 full turn plus 90° clockwise/);
          assert.equal(await el('tbody [aria-current]').count(),0);
          assert.equal(await el('#end-ray').getAttribute('y2'),'202');
          await fill('450');
          assert.equal(await el('#end-ray').getAttribute('y2'),'18');
          assert.equal(await el('tbody [aria-current]').count(),0);
          await fill('720');
          assert.match(await angleText('#angle-description'),/2 full turns/);
          assert(await el('#angle-arc').evaluate(e=>e.getTotalLength()>400));
          await fill('-0');
          await result('0 rad');
          assert.equal(await angleText('#detail'),'');
          assert(await el('#copy-decimal').isHidden());
          assert.equal(await el('#angle-arc').getAttribute('d'),'');
          await click('swap');
          assert.equal(await angleText('#chart-link'),'Radians to degrees conversion chart ↓');
          assert.equal(await angleText('#angle-chart-link'),await angleText('#caption-0'));
          assert.deepEqual(await el('thead th').allTextContents(),['Exact (rad)','Decimal (rad)','Degrees']);
          assert.deepEqual(await el('#rad-presets button').allTextContents(),['π/6','π/4','π/3','π/2','π','2π']);
          await el('[data-radians="π/2"]').click();
          assert.equal(await angleText('tbody [aria-current] th'),'π/2');
          assert.equal(await el('[data-radians="π/2"]').getAttribute('aria-pressed'),'true');
          assert.match(await angleText('#angle-steps'),/Cancel π/);
          await copied('copy','90 °');
          await fill('π/');
          assert.equal(await el('#status').textContent(),'');
          assert.equal(await el('#angle-steps').textContent(),'');
          assert(await el('#angle-figure').isHidden());
          await fill('32');
          await el('#amount').evaluate(n=>n.setSelectionRange(1,1));
          await el('[data-symbol="π"]').click();
          await el('[data-symbol="/"]').click();
          assert.equal(await el('#amount').inputValue(),'3π/2');
          await result('270 °');
          await fill('1.570796');
          assert.equal(await el('tbody [aria-current]').count(),0);
          await click('swap');
          await select('places','10');
          await result('1.570796 rad');
          assert.equal(await angleText('#copy'),'Copy decimal');
          for(let i=0;i<5;i++) await click('swap');
          assert.equal(await el('#amount').inputValue(),'1.570796');
          await fill('π/7');
          await click('swap');
          await result('π/7 rad');
          await click('swap');
          await result('25.7142857143 °');
          assert.equal(await page.title(),title);
          await click('chart-link');
          assert(await el('#caption-0').evaluate(n=>document.activeElement===n));
          await click('reset');
          assert.equal(await el('#angle-details details[open]').count(),0);
          assert.equal(await angleText('#chart-link'),'Degrees to radians conversion chart ↓');
          assert.deepEqual(await el('thead th').allTextContents(),['Degrees','Exact (rad)','Decimal (rad)']);
          assert.equal(await angleText('tbody [aria-current] th'),'10°');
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
          const areaText = async selector => (await el(selector).innerText()).replaceAll('\u00a0',' ');
          assert.equal(await el('#square-grid rect').count(), 12);
          assert.equal(await el('#calculator details').count(), 4);
          assert.equal(await el('#calculator details[open]').count(), 0);
          assert.equal(await areaText('#detail'), '2 ft² · 1,858.06 cm²');
          assert(await el('#secondary').isHidden());
          assert.equal(await areaText('tbody tr[aria-current] th'), '24 × 12');
          for (const panel of ['diagram','calculation','area-units','cost'])
            await el('#'+panel+' summary').press('Enter');
          await el('#quantity').fill('3');
          await result('864 in²');
          assert.equal(await areaText('#secondary'), '288 in² per piece × 3');
          assert.equal(await areaText('#detail'), '6 ft² · 5,574.18 cm²');
          assert.equal(await el('#steps li').count(),3);
          await el('#price').fill('5');
          assert.equal(await areaText('#cost-result'),'6 ft² × £5 = £30.00');
          await select('basis','m²');
          assert.equal(await el('#price').inputValue(),'');
          assert(await el('#estimate').isHidden());
          await el('#price').fill('20');
          assert.match(await areaText('#cost-result'), /£11\.15$/);
          await el('#price').fill('-1');
          assert(await el('#estimate').isHidden());
          await result('864 in²');
          await select('mode','circle');
          await fill('4');
          await result('37.7 in²');
          assert.equal(await areaText('#chart-link'),'Circle area chart ↓');
          assert.match(await areaText('#legend'), /Diameter 4 in · Radius 2 in/);
          assert.equal(await areaText('tbody tr[aria-current] th'),'4');
          await el('#chart-link').press('Enter');
          assert(await el('#caption-0').evaluate(node=>node===document.activeElement));
          await select('mode','triangle');
          await el('#extra').fill('3');
          assert.equal(await areaText('tbody tr[aria-current] th'),'4 × 3');
          assert.equal(await areaText('#chart-link'),'Triangle area chart ↓');
          await fill('invalid');
          assert.equal(await el('tbody tr[aria-current]').count(),0);
          assert(await el('#preview').isHidden());
          assert.equal(await el('#steps li').count(),0);
          await click('reset');
          assert.equal(await el('#calculator details[open]').count(),0);
          assert.equal(await el('#price').inputValue(),'');
          assert.equal(await areaText('#chart-link'),'Rectangle area chart ↓');
          assert.equal(await el('table').count(),1);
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
        await el('#extra').fill('');
        await el('#extra').blur();
        await result('98 lb');
        await el('#extra').fill('3');
        await result('101 lb');
        assert.equal(await el('tbody tr[aria-current]').count(), 0);
      }
      if (id === 'heat') {
        await fill('-1');
        await el('#amount').blur();
        await result('Kelvin cannot be below 0 K.');
      }
      await click('reset');
      await result(expected[id]);
      await fill('');
      assert(await el('#error').isHidden());
      await el('#amount').blur();
      await result(id === 'stone' ? 'Enter a valid weight in pounds.' : 'Enter a valid number.');
      await fill('invalid');
      await el('#amount').blur();
      await result(id === 'stone' ? 'Enter a valid weight in pounds.' : 'Enter a valid number.');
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
        assert.deepEqual(await el('#food option').allTextContents(), [
          'Water', 'Milk', 'Olive oil', 'Petrol', 'Diesel', 'Honey',
          'Vegetable oil', 'Sunflower oil', 'Custom density',
        ]);
        await select('food', 'Milk');
        await fill('5');
        await result('5.15 kg');
        const secondary = el('#secondary');
        assert.equal((await secondary.innerText()).replace(/\s+/g, ' '), '5,150 g · 11.354 lb · 181.66 oz');
        await click('copy');
        assert.equal(await page.evaluate(() => navigator.clipboard.readText()), '5.15 kg');
        for (let i = 0; i < 3; i++) {
          await click('swap');
          await result('5 L');
          assert(await secondary.isHidden());
          await click('swap');
          await result('5.15 kg');
          assert(await secondary.isVisible());
        }
        for (const food of ['Petrol', 'Diesel', 'Honey', 'Vegetable oil', 'Sunflower oil']) {
          await select('food', food);
          const headings = await el('thead th').allTextContents();
          assert.deepEqual(headings, ['L', food + ' (kg)', 'Water (kg)', 'Milk (kg)', 'Olive oil (kg)']);
          await result((await row(3))[1] + ' kg');
        }
        await click('reset');
        assert.equal(await el('#food').inputValue(), 'Water');
        await result('1 kg');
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
        assert(await secondary.isHidden());
        await select('food', 'Milk');
        await result('2.06 kg');
        assert(await secondary.isVisible());
        await select('volume', 'UK pint');
        await fill('4');
        await result('2.34 kg');
        await select('volume', 'UK gallon');
        await fill('1');
        await result('4.68 kg');
        assert.equal(await el('th').first().innerText(), 'UK gallon');
      }
      if (id === 'jug') {
        await select('food','Custom');await el('#custom').fill('1.1');await fill('110')
        await result('100 ml');await click('swap');await result('110 g')
        assert.equal(await el('tbody [aria-current] th').innerText(),'100')
        await fill('100.00000000001')
        assert.equal(await el('tbody [aria-current]').count(),0)
        await click('reset')
        assert.deepEqual(await el('[data-food]').allTextContents(), ['Water', 'Milk', 'Flour', 'Sugar', 'Butter']);
        assert.equal(await el('#food option').count(), 21);
        assert.equal(await el('#food option').last().textContent(), 'Custom density');
        assert.equal(await el('#food optgroup').count(), 6);
        assert(await el('#secondary').isHidden());
        for (const food of ['Milk', 'Water', 'Butter', 'Granulated sugar', 'Wheat flour']) {
          await el('[data-food="' + food + '"]').press('Space');
          assert.equal(await el('#food').inputValue(), food);
          assert.equal(await el('[data-food][aria-pressed=true]').getAttribute('data-food'), food);
        }
        assert.equal(await el('#secondary').innerText().then(t => t.replaceAll('\u00a0', ' ')), 'About 192 ml in a measuring jug');
        await result('191.94 ml');
        assert(await el('#warning').isVisible());
        assert.equal((await row(6))[1], '191.94');
        await select('food', 'Caster sugar');
        assert.equal(await el('[data-food][aria-pressed=true]').count(), 0);
        await select('food', 'Milk');
        assert.equal(await el('[data-food][aria-pressed=true]').textContent(), 'Milk');
        await fill('250');
        await result('242.72 ml');
        for (let i = 0; i < 3; i++) {
          await click('swap');
          await result('250 g');
          assert(await el('#secondary').isHidden());
          await click('swap');
          assert.equal(await el('#amount').inputValue(), '250');
        }
        await fill('100');
        await select('food', 'Custom');
        await el('#custom').fill('2');
        await result('50 ml');
        await visible('#result');
        await click('swap');
        await result('100 g');
        assert.equal(await el('#chart-link').innerText(), 'ml to Grams Conversion Chart ↓');
        assert.equal(await el('#caption-0').innerText(), 'ml to Grams Conversion Chart');
        assert.equal(await el('tbody tr[aria-current] th').innerText(), '50');
        assert.equal((await row(4))[1], '100');
        await fill('50.001');
        assert.equal(await el('tbody tr[aria-current]').count(), 0);
        await click('reset');
        assert.equal(await el('#chart-link').innerText(), 'Grams to ml conversion chart ↓');
        assert.equal(await el('#food').inputValue(), 'Water');
        assert(await el('#custom').isHidden());
      }
      if (id === 'ounce') {
        const chips = await el('[data-preset]').evaluateAll(buttons =>
          buttons.map(b => ({ value: b.textContent, top: b.getBoundingClientRect().top })),
        );
        if (width < 640) assert.deepEqual(chips.map(b => b.value), ['5', '28', '½', '2½', '8', '16']);
        const rows = Object.values(Object.groupBy(chips, b => b.top));
        assert.deepEqual(rows.map(row => row.length), width <= 360 ? [3, 3] : [6]);
        assert.equal(await el('#amount-help').innerText(), 'For 2½ oz, type 2 1/2.');
        assert.equal(await el('#chart-link').innerText(), 'Ounces to grams conversion chart ↓');
        await click('swap');
        assert.equal(await el('#amount-help').innerText(), 'For 2½ g, type 2 1/2.');
        assert.equal(await el('#chart-link').innerText(), 'Grams to ounces conversion chart ↓');
        assert.equal(await el('#chart-link').getAttribute('href'), '#caption-1');
        await click('swap');
        assert.equal(await el('#chart-link').getAttribute('href'), '#caption-0');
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
        assert.equal(await el('#chart-link').innerText(), 'Troy ounces to grams conversion chart ↓');
        await result('31.1 g');
        await select('mode', 'fluid');
        await result('28.41 g');
        await select('region', 'US fl oz');
        assert.equal(await el('#chart-link').innerText(), 'US fluid ounces to grams conversion chart ↓');
        await result('29.57 g');
        await select('food', 'Milk');
        await result('30.46 g');
        await visible('#result');
        assert.equal((await row(1))[1], '30.46');
      }
      if (id === 'heat') {
        await fill('68');await click('swap')
        assert.equal(await el('tbody tr[aria-current=true] th').innerText(),'293.15')
        await fill('293.150000001')
        assert.equal(await el('tbody tr[aria-current]').count(),0)
        await click('reset')
        await fill('40');
        await click('sign');
        await result('233.15 K');
        await fill('-459.67');
        await result('0 K');
      }
      if (id === 'stone') {
        await fill('0');
        await result('0 st 0 lb');
        await fill('-1');
        await el('#amount').blur();
        await result('Weight cannot be negative.');
        assert(await el('#copy').isDisabled());
        await fill('153.996');
        await result('10 st 13.996 lb');
        await fill('13.999999');
        await result('0 st 13.999999 lb');
      }
      await click('reset');
      await result(expected[id]);
      console.log(width, id, 'passed');
    }
    console.log(width, titles.size, 'pages + robots and sitemap');
    await page.close();
  }
  await checkSearch(browser,base);
  const fallback=await browser.newPage()
  await fallback.addInitScript(()=>{
    const formatter=Intl.DateTimeFormat
    Intl.DateTimeFormat=new Proxy(formatter,{construct(target,args){
      if(String(args[0]).includes('ca-hebrew'))throw new RangeError()
      return Reflect.construct(target,args)
    }})
  })
  await fallback.goto(base+path('hebrew'))
  assert.match(await fallback.locator('#error').innerText(),/does not support/)
  assert.equal(await fallback.locator('tbody tr').count(),13)
  assert(await fallback.locator('#copy').isDisabled())
  await fallback.close()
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
