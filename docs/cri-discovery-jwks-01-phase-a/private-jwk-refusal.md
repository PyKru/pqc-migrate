# CRI-DISCOVERY-JWKS-01 Phase A — Private JWK Refusal Contract

| Field | Value |
|---|---|
| Mission | `CRI-DISCOVERY-JWKS-01` Phase A |
| Status | **Normative** for any Phase B JWKS discovery work |
| Baseline tip | `38ee7e3e571949b3af1753741b2d7e54b3cb3055` |
| Precedents | `ssh` / `kubernetes-tls` / `pkcs12` private-key refuse; COLLECT-04A **C6** secret-safety harness |

---

## 1. Private-field catalog (refuse emit)

Any of the following present on a JWK object → that member is **private-bearing** (or secret-bearing):

| `kty` / context | Forbidden emit fields |
|---|---|
| RSA | `d`, `p`, `q`, `dp`, `dq`, `qi`, `oth` (and nested `oth` private params) |
| EC | `d` |
| OKP | `d` |
| oct | `k` (and the member as a whole under default IR-O1) |
| Any | PEM/DER private-key strings smuggled into extension fields, notes, or `x5c` entries that are not certificates |

**Rule:** Prefer classify-then-refuse. Never “parse everything then redact in the serializer” as the only control — redaction-last is a leak class under exceptions/partial dumps.

---

## 2. Eight rules (J1–J8)

### J1 — Never emit private JWK bytes

Private / secret JWK field values (raw, base64url, hex, JSON-reencoded) **MUST NOT** appear in:

- observations / assets / metadata / notes / classificationReasons  
- evidence rows / sharedProvenance overlays / CBOM properties  
- `CollectorFailure` message or structured fields  
- serialized reports, logs, exceptions, stack traces retained by the product  

Public parameters per `public-jwk-observation-contract.md` **may** appear.

### J2 — No private material in logs

Private field values and canary secrets MUST NOT be written to logger output, `console.*`, diagnostic sinks, or CI capture. Failure messages use stable codes only (e.g. `PRIVATE_JWK_REFUSED`).

### J3 — No secrets on CLI / process surfaces

Private JWK material MUST NOT be passed as argv flags, query strings, or other process-list-visible channels. No “dump keyset” debug CLI in product defaults.

### J4 — No recoverable private keys in committed fixtures

Repository fixtures and conformance corpora MUST NOT contain production private JWKs.

Allowed:

- Public-only JWKS fixtures  
- Synthetic private JWKs generated in-memory for refuse canaries and wiped before assertion dumps  
- Fixed canary private field substrings used only to prove non-emission (see adversarial plan)

### J5 — Mixed public/private keysets

| Condition | Required outcome |
|---|---|
| Crisp classification: some members public-only, some private-bearing | **Partial public extract allowed** — emit public observations for public-only members; record `PRIVATE_JWK_REFUSED` (count / `kid` if safe) **without** private field values |
| Only private / secret members | **Whole-file refuse** — zero success observations; `PRIVATE_JWK_MATERIAL_REFUSED` / `NO_PUBLIC_JWK` |
| Ambiguous member (unknown fields that may be private; parser cannot prove public-only) | **Whole-file refuse** — `AMBIGUOUS_JWK_STRUCTURE` — do not emit partial public obs from that file |
| `oct` members present | Default: refuse those members (and whole-file if IR-O1 chooses strict); never emit `k` |

**Rule of thumb:** Prefer partial public extract when classification is crisp; refuse the whole file when classification is ambiguous. Never “best-effort dump all keys then filter.”

### J6 — Zero-retention

After each file attempt, Phase B MUST release:

- buffers holding private field values (never copy out if refuse-on-classify wins first; if a library forces full-object parse, drop private keys immediately and do not retain on observations)  
- large raw file buffers beyond safe-fs bounds  

No on-disk scratch files for private JWKs. No secret caches across runs.

### J7 — Safe diagnostics

Diagnostics MAY include:

- stable failure `code`  
- scoped `sourcePath`  
- counts of public vs refused members  
- `kid` values of refused members **only if** `kid` is non-secret metadata (still bounded)  
- content fingerprint of **file bytes** as read  
- public JWK thumbprints after successful public extract  

Diagnostics MUST NOT include:

- values of `d` / CRT / `k` / private extension payloads  
- full dumps of refused JWK objects  
- exception messages that echo library output containing private fields  

### J8 — C6 alignment

Phase B MUST:

1. Register JWKS collector under existing C1–C9 conformance, including **C6_secret_safety**.  
2. Extend canaries beyond PEM regex to private JWK base64url markers (`d`, `p`, `q`, `k`, canary substrings).  
3. Fail IR if any canary appears on scanned surfaces.

---

## 3. Mixed-keyset decision tree

```
parse JWKS within budgets
  → classify each keys[] member
      → private-bearing? → refuse member (no emit)
      → oct/secret? → refuse member (default)
      → ambiguous? → mark file AMBIGUOUS
      → public-only? → candidate emit
  → if file AMBIGUOUS → whole-file refuse (zero public emit)
  → else emit public candidates + aggregate PRIVATE_JWK_REFUSED diagnostics
  → if zero public candidates → whole-file refuse / NO_PUBLIC_JWK
```

---

## 4. Explicit non-goals

- Private-key export / backup / rotation features  
- “Secure enclave” or FIPS claims for the parser  
- Inventing runtime assurance from successful public extract  
- Using discovery to mint or replace IdP keys  

---

*Private JWK refusal contract. Bounds: `bounded-json-policy.md`. Network: `no-network-egress-contract.md`.*
