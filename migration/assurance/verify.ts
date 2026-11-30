/**
 * Independent verification of durable assurance artifacts.
 * Reads only from disk — does not reuse in-memory run state.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { assertNoSecretLeak } from "../../core/crypto/keyring-seal";
import { verifyCanonicalContentDigest } from "../../core/interop/external/hash";
import {
  assertNoSecretsInExport,
  rawFileSha256,
  readEvidence,
  readManifest,
} from "./store";
import type { AssuranceOperationEvidence, AssuranceRunManifest } from "./types";
import { PACKAGE_VERSION_PIN } from "./types";

export type AssuranceVerifyOutcome =
  | "verification_true"
  | "verification_false"
  | "input_rejected";

export interface AssuranceVerifyRequest {
  storePath: string;
  /** Must match evidence.operationId — mismatch → input_rejected. */
  expectedOperationId: string;
  /** Optional expected runId. */
  expectedRunId?: string;
  /** Reject evidence older than this many ms (stale). */
  maxAgeMs?: number;
  /** Wall clock for stale checks (tests inject). */
  nowMs?: number;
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

/**
 * Independently verify operation-bound assurance evidence on disk.
 */
export function verifyAssuranceStore(
  request: AssuranceVerifyRequest,
): AssuranceVerifyReport {
  const checks: AssuranceVerifyReport["checks"] = [];
  const storePath = path.resolve(request.storePath);

  if (!existsSync(path.join(storePath, "evidence.json"))) {
    return {
      outcome: "input_rejected",
      ok: false,
      detail: "evidence.json missing",
      checks: [{ id: "store-exists", ok: false, detail: "evidence.json missing" }],
      secretsFound: false,
    };
  }
  if (!existsSync(path.join(storePath, "manifest.json"))) {
    return {
      outcome: "input_rejected",
      ok: false,
      detail: "manifest.json missing",
      checks: [{ id: "manifest-exists", ok: false, detail: "manifest.json missing" }],
      secretsFound: false,
    };
  }

  let evidence: AssuranceOperationEvidence;
  let manifest: AssuranceRunManifest;
  try {
    evidence = readEvidence(storePath);
    manifest = readManifest(storePath);
  } catch (err) {
    return {
      outcome: "input_rejected",
      ok: false,
      detail: err instanceof Error ? err.message : String(err),
      checks: [{ id: "parse", ok: false, detail: "unreadable artifacts" }],
      secretsFound: false,
    };
  }

  // Secret scan on exported public artifacts (never private/)
  const evidenceText = readFileSync(
    path.join(storePath, "evidence.json"),
    "utf8",
  );
  const manifestText = readFileSync(
    path.join(storePath, "manifest.json"),
    "utf8",
  );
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
    return {
      outcome: "verification_false",
      ok: false,
      detail: "secret material in exported evidence",
      checks,
      secretsFound: false,
      operationId: evidence.operationId,
      runId: evidence.runId,
    };
  }

  if (
    !check(
      checks,
      "operation-id",
      evidence.operationId === request.expectedOperationId,
      evidence.operationId === request.expectedOperationId
        ? `operationId bound ${evidence.operationId}`
        : `operationId mismatch evidence=${evidence.operationId} expected=${request.expectedOperationId}`,
    )
  ) {
    return {
      outcome: "input_rejected",
      ok: false,
      detail: "operationId mismatch",
      checks,
      secretsFound: false,
      operationId: evidence.operationId,
      runId: evidence.runId,
    };
  }

  if (request.expectedRunId !== undefined) {
    if (
      !check(
        checks,
        "run-id",
        evidence.runId === request.expectedRunId &&
          manifest.runId === request.expectedRunId,
        evidence.runId === request.expectedRunId
          ? `runId ${evidence.runId}`
          : `runId mismatch`,
      )
    ) {
      return {
        outcome: "input_rejected",
        ok: false,
        detail: "runId mismatch",
        checks,
        secretsFound: false,
        operationId: evidence.operationId,
        runId: evidence.runId,
      };
    }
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
    return {
      outcome: "verification_false",
      ok: false,
      detail: "package version mismatch",
      checks,
      secretsFound: false,
      operationId: evidence.operationId,
      runId: evidence.runId,
    };
  }

  if (
    !check(
      checks,
      "manifest-operation-bind",
      manifest.operationId === evidence.operationId &&
        manifest.evidenceContentSha256 === evidence.contentSha256,
      "manifest bound to evidence operation + contentSha256",
    )
  ) {
    return {
      outcome: "verification_false",
      ok: false,
      detail: "manifest/evidence binding failed",
      checks,
      secretsFound: false,
      evidenceContentSha256: evidence.contentSha256,
      operationId: evidence.operationId,
      runId: evidence.runId,
    };
  }

  const canon = verifyCanonicalContentDigest(evidence);
  if (
    !check(
      checks,
      "content-digest",
      canon.ok,
      canon.detail,
    )
  ) {
    return {
      outcome: "verification_false",
      ok: false,
      detail: "tampered or altered evidence content digest",
      checks,
      secretsFound: false,
      evidenceContentSha256: evidence.contentSha256,
      operationId: evidence.operationId,
      runId: evidence.runId,
    };
  }

  const evidenceRaw = rawFileSha256(path.join(storePath, "evidence.json"));
  if (
    !check(
      checks,
      "raw-evidence-hash",
      evidenceRaw === manifest.artifactHashes["evidence.json"],
      evidenceRaw === manifest.artifactHashes["evidence.json"]
        ? `raw evidence sha256 ${evidenceRaw.slice(0, 16)}`
        : "raw evidence file hash mismatch vs manifest",
    )
  ) {
    return {
      outcome: "verification_false",
      ok: false,
      detail: "evidence.json raw hash mismatch (possible tamper)",
      checks,
      secretsFound: false,
      evidenceContentSha256: evidence.contentSha256,
      operationId: evidence.operationId,
      runId: evidence.runId,
    };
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
      return {
        outcome: "input_rejected",
        ok: false,
        detail: "stale evidence rejected",
        checks,
        secretsFound: false,
        evidenceContentSha256: evidence.contentSha256,
        operationId: evidence.operationId,
        runId: evidence.runId,
      };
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
    return {
      outcome: "verification_false",
      ok: false,
      detail: "secretsExported flag invalid",
      checks,
      secretsFound: false,
      operationId: evidence.operationId,
      runId: evidence.runId,
    };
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
