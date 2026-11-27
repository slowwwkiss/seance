# Séance — structure

```
.
├── index.html                  # app shell: summon form, spirit card, timeline, graveyard, stats
├── styles.css                  # haunted dark theme, system fonts only
├── app.js                      # pure helpers + Wayback API client + DOM wiring
├── data/
│   └── graveyard.json          # 12 dead services (name, url, died, epitaph, category)
├── mcp-server/
│   └── wayback-mcp.js          # dependency-free MCP server (stdio JSON-RPC)
├── scripts/
│   ├── validate-data.mjs       # graveyard schema validator
│   └── check-spec-traceability.mjs  # spec task <-> requirement cross-check
├── tests/
│   ├── wayback.test.mjs        # unit + property tests for app.js
│   └── mcp-smoke.mjs           # live MCP round-trip test
├── .kiro/
│   ├── steering/               # product.md, tech.md, structure.md, wayback-api.md
│   ├── specs/                  # seance-core, graveyard (requirements/design/tasks)
│   ├── hooks/                  # run tests + validate data + traceability on save
│   ├── agents/                 # wayback-archaeologist custom agent
│   ├── skills/                 # wayback-research skill
│   └── settings/mcp.json       # registers the wayback MCP server
├── .gitignore                  # never ignores .kiro (Devpost requires it committed)
├── LICENSE                     # MIT
├── README.md
├── DEMO-SCRIPT.md              # <3 min video plan
└── SUBMISSION.md               # Devpost submission checklist + writeup
```

## Naming
- Spec folders: kebab-case feature names under `.kiro/specs/`.
- Requirement IDs: `REQ-<SPEC>-<n>` (e.g. `REQ-CORE-1`), cited by tasks.
- Hook files: `<purpose>.json` under `.kiro/hooks/`, one trigger each.
- Tests: `<area>.test.mjs` for unit/property tests; `*-smoke.mjs` for live checks
  (smoke tests are never wired into save hooks — they hit the network).
