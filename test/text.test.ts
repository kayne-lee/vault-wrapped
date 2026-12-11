import { describe, expect, it } from "vitest";
import { countEmoji, countWords, hasCodeOrMath } from "../src/stats/text";

describe("countWords", () => {
	it("counts plain words", () => {
		expect(countWords("Hello there, general Kenobi.")).toBe(4);
	});
	it("ignores frontmatter, code and comments", () => {
		const md = ["---", "tags: [a, b]", "created: 2026-01-01", "---", "One two", "```js", "const x = 1;", "```", "three `inline code` %%hidden%% <!-- also hidden -->"].join("\n");
		expect(countWords(md)).toBe(3);
	});
	it("counts link aliases and targets, not URLs or syntax", () => {
		expect(countWords("See [[folder/Big Idea|the idea]] and [docs](https://x.com/a) at https://y.com ## # **")).toBe(6);
	});
	it("treats contractions and hyphenated words as one word", () => {
		expect(countWords("don't over-think it")).toBe(3);
	});
	it("counts each CJK character as a word", () => {
		expect(countWords("今日は good")).toBe(4);
	});
	it("returns 0 for an empty note", () => {
		expect(countWords("---\na: 1\n---\n")).toBe(0);
	});
});

describe("hasCodeOrMath", () => {
	it("finds fenced code and math blocks", () => {
		expect(hasCodeOrMath("```py\nx\n```")).toBe(true);
		expect(hasCodeOrMath("$$x^2$$")).toBe(true);
		expect(hasCodeOrMath("just $5 and $6")).toBe(false);
	});
});

describe("countEmoji", () => {
	it("counts emoji, including ones with variation selectors", () => {
		expect(countEmoji("🔥 fire 🔥 ❤️ ok")).toEqual({ "🔥": 2, "❤️": 1 });
	});
	it("skips emoji inside code", () => {
		expect(countEmoji("`🔥`")).toEqual({});
	});
});
