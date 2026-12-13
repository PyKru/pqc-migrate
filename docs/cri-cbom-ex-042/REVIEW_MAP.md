# Review map — CBOM-EX-042 (CRCR-225)

| Field | Value |
|---|---|
| Baseline | post-#195 `main` `7440f0e…` |
| Branch | `cursor/cbom-ex-042-xml-metadata-properties-54e9` |
| Tip SHA | **Authoritative:** Origin PR head / `git rev-parse HEAD` |
| Status | **Awaiting Coordinator IR** · never self-merge |

## How to review

1. Scope is **metadata.properties XML only** — not TRANSFORM-04 / Met / honesty tip floors.
2. Cycle id stays **`CBOM-EX-035`**.
3. `tests/unit/interop/cbom-xml-metadata-properties.test.ts` — RT + omit + ingest note + tools/component coexistence.
4. File-disjoint from `maturity-exit-claims*` / exit floors (honesty CYCLE-026).
5. `npm run test:cbom-ex-042` · diagnose Met hard-false · SoftHSM≠hardware · `cbom-ex-035-cycle-id` PASS.

## Files

| Path | Role |
|---|---|
| `core/interop/cbom/xml.ts` | Scoped parse metadata.properties |
| `tests/unit/interop/cbom-xml-metadata-properties.test.ts` | Locks |
| `docs/cbom-1.7-consumer-matrix.md` | Row |
| `docs/cri-cbom-ex-042/**` | Pack |
| `package.json` / CI | `test:cbom-ex-042` |

## Out of scope

TRANSFORM-04 · Exit 5/6 Met · SoftHSM=hardware · JWKS · invent · READY · A/B merge · SSO/K8s/dashboard · maturity-exit-claims · cycle bump
