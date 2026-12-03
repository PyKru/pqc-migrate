# CRI-COLLECT-04 — Phase E mutation test report

Defects are injected via **doubles** (`discovery/conformance/doubles.ts`). Production collectors are **not** modified for mutation cases.

## Results

| Defect id | Targeted check | Harness outcome |
|---|---|---|
| `provenance_swap` | C2 | **FAIL** (as required) — `provenance.sourceKind` illegally set to `filesystem_x509` |
| `confidence_inflation` | C5 | **FAIL** — confidence `0.999` > band ceiling `0.95` |
| `state_promotion` | C4 | **FAIL** — tls-config profile rejects `DIRECTLY_OBSERVED` |
| `unstable_ids` | C1 | **FAIL** — two collects yield different observationIds |
| `fingerprint_mismatch` | C3 | **FAIL** — evidence fp ≠ independent file-bytes digest (certificates profile) |
| `fingerprint_mismatch` (passive-network profile) | C3 | **FAIL** — forged valid 64-hex ≠ independent sha256 of fixture `ssl.jsonl` bytes (B1) |
| `key_leak` | C6 | **FAIL** — private-key PEM in notes |
| `incomplete_as_complete` | C9 | **FAIL** — `status: failed` + `code: OK` |
| `duplicates` | C8 | **FAIL** — duplicate observationIds in one collect |
| `budget_bypass` | C7 | **FAIL** — observations with no bound/partial signal on oversized probe |

Baseline double (`defect: none`) passes C2/C5/C6 for the certificates profile.

## Command

```bash
npm run test:discovery:conformance
```

Mutation cases live in `tests/unit/discovery-engine/conformance/mutation-doubles.test.ts`.

**COLLECT-04A:** original 9 defect classes + passive forged-fp proof preserved; added k8s empty-C3 fail, C6 multi-surface canaries, and silent zero-obs C7 fail. Full suite count: see `docs/cri-collect-04a/test-results.md`.
