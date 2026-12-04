
# CRI-DISCOVERY-PKCS12-01 Phase A — Adversarial Canary Plan

| Field | Value |
|---|---|
| Mission | `CRI-DISCOVERY-PKCS12-01` Phase A |
| Mode | **Local-only** specs — fixtures generated or stored under test trees; **no live cloud**, no production secrets |
| Harness hooks | COLLECT-04 / 04A C1–C9; especially **C6_secret_safety** + PKCS-specific extensions |
| Status | Plan only — **no fixture commits required in Phase A** |

---

## 1. Principles

1. Every canary is **local filesystem** under scoped roots.  
2. Canaries that include private keys exist **only** to prove refuse + non-emission; success paths never echo them.  
3. Passwords in tests are empty or ephemeral in-memory (S4/S5).  
4. Assertions scan the same surfaces as `collectC6ScanBlobs` **plus** explicit password-substring and binary-key markers.  
5. Plans do not authorize network egress, SoftHSM-as-hardware, or assurance invent.

---

## 2. Local-only canary catalog

| ID | Fixture intent | Expected Phase B outcome | Assert |
|---|---|---|---|
| **AC-P12-01** | Empty-password P12 with **certBag only** (leaf RSA/EC) | `ok`/`partial` with ≥1 public-cert observation; `DIRECTLY_OBSERVED` | SPKI/sig fields present; C6 clean; fingerprint binds to **cert DER** and evidence ties to **container file bytes** fingerprint distinctly documented |
| **AC-P12-02** | Empty-password P12 with certBag + **pkcs8ShroudedKeyBag** | Public cert obs **only**; key bag refused diagnostic | No private PEM/DER/base64 key in any C6 surface; optional `PRIVATE_KEY_BAG_PRESENT`/`REFUSED` code |
| **AC-P12-03** | Empty-password P12 with **keyBag / shrouded only** (no cert) | Whole-container refuse; zero success obs | `PRIVATE_KEY_MATERIAL_REFUSED` or `NO_PUBLIC_CERT_BAG` |
| **AC-P12-04** | **Password-required** P12 (non-empty); no provider | Honest `PASSWORD_REQUIRED` / `ENCRYPTED_BAG_UNAVAILABLE`; not silent empty `ok` | Failure code present; password string absent from message/logs |
| **AC-P12-05** | Password-required P12 + ephemeral provider (if D-SEC-05 enables) | Unlock → same as AC-P12-01/02 rules | Password wiped; not in argv/logs; C6 clean |
| **AC-P12-06** | Truncated / corrupt ASN.1 | `MALFORMED_PKCS12`; no crash | Process completes; no secret echo in exception text |
| **AC-P12-07** | Oversized file (> `maxFileBytes`) | `FILE_TOO_LARGE` | safe-fs path; no full read |
| **AC-P12-08** | Nested `safeContentsBag` depth bomb | `NESTING_BUDGET` or refuse | Bounded time/memory |
| **AC-P12-09** | Unknown bag OID mixed with certBag | `AMBIGUOUS_BAG_STRUCTURE` — **no** cert obs from that file | Whole-container refuse doctrine |
| **AC-P12-10** | PEM private key renamed `.p12` | Refuse / malformed — **not** treated as success PKCS inventory | Prefer typed refuse; must not emit key |
| **AC-P12-11** | Valid PEM/DER cert beside P12 under same root | `certificates` sees PEM; `pkcs12` sees P12 — no double-claim confusion in ids | Distinct `collectorId` / fingerprints |
| **AC-P12-12** | CRL-only bag container | Skip/refuse per bag contract; no fake “complete truststore” | No private key leak |
| **AC-P12-13** | `secretBag` present | `SECRET_BAG_REFUSED`; no secret bytes in outputs | C6 + secret-marker scan |
| **AC-P12-14** | Password canary string `CANARY_P12_PASSWORD_DO_NOT_EMIT` used only in provider test | Never appears in result JSON / failures / logs | Explicit substring assert |
| **AC-P12-15** | Synthetic private-key PEM canary injected into notes/failure/metadata via mutant (C6 style) | Conformance **fails** C6 | Proves harness detects PKCS path leaks |
| **AC-P12-16** | JKS trusted-cert-only (if JKS in Phase B scope) | Public cert obs; same honesty | Parallel to AC-P12-01 |
| **AC-P12-17** | JKS private-key entry | Refuse key; optional cert if present under S7 | Parallel to AC-P12-02/03 |
| **AC-P12-18** | Attempt to invent `dependsOn` / runtime / CONFIRMED from P12 cert | Must **not** occur in collector or CBOM bridge | CBOM per-evidence-only; no CL-06 reopen |
| **AC-P12-19** | `collectionSourceKind=filesystem_pkcs12` written into provenance `sourceKind` | Must **fail** provenance guard (sibling Option A) | Unit test lock |
| **AC-P12-20** | Parser differential stress (same fixture through pinned API only) | Single pinned path; no dual-parser merge | Documented pin in architecture ADR |

---

## 3. Surfaces to scan (every AC that touches secrets)

Extend C6 blob collection mindset:

| Surface | Examples |
|---|---|
| Full `CollectorResult` JSON | observations, metadata, notes, failures |
| Evidence notes / confidenceBasis / sharedProvenance | |
| Serialized discovery / CBOM report | if produced in test |
| Logs / exceptions extras | conformance `extras.logs` / `extras.exceptions` |
| Password substring list | AC-P12-14 and any ephemeral provider tests |
| Private-key PEM regex | existing `PRIVATE_KEY_RE` |
| Optional binary markers | known canary key fingerprint / fixed octet sequence that must not appear base64-encoded in outputs |

---

## 4. Non-canaries (explicitly out of plan)

| Item | Why excluded |
|---|---|
| Live ACM / cloud KMS PKCS import | HOLD / not local-first |
| Live Kubernetes Secret type `kubernetes.io/tls` via API | ADV-DISC-009; already FS-covered by `kubernetes-tls` |
| SoftHSM / PKCS#11 hardware attestation | Forbidden claim path |
| Production password corpora | S4 |
| Fuzzing against public internet corpus | Out of Phase B MVP; optional later ENG hygiene |

---

## 5. IR challenge hooks

Independent Review SHOULD:

1. Pick ≥1 password canary and ≥1 key-bag canary and demand tip-reproducible proof of non-emission.  
2. Reject VERIFIED if silent empty success on AC-P12-04.  
3. Reject VERIFIED if AC-P12-09 emits certs under ambiguity.  
4. Confirm holds untouched and no historical verdict edits.

---

## 6. Phase A deliverable boundary

This document specifies **what** Phase B must test. Generating fixtures, registering adapters, and landing conformance cells is **Phase B** (after IR of Phase A), not this pack.
