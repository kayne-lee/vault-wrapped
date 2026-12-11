const pad = (n: number) => String(n).padStart(2, "0");

/** Local-time "YYYY-MM-DD". */
export function dayKey(ms: number): string {
	const d = new Date(ms);
	return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** The day after a "YYYY-MM-DD" key. */
export function nextDayKey(key: string): string {
	const [y, m, d] = key.split("-").map(Number);
	return dayKey(new Date(y, m - 1, d + 1).getTime());
}

export function yearBounds(year: number): [number, number] {
	return [new Date(year, 0, 1).getTime(), new Date(year + 1, 0, 1).getTime()];
}

/** Days of `year` that have passed by `now` (all of them once the year is over). */
export function daysElapsed(year: number, now: number): number {
	const [start, end] = yearBounds(year);
	const until = Math.min(Math.max(now, start), end);
	return Math.max(1, Math.round((until - start) / 86_400_000));
}

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Picks a note's creation time from its frontmatter `created` value (already
 * parsed to ms, or null) and the file's ctime.
 *
 * A date-only value ("2026-03-01", typical of templates) sets the day but has
 * no time of day. If the file was born that same day we borrow its time;
 * otherwise the time is unknown, and we must not pretend it was midnight.
 */
export function resolveCreated(raw: string | null, parsedMs: number | null, fileCtime: number): { ctime: number; timeKnown: boolean } {
	if (parsedMs === null || raw === null) return { ctime: fileCtime, timeKnown: true };
	if (!DATE_ONLY.test(raw.trim())) return { ctime: parsedMs, timeKnown: true };
	if (dayKey(fileCtime) === raw.trim()) return { ctime: fileCtime, timeKnown: true };
	return { ctime: parsedMs, timeKnown: false };
}
