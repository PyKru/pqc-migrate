# Review map — CBOM-EX-039 (CRCR-219)

| Field | Value |
|---|---|
| Baseline | post-#189 `main` `f5649a8…` |
| Branch | `cursor/cbom-ex-039-description-wire-dto-54e9` |
| Tip SHA | **Authoritative:** Origin PR head / `git rev-parse HEAD` |
| Status | **Awaiting Coordinator IR** · never self-merge |

## How to review

1. Scope is **description Wire→DTO only** — not TRANSFORM-04 / Met / honesty tip floors.
2. Cycle id stays **`CBOM-EX-035`** (diagnose floor untouched).
3. `tests/unit/interop/cbom-field-fidelity-description.test.ts` — presence + no-invent.
4. File-disjoint from `maturity-exit-claims*` / exit5 lab orch.
5. `npm run test:cbom-ex-039` · diagnose Met hard-false · SoftHSM≠hardware · `cbom-ex-035-cycle-id` PASS.

## Files

| Path | Role |
|---|---|
| `core/interop/cbom/types.ts` | DTO field |
| `core/interop/cbom/ingest.ts` | Wire→DTO |
| `capabilities/discovery/cbom-field-fidelity.ts` | `description` axis |
| `tests/unit/interop/cbom-field-fidelity-description.test.ts` | Locks |
| `docs/cbom-1.7-consumer-matrix.md` | Row |
| `docs/cri-cbom-ex-039/**` | Pack |
| `package.json` / CI | `test:cbom-ex-039` |

## Out of scope

TRANSFORM-04 · Exit 5/6 Met · SoftHSM=hardware · JWKS · invent · READY · A/B merge · SSO/K8s/dashboard · maturity-exit-claims · cycle bump
