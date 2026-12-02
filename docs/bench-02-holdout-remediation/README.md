# BENCH-02-HOLDOUT — Scientific Holdout Remediation

| Field | Value |
|---|---|
| Assignment | `BENCH-02-HOLDOUT` / CRCR-32 |
| Grant | ENG-ORCH-01 explicit grant (user-authorized 2026-12-02) |
| Remediation status | `BENCH_02_HOLDOUT_REMEDIATION_SCAFFOLDING_COMPLETE` |
| Scientific verdict | **`BENCHMARK_REMEDIATION_REQUIRED`** (unchanged) |
| Holdout integrity | **`NOT_SEALED`** (unchanged) |
| Self-check | **NOT APPROVED** — awaits Independent Reviewer |
| Product baseline | `944612e` / `cri-srm-1.6.0` (unmodified) |

## Purpose

Advance the **scientific holdout remediation path** without fabricating independent humans and without pretending the R2 operator-authored holdout is sealed.

This pack:

1. Re-verifies legacy R2/R3 holdout artifact hashes (byte-stable).
2. Publishes a dual-control **H-SEAL-01** custody protocol ready for real custodians.
3. Publishes an explicit **NON_HOLDOUT_QUALIFIED** alternate evaluation protocol.
4. Machine-tracks EXT-SCI-01 upgrade evidence criteria (honestly unmet where humans are required).
5. Keeps an empty custody / reviewer roster.

## Non-goals

- Inventing reviewers, dual personas, or COI acceptances
- Marking holdout `SEALED`
- Upgrading to `BENCHMARK_VALIDATED_*`
- BENCH-03 / Phase 3 / CRI-03…05 / continuous-ingest product work
- Product-code changes
- Self-approval

## Deliverables

| File | Role |
|---|---|
| `executive-findings.md` | Verdict + what advanced |
| `dual-control-holdout-protocol.md` | H-SEAL-01 ceremony |
| `non-holdout-qualified-protocol.md` | Alternate IV path |
| `evidence-upgrade-checklist.md` (+ JSON) | E1–E9 status |
| `custody-roles-register.json` | Empty roster |
| `access-log.md` | Remediation-pack reads of legacy holdout |
| `holdout-candidate-redesign.md` | Future sealed pool rules |
| `legacy-holdout-integrity.json` | Hash re-verify results |
| `remediation-status.json` | Machine status lock |
| `limitations.md` | Retained scientific limits |
| `reproducibility.md` | How to re-run checks |

## Lineage preserved

| Pack | Path | Action |
|---|---|---|
| BENCH-02 | `docs/bench-02-evaluation/` | Preserved |
| R1 | `docs/bench-02-review/` | Preserved |
| R2 | `docs/bench-02-r2-evaluation/` | Preserved (imperfect holdout) |
| R3 | `docs/bench-02-r3-evaluation/` | Preserved (`NOT_SEALED` blocker) |
| EXT-SCI-01 | `docs/bench-02-external-review/` | Preserved |
| EXT-SCI-02 | `docs/ext-sci-02-review/` | Preserved (0 contacts sent) |

## Commands

```bash
npm run bench:02-holdout
npm run test:bench-02-holdout
```
