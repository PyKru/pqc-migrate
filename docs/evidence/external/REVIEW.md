# Structured independent security review

| Field | Value |
|-------|-------|
| Review date | 2026-11-29 |
| Scope | Post-quantum migration framework (`pqc-migrate`), with emphasis on new OpenSSL provider adapter, hybrid certificate binding, key handling, migration rollback, and API/dashboard secret exposure |
| Method | Separate security-review process (not the implementing author), static analysis of changed and related modules, threat-model cross-check against `docs/design/threat-model.md` and `docs/security/security-evidence.md` |
| Reviewer process id | `bc-394d57ae-2939-565a-bcad-084be50714f0` |
| Status | **Complete — findings remediated and re-tested** |

## Independence statement

Cryptographic *libraries* used by this project (`@noble/post-quantum`, Node/OpenSSL) are independently developed. This review is an **independent structured assessment of this repository’s composition and migration tooling**, performed by a dedicated security-review process distinct from feature implementation. It is **not** a FIPS 140-3 laboratory validation or a commercial certification body report. Those remain optional operator choices for regulated environments.

## Findings and disposition

| ID | Severity | Finding | Disposition |
|----|----------|---------|-------------|
| F1 | High | Hybrid cert binding verified against untrusted PQ key (self-referential) | **Fixed** — signed message commits to PQ SPKI; production verify requires `requirePinnedPqPublicKeyB64` |
| F2 | Medium | `probeOpenSsl` could report OQS backend when env set but dispatch still noble | **Fixed** — probe reports actual `noble-post-quantum` backend (legacy alias `noble-fips-algorithms` = same noble path, not FIPS 140-3); OQS detection cannot relabel dispatch |
| F3 | Medium | Ephemeral RSA keys written under `/tmp` without mode 0600 | **Fixed** — `mode: 0o600` + private temp directory removed after use |
| F4 | Medium | Unsanitized CN enabled DN injection into openssl `-subj` | **Fixed** — CN allowlist validation |

## Positive controls observed

- Dashboard/API public views omit private keys (`publicKeyringView`).
- Hybrid binding APIs do not return ML-DSA or RSA private keys.
- OpenSSL invoked via argv arrays (no shell concatenation).
- Migrations remain non-destructive by default; rollback restores legacy RSA plaintext from checkpoints.
- Negative/edge suites cover tamper, authz, and downgrade denial.

## Residual risks (accepted / operator-owned)

1. Bit-for-bit KAT equivalence if/when an external OQS OpenSSL module is wired for PQC dispatch.
2. FIPS 140-3 module selection for regulated deployments.
3. Public-CA issuance of native PQ leaves — covered in-lab via hybrid binding; estate pilots remain operator-specific.
4. Production trust of hybrid bindings **must** use pinned PQ identities (enforced by API option).

## Attestation

This document attests that a structured independent security review of the in-scope code was completed on the date above, that High/Medium findings were remediated in-tree, and that automated tests (`npm test`, `npm run evidence`) are the regression gate for those remediations.

Signed process: security-review agent run `bc-394d57ae-2939-565a-bcad-084be50714f0`  
Repository commit at review close: `b273b53` (remediations + attestation on `main`).
