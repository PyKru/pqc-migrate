# CONTRACTS.md — PQC Migrate v0.1.0 detail contracts

**Status:** Normative for v0.1.0.  
**Parent blueprint:** [`docs/design/architecture.md`](./docs/design/architecture.md)  
**Rule:** Implementers must match these contracts. Changing a contract requires updating this file, the TypeScript source of truth named below, and tests in the same change. This document does **not** redefine architecture — it freezes the detail gaps (schemas, facades, formulas, state machines, RBAC, HTTP).

**Honesty (COMPLETION-01):** SoftHSM ≠ hardware · `claimsExit5Met` / `claimsExit6Met` / `claimsAllSixExitsMet` hard-false · invent CLOSED · JWKS Phase 3 STOPPED · CRI-00 EXTERNAL_HOLD · CONTINUOUS_INGESTION_READY forbidden · authorized Decision ≠ production cutover · production orchestration gap remains open · CycloneDX is interchange not the internal domain model · Model-B assetId survives CBOM for lab evidence chain (`promotesToConfirmed:false`). See `docs/cri-enterprise-completion-01/` and `npm run diagnose:maturity-exit-claims`.

Encoding: all binary crypto fields in JSON are **standard Base64** (Node `Buffer` / `toBase64`). Timestamps are ISO-8601 UTC strings.

---

## 1. Engine facade exports (stable API)

Callers (CLI, HTTP, dashboard, SDKs) import from `engines/*` only.

### 1.1 Discovery — `engines/discovery`

| Export | Signature / type | Behavior |
|--------|------------------|----------|
| `discoverCryptoEstate` | `(rootPath: string) => Promise<DiscoveryReport>` | Read-only estate scan |
| `assessEncryptedData` | from `migration/discovery` | HNDL overlay for encrypted-data hints |
| `inventoryCertificates` | `(…)` → cert inventory | Public certs only |
| `assessTlsConfigs` | TLS config assessor | No handshake injection |
| `assessSshConfigs` | SSH assessor | Algorithm hints |
| `assessDatabaseEncryption` | DB/TDE assessor | Metadata only |
| `assessCloudKms` | Cloud KMS hint assessor | Config references |

Source types: `migration/discovery/types.ts`.

### 1.2 Risk — `engines/risk`

| Export | Signature |
|--------|-----------|
| `assessDiscovery` | `(report: DiscoveryReport, weights?: RiskWeights, encrypted?: EncryptedDataReport, options?: AssessOptions) => AssessmentReport` |
| `loadRiskWeights` | `(filePath?: string) => Promise<RiskWeights>` |
| `DEFAULT_WEIGHTS` | `RiskWeights` constant |
| `parseRiskPosture` | `(raw?: string) => RiskPosture` — `baseline` \| `elevated` \| `emergency` |
| `RISK_POSTURE_BANNERS` | `Record<RiskPosture, string>` — operator-selected posture copy |
| `assessMaturity` | `(input: MaturityInput) => MaturityAssessment` |
| `MATURITY_LABELS` | `Record<MaturityLevel, string>` |

### 1.3 PQC — `engines/pqc`

Re-exports `core/crypto` (encrypt/sign/keyring/self-tests/KATs) plus:

| Export | Notes |
|--------|-------|
| `getProvider(id)` / `listProviders()` | Provider registry |
| `ensureOpenSslProviderRegistered` / `probeOpenSsl` | Classical probe |
| `ALGORITHM_REGISTRY` | Sole algorithm catalog |

### 1.4 Compatibility — `engines/compatibility`

| Export | Notes |
|--------|-------|
| `buildCompatibilityMatrix()` | `CompatibilityCell[]` |
| `buildCompatibilityReport(phase)` | `CompatibilityReport` |
| `INTEGRATION_ADAPTERS` | Adapter catalog |

### 1.5 Migration — `engines/migration`

| Export | Notes |
|--------|-------|
| `migrateLegacyBlob` / `sealLegacyRsaDemo` / `simulateNewWrite` | Execution |
| Planning + `buildSequencingReport` | Sequencing; plan includes pure-PQ destination + classicalDependencies + historicalPlaybook |
| `PURE_PQ_DESTINATION` / cutover waves A–D | Destination profile ML-KEM-768 + ML-DSA-65 + AES-256-GCM; hybrid `transition-only` |
| `classifyRsaUsage` / `buildHistoricalRsaPlaybook` | Historical ciphertext honesty (Wave 3) |
| `custodyStatusReport` | SoftHSM fixture honesty; prioritized cloud-KMS adapter path (Wave 4) |
| `createOrchestratorJob` / `advanceOrchestrator` / `rollbackOrchestrator` / `orchestratorStatusView` | Orchestrator |
| `createMigrationCheckpoint` / `restoreFromCheckpoint` / `rollbackGuidance` | Rollback |

