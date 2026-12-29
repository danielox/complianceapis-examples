/**
 * Web3 / DeFi wallet sanctions screening helper using ComplianceAPIs.
 * Why: Screens single deposit addresses or batches of up to 50 payout wallets
 * with case-safe Base58/Bech32/EVM handling and audit receipt tracking.
 */
import { ComplianceClient } from "../sdk/typescript/compliance-client";

export interface WalletGateResult {
  allowed: boolean;
  flaggedAddresses: string[];
  auditId: string;
}

/** Screen up to 50 payout or deposit wallet addresses in a single API call. */
export async function screenPayoutWallets(
  client: ComplianceClient,
  addresses: string[],
  batchRef: string
): Promise<WalletGateResult> {
  if (addresses.length === 0) {
    return { allowed: true, flaggedAddresses: [], auditId: "" };
  }
  if (addresses.length > 50) {
    throw new Error("Chunk wallet arrays into groups of 50 before calling screenPayoutWallets");
  }

  const res = await client.screenCryptoBatch(addresses, batchRef);
  const results = (res.results as Array<{ address: string; sanctioned: boolean }>) ?? [];
  const flaggedAddresses = results.filter((r) => r.sanctioned).map((r) => r.address);

  return {
    allowed: flaggedAddresses.length === 0,
    flaggedAddresses,
    auditId: String(res.audit_id ?? ""),
  };
}
