# Phase 3 Architecture — under existing CRI / CVR

**Self-check:** **NOT APPROVED** — tip honesty land (docs sync); store IR disposition **PASS** ([`independent-review.md`](./independent-review.md)).

## Separations (non-negotiable)

> Source authenticity ≠ scientific validity ≠ extraction confidence ≠ technical applicability ≠ organizational exposure ≠ operational risk.

## Composition

```text
Phase 2 technical scope (CryptographicScope)
        │
        ▼
cvr/organizational-exposure ── match lab/synthetic inventory assets
        │
        ▼
cvr/exposure/determine ── CvrExposureState + LAB_NON_AUTHORITATIVE label
        │
        ▼
cvr/exposure/risk ── priority tiers (never auto-migrate)
        │
        ▼
CvrCaseService.addExposureAssessment / addRiskAssessment
        │
        └── optional transition → EXPOSURE_ASSESSED
```

## Reuse (do not fork)

| Capability | Source |
|---|---|
| Case store / CAS / history | `cvr/service` · `cvr/store` |
| Exposure vocabulary | `cvr/types` `CvrExposureState` (aligned with intelligence) |
| Technical scope | Phase 2 `cvr/research/scope` |
| Applicability conservatism | Pattern-aligned with `cri/applicability` + `intelligence/exposure` |
| CRI-00 honesty | `cri/cri-00-residual-disposition` (EXTERNAL_HOLD preserved) |

## New modules

| Path | Role |
|---|---|
| `cvr/phase-3-authorization.ts` | `PHASE_3_AUTHORIZED` machine lock |
| `cvr/organizational-exposure/` | Org asset matching |
| `cvr/exposure/` | Determination, risk, pipeline, demo |

## Authority gate

`cvr/exposure/trust-gate.ts` forces `orgAuthoritative=false` while CRI-00 is on EXTERNAL_HOLD (`OWNER_UNKNOWN`, `ACCEPTED_RISK=0`). Attempts to mark org-authoritative CONFIRMED fail closed.
