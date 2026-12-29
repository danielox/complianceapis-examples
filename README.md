# ComplianceAPIs SDKs, MCP Configs & Integration Examples

Official open-source TypeScript & Python clients, Model Context Protocol (MCP) configurations, importable n8n workflow JSON, Google Sheets Apps Script, and webhook middleware for **[ComplianceAPIs](https://complianceapis.com)**.

Screen individuals, organizations, 50%-rule corporate ownership trees (ISO 17442 LEI), crypto wallets across 17 major blockchains, SWIFT/BIC codes, domains, emails, and maritime vessels (IMO & MMSI) with explainable match scoring, stateless `record_hash` false-positive whitelisting, and verifiable SHA-256 clearance certificates.

- **Website & Docs:** https://complianceapis.com/developers
- **Free Sandbox Tier ($0/mo, 100 hard-limited calls/mo):** https://complianceapis.com/pricing
- **9 Step-by-Step Ecosystem Tutorials:** https://complianceapis.com/integrations
- **OpenAPI 3.1 Spec:** https://complianceapis.com/openapi.json
- **Free Browser-Local Format Validators (Crypto, BIC, IMO, LEI):** https://complianceapis.com/tools
- **RapidAPI Hub Listing:** https://rapidapi.com/compiance-apis-compiance-apis-default/api/compliance-data-provider

---

## Repository Contents

| Path | Description |
|---|---|
| `sdk/typescript/compliance-client.ts` | Zero-dependency TypeScript client (Node 18+, Edge, Deno, Bun) with retries, `suppressed_matches`, and certificate helpers |
| `sdk/python/compliance_client.py` | Typed Python 3.10+ client (`requests`) supporting entity, KYB, crypto batch, `/v1/changes`, and clearance certificates |
| `mcp/claude_desktop_config.json` | Copy-paste MCP config for Claude Desktop (`https://mcp.rapidapi.com`) |
| `mcp/cursor_mcp.json` | Copy-paste MCP config for Cursor IDE (`.cursor/mcp.json`) |
| `workflows/n8n-sanctions-screening.json` | Importable n8n workflow with `Switch` triage routing on `is_match` and `disposition_hint` |
| `workflows/google-sheets-batch-screening.gs` | Google Apps Script for chunked 25-row `/v1/screen/batch` screening in Google Sheets |
| `examples/stripe-connect-kyb.ts` | Stripe Connect `account.updated` / `payout.created` KYB webhook middleware |
| `examples/web3-wallet-middleware.ts` | Web3 / DeFi wallet screening helper supporting single and 50-wallet batch checks |
| `openapi/openapi.json` | Full OpenAPI 3.1 specification (20 REST & MCP paths) |

---

## Quick Start (Free Sandbox Available)

1. Subscribe to the **Basic ($0/month, 100 hard-limited calls/month)** or **Pro / Ultra / Mega** plan on [RapidAPI](https://rapidapi.com/compiance-apis-compiance-apis-default/api/compliance-data-provider/pricing) to obtain your `x-rapidapi-key`.
2. Export your key:
   ```bash
   export RAPIDAPI_KEY="your_key_here"
   ```
3. Run a screening request:
   ```bash
   curl -X POST "https://compliance-data-provider.p.rapidapi.com/v1/screen/entity" \
     -H "Content-Type: application/json" \
     -H "x-rapidapi-key: $RAPIDAPI_KEY" \
     -H "x-rapidapi-host: compliance-data-provider.p.rapidapi.com" \
     -d '{
       "case_id": "kyc-2026-001",
       "name": "Jane Doe",
       "entity_type": "Individual",
       "birth_year": 1988,
       "country": "GB",
       "min_score": 0.65,
       "name_match_boosting_threshold": 0.93
     }'
   ```

## Key API Capabilities (20 Endpoints)

- **Explainable Scoring & False-Positive Control:** Multi-factor breakdown (`match_explanation.factors[]`), DOB & entity-type conflict penalties, `name_match_boosting_threshold`, and stateless `suppressed_matches` delta whitelisting anchored to `record_hash` (automatically re-alerts with `suppression_reopened` when upstream data changes).
- **50%-Rule Corporate KYB:** `POST /v1/screen/company-kyb` walks direct and ultimate ISO 17442 LEI parents and flags `FIFTY_PERCENT_OWNERSHIP_RISK`.
- **Crypto, Banking & Digital Identifiers:** `GET /v1/screen/crypto/{address}`, `POST /v1/screen/crypto/batch` (up to 50 wallets), `GET /v1/screen/bic/{bic}`, `GET /v1/screen/email/{email}`, and `GET /v1/screen/domain/{domain}`.
- **Maritime Screening:** `GET /v1/screen/vessel/{imo}` (check-digit validated + `previous_flags`) and `GET /v1/screen/vessel/mmsi/{mmsi}`.
- **Ongoing Monitoring & Auditability:** `GET /v1/changes`, `GET /v1/jurisdictions/{iso2}`, `GET /v1/audit/{auditId}`, `GET /v1/audit/{auditId}/certificate` (signed JSON & printable HTML), and FollowTheMoney (`?format=ftm`).
- **AI Agents (MCP):** Streamable HTTP `POST /v1/mcp` and hosted `https://mcp.rapidapi.com` exposing 10 typed compliance tools.

## License

MIT — see [LICENSE](./LICENSE).
