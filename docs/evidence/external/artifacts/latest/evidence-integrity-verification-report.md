# Evidence integrity verification report

- Verification ID: 0a7b1923-5856-4619-97dd-ef6e105a97bb
- Verified at: 2026-11-30T07:54:06.378Z
- Verifier role: **independent-verifier** (pid 86671)
- Clean environment: true
- Platform: linux/x64 Node v22.23.4
- OpenSSL CLI: OpenSSL 3.0.13 30 Jan 2024 (Library: OpenSSL 3.0.13 30 Jan 2024)
- Invocation: clean-environment independent-evidence-verify.ts pid=86671
- Overall: **PASS**
- Content SHA-256 (canonical): `3da9fbd95d91d8fc19e72baeaa5d2da575851ca863851a384141b8d4e46fad45`

## Provenance

```json
{
  "checked": true,
  "generatorRoleIsTestRunner": true,
  "verifierRoleIsIndependent": true,
  "packageVersionPinned010": true,
  "commitRecorded": true,
  "contentHashesBindArtifacts": true
}
```

## Checks

| ID | Status | Detail |
|----|--------|--------|
| cross-provider-report-exists | pass | /agent/repos/tmp-5c1981dfdb3b4697/docs/evidence/external/artifacts/latest/cross-provider-interoperability-report.json |
| execution-attestation-exists | pass | /agent/repos/tmp-5c1981dfdb3b4697/docs/evidence/external/artifacts/latest/provider-execution-attestation.json |
| cross-provider-no-secrets | pass | clean |
| cross-provider-content-hash | pass | canonicalContentSha256 ok (cf641f76f0c74877) [scope=canonical-json-excluding-digests] |
| cross-provider-kind | pass | cross-provider-interoperability-report |
| cross-provider-generator-role | pass | test-runner |
| cross-provider-no-independent-hybrid-claim | pass | false |
| attestation-no-secrets | pass | clean |
| attestation-content-hash | pass | canonicalContentSha256 ok (99626a1f7d66db63) [scope=canonical-json-excluding-digests] |
| attestation-detection-vs-execution | pass | lifecycle=not_detected; executed=false |
| attestation-detected-not-executed | pass | ok |
| run-id-consistency | pass | 92bcd1f7-7064-459e-bcad-5469857abf82 |
| secrets-scan:REPORT.md | pass | clean |
| secrets-scan:artifact-hashes.json | pass | clean |
| secrets-scan:compatibility-matrix.json | pass | clean |
| secrets-scan:cross-provider-interoperability-report.json | pass | clean |
| secrets-scan:cross-provider-interoperability-report.md | pass | clean |
| secrets-scan:manifest.json | pass | clean |
| secrets-scan:openssl-oqs.json | pass | clean |
| secrets-scan:provider-execution-attestation.json | pass | clean |
| secrets-scan:provider-execution-attestation.md | pass | clean |
| secrets-scan:provider-inventory.json | pass | clean |
| secrets-scan:results.json | pass | clean |
| manifest-no-secrets | pass | clean |
| manifest-hash-conventions | pass | {"algorithm":"SHA-256","manifestArtifactHashesScope":"raw-file","reportContentSha256Scope":"canonical-json-excluding-digests","note":"Do not compare raw-file digests to contentSha256; scopes differ by design."} |
| manifest-run-id-vs-cross | pass | 92bcd1f7-7064-459e-bcad-5469857abf82 |
| manifest-hash:provider-inventory.json | pass | 1eb7585cea063a76 [scope=raw-file] |
| manifest-hash:compatibility-matrix.json | pass | 991a274002afe550 [scope=raw-file] |
| manifest-hash:results.json | pass | 36c36fc0ab0612e0 [scope=raw-file] |
| manifest-hash:openssl-oqs.json | pass | 6f5f000228f4f0d7 [scope=raw-file] |
| manifest-hash:cross-provider-interoperability-report.json | pass | e4152dea798e3c6d [scope=raw-file] |
| manifest-hash:provider-execution-attestation.json | pass | 2147719996c40b19 [scope=raw-file] |
| reexecution-positive-12 | pass | 12/12 positive (need ≥12); ids=kem-ML-KEM-512-noble-mlkem-forward,kem-ML-KEM-512-mlkem-noble-reverse,kem-ML-KEM-768-noble-mlkem-forward,kem-ML-KEM-768-mlkem-noble-reverse,kem-ML-KEM-1024-noble-mlkem-forward,kem-ML-KEM-1024-mlkem-noble-reverse,sig-ML-DSA-44-noble-mldsa-forward,sig-ML-DSA-44-mldsa-noble-reverse,sig-ML-DSA-65-noble-mldsa-forward,sig-ML-DSA-65-mldsa-noble-reverse,sig-ML-DSA-87-noble-mldsa-forward,sig-ML-DSA-87-mldsa-noble-reverse |
| reexecution-negative-7 | pass | 7/7 negative (need ≥7); ids=neg-truncated-ciphertext:input_rejected->input_rejected,neg-tampered-signature:verification_false->verification_false,neg-unsupported-parameter-set:unsupported->unsupported,neg-incorrect-algorithm-id:unsupported->unsupported,neg-missing-oqs-module:not_detected->not_detected,neg-invalid-public-key-encoding:input_rejected->input_rejected,neg-provider-algorithm-mismatch:unsupported->unsupported |
| reexecution-hybrid-3 | pass | core 3/3 (need ≥3); allHybrid=4/4 |
| tamper-content-hash-detect | pass | tampered cross-provider report rejected: canonical mismatch declared=cf641f76f0c74877 expected=7001a36da7775398 metaOk=true |
| stale-run-id-detect | pass | stale runId substitution changes canonical digest and mismatches subject |
| missing-artifact-detect | pass | missing attestation fixture correctly absent |
| execution-reprobe-match | pass | claimed=not_detected/false; observed=not_detected/false |
| provenance-checked | pass | {"checked":true,"generatorRoleIsTestRunner":true,"verifierRoleIsIndependent":true,"packageVersionPinned010":true,"commitRecorded":true,"contentHashesBindArtifacts":true} |

