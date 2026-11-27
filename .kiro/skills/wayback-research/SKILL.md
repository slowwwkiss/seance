---
name: wayback-research
description: Research a dead URL through the Wayback Machine — nearest snapshot, capture timeline, and first/last seen — using the wayback MCP tools. Use when investigating link rot or verifying what the archive kept of a site.
---

# Wayback Research

Use this skill whenever a claim about a dead URL needs checking.

## Workflow
1. Normalize the URL (add `https://` if no scheme, lowercase the host).
2. Call `wayback_check` — record whether a snapshot exists and its timestamp.
3. Call `wayback_timeline` — record first capture, last capture, unique count, and captures per year.
4. If the timeline is empty, report "no captures" and stop. Do not guess a death date.
5. If the count hits the 5,000 cap, report it as "5,000+ (capped)".

## What "dead" means here
- "Dead in the archive" = no captures at all.
- "Silent since <year>" = last capture was in that year. It does not prove the live site is down.
- Never infer page content from a CDX row. Content claims need the archived copy itself.

## Sources
- Availability API: `https://archive.org/wayback/available?url=<url>`
- CDX API: `https://web.archive.org/cdx/search/cdx?url=<url>&output=json&fl=timestamp,original,statuscode,mimetype&filter=statuscode:200&collapse=digest`
- Link-rot context: Pew Research Center, "When Online Content Disappears", May 17, 2024.
