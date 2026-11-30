# E2E-EXP-02 — Service identity reverification

## Original attack reproduction

Pre-remediation fingerprint-first formula collapses distinct endpoints (REV-BASE-02).

Against tip `79e3a1a`:

| Case | Result |
|---|---|
| REV-ID-01 shared fingerprint, different endpoints → distinct ids | **PASS** |
| REV-ID-02 certificate rotation same endpoint+env → stable service id | **PASS** |
| REV-ID-04 staging vs production | **PASS** |
| REV-ID-05 discovery shared cert → 2 services + related certificate | **PASS** |

**Verdict on original defect:** Remediation **blocks certificate-fingerprint service collapse**.

## Residual / new condition

### REV-ID-03 — NAT/LB same SNI different backends — **PARTIAL (Medium)**

Two Zeek rows with `server_name=vip.example`, different `id.resp_h`, different negotiated KEX, same cert fingerprint → **one** `tls-endpoint` asset. Conflicts are recorded (`negotiatedKeyExchange`, etc.) but services are not separated.

This is the documented endpoint-key limitation (SNI:port), not a regression of the fingerprint fix. It remains a **Medium** accuracy/identity limitation for load-balanced estates where backends differ cryptographically.
