/**
 * Design preview: renders every card with sample stats in a plain browser.
 * `npm run preview` builds it; open scripts/preview/index.html.
 * ?mode=story (default) plays the real story; ?mode=gallery shows every card;
 * ?hour=0 sets the peak writing hour.
 */
import "./shim";
import type { VaultWrappedSettings } from "../../src/settings";
import type { ArchetypeId } from "../../src/stats/types";
import { sampleStats } from "./sample";
import { CARDS } from "../../src/viewer/cards";
import { renderCardImage, withHiddenTitles } from "../../src/viewer/export";
import { mountCard, StoryPlayer } from "../../src/viewer/player";
import { ARCHETYPES } from "../../src/viewer/copy";

const params = new URLSearchParams(location.search);
const archetype = (params.get("archetype") ?? "midnight-thinker") as ArchetypeId;
const peakHour = Number(params.get("hour") ?? 23);

const stats = sampleStats(archetype, peakHour);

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
