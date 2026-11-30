# Competitive landscape — PQC discovery & migration tooling

**Review date (UTC):** 2026-11-30 (benchmark **v3**)  
**PQC Migrate version under review:** `0.1.0` (unchanged by this document)  
**HEAD assessed:** `c63336da0dda0596e1e980f62e97c62edd79e443`  
**Method:** Public documentation and public source only for competitors. Repo inspection + independent demo reproduction for PQC Migrate. No paid trials.  
**Companion docs:** [`competitive-capability-matrix.md`](./competitive-capability-matrix.md) · [`product-differentiation.md`](./product-differentiation.md) · [`cbom-interoperability-roadmap.md`](./cbom-interoperability-roadmap.md) · [`competitive-benchmark-v3-summary.md`](./competitive-benchmark-v3-summary.md) · [`production-orchestration-gap-analysis.md`](./production-orchestration-gap-analysis.md)

**Product framing under review:** vendor-neutral cryptographic migration intelligence, policy enforcement, and evidence-backed migration validation — **not** “another scanner.”

---

## Evidence grades

| Grade | Meaning |
|-------|---------|
| **RV** | Repo-verified in PQC Migrate (`0.1.0` code, gates, or evidence docs) |
| **SV** | Source-verified in a public repository README / manual |
| **DS** | Documented in public vendor/docs pages; not executed in this review |
| **M** | Marketing or brochure language without operational detail |
| **NO** | Not observed in public materials reviewed on this date — **not** proof of absence for closed commercial products |

Commercial products often reserve depth behind trials or contracts. Where access is closed, this review records **publicly stated** capabilities as **DS/M** and leaves blank cells as **NO**.

---

## Market structure (roles, not ranking)

The “PQC migration” label covers several different product jobs. Comparing feature counts across jobs is misleading. This landscape groups projects by **primary job**:

| Primary job | Projects in this set |
|-------------|----------------------|
| **PQC algorithm / protocol primitives** | Open Quantum Safe (liboqs, oqs-provider) |
| **Network PQC support scanning** | pqcscan (Anvil Secure / pqcutils) |
| **Cryptographic inventory + CBOM / risk scoring** | PQC-MAT (VECTOR), CycloneDX CBOM + CBOMkit |
| **Enterprise crypto posture / remediation platforms (commercial)** | DigiCert Quantum Central, IBM Quantum Safe (Explorer + Guardium Cryptography Manager), SandboxAQ AQtive Guard |
| **Local-first migration intelligence → policy → hybrid validation → evidence** | PQC Migrate `0.1.0` |

PQC Migrate’s published positioning is a **visibility, planning, policy, and evidence-validation layer**, not an RSA drop-in replacement and not a claim that RSA-2048 is classically broken today ([`README.md`](../README.md), [`LIMITATIONS.md`](../LIMITATIONS.md)). The operational readiness demo (`npm run demo:migration-readiness`, independently **22/22**) is an **executable demonstration**, not production orchestration.

---

## Project dossiers

### 1. PQC Migrate (this project)

| Field | Record |
|-------|--------|
| Type | Open source (Apache-2.0) |
| Version reviewed | `0.1.0` |
| Primary job | Local-first discover / assess / plan / hybrid coexistence / validate with progressive honesty gates |
| Access | Public repo; runs locally (`npm ci`) |
| Sources | This repository; [`docs/migration/provider-compatibility.md`](./migration/provider-compatibility.md); [`LIMITATIONS.md`](../LIMITATIONS.md) |

**Verified strengths (RV/IV):** filesystem/estate discovery; certificate inventory; TLS/SSH assess; explainable risk + maturity; hybrid migration planning; local ML-KEM/ML-DSA via `noble-post-quantum`; SoftHSM fixture; AWS KMS adapter (not LIVE without soak); reports; progressive gates; **CycloneDX 1.6 CBOM export/ingest/validate** (`core/interop/cbom/*`, unit tests, CLI); optional pqcscan/OQS adapters; operational readiness demo independently re-run **22/22** on synthetic estate (`demoId` `d1582f54-…` at v3).

