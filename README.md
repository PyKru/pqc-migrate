# PQC Migrate

**Open-source engines for [CRI — Cryptographic Resilience Intelligence](./docs/cri-docs-01/product-overview.md)**  
**Package:** [`0.1.0`](./package.json) · **License:** [Apache-2.0](./LICENSE)

Local-first discovery, assessment, migration planning, and assurance tooling you run inside your own infrastructure. **CRI** is the platform identity; **CRI-RI** (Cryptographic Research Intelligence) is a capability *inside* CRI — not a separate product. This package is still named **`pqc-migrate`** (rename deferred).

It is **not** a drop-in RSA replacement, **not** a claim that RSA-2048 is classically broken today, and **not** third-party certification or FIPS 140-3 validation. **Vision ≠ available functionality** — see the [lifecycle matrix](#cri-resilience-lifecycle--status-matrix) and the [documentation truth matrix](./docs/cri-docs-01/documentation-truth-matrix.md).

![PQC Migrate social preview](./docs/media/social-preview.jpg)

**Navigate:** [Quick start](#quick-start) · [Docs suite](./docs/cri-docs-01/) · [Demo](#demo) · [Architecture](#architecture) · [Testing](#testing-and-verification) · [Limitations](./LIMITATIONS.md) · [Full docs index](./docs/README.md)

---

## CRI — Cryptographic Resilience Intelligence

| Name | Role |
|------|------|
| **CRI** | Cryptographic Resilience Intelligence — platform lifecycle across resilience domains |
| **CRI-RI** | Cryptographic Research Intelligence — research → applicability → exposure signals (lab/partial on tip) |
| **`pqc-migrate`** | This package — usable local engines that **contribute to** CRI domains today |

![CRI platform hierarchy](./assets/readme/cri-platform-hierarchy.svg)

**Holds (do not blur):** CRI-00 remains **`EXTERNAL_HOLD`** (`OWNER_UNKNOWN`; `ACCEPTED_RISK=0`; org-authoritative CONFIRMED **blocked**). Automatic production certificate/key replace is **`FORBIDDEN`**. Enterprise readiness and certification are **not claimed**. See [`docs/external-holds/`](./docs/external-holds/).

> **Responsible quantum-threat language:** RSA-2048 and similar classical PKI are treated as **vulnerable to sufficiently capable quantum computers**. This project does **not** claim a demonstrated classical break of RSA-2048.

---

## CRI resilience lifecycle — status matrix

| Class | Meaning |
|-------|---------|
| **implemented** | Runnable on tip with synthetic/local fixtures for the stated scope |
| **partial** | Real code path; incomplete vs platform vision or org-authoritative use |
| **experimental** | Lab / epic slice; must not be narrated as complete |
| **proposed** | Designed or scaffolded; not a usable product claim |
| **blocked** / **unauthorized** | External hold, missing evidence, or out of grant |

| # | Domain | Status | How engines map today |
|---|--------|--------|------------------------|
| 1 | Discovery / inventory | **implemented** (local) | `discover`, `demo:discovery`, certificates FS vertical, CBOM |
| 2 | Research intelligence (CRI-RI) | **partial** (lab) | `demo:intelligence` (synthetic) |
| 3 | Parameter-aware applicability | **partial** | CRI ENG / CIRG lab demos |
| 4 | Asset-level exposure | **partial** | Lab exposure states; org CONFIRMED **blocked** (CRI-00) |
| 5 | Resilience posture | **partial** | `assess`, `maturity`, posture dial |
| 6 | Migration readiness | **implemented** (synthetic) | `demo:migration-readiness` **26/26** |
| 7 | Agility / lifecycle | **experimental** | CRI-05 epic slice ≠ agility complete |
| 8 | Migration planning / validation | **implemented** (planning); execution **unauthorized** as fleet mutator | `plan`, `report`, local simulate |
| 9 | Evidence / assurance | **implemented** (local; limitations travel) | `demo:migration-assurance` **5/5**; P0.1 **PASS_WITH_LIMITATIONS** |
| 10 | Continuous reassessment | **proposed** / not ready | Do **not** emit `CONTINUOUS_INGESTION_READY` |

![Workflow](./assets/readme/workflow-lifecycle.svg)

---

## Quick start

**Prerequisites:** Node.js `^20.19.0 || ^22.13.0 || >=24`, npm, git. Package is `"private": true` — install from source.

```bash
git clone <this-repo> && cd pqc-migrate
npm ci
npm run pqc -- --version   # pqc-migrate 0.1.0

# Estate path (synthetic)
npm run pqc -- discover --path ./examples/sample-estate
npm run pqc -- assess --path ./examples/sample-estate
npm run pqc -- plan --path ./examples/sample-estate
npm run pqc -- report --path ./examples/sample-estate --format html --out /tmp/pqc-report.html

# Certificates filesystem vertical (Model B + provenance overlay)
npm run pqc -- discovery run --path ./examples/discovery-lab/certs \
  --collectors certificates --out /tmp/certs-inventory.json

# CBOM — export uses --path; validate uses --file
npm run pqc -- cbom export --path ./examples/sample-estate --out /tmp/pqc-cbom.json
npm run pqc -- cbom validate --file /tmp/pqc-cbom.json

# Migration demos (synthetic)
npm run demo:migration-readiness   # 26/26
npm run demo:migration-assurance   # 5/5
```

Full guide: [`docs/cri-docs-01/quick-start.md`](./docs/cri-docs-01/quick-start.md) · CLI: [`docs/cri-docs-01/cli-reference.md`](./docs/cri-docs-01/cli-reference.md) · Walkthrough: [`docs/cri-docs-01/end-to-end-walkthrough.md`](./docs/cri-docs-01/end-to-end-walkthrough.md)

**Honesty invariants:** SoftHSM ≠ physical HSM · `cloud-kms-mock` ≠ live cloud · KATs ≠ FIPS · certificates provenance ≠ certification / ≠ INV-CUST · CRI-00 EXTERNAL_HOLD · planning ≠ execution ≠ production cutover.

---

## Demo

### Narrated product walkthrough (existing asset)

| Artifact | Path |
|----------|------|
| Narrated MP4 (~18:58) | [`videos/product-demo/pqc-migrate-product-demo.mp4`](./videos/product-demo/pqc-migrate-product-demo.mp4) |
| Pack | [`docs/product-demo/`](./docs/product-demo/) |
| CRI-DOCS-01 recording package | [`docs/cri-docs-01/demo/`](./docs/cri-docs-01/demo/) (**NOT RECORDED** this slice — full script + expected outputs) |

![Product demo preview](./docs/media/product-demo-preview.gif)

### Short assurance capture

![Assurance demo GIF](./docs/media/assurance-demo.gif)

```bash
npm run demo:migration-readiness
npm run demo:migration-assurance
npm run test:assurance:p0-1        # 19/19; IR PASS_WITH_LIMITATIONS
```

---

## Architecture

Capability façades (`capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}`) sit over existing SoT trees (`cri/`, `discovery/`, `migration/`, `cvr/`, …). Working CLI SoT remains [`cli/pqc-migrate.ts`](./cli/pqc-migrate.ts); `apps/cli` is a thin discovery entry only.

![Architecture overview](./assets/readme/architecture-overview.svg)

Deep docs: [`docs/cri-docs-01/architecture.md`](./docs/cri-docs-01/architecture.md) · diagrams: [`docs/cri-docs-01/diagrams/`](./docs/cri-docs-01/diagrams/) · normative blueprint: [`docs/design/architecture.md`](./docs/design/architecture.md) · contracts: [`CONTRACTS.md`](./CONTRACTS.md)

---

## Implemented capabilities (summary)

| Area | Verify | Not claimed |
|------|--------|-------------|
| ML-KEM / ML-DSA via noble + providers | `npm run test:gate:pqc` · `npm run pqc -- selftest` | Whole-product FIPS 140-3; OQS as default PQ exec |
| Local discovery + certificates FS vertical + CBOM 1.6 | `demo:discovery` · certificates `discovery run` · `cbom export/validate` | Cloud collectors; enterprise completeness; provenance as certification |
| Assess / plan / report / maturity | CLI on `examples/sample-estate` | Scores as security guarantees; fleet mutator |
| Migration readiness + assurance | demos **26/26** · **5/5** | Fleet orchestration; power-loss cert; 3P attestation |
| CRI-RI / CVR lab | `demo:intelligence` · `demo:cvr:*` · `demo:cri*` | Production threat feed; org-authoritative CONFIRMED |

Feature SoT: [`docs/cri-docs-01/documentation-truth-matrix.md`](./docs/cri-docs-01/documentation-truth-matrix.md).

---

## Security model and trust boundaries

| Control | Provides | Does not |
|---------|----------|----------|
| HMAC trust / INV-CUST receipts | Integrity vs writers without trust key | Third-party attestation; provenance overlay alone ≠ CONFIRMED |
| Policy verification | Rejects unauthorized classical downgrades | Trusting runner success flags alone |
| Path containment (P0.1) | Symlink / traversal rejection | Privileged remount races |
| Authorize gates | Mutating / live TLS paths opt-in | Silent production cutover |

![Honesty invariants](./assets/readme/honesty-invariants.svg)

---

## Testing and verification

Historical tip **`5e6af1b`** once measured **1256** passed / **203** files — **not** carried as current tip posture. Re-run `npm test` before citing counts. See `docs/cri-enterprise-completion-01/` (COMPLETION-01 suite honesty).

| Area | Command | Tip probe |
|------|---------|-----------|
| Full suite | `npm test` | Re-measure at HEAD (do not invent green from historical 1256) |
| Module boundaries | `npm run boundaries` | unexpected empty after COMPLETION-01 allowlist honesty |
| P0.1 containment | `npm run test:assurance:p0-1` | **19/19** |
| Migration readiness | `npm run demo:migration-readiness` | **26/26** |
| Migration assurance | `npm run demo:migration-assurance` | **5/5** |

**Do not conflate:** unit/integration green ≠ independent interoperability ≠ third-party certification ≠ CRI platform complete.

---

## Repository layout

| Path | Purpose |
|------|---------|
| `capabilities/` | CRI façades (RI, Discovery, PQM, Assurance, Resilience) |
| `shared/domain/` | Shared labels/contracts (dual inventory **not** merged) |
| `cli/` | Working operator CLI SoT |
| `apps/cli/` | Thin capability route entry (does not rewrite CLI) |
| `engines/` · `core/` · `migration/` · `discovery/` · `cri/` · `cvr/` | Engine / SoT trees |
| `docs/cri-docs-01/` | This docs transform (overview, onboarding, walkthrough, demo pack) |
| `docs/` | Roadmaps, holds, evidence, design SoTs |

---

## Roadmap & contributing

Near-term: keep honesty gates current; design-partner pilot (human).  
Gated / not claimed: CRI-00 org disposition · continuous-ingest ready · production orchestration · enterprise certification · package rename.

[`CONTRIBUTING.md`](./CONTRIBUTING.md) · [`SECURITY.md`](./SECURITY.md) · onboarding: [`docs/cri-docs-01/developer-onboarding.md`](./docs/cri-docs-01/developer-onboarding.md)

**This README / docs packaging is not self-approved independent review.**

---

## License

Apache-2.0 — see [LICENSE](./LICENSE).
