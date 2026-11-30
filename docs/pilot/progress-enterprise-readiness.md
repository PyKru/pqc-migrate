# PQC Migrate — Progress so far & path to enterprise use

**As of:** 2026-11-30 (evidence refresh)  
**Package version:** `0.1.0` (intentionally pinned)  
**Phase:** Enterprise Pilot Readiness  
**Suite:** **199** tests exact (floor ≥157); four progressive gates green  
**Evidence SoT:** [`../evidence/REGISTER.md`](../evidence/REGISTER.md) · Provider SoT: [`../migration/provider-compatibility.md`](../migration/provider-compatibility.md) · Handoff: [`evidence-integrity-verification.md`](./evidence-integrity-verification.md)  

---

## Non-negotiable honesty invariants

These claims are **never** allowed to blur in docs, UI, or marketing:

1. **SoftHSM is not a physical HSM.** It is a software PKCS#11 fixture for labs/CI.  
2. **A mock cloud KMS adapter is not a live cloud integration.** `cloud-kms-mock` stays `live: false` until a real AWS/LocalStack soak is recorded.  
3. **Test-vector / self-test / KAT success is not FIPS validation.** Passing gates proves engineering correctness checks — not whole-product FIPS 140-3 or lab certification.

---

## Bottom line (qualitative)

| Question | Answer |
|----------|--------|
| Ready for **unrestricted production / “enterprise certified”?** | **No** — FIPS/lab certification is not claimed. |
| Ready for **production-usable custody** when AWS KMS or vendor PKCS#11 is configured? | **Adapter-ready** — see [`production-custody.md`](./production-custody.md); soak + `PQC_PRODUCTION=1` still required for promotion language. |
| Ready for a **controlled design-partner pilot?** | **Yes — CONDITIONAL ACCEPT** on the reference estate. |

**How far along?** We do **not** use a numeric “percent ready.” Readiness is the stage table below: engineering is **pilot-ready**; custody is **adapter-ready** (not GATE-promoted `0.2.0-cloud` until soak evidence lands); certification remains **not claimed**.

Enterprise *use* here means: deploy locally, gain **visibility** into cryptographic exposure, produce an evidence-backed hybrid→pure-PQ **migration plan**, and operate without false security claims — not “replace RSA overnight” or “RSA-2048 is obsolete today.”

**Next major achievement:** an organization independently evaluating PQC Migrate in a controlled design-partner pilot — not another engineering feature milestone.

---

## What we have shipped (progress so far)

### Foundation (0.1.0 core)

- Discover → assess → plan → (non-destructive) migrate simulation → validate → audit  
- ML-KEM / ML-DSA / hybrid crypto with self-tests + KATs (**≠ FIPS validation**)  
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
4. Custody honesty: SoftHSM = software fixture; mock cloud ≠ live; AWS KMS wrap path adapter-ready  

### Security & quality hardening

- CI scanner matrix: coverage, SCA, SAST, secrets, Trivy, ZAP DAST  
- SoftHSM2 required in `gate-hsm-kms` CI as a **fixture** — never marketed as hardware  
- Fuzz corpus + TLS ALPN/SNI matrices  
- Optional OpenSSL PQ interop cell (soft-skips without OQS)  

---

## Readiness stages (qualitative ladder)

| Stage | Status | What “done” means |
|-------|--------|-------------------|
| **A. Foundation product** | **Done** | Discover/assess/plan under v0.1.0 |
| **B. Pilot readiness** | **Done (engineering)** | Estate demo + acceptance artifact + invite pack |
| **C. First design partner** | **Open (human)** | One org runs authorized non-prod mirror |
| **D. Enterprise custody** | **Adapter-ready** | SoftHSM fixture + AWS KMS live wrap path; mock remains mock; promote `0.2.0-cloud` only after soak |
| **E. Runtime visibility product** | **Alpha** | Maps-based runtime; TLS audit improved; not full tracer |
| **F. Certified / regulated production language** | **Not claimed** | External lab/pen-test + operator attestation — never inferred from KATs |

```
Foundation ──▶ Pilot-ready ──▶ Design partner ──▶ Custody soak (0.2.0-cloud)
                                      │
                                      └──▶ Platform 0.2 / 1.0 + external attestation
```

---

## Gate scoreboard

| Track | Product | Blocks platform 0.x? | Today |
|-------|---------|----------------------|-------|
| 1 PQC correctness | core crypto | Yes | Partial (vectors locked; ≠ FIPS) |
| 2 Runtime visibility | `0.1.0-alpha` | No | Alpha |
| 3 Key custody | `…+pkcs11-softhsm+cloud-kms` | No | Adapter-ready; SoftHSM = fixture; mock ≠ live |
| 4 Security assurance | honesty/evidence | Yes | Partial (no third-party cert) |

---

## What enterprise buyers can do **now**

- Install on Node 20/22/24 or containers; run local-first ([`install.md`](../getting-started/install.md))  
- Assess a **non-production** estate mirror with optional elevated RSA posture  
- Get pure-PQ destination planning + break-glass historical guidance  
- Export evidence without shipping private keys to a SaaS plane  
- Configure AWS KMS wrap when credentials exist — without calling mock “live”  

## What they **cannot** claim yet

- SoftHSM = hardware HSM  
- `cloud-kms-mock` = live AWS/GCP/Azure  
- Self-tests / KATs / scanners = FIPS 140-3 or production certification  
- Production cutover / auto certificate replacement  

---

## Shortest path from here

1. **Invite one design partner** for independent evaluation ([`design-partner-invite.md`](./design-partner-invite.md) + [`design-partner-evaluation-checklist.md`](./design-partner-evaluation-checklist.md)) — the primary next achievement  
2. Partner reproduces [`reference-estate-demo.md`](./reference-estate-demo.md) then their authorized non-prod mirror  
3. Optional later: LocalStack/AWS soak → GATE `0.2.0-cloud` only when `cloud-kms-soak-latest.json` is honest (`live: true`)  
4. Platform **0.2.0** / **1.0.0** only after partner learning — SSO/RBAC + external attestation  
5. Dependabot: Actions checkout/upload-artifact **merged**; TypeScript / `@types/node` / CodeQL majors **deferred** ([`dependabot-review-2026-11-30.md`](./dependabot-review-2026-11-30.md))  

Companions: [`production-custody.md`](./production-custody.md) · [`enterprise-pilot-acceptance.md`](./enterprise-pilot-acceptance.md) · [`../LIMITATIONS.md`](../../LIMITATIONS.md) · [`roadmap.md`](../design/roadmap.md)
