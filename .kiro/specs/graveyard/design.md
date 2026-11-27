# graveyard — design

## Architecture
Data-driven gallery. `data/graveyard.json` is a flat array of 12 entries; `app.js`
fetches it on page load and builds one `<article class="grave">` per entry.
Clicking a card's button calls the same `summon(url)` flow as the search form,
so the graveyard reuses the whole seance-core pipeline (availability + CDX +
timeline) with zero duplicated logic.

## Data model
```json
{ "name": "GeoCities", "url": "geocities.com", "died": 2009,
  "epitaph": "The neighborhoods are dark now…", "category": "community" }
```

## Validation
`scripts/validate-data.mjs` runs on every save of `data/**/*.json` via the
`validate-data` hook and in CI: required fields, `died` in 1990–2026, URL
normalizes via `normalizeUrl`, no duplicate URLs, epitaph ≤ 160 chars.

## Failure mode
If the JSON fetch fails, the grid area shows a plain-language reload message
(REQ-GRAVE-3). The rest of the page keeps working.
