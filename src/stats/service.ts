import type YearInNotesPlugin from "../main";
import { collectVault, type Progress } from "./collect";
import { computeStats } from "./compute";
import type { VaultStats } from "./types";

/**
 * Computes stats once and keeps them until the vault or settings change, so
 * reopening is instant.
 */
export class StatsService {
	private cached: VaultStats | null = null;
	private pending: Promise<VaultStats> | null = null;

	constructor(private plugin: YearInNotesPlugin) {
		const { vault } = plugin.app;
		const clear = () => this.invalidate();
		plugin.registerEvent(vault.on("create", clear));
		plugin.registerEvent(vault.on("modify", clear));
		plugin.registerEvent(vault.on("delete", clear));
		plugin.registerEvent(vault.on("rename", clear));
	}

	invalidate() {
		this.cached = null;
	}

	async get(year: number, onProgress?: Progress): Promise<VaultStats> {
		if (this.cached?.year === year) return this.cached;
		if (!this.pending) {
			this.pending = (async () => {
				const input = await collectVault(this.plugin.app, this.plugin.settings.excludedFolders, onProgress);
				return computeStats(input, year);
			})().finally(() => (this.pending = null));
		}
		this.cached = await this.pending;
		return this.cached;
	}
}
