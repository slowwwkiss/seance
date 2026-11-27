'use strict';
/*
 * Séance — Raise the Dead Web.
 * Pure helpers are exported for Node tests (see tests/wayback.test.mjs).
 * The app talks only to the public Wayback Machine APIs (no key, no account):
 *   - Availability: https://archive.org/wayback/available?url=<url>
 *   - CDX search:  https://web.archive.org/cdx/search/cdx?url=<url>&output=json&...
 * Both send `Access-Control-Allow-Origin: *`, so the browser can call them directly.
 */

var AVAILABILITY_API = 'https://archive.org/wayback/available?url=';
var CDX_API = 'https://web.archive.org/cdx/search/cdx';
var ARCHIVE_VIEW = 'https://web.archive.org/web/';
var FETCH_TIMEOUT_MS = 20000;
var CDX_LIMIT = 5000;

/* ------------------------------------------------------------------ */
/* Pure helpers                                                        */
/* ------------------------------------------------------------------ */

/** Normalize a user-typed address into a canonical URL. Idempotent. */
function normalizeUrl(input) {
  var s = String(input == null ? '' : input).trim();
  if (!s) return '';
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) s = 'https://' + s;
  var u;
  try {
    u = new URL(s);
  } catch (e) {
    return '';
  }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return '';
  u.hostname = u.hostname.toLowerCase();
  var out = u.toString();
  if (u.pathname === '/' && !u.search && !u.hash) out = out.slice(0, -1);
  return out;
}

/** Parse a Wayback timestamp "YYYYMMDDHHMMSS" into a UTC Date, or null. */
function parseWaybackTimestamp(ts) {
  if (typeof ts !== 'string' || !/^\d{14}$/.test(ts)) return null;
  var y = +ts.slice(0, 4), mo = +ts.slice(4, 6), d = +ts.slice(6, 8);
  var h = +ts.slice(8, 10), mi = +ts.slice(10, 12), sec = +ts.slice(12, 14);
  if (mo < 1 || mo > 12 || d < 1 || d > 31 || h > 23 || mi > 59 || sec > 59) return null;
  var date = new Date(Date.UTC(y, mo - 1, d, h, mi, sec));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== mo - 1 || date.getUTCDate() !== d) return null;
  return date;
}

/** "20190613084634" -> "Jun 13, 2019" (UTC). */
function formatWaybackDate(ts) {
  var d = parseWaybackTimestamp(ts);
  if (!d) return 'unknown date';
  return d.toLocaleDateString('en-US', { timeZone: 'UTC', year: 'numeric', month: 'short', day: 'numeric' });
}

/** Build a viewable archived-page URL. */
function waybackUrl(timestamp, original) {
  return ARCHIVE_VIEW + timestamp + '/' + original;
}

/**
 * Parse a CDX JSON response (header row + data rows) into snapshot records.
 * Rows missing a valid timestamp are dropped.
 */
function parseCdxJson(json) {
  if (!Array.isArray(json) || json.length < 2) return [];
  var header = json[0];
  var ti = header.indexOf('timestamp'), oi = header.indexOf('original');
  var si = header.indexOf('statuscode'), mi = header.indexOf('mimetype');
  if (ti === -1 || oi === -1) return [];
  var out = [];
  for (var i = 1; i < json.length; i++) {
    var row = json[i];
    if (!Array.isArray(row)) continue;
    var ts = row[ti];
    if (!parseWaybackTimestamp(ts)) continue;
    out.push({
      timestamp: ts,
      original: String(row[oi] || ''),
      statuscode: si === -1 ? '' : String(row[si] || ''),
      mimetype: mi === -1 ? '' : String(row[mi] || '')
    });
  }
  out.sort(function (a, b) { return a.timestamp < b.timestamp ? -1 : 1; });
  return out;
}

/** Bucket snapshots by capture year: [{year, count}] ascending. */
function bucketByYear(rows) {
  var map = {};
  rows.forEach(function (r) {
    var y = r.timestamp.slice(0, 4);
    map[y] = (map[y] || 0) + 1;
  });
  return Object.keys(map).sort().map(function (y) { return { year: +y, count: map[y] }; });
}

