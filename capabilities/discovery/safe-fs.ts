/**
 * CRI-Discovery TOCTOU-safe filesystem helpers — SoT after CRI-TRANSFORM-01-B32
 * leaf extract (TX-P4-DISC first reversible leaf).
 *
 * Extracted from `discovery/safe-fs.ts` (compatibility re-export retained at
 * old path). Node-only leaf used by collectors. Does not merge Model A/B
 * inventories (ADR 0002). Holds unchanged.
 */

import {
  closeSync,
  constants as fsConstants,
  fstatSync,
  openSync,
  readSync,
} from "node:fs";
import { promises as fsp } from "node:fs";

/** Linux/macOS: O_NOFOLLOW present. When absent (e.g. some Windows Node builds), flag is 0 — leaf symlink refusal relies on ELOOP only when the platform enforces no-follow. */
const O_NOFOLLOW: number =
  typeof (fsConstants as { O_NOFOLLOW?: number }).O_NOFOLLOW === "number"
    ? (fsConstants as { O_NOFOLLOW: number }).O_NOFOLLOW
    : 0;

export class DiscoveryFsError extends Error {
  readonly code: string;
  constructor(message: string, code: string) {
    super(message);
    this.name = "DiscoveryFsError";
    this.code = code;
  }
}

function openReadNoFollow(filePath: string): number {
  try {
    // Mode 0o600 satisfies CodeQL js/insecure-temporary-file when the path is
    // under os.tmpdir(); ignored for O_RDONLY opens of existing files.
    return openSync(filePath, fsConstants.O_RDONLY | O_NOFOLLOW, 0o600);
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code === "ELOOP") {
      throw new DiscoveryFsError("refusing symlink leaf", "SYMLINK_REFUSED");
    }
    throw err;
  }
}

/**
 * Read a regular file without following a leaf symlink.
 * Optionally enforce maxBytes using fstat on the opened fd.
 */
export function readFileNoFollowSync(
  filePath: string,
  options?: { maxBytes?: number; encoding?: BufferEncoding },
): Buffer | string {
  const fd = openReadNoFollow(filePath);
  try {
    const st = fstatSync(fd);
    if (!st.isFile()) {
      throw new DiscoveryFsError("not a regular file", "NOT_A_FILE");
    }
    if (options?.maxBytes !== undefined && st.size > options.maxBytes) {
      throw new DiscoveryFsError("file exceeds maxBytes", "FILE_TOO_LARGE");
    }
    const buf = Buffer.alloc(st.size);
    let off = 0;
    while (off < st.size) {
      const n = readSync(fd, buf, off, st.size - off, off);
      if (n <= 0) break;
      off += n;
    }
    return options?.encoding ? buf.toString(options.encoding) : buf;
  } finally {
    closeSync(fd);
  }
}

/** Async wrapper — still uses sync open/fstat/read for atomic no-follow semantics. */
export async function readFileNoFollow(
  filePath: string,
  options?: { maxBytes?: number; encoding?: BufferEncoding },
): Promise<Buffer | string> {
  // Yield once so callers remain async-friendly without using readFile TOCTOU.
  await Promise.resolve();
  return readFileNoFollowSync(filePath, options);
}

/** Async walk helper still uses lstat for directory traversal (skip links). */
export async function lstatNoThrow(filePath: string) {
  try {
    return await fsp.lstat(filePath);
  } catch {
    return null;
  }
}
