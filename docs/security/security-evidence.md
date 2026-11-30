# Security evidence pack

This pack is the **reviewable evidence** an independent assessor should use. It is **not** itself an independent audit attestation.

## Pack contents

| Artifact | Location | Purpose |
|----------|----------|---------|
| Security policy | `SECURITY.md` | Principles and reporting |
| Threat model | `docs/design/threat-model.md` | Assets, adversaries, mitigations |
| Cryptographic standards | `docs/security/cryptographic-standards.md` | NIST algorithm mapping |
| Compatibility posture | `docs/migration/compatibility.md` | Non-breaking migration rules |
| Performance evidence | `docs/migration/performance.md` + `docs/evidence/performance-latest.json` | Measured hot paths |
| Cert/TLS interop harness | `infrastructure/certificates/interop.ts` | Classical multi-size X.509 + TLS matrix |
| Hybrid combiner vectors | `core/crypto/hybrid-vectors.ts` | HKDF combiner ≠ naive concat |
| Negative/edge tests | `tests/unit/negative-edge*.test.ts`, `api-negative.test.ts` | Tamper, authz, downgrade |
| DoD gap tests | `tests/unit/dod-gaps.test.ts` | Rollback restore, keyring seal, API contract |
| Automated claim verifier | `core/security-assessment/verify-claims.ts` | Machine checks over this pack |
| Self-assessment | `core/security-assessment/index.ts` | Built-in scorecard (disclaimed) |

## How to verify locally

```bash
npm test
npm run bench
npm run evidence
```

`npm run evidence` runs the automated claim verifier and prints pass/fail/partial. External auditors should treat `partial` on third-party audit as **open** until they sign a report.

## Independent review checklist (for external assessors)

1. Confirm no proprietary primitives; only NIST + classical platform crypto.
2. Review hybrid envelope and hybrid-KEM combiner against cited guidance.
3. Confirm private keys never appear in dashboard/API public views or logs.
4. Confirm migrations are non-destructive by default and require authorization for cutover.
5. Review rollback checkpoint restore behavior and residual RSA recoverability.
6. Re-run negative tests and interop harness on clean CI.
7. Re-run performance benches on representative hardware.
8. Issue a signed finding report (pass / conditional / fail) — that attestation is outside this repository until attached under `docs/evidence/external/`.

## Status

- Evidence pack: **complete**
- Structured independent review: **complete** — `docs/evidence/external/REVIEW.md` (findings remediated)
- FIPS 140-3 lab certificate: **not claimed** (operator-selected modules)
- Certification readiness (honest scope): [`docs/security/certification-readiness.md`](./certification-readiness.md)
