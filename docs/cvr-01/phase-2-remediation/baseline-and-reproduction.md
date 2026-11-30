# Baseline and Reproduction (M0)

| Item | Value |
|---|---|
| Branch | `main` |
| Review baseline | `10017a9ed9805d60690b8df3565cb3aa0e656166` |
| Pre-remediation HEAD | matched `10017a9` |
| Package | `0.1.0` |
| Node / npm | v22.23.4 / 10.9.9 |

## Reproduction against unmodified baseline

Command: `npx tsx scripts/cvr-phase2-independent-review-probes.ts`

| Finding | Probe | Pre-fix |
|---|---|---|
| F1 | P-R1-02 | FAIL (assess after substitute succeeded) |
| F2 | P-R2-01 | FAIL (EXACT/affected from claims[]) |
| F3 | P-R4-01 | FAIL (COMPLETED at create) |
| F4 | P-R5-01 | FAIL (stale=false until propagate) |

Exit status after M0: `PHASE_2_HIGH_FINDINGS_REPRODUCED`
