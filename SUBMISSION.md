# Séance — Devpost submission pack

## Submission checklist (do in order)
- [ ] Push this repo to GitHub as a PUBLIC repo (e.g. `slowwwkiss/seance`) — GitHub only, NOT GitLab/BitBucket.
- [ ] Confirm the repo root contains `/.kiro` (NOT in `.gitignore`) and a LICENSE file visible in the About section.
- [ ] Enable GitHub Pages (Settings → Pages → Deploy from branch, root folder) and confirm the live URL loads + the summon flow works there.
- [ ] Record the demo video per DEMO-SCRIPT.md (< 3 min), upload as PUBLIC on YouTube, copy the link.
- [ ] Register on https://kiroween.devpost.com (Join Hackathon) and create the submission:
  - Category: **Resurrection**
  - App URL: the GitHub Pages URL
  - Repo URL: the public GitHub repo
  - Description: the "What it does" text below
  - Video: the YouTube link
  - Kiro writeup: the "How Kiro was used" text below
- [ ] Deadline: **Dec 4, 2026, 2:00 PM PT = Dec 5, 2026, 05:00 WIB**. No extensions.
- [ ] (Optional, free) Social Blitz: post on X starting with `#KiroweenHackathon26` (draft below) and paste its link in the form.
- [ ] (Optional, free) Bonus Blog: publish a public blog post about Kiro + this build mentioning Kiroween 2026, paste its URL in the form.
- [ ] (Optional, needs user ID check) 4,000 free Kiro credits: request by **Dec 1, 12:00 PM PT = Dec 2, 03:00 WIB** via the Devpost credit form. Requires a Kiro account + Devpost registration + selfie/government-ID check via Didit.

## What it does (Devpost description draft)
Séance raises the dead web. Paste a URL that no longer works and it summons everything the Wayback Machine kept of it: the nearest surviving snapshot, the first and last time it was captured, how many unique versions exist, and a year-by-year timeline of its afterlife. A Graveyard gallery holds twelve beloved dead services — GeoCities, Vine, Google Reader, AIM — each resurrectable with one click. Link rot is measured, not anecdotal: 38% of webpages from 2013 were gone a decade later (Pew Research Center, 2024). The archive is the only afterlife the web has; Séance is the door. No accounts, no keys, no tracking — a static site that calls the public Wayback APIs directly.

## How Kiro was used (Devpost writeup draft — honest wording)
Séance was built spec-first with Kiro's documented workflow. Two specs in `.kiro/specs/` (`seance-core`, `graveyard`) carry EARS requirements, architecture designs, and task lists where every task cites the requirement it implements; a traceability script enforces that mapping both ways. Steering files hold product, tech, and structure knowledge, plus a fileMatch-scoped Wayback API guide. Agent hooks run the test suite on every JS save, validate graveyard data on every JSON save, and check spec traceability on every spec save. A dependency-free MCP server (`mcp-server/wayback-mcp.js`, MCP 2024-11-05 over stdio) exposes `wayback_check`, `wayback_snapshots`, and `wayback_timeline`, giving the agent live access to the Wayback Machine so no snapshot date or count in the app was ever asserted without verification — a custom agent (`wayback-archaeologist`) and a skill (`wayback-research`) enforce that rule. The `.kiro/` directory is committed at the repo root for inspection.

## Social Blitz draft (X post — MUST start with the hashtag)
#KiroweenHackathon26 38% of the web from 2013 is already dead. I built Séance with Kiro to raise it back — paste any dead link and the Wayback Machine shows its whole afterlife, first capture to last. Specs, hooks, and a custom MCP server did the heavy lifting; the archive did the remembering. [app URL]

## Prizes this entry targets
- Overall: 1st $30,000 / 2nd $20,000 / 3rd $10,000
- Category: Best Resurrection $5,000
- Bonus: Best Demo $1,000; Social Blitz (3-month Kiro Pro+); Bonus Blog (2,000 Kiro credits, top 100)
- Winners announced ~Feb 3, 2027; prizes delivered within 60 days of completed winner forms.