### 1.6 Validation — `engines/validation`

| Export | Notes |
|--------|-------|
| `roundTripProof` (+ other validation helpers) | Phase proofs |
| `runValidationSuite` | Full suite |

### 1.7 Policy — `engines/policy`

| Export | Notes |
|--------|-------|
| `PHASE_META`, `MIGRATION_PHASES`, `requireAuthorization` | Phases + authz |
| `createDefaultPolicy`, `createPolicyForPosture`, `enforceNegotiation`, `enforceNegotiationForPosture`, `assertMeetsMinimum` | Downgrade control; emergency requires `emergency-audit:` reason prefix |
| `loadPolicyPack`, `listPolicyPacks` | Sector packs |

---

## 2. Data schemas (TypeScript wire shapes)

### 2.1 `DiscoveredDependency` / `DiscoveryReport`

Source: `migration/discovery/types.ts`.

```ts
type CryptoPurpose =
  | "key-transport" | "data-encryption" | "digital-signature"
  | "certificate-auth" | "tls" | "ssh" | "code-signing"
  | "api-authentication" | "database-encryption" | "backup-encryption"
  | "ca-infrastructure" | "unknown";

type AssetType =
  | "certificate" | "key-material" | "tls-config" | "ssh-config"
  | "library" | "application" | "database" | "backup" | "cloud-kms"
  | "hsm" | "api-gateway" | "ca" | "code-signing" | "config" | "unknown";

type ConfidenceLevel = "confirmed" | "inferred" | "unverified" | "unsupported";
type AssessmentStatus = "pending" | "assessed" | "deferred" | "not-applicable";

interface DiscoveredDependency {
  id: string;                    // sha256(sourcePath:algorithm:purpose).hex[0:16]
  sourcePath: string;
  assetType: AssetType;
  algorithm: string;
  keySize?: number;
  publicExponent?: number;       // RSA e when parsed
  keyFormat?: "spki-pem" | "pkcs1-pem" | "x509-pem" | "x509-der" | "jwk" | "textual" | "unknown";
  parameterSet?: string;
  purpose: CryptoPurpose;
  system: string;
  location: string;
  provider?: string;
  certificateExpiration?: string;
  keyOwnership?: string;
  dataSensitivity: "low" | "medium" | "high" | "critical";
  dependencies: string[];
  migrationPriority: number;     // 0..100
  compatibilityNotes: string;
  integrationRisks: string[];
  assessedAt: string;
  inferred: boolean;             // legacy; prefer confidence
  confidence: ConfidenceLevel;
  evidenceReference: string;
  assessmentStatus: AssessmentStatus;
  readOnly: true;                // always true
}

interface DiscoveryReport {
  scannedAt: string;
  rootPath: string;
  readOnly: true;
  dependencies: DiscoveredDependency[];
  summary: {
    total: number;
    rsaCount: number;
    eccCount: number;
    tlsHints: number;
    highPriority: number;
    codeSigning: number;
    apiAuth: number;
    database: number;
    caInfrastructure: number;
  };
}
```

### 2.2 Risk schemas

Source: `migration/assessment/index.ts`.

