# Product differentiation — PQC Migrate v0.1.0

**Review date (UTC):** 2026-11-30  
**Constraint:** Documentation analysis only. No production code changes. No version bump.  
**Bases:** [`competitive-landscape.md`](./competitive-landscape.md) · [`competitive-capability-matrix.md`](./competitive-capability-matrix.md) · repo-verified limitations ([`LIMITATIONS.md`](../LIMITATIONS.md), [`provider-compatibility.md`](./migration/provider-compatibility.md))

---

## What “differentiation” means here

Differentiation is **not** “more cells filled than DigiCert.” It is a **reproducible reason** an organization would run PQC Migrate for a job that other tools do not already own — or would run it **alongside** them.

This review refuses unsupported superiority claims. Where commercial depth was not executed, we state **unknown**, not **worse**.

---

## Where PQC Migrate is competitive (repo-verified)

| Theme | Evidence | Why it matters to enterprises |
|-------|----------|-------------------------------|
| **Local-first visibility + planning** | CLI discover/assess/plan/report; inventory stays on-prem unless operator exports (**RV**) | Regulated orgs often cannot ship crypto estate maps to a SaaS CBOM cloud on day one |
| **Honest capability states** | Provider matrix + LIMITATIONS + claim verifier + four progressive gates (**RV**) | Auditors distrust “PQC ready 87%” dashboards without evidence grades |
| **Hybrid transition model** | Classical ↔ PQ coexistence, sequencing, rollback-oriented migration model; ML-KEM/ML-DSA via providers (**RV**) | Matches NIST/hybrid guidance without forcing overnight RSA retirement |
| **Executable readiness demo** | `demo:migration-readiness` — **22/22** independently reproduced; silent-downgrade refusal + in-memory checkpoint restore (**RV**) | Gives design partners a single command that exercises inventory→hybrid→rollback without claiming production orchestration |
| **Vendor-neutral providers** | Modular providers; SoftHSM fixture and AWS adapter explicitly *not* over-claimed (**RV**) | Avoids lock-in to a single CA or sensor vendor for planning work |
| **Reproducible pilot pack** | Reference estate demo, evidence register, design-partner checklist (**RV**) | Independent evaluation is the stated next milestone — process differentiation |

**Positioning that remains credible:** infrastructure visibility and migration-planning layer for a **safe transition** toward NIST PQC — not an RSA drop-in, not a claim that RSA-2048 is classically obsolete today.

---

## Where PQC Migrate is behind (public evidence)

| Gap | Who is ahead (public) | Grade |
|-----|------------------------|-------|
| **CycloneDX CBOM emit/ingest** | PQC-MAT, CBOMkit, DigiCert (export), IBM Explorer (generate), SandboxAQ (ingest) | PM **—** (**RV**); peers **Y** (**SV/DS**) |
| **Deep multi-language AST/CodeQL discovery** | PQC-MAT (CodeQL), IBM Explorer (multi-lang analysis) | PM **P** regex/API hints (**RV**) |
| **Network-scale PQC protocol probing** | pqcscan; PQC-MAT VECTOR-Network; SandboxAQ network analyzer | PM TLS/SSH assess differs in job (**RV**) |
| **Enterprise multi-sensor correlation + impact simulation** | SandboxAQ Impact Assessment (**DS**); commercial suites | PM **—** / partial runtime alpha (**RV**) |
| **CA-integrated certificate remediation** | DigiCert Quantum Central (**DS**) | PM cert plan only; no auto-replace (**RV**) |
| **Hardware HSM / live cloud KMS proven** | Commercial custody ecosystems (**DS**); PM SoftHSM + adapter-ready only (**RV**) |
| **Production hardening claims** | Commercial products market production use (**DS/M**); PQC-MAT explicitly research (**SV**); PM pilot-readiness phase (**RV**) |

Behind ≠ “must clone.” Several gaps are better closed by **interop** than by re-implementing CodeQL, a CA, or a packet broker.

---

## Where a distinctive market position is plausible

The open niche that is **not** already saturated by a single dominant OSS peer:

> **Vendor-neutral, local-first crypto-estate planning with hybrid migration validation and auditable honesty gates — that speaks CBOM to the rest of the ecosystem.**

Evidence for each clause:

| Clause | Support |
|--------|---------|
| Vendor-neutral / local-first | Apache-2.0; on-box CLI (**RV**); vs DigiCert/SandboxAQ commercial gravity (**DS**) |
| Estate planning + hybrid validation | discover→assess→plan→hybrid→validate in one OSS tree (**RV**); OQS/pqcscan do not own this whole loop (**SV**) |
| Auditable honesty | LIMITATIONS + provider states + gates (**RV**) — uncommon as a product surface |
| Speaks CBOM | **Not yet** (**RV** gap) — see opportunities below |

PQC-MAT is the closest open peer on inventory/score, but it **disclaims production hardening** and does not ship hybrid provider orchestration + progressive custody gates as PQC Migrate does (**SV** vs **RV**). That is complementarity, not a feature-count contest.

---

## Three highest-value opportunities

Prioritization weights (equal unless noted): customer demand · technical feasibility · competitive differentiation · enterprise adoption value · maintenance cost.  
**Rule:** opportunities must not invent features solely to match competitors; prefer leverage of existing engines and external OSS.

