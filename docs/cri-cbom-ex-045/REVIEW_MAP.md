# Review map — CBOM-EX-045 (TRANSFORM-04)

| Field | Value |
|---|---|
| Baseline | `51c1da5d…` (TRANSFORM-04) |
| Cycle id (field-fidelity diagnose) | **CBOM-EX-035** (retained) |
| Status | Packed under TRANSFORM-04 |

## Checks

1. Hashes/properties RT on externalReferences
2. No invent when omitted
3. EX-038 type/url/comment coexistence
4. evidenceReference URL preserve after XML RT
5. `npm run test:cbom-ex-045` · diagnose Met hard-false · SoftHSM≠hardware · `cbom-ex-035-cycle-id` PASS

## Files

| Path | Role |
|---|---|
| `core/interop/cbom/types.ts` | Optional hashes/properties types |
| `core/interop/cbom/xml.ts` | Serialize + parse densify |
| `tests/unit/interop/cbom-xml-external-ref-hashes-properties.test.ts` | Evidence |
| `docs/cbom-1.7-consumer-matrix.md` | Honesty matrix |
| `package.json` / CI | `test:cbom-ex-045` |
