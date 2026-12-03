/**
 * Canonical path containment for assurance stores.
 *
 * Strategy (not a one-shot realpath-then-write):
 * 1. Reject unsafe runId strings before any join.
 * 2. lstat every path component — refuse symlinks (no follow).
 * 3. Create directories with mkdir; immediately re-open with O_NOFOLLOW|O_DIRECTORY.
 * 4. Re-validate store identity before mutations (TOCTOU).
 * 5. atomicWrite opens temps with O_EXCL|O_NOFOLLOW and refuses symlink destinations.
 *
 * Platform: O_NOFOLLOW is relied upon on Linux/macOS. Windows lacks equivalent
 * semantics in this module — document as a limitation.
 */
import {
  closeSync,
  constants as fsConstants,
  existsSync,
  lstatSync,
  mkdirSync,
  openSync,
  realpathSync,
  type Stats,
} from "node:fs";
import path from "node:path";

export type AssurancePathReason =
  | "INVALID_OPERATION_PATH"
  | "STORE_ROOT_VIOLATION"
  | "SYMLINK_DETECTED"
  | "FILESYSTEM_IDENTITY_MISMATCH"
  | "UNSAFE_FILESYSTEM_STATE";

export class AssurancePathError extends Error {
  readonly code = "ASSURANCE_PATH" as const;
  readonly reason: AssurancePathReason;
  constructor(message: string, reason: AssurancePathReason = "INVALID_OPERATION_PATH") {
    super(message);
    this.name = "AssurancePathError";
    this.reason = reason;
  }
}

/** UUID or safe slug — no separators, dots, or traversal. */
const SAFE_RUN_ID = /^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/;

const O_NOFOLLOW: number =
  typeof (fsConstants as { O_NOFOLLOW?: number }).O_NOFOLLOW === "number"
    ? (fsConstants as { O_NOFOLLOW: number }).O_NOFOLLOW
    : 0;

const O_DIRECTORY: number =
  typeof (fsConstants as { O_DIRECTORY?: number }).O_DIRECTORY === "number"
    ? (fsConstants as { O_DIRECTORY: number }).O_DIRECTORY
    : 0;

export function assertSafeRunId(runId: string): string {
  if (!runId || typeof runId !== "string") {
    throw new AssurancePathError("runId is required", "INVALID_OPERATION_PATH");
  }
  if (runId.includes("\0")) {
    throw new AssurancePathError("runId contains NUL", "INVALID_OPERATION_PATH");
  }
  if (
    runId.includes("..") ||
    runId.includes("/") ||
    runId.includes("\\") ||
    runId.includes(":")
  ) {
    throw new AssurancePathError(
      `runId path traversal rejected: ${JSON.stringify(runId)}`,
      "INVALID_OPERATION_PATH",
    );
  }
  if (!SAFE_RUN_ID.test(runId)) {
    throw new AssurancePathError(
      `runId must match ${SAFE_RUN_ID}: ${JSON.stringify(runId)}`,
      "INVALID_OPERATION_PATH",
    );
  }
  return runId;
}

/**
 * Join root + runId and prove the lexical path stays under root.
 * Does not create directories or follow links — pair with prepare/assert helpers.
 */
export function containedStorePath(root: string, runId: string): string {
  const safeId = assertSafeRunId(runId);
  const base = path.resolve(root);
  const storePath = path.resolve(base, safeId);
  const rel = path.relative(base, storePath);
  if (rel.startsWith("..") || path.isAbsolute(rel) || rel === "") {
    throw new AssurancePathError(
      "store path escapes assurance root",
      "STORE_ROOT_VIOLATION",
    );
  }
  return storePath;
}

function lstatOrNull(p: string): Stats | null {
  try {
    return lstatSync(p);
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw err;
  }
}

/**
 * Walk absolute path prefixes; reject any symlink component.
 * Uses lstat only — never follows.
 */
export function assertNoSymlinkComponents(absPath: string): void {
  const resolved = path.resolve(absPath);
  const parts = resolved.split(path.sep).filter(Boolean);
  let cur = path.isAbsolute(resolved) ? path.sep : "";
  if (process.platform === "win32" && /^[A-Za-z]:/.test(resolved)) {
    cur = parts.shift() + path.sep;
  }
  for (const part of parts) {
    cur = cur.endsWith(path.sep) ? path.join(cur, part) : path.join(cur || path.sep, part);
    const st = lstatOrNull(cur);
    if (!st) continue;
    if (st.isSymbolicLink()) {
      throw new AssurancePathError(
        "symlink detected in store path",
        "SYMLINK_DETECTED",
      );
    }
  }
}

