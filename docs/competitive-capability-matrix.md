# Competitive capability matrix

**Review date (UTC):** 2026-11-30 (benchmark **v3**)  
**PQC Migrate version:** `0.1.0` · **HEAD:** `c63336d`  
**Operational demo:** independently re-run **22/22** (`demoId` `d1582f54-…`) — **not** production orchestration.  
**Gap analysis:** [`production-orchestration-gap-analysis.md`](./production-orchestration-gap-analysis.md)  
**Legend (competitors):** [`competitive-landscape.md`](./competitive-landscape.md) grades **SV / DS / M / NO**.  
**Legend (PQC Migrate cells):** prefer **IV** (implemented+verified here), **IN** (implemented, not prod-orchestration-proven), **P** partial, **—** absent, **n/a** wrong job.

| Symbol | Meaning |
|--------|---------|
| **Y** / **IV** | Capability evidenced (for PM: repo-verified this assessment) |
| **IN** | Implemented in PM repo; not independently proven as production orchestration |
| **P** | Partial / scoped / alpha / research-disclaimer |
| **—** | Not observed / not present |
| **n/a** | Outside the project’s primary job (do not score as a “loss”) |
| **?** | Unknown from public evidence (commercial) |

**Rules:** Do not infer. Commercial **—**/?** mean “not observed publicly,” not “proven absent.” Do not sum cells into a winner score. Categories are **not interchangeable** (library ≠ scanner ≠ inventory ≠ orchestrator).

Abbreviations: **PM** = PQC Migrate · **MAT** = PQC-MAT · **OQS** = Open Quantum Safe · **PS** = pqcscan/pqcutils · **DC** = DigiCert Quantum Central · **IBM** = IBM Quantum Safe (Explorer + Guardium CM where noted) · **SAQ** = SandboxAQ AQtive Guard · **CBOM** = CycloneDX CBOM ecosystem / CBOMkit

---

## A. Cryptographic discovery

| Capability | PM | MAT | OQS | PS | DC | IBM | SAQ | CBOM |
|------------|----|-----|-----|----|----|-----|-----|------|
| Source-code analysis | **P** regex/API hints multi-lang (**RV**) — not AST/CodeQL | **Y** CodeQL Python/C/C++ (**SV**) | n/a | — | **P** via xBOM / libraries (**DS**) | **Y** Explorer multi-lang (**DS**) | **P** code surface + Java tracer (**DS**) | **Y** generators (Hyperion etc.) (**SV**) |
| Filesystem discovery | **Y** keys/certs/configs (**RV**) | — | n/a | — | **P** imports more than FS walk (**DS**) | **P** via ingest (**DS**) | **Y** FS/container sensor (**DS**) | **P** Theia dirs/images (**SV**) |
| Certificate discovery | **Y** inventory (**RV**) | — | n/a | — | **Y** TLM/CyberArk/Keyfactor/CSV (**DS**) | **Y** vault/import paths (**DS**) | **Y** File Inspector + integrations (**DS**) | **P** model supports cert assets (**SV**) |
| TLS assessment | **Y** config + authorized endpoint probe (**RV**) | **Y** testssl/ZGrab2 → CBOM (**SV**) | **P** PQ TLS via oqs-provider demos (**SV**) | **Y** PQC support probe (**SV**) | **Y** endpoints + public scan (**DS**) | **P** network ingest in CM (**DS**) | **Y** network analyzer + impact (**DS**) | n/a (format) |
| SSH assessment | **Y** config assess (**RV**) | **Y** network SSH inventory (**SV**) | — | **Y** ssh-scan (**SV**) | — | — | — | n/a |
| Runtime visibility | **P** Linux `/proc` maps alpha (**RV**) | — | n/a | **P** pqcdump PCAP (**SV**) | — | — | **Y** tracers/network (**DS**) | n/a |
| Application dependency discovery | **P** manifests/API hints (**RV**) | **P** via CodeQL/CBOM deps (**SV**) | n/a | — | **P** xBOM upload (**DS**) | **P** code+deps in CBOM (**DS**) | **P** inventory correlation (**DS**) | **Y** provides/uses model (**SV**) |

