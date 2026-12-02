/**
 * OPS-HARDEN-BEYOND-CADENCE — cadence monitor + process lock + evidence lock.
 */
import { afterAll, describe, expect, it } from "vitest";
import {
  existsSync,
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  CATALOG_SEEDS,
  CriDomainError,
  CriResearchStore,
  OPS_HARDEN_EVIDENCE_PATH,
  OPS_HARDEN_NON_CLAIMS,
  OPS_HARDEN_PACK_DOCUMENTS,
  OPS_HARDEN_STATUS,
  acquireCriReconcileProcessLock,
  analyzeResearchToAssetImpact,
  assertOpsHardeningEvidenceConsistent,
  buildOpsHardeningEvidence,
  buildOpsMonitorReport,
  createCriStore,
  elevateSourceTrust,
  evaluateCadenceCompliance,
  extractClaims,
  ingestResearchSource,
  opsHardeningEvidenceDigest,
  recordNoMutationCadenceAck,
  runOperationalReconciliation,
  CRI_SRM_SCHEMA_VERSION,
} from "../../../cri";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const ARTIFACT_DIR = path.join(REPO, ".cri-store", "ops-harden-artifacts");

const OPERATOR = {
  role: "reconcile_operator" as const,
  actorId: "ops-harden-1",
};

afterAll(() => {
  if (existsSync(ARTIFACT_DIR)) {
    rmSync(ARTIFACT_DIR, { recursive: true, force: true });
  }
});

function tmpStore() {
  const dir = mkdtempSync(path.join(tmpdir(), "cri-ops-harden-"));
  return { dir, store: createCriStore(dir, { seedCatalog: true }) };
}

function writeArt(name: string, body: unknown): string {
  mkdirSync(ARTIFACT_DIR, { recursive: true });
  const rel = path.join(".cri-store", "ops-harden-artifacts", `${name}.json`);
  writeFileSync(path.join(REPO, rel), JSON.stringify(body, null, 2));
  return rel;
}

function seedPracticalClaim(store: CriResearchStore, seed: string) {
  const art = writeArt(seed, { t: seed });
  const { source } = ingestResearchSource(store, REPO, {
    artifactPath: art,
    title: seed,
    publishedAt: "2024-01-01",
    seed: `${seed}-src`,
  });
  const { claims } = extractClaims(store, source.id, [
    {
      title: seed,
      summary: "practical probe",
      algorithmFamilyId: CATALOG_SEEDS.afMlKem,
      problemFamilyId: CATALOG_SEEDS.pfModuleLwe,
      parameterSetIds: [CATALOG_SEEDS.ps512],
      attackModelId: CATALOG_SEEDS.amClassicalConcrete,
      seed: `${seed}-claim`,
      dimensions: [
        {
          code: "DIM_PRACTICAL",
          epistemicState: "INDEPENDENTLY_SUPPORTED",
          assertionKind: "INDEPENDENTLY_VERIFIED_FACT",
          value: "practical exploitability independently established",
        },
      ],
    },
  ]);
  elevateSourceTrust(store, {
    sourceId: source.id,
    trustClass: "REVIEW_ATTESTED",
    rationale: "ops-harden fixture",
    acknowledgment: "EXPLICIT_TRUST_ELEVATION_NOT_AUTOMATIC_FROM_INGEST",
  });
  return claims[0]!;
}

