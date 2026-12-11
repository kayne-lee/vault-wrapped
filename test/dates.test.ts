import { describe, expect, it } from "vitest";
import { resolveCreated } from "../src/stats/dates";

const t = (m: number, d: number, h: number, min = 0) => new Date(2026, m - 1, d, h, min).getTime();

describe("resolveCreated", () => {
	it("uses the file's ctime when there is no frontmatter date", () => {
		expect(resolveCreated(null, null, t(3, 1, 10))).toEqual({ ctime: t(3, 1, 10), timeKnown: true });
	});
	it("trusts a frontmatter value that includes a time", () => {
		expect(resolveCreated("2026-03-01T21:15", t(3, 1, 21, 15), t(5, 5, 9))).toEqual({ ctime: t(3, 1, 21, 15), timeKnown: true });
	});
	it("borrows the file's time when a date-only value matches the file's day", () => {
		expect(resolveCreated("2026-03-01", t(3, 1, 0), t(3, 1, 10, 30))).toEqual({ ctime: t(3, 1, 10, 30), timeKnown: true });
	});
	it("marks the time unknown when a date-only value doesn't match the file's day", () => {
		expect(resolveCreated("2026-03-01", t(3, 1, 0), t(6, 9, 14))).toEqual({ ctime: t(3, 1, 0), timeKnown: false });
	});
});
