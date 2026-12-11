/**
 * The page the demo video is recorded from: the real story player with sample
 * stats, full frame, plus an end slide. Driven by scripts/demo/record.mjs.
 */
import "../preview/shim";
import type { VaultWrappedSettings } from "../../src/settings";
import { CARDS } from "../../src/viewer/cards";
import { renderCardImage } from "../../src/viewer/export";
import { StoryPlayer } from "../../src/viewer/player";
import { sampleStats } from "../preview/sample";

const settings: VaultWrappedSettings = { excludedFolders: [], hideTitlesInExports: false, roasts: true, format: "story", ribbonAllYear: false };
const ctx = { stats: sampleStats("midnight-thinker", 23), settings };

const stage = document.getElementById("stage")!;
const player = new StoryPlayer(stage, ctx, () => {});
const indexOf = (id: string) => player.allCards.findIndex((c) => c.id === id);

/** Downscaled PNG of a card for the README, as base64. */
async function cardPng(id: string, scale: number): Promise<string> {
	const def = CARDS.find((c) => c.id === id)!;
	const blob = await renderCardImage(def, ctx, "story");
	const bmp = await createImageBitmap(blob);
	const canvas = document.createElement("canvas");
	canvas.width = Math.round(bmp.width * scale);
	canvas.height = Math.round(bmp.height * scale);
	const g = canvas.getContext("2d")!;
	g.imageSmoothingQuality = "high";
	g.drawImage(bmp, 0, 0, canvas.width, canvas.height);
	const small = await new Promise<Blob>((r) => canvas.toBlob((b) => r(b!), "image/png"));
	const bytes = new Uint8Array(await small.arrayBuffer());
	let bin = "";
	for (const b of bytes) bin += String.fromCharCode(b);
	return btoa(bin);
}

(window as unknown as Record<string, unknown>).demo = {
	goTo: (id: string) => player.goTo(indexOf(id)),
	next: () => player.next(),
	end: () => document.body.classList.add("is-ending"),
	cardPng,
};