### Opportunity 1 — CycloneDX CBOM interchange (export first, then ingest)

| Criterion | Assessment |
|-----------|------------|
| Customer demand | High — auditors and procurement increasingly ask for CBOM; DigiCert/IBM/SandboxAQ already speak it (**DS/SV**) |
| Technical feasibility | High — map existing discovery/assessment objects to CycloneDX 1.6 `cryptographic-asset` (schema public) |
| Differentiation | High — becomes the **planning layer that consumes/produces CBOM** without needing to beat CodeQL depth |
| Enterprise adoption | High — unlocks design-partner interchange with CBOMkit / PQC-MAT / Explorer exports |
| Maintenance cost | Medium — schema evolution + golden fixtures; lower than owning a CodeQL pack |
| **Priority** | **#1** |

Detail: [`cbom-interoperability-roadmap.md`](./cbom-interoperability-roadmap.md). Preserve v0.1.0 until an intentional minor that ships CBOM behind tests — this assignment does **not** implement it.

### Opportunity 2 — Composable OSS toolchain adapters (pqcscan + OQS evidence cells)

| Criterion | Assessment |
|-----------|------------|
| Customer demand | Medium-high — operators already use pqcscan for perimeter PQC support and OQS for TLS experiments (**SV**) |
| Technical feasibility | High — ingest pqcscan JSON into estate assess; promote OpenSSL OQS interop cell from soft-skip to documented optional pass when module present (**RV** already sketches optional cell) |
| Differentiation | High — “orchestrate best-of-breed OSS” vs rebuild scanners; reinforces vendor neutrality |
| Enterprise adoption | Medium — shrinks “why another scanner?” objection |
| Maintenance cost | Low-medium — adapter contracts + fixtures; upstream tools own crypto/protocol churn |
| **Priority** | **#2** |

Do **not** re-implement pqcscan’s probe set or fork liboqs. Document adapter boundaries and evidence grades.

### Opportunity 3 — Evidence-pack productization for design-partner pilots

| Criterion | Assessment |
|-----------|------------|
| Customer demand | High for the stated next milestone (independent org evaluation) (**RV** project phase) |
| Technical feasibility | High — REGISTER, reference estate demo, gates, claim verifier already exist (**RV**) |
| Differentiation | High vs brochure “readiness %”; few peers publish SoftHSM≠HSM / mock≠live invariants as product UX |
| Enterprise adoption | High — shortens security review cycles |
| Maintenance cost | Low — mostly documentation, CI artifacts, and pilot packaging (already started) |
| **Priority** | **#3** |

This is **not** a new engine. It is packaging the honesty system as the thing partners evaluate: reproducible estate run → evidence bundle → accepted/partial/open limitations. Commercial dashboards rarely expose equivalent negative evidence (**NO**/observation).

---

## Explicit non-goals (this review)

| Non-goal | Reason |
|----------|--------|
| Match DigiCert CA remediation | Wrong job; partner via CBOM/cert metadata instead |
| Match SandboxAQ multi-sensor enforcement | Capital- and maintenance-heavy; no evidence PM should own packet brokers |
| Replace OQS as primitive library | OQS already is the ecosystem primitive supplier (**SV**); PM should remain provider-swappable |
| Ship CodeQL packs solely because PQC-MAT has them | High maintenance; prefer CBOM ingest from MAT/CBOMkit |
| Claim “best PQC platform” | Forbidden without head-to-head reproducible comparative evidence |

---

## Recommendation (evidence-based)

1. **Compete** on local-first hybrid planning + auditable honesty — already evidenced in `0.1.0`.  
2. **Close the CBOM gap** as the next intentional interoperability milestone (not a vanity feature race).  
3. **Compose** with pqcscan and OQS rather than cloning them.  
4. **Sell the pilot evidence pack** as the enterprise adoption wedge.  
5. Treat DigiCert / IBM / SandboxAQ as **ecosystem neighbors** (export/import, design-partner coexistence), not scoreboard enemies.

### Operational readiness milestone (verified 2026-11-30)

Independent reproduction confirmed the executable demo claim (**22/22**). Differentiation update:

| Credit | Limit |
|--------|-------|
| Rare OSS combo: discover synthetic estate → real hybrid crypto phases → policy anti-downgrade → executable checkpoint restore | Estate is **demo fixtures**, not a customer production app |
| Rollback is **code-executed**, not brochure-only | State is **in-memory** for the demo run |
| Silent downgrade refusals are **policy-executed** | Optional-provider “outage” step does not inject failure |

Do **not** market this milestone as production-ready migration orchestration versus DigiCert / IBM / SandboxAQ.

Full step map: [`migration/operational-readiness-verification.md`](./migration/operational-readiness-verification.md).

---

## Final market statement suitable for partners

> PQC Migrate is competitive as a **local, vendor-neutral migration-planning and evidence layer**, now with a **reproducible operational readiness demonstration** (classical/hybrid/PQ paths, anti-downgrade, executable demo rollback). It is behind commercial multi-sensor and CA platforms on breadth of ingest/remediation, and behind CBOM-native open tools on interchange — until CBOM export/ingest ships. Its distinctive position is **honest, hybrid-aware planning that can interoperate** with CBOM producers and protocol scanners without requiring organizations to replace their CA or sensor stack — and without over-claiming the readiness demo as production orchestration.
