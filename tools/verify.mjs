import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';
import { loadProfile } from './test-profile.mjs';

const require = createRequire(import.meta.url);
const { messages, detectLanguage } = require('../locales.js');
const {
  LAW_META,
  isLawReviewDue,
  fmtChf,
  fmtSignedChf,
  parseStrictKwhInt,
  parseStrictDecimal2,
  parseStrictDecimal3,
  computeSwissStrom
} = require('../app.js');
const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('R219 test scope is versioned, linked and distinguishes draft from verified coverage', t => {
  const plan = loadProfile(process.cwd());
  assert.ok(!plan.reasons.includes('missing'), 'Restore tools/test-profile.json');
  assert.match(read('docs/HANDOFF.md'), /\]\(\.\.\/tools\/test-profile\.json\)/);
  if (plan.status !== 'planned') t.diagnostic('R219 scope pending. Structural verification only. Run test-profile.mjs --require-confirmed before delivery.');
});

test('manual update instructions require a visible update control', () => {
  const page = read('index.html');
  assert.match(page, /<html\b[^>]*\blang="de"[^>]*\bdata-region="CH"/);
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('(A) class CH region UI: de + en locales, complete labels, safe fallback to en', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['de', 'en']);
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of Object.keys(messages.en)) assert.ok(t[field]?.trim(), lang + ' ' + field);
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) assert.ok(t[field], field);
  }
  assert.equal(detectLanguage(['de-CH']), 'de');
  assert.equal(detectLanguage(['de-DE']), 'de');
  assert.equal(detectLanguage(['fr-CH', 'de-CH']), 'en');
  assert.equal(detectLanguage(['zh-TW']), 'en');
  assert.equal(detectLanguage([], 'de-CH'), 'de');
  assert.equal(detectLanguage([], 'it-CH'), 'en');
});

