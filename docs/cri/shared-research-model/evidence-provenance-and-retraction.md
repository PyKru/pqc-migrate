# Evidence Provenance and Retraction Design

| Assignment | `CRI-RESEARCH-MODEL-DESIGN-01` |
| Reuses | CVR disclosure digests, correction/retraction fields, research ingest |

## Provenance requirements (every decision-relevant assertion)

| Requirement | Mechanism |
|---|---|
| Immutable source identity | Content digest when bytes exist |
| Retrieval method | Allowlisted local / broker custody / unavailable |
| Trust classification | Explicit `trustClass` — never implied by venue prestige |
| Primary vs commentary | `evidenceClass` + optional `commentaryOf` |
| Supporting & contradictory edges | `EvidenceLink` retained both ways |
| Custody references | Broker evidence ids when INTEGRITY_VERIFIED |

**Credibility ≠ verification.** A respected lab’s claim remains `ASSERTED_UNVERIFIED` until independent support is linked.

## Evidence classes

`EV_PRIMARY_PAPER` · `EV_AUTHOR_DISCLOSURE` · `EV_INDEP_ANALYSIS` · `EV_REPRODUCTION` · `EV_BENCHMARK` · `EV_RESOURCE_ESTIMATE` · `EV_PARAM_EVAL` · `EV_CONTRADICTION` · `EV_RETRACTION` · `EV_COMMENTARY`

## Retraction / correction flow

```text
CorrectionEvent(retract|correct)
    → mark EvidenceItem / ResearchSource
    → set dependent ClaimDimensionRecords → RETRACTED (or revised)
    → set ApplicabilityDeterminations → RETRACTED_DEPENDENT / INVALIDATED
    → set InventoryBindings depending on those determinations → INVALIDATED
    → OrganizationalApplicability (if any) → must re-open / invalidate
```

Previously derived exposure conclusions **must not** remain ACTIVE after retraction of supporting evidence.

## Conflicting estimates

When two independent groups disagree:

1. Keep both EvidenceItems and EvidenceLinks.  
2. Set dimension epistemic state `DISPUTED` and sufficiency `CONFLICTING`.  
3. Do not pick a winner automatically.  
4. PracticalityAssessment stays `DISPUTED` or `NOT_ASSESSED` until resolved by authorized review.

## Source-integrity failure

On digest mismatch, custody failure, or tamper:

1. `trustClass → INTEGRITY_FAILED`  
2. Block promotion to INTEGRITY_VERIFIED / REVIEW_ATTESTED  
3. Invalidate determinations that depended on trusted reading of that evidence  
4. Require new verified artifact version to proceed