/** Summarize a snapshot list: first/last/count/lifespan. Null when empty. */
function summarizeSnapshots(rows) {
  if (!rows || rows.length === 0) return null;
  var first = rows[0].timestamp, last = rows[rows.length - 1].timestamp;
  var d0 = parseWaybackTimestamp(first), d1 = parseWaybackTimestamp(last);
  var lifespanDays = (d1 - d0) / 86400000;
  var years = {};
  rows.forEach(function (r) { years[r.timestamp.slice(0, 4)] = true; });
  return {
    first: first, last: last, count: rows.length,
    lifespanDays: Math.max(0, Math.round(lifespanDays)),
    yearsActive: Object.keys(years).length,
    truncated: rows.length >= CDX_LIMIT
  };
}

/** One-line verdict about a page's afterlife. */
function verdictFor(summary, closest) {
  if (!summary) return 'No spirit answers. The archive holds nothing for this address.';
  var lastYear = +summary.last.slice(0, 4);
  var nowYear = new Date().getUTCFullYear();
  var silentFor = nowYear - lastYear;
  if (silentFor <= 1) return 'This one still breathes — its latest capture is fresh, but the archive keeps its whole life on file.';
  if (silentFor <= 4) return 'Gone quiet ' + silentFor + ' years ago. The archive remembers everything it was.';
  return 'Long dead — silent for ' + silentFor + ' years. What you are about to see is a ghost, kept alive only by the archive.';
}

/* ------------------------------------------------------------------ */
/* Wayback API                                                         */
/* ------------------------------------------------------------------ */

function fetchJson(url, timeoutMs, retries) {
  var controller = new AbortController();
  var timer = setTimeout(function () { controller.abort(); }, timeoutMs || FETCH_TIMEOUT_MS);
  return fetch(url, { signal: controller.signal })
    .then(function (res) {
      if (!res.ok) throw new Error('Wayback Machine answered HTTP ' + res.status);
      return res.json();
    })
    .catch(function (err) {
      // archive.org drops connections sometimes — one automatic retry.
      if ((retries === undefined || retries > 0) && err && err.name !== 'AbortError') {
        return new Promise(function (r) { setTimeout(r, 800); })
          .then(function () { return fetchJson(url, timeoutMs, 0); });
      }
      throw err;
    })
    .finally(function () { clearTimeout(timer); });
}

/** Nearest snapshot to right now for a URL, or null. */
function checkAvailability(url) {
  return fetchJson(AVAILABILITY_API + encodeURIComponent(url)).then(function (data) {
    var snap = data && data.archived_snapshots && data.archived_snapshots.closest;
    if (!snap || !snap.available || !snap.timestamp) return null;
    return { timestamp: snap.timestamp, url: snap.url, status: snap.status || '' };
  });
}

/** Unique-content snapshots (200 only), newest-first input, oldest-first output. */
function fetchSnapshots(url, limit) {
  var params = new URLSearchParams({
    url: url, output: 'json',
    fl: 'timestamp,original,statuscode,mimetype',
    filter: 'statuscode:200', collapse: 'digest',
    limit: String(limit || CDX_LIMIT)
  });
  return fetchJson(CDX_API + '?' + params.toString()).then(parseCdxJson);
}

/* ------------------------------------------------------------------ */
/* Browser wiring (skipped under Node, where `document` is undefined) */
/* ------------------------------------------------------------------ */

