# CBOM-EX-041 — metadata.component XML fidelity

| Field | Value |
|---|---|
| Mission | CRI-CBOM-ENGINE-EXCELLENCE-01 |
| Cycle | **CBOM-EX-041** |
| Task | **CRCR-223** |
| Field-fidelity cycle | **`CBOM-EX-035` retained** |
| Branch | `cursor/cbom-ex-041-xml-metadata-component-54e9` |
| Baseline | `1492de5e6a4b883f8486af94da3efae21abbabcb` (post-#193) |
| Status | **Awaiting Coordinator IR** · never self-merge |

## Shipped

1. Parse root `metadata.component` (type/name/version); strip tools first
2. No-invent when omitted
3. Coexists with EX-040 tools RT
4. Consumer matrix row + `npm run test:cbom-ex-041` + CI job

## Explicit non-scope

TRANSFORM-04 · Met seals · SoftHSM=hardware · JWKS P3 · invent · remotes/live · `maturity-exit-claims*` · field-fidelity cycle bump
