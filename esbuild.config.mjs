import esbuild from "esbuild";
import { builtinModules } from "node:module";
import fs from "node:fs";
import path from "node:path";

const prod = process.argv.includes("production");
const toVault = process.argv.includes("--vault");

/** Reads VAULT_PATH from the environment or a local, git-ignored .env file. */
function vaultPluginDir() {
	let vault = process.env.VAULT_PATH;
	if (!vault && fs.existsSync(".env")) {
		const line = fs.readFileSync(".env", "utf8").split("\n").find((l) => l.startsWith("VAULT_PATH="));
		vault = line?.slice("VAULT_PATH=".length).trim().replace(/^["']|["']$/g, "");
	}
	if (!vault) {
		console.error("Set VAULT_PATH (env or .env) to the vault you want to test in.");
		process.exit(1);
	}
	vault = vault.replace(/^~(?=$|\/)/, process.env.HOME ?? "~");
	if (!fs.existsSync(path.join(vault, ".obsidian"))) {
		console.error(`${vault} doesn't look like a vault (no .obsidian folder).`);
		process.exit(1);
	}
	const dir = path.join(vault, ".obsidian", "plugins", "vault-wrapped");
	fs.mkdirSync(dir, { recursive: true });
	// Ask the Hot Reload plugin (if installed) to reload us on change.
	fs.writeFileSync(path.join(dir, ".hotreload"), "");
	return dir;
}

const outDir = toVault ? vaultPluginDir() : ".";

/** Copies a file into the vault; skips it if it's briefly missing (e.g. mid `git checkout`). */
function copyIfPresent(f) {
	try {
		fs.copyFileSync(f, path.join(outDir, f));
		return true;
	} catch {
		return false;
	}
}

/** Copies manifest.json and styles.css next to main.js after every build. */
const copyAssets = {
	name: "copy-assets",
	setup(build) {
		build.onEnd(() => {
			if (outDir === ".") return;
			for (const f of ["manifest.json", "styles.css"]) copyIfPresent(f);
			console.log(`[vault-wrapped] built into ${outDir}`);
		});
	},
};

const context = await esbuild.context({
	entryPoints: ["src/main.ts"],
	bundle: true,
	external: [
		"obsidian",
		"electron",
		"@codemirror/*",
		"@lezer/*",
		...builtinModules,
		...builtinModules.map((m) => `node:${m}`),
	],
	format: "cjs",
	target: "es2020",
	logLevel: "info",
	sourcemap: prod ? false : "inline",
	treeShaking: true,
	minify: prod,
	outfile: path.join(outDir, "main.js"),
	plugins: [copyAssets],
});

if (prod) {
	await context.rebuild();
	process.exit(0);
} else {
	await context.watch();
	// styles.css and manifest.json aren't imported by the code, so esbuild doesn't
	// watch them: copy them into the vault whenever they change.
	if (outDir !== ".") {
		for (const f of ["manifest.json", "styles.css"]) {
			fs.watchFile(f, { interval: 300 }, () => {
				if (copyIfPresent(f)) console.log(`[vault-wrapped] copied ${f}`);
			});
		}
	}
}
