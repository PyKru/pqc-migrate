# Threat Model and Trust Boundaries

| Assignment | `CRI-RESEARCH-MODEL-DESIGN-01` |
| Preserves | Phase 2 TBEAR verdict; CRI-00 interim restrictions unchanged |

## Trust boundaries

```text
[Untrusted research corpus]
        │ CVR ingest
        ▼
[QUARANTINED / UNTRUSTED evidence]     ← default for non-broker paths (IR-INT-01 docs-only today)
        │ broker custody (CRI-00 gated)
        ▼
[INTEGRITY_VERIFIED objects]           ← F-TB-IR-01/04 dependencies
        │ authenticated review (CRI-00 gated)
        ▼
[REVIEW_ATTESTED assessments]          ← F-TB-IR-05 / IR-INT-03
        │
        ✕ auto OrganizationalApplicability / Phase 3 exposure
```

## Adversaries / failure modes

| Threat | Model response |
|---|---|
| Sensational generalization across lattice family | Require per-ParameterSet applicability; FAMILY_ONLY fail-closed |
| Theory→vuln promotion | Hard ban asymptotic→practical |
| Optimistic quantum assumptions | `favorableAssumptions=true` + HIGH uncertainty; no silent org risk |
| Retracted science left live | Retraction cascade INVALIDATES dependents |
| Conflicting papers collapsed | DISPUTED/CONFLICTING visibility |
| Tampered source bytes | INTEGRITY_FAILED; block trust |
| Unmatched inventory | OUT_OF_SCOPE; no exposure |
| Parameter drift | New ParameterSet; invalidate old bindings |

## CRI-00 dependencies (unchanged)

Integrity-trusted and production-authenticated paths remain blocked pending CRI-00 disposition / A5 as documented in [`docs/cri-01/trust-dependency-analysis.md`](../../cri-01/trust-dependency-analysis.md). This design **does not** weaken IR-INT-01…03.

## Historical assurance

`PHASE_2_TRUST_BOUNDARY_VERIFIED_WITH_LIMITATIONS` @ `ff9682c` and prior tracks are **not** modified by this design pack.
