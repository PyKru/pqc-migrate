# Security & quality scanning

PQC Migrate ships an OSS CI scanner matrix for pilot readiness. This is **not** a third-party penetration test or certification.

## Matrix

| Capability | Tooling | Where | Notes |
|------------|---------|-------|-------|
| **Code / test coverage** | Vitest + `@vitest/coverage-v8` | `ci.yml` · `npm run test:coverage` | Threshold floor on `core/`, `migration/`, `engines/`, `cli/`, `infrastructure/` |
| **SCA** | `npm audit` (high+) + [OSV Scanner](https://google.github.io/osv-scanner/) + Dependabot | `security.yml` · `.github/dependabot.yml` | OSV uses `--recursive ./` (no legacy `--skip-git`) |
| **SAST** | GitHub CodeQL + Semgrep (`p/default`, `p/typescript`, `p/nodejs`, `p/owasp-top-ten`) | `security.yml` | Excludes estates/evidence; ignores mutable-tag/cooldown noise rules after hardening deploy + GCM |
| **Secret detection** | Gitleaks + real PEM armor grep (`-----BEGIN … PRIVATE KEY-----`) | `security.yml` · `.gitleaks.toml` | Docs/regex mentions are not treated as leaked keys; `examples/**` allowlisted |
| **IaC scanning** | Trivy `config` on `deployment/` via `aquasecurity/trivy-action@v0.36.0` | `security.yml` | Non-root Docker USER + K8s `runAsNonRoot` / no privilege escalation + `readOnlyRootFilesystem` (KSV-0014) |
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

- SoftHSM / lab adapters are **not** hardware HSM certification evidence (CI SoftHSM job = software fixture only).
- Scanner green ≠ quantum-safe deployment. Migration phases and inventory still matter.
- Synthetic estates may contain classical RSA material **on purpose** for discovery demos — never production secrets.
- Recent CI hardenings: OSV without `--skip-git`, PEM armor-only secret grep, Semgrep TLS-probe ignore, Trivy `v0.36.0`, K8s `readOnlyRootFilesystem` (KSV-0014).

## Related

- Product security policy: [`SECURITY.md`](../../SECURITY.md)
- Progressive security gate: `npm run test:gate:security`
- Pilot acceptance: [`enterprise-pilot-acceptance.md`](../pilot/enterprise-pilot-acceptance.md)
