# OQS capability vs execution boundary (v0.1.0)

**Status:** Intentional architecture — detection ≠ execution.  
**Active PQC execution backend:** `noble-post-quantum` (`@noble/post-quantum`)  
**Legacy probe alias:** `noble-fips-algorithms` — means NIST **algorithm families** (FIPS 203/204) via noble, **not** FIPS 140-3 module validation.

---

## Central rule

Optional Open Quantum Safe (liboqs / oqs-provider) **ecosystem detection** is allowed and useful.

It must **never**:

- Switch cryptographic dispatch
- Be reported as the backend that performed an operation when noble ran
- Be treated as FIPS 140-3 certification
- Auto-enable experimental or historical algorithm identifiers

---

## Two independent surfaces

| Surface | Module | Changes dispatch? |
|---------|--------|-------------------|
| Ecosystem capability probe | `adapter oqs probe` → `discoverOqsCapabilities()` | **No** |
| Active execution backend | `getActivePqcExecutionBackend()` / `getProvider()` | N/A — *is* dispatch |

`discoverOqsCapabilities()` always returns:

- `activeExecutionBackendId: "noble-post-quantum"`
- `dispatchUnaffectedByThisProbe: true`
- `claims.oqsIsExecutionBackend: false`
- `claims.fips1403ModuleValidated: false`

---

## Backend identity

| Id | Meaning |
|----|---------|
| `noble-post-quantum` | Canonical execution backend (v0.1.0) |
| `noble-fips-algorithms` | Legacy alias for the same noble path — **not** a FIPS 140-3 claim |
| `external-oqs-provider` | Reserved for a **future** registered execution backend — unused for dispatch today |

OpenSSL probe (`probeOpenSsl`) reports `pqcBackend: "noble-post-quantum"` plus `pqcBackendLegacyAlias` and `fips1403ModuleValidated: false`. Honesty lock: **CRI-OPENSSL-HONESTY-01** (`npm run test:openssl-honesty`; `GET /api/providers/openssl-probe`).

---

## Algorithm classification

Classification is table-driven (`core/interop/algorithm-classification.ts`). Provider string names alone do **not** imply NIST standardization.

| Class | Examples | Auto-dispatch |
|-------|----------|---------------|
| `nist-standardized` | ML-KEM-*, ML-DSA-*, SLH-DSA* | Allowed on noble |
| `experimental` | sntrup761, FrodoKEM | Rejected |
| `historical-deprecated` | Kyber768, Dilithium3 | Rejected (prefer successors) |
| `unsupported` | unknown strings | Rejected |

---

## Operation provenance

`runWithOperationProvenance` / self-test `provenance` record:

- Actual backend (`noble-post-quantum`)
- Algorithm + parameter set
- Provider / library version when available
- Outcome (`ok` \| `error` \| `rejected`)
- `fips1403ModuleValidated: false`

---

## Opt-in OpenSSL OQS execution (v0.1.0)

Execution routing is available **only** when:

1. `oqs-provider` (or equivalent) is detectable, and  
2. OpenSSL CLI supports `pkeyutl -encap/-decap` (typically ≥ 3.4), and  
3. Operator sets `PQC_OPENSSL_PQ_EXEC=1`.

Without those conditions the lifecycle stays `not_detected` / `detected` / `loaded` — **never** silently reported as `passed`.

Default `getProvider()` / `pqcBackend` remains `noble-post-quantum`. Detection alone never switches dispatch.

See also: [`future-cryptoprovider-bundle.md`](./future-cryptoprovider-bundle.md) · [`../evidence/external/README.md`](../evidence/external/README.md)
