# Operational PQC migration readiness demonstration

![RSA/ECDH application → PQC migration](../../media/rsa-ecdh-pqc-migration-architecture.png)

- Demo ID: 30990d9a-c149-45b9-b2b4-0dbaee75798c
- Created: 2026-11-30T08:12:21.721Z
- Package: 0.1.0
- Commit: 4fb4e1ed65680b953a0373540a31701208e3d7dd
- Estate: `/agent/repos/tmp-5c1981dfdb3b4697/examples/migration-demo-app`
- Overall: **PASS**

> This package provides locally reproducible cryptographic interoperability and execution evidence. It is not third-party certification, independent organizational attestation, or proof of FIPS 140-3 validation.

## Architecture layers

### Legacy application — RSA / ECDH / ECDSA

- Estate examples/migration-demo-app
- RSA dependencies: 4 (summary rsaCount=4)
- ECC/ECDH-like dependencies: 7 (summary eccCount=5)

### PQC migration layer — inventory · policy · provider selection

- Inventory assets assessed: 12
- Active provider: noble-post-quantum
- Silent downgrade allowed: false

### Classical | Post-quantum — ML-KEM / ML-DSA

- Classical rsa-legacy: ok
- Hybrid hybrid-dual: ok
- Post-quantum pq-only: ok

### Migration evidence — compatibility · policy · rollback · audit

- Steps recorded: 22
- Operation evidence entries: 1
- Policy audit events: 2

## Five readiness areas

### migration-inventory — **pass**

| Step | Status | Detail |
|------|--------|--------|
| inv-discover-estate | pass | dependencies=12; rsa=4; eccLike=7; rsaCount=4; eccCount=5 |
| inv-assessment-score | pass | organizationScore=47; assets=12 |

### hybrid-transition — **pass**

| Step | Status | Detail |
|------|--------|--------|
| hybrid-phase-rsa-legacy | pass | encrypt=true; decrypt=true |
| hybrid-phase-hybrid-dual | pass | encrypt=true; decrypt=true |
| hybrid-phase-pq-primary | pass | encrypt=true; decrypt=true |
| hybrid-phase-pq-only | pass | encrypt=true; decrypt=true |
| hybrid-no-silent-downgrade | pass | Refusing downgrade ML-KEM-768 → RSA-OAEP-SHA256. Enable allowExplicitDowngrade, allowlist the pair, and supply a reason. |
| hybrid-emergency-downgrade-refused | pass | Emergency posture refuses downgrade ML-KEM-768 → RSA-OAEP-SHA256 without an audited reason prefixed "emergency-audit:". Silent downgrades are never allowed. |
| hybrid-exclusive-paths | pass | rsaPath=true; pqPath=true |

### key-lifecycle — **pass**

| Step | Status | Detail |
|------|--------|--------|
| life-generate | pass | provider=noble-post-quantum; kem=ML-KEM-768; keyringId=cd7744f6-8833-44e9-9751-7e48f9dd6419 |
| life-rotate-rewrap | pass | job=completed; newKeyringDistinct=true |
| life-retire-pq-only | pass | unauthorizedBlocked=true; authorized=completed |
| life-backup-recovery | pass | matchesCheckpoint=true; phase=rsa-legacy |

### protocol-interoperability — **pass**

| Step | Status | Detail |
|------|--------|--------|
| proto-app-envelope-modes | pass | simulateNewWrite round-trips for rsa-legacy, hybrid-dual, pq-only |
| proto-dual-sign | pass | rsa=true; mldsa=true |
| proto-hybrid-kem-session | pass | shared secrets agree |
| proto-provider-selection | pass | active=noble-post-quantum; available=noble-post-quantum,openssl-provider,hsm-sealed,local-sealed-kms |

### failure-recovery — **pass**

| Step | Status | Detail |
|------|--------|--------|
| fail-unsupported-alias | pass | Refusing downgrade ML-KEM-768 → Kyber768. Enable allowExplicitDowngrade, allowlist the pair, and supply a reason. |
| fail-malformed-envelope | pass | decrypt threw as expected |
| fail-optional-provider-outage | pass | default remains noble; oqsListed=true |
| fail-rollback-downgrade-attempt | pass | Refusing downgrade ML-DSA-65 → RSA-PSS-SHA256. Enable allowExplicitDowngrade, allowlist the pair, and supply a reason. |
| fail-authorized-rollback | pass | recoveredFrom=legacy-rsa; matches=true |

## Summary

```json
{
  "passed": 22,
  "failed": 0,
  "skipped": 0,
  "silentDowngradePrevented": true,
  "classicalCompatible": true,
  "pqOperational": true,
  "hybridOperational": true,
  "rollbackVerified": true
}
```
