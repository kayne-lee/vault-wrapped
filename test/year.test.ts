import { describe, expect, it } from "vitest";
import { isWrappedSeason, wrappedYear } from "../src/year";

describe("wrappedYear", () => {
	it("covers the current year in December", () => {
		expect(wrappedYear(new Date(2026, 11, 11))).toBe(2026);
	});
	it("looks back at last year in January", () => {
		expect(wrappedYear(new Date(2027, 0, 4))).toBe(2026);
	});
	it("covers the current year mid-year", () => {
		expect(wrappedYear(new Date(2026, 5, 1))).toBe(2026);
	});
});

describe("isWrappedSeason", () => {
	it("is true in December and January only", () => {
		expect(isWrappedSeason(new Date(2026, 11, 1))).toBe(true);
		expect(isWrappedSeason(new Date(2027, 0, 31))).toBe(true);
		expect(isWrappedSeason(new Date(2027, 1, 1))).toBe(false);
	});
});
