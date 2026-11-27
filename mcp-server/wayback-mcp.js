'use strict';
/*
 * wayback-mcp — a dependency-free MCP server (stdio, newline-delimited JSON-RPC 2.0).
 * It gives Kiro the one capability it lacks for this project: live access to the
 * Wayback Machine, so the agent can verify archive claims instead of guessing.
 *
 * Protocol: MCP 2024-11-05. Methods: initialize, ping, notifications/initialized,
 * tools/list, tools/call. Run: `node mcp-server/wayback-mcp.js`
 * Registered in .kiro/settings/mcp.json as the "wayback" server.
 */
const https = require('node:https');

const PROTOCOL_VERSION = '2024-11-05';
const SERVER_INFO = { name: 'wayback-mcp', version: '1.0.0' };
const TIMEOUT_MS = 20000;

function getJson(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: { 'User-Agent': 'seance-wayback-mcp/1.0 (+https://github.com/slowwwkiss/seance)' } }, (res) => {
      let body = '';
      res.on('data', (c) => { body += c; if (body.length > 8 * 1024 * 1024) req.destroy(new Error('response too large')); });
      res.on('end', () => {
        if (res.statusCode < 200 || res.statusCode >= 300) {
          const e = new Error('HTTP ' + res.statusCode + ' from ' + url);
          e.statusCode = res.statusCode;
          return reject(e);
        }
        try { resolve(JSON.parse(body)); } catch (e) { reject(new Error('bad JSON from ' + url + ': ' + e.message)); }
      });
    });
    req.on('error', reject);
    req.setTimeout(TIMEOUT_MS, () => req.destroy(new Error('timeout after ' + TIMEOUT_MS + 'ms')));
  });
}

/* archive.org drops connections sometimes — retry transient failures. */
function isRetryable(e) {
  if (e && (e.statusCode === 429 || (e.statusCode >= 500 && e.statusCode < 600))) return true;
  const msg = String((e && e.message) || '');
  return /socket hang up|ECONNRESET|ETIMEDOUT|timeout|EAI_AGAIN/.test(msg);
}

function getJsonWithRetry(url, attempts) {
  attempts = attempts || 3;
  return getJson(url).catch((e) => {
    if (attempts > 1 && isRetryable(e)) {
      return new Promise((r) => setTimeout(r, 800 * (4 - attempts))).then(() => getJsonWithRetry(url, attempts - 1));
    }
    throw e;
  });
}

function checkAvailability(url) {
  return getJsonWithRetry('https://archive.org/wayback/available?url=' + encodeURIComponent(url)).then((data) => {
    const snap = data && data.archived_snapshots && data.archived_snapshots.closest;
    if (!snap || !snap.available) return { url, archived: false, closest: null };
    return { url, archived: true, closest: { timestamp: snap.timestamp, url: snap.url, status: snap.status || '' } };
  });
}

function fetchSnapshots(url, limit) {
  const params = new URLSearchParams({
    url, output: 'json',
    fl: 'timestamp,original,statuscode,mimetype',
    filter: 'statuscode:200', collapse: 'digest',
    limit: String(limit || 500)
  });
  return getJsonWithRetry('https://web.archive.org/cdx/search/cdx?' + params.toString()).then((json) => {
    if (!Array.isArray(json) || json.length < 2) return [];
    const header = json[0];
    const ti = header.indexOf('timestamp'), oi = header.indexOf('original');
    return json.slice(1)
      .filter((r) => Array.isArray(r) && /^\d{14}$/.test(r[ti]))
      .map((r) => ({ timestamp: r[ti], original: r[oi] || '' }));
  });
}

const TOOLS = [
  {
    name: 'wayback_check',
    description: 'Check whether the Wayback Machine holds a snapshot of a URL, and return the nearest one.',
    inputSchema: {
      type: 'object',
      properties: { url: { type: 'string', description: 'URL to check, e.g. geocities.com' } },
      required: ['url']
    }
  },
  {
    name: 'wayback_snapshots',
    description: 'List unique-content snapshots (HTTP 200) of a URL from the Wayback CDX index, oldest first.',
    inputSchema: {
      type: 'object',
      properties: {
        url: { type: 'string', description: 'URL to list snapshots for' },
        limit: { type: 'number', description: 'Max snapshots to return (default 500, max 5000)' }
      },
      required: ['url']
    }
  },
  {
    name: 'wayback_timeline',
    description: 'Summarize a URL\'s archive afterlife: first/last capture, total unique snapshots, captures per year.',
    inputSchema: {
      type: 'object',
      properties: { url: { type: 'string', description: 'URL to summarize' } },
      required: ['url']
    }
  }
];

function textResult(obj) {
  return { content: [{ type: 'text', text: JSON.stringify(obj, null, 2) }] };
}

async function callTool(name, args) {
  args = args || {};
  if (typeof args.url !== 'string' || !args.url.trim()) throw new Error('tool "' + name + '" requires a "url" string argument');
  if (name === 'wayback_check') return textResult(await checkAvailability(args.url.trim()));
  if (name === 'wayback_snapshots') {
    const limit = Math.min(5000, Math.max(1, Math.floor(args.limit || 500)));
    const rows = await fetchSnapshots(args.url.trim(), limit);
    return textResult({ url: args.url.trim(), count: rows.length, snapshots: rows });
  }
  if (name === 'wayback_timeline') {
    const rows = await fetchSnapshots(args.url.trim(), 5000);
    if (!rows.length) return textResult({ url: args.url.trim(), count: 0, first: null, last: null, perYear: [] });
    const perYear = {};
    rows.forEach((r) => { const y = r.timestamp.slice(0, 4); perYear[y] = (perYear[y] || 0) + 1; });
    return textResult({
      url: args.url.trim(), count: rows.length,
      first: rows[0].timestamp, last: rows[rows.length - 1].timestamp,
      perYear: Object.keys(perYear).sort().map((y) => ({ year: +y, count: perYear[y] }))
    });
  }
  throw new Error('unknown tool: ' + name);
}

function send(obj) {
  process.stdout.write(JSON.stringify(obj) + '\n');
}

let buffer = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  buffer += chunk;
  let idx;
  while ((idx = buffer.indexOf('\n')) !== -1) {
    const line = buffer.slice(0, idx).trim();
    buffer = buffer.slice(idx + 1);
    if (line) handleMessage(line).catch(() => {});
  }
});

async function handleMessage(line) {
  let msg;
  try { msg = JSON.parse(line); } catch (e) { return; }
  if (!msg || typeof msg !== 'object' || msg.jsonrpc !== '2.0') return;
  // Notifications have no id and get no reply.
  if (msg.id === undefined || msg.id === null) return;
  const id = msg.id;
  try {
    if (msg.method === 'initialize') {
      send({ jsonrpc: '2.0', id, result: { protocolVersion: PROTOCOL_VERSION, capabilities: { tools: {} }, serverInfo: SERVER_INFO } });
    } else if (msg.method === 'ping') {
      send({ jsonrpc: '2.0', id, result: {} });
    } else if (msg.method === 'tools/list') {
      send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
    } else if (msg.method === 'tools/call') {
      const result = await callTool(msg.params && msg.params.name, msg.params && msg.params.arguments);
      send({ jsonrpc: '2.0', id, result });
    } else {
      send({ jsonrpc: '2.0', id, error: { code: -32601, message: 'method not found: ' + msg.method } });
    }
  } catch (e) {
    send({ jsonrpc: '2.0', id, error: { code: -32603, message: e.message } });
  }
}