```ts
interface RiskWeights {
  rsaDependency: number;   // default 0.25
  sensitivity: number;     // default 0.20
  keySizePenalty: number;  // default 0.15
  exposureHint: number;    // default 0.15
  complexity: number;      // default 0.10
  hndlLifetime: number;     // default 0.15
}

type RiskCategory = "critical" | "high" | "medium" | "low" | "informational";
// critical≥85 · high≥70 · medium≥45 · low≥25 · else informational

/** Operator-selected urgency posture — not proof of a classical RSA break. */
type RiskPosture = "baseline" | "elevated" | "emergency";

interface AssessOptions {
  riskPosture?: RiskPosture;      // default "baseline"
}

interface AssetRisk {
  dependencyId: string;
  score: number;                 // 0..100 rounded (weighted sum + rsaUrgencyBoost, capped)
  category: RiskCategory;
  factors: Record<string, number>; // includes rsaUrgencyBoost under elevated/emergency
  recommendedSequence: number;   // 1..N after sort by score desc
  rationale: string[];
}

interface RsaUrgencyBriefing {
  title: "What changes if classical RSA pressure rises";
  posture: RiskPosture;
  postureOperatorSelected: true;
  disclaimer: string;
  inventory: {
    rsaTotal: number;
    rsa1024: number;
    rsa2048: number;
    keyTransport: number;
    backupWrap: number;
    databaseWrap: number;
    longRetentionEnvelopes: number;
    classicalTls: number;
    signatureAuth: number;
  };
  topAssets: Array<{
    dependencyId: string;
    algorithm: string;
    purpose: string;
    path: string;
    score: number;
    recommendedSequence: number;
  }>; // length ≤ 10
  first72HourActions: string[];  // assess → rewrap pilots → dual-sign → cert plan
}

interface AssessmentReport {
  methodology: string;
  disclaimer: string;            // must not claim RSA-2048 classically broken today
  riskPosture: RiskPosture;
  postureBanner: string;         // explicit: posture is operator-selected
  weights: RiskWeights;          // normalized to sum ≈ 1
  assets: AssetRisk[];
  organizationScore: number;     // mean of asset scores
  quantumReadiness: number;      // max(0, 100 - organizationScore)
  categoryDistribution: Record<RiskCategory, number>;
  encryptedDataOverlay?: {
    highHndlAssets: number;
    envelopeCandidates: number;
  };
  rsaUrgency: RsaUrgencyBriefing;
}
```

### 2.3 Maturity schemas

Source: `engines/risk/maturity.ts`.

```ts
type MaturityLevel = 0 | 1 | 2 | 3 | 4 | 5;
// 0 Unknown · 1 Discovered · 2 Assessed · 3 Prepared · 4 Hybrid · 5 Migrated

interface MaturityInput {
  discovery?: DiscoveryReport | null;
  assessment?: AssessmentReport | null;
  hasMigrationPlan?: boolean;
  hasPqcRoundTripProof?: boolean;
  activePhase?: MigrationPhase;
  legacyRetirementRecorded?: boolean;
}

interface MaturityAssessment {
  level: MaturityLevel;
  label: string;
  disclaimer: string;
  why: string[];
  gaps: string[];
  nextActions: string[];
  blockingSystems: string[];
  evidence: Record<string, boolean | number | string>;
}
```

**Level determination (exact):**

| Level | Condition |
|-------|-----------|
| 0 | No dependencies discovered |
| 1 | `deps.length > 0` |
| 2 | Level 1 + assessment with `assets.length > 0` |
| 3 | Level 2 + `hasMigrationPlan` + `hasPqcRoundTripProof` |
| 4 | Level 3 + `activePhase ∈ {hybrid-dual, pq-primary, pq-only}` |
| 5 | Level 4 + `activePhase === "pq-only"` + `legacyRetirementRecorded` |

### 2.4 Crypto schemas

Source: `core/crypto/types.ts`, `core/providers/types.ts`.

```ts
type KemId = "ML-KEM-512" | "ML-KEM-768" | "ML-KEM-1024";
type DilithiumId = "ML-DSA-44" | "ML-DSA-65" | "ML-DSA-87";
type MigrationPhase = "rsa-legacy" | "hybrid-dual" | "pq-primary" | "pq-only";

interface HybridKeyring {
  id: string;
  createdAt: string;
  providerId: string;
  kemId: KemId;
  signatureId: DilithiumId;
  rsa: { publicKeyPem: string; privateKeyPem: string };
  kem: { publicKeyB64: string; secretKeyB64: string };
  sign: { publicKeyB64: string; secretKeyB64: string };
}

interface HybridEnvelope {
  v: 1;
  mode: MigrationPhase;
  suite: {
    kem: KemId;
    rsaWrap: "RSA-OAEP-SHA256";
    aead: "AES-256-GCM";
  };
  ciphertext: string;       // AES-GCM ciphertext (Base64)
  nonce: string;            // 12-byte nonce (Base64)
  rsaWrappedDek?: string;   // RSA-OAEP wrap of DEK (Base64)
  pqCiphertext?: string;    // ML-KEM ciphertext (Base64)
  pqWrappedDek?: string;    // 12-byte wrapNonce || AES-GCM(DEK) under HKDF key (Base64)
  aad?: string;
  keyringId: string;
  createdAt: string;
}

interface HybridSignature {
  v: 1;
  mode: MigrationPhase;
  suite: { pqSign: DilithiumId; rsaSign: "RSA-PSS-SHA256" };
  digest: string;
  rsaSignature?: string;
  pqSignature?: string;
  keyringId: string;
  createdAt: string;
}
```

