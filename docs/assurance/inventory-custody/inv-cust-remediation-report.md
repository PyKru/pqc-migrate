# INV-CUST Remediation Report — Inventory Custody

**Status:** `IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION`  
**Track:** INV-CUST (inventory custody)  
**Residuals addressed:** Round-2 / Round-3 Medium DIGFORGE (`R2-TB01-DIGFORGE`) and REPOINT-DIG (`R2-TB02-REPOINT-DIG`)  
**Baseline tip before this track:** `f244f2e`  
**Implementation commit:** `6a09229`  
**Package:** `0.1.0`  
**Scope:** Inventory custody only — **not** a reopen of TB-REV-02-R2  

Historical Round-1, Round-2, and Round-3 TB-REV-02-R2 verdict documents remain intact and are **not** rewritten by this track. DIGFORGE / REPOINT-DIG were recorded as Medium **inventory-custody** residuals, separate from the closed observation-kind integrity bypass.

---

## 1. Why this track exists

Independent Round-3 closed TB-REV-02-R2 as `VERIFIED_WITH_LIMITATIONS`. The remaining Medium limitations were inventory custody:

| Residual | Threat | Class |
|---|---|---|
| DIGFORGE | Caller rewrites inventory `contentFingerprint` to match attacker-chosen on-disk bytes → re-hash “succeeds” → CONFIRMED | Inventory honesty / digest authority |
| REPOINT-DIG | Repoint `sourceReference` **and** forge digest to a substitute intact file → CONFIRMED | Same custody class |

These are not classification-waive bypasses. Path+digest binding enforcement and TOCTOU re-hash remain as previously verified. This track authenticates the inventory digest itself.

---

## 2. Objectives (assurance questions)

| # | Question | Design answer in this remediation |
|---|---|---|
| 1 | Who/what is authoritative for inventory creation and updates? | Discovery ingest mints HMAC custody receipts from **verified artifact bytes** via `createVerifiedArtifactSnapshotSync`. Callers cannot supply an authoritative digest to mint. |
| 2 | Can inventory records be substituted, replayed, or detached from evidence lineage? | JSON-forged path+digest without a valid receipt → integrity gate fails closed (UNKNOWN / untrusted). Receipt MAC binds `sourcePath` + `contentSha256` + `byteLength` + `mintedAt`. |
| 3 | Does custody survive persistence, export/import, reassessment, recovery? | Receipts travel with inventory (`inventoryCustodyReceipts` on discovery results and assess/reassess options). Import of forged receipt JSON fails MAC verify. Reassess accepts the same receipt channel. |
| 4 | Are inventory changes auditable and attributable? | Receipts are structured (`kind`, `v`, path, digest, byteLength, `mintedAt`, `mac`). Process-local key via `PQC_INVENTORY_CUSTODY_KEY` or ephemeral process key — attribution is process-key custody, not multi-tenant identity. |
| 5 | Can custody failures improperly affect exposure decisions? | Failures force `trusted=false` / non-decisive states; they cannot mint CONFIRMED. Missing or invalid receipt blocks decisive CONFIRMED/NOT_AFFECTED for bound digests. |

---

## 3. Authoritative custody model

| Property | Authoritative source |
|---|---|
| Artifact bytes / digest at mint | `createVerifiedArtifactSnapshotSync` (read + hash) |
| Binding authenticity | HMAC-SHA256 custody receipt (`pqc-migrate-inventory-custody-receipt` v1) |
| Inventory path+digest claim | Accepted for integrity **only if** a matching verified receipt is present |
| Assessment-time content | TB-REV-01 re-hash (unchanged) — still mandatory when binding exists |
| Classification / observationKind | Unchanged TB-REV-02-R2 model — cannot waive integrity |

**Invariant:** A path+digest binding that requires integrity also requires a valid mint-backed custody receipt before decisive exposure states. Forged inventory digests alone cannot authorize CONFIRMED.

---

## 4. Enforcement design

1. `discovery/inventory-custody.ts` — mint (from verified bytes), verify (timing-safe MAC), find-by-binding helpers.
2. Discovery orchestrator mints receipts for artifact-bound assets at ingest.
3. `evaluateAssetEvidenceTrust` / assess path: when an expected digest is present, require `findCustodyReceiptForBinding` + `verifyInventoryCustodyReceipt` before re-hash; fail closed on miss/invalid MAC.
4. Receipts threaded through `assessExposures`, intelligence orchestrator, and `reassessAgainstInventory`.
5. No change to TB-REV-02-R2 binding/classification logic beyond the custody gate.

---

## 5. Files and functions changed

