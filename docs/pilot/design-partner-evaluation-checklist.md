# Design-partner evaluation checklist (v0.1.0)

**Package version:** `0.1.0`  
**Related:** [`design-partner-invite.md`](./design-partner-invite.md) · [`enterprise-pilot-acceptance.md`](./enterprise-pilot-acceptance.md) · [`reference-estate-demo.md`](./reference-estate-demo.md) · [`LIMITATIONS.md`](../../LIMITATIONS.md)  
**Owner control:** Humans send invitations — agents never contact organizations automatically.

Product framing: **infrastructure visibility and migration-planning layer** for a safe transition toward NIST PQC — not an RSA drop-in replacement, not “RSA-2048 is obsolete today.”

---

## What the partner receives

- [ ] Local-first deploy docs ([`../getting-started/install.md`](../getting-started/install.md)) + Docker/K8s templates  
- [ ] Synthetic reference-estate demo (`examples/enterprise-estate`) + [`reference-estate-demo.md`](./reference-estate-demo.md)  
- [ ] Authorized discovery workflow (operator authorize for live TLS probes)  
- [ ] Cryptographic risk assessment (explainable scores; posture dial)  
- [ ] Evidence-backed hybrid → pure-PQ recommendations  
- [ ] Report formats: JSON / YAML / HTML / CSV  
- [ ] Known limitations ([`LIMITATIONS.md`](../../LIMITATIONS.md)) + certification honesty ([`../security/certification-readiness.md`](../security/certification-readiness.md))  
- [ ] Provider truth matrix ([`../migration/provider-compatibility.md`](../migration/provider-compatibility.md))  
- [ ] Evidence register ([`../evidence/REGISTER.md`](../evidence/REGISTER.md))  
- [ ] One-command evidence package (`npm run evidence:package`) + [`../evidence-package-specification.md`](../evidence-package-specification.md)  
- [ ] CBOM export/import docs ([`../cbom-interoperability.md`](../cbom-interoperability.md))  
- [ ] Technical reviewer feedback template ([`technical-reviewer-feedback-template.md`](./technical-reviewer-feedback-template.md))  
- [ ] Invite pack + FB-* feedback IDs ([`design-partner-invite.md`](./design-partner-invite.md))  
- [ ] Production custody go/no-go (optional) ([`production-custody.md`](./production-custody.md))  
- [ ] Narrated/local demo assets (`docs/media/design-partner-demo.*`)

---

## What the partner must provide

- [ ] Explicit written authorization for the non-production assessment scope  
- [ ] Named technical contact (security / crypto / PKI)  
- [ ] Representative infrastructure **mirror** (or agreement to use synthetic estates only)  
- [ ] Lab that can run Node 20/22/24 or the documented container image  
- [ ] Structured FB-* feedback within the 4–6 week window  
- [ ] Agreement that SoftHSM ≠ HSM, mock ≠ live cloud, KATs ≠ FIPS, scores ≠ certification  

---

## Security boundaries (non-negotiable)

- [ ] No private-key collection into tickets/chat/reports  
- [ ] No credential harvesting in exported evidence  
- [ ] No unauthorized network scanning  
- [ ] No automatic production certificate replacement  
- [ ] No destructive migration by default  
- [ ] No unsupported certification / FIPS whole-product claims  
- [ ] Cloud KMS optional and partner-credentialed only; mock remains `live: false` by default  

---

## Pilot success criteria (partner can…)

- [ ] Deploy PQC Migrate independently (`npm ci` + smoke / container)  
- [ ] Discover representative cryptographic dependencies  
- [ ] Review risk findings and maturity levels  
- [ ] Understand migration priorities (hybrid transition-only → pure-PQ destination)  
- [ ] Evaluate the proposed migration strategy against their constraints  
- [ ] Reproduce and inspect supporting evidence artifacts  
- [ ] Provide structured technical feedback (FB-*)  

Success is **not** more tests, more CLI surface, or a version bump.

---

## Maintainer pre-send gate

| Check | Status on evidence host |
|-------|-------------------------|
| Version `0.1.0` | Yes |
| Exact suite **178** / floor ≥157 | Yes (2026-11-30) |
| Four gates green | Yes |
| Reference estate assess elevated | Yes — CONDITIONAL ACCEPT path |
| Provider matrix agrees with README/custody | Yes — SoT updated |
| Soak / LIVE-SERVICE-VERIFIED not overclaimed | Yes — soak absent, documented SKIPPED |
| Invite not auto-sent | Yes — human owner only |
