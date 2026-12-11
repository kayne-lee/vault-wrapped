import { describe, expect, it } from "vitest";
import type { VaultWrappedSettings } from "../src/settings";
import { computeStats } from "../src/stats/compute";
import { sharePost } from "../src/viewer/copy";
import { genericNoteLabel, withHiddenTitles } from "../src/viewer/privacy";
import { at, note } from "./helpers";

const settings: VaultWrappedSettings = { excludedFolders: [], hideTitlesInExports: true, roasts: true, format: "story", ribbonAllYear: false };

describe("genericNoteLabel", () => {
	it("names the folder, never the note", () => {
		expect(genericNoteLabel("work/clients/Acme pitch.md")).toBe("A note in work/clients/");
		expect(genericNoteLabel("Secret plans.md")).toBe("A note in your vault");
	});
});

describe("withHiddenTitles", () => {
	it("replaces every note title that could end up in an image", () => {
		const notes = [note({ path: "work/Hub.md", words: 900 }), note({ links: { "work/Hub.md": 3 }, words: 2 })];
		const stats = computeStats({ notes, attachments: [] }, 2026, at(12, 31, 23));
		const hidden = withHiddenTitles({ stats, settings }).stats;
		const json = JSON.stringify(hidden);
		expect(json).not.toContain('"name":"Hub"');
		expect(hidden.topNotes[0].name).toBe("A note in work/");
		expect(hidden.roast.longest?.name).toBe("A note in work/");
		// The original is untouched, so the viewer still shows real titles.
		expect(stats.topNotes[0].name).toBe("Hub");
	});
});

describe("sharePost", () => {
	it("shares headline numbers and the hashtag, not titles", () => {
		const notes = [
			note({ path: "Private diary.md", words: 1200, dailyDate: "2026-03-01" }),
			note({ words: 34, dailyDate: "2026-03-02" }),
		];
		const stats = computeStats({ notes, attachments: [] }, 2026, at(12, 31, 23));
		const post = sharePost(stats);
		expect(post).toContain("My 2026 in Obsidian");
		expect(post).toContain("1,234 words");
		expect(post).toContain("2-day streak");
		expect(post).toContain("#VaultWrapped");
		expect(post).not.toContain("Private diary");
	});
});
