# Emergency CVR lab — Anthropic announcement exercise

**SYNTHETIC / SECONDARY-REPORTING EXERCISE.** This pack models organizational response to a *possible* post-quantum cryptanalysis announcement. It does **not** claim Anthropic has broken any specific deployed algorithm.

## Grounding facts (public reporting)

- Reuters: Anthropic preparing an announcement concerning post-quantum encryption security; exact finding / exploitability not established by Reuters.
- Reuters sources: issue **not** related to RSA-2048 — do not treat online RSA-2048 claims as the confirmed subject.
- Anthropic’s earlier published work targeted **HAWK** (PQ signature candidate) and reduced-round AES; Anthropic said those results did not require production-system changes.
- CIRG formation is independent review infrastructure — **not** proof a deployed algorithm is broken.

## What this exercise proves about the platform

Given uncertain disclosure materials, the platform can:

1. Ingest and preserve sources with timestamps/digests.
2. Refuse to elevate secondary news into verified claims.
3. Keep RSA-2048 out of confirmed scope unless explicitly targeted.
4. Distinguish **KEM / key-establishment** vs **signature** response strategies (never universal hybrid).
5. Map estate inventory (including PQ assets) with uncertainty-preserving exposure states.
6. Emit authorize-gated migration intents with recovery notes.
7. Reassess after the response plan — without promoting INV-CUST or E2E assurance verdicts.

## Assurance boundaries (must remain visible)

| Boundary | Status |
|---|---|
| INV-CUST | Store IR **`PASS_WITH_LIMITATIONS`** (`6a09229` / `c25e660`; tip disposition `docs/assurance/inventory-custody/independent-review.md`; L-INV-CUST-IR retained; not A1/enterprise complete) |
| E2E exposure-decision | `VERIFIED_WITH_LIMITATIONS` |
