# `susmetrix` Open-Source Library — System State

- **Last Updated**: 2026-12-10
- **Local Repo**: `C:/Users/peter/.gemini/antigravity/scratch/susmetrix-pkg`
- **GitHub Repo**: `https://github.com/quotbkwqyn/susmetrix`
- **npm Package**: `https://www.npmjs.com/package/susmetrix` (`1.0.0`)
- **Homepage / Companion Web App**: `https://susmetrix.com/` (embed widget `https://susmetrix.com/embed/`)
- **Build & Tests**: Dual ESM (`dist/esm/index.js` + `index.d.ts`) & CommonJS (`dist/cjs/index.cjs`), zero runtime dependencies, 7/7 automated tests PASS (`npm test`).

## Standing Redlines
- Keep `susmetrix` 100% zero-dependency and mathematically identical to `sus-calculator-site/src/lib/sus-math.ts`.
- Keep `"files": ["dist", "README.md", "LICENSE"]` in `package.json` so internal `docs/` never bloat the published npm tarball.
- Never commit personal emails, tokens, or `.npmrc` credentials.
