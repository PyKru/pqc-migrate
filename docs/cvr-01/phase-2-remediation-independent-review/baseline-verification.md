# Baseline Verification

| Item | Value |
|---|---|
| Branch | `main` |
| HEAD at review start | `ea06838ac7cca6ccb28dc3f03e2b3f8bb90de23b` |
| `10017a9` ancestor | yes |
| `ea06838` tip | yes (HEAD) |
| Commits 10017a9..ea06838 | `bf7a694`, `62f4314`, `9a0c9e3`, `ea06838` |
| Package | `0.1.0` |
| Node / npm | v22.23.4 / 10.9.9 |
| OS | Linux 6.12.113+ x86_64 |
| Worktree | dirty only with unrelated untracked `docs/evidence/external/reports/*` |

## Original High reproduction (immutable pack @ 10017a9)

From `docs/cvr-01/phase-2-independent-review/probes/probe-results.json`:

- P-R1-02 FAIL (F1)
- P-R2-01 FAIL (F2)
- P-R4-01 FAIL (F3)
- P-R5-01 FAIL (F4)

Plus Medium fails P-R1-01, P-R3-01, P-R4-02 (not High reopen targets for this pack).

Exit after baseline check: ready for substantive review.
