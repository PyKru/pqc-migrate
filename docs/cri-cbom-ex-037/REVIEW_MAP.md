# Review map — CBOM-EX-037

| Field | Value |
|---|---|
| Baseline | post-#165 `main` |
| Branch | `cursor/cbom-ex-037-evidence-residual-da60` |
| Tip SHA | **Authoritative:** Origin PR head / `git rev-parse HEAD` |
| Status | **Awaiting Coordinator IR** · never self-merge |

## How to review

1. Confirm scope is **XML component description only** — not TRANSFORM-04 / Met seals / theater.
2. `tests/unit/interop/cbom-xml-component-description.test.ts` — RT + no-invent.
3. `core/interop/cbom/xml.ts` — emit/parse description only when present.
4. `docs/cbom-1.7-consumer-matrix.md` row.
5. `npm run test:cbom-ex-037`.

## Files

| Path | Role |
|---|---|
| `core/interop/cbom/xml.ts` | Emit/parse comment + no-invent parse spread |
| `tests/unit/interop/cbom-xml-component-description.test.ts` | RT + omit locks |
| `docs/cbom-1.7-consumer-matrix.md` | Consumer note |
| `docs/cri-cbom-ex-037/**` | In-repo pack |
| `package.json` / CI | `test:cbom-ex-037` |

## Out of scope

TRANSFORM-04 · Exit 5/6 Met · R3/R4/R5 · CRI-00 · SoftHSM=hardware · remotes/live · JWKS P3 · invent · READY · A/B merge · auto prod replace · SSO/K8s/dashboard · targets authz · Exit-6 densification cites
