/**
 * Independent verification of durable assurance artifacts.
 *
 * Three layers:
 * 1. Execution integrity — assumed already performed by runner (not re-executed here)
 * 2. Evidence authenticity — HMAC trust receipt under private/ + optional external pin
 * 3. Independent policy verification — live enforceNegotiation / strength checks
 *
 * Does not reuse in-memory runner state. Does not silently regenerate evidence.
 */
import { existsSync } from "node:fs";
import path from "node:path";
import { assertNoSecretLeak } from "../../core/crypto/keyring-seal";
import { publicKeyringView } from "../../core/crypto/keyring";
import {
  createDefaultPolicy,
  enforceNegotiation,
  strengthOf,
} from "../../core/policy-engine";
import { verifyCanonicalContentDigest } from "../../core/interop/external/hash";
import { verifyDurableCommit } from "./commit";
import { keyringPublicFingerprint, sha256Canonical } from "./evidence";
import {
  AssurancePathError,
  assertNotSymlink,
  assertSafeStorePath,
} from "./paths";
import {
  assertNoSecretsInExport,
  rawFileSha256,
  readCheckpoint,
  readEvidence,
  readFileNoFollow,
  readManifest,
  readPrivateKeyring,
  CorruptCheckpointError,
} from "./store";
import { verifyTrustReceipt } from "./trust";
import type {
  AssuranceOperationEvidence,
  AssuranceRunManifest,
  AssuranceStateDigests,
} from "./types";
import { PACKAGE_VERSION_PIN } from "./types";
import {
  assertVerifySubjectBinding,
  normalizeSubjectBinding,
  subjectBindingFingerprint,
} from "./subject-binding";
import {
  RELATIONSHIP_FILE,
  readMultifileRelationship,
  verifyMultifileRelationship,
} from "./multifile-relationship";

export type AssuranceVerifyOutcome =
  | "verification_true"
  | "verification_false"
  | "input_rejected";

export interface AssuranceVerifyRequest {
  storePath: string;
  expectedOperationId: string;
  expectedRunId?: string;
  maxAgeMs?: number;
  nowMs?: number;
  /**
   * Optional additional out-of-band pin (layer-2 reinforcement).
   * Trust receipt under private/ is always required.
   */
  expectedContentSha256?: string;
  expectedStateDigests?: Partial<AssuranceStateDigests>;
  bindCheckpoint?: boolean;
  /**
   * When true (default), require durable-commit.json for completed/rolled-back.
   */
  requireDurableCommit?: boolean;
  /** E2E-EXP-03 — expected assessment/asset/finding subject binding. */
  expectedAssessmentId?: string;
  expectedAssetId?: string;
  expectedFindingId?: string | null;
  expectedRecommendationId?: string;
  /**
   * @deprecated TB-REV-03 — subject binding is always mandatory.
   * Passing `false` is rejected (`input_rejected`). Omit or pass true.
   */
  requireSubjectBinding?: boolean;
  /**
   * CRI-MIGRATION-02 — when true, require relationship.json and verify it.
   * When false/omit: if relationship.json exists it is still verified when
   * `multifileMemberBytesById` is provided; missing bytes → fail closed.
   */
  requireMultifileRelationship?: boolean;
  /** Current member bytes keyed by memberId for relationship re-hash. */
  multifileMemberBytesById?: Map<string, Buffer> | Record<string, Buffer>;
}

export interface AssuranceVerifyReport {
  outcome: AssuranceVerifyOutcome;
  ok: boolean;
  detail: string;
  checks: Array<{ id: string; ok: boolean; detail: string }>;
  evidenceContentSha256?: string;
  operationId?: string;
  runId?: string;
  secretsFound: false;
}

function check(
  checks: AssuranceVerifyReport["checks"],
  id: string,
  ok: boolean,
  detail: string,
): boolean {
  checks.push({ id, ok, detail });
  return ok;
}

