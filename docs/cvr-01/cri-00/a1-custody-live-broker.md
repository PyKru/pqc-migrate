# N-CRCR7-A1-CUSTODY — Live Broker Verification Design

| Field | Value |
|---|---|
| Assignment | `N-CRCR7-A1-CUSTODY` (explicit grant after BENCH-02) |
| Status | **`N_CRCR7_A1_LIVE_BROKER_VERIFY_ADVANCED_NOT_COMPLETE`** |
| Cryptographic custody A1 complete | **`false`** |
| Module | `cri/a1-custody-live-broker.ts` · `cri/broker-custody-receipt.ts` |
| Machine evidence | [`docs/evidence/cri/n-crcr7-a1-custody.json`](../../evidence/cri/n-crcr7-a1-custody.json) |
| Store IR disposition | **`PASS_WITH_LIMITATIONS`** — tip record [`a1-custody-independent-review.md`](./a1-custody-independent-review.md) |
| Tip honesty land self-check | **NOT APPROVED** — docs sync only; A1 remains **ADVANCED_NOT_COMPLETE** |

## Problem this advances

After N-CRCR7-02, IR-INT-01 accepted **structured** broker markers (`evidence-broker-custody` + `brokerEvidenceId=evd-[hex32]`). Those markers could still be attached **in-process** (lab helper or `store.mutate`) **without** a live evidence-broker round-trip — so marker shape was not cryptographic custody / A1.

## Design (v1)

1. **Live round-trip** — `verifyLiveBrokerCustody` connects to `CVR_EVIDENCE_BROKER_SOCK` with `CVR_BROKER_TOKEN`, calls `getEvidenceManifest` + `verifyEvidence`.
2. **Custody receipt** — HMAC-SHA256 under the deployment token over  
   `n-crcr7-a1-custody-v1\n{evidenceId}\n{digest}\n{issuedAt}` → note `brokerCustodyReceipt=v1:<hex>`.
3. **Provenance notes** written only after live verify:  
   `brokerEvidenceId` · `brokerCustodyDigest` · `brokerCustodyIssuedAt` · `brokerCustodyReceipt`.
4. **Elevation gate** — `elevateSourceTrust(…, INTEGRITY_VERIFIED)` requires a **token-verifiable** receipt (`sourceHasLiveBrokerVerifiedCustody`) **or** `CRI_IR_INT_01_LAB_OVERRIDE=1`. Structured markers alone refuse.
5. **Preferred API** — `elevateSourceTrustWithLiveBrokerVerify` / `attachLiveBrokerVerifiedCustody`.

Lab `attachBrokerCustodyProvenanceMarkers` remains for shape tests and still requires `LAB_ONLY_NOT_CRYPTOGRAPHIC_CUSTODY`; it does **not** unlock elevation without override.

## Residual honesty (why A1 is not complete)

| Residual | Why retained |
|---|---|
| Broker token possession | Any process with `CVR_BROKER_TOKEN` can forge receipts offline |
| Same-UID broker TCB | Non-isolated deployments still share the app UID threat model |
| Production OS ACL / broker UID | Not verified in this lab advance |
| Org A1–A5 owners | Still `OWNER_UNKNOWN`; no `ACCEPTED_RISK` |
| Production verification | `productionVerified=false` on IR-INT-01 |

## Explicit non-claims

- Not A1 cryptographic custody complete  
- Not production-verified  
- Not org disposition complete  
- Not accepted risk / owners verified  
- Not self-approved  
- Does not authorize CRI-03…05 product expansion by itself  

## Tests

- `tests/unit/cri/n-crcr7-a1-custody-live-broker.test.ts`
- `npm run test:cri` (includes A1 + updated cri-00 residual locks)