test('Switzerland 2027 (and historical 2026) ElCom 4-component tariff, 8.1% MwSt & EnG Art. 15 / EnV Art. 12a PV floor', () => {
  // 1a. Default 2027 H4 4,500 kWh ElCom 2027 median components (Grid 10.94 Rp. already includes 0.55 Rp. Swissgrid)
  const h4_2027 = computeSwissStrom({
    annualKwh: '4500',
    energyRp: '11.35',
    gridRp: '10.94',
    abgabenRp: '1.00',
    meterFeeAnnualChf: '78.48',
    pvExportKwh: '0',
    pvRefPriceRp: '5.500',
    pvTier: 'lt30',
    evaluationDate: '2027-01-01'
  });
  assert.equal(h4_2027.ok, true);
  assert.equal(h4_2027.snapshot.ruleSetId, 'ch-elcom-2027');
  assert.equal(h4_2027.variableNetUnitCRp, 2559);
  assert.equal(h4_2027.totalAnnualNetRappen, 123003);
  assert.equal(h4_2027.vatAnnualRappen, 9963);
  assert.equal(h4_2027.grossTotalAnnualRappen, 132966);
  assert.equal(h4_2027.effectiveNetUnitCRp, 2733);
  assert.equal(h4_2027.effectiveGrossUnitCRp, 2955);
  assert.equal(h4_2027.netAnnualBillRappen, 132966);
  assert.equal(h4_2027.billStatusCode, 1);

  // 1b. Historical 2026 H4 4,500 kWh ElCom 2026 median components preserved separately (ch-elcom-2026)
  const h4 = computeSwissStrom({
    annualKwh: '4500',
    energyRp: '12.11',
    gridRp: '10.75',
    abgabenRp: '1.00',
    meterFeeAnnualChf: '74.40',
    pvExportKwh: '0',
    pvRefPriceRp: '5.500',
    pvTier: 'lt30',
    evaluationDate: '2026-06-15'
  });
  assert.equal(h4.ok, true);
  assert.equal(h4.snapshot.ruleSetId, 'ch-elcom-2026');
  assert.equal(h4.variableNetUnitCRp, 2616);
  assert.equal(h4.totalAnnualNetRappen, 125160);
  assert.equal(h4.vatAnnualRappen, 10138);
  assert.equal(h4.grossTotalAnnualRappen, 135298);
  assert.equal(h4.effectiveNetUnitCRp, 2781);
  assert.equal(h4.effectiveGrossUnitCRp, 3007);
  assert.equal(h4.netAnnualBillRappen, 135298);
  assert.equal(h4.billStatusCode, 1);

  // 2. 2027 H8 7,500 kWh + 2,500 kWh PV (<30 kW floor 6.00 Rp. active over 5.500 Rp. ref price)
  const h8 = computeSwissStrom({
    annualKwh: '7500',
    pvExportKwh: '2500',
    pvRefPriceRp: '5.500',
    pvTier: 'lt30'
  });
  assert.equal(h8.pvFloorActive, true);
  assert.equal(h8.effectivePvRateMRp, 6000);
  assert.equal(h8.pvCreditAnnualRappen, 15000);
  assert.equal(h8.pvFloorBonusAnnualRappen, 1250);
  assert.equal(h8.netAnnualBillRappen, 200955);

  // 3. 3-decimal BFE quarterly reference prices (Q1 2026: 10.266 Rp. > floor; Q2 2026: 3.896 Rp. < floor)
  const q1 = computeSwissStrom({ pvExportKwh: '3000', pvRefPriceRp: '10.266', pvTier: 'lt30' });
  assert.equal(q1.ok, true);
  assert.equal(q1.effectivePvRateMRp, 10266);
  assert.equal(q1.pvFloorActive, false);
  assert.equal(q1.pvCreditAnnualRappen, 30798);
  assert.equal(q1.netAnnualBillRappen, 102168);

  const q2 = computeSwissStrom({ pvExportKwh: '3000', pvRefPriceRp: '3.896', pvTier: 'lt30' });
  assert.equal(q2.ok, true);
  assert.equal(q2.effectivePvRateMRp, 6000);
  assert.equal(q2.pvFloorActive, true);
  assert.equal(q2.pvCreditAnnualRappen, 18000);
  assert.equal(q2.pvFloorBonusAnnualRappen, 6312);

  // 4. 30-<150 kW Volleinspeiser (6.20 Rp. statutory floor) vs >= 150 kW (no floor)
  const full30 = computeSwissStrom({ pvExportKwh: '10000', pvRefPriceRp: '4.200', pvTier: 'full30to150' });
  assert.equal(full30.effectivePvRateMRp, 6200);
  assert.equal(full30.pvFloorBonusAnnualRappen, 20000);
  const ge150 = computeSwissStrom({ pvExportKwh: '10000', pvRefPriceRp: '3.896', pvTier: 'ge150' });
  assert.equal(ge150.effectivePvRateMRp, 3896);
  assert.equal(ge150.pvFloorActive, false);
  assert.equal(ge150.pvFloorBonusAnnualRappen, 0);

  // 5. Net solar surplus (billStatusCode === -1) & exact zero bill (billStatusCode === 0)
  const surplus = computeSwissStrom({ annualKwh: '2500', pvExportKwh: '16000', pvRefPriceRp: '5.500', pvTier: 'lt30' });
  assert.equal(surplus.netAnnualBillRappen, -18359);
  assert.equal(surplus.billStatusCode, -1);

  const exactZero = computeSwissStrom({ annualKwh: '1000', energyRp: '12.00', gridRp: '10.00', abgabenRp: '0.00', meterFeeAnnualChf: '0.00', pvExportKwh: '4378', pvRefPriceRp: '6.000', pvTier: 'lt30' });
  assert.equal(exactZero.netAnnualBillRappen, 0);
  assert.equal(exactZero.billStatusCode, 0);

  // 6. Zero kWh division guard (2027 meter CHF 78.48 + 8.1% MwSt = 84.84 CHF)
  const zeroKwh = computeSwissStrom({ annualKwh: '0' });
  assert.equal(zeroKwh.ok, true);
  assert.equal(zeroKwh.hasConsumption, false);
  assert.equal(zeroKwh.grossTotalAnnualRappen, 8484);
  assert.equal(zeroKwh.effectiveGrossUnitCRp, 0);

  // 7. P2-01: Numeric descriptor units match string units (energyRp: 12 === '12.00')
  const numMajor = computeSwissStrom({ energyRp: 12, gridRp: 10.94, pvRefPriceRp: 10.266, pvExportKwh: 1000 });
  const strMajor = computeSwissStrom({ energyRp: '12.00', gridRp: '10.94', pvRefPriceRp: '10.266', pvExportKwh: '1000' });
  assert.equal(numMajor.ok, true);
  assert.equal(numMajor.netAnnualBillRappen, strMajor.netAnnualBillRappen);
  assert.equal(numMajor.pvCreditAnnualRappen, 10266);
});

