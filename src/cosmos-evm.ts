import { readFileSync } from "node:fs";
import { COSMOS_EVM_NAMES, PRECOMPILE_ADDRESSES, type CosmosEvmPrecompileName } from "./config.js";
import { P256_ABI, P256_SOURCE } from "./p256.js";

export const COSMOS_SOL_PATHS: Record<Exclude<CosmosEvmPrecompileName, "P256">, string> = {
  Bech32: "bech32/Bech32I.sol",
  Staking: "staking/StakingI.sol",
  Distribution: "distribution/DistributionI.sol",
  Gov: "gov/IGov.sol",
  Slashing: "slashing/ISlashing.sol",
};

export interface CosmosEvmEntry {
  name: CosmosEvmPrecompileName;
  address: string;
  abi: readonly unknown[];
  source: string;
}

export function parseInterface(path: string, source: string, json: string) {
  const abi: unknown = JSON.parse(json);
  if (!Array.isArray(abi) || !abi.some((item) => item?.type === "function")) {
    throw new Error(`Invalid ABI for ${path}`);
  }
  if (!/\binterface\s+\w+/.test(source)) {
    throw new Error(`Missing Solidity interface in ${path}`);
  }
  return { abi, source };
}

export function collectCosmosEvmPrecompiles(): CosmosEvmEntry[] {
  return COSMOS_EVM_NAMES.map((name) => {
    const address = PRECOMPILE_ADDRESSES[name];
    if (name === "P256") {
      return { name, address, abi: P256_ABI, source: P256_SOURCE };
    }

    const path = COSMOS_SOL_PATHS[name];
    const url = new URL(import.meta.resolve(`#cosmos-evm/${path}`));
    const source = readFileSync(url, "utf8");
    const json = readFileSync(new URL("abi.json", url), "utf8");
    return { name, address, ...parseInterface(path, source, json) };
  });
}
