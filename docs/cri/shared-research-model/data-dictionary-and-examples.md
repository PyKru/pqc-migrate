# Data Dictionary and Example Records

| Assignment | `CRI-RESEARCH-MODEL-DESIGN-01` |

## Core fields (selected)

| Entity | Field | Type | Notes |
|---|---|---|---|
| ParameterSet | `id` | string | `srm-ps-…` |
| ParameterSet | `algorithmFamilyId` | string | FK |
| ParameterSet | `publishedName` | string | e.g. ML-KEM-768 |
| ParameterSet | `paramTupleHash` | string | Canonical hash of numerics |
| ParameterSet | `ringDegree` | int? | Lattice structured |
| ParameterSet | `moduleRank` | int? | Module-LWE |
| ParameterSet | `modulusQ` | string/int | Exact q |
| ParameterSet | `errorDistribution` | object | Family + params |
| ParameterSet | `structureClass` | enum | `STRUCTURED_LATTICE` / `UNSTRUCTURED_LATTICE` / … |
| ResearchClaim | `id` | string | |
| ResearchClaim | `sourceIds` | string[] | Evidence digests |
| ResearchClaim | `dimensionIds` | string[] | |
| ClaimDimensionRecord | `dimensionCode` | enum | DIM_* |
| ClaimDimensionRecord | `epistemicState` | enum | |
| ClaimDimensionRecord | `value` | object/text | Typed payload |
| AttackModel | `modelClass` | enum | CLASSICAL / QUANTUM / HYBRID |
| AttackModel | `favorableAssumptions` | bool | |
| AttackModel | `uncertaintyClass` | enum | |
| ResourceEstimate | `time` / `memory` / `qubits` / … | quantity | Nullable with units |
| ComplexityResult | `asymptoticClass` | string | e.g. quasi-polynomial |
| ApplicabilityDetermination | `claimId` | FK | |
| ApplicabilityDetermination | `parameterSetId` | FK | **exact** |
| ApplicabilityDetermination | `state` | enum | |
| InventoryBinding | `parameterSetId` | FK | |
| InventoryBinding | `assetIdentity` | string | Org inventory id |
| InventoryBinding | `matchQuality` | enum | `EXACT` · `PARTIAL` · `FAMILY_ONLY` · `NONE` |
| EvidenceItem | `trustClass` | enum | |
| EvidenceItem | `evidenceClass` | enum | See evidence doc |
| EvidenceItem | `contentDigest` | string | |

`matchQuality=FAMILY_ONLY` **must not** produce `ApplicabilityDetermination.state=APPLICABLE` without human-gated CONDITIONAL + rationale.

## Example A — Module-LWE subset claim (no family blast radius)

```json
{
  "parameterSet": {
    "id": "srm-ps-mlkem-512-v1",
    "publishedName": "ML-KEM-512",
    "structureClass": "STRUCTURED_LATTICE",
    "problemFamily": "MODULE_LWE",
    "ringDegree": 256,
    "moduleRank": 2
  },
  "claim": {
    "id": "srm-rcl-demo-01",
    "dimensions": [
      {"code": "DIM_ASYMPTOTIC", "epistemicState": "ASSERTED_UNVERIFIED", "value": "quasi-polynomial under model Q1"},
      {"code": "DIM_PRACTICAL", "epistemicState": "NOT_APPLICABLE", "value": null}
    ]
  },
  "applicability": [
    {"parameterSetId": "srm-ps-mlkem-512-v1", "state": "CONDITIONAL"},
    {"parameterSetId": "srm-ps-mlkem-768-v1", "state": "UNKNOWN"}
  ]
}
```

ML-KEM-768 remains `UNKNOWN` — **not** silently `APPLICABLE`.

## Example B — Asymptotic only (galactic concrete cost)

```json
{
  "complexityResult": {"asymptoticClass": "quasi-polynomial", "attackModelId": "srm-am-q1"},
  "resourceEstimate": {"time": "galactic", "qubits": "unspecified-large", "uncertaintyClass": "HIGH"},
  "practicalityAssessment": {"state": "NOT_PRACTICAL_UNDER_STATED_ASSUMPTIONS"}
}
```

## Example C — Family claim without exact param match

```json
{
  "claimScope": "RING_LWE_FAMILY",
  "inventoryBinding": {"matchQuality": "FAMILY_ONLY", "assetIdentity": "asset-123"},
  "organizationalApplicability": null,
  "applicabilityDetermination": {"state": "OUT_OF_SCOPE"}
}
```

Fail-closed: no exposure conclusion.
