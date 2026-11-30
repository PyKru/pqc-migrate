# Adapter architecture

**Package version:** `0.1.0`  
**Central principle:** PQC Migrate does not need to discover everything itself. It makes cryptographic intelligence from different sources **actionable**, **explainable**, and **verifiable**.

Scanners, PKI products, HSMs, KMS platforms, and security teams can contribute information. Adapters normalize that intelligence into existing inventory structures without rebuilding the underlying technology.

---

## Design rules

1. **Composition over duplication** — never reimplement pqcscan probes or liboqs primitives.  
2. **Optional and fail-safe** — missing binaries/modules degrade to explicit `absent` / errors; they never crash core assessment.  
3. **Authorization for live network** — no automatic external scanning; invoke only with explicit `--authorize YES` + configured binary.  
4. **Provenance always** — tool name, version, timestamps, source references preserved.  
5. **Unsupported stays visible** — incomplete fields are listed, not dropped.  
6. **Honesty** — simulated ≠ verified ≠ live; OQS detection ≠ FIPS.

```
┌──────────────┐   CBOM JSON    ┌─────────────────────┐
│ CBOMkit/MAT/ │ ─────────────► │ cbom import         │
│ Explorer/…   │                │                     │
└──────────────┘                │  normalize →        │──► assess / plan / evidence
┌──────────────┐  scan JSON     │  DiscoveredDependency│
│ pqcscan      │ ─────────────► │ adapter pqcscan     │
└──────────────┘  (parse-only)  │                     │
┌──────────────┐  openssl list  │ adapter oqs probe   │
│ OQS provider │ ─────────────► │ (capability only)   │
└──────────────┘                └─────────────────────┘
┌──────────────┐  filesystem    ┌─────────────────────┐
│ Native       │ ─────────────► │ discover / tls/ssh  │
│ discovery    │                └─────────────────────┘
```

---

## Adapters

### pqcscan (`core/interop/adapters/pqcscan.ts`)

| Mode | Behavior |
|------|----------|
| `adapter pqcscan parse --file <json>` | Parse authorized scan output; map to dependencies |
| `invokePqcscanAuthorized` | Optional spawn; requires `authorize: true`; fail if binary missing |

Does **not** recreate TLS/SSH probing. Fixture: `tests/fixtures/pqcscan/sample-tls.json`.

### Open Quantum Safe (`core/interop/adapters/oqs.ts`)

| Mode | Behavior |
|------|----------|
| `adapter oqs probe` | Detect OpenSSL PQ / OQS provider via existing `detectOpenSslPqModule` / `opensslPqInteropCell` |

Records standardized NIST identifiers vs experimental names. **Never** implies FIPS certification. **Never** silently substitutes experimental algorithms into default migration recommendations.

### CBOM

See [`cbom-interoperability.md`](./cbom-interoperability.md) — file-based interchange with peer inventory tools.

---

## Adding a new adapter

1. Parse or detect only — do not own the peer’s job.  
2. Emit `DiscoveredDependency` rows or a typed capability report.  
3. Set `provider` / provenance fields.  
4. Unit-test missing tool + malformed input + happy path.  
5. Document simulated vs verified status in evidence packages.
