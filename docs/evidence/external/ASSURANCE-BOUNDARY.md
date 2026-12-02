# Assurance boundary (canonical)

**Do not weaken this disclaimer** in consolidated reports, release notes, or assurance documents. Clear boundaries make technical claims more credible.

> This package provides locally reproducible cryptographic interoperability and execution evidence. It is not third-party certification, independent organizational attestation, or proof of FIPS 140-3 validation.

## Meaning

The evidence demonstrates that the recorded tests were executed and independently re-verified within the documented environment. It does not establish certification, regulatory approval, or an external organization's endorsement.

## Machine-readable source

**SoT (CRI-TRANSFORM-01-B02):** `shared/domain/evidence/assurance-boundary.ts` exports `ASSURANCE_BOUNDARY_DISCLAIMER`.

**Compatibility shim:** `core/interop/external/assurance-disclaimer.ts` re-exports the same symbols without changing the disclaimer text. Every consolidated assurance summary embeds this exact string.
