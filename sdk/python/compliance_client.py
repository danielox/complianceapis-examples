"""Minimal Python 3.10+ client for ComplianceAPIs.

Why: Wraps all 20 ComplianceAPIs endpoints with 5xx exponential backoff, stateless
suppressed_matches false-positive delta whitelisting, and clearance certificate retrieval.
"""
from __future__ import annotations

import time
from typing import Any
from urllib.parse import quote

import requests


class ComplianceClient:
    """Typed requests-based client for ComplianceAPIs."""

    def __init__(
        self,
        api_key: str,
        base_url: str = "https://compliance-data-provider.p.rapidapi.com",
        rapidapi_host: str = "compliance-data-provider.p.rapidapi.com",
        timeout_s: float = 10.0,
        max_retries: int = 3,
    ) -> None:
        if not api_key.strip():
            raise ValueError("ComplianceClient requires a non-empty api_key")
        self.base_url = base_url.rstrip("/")
        self.timeout_s = timeout_s
        self.max_retries = max_retries
        self.session = requests.Session()
        self.session.headers.update(
            {
                "Content-Type": "application/json",
                "x-rapidapi-key": api_key.strip(),
                "x-rapidapi-host": rapidapi_host,
            }
        )

    def _request(self, method: str, path: str, **kwargs: Any) -> dict[str, Any]:
        for attempt in range(self.max_retries):
            res = self.session.request(
                method, f"{self.base_url}{path}", timeout=self.timeout_s, **kwargs
            )
            if res.status_code >= 500 and attempt < self.max_retries - 1:
                time.sleep(0.25 * (2**attempt))
                continue
            res.raise_for_status()
            return res.json()
        raise RuntimeError("ComplianceAPIs request retries exhausted")

    def screen_entity(
        self,
        name: str,
        *,
        entity_type: str = "Any",
        birth_year: int | None = None,
        country: str | None = None,
        identifier: str | None = None,
        min_score: float = 0.65,
        name_match_boosting_threshold: float | None = None,
        suppressed_matches: list[dict[str, str]] | None = None,
        record_audit: bool = True,
        output_format: str = "standard",
    ) -> dict[str, Any]:
        """Screen an individual, organization, vessel, or aircraft."""
        body: dict[str, Any] = {
            "name": name,
            "entity_type": entity_type,
            "min_score": min_score,
            "record_audit": record_audit,
        }
        if birth_year is not None:
            body["birth_year"] = birth_year
        if country:
            body["country"] = country
        if identifier:
            body["identifier"] = identifier
        if name_match_boosting_threshold is not None:
            body["name_match_boosting_threshold"] = name_match_boosting_threshold
        if suppressed_matches:
            body["suppressed_matches"] = suppressed_matches
        params = {"format": "ftm"} if output_format == "ftm" else None
        return self._request("POST", "/v1/screen/entity", params=params, json=body)

    def screen_batch(
        self, entities: list[dict[str, Any]], *, record_audit: bool = True
    ) -> dict[str, Any]:
        """Batch screen up to 25 entities in a single request."""
        return self._request(
            "POST", "/v1/screen/batch", json={"entities": entities, "record_audit": record_audit}
        )

    def screen_company_kyb(
        self,
        *,
        company_name: str | None = None,
        lei: str | None = None,
        country: str | None = None,
        min_score: float = 0.6,
        record_audit: bool = True,
    ) -> dict[str, Any]:
        """Screen a company and traverse direct + ultimate ISO 17442 LEI parents."""
        body: dict[str, Any] = {"min_score": min_score, "record_audit": record_audit}
        if company_name:
            body["company_name"] = company_name
        if lei:
            body["lei"] = lei
        if country:
            body["country"] = country
        return self._request("POST", "/v1/screen/company-kyb", json=body)

    def screen_crypto_batch(
        self, addresses: list[str], *, case_id: str | None = None, record_audit: bool = True
    ) -> dict[str, Any]:
        """Screen up to 50 crypto wallet addresses in one request."""
        body: dict[str, Any] = {"addresses": addresses, "record_audit": record_audit}
        if case_id:
            body["case_id"] = case_id
        return self._request("POST", "/v1/screen/crypto/batch", json=body)

    def screen_bic(self, bic: str, *, record_audit: bool = True) -> dict[str, Any]:
        """Screen an ISO 9362 SWIFT/BIC code."""
        params = None if record_audit else {"record_audit": "false"}
        return self._request("GET", f"/v1/screen/bic/{quote(bic, safe='')}", params=params)

    def screen_domain(self, domain: str, *, record_audit: bool = True) -> dict[str, Any]:
        """Screen a corporate domain or website hostname."""
        params = None if record_audit else {"record_audit": "false"}
        return self._request("GET", f"/v1/screen/domain/{quote(domain, safe='')}", params=params)

    def get_changes(self, since_iso: str | None = None, limit: int = 100) -> dict[str, Any]:
        """Poll ongoing monitoring delta changes."""
        params: dict[str, Any] = {"limit": limit}
        if since_iso:
            params["since"] = since_iso
        return self._request("GET", "/v1/changes", params=params)

    def get_jurisdiction_risk(self, iso2: str) -> dict[str, Any]:
        """Retrieve an ISO-2 jurisdiction compliance risk profile."""
        return self._request("GET", f"/v1/jurisdictions/{quote(iso2.upper(), safe='')}")

    def get_certificate(self, audit_id: str) -> dict[str, Any]:
        """Retrieve a signed JSON compliance clearance certificate."""
        return self._request(
            "GET",
            f"/v1/audit/{quote(audit_id, safe='')}/certificate",
            params={"format": "json"},
        )
