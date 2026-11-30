# Passive TLS discovery — independent review

**Review mode:** Adversarial verification only (no production code changes).  
**Verdict:** `READY_AFTER_REMEDIATION`  
**Reviewed commit:** `482f113964c51b7158dff995f6a69e8b05138c4d`  
**Package version:** `0.1.0`  
**Node:** `v22.23.4` · **npm:** `10.9.9` · **OS:** Linux 6.12.113+ x86_64

> **Historical record.** This document preserves the independent review findings and verdict.  
> Implementation remediation for SEM-01/SEM-02 is documented in  
> [`passive-network-semantic-remediation.md`](./passive-network-semantic-remediation.md).  
> The implementation team must **not** rewrite this verdict to imply independent re-verification.

## Executive summary

Passive network discovery **does** close the allowlist blind spot for Zeek/Suricata TLS telemetry, correctly rejects ordinary NetFlow and JA3/JA4-only records as TLS crypto evidence, and correctly refuses to infer key exchange from TLS 1.3 cipher suites. The synthetic demo’s passive-only vendor appliance is reproducible.

However, independent probing found **material cryptographic-attribution defects** that must be remediated before a stronger verdict:

1. **High — `PASS-REV-ALG-01`:** Inventory `algorithm` prefers certificate public-key algorithm over selected key-exchange / hybrid group. A hybrid negotiated KEX with an RSA certificate is stored as `algorithm=rsaEncryption` / family RSA (quantum classification follows the cert, not the negotiated KEX).
2. **High/Partial — offered vs negotiated groups (`PASS-ADV-05`):** Advertised/offered groups are not modeled (dead code path). Selected classical alone does not falsely claim PQC, but offers are invisible.
3. **Medium — incomplete handshakes still create TLS assets; conflicting sensors do not populate `conflicts[]`; no post-import artifact re-hash verification.**

Conservative NetFlow / JA3 / TLS 1.3 cipher boundaries are independently verified and should be preserved during remediation.

## Baseline reproduction (Phase 0)

| Check | Reported | Independently observed |
|-------|----------|------------------------|
| Package version | 0.1.0 | **0.1.0** |
| `npm run test:passive-network` | 8/8 | **8/8** |
| `npm run test:discovery` | 28/28 | **28/28** |
| `npm run test:intelligence` | 13/13 | **13/13** |
| `npm test` | 284/284 | **284/284** |
| `npm run demo:passive-network` | success | **success** (7 correlated TLS; vendor appliance present; 2 NetFlow non-TLS) |
| CLI `discovery passive import` | success | **success** (7 passive assets) |

Working tree at review time had **unrelated** dirty files under `docs/evidence/external/` and `migration-readiness/` (not part of passive-network). Reviewed code matches commit `482f113` for discovery/intelligence sources.

## Answers to final decision questions

1. **Offered vs negotiated?** Partially — negotiated cipher/version/curve when present; **offers not retained**.
2. **TLS 1.3 cipher / KEX / signatures?** Cipher≠KEX **verified**. Signature role separation **incomplete**.
3. **NetFlow / JA3/JA4 false TLS?** **No** — independently verified.
4. **Multi-service / NAT / sensors?** SNI separation works without uid; multi-sensor provenance kept; **conflicts underspecified** on asset scalars.
5. **Traceable evidence?** Source path + artifact hash + record id present; **field-level offer provenance weak**.
6. **Hostile telemetry?** Symlink/outsize/Suricata malformed handled; Zeek bad JSONL lines often **silently dropped**.
7. **Active + intelligence integration?** Passive-only assets work; intelligence param-set conservatism **verified**; active probe behavior unchanged.
8. **Corpus accuracy %?** Mandatory probe set 20 ADV + 2 review extras: **14 PASS / 6 PARTIAL / 2 FAIL** (not a production precision claim).
9. **Verified vs assumed?** See acceptance matrix.
10. **Highest-value next milestone?** Fix algorithm/KEX/cert field separation + offered-vs-negotiated modeling; add conflict surfacing and Zeek malformed accounting; then re-verify.

## Related documents

- [`passive-network-adapter-review.md`](./passive-network-adapter-review.md)
- [`passive-network-protocol-semantics.md`](./passive-network-protocol-semantics.md) *(independent review note; distinct from implementation doc of similar name)*
- [`passive-network-identity-evidence-review.md`](./passive-network-identity-evidence-review.md)
- [`passive-network-security-review.md`](./passive-network-security-review.md)
- [`passive-network-accuracy-report.md`](./passive-network-accuracy-report.md)
- [`passive-network-acceptance-matrix.md`](./passive-network-acceptance-matrix.md)
- [`passive-network-independent-review-summary.md`](./passive-network-independent-review-summary.md)
- Probe evidence: `docs/evidence/discovery/passive-network-review/`
