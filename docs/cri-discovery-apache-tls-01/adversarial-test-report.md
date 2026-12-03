# CRI-DISCOVERY-APACHE-TLS-01 — Adversarial test report

## Commands

```bash
npx vitest run tests/unit/discovery-engine/apache-tls-discovery-01.test.ts
npx vitest run tests/unit/discovery-engine/conformance/conformance-harness.test.ts
```

## Cases locked

| Case | Expected | Status |
|---|---|---|
| Positive ssl-vhost SSL directives | Observation + path refs + flags | Covered |
| Include from `httpd.conf` → `conf.d/ssl-included.conf` | Merged SSL metadata on entry | Covered |
| `IncludeOptional` missing file | Observation retained; no `INCLUDE_MISSING` | Covered |
| Shell/env Include (`${EVIL}/…`) | `INCLUDE_REFUSED` partial | Covered (corpus) |
| Absolute out-of-scope Include | `INCLUDE_REFUSED` | Covered |
| Private-key PEM in config body | `PRIVATE_KEY_REFUSED`; no asset | Covered (runtime-assembled armor) |
| Oversized candidate | `FILE_TOO_LARGE` partial | Covered |
| Symlink candidate | Not used as `sourceReference` | Covered |
| Empty roots | `NO_FILES` ok; no complete-coverage claim | Covered |
| Provenance sourceKind conflation | Bridge throws | Covered |
| Confidence inflation | ≤ `tls-config-declared` (0.7) | Covered |
| CBOM path-ref dependsOn invention | Absent | Covered |
| Coexistence with `tls-config` | Separate discoverySources; no merge | Covered |
| Conformance C1–C9 | Adapter offline-live | Covered via harness |

## Non-claims verified

Serialized observations / CBOM must not embed private-key PEM bodies; no negotiated/runtime fields; no certification implication from provenance.