function fail(
  checks: AssuranceVerifyReport["checks"],
  outcome: AssuranceVerifyOutcome,
  detail: string,
  evidence?: AssuranceOperationEvidence,
): AssuranceVerifyReport {
  return {
    outcome,
    ok: false,
    detail,
    checks,
    secretsFound: false,
    evidenceContentSha256: evidence?.contentSha256,
    operationId: evidence?.operationId,
    runId: evidence?.runId,
  };
}

/**
 * Live policy verification — does not trust runner-supplied negotiationOk alone.
 */
export function independentlyVerifyPolicy(
  evidence: AssuranceOperationEvidence,
): { ok: boolean; detail: string } {
  if (evidence.policy.allowExplicitDowngrade !== false) {
    return { ok: false, detail: "allowExplicitDowngrade must be false" };
  }
  if (evidence.policy.allowSilentDowngrade !== false) {
    return { ok: false, detail: "allowSilentDowngrade must be false" };
  }
  const policy = createDefaultPolicy();
  const nego = enforceNegotiation(policy, {
    requested: evidence.policy.requestedAlgorithm,
    negotiated: evidence.policy.negotiatedAlgorithm,
    actor: "independent-verifier",
    reason: "assurance-independent-policy-check",
  });
  if (!nego.ok) {
    return { ok: false, detail: `independent negotiation reject: ${nego.error}` };
  }
  // Explicitly refuse classical RSA as negotiated KEM/strength under default min
  if (
    strengthOf(evidence.policy.negotiatedAlgorithm) <
    strengthOf(policy.minKem)
  ) {
    return {
      ok: false,
      detail: `negotiatedAlgorithm ${evidence.policy.negotiatedAlgorithm} weaker than policy minKem ${policy.minKem}`,
    };
  }
  if (/^RSA-/i.test(evidence.policy.negotiatedAlgorithm)) {
    return {
      ok: false,
      detail: `unauthorized classical RSA negotiatedAlgorithm rejected: ${evidence.policy.negotiatedAlgorithm}`,
    };
  }
  if (evidence.policy.negotiationOk !== true && evidence.status === "completed") {
    return {
      ok: false,
      detail: "completed evidence claims negotiationOk=false",
    };
  }
  // Recompute fingerprint exactly as runner policySnapshot
  const snap = {
    policyVersion: evidence.policy.policyVersion,
    allowExplicitDowngrade: false as const,
    allowSilentDowngrade: false as const,
    requestedAlgorithm: evidence.policy.requestedAlgorithm,
    negotiatedAlgorithm: evidence.policy.negotiatedAlgorithm,
    negotiationOk: evidence.policy.negotiationOk,
    fingerprint: "",
  };
  const expectedFp = sha256Canonical({
    ...snap,
    fingerprint: undefined,
    minKem: policy.minKem,
    minSignature: policy.minSignature,
  });
  if (evidence.policy.fingerprint !== expectedFp) {
    return {
      ok: false,
      detail: "policy fingerprint does not match independent recomputation",
    };
  }
  return { ok: true, detail: "independent policy verification ok" };
}

