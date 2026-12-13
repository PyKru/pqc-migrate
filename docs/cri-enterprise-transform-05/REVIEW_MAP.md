# Review map — CRI-ENTERPRISE-TRANSFORM-05

| Field | Value |
|---|---|
| Baseline SHA | `5f2c7d44a6d8fde143234377c7b29b22adf30459` |
| Branch | `cursor/cri-enterprise-transform-05` |
| Tip SHA | **Authoritative:** Origin PR head / `git rev-parse HEAD` |
| Status | **Awaiting Coordinator IR** (never self-merge) |
| Exit 5 | **Exit 5 Not Met** |
| Exit 6 | **Exit 6 Not Met** |
| SoftHSM | SoftHSM ≠ hardware |
| Orch gap | Remains **open** (`closesProductionOrchestrationGap === false`) |
| Field-fidelity cycle | **CBOM-EX-035** |

## How to review (order)

1. **Honesty first** — Met hard-false; SoftHSM≠hardware; gap open; invent CLOSED; JWKS STOPPED.
2. **Mission** — diagnose `mission=CRI-ENTERPRISE-TRANSFORM-05`.
3. **CBOM-EX-047…050 + convert preserve** — supplier · expression · hashes DTO · group/purl/licenses DTO + whitespace; no-invent; matrix honesty.
4. **Capacity CBOM/discovery** — cpe/swid XML subset (never invent CPE from alg); manifest purl/license populate only when evidenced.
5. **Authz densify** — multi soft-token refuse · confused-deputy · ≠cutover.
6. **Identity** — ADR 0002 non-merge retained.
7. **Exit5–6** — ops-gap/recovery/pilot + lab-cadence tip floors; t02–t05 docs invent-clean; gap open; thin RSA retention.
8. **DX** — diagnose via `npx tsx`; `test:enterprise-transform-05` after `npm ci`.
9. **Diff allowlist** — ∩ NO paths = ∅.
10. **Merge** — Human UI; Gate E ops BLOCKED_OPERATIONAL; no self-merge.

## Non-claims

Not Exit 5/6 Met · not consumer certified · not EXTERNAL_HOLD closed · not gap closed · SoftHSM ≠ hardware
