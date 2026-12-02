# Limitations (LIMITATIONS-DEPTH scope)

| ID | Limitation | Severity | Measurement |
|---|---|---|---|
| L-DEPTH-01 | Live cloud-KMS soak JSON absent; GATE not `0.2.0-cloud` | HIGH | **NOT_MEASURED** · **EXTERNAL** |
| L-DEPTH-02 | NIST CAVP / independent FIPS module packs absent | HIGH | **NOT_MEASURED** · **EXTERNAL** |
| L-DEPTH-03 | Org soak for runtime TLS absent; GATE not `1.0.0` | MEDIUM | **NOT_MEASURED** · **EXTERNAL** |
| L-DEPTH-PROC-01 | Implementer self-check `NOT APPROVED` — IR required | PROCESS | n/a |

## Honesty invariants retained

- Scope complete ≠ depth measured  
- Parent `L-PQC-01` / `L-HSM-02` / `L-RT-03` remain **partial**  
- Absent soak / CAVP / org soak ≠ fabricated PASS  
- SoftHSM stays software fixture  
- Deterministic KATs ≠ CAVP / FIPS 140-3  
- Dictionary metrics ≠ org soak  
