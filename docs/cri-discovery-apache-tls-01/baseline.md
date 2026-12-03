# CRI-DISCOVERY-APACHE-TLS-01 — Baseline

| Field | Value |
|---|---|
| Mission | **CRI-DISCOVERY-APACHE-TLS-01** (K3-04 / BS-DISC-03 / FN-01) |
| Role | Worker (Implementer) — **not** Independent Reviewer |
| Coverage IR | `docs/cri-discovery-coverage-01/` (sustained K3-04 as next ENG) |
| IR agent (later) | `bc-82ed3448` |
| Branch base | `origin/main` |
| Confirmed tip at start | `8b8e7482c7a6f59b7400e778fb5a72355ec5ab12` |
| Tip subject | `docs(cri-discovery-coverage-01): IR VERIFIED — Apache/httpd K3-04 next ENG (#65)` |
| Prior SoT tip (coverage pack base) | `2c8592d` — superseded by `#65` merge |
| Pattern peers | `tls-config` (CRI-COLLECT-03), `kubernetes-tls` (CRI-COLLECT-02) |
| Recorded | 2026-12-03T23:20Z (UTC) |

## Problem (tip-reproducible)

On tip `8b8e748`, `tls-config` inventories **nginx** and **HAProxy** only. Apache/`httpd` SSL directives (`SSLEngine`, `SSLCertificateFile`, `SSLProtocol`, …) produce **silence** — vertical false negative FN-01 / BS-DISC-03. COLLECT-03 K3-04 listed this as **Deferred** because pilot estates skewed nginx/HAProxy, not because Apache is out of cryptographic scope.

## Authorization

| Item | Status |
|---|---|
| Coverage IR recommendation | Sustained — Apache/httpd TLS Terminator Config Coverage |
| Coordinator assignment | Granted (this mission) |
| CRI-00 / Phase 3 / BENCH | **Holds unchanged** — not required for local FS Apache config parse |
| CL-06 | **CLOSED** — out of scope; CBOM stays per-evidence-only |
| Model A/B merge | **Refused** (ADR 0002) |
| Live / cloud / prod crypto ops | **Forbidden** |
| `CONTINUOUS_INGESTION_READY` / cert claims | **Forbidden** |

## Approach (locked before coding)

**Sibling collector** `apache-tls` — mirrors `tls-config` honesty / Option A provenance / CBOM discipline. **Not** a generic multi-server config framework inside `tls-config` (preserves COLLECT-03 K3-01 nginx/HAProxy vertical boundary).

## Acceptance snapshot

1. Configuration-declared observations for listed Apache SSL directives under scoped roots; path refs only; never open private keys.  
2. Registered in `REGISTRY` + `REGISTERED_COLLECTOR_IDS` + conformance adapter.  
3. Option A provenance; `collectionSourceKind` ≠ provenance `sourceKind`.  
4. Declared-config confidence band (reuse `tls-config-declared` or peer).  
5. Fixtures + adversarial tests + operator docs.  
6. Non-claims locked; holds untouched.  
7. K3-04 disposition closed or narrowed with residuals; IR slot left blank.

## Independent review

`independent-review.md` is reserved for IR agent `bc-82ed3448` — **not authored by Worker**.
