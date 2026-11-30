# Passive-network adapter review (independent)

**Commit:** `482f113`

## Pipeline (code-grounded)

```text
runDiscovery / passiveNetworkCollector.collect
  → ingestPassiveTelemetryRoots(roots)
      → ingestZeekRoot | ingestSuricataRoot | ingestNetflowRoot | ingestNormalizedRoot
  → correlatePassiveEvents
  → correlatedToObservations → DiscoveryObservation[]
  → deduplicateAssets (identity.ts) → inventory
```

| Stage | Files |
|-------|-------|
| Collector entry | `discovery/collectors/passive-network/index.ts` |
| Zeek | `adapters/zeek.ts` |
| Suricata | `adapters/suricata.ts` |
| NetFlow | `adapters/netflow.ts` |
| Normalized | `adapters/normalized.ts` |
| Correlation | `correlate.ts` |
| Inventory mapping | `to-observations.ts` |
| Bounds / reads | `bounds.ts`, `adapters/common.ts` → `discovery/safe-fs.ts` |

## Zeek

**Supported:** JSONL ssl-like rows; TSV with `#fields`; conn.log as flow-only; x509 as cert metadata without handshake crypto flag.

**Not supported:** `weird.log`; `#types` validation; ClientHello/ServerHello record types; `client_supported_groups` / offered-group lists (assignments to `advertisedKeyExchangeGroups` are dead/`undefined`).

**Direct vs correlated vs unavailable:**

| Property | Zeek path |
|----------|-----------|
| version, cipher, server_name, established | Direct from ssl row when present |
| curve / named_group | Treated as **selected** (provenance `negotiated`) — no offer list |
| cert fingerprints / key_alg / sig_alg | Direct when fields present |
| TLS 1.3 KEX from cipher | Correctly **refused** |
| TLS 1.2 KEX class from cipher | Inferred when curve absent |
| Offered groups | **Unavailable** in normalizer |

**Finding PN-IND-ZEEK-01 (Medium):** Malformed JSONL lines are skipped via `parseJsonLine → null` without a structured `MALFORMED_*` failure (`PASS-ADV-11` PARTIAL).

## Suricata

EVE JSON/JSONL TLS events; flow events non-crypto; JA3/JA4-only → `cryptographicEvidence=false` (**verified** PASS-ADV-02/03). Malformed JSON → `MALFORMED_JSON` (**verified**).

Confidence should remain lower than Zeek when field richness differs — currently both map to the same observation kind/confidence heuristic based largely on `handshakeStatus`.

## NetFlow

**Hard negatives verified:** TCP/443 and UDP/443 without enrichment never set `cryptographicEvidence` (`PASS-ADV-01`). Enrichment requires explicit provenance (`hasExplicitTlsEnrichment`).

## Normalized import

Accepts pre-shaped events; demotes `cryptographicEvidence` if version/cipher missing. Risk: trusted shape could bypass adapter-specific skepticism — documented limitation; schema check is structural only.