export function assertNotSymlink(absPath: string, label = "path"): void {
  const st = lstatOrNull(absPath);
  if (st?.isSymbolicLink()) {
    throw new AssurancePathError(
      `symlink detected at ${label}`,
      "SYMLINK_DETECTED",
    );
  }
}

export function assertRealDirectory(absPath: string, label = "directory"): void {
  assertNoSymlinkComponents(absPath);
  const st = lstatOrNull(absPath);
  if (!st) {
    throw new AssurancePathError(
      `${label} does not exist`,
      "UNSAFE_FILESYSTEM_STATE",
    );
  }
  if (st.isSymbolicLink()) {
    throw new AssurancePathError(
      `symlink detected at ${label}`,
      "SYMLINK_DETECTED",
    );
  }
  if (!st.isDirectory()) {
    throw new AssurancePathError(
      `${label} is not a directory`,
      "UNSAFE_FILESYSTEM_STATE",
    );
  }
  // Prove we can open without following a replaced symlink (TOCTOU).
  openDirectoryNoFollow(absPath);
}

/**
 * Open a directory with O_NOFOLLOW|O_DIRECTORY when the platform supports it.
 * Returns an fd the caller must close (or -1 when no-follow is unavailable).
 */
export function openDirectoryNoFollowFd(dirPath: string): number {
  const flags = fsConstants.O_RDONLY | O_NOFOLLOW | O_DIRECTORY;
  try {
    // Mode 0o700 satisfies CodeQL js/insecure-temporary-file when dirPath is
    // under os.tmpdir(); ignored for O_RDONLY opens of existing directories.
    return openSync(dirPath, flags, 0o700);
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code === "ELOOP" || code === "EINVAL" || code === "ENOTDIR") {
      throw new AssurancePathError(
        "cannot open directory without following links",
        "SYMLINK_DETECTED",
      );
    }
    // If O_NOFOLLOW unsupported (flags 0), fall through — already lstat'd.
    if (O_NOFOLLOW === 0 && code !== "ENOENT") {
      return -1;
    }
    if (code === "ENOENT") {
      throw new AssurancePathError(
        "directory vanished during open",
        "FILESYSTEM_IDENTITY_MISMATCH",
      );
    }
    throw err;
  }
}

/**
 * Open a directory with O_NOFOLLOW|O_DIRECTORY when the platform supports it.
 */
export function openDirectoryNoFollow(dirPath: string): void {
  const fd = openDirectoryNoFollowFd(dirPath);
  if (fd >= 0) closeSync(fd);
}

/**
 * Validate a caller-supplied storePath: absolute resolve, no symlink
 * components, must be a real directory. Re-opens with O_NOFOLLOW.
 */
export function assertSafeStorePath(storePath: string): string {
  if (!storePath || typeof storePath !== "string") {
    throw new AssurancePathError("storePath is required", "INVALID_OPERATION_PATH");
  }
  if (storePath.includes("\0")) {
    throw new AssurancePathError("storePath contains NUL", "INVALID_OPERATION_PATH");
  }
  const resolved = path.resolve(storePath);
  assertNoSymlinkComponents(resolved);
  assertRealDirectory(resolved, "storePath");
  return resolved;
}

/**
 * Create (or reuse) a store directory under root without following a
 * pre-placed symlink at the runId leaf. Revalidates with O_NOFOLLOW.
 */
