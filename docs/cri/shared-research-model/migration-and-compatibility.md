# Migration and Compatibility Analysis

| Assignment | `CRI-RESEARCH-MODEL-DESIGN-01` |

## Compatibility with CVR-01 / existing CRI foundations

| Existing | Shared-model stance |
|---|---|
| `VulnerabilityDisclosure` | Remains ResearchSource / EvidenceItem carrier |
| `CryptographicClaim` | Links to `ResearchClaim`; text preserved |
| `CryptographicScope` | Must align 1:1 with `ParameterSet` when resolved |
| `ResearchAssessment` | Versioned consumer of ApplicabilityDetermination |
| Evidence broker | Optional path to INTEGRITY_VERIFIED (CRI-00 gated) |
| Identity / attestation | REVIEW_ATTESTED only under IR-INT-03 posture |
| Inventory / CBOM | External asset ids via InventoryBinding |
| `docs/cri-01/*` proposal | Seed; this pack is the joint CRI-01∥CRI-02 design freeze candidate |

## Migration principles (future, unauthorized)

1. **Additive** entities first; dual-read CVR claims during transition.  
2. Default new dimensions to `UNKNOWN` / `NOT_ASSESSED`.  
3. Never rewrite historical Phase 2 verdicts or CRI-00 records.  
4. ParameterSet introduction must not silently remap old scopes.  
5. Rollback = stop writing new SRM objects; CVR remains source of truth.

## Non-compatible anti-patterns

- Replacing CVR case store with a parallel trust engine  
- Collapsing ML-KEM parameter sets into one inventory tag  
- Storing only “latest” evidence and dropping contradictions  
- Backfilling OrganizationalApplicability from asymptotic claims  

## CRI-00 / interim restrictions

No changes. IR-INT-01…03 remain as previously classified. Production verification still unavailable.
