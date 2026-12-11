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
