// @vitest-environment node

import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ESLint, type Linter } from "eslint";
import obsidianmd from "eslint-plugin-obsidianmd";
import { expect, test } from "vitest";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sources = readdirSync(join(root, "src"))
	.filter((name) => name.endsWith(".ts"))
	.map((name) => join(root, "src", name));

function obsidianRules(config: Linter.Config): Record<string, unknown> {
	return Object.fromEntries(Object.entries(config.rules ?? {})
		.filter(([name]) => name.startsWith("obsidianmd/"))
		.sort(([a], [b]) => a.localeCompare(b)));
}

// Obsidian's release scanner applies the official preset and ignores this repository's overrides.
test("production source keeps every Obsidian guideline rule at its preset severity", async () => {
	const repository = new ESLint({ cwd: root });
	const preset = new ESLint({
		cwd: root,
		overrideConfigFile: true,
		baseConfig: obsidianmd.configs.recommended as Linter.Config[],
	});
	expect(sources.length).toBeGreaterThan(0);
	for (const file of sources) {
		const expected = obsidianRules(await preset.calculateConfigForFile(file) as Linter.Config);
		expect(Object.keys(expected).length, file).toBeGreaterThan(0);
		expect(obsidianRules(await repository.calculateConfigForFile(file) as Linter.Config), file).toEqual(expected);
	}
});

test("production source has no inline Obsidian guideline suppressions", () => {
	const suppressed = sources.filter((file) =>
		/eslint-disable[^\n]*obsidianmd\//.test(readFileSync(file, "utf8")));
	expect(suppressed).toEqual([]);
});
