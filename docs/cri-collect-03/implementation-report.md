---
cursor:
  subagentId: "bc-2865aeed-833e-52e3-85fb-b6083405089e"
---

# CRI-COLLECT-03 — Implementation report

| Field | Value |
|---|---|
| Task | **CRCR-64** / `CRI-COLLECT-03` |
| Vertical | **TLS terminator configuration** (`tls-config`) |
| Why this gap | Certificates cover PEM/CRT bytes; k8s-tls covers Secret manifests; estates declare nginx/HAProxy protocol/cipher/path policy with no Model B collector |
| PR | https://cursor.com/codebase/krutik-shah/pqc-migrate/pull/53 |
| Branch | `cursor/cri-collect-03-tls-config-089e` |
| Tip SHA | `a7b5f8b9527adfbe8a235815c49da450a27b1ed1` |
| IR | **PENDING** — Independent Reviewer `bc-82ed3448` owns `independent-review.md` |
| Recorded | 2026-12-03T16:40Z (UTC) |

## Summary

One new Model B collector vertical: parse local nginx/HAProxy TLS terminator configs for **configuration-declared** protocols, cipher lists, and certificate/key **path references**. Option A shared provenance (`filesystem_tls_config`), INV-CUST binds **config file bytes**, refuses private-key PEM bodies, never opens path refs, never claims runtime use or negotiated crypto. Not a live API collector.

Also fixes the #52 registry snapshot lag in `discovery-leaf-orchestrator-extract.test.ts` (expected collector ids now include `kubernetes-tls` + `tls-config`).

## Modules

| Path | Role |
|---|---|
| `discovery/collectors/tls-config.ts` | Collector SPI implementation |
| `capabilities/discovery/tls-config-provenance.ts` | Option A bridge + overlay |
| `discovery/tls-config-provenance.ts` | Compat re-export |
| `capabilities/discovery/{orchestrator,scope,confidence,types,index}.ts` | Registry, defaults, band, `CollectionSourceKind` |
| `examples/discovery-lab/tls-config/` | Synthetic lab fixtures |
| `tests/unit/discovery-engine/tls-config-collect-03.test.ts` | Adversarial / contract suite |

## Contract (vs peers)

| Field | Certificates | kubernetes-tls | **tls-config** |
|---|---|---|---|
| `collectorId` | `certificates` | `kubernetes-tls` | **`tls-config`** |
| `collectionSourceKind` | `filesystem_x509` | `filesystem_k8s_tls` | **`filesystem_tls_config`** |
| Evidence ref kind | `discovery-certificate-artifact` | `discovery-k8s-tls-secret-artifact` | **`discovery-tls-config-artifact`** |
| Observation kind | `DIRECTLY_OBSERVED` | `PARSED_FROM_CONFIGURATION` | **`PARSED_FROM_CONFIGURATION`** |
| Method | `x509-parse` | `k8s-tls-secret-x509-parse` | **`tls-terminator-config-parse`** |
| Asset type | `certificate` | `certificate` | **`configuration`** |
| `contentFingerprint` | cert file bytes | Secret file bytes | **config file bytes** |
| Cert fingerprint | yes | yes (decoded tls.crt) | **never (path refs only)** |
| Live API | n/a | Not claimed | **Not claimed** |

## Verification (Worker host)

| Probe | Result |
|---|---|
| `./node_modules/.bin/tsc --noEmit` | pass |
| `vitest` tls-config-collect-03 | **21/21** |
| certificates + ssh + k8s-tls + orchestrator leaf | **53/53** combined with above |
| `npm run boundaries` | unexpectedViolations **[]** |
| CodeQL dashboard alerts | **Still PENDING_AUTH** — do **not** claim cleared |

## Holds preserved

CRI-00 EXTERNAL_HOLD · Phase 3 / BENCH **NOT_AUTHORIZED** · no prod crypto · no SoftHSM-as-hardware · no dual-inventory merge · never `CONTINUOUS_INGESTION_READY` · ADV-DISC-009 live/cloud deferred · no historical assurance verdict rewrite.
