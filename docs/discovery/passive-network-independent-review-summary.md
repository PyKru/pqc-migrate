# Passive-network independent review — summary

## Verdict

# `READY_AFTER_REMEDIATION`

Core NetFlow/JA3/TLS1.3-cipher negatives and passive-only discovery are independently demonstrated. Material High defects in cryptographic field attribution and incomplete offered-vs-negotiated modeling require fixes and **re-verification** before `VERIFIED_WITH_LIMITATIONS` or `VERIFIED`.

Passing `8/8` unit tests and `284/284` full suite is **necessary but not sufficient** — those suites did not cover ADV-05 offer modeling, ADV-15 mutation, or algorithm-vs-KEX precedence.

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

### PN-IND-EV-01 — Medium — ADV-15 FAIL

No post-import artifact re-hash / mutation detection despite storing `sourceArtifactHash`.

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
