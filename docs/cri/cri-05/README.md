# CRI-05 — Cryptographic Agility

| Field | Value |
|---|---|
| Capability | **`CRYPTO-AGILITY`** |
| Authorization | **`CRI_05_AUTHORIZED`** (ENG-ORCH-01 explicit grant `CRI-05`) |
| Implementation | **`CRI_05_EPIC_SLICE_IMPLEMENTED_READY_FOR_INDEPENDENT_VERIFICATION`** (historical machine token) |
| Store IR disposition | **`PASS_WITH_LIMITATIONS`** — tip record [`independent-review.md`](./independent-review.md) |
| Schema | **`cri-srm-1.6.0`** (no bump) |
| Modules | `cri/agility-analysis.ts`, `cri/cri-05-authorization.ts` |
| Evidence | [`docs/evidence/cri/cri-05-crypto-agility.json`](../../evidence/cri/cri-05-crypto-agility.json) |
| Tip honesty land self-check | **NOT APPROVED** — docs sync only; does not self-approve IR |

## Normative rules

1. **“Agile” / registry labeling ≠ cryptographic agility complete** — swap readiness and migration-path friction must be evidenced.
2. **Alternatives listed ≠ swap-ready** — provider, protocol, rollback, and capacity friction still apply.
3. **Different algorithm names ≠ mathematical independence** — CRI-03 independence fallacy model preserved.
4. **Hybrid classical+PQ labeling ≠ hybrid security assurance** — CRI-04 composition honesty preserved.

Hard-coded suites, absent alternatives, or same-foundation “diversity” elevate path friction; they do **not** prove agility complete.

## Honesty retained

| Item | State |
|---|---|
| A1 cryptographic custody | **`ADVANCED_NOT_COMPLETE`** (`N_CRCR7_A1_LIVE_BROKER_VERIFY_ADVANCED_NOT_COMPLETE`) — **not** complete |
| CRI-00 | **`EXTERNAL_HOLD`** / incomplete; owners `OWNER_UNKNOWN`; `ACCEPTED_RISK=0` |
| CRI-03 | Independence fallacy model preserved |
| CRI-04 | Hybrid labeling ≠ hybrid assurance preserved |
| Cryptographic agility complete | **Not claimed** |
| Org owners | **Not invented** |
| Self-approval | **Forbidden** |

## Pack contents

| Doc | Role |
|---|---|
| [`authorization-record.md`](./authorization-record.md) | Grant + boundaries |
| [`architecture.md`](./architecture.md) | Dependency / swap-readiness / friction model |
| [`implementation-report.md`](./implementation-report.md) | What shipped |
| [`limitations.md`](./limitations.md) | Retained gaps |
| [`independent-review-handoff.md`](./independent-review-handoff.md) | Historical IR checklist |
| [`independent-review.md`](./independent-review.md) | Tip disposition (store IR **PASS_WITH_LIMITATIONS**) |

## Quick commands

```bash
npm run test:cri-05
npm run demo:cri:agility
```
