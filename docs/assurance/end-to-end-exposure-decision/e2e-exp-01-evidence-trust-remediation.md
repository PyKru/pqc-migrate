# E2E-EXP-01 — Evidence integrity on the decision trust path

**Status:** Implemented (implementation track — independent reverification not yet performed)  
**Finding:** High — integrity verification existed (PASS-ADV-15) but was not enforced on programmatic exposure assessment  
**Package:** `0.1.0`

## Original defect

`verifyPassiveArtifactManifest` / CLI verify could report `MODIFIED` / `MISSING` / etc., while `assessExposures` still issued decisive states (`CONFIRMED_AFFECTED`, `NOT_AFFECTED_BY_THIS_FINDING`) from passive inventory without requiring an `INTACT` check for the supporting artifacts.

## Root cause

Integrity verification and exposure assessment were separate optional stages. The assessment API accepted inventory matches alone and had no fail-closed integrity gate.

## Trust-path changes

```text
Artifact bytes
  → createVerifiedArtifactSnapshot (single open + hash)
  → ArtifactIntegrityCheck / snapshot status
  → assessExposures({ assets, artifactIntegrity })
  → decisive states only when every passive sourceReference is INTACT
  → ExposureAssessment.evidenceTrust lineage
```

- New: `discovery/collectors/passive-network/verified-snapshot.ts`
- New: `intelligence/evidence-trust.ts`
- Updated: `intelligence/exposure.ts`, `orchestrator.ts`, `reassess.ts`, `types.ts`

## TOCTOU strategy

`createVerifiedArtifactSnapshot` reads the file once (no symlink follow), hashes those bytes, and returns an immutable `Buffer` on the snapshot object. Decision consumers must use `snapshot.bytes` / `snapshot.sha256`, not a second path open. `assertSnapshotDigestIntact` detects in-memory buffer mutation after verification.

## Fail-closed semantics

When passive evidence lacks `INTACT` verification (missing check, `MODIFIED`, `MISSING`, `TRUNCATED`, `SUBSTITUTED`, …):

- Do **not** issue `CONFIRMED_AFFECTED` or `NOT_AFFECTED_BY_THIS_FINDING`
- Replace with `UNKNOWN`
- Preserve integrity failure detail in `missingEvidence` and `evidenceTrust`

Non-passive assets do not require passive artifact integrity.

## Explicit boundary (unchanged)

A matching digest proves consistency with a recorded hash. It does **not** prove sensor authenticity, telemetry completeness, or scientific validity of findings.

## Regression cases

`tests/unit/intelligence/evidence-trust-boundary.test.ts`

- Intact → CONFIRMED allowed  
- Omitted integrity → no bypass  
- Modified / missing / truncated / substituted  
- Buffer mutation after verify  
- Path mutation after snapshot (bytes unchanged)  
- NOT_AFFECTED also blocked  
- Non-passive unaffected  

Command: `npx vitest run tests/unit/intelligence/evidence-trust-boundary.test.ts`

## Remaining limitations

- Active TLS / certificate file collectors are not covered by the passive artifact gate (different evidence class).
- Callers that fabricate `artifactIntegrity` with forged `INTACT` rows without using verified snapshots can still lie; independent verification of the integrity report itself is out of this track’s scope.
- Inventory freshness (E2E-EXP-03 Medium in the original review numbering) is not addressed here.
