# Provider compatibility (interop lens)

**Package version:** `0.1.0`  
**Authoritative custody/provider matrix:** [`migration/provider-compatibility.md`](./migration/provider-compatibility.md) (SoT — do not contradict).

This document records **interop-facing** provider detection used by adapters and evidence packages. It does not replace the SoT matrix.

---

## Honesty states (reuse SoT vocabulary)

`IMPLEMENTED` · `UNIT-TESTED` · `SIMULATED` · `LOCAL-INTEGRATION-TESTED` · `LIVE-SERVICE-VERIFIED` · `HARDWARE-VERIFIED` · `EXTERNAL-VALIDATION-REQUIRED` · `NOT-SUPPORTED`

---

## Interop detections

| Surface | How detected | Default recommendation impact | FIPS claim |
|---------|--------------|-------------------------------|------------|
| `@noble/post-quantum` | In-process provider | Default ML-KEM / ML-DSA path | **None** (KATs ≠ FIPS) |
| OpenSSL classical | `openssl` CLI probe | Classical RSA/EC operations | **None** |
| OpenSSL OQS / PQ provider | `adapter oqs probe` → `detectOpenSslPqModule` | **None** until soak wires dispatch; cell `skipped`/`detected`/`pass` | **None** — detection ≠ certification |
| SoftHSM2 PKCS#11 | CI/lab fixture | Classical RSA sign/verify only | **None**; not hardware |
| `cloud-kms-mock` | Mock adapter | Scaffolding only (`live: false`) | **None** |
| AWS KMS live adapter | Env-configured | Not LIVE-SERVICE-VERIFIED without soak evidence | **None** |

---

## OQS rules

1. Record exact algorithm identifiers when observed.  
2. Distinguish **nist-standardized** / **experimental** / **historical-deprecated** / **unsupported** via `algorithm-classification.ts` — never from a provider name alone.  
3. Experimental and historical identifiers must **not** auto-dispatch or enter default recommendations.  
4. `claims.fipsCertified` and `fips1403ModuleValidated` are always `false` in the OQS adapter report.  
5. Detection never changes `activeExecutionBackendId` (`noble-post-quantum`).  
6. Legacy probe string `noble-fips-algorithms` is an alias for noble execution — **not** FIPS 140-3 evidence.  
7. Upstream OQS documents research/prototyping caution — reflected in adapter notes.

CLI: `npm run pqc -- adapter oqs probe`  
Boundary doc: [`providers/oqs-capability-boundary.md`](./providers/oqs-capability-boundary.md) · Future execution: [`providers/future-cryptoprovider-bundle.md`](./providers/future-cryptoprovider-bundle.md)

---

## Simulated vs verified in evidence packages

Evidence packages emit `claims.simulatedVsVerified` for:

| Key | Typical v0.1.0 value |
|-----|----------------------|
| `noble-post-quantum` | `verified` (unit/selftest) |
| `cloud-kms-mock` | `simulated` |
| `softhsm2-pkcs11` | `detected` when module present |
| `aws-kms-live` | `absent` without soak |
| `oqs-openssl-provider` | `absent` \| `detected` \| `verified` per interop cell |

Never represent simulated integrations as live.
