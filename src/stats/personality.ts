import type { ArchetypeId, ArchetypeScore } from "./types";

/** The numbers personality rules look at. All computed in compute.ts. */
export interface PersonalitySignals {
	notesBorn: number;
	lateShare: number; // share of notes born 22:00–04:59
	quickShare: number; // share of notes never edited a day after creation
	oldNotesEdited: number; // notes from earlier years edited this year
	avgLinks: number; // outgoing links per note
	dailyShare: number; // daily notes / notes born
	longestStreak: number;
	activeDayRatio: number; // days with a new note / days elapsed
	attachmentsPerNote: number;
	avgFolderDepth: number;
	indexNotes: number; // notes with 15+ outgoing links
	distinctTags: number;
	chaosShare: number; // (orphans + untitled + dead links) / notes
	avgWords: number;
	codeOrMathShare: number;
}

const clamp = (x: number) => Math.max(0, Math.min(1, Number.isFinite(x) ? x : 0));
const pct = (x: number) => `${Math.round(x * 100)}%`;

type Rule = (s: PersonalitySignals) => { score: number; reason: string };

const RULES: Record<ArchetypeId, Rule> = {
	"midnight-thinker": (s) => ({
		score: clamp((s.lateShare - 0.1) / 0.4),
		reason: `because ${pct(s.lateShare)} of your notes were written after 10 PM`,
	}),
	archivist: (s) => ({
		score: clamp(s.quickShare - 0.3) * clamp(s.notesBorn / 300) * 1.4,
		reason: `because ${pct(s.quickShare)} of your notes were written once and never touched again`,
	}),
	gardener: (s) => ({
		score: clamp(s.oldNotesEdited / Math.max(1, s.notesBorn + s.oldNotesEdited)) * (0.5 + 0.5 * clamp(s.avgLinks / 5)) * 1.5,
		reason: `because you went back and tended ${s.oldNotesEdited} older notes`,
	}),
	"link-weaver": (s) => ({
		score: clamp((s.avgLinks - 1) / 7),
		reason: `because your notes average ${s.avgLinks.toFixed(1)} links each`,
	}),
	"daily-diarist": (s) => ({
		score: clamp(s.dailyShare) * 0.7 + clamp(s.longestStreak / 60) * 0.3,
		reason: `because ${pct(s.dailyShare)} of your new notes were daily notes`,
	}),
	sprinter: (s) => ({
		score: clamp(1 - s.activeDayRatio * 2) * clamp(s.notesBorn / 60),
		reason: `because you wrote in bursts: new notes on only ${pct(s.activeDayRatio)} of days`,
	}),
	monk: (s) => ({
		score: clamp((s.activeDayRatio - 0.3) / 0.5),
		reason: `because you wrote something on ${pct(s.activeDayRatio)} of days`,
	}),
	collector: (s) => ({
		score: clamp(s.attachmentsPerNote / 2),
		reason: `because you saved ${s.attachmentsPerNote.toFixed(1)} attachments for every note`,
	}),
	architect: (s) => ({
		score: clamp((s.avgFolderDepth - 1) / 2) * 0.6 + clamp(s.indexNotes / 10) * 0.4,
		reason: `because your notes live ${s.avgFolderDepth.toFixed(1)} folders deep on average`,
	}),
	explorer: (s) => ({
		score: clamp(s.distinctTags / 120),
		reason: `because you used ${s.distinctTags} different tags`,
	}),
	"chaos-goblin": (s) => ({
		score: clamp((s.chaosShare - 0.1) * 2.5),
		reason: `because ${pct(s.chaosShare)} of your vault is orphans, Untitled notes and dead links`,
	}),
	scholar: (s) => ({
		score: clamp(s.avgWords / 900) * 0.6 + clamp(s.codeOrMathShare * 3) * 0.4,
		reason: `because your notes average ${Math.round(s.avgWords)} words`,
	}),
};

export function scorePersonality(s: PersonalitySignals): { primary: ArchetypeScore; secondary: ArchetypeScore; all: ArchetypeScore[] } {
	const all = (Object.keys(RULES) as ArchetypeId[])
		.map((id) => ({ id, ...RULES[id](s) }))
		.sort((a, b) => b.score - a.score);
	return { primary: all[0], secondary: all[1], all };
}
