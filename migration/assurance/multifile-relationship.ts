/**
 * CRI-MIGRATION-02 — Multi-file relationship evidence for migration assurance.
 *
 * Records cross-file / multi-member relationships **with digests and evidence
 * refs** for lab fixtures. Complements durable-commit (store multi-file
 * durability) — this module is about **estate/file relationship correctness**,
 * not filesystem TX.
 *
 * Hard locks:
 * - Lab/synthetic only (`synthetic: true` required)
 * - recommendation ≠ approval
 * - plan ≠ execution
 * - approval ≠ verified
 * - discovered ≠ verified
 * - complete relationship ≠ production cutover
 * - Incomplete member sets fail closed (never claim verified)
 */

import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import {
  atomicWrite,
  rawFileSha256,
  readFileNoFollow,
} from "./store";
import {
  AssurancePathError,
  assertNotSymlink,
  assertStoreBoundary,
  containedArtifactPath,
} from "./paths";
import {
  normalizeSubjectBinding,
  subjectBindingFingerprint,
  type AssuranceSubjectBinding,
} from "./subject-binding";

export const RELATIONSHIP_FILE = "relationship.json" as const;
export const MULTIFILE_RELATIONSHIP_KIND =
  "migration-assurance-multifile-relationship" as const;
export const MULTIFILE_RELATIONSHIP_SCHEMA_VERSION = "1.0.0" as const;

export type MultifileRelationKind =
  | "depends-on"
  | "protects"
  | "co-migrates"
  | "terminates"
  | "stores";

export interface MultifileRelationshipMember {
  memberId: string;
  /** Lab-relative or display path — not a production path claim. */
  relativePath: string;
  contentSha256: string;
  role?: string;
}

export interface MultifileRelationshipEvidence {
  kind: typeof MULTIFILE_RELATIONSHIP_KIND;
  schemaVersion: typeof MULTIFILE_RELATIONSHIP_SCHEMA_VERSION;
  relationshipId: string;
  relationKind: MultifileRelationKind;
  members: MultifileRelationshipMember[];
  /** Evidence artifact refs under the assurance store or lab notes. */
  evidenceRefs: string[];
  /** Fingerprint of the authorizing subject binding. */
  subjectBindingFingerprint: string;
  /** Required true — lab fixtures only for this slice. */
  synthetic: true;
  createdAt: string;
  contentSha256: string;
  /** Encoded honesty locks (always false). */
  recommendationImpliesApproval: false;
  planImpliesExecution: false;
  approvalImpliesVerified: false;
  discoveredImpliesVerified: false;
  completeRelationshipImpliesProductionCutover: false;
}

export type MultifileRelationshipErrorCode =
  | "RELATIONSHIP_SCHEMA"
  | "RELATIONSHIP_INCOMPLETE"
  | "RELATIONSHIP_DIGEST_MISMATCH"
  | "RELATIONSHIP_NOT_SYNTHETIC"
  | "RELATIONSHIP_HONESTY"
  | "RELATIONSHIP_SUBJECT"
  | "RELATIONSHIP_MISSING";

export class MultifileRelationshipError extends Error {
  readonly code: MultifileRelationshipErrorCode;
  constructor(code: MultifileRelationshipErrorCode, message: string) {
    super(message);
    this.name = "MultifileRelationshipError";
    this.code = code;
  }
}

/** Lifecycle honesty — recommendation never equals approval. */
export function recommendationImpliesApproval(): false {
  return false;
}

/** Lifecycle honesty — a plan is not execution. */
export function planImpliesExecution(): false {
  return false;
}

/** Lifecycle honesty — approval is not independent verify / RESOLVED. */
export function approvalImpliesVerified(): false {
  return false;
}

/** Lifecycle honesty — discovery / inventory presence is not verify. */
export function discoveredImpliesVerified(): false {
  return false;
}

/** Assurance stage `complete` does not imply CVR case RESOLVED. */
export function assuranceCompleteImpliesCvrResolved(): false {
  return false;
}

/**
 * Distinct lifecycle machines (do not collapse into one enum).
 * Documented for Phase 5 honesty — not a unifying state machine.
 */
export const DISTINCT_LIFECYCLE_MACHINES = {
  cvrCase: "capabilities/assurance/state-machine.ts CvrCaseState",
  assuranceStages: "migration/assurance/types.ts AssuranceStage",
  orchestratorStages: "capabilities/pqc_migration/orchestration.ts",
  migrationPhaseLabels: "shared/domain/policy/migration-phase.ts",
  e2eNarrative: "migration/e2e/lifecycle.ts DISCOVER→…→AUDIT (in-memory)",
} as const;

