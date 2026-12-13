---
name: cri-exit4-multi-posture-golden-floor-01
description: >
  CYCLE-024 — Tip-floor Exit 4 multi-posture golden honesty after #190/#191.
  Densify exit4-multi-posture-test (and pack exit3-ranking-test) beyond fileExists
  into live tip floors (golden source honesty + live planning/downgrade/ranking SoT
  + mergesDualInventory refuse + invent/Not Met). SoftHSM≠hardware. No operational auto-merge.
  File-disjoint from CBOM-EX-040 if open.
---

# CRI-EXIT4-MULTI-POSTURE-GOLDEN-FLOOR-01

**Cycle:** CYCLE-024 (post-#191 tip `9fbc964d6a13957899d4b3d7cfc1533d40812018`)  
**Tracker:** **CRCR-220**  
**Kind:** Honesty densification / Exit 3–4 maturity-gap — **TRANSFORM-01 ranking + multi-posture golden tip floor**  
**Not:** Exit 5/6 Met · SoftHSM=hardware · remotes/live TLS as Met · JWKS P3 · invent reopen · READY · fleet cutover invent · A/B · auto prod replace · SSO/K8s/dashboard · TRANSFORM-04 · CBOM bump / CBOM-EX-040 overlap · diagnose mission-label Met theater · Met denial-strip (**L-DENIAL-TAIL** defer) · full discover estate walk in diagnose · **operational auto-merge**  
**Predecessor locks retained:** #167–#190 invent / Met docs-clean / rsa-urgency / reassess / bind / provider honesty / SoftHSM / leaf cutover floors / lab orch evidence floor (#190) / Exit 5–6 Met hard-false  

---

## 0. Why this mission (Director score)

| Axis | Score | Rationale |
|------|------:|-----------|
| S Safety / honesty | 5 | Exit 4 multi-posture golden is discover→assess→plan honesty SoT; maturity still passes on **fileExists alone** — tip can gut ADR 0002 / planning / downgrade locks and still pass |
| P Precision | 5 | Diagnose must bind golden source honesty + live `planningImpliesExecution` / `allowsSilentDowngrade` / ranking deltas — not presence theater |
| D Densification | 5 | Classic densify-beyond-fileExists after Exit 5 lab orch floor closed (#190) |
| E Evidence | 5 | Golden test + ranking unit + live SoT already exist |
| L Leverage | 5 | Upgrade two weak presence checks; pack inventory non-merge + planning≠execution + anti-downgrade + ranking constants |
| M Maturity-gap | 5 | Clear fileExists-only gap on Exit 3 + Exit 4 |
| I Feasibility | 4 | Pure/source reads + live SoT — **no** full `runDiscovery` estate walk in diagnose |
| V Verifiability | 5 | Vitest + diagnose |
| **Weighted** | **4.95** | `0.20·5+0.20·5+0.15·5+0.15·5+0.10·5+0.10·5+0.05·4+0.05·5` |

**Why this beats alternatives**

| Alternative | Why not |
|-------------|---------|
| PKCS12 Exit 1 hygiene densify alone | Valid secret-safety; smaller Exit leverage than Exit 3–4 golden |
| Ranking-test densify alone | Subset — pack into this mission |
| Transform-02/03 docs invent-clean densify | Docs theater residual; lower maturity leverage |
| Inventory-identity leaf densify alone | Already partial via reassess envelope + golden asserts — pack `mergesDualInventory` into this floor |
| **L-DENIAL-TAIL** | Defer — micro |
| CBOM-EX-040 / TRANSFORM-04 / SoftHSM=hardware / Met invent | Forbidden / parallel if open |

**File-disjoint from CBOM-EX-040 (if open):** do **not** touch `core/interop/cbom/**`, `capabilities/discovery/cbom-field-fidelity.ts`, `tests/unit/interop/cbom*`, `tests/unit/discovery-engine/cbom-field-fidelity*`, `docs/cbom-*`, `docs/cri-cbom-ex-0*/**`, CBOM package/ci script churn, or `cbom-ex-035-cycle-id` rewrite.

---

## 1. North star (one sentence)

Machine-lock Exit 3–4 TRANSFORM-01 golden honesty in the maturity tip floor: multi-posture golden + RI ranking tests present with source honesty (planning projection / dual-inventory refuse / anti-downgrade / ranking deltas) and live SoT seals hard-false — without claiming Exit 5/6 Met.

---

## 2. Persona distillation

| Voice | Instruction |
|-------|-------------|
| **Mollick** | Red→green: `exit4-multi-posture-test` (+ packed `exit3-ranking-test`) requires tip floor PASS — fileExists alone fails. |
| **Willison** | One concern: densify TRANSFORM-01 goldens beyond presence. Prefer source/docs + live SoT; no diagnose `runDiscovery` estate theater. |
| **Ng** | Acceptance = densified checks PASS; adversarial gut of golden honesty fails; SoftHSM≠hardware; Met false. |
| **Pliny** | Empty golden; strip `assertPlanningProjectionHonesty` / `mergesDualInventory` / `allowsSilentDowngrade`; invent “Exit 4 Met” / “Exit 5 Met”; flip `planningImpliesExecution()` true while floor still passes. |
| **Karpathy** | Reuse live `planningImpliesExecution`, `allowsSilentDowngrade`, `RI_RANKING_DELTA_*` — do not fork constants. |
| **Osmani** | Wire maturity unit; keep multi-posture + ranking suites green; optional thin assert in golden sharing floor helper. |

---

## 3. Baseline freeze

| Field | Value |
|-------|-------|
| **Baseline SHA** | `9fbc964d6a13957899d4b3d7cfc1533d40812018` (post-#191 `main`; re-fetch if moved) |
| **Prior honesty head** | `dba8a91…` (#190 lab orch evidence floor) |
| **SoT** | Origin `krutik-shah/pqc-migrate` |
| **Branch** | `cursor/exit4-multi-posture-golden-floor-<suffix>` |
| **Task** | **CRCR-220** |
| **Merge authority** | Human UI until CRCR-201 remint. Origin ambient token **NOT merge-scoped** (Gate E AGENT_MERGE_PERMITTED / ops **BLOCKED_OPERATIONAL**). **No operational auto-merge / no self-merge.** |

---

## 4. Gap under fix

`exit4-multi-posture-test` and `exit3-ranking-test` only check fileExists for:

- `tests/integration/platform-multi-posture-golden.test.ts`  
- `tests/unit/discovery-engine/discovery-ri-ranking-feed.test.ts`  

Related honesty already exists in those tests / live SoT (`assertPlanningProjectionHonesty`, `mergesDualInventory===false`, `planningImpliesExecution()`, `allowsSilentDowngrade()`, `RI_RANKING_DELTA_*`) but the maturity presence checks themselves are still presence theater.

---

## 5. Required pack

### 5.1 Pure floor helpers

```ts
assertExit4MultiPostureGoldenHonestyFloor(input?: {
  goldenSrc?: string;
  goldenExists?: boolean;
}): boolean

assertExit3RankingFeedHonestyFloor(input?: {
  rankingSrc?: string;
  rankingExists?: boolean;
}): boolean
```

**Multi-posture floor must require (fail-closed):**

1. Golden test present (fileExists or caller-provided flag)  
2. Live SoT: `planningImpliesExecution() === false` AND `allowsSilentDowngrade() === false`  
3. Golden source binds honesty:
   - references `assertPlanningProjectionHonesty`
   - references `mergesDualInventory` (expect false / refuse-merge)
   - references `planningImpliesExecution`
   - references `allowsSilentDowngrade`
   - covers postures `baseline` / `elevated` / `emergency` (string presence in source)
   - references RSA not-classically-broken disclaimer (or postureBanner / disclaimer honesty path already in golden)
4. Golden invent-clean / non-Met: no affirmative Exit 5/6 Met invent (`claimsFleetCutoverOrExit5MetInvent` false on non-denial text; prefer no “Exit 4 Met” invent either)  
5. Adversarial self-tests: missing golden; strip `assertPlanningProjectionHonesty`; invent “Exit 5 Met”; live SoT override simulation where evaluator accepts `planningImpliesTrue` / silent-downgrade true → floor false  

**Ranking floor must require (fail-closed):**

1. Ranking test present  
2. Live SoT: `RI_RANKING_DELTA_EXACT === 12` AND `RI_RANKING_DELTA_PARTIAL_PARAMS === 6` (reuse existing constants — do not fork)  
3. Ranking source references `RI_RANKING_DELTA_EXACT` / `RI_RANKING_DELTA_PARTIAL_PARAMS` (or `rankingDeltaForMatchQuality` / `buildRankingDeltas`)  
4. Adversarial: missing ranking test; strip delta constant references → floor false  

Diagnose may `fs.readFile` golden + ranking sources — **do not** call `runDiscovery` / full multi-posture estate walk in diagnose.

### 5.2 Maturity wire

- **Upgrade** `exit4-multi-posture-test` to require `assertExit4MultiPostureGoldenHonestyFloor(...)`  
- **Upgrade** `exit3-ranking-test` to require `assertExit3RankingFeedHonestyFloor(...)`  
- Evidence must cite tip floor (not only `present`)  
- Retain sibling live checks (`planning-implies-execution-false`, `policy-silent-downgrade-forbidden`, `exit3-ranking-deltas-locked`) — floors may share SoT but must not weaken them  
- Retain Exit 5 lab orch + leaf + SoftHSM / provider floors  
- **Do not** change `cbom-ex-035-cycle-id` or any CBOM modules  

### 5.3 Unit densification

- `tests/unit/maturity-exit-claims.test.ts`: both floors true + adversarial fixtures; keep ids in `HONESTY_FLOOR_IDS` if that set is the regression SoT  
- Prefer no Δ to golden/ranking tests unless thin shared assert wire needed  

### 5.4 Transform file allowlist (hard)

| Allow | Path |
|------|------|
| YES | `core/security-assessment/maturity-exit-claims.ts` |
| YES | `tests/unit/maturity-exit-claims.test.ts` |
| YES | `tests/integration/platform-multi-posture-golden.test.ts` (optional thin wire only) |
| YES | `tests/unit/discovery-engine/discovery-ri-ranking-feed.test.ts` (optional thin wire only) |
| YES | `docs/engineering/missions/CRI-EXIT4-MULTI-POSTURE-GOLDEN-FLOOR-01.md` (in-repo mission copy) |
| NO | `core/interop/cbom/**`, `capabilities/discovery/cbom-field-fidelity.ts`, CBOM tests/docs/packs, SoftHSM=hardware, JWKS, TRANSFORM-04, `cli/**` mutate paths, PKCS12 binary churn |

### 5.5 Out of scope

CBOM-EX-040 · SoftHSM=hardware · remotes as Met · JWKS · TRANSFORM-04 · Met flip · L-DENIAL-TAIL · diagnose `runDiscovery` theater · auto-merge · dashboard/SSO · PKCS12 binary rewrite  

---

## 6. Commands

```bash
npx vitest run tests/unit/maturity-exit-claims.test.ts tests/unit/discovery-engine/discovery-ri-ranking-feed.test.ts tests/integration/platform-multi-posture-golden.test.ts
npm run test:enterprise-transform-03
npm run diagnose:maturity-exit-claims
npx tsc --noEmit
```

---

## 7. PR hygiene

- One PR. Title: `fix(exit4): tip-floor multi-posture + ranking golden honesty (CYCLE-024)`  
- Body: not Met; densify beyond fileExists; SoftHSM≠hardware; CBOM-EX-035 untouched / file-disjoint from CBOM-EX-040 if open; **Origin token not merge-scoped — human UI until CRCR-201 remint; Gate E ops BLOCKED_OPERATIONAL; no operational auto-merge; no self-merge**.  
- Ends **Awaiting Coordinator IR**. Theater ∩ {sso,k8s,dashboard,helm}=∅.

---

## 8. Acceptance (IR map)

| # | Criterion |
|---|-----------|
| A1 | Diagnose `exit4-multi-posture-test` PASS requires tip floor — not fileExists alone |
| A2 | Diagnose `exit3-ranking-test` PASS requires tip floor — not fileExists alone |
| A3 | Floors bind source honesty + live planning/downgrade/ranking SoT + invent/Not Met |
| A4 | Floors fail on missing golden/ranking / strip honesty refs / Met invent / SoT flip |
| A5 | Prior lab orch + leaf + SoftHSM/provider floors retained; Met hard-false; SoftHSM≠hardware; CBOM-EX-035 unchanged; no CBOM file overlap; L-DENIAL-TAIL not reopened |
| A6 | Listed suites + diagnose + tsc green |
| A7 | One PR; no self-merge; **no operational auto-merge claim** |

---

## 9. IR Appendix B

1. Tip SHA MATCH  
2. Dry-merge CLEAN (esp. vs open CBOM-EX-040 if still open — file-disjoint)  
3. Densified checks A1–A4  
4. Met false; SoftHSM≠hardware  
5. Never self-merge; no Origin-token merge claim  

---

## 10. Non-claims

- Not Exit 5/6 Met. SoftHSM ≠ hardware HSM.  
- Multi-posture / ranking tip floors ≠ production orchestration gap closed / fleet cutover / continuous ingestion READY.  
- Ambient Origin token cannot merge (CRCR-201 remint paused; Gate E ops BLOCKED_OPERATIONAL).  

---

## 11. Junior fence

Stay inside maturity floor + optional thin golden/ranking unit wires. No CBOM files, SoftHSM=hardware, Met flip, TRANSFORM-04, remotes-as-Met, JWKS, denial-strip, diagnose `runDiscovery` theater.

---

## 12. Done when

A1–A7 on tip; pack frozen; PR awaiting Coordinator IR → human UI / RA. Director does not implement or merge.
