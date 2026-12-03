/**
 * Phase 2 M1 — bounded research artifact ingestion with provenance.
 
 *
 * SoT after CRI-TRANSFORM-01-B74 directory extract (TX-P6-ASR multi-file).
 * Extracted from `cvr/research/` (compat re-export retained at old path).
 * Does not weaken evidence isolation / identity / auth, rewrite verdicts,
 * reopen CRI-00 EXTERNAL_HOLD, invent ACCEPTED_RISK owners, or expand Phase 3 scope.
*/
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
  unlinkSync,
  lstatSync,
} from "node:fs";
import path from "node:path";
import { CvrDomainError } from "../errors";
import { contentSha256 } from "../ids";
import type { CvrCaseService } from "../service";
import type { CvrCaseStore } from "../store";
import type {
  CorrectionStatus,
  CvrId,
  VulnerabilityDisclosure,
} from "../types";
import { ALLOWED_CONTENT_TYPES, CVR_RESEARCH_PARSER_VERSION, MAX_ARTIFACT_BYTES } from "./constants";
import { evaluateDisclosureArtifactIntegrity } from "./integrity-gate";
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
  disclosure: VulnerabilityDisclosure;
  created: boolean;
  artifactStoredPath?: string;
  warnings: string[];
}

export interface IngestResearchOptions {
  repoRoot?: string;
}

/**
 * Module-private staging options (L-CRCR3-03 harden).
 * Not exported on {@link IngestResearchOptions} — only
 * {@link ingestResearchArtifactWithBrokerCustody} may stage while REQUIRE=1.
 */
interface BrokerStagingIngestOptions extends IngestResearchOptions {
  /** @internal broker-custody staging only */
  allowDespiteBrokerRequire?: boolean;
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
): "UNAVAILABLE" | "AUTHENTICATION_FAILED" | "ALLOWLISTED_LOCAL" {
  if (unavailable) return "UNAVAILABLE";
  if (!sourceEnabled) return "AUTHENTICATION_FAILED";
  if (!digestOk) return "AUTHENTICATION_FAILED";
  // Local allowlist success ≠ cryptographic authenticity of a remote publisher.
  return "ALLOWLISTED_LOCAL";
}

/**
 * Ingest a local allowlisted research artifact into a CVR case.
 * Preserves original bytes under the case artifact directory (never overwrite).
 *
 * CRI-00 IR-INT-02 honesty: `CVR_BROKER_REQUIRE=1` alone fails closed for the
 * sync path (historical F-TB-IR-01 at `ff9682c` recorded SOCK∧REQUIRE only —
 * that IR verdict is preserved; this remediation aligns runtime with REQUIRE
 * semantics and Phase-2 TBEAR prose that REQUIRE prohibits local sync).
 */
export function ingestResearchArtifact(
  service: CvrCaseService,
  store: CvrCaseStore,
  caseId: CvrId,
  input: ResearchArtifactInput,
  options?: IngestResearchOptions,
): IngestResearchResult {
  // N-CRCR7-01 / L-CRCR3-03: TypeScript excess-property checks are not a JS
  // runtime boundary. Rebuild an allowlist of public fields so a smuggled
  // `allowDespiteBrokerRequire` (e.g. via `as any`) is ignored.
  const publicOptions: IngestResearchOptions | undefined =
    options === undefined
      ? undefined
      : { repoRoot: options.repoRoot };
  return ingestResearchArtifactInternal(
    service,
    store,
    caseId,
    input,
    publicOptions,
  );
}

