# Reproducible enterprise reference-estate demonstration (v0.1.0)

**Audience:** Independent technical reviewer / design partner  
**Package version:** `0.1.0`  
**Estate:** `examples/enterprise-estate` (synthetic — no customer credentials)  
**Git commit (verified on this write-up):** `160bb48c3067f41ce1067ba869dda32d9517dfe8`  
**Verified environment:** Linux x86_64 · Node.js v22.23.4 · UTC 2026-11-30  

This procedure is **read-only** with respect to production systems: it uses synthetic data and non-destructive defaults. Do not point it at production without written authorization and a non-prod mirror.

Provider truth: [`../migration/provider-compatibility.md`](../migration/provider-compatibility.md).  
Evidence register: [`../evidence/REGISTER.md`](../evidence/REGISTER.md).

---

## Prerequisites

- Node.js 20.19+ / 22.13+ / 24+ matching `package.json` `engines`
- SoftHSM2 available for PKCS#11 tests (CI installs it; local optional for full gate parity)
- No AWS / cloud credentials required for the reference path

---

## Procedure (clean checkout)

```bash
git clone <repo-url> pqc-migrate && cd pqc-migrate
git checkout main   # or the SHA under evaluation
npm ci

npm run install:smoke
# expect: "passed": true

npm run deploy:validate
# expect: docker/compose/kubernetes structural pass

# Optional: regenerate estate fixtures (usually already present)
# npm run estate:generate

npm run pqc -- discover --path ./examples/enterprise-estate
npm run pqc -- assess --path ./examples/enterprise-estate --posture elevated
npm run pqc -- report --path ./examples/enterprise-estate --format html --out /tmp/pqc-enterprise-report.html

npm run estate:assess -- --posture elevated
# writes docs/evidence/enterprise-estate-latest.json

npm run pilot:acceptance-snapshot -- --posture elevated
npm run pilot:validate

npm run test:gates
npm test
npm run test:e2e
npm run test:pkcs11
npm run test:fuzz
npm run evidence
```

Optional live AWS/LocalStack (partner lab only — **skipped** on the maintainer evidence host without credentials):

```bash
# npm run cloud-kms:soak-evidence
npm run cloud-kms:mock-evidence   # always safe; live: false
```

---

## Observed results (this host, 2026-11-30)

| Step | Exit | Result |
|------|------|--------|
| `npm ci` | 0 | Lockfile install |
| `install:smoke` | 0 | passed |
| `deploy:validate` | 0 | docker/compose/k8s true |
| `estate:assess --posture elevated` | 0 | discoveryTotal **45**, organizationScore **64**, maturityLevel **3**, coherent **true** |
| `pilot:acceptance-snapshot` | 0 | baseline org **54** → elevated **64**; waves **4** |
| `pilot:validate` | 0 | passed; discoveryTotal 29 on pilot-estate |
| `npm test` | 0 | **162** passed (30 files) |
| `test:gates` | 0 | pqc 6 · runtime 5 · hsm-kms 6 · security 6 |
| `test:e2e` | 0 | 2 passed |
| `test:pkcs11` | 0 | 2 passed |
| `test:fuzz` | 0 | 6 passed |
| `evidence` | 0 | claims readyForExternalReview **true** |
| `cloud-kms:soak-evidence` | **SKIPPED** | no credentials; soak artifact absent |

### Assessment highlights (enterprise-estate, elevated)

- Coverage flags: RSA-2048/3072/4096, ECC, multi-CA, TLS1.2/1.3, SSH, historical envelopes, SoftHSM hint, mixed deps — all true in evidence JSON  
- Classical dependency count: **33**  
- Certificates: **9** · sequencing waves: **4**  
- Pure-PQ destination: ML-KEM-768 + ML-DSA-65 + AES-256-GCM; hybrid **transition-only**  
- `custodyHardwareBacked`: **false**  
- Posture banner states operator-selected elevated planning — **not** a claim RSA-2048 is classically broken  

### Evidence locations

| Artifact | Path |
|----------|------|
| Estate assessment | `docs/evidence/enterprise-estate-latest.json` |
| Acceptance snapshot | `docs/evidence/pilot-acceptance-snapshot.json` |
| Claims pack | `docs/evidence/claims-latest.json` |
| Mock cloud KMS | `docs/evidence/cloud-kms-mock-latest.json` |
| HTML report (example) | reviewer-chosen `--out` path |

---

## Guardrails

- Synthetic / mirror data only unless partner authorizes a non-prod mirror  
- No private-key collection into reports  
- No unauthorized network scanning  
- No automatic production certificate replacement  
- No destructive migration by default  
- SoftHSM ≠ hardware · mock ≠ live cloud · KATs ≠ FIPS  
