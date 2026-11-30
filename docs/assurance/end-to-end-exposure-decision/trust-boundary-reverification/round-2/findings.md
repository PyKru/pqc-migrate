# Round 2 findings

## Remediations confirmed against original Round-1 High bypasses

| Finding | Tip `e4b48a8` behavior | Status |
|---|---|---|
| TB-REV-01 forged INTACT rows | Re-hash; status ignored | **Closed** |
| TB-REV-02 passive marker strip | Match telemetry class still gates | **Closed** (for marker strip) |
| TB-REV-03 `requireSubjectBinding: false` | Refused | **Closed** |

## New / deepened findings

### TB-REV-02-R2 — High — Match classification rewrite bypasses integrity

- **Stages:** observation matching → exposure assessment  
- **Repro:** `R2-TB02-MATCHREWRITE` in Round-2 probe  
- **Impact:** Caller supplies `InventoryMatch.observationKind: "DIRECTLY_OBSERVED"` (and matching asset labels) for data that originated as passive telemetry → integrity not required → **CONFIRMED_AFFECTED** without re-hash  
- **Relation to Round-1 TB-REV-02:** Marker stripping fixed; **match/serialized classification is still caller-authoritative at `assessExposures`**  
- **Remediation direction (not implemented here):** Sticky provenance from ingest that assess cannot silently upgrade; or refuse decisive states when provenance is absent/ambiguous; or bind match class to authenticated discovery receipts

### TB-REV-02-R2b — Medium/Partial — UNKNOWN classification drops integrity gate

- **Repro:** `R2-TB02-CLASSSTRIP`  
- **Impact:** Integrity requirement becomes false; state softens to `POTENTIALLY_AFFECTED` (not CONFIRMED). Control removal without decisive upgrade — still a provenance stickiness gap.

### Inventory digest / path custody — Medium/Partial

- **Repro:** `R2-TB01-DIGFORGE`, `R2-TB02-REPOINT-DIG`  
- **Impact:** Same-privilege rewrite of inventory digest (and optionally path) makes authoritative re-hash “succeed” against attacker-chosen bytes  
- **Boundary:** Expected if inventory is inside the trust boundary; must not be confused with forged INTACT **labels**

### TB-REV-01 consumption limitation — documented

- Assess re-hash closes stale snapshot **labels**.  
- Post-assess path mutation does not rewrite the returned object; downstream re-open without re-assess is out of gate scope.

### TB-REV-04 — Medium — NAT/LB same-SNI merge

- Unchanged PARTIAL; see `nat-lb-identity.md`.

## Explicit non-claims

- No production readiness, FIPS, or certification claim.  
- Round-2 does not upgrade Round-1 historical verdict text.  
- 351/351 is non-regression evidence, not trust-boundary proof.
