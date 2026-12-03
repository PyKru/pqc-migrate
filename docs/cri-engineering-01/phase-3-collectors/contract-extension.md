---
cursor:
  subagentId: "bc-98aa43b8-b633-5919-a16c-8e35d6cae162"
---

# CRI-COLLECT-02 — Contract extension (SSH vertical)

Extends CRI-COLLECT-01 Option A / observation contracts onto `ssh`. **Does not invent a parallel inventory SoT.**

## Normative deltas vs certificates

| Field | Certificates (COLLECT-01) | SSH (COLLECT-02) |
|---|---|---|
| `collectorId` | `certificates` | `ssh` |
| `collectionSourceKind` | `filesystem_x509` | `filesystem_ssh` |
| Evidence ref kind | `discovery-certificate-artifact` | `discovery-ssh-artifact` |
| Observation kind | `DIRECTLY_OBSERVED` | **`PARSED_FROM_CONFIGURATION`** (locked weaker) |
| Methods | `x509-parse` | `ssh-public-key-parse` / `ssh-config-parse` |
| Provenance `sourceKind` | `automated_harness` (never collection profile) | same rule (never `filesystem_ssh`) |
| `trustClass` | `locally_reproducible` | same |
| INV-CUST gate | Required for CONFIRMED | same |
| `contentFingerprint` binding | Raw certificate file bytes | **Raw SSH source-file bytes** (host-key + config); key identity on `publicKeyFingerprint` |
| `provenanceImpliesCertification` | false | false |

## Wire fields reused (not duplicated)

- `DiscoveryEvidence.collectionSourceKind?: CollectionSourceKind` (already includes `filesystem_ssh`)
- `DiscoveryEvidence.sharedProvenance?: EvidenceProvenance`
- CBOM props: `pqcmigrate:evidence.{i}.collectionSourceKind`, `sharedProvenance*`, digest — CRI-COLLECT-05 emits **all** evidence slots (CL-06 closed)

## New SoT modules

| Path | Role |
|---|---|
| `capabilities/discovery/ssh-provenance.ts` | Bridge + overlay helpers |
| `discovery/ssh-provenance.ts` | Compat re-export |

## Explicit non-claims

- SSH config HostKeyAlgorithms ≠ negotiated session  
- Public-key parse ≠ host authenticity proof  
- SoftHSM / physical HSM unrelated  
- Passive-network semantics unchanged  
