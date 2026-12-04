# CRI-DISCOVERY-JWKS-01 Phase A — Bounded JSON & Resource-Exhaustion Policy

| Field | Value |
|---|---|
| Mission | `CRI-DISCOVERY-JWKS-01` Phase A |
| Status | **Normative** for Phase B JWKS discovery work |
| Baseline tip | `38ee7e3e571949b3af1753741b2d7e54b3cb3055` |
| Precedents | `safe-fs` `maxFileBytes`; PKCS#12 bag/nesting/decode budgets; sibling collectors’ walk skips |

---

## 1. Principles

1. Hostile JWKS under scoped roots is an expected input class (ADV-JWKS-01/04/05).  
2. Budgets are **hard fails** with typed codes — not best-effort truncation that silently drops keys while reporting `ok` implying completeness.  
3. Numeric caps are **required** before Phase B product IR VERIFIED; Phase A locks the **dimensions** and failure honesty (IR-O4).  
4. Bounds apply **before** and **during** parse — not only after building a full in-memory keyset.

---

## 2. Budget dimensions (must be pinned in Phase B)

| Dimension | Intent | Illustrative failure code |
|---|---|---|
| **File byte size** | Pre-read cap via safe-fs / collector max | `FILE_TOO_LARGE` |
| **UTF-8 / decode expansion** | Cap post-decode size if transcoding | `DECODE_TOO_LARGE` |
| **JSON nesting depth** | Cap object/array nesting | `NESTING_BUDGET` / `PARSE_BUDGET` |
| **`keys` array length** | Cap number of JWK members processed | `KEYS_BUDGET` |
| **Per-string length** | Cap base64url fields (`n`, `x`, `x5c` elements, etc.) | `STRING_BUDGET` |
| **Total parsed node count** | Cap JSON tokens / properties walked | `PARSE_BUDGET` |
| **Wall-time / CPU** (optional harness) | Prevent infinite loops in adversarial fixtures | `PARSE_TIMEOUT` (if implemented) |
| **Output observation count** | Cap emissions per file / per run (sibling norms) | existing collector run bounds |

**Phase A does not invent final numbers.** Phase B support contract / code MUST publish the chosen integers and keep them aligned with tests (AC-JWKS-07/08).

### Worker recommendation (non-binding until Phase B pin)

Align file cap with existing certificate/PKCS collectors’ `maxFileBytes` order of magnitude; choose conservative `keys` length (estate JWKS are typically small). IR may require tighter caps.

---

## 3. Parse posture

| Rule | Requirement |
|---|---|
| JSON only | Reject non-JSON / BOM-garbled inputs with `MALFORMED_JWKS` |
| No `eval` / no `vm` | Parse via vetted JSON API only |
| Prototype pollution | Ignore or hard-fail `__proto__` / `constructor` / `prototype` keys in objects — never merge into Object prototypes |
| Duplicate keys | Implementation-defined but **must not** enable private-field smuggling via last-key-wins surprises without tests; prefer documented behavior |
| Streaming (optional) | If used, budgets still apply; streaming is not an authorization to skip private-field classification |

---

## 4. Honesty under budget pressure

| Situation | Required outcome |
|---|---|
| File exceeds byte cap | Do not read full body; `FILE_TOO_LARGE`; zero success obs for that path |
| `keys.length` exceeds cap | `KEYS_BUDGET` — **do not** silently inventory only the first N while status implies complete success unless status is explicitly `partial`/`COMPLETED_WITH_LIMITATIONS` **and** the limitation is visible to operators |
| Nesting / string budget hit mid-parse | Stop; typed failure; no private echo in exception text |
| Process would OOM | Prefer fail typed over crash; document residual DoS-within-budget as limitation (threat model §7) |

---

## 5. Relationship to PKCS#12 budgets

PKCS#12 L2 closed numeric bag/CRL/nesting canaries on tip. JWKS budgets are a **sibling** policy for JSON — do **not** reuse PKCS ASN.1 budget knobs as if they covered JWKS. No PKCS#12 code changes are authorized by this pack.

---

## 6. Non-claims

- Meeting budgets ≠ fuzz-complete hardness proof  
- Local DoS residual within caps remains an accepted limitation unless a later grant expands isolation  
- Bounds do not authorize skipping private-JWK refusal or enabling network fetch  

---

*Bounded JSON policy. Canaries: `adversarial-canary-plan.md` AC-JWKS-06…08.*
