export const reducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

/** Counts an element's text up to `to`, easing out. Returns a cancel function. */
export function countUp(el: HTMLElement, to: number, format: (n: number) => string, ms = 1200): () => void {
	if (reducedMotion() || to === 0) {
		el.setText(format(to));
		return () => {};
	}
	let raf = 0;
	const start = performance.now();
	const tick = (now: number) => {
		const t = Math.min(1, (now - start) / ms);
		const eased = 1 - Math.pow(1 - t, 4);
		el.setText(format(to * eased));
		if (t < 1) raf = window.requestAnimationFrame(tick);
	};
	raf = window.requestAnimationFrame(tick);
	return () => window.cancelAnimationFrame(raf);
}
