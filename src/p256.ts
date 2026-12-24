/**
 * P256 precompile (secp256r1 verification) at 0x100.
 * Maroo v0.12.0 enables it through Osaka. The ABI is for explorer display.
 */
export const P256_ABI = [
  {
    type: "function",
    inputs: [
      { name: "hash", internalType: "bytes32", type: "bytes32" },
      { name: "r", internalType: "bytes32", type: "bytes32" },
      { name: "s", internalType: "bytes32", type: "bytes32" },
      { name: "x", internalType: "bytes32", type: "bytes32" },
      { name: "y", internalType: "bytes32", type: "bytes32" },
    ],
    name: "verify",
    outputs: [{ name: "", internalType: "uint256", type: "uint256" }],
    stateMutability: "view",
  },
] as const;

export const P256_SOURCE = `// SPDX-License-Identifier: Apache-2.0
// Osaka P256VERIFY precompile for secp256r1 signature verification.
// Address: 0x0000000000000000000000000000000000000100
// The precompile reads 160 raw bytes (messageHash, r, s, pubkey x, pubkey y) without a selector.
// It returns a 32-byte word containing 1 on success or empty data on failure.

pragma solidity >=0.4.21 <0.9.0;

interface IP256 {
    /// @notice Explorer representation of P256 (secp256r1) signature verification.
    /// @param hash Message hash (32 bytes)
    /// @param r Signature r component (32 bytes)
    /// @param s Signature s component (32 bytes)
    /// @param x Public key x coordinate (32 bytes)
    /// @param y Public key y coordinate (32 bytes)
    /// @return A 32-byte word with value 1 on success.
    function verify(
        bytes32 hash,
        bytes32 r,
        bytes32 s,
        bytes32 x,
        bytes32 y
    ) external view returns (uint256);
}
`;
