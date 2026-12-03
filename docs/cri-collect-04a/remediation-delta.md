# CRI-COLLECT-04A — Remediation delta (R2–R5 + C6)

Maps COLLECT-04 IR human-review register items to landed fixes. Does **not** duplicate the COLLECT-04 matrix/register; see `docs/cri-collect-04/` for baseline.

| Id | Prior residual (COLLECT-04 IR) | 04A disposition |
|---|---|---|
| **R1** | `tls-endpoint` live probe correctness | **EXTERNAL** — unchanged; shape-double + `NO_TARGETS` only; no live TLS |
| **R2** | C1 blanket exempt while shape-double is deterministic | **Closed** — C1 exemption removed; C1 evaluated on deterministic shape-double; unstable double fails C1 |
| **R3** | `kubernetes-tls` dormant no-obs C3 exemption | **Closed** — exemption removed; positive fixture binds independent Secret file bytes; empty evidence fails C3; no private keys; no live cluster claims |
| **R4** | source/ssh/deps silent `FILE_TOO_LARGE`; C7 zero-obs escape | **Closed** — collectors emit `FILE_TOO_LARGE` partial; C7 requires that code+status+message; silent zero-obs fails; incomplete ≠ complete |
| **R5** | Disposable fixture PEM / temp lifecycle | **Closed (lifecycle)** — try/finally cleanup; safe tmp prefix only; cleanup failures visible on report (`cleanupError` fails run). Lab PEM remain refuse/canary-only (C6) |
| **C6** | Secret surface coverage | **Expanded** — metadata, failures, classificationReasons, serialized reports, logs, exceptions; synthetic canaries fail |

## Evidence pointers

| Residual | Code / test |
|---|---|
| R2 | `discovery/conformance/adapters/registry.ts` (no C1 exemption); harness test “evaluates C1…”; “unstable shape-double fails C1” |
| R3 | kubernetes-tls `exemptions: []`; mutation “fails C3 when … no evidence”; positive offline-live C3 file-bytes |
| R4 | `discovery/collectors/{source-code,ssh,dependencies}.ts`; `checkC7ResourceSafety`; mutation silent zero-obs |
| R5 | `discovery/conformance/run.ts` `assertSafeTempRoot` + finally cleanup |
| C6 | `collectC6ScanBlobs` / `checkC6SecretSafety`; `c6LeakCanary` surfaces |

## Preserved

- All **9** original mutation defect classes still fail as required
- Passive-network forged fingerprint rejection (B1) preserved
- No new collector; no production registry mutation
- R1 remains out of scope for this harness

## Explicit non-claims

No `CONTINUOUS_INGESTION_READY`, certification, SoftHSM-as-hardware, live K8s/cloud/TLS verification, or historical verdict/evidence meaning changes.
