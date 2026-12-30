import { readFileSync } from "node:fs";
import { MAROO_NAMES, PRECOMPILE_ADDRESSES, type MarooPrecompileName } from "./config.js";
import { iOkrwAbi } from "@maroo-chain/contracts/abi/precompiles/okrw/IOkrw";
import { iPclAbi } from "@maroo-chain/contracts/abi/precompiles/pcl/IPcl";
import { iEasAbi } from "@maroo-chain/contracts/abi/precompiles/eas/IEas";
import { iAgentAbi } from "@maroo-chain/contracts/abi/precompiles/agent/IAgent";
import { iPrivacyAbi } from "@maroo-chain/contracts/abi/precompiles/privacy/IPrivacy";

type AbiEntry = readonly unknown[];

function readMarooSol(subpath: string): string {
  const url = import.meta.resolve(`@maroo-chain/contracts/precompiles/${subpath}`);
  return readFileSync(new URL(url), "utf-8");
}

const MAROO_ABI_MAP: Record<MarooPrecompileName, AbiEntry> = {
  OKRW: iOkrwAbi,
  PCL: iPclAbi,
  EAS: iEasAbi,
  AGENT: iAgentAbi,
  Privacy: iPrivacyAbi,
};

const MAROO_SOL_PATHS: Record<MarooPrecompileName, string> = {
  OKRW: "okrw/IOkrw.sol",
  PCL: "pcl/IPcl.sol",
  EAS: "eas/IEas.sol",
  AGENT: "agent/IAgent.sol",
  Privacy: "privacy/IPrivacy.sol",
};

function checkPrecompileAddress(name: MarooPrecompileName, source: string): void {
  const constant = `${name.toUpperCase()}_PRECOMPILED_ADDRESS`;
  const declaration = new RegExp(
    `^\\s*address\\s+constant\\s+${constant}\\s*=\\s*(0x[0-9a-fA-F]{40})\\s*;`,
    "m",
  );
  const declared = declaration.exec(source)?.[1];
  if (!declared) {
    throw new Error(`Cannot read ${constant} from ${MAROO_SOL_PATHS[name]}`);
  }
  const configured = PRECOMPILE_ADDRESSES[name];
  if (declared.toLowerCase() !== configured.toLowerCase()) {
    throw new Error(
      `${name} address mismatch: src/config.ts has ${configured}, ${MAROO_SOL_PATHS[name]} declares ${declared}`,
    );
  }
}

export interface MarooEntry {
  name: MarooPrecompileName;
  address: string;
  abi: AbiEntry;
  source: string;
}

export function collectMarooPrecompiles(): MarooEntry[] {
  const entries: MarooEntry[] = [];

  for (const name of MAROO_NAMES) {
    const abi = MAROO_ABI_MAP[name];
    const solPath = MAROO_SOL_PATHS[name];
    const source = readMarooSol(solPath);
    if (!abi.length || !source.trim()) {
      throw new Error(`Empty ABI or Solidity source for ${name}`);
    }
    checkPrecompileAddress(name, source);
    entries.push({
      name,
      address: PRECOMPILE_ADDRESSES[name],
      abi: [...abi],
      source,
    });
  }

  return entries;
}
