# E2E-EXP-01 — Integrity enforcement reverification

## Original attack reproduction

Against pre-remediation logic (`00db7c7`), exposure assessment had no integrity gate.

Against tip `79e3a1a`:

| Case | Result |
|---|---|
| REV-INT-01 omit integrity → no CONFIRMED | **PASS** |
| REV-INT-02 INTACT → CONFIRMED allowed | **PASS** |
| REV-INT-03 mutated artifact → UNKNOWN | **PASS** |
| REV-INT-06 orphan telemetry match → fail closed | **PASS** |
| REV-INT-07 partial multi-artifact integrity → UNKNOWN | **PASS** |
| REV-INT-08 unrelated path INTACT → does not satisfy | **PASS** |

**Verdict on original defect:** Remediation **blocks the original High attack** (assess without verify / mutate then decide).

## New bypass variants

### REV-INT-04 — Caller-forged `INTACT` row — **FAIL (High)**

`assessExposures` accepts `artifactIntegrity: [{ status: "INTACT", ... }]` without requiring a `VerifiedArtifactSnapshot` of the opened bytes. Disk can disagree; decisive CONFIRMED still issues.

**Impact:** Any caller (or compromised orchestrator) can assert integrity and obtain a decisive exposure state. The gate is necessary but not sufficient against a dishonest integrity report.

**Remediation proposal:** Require assessments that use passive evidence to consume handles from `createVerifiedArtifactSnapshot` (or re-hash inside `assessExposures` when paths are supplied), not free-form status enums.

### REV-INT-05 — Strip passive markers — **FAIL (High)**

If inventory asset `discoverySources` / `evidence.collectorId` are rewritten away from `passive-network` while `InventoryMatch.observationKind` remains `PARSED_FROM_TELEMETRY`, the gate treats the asset as non-passive and allows CONFIRMED without integrity.

**Impact:** Metadata mutation (malicious or accidental) bypasses the trust path.

**Remediation proposal:** Also require integrity when **match** observationKind is `PARSED_FROM_TELEMETRY` (or any evidence class that implies artifact-backed telemetry), not only when the asset still advertises passive collectors.

## TOCTOU

Verified snapshots hash opened bytes once; path mutation after snapshot does not change snapshot bytes (covered by implementer tests; consistent with design). Residual issue is not classic path TOCTOU — it is **trusting caller-supplied check rows**.
