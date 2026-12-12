# THREAT_MODEL.md — PQC Migrate

**Role:** security boundaries, adversaries, risks, and mitigations for the platform.  
Companion docs: [`docs/design/architecture.md`](./architecture.md) (blueprint), [`SKILL.md`](../../SKILL.md) (agent instructions), [`docs/security/security-evidence.md`](../security/security-evidence.md) (evidence pack).

This model informs design. It is **not** a certification, penetration-test report, or FIPS validation.

---

## 1. Scope

### In scope

- Discovery and assessment of cryptographic estates (read-only by default)  
- Hybrid and PQC cryptographic operations via providers  
- Migration simulation/execution, checkpoints, rollback  
- Policy/downgrade controls, audit, RBAC  
- Dashboard and API surfaces that must not leak secrets  
- Operator misuse of destructive controls  

### Out of scope (explicit)

- Physical theft of HSMs or offline backup media  
- Full side-channel evaluation of JavaScript crypto on shared hosts  
- Nation-state classical cryptanalysis of AES-256-GCM  
- Compromise of the host OS before the agent/CLI runs  
- Guaranteeing third-party CA/browser PQ certificate support  

---

## 2. Assets

| Asset | Sensitivity | Notes |
|-------|-------------|-------|
| Long-lived confidential data | Critical | HNDL exposure if only RSA-wrapped |
| RSA / ML-KEM / ML-DSA private keys | Critical | Never log or render |
| Hybrid envelopes & checkpoints | High | Must remain recoverable |
| X.509 certificates & trust anchors | High | Read-only inventory; no auto-replace |
| Migration audit trails | High | Authorization & downgrade evidence |
| Policy packs & RBAC bindings | Medium–High | Govern cutover safety |
| Discovery inventories | Medium | May reveal architecture; **must remain customer-resident by default** |

### Local-first residency (regulated sectors)

Government, banking, healthcare, and critical-infrastructure operators treat cryptographic inventory as sensitive. Architecture assumes:

- Discovery and migration run **inside** the customer trust boundary.  
- Inventory, checkpoints, and audit do **not** require egress to a vendor cloud.  
- Optional Enterprise aggregation is customer-hosted and explicit.

See [`docs/design/architecture.md`](./architecture.md) → *Architectural stance — modular, provider-independent, local-first*.

---

## 3. Security boundaries

```
┌─────────────────────────────────────────────────────────┐
│ Trust boundary: Operator workstation / CI / cluster     │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐  │
│  │ CLI / API   │  │ Dashboard   │  │ Engine modules  │  │
│  │ (authz gate)│  │ (public only)│ │ (providers)     │  │
│  └──────┬──────┘  └──────┬──────┘  └────────┬────────┘  │
│         │                │                   │          │
│         ▼                ▼                   ▼          │
│  Audit log · RBAC · Policy · Keyring seal / HSM handles │
└─────────────────────────────────────────────────────────┘
         │ read-only                    │ authorized mutate
         ▼                              ▼
   Customer estate files          Migration checkpoints
   (certs, configs, hints)        (retained legacy blobs)
```

### Boundary rules

1. **Discovery never requires private-key extraction.**  
2. **Dashboard/API public views omit secret material** (`publicKeyringView`).  
3. **Production mutation** requires explicit authorization (`--authorize YES` / gated UI) under **organization control**.  
4. **Providers** isolate algorithm implementations; apps do not call raw libs ad hoc (provider-independent swap).  
5. **Estate files** are not rewritten by discovery; migration retains originals until validated.  
6. **No mandatory inventory egress** — correct operation must not depend on uploading discovery results off-premises.  

---

## 4. Adversaries

| ID | Adversary | Goal |
|----|-----------|------|
| A1 | Harvest-now-decrypt-later (HNDL) | Record RSA-protected data now; decrypt with a future CRQC |
| A2 | Network / protocol attacker | Force classical-only downgrade; strip PQ path |
| A3 | Malicious or careless insider | Destructive re-encrypt, key deletion, unauthorized cutover |
| A4 | Supply-chain attacker | Compromise dependency/provider; ship weak crypto |
| A5 | Confused API client | Call mutate endpoints without authz; scrape secrets from responses |
| A6 | Local multi-tenant peer | Read ephemeral key material from shared temp if mis-permissioned |

---

## 5. Assumptions

1. RSA-2048 remains hard for **classical** adversaries near-term; the driver is **quantum vulnerability**, not a claim that RSA is universally classically broken.  
2. Operators can stage migrations, retain backups, and approve cutovers.  
3. `@noble/post-quantum` and Node/OpenSSL correctly implement the claimed algorithms (self-tests/KATs reduce but do not eliminate this assumption).  
4. When HSM/KMS adapters are used, the external module’s access control is correctly configured.  
5. TLS hybrid KEX availability depends on the **operator’s** terminator build — the platform assesses, it does not invent handshakes.  

### 5.1 Rumor vs evidence (classical RSA pressure)

Public rumor cycles (e.g. claims that a lab “cracked RSA-2048”) are **not** product evidence. PQC Migrate:

