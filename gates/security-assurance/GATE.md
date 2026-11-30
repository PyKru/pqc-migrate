# Gate: Independent security assurance

**Track:** 4  
**Gate id:** `security-assurance`  
**Release-blocking for platform:** **yes** (honesty / evidence integrity)  
**Command:** `npm run test:gate:security`

## Purpose

Establish evidence operators can use for production *decisions*. This gate **fails** if the project claims certification it does not have.

## Exit criteria

1. `LIMITATIONS.md` exists and names all four tracks.  
2. `docs/security/certification-readiness.md` states product is not production-certified / FIPS not claimed.  
3. `npm run evidence` / claim verifier: no required check `fail` (partials allowed).  
4. Negative/security tests included in assurance suite floor; `npm run test:fuzz` covers hybrid + PEM/DER/TLS corpus (≥ floor).  
5. No machine flag asserts `production-certified=true`.  
6. Limitations status JSON generatable via `npm run limitations:status`.

## Limitations owned

`L-SEC-01` … `L-SEC-04`

## Status

**partial** — evidence pack present; external attestation remains operator-supplied.
