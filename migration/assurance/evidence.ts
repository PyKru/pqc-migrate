import { createHash } from "node:crypto";
import type { HybridKeyring } from "../../core/crypto";
import { publicKeyringView } from "../../core/crypto/keyring";
import type { LegacyRsaBlob } from "../execution";
import type { HybridEnvelope } from "../../core/crypto";
import {
  attachCanonicalDigest,
  verifyCanonicalContentDigest,
} from "../../core/interop/external/hash";
import type {
  AssuranceOperationEvidence,
  AssurancePolicySnapshot,
  AssuranceProviderSnapshot,
  AssuranceStage,
  AssuranceStateDigests,
  AssuranceSubjectBinding,
} from "./types";
import { ASSURANCE_SCHEMA_VERSION, PACKAGE_VERSION_PIN } from "./types";

export function sha256Canonical(value: unknown): string {
  return createHash("sha256")
    .update(JSON.stringify(sortKeys(value)))
    .digest("hex");
}

function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(value as object).sort()) {
      out[k] = sortKeys((value as Record<string, unknown>)[k]);
    }
    return out;
  }
  return value;
}

export function keyringPublicFingerprint(keyring: HybridKeyring): string {
  const pub = publicKeyringView(keyring);
  return sha256Canonical(pub);
}

export function buildStateDigests(options: {
  legacy: LegacyRsaBlob;
  envelope: HybridEnvelope | null;
  plaintext: string;
}): AssuranceStateDigests {
  return {
    legacyBlobSha256: sha256Canonical(options.legacy),
    hybridEnvelopeSha256: options.envelope
      ? sha256Canonical(options.envelope)
      : null,
    plaintextSha256: createHash("sha256")
      .update(options.plaintext)
      .digest("hex"),
  };
}

export function buildEvidenceDraft(input: {
  operationId: string;
  runId: string;
  createdAt: string;
  updatedAt: string;
  stage: AssuranceStage;
  status: AssuranceOperationEvidence["status"];
  policy: AssurancePolicySnapshot;
  provider: AssuranceProviderSnapshot;
  state: AssuranceStateDigests;
  checkpointId: string | null;
  storePath: string;
  crashAfterStage: AssuranceStage | null;
  providerOutage: AssuranceOperationEvidence["providerOutage"];
  result: string;
  subjectBinding: AssuranceSubjectBinding;
}): AssuranceOperationEvidence {
  const draft = {
    kind: "migration-assurance-evidence" as const,
    schemaVersion: ASSURANCE_SCHEMA_VERSION,
    packageVersion: PACKAGE_VERSION_PIN,
    operationId: input.operationId,
    runId: input.runId,
    createdAt: input.createdAt,
    updatedAt: input.updatedAt,
    stage: input.stage,
    status: input.status,
    policy: input.policy,
    provider: input.provider,
    state: input.state,
    checkpointId: input.checkpointId,
    storePath: input.storePath,
    crashAfterStage: input.crashAfterStage,
    providerOutage: input.providerOutage,
    result: input.result,
    subjectBinding: input.subjectBinding,
  };
  return attachCanonicalDigest(draft) as AssuranceOperationEvidence;
}

export function verifyEvidenceBinding(
  evidence: AssuranceOperationEvidence,
): { ok: boolean; detail: string } {
  const canon = verifyCanonicalContentDigest(evidence);
  if (!canon.ok) {
    return { ok: false, detail: canon.detail };
  }
  if (evidence.packageVersion !== PACKAGE_VERSION_PIN) {
    return {
      ok: false,
      detail: `packageVersion ${evidence.packageVersion} ≠ ${PACKAGE_VERSION_PIN}`,
    };
  }
  if (evidence.kind !== "migration-assurance-evidence") {
    return { ok: false, detail: "wrong kind" };
  }
  return { ok: true, detail: `bound ${evidence.operationId}` };
}

export { attachCanonicalDigest, verifyCanonicalContentDigest };
