# Controlled-Pilot Ownership & Reconciliation Cadence

| Field | Value |
|---|---|
| Pack | CRI-ENGINEERING-17 |
| Assessment status | **`CRI_CONTROLLED_PILOT_OPERATIONAL_ACCEPTANCE_ASSESSMENT_COMPLETE`** |
| Assessment verdict | **`CRI_CONTROLLED_PILOT_CONDITIONAL_ACCEPT_WITH_LIMITATIONS`** |
| Companion | [`operational-acceptance-assessment.md`](./operational-acceptance-assessment.md) |
| Operator SoT | [`../engineering-15/runbook.md`](../engineering-15/runbook.md) |
| Constraint | Single-writer · operator-invoked reconcile · no continuous ingest |

This document satisfies the master-roadmap action: **confirm operational ownership and reconciliation cadence before any pilot.**

---

## 1. Ownership register (controlled pilot)

| Role | In-product mapping | Owns | Does not own |
|---|---|---|---|
| **Pilot reconcile owner** | `reconcile_operator` | Freshness inspection, scoped `reconcile-impact`, export/report retention, cadence adherence | Claim science mutation; history rewrite; CRI-00 decisions |
| **Pilot research owner** | `research_reviewer` + `--authorize YES_RESEARCH_MUTATION` | Authorized claim content correction; may also reconcile | Silent history rewrite; organizational risk acceptance |
| **Pilot sponsor (org)** | Out-of-band human | Authorizes estate mount, accepts CONDITIONAL ACCEPT constraints, names the two owners above | Engineering self-approval of assurance verdicts |
| **Unauthenticated** | `unauthenticated` | None of the mutating ops | — |

**Pilot entry rule:** before first reconcile on a partner store, the sponsor records **named humans** (or duty roster) for reconcile owner and research owner. Placeholder `OWNER_UNKNOWN` is **not** acceptable for an active pilot — unlike CRI-00 external residuals, which remain externally owned.

CRI-00 decision owners remain **`OWNER_UNKNOWN` / external hold** and are **not** satisfied by this register.

---

## 2. Reconciliation cadence (minimum)

| Trigger | Required action | Evidence |
|---|---|---|
| **Pilot start / store bootstrap** | `cri status` + `cri reconcile-status`; if not `authoritativeCurrent`, run scoped `reconcile-impact` | Run id + export retained by reconcile owner |
| **After any research claim correction** | Immediate `reconcile-impact` for affected claim/asset scope | Same |
| **After any raw / out-of-band store edit** | Immediate reconcile (treat as L-MUT-02 residual) | Same |
| **Scheduled floor (no daemon)** | At least **once per pilot operating day** while the store is in active use — operator-invoked | Daily run id or explicit “no mutations; status still RECONCILED” note |
| **Before executive / partner readout** | Confirm `authoritativeCurrent` / freshness labels; list stale + awaiting reassessment | Screenshot or JSON export of status + stale list |
| **After failed / incomplete / interrupted run** | Do **not** treat as current; investigate; retry; never replay old run to restore confirmations | Failed run retained in history |

Absence of mutation traffic **never** proves currency (ENG-15/16). The daily floor exists because **L-OPS-01** provides no daemon.

---

## 3. Scope and single-writer rules

1. Prefer **explicit** `--claim` / `--asset` scopes; document scope on every run.  
2. Do not infer whole-store currency from a partial watermark.  
3. Run the pilot on a **single-writer** host/process model (addresses L-OPS-02 / L-OPS-03 for controlled use).  
4. Do not enable continuous research feeds during this pilot.  
5. Do not use `--legacy-heal` as the operator path (runbook).

---

## 4. Escalation

| Condition | Escalate to |
|---|---|
| Repeated `FAILED` / `INCOMPLETE` reconciles | Pilot sponsor + engineering; pause partner readouts |
| Suspected multi-writer corruption / lock fights | Stop pilot mutate path; external locking / hardening is **out of this slice** |
| Desire for scheduled daemon / ingest / scale | **Separate authorization** — not granted by ENG-17 |
| CRI-00 residual questions | External organizational track — unchanged |

---

## 5. Sign-off checklist (pre-pilot)

| Item | Met? |
|---|---|
| Reconcile owner named | ☐ |
| Research owner named | ☐ |
| Sponsor accepts CONDITIONAL ACCEPT + ASSURANCE-BOUNDARY | ☐ |
| Single-writer host confirmed | ☐ |
| Cadence understood (bootstrap / post-edit / daily floor / pre-readout) | ☐ |
| ENG-15 runbook linked in pilot runbook set | ☐ |
| No continuous ingest enabled | ☐ |

Human checkboxes are filled by the pilot sponsor — not by this engineering assessment alone.

**Honesty lock (L-IR17-01):** while no sponsor has named owners, every row above **must** remain `☐`. Engineering **must not invent** reconcile/research owner names or treat blank boxes as satisfied operational ownership. See [`ir-limitations-honesty.md`](./ir-limitations-honesty.md).
