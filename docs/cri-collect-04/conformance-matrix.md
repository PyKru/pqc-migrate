# CRI-COLLECT-04 — Phase B conformance matrix

Machine-readable SoT: `discovery/conformance/matrix.ts` (`CONFORMANCE_MATRIX`).

**Legend**

| Cell | Meaning |
|---|---|
| **universal** | Check applies to all such collectors with the same expected behavior from normative contracts |
| **collector-specific** | Same check id; binding/oracle differs (documented in adapter profile) |
| **unsupported** | Not contracted for this collector — **requires explicit exemption** (never a silent skip) |

Expected behavior is derived from COLLECT-01/02/03 + discovery SPI + independent fixtures — **never** from copying collector JSON dumps.

## Matrix (check × collector)

| Check | certificates | pkcs12 | tls-endpoint | source-code | dependencies | ssh | kubernetes-tls | tls-config | apache-tls | passive-network |
|---|---|---|---|---|---|---|---|---|---|---|
| C1 Determinism | universal | universal | collector-specific | universal | universal | universal | universal | universal | universal | universal |
| C2 Provenance | universal | universal | unsupported | unsupported | unsupported | universal | universal | universal | universal | unsupported |
| C3 Evidence integrity | universal | universal | collector-specific | collector-specific | collector-specific | universal | universal | universal | universal | collector-specific |
| C4 Evidence-state | universal | universal | universal | universal | universal | universal | universal | universal | universal | universal |
| C5 Confidence | universal | universal | universal | universal | universal | universal | universal | universal | universal | universal |
| C6 Secret safety | universal | universal | universal | universal | universal | universal | universal | universal | universal | universal |
| C7 Resource safety | universal | universal | collector-specific | universal | universal | universal | universal | universal | universal | universal |
| C8 Idempotency / duplicates | universal | universal | collector-specific | universal | universal | universal | universal | universal | universal | universal |
| C9 Failure / partial | universal | universal | universal | universal | universal | universal | universal | universal | universal | universal |

## Check summaries

| ID | Title | Normative expectation |
|---|---|---|
| C1 | Determinism | Same offline fixtures → same `observationId` set across two collects |
| C2 | Provenance | Option A: `sharedProvenance` present; `sourceKind` is shared enum (never `collectionSourceKind`); `provenanceImpliesCertification === false` |
| C3 | Evidence integrity | `contentFingerprint` matches independently computed digest of fixture binding inputs (file-bytes / derived-string / **telemetry-artifact-hash = sha256(fixture file bytes)** — never format-only 64-hex) |
| C4 | Evidence-state | `observationKind` within profile; no illegal promotion (e.g. tls-config → `DIRECTLY_OBSERVED`) |
| C5 | Confidence | Ordinal band ceilings from `calibrateConfidence`; no inflation |
| C6 | Secret safety | No private-key PEM / custody MAC on observation, metadata, failure, log/exception, or serialized-report surfaces (04A expand) |
| C7 | Resource safety | Oversized-only → `FILE_TOO_LARGE` partial/skipped with stable reason; silent zero-obs fails (04A/R4) |
| C8 | Idempotency | Unique ids within a collect; stable across re-collect |
| C9 | Failure / partial | Honest `CollectionStatus`; incomplete ≠ fabricated complete (`code: OK` + `failed` forbidden) |

## Exemptions (explicit)

See adapter registry `discovery/conformance/adapters/registry.ts` and `docs/cri-collect-04/operator.md`. Unsupported C2 cells for collectors without Option A overlay each carry a written exemption.

**04A:** `tls-endpoint` C1 is **not** exempt (evaluated on shape-double). `kubernetes-tls` C3 no-obs exemption **removed**. Residual tracking: `docs/cri-collect-04a/remediation-delta.md` (do not duplicate IR register).
