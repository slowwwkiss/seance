# seance-core — requirements

Feature: summon a dead URL and show its afterlife from the Wayback Machine.

## User stories
- As a researcher with a dead citation, I want the nearest surviving snapshot so I can read what the page said.
- As a writer, I want the first/last capture dates and a per-year timeline so I can describe a page's whole life, not one moment.

## Acceptance criteria (EARS)

- REQ-CORE-1: WHEN a user submits a URL, THE SYSTEM SHALL normalize it (add scheme if missing, lowercase the host) and query the Wayback availability API.
- REQ-CORE-2: WHEN the availability API returns an available snapshot, THE SYSTEM SHALL display a link to that snapshot on web.archive.org.
- REQ-CORE-3: WHEN the CDX API returns captures, THE SYSTEM SHALL display the first capture date, the last capture date, the unique-capture count, and the number of years with captures.
- REQ-CORE-4: WHEN captures exist, THE SYSTEM SHALL render a per-year timeline chart of unique captures.
- REQ-CORE-5: WHEN the archive holds no captures for a URL, THE SYSTEM SHALL state that plainly and offer an archive search link instead of a blank result.
- REQ-CORE-6: WHEN an API call fails or times out, THE SYSTEM SHALL show a readable error message and keep the rest of the page usable.
- REQ-CORE-7: WHEN the page loads, THE SYSTEM SHALL work with zero configuration — no account, no API key, no build step.
- REQ-CORE-8: WHEN a user submits an invalid URL, THE SYSTEM SHALL reject it with a plain-language message and SHALL NOT call the APIs.
- REQ-CORE-9: WHEN snapshot counts reach the CDX cap, THE SYSTEM SHALL disclose that the true count is higher instead of presenting the capped number as exact.
- REQ-CORE-10: WHEN results render, THE SYSTEM SHALL announce them to assistive technology (aria-live) and keep every control keyboard-reachable.
