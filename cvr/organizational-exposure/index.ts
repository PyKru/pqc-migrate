/**
 * Compatibility re-export barrel (CRI-TRANSFORM-01-B70).
 *
 * SoT moved to `capabilities/assurance/organizational-exposure/`. This path
 * remains for existing importers; do not add new logic here. Directory extract
 * of organizational asset matching only — not a mass move; does not weaken
 * evidence isolation / identity / auth, rewrite verdicts, reopen CRI-00
 * EXTERNAL_HOLD, or invent ACCEPTED_RISK owners.
 */
export * from "../../capabilities/assurance/organizational-exposure";
