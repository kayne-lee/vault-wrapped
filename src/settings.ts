import { App, PluginSettingTab, Setting, type SettingDefinitionItem } from "obsidian";
import type YearInNotesPlugin from "./main";

export type CardFormat = "story" | "feed";

export interface YearInNotesSettings {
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

export const DEFAULT_SETTINGS: YearInNotesSettings = {
	excludedFolders: [],
	hideTitlesInExports: true,
	roasts: true,
	format: "story",
	ribbonAllYear: false,
};

interface Row {
	name: string;
	desc: string;
	aliases?: string[];
	build: (setting: Setting) => void;
}

export class YearInNotesSettingTab extends PluginSettingTab {
	constructor(app: App, private plugin: YearInNotesPlugin) {
		super(app, plugin);
	}

	/** Obsidian 1.13+: rendered from these, and indexed by settings search. */
	getSettingDefinitions(): SettingDefinitionItem[] {
		return this.rows().map((r) => ({ name: r.name, desc: r.desc, aliases: r.aliases, render: (setting: Setting) => r.build(setting) }));
	}

	/** Older Obsidian (1.5.7 to 1.12) renders the same rows here. */
	display(): void {
		const { containerEl } = this;
		containerEl.empty();
		for (const r of this.rows()) r.build(new Setting(containerEl).setName(r.name).setDesc(r.desc));
	}

	private rows(): Row[] {
		const s = this.plugin.settings;
		const save = () => this.plugin.saveSettings();
		return [
			{
				name: "Excluded folders",
				desc: "One folder per line. Notes in these folders are left out of every stat.",
				aliases: ["exclude", "ignore", "private"],
				build: (setting) =>
					setting.addTextArea((ta) =>
						ta
							.setPlaceholder("Personal\nJournal/private")
							.setValue(s.excludedFolders.join("\n"))
							.onChange(async (v) => {
								s.excludedFolders = v
									.split("\n")
									.map((l) => l.trim().replace(/^\/+|\/+$/g, ""))
									.filter(Boolean);
								await save();
							}),
					),
			},
			{
				name: "Hide note titles in exported images",
				desc: 'Titles become generic labels such as "a note in work/". Recommended before posting.',
				aliases: ["privacy", "share"],
				build: (setting) =>
					setting.addToggle((t) =>
						t.setValue(s.hideTitlesInExports).onChange(async (v) => {
							s.hideTitlesInExports = v;
							await save();
						}),
					),
			},
			{
				name: "Roasts",
				desc: "Include the cards that gently tease you about untitled notes, orphans and unchecked tasks.",
				build: (setting) =>
					setting.addToggle((t) =>
						t.setValue(s.roasts).onChange(async (v) => {
							s.roasts = v;
							await save();
						}),
					),
			},
			{
				name: "Image format",
				desc: "Size of exported cards.",
				aliases: ["export", "size"],
				build: (setting) =>
					setting.addDropdown((d) =>
						d
							.addOption("story", "Story, 1080×1920")
							.addOption("feed", "Feed post, 1080×1350")
							.setValue(s.format)
							.onChange(async (v) => {
								s.format = v as CardFormat;
								await save();
							}),
					),
			},
			{
				name: "Show ribbon icon all year",
				desc: "By default the icon only appears in December and January.",
				build: (setting) =>
					setting.addToggle((t) =>
						t.setValue(s.ribbonAllYear).onChange(async (v) => {
							s.ribbonAllYear = v;
							await save();
							this.plugin.refreshRibbon();
						}),
					),
			},
		];
	}
}
