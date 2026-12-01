# CRI-01 Mathematical Foundation Intelligence — Architecture Proposal

| Field | Value |
|---|---|
| Assignment | `CRI-01-ARCHITECTURE-PROPOSAL-01` |
| Final status | **`CRI_01_ARCHITECTURE_PROPOSAL_COMPLETE_PENDING_AUTHORIZATION`** |
| Implementation authorized? | **No** |
| CRI-02…05 / Phase 3 | **Unauthorized** |
| Baseline HEAD at proposal | verify with `git rev-parse HEAD` (includes CRI-00 monitor `e37de8f`) |
| CRI-00 | `CRI_00_AWAITING_EXTERNAL_ORGANIZATIONAL_DECISION`; disposition **incomplete** |
| Phase 2 | `PHASE_2_TRUST_BOUNDARY_VERIFIED_WITH_LIMITATIONS` @ `ff9682c` |

**Proposal completion ≠ implementation authorization.**

Joint CRI-01∥CRI-02 shared model (design freeze candidate): [`docs/cri/shared-research-model/`](../cri/shared-research-model/) — status `CRI_RESEARCH_MODEL_DESIGN_COMPLETE_PENDING_AUTHORIZATION`.

## Companion documents

| Doc | Role |
|---|---|
| [`mathematical-foundation-taxonomy.md`](./mathematical-foundation-taxonomy.md) | Foundation classes + lattice specializations |
| [`parameter-aware-domain-model.md`](./parameter-aware-domain-model.md) | Entities, ER, data-flow |
| [`scientific-claim-semantics.md`](./scientific-claim-semantics.md) | Orthogonal claim dimensions + validation cases |
| [`research-evidence-model.md`](./research-evidence-model.md) | Evidence classes + schema |
| [`trust-dependency-analysis.md`](./trust-dependency-analysis.md) | Trust boundaries + CRI-00 dependencies |

## 1. Architecture decisions

| Decision | Choice |
|---|---|
| D1 | **Extend CVR-01**, do not fork a parallel case/trust engine |
| D2 | Parameter sets and algebraic structure are first-class; no homogeneous “lattice” risk bucket |
| D3 | Scientific claim dimensions are orthogonal with explicit epistemic states |
| D4 | Evidence trust classes are explicit; credibility ≠ verification |
| D5 | Organizational exposure is **out of scope** for CRI-01 (no auto translation from theory) |
| D6 | CIRG/Anthropic lattice case is a **design validation fixture**, not an independent math verification claim |
| D7 | Narrow untrusted-input analysis may be **proposed** for later A5; integrity-trusted and prod authn paths blocked pending CRI-00 |

## 2. Existing capabilities reused

- CVR domain: cases, disclosures, claims, assessments, scopes, history  
- `cvr/research/*`: ingest, integrity gate, extract, normalize, assess, pipeline  
- Evidence broker + identity/attestation stack (Phase 2 TBEAR)  
- Roadmap CRI-01 gate and CIRG case-study constraints  
- Inventory/CBOM as **consumers** of foundation mappings (not redesigned here)

## 3. Proposed system shape

```text
                 ┌─────────────────────────────────────┐
                 │ CRI-01 Foundation Intelligence      │
                 │ (proposal — not implemented)        │
                 │  taxonomy · param model · claims    │
                 └──────────────┬──────────────────────┘
                                │ links
                 ┌──────────────▼──────────────────────┐
                 │ CVR-01 Research + Case Core         │
                 │ ingest · assess · scope · history   │
                 └──────────────┬──────────────────────┘
                                │
              ┌─────────────────┼─────────────────┐
              ▼                 ▼                 ▼
        Evidence broker   Identity/attest    Inventory/CBOM
        (custody TCB)     (review path)      (algorithm facts)
```

Threat boundaries: see trust-dependency diagram. Data-flow and ER: domain model doc.

## 4. CIRG / Anthropic lattice design validation

Public reference: CIRG initial assessment (30 Nov 2026) of Anthropic lattice findings ([cirg.org/statements/1/](https://cirg.org/statements/1/)), as already constrained in the CRI roadmap.

| Required model capability | How proposal represents it |
|---|---|
| Structured vs unstructured scope | Taxonomy subclasses + applicability |
| Module-LWE vs Ring-LWE | Distinct `ProblemFamily` |
| Asymptotic vs concrete | `DIM_ASYMPTOTIC` vs `DIM_CONCRETE` |
| ML-KEM / ML-DSA parameter-specific conclusions | Per-`ParameterSet` `ApplicabilityDetermination` |
| Fixed ring degree vs increasing module rank | `AlgebraicStructure` fields |
| Quantum resource assumptions | `AttackModel` + concrete estimates evidence class |
| Uncertainty / missing independent reproduction | Epistemic `ASSERTED_UNVERIFIED`; no silent `INDEPENDENTLY_SUPPORTED` |

**Explicit non-claims:** This project does **not** assert independent verification of unpublished underlying mathematics; theoretical significance ≠ practical attack capability.

## 5. Validation criteria checklist

| # | Case | Satisfied by model? |
|---|---|---|
| 1 | Theorem, no practical attack | Yes — orthogonal dimensions |
| 2 | Asymptotic quantum improvement, huge concrete cost | Yes |
| 3 | Classical improvement, one parameter set only | Yes — per-set applicability |
| 4 | Theoretical result, disputed standardized applicability | Yes — `DISPUTED`/`CONDITIONAL` |
| 5 | Reproduced practical attack on specific set | Yes — reproduction evidence + set binding |
| 6 | Retracted/corrected claim | Yes — evidence class + CVR correction paths |

## 6. Non-goals

- No implementation, migrations, or API changes in this assignment  
- No exposure scoring, automated migration recommendations  
- No CRI-02…05 or Phase 3 work  
- No production assurance claims from this proposal  
- No weakening of CRI-00 interim restrictions  

## 7. Migration and compatibility (future, unauthorized)

| Topic | Proposal stance |
|---|---|
| Schema | Additive CRI entities linked to CVR IDs; dual-read during any future migration |
| Existing claims | Remain valid; new dimensions default `UNKNOWN` until assessed |
| Scopes | Align `CryptographicScope` with `ParameterSet` identities |
| Rollback | Versioned assessments; append-only history |

## 8. Open research questions

1. Canonical numeric encoding for ParameterSet hashes across standard revisions.  
2. How to represent partial leaks of unpublished proofs without over-claiming.  
3. Cross-foundation hybrid edges (defer to CRI-04 proposal).  
4. Thresholds for promoting `ASSERTED_UNVERIFIED` → `INDEPENDENTLY_SUPPORTED` (policy + A4).  
5. Interaction with live CBOM inventory cardinality at enterprise scale.

## 9. Unresolved assumptions

- CRI-00 owners/decisions still outstanding.  
- Production IR-INT enforcement unverified.  
- Separate A5 required before any CRI-01 implementation—including narrow untrusted scope.  

## 10. Files in this proposal pack

| Path |
|---|
| `docs/cri-01/architecture-proposal.md` |
| `docs/cri-01/mathematical-foundation-taxonomy.md` |
| `docs/cri-01/parameter-aware-domain-model.md` |
| `docs/cri-01/scientific-claim-semantics.md` |
| `docs/cri-01/research-evidence-model.md` |
| `docs/cri-01/trust-dependency-analysis.md` |

**Confirmation:** No application/runtime implementation, database migration, or API change was performed for CRI-01.
