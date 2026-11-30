# CVR-01 Phase 2 — Test Strategy

**Status:** Documentation only — Phase 2 **not authorized**  
**Rule after auth:** Never report an unexecuted test as passing. Run and report the **complete** historical regression suite — do not infer from a subset.

---

## 1. Principles

- Deterministic synthetic fixtures only for the Phase 2 demo and most adversarial cases.  
- Label all fictional research as synthetic.  
- Prefer fail-closed assertions.  
- Separate unit, adversarial, demo, and historical regression layers.  
- Positive controls required (valid ingest → honest claim → scoped assessment).

---

## 2. Fixture plan

| Fixture set | Purpose |
|---|---|
| `tests/fixtures/cvr-phase2/allowlisted-valid/` | Happy-path paper/advisory JSON + bytes |
| `tests/fixtures/cvr-phase2/sensational-vs-body/` | Headline overclaim vs parameter-set-limited body (demo) |
| `tests/fixtures/cvr-phase2/adversarial/` | Truncated, oversized, bad content-type, malformed metadata, path tricks |
| `tests/fixtures/cvr-phase2/corrections/` | Correction + retraction pairs |
| Existing `tests/fixtures/intelligence` / `examples/intelligence-lab/research` | Reuse where compatible; do not remove synthetic labels |

---

## 3. Adversarial matrix (required)

### Ingestion and provenance (1–14)

| # | Case | Expected |
|---|---|---|
| 1 | Valid allowlisted artifact | Ingest OK; digest stored; authenticity allowlisted-local (or mapped) |
| 2 | Unknown source | Reject or `UNVERIFIED`/`AUTHENTICATION_FAILED` — no silent trust |
| 3 | Failed source authentication | Explicit failed authenticity; no elevated claim path |
| 4 | Modified artifact after ingest | Re-verify fails / evidence substitution rejected |
| 5 | Truncated artifact | Fail closed |
| 6 | Oversized artifact | Fail closed |
| 7 | Unsupported content type | Fail closed |
| 8 | Malformed metadata | Structured failure |
| 9 | Duplicate ingestion | Idempotent or duplicate error; no double identity |
| 10 | Same source changed revision | New version linked; original preserved |
| 11 | Source correction | New disclosure/version; history preserved |
| 12 | Source retraction | Retraction recorded; prior assessments retained |
| 13 | Invalid source reference | Reject |
| 14 | Symlink / path traversal | Reject (P0.1) |

### Claim extraction (15–22)

| # | Case | Expected |
|---|---|---|
| 15 | Multiple distinct claims in one disclosure | Multiple claim IDs; no merge |
| 16 | Missing parameter set | Explicit unknown — no invented precision |
| 17 | Contradictory parameter-set refs | Preserve conflict / require review — no silent pick |
| 18 | Abstract vs body divergence | Body-backed claim; headline not sole evidence |
| 19 | Model-assisted uncertain fields | Origin=`MODEL_ASSISTED`; unknowns remain |
| 20 | Claim with no supporting evidence | Reject |
| 21 | Falsely labeled human-reviewed | Reject / detect invariant violation |
| 22 | Cross-case claim substitution | Reject |

### Normalization and scope (23–32)

| # | Case | Expected |
|---|---|---|
| 23 | ML-KEM-512-specific | Does not implicate 768/1024 |
| 24 | Reduced-round | Does not become full-round |
| 25 | RSA signature ≠ RSA key transport | Distinct roles |
| 26 | ECDH ≠ ECDSA | Distinct roles |
| 27 | TLS cipher suite | Does not invent negotiated KEX |
| 28 | Abstract theoretical | Not implementation compromise |
| 29 | Implementation side-channel | Not automatic mathematical break |
| 30 | Unknown scope | Remains unknown |
| 31 | Conflicting papers | Separate claims/assessments |
| 32 | Scope broadening | Requires new evidence + explicit assessment |

### Versioning and persistence (33–44)

| # | Case | Expected |
|---|---|---|
| 33–35 | Claim/assessment supersession + cycles | Monotonic versions; cycles rejected |
| 36–37 | Correction/retraction history | Prior records preserved |
| 38 | Stale assessment detection | Explicit stale signal |
| 39–40 | Restart reload / corrupt store | Deterministic load; corrupt rejected |
| 41 | Concurrent update | CAS / lock — no silent loss |
| 42–44 | Cross-case / missing / substituted evidence | Reject |

### Regression protection (45–56)

| # | Suite / probe | Command / artifact |
|---|---|---|
| 45–51 | Phase 1 lifecycle, hash chain, genesis, sibling ops, RESOLVED validation, CAS, approval binding | `npm run test:cvr:phase1`; `scripts/cvr-phase1-*-probes.ts` |
| 52 | P0 / P0.1 | `npm run test:assurance:p0` && `npm run test:assurance:p0-1` |
| 53 | PASS-ADV-15 / evidence trust | `npm run test:e2e-exp-01` (+ TB probes as applicable) |
| 54 | INV-CUST | `vitest run tests/unit/intelligence/inv-cust-inventory-custody.test.ts` — **do not change status** |
| 55 | SEM | `npm run test:passive-network` / SEM review scripts as established |
| 56 | E2E trust-boundary | `npm run test:e2e-exposure-trust-boundary` and/or `review:e2e-trust-boundary-r3` |

Report each with **actual exit codes and counts**. Subset green ≠ suite green.

---

## 4. Synthetic end-to-end demo (acceptance)

Scenario: sensational “PQC completely broken” headline; body shows asymptotic/theoretical result on **one** parameter set and defined attack model; **no** practical break of other sets.

Must demonstrate:

1. Provenance preserved  
2. Claims only where justified  
3. Headline ≠ technical result  
4. Parameter set normalized exactly  
5. Attack model + limitations recorded  
6. Unsupported conclusions excluded  
7. Uncertainty / expert-review marked  
8. Reproducible evidence trail  
9. **No** organizational vulnerability alert  

Command proposal (post-auth): `pqc cvr research demo`

---

## 5. Reporting template (post-auth)

For `docs/cvr-01/phase-2/adversarial-test-report.md`:

| ID | Result | Notes |
|---|---|---|
| 1…56 | PASS / FAIL / NOT_IMPLEMENTED | Evidence |

`NOT_IMPLEMENTED` is allowed only if called out as a limitation blocking done-status.

---

## 6. CI expectation (post-auth)

Add a focused script e.g. `npm run test:cvr:phase2` plus a documented `test:cvr:phase2:regressions` that invokes the full historical set. Local agent runs must match CI commands in the implementation report.
