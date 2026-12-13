# CBOM-EX-045 — externalReferences hashes/properties XML fidelity

| Field | Value |
|---|---|
| Cycle | **CBOM-EX-045** |
| Tracker | CRCR-230 / TRANSFORM-04 WP-CBOM-045 |
| Scope | XML serialize+parse round-trip for `externalReferences[].hashes` and `externalReferences[].properties` |
| No invent | When hashes/properties omitted, remain absent after RT |
| Field-fidelity cycle | Remains **CBOM-EX-035** (diagnose pin; no bump) |
| Complements | CBOM-EX-038 (type/url/comment) |

## Shipped

1. Typed optional `hashes` / `properties` on component externalReferences
2. XML emit + parse densify (never invent empty arrays)
3. Unit RT + no-invent + evidenceReference URL preserve after RT
4. Consumer matrix honesty update (NE → ST where evidenced)
5. `npm run test:cbom-ex-045` + CI job

## Non-claims

Not consumer certification · not Discovery→Risk complete · SoftHSM≠hardware · Met seals hard-false · no invent of sparse companions
