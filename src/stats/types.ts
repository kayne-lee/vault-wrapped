/** Everything the stats engine needs to know about one note. Built by collect.ts. */
export interface NoteRecord {
	path: string;
	basename: string;
	/** Parent folder path, "" for the vault root. */
	folder: string;
	/** Creation time in ms. Frontmatter `created` wins over the file's ctime when present. */
	ctime: number;
	/**
	 * Whether ctime's time of day is real. False when it came from a date-only
	 * `created: 2026-03-01` that we couldn't pair with a file time; such notes
	 * count toward days and months but not toward hours.
	 */
	timeKnown: boolean;
	mtime: number;
	size: number;
	words: number;
	/** Resolved outgoing links: target path → number of links. */
	links: Record<string, number>;
	unresolvedLinks: number;
	/** Tags without the leading #, lowercased. */
	tags: string[];
	openTasks: number;
	doneTasks: number;
	headings: number;
	/** Has a fenced code block or $$ math block. */
	hasCodeOrMath: boolean;
	/** "YYYY-MM-DD" when the note is a daily note, else null. */
	dailyDate: string | null;
	/** Emoji → count in the note body. */
	emoji: Record<string, number>;
}

export interface AttachmentRecord {
	path: string;
	basename: string;
	ctime: number;
	size: number;
}

export interface VaultInput {
	notes: NoteRecord[];
	attachments: AttachmentRecord[];
}

export interface Ranked {
	name: string;
	/** Path for notes, so titles can be hidden later; same as name otherwise. */
	key: string;
	count: number;
}

export type ArchetypeId =
	| "midnight-thinker"
	| "archivist"
	| "gardener"
	| "link-weaver"
	| "daily-diarist"
	| "sprinter"
	| "monk"
	| "collector"
	| "architect"
	| "explorer"
	| "chaos-goblin"
	| "scholar";

export interface ArchetypeScore {
	id: ArchetypeId;
	score: number;
	/** Plain-language reason, e.g. "because 41% of your notes were written after 10 PM". */
	reason: string;
}

export interface VaultStats {
	year: number;
	generatedAt: number;
	totals: {
		notes: number;
		notesBorn: number;
		notesBornPerDay: number;
		/** Words in notes created this year. An estimate: edits to older notes don't count. */
		wordsThisYear: number;
		vaultBytes: number;
		attachments: number;
		pastedImages: number;
	};
	streak: { longest: number; start: string | null; end: string | null; dailyNotesThisYear: number };
	/** Notes created this year by hour of day (0–23), weekday (0 = Sunday) and month (0 = Jan). */
	byHour: number[];
	byWeekday: number[];
	byMonth: number[];
	peakHour: number | null;
	peakWeekday: number | null;
	peakMonth: number | null;
	activeDays: number;
	bigDay: { date: string; words: number } | null;
	topNotes: Ranked[];
	topTags: Ranked[];
	topFolders: Ranked[];
	topEmoji: Ranked[];
	roast: {
		untitled: number;
		orphans: number;
		openTasks: number;
		doneTasks: number;
		deadLinks: number;
		longest: { key: string; name: string; words: number } | null;
		shortest: { key: string; name: string; words: number } | null;
		lateNight: number;
	};
	personality: { primary: ArchetypeScore; secondary: ArchetypeScore; all: ArchetypeScore[] };
}
