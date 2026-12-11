/**
 * Design preview: renders every card with sample stats in a plain browser.
 * `npm run preview` builds it; open scripts/preview/index.html.
 * ?mode=story (default) plays the real story; ?mode=gallery shows every card;
 * ?hour=0 sets the peak writing hour.
 */
import "./shim";
import type { VaultWrappedSettings } from "../../src/settings";
import type { ArchetypeId, VaultStats } from "../../src/stats/types";
import { CARDS } from "../../src/viewer/cards";
import { renderCardImage, withHiddenTitles } from "../../src/viewer/export";
import { mountCard, StoryPlayer } from "../../src/viewer/player";
import { ARCHETYPES } from "../../src/viewer/copy";

const params = new URLSearchParams(location.search);
const archetype = (params.get("archetype") ?? "midnight-thinker") as ArchetypeId;
const peakHour = Number(params.get("hour") ?? 23);

const stats: VaultStats = {
	year: 2026,
	generatedAt: Date.now(),
	totals: { notes: 2140, notesBorn: 612, notesBornPerDay: 1.7, wordsThisYear: 184203, vaultBytes: 38e6, attachments: 1204, pastedImages: 980 },
	streak: { longest: 47, start: "2026-02-03", end: "2026-03-21", dailyNotesThisYear: 201 },
	byHour: [8, 4, 2, 1, 0, 0, 1, 3, 9, 14, 18, 15, 10, 12, 16, 14, 13, 11, 15, 22, 28, 35, 44, 51].map((n, i) => (i === peakHour ? 60 : n)),
	byWeekday: [90, 80, 85, 88, 92, 70, 107],
	byMonth: [40, 52, 61, 48, 44, 39, 30, 35, 50, 77, 70, 66],
	peakHour: peakHour,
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
const mode = params.get("mode") ?? "story";
const grid = document.getElementById("grid")!;

if (mode === "story") {
	// The real player, full size: click, or use arrow keys / Space / Enter.
	grid.classList.add("is-story");
	const stage = document.createElement("div");
	stage.className = "vw-stage";
	grid.appendChild(stage);
	let player: StoryPlayer;
	const start = () => {
		player?.destroy();
		stage.replaceChildren();
		player = new StoryPlayer(stage, ctx, start);
	};
	start();

	// Export the current card the same way the plugin does, and show the PNG.
	const tools = document.createElement("div");
	tools.className = "tools";
	grid.appendChild(tools);
	const fmt = (params.get("format") ?? "story") as "story" | "feed";
	const btn = document.createElement("button");
	btn.textContent = "Export this card";
	const img = document.createElement("img");
	img.className = "export-out";
	btn.onclick = async () => {
		const exportCtx = params.has("titles") ? ctx : withHiddenTitles(ctx);
		const blob = await renderCardImage(player.currentCard, exportCtx, fmt);
		img.src = URL.createObjectURL(blob);
		img.dataset.size = `${blob.size}`;
	};
	tools.append(btn, img);
	(window as unknown as { player: () => StoryPlayer }).player = () => player;

	window.addEventListener("keydown", (e) => {
		if (e.key === "ArrowRight" || e.key === " " || e.key === "Enter") player.next();
		else if (e.key === "ArrowLeft") player.prev();
		else return;
		e.preventDefault();
	});
} else {
	// Every card at once; click one to replay its animation.
	const variants = [...CARDS.filter((c) => c.id !== "empty"), CARDS.find((c) => c.id === "personality")!];
	variants.forEach((def, n) => {
		const revealed = def.id === "personality" && n === variants.length - 1;
		const stage = document.createElement("div");
		stage.className = "vw-stage";
		grid.appendChild(stage);
		const play = () => {
			stage.replaceChildren();
			const { mounted } = mountCard(stage, def, ctx);
			if (revealed) mounted?.onTap?.();
		};
		stage.addEventListener("click", play);
		play();
	});
}

const picker = document.getElementById("archetype") as HTMLSelectElement;
for (const [id, a] of Object.entries(ARCHETYPES)) picker.add(new Option(a.name, id, false, id === archetype));
picker.onchange = () => {
	params.set("archetype", picker.value);
	location.search = params.toString();
};
