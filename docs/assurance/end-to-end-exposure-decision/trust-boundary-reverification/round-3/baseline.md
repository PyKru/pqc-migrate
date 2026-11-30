# Round 3 baseline

| Item | Value |
|---|---|
| Package | `0.1.0` |
| Remediation commit under review | `73f8ad3` (`fix(tb-rev-02-r2): derive integrity requirements from artifact bindings`) |
| Handoff docs tip | `7b01578` |
| Working tip at review start | `c6242a7` (types fix after `7b01578`; no trust-logic change vs `73f8ad3` in `evidence-trust.ts`) |
| Pre-fix ancestor used for reproduction | `88f593a` (Round-2 review tip; `evidence-trust.ts` before `73f8ad3`) |

## Lineage

```text
88f593a  Round-2 independent review (TB-REV-02-R2 open)
73f8ad3  TB-REV-02-R2 fix (evidence-trust.ts only)
84ba289  adversarial tests
9bd2f66  remediation report
7b01578  pin SHA in report
c6242a7  TypeScript fixture/cast fixes (no integrity logic change)
```

## Suite baseline (executed this review)

| Command | Result |
|---|---|
| Pre-fix swap `evidence-trust` ← `88f593a` + Round-2 probe | MATCHREWRITE **FAIL**, CLASSSTRIP **FAIL** |
| Post-fix Round-2 probe | PASS 10 / FAIL 0 / PARTIAL 2 |
| Round-3 probe | PASS 10 / FAIL 0 / PARTIAL 1 |
| `test:e2e-exp-01/02/03` | 10+5+9 |
| TB-REV unit suites | 38/38 |
| `test:assurance:p0` | 7/7 |
| `review:e2e-trust-boundary` | 24/0/1 |
| `npm test` | **374/374** |
| `tsc --noEmit` | exit 0 (after Round-3 probe type fix) |
