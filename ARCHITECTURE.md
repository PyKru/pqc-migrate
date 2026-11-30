# ARCHITECTURE.md — PQC Migrate technical blueprint

**Role of this document:** the **engineering contract** for every contributor and AI coding agent.  
**Role of `SKILL.md`:** development *instructions* and product requirements for agents.  
Agents must follow **this blueprint** when implementing; if code and this file diverge, update both in the same change.

---

## 1. System identity

| Field | Value |
|-------|-------|
| Product | **PQC Migrate** |
| Category | Post-Quantum Cryptographic **Migration Platform** |
| Not | A proprietary algorithm suite or “yet another crypto library” |
| Objective | Make post-quantum readiness an **infrastructure upgrade**, not a rip-and-replace |

### What the platform does

1. Discover cryptographic dependencies across estates  
2. Identify quantum-vulnerable infrastructure (RSA/ECC and related)  
3. Prioritize migration risk (explainable scores + maturity)  
4. Introduce standardized PQC (NIST FIPS 203/204/205) via providers  
5. Preserve interoperability with legacy systems  
6. Migrate under authorization without disrupting operations  
7. Validate continuity and measure readiness  

---

## 2. High-level architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                 Existing enterprise infrastructure               │
│        RSA · ECC · TLS · APIs · Certificates · Databases         │
└───────────────────────────────┬──────────────────────────────────┘
                                │ read-only discovery / assess
                                ▼
┌──────────────────────────────────────────────────────────────────┐
│              PQC Migrate — central orchestration layer           │
│  CLI · HTTP API · Dashboard · Audit · RBAC · Policy packs        │
├──────────┬──────────┬──────────┬──────────┬──────────┬───────────┤
│Discovery │  Risk    │   PQC    │Compatib. │Migration │Validation │
│ Engine   │  Engine  │  Engine  │  Engine  │  Engine  │  Engine   │
├──────────┴──────────┴────┬─────┴──────────┴──────────┴───────────┤
│                     Policy Engine (governance)                   │
└──────────────────────────┬───────────────────────────────────────┘
                           │
           ┌───────────────┴───────────────┐
           ▼                               ▼