export function verifyAssuranceStore(
  request: AssuranceVerifyRequest,
): AssuranceVerifyReport {
  const checks: AssuranceVerifyReport["checks"] = [];
  let storePath: string;
  try {
    storePath = assertSafeStorePath(request.storePath);
  } catch (err) {
    return fail(
      checks,
      "input_rejected",
      err instanceof AssurancePathError
        ? `store path unsafe: ${err.reason}`
        : err instanceof Error
          ? err.message
          : String(err),
    );
  }

  if (!existsSync(path.join(storePath, "evidence.json"))) {
    return fail(checks, "input_rejected", "evidence.json missing");
  }
  if (!existsSync(path.join(storePath, "manifest.json"))) {
    return fail(checks, "input_rejected", "manifest.json missing");
  }

  let evidence: AssuranceOperationEvidence;
  let manifest: AssuranceRunManifest;
  try {
    evidence = readEvidence(storePath);
    manifest = readManifest(storePath);
  } catch (err) {
    return fail(
      checks,
      "input_rejected",
      err instanceof Error ? err.message : String(err),
    );
  }

  let evidenceText: string;
  let manifestText: string;
  try {
    assertNotSymlink(path.join(storePath, "evidence.json"), "evidence.json");
    assertNotSymlink(path.join(storePath, "manifest.json"), "manifest.json");
    evidenceText = readFileNoFollow(
      path.join(storePath, "evidence.json"),
    ).toString("utf8");
    manifestText = readFileNoFollow(
      path.join(storePath, "manifest.json"),
    ).toString("utf8");
  } catch (err) {
    return fail(
      checks,
      "verification_false",
      err instanceof Error ? err.message : String(err),
      evidence,
    );
  }
  try {
    assertNoSecretsInExport(evidenceText);
    assertNoSecretsInExport(manifestText);
    assertNoSecretLeak(evidence);
    assertNoSecretLeak(manifest);
    check(checks, "no-secrets", true, "exported evidence/manifest have no secret material");
  } catch (err) {
    check(
      checks,
      "no-secrets",
      false,
      err instanceof Error ? err.message : String(err),
    );
    return fail(checks, "verification_false", "secret material in exported evidence", evidence);
  }

  if (
    !check(
      checks,
      "operation-id",
      evidence.operationId === request.expectedOperationId,
      evidence.operationId === request.expectedOperationId
        ? `operationId bound ${evidence.operationId}`
        : `operationId mismatch`,
    )
  ) {
    return fail(checks, "input_rejected", "operationId mismatch", evidence);
  }

  if (request.expectedRunId !== undefined) {
    if (
      !check(
        checks,
        "run-id",
        evidence.runId === request.expectedRunId &&
          manifest.runId === request.expectedRunId,
        `runId ${evidence.runId}`,
      )
    ) {
      return fail(checks, "input_rejected", "runId mismatch", evidence);
    }
  }

  if (
    !check(
      checks,
      "store-path-bind",
      path.resolve(evidence.storePath) === storePath &&
        path.resolve(manifest.storePath) === storePath,
      `evidence.storePath bound to ${storePath}`,
    )
  ) {
    return fail(
      checks,
      "verification_false",
      "evidence/manifest storePath does not match verified store",
      evidence,
    );
  }

  if (
    !check(
      checks,
      "package-version",
      evidence.packageVersion === PACKAGE_VERSION_PIN &&
        manifest.packageVersion === PACKAGE_VERSION_PIN,
      `packageVersion ${evidence.packageVersion}`,
    )
  ) {
    return fail(checks, "verification_false", "package version mismatch", evidence);
  }

  if (
    !check(
      checks,
      "manifest-operation-bind",
      manifest.operationId === evidence.operationId &&
        manifest.evidenceContentSha256 === evidence.contentSha256 &&
        manifest.runId === evidence.runId,
      "manifest bound to evidence operation + run + contentSha256",
    )
  ) {
    return fail(checks, "verification_false", "manifest/evidence binding failed", evidence);
  }

  // TB-REV-03: subject binding is a mandatory security invariant — not caller-optional.
  if (request.requireSubjectBinding === false) {
    check(
      checks,
      "subject-binding-opt-out-refused",
      false,
      "requireSubjectBinding:false is not permitted; subject binding cannot be disabled",
    );
    return fail(
      checks,
      "input_rejected",
      "requireSubjectBinding:false refused — subject binding is mandatory",
      evidence,
    );
  }

  try {
    const evidenceBinding = normalizeSubjectBinding(evidence.subjectBinding);
    const manifestBinding = normalizeSubjectBinding(manifest.subjectBinding);
    if (
      !check(
        checks,
        "subject-binding-present",
        true,
        `assessment=${evidenceBinding.assessmentId} asset=${evidenceBinding.assetId}`,
      )
    ) {
      return fail(checks, "verification_false", "subject binding missing", evidence);
    }
    if (
      !check(
        checks,
        "subject-binding-manifest-match",
        subjectBindingFingerprint(evidenceBinding) ===
          subjectBindingFingerprint(manifestBinding),
        "evidence and manifest subjectBinding fingerprints match",
      )
    ) {
      return fail(
        checks,
        "verification_false",
        "evidence/manifest subjectBinding mismatch",
        evidence,
      );
    }
    const subjectCheck = assertVerifySubjectBinding({
      evidence: evidenceBinding,
      expectedAssessmentId: request.expectedAssessmentId,
      expectedAssetId: request.expectedAssetId,
      expectedFindingId: request.expectedFindingId,
      expectedRecommendationId: request.expectedRecommendationId,
    });
    if (
      !check(
        checks,
        "subject-binding-expected",
        subjectCheck.ok,
        subjectCheck.detail,
      )
    ) {
      return fail(checks, "input_rejected", subjectCheck.detail, evidence);
    }
  } catch (err) {
    check(
      checks,
      "subject-binding-present",
      false,
      err instanceof Error ? err.message : String(err),
    );
    return fail(
      checks,
      "verification_false",
      "subjectBinding required but missing or invalid on evidence/manifest",
      evidence,
    );
  }

  const canon = verifyCanonicalContentDigest(evidence);
  if (!check(checks, "content-digest", canon.ok, canon.detail)) {
    return fail(
      checks,
      "verification_false",
      "tampered or altered evidence content digest",
      evidence,
    );
  }

  // Layer 2 — authenticity via private trust receipt (rejects public-only forgery)
  const trust = verifyTrustReceipt(storePath, evidence);
  if (!check(checks, "trust-receipt", trust.ok, trust.detail)) {
    return fail(
      checks,
      "verification_false",
      `evidence authenticity failed: ${trust.detail}`,
      evidence,
    );
  }

  // Keyring public fingerprint must match private keyring (anti-substitution)
  try {
    const keyring = readPrivateKeyring(storePath);
    const fp = keyringPublicFingerprint(keyring);
    const pub = publicKeyringView(keyring);
    if (
      !check(
        checks,
        "keyring-fingerprint",
        fp === evidence.provider.keyringPublicFingerprint &&
          pub.providerId === evidence.provider.providerId &&
          keyring.id === evidence.provider.keyringId,
        "provider keyring fingerprint matches private keyring",
      )
    ) {
      return fail(
        checks,
        "verification_false",
        "provider/keyring identity mismatch vs private keyring",
        evidence,
      );
    }
  } catch (err) {
    check(
      checks,
      "keyring-fingerprint",
      false,
      err instanceof Error ? err.message : String(err),
    );
    return fail(
      checks,
      "verification_false",
      "private keyring unavailable for authenticity check",
      evidence,
    );
  }

  // Layer 3 — independent policy verification
  const policy = independentlyVerifyPolicy(evidence);
  if (!check(checks, "independent-policy", policy.ok, policy.detail)) {
    return fail(
      checks,
      "verification_false",
      `independent policy verification failed: ${policy.detail}`,
      evidence,
    );
  }

  if (request.expectedContentSha256 !== undefined) {
    if (
      !check(
        checks,
        "pinned-content-sha",
        evidence.contentSha256 === request.expectedContentSha256,
        evidence.contentSha256 === request.expectedContentSha256
          ? "pinned contentSha256 matches"
          : "evidence contentSha256 does not match pinned operation digest",
      )
    ) {
      return fail(
        checks,
        "verification_false",
        "substituted or foreign evidence rejected",
        evidence,
      );
    }
  }

  // Recompute state digests from on-disk checkpoint when present
  const checkpointPath = path.join(storePath, "checkpoint.json");
  if (existsSync(checkpointPath)) {
    try {
      const cp = readCheckpoint(storePath);
      if (cp) {
        const legacyDigest = sha256Canonical(cp.legacyBlob);
        const hybridDigest = cp.hybridEnvelope
          ? sha256Canonical(cp.hybridEnvelope)
          : null;
        // Rolled-back evidence clears hybrid claim even if checkpoint retains envelope
        const expectHybrid =
          evidence.status === "rolled-back"
            ? null
            : hybridDigest;
        const digestsOk =
          evidence.state.legacyBlobSha256 === legacyDigest &&
          evidence.state.hybridEnvelopeSha256 === expectHybrid &&
          evidence.state.plaintextSha256 === cp.plaintextHash;
        if (
          !check(
            checks,
            "checkpoint-state-digests",
            digestsOk,
            digestsOk
              ? "evidence state digests match checkpoint"
              : "evidence state digests do not match on-disk checkpoint",
          )
        ) {
          return fail(
            checks,
            "verification_false",
            "state digest mismatch vs checkpoint",
            evidence,
          );
        }
        if (request.bindCheckpoint !== false) {
          const bindOk =
            evidence.checkpointId === null || evidence.checkpointId === cp.id;
          if (
            !check(
              checks,
              "checkpoint-id-bind",
              bindOk,
              bindOk
                ? `checkpointId ${evidence.checkpointId}`
                : "evidence.checkpointId does not match on-disk checkpoint",
            )
          ) {
            return fail(
              checks,
              "verification_false",
              "checkpoint identity mismatch",
              evidence,
            );
          }
        }
      }
    } catch (err) {
      if (err instanceof CorruptCheckpointError) {
        check(checks, "checkpoint-state-digests", false, err.message);
        return fail(checks, "verification_false", "corrupt checkpoint rejected", evidence);
      }
      throw err;
    }
  } else if (
    evidence.status === "completed" ||
    evidence.status === "rolled-back"
  ) {
    check(
      checks,
      "checkpoint-required",
      false,
      "completed/rolled-back evidence requires checkpoint.json",
    );
    return fail(
      checks,
      "verification_false",
      "missing checkpoint for terminal status",
      evidence,
    );
  }

  if (request.expectedStateDigests) {
    const s = evidence.state;
    const exp = request.expectedStateDigests;
    const ok =
      (exp.legacyBlobSha256 === undefined ||
        s.legacyBlobSha256 === exp.legacyBlobSha256) &&
      (exp.hybridEnvelopeSha256 === undefined ||
        s.hybridEnvelopeSha256 === exp.hybridEnvelopeSha256) &&
      (exp.plaintextSha256 === undefined ||
        s.plaintextSha256 === exp.plaintextSha256);
    if (
      !check(
        checks,
        "state-digests",
        ok,
        ok
          ? "state digests match expected operation"
          : "state digests do not match expected operation",
      )
    ) {
      return fail(checks, "verification_false", "state digest mismatch", evidence);
    }
  }

  const evidenceRaw = rawFileSha256(path.join(storePath, "evidence.json"));
  if (
    !check(
      checks,
      "raw-evidence-hash",
      evidenceRaw === manifest.artifactHashes["evidence.json"],
      "raw evidence sha256 vs manifest",
    )
  ) {
    return fail(
      checks,
      "verification_false",
      "evidence.json raw hash mismatch (possible tamper)",
      evidence,
    );
  }

  if (existsSync(checkpointPath)) {
    const declared = manifest.artifactHashes["checkpoint.json"];
    const actual = rawFileSha256(checkpointPath);
    if (
      !check(
        checks,
        "raw-checkpoint-hash",
        Boolean(declared) && declared === actual,
        "checkpoint sha256 vs manifest",
      )
    ) {
      return fail(
        checks,
        "verification_false",
        "checkpoint hash mismatch (possible tamper)",
        evidence,
      );
    }
  }

  const requireCommit = request.requireDurableCommit !== false;
  if (
    requireCommit &&
    (evidence.status === "completed" || evidence.status === "rolled-back")
  ) {
    const commit = verifyDurableCommit(storePath, {
      operationId: evidence.operationId,
      runId: evidence.runId,
    });
    if (!check(checks, "durable-commit", commit.ok, commit.detail)) {
      return fail(
        checks,
        "verification_false",
        `durable commit failed: ${commit.detail}`,
        evidence,
      );
    }
  }

  if (request.maxAgeMs !== undefined) {
    const now = request.nowMs ?? Date.now();
    const updated = Date.parse(evidence.updatedAt);
    const age = now - updated;
    const fresh = Number.isFinite(updated) && age >= 0 && age <= request.maxAgeMs;
    if (
      !check(
        checks,
        "freshness",
        fresh,
        fresh
          ? `fresh ageMs=${age}`
          : `stale evidence ageMs=${age} maxAgeMs=${request.maxAgeMs}`,
      )
    ) {
      return fail(checks, "input_rejected", "stale evidence rejected", evidence);
    }
  } else {
    check(checks, "freshness", true, "maxAgeMs not required");
  }

  if (
    !check(
      checks,
      "secrets-exported-flag",
      manifest.secretsExported === false,
      "manifest.secretsExported === false",
    )
  ) {
    return fail(checks, "verification_false", "secretsExported flag invalid", evidence);
  }

  // CRI-MIGRATION-02 — optional/required multifile relationship evidence.
  const relationshipPath = path.join(storePath, RELATIONSHIP_FILE);
  const relationshipPresent = existsSync(relationshipPath);
  if (request.requireMultifileRelationship && !relationshipPresent) {
    check(
      checks,
      "multifile-relationship",
      false,
      "requireMultifileRelationship=true but relationship.json missing",
    );
    return fail(
      checks,
      "input_rejected",
      "multifile relationship required but missing",
      evidence,
    );
  }
  if (relationshipPresent) {
    try {
      assertNotSymlink(relationshipPath, RELATIONSHIP_FILE);
      const rel = readMultifileRelationship(storePath);
      const expectedFp = subjectBindingFingerprint(
        normalizeSubjectBinding(evidence.subjectBinding),
      );
      if (!request.multifileMemberBytesById) {
        check(
          checks,
          "multifile-relationship",
          false,
          "relationship.json present but multifileMemberBytesById not provided — fail closed",
        );
        return fail(
          checks,
          "verification_false",
          "incomplete multifile relationship verification (no member bytes)",
          evidence,
        );
      }
      const relReport = verifyMultifileRelationship({
        evidence: rel,
        memberBytesById: request.multifileMemberBytesById,
        expectedSubjectBindingFingerprint: expectedFp,
      });
      for (const c of relReport.checks) {
        checks.push({
          id: `multifile-relationship:${c.id}`,
          ok: c.ok,
          detail: c.detail,
        });
      }
      if (!relReport.ok) {
        return fail(
          checks,
          "verification_false",
          `multifile relationship failed: ${relReport.detail}`,
          evidence,
        );
      }
      check(
        checks,
        "multifile-relationship",
        true,
        "multifile relationship verified (lab) — not production cutover",
      );
    } catch (err) {
      check(
        checks,
        "multifile-relationship",
        false,
        err instanceof Error ? err.message : String(err),
      );
      return fail(
        checks,
        "verification_false",
        `multifile relationship rejected: ${
          err instanceof Error ? err.message : String(err)
        }`,
        evidence,
      );
    }
  } else {
    check(
      checks,
      "multifile-relationship",
      true,
      "relationship.json not present — skipped",
    );
  }

  return {
    outcome: "verification_true",
    ok: true,
    detail: `assurance evidence verified for operation ${evidence.operationId}`,
    checks,
    secretsFound: false,
    evidenceContentSha256: evidence.contentSha256,
    operationId: evidence.operationId,
    runId: evidence.runId,
  };
}
