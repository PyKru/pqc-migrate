# E2E-EXP-02 — Separate certificate identity from TLS service identity

**Status:** Implemented (implementation track — independent reverification not yet performed)  
**Finding:** High — certificate fingerprint identity collapsed distinct TLS services  
**Package:** `0.1.0`

## Original defect

`computeAssetId` used `fingerprintSha256` as the dominant identity key for all asset types that carried a fingerprint, including `tls-endpoint`. Two services sharing one certificate (or observed with the same fingerprint) merged into one asset.

## Root cause

Fingerprint-first identity treated certificate material as a universal service key.

## Identity model (after)

| Identity | Keying | Notes |
|---|---|---|
| Certificate material | `assetType=certificate` + fingerprint + environment | Dedupes certificate observations |
| TLS service | `assetType=tls-endpoint` + endpoint + environment | Fingerprint is association, not identity |
| Observation | `observationId` | Preserved under merge |
| Relationship | `relatedAssetIds` | Service → certificate asset id |

```text
Passive telemetry
  → tls-endpoint observation (endpoint+env identity)
  → relatedAssetIds → certificate asset id
  → companion certificate observation (fingerprint identity)
  → deduplicateAssets (services stay distinct; certs merge)
```

## Before / after

**Before:** two endpoints, same fingerprint → one `tls-endpoint` asset (conflicts maybe recorded).  
**After:** two `tls-endpoint` assets + shared `certificate` asset linked via `relatedAssetIds`.

**Rotation:** same endpoint+environment → same service id; fingerprint change recorded as conflict + metadata (`priorCertificateFingerprints` / `latestObservedCertificateFingerprint`).

## Adversarial coverage

`tests/unit/discovery-engine/service-certificate-identity.test.ts`

- A shared certificate  
- B certificate rotation  
- D same IP, different ports  
- E same hostname, different environments  
- Certificate-type fingerprint dedupe preserved  

SEM-REG-11 updated to stop requiring fingerprint-driven service collapse.

## Limitations

- Endpoint string is still a coarse service key (SNI/host:port); NAT/LB backends remain ambiguous and are not invented as distinct backends.
- Environment defaults to `"unknown"` for passive telemetry unless collectors supply it.
- Historical inventories computed under the old identity formula are not rewritten.
