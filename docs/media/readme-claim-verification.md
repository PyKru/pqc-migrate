# README claim-verification checklist

**Assessed HEAD:** `38091df` (P0.1 containment) · **Package:** `0.1.0`  
**Method:** Source + executed commands (not marketing copy)  
**Date (UTC):** 2026-11-30

Classification: **IMPLEMENTED AND TESTED** · **IMPLEMENTED, PARTIALLY TESTED** · **DEMONSTRATION ONLY** · **PLANNED** · **NOT SUPPORTED**

| Claim | Class | Evidence |
|-------|-------|----------|
| Vendor-neutral local-first discover → assess → plan | IMPLEMENTED AND TESTED | CLI + suite; synthetic estates |
| NIST ML-KEM-512/768/1024 via noble default | IMPLEMENTED AND TESTED | `@noble/post-quantum`; gates |
| NIST ML-DSA-44/65/87 via noble default | IMPLEMENTED AND TESTED | same |
| Hybrid classical + PQ workflows | IMPLEMENTED AND TESTED | `demo:migration-readiness` 22/22 |
| Silent downgrade refusal | IMPLEMENTED AND TESTED | readiness + assurance demos |
| Noble ↔ mlkem-js ML-KEM interop | IMPLEMENTED AND TESTED | external interop evidence |
| Noble ↔ mldsa-wasm ML-DSA interop | IMPLEMENTED AND TESTED | external interop evidence |
| Independent hybrid multi-provider stack | NOT SUPPORTED / PLANNED | KEM and DSA interop ≠ full hybrid provider stack |
| OpenSSL OQS PQ execution on this host | NOT SUPPORTED as demonstrated | detection ≠ execution; prior host notes |
| CycloneDX 1.6 + 1.7 CBOM export/import/validate (schema pin 1.7.2) | IMPLEMENTED AND TESTED | `docs/cbom-interoperability.md` · `docs/cbom-1.7-consumer-matrix.md` + unit tests |
| Migration assurance: evidence + independent verify | IMPLEMENTED AND TESTED | `demo:migration-assurance` 5/5; suites |
| HMAC trust receipts (store-local) | IMPLEMENTED AND TESTED | `migration/assurance/trust.ts`; p0 tests |
| Trust receipts = third-party attestation | NOT SUPPORTED | same-UID `private/` writer can replace key |
| Independent live policy verification | IMPLEMENTED AND TESTED | rejects RSA rewrite |
| Path string traversal rejection | IMPLEMENTED AND TESTED | p0 + p0-1 |
| Symlink store escape rejection | IMPLEMENTED AND TESTED | p0-1 suite; later ASSURE-P01-IR **PASS_WITH_LIMITATIONS** (see `docs/migration/p0-1-independent-reverification-disposition.md`) |
| Durable commit fail-closed parse | IMPLEMENTED AND TESTED | p0-1; later ASSURE-P01-IR **PASS_WITH_LIMITATIONS** (same disposition) |
| Process-crash rollback (child exit 77) | IMPLEMENTED AND TESTED | assurance demo + suite |
| Power-loss / OS-crash durability | NOT SUPPORTED as proven | process-crash only |
| Production orchestration / fleet mutator | PLANNED / gap | `production-orchestration-gap-analysis.md` |
| Operational readiness demo = real enterprise deploy | DEMONSTRATION ONLY | synthetic `examples/migration-demo-app` |
| SoftHSM = physical HSM | NOT SUPPORTED | honesty invariant |
| cloud-kms-mock = live cloud | NOT SUPPORTED | honesty invariant |
| FIPS 140-3 validation | NOT SUPPORTED | no validation evidence |
| RSA-2048 classically broken today | NOT SUPPORTED | HNDL / quantum risk only |
| Full suite test count | IMPLEMENTED AND TESTED | **243** at `38091df` |
| Design-partner MP4 shows assurance stack | DEMONSTRATION ONLY (estate path) | video is discover/assess/plan; assurance covered by new script/recording |

## Intentionally excluded from README marketing claims

- FIPS / Common Criteria / third-party certification language  
- “RSA cracked” or emergency obsolescence  
- OpenSSL OQS live PQ execution as a verified differentiator  
- Independent hybrid-provider interoperability as fully proven  
- Production orchestration readiness  
- Unqualified / certification-grade P0.1 closure (IR is **PASS_WITH_LIMITATIONS** only; limitations must travel)  
- Enterprise adoption headcount / fake badges  
