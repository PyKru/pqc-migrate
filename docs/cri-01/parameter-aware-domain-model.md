# CRI-01 Parameter-Aware Domain Model

| Field | Value |
|---|---|
| Assignment | `CRI-01-ARCHITECTURE-PROPOSAL-01` |
| Status | **Proposal only — not implemented** |
| Reuses | CVR-01 `VulnerabilityDisclosure`, `CryptographicClaim`, `ResearchAssessment`, `CryptographicScope`, case store, research ingest/assess |

## Design principle

Every **parameter-specific conclusion** must cite:

1. Exact `ParameterSet` identity  
2. Exact `EvidenceSource` / disclosure digest (CVR provenance)  
3. Exact `ScientificClaim` dimensions (see [`scientific-claim-semantics.md`](./scientific-claim-semantics.md))  
4. Explicit `ApplicabilityDetermination` state  

No silent generalization across sibling parameter sets.

## Proposed entities

| Entity | Stable ID sketch | Responsibility |
|---|---|---|
| `MathematicalFoundation` | `cri-mf-` | Top-level class from taxonomy |
| `ProblemFamily` | `cri-pf-` | e.g. Module-LWE |
| `ProblemInstance` | `cri-pi-` | Concrete algebraic instance description |
| `AlgebraicStructure` | `cri-as-` | Ring/module/field parameters (degree, rank, …) |
| `CryptographicConstruction` | `cri-cc-` | Scheme design (KEM/signature/…) |
| `StandardizedAlgorithm` | `cri-sa-` | Named standard (ML-KEM, ML-DSA, …) |
| `ParameterSet` | `cri-ps-` | Named set (ML-KEM-768, …) with frozen numeric params |
| `SecurityAssumption` | `cri-assump-` | Linked problem family + structure + attack model class |
| `AttackModel` | `cri-am-` | Classical / quantum / resource model assumptions |
| `ResearchClaim` (scientific) | `cri-rcl-` | Typed multi-dimension claim object (extends/links CVR claim) |
| `EvidenceSource` | via CVR `VulnerabilityDisclosure` + CRI evidence schema | Immutable bytes + provenance |
| `ApplicabilityDetermination` | `cri-app-` | Claim × ParameterSet × AttackModel → applicability state |

### Compatibility with CVR

| CVR entity | CRI-01 use |
|---|---|
| `VulnerabilityDisclosure` | Primary `EvidenceSource` container (digest identity) |
| `CryptographicClaim` | Normalized assertion text; link to `ResearchClaim` dimensions |
| `CryptographicScope` | Existing primitive/parameter scope — **must align** with `ParameterSet` |
| `ResearchAssessment` | Versioned evaluation; must not collapse dimensions |
| Case / history | Append-only decisions; no overwrite |

CRI-01 **proposes** additive entities; it does **not** authorize schema migration in this assignment.

## Identity, provenance, versioning

1. **Stable IDs** assigned once; never reused for a different mathematical meaning.  
2. **ParameterSet** identity includes algorithm family + published parameter name + canonical numeric tuple hash.  
3. **Evidence** identity remains content digest (CVR rule).  
4. **Versioning:** assessments and applicability determinations are versioned; prior versions remain readable.  
5. **Relationships** are explicit edges (see ER diagram), not inferred by name similarity.

## Entity relationship diagram

```text
MathematicalFoundation 1──* ProblemFamily 1──* ProblemInstance
        │                        │
        │                        *── AlgebraicStructure
        │
CryptographicConstruction *──* SecurityAssumption ──* ProblemFamily
        │                         │
        *                         *── AttackModel
StandardizedAlgorithm
        │
        *── ParameterSet ── encodes ── AlgebraicStructure (+ error, q, …)

ResearchClaim *──* EvidenceSource (CVR Disclosure)
      │
      *── ApplicabilityDetermination ──* ParameterSet
                │
                *── AttackModel
                *── ResearchAssessment (CVR)
```

## Data-flow (conceptual)

```text
[Research artifact bytes]
        │ CVR ingest (allowlist / optional broker custody)
        ▼
 EvidenceSource / Disclosure (immutable digest)
        │ extract / normalize (existing CVR research)
        ▼
 CryptographicClaim ──link──► ResearchClaim (typed dimensions)
        │
        ▼
 ApplicabilityDetermination(ParameterSet, AttackModel, Evidence)
        │
        ▼
 ResearchAssessment (versioned) ──optional──► authenticated review (CVR identity)
```

Integrity-trusted elevation of evidence depends on CRI-00 restrictions (see [`trust-dependency-analysis.md`](./trust-dependency-analysis.md)).

## Representative binding example

| Object | Example value |
|---|---|
| Foundation | `LATTICE` / `STRUCTURED_LATTICE` |
| Problem family | `MODULE_LWE` |
| Algebraic structure | ring degree \(n=256\), module rank \(k=…\), modulus \(q=…\) |
| Standardized algorithm | ML-KEM |
| Parameter set | ML-KEM-768 (exact NIST params) |
| Claim | Asymptotic quantum complexity improvement under stated model |
| Applicability | `CONDITIONAL` / `DISPUTED` / `NOT_APPLICABLE` — never auto-`EXPLOITABLE` |

## Non-goals (domain model)

- No exposure scoring entities (CVR Phase 3 / CRI later).  
- No migration recommendation engine.  
- No automatic “portfolio broken” aggregates.
