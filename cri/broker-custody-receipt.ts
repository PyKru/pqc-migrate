/**
 * Compatibility re-export (CRI-TRANSFORM-01-B21).
 *
 * SoT moved to `capabilities/ri/broker-custody-receipt.ts`. This path remains
 * for existing importers; do not add new logic here.
 */
export type { BrokerCustodyReceiptParts } from "../capabilities/ri/broker-custody-receipt";
export {
  BROKER_CUSTODY_DIGEST_NOTE_RE,
  BROKER_CUSTODY_ISSUED_AT_NOTE_RE,
  BROKER_CUSTODY_RECEIPT_NOTE_RE,
  issueBrokerCustodyReceipt,
  verifyBrokerCustodyReceipt,
  extractBrokerEvidenceId,
  extractBrokerCustodyReceiptParts,
  sourceHasLiveBrokerVerifiedCustody,
} from "../capabilities/ri/broker-custody-receipt";
