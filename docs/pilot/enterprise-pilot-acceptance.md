# Enterprise Pilot Acceptance Report

**Product:** PQC Migrate  
**Package version:** `0.1.0`  
**Phase:** Enterprise Pilot Readiness (pilot preparation — not feature development)  
**Reference environment:** `examples/enterprise-estate`  
**Report date:** 2026-11-30 (evidence re-run; suite **162** exact / floor ≥157)  
**Decision:** **CONDITIONAL ACCEPT** for controlled local-first design-partner pilots  
**Reference estate:** **PASSED** — next step is invite **one** carefully selected design partner ([`design-partner-invite.md`](./design-partner-invite.md) · [`design-partner-evaluation-checklist.md`](./design-partner-evaluation-checklist.md) · [`reference-estate-demo.md`](./reference-estate-demo.md))

### What success looks like

One reproducible, independently reviewable demonstration — not 500 tests, not 20 CLI commands, not an architectural rewrite. An organization can understand cryptographic exposure and develop a safe, evidence-backed post-quantum migration plan.

This artifact records a complete run of the pilot readiness skill against **one** representative estate, including operator-selected RSA urgency posture (`elevated` primary demo), pure-PQ destination planning, historical break-glass appendix, and SoftHSM / cloud-KMS-mock custody honesty.

Companion: [`PHASE-ENTERPRISE-PILOT-READINESS.md`](./PHASE-ENTERPRISE-PILOT-READINESS.md) · [`../evidence/REGISTER.md`](../evidence/REGISTER.md) · [`../migration/provider-compatibility.md`](../migration/provider-compatibility.md) · [`skills/enterprise-pilot-readiness/SKILL.md`](../../skills/enterprise-pilot-readiness/SKILL.md) · [`skills/rsa-urgency-readiness/SKILL.md`](../../skills/rsa-urgency-readiness/SKILL.md) · [`evidence/pilot-acceptance-snapshot.json`](../evidence/pilot-acceptance-snapshot.json)

---

## 1. Environment description

| Attribute | Value |
|-----------|--------|
| Host OS | Linux x86_64 |
| Node.js | v22.x (engines: `^20.19.0 \|\| ^22.13.0 \|\| >=24`) |
| SoftHSM2 | Software PKCS#11 token (**fixture**, not hardware) |
| Estate root | `examples/enterprise-estate` (synthetic, authorized, **no private keys**) |
| Network posture | Local-first; no mandatory outbound inventory upload |
| Demo risk posture | **`elevated`** (operator-selected) with `baseline` comparison in snapshot |
| Scope | Discovery, assessment, reporting, recovery drills, SoftHSM classical RSA, cloud-KMS **mock** track |

The estate models a multi-tier enterprise: dual-root PKI + intermediate, payment/API/code-signing leaves, TLS 1.2 and 1.3 edges, SSH bastion/internal, DB TDE, backup KEKs, historical RSA envelopes, and SoftHSM fixture notes.

---

## 2. Deployment procedure

Documented reproducible path (executed for this report):

```bash
npm ci
npm run install:smoke
npm run deploy:validate
npm run estate:assess -- --posture elevated
npm run pilot:acceptance-snapshot -- --posture elevated
npm run cloud-kms:mock-evidence   # optional custody track scaffold (not live cloud)
npm run pilot:validate
npm run test:gates
npm test                          # 162 tests (floor ≥157)
```

Optional regenerate (public material only):

```bash
npm run estate:generate
```

Container / cluster templates (structurally validated; live cluster not required for this acceptance):

| Artifact | Path |
|----------|------|
| Dockerfile | `deployment/docker/Dockerfile` (port **3457**, clean `npm ci`) |
| Compose | `deployment/docker/docker-compose.yml` |
| Kubernetes | `deployment/kubernetes/deployment.yaml` + `pilot-overlay.yaml` |

Install smoke / deploy validate: run as part of partner reproduction (expect **passed** on supported Node).

---

## 3. Software and provider versions

| Component | Version |
|-----------|---------|
| `pqc-migrate` | **0.1.0** |
| `@noble/post-quantum` | 0.7.1 (ML-KEM / ML-DSA) |
| `next` | 16.4.6 (control-plane UI/API) |
| `pkcs11js` | 2.1.7 (SoftHSM integration) |
| `vitest` | 5.1.2 |

Provider honesty for this pilot:

- Default PQC: `@noble/post-quantum`  
- Classical TLS/cert parse: Node/OpenSSL  
- Key custody demo: sealed software HSM/KMS + **SoftHSM software fixture** (not hardware)  
- Cloud KMS track: default evidence is **`cloud-kms-mock`** (`live: false`). Optional **`aws-kms`** wrap adapter exists when credentials/endpoint are set — still not GATE `0.2.0-cloud` without soak evidence. See [`provider-compatibility.md`](../migration/provider-compatibility.md).

---

## 4. Test estate inventory

Reference estate via `scripts/generate-enterprise-estate.ts` (`MANIFEST.json`: `privateKeysCommitted: false`).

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

Command: `npm run estate:assess -- --posture elevated` / deep `discoverCryptoEstate`.