function sha256Buffer(buf: Buffer): string {
  return createHash("sha256").update(buf).digest("hex");
}

function sha256Canonical(value: unknown): string {
  return createHash("sha256").update(JSON.stringify(value)).digest("hex");
}

function requireNonEmpty(id: string, label: string): string {
  const t = id.trim();
  if (!t) {
    throw new MultifileRelationshipError(
      "RELATIONSHIP_SCHEMA",
      `${label} is required`,
    );
  }
  return t;
}

function assertHonestyFlags(e: MultifileRelationshipEvidence): void {
  if (e.recommendationImpliesApproval !== false) {
    throw new MultifileRelationshipError(
      "RELATIONSHIP_HONESTY",
      "recommendationImpliesApproval must be false",
    );
  }
  if (e.planImpliesExecution !== false) {
    throw new MultifileRelationshipError(
      "RELATIONSHIP_HONESTY",
      "planImpliesExecution must be false",
    );
  }
  if (e.approvalImpliesVerified !== false) {
    throw new MultifileRelationshipError(
      "RELATIONSHIP_HONESTY",
      "approvalImpliesVerified must be false",
    );
  }
  if (e.discoveredImpliesVerified !== false) {
    throw new MultifileRelationshipError(
      "RELATIONSHIP_HONESTY",
      "discoveredImpliesVerified must be false",
    );
  }
  if (e.completeRelationshipImpliesProductionCutover !== false) {
    throw new MultifileRelationshipError(
      "RELATIONSHIP_HONESTY",
      "completeRelationshipImpliesProductionCutover must be false",
    );
  }
  if (e.synthetic !== true) {
    throw new MultifileRelationshipError(
      "RELATIONSHIP_NOT_SYNTHETIC",
      "CRI-MIGRATION-02 multifile relationships require synthetic:true (lab only)",
    );
  }
}

function bodyForDigest(
  e: Omit<MultifileRelationshipEvidence, "contentSha256">,
): unknown {
  return {
    kind: e.kind,
    schemaVersion: e.schemaVersion,
    relationshipId: e.relationshipId,
    relationKind: e.relationKind,
    members: e.members,
    evidenceRefs: e.evidenceRefs,
    subjectBindingFingerprint: e.subjectBindingFingerprint,
    synthetic: e.synthetic,
    createdAt: e.createdAt,
    recommendationImpliesApproval: e.recommendationImpliesApproval,
    planImpliesExecution: e.planImpliesExecution,
    approvalImpliesVerified: e.approvalImpliesVerified,
    discoveredImpliesVerified: e.discoveredImpliesVerified,
    completeRelationshipImpliesProductionCutover:
      e.completeRelationshipImpliesProductionCutover,
  };
}

/**
 * Build a lab multifile relationship from on-disk fixture files.
 * Reads each member path, records sha256 — does not migrate anything.
 */
export function createLabMultifileRelationship(input: {
  relationshipId: string;
  relationKind: MultifileRelationKind;
  members: Array<{
    memberId: string;
    absolutePath: string;
    relativePath?: string;
    role?: string;
  }>;
  subjectBinding: AssuranceSubjectBinding;
  evidenceRefs?: string[];
  createdAt?: string;
}): MultifileRelationshipEvidence {
  const binding = normalizeSubjectBinding(input.subjectBinding);
  if (binding.synthetic !== true) {
    throw new MultifileRelationshipError(
      "RELATIONSHIP_NOT_SYNTHETIC",
      "subjectBinding.synthetic must be true for lab multifile relationships",
    );
  }
  if (!input.members.length) {
    throw new MultifileRelationshipError(
      "RELATIONSHIP_SCHEMA",
      "at least one relationship member is required",
    );
  }

  const members: MultifileRelationshipMember[] = input.members.map((m) => {
    const memberId = requireNonEmpty(m.memberId, "memberId");
    const abs = requireNonEmpty(m.absolutePath, "absolutePath");
    const bytes = readFileSync(abs);
    return {
      memberId,
      relativePath:
        m.relativePath?.trim() ||
        path.basename(abs),
      contentSha256: sha256Buffer(bytes),
      role: m.role,
    };
  });

  // Stable order for determinism
  members.sort((a, b) =>
    a.memberId < b.memberId ? -1 : a.memberId > b.memberId ? 1 : 0,
  );

  const draft: Omit<MultifileRelationshipEvidence, "contentSha256"> = {
    kind: MULTIFILE_RELATIONSHIP_KIND,
    schemaVersion: MULTIFILE_RELATIONSHIP_SCHEMA_VERSION,
    relationshipId: requireNonEmpty(input.relationshipId, "relationshipId"),
    relationKind: input.relationKind,
    members,
    evidenceRefs: [...(input.evidenceRefs ?? [])].sort(),
    subjectBindingFingerprint: subjectBindingFingerprint(binding),
    synthetic: true,
    createdAt: input.createdAt ?? new Date().toISOString(),
    recommendationImpliesApproval: false,
    planImpliesExecution: false,
    approvalImpliesVerified: false,
    discoveredImpliesVerified: false,
    completeRelationshipImpliesProductionCutover: false,
  };

  return {
    ...draft,
    contentSha256: sha256Canonical(bodyForDigest(draft)),
  };
}

