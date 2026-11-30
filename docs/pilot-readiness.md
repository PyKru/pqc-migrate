# Enterprise Pilot Readiness (v0.1.0)

Product version remains **0.1.0**. This pack prepares a controlled enterprise pilot — it does **not** claim production certification.

**Agent skill:** [`skills/enterprise-pilot-readiness/SKILL.md`](../skills/enterprise-pilot-readiness/SKILL.md) — mission is a successful E2E demo in a realistic estate, not test-count growth. Preserve the **≥123** test baseline.

| # | Deliverable | Objective | How to verify |
|---|-------------|-----------|---------------|
| 1 | Clean installation | Reproducible install on supported platforms | [`docs/install.md`](./install.md) · `npm run install:smoke` |
| 2 | Enterprise deployment | Docker + Kubernetes validation | `npm run deploy:validate` · manifests under `deployment/` |
| 3 | Operational audit | Traceable discovery/assessment evidence | `npm run pilot:validate` · correlation IDs + audit export |
| 4 | Recovery testing | Backup, restore, interrupted-operation recovery | recovery module tests in pilot validation |
| 5 | Pilot validation | Representative enterprise estate | `examples/pilot-estate` · `npm run pilot:validate` |
| — | Realistic estate (expanded) | Multi-CA / TLS 1.2+1.3 / historical RSA envelopes / SoftHSM fixture | `examples/enterprise-estate` · `npm run estate:assess` |

## Commands

```bash
npm ci --legacy-peer-deps
npm run install:smoke
npm run deploy:validate
npm run estate:assess
npm run pilot:validate
npm run pilot:acceptance-snapshot
npm test
```

Design-partner artifact: [`enterprise-pilot-acceptance.md`](./enterprise-pilot-acceptance.md).

## Deployment notes

- Docker Compose exposes **3457**, mounts audit/checkpoint volumes, and optionally mounts `examples/pilot-estate` read-only at `/estate`.
- Kubernetes baseline: `deployment/kubernetes/deployment.yaml` (image `pqc-migrate:0.1.0`, probes on `/api/status`).
- Pilot overlay: `deployment/kubernetes/pilot-overlay.yaml` (PVCs + read-only estate mount).
- SoftHSM / hardware HSM claims remain gated separately — SoftHSM is a **software** token.

## Honesty

Pilot readiness ≠ production-ready. See [`LIMITATIONS.md`](../LIMITATIONS.md) and independent gates under `gates/`.
