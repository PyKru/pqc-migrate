# Entity and Relationship Model

| Field | Value |
|---|---|
| Assignment | `CRI-RESEARCH-MODEL-DESIGN-01` |
| Status | Design only — not implemented |

Extends [`docs/cri-01/parameter-aware-domain-model.md`](../../cri-01/parameter-aware-domain-model.md) into a **joint** CRI-01/CRI-02 canonical model.

## Canonical entities

### A. Cryptographic identity layer (CRI-01 core)

| Entity | ID prefix | Purpose |
|---|---|---|
| `MathematicalFoundation` | `srm-mf-` | Top-level foundation class (IF, LATTICE, …) |
| `ProblemFamily` | `srm-pf-` | e.g. Module-LWE, Ring-LWE, LWE |
| `ProblemInstance` | `srm-pi-` | Concrete problem description |
| `AlgebraicStructure` | `srm-as-` | Ring degree, module rank, field, … |
| `SecurityAssumption` | `srm-sa-` | Assumption binding family + structure + attack class |
| `CryptographicConstruction` | `srm-cc-` | Scheme design (KEM/SIG/…) |
| `AlgorithmFamily` | `srm-af-` | Named family (ML-KEM, ML-DSA, …) |
| `AlgorithmVariant` | `srm-av-` | Variant within family if needed |
| `ParameterSet` | `srm-ps-` | Exact named + hashed numeric parameters |
| `StructuralProperty` | `srm-sp-` | e.g. structured vs unstructured lattice |

### B. Research & claim layer (shared)

| Entity | ID prefix | Purpose |
|---|---|---|
| `ResearchSource` | via CVR disclosure / `srm-rs-` | Immutable source identity (digest) |
| `ResearchClaim` | `srm-rcl-` | Typed multi-dimension claim |
| `ClaimDimensionRecord` | `srm-cd-` | One orthogonal dimension + epistemic state |
| `EvidenceItem` | `srm-ev-` | Primary/commentary/contradiction/retraction |
| `EvidenceLink` | `srm-el-` | Edge: supports / contradicts / reproduces / retracts |
| `CorrectionEvent` | `srm-corr-` | Correction or retraction event |

### C. Attack-complexity layer (CRI-02 core)

| Entity | ID prefix | Purpose |
|---|---|---|
| `AttackModel` | `srm-am-` | Classical / quantum / hybrid resource model |
| `ResourceEstimate` | `srm-re-` | Concrete time/memory/qubits/gates/depth |
| `ComplexityResult` | `srm-cx-` | Asymptotic class under stated model |
| `ExperimentalDemonstration` | `srm-xd-` | Lab/demo evidence bound to params |
| `PracticalityAssessment` | `srm-pa-` | Explicit practical exploitability judgment |

### D. Applicability & asset binding

| Entity | ID prefix | Purpose |
|---|---|---|
| `ApplicabilityDetermination` | `srm-app-` | Claim × ParameterSet × AttackModel |
| `InventoryBinding` | `srm-ib-` | ParameterSet ↔ deployed asset identity |
| `OrganizationalApplicability` | `srm-oa-` | **Reserved** — requires Phase 3 / separate auth; never auto-filled |

### E. Integrity & trust metadata

| Entity | ID prefix | Purpose |
|---|---|---|
| `TrustClassification` | field on EvidenceItem | `UNTRUSTED` · `QUARANTINED` · `INTEGRITY_VERIFIED` · `REVIEW_ATTESTED` |
| `ProvenanceRecord` | embedded / `srm-prov-` | Retrieval method, digest, custody refs |

## Stable identifiers

1. IDs assigned once; never reused for different meaning.  
2. `ParameterSet` identity = `algorithmFamilyId + publishedName + canonicalParamTupleHash`.  
3. `ResearchSource` identity = content digest when bytes exist (CVR rule).  
4. Changing numeric params ⇒ **new** `ParameterSet` id; dependents invalidated (see states).  
5. Relationships are explicit edges — never inferred by string similarity (“Kyber” ≠ auto-bind all ML-KEM sets).

## Relationship diagram

```text
MathematicalFoundation ──* ProblemFamily ──* ProblemInstance
         │                     │
         │                     └── AlgebraicStructure
         │                     └── StructuralProperty
CryptographicConstruction ──* SecurityAssumption ──* ProblemFamily
         │                          └── AttackModel
AlgorithmFamily ──* AlgorithmVariant ──* ParameterSet ── encodes ── AlgebraicStructure
         │                                    │
         └── Construction                     └── InventoryBinding ──► AssetIdentity (external)

ResearchSource ──* EvidenceItem ──* EvidenceLink ──► ResearchClaim
                                      │
                                      ├── supports / contradicts / reproduces
                                      └── CorrectionEvent (retracts / corrects)

ResearchClaim ──* ClaimDimensionRecord
       │
       ├── ComplexityResult / ResourceEstimate / ExperimentalDemonstration
       ├── PracticalityAssessment   (never auto from asymptotic)
       └── ApplicabilityDetermination ──* ParameterSet
                    └── AttackModel
```

## Versioning

| Object | Version rule |
|---|---|
| ParameterSet | Immutable once published; edits create new id |
| ResearchClaim | Append-only revisions; prior revisions readable |
| ApplicabilityDetermination | Versioned; prior kept for audit |
| InventoryBinding | Versioned; broken when ParameterSet superseded |
| OrganizationalApplicability | Out of scope unless separately authorized |

## Lifecycle (summary)

`DRAFT → ACTIVE → SUPERSEDED → RETRACTED_DEPENDENT` (see [`states-and-transitions.md`](./states-and-transitions.md)).