| Metric | Result |
|--------|--------|
| Dependencies discovered | **45** |
| RSA-related signals (discovery summary) | **25** |
| ECC signals | **8** |
| TLS hints | **4** |
| High-priority (≥70) | **21** |
| Database encryption | **2** |
| CA infrastructure | **1** |
| Read-only scan | **yes** |

Certificate inventory: **9** certificates (7 RSA, 2 EC); **1** expiring within 90 days.  
TLS findings: **4** configs; **2** classical-only terminations.  
SSH findings: **2** configs; **1** deprecated host-key signal.  
Encrypted-data assets: **11** total; **8** high/critical HNDL; **6** envelope candidates.

---

## 6. Assessment results

Primary demo posture: **`elevated`** (operator-selected). Baseline comparison retained in the snapshot.

| Metric | Baseline | Elevated (demo) |
|--------|----------|-----------------|
| Organization risk score | **54** / 100 | **64** / 100 |
| Quantum readiness (derived) | 46 | 36 |
| Risk distribution | critical 0 · high 6 · medium 24 · low 15 | critical **9** · high **12** · medium 9 · low 15 |
| Sequencing waves | **4** (A–D) | **4** (A–D) |
| Maturity level | **3 — Prepared** | **3 — Prepared** |

| RSA urgency inventory (elevated) | Count |
|----------------------------------|-------|
| RSA total (urgency classifier) | 27 |
| RSA-2048 | 10 |
| Key-transport | 12 |
| Backup wrap | 2 |
| Database wrap | 2 |
| Long-retention envelopes | 16 |
| Classical RSA TLS | 7 |
| RSA signature/auth | 9 |

| Planning / honesty | Result |
|--------------------|--------|
| Pure-PQ destination | **ML-KEM-768 + ML-DSA-65 with AES-256-GCM**; hybrid **transition-only** |
| Classical-dependent assets remaining | **33** |
| Historical playbook | **Break glass while keys still work** |
| Custody SoftHSM hardwareBacked | **false** |
| Coherent estate coverage flags | **all true** |

Executive summary (elevated sequencing):

1. 69 nodes / 373 edges in dependency map  
2. Organization risk score 64 (not a security guarantee)  
3. Risk posture: elevated (operator-selected)  
4. Pure-PQ destination: ML-KEM-768 + ML-DSA-65 with AES-256-GCM envelopes; hybrid marked transition-only  
5. 33 classical-dependent asset(s) remain  
6. Recommended bridge phase: hybrid-dual (hybrid is transition-only)  
7. 8 encrypted-data assets with high/critical HNDL risk  
8. 2 classical-only TLS terminations detected  
9. Cert/TLS: assessment + sequencing only — never auto-replace production certificates  
10. Urgency rewrap reduces future exposure; it does not un-leak past harvests  

**Posture is operator-selected** — this report does **not** claim RSA-2048 is classically broken today.

---

## 7. Migration recommendations

Under **`elevated`**, wrap/backup/DB items rise. Top priorities from this run:

| Pri | Category | Algorithm | Purpose | Score | Approach (summary) |
|-----|----------|-----------|---------|-------|--------------------|
| 1 | critical | RSA-backup-wrap | backup-encryption | 95 | Hybrid rewrap KEKs; retain classical until restore drills pass |
| 2–4 | critical | RSA-DB-wrap / backup | database / backup | 92 | Rewrap KEKs toward ML-KEM/hybrid; do not assume PQ decrypts historical rows |
| 5 | critical | RSA-2048 | certificate-auth | 91 | Inventory CA/client PQ support; never auto-replace prod certs |
| 6 | critical | RSA-2048 | key-transport | 89 | Hybrid key establishment + dual unwrap while keys still work |

Cutover waves (pure-PQ path):

1. **Wave A — Hybrid rewrap**  
2. **Wave B — Dual-sign** (ML-DSA-65; SLH-DSA evaluation-only)  
3. **Wave C — Retire classical from new writes**  
4. **Wave D — Cert / PKI cutover (manual)** — never auto-replace production certificates  

---

## 8. Evidence references

| ID / artifact | How to reproduce |
|---------------|------------------|
| EV-INSTALL | `npm run install:smoke` |
| EV-DEPLOY | `npm run deploy:validate` |
| EV-ESTATE | `npm run estate:assess -- --posture elevated` → [`evidence/enterprise-estate-latest.json`](../evidence/enterprise-estate-latest.json) |
| EV-SNAPSHOT | `npm run pilot:acceptance-snapshot -- --posture elevated` → [`evidence/pilot-acceptance-snapshot.json`](../evidence/pilot-acceptance-snapshot.json) |
| EV-CLOUD-MOCK | `npm run cloud-kms:mock-evidence` → [`evidence/cloud-kms-mock-latest.json`](../evidence/cloud-kms-mock-latest.json) |
| EV-PILOT | `npm run pilot:validate` (recovery + audit) |
| EV-PKCS11 | `npm run test:pkcs11` (SoftHSM classical RSA) |
| EV-GATES | `npm run test:gates` |
| EV-BASE | `npm test` — preserve 162-test suite (floor ≥157); refreshed suite includes urgency + cloud-mock gate coverage |
| Register | [`evidence/REGISTER.md`](../evidence/REGISTER.md) |
| Historical playbook | [`rsa-historical-playbook.md`](./rsa-historical-playbook.md) |
| Limitations | [`../LIMITATIONS.md`](../../LIMITATIONS.md) |

