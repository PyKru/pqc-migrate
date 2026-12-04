# CRI-DISCOVERY-JWKS-01 Phase A — Threat Model

| Field | Value |
|---|---|
| Mission | `CRI-DISCOVERY-JWKS-01` Phase A |
| Mode | Contract-only — **no parser / collector / registry code** |
| Baseline tip | `38ee7e3e571949b3af1753741b2d7e54b3cb3055` |
| Recorded | 2026-12-04T05:45Z (UTC) |
| Scope | Local filesystem static JWKS / OIDC keyset files — **public JWK inventory only** |
| Authority | Normative for Phase B. Does **not** self-VERIFIED. |

---

## 1. Assets to protect

| Asset | Why it matters |
|---|---|
| Private JWK material (`d`, RSA CRT params, symmetric `k`, etc.) | Direct compromise of signing / encryption identity; long-lived custody risk |
| Operator environment (logs, CI artifacts, crash dumps, CLI argv) | Secondary exfil even when inventory “looks clean” |
| Network / IdP trust boundary | Live `jwks_uri` / OIDC discovery would expand privilege + enable SSRF / host-mismatch exfil |
| Discovery inventory honesty | False negatives (silent skip) and false positives (claimed public extract that never happened) poison PQC ranking |
| Process resources (CPU / memory) | Hostile JSON / deeply nested keysets can DoS discovery |

## 2. Trust boundary

```
┌─────────────────────────────────────────────────────────────┐
│ Operator host (local-first)                                 │
│  scoped filesystemRoots → safe-fs (no symlink follow,       │
│  maxFileBytes, path-in-scope) → JWKS collector (Phase B)    │
│                                                             │
│  MUST NOT: emit private JWK fields · fetch jwks_uri/OIDC    │
│  · follow x5u · invent runtime/dependsOn · mutate keys      │
└─────────────────────────────────────────────────────────────┘
         │ observations + failures (public JWK metadata only)
         ▼
   Model B inventory → CBOM bridge (per-evidence-only)
```

Sibling precedents (path refs / public-only extract — **not** JWKS proof):

- `ssh` / `kubernetes-tls` / `pkcs12` — refuse private-key markers / bags; public material only
- `tls-config` / `apache-tls` — path refs only; never open key files
- CVR OIDC (`cvr/identity/oidc.ts`) — **separate product surface**; host-mismatch refuse for remote JWKS is a precedent for **network** hostility, not authorization to fetch from discovery
- C6 harness — scan observation/failure/report/log/exception surfaces for private-key / private-JWK leaks

## 3. Adversaries & attack classes