**Verified gaps (RV):** readiness **evidence binding incomplete**; readiness rollback **in-memory** (durable recovery modules exist but are not what the demo proves); provider-outage step **weak**; runtime visibility `0.1.0-alpha`; SoftHSM ≠ hardware HSM; no FIPS/third-party certification; OQS execution optional/soft-skip; **not** production orchestration; cross-tool CBOM golden round-trip with live PQC-MAT artifact **not executed** in this review.

---

### 2. PQC-MAT (VECTOR)

| Field | Record |
|-------|--------|
| Type | Open source (AGPL-3.0) — CyFORT / IPCEI-CIS context |
| Primary job | Code + network cryptographic inventory → CycloneDX 1.6 CBOM → NIST/BSI/ANSSI-aligned quantum risk scoring |
| Access | Public GitHub |
| Sources | https://github.com/AbstractionsLab/pqc-mat · https://abstractionslab.github.io/pqc-mat/website/product-presentation.html · VECTOR-Score manual |

**Source-verified (SV):** VECTOR-Code (CodeQL → SARIF → CBOM via cryptobom-forge) for Python/C/C++; VECTOR-Network (testssl.sh + ZGrab2 parsers → CBOM, including hybrid KEM inventory); VECTOR-Score (annotates any CycloneDX 1.6 CBOM); VECTOR-GUI (Flask). Security disclaimer: research/audit tool, not production-hardened; network scripts accept unsanitized hostnames.

**Not observed (NO):** end-to-end hybrid key/provider migration orchestration, HSM/KMS custody adapters, progressive release gates equivalent to PQC Migrate’s four tracks.

---

### 3. Open Quantum Safe (OQS)

| Field | Record |
|-------|--------|
| Type | Open source (Linux Foundation PQC Alliance) |
| Primary job | Quantum-safe algorithm implementations and protocol integrations |
| Access | Public (liboqs, oqs-provider, demos) |
| Sources | https://openquantumsafe.org/ · https://github.com/open-quantum-safe/liboqs · https://github.com/open-quantum-safe/oqs-provider |

**Source-verified (SV):** liboqs KEM/signature API + tests/benchmarks; oqs-provider for OpenSSL 3 TLS 1.3 / X.509 / CMS prototype paths; hybrid classical+PQ guidance in project docs.

**Explicit project limitation (SV):** liboqs README states it is for research/prototyping and **does not currently recommend** production reliance for sensitive data.

**Not a discovery platform (SV):** no estate inventory, CBOM generation, or enterprise risk scoring product in OQS itself. OQS is a **primitive/integration supplier** that discovery/migration tools may consume.

---

### 4. pqcscan (Anvil Secure / pqcutils)

| Field | Record |
|-------|--------|
| Type | Open source (BSD-2-Clause) |
| Primary job | Active TLS/SSH probes for advertised PQC support; optional PCAP analysis (`pqcdump`) |
| Access | Public GitHub + binary releases |
| Sources | https://github.com/anvilsecure/pqcutils · Anvil blog “Scanning for Post-Quantum Cryptographic Support” · release `pqcscan` 0.8.0 |

**Source-verified (SV):** `tls-scan` / `ssh-scan`; HTML/CSV/JSON/XML reports; probes for standardized hybrid/non-hybrid KEMs (e.g. X25519MLKEM768). Blog notes PoC posture: reports advertised capabilities; full PQC handshake negotiation called out as future work.

**Not observed (NO):** source-code discovery, certificate lifecycle planning, HSM/KMS, CBOM, hybrid application migration orchestration.

---

### 5. DigiCert Quantum Central

| Field | Record |
|-------|--------|
| Type | Commercial (DigiCert®); free trial via sales/product page (**DS**) |
| Primary job | Enterprise cryptographic inventory, policy, remediation tracking, PQC readiness — integrated with DigiCert ONE / Trust Lifecycle Manager |
| Access | Commercial / trial (**DS**) |
| Sources | https://docs.digicert.com/en/quantum-central.html · import / scan-endpoint docs |

