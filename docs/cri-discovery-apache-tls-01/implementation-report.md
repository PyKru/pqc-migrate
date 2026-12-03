# CRI-DISCOVERY-APACHE-TLS-01 — Implementation report

| Field | Value |
|---|---|
| Mission | CRI-DISCOVERY-APACHE-TLS-01 (K3-04) |
| Baseline tip | `8b8e7482c7a6f59b7400e778fb5a72355ec5ab12` |
| PR / branch tip | [#66](https://cursor.com/codebase/krutik-shah/pqc-migrate/pull/66) head on `cursor/discovery-apache-tls-01-100b` (see Worker handoff for exact SHA) |
| Collector id | `apache-tls` |
| Pattern | Sibling of `tls-config` (COLLECT-03); Option A provenance |
| IR slot | `independent-review.md` reserved for `bc-82ed3448` |

## Code touchpoints

| Area | Path |
|---|---|
| Collector | `discovery/collectors/apache-tls.ts` |
| Provenance SoT | `capabilities/discovery/apache-tls-provenance.ts` |
| Confidence | `capabilities/discovery/confidence.ts` (`apache-tls` → `tls-config-declared`) |
| Registry | `capabilities/discovery/orchestrator.ts` `REGISTRY` |
| Default include | `capabilities/discovery/scope.ts` `defaultCollectors` |
| Conformance | `discovery/conformance/matrix.ts`, `adapters/registry.ts`, `adapters/fixtures.ts`, `run.ts`, `inventory.ts` |
| Lab fixtures | `examples/discovery-lab/apache-tls/` |
| Adversarial corpus | `tests/security/corpus/apache-tls/` |
| Unit tests | `tests/unit/discovery-engine/apache-tls-discovery-01.test.ts` |

## Contracts honored

- `PARSED_FROM_CONFIGURATION` only  
- Path refs never opened; private-key PEM refused  
- Bounded Include graph; shell/env refused  
- `collectionSourceKind=filesystem_apache_tls` ≠ provenance `sourceKind`  
- CBOM per-evidence-only; no dependsOn from path refs; CL-06 closed  
- No Model A/B merge; holds untouched  

## Residuals (honest)

- Exotic Apache expression language / runtime env expansion beyond refuse rules  
- `mod_ssl` features outside the mission-closed directive set  
- Include budget / glob caps may yield partial inventory on huge split configs  
- Config ≠ negotiated ≠ runtime (unchanged honesty)

## K3-04 disposition

COLLECT-03 `known-limitations.md` K3-04 marked **Closed by CRI-DISCOVERY-APACHE-TLS-01** via sibling collector (nginx/HAProxy vertical boundary preserved).
