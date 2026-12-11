import { Modal, Plugin } from "obsidian";
import { DEFAULT_SETTINGS, VaultWrappedSettingTab, type VaultWrappedSettings } from "./settings";
import { isWrappedSeason, wrappedYear } from "./year";

export default class VaultWrappedPlugin extends Plugin {
	settings!: VaultWrappedSettings;
	private ribbonEl: HTMLElement | null = null;

	async onload() {
		await this.loadSettings();

		this.addCommand({
			id: "open",
			name: `Open my ${wrappedYear()} Wrapped`,
			callback: () => this.openWrapped(),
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
