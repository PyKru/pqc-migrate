# LIMITATIONS.md — visible, measurable, progressive

**Principle:** PQC Migrate does **not** claim “no limitations.”  
Every material limitation is **named**, **measured**, and **gated** so it can be resolved over time without marketing theater.

**Invariants (never blur):** (1) SoftHSM ≠ physical HSM · (2) `cloud-kms-mock` ≠ live cloud KMS · (3) self-tests/KATs ≠ FIPS validation.

Companion: [`docs/design/roadmap.md`](./docs/design/roadmap.md) · [`docs/security/certification-readiness.md`](./docs/security/certification-readiness.md) · gate specs under [`gates/`](./gates/)

---

## How to read this file

| Column | Meaning |
|--------|---------|
| **ID** | Stable limitation id |
| **Track** | One of the four progressive tracks below |
| **Metric** | How we measure remaining gap (must be automatable) |
| **Gate** | Independent CI/release gate that owns the metric |
| **Status** | `open` · `partial` · `mitigated` · `accepted-risk` |
| **Next** | Concrete next resolution step |

Statuses are updated only when the named **gate** passes its exit criteria (or explicitly records accepted risk).

---

## Four progressive tracks

| Track | Goal | Product posture |
|-------|------|-----------------|
| **1. PQC correctness & interop** | Trust in the cryptographic foundation | Core platform gate — required for every Community release |
| **2. Runtime discovery & TLS assessment** | Visibility and assessment accuracy | **Independent product slice** with its own tests/release gate |
| **3. Real HSM/KMS integration** | Enterprise key custody | **Independent product slice** with its own tests/release gate |
| **4. Independent security assurance** | Evidence for production deployment decisions | Assurance gate — never conflated with “certified” |

**Important:** Tracks 2 and 3 are substantial products. Shipping Community discovery/assessment **must not** silently declare them complete. Their gates can lag the core release.

---

## Track 1 — PQC correctness & cryptographic interoperability

| ID | Limitation | Metric | Gate | Status | Next |
|----|------------|--------|------|--------|------|
| L-PQC-01 | Provider KATs/self-tests may lag new algorithms | `selftest` + `kats` exit 0; locked fixtures for all ML-KEM/ML-DSA params; gate case count ≥ floor (`PQC_KAT_FLOOR`) | `gates/pqc-correctness` | **partial** | All-parameter deterministic KATs locked under `gates/pqc-correctness/fixtures/`; still ≠ NIST CAVP / FIPS module packs — expand when operator-supplied CAVP vectors are wired |
| L-PQC-02 | Cross-provider interop not universal (noble ↔ HSM ↔ OpenSSL PQ) | noble↔sealed-HSM for ML-KEM-512/768/1024; independent `mlkem`/`mldsa-wasm` cells green; optional OpenSSL PQ cell `skipped`/`detected`/`pass` with lifecycle ladder | `gates/pqc-correctness` | **partial** | Cross-provider cell inventory locked; OpenSSL OQS execution only with opt-in + module (`PQC_OPENSSL_PQ_EXEC=1`) |
| L-PQC-03 | Hybrid constructions need continuous vector locking | Locked combiner vectors (≥4) + naive-concat rejection in fixtures | `gates/pqc-correctness` | **mitigated** | Keep locked vectors in CI; extend on format changes |
| L-PQC-04 | No whole-product FIPS 140-3 claim | Claim verifier must report FIPS as not-claimed | `gates/security-assurance` | **accepted-risk** | Operator swaps validated module via provider interface |

**Depth residual (not same-ID reopen):** [`L-DEPTH-02`](./docs/limitations-depth/residual-ids.md) (`L-DEPTH-CAVP`) — NIST CAVP / independent FIPS module packs remain **`NOT_MEASURED`** / **`EXTERNAL`**. Deterministic KATs must not be relabeled as CAVP.

**Gate exit (Track 1):** `npm run test:gate:pqc` passes; `npm run pqc -- selftest` and `kats` pass.

---

## Track 2 — Runtime discovery & TLS assessment *(independent product)*

**Product id:** `runtime-visibility`  
**Current product version:** `0.1.0-alpha` (not implied by platform `0.1.0`)

