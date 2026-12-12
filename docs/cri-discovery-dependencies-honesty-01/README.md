# CRI-DISCOVERY-DEPENDENCIES-HONESTY-01

| Field | Value |
|---|---|
| Mission | R6 subset — dependencies collector manifest≠runtime honesty |
| Test | `npm run test:dependencies-honesty` |

Locks: `observationKind=INFERRED`, `method=manifest-parse`, shared note `DEPENDENCIES_MANIFEST_ONLY_NOTE`, metadata `manifestOnly=true` / `runtimeUseAsserted=false`.

- **L-DEPS-INVENT-SOT** — `assertDependenciesHonesty` fail-closed (soft-omit `{}`; emission-time assert).
- **L-DEPS-VOCAB-INVENT-01** — runtime invent paraphrases (`proof of runtime…` · `manifest proves runtime use` · `INFERRED upgraded to DIRECTLY_OBSERVED` · …) invent+THROW; claim-local clears.
- **L-DEPS-VOCAB-INVENT-02** — `manifest proves live (crypto) use` · `(dependency) equals runtime cryptographic use` invent+THROW.
- **L-DEPS-VOCAB-INVENT-03** — `manifest proves live runtime use` · `(dependency) equals live cryptographic use` invent+THROW.
- **L-DEPS-VOCAB-INVENT-04** — `manifest proves the live runtime use` invent+THROW.
- **L-DEPS-VOCAB-INVENT-05** — `manifest proves a live runtime use` · `package|lockfile proves the live runtime use` · `manifest proves the live runtime crypto use`.
- **L-DEPS-VOCAB-INVENT-06** — `manifest proves an live` · `manifest confirms the live` · `dependency|sbom proves the live runtime use`.
- **L-DEPS-VOCAB-INVENT-07** — `manifest shows|demonstrates|establishes|verifies` · `dependency|sbom shows|demonstrates the live` · `manifest|sbom affirms|attests the live`.
- **L-DEPS-VOCAB-INVENT-08** — `manifest documents|records|captures|reflects` · `dependency|sbom documents|records the live` · `manifest|sbom conveys|substantiates the live`.
- **L-DEPS-VOCAB-INVENT-09** — `manifest reports|describes|details|outlines` · `dependency|sbom reports|describes the live` · `manifest|sbom presents|depicts the live`.
- **L-DEPS-VOCAB-INVENT-10** — `manifest narrates|portrays|chronicles|summarizes` · `dependency|sbom narrates|portrays the live` · `manifest|sbom illustrates|recounts the live`.

Does **not** reopen JWKS/PKCS12 IR residuals or enable live collectors.
