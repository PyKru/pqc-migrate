# Milestone 0.1.0 — PQC Migrate Foundation Release

**Objective:** Demonstrate that an organization can discover its legacy cryptographic dependencies and prepare a safe post-quantum migration plan.

## Acceptance criteria

| Criterion | Status |
|-----------|--------|
| Repository architecture established | ✅ `docs/design/architecture.md`, `engines/*`, modular core |
| Cryptographic provider abstraction | ✅ noble + openssl + HSM/KMS adapters |
| RSA discovery operational | ✅ `migration/discovery` |
| X.509 certificate inspection | ✅ `infrastructure/certificates` |
| TLS assessment | ✅ `infrastructure/tls` |
| SSH assessment | ✅ discovery SSH heuristics |
| Cryptographic inventory generated | ✅ DiscoveryReport |
| ML-KEM integration tested | ✅ unit + evidence |
| ML-DSA integration tested | ✅ unit + evidence |
| Risk assessment reports | ✅ assess + weights |
| Migration recommendations | ✅ foundation report bundle |
| Maturity model Levels 0–5 | ✅ `engines/risk/maturity.ts` |
| JSON / YAML / HTML / CSV reporting | ✅ `pqc-migrate report --format …` |
| Automated test suite passing | ✅ `npm test` |
| Documentation published | ✅ README, ARCHITECTURE, docs/* |
| No destructive operations by default | ✅ dry-run / authz gates |
| CI configured | ✅ `.github/workflows/ci.yml` |

## How to verify

```bash
npm test
npm run pqc -- report --path ./examples/sample-estate --format html --out /tmp/pqc-report.html
npm run pqc -- maturity --path ./examples/sample-estate
npm run evidence
```

### Skill-aligned discovery MVP checks

| Criterion | Status |
|-----------|--------|
| Local-first (no mandatory inventory upload) | ✅ |
| RSA/ECC discovery + cert inspect (PEM/DER) | ✅ |
| TLS/SSH assessment read-only | ✅ |
| Inventory confidence / evidence fields | ✅ |
| Risk categories + explainable scores | ✅ |
| Purpose-aware migration recommendations | ✅ |
| JSON/CSV/HTML reports via CLI | ✅ |
| `pqc-migrate --version` / `--help` | ✅ |
| Network TLS endpoint only with `--authorize YES` | ✅ |

**Do not** mark the product production-ready solely because these criteria pass.
See Definition of Done evidence under `docs/security/security-evidence.md`.
