# PQC Migrate

**Open-source engines for [CRI — Cryptographic Resilience Intelligence](#cri--cryptographic-resilience-intelligence)**  
**Package:** [`0.1.0`](./package.json) · **License:** [Apache-2.0](./LICENSE)

This repository ships **local-first** discovery, assessment, migration-planning, and assurance tooling that organizations can run inside their own infrastructure. The product identity of the broader platform is **CRI — Cryptographic Resilience Intelligence**. **CRI-RI — Cryptographic Research Intelligence** is a **core capability inside CRI** (research → applicability → asset exposure signals) — not a separate product brand, and not the whole platform.

It is **not** a drop-in RSA replacement, **not** a claim that RSA-2048 is classically broken today, and **not** third-party certification or FIPS 140-3 validation. **Vision ≠ available functionality** — see the [resilience lifecycle matrix](#cri-resilience-lifecycle--status-matrix).

![PQC Migrate social preview](./docs/media/social-preview.jpg)

**Navigate:** [CRI](#cri--cryptographic-resilience-intelligence) · [Lifecycle matrix](#cri-resilience-lifecycle--status-matrix) · [Demo](#demo) · [Quick start](#quick-start) · [Architecture](#architecture) · [Capabilities](#implemented-capabilities) · [Security](#security-model-and-trust-boundaries) · [Testing](#testing-and-verification) · [Limitations](./LIMITATIONS.md) · [Docs](./docs/README.md)

---

## CRI — Cryptographic Resilience Intelligence

**CRI** is the overarching **platform** vision: help organizations stay resilient as cryptographic assumptions change — by connecting inventory, research intelligence, exposure assessment, migration planning, evidence, and reassessment.

| Name | Role |
|------|------|
| **CRI** | **Cryptographic Resilience Intelligence** — platform / lifecycle across resilience domains |
| **CRI-RI** | **Cryptographic Research Intelligence** — capability *inside* CRI that connects allowlisted research disclosures to inventory with evidence-backed exposure states |
| **`pqc-migrate` (this package)** | Usable local engines and demos that **contribute to** CRI domains today (discover / assess / plan / hybrid-PQ demos / assurance). They do **not** complete every CRI domain. |

![CRI platform hierarchy](./assets/readme/cri-platform-hierarchy.svg)

**Holds (do not blur):** CRI-00 remains **`EXTERNAL_HOLD`** (org owners `OWNER_UNKNOWN`; `ACCEPTED_RISK=0`; org-authoritative CONFIRMED alerts **blocked**). Automatic production certificate/key replace is **`FORBIDDEN`**. Enterprise readiness and certification are **not claimed**. Further CRI surface needs explicit grants — see [`docs/README.md`](./docs/README.md) and [`docs/external-holds/`](./docs/external-holds/).

> **Responsible quantum-threat language:** RSA-2048 and similar classical PKI are treated as **vulnerable to sufficiently capable quantum computers**. This project does **not** claim a demonstrated classical break of RSA-2048.

---

## CRI resilience lifecycle — status matrix

Status classes used below:

| Class | Meaning |
|-------|---------|
| **implemented** | Runnable on tip with synthetic/local fixtures for the stated scope |
| **partial** | Real code path; incomplete vs platform vision or org-authoritative use |
| **experimental** | Lab / epic slice; must not be narrated as complete |
| **proposed** | Designed or scaffolded; not a usable product claim |
| **blocked** | Waiting on external hold or missing evidence |
| **unauthorized** | Explicitly out of current grant / forbidden as a Worker claim |

| # | Domain | Status | How usable engines map today | Vision note (not claimed done) |
|---|--------|--------|------------------------------|--------------------------------|
| 1 | Discovery / inventory | **implemented** (local) | `discover`, `demo:discovery`, CBOM export/validate | Complete enterprise / cloud collectors |
| 2 | Research intelligence (**CRI-RI**) | **partial** (lab) | `demo:intelligence` (synthetic); CRI shared research model under `docs/cri/` | Production threat-intel feeds; remote NIST/CISA/NVD live by default |
| 3 | Parameter-aware vulnerability / applicability | **partial** | CRI ENG / shared model; CIRG demos are lab | Org-authoritative applicability closure |
| 4 | Asset-level exposure assessment | **partial** | Intelligence exposure states; assess scores | Org-authoritative CONFIRMED (**blocked** by CRI-00) |
| 5 | Resilience posture | **partial** | `assess`, `maturity`, operator posture dial | Certified posture / security guarantees |
| 6 | Quantum / migration readiness | **implemented** (synthetic) | `demo:migration-readiness` **26/26** | Fleet readiness across real estates |
| 7 | Agility / lifecycle | **experimental** | CRI-05 epic slice exists; **≠ agility complete** | Cryptographic-agility-complete (**EXTERNAL_HOLD**) |
| 8 | Migration planning / validation | **implemented** (planning); execution **unauthorized** as fleet mutator | `plan`, `report`, local simulate / demos | Production orchestration / auto cutover |
| 9 | Evidence, provenance, assurance | **implemented** (local; limitations travel) | `demo:migration-assurance` **5/5**; P0.1 **PASS_WITH_LIMITATIONS** | Third-party attestation; power-loss certification |
| 10 | Continuous reassessment | **proposed** / not ready | Ops ingest packs exist; **do not** emit `CONTINUOUS_INGESTION_READY` | Continuous ingestion ready / production scale |

![Workflow](./assets/readme/workflow-lifecycle.svg)

---

## Why this matters

Classical public-key algorithms remain widely deployed. Organizations also face **harvest-now, decrypt-later** risk. CRI’s intended resilience loop is: **see inventory → interpret research → judge exposure → decide migration posture → prove evidence → reassess**. Only some of those steps are **implemented** on tip for synthetic labs; the matrix above is authoritative for what is available vs vision.

---

## Demo

### Product walkthrough (15–30 min, narrated)

Opens with **CRI platform vision**, demos **executable features only**, and includes a **research intelligence → asset exposure → resilience decisions** section (`demo:intelligence` + assess/plan), then readiness/assurance. Synthetic fixtures throughout.

![Product demo preview](./docs/media/product-demo-preview.gif)

| Artifact | Path |
|----------|------|
| Narrated MP4 | [`videos/product-demo/pqc-migrate-product-demo.mp4`](./videos/product-demo/pqc-migrate-product-demo.mp4) |
| Subtitles | [`videos/product-demo/pqc-migrate-product-demo.srt`](./videos/product-demo/pqc-migrate-product-demo.srt) |
| Thumbnail | [`videos/product-demo/thumbnail.jpg`](./videos/product-demo/thumbnail.jpg) |
| Duration / size | [`videos/product-demo/PRODUCT-DEMO-DURATION.txt`](./videos/product-demo/PRODUCT-DEMO-DURATION.txt) |
| Chapters · narration · reproduce | [`docs/product-demo/`](./docs/product-demo/) |

```bash
bash scripts/record-product-demo.sh   # regenerate from real CLI + narration
```

**Honesty:** SoftHSM ≠ physical HSM · `cloud-kms-mock` ≠ live cloud · KATs ≠ FIPS · synthetic ≠ production · CRI-00 **EXTERNAL_HOLD** · packaging is **not** self-approved IR.

### Short assurance capture (terminal)

![Assurance demo GIF](./docs/media/assurance-demo.gif)

```bash
npm run demo:migration-readiness   # 26/26 (synthetic + assurance bind)
npm run demo:migration-assurance   # 5/5
npm run test:assurance:p0-1        # 19/19
```

### Estate discovery walkthrough (design-partner)

Synthetic `examples/sample-estate` only — discover → assess → plan → report. Does **not** demonstrate the full assurance stack or CRI-RI research path.

https://github.com/user-attachments/assets/19925722-2e3f-4e39-9572-7dff306291bc

---

## Quick start

**Prerequisites:** Node.js `^20.19.0 || ^22.13.0 || >=24`, npm, git.

```bash
git clone <this-repo>
cd pqc-migrate
npm ci
npm run pqc -- --version   # expect pqc-migrate 0.1.0

# Discover / assess / plan / report (synthetic estate)
npm run pqc -- discover --path ./examples/sample-estate
npm run pqc -- assess --path ./examples/sample-estate
npm run pqc -- plan --path ./examples/sample-estate
npm run pqc -- report --path ./examples/sample-estate --format html --out /tmp/pqc-report.html

# CRI-RI style research → exposure (synthetic lab only)
npm run demo:intelligence

# CBOM
npm run pqc -- cbom export --path ./examples/sample-estate --out /tmp/pqc-cbom.json
npm run pqc -- cbom validate --file /tmp/pqc-cbom.json

# Migration demos
npm run demo:migration-readiness
npm run demo:migration-assurance

# Discovery engine (synthetic lab)
npm run demo:discovery

# Tests
npm test
npm run test:assurance:p0-1

# Optional dashboard / docs UI
npm run dev -- --port 3457
# http://127.0.0.1:3457/docs
```

Install matrix: [`docs/getting-started/install.md`](./docs/getting-started/install.md).  
Package is `"private": true` today — install from source/git.

**Honesty invariants:** SoftHSM ≠ physical HSM · `cloud-kms-mock` ≠ live cloud · KATs ≠ FIPS · CRI-00 EXTERNAL_HOLD.

---

## Architecture

![Architecture overview](./assets/readme/architecture-overview.svg)

![RSA/ECDH application → PQC migration architecture](./docs/media/rsa-ecdh-pqc-migration-architecture.png)

Components map to `engines/`, `core/`, `migration/` (including `migration/assurance/`), `discovery/`, `intelligence/`, `cri/`, `infrastructure/`, and `cli/`. The optional dashboard under `src/` does not hold private keys.

Diagram assets: [`assets/readme/`](./assets/readme/).

---

## Implemented capabilities

### Post-quantum cryptography

| Item | Detail | How to verify |
|------|--------|----------------|
| ML-KEM | 512 / 768 / 1024 via default `@noble/post-quantum` | `npm run test:gate:pqc` |
| ML-DSA | 44 / 65 / 87 via noble | same |
| Provider abstraction | noble, mlkem-js, mldsa-wasm, openssl classical, SoftHSM fixture, … | [`docs/migration/provider-compatibility.md`](./docs/migration/provider-compatibility.md) |
| Hybrid workflows | classical-only → hybrid-dual → pq-primary / pq-only | `npm run demo:migration-readiness` |

**Not claimed:** whole-product FIPS 140-3; OpenSSL OQS PQ as verified default execution; full independent hybrid multi-provider stack.

### Discovery / inventory & CBOM

```bash
npm run demo:discovery
npm run pqc -- cbom export --path ./examples/sample-estate
npm run pqc -- cbom validate --file <cbom.json>
```

**Not claimed:** complete enterprise discovery, cloud collectors, full network visibility. Live TLS probes require explicit authorize + budgets.

### CRI-RI — research intelligence → exposure (lab)

```bash
npm run demo:intelligence
npm run test:intelligence
```

Connects allowlisted **synthetic** disclosures to inventory with evidence-backed exposure states (never silently confirming weak claims). Remote NIST/CISA/NVD adapters are registered but **disabled** in v1.  
**Not claimed:** production threat-intel feed; org-authoritative CONFIRMED (CRI-00 EXTERNAL_HOLD); certification of research validity.

Deeper CRI packs: [`docs/cri/`](./docs/cri/) · roadmap: [`docs/roadmap/cryptographic-resilience-intelligence-roadmap.md`](./docs/roadmap/cryptographic-resilience-intelligence-roadmap.md).

### Assess / plan / report (resilience decisions)

```bash
npm run pqc -- assess --path ./examples/sample-estate
npm run pqc -- plan --path ./examples/sample-estate
npm run pqc -- report --path ./examples/sample-estate --format html --out /tmp/pqc-report.html
```

Scores and maturity levels are **prioritization aids**, not security guarantees. Planning outputs are **not** a fleet mutator.

### Migration assurance

| Item | Status | Command |
|------|--------|---------|
| Operation-bound evidence | Implemented | `npm run demo:migration-assurance` |
| Downgrade / outage refuse | Implemented | same |
| Process-crash rollback | Implemented | exit 77 → rolled-back |
| P0.1 containment | Implemented; IR **PASS_WITH_LIMITATIONS** | `npm run test:assurance:p0-1` |

---

## Security model and trust boundaries

| Control | What it provides | What it does not |
|---------|------------------|------------------|
| HMAC trust receipts | Integrity vs writers who cannot access `private/trust.key` | Third-party attestation |
| Independent policy verification | Rejects unauthorized classical downgrades | Trusting runner success flags alone |
| Evidence digests + durable commit | Fail-closed parse | Power-loss certification |
| Path containment (P0.1) | Symlink / traversal rejection | Privileged remount races |

![Honesty invariants](./assets/readme/honesty-invariants.svg)

---

## Testing and verification

Measured on packaging tip (re-run before citing): **856** passed · **3** skipped (`npm test`).

| Area | Command | What it verifies |
|------|---------|------------------|
| Full suite | `npm test` | Unit + integration |
| Intelligence (CRI-RI lab) | `npm run test:intelligence` | Synthetic research → exposure |
| P0.1 containment | `npm run test:assurance:p0-1` | **19/19** |
| Migration readiness | `npm run demo:migration-readiness` | **26/26** |
| Migration assurance | `npm run demo:migration-assurance` | **5/5** |

**Do not conflate:** unit/integration tests ≠ independent interoperability ≠ third-party certification ≠ CRI platform complete.

---

## Repository layout

| Path | Purpose |
|------|---------|
| `engines/` · `core/` · `migration/` | Usable migration / assurance engines |
| `discovery/` · `intelligence/` · `cri/` | Discovery + CRI-RI research intelligence |
| `cli/` | `pqc-migrate` CLI |
| `assets/readme/` | README diagrams (incl. CRI hierarchy) |
| `docs/product-demo/` | Narrated product demo pack |
| `videos/product-demo/` | Narrated MP4 + SRT + thumbnail |
| `docs/` | CRI roadmaps, holds, pilot, assurance |

---

## Roadmap

| Near term | Later / gated |
|-----------|----------------|
| Design-partner pilot (human) | CRI-00 org disposition (EXTERNAL_HOLD) |
| Keep honesty gates current | Continuous reassessment ready token (not claimed) |
| Independent review of this packaging | Production orchestration; enterprise certification (**not claimed**) |

---

## Contributing

[`CONTRIBUTING.md`](./CONTRIBUTING.md) · [`SECURITY.md`](./SECURITY.md)

Keep v0.1.0 stable unless a deliberate release decision says otherwise.  
**This README / demo packaging is not self-approved independent review.**

---

## License

Apache-2.0 — see [LICENSE](./LICENSE).
