# CRI-DISCOVERY-PKCS12-01 Phase B — Operator Guide

## What it does

The `pkcs12` collector walks scoped filesystem roots for `.p12` / `.pfx` candidates and extracts **public X.509 certificates** from unambiguous `certBag` entries when the container unlocks with an **empty password**.

## What it does not do

- Emit private-key bytes, PBE passwords, or secretBag contents
- Unlock non-empty passwords (MVP) — returns `PASSWORD_REQUIRED`
- Inventory JKS / Java keystores (follow-on)
- Claim runtime use, negotiated TLS, or assurance elevation
- Open cloud / live K8s APIs
- Treat PEM private keys renamed `.p12` as success inventory

## Labels

| Field | Value |
|---|---|
| `collectorId` | `pkcs12` |
| `collectionSourceKind` | `filesystem_pkcs12` |
| Provenance `sourceKind` | shared enum only (`automated_harness` / …) — **never** `filesystem_pkcs12` |
| Provenance evidence kind | `discovery-pkcs12-artifact` |
| `observationKind` | `DIRECTLY_OBSERVED` |
| Confidence band | `pkcs12-cert-parse` (ordinal; not calibrated probability) |

## Parser pin (IR-O4)

| Item | Pin |
|---|---|
| PKCS#12 / bag path | **`pkijs@4.0.1`** (exact) + **`asn1js@4.1.0`** (exact) |
| Public cert fields | Node **`crypto.X509Certificate`** on extracted certBag DER only |
| Forbidden | `node-forge`, openssl CLI subprocess, `tls.createSecureContext({ pfx })` inventory, dual-parser fallback |

## Budgets

| Budget | Cap | Failure code |
|---|---|---|
| File size | `scope.maxFileBytes` (default 2_000_000) | `FILE_TOO_LARGE` |
| Nesting (`safeContentsBag`) | 4 | `NESTING_BUDGET` |
| Bag count | 64 | `BAG_COUNT_BUDGET` |
| Post-decode expansion | 4_000_000 bytes | `DECODE_TOO_LARGE` |
| Per-file decode wall time | 2_000 ms | `PARSE_BUDGET` |
| On-disk scratch for decrypted bags | **0** | N/A (forbidden) |

L2 adversarial canaries cover bag-count, decode-expansion, wall-time, and CRL-only containers — see [`../cri-discovery-pkcs12-01-l2/`](../cri-discovery-pkcs12-01-l2/).

## Memory / wipe honesty (S6)

| What product does | What product does **not** claim |
|---|---|
| Zero-fills the empty-password buffer in `finally` | Scrubbing all `pkijs.PFX` internal decrypted fields after `parseInternalValues` |
| Drops the raw container `Buffer` after parse | OS-/runtime-level memory zeroization or anti-forensics |
| Classifies key/shrouded bags by OID without decoding bagValue; never copies key octets into observations / CBOM / diagnostics | That library-private heap is free of residual decrypted state |

Process-local inventory under the pinned library remains the threat boundary; key non-emission is enforced by refuse-first doctrine + canaries, not by unsupported wipe guarantees.

## Bag outcomes (MVP)

| Bag | Outcome |
|---|---|
| certBag (X.509) | Public cert observation |
| pkcs8ShroudedKeyBag / keyBag | Refuse key bytes; with certBags → partial public extract + `PRIVATE_KEY_BAG_REFUSED` |
| secretBag | `SECRET_BAG_REFUSED` |
| crlBag | `CRL_BAG_SKIPPED` (out of MVP) |
| unknown OID | **Whole-container refuse** `AMBIGUOUS_BAG_STRUCTURE` (no cert emit) |

## Fingerprints

- Evidence `contentFingerprint` binds **container file bytes**
- Certificate DER fingerprint recorded on the asset / notes (`certificateDerFingerprint`)

## CBOM

Uses existing `discoveryInventoryToCbom` with **`per-evidence-only`** confidence. No invented path-ref `dependsOn` from P12 keys. CL-06 remains closed.

## Related docs

- Phase A contracts: [`../cri-discovery-pkcs12-01-phase-a/`](../cri-discovery-pkcs12-01-phase-a/)
- Operator matrix: [`../discovery/collector-support-matrix.md`](../discovery/collector-support-matrix.md)
- Known limitations: [`../discovery/known-limitations.md`](../discovery/known-limitations.md)
