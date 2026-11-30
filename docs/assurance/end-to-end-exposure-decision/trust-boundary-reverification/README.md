# Trust-boundary independent reverification

Review-only assessment of tip `79e3a1a` against the three trust-boundary remediations.

| Doc | Purpose |
|---|---|
| `baseline.md` | Tip, suites, pre-remediation confirmation |
| `integrity-reverification.md` | E2E-EXP-01 |
| `identity-reverification.md` | E2E-EXP-02 |
| `binding-reverification.md` | E2E-EXP-03 / E2E-EXP-08 |
| `cross-track-and-historical.md` | Composition + P0/P0.1/SEM/ADV-15 |
| `findings.md` | Confirmed fixes + new findings (historical; not erased) |
| `final-verdict.md` | Historical independent verdict `READY_AFTER_REMEDIATION` |
| `reverification-results.json` | Machine-readable probe output (historical tip) |
| `tb-rev-01-remediation.md` | Bypass closure: forged INTACT |
| `tb-rev-02-remediation.md` | Bypass closure: provenance stripping |
| `tb-rev-03-remediation.md` | Bypass closure: subject-binding opt-out |
| `tb-rev-remediation-final-report.md` | Implementer status `IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION` |

Probe: `npm run review:e2e-trust-boundary` → `scripts/e2e-trust-boundary-independent-reverification.ts`

The TB-REV remediation docs are implementer closure notes. They do not replace independent reverification.

## Round 2

Independent reverification of tip `e4b48a8` lives in [`round-2/`](./round-2/).  
Round-2 verdict: **`READY_AFTER_REMEDIATION`** (original TB-REV-01/02/03 bypasses confirmed closed; new High residual **TB-REV-02-R2** match-classification rewrite).  
This directory’s Round-1 `final-verdict.md` remains the historical verdict for its reviewed tip and is not rewritten.

## Round 3

Independent reverification of TB-REV-02-R2 remediation `73f8ad3` lives in [`round-3/`](./round-3/).  
Round-3 verdict: **`VERIFIED_WITH_LIMITATIONS`** — TB-REV-02-R2 **independently verified closed**; Medium inventory-custody / NAT-LB residuals remain.  
Round-1 and Round-2 historical verdict files are not rewritten.
