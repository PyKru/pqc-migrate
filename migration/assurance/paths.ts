/**
 * Canonical path containment for assurance stores.
 * runId must never escape the assurance root.
 */
import path from "node:path";

export class AssurancePathError extends Error {
  readonly code = "ASSURANCE_PATH" as const;
  constructor(message: string) {
    super(message);
    this.name = "AssurancePathError";
  }
}

/** UUID or safe slug — no separators, dots, or traversal. */
const SAFE_RUN_ID = /^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/;

export function assertSafeRunId(runId: string): string {
  if (!runId || typeof runId !== "string") {
    throw new AssurancePathError("runId is required");
  }
  if (runId.includes("\0")) {
    throw new AssurancePathError("runId contains NUL");
  }
  if (
    runId.includes("..") ||
    runId.includes("/") ||
    runId.includes("\\") ||
    runId.includes(":")
  ) {
    throw new AssurancePathError(
      `runId path traversal rejected: ${JSON.stringify(runId)}`,
    );
  }
  if (!SAFE_RUN_ID.test(runId)) {
    throw new AssurancePathError(
      `runId must match ${SAFE_RUN_ID}: ${JSON.stringify(runId)}`,
    );
  }
  return runId;
}

/**
 * Join root + runId and prove the resolved path stays under root.
 */
export function containedStorePath(root: string, runId: string): string {
  const safeId = assertSafeRunId(runId);
  const base = path.resolve(root);
  const storePath = path.resolve(base, safeId);
  const rel = path.relative(base, storePath);
  if (
    rel.startsWith("..") ||
    path.isAbsolute(rel) ||
    rel === "" // identical to root — not a child run dir
  ) {
    throw new AssurancePathError(
      `store path escapes assurance root: ${storePath} (root=${base})`,
    );
  }
  // Reject symlink escape at creation time when target already exists as link outside — best-effort
  return storePath;
}
