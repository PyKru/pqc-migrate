# ARCHITECTURE.md — PQC Migrate technical blueprint

**Role of this document:** the **engineering contract** for every contributor and AI coding agent.  
**Role of `SKILL.md`:** development *instructions* and product requirements for agents.  
Agents must follow **this blueprint** when implementing; if code and this file diverge, update both in the same change.

Companions: [`docs/design/threat-model.md`](./threat-model.md) · [`docs/design/roadmap.md`](./roadmap.md) · [`SKILL.md`](../../SKILL.md) · **[`CONTRACTS.md`](../../CONTRACTS.md)** (normative v0.1.0 detail IDL)

**Detail contracts:** schemas, facade signatures, discovery classifiers, risk formula, orchestrator state machine, RBAC matrix, and HTTP bodies are frozen in [`CONTRACTS.md`](../../CONTRACTS.md). Do not invent alternate wire formats or scoring rules — change `CONTRACTS.md` + code SoT + tests together.

---

## Blueprint coverage — ten required areas

| # | Area | What we establish |
|---|------|-------------------|
| 1 | **System architecture** | Overall platform design |
| 2 | **Seven engines** | Responsibilities and boundaries |
| 3 | **Cryptographic providers** | OpenSSL, PQC libraries, HSMs |
| 4 | **Data architecture** | Inventory, metadata, audit records |
| 5 | **API architecture** | Interfaces between modules |
| 6 | **Discovery architecture** | How infrastructure is inspected |
| 7 | **Migration architecture** | How transitions are coordinated |
| 8 | **Compatibility architecture** | How legacy systems continue working |
| 9 | **Security architecture** | Key protection and trust boundaries |
| 10 | **Deployment architecture** | Docker, Kubernetes, cloud, on-premises |

Every change that affects one of these areas must update the matching section below.

---

## Architectural stance — modular, provider-independent, local-first

PQC Migrate is designed so regulated and high-trust operators can run it **inside their own perimeter**. This is mandatory for **government, banking, healthcare, and critical infrastructure** customers.

| Principle | Meaning | Non-negotiable consequence |
|-----------|---------|----------------------------|
| **Modular** | Engines, providers, integrations, and enterprise surfaces are separable modules behind stable interfaces | Features ship as additive modules; do not hard-wire enterprise SaaS into the crypto core |
| **Provider-independent** | Algorithms are reached only through `getProvider(id)` + the algorithm registry | OpenSSL, noble-PQ, HSM, KMS, or future OQS backends can be replaced without rewriting engines |
| **Local-first** | Default deployment keeps discovery, inventory, keys, checkpoints, and audit **on customer infrastructure** | No requirement to phone home, upload estate inventory, or run migration in a vendor cloud |
| **Org-controlled migration** | Simulate → authorize → execute → rollback remains under the operator’s authority | No automatic estate-wide mutation; no silent remote “managed migrate” |
| **Enterprise later** | Community/core runs fully without Enterprise management plane | Dashboard, multi-tenant RBAC, IdP, and central orchestration are optional add-ons on the **same** core |

### Local-first guarantees

1. **In-infrastructure discovery** — CLI and containerized control plane scan estates the organization mounts or networks; they do not require a vendor-hosted discovery service.  
2. **Inventory residency** — `DiscoveryReport`, assessment artifacts, checkpoints, and audit trails stay in the deployment the customer operates unless *they* export them.  
3. **No mandatory telemetry** — the architecture must not depend on outbound analytics for correct operation.  
4. **Air-gap capable** — Docker/K8s/on-prem packs must remain usable without Internet after image/deps are provisioned.  
5. **Customer holds the keys** — private keys and HSM/KMS handles never leave the trust boundary the customer defines.

### What “Enterprise can be added later” means

