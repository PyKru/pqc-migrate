/**
 * Multi-file durability commit marker.
 * Written LAST after checkpoint / evidence / manifest so recovery can detect
 * incomplete multi-file persists.
 *
 * Malformed / truncated / symlinked markers fail closed with structured errors —
 * never uncaught SyntaxError, never silent success.
 */
import { existsSync } from "node:fs";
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

export const COMMIT_FILE = "durable-commit.json";
export const COMMIT_KIND = "migration-assurance-durable-commit" as const;
export const COMMIT_VERSION = 1 as const;

export type DurableCommitErrorCode =
  | "COMMIT_MISSING"
  | "COMMIT_MALFORMED"
  | "COMMIT_SCHEMA"
  | "COMMIT_INTEGRITY"
  | "COMMIT_MISMATCH"
  | "COMMIT_REF_MISSING"
  | "COMMIT_REF_CORRUPT"
  | "COMMIT_INCOMPLETE"
  | "COMMIT_SYMLINK"
  | "COMMIT_RECOVERY_REJECTED";

export class DurableCommitError extends Error {
  readonly code: DurableCommitErrorCode;
  constructor(code: DurableCommitErrorCode, message: string) {
    super(message);
    this.name = "DurableCommitError";
    this.code = code;
  }
}

export interface DurableCommit {
  kind: typeof COMMIT_KIND;
  v: typeof COMMIT_VERSION;
  operationId: string;
  runId: string;
  at: string;
  stage: string;
  status: string;
  hashes: {
    "evidence.json": string;
    "manifest.json": string;
    "checkpoint.json"?: string;
  };
  evidenceContentSha256: string;
}

const HEX64 = /^[a-f0-9]{64}$/;

function isNonEmptyString(v: unknown): v is string {
  return typeof v === "string" && v.length > 0;
}

/**
 * Strict schema validation. Throws DurableCommitError — never returns a
 * partially trusted object.
 */
export function parseDurableCommit(raw: string): DurableCommit {
  if (raw == null || typeof raw !== "string" || raw.trim() === "") {
    throw new DurableCommitError("COMMIT_MALFORMED", "commit marker empty");
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new DurableCommitError(
      "COMMIT_MALFORMED",
      "commit marker truncated or invalid JSON",
    );
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new DurableCommitError(
      "COMMIT_SCHEMA",
      "commit marker is not an object",
    );
  }
  const o = parsed as Record<string, unknown>;
  if (o.kind !== COMMIT_KIND) {
    throw new DurableCommitError("COMMIT_SCHEMA", "commit kind invalid");
  }
  if (o.v !== COMMIT_VERSION) {
    throw new DurableCommitError("COMMIT_SCHEMA", "commit version unsupported");
  }
  if (!isNonEmptyString(o.operationId)) {
    throw new DurableCommitError("COMMIT_SCHEMA", "operationId required");
  }
  if (!isNonEmptyString(o.runId)) {
    throw new DurableCommitError("COMMIT_SCHEMA", "runId required");
  }
  if (!isNonEmptyString(o.at)) {
    throw new DurableCommitError("COMMIT_SCHEMA", "at required");
  }
  if (!isNonEmptyString(o.stage)) {
    throw new DurableCommitError("COMMIT_SCHEMA", "stage required");
  }
  if (!isNonEmptyString(o.status)) {
    throw new DurableCommitError("COMMIT_SCHEMA", "status required");
  }
  if (!isNonEmptyString(o.evidenceContentSha256) || !HEX64.test(o.evidenceContentSha256)) {
    throw new DurableCommitError(
      "COMMIT_SCHEMA",
      "evidenceContentSha256 invalid",
    );
  }
  if (!o.hashes || typeof o.hashes !== "object" || Array.isArray(o.hashes)) {
    throw new DurableCommitError("COMMIT_SCHEMA", "hashes required");
  }
  const hashes = o.hashes as Record<string, unknown>;
  const allowed = new Set(["evidence.json", "manifest.json", "checkpoint.json"]);
  for (const key of Object.keys(hashes)) {
    if (!allowed.has(key)) {
      throw new DurableCommitError(
        "COMMIT_SCHEMA",
        "unexpected hash entry",
      );
    }
    // Reject path traversal via hash keys
    if (key.includes("..") || key.includes("/") || key.includes("\\")) {
      throw new DurableCommitError(
        "COMMIT_SCHEMA",
        "hash key path traversal rejected",
      );
    }
    if (typeof hashes[key] !== "string" || !HEX64.test(hashes[key] as string)) {
      throw new DurableCommitError("COMMIT_SCHEMA", `hash for ${key} invalid`);
    }
  }
  if (typeof hashes["evidence.json"] !== "string") {
    throw new DurableCommitError("COMMIT_SCHEMA", "evidence.json hash required");
  }
  if (typeof hashes["manifest.json"] !== "string") {
    throw new DurableCommitError("COMMIT_SCHEMA", "manifest.json hash required");
  }

  return {
    kind: COMMIT_KIND,
    v: COMMIT_VERSION,
    operationId: o.operationId,
    runId: o.runId,
    at: o.at,
    stage: o.stage,
    status: o.status,
    hashes: {
      "evidence.json": hashes["evidence.json"] as string,
      "manifest.json": hashes["manifest.json"] as string,
      ...(typeof hashes["checkpoint.json"] === "string"
        ? { "checkpoint.json": hashes["checkpoint.json"] as string }
        : {}),
    },
    evidenceContentSha256: o.evidenceContentSha256,
  };
}

