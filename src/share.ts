import { normalizePath, Notice, type App } from "obsidian";
import type { CardFormat } from "./settings";
import type { CardCtx, CardDef } from "./viewer/cards";
import { copyImage, renderCardImage, withHiddenTitles } from "./viewer/export";

/** Applies the "hide titles" privacy setting to a context before exporting. */
export function exportCtx(ctx: CardCtx, hideTitles: boolean): CardCtx {
	return hideTitles ? withHiddenTitles(ctx) : ctx;
}

const fileName = (index: number, def: CardDef) => `${String(index + 1).padStart(2, "0")} ${def.id}.png`;

/** Writes a PNG into "Year in Notes <year>/" in the vault, replacing an older copy. Returns its path. */
export async function saveImage(app: App, year: number, name: string, blob: Blob): Promise<string> {
	const folder = normalizePath(`Year in Notes ${year}`);
	if (!app.vault.getFolderByPath(folder)) await app.vault.createFolder(folder);
	const path = normalizePath(`${folder}/${name}`);
	const data = await blob.arrayBuffer();
	const existing = app.vault.getFileByPath(path);
	if (existing) await app.vault.modifyBinary(existing, data);
	else await app.vault.createBinary(path, data);
	return path;
}

export async function saveCard(app: App, ctx: CardCtx, def: CardDef, index: number, format: CardFormat, hideTitles: boolean): Promise<string> {
	const blob = await renderCardImage(def, exportCtx(ctx, hideTitles), format);
	return saveImage(app, ctx.stats.year, fileName(index, def), blob);
}

export async function copyCard(ctx: CardCtx, def: CardDef, format: CardFormat, hideTitles: boolean): Promise<void> {
	await copyImage(await renderCardImage(def, exportCtx(ctx, hideTitles), format));
}

/** Saves every card in the story as numbered PNGs, e.g. for a thread. */
export async function saveAll(app: App, ctx: CardCtx, cards: CardDef[], format: CardFormat, hideTitles: boolean): Promise<number> {
	const notice = new Notice("Saving your cards…", 0);
	try {
		let n = 0;
		for (const [i, def] of cards.entries()) {
			notice.setMessage(`Saving your cards… ${i + 1} of ${cards.length}`);
			await saveCard(app, ctx, def, i, format, hideTitles);
			n++;
		}
		return n;
	} finally {
		notice.hide();
	}
}