```
┌─────────────────────────────────────────────────────────┐
│  Optional Enterprise management (later / add-on)        │
│  multi-env RBAC · IdP · central dashboards · packs UI   │
└───────────────────────────┬─────────────────────────────┘
                            │ same engine APIs
┌───────────────────────────▼─────────────────────────────┐
│  Local-first core (always sufficient to operate)        │
│  Discovery · Risk · PQC · Compatibility · Migration ·   │
│  Validation · Policy · CLI · optional single-node UI    │
└───────────────────────────┬─────────────────────────────┘
                            │ provider interface
┌───────────────────────────▼─────────────────────────────┐
│  Swappable providers: noble-PQ · OpenSSL · HSM · KMS    │
└─────────────────────────────────────────────────────────┘
```

Agents must not introduce architecture that forces cloud tenancy, vendor-side inventory storage, or a single hard-coded PQC library.

---

## 1. System architecture — overall platform design

### 1.1 Identity

| Field | Value |
|-------|-------|
| Product | **PQC Migrate** |
| Category | Post-Quantum Cryptographic **Migration Platform** |
| Not | A proprietary algorithm suite or “yet another crypto library” |
| Objective | Make post-quantum readiness an **infrastructure upgrade**, not a rip-and-replace |
| Deployment posture | **Local-first**, modular, provider-independent |
| Priority sectors | Government · banking · healthcare · critical infrastructure (plus general enterprise) |

### 1.2 Platform layers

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
├──────────────────────────┴───────────────────────────────────────┤
│  Providers: noble-PQ · OpenSSL classical · HSM/KMS adapters      │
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

**Footer principle:** gradual migration · verified interoperability · controlled legacy retirement · **local-first control**.

### 1.3 Modularity map (what can vary independently)

| Module seam | May vary independently | Must remain stable |
|-------------|------------------------|--------------------|
| Engine facades (`engines/*`) | Implementation under `migration/`, `core/`, `infrastructure/` | Facade method contracts |
| Cryptographic providers | Backend library / HSM / KMS | `KemProvider` / `SignatureProvider` / `CryptoProviderBundle` |
| Delivery surface | CLI-only, API-only, single-node UI, later Enterprise plane | Engine + provider contracts |
| Deployment topology | Laptop · on-prem VM · air-gapped K8s · customer cloud account | No required vendor SaaS |
| Policy packs | Sector packs (e.g. healthcare HNDL) | Deny-by-default downgrade + audit |

### 1.4 Repository map (control plane + delivery)

| Layer | Path | Responsibility |
|-------|------|----------------|
| CLI | `cli/pqc-migrate.ts` | Operator entrypoint; formats; `--authorize` |
| HTTP API | `src/app/api/*` | Machine integration; additive contracts |
| Dashboard | `src/components/migration/*` | Enterprise visibility (no private keys) |
| Engines | `engines/*` | Stable facades for the seven engines |
| Core | `core/*` | Crypto, providers, policy, compatibility, audit, RBAC |
| Migration | `migration/*` | Discovery, assessment, planning, execution, rollback |
| Infrastructure | `infrastructure/*` | Certs, TLS, SSH, databases, cloud assessment |
| Integrations | `integrations/*` | SDKs and adapters |
| Deployment | `deployment/{docker,kubernetes,terraform}` | Runtime packs |
| Tests / docs | `tests/*`, `docs/*` | Quality + evidence |

### 1.5 Product lines (single cryptographic core)

| Line | Includes | Dependency on others |
|------|----------|----------------------|
| **Community** | Engines, CLI, reports, examples, tests | **Standalone** — sufficient for local-first discovery and migration control |
| **Enterprise** | Dashboard, policy packs, orchestration, RBAC, compliance templates | **Optional add-on** — never required for core crypto or discovery |
| **Ecosystem** | SDKs, adapters, deployment packs | Consumes the same APIs; no parallel crypto |

Do not fork the cryptographic core across product lines. See `docs/design/PRODUCTS.md`.

### 1.6 Non-goals (system-level)

- Custom TLS record formats outside stack support  
- Automatic certificate invalidation or silent downgrades  
- Claiming whole-product FIPS 140-3 validation  
- Requiring private-key extraction for discovery  
- Equating maturity level with guaranteed quantum security  
- Requiring vendor-hosted inventory, telemetry, or cloud tenancy to operate  
- Coupling engines to a single cryptographic library or HSM vendor  

---