**Docs-stated (DS):** import certs/endpoints from Trust Lifecycle Manager (and connected sources such as CertCentral, Qualys, Tenable); CyberArk / Keyfactor / CSV imports; public endpoint scan; inventory of certificates/protocols/libraries; xBOM upload; CBOM export for auditors/vendors; policies for weak/vulnerable algorithms; remediation task tracking; guided journeys (**M**/DS mix on “wizards”).

**Access limitation:** full capability depth not independently executed in this review (**NO** for unverified operational detail). Strong CA/certificate-lifecycle adjacency is the clear public differentiator vs open scanners.

---

### 6. IBM Quantum Safe

| Field | Record |
|-------|--------|
| Type | Commercial suite (Explorer, Guardium Cryptography Manager, related offerings) + separate open-source CBOMkit from IBM Research |
| Primary job | Source-code crypto discovery → CBOM / findings; enterprise crypto inventory & policy (Guardium CM) |
| Access | IPLA commercial licensing; public docs describe trial modes for related portfolio features (**DS**). Reseller listings exist for RU licenses — **not** treated as official IBM price. |
| Sources | https://www.ibm.com/docs/en/quantum-safe/quantum-safe-explorer/2.x · https://www.ibm.com/docs/en/guardium-cm/1.0.0 · https://research.ibm.com/blog/quantum-safe-cbomkit · https://github.com/cbomkit/cbomkit |

