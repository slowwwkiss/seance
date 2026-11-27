# Séance — Raise the Dead Web

> Every link dies. Séance brings it back.

**Kiroween 2026 · Resurrection category.** Paste a dead URL and summon its
spirit from the Wayback Machine: the nearest surviving snapshot, its first and
last capture, how many unique versions exist, and a year-by-year timeline of
its afterlife. The Graveyard holds twelve beloved dead services — GeoCities,
Vine, Google Reader, AIM — each summonable with one click.

## Why this matters

Link rot is measured, not anecdotal (Pew Research Center, "When Online Content
Disappears", May 17, 2024): 38% of webpages from 2013 were gone a decade
later, 25% of all pages from 2013–2023 are inaccessible, and 54% of Wikipedia
articles contain at least one dead reference link. The archive is the only
afterlife the web has. Séance is the door.

## Run it

No build step, no keys, no accounts, no tracking.

```bash
# any static server works:
python3 -m http.server 8000
# then open http://localhost:8000
```

## Tests

```bash
node --test tests/*.test.mjs            # 11 unit + property tests (deterministic, seeded)
node tests/mcp-smoke.mjs      # live MCP round-trip against archive.org
node scripts/validate-data.mjs
node scripts/check-spec-traceability.mjs
```

## How Kiro was used

This project was built spec-first, the way Kiro is designed to be used:

- **Specs** (`.kiro/specs/`): two features — `seance-core` and `graveyard` — each
  with `requirements.md` (EARS acceptance criteria), `design.md` (architecture,
  interfaces, error handling), and `tasks.md` (each task cites the requirement
  it implements). A script (`scripts/check-spec-traceability.mjs`) enforces the
  traceability both ways, and a hook runs it on every spec save.
- **Steering** (`.kiro/steering/`): `product.md`, `tech.md`, `structure.md`,
  plus a `fileMatch` steering file for the Wayback API that loads only when
  touching `app.js` or the MCP server.
- **Agent hooks** (`.kiro/hooks/`): run the test suite on JS saves, validate
  graveyard data on JSON saves, and check spec traceability on spec saves — so
  the agent catches its own regressions before declaring a task done.
- **MCP** (`.kiro/settings/mcp.json` + `mcp-server/wayback-mcp.js`): a
  dependency-free MCP server speaking MCP 2024-11-05 over stdio, exposing
  `wayback_check`, `wayback_snapshots`, and `wayback_timeline`. It gives the
  agent live access to the Wayback Machine so archive claims are verified
  against the real index instead of guessed.
- **Custom agent** (`.kiro/agents/wayback-archaeologist.md`): an archivist agent
  that refuses to state snapshot dates or counts without calling the MCP tools.
- **Skill** (`.kiro/skills/wayback-research/SKILL.md`): the repeatable workflow
  for researching any dead URL.

## Deploy

Push to GitHub and enable GitHub Pages (root folder). The app is a static site;
the live URL goes in the Devpost submission form.

## License

MIT — see [LICENSE](LICENSE).