test('strict parsers (incl. 3-decimal BFE price) & sign-after-rounding fmtChf', () => {
  assert.equal(parseStrictKwhInt('4500').value, 4500);
  for (const bad of ['', '-1', '4500.5', "4'500", '100001']) {
    assert.equal(parseStrictKwhInt(bad).ok, false, 'should reject ' + bad);
  }
  assert.equal(parseStrictDecimal2('12.11').value, 1211);
  assert.equal(parseStrictDecimal2('12,11').value, 1211);
  for (const bad of ['', '-1', '12.115', '1,234.56', '2000.01']) {
    assert.equal(parseStrictDecimal2(bad).ok, false, 'should reject ' + bad);
  }
  assert.equal(parseStrictDecimal3('10.266').value, 10266);
  assert.equal(parseStrictDecimal3('3.896').value, 3896);
  assert.equal(parseStrictDecimal3('5.5').value, 5500);
  for (const bad of ['', '-1', '10.2665', '40.001']) {
    assert.equal(parseStrictDecimal3(bad).ok, false, 'should reject ' + bad);
  }
  assert.equal(fmtChf(-0.004, 'de'), 'CHF\u00A00.00');
  assert.equal(fmtChf(1352.98, 'de'), "CHF\u00A01'352.98");
  assert.equal(fmtChf(1352.98, 'en'), 'CHF\u00A01,352.98');
  assert.equal(fmtSignedChf(-172.60, 'de'), '−CHF\u00A0172.60');
});

test('LAW_META statutory metadata and reviewDue boundary', () => {
  assert.equal(LAW_META.region, 'CH');
  assert.equal(LAW_META.taxYear, 2027);
  assert.equal(LAW_META.effectiveFrom, '2027-01-01');
  assert.equal(LAW_META.reviewDue, '2028-01-01');
  assert.equal(LAW_META.officialUrl, 'https://www.strompreis.elcom.admin.ch/');

  const dueDay = new Date('2028-01-01T00:00:00');
  assert.equal(isLawReviewDue(new Date(+dueDay - 1)), false);
  assert.equal(isLawReviewDue(dueDay), true);
  assert.equal(isLawReviewDue(new Date(+dueDay + 86400000)), true);
});

