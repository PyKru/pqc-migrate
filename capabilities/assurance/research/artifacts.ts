/** Re-export artifact helpers used by research pipeline. 
 *
 * SoT after CRI-TRANSFORM-01-B74 directory extract (TX-P6-ASR multi-file).
 * Extracted from `cvr/research/` (compat re-export retained at old path).
 * Does not weaken evidence isolation / identity / auth, rewrite verdicts,
 * reopen CRI-00 EXTERNAL_HOLD, invent ACCEPTED_RISK owners, or expand Phase 3 scope.
*/
export { verifyDisclosureArtifact, contentDigestOf } from "./ingest";
export { MAX_ARTIFACT_BYTES, ALLOWED_CONTENT_TYPES, CVR_RESEARCH_PARSER_VERSION } from "./constants";