export function parseMultifileRelationship(
  raw: string,
): MultifileRelationshipEvidence {
  if (!raw || !raw.trim()) {
    throw new MultifileRelationshipError(
      "RELATIONSHIP_SCHEMA",
      "relationship evidence empty",
    );
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new MultifileRelationshipError(
      "RELATIONSHIP_SCHEMA",
      "relationship evidence is not valid JSON",
    );
  }
  if (!parsed || typeof parsed !== "object") {
    throw new MultifileRelationshipError(
      "RELATIONSHIP_SCHEMA",
      "relationship evidence must be an object",
    );
  }
  const e = parsed as MultifileRelationshipEvidence;
  if (e.kind !== MULTIFILE_RELATIONSHIP_KIND) {
    throw new MultifileRelationshipError(
      "RELATIONSHIP_SCHEMA",
      `unexpected kind ${String((e as { kind?: string }).kind)}`,
    );
  }
  if (e.schemaVersion !== MULTIFILE_RELATIONSHIP_SCHEMA_VERSION) {
    throw new MultifileRelationshipError(
      "RELATIONSHIP_SCHEMA",
      `unsupported schemaVersion ${String(e.schemaVersion)}`,
    );
  }
  if (!Array.isArray(e.members) || e.members.length === 0) {
    throw new MultifileRelationshipError(
      "RELATIONSHIP_SCHEMA",
      "members[] required",
    );
  }
  assertHonestyFlags(e);
  const recomputed = sha256Canonical(
    bodyForDigest({
      kind: e.kind,
      schemaVersion: e.schemaVersion,
      relationshipId: e.relationshipId,
      relationKind: e.relationKind,
      members: e.members,
      evidenceRefs: e.evidenceRefs,
      subjectBindingFingerprint: e.subjectBindingFingerprint,
      synthetic: e.synthetic,
      createdAt: e.createdAt,
      recommendationImpliesApproval: false,
      planImpliesExecution: false,
      approvalImpliesVerified: false,
      discoveredImpliesVerified: false,
      completeRelationshipImpliesProductionCutover: false,
    }),
  );
  if (e.contentSha256 !== recomputed) {
    throw new MultifileRelationshipError(
      "RELATIONSHIP_DIGEST_MISMATCH",
      "relationship contentSha256 does not match canonical body",
    );
  }
  return e;
}

export interface MultifileRelationshipVerifyRequest {
  evidence: MultifileRelationshipEvidence;
  /** Current bytes keyed by memberId — authoritative re-hash. */
  memberBytesById: Map<string, Buffer> | Record<string, Buffer>;
  /** When set, require exact subject binding fingerprint match. */
  expectedSubjectBindingFingerprint?: string;
  /** When set, every listed memberId must be present and intact. */
  requiredMemberIds?: string[];
}

export interface MultifileRelationshipVerifyReport {
  ok: boolean;
  detail: string;
  checks: Array<{ id: string; ok: boolean; detail: string }>;
}

function asMemberMap(
  input: Map<string, Buffer> | Record<string, Buffer>,
): Map<string, Buffer> {
  if (input instanceof Map) return input;
  return new Map(Object.entries(input));
}

/**
 * Fail-closed verification of multifile relationship evidence.
 * Incomplete member sets and digest mismatches never succeed.
 */
