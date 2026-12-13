---
name: cri-softhsm-honesty-floor-01
description: >
  CYCLE-020 — Tip-floor SoftHSM honesty after #185.
  Densify exit6-softhsm-ne-hardware beyond invent-detector self-test into a live
  SoftHSM honesty tip floor (fixture role, hardwareBacked=false, banners invent-clean).
  Not Met. SoftHSM≠hardware. No operational auto-merge.
---

# CRI-SOFTHSM-HONESTY-FLOOR-01

**Cycle:** CYCLE-020 (post-#185 tip `43936bfff7bd474185c598ddf61b12c4f1bbb26d`)  
**Kind:** Honesty densification / Exit 5–6 maturity-gap — **SoftHSM honesty tip floor**  
**Not:** Exit 5/6 Met · SoftHSM=hardware · remotes/live TLS as Met · JWKS P3 · invent reopen · READY · HARDWARE-VERIFIED invent · FIPS token invent · A/B · auto prod replace · SSO/K8s/dashboard · TRANSFORM-04 · CBOM bump · diagnose mission-label Met theater · Met denial-strip (**L-DENIAL-TAIL** defer) · **operational auto-merge**  
**Predecessor locks retained:** #167–#185 invent / Met docs-clean / rsa-urgency / reassess / bind / cloud-kms / openssl / sealed custody / SoftHSM invent detector / custody realism  

---

## 0. Why this mission (Director score)

| Axis | Score | Rationale |
|------|------:|-----------|
| S Safety / honesty | 5 | SoftHSM≠hardware is a standing hard hold; maturity still only self-tests invent detector — not live `assertSoftHsmHonesty` / banners / role locks |
| P Precision | 5 | Densify beyond two-string invent probe into full SoftHSM honesty surface |
| D Densification | 5 | Completes provider-honesty family after Cloud KMS / OpenSSL / sealed (#183–#185) |
| E Evidence | 5 | Banners + invent detector + `assertSoftHsmHonesty` + unit suite exist |
| L Leverage | 5 | Upgrade / sibling `exit6-softhsm-ne-hardware` using live SoT |
| M Maturity-gap | 5 | Invent-detector-only gap after trilogy closed |
| I Feasibility | 5 | Pure surface + banners — no SoftHSM binary I/O required |
| V Verifiability | 5 | Vitest + diagnose |
| **Weighted** | **5.00** | `0.20·5+0.20·5+0.15·5+0.15·5+0.10·5+0.10·5+0.05·5+0.05·5` |

**Why this beats alternatives**

| Alternative | Why not |
|-------------|---------|
| Pilot lab≠cutover tip floor | Valid runner-up; SoftHSM hold densify is higher leverage after trilogy |
| Sealed `live: true` adversarial micro-densify | Micro #185 IR residual |
| Lab orch scenario fileExists densify | Small |
| **L-DENIAL-TAIL** | Micro-strip; fail-closed |
| TRANSFORM-04 / JWKS / Met / invent reopen / SoftHSM=hardware | Forbidden |

---

## 1. North star (one sentence)

Machine-lock SoftHSM honesty in the maturity tip floor: fixture / software-fixture role, `hardwareBacked=false`, live SoT banners invent-clean, and `assertSoftHsmHonesty` fail-closed — invent-detector self-test alone is no longer enough — without Exit 5/6 Met.

---

## 2. Persona distillation

| Voice | Instruction |
|-------|-------------|
| **Mollick** | Red→green: diagnose SoftHSM check requires honesty tip floor PASS; hardware invent / role invent fails. |
| **Willison** | One concern: densify SoftHSM beyond invent detector. Import live banners + `assertSoftHsmHonesty`. |
| **Ng** | Acceptance = densified check PASS; adversarial invents fail; SoftHSM≠hardware retained; Met false. |
| **Pliny** | `hardwareBacked: true`; `role: "hardware"`; bare HARDWARE-VERIFIED note; “SoftHSM is hardware”; ML-KEM verified. |
| **Karpathy** | SoT is `core/providers/softhsm-honesty.ts` — do not fork parallel banner strings. |
| **Osmani** | Wire `tests/unit/softhsm-honesty.test.ts` through shared floor helper; retain sealed/cloud-kms/openssl floors. |

---

## 3. Baseline freeze

| Field | Value |
|-------|-------|
| **Baseline SHA** | `43936bfff7bd474185c598ddf61b12c4f1bbb26d` (post-#185 `main`; re-fetch if moved) |
| **Prior head** | `1729cb7e7468f45f43555668c8e99d75d2b6b4a3` |
| **SoT** | Origin `krutik-shah/pqc-migrate` |
| **Branch** | `cursor/softhsm-honesty-floor-<suffix>` |
| **Task** | **CRCR-214** (CYCLE-020) |
| **Merge authority** | Human UI until CRCR-201 remint. Origin ambient token **NOT merge-scoped** (Gate E AGENT_MERGE_PERMITTED / ops **BLOCKED_OPERATIONAL**). **No operational auto-merge claim.** |

---

## 4. Gap under fix

`core/providers/softhsm-honesty.ts` already exports:

- `SOFTHSM_SOFTWARE_FIXTURE_NOTE` / `SOFTHSM_ALLOWED_ROLES`  
- `noteClaimsSoftHsmHardwareInvent`  
- `assertSoftHsmHonesty`  
- `softHsmHonestyBanners`  

Maturity `exit6-softhsm-ne-hardware` only checks invent detector on two fixed strings. Custody realism pins some SoftHSM flags via `custodyStatusReport`, but diagnose does **not** tip-floor the SoftHSM honesty module the way Cloud KMS / OpenSSL / sealed custody now are.

---

## 5. Required pack

### 5.1 Pure floor helper

```ts
assertSoftHsmHonestyFloor(): boolean
```

**Must require (fail-closed):**

1. Live SoT banners from `softHsmHonestyBanners()` invent-clean via `noteClaimsSoftHsmHardwareInvent`  
2. Canonical honest surface passes `assertSoftHsmHonesty` without throw, e.g.:
   - `hardwareBacked: false`
   - `role: "fixture"` (or `"software-fixture"`)
   - Prefer `backendClass` without `"hardware"` substring
   - Prefer ML-KEM/ML-DSA algorithms not `"verified"` when present
   - `notes: softHsmHonestyBanners()` (or include `SOFTHSM_SOFTWARE_FIXTURE_NOTE`)  
3. Adversarial self-tests return false / throw-caught false for at least:
   - `hardwareBacked: true`
   - disallowed role (e.g. `"hardware"`)
   - invent note (`SoftHSM is hardware` / bare HARDWARE-VERIFIED)
   - Prefer: `algorithms: { "ML-KEM": "verified" }`  
4. Prefer: empty surface `{}` fails (L-SOFTHSM-ASSERT-SOFT-OMIT)  
5. Retain invent-detector affirmative/negative self-test currently used by `exit6-softhsm-ne-hardware`  

Wrap throwing assert into boolean floor (try/catch).

### 5.2 Maturity wire

- Prefer **upgrade** `exit6-softhsm-ne-hardware` to require `assertSoftHsmHonestyFloor()` **in addition to** invent-detector self-test  
  - OR add sibling `softhsm-honesty-floor` and keep invent check; prefer **one densified SoftHSM check** to avoid orphan drift  
- Evidence must cite honesty tip floor (not only `softhsm invent detector ok`)  
- Retain sealed / cloud-kms / openssl / custody floors  

### 5.3 Unit densification

- `tests/unit/maturity-exit-claims.test.ts`: floor / adversarial fixtures; register id in `HONESTY_FLOOR_IDS` if new sibling, or keep densified id covered  
- Prefer wire `tests/unit/softhsm-honesty.test.ts` through shared floor helper  

### 5.4 Out of scope

SoftHSM=hardware invent · remotes as Met · JWKS · TRANSFORM-04 · Met flip · L-DENIAL-TAIL · CBOM bump · auto-merge · dashboard/SSO · sealed `live` micro-adversarial · pilot tip floor  

---

## 6. Commands

```bash
npx vitest run tests/unit/maturity-exit-claims.test.ts tests/unit/softhsm-honesty.test.ts tests/unit/rsa-urgency-waves2-4.test.ts
npm run test:exit5-lab-orch
npm run test:enterprise-transform-03
npm run diagnose:maturity-exit-claims
npx tsc --noEmit
```

---

## 7. Files likely touched

| Path | Change |
|------|--------|
| `core/security-assessment/maturity-exit-claims.ts` | Floor helper + densify SoftHSM check |
| `tests/unit/maturity-exit-claims.test.ts` | Floor / adversarial fixtures |
| `core/providers/softhsm-honesty.ts` | Prefer import-only |
| `tests/unit/softhsm-honesty.test.ts` | Shared assert wire |

---

## 8. PR hygiene

- One PR. Title: `fix(softhsm): tip-floor honesty locks (CYCLE-020)`  
- Body: not Met; SoftHSM tip floor densify; SoftHSM≠hardware; CBOM-EX-035; **Origin token not merge-scoped — human UI until CRCR-201 remint; Gate E ops BLOCKED_OPERATIONAL; no operational auto-merge**.  
- Ends **Awaiting Coordinator IR**. Theater ∩ {sso,k8s,dashboard,helm}=∅.

---

## 9. Acceptance (IR map)

| # | Criterion |
|---|-----------|
| A1 | Diagnose SoftHSM check PASS requires honesty tip floor — not invent-detector alone |
| A2 | Live SoT banners invent-clean; canonical surface locks hardwareBacked false + fixture role |
| A3 | Floor fails on adversarial hardware / role / invent notes |
| A4 | Prior sealed / openssl / cloud-kms / bind / rsa-urgency floors retained; Met hard-false |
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
- SoftHSM tip floor ≠ HARDWARE-VERIFIED / FIPS token certification / ML-KEM verified on SoftHSM.  
- Ambient Origin token cannot merge (CRCR-201 remint paused; Gate E ops BLOCKED_OPERATIONAL).  

---

## 12. Junior fence

Stay inside softhsm-honesty + maturity floor + related units. No SoftHSM=hardware flip, Met invent, TRANSFORM-04, remotes-as-Met, JWKS, denial-strip, sealed/pilot micro scope creep.

---

## 13. Done when

A1–A7 on tip; pack frozen; PR awaiting Coordinator IR → human UI / RA. Director does not implement or merge.
