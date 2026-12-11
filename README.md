# Vault Wrapped

Your year in Obsidian, as a set of shareable cards: words written, streaks,
top notes, your writing hour, a few gentle roasts, badges, and your note
personality. Everything runs locally; nothing leaves your vault.

**Status:** in development. See the [PRD](docs/PRD.md) and the [roadmap](docs/ROADMAP.md).

## Try it in your own vault

```bash
npm install
echo 'VAULT_PATH=~/path/to/your/vault' > .env
npm run dev:vault
```

This builds the plugin into `<vault>/.obsidian/plugins/vault-wrapped/` and
rebuilds on every change. In Obsidian, enable **Vault Wrapped** under
Settings → Community plugins, then run **Vault Wrapped: Open my 2026 Wrapped**
from the command palette. Install the
[Hot Reload](https://github.com/pjeby/hot-reload) plugin to pick up rebuilds
without restarting Obsidian.

## Development

| Command | What it does |
|---|---|
| `npm run dev` | Watch build into the repo root |
| `npm run dev:vault` | Watch build into the vault in `VAULT_PATH` |
| `npm run build` | Type-check and production build |
| `npm test` | Unit tests (Vitest) |
| `npm run preview` | Build the card gallery with sample stats; serve the repo (e.g. `python3 -m http.server`) and open `scripts/preview/index.html`. It plays the real story (`?mode=gallery` shows every card at once; click a card to replay it), and `?archetype=chaos-goblin` switches the personality |

## License

MIT
