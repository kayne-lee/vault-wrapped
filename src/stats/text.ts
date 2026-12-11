const FRONTMATTER = /^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/;
const FENCED = /^(```|~~~)[^\n]*\n[\s\S]*?^\1[^\n]*$/gm;
const MATH_BLOCK = /\$\$[\s\S]*?\$\$/g;
const INLINE_CODE = /`[^`\n]*`/g;
const HTML_COMMENT = /<!--[\s\S]*?-->/g;
const OBSIDIAN_COMMENT = /%%[\s\S]*?%%/g;
const WIKILINK = /!?\[\[([^\]|#]*)(?:#[^\]|]*)?(?:\|([^\]]*))?\]\]/g;
const MD_LINK = /!?\[([^\]]*)\]\([^)]*\)/g;
const URL = /\bhttps?:\/\/\S+/g;
const HTML_TAG = /<[^>]+>/g;
const CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu;
const WORD = /[\p{L}\p{N}][\p{L}\p{N}'’_-]*/gu;
const EMOJI = /\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic})*/gu;

/** Note text with frontmatter, code, comments, URLs and Markdown syntax removed. */
export function plainText(markdown: string): string {
	return markdown
		.replace(FRONTMATTER, "")
		.replace(FENCED, " ")
		.replace(MATH_BLOCK, " ")
		.replace(INLINE_CODE, " ")
		.replace(HTML_COMMENT, " ")
		.replace(OBSIDIAN_COMMENT, " ")
		.replace(WIKILINK, (_m, target: string, alias?: string) => ` ${alias ?? target.split("/").pop() ?? ""} `)
		.replace(MD_LINK, " $1 ")
		.replace(URL, " ")
		.replace(HTML_TAG, " ");
}

/** Word count. Each CJK character counts as one word, like Obsidian's own counter. */
export function countWords(markdown: string): number {
	const text = plainText(markdown);
	const cjk = text.match(CJK)?.length ?? 0;
	const rest = text.replace(CJK, " ").match(WORD)?.length ?? 0;
	return cjk + rest;
}

export function hasCodeOrMath(markdown: string): boolean {
	return /^(```|~~~)/m.test(markdown) || /\$\$[\s\S]*?\$\$/.test(markdown);
}

export function countEmoji(markdown: string): Record<string, number> {
	const out: Record<string, number> = {};
	for (const m of plainText(markdown).matchAll(EMOJI)) out[m[0]] = (out[m[0]] ?? 0) + 1;
	return out;
}
