# TB-REV-02-R2 — Independent Round 3 reverification

## Finding status

**Independently verified closed** on remediation commit `73f8ad3` (exercised at tip containing that commit).

## Pre-fix reproduction

Temporarily replaced `intelligence/evidence-trust.ts` with the `88f593a` version and re-ran `review:e2e-trust-boundary-r2`:

- `R2-TB02-MATCHREWRITE` → **FAIL** (CONFIRMED without integrity)
- `R2-TB02-CLASSSTRIP` → **FAIL** (integrity requirement dropped)

File restored to tip content afterward (hash matched pre-swap tip).

## Post-fix

Same Round-2 probe: both cases **PASS**. Round-3 probe `R3-R2R2-01` **PASS**.

## Scrutiny answers

### 1. Path + digest binding

| Attack | Result |
|---|---|
| Repoint `sourceReference` with stale digest | Blocked (`R3-PATH-01`) |
| Preserve digest, change bytes | Blocked (`R3-PATH-02`) |
| Co-rewrite digest + bytes | **PARTIAL** custody residual (see `partials-and-limitations.md`) |

### 2. Passive-origin signals

Signals (`collectorId`, `discoverySources`, `method`) are inventory fields. Forging them **raises** integrity requirements (fail closed without a verifiable path) — they do not grant CONFIRMED (`R3-ORIGIN-01`). Stripping them while leaving path+digest still requires re-hash (`R3-ORIGIN-02`). They are not a separate cryptographic authenticity channel; they share inventory custody with digests.

### 3. TOCTOU

`assessExposures` re-hashes the current path at decision time via `createVerifiedArtifactSnapshotSync`. Prior snapshot **labels** are ignored (`R3-TOCTOU-01`). The assess path does not retain a prior Buffer as the decision input; it re-opens/re-hashes. Limitation: returned assessments are point-in-time; later consumers must re-assess.

### 4. Classification mutation

Across `PARSED_FROM_TELEMETRY`, `DIRECTLY_OBSERVED`, `UNKNOWN`, `INFERRED`, `PARSED_FROM_CONFIGURATION`, `requiresArtifactIntegrity` remains true when a path+digest binding exists (`R3-CLASS-01`). Classification cannot waive verification or promote mutated bytes to CONFIRMED.

### 5. Code inspection note

Authority is `assetHasArtifactIntegrityBinding` / passive origin signals inside `requiresArtifactIntegrity` (`intelligence/evidence-trust.ts`). Mutable `observationKind` may only add a require-signal when still telemetry-labeled; it cannot clear a binding.
