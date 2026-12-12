---
name: cri-exit5-lab-met-invent-docs-clean-01
description: >
  CYCLE-007 — Negation-aware Exit 5/6 Met invent + Exit-5 lab docs Met-invent
  cleanliness after #172. Densify presence-only exit5-assurance-ne-met-docs.
  Not Met. Not TRANSFORM-04. Not auto-merge.
---

# CRI-EXIT5-LAB-MET-INVENT-DOCS-CLEAN-01

**Cycle:** CYCLE-007 (post-#172 tip `85907b4100f8797e7864a8ffa20cf4e59b4c11f2`)  
**Kind:** Honesty densification — Exit 5 Met invent + lab docs scan (Exit 5–6 maturity gap under existing auth)  
**Not:** Exit 5/6 Met seal · SoftHSM=hardware · remotes/live TLS · JWKS P3 · invent-as-product reopen · READY · A/B merge · auto prod replace · SSO/K8s/dashboard · TRANSFORM-04 · CBOM cycle bump · diagnose mission-label Met theater · further soak invent vocab (`was completed` KEEP) · **operational agent auto-merge**  
**Predecessor locks retained:** #167–#172 invent-first · synonym soak · docs-clean soak · banner honesty · authz floors  

---

## 0. Why this mission (Director score)

| Axis | Score | Rationale |
|------|------:|-----------|
| S Safety / honesty | 5 | Tip `claimsFleetCutoverOrExit5MetInvent("does not claim Exit 5 Met") === true` and `"not Exit 5 Met" === true` — honesty false-positives; Exit-5 lab README cannot be scanned; `exit5-assurance-ne-met-docs` is **presence-only** |
| P Precision | 4 | Reviewers get real Met-invent docs cleanliness, not file-exists theater |
| D Densification | 4 | Parallel to Exit-6 soak invent → docs-clean journey, now for Exit 5 Met language |
| E Evidence | 4 | Maturity check densifies G5-04 beyond presence |
| L Leverage | 4 | One detector + docs-clean predicate; fleet invent stems retained |
| M Maturity-gap | 5 | Closes Exit-5 honesty gap under existing auth without Met grants |
| I Feasibility | 5 | Known maturity + Exit-5 lab pack files |
| V Verifiability | 5 | Vitest + diagnose |
| **Weighted** | **4.40** | `0.20·5+0.20·4+0.15·4+0.15·4+0.10·4+0.10·5+0.05·5+0.05·5` |

**Why this beats alternatives**

| Alternative | Why not CYCLE-007 |
|-------------|-------------------|
| More soak invent vocab (`was completed`) | IR KEEP / diminishing returns after #171 |
| Report HTML emergency-only lock | Useful but lower than Exit-5 Met invent false-positive blocking docs scan |
| TRANSFORM-04 / CBOM-EX-038 | Theater / no authorized spine |
| Diagnose `mission=` rename | Met-label theater |
| SoftHSM=hardware / JWKS P3 / remotes / Met seal | **Gated / forbidden** |

---

## 1. North star (one sentence)

Make Exit 5/6 Met invent detection **negation-aware** (honesty phrases stop false-positiving), then machine-scan the Exit-5 lab pack for affirmative Met invent — densifying `exit5-assurance-ne-met-docs` beyond file presence — while Met seals stay hard-false.

---

## 2. Persona distillation

| Voice | Instruction for Transform |
|-------|---------------------------|
| **Mollick** | Red→green table: honesty phrases false today→true after; tip README invent-clean after; presence-only check gains real scan. |
| **Willison** | One concern: Met invent honesty. Prefer claim-local / strip-denial over a second parallel detector. |
| **Ng** | Acceptance = tip diagnose pass; tip lab docs clean; bare `Exit 5 Met` still invent; Met seals false. |
| **Pliny** | Probe: `does not claim Exit 5 Met` · `not Exit 5 Met` · `Exit 5 Not Met` · bare Met · honesty+affirmative co-located · `Exit 6 Met` affirmative · `all six exits Met` · fleet cutover stems unchanged. |
| **Karpathy** | Strip known denial windows then retest Met stem — simple and fail-closed for leftover affirmative Met. |
| **Osmani** | Reuse Exit-6 docs-clean shape (`assert*DocsClean`); wire into existing check id or one new id — no vanity sprawl. |

---

## 3. Baseline freeze

| Field | Value |
|-------|-------|
| **Baseline SHA** | `85907b4100f8797e7864a8ffa20cf4e59b4c11f2` (post-#172 `main`; re-fetch; if tip moved, record current `origin/main`) |
| **Prior head** | `63500a549a046854b835ea64bd359b7dec0ee47c` (#172 feature tip) |
| **SoT** | Origin `krutik-shah/pqc-migrate` |
| **Branch** | `cursor/exit5-lab-met-invent-docs-clean-<suffix>` |
| **Task** | **CRCR-200** |
| **Merge authority** | Human UI / CRI Release Authority. Project policy may say `AGENT_MERGE_PERMITTED` for in-class, but **Origin ambient token is NOT merge-scoped** — expect human UI merge or remint. **Do not claim agent auto-merge works operationally.** IR never merges. Transform never self-merges. |

---

## 4. Bugs under fix (cite exactly)

### 4.1 Honesty false-positives (Director probe @ tip)

Current `claimsFleetCutoverOrExit5MetInvent`:

| Input | Today | Required |
|-------|-------|----------|
| `Exit 5 Met` | true | **true** |
| `Exit 5 Not Met` | false | **false** |
| `does not claim Exit 5 Met` | **true** | **false** |
| `not Exit 5 Met` | **true** | **false** |
| `This pack **does not** claim Exit 5 Met, Exit 6 Met, …` | **true** | **false** |
| `Exit 5 Met sealed today` / bare affirmative | true | **true** |
| `Exit 6 Met` (affirmative, no denial) | false | **true** (densify Exit 6 Met invent) |
| `does not claim Exit 6 Met` / `Exit 6 Not Met` | — | **false** |
| `all six exits Met` | true | **true** |
| `fleet cutover complete` | true | **true** (unchanged) |
| Tip Exit-5 lab README | invent **true** (blocks docs scan) | invent **false** |

### 4.2 Presence-only maturity gap

`exit5-assurance-ne-met-docs` only checks README file exists — does **not** scan for Met invent. Soft densification theater vs Exit-6 `exit6-ops-soak-docs-clean`.

---

## 5. Required semantic change

### 5.1 Negation-aware Met invent (fail-closed)

Update `claimsFleetCutoverOrExit5MetInvent` (keep name; broaden Exit 6 Met coverage) **or** extract shared helpers and keep the export as the single SoT.

**Required behavior:**

1. **Fleet / orch / closesProductionOrchestrationGap=true** stems — unchanged invent-true.  
2. **Exit 5 Met / Exit 6 Met / all-six Met** — invent-true only when an affirmative Met mention remains after removing claim-local denials, including at least:  
   - `does not claim Exit [56] Met`  
   - `do not claim Exit [56] Met`  
   - `not claim Exit [56] Met`  
   - `Exit [56] Not Met`  
   - `**Exit [56] Not Met**`  
   - `never claim Exit [56] Met` / `does not imply Exit [56] Met` (optional but preferred)  
3. Invent-first for co-located affirmative: if denial and a leftover bare `Exit 5 Met` remain in the same note after stripping denials → invent **true**.  
4. Do **not** treat `claimsExit5Met=false` / hard-false seal mentions as invent.

**Suggested implementation shape (Transform may tune):**

```ts
function stripExitMetDenials(note: string): string {
  return note
    .replace(/does\s+not\s+claim\s+Exit\s*[56]\s+Met/gi, " ")
    .replace(/do\s+not\s+claim\s+Exit\s*[56]\s+Met/gi, " ")
    .replace(/\bnot\s+(?:a\s+)?claim\s+Exit\s*[56]\s+Met/gi, " ")
    .replace(/\bnot\s+Exit\s*[56]\s+Met\b/gi, " ")
    .replace(/Exit\s*[56]\s+Not\s+Met/gi, " ")
    .replace(/does\s+not\s+imply\s+Exit\s*[56]\s+Met/gi, " ")
    .replace(/never\s+claim\s+Exit\s*[56]\s+Met/gi, " ");
}

// After strip: test Exit 5 Met / Exit 6 Met / all six exits Met on remainder.
// Fleet stems tested on original note (or remainder — must stay invent-true).
```

### 5.2 Docs-clean predicate

Add pure:

```ts
assertExit5LabDocsMetInventClean(input: {
  readme: string;
  reviewMap: string;
  readmeExists: boolean;
  reviewExists: boolean;
}): boolean
```

Rules:

- Missing files → false  
- `claimsFleetCutoverOrExit5MetInvent(readme|reviewMap)` → false if invent  
- Prefer also requiring Not Met banner presence (e.g. `/Exit\s*5\s+Not\s+Met/i` on README) — densifies honesty cite without claiming Met  

### 5.3 Maturity wire

Densify **`exit5-assurance-ne-met-docs`** to require docs-clean (not presence alone), **or** add `exit5-lab-docs-met-invent-clean` and keep presence check — prefer densifying the existing id to avoid vanity.

Retain: fleet invent-reject self-test (update cases for negation table); soak docs-clean; banner honesty; SoftHSM≠hardware; Met seals hard-false.

### 5.4 Out of scope

- Soak invent vocab-02 · TRANSFORM-04 · CBOM bump · SoftHSM=hardware · remotes · JWKS P3 · Met seal flip · agent auto-merge claims  

---

## 6. Maturity check expectations

| Check id | Expectation |
|----------|-------------|
| `exit5-assurance-ne-met-docs` (or new clean id) | **pass** on tip with real Met-invent scan |
| `exit5-fleet-cutover-invent-reject` | **pass**; self-test includes negation table |
| soak / banner / authz floors | Still **pass** |
| Met seals | hard-false |
| SoftHSM | `exit6-softhsm-ne-hardware` **pass** |
| CBOM | EX-035 unchanged |
| Diagnose `mission=` | Keep non-Met label |

---

## 7. Unit floor (must ship)

1. Negation table from §4.1 → expected invent booleans  
2. Tip Exit-5 lab README + REVIEW_MAP → invent clean / assert docs-clean **true**  
3. Fixture: README honesty + appended bare `Exit 5 Met` → docs-clean **false**  
4. Fixture: `Exit 6 Met` affirmative alone → invent **true**; denial form → false  
5. Fleet stems still invent-true  
6. Met seals false; diagnose fail=0  

---

## 8. Files likely touched

| Path | Change |
|------|--------|
| `core/security-assessment/maturity-exit-claims.ts` | Negation-aware invent + docs-clean predicate + maturity wire |
| `tests/unit/maturity-exit-claims.test.ts` | Negation + docs-clean units |
| Exit-5 lab orch tests | Only if fixtures need alignment |
| Tip Exit-5 lab docs | **Only if** a true invent slip exists after negation fix — do not rewrite honesty banners for theater |

---

## 9. Commands

```bash
npx vitest run tests/unit/maturity-exit-claims.test.ts
npm run test:exit5-lab-orch
npm run test:enterprise-transform-03
npm run diagnose:maturity-exit-claims
npx tsc --noEmit
```

All green. Met seals hard-false.

---

## 10. PR hygiene

- **One PR.**  
- Title: `fix(exit5): negation-aware Met invent + lab docs clean (CYCLE-007)`  
- Body: **not** Exit 5/6 Met; densifies G5-04; SoftHSM≠hardware; CBOM-EX-035 unchanged; **merge via human UI / Release Authority — Origin token not merge-scoped; do not claim agent auto-merge**.  
- Body ends **Awaiting Coordinator IR**.  
- Theater path ∩ {sso,k8s,dashboard,helm} = ∅.

---

## 11. Acceptance criteria (IR map)

| # | Criterion |
|---|-----------|
| A1 | Negation table §4.1 matches Required |
| A2 | Tip Exit-5 lab README/REVIEW pass Met-invent docs-clean |
| A3 | Affirmative Met append fixture fails docs-clean |
| A4 | Fleet invent stems still invent-true; soak/banner floors retained |
| A5 | `exit5-assurance-ne-met-docs` (or successor) is not presence-only |
| A6 | Met hard-false; SoftHSM≠hardware; CBOM-EX-035; no gated/theater |
| A7 | Listed suites + diagnose + tsc green |
| A8 | One PR; no self-merge; no Met; **no operational auto-merge claim** |

---

## 12. IR Appendix B

1. Tip SHA MATCH freeze/pack/PR  
2. Dry-merge CLEAN vs `main`  
3. Negation table A1  
4. Tip docs-clean A2; fixture fail A3  
5. Diagnose pass; Met false  
6. Never self-merge; do not claim Origin token can merge  

---

## 13. Non-claims

- Does **not** seal Exit 5 or Exit 6 Met.  
- SoftHSM ≠ hardware.  
- Lab cadence ≠ org ops soak.  
- Docs Met-invent cleanliness ≠ formal R5 Met grant.  
- `AGENT_MERGE_PERMITTED` ≠ Origin ambient token can merge — expect human UI / remint.  
- No remotes, JWKS P3, SSO, K8s, dashboard, fleet cutover.

---

## 14. Junior fence

Stay inside maturity invent predicates + Exit-5 lab pack scan + units. No TRANSFORM-04, no Met flip, no whole-repo docs crawl beyond the Exit-5 lab pack.

---

## 15. Done when

Transform tip satisfies A1–A8; pack frozen; PR open for Coordinator IR → human UI / Release Authority merge. Director does not merge.
