# Séance — product

## What it is
Séance raises the dead web. A user pastes a URL that no longer works, and the
app summons everything the Wayback Machine kept of it: the nearest surviving
snapshot, the first and last time it was captured, how many unique versions
exist, and a year-by-year timeline of its afterlife. A "Graveyard" gallery
holds twelve beloved dead services that can be summoned with one click.

## Who it is for
- Researchers, journalists, and writers chasing a dead citation.
- Developers debugging a link that rotted in docs, comments, or old posts.
- Anyone nostalgic for the early web who wants to walk through it again.

## The problem, with numbers
Link rot is measured, not anecdotal (Pew Research Center, "When Online Content
Disappears", May 17, 2024):
- 38% of webpages that existed in 2013 were gone a decade later.
- 25% of all pages that existed between 2013 and 2023 are no longer accessible.
- 54% of Wikipedia articles contain at least one dead reference link.
- 23% of news webpages contain at least one broken link.
The archive is the only afterlife the web has. Séance is the door.

## Goals
1. A dead URL must produce a real answer in seconds: nearest snapshot, first/last capture, count, timeline.
2. Zero setup for the user: no account, no API key, no install, no tracking.
3. Honest about absence: when the archive holds nothing, say so plainly.
4. A complete, polished product — not a demo of an idea.

## Non-goals
- We do not proxy or re-host archived pages; links go to web.archive.org.
- We do not check whether the live origin still answers (browsers cannot reliably do that cross-origin); we report what the archive knows.
- No AI summary of page contents: the archive is the source of truth, and we do not invent what a page said.
- No backend, no database, no user data of any kind.
