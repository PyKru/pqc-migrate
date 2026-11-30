# Design-partner invitation (next human step)

**Status:** Reference estate demo **passed** (evidence refreshed 2026-11-29 after RSA urgency Waves 1–4) — ready to invite **one** carefully selected organization.  
**Package version:** `0.1.0`  
**Phase:** Enterprise Pilot Readiness  
**Evaluation duration:** **4–6 weeks** (fixed window; extend only by written agreement)

This is not a sales brochure and not a feature roadmap. It is the handoff from a reproducible engineering demonstration to a controlled adoption pilot.

**Product proposition we invite them to evaluate:** PQC Migrate as an **infrastructure visibility and migration-planning layer** that helps organizations transition safely toward standardized post-quantum cryptography — **not** as an RSA drop-in replacement, and **not** as a product that makes RSA-2048 immediately obsolete.

**Why this invite matters now:** the next major project achievement is an organization independently evaluating the tool — not another engineering milestone.

## What we are inviting them into

A **local-first, non-production** design-partner pilot where the partner:

1. Deploys PQC Migrate from documented install (or validated Docker/K8s templates).  
2. Points discovery at an **authorized** representative mirror of their infrastructure.  
3. Reviews discovery, RSA/ECC exposure, certificates/TLS, and migration priorities.  
4. Optionally dials `--posture elevated` (or `emergency`) as an **operator-selected** planning dial — not a claim that RSA-2048 is classically broken.  
5. Sees a pure-PQ destination (`ML-KEM-768` + `ML-DSA-65` + AES-256-GCM, hybrid **transition-only**) and the break-glass historical playbook.  
6. Receives an evidence-backed assessment they can reproduce.  
7. Keeps inventory and evidence inside their environment.

Share: [`enterprise-pilot-acceptance.md`](./enterprise-pilot-acceptance.md) (CONDITIONAL ACCEPT + reproduction commands), [`reference-estate-demo.md`](./reference-estate-demo.md) (clean-checkout procedure), [`design-partner-evaluation-checklist.md`](./design-partner-evaluation-checklist.md), [`../evidence/REGISTER.md`](../evidence/REGISTER.md), [`../migration/provider-compatibility.md`](../migration/provider-compatibility.md), and [`rsa-historical-playbook.md`](./rsa-historical-playbook.md).

## Pilot entry criteria

The pilot may start only when **all** of the following are true:

| # | Entry criterion |
|---|-----------------|
| E1 | One named security / crypto / PKI owner is authorized to run a **non-production** estate mirror |
| E2 | Partner accepts that **scores ≠ certification**, **posture ≠ cryptanalysis proof**, SoftHSM ≠ hardware HSM, and `cloud-kms-mock` ≠ live cloud |
| E3 | Partner can run Node 20/22/24 or the documented container image **without** a SaaS control plane |
| E4 | Destructive migration / production cutover remain **off**; assessment is planning-only |
| E5 | Both sides agree the **4–6 week** window, responsibilities below, and data-handling rules |
| E6 | Reference reproduction on `examples/enterprise-estate` (or partner mirror) completes with `npm run pilot:validate` green |

## Responsibilities

| Party | Owns |
|-------|------|
| **Partner** | Authorize non-prod mirror; run install + assessment; keep secrets/estate data inside their boundary; submit structured feedback weekly |
| **PQC Migrate maintainers** | Keep v0.1.0 stable; support reproduce-able assessment path; triage blockers that prevent the demo story; update `LIMITATIONS.md` when real gaps appear |
| **Joint** | Kickoff within week 1; mid-point review ~week 3; exit review in final week |

Out of scope for maintainers during this pilot: live hardware HSM certification, public-CA PQ leaf issuance, production cutover, multi-cloud KMS productization, or “prove RSA is broken” claims.

## Data-handling expectations

