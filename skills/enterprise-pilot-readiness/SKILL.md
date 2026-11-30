---
name: enterprise-pilot-readiness
description: Prepare PQC Migrate v0.1.0 for its first controlled enterprise pilot through reproducible deployment, realistic infrastructure assessment, operational resilience, evidence integrity, and security validation. Use when working on enterprise pilot readiness, estate assessment demos, install/deploy smoke, operational audit evidence, recovery drills, or SoftHSM/PKCS#11 pilot fixtures — without bumping the product version.
---

# Enterprise Pilot Readiness — SKILL.md

## Phase status

The project has **entered Enterprise Pilot Readiness** while retaining package version **0.1.0**.  
Phase declaration: [`docs/pilot/PHASE-ENTERPRISE-PILOT-READINESS.md`](../../docs/pilot/PHASE-ENTERPRISE-PILOT-READINESS.md).

| Checkpoint | Expectation |
|------------|-------------|
| Version | Remains **0.1.0** |
| Tests | **199** green (floor ≥157) |
| Gates | Four progressive validation gates passing |
| Skill | This skill created and linked from root `SKILL.md` / roadmap / README |
| Features | Expansion **intentionally deprioritized** |

The next milestone is **not** feature development; it is an organization **independently evaluating** PQC Migrate as an **infrastructure visibility and migration-planning layer** — not as an RSA replacement or a claim that RSA-2048 is obsolete today.

## Mission

Prepare **PQC Migrate v0.1.0** for its first **controlled enterprise pilot** through:

1. **Reproducible deployment** — clean install + Docker/Kubernetes that operators can re-run  
2. **Realistic infrastructure assessment** — coherent discover → assess → plan against a representative estate  
3. **Operational resilience** — backup, restore, interrupted-operation recovery  
4. **Evidence integrity** — correlated, secret-free audit export with digests  
5. **Security validation** — honest SoftHSM/software-token bounds; no false hardware or certification claims  

**Primary achievement:** one carefully selected organization independently evaluates the product and trusts outputs as **safe migration-planning** input — not a higher test count, version bump, feature pile-on, or “RSA is obsolete” marketing claim.

---

## What success should look like

**PQC Migrate — Enterprise Pilot**

**One** reproducible, independently reviewable demonstration.  
Not 500 tests. Not 20 additional CLI commands. Not another architectural rewrite.

A real demonstration that an organization can:

1. Understand its cryptographic exposure  
2. Develop a safe, evidence-backed post-quantum migration plan  

When the **reference estate** passes (`examples/enterprise-estate` + acceptance report), the next human step is to invite **one carefully selected organization** into a controlled design-partner pilot. That is where the project moves from engineering artifact toward a product organizations can adopt.

---

## Non-negotiables

| Rule | Meaning |
|------|---------|
| **Stay on v0.1.0** | Do not bump `package.json` version for this workstream |
| **Preserve the test floor** | The suite must not regress below **157** green tests; current main is **199**. New tests are allowed only when they lock pilot-demo / assurance behavior |
| **Demo over sprawl** | Prefer one coherent estate assessment story over many thin modules |
| **Honesty** | SoftHSM ≠ hardware HSM; pilot readiness ≠ production-certified |
| **Local-first** | Estate inventory and audit exports stay customer-held |
| **No destructive defaults** | Assessment and demos remain read-only / authorize-gated |

Upstream project SoT: root [`SKILL.md`](../../SKILL.md), [`docs/design/architecture.md`](../../docs/design/architecture.md), [`CONTRACTS.md`](../../CONTRACTS.md), [`LIMITATIONS.md`](../../LIMITATIONS.md).

---

## What “successful E2E pilot demo” means

A reviewer can run, on a clean machine:

```bash
npm ci
npm run install:smoke
npm run deploy:validate
npm run estate:generate    # optional regenerate
npm run estate:assess -- --posture elevated
npm run pilot:acceptance-snapshot -- --posture elevated
npm run cloud-kms:mock-evidence   # optional custody scaffold — not live cloud
npm test                   # 199 tests green (floor ≥157); four progressive gates still pass
```

And observe:

- **Coverage** across RSA-2048/3072/4096, ECC, multiple CAs, TLS 1.2 + 1.3, SSH, mixed deps, expired/malformed certs, historical RSA envelopes, SoftHSM PKCS#11 fixture  
- **Coherent outputs:** organization score, maturity, sequencing waves A–D, pure-PQ destination, break-glass appendix, executive summary, recommendations — without private keys in artifacts  
- **Posture honesty:** elevated/emergency are operator-selected — not a claim that RSA-2048 is classically broken  
- **Resilience proof:** checkpoint restore + interrupted orchestrator resume (via `npm run pilot:validate` or estate recovery paths)  
- **Evidence:** `docs/evidence/enterprise-estate-latest.json` + `pilot-acceptance-snapshot.json` + audit correlation / digest export  

If the demo story is unclear, **fix the demo** before adding features. Next human step after reference estate passes: [`docs/pilot/design-partner-invite.md`](../../docs/pilot/design-partner-invite.md) (**one** org).

---

## Artifact map (already in tree)

| Concern | Path / command |
|---------|----------------|
| Pilot acceptance report | [`docs/pilot/enterprise-pilot-acceptance.md`](../../docs/pilot/enterprise-pilot-acceptance.md) |
| Pilot pack overview | [`docs/pilot/pilot-readiness.md`](../../docs/pilot/pilot-readiness.md) |
| Install | [`docs/getting-started/install.md`](../../docs/getting-started/install.md) · `npm run install:smoke` |
| Deploy | `deployment/docker/*` · `deployment/kubernetes/*` · `npm run deploy:validate` |
| Realistic estate | [`examples/enterprise-estate`](../../examples/enterprise-estate) · `npm run estate:assess` |
| Smaller estates | `examples/e2e-estate`, `examples/pilot-estate` |
| Operational audit | `core/audit/log.ts`, `core/audit/operational-pack.ts` |
| Recovery | `migration/recovery/index.ts` |
| Estate assessment | `migration/estate/assess-enterprise.ts` |
| SoftHSM PKCS#11 | `core/providers/pkcs11-softhsm.ts` · `npm run test:pkcs11` |
| Evidence register | [`docs/evidence/REGISTER.md`](../../docs/evidence/REGISTER.md) |
| Gates | `npm run test:gates` |

---

## Agent workflow (this skill)

When invoked:

1. **Confirm version** remains `0.1.0` in `package.json` and public docs.  
2. **Run the demo path** above (or the smallest failing slice) before designing new code.  
3. **Change only what unblocks the pilot story** — install reproducibility, deploy honesty, estate fidelity, audit/recovery integrity, or security claim accuracy.  
4. **Do not** treat “more tests” or “more engines” as success metrics. Tests exist to lock the demo.  
5. **Do not** promote SoftHSM, sealed HSM, or in-repo evidence to hardware/certified status.  
6. Update `LIMITATIONS.md` / gates when gaps change; update `REGISTER.md` when a new **demo-relevant** evidence ID is proven.  
7. Commit with messages that name the pilot outcome (e.g. “estate assess coherent”), not feature shopping lists.

---

## Out of scope for this skill

- Bumping to 0.2.0 / 0.6.0 or “Enterprise Readiness 1.0” marketing  
- Live cloud KMS or vendor hardware HSM integration (separate product / later gate)  
- Rewriting the seven engines or inventing parallel contracts  
- Public-CA PQ leaf issuance (operator pilot; document only)  
- Expanding test count for its own sake once the 157 baseline and pilot demo are green  

---

## Success checklist

- [x] `package.json` version is **0.1.0**  
- [x] `npm test` reports **≥ 157** passed (no regression of the baseline)  
- [x] `npm run test:gates` passes (four progressive gates)  
- [x] `npm run install:smoke` and `npm run deploy:validate` pass  
- [x] `npm run estate:assess` reports `coherent: true` with full coverage flags  
- [x] No private keys, SoftHSM token DBs, or production PINs committed  
- [x] Docs distinguish software-token testing from hardware HSM validation  
- [x] A stranger can reproduce the E2E estate demo from README + this skill  
- [ ] **Human next step:** invite one carefully selected design-partner organization (see [`docs/pilot/design-partner-invite.md`](../../docs/pilot/design-partner-invite.md))  

---

*PQC Migrate — first controlled enterprise pilot on a stable v0.1.0 core.*