test('one portable file with same version and full license', () => {
  const html = read('offline.html');
  assert.equal(html, offlineHTML(), 'Rebuild with node tools/offline.mjs');
  assert.ok(html.includes(read('LICENSE').trimEnd()));
  const release = read('version.js').trim().match(/^const RELEASE = '(v(?:\d{3}|[1-9]\d{3,}))';$/)?.[1];
  assert.ok(release, 'Unrecognized version.js');
  assert.ok(html.includes(read('version.js').trim()));
  const homeUrlRe = /^https:\/\/peterkuo\.github\.io\/webApps\/?$/;
  const feedbackUrlRe = /^https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?/;
  const staticHtml = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, m => m.slice(0, m.indexOf('>') + 1))
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
  const badRefs = [];
  for (const m of staticHtml.matchAll(/<([a-zA-Z][\w:-]*)\b([^>]*)>/g)) {
    const tag = m[1].toLowerCase();
    for (const am of m[2].matchAll(/\b(href|src)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/gi)) {
      const val = (am[2] ?? am[3] ?? am[4] ?? '').trim();
      if (!val || val.startsWith('#') || val.startsWith('data:') || val.startsWith('blob:')) continue;
      if (tag === 'a' && am[1].toLowerCase() === 'href' && (homeUrlRe.test(val) || feedbackUrlRe.test(val))) continue;
      badRefs.push(`${tag}[${am[1]}=${val}]`);
    }
  }
  assert.deepEqual(badRefs, [], 'Unexpected external/local href or src in offline.html');
  assert.doesNotMatch(staticHtml, /google-site-verification/i);
  assert.doesNotMatch(html, /goatcounter/i);
  assert.match(html, /id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer"/);
  assert.match(html, /id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?app=[^"&]+&amp;lang=en"/);
  const indexHtml = read('index.html');
  const fbVerMatch = /https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?[^"'<>]*?(?:\?|&amp;|&)v=(v\d{3,})/.exec(indexHtml);
  if (fbVerMatch) assert.equal(fbVerMatch[1], release, 'feedback ?v= must match version.js (R142)');
  assert.match(indexHtml, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="moreApps"[\s\S]*?<\/dialog>/);
  assert.doesNotMatch(indexHtml.replace(/<dialog\b[\s\S]*?<\/dialog>/, ''), /id="moreApps"|https:\/\/peterkuo\.github\.io\/webApps\//);
  assert.doesNotMatch(read('style.css'), /@import\b|url\(/i);
  assert.match(indexHtml, /href="\.\/offline.html" download=/);
});

test('keyboard shortcuts trigger the download link', () => {
  let keydown, calls = 0;
  runInNewContext(read('download.js'), {
    document: {
      addEventListener(type, fn) { if (type === 'keydown') keydown = fn; },
      getElementById(id) { assert.equal(id, 'offline'); return { click() { calls++; } }; }
    }
  });
  for (const [ctrlKey, metaKey] of [[false, true], [true, false], [false, false]]) {
    keydown({ ctrlKey, metaKey, key: 's', cancelable: true, preventDefault() {} });
  }
  assert.equal(calls, 2);
});

test('cache and home screen assets are local', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url), url);
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.scope, './');
  assert.equal(manifest.start_url, './');
  for (const icon of manifest.icons) assert.ok(files.has(icon.src), icon.src);
});

