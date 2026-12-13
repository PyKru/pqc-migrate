# Review map — CBOM-EX-038

| Field | Value |
|---|---|
| Baseline | post-#187 `main` `4091be1…` |
| Branch | `cursor/cbom-ex-038-xml-external-refs-54e9` |
| Tip SHA | **Authoritative:** Origin PR head / `git rev-parse HEAD` |
| Status | **Awaiting Coordinator IR** · never self-merge |

## How to review

1. Confirm scope is **XML component externalReferences only** — not TRANSFORM-04 / Met seals / theater / field-fidelity bump.
2. `tests/unit/interop/cbom-xml-external-references.test.ts` — RT + no-invent + ingest evidenceReference.
3. `core/interop/cbom/xml.ts` — emit/parse only when present.
4. `docs/cbom-1.7-consumer-matrix.md` row.
5. `npm run test:cbom-ex-038`.
6. Diagnose: Met seals hard-false · SoftHSM≠hardware · `cbom-ex-035-cycle-id` PASS.

## Files

| Path | Role |
|---|---|
| `core/interop/cbom/xml.ts` | Emit/parse externalReferences |
| `tests/unit/interop/cbom-xml-external-references.test.ts` | RT + omit + ingest URL lock |
| `docs/cbom-1.7-consumer-matrix.md` | Consumer note |
| `docs/cri-cbom-ex-038/**` | In-repo pack |
| `package.json` / CI | `test:cbom-ex-038` |

## Out of scope

TRANSFORM-04 · Exit 5/6 Met · SoftHSM=hardware · remotes/live · JWKS P3 · invent · READY · A/B merge · auto prod replace · SSO/K8s/dashboard · field-fidelity cycle bump · reference hashes/properties
