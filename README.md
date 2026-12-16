# maroo-assets

A tool that generates [Blockscout](https://github.com/blockscout/blockscout) explorer-ready JSON for precompile contracts deployed on Maroo Chain (EVM-compatible testnet).

## Requirements

- [Node.js](https://nodejs.org/) (LTS recommended)
- [pnpm](https://pnpm.io/)

## Installation

```bash
pnpm install
```

## Usage

Generate precompile definition JSON:

```bash
pnpm run generate
```

Output file: `output/precompiles-maroo.json`  
Raw URL for use with Blockscout (after pushing to GitHub):

`https://raw.githubusercontent.com/<owner>/<repo>/<branch>/output/precompiles-maroo.json`

(Replace `<owner>`, `<repo>`, and `<branch>` with your GitHub user/org, repository, and branch.)

Use this URL as the precompiles asset path in Blockscout settings so the explorer can read and decode each precompile’s ABI and source.

## Precompile list

The list follows Maroo v0.11.1's default active precompiles. The five Maroo-specific entries use the v0.11.1 interfaces.

| Name | Address | ABI/source |
|------|---------|------------|
| P256 | `0x0000000000000000000000000000000000000100` | Defined in this repo (EIP-7212 / Cosmos EVM) |
| Bech32 | `0x0000000000000000000000000000000000000400` | DELIGHT-LABS/evm |
| Staking | `0x0000000000000000000000000000000000000800` | DELIGHT-LABS/evm |
| Distribution | `0x0000000000000000000000000000000000000801` | DELIGHT-LABS/evm |
| Gov | `0x0000000000000000000000000000000000000805` | DELIGHT-LABS/evm |
| Slashing | `0x0000000000000000000000000000000000000806` | DELIGHT-LABS/evm |
| OKRW | `0x1000000000000000000000000000000000000001` | @maroo-chain/contracts |
| PCL | `0x1000000000000000000000000000000000000005` | @maroo-chain/contracts |
| EAS | `0x1000000000000000000000000000000000000009` | @maroo-chain/contracts |
| AGENT | `0x100000000000000000000000000000000000000A` | @maroo-chain/contracts |
| Privacy | `0x100000000000000000000000000000000000000b` | @maroo-chain/contracts |

## Updating Cosmos EVM

Use the `github.com/cosmos/evm` replacement tag from the target Maroo release's `go.mod`.
For Maroo v0.11.1:

```bash
pnpm sync:cosmos-evm v0.7.4-maro
pnpm generate
```

The sync downloads each Solidity interface and the `abi.json` embedded by the chain
from [DELIGHT-LABS/evm](https://github.com/DELIGHT-LABS/evm). The Solidity files retain their
`LGPL-3.0-only` SPDX headers.
Commit `vendor/cosmos-evm/` and the regenerated JSON together, including the tag in the
commit message (e.g. `chore: sync Cosmos EVM precompiles from v0.7.4-maro`).
Normal generation reads local files and requires no download or Solidity compiler.

## Adding new precompiles

When new precompiles are added to the chain, follow these steps.

### 1. Register address and name (`src/config.ts`)

- Add the address to `PRECOMPILE_ADDRESSES` as `Name: "0x..."`.
- For **DELIGHT-LABS/evm**, add the name to `COSMOS_EVM_NAMES`.
- If it comes from **@maroo-chain/contracts** → add the name to the `MAROO_NAMES` array.

### 2. Wire ABI and source

- **From DELIGHT-LABS/evm**
  - Add `<module>/<Interface>.sol` to `COSMOS_SOL_PATHS` in `src/cosmos-evm.ts`.
  - Run the sync command above to fetch the interface and its adjacent `abi.json`.

- **From @maroo-chain/contracts**
  - In `src/maroo.ts`, import the ABI from `@maroo-chain/contracts/abi/precompiles/<module>/<Interface>`.
  - Add the ABI to `MAROO_ABI_MAP` and the path relative to `@maroo-chain/contracts/precompiles/` to `MAROO_SOL_PATHS`.
  - `collectMarooPrecompiles()` iterates over `MAROO_NAMES`, so adding the name in step 1 is enough for it to be collected.

- **Custom**: follow `src/p256.ts` and handle the entry explicitly in the collector.

### 3. Generate and verify

```bash
pnpm run generate
```

Confirm the new precompile appears in `output/precompiles-maroo.json`, then add a row to the **Precompile list** table in this README (name, address, source).

## Dependencies

- **[Vendored Cosmos EVM](vendor/cosmos-evm/)** — Bech32, Staking, Distribution, Gov, Slashing interfaces/ABI
- **[@maroo-chain/contracts](https://www.npmjs.com/package/@maroo-chain/contracts)** — OKRW, PCL, EAS, AGENT, Privacy interfaces/ABI
