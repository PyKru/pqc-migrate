# Interoperability validation

**Package version:** `0.1.0`  
**Review date:** 2026-11-30  
**Test command:** `npx vitest run tests/unit/interop/` · full suite `npm test` · gates `npm run test:gates`

---

## Checklist (assignment Workstream 6)

| # | Case | Coverage |
|---|------|----------|
| 1 | CBOM export | `tests/unit/interop/cbom.test.ts` + CLI `cbom export` |
| 2 | CBOM schema validation | `validateCbomDocument` structural 1.6 checks |
| 3 | CBOM ingestion | `ingestCbom` provenance + unsupported list |
| 4 | Import/export interoperability | `roundTripCbomRefs` |
| 5 | Duplicate detection | second ingest with `existingIds` |
| 6 | Evidence preservation | evidence package + verify |
| 7 | pqcscan adapter parsing | `tests/unit/interop/adapters.test.ts` + fixture |
| 8 | OQS provider capability detection | `discoverOqsCapabilities` |
| 8b | External independent interop + evidence | `npm run interop:external` (`mlkem` / `mldsa-wasm`; OQS execution opt-in) |
| 9 | Unsupported algorithm / component handling | experimental OQS list; non-crypto CBOM components |
| 10 | Missing / malformed input | missing file, bad JSON root, bad specVersion |
| 11 | Assessment regression | full `npm test` (includes prior assessment tests) |
| 12 | Migration-plan regression | full `npm test` + sequencing in evidence package |

Optional adapters fail safely when tools are unavailable (pqcscan binary missing; OQS absent → `skipped`/`absent`).

---

## Design-partner evaluation outputs

| Need | Artifact |
|------|----------|
| One-command evidence | `npm run evidence:package -- --path ./examples/sample-estate --out ./docs/evidence/partner-latest` |
| Human summary | `ASSESSMENT-SUMMARY.md` |
| Machine findings | `assessment-findings.json`, `cbom.json` |
| Provider declarations | `provider-capability-snapshot.json` |
| Simulated vs verified | `manifest.claims.simulatedVsVerified` |
| Acceptance checklist | [`pilot/design-partner-evaluation-checklist.md`](./pilot/design-partner-evaluation-checklist.md) |
| Reviewer feedback | [`pilot/technical-reviewer-feedback-template.md`](./pilot/technical-reviewer-feedback-template.md) |

---

## Gate posture

Four progressive gates remain release-blocking as before. Interop modules are unit-tested; they do not weaken SoftHSM≠HSM or mock≠live invariants.