function ingestResearchArtifactInternal(
  service: CvrCaseService,
  store: CvrCaseStore,
  caseId: CvrId,
  input: ResearchArtifactInput,
  options?: BrokerStagingIngestOptions,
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

  // Persist original bytes under case artifacts (immutable path per digest).
  // CRI-00 IR-INT-02: REQUIRE=1 fails closed on sync path (SOCK optional for
  // the gate; SOCK+token still required by the broker custody API itself).
  if (
    process.env.CVR_BROKER_REQUIRE === "1" &&
    !options?.allowDespiteBrokerRequire
  ) {
    throw new CvrDomainError(
      "INGEST_REJECTED",
      "broker custody required — use ingestResearchArtifactWithBrokerCustody",
    );
  }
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
    authenticityAssessment: "ALLOWLISTED_LOCAL",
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

/**
 * TB-1/TB-2 — ingest with evidence-broker custody (async IPC).
 * Commits content-addressed bytes under the broker identity; app retains only
 * the opaque evidenceId reference on the disclosure.
 */
export async function ingestResearchArtifactWithBrokerCustody(
  service: CvrCaseService,
  store: CvrCaseStore,
  caseId: CvrId,
  input: ResearchArtifactInput,
  options?: {
    repoRoot?: string;
    socketPath?: string;
    token?: string;
  },
): Promise<IngestResearchResult & { evidenceId: string; digest: string }> {
  const socketPath =
    options?.socketPath ?? process.env.CVR_EVIDENCE_BROKER_SOCK;
  const token = options?.token ?? process.env.CVR_BROKER_TOKEN;
  if (!socketPath || !token) {
    throw new CvrDomainError(
      "INGEST_REJECTED",
      "broker socket and token required for broker custody ingest",
    );
  }

  // Stage via module-private path while REQUIRE may be set — broker commit follows.
  // L-CRCR3-03: public IngestResearchOptions no longer exposes this bypass.
  const base = ingestResearchArtifactInternal(service, store, caseId, input, {
    repoRoot: options?.repoRoot,
    allowDespiteBrokerRequire: true,
  });
  if (!base.created || !base.artifactStoredPath) {
    return {
      ...base,
      evidenceId: "",
      digest: "",
    };
  }

  const { EvidenceBrokerClient } = await import("../evidence-broker/client");
  const client = new EvidenceBrokerClient(socketPath, token);
  const raw = readFileSync(base.artifactStoredPath);
  const digest = sha256Buffer(raw);
  const stageDir = path.join(store.caseDir(caseId), "broker-staging");
  mkdirSync(stageDir, { recursive: true, mode: 0o700 });
  const stagePath = path.join(stageDir, `${digest.slice(0, 16)}.bin`);
  writeFileSync(stagePath, raw, { mode: 0o600 });
  try {
    const staged = await client.stageEvidence(stagePath);
    if (staged.digest !== digest) {
      throw new CvrDomainError(
        "EVIDENCE_INTEGRITY",
        "broker staging digest mismatch",
      );
    }
    const manifest = await client.commitEvidence(staged.stagingId, digest);
    service.enrichDisclosure(caseId, base.disclosure.disclosureId, {
      contentLocation: `broker:${manifest.evidenceId}`,
      retrievalMethod: "evidence-broker-custody",
      ingestionWarnings: [
        ...(base.warnings ?? []),
        `brokerEvidenceId=${manifest.evidenceId}`,
      ],
    });
    // Remove app-local mutable copy after successful broker commit
    try {
      unlinkSync(base.artifactStoredPath);
    } catch {
      /* ignore */
    }
    const disclosure =
      service.getCase(caseId).disclosures[base.disclosure.disclosureId]!;
    return {
      disclosure,
      created: true,
      artifactStoredPath: disclosure.contentLocation,
      warnings: disclosure.ingestionWarnings ?? [],
      evidenceId: manifest.evidenceId,
      digest: manifest.digest,
    };
  } finally {
    try {
      unlinkSync(stagePath);
    } catch {
      /* ignore */
    }
  }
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
): { ok: boolean; detail: string; status?: string } {
  const r = evaluateDisclosureArtifactIntegrity(store, caseId, disclosureId);
  return { ok: r.ok, detail: r.detail, status: r.status };
}

export function contentDigestOf(content: string): string {
  return contentSha256(content);
}
