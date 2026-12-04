
# CRI-DISCOVERY-PKCS12-01 Phase A — Secret-Safety Contract

| Field | Value |
|---|---|
| Mission | `CRI-DISCOVERY-PKCS12-01` Phase A |
| Status | **Normative** for any Phase B PKCS#12 / JKS discovery work |
| Baseline tip | `8c4da17c518862109bf7fb9b1f5e3b2e0b90d301` |
| Precedents | `ssh` / `kubernetes-tls` / `tls-config` / `apache-tls` refuse paths; COLLECT-04A **C6** secret-safety harness |

---

## Eight rules (S1–S8)

### S1 — Never emit private-key bytes

Private-key material (PEM, DER, PKCS#8, raw bag octets, JKS key entries, hex/base64 encodings of the same) **MUST NOT** appear in:

- observations / assets / metadata / notes / classificationReasons  
- evidence rows / sharedProvenance overlays / CBOM properties  
- `CollectorFailure` message or structured fields  
- serialized reports, logs, exceptions, stack traces retained by the product  

Public certificate DER/PEM **may** appear only as already practiced by `certificates` / `kubernetes-tls` (parsed fields + fingerprints — not wholesale private bags).

### S2 — No passwords in logs

Passwords, PBE secrets, MAC keys, and password **hints that are the password** MUST NOT be written to logger output, `console.*`, diagnostic sinks, or CI capture. Failure messages use stable codes only (e.g. `PASSWORD_REQUIRED`).

### S3 — No passwords on CLI / process surfaces

Passwords MUST NOT be passed as argv flags, query strings, or other process-list-visible channels. Environment-variable injection of plaintext passwords for default collect is **disallowed** in product defaults (see S5 for ephemeral interface).

### S4 — No secrets in committed fixtures

Repository fixtures and conformance corpora MUST NOT contain production passwords or recoverable private keys intended for product paths.

Allowed:

- Empty-password PKCS#12 / JKS built for tests  
- Public-cert-only containers  
- Ephemeral secrets generated in-memory inside the test process and wiped before assertion dumps  
- Private-key **canary PEMs** already used by C6 doubles (synthetic, disposable) — never copied into collector success observations  

### S5 — Ephemeral secret interface (decision)

| Decision | Choice |
|---|---|
| **D-SEC-01** | **Default: empty-password-only.** Phase B collector attempts MAC/AuthSafe unlock with empty password (and platform-conventional empty equivalents only if documented). |
| **D-SEC-02** | **Optional** `Pkcs12SecretProvider` (name illustrative): async callback `(sourcePath) => Uint8Array \| undefined` supplied by the **caller**, not stored on long-lived global config. |
| **D-SEC-03** | Provider secrets are **ephemeral**: copied into a wipeable buffer, used for one file attempt, then zero-filled; never assigned onto `DiscoveryEvidence`, never stringified. |
| **D-SEC-04** | Provider absence + non-empty password required ⇒ typed failure, not crash and not silent success. |
| **D-SEC-05** | Shipping the optional provider in the first Phase B PR vs empty-password-only MVP is an **open IR item**; either way S1–S4 and S6–S8 remain mandatory. |

### S6 — Zero-retention

After each file attempt, Phase B MUST release:

- password buffers (wiped)  
- decrypted private-key intermediates (never constructed if refuse-on-classify wins first; if a library forces decrypt-to-recognize, wipe immediately and do not copy out)  
- large raw container buffers beyond what safe-fs already bounds  

No on-disk scratch files for decrypted bags. No secret caches across runs.

### S7 — Whole-container refuse vs partial public extract

| Condition | Required outcome |
|---|---|
| Unambiguous `certBag` (or JKS trusted-cert entry) accessible without decoding key entries | **Partial public extract allowed** — emit public-cert observations; record `PRIVATE_KEY_BAG_PRESENT` (or equivalent) as failure/note **without** key bytes if key bags coexist |
| Only key / shrouded-key / secret bags; no public cert recoverable | **Whole-container refuse** — no success observations; `PRIVATE_KEY_MATERIAL_REFUSED` / `NO_PUBLIC_CERT_BAG` |
| Nested / unknown / unclassifiable bags where safe separation is not assured | **Whole-container refuse** — `AMBIGUOUS_BAG_STRUCTURE` |
| Password wall blocks all SafeContents | **Honest partial/failed** — `PASSWORD_REQUIRED` / `ENCRYPTED_BAG_UNAVAILABLE`; **not** `ok` implying absence |
| CRL-only or secretBag-only | No private-key emit; CRL/secret inventory **out of Phase B MVP scope** unless IR expands — default **skip/refuse** without claiming complete truststore inventory |

**Rule of thumb:** Prefer partial public extract when classification is crisp; refuse the whole container when classification is ambiguous. Never “best-effort decode everything then filter.”

### S8 — Safe diagnostics

Diagnostics MAY include:

- stable failure `code`  
- scoped `sourcePath` (already in-scope path string)  
- bag-class labels (`certBag`, `pkcs8ShroudedKeyBag`, `unknown`, …) counts  
- content fingerprint of **ciphertext container bytes** (SHA-256 of file as read)  
- public cert fingerprints after successful public extract  

Diagnostics MUST NOT include:

- passwords, PBE params that encode the password, key bag octets  
- full hex dumps of undecoded bags by default  
- exception messages that echo library output containing secrets  

---

## C6 alignment

Phase B MUST:

1. Register PKCS#12 collector under existing C1–C9 conformance, including **C6_secret_safety**.  
2. Extend canaries beyond PEM regex where needed (base64/hex key markers, password substrings) per `adversarial-canary-plan.md`.  
3. Fail IR if any canary appears on scanned surfaces.

## Explicit non-goals

- Password vault / enterprise secret-manager integration  
- Interactive password prompts in library collect path  
- “Secure enclave” or FIPS claims for the parser  
- Inventing runtime assurance from successful public extract  
