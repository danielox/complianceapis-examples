/**
 * Stripe Connect KYB & payout guard using ComplianceAPIs.
 * Why: Evaluates connected account companies and indirect 50%-rule parent ownership
 * before releasing payouts, persisting audit_id for sponsor-bank oversight.
 */
import { ComplianceClient } from "../sdk/typescript/compliance-client";

export interface ConnectedAccountSummary {
  accountId: string;
  legalName: string;
  countryIso2?: string;
  lei?: string;
}

export interface PayoutComplianceDecision {
  allowPayout: boolean;
  riskLevel: string;
  indirectSanctionsAlert: boolean;
  auditId: string;
}

/** Screen a Stripe Connect merchant before enabling or releasing payouts. */
export async function evaluateConnectedAccount(
  client: ComplianceClient,
  account: ConnectedAccountSummary
): Promise<PayoutComplianceDecision> {
  const res = await client.screenCompanyKyb({
    case_id: `stripe-${account.accountId}`,
    company_name: account.legalName,
    lei: account.lei,
    country: account.countryIso2,
    min_score: 0.65,
  });

  const riskLevel = String(res.risk_level ?? "HIGH");
  const indirectSanctionsAlert = Boolean(res.indirect_sanctions_alert);
  const auditId = String(res.audit_id ?? "");
  const allowPayout = riskLevel === "CLEAR" && !indirectSanctionsAlert;

  return { allowPayout, riskLevel, indirectSanctionsAlert, auditId };
}
