/**
 * Exclusive per-operation store lock — prevents concurrent workers from
 * racing the same migration run / checkpoint.
 */
import {
  closeSync,
  existsSync,
  openSync,
  readFileSync,
  unlinkSync,
  writeSync,
} from "node:fs";
import path from "node:path";
import {
  assertNotSymlink,
  assertSafeStorePath,
  openCreateNoFollowFlags,
} from "./paths";
import { AssurancePathError } from "./paths";

export class AssuranceLockError extends Error {
  readonly code = "ASSURANCE_LOCK" as const;
  constructor(message: string) {
    super(message);
    this.name = "AssuranceLockError";
  }
}

export interface StoreLock {
  lockPath: string;
  release: () => void;
}

/**
 * Acquire an exclusive lock for a store directory using O_EXCL create.
 * Stale locks from dead PIDs are cleared once; live holders fail closed.
 */
export function acquireStoreLock(storePath: string): StoreLock {
  const safe = assertSafeStorePath(storePath);
  const lockPath = path.join(safe, "operation.lock");
  assertNotSymlink(lockPath, "operation.lock");
  try {
    return createLock(lockPath);
  } catch (err) {
    if (err instanceof AssurancePathError) throw err;
    if ((err as NodeJS.ErrnoException).code !== "EEXIST") throw err;
    if (tryClearStaleLock(lockPath)) {
      try {
        return createLock(lockPath);
      } catch (err2) {
        if ((err2 as NodeJS.ErrnoException).code === "EEXIST") {
          throw new AssuranceLockError(
            `Another worker holds the operation lock at ${lockPath}`,
          );
        }
        throw err2;
      }
    }
    throw new AssuranceLockError(
      `Another worker holds the operation lock at ${lockPath}`,
    );
  }
}

function createLock(lockPath: string): StoreLock {
  // O_EXCL|O_NOFOLLOW — refuse creating/following a lock symlink.
  const fd = openSync(lockPath, openCreateNoFollowFlags(), 0o600);
  writeSync(
    fd,
    Buffer.from(
      JSON.stringify({
        pid: process.pid,
        at: new Date().toISOString(),
      }),
    ),
  );
  let released = false;
  return {
    lockPath,
    release: () => {
      if (released) return;
      released = true;
      try {
        closeSync(fd);
      } catch {
        /* already closed */
      }
      try {
        unlinkSync(lockPath);
      } catch {
        /* best-effort */
      }
    },
  };
}

function tryClearStaleLock(lockPath: string): boolean {
  if (!existsSync(lockPath)) return true;
  try {
    const body = JSON.parse(readFileSync(lockPath, "utf8")) as { pid?: number };
    if (typeof body.pid !== "number") return false;
    try {
      process.kill(body.pid, 0);
      return false; // process alive
    } catch {
      unlinkSync(lockPath);
      return true;
    }
  } catch {
    return false;
  }
}

export function withStoreLock<T>(storePath: string, fn: () => T): T {
  const lock = acquireStoreLock(storePath);
  try {
    return fn();
  } finally {
    lock.release();
  }
}