**PQ DEK wrap KDF:** HKDF-SHA256, info = UTF-8 `pqmf/pq-dek-wrap/v1`, length 32, salt omitted (`undefined`).  
**Hybrid KEM combiner domain (ECDH+ML-KEM):** `pqmf/hybrid-kem/x25519-mlkem/v1` (see `core/crypto/hybrid-kem-ecdh.ts`).

**`encryptHybrid({ plaintext, keyring, phase, aad? })`**

- Always AES-256-GCM encrypts plaintext with fresh DEK + nonce.  
- If `PHASE_META[phase].emitsRsaWrap` → set `rsaWrappedDek`.  
- If `PHASE_META[phase].emitsPqWrap` → encapsulate + wrap DEK → set `pqCiphertext`, `pqWrappedDek`.

**`decryptHybrid({ envelope, keyring, prefer? })`**

| `prefer` | Behavior |
|----------|----------|
| `"rsa"` | RSA path only (no fallback) |
| `"pq"` | PQ path only (no fallback) |
| `"auto"` | Try PQ then RSA |
| omitted | Default: `pq-only`/`pq-primary` → `"pq"`; `rsa-legacy` → `"rsa"`; else `"auto"` |

**`CryptoMigrationError.code`:**  
`UNSUPPORTED_PHASE` | `MISSING_RSA_PATH` | `MISSING_PQ_PATH` | `DECRYPT_FAILED` | `VERIFY_FAILED` | `INVALID_ENVELOPE` | `UNAUTHORIZED`

### 2.5 Migration job / legacy blob / checkpoint

Sources: `migration/execution/index.ts`, `migration/rollback/index.ts`.

```ts
interface LegacyRsaBlob {
  ciphertext: string;            // RSA-OAEP wrapped DEK (or raw when no nested)
  padding: "oaep-sha256";
  nested?: {
    nonce: string;
    ciphertext: string;
    aad?: string;                // demo default "pre-migration-rsa"
  };
}

interface MigrationJob {
  id: string;                    // UUID
  phase: MigrationPhase;
  dryRun: boolean;
  authorized: boolean;
  actor?: string;
  createdAt: string;
  status: "simulated" | "completed" | "rejected";
  detail: string;
  envelope?: HybridEnvelope;
}

interface MigrationCheckpoint {
  id: string;                    // UUID
  createdAt: string;
  phaseBefore: MigrationPhase;
  phaseAfter: MigrationPhase;
  legacyBlob: LegacyRsaBlob;
  hybridEnvelope?: HybridEnvelope;
  plaintextHash: string;         // sha256 hex of UTF-8 plaintext
  notes: string[];
}

interface RollbackRestoreResult {
  phase: MigrationPhase;         // phaseBefore
  recoveredFrom: "legacy-rsa";
  plaintext: string;
  matchesCheckpoint: boolean;    // hash === plaintextHash
  guidance: { jobId: string; destructive: false; steps: string[] };
}
```

**`migrateLegacyBlob` contract:**

1. Reject `targetPhase === "rsa-legacy"`.  
2. If `mayBreakRsaOnlyClients` and `!authorize` → `UNAUTHORIZED`.  
3. Unwrap legacy → plaintext.  
4. If `dryRun` (default when `!authorize`) → `{ job.status: "simulated" }` — **no** envelope written.  
5. Else `requireAuthorization({ action: "migration.execute", … })` → `encryptHybrid` → `{ job.status: "completed", envelope }`.  
6. **Never deletes** the legacy blob.

**Checkpoint persistence (v0.1.0):** checkpoints are **in-process / caller-held JSON objects**. Durable layout when operators persist them:

```
<customer-data>/checkpoints/<checkpoint-id>.json   # full MigrationCheckpoint JSON
<customer-data>/audit/audit.ndjson                 # one AuditEvent per line
```

No vendor upload path. File mode recommendation for secret-adjacent material: `0o600`.

### 2.6 Policy / audit / phases

```ts
PHASE_META[phase] = {
  label, summary,
  emitsRsaWrap: boolean,
  emitsPqWrap: boolean,
  mayBreakRsaOnlyClients: boolean,
}
// rsa-legacy:     RSA only
// hybrid-dual:    RSA + PQ
// pq-primary:     RSA + PQ
// pq-only:        PQ only (breaking for RSA-only clients)

interface CryptographicPolicy {
  minKem: string;                 // default "ML-KEM-768"
  minSignature: string;           // default "ML-DSA-65"
  allowExplicitDowngrade: boolean; // default false
  allowedDowngrades: Array<{ from: string; to: string }>;
  auditLog: DowngradeEvent[];     // capped at 100
}

interface AuditEvent {
  at: string;
  actor?: string;
  action: string;
  dryRun: boolean;
  authorized: boolean;
  detail: string;
  meta?: Record<string, string | number | boolean>;
}
```

