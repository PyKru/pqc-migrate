# Development standards — PQC Migrate

## License

Apache-2.0 — see `LICENSE`.

## Secure SDLC

1. Read `SKILL.md` and `docs/design/architecture.md` before changing engines.
2. Prefer small, tested changes behind engine facades (`engines/*`).
3. Never invent cryptographic primitives; use registry + providers only.
4. Discovery remains read-only by default; mutating migration requires `--authorize YES`.
5. Never log or render private keys.
6. No silent cryptographic downgrades.
7. Update docs when behavior changes.
8. Run `npm test` (and `npm run evidence` for assurance changes).

## Cryptographic provider abstraction

Applications and engines call `getProvider(id)` — not raw libraries.
Supported: `noble-post-quantum`, `openssl-provider`, HSM/KMS adapters.

## Testing

| Suite | Path / command |
|-------|----------------|
| Unit | `tests/unit` · `npm test` |
| Negative / edge | `negative-edge*.test.ts`, `api-negative.test.ts` |
| Interop | certificate harness · `pqc-migrate certificates interop` |
| Performance | `npm run bench` |
| Evidence pack | `npm run evidence` |

## Security reporting

See `SECURITY.md`. Do not open public issues that disclose key-handling flaws.

## Dependencies

Keep dependencies minimal. Prefer platform crypto + noble. Document new deps in PRs.

## Independent review

Structured review record: `docs/evidence/external/REVIEW.md`.
Commercial FIPS lab validation is operator-selected and not claimed for the whole product.

## Releases & provenance

- Semantic version in `package.json` (Foundation: **0.1.0**).
- CI on push via `.github/workflows/ci.yml`.
- Prefer signed tags for public releases (operator/release process).
- Reproducible builds: lockfile committed (`package-lock.json`).

## Standards foundation

- NIST FIPS 203 / 204 / 205  
- See `docs/security/cryptographic-standards.md`
