---
name: cri-cloud-kms-honesty-floor-01
description: >
  CYCLE-017 — Tip-floor Cloud KMS honesty after #182.
  Pin mock≠live, LocalStack≠prod AWS, liveServiceVerified=false, gatePromoted=false,
  wholeProductFips1403Claimed=false, and note invent detectors into maturity.
  Not Met. SoftHSM≠hardware. No operational auto-merge.
---

# CRI-CLOUD-KMS-HONESTY-FLOOR-01

**Cycle:** CYCLE-017 (post-#182 tip `eedbf66d11b263ba2f8078cdfa4f814ddb925818`)  
**Kind:** Honesty densification / Exit 5–6 maturity-gap — **Cloud KMS honesty tip floor**  
**Not:** Exit 5/6 Met · SoftHSM=hardware · remotes/live TLS as Met · JWKS P3 · invent reopen · READY · GATE 0.2.0-cloud promotion · LIVE-SERVICE-VERIFIED invent · whole-product FIPS invent · A/B · auto prod replace · SSO/K8s/dashboard · TRANSFORM-04 · CBOM bump · diagnose mission-label Met theater · Met denial-strip (**L-DENIAL-TAIL** defer) · **operational auto-merge**  
**Predecessor locks retained:** #167–#182 invent / Met docs-clean / rsa-urgency Waves 2–4 / reassess evidence / bind local-first / SoftHSM invent / custody realism (partial cloud seals)  

---

## 0. Why this mission (Director score)

| Axis | Score | Rationale |
|------|------:|-----------|
| S Safety / honesty | 5 | Cloud KMS is the enterprise mock≠live / LocalStack≠prod / no GATE promote / no LIVE-SERVICE-VERIFIED / no FIPS whole-product surface — rich SoT exists; **maturity has zero Cloud KMS tip floor** |
| P Precision | 5 | Custody floor pins some `custody.cloudKms` seals but not SoT banners / `noteClaimsCloudKmsInvent` / live assertCloudKmsHonesty |
| D Densification | 5 | Closes #179 IR `liveServiceVerified` residual at the Cloud KMS honesty SoT (broader than custody micro-pin) |
| E Evidence | 5 | `assertCloudKmsHonesty` + invent detector + banner constants already exist |
| L Leverage | 5 | Reuse live SoT; no parallel honesty fork |
| M Maturity-gap | 5 | Total gap in diagnose |
| I Feasibility | 5 | Pure surface + banners — no AWS I/O |
| V Verifiability | 5 | Vitest + diagnose |
| **Weighted** | **5.00** | `0.20·5+0.20·5+0.15·5+0.15·5+0.10·5+0.10·5+0.05·5+0.05·5` |

**Why this beats alternatives**

| Alternative | Why not |
|-------------|---------|
| Pilot lab≠cutover tip floor | Valid; narrower than Cloud KMS invent surface |
| Lab orch scenario beyond fileExists | Presence already paired with Met-invent docs clean |
| OpenSSL honesty tip floor | Similar pattern; Cloud KMS is higher enterprise leverage + closes custody residual |
| **L-DENIAL-TAIL** | Micro-strip; fail-closed |
| TRANSFORM-04 / JWKS / Met / invent reopen / SoftHSM=hardware | Forbidden |

---

## 1. North star (one sentence)

Machine-lock Cloud KMS honesty in the maturity tip floor: mock≠live, LocalStack≠customer AWS, `liveServiceVerified=false`, `gatePromoted=false`, `wholeProductFips1403Claimed=false`, and note invent detectors stay fail-closed — without Exit 5/6 Met or GATE promotion.

---

## 2. Persona distillation

| Voice | Instruction |
|-------|-------------|
| **Mollick** | Red→green: diagnose gains `cloud-kms-honesty-floor`; flipping LIVE/GATE/FIPS seals or invent notes fails. |
| **Willison** | One concern: Cloud KMS tip floor. Import live banners + `assertCloudKmsHonesty` / `noteClaimsCloudKmsInvent`. |
| **Ng** | Acceptance = new check PASS; adversarial invents fail; SoftHSM≠hardware retained; Met false. |
| **Pliny** | `liveServiceVerified: true`; `gatePromoted: true`; `wholeProductFips1403Claimed: true`; mock `live: true`; bare `LIVE-SERVICE-VERIFIED` note; LocalStack-as-prod invent. |
| **Karpathy** | SoT is `core/providers/cloud-kms-honesty.ts` — do not fork parallel banner strings. |
| **Osmani** | Wire existing cloud-kms honesty units through shared floor helper where natural; retain custody floor. |

---

## 3. Baseline freeze

| Field | Value |
|-------|-------|
| **Baseline SHA** | `eedbf66d11b263ba2f8078cdfa4f814ddb925818` (post-#182 `main`; re-fetch if moved) |
| **Prior head** | `32aa71cdc89379c705fa8cf8c7e8173ccf1b8c23` |
| **SoT** | Origin `krutik-shah/pqc-migrate` |
| **Branch** | `cursor/cloud-kms-honesty-floor-<suffix>` |
| **Task** | **CRCR-211** |
| **Merge authority** | Human UI until CRCR-201 remint. Origin ambient token **NOT merge-scoped**. **No operational auto-merge claim.** |

---

## 4. Gap under fix

`core/providers/cloud-kms-honesty.ts` already exports:

- Banner SoT: `CLOUD_KMS_MOCK_NOT_LIVE_NOTE`, `CLOUD_KMS_LOCALSTACK_NOT_PROD_NOTE`, `CLOUD_KMS_NO_FIPS_WHOLE_PRODUCT_NOTE`  
- `noteClaimsCloudKmsInvent`  
- `assertCloudKmsHonesty` (throws on invent-true seals / invent notes)  
- `cloudKmsHonestyBanners`  

Custody realism tip floor (#179) pins some `custodyStatusReport().cloudKms` flags but does **not** tip-floor the Cloud KMS honesty module itself (banners / invent detector / mock≠live semantics). Maturity diagnose has **zero** `cloud-kms` honesty check — a tip can gut invent detectors and still pass.

---

## 5. Required pack

### 5.1 Pure floor helper

```ts
assertCloudKmsHonestyFloor(): boolean
```

**Must require (fail-closed):**

1. Live SoT banners are non-empty strings and each `noteClaimsCloudKmsInvent(banner) === false`  
2. Canonical honest mock surface passes `assertCloudKmsHonesty` without throw, e.g.:
   - `backend: "mock"`, `live: false`, `promotionEligible: false`
   - `gatePromoted: false`, `wholeProductFips1403Claimed: false`, `liveServiceVerified: false`
   - `notes: cloudKmsHonestyBanners({ backend: "mock" })` (or explicit SoT banner trio)  
3. Adversarial self-tests return false / throw-caught false for at least:
   - `liveServiceVerified: true`
   - `gatePromoted: true`
   - `wholeProductFips1403Claimed: true`
   - mock + `live: true`
   - note invent: bare `LIVE-SERVICE-VERIFIED` (without claim-local not)  
4. Prefer: empty surface `{}` fails (L-CLOUD-KMS-ASSERT-SOFT-OMIT)  
5. Prefer: soft-omit core locks (omit `liveServiceVerified`) fails  
6. Do **not** claim GATE promotion / live AWS as Met evidence  

Wrap throwing `assertCloudKmsHonesty` into boolean floor (try/catch) for diagnose consistency with other floors.

### 5.2 Maturity wire

- New check id: `cloud-kms-honesty-floor` (exit: 6 or cross non-claim densification)  
- Diagnose calls `assertCloudKmsHonestyFloor()`  
- Retain `exit6-softhsm-ne-hardware` + `rsa-urgency-custody-realism-honesty`  
- Evidence cites live SoT banners + invent locks (not fileExists)  

### 5.3 Unit densification

- `tests/unit/maturity-exit-claims.test.ts`: floor / adversarial fixtures; add id to `HONESTY_FLOOR_IDS` if that list remains the tip-floor registry  
- Prefer wire existing cloud-kms honesty unit tests through shared floor helper where natural  

### 5.4 Out of scope

Promoting GATE 0.2.0-cloud · SoftHSM=hardware · remotes as Met · JWKS · TRANSFORM-04 · Met flip · L-DENIAL-TAIL · CBOM bump · auto-merge · dashboard/SSO · live AWS soak theater · openssl honesty floor (next candidate) · pilot tip floor  

---

## 6. Commands

```bash
npx vitest run tests/unit/maturity-exit-claims.test.ts tests/unit/rsa-urgency-waves2-4.test.ts
# plus any existing cloud-kms honesty unit path if present, e.g.:
# npx vitest run tests/unit/providers/cloud-kms-honesty*.test.ts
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
| `core/providers/cloud-kms-honesty.ts` | Prefer import-only |
| Existing cloud-kms honesty unit (if any) | Shared assert wire |

---

## 8. PR hygiene

- One PR. Title: `fix(cloud-kms): tip-floor honesty locks (CYCLE-017)`  
- Body: not Met; Cloud KMS tip floor; SoftHSM≠hardware; CBOM-EX-035; **Origin token not merge-scoped — human UI until CRCR-201 remint; no operational auto-merge**.  
- Ends **Awaiting Coordinator IR**. Theater ∩ {sso,k8s,dashboard,helm}=∅.

---

## 9. Acceptance (IR map)

| # | Criterion |
|---|-----------|
| A1 | Diagnose includes `cloud-kms-honesty-floor` PASS on tip |
| A2 | Live SoT banners invent-clean; canonical mock surface locks LIVE/GATE/FIPS false |
| A3 | Floor fails on adversarial LIVE/GATE/FIPS / mock-live / invent notes |
| A4 | Prior bind / reassess / rsa-urgency / SoftHSM floors retained; Met hard-false |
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
- Cloud KMS tip floor ≠ GATE 0.2.0-cloud promotion / LIVE-SERVICE-VERIFIED / whole-product FIPS 140-3.  
- cloud-kms-mock ≠ live; LocalStack ≠ customer AWS compliance.  
- Ambient Origin token cannot merge (CRCR-201 remint paused).  

---

## 12. Junior fence

Stay inside cloud-kms-honesty + maturity floor + related units. No SoftHSM=hardware, Met flip, TRANSFORM-04, remotes-as-Met, JWKS, denial-strip, GATE promotion theater, openssl/pilot scope creep.

---

## 13. Done when

A1–A7 on tip; pack frozen; PR awaiting Coordinator IR → human UI / RA. Director does not implement or merge.
