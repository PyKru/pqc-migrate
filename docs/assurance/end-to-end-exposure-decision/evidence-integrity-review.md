# Evidence integrity review (PASS-ADV-15 connection)

## Scope separation

PASS-ADV-15 / artifact integrity is an **independent** assurance track from SEM-01/SEM-02.  
A matching digest proves **consistency with the recorded SHA-256**, not sensor authenticity, completeness, or scientific validity.

## Verified capabilities

| Outcome | Verified |
|---------|----------|
| INTACT | Yes |
| MISSING | Yes |
| MODIFIED | Yes |
| TRUNCATED | Yes (when byte length shrinks) |
| SUBSTITUTED | Yes (when length differs non-shrink) |
| CLI `discovery passive verify` | Implemented |
| Manifest at ingest | `artifactManifest` on ingest result |

Implementation: `discovery/collectors/passive-network/integrity.ts` (commit `e1ae54d` lineage).

## Material limitation (High)

**Integrity verification is opt-in.** `runDiscovery` / intelligence matching do **not** require a successful re-hash before producing inventory or exposure decisions.

E2E-02 result: mutation is **detected** by verify APIs, but a subsequent import of the mutated file proceeds as a new trusted ingest without an automatic gate. Decisions based on a previously verified manifest are not automatically invalidated when the file later changes unless the operator re-runs verify.

### Does not prove

- Who created the artifact  
- Sensor trustworthiness  
- Telemetry completeness  
- Absence of pre-ingest compromise  
- TOCTOU safety between verify and a later consume unless verify is re-run at consume time  

## Required remediation proposal

Gate “trusted passive inventory” exports on `allIntact` (or emit explicit `integrityStatus` on assets and refuse `CONFIRMED_AFFECTED` when integrity is unknown/failed for that evidence). Document operator responsibility for verify-before-decide.
