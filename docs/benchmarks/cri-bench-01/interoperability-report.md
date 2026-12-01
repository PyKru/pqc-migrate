# Interoperability Report

## CycloneDX CBOM

| Spec | Platform support | Evidence | Notes |
|---|---|---|---|
| **1.6** | Export / validate / import | DOC + ST (`core/interop/cbom`, `docs/cbom-interoperability.md`) | Structural validator; full upstream JSON Schema suite **not** claimed |
| **1.7** | **Not supported** | `isSupportedSpecVersion` accepts only `1.6` / `1.6.0` | Reject path exists; round-trip **NE** |
| 1.4 | Not a first-class target | — | Competitors may still ingest 1.4 |

### Demonstrated 1.6 behaviors (DOC/ST)

- Cryptographic-asset mapping with `parameterSetIdentifier` where available.  
- Preserve producer tool metadata on ingest.  
- Dedupe on `bom-ref`; unsupported types visible.  
- Private keys never exported.  
- Round-trip preservation of cryptographic-asset refs (documented).

### 1.7 gap analysis (public ecosystem)

CycloneDX 1.7 matures CBOM (cryptography registry enums, `relatedCryptographicAssets`, deprecations). CBOMkit/sonar-cryptography publicly tracks 1.7 output as an open epic while emitting 1.6 today.  
**BENCH-01:** no product change authorized to add 1.7; record as interop gap + recommendation.

## CBOMkit relationship

| Exchange | Status |
|---|---|
| Consume CBOMkit 1.6 CBOM | Plausible via import after validate — **live fixture exchange NE** |
| Produce CBOMkit-equivalent source findings | **Not** feature parity; different discovery approach |
| Side-by-side detection rates | **NE** |

## Other integrations (workflow coverage)

| Integration | Status |
|---|---|
| CLI research/impact/reconcile | Implemented; ENG-16 IV for freshness honesty |
| CVR authenticated review | Phase 2 IV with limitations |
| Migration planning / hybrid crypto helpers | Present; production orchestration not “done” |
| Continuous feed ingestion | Unauthorized / not demonstrated |
| Production cryptographic migration automation | Unauthorized / not demonstrated |

## Interop recommendations (non-authorizing)

1. When authorized: add CycloneDX **1.7** validate/import path with explicit version selection; keep 1.6 default until consumers ready.  
2. Acquire golden CBOMkit 1.6 (+ future 1.7) fixtures for IV interop probes.  
3. Publish a conformance matrix (produce/consume) separate from marketing.
