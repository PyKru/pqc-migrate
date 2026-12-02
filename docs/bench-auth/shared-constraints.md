# Shared Constraints — BENCH-03 / BENCH-04 Proposal

Applies to both tracks if/when separately authorized.

## 1. Hard restrictions

| Restriction | Rule |
|---|---|
| Product code | No modifications under benchmark-only authorization |
| CRI-00 | No changes; external organizational hold untouched |
| Phase 3 / CRI-03/04/05 | Unauthorized |
| Production migration / autonomous crypto replacement | Unauthorized |
| Historical assurance verdicts | Do not alter |
| Scientific validation claims | Do not claim independent scientific validation |
| Holdout language | Holdout remains `NOT_SEALED` — do not describe it as sealed |
| Enterprise readiness | No unqualified claims |

## 2. Separation of evidence classes

| Track | Evidence class | May support |
|---|---|---|
| BENCH-02* scientific | IV only with external humans (currently blocked) | Scientific differentiation (provisional / remediation required) |
| BENCH-03 scale | LAB synthetic scale | Operational reliability at measured tiers |
| BENCH-04 CBOM | LAB/ST (+ IV only if independent tooling exchange actually run) | Format interoperability at measured fixtures |

Do not blend classes into a single “platform is ready” headline.

## 3. Baseline discipline

- Pin commit + environment before execution  
- Prefer unmodified `944612e` unless a newer pin is explicitly authorized  
- Record infra limits that prevent T3 or independent CBOM tool exchange as **NE**, not as passes  

## 4. Authorization boundary

Creating `docs/bench-03/` or `docs/bench-04/` execution trees requires the matching approval checkbox in `authorization-request.md`.

| Track | Current state |
|---|---|
| BENCH-03 / Request A | **APPROVED** — `docs/bench-03/` present; results **NOT** self-approved |
| BENCH-03 / Request A | **AUTHORIZED** — `docs/bench-03/` present; results **NOT APPROVED** (IR) |
| BENCH-04 / Request B | **AUTHORIZED** — `docs/bench-04/` present; results **NOT APPROVED** (IR) |

Gate-resolution honesty and decision-pack honesty remain historical locks; they do **not** by themselves authorize tracks. Request A approval came from a later explicit user grant (`BENCH-03-WL`). Request B approval is still required before any BENCH-04 tree.
