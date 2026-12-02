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
| Holdout language | Do not describe holdout as sealed |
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

This proposal pack (`docs/bench-auth/`) **stops** before implementation.  
Creating `docs/bench-03/` or `docs/bench-04/` execution trees requires the matching approval checkbox in `authorization-request.md`.

Gate-resolution honesty (`BENCH_AUTH_AUTHORIZATION_GATE_RESOLUTION_COMPLETE`) locks that stop condition in machine evidence. Both tracks remain `NOT_AUTHORIZED`. It does **not** create execution trees and does **not** count as Request A/B APPROVED.

Request A/B decision-pack honesty (`BENCH_REQUEST_AB_DECISION_PACK_HONESTY_COMPLETE`) packages decision dossiers while remaining `AWAITING_HUMAN_REQUEST_AB_DECISION`. It likewise does **not** create execution trees and does **not** count as Request A/B APPROVED.
