# TB-REV-02-R2 Remediation Report

**Status:** `IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION`  
**Finding:** TB-REV-02-R2 (High)  
**Baseline (finding tip):** `e4b48a8`  
**Package:** `0.1.0`  
**Scope:** TB-REV-02-R2 only  

Round-2 independent verdict `READY_AFTER_REMEDIATION` in `final-verdict.md` is **not** rewritten. Independent Round 3 must close this finding.

---

## 1. Original finding and reproduction

Round-2 probe `R2-TB02-MATCHREWRITE` on tip `e4b48a8` / `88f593a`:

1. Inventory asset with `sourceReference` + `contentFingerprint` (telemetry origin).
2. Mutate on-disk bytes.
3. Rewrite match + asset `observationKind` to `DIRECTLY_OBSERVED` (and strip passive markers).
4. Call `assessExposures`.

**Pre-fix:** `evidenceTrust.required === false` → `CONFIRMED_AFFECTED` without re-hash.

**Root entry points:** `requiresArtifactIntegrity` → `evaluateAssetEvidenceTrust` → `assessExposures` / `reassessAgainstInventory` / intelligence orchestrator.

---

## 2. Root cause

`requiresArtifactIntegrity` treated match `observationKind === "PARSED_FROM_TELEMETRY"` as a primary require-signal. When the caller rewrote classification to `DIRECTLY_OBSERVED` and stripped stripable markers, the function returned `false` even though an authoritative **path + digest** binding remained on evidence.

Downstream classification was acting as the authority for whether integrity was required.

---

## 3. Authoritative provenance model

| Property | Authoritative source |
|---|---|
| Artifact identity | `evidence.sourceReference` |
| Expected digest | `evidence.contentFingerprint` / `metadata.sourceArtifactHash` |
| Passive origin signals | `collectorId`, `discoverySources`, `method` (e.g. tls-handshake) — not solely `observationKind` |
| Integrity status | Assessment-time `createVerifiedArtifactSnapshotSync` re-hash (TB-REV-01) |
| Classification | Descriptive only; may **add** a require-signal if still `PARSED_FROM_TELEMETRY`, never **waive** a binding |

**Invariant:** If a path+digest binding exists, re-hash is mandatory before decisive `CONFIRMED` / `NOT_AFFECTED`, regardless of any `observationKind` on match, asset, or evidence.

---

## 4. Integrity enforcement design

1. `assetHasArtifactIntegrityBinding` / `evidenceHasArtifactIntegrityBinding` — path + digest.
2. `assetHasPassiveOriginSignals` / `evidenceHasPassiveOriginSignals` — non-kind origin cues.
3. `requiresArtifactIntegrity` checks bindings and origin signals **before** any classification-based exemption; classification cannot return false when a binding exists.
4. Existing TB-REV-01 re-hash at assess consumes current bytes (addresses verification-to-consumption for the assess boundary).
5. Orphan telemetry matches without assets still fail closed.

No second integrity subsystem. No blanket rejection of legitimate `DIRECTLY_OBSERVED` without digest bindings (positive control R2-24).

---

## 5. Files and functions changed

| Path | Change |
|---|---|
| `intelligence/evidence-trust.ts` | Authoritative binding model; `requiresArtifactIntegrity` / path helpers |
| `tests/unit/intelligence/tb-rev-02-r2-provenance-integrity.test.ts` | R2-01..R2-25 matrix (focused) |
| `tests/unit/intelligence/tb-rev-bypass-closure.test.ts` | Align UNKNOWN+binding expectation with R2 invariant |
| `scripts/e2e-trust-boundary-round2-reverification.ts` | Mark MATCHREWRITE/CLASSSTRIP closed when blocked |
| This report + Round-2 README index | Handoff docs |

---

## 6. Adversarial test matrix outcomes

Suite: `npx vitest run tests/unit/intelligence/tb-rev-02-r2-provenance-integrity.test.ts` — **all passed**.

