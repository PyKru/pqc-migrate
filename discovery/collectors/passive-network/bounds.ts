/** Resource bounds for passive telemetry ingestion. */

import path from "node:path";

export const DEFAULT_MAX_RECORD_BYTES = 64_000;
export const DEFAULT_MAX_LINE_LENGTH = 64_000;
export const DEFAULT_MAX_FILES_PER_ROOT = 500;

export function isPathInside(root: string, candidate: string): boolean {
  const rel = path.relative(root, candidate);
  return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
}