| ID | Adversary / scenario | Goal |
|---|---|---|
| ADV-JWKS-01 | Malicious / hostile JWKS JSON under scoped roots | Crash collector, OOM, infinite parse, prototype pollution |
| ADV-JWKS-02 | Private JWK members present (alone or mixed with public) | Leak `d` / CRT / `k` into notes, metadata, CBOM, exceptions, C6 surfaces |
| ADV-JWKS-03 | Mixed public + private keyset | Trick “complete keyset dump” into serializing private material “for completeness” |
| ADV-JWKS-04 | Oversized file / huge `keys[]` / deep nesting / giant base64 | Exhaust memory/CPU past budgets |
| ADV-JWKS-05 | Malformed / truncated / non-object JSON | Parser crash or inconsistent refuse vs extract |
| ADV-JWKS-06 | Algorithm spoofing (`alg` vs `kty`/`crv` mismatch; `alg=none`; fake PQ labels) | Dishonest PQC exposure ranking |
| ADV-JWKS-07 | Live OIDC / `jwks_uri` / `x5u` coercion | Force network egress, SSRF, IdP credential use, ADV-DISC-009 HOLD smuggling |
| ADV-JWKS-08 | Symmetric `oct` keys disguised as “public JWKS” | Leak shared secrets via inventory |
| ADV-JWKS-09 | Filename / content confusion (PEM private key renamed `.jwks`; PKCS#12 beside JWKS) | Wrong-collector success or secret echo |
| ADV-JWKS-10 | Operator / CI overclaim | Treat Phase A docs or public JWK extract as FIPS/hardware/runtime/assurance expansion |

## 4. Threat → mitigation map (contract-level)

| Threat | Required Phase B behavior (locked by this pack) |
|---|---|
| Malicious JWKS | Bounded read via `safe-fs`; hard caps (file, keys count, nesting, string length, decode expansion); typed failures — never crash the process |
| Private JWK | Classify → **refuse emit** of private fields; failure/diagnostic codes only |
| Mixed keyset | Crisp public members → public-only observations + `PRIVATE_JWK_REFUSED` (or equivalent); ambiguity → whole-file refuse |
| Oversized | Pre-read `maxFileBytes`; post-parse budgets; `FILE_TOO_LARGE` / `PARSE_BUDGET` / `KEYS_BUDGET` |
| Malformed JSON | Catch/translate into typed failures; no raw exception strings that embed private field values |
| Alg spoof | Record declared `alg`/`kty`/`crv` honestly; do **not** invent negotiated use or PQ capability from labels alone; mismatch → diagnostic / skip that member per observation contract |
| Network coercion | **Hard refuse** any fetch path; no `jwks_uri` resolution; no OIDC discovery document follow; no `x5u` HTTP |
| `oct` / symmetric | Treat as secret-bearing — **refuse** (default); see IR-O1 |
| Overclaim | Non-claims §6; IR must reject FIPS/hardware/runtime/assurance invent |

## 5. Abuse cases (operator-facing)

1. **“Discovery found my JWKS so it must have my signing key.”** — False if contract holds; inventory may list public JWK params only or refuse entirely.
2. **“No observations means no JWKS crypto.”** — False; empty roots, malformed files, and refuses are incomplete discovery (FN honesty).
3. **“CI printed the private `d` in the failure.”** — Forbidden; diagnostics are code + safe path + field-class labels only.
4. **“Collector fetched production `jwks_uri` to be complete.”** — Forbidden; local-filesystem only unless a **new** grant reopens network HOLD lanes.
5. **“`alg: PS256` means we are PQ-ready.”** — False; public JWK inventory is exposure signal, not migration completion or assurance.

## 6. Non-claims (locked)

- Phase A is **not** independent review VERIFIED.
- No claim of FIPS-validated JWK processing or hardware HSM/PKCS#11 inventory.
- Public JWK extract ≠ runtime token verification ≠ IdP authority ≠ INV-CUST CONFIRMED.
- `collectionSourceKind` ≠ provenance `sourceKind`.
- No live cloud / live K8s API / live OIDC; ADV-DISC-009 HOLD unchanged.
- No cert/key replacement or production mutate.
- No Model A/B merge; CL-06 remains CLOSED.
- No historical assurance verdict rewrite; CRI-00 / Phase 3 / BENCH holds unchanged.
- No PKCS#12 / JKS product changes under this mission.
- CVR/`jose` OIDC support elsewhere is **not** a discovery JWKS collector and does **not** authorize network fetch from discovery.

## 7. Residual risks accepted into Phase B design

| Residual | Disposition |
|---|---|
| Public JWKS are inherently world-readable in many deployments | Discovery does not add protection — it must not worsen exposure by also emitting private fields |
| Hostile JSON may still DoS within budgets | Mitigate with budgets + process isolation norms already used by collectors; document as limitation |
| Declared `alg` may lie relative to actual key use | Honesty: inventory declared + structural fields; do not invent runtime verification |
| Numeric budgets deferred to Phase B pin | IR-O4 — must be set before Phase B product IR VERIFIED |
| C6 today scans PEM/MAC patterns — private JWK base64 fields need canary extensions | Adversarial canary plan |

---

*Normative Phase A threat model. Implementation deferred to Phase B after Independent Review of this pack and a separate coordinator Phase B grant.*
