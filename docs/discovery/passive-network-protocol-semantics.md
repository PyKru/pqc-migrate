# Independent review: passive TLS protocol semantics

**Commit:** `482f113`  
*(Implementation companion: `passive-tls-protocol-semantics.md` — this file is the adversarial assessment.)*

## TLS 1.3 cipher suites — VERIFIED

Probe `PASS-ADV-04`: `TLS_AES_128_GCM_SHA256` without curve → `selectedKeyExchangeGroup` undefined + limitation string. **Pass.**

## Offered vs negotiated groups — PARTIAL

Probe `PASS-ADV-05`: with `curve=x25519` and hypothetical `client_supported_groups` including ML-KEM hybrid, adapter:

- Correctly keeps selected group classical when `curve` is classical.
- Does **not** record offered PQC groups (`advertisedKeyExchangeGroups` always empty).

**Finding PN-IND-SEM-01 (High) — historical independent review:** Offered-versus-negotiated capability was not implemented at review time. **Remediation:** offered groups are now modeled separately from selected/negotiated KEX (see `passive-network-semantic-remediation.md`). Independent re-verification still required.

## Incomplete handshake — PARTIAL

`PASS-ADV-06`: `established:false` / history incomplete still yields `cryptographicEvidence=true` when version is present and creates an inventory TLS asset (lower confidence). Better than claiming “established,” but not “offer-only.”

## Signature algorithms — PARTIAL

Model fields exist for preferences vs selected scheme vs cert PK vs cert signature, but Zeek mapping collapses opaque `sigalg`/`signature_algorithm` into `selectedSignatureScheme` and never fills `clientSignaturePreferences`.

## Hybrid / PQC interpretation

- Selected group strings containing ML-KEM/Kyber drive hybrid/PQC notes in `to-observations.ts` — appropriate **only if** the field is truly selected.
- **Finding PN-IND-SEM-02 (High) — historical:** `algorithm = certificatePublicKeyAlgorithm || kex.algorithm || …` caused hybrid KEX + RSA cert to surface as `rsaEncryption` (`PASS-REV-ALG-01` FAIL at review). **Remediation:** negotiated KEX and certificate PK are separate fields; posture/classification prefer KEX when established. Independent re-verification still required.

## Never-infer rules — VERIFIED for listed negatives

Port, JA3/JA4, TLS 1.3 cipher alone, dependency/source comments: not used by this collector to invent PQC negotiation.
