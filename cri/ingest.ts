/**
 * Research source ingestion with provenance and integrity metadata.
 * Distinguishes source assertions from independently verified facts at claim time.
 */
import { existsSync, unlinkSync } from "node:fs";
import path from "node:path";
import {
  DiscoveryFsError,
  readFileNoFollowSync,
} from "../discovery/safe-fs";
import { contentSha256, newSrmId } from "./ids";
import { CriDomainError } from "./errors";
import { claimDecisionContentDigest } from "./claim-content";
import { handleIntegrityFailure } from "./lifecycle";
import type { CriResearchStore } from "./store";
import type {
  CorrectionEvent,
  EvidenceItem,
  ExtractedClaimInput,
  IngestSourceInput,
  ResearchClaim,
  ResearchSource,
} from "./types";

const MAX_BYTES = 2_000_000;

function resolveUnderRepo(repoRoot: string, candidate: string): string {
  const abs = path.resolve(repoRoot, candidate);
  const rel = path.relative(repoRoot, abs);
  if (rel.startsWith("..") || path.isAbsolute(rel)) {
    throw new CriDomainError(
      "INGEST_REJECTED",
      `artifact path escapes repo root: ${candidate}`,
    );
  }
  return abs;
}

export interface IngestResult {
  source: ResearchSource;
  evidence: EvidenceItem;
  created: boolean;
  warnings: string[];
}

export function ingestResearchSource(
  store: CriResearchStore,
  repoRoot: string,
  input: IngestSourceInput,
): IngestResult {
  const warnings: string[] = [];
  const abs = resolveUnderRepo(repoRoot, input.artifactPath);
  // TOCTOU-safe: O_NOFOLLOW open → fstat → read on the same fd (never lstat-then-readFile).
  let bytes: Buffer;
  try {
    const raw = readFileNoFollowSync(abs, { maxBytes: MAX_BYTES });
    bytes = Buffer.isBuffer(raw) ? raw : Buffer.from(raw);
  } catch (err) {
    if (err instanceof DiscoveryFsError) {
      if (err.code === "SYMLINK_REFUSED") {
        throw new CriDomainError("INGEST_REJECTED", "symlink artifact refused");
      }
      if (err.code === "NOT_A_FILE") {
        throw new CriDomainError(
          "INGEST_REJECTED",
          "artifact is not a regular file",
        );
      }
      if (err.code === "FILE_TOO_LARGE") {
        throw new CriDomainError(
          "INGEST_REJECTED",
          `artifact exceeds ${MAX_BYTES} bytes`,
        );
      }
    }
    const code = (err as NodeJS.ErrnoException).code;
    if (code === "ENOENT") {
      throw new CriDomainError("INGEST_REJECTED", `artifact not found: ${abs}`);
    }
    throw err;
  }
  const digest = contentSha256(bytes);
  const existing = Object.values(store.get().sources).find(
    (s) => s.contentDigest === digest && s.lifecycle === "ACTIVE",
  );
  if (existing) {
    const ev = Object.values(store.get().evidence).find(
      (e) => e.sourceId === existing.id,
    );
    return {
      source: existing,
      evidence: ev!,
      created: false,
      warnings: ["source already present for content digest"],
    };
  }

  const rel = `${digest.slice(0, 16)}.bin`;
  store.writeArtifact(rel, bytes);

  let source!: ResearchSource;
  let evidence!: EvidenceItem;
  store.mutate((s) => {
    const now = new Date().toISOString();
    source = {
      id: newSrmId("source", { seed: input.seed ?? digest }),
      version: 1,
      title: input.title,
      publisher: input.publisher,
      publishedAt: input.publishedAt,
      sourceUri: input.sourceUri,
      contentDigest: digest,
      contentType: input.contentType ?? "application/json",
      artifactRelPath: rel,
      trustClass: "QUARANTINED",
      evidenceClass: input.evidenceClass ?? "EV_PRIMARY_PAPER",
      provenance: {
        retrievalMethod: "local-file",
        ingestedAt: now,
        notes: [
          "Ingested as quarantined research input",
          "SOURCE_ASSERTION until independent verification linked",
        ],
      },
      retracted: false,
      integrityFailed: false,
      lifecycle: "ACTIVE",
    };
    s.sources[source.id] = source;

    evidence = {
      id: newSrmId("evidence", { seed: `${source.id}:primary` }),
      version: 1,
      sourceId: source.id,
      evidenceClass: source.evidenceClass,
      trustClass: "QUARANTINED",
      summary: `Primary evidence from ${source.title}`,
      lifecycle: "ACTIVE",
      createdAt: now,
    };
    s.evidence[evidence.id] = evidence;

    store.appendHistory(s, {
      at: now,
      kind: "SOURCE_INGESTED",
      summary: `Ingested ${source.title} digest=${digest.slice(0, 12)}…`,
      refs: { sourceId: source.id, evidenceId: evidence.id },
    });
  });

  if (!input.publishedAt) {
    warnings.push("publication date missing — provenance incomplete");
  }

  return { source, evidence, created: true, warnings };
}

