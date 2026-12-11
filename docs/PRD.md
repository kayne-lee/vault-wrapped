# Vault Wrapped: PRD

**Status:** Draft · **Owner:** Kayne · **Last updated:** 2026-12-11
**Target:** public beta by **Dec 20, 2026**, before the year-end "wrapped" posts peak.

---

## 1. Summary

Vault Wrapped is an Obsidian plugin that turns a year of notes into a set of
playful, shareable cards: a year-in-review for your second brain. It runs
entirely on your machine, reads only what Obsidian already knows about your
vault, and exports each card as an image sized for X and Instagram stories.

The plugin's growth loop *is* the cards. Every person who posts theirs shows the
plugin to their followers, so the cards have to be funny, surprising, and
good-looking enough that people want to post them.

## 2. Goals and non-goals

**Goals**
- Generate a full Wrapped in under 10 seconds for a vault of 5,000 notes.
- Make cards people *want* to post: one striking number or label per card,
  a joke where the data allows, and a consistent, polished look.
- Export each card, and a single summary collage, as PNG in one click.
- Never reveal note contents, and make hiding note titles one toggle away.
- Ship a usable beta before Dec 20 and stay useful through the first week of January.

**Non-goals (v1)**
- No cloud, accounts, or AI calls. Nothing leaves the machine.
- No exact "words written this year" unless the vault has git history (see §6).
- No mobile export in v1 (cards display on mobile; export may follow).
- No multi-year comparisons beyond "this year vs last year" where data exists.

## 3. Users

| Who | What they want from it |
|---|---|
| **Heavy Obsidian users** (daily notes, big graphs) | Bragging rights: streaks, note counts, graph size |
| **Students** | Something funny to post at the end of term: "You wrote 40k words of lecture notes and opened none of them again" |
| **Obsidian content creators** | A ready-made, visual year-end post or video |
| **Casual users** | A nudge to look back at what they wrote this year |

## 4. The experience

1. Command palette: **"Vault Wrapped: Open my 2026 Wrapped"** (also a ribbon icon in December and January).
2. A full-screen, story-style viewer opens: one card at a time, tap or arrow keys
   to advance, a short reveal animation per card, progress bar at the top.
3. Each card has **Save image** and **Copy image** buttons.
4. The last card is a **summary collage** of the six highlights, with a
   "Share your Wrapped" button that copies the image and a suggested post
   (`My 2026 in Obsidian 📓 #VaultWrapped`).
5. A **privacy toggle** (on by default) replaces note titles with
   "████████" style blur or generic labels before anything is exported.

## 5. The cards

Cards are grouped into "chapters" so the story has a shape: the headline
numbers first, then habits, then the funny stuff, then the personality reveal
and the finale. Each card lists the data it needs; see §6 for what is exact
and what is estimated.

### Chapter 1: The big picture

| Card | Example copy | Data |
|---|---|---|
| **The Big Number** | "You wrote **184,203 words** this year. That's 3.9 copies of *The Great Gatsby*." | Word counts; comparison table of famous books |
| **Notes Born** | "**612 new notes** came into the world. That's 1.7 a day." | File creation dates |
| **Your Graph Grew** | "Your graph gained **1,940 links**. It now looks like a small galaxy." + animated mini-graph | Link counts by note creation date |
| **Vault Size** | "Your vault weighs **38 MB**. Roughly 9,000 floppy disks of thoughts." | File sizes |

### Chapter 2: Your habits

| Card | Example copy | Data |
|---|---|---|
| **Streak** | "Longest daily-note streak: **47 days** 🔥 (Feb 3 – Mar 21). Then something happened." | Daily note filenames (uses the Daily Notes / Periodic Notes date format) |
| **Your Writing Hour** | "Your peak hour was **11 PM**. Your notes are mostly written by moonlight." | Creation and edit times |
| **Your Writing Day** | "**Sundays** were your thing. 31% of your notes happened on a Sunday." | Creation dates |
| **Your Season** | "Your busiest month was **October**." + 12-bar chart of the year | Notes per month |
| **The Big Day** | "On **March 3** you wrote 4,212 words in one day. Are you ok?" | Per-day word totals |
| **Holiday Shift** | "You opened Obsidian on **Christmas Day**. Dedication or avoidance?" | Notes on notable dates |

### Chapter 3: Your top hits (Spotify-style "Top 5" lists)

