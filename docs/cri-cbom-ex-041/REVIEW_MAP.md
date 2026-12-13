# Review map — CBOM-EX-041 (CRCR-223)

| Field | Value |
|---|---|
| Baseline | post-#193 `main` `1492de5…` |
| Branch | `cursor/cbom-ex-041-xml-metadata-component-54e9` |
| Tip SHA | **Authoritative:** Origin PR head / `git rev-parse HEAD` |
| Status | **Awaiting Coordinator IR** · never self-merge |

## How to review

1. Scope is **metadata.component XML only** — not TRANSFORM-04 / Met / honesty tip floors.
2. Cycle id stays **`CBOM-EX-035`**.
3. `tests/unit/interop/cbom-xml-metadata-component.test.ts` — RT + omit + tools coexistence.
4. File-disjoint from `maturity-exit-claims*` / exit floors.
5. `npm run test:cbom-ex-041` · diagnose Met hard-false · SoftHSM≠hardware · `cbom-ex-035-cycle-id` PASS.

## Files

| Path | Role |
|---|---|
| `core/interop/cbom/xml.ts` | Parse metadata.component |
| `tests/unit/interop/cbom-xml-metadata-component.test.ts` | Locks |
| `docs/cbom-1.7-consumer-matrix.md` | Row |
| `docs/cri-cbom-ex-041/**` | Pack |
| `package.json` / CI | `test:cbom-ex-041` |

## Out of scope

TRANSFORM-04 · Exit 5/6 Met · SoftHSM=hardware · JWKS · invent · READY · A/B merge · SSO/K8s/dashboard · maturity-exit-claims · cycle bump