| ID | Result |
|---|---|
| R2-01 match rewrite | PASS |
| R2-02 asset rewrite | PASS |
| R2-03 multi rewrite | PASS |
| R2-04 forged direct provenance | PASS |
| R2-05 forged INTACT | PASS |
| R2-06 path substitution | PASS |
| R2-07 observation id rewrite | PASS |
| R2-08 missing paths | PASS |
| R2-09 contradictory provenance | PASS |
| R2-10 JSON mutation | PASS |
| R2-11 persisted inventory mutation | PASS |
| R2-12 reload serialize | PASS |
| R2-13 CBOM-shaped round trip | PASS |
| R2-14 duplicate/merge classifications | PASS |
| R2-15 artifact substitution | PASS |
| R2-16 stale verification replay | PASS |
| R2-17 verify-to-consumption race at assess | PASS |
| R2-18 cross-subject replay | PASS |
| R2-19 assessExposures API | PASS |
| R2-20 CLI | **N/A** — exposure decisions share `assessExposures`; no separate CLI integrity bypass surface identified |
| R2-21 reassessment | PASS |
| R2-22 resume/recovery | Covered via R2-18 / existing TB-REV-03 resume tests (assurance path) |
| R2-23 valid evidence | PASS |
| R2-24 legitimate DIRECTLY_OBSERVED | PASS |
| R2-25 ambiguous UNKNOWN + binding | PASS |

Round-2 probe after fix: **PASS 10 / FAIL 0 / PARTIAL 2** (digest custody Partials remain documented limitations).

---

## 7. Positive controls

- Intact bound telemetry → `CONFIRMED_AFFECTED` with authoritative INTACT re-hash.
- Certificate-style `DIRECTLY_OBSERVED` without digest binding → still usable (`required=false`).

---

## 8. Cross-track regression (executed)

| Suite | Result |
|---|---|
| `test:e2e-exp-01` | 10/10 |
| `test:e2e-exp-02` | 5/5 |
| `test:e2e-exp-03` | 9/9 |
| `test:e2e-exposure-trust-boundary` | 1/1 |
| `test:assurance:p0` | 7/7 |
| `test:assurance:p0-1` | 19/19 |
| `test:assurance` | 12/12 |
| `test:passive-network` | 35/35 |
| `test:intelligence` | 61/61 |
| `test:discovery` | 60/60 |
| `review:e2e-trust-boundary` | PASS 24 / FAIL 0 / PARTIAL 1 |
| `review:e2e-trust-boundary-r2` | PASS 10 / FAIL 0 / PARTIAL 2 |
| `tb-rev-bypass-closure` + evidence-trust-boundary | included in intelligence / full suite |

Historical Round-1/Round-2 verdict markdown files were not overwritten.

---

## 9. Full suite

```bash
npm test
```

**58** files, **374** tests passed, exit **0**.

---

## 10. Known limitations

- Same-privilege rewrite of inventory **digest** (and optionally path) still makes re-hash “succeed” (Round-2 PARTIAL DIGFORGE / REPOINT-DIG) — inventory custody trust root.
- Integrity gate rewrites only decisive states (`CONFIRMED` / `NOT_AFFECTED`); non-decisive states may remain with `trusted=false`.
- Post-assess consumers that re-open paths without re-assess remain outside the gate.
- NAT/LB TB-REV-04 Medium unchanged.
- No production-readiness or certification claim.

---

## 11. Implementation commit and status

**Implementation commit:** `73f8ad3` (docs tip `9bd2f66`)  

**Status:** `IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION`

---

## 12. Independent Round 3 reviewer handoff

**Do not treat this report or green suites as independent closure.**

Reviewer must:

1. Inspect `intelligence/evidence-trust.ts` and decision path independently.
2. Reproduce MATCHREWRITE against pre-fix ancestor (`e4b48a8` / pre-remediation tree).
3. Reproduce against this remediation commit — expect fail-closed.
4. Confirm integrity requirements follow path+digest bindings / origin signals, not mutable `observationKind`.
5. Challenge APIs, JSON, CBOM-shaped import, reassessment, forged INTACT, subject replay.
6. Re-run TB-REV-01/02/03 and E2E-EXP-01/02/03 suites.
7. Preserve Round-1 and Round-2 historical verdicts.
8. State explicitly whether TB-REV-02-R2 is independently verified closed, still open, partial, or not verifiable.

Commands:

```bash
npm run review:e2e-trust-boundary-r2
npm run review:e2e-trust-boundary
npx vitest run tests/unit/intelligence/tb-rev-02-r2-provenance-integrity.test.ts
npm test
```

Pack: `docs/assurance/end-to-end-exposure-decision/trust-boundary-reverification/round-2/`