| ID | Limitation | Metric | Gate | Status | Next |
|----|------------|--------|------|--------|------|
| L-RT-01 | Filesystem discovery ≠ live process crypto use | Runtime findings count + `confidence` mix reported | `gates/runtime-visibility` | **partial** | Broader OS support beyond Linux `/proc` maps |
| L-RT-02 | Runtime inspect is maps-only (not a full tracer) | Gate asserts no debugger/attach APIs used | `gates/runtime-visibility` | **accepted-risk** | Optional eBPF/agent product later — separate gate |
| L-RT-03 | TLS config assess ≠ negotiated reality | Endpoint audit emits protocol/cipher accept/reject counts + ALPN/SNI matrices + `dictionaryMetrics` (family coverage; TLS 1.3 AEAD ≠ KEX) | `gates/runtime-visibility` | **partial** | Dictionary ≥20 mapped suites; ALPN/SNI expand under connection budget; org soak + non-Linux/`0.2.0` still open |
| L-RT-04 | Network TLS probes can disrupt targets if unbounded | `connectionBudget.used ≤ maxConnections` always | `gates/runtime-visibility` | **mitigated** | Keep budget/spacing; add org policy packs |

**Depth residual (not same-ID reopen):** [`L-DEPTH-03`](./docs/limitations-depth/residual-ids.md) (`L-DEPTH-ORG-SOAK`) — org soak for runtime TLS remains **`NOT_MEASURED`** / **`EXTERNAL`**. Dictionary metrics alone never promote GATE to `1.0.0`.

**Gate exit (Track 2):** `npm run test:gate:runtime` passes.  
**Release rule:** Do **not** tag platform release notes as “full runtime discovery complete” unless this gate’s product version is promoted from `-alpha` in `gates/runtime-visibility/GATE.md`.

---

## Track 3 — Real HSM/KMS integration *(independent product)*

**Product id:** `enterprise-key-custody`  
**Current product version:** `0.1.0-software-sealed+pkcs11-softhsm+cloud-kms` (local sealed + SoftHSM fixture + AWS KMS adapter)  
**Hardware/cloud custody:** `adapter-ready` (promote to GATE `0.2.0-cloud` with soak evidence)

| ID | Limitation | Metric | Gate | Status | Next |
|----|------------|--------|------|--------|------|
| L-HSM-01 | Sealed software HSM remains; SoftHSM PKCS#11 is a **software fixture** for classical RSA — not hardware validated | capability matrix + `hardwareBacked:false` + integration test | `gates/hsm-kms` | **partial** | Vendor hardware PKCS#11 still open; SoftHSM stays fixture-only |
| L-HSM-02 | Cloud path: mock + **AWS KMS live adapter**; soak may be LocalStack/AWS | Mock `live:false`; soak JSON `live:true` + roundTrip; endurance harness iterations; production check with `PQC_PRODUCTION=1` | `gates/hsm-kms` | **partial** | Endurance harness landed (`npm run test:cloud-kms-soak`); record live soak (`npm run cloud-kms:soak-evidence`) and promote GATE to `0.2.0-cloud` only when soak on disk; real AWS for customer prod; SoftHSM stays fixture |
| L-HSM-03 | Secrets must never appear in describe/public APIs | Non-export asserts in gate | `gates/hsm-kms` | **mitigated** | Retain asserts across vendor adapters |
| L-HSM-04 | SoftHSM/PKCS#11 may be absent in some CI images | `gate-hsm-kms` installs SoftHSM2; `PQC_REQUIRE_SOFTHSM=1` fails if missing | `gates/hsm-kms` | **mitigated** | Keep apt packages documented; local/dev may still soft-skip without SoftHSM |

**Depth residual (not same-ID reopen):** [`L-DEPTH-01`](./docs/limitations-depth/residual-ids.md) (`L-DEPTH-KMS-LIVE`) — live cloud-KMS soak on disk remains **`NOT_MEASURED`** / **`EXTERNAL`** while `docs/evidence/cloud-kms-soak-latest.json` is absent. Endurance harness ≠ live soak; do not promote GATE to `0.2.0-cloud` without honest `live: true` evidence.

**Gate exit (Track 3 software):** `npm run test:gate:hsm-kms` passes.  
**Release rule:** “Real HSM/KMS integration” marketing language requires product version ≥ `0.2.0-pkcs11` or `0.2.0-cloud` in `gates/hsm-kms/GATE.md`, **not** merely platform `0.1.0`.  
**Wave 4 posture:** Cert/TLS remains assessment + sequencing only (never auto-replace production certs). Prefer provider-swappable FIPS modules for regulated pilots; do **not** claim whole-product FIPS 140-3 (`L-PQC-04`). Statuses move with gate evidence — see `core/providers/custody-status.ts`.

---

## Depth residuals (scoped follow-on — `LIMITATIONS-DEPTH`)

