# ADV-DISC-004 / 007 residual hardening

| Field | Value |
|-------|-------|
| Task | `DISC-ADV-004-007` |
| Package | `0.1.0` |
| Self-approval | **NOT self-approved** — awaits Independent Reviewer |

## Scope

Authorized discovery accuracy residuals only:

1. **ADV-DISC-004** — Active TLS negotiated semantics (align with passive SEM-02 field separation)
2. **ADV-DISC-007** — Ordinal confidence-band calibrator + ranking honesty

**Out of scope:** CycloneDX authoritative schema CI (`DISC-ADV-008-SCHEMA` / PR #17), BENCH-03/04, Phase 3, continuous ingest/scale, new cloud collectors, production accuracy claims.

## Changes

| Area | Implementation |
|------|----------------|
| TLS semantics | `discovery/tls-semantics.ts` + `discovery/collectors/tls-endpoint.ts` |
| TLS probe surface | `infrastructure/tls/endpoint.ts` ephemeral key info + cert fingerprint/DER |
| Confidence | `discovery/confidence.ts` used by certificates, tls-endpoint, source-code, dependencies, ssh, passive-network |
| Ranking | `discovery/prioritize.ts` surfaces bands + negotiated vs cert fields |
| CBOM props | `pqcmigrate:confidenceBand` when present (no schema-pack edits) |

## Residuals retained

- TLS 1.3 selected named group unavailable from Node → KEX may stay unknown
- Probe-accepted ≠ advertisement (explicit metadata)
- Confidence bands are **not** Bayesian / production-calibrated
- ADV-DISC-008 schema work remains on the separate schema PR

## Verification

```
npm run test:discovery
```

Targeted: `tests/unit/discovery-engine/adv-004-007-residuals.test.ts`
