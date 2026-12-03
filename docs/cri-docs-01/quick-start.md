# Quick start

Tip captures: [`captures/SUMMARY.json`](./captures/SUMMARY.json) on `d5a04f9`.

## Prerequisites

- Node.js `^20.19.0 || ^22.13.0 || >=24`, npm, git  
- Package is `"private": true` — clone + `npm ci` (no public `npx pqc-migrate` today)  
- Deeper install matrix: [`../getting-started/install.md`](../getting-started/install.md) (re-run `npm test` for current counts; tip suite is **1186**/3)

## Install & version

```bash
git clone <this-repo>
cd pqc-migrate
npm ci
npm run pqc -- --version
# → pqc-migrate 0.1.0
```

## Primary estate path (synthetic)

```bash
npm run pqc -- discover --path ./examples/sample-estate
# tip summary: total 19 · rsaCount 16

npm run pqc -- assess --path ./examples/sample-estate
# tip organizationScore: 60 · riskPosture: baseline

npm run pqc -- plan --path ./examples/sample-estate
# tip custody: autoReplaceProductionCerts=false · SoftHSM hardwareBacked=false

npm run pqc -- report --path ./examples/sample-estate --format html --out /tmp/pqc-report.html
npm run pqc -- maturity --path ./examples/sample-estate
# tip label: Prepared (proposed framework — not NIST certification)
```

Optional posture dial: `--posture elevated` or `--posture emergency` (operator-selected; not a classical-break claim).

## Certificates filesystem vertical

```bash
npm run pqc -- discovery run --path ./examples/discovery-lab/certs \
  --collectors certificates --out /tmp/certs-inventory.json
```

Tip probe: `executionState=COMPLETED` · 2 assets · `collectionSourceKind=filesystem_x509` · provenance `sourceKind=automated_harness` · `trustClass=locally_reproducible` · INV-CUST receipts minted.  
**Not:** certification · CONFIRMED exposure · substitute for INV-CUST.

## CBOM (flag precision)

```bash
# export takes estate --path
npm run pqc -- cbom export --path ./examples/sample-estate --out /tmp/pqc-cbom.json
# tip: ok · componentCount 24 · CycloneDX via validate

# validate takes --file (not --path)
npm run pqc -- cbom validate --file /tmp/pqc-cbom.json
# tip: ok · specVersion 1.6 · issues []
```

## Migration demos

```bash
npm run demo:migration-readiness   # tip 26/26 · verification_true · local single-op limitations
npm run demo:migration-assurance   # tip 5/5 fail-closed steps
npm run pqc -- migration simulate  # dryRun true · hybrid-dual
# mutating execute requires --authorize YES (refuses without it)
```

## Optional

```bash
npm run demo:discovery             # multi-collector lab
npm run demo:intelligence          # synthetic CRI-RI lab — label synthetic
npm test                           # tip 1186 passed / 3 skipped
npm run dev -- --port 3457         # optional UI — Supporting, not primary differentiator
```

Continue: [`end-to-end-walkthrough.md`](./end-to-end-walkthrough.md) · [`cli-reference.md`](./cli-reference.md).
