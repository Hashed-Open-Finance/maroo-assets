import { collectCosmosEvmPrecompiles } from "./cosmos-evm.js";
import { collectMarooPrecompiles } from "./maroo.js";
import { toBlockscoutEntry } from "./blockscout.js";

export function generatePrecompilesJson(): string {
  const cosmos = collectCosmosEvmPrecompiles();
  const maroo = collectMarooPrecompiles();

  const entries = [
    ...cosmos.map((e) =>
      toBlockscoutEntry(e.name, e.address, e.abi, e.source)
    ),
    ...maroo.map((e) =>
      toBlockscoutEntry(e.name, e.address, e.abi, e.source)
    ),
  ];

  return JSON.stringify(entries, null, 2);
}
