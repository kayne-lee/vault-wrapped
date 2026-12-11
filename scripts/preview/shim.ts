/** Just enough of Obsidian's DOM helpers to render cards in a plain browser. */
type Opts = { cls?: string; text?: string; attr?: Record<string, string> };
const P = HTMLElement.prototype as unknown as Record<string, unknown>;
function make(this: HTMLElement, tag: string, o: Opts | string = {}) {
	const opts = typeof o === "string" ? { cls: o } : o;
	const el = document.createElement(tag);
	if (opts.cls) el.className = opts.cls;
	if (opts.text != null) el.textContent = opts.text;
	for (const [k, v] of Object.entries(opts.attr ?? {})) el.setAttribute(k, v);
	this?.appendChild?.(el);
	return el;
}
P.createEl = make;
P.createDiv = function (this: HTMLElement, o?: Opts) { return make.call(this, "div", o); };
P.createSpan = function (this: HTMLElement, o?: Opts) { return make.call(this, "span", o); };
P.setText = function (this: HTMLElement, t: string) { this.textContent = t; };
P.addClass = function (this: HTMLElement, c: string) { this.classList.add(c); };
P.toggleClass = function (this: HTMLElement, c: string, on: boolean) { this.classList.toggle(c, on); };
P.setAttr = function (this: HTMLElement, k: string, v: string) { this.setAttribute(k, v); };
P.removeClass = function (this: HTMLElement, c: string) { this.classList.remove(c); };
(Node.prototype as unknown as Record<string, unknown>).instanceOf = function (this: Node, t: new () => unknown) { return this instanceof t; };
P.empty = function (this: HTMLElement) { this.replaceChildren(); };
(window as unknown as Record<string, unknown>).createSpan = () => document.createElement("span");
