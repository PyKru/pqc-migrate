# End-to-end walkthrough (synthetic lab)

**Tip:** `d5a04f9927f7f9f3e4714d83587144ebfe23d206` · **Package:** `pqc-migrate 0.1.0`  
**Captures:** [`captures/`](./captures/) · **Matrix:** [`documentation-truth-matrix.md`](./documentation-truth-matrix.md)

Synthetic fixtures only. Local-first — nothing leaves the machine unless you copy `--out` files.

## 0. Setup

```bash
npm ci
npm run pqc -- --version
# capture: pqc-migrate 0.1.0
```

## 1. Discover a sample estate (Model A path)

```bash
npm run pqc -- discover --path ./examples/sample-estate
```

| Field | Tip capture |
|-------|-------------|
| `summary.total` | **19** |
| `summary.rsaCount` | **16** |
| `summary.eccCount` | **1** |
| `summary.tlsHints` | **2** |

See [`captures/discover-summary.json`](./captures/discover-summary.json).

## 2. Assess (baseline posture)

```bash
npm run pqc -- assess --path ./examples/sample-estate
```

| Field | Tip capture |
|-------|-------------|
| `organizationScore` | **60** |
| `riskPosture` | `baseline` |
| Posture banner | RSA-2048 remains public classical baseline; posture operator-selected |

Scores are **prioritization aids**, not security guarantees.

## 3. Plan (custody honesty)

```bash
npm run pqc -- plan --path ./examples/sample-estate
```

| Field | Tip capture |
|-------|-------------|
| `autoReplaceProductionCerts` | **false** |
| SoftHSM `available` / `hardwareBacked` | **false** / **false** |
| `wholeProductFips1403Claimed` | **false** |

Planning ≠ fleet mutator ≠ production cutover.

## 4. Report + maturity

```bash
npm run pqc -- report --path ./examples/sample-estate --format html --out /tmp/pqc-report.html
npm run pqc -- maturity --path ./examples/sample-estate
```

Tip: report writes HTML; maturity label **Prepared** with NIST-certification disclaimer ([`captures/maturity-excerpt.json`](./captures/maturity-excerpt.json)).

## 5. Certificates filesystem vertical (Model B)

```bash
npm run pqc -- discovery run --path ./examples/discovery-lab/certs \
  --collectors certificates --out /tmp/certs-inventory.json
```

| Field | Tip capture |
|-------|-------------|
| `executionState` | `COMPLETED` |
| Assets | **2** |
| `collectionSourceKind` | `filesystem_x509` |
| Provenance `sourceKind` | `automated_harness` (**≠** `filesystem_x509`) |
| `trustClass` | `locally_reproducible` |
| INV-CUST receipts | **2** |

**Honesty:** provenance overlay ≠ certification; INV-CUST remains the CONFIRMED exposure gate. Operator doc: [`../discovery/certificates-collect-01-operator.md`](../discovery/certificates-collect-01-operator.md).

## 6. CBOM export + validate

```bash
npm run pqc -- cbom export --path ./examples/sample-estate --out /tmp/pqc-cbom.json
npm run pqc -- cbom validate --file /tmp/pqc-cbom.json
```

| Step | Tip capture |
|------|-------------|
| Export | `ok: true` · `componentCount: 24` · `unmappedCount: 38` |
| Validate | `ok: true` · `specVersion: "1.6"` · `issues: []` |

Validate uses **`--file`**, not estate `--path`.

## 7. Migration readiness + assurance

```bash
npm run demo:migration-readiness
# summary.passed=26 · failed=0 · assurance verifyOutcome=verification_true
# limitations: local single-op · not fleet · P0.1 PASS_WITH_LIMITATIONS only

npm run demo:migration-assurance
# passed=5 · failed=0 (happy path, provider outage refuse, downgrade refuse, crash rollback, re-verify)

npm run pqc -- migration simulate
# dryRun=true · phase=hybrid-dual

npm run pqc -- migration execute --message hi
# Refusing execute without --authorize YES
```

## 8. Verification close

```bash
npm run test:assurance:p0-1   # 19/19
npm test                      # 1186 passed / 3 skipped (re-run before citing)
npm run boundaries            # unexpected empty
```

## Explicit exclusions (do not add to this walkthrough)

Live unbounded TLS/runtime attach · SoftHSM-as-hardware · cloud-KMS-as-live · org-authoritative CONFIRMED · CRI-00 complete · continuous-ingest ready · enterprise certification · auto prod cert replace · package rename.
