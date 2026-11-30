# Discovery demonstration

**Synthetic:** `examples/discovery-lab`  
**Command:** `npm run demo:discovery`  
**CLI:** `npm run pqc -- discovery run --path ./examples/discovery-lab`

## What it shows

1. Configure scoped filesystem roots (+ ephemeral local TLS allowlist in the demo).
2. Run certificates, TLS, source, dependency, and SSH collectors.
3. Inspect normalized assets with observation kinds.
4. Identify quantum-vulnerable public-key usage vs resistant / N/A.
5. Deduplicate and prioritize migration.
6. Export inventory JSON + CycloneDX CBOM under `docs/evidence/discovery/`.
7. Report collector failures / limitations.

## Reproduce

```bash
npm ci
npm run demo:discovery
npm run test:discovery
npm run pqc -- discovery run --path ./examples/discovery-lab --out /tmp/disc-inv.json
```

Outputs: `docs/evidence/discovery/discovery-inventory.json`, `discovery-cbom.json`, `discovery-demo-report.json`.
