---
name: cri-sealed-custody-honesty-floor-01
description: >
  CYCLE-019 — Tip-floor sealed custody honesty after #184.
  Pin hsm-sealed/local-sealed-kms software≠hardware, liveServiceVerified=false,
  wholeProductFips1403Claimed=false, cloudVendor=false, and note invent detectors
  into maturity. Not Met. SoftHSM≠hardware. No operational auto-merge.
---

# CRI-SEALED-CUSTODY-HONESTY-FLOOR-01

**Cycle:** CYCLE-019 (post-#184 tip `0aa66cb239508ef1c0264e5114ecb1c10d441da6`)  
**Kind:** Honesty densification / Exit 5–6 maturity-gap — **sealed custody honesty tip floor**  
**Not:** Exit 5/6 Met · SoftHSM=hardware · remotes/live TLS as Met · JWKS P3 · invent reopen · READY · HARDWARE-VERIFIED invent · cloud-vendor invent · LIVE-SERVICE-VERIFIED invent · whole-product FIPS invent · A/B · auto prod replace · SSO/K8s/dashboard · TRANSFORM-04 · CBOM bump · diagnose mission-label Met theater · Met denial-strip (**L-DENIAL-TAIL** defer) · **operational auto-merge**  
**Predecessor locks retained:** #167–#184 invent / Met docs-clean / rsa-urgency Waves 2–4 / reassess / bind / cloud-kms / openssl / SoftHSM invent / custody realism (partial sealed seals)  

---

## 0. Why this mission (Director score)

| Axis | Score | Rationale |
|------|------:|-----------|
| S Safety / honesty | 5 | Default local `hsm-sealed` / `local-sealed-kms` must not invent hardware / cloud-live / FIPS whole-product — rich SoT exists; **maturity has zero sealed-custody tip floor** |
| P Precision | 5 | Operators conflate sealed software adapters with hardware HSM / vendor KMS |
| D Densification | 5 | Completes provider-honesty tip-floor trilogy after Cloud KMS (#183) + OpenSSL (#184) |
| E Evidence | 5 | Banners + invent detector + `assertSealedCustodyHonesty` + unit suite exist |
| L Leverage | 5 | Reuse live SoT; mirror Cloud KMS / OpenSSL floor pattern |
| M Maturity-gap | 5 | Total gap in diagnose (custody realism does not tip-floor this module) |
| I Feasibility | 5 | Pure surface + banners — no HSM I/O |
| V Verifiability | 5 | Vitest + diagnose |
| **Weighted** | **5.00** | `0.20·5+0.20·5+0.15·5+0.15·5+0.10·5+0.10·5+0.05·5+0.05·5` |

**Why this beats alternatives**

| Alternative | Why not |
|-------------|---------|
| SoftHSM full tip floor beyond invent detector | Valid; invent detector + custody already partial; sealed module is total gap |
| Pilot lab≠cutover tip floor | Valid runner-up; leaf flags smaller than sealed invent surface |
| OpenSSL Pliny paraphrase densify | invent CLOSED / IR out-of-fence |
| **L-DENIAL-TAIL** | Micro-strip; fail-closed |
| TRANSFORM-04 / JWKS / Met / invent reopen / SoftHSM=hardware | Forbidden |

---

## 1. North star (one sentence)

Machine-lock sealed custody honesty in the maturity tip floor: hsm-sealed / local-sealed-kms stay software-simulated (not hardware-backed, not HARDWARE-VERIFIED, not cloud vendor, not LIVE-SERVICE-VERIFIED, not whole-product FIPS), and note invent detectors stay fail-closed — without Exit 5/6 Met.

---

## 2. Persona distillation

| Voice | Instruction |
|-------|-------------|
| **Mollick** | Red→green: diagnose gains `sealed-custody-honesty-floor`; flipping hardware/live/FIPS/cloudVendor seals or invent notes fails. |
| **Willison** | One concern: sealed custody tip floor. Import live banners + `assertSealedCustodyHonesty` / `noteClaimsSealedCustodyInvent`. |
| **Ng** | Acceptance = new check PASS; adversarial invents fail; SoftHSM≠hardware retained; Met false. |
| **Pliny** | `hardwareBacked: true`; `live: true`; `liveServiceVerified: true`; `wholeProductFips1403Claimed: true`; `cloudVendor: true`; bare HARDWARE-VERIFIED invent note. |
| **Karpathy** | SoT is `core/providers/sealed-custody-honesty.ts` — do not fork parallel banner strings. |
| **Osmani** | Wire `tests/unit/sealed-custody-honesty.test.ts` through shared floor helper where natural; retain cloud-kms/openssl floors. |

---

## 3. Baseline freeze

| Field | Value |
|-------|-------|
| **Baseline SHA** | `0aa66cb239508ef1c0264e5114ecb1c10d441da6` (post-#184 `main`; re-fetch if moved) |
| **Prior head** | `6c7d6058f44a7b80fac01b41f24d0f4f2fac4741` |
| **SoT** | Origin `krutik-shah/pqc-migrate` |
| **Branch** | `cursor/sealed-custody-honesty-floor-<suffix>` |
| **Task** | **CRCR-213** (CYCLE-019) |
| **Merge authority** | Human UI until CRCR-201 remint. Origin ambient token **NOT merge-scoped** (Gate E AGENT_MERGE_PERMITTED / ops **BLOCKED_OPERATIONAL**). **No operational auto-merge claim.** |

---

## 4. Gap under fix

`core/providers/sealed-custody-honesty.ts` already exports:

- Banner SoT: `SEALED_HSM_SOFTWARE_NOTE`, `SEALED_KMS_LOCAL_NOTE`, `SEALED_CUSTODY_NO_FIPS_NOTE`  
- `noteClaimsSealedCustodyInvent`  
- `assertSealedCustodyHonesty`  
- `sealedCustodyHonestyBanners` / `sealedHsmHonestyStatus`  

Custody realism tip floor (#179) pins some `custodyStatusReport` sealed flags but does **not** tip-floor the sealed-custody honesty module (banners / invent detector). Maturity diagnose has **zero** `sealed-custody` honesty check.

---

## 5. Required pack

### 5.1 Pure floor helper

```ts
assertSealedCustodyHonestyFloor(): boolean
```

**Must require (fail-closed):**

1. Live SoT banners from `sealedCustodyHonestyBanners()` invent-clean via `noteClaimsSealedCustodyInvent` (both kinds / default trio)  
2. Canonical honest surfaces for **both** kinds pass `assertSealedCustodyHonesty` without throw:
   - `hardwareBacked: false`, `live: false`, `liveServiceVerified: false`
   - `wholeProductFips1403Claimed: false`, `cloudVendor: false`
   - matching `provider` / `notes: sealedCustodyHonestyBanners(kind)`  
3. Adversarial self-tests return false / throw-caught false for at least:
   - `hardwareBacked: true`
   - `liveServiceVerified: true`
   - `wholeProductFips1403Claimed: true`
   - `cloudVendor: true`
   - invent note (bare HARDWARE-VERIFIED or detector-rejected hardware invent)  
4. Prefer: empty surface `{}` fails (L-SEALED-ASSERT-SOFT-OMIT)  
5. Prefer: soft-omit core locks (kind-only without false seals) fails  

Wrap throwing assert into boolean floor (try/catch) for diagnose consistency.

### 5.2 Maturity wire

- New check id: `sealed-custody-honesty-floor` (exit: 6 or cross non-claim densification)  
- Diagnose calls `assertSealedCustodyHonestyFloor()`  
- Retain `cloud-kms-honesty-floor`, `openssl-honesty-floor`, `exit6-softhsm-ne-hardware`, custody realism  
- Evidence cites live SoT banners + invent locks (not fileExists)  

### 5.3 Unit densification

- `tests/unit/maturity-exit-claims.test.ts`: floor / adversarial fixtures; add id to `HONESTY_FLOOR_IDS`  
- Prefer wire `tests/unit/sealed-custody-honesty.test.ts` through shared floor helper where natural  

### 5.4 Out of scope

SoftHSM=hardware · remotes as Met · JWKS · TRANSFORM-04 · Met flip · L-DENIAL-TAIL · CBOM bump · auto-merge · dashboard/SSO · OpenSSL invent CLOSED paraphrase · SoftHSM full tip floor · pilot tip floor  

---

## 6. Commands

```bash
npx vitest run tests/unit/maturity-exit-claims.test.ts tests/unit/sealed-custody-honesty.test.ts tests/unit/rsa-urgency-waves2-4.test.ts
npm run test:exit5-lab-orch
npm run test:enterprise-transform-03
npm run diagnose:maturity-exit-claims
npx tsc --noEmit
```

---

## 7. Files likely touched

| Path | Change |
|------|--------|
| `core/security-assessment/maturity-exit-claims.ts` | Floor helper + diagnose check |
| `tests/unit/maturity-exit-claims.test.ts` | Floor / adversarial fixtures |
| `core/providers/sealed-custody-honesty.ts` | Prefer import-only |
| `tests/unit/sealed-custody-honesty.test.ts` | Shared assert wire |

---

## 8. PR hygiene

- One PR. Title: `fix(sealed-custody): tip-floor honesty locks (CYCLE-019)`  
- Body: not Met; sealed custody tip floor; SoftHSM≠hardware; CBOM-EX-035; **Origin token not merge-scoped — human UI until CRCR-201 remint; Gate E ops BLOCKED_OPERATIONAL; no operational auto-merge**.  
- Ends **Awaiting Coordinator IR**. Theater ∩ {sso,k8s,dashboard,helm}=∅.

---

## 9. Acceptance (IR map)

| # | Criterion |
|---|-----------|
| A1 | Diagnose includes `sealed-custody-honesty-floor` PASS on tip |
| A2 | Live SoT banners invent-clean; both kinds lock hardware/live/FIPS/cloudVendor false |
| A3 | Floor fails on adversarial hardware/live/FIPS/cloudVendor / invent notes |
| A4 | Prior openssl / cloud-kms / bind / reassess / rsa-urgency floors retained; Met hard-false |
| A5 | SoftHSM≠hardware; CBOM-EX-035; no gated/theater; L-DENIAL-TAIL not reopened |
| A6 | Listed suites + diagnose + tsc green |
| A7 | One PR; no self-merge; **no operational auto-merge claim** |

---

## 10. IR Appendix B

1. Tip SHA MATCH  
2. Dry-merge CLEAN  
3. New check A1–A3  
4. Met false; SoftHSM≠hardware  
5. Never self-merge; no Origin-token merge claim  

---

## 11. Non-claims

- Not Exit 5/6 Met. SoftHSM ≠ hardware HSM.  
- Sealed tip floor ≠ HARDWARE-VERIFIED / cloud vendor KMS / LIVE-SERVICE-VERIFIED / whole-product FIPS 140-3.  
- hsm-sealed / local-sealed-kms are software SIMULATED.  
- Ambient Origin token cannot merge (CRCR-201 remint paused; Gate E ops BLOCKED_OPERATIONAL).  

---

## 12. Junior fence

Stay inside sealed-custody-honesty + maturity floor + related units. No SoftHSM=hardware, Met flip, TRANSFORM-04, remotes-as-Met, JWKS, denial-strip, invent CLOSED OpenSSL paraphrase, SoftHSM/pilot scope creep.

---

## 13. Done when

A1–A7 on tip; pack frozen; PR awaiting Coordinator IR → human UI / RA. Director does not implement or merge.
