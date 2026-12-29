/**
 * Zero-dependency TypeScript client for ComplianceAPIs (Node 18+, Edge, Deno, Bun).
 * Why: Provides typed methods with 5xx exponential backoff, stateless suppressed_matches
 * delta whitelisting, and verifiable clearance certificate retrieval.
 */

export interface SuppressedMatch {
  canonical_id: string;
  record_hash: string;
}

export interface ScreenEntityOptions {
  case_id?: string;
  name: string;
  entity_type?: "Individual" | "Organization" | "Vessel" | "Aircraft" | "Any";
  birth_date?: string;
  birth_year?: number;
  country?: string;
  identifier?: string;
  categories?: string[];
  min_score?: number;
  name_match_boosting_threshold?: number;
  suppressed_matches?: SuppressedMatch[];
  limit?: number;
  include_false_positives?: boolean;
  record_audit?: boolean;
}

export interface CompanyKybOptions {
  case_id?: string;
  company_name?: string;
  lei?: string;
  country?: string;
  min_score?: number;
  record_audit?: boolean;
}

export interface ComplianceClientOptions {
  apiKey: string;
  baseUrl?: string;
  rapidApiHost?: string;
  maxRetries?: number;
}

/**
 * Lightweight HTTP client for all ComplianceAPIs REST endpoints.
 */
export class ComplianceClient {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly rapidApiHost: string;
  private readonly maxRetries: number;

  constructor(options: ComplianceClientOptions) {
    if (!options.apiKey?.trim()) {
      throw new Error("ComplianceClient requires a non-empty apiKey");
    }
    this.apiKey = options.apiKey.trim();
    this.baseUrl = (options.baseUrl ?? "https://compliance-data-provider.p.rapidapi.com").replace(/\/+$/, "");
    this.rapidApiHost = options.rapidApiHost ?? "compliance-data-provider.p.rapidapi.com";
    this.maxRetries = options.maxRetries ?? 3;
  }

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    for (let attempt = 0; attempt < this.maxRetries; attempt++) {
      const res = await fetch(`${this.baseUrl}${path}`, {
        ...init,
        headers: {
          "Content-Type": "application/json",
          "x-rapidapi-key": this.apiKey,
          "x-rapidapi-host": this.rapidApiHost,
          ...(init.headers ?? {}),
        },
      });
      if (res.status >= 500 && attempt < this.maxRetries - 1) {
        await new Promise((resolve) => setTimeout(resolve, 250 * 2 ** attempt));
        continue;
      }
      if (!res.ok) {
        const detail = await res.text().catch(() => "");
        throw new Error(`ComplianceAPIs HTTP ${res.status}: ${detail}`);
      }
      return (await res.json()) as T;
    }
    throw new Error("ComplianceAPIs request retries exhausted");
  }

  /** Screen an individual, organization, vessel, or aircraft. */
  screenEntity(payload: ScreenEntityOptions, format: "standard" | "ftm" = "standard") {
    const qs = format === "ftm" ? "?format=ftm" : "";
    return this.request<Record<string, unknown>>(`/v1/screen/entity${qs}`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  /** Screen up to 25 entities in one batch request. */
  screenBatch(entities: ScreenEntityOptions[], recordAudit = true) {
    return this.request<Record<string, unknown>>("/v1/screen/batch", {
      method: "POST",
      body: JSON.stringify({ entities, record_audit: recordAudit }),
    });
  }

  /** Screen a company and traverse direct + ultimate ISO 17442 LEI parents (50% rule). */
  screenCompanyKyb(payload: CompanyKybOptions) {
    return this.request<Record<string, unknown>>("/v1/screen/company-kyb", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  /** Screen a single blockchain wallet address with network format classification. */
  screenCryptoWallet(address: string, recordAudit = true) {
    const qs = recordAudit ? "" : "?record_audit=false";
    return this.request<Record<string, unknown>>(
      `/v1/screen/crypto/${encodeURIComponent(address)}${qs}`
    );
  }

  /** Screen up to 50 blockchain wallet addresses in a single call. */
  screenCryptoBatch(addresses: string[], caseId?: string, recordAudit = true) {
    return this.request<Record<string, unknown>>("/v1/screen/crypto/batch", {
      method: "POST",
      body: JSON.stringify({ case_id: caseId, addresses, record_audit: recordAudit }),
    });
  }

  /** Screen an ISO 9362 SWIFT/BIC bank code (checks branch and 8-char root). */
  screenBic(bic: string, recordAudit = true) {
    const qs = recordAudit ? "" : "?record_audit=false";
    return this.request<Record<string, unknown>>(`/v1/screen/bic/${encodeURIComponent(bic)}${qs}`);
  }

  /** Screen a corporate domain or website hostname. */
  screenDomain(domain: string, recordAudit = true) {
    const qs = recordAudit ? "" : "?record_audit=false";
    return this.request<Record<string, unknown>>(
      `/v1/screen/domain/${encodeURIComponent(domain)}${qs}`
    );
  }

  /** Screen a maritime vessel by 7-digit IMO number. */
  screenVesselImo(imo: string, recordAudit = true) {
    const qs = recordAudit ? "" : "?record_audit=false";
    return this.request<Record<string, unknown>>(
      `/v1/screen/vessel/${encodeURIComponent(imo)}${qs}`
    );
  }

  /** Poll ongoing monitoring delta changes since an ISO-8601 UTC timestamp. */
  getChanges(sinceIso?: string, limit = 100) {
    const params = new URLSearchParams({ limit: String(limit) });
    if (sinceIso) params.set("since", sinceIso);
    return this.request<Record<string, unknown>>(`/v1/changes?${params.toString()}`);
  }

  /** Retrieve an ISO-2 jurisdiction compliance risk profile. */
  getJurisdictionRisk(iso2: string) {
    return this.request<Record<string, unknown>>(
      `/v1/jurisdictions/${encodeURIComponent(iso2.toUpperCase())}`
    );
  }

  /** Retrieve a verifiable JSON or printable HTML clearance certificate for an audit_id. */
  getClearanceCertificate(auditId: string, format: "json" | "html" = "json") {
    return this.request<Record<string, unknown>>(
      `/v1/audit/${encodeURIComponent(auditId)}/certificate?format=${format}`
    );
  }
}