Machine results captured for this acceptance refresh:

- Estate assess (`elevated`): `coherent: true`, 45 assets, score **64**, maturity 3, waves **4**  
- Snapshot: baseline score **54** vs elevated **64**; pure-PQ destination + break-glass fields present  
- Cloud KMS mock: round-trip OK, `live: false`, secrets absent from describe  
- Progressive gates: include hsm-kms cloud-mock scaffolding test  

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

Interpretation: operators can interrupt a dry-run orchestration, resume from persisted state, and restore plaintext from retained legacy envelopes without destructive defaults. Historical honesty: urgency rewrap does **not** un-leak past harvests.

---

## 10. Known limitations

Material limits for design-partner conversations (full table in `LIMITATIONS.md`):

| Area | Limitation | Pilot implication |
|------|------------|-------------------|
| SoftHSM | Software PKCS#11 **fixture**; classical RSA only | Do not claim hardware HSM or SoftHSM ML-KEM/ML-DSA |
| Sealed HSM/KMS | Local software adapters + optional `aws-kms` wrap | SoftHSM ≠ hardware; mock ≠ live; soak required before `0.2.0-cloud` |
| Runtime visibility | Filesystem + optional maps; TLS config ≠ negotiated session | Use as assessment aid, not full live crypto tracer |
| Scores / posture | Prioritization heuristics; posture is operator-selected | Not compliance certification or proof of a classical RSA break |
| Estate | Synthetic authorized mirror | Partner must authorize a real non-prod mount |
| Certification | In-repo evidence ≠ third-party certification | Production deploy remains an operator decision |
| FIPS | No whole-product FIPS 140-3 claim | Prefer provider-swappable modules for regulated pilots |

---

## 11. Outstanding risks

1. **Partner estate fidelity** — real estates may include languages, vaults, and HSM brands not covered by the synthetic inventory.  
2. **HNDL on historical ciphertext** — long-lived RSA envelopes need operator-held keys and restore drills before any rewrap.  
3. **TLS classical-only edges** — hybrid KEX readiness is not proven on partner load balancers.  
4. **PKI / CA PQ leaf support** — hybrid binding is the migration bridge; public-CA PQ leaves remain operator-specific.  
5. **Custody gap** — hardware HSM and production cloud KMS are gated independent products; mock ≠ `0.2.0-cloud` promotion.  
6. **Operational misuse** — unauthorized execute paths could disrupt systems if partners disable dry-run discipline.  
7. **Posture misuse** — treating `elevated`/`emergency` as cryptographic proof of a classical RSA break.

Mitigations already in product: non-destructive defaults, authorize gates, secret-free public APIs, progressive gates, explicit SoftHSM / posture / destination honesty.

---

## 12. Final pilot acceptance decision

### Decision: **CONDITIONAL ACCEPT**

PQC Migrate **v0.1.0** is accepted for **controlled, local-first, non-production design-partner pilots** when partners:

1. Deploy from documented install (`npm ci` or validated Docker/K8s templates).  
2. Point discovery at an **authorized** representative estate mirror (start from `examples/enterprise-estate` fidelity).  
3. Treat scores, maturity, and **risk posture** as **prioritization**, not certification or break claims.  
4. Keep SoftHSM / sealed / cloud-mock adapters labeled as **software / not live cloud**.  
5. Retain classical keys and ciphertext until hybrid rewrap + restore drills succeed.  
6. Re-run the reproduction commands in §2 and retain evidence under their control.

### Not accepted as

- Production cutover platform  
- Hardware HSM / live multi-cloud KMS product  
- Third-party certified cryptographic module  
- Proof that RSA-2048 is classically broken today  
- “Feature-complete enterprise suite” beyond discovery/assessment pilot scope  

### Sign-off checklist (this run)

| Criterion | Met? |
|-----------|------|
| Version remains 0.1.0 | ✅ |
| 162-test suite (floor ≥157) preserved | ✅ |
| Four progressive gates passing | ✅ |
| Enterprise pilot skill linked | ✅ |
| RSA urgency Waves 1–4 reflected in evidence | ✅ |
| Feature expansion deprioritized (cloud path = mock scaffold only) | ✅ |
| Deploy locally | ✅ |
| Scan authorized representative estate | ✅ |
| Discover crypto dependencies | ✅ |
| Assess RSA/ECC exposure (incl. elevated posture) | ✅ |
| Identify certificates and TLS deps | ✅ |
| Evaluate migration priorities + pure-PQ destination | ✅ |
| Generate evidence-backed report | ✅ |
| Reproduce under documented conditions | ✅ |

---

*Generated for Enterprise Pilot Readiness · package version 0.1.0 · reference estate `examples/enterprise-estate` · primary posture `elevated`.*
