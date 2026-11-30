# Future requirements — registered OQS `CryptoProviderBundle`

**Package version context:** `0.1.0`  
**Prerequisite reading:** [`oqs-capability-boundary.md`](./oqs-capability-boundary.md)  

**Progress:** Opt-in OpenSSL CLI execution probe exists (`evaluateOpenSslOqsExecution`, `PQC_OPENSSL_PQ_EXEC=1`). A fully registered default-swappable `CryptoProviderBundle` for oqs still requires soak evidence per sections below — do not treat detection as registration complete.

This describes what must be true before PQC Migrate may set  
`pqcBackend` / active execution to `external-oqs-provider`.

---

## Goals

Allow operators to opt into liboqs / OpenSSL oqs-provider for ML-KEM / ML-DSA **execution** without silent fallback and without FIPS theater.

---

## Mandatory requirements

### 1. Explicit provider registration

- Implement a `CryptoProviderBundle` with a stable id (e.g. `oqs-openssl-provider`).
- Register only when the operator enables it (env/flag/config) — never solely because `openssl list -providers` mentions oqs.
- `getProvider(id)` must return that bundle; default `getProvider()` remains `noble-post-quantum` unless the operator changes the default.

### 2. Algorithm compatibility matrix

- Map only **nist-standardized** identifiers (ML-KEM-*, ML-DSA-*, concrete SLH-DSA sets) to OQS/OpenSSL EVP names.
- Reject `experimental` and `historical-deprecated` ids for automatic migration recommendations and default dispatch (`algorithm-classification.ts`).
- Record exact OQS/OpenSSL algorithm strings in operation provenance.

### 3. Operation-level provenance

Every encapsulate / decapsulate / sign / verify must record:

| Field | Requirement |
|-------|-------------|
| `backend` | `external-oqs-provider` only when that code path ran |
| `algorithm` / `parameterSet` | Exact ids used |
| `providerVersion` / module path | When available |
| `outcome` | ok / error / rejected |
| `fips1403ModuleValidated` | `true` only with attached lab evidence — never inferred from OQS |

If noble ran, backend must remain `noble-post-quantum` even if OQS is installed.

### 4. Interoperability testing

Before promoting the cell from `detected` to `pass` as an **execution** backend:

- Round-trip KATs / self-tests via the OQS bundle
- Cross-provider vectors where claimed (noble ↔ OQS) with explicit combiner rules
- Gate evidence artifact with UTC timestamp (`LIVE`/`LOCAL` honesty states)
- Soft-skip when module absent — never fake pass

### 5. No silent fallback

- If the operator selected OQS and the module fails, operations **fail closed** (error) rather than quietly using noble.
- Mixing backends inside a single hybrid operation requires an explicit, tested combiner profile.
- Detection-only probe (`adapter oqs probe`) must remain available and must continue to report `oqsIsExecutionBackend: false` until registration + soak complete.

### 6. Documentation & claims

- Update [`migration/provider-compatibility.md`](../migration/provider-compatibility.md) capability states.
- Update LIMITATIONS / certification-readiness — no whole-product FIPS 140-3 claim from OQS alone.
- Threat model: remove residual “until OQS wired” ambiguity once wired, and keep false-backend reporting as a regression test.

---

## Non-goals for the future bundle

- Shipping a forked liboqs inside this repository
- Treating oqs-provider as FIPS 140-3 validated by proximity
- Auto-switching backends based on ambient OpenSSL configuration alone
