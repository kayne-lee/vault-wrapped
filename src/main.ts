import { Modal, Notice, Plugin } from "obsidian";
import { StatsService } from "./stats/service";
import { DEFAULT_SETTINGS, VaultWrappedSettingTab, type VaultWrappedSettings } from "./settings";
import { isWrappedSeason, wrappedYear } from "./year";

export default class VaultWrappedPlugin extends Plugin {
	settings!: VaultWrappedSettings;
	stats!: StatsService;
	private ribbonEl: HTMLElement | null = null;

	async onload() {
		await this.loadSettings();
		this.stats = new StatsService(this);

		this.addCommand({
			id: "open",
			name: `Open my ${wrappedYear()} Wrapped`,
			callback: () => this.openWrapped(),
		});

		this.addCommand({
			id: "debug-stats",
			name: "Show raw stats (debug)",
			callback: () => new DebugStatsModal(this).open(),
		});

		this.addSettingTab(new VaultWrappedSettingTab(this.app, this));
		this.refreshRibbon();
	}

	refreshRibbon() {
		const show = this.settings.ribbonAllYear || isWrappedSeason();
		if (show && !this.ribbonEl) {
			this.ribbonEl = this.addRibbonIcon("gift", `Open my ${wrappedYear()} Wrapped`, () => this.openWrapped());
		} else if (!show && this.ribbonEl) {
			this.ribbonEl.remove();
			this.ribbonEl = null;
		}
	}

	openWrapped() {
		new PlaceholderModal(this).open();
	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
	}

	async saveSettings() {
		await this.saveData(this.settings);
		this.stats?.invalidate();
	}
}

/** Stand-in until the story viewer lands (roadmap PR 3). */
class PlaceholderModal extends Modal {
	constructor(private plugin: VaultWrappedPlugin) {
		super(plugin.app);
	}

	onOpen() {
		this.titleEl.setText(`Your ${wrappedYear()} Wrapped`);
		this.contentEl.createEl("p", {
			text: `${this.app.vault.getMarkdownFiles().length} notes found. The cards are on their way.`,
		});
	}

	onClose() {
		this.contentEl.empty();
	}
}

/** Dumps the computed stats as JSON so numbers can be sanity-checked against a real vault. */
class DebugStatsModal extends Modal {
	constructor(private plugin: VaultWrappedPlugin) {
		super(plugin.app);
	}

	async onOpen() {
		const year = wrappedYear();
		this.titleEl.setText(`Raw stats for ${year}`);
		const status = this.contentEl.createEl("p", { text: "Reading your vault…" });
		const started = performance.now();
		try {
			const stats = await this.plugin.stats.get(year, (done, total) => status.setText(`Reading your vault… ${done}/${total}`));
			const json = JSON.stringify(stats, null, 2);
			status.setText(`Done in ${Math.round(performance.now() - started)} ms.`);
			const copy = this.contentEl.createEl("button", { text: "Copy JSON" });
			copy.addEventListener("click", () => {
				void navigator.clipboard.writeText(json).then(() => new Notice("Stats copied"));
			});
			const pre = this.contentEl.createEl("pre", { cls: "vault-wrapped-debug" });
			pre.setText(json);
		} catch (e) {
			status.setText(`Something went wrong: ${e instanceof Error ? e.message : String(e)}`);
			console.error("[vault-wrapped]", e);
		}
	}

	onClose() {
		this.contentEl.empty();
	}
}
