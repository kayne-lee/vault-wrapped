import type { NoteRecord } from "../src/stats/types";

let seq = 0;
/** A note with sensible defaults; override what the test cares about. */
export function note(over: Partial<NoteRecord> = {}): NoteRecord {
	seq++;
	const path = over.path ?? `note-${seq}.md`;
	return {
		path,
		basename: path.replace(/^.*\//, "").replace(/\.md$/, ""),
		folder: path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : "",
		ctime: new Date(2026, 2, 1, 12).getTime(),
		timeKnown: true,
		mtime: new Date(2026, 2, 1, 12).getTime(),
		size: 100,
		words: 10,
		links: {},
		unresolvedLinks: 0,
		tags: [],
		openTasks: 0,
		doneTasks: 0,
		headings: 0,
		hasCodeOrMath: false,
		dailyDate: null,
		emoji: {},
		...over,
	};
}

export const at = (m: number, d: number, h = 12, y = 2026) => new Date(y, m - 1, d, h).getTime();
