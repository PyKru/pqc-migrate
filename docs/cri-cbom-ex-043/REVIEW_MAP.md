# Review map — CBOM-EX-043 (CRCR-227)

| Field | Value |
|---|---|
| Baseline | post-#197 `main` `1bca93fc…` |
| Branch | `cursor/cbom-ex-043-evidence-reference-wire-dto-54e9` |
| Tip SHA | **Authoritative:** Origin PR head / `git rev-parse HEAD` |
| Status | **Awaiting Coordinator IR** · never self-merge |

## How to review

1. Scope is **evidenceReference Wire→DTO only** — not TRANSFORM-04 / Met / honesty tip floors.
2. Cycle id stays **`CBOM-EX-035`**.
3. `tests/unit/interop/cbom-field-fidelity-evidence-reference.test.ts` — URL present + omit→bom-ref.
4. File-disjoint from `maturity-exit-claims*` / exit floors (honesty CYCLE-027).
5. `npm run test:cbom-ex-043` · diagnose Met hard-false · SoftHSM≠hardware · `cbom-ex-035-cycle-id` PASS.

## Files

| Path | Role |
|---|---|
| `capabilities/discovery/cbom-field-fidelity.ts` | Axis `evidenceReference` |
| `tests/unit/interop/cbom-field-fidelity-evidence-reference.test.ts` | Locks |
| `docs/cbom-1.7-consumer-matrix.md` | Row |
| `docs/cri-cbom-ex-043/**` | Pack |
| `package.json` / CI | `test:cbom-ex-043` |

## Out of scope

TRANSFORM-04 · Exit 5/6 Met · SoftHSM=hardware · JWKS · invent · READY · A/B merge · SSO/K8s/dashboard · maturity-exit-claims · cycle bump
