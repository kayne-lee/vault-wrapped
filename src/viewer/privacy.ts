import type { CardCtx } from "./cards";

/** "A note in work/" for a note path, used when titles are hidden. */
export function genericNoteLabel(path: string): string {
	const folder = path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : "";
	return folder ? `A note in ${folder}/` : "A note in your vault";
}

/** A copy of the context with note titles replaced by generic labels. */
export function withHiddenTitles(ctx: CardCtx): CardCtx {
	const { stats } = ctx;
	const hide = <T extends { key: string; name: string }>(r: T): T => ({ ...r, name: genericNoteLabel(r.key) });
	return {
		...ctx,
		stats: {
			...stats,
			topNotes: stats.topNotes.map(hide),
			roast: {
				...stats.roast,
				longest: stats.roast.longest && hide(stats.roast.longest),
				shortest: stats.roast.shortest && hide(stats.roast.shortest),
			},
		},
	};
}
