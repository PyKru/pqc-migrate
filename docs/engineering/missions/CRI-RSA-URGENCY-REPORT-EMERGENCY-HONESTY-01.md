---
name: cri-rsa-urgency-report-emergency-honesty-01
description: >
  CYCLE-009 — Lock foundation report HTML/CSV/JSON honesty under emergency
  posture after #174. Elevated report path is tested; emergency is not.
  Not Met. Not TRANSFORM-04. No operational auto-merge claim.
---

# CRI-RSA-URGENCY-REPORT-EMERGENCY-HONESTY-01

**Cycle:** CYCLE-009 (post-#174 tip `37a96a17786aac1f94f41dff05cf7223b2766c25`)  
**Kind:** Honesty densification — RSA-urgency foundation **report** surface under `emergency` posture  
**Not:** Exit 5/6 Met · SoftHSM=hardware · remotes/live TLS · JWKS P3 · invent reopen · READY · A/B merge · auto prod replace · SSO/K8s/dashboard · TRANSFORM-04 · CBOM bump · diagnose mission-label Met theater · Met denial-strip micro-loop (**L-DENIAL-TAIL** defer) · **operational auto-merge**  
**Predecessor locks retained:** #167–#174 invent / Met docs-clean / banner honesty / authz floors  

---

## 0. Why this mission (Director score)

| Axis | Score | Rationale |
|------|------:|-----------|
| S Safety / honesty | 4 | Emergency is highest operator urgency; report HTML must carry not-a-claim / independently / no break invent — only **elevated** render path is locked today |
| P Precision | 4 | Operators under rumor pressure use `--posture emergency`; report is the executive artifact |
| D Densification | 4 | Closes deferred residual from CYCLE-006–008 backlog (#2 repeatedly) |
| E Evidence | 4 | Units (+ optional maturity pin) prove emergency render honesty |
| L Leverage | 3 | Reuses `buildFoundationReportBundle` / `renderFoundationReport` + banner SoT |
| M Maturity-gap | 4 | Maturity pins banner constants, **not** emergency report render path |
| I Feasibility | 5 | Existing rsa-urgency tests + reporting module |
| V Verifiability | 5 | Vitest (+ diagnose if maturity wired) |
| **Weighted** | **4.00** | `0.20·4+0.20·4+0.15·4+0.15·4+0.10·3+0.10·4+0.05·5+0.05·5` |

**Why this beats alternatives**

| Alternative | Why not CYCLE-009 |
|-------------|-------------------|
| **L-DENIAL-TAIL** (another Met-strip pass) | Third consecutive Met-invent strip cycle; diminishing returns; residual fail-closed by design |
| Soak invent vocab-02 | IR KEEP |
| TRANSFORM-04 / CBOM-EX-038 / diagnose label | Theater / grant-gated |
| SoftHSM=hardware / JWKS P3 / Met seal / invent reopen | **Forbidden** |

---

## 1. North star (one sentence)

Prove the foundation discovery/assessment **report** under `riskPosture: "emergency"` emits the live emergency posture banner honesty (not-a-claim + independently + operator-selected) across HTML/CSV/JSON and rejects break / Exit-Met / soak invent — without sealing Met.

---

## 2. Persona distillation

| Voice | Instruction |
|-------|-------------|
| **Mollick** | Red→green: emergency HTML must match elevated-class honesty asserts before merge. |
| **Willison** | One concern: emergency **report** honesty. Prefer tests (+ thin maturity predicate) over rewriting report markup. |
| **Ng** | Acceptance measurable: emergency HTML contains not-a-claim + independently + postureBanner; no break invent; Met false. |
| **Pliny** | Probe emergency HTML/CSV/JSON; fixture banner with soak synonym invent must fail any new assert; live SoT passes. |
| **Karpathy** | Mirror the elevated report test; extract shared honesty helpers if duplication hurts. |
| **Osmani** | Optional maturity check id only if it densifies tip floor; else unit floor on report path is enough. |

---

## 3. Baseline freeze

| Field | Value |
|-------|-------|
| **Baseline SHA** | `37a96a17786aac1f94f41dff05cf7223b2766c25` (post-#174 `main`; re-fetch if moved) |
| **Prior head** | `4cd304d2ee3a54f32f7388518a68b71898c53742` |
| **SoT** | Origin `krutik-shah/pqc-migrate` |
| **Branch** | `cursor/rsa-urgency-report-emergency-honesty-<suffix>` |
| **Task** | **CRCR-203** |
| **Merge authority** | Human UI / Release Authority. Gate E `AGENT_MERGE_PERMITTED` in-class; Origin ambient token **NOT merge-scoped** — credential remint paused. **No operational auto-merge claim.** |

---

## 4. Gap under fix (cite tip)

`tests/unit/rsa-urgency-posture.test.ts` locks foundation report HTML/CSV/JSON honesty under **`elevated`** only. Emergency assessment boosts are tested, but **emergency render path** is not asserted for:

- `postureBanner` = live `RISK_POSTURE_BANNERS.emergency` (not-a-claim + independently + operator-selected)  
- HTML section carries operator-selected / not cryptographic proof chrome  
- `rsaUrgency.disclaimer` present (not evidence RSA broken)  
- Absence of break invent / Exit 5–6 Met invent / ops soak invent in rendered HTML  

Maturity `rsa-urgency-banner-honesty` pins **constants**, not report render.

---

## 5. Required pack

### 5.1 Emergency report unit floor (required)

In `tests/unit/rsa-urgency-posture.test.ts` (or adjacent):

1. Build assessment + foundation bundle with `riskPosture: "emergency"`.  
2. Assert `bundle.postureBanner === RISK_POSTURE_BANNERS.emergency` (or deep equality on honesty substrings).  
3. `renderFoundationReport(bundle, "html")`:  
   - contains emergency banner honesty: `/not a claim that RSA-2048 is broken/i` · `/independently/i` · `/operator-selected/i`  
   - contains urgency title / first-72-hour section (parity with elevated)  
   - does **not** match affirmative break invent / `Exit 5 Met` / `Exit 6 Met` / soak invent via `claimsOpsSoakCompleteInvent(html)` === false and Met invent false (use tip invent helpers)  
4. JSON: `riskPosture === "emergency"`; rsaUrgency title/disclaimer present.  
5. CSV: `# postureBanner:` line includes not-a-claim / independently; `riskPosture` emergency.  

### 5.2 Optional maturity densification

If low-cost: pure `assertRsaUrgencyEmergencyReportHonesty({ html, csv, json|parsed })` wired into diagnose **or** extend unit-only without new check id. Prefer unit floor if maturity wiring risks scope creep.

### 5.3 Do not

- Rewrite emergency SoT banner (already densified #172) unless a real render bug appears  
- Open L-DENIAL-TAIL strip work  
- Met flip / SoftHSM=hardware / remotes / JWKS / TRANSFORM-04 / theater paths  

---

## 6. Maturity / diagnose expectations

| Check | Expectation |
|-------|-------------|
| `rsa-urgency-banner-honesty` | Still **pass** |
| New report check (optional) | **pass** if added |
| Met seals | hard-false |
| SoftHSM | ≠ hardware |
| CBOM | EX-035 unchanged |
| Exit5 Met docs-clean / invent floors | Retained |

---

## 7. Commands

```bash
npx vitest run tests/unit/rsa-urgency-posture.test.ts tests/unit/maturity-exit-claims.test.ts
npm run test:exit5-lab-orch
npm run test:enterprise-transform-03
npm run diagnose:maturity-exit-claims
npx tsc --noEmit
```

---

## 8. Files likely touched

| Path | Change |
|------|--------|
| `tests/unit/rsa-urgency-posture.test.ts` | Emergency report HTML/CSV/JSON honesty floor |
| `core/security-assessment/maturity-exit-claims.ts` | Optional thin assert + check |
| `core/reporting/discovery-report.ts` | Only if a real emergency render honesty bug appears |

---

## 9. PR hygiene

- One PR. Title: `fix(rsa-urgency): lock emergency foundation report honesty (CYCLE-009)`  
- Body: not Met; densifies emergency **report** path (elevated already locked); SoftHSM≠hardware; CBOM-EX-035; **Origin token not merge-scoped — human UI / remint; no operational auto-merge**.  
- Ends **Awaiting Coordinator IR**. Theater ∩ {sso,k8s,dashboard,helm}=∅.

---

## 10. Acceptance (IR map)

| # | Criterion |
|---|-----------|
| A1 | Emergency foundation HTML carries not-a-claim + independently + operator-selected (live banner) |
| A2 | Emergency CSV/JSON expose emergency postureBanner / riskPosture honesty |
| A3 | Rendered emergency HTML invent-clean for break / Exit Met / soak invent helpers |
| A4 | Elevated report locks retained; banner constant floor retained |
| A5 | Met hard-false; SoftHSM≠hardware; CBOM-EX-035; no gated/theater |
| A6 | Listed suites + diagnose + tsc green |
| A7 | One PR; no self-merge; **no operational auto-merge claim** |

---

## 11. IR Appendix B

1. Tip SHA MATCH  
2. Dry-merge CLEAN  
3. Emergency HTML/CSV/JSON A1–A3  
4. Diagnose Met false; SoftHSM≠hardware  
5. Never self-merge; no Origin-token merge claim  

---

## 12. Non-claims

- Not Exit 5/6 Met. SoftHSM ≠ hardware. Lab ≠ ops soak.  
- Emergency report honesty ≠ classical RSA break.  
- `AGENT_MERGE_PERMITTED` ≠ Origin ambient token can merge (remint paused).  

---

## 13. Junior fence

Stay inside reporting + rsa-urgency tests (+ optional maturity pin). No Met-strip densification, Met flip, TRANSFORM-04, remotes, JWKS.

---

## 14. Done when

A1–A7 on tip; pack frozen; PR awaiting IR → human UI / RA. Director does not merge.
