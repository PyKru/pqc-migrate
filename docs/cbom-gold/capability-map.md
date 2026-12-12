# CBOM engine capability map (Phase 0 → CBOM-EX-001)

**Audited tip (freeze parent):** `fd70e144eb85374e1a287a2d50109fc262657482`  
**Classifications are evidence-backed, not marketing.**

| Area | Class | Evidence |
|---|---|---|
| Model B inventory domain | **IMPLEMENTED_CORE** | `capabilities/discovery/types.ts`, `orchestrator.ts` |
| Discovery → CBOM bridge | **IMPLEMENTED_CORE** | `capabilities/discovery/cbom-bridge.ts` |
| COLLECT-05 evidence aggregation | **IMPLEMENTED_CORE** | `capabilities/discovery/cbom-aggregation.ts` |
| Ordinal confidence bands | **IMPLEMENTED_CORE** | `capabilities/discovery/confidence.ts` |
| Shared-domain provenance overlays | **IMPLEMENTED_PARTIAL** | `capabilities/discovery/*-provenance.ts` |
| INV-CUST custody receipts | **IMPLEMENTED_CORE** | `capabilities/discovery/inventory-custody.ts` |
| Structural CBOM validate (1.6/1.7) | **IMPLEMENTED_CORE** | `core/interop/cbom/validate.ts` |
| Official AJV schema validate (pin 1.7.2) | **IMPLEMENTED_CORE** | `core/interop/cbom/schema-validate.ts`, `schemas/PINNED.json` |
| Estate Model A export | **IMPLEMENTED_CORE** | `core/interop/cbom/export.ts` |
| CBOM ingest / bom-ref round-trip | **IMPLEMENTED_CORE** | `core/interop/cbom/ingest.ts` |
| 1.6↔1.7 convert (lossy-detectable) | **IMPLEMENTED_CORE** | `core/interop/cbom/convert.ts` |
| XML subset | **IMPLEMENTED_PARTIAL** | `core/interop/cbom/xml.ts` |
| CLI `cbom` commands | **IMPLEMENTED_CORE** | `cli/pqc-migrate.ts` |
| Third-party consumer interop | **IMPLEMENTED_PARTIAL** | CLI JSON Pass documented; DT/CBOMkit/Theia **NE** |
| CBOM gold baseline pack | **IMPLEMENTED_PARTIAL** | this directory + `bench/cbom-gold-baseline.ts` + `bench/cbom-property-bag-gold.ts` (EX-016: +synthetic COLLECT-05 multi-slot property-bag; remaining jwks only — Phase 3 STOPPED; no invent on real-discovery-cbom; no nginx-tls invent) |
| BENCH-04 tip honesty land | **IMPLEMENTED_PARTIAL** | living fixtures OK; land **NOT APPROVED** |
| cipherSuites / rich related-crypto emission | **IMPLEMENTED_STUB** | typed; sparsely populated |
| Model A/B inventory merge | **NOT_IMPLEMENTED** | ADR 0002 hold |
| Live cloud / K8s API collectors | **NOT_IMPLEMENTED** | auth holds |
| Continuous ingestion / certification | **NOT_IMPLEMENTED** | holds |

## Domain vs CycloneDX

- **Internal SoT:** Model B `CryptographicAsset` / `DiscoveryRunResult`.
- **Estate SoT:** Model A `migration/discovery` (ADR 0002 — no silent merge).
- **CycloneDX:** interop wire only under `core/interop/cbom/*`.

## Collectors (registry order)

1. `certificates` · 2. `pkcs12` · 3. `jwks` · 4. `tls-endpoint` · 5. `source-code` · 6. `dependencies` · 7. `ssh` · 8. `kubernetes-tls` · 9. `tls-config` · 10. `apache-tls` · 11. `passive-network`
