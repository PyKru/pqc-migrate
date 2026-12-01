# Historical Regression Results

TBEAR must not weaken prior assurance tracks. Executed on this freeze:

```bash
npx vitest run tests/unit/cvr/phase2-
```

| Suite | Result |
|---|---|
| All `tests/unit/cvr/phase2-*` | **110 passed, 0 failed** |
| TBEAR suite alone | **29 passed, 0 failed** |

## Historical verdicts (unchanged)

| Track | Commit | Verdict |
|---|---|---|
| Original Phase 2 independent review | `10017a9` | Preserved as recorded |
| High remediation | `ea06838` | Preserved |
| High remediation independent review | `8013b86` | `PHASE_2_REMEDIATION_VERIFIED_WITH_LIMITATIONS` |
| Medium residual hardening | `6f10bcd` | Complete with accepted limitations |
| Medium hardening independent review | `d1dd00b` | `PHASE_2_MEDIUM_HARDENING_VERIFIED_WITH_LIMITATIONS` |

A successful new suite does **not** retroactively upgrade any historical verdict.

## Other tracks

P0/P0.1, PASS-ADV-15, INV-CUST, SEM, E2E trust boundary, CVR Phase 1 remain separate assurance tracks. This pack does not re-issue those verdicts.
