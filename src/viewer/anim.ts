let staticMode = false;

/**
 * While rendering a card for export everything is drawn in its final state:
 * numbers at their end value, reveals revealed, no confetti.
 */
export function withStatic<T>(fn: () => T): T {
	staticMode = true;
	try {
		return fn();
	} finally {
		staticMode = false;
	}
}

export const isStatic = () => staticMode;

export const reducedMotion = () => staticMode || (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);

/** Counts an element's text up to `to`, easing out, then calls `onDone`. Returns a cancel function. */
export function countUp(
	el: HTMLElement,
	to: number,
	format: (n: number) => string,
	opts: { ms?: number; delay?: number; onDone?: () => void } = {},
): () => void {
	const { ms = 1300, delay = 0, onDone } = opts;
	if (reducedMotion() || to === 0) {
		el.setText(format(to));
		onDone?.();
		return () => {};
	}
	el.setText(format(0));
	let raf = 0;
	let start = 0;
	const tick = (now: number) => {
		if (!start) start = now;
		const t = Math.min(1, (now - start) / ms);
		const eased = 1 - Math.pow(1 - t, 4);
		el.setText(format(to * eased));
		if (t < 1) raf = window.requestAnimationFrame(tick);
		else onDone?.();
	};
	const timer = window.setTimeout(() => (raf = window.requestAnimationFrame(tick)), delay);
	return () => {
		window.clearTimeout(timer);
		window.cancelAnimationFrame(raf);
	};
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);

/**
 * Paper confetti, made of plain spans animated with CSS. "burst" pops out from
 * a point (x/y in % of the card); "rain" falls from the top edge.
 */
export function confetti(card: HTMLElement, opts: { colors: string[]; mode?: "burst" | "rain"; x?: number; y?: number; count?: number }) {
	if (reducedMotion()) return;
	const { colors, mode = "burst", x = 50, y = 50, count = mode === "rain" ? 70 : 42 } = opts;
	const layer = card.createDiv({ cls: `vw-confetti vw-confetti-${mode}`, attr: { "aria-hidden": "true" } });
	let longest = 0;
	for (let i = 0; i < count; i++) {
		const p = layer.createSpan({ cls: `vw-confetto vw-shape-${i % 3}` });
		const s = p.style;
		s.setProperty("--c", colors[i % colors.length]);
		s.setProperty("--r", `${rand(-540, 540)}deg`);
		s.setProperty("--sz", `${rand(0.9, 1.8)}cqh`);
		const dur = mode === "rain" ? rand(2200, 3600) : rand(1100, 1700);
		const delay = mode === "rain" ? rand(0, 1800) : rand(0, 80);
		s.setProperty("--t", `${dur}ms`);
		s.setProperty("--delay", `${delay}ms`);
		longest = Math.max(longest, dur + delay);
		if (mode === "rain") {
			s.left = `${rand(0, 100)}%`;
			s.setProperty("--sway", `${rand(-12, 12)}cqw`);
		} else {
			const a = rand(0, Math.PI * 2);
			const d = rand(14, 42);
			s.left = `${x}%`;
			s.top = `${y}%`;
			s.setProperty("--dx", `${Math.cos(a) * d}cqw`);
			s.setProperty("--dy", `${Math.sin(a) * d - 12}cqh`);
		}
	}
	window.setTimeout(() => layer.remove(), longest + 200);
}

/** Bursts confetti from the middle of `target`, relative to its card. */
export function burstFrom(target: HTMLElement, colors: string[], count = 26) {
	const card = target.closest<HTMLElement>(".vw-card");
	if (!card) return;
	const c = card.getBoundingClientRect();
	const t = target.getBoundingClientRect();
	if (!c.width || !c.height) return;
	confetti(card, {
		colors,
		count,
		x: ((t.left + t.width / 2 - c.left) / c.width) * 100,
		y: ((t.top + t.height / 2 - c.top) / c.height) * 100,
	});
}