| Card | Example copy | Data |
|---|---|---|
| **Top Note** | "Your #1 note of the year: **Project Ideas** (linked 86 times)." Like a top artist. | Backlink counts |
| **Top 5 Notes** | A ranked list with play-count-style numbers ("86 links") | Backlink counts |
| **Top Genres** | "Your top tags: **#work, #books, #daily**." | Tag counts |
| **Top Playlists** | "You lived in these folders: **work/ · reading/ · journal/**." | Notes per folder |
| **Word of the Year** | "Your word of the year: **'recursion'**." | Word frequencies, with common words and Markdown syntax removed |
| **Emoji of the Year** | "You used **🔥** 212 times." | Emoji counts |

### Chapter 4: The roast (the cards people will screenshot)

Each one is light teasing, never mean, and is skipped when the number is too small to be funny.

| Card | Example copy | Data |
|---|---|---|
| **Untitled Club** | "You have **14 notes called 'Untitled'**. They have names in their hearts." | Filenames |
| **The Ones That Got Away** | "**203 notes** have no links in or out. Lonely little islands." | Orphan notes |
| **Unchecked Boxes** | "**389 tasks** are still unchecked. We won't tell anyone." | Open `- [ ]` tasks |
| **Dead Links** | "You linked to **57 notes that don't exist**. Manifesting, maybe." | Unresolved links |
| **Longest Note** | "Your longest note is **9,800 words**. That's a short novella." | Word counts |
| **Shortest Note** | "Your shortest note is **3 words** long. Poetry." | Word counts |
| **Attachment Hoarder** | "You pasted **1,204 screenshots**. Most named 'Pasted image'." | Files in attachment folders |
| **Comeback Note** | "**'Learn Rust'** was forgotten for 300 days, then you came back to it." | Longest gap between creation and last edit |
| **Late-Night Confession** | "**48 notes** were written between 2 and 5 AM." | Creation times |

### Chapter 5: Badges

A grid of earned badges, each a small illustrated icon. Locked ones show as
silhouettes, which makes people want to earn them next year.

Examples: **Night Owl** (20+ notes after midnight) · **Early Bird** (20+ before 7 AM) ·
**Centurion** (100-day streak) · **Link Weaver** (avg 5+ links per note) ·
**Tag Goblin** (100+ distinct tags) · **Minimalist** (under 50 tags but 500+ notes) ·
**New Year, New Vault** (a note on Jan 1) · **Holiday Grinder** (a note on Dec 25) ·
**Speedrunner** (5,000+ words in one day) · **Archaeologist** (edited a note older than 2 years) ·
**Screenshot Goblin** (500+ pasted images) · **Task Slayer** (1,000+ tasks checked).

### Chapter 6: Your note personality

One archetype, picked from the stats with simple, explainable rules, plus a
one-line reason ("because 41% of your notes were written after 10 PM").
Each archetype has its own color, illustration and title.

| Archetype | Rule of thumb |
|---|---|
| **The Midnight Thinker** | Most writing after 10 PM |
| **The Archivist** | Many notes, few edits after creation |
| **The Gardener** | Edits old notes often, high link density |
| **The Link Weaver** | Highest links per note |
| **The Daily Diarist** | Daily notes are most of the vault, long streak |
| **The Sprinter** | Writing comes in big bursts with gaps between |
| **The Monk** | Writes a little almost every day |
| **The Collector** | Lots of attachments and clippings |
| **The Architect** | Deep folder structure, many index notes |
| **The Explorer** | Wide spread of topics and tags |
| **The Chaos Goblin** | Many orphans, Untitled notes and dead links |
| **The Scholar** | Long notes, heavy on headings, math and code blocks |

The second-strongest archetype is shown as "with a hint of…" so two people
with the same top archetype still get different results.

### Chapter 7: Finale

- **Summary collage:** top note, big number, streak, peak hour, top tag and
  personality on one 1080×1350 image.
- **Next year:** "See you in 2027." With an optional "Set a goal" button that
  writes a note with next year's targets, such as a longer streak.

### Stretch cards (only if time allows)

- **Graph time-lapse:** your graph growing month by month, exported as a short video.
- **This year vs last year:** side-by-side numbers if the vault has older notes.
- **Mood of the year:** if daily notes have a `mood` property, a color strip of the year.
- **Your Obsidian setup:** number of plugins, theme name, snippets: "Running 14 plugins. Respect."

## 6. Data: what is exact and what is estimated

The plugin only reads what is on disk and in Obsidian's metadata cache. It
never sends anything anywhere.