| Path | Change |
|---|---|
| `discovery/inventory-custody.ts` | **New** — mint/verify/find receipt API |
| `discovery/orchestrator.ts` | Mint receipts at discovery ingest |
| `discovery/types.ts` | `inventoryCustodyReceipts` on run result |
| `discovery/index.ts` | Re-export custody module |
| `intelligence/evidence-trust.ts` | Custody gate before authoritative re-hash |
| `intelligence/exposure.ts` / `orchestrator.ts` / `reassess.ts` / `index.ts` | Thread receipts |
| `tests/unit/intelligence/inv-cust-inventory-custody.test.ts` | **New** DIGFORGE / REPOINT-DIG / MAC / import matrix |
| Positive path updates in TB-REV / E2E tests and Round-1/2/3 review probes | Mint receipts where CONFIRMED is expected |
| This report | Separable INV-CUST handoff |

---

## 6. Adversarial outcomes (implementation suite)

`npx vitest run tests/unit/intelligence/inv-cust-inventory-custody.test.ts` — **all passed**.

| Case | Result |
|---|---|
| DIGFORGE: forged digest+bytes, no receipt | UNKNOWN / untrusted |
| REPOINT-DIG: path+digest substitute, no receipt | UNKNOWN |
| Valid mint + intact bytes | CONFIRMED_AFFECTED |
| Mutated receipt MAC | UNKNOWN |
| Receipt for wrong digest | UNKNOWN |
| JSON-imported forged receipt | UNKNOWN |

Round-2 probe after INV-CUST: **PASS 12 / FAIL 0** (DIGFORGE / REPOINT-DIG marked closed for JSON-only forgery).  
Round-3 probe: **PASS 11 / FAIL 0** including `R3-INV-CUST-DIGFORGE`.  
Round-1 probe: **PASS 24 / FAIL 0 / PARTIAL 1** (historical PARTIAL unchanged class).

---

## 7. Positive controls

- Discovery-minted (or explicitly minted) receipt + intact bound artifact → CONFIRMED with re-hash.
- Assets without path+digest bindings remain outside the digest custody requirement (unchanged certificate-style DIRECTLY_OBSERVED path).

---

## 8. Cross-track regression (executed)

| Suite | Result |
|---|---|
| `inv-cust-inventory-custody` + TB-REV unit + e2e exposure trust | 55/55 |
| `review:e2e-trust-boundary` | PASS 24 / FAIL 0 / PARTIAL 1 |
| `review:e2e-trust-boundary-r2` | PASS 12 / FAIL 0 |
| `review:e2e-trust-boundary-r3` | PASS 11 / FAIL 0 |
| `npx tsc --noEmit` | exit 0 |
| `npm test` | **59** files, **380** tests, exit 0 |

Historical TB-REV Round-1/2/3 verdict markdown was not overwritten.

---

## 9. Known limitations (still in scope for independent review)

- **Same-privilege process-local key:** An attacker who can call `mintInventoryCustodyReceiptForArtifact` (or discovery ingest) **and** write files can attest those files. INV-CUST closes **serialized/imported JSON forgery** without the process key — not OS-level same-user compromise of the minting process.
- Key material: `PQC_INVENTORY_CUSTODY_KEY` (base64, ≥32 bytes) or ephemeral per-process key. Cross-process import of receipts requires a shared key.
- Passive origin signals remain inventory fields (fail-closed when forged); they are not a separate crypto authenticity channel.
- NAT/LB TB-REV-04 Medium unchanged.
- No production-readiness or certification claim.

---

## 10. Explicit non-scope

- **TB-REV-02-R2** remains closed under Round-3 `VERIFIED_WITH_LIMITATIONS`. This track does not reopen or re-litigate observation-kind integrity bypass.
- No broad platform feature expansion.

---

## 11. Status and independent review handoff

**Implementation commit:** `6a09229`  
**Status:** `IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION`

Independent reviewer must:

1. Treat INV-CUST as a **separate** assurance track from TB-REV-02-R2.
2. Inspect `discovery/inventory-custody.ts` and the custody gate in `intelligence/evidence-trust.ts`.
3. Reproduce DIGFORGE / REPOINT-DIG **without** a receipt — expect fail-closed.
4. Confirm mint reads/hashes bytes and does not accept caller-supplied digests as authoritative.
5. Challenge forged MAC, wrong-digest receipt, JSON import, reassessment with/without receipts.
6. State remaining same-privilege mint-authority limitation explicitly.
7. Preserve historical Round-1/2/3 TB-REV documents; record INV-CUST as its own verdict.
8. Re-run:

```bash
npx vitest run tests/unit/intelligence/inv-cust-inventory-custody.test.ts
npm run review:e2e-trust-boundary-r2
npm run review:e2e-trust-boundary-r3
npm run review:e2e-trust-boundary
npm test
```

Pack: `docs/assurance/inventory-custody/`