if (typeof document !== 'undefined') {
  var form = document.getElementById('summon-form');
  var input = document.getElementById('url-input');
  var btn = document.getElementById('summon-btn');
  var statusEl = document.getElementById('status');
  var resultEl = document.getElementById('result');
  var gridEl = document.getElementById('graveyard-grid');

  function setStatus(msg, isError) {
    statusEl.textContent = msg || '';
    statusEl.classList.toggle('error', !!isError);
  }

  function renderTimeline(buckets) {
    var tl = document.getElementById('timeline');
    tl.innerHTML = '';
    if (!buckets.length) return;
    var max = Math.max.apply(null, buckets.map(function (b) { return b.count; }));
    buckets.forEach(function (b) {
      var bar = document.createElement('div');
      bar.className = 'bar';
      bar.title = b.year + ': ' + b.count + ' capture' + (b.count === 1 ? '' : 's');
      var fill = document.createElement('i');
      fill.style.height = Math.max(3, Math.round((b.count / max) * 110)) + 'px';
      var count = document.createElement('b');
      count.textContent = b.count;
      var year = document.createElement('span');
      year.textContent = b.year;
      bar.appendChild(fill); bar.appendChild(count); bar.appendChild(year);
      tl.appendChild(bar);
    });
  }

  function renderResult(url, closest, rows) {
    var summary = summarizeSnapshots(rows);
    document.getElementById('spirit-url').textContent = url;
    document.getElementById('fact-first').textContent = summary ? formatWaybackDate(summary.first) : '—';
    document.getElementById('fact-last').textContent = summary ? formatWaybackDate(summary.last) : '—';
    document.getElementById('fact-count').textContent = summary
      ? summary.count.toLocaleString('en-US') + (summary.truncated ? '+' : '')
      : '0';
    document.getElementById('fact-years').textContent = summary ? String(summary.yearsActive) : '—';
    document.getElementById('spirit-verdict').textContent = verdictFor(summary, closest);
    var visit = document.getElementById('visit-archive');
    if (closest) {
      visit.href = closest.url;
      visit.textContent = 'Enter the archive — nearest snapshot';
    } else if (summary) {
      visit.href = waybackUrl(summary.last, url);
      visit.textContent = 'Enter the archive — last capture';
    } else {
      visit.href = 'https://web.archive.org/web/*/' + url;
      visit.textContent = 'Search the archive anyway';
    }
    var live = document.getElementById('visit-live');
    live.href = url;
    document.getElementById('timeline-note').textContent = summary
      ? 'Unique captures per year (identical copies collapsed). ' +
        (summary.truncated ? 'Showing the first ' + CDX_LIMIT.toLocaleString('en-US') + ' — the true count is higher.' : '')
      : 'Nothing to chart — the archive has no captures for this address.';
    renderTimeline(summary ? bucketByYear(rows) : []);
    resultEl.hidden = false;
    resultEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function summon(raw) {
    var url = normalizeUrl(raw);
    if (!url) { setStatus('That address does not look like a URL. Try something like geocities.com.', true); return Promise.resolve(); }
    input.value = url;
    btn.disabled = true;
    btn.textContent = 'Summoning…';
    resultEl.hidden = true;
    setStatus('Lighting the candles — asking the archive about ' + url + '…');
    return Promise.allSettled([checkAvailability(url), fetchSnapshots(url)])
      .then(function (results) {
        var closest = results[0].status === 'fulfilled' ? results[0].value : null;
        var rows = results[1].status === 'fulfilled' ? results[1].value : [];
        if (results[1].status === 'rejected') setStatus('The archive answered for the nearest snapshot, but the full timeline failed to load. Showing what we have.', true);
        else setStatus('');
        renderResult(url, closest, rows);
      })
      .catch(function (err) {
        setStatus('The séance failed: ' + err.message + '. The archive may be busy — try again in a moment.', true);
      })
      .finally(function () {
        btn.disabled = false;
        btn.textContent = 'Summon';
      });
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); summon(input.value); });
  document.querySelectorAll('.ghost-link').forEach(function (el) {
    el.addEventListener('click', function () { summon(el.getAttribute('data-url')); });
  });

  fetch('data/graveyard.json')
    .then(function (r) { return r.json(); })
    .then(function (graves) {
      graves.forEach(function (g) {
        var card = document.createElement('article');
        card.className = 'grave';
        var h = document.createElement('h3'); h.textContent = g.name;
        var died = document.createElement('p'); died.className = 'died'; died.textContent = '✝ ' + g.died;
        var ep = document.createElement('p'); ep.className = 'epitaph'; ep.textContent = '“' + g.epitaph + '”';
        var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Summon its ghost';
        b.addEventListener('click', function () { summon(g.url); });
        card.appendChild(h); card.appendChild(died); card.appendChild(ep); card.appendChild(b);
        gridEl.appendChild(card);
      });
    })
    .catch(function () {
      gridEl.innerHTML = '<p>The graveyard gates are stuck — reload the page to try again.</p>';
    });
}

/* Node test export */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    normalizeUrl: normalizeUrl,
    parseWaybackTimestamp: parseWaybackTimestamp,
    formatWaybackDate: formatWaybackDate,
    waybackUrl: waybackUrl,
    parseCdxJson: parseCdxJson,
    bucketByYear: bucketByYear,
    summarizeSnapshots: summarizeSnapshots,
    verdictFor: verdictFor,
    CDX_LIMIT: CDX_LIMIT
  };
}
