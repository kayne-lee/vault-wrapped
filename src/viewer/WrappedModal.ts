import { Modal, Notice, setIcon } from "obsidian";
import type VaultWrappedPlugin from "../main";
import { copyCard, exportCtx, saveCard, saveImage } from "../share";
import type { VaultStats } from "../stats/types";
import type { CardCtx } from "./cards";
import { sharePost } from "./copy";
import { copyImage, renderCardImage } from "./export";
import { mountCard, StoryPlayer } from "./player";

/** Full-screen, story-style viewer: one card at a time, tap or arrow keys to move. */
export class WrappedModal extends Modal {
	private stage!: HTMLElement;
	private player: StoryPlayer | null = null;
	private ctx: CardCtx | null = null;
	private shareBtn: HTMLButtonElement | null = null;
	private busy = false;

	constructor(private plugin: VaultWrappedPlugin, private year: number) {
		super(plugin.app);
	}

	async onOpen() {
		this.containerEl.addClass("vw-container");
		this.modalEl.addClass("vw-modal");
		this.contentEl.addClass("vw-content");
		this.stage = this.contentEl.createDiv({ cls: `vw-stage vw-format-${this.plugin.settings.format}` });
		this.renderLoading();

		let stats: VaultStats;
		try {
			stats = await this.plugin.stats.get(this.year, (done, total) => this.setLoading(done, total));
		} catch (e) {
			console.error("[vault-wrapped]", e);
			this.stage.empty();
			this.stage.createDiv({ cls: "vw-card vw-error", text: "Couldn't read your vault. Check the developer console for details, then try again." });
			return;
		}

		this.stage.empty();
		this.ctx = { stats, settings: this.plugin.settings };
		this.renderActions();
		this.player = new StoryPlayer(this.stage, this.ctx, () => this.close(), (def) => {
			this.shareBtn?.toggleClass("is-hidden", def.id !== "summary");
		});
		const next = () => (this.player?.next(), false);
		this.scope.register([], "ArrowRight", next);
		this.scope.register([], " ", next);
		this.scope.register([], "Enter", next);
		this.scope.register([], "ArrowLeft", () => (this.player?.prev(), false));
	}

	onClose() {
		this.player?.destroy();
		this.contentEl.empty();
	}

	/** Save / copy / share buttons and the privacy toggle, under the card. */
	private renderActions() {
		const bar = this.contentEl.createDiv({ cls: "vw-actions" });
		const button = (icon: string, label: string, run: () => Promise<void>, cls = "") => {
			const b = bar.createEl("button", { cls: `vw-action ${cls}` });
			setIcon(b.createSpan({ cls: "vw-action-icon" }), icon);
			b.createSpan({ text: label });
			b.addEventListener("click", (e) => {
				e.stopPropagation();
				void this.run(b, run);
			});
			return b;
		};

		this.shareBtn = button("share-2", "Share on X", () => this.shareOnX(), "vw-action-primary is-hidden");
		button("download", "Save image", async () => {
			const { ctx, player } = this.ready();
			const path = await saveCard(this.app, ctx, player.currentCard, player.currentIndex, this.plugin.settings.format, this.plugin.settings.hideTitlesInExports);
			new Notice(`Saved to ${path}`);
		});
		button("copy", "Copy image", async () => {
			const { ctx, player } = this.ready();
			await copyCard(ctx, player.currentCard, this.plugin.settings.format, this.plugin.settings.hideTitlesInExports);
			new Notice("Image copied");
		});

		const privacy = bar.createEl("label", { cls: "vw-privacy" });
		const box = privacy.createEl("input", { attr: { type: "checkbox" } });
		box.checked = this.plugin.settings.hideTitlesInExports;
		privacy.createSpan({ text: "Hide note titles in images" });
		privacy.addEventListener("click", (e) => e.stopPropagation());
		box.addEventListener("change", () => {
			this.plugin.settings.hideTitlesInExports = box.checked;
			// Saving settings clears the stats cache, which isn't needed for this toggle.
			void this.plugin.saveData(this.plugin.settings);
		});
	}

	/** Copies the summary collage, saves a copy in the vault, and opens an X post draft. */
	private async shareOnX() {
		const { ctx, player } = this.ready();
		const def = player.currentCard;
		const blob = await renderCardImage(def, exportCtx(ctx, this.plugin.settings.hideTitlesInExports), this.plugin.settings.format);
		const path = await saveImage(this.app, ctx.stats.year, "Vault Wrapped summary.png", blob);
		let copied = true;
		try {
			await copyImage(blob);
		} catch {
			copied = false;
		}
		window.open(`https://x.com/intent/post?text=${encodeURIComponent(sharePost(ctx.stats))}`);
		new Notice(copied ? `Image copied. Paste it into your post. (Also saved to ${path})` : `Image saved to ${path}. Attach it to your post.`, 8000);
	}

	private ready() {
		if (!this.ctx || !this.player) throw new Error("Your Wrapped is still loading");
		return { ctx: this.ctx, player: this.player };
	}

	private async run(button: HTMLButtonElement, fn: () => Promise<void>) {
		if (this.busy) return;
		this.busy = true;
		button.addClass("is-busy");
		try {
			await fn();
		} catch (e) {
			console.error("[vault-wrapped]", e);
			new Notice(e instanceof Error ? e.message : "Something went wrong while making the image");
		} finally {
			this.busy = false;
			button.removeClass("is-busy");
		}
	}

	private renderLoading() {
		const { card } = mountCard(this.stage, { id: "loading", chapter: "intro", render: () => {} }, null as never);
		card.addClass("vw-loading");
		const body = card.querySelector<HTMLElement>(".vw-body");
		if (!body) return;
		const dots = body.createDiv({ cls: "vw-loading-dots", attr: { "aria-hidden": "true" } });
		dots.append(createSpan(), createSpan(), createSpan());
		body.createDiv({ cls: "vw-line", text: "Reading your vault…" });
		body.createDiv({ cls: "vw-hint vw-loading-count" });
	}

	private setLoading(done: number, total: number) {
		this.stage.querySelector(".vw-loading-count")?.setText(`${done.toLocaleString()} of ${total.toLocaleString()} notes`);
	}
}
