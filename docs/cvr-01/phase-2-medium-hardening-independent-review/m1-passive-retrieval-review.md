# M1 Review

**Disposition:** Closed under documented contract.

Probes M1-V1/V2/V3 PASS. Substitution yields `SUBSTITUTED` and `evidenceTrusted=false` on inspect. `getCase` remains metadata-only and may still show persisted `stale=false` until `revalidateAndPersistEvidenceStaleness` — this is an intentional contract, not a silent trust upgrade.
