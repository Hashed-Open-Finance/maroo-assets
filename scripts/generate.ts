import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { generatePrecompilesJson } from "../src/index.js";

const __dirname = fileURLToPath(new URL(".", import.meta.url));

const outDir = join(__dirname, "..", "output");
mkdirSync(outDir, { recursive: true });

const json = generatePrecompilesJson();
const outPath = join(outDir, "precompiles-maroo.json");
writeFileSync(outPath, json, "utf-8");

console.log("Wrote", outPath);