## 2. Seven engines — responsibilities and boundaries

Facades in `engines/*` are the **stable interfaces**. Implementations may live under `core/`, `migration/`, or `infrastructure/`. Callers (CLI, API, dashboard, SDKs) **must** go through facades — not deep imports — for agent-facing APIs.

| Engine | Facade | Canonical implementation | Responsibility | Boundary |
|--------|--------|--------------------------|----------------|----------|
| **Discovery** | `engines/discovery` | `migration/discovery`, `infrastructure/{certificates,tls,ssh,databases,cloud}` | Inventory crypto dependencies | **Read-only**; never extracts private keys; never mutates estate |
| **Risk** | `engines/risk` | `migration/assessment`, `engines/risk/maturity.ts` | Score assets; maturity 0–5 | Explainable weights only; no production writes |
| **PQC** | `engines/pqc` | `core/crypto`, `core/providers`, `core/algorithm-registry` | KEM/sign/hybrid via providers | No invented algorithms; registry + providers only |
| **Compatibility** | `engines/compatibility` | `core/compatibility` | Matrix of who works in which phase | Advisory; does not change crypto |
| **Migration** | `engines/migration` | `migration/{execution,planning,orchestration,rollback,workflows}` | Plan, simulate, execute, checkpoint, rollback | Mutations require `--authorize YES` / authz gate |
| **Validation** | `engines/validation` | `migration/validation` | Round-trip proofs and suite reports | Non-destructive verification |
| **Policy** | `engines/policy` | `core/policy-engine`, `packs.ts` | Negotiation, downgrade deny-by-default, packs | Deny silent downgrade; audit every exception |

### 2.1 Engine I/O (canonical)

| Engine | Primary inputs → outputs |
|--------|--------------------------|
| Discovery | `path` → `DiscoveryReport` |
| Risk | `DiscoveryReport` (+ weights + optional `riskPosture`) → `AssessmentReport` (incl. posture banner + RSA urgency briefing), `MaturityAssessment` |
| PQC | keys/plaintext → envelopes, signatures, KEMs |
| Compatibility | phase / client → matrix & `CompatibilityReport` |
| Migration | jobs / targets → checkpoints, status, rollback artifacts |
| Validation | keyring/phase → proofs / suite report |
| Policy | pack id / negotiation → allow/deny + `auditLog` |

**Exact facade export tables, TypeScript wire schemas, and error codes:** [`CONTRACTS.md` §1–§2](../../CONTRACTS.md).

### 2.2 Cross-engine rules

1. Discovery never calls Migration execute.  
2. Risk never imports private key material.  
3. PQC never silently falls back to weaker algorithms (Policy mediates).  
4. Compatibility informs Migration sequencing; Migration does not invent client profiles.  
5. Validation must be runnable without authorization (read/verify only).  
6. Policy is the sole authority for explicit downgrade allowlists.

---

## 3. Cryptographic providers — OpenSSL, PQC libraries, HSMs

### 3.1 Provider model (provider-independent)

Applications and engines call **`getProvider(id)`** only. Providers are swappable; business logic never binds to a library-specific API. Replacing `@noble/post-quantum`, OpenSSL, or an HSM vendor **must not** require engine rewrites — only a new provider module that satisfies the contracts.

| Provider id | Module | Role | Status |
|-------------|--------|------|--------|
| `noble-post-quantum` | `core/providers/noble-provider.ts` | ML-KEM / ML-DSA via `@noble/post-quantum` | **Default** PQC backend |
| `openssl` | `core/providers/openssl-provider.ts` | Classical RSA/ECDSA/ECDH via OpenSSL/Node | Classical path; probes report actual backend |
| HSM adapter | `core/providers/hsm-adapter.ts` | Opaque key handles; no raw export by default | Simulated / interface-ready |
| KMS adapter | `core/providers/kms-adapter.ts` | Cloud KMS wrap/unwrap abstraction | Simulated / interface-ready |

Provider contracts: `KemProvider`, `SignatureProvider`, `CryptoProviderBundle` in `core/providers/types.ts`.

### 3.2 Algorithm registry

