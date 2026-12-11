# Contributing

## Try your changes in a vault

```bash
npm install
echo 'VAULT_PATH=~/path/to/a/vault' > .env
npm run dev:vault
```

This builds into `<vault>/.obsidian/plugins/year-in-notes/` and rebuilds on
every change, including `styles.css`. Enable the plugin in Obsidian; install
[Hot Reload](https://github.com/pjeby/hot-reload) to skip toggling it after each
rebuild. Run **Year in Notes: Show raw stats (debug)** to see the numbers
behind the cards.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Watch build into the repo root |
| `npm run dev:vault` | Watch build into the vault in `VAULT_PATH` |
| `npm run build` | Type-check and production build |
| `npm test` | Unit tests (Vitest) |
| `npm run preview` | Build the card preview with sample stats. Serve the repo (e.g. `python3 -m http.server`) and open `scripts/preview/index.html`. `?mode=gallery` shows every card, `?archetype=chaos-goblin` and `?hour=0` change the sample data, and **Export this card** uses the same renderer as **Save image** |
| `npm run demo` | Record `marketing/year-in-notes-demo.mp4` and the README images using your installed Google Chrome |

## How it's put together

- `src/stats/`: reading the vault (`collect.ts`) and turning it into numbers (`compute.ts`, `personality.ts`). `compute.ts` is pure and unit-tested.
- `src/viewer/`: the cards (`cards.ts`), the story player and transitions (`player.ts`), image export (`export.ts`), and the Obsidian modal.
- `styles.css`: all card styling. Sizes use container query units (`cqh`, `cqw`), so a card looks the same at any size, including 1080×1920 exports.

## Releasing

1. `npm version patch` (or `minor`). This updates `package.json`, `manifest.json` and `versions.json` and tags the commit with the bare version, e.g. `0.1.1`.
2. `git push --follow-tags`. The Release workflow builds, tests, checks the tag matches `manifest.json`, and publishes a GitHub release with `main.js`, `manifest.json` and `styles.css`.

## Plugin rules we follow

No network requests, no telemetry, no `innerHTML`, no default hotkeys, and
command names don't repeat the plugin name.
