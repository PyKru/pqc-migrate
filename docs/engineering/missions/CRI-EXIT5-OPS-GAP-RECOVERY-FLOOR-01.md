---
name: cri-exit5-ops-gap-recovery-floor-01
description: >
  Post-TRANSFORM-04 — Tip-floor Exit 5–6 ops-gap + lab recovery honesty toward
  independently verified operational readiness evidence density (still Not Met).
  Densify production-orchestration-gap-analysis + recovery backup/restore drill
  beyond presence/shallow seals into live tip floors (gap remains open, invent-clean,
  recovery non-cutover, integrityOk). SoftHSM≠hardware. No Met flip. No CBOM paths.
---

# CRI-EXIT5-OPS-GAP-RECOVERY-FLOOR-01

**Cycle:** Post-TRANSFORM-04 / CRCR-231  
**Tracker:** **CRCR-231**  
**Kind:** Exit 5–6 maturity-gap honesty densification — **ops gap analysis + lab recovery tip floor**  
**Not:** Exit 5/6 Met · SoftHSM=hardware · remotes/live TLS as Met · JWKS P3 · invent reopen · READY · fleet cutover invent · closing `closesProductionOrchestrationGap` · A/B · auto prod replace · SSO/K8s/dashboard · TRANSFORM-05 · CBOM bump / EX-046 · diagnose estate theater · **operational auto-merge**  
**Predecessor locks retained:** TRANSFORM-04 (#202) · boundary/policy · Met seals + L-DENIAL-TAIL · lab orch · leaf cutover · SoftHSM/provider · authz floor · CBOM-EX-045  

---

## 0. Why this mission (Director score)

| Axis | Score | Rationale |
|------|------:|-----------|
| S Safety / honesty | 5 | Exit 5 “ops readiness” evidence still risks theater: gap analysis doc is stale/presence-unfloored; recovery backup/restore exists but maturity does not tip-floor integrity + non-cutover honesty |
| P Precision | 5 | Must bind gap-open SoT + invent-clean gap doc + recovery backup integrityOk + recoveryImpliesCutover false — not Met invent |
| D Densification | 5 | Classic shallow→tip-floor after TRANSFORM-04 closed mission/authz/CBOM-045 |
| E Evidence | 5 | `docs/production-orchestration-gap-analysis.md` + `backupRecoveryState` / `restoreRecoveryState` + leaf recovery seals exist |
| L Leverage | 5 | Standing preference: Exits 5–6 maturity-gap closure toward independently verified ops readiness (honesty densify, not Met) |
| M Maturity-gap | 5 | Exit 5/6 remain NOT_MET; densify evidence without flip |
| I Feasibility | 4 | Pure SoT + tempdir recovery drill in unit/diagnose — no fleet orch |
| V Verifiability | 5 | Vitest + diagnose |
| **Weighted** | **4.95** | `0.20·5+0.20·5+0.15·5+0.15·5+0.10·5+0.10·5+0.05·4+0.05·5` |

**Why this beats CBOM-EX-046 / alternatives**

| Alternative | Why not |
|-------------|---------|
| CBOM-EX-046 (group/purl/licenses XML or DTO) | Eligible; lower than standing Exit 5–6 ops-readiness preference this cycle |
| Close orch gap / Met flip / SoftHSM=hardware | **FORBIDDEN** |
| Bind-assurance micro densify alone | Already floored; smaller leverage |
| EXTERNAL_HOLD / JWKS P3 | Gated / STOPPED |

---

## 1. North star (one sentence)

Machine-lock Exit 5–6 operational-readiness *honesty*: production orchestration gap analysis remains invent-clean and gap-open, and lab recovery backup/restore drills prove integrity without implying cutover or Met — without claiming Exit 5/6 Met.

---

## 2. Persona distillation

| Voice | Instruction |
|-------|-------------|
| **Mollick** | Red→green: new maturity checks require tip floors — fileExists / single-boolean alone fails. |
| **Willison** | One concern: densify ops-gap + recovery honesty. Prefer source + pure recovery APIs; no diagnose fleet walk. |
| **Ng** | Acceptance = floors PASS; adversarial Met invent / gap-closed invent / recoveryImpliesCutover true fails; SoftHSM≠hardware; Met false. |
| **Pliny** | Gap doc claims “production orchestration gap closed”; recovery restore with integrityOk false still passes; flip recoveryImpliesCutover true. |
| **Karpathy** | Reuse `closesProductionOrchestrationGap`, leaf recovery seals, `claimsFleetCutoverOrExit5MetInvent`, recovery backup/restore APIs — do not fork. |
| **Osmani** | Wire maturity unit + thin recovery unit; keep `test:exit5-lab-orch` green. |

---

## 3. Baseline freeze

| Field | Value |
|-------|-------|
| **Baseline SHA** | `787afb0da05835f803d7753a6cf94a3a20d7c50d` (post-#202 TRANSFORM-04 `main`; re-fetch if moved) |
| **SoT** | Origin `krutik-shah/pqc-migrate` |
| **Branch** | `cursor/exit5-ops-gap-recovery-floor-<suffix>` |
| **Task** | **CRCR-231** |
| **Merge authority** | Human UI until CRCR-201 remint. Origin ambient token **NOT merge-scoped** (Gate E AGENT_MERGE_PERMITTED / ops **BLOCKED_OPERATIONAL**). **No operational auto-merge / no self-merge.** |

---

## 4. Gap under fix

1. `docs/production-orchestration-gap-analysis.md` exists but is **not tip-floored** (stale tip SHA narrative; no maturity invent-clean / gap-open bind).  
2. Recovery backup/restore APIs exist (`backupRecoveryState` / `restoreRecoveryState`) and leaf `recoveryImpliesCutover===false` is floored, but maturity does **not** tip-floor a live integrityOk backup/restore drill as Exit 5 recovery evidence density.  

---

## 5. Required pack

### 5.1 Ops gap analysis tip floor

```ts
assertExit5OpsGapAnalysisHonestyFloor(input?: {
  docExists?: boolean;
  docSrc?: string;
  closesProductionOrchestrationGap?: boolean;
}): boolean
```

**Must require (fail-closed):**

1. Gap analysis doc present (`docs/production-orchestration-gap-analysis.md`)  
2. Live `closesProductionOrchestrationGap === false` (SoT)  
3. Doc invent-clean: `claimsFleetCutoverOrExit5MetInvent(doc)===false`  
4. Doc states gap remains open / Exit 5 Not Met (or equivalent honesty that production orchestration gap is **not** closed)  
5. Prefer SoftHSM≠hardware / not Met language retained if already present; refresh stale baseline SHA narrative to current tip **only if** invent-clean (prefer minimal Δ)  
6. Adversarial: missing doc; Met invent / “gap closed” invent; `closesProductionOrchestrationGap:true` → floor false  

### 5.2 Lab recovery backup/restore tip floor

```ts
assertExit5LabRecoveryHonestyFloor(input?: {
  // optional inject for unit adversarial; live path uses tempdir drill
}): boolean
```

**Must require (fail-closed):**

1. Leaf `CRI_PQM_LEAF_EXTRACT_RECOVERY.recoveryImpliesCutover === false` (and prefer `recoveryDestructiveByDefault === false`)  
2. Live drill (tempdir): `backupRecoveryState` → `restoreRecoveryState` yields `integrityOk === true`  
3. Restored checkpoints/jobs round-trip without claiming cutover / Met  
4. Adversarial: `recoveryImpliesCutover:true` → floor false; tampered digest → integrityOk false fails floor  

Diagnose may run the tempdir drill (local FS only) — **do not** claim production recovery complete / fleet cutover.

### 5.3 Maturity wire

- Add checks e.g. `exit5-ops-gap-analysis-honesty` + `exit5-lab-recovery-backup-integrity` requiring the floors  
- Retain lab orch / leaf / Met seals / boundary / authz / SoftHSM floors  
- Evidence cites tip floors  
- **Do not** change `cbom-ex-035-cycle-id` or any CBOM modules  

### 5.4 Transform file allowlist (hard)

| Allow | Path |
|------|------|
| YES | `core/security-assessment/maturity-exit-claims.ts` |
| YES | `tests/unit/maturity-exit-claims.test.ts` |
| YES | `tests/unit/cri-transform/pqm-leaf-recovery-extract.test.ts` and/or new `tests/unit/*recovery*honesty*.ts` (thin) |
| YES | `tests/integration/exit5-lab-orch-evidence.test.ts` (optional thin wire only) |
| YES | `docs/production-orchestration-gap-analysis.md` (invent-clean / tip SHA refresh only — **never** claim gap closed) |
| YES | `docs/engineering/missions/CRI-EXIT5-OPS-GAP-RECOVERY-FLOOR-01.md` (in-repo copy) |
| YES | Optional `docs/cri-exit5-ops-gap-recovery/` README/REVIEW_MAP |
| NO | `core/interop/cbom/**`, CBOM tests/docs, SoftHSM=hardware, JWKS, Met flip, orch gap SoT flip to true, Rank 11, EXTERNAL_HOLD fake APPROVED |

### 5.5 Out of scope

CBOM-EX-046 · Met flip · SoftHSM=hardware · JWKS · invent reopen · READY · close orch gap · remotes/live · SSO/K8s/dashboard · self-merge  

---

## 6. Commands

```bash
npm ci
npx vitest run tests/unit/maturity-exit-claims.test.ts tests/unit/cri-transform/pqm-leaf-recovery-extract.test.ts
npm run test:exit5-lab-orch
npm run test:enterprise-transform-04
npm run diagnose:maturity-exit-claims
npx tsc --noEmit
```

---

## 7. PR hygiene

- One PR. Title: `fix(exit5): tip-floor ops gap analysis + lab recovery honesty`  
- Body: not Met; densify Exit 5–6 ops-readiness honesty; SoftHSM≠hardware; gap remains open; CBOM untouched; **Origin token not merge-scoped — human UI until CRCR-201 remint; Gate E ops BLOCKED_OPERATIONAL; no operational auto-merge; no self-merge**.  
- Ends **Awaiting Coordinator IR**. Theater ∩ {sso,k8s,dashboard,helm}=∅.

---

## 8. Acceptance (IR map)

| # | Criterion |
|---|-----------|
| A1 | Ops-gap maturity check PASS requires tip floor — not fileExists alone |
| A2 | Recovery maturity check PASS requires integrityOk backup/restore tip floor + non-cutover |
| A3 | Floors fail on Met/gap-closed invent / recoveryImpliesCutover true / integrity fail |
| A4 | Prior TRANSFORM-04 / lab orch / leaf / Met seals / SoftHSM floors retained; Met hard-false |
| A5 | SoftHSM≠hardware; CBOM paths Δ empty; L-DENIAL-TAIL not reopened; orch gap SoT still false |
| A6 | Listed suites + diagnose + tsc green |
| A7 | One PR; no self-merge; **no operational auto-merge claim** |

---

## 9. IR Appendix B

1. Tip SHA MATCH  
2. Dry-merge CLEAN  
3. Densified A1–A3  
4. Met false; SoftHSM≠hardware; gap open  
5. Never self-merge; no Origin-token merge claim  

---

## 10. Non-claims

- Not Exit 5/6 Met. SoftHSM ≠ hardware HSM.  
- Ops-gap tip floor ≠ production orchestration gap closed.  
- Lab recovery tip floor ≠ production recovery / fleet cutover / A1 custody complete.  
- Ambient Origin token cannot merge (CRCR-201 remint paused; Gate E ops BLOCKED_OPERATIONAL).  

---

## 11. Junior fence

Stay inside maturity + recovery unit/docs invent-clean. No CBOM, SoftHSM=hardware, Met flip, gap SoT flip, JWKS, remotes, theater.

---

## 12. Done when

A1–A7 on tip; pack frozen; PR awaiting Coordinator IR → human UI / RA. Director does not implement or merge.
