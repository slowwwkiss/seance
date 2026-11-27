---
inclusion: fileMatch
fileMatchPattern: "{app.js,mcp-server/**/*.js}"
---

# Wayback Machine API notes

Load this file when working on any code that calls archive.org.

## Endpoints
- **Availability** (nearest snapshot): `GET https://archive.org/wayback/available?url=<url>`
  Response: `{url, archived_snapshots: {closest: {status, available, url, timestamp}}}`.
  `closest.url` is a full viewable link like
  `http://web.archive.org/web/20190613084634/http://www.geocities.com:80/`.
- **CDX search** (capture index): `GET https://web.archive.org/cdx/search/cdx?url=<url>&output=json&fl=timestamp,original,statuscode,mimetype&filter=statuscode:200&collapse=digest&limit=5000`
  Response: JSON array; first row is the header. `collapse=digest` keeps one row
  per unique page content, so counts mean *unique versions*, not raw crawls.
  Rows are oldest-first after our sort; timestamps are `YYYYMMDDHHMMSS` (UTC).

## Rules of the road
- Both endpoints send `Access-Control-Allow-Origin: *` — browser fetch works.
- Always `encodeURIComponent` the user URL. Always set a 20s timeout.
- Never present a CDX row as "the page is dead/alive" — CDX only proves the
  archive captured it. Liveness is out of scope (see product.md non-goals).
- `limit=5000` with `collapse=digest` is the cap; when rows hit the cap, say the
  true count is higher instead of printing 5,000 as fact.
- Cite the archive link as `https://web.archive.org/web/<timestamp>/<original>`.
