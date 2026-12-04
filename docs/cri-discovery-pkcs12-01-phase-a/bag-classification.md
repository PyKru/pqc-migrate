
# CRI-DISCOVERY-PKCS12-01 Phase A — Bag Handling Contract

| Field | Value |
|---|---|
| Mission | `CRI-DISCOVERY-PKCS12-01` Phase A |
| Normative refs | RFC 7292 (PKCS #12); sibling refuse patterns in `ssh` / `kubernetes-tls` |
| Default posture | **Refuse private-key-bearing or ambiguous**; extract **public cert bags only** when unambiguous |

---

## 1. Classification table (PKCS#12 SafeBag)

| Bag / content | Detect | Phase B action | Failure / status code (illustrative) | Emit observations? |
|---|---|---|---|---|
| **certBag** | Bag OID / unambiguous cert safeBag | Parse X.509; emit public-cert metadata (subject SPKI, sig alg, fingerprints, notBefore/After as available) | `MALFORMED_CERT` if DER fails | **Yes** (public only) |
| **pkcs8ShroudedKeyBag** | Shrouded key bag OID | **Refuse decode/inventory** of key material; may note presence | `PRIVATE_KEY_BAG_REFUSED` | **No** key obs; public certs from sibling certBags still allowed (S7) |
| **keyBag** (unencrypted) | Key bag OID | **Refuse** immediately — highest severity class | `PRIVATE_KEY_BAG_REFUSED` | **No** |
| **crlBag** | CRL bag OID | **Out of MVP** — skip; do not invent CRL inventory product | `CRL_BAG_SKIPPED` (optional diagnostic) | **No** (unless IR expands) |
| **secretBag** | Secret bag OID | **Refuse** (treat as secret-bearing) | `SECRET_BAG_REFUSED` | **No** |
| **safeContentsBag** (nested) | Nested safeContents | Enter only within **nesting depth budget**; re-classify children | `NESTING_BUDGET` / `AMBIGUOUS_BAG_STRUCTURE` | Only if child certBags clear |
| **unknown / unrecognized OID** | Anything else | **Whole-container refuse** (IR-O5 / Phase B gate) — do not emit cert observations from that file | `UNKNOWN_BAG_REFUSED` / `AMBIGUOUS_BAG_STRUCTURE` | **No** — never partial cert emit when any unknown bag is present |

### Mixed-container policy (cert + key)

1. Classify all top-level bags within budgets.  
2. If any bag is **unknown** and policy cannot prove it is non-key → **stop public extract** for that file (`AMBIGUOUS_BAG_STRUCTURE`) — do not emit partial certs from an untrusted parse.  
3. If all bags are recognized and include certBag + key/shroudedKey → emit **cert observations only**; record key-bag presence via safe diagnostic (S8), never key bytes.  
4. If only key/secret bags → refuse; zero success observations.

### Encrypted AuthSafe / passworded MAC

| State | Action |
|---|---|
| Empty password unlocks | Proceed with bag classification |
| Password required and unavailable | Do **not** invent empty inventory success; emit `PASSWORD_REQUIRED` |
| Password available via ephemeral provider (if enabled) | Unlock → classify → wipe secret (S5/S6); still refuse key bags (S1) |
| MAC verify failure | `INTEGRITY_CHECK_FAILED` — do not trust bag contents |

---

## 2. JKS / truststore alignment

JKS is not PKCS#12 ASN.1, but **secret-safety intent is identical**:

| Entry kind | Action |
|---|---|
| Trusted certificate entry | Public-cert extract (same observation honesty as certBag) |
| Private key entry (encrypted or not) | **Refuse** key material; optional presence diagnostic |
| Secret key entry | **Refuse** |
| Unparseable / ambiguous | Whole-store refuse |

**Open for IR (D-ARCH-JKS):** implement JKS in the same Phase B collector module vs PKCS#12-only MVP + follow-on. Contract does **not** allow a weaker JKS path.

---

## 3. Candidate file recognition (non-parser)

Phase B candidate heuristics (contract-level):

- Extensions: `.p12`, `.pfx` (PKCS#12); `.jks`, `.keystore` (JKS — if in scope)  
- Optional content sniff: PKCS#12 / JKS magic — **must not** treat PEM private keys as candidates (leave to existing refuse collectors)  
- Skip `node_modules`, `.git`, `private/` directory names (sibling walk rules)  
- Symlinks refused via safe-fs  
- Oversized → `FILE_TOO_LARGE`

**Name-heuristic hazard (tip-documented):** `certificates` may attempt paths containing `"cert"` and yield `MALFORMED_CERT` for a misnamed `.p12`. That is **not** PKCS#12 support. Phase B MUST claim PKCS inventory only via the PKCS collector path.

---

## 4. Ambiguity doctrine

> If the collector cannot prove a bag is public-certificate material without decoding private-key or secret content, it **MUST refuse** rather than guess.

Parser differentials (Node vs openssl vs third-party) that disagree on bag class are treated as **ambiguous** until the product pins one path (see architecture-decision.md).

---

## 5. Non-claims

- Bag refuse ≠ proof the estate has no keys elsewhere  
- Public cert from P12 ≠ that key is unused or rotated  
- Skipping CRL/secret bags ≠ complete truststore audit product  
- No assurance elevation from successful certBag parse  
