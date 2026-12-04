
# CRI-DISCOVERY-PKCS12-01 Phase A — Threat Model

| Field | Value |
|---|---|
| Mission | `CRI-DISCOVERY-PKCS12-01` Phase A |
| Mode | Contract-only — **no parser / collector / registry code** |
| Baseline tip | `8c4da17c518862109bf7fb9b1f5e3b2e0b90d301` |
| Recorded | 2026-12-03T23:59Z (UTC) |
| Scope | Local filesystem PKCS#12 (`.p12`/`.pfx`) public-certificate extract; JKS under same secret contract (impl sequencing open for IR) |
| Authority | Normative for Phase B. Does **not** self-VERIFIED. |

---

## 1. Assets to protect

| Asset | Why it matters |
|---|---|
| Private key material inside PKCS#12 / JKS containers | Direct compromise of TLS/signing identity; harvest-now / long-lived custody risk |
| Container passwords / MAC keys / PBE secrets | Enable offline decryption of shrouded key bags and integrity bypass |
| Decrypted intermediate buffers | Transient plaintext of keys or secrets during parse |
| Operator environment (logs, CI artifacts, crash dumps, CLI argv) | Secondary exfil channel even when inventory “looks clean” |
| Discovery inventory honesty | False negatives (silent skip) and false positives (claimed public extract that never happened) both poison PQC ranking |

## 2. Trust boundary

```
┌─────────────────────────────────────────────────────────────┐
│ Operator host (local-first)                                 │
│  scoped filesystemRoots → safe-fs (no symlink follow,       │
│  maxFileBytes, path-in-scope) → PKCS#12 collector (Phase B) │
│                                                             │
│  MUST NOT: emit key bytes · persist passwords · open live   │
│  cloud/K8s · invent runtime/dependsOn · mutate certs/keys   │
└─────────────────────────────────────────────────────────────┘
         │ observations + failures (public cert metadata only)
         ▼
   Model B inventory → CBOM bridge (per-evidence-only)
```

Sibling precedents (path refs / public-only extract — **not** PKCS proof):

- `apache-tls` / `tls-config` — declared key **path strings only**, never opened
- `kubernetes-tls` — `tls.crt` public material only; refuse `tls.key` / private PEM
- `ssh` — refuse private-key markers
- C6 harness — scan observation/failure/report/log/exception surfaces for PEM / custody-MAC leaks

## 3. Adversaries & attack classes

| ID | Adversary / scenario | Goal |
|---|---|---|
| ADV-P12-01 | Malicious or hostile `.p12`/`.pfx` under scoped roots | Crash collector, OOM, infinite parse, differential behavior vs OpenSSL/Node |
| ADV-P12-02 | Encrypted / password-required AuthSafe or shrouded key bag | Coerce password into logs/CLI/fixtures; force silent empty “success” |
| ADV-P12-03 | KeyBag / pkcs8ShroudedKeyBag present (alone or with certs) | Leak key bytes into notes, metadata, CBOM, exceptions, C6 surfaces |
| ADV-P12-04 | CertBag + key bag mixed container | Trick partial extract into also serializing key material “for completeness” |
| ADV-P12-05 | Nested `safeContentsBag` / recursive SafeBags | Depth bomb; ambiguous classification → accidental key decode |
| ADV-P12-06 | Oversized / zip-bomb-like ASN.1 | Exhaust memory/CPU past `maxFileBytes` or post-decode expansion |
| ADV-P12-07 | Malformed / truncated / BER-vs-DER tricks | Parser crash or inconsistent refuse vs extract |
| ADV-P12-08 | Password leakage channels | argv, env dump, log lines, failure.message, fixture commits, stack traces |
| ADV-P12-09 | Parser differential (Node `crypto` vs openssl vs third-party) | Different bag classification → one path extracts keys while another “refuses” |
| ADV-P12-10 | Operator / CI overclaim | Treat Phase A docs or empty-password extract as FIPS/hardware/assurance expansion |

## 4. Threat → mitigation map (contract-level)

| Threat | Required Phase B behavior (locked by this pack) |
|---|---|
| Malicious P12 | Bounded read via `safe-fs`; hard caps on file size, bag count, nesting depth, decode expansion; fail `MALFORMED_PKCS12` / `PARSE_BUDGET` — never crash the process |
| Encrypted / password | Default: empty-password attempt only. Missing password → honest `PASSWORD_REQUIRED` / `ENCRYPTED_BAG_UNAVAILABLE` **partial/failed**, never silent `ok` with zero observations implying “no crypto” |
| Key bags | Classify → **refuse decode/inventory** of private-key-bearing bags; emit failure code, not key metadata |
| Cert bags | Public X.509 extract only when bag is unambiguously `certBag` and cert DER parses as X.509 without private-key PEM markers |
| Nested SafeContents | Depth budget; on ambiguity → **whole-container refuse** (`AMBIGUOUS_BAG_STRUCTURE`) |
| Oversized | Pre-read `maxFileBytes`; post-decode byte budget; `FILE_TOO_LARGE` / `DECODE_TOO_LARGE` |
| Malformed ASN.1 | Catch/translate parser errors into typed failures; no raw exception strings that embed buffer hex of secrets |
| Password leakage | Secret-safety rules S1–S8; C6 + PKCS-specific canaries |
| Parser differentials | Pin **one** vetted parse path for product; adversarial fixtures must assert refuse/extract parity against that pin; no dual-parser “best effort” |
| Overclaim | Non-claims §6; IR must reject FIPS/hardware/runtime/assurance invent |

## 5. Abuse cases (operator-facing)

1. **“Discovery found my P12 so it must have my key.”** — False if contract holds; inventory may list public cert only or refuse entirely.
2. **“No observations means no PKCS#12 crypto.”** — False; empty roots, password walls, and refuses are incomplete discovery (FN honesty).
3. **“CI printed the password in the failure.”** — Forbidden; diagnostics are code + safe path + bag-class labels only.
4. **“Fixture uses production password.”** — Forbidden; local canaries use empty password or ephemeral in-memory secrets wiped after the test.

## 6. Non-claims (locked)

- Phase A is **not** independent review VERIFIED.
- No claim of FIPS-validated PKCS#12 processing or hardware HSM/PKCS#11 inventory (SoftHSM ≠ hardware).
- Public-cert extract ≠ runtime use ≠ negotiated TLS ≠ INV-CUST CONFIRMED.
- `collectionSourceKind` ≠ provenance `sourceKind`.
- No live cloud / live K8s API; ADV-DISC-009 HOLD unchanged.
- No cert/key replacement or production mutate.
- No Model A/B merge; CL-06 remains CLOSED.
- No historical assurance verdict rewrite; CRI-00 / Phase 3 / BENCH holds unchanged.
- JKS covered by the **same secret-safety intent**; shipping JKS in the same Phase B PR vs follow-on is an open IR/architecture decision — not authorization to weaken PKCS#12 rules.

## 7. Residual risks accepted into Phase B design

| Residual | Disposition |
|---|---|
| Empty-password containers remain decryptable by any local reader | Inherent to artifact; discovery does not add protection — it must not worsen exposure |
| Hostile ASN.1 may still DoS within budgets | Mitigate with budgets + process isolation norms already used by collectors; document as limitation |
| Password provider (if enabled) increases operator foot-gun surface | Default off; ephemeral wipe; IR-gated |
| C6 today scans PEM/MAC patterns — PKCS binary key blobs need canary extensions | Adversarial canary plan § PKCS-specific markers |

---

*Normative Phase A threat model. Implementation deferred to Phase B after Independent Review of this pack.*