`enforceNegotiation`: weaker negotiated algorithm allowed **only if** `allowExplicitDowngrade && allowlisted && reason`; always appends `DowngradeEvent`.

`createPolicyForPosture(posture)`: same defaults; elevated/emergency keep `allowExplicitDowngrade=false` until operator enables audited overrides.

`enforceNegotiationForPosture(..., "emergency", ...)`: weaker negotiated algorithms additionally require `reason` prefixed with `emergency-audit:`; silent downgrades remain impossible under every posture.

### Migration plan / sequencing (Waves 2–4)

Source: `migration/planning/*`, `core/providers/custody-status.ts`.

```ts
interface PurePqDestinationProfile {
  id: "pure-pq-default-v0.1";
  kem: "ML-KEM-768";
  signature: "ML-DSA-65";
  aead: "AES-256-GCM";
  hybridRole: "transition-only";
  slhDsa: { role: "evaluation"; defaultAppSignature: false; /* niches: firmware|code-signing */ };
}

interface MigrationPlan {
  recommendedPhase: MigrationPhase;          // bridge; default hybrid-dual
  destinationProfile: PurePqDestinationProfile;
  purePqEndState: string;
  hybridRole: "transition-only";
  cutoverWaves: Array<{ id: "A"|"B"|"C"|"D"; title: string; phaseHint: MigrationPhase; autoReplaceCerts: false }>;
  classicalDependencies: Array<{ dependencyId: string; algorithm: string; purpose: string; path: string; whyClassical: string }>;
  historicalPlaybook?: HistoricalRsaPlaybook; // break-glass checklist + classifyRsaUsage findings
  // …sequence, checkpoints, notes
}

interface SequencingReport {
  purePqEndState: string;
  hybridRole: "transition-only";
  waves: Array<{ wave: number; id?: string; title: string; nodeIds: string[]; rationale: string; autoReplaceCerts?: false }>;
  plan: MigrationPlan;
  custody?: CustodyStatusReport; // SoftHSM hardwareBacked=false; prioritizedAdapterPath.status scaffolded-mock|planned
}

/** Wave 4 custody honesty — see `core/providers/custody-status.ts`. */
interface CustodyStatusReport {
  productId: "enterprise-key-custody";
  productVersion: string;
  hardwareCloudRelease: "not-released";
  softHsm: {
    available: boolean;
    hardwareBacked: false;
    role: "fixture";
    notes: string[];
  };
  prioritizedAdapterPath: {
    id: "cloud-kms-alias-interface";
    status: "planned" | "scaffolded-mock" | "aws-configured" | "soak-recorded";
    rationale: string;
  };
  certTlsPolicy: {
    autoReplaceProductionCerts: false;
    mode: "assessment-and-sequencing-only";
  };
  fipsPosture: {
    wholeProductFips1403Claimed: false;
    preferProviderSwappableModules: true;
    note: string;
  };
  limitations: Array<"L-HSM-01" | "L-HSM-02" | "L-HSM-03" | "L-HSM-04" | "L-PQC-04">;
  disclaimer: string;
}
```

Foundation reports include `migrationPlan`, `historicalPlaybook`, and `custody` appendices. Cert/TLS: **assessment + sequencing only** — `autoReplaceProductionCerts` / `autoReplaceCerts` are always `false`.

### 2.7 Compatibility cell

```ts
type ClientProfile =
  | "rsa-only" | "ecc-tls" | "hybrid-aware" | "pq-only" | "jwt-rs256" | "ssh-rsa";

interface CompatibilityCell {
  client: ClientProfile;
  phase: MigrationPhase;
  status: "compatible" | "degraded" | "breaking";
  notes: string;
}
```

Matrix rules (normative summary): RSA-only / jwt-rs256 / ssh-rsa → `breaking` on `pq-only`, `degraded` on `pq-primary`; pq-only clients → `breaking` on `rsa-legacy`; hybrid-aware → `degraded` on `rsa-legacy` else `compatible`; ecc-tls → `degraded` on `pq-only` else `compatible`.

---

## 3. Risk scoring formula (normative)

Weights are **L1-normalized** before use (`normalizeWeights`).