describe("OPS-HARDEN-BEYOND-CADENCE", () => {
  it("pins status, schema, evidence digest, and pack docs", () => {
    const evidence = buildOpsHardeningEvidence();
    expect(evidence.status).toBe(OPS_HARDEN_STATUS);
    expect(evidence.schemaVersion).toBe(CRI_SRM_SCHEMA_VERSION);
    expect(evidence.schemaVersion).toBe("cri-srm-1.6.0");
    expect(evidence.nonClaims).toEqual([...OPS_HARDEN_NON_CLAIMS]);
    expect(evidence.packDocuments).toEqual([...OPS_HARDEN_PACK_DOCUMENTS]);
    for (const doc of OPS_HARDEN_PACK_DOCUMENTS) {
      expect(existsSync(path.join(REPO, doc))).toBe(true);
    }
    const onDisk = assertOpsHardeningEvidenceConsistent(REPO);
    expect(onDisk.digest).toBe(opsHardeningEvidenceDigest());
    expect(existsSync(path.join(REPO, OPS_HARDEN_EVIDENCE_PATH))).toBe(true);
  });

  it("reports CADENCE_UNKNOWN with empty store (no watermark)", () => {
    const { store } = tmpStore();
    const cadence = evaluateCadenceCompliance(store, {
      nowMs: Date.parse("2026-12-02T12:00:00.000Z"),
    });
    expect(cadence.verdict).toBe("CADENCE_UNKNOWN");
    expect(cadence.status).toBe(OPS_HARDEN_STATUS);
  });

  it("reports CADENCE_OK after reconcile within floor; BREACH beyond floor", () => {
    const { store } = tmpStore();
    const claim = seedPracticalClaim(store, "ops-harden-cadence");
    analyzeResearchToAssetImpact(store, {
      inventory: [
        {
          assetId: "asset-ops-1",
          algorithmFamilyId: CATALOG_SEEDS.afMlKem,
          parameterSetId: CATALOG_SEEDS.ps512,
        },
      ],
      claimIds: [claim.id],
      seed: "ops-harden-impact",
    });
    const result = runOperationalReconciliation(store, {
      auth: OPERATOR,
      seed: "ops-harden-reconcile",
    });
    expect(result.run.status).toBe("COMPLETED");

    const wmAt = store.get().freshnessWatermarks
      ? Object.values(store.get().freshnessWatermarks!)[0]!.lastSuccessfulAt
      : undefined;
    expect(wmAt).toBeTruthy();
    const wmMs = Date.parse(wmAt!);

    const ok = evaluateCadenceCompliance(store, {
      nowMs: wmMs + 60_000,
      floorMs: 24 * 60 * 60 * 1000,
    });
    expect(ok.verdict).toBe("CADENCE_OK");

    const breach = evaluateCadenceCompliance(store, {
      nowMs: wmMs + 25 * 60 * 60 * 1000,
      floorMs: 24 * 60 * 60 * 1000,
    });
    expect(breach.verdict).toBe("CADENCE_BREACH");
    expect(breach.breachByMs).toBeGreaterThan(0);
  });

  it("records no-mutation ack when authoritative-current; covers floor", () => {
    const { store } = tmpStore();
    const claim = seedPracticalClaim(store, "ops-harden-ack");
    analyzeResearchToAssetImpact(store, {
      inventory: [
        {
          assetId: "asset-ops-ack",
          algorithmFamilyId: CATALOG_SEEDS.afMlKem,
          parameterSetId: CATALOG_SEEDS.ps512,
        },
      ],
      claimIds: [claim.id],
      seed: "ops-harden-ack-impact",
    });
    runOperationalReconciliation(store, {
      auth: OPERATOR,
      seed: "ops-harden-ack-reconcile",
    });

    const ackAt = "2026-12-02T18:00:00.000Z";
    const ack = recordNoMutationCadenceAck(store, OPERATOR, {
      at: ackAt,
      note: "no mutations; status still RECONCILED",
      seed: "ack-1",
    });
    expect(ack.kind).toBe("NO_MUTATION_ACK");
    expect(ack.authoritativeCurrentAtAck).toBe(true);

    const covered = evaluateCadenceCompliance(store, {
      nowMs: Date.parse(ackAt) + 60_000,
      floorMs: 24 * 60 * 60 * 1000,
    });
    expect(["CADENCE_OK", "ACK_COVERS_FLOOR"]).toContain(covered.verdict);
  });

  it("refuses no-mutation ack while ACTIVE impacts are not authoritative-current", () => {
    const { store } = tmpStore();
    const claim = seedPracticalClaim(store, "ops-harden-refuse-ack");
    analyzeResearchToAssetImpact(store, {
      inventory: [
        {
          assetId: "asset-ops-refuse",
          algorithmFamilyId: CATALOG_SEEDS.afMlKem,
          parameterSetId: CATALOG_SEEDS.ps512,
        },
      ],
      claimIds: [claim.id],
      seed: "ops-harden-refuse-impact",
    });
    // No reconcile → not authoritative-current
    expect(() =>
      recordNoMutationCadenceAck(store, OPERATOR, { seed: "refuse" }),
    ).toThrow(CriDomainError);
  });

  it("ops-monitor combines cadence + freshness + process-lock posture", () => {
    const { store } = tmpStore();
    const report = buildOpsMonitorReport(store, {
      nowMs: Date.parse("2026-12-02T12:00:00.000Z"),
    });
    expect(report.status).toBe(OPS_HARDEN_STATUS);
    expect(report.processLock.file).toBe("reconcile.process.lock");
    expect(report.processLock.sameHostOnly).toBe(true);
    expect(report.nonClaims).toContain("not_continuous_ingestion_daemon");
    expect(report.nonClaims).toContain("not_phase_3_authorized");
    expect(report.cadence.verdict).toBe("CADENCE_UNKNOWN");
  });

  it("process-exclusive reconcile lock refuses second holder", () => {
    const { dir, store } = tmpStore();
    const held = acquireCriReconcileProcessLock(dir);
    try {
      expect(() =>
        runOperationalReconciliation(store, {
          auth: OPERATOR,
          seed: "should-block",
        }),
      ).toThrow(/reconcile process lock/i);
    } finally {
      held.release();
    }
  });

  it("docs forbid Phase 3 / ingest-ready / enterprise claims", () => {
    const impl = readFileSync(
      path.join(REPO, "docs/cri/ops-hardening/implementation.md"),
      "utf8",
    );
    const readme = readFileSync(
      path.join(REPO, "docs/cri/ops-hardening/README.md"),
      "utf8",
    );
    expect(impl).toMatch(/Phase 3/i);
    expect(readme).toMatch(/NOT APPROVED/i);
    expect(readme).toMatch(/not a continuous research-ingestion/i);
    expect(readme).not.toMatch(/PHASE_3_AUTHORIZED|CONTINUOUS_INGESTION_READY/i);
  });
});
