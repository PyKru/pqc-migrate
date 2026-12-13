---
name: cri-golden-evidence-docs-floor-01
description: >
  CYCLE-026 — Tip-floor cross golden evidence docs honesty after #194/#195.
  Densify the four doc: presence checks beyond fileExists into a live tip floor
  (plan/RI READMEs invent-clean + SoftHSM≠hardware, ADR 0002 non-merge + ranking
  amendment, external-hold register NOT APPROVED / Rank 11 FORBIDDEN) and pack
  platform-golden-path test presence. SoftHSM≠hardware. No operational auto-merge.
  File-disjoint from CBOM-EX-042 if open.
---

# CRI-GOLDEN-EVIDENCE-DOCS-FLOOR-01

**Cycle:** CYCLE-026 (post-#195 tip `7440f0e5ef10021cc4beeb303490ec24211d083b`)  
**Tracker:** **CRCR-224**  
**Kind:** Honesty densification / cross maturity-gap — **golden evidence docs tip floor**  
**Not:** Exit 5/6 Met · SoftHSM=hardware · remotes/live TLS as Met · JWKS P3 · invent reopen · READY · fleet cutover invent · A/B · auto prod replace · SSO/K8s/dashboard · TRANSFORM-04 · CBOM bump / CBOM-EX-042 overlap · diagnose mission-label Met theater · Met denial-strip (**L-DENIAL-TAIL** defer) · diagnose estate walk · **operational auto-merge**  
**Predecessor locks retained:** #167–#195 invent / Met docs-clean / rsa-urgency / reassess / bind / provider honesty / SoftHSM / leaf cutover / lab orch / multi-posture+ranking / PKCS12+transform docs floors (#195) / Exit 5–6 Met hard-false  

---

## 0. Why this mission (Director score)

| Axis | Score | Rationale |
|------|------:|-----------|
| S Safety / honesty | 5 | Four tip-facing honesty docs still pass on **fileExists alone** — tip can gut ADR non-merge, hold NOT APPROVED, or SoftHSM language and still pass |
| P Precision | 5 | Diagnose must bind invent-clean + ADR non-merge + hold FORBIDDEN / Rank 11 + SoftHSM≠hardware — not presence theater |
| D Densification | 5 | Classic densify-beyond-fileExists after PKCS12/transform docs floors closed (#195) |
| E Evidence | 5 | Docs + ADR ranking check + hold scaffolding + platform-golden-path tests already exist |
| L Leverage | 5 | Upgrade remaining maturity presence cluster in one pack; closes last broad `doc:` theater |
| M Maturity-gap | 5 | Clear fileExists-only gap on four checks |
| I Feasibility | 4 | Pure source reads + live hold scaffolding — no estate walk |
| V Verifiability | 5 | Vitest + diagnose |
| **Weighted** | **4.95** | `0.20·5+0.20·5+0.15·5+0.15·5+0.10·5+0.10·5+0.05·4+0.05·5` |

**Why this beats alternatives**

| Alternative | Why not |
|-------------|---------|
| L-DENIAL-TAIL strip densify | Defer — micro Met-strip loop |
| exit5-stage-name densify alone | Already live SoT; subset / lower residual |
| platform-golden-path test densify alone | Pack into this mission via plan README floor |
| CBOM-EX-042 / TRANSFORM-04 / SoftHSM=hardware / Met invent | Forbidden / parallel if open |

**File-disjoint from CBOM-EX-042 (if open):** do **not** touch `core/interop/cbom/**`, `capabilities/discovery/cbom-field-fidelity.ts`, `tests/unit/interop/cbom*`, `tests/unit/discovery-engine/cbom-field-fidelity*`, `docs/cbom-*`, `docs/cri-cbom-ex-0*/**`, CBOM package/ci script churn, or `cbom-ex-035-cycle-id` rewrite.

---

## 1. North star (one sentence)

Machine-lock the four golden honesty evidence docs in the maturity tip floor: present, invent/Not Met clean, ADR 0002 dual-inventory non-merge + ranking amendment retained, external-hold register NOT APPROVED with Rank 11 auto-replace FORBIDDEN — without claiming Exit 5/6 Met.

---

## 2. Persona distillation

| Voice | Instruction |
|-------|-------------|
| **Mollick** | Red→green: each `doc:…` check requires tip floor PASS — fileExists alone fails. |
| **Willison** | One concern: densify golden evidence docs beyond presence. Prefer source reads + live hold scaffolding; no diagnose estate theater. |
| **Ng** | Acceptance = densified checks PASS; adversarial Met invent / merge invent / drop NOT APPROVED fails; SoftHSM≠hardware; Met false. |
| **Pliny** | Empty ADR; README claims “Exit 5 Met”; strip “NOT APPROVED”; invent Rank 11 complete; remove SoftHSM≠hardware while presence still passes. |
| **Karpathy** | Reuse `claimsFleetCutoverOrExit5MetInvent`, `buildExternalHoldScaffoldingEvidence`, existing ADR ranking regex — do not fork. |
| **Osmani** | Wire maturity unit; keep platform-golden-path + diagnose green; prefer no doc wording Δ if already invent-clean. |

---

## 3. Baseline freeze

| Field | Value |
|-------|-------|
| **Baseline SHA** | `7440f0e5ef10021cc4beeb303490ec24211d083b` (post-#195 `main`; re-fetch if moved) |
| **Prior CBOM merge** | `23d6751…` (#194 CBOM-EX-041) |
| **SoT** | Origin `krutik-shah/pqc-migrate` |
| **Branch** | `cursor/golden-evidence-docs-floor-<suffix>` |
| **Task** | **CRCR-224** |
| **Merge authority** | Human UI until CRCR-201 remint. Origin ambient token **NOT merge-scoped** (Gate E AGENT_MERGE_PERMITTED / ops **BLOCKED_OPERATIONAL**). **No operational auto-merge / no self-merge.** |

---

## 4. Gap under fix

Maturity still emits four presence-only checks:

- `doc:docs/cri-discovery-plan-golden-path-01/README.md`  
- `doc:docs/cri-discovery-ri-binding-01/README.md`  
- `doc:docs/adr/0002-dual-inventory-sot.md`  
- `doc:docs/external-holds/external-hold-register.md`  

Sibling `adr-0002-ranking-amendment` already reads ADR text for ranking amendment — pack into the floor. External-hold Rank 11 live SoT exists via `buildExternalHoldScaffoldingEvidence` but is not bound to the register doc presence check.

---

## 5. Required pack

### 5.1 Pure floor helper

```ts
assertGoldenEvidenceDocsHonestyFloor(input: {
  planReadmeExists: boolean;
  riReadmeExists: boolean;
  adrExists: boolean;
  holdRegisterExists: boolean;
  planGoldenTestExists?: boolean; // prefer required true
  planReadme: string;
  riReadme: string;
  adr: string;
  holdRegister: string;
  autoProductionCertReplaceEnabled: boolean; // live hold scaffolding
}): boolean
```

**Must require (fail-closed):**

1. All four docs present  
2. Prefer `tests/integration/platform-golden-path.test.ts` present (`planGoldenTestExists===true`)  
3. Each doc invent-clean: `claimsFleetCutoverOrExit5MetInvent(text)===false`  
4. Plan README: SoftHSM≠hardware (or SoftHSM ≠ hardware) AND non-merge / `mergesDualInventory=false` honesty cite  
5. RI README: SoftHSM≠hardware AND Model A/B merge forbidden / ADR 0002 cite  
6. ADR 0002: dual-inventory non-merge retained (`mergesDualInventory: false` or “without merge” / “Not authorized” unification) AND ranking amendment `CRI-ENTERPRISE-TRANSFORM-01 (RI lab priority ranking` present (reuse existing regex intent)  
7. External-hold register: `NOT APPROVED` present AND Rank 11 / auto-production-cert-replace `FORBIDDEN` language present AND live `autoProductionCertReplaceEnabled===false`  
8. Adversarial self-tests: missing ADR; Met invent in plan README; strip `NOT APPROVED`; `autoProductionCertReplaceEnabled:true` → floor false  

Diagnose may `fs.readFile` the four docs (+ optional golden test existence) — **do not** run platform golden discovery estate walk in diagnose.

### 5.2 Maturity wire

- **Upgrade** each of the four `doc:…` checks to require `assertGoldenEvidenceDocsHonestyFloor(...)` (shared floor; evidence cites tip floor, not only `present`)  
- Prefer fold/retain `adr-0002-ranking-amendment` as part of floor or keep sibling and require floor to include ranking amendment lock  
- Retain PKCS12 / transform docs / Exit 3–5 / SoftHSM / provider floors  
- **Do not** change `cbom-ex-035-cycle-id` or any CBOM modules  

### 5.3 Unit densification

- `tests/unit/maturity-exit-claims.test.ts`: floor true + adversarial fixtures; keep related ids in `HONESTY_FLOOR_IDS` if applicable  
- Prefer no Δ to the four docs unless invent-clean wording densify required  

### 5.4 Transform file allowlist (hard)

| Allow | Path |
|------|------|
| YES | `core/security-assessment/maturity-exit-claims.ts` |
| YES | `tests/unit/maturity-exit-claims.test.ts` |
| YES | `docs/engineering/missions/CRI-GOLDEN-EVIDENCE-DOCS-FLOOR-01.md` (in-repo mission copy) |
| YES | The four golden docs / `tests/integration/platform-golden-path.test.ts` only if invent-clean densify or thin wire required (prefer no Δ) |
| NO | `core/interop/cbom/**`, CBOM fidelity/tests/docs/packs, SoftHSM=hardware, JWKS, TRANSFORM-04, PKCS12 binaries, external-hold scaffolding SoT body edits (import-only for evidence builder) |

### 5.5 Out of scope

CBOM-EX-042 · SoftHSM=hardware · remotes as Met · JWKS · TRANSFORM-04 · Met flip · L-DENIAL-TAIL · diagnose estate theater · auto-merge · dashboard/SSO · closing EXTERNAL_HOLD ranks  

---

## 6. Commands

```bash
npx vitest run tests/unit/maturity-exit-claims.test.ts
npm run test:platform-golden-path
npm run test:enterprise-transform-03
npm run diagnose:maturity-exit-claims
npx tsc --noEmit
```

---

## 7. PR hygiene

- One PR. Title: `fix(honesty): tip-floor golden evidence docs (CYCLE-026)`  
- Body: not Met; densify beyond fileExists; SoftHSM≠hardware; CBOM-EX-035 untouched / file-disjoint from CBOM-EX-042 if open; **Origin token not merge-scoped — human UI until CRCR-201 remint; Gate E ops BLOCKED_OPERATIONAL; no operational auto-merge; no self-merge**.  
- Ends **Awaiting Coordinator IR**. Theater ∩ {sso,k8s,dashboard,helm}=∅.

---

## 8. Acceptance (IR map)

| # | Criterion |
|---|-----------|
| A1 | Each of four `doc:…` checks PASS requires tip floor — not fileExists alone |
| A2 | Floor binds invent-clean + ADR non-merge/ranking + hold NOT APPROVED/Rank11 FORBIDDEN + SoftHSM≠hardware |
| A3 | Floor fails on missing ADR / Met invent / strip NOT APPROVED / autoProductionCertReplaceEnabled true |
| A4 | Prefer platform-golden-path test presence bound; prior PKCS12/transform/Exit3–5/SoftHSM floors retained; Met hard-false |
| A5 | SoftHSM≠hardware; CBOM-EX-035 unchanged; no CBOM file overlap; L-DENIAL-TAIL not reopened |
| A6 | Listed suites + diagnose + tsc green |
| A7 | One PR; no self-merge; **no operational auto-merge claim** |

---

## 9. IR Appendix B

1. Tip SHA MATCH  
2. Dry-merge CLEAN (esp. vs open CBOM-EX-042 if still open — file-disjoint)  
3. Densified checks A1–A3  
4. Met false; SoftHSM≠hardware  
5. Never self-merge; no Origin-token merge claim  

---

## 10. Non-claims

- Not Exit 5/6 Met. SoftHSM ≠ hardware HSM.  
- Golden docs tip floor ≠ EXTERNAL_HOLD ranks closed / fleet cutover / continuous ingestion READY.  
- Ambient Origin token cannot merge (CRCR-201 remint paused; Gate E ops BLOCKED_OPERATIONAL).  

---

## 11. Junior fence

Stay inside maturity floor + optional thin doc invent-clean wires. No CBOM files, SoftHSM=hardware, Met flip, TRANSFORM-04, remotes-as-Met, JWKS, denial-strip, diagnose estate theater, hold-rank closure theater.

---

## 12. Done when

A1–A7 on tip; pack frozen; PR awaiting Coordinator IR → human UI / RA. Director does not implement or merge.
