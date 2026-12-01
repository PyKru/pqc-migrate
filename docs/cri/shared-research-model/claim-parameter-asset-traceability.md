# Claim → Parameter → Asset Traceability

| Assignment | `CRI-RESEARCH-MODEL-DESIGN-01` |

## Trace chain (mandatory for decision-relevant conclusions)

```text
ResearchSource (digest)
    → EvidenceItem (trustClass)
        → ResearchClaim + ClaimDimensionRecord(s)
            → ApplicabilityDetermination (exact ParameterSet + AttackModel)
                → InventoryBinding (assetIdentity, matchQuality)
                    → OrganizationalApplicability  [SEPARATE AUTH / Phase 3]
```

Any missing link ⇒ conclusion may be stored as incomplete; **must not** present as organizational exposure.

## Mapping rules

| Rule | Behavior |
|---|---|
| Exact ParameterSet match | `matchQuality=EXACT` allowed to proceed to applicability |
| Sibling parameter set | Requires its **own** ApplicabilityDetermination |
| Algorithm-family only | `FAMILY_ONLY` → applicability `OUT_OF_SCOPE` or `UNKNOWN`, never silent APPLICABLE |
| Valid math, no deployed match | `OUT_OF_SCOPE` for org assets; claim may remain ACTIVE scientifically |
| ParameterSet change | Old bindings `INVALIDATED`; recompute required |

## Inventory integration

Reuse existing inventory/CBOM asset identities as opaque foreign keys. CRI shared model **does not** redefine inventory schemas.

| Binding field | Requirement |
|---|---|
| `assetIdentity` | Stable org inventory id |
| `observedAlgorithmHints` | Non-authoritative hints only |
| `resolvedParameterSetId` | Set only when EXACT (or documented CONDITIONAL) match |
| `bindingEvidenceRefs` | How resolution was justified |

## Reproducibility for independent reviewers

Given a recorded OrganizationalApplicability (if ever authorized) or ApplicabilityDetermination, a reviewer must retrieve:

1. Source digests and trustClass  
2. Dimension states (including DISPUTED/INSUFFICIENT)  
3. Exact ParameterSet tuple hash  
4. AttackModel assumptions  
5. InventoryBinding matchQuality  

without relying on unrecorded tribal knowledge.
