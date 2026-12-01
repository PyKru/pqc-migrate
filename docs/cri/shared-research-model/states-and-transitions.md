# States and Transitions

| Assignment | `CRI-RESEARCH-MODEL-DESIGN-01` |

## Evidence trust states

| State | Meaning | May support integrity-trusted conclusions? |
|---|---|---|
| `UNTRUSTED` | Ingested; no custody assurance | **No** |
| `QUARANTINED` | Explicitly labeled non-authoritative | **No** |
| `INTEGRITY_VERIFIED` | Broker/custody path satisfied (CRI-00 gated) | Conditional |
| `REVIEW_ATTESTED` | Authenticated review attestation present | Conditional |
| `INTEGRITY_FAILED` | Digest/custody check failed | **No** — fail closed |

**Transition:** any → `INTEGRITY_FAILED` on source-integrity failure. From `INTEGRITY_FAILED`, claims cannot become trusted evidence until new verified source version exists.

## Epistemic states (per claim dimension)

`UNKNOWN` · `ASSERTED_UNVERIFIED` · `CONDITIONALLY_ASSERTED` · `DISPUTED` · `INDEPENDENTLY_SUPPORTED` · `REFUTED` · `RETRACTED` · `NOT_APPLICABLE` · `INSUFFICIENT` · `OUT_OF_SCOPE`

## Evidence sufficiency states (decision-relevant)

| State | Meaning |
|---|---|
| `UNKNOWN` | No evidence recorded |
| `INSUFFICIENT` | Evidence present but inadequate for the asserted dimension |
| `CONFLICTING` | Multiple credible incompatible assertions |
| `OUT_OF_SCOPE` | Valid math/claim but outside modeled ParameterSets / assets |
| `SUFFICIENT_FOR_DIMENSION` | Enough for that dimension only — not for practicality |

## ApplicabilityDetermination states

`APPLICABLE` · `NOT_APPLICABLE` · `CONDITIONAL` · `DISPUTED` · `UNKNOWN` · `UNVERIFIED` · `INVALIDATED`

## PracticalityAssessment states (CRI-02)

`NOT_ASSESSED` · `NOT_PRACTICAL_UNDER_STATED_ASSUMPTIONS` · `PRACTICAL_UNDER_STATED_ASSUMPTIONS` · `DISPUTED` · `UNKNOWN`

**Forbidden auto-transition:** any asymptotic/theorem dimension → `PRACTICAL_*`.

## Object lifecycles

### ResearchClaim / ApplicabilityDetermination / InventoryBinding

```text
DRAFT ──► ACTIVE ──► SUPERSEDED
                └──► INVALIDATED  (param change, retraction, integrity failure)
                └──► RETRACTED_DEPENDENT
```

| Event | Effect |
|---|---|
| ParameterSet superseded | All `ApplicabilityDetermination` and `InventoryBinding` on old set → `INVALIDATED` |
| CorrectionEvent retracts source | Dependent claims/dimensions → `RETRACTED` / determinations → `RETRACTED_DEPENDENT` |
| New conflicting estimate | Dimension → `DISPUTED` or sufficiency → `CONFLICTING`; both edges retained |
| Integrity failure | Evidence → `INTEGRITY_FAILED`; block trust promotion |

## AttackModel assumption flags

Each `AttackModel` must record:

- Classical vs quantum (or hybrid)
- Hardware/circuit model identifier
- Parallelization assumptions
- “Favorable assumption” flag when estimates use unusually optimistic adversary limits
- Uncertainty interval or qualitative `uncertaintyClass`: `LOW` · `MEDIUM` · `HIGH` · `UNSPECIFIED`

Favorable-assumption models **cannot** silently become organizational risk drivers.