`core/algorithm-registry` is the only algorithm catalog. Families include KEM, signature, classical, hybrid. Status values: `approved` | `legacy-supported` | `evaluation`.

| Standard | Algorithms |
|----------|------------|
| FIPS 203 | ML-KEM-512 / 768 / 1024 |
| FIPS 204 | ML-DSA-44 / 65 / 87 |
| FIPS 205 | SLH-DSA (evaluation path) |
| Classical | RSA-OAEP, ECDSA, X25519 (via OpenSSL/Node) |

References: [FIPS 203](https://csrc.nist.gov/pubs/fips/203/final) · [FIPS 204](https://csrc.nist.gov/pubs/fips/204/final) · [FIPS 205](https://csrc.nist.gov/pubs/fips/205/final)

### 3.3 Hybrid constructions (provider-backed)

| Construction | Module | Rule |
|--------------|--------|------|
| Hybrid encrypt | `core/crypto/hybrid-encrypt.ts` | Distinct RSA-OAEP wrap **and** PQ wrap of DEK; AES-256-GCM payload — **not** naive secret concatenation |
| Hybrid KEM | `core/crypto/hybrid-kem-ecdh.ts` | X25519 + ML-KEM via HKDF domain `pqmf/hybrid-kem/x25519-mlkem/v1` |
| Hybrid sign | `core/crypto/hybrid-sign.ts` | Dual classical + ML-DSA where required |
| Prefer mode | encrypt/decrypt APIs | `prefer: rsa\|pq` exclusive; `auto` tries available paths |

### 3.4 Provider expansion rules

- Optional OQS / OpenSSL PQC modules may be added **only** as new provider ids behind the same interfaces.  
- Government / banking customers may mandate a specific validated module — support that via **provider swap**, not forks of Migration/Discovery.  
- Never claim FIPS 140-3 module validation for the whole product.  
- Self-tests / KATs (`pqc-migrate selftest`, `kats`) gate provider readiness.  
- Default provider choice is a deployment concern; engines remain provider-agnostic.

---

## 4. Data architecture — inventory, metadata, audit records

### 4.1 Cryptographic inventory

Primary record: `DiscoveredDependency` → aggregated as `DiscoveryReport` (`migration/discovery/types.ts`).

| Field group | Examples |
|-------------|----------|
| Identity | `id`, `sourcePath`, `system`, `location` |
| Classification | `assetType`, `purpose`, `algorithm`, `keySize`, `parameterSet` |
| Sensitivity | `dataSensitivity` (`low`…`critical`), `migrationPriority` |
| Relationships | `dependencies[]`, `compatibilityNotes`, `integrationRisks` |
| Provenance | `assessedAt`, `inferred`, `readOnly: true` |

**Asset types:** certificate, key-material, tls-config, ssh-config, library, application, database, backup, cloud-kms, hsm, api-gateway, ca, code-signing, config, unknown.

**Purposes:** key-transport, data-encryption, digital-signature, certificate-auth, tls, ssh, code-signing, api-authentication, database-encryption, backup-encryption, ca-infrastructure, unknown.

### 4.2 Assessment & maturity metadata

| Record | Source | Contents |
|--------|--------|----------|
| `AssessmentReport` | Risk engine | Per-asset scores, organization score, quantum readiness, operator-selected `riskPosture` banner, RSA urgency executive briefing, disclaimer |
| `MaturityAssessment` | `engines/risk/maturity.ts` | Level 0–5, `why[]`, `gaps[]`, `nextActions[]`, `blockingSystems[]` |

Maturity levels are **proposed operational labels**, not NIST certification.

### 4.3 Migration & crypto artifacts (structured)

| Record | Purpose |
|--------|---------|
| `HybridEnvelope` | Dual-path ciphertext + metadata (`mode`, wraps, nonce) |
| `MigrationCheckpoint` | `legacyBlob`, optional hybrid, `plaintextHash`, `phaseBefore`/`phaseAfter` |
| `CryptographicPolicy` | Min KEM/signature, downgrade allowlist, embedded audit entries |
| Compatibility cells | `(client, phase) → compatible\|degraded\|breaking` |

**Field-level schemas, Base64 encoding, checkpoint on-disk layout, prefer-mode decrypt rules:** [`CONTRACTS.md` §2](../../CONTRACTS.md).  
**Risk weight defaults and scoring formula:** [`CONTRACTS.md` §3](../../CONTRACTS.md). Operator-selected `riskPosture` (`baseline` \| `elevated` \| `emergency`) adds an `rsaUrgencyBoost` under elevated/emergency — never a claim that RSA-2048 is classically broken ([`skills/rsa-urgency-readiness/SKILL.md`](../../skills/rsa-urgency-readiness/SKILL.md)).

**Pure-PQ destination (Wave 2):** plans name `ML-KEM-768` + `ML-DSA-65` + `AES-256-GCM` with hybrid marked `transition-only`; cutover waves A–D; classical dependencies listed. **Historical playbook (Wave 3):** `classifyRsaUsage` + break-glass appendix. **Custody (Wave 4):** SoftHSM fixture honesty via `custodyStatusReport`; limitation statuses move only with `gates/hsm-kms` evidence.

### 4.4 Audit records

`AuditEvent` (`core/audit/log.ts`):

```
{ at, actor?, action, dryRun, authorized, detail, meta? }
```

- In-memory ring (bounded) for dashboard/API.  
- Persistable NDJSON via `persistAuditTrail(path)`.  
- Required for authorize, execute, rollback, policy exceptions, downgrade allow.

### 4.5 Reporting outputs

`core/reporting` emits inventory/assessment as JSON · YAML · HTML · CSV. Reports must never embed private keys or raw secret key bytes.

### 4.6 Data retention & residency principles (local-first)

1. Discovery stores **metadata**, not private keys.  
2. Checkpoints retain legacy ciphertext blobs for rollback — protected by filesystem permissions / operator custody.  
3. Audit is append-oriented; operators export for SIEM **on their terms**.  
4. No silent deletion of checkpoints during authorized migrate.  
5. **Default residency:** inventory, assessments, checkpoints, and audit remain in the customer-operated deployment; there is no architectural path that uploads them to a vendor SaaS.  
6. Optional Enterprise aggregation (if added later) must be **explicit, customer-hosted**, and off by default.

---

## 5. API architecture — interfaces between modules

### 5.1 Interface rules

1. **No invented primitives** — only registry + providers.  
2. **Auditable I/O** — structured objects; discovery does not silently mutate estate files.  
3. **Authorization boundary** — production crypto-state changes require explicit authz.  
4. **Secret boundary** — private keys never appear in dashboard JSON or logs.  
5. **Versioning** — HTTP required fields are additive-only within `0.x` (`integrations/api-contract.json`).

### 5.2 In-process module edges

```
CLI / HTTP / Dashboard / SDKs
        │
        ▼
   engines/* facades
        │
        ├── migration/*  (discovery, assess, plan, execute, rollback)
        ├── core/*       (crypto, providers, policy, compatibility, audit, rbac)
        └── infrastructure/* (certs, tls, ssh, db, cloud assessors)
```

### 5.3 CLI surface (selected)

`discover` · `assess` · `report` · `maturity` · `plan` · `compatibility` · `certificates` · `tls` · `ssh` · `data` · `migration {simulate,execute,proof,status,rollback,target}` · `validate` · `selftest` · `kats` · `policy` · `audit` · `openssl` · `enterprise` · `security`

Flags: `--format json|yaml|html|csv|text` · `--out <file>` · mutations: `--authorize YES`

### 5.4 HTTP API

Documented in `docs/getting-started/api-reference.md` and `integrations/api-contract.json`.  
**Normative request/response contract table:** [`CONTRACTS.md` §8](../../CONTRACTS.md).

| Route family | Purpose |
|--------------|---------|
| `/api/status` | Health / build identity |
| `/api/discover`, `/api/report`, `/api/maturity` | Inventory & readiness |
| `/api/encrypt`, `/api/decrypt`, `/api/sign`, `/api/verify`, `/api/keys` | Crypto operations (public/safe views) |
| `/api/migrate` | Simulation / authorized migration control |
| `/api/enterprise` | RBAC/policy/orchestration enterprise surface |

### 5.5 SDK / integration contracts

Polyglot clients under `integrations/{typescript,python,go,java,dotnet,c,openssl,windows,idp}` consume the same HTTP/CLI semantics. Do not invent per-language crypto.

---

## 6. Discovery architecture — how infrastructure is inspected

### 6.1 Principles

- **Runs inside the organization’s infrastructure** (CLI process, on-prem container, or customer VPC) — not as a mandatory vendor-hosted scanner.  
- **Read-only by default** (`DiscoveryReport.readOnly === true`).  
- Inspect **public** material and configuration hints.  
- Never require private-key extraction to inventory an estate.  
- Prefer inference with `inferred: true` over invasive probing.  
- Sensitive inventory **does not leave** the environment unless the operator exports a report.  
- **Deep discovery (default):** dependency manifests + static crypto API usage — **never executes** estate application code.  
- **Runtime hints (opt-in):** authorized `/proc/<pid>/maps` library mapping only — not a debugger attach or memory dump.  

### 6.2 Scan pipeline

```
rootPath
  → filesystem / config walk (migration/discovery/scan.ts)
  → typed classifiers (certs, keys metadata, TLS/SSH configs, libs, apps)
  → infrastructure assessors
        certificates/inventory · tls · ssh · databases · cloud
  → DiscoveredDependency[]
  → DiscoveryReport (+ summary counters)
```

### 6.3 Inspection domains

| Domain | Module | What is inspected |
|--------|--------|-------------------|
| Certificates | `infrastructure/certificates/*` | Public cert inventory, chain depth, lifecycle, hybrid binding metadata |
| TLS | `infrastructure/tls/*` | Config/version hints; hybrid stack assessment — **no** handshake injection |
| SSH | `infrastructure/ssh/*` | Host/user key algorithm hints |
| Databases / backups | `infrastructure/databases/*`, discovery encrypted-data | TDE/backup encryption metadata |
| Cloud KMS / HSM hints | `infrastructure/cloud/*` | Declared KMS/HSM usage in configs |
| Code signing / API auth / CA | discovery classifiers | Purpose tagging for prioritization |

**Normative walk extensions, path-sensitivity rules, and content detectors:** [`CONTRACTS.md` §4](../../CONTRACTS.md).

### 6.4 Outputs consumed by other engines

Discovery → Risk (scoring) → Compatibility (client/phase planning) → Migration (sequencing). Discovery itself never executes migration.

---

## 7. Migration architecture — how transitions are coordinated

### 7.1 Phases

Governed by `core/policy-engine` `MigrationPhase`:

`rsa-legacy` → `hybrid-dual` → `pq-primary` → `pq-only` (and related phase metadata in `PHASE_META`).

Transitions are **planned and authorized**, never automatic estate-wide.

### 7.2 Coordination pipeline

```
plan (dependency map / sequencing)
  → simulate (dry-run, Validation round-trip)
  → execute(--authorize YES)
        retain legacy blob
        emit hybrid / PQ artifacts
        write MigrationCheckpoint
  → status / canary (orchestrator)
  → rollback/restore → legacy plaintext + phaseBefore
```

**Orchestrator stages, health gates, and transition rules:** [`CONTRACTS.md` §5](../../CONTRACTS.md).  
**`migrateLegacyBlob` / checkpoint restore contracts:** [`CONTRACTS.md` §2.5](../../CONTRACTS.md).

### 7.3 Modules

| Concern | Path |
|---------|------|
| Planning | `migration/planning`, `dependency-map.ts` |
| Execution | `migration/execution`, `direct-rsa.ts` workflows |
| Orchestration | `migration/orchestration/orchestrator.ts` (canary / advance / complete) |
| Rollback | `migration/rollback` |
| Targets | `migration/workflows/targets.ts` (DB, backup, cloud, app) |
| Validation | `migration/validation` (pre/post proofs) |

### 7.4 Safety invariants

1. Simulate before execute.  
2. Checkpoints always retain a restore path while hybrid/legacy still required.  
3. Orchestrator must not stick forever in `active` without terminal `completed`/`failed` in dry-run tests.  
4. Certificate lifecycle tooling **never** auto-invalidates live certs.  
5. Every execute/rollback emits an `AuditEvent` with `authorized` flag.  
6. **Organization control:** migration jobs are initiated and authorized by the customer’s operators (or their automation); the architecture has no remote vendor “push migrate” control plane.

---

## 8. Compatibility architecture — how legacy systems continue working

### 8.1 Goal

Legacy RSA/ECC consumers keep working during hybrid phases; PQ-only consumers gain a path without forcing a big-bang cutover.

### 8.2 Compatibility matrix

`core/compatibility/matrix.ts` — cells of `(ClientProfile × MigrationPhase) → compatible | degraded | breaking`.

| Client profiles | Notes |
|-----------------|-------|
| `rsa-only`, `jwt-rs256`, `ssh-rsa` | Break on `pq-only` if RSA path removed |
| `ecc-tls` | Classical TLS remains; hybrid KEX planned separately |
| `hybrid-aware` | Exercises both envelope paths |
| `pq-only` | Incompatible with pure `rsa-legacy` envelopes |

### 8.3 Runtime compatibility mechanisms

| Mechanism | How legacy continues |
|-----------|----------------------|
| Hybrid envelopes | RSA-OAEP wrap retained alongside PQ wrap |
| Prefer / exclusive decrypt | `prefer=rsa` serves legacy readers; `prefer=pq` for upgraded |
| Dual signatures | Classical + ML-DSA where verification diversity is required |
| Cert hybrid binding | Pin PQ key material; do not invalidate classical leaf prematurely |
| Adapters | `integrations/*` and OpenSSL/Windows/IdP packs bridge ecosystems |

### 8.4 Compatibility engine boundary

Produces `CompatibilityReport` and planning guidance. **Does not** rewrite production configs. Migration + Policy decide when a breaking phase is allowed.

---

## 9. Security architecture — key protection and trust boundaries

Detail threat enumeration lives in [`docs/design/threat-model.md`](./threat-model.md). This section is the architectural contract.

### 9.1 Trust boundaries

| Boundary | Inside | Outside |
|----------|--------|---------|
| Estate filesystem | Operator-mounted paths for discovery | Untrusted remote content without allowlists |
| Control plane | CLI/API/dashboard process | Browser clients (no private keys in responses) |
| Provider boundary | Opaque HSM/KMS handles | Raw key export (denied by default) |
| Authorization gate | Explicit `--authorize YES` / RBAC | Unauthenticated mutation |
| Policy gate | Allowlisted downgrade + reason | Silent algorithm weakening |

### 9.2 Key protection

| Control | Mechanism |
|---------|-----------|
| Public views | `publicKeyringView` — strip secrets before API/UI |
| Keyring seal | `core/crypto/keyring-seal.ts` |
| Temp key files | Restrictive permissions (e.g. `0o600`) where written |
| HSM/KMS | Handle-based ops; simulated adapters until hardware wired |
| Hybrid AAD | Authenticated associated data bound to envelope context |
| CN / path allowlists | Limit which subjects/paths operators may target |

### 9.3 RBAC & audit

Roles (`core/rbac`): `viewer` · `operator` · `approver` · `admin` — matrix via `can` / `assertCan`.  
Destructive or policy-exception actions require appropriate role **and** audit.  

**Full action×role matrix:** [`CONTRACTS.md` §7](../../CONTRACTS.md).

### 9.4 Architecture-level quality gates

| Gate | Mechanism |
|------|-----------|
| Unit / negative / interop | `npm test` |
| Self-tests / KATs | `pqc-migrate selftest` / `kats` |
| Validation suite | `pqc-migrate validate` |
| Evidence pack | `npm run evidence` |
| Provenance | `npm run provenance` |
| CI | `.github/workflows/ci.yml` |

---

## 10. Deployment architecture — Docker, Kubernetes, cloud, on-premises

### 10.1 Principles (local-first by default)

- **Preferred path:** run discovery and migration control **inside** the customer’s network (laptop/CI job, on-prem VM, air-gapped cluster, or customer-owned cloud account).  
- One containerized control plane image serves Community and optional Enterprise UI+API.  
- Stateless by default; mount volumes for audit export, checkpoints, and config — all customer-held.  
- Prefer uncommon host ports in templates (`3457`) to avoid local collisions.  
- Secrets via environment / mounted files — never baked into images.  
- Discovery targets are **mounted or networked estates**, not assumed co-located keys.  
- **No required outbound dependency** for core discover → assess → plan → simulate flows after install.  
- Enterprise management plane, if deployed, is an **optional** layer the customer hosts — never a prerequisite for Community operation.

### 10.2 Docker

| Artifact | Path |
|----------|------|
| Image build | `deployment/docker/Dockerfile` |
| Compose | `deployment/docker/docker-compose.yml` |

Compose maps `3457:3457`, sets `NODE_ENV=production` and `PORT=3457`. Suitable for on-prem lab and single-host enterprise trial.

### 10.3 Kubernetes

| Artifact | Path |
|----------|------|
| Deployment + Service | `deployment/kubernetes/deployment.yaml` |
| Pilot overlay (PVC + estate) | `deployment/kubernetes/pilot-overlay.yaml` |

- Replicas: 2 (baseline HA for control plane).  
- Probes: HTTP `GET /api/status` on 3457 (readiness + liveness).  
- Resources: request `100m`/`256Mi`, limit `1` CPU / `1Gi`.  
- Service: `ClusterIP` port 80 → 3457.  
- Structural validation: `npm run deploy:validate` (no live cluster required).

Operators attach PVC/secret volumes for audit trails, policy packs, and TLS termination via Ingress (environment-specific; not hardcoded). Pilot readiness pack: [`docs/pilot/pilot-readiness.md`](../pilot/pilot-readiness.md).

### 10.4 Cloud & on-premises (customer-controlled topologies)

| Mode | Guidance | Inventory leaves environment? |
|------|----------|-------------------------------|
| **CLI local-first** | `pqc-migrate discover/assess` on operator workstation or jump host | No (unless operator copies `--out`) |
| **On-premises** | Docker Compose or K8s on private clusters; mount estate read-only for discovery | No by default |
| **Air-gapped** | Pre-load image + npm deps; run without Internet | No |
| **Customer cloud VM/K8s** | Same images in the **organization’s** account/VPC; wire KMS via `kms-adapter` when credentials exist | No by default |
| **IaC** | `deployment/terraform/main.tf` for baseline resources the customer applies | N/A (infra only) |
| **Optional Enterprise plane** | Added later; must be customer-hosted if inventory is aggregated | Only if customer configures export |

### 10.5 Runtime surfaces in deployment

| Surface | Port / path | Notes |
|---------|-------------|-------|
| Dashboard + API | `3457` | Next.js app |
| CLI | exec into job/pod or CI | Same engines as API |
| Health | `/api/status` | K8s probes |

### 10.6 Deployment non-goals

- Embedding customer private keys in images or Terraform state.  
- Assuming public Ingress without authn/authz at the edge.  
- Treating compose/K8s templates as certified hardened baselines without operator review.

---

## Change protocol (mandatory for agents)

1. Read **`SKILL.md`** (instructions) and **this file** (blueprint).  
2. Preserve **modular / provider-independent / local-first** stance — reject designs that require vendor SaaS inventory, hard-coded crypto libraries, or remote migration control.  
3. Read **`docs/design/threat-model.md`** for security-impacting changes.  
4. Check **`docs/design/roadmap.md`** for milestone acceptance criteria.  
5. Implement behind engine facades / existing modules.  
6. Add tests; keep destructive paths opt-in.  
7. Update the matching **ten-area** section (and the architectural stance) when interfaces or flows change.  
8. If a **detail contract** changes (schema, formula, stage machine, RBAC, HTTP), update [`CONTRACTS.md`](../../CONTRACTS.md) + the named code SoT + a locking test in the same change.

---

*PQC Migrate — architecture for practical post-quantum migration.*
