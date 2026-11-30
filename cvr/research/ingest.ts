/**
 * Phase 2 M1 — bounded research artifact ingestion with provenance.
 */
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
  lstatSync,
} from "node:fs";
import path from "node:path";
import { CvrDomainError } from "../errors";
import { contentSha256, newCvrId } from "../ids";
import type { CvrCaseService } from "../service";
import type { CvrCaseStore } from "../store";
import type {
  CorrectionStatus,
  CvrId,
} from "../types";
import { ALLOWED_CONTENT_TYPES, CVR_RESEARCH_PARSER_VERSION, MAX_ARTIFACT_BYTES } from "./constants";
import { assertSourceEnabled, getResearchSource } from "./registry";

export { getResearchSource };

export interface ResearchArtifactInput {
  /** Absolute or repo-relative path to artifact bytes. */
  artifactPath: string;
  sourceId: string;
  title?: string;
  publisher?: string;
  publishedAt?: string;
  sourceRevision?: string;
  contentType?: string;
  supersedesDisclosureId?: CvrId;
  correctionStatus?: CorrectionStatus;
  seed?: string;
  /** When true, treat as unavailable (no bytes). */
  unavailable?: boolean;
}

export interface IngestResearchResult {
  created: boolean;
  artifactStoredPath?: string;
  warnings: string[];
}

function sha256Buffer(buf: Buffer): string {
  return createHash("sha256").update(buf).digest("hex");
}

function resolveUnderRepo(repoRoot: string, candidate: string): string {
  const abs = path.resolve(repoRoot, candidate);
  const rel = path.relative(repoRoot, abs);
  if (rel.startsWith("..") || path.isAbsolute(rel)) {
    throw new CvrDomainError(
      "INGEST_REJECTED",
      `artifact path escapes repo root: ${candidate}`,
    );
  }
  return abs;
}

function assertSafeArtifactPath(filePath: string): void {
  try {
    const st = lstatSync(filePath);
    if (st.isSymbolicLink()) {
      throw new CvrDomainError(
        "INGEST_REJECTED",
        `symlink artifact refused: ${filePath}`,
      );
    }
    if (!st.isFile()) {
      throw new CvrDomainError(
        "INGEST_REJECTED",
        `artifact is not a regular file: ${filePath}`,
      );
    }
  } catch (err) {
    if (err instanceof CvrDomainError) throw err;
    throw new CvrDomainError(
      "INGEST_REJECTED",
      `cannot stat artifact: ${(err as Error).message}`,
    );
  }
}

function mapAuthenticity(
  sourceEnabled: boolean,
  digestOk: boolean,
  unavailable: boolean,
): "UNAVAILABLE" | "AUTHENTICATION_FAILED" | "AUTHENTICATED" {
  if (unavailable) return "UNAVAILABLE";
  if (!sourceEnabled) return "AUTHENTICATION_FAILED";
  if (!digestOk) return "AUTHENTICATION_FAILED";
  return "AUTHENTICATED";
}

/**
 * Ingest a local allowlisted research artifact into a CVR case.
 * Preserves original bytes under the case artifact directory (never overwrite).
 */
