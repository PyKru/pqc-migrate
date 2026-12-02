# Accuracy hardening — final report

## Original baseline

| Item | Value |
|------|-------|
| Engine baseline | `1014174` |
| Review docs | `6ccdc91` |
| Package | `0.1.0` |
| Discovery tests | 11/11 |
| Full suite | 254/254 |
| Demo assets | 12 |
| Decision then | Ready for hardening; not production-trustworthy |

## Findings addressed

| ID | Status |
|----|--------|
| ADV-DISC-001 | **Fixed** — CBOM signatureAlgorithmRef |
| ADV-DISC-002 | **Fixed** — cert signature algorithm + keyUsage roles |
| ADV-DISC-003 | **Fixed** — comment/string demotion + categories |
| ADV-DISC-004 | **Hardened (residual)** — first-class negotiated KEX / cert PK / cipher; TLS 1.3 group still unavailable from Node |
| ADV-DISC-005 | **Fixed** — observationIds + conflicts |
| ADV-DISC-006 | **Fixed** — nested manifests |
| ADV-DISC-007 | **Hardened (residual)** — ordinal evidence-band calibrator; **not** Bayesian / production-calibrated |
| ADV-DISC-008 | **Closed for schema CI residual** — deterministic serial from runId; official CycloneDX 1.6 JSON Schema pinned + CI (`DISC-ADV-008-SCHEMA`). Third-party tool IV still unverified (≠ BENCH-04) |
| ADV-DISC-009 | Accepted limitation (cloud absent) |

## Changed sources (primary)

`discovery/types.ts`, `classify.ts`, `identity.ts`, `cbom-bridge.ts`, `prioritize.ts`, collectors (`certificates`, `source-code`, `tls-endpoint`, `dependencies`, `ssh`), `discovery/index.ts`

## Tests added

`p0-accuracy.test.ts`, `p1-identity.test.ts`, `accuracy-corpus-v1.test.ts`, fixtures under `tests/fixtures/discovery-accuracy/v1/`

## Dependencies

None added. Package remains **0.1.0**.

## Verification commands / results

```
npm run test:discovery  → 20/20 pass
npm test                → 263/263 pass
npm run demo:discovery  → ok, synthetic, ~12 assets (quantumResistant may drop when ML-KEM string-only)
```

CBOM: local `validateCbomDocument` ok + semantic assertions in P0 tests.

## Corpus metrics

Corpus **v1**, 5 fixtures, hand labels — precision/recall asserted ≥0.6 on this set only. **Not** production accuracy.

## Known limitations / remaining risks

- No full AST / reachability
- No certificate chain trust evaluation
- No independent CycloneDX tool interoperability proof
- Confidence bands are ordinal honesty scores — not calibrated probabilities
- TLS 1.3 selected named group still unavailable from Node inventory probe
- Probe-accepted suites remain budgeted client offers — not advertisements

## Final milestone decision

### HARDENING COMPLETE — READY FOR INDEPENDENT VERIFICATION

P0 closed with regressions; P1/P2 delivered scoped improvements and corpus. Next step: independent re-check of ADV-DISC-* against this tree — **not** a production-readiness declaration.
