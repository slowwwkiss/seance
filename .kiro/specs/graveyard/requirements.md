# graveyard — requirements

Feature: a gallery of twelve beloved dead services, each summonable with one click.

## User stories
- As a nostalgic visitor, I want to browse famous dead sites and resurrect one instantly, without typing a URL.
- As a maintainer, I want the graveyard data validated automatically so a bad edit cannot ship a broken grid.

## Acceptance criteria (EARS)

- REQ-GRAVE-1: WHEN the page loads, THE SYSTEM SHALL render one card per entry in `data/graveyard.json` showing name, year of death, and epitaph.
- REQ-GRAVE-2: WHEN a user clicks "Summon its ghost" on a card, THE SYSTEM SHALL run the summon flow for that entry's URL.
- REQ-GRAVE-3: WHEN the graveyard data fails to load, THE SYSTEM SHALL show a plain-language error in place of the grid.
- REQ-GRAVE-4: WHEN a graveyard entry is added or edited, THE SYSTEM SHALL validate it (required fields, death year 1990–2026, normalizable URL, unique URL, epitaph under 160 chars) via `node scripts/validate-data.mjs`.