export function ingestResearchArtifact(
  service: CvrCaseService,
  store: CvrCaseStore,
  caseId: CvrId,
  input: ResearchArtifactInput,
  options?: { repoRoot?: string },
): IngestResearchResult {
  const warnings: string[] = [];
  const repoRoot = path.resolve(options?.repoRoot ?? process.cwd());

  let source;
  try {
    source = assertSourceEnabled(input.sourceId);
  } catch (err) {
    const code = (err as { code?: string }).code;
    if (code === "UNKNOWN_SOURCE") {
      throw new CvrDomainError("INGEST_REJECTED", `Unknown research source: ${input.sourceId}`);
    }
    throw new CvrDomainError(
      "INGEST_REJECTED",
      `Research source not enabled: ${input.sourceId}`,
    );
  }

  if (input.unavailable) {
    const r = service.ingestDisclosure(caseId, {
      sourceId: input.sourceId,
      sourceType: source.category,
      title: input.title ?? "unavailable disclosure",
      publisher: input.publisher ?? source.organization,
      content: "",
      retrievalStatus: "unavailable",
      authenticityAssessment: "UNAVAILABLE",
      provenance: `cvr-research:${CVR_RESEARCH_PARSER_VERSION}`,
      supersedesDisclosureId: input.supersedesDisclosureId,
      correctionStatus: input.correctionStatus ?? "none",
      seed: input.seed,
      publishedAt: input.publishedAt,
    });
    service.enrichDisclosure(caseId, r.disclosure.disclosureId, {
      sourceCategory: source.category,
      contentType: input.contentType,
      retrievalMethod: "unavailable",
      sourceRevision: input.sourceRevision,
      ingestionWarnings: ["artifact unavailable at ingest"],
      authenticityAssessment: "UNAVAILABLE",
    });
    const disclosure = service.getCase(caseId).disclosures[r.disclosure.disclosureId]!;
    return {
      disclosure,
      created: true,
      artifactStoredPath: disclosure.contentLocation,
      warnings,
    };
  }

  const abs = resolveUnderRepo(repoRoot, input.artifactPath);
  assertSafeArtifactPath(abs);

  // Allowlist: path must resolve under a registered localRoot for the source
  const allowed = source.localRoots.some((root) => {
    const rootAbs = path.resolve(repoRoot, root);
    const rel = path.relative(rootAbs, abs);
    return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
  });
  if (!allowed) {
    throw new CvrDomainError(
      "INGEST_REJECTED",
      `artifact not under allowlisted roots for ${input.sourceId}`,
    );
  }

  const contentType = input.contentType ?? inferContentType(abs);
  if (!ALLOWED_CONTENT_TYPES.has(contentType)) {
    throw new CvrDomainError(
      "INGEST_REJECTED",
      `unsupported content type: ${contentType}`,
    );
  }

  let raw: Buffer;
  try {
    raw = readFileSync(abs);
  } catch (err) {
    throw new CvrDomainError(
      "INGEST_REJECTED",
      `failed to read artifact: ${(err as Error).message}`,
    );
  }
  if (raw.length === 0) {
    throw new CvrDomainError("INGEST_REJECTED", "truncated or empty artifact");
  }
  if (raw.length > MAX_ARTIFACT_BYTES) {
    throw new CvrDomainError(
      "INGEST_REJECTED",
      `oversized artifact (${raw.length} > ${MAX_ARTIFACT_BYTES})`,
    );
  }

  // JSON parse check for application/json
  if (contentType === "application/json") {
    try {
      JSON.parse(raw.toString("utf8"));
    } catch {
      throw new CvrDomainError("INGEST_REJECTED", "malformed JSON metadata/artifact");
    }
  }

  const digest = sha256Buffer(raw);
  const text = raw.toString("utf8");

  // Duplicate by content digest within case
  const existing = Object.values(service.getCase(caseId).disclosures).find(
    (d) => d.contentDigest === digest && digest !== "",
  );
  if (existing) {
    warnings.push("duplicate content digest — returning existing disclosure");
    return {
      disclosure: existing,
      created: false,
      artifactStoredPath: existing.contentLocation,
      warnings,
    };
  }

  const r = service.ingestDisclosure(caseId, {
    sourceId: input.sourceId,
    sourceType: source.category,
    title: input.title ?? path.basename(abs),
    publisher: input.publisher ?? source.organization,
    content: text,
    publishedAt: input.publishedAt,
    authenticityAssessment: mapAuthenticity(true, true, false),
    provenance: `cvr-research:${CVR_RESEARCH_PARSER_VERSION}`,
    supersedesDisclosureId: input.supersedesDisclosureId,
    correctionStatus: input.correctionStatus ?? "none",
    seed: input.seed,
  });

  // Persist original bytes under case artifacts (immutable path per digest)
  const artDir = path.join(store.caseDir(caseId), "artifacts");
  if (!existsSync(artDir)) {
    mkdirSync(artDir, { recursive: true, mode: 0o700 });
  }
  const destName = `${digest.slice(0, 16)}-${path.basename(abs)}`;
  const dest = path.join(artDir, destName);
  if (!existsSync(dest)) {
    const tmp = `${dest}.tmp.${process.pid}`;
    writeFileSync(tmp, raw, { mode: 0o600 });
    renameSync(tmp, dest);
  } else {
    // Same digest already stored — verify match
    const prior = sha256Buffer(readFileSync(dest));
    if (prior !== digest) {
      throw new CvrDomainError(
        "EVIDENCE_INTEGRITY",
        "artifact path collision with digest mismatch",
      );
    }
  }

  service.enrichDisclosure(caseId, r.disclosure.disclosureId, {
    sourceCategory: source.category,
    contentType,
    retrievalMethod: "local-allowlisted-read",
    sourceRevision: input.sourceRevision,
    contentLocation: dest,
    authenticityAssessment: "AUTHENTICATED",
    ingestionWarnings: warnings.length ? warnings : undefined,
  });
  const disclosure = service.getCase(caseId).disclosures[r.disclosure.disclosureId]!;
  return {
    disclosure,
    created: r.created,
    artifactStoredPath: disclosure.contentLocation,
    warnings,
  };
}

function inferContentType(filePath: string): string {
  if (filePath.endsWith(".json")) return "application/json";
  if (filePath.endsWith(".md")) return "text/markdown";
  return "text/plain";
}

/** Re-verify stored artifact digest matches disclosure.contentDigest. */
export function verifyDisclosureArtifact(
  store: CvrCaseStore,
  caseId: CvrId,
  disclosureId: CvrId,
): { ok: boolean; detail: string } {
  const agg = store.load(caseId);
  const d = agg.disclosures[disclosureId];
  if (!d) return { ok: false, detail: "disclosure not found" };
  if (!d.contentLocation || d.retrievalStatus === "unavailable") {
    return { ok: false, detail: "no stored artifact" };
  }
  try {
    assertSafeArtifactPath(d.contentLocation);
    const raw = readFileSync(d.contentLocation);
    const digest = sha256Buffer(raw);
    if (digest !== d.contentDigest) {
      return { ok: false, detail: "artifact digest mismatch" };
    }
    return { ok: true, detail: "artifact digest matches" };
  } catch (err) {
    return { ok: false, detail: (err as Error).message };
  }
}

export function contentDigestOf(content: string): string {
  return contentSha256(content);
}
