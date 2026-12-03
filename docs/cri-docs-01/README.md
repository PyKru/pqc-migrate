# CRI-DOCS-01 — Cryptographic Resilience Intelligence docs suite

| Field | Value |
|---|---|
| Task | CRI-DOCS-01 / CRCR-58 |
| Package | `pqc-migrate` `0.1.0` |
| Baseline tip | `d5a04f9927f7f9f3e4714d83587144ebfe23d206` |
| Phase 0 IR | **VERIFIED_WITH_LIMITATIONS** (store) |
| This packaging | **Not self-approved** — awaits Phase 8 Independent Review |

Product/engineering documentation grounded in **implemented** tip behavior. Feature SoT: [`documentation-truth-matrix.md`](./documentation-truth-matrix.md). Normative blueprints remain elsewhere — this suite **links**, it does not replace `CONTRACTS.md`, `docs/design/architecture.md`, or hold registers.

## Contents

| Doc | Purpose |
|-----|---------|
| [`product-overview.md`](./product-overview.md) | What CRI / `pqc-migrate` is and is not |
| [`architecture.md`](./architecture.md) | Capability map + pointers to authoritative architecture |
| [`developer-onboarding.md`](./developer-onboarding.md) | Contributor path from clone to first green checks |
| [`quick-start.md`](./quick-start.md) | Operator path: discover → assess → plan → demos |
| [`cli-reference.md`](./cli-reference.md) | CLI commands from tip `--help` + accurate flags |
| [`configuration.md`](./configuration.md) | Config / posture / authorize surfaces that exist |
| [`end-to-end-walkthrough.md`](./end-to-end-walkthrough.md) | Reproducible e2e lab with captured tip outputs |
| [`documentation-truth-matrix.md`](./documentation-truth-matrix.md) | Phase 0 feature-truth matrix (repo copy) |
| [`diagrams/`](./diagrams/) | Mermaid diagrams |
| [`demo/`](./demo/) | Recording package (**NOT RECORDED** this slice) |
| [`captures/`](./captures/) | Abbreviated tip CLI capture excerpts |

## Honesty locks (always)

- No invented features · no CRI-00 owner/`ACCEPTED_RISK` invention · no auto prod cert replace  
- SoftHSM ≠ HSM · mock ≠ live cloud · KATs ≠ FIPS · provenance ≠ certification · INV-CUST remains CONFIRMED gate  
- Planning ≠ execution ≠ production cutover · rename deferred · package remains `pqc-migrate`
