# ComplianceAPIs — Beginner-Friendly Starter Kit (Python, TypeScript, MCP & Workflows)

Official open-source examples, copy-paste Python & TypeScript scripts, lightweight SDK clients, AI agent (MCP) configs, and automation templates for **[ComplianceAPIs](https://complianceapis.com)**.

**What does this API do (in plain English)?**
Before your app signs up a user, pays a vendor, sends crypto, or ships goods, you want to check that the person, company, bank, wallet, website, or ship is not on a government sanctions or restricted list. You send one HTTP request, and ComplianceAPIs sends back a clear `yes`/`no` answer (`is_match`), a risk level (`CLEAR`, `LOW`, `MEDIUM`, `HIGH`, or `CRITICAL`), a human-readable explanation of *why*, and a proof receipt ID (`audit_id`).

- **Website & Docs:** https://complianceapis.com/developers
- **Free Sandbox ($0/month, 100 calls/month):** https://complianceapis.com/pricing
- **9 Step-by-Step Ecosystem Tutorials (n8n, Zapier, Make, Stripe, HubSpot, Salesforce, Sheets, Web3, MCP):** https://complianceapis.com/integrations
- **Free Format Validators (Crypto, BIC, IMO, LEI — no key needed):** https://complianceapis.com/tools
- **OpenAPI 3.1 Spec:** https://complianceapis.com/openapi.json
- **RapidAPI Hub Listing:** https://rapidapi.com/compiance-apis-compiance-apis-default/api/compliance-data-provider

> **About the examples below:** Every example uses **fake/synthetic placeholder data** (`Jane Doe`, `Northwind Precision Tools GmbH`, `0x...dEaD`, `ABCDGB2LXXX`, `IMO1234567`, etc.) so they are safe to copy and paste. The JSON responses show the **exact real fields and structure** returned by the live API (counts, timestamps, hashes, and IDs are illustrative placeholders and will reflect live data on every call).

---

## Table of Contents

- [3-Minute Setup (Start Here if You Are New)](#3-minute-setup-start-here-if-you-are-new)
- [Python Examples (Copy-Paste + Real Responses)](#python-examples-copy-paste--real-responses)
  - [1. Check a Normal Person (Clean Result)](#py-1-check-a-normal-person-clean-result)
  - [2. Handle a False Positive (Same Name, Different Birthday)](#py-2-handle-a-false-positive-same-name-different-birthday)
  - [3. Silence a Cleared False Positive (`suppressed_matches`)](#py-3-silence-a-cleared-false-positive-suppressed_matches)
  - [4. Check a Crypto Wallet (Single)](#py-4-check-a-crypto-wallet-single)
  - [5. Check a Bank SWIFT/BIC, Email, Domain & Ship (IMO)](#py-5-check-a-bank-swiftbic-email-domain--ship-imo)
  - [6. Get a Proof Receipt / Clearance Certificate](#py-6-get-a-proof-receipt--clearance-certificate)
  - [7. Check a Company & Hidden Parent Owners (KYB 50% Rule)](#py-7-check-a-company--hidden-parent-owners-kyb-50-rule)
  - [8. Screen Up to 25 People or 50 Wallets at Once (Batch)](#py-8-screen-up-to-25-people-or-50-wallets-at-once-batch)
  - [9. Shorter Code Using the Included Python Client](#py-9-shorter-code-using-the-included-python-client)
- [TypeScript Examples (Copy-Paste + Real Responses)](#typescript-examples-copy-paste--real-responses)
  - [1. Check a Company (Clean Result)](#ts-1-check-a-company-clean-result)
  - [2. Check a Person & Decide What Your App Should Do](#ts-2-check-a-person--decide-what-your-app-should-do)
  - [3. Check a Crypto Wallet & Batch of Wallets](#ts-3-check-a-crypto-wallet--batch-of-wallets)
  - [4. Check a Bank SWIFT/BIC, Domain & Ship (IMO / MMSI)](#ts-4-check-a-bank-swiftbic-domain--ship-imo--mmsi)
  - [5. Check a Company & Parent Owners (KYB 50% Rule)](#ts-5-check-a-company--parent-owners-kyb-50-rule)
  - [6. FollowTheMoney Format (`?format=ftm`)](#ts-6-followthemoney-format-formatftm)
  - [7. Track Daily Changes & Country Risk](#ts-7-track-daily-changes--country-risk)
  - [8. Download a Clearance Certificate (JSON or Printable HTML)](#ts-8-download-a-clearance-certificate-json-or-printable-html)
  - [9. Shorter Code Using the Included TypeScript Client](#ts-9-shorter-code-using-the-included-typescript-client)
- [How to Read Any API Response (Plain-English Cheat Sheet)](#how-to-read-any-api-response-plain-english-cheat-sheet)
- [Common Errors & How to Fix Them](#common-errors--how-to-fix-them)
- [Beginner FAQ](#beginner-faq)
- [What Else Is in This Repo](#what-else-is-in-this-repo)
- [AI Agents (MCP) & No-Code Workflows](#ai-agents-mcp--no-code-workflows)
- [License & Disclaimer](#license--disclaimer)

---

## 3-Minute Setup (Start Here if You Are New)

### Step 1: Get your free API key
1. Open the [RapidAPI Pricing Page](https://rapidapi.com/compiance-apis-compiance-apis-default/api/compliance-data-provider/pricing).
2. Click **Subscribe** on the **Basic ($0/month)** plan (100 hard-limited calls/month).
   - *Good to know:* Batch endpoints (`/v1/screen/batch`, `/v1/screen/crypto/batch`) and parent-company KYB (`/v1/screen/company-kyb`) require a **Pro / Ultra / Mega** plan. Everything else works on the free **Basic** plan.
3. Copy your **`x-rapidapi-key`** from any code snippet on the RapidAPI Playground.

### Step 2: Save your key in your terminal (never paste it into GitHub!)
An environment variable lets your code read your secret key without typing it into your files.

**macOS / Linux:**
```bash
export RAPIDAPI_KEY="paste_your_rapidapi_key_here"
```

**Windows (PowerShell):**
```powershell
$env:RAPIDAPI_KEY="paste_your_rapidapi_key_here"
```

> **Tip:** Always send requests to `https://compliance-data-provider.p.rapidapi.com` with **both** required headers:
> - `x-rapidapi-key` — your personal secret key from Step 1
> - `x-rapidapi-host` — always `compliance-data-provider.p.rapidapi.com`

### Step 3: Pick your language

| Language | Requirement | Install command |
|---|---|---|
| **Python** | Python 3.10+ (`python3 --version`) | `pip install requests` |
| **TypeScript** | Node.js 18+ (`node --version`) | Nothing needed! Run files with `npx tsx your-file.ts` |

> **Testing tip:** Add `"record_audit": false` (on POST bodies) or `?record_audit=false` (on GET URLs) if you don't want to save a test receipt. Leave it `true` (the default) when you want a real `audit_id` to download a clearance certificate later.

---

## Python Examples (Copy-Paste + Real Responses)

Install `requests` once:
```bash
pip install requests
```

Save any snippet below as `demo.py` and run:
```bash
python3 demo.py
```

---

<a id="py-1-check-a-normal-person-clean-result"></a>
### 1. Check a Normal Person (Clean Result)

```python
import os
import json
import requests

API_KEY = os.environ["RAPIDAPI_KEY"]
BASE_URL = "https://compliance-data-provider.p.rapidapi.com"
HEADERS = {
    "Content-Type": "application/json",
    "x-rapidapi-key": API_KEY,
    "x-rapidapi-host": "compliance-data-provider.p.rapidapi.com",
}

payload = {
    "case_id": "signup-user-101",  # Optional: your own tracking ID
    "name": "Clara Lindqvist",
    "birth_year": 1991,            # Helps avoid false alarms on common names!
    "country": "SE",               # 2-letter country code (optional, recommended)
    "min_score": 0.65,             # Only flag matches scoring 0.65 or higher
}

response = requests.post(
    f"{BASE_URL}/v1/screen/person",
    headers=HEADERS,
    json=payload,
    timeout=10,
)
response.raise_for_status()  # Stops with a helpful error if status is 4xx/5xx

data = response.json()
print(json.dumps(data, indent=2))

if data["is_match"]:
    print("STOP — hold for manual review:", data["risk_level"])
else:
    print("CLEAR — safe to continue! Receipt ID:", data["audit_id"])
```

**Real response format (`200 OK`):**
```json
{
  "case_id": "signup-user-101",
  "query": {
    "name": "Clara Lindqvist",
    "entity_type": "Individual",
    "categories": null
  },
  "audit_id": "aud_0mzx9abc1_4f8e2a10c3d9",
  "screened_at_utc": "2026-12-29T17:30:00.123Z",
  "latency_ms": 18,
  "is_match": false,
  "threshold_used": 0.65,
  "risk_level": "CLEAR",
  "match_count": 0,
  "suppressed_count": 0,
  "suppressed_ids": [],
  "candidates_evaluated": 3,
  "format": "standard",
  "matches": [],
  "provenance": {
    "global_dataset_sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    "last_synced_at_utc": "2026-12-29T12:00:00Z",
    "total_canonical_entities": 58000
  },
  "disclaimer": "Informational compliance screening data compiled across global sanctions, watchlists, export controls, maritime, and corporate registry categories; not legal advice. Final compliance determinations remain the user's responsibility."
}
```

**What this means:** `is_match` is `false` and `risk_level` is `"CLEAR"`. Save `audit_id` in your database to prove later that you ran this check.

---

<a id="py-2-handle-a-false-positive-same-name-different-birthday"></a>
### 2. Handle a False Positive (Same Name, Different Birthday)

**Beginner mistake:** Do **NOT** just check `if len(data["matches"]) > 0:`!
When a real customer shares a name with a listed person born 36 years earlier, the API still returns the candidate in `matches[]` so your compliance team can see *why* it was cleared — **but** it sets `is_match: false` and `risk_level: "LOW"`.

```python
import os
import requests

HEADERS = {
    "Content-Type": "application/json",
    "x-rapidapi-key": os.environ["RAPIDAPI_KEY"],
    "x-rapidapi-host": "compliance-data-provider.p.rapidapi.com",
}

response = requests.post(
    "https://compliance-data-provider.p.rapidapi.com/v1/screen/entity",
    headers=HEADERS,
    json={
        "case_id": "kyc-dob-demo",
        "name": "Jane Doe",
        "entity_type": "Individual",
        "birth_year": 1988,
        "country": "GB",
        "min_score": 0.65,
    },
    timeout=10,
)
response.raise_for_status()
data = response.json()

print("Actionable match?", data["is_match"])   # False!
print("Overall risk:", data["risk_level"])     # "LOW"

for match in data["matches"]:
    hint = match["match_explanation"]["disposition_hint"]
    summary = match["match_explanation"]["summary"]
    print(f"- {match['primary_name']} | score={match['score']} | hint={hint}")
    print(f"  Reason: {summary}")
```

**Real response format (`200 OK`, synthetic example showing exact scoring math):**
```json
{
  "case_id": "kyc-dob-demo",
  "query": {
    "name": "Jane Doe",
    "entity_type": "Individual",
    "categories": null
  },
  "audit_id": "aud_0mzx9def2_7a1c3e5b9d0f",
  "screened_at_utc": "2026-12-29T17:30:12.405Z",
  "latency_ms": 22,
  "is_match": false,
  "threshold_used": 0.65,
  "risk_level": "LOW",
  "match_count": 1,
  "suppressed_count": 0,
  "suppressed_ids": [],
  "candidates_evaluated": 14,
  "format": "standard",
  "matches": [
    {
      "canonical_id": "cdp_example_fp_1952",
      "entity_type": "Individual",
      "primary_name": "JANE DOE",
      "score": 0.81,
      "is_match": false,
      "threshold_used": 0.65,
      "risk_tier": "HIGH",
      "coverage_categories": ["global_sanctions"],
      "categories": ["sanction"],
      "programs": ["SANCTIONS-PROGRAM-EXAMPLE"],
      "measures": ["asset_freeze"],
      "listed_on": "2022-03-15",
      "last_updated": "2026-11-01",
      "secondary_sanctions_risk": false,
      "has_export_controls": false,
      "has_crypto_wallets": false,
      "crypto_wallets": [],
      "websites": [],
      "emails": [],
      "aliases": ["DOE, Jane"],
      "non_latin_names": [],
      "birth_dates": ["1952"],
      "nationalities": ["GB"],
      "countries": ["GB"],
      "addresses": [],
      "positions": [],
      "identifiers": [],
      "vessel_info": {},
      "aircraft_info": {},
      "sanctions": [
        {
          "category": "global_sanctions",
          "programs": ["SANCTIONS-PROGRAM-EXAMPLE"],
          "measures": ["asset_freeze"],
          "secondary_sanctions_risk": false,
          "listed_on": "2022-03-15",
          "last_updated": "2026-11-01"
        }
      ],
      "match_explanation": {
        "matched_name": "JANE DOE",
        "name_similarity": 1.0,
        "phonetic_similarity": 1.0,
        "exact_identifier_hit": false,
        "disposition_hint": "LIKELY_FALSE_POSITIVE_DOB_CONFLICT",
        "summary": "Name resembles 'JANE DOE', but DOB conflict strongly indicates a false positive. Document DOB evidence to clear.",
        "factors": [
          {
            "feature": "name_similarity",
            "signal": "MATCH",
            "delta": 1.0,
            "detail": "Matched 'JANE DOE' (100% token-set similarity)"
          },
          {
            "feature": "birth_year",
            "signal": "CONFLICT",
            "delta": -0.28,
            "detail": "Candidate birth year(s) [1952] conflict with query 1988 (36-year gap)"
          },
          {
            "feature": "country",
            "signal": "BOOST",
            "delta": 0.06,
            "detail": "Jurisdiction/nationality match (GB)"
          },
          {
            "feature": "entity_type",
            "signal": "BOOST",
            "delta": 0.03,
            "detail": "Entity type matches (Individual)"
          }
        ]
      },
      "record_hash": "9c8f1a20e4d7b112"
    }
  ],
  "provenance": {
    "global_dataset_sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    "last_synced_at_utc": "2026-12-29T12:00:00Z",
    "total_canonical_entities": 58000
  },
  "disclaimer": "Informational compliance screening data compiled across global sanctions, watchlists, export controls, maritime, and corporate registry categories; not legal advice. Final compliance determinations remain the user's responsibility."
}
```

**Notice the exact math inside `match_explanation.factors`:**
`1.00` (name) `− 0.28` (36-year DOB conflict) `+ 0.06` (same country) `+ 0.03` (same type) = **`0.81`**.
Because the birthday conflicts by 36 years, `is_match` is **`false`** and top-level `risk_level` is **`"LOW"`**. You can also set `"include_false_positives": false` in your request body if you want those hidden completely.

---

<a id="py-3-silence-a-cleared-false-positive-suppressed_matches"></a>
### 3. Silence a Cleared False Positive (`suppressed_matches`)

Once a human reviews `cdp_example_fp_1952` and confirms it is not your customer, save its `canonical_id` and `record_hash` in your own database. Next time you re-screen that customer, pass them in `suppressed_matches`:
- If the watchlist record **has not changed**, it stays silenced (`risk_level: "CLEAR"`).
- If the watchlist record **changes later** (new alias, updated birthday, new sanction), the `record_hash` changes — so the API **automatically wakes the alert back up** and adds a `"suppression_reopened"` factor!

```python
import os
import requests

HEADERS = {
    "Content-Type": "application/json",
    "x-rapidapi-key": os.environ["RAPIDAPI_KEY"],
    "x-rapidapi-host": "compliance-data-provider.p.rapidapi.com",
}

response = requests.post(
    "https://compliance-data-provider.p.rapidapi.com/v1/screen/entity",
    headers=HEADERS,
    json={
        "name": "Jane Doe",
        "entity_type": "Individual",
        "birth_year": 1988,
        "country": "GB",
        "suppressed_matches": [
            {
                "canonical_id": "cdp_example_fp_1952",
                "record_hash": "9c8f1a20e4d7b112",
            }
        ],
    },
    timeout=10,
)
response.raise_for_status()
data = response.json()
print("risk_level:", data["risk_level"])          # "CLEAR"
print("suppressed_count:", data["suppressed_count"])  # 1
print("suppressed_ids:", data["suppressed_ids"])      # ["cdp_example_fp_1952"]
```

**Key fields returned (`200 OK`):**
```json
{
  "is_match": false,
  "risk_level": "CLEAR",
  "match_count": 0,
  "suppressed_count": 1,
  "suppressed_ids": ["cdp_example_fp_1952"],
  "matches": []
}
```

---

<a id="py-4-check-a-crypto-wallet-single"></a>
### 4. Check a Crypto Wallet (Single)

Works for **17 major blockchains** including BTC, ETH/EVM, TRX, USDT, SOL, XMR, and LTC. The API automatically preserves uppercase/lowercase properly (safe for Base58/Bech32 addresses).

```python
import os
import json
import requests

HEADERS = {
    "x-rapidapi-key": os.environ["RAPIDAPI_KEY"],
    "x-rapidapi-host": "compliance-data-provider.p.rapidapi.com",
}

wallet = "0x000000000000000000000000000000000000dEaD"
response = requests.get(
    f"https://compliance-data-provider.p.rapidapi.com/v1/screen/crypto/{wallet}",
    headers=HEADERS,
    timeout=10,
)
response.raise_for_status()
print(json.dumps(response.json(), indent=2))
```

**Real response format (`200 OK`, clean wallet):**
```json
{
  "audit_id": "aud_0mzx9ghi3_2b4d6f8a0c1e",
  "screened_at_utc": "2026-12-29T17:31:05.012Z",
  "latency_ms": 9,
  "address": "0x000000000000000000000000000000000000dead",
  "sanctioned": false,
  "chain": "EVM",
  "risk_level": "CLEAR",
  "matches": [],
  "provenance": {
    "global_dataset_sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    "last_synced_at_utc": "2026-12-29T12:00:00Z"
  },
  "disclaimer": "Informational compliance screening data compiled across global sanctions, watchlists, export controls, maritime, and corporate registry categories; not legal advice. Final compliance determinations remain the user's responsibility."
}
```

If `sanctioned` is `true`, `risk_level` is `"CRITICAL"` and `matches[]` contains the linked entity profile.

---

<a id="py-5-check-a-bank-swiftbic-email-domain--ship-imo"></a>
### 5. Check a Bank SWIFT/BIC, Email, Domain & Ship (IMO)

```python
import os
from urllib.parse import quote
import requests

BASE_URL = "https://compliance-data-provider.p.rapidapi.com"
HEADERS = {
    "x-rapidapi-key": os.environ["RAPIDAPI_KEY"],
    "x-rapidapi-host": "compliance-data-provider.p.rapidapi.com",
}

bic = requests.get(f"{BASE_URL}/v1/screen/bic/ABCDGB2LXXX", headers=HEADERS, timeout=10).json()
email = requests.get(f"{BASE_URL}/v1/screen/email/{quote('compliance@example.com', safe='')}", headers=HEADERS, timeout=10).json()
domain = requests.get(f"{BASE_URL}/v1/screen/domain/example.com", headers=HEADERS, timeout=10).json()
vessel = requests.get(f"{BASE_URL}/v1/screen/vessel/IMO1234567", headers=HEADERS, timeout=10).json()

print("BIC:", bic["bic"], "root:", bic["root_bic"], "sanctioned:", bic["sanctioned"])
print("Email:", email["email"], "domain:", email["domain"], "sanctioned:", email["sanctioned"])
print("Domain:", domain["domain"], "sanctioned:", domain["sanctioned"])
print("Vessel:", vessel["imo"], "valid check digit:", vessel["imo_check_digit_valid"], "sanctioned:", vessel["sanctioned"])
```

**Real response formats (`200 OK`, clean checks — `provenance` and `disclaimer` omitted below for readability):**

`GET /v1/screen/bic/ABCDGB2LXXX` (automatically checks both the 11-char branch and 8-char head office code):
```json
{
  "audit_id": "aud_0mzx9bic1_1a2b3c4d5e6f",
  "screened_at_utc": "2026-12-29T17:31:20.000Z",
  "latency_ms": 8,
  "bic": "ABCDGB2LXXX",
  "root_bic": "ABCDGB2L",
  "branch_code": "XXX",
  "country_code": "GB",
  "sanctioned": false,
  "risk_level": "CLEAR",
  "matches": []
}
```

`GET /v1/screen/vessel/IMO1234567`:
```json
{
  "audit_id": "aud_0mzx9imo1_6f5e4d3c2b1a",
  "screened_at_utc": "2026-12-29T17:31:21.000Z",
  "latency_ms": 7,
  "imo": "IMO1234567",
  "imo_check_digit_valid": true,
  "sanctioned": false,
  "risk_level": "CLEAR",
  "matches": []
}
```

`GET /v1/screen/domain/example.com`:
```json
{
  "audit_id": "aud_0mzx9dom1_9f8e7d6c5b4a",
  "screened_at_utc": "2026-12-29T17:31:22.000Z",
  "latency_ms": 7,
  "domain": "example.com",
  "sanctioned": false,
  "risk_level": "CLEAR",
  "matches": []
}
```
> **Good to know:** Shared consumer domains like `gmail.com`, `outlook.com`, or `facebook.com` always return `sanctioned: false` so an innocent person's email domain never triggers a false alarm.

---

<a id="py-6-get-a-proof-receipt--clearance-certificate"></a>
### 6. Get a Proof Receipt / Clearance Certificate

Use the `audit_id` from any earlier screening call to prove to a bank, auditor, or regulator *what* you checked and *when*.

```python
import os
import json
import requests

HEADERS = {
    "x-rapidapi-key": os.environ["RAPIDAPI_KEY"],
    "x-rapidapi-host": "compliance-data-provider.p.rapidapi.com",
}

audit_id = "aud_0mzx9abc1_4f8e2a10c3d9"  # Replace with a real audit_id from your screening call
cert = requests.get(
    f"https://compliance-data-provider.p.rapidapi.com/v1/audit/{audit_id}/certificate",
    headers=HEADERS,
    params={"format": "json"},  # Use "html" for a printable report!
    timeout=10,
)
cert.raise_for_status()
print(json.dumps(cert.json(), indent=2))
```

**Real response format (`200 OK`):**
```json
{
  "certificate_version": "1.0",
  "audit_id": "aud_0mzx9abc1_4f8e2a10c3d9",
  "screened_at_utc": "2026-12-29T17:30:00.123Z",
  "endpoint": "/v1/screen/person",
  "query_hash": "5d41402abc4b2a76b9719d911017c592...",
  "risk_level": "CLEAR",
  "match_count": 0,
  "top_score": 0,
  "dataset_sha256": "e3b0c44298fc1c149afbf4c8996fb924...",
  "verification_digest": "9f86d081884c7d659a2feaa0c55ad015...",
  "signature_algorithm": "HMAC-SHA256",
  "signature": "4b227777d4dd1fc61c6f884f48641d02...",
  "query_summary": {
    "name": "Clara Lindqvist",
    "entity_type": "Individual",
    "birth_date": null,
    "birth_year": 1991,
    "country": "SE",
    "has_identifier": false
  },
  "result_snapshot": {
    "risk_level": "CLEAR",
    "matched_ids": []
  },
  "statement": "This certificate attests that the referenced compliance screening query was executed at the recorded UTC timestamp against the cryptographically hashed dataset snapshot. Informational screening record; not legal advice."
}
```
> **Note:** Receipts are locked to your RapidAPI account — nobody else can read your `audit_id`.

---

<a id="py-7-check-a-company--hidden-parent-owners-kyb-50-rule"></a>
### 7. Check a Company & Hidden Parent Owners (KYB 50% Rule)

> **Plan required:** Pro / Ultra / Mega. (On the free Basic plan, use `/v1/screen/organization` for direct company checks.)

Even if a company name looks completely clean, regulations often restrict it if a **parent company** that owns 50%+ is sanctioned. This endpoint looks up the company's official ISO 17442 LEI corporate tree and screens the company, its direct parent, and its ultimate parent automatically.

```python
import os
import json
import requests

HEADERS = {
    "Content-Type": "application/json",
    "x-rapidapi-key": os.environ["RAPIDAPI_KEY"],
    "x-rapidapi-host": "compliance-data-provider.p.rapidapi.com",
}

response = requests.post(
    "https://compliance-data-provider.p.rapidapi.com/v1/screen/company-kyb",
    headers=HEADERS,
    json={
        "case_id": "vendor-onboarding-88",
        "company_name": "Example Meridian Freight Ltd",
        "country": "CY",
        "min_score": 0.65,
    },
    timeout=15,
)
response.raise_for_status()
data = response.json()
print(json.dumps(data, indent=2))

if data["indirect_sanctions_alert"]:
    print("ALERT — a parent owner matched active sanctions!")
```

**Real response format (`200 OK`, synthetic parent-hit scenario):**
```json
{
  "case_id": "vendor-onboarding-88",
  "audit_id": "aud_0mzx9kyb1_41b9e2d8c701",
  "screened_at_utc": "2026-12-29T17:32:00.210Z",
  "latency_ms": 145,
  "is_match": true,
  "risk_level": "HIGH",
  "indirect_sanctions_alert": true,
  "registry_available": true,
  "registry_cache_hit": false,
  "ownership_chain": [
    {
      "lei": "549300EXAMPLE0000001",
      "legal_name": "Example Meridian Freight Ltd",
      "jurisdiction": "CY",
      "status": "ACTIVE",
      "relationship": "TARGET",
      "sanctions_matches": [],
      "ownership_rule_alert": null
    },
    {
      "lei": "549300EXAMPLE0000099",
      "legal_name": "Example Meridian Holdings JSC",
      "jurisdiction": "RU",
      "status": "ACTIVE",
      "relationship": "ULTIMATE_PARENT",
      "sanctions_matches": [
        {
          "canonical_id": "cdp_example_parent_099",
          "entity_type": "Organization",
          "primary_name": "EXAMPLE MERIDIAN HOLDINGS JSC",
          "score": 0.94,
          "is_match": true,
          "risk_tier": "CRITICAL"
        }
      ],
      "ownership_rule_alert": "FIFTY_PERCENT_OWNERSHIP_RISK: ULTIMATE_PARENT 'Example Meridian Holdings JSC' (LEI 549300EXAMPLE0000099) matched active sanctions lists."
    }
  ],
  "provenance": {
    "global_dataset_sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    "last_synced_at_utc": "2026-12-29T12:00:00Z"
  },
  "disclaimer": "Informational compliance screening data compiled across global sanctions, watchlists, export controls, maritime, and corporate registry categories; not legal advice. Final compliance determinations remain the user's responsibility."
}
```
*(Nested match arrays inside `sanctions_matches` return the exact same fields shown in Example 2.)*

---

<a id="py-8-screen-up-to-25-people-or-50-wallets-at-once-batch"></a>
### 8. Screen Up to 25 People or 50 Wallets at Once (Batch)

> **Plan required:** Pro / Ultra / Mega. Each item in the batch counts as 1 screened entity on your plan quota (returned in the `X-RapidAPI-Billing: EntitiesScreened=<N>` response header).

```python
import os
import json
import requests

BASE_URL = "https://compliance-data-provider.p.rapidapi.com"
HEADERS = {
    "Content-Type": "application/json",
    "x-rapidapi-key": os.environ["RAPIDAPI_KEY"],
    "x-rapidapi-host": "compliance-data-provider.p.rapidapi.com",
}

# Batch up to 25 people/companies in one call
res = requests.post(
    f"{BASE_URL}/v1/screen/batch",
    headers=HEADERS,
    json={
        "entities": [
            {"case_id": "row-1", "name": "Clara Lindqvist", "entity_type": "Individual", "country": "SE"},
            {"case_id": "row-2", "name": "Northwind Precision Tools GmbH", "entity_type": "Organization", "country": "DE"},
        ]
    },
    timeout=15,
)
res.raise_for_status()
print(json.dumps(res.json(), indent=2))
```

**Real response format (`200 OK`):**
```json
{
  "audit_id": "aud_0mzx9bat1_11aa22bb33cc",
  "screened_at_utc": "2026-12-29T17:32:10.000Z",
  "latency_ms": 29,
  "batch_size": 2,
  "risk_level": "CLEAR",
  "results": [
    {
      "index": 0,
      "case_id": "row-1",
      "query": "Clara Lindqvist",
      "is_match": false,
      "threshold_used": 0.55,
      "risk_level": "CLEAR",
      "match_count": 0,
      "suppressed_count": 0,
      "suppressed_ids": [],
      "candidates_evaluated": 3,
      "matches": []
    },
    {
      "index": 1,
      "case_id": "row-2",
      "query": "Northwind Precision Tools GmbH",
      "is_match": false,
      "threshold_used": 0.55,
      "risk_level": "CLEAR",
      "match_count": 0,
      "suppressed_count": 0,
      "suppressed_ids": [],
      "candidates_evaluated": 1,
      "matches": []
    }
  ],
  "provenance": {
    "global_dataset_sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    "last_synced_at_utc": "2026-12-29T12:00:00Z"
  },
  "disclaimer": "Informational compliance screening data compiled across global sanctions, watchlists, export controls, maritime, and corporate registry categories; not legal advice. Final compliance determinations remain the user's responsibility."
}
```

---

<a id="py-9-shorter-code-using-the-included-python-client"></a>
### 9. Shorter Code Using the Included Python Client

Once you understand the examples above, use [`sdk/python/compliance_client.py`](./sdk/python/compliance_client.py) — it adds automatic retries on rare server hiccups:

```python
import os
from sdk.python.compliance_client import ComplianceClient

client = ComplianceClient(api_key=os.environ["RAPIDAPI_KEY"])

person = client.screen_entity("Clara Lindqvist", entity_type="Individual", birth_year=1991, country="SE")
bic = client.screen_bic("ABCDGB2LXXX")
domain = client.screen_domain("example.com")
risk = client.get_jurisdiction_risk("GB")
changes = client.get_changes(since_iso="2026-12-01T00:00:00Z", limit=25)
cert = client.get_certificate(person["audit_id"])

print(person["risk_level"], bic["sanctioned"], domain["sanctioned"], risk["risk_tier"], changes["count"])
```

---

## TypeScript Examples (Copy-Paste + Real Responses)

No `npm install` needed! Node.js 18+ already includes `fetch`.
Save any example below as `demo.ts` and run:
```bash
npx tsx demo.ts
```

---

<a id="ts-1-check-a-company-clean-result"></a>
### 1. Check a Company (Clean Result)

```typescript
const API_KEY = process.env.RAPIDAPI_KEY;
if (!API_KEY) {
  throw new Error("Set RAPIDAPI_KEY in your terminal first!");
}

const BASE_URL = "https://compliance-data-provider.p.rapidapi.com";
const HEADERS = {
  "Content-Type": "application/json",
  "x-rapidapi-key": API_KEY,
  "x-rapidapi-host": "compliance-data-provider.p.rapidapi.com",
};

async function main() {
  const res = await fetch(`${BASE_URL}/v1/screen/organization`, {
    method: "POST",
    headers: HEADERS,
    body: JSON.stringify({
      case_id: "b2b-vendor-42",
      name: "Northwind Precision Tools GmbH",
      country: "DE",
      min_score: 0.65,
    }),
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${await res.text()}`);
  }

  const data = await res.json();
  console.log(JSON.stringify(data, null, 2));

  if (data.is_match) {
    console.log("STOP — review required:", data.risk_level);
  } else {
    console.log("CLEAR — receipt ID:", data.audit_id);
  }
}

main().catch(console.error);
```

**Real response format (`200 OK`):**
```json
{
  "case_id": "b2b-vendor-42",
  "query": {
    "name": "Northwind Precision Tools GmbH",
    "entity_type": "Organization",
    "categories": null
  },
  "audit_id": "aud_0mzx9org1_8c2f09a3e71b",
  "screened_at_utc": "2026-12-29T17:33:00.512Z",
  "latency_ms": 14,
  "is_match": false,
  "threshold_used": 0.65,
  "risk_level": "CLEAR",
  "match_count": 0,
  "suppressed_count": 0,
  "suppressed_ids": [],
  "candidates_evaluated": 1,
  "format": "standard",
  "matches": [],
  "provenance": {
    "global_dataset_sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    "last_synced_at_utc": "2026-12-29T12:00:00Z",
    "total_canonical_entities": 58000
  },
  "disclaimer": "Informational compliance screening data compiled across global sanctions, watchlists, export controls, maritime, and corporate registry categories; not legal advice. Final compliance determinations remain the user's responsibility."
}
```

---

<a id="ts-2-check-a-person--decide-what-your-app-should-do"></a>
### 2. Check a Person & Decide What Your App Should Do

Copy this simple `if / else` pattern into any Express, Fastify, or Next.js API route:

```typescript
interface ScreeningMatch {
  canonical_id: string;
  primary_name: string;
  score: number;
  is_match: boolean;
  record_hash: string;
  match_explanation: {
    disposition_hint: string;
    summary: string;
  };
}

interface ScreeningResponse {
  audit_id: string | null;
  is_match: boolean;
  risk_level: "CLEAR" | "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  suppressed_count: number;
  matches: ScreeningMatch[];
}

async function screenSignupUser(name: string, birthYear: number, country: string) {
  const res = await fetch("https://compliance-data-provider.p.rapidapi.com/v1/screen/entity", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-rapidapi-key": process.env.RAPIDAPI_KEY!,
      "x-rapidapi-host": "compliance-data-provider.p.rapidapi.com",
    },
    body: JSON.stringify({
      name,
      entity_type: "Individual",
      birth_year: birthYear,
      country,
      min_score: 0.65,
      // Optional: if a name matches almost 100% (e.g. 0.93+), don't let a wrong country hide it
      name_match_boosting_threshold: 0.93,
    }),
  });

  if (!res.ok) {
    throw new Error(`Screening failed (${res.status}): ${await res.text()}`);
  }

  const result = (await res.json()) as ScreeningResponse;

  // 1. Block or hold real hits for a human compliance reviewer
  if (result.is_match) {
    return { action: "HOLD_FOR_REVIEW", risk: result.risk_level, auditId: result.audit_id, matches: result.matches };
  }

  // 2. Log auto-cleared false positives (like a 36-year DOB conflict) for your audit trail
  if (result.matches.length > 0) {
    const first = result.matches[0];
    console.log("Auto-cleared candidate:", first.canonical_id, first.match_explanation.disposition_hint);
    return { action: "ALLOW_AND_LOG", risk: result.risk_level, auditId: result.audit_id };
  }

  // 3. Completely clean!
  return { action: "ALLOW", risk: "CLEAR", auditId: result.audit_id };
}

screenSignupUser("Jane Doe", 1988, "GB").then(console.log).catch(console.error);
```

**Console output for the synthetic `Jane Doe` (1988) DOB false-positive case:**
```json
{
  "action": "ALLOW_AND_LOG",
  "risk": "LOW",
  "auditId": "aud_0mzx9def2_7a1c3e5b9d0f"
}
```
*(See [Python Example 2](#py-2-handle-a-false-positive-same-name-different-birthday) for the full JSON body returned by `/v1/screen/entity`.)*

---

<a id="ts-3-check-a-crypto-wallet--batch-of-wallets"></a>
### 3. Check a Crypto Wallet & Batch of Wallets

- **Single wallet (`GET /v1/screen/crypto/{address}`):** Works on the free **Basic** plan.
- **Batch up to 50 wallets (`POST /v1/screen/crypto/batch`):** Requires **Pro / Ultra / Mega**.

```typescript
const BASE_URL = "https://compliance-data-provider.p.rapidapi.com";
const HEADERS = {
  "Content-Type": "application/json",
  "x-rapidapi-key": process.env.RAPIDAPI_KEY!,
  "x-rapidapi-host": "compliance-data-provider.p.rapidapi.com",
};

async function checkWallets() {
  // Single check (works on free Basic plan)
  const singleRes = await fetch(
    `${BASE_URL}/v1/screen/crypto/0x000000000000000000000000000000000000dEaD`,
    { headers: HEADERS }
  );
  console.log("Single:", await singleRes.json());

  // Batch check up to 50 wallets (Pro / Ultra / Mega plan)
  const batchRes = await fetch(`${BASE_URL}/v1/screen/crypto/batch`, {
    method: "POST",
    headers: HEADERS,
    body: JSON.stringify({
      case_id: "payout-batch-007",
      addresses: [
        "0x000000000000000000000000000000000000dEaD",
        "bc1q00000000000000000000000000000000000000",
      ],
    }),
  });
  console.log("Batch:", await batchRes.json());
}

checkWallets().catch(console.error);
```

**Real response format for `POST /v1/screen/crypto/batch` (`200 OK`):**
```json
{
  "case_id": "payout-batch-007",
  "audit_id": "aud_0mzx9cry1_33dd44ee55ff",
  "screened_at_utc": "2026-12-29T17:33:15.102Z",
  "latency_ms": 11,
  "batch_size": 2,
  "sanctioned_count": 0,
  "risk_level": "CLEAR",
  "results": [
    {
      "address": "0x000000000000000000000000000000000000dead",
      "sanctioned": false,
      "chain": "EVM",
      "risk_level": "CLEAR",
      "matches": []
    },
    {
      "address": "bc1q00000000000000000000000000000000000000",
      "sanctioned": false,
      "chain": "BTC_BECH32",
      "risk_level": "CLEAR",
      "matches": []
    }
  ],
  "provenance": {
    "global_dataset_sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    "last_synced_at_utc": "2026-12-29T12:00:00Z"
  },
  "disclaimer": "Informational compliance screening data compiled across global sanctions, watchlists, export controls, maritime, and corporate registry categories; not legal advice. Final compliance determinations remain the user's responsibility."
}
```

---

<a id="ts-4-check-a-bank-swiftbic-domain--ship-imo--mmsi"></a>
### 4. Check a Bank SWIFT/BIC, Domain & Ship (IMO / MMSI)

```typescript
const BASE_URL = "https://compliance-data-provider.p.rapidapi.com";
const HEADERS = {
  "x-rapidapi-key": process.env.RAPIDAPI_KEY!,
  "x-rapidapi-host": "compliance-data-provider.p.rapidapi.com",
};

async function checkIdentifiers() {
  const [bic, domain, mmsi] = await Promise.all([
    fetch(`${BASE_URL}/v1/screen/bic/ABCDGB2LXXX`, { headers: HEADERS }).then((r) => r.json()),
    fetch(`${BASE_URL}/v1/screen/domain/example.com`, { headers: HEADERS }).then((r) => r.json()),
    fetch(`${BASE_URL}/v1/screen/vessel/mmsi/235000001`, { headers: HEADERS }).then((r) => r.json()),
  ]);

  console.log({ bic, domain, mmsi });
}

checkIdentifiers().catch(console.error);
```

**Real response format for `GET /v1/screen/vessel/mmsi/235000001` (`200 OK`):**
```json
{
  "audit_id": "aud_0mzx9mms1_22cc33dd44ee",
  "screened_at_utc": "2026-12-29T17:33:20.000Z",
  "latency_ms": 8,
  "mmsi": "235000001",
  "mid": "235",
  "mid_flag_iso2": "GB",
  "sanctioned": false,
  "risk_level": "CLEAR",
  "vessel_info": {},
  "matches": [],
  "provenance": {
    "global_dataset_sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    "last_synced_at_utc": "2026-12-29T12:00:00Z"
  },
  "disclaimer": "Informational compliance screening data compiled across global sanctions, watchlists, export controls, maritime, and corporate registry categories; not legal advice. Final compliance determinations remain the user's responsibility."
}
```
*(See [Python Example 5](#py-5-check-a-bank-swiftbic-email-domain--ship-imo) for BIC and domain response shapes.)*

---

<a id="ts-5-check-a-company--parent-owners-kyb-50-rule"></a>
### 5. Check a Company & Parent Owners (KYB 50% Rule)

> **Plan required:** Pro / Ultra / Mega.

```typescript
import { ComplianceClient } from "./sdk/typescript/compliance-client";

const client = new ComplianceClient({ apiKey: process.env.RAPIDAPI_KEY! });

async function checkVendor() {
  const kyb = await client.screenCompanyKyb({
    case_id: "vendor-onboarding-88",
    company_name: "Example Meridian Freight Ltd",
    country: "CY",
    min_score: 0.65,
  });

  if (kyb.indirect_sanctions_alert) {
    console.log("HOLD VENDOR — a parent company is sanctioned!", kyb.ownership_chain);
  } else {
    console.log("Vendor and checked parent owners are clear. Audit ID:", kyb.audit_id);
  }
}

checkVendor().catch(console.error);
```
*(See [Python Example 7](#py-7-check-a-company--hidden-parent-owners-kyb-50-rule) for the full `ownership_chain` JSON response.)*

---

<a id="ts-6-followthemoney-format-formatftm"></a>
### 6. FollowTheMoney Format (`?format=ftm`)

If your tools already read FollowTheMoney (`FtM`) data (lowercase country codes, `schema`, `properties`, `features`), just add `?format=ftm`:

```typescript
const res = await fetch(
  "https://compliance-data-provider.p.rapidapi.com/v1/screen/entity?format=ftm",
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-rapidapi-key": process.env.RAPIDAPI_KEY!,
      "x-rapidapi-host": "compliance-data-provider.p.rapidapi.com",
    },
    body: JSON.stringify({
      name: "Jane Doe",
      entity_type: "Individual",
      birth_year: 1988,
      country: "GB",
    }),
  }
);
console.log(await res.json());
```

**Real `matches[0]` item format when `?format=ftm` is set:**
```json
{
  "id": "cdp_example_fp_1952",
  "schema": "Person",
  "caption": "JANE DOE",
  "score": 0.81,
  "match": false,
  "target": true,
  "first_seen": "2022-03-15",
  "last_seen": "2026-11-01",
  "datasets": ["global_sanctions"],
  "referents": ["cdp_example_fp_1952"],
  "features": {
    "name_similarity": 1.0,
    "birth_year": -0.28,
    "country": 0.06,
    "entity_type": 0.03
  },
  "properties": {
    "name": ["JANE DOE"],
    "topics": ["sanction"],
    "alias": ["DOE, Jane"],
    "birthDate": ["1952"],
    "nationality": ["gb"],
    "country": ["gb"],
    "programId": ["SANCTIONS-PROGRAM-EXAMPLE"]
  }
}
```

---

<a id="ts-7-track-daily-changes--country-risk"></a>
### 7. Track Daily Changes & Country Risk

Instead of re-checking your entire database every day, poll `/v1/changes` to see what was **added**, **updated**, or **removed**. Use `/v1/jurisdictions/{iso2}` for a quick country overview.

```typescript
import { ComplianceClient } from "./sdk/typescript/compliance-client";

const client = new ComplianceClient({ apiKey: process.env.RAPIDAPI_KEY! });

async function checkUpdatesAndRisk() {
  const changes = await client.getChanges("2026-12-01T00:00:00Z", 50);
  const countryRisk = await client.getJurisdictionRisk("GB");
  console.log("Recent changes:", changes);
  console.log("Country risk:", countryRisk);
}

checkUpdatesAndRisk().catch(console.error);
```

**Real response format for `GET /v1/changes` (`200 OK`):**
```json
{
  "since": "2026-12-01T00:00:00Z",
  "limit": 50,
  "count": 2,
  "has_more": false,
  "changes": [
    {
      "id": 1042,
      "canonical_id": "cdp_example_new_001",
      "change_type": "added",
      "entity_type": "Organization",
      "coverage_categories": ["global_sanctions"],
      "changed_at_utc": "2026-12-28T06:00:00Z",
      "dataset_sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
    },
    {
      "id": 1043,
      "canonical_id": "cdp_example_upd_002",
      "change_type": "updated",
      "entity_type": "Vessel",
      "coverage_categories": ["global_sanctions", "maritime"],
      "changed_at_utc": "2026-12-28T12:00:00Z",
      "dataset_sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
    }
  ],
  "dataset_sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  "last_synced_at_utc": "2026-12-29T12:00:00Z"
}
```

**Real response format for `GET /v1/jurisdictions/GB` (`200 OK`):**
```json
{
  "iso2": "GB",
  "risk_tier": "LOW",
  "total_entities": 12,
  "sanctioned_entities": 9,
  "export_control_entities": 3,
  "maritime_vessels": 0,
  "secondary_sanctions_entities": 0,
  "crypto_linked_entities": 0,
  "dataset_sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  "last_synced_at_utc": "2026-12-29T12:00:00Z",
  "disclaimer": "Informational compliance screening data compiled across global sanctions, watchlists, export controls, maritime, and corporate registry categories; not legal advice. Final compliance determinations remain the user's responsibility."
}
```
*(Numbers above are illustrative placeholders — your live call returns current database counts.)*

---

<a id="ts-8-download-a-clearance-certificate-json-or-printable-html"></a>
### 8. Download a Clearance Certificate (JSON or Printable HTML)

```typescript
import { writeFile } from "node:fs/promises";

async function savePrintableCertificate(auditId: string) {
  const res = await fetch(
    `https://compliance-data-provider.p.rapidapi.com/v1/audit/${encodeURIComponent(auditId)}/certificate?format=html`,
    {
      headers: {
        "x-rapidapi-key": process.env.RAPIDAPI_KEY!,
        "x-rapidapi-host": "compliance-data-provider.p.rapidapi.com",
      },
    }
  );
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);

  const html = await res.text();
  await writeFile(`certificate-${auditId}.html`, html, "utf8");
  console.log(`Saved printable certificate: certificate-${auditId}.html`);
}

savePrintableCertificate("aud_0mzx9abc1_4f8e2a10c3d9").catch(console.error);
```
Open the saved `.html` file in any browser and hit **Print → Save as PDF** for a clean regulator-ready proof sheet!

---

<a id="ts-9-shorter-code-using-the-included-typescript-client"></a>
### 9. Shorter Code Using the Included TypeScript Client

Use [`sdk/typescript/compliance-client.ts`](./sdk/typescript/compliance-client.ts) (zero dependencies — works in Node 18+, Deno, Bun, and edge runtimes):

```typescript
import { ComplianceClient } from "./sdk/typescript/compliance-client";

const client = new ComplianceClient({ apiKey: process.env.RAPIDAPI_KEY! });

const org = await client.screenEntity({
  name: "Northwind Precision Tools GmbH",
  entity_type: "Organization",
  country: "DE",
  min_score: 0.65,
});
const wallet = await client.screenCryptoWallet("0x000000000000000000000000000000000000dEaD");
const imo = await client.screenVesselImo("IMO1234567");
const cert = await client.getClearanceCertificate(String(org.audit_id), "json");

console.log(org.risk_level, wallet.sanctioned, imo.sanctioned, cert.verification_digest);
```

---

## How to Read Any API Response (Plain-English Cheat Sheet)

| Field | What it means | Beginner tip |
|---|---|---|
| `is_match` | `true` = real hit needs human review. `false` = clear or auto-cleared false positive. | **Always check `is_match` first**, not `matches.length`! |
| `risk_level` | Overall summary: `CLEAR`, `LOW`, `MEDIUM`, `HIGH`, or `CRITICAL`. | `CLEAR` = proceed. `LOW` = false positive logged. `MEDIUM`/`HIGH`/`CRITICAL` = review. |
| `score` | Similarity score from `0.0` to `1.0`. | Can drop when a birthday or entity type conflicts. |
| `audit_id` | Unique receipt ID (starts with `aud_`). | Save it! Pass it to `/v1/audit/{audit_id}/certificate` anytime. |
| `record_hash` | Fingerprint of a matched watchlist entry. | Pass `{ canonical_id, record_hash }` in `suppressed_matches` to silence cleared false positives until data changes. |
| `case_id` | Your own tracking ID echoed right back. | Great for tying API results to your database user/order IDs. |
| `sanctioned` | Returned by exact lookups (`crypto`, `bic`, `email`, `domain`, `vessel`). | Simple boolean: `true` or `false`. |
| `indirect_sanctions_alert` | Returned by `company-kyb`. | `true` if a parent owner matched active sanctions. |

### What every `disposition_hint` means

| `disposition_hint` | Plain-English Meaning | What to Do |
|---|---|---|
| `EXACT_IDENTIFIER_HIT` | Exact match on a wallet, passport, tax ID, IMO, MMSI, BIC, email, or domain | Stop & escalate immediately |
| `STRONG_MATCH_REVIEW_REQUIRED` | Very close name match with no conflicting birthday/type | Hold for manual review |
| `POTENTIAL_MATCH_VERIFY_SECONDARY_ATTRS` | Partial match — could be the same entity or a coincidence | Ask for DOB, passport, or address |
| `LIKELY_FALSE_POSITIVE_DOB_CONFLICT` | Name looked similar, but birthday differs by 5+ years | Usually safe to approve & save evidence |
| `LIKELY_FALSE_POSITIVE_TYPE_CONFLICT` | Name looked similar, but person vs. company doesn't match | Usually safe to approve & save evidence |
| `LOW_CONFIDENCE_NOISE` | Weak similarity | Ignore / clear |

---

## Common Errors & How to Fix Them

All errors return clean JSON so you can debug in seconds:

### `403 Forbidden` — Wrong/missing key or wrong URL
```json
{
  "type": "https://complianceapis.com/errors/forbidden",
  "title": "Origin access restricted",
  "status": 403,
  "detail": "Direct origin calls require valid RapidAPI gateway authentication."
}
```
**How to fix:**
1. Check that you are calling `https://compliance-data-provider.p.rapidapi.com` (NOT `api.complianceapis.com` directly).
2. Make sure **both** `x-rapidapi-key` and `x-rapidapi-host: compliance-data-provider.p.rapidapi.com` are set.
3. On the free **Basic** plan, remember `/v1/screen/batch`, `/v1/screen/crypto/batch`, and `/v1/screen/company-kyb` are restricted to paid plans.

### `422 Unprocessable Entity` — Something in your input is invalid
```json
{
  "type": "https://complianceapis.com/errors/validation",
  "title": "Invalid screening request payload",
  "status": 422,
  "detail": "name: name must be at least 2 characters"
}
```
**How to fix:** Read the `detail` message — common culprits are a 1-letter `name`, a `birth_year` in the future, an LEI that isn't 20 characters, or an IMO that isn't 7 digits.

### `429 Too Many Requests` — Quota or rate limit reached
**How to fix:** You used your monthly call limit (100/month on Basic) or sent too many requests per second. Upgrade on RapidAPI or add `?record_audit=false` during testing if you only need to avoid creating test receipts.

### `5xx Server Error` — Rare temporary glitch
**How to fix:** Wait 0.5 seconds and retry once (both included clients in `sdk/` already retry automatically with backoff).

---

## Beginner FAQ

- **Do I need to install any special compliance library?** No. Just `requests` in Python or built-in `fetch` in Node 18+/TypeScript.
- **How do I check if the API is alive without spending a paid check?** Call `GET /v1/status` — it returns `{"status": "ok"}`.
- **How does batch billing work?** A batch of 10 wallets or 10 people is **1 HTTP request**, and the response header `X-RapidAPI-Billing: EntitiesScreened=10` reports 10 screened items against your custom quota.
- **How do I test formats like BIC, IMO, LEI, or wallet casing without calling the API?** Use the free browser tools at https://complianceapis.com/tools.
- **Where should I store my API key?** In environment variables (`RAPIDAPI_KEY`) or a `.env` file added to `.gitignore`. Never commit keys to GitHub or put them in frontend browser JavaScript!
- **Is this legal advice?** No — it is informational screening data. Final compliance decisions belong to your organization.

---

## What Else Is in This Repo

| Path | Description |
|---|---|
| `sdk/python/compliance_client.py` | Typed Python 3.10+ client (`requests`) with retries, `suppressed_matches`, KYB, batch, changes & certificates |
| `sdk/typescript/compliance-client.ts` | Zero-dependency TypeScript client (Node 18+, Edge, Deno, Bun) with retries & typed options |
| `mcp/claude_desktop_config.json` | Copy-paste MCP config for Claude Desktop |
| `mcp/cursor_mcp.json` | Copy-paste MCP config for Cursor IDE (`.cursor/mcp.json`) |
| `workflows/n8n-sanctions-screening.json` | Importable n8n workflow branching on `is_match` and `disposition_hint` |
| `workflows/google-sheets-batch-screening.gs` | Google Apps Script for chunked 25-row batch screening in Sheets |
| `examples/stripe-connect-kyb.ts` | Stripe Connect KYB webhook guard helper |
| `examples/web3-wallet-middleware.ts` | Web3 / DeFi single & 50-wallet batch screening helper |
| `openapi/openapi.json` | Full OpenAPI 3.1 specification (all 20 endpoints) |

---

## AI Agents (MCP) & No-Code Workflows

- **Claude Desktop / Cursor MCP:** Copy [`mcp/claude_desktop_config.json`](./mcp/claude_desktop_config.json) or [`mcp/cursor_mcp.json`](./mcp/cursor_mcp.json). Full guide: https://complianceapis.com/integrations/claude-cursor-mcp-compliance-agent
- **AI Catalog (PulseMCP / Agent Discovery):** `https://api.complianceapis.com/.well-known/ai-catalog.json`
- **n8n, Zapier, Make, Google Sheets, Stripe Connect, HubSpot, Salesforce, Web3:** https://complianceapis.com/integrations

---

## License & Disclaimer

MIT — see [LICENSE](./LICENSE).

Informational compliance screening data only; not legal advice. Final compliance determinations remain the sole responsibility of the integrating organization. Questions or feedback: `info@complianceapis.com`.