- **Local-first:** discovery inventory, reports, and evidence stay on partner-controlled systems unless the partner explicitly exports them.  
- **No production secrets in tickets/chat:** redact key material, tokens, and customer PII from shared screenshots and feedback forms.  
- **Synthetic / mirror data preferred:** use non-prod mirrors or the shipped `examples/*-estate` datasets for demos.  
- **Retention:** partner deletes or archives pilot artifacts per their policy after exit; maintainers retain only partner-approved anonymized feedback.  
- **Cloud KMS:** default custody evidence is `cloud-kms-mock` (`live: false`). The `aws-kms` adapter is **optional** and only used if the partner supplies their own non-prod credentials; soak evidence is not a FIPS claim and does not auto-promote GATE `0.2.0-cloud`.

## Structured feedback collection

Please file feedback against these IDs (issue template or shared doc):

| ID | Prompt |
|----|--------|
| FB-INSTALL | Did `npm ci` + `install:smoke` / container path succeed on your lab image? Blockers? |
| FB-DISCOVER | Were RSA/ECC/TLS/SSH/cert findings accurate for the mirror? False positives/negatives? |
| FB-RISK | Were risk scores and maturity levels operationally useful for prioritization? |
| FB-PLAN | Was the hybrid→pure-PQ plan understandable? Any unsafe recommendations? |
| FB-EVIDENCE | Could you export/reproduce the evidence pack for an internal review? |
| FB-HONESTY | Did any UI/docs blur SoftHSM, mock cloud, or KATs with certification? |
| FB-GAP | Which `LIMITATIONS.md` items blocked your evaluation? |

Weekly check-in: 30 minutes — status on FB-* items only (not a feature wishlist).

## Pilot exit criteria

| Outcome | Criteria |
|---------|----------|
| **Successful exit** | Partner independently reproduced an assessment they will socialize internally as a **safe migration planning** input; FB-* form completed; no unresolved honesty defects |
| **Conditional exit** | Useful assessment produced, but documented gaps remain in `LIMITATIONS.md` with agreed follow-ups |
| **Stop / defer** | Entry criteria broken (prod data, destructive asks, certification demands) or unfixed honesty defects |

Success is **not** “more tests” or “more CLI commands.”

## Selection criteria (keep it to one org first)

Prefer a partner who meets entry criteria above and will not demand day-one hardware HSM certification, public-CA PQ leaves, production cutover, or classical-break proofs.

## Suggested invite outline

> We have a reproducible Enterprise Pilot demonstration on PQC Migrate v0.1.0 — an infrastructure visibility and migration-planning layer for a safe transition toward NIST PQC. Deploy locally, assess a representative cryptographic estate (optional elevated RSA urgency posture for planning only), and produce an evidence-backed hybrid-first plan toward a pure-PQ destination — without destructive defaults, without claiming RSA-2048 is obsolete today, and without false break claims.  
> We would like your team as our **first** controlled design partner for a **4–6 week** independent evaluation: bring an authorized non-production mirror, run the same assessment path, and return structured FB-* feedback. That evaluation is our next major achievement.  
> Scope is discovery → assessment → plan/evidence. Not an RSA drop-in replacement. Hardware HSM certification, assuming mock cloud is live cloud, and production cutover are explicitly out of scope.

## Guardrails during the partner pilot

- Version stays **0.1.0** unless a separate release decision is made  
- Do not expand CLI surface or rewrite architecture to “win” the pilot  
- Fix only what blocks **their** reproduce-able assessment story  
- Update `LIMITATIONS.md` when real gaps appear — do not hide them  
- Capture partner feedback against the FB-* table, not an open feature wishlist  
- If cloud KMS becomes a partner blocker, use the documented **mock → aws-kms soak** track under `gates/hsm-kms` — do not claim `0.2.0-cloud` from the mock alone  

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

Optional AWS/LocalStack path (partner-supplied non-prod credentials only):

```bash
# See docs/pilot/production-custody.md — still not a FIPS / GATE 0.2.0-cloud claim without soak evidence
npm run cloud-kms:soak-evidence
```

## Exit of this invite phase

Success is the partner independently reproducing an assessment they trust enough to socialize internally as a **safe migration planning** input — within the agreed window and honesty invariants.
