import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(root, "dist");
fs.rmSync(distDir, { recursive: true, force: true });

const tscBin = path.join(root, "node_modules", "typescript", "bin", "tsc");
const fallbackTsc = path.resolve(root, "..", "sus-calculator-site", "node_modules", "typescript", "bin", "tsc");
const tscPath = fs.existsSync(tscBin) ? tscBin : fallbackTsc;

if (!fs.existsSync(tscPath)) {
  throw new Error("TypeScript compiler not found. Run `npm install` first.");
}

execFileSync(process.execPath, [tscPath, "-p", path.join(root, "tsconfig.json")], { stdio: "inherit" });
execFileSync(process.execPath, [tscPath, "-p", path.join(root, "tsconfig.cjs.json")], { stdio: "inherit" });

const cjsJs = path.join(distDir, "cjs", "index.js");
const cjsOut = path.join(distDir, "cjs", "index.cjs");
fs.renameSync(cjsJs, cjsOut);
console.log("[BUILD] Built dist/esm/index.js, dist/esm/index.d.ts, and dist/cjs/index.cjs");
