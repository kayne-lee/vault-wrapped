import type { ArchetypeId, VaultStats } from "../../src/stats/types";

/** Made-up stats for previews, screenshots and the demo video. */
export function sampleStats(archetype: ArchetypeId = "midnight-thinker", peakHour = 23): VaultStats {
	return {
		year: 2026,
		generatedAt: Date.now(),
		totals: { notes: 2140, notesBorn: 612, notesBornPerDay: 1.7, wordsThisYear: 184203, vaultBytes: 38e6, attachments: 1204, pastedImages: 980 },
		streak: { longest: 47, start: "2026-02-03", end: "2026-03-21", dailyNotesThisYear: 201 },
		byHour: [8, 4, 2, 1, 0, 0, 1, 3, 9, 14, 18, 15, 10, 12, 16, 14, 13, 11, 15, 22, 28, 35, 44, 51].map((n, i) => (i === peakHour ? 60 : n)),
		byWeekday: [90, 80, 85, 88, 92, 70, 107],
		byMonth: [40, 52, 61, 48, 44, 39, 30, 35, 50, 77, 70, 66],
		peakHour: peakHour,
		peakWeekday: 0,
		peakMonth: 9,
		activeDays: 240,
		bigDay: { date: "2026-03-03", words: 4212 },
		topNotes: [
			{ key: "Project Ideas.md", name: "Project Ideas", count: 86 },
			{ key: "Reading list.md", name: "Reading list", count: 41 },
			{ key: "Rust.md", name: "Learn Rust", count: 33 },
			{ key: "Weekly review.md", name: "Weekly review", count: 29 },
			{ key: "Garden.md", name: "Garden plans", count: 17 },
		],
		topTags: [
			{ key: "work", name: "work", count: 212 },
			{ key: "books", name: "books", count: 98 },
			{ key: "daily", name: "daily", count: 77 },
		],
		topFolders: [],
		topEmoji: [],
		roast: { untitled: 14, orphans: 203, openTasks: 389, doneTasks: 1200, deadLinks: 57, longest: null, shortest: null, lateNight: 48 },
		personality: {
			primary: { id: archetype, score: 0.9, reason: "because 41% of your notes were written after 10 PM" },
			secondary: { id: "link-weaver", score: 0.6, reason: "" },
			all: [],
		},
	};
}
