---
name: rsa-urgency-readiness
description: Prepare PQC Migrate for a near-term world where classical RSA pressure rises (including unverified RSA-2048-break rumors becoming real) without claiming RSA is broken today. Use when prioritizing assessment urgency, pure-PQ cutover paths, historical ciphertext playbooks, hybrid classical-component risk, executive comms, or “what if RSA fails soon” workstreams — while staying on v0.1.0 honesty rules.
---

# RSA Urgency Readiness — SKILL.md

## Why this skill exists

Public rumor cycles (e.g. “a frontier AI lab may have cracked RSA-2048”) can become **true soon** even when **not proven today**. Organizations will ask: *what do we do this week?*

PQC Migrate’s job is **not** to invent a new cipher and **not** to panic-market a break. It is to make RSA-dependent estates **discoverable, prioritizable, and migratable** to NIST PQC under rising classical *or* quantum pressure.

| Fact posture | Rule |
|--------------|------|
| Today | Do **not** claim RSA-2048 is classically broken. No paper / factored key → no product claim. |
| Near future | Treat accelerated classical RSA failure as a **planning scenario** with concrete product moves. |
| Always | CRQC + harvest-now-decrypt-later (HNDL) already justify migration; a classical break only **compresses the timeline**. |

Upstream SoT: root [`SKILL.md`](../../SKILL.md), [`docs/design/architecture.md`](../../docs/design/architecture.md), [`CONTRACTS.md`](../../CONTRACTS.md), [`docs/design/threat-model.md`](../../docs/design/threat-model.md), [`LIMITATIONS.md`](../../LIMITATIONS.md), [`docs/security/cryptographic-standards.md`](../../docs/security/cryptographic-standards.md).

Companion phase skill: [`skills/enterprise-pilot-readiness/SKILL.md`](../enterprise-pilot-readiness/SKILL.md) (deploy/demo trust). **This skill does not replace pilot readiness** — it adds an urgency track on top of a stable v0.1.0 core.

---

## Mission

Ship the smallest coherent product slice that answers:

> “If RSA key-transport or signatures become classically unsafe **sooner than expected**, can an operator use PQC Migrate to find exposure, prioritize long-lived secrets, and execute a safe hybrid → pure-PQ path without destroying recoverability?”

Stay on package version **0.1.0** unless a human explicitly opens a new milestone.

---

## Non-negotiables

| Rule | Meaning |
|------|---------|
| **No false break claims** | README, reports, dashboard, CLI must not say “RSA-2048 is broken” without cited public evidence |
| **Scenario ≠ fact** | Urgency scoring is labeled as **operator-selected posture** (`baseline` \| `elevated` \| `emergency`), not as cryptographic proof |
| **No invented crypto** | Only FIPS 203/204/205 + documented hybrids; never proprietary “AI-safe” algorithms |
| **Historical honesty** | ML-KEM cannot decrypt historical RSA-OAEP ciphertext; playbooks must say so |
| **Authorize-gated mutate** | Rewrap / cutover stays `--authorize YES` / org-controlled |
| **Local-first** | Urgency reports stay customer-resident |
| **Preserve pilot baseline** | Do not regress below 157 tests / gates / estate demo bar (main is 162) |

---

## Ordered next moves (do in this order)

Agents and contributors should advance **one wave at a time**. Do not skip to “rewrite engines.”

### Wave 1 — Make urgency visible (highest leverage, low risk)

**Goal:** Operators can dial risk posture and see RSA exposure ranked for a near-term classical failure — without claiming the break.

1. **Risk posture flag** in assessment / CLI / report  
   - Values: `baseline` (quantum/HNDL default), `elevated` (RSA-1024 + long-lived wraps prioritized), `emergency` (all RSA key-transport & signature auth treated as immediate cutover candidates).  
   - Surface in HTML/JSON/CSV reports as an explicit banner: *posture is operator-selected*.
