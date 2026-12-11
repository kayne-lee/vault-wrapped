import { describe, expect, it } from "vitest";
import { scorePersonality, type PersonalitySignals } from "../src/stats/personality";

const base: PersonalitySignals = {
	notesBorn: 200,
	lateShare: 0.05,
	quickShare: 0.2,
	oldNotesEdited: 5,
	avgLinks: 1,
	dailyShare: 0.05,
	longestStreak: 2,
	activeDayRatio: 0.4,
	attachmentsPerNote: 0.1,
	avgFolderDepth: 1,
	indexNotes: 0,
	distinctTags: 10,
	chaosShare: 0.05,
	avgWords: 150,
	codeOrMathShare: 0,
};

describe("scorePersonality", () => {
	it.each([
		["midnight-thinker", { lateShare: 0.6 }],
		["link-weaver", { avgLinks: 9 }],
		["daily-diarist", { dailyShare: 0.9, longestStreak: 80 }],
		["chaos-goblin", { chaosShare: 0.6 }],
		["scholar", { avgWords: 1500, codeOrMathShare: 0.5 }],
		["collector", { attachmentsPerNote: 3 }],
		["monk", { activeDayRatio: 0.95 }],
		["explorer", { distinctTags: 200 }],
	])("picks %s when its signal dominates", (id, over) => {
		expect(scorePersonality({ ...base, ...over }).primary.id).toBe(id);
	});

	it("gives a secondary archetype and a reason", () => {
		const p = scorePersonality({ ...base, lateShare: 0.41, avgLinks: 6 });
		expect(p.primary.id).not.toBe(p.secondary.id);
		expect(p.primary.reason).toMatch(/after 10 PM/);
	});
});
