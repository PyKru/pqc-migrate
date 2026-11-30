# Enterprise Pilot Acceptance Report

**Product:** PQC Migrate  
**Package version:** `0.1.0`  
**Phase:** Enterprise Pilot Readiness (pilot preparation — not feature development)  
**Reference environment:** `examples/enterprise-estate`  
**Report date:** 2026-11-30 (re-verified same day)  
**Decision:** **CONDITIONAL ACCEPT** for controlled local-first design-partner pilots  
**Reference estate:** **PASSED** — next step is invite **one** carefully selected design partner ([`design-partner-invite.md`](./design-partner-invite.md))

### What success looks like

One reproducible, independently reviewable demonstration — not 500 tests, not 20 CLI commands, not an architectural rewrite. An organization can understand cryptographic exposure and develop a safe, evidence-backed post-quantum migration plan.

This artifact records a complete run of the pilot readiness skill against **one** representative estate. It is intended for first enterprise design partners evaluating whether the existing v0.1.0 product can be **deployed, operated, and trusted** in a lab / non-production mirror.

Companion: [`PHASE-ENTERPRISE-PILOT-READINESS.md`](./PHASE-ENTERPRISE-PILOT-READINESS.md) · [`skills/enterprise-pilot-readiness/SKILL.md`](../skills/enterprise-pilot-readiness/SKILL.md) · [`evidence/pilot-acceptance-snapshot.json`](./evidence/pilot-acceptance-snapshot.json)

---

## 1. Environment description