2. **RSA urgency ranking** on top of existing scoring  
   - Boost: RSA-1024 anywhere; RSA-2048 used for **key-transport / backup wrap / DB wrap / long-retention envelopes**; classical-only TLS terminations.  
   - Do **not** auto-delete or auto-rotate keys.
3. **Executive one-pager section** in report  
   - “What changes if classical RSA pressure rises” — inventory counts, top 10 assets, recommended first 72-hour actions (assess → rewrap pilots → dual-sign → cert plan).  
4. **Tests + docs**  
   - Lock posture behavior with unit tests; update `docs/threat-model` / README with rumor-vs-evidence language already used in standards docs.

**Exit:** `npm run pqc -- assess` (or estate assess) can emit posture-aware priorities; demo estate shows RSA-2048 wrap/cert items rising under `elevated`/`emergency`.

### Wave 2 — Pure-PQ destination path (reduce classical hybrid dependence)

**Goal:** Hybrid (X25519+ML-KEM, RSA dual-unwrap) remains the **bridge**, not the forever state.

1. Document and expose a **destination profile**: `ML-KEM-768` (+ `ML-DSA-65`) with AES-256-GCM envelopes; hybrid marked `transition-only`.  
2. Planning waves: Wave A hybrid rewrap → Wave B dual-sign → Wave C retire classical KEM/signature from new writes → Wave D cert/PKI cutover (manual / operator).  
3. Policy: block silent downgrade; allow explicit documented downgrade only under audit (already present — extend to posture `emergency`).  
4. Keep SLH-DSA as **evaluation** for firmware/code-signing niches — do not make it the default app signature.

**Exit:** Plan output names a pure-PQ end state and which assets are still classical-dependent.

### Wave 3 — Historical ciphertext & recovery playbook (the hard truth)

**Goal:** Operators understand what **cannot** be saved cryptographically after a classical RSA break.

1. Classify findings with `classifyRsaUsage` outcomes (already in `migration/execution/direct-rsa.ts`):  
   - key-transport envelope → rewrap DEK under hybrid/PQ while private key still works  
   - direct RSA data → authorized decrypt-once + re-encrypt; retain original  
   - signatures / certs → dual-sign / PKI path — not ML-KEM  
2. Add a **“break glass while keys still work”** checklist to docs + report appendix:  
   - inventory RSA private-key custody  
   - prioritize long-retention backups/DB wraps  
   - run restore drills after rewrap  
   - assume **recorded ciphertext may already be lost** if private keys or HNDL copies exist  
3. Recovery: checkpoint + retain legacy blobs until validation passes (existing rollback paths — wire into urgency docs).

**Exit:** Report/docs state clearly: urgency rewrap reduces *future* exposure; it does not un-leak past harvests.

### Wave 4 — Custody & cutover realism (only after Waves 1–3)

**Goal:** Move sealed adapters toward real custody without false hardware claims.

