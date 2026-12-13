---
name: cri-openssl-honesty-floor-01
description: >
  CYCLE-018 — Tip-floor OpenSSL honesty after #183.
  Pin classical≠PQ-exec, detect≠execute, fips1403ModuleValidated=false,
  oqsDetectionChangesDispatch=false, wholeProductFips1403Claimed=false,
  and note invent detectors into maturity. Not Met. SoftHSM≠hardware.
  No operational auto-merge.
---

# CRI-OPENSSL-HONESTY-FLOOR-01

**Cycle:** CYCLE-018 (post-#183 tip `aec19028eab351197c1445762f371def118c9e06`)  
**Kind:** Honesty densification / Exit 5–6 maturity-gap — **OpenSSL honesty tip floor**  
**Not:** Exit 5/6 Met · SoftHSM=hardware · remotes/live TLS as Met · JWKS P3 · invent reopen · READY · OpenSSL-as-default-PQ-exec · FIPS 140-3 module invent · whole-product FIPS invent · oqsDetectionChangesDispatch invent · A/B · auto prod replace · SSO/K8s/dashboard · TRANSFORM-04 · CBOM bump · diagnose mission-label Met theater · Met denial-strip (**L-DENIAL-TAIL** defer) · **operational auto-merge**  
**Predecessor locks retained:** #167–#183 invent / Met docs-clean / rsa-urgency Waves 2–4 / reassess / bind / cloud-kms honesty / SoftHSM invent  

---

## 0. Why this mission (Director score)

| Axis | Score | Rationale |
|------|------:|-----------|
| S Safety / honesty | 5 | OpenSSL classical probe / OQS detect must not invent PQ-exec / FIPS module / whole-product FIPS — rich SoT exists; **maturity has zero OpenSSL tip floor** |
| P Precision | 5 | Operators conflate OpenSSL presence with PQ execution and FIPS validation |
| D Densification | 5 | Completes provider-honesty tip-floor pair after Cloud KMS (#183) |
| E Evidence | 5 | Banners + `noteClaimsOpenSslInvent` + `assertOpenSslHonesty` already exist |
| L Leverage | 5 | Reuse live SoT; mirror Cloud KMS floor pattern |
| M Maturity-gap | 5 | Total gap in diagnose |
| I Feasibility | 5 | Pure surface + banners — no OpenSSL binary I/O required |
| V Verifiability | 5 | Vitest + diagnose |
| **Weighted** | **5.00** | `0.20·5+0.20·5+0.15·5+0.15·5+0.10·5+0.10·5+0.05·5+0.05·5` |

**Why this beats alternatives**

| Alternative | Why not |
|-------------|---------|
| Pilot lab≠cutover tip floor | Valid runner-up; narrower than OpenSSL invent surface |
| Cloud KMS LocalStack/FIPS note densify | Micro #183 IR residual |
| Lab orch scenario densify | Small |
| **L-DENIAL-TAIL** | Micro-strip; fail-closed |
| TRANSFORM-04 / JWKS / Met / invent reopen / SoftHSM=hardware | Forbidden |

---

## 1. North star (one sentence)

Machine-lock OpenSSL honesty in the maturity tip floor: classical≠PQ execution, OQS detect≠dispatch, `fips1403ModuleValidated=false`, `oqsDetectionChangesDispatch=false`, `wholeProductFips1403Claimed=false`, and note invent detectors stay fail-closed — without Exit 5/6 Met.

---

## 2. Persona distillation

| Voice | Instruction |
|-------|-------------|
| **Mollick** | Red→green: diagnose gains `openssl-honesty-floor`; flipping FIPS/dispatch/PQ-exec seals or invent notes fails. |
| **Willison** | One concern: OpenSSL tip floor. Import live banners + `assertOpenSslHonesty` / `noteClaimsOpenSslInvent`. |
| **Ng** | Acceptance = new check PASS; adversarial invents fail; SoftHSM≠hardware retained; Met false. |
| **Pliny** | `fips1403ModuleValidated: true`; `oqsDetectionChangesDispatch: true`; `wholeProductFips1403Claimed: true`; `executedThroughOpenSsl: true` without opt-in; invent note “OpenSSL executes ML-KEM”. |
| **Karpathy** | SoT is `core/providers/openssl-honesty.ts` — do not fork parallel banner strings. |
| **Osmani** | Wire existing openssl honesty units through shared floor helper where natural; retain cloud-kms floor. |

---

## 3. Baseline freeze

| Field | Value |
|-------|-------|
| **Baseline SHA** | `aec19028eab351197c1445762f371def118c9e06` (post-#183 `main`; re-fetch if moved) |
| **Prior head** | `92802db168861dcd9cd8101f53054dfbae4db633` |
| **SoT** | Origin `krutik-shah/pqc-migrate` |
| **Branch** | `cursor/openssl-honesty-floor-<suffix>` |
| **Task** | **CRCR-212** |
| **Merge authority** | Human UI until CRCR-201 remint. Origin ambient token **NOT merge-scoped**. **No operational auto-merge claim.** |

---

## 4. Gap under fix

`core/providers/openssl-honesty.ts` already exports:

- Banner SoT: `OPENSSL_CLASSICAL_NOT_PQC_NOTE`, `OPENSSL_DETECT_NOT_EXECUTE_NOTE`, `OPENSSL_NOBLE_ALIAS_NOT_FIPS_NOTE`, `OPENSSL_PQ_EXEC_OPT_IN_NOTE`  
- `noteClaimsOpenSslInvent`  
- `assertOpenSslHonesty`  
- `openSslHonestyBanners`  

Maturity diagnose has **zero** OpenSSL honesty tip floor after Cloud KMS was floored — a tip can gut invent detectors and still pass.

---

## 5. Required pack

### 5.1 Pure floor helper

```ts
assertOpenSslHonestyFloor(): boolean
```

**Must require (fail-closed):**

1. Live SoT banners from `openSslHonestyBanners()` are non-empty and each `noteClaimsOpenSslInvent(banner) === false`  
2. Canonical honest probe surface passes `assertOpenSslHonesty` without throw, e.g.:
   - `fips1403ModuleValidated: false`
   - `oqsDetectionChangesDispatch: false`
   - `wholeProductFips1403Claimed: false`
   - `executedThroughOpenSsl: false` (or omit) / `openSslPqExecOptIn: false` (or omit)
   - Prefer `pqcBackend` = live `ACTIVE_PQC_EXECUTION_BACKEND` when asserting backend pin
   - `notes: openSslHonestyBanners()`  
3. Adversarial self-tests return false / throw-caught false for at least:
   - `fips1403ModuleValidated: true`
   - `oqsDetectionChangesDispatch: true`
   - `wholeProductFips1403Claimed: true`
   - `executedThroughOpenSsl: true` without opt-in
   - note invent (e.g. bare OpenSSL-executes-ML-KEM / FIPS-module invent paraphrase that `noteClaimsOpenSslInvent` rejects)  
4. Prefer: empty surface `{}` fails (L-OPENSSL-ASSERT-SOFT-OMIT)  
5. Do **not** treat opt-in env as Met / default PQ-exec  

Wrap throwing `assertOpenSslHonesty` into boolean floor (try/catch) for diagnose consistency.

### 5.2 Maturity wire

- New check id: `openssl-honesty-floor` (exit: 6 or cross non-claim densification)  
- Diagnose calls `assertOpenSslHonestyFloor()`  
- Retain `cloud-kms-honesty-floor` + SoftHSM invent  
- Evidence cites live SoT banners + invent locks (not fileExists)  

### 5.3 Unit densification

- `tests/unit/maturity-exit-claims.test.ts`: floor / adversarial fixtures; add id to `HONESTY_FLOOR_IDS`  
- Prefer wire existing openssl honesty unit tests through shared floor helper where natural  

### 5.4 Out of scope

Default OpenSSL PQ-exec · SoftHSM=hardware · remotes as Met · JWKS · TRANSFORM-04 · Met flip · L-DENIAL-TAIL · CBOM bump · auto-merge · dashboard/SSO · Cloud KMS note micro-densify · pilot tip floor  

---

## 6. Commands

```bash
npx vitest run tests/unit/maturity-exit-claims.test.ts tests/unit/rsa-urgency-waves2-4.test.ts
# plus any existing openssl honesty unit path if present, e.g.:
# npx vitest run tests/unit/openssl-honesty*.test.ts tests/unit/providers/openssl*.test.ts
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
| `core/providers/openssl-honesty.ts` | Prefer import-only |
| Existing openssl honesty unit (if any) | Shared assert wire |

---

## 8. PR hygiene

- One PR. Title: `fix(openssl): tip-floor honesty locks (CYCLE-018)`  
- Body: not Met; OpenSSL tip floor; SoftHSM≠hardware; CBOM-EX-035; **Origin token not merge-scoped — human UI until CRCR-201 remint; no operational auto-merge**.  
- Ends **Awaiting Coordinator IR**. Theater ∩ {sso,k8s,dashboard,helm}=∅.

---

## 9. Acceptance (IR map)

| # | Criterion |
|---|-----------|
| A1 | Diagnose includes `openssl-honesty-floor` PASS on tip |
| A2 | Live SoT banners invent-clean; canonical surface locks FIPS module / oqs dispatch / whole-product FIPS false |
| A3 | Floor fails on adversarial FIPS/dispatch/PQ-exec / invent notes |
| A4 | Prior cloud-kms / bind / reassess / rsa-urgency floors retained; Met hard-false |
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
- OpenSSL tip floor ≠ default PQ execution through OpenSSL / FIPS 140-3 module validation / whole-product FIPS.  
- OQS detection ≠ execution; noble-fips-algorithms ≠ FIPS module.  
- Ambient Origin token cannot merge (CRCR-201 remint paused).  

---

## 12. Junior fence

Stay inside openssl-honesty + maturity floor + related units. No SoftHSM=hardware, Met flip, TRANSFORM-04, remotes-as-Met, JWKS, denial-strip, Cloud KMS micro-residuals, pilot scope creep.

---

## 13. Done when

A1–A7 on tip; pack frozen; PR awaiting Coordinator IR → human UI / RA. Director does not implement or merge.
