# `susmetrix` Open-Source Library — Changelog & Decisions

## 2026-12-10 — Initial `v1.0.0` Open-Source Release (GitHub + npm)
- **What**: Extracted the pure TypeScript SUS math engine from `sus-calculator-site/src/lib/sus-math.ts` into standalone package `susmetrix@1.0.0` (dual ESM + CJS + `.d.ts`, zero runtime dependencies, 7/7 tests PASS, MIT license), published to `https://github.com/quotbkwqyn/susmetrix` (release `v1.0.0`) and `https://www.npmjs.com/package/susmetrix`, and created GitHub profile README repo `https://github.com/quotbkwqyn/quotbkwqyn`.
- **Why**: Execute Gofei playbook #2 (high-authority developer backlinks via GitHub repo, profile README, and npm package pointing to `https://susmetrix.com/` and `/embed/`).
- **Do Not Regress**: Keep `homepage` set to `https://susmetrix.com/`, keep zero runtime dependencies, and always verify `npm test` (both ESM and CJS exports) before bumping versions.
