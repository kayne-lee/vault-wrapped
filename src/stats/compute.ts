import { dayKey, daysElapsed, nextDayKey, yearBounds } from "./dates";
import { scorePersonality } from "./personality";
import type { NoteRecord, Ranked, VaultInput, VaultStats } from "./types";

const UNTITLED = /^untitled(?: \d+)?$/i;
const PASTED = /^pasted image/i;

function top(counts: Map<string, number>, n: number, nameOf: (key: string) => string = (k) => k): Ranked[] {
	return [...counts]
		.filter(([, c]) => c > 0)
		.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
		.slice(0, n)
		.map(([key, count]) => ({ key, name: nameOf(key), count }));
}

function argmax(xs: number[]): number | null {
	let best = -1;
	let at: number | null = null;
	xs.forEach((x, i) => {
		if (x > best && x > 0) {
			best = x;
			at = i;
		}
	});
	return at;
}

function bump<K>(m: Map<K, number>, k: K, by = 1) {
	m.set(k, (m.get(k) ?? 0) + by);
}

/** Longest run of consecutive daily-note dates. */
function longestStreak(dates: string[]): VaultStats["streak"] {
	const sorted = [...new Set(dates)].sort();
	let best = { longest: 0, start: null as string | null, end: null as string | null };
	let runStart = sorted[0];
	let runLen = 0;
	let prev: string | null = null;
	for (const d of sorted) {
		if (prev && nextDayKey(prev) === d) runLen++;
		else {
			runStart = d;
			runLen = 1;
		}
		if (runLen > best.longest) best = { longest: runLen, start: runStart, end: d };
		prev = d;
	}
	return { ...best, dailyNotesThisYear: sorted.length };
}

/**
 * Turns raw note records into every number the cards show. Pure: no Obsidian
 * APIs, so it is unit-tested directly.
 */
