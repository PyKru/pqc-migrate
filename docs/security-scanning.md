# Security & quality scanning

PQC Migrate ships an OSS CI scanner matrix for pilot readiness. This is **not** a third-party penetration test or certification.

## Matrix

| Capability | Tooling | Where | Notes |
|------------|---------|-------|-------|
| **Code / test coverage** | Vitest + `@vitest/coverage-v8` | `ci.yml` · `npm run test:coverage` | Threshold floor on `core/`, `migration/`, `engines/`, `cli/`, `infrastructure/` |
| **SCA** | `npm audit` (high+) + [OSV Scanner](https://google.github.io/osv-scanner/) + Dependabot | `security.yml` · `.github/dependabot.yml` | Blocks on high/critical known vulns when resolvable |
| **SAST** | GitHub CodeQL + Semgrep (`p/default`, `p/typescript`, `p/nodejs`, `p/owasp-top-ten`) | `security.yml` | Excludes synthetic estates / evidence dumps |
| **Secret detection** | Gitleaks + PEM marker grep | `security.yml` · `.gitleaks.toml` | Fixtures under `examples/**` allowlisted for demo RSA only |
| **IaC scanning** | Trivy `config` on `deployment/` | `security.yml` | Docker Compose, Kubernetes, Terraform |
| **Vulnerability scanner coverage** | Trivy `fs` (`vuln,secret,misconfig`) | `security.yml` | Critical/High; unfixed ignored |
| **DAST** | OWASP ZAP baseline vs local dashboard `:3457` | `security.yml` | Builds + starts Next, then baseline scan |
| **IAST** | **N/A in OSS CI** | Documented only | Needs a commercial runtime agent in the pilot env; behavioral gates (`test:gate:security`) cover authorize/policy/audit checks |

## Local commands

```bash
npm ci
npm run test:coverage
npm audit --audit-level=high
```

Optional local scanners (same tools CI uses):

```bash
# Secrets
gitleaks detect --source . --verbose

# SAST
semgrep scan --config p/typescript --config p/nodejs --config p/owasp-top-ten

# IaC / vuln
trivy fs --scanners vuln,secret,misconfig --severity HIGH,CRITICAL .
trivy config deployment
```

## Honesty bounds

- SoftHSM / lab adapters are **not** hardware HSM certification evidence.
- Scanner green ≠ quantum-safe deployment. Migration phases and inventory still matter.
- Synthetic estates may contain classical RSA material **on purpose** for discovery demos — never production secrets.

## Related

- Product security policy: [`SECURITY.md`](../SECURITY.md)
- Progressive security gate: `npm run test:gate:security`
- Pilot acceptance: [`enterprise-pilot-acceptance.md`](./enterprise-pilot-acceptance.md)
