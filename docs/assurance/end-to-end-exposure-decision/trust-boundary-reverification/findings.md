# Independent reverification findings

## Remediations confirmed against original High attacks

| Original finding | Tip behavior | Status |
|---|---|---|
| E2E-EXP-01 integrity off trust path | Omit/mutate → no decisive state | **Fixed for original attack** |
| E2E-EXP-02 fingerprint service collapse | Distinct endpoints stay distinct | **Fixed for original attack** |
| E2E-EXP-08 / track E2E-EXP-03 unbound migration | Binding required; substitutions rejected on default verify | **Fixed for original attack** |

## New findings from bypass probing

### TB-REV-01 — High — Forged integrity rows trusted

- **Stages:** evidence integrity → exposure  
- **Repro:** REV-INT-04 in independent probe  
- **Impact:** Decisive CONFIRMED from dishonest `artifactIntegrity`  
- **Remediation:** Bind assessment to verified snapshot handles / re-hash in assess  

### TB-REV-02 — High — Passive marker stripping bypasses integrity gate

- **Stages:** observation → exposure  
- **Repro:** REV-INT-05  
- **Impact:** CONFIRMED without integrity after rewriting asset provenance fields  
- **Remediation:** Gate on match observationKind / evidence class, not only current asset labels  

### TB-REV-03 — High — `requireSubjectBinding: false` skips expected ID checks

- **Stages:** migration verification  
- **Repro:** REV-BIND-04  
- **Impact:** Verify can succeed for substituted asset when flag disabled  
- **Remediation:** Enforce expected* IDs whenever supplied; narrow or remove opt-out  

### TB-REV-04 — Medium — NAT/LB same-SNI backend merge

- **Stages:** identity  
- **Repro:** REV-ID-03  
- **Impact:** Cryptographically different backends behind one SNI collapse to one service (conflicts recorded)  
- **Remediation:** Optional richer service key / explicit ambiguous-backend state (out of original EXP-02 scope but residual)

## Explicit non-findings

- Classic path TOCTOU against verified snapshots: not demonstrated as open.
- On-disk subjectBinding rewrite defeating trust receipt: not demonstrated (REV-BIND-08 PASS).
- Implementer unit/integration suites: green; **not** used as sole evidence of security.
