# seance-core — tasks

Status: implemented 27 Nov 2026. Verified by `node --test tests/*.test.mjs` (11 passing) and live MCP smoke test against archive.org.

- [x] 1. Implement `normalizeUrl` with scheme/host rules and idempotency (REQ-CORE-1, REQ-CORE-8)
- [x] 2. Implement `parseWaybackTimestamp` / `formatWaybackDate` with strict 14-digit validation (REQ-CORE-3)
- [x] 3. Implement `checkAvailability` against the availability API with 20s timeout (REQ-CORE-1, REQ-CORE-2, REQ-CORE-6)
- [x] 4. Implement `fetchSnapshots` + `parseCdxJson` (statuscode:200 filter, digest collapse, oldest-first sort) (REQ-CORE-3, REQ-CORE-9)
- [x] 5. Implement `summarizeSnapshots` (first/last/count/lifespan/yearsActive/truncated) (REQ-CORE-3, REQ-CORE-9)
- [x] 6. Implement `bucketByYear` and render the per-year timeline chart (REQ-CORE-4)
- [x] 7. Implement the empty-archive state with an archive search link (REQ-CORE-5)
- [x] 8. Implement error handling: invalid input rejected pre-flight, API failures as readable status, partial failure via Promise.allSettled (REQ-CORE-6, REQ-CORE-8)
- [x] 9. Build the summon form + spirit card UI with zero-config static hosting (REQ-CORE-7)
- [x] 10. Add aria-live status, timeline aria-label, and keyboard-native controls (REQ-CORE-10)
- [x] 11. Write unit + property tests for all pure helpers (REQ-CORE-1, REQ-CORE-3, REQ-CORE-4, REQ-CORE-8, REQ-CORE-9)
- [x] 12. Verify live against archive.org (geocities.com nearest snapshot 20190613084634; example.com timeline) (REQ-CORE-2, REQ-CORE-3)
