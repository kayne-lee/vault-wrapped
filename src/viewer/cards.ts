import type { YearInNotesSettings } from "../settings";
import type { VaultStats } from "../stats/types";
import { burstFrom, confetti, countUp, isStatic } from "./anim";
import { ARCHETYPES, bookComparison, fmt, hourLabel, hourQuip, shortDate, streakQuip } from "./copy";

export type ChapterId = "intro" | "big" | "habits" | "hits" | "roast" | "personality" | "finale" | "outro";

export interface Chapter {
	label: string;
	bg: string;
	bg2: string;
	ink: string;
	accent: string;
	/** Small shapes that float in the background. */
	doodles?: string[];
}

export const CHAPTERS: Record<Exclude<ChapterId, "personality">, Chapter> = {
	intro: { label: "Year in Notes", bg: "#241F4D", bg2: "#14112E", ink: "#F3F0FF", accent: "#FFD23F", doodles: ["✦", "●", "✶"] },
	big: { label: "The big picture", bg: "#6C3CF0", bg2: "#4320B8", ink: "#FFFFFF", accent: "#FFD23F", doodles: ["✦", "✶", "✦"] },
	habits: { label: "Your habits", bg: "#FF8A2A", bg2: "#F2541B", ink: "#231433", accent: "#FFF3C4", doodles: ["●", "◆", "●"] },
	hits: { label: "Your top hits", bg: "#2BD1BE", bg2: "#0E9C9A", ink: "#062A2C", accent: "#FFD23F", doodles: ["♪", "★", "♫"] },
	roast: { label: "The roast", bg: "#FF5C96", bg2: "#E0307A", ink: "#2A0A1A", accent: "#FFF3C4", doodles: ["?", "!", "✕"] },
	finale: { label: "Year in Notes", bg: "#FFD23F", bg2: "#FFAE1A", ink: "#1A1433", accent: "#FFFFFF", doodles: ["✦", "★", "✶"] },
	outro: { label: "Year in Notes", bg: "#241F4D", bg2: "#14112E", ink: "#F3F0FF", accent: "#FFD23F", doodles: ["✦", "●", "✶"] },
};

/** Confetti colors that read on every chapter background. */
const PARTY = ["#FFD23F", "#FF5C96", "#2BD1BE", "#6C3CF0", "#FF8A2A", "#FFFFFF"];

