# CRI-COLLECT-04A — Test results

| Field | Value |
|---|---|
| Branch | `cursor/cri-collect-04a-harness-ff07` |
| Tip SHA | PR #57 head (branch `cursor/cri-collect-04a-harness-ff07`) |
| Baseline | `cec26d4` (`origin/main`) |
| Offline | yes — no network / cloud credentials / privileged modules |

## Commands

```bash
npm ci
npm run test:discovery:conformance
npm run test:discovery
```

## Counts (implementer host)

| Suite | Result |
|---|---|
| `npm run test:discovery:conformance` | **2 files / 26 passed** |
| `npm run test:discovery` | **18 files / 147 passed** |

### Conformance breakdown (26)

| Area | Tests (approx) |
|---|---|
| Registry inventory + exemptions | 3 |
| Universal C1–C9 (all adapters) + certificates + R2/R3/R4/R5 harness | 7 |
| Mutation: 9 defect classes + passive forged fp + k8s empty C3 + C6 canaries + silent C7 | 16 |

(Exact case titles live in `tests/unit/discovery-engine/conformance/`.)

## CI

Job `discovery-conformance` in `.github/workflows/ci.yml` unchanged in role (still offline `npm run test:discovery:conformance`). Security / gate jobs not weakened.

## IR handoff

- Tip after implementer commits: record SHA on PR head
- Do **not** self-approve; leave `docs/cri-collect-04a/independent-review.md` for IR `bc-82ed3448`
- R1 remains EXTERNAL; holds listed in README
