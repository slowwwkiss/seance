# seance-core — design

## Architecture
Static single-page app. No framework, no bundler, no backend. The browser calls
the public Wayback APIs directly (both allow CORS). All logic lives in `app.js`:
pure helpers (URL normalization, timestamp parsing, CDX parsing, bucketing,
summarizing) plus a thin DOM layer guarded by `typeof document !== 'undefined'`
so the same file is unit-testable under Node.

```
user input ──► normalizeUrl ──► availability API ──► nearest snapshot card
                          └──► CDX API ──► parseCdxJson ──► summarizeSnapshots
                                                            └──► bucketByYear ──► timeline
```

## Interfaces
- `normalizeUrl(input): string` — canonical URL or `''` for invalid input. Idempotent.
- `parseWaybackTimestamp(ts): Date | null` — strict 14-digit UTC timestamp.
- `formatWaybackDate(ts): string` — "Jun 13, 2019".
- `waybackUrl(timestamp, original): string` — `https://web.archive.org/web/<ts>/<original>`.
- `parseCdxJson(json): Snapshot[]` — drops rows with bad timestamps, sorts oldest-first.
- `bucketByYear(rows): {year, count}[]` — ascending years.
- `summarizeSnapshots(rows): Summary | null` — first, last, count, lifespanDays, yearsActive, truncated.
- `checkAvailability(url): Promise<Closest | null>` — availability API.
- `fetchSnapshots(url, limit): Promise<Snapshot[]>` — CDX API, `filter=statuscode:200`, `collapse=digest`, cap 5000.
- All network calls go through `fetchJson(url, timeoutMs)` with a 20s abort timeout.

## Data model
- `Snapshot = { timestamp, original, statuscode, mimetype }`
- `Summary = { first, last, count, lifespanDays, yearsActive, truncated }`

## Error handling
- Invalid URL: rejected before any network call (REQ-CORE-8).
- API HTTP error / timeout / bad JSON: caught, shown as a readable status line; the result section stays hidden, the form stays usable (REQ-CORE-6).
- Empty archive: explicit "no spirit answers" state with an archive search link (REQ-CORE-5).
- Partial failure (availability ok, CDX failed): show what we have and say the timeline failed (implemented in `summon` via `Promise.allSettled`).

## Accessibility
- Result status uses `role="status"` + `aria-live="polite"`; timeline has `role="img"` with an `aria-label`; all controls are native form elements (REQ-CORE-10).

## Testing
- `tests/wayback.test.mjs`: 11 unit + property tests (normalize idempotency over 200 random URLs, bucket-sum invariant over 300 random lists, timestamp edge cases).
- Live verification: `node tests/mcp-smoke.mjs` (MCP server against archive.org) and manual summon of geocities.com / vine.co.
