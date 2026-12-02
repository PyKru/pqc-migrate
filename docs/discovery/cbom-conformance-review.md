# CycloneDX 1.6 CBOM conformance review

**Code:** `discovery/cbom-bridge.ts`, validator `core/interop/cbom/validate.ts`  
**Finding:** ADV-DISC-001, ADV-DISC-008

## Validator reality

`validateCbomDocument` is a **project-local structural subset** checker. **ADV-DISC-008 / `DISC-ADV-008-SCHEMA`** adds authoritative validation against the pinned official CycloneDX 1.6 JSON Schema (`validateCbomAgainstOfficialSchema`, CI job `cbom-schema`). External CycloneDX CLI / third-party tool round-trips remain out of scope here (≠ BENCH-04).

Therefore:

| Claim | Status |
|-------|--------|
| Schema-valid (local subset) | Yes on demo/export samples |
| Schema-valid (official JSON Schema) | Yes after DISC-ADV-008-SCHEMA (pinned schemas + CI) |
| Semantically correct | **Pass** for PK ≠ signature after ADV-DISC-001 (historical Fail was signatureAlgorithmRef misuse) |
| Evidence-preserving | Partial (custom `pqcmigrate:*` props) |
| Interoperable with independent CBOM tooling | **Partial** — schema wired; third-party tool IV still unverified |

## Field mapping matrix (selected)

| Exported field | CycloneDX 1.6 mapping | Source field | Transformation | Information lost? | Verdict |
|----------------|----------------------|--------------|----------------|-------------------|---------|
| `bomFormat` / `specVersion` | Standard | constants | Direct | No | OK |
| `serialNumber` | Standard | `randomUUID()` | Random each export | Determinism | Warning |
| component `cryptoProperties.assetType` | Standard enum | assetType map | cert→certificate, tls→protocol, else algorithm | Coarse | OK-ish |
| `algorithmProperties.parameterSetIdentifier` | Standard | parameterSet \|\| algorithm | Falls back to alg name | May invent “parameter set” | Weak |
| `certificateProperties.signatureAlgorithmRef` | Standard intent: bom-ref to **signature** alg | `asset.signatureAlgorithm` → companion alg component (ADV-DISC-001/008) | Historical Fail was PK misuse; now bom-ref | No when signature known | **Pass** (post-hardening) |
| `protocolProperties.version` | Standard | protocolVersion | Negotiated default | Advertised suite detail lost | Partial |
| `pqcmigrate:observationKind` | Extension | observationKind | Property bag | Not standard | Documented extension |
| `pqcmigrate:confidence` | Extension | max evidence confidence | Hardcoded inputs | Misleading precision | Weak |
| Evidence runId | metadata property | inventory.runId | OK | Collector evidence detail flattened | Partial |
| Private keys | — | — | Not exported | — | Pass |

## Round-trip

Export → local validate → OK. Full inventory re-ingest preserving observation kinds via standard fields: **not** demonstrated. Extensions required for observationKind.

## Area verdict

Historical note: this review originally blocked on signatureAlgorithmRef misuse and missing official schema CI. Those are addressed by ADV-DISC-001 + DISC-ADV-008-SCHEMA. Do **not** claim third-party CBOM tooling certification or BENCH-04 completion from schema CI alone.
