# Source-code discovery accuracy review

**Code:** `discovery/collectors/source-code.ts`, `discovery/collectors/dependencies.ts`  
**Finding:** ADV-DISC-003, ADV-DISC-006

## Supported languages (actual)

| Claim surface | Reality |
|---------------|---------|
| `.ts/.tsx/.js/.jsx/.mjs/.cjs/.py/.go/.java` | **Regex whole-file match only** — not AST, not call-graph |
| “API discovery” | Pattern list (~8 rules) |
| Line/column | **Not recorded** |
| Test vs prod separation | **None** (only skips `node_modules`, `.git`, `dist`) |

Documentation must not imply multi-language SAST.

## Labeled mini-corpus (review-only, `/tmp/disc-review-corpus`)

| Fixture | Label (expected) | Actual | Class |
|---------|------------------|--------|-------|
| `active/sign.ts` `createSign("RSA-SHA256")` | Active-use / PARSED_FROM_SOURCE | RSA finding, priority 65 | **TP** |
| `comments/note.py` `# ECDSA P-256 mentioned only` | Comment-only / no active use | ECDSA finding, priority 65, QUANTUM_VULNERABLE | **FP** |
| `comments/note.ts` RSA in `//` comment | Comment-only | No RSA hit (pattern needs API shape) | **TN** |
| `comments/string.ts` algorithm in string | String-only | No hit (escaping) | **TN** (fragile) |
| `deps-only/package.json` `jsonwebtoken` | Dependency INFERRED | **No finding** (collector only reads root manifests) | **FN** |

### Metrics (this corpus only — not production accuracy)

- Source pattern detections: TP=1, FP=1 → **Precision ≈ 0.50**
- Active-use recall (1 labeled active): **Recall = 1.0** on that single case
- Nested dependency recall: **0** in this probe
- Corpus size: **5** fixtures — insufficient for production claims

## False-positive example (reproduced)

Python comment `# ECDSA P-256` matched `/ecdsa|ECDSA|P-256|P-384/i` → emitted as migration-relevant quantum-vulnerable asset with the **same priority band** as real `createSign` usage.

## False-negative / blind spots

- Nested `package.json` not scanned.
- Alias imports, wrappers, dynamic import, reflection: unsupported.
- Dead code / tests not distinguished.
- Comments and docs not stripped before match.

## Traceability

Evidence includes file path, content fingerprint (first 64KB), method `static-pattern`, kind `PARSED_FROM_SOURCE`, confidence **0.55** hardcoded — **no line number**.

## Area verdict

**Useful as a weak hint generator; not trustworthy usage inventory.** Hardening should demote comment/string matches, add line evidence, and declare potential-use explicitly — or move to minimal AST for TS/JS only.
