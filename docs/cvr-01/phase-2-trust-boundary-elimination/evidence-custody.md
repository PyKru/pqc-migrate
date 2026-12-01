# Evidence Custody

## OS identities

| Identity | UID (this environment) | Role |
|---|---|---|
| `ubuntu` (cvr-app) | 1000 | Application / orchestration |
| `cvr-evidence` | 996 | Broker + exclusive store write |
| `cvr-worker` | 995 | Isolated processing (read-only) |

`ubuntu` is a supplementary member of group `cvr-evidence` for socket access; objects directory remains mode `0700` owned by `cvr-evidence` so group membership does not grant object writes.

## Store layout

```text
/var/lib/cvr-evidence/          # 0750 cvr-evidence:cvr-evidence
  objects/                      # 0700 — content-addressed blobs
  manifests/                    # 0700 — evidence manifests
  staging/                      # 0700 — broker-internal staging
  snapshots/                    # 0700 — large verified snapshots
  run/broker.sock               # 0660 — IPC
  broker-audit.jsonl
```

## Lifecycle

1. App writes private staging under case dir.
2. Broker `stageEvidence` copies into broker staging, computes SHA-256.
3. Broker `commitEvidence` creates content-addressed object (`atomicWrite`, mode `0400`) + manifest.
4. Consumer calls `openVerifiedSnapshot` — re-hashes object; returns exact bytes or RO path.
5. Derived claims/assessments bind to digest via existing Phase 2 integrity gate.

## Permissions matrix

| Resource | App | Broker | Worker |
|---|---|---|---|
| Ingestion staging (case) | Write | Read/consume | No |
| Protected objects | No write | Exclusive write | No write |
| Manifests | No write | Exclusive write | Read if granted |
| Broker token | Restricted | Restricted | No |
| Review signing keys | No | No | No |

## Bypass classification

| Path | Classification |
|---|---|
| `cvr/evidence-broker/*` | Authorized broker operation |
| `ingestResearchArtifact` local artifacts | Dev/test fixture path; prohibited when `CVR_BROKER_REQUIRE=1` |
| `ingestResearchArtifactWithBrokerCustody` | Authorized broker commit |
| Integrity-gate reads of `contentLocation` | Read-only processing / verification |
| Unit tests using `EvidenceObjectStore` directly | Test-only fixture |
