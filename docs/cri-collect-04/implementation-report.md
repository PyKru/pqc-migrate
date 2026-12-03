# CRI-COLLECT-04 — Implementation report (Phases C–F)

| Field | Value |
|---|---|
| Worker | Implementer |
| Baseline tip | `39d057057bb434500bc169d350f1f140d3c224c0` |
| Branch | `cursor/cri-collect-04-conformance-5d57` |
| New collector? | **No** |

## What shipped

### Harness library (`discovery/conformance/`)

| Module | Role |
|---|---|
| `matrix.ts` | Machine-readable C1–C9 × collector applicability |
| `inventory.ts` | Tip registry inventory vs documented id set |
| `adapters/` | Minimal per-collector adapters + independent fixtures |
| `checks.ts` | C1–C9 evaluators (contract + independent digests) |
| `doubles.ts` | Defective doubles for mutation testing |
| `run.ts` | Offline runner (no network/creds/cloud) |
| `index.ts` | Public exports |

### Adapters

| Collector | Mode | Notes |
|---|---|---|
| certificates | offline-live | Option A provenance + file-bytes fingerprint |
| tls-endpoint | shape-double | No network; `NO_TARGETS` for C9; explicit exemptions |
| source-code | offline-live | Truncated-text fingerprint oracle |
| dependencies | offline-live | `file:name` derived fingerprint |
| ssh | offline-live | Provenance + private-key refuse via `evil.pub` |
| kubernetes-tls | offline-live | Lab Secret manifest bytes |
| tls-config | offline-live | Authored nginx fixture |
| passive-network | offline-live | Lab Zeek `ssl.jsonl` inputs |

### Tests

| Suite | Path | Count |
|---|---|---|
| Conformance harness | `tests/unit/discovery-engine/conformance/conformance-harness.test.ts` | (see 04A) |
| Mutation doubles | `tests/unit/discovery-engine/conformance/mutation-doubles.test.ts` | (see 04A) |
| **Total** | `npm run test:discovery:conformance` | **26** (COLLECT-04A) |

### CI / scripts

- `package.json` → `test:discovery:conformance`
- `.github/workflows/ci.yml` → job `discovery-conformance` (offline; does not weaken Security / gate jobs)

## Exemptions (summary)

> **COLLECT-04A update:** C1 exemption for `tls-endpoint` and dormant no-obs C3 exemption for `kubernetes-tls` were **removed**. See `docs/cri-collect-04a/remediation-delta.md`.

| Collector | Checks | Justification |
|---|---|---|
| tls-endpoint | C2, C3, C7 | No Option A / handshake-bound fp / no FS budget walk. **C1 evaluated on shape-double** (04A/R2). Live probe = EXTERNAL R1 |
| source-code | C2, C3 | No Option A; derived-string fingerprint (still independently verified) |
| dependencies | C2, C3 | No Option A; derived `file:name` fingerprint |
| kubernetes-tls | *(none)* | C3 universal with positive file-bytes bind (04A/R3) |
| passive-network | C2 | No Option A overlay. **C3** is collector-specific but independently verified: `contentFingerprint` must equal sha256 of fixture telemetry file bytes (`fingerprintSources`) — not format-only 64-hex (B1 remediation). |

Unsupported matrix cells **always** have an explicit exemption — silent skips are refused by the inventory test.


## Holds

No changes to CRI-00, Phase 3 product claims, BENCH-03/04, Model A/B merge, historical verdict meaning, continuous-ingestion readiness, or SoftHSM-as-hardware claims.
