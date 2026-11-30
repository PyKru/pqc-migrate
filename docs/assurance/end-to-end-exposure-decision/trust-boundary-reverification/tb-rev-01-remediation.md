# TB-REV-01 Remediation — Forged INTACT verification records

**Status:** Remediated in implementation (independent reverification pending)  
**Package version:** `0.1.0`  
**Track:** Trust-boundary bypass closure (does not rewrite historical READY_AFTER_REMEDIATION verdict)

## Root cause

`assessExposures` / `evaluateAssetEvidenceTrust` previously accepted caller-supplied `ArtifactIntegrityCheck.status === "INTACT"` as sufficient for decisive exposure states. A forged row, serialized object, or imported record with the expected shape could authorize trusted use without an authoritative integrity check bound to the artifact bytes.

## Implementation

1. **Authoritative re-hash at assessment** (`intelligence/evidence-trust.ts`):
   - `reverifyPathAuthoritatively` always calls `createVerifiedArtifactSnapshotSync` against the inventory-recorded digest (`contentFingerprint` / `sourceArtifactHash`).
   - Caller `status` is ignored. Caller `expectedSha256` is treated as a hint and rejected when it diverges from the inventory digest.
2. **Sync verified snapshot** (`discovery/collectors/passive-network/verified-snapshot.ts`): TOCTOU-safe sync path for decision-time re-hash.
3. **Lineage transparency** (`intelligence/exposure.ts`, `types.ts`): `artifactChecks[].authoritative` surfaces whether the status came from re-hash.

## Properties closed

| # | Property | Mechanism |
|---|---|---|
| 1–3 | INTACT label / forged / imported rows insufficient | Status ignored; re-hash required |
| 4–6 | Authoritative path bound to artifact digest | Snapshot vs inventory digest at assess time |
| 7–10 | Cross-artifact / stale / replay | Diverged bytes → non-INTACT → UNKNOWN |
| 11 | Failure explicit | `decisionConstraint` + `blockingReason` |
| 12 | Shared semantics | Same gate for programmatic `assessExposures` (CLI uses same engine) |

## Adversarial tests

- `tests/unit/intelligence/tb-rev-bypass-closure.test.ts` (TB-REV-01 suite)
- `tests/unit/intelligence/evidence-trust-boundary.test.ts`
- Independent probe REV-INT-01/03/04/08 (`npm run review:e2e-trust-boundary`)

## Limitations

- Re-hash proves consistency with a recorded digest, not sensor authenticity (PASS-ADV-15).
- Same-privilege process compromise / arbitrary code in the assessor process is out of threat model.
- Caller hint may supply expected digest only when inventory lacks one; status still never trusted.

## Historical note

Independent review finding TB-REV-01 in `findings.md` remains the discovery record. This document is the remediation closure note only.
