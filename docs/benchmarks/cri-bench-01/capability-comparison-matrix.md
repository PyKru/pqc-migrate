# Capability Comparison Matrix

Evidence labels: **IV** independently verified · **ST** self-test · **LAB** lab measured · **DOC** documented · **ADV** competitor advertised (public) · **NE** not executed · **Gap** missing/limited.

## 1. NIST/NCCoE-oriented expectations vs this platform

| Expectation (public NCCoE guidance themes) | Platform posture | Evidence |
|---|---|---|
| Cryptographic inventory / discovery | Collectors for certs, TLS (allowlisted), source, deps, SSH, passive network | DOC/ST; partial IV (SEM, passive, E2E) |
| Algorithms + protocols + certificates | Modeled; observation provenance explicit | DOC/ST |
| Keys without collecting private key material | SSH/private keys refused | DOC/ST |
| Library/dependency visibility | package.json / requirements / pyproject; CBOM import | DOC/ST |
| Parameter-level detail (not family alone) | ParameterSets + exact match quality | **IV** ENG-11/13 |
| CBOM as exchange format | CycloneDX **1.6** export/validate/import | DOC/ST |
| Risk prioritization for PQC migration | Quantum classification + research→impact + migration planning | IV (research/impact); migration orchestration limited |
| Hardware roots of trust / HSM discovery | Architecture reserved / limited | **Gap** |
| Continuous enterprise monitoring SaaS | Not this product’s demonstrated mode | **Gap** / out of local-first scope |
| Automated production crypto migration | Explicitly unauthorized / not claimed | **NA** |

## 2. Research-to-impact (differentiating CRI layer)

| Capability | This platform | Typical CBOM scanner (CBOMkit-class) | Enterprise posture platforms (public ADV) |
|---|---|---|---|
| Parameter-aware research claims | **IV** CRI ENG-02…13 | Generally **ADV**/absent as research-intel | Rarely public as scientific claim engine |
| Six-outcome multi-asset impact | **IV** ENG-11 | NA | ADV risk scoring ≠ scientific outcomes |
| Theory ≠ practical auto-promote | **IV** F-H2 | NA | Unknown / not independently shown here |
| Claim mutation invalidation | **IV** ENG-13 | NA | Unknown |
| Freshness / reconciliation ops | **IV** ENG-16 | NA | ADV continuous monitoring ≠ digest watermark model |
| Authenticated review / attestations | **IV** CVR Phase 2 (limitations) | NA | ADV enterprise IAM (not compared experimentally) |

## 3. Discovery & CBOM

| Capability | This platform | CBOMkit / sonar-cryptography (public) | Keyfactor AgileSec / CipherInsights (ADV) | SandboxAQ AQtive Guard (ADV) |
|---|---|---|---|---|
| Source crypto detection | Narrow language patterns | Java/Python Sonar plugin (public) | Broad discovery ADV | Runtime/network + filesystem ADV |
| Network / passive | Zeek/Suricata/NetFlow local | Not primary | CipherInsights passive ADV | Network discovery ADV |
| CycloneDX CBOM export | **1.6** DOC/ST | Emits **1.6**; **1.7** epic open (public) | CBOM export ADV | Import 1.4/1.6 ADV |
| CycloneDX **1.7** | **Gap** (rejects non-1.6) | In progress publicly | Unknown | Unknown |
| Certificate lifecycle remediation | Not core claim | NA | Keyfactor CLM ADV | Orchestration ADV |
| Local-first / auditable research store | Yes DOC/IV | Tooling-focused | SaaS/on-prem ADV | Platform ADV |

## 4. Assurance posture (meta)

| Attribute | This platform | Open CBOM tools | Enterprise platforms |
|---|---|---|---|
| Published independent adversarial reviews | Yes (SEM, E2E, CVR, CRI ENG-*) **IV** | Community issues/tests | Rarely public IV packs |
| Explicit limitation registers | Yes DOC | Partial | Marketing-dominant |
| Unqualified enterprise-ready claim | **Not supported** | N/A | Often ADV — not treated as demonstrated here |

## 5. Summary

This platform’s **independently demonstrated strength** is the joined **discovery → evidence/trust → research-to-parameterized-impact → mutation/reconcile** assurance chain.  
Enterprise platforms **advertise** broader continuous discovery, remediation orchestration, and compliance packaging.  
CBOMkit-class tools **demonstrate** (publicly) CBOM generation from source analysis; this platform **demonstrates** 1.6 normalize/plan interop, not CBOMkit feature parity.