Follow-on Worker IDs after landed `L-PQC-VECTORS` / `L-HSM-SOAK` / `L-RT-TLS-DICT`. Pack: [`docs/limitations-depth/`](./docs/limitations-depth/). Scope status **`LIMITATIONS_DEPTH_SCOPE_COMPLETE`** ≠ measured complete.

| ID | Worker ID | Parent | Measurement | Evidence class | Next |
|----|-----------|--------|-------------|----------------|------|
| L-DEPTH-01 | `L-DEPTH-KMS-LIVE` | L-HSM-02 | **NOT_MEASURED** | **EXTERNAL** | Record honest AWS/LocalStack soak; promote `0.2.0-cloud` only with soak on disk |
| L-DEPTH-02 | `L-DEPTH-CAVP` | L-PQC-01 | **NOT_MEASURED** | **EXTERNAL** | Wire operator-supplied CAVP / validated-module packs — never relabel noble KATs as CAVP |
| L-DEPTH-03 | `L-DEPTH-ORG-SOAK` | L-RT-03 | **NOT_MEASURED** | **EXTERNAL** | Org-authorized TLS soak under budget; dictionary metrics alone ≠ `1.0.0` |

---

## Track 4 — Independent security assurance

| ID | Limitation | Metric | Gate | Status | Next |
|----|------------|--------|------|--------|------|
| L-SEC-01 | In-repo evidence ≠ third-party certification | `docs/security/certification-readiness.md` + claim verifier | `gates/security-assurance` | **mitigated** | Attach lab/pen-test under `docs/evidence/external/` |
| L-SEC-02 | External REVIEW may age | REVIEW.md status + date freshness policy | `gates/security-assurance` | **partial** | Schedule re-review; track finding SLAs |
| L-SEC-03 | Fuzzing is light coverage | Fuzz cases ≥ floor (hybrid + PEM/DER/TLS corpus); `npm run test:fuzz` | `gates/security-assurance` | **partial** | Grow corpus; keep floor asserted in gate |
| L-SEC-04 | Production deployment is an operator decision | No CI job sets `production-certified=true` | `gates/security-assurance` | **accepted-risk** | Keep claim verifier blocking false claims |

**Gate exit (Track 4):** `npm run test:gate:security` and `npm run evidence` pass with zero `fail` on required checks (partials allowed where documented).

---

## Aggregate dashboard (update when gates change)

| Track | Product / gate | Release-blocking for platform 0.x? | Current |
|-------|----------------|--------------------------------------|---------|
| 1 PQC correctness | `gates/pqc-correctness` | **Yes** | partial → run gate |
| 2 Runtime visibility | `gates/runtime-visibility` | No (independent) | alpha |
| 3 HSM/KMS custody | `gates/hsm-kms` | No (independent) | software-sealed+pkcs11-softhsm+cloud-kms (adapter-ready) |
| 4 Security assurance | `gates/security-assurance` | **Yes** (honesty checks) | partial |

Machine-readable snapshot: `npm run limitations:status` → `docs/evidence/limitations-status.json`

---

## Platform maturity exits (honesty — not certification)

CRI platform maturity exits 1–6 are scored separately from CI green. See `docs/cri-enterprise-transform-05/` (supersedes TRANSFORM-04 tip mission) and `npm run diagnose:maturity-exit-claims`.

| Exit | Tip posture after TRANSFORM-05 | Notes |
|------|--------------------------------|-------|
| 1–4 | Lab Met / near-Met / Partial per #162/#164 + expanded golden collectors + tip floors | Not whole-estate quantum-safe |
| 5 Lab validation/recovery | **Not Met** | Lab orch + ops-gap/recovery + pilot tip floors; orch gap remains open; R5 Met pack grant absent |
| 6 Enterprise ops | **Not Met** | Externally gated (R3/R4/CRI-00/hardware/org IdP/pilot); EXTERNAL_HOLD ranks 6–9 open |

**Hard:** SoftHSM ≠ hardware · JWKS Phase 3 STOPPED · invent CLOSED · never claim all six exits from green CI.

---

## Rules for agents and humans

1. **Never** delete a limitation to “look done.” Move status only with gate evidence.  
2. **Never** fold Track 2/3 release claims into core MVP without promoting their `GATE.md` versions.  
3. When closing a gap, update: this file + the gate’s `GATE.md` + tests + `limitations-status` in one change.  
4. Prefer **partial** over false **mitigated**.  
5. **Never** treat maturity Exit 5/6 as Met because unit tests or CI are green.
