# CRI-ENGINEERING-13 — Independent Adversarial Verification of Claim Mutation Invalidation

| Field | Value |
|---|---|
| Assignment | `CRI-ENG-13` / `CRI-ENGINEERING-13` |
| Mode | **Independent review only** — no capability / product-code changes |
| Implementation target | **`3fdbcaeab9f78b88b2c9e4f53b2bdb4fcecb8fb3`** |
| Schema | **`cri-srm-1.5.0`** |
| Finding under review | **M-IMPACT-01** (opened ENG-11 @ `90f4216`) |
| Remediation | ENG-12 |
| Status | **`CRI_IMPACT_MUTATION_INVALIDATION_INDEPENDENTLY_REVIEWED`** |

## Overall verdict: **`VERIFIED_WITH_LIMITATIONS`**

| Finding | Individual verdict |
|---|---|
| **M-IMPACT-01** Claim-content mutation leaves ACTIVE CONFIRMED stale | **CLOSED — verified** (with residuals below) |

ENG-12’s decision-content digests, `correctClaimContent`, digest-bound impact records, mid-assessment refusal, stale reconcile, and reassessment gates **prevent stale ACTIVE confirmations** after decision-relevant claim mutations on the supported paths. Prior F-H1 / F-H2 / L-FA1 / L-CX1 and ENG-11 six-outcome semantics remain intact. A valid **`CONFIRMED_APPLICABILITY`** path remains reachable.

**Not issued:** unrestricted PASS · enterprise certification · third-party certification · Phase 3 / CRI-00 progress · self-closure language beyond this independent verdict.

---

## 0. Scope lock

| Check | Result |
|---|---|
| HEAD reviewed | `3fdbcaeab9f78b88b2c9e4f53b2bdb4fcecb8fb3` |
| `90f4216` ancestor | Yes |
| ENG-11 report modified | **No** (IR-HIST-01) |
| Capability / runtime code edited this assignment | **No** (report-only publish) |
| Independent probe evidence | `/cursor/stores/bc-0cb86bf3-7e2a-4671-bb84-a1b911b4461d/internal/cri-engineering-13-probe-results.json` |
| Probe harness | `/tmp/cri-eng13-independent-probes.ts` (not product tree) |
| Baseline worktree | `/tmp/cri-eng13-baseline-90f4216` @ `90f4216` |

Implementer unit suites were **re-executed separately** and are not substituted for independent probes.

---

## 1. Original defect reproduction & remediation verification

### 1.1 Baseline @ `90f4216` (ENG-11 tip)

| Step | Detail |
|---|---|
| Claim | Practical `INDEPENDENTLY_VERIFIED_FACT` on ML-KEM-512 (`parameterSetIds=[ps512]`) |
| Asset | `asset-mlkem-512` / `srm-ps-mlkem-512-v1` |
| Outcome | **`CONFIRMED_APPLICABILITY`**, lifecycle **`ACTIVE`** |
| Mutation | Out-of-band `store.mutate` → `parameterSetIds=[ps768]` (no mutation API) |
| Result | Impact remains **`ACTIVE` + `CONFIRMED_APPLICABILITY`** while claim params already 768 |

**IR-REPRO-01: PASS** — M-IMPACT-01 reproduced.

### 1.2 Same sequence @ ENG-12 tip `3fdbcae`

| Path | Result |
|---|---|
| `correctClaimContent` (authoritative) | Prior confirmation **`INVALIDATED`**; historical outcome still `CONFIRMED_APPLICABILITY`; run `SUPERSEDED` (**IR-REPRO-02 PASS**) |
| Out-of-band mutate then `reconcileStaleImpactAgainstClaims` | Was ACTIVE stale → **INVALIDATED** (**IR-REPRO-03 PASS**) |

Both reproduction records are preserved in probe JSON `reproductions.baseline90f4216` / `reproductions.eng12tip`.

---

## 2. Mutation-classification matrix

Decision digest covers: `algorithmFamilyId`, `problemFamilyId`, `parameterSetIds` (sorted), `attackModelId`, nested dimension `{code, epistemicState, assertionKind, value, assumptions, limitations, evidenceIds}`.  
**Excluded:** `title`, `summary` (presentation).

| ID | Mutation | Expect invalidate | Result |
|---|---|---|---|
| IR-MUT-01 | parameterSetIds | Yes | PASS |
| IR-MUT-02 | algorithmFamilyId | Yes | PASS |
| IR-MUT-03 | problemFamilyId | Yes | PASS |
| IR-MUT-04 | attackModelId | Yes | PASS |
| IR-MUT-05 | practical → SOURCE_ASSERTION | Yes | PASS |
| IR-MUT-06 | Unicode dimension value | Yes | PASS |
| IR-MUT-07 | assumptions/limitations | Yes | PASS |
| IR-MUT-08 | dimension evidenceIds | Yes | PASS |
| IR-MUT-09 | expand/reorder param set list | Yes | PASS |
| IR-MUT-10 | title/summary only | No | PASS |
| IR-MUT-11 | null algorithmFamilyId | Yes | PASS |
| IR-MUT-12 | empty parameterSetIds | Yes | PASS |
| IR-MUT-13 | identical multiset reorder (canonical) | No digest change | PASS |
| IR-MUT-14 | Alarmist title without dim change | Impact stays ACTIVE | **LIMITATION** |
| IR-MUT-15 | AlgebraicStructure PS correction | Yes (PS API) | PASS |
| IR-MUT-16 | Resource-assumption change | Yes | PASS |
| IR-MUT-17 | Trailing whitespace in dim value | Yes | PASS |

**Attempt to alter scientific meaning via cosmetic field:** Title/summary can carry alarming prose without invalidating (**L-MUT-01**). Invalidation layer is correct; **consumers must not treat title/summary as authoritative science**.

