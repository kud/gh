---
"@kud/gh-ink": patch
"@kud/gh-cockpit": patch
---

Both packages now build with TypeScript 7. Their type declarations used to be bundled into one `dist/index.d.ts` by tsup, which drives `rollup-plugin-dts` through the TypeScript compiler API, and TypeScript 7 ships no such API, so the build stopped before writing them. Declarations now come from TypeScript's own `tsc`, one `.d.ts` per source file beside the JavaScript, with `dist/index.d.ts` (and `dist/extensions/index.d.ts` for cockpit) re-exporting them. Every name the bundled files exported still resolves from the same entrypoints, so an import that type-checked before still does.
