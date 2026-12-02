# CRI-ENGINEERING-17 — Controlled-Pilot / Operational Acceptance Assessment

| Field | Value |
|---|---|
| Assignment | `CRI-ENG-17` / `CRI-ENGINEERING-17` |
| Mode | **Assessment** of controlled-pilot operational acceptance using ENG-16 evidence |
| Authorization | Explicit per-slice grant (coordinator) — was **not** auto-authorized by ENG-16 |
| Capability baseline | `944612e66ba69ae9fc86ec8150266f7699b35a7b` / **`cri-srm-1.6.0`** |
| ENG-16 publish | `6d8c042` — [`../engineering-16/independent-review.md`](../engineering-16/independent-review.md) |
| Schema change | **None** (remains `cri-srm-1.6.0` / slice `CRI-ENGINEERING-15`) |
| Status | **`CRI_CONTROLLED_PILOT_OPERATIONAL_ACCEPTANCE_ASSESSMENT_COMPLETE`** |

## Verdict: **`CRI_CONTROLLED_PILOT_CONDITIONAL_ACCEPT_WITH_LIMITATIONS`**

CRI operational reconciliation (ENG-15), independently verified with limitations (ENG-16), is **conditionally accepted** for a **controlled, local-first, single-writer / operator-invoked pilot** when ownership and reconciliation cadence in [`ownership-and-cadence.md`](./ownership-and-cadence.md) are followed.

This is **not** unqualified enterprise readiness, continuous-ingestion readiness, capacity/SLA certification, Phase 3 authorization, CRI-00 disposition, or third-party assurance.

**Not issued:** unrestricted PASS · enterprise certification · BENCH-03/04 · CRI-03/04/05 · self-approval of this pack as independent review.

---

## 1. Scope lock

| In scope | Out of scope |
|---|---|
| Evaluate pilot readiness of ENG-15 ops layer using ENG-16 evidence | Phase 3 / CRI-03…05 product capability |
| Confirm operational ownership + reconciliation cadence | Continuous research ingestion / scheduled daemon (L-OPS-01 stays limitation) |
| Lock machine-readable acceptance criteria + regression tests | Scale / multi-writer OS race remediation (BENCH-03 / L-OPS-03) |
| Preserve historical assurance verdicts and ASSURANCE-BOUNDARY | BENCH-04 CBOM track · CRI-00 organizational disposition |
| Cross-link existing enterprise pilot pack honesty | Rewriting ENG-14/15/16 verdict documents |

---

## 2. ENG-16 evidence used (not re-litigated)

| Evidence | Result used |
|---|---|
| Independent probes @ `944612e` | **48 PASS · 0 FAIL · 1 LIMITATION** |
| `npm run test:cri` @ target | **97/97** |
| `npm run test:cvr:all` @ target | **144/144** |
| High / Critical findings | **None opened** |
| Verdict | **`VERIFIED_WITH_LIMITATIONS`** |
| Status | **`CRI_OPERATIONAL_RECONCILIATION_INDEPENDENT_REVIEW_COMPLETE`** |

Historical ENG-11/13/14 and CVR Phase 1–2 verdicts remain **untouched**. Canonical non-certification boundary: [`docs/evidence/external/ASSURANCE-BOUNDARY.md`](../../evidence/external/ASSURANCE-BOUNDARY.md).

---

## 3. Pilot-readiness claim–evidence matrix

| Controlled-pilot claim | Supporting evidence | Binding limitation | Pilot constraint |
|---|---|---|---|
| Freshness watermarks only advance on complete success | ENG-16 IR-WM-01…07 | — | Operators must treat incomplete/failed runs as non-current |
| Unreconciled ACTIVE impacts are not labeled current | ENG-16 IR-OPS-01…08 | Absence of events ≠ current (by design) | Require `reconcile-status` before treating confirmations as current |
| Scoped reconcile does not mint sibling freshness | ENG-16 IR-SC-01…08 | Partial scope must not be over-read | Document scope in each run; no “whole store current” inference from partial |
| Operator cannot mutate claims / rewrite history | ENG-16 IR-AUTH-01…09 | — | Keep role separation in pilot SoD |
| Concurrency lock refuses overlapping reconcile | ENG-16 IR-CC-01…07 | **L-OPS-02** cooperative lock; **L-OPS-03** multi-writer not OS-probed | **Single-writer host** for controlled pilot |
| Operator-invoked reconcile is sufficient for pilot | ENG-15 runbook + ENG-16 L-OPS-01 | **L-OPS-01** no scheduled daemon | Documented cadence ([ownership-and-cadence.md](./ownership-and-cadence.md)) |
| OOB claim edits become visible/healable | ENG-16 on L-MUT-02 residual | Stale until reconcile | Cadence + post-edit reconcile mandatory |
| Presentation fields are not science | ENG-16 L-MUT-01 / IR-RG-08 | Title/summary cosmetic | Consumers must ignore presentation as authority |

