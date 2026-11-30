# PQC Migrate — Progress so far & path to enterprise use

**As of:** 2026-11-30  
**Package version:** `0.1.0` (intentionally pinned)  
**Phase:** Enterprise Pilot Readiness  
**Suite:** ≥157 tests; four progressive gates green  

---

## Bottom line

| Question | Answer |
|----------|--------|
| Ready for **unrestricted production / “enterprise certified”?** | **No FIPS/lab certification** — and we do not claim that. |
| Ready for **production-usable custody** (AWS KMS / vendor PKCS#11)? | **Yes, when configured** — `PQC_PRODUCTION=1` + AWS KMS (or vendor module); see `docs/production-custody.md`. |
| Ready for a **controlled design-partner pilot?** | **Yes — CONDITIONAL ACCEPT** on the reference estate. |
| How far along the enterprise path? | Roughly **~75–80%** of a honest “enterprise usable” bar once AWS credentials + soak are in place; certification remains separate. |

Enterprise *use* here means: an org can deploy locally, assess a representative estate, get an evidence-backed hybrid→pure-PQ plan, and operate without false security claims — **not** that live AWS KMS, vendor HSM, or FIPS whole-product certification are done.

---

## What we have shipped (progress so far)

### Foundation (0.1.0 core)

- Discover → assess → plan → (non-destructive) migrate simulation → validate → audit  
- ML-KEM / ML-DSA / hybrid crypto with self-tests + KATs  
- Enterprise dashboard + CLI (`pqc-migrate`)  
- Docker / Compose / Kubernetes templates (non-root, read-only root FS)  
- Local-first: works without a vendor control plane  

### Enterprise Pilot Readiness

- Reproducible install smoke + deploy validate + pilot validate  
- Representative `examples/enterprise-estate` demo path  
- Pilot acceptance report: **CONDITIONAL ACCEPT** / reference estate **PASSED**  
- Design-partner invite pack ready (human step still open)  

### RSA urgency Waves 1–4

1. Operator `baseline` / `elevated` / `emergency` posture (no false “RSA broken today” claims)  
2. Pure-PQ destination (ML-KEM-768 + ML-DSA-65 + AES-256-GCM; hybrid **transition-only**)  
3. Historical break-glass playbook in docs + report appendix  
4. Custody honesty: SoftHSM = software fixture; cloud path = `scaffolded-mock` only  

### Security & quality hardening

- CI scanner matrix: coverage, SCA (OSV), SAST (CodeQL + Semgrep), secrets, Trivy IaC/vuln, ZAP DAST  
- SoftHSM2 **required** in `gate-hsm-kms` CI (`PQC_REQUIRE_SOFTHSM=1`) — L-HSM-04 **mitigated**  
- Fuzz corpus: hybrid + PEM/DER/TLS (`npm run test:fuzz`)  
- TLS endpoint audit: broader cipher dictionary + ALPN/SNI matrices  
- Optional OpenSSL PQ interop cell (soft-skips without OQS)  

---

## How far to enterprise use (honest ladder)

```
[████████████████░░░░░░░░]  Pilot-ready
                           │
                           ├─ You are here: controlled design-partner pilots
                           │
                           ├─ Next: one live design partner + feedback
                           │
                           ├─ Then: live cloud KMS soak → custody 0.2.0-cloud
                           │        (and/or vendor PKCS#11 → 0.2.0-pkcs11)
                           │
                           └─ Later: platform 0.2.0 / 1.0.0 (SSO, RBAC, runbooks)
                                      + external attestation — production decisions
```

| Stage | Status | What “done” means |
|-------|--------|-------------------|
| **A. Foundation product** | **Done** | Discover/assess/plan under v0.1.0 |
| **B. Pilot readiness** | **Done (engineering)** | Estate demo + acceptance artifact + invite pack |
| **C. First design partner** | **Open (human)** | One org runs authorized non-prod mirror |
| **D. Enterprise custody** | **Adapter-ready** | SoftHSM fixture + AWS KMS live wrap path; promote `0.2.0-cloud` after soak |
| **E. Runtime visibility product** | **Alpha** | Maps-based runtime; TLS audit improved; not full tracer |
| **F. Production enterprise** | **Not started as claim** | IdP/RBAC, soak, external pen-test/lab — roadmap 0.2→1.0 |

---

## Gate scoreboard (enterprise-relevant)

| Track | Product | Blocks platform 0.x? | Today | Blocks “enterprise custody done”? |
|-------|---------|----------------------|-------|-------------------------------------|
| 1 PQC correctness | core crypto | Yes | Partial (core locked; OpenSSL PQ optional) | No |
| 2 Runtime visibility | `0.1.0-alpha` | No | Alpha | Yes if you need live process tracing |
| 3 Key custody | `0.1.0-software-sealed+pkcs11-softhsm` | No | Software + SoftHSM fixture | **Yes** until `0.2.0-cloud` or `0.2.0-pkcs11` |
| 4 Security assurance | honesty/evidence | Yes | Partial (no third-party cert) | Yes for regulated “certified” language |

---

## What enterprise buyers can do **now**

- Install on Node 20/22/24 or containers; run local-first  
- Assess a **non-production** estate mirror with optional elevated RSA posture  
- Get pure-PQ destination planning + break-glass historical guidance  
- Export evidence without shipping private keys to a SaaS plane  
- Trust SoftHSM / sealed adapters as **lab fixtures**, not hardware HSM proof  

## What they **cannot** claim yet

- Live AWS/GCP/Azure KMS or vendor HSM validation  
- Whole-product FIPS 140-3  
- Production cutover / auto certificate replacement  
- “Runtime discovery complete” or “quantum-safe deployment certified”  
- Scanner-green = production-ready  

---

## Shortest path from here to broader enterprise use

1. Add AWS KMS values in Cursor secrets (`PQC_CLOUD_KMS_*`) — or rely on CI LocalStack soak  
2. `npm run cloud-kms:soak-evidence` → promote GATE to `0.2.0-cloud`  
3. Run with `PQC_PRODUCTION=1` + `npm run custody:production-check`  
4. Invite one design partner ([`design-partner-invite.md`](./design-partner-invite.md))  
5. Platform **0.2.0** / **1.0.0** for SSO/RBAC + external attestation  

Companions: [`production-custody.md`](./production-custody.md) · [`enterprise-pilot-acceptance.md`](./enterprise-pilot-acceptance.md) · [`../LIMITATIONS.md`](../LIMITATIONS.md) · [`../ROADMAP.md`](../ROADMAP.md)