1. Keep SoftHSM classical RSA as **fixture**, not “hardware validated.”  
2. Prioritize one real adapter path behind existing interfaces (vendor PKCS#11 **or** one cloud KMS) — track under `gates/hsm-kms`, update `LIMITATIONS.md`.  
3. Cert/TLS: assessment + sequencing only; never auto-replace production certs.  
4. Prefer provider-swappable FIPS modules for regulated pilots; do not claim whole-product FIPS 140-3.

**Exit:** Limitation statuses move with gate evidence — not marketing copy.

---

## What to change in-repo (preferred touch points)

| Concern | Prefer these paths |
|---------|-------------------|
| Scoring / maturity | `engines/risk/*`, assessment facades in `migration/assessment`, `migration/estate/assess-enterprise.ts` |
| RSA classification | `migration/execution/direct-rsa.ts`, `migration/execution/index.ts` |
| Planning waves | `migration/planning/*`, `migration/workflows/targets.ts` |
| Report / dashboard copy | reporting under `core/reporting/*`, `src/components/migration/*`, CLI `cli/pqc-migrate.ts` |
| Policy / downgrade | `core/policy-engine/*` |
| Standards & claims | `docs/security/cryptographic-standards.md`, `docs/design/threat-model.md`, `README.md`, `LIMITATIONS.md` |
| Estate demo | `examples/enterprise-estate`, `docs/pilot/enterprise-pilot-acceptance.md` |

Do **not** invent parallel contracts. Extend `CONTRACTS.md` in the same change when schemas/HTTP/CLI flags change.

---

## Agent workflow (this skill)

When invoked:

1. Re-read threat posture: **rumor ≠ break**; plan for compressed timelines anyway.  
2. Waves 1–4 are **landed** on main — prefer custody followthrough (live cloud KMS soak) or pilot ops unless the user names an earlier wave.  
3. Keep version **0.1.0**; do not open platform 0.2.0 casually (independent GATE product versions may advance).  
4. Implement against `docs/design/architecture.md` + `CONTRACTS.md`; update both when behavior changes.  
5. Add tests that lock posture ranking and claim honesty (no “broken today” strings in default report output).  
6. Update `LIMITATIONS.md` when custody/pure-PQ gaps change.  
7. Run `npm test` and relevant gates; preserve pilot estate coherence (162 tests (floor ≥157)).  
8. Commit messages name the urgency outcome (e.g. “assess: elevated RSA posture ranking”), not news headlines.

---

## Out of scope

- Declaring RSA-2048 factually broken in product UI/docs without public evidence  
- Proprietary “post-AI” or “quantum-immune” algorithms  
- Automatic production certificate replacement  
- Rewriting the seven engines or abandoning hybrid bridges prematurely  
- Treating coverage/scanner green as “quantum-safe deployment”  
- Panic version bumps or replacing the enterprise pilot demo with rumor marketing  

---

## Comms template (safe language)

Use in README / report banners:

- **Baseline:** “RSA-2048 remains the public baseline for classical hardness; this tool prioritizes quantum / HNDL migration.”  
- **Elevated:** “Operator selected elevated posture: prioritize RSA-1024 and long-lived RSA key-transport for accelerated migration planning. This is not a claim that RSA-2048 is broken.”  
- **Emergency:** “Operator selected emergency posture: treat all RSA key-transport and signature authentication as immediate cutover candidates while private keys remain usable. This is not a claim that RSA-2048 is broken — verify external cryptanalysis evidence independently.”

---

## Success checklist

- [x] Operator can select `baseline` / `elevated` / `emergency` posture in assess/report  
- [x] Enterprise estate demo ranks RSA wraps/certs higher under elevated/emergency  
- [x] Plan output names pure-PQ destination and remaining classical dependencies  
- [x] Historical RSA playbook is visible in docs + report appendix  
- [x] No default copy claims RSA-2048 is classically broken today  
- [x] `npm test` + gates still green; version remains `0.1.0`  
- [x] `LIMITATIONS.md` still honest about HSM/KMS and FIPS  
- [ ] Live cloud KMS soak evidence for GATE `0.2.0-cloud` (mock is scaffolding only)  
- [ ] Human: invite one design partner (`docs/pilot/design-partner-invite.md`)  

---

## Historical Wave 1 PR (landed)

1. Added `riskPosture` to assessment options + report schema (`CONTRACTS.md`).  
2. Ranking boosts for RSA-1024 and long-lived RSA wraps.  
3. Banner + executive “72-hour actions” section.  
4. Tests on `examples/enterprise-estate` under `elevated`.  
5. Docs: skill linked from root `SKILL.md` / README.

## Suggested next engineering PR

1. One real cloud KMS adapter behind the alias interface + soak evidence pack.  
2. Keep `cloud-kms-mock` `live: false`; do not promote GATE on mock alone.  
3. Update `LIMITATIONS.md` L-HSM-02 + `gates/hsm-kms/GATE.md` only with gate evidence.

*PQC Migrate — ready for compressed RSA timelines without false break claims.*
