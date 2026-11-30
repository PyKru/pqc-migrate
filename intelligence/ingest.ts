/**
 * Research ingestion orchestrator — provenance first, validation never implied.
 */

import type { ResearchSourceAdapter, RawResearchDocument } from "./sources/adapter";
import { rejectUntrustedRemoteFetch } from "./sources/local-fixture";

export interface IngestOptions {
  adapters: ResearchSourceAdapter[];
  /** Hard deny of any remote URL attempt. */
  denyRemoteUrls?: boolean;
}

export interface IngestResult {
  documents: RawResearchDocument[];
  failures: Array<{ stage: string; code: string; message: string; retriable?: boolean }>;
}

export async function ingestResearchSources(
  options: IngestOptions
): Promise<IngestResult> {
  const documents: RawResearchDocument[] = [];
  const failures: IngestResult["failures"] = [];
  const seen = new Set<string>();

  for (const adapter of options.adapters) {
    try {
      const result = await adapter.fetchUpdates();
      for (const f of result.failures) {
        failures.push({
          stage: "ingest",
          code: f.code,
          message: `[${adapter.id}] ${f.message}`,
          retriable: f.retriable,
        });
      }
      for (const doc of result.documents) {
        // Defense in depth: never accept remote http(s) paths in v1 local mode
        if (
          options.denyRemoteUrls !== false &&
          /^https?:\/\//i.test(doc.urlOrPath)
        ) {
          failures.push({
            stage: "ingest",
            code: "REMOTE_URL_DENIED",
            message: `Rejected remote URL from adapter ${adapter.id}: ${doc.urlOrPath}`,
          });
          continue;
        }
        const key = `${doc.sourceId}|${doc.documentId}|${doc.contentSha256}`;
        if (seen.has(key)) {
          failures.push({
            stage: "ingest",
            code: "DUPLICATE",
            message: `Duplicate document ${doc.documentId}`,
          });
          continue;
        }
        seen.add(key);
        documents.push(doc);
      }
    } catch (err) {
      failures.push({
        stage: "ingest",
        code: "ADAPTER_FAILURE",
        message: `[${adapter.id}] ${err instanceof Error ? err.message : String(err)}`,
        retriable: true,
      });
    }
  }

  documents.sort((a, b) => a.documentId.localeCompare(b.documentId));
  return { documents, failures };
}

/** Explicit guard used by tests — arbitrary URL fetch is forbidden. */
export function assertNoArbitraryUrlFetch(url: string): void {
  if (/^https?:\/\//i.test(url) || url.startsWith("file:")) {
    rejectUntrustedRemoteFetch(url);
  }
}
