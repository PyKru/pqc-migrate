# Expected outputs (tip `d5a04f9`)

Source: [`../captures/SUMMARY.json`](../captures/SUMMARY.json). Re-run before citing if tip moved.

| Step | Expect |
|------|--------|
| `--version` | `pqc-migrate 0.1.0` |
| `discover` sample-estate | `total=19`, `rsaCount=16` |
| `assess` | `organizationScore=60`, `riskPosture=baseline` |
| `plan` custody | `autoReplaceProductionCerts=false`, SoftHSM `hardwareBacked=false` |
| `maturity` | label `Prepared` + NIST-cert disclaimer |
| certificates `discovery run` | `executionState=COMPLETED`, 2 assets, `collectionSourceKind=filesystem_x509`, provenance `sourceKind=automated_harness`, 2 INV-CUST receipts |
| `cbom export --path` | `ok=true`, `componentCount=24` |
| `cbom validate --file` | `ok=true`, `specVersion=1.6`, `issues=[]` |
| `demo:migration-readiness` | `passed=26`, `failed=0` |
| `demo:migration-assurance` | `passed=5`, `failed=0` |
| `migration simulate` | `dryRun=true`, `phase=hybrid-dual` |
| `migration execute` (no authz) | `Refusing execute without --authorize YES` |
| `npm test` | **1186** passed / **3** skipped / **196** files |
| `test:assurance:p0-1` | **19/19** |
| `boundaries` | edges **580** / phase0 **352**; unexpected empty |
