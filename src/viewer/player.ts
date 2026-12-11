import { CHAPTERS, visibleCards, type CardCtx, type CardDef, type Chapter, type MountedCard } from "./cards";

export function paletteFor(def: CardDef, ctx: CardCtx): Chapter {
	return def.palette?.(ctx) ?? CHAPTERS[def.chapter as keyof typeof CHAPTERS];
}

function paint(el: HTMLElement, p: Chapter) {
	el.style.setProperty("--vw-bg", p.bg);
	el.style.setProperty("--vw-bg2", p.bg2);
	el.style.setProperty("--vw-ink", p.ink);
	el.style.setProperty("--vw-accent", p.accent);
}

/**
 * Renders one card into `stage`: background shapes, chapter label, body,
 * footer. Body children get a stagger index so they rise in one after another.
 * Shared by the viewer and the design preview.
 */
export function mountCard(stage: HTMLElement, def: CardDef, ctx: CardCtx): { card: HTMLElement; mounted: MountedCard | void } {
	const palette = paletteFor(def, ctx);
	const card = stage.createDiv({ cls: `vw-card vw-card-${def.id}` });
	paint(card, palette);

	const deco = card.createDiv({ cls: "vw-deco", attr: { "aria-hidden": "true" } });
	deco.createDiv({ cls: "vw-blob vw-blob-a" });
	deco.createDiv({ cls: "vw-blob vw-blob-b" });
	for (const [i, glyph] of (palette.doodles ?? []).entries()) {
		deco.createSpan({ cls: `vw-doodle vw-doodle-${i}`, text: glyph });
	}

	if (def.chapter !== "intro" && def.chapter !== "outro") card.createDiv({ cls: "vw-chapter vw-in", text: palette.label });
	const body = card.createDiv({ cls: "vw-body" });
	const mounted = def.render(body, ctx);
	Array.from(body.children).forEach((child, n) => {
		// Floating props and the personality's hidden text run their own animations.
		if (!(child instanceof HTMLElement) || child.classList.contains("vw-float") || child.classList.contains("vw-after")) return;
		child.addClass("vw-in");
		child.style.setProperty("--d", String(n));
	});
	card.createDiv({ cls: "vw-footer", text: "Vault Wrapped for Obsidian" });
	return { card, mounted };
}

/**
 * The story: progress bars, tap/keyboard navigation and card-to-card
 * transitions. A new chapter wipes in as a circle from where you tapped;
 * cards within a chapter slide.
 */
export class StoryPlayer {
	private cards: CardDef[];
	private index = -1;
	private current: { card: HTMLElement; mounted: MountedCard | void } | null = null;
	private bars: HTMLElement;
	private onClick = (e: MouseEvent) => this.handleClick(e);

	constructor(
		private stage: HTMLElement,
		private ctx: CardCtx,
		private onEnd: () => void,
		private onChange?: (def: CardDef, index: number) => void,
	) {
		this.cards = visibleCards(ctx);
		this.bars = stage.createDiv({ cls: "vw-bars" });
		this.cards.forEach(() => this.bars.createDiv({ cls: "vw-bar" }).createDiv({ cls: "vw-bar-fill" }));
		stage.addEventListener("click", this.onClick);
		this.show(0, 1);
	}

	get currentCard(): CardDef {
		return this.cards[this.index];
	}

	get currentIndex(): number {
		return this.index;
	}

	get allCards(): CardDef[] {
		return this.cards;
	}

	destroy() {
		this.stage.removeEventListener("click", this.onClick);
		this.current?.mounted?.destroy?.();
	}

	/** Jumps straight to a card, e.g. for the demo recording. */
	goTo(index: number) {
		if (index >= 0 && index < this.cards.length && index !== this.index) this.show(index, index > this.index ? 1 : -1);
	}

	next(origin?: { x: number; y: number }) {
		if (this.current?.mounted?.onTap?.()) return;
		if (this.index < this.cards.length - 1) this.show(this.index + 1, 1, origin);
		else this.onEnd();
	}

	prev(origin?: { x: number; y: number }) {
		if (this.index > 0) this.show(this.index - 1, -1, origin);
	}

	private handleClick(e: MouseEvent) {
		if ((e.target as HTMLElement).closest(".vw-bars")) return;
		const r = this.stage.getBoundingClientRect();
		const origin = { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
		if (origin.x < 30) this.prev(origin);
		else this.next(origin);
	}

	private show(i: number, dir: 1 | -1, origin = { x: dir > 0 ? 85 : 15, y: 60 }) {
		const prevDef = this.cards[this.index];
		const old = this.current;
		old?.mounted?.destroy?.();
		this.index = i;
		const def = this.cards[i];

		Array.from(this.bars.children).forEach((bar, j) => {
			bar.toggleClass("is-done", j < i);
			bar.toggleClass("is-current", j === i);
		});

		this.current = mountCard(this.stage, def, this.ctx);
		this.onChange?.(def, i);
		const { card } = this.current;
		this.stage.style.setProperty("--vw-ink", paletteFor(def, this.ctx).ink);

		if (!old) {
			card.addClass("vw-enter-first");
			return;
		}
		const newChapter = prevDef?.chapter !== def.chapter;
		if (newChapter) {
			card.style.setProperty("--ox", `${origin.x}%`);
			card.style.setProperty("--oy", `${origin.y}%`);
			card.addClass("vw-enter-wipe");
			old.card.addClass("vw-leave-under");
		} else {
			card.addClass(dir > 0 ? "vw-enter-next" : "vw-enter-prev");
			old.card.addClass(dir > 0 ? "vw-leave-next" : "vw-leave-prev");
		}
		old.card.addClass("is-leaving");
		window.setTimeout(() => old.card.remove(), newChapter ? 750 : 450);
	}
}
