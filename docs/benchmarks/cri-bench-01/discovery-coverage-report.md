# Discovery Coverage Report

## NCCoE inventory themes → collector coverage

| Inventory theme | Platform coverage | Notes |
|---|---|---|
| Network protocols (TLS, etc.) | Partial | Allowlisted TLS endpoints; passive Zeek/Suricata/NetFlow (NetFlow alone ≠ TLS) |
| Certificates / chains | Yes | PEM/DER; size/symlink bounds |
| End-user / server apps & libraries | Partial | Source patterns (narrow languages); dependency manifests |
| CI/CD dependency cryptography | Partial | Manifest inference ≠ runtime proof |
| SSH configuration & public keys | Yes | Private keys refused |
| Embedded vendor cryptography | Gap | Requires vendor disclosure / CBOM import |
| HSM / TPM / hardware roots | Gap / reserved | Not demonstrated as discovery coverage |
| Cloud KMS / SaaS crypto services | Gap | Not implemented collector |
| Keys lifecycle metadata | Partial | Identity without key material |

Source: `docs/discovery/collector-support-matrix.md` (DOC) + assurance tracks (partial IV).

## Observation provenance

Implemented kinds include `DIRECTLY_OBSERVED`, `PARSED_FROM_CONFIGURATION`, `PARSED_FROM_SOURCE`, `INFERRED`, `UNKNOWN` (+ telemetry parsing). Safety rules (port 443 ≠ TLS; JA3 ≠ negotiated crypto; TLS 1.3 suite ≠ KEX) are documented and SEM-verified for KEX/group/cert separation.

## Comparison to CBOMkit-class discovery

| Aspect | Platform | CBOMkit (public DOC) |
|---|---|---|
| Primary strength | Multi-collector estate + normalize/plan | Source analysis → CBOM (Java/Python Sonar path) |
| Output | Inventory + CBOM 1.6 + assessments | CBOM 1.6 (+ 1.7 work public) |
| Headless CI scanner breadth | Narrower language set | Focused language plugins |
| Passive network | Local evidence roots | Not the core advertised path |

**No side-by-side scan of a shared corpus against CBOMkit was executed in BENCH-01 (NE).** Methodology requires acquiring a CBOMkit sample CBOM and a shared source fixture before quoting comparative detection rates.

## Estate fixtures available for future execution

`examples/sample-estate`, `pilot-estate`, `enterprise-estate`, `e2e-estate`, discovery-lab — useful for coverage expansion tests; **not** production accuracy claims.

## Coverage gaps (prioritized for measurement, not auto-implementation)

1. Live CBOMkit comparative detection on shared corpus (**NE**).  
2. Cloud/HSM collectors.  
3. Broader source-language recall/precision study.  
4. Embedded/vendor-blind crypto quantification protocol.