## Re-execution

- Positive (12): true (12)
- Negative: true
- Hybrid: true

- [positive] kem-ML-KEM-512-noble-mlkem-forward: claimed=passed observed=passed match=true
- [positive] kem-ML-KEM-512-mlkem-noble-reverse: claimed=passed observed=passed match=true
- [positive] kem-ML-KEM-768-noble-mlkem-forward: claimed=passed observed=passed match=true
- [positive] kem-ML-KEM-768-mlkem-noble-reverse: claimed=passed observed=passed match=true
- [positive] kem-ML-KEM-1024-noble-mlkem-forward: claimed=passed observed=passed match=true
- [positive] kem-ML-KEM-1024-mlkem-noble-reverse: claimed=passed observed=passed match=true
- [positive] sig-ML-DSA-44-noble-mldsa-forward: claimed=passed observed=passed match=true
- [positive] sig-ML-DSA-44-mldsa-noble-reverse: claimed=passed observed=passed match=true
- [positive] sig-ML-DSA-65-noble-mldsa-forward: claimed=passed observed=passed match=true
- [positive] sig-ML-DSA-65-mldsa-noble-reverse: claimed=passed observed=passed match=true
- [positive] sig-ML-DSA-87-noble-mldsa-forward: claimed=passed observed=passed match=true
- [positive] sig-ML-DSA-87-mldsa-noble-reverse: claimed=passed observed=passed match=true
- [hybrid] hybrid-combiner-vectors: claimed=passed observed=passed match=true
- [hybrid] hybrid-encrypt-prefer-modes: claimed=passed observed=passed match=true
- [hybrid] hybrid-cross-provider-not-claimed: claimed=unsupported observed=unsupported match=true
- [hybrid] hybrid-malformed-reject: claimed=input_rejected observed=input_rejected match=true
- [negative] neg-truncated-ciphertext: claimed=input_rejected observed=input_rejected match=true
- [negative] neg-tampered-signature: claimed=verification_false observed=verification_false match=true
- [negative] neg-unsupported-parameter-set: claimed=unsupported observed=unsupported match=true
- [negative] neg-incorrect-algorithm-id: claimed=unsupported observed=unsupported match=true
- [negative] neg-missing-oqs-module: claimed=not_detected observed=not_detected match=true
- [negative] neg-invalid-public-key-encoding: claimed=input_rejected observed=input_rejected match=true
- [negative] neg-provider-algorithm-mismatch: claimed=unsupported observed=unsupported match=true

## Execution re-probe

```json
{
  "performed": true,
  "claimedLifecycle": "not_detected",
  "observedLifecycle": "not_detected",
  "claimedExecuted": false,
  "observedExecuted": false,
  "match": true
}
```


## Assurance boundary (do not weaken)

> This package provides locally reproducible cryptographic interoperability and execution evidence. It is not third-party certification, independent organizational attestation, or proof of FIPS 140-3 validation.
