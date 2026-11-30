# Security assessment evidence (v0.1.0)

| Category | What we have | What we do not claim |
|----------|--------------|----------------------|
| Internal testing | `npm test`, gates, `npm run test:fuzz` (hybrid + PEM/DER/TLS corpus), negative suites | Production certification |
| Independent review record | `docs/evidence/external/REVIEW.md` | Lab accreditation |
| Cryptographic module validation | Provider self-tests/KATs | FIPS 140-3 product validation |
| Supply chain | lockfile, `npm audit`, CI secret scan | Full SLSA provenance for all deps |
| Key custody | SoftHSM non-extractable keys; sealed stores | Hardware tamper resistance |

Authoritative certification posture: [`certification-readiness.md`](./certification-readiness.md).  
Progressive gaps: [`../LIMITATIONS.md`](../../LIMITATIONS.md).  
Evidence register: [`evidence/REGISTER.md`](../evidence/REGISTER.md).
