/**
 * Local allowlisted fixture adapter.
 * Only reads files under registered localRoots; no remote fetch.
 */

import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { DiscoveryFsError, readFileNoFollow } from "../../discovery/safe-fs";
import type { ResearchSourceAdapter, ResearchSourceResult, RawResearchDocument } from "./adapter";
import { MAX_DOCUMENT_BYTES, PARSER_VERSION } from "./adapter";
import { getRegisteredSource } from "./registry";

export interface LocalFixtureAdapterOptions {
  sourceId?: string;
  /** Absolute repo root. Defaults to process.cwd(). */
  repoRoot?: string;
  /** Extra relative directories to scan (must still resolve under an allowed root). */
  extraRelativeDirs?: string[];
  /**
   * When set, replaces registered localRoots for this adapter instance.
   * Paths must still resolve inside the repo root (path-escape protected).
   */
  localRootsOverride?: string[];
}

function sha256(content: string): string {
  return createHash("sha256").update(content, "utf8").digest("hex");
}

function isPathInside(root: string, candidate: string): boolean {
  const rel = path.relative(root, candidate);
  return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
}

async function listJsonFiles(dir: string): Promise<string[]> {
  const out: string[] = [];
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const ent of entries) {
    const full = path.join(dir, ent.name);
    // Skip symlink entries during walk — leaf reads also use O_NOFOLLOW.
    if (ent.isSymbolicLink()) continue;
    if (ent.isDirectory()) {
      out.push(...(await listJsonFiles(full)));
    } else if (ent.isFile() && ent.name.endsWith(".json")) {
      out.push(full);
    }
  }
  return out;
}

export function createLocalFixtureAdapter(
  options: LocalFixtureAdapterOptions = {}
): ResearchSourceAdapter {
  const sourceId = options.sourceId ?? "src-local-synthetic";
  const repoRoot = path.resolve(options.repoRoot ?? process.cwd());
  const registered = getRegisteredSource(sourceId);

  return {
    id: sourceId,
    sourceType: registered?.sourceType ?? "synthetic-lab",
    async fetchUpdates(cursor?: string): Promise<ResearchSourceResult> {
      void cursor;
      const failures: ResearchSourceResult["failures"] = [];
      if (!registered || !registered.enabled) {
        return {
          documents: [],
          failures: [
            {
              code: "SOURCE_DISABLED",
              message: `Source ${sourceId} is not enabled in the registry.`,
              retriable: false,
            },
          ],
        };
      }

      const relativeDirs = [
        ...(options.localRootsOverride ?? registered.localRoots),
        ...(options.extraRelativeDirs ?? []),
      ];
      const allowedRoots = relativeDirs.map((r) => path.resolve(repoRoot, r));
      for (const root of allowedRoots) {
        if (!isPathInside(repoRoot, root)) {
          failures.push({
            code: "PATH_ESCAPE",
            message: `Rejected local root outside repo: ${root}`,
            retriable: false,
          });
        }
      }

      const documents: RawResearchDocument[] = [];
      const seenHashes = new Set<string>();

      for (const root of allowedRoots) {
        if (!isPathInside(repoRoot, root)) continue;
        const files = await listJsonFiles(root);
        for (const file of files) {
          if (!isPathInside(root, file) && !allowedRoots.some((r) => isPathInside(r, file))) {
            failures.push({
              code: "PATH_ESCAPE",
              message: `Rejected file outside allowlisted roots: ${file}`,
              retriable: false,
            });
            continue;
          }
          try {
            // TOCTOU-safe: open O_NOFOLLOW, fstat+read on the same fd (never stat-then-readFile).
            let content: string;
            try {
              content = (await readFileNoFollow(file, {
                maxBytes: MAX_DOCUMENT_BYTES,
                encoding: "utf8",
              })) as string;
            } catch (err) {
              if (err instanceof DiscoveryFsError && err.code === "FILE_TOO_LARGE") {
                failures.push({
                  code: "DOCUMENT_TOO_LARGE",
                  message: `Oversized document (>${MAX_DOCUMENT_BYTES} bytes): ${file}`,
                  retriable: false,
                });
                continue;
              }
              if (err instanceof DiscoveryFsError && err.code === "SYMLINK_REFUSED") {
                failures.push({
                  code: "SYMLINK_REFUSED",
                  message: `Refused symlink leaf: ${file}`,
                  retriable: false,
                });
                continue;
              }
              throw err;
            }
            const hash = sha256(content);
            if (seenHashes.has(hash)) {
              failures.push({
                code: "DUPLICATE_DOCUMENT",
                message: `Duplicate content hash skipped: ${file}`,
                retriable: false,
              });
              continue;
            }
            seenHashes.add(hash);

            let parsed: Record<string, unknown>;
            try {
              parsed = JSON.parse(content) as Record<string, unknown>;
            } catch {
              failures.push({
                code: "MALFORMED_JSON",
                message: `Malformed JSON: ${file}`,
                retriable: false,
              });
              continue;
            }

            const documentId =
              typeof parsed.documentId === "string"
                ? parsed.documentId
                : path.basename(file, ".json");

            const publicationType =
              typeof parsed.publicationType === "string"
                ? (parsed.publicationType as RawResearchDocument["publicationType"])
                : registered.publicationType;

            const isSecondary =
              publicationType === "news" ||
              publicationType === "commentary" ||
              parsed.isSecondaryReporting === true;

            documents.push({
              documentId,
              sourceId,
              sourceType: registered.sourceType,
              publicationType,
              title: typeof parsed.title === "string" ? parsed.title : documentId,
              organizationOrAuthor:
                typeof parsed.organizationOrAuthor === "string"
                  ? parsed.organizationOrAuthor
                  : registered.organizationOrAuthor,
              urlOrPath: path.relative(repoRoot, file),
              publicationDate:
                typeof parsed.publicationDate === "string"
                  ? parsed.publicationDate
                  : undefined,
              lastUpdated:
                typeof parsed.lastUpdated === "string" ? parsed.lastUpdated : undefined,
              documentVersion:
                typeof parsed.documentVersion === "string"
                  ? parsed.documentVersion
                  : undefined,
              content,
              contentSha256: hash,
              retrievedAt: new Date().toISOString(),
              authenticity: "ALLOWLISTED_LOCAL",
              parserVersion: PARSER_VERSION,
              isSecondaryReporting: isSecondary,
              supersedes: Array.isArray(parsed.supersedes)
                ? (parsed.supersedes as string[])
                : undefined,
              supersededBy: Array.isArray(parsed.supersededBy)
                ? (parsed.supersededBy as string[])
                : undefined,
              structuredClaims: parsed.claims ?? parsed.finding ?? parsed,
            });
          } catch (err) {
            failures.push({
              code: "READ_FAILURE",
              message: `Failed to read ${file}: ${err instanceof Error ? err.message : String(err)}`,
              retriable: true,
            });
          }
        }
      }

      documents.sort((a, b) => a.documentId.localeCompare(b.documentId));
      return { documents, failures };
    },
  };
}

/**
 * Reject remote fetch attempts — v1 remote adapters are not enabled.
 * Callers must not use this to fetch arbitrary URLs.
 */
export function rejectUntrustedRemoteFetch(url: string): never {
  throw new Error(
    `Remote research fetch rejected (SSRF protection / unregistered source): ${url}`
  );
}
