---
cursor:
  subagentId: "bc-2865aeed-833e-52e3-85fb-b6083405089e"
---

# CRI-COLLECT-03 — Phase A baseline

| Field | Value |
|---|---|
| Task | **CRCR-64** / `CRI-COLLECT-03` |
| Role | Worker (Implementer) — **not** Independent Reviewer |
| Branch base | `origin/main` |
| Merged main SHA (confirmed) | `324e17df97d94066a690774e9af1ed25167123a4` |
| Tip subject | `CRI-SEC-REVIEW-02 + COLLECT-02: ready for review (#52)` |
| Prior CodeQL remediation ancestor | `90a5ba1f3428745d727873a8da2bba3fcc1d6e73` — **is ancestor** of tip |
| Recorded | 2026-12-03T16:32Z (UTC) |

## PR #52 status

| Check | Result |
|---|---|
| PR #52 | **Merged** into `main` |
| Merge tip | `324e17d` |
| Stage 1 (SEC-REVIEW-02) tip in history | `5fcb0e1` (CodeQL Action v4 + unused-var clears) |
| Stage 1 IR land | `ecd9f4a` |
| Stage 2 collector tip | `2703460` (`kubernetes-tls`) |
| Stage 2 IR land | `008912c` → merge commit `324e17d` |
| COLLECT-02 IR verdict | **VERIFIED_WITH_LIMITATIONS** (`docs/cri-collect-02/independent-review.md`) |
| COLLECT-02 IR reviewed tip | `2703460f434e690caf9463a50fd478f1140b2429` |

## CI / Security @ `324e17d` (PyKru mirror checks)

GitHub App access for this Worker is via **PyKru/pqc-migrate** (krutik-shah/pqc-migrate not granted to the App). Check runs at tip:

| Check | Conclusion |
|---|---|
| SAST (CodeQL) | **success** |
| SAST (Semgrep) | **success** |
| Secret Detection (Gitleaks + PEM) | **success** |
| SCA (npm audit + OSV) | **success** |
| IaC + Vuln (Trivy) | **success** |
| DAST (ZAP baseline) | **success** |
| gate-pqc-correctness / runtime / hsm-kms / security-assurance | **success** |
| CycloneDX CBOM schema validation | **success** |
| Cloud KMS LocalStack soak | **success** |
| external-interop (+ openssl-oqs) | **success** |
| **test** (ci.yml) | **failure** — see below |

### Known tip CI regression (must fix in this PR)

`tests/unit/cri-transform/discovery-leaf-orchestrator-extract.test.ts` still expects the pre–COLLECT-02 collector id set (6 ids). Registry now includes `kubernetes-tls` → assertion `expected [Array(6)]` vs received `[Array(7)]`. **Honesty:** this is a snapshot lag from #52, not evidence that Security/CodeQL remediations regressed.

## CodeQL Action v4

`.github/workflows/security.yml` pins:

- `github/codeql-action/init@v4`
- `github/codeql-action/autobuild@v4`
- `github/codeql-action/analyze@v4`

No downgrade in this mission.

## CodeQL alert dashboard disposition

| Signal | Disposition |
|---|---|
| Source remediations from #51 / tip `90a5ba1` | Still present on ancestry through `324e17d` |
| CodeQL Actions job @ tip | **success** |
| Dashboard / authenticated `code-scanning/alerts` | **PENDING_AUTH** (unchanged from SEC-REVIEW-02 Stage 1 IR) |
| Rule | **Do not mark alerts resolved from green CI alone** |

Register reference: `docs/cri-sec-review-02/alert-register.md` (mapped #43–#45/#47–#48/#50–#56 = SOURCE_REMEDIATION_PRESENT_DASHBOARD_UNVERIFIED; #46/#49 unmapped).

## Existing discovery collector contracts (Model B)

| collectorId | collectionSourceKind | Typical observationKind | Provenance bridge |
|---|---|---|---|
| `certificates` | `filesystem_x509` | `DIRECTLY_OBSERVED` | `certificates-provenance` |
| `ssh` | `filesystem_ssh` | `PARSED_FROM_CONFIGURATION` | `ssh-provenance` |
| `kubernetes-tls` | `filesystem_k8s_tls` | `PARSED_FROM_CONFIGURATION` | `k8s-tls-provenance` |
| `tls-endpoint` | `active_tls_endpoint` | live probe (authorizeTls) | (active) |
| `source-code` | `filesystem_source` | source partitions | — |
| `dependencies` | `filesystem_dependency` | inferred | — |
| `passive-network` | `passive_network_telemetry` | `PARSED_FROM_TELEMETRY` | (telemetry) |

### Shared machinery (reuse — do not fork)

- SPI: `discovery/collectors/contract.ts` (`DiscoveryCollector`)
- Registry + orchestration: `capabilities/discovery/orchestrator.ts` (+ compat re-export)
- Scope: `capabilities/discovery/scope.ts` (defaultCollectors includes certificates, tls-endpoint, source-code, dependencies, ssh, kubernetes-tls; passive-network auto when telemetry roots set)
- Confidence bands: `capabilities/discovery/confidence.ts` (ordinal; not calibrated probability)
- Types: `capabilities/discovery/types.ts` (`CollectionSourceKind`, evidence, assets)
- Safe FS: `capabilities/discovery/safe-fs.ts` (no symlink follow; size caps)
- INV-CUST: inventory custody receipts bind path+digest for exposure CONFIRMED
- Option A provenance: collection profile ≠ `EvidenceProvenance.sourceKind`; `trustClass=locally_reproducible`; `provenanceImpliesCertification=false`
- Persistence: no durable Model B inventory store (COLLECT-02 K2-07 still deferred)
- Dual inventory: ADR 0002 — Model A/B merge **not** opened

## Coverage + limitations entering COLLECT-03

**Covered:** PEM/CRT/CER/DER certs; SSH pub/config; K8s TLS Secret filesystem manifests; authorized TLS probes; source/deps; passive telemetry files.

**Gaps (candidates for this mission):** TLS terminator **configuration** (nginx/HAProxy/ssl directives present across estates but not inventoried as configuration-declared crypto policy); PKCS#12/JKS; JWKS; live cloud/K8s APIs (ADV-DISC-009 — **not authorized** merely because filesystem k8s-tls exists); SoftHSM/hardware claims (**forbidden**).

**Holds preserved:** CRI-00 EXTERNAL_HOLD · Phase 3 / BENCH-03/04 **NOT_AUTHORIZED** · no prod crypto migrate/rotate · no CONTINUOUS_INGESTION_READY · no historical verdict rewrite · CVR-01 dual evidence isolation preserved · no private key persistence.
