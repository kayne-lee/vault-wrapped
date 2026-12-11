import { Modal } from "obsidian";
import type VaultWrappedPlugin from "../main";
import type { VaultStats } from "../stats/types";
import { mountCard, StoryPlayer } from "./player";

/** Full-screen, story-style viewer: one card at a time, tap or arrow keys to move. */
export class WrappedModal extends Modal {
	private stage!: HTMLElement;
	private player: StoryPlayer | null = null;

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
		this.player = new StoryPlayer(this.stage, { stats, settings: this.plugin.settings }, () => this.close());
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
