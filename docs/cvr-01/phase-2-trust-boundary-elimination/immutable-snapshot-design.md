# Immutable Snapshot Design

## Content addressing

- Digest: SHA-256 of exact stored bytes (`cvr/evidence-broker/store.ts`).
- Object path: `objects/<digest[0:2]>/<digest>`.
- Evidence ID: `evd-<digest[0:32]>`.
- No mutable filename as authoritative identity.
- Existing object with matching digest: idempotent.
- Existing object with mismatched bytes: `COLLISION` fail-closed.

## Snapshot semantics

`openVerifiedSnapshot(evidenceId)`:

1. Load manifest.
2. Read object bytes.
3. Recompute digest; fail on mismatch.
4. If `byteLength ≤ maxInlineBytes`: return verified buffer (Option A).
5. Else: copy to broker-owned `snapshots/` path mode `0400`.

No path is reopened after verification for the inline path — bytes are the verified buffer.

## Guarantees addressed

- Staging replacement after commit does not alter committed object (TB3-R1).
- Application UID cannot overwrite objects when store owned by `cvr-evidence` (TB3-R3 / E1).
- Digest mismatch fails closed (TB3-R10).

## Residuals

- Broker UID can still mutate objects.
- Case-local ingest without broker retains same-UID residual.
- Large streaming partial-read races across process restarts rely on re-verify-before-use.
