import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const seance = require('../app.js');

/* Deterministic PRNG (mulberry32) so property tests are reproducible. */
function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const HOSTS = ['example.com', 'GeoCities.COM', 'sub.domain.org', 'old-site.net', 'a-b.co'];
const PATHS = ['', '/', '/index.html', '/blog/post-1', '/a/b/c?x=1', '/UPPER/Path'];

test('normalizeUrl adds https and lowercases the host', () => {
  assert.equal(seance.normalizeUrl('example.com'), 'https://example.com');
  assert.equal(seance.normalizeUrl('EXAMPLE.COM'), 'https://example.com');
  assert.equal(seance.normalizeUrl('http://Example.COM/'), 'http://example.com');
  assert.equal(seance.normalizeUrl('  https://example.com/blog  '), 'https://example.com/blog');
});

test('normalizeUrl rejects garbage and non-web schemes', () => {
  assert.equal(seance.normalizeUrl(''), '');
  assert.equal(seance.normalizeUrl('not a url'), '');
  assert.equal(seance.normalizeUrl('ftp://example.com'), '');
  assert.equal(seance.normalizeUrl('javascript:alert(1)'), '');
});

test('normalizeUrl is idempotent (property, 200 random URLs)', () => {
  const rand = rng(20261127);
  for (let i = 0; i < 200; i++) {
    const raw = HOSTS[Math.floor(rand() * HOSTS.length)] + PATHS[Math.floor(rand() * PATHS.length)];
    const once = seance.normalizeUrl(raw);
    assert.ok(once, 'expected a URL for ' + raw);
    assert.equal(seance.normalizeUrl(once), once, 'not idempotent for ' + raw);
  }
});

test('parseWaybackTimestamp accepts 14 digits and rejects the rest', () => {
  const d = seance.parseWaybackTimestamp('20190613084634');
  assert.ok(d instanceof Date);
  assert.equal(d.getUTCFullYear(), 2019);
  assert.equal(d.getUTCMonth(), 5);
  assert.equal(d.getUTCDate(), 13);
  assert.equal(seance.parseWaybackTimestamp('20191301000000'), null); // month 13
  assert.equal(seance.parseWaybackTimestamp('20190230000000'), null); // Feb 30
  assert.equal(seance.parseWaybackTimestamp('20190613'), null);
  assert.equal(seance.parseWaybackTimestamp('not-a-date'), null);
  assert.equal(seance.parseWaybackTimestamp(20190613084634), null);
});

test('formatWaybackDate renders a readable UTC date', () => {
  assert.equal(seance.formatWaybackDate('20190613084634'), 'Jun 13, 2019');
  assert.equal(seance.formatWaybackDate('garbage'), 'unknown date');
});

test('waybackUrl builds the archive link', () => {
  assert.equal(
    seance.waybackUrl('20190613084634', 'http://www.geocities.com/'),
    'https://web.archive.org/web/20190613084634/http://www.geocities.com/'
  );
});

const CDX_FIXTURE = [
  ['timestamp', 'original', 'statuscode', 'mimetype'],
  ['20190613084634', 'http://www.geocities.com/', '200', 'text/html'],
  ['20020120142510', 'http://example.com/', '200', 'text/html'],
  ['not-a-timestamp', 'http://example.com/', '200', 'text/html'],
  ['20200101000000', 'http://example.com/', '404', 'text/html']
];

test('parseCdxJson drops bad rows and sorts oldest-first', () => {
  const rows = seance.parseCdxJson(CDX_FIXTURE);
  assert.equal(rows.length, 3);
  assert.equal(rows[0].timestamp, '20020120142510');
  assert.equal(rows[2].timestamp, '20200101000000');
  assert.equal(seance.parseCdxJson([]).length, 0);
  assert.equal(seance.parseCdxJson([['timestamp', 'original']]).length, 0);
});

test('bucketByYear counts per year, ascending', () => {
  const rows = seance.parseCdxJson(CDX_FIXTURE);
  assert.deepEqual(seance.bucketByYear(rows), [
    { year: 2002, count: 1 },
    { year: 2019, count: 1 },
    { year: 2020, count: 1 }
  ]);
});

test('summarizeSnapshots reports first/last/count/lifespan', () => {
  const rows = seance.parseCdxJson(CDX_FIXTURE);
  const s = seance.summarizeSnapshots(rows);
  assert.equal(s.first, '20020120142510');
  assert.equal(s.last, '20200101000000');
  assert.equal(s.count, 3);
  assert.equal(s.yearsActive, 3);
  assert.ok(s.lifespanDays > 6000);
  assert.equal(seance.summarizeSnapshots([]), null);
});

test('bucket counts always sum to the snapshot count (property, 300 random lists)', () => {
  const rand = rng(777);
  for (let i = 0; i < 300; i++) {
    const n = Math.floor(rand() * 40);
    const rows = [];
    for (let j = 0; j < n; j++) {
      const y = 2000 + Math.floor(rand() * 26);
      const m = String(1 + Math.floor(rand() * 12)).padStart(2, '0');
      const d = String(1 + Math.floor(rand() * 28)).padStart(2, '0');
      rows.push({ timestamp: '' + y + m + d + '120000', original: 'http://example.com/', statuscode: '200', mimetype: 'text/html' });
    }
    rows.sort((a, b) => (a.timestamp < b.timestamp ? -1 : 1));
    const buckets = seance.bucketByYear(rows);
    const total = buckets.reduce((acc, b) => acc + b.count, 0);
    assert.equal(total, n);
    const s = seance.summarizeSnapshots(rows);
    if (n === 0) assert.equal(s, null);
    else assert.equal(s.count, n);
  }
});

test('verdictFor is honest about empty archives', () => {
  assert.match(seance.verdictFor(null, null), /No spirit answers/);
  const rows = seance.parseCdxJson(CDX_FIXTURE);
  const s = seance.summarizeSnapshots(rows);
  assert.match(seance.verdictFor(s, null), /dead|quiet/i);
});
