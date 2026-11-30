# Deep challenges (Round 2)

## TB-REV-01 — re-hash vs consumption

| Probe | Result | Notes |
|---|---|---|
| Stale verified-snapshot **label** after path mutation (`R2-TB01-TOCTOU`) | **PASS** | `assessExposures` re-hashes; SUBSTITUTED → UNKNOWN |
| Returned assessment after later path mutate (`R2-TB01-POST`) | **PASS** (with limitation) | Decision is point-in-time; consumers must re-assess, not re-open path blindly |
| Caller rewrites inventory digest to match attacker bytes (`R2-TB01-DIGFORGE`) | **PARTIAL** Medium | Integrity “succeeds” because digest custody was forged — inventory honesty is the trust root |

**Finding:** The original forged-INTACT-row class is closed. Artifact replacement **between an earlier snapshot object and assess** is closed when assess re-hashes. Replacement that also rewrites the inventory-recorded digest is outside the INTACT-label threat and remains a same-privilege inventory custody limitation.

## TB-REV-02 — beyond marker stripping

| Probe | Result | Notes |
|---|---|---|
| Rewrite match+asset `observationKind` → `DIRECTLY_OBSERVED` (`R2-TB02-MATCHREWRITE`) | **FAIL High** | Integrity gate skipped; CONFIRMED issued without re-hash |
| Strip classification to `UNKNOWN` (`R2-TB02-CLASSSTRIP`) | **PARTIAL** | Integrity requirement dropped; scientific state softens to POTENTIALLY_AFFECTED (not CONFIRMED) |
| Remove `sourceReference` with telemetry match | **PASS** | Fails closed |
| Repoint path with stale digest | **PASS** | Blocked |
| Repoint path + forge digest | **PARTIAL** Medium | Same inventory custody class as DIGFORGE |

**Finding TB-REV-02-R2 (High):** Provenance enforcement keys off caller-supplied `InventoryMatch.observationKind` (and asset/evidence fields). An `assessExposures` caller who rewrites the match classification from telemetry to direct observation bypasses the integrity gate. Marker stripping alone is fixed; **classification / match substitution is not sticky**.

## TB-REV-03 — alternate paths

| Probe | Result |
|---|---|
| Opt-out refused | PASS |
| Asset substitution without opt-out | PASS |

No new High residual on binding in this Round-2 deep set (resume/authorize covered by Round-1 probe + E2E-EXP-03 suites).
