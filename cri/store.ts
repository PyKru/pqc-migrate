/**
 * File-backed CRI shared research model store.
 * Append-friendly JSON snapshot; historical applicability/evidence retained.
 */
import {
  closeSync,
  constants as fsConstants,
  existsSync,
  mkdirSync,
  openSync,
  readFileSync,
  renameSync,
  unlinkSync,
  writeSync,
} from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { canonicalJson, digestCanonical } from "./ids";
import { CriDomainError } from "./errors";
import {
  CRI_ENGINEERING_SLICE,
  CRI_PARENT_AUTHORIZATION,
  CRI_SRM_SCHEMA_VERSION,
  type CriStoreSnapshot,
  type LifecycleEvent,
} from "./types";

const SUPPORTED_SCHEMAS = new Set([
  "cri-srm-1.0.0",
  "cri-srm-1.1.0",
  "cri-srm-1.2.0",
  "cri-srm-1.3.0",
  "cri-srm-1.4.0",
  "cri-srm-1.5.0",
  "cri-srm-1.6.0",
]);

export function emptySnapshot(): CriStoreSnapshot {
  return {
    schemaVersion: CRI_SRM_SCHEMA_VERSION,
    engineeringSlice: CRI_ENGINEERING_SLICE,
    parentAuthorization: CRI_PARENT_AUTHORIZATION,
    updatedAt: new Date(0).toISOString(),
    foundations: {},
    algebraicStructures: {},
    problemFamilies: {},
    problems: {},
    assumptions: {},
    algorithmFamilies: {},
    algorithms: {},
    parameterSets: {},
    attackModels: {},
    sources: {},
    claims: {},
    evidence: {},
    evidenceLinks: {},
    complexityResults: {},
    resourceEstimates: {},
    resourceAssumptions: {},
    experiments: {},
    practicality: {},
    attackAssessments: {},
    foundationAnalyses: {},
    complexityAnalyses: {},
    applicability: {},
    bindings: {},
    impactRuns: {},
    impactRecords: {},
    reconciliationRuns: {},
    freshnessWatermarks: {},
    reconciliationLock: null,
    reconciliationSequence: 0,
    opsMonitoring: {
      cadenceFloorMs: 24 * 60 * 60 * 1000,
      noMutationAcks: [],
    },
    continuousIngestCycles: {},
    corrections: {},
    history: [],
  };
}

/** Linux/macOS: O_NOFOLLOW present. Windows/other: falls back to 0 — O_EXCL|mode remain. */
const O_NOFOLLOW: number =
  typeof (fsConstants as { O_NOFOLLOW?: number }).O_NOFOLLOW === "number"
    ? (fsConstants as { O_NOFOLLOW: number }).O_NOFOLLOW
    : 0;

/** Exclusive temp create (O_EXCL|O_NOFOLLOW when available) + mode 0o600 — CodeQL js/insecure-temporary-file. */
function exclusiveWriteFile(tmpPath: string, data: string | Buffer): void {
  const fd = openSync(
    tmpPath,
    fsConstants.O_WRONLY | fsConstants.O_CREAT | fsConstants.O_EXCL | O_NOFOLLOW,
    0o600,
  );
  try {
    if (typeof data === "string") {
      writeSync(fd, data, undefined, "utf8");
    } else {
      writeSync(fd, data, 0, data.length);
    }
  } finally {
    closeSync(fd);
  }
}

function atomicWrite(filePath: string, body: string): void {
  const dir = path.dirname(filePath);
  mkdirSync(dir, { recursive: true });
  const tmp = `${filePath}.tmp.${process.pid}.${randomUUID().slice(0, 8)}`;
  exclusiveWriteFile(tmp, body);
  renameSync(tmp, filePath);
}

export class CriResearchStore {
  readonly root: string;
  private snapshot: CriStoreSnapshot;

  constructor(root: string) {
    this.root = path.resolve(root);
    mkdirSync(this.root, { recursive: true });
    mkdirSync(path.join(this.root, "artifacts"), { recursive: true });
    this.snapshot = this.loadOrEmpty();
  }

  private storePath(): string {
    return path.join(this.root, "cri-srm-store.json");
  }

