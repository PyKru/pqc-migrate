# SEM-01 / SEM-02 Independent Re-verification

**Verdict:** `SEM_INDEPENDENTLY_VERIFIED`
**Reviewed commit:** `d14df37e4d07cf405b93dc99a1b1ca7240583839`
**Package:** 0.1.0
**Finished:** 2026-11-30T17:56:40.634Z

## Summary

PASS=12 FAIL=0 PARTIAL=0 TOTAL=12

| ID | Result | Title |
|----|--------|-------|
| SEM-IND-01 | **PASS** | Hybrid negotiated KEX with RSA certificate |
| SEM-IND-02 | **PASS** | Classical negotiated KEX with RSA certificate |
| SEM-IND-03 | **PASS** | Hybrid offered but classical selected |
| SEM-IND-04 | **PASS** | Hybrid offered with incomplete handshake |
| SEM-IND-05 | **PASS** | Certificate-only evidence (no selected group) |
| SEM-IND-06 | **PASS** | Conflicting observations surfaced |
| SEM-IND-07 | **PASS** | Stale/conflicting merge — no silent overwrite |
| SEM-IND-08 | **PASS** | CBOM semantic preservation |
| SEM-IND-09 | **PASS** | Intelligence matches correct cryptographic dimension |
| SEM-IND-10 | **PASS** | Suricata adapter preserves SEM separation |
| SEM-IND-11 | **PASS** | Offered hybrid does not satisfy hybrid finding via default tokens |
| SEM-IND-12 | **PASS** | Selected group without established handshake → no negotiated KEX |

### SEM-IND-01 — PASS
- Expected: negotiatedKeyExchange hybrid/PQC; certificatePublicKeyAlgorithm RSA; algorithm≠RSA; quantum follows KEX
- Actual: alg=X25519+ML-KEM; kex=X25519+ML-KEM; certPk=rsaEncryption; family=ML-KEM; q=QUANTUM_RESISTANT
- Evidence: runDiscovery inventory fields after Zeek ingest

### SEM-IND-02 — PASS
- Expected: Classical KEX recorded; RSA cert separate; no RSA key-exchange inference
- Actual: alg=x25519; kex=x25519; certPk=rsaEncryption
- Evidence: TLS 1.2 ECDHE + rsaEncryption certificate

### SEM-IND-03 — PASS
- Expected: Offers retained; selected classical; no negotiated hybrid/PQC claim
- Actual: offers=["x25519","X25519MLKEM768","secp256r1"]; selected=x25519; kex=x25519
- Evidence: adapter advertisedKeyExchangeGroups + inventory offeredKeyExchangeGroups

### SEM-IND-04 — PASS
- Expected: Offers only; selected/negotiated unknown; incomplete; no PQC-negotiated claim
- Actual: offers=["x25519","X25519MLKEM768"]; kex=undefined; hs=incomplete; q=UNKNOWN
- Evidence: established=false, empty cipher → incomplete

### SEM-IND-05 — PASS
- Expected: Cert PK/sig recorded; negotiated KEX unknown; no invented KEX from cipher
- Actual: kex=undefined; selected=undefined; certPk=rsaEncryption; meaning=certificate-public-key
- Evidence: TLS 1.3 cipher without curve

### SEM-IND-06 — PASS
- Expected: conflicts[] non-empty for differing KEX/cert PK; no silent single-value collapse without record
- Actual: conflicts=["algorithm: \"x25519\" vs \"X25519+ML-KEM\"","negotiatedKeyExchange: \"x25519\" vs \"X25519+ML-KEM\"","selectedKeyExchangeGroup: \"x25519\" vs \"X25519MLKEM768\"","certificatePublicKeyAlgorithm: \"rsaEncryption\" vs \"id-ecPublicKey\""]; kex=x25519; certPk=rsaEncryption
- Evidence: deduplicateAssets SCALAR_CONFLICT_KEYS

### SEM-IND-07 — PASS
- Expected: First-established scalar retained; conflict recorded for differing newer value
- Actual: kex=x25519; conflicts=["algorithm: \"x25519\" vs \"X25519+ML-KEM\"","negotiatedKeyExchange: \"x25519\" vs \"X25519+ML-KEM\"","certificatePublicKeyAlgorithm: \"rsaEncryption\" vs \"id-ecPublicKey\""]
- Evidence: identity.ts fill-missing + SCALAR_CONFLICT_KEYS (no recency winner)

### SEM-IND-08 — PASS
- Expected: negotiatedKeyExchange hybrid; publicKey/certificatePublicKeyAlgorithm RSA; offers present; no KEX in publicKeyAlgorithm
- Actual: kex=X25519+ML-KEM; cert=rsaEncryption; offers=x25519,X25519MLKEM768; meaning=negotiated-key-exchange
- Evidence: discoveryInventoryToCbom properties

### SEM-IND-09 — PASS
- Expected: Hybrid↔KEX hit; RSA↔cert PK hit; RSA↔KEX miss
- Actual: hybridHits=1; rsaCertHits=1; rsaKexHits=0
- Evidence: inventoryProperty scoping in intelligence/match.ts

### SEM-IND-10 — PASS
- Expected: Same SEM-01/02 semantics on Suricata EVE as Zeek
- Actual: kex=X25519+ML-KEM; certPk=rsaEncryption; offers=["x25519","X25519MLKEM768"]
- Evidence: suricata.ts extractOfferedGroupsFromRecord + to-observations

### SEM-IND-11 — PASS
- Expected: No hybrid match when only offers contain ML-KEM and selected is classical
- Actual: kex=x25519; offers=["X25519MLKEM768","x25519"]; hits=0
- Evidence: assetAlgoTokens excludes offeredKeyExchangeGroups

### SEM-IND-12 — PASS
- Expected: selected may be present; negotiatedKeyExchange remains unset unless established
- Actual: hs=failed; selected=X25519MLKEM768; kex=undefined; assetHs=failed
- Evidence: to-observations requires handshakeStatus===established
