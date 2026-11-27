/* Smoke test for the wayback MCP server: spawn it, initialize, list tools,
 * and call wayback_check against the live archive. Run: node tests/mcp-smoke.mjs */
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const serverPath = path.join(__dirname, '..', 'mcp-server', 'wayback-mcp.js');
const child = spawn(process.execPath, [serverPath], { stdio: ['pipe', 'pipe', 'inherit'] });

let buffer = '';
const pending = new Map();
let nextId = 1;

function send(method, params) {
  return new Promise((resolve, reject) => {
    const id = nextId++;
    pending.set(id, { resolve, reject });
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
    setTimeout(() => {
      if (pending.has(id)) { pending.delete(id); reject(new Error('timeout waiting for ' + method)); }
    }, 90000);
  });
}

child.stdout.setEncoding('utf8');
child.stdout.on('data', (chunk) => {
  buffer += chunk;
  let idx;
  while ((idx = buffer.indexOf('\n')) !== -1) {
    const line = buffer.slice(0, idx).trim();
    buffer = buffer.slice(idx + 1);
    if (!line) continue;
    let msg;
    try { msg = JSON.parse(line); } catch { continue; }
    const entry = pending.get(msg.id);
    if (!entry) continue;
    pending.delete(msg.id);
    if (msg.error) entry.reject(new Error(msg.error.message));
    else entry.resolve(msg.result);
  }
});

(async () => {
  const init = await send('initialize', { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'seance-smoke', version: '1.0.0' } });
  assert.equal(init.serverInfo.name, 'wayback-mcp');
  assert.equal(init.protocolVersion, '2024-11-05');
  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');

  const list = await send('tools/list', {});
  const names = list.tools.map((t) => t.name).sort();
  assert.deepEqual(names, ['wayback_check', 'wayback_snapshots', 'wayback_timeline']);

  const check = await send('tools/call', { name: 'wayback_check', arguments: { url: 'geocities.com' } });
  const payload = JSON.parse(check.content[0].text);
  assert.equal(payload.archived, true);
  assert.ok(payload.closest && /^\d{14}$/.test(payload.closest.timestamp), 'expected a timestamped closest snapshot');
  console.log('wayback_check geocities.com ->', payload.closest.timestamp, payload.closest.url);

  const timeline = await send('tools/call', { name: 'wayback_timeline', arguments: { url: 'example.com' } });
  const tl = JSON.parse(timeline.content[0].text);
  assert.ok(tl.count > 0, 'expected snapshots for example.com');
  assert.ok(tl.first <= tl.last);
  console.log('wayback_timeline example.com ->', tl.count, 'snapshots,', tl.first, 'to', tl.last);

  try {
    await send('tools/call', { name: 'wayback_check', arguments: {} });
    assert.fail('expected an error for a missing url argument');
  } catch (e) {
    assert.match(e.message, /requires a "url"/);
  }

  console.log('MCP smoke test: all checks passed.');
  child.kill();
  process.exit(0);
})().catch((e) => {
  console.error('MCP smoke test FAILED:', e.message);
  child.kill();
  process.exit(1);
});
