import { App, PluginSettingTab, Setting } from "obsidian";
import type VaultWrappedPlugin from "./main";

export type CardFormat = "story" | "feed";

export interface VaultWrappedSettings {
	/** Folder paths left out of every stat, e.g. "Personal". */
	excludedFolders: string[];
	/** Replace note titles with generic labels in exported images. */
	hideTitlesInExports: boolean;
	/** Show the teasing "roast" chapter. */
	roasts: boolean;
	/** 1080×1920 (stories) or 1080×1350 (X / Instagram feed). */
	format: CardFormat;
	/** Show the ribbon icon all year, not just in December and January. */
	ribbonAllYear: boolean;
}

export const DEFAULT_SETTINGS: VaultWrappedSettings = {
	excludedFolders: [],
	hideTitlesInExports: true,
	roasts: true,
	format: "story",
	ribbonAllYear: false,
};

export class VaultWrappedSettingTab extends PluginSettingTab {
	constructor(app: App, private plugin: VaultWrappedPlugin) {
		super(app, plugin);
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();
		const s = this.plugin.settings;

		new Setting(containerEl)
			.setName("Excluded folders")
			.setDesc("One folder per line. Notes in these folders are left out of every stat.")
			.addTextArea((ta) =>
				ta
					.setPlaceholder("Personal\nJournal/private")
					.setValue(s.excludedFolders.join("\n"))
					.onChange(async (v) => {
						s.excludedFolders = v
							.split("\n")
							.map((l) => l.trim().replace(/^\/+|\/+$/g, ""))
							.filter(Boolean);
						await this.plugin.saveSettings();
					}),
			);

		new Setting(containerEl)
			.setName("Hide note titles in exported images")
			.setDesc('Titles become generic labels such as "a note in work/". Recommended before posting.')
			.addToggle((t) =>
				t.setValue(s.hideTitlesInExports).onChange(async (v) => {
					s.hideTitlesInExports = v;
					await this.plugin.saveSettings();
				}),
			);

		new Setting(containerEl)
			.setName("Roasts")
			.setDesc("Include the cards that gently tease you about untitled notes, orphans and unchecked tasks.")
			.addToggle((t) =>
				t.setValue(s.roasts).onChange(async (v) => {
					s.roasts = v;
					await this.plugin.saveSettings();
				}),
			);

		new Setting(containerEl)
			.setName("Image format")
			.setDesc("Size of exported cards.")
			.addDropdown((d) =>
				d
					.addOption("story", "Story, 1080×1920")
					.addOption("feed", "Feed post, 1080×1350")
					.setValue(s.format)
					.onChange(async (v) => {
						s.format = v as CardFormat;
						await this.plugin.saveSettings();
					}),
			);

		new Setting(containerEl)
			.setName("Show ribbon icon all year")
			.setDesc("By default the icon only appears in December and January.")
			.addToggle((t) =>
				t.setValue(s.ribbonAllYear).onChange(async (v) => {
					s.ribbonAllYear = v;
					await this.plugin.saveSettings();
					this.plugin.refreshRibbon();
				}),
			);
	}
}
