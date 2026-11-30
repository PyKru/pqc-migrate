# Passive-network independent review — summary

## Verdict (historical full-matrix review)

# `READY_AFTER_REMEDIATION`

Core NetFlow/JA3/TLS1.3-cipher negatives and passive-only discovery are independently demonstrated. Material High defects in cryptographic field attribution and incomplete offered-vs-negotiated modeling required fixes and **re-verification**.

Passing unit tests alone was **necessary but not sufficient** at the original review — those suites did not cover ADV-05 offer modeling, ADV-15 mutation, or algorithm-vs-KEX precedence.

## SEM-01 / SEM-02 re-verification (subsequent independent pass)

**Verdict:** `SEM_INDEPENDENTLY_VERIFIED` on tip `d14df37e4d07cf405b93dc99a1b1ca7240583839`  
See [`passive-network-sem-independent-reverification.md`](./passive-network-sem-independent-reverification.md).  

This SEM-scoped verdict does **not** clear non-SEM items (e.g. PASS-ADV-15 artifact re-hash) or constitute a full-matrix `VERIFIED` product claim. The finding catalog below remains the historical record of the original review.

## Finding catalog

### PN-IND-SEM-02 — High — **blocks acceptance**

- **Component:** `to-observations.ts` algorithm selection  
- **Repro:** `PASS-REV-ALG-01` in review probe (RSA cert + `X25519MLKEM768`)  
- **Actual:** `algorithm=rsaEncryption`, family RSA, while KEX meta shows hybrid  
- **Expected:** Cert PK and negotiated KEX are separate inventory dimensions; hybrid/PQC KEX must not be masked by cert PK for posture classification  
- **Impact:** Misleading quantum/migration classification  
- **Remediation:** Store cert PK in dedicated fields only; drive posture/algorithmFamily from selected KEX when present; add regression test  

### PN-IND-SEM-01 — High — **blocks full semantic verification**

- **Component:** Zeek/Suricata normalizer offered groups  
- **Repro:** `PASS-ADV-05` PARTIAL  
- **Actual:** Offers ignored; dead `advertisedKeyExchangeGroups` path  
- **Expected:** Offers recorded as offers; selected group authoritative for negotiation claims  
- **Remediation:** Parse and persist offer lists with provenance `advertised`; never copy offers into `selectedKeyExchangeGroup`  

### PN-IND-EV-01 — Medium — ADV-15 (historical FAIL; remediated separately from SEM)

Original review: no post-import artifact re-hash / mutation detection despite storing `sourceArtifactHash`.  
**Remediation track:** [`passive-network-evidence-integrity.md`](./passive-network-evidence-integrity.md) — manifest + `verifyPassiveArtifactManifest` / inventory verify. SEM verdict does **not** imply this property.

### PN-IND-ID-01 — Medium — ADV-10 PARTIAL

Conflicting sensor scalars not written to `conflicts[]`.

### PN-IND-ZEEK-01 — Medium — ADV-11 PARTIAL

Malformed Zeek JSONL often silently skipped.

### PN-IND-SEM-03 — Medium — ADV-06/07 PARTIAL

Incomplete handshakes become TLS assets; signature preference vs selected scheme under-specified.

### PN-IND-ID-02 — Medium — ADV-17 PARTIAL

No observation-timestamp preference on merge.

## What is verified (do not regress)

- Ordinary NetFlow ≠ TLS crypto asset  
- JA3/JA4-only ≠ negotiated crypto  
- TLS 1.3 cipher ≠ key exchange  
- Symlink / oversized file bounds  
- Passive-only vendor appliance inventory presence  
- Intelligence parameter-set non-implication  

## Recommended next engineering milestone

1. Fix SEM-02 algorithm/KEX/cert separation + quantum classification inputs.  
2. Implement offered-vs-negotiated group modeling (SEM-01) with fixtures for ADV-05.  
3. Add conflict surfacing, Zeek malformed accounting, optional artifact verify helper.  
4. Expand labeled corpus beyond synthetic lab.  
5. Request **independent re-review** against this matrix.

## Reproduce this review

```bash
git rev-parse HEAD   # expect 482f113… at original review
npm run test:passive-network && npm run test:discovery && npm run test:intelligence && npm test
npm run demo:passive-network
npx tsx scripts/passive-network-independent-review-probe.ts
```