test('Help distinguishes browser and installed updates from fixed offline files', () => {
  const page = read('index.html');
  const file = read('offline.html');
  assert.match(page, /id="update".*data-text="checkUpdate"/);
  assert.match(page, /id="update"[\s\S]*?data-text="browserUpdates"[\s\S]*?id="offline"[\s\S]*?data-text="downloadHelp"/);
  assert.match(file, /data-text="fixedVersion"/);
  assert.doesNotMatch(file, /data-text="updates"|serviceWorker|location\.reload|id="offline"|id="update"|\bfetch\(/);
  for (const t of Object.values(messages)) {
    for (const key of ['checking', 'latest', 'updated', 'updateFailed', 'checkUpdate']) assert.ok(t[key]?.trim());
    assert.ok(t.updates.includes(t.checkUpdate) && t.downloadHelp.includes('HTML'));
    assert.ok(t.updates && t.browserUpdates && t.updates !== t.browserUpdates && t.fixedVersion.includes('HTML'));
  }
  assert.equal(messages.de.checkUpdate, 'Nach Updates suchen und installieren');
  assert.equal(messages.en.checkUpdate, 'Check for updates and install');
  assert.match(page, /<dialog\b(?:(?!<\/dialog>)[\s\S])*id="update"/);
  assert.match(messages.de.fixedVersion, /niemals automatisch/);
  assert.match(messages.en.fixedVersion, /never updates itself/);
});

test('a download keeps the blank HTML for the displayed release', async () => {
  const file = read('offline.html');
  for (const match of [true, false]) {
    const link = { href: './offline.html' };
    const urls = [];
    runInNewContext(read('version.js') + '\n' + read('download.js'), {
      document: { getElementById: () => link, addEventListener() {} },
      installedMode: true, window: { caches: {} }, navigator: { serviceWorker: { ready: Promise.resolve({ scope: 'https://example.org/app/' }) } },
      caches: {
        match: async (url, options) => {
          assert.equal(options.cacheName, 'webapp:https://example.org/app/:manual');
          return new Response(match ? file : file.replace(read('version.js').trim(), "const RELEASE = 'other';"));
        }
      },
      URL: { createObjectURL(blob) { urls.push(blob); return 'blob:snapshot'; } }
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(link.href, match ? 'blob:snapshot' : './offline.html');
    if (match) assert.equal(await urls[0].text(), file);
  }
});

test('opening and worker replacement keep the installed release until a manual request', async () => {
  const events = {}, calls = [], replies = [];
  let online = 2, installed = 2;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const cache = {
    match: async () => version(installed),
    addAll: async requests => {
      calls.push('install');
      assert.ok(requests.length > 5);
      if (online === 4) throw Error('incomplete download');
      installed = online;
    }
  };
  const self = {
    registration: { scope: 'https://example.org/app/' },
    addEventListener(type, fn) { events[type] = fn; }, skipWaiting() {}, clients: { claim() {} }
  };
  runInNewContext(read('sw.js'), {
    self, Request: class {},
    caches: { open: async () => cache, keys: async () => ['webapp:https://example.org/other/:manual'] },
    fetch: async url => { calls.push(url); return version(online); }
  });
  let ready;
  const event = { waitUntil(p) { ready = p; }, ports: [{ postMessage: n => replies.push(n) }] };
  for (const stage of ['install', 'activate']) {
    events[stage](event);
    await ready;
  }
  assert.deepEqual(calls, []);
  for (online of [2, 3, 4]) {
    events.message({ ...event, data: 'check-and-update' });
    await ready;
  }
  assert.deepEqual(calls, ['./version.js', './version.js', 'install', './version.js', 'install']);
  assert.deepEqual(replies, [2, 3, null]);
  assert.equal(installed, 3);
});

test('only a click checks for updates and work in progress prevents a reload', async () => {
  for (const [guard, expected] of [[undefined, 0], [() => true, 1], [() => false, 0], [() => { throw Error('busy'); }, 0]]) {
    let checks = 0, reloads = 0;
    const hint = { dataset: { text: 'browserUpdates' } };
    const elements = { update: {}, updateStatus: { dataset: {} }, language: { addEventListener() {} } };
    const document = {
      documentElement: { lang: 'en' }, visibilityState: 'visible',
      getElementById: id => elements[id], querySelector: q => q === '[data-text="browserUpdates"]' ? hint : q === 'dialog' ? { open: true } : null
    };
    const active = {
      postMessage(message, [port]) {
        assert.equal(message, 'check-and-update');
        checks++;
        port.postMessage(10);
      }
    };
    const navigator = { standalone: true, serviceWorker: { controller: active, register: async () => ({}), ready: Promise.resolve({ active }) } };
    runInNewContext(read('site.js'), {
      document, navigator, messages, RELEASE: 'v009', webAppCanReload: guard,
      matchLanguage: () => null, URLSearchParams, MessageChannel, setTimeout, clearTimeout,
      location: { protocol: 'https:', search: '', reload: () => reloads++ }
    });
    assert.equal(hint.dataset.text, 'updates');
    assert.equal(hint.textContent, messages.en.updates);
    assert.equal(checks, 0);
    await elements.update.onclick();
    assert.equal(checks, 1);
    assert.equal(reloads, expected);
    assert.equal(elements.updateStatus.textContent, messages.en.updated);
  }
});

test('reserve extra space below the top inset', () => {
  assert.match(read('index.html'), /viewport-fit=cover/);
  const css = read('style.css');
  assert.match(css, /calc\(env\(safe-area-inset-top,\s*0px\) \+ var\(--top-gap\)\)/);
  assert.match(css, /--top-gap:\s*[1-9]\d*px/);
});

test('localized public directory names (all 18 languages)', () => {
  const names = JSON.parse(read('tools/directory-names.json'));
  validateDirectoryNames(names, 'ch-strom-gemeinde');
});

test('browser launches advance independently from installed windows, including offline retries', async () => {
  const scope = 'https://example.org/app/';
  const events = {}, state = { manual: 1, browser: 1 };
  let online = 2, checks = 0, broken = false;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const mode = key => key.split(':').at(-1);
  const caches = {
    open: async key => ({
      match: async () => version(state[mode(key)]),
      addAll: async () => { if (broken) throw Error('offline'); state[mode(key)] = online; }
    }),
    match: async (file, { cacheName }) => new Response('<head></head><script src="./app.js"></script>' + state[mode(cacheName)])
  };
  const self = { registration: { scope }, addEventListener(k, fn) { events[k] = fn; } };
  runInNewContext(read('sw.js'), {
    self, caches, Request: class {}, Response, URL, setTimeout, clearTimeout,
    fetch: async () => { checks++; return version(online); }
  });
  async function open(search) {
    let result;
    events.fetch({ request: { url: scope + search, mode: 'navigate', method: 'GET' }, respondWith(p) { result = p; } });
    return (await result).text();
  }
  assert.match(await open('?lang=de'), /navigator.standalone/);
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 0);
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 1);
  online = 3; broken = true;
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 2);
  broken = false;
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 2);
  assert.match(await open('?__launch=browser'), /__assets=browser.*3$/);
  assert.deepEqual(state, { manual: 1, browser: 3 });
});

