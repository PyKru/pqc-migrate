---
cursor:
  subagentId: "bc-1b1363e1-ebb0-5499-9cd0-041a2634ae52"
---

# CRI-COLLECT-02 — Implementation report (SEC-REVIEW Stage 2)

| Field | Value |
|---|---|
| Task | **CRCR-63** / Stage 2 after `CRI-SEC-REVIEW-02` |
| Vertical | **Kubernetes TLS Secret filesystem** (`kubernetes-tls`) |
| Why this gap | Certificates collector covers `.pem/.crt` only; SSH COLLECT-02 already shipped in ENGINEERING-01; cloud/live K8s API needs ADV-DISC-009; SoftHSM/KMS fixture inventory risks SoftHSM-as-hardware claims |
| PR | https://cursor.com/codebase/krutik-shah/pqc-migrate/pull/52 |
| Branch | `cursor/cri-sec-review-02-stage1-ae52` |
| Stage 1 IR | **VERIFIED_WITH_LIMITATIONS** — [`../cri-sec-review-02/independent-review.md`](../cri-sec-review-02/independent-review.md) |
| Stage 2 IR | **PENDING** — stop after this pack |
| Recorded | 2026-12-03T09:02Z (UTC) |

## Summary

One new Model B collector vertical: parse local Kubernetes `Secret` YAML/JSON of type `kubernetes.io/tls`, decode **tls.crt** public material only, attach Option A shared provenance (`filesystem_k8s_tls`), bind INV-CUST to **Secret file bytes**, refuse private keys. Not a live cluster API collector.

## Modules

| Path | Role |
|---|---|
| `discovery/collectors/kubernetes-tls.ts` | Collector SPI implementation |
| `capabilities/discovery/k8s-tls-provenance.ts` | Option A bridge + overlay |
| `discovery/k8s-tls-provenance.ts` | Compat re-export |
| `capabilities/discovery/{orchestrator,scope,confidence,types,index}.ts` | Registry, defaults, band, `CollectionSourceKind` |
| `examples/discovery-lab/k8s-tls/` | Synthetic lab fixtures |
| `tests/unit/discovery-engine/k8s-tls-collect-02.test.ts` | Adversarial / contract suite (**10**) |

## Contract (vs SSH / certificates)

| Field | Certificates | SSH | **kubernetes-tls** |
|---|---|---|---|
| `collectorId` | `certificates` | `ssh` | **`kubernetes-tls`** |
| `collectionSourceKind` | `filesystem_x509` | `filesystem_ssh` | **`filesystem_k8s_tls`** |
| Evidence ref kind | `discovery-certificate-artifact` | `discovery-ssh-artifact` | **`discovery-k8s-tls-secret-artifact`** |
| Observation kind | `DIRECTLY_OBSERVED` | `PARSED_FROM_CONFIGURATION` | **`PARSED_FROM_CONFIGURATION`** |
| Method | `x509-parse` | ssh-* | **`k8s-tls-secret-x509-parse`** |
| `contentFingerprint` | cert file bytes | source file bytes | **Secret YAML file bytes** |
| Cert identity | `fingerprintSha256` | n/a (pub fp) | **`fingerprintSha256` (decoded tls.crt)** |
| Provenance `sourceKind` | never collection profile | same | **same (`automated_harness`)** |
| Live API | n/a | n/a | **Not claimed (ADV-DISC-009 deferred)** |

## Verification

| Probe | Result |
|---|---|
| `tsc --noEmit` | pass |
| `vitest` k8s-tls-collect-02 | **10/10** |
| certificates + ssh suites | **18/18** (no regression) |
| `npm run boundaries` | unexpectedViolations **[]** |
| CodeQL dashboard alerts | **Still PENDING_AUTH** — do **not** claim cleared |

## Holds preserved

CRI-00 EXTERNAL_HOLD · Phase 3 / BENCH **NOT_AUTHORIZED** · no prod crypto · no rename · no SoftHSM-as-hardware · no dual-inventory merge · never `CONTINUOUS_INGESTION_READY` · no query-filter weaken.