**Docs-stated — Explorer (DS):** multi-language source scans (Java, C/C++, C#, Python, Go, JS/TS, Kotlin, Dart, …); CLI / IDE / API; CBOM + CSV + Findings.JSON; API discovery and deeper cryptography analysis modes; PQC algorithm discovery tables for several languages.

**Docs-stated — Guardium Cryptography Manager (DS):** multi-source ingest (network/K8s, vaults, Qualys/Nessus, CBOM, Explorer findings, CSV/JSON); inventory relationships; NIST-aligned and custom policies; classical and PQC violations.

**Source-verified — CBOMkit (SV):** open Apache-2.0 toolkit for CBOM generate/view/compliance/store (Hyperion, Theia, Coeus, Themis, Mnemosyne). Distinct from commercial Explorer; useful as interoperability peer.

---

### 7. SandboxAQ (AQtive Guard)

| Field | Record |
|-------|--------|
| Type | Commercial platform |
| Primary job | Cryptographic posture management across multiple sensors + PQC readiness / policy / orchestration |
| Access | Commercial; public docs site |
| Sources | https://www.aqtiveguard.com/platform · https://docs.aqtiveguard.com/getting-started/ · https://docs.aqtiveguard.com/impact-assessment/ |

**Docs-stated (DS):** native sensors (filesystem/container, Java tracer, network analyzer); third-party ingest (AWS, CrowdStrike, Palo Alto, Qualys, SentinelOne, ServiceNow); CBOM JSON ingest; PCAP; NIST / PQC profiles; inventory and issues; **Impact Assessment** simulating TLS/cipher changes against observed handshakes to predict client breakage.

**Marketing (M):** “machine-speed remediation,” “inline enforcement,” “one control plane” — treat as product intent until independently validated.

**Access limitation:** sensor depth and enforcement behavior not executed in this review (**NO**).

---

### 8. CycloneDX CBOM ecosystem

| Field | Record |
|-------|--------|
| Type | Open standard (CycloneDX ≥ 1.6 cryptographic-asset model) + tooling ecosystem |
| Primary job | Machine-readable exchange of cryptographic asset inventories |
| Access | Public specification and guides |
| Sources | https://cyclonedx.org/docs/1.6/json/ · OWASP Authoritative Guide to CBOM · CBOMkit · PQC-MAT VECTOR-Score |

**Source/docs-verified (SV/DS):** CBOM models algorithms, protocols, certificates, keys, libraries, and provides/uses dependencies; enables automated reasoning and policy checks; consumed/produced by PQC-MAT, CBOMkit, DigiCert Quantum Central (export), IBM Explorer (generate), SandboxAQ (ingest), and others.

**Role vs PQC Migrate:** CBOM is the emerging **interchange layer**. PQC Migrate now **implements** export/ingest/validate (**IN**, unit-tested) — see [`cbom-interoperability.md`](./cbom-interoperability.md). Remaining gap is **ecosystem depth** (golden cross-tool round-trips, readiness-demo integration), not greenfield absence.

---

## Licensing & access summary

| Project | License / access (public record) | Local-first run without vendor cloud |
|---------|-----------------------------------|--------------------------------------|
| PQC Migrate | Apache-2.0 | Yes (**RV**) |
| PQC-MAT | AGPL-3.0 | Yes, with research disclaimer (**SV**) |
| Open Quantum Safe | Open source (project licenses per repo) | Yes (library/provider) (**SV**) |
| pqcscan / pqcutils | BSD-2-Clause | Yes (**SV**) |
| DigiCert Quantum Central | Commercial + trial request (**DS**) | Not observed as fully offline platform (**NO**) |
| IBM Quantum Safe Explorer / Guardium CM | Commercial IPLA (+ trials per IBM docs) (**DS**) | Explorer CLI/IDE can be local for scans (**DS**); suite governance is enterprise product |
| SandboxAQ AQtive Guard | Commercial (**DS**) | Sensors may run on customer infra (**DS**); platform is vendor product |
| CycloneDX / CBOMkit | Open standard / Apache-2.0 toolkit (**SV**) | Yes |

---

## Honest positioning map (non-ranking)

```
Primitives ──────────────────────────── OQS (liboqs / oqs-provider)
Protocol PQC probes ─────────────────── pqcscan (+ pqcdump)
Code/network → CBOM → score ─────────── PQC-MAT · CBOMkit (+ IBM Explorer commercial depth)
Enterprise cert/policy SaaS ─────────── DigiCert Quantum Central
Enterprise multi-sensor posture ─────── SandboxAQ AQtive Guard · IBM Guardium CM
Local planning + hybrid + evidence ──── PQC Migrate 0.1.0
Interchange standard ────────────────── CycloneDX CBOM
```

**Takeaway for evaluators:** PQC Migrate does not need to “win” every cell against DigiCert or SandboxAQ. Its defensible niche is **vendor-neutral migration intelligence, policy enforcement, and evidence-backed validation** that **interoperates** with CBOM producers/consumers and optional OQS/pqcscan tools. Hard gates to trust: operation-bound evidence, durable rollback, provider-fault fail-closed behavior.

---

## Source index (review date 2026-11-30)

| ID | URL |
|----|-----|
| S1 | https://github.com/AbstractionsLab/pqc-mat |
| S2 | https://abstractionslab.github.io/pqc-mat/website/product-presentation.html |
| S3 | https://github.com/AbstractionsLab/pqc-mat/blob/main/docs/manual/vector-score.md |
| S4 | https://openquantumsafe.org/ |
| S5 | https://github.com/open-quantum-safe/liboqs |
| S6 | https://github.com/open-quantum-safe/oqs-provider |
| S7 | https://github.com/anvilsecure/pqcutils |
| S8 | https://www.anvilsecure.com/blog/scanning-for-post-quantum-cryptographic-support.html |
| S9 | https://docs.digicert.com/en/quantum-central.html |
| S10 | https://docs.digicert.com/en/quantum-central/build-your-inventory/import-certificates.html |
| S11 | https://docs.digicert.com/en/quantum-central/build-your-inventory/scan-public-endpoints.html |
| S12 | https://www.ibm.com/docs/en/quantum-safe/quantum-safe-explorer/2.x?topic=quantum-safe-explorer-overview |
| S13 | https://www.ibm.com/docs/en/guardium-cm/1.0.0?topic=overview |
| S14 | https://research.ibm.com/blog/quantum-safe-cbomkit |
| S15 | https://github.com/cbomkit/cbomkit |
| S16 | https://www.aqtiveguard.com/platform |
| S17 | https://docs.aqtiveguard.com/getting-started/ |
| S18 | https://docs.aqtiveguard.com/impact-assessment/ |
| S19 | https://cyclonedx.org/docs/1.6/json/ |
| S20 | https://www.cyclonedx.org/guides/OWASP_CycloneDX-Authoritative-Guide-to-CBOM-en.pdf |
| S21 | This repository — README, LIMITATIONS, provider-compatibility, CLI |