export interface CardCtx {
	stats: VaultStats;
	settings: YearInNotesSettings;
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

/** Delay before a body child at stagger index `d` appears; matches .vw-in in styles.css. */
const appearAt = (d: number) => 180 + d * 110;

/** The chunky number: counts up, then lands with a punch and a little confetti pop. */
function bigNumber(el: HTMLElement, value: number, unit: string, opts: { estimate?: string; format?: (n: number) => string; burst?: boolean } = {}) {
	const format = opts.format ?? fmt;
	const index = el.children.length;
	const wrap = el.createDiv({ cls: "vw-big" });
	const num = wrap.createSpan({ cls: "vw-big-num", text: format(0) });
	num.style.setProperty("--len", String(Math.max(3, format(value).length)));
	if (opts.estimate) {
		const est = wrap.createSpan({ cls: "vw-estimate", text: "≈" });
		est.setAttr("aria-label", opts.estimate);
		est.setAttr("title", opts.estimate);
	}
	el.createDiv({ cls: "vw-big-unit", text: unit });
	return countUp(num, value, format, {
		delay: appearAt(index) + 150,
		onDone: () => {
			wrap.addClass("is-landed");
			if (opts.burst !== false) burstFrom(num, PARTY, 22);
		},
	});
}

export const CARDS: CardDef[] = [
	{
		id: "intro",
		chapter: "intro",
		render(el, { stats }) {
			el.addClass("vw-card-intro");
			const stickers = el.createDiv({ cls: "vw-float vw-stickers", attr: { "aria-hidden": "true" } });
			for (const s of ["📓", "✨", "🔥", "🧠", "🔗"]) stickers.createSpan({ cls: "vw-sticker", text: s });
			const year = el.createDiv({ cls: "vw-intro-year", attr: { "aria-label": String(stats.year) } });
			[...String(stats.year)].forEach((ch, i) => {
				const d = year.createSpan({ cls: "vw-digit", text: ch });
				d.style.setProperty("--i", String(i));
			});
			line(el, "Your year in notes. Let's see what your vault has been up to.", "vw-line vw-line-lead");
			line(el, "Tap or press → to start", "vw-hint vw-pulse");
		},
	},
	{
		id: "empty",
		chapter: "intro",
		skip: ({ stats }) => stats.totals.notesBorn > 0,
		render(el, { stats }) {
			kicker(el, "Hmm");
			el.createDiv({ cls: "vw-title", text: `No new notes in ${stats.year} yet.` });
			line(el, "Write a few notes and come back. Your year in notes will be waiting.");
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
			const books = el.createDiv({ cls: "vw-float vw-books", attr: { "aria-hidden": "true" } });
			for (let i = 0; i < 5; i++) books.createSpan({ cls: "vw-book", text: "📕" }).style.setProperty("--i", String(i));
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
			// A little rain of pages, one per ~30 notes (capped).
			const pages = el.createDiv({ cls: "vw-float vw-pages", attr: { "aria-hidden": "true" } });
			const n = Math.min(14, Math.max(4, Math.round(stats.totals.notesBorn / 30)));
			for (let i = 0; i < n; i++) {
				const p = pages.createSpan({ cls: "vw-page", text: "📄" });
				p.style.setProperty("--i", String(i));
				p.style.setProperty("--x", `${(i * 37) % 100}%`);
			}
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
			el.createDiv({ cls: "vw-float vw-flame", text: "🔥", attr: { "aria-hidden": "true" } });
			const tiles = el.createDiv({ cls: "vw-tiles", attr: { "aria-hidden": "true" } });
			const shown = Math.min(longest, 56);
			for (let i = 0; i < shown; i++) {
				const t = tiles.createSpan({ cls: i === shown - 1 ? "vw-tile is-last" : "vw-tile" });
				t.style.setProperty("--i", String(i));
			}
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
				if (i === h) {
					// Keep the sun/moon inside the card when the peak is at either end of the day.
					const edge = i <= 1 ? " is-start" : i >= 22 ? " is-end" : "";
					bar.createSpan({ cls: `vw-hour-glyph${edge}`, text: h >= 6 && h < 18 ? "☀️" : "🌙" });
				}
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
			const title = el.createDiv({ cls: "vw-title vw-stamp vw-crowned" });
			title.createSpan({ cls: "vw-crown", text: "👑", attr: { "aria-hidden": "true" } });
			title.createSpan({ text: first.name });
			line(el, `Linked ${fmt(first.count)} ${first.count === 1 ? "time" : "times"}. Your vault's main character.`);
			if (rest.length) {
				const list = el.createEl("ol", { cls: "vw-rank", attr: { start: "2" } });
				rest.forEach((r, i) => {
					const li = list.createEl("li");
					li.style.setProperty("--j", String(i));
					li.createSpan({ cls: "vw-rank-name", text: r.name });
					li.createSpan({ cls: "vw-rank-count", text: `${fmt(r.count)} links` });
				});
			}
			const t = window.setTimeout(() => burstFrom(title, PARTY, 18), 700);
			return { destroy: () => window.clearTimeout(t) };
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
			const ghosts = el.createDiv({ cls: "vw-float vw-ghosts", attr: { "aria-hidden": "true" } });
			["Untitled", "Untitled 2", "Untitled 7", "Untitled 3", "Untitled 12"].forEach((g, i) => {
				ghosts.createSpan({ cls: "vw-ghost", text: g }).style.setProperty("--i", String(i));
			});
			kicker(el, "Welcome to the Untitled Club");
			const stop = bigNumber(el, stats.roast.untitled, "notes called “Untitled”", { burst: false });
			line(el, "They have names in their hearts.");
			return { destroy: stop };
		},
	},
	{
		id: "personality",
		chapter: "personality",
		palette: ({ stats }) => {
			const a = ARCHETYPES[stats.personality.primary.id];
			return { label: "The reveal", bg: a.color, bg2: a.color, ink: a.ink, accent: "#FFFFFF", doodles: ["✦", a.glyph, "✶"] };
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
			line(after, `With a hint of ${b.name}\u00A0${b.glyph}`, "vw-line vw-hint-of");
			line(after, `Picked ${primary.reason}.`, "vw-why");

			if (isStatic()) {
				el.closest(".vw-card")?.addClass("is-revealed");
				return;
			}
			let state: "hidden" | "revealing" | "revealed" = "hidden";
			const timers: number[] = [];
			const reveal = () => {
				if (state !== "hidden") return state === "revealing";
				state = "revealing";
				const card = el.closest<HTMLElement>(".vw-card") ?? el;
				// Drumroll: a quick shake, then the flip, then confetti.
				card.addClass("is-revealing");
				timers.push(
					window.setTimeout(() => {
						card.addClass("is-revealed");
						flip.setAttr("aria-label", `Your note personality: ${a.name}`);
					}, 420),
					window.setTimeout(() => {
						state = "revealed";
						burstFrom(flip, [a.color, "#FFFFFF", "#FFD23F", "#1A1433"], 60);
					}, 820),
				);
				return true;
			};
			return { onTap: reveal, destroy: () => timers.forEach((t) => window.clearTimeout(t)) };
		},
	},
	{
		id: "summary",
		chapter: "finale",
		skip: ({ stats }) => stats.totals.notesBorn === 0,
		render(el, { stats }) {
			const a = ARCHETYPES[stats.personality.primary.id];
			el.addClass("vw-card-summary");
			el.createDiv({ cls: "vw-summary-title", text: `My ${stats.year} in notes` });
			const grid = el.createDiv({ cls: "vw-summary-grid" });
			const tile = (label: string, value: string, cls = "") => {
				const t = grid.createDiv({ cls: `vw-tile-card ${cls}` });
				t.createDiv({ cls: "vw-tile-label", text: label });
				t.createDiv({ cls: "vw-tile-value", text: value });
				return t;
			};
			tile("Words written", fmt(stats.totals.wordsThisYear), "is-grape");
			if (stats.streak.longest >= 2) tile("Longest streak 🔥", `${stats.streak.longest} days`, "is-tangerine");
			else tile("New notes", fmt(stats.totals.notesBorn), "is-tangerine");
			tile("Peak hour", stats.peakHour === null ? "?" : hourLabel(stats.peakHour), "is-lagoon");
			tile("Top tag", stats.topTags[0] ? `#${stats.topTags[0].name}` : "None yet", "is-bubblegum");
			tile("Top note", stats.topNotes[0]?.name ?? "None yet", "is-paper is-wide");
			const p = tile("Note personality", `${a.glyph} ${a.name}`, "is-archetype is-wide");
			p.style.setProperty("--vw-arch", a.color);
			p.style.setProperty("--vw-arch-ink", a.ink);
			Array.from(grid.children).forEach((t, i) => {
				const el = t as HTMLElement;
				el.style.setProperty("--i", String(i));
				el.style.setProperty("--tilt", `${(((i * 3) % 5) - 2) * 0.8}deg`);
			});
		},
	},
	{
		id: "outro",
		chapter: "outro",
		render(el, { stats }) {
			el.addClass("vw-card-intro");
			kicker(el, "That's a wrap");
			el.createDiv({ cls: "vw-title vw-stamp", text: `See you in ${stats.year + 1}.` });
			line(el, "More cards, badges and image export are on the way.");
			const t = window.setTimeout(() => {
				const card = el.closest<HTMLElement>(".vw-card");
				if (card) confetti(card, { colors: PARTY, mode: "rain" });
			}, 300);
			return { destroy: () => window.clearTimeout(t) };
		},
	},
];

export function visibleCards(ctx: CardCtx): CardDef[] {
	return CARDS.filter((c) => !c.skip?.(ctx));
}