┌─────────────────────┐         ┌─────────────────────────┐
│ Legacy systems      │         │ PQC-enabled systems     │
│ Continue classical  │         │ ML-KEM / ML-DSA / hybrid│
│ crypto where needed │         │ standardized paths      │
└─────────────────────┘         └─────────────────────────┘
```

**Footer principle:** gradual migration · verified interoperability · controlled legacy retirement.

---

## 3. Components and repository map

### 3.1 Control plane

| Component | Path | Responsibility |
|-----------|------|----------------|
| CLI | `cli/pqc-migrate.ts` | Operator entrypoint; formats; `--authorize` |
| HTTP API | `src/app/api/*` | Machine integration; additive contracts |
| Dashboard | `src/components/migration/*` | Enterprise visibility (no private keys) |
| Audit | `core/audit` | Tamper-evident event trail |
| RBAC | `core/rbac` | Role → action permission matrix |

### 3.2 Seven engines (facades → implementations)

Facades in `engines/*` are the **stable interfaces**. Implementations may live under `core/`, `migration/`, or `infrastructure/`.

| Engine | Facade | Canonical implementation | Primary inputs → outputs |
|--------|--------|--------------------------|---------------------------|
| Discovery | `engines/discovery` | `migration/discovery`, `infrastructure/{certificates,tls,ssh,databases,cloud}` | `path` → `DiscoveryReport` |
| Risk | `engines/risk` | `migration/assessment`, `engines/risk/maturity.ts` | `DiscoveryReport` (+ weights) → `AssessmentReport`, `MaturityAssessment` |
| PQC | `engines/pqc` | `core/crypto`, `core/providers`, `core/algorithm-registry` | keys/plaintext → envelopes, signatures, KEMs |
| Compatibility | `engines/compatibility` | `core/compatibility` | phase / client → matrix & reports |
| Migration | `engines/migration` | `migration/{execution,planning,orchestration,rollback,workflows}` | jobs / targets → checkpoints, status |
| Validation | `engines/validation` | `migration/validation` | keyring/phase → proofs / suite report |
| Policy | `engines/policy` | `core/policy-engine`, `packs.ts` | pack id / negotiation → allow/deny + audit |

### 3.3 Shared core

| Module | Path | Notes |
|--------|------|-------|
| Algorithm registry | `core/algorithm-registry` | FIPS 203/204/205 + classical entries |
| Providers | `core/providers` | `noble-post-quantum`, `openssl-provider`, HSM/KMS adapters |
| Crypto | `core/crypto` | Hybrid encrypt/sign, KEM combiner, seal, self-tests, KATs |
| Reporting | `core/reporting` | JSON/YAML/HTML/CSV foundation reports |
| Security assessment | `core/security-assessment` | Self-scorecard + claim verifier |

### 3.4 Delivery surfaces

| Surface | Path |
|---------|------|
| Integrations / SDKs | `integrations/{typescript,python,go,java,dotnet,c,openssl,windows,idp}` |
| Deployment | `deployment/{docker,kubernetes,terraform}` |
| Examples | `examples/sample-estate` |
| Tests | `tests/{unit,security}` |
| Docs | `docs/*`, root `THREAT_MODEL.md`, `ROADMAP.md` |

---

## 4. Interfaces

### 4.1 Engine interface rules

1. **No invented primitives** — only registry + providers.  
2. **Auditable I/O** — structured objects; no silent mutation of estate files in discovery.  
3. **Authorization boundary** — anything that changes production crypto state requires explicit authz.  
4. **Secret boundary** — private keys never appear in dashboard JSON or logs.  
5. **Versioning** — HTTP required fields are additive-only within `0.x` (`integrations/api-contract.json`).

### 4.2 Key TypeScript contracts (conceptual)

```
DiscoveryReport { scannedAt, rootPath, readOnly, dependencies[], summary }
DiscoveredDependency { id, assetType, algorithm, purpose, location, sensitivity, … }
AssessmentReport { weights, assets[], organizationScore, quantumReadiness, disclaimer }
MaturityAssessment { level 0..5, why[], gaps[], nextActions[], blockingSystems[] }
HybridEnvelope { mode, rsaWrappedDek?, pqCiphertext?, ciphertext, nonce, … }
MigrationCheckpoint { legacyBlob, hybridEnvelope?, plaintextHash, phaseBefore/After }
CryptographicPolicy { minKem, minSignature, allowExplicitDowngrade, auditLog[] }
```

### 4.3 CLI surface (selected)

`discover` · `assess` · `report` · `maturity` · `plan` · `compatibility` · `certificates` · `tls` · `ssh` · `data` · `migration {simulate,execute,proof,status,rollback,target}` · `validate` · `selftest` · `kats` · `policy` · `audit` · `openssl` · `enterprise` · `security`

Formats: `--format json|yaml|html|csv|text` · writes: `--out <file>` · mutations: `--authorize YES`

### 4.4 HTTP API

Documented in `docs/api-reference.md` and `integrations/api-contract.json`.  
Includes `/api/status`, `/api/discover`, `/api/report`, `/api/encrypt|decrypt|sign|verify`, `/api/migrate`, `/api/enterprise`, `/api/maturity`.

---

## 5. Data flows

### 5.1 Discovery → assessment → plan (default safe path)

```
filesystem estate
    → Discovery Engine (read-only)
    → Risk Engine (weights JSON)
    → Maturity assessment
    → Reporting (JSON|YAML|HTML|CSV)
    → Migration recommendations / sequencing
```

No private-key extraction. No certificate replacement.

### 5.2 Hybrid write path (compatibility)

```
plaintext + keyring + phase
    → PQC Engine encryptHybrid
         ├─ RSA-OAEP wrap(DEK)     [legacy readers]
         ├─ ML-KEM establish + wrap [PQ readers]
         └─ AES-256-GCM(payload)
    → Compatibility Engine describes who can still decrypt
```

`prefer: rsa|pq` is exclusive; `auto` tries available paths.

### 5.3 Authorized migration + rollback

```
simulate → Validation round-trip
execute(--authorize YES)
    → retain legacy blob
    → emit hybrid envelope
    → MigrationCheckpoint
rollback/restore → legacy plaintext + phaseBefore
```

### 5.4 Policy / downgrade

```
requested vs negotiated algorithm
    → Policy Engine.enforceNegotiation
         deny by default if weaker
         allow only explicit allowlist + reason → auditLog
```

---

## 6. Cryptographic boundaries

| Topic | Rule |
|-------|------|
| Algorithms | FIPS 203 ML-KEM, FIPS 204 ML-DSA, FIPS 205 SLH-DSA (eval); classical via OpenSSL/Node |
| Providers | Swappable; apps call `getProvider(id)` only |
| Hybrid envelopes | Distinct RSA + PQ paths — **not** naive secret concatenation |
| Hybrid KEM | X25519 + ML-KEM via HKDF domain `pqmf/hybrid-kem/x25519-mlkem/v1` |
| Certificates | Inventory/lifecycle/hybrid binding; **never** auto-invalidate |
| TLS | Assess only; no custom handshake injection |
| Secrets | `publicKeyringView`, keyring seal, HSM handles |

Standards references:

- https://csrc.nist.gov/pubs/fips/203/final  
- https://csrc.nist.gov/pubs/fips/204/final  
- https://csrc.nist.gov/pubs/fips/205/final  

Threat detail: root **`THREAT_MODEL.md`**. Milestone planning: **`ROADMAP.md`**.

---

## 7. Security & quality gates (architecture-level)

| Gate | Mechanism |
|------|-----------|
| Unit / negative / interop | `npm test` |
| Self-tests / KATs | `pqc-migrate selftest` / `kats` |
| Validation suite | `pqc-migrate validate` |
| Evidence pack | `npm run evidence` |
| Provenance | `npm run provenance` |
| CI | `.github/workflows/ci.yml` |

---

## 8. Product lines (single core)

| Line | Includes |
|------|----------|
| **Community** | Engines, CLI, reports, examples, tests |
| **Enterprise** | Dashboard, policy packs, orchestration, RBAC, compliance templates |
| **Ecosystem** | SDKs, adapters, deployment packs |

Do not fork the cryptographic core across product lines. See `docs/PRODUCTS.md`.

---

## 9. Non-goals

- Custom TLS record formats outside stack support  
- Automatic certificate invalidation or silent downgrades  
- Claiming whole-product FIPS 140-3 validation  
- Requiring private-key extraction for discovery  
- Equating maturity level with guaranteed quantum security  

---

## 10. Change protocol (mandatory for agents)

1. Read **`SKILL.md`** (instructions) and **this file** (blueprint).  
2. Read **`THREAT_MODEL.md`** for security-impacting changes.  
3. Check **`ROADMAP.md`** for milestone acceptance criteria.  
4. Implement behind engine facades / existing modules.  
5. Add tests; keep destructive paths opt-in.  
6. Update this blueprint when interfaces or flows change.  

---

*PQC Migrate — architecture for practical post-quantum migration.*
