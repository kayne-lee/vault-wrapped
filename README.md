# Year in Notes

Your year in Obsidian, as cards you'll want to post: words written, your
longest streak, your writing hour, your #1 note, a few gentle roasts, and your
note personality.

<p>
  <img src="docs/images/card-big-number.png" width="200" alt="This year you wrote 184,203 words" />
  <img src="docs/images/card-streak.png" width="200" alt="Longest daily-note streak: 47 days" />
  <img src="docs/images/card-personality.png" width="200" alt="Your note personality: The Midnight Thinker" />
  <img src="docs/images/card-summary.png" width="200" alt="My 2026 in notes summary collage" />
</p>

**Everything runs on your machine.** Year in Notes reads what Obsidian already
knows about your vault. It makes no network requests, has no analytics, and
never shows the contents of your notes.

## Install

**From Obsidian** (once it's listed in the community directory): Settings →
Community plugins → Browse → search for "Year in Notes" → Install → Enable.

**Before that, with BRAT:**
1. Install and enable the [BRAT](https://github.com/TfTHacker/obsidian42-brat) plugin.
2. Run **BRAT: Add a beta plugin for testing** and paste `kayne-lee/year-in-notes`.
3. Enable **Year in Notes** under Settings → Community plugins.

**By hand:** download `main.js`, `manifest.json` and `styles.css` from the
[latest release](https://github.com/kayne-lee/year-in-notes/releases/latest)
into `<your vault>/.obsidian/plugins/year-in-notes/`, then enable the plugin.

## Use it

Run **Year in Notes: Open my 2026 recap** from the command palette, or click
the gift icon in the ribbon (it shows in December and January).

- Tap the right side of a card, or press → / Space, to go forward. Tap the left side, or press ←, to go back.
- **Save image** saves the current card as a PNG in `Year in Notes 2026/` in your vault. **Copy image** puts it on your clipboard.
- On the yellow summary card, **Share on X** copies the collage and opens a post draft with your headline numbers and `#YearInNotes`.
- **Save my 2026 recap as images** (command palette) saves every card at once, numbered, ready for a thread.

## Privacy

- **Hide note titles in images** is on by default. Exported images say "A note in work/" in place of your note's title. You'll still see real titles in the viewer.
- Exclude folders such as `Personal/` or `Journal/` from every stat in Settings → Year in Notes.
- The roast cards can be turned off in settings.
- **Share on X** only opens a post draft in your browser when you click it; the plugin never posts anything itself.

## How the numbers work

| Stat | Where it comes from |
|---|---|
| Notes created, by hour, day and month | The file's creation date, or a `created:` property when a note has one. A date-only `created: 2026-03-01` counts toward that day, and its time comes from the file when the two agree |
| Words written ≈ | Words in notes created this year, without frontmatter, code or Markdown syntax. It's an estimate: edits to older notes aren't counted |
| Streak | Daily notes, using the date format from the Daily notes or Periodic Notes settings |
| Top notes, tags, links, tasks | Obsidian's own index of your vault |

Sync tools sometimes reset file dates. If a number looks wrong, please
[open an issue](https://github.com/kayne-lee/year-in-notes/issues/new/choose).

## Settings

| Setting | Default |
|---|---|
| Excluded folders | None |
| Hide note titles in exported images | On |
| Roasts | On |
| Image format | Story, 1080×1920 (or Feed post, 1080×1350) |
| Show ribbon icon all year | Off |

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for how to build it, test it in your own
vault, and preview the cards in a browser. Card ideas are welcome as issues.

## License

[MIT](LICENSE)
