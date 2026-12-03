import { createHash, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import {
  createLocalHarnessProvenance,
  trustClassImpliesCertification,
  type EvidenceProvenance,
} from "../../shared/domain/evidence";

/**
 * Structured operation evidence for audit / E2E validation.
 * Never includes private keys, shared secrets, passwords, or plaintext app data.
 */
export interface OperationEvidence {
  operationId: string;
  at: string;
  softwareVersion: string;
  providerId?: string;
  algorithm?: string;
  parameterSet?: string;
  result: "pass" | "fail" | "partial" | "skipped";
  validationStatus: string;
  reference?: string;
  configFingerprint?: string;
  detail: string;
  meta?: Record<string, string | number | boolean>;
}

const trail: OperationEvidence[] = [];

function softwareVersion(): string {
  try {
    const pkg = JSON.parse(
      readFileSync(path.resolve(process.cwd(), "package.json"), "utf8"),
    ) as { version?: string };
    return pkg.version ?? "0.1.0";
  } catch {
    return "0.1.0";
  }
}

export function recordOperationEvidence(
  input: Omit<OperationEvidence, "operationId" | "at" | "softwareVersion"> & {
    operationId?: string;
    at?: string;
    softwareVersion?: string;
  },
): OperationEvidence {
  const ev: OperationEvidence = {
    operationId: input.operationId ?? randomUUID(),
    at: input.at ?? new Date().toISOString(),
    softwareVersion: input.softwareVersion ?? softwareVersion(),
    providerId: input.providerId,
    algorithm: input.algorithm,
    parameterSet: input.parameterSet,
    result: input.result,
    validationStatus: input.validationStatus,
    reference: input.reference,
    configFingerprint: input.configFingerprint,
    detail: input.detail,
    meta: input.meta,
  };
  // Hard deny secret-looking fields in detail/meta
  const blob = JSON.stringify(ev);
  if (/BEGIN .*PRIVATE|secretKey|sharedSecret|password|token=/i.test(blob)) {
    throw new Error("Operation evidence must not contain secrets");
  }
  trail.unshift(ev);
  if (trail.length > 1000) trail.length = 1000;
  return ev;
}

export function getOperationEvidence(limit = 100): OperationEvidence[] {
  return trail.slice(0, limit);
}

export function clearOperationEvidence() {
  trail.length = 0;
}

export function fingerprintConfig(value: unknown): string {
  return createHash("sha256")
    .update(JSON.stringify(value))
    .digest("hex")
    .slice(0, 16);
}

/**
 * Append-only hash chain over evidence ids (tamper-evident, not a certified ledger).
 */
export function evidenceChainHead(events = trail): string {
  let acc = "genesis";
  for (const ev of [...events].reverse()) {
    acc = createHash("sha256")
      .update(acc + ":" + ev.operationId + ":" + ev.at + ":" + ev.result)
      .digest("hex");
  }
  return acc;
}

/**
 * Bind a platform operation-evidence event to the shared EvidenceProvenance
 * contract (CRI-TRANSFORM-01-B11). Locally reproducible only — never upgrades
 * trust class or implies certification.
 */
export function operationEvidenceAsSharedProvenance(
  ev: OperationEvidence,
): EvidenceProvenance {
  const digestHex = createHash("sha256")
    .update(
      JSON.stringify({
        operationId: ev.operationId,
        at: ev.at,
        result: ev.result,
        validationStatus: ev.validationStatus,
        algorithm: ev.algorithm,
        parameterSet: ev.parameterSet,
        detail: ev.detail,
      }),
    )
    .digest("hex");
  const provenance = createLocalHarnessProvenance({
    id: `op-prov:${ev.operationId}`,
    evidenceId: `op:${ev.operationId}`,
    digestHex,
    producedBy: "core/evidence/operation-evidence",
    method: ev.validationStatus,
    trustClass: "locally_reproducible",
    capturedAt: ev.at,
  });
  if (trustClassImpliesCertification(provenance.evidence.trustClass)) {
    throw new Error("unreachable: operation evidence must not imply certification");
  }
  return provenance;
}