test('one public GoatCounter visit, isolated from private URLs and offline use', () => {
  const entry = 'https://peterkuo.github.io/ch-strom-gemeinde/';
  const code = read('site.js').split('// Count public page visits only.')[1].split('// End page count.')[0];
  function simulate(url, online = true, frame = false) {
    const hits = [], handlers = new Set();
    const document = {
      visibilityState: 'hidden', title: 'private',
      addEventListener: (_, fn) => handlers.add(fn),
      removeEventListener: (_, fn) => handlers.delete(fn)
    };
    const self = {};
    runInNewContext(code.slice(code.indexOf('\n')), {
      location: new URL(url), navigator: { onLine: online }, window: { self, top: frame ? {} : self },
      document, fetch: (u, options) => { hits.push([new URL(u), options]); return Promise.reject(Error('blocked')); }
    });
    assert.equal(hits.length, 0);
    document.visibilityState = 'visible';
    for (let i = 0; i < 2; i++) for (const fn of handlers) fn();
    return hits;
  }
  for (const suffix of ['?lang=de&room=private#private', 'index.html']) {
    const hits = simulate(entry + suffix);
    assert.equal(hits.length, 1);
    const [[u, options]] = hits;
    assert.equal(u.origin + u.pathname, 'https://taione.goatcounter.com/count');
    assert.deepEqual([...u.searchParams.keys()], ['p', 't', 'rnd']);
    assert.equal(u.searchParams.get('p'), '/ch-strom-gemeinde/');
    assert.equal(u.searchParams.get('t'), 'ch-strom-gemeinde');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.referrerPolicy, 'origin');
  }
  for (const addr of ['file:///ch-strom-gemeinde/index.html', 'http://localhost/ch-strom-gemeinde/',
    'https://example.org/ch-strom-gemeinde/', entry + 'other.html', entry + 'offline.html', entry + 'nested/']) {
    assert.equal(simulate(addr).length, 0);
  }
  assert.equal(simulate(entry, false).length, 0);
  assert.equal(simulate(entry, true, true).length, 0);
});

