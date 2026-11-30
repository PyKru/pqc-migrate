# CycloneDX 1.6 CBOM conformance review

**Code:** `discovery/cbom-bridge.ts`, validator `core/interop/cbom/validate.ts`  
**Finding:** ADV-DISC-001, ADV-DISC-008

## Validator reality

`validateCbomDocument` is a **project-local structural subset** checker. It explicitly does **not** claim full JSON-Schema coverage. Review did **not** run an external CycloneDX CLI / official schema suite against exports.

Therefore:

| Claim | Status |
|-------|--------|
| Schema-valid (local subset) | Yes on demo/export samples |
| Semantically correct | **No** (signatureAlgorithmRef) |
| Evidence-preserving | Partial (custom `pqcmigrate:*` props) |
| Interoperable with independent CBOM tooling | **Unverified** |

## Field mapping matrix (selected)

| Exported field | CycloneDX 1.6 mapping | Source field | Transformation | Information lost? | Verdict |
|----------------|----------------------|--------------|----------------|-------------------|---------|
| `bomFormat` / `specVersion` | Standard | constants | Direct | No | OK |
| `serialNumber` | Standard | `randomUUID()` | Random each export | Determinism | Warning |
| component `cryptoProperties.assetType` | Standard enum | assetType map | cert→certificate, tls→protocol, else algorithm | Coarse | OK-ish |
| `algorithmProperties.parameterSetIdentifier` | Standard | parameterSet \|\| algorithm | Falls back to alg name | May invent “parameter set” | Weak |
| `certificateProperties.signatureAlgorithmRef` | Standard intent: **signature** alg | `asset.algorithm` (**public key**) | **Wrong mapping** | Yes — false fact | **Fail** |
| `protocolProperties.version` | Standard | protocolVersion | Negotiated default | Advertised suite detail lost | Partial |
| `pqcmigrate:observationKind` | Extension | observationKind | Property bag | Not standard | Documented extension |
| `pqcmigrate:confidence` | Extension | max evidence confidence | Hardcoded inputs | Misleading precision | Weak |
| Evidence runId | metadata property | inventory.runId | OK | Collector evidence detail flattened | Partial |
| Private keys | — | — | Not exported | — | Pass |

## Round-trip

Export → local validate → OK. Full inventory re-ingest preserving observation kinds via standard fields: **not** demonstrated. Extensions required for observationKind.

## Area verdict

**Do not claim CycloneDX semantic conformance.** Fix signatureAlgorithmRef and separate PK vs signature before any interoperability marketing. Run an authoritative schema validator in the hardening milestone.