---

## B. Cryptographic inventory

| Capability | PM | MAT | OQS | PS | DC | IBM | SAQ | CBOM |
|------------|----|-----|-----|----|----|-----|-----|------|
| RSA and ECC inventory | **Y** (**RV**) | **Y** in CBOM/score (**SV**) | n/a | **P** via TLS/SSH algs (**SV**) | **Y** (**DS**) | **Y** (**DS**) | **Y** (**DS**) | **Y** asset model (**SV**) |
| Key parameters | **Y** sizes/curves when parseable (**RV**) | **Y** when present in CBOM (**SV**) | n/a | **P** negotiated/advertised (**SV**) | **Y** key alg/size/curve (**DS**) | **Y** (**DS**) | **Y** (**DS**) | **Y** cryptoProperties (**SV**) |
| Certificate chains | **P** inventory/inspect; not full CA lifecycle (**RV**) | — | **P** X.509 PQ demos via provider (**SV**) | — | **Y** enterprise cert focus (**DS**) | **P** metadata/relations (**DS**) | **P** (**DS**) | **Y** modelable (**SV**) |
| Cryptographic libraries | **P** runtime maps + API hints (**RV**) | **P** via code findings (**SV**) | **Y** *is* the library layer (**SV**) | — | **Y** claimed in inventory (**DS**) | **Y** library tables (**DS**) | **Y** (**DS**) | **Y** (**SV**) |
| HSM/KMS dependencies | **P** SoftHSM fixture + AWS adapter (not live-verified) (**RV**) | — | n/a | — | — | **P** vault/ingest (**DS**) | **P** cloud integrations (**DS**) | — |
| CBOM support | **IN/Y** export+ingest+validate (**IV** unit tests; deepen cross-tool) | **Y** CycloneDX 1.6 (**SV**) | — | — | **Y** export (**DS**) | **Y** Explorer generate; CM ingest (**DS**) | **Y** ingest (**DS**) | **Y** standard + tooling (**SV**) |
| Asset ownership & evidence | **Y** local evidence register + gates (**RV**) | **P** CBOM provenance/properties (**SV**) | n/a | **P** scan JSON reports (**SV**) | **Y** remediation ownership (**DS**) | **Y** tickets/portfolio (**DS**) | **Y** owners/correlation (**DS**) | **P** metadata (**SV**) |

---

## C. Risk assessment

| Capability | PM | MAT | OQS | PS | DC | IBM | SAQ | CBOM |
|------------|----|-----|-----|----|----|-----|-----|------|
| Quantum vulnerability classification | **Y** explainable scoring (**RV**) | **Y** VECTOR-Score catalog (**SV**) | n/a | **P** PQC support vs not (**SV**) | **Y** quantum-safe status (**DS**) | **Y** quantum vulns (**DS**) | **Y** PQC profiles (**DS**) | **P** enables external scorers (**SV**) |
| Harvest-now-decrypt-later | **Y** posture dial + docs (**RV**) | **P** via quantum-vulnerable class (**SV**) | **P** hybrid guidance (**SV**) | — | **P** timeline docs (**DS**) | **P** (**DS**) | **P** (**DS**) | n/a |
| Data confidentiality lifetime | **P** encrypted-data assess hooks (**RV**) | — | n/a | — | — | — | **P** impact/context (**DS/M**) | — |
| Business criticality | **P** weights / estate assess (**RV**) | — | n/a | — | **P** prioritization (**DS**) | **P** portfolio (**DS**) | **Y** correlation criticality (**DS**) | — |
| Confidence & evidence traceability | **Y** confidence fields + gates + REGISTER (**RV**) | **P** scored-at / references (**SV**) | **Y** KATs/tests in lib (**SV**) | **P** scan artifacts (**SV**) | **P** (**DS**) | **P** findings formats (**DS**) | **P** audit evidence claims (**DS/M**) | **Y** machine-readable trail (**SV**) |

---

## D. Migration planning

