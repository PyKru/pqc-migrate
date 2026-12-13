# CBOM-EX-042 — metadata.properties XML fidelity

| Field | Value |
|---|---|
| Mission | CRI-CBOM-ENGINE-EXCELLENCE-01 |
| Cycle | **CBOM-EX-042** |
| Task | **CRCR-225** |
| Field-fidelity cycle | **`CBOM-EX-035` retained** |
| Branch | `cursor/cbom-ex-042-xml-metadata-properties-54e9` |
| Baseline | `7440f0e5ef10021cc4beeb303490ec24211d083b` (post-#195) |
| Status | **Awaiting Coordinator IR** · never self-merge |

## Shipped

1. Scoped parse of root `metadata.properties` (strip tools+component first)
2. No-invent when omitted
3. Evidence lock: `pqcmigrate:private-keys-included` survives XML RT
4. Coexists with EX-040 tools + EX-041 component
5. Consumer matrix row + `npm run test:cbom-ex-042` + CI job

## Explicit non-scope

TRANSFORM-04 · Met seals · SoftHSM=hardware · JWKS P3 · invent · remotes/live · `maturity-exit-claims*` · field-fidelity cycle bump