| Stat | Source | Accuracy |
|---|---|---|
| Notes created, by day/hour/month | File creation time (`ctime`) | Exact on macOS/Windows; can be wrong after a sync or copy resets dates. Falls back to frontmatter `created:` when present |
| Links, backlinks, tags, tasks, headings | Obsidian metadata cache | Exact |
| Word counts | Note text, with frontmatter, code blocks and Markdown syntax removed | Exact for the current text |
| "Words written this year" | Words in notes created this year | **Estimate.** Undercounts edits to older notes. If the vault is a git repo, the plugin can count words added in commits this year instead (desktop only, opt-in) |
| Writing hour | Creation time, plus last-edit time | Approximate: Obsidian keeps only the latest edit time |
| Streak | Daily note filenames | Exact if daily notes follow a date format |

Every estimated card carries a small "≈" and a tooltip explaining why.

## 7. Privacy

Sharing images of your notes is risky, so privacy is a feature, not a setting buried in a menu.

- Nothing leaves the device. No network calls, analytics or AI.
- Cards show counts and titles only, never note contents.
- **Hide note titles** is on by default for exported images; titles become
  generic labels ("a note in work/").
- Users can exclude folders (for example `Personal/`, `Journal/`) from every stat.
- The "Word of the Year" card filters out anything that looks like a key,
  token, email address or long random string.

## 8. Design

- **Format:** 1080×1920 (stories, TikTok) and 1080×1350 (X, Instagram feed). Users pick in settings.
- **Look:** bold, high-contrast cards with one huge number or word each, a
  gradient background per chapter, and the archetype color running through the finale.
  Our own visual identity: no Spotify colors, fonts, logos or layouts.
- **Motion:** short count-up and reveal animations in the viewer. Exported images are static.
- **Theme-aware option:** an alternative palette taken from the user's Obsidian
  accent color, so the cards match their vault.
- **Footer:** small "Vault Wrapped for Obsidian" mark on every exported card,
  which is how people who see a post find the plugin.

## 9. Technical approach

- TypeScript Obsidian plugin, built with esbuild from the official sample plugin template.
- **Stats engine:** one pass over `vault.getMarkdownFiles()` plus
  `metadataCache`, reading files with `cachedRead`, in batches so the UI stays
  responsive. Results cached per vault so reopening is instant.
- **Viewer:** a full-screen modal with plain DOM and CSS animations; no heavy framework.
- **Export:** render each card to PNG with `html-to-image`; copy to clipboard with the Clipboard API; save via Obsidian's file system API into a `Wrapped 2026/` folder.
- **Git mode (optional, desktop):** read `git log --numstat` for the year to count words added.
- **Performance budget:** under 10 s and under 300 MB memory for 5,000 notes.

## 10. Launch plan

Obsidian's community plugin review can take weeks, which is longer than the
window this needs to hit. So the launch does not depend on it.

| Date | Milestone |
|---|---|
| Dec 11–13 | Stats engine and 8 core cards (Big Number, Notes Born, Streak, Writing Hour, Top Note, Top Genres, Untitled Club, Personality) |
| Dec 14–16 | Viewer, export, privacy toggle, summary collage |
| Dec 17 | Test on 3–5 real vaults of different sizes; fix stats that look wrong |
| Dec 18 | GitHub release; installable through the **BRAT** beta plugin; submit to the community directory |
| Dec 18–20 | Launch thread on X with a 15-second screen recording; post on r/ObsidianMD and the Obsidian Discord |
| Dec 21–Jan 5 | Add more roast cards and badges based on what people post; reply to every share |

**Launch post shape:** first two seconds show the personality reveal,
then a fast flip through 5 cards, then the summary collage. Link in the first reply.

## 11. Success metrics

- 1,000 installs by Jan 5 (GitHub release downloads plus BRAT)
- 200 posts using #VaultWrapped or showing the cards
- 500 GitHub stars
- Under 2% of users reporting a stat that looks wrong

## 12. Risks

| Risk | Mitigation |
|---|---|
| Miss the year-end window | Strict 8-card scope for the first release; ship through BRAT, not the directory |
| Creation dates wrong after sync | Fall back to frontmatter dates; mark estimates with "≈" |
| Someone shares something private | Titles hidden by default, folder exclusions, never show contents, filter secret-looking words |
| The "Wrapped" name and Spotify | Keep our own name, look and wording; never use Spotify's brand. Have a backup name ready (see §13) |
| Slow on huge vaults | Batched processing, progress bar, cached results |
| Roast cards feel mean | Friendly copy only, and a "No roasts" toggle |

## 13. Open questions

1. **Name:** "Vault Wrapped" is catchy but leans on Spotify's term. Backups: *Year in Notes*, *Vault Rewind*, *Second Brain Recap*.
2. Should git mode be in the first release, or follow in January?
3. Mobile: show cards only, or attempt export too?
4. License: MIT?
5. Should a "Compare with a friend" card exist (two summary images side by side), or is that too much for v1?