**Note:** “Confidence” is not a first-class claim field; epistemicState/assertionKind on dimensions are the modelled analogues and **are** decision-relevant.

---

## 3. Dependency invalidation matrix

| ID | Scenario | Result |
|---|---|---|
| IR-DEP-01 | One claim → 3 assets; decision edit invalidates all 3 | PASS |
| IR-DEP-02 | Two claims / shared assetId namespace; edit A leaves B ACTIVE | PASS |
| IR-DEP-03 | Historical CONFIRMED inspectable after INVALIDATED | PASS |
| IR-DEP-04 | Retraction remains fail-closed | PASS |
| IR-DEP-05 | Inventory expansion reassessment; prior not ACTIVE | PASS |

**All and only affected claim-scoped ACTIVE impacts** are invalidated by `correctClaimContent`. Unrelated claims’ impacts stay ACTIVE.

---

## 4. Concurrency, replay, persistence

| ID | Attempt | Result |
|---|---|---|
| IR-CONC-01 | Mutate claim after digest capture / before persist | Activation **refused** (throw) |
| IR-CONC-02 | Reassess/replay same seed | Historical INVALIDATED **not** revived |
| IR-CONC-03 | Forced ACTIVE revival with stale digest | `reconcile` heals → INVALIDATED |
| IR-CONC-04 | Duplicate successive corrections | Idempotent; no ACTIVE revival |
| IR-CONC-05 | Process restart (reload store) after invalidation | INVALIDATED persists; schema `1.5.0` |

Exact digest/version binding on records/runs verified via CONFIRMED path (**IR-INV-CONFIRMED**).

---

## 5. Prior assurance invariants (re-probed)

| ID | Invariant | Result |
|---|---|---|
| IR-INV-FH1 | F-H1 tamper → multi-asset impact INVALIDATED | PASS |
| IR-INV-FH2 | F-H2 SOURCE_ASSERTION practical ≠ CONFIRMED | PASS |
| IR-INV-LFA1 | Contradictory PS↔AS blocks CONFIRMED | PASS |
| IR-INV-LCX1 | Logical vs physical resources incomparable | PASS |
| IR-INV-OUTCOMES | ENG-11 six-outcome map intact | PASS |
| IR-INV-CONFIRMED | Positive CONFIRMED path reachable + digest-bound | PASS |
| IR-INV-CONFLICT | Contradiction → CONFLICTING_EVIDENCE | PASS |
| IR-DET-01 | Deterministic fingerprint | PASS |
| IR-REASSESS-01 | Downgrade reassessment ≠ CONFIRMED revival | PASS |
| IR-HIST-01 | ENG-11 report preserved | PASS |

---

## 6. Regression evidence (re-executed this review)

| Command | Result |
|---|---|
| `npm run test:cri` | **82/82 PASS** |
| `npm run test:cvr:all` | **144/144 PASS** |
| `npx vitest run tests/unit/cri/eng12-claim-mutation.test.ts tests/unit/cri/impact-analysis.test.ts tests/unit/cri/trust-remediation.test.ts tests/unit/cri/eng08-remediation.test.ts` | **60/60 PASS** |
| Independent ENG-13 probes | **39 PASS · 1 LIMITATION · 0 FAIL** (40 total) |

---

## 7. False-positive / false-negative analysis

| Risk | Assessment |
|---|---|
| Soft FP (title edit invalidates) | **Not observed** — presentation excluded |
| Hard FP (CONFIRMED stays ACTIVE after decision edit via API) | **Not observed** |
| Soft FN (over-invalidate other claims) | **Not observed** — claim-scoped |
| Hard FN (miss nested dim / whitespace / unicode) | **Not observed** on digest fields |
| Residual FN window | Out-of-band `store.mutate` without immediate reconcile leaves a **transient** ACTIVE stale row until reconcile/next assess (**L-MUT-02**) — fail-closed on heal, not silent permanent authority if reconcile/assess runs |

---

## 8. Findings by severity

### Closed

**M-IMPACT-01** — Verified closed on ENG-12 tip for authoritative mutation API and reconcile-after-out-of-band paths. Historical confirmations remain inspectable and non-authoritative after invalidation.

### Low / limitations

**L-MUT-01 — Title/summary can narrate science without invalidation**  
By design of the decision digest. Operators/UI must not promote title/summary into applicability authority.

**L-MUT-02 — Out-of-band claim byte edits require reconcile/assess**  
Supported `correctClaimContent` invalidates immediately. Direct snapshot mutation still needs `reconcileStaleImpactAgainstClaims` or the next `analyzeResearchToAssetImpact` (which reconciles first). Not a bypass of the digest gate once reconcile runs.

---

## 9. Historical assurance preservation

| Item | Status |
|---|---|
| ENG-11 independent review / verdict | Preserved |
| CRI-00 external hold | Untouched |
| Phase 3 | Unauthorized / untouched |
| F-H1/F-H2/L-FA1/L-CX1 | Re-verified |
| Assurance verdict documents | Not modified |
| Product capability code this assignment | **Unchanged** |

---

## 10. Verdict rationale

| Option | Application |
|---|---|
| **VERIFIED_WITH_LIMITATIONS** | **Selected.** Defect reproduced on baseline and blocked on tip; mutation/dependency/concurrency matrices green; prior invariants hold; residuals documented and non-overturning. |
| REMEDIATION_REQUIRED | Not selected — no failing independent probe against ENG-12 tip. |
| INSUFFICIENT_EVIDENCE | Not selected — baseline worktree + tip probes + regressions provide adequate evidence. |

---

## Completion

**`CRI_IMPACT_MUTATION_INVALIDATION_INDEPENDENTLY_REVIEWED`**

Stop. No further capability expansion in this assignment.