| Capability | PM | MAT | OQS | PS | DC | IBM | SAQ | CBOM |
|------------|----|-----|-----|----|----|-----|-----|------|
| Hybrid migration | **Y** planning + **executable** classical/hybrid/PQ envelope paths in `demo:migration-readiness` on synthetic estate (**RV**); not live-app orchestration | **P** recommends hybrid in score (**SV**) | **Y** hybrid TLS constructions (**SV**) | **P** detects hybrid KEMs (**SV**) | **P** remediation journeys (**DS**) | **P** remediation verify by rescan (**DS**) | **Y** algorithm migration + impact (**DS**) | n/a |
| PQC algorithm recommendations | **Y** ML-KEM/ML-DSA paths (**RV**) | **Y** per-algorithm recommendations (**SV**) | **Y** NIST-aligned algs (**SV**) | — | **P** (**DS**) | **P** (**DS**) | **P** (**DS**) | n/a |
| Application compatibility | **P→Y scoped:** phase compatibility + dual-sign/KEM demos (**RV**); **no** live consuming-app middleware integration proven | — | **P** protocol demos (**SV**) | — | — | **P** crypto-agility opportunities (**DS**) | **Y** impact assessment (**DS**) | n/a |
| Certificate transition | **P** plan/interop docs; no auto-replace prod certs (**RV**) | — | **P** PQ cert demos (**SV**) | — | **Y** CA-adjacent lifecycle (**DS**) | — | **P** cert rotation claims (**DS/M**) | n/a |
| Key-management integration | **P** sealed/SoftHSM/AWS adapter honesty matrix (**RV**); demo keyrings are ephemeral in-process | — | n/a | — | — | **P** vaults (**DS**) | **P** (**DS**) | n/a |
| Migration validation | **Y** selftest/KATs/gates + **22/22** readiness demo reproduction (**RV**) | — | **Y** lib tests/benchmarks (**SV**) | — | **P** progress tracking (**DS**) | **P** rescan verify (**DS**) | **P** (**DS**) | **P** compliance checks (Themis) (**SV**) |
| Rollback and recovery | **Y** executable in-memory checkpoint restore (**RV**); guidance strings also present; **not** durable fleet rollback | — | n/a | — | — | — | **P** orchestration claims (**DS/M**) | n/a |
| Silent-downgrade refusal | **Y** policy refuses weaker negotiation in demo (**RV**) | — | n/a | — | **P** policy claims (**DS/M**) | **P** (**DS/M**) | **P** (**DS/M**) | n/a |

---

## E. Enterprise adoption

| Capability | PM | MAT | OQS | PS | DC | IBM | SAQ | CBOM |
|------------|----|-----|-----|----|----|-----|-----|------|
| Local-first deployment | **Y** (**RV**) | **Y** with research disclaimer (**SV**) | **Y** (**SV**) | **Y** (**SV**) | **P**/cloud product (**DS**) | **P** CLI/IDE local; suite enterprise (**DS**) | **P** sensors local + platform (**DS**) | **Y** (**SV**) |
| API availability | **Y** HTTP/API surface in docs (**RV**) | **P** GUI/CLI (**SV**) | **Y** C API / OpenSSL provider (**SV**) | **P** CLI JSON (**SV**) | **P** via DigiCert ONE keys (**DS**) | **Y** Explorer API (**DS**) | — | **Y** CBOMkit REST (**SV**) |
| CI/CD integration | **Y** gates + GitHub Actions (**RV**) | **P** containerized workflows (**SV**) | **Y** widely embedded (**SV**) | **P** scriptable CLI (**SV**) | **P** (**DS**) | **Y** DevSecOps narrative (**DS**) | **P** (**DS**) | **Y** actions/plugins (**SV**) |
| Enterprise reporting | **Y** HTML/CSV/JSON/YAML + dashboard (**RV**) | **Y** Markdown + CBOM (**SV**) | n/a | **Y** HTML/CSV/JSON/XML (**SV**) | **Y** (**DS**) | **Y** (**DS**) | **Y** compliance dashboards (**DS**) | **P** viewers (**SV**) |
| Audit evidence | **Y** REGISTER + claim verifier (**RV**) | **P** annotated CBOM (**SV**) | **P** test vectors (**SV**) | **P** (**SV**) | **Y** CBOM export (**DS**) | **Y** (**DS**) | **Y** (**DS/M**) | **Y** (**SV**) |
| Vendor neutrality | **Y** provider-swappable stance (**RV**) | **Y** OSS toolchain (**SV**) | **Y** (**SV**) | **Y** (**SV**) | **P** DigiCert ecosystem (**DS**) | **P** IBM suite (**DS**) | **P** SandboxAQ platform (**DS**) | **Y** standard (**SV**) |
| Deployment complexity | **P** Node app + optional SoftHSM/LocalStack (**RV**) | **P** CodeQL/testssl/ZGrab2 stack (**SV**) | **P** native build (**SV**) | **Y** single binary (**SV**) | **P** SaaS onboarding (**DS**) | **P** enterprise install (**DS**) | **P** multi-sensor (**DS**) | **P** varies by tool (**SV**) |