export interface VerifySourceIntegrityResult {
  ok: boolean;
  source: ResearchSource;
  expected: string;
  actual?: string;
  /** Present when integrity failed — dependents invalidated in authoritative path. */
  correction?: CorrectionEvent;
  failureKind?: "missing_artifact" | "digest_mismatch" | "truncated_or_modified";
}

/**
 * Re-hash stored artifact. On missing/modified evidence, mark integrity failure
 * and invalidate dependent ACTIVE applicability in the authoritative path
 * (does not delete historical records).
 */
export function verifySourceIntegrity(
  store: CriResearchStore,
  sourceId: string,
): VerifySourceIntegrityResult {
  const source = store.get().sources[sourceId];
  if (!source) throw new CriDomainError("NOT_FOUND", `source ${sourceId}`);
  if (!source.artifactRelPath) {
    const correction = handleIntegrityFailure(
      store,
      sourceId,
      "Missing artifact path — evidence unavailable for integrity verification",
    );
    return {
      ok: false,
      source: store.get().sources[sourceId],
      expected: source.contentDigest,
      correction,
      failureKind: "missing_artifact",
    };
  }
  let bytes: Buffer;
  try {
    bytes = store.readArtifact(source.artifactRelPath);
  } catch {
    const correction = handleIntegrityFailure(
      store,
      sourceId,
      "Missing or unreadable artifact bytes — evidence unavailable",
    );
    return {
      ok: false,
      source: store.get().sources[sourceId],
      expected: source.contentDigest,
      correction,
      failureKind: "missing_artifact",
    };
  }
  const actual = contentSha256(bytes);
  if (actual !== source.contentDigest) {
    const truncated =
      actual.length === 64 &&
      bytes.length < 16; /* heuristic unused; classify as modified */
    void truncated;
    const correction = handleIntegrityFailure(
      store,
      sourceId,
      `Digest mismatch for ${sourceId}: expected=${source.contentDigest.slice(0, 12)}… actual=${actual.slice(0, 12)}… (modified/substituted/truncated)`,
    );
    return {
      ok: false,
      source: store.get().sources[sourceId],
      expected: source.contentDigest,
      actual,
      correction,
      failureKind: "digest_mismatch",
    };
  }
  // Success does not clear a prior integrityFailed — replacement acceptance is explicit.
  return {
    ok: true,
    source: store.get().sources[sourceId],
    expected: source.contentDigest,
    actual,
  };
}

/**
 * Forge/tamper helper for adversarial tests — mutates artifact bytes on disk.
 */
export function tamperStoredArtifact(
  store: CriResearchStore,
  sourceId: string,
  suffix = "\nTAMPERED\n",
): void {
  const source = store.get().sources[sourceId];
  if (!source?.artifactRelPath) {
    throw new CriDomainError("NOT_FOUND", "no artifact");
  }
  const bytes = store.readArtifact(source.artifactRelPath);
  store.writeArtifact(source.artifactRelPath, Buffer.concat([bytes, Buffer.from(suffix)]));
}

/** Test/helper: remove artifact bytes (missing-evidence integrity outcome). */
export function removeStoredArtifact(
  store: CriResearchStore,
  sourceId: string,
): void {
  const source = store.get().sources[sourceId];
  if (!source?.artifactRelPath) {
    throw new CriDomainError("NOT_FOUND", "no artifact");
  }
  const abs = store.artifactAbs(source.artifactRelPath);
  if (existsSync(abs)) unlinkSync(abs);
}

/** Test/helper: overwrite artifact with substituted bytes (new digest). */
export function substituteStoredArtifact(
  store: CriResearchStore,
  sourceId: string,
  replacement: string | Buffer,
): void {
  const source = store.get().sources[sourceId];
  if (!source?.artifactRelPath) {
    throw new CriDomainError("NOT_FOUND", "no artifact");
  }
  store.writeArtifact(
    source.artifactRelPath,
    Buffer.isBuffer(replacement) ? replacement : Buffer.from(replacement),
  );
}