  private loadOrEmpty(): CriStoreSnapshot {
    const p = this.storePath();
    if (!existsSync(p)) return emptySnapshot();
    try {
      const raw = JSON.parse(readFileSync(p, "utf8")) as CriStoreSnapshot & {
        attackAssessments?: CriStoreSnapshot["attackAssessments"];
        algebraicStructures?: CriStoreSnapshot["algebraicStructures"];
        foundationAnalyses?: CriStoreSnapshot["foundationAnalyses"];
        complexityAnalyses?: CriStoreSnapshot["complexityAnalyses"];
        resourceAssumptions?: CriStoreSnapshot["resourceAssumptions"];
        impactRuns?: CriStoreSnapshot["impactRuns"];
        impactRecords?: CriStoreSnapshot["impactRecords"];
      };
      if (!SUPPORTED_SCHEMAS.has(String(raw.schemaVersion))) {
        throw new CriDomainError(
          "CORRUPT_STORE",
          `unsupported schema ${String(raw.schemaVersion)}`,
        );
      }
      // Migrate prior schemas → 1.6.0 fields in-memory
      if (!raw.attackAssessments) raw.attackAssessments = {};
      if (!raw.algebraicStructures) raw.algebraicStructures = {};
      if (!raw.foundationAnalyses) raw.foundationAnalyses = {};
      if (!raw.complexityAnalyses) raw.complexityAnalyses = {};
      if (!raw.resourceAssumptions) raw.resourceAssumptions = {};
      if (!raw.impactRuns) raw.impactRuns = {};
      if (!raw.impactRecords) raw.impactRecords = {};
      if (!raw.reconciliationRuns) raw.reconciliationRuns = {};
      if (!raw.freshnessWatermarks) raw.freshnessWatermarks = {};
      if (raw.reconciliationLock === undefined) raw.reconciliationLock = null;
      if (raw.reconciliationSequence == null) raw.reconciliationSequence = 0;
      if (!raw.opsMonitoring) {
        raw.opsMonitoring = {
          cadenceFloorMs: 24 * 60 * 60 * 1000,
          noMutationAcks: [],
        };
      }
      if (!raw.continuousIngestCycles) raw.continuousIngestCycles = {};

      for (const f of Object.values(raw.foundations ?? {})) {
        if (!(f as { classCode?: string }).classCode) {
          (f as { classCode: string }).classCode = /lattice/i.test(f.name)
            ? "LATTICE"
            : "OTHER";
        }
      }
      for (const fa of Object.values(raw.foundationAnalyses)) {
        if (!(fa as { consistencyOutcome?: string }).consistencyOutcome) {
          (fa as { consistencyOutcome: string }).consistencyOutcome =
            "INSUFFICIENT_INFORMATION";
          (fa as { consistencyRationale: string[] }).consistencyRationale = [
            "Migrated pre-1.3.0 analysis — re-run analyzeMathematicalFoundation for authoritative consistency outcome",
          ];
          (fa as { blocksTrustedConclusions: boolean }).blocksTrustedConclusions =
            true;
        }
      }
      for (const ca of Object.values(raw.complexityAnalyses)) {
        if (!(ca as { resourceAssumptionIds?: string[] }).resourceAssumptionIds) {
          (ca as { resourceAssumptionIds: string[] }).resourceAssumptionIds = [];
        }
        if (
          !(ca as { resourceAssumptionSummaries?: string[] })
            .resourceAssumptionSummaries
        ) {
          (ca as { resourceAssumptionSummaries: string[] }).resourceAssumptionSummaries =
            [];
        }
        if (!(ca as { lifecycle?: string }).lifecycle) {
          (ca as { lifecycle: string }).lifecycle = "ACTIVE";
        }
      }
      // ENG-12: claim content digests — computed lazily by ensureClaimContentDigest on use;
      // pre-1.5.0 ACTIVE impacts without claimContentDigest are fail-closed on reconcile.
      for (const claim of Object.values(raw.claims ?? {})) {
        if ((claim as { contentVersion?: number }).contentVersion == null) {
          (claim as { contentVersion: number }).contentVersion = 1;
        }
      }
      raw.schemaVersion = CRI_SRM_SCHEMA_VERSION;
      raw.engineeringSlice = CRI_ENGINEERING_SLICE;
      raw.parentAuthorization = CRI_PARENT_AUTHORIZATION;
      return raw;
    } catch (err) {
      if (err instanceof CriDomainError) throw err;
      throw new CriDomainError(
        "CORRUPT_STORE",
        `failed to load store: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }

  get(): CriStoreSnapshot {
    return this.snapshot;
  }

  /** Shallow-clone mutable working copy for transactional-style updates. */
  mutate(fn: (s: CriStoreSnapshot) => void): CriStoreSnapshot {
    const next: CriStoreSnapshot = structuredClone(this.snapshot);
    fn(next);
    next.updatedAt = new Date().toISOString();
    this.snapshot = next;
    this.persist();
    return this.snapshot;
  }

  appendHistory(
    s: CriStoreSnapshot,
    event: Omit<LifecycleEvent, "id"> & { id?: string },
  ): void {
    s.history.push({
      id: event.id ?? `srm-evt-${randomUUID().replace(/-/g, "").slice(0, 16)}`,
      at: event.at,
      kind: event.kind,
      summary: event.summary,
      refs: event.refs,
    });
  }

  persist(): void {
    const body = canonicalJson({
      ...this.snapshot,
      _digest: digestCanonical({
        schemaVersion: this.snapshot.schemaVersion,
        updatedAt: this.snapshot.updatedAt,
        sources: this.snapshot.sources,
        claims: this.snapshot.claims,
        applicability: this.snapshot.applicability,
      }),
    });
    atomicWrite(this.storePath(), `${JSON.stringify(this.snapshot, null, 2)}\n`);
    // Keep body referenced so tree-shaking doesn't drop digest helper usage intent
    void body;
  }

  artifactAbs(rel: string): string {
    const abs = path.resolve(this.root, "artifacts", rel);
    if (!abs.startsWith(path.join(this.root, "artifacts"))) {
      throw new CriDomainError("INGEST_REJECTED", "artifact path escape");
    }
    return abs;
  }

  writeArtifact(rel: string, bytes: Buffer): string {
    const abs = this.artifactAbs(rel);
    mkdirSync(path.dirname(abs), { recursive: true });
    const tmp = `${abs}.tmp.${process.pid}.${randomUUID().slice(0, 8)}`;
    exclusiveWriteFile(tmp, bytes);
    renameSync(tmp, abs);
    return abs;
  }

  readArtifact(rel: string): Buffer {
    const abs = this.artifactAbs(rel);
    if (!existsSync(abs)) {
      throw new CriDomainError("NOT_FOUND", `artifact missing: ${rel}`);
    }
    return readFileSync(abs);
  }

  /** Test helper — wipe snapshot file (not for production use). */
  dangerousReset(): void {
    const p = this.storePath();
    if (existsSync(p)) unlinkSync(p);
    this.snapshot = emptySnapshot();
  }
}
