# graveyard — tasks

Status: implemented 27 Nov 2026. Verified by `node scripts/validate-data.mjs` (12 entries OK) and live page check.

- [x] 1. Curate 12 dead services with verified death years and epitaphs in `data/graveyard.json` (REQ-GRAVE-1)
- [x] 2. Render one card per entry (name, year of death, epitaph) on page load (REQ-GRAVE-1)
- [x] 3. Wire "Summon its ghost" buttons into the shared `summon(url)` flow (REQ-GRAVE-2)
- [x] 4. Show a plain-language error if the graveyard data fails to load (REQ-GRAVE-3)
- [x] 5. Implement `scripts/validate-data.mjs` and wire it to the validate-data hook (REQ-GRAVE-4)
