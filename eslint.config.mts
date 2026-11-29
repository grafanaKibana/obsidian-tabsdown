import obsidianmd from "eslint-plugin-obsidianmd";
import globals from "globals";
import { defineConfig, globalIgnores } from "eslint/config";

// Build, release, and test tooling. Everything else is plugin code.
const tooling = [
	"esbuild.config.mjs",
	"eslint.config.mts",
	"scripts/**",
	"tests/**",
	"vitest.config.ts",
];

export default defineConfig(
	globalIgnores([
		".product-captures-cache/**",
		".omx",
		"demo/**/plugins/**",
		"main.js",
		"node_modules",
		"package-lock.json",
	]),
	{
		languageOptions: {
			globals: {
				...globals.browser,
				...globals.node,
			},
			parserOptions: {
				projectService: {
					allowDefaultProject: [
						"eslint.config.mts",
						"esbuild.config.mjs",
						"scripts/*.mjs",
					],
				},
				tsconfigRootDir: import.meta.dirname,
			},
		},
	},
	// Official Obsidian plugin guidelines, including core and type-checked TS rules.
	// https://github.com/obsidianmd/eslint-plugin
	...obsidianmd.configs.recommended,
	{
		files: tooling,
		rules: {
			"obsidianmd/no-nodejs-modules": "off",
			"obsidianmd/hardcoded-config-path": "off",
			// A test setting up a custom property is arranging state, not styling UI.
			"obsidianmd/no-static-styles-assignment": "off",
			// Cascade tests need an in-memory stylesheet; production CSS stays in styles.css.
			"obsidianmd/no-forbidden-elements": "off",
		},
	},
	{
		files: ["tests/**/*.ts"],
		rules: {
			// Tests build DOM in jsdom, where Obsidian's createEl helpers do not exist.
			"obsidianmd/prefer-create-el": "off",
		},
	},
	// Re-applied last so plugin code always ends on the official rules: Obsidian's
	// release scanner ignores this file, so no override above may relax them.
	...obsidianmd.configs.recommended
		.filter((config) => config.rules)
		.map((config) => ({ ...config, ignores: tooling })),
);
