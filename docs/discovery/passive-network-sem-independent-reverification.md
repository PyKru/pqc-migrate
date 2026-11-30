# Passive TLS — Independent SEM-01 / SEM-02 Re-verification

**Review mode:** Adversarial verification only (no SEM remediation during this pass).  
**Verdict:** `SEM_INDEPENDENTLY_VERIFIED`  
**Reviewed commit (tip):** `d14df37e4d07cf405b93dc99a1b1ca7240583839`  
**Code remediation commit:** `26279adf0b460a16c1f5a69fbc2aaa6170183d91`  
**Package version:** `0.1.0`  
**Node:** observed via local `npm` / `vitest` on review host  

This review addresses **only** SEM-01 (offered vs selected groups) and SEM-02 (certificate public key vs negotiated key exchange). It does **not** re-open the full passive-network acceptance matrix as a new overall product verdict. Historical independent review finding PASS-ADV-15 (post-import artifact re-hash) is **out of SEM scope** and is tracked as a separate assurance property — see [`passive-network-evidence-integrity.md`](./passive-network-evidence-integrity.md). Do not treat this SEM verdict as verification of artifact integrity.

## Phase 0 — Freeze & baseline reproduction

| Check | Result |
|-------|--------|
| Branch | `main` |
| Tip SHA | `d14df37e4d07cf405b93dc99a1b1ca7240583839` |
| Package | **0.1.0** |
| `npm run test:passive-network` | **28/28** |
| SEM-REG-01..20 | **20/20** |
| `npm run test:discovery` | **48/48** |
| `npm run test:intelligence` | **13/13** |
| `npm test` | **304/304** |
| Working tree | Unrelated dirty files under `docs/evidence/external/` and `migration-readiness/` (not part of SEM review surface) |

## Challenge matrix (independent probes)

Probe script: `scripts/passive-network-sem-independent-reverification.ts`  
Evidence: `docs/evidence/discovery/passive-network-sem-reverification/`

| ID | Challenge | Result |
|----|-----------|--------|
| SEM-IND-01 | Hybrid negotiated KEX + RSA certificate | **PASS** |
| SEM-IND-02 | Classical negotiated KEX + RSA certificate | **PASS** |
| SEM-IND-03 | Hybrid offered, classical selected | **PASS** |
| SEM-IND-04 | Hybrid offered, incomplete handshake | **PASS** |
| SEM-IND-05 | Certificate-only (TLS 1.3 cipher, no group) | **PASS** |
| SEM-IND-06 | Conflicting observations | **PASS** |
| SEM-IND-07 | Stale/conflicting merge (no silent overwrite) | **PASS** |
| SEM-IND-08 | CBOM semantic preservation | **PASS** |
| SEM-IND-09 | Intelligence dimension matching | **PASS** |
| SEM-IND-10 | Suricata cross-adapter SEM separation | **PASS** |
| SEM-IND-11 | Offered hybrid ≠ default hybrid finding match | **PASS** |
| SEM-IND-12 | Selected group without established handshake → no negotiated KEX | **PASS** |

**Independent SEM probe:** PASS=12 FAIL=0 PARTIAL=0

### Broader historical probe (context only)

`npm run review:passive-network` (at SEM review time): PASS-ADV-05 **PASS**, PASS-REV-ALG-01 **PASS**; PASS-ADV-15 was still **FAIL** then (artifact re-hash — not SEM). Later integrity work is separately documented.

## Answers to SEM decision questions

1. **Hybrid KEX vs RSA cert?** Separated — `negotiatedKeyExchange=X25519+ML-KEM`, `certificatePublicKeyAlgorithm=rsaEncryption`, posture/family follow KEX.
2. **Classical KEX vs RSA cert?** Classical KEX retained; no RSA key-exchange inference.
3. **Offer hybrid / select classical?** Offers visible; selected classical; no negotiated hybrid claim.
4. **Incomplete + offers?** Offers retained; negotiated unknown; `handshakeCompleteness=incomplete`; not QUANTUM_RESISTANT.
5. **Certificate-only?** KEX unknown; algorithmMeaning=`certificate-public-key`.
6. **Conflicts / stale?** `conflicts[]` populated; established scalars not silently overwritten by later conflicting values.
7. **CBOM?** Distinct `pqcmigrate:negotiatedKeyExchange` vs cert PK properties; offers exported; publicKeyAlgorithm is cert PK.
8. **Intelligence?** `inventoryProperty` scopes matches; offered groups excluded from default tokens.
9. **Downstream survival?** Verified through Zeek + Suricata adapters → observations → inventory merge → CBOM → intelligence match.
10. **Regression / baseline?** SEM-REG 20/20 and full suite 304/304 reproduced by this review.

## Residual limitations (non-blocking for SEM verdict)

- Merge records conflicts but does not elect a recency winner (SEM-IND-07 documents the conservative behavior).
- Findings **without** `inventoryProperty` may still match an asset on either KEX or cert PK tokens by design; dimension discipline requires setting `inventoryProperty`.
- PASS-ADV-15 (post-import re-hash) and other non-SEM PARTIALs from the broader matrix remain open.
- This verdict is **SEM-scoped**. It is not a production-readiness or full passive-network certification claim.

## Verdict

**`SEM_INDEPENDENTLY_VERIFIED`**

SEM-01 and SEM-02 semantic separations survive adversarial fixtures and the required downstream transformations on commit `d14df37e4d07cf405b93dc99a1b1ca7240583839`.

## Related documents

- Historical review: [`passive-network-independent-review.md`](./passive-network-independent-review.md) (verdict preserved as `READY_AFTER_REMEDIATION`)
- Implementation remediation: [`passive-network-semantic-remediation.md`](./passive-network-semantic-remediation.md)
- Semantics model: [`passive-network-cryptographic-semantics.md`](./passive-network-cryptographic-semantics.md)