test('history stays on demand, separate from offline files and automatic upgrades', () => {
  const page = read('index.html'), worker = read('sw.js');
  assert.match(page, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="versions"[\s\S]*?<\/dialog>/);
  assert.match(page, /src="\.\/versions\.js"/);
  assert.ok(worker.includes("'./versions.js'"));
  assert.doesNotMatch(worker, /\.\/history\//);
  assert.doesNotMatch(read('offline.html'), /id="versions"|\.\/history\/|src="\.\/versions\.js"/);
  for (const t of Object.values(messages)) {
    for (const key of ['pastTitle', 'pastCurrent', 'pastHint', 'openPast', 'savePast', 'pastAll',
      'pastLoading', 'pastEmpty', 'pastUnavailable']) assert.ok(t[key]?.trim(), key);
  }
});

test('archive index is complete, newest first, with isolated, fixed, licensed copies', () => {
  const rows = JSON.parse(read('history/index.json'));
  const blocked = JSON.parse(read('tools/blocked-versions.json'));
  assert.ok(Array.isArray(rows) && Array.isArray(blocked));
  const files = ['index.json'];
  let previous = Infinity;
  for (const version of blocked) assert.match(version, /^v\d{3,}$/);
  for (const { version, date, commit } of rows) {
    assert.match(version, /^v\d{3,}$/);
    assert.ok(!blocked.includes(version), version + ' is blocked');
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(commit, /^[0-9a-f]{40}$/);
    const number = Number(version.slice(1));
    assert.ok(number > 0 && number < previous);
    previous = number;
    const file = version + '.html';
    files.push(file);
    const html = read('history/' + file);
    assert.ok(html.includes("const RELEASE = '" + version + "';"));
    assert.match(html, /Content-Security-Policy.*default-src 'none'/);
    assert.match(html, /MIT License/);
    assert.doesNotMatch(html, /serviceWorker|goatcounter|sessionStorage|\bfetch\s*\(/i);
    for (const call of html.matchAll(/(?:localStorage\.\w+|indexedDB\.open)\((.*)/g)) {
      assert.ok(call[1].startsWith("'archive:ch-strom-gemeinde:" + version + ":' + "), file);
    }
  }
  assert.deepEqual(readdirSync('history').sort(), files.sort());
});

test('archive builder refuses networked, unlicensed or unsupported storage copies', () => {
  const html = read('offline.html'), license = read('LICENSE');
  const version = html.match(/const RELEASE = '(v\d+)';/)[1];
  assert.match(fixedHTML(html, version, license), /Content-Security-Policy/);
  assert.throws(() => fixedHTML(html.replace('</body>', '<script>fetch(url)</script></body>'), version, license));
  assert.throws(() => fixedHTML(html, version, ''));
  assert.throws(() => fixedHTML(html.replace('</body>', '<script>localStorage.clear()</script></body>'), version, license));
});

test('preview server allows every local asset referenced by index.html and sw.js', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) files.add(url);
  for (const tag of read('index.html').replace(/<!--[\s\S]*?-->/g, '').matchAll(/<script\b[^>]*>/gi)) {
    const src = /\ssrc\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i.exec(tag[0]);
    if (!src) continue;
    const url = src[1] || src[2] || src[3];
    if (/^(?:https?:|data:|\/\/)/i.test(url)) continue;
    const rel = decodeURIComponent(url.split(/[?#]/)[0]).replace(/^\.\//, '');
    assert.ok(isAllowedPreviewFile(rel) && existsSync(rel), 'Missing or blocked local script: ' + rel);
  }
  for (const f of files) {
    if (f === './') continue;
    const rel = f.split(/[?#]/)[0].replace(/^\.\//, '');
    assert.ok(isAllowedPreviewFile(rel), 'preview.mjs must allow ' + rel);
  }
});

test('interactive controls with ids in index.html are wired in scripts', () => {
  const html = read('index.html');
  const scripts = readdirSync('.').filter(f => f.endsWith('.js') && f !== 'sw.js').map(read).join('\n');
  const dialogFormCloseIds = new Set(
    [...html.matchAll(/<form[^>]*method="dialog"[^>]*>[\s\S]*?<\/form>/gi)]
      .flatMap(m => [...m[0].matchAll(/<button\b[^>]*\bid="([^"]+)"/gi)].map(b => b[1]))
  );
  for (const [, tag, id] of html.matchAll(/<(button|select|input)\b[^>]*\bid="([^"]+)"/gi)) {
    if (dialogFormCloseIds.has(id)) continue;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const wired = new RegExp(`(['"\`#])${escaped}\\b`).test(scripts);
    assert.ok(wired, `Orphan <${tag} id="${id}"> in index.html is never referenced by any script`);
  }
});
