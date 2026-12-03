/**
 * Production-grade migration assurance (v0.1.0).
 *
 * Durable operation-bound evidence, independent verification, crash injection
 * across process boundaries, provider-outage fail-closed behavior, and
 * rejection of weaker fallback algorithms — without a full orchestration platform.
 *
 * Passing the assurance / adversarial suites establishes tested properties under
 * the tested conditions — not production readiness or third-party certification.
 */
export * from "./types";
export * from "./paths";
export * from "./store";
export * from "./evidence";
export * from "./faults";
export * from "./lock";
export * from "./trust";
export * from "./commit";
export * from "./crypto-state";
export * from "./subject-binding";
export * from "./multifile-relationship";
export * from "./run";
export * from "./verify";
