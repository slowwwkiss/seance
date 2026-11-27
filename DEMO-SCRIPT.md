# Séance — demo video script (< 3:00)

Target: 2:30–2:50. One continuous screen recording with voiceover, no facecam.
Record at 1080p. Open the deployed app (or localhost) full-screen, dark room optional.

## 0:00–0:15 — The hook
- Show a dead link in the wild: a Wikipedia references section with a dead link, or an old blog post returning 404.
- VO: "Thirty-eight percent of the web from 2013 is already gone. Every link you love is dying. This is a séance for the dead web."

## 0:15–1:00 — The summon (live)
- Type `geocities.com`, click Summon.
- Spirit card appears: first seen, last seen, unique captures, years in the archive.
- Scroll the year-by-year timeline; hover a tall bar.
- Click "Enter the archive" — the 2019 GeoCities snapshot loads in a new tab.
- VO: "Séance asks the Wayback Machine what it kept. Not one snapshot — the whole afterlife."

## 1:00–1:40 — The Graveyard
- Scroll to the Graveyard. Click "Summon its ghost" on Vine, then on Google Reader.
- VO: "Twelve beloved services, laid to rest. One click resurrects each of them — same pipeline, same honesty about what the archive does and doesn't hold."

## 1:40–2:20 — How Kiro built it
- Show the repo in the editor: `.kiro/specs/seance-core/` (requirements in EARS, design, tasks), then `.kiro/hooks/` firing tests on save (show a save → test output), then `mcp-server/wayback-mcp.js` and the `wayback_timeline` tool answering a real query.
- VO: "It was built spec-first: requirements in EARS notation, design, then tasks — each one traced to a requirement. Hooks run the tests on every save. And a custom MCP server gives Kiro live access to the archive, so no date in this app was ever guessed."

## 2:20–2:45 — Close
- Back on the app; summon one more ghost (AIM or Orkut) for the final shot.
- VO: "The web forgets. The archive remembers. Séance is the door between them."
- End card: app URL + GitHub repo URL, 3 seconds, silent.

## Checklist before recording
- [ ] App deployed on a public URL (GitHub Pages) — judges open it from the video link.
- [ ] Test the summon flow once end-to-end on the deployed URL (archive.org can be slow; allow 20s).
- [ ] Close notifications, hide bookmarks bar, set browser zoom to 100%.
- [ ] No copyrighted music. Voiceover only.