For each dependency, factor scores ∈ [0,100]:

| Factor | Formula |
|--------|---------|
| `rsaDependency` | `algorithm.startsWith("RSA") ? 90 : 35` |
| `sensitivity` | critical=100, high=80, medium=50, else=25 |
| `keySizePenalty` | no size=40; ≤1024→100; ≤2048→70; ≤3072→40; else 20 |
| `exposureHint` | purpose `tls` or `certificate-auth` → 75; else 45 |
| `complexity` | `min(100, integrationRisks.length * 25 + 20)` |
| `hndlLifetime` | max overlay from encrypted-data report by `sourcePath`, else 35; overlay maps critical/high/medium/low → 100/80/50/20 |

```
weighted = round( Σ factor_i * weight_i )   // excludes rsaUrgencyBoost from the weighted sum
score = min(100, weighted + rsaUrgencyBoost)
```

`rsaUrgencyBoost` (additive, operator posture — **not** a classical-break claim):

| Posture | Boost targets |
|---------|---------------|
| `baseline` | 0 (quantum / HNDL weights only) |
| `elevated` | RSA-1024 (≤28); long-lived RSA wraps key-transport / backup / DB / retention (≤22); classical-only RSA TLS (≤14) |
| `emergency` | RSA-1024 (≤40); RSA wraps (≤36); RSA signature/cert auth (≤34); classical-only RSA TLS (≤30) |

Do **not** auto-delete or auto-rotate keys from scoring.

Assets sorted by `score` descending; `recommendedSequence = index + 1`.  
`organizationScore = round(mean(scores))` (0 if empty).  
`quantumReadiness = max(0, 100 - organizationScore)`.

Scores prioritize work; they are **not** cryptographic assurances. CLI: `--posture baseline|elevated|emergency` on `assess`, `report`, `plan`, `maturity`, and `estate assess`.

---

## 4. Discovery classifiers (normative)

Source: `migration/discovery/scan.ts`.

### 4.1 Walk rules

- Recursive directory walk from `rootPath`.  
- Skip directory names: `node_modules`, `.git`.  
- Text scan extensions:  
  `.pem .crt .cer .key .pub .conf .cnf .cfg .json .yml .yaml .env .properties .xml .java .py .go .ts .js .cs .tf .md`

### 4.2 Sensitivity from path (substring, case-insensitive)

| Path contains | Sensitivity |
|---------------|-------------|
| `prod`, `payment`, `health` | critical |
| `pii`, `customer` | high |
| `staging`, `internal` | medium |
| else | low |

### 4.3 Priority heuristic (feeds `migrationPriority` when not overridden)

Base 40 + RSA(+25) + key-size bonuses (≤1024:+35, ≤2048:+20, ≤3072:+10) + sensitivity (critical:+25, high:+15), capped at 100.

### 4.4 Content detectors (emit `DiscoveredDependency`)

| Detector | Trigger (regex / parse) | Typical purpose / assetType |
|----------|-------------------------|-------------------------------|
| RSA textual | `RSA[-_]?(\d{3,4})` | key-transport or digital-signature if `sign` |
| X.509 PEM | `BEGIN CERTIFICATE` → `X509Certificate` parse | certificate-auth |
| Asymmetric key PEM | `BEGIN (RSA )?PRIVATE KEY` / `BEGIN PUBLIC KEY` | key-transport; private unparsed → high sensitivity floor |
| TLS config | `ssl_certificate\|tls_certificate\|MinProtocol\|TLSv1` | tls |
| SSH | `ssh-rsa\|HostKeyAlgorithms` | ssh |
| Cloud KMS | aws_kms / AzureKeyVault / GCP keyRings ARN patterns | key-transport |
| JWK RSA | `"kty":"RSA"` / RSA-OAEP alg | key-transport |
| HSM | PKCS#11 / CKM_RSA / CloudHSM / nCipher | hsm |
| Code signing | codesign, signtool, jarsigner, cosign, … | code-signing |
| API auth | Bearer/JWT/oauth2/mtls/api_key | api-authentication |
| DB encryption | TDE / pgcrypto / encryption at rest | database-encryption |
| Backup | path/content backup/vault/gpg/age | backup-encryption |
| CA | root/intermediate CA, cert-manager, step-ca, … | ca-infrastructure (critical) |
| Crypto library | BouncyCastle, OpenSSL, WebCrypto, … | library |
| ECC | secp256r1, ecdsa, x25519, ECDH | key-transport or digital-signature |
| Inventory JSON | `.json` with `assets[].algorithm` | fixture import |

