/**
 * CONTINUOUS-INGEST product slice — mandatory reconcile coupling + honesty gates.
 */
import { afterAll, describe, expect, it } from "vitest";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  AUTHORIZE_CONTINUOUS_INGEST,
  CONTINUOUS_INGESTION_READY_FORBIDDEN,
  CONTINUOUS_INGEST_NON_CLAIMS,
  CONTINUOUS_INGEST_PACK_DOCUMENTS,
  CONTINUOUS_INGEST_PRODUCT_STATUS,
  CriDomainError,
  assertContinuousIngestEvidenceConsistent,
  buildContinuousIngestProductEvidence,
  continuousIngestProductDigest,
  createCriStore,
  runContinuousIngestCycle,
} from "../../../cri";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const ARTIFACT_DIR = path.join(REPO, ".cri-store", "continuous-ingest-artifacts");

const OPERATOR = {
  role: "reconcile_operator" as const,
  actorId: "ops-ingest-1",
};
const UNAUTH = { role: "unauthenticated" as const, actorId: "intruder" };

afterAll(() => {
  if (existsSync(ARTIFACT_DIR)) {
    rmSync(ARTIFACT_DIR, { recursive: true, force: true });
  }
});

function tmpStore() {
  const dir = mkdtempSync(path.join(tmpdir(), "cri-ops-ingest-"));
  return { dir, store: createCriStore(dir, { seedCatalog: true }) };
}

function writeArt(name: string, body: unknown): string {
  mkdirSync(ARTIFACT_DIR, { recursive: true });
  const rel = path.join(".cri-store", "continuous-ingest-artifacts", `${name}.json`);
  writeFileSync(path.join(REPO, rel), JSON.stringify(body, null, 2));
  return rel;
}

describe("CONTINUOUS-INGEST product slice", () => {
  it("evidence JSON matches module exports and digest", () => {
    const onDisk = assertContinuousIngestEvidenceConsistent(REPO);
    expect(onDisk.digest).toBe(continuousIngestProductDigest());
    expect(onDisk.productStatus).toBe(CONTINUOUS_INGEST_PRODUCT_STATUS);
    expect(onDisk.readinessClaim).toBeNull();
    expect(onDisk.trackState).toBe("IMPLEMENTATION_AUTHORIZED");
    expect(onDisk.mandatoryReconcileCoupling).toBe(true);
    expect(onDisk.autoTrustElevation).toBe(false);
  });

  it("pack documents exist and forbid CONTINUOUS_INGESTION_READY status claims", () => {
    for (const rel of CONTINUOUS_INGEST_PACK_DOCUMENTS) {
      expect(existsSync(path.join(REPO, rel)), rel).toBe(true);
      const body = readFileSyncUtf8(rel);
      expect(body).not.toMatch(/continuous ingestion is ready/i);
      expect(body).not.toMatch(
        /\|\s*\*{0,2}`?CONTINUOUS_INGESTION_READY`?\*{0,2}\s*\|/,
      );
      if (rel.endsWith(".md")) {
        expect(body).toContain("NOT APPROVED");
      } else {
        expect(body).toMatch(/"selfApproved"\s*:\s*false/);
      }
    }
    expect(buildContinuousIngestProductEvidence().nonClaims).toEqual([
      ...CONTINUOUS_INGEST_NON_CLAIMS,
    ]);
    expect(CONTINUOUS_INGEST_NON_CLAIMS).toContain("not_continuous_ingestion_ready");
    expect(CONTINUOUS_INGESTION_READY_FORBIDDEN).toBe("CONTINUOUS_INGESTION_READY");
  });

  it("execution tree docs/ops-ingest is present", () => {
    expect(existsSync(path.join(REPO, "docs/ops-ingest"))).toBe(true);
  });

  it("happy path: ingest + mandatory reconcile; readinessClaim null; quarantined", () => {
    const { store } = tmpStore();
    const art = writeArt("cycle-ok", { n: 1 });
    const result = runContinuousIngestCycle(store, REPO, {
      auth: OPERATOR,
      authorizeContinuousIngest: AUTHORIZE_CONTINUOUS_INGEST,
      adapter: "manual-feed",
      feedItems: [{ artifactPath: art, title: "cycle-ok", seed: "ci-ok" }],
      seed: "cycle-ok",
    });
    expect(result.status).toBe(CONTINUOUS_INGEST_PRODUCT_STATUS);
    expect(result.readinessClaim).toBeNull();
    expect(result.reconcileOutcome).toBe("completed");
    expect(result.ingested).toHaveLength(1);
    expect(result.ingested[0].trustClass).toBe("QUARANTINED");
    expect(result.ingested[0].created).toBe(true);
    expect(result.nonClaims).toContain("not_continuous_ingestion_ready");
  });

  it("fail closed without authorize token", () => {
    const { store } = tmpStore();
    const art = writeArt("no-authz", { n: 2 });
    expect(() =>
      runContinuousIngestCycle(store, REPO, {
        auth: OPERATOR,
        authorizeContinuousIngest: "NO" as typeof AUTHORIZE_CONTINUOUS_INGEST,
        adapter: "scheduled-poll",
        feedItems: [{ artifactPath: art, title: "no-authz" }],
      }),
    ).toThrow(CriDomainError);
  });

  it("fail closed for unauthenticated role", () => {
    const { store } = tmpStore();
    const art = writeArt("unauth", { n: 3 });
    expect(() =>
      runContinuousIngestCycle(store, REPO, {
        auth: UNAUTH,
        authorizeContinuousIngest: AUTHORIZE_CONTINUOUS_INGEST,
        adapter: "webhook-batch",
        feedItems: [{ artifactPath: art, title: "unauth" }],
      }),
    ).toThrow(/AUTHORIZATION_DENIED|reconcile_operator/);
  });

  it("fail closed on empty feed", () => {
    const { store } = tmpStore();
    expect(() =>
      runContinuousIngestCycle(store, REPO, {
        auth: OPERATOR,
        authorizeContinuousIngest: AUTHORIZE_CONTINUOUS_INGEST,
        adapter: "manual-feed",
        feedItems: [],
      }),
    ).toThrow(/at least one feed item/);
  });

  it("requireReconcile=false is non-authoritative and never READY", () => {
    const { store } = tmpStore();
    const art = writeArt("skip-recon", { n: 4 });
    const result = runContinuousIngestCycle(store, REPO, {
      auth: OPERATOR,
      authorizeContinuousIngest: AUTHORIZE_CONTINUOUS_INGEST,
      adapter: "manual-feed",
      feedItems: [{ artifactPath: art, title: "skip-recon", seed: "skip" }],
      requireReconcile: false,
    });
    expect(result.reconcileOutcome).toBe("skipped_unauthorized");
    expect(result.authoritativeCurrent).toBe(false);
    expect(result.readinessClaim).toBeNull();
  });
});

function readFileSyncUtf8(rel: string): string {
  return readFileSync(path.join(REPO, rel), "utf8");
}
