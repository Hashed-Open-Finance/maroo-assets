import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, posix } from "node:path";
import { fileURLToPath } from "node:url";
import { COSMOS_SOL_PATHS, parseInterface } from "../src/cosmos-evm.js";

const tag = process.argv[2];
if (!tag || !/^v\d+\.\d+\.\d+[-\w.]*$/.test(tag)) {
  throw new Error("Usage: pnpm sync:cosmos-evm <tag> (e.g. v0.7.5-maroo.2)");
}

async function download(path: string): Promise<string> {
  const url = `https://raw.githubusercontent.com/DELIGHT-LABS/evm/${tag}/${path}`;
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`${response.status} fetching ${url}`);
  return response.text();
}

// Validate the whole release before replacing any local files.
const files = new Map<string, string>();
await Promise.all(
  Object.values(COSMOS_SOL_PATHS).map(async (path) => {
    const abiPath = `${posix.dirname(path)}/abi.json`;
    const [source, json] = await Promise.all([
      download(`precompiles/${path}`),
      download(`precompiles/${abiPath}`),
    ]);
    parseInterface(path, source, json);
    files.set(path, source);
    files.set(abiPath, json);
  }),
);

for (const [path, content] of files) {
  const target = fileURLToPath(import.meta.resolve(`#cosmos-evm/${path}`));
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content);
}
console.log(`Synced DELIGHT-LABS/evm ${tag} to vendor/cosmos-evm`);