**Hard rules:** never log private key bytes; never mutate scanned files; `readOnly: true` always.

Infrastructure assessors (`certificates`, `tls`, `ssh`, `databases`, `cloud`) **augment** the same `DiscoveredDependency` model; they do not invent parallel inventory types.

---

## 5. Orchestrator state machine (normative)

Source: `migration/orchestration/orchestrator.ts`.

### 5.1 Stages (ordered)

```
discovery → assessment → planning → compatibility-testing → staging
  → canary → production-rollout → verification → legacy-retirement
```

### 5.2 Job schema

```ts
type OrchestratorStage = /* stages above */;

interface OrchestratorCheckpoint {
  stage: OrchestratorStage;
  at: string;
  status: "pending" | "running" | "passed" | "failed" | "rolled-back";
  detail: string;
}

interface OrchestratorJob {
  id: string;
  createdAt: string;
  targetPhase: MigrationPhase;       // default hybrid-dual
  dryRun: boolean;                   // default true
  authorized: boolean;
  actor?: string;
  canaryPercent: number;             // clamp 1..100, default 5
  currentStage: OrchestratorStage;   // starts at discovery
  checkpoints: OrchestratorCheckpoint[];
  health: {
    errorRate: number;               // healthy if < 0.05
    decryptSuccessRate: number;      // healthy if >= 0.99
    healthy: boolean;
  };
  status: "active" | "completed" | "rolled-back" | "blocked";
}
```

### 5.3 Transitions

**`createOrchestratorJob`:** if `dryRun === false`, requires mutate authorization via `requireMutateAuthorization({ action: "orchestrator.execute" })` (boolean `authorize` and/or exact `authorizeToken: "YES"`; soft tokens refuse). Authorized Decision **never** implies production cutover. Starts `status: "active"`, `currentStage: "discovery"`. CLI mutations additionally require `--authorize YES`.

**`planTargetMigration(kind, options?)`:** SoT `capabilities/pqc_migration/targets.ts` (compat re-export `migration/workflows/targets.ts`). Default `dryRun: true` is authorization-free. If `dryRun === false`, requires `requireMutateAuthorization({ action: "migration.target.<kind>" })` with boolean `authorize` and/or exact `authorizeToken: "YES"` (soft tokens refuse). Authorized Decision **never** implies production cutover; returned plans keep `autoReplaceProductionCerts: false` and `hybridRole: "transition-only"`.

**CLI `--authorize YES` → exact token (CRI-AUTHZ-MUTATE-EDGE-DENSITY-01):** when `cli/pqc-migrate.ts` mutate entrypoints (`orchestrate`, `migration target`, `migration execute`, `migration rollback`) observe exact `--authorize YES`, they pass both `authorize: true` and `authorizeToken: "YES"` (`AUTHORIZE_MUTATE_TOKEN`) into Decision-aware leaf APIs. Soft argv values never authorize. Authorized still **never** implies production cutover / Exit 6 Met.

**`advanceOrchestrator(job, { health?, fail? })`:**

1. No-op if `status !== "active"`.  
2. Merge health; set `healthy = errorRate < 0.05 && decryptSuccessRate >= 0.99`.  
3. Push checkpoint for current stage: `failed` if `fail`, else `passed`.  
4. If `fail` or `!healthy` → `status = "blocked"`.  
5. If last stage passed → `status = "completed"`.  
6. Else compute `next`:  
   - Entering `production-rollout` requires a prior **passed** `canary` checkpoint; else block.  
   - Entering `legacy-retirement` when `!authorized && !dryRun` → block.  
7. Else set `currentStage = next`, remain `active`.

**`rollbackOrchestrator`:** `status = "rolled-back"` + checkpoint `rolled-back`.

**Dry-run note:** tests must advance until `completed` (or blocked); jobs must not remain stuck `active` after exhausting stages.

---

## 6. Provider interface contracts

Source: `core/providers/types.ts`.

```ts
interface KemProvider {
  readonly id: string;
  readonly kem: KemId;
  keygen(): { publicKey: Uint8Array; secretKey: Uint8Array };
  encapsulate(publicKey: Uint8Array): { cipherText: Uint8Array; sharedSecret: Uint8Array };
  decapsulate(cipherText: Uint8Array, secretKey: Uint8Array): Uint8Array;
}

interface SignatureProvider {
  readonly id: string;
  readonly algorithm: DilithiumId;
  keygen(): { publicKey: Uint8Array; secretKey: Uint8Array };
  sign(message: Uint8Array, secretKey: Uint8Array): Uint8Array;
  verify(signature: Uint8Array, message: Uint8Array, publicKey: Uint8Array): boolean;
}

interface CryptoProviderBundle {
  readonly id: string;
  readonly label: string;
  kem(kem?: KemId): KemProvider;
  signature(algorithm?: DilithiumId): SignatureProvider;
}
```

