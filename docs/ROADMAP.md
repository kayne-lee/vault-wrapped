# Vault Wrapped: Roadmap

Built as a stack of small PRs, each squash-merged into `main`. Every PR leaves
the plugin in a state you can load in a real vault (`npm run dev:vault`, see the
README) and poke at.

Target dates follow the [PRD](PRD.md) §10 launch plan. ✅ = merged, 🚧 = PR open.

## Milestone 1: Something on screen (Dec 11–13)

| # | PR | What you can try after it lands |
|---|---|---|
| 1 ✅ | **Plugin scaffold** — manifest, esbuild, TypeScript, lint, MIT license, settings tab, dev script that installs into a vault | Plugin shows in Settings → Community plugins; command "Open my 2026 Wrapped" opens a placeholder |
| 2 ✅ | **Stats engine** — collect notes from the vault + metadata cache in batches, compute stats as pure functions, unit tests, folder exclusions, per-vault cache | Command "Show raw stats (debug)" shows the computed stats as JSON so you can sanity-check the numbers |
| 3 ✅ | **Story viewer + first 8 cards** — full-screen viewer, progress bars, tap/arrow navigation, count-up and reveal animations, chapter gradients. Cards: Big Number, Notes Born, Streak, Writing Hour, Top Note, Top Genres, Untitled Club, Personality | The actual Wrapped experience, end to end |
| 3b ✅ | **Motion pass** — chapter color wipes, card deals, staggered entrances, count-up punch + confetti, ambient shapes, per-card props (falling digits, streak tiles, crown, ghosts), drumroll + flip + shine reveal, outro confetti rain; playable story mode in the preview | Same cards, a lot more fun |

## Milestone 2: Shareable (Dec 14–16)

| # | PR | Notes |
|---|---|---|
| 4 🚧 | **Export** — Save image / Copy image per card with `html-to-image`, 1080×1920 and 1080×1350 formats, footer mark, saved into `Wrapped 2026/` | The growth loop |
| 5 🚧 | **Privacy** — "Hide note titles" (on by default for exports) ✅ and "Roasts" toggle ✅ ship with #5; the secret-word filter lands with Word of the Year (PR 10) | Must land before any public release |
| 6 🚧 | **Summary collage + finale** — 1080×1350 collage, "Share your Wrapped" copy, "See you in 2027" + Set a goal note | The card people post |

## Milestone 3: Beta release (Dec 17–18)

| # | PR | Notes |
|---|---|---|
| 7 | **Hardening** — test on 3–5 vaults, perf budget (5k notes < 10 s), mobile layout, empty-vault states, "≈" estimate tooltips | |
| 8 🚧 | **Release pipeline** — GitHub Action that builds and attaches `main.js`, `manifest.json`, `styles.css` on tag; `versions.json`; README with GIFs | Enables BRAT install |
| — | Submit to `obsidianmd/obsidian-releases` (community directory) | Review can take weeks; BRAT covers the gap |

## Milestone 4: Launch + more cards (Dec 18 – Jan 5)

| # | PR | Notes |
|---|---|---|
| 9 | **More habit cards** — Writing Day, Your Season (12-bar chart), The Big Day, Holiday Shift, Vault Size, Graph Grew | |
| 10 | **Top hits** — Top 5 Notes, Top Playlists (folders), Word of the Year, Emoji of the Year | |
| 11 | **Roast pack** — Got Away, Unchecked Boxes, Dead Links, Longest/Shortest, Attachment Hoarder, Comeback, Late-Night | |
| 12 | **Badges** — grid with locked silhouettes | |
| 13 | **Theme-aware palette** — use the vault's accent color | |
| 14 | Stretch: git mode, this-year-vs-last, mood strip, Obsidian setup card | |

## Launch checklist (outside the code)

- [ ] Decide the name (PRD §13: Vault Wrapped vs Year in Notes / Vault Rewind). Changing the plugin `id` after the directory submission is painful, so decide before PR 8.
- [ ] 15-second screen recording: personality reveal → 5 fast cards → collage.
- [ ] X thread draft, link in first reply; r/ObsidianMD and Obsidian Discord posts.
- [ ] BRAT install instructions in the README.

## Community directory requirements (checked at PR 8)

- `id` is lowercase, unique, and does not contain "obsidian".
- `description` is short, ends with a period, and doesn't start with "This plugin".
- No default hotkeys; command names don't repeat the plugin name.
- No `innerHTML` with user data; DOM built with `createEl`.
- No network calls (also a PRD promise); no telemetry.
- Release assets: `main.js`, `manifest.json`, `styles.css`; tag equals the version (no `v` prefix).
