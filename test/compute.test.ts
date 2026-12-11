import { describe, expect, it } from "vitest";
import { computeStats } from "../src/stats/compute";
import { at, note } from "./helpers";

const END_OF_YEAR = at(12, 31, 23);

describe("computeStats", () => {
	it("counts notes and words born this year only", () => {
		const stats = computeStats(
			{ notes: [note({ words: 100 }), note({ words: 50 }), note({ words: 999, ctime: at(6, 1, 12, 2025) })], attachments: [] },
			2026,
			END_OF_YEAR,
		);
		expect(stats.totals.notes).toBe(3);
		expect(stats.totals.notesBorn).toBe(2);
		expect(stats.totals.wordsThisYear).toBe(150);
	});

	it("finds the peak hour, weekday and month", () => {
		const notes = [note({ ctime: at(10, 4, 23) }), note({ ctime: at(10, 11, 23) }), note({ ctime: at(3, 2, 9) })];
		const stats = computeStats({ notes, attachments: [] }, 2026, END_OF_YEAR);
		expect(stats.peakHour).toBe(23);
		expect(stats.peakWeekday).toBe(0); // Oct 4 and 11, 2026 are Sundays
		expect(stats.peakMonth).toBe(9);
	});

	it("leaves notes with an unknown time of day out of the hour chart", () => {
		const notes = [
			note({ ctime: at(3, 1, 0), timeKnown: false }),
			note({ ctime: at(3, 2, 0), timeKnown: false }),
			note({ ctime: at(3, 3, 10) }),
		];
		const stats = computeStats({ notes, attachments: [] }, 2026, END_OF_YEAR);
		expect(stats.peakHour).toBe(10);
		expect(stats.byHour[0]).toBe(0);
		expect(stats.byMonth[2]).toBe(3);
		expect(stats.roast.lateNight).toBe(0);
	});

	it("finds the longest daily-note streak, including across months", () => {
		const days = ["2026-01-30", "2026-01-31", "2026-02-01", "2026-02-02", "2026-03-10", "2026-03-11", "2025-12-31"];
		const stats = computeStats({ notes: days.map((d) => note({ dailyDate: d })), attachments: [] }, 2026, END_OF_YEAR);
		expect(stats.streak).toEqual({ longest: 4, start: "2026-01-30", end: "2026-02-02", dailyNotesThisYear: 6 });
	});

	it("ranks top notes by inbound links and ignores self links", () => {
		const hub = note({ path: "Project Ideas.md" });
		const other = note({ path: "Other.md" });
		const notes = [
			hub,
			other,
			note({ links: { "Project Ideas.md": 2, "Other.md": 1 } }),
			note({ links: { "Project Ideas.md": 1 } }),
			note({ path: "Self.md", links: { "Self.md": 9 } }),
		];
		const stats = computeStats({ notes, attachments: [] }, 2026, END_OF_YEAR);
		expect(stats.topNotes.map((r) => [r.name, r.count])).toEqual([
			["Project Ideas", 3],
			["Other", 1],
		]);
	});

	it("counts orphans, untitled notes, dead links and tasks", () => {
		const notes = [
			note({ path: "Untitled.md" }),
			note({ path: "Untitled 3.md", unresolvedLinks: 2, openTasks: 4, doneTasks: 1 }),
			note({ path: "a.md", links: { "b.md": 1 } }),
			note({ path: "b.md" }),
		];
		const { roast } = computeStats({ notes, attachments: [] }, 2026, END_OF_YEAR);
		expect(roast.untitled).toBe(2);
		expect(roast.orphans).toBe(2);
		expect(roast.deadLinks).toBe(2);
		expect(roast.openTasks).toBe(4);
		expect(roast.doneTasks).toBe(1);
	});

	it("ranks tags among notes active this year", () => {
		const notes = [
			note({ tags: ["work", "books"] }),
			note({ tags: ["work", "work"] }),
			note({ tags: ["old"], ctime: at(1, 1, 12, 2024), mtime: at(1, 1, 12, 2024) }),
		];
		const stats = computeStats({ notes, attachments: [] }, 2026, END_OF_YEAR);
		expect(stats.topTags.map((t) => t.name)).toEqual(["work", "books"]);
		expect(stats.topTags[0].count).toBe(2);
	});

	it("handles an empty vault without throwing", () => {
		const stats = computeStats({ notes: [], attachments: [] }, 2026, END_OF_YEAR);
		expect(stats.totals.notesBorn).toBe(0);
		expect(stats.peakHour).toBeNull();
		expect(stats.bigDay).toBeNull();
		expect(stats.personality.primary).toBeDefined();
	});

	it("uses days elapsed so far for the per-day rate mid-year", () => {
		const notes = Array.from({ length: 10 }, () => note({ ctime: at(1, 5) }));
		const stats = computeStats({ notes, attachments: [] }, 2026, at(1, 11, 0));
		expect(stats.totals.notesBornPerDay).toBe(1);
	});
});
