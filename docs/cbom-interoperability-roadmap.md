# CBOM interoperability roadmap

**Review date (UTC):** 2026-11-30 (benchmark v3)  
**Status:** Phase 1 (export) + Phase 2 (ingest) + validate **implemented** in `0.1.0` (`core/interop/cbom/*`, CLI, unit tests) — see [`cbom-interoperability.md`](./cbom-interoperability.md).  
**v3 note:** CBOM is **no longer the #1 greenfield investment**. Next CBOM work is **ecosystem deepening** (golden cross-tool round-trips, readiness-evidence integration). Top platform investments are evidence binding, durable rollback, and provider-fault hardening — [`competitive-executive-summary.md`](./competitive-executive-summary.md).  
**Related:** [`competitive-landscape.md`](./competitive-landscape.md) · [`product-differentiation.md`](./product-differentiation.md) · [`adapter-architecture.md`](./adapter-architecture.md)

---

## Why CBOM matters for this product

CycloneDX ≥ 1.6 defines cryptographic assets (`cryptographic-asset` + `cryptoProperties`) so inventories can move between tools without proprietary lock-in ([Authoritative Guide to CBOM](https://www.cyclonedx.org/guides/OWASP_CycloneDX-Authoritative-Guide-to-CBOM-en.pdf); [CycloneDX 1.6 JSON](https://cyclonedx.org/docs/1.6/json/)).

Peers already use that interchange:

| Direction | Peer (public) | Evidence |
|-----------|---------------|----------|
| Produce CBOM | PQC-MAT VECTOR-Code/Network | **SV** |
| Score CBOM | PQC-MAT VECTOR-Score | **SV** |
| Produce/view/store/comply | CBOMkit (Hyperion/Theia/Coeus/Themis/Mnemosyne) | **SV** |
| Produce CBOM | IBM Quantum Safe Explorer | **DS** |
| Export CBOM | DigiCert Quantum Central | **DS** |
| Ingest CBOM | SandboxAQ AQtive Guard; IBM Guardium CM | **DS** |

Without CBOM, PQC Migrate’s reports stay **siloed** even when discovery quality is adequate for a pilot. With CBOM, PQC Migrate can remain the **planning/validation layer** while specialists own AST scanning or CA remediation.

---

## Design principles (non-negotiable)

1. **Interoperate, do not re-own discovery.** Prefer ingesting CBOMs from CBOMkit / PQC-MAT / Explorer over cloning CodeQL packs.  
2. **Honesty grades travel with assets.** Map PQC Migrate confidence / limitation IDs into CBOM `properties` (namespaced), never invent “quantum-safe: true” without evidence.  
3. **Local-first.** CBOM files are operator-controlled artifacts; no required upload to a vendor cloud.  
4. **Schema fidelity.** Target CycloneDX **1.6+** cryptographic-asset model; reject silent downgrades of cryptoProperties.  
5. **No version theater.** Ship behind tests and evidence register entries; do not bump past `0.1.0` in this assignment.

---

## Capability mapping (conceptual)

Map existing PQC Migrate objects → CBOM concepts (implemented in exporter; deepen coverage over time):

| PQC Migrate source (today) | CBOM target | Notes |
|----------------------------|-------------|-------|
| Discovery findings (RSA/ECC keys, API hints) | `component.type = cryptographic-asset` algorithm/key | Preserve algorithm, key size/curve, purpose, source path |
| Certificate inventory | certificate / related key assets + dependencies | Public cert metadata only (no private key export) |
| TLS/SSH assessment summaries | protocol assets + `uses` dependencies | Distinguish **config assess** vs **live negotiated** (confidence) |
| Risk assessment classifications | namespaced properties (e.g. `pqcmigrate:risk-class`) | Align vocabulary with VECTOR-Score where possible without copying AGPL code |
| Provider / custody status | properties + evidence links | SoftHSM ≠ hardware; mock ≠ live |
| Evidence register IDs | metadata.properties / externalReferences | Traceability for auditors |

**Out of scope for CBOM v1:** private key material, production mutate operations, claiming FIPS via CBOM alone.

---

## Phased roadmap

### Phase 0 — Baseline (done as documentation)

- Record gap and peers (this doc + landscape/matrix).  
- Freeze honesty invariants for any future exporter.

**Exit:** Partner-readable gap statement. **No code.**

### Phase 1 — Export (**done** in tree; deepen fixtures)

**Goal:** Emit CycloneDX 1.6 JSON CBOM alongside existing formats.

| Work item | Acceptance sketch |
|-----------|-------------------|
| Schema fixtures | Golden CBOM validates against CycloneDX 1.6 crypto assets |
| Mapping coverage | RSA/ECC keys + certs from `examples/sample-estate` round-trip fields documented |
| Confidence properties | Every asset carries confidence or “unknown” |
| Evidence | REGISTER entry + gate assertion “CBOM export present” |
| Negative tests | Refuse to mark SoftHSM paths as hardware-backed in CBOM |

**Interop check:** VECTOR-Score and/or CBOMkit Coeus can open the file without manual surgery (**manual partner test**).

**Maintenance:** Medium (schema + fixtures).

### Phase 2 — Ingest (**done** in tree; deepen partner golden files)

**Goal:** Accept external CBOM as an additional discovery input to assess/plan.

| Work item | Acceptance sketch |
|-----------|-------------------|
| Ingest PQC-MAT / CBOMkit sample CBOMs | Assets appear in assessment with provenance `source: cbom:<tool>` |
| Conflict policy | Document merge rules when filesystem scan and CBOM disagree |
| Unknown algorithms | Preserve as `unknown` + manual-review flag (mirror VECTOR-Score posture) |
| License hygiene | Consume CBOM **data**, do not copy AGPL source from PQC-MAT |

**Interop check:** Design partner drops Explorer or MAT CBOM into pilot folder → plan updates.

### Phase 3 — Bidirectional pilot workflow

**Goal:** Documented reference procedure:

1. Optional: generate CBOM via CBOMkit/MAT/Explorer.  
2. Ingest into PQC Migrate → risk/maturity/hybrid plan.  
3. Export enriched CBOM (plan IDs, posture, evidence refs).  
4. Optional: hand to DigiCert/SandboxAQ/auditor.

**Exit:** Update [`reference-estate-demo.md`](./pilot/reference-estate-demo.md) with CBOM steps; still no claim of commercial feature parity.

### Phase 4 — Policy alignment (optional, later)

- Express a subset of PQC Migrate policy packs as CBOM compliance inputs (inspired by CBOMkit Themis quantum-safe check — **interop**, not reimplementation).  
- Only after Phases 1–2 are evidence-backed.

---

## Explicit non-goals

| Non-goal | Rationale |
|----------|-----------|
| Replace CBOMkit or PQC-MAT | Wrong job; higher maintenance |
| Proprietary “PM-BOM” instead of CycloneDX | Defeats enterprise adoption |
| Auto-upload CBOM to any cloud | Breaks local-first |
| Encode unverified LIVE-SERVICE or FIPS claims in CBOM | Violates honesty gates |
| Feature-match SandboxAQ sensors to “catch up” on CBOM richness | Ingest their/peer CBOMs instead |

---

## Dependency & license notes

| Peer | License (public) | Interop stance |
|------|------------------|----------------|
| CycloneDX spec | Open standard | Implement against published schema |
| CBOMkit | Apache-2.0 | Preferred open reference toolkit |
| PQC-MAT | AGPL-3.0 | Exchange **CBOM files**; do not vend MAT source inside PM |
| IBM Explorer / DigiCert / SandboxAQ | Commercial | File-based interchange only unless a future contract defines API |

---

## Success criteria for this roadmap document

- Implementation status is **honest** (Phases 1–2 present; Phase 3+ remaining).  
- Interop preferred over cloning.  
- Phases ordered by adoption value; CBOM deepening does **not** displace evidence/rollback/provider-fault priorities.  
- No production code or dependency added under the v3 documentation assignment.  
- Marketing language (“CBOM supported”) must cite CLI + tests + known unmapped fields — never imply production orchestration.

---

## Source index (review date 2026-11-30)

| ID | URL |
|----|-----|
| C1 | https://cyclonedx.org/docs/1.6/json/ |
| C2 | https://www.cyclonedx.org/guides/OWASP_CycloneDX-Authoritative-Guide-to-CBOM-en.pdf |
| C3 | https://github.com/cbomkit/cbomkit |
| C4 | https://research.ibm.com/blog/quantum-safe-cbomkit |
| C5 | https://github.com/AbstractionsLab/pqc-mat |
| C6 | https://docs.digicert.com/en/quantum-central.html |
| C7 | https://docs.aqtiveguard.com/getting-started/ |
| C8 | https://www.ibm.com/docs/en/quantum-safe/quantum-safe-explorer/2.x?topic=quantum-safe-explorer-overview |