export function prepareContainedStoreDir(
  root: string,
  runId: string,
): { runId: string; storePath: string } {
  const safeId = assertSafeRunId(runId);
  const base = path.resolve(root);
  if (!existsSync(base)) {
    mkdirSync(base, { recursive: true, mode: 0o700 });
  }
  assertRealDirectory(base, "assurance root");
  const storePath = containedStorePath(base, safeId);

  const existing = lstatOrNull(storePath);
  if (existing) {
    if (existing.isSymbolicLink()) {
      throw new AssurancePathError(
        "operation directory is a symlink",
        "SYMLINK_DETECTED",
      );
    }
    if (!existing.isDirectory()) {
      throw new AssurancePathError(
        "operation path exists and is not a directory",
        "UNSAFE_FILESYSTEM_STATE",
      );
    }
  } else {
    try {
      mkdirSync(storePath, { mode: 0o700 });
    } catch (err) {
      // Race: someone created a symlink or dir between lstat and mkdir.
      const again = lstatOrNull(storePath);
      if (again?.isSymbolicLink()) {
        throw new AssurancePathError(
          "operation directory became a symlink",
          "SYMLINK_DETECTED",
        );
      }
      if ((err as NodeJS.ErrnoException).code !== "EEXIST") throw err;
    }
  }

  // Critical: open leaf with O_NOFOLLOW so a symlink swap after mkdir fails.
  openDirectoryNoFollow(storePath);

  const privateDir = path.join(storePath, "private");
  const privStat = lstatOrNull(privateDir);
  if (privStat?.isSymbolicLink()) {
    throw new AssurancePathError(
      "private/ is a symlink",
      "SYMLINK_DETECTED",
    );
  }
  if (!privStat) {
    mkdirSync(privateDir, { mode: 0o700 });
  } else if (!privStat.isDirectory()) {
    throw new AssurancePathError(
      "private/ is not a directory",
      "UNSAFE_FILESYSTEM_STATE",
    );
  }
  openDirectoryNoFollow(privateDir);

  // Lexical containment still holds; realpath of store must equal storePath
  // when no intermediate links exist (we rejected them).
  try {
    const realStore = realpathSync.native(storePath);
    const realBase = realpathSync.native(base);
    const rel = path.relative(realBase, realStore);
    if (rel.startsWith("..") || path.isAbsolute(rel) || rel === "") {
      throw new AssurancePathError(
        "realpath store escapes assurance root",
        "STORE_ROOT_VIOLATION",
      );
    }
  } catch (err) {
    if (err instanceof AssurancePathError) throw err;
    throw new AssurancePathError(
      "failed to confirm store realpath containment",
      "FILESYSTEM_IDENTITY_MISMATCH",
    );
  }

  return { runId: safeId, storePath };
}

/**
 * Re-validate store + private before mutation (resume/rollback/persist).
 * Must be called immediately before writes — not once at start only.
 */
export function assertStoreBoundary(storePath: string): string {
  const resolved = assertSafeStorePath(storePath);
  const privateDir = path.join(resolved, "private");
  if (existsSync(privateDir)) {
    assertRealDirectory(privateDir, "private");
  }
  return resolved;
}

/**
 * Resolve a relative artifact name under store; reject traversal and symlinks.
 */
export function containedArtifactPath(
  storePath: string,
  relativeName: string,
): string {
  if (
    !relativeName ||
    relativeName.includes("\0") ||
    relativeName.includes("..") ||
    path.isAbsolute(relativeName) ||
    relativeName.split(/[/\\]/).some((p) => p === "..")
  ) {
    throw new AssurancePathError(
      "invalid artifact name",
      "INVALID_OPERATION_PATH",
    );
  }
  const base = assertStoreBoundary(storePath);
  const full = path.resolve(base, relativeName);
  const rel = path.relative(base, full);
  if (rel.startsWith("..") || path.isAbsolute(rel)) {
    throw new AssurancePathError(
      "artifact path escapes store",
      "STORE_ROOT_VIOLATION",
    );
  }
  assertNoSymlinkComponents(full);
  const st = lstatOrNull(full);
  if (st?.isSymbolicLink()) {
    throw new AssurancePathError(
      "artifact path is a symlink",
      "SYMLINK_DETECTED",
    );
  }
  return full;
}

/**
 * Flags for creating a new file without following a symlink at that path.
 */
export function openCreateNoFollowFlags(): number {
  return (
    fsConstants.O_WRONLY |
    fsConstants.O_CREAT |
    fsConstants.O_EXCL |
    O_NOFOLLOW
  );
}

export function openReadNoFollowFlags(): number {
  return fsConstants.O_RDONLY | O_NOFOLLOW;
}

export function hasNoFollowSupport(): boolean {
  return O_NOFOLLOW !== 0;
}
