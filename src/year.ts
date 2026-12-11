/**
 * The year a recap covers. In January people are still looking back at
 * last year, so Jan opens the previous year; every other month opens the
 * current one.
 */
export function recapYear(now: Date = new Date()): number {
	return now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
}

/** Recap season: December and January, when the ribbon icon shows. */
export function isRecapSeason(now: Date = new Date()): boolean {
	const m = now.getMonth();
	return m === 11 || m === 0;
}
