# Broker Security

## IPC

- Transport: Unix domain socket.
- Frame: `timestamp\tmac\tjson\n`.
- MAC: HMAC-SHA256(token, `ts\nbody`), 60s skew.
- Socket permissions: `0660`.
- Max request size: 8 MiB frame buffer; staging size bounded by `maxStageBytes`.

## Operations (minimal API)

| Op | Purpose |
|---|---|
| `stageEvidence` | Copy from app staging path into broker staging |
| `commitEvidence` | Content-addressed commit + manifest |
| `inspectEvidence` / `getEvidenceManifest` | Read manifest |
| `verifyEvidence` | Re-hash vs expected digest |
| `openVerifiedSnapshot` | Verified bytes or RO snapshot |

No `writeFile` / `readFile` / `deleteFile` generic APIs.

## Authorization

- Request MAC proves possession of deployment token (not a caller-supplied identity claim).
- Production mode optionally enforces `requiredBrokerUid`.
- Path containment via `realpath` under evidence root.
- Staging IDs and evidence IDs are opaque (`stg-UUID`, `evd-<digest prefix>`).

## Audit

JSONL fields: `op`, `requestId`, `result`, `evidenceId`/`stagingId`, `at`. Never logs raw evidence content or broker token.

## Peer credential residual

Node 22 exposes `_getpeername` but not `SO_PEERCRED`. Production deployments should add a native peer-cred helper; filesystem ownership remains the primary same-UID mutation barrier.
