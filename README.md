# PQC Migrate

**Post-Quantum Cryptographic Migration Framework**

An open-source, enterprise-oriented platform that helps organizations:

1. **Protect** existing RSA-based infrastructure (inventory, assess, keep it working)
2. **Introduce** NIST post-quantum cryptography (ML-KEM / ML-DSA) that does not rely on RSA’s factorization assumptions
3. **Migrate gradually** without breaking applications, certificates, APIs, or integrations

RSA-2048 is widely deployed and **vulnerable to sufficiently capable quantum computers** (including harvest-now-decrypt-later risk for long-lived data). This project does **not** claim RSA-2048 is universally cracked today.

> This is a **migration platform**, not merely another crypto library.

## Quick start

```bash
npm install
npm run test
npm run bench
npm run evidence
npm run dev -- --port 3457
```

Open the dashboard and run **Discover**, **Phase 2–3 report**, and **Phase 4–5 enterprise**.

CLI:

```bash
npm run pqc -- discover --path ./examples/sample-estate
npm run pqc -- report --path ./examples/sample-estate
npm run pqc -- enterprise all --path ./examples/sample-estate
npm run pqc -- security assess
npm run pqc -- security evidence
npm run pqc -- certificates interop
npm run pqc -- bench
npm run pqc -- migration simulate --phase hybrid-dual
```

Definition of Done evidence: see [docs/security-evidence.md](./docs/security-evidence.md), [docs/performance.md](./docs/performance.md), and [docs/certificate-interop.md](./docs/certificate-interop.md). An external signed audit is still required before production claims.

## Repository layout

| Path | Purpose |
|------|---------|
| `core/` | Algorithm registry, providers, crypto engine, policy, compatibility |
| `migration/` | Discovery, assessment, execution, validation |
| `cli/` | `pqc-migrate` |
| `src/` | Enterprise dashboard (Next.js) — no private keys rendered |
| `docs/` | Architecture, threat model, migration & compliance notes |
| `integrations/` | TypeScript / Python / Go / Java / .NET API SDKs |
| `deployment/` | Docker, Kubernetes, Terraform packs |
| `examples/sample-estate/` | Synthetic RSA/TLS/SSH estate for demos |
| `SKILL.md` | Project skill / mission statement |

## Security principles (summary)

- No proprietary cryptographic algorithms
- Non-destructive migrations by default; explicit authorization for execute / PQ-only / key rotation
- Never automatically invalidate certificates
- No silent security downgrades
- Private keys never logged or shown in the UI

See [SECURITY.md](./SECURITY.md) and [docs/](./docs/).

## License

Apache-2.0 — see [LICENSE](./LICENSE).
