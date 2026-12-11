import type { VaultWrappedSettings } from "../settings";
import type { VaultStats } from "../stats/types";
import { countUp } from "./anim";
import { ARCHETYPES, bookComparison, fmt, hourLabel, hourQuip, shortDate, streakQuip } from "./copy";

export type ChapterId = "intro" | "big" | "habits" | "hits" | "roast" | "personality" | "outro";

export interface Chapter {
	label: string;
	bg: string;
	bg2: string;
	ink: string;
	accent: string;
}

export const CHAPTERS: Record<Exclude<ChapterId, "personality">, Chapter> = {
	intro: { label: "Vault Wrapped", bg: "#241F4D", bg2: "#14112E", ink: "#F3F0FF", accent: "#FFD23F" },
	big: { label: "The big picture", bg: "#6C3CF0", bg2: "#4320B8", ink: "#FFFFFF", accent: "#FFD23F" },
	habits: { label: "Your habits", bg: "#FF8A2A", bg2: "#F2541B", ink: "#231433", accent: "#FFF3C4" },
	hits: { label: "Your top hits", bg: "#2BD1BE", bg2: "#0E9C9A", ink: "#062A2C", accent: "#FFD23F" },
	roast: { label: "The roast", bg: "#FF5C96", bg2: "#E0307A", ink: "#2A0A1A", accent: "#FFF3C4" },
	outro: { label: "Vault Wrapped", bg: "#241F4D", bg2: "#14112E", ink: "#F3F0FF", accent: "#FFD23F" },
};

export interface CardCtx {
	stats: VaultStats;
	settings: VaultWrappedSettings;
}

export interface MountedCard {
	/** Return true to swallow the tap instead of advancing (e.g. a reveal). */
	onTap?: () => boolean;
	destroy?: () => void;
}

export interface CardDef {
	id: string;
	chapter: ChapterId;
	/** Override the chapter palette, e.g. the personality card uses the archetype color. */
	palette?: (ctx: CardCtx) => Chapter;
	skip?: (ctx: CardCtx) => boolean;
	render: (el: HTMLElement, ctx: CardCtx) => MountedCard | void;
}

/** Shared layout pieces. */
const kicker = (el: HTMLElement, text: string) => el.createDiv({ cls: "vw-kicker", text });
const line = (el: HTMLElement, text: string, cls = "vw-line") => el.createDiv({ cls, text });

function bigNumber(el: HTMLElement, value: number, unit: string, opts: { estimate?: string; format?: (n: number) => string } = {}) {
	const wrap = el.createDiv({ cls: "vw-big" });
	const format = opts.format ?? fmt;
	const num = wrap.createSpan({ cls: "vw-big-num", text: "0" });
	num.style.setProperty("--len", String(Math.max(3, format(value).length)));
	if (opts.estimate) {
		const est = wrap.createSpan({ cls: "vw-estimate", text: "≈" });
		est.setAttr("aria-label", opts.estimate);
		est.setAttr("title", opts.estimate);
	}
	el.createDiv({ cls: "vw-big-unit", text: unit });
	return countUp(num, value, format);
}