| Attribute | Value |
|-----------|--------|
| Host OS | Linux x86_64 |
| Node.js | v22.23.4 |
| OpenSSL | 3.0.13 |
| SoftHSM2 | 2.6.1 (software PKCS#11 token) |
| Estate root | `examples/enterprise-estate` (synthetic, authorized, **no private keys**) |
| Network posture | Local-first; no mandatory outbound inventory upload |
| Scope | Discovery, assessment, reporting, recovery drills, SoftHSM classical RSA |

The estate models a multi-tier enterprise: dual-root PKI + intermediate, payment/API/code-signing leaves, TLS 1.2 and 1.3 edges, SSH bastion/internal, DB TDE, backup KEKs, historical RSA envelopes, and SoftHSM fixture notes.

---

## 2. Deployment procedure

Documented reproducible path (executed for this report):

```bash
npm ci --legacy-peer-deps
npm run install:smoke
npm run deploy:validate
npm run estate:assess          # reference estate assessment
npm run pilot:validate         # recovery + audit integrity
npm run test:gates
npm test                       # ≥123 baseline
```

Optional regenerate (public material only):

```bash
npm run estate:generate
```

Container / cluster templates (structurally validated; live cluster not required for this acceptance):

| Artifact | Path |
|----------|------|
| Dockerfile | `deployment/docker/Dockerfile` (Node 22, port **3457**, `legacy-peer-deps`) |
| Compose | `deployment/docker/docker-compose.yml` |
| Kubernetes | `deployment/kubernetes/deployment.yaml` + `pilot-overlay.yaml` |

Install smoke result: **passed** (`productVersion: 0.1.0`).  
Deploy validate result: **passed** (Docker + Compose + Kubernetes contracts).

---

## 3. Software and provider versions

| Component | Version |
|-----------|---------|
| `pqc-migrate` | **0.1.0** |
| `@noble/post-quantum` | 0.7.1 (ML-KEM / ML-DSA) |
| `next` | 16.4.6 (control-plane UI/API) |
| `pkcs11js` | 2.1.7 (SoftHSM integration) |
| `vitest` | 5.1.2 |
| OpenSSL (host) | 3.0.13 |
| SoftHSM2 | 2.6.1 |

Provider honesty for this pilot:

- Default PQC: `@noble/post-quantum`  
- Classical TLS/cert parse: Node/OpenSSL  
- Key custody demo: sealed software HSM/KMS + **SoftHSM software token** (not hardware)  

---

## 4. Test estate inventory

Reference estate regenerated via `scripts/generate-enterprise-estate.ts` (`MANIFEST.json`: `privateKeysCommitted: false`).

| Tier | Contents |
|------|----------|
| `ca/` | Corp Root A, Corp Root B, Intermediate A |
| `certs/` | RSA-2048 payment, RSA-3072 API, RSA-4096 code-sign, ECC P-256 VPN, ECC P-384 IoT, expired RSA-2048 |
| `bad/` | Malformed + truncated PEMs |
| `tls/` | nginx TLS 1.2-only, nginx TLS 1.3, HAProxy mixed |
| `ssh/` | Bastion + internal sshd configs |
| `apps/` + `libraries/` | Mixed crypto dependency hints |
| `databases/` + `backups/` + `cloud/` | TDE, backup KEK, KMS alias shapes |
| `historical/` | RSA-OAEP envelope ciphertext archives (2019 PII, 2020 payment) |
| `hsm/` | SoftHSM PKCS#11 notes + expected capability matrix |

---

## 5. Discovery results

Command: `npm run estate:assess` / deep `discoverCryptoEstate`.

| Metric | Result |
|--------|--------|
| Dependencies discovered | **45** |
| RSA-related signals | **25** |
| ECC signals | **8** |
| TLS hints | **4** |
| High-priority (≥70) | **21** |
| Database encryption | **2** |
| CA infrastructure | **1** |
| Read-only scan | **yes** |

Algorithm mix (selected): RSA-2048 (10), RSA-3072 (6), RSA-4096 (4), ECC/ECDH (6), EC-prime256v1 (1), EC-secp384r1 (1), TLS configuration (4), SSH host config (2), HSM/PKCS#11 references (3), X.509 parse-failed (2).

Certificate inventory: **9** certificates (7 RSA, 2 EC); **1** expiring within 90 days.  
TLS findings: **4** configs; **2** classical-only terminations.  
SSH findings: **2** configs; **1** deprecated host-key signal.  
Encrypted-data assets: **11** total; **8** high/critical HNDL; **6** envelope candidates.

---

## 6. Assessment results

| Metric | Result |
|--------|--------|
| Organization risk score | **54** / 100 (prioritization aid — **not** a security guarantee) |
| Quantum readiness (derived) | **46** |
| Maturity level | **3 — Prepared** |
| Risk distribution | critical 0 · high **6** · medium **24** · low **15** |
| Sequencing waves | **3** |
| Coherent estate coverage flags | **all true** (RSA sizes, ECC, multi-CA, TLS 1.2/1.3, SSH, historical envelopes, SoftHSM fixture, mixed deps) |

Executive summary (from sequencing report):

1. 69 nodes / 373 edges in dependency map  
2. Organization risk score 54 (not a security guarantee)  
3. Recommended phase: **hybrid-dual**  
4. 8 encrypted-data assets with high/critical HNDL risk  
5. 2 classical-only TLS terminations detected  

---

## 7. Migration recommendations

**45** recommendations generated. Top priorities from this run:

| Pri | Category | Algorithm | Purpose | Score | Approach (summary) |
|-----|----------|-----------|---------|-------|--------------------|
| 1 | high | RSA-2048 | certificate-auth | 77 | Inventory CA/client PQ support; renew on schedule; pilot hybrid binding — never auto-replace prod certs |
| 2 | high | RSA-CA | ca-infrastructure | 74 | Same certificate/TLS path discipline |
| 3 | high | RSA-backup-wrap | backup-encryption | 73 | Assess key availability; hybrid rewrap KEKs; retain classical until restore drills pass |
| 4–6 | high | RSA-DB-wrap / backup | database / backup | 70 | Rewrap KEKs toward ML-KEM/hybrid; do not assume PQ decrypts historical rows |
| 7–10 | medium | RSA-2048 / TLS | key-transport / tls | 64–67 | Hybrid key establishment + dual unwrap; TLS/cert path assessment |

Migration waves:

1. **Discover & protect long-lived data** (12 nodes) — HNDL / high-score RSA  
2. **Pilot hybrid-dual on terminating TLS / API paths** (12 nodes)  
3. **Certificate path assessment (non-forced)** (9 nodes) — no forced unsupported PQ leaves  

---

## 8. Evidence references

| ID / artifact | How to reproduce |
|---------------|------------------|
| EV-INSTALL | `npm run install:smoke` |
| EV-DEPLOY | `npm run deploy:validate` |
| EV-ESTATE | `npm run estate:assess` → [`evidence/enterprise-estate-latest.json`](./evidence/enterprise-estate-latest.json) |
| EV-PILOT | `npm run pilot:validate` (recovery + audit) |
| EV-PKCS11 | `npm run test:pkcs11` (SoftHSM classical RSA) |
| EV-GATES | `npm run test:gates` |
| EV-BASE-130 | `npm test` — **130** passed (≥123 baseline) |
| Snapshot | [`evidence/pilot-acceptance-snapshot.json`](./evidence/pilot-acceptance-snapshot.json) |
| Register | [`evidence/REGISTER.md`](./evidence/REGISTER.md) |
| Limitations | [`../LIMITATIONS.md`](../LIMITATIONS.md) |

Machine results captured for this acceptance:

- Install smoke: passed  
- Deploy validate: passed  
- Estate assess: `coherent: true`, 45 assets, score 54, maturity 3  
- Pilot validate: passed (checkpoint restore, interrupted resume, backup integrity, audit export)  
- SoftHSM PKCS#11: 2/2 tests passed against initialized software token  
- Progressive gates: all four green  
- Suite: **130** tests passed  

---

## 9. Recovery test results

From `npm run pilot:validate` (same product version, recovery module shared with estate drills):

| Check | Result |
|-------|--------|
| Discovery read-only | pass |
| Audit correlation + export digest | pass |
| Migration checkpoint restore (legacy RSA blob) | pass |
| Interrupted orchestrator resume | pass |
| Recovery backup integrity (SHA-256) | pass |
| Recovery restore of checkpoints/jobs | pass |

Interpretation: operators can interrupt a dry-run orchestration, resume from persisted state, and restore plaintext from retained legacy envelopes without destructive defaults.

---

## 10. Known limitations

Material limits for design-partner conversations (full table in `LIMITATIONS.md`):

| Area | Limitation | Pilot implication |
|------|------------|-------------------|
| SoftHSM | Software PKCS#11; classical RSA only | Do not claim hardware HSM or SoftHSM ML-KEM/ML-DSA |
| Sealed HSM/KMS | Local software adapters | Cloud vendor KMS not live in this pilot |
| Runtime visibility | Filesystem + optional maps; TLS config ≠ negotiated session | Use as assessment aid, not full live crypto tracer |
| Scores | Prioritization heuristics | Not compliance certification or cryptographic proof |
| Estate | Synthetic authorized mirror | Partner must authorize a real non-prod mount |
| Certification | In-repo evidence ≠ third-party certification | Production deploy remains an operator decision |

---

## 11. Outstanding risks

1. **Partner estate fidelity** — real estates may include languages, vaults, and HSM brands not covered by the synthetic inventory.  
2. **HNDL on historical ciphertext** — long-lived RSA envelopes need operator-held keys and restore drills before any rewrap.  
3. **TLS classical-only edges** — hybrid KEX readiness is not proven on partner load balancers.  
4. **PKI / CA PQ leaf support** — hybrid binding is the migration bridge; public-CA PQ leaves remain operator-specific.  
5. **Custody gap** — hardware HSM and production cloud KMS are gated independent products, not platform 0.1.0 claims.  
6. **Operational misuse** — unauthorized execute paths could disrupt systems if partners disable dry-run discipline.

Mitigations already in product: non-destructive defaults, authorize gates, secret-free public APIs, progressive gates, explicit SoftHSM honesty.

---

## 12. Final pilot acceptance decision

### Decision: **CONDITIONAL ACCEPT**

PQC Migrate **v0.1.0** is accepted for **controlled, local-first, non-production design-partner pilots** when partners:

1. Deploy from documented install (`npm ci --legacy-peer-deps` or validated Docker/K8s templates).  
2. Point discovery at an **authorized** representative estate mirror (start from `examples/enterprise-estate` fidelity).  
3. Treat scores and maturity as **prioritization**, not certification.  
4. Keep SoftHSM / sealed adapters labeled as **software** custody.  
5. Retain classical keys and ciphertext until hybrid rewrap + restore drills succeed.  
6. Re-run the reproduction commands in §2 and retain evidence under their control.

### Not accepted as

- Production cutover platform  
- Hardware HSM / live multi-cloud KMS product  
- Third-party certified cryptographic module  
- “Feature-complete enterprise suite” beyond discovery/assessment pilot scope  

### Sign-off checklist (this run)

| Criterion | Met? |
|-----------|------|
| Version remains 0.1.0 | ✅ |
| ≥123-test baseline preserved | ✅ (130) |
| Four progressive gates passing | ✅ |
| Enterprise pilot skill linked | ✅ |
| Feature expansion deprioritized | ✅ |
| Deploy locally | ✅ |
| Scan authorized representative estate | ✅ |
| Discover crypto dependencies | ✅ |
| Assess RSA/ECC exposure | ✅ |
| Identify certificates and TLS deps | ✅ |
| Evaluate migration priorities | ✅ |
| Generate evidence-backed report | ✅ |
| Reproduce under documented conditions | ✅ |

---

*Generated for Enterprise Pilot Readiness · package version 0.1.0 · reference estate `examples/enterprise-estate`.*