---

## Cross-cutting observations (evidence-based, not scores)

1. **OQS and pqcscan are not peers of DigiCert/SandboxAQ.** Treating them as incomplete “platforms” misreads their jobs (**SV**).
2. **CBOM is the shared enterprise language.** PQC Migrate now has **export/ingest/validate** (**IN**); remaining gap is ecosystem golden round-trips and using CBOM as readiness evidence backbone — not absence.
3. **PQC-MAT leads open CBOM-native discovery+score** for code/network (**SV**; sources reviewed 2026-11-30: https://github.com/AbstractionsLab/pqc-mat) but disclaims production hardening (**SV**).
4. **Commercial suites lead multi-source enterprise ingest and remediation workflow** (e.g. DigiCert Quantum Central docs https://docs.digicert.com/en/quantum-central.html, reviewed 2026-11-30) (**DS**); depth behind paywalls remains **NO**.
5. **PQC Migrate’s uncommon combination (IV/IN):** local estate discovery + risk/maturity + hybrid planning + providers + honesty gates + CBOM modules + readiness demo — without claiming CA replacement, full runtime tracing, or production orchestration.
6. **Hard gates to orchestration trust:** operation-bound evidence, durable rollback, provider-fault fail-closed (**see gap analysis**). The 22/22 demo does **not** clear those gates.

---

## F. Required v3 comparison dimensions (summary)

| Dimension | PM | Notes vs peers |
|-----------|----|----------------|
| Cryptographic discovery | **P/IV** local estate | Trails MAT/Explorer depth; compose CBOM |
| Persistent inventory | **P** | Reports on disk; not continuous CMDB |
| Risk assessment | **IV** | Explainable scores; MAT VECTOR-Score peer |
| Migration planning | **IV** | Sequencing/hybrid plans |
| Policy enforcement | **IV** | Anti-downgrade strong |
| Hybrid migration | **IV** demo paths | OQS protocol hybrids; commercials DS journeys |
| Migration execution | **P** | Synthetic/demo helpers — **not** live app mutators |
| Rollback | **IV** in-memory; **IN** durable modules unused by demo | |
| Provider resilience | **P** | Downgrade refuse strong; outage injection weak |
| Evidence | **P/IN** | External path stronger than readiness |
| CBOM | **IN** | Export/ingest present |
| Enterprise adoption | **P** | Local-first strong; SaaS suite breadth weak |

---

## How to use this matrix in a design-partner evaluation

1. Pick the evaluator’s **primary job** (inventory export, protocol probe, code CBOM, CA remediation, local hybrid **validation**).
2. Compare only projects that claim that job.
3. Require a **reproducible artifact** (CBOM, scan JSON, gate evidence, readiness report) before accepting a **Y/IV**.
4. Prefer **interop** over feature cloning when another open tool already owns a narrow job well (pqcscan, CBOMkit, OQS).
5. Do **not** treat 22/22 readiness as production orchestration.