export function writeDurableCommit(
  storePath: string,
  commit: Omit<DurableCommit, "kind" | "v" | "hashes"> & {
    hashes?: DurableCommit["hashes"];
  },
): DurableCommit {
  const base = assertStoreBoundary(storePath);
  const evidencePath = containedArtifactPath(base, "evidence.json");
  const manifestPath = containedArtifactPath(base, "manifest.json");
  const hashes: DurableCommit["hashes"] = {
    "evidence.json": rawFileSha256(evidencePath),
    "manifest.json": rawFileSha256(manifestPath),
  };
  const cp = path.join(base, "checkpoint.json");
  if (existsSync(cp)) {
    assertNotSymlink(cp, "checkpoint.json");
    hashes["checkpoint.json"] = rawFileSha256(cp);
  }
  const body: DurableCommit = {
    kind: COMMIT_KIND,
    v: COMMIT_VERSION,
    operationId: commit.operationId,
    runId: commit.runId,
    at: commit.at,
    stage: commit.stage,
    status: commit.status,
    hashes,
    evidenceContentSha256: commit.evidenceContentSha256,
  };
  const target = containedArtifactPath(base, COMMIT_FILE);
  atomicWrite(target, JSON.stringify(body, null, 2));
  return body;
}

/**
 * Read and parse commit marker. Returns null only when the file is absent.
 * Malformed content throws DurableCommitError (not SyntaxError).
 */
export function readDurableCommit(storePath: string): DurableCommit | null {
  const base = assertStoreBoundary(storePath);
  const p = path.join(base, COMMIT_FILE);
  if (!existsSync(p)) return null;
  try {
    assertNotSymlink(p, COMMIT_FILE);
  } catch (err) {
    if (err instanceof AssurancePathError) {
      throw new DurableCommitError("COMMIT_SYMLINK", "commit marker is a symlink");
    }
    throw err;
  }
  const raw = readFileNoFollow(p).toString("utf8");
  return parseDurableCommit(raw);
}

export function verifyDurableCommit(
  storePath: string,
  expected?: { operationId?: string; runId?: string },
): {
  ok: boolean;
  detail: string;
  code?: DurableCommitErrorCode;
  commit: DurableCommit | null;
} {
  let commit: DurableCommit | null;
  try {
    commit = readDurableCommit(storePath);
  } catch (err) {
    if (err instanceof DurableCommitError) {
      return {
        ok: false,
        detail: err.message,
        code: err.code,
        commit: null,
      };
    }
    if (err instanceof AssurancePathError) {
      return {
        ok: false,
        detail: err.message,
        code:
          err.reason === "SYMLINK_DETECTED"
            ? "COMMIT_SYMLINK"
            : "COMMIT_RECOVERY_REJECTED",
        commit: null,
      };
    }
    return {
      ok: false,
      detail: err instanceof Error ? err.message : String(err),
      code: "COMMIT_RECOVERY_REJECTED",
      commit: null,
    };
  }

  if (!commit) {
    return {
      ok: false,
      detail: "durable-commit.json missing",
      code: "COMMIT_MISSING",
      commit: null,
    };
  }

  if (expected?.operationId && commit.operationId !== expected.operationId) {
    return {
      ok: false,
      detail: "commit operationId mismatch",
      code: "COMMIT_MISMATCH",
      commit,
    };
  }
  if (expected?.runId && commit.runId !== expected.runId) {
    return {
      ok: false,
      detail: "commit runId mismatch",
      code: "COMMIT_MISMATCH",
      commit,
    };
  }

  const base = assertStoreBoundary(storePath);
  for (const [name, declared] of Object.entries(commit.hashes)) {
    let filePath: string;
    try {
      filePath = containedArtifactPath(base, name);
    } catch (err) {
      return {
        ok: false,
        detail:
          err instanceof Error ? err.message : `unsafe commit ref ${name}`,
        code: "COMMIT_SYMLINK",
        commit,
      };
    }
    if (!existsSync(filePath)) {
      return {
        ok: false,
        detail: `commit references missing ${name}`,
        code: "COMMIT_REF_MISSING",
        commit,
      };
    }
    let actual: string;
    try {
      actual = rawFileSha256(filePath);
    } catch (err) {
      return {
        ok: false,
        detail:
          err instanceof Error
            ? err.message
            : `cannot hash ${name}`,
        code: "COMMIT_REF_CORRUPT",
        commit,
      };
    }
    if (actual !== declared) {
      return {
        ok: false,
        detail: `commit hash mismatch for ${name}`,
        code: "COMMIT_INTEGRITY",
        commit,
      };
    }
  }

  return { ok: true, detail: "durable commit hashes match", commit };
}