export function verifyMultifileRelationship(
  request: MultifileRelationshipVerifyRequest,
): MultifileRelationshipVerifyReport {
  const checks: MultifileRelationshipVerifyReport["checks"] = [];
  const push = (id: string, ok: boolean, detail: string) => {
    checks.push({ id, ok, detail });
    return ok;
  };

  try {
    assertHonestyFlags(request.evidence);
    push("honesty-locks", true, "recommendation/plan/approval/discovered locks false");
  } catch (err) {
    push(
      "honesty-locks",
      false,
      err instanceof Error ? err.message : String(err),
    );
    return { ok: false, detail: "honesty lock failure", checks };
  }

  if (request.evidence.synthetic !== true) {
    push("synthetic", false, "synthetic must be true");
    return { ok: false, detail: "non-synthetic relationship rejected", checks };
  }
  push("synthetic", true, "lab synthetic marker present");

  if (request.expectedSubjectBindingFingerprint) {
    const ok =
      request.evidence.subjectBindingFingerprint ===
      request.expectedSubjectBindingFingerprint;
    push(
      "subject-binding",
      ok,
      ok
        ? "subject binding fingerprint matches"
        : "subject binding fingerprint mismatch",
    );
    if (!ok) {
      return { ok: false, detail: "subject binding mismatch", checks };
    }
  }

  const bytes = asMemberMap(request.memberBytesById);
  const required = new Set(
    request.requiredMemberIds ??
      request.evidence.members.map((m) => m.memberId),
  );

  for (const memberId of required) {
    const recorded = request.evidence.members.find((m) => m.memberId === memberId);
    if (!recorded) {
      push(
        `member:${memberId}`,
        false,
        "required member missing from relationship evidence",
      );
      return {
        ok: false,
        detail: `incomplete relationship: missing evidence for ${memberId}`,
        checks,
      };
    }
    const current = bytes.get(memberId);
    if (!current) {
      push(
        `member:${memberId}`,
        false,
        "required member bytes not provided — incomplete set",
      );
      return {
        ok: false,
        detail: `incomplete relationship: no bytes for ${memberId}`,
        checks,
      };
    }
    const live = sha256Buffer(current);
    if (live !== recorded.contentSha256) {
      push(
        `member:${memberId}`,
        false,
        `digest mismatch recorded=${recorded.contentSha256.slice(0, 12)}… live=${live.slice(0, 12)}…`,
      );
      return {
        ok: false,
        detail: `relationship digest mismatch for ${memberId}`,
        checks,
      };
    }
    push(`member:${memberId}`, true, "digest intact");
  }

  // Extra recorded members without bytes also fail closed when verifying "complete".
  for (const m of request.evidence.members) {
    if (!bytes.has(m.memberId)) {
      push(
        `member:${m.memberId}`,
        false,
        "recorded member lacks verifying bytes — incomplete",
      );
      return {
        ok: false,
        detail: `incomplete relationship: unverified member ${m.memberId}`,
        checks,
      };
    }
  }

  return {
    ok: true,
    detail: "multifile relationship verified (lab) — not production cutover",
    checks,
  };
}

export function writeMultifileRelationship(
  storePath: string,
  evidence: MultifileRelationshipEvidence,
): void {
  assertHonestyFlags(evidence);
  const root = assertStoreBoundary(storePath);
  const target = containedArtifactPath(root, RELATIONSHIP_FILE);
  atomicWrite(target, JSON.stringify(evidence, null, 2));
}

export function readMultifileRelationship(
  storePath: string,
): MultifileRelationshipEvidence {
  const root = assertStoreBoundary(storePath);
  const p = containedArtifactPath(root, RELATIONSHIP_FILE);
  try {
    assertNotSymlink(p, RELATIONSHIP_FILE);
  } catch (err) {
    throw new MultifileRelationshipError(
      "RELATIONSHIP_SCHEMA",
      err instanceof AssurancePathError
        ? err.message
        : err instanceof Error
          ? err.message
          : String(err),
    );
  }
  try {
    return parseMultifileRelationship(readFileNoFollow(p).toString("utf8"));
  } catch (err) {
    if (err instanceof MultifileRelationshipError) throw err;
    throw new MultifileRelationshipError(
      "RELATIONSHIP_MISSING",
      err instanceof Error ? err.message : String(err),
    );
  }
}

export function multifileRelationshipFileSha256(storePath: string): string {
  const root = assertStoreBoundary(storePath);
  return rawFileSha256(containedArtifactPath(root, RELATIONSHIP_FILE));
}
