# Open Questions and Explicit Design Limitations

| Assignment | `CRI-RESEARCH-MODEL-DESIGN-01` |

## Open questions

1. Canonical serialization for `paramTupleHash` across NIST revisions and vendor aliases.  
2. Threshold policy for promoting `ASSERTED_UNVERIFIED` → `INDEPENDENTLY_SUPPORTED` (org + A4).  
3. How much unpublished-proof metadata may be stored without over-claiming verification.  
4. Normalization units for classical vs quantum resource estimates.  
5. Whether CONDITIONAL applicability may ever auto-suggest inventory actions (likely **no** without Phase 3 auth).  
6. Multi-tenant asset identity collision across inventory systems.  
7. Retention period for RETRACTED_DEPENDENT graphs.

## Explicit limitations

| Limitation | Implication |
|---|---|
| Design only | No runtime enforcement until authorized implementation |
| IR-INT-01 documentation-only today | Quarantine policy not universally enforced in code |
| No production IR-INT verification | Cannot claim prod trust elevation |
| OrganizationalApplicability reserved | Model stops before exposure scoring |
| CIRG/Anthropic as fixture | Not independent verification of unpublished math |
| Same-lineage Phase 2 COI | Historical; unchanged |
| Expert cryptographer review still required | Model does not replace domain experts |

## Non-goals

Implementation, API/DB migrations, Phase 3, CRI-01/02 coding, weakening CRI-00, certification claims.
