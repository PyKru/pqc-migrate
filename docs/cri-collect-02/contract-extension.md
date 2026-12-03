---
cursor:
  subagentId: "bc-1b1363e1-ebb0-5499-9cd0-041a2634ae52"
---

# CRI-COLLECT-02 — Contract extension (kubernetes-tls)

Extends CRI-COLLECT-01 Option A / observation contracts onto a **new** Model B collector. **Does not invent a parallel inventory SoT.** Distinct from ENGINEERING-01 SSH COLLECT-02.

## Normative fields

| Field | Value |
|---|---|
| `collectorId` | `kubernetes-tls` |
| `collectionSourceKind` | `filesystem_k8s_tls` |
| Evidence ref kind | `discovery-k8s-tls-secret-artifact` |
| Observation kind | **`PARSED_FROM_CONFIGURATION`** (Secret filesystem manifest) |
| Method | `k8s-tls-secret-x509-parse` |
| Confidence band | `k8s-tls-secret-parse` (ordinal; not calibrated probability) |
| Provenance `sourceKind` | `automated_harness` (never `filesystem_k8s_tls`) |
| `trustClass` | `locally_reproducible` |
| INV-CUST gate | Required for exposure CONFIRMED |
| `contentFingerprint` | SHA-256 of **Secret manifest file bytes** |
| Cert material digest | `fingerprintSha256` of decoded tls.crt DER (distinct from file binding) |
| `provenanceImpliesCertification` | false |

## Wire reuse (not duplicated)

- `DiscoveryEvidence.collectionSourceKind?: CollectionSourceKind` (extended with `filesystem_k8s_tls`)
- `DiscoveryEvidence.sharedProvenance?: EvidenceProvenance`
- CBOM props: all evidence slots via `pqcmigrate:evidence.{i}.*` (CL-06 / K2-06 closed by CRI-COLLECT-05)

## Explicit non-claims

- Filesystem Secret YAML ≠ live Kubernetes API inventory (ADV-DISC-009)
- `tls.key` never decoded / inventoried
- Opaque Secrets without tls.crt ignored
- SoftHSM / physical HSM unrelated
- Passive-network and SSH collectors unchanged
- Model A estate merge not opened (ADR 0002)
