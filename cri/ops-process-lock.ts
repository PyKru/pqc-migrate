/**
 * OPS-HARDEN — same-host process-exclusive reconcile lock.
 *
 * Complements the in-store cooperative `reconciliationLock` (L-OPS-02 residual).
 * Uses O_EXCL create of `reconcile.process.lock` under the CRI store root.
 * Does **not** claim multi-host / distributed locking (L-OPS-03 / scale remain out of scope).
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
  AssuranceLockError,
  type StoreLock,
} from "../migration/assurance/lock";
import {
  assertNotSymlink,
  assertSafeStorePath,
  openCreateNoFollowFlags,
} from "../migration/assurance/paths";
import { CriDomainError } from "./errors";

export const CRI_RECONCILE_PROCESS_LOCK_FILE = "reconcile.process.lock" as const;

export type CriReconcileProcessLock = StoreLock & {
  mode: "process_exclusive_o_excl";
};

/**
 * Acquire a same-host process-exclusive lock for operational reconciliation.
 * Stale locks from dead PIDs are cleared once; live holders fail closed.
 */
export function acquireCriReconcileProcessLock(
  storeRoot: string,
): CriReconcileProcessLock {
  let safe: string;
  try {
    safe = assertSafeStorePath(storeRoot);
  } catch (err) {
    throw new CriDomainError(
      "INVALID_ARGUMENT",
      `CRI store root unsafe for process lock: ${err instanceof Error ? err.message : String(err)}`,
    );
  }
  const lockPath = path.join(safe, CRI_RECONCILE_PROCESS_LOCK_FILE);
  assertNotSymlink(lockPath, CRI_RECONCILE_PROCESS_LOCK_FILE);
  try {
    return createLock(lockPath);
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code !== "EEXIST") {
      if (err instanceof AssuranceLockError) {
        throw new CriDomainError("LIFECYCLE_VIOLATION", err.message);
      }
      throw err;
    }
    if (tryClearStaleLock(lockPath)) {
      try {
        return createLock(lockPath);
      } catch (err2) {
        if ((err2 as NodeJS.ErrnoException).code === "EEXIST") {
          throw new CriDomainError(
            "LIFECYCLE_VIOLATION",
            `Another process holds the CRI reconcile process lock at ${lockPath}`,
          );
        }
        throw err2;
      }
    }
    throw new CriDomainError(
      "LIFECYCLE_VIOLATION",
      `Another process holds the CRI reconcile process lock at ${lockPath}`,
    );
  }
}

function createLock(lockPath: string): CriReconcileProcessLock {
  const fd = openSync(lockPath, openCreateNoFollowFlags(), 0o600);
  writeSync(
    fd,
    Buffer.from(
      JSON.stringify({
        pid: process.pid,
        at: new Date().toISOString(),
        purpose: "cri_operational_reconciliation",
      }),
    ),
  );
  let released = false;
  return {
    lockPath,
    mode: "process_exclusive_o_excl",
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
      return false;
    } catch {
      unlinkSync(lockPath);
      return true;
    }
  } catch {
    return false;
  }
}

export function withCriReconcileProcessLock<T>(
  storeRoot: string,
  fn: () => T,
): T {
  const lock = acquireCriReconcileProcessLock(storeRoot);
  try {
    return fn();
  } finally {
    lock.release();
  }
}
