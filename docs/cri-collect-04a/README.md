# CRI-COLLECT-04A — Conformance harness hardening

Closes COLLECT-04 human-review residuals **R2–R5** and expands **C6** secret scanning. **No new collector.** Live `tls-endpoint` correctness remains **EXTERNAL (R1)**.

| Field | Value |
|---|---|
| Task | CRI-COLLECT-04A / CRCR-69 |
| Baseline tip | `cec26d4` (`origin/main`; PEM-armor fix) |
| Implementer tip | PR #57 head (`cursor/cri-collect-04a-harness-ff07`) |
| Ancestor check | `d283b8a` (COLLECT-04 IR tip) **is** ancestor of `cec26d4` |
| PR | https://cursor.com/codebase/krutik-shah/pqc-migrate/pull/57 |
| Harness | `discovery/conformance/` |
| Tests | `tests/unit/discovery-engine/conformance/` |
| Command | `npm run test:discovery:conformance` |
| Independent review | `independent-review.md` — **reserved for IR** (`bc-82ed3448`) |

## Documents

| File | Role |
|---|---|
| [remediation-delta.md](./remediation-delta.md) | R2–R5 + C6 evidence vs COLLECT-04 IR register |
| [test-results.md](./test-results.md) | Gate counts and commands |
| `independent-review.md` | IR only — do not author in implementer PR |

## Holds preserved

CRI-00 · Phase 3 · BENCH-03/04 · no live API / cluster / TLS probe claims · R1 stays EXTERNAL · no `CONTINUOUS_INGESTION_READY` / certification / SoftHSM-as-hardware · no new collector · no semantics/verdict changes beyond honesty for oversized `FILE_TOO_LARGE` reporting.
