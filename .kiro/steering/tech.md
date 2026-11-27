# Séance — tech

## Stack
- Static site: `index.html` + `styles.css` + `app.js`. No bundler, no framework,
  no external fonts or scripts. It must run from any static host (GitHub Pages)
  and degrade gracefully when an API is unreachable.
- Vanilla JavaScript, ES2019-compatible, `'use strict'`. System font stacks only.
- Node.js 20+ for tests and the MCP server. Zero npm dependencies anywhere:
  `node --test` for unit/property tests, `node:https` for the MCP server.

## Conventions
- Pure logic lives in testable functions in `app.js`; DOM wiring is guarded by
  `typeof document !== 'undefined'` so the same file loads under Node tests.
- Node tests use `node:test` + `node:assert/strict`. Property tests use a seeded
  PRNG (mulberry32) so they are deterministic.
- Every public function that touches the network goes through `fetchJson` with a
  20s abort timeout; failures surface as readable errors, never silent blanks.
- The MCP server (`mcp-server/wayback-mcp.js`) speaks MCP 2024-11-05 over stdio
  with newline-delimited JSON-RPC 2.0 and no dependencies.

## External services (public, no keys)
- Wayback Availability API: `https://archive.org/wayback/available?url=<url>`
- Wayback CDX API: `https://web.archive.org/cdx/search/cdx?url=<url>&output=json&fl=timestamp,original,statuscode,mimetype&filter=statuscode:200&collapse=digest&limit=5000`
- Both send `Access-Control-Allow-Origin: *`. Be polite: one request per user
  action, collapsed digests, capped at 5,000 rows.

## Quality gates
- `node --test tests/*.test.mjs` — 11 unit + property tests, must all pass.
- `node tests/mcp-smoke.mjs` — live MCP round-trip against archive.org.
- `node scripts/validate-data.mjs` — graveyard data schema.
- `node scripts/check-spec-traceability.mjs` — every spec task cites a requirement.
- Hooks in `.kiro/hooks/` run the fast gates on every file save.
