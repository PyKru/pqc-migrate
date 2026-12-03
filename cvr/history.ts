/**
 * Compatibility re-export (CRI-TRANSFORM-01-B59).
 *
 * SoT moved to `capabilities/assurance/history.ts`. This path remains for
 * existing importers; do not add new logic here. Append-only hash-chain
 * helpers only — does not weaken evidence isolation / identity / auth or
 * rewrite verdicts.
 */
export {
  historyEntryDigestPreimage,
  appendHistoryEntry,
  verifyHistoryChain,
} from "../capabilities/assurance/history";
