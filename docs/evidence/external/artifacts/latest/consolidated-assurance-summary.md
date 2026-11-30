# Consolidated assurance summary

- Summary ID: d4c8c64f-23be-4738-a6cb-b75092ac751a
- Created: 2026-11-30T07:54:25.139Z
- Package: 0.1.0
- Commit: 4cb5ef56fa181a22b0a4acd5871576c60538983b
- Overall: **PASS**
- Content SHA-256 (canonical): `701eac8d6087589dddc0b651e6ec09796060b47386f648483ee3b3af898f581b`

## Assurance boundary (do not weaken)

> This package provides locally reproducible cryptographic interoperability and execution evidence. It is not third-party certification, independent organizational attestation, or proof of FIPS 140-3 validation.

The evidence demonstrates that the recorded tests were executed and independently re-verified within the documented environment. It does not establish certification, regulatory approval, or an external organization's endorsement.

- Third-party certification: **no**
- Independent organizational attestation: **no**
- Regulatory approval: **no**
- FIPS 140-3 validation proof: **no**
- Locally reproducible evidence: **yes**

## Hybrid claim discipline

- Self-provider protocol validation present: true
- Combiner-vector validation present: true
- Hybrid malformed rejection present: true
- Independent hybrid interop claimed: **false**
- Note: Self-provider hybrid protocol validation is not independent cross-provider hybrid interoperability.

## Referenced artifacts

| Artifact | Present | contentSha256 |
|----------|---------|---------------|
| cross-provider-interoperability-report | true | `cf641f76f0c74877` |
| provider-execution-attestation | true | `99626a1f7d66db63` |
| evidence-integrity-verification-report | true | `3da9fbd95d91d8fc` |

## Acceptance criteria

| ID | Status | Criterion | Evidence | Verification records |
|----|--------|-----------|----------|----------------------|
| AC-01 | pass | All 12 positive interoperability tests reproduced | 12/12 positive cells matched on re-execution | reexecution-positive-12; reexec:kem-ML-KEM-512-noble-mlkem-forward; reexec:kem-ML-KEM-512-mlkem-noble-reverse; reexec:kem-ML-KEM-768-noble-mlkem-forward; reexec:kem-ML-KEM-768-mlkem-noble-reverse; reexec:kem-ML-KEM-1024-noble-mlkem-forward; reexec:kem-ML-KEM-1024-mlkem-noble-reverse; reexec:sig-ML-DSA-44-noble-mldsa-forward; reexec:sig-ML-DSA-44-mldsa-noble-reverse; reexec:sig-ML-DSA-65-noble-mldsa-forward; reexec:sig-ML-DSA-65-mldsa-noble-reverse; reexec:sig-ML-DSA-87-noble-mldsa-forward; reexec:sig-ML-DSA-87-mldsa-noble-reverse |
| AC-02 | pass | Negative interoperability tests reproduced (7) | negative re-exec matched=7/7 | reexecution-negative-7; reexec:neg-truncated-ciphertext:input_rejected->input_rejected; reexec:neg-tampered-signature:verification_false->verification_false; reexec:neg-unsupported-parameter-set:unsupported->unsupported; reexec:neg-incorrect-algorithm-id:unsupported->unsupported; reexec:neg-missing-oqs-module:not_detected->not_detected; reexec:neg-invalid-public-key-encoding:input_rejected->input_rejected; reexec:neg-provider-algorithm-mismatch:unsupported->unsupported |
| AC-03 | pass | Hybrid tests reproduced (3 core; no independent hybrid claim) | core hybrid matched=3/3; independentHybridInteropClaimed=false | reexecution-hybrid-3; reexec:hybrid-combiner-vectors; reexec:hybrid-encrypt-prefer-modes; reexec:hybrid-malformed-reject; claim:independentHybridInteropClaimed=false; hybridKind:hybrid-combiner-vectors:combiner-vector-validation:claimsIndependent=false; hybridKind:hybrid-encrypt-prefer-modes:self-provider-protocol-validation:claimsIndependent=false; hybridKind:hybrid-cross-provider-not-claimed:cross-provider-hybrid-interoperability:claimsIndependent=false; hybridKind:hybrid-malformed-reject:hybrid-malformed-input-rejection:claimsIndependent=false |
| AC-04 | pass | Evidence tampering detected | tamper-content-hash-detect:pass | tamper-content-hash-detect:pass:tampered cross-provider report rejected: canonical mismatch declared=cf641f76f0c74877 expected=7001a36da7775398 metaOk=true |
| AC-05 | pass | Missing artifacts detected | missing-artifact-detect:pass | missing-artifact-detect:pass:missing attestation fixture correctly absent |
| AC-06 | pass | Verification performed in a clean second environment | role=independent-verifier; cleanEnvironment=true; invocation=clean-environment independent-evidence-verify.ts pid=86671 | verifier.role=independent-verifier; verifier.cleanEnvironment=true; verifier.invocation=clean-environment independent-evidence-verify.ts pid=86671; verifier.pid=86671; /agent/repos/tmp-5c1981dfdb3b4697/docs/evidence/external/artifacts/latest/evidence-integrity-verification-report.json |
| AC-07 | pass | Evidence provenance independently checked | {"checked":true,"generatorRoleIsTestRunner":true,"verifierRoleIsIndependent":true,"packageVersionPinned010":true,"commitRecorded":true,"contentHashesBindArtifacts":true} | check:provenance-checked; provenance.checked=true; provenance.generatorRoleIsTestRunner=true; provenance.verifierRoleIsIndependent=true; provenance.packageVersionPinned010=true; provenance.commitRecorded=true; provenance.contentHashesBindArtifacts=true |
| AC-08 | pass | No secrets exposed (every evidence artifact scanned) | secret scans=14 | cross-provider-no-secrets:pass; attestation-no-secrets:pass; secrets-scan:REPORT.md:pass; secrets-scan:artifact-hashes.json:pass; secrets-scan:compatibility-matrix.json:pass; secrets-scan:cross-provider-interoperability-report.json:pass; secrets-scan:cross-provider-interoperability-report.md:pass; secrets-scan:manifest.json:pass; secrets-scan:openssl-oqs.json:pass; secrets-scan:provider-execution-attestation.json:pass; secrets-scan:provider-execution-attestation.md:pass; secrets-scan:provider-inventory.json:pass; secrets-scan:results.json:pass; manifest-no-secrets:pass |
| AC-09 | pass | All four existing gates remain green | gates-status.json present beside artifacts | /agent/repos/tmp-5c1981dfdb3b4697/docs/evidence/external/artifacts/latest/gates-status.json |
| AC-10 | pass | Version remains v0.1.0 until the release decision | package.json version=0.1.0 | package.json:version=0.1.0; cross.generator.packageVersion=0.1.0 |
| AC-11 | pass | Provider execution re-probed by independent verifier | {"performed":true,"claimedLifecycle":"not_detected","observedLifecycle":"not_detected","claimedExecuted":false,"observedExecuted":false,"match":true} | execution-reprobe-match:pass:claimed=not_detected/false; observed=not_detected/false; reprobe.claimed=not_detected; reprobe.observed=not_detected |
