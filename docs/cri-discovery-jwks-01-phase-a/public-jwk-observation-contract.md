# CRI-DISCOVERY-JWKS-01 Phase A — Public-JWK-Only Observation Contract

| Field | Value |
|---|---|
| Mission | `CRI-DISCOVERY-JWKS-01` Phase A |
| Status | **Normative** for any Phase B JWKS discovery work |
| Baseline tip | `38ee7e3e571949b3af1753741b2d7e54b3cb3055` |
| Normative refs | RFC 7517 (JWK), RFC 7518 (JWA), RFC 8037 (OKP); sibling public-only extract in `certificates` / `pkcs12` / `kubernetes-tls` |
| Default posture | Inventory **public** JWK parameters only; never private fields |

---

## 1. Goal

Emit discovery observations that help operators see **signature / key-agreement algorithm exposure** (RSA/EC/OKP → PQC planning) from **local** static JWKS / OIDC keyset files — without claiming IdP authority, token verification, or runtime use.

---

## 2. Candidate artifacts (contract-level)

Phase B candidate heuristics (non-implementation):

| Signal | Guidance |
|---|---|
| Extensions | `.jwks`, `.json` under scoped roots **only when** content matches JWKS shape (`keys` array of JWK objects) or operator-scoped allowlist |
| Filenames | Optional hints: `jwks`, `jwks.json`, `*_jwks.json`, OIDC static keyset dumps — **hints only**, never sufficient alone |
| Content sniff | Top-level object with `keys` (array) **or** a single JWK object (IR-O5 may require single-JWK support) |
| Non-candidates | PEM/DER certs → `certificates`; `.p12`/`.pfx` → `pkcs12`; private PEM → refuse collectors; remote URLs → **out of scope** |

Skip `node_modules`, `.git`, and sibling walk excludes. Symlinks refused via safe-fs. Oversized → `FILE_TOO_LARGE`.

---

## 3. Allowed public fields by `kty`

Observations MAY record the following **public** parameters when present and well-formed. Field names are RFC-facing; Phase B wire schema may normalize into existing observation metadata shapes.

### 3.1 Common public metadata (all `kty`)

| Field | Emit? | Notes |
|---|---|---|
| `kty` | **Required** for a public observation | Structural type |
| `kid` | Yes | Key id string (bounded length) |
| `use` | Yes | `sig` / `enc` if present |
| `key_ops` | Yes | Bounded list of operation strings |
| `alg` | Yes as **declared** | Do not treat as proven capability; see spoof rules |
| `x5t` / `x5t#S256` | Yes | Thumbprints only |
| `x5c` | **IR-O3** | Default Phase A recommendation: inventory **presence + leaf cert public metadata** if parsed via existing X.509 helpers — **or** record count/fingerprint only; never private key material from certs |
| `x5u` | **Record URL string only — never fetch** | See no-network contract |
| Unknown public-looking members | Ignore or note as unrecognized **public** extension — must not block public extract unless they collide with private-field rules |

### 3.2 RSA (`kty: RSA`)

| Field | Class | Emit? |
|---|---|---|
| `n`, `e` | Public | **Yes** (or derived fingerprints / bit length in lieu of raw oversized `n` if Phase B chooses fingerprint-first — IR-O6) |
| `d`, `p`, `q`, `dp`, `dq`, `qi`, `oth` | Private | **Never** — see refusal contract |

### 3.3 EC (`kty: EC`)

| Field | Class | Emit? |
|---|---|---|
| `crv`, `x`, `y` | Public | **Yes** |
| `d` | Private | **Never** |

### 3.4 OKP (`kty: OKP`)

| Field | Class | Emit? |
|---|---|---|
| `crv`, `x` | Public | **Yes** |
| `d` | Private | **Never** |

### 3.5 Symmetric (`kty: oct`)

| Field | Class | Emit? |
|---|---|---|
| `k` | Secret | **Never** — default **refuse** entire member (IR-O1 may affirm) |
| `kty: oct` without `k` | Ambiguous | **Refuse** member / treat as incomplete secret-bearing |

### 3.6 Other / unknown `kty`

| Case | Action |
|---|---|
| Unknown `kty` with no private-field markers | Skip member with `UNSUPPORTED_KTY` — do not invent crypto |
| Unknown `kty` **with** private-looking fields (`d`, `k`, CRT params) | Refuse per private-JWK contract; prefer whole-file refuse if classification uncertain |

---

## 4. Observation honesty

| Item | Decision |
|---|---|
| `observationKind` | **`DIRECTLY_OBSERVED`** for public JWK members successfully classified from local file bytes |
| Not used | `PARSED_FROM_CONFIGURATION` (terminator path-ref collectors); `INFERRED` (dependency mentions) |
| Not invented | `RUNTIME_USAGE_CONFIRMED`, negotiated TLS, IdP session assurance, token verification success |
| Confidence band (future) | e.g. `jwks-public-parse` — ordinal band ≠ calibrated probability ≠ risk ≠ assurance (ADV-DISC-007) |
| Basis must state | Parsed from local JWKS **public** parameters; private fields refused; not live OIDC; not runtime |

### Algorithm spoofing rules (observation layer)

1. Emit declared `alg` and structural `kty`/`crv` as observed.  
2. If `alg` is incompatible with `kty`/`crv` (e.g. `alg=ES256` with `kty=RSA`) → emit public structural fields **plus** safe diagnostic `ALG_KTY_MISMATCH`; do not “fix” the key.  
3. `alg=none` / empty / unknown → record as declared; never upgrade to a stronger algorithm.  
4. Marketing / non-standard PQ labels without matching `kty` material → do not invent FIPS 203/204/205 inventory rows from strings alone.

---

## 5. Fingerprints & identifiers

Phase B SHOULD bind:

| Binding | Purpose |
|---|---|
| SHA-256 of **file bytes** as read | Evidence / INV-CUST style content fingerprint of the artifact |
| Public JWK thumbprint (RFC 7638) when computable from public fields only | Stable key identity without private material |
| Distinct observation ids per `kid` / thumbprint | Avoid colliding with `certificates` / `pkcs12` fingerprints |

Never compute thumbprints that require private fields.

---

## 6. Explicit non-goals (observation)

- Verifying JWTs / ID tokens  
- Resolving OIDC Discovery documents  
- Fetching remote JWKS  
- Emitting private JWK fields under any “debug” flag in product defaults  
- Claiming complete IdP inventory from one static file  
- Assurance elevation from successful public parse  

---

*Public-JWK observation contract. Private material rules: `private-jwk-refusal.md`.*