- Does **not** claim RSA-2048 is classically broken today without cited public cryptanalysis.  
- Treats accelerated classical RSA failure as an **operator-selected planning posture** (`baseline` \| `elevated` \| `emergency`), surfaced explicitly as operator-selected — not as cryptographic proof.  
- Still prioritizes quantum / harvest-now-decrypt-later (HNDL) migration under `baseline`; elevated/emergency only **compress ranking** for RSA-1024, long-lived wraps, and classical-only TLS / signature auth.  
- Never auto-deletes or auto-rotates keys from urgency scoring.

See [`skills/rsa-urgency-readiness/SKILL.md`](../../skills/rsa-urgency-readiness/SKILL.md) and [`docs/security/cryptographic-standards.md`](../security/cryptographic-standards.md).

Related product moves (still not break claims): pure-PQ destination planning ([`migration/planning/destination-profile.ts`](../../migration/planning/destination-profile.ts)), historical break-glass playbook ([`docs/pilot/rsa-historical-playbook.md`](../pilot/rsa-historical-playbook.md)), and custody honesty ([`LIMITATIONS.md`](../../LIMITATIONS.md) Track 3 — SoftHSM is a fixture).  

---

## 6. Risks and mitigations

| Risk | Adversaries | Mitigation in PQC Migrate |
|------|-------------|---------------------------|
| Long-lived data only RSA-wrapped | A1 | Hybrid dual envelopes (RSA + ML-KEM); HNDL-weighted risk scoring; backup/DB target plans |
| Silent downgrade to weaker alg | A2, A3 | Policy engine denies silent downgrade; explicit allowlist + reason → audit |
| Accidental pq-only cutover | A3 | Phase gates; `mayBreakRsaOnlyClients`; authz required; compatibility matrix marks breaking |
| Loss of historical ciphertext | A3 | Non-destructive default; checkpoints; rollback restore from legacy blob |
| Private key leakage via UI/API | A5 | Public keyring view; no PEM private keys in status; sample estate ships public cert only |
| Temp key file exposure | A6 | `mode: 0o600` + private temp dirs for lab cert mint |
| Untrusted hybrid cert binding | A2, A5 | Binding message commits to PQ SPKI; production verify requires **pinned** PQ key |
| False “OQS backend” reporting | A3 | Probe reports active execution `noble-post-quantum` (legacy alias `noble-fips-algorithms` ≠ FIPS 140-3); OQS detection never relabels dispatch — see `docs/providers/oqs-capability-boundary.md` |
| Supply-chain weak crypto | A4 | No custom primitives; registry + providers; dependency lockfile; provenance script |
| Over-claiming compliance | A3 | Disclaimers; standards registry marks `implementation-only` vs operator-validated modules |

---

## 7. Trust model for cryptographic providers

| Provider | Trust expectation | Limitation |
|----------|-------------------|------------|
| `noble-post-quantum` | Independently developed FIPS 203/204 JS | Not a FIPS 140-3 module by itself |
| `openssl-provider` | Classical via OpenSSL-linked Node crypto | PQC still pluggable; report actual backend |
| HSM / KMS adapters | Keys stay behind handles in design | Simulated unless real credentials bound |
| Future OQS OpenSSL module | Optional native PQC | Must not be claimed until dispatch exists |

---

## 8. Migration-stage threat controls

| Stage | Control |
|-------|---------|
| Discovery | Read-only; structured inventory; inferred vs verified notes |
| Assessment | Explainable scores; **not** a security guarantee |
| Simulation | Dry-run; no estate mutation |
| Execute | Authz + audit event; retain legacy |
| Validation | Round-trip; exclusive rsa/pq paths; validation suite |
| Retirement | Only after inventory clears RSA-only consumers |

---

## 9. Residual risks (accepted / operator-owned)

1. **CRQC timeline uncertainty** — platform reduces exposure; cannot eliminate recorded historical RSA ciphertext already stolen.  
2. **JS crypto side channels** — document for high-assurance deployments; prefer HSM/validated modules.  
3. **Public CA PQ leaf support** — hybrid cert binding is the migration bridge; CA pilots remain operator-specific.  
4. **External attestation** — attach commercial/lab reports under `docs/evidence/external/` when obtained.  

---

## 10. Security verification hooks

| Check | Command / artifact |
|-------|--------------------|
| Automated tests | `npm test` |
| Self-tests / KATs | `npm run pqc -- selftest` / `kats` |
| Validation suite | `npm run pqc -- validate` |
| Evidence pack | `npm run evidence` |
| Maturity-exit honesty (Exits 5–6 stay Not Met) | `npm run diagnose:maturity-exit-claims` / `npm run test:enterprise-transform-02` |
| Independent review record | `docs/evidence/external/REVIEW.md` |
| Provenance snapshot | `npm run provenance` |

**Enterprise readiness** means cryptographic semantics, asset identity, evidence, authorization, and operational controls — not SSO/K8s/dashboard/microservice theater. SoftHSM ≠ hardware.

---

## 11. Guidance for AI coding agents

When changing security-sensitive code:

1. Re-read this threat model and [`docs/design/architecture.md`](./architecture.md).  
2. Do not weaken authz, public-key-only views, or non-destructive defaults.  
3. Add negative tests for tamper, downgrade, and unauthorized mutate paths.  
4. Document new residual risks rather than implying certification.  

---

*PQC Migrate threat model — protect continuity while reducing quantum-era exposure.*
