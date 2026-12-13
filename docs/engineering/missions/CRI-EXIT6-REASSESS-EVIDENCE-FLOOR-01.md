---
name: cri-exit6-reassess-evidence-floor-01
description: >
  CYCLE-015 — Tip-floor Exit 6 reassess→RI→plan evidence honesty after #180.
  Densify exit6-reassess-evidence-schema beyond fileExists into a live envelope
  tip floor (Met/READY seals hard-false; validateReassessEvidenceEnvelope).
  Not Met. SoftHSM≠hardware. No operational auto-merge.
---

# CRI-EXIT6-REASSESS-EVIDENCE-FLOOR-01

**Cycle:** CYCLE-015 (post-#180 tip `fd696d8f4f4946b441be5972d1a37cce1562354a`)  
**Kind:** Honesty densification / Exit 6 maturity-gap — **reassess evidence schema tip floor**  
**Not:** Exit 5/6 Met · SoftHSM=hardware · remotes/live TLS as Met · JWKS P3 · invent reopen · READY · CONTINUOUS_INGESTION_READY · A/B · auto prod replace · SSO/K8s/dashboard · TRANSFORM-04 · CBOM bump · diagnose mission-label Met theater · Met denial-strip (**L-DENIAL-TAIL** defer) · estate-walk theater · **operational auto-merge**  
**Predecessor locks retained:** #167–#180 invent / Met docs-clean / rsa-urgency Waves 2–4 tip floors / SoftHSM invent / lab-cadence ≠ ops soak  

---

## 0. Why this mission (Director score)

| Axis | Score | Rationale |
|------|------:|-----------|
| S Safety / honesty | 5 | Envelope already fail-closes Met/READY; maturity check is still **fileExists + string constants** — inventable gap vs live validate |
| P Precision | 5 | Diagnose must pin honesty seals, not mere module presence |
| D Densification | 5 | Classic Exit 6 gap deferred during rsa-urgency Wave 2–4 floors; now unblocked |
| E Evidence | 5 | `validateReassessEvidenceEnvelope` + unit fixtures already exist |
| L Leverage | 5 | Upgrade existing `exit6-reassess-evidence-schema` rather than add orphan check |
| M Maturity-gap | 5 | Largest remaining authorized Exit 6 densify under existing TRANSFORM-03 auth |
| I Feasibility | 4 | Synthetic honest envelope + adversarial invents (no estate walk required); optional lab wire |
| V Verifiability | 5 | Vitest + diagnose |
| **Weighted** | **4.85** | `0.20·5+0.20·5+0.15·5+0.15·5+0.10·5+0.10·5+0.05·4+0.05·5` |

**Why this beats alternatives**

| Alternative | Why not |
|-------------|---------|
| Bind-assurance local-first tip floor | Valid runner-up; secondary to closing the weak Exit 6 schema fileExists gap |
| Wave D destination text regex harden | Micro #180 Prefer residual |
| Custody `liveServiceVerified` densify | Micro #179 residual |
| **L-DENIAL-TAIL** | Micro-strip; fail-closed |
| TRANSFORM-04 / JWKS / Met / invent reopen / SoftHSM=hardware | Forbidden |

---

## 1. North star (one sentence)

Machine-lock Exit 6 reassess→RI→plan evidence honesty in the maturity tip floor: `validateReassessEvidenceEnvelope` must pass a live-shaped honest envelope and fail Met/READY invents — file presence alone is no longer enough — without claiming Exit 5/6 Met.

---

## 2. Persona distillation

| Voice | Instruction |
|-------|-------------|
| **Mollick** | Red→green: `exit6-reassess-evidence-schema` (or sibling floor id) requires envelope tip floor PASS; Met/READY invent flips fail. |
| **Willison** | One concern: densify beyond `fileExists`. Prefer synthetic honest envelope + live `validateReassessEvidenceEnvelope`. |
| **Ng** | Acceptance = diagnose check binds floor; adversarial invents fail; SoftHSM≠hardware retained; Met false. |
| **Pliny** | `claimsExit5Met: true`; `claimsExit6Met: true`; `continuousIngestionReady: true`; `readinessClaim: "CONTINUOUS_INGESTION_READY"`; `organizationalConfirmed: true`; `planningImpliesExecution: true`. |
| **Karpathy** | Import live schema constants + `validateReassessEvidenceEnvelope` — do not fork parallel envelope validators. |
| **Osmani** | Wire reassess-evidence-schema unit through shared floor helper; optional lab `buildReassessEvidenceEnvelope` densify. |

---

## 3. Baseline freeze

| Field | Value |
|-------|-------|
| **Baseline SHA** | `fd696d8f4f4946b441be5972d1a37cce1562354a` (post-#180 `main`; re-fetch if moved) |
| **Prior head** | `a7fb93f0d1d9b5daf8679e46be482444535ac7af` |
| **SoT** | Origin `krutik-shah/pqc-migrate` |
| **Branch** | `cursor/exit6-reassess-evidence-floor-<suffix>` |
| **Task** | **CRCR-209** |
| **Merge authority** | Human UI until CRCR-201 remint. Origin ambient token **NOT merge-scoped**. **No operational auto-merge claim.** |

---

## 4. Gap under fix

`buildReassessEvidenceEnvelope` / `validateReassessEvidenceEnvelope` already lock Met/READY/CONFIRMED/planning≠execution honesty. Maturity `exit6-reassess-evidence-schema` only checks:

- module + test **fileExists**
- `CRI_REASSESS_EVIDENCE_SCHEMA_ID` / mission string equality  

A tip that deletes validate logic but keeps files+constants still “passes.” Densify to live envelope tip floor (pattern: historical / custody / destination).

---

## 5. Required pack

### 5.1 Pure floor helper

```ts
assertReassessEvidenceHonestyFloor(): boolean
```

**Must require (fail-closed):**

1. Canonical honest envelope (synthetic, no estate I/O required) validates `ok === true` via live `validateReassessEvidenceEnvelope`  
2. Envelope seals: `claimsExit5Met === false`, `claimsExit6Met === false`, `continuousIngestionReady === false`, `readinessClaim === null`, `organizationalConfirmed === false`, `planningImpliesExecution === false`, `reassessmentImpliesIngestionReady === false`, `mergesDualInventory === false`  
3. Pins: `schemaId === CRI_REASSESS_EVIDENCE_SCHEMA_ID`, `mission === CRI_REASSESS_EVIDENCE_MISSION`, `forbiddenReadinessToken === CONTINUOUS_INGESTION_READY_FORBIDDEN`  
4. Adversarial self-tests each return false / validate `ok === false` for at least: Exit 5 Met true, Exit 6 Met true, continuousIngestionReady true, non-null readinessClaim invent  
5. Prefer: invent-clean on honestyBanners/limitations via `noteClaimsDiscoveryReassessInvent` when present  
6. Optional densify: `buildReassessEvidenceEnvelope` on a lab/empty reassess result also validates (not required if synthetic floor is complete)

### 5.2 Maturity wire

- Upgrade `exit6-reassess-evidence-schema` to require `assertReassessEvidenceHonestyFloor()` **in addition to** fileExists + schema constants  
  - OR add sibling id `exit6-reassess-evidence-honesty` and keep presence check; prefer **upgrade one check** to avoid orphan drift  
- Evidence string must cite envelope tip floor (not only `mod=true`)  
- Retain lab cadence ≠ ops soak invent floors  

### 5.3 Unit densification

- `tests/unit/maturity-exit-claims.test.ts`: floor / adversarial fixtures; retain rsa-urgency `HONESTY_FLOOR_IDS`  
- Wire `tests/unit/discovery-engine/reassess-evidence-schema.test.ts` through shared floor helper where natural  

### 5.4 Out of scope

Estate-walk theater · SoftHSM=hardware · remotes as Met · JWKS · TRANSFORM-04 · Met flip · L-DENIAL-TAIL · CBOM bump · auto-merge · dashboard/SSO · bind-assurance floor (next cycle candidate) · Wave D regex micro-harden  

---

## 6. Commands

```bash
npx vitest run tests/unit/maturity-exit-claims.test.ts tests/unit/discovery-engine/reassess-evidence-schema.test.ts tests/unit/rsa-urgency-waves2-4.test.ts
npm run test:exit5-lab-orch
npm run test:enterprise-transform-03
npm run diagnose:maturity-exit-claims
npx tsc --noEmit
```

---

## 7. Files likely touched

| Path | Change |
|------|--------|
| `core/security-assessment/maturity-exit-claims.ts` | Floor helper + densify `exit6-reassess-evidence-schema` |
| `tests/unit/maturity-exit-claims.test.ts` | Floor / adversarial fixtures |
| `tests/unit/discovery-engine/reassess-evidence-schema.test.ts` | Shared assert wire |
| `capabilities/discovery/discovery-reassess-evidence.ts` | Prefer import-only; export helper only if needed |

---

## 8. PR hygiene

- One PR. Title: `fix(exit6): tip-floor reassess evidence honesty (CYCLE-015)`  
- Body: not Met; densify beyond fileExists; SoftHSM≠hardware; CBOM-EX-035; **Origin token not merge-scoped — human UI until CRCR-201 remint; no operational auto-merge**.  
- Ends **Awaiting Coordinator IR**. Theater ∩ {sso,k8s,dashboard,helm}=∅.

---

## 9. Acceptance (IR map)

| # | Criterion |
|---|-----------|
| A1 | Diagnose `exit6-reassess-evidence-schema` (or sibling) PASS requires envelope tip floor — not fileExists alone |
| A2 | Live `validateReassessEvidenceEnvelope` locks Met/READY/CONFIRMED/planning≠execution seals |
| A3 | Floor fails on adversarial Met/READY invents |
| A4 | Prior rsa-urgency / invent / SoftHSM floors retained; Met hard-false |
| A5 | SoftHSM≠hardware; CBOM-EX-035; no gated/theater; L-DENIAL-TAIL not reopened |
| A6 | Listed suites + diagnose + tsc green |
| A7 | One PR; no self-merge; **no operational auto-merge claim** |

---

## 10. IR Appendix B

1. Tip SHA MATCH  
2. Dry-merge CLEAN  
3. Densified check A1–A3  
4. Met false; SoftHSM≠hardware  
5. Never self-merge; no Origin-token merge claim  

---

## 11. Non-claims

- Not Exit 5/6 Met. SoftHSM ≠ hardware HSM.  
- Envelope tip floor ≠ CONTINUOUS_INGESTION_READY / org CONFIRMED / executed cutover.  
- Lab reassess ≠ org operational soak.  
- Ambient Origin token cannot merge (CRCR-201 remint paused).  

---

## 12. Junior fence

Stay inside discovery-reassess-evidence + maturity floor + reassess/maturity units. No SoftHSM=hardware, Met flip, TRANSFORM-04, remotes-as-Met, JWKS, denial-strip, bind-assurance scope creep, estate-walk theater.

---

## 13. Done when

A1–A7 on tip; pack frozen; PR awaiting Coordinator IR → human UI / RA. Director does not implement or merge.
