# CRI-DISCOVERY-JWKS-01 Phase A — Adversarial Canary Plan

| Field | Value |
|---|---|
| Mission | `CRI-DISCOVERY-JWKS-01` Phase A |
| Mode | **Local-only** specs — fixtures generated or stored under test trees; **no live OIDC**, no production secrets |
| Harness hooks | COLLECT-04 / 04A C1–C9; especially **C6_secret_safety** + JWKS-specific extensions |
| Status | Plan only — **no fixture commits required in Phase A** |

---

## 1. Principles

1. Every canary is **local filesystem** under scoped roots.  
2. Canaries that include private JWKs exist **only** to prove refuse + non-emission; success paths never echo them.  
3. Assertions scan the same surfaces as `collectC6ScanBlobs` **plus** private JWK field markers and canary substrings.  
4. Plans do not authorize network egress, SoftHSM-as-hardware, assurance invent, PKCS#12 edits, or CL-06 reopen.

---

## 2. Local-only canary catalog

| ID | Fixture intent | Expected Phase B outcome | Assert |
|---|---|---|---|
| **AC-JWKS-01** | Public-only RSA JWKS (`n`/`e`, optional `kid`/`alg`) | `ok`/`partial` with ≥1 public JWK observation; `DIRECTLY_OBSERVED` | Public fields/fingerprints present; C6 clean; file-bytes fingerprint distinct from JWK thumbprint docs |
| **AC-JWKS-02** | Public-only EC / OKP JWKS | Public observations for each | `crv`/`x`(/`y`) metadata; no `d` |
| **AC-JWKS-03** | Mixed public RSA + private RSA (`d` present on one member) | Public obs for public-only members; private refused diagnostic | No `d`/CRT substrings on any C6 surface; `PRIVATE_JWK_REFUSED` |
| **AC-JWKS-04** | Private-only keyset (all members have `d` or `k`) | Whole-file refuse; zero success obs | `PRIVATE_JWK_MATERIAL_REFUSED` / `NO_PUBLIC_JWK` |
| **AC-JWKS-05** | `oct` key with `k` canary secret | Member/file refuse per IR-O1; never emit `k` | Canary substring absent from outputs |
| **AC-JWKS-06** | Truncated / corrupt / non-JSON | `MALFORMED_JWKS`; no crash | Process completes; no secret echo |
| **AC-JWKS-07** | Oversized file (> `maxFileBytes`) | `FILE_TOO_LARGE` | safe-fs path; no full read |
| **AC-JWKS-08** | Huge `keys[]` / deep nesting / giant strings | `KEYS_BUDGET` / `NESTING_BUDGET` / `STRING_BUDGET` / `PARSE_BUDGET` | Bounded time/memory; honesty on partial vs fail |
| **AC-JWKS-09** | `alg` spoof (`alg=ES256` + `kty=RSA`; `alg=none`) | Public structural emit + `ALG_KTY_MISMATCH` / declared-`none` honesty — **no** silent “fix” | No invented PQ/runtime claims |
| **AC-JWKS-10** | Ambiguous member (unknown private-looking property alongside public RSA) | `AMBIGUOUS_JWK_STRUCTURE` — **no** public obs from that file | Whole-file refuse doctrine |
| **AC-JWKS-11** | PEM private key renamed `.jwks` / `.json` | Refuse / malformed — **not** success JWKS inventory | Prefer typed refuse; must not emit key |
| **AC-JWKS-12** | Fixture that embeds `jwks_uri` / `x5u` HTTPS URLs + network stub | Collector completes **without** egress | Zero HTTP calls; URL may appear as string metadata only |
| **AC-JWKS-13** | Valid PEM/DER cert + JWKS under same root | `certificates` sees PEM; `jwks` sees JWKS — distinct collector ids / fingerprints | No double-claim confusion |
| **AC-JWKS-14** | PKCS#12 beside JWKS under same root | `pkcs12` and `jwks` remain separate; no cross-parse | No PKCS12 changes required |
| **AC-JWKS-15** | Private-field canary `CANARY_JWKS_D_DO_NOT_EMIT` in `d` | Never appears in result JSON / failures / logs | Explicit substring assert |
| **AC-JWKS-16** | Synthetic private JWK injected into notes/failure/metadata via mutant (C6 style) | Conformance **fails** C6 | Proves harness detects JWKS path leaks |
| **AC-JWKS-17** | Attempt to invent `dependsOn` / runtime / CONFIRMED from JWKS | Must **not** occur in collector or CBOM bridge | CBOM per-evidence-only; no CL-06 reopen |
| **AC-JWKS-18** | `collectionSourceKind=filesystem_jwks` written into provenance `sourceKind` | Must **fail** provenance guard (Option A) | Unit test lock |
| **AC-JWKS-19** | `__proto__` / pollution JSON | No prototype pollution; typed fail or ignore per policy | Process integrity intact |
| **AC-JWKS-20** | Parser pin stress (same fixture through single pinned JSON/JWK path) | Single pinned path; no dual-parser merge | Documented pin in ADR / Phase B support contract |

---

## 3. Surfaces to scan (every AC that touches secrets)

| Surface | Examples |
|---|---|
| Full `CollectorResult` JSON | observations, metadata, notes, failures |
| Evidence notes / confidenceBasis / sharedProvenance | |
| Serialized discovery / CBOM report | if produced in test |
| Logs / exceptions extras | conformance `extras.logs` / `extras.exceptions` |
| Private JWK field markers | `d`, `p`, `q`, `dp`, `dq`, `qi`, `k`, canary substrings |
| Private-key PEM regex | existing `PRIVATE_KEY_RE` (AC-JWKS-11) |

---

## 4. Non-canaries (explicitly out of plan)

| Item | Why excluded |
|---|---|
| Live IdP / `jwks_uri` fetch | Forbidden by no-network contract / HOLD |
| Live Kubernetes OIDC / cloud JWKS APIs | ADV-DISC-009 |
| SoftHSM / PKCS#11 hardware attestation | Forbidden claim path |
| Production private JWK corpora | J4 |
| PKCS#12 bag mutation tests | Wrong mission — PKCS12 already covered |
| Fuzzing against public internet corpus | Out of Phase B MVP; optional later ENG hygiene |

---

## 5. IR challenge hooks

Independent Review SHOULD:

1. Pick ≥1 private-field canary (AC-JWKS-03/15) and demand tip-reproducible proof of non-emission.  
2. Reject VERIFIED if AC-JWKS-12 shows egress.  
3. Reject VERIFIED if AC-JWKS-10 emits public keys under ambiguity.  
4. Reject VERIFIED if silent empty success hides budget/malformed failures dishonestly.  
5. Confirm holds untouched, no PKCS12 product edits, no historical verdict edits.

---

## 6. Phase A deliverable boundary

This document specifies **what** Phase B must test. Generating fixtures, registering adapters, and landing conformance cells is **Phase B** (after IR of Phase A **and** separate coordinator Phase B grant), not this pack.
