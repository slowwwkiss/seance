/* Validate data/graveyard.json: shape, fields, sane years, normalizable URLs.
 * Run: node scripts/validate-data.mjs — wired to the validate-data hook. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const { normalizeUrl } = require('../app.js');

const file = path.join(__dirname, '..', 'data', 'graveyard.json');
let data;
try {
  data = JSON.parse(fs.readFileSync(file, 'utf8'));
} catch (e) {
  console.error('graveyard.json is not valid JSON: ' + e.message);
  process.exit(1);
}

const errors = [];
if (!Array.isArray(data)) {
  console.error('graveyard.json must be a JSON array');
  process.exit(1);
}
if (data.length < 10) errors.push('graveyard has only ' + data.length + ' entries, expected at least 10');

const seen = new Set();
data.forEach((g, i) => {
  const where = 'entry ' + i;
  for (const f of ['name', 'url', 'died', 'epitaph', 'category']) {
    if (g[f] === undefined || g[f] === '') errors.push(where + ': missing field "' + f + '"');
  }
  if (typeof g.died !== 'number' || g.died < 1990 || g.died > 2026) errors.push(where + ': "died" must be a year 1990-2026, got ' + g.died);
  if (typeof g.url === 'string') {
    if (!normalizeUrl(g.url)) errors.push(where + ': url does not normalize: ' + g.url);
    if (seen.has(g.url)) errors.push(where + ': duplicate url ' + g.url);
    seen.add(g.url);
  }
  if (typeof g.epitaph === 'string' && g.epitaph.length > 160) errors.push(where + ': epitaph longer than 160 chars');
});

if (errors.length) {
  console.error('graveyard.json validation failed:');
  errors.forEach((e) => console.error('  - ' + e));
  process.exit(1);
}
console.log('graveyard.json OK: ' + data.length + ' entries.');
