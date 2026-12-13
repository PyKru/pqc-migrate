# Review map — CBOM-EX-040 (CRCR-221)

| Field | Value |
|---|---|
| Baseline | post-#191 `main` `9fbc964…` |
| Branch | `cursor/cbom-ex-040-xml-metadata-tools-54e9` |
| Tip SHA | **Authoritative:** Origin PR head / `git rev-parse HEAD` |
| Status | **Awaiting Coordinator IR** · never self-merge |

## How to review

1. Scope is **metadata.tools XML only** — not TRANSFORM-04 / Met / honesty tip floors.
2. Cycle id stays **`CBOM-EX-035`**.
3. `tests/unit/interop/cbom-xml-metadata-tools.test.ts` — RT + omit + ingest provenance.
4. File-disjoint from `maturity-exit-claims*` / exit5 lab orch.
5. `npm run test:cbom-ex-040` · diagnose Met hard-false · SoftHSM≠hardware · `cbom-ex-035-cycle-id` PASS.

## Files

| Path | Role |
|---|---|
| `core/interop/cbom/xml.ts` | Parse metadata.tools |
| `tests/unit/interop/cbom-xml-metadata-tools.test.ts` | Locks |
| `docs/cbom-1.7-consumer-matrix.md` | Row |
| `docs/cri-cbom-ex-040/**` | Pack |
| `package.json` / CI | `test:cbom-ex-040` |

## Out of scope

TRANSFORM-04 · Exit 5/6 Met · SoftHSM=hardware · JWKS · invent · READY · A/B merge · SSO/K8s/dashboard · maturity-exit-claims · cycle bump · metadata.component
