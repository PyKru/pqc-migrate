# Dual-Control Holdout Protocol (H-SEAL-01)

**Protocol ID:** `bench-02-h-seal-01-v1.0.0`  
**Status:** Scaffolding only — **not executed**  
**Current holdout integrity:** `NOT_SEALED`  
**Does not seal** the R2 legacy holdout (`R2P-042`…`R2P-050`).

## 1. Goal

Establish a **new** sealed scientific holdout with dual-control custody so sealed-holdout generalization claims become eligible *after* independent labels and a frozen protocol exist.

## 2. Roles (must be distinct natural persons)

| Role | Duty | Same-session overlap with corpus author? |
|---|---|---|
| Corpus Steward | Publishes development freeze hash; never holds seal key alone | Allowed historically; must not hold Custodian-B key |
| Custodian A | Holds half of seal material; logs access | **No** — not the sole corpus author |
| Custodian B | Holds complementary seal material; independent of A | **No** |
| Labelers (≥2) | Blind-label holdout after development freeze | Must not see platform outputs pre-label |
| Scoring Operator | Runs pinned baseline without label access | Separate from labelers during scoring |
| Adjudicator | Resolves disagreements; may be a labeler only after initial labels locked | Logged |

Empty enrollment is recorded in `custody-roles-register.json`. **Do not invent names.**

## 3. Ceremony (ordered)

1. **Development freeze** — hash primary development corpus + protocol; publish digest.
2. **Holdout case selection** — choose cases/sources **absent** from the development freeze and from R2 operator-compromised Pool B if those labels remain provisional (see `holdout-candidate-redesign.md`).
3. **Blind labeling** — Custodians escrow unlabeled case IDs; labelers receive blinded packet only.
4. **Seal** — labels written to an archive; SHA-256 computed; Custodian A and B each store complementary access proof; access log started.
5. **Baseline pin** — product commit + schema frozen (default pin: `944612e` / `cri-srm-1.6.0` unless a later authorized baseline is named).
6. **Blind scoring** — scoring operator runs platform on holdout cases **without** label file access.
7. **Open** — dual control opens escrow; third party (or dual custodians jointly) computes metrics.
8. **Publish** — case-level results + critical-FP investigations under a new versioned pack; leave this scaffolding and R3 blocker intact.

## 4. Seal criteria (all required)

| Check | Required |
|---|---|
| Distinct Custodian A and B enrolled with COI | Yes |
| Labels hashed before scoring operator access | Yes |
| Access / exposure log complete | Yes |
| No same-operator authorship of labels + scoring in one session | Yes |
| Legacy R2 holdout **not** relabeled as sealed | Yes |

When (and only when) these hold, integrity may move from `NOT_SEALED` → `SEALED` in a **future** pack. This slice does **not** perform that transition.

## 5. Forbidden shortcuts

- Promoting `docs/bench-02-r2-evaluation/holdout/sealed-holdout-labels.json` to sealed custody
- Single-operator “reseal” of Pool B
- Simulated dual custodians / AI personas as humans
- Silent gold edits after open
