/**
 * Design preview: renders every card with sample stats in a plain browser.
 * `npm run preview` builds it; open scripts/preview/index.html.
 */
import "./shim";
import type { VaultWrappedSettings } from "../../src/settings";
import type { ArchetypeId, VaultStats } from "../../src/stats/types";
import { CARDS, CHAPTERS } from "../../src/viewer/cards";
import { ARCHETYPES } from "../../src/viewer/copy";

const params = new URLSearchParams(location.search);
const archetype = (params.get("archetype") ?? "midnight-thinker") as ArchetypeId;

const stats: VaultStats = {
	year: 2026,
	generatedAt: Date.now(),
	totals: { notes: 2140, notesBorn: 612, notesBornPerDay: 1.7, wordsThisYear: 184203, vaultBytes: 38e6, attachments: 1204, pastedImages: 980 },
	streak: { longest: 47, start: "2026-02-03", end: "2026-03-21", dailyNotesThisYear: 201 },
	byHour: [8, 4, 2, 1, 0, 0, 1, 3, 9, 14, 18, 15, 10, 12, 16, 14, 13, 11, 15, 22, 28, 35, 44, 51],
	byWeekday: [90, 80, 85, 88, 92, 70, 107],
	byMonth: [40, 52, 61, 48, 44, 39, 30, 35, 50, 77, 70, 66],
	peakHour: 23,
	peakWeekday: 0,
	peakMonth: 9,
	activeDays: 240,
	bigDay: { date: "2026-03-03", words: 4212 },
	topNotes: [
		{ key: "Project Ideas.md", name: "Project Ideas", count: 86 },
		{ key: "Reading list.md", name: "Reading list", count: 41 },
		{ key: "Rust.md", name: "Learn Rust", count: 33 },
		{ key: "Weekly review.md", name: "Weekly review", count: 29 },
		{ key: "Garden.md", name: "Garden plans", count: 17 },
	],
	topTags: [
		{ key: "work", name: "work", count: 212 },
		{ key: "books", name: "books", count: 98 },
		{ key: "daily", name: "daily", count: 77 },
	],
	topFolders: [],
	topEmoji: [],
	roast: { untitled: 14, orphans: 203, openTasks: 389, doneTasks: 1200, deadLinks: 57, longest: null, shortest: null, lateNight: 48 },
	personality: {
		primary: { id: archetype, score: 0.9, reason: "because 41% of your notes were written after 10 PM" },
		secondary: { id: "link-weaver", score: 0.6, reason: "" },
		all: [],
	},
};

const settings: VaultWrappedSettings = { excludedFolders: [], hideTitlesInExports: true, roasts: true, format: "story", ribbonAllYear: false };
const ctx = { stats, settings };
const grid = document.getElementById("grid")!;
const variants = [...CARDS.filter((c) => c.id !== "empty"), CARDS.find((c) => c.id === "personality")!];
variants.forEach((def, n) => {
	const revealed = def.id === "personality" && n === variants.length - 1;
	const stage = document.createElement("div");
	stage.className = "vw-stage";
	grid.appendChild(stage);
	const palette = def.palette?.(ctx) ?? CHAPTERS[def.chapter as keyof typeof CHAPTERS];
	const card = stage.createDiv({ cls: `vw-card vw-card-${def.id}` });
	for (const [k, v] of Object.entries({ bg: palette.bg, bg2: palette.bg2, ink: palette.ink, accent: palette.accent })) card.style.setProperty(`--vw-${k}`, v);
	if (def.chapter !== "intro" && def.chapter !== "outro") card.createDiv({ cls: "vw-chapter", text: palette.label });
	const body = card.createDiv({ cls: "vw-body" });
	const mounted = def.render(body, ctx);
	if (revealed) {
		mounted?.onTap?.();
		card.addClass("is-revealed");
	}
	card.createDiv({ cls: "vw-footer", text: "Vault Wrapped for Obsidian" });
});

const picker = document.getElementById("archetype") as HTMLSelectElement;
for (const [id, a] of Object.entries(ARCHETYPES)) picker.add(new Option(a.name, id, false, id === archetype));
picker.onchange = () => (location.search = `?archetype=${picker.value}`);
