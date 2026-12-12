# Interoperability Report

## CycloneDX CBOM

| Spec | Platform support | Evidence | Notes |
|---|---|---|---|
| **1.6** | Export / validate / import | DOC + ST (`core/interop/cbom`, `docs/cbom-interoperability.md`) | Structural + pinned AJV; full upstream CLI XML suite **not** claimed |
| **1.7** | **Supported** (dual with 1.6; schema pin **1.7.2**) | CRI-CBOM-017 / #104 · `PINNED.json` · BENCH-04 `synthetic-1.7-valid` · consumer matrix | Default export `specVersion=1.7`; `--spec-version 1.6` retained; unsupported reject retargeted to **1.8** |
| 1.4 | Not a first-class target | — | Competitors may still ingest 1.4 |

### Demonstrated 1.6 / 1.7 behaviors (DOC/ST)

- Cryptographic-asset mapping with `parameterSetIdentifier` where available.  
- Preserve producer tool metadata on ingest.  
- Dedupe on `bom-ref`; unsupported types visible.  
- Private keys never exported.  
- Round-trip preservation of cryptographic-asset refs (documented).  
- Lossy-detectable 1.7→1.6 conversion (`convertCbomSpecVersion`).  
- 1.7 fields when known: `algorithmFamily`, `ellipticCurve`, `relatedCryptographicAssets`, `key-wrap`.

### 1.7 residual gaps (public ecosystem)

CBOMkit/sonar-cryptography and Dependency-Track live exchange remain **NE**. CycloneDX CLI JSON Pass recorded for v0.33.1 (not CI-pinned). Tip honesty land **NOT APPROVED**. See `docs/cbom-1.7-consumer-matrix.md` and `docs/cbom-gold/`.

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

1. Dual 1.6/1.7 product path landed (CRI-CBOM-017); keep consumer matrix honest (DT/CBOMkit/Theia **NE**).  
2. Acquire golden CBOMkit 1.6 (+ 1.7) fixtures for authorized IV interop probes.  
3. Expand `docs/cbom-gold/` per-collector property-bag gold without outrunning evidence quality.
