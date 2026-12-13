# CBOM-EX-046 — component group / purl / licenses XML fidelity

| Field | Value |
|---|---|
| Cycle | **CBOM-EX-046** |
| Tracker | CRCR-232 / CYCLE-030 |
| Scope | XML serialize+parse round-trip for component `group`, `purl`, and `licenses` (SPDX id\|name subset) |
| No invent | When omitted, remain absent after RT (never `""` / `[]`) |
| Field-fidelity cycle | Remains **CBOM-EX-035** (diagnose pin; no bump) |
| Complements | CBOM-EX-037 (description) · CBOM-EX-038 (externalReferences) · CBOM-EX-045 (hashes/properties) |

## Shipped

1. Typed optional `group` / `purl` / `licenses` (`CbomLicenseChoice`) on `CbomComponent`
2. XML emit + parse densify (strip licenses before identity fields)
3. Unit RT + no-invent + EX-037/038 co-presence
4. Consumer matrix honesty update (not consumer certified)
5. `npm run test:cbom-ex-046` + CI job

## Non-claims

Not consumer / DT / CBOMkit certification · not Wire→DTO for these fields · SoftHSM≠hardware · Met seals hard-false · expression-only licenses deferred · supplier/cpe/swid deferred