export function computeStats(input: VaultInput, year: number, now: number = Date.now()): VaultStats {
	const { notes, attachments } = input;
	const [start, end] = yearBounds(year);
	const inYear = (t: number) => t >= start && t < end;
	const born = notes.filter((n) => inYear(n.ctime));
	const active = notes.filter((n) => inYear(n.ctime) || inYear(n.mtime));
	const activeSet = new Set(active);
	const elapsed = daysElapsed(year, now);
	const byPath = new Map(notes.map((n) => [n.path, n]));

	// When and how much
	const byHour = Array<number>(24).fill(0);
	const byWeekday = Array<number>(7).fill(0);
	const byMonth = Array<number>(12).fill(0);
	const wordsByDay = new Map<string, number>();
	// Only notes with a real time of day count toward hour-based stats.
	const timed = born.filter((n) => n.timeKnown);
	for (const n of timed) byHour[new Date(n.ctime).getHours()]++;
	for (const n of born) {
		const d = new Date(n.ctime);
		byWeekday[d.getDay()]++;
		byMonth[d.getMonth()]++;
		bump(wordsByDay, dayKey(n.ctime), n.words);
	}
	const bigDayEntry = [...wordsByDay].sort((a, b) => b[1] - a[1])[0];
	const wordsThisYear = born.reduce((s, n) => s + n.words, 0);

	// Daily notes
	const dailyThisYear = notes
		.map((n) => n.dailyDate)
		.filter((d): d is string => !!d && d.startsWith(`${year}-`));
	const streak = longestStreak(dailyThisYear);

	// Links: inbound counts from notes active this year
	const inbound = new Map<string, number>();
	const hasInbound = new Set<string>();
	for (const n of notes) {
		for (const [target, count] of Object.entries(n.links)) {
			if (target === n.path) continue;
			hasInbound.add(target);
			if (activeSet.has(n)) bump(inbound, target, count);
		}
	}
	for (const k of [...inbound.keys()]) if (!byPath.has(k)) inbound.delete(k);
	const orphans = notes.filter((n) => !hasInbound.has(n.path) && Object.keys(n.links).every((t) => t === n.path)).length;

	// Tags, folders, emoji among notes active this year
	const tags = new Map<string, number>();
	const folders = new Map<string, number>();
	const emoji = new Map<string, number>();
	for (const n of active) {
		for (const t of new Set(n.tags)) bump(tags, t);
		bump(folders, n.folder || "/");
		for (const [e, c] of Object.entries(n.emoji)) bump(emoji, e, c);
	}

	// Roast material (whole vault: these are about the state you're in now)
	const withWords = notes.filter((n) => n.words > 0);
	const longestNote = withWords.reduce<NoteRecord | null>((a, n) => (!a || n.words > a.words ? n : a), null);
	const shortestNote = withWords.reduce<NoteRecord | null>((a, n) => (!a || n.words < a.words ? n : a), null);
	const untitled = notes.filter((n) => UNTITLED.test(n.basename)).length;
	const deadLinks = notes.reduce((s, n) => s + n.unresolvedLinks, 0);
	const lateNight = timed.filter((n) => {
		const h = new Date(n.ctime).getHours();
		return h >= 2 && h < 5;
	}).length;

	// Personality
	const bornN = Math.max(1, born.length);
	const activeDays = new Set(born.map((n) => dayKey(n.ctime))).size;
	const lateShare =
		timed.filter((n) => {
			const h = new Date(n.ctime).getHours();
			return h >= 22 || h < 5;
		}).length / Math.max(1, timed.length);
	const avgLinks = active.length ? active.reduce((s, n) => s + Object.keys(n.links).length, 0) / active.length : 0;
	const personality = scorePersonality({
		notesBorn: born.length,
		lateShare,
		quickShare: born.filter((n) => n.mtime - n.ctime < 86_400_000).length / bornN,
		oldNotesEdited: notes.filter((n) => n.ctime < start && inYear(n.mtime)).length,
		avgLinks,
		dailyShare: dailyThisYear.length / bornN,
		longestStreak: streak.longest,
		activeDayRatio: activeDays / elapsed,
		attachmentsPerNote: attachments.filter((a) => inYear(a.ctime)).length / bornN,
		avgFolderDepth: notes.length ? notes.reduce((s, n) => s + (n.folder ? n.folder.split("/").length : 0), 0) / notes.length : 0,
		indexNotes: notes.filter((n) => Object.keys(n.links).length >= 15).length,
		distinctTags: tags.size,
		chaosShare: notes.length ? (orphans + untitled + deadLinks) / notes.length : 0,
		avgWords: born.length ? wordsThisYear / born.length : 0,
		codeOrMathShare: born.filter((n) => n.hasCodeOrMath).length / bornN,
	});

	return {
		year,
		generatedAt: now,
		totals: {
			notes: notes.length,
			notesBorn: born.length,
			notesBornPerDay: born.length / elapsed,
			wordsThisYear,
			vaultBytes: notes.reduce((s, n) => s + n.size, 0) + attachments.reduce((s, a) => s + a.size, 0),
			attachments: attachments.length,
			pastedImages: attachments.filter((a) => PASTED.test(a.basename)).length,
		},
		streak,
		byHour,
		byWeekday,
		byMonth,
		peakHour: argmax(byHour),
		peakWeekday: argmax(byWeekday),
		peakMonth: argmax(byMonth),
		activeDays,
		bigDay: bigDayEntry && bigDayEntry[1] > 0 ? { date: bigDayEntry[0], words: bigDayEntry[1] } : null,
		topNotes: top(inbound, 5, (k) => byPath.get(k)?.basename ?? k),
		topTags: top(tags, 5),
		topFolders: top(folders, 5),
		topEmoji: top(emoji, 3),
		roast: {
			untitled,
			orphans,
			openTasks: notes.reduce((s, n) => s + n.openTasks, 0),
			doneTasks: notes.reduce((s, n) => s + n.doneTasks, 0),
			deadLinks,
			longest: longestNote && { key: longestNote.path, name: longestNote.basename, words: longestNote.words },
			shortest: shortestNote && { key: shortestNote.path, name: shortestNote.basename, words: shortestNote.words },
			lateNight,
		},
		personality,
	};
}
