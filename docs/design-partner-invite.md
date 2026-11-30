# Design-partner invitation (next human step)

**Status:** Reference estate demo **passed** (evidence refreshed 2026-11-30 after RSA urgency Waves 1–4) — ready to invite **one** carefully selected organization.  
**Package version:** `0.1.0`  
**Phase:** Enterprise Pilot Readiness  

This is not a sales brochure and not a feature roadmap. It is the handoff from a reproducible engineering demonstration to a controlled adoption pilot.

## What we are inviting them into

A **local-first, non-production** design-partner pilot where the partner:

1. Deploys PQC Migrate from documented install (or validated Docker/K8s templates).  
2. Points discovery at an **authorized** representative mirror of their infrastructure.  
3. Reviews discovery, RSA/ECC exposure, certificates/TLS, and migration priorities.  
4. Optionally dials `--posture elevated` (or `emergency`) as an **operator-selected** planning dial — not a claim that RSA-2048 is classically broken.  
5. Sees a pure-PQ destination (`ML-KEM-768` + `ML-DSA-65` + AES-256-GCM, hybrid **transition-only**) and the break-glass historical playbook.  
6. Receives an evidence-backed assessment they can reproduce.  
7. Keeps inventory and evidence inside their environment.

Share: [`enterprise-pilot-acceptance.md`](./enterprise-pilot-acceptance.md) (CONDITIONAL ACCEPT + reproduction commands) and [`rsa-historical-playbook.md`](./rsa-historical-playbook.md).

## Selection criteria (keep it to one org first)

Prefer a partner who:

- Has a security / crypto / PKI owner who can authorize a **non-prod** estate mirror  
- Will accept **prioritization scores ≠ certification** and **posture ≠ cryptanalysis proof**  
- Understands SoftHSM / sealed custody / `cloud-kms-mock` are **software / not live cloud**, not hardware HSM certification  
- Can run Node 20/22/24 (or the container image) without requiring a SaaS control plane  
- Agrees destructive migration remains **off** by default  

Avoid first pilots that demand live hardware HSM certification, public-CA PQ leaf issuance, production cutover, or “prove RSA is broken” as day-one outcomes.

## Suggested invite outline

> We have a reproducible Enterprise Pilot demonstration on PQC Migrate v0.1.0: deploy locally, assess a representative cryptographic estate (including an optional elevated RSA urgency posture), and produce an evidence-backed hybrid-first plan toward a pure-PQ destination — without destructive defaults or false break claims.  
> We would like your team as our **first** controlled design partner: bring an authorized non-production mirror, run the same assessment path, and help us validate that the outputs are operationally useful.  
> Scope is discovery → assessment → plan/evidence. Hardware HSM certification, live multi-cloud KMS, and production cutover are explicitly out of scope for this pilot.

## Guardrails during the partner pilot

- Version stays **0.1.0** unless a separate release decision is made  
- Do not expand CLI surface or rewrite architecture to “win” the pilot  
- Fix only what blocks **their** reproduce-able assessment story  
- Update `LIMITATIONS.md` when real gaps appear — do not hide them  
- Capture partner feedback against the acceptance report sections, not a feature wishlist  
- If cloud KMS becomes a partner blocker, use the documented **mock → real adapter** track under `gates/hsm-kms` — do not claim `0.2.0-cloud` from the mock alone  

## Reproduction commands (partner lab)

```bash
npm ci
npm run install:smoke
npm run deploy:validate
npm run estate:assess -- --posture elevated
npm run pilot:acceptance-snapshot -- --posture elevated
npm run pilot:validate
npm run test:gates
npm test
```

Optional custody-track scaffold (not live cloud):

```bash
npm run cloud-kms:mock-evidence
```

## Exit of this invite phase

Success is not “more tests.” Success is the partner independently reproducing an assessment they trust enough to socialize internally as a **safe migration planning** input.