Registered ids (v0.1.0): `noble-post-quantum` (default PQC), `openssl` (classical). HSM/KMS adapters are handle-oriented and **must not** export raw private keys by default.

---

## 7. RBAC permission matrix (normative)

Source: `core/rbac/index.ts`.

| Action | viewer | operator | approver | admin |
|--------|:------:|:--------:|:--------:|:-----:|
| `discover` | ✓ | ✓ | ✓ | ✓ |
| `assess` | ✓ | ✓ | ✓ | ✓ |
| `report` | ✓ | ✓ | ✓ | ✓ |
| `status` | ✓ | ✓ | ✓ | ✓ |
| `compatibility` | ✓ | ✓ | ✓ | ✓ |
| `migration.simulate` | | ✓ | ✓ | ✓ |
| `encrypt` | | ✓ | ✓ | ✓ |
| `decrypt` | | ✓ | ✓ | ✓ |
| `migration.execute` | | | ✓ | ✓ |
| `orchestrate` | | | ✓ | ✓ |
| `policy.write` | | | | ✓ |
| `keys.rotate` | | | | ✓ |

`can(principal, action)` / `assertCan` enforce this set. Unknown actions → deny.

Authorization gate strings used with `requireAuthorization`:

- `migration.execute`  
- `orchestrator.execute`  

CLI mutations additionally require `--authorize YES`.

---

## 8. HTTP API contracts (v0.1.0)

Normative machine file: `integrations/api-contract.json` (additive-only required fields within `0.x`). Human detail: `docs/getting-started/api-reference.md`.

| Method | Path | Required body | Optional | Success keys | Errors |
|--------|------|---------------|----------|--------------|--------|
| GET | `/api/status` | — | — | `phase`, `keyring` (public view) | — |
| POST | `/api/discover` | — | `path` | `report` | 400 |
| POST | `/api/maturity` | — | `path` | `maturity` | 400 |
| POST | `/api/encrypt` | `plaintext` | `phase`, `aad` | `envelope`, `paths`, `phase` | 400 |
| POST | `/api/decrypt` | `envelope` | `prefer` (`rsa`\|`pq`\|`auto`) | `plaintext`, `prefer` | 400 |
| POST | `/api/migrate` | `action` | `authorize`, `phase`, `plaintext` | `job` (+ action-specific) | 400, 403 |
| POST | `/api/enterprise` | `action` | `path` | action-specific | 400 |

**`/api/migrate` actions:**

| `action` | Behavior |
|----------|----------|
| `set-phase` | Requires valid `phase`; `pq-only` needs `authorize:true` else **403** |
| `proof` | Round-trip proof for current phase |
| `rewrap-demo` | Dry-run migrate unless `authorize:true`; never deletes legacy |

Public responses **must** use public keyring views (no `secretKeyB64` / private PEMs).

---

## 9. Error & safety contracts (cross-cutting)

1. Discovery: no file writes under `rootPath`.  
2. Migration execute: explicit authz; retain legacy.  
3. Silent algorithm downgrade: impossible (`allowsSilentDowngrade() === false`).  
4. Certificate tooling: no auto-invalidation.  
5. Dashboard/API: strip secrets via `publicKeyringView`.  
6. Local-first: no required inventory egress for correct operation.

---

## 10. Source-of-truth map

| Contract | Code SoT |
|----------|----------|
| Discovery types + scan | `migration/discovery/types.ts`, `scan.ts` |
| Risk formula | `migration/assessment/index.ts` |
| Maturity | `engines/risk/maturity.ts` |
| Envelope / decrypt prefer | `core/crypto/types.ts`, `hybrid-encrypt.ts` |
| Providers | `core/providers/types.ts` |
| Phases / policy | `core/policy-engine/index.ts` |
| Checkpoint / restore | `migration/rollback/index.ts` |
| Orchestrator | `migration/orchestration/orchestrator.ts` |
| RBAC | `core/rbac/index.ts` |
| HTTP | `integrations/api-contract.json`, `src/app/api/*` |
| Engine facades | `engines/*/index.ts` |

When code and this file diverge, **fix both** in one change and add/adjust a unit test that locks the contract.
