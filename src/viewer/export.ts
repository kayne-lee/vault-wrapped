import { toBlob } from "html-to-image";
import type { CardFormat } from "../settings";
import { withStatic } from "./anim";
import type { CardCtx, CardDef } from "./cards";
import { mountCard } from "./player";

export { genericNoteLabel, withHiddenTitles } from "./privacy";

export const FORMAT_SIZE: Record<CardFormat, [number, number]> = {
	story: [1080, 1920],
	feed: [1080, 1350],
};

const nextFrame = () => new Promise<void>((r) => window.requestAnimationFrame(() => r()));

/**
 * Draws one card, in its final (non-animated) state, to a PNG at full export
 * size. Rendering happens off screen and entirely on this machine.
 */
export async function renderCardImage(def: CardDef, ctx: CardCtx, format: CardFormat): Promise<Blob> {
	const [width, height] = FORMAT_SIZE[format];
	const host = document.body.createDiv({ cls: "vw-export-host" });
	const stage = host.createDiv({ cls: `vw-stage vw-export vw-format-${format}` });
	stage.style.width = `${width}px`;
	stage.style.height = `${height}px`;
	try {
		withStatic(() => mountCard(stage, def, ctx));
		await document.fonts?.ready;
		await nextFrame();
		await nextFrame();
		const blob = await toBlob(stage, { width, height, pixelRatio: 1, skipFonts: true });
		if (!blob) throw new Error("The image came out empty");
		return blob;
	} finally {
		host.remove();
	}
}

/** Puts a PNG on the clipboard. Throws where image copying isn't supported. */
export async function copyImage(blob: Blob): Promise<void> {
	if (typeof ClipboardItem === "undefined" || !navigator.clipboard?.write) {
		throw new Error("Copying images isn't supported here. Use Save image instead.");
	}
	await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
}