**Enterprise-scale performance, multi-tenant SoD productization, continuous feeds, and HA/DR** remain **unsupported** by this evidence (aligns with ENG-14 §4–5; not remediated here).

---

## 4. Relation to existing enterprise pilot pack

| Pack | Role | Overlap |
|---|---|---|
| [`docs/pilot/enterprise-pilot-acceptance.md`](../../pilot/enterprise-pilot-acceptance.md) | Discovery/assessment/recovery design-partner acceptance for v0.1.0 | Estate demo trust; SoftHSM / posture honesty |
| **ENG-17 (this pack)** | CRI research-to-impact **operational reconciliation** readiness for controlled pilot | Freshness, ownership, cadence under ENG-16 |

Both packs issue **conditional** accept language. Neither upgrades ASSURANCE-BOUNDARY or claims certification. A design partner using CRI impact/reconcile surfaces must satisfy **both** estate pilot honesty and this ENG-17 ops constraint set.

---

## 5. ENG-16 Low residuals — pilot disposition

Per master roadmap: remediate Low residuals **only if** they block a named pilot requirement.

| ID | Blocks controlled pilot? | Disposition |
|---|---|---|
| L-OPS-01 (no daemon) | **No** — if cadence is owned and followed | **Accept for pilot** with mandatory operator cadence |
| L-OPS-02 (cooperative lock) | **No** — if single-writer | **Accept for pilot** with single-writer constraint |
| L-OPS-03 (multi-writer not OS-probed) | **No** — same as L-OPS-02 | **Defer** multi-writer hardening / scale validation |
| L-MUT-01 (presentation) | **No** — documentation constraint | **Accept** with consumer rule |
| L-MUT-02 residual (stale until reconcile) | **No** — MVP makes drift visible | **Accept** with post-edit reconcile + cadence |

No Low residual requires product remediation to enter a **controlled** pilot under these constraints. Ops hardening / monitoring beyond this pack remains a **separate** gated activity.

**L-IR17-03 honesty:** these ENG-16 Low residuals remain **retained** under pilot constraints — see [`ir-limitations-honesty.md`](./ir-limitations-honesty.md). This assessment does **not** product-remediate them.

---

## 6. Acceptance decision

### Decision: **CONDITIONAL ACCEPT** for controlled pilot of CRI operational reconciliation

Accepted when the pilot:

1. Pins capability tip **`944612e`** / schema **`cri-srm-1.6.0`** (or a later tip that preserves ENG-16 invariants under independent re-verification — not self-declared).
2. Runs as **local-first**, **single-writer**, **operator-invoked** reconcile (no continuous ingest).
3. Names ownership and follows cadence in [`ownership-and-cadence.md`](./ownership-and-cadence.md).
4. Treats `authoritativeCurrent` / freshness labels per ENG-15 runbook; never treats ACTIVE alone as current.
5. Retains classical / research honesty rules (no false RSA-break claims; ASSURANCE-BOUNDARY intact).
6. Reproduces acceptance criteria in [`acceptance-criteria.md`](./acceptance-criteria.md) (human + `npm run test:cri` ENG-17 suite).

### Not accepted as

- Unqualified enterprise-ready CRI ops service  
- Continuous research ingestion or scheduled reconcile daemon  
- Multi-writer / multi-tenant production capacity claim  
- Phase 3 exposure automation or CRI-00 risk acceptance  
- Independent review PASS of **this** ENG-17 pack (await separate reviewer)  
- Replacement of historical ENG-16 verdict  

---

## 7. Explicit non-authorization

This assessment **does not** authorize:

| Area | Posture |
|---|---|
| Phase 3 | Unauthorized |
| CRI-03 / CRI-04 / CRI-05 | Unauthorized |
| Continuous ingestion | Deferred / unauthorized |
| BENCH-03 / BENCH-04 | `NOT_AUTHORIZED` |
| CRI-00 disposition | External hold unchanged |
| Ops hardening beyond documented cadence | Requires separate grant if product changes are needed |

---

## 8. Completion

**`CRI_CONTROLLED_PILOT_OPERATIONAL_ACCEPTANCE_ASSESSMENT_COMPLETE`**

Historical implementer self-check remained **NOT APPROVED** until store ENG17-IR. Tip disposition: **`PASS_WITH_LIMITATIONS`** ([`independent-review.md`](./independent-review.md); L-IR17-01…03 retained). Tip honesty land: **NOT APPROVED**. Stop without expanding into ungated tracks.
