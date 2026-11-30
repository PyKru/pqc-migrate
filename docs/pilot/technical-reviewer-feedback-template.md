# Technical reviewer feedback template

**Product:** PQC Migrate `0.1.0`  
**Evidence package path / bundle sha256:**  
**Reviewer:**  
**Date (UTC):**  

## Scope reviewed

- [ ] Evidence package integrity (`evidence verify`)
- [ ] CBOM export (`cbom.json` / CycloneDX 1.6)
- [ ] Assessment findings & maturity
- [ ] Migration plan / sequencing
- [ ] Provider capability snapshot (simulated vs verified)
- [ ] Known limitations

## Findings

| ID | Severity | Observation | Reproducible? | Requested change |
|----|----------|-------------|---------------|------------------|
| R1 | | | Y/N | |

## Honesty checks

| Check | Pass? | Notes |
|-------|-------|-------|
| No private keys/credentials in package | | |
| SoftHSM not described as hardware HSM | | |
| cloud-kms-mock not described as live cloud | | |
| OQS detection not described as FIPS | | |
| Unsupported/incomplete adapter fields visible | | |

## Verdict

- [ ] Accept for design-partner pilot continuation  
- [ ] Accept with follow-ups  
- [ ] Reject — blocking issues above  

**Narrative (optional):**
