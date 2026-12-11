import { Modal } from "obsidian";
import type VaultWrappedPlugin from "../main";
import type { VaultStats } from "../stats/types";
import { CHAPTERS, visibleCards, type CardCtx, type CardDef, type Chapter, type MountedCard } from "./cards";

/** Full-screen, story-style viewer: one card at a time, tap or arrow keys to move. */
export class WrappedModal extends Modal {
	private cards: CardDef[] = [];
	private index = 0;
	private ctx!: CardCtx;
	private stage!: HTMLElement;
	private bars!: HTMLElement;
	private mounted: MountedCard | void = undefined;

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

		this.ctx = { stats, settings: this.plugin.settings };
		this.cards = visibleCards(this.ctx);
		this.stage.empty();
		this.bars = this.stage.createDiv({ cls: "vw-bars" });
		this.cards.forEach(() => this.bars.createDiv({ cls: "vw-bar" }).createDiv({ cls: "vw-bar-fill" }));
		this.stage.addEventListener("click", (e) => this.onClick(e));
		this.scope.register([], "ArrowRight", () => (this.next(), false));
		this.scope.register([], " ", () => (this.next(), false));
		this.scope.register([], "Enter", () => (this.next(), false));
		this.scope.register([], "ArrowLeft", () => (this.prev(), false));
		this.show(0);
	}

	onClose() {
		this.mounted?.destroy?.();
		this.contentEl.empty();
	}

	private renderLoading() {
		const card = this.stage.createDiv({ cls: "vw-card vw-loading" });
		this.paint(card, CHAPTERS.intro);
		card.createDiv({ cls: "vw-loading-dots", attr: { "aria-hidden": "true" } }).append(
			createSpan(),
			createSpan(),
			createSpan(),
		);
		card.createDiv({ cls: "vw-line", text: "Reading your vault…" });
		card.createDiv({ cls: "vw-hint vw-loading-count" });
	}

	private setLoading(done: number, total: number) {
		this.stage.querySelector(".vw-loading-count")?.setText(`${done.toLocaleString()} of ${total.toLocaleString()} notes`);
	}

	private onClick(e: MouseEvent) {
		if ((e.target as HTMLElement).closest(".vw-bars")) return;
		if (this.mounted?.onTap?.()) return;
		const { left, width } = this.stage.getBoundingClientRect();
		if (e.clientX - left < width * 0.3) this.prev();
		else this.next();
	}

	private next() {
		if (this.mounted?.onTap?.()) return;
		if (this.index < this.cards.length - 1) this.show(this.index + 1);
		else this.close();
	}

	private prev() {
		if (this.index > 0) this.show(this.index - 1);
	}

	private paint(el: HTMLElement, p: Chapter) {
		el.style.setProperty("--vw-bg", p.bg);
		el.style.setProperty("--vw-bg2", p.bg2);
		el.style.setProperty("--vw-ink", p.ink);
		el.style.setProperty("--vw-accent", p.accent);
	}

	private show(i: number) {
		this.mounted?.destroy?.();
		this.stage.querySelector(".vw-card")?.remove();
		this.index = i;
		const def = this.cards[i];
		const palette = def.palette?.(this.ctx) ?? CHAPTERS[def.chapter as keyof typeof CHAPTERS];

		Array.from(this.bars.children).forEach((bar, j) => {
			bar.toggleClass("is-done", j < i);
			bar.toggleClass("is-current", j === i);
		});

		const card = this.stage.createDiv({ cls: `vw-card vw-card-${def.id}` });
		this.paint(card, palette);
		this.stage.style.setProperty("--vw-ink", palette.ink);
		if (def.chapter !== "intro" && def.chapter !== "outro") card.createDiv({ cls: "vw-chapter", text: palette.label });
		const body = card.createDiv({ cls: "vw-body" });
		this.mounted = def.render(body, this.ctx);
		if (this.mounted?.onTap) {
			// Card-level reveals live on the body; keep the state class on the card too.
			const tap = this.mounted.onTap;
			this.mounted.onTap = () => {
				const swallowed = tap();
				if (swallowed) card.addClass("is-revealed");
				return swallowed;
			};
		}
		card.createDiv({ cls: "vw-footer", text: "Vault Wrapped for Obsidian" });
	}
}
