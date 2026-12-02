# INV-CUST — Independent Review Tip Disposition

**Purpose:** Tip-facing honesty record that INV-CUST-IR closed the inventory-custody handoff (JSON-only DIGFORGE / REPOINT-DIG) with limitations.  
**This document is not** unqualified PASS, enterprise readiness, production custody, CRI-00 disposition, A1 complete, or self-approval of the tip honesty land.

| Field | Value |
|---|---|
| Review task | `INV-CUST-IR` |
| Store IR (authoritative verdict) | Project store `internal/inv-cust-independent-review.md` |
| Verdict | **`PASS_WITH_LIMITATIONS`** |
| Reviewed tip (IR) | `origin/main` @ `1c4012e6296fad99dc9568f6850b989e98015e0d` |
| Implementation commit (ancestor) | `6a09229` |
| Docs SHA pin | `c25e660` |
| Pack | `docs/assurance/inventory-custody/` |
| Package | `0.1.0` |
| Tip honesty land | Docs/register sync only — implementer **NOT APPROVED** / no self-approval of IR |

---

## What was independently closed

| Criterion | Disposition |
|---|---|
| Separate track from closed TB-REV-02-R2 | **Met** |
| JSON-only DIGFORGE without receipt fail-closed | **Closed** |
| JSON-only REPOINT-DIG without receipt fail-closed | **Closed** |
| Mint hashes artifact bytes; no caller-supplied authoritative digest | **Closed** |
| Forged MAC / wrong-digest / JSON import / path mismatch fail-closed | **Closed** |
| Positive path with valid mint + intact bytes → CONFIRMED | **Closed** |
| Same-privilege process-local mint limitation stated | **Retained** (documented) |
| No production readiness / certification claim | **Met** |
| ASSURANCE-BOUNDARY / gated tracks not weakened | **Met** |

Suite evidence recorded by IR at reviewed tip: unit INV-CUST **6/6**; R2 **PASS 12**; R3 **PASS 11** (incl. `R3-INV-CUST-DIGFORGE`); R1 **PASS 24 / PARTIAL 1**; `npm test` **694 passed / 3 skipped**.

---

## Retained limitations (must travel with any INV-CUST citation)

| ID | Severity | Why retained |
|---|---|---|
| **L-INV-CUST-IR-01** | Limitation | Attacker who can call mint (or discovery ingest) **and** write files can attest those files. Closes serialized/imported JSON forgery without the process key — not OS same-user compromise of the minting process. |
| **L-INV-CUST-IR-02** | Limitation | Cross-process / cross-host receipt import needs a shared `PQC_INVENTORY_CUSTODY_KEY`; ephemeral keys do not survive restart. Attribution is process-key custody, not multi-tenant identity. |
| **L-INV-CUST-IR-03** | Limitation | Passive origin signals remain inventory fields (fail-closed when forged); not a separate cryptographic authenticity channel. |
| **L-INV-CUST-IR-04** | Limitation | NAT/LB TB-REV-04 Medium (`REV-ID-03` PARTIAL) unchanged — outside INV-CUST scope. |
| **L-INV-CUST-IR-05** | Note | Reassess rematch can scientifically downgrade CONFIRMED→POTENTIALLY even when custody `trusted=true`. Distinct from DIGFORGE. |

---

## Explicit non-claims

- Not unqualified PASS on inventory custody.
- Not production readiness, certification, enterprise custody, or multi-tenant identity attribution.
- Does **not** invent CRI-00 owners or nonzero `ACCEPTED_RISK`.
- Does **not** claim A1 custody, hybrid assurance, or cryptographic agility **complete**.
- Does **not** reopen TB-REV-02-R2 or rewrite historical Round-1/2/3 TB-REV verdict markdown.
- Does **not** authorize Phase 3 org disposition, BENCH, continuous ingest, or scale product expansion.
- Tip honesty land is **NOT APPROVED** — assign Independent Reviewer for SoD of this docs sync before treating tip language as sealed.
