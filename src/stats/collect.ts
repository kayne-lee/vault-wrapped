import { App, getAllTags, moment, TFile, type CachedMetadata } from "obsidian";

/** The bit of moment we use, typed here so type checks don't depend on how moment's own types resolve. */
interface ParsedDate {
	isValid(): boolean;
	valueOf(): number;
	format(format: string): string;
}
const parseDate = moment as unknown as (input: string | number, format?: string, strict?: boolean) => ParsedDate;
import { resolveCreated } from "./dates";
import { countEmoji, countWords, hasCodeOrMath } from "./text";
import type { AttachmentRecord, NoteRecord, VaultInput } from "./types";

const ATTACHMENT_EXT = new Set(["png", "jpg", "jpeg", "gif", "webp", "svg", "bmp", "heic", "pdf", "mp3", "m4a", "wav", "webm", "mp4", "mov"]);
const CREATED_KEYS = ["created", "date created", "created_at", "createdAt", "creation date"];
const BATCH = 100;

export type Progress = (done: number, total: number) => void;

/** Loosely-typed peeks at other plugins' settings to find the daily note format. */
interface AppInternals {
	internalPlugins?: { getPluginById?: (id: string) => { instance?: { options?: { format?: string } } } | undefined };
	plugins?: { getPlugin?: (id: string) => { settings?: { daily?: { format?: string } } } | null };
}

export function dailyNoteFormat(app: App): string {
	const a = app as unknown as AppInternals;
	const periodic = a.plugins?.getPlugin?.("periodic-notes")?.settings?.daily?.format;
	const core = a.internalPlugins?.getPluginById?.("daily-notes")?.instance?.options?.format;
	return (periodic || core || "YYYY-MM-DD").split("/").pop() || "YYYY-MM-DD";
}

function isExcluded(path: string, excluded: string[]): boolean {
	return excluded.some((f) => path === f || path.startsWith(`${f}/`));
}

/** The raw frontmatter `created` value and its parsed time, if there is a usable one. */
function frontmatterCreated(cache: CachedMetadata | null): { raw: string; ms: number } | null {
	const fm = cache?.frontmatter;
	if (!fm) return null;
	for (const k of CREATED_KEYS) {
		const v: unknown = fm[k];
		if (typeof v !== "string" && typeof v !== "number") continue;
		const m = parseDate(v);
		if (m.isValid() && m.valueOf() <= Date.now()) return { raw: String(v), ms: m.valueOf() };
	}
	return null;
}

function tasks(cache: CachedMetadata | null): { open: number; done: number } {
	let open = 0;
	let done = 0;
	for (const li of cache?.listItems ?? []) {
		if (li.task === " ") open++;
		else if (li.task === "x" || li.task === "X") done++;
	}
	return { open, done };
}

const yieldToUi = () => new Promise<void>((r) => window.setTimeout(r, 0));

/** Reads every non-excluded note in batches so the UI keeps breathing. */
export async function collectVault(app: App, excludedFolders: string[], onProgress?: Progress): Promise<VaultInput> {
	const { vault } = app;
	const files = vault.getMarkdownFiles().filter((f) => !isExcluded(f.path, excludedFolders));
	const format = dailyNoteFormat(app);
	const notes: NoteRecord[] = [];

	for (let i = 0; i < files.length; i += BATCH) {
		const batch = files.slice(i, i + BATCH);
		const records = await Promise.all(batch.map((f) => readNote(app, f, format, excludedFolders)));
		notes.push(...records);
		onProgress?.(Math.min(i + BATCH, files.length), files.length);
		await yieldToUi();
	}

	const attachments: AttachmentRecord[] = vault
		.getFiles()
		.filter((f) => ATTACHMENT_EXT.has(f.extension.toLowerCase()) && !isExcluded(f.path, excludedFolders))
		.map((f) => ({ path: f.path, basename: f.basename, ctime: f.stat.ctime, size: f.stat.size }));

	return { notes, attachments };
}

async function readNote(app: App, file: TFile, dailyFormat: string, excluded: string[]): Promise<NoteRecord> {
	const cache = app.metadataCache.getFileCache(file);
	const text = await app.vault.cachedRead(file);
	const resolved = app.metadataCache.resolvedLinks[file.path] ?? {};
	const unresolved = app.metadataCache.unresolvedLinks[file.path] ?? {};
	const links: Record<string, number> = {};
	for (const [target, n] of Object.entries(resolved)) {
		if (target.endsWith(".md") && !isExcluded(target, excluded)) links[target] = n;
	}
	const daily = parseDate(file.basename, dailyFormat, true);
	const t = tasks(cache);
	const fm = frontmatterCreated(cache);
	const created = resolveCreated(fm?.raw ?? null, fm?.ms ?? null, file.stat.ctime);

	return {
		path: file.path,
		basename: file.basename,
		folder: file.parent?.path === "/" ? "" : (file.parent?.path ?? ""),
		ctime: created.ctime,
		timeKnown: created.timeKnown,
		mtime: file.stat.mtime,
		size: file.stat.size,
		words: countWords(text),
		links,
		unresolvedLinks: Object.values(unresolved).reduce((s, n) => s + n, 0),
		tags: (cache ? (getAllTags(cache) ?? []) : []).map((t) => t.replace(/^#/, "").toLowerCase()),
		openTasks: t.open,
		doneTasks: t.done,
		headings: cache?.headings?.length ?? 0,
		hasCodeOrMath: hasCodeOrMath(text),
		dailyDate: daily.isValid() ? daily.format("YYYY-MM-DD") : null,
		emoji: countEmoji(text),
	};
}