export const CARDS: CardDef[] = [
	{
		id: "intro",
		chapter: "intro",
		render(el, { stats }) {
			el.addClass("vw-card-intro");
			el.createDiv({ cls: "vw-intro-year", text: String(stats.year) });
			line(el, "Your year in notes. Let's see what your vault has been up to.", "vw-line vw-line-lead");
			line(el, "Tap or press → to start", "vw-hint");
		},
	},
	{
		id: "empty",
		chapter: "intro",
		skip: ({ stats }) => stats.totals.notesBorn > 0,
		render(el, { stats }) {
			kicker(el, "Hmm");
			el.createDiv({ cls: "vw-title", text: `No new notes in ${stats.year} yet.` });
			line(el, "Write a few notes and come back. Your Wrapped will be waiting.");
		},
	},
	{
		id: "big-number",
		chapter: "big",
		skip: ({ stats }) => stats.totals.wordsThisYear === 0,
		render(el, { stats }) {
			kicker(el, "This year you wrote");
			const stop = bigNumber(el, stats.totals.wordsThisYear, "words", {
				estimate: "Counted from notes created this year. Edits to older notes aren't included, so the real number is probably higher.",
			});
			line(el, bookComparison(stats.totals.wordsThisYear));
			return { destroy: stop };
		},
	},
	{
		id: "notes-born",
		chapter: "big",
		skip: ({ stats }) => stats.totals.notesBorn === 0,
		render(el, { stats }) {
			kicker(el, "New notes came into the world");
			const stop = bigNumber(el, stats.totals.notesBorn, stats.totals.notesBorn === 1 ? "new note" : "new notes");
			const perDay = stats.totals.notesBornPerDay;
			line(el, perDay >= 1 ? `That's ${perDay.toFixed(1)} a day.` : `That's one every ${Math.round(1 / perDay)} days.`);
			return { destroy: stop };
		},
	},
	{
		id: "streak",
		chapter: "habits",
		skip: ({ stats }) => stats.streak.longest < 2,
		render(el, { stats }) {
			const { longest, start, end } = stats.streak;
			kicker(el, "Longest daily-note streak");
			const stop = bigNumber(el, longest, "days in a row");
			el.createDiv({ cls: "vw-flame", text: "🔥" });
			if (start && end) line(el, `${shortDate(start)} to ${shortDate(end)}. ${streakQuip(longest)}`);
			return { destroy: stop };
		},
	},
	{
		id: "writing-hour",
		chapter: "habits",
		skip: ({ stats }) => stats.peakHour === null,
		render(el, { stats }) {
			const h = stats.peakHour ?? 0;
			kicker(el, "Your peak writing hour");
			const label = hourLabel(h);
			const big = el.createDiv({ cls: "vw-big vw-stamp" }).createSpan({ cls: "vw-big-num", text: label });
			// Shrink long labels ("Midnight") to fit, like long numbers do.
			big.style.setProperty("--len", String(Math.max(3, label.length)));
			const chart = el.createDiv({ cls: "vw-hours", attr: { "aria-hidden": "true" } });
			const max = Math.max(...stats.byHour, 1);
			stats.byHour.forEach((n, i) => {
				const bar = chart.createDiv({ cls: i === h ? "vw-hour is-peak" : "vw-hour" });
				bar.style.setProperty("--h", String(Math.max(0.04, n / max)));
				bar.style.setProperty("--i", String(i));
			});
			const axis = el.createDiv({ cls: "vw-hours-axis" });
			for (const t of ["12a", "6a", "12p", "6p", ""]) axis.createSpan({ text: t });
			line(el, hourQuip(h));
		},
	},
	{
		id: "top-note",
		chapter: "hits",
		skip: ({ stats }) => stats.topNotes.length === 0,
		render(el, { stats }) {
			const [first, ...rest] = stats.topNotes;
			kicker(el, "Your #1 note of the year");
			el.createDiv({ cls: "vw-title vw-stamp", text: first.name });
			line(el, `Linked ${fmt(first.count)} ${first.count === 1 ? "time" : "times"}. Your vault's main character.`);
			if (rest.length) {
				const list = el.createEl("ol", { cls: "vw-rank", attr: { start: "2" } });
				for (const r of rest) {
					const li = list.createEl("li");
					li.createSpan({ cls: "vw-rank-name", text: r.name });
					li.createSpan({ cls: "vw-rank-count", text: `${fmt(r.count)} links` });
				}
			}
		},
	},
	{
		id: "top-tags",
		chapter: "hits",
		skip: ({ stats }) => stats.topTags.length === 0,
		render(el, { stats }) {
			kicker(el, stats.topTags.length === 1 ? "Your top genre" : "Your top genres");
			const chips = el.createDiv({ cls: "vw-chips" });
			stats.topTags.slice(0, 3).forEach((t, i) => {
				const chip = chips.createDiv({ cls: "vw-chip", text: `#${t.name}` });
				chip.style.setProperty("--i", String(i));
			});
			const top = stats.topTags[0];
			line(el, `#${top.name} showed up in ${fmt(top.count)} ${top.count === 1 ? "note" : "notes"}.`);
		},
	},
	{
		id: "untitled-club",
		chapter: "roast",
		skip: ({ stats, settings }) => !settings.roasts || stats.roast.untitled < 3,
		render(el, { stats }) {
			kicker(el, "Welcome to the Untitled Club");
			const stop = bigNumber(el, stats.roast.untitled, "notes called “Untitled”");
			line(el, "They have names in their hearts.");
			return { destroy: stop };
		},
	},
	{
		id: "personality",
		chapter: "personality",
		palette: ({ stats }) => {
			const a = ARCHETYPES[stats.personality.primary.id];
			return { label: "The reveal", bg: a.color, bg2: a.color, ink: a.ink, accent: "#FFFFFF" };
		},
		render(el, { stats }) {
			const { primary, secondary } = stats.personality;
			const a = ARCHETYPES[primary.id];
			const b = ARCHETYPES[secondary.id];
			el.addClass("vw-card-personality");
			kicker(el, "Your note personality is…");
			const flip = el.createDiv({ cls: "vw-flip", attr: { "aria-label": "Your note personality, hidden. Tap or press Enter to reveal." } });
			const inner = flip.createDiv({ cls: "vw-flip-inner" });
			const back = inner.createDiv({ cls: "vw-flip-face vw-flip-back" });
			back.createDiv({ cls: "vw-flip-q", text: "?" });
			back.createDiv({ cls: "vw-flip-hint", text: "Tap to reveal" });
			const front = inner.createDiv({ cls: "vw-flip-face vw-flip-front" });
			front.createDiv({ cls: "vw-glyph", text: a.glyph });
			front.createDiv({ cls: "vw-archetype", text: a.name });
			const after = el.createDiv({ cls: "vw-after" });
			line(after, a.tagline, "vw-tagline");
			line(after, `With a hint of ${b.name} ${b.glyph}`, "vw-line vw-hint-of");
			line(after, `Picked ${primary.reason}.`, "vw-why");

			let revealed = false;
			const reveal = () => {
				if (revealed) return false;
				revealed = true;
				el.addClass("is-revealed");
				return true;
			};
			return { onTap: reveal };
		},
	},
	{
		id: "outro",
		chapter: "outro",
		render(el, { stats }) {
			el.addClass("vw-card-intro");
			kicker(el, "That's a wrap");
			el.createDiv({ cls: "vw-title", text: `See you in ${stats.year + 1}.` });
			line(el, "More cards, badges and image export are on the way.");
		},
	},
];

export function visibleCards(ctx: CardCtx): CardDef[] {
	return CARDS.filter((c) => !c.skip?.(ctx));
}
