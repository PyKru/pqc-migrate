# Review map — CBOM-EX-044 (CRCR-229)

| Field | Value |
|---|---|
| Baseline | post-#199 `main` `022d85b7…` |
| Branch | `cursor/cbom-ex-044-cert-file-extension-wire-dto-54e9` |
| Tip SHA | **Authoritative:** Origin PR head / `git rev-parse HEAD` |
| Status | **Awaiting Coordinator IR** · never self-merge |

## How to review

1. Scope is **certificateFileExtension Wire→DTO** (+ estate path-derived emit) — not TRANSFORM-04 / Met / honesty tip floors.
2. Cycle id stays **`CBOM-EX-035`**.
3. `tests/unit/interop/cbom-field-fidelity-cert-file-extension.test.ts` — prefer / deprecated fallback / omit no-invent.
4. File-disjoint from `maturity-exit-claims*` / exit floors (honesty CYCLE-028).
5. `npm run test:cbom-ex-044` · diagnose Met hard-false · SoftHSM≠hardware · `cbom-ex-035-cycle-id` PASS.

## Files

| Path | Role |
|---|---|
| `core/interop/cbom/types.ts` | DTO field |
| `core/interop/cbom/ingest.ts` | Wire→DTO |
| `core/interop/cbom/export.ts` | Path-derived emit |
| `capabilities/discovery/cbom-field-fidelity.ts` | Axis |
| `tests/unit/interop/cbom-field-fidelity-cert-file-extension.test.ts` | Locks |
| `docs/cbom-1.7-consumer-matrix.md` | Row |
| `docs/cri-cbom-ex-044/**` | Pack |
| `package.json` / CI | `test:cbom-ex-044` |

## Out of scope

TRANSFORM-04 · Exit 5/6 Met · SoftHSM=hardware · JWKS · invent · READY · A/B merge · SSO/K8s/dashboard · maturity-exit-claims · cycle bump
