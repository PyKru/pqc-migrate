# Narration script — CRI / pqc-migrate product demo

Spoken text for chapters in [`chapters.md`](./chapters.md). Keep voice calm and precise. Never say “RSA is broken,” “FIPS validated,” “enterprise ready,” or “production orchestration complete.”

## Ch 0 — Cold open

Welcome to **CRI — Cryptographic Resilience Intelligence**, powered by the open-source **`pqc-migrate`** engines. CRI is the platform identity; this package remains named pqc-migrate. Today we show **executable** local labs only — not a drop-in RSA replacement, not a classical break claim, and not certification.

## Ch 1 — Problem

Classical public-key cryptography is still widely deployed. Organizations also face harvest-now, decrypt-later risk. CRI’s intended loop is: see inventory, interpret research, judge exposure, decide migration posture, prove evidence, reassess. Only parts of that loop are implemented for synthetic labs on tip.

## Ch 2 — Install

We clone the repository, run `npm ci`, and confirm `pqc-migrate 0.1.0`. Discovery and reports stay on this machine unless we copy output files.

## Ch 3 — Discover

On the synthetic sample estate we run discover. Tip expects on the order of nineteen assets with sixteen RSA signals. This is a fixture estate — not a claim of complete enterprise or cloud discovery.

## Ch 4 — Assess and plan

Assess produces prioritization scores and first-seventy-two-hour actions. Scores are aids, not security guarantees. Plan shows hybrid-to-post-quantum sequencing and custody honesty: SoftHSM is a software fixture, not hardware, and automatic production certificate replace stays false.

## Ch 5 — Report

We write a local HTML report with `--out`. Nothing is uploaded by default.

## Ch 6 — Certificates vertical

Next, the certificates filesystem collector on the discovery lab. We get directly observed X.509 assets with collection source kind `filesystem_x509` and an optional shared provenance overlay whose source kind is `automated_harness`. Those two fields must not be confused. Provenance does not mean certification, and inventory custody receipts remain the gate for confirmed exposure decisions.

## Ch 7 — CBOM

Export a CycloneDX one-point-six CBOM with `--path`, then validate with `--file`. Tip expects a successful validate with an empty issues list.

## Ch 8 — Migration readiness

`demo:migration-readiness` should show twenty-six of twenty-six on tip, including an assurance bind marked verification true. Limitations travel: local single-operation bind is not fleet orchestration, and P-zero-point-one containment is pass-with-limitations only.

## Ch 9 — Assurance

`demo:migration-assurance` walks five fail-closed steps: bound evidence, provider outage refuse, weaker classical downgrade refuse, process-crash rollback, and independent re-verify. Process-crash tests are not power-loss certification. HMAC trust is not third-party attestation.

## Ch 10 — Authz and tests

Migration simulate stays dry-run. Execute without authorize is refused. Containment tests: nineteen of nineteen. Full suite on tip packaging: eleven hundred eighty-six passed, three skipped — re-run before you cite.

## Ch 11 — Close

CRI-00 remains an external hold. Enterprise readiness is not claimed. SoftHSM is not a physical HSM; mocks are not live cloud; KATs are not FIPS. This demo packaging is not a self-approved independent review. Reproduce locally with the walkthrough docs, then decide next steps with your own authority.
