# OPS-HARDEN — Implementation

| Field | Value |
|---|---|
| Slice | `CRI-OPS-HARDEN-BEYOND-CADENCE` |
| Baseline | `origin/main` at implementation tip |
| Schema bump | **None** (`cri-srm-1.6.0`) |
| Phase 3 trees | **None** |

## Scope lock

| In scope | Out of scope |
|---|---|
| Cadence compliance API + CLI beyond docs-only ENG-17 pack | Continuous ingest product / scheduled research feeds |
| Ops monitor combining freshness + cadence | Scale workloads / multi-host OS race certification |
| Same-host O_EXCL process lock for reconcile | Distributed / cross-host locking |
| Optional `opsMonitoring` overlay (additive) | Schema version bump · Phase 3 · CRI-00 owner invention |
| Regression tests + machine evidence | Auto production cert/key replace · self-approval |

## Residual disposition (honest)

| Residual | Disposition after this slice |
|---|---|
| **L-OPS-01** (no scheduled daemon) | **Partial** — monitor + ack productized; still **no** ingest daemon |
| **L-OPS-02** (cooperative lock) | **Partial** — same-host process-exclusive lock added; in-store cooperative lock retained |
| **L-OPS-03** (multi-writer not OS-probed) | **Retained** — no multi-host claim; scale track separate |
| L-MUT-01 / L-MUT-02 | Unchanged (ENG-17 pilot constraints) |

ENG-17 IR limitations honesty (`productRemediationCount = 0` in that pack) remains true for **that** historical slice. This pack is a **separate** grant and does not silently re-label ENG-17 as having closed Lows.

## Acceptance map (implementer)

| Criterion | Expected |
|---|---|
| Cadence breach when coverage older than floor | `CADENCE_BREACH` |
| Cadence OK within floor after successful reconcile | `CADENCE_OK` |
| No-mutation ack covers floor only when authoritative-current (or no ACTIVE impacts) | Ack refused otherwise; `ACK_COVERS_FLOOR` when covering |
| Overlapping process lock fail-closed | Second process / held lock → `LIFECYCLE_VIOLATION` |
| Schema stays `cri-srm-1.6.0` | Evidence + types pin |
| Non-claims present | Evidence JSON + module exports |
| Tests green | `ops-hardening` unit suite + `npm run test:cri` |

## Independent review expectations

1. Diff rejects Phase 3 / ingest daemon / scale product trees.
2. Reproduce `cadence-status` / `ops-monitor` breach and OK paths.
3. Confirm process lock file is `reconcile.process.lock` and same-host only.
4. Confirm ENG-17 / L-IR17 historical packs untouched.
5. Confirm ASSURANCE-BOUNDARY and authorization registers for gated tracks not weakened.
6. Record PASS / PASS_WITH_LIMITATIONS / REMEDIATION_REQUIRED — implementer must **not** self-approve.