export interface ExtractClaimsResult {
  claims: ResearchClaim[];
  evidenceLinksCreated: number;
}

export function extractClaims(
  store: CriResearchStore,
  sourceId: string,
  inputs: ExtractedClaimInput[],
): ExtractClaimsResult {
  const snap = store.get();
  const source = snap.sources[sourceId];
  if (!source) throw new CriDomainError("NOT_FOUND", `source ${sourceId}`);
  if (source.integrityFailed || source.trustClass === "INTEGRITY_FAILED") {
    throw new CriDomainError(
      "INTEGRITY_FAILED",
      "refusing claim extraction from integrity-failed source",
    );
  }
  if (source.retracted) {
    throw new CriDomainError(
      "LIFECYCLE_VIOLATION",
      "refusing claim extraction from retracted source",
    );
  }

  const primaryEv = Object.values(snap.evidence).find(
    (e) => e.sourceId === sourceId && e.lifecycle === "ACTIVE",
  );
  if (!primaryEv) {
    throw new CriDomainError("NOT_FOUND", "primary evidence missing for source");
  }

  const claims: ResearchClaim[] = [];
  let links = 0;
  let createdCount = 0;
  let reusedCount = 0;

  store.mutate((s) => {
    const now = new Date().toISOString();
    for (const input of inputs) {
      const claimId = newSrmId("claim", {
        seed: input.seed ?? `${sourceId}:${input.title}`,
      });
      const existing = s.claims[claimId];
      if (existing && existing.sourceId === sourceId) {
        // Deterministic reprocessing: identical logical claim id → reuse, no duplicate
        claims.push(existing);
        reusedCount += 1;
        continue;
      }

      const dimensions = (input.dimensions ?? []).map((d, i) => ({
        id: newSrmId("dimension", { seed: `${claimId}:${d.code}:${i}` }),
        code: d.code,
        epistemicState: d.epistemicState,
        assertionKind: d.assertionKind ?? "SOURCE_ASSERTION",
        value: d.value ?? null,
        assumptions: d.assumptions,
        limitations: d.limitations,
        evidenceIds: [primaryEv.id],
      }));

      // Default: never invent practical exploitability from missing dimensions
      const hasPractical = dimensions.some((d) => d.code === "DIM_PRACTICAL");
      if (!hasPractical) {
        dimensions.push({
          id: newSrmId("dimension", { seed: `${claimId}:DIM_PRACTICAL` }),
          code: "DIM_PRACTICAL",
          epistemicState: "NOT_APPLICABLE",
          assertionKind: "SOURCE_ASSERTION",
          value: null,
          assumptions: [],
          limitations: [
            "Practical exploitability not asserted; not inferred from other dimensions",
          ],
          evidenceIds: [],
        });
      }

      const claim: ResearchClaim = {
        id: claimId,
        version: 1,
        sourceId,
        title: input.title,
        summary: input.summary,
        algorithmFamilyId: input.algorithmFamilyId,
        problemFamilyId: input.problemFamilyId,
        parameterSetIds: input.parameterSetIds ?? [],
        attackModelId: input.attackModelId,
        dimensions,
        lifecycle: "ACTIVE",
        createdAt: now,
        contentVersion: 1,
      };
      claim.contentDigest = claimDecisionContentDigest(claim);
      s.claims[claimId] = claim;
      claims.push(claim);
      createdCount += 1;

      const linkId = newSrmId("evidenceLink", { seed: `${primaryEv.id}:${claimId}` });
      if (!s.evidenceLinks[linkId]) {
        s.evidenceLinks[linkId] = {
          id: linkId,
          fromEvidenceId: primaryEv.id,
          toClaimId: claimId,
          kind: "SUPPORTS",
          createdAt: now,
          active: true,
        };
        links += 1;
      }

      // Attach claim id on evidence when single-claim convenience
      if (!s.evidence[primaryEv.id].claimId) {
        s.evidence[primaryEv.id].claimId = claimId;
      }
    }
    if (createdCount > 0) {
      store.appendHistory(s, {
        at: now,
        kind: "CLAIMS_EXTRACTED",
        summary: `Extracted ${createdCount} claim(s) from ${sourceId} (reused ${reusedCount})`,
        refs: { sourceId },
      });
    }
  });

  return { claims, evidenceLinksCreated: links };
}
