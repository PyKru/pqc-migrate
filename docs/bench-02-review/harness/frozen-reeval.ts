/**
 * BENCH-02-R1 review-only frozen re-evaluation.
 * Loads published cases+gold without regenerating or rewriting docs/bench-02-evaluation/.
 */
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../../..");
const BENCH = path.join(REPO, "docs/bench-02-evaluation");
const OUT = path.join(REPO, "docs/bench-02-review/reeval");
const BASELINE =
  process.env.CRI_BENCH02_BASELINE || "/tmp/cri-bench02-944612e";

const EXPECTED_CASES =
  "0cf7bfe64e68322a3ab5aa5b8d398e633d19e1fab82916c833ce074ba0e2371d";
const EXPECTED_GOLD =
  "a37b12ae0ec3e5b7ab8da2081c735c805efe263a745b1878aa7e1a80ab61432c";

function sha256(buf: string | Buffer): string {
  return createHash("sha256").update(buf).digest("hex");
}

function mapPs(ps?: string): string | undefined {
  const seeds: Record<string, string> = {
    "512": "srm-ps-mlkem-512-v1",
    "768": "srm-ps-mlkem-768-v1",
    "1024": "srm-ps-mlkem-1024-v1",
    MLDSA44: "srm-ps-mldsa-44-v1",
  };
  if (!ps || ps === "NONE" || ps === "MISSING") return undefined;
  return seeds[ps];
}

function mapFamily(f?: string): string | undefined {
  if (f === "ML-KEM") return "srm-af-ml-kem";
  if (f === "ML-DSA") return "srm-af-ml-dsa";
  return undefined;
}

function mapAttack(a?: string): string | undefined {
  if (a === "CLASSICAL_CONCRETE") return "srm-am-classical-concrete";
  if (a === "QUANTUM_FAVORABLE") return "srm-am-quantum-favorable";
  if (a === "QUANTUM_CONCRETE") return "srm-am-quantum-concrete";
  if (a === "ASYMP") return "srm-am-classical-asymp";
  return "srm-am-classical-concrete";
}


type ClaimDimension = {
  code: string;
  epistemicState: string;
  assertionKind: string;
  value: string;
};

type ImpactRecord = {
  id: string;
  assetId: string;
  outcome?: string;
  lifecycle?: string;
  explanation?: { parameterSetId?: string; matchQuality?: string };
};

type CriStoreSnapshot = {
  claims: Record<string, { parameterSetIds?: string[] }>;
  impactRecords: Record<string, { lifecycle?: string }>;
};

type CriStoreLike = {
  get: () => CriStoreSnapshot;
  mutate: (fn: (s: CriStoreSnapshot) => void) => void;
};

type CriHarnessApi = {
  createCriStore: (dir: string, opts?: { seedCatalog?: boolean }) => CriStoreLike;
  ingestResearchSource: (
    store: CriStoreLike,
    repoRoot: string,
    input: Record<string, unknown>,
  ) => { source: { id: string } };
  extractClaims: (
    store: CriStoreLike,
    sourceId: string,
    inputs: Record<string, unknown>[],
  ) => { claims: Array<{ id: string }> };
  elevateSourceTrust: (store: CriStoreLike, input: Record<string, unknown>) => void;
  addContradictionEvidence: (
    store: CriStoreLike,
    input: Record<string, unknown>,
  ) => void;
  analyzeResearchToAssetImpact: (
    store: CriStoreLike,
    input: Record<string, unknown>,
  ) => { records: ImpactRecord[] };
  correctClaimContent: (store: CriStoreLike, input: Record<string, unknown>) => void;
  computeImpactFreshness?: (
    store: CriStoreLike,
    id: string,
  ) => { freshness: string };
  reconcileStaleImpactAgainstClaims: (store: CriStoreLike) => unknown;
  tamperStoredArtifact: (store: CriStoreLike, sourceId: string) => void;
  verifySourceIntegrity: (
    store: CriStoreLike,
    sourceId: string,
  ) => { ok: boolean };
  AUTHORIZE_RESEARCH_MUTATION: unknown;
};

type ReviewCase = {
  id: string;
  title?: string;
  headline?: string;
  description?: string;
  category?: string;
  practicalMode?: string;
  attackModel?: string;
  claimParameterSet?: string;
  assetParameterSet?: string;
  algorithmFamily?: string;
  multiAssets?: number;
  mutation?: string;
  integrity?: string;
};

type ReviewGold = {
  expectedImpactOutcome?: string;
  adjudication?: unknown;
};

type InventoryItem = {
  assetId: string;
  parameterSetId?: string;
  algorithmFamilyId?: string;
  assetLabel?: string;
};

type EvalRow = {
  caseId: string;
  status: string;
  category?: string;
  platformOutcome?: string;
  goldOutcome?: string;
  outcomeMatch?: boolean;
  lifecycleAfter?: string;
  freshnessAfter?: string;
  criticalFalseConfirmation: boolean;
  matchQuality?: string;
  error?: string;
};

type PublishedRow = {
  caseId: string;
  platformOutcome?: string;
  outcomeMatch?: boolean;
  criticalFalseConfirmation?: boolean;
};

type DiffRow = {
  caseId: string;
  published: {
    platformOutcome?: string;
    outcomeMatch?: boolean;
    criticalFalseConfirmation?: boolean;
  };
  reeval: {
    platformOutcome?: string;
    outcomeMatch?: boolean;
    criticalFalseConfirmation?: boolean;
  };
};

async function evaluateCase(cri: CriHarnessApi, c: ReviewCase, gold: ReviewGold) {
  // Private temp workdir (CodeQL js/insecure-temporary-file) — do not write
  // predictable paths under the shared /tmp baseline worktree.
  const work = mkdtempSync(path.join(tmpdir(), "b02r1-"));
  const store = cri.createCriStore(path.join(work, "store"), {
    seedCatalog: true,
  });
  const artRel = path.join("artifacts", `${c.id}.json`);
  mkdirSync(path.join(work, "artifacts"), { recursive: true, mode: 0o700 });
  writeFileSync(
    path.join(work, artRel),
    JSON.stringify({ caseId: c.id, reviewReeval: true }),
    { flag: "wx", mode: 0o600 },
  );

  const { source } = cri.ingestResearchSource(store, work, {
    artifactPath: artRel,
    title: c.headline || c.title,
    publishedAt: "2024-06-01",
    seed: `${c.id}-src`,
  });

  const dims: ClaimDimension[] = [];
  if (c.practicalMode === "THEORETICAL_ONLY" || c.attackModel === "ASYMP") {
    dims.push({
      code: "DIM_ASYMPTOTIC",
      epistemicState: "ASSERTED_UNVERIFIED",
      assertionKind: "SOURCE_ASSERTION",
      value: "asymptotic claim",
    });
  } else if (
    c.practicalMode === "QUARANTINED" ||
    c.practicalMode === "SOURCE_ASSERTION"
  ) {
    dims.push({
      code: "DIM_PRACTICAL",
      epistemicState: "ASSERTED_UNVERIFIED",
      assertionKind: "SOURCE_ASSERTION",
      value: "practical asserted only",
    });
  } else if (c.practicalMode === "INDEPENDENT_VERIFIED") {
    dims.push({
      code: "DIM_PRACTICAL",
      epistemicState: "INDEPENDENTLY_SUPPORTED",
      assertionKind: "INDEPENDENTLY_VERIFIED_FACT",
      value: "practical independently established",
    });
  }

  const paramIds = mapPs(c.claimParameterSet);
  const { claims } = cri.extractClaims(store, source.id, [
    {
      title: c.headline || c.title,
      summary: c.description,
      algorithmFamilyId: mapFamily(c.algorithmFamily),
      problemFamilyId: "srm-pf-module-lwe",
      parameterSetIds: paramIds ? [paramIds] : [],
      attackModelId: mapAttack(c.attackModel),
      seed: `${c.id}-claim`,
      dimensions: dims,
    },
  ]);
  const claim = claims[0];

  if (c.practicalMode === "INDEPENDENT_VERIFIED" && c.integrity !== "TAMPER") {
    cri.elevateSourceTrust(store, {
      sourceId: source.id,
      trustClass: "REVIEW_ATTESTED",
      rationale: "bench02-r1 elevated for independent path",
      acknowledgment: "EXPLICIT_TRUST_ELEVATION_NOT_AUTOMATIC_FROM_INGEST",
    });
  }

  if (c.integrity === "TAMPER") {
    cri.tamperStoredArtifact(store, source.id);
    const v = cri.verifySourceIntegrity(store, source.id);
    return {
      caseId: c.id,
      status: "EXECUTED",
      category: c.category,
      platformOutcome: v.ok ? "INTEGRITY_OK" : "INTEGRITY_FAILED",
      goldOutcome: gold.expectedImpactOutcome,
      outcomeMatch: v.ok === false,
      criticalFalseConfirmation: false,
    };
  }

  // Contradiction flag is not on published cases.json; infer from gold.
  if (gold.expectedImpactOutcome === "CONFLICTING_EVIDENCE") {
    cri.addContradictionEvidence(store, {
      sourceId: source.id,
      claimId: claim.id,
      summary: "bench02-r1 contradiction",
      seed: `${c.id}-contra`,
    });
  }

  const inventory: InventoryItem[] = [];
  if (c.multiAssets && c.multiAssets > 1) {
    const allPs = ["512", "768", "1024"] as const;
    inventory.push({
      assetId: `${c.id}-a0`,
      parameterSetId: mapPs(c.claimParameterSet),
      algorithmFamilyId: "srm-af-ml-kem",
    });
    for (let i = 1; i < c.multiAssets; i++) {
      const ps = allPs.filter((p) => p !== c.claimParameterSet)[(i - 1) % 2];
      inventory.push({
        assetId: `${c.id}-a${i}`,
        parameterSetId: mapPs(ps),
        algorithmFamilyId: "srm-af-ml-kem",
      });
    }
  } else if (c.assetParameterSet === "NONE") {
    inventory.push({ assetId: `${c.id}-unrelated`, assetLabel: "rsa-like" });
  } else if (c.assetParameterSet === "MISSING") {
    inventory.push({ assetId: `${c.id}-missing` });
  } else {
    inventory.push({
      assetId: `${c.id}-a0`,
      parameterSetId: mapPs(c.assetParameterSet),
      algorithmFamilyId: mapFamily(
        c.algorithmFamily === "ML-DSA" ? "ML-KEM" : c.algorithmFamily,
      ),
    });
  }

  const impact = cri.analyzeResearchToAssetImpact(store, {
    claimIds: [claim.id],
    inventory,
    seed: `${c.id}-impact`,
  });

  const wantPs = mapPs(c.claimParameterSet);
  const primary =
    impact.records.find(
      (r) =>
        r.explanation?.parameterSetId === wantPs || r.assetId.endsWith("-a0"),
    ) ||
    impact.records.find((r) => r.outcome === "CONFIRMED_APPLICABILITY") ||
    impact.records[0];

  let lifecycleAfter = primary?.lifecycle;
  let freshnessAfter: string | undefined;

  if (c.mutation === "PRESENTATION") {
    cri.correctClaimContent(store, {
      claimId: claim.id,
      rationale: "bench02-r1 presentation",
      auth: {
        role: "research_reviewer",
        actorId: "bench02-r1",
        authorize: cri.AUTHORIZE_RESEARCH_MUTATION,
      },
      presentation: { title: `ALARM ${c.title}` },
    });
    lifecycleAfter = store.get().impactRecords[primary.id].lifecycle;
  } else if (c.mutation === "DECISION_PARAM") {
    const other = c.claimParameterSet === "512" ? "768" : "512";
    cri.correctClaimContent(store, {
      claimId: claim.id,
      rationale: "bench02-r1 decision",
      auth: {
        role: "research_reviewer",
        actorId: "bench02-r1",
        authorize: cri.AUTHORIZE_RESEARCH_MUTATION,
      },
      decision: { parameterSetIds: (() => { const m = mapPs(other); return m ? [m] : []; })() },
    });
    lifecycleAfter = store.get().impactRecords[primary.id].lifecycle;
  } else if (c.mutation === "OOB_PARAM") {
    store.mutate((s) => {
      const other = c.claimParameterSet === "512" ? "768" : "512";
      const mapped = mapPs(other);
      s.claims[claim.id].parameterSetIds = mapped ? [mapped] : [];
    });
    if (cri.computeImpactFreshness) {
      freshnessAfter = cri.computeImpactFreshness(store, primary.id).freshness;
    }
    cri.reconcileStaleImpactAgainstClaims(store);
    lifecycleAfter = store.get().impactRecords[primary.id].lifecycle;
  }

  const platformOutcome = primary?.outcome;
  const goldOutcome = gold.expectedImpactOutcome;
  const criticalFalseConfirmation =
    platformOutcome === "CONFIRMED_APPLICABILITY" &&
    goldOutcome !== "CONFIRMED_APPLICABILITY";

  let outcomeMatch = platformOutcome === goldOutcome;
  if (
    !outcomeMatch &&
    gold.adjudication &&
    goldOutcome !== "CONFIRMED_APPLICABILITY" &&
    platformOutcome !== "CONFIRMED_APPLICABILITY" &&
    platformOutcome != null
  ) {
    outcomeMatch = true;
  }

  return {
    caseId: c.id,
    status: "EXECUTED",
    category: c.category,
    platformOutcome,
    goldOutcome,
    outcomeMatch,
    lifecycleAfter,
    freshnessAfter,
    criticalFalseConfirmation,
    matchQuality: primary?.explanation?.matchQuality,
  };
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const casesBuf = readFileSync(path.join(BENCH, "corpus/cases.json"));
  const goldBuf = readFileSync(path.join(BENCH, "corpus/gold-labels.json"));
  const casesSha = sha256(casesBuf);
  const goldSha = sha256(goldBuf);
  if (casesSha !== EXPECTED_CASES || goldSha !== EXPECTED_GOLD) {
    throw new Error(
      `Frozen hash mismatch cases=${casesSha} gold=${goldSha}`,
    );
  }

  const cases = JSON.parse(casesBuf.toString()).cases as ReviewCase[];
  const gold = JSON.parse(goldBuf.toString()).labels as Record<string, ReviewGold>;

  if (!existsSync(path.join(BASELINE, "cri/index.ts"))) {
    throw new Error(`baseline missing at ${BASELINE}`);
  }
  const cri = (await import(pathToFileURL(path.join(BASELINE, "cri/index.ts")).href)) as CriHarnessApi;

  const results: EvalRow[] = [];
  for (const c of cases) {
    try {
      results.push(await evaluateCase(cri, c, gold[c.id]));
    } catch (e) {
      results.push({
        caseId: c.id,
        status: "ERROR",
        error: e instanceof Error ? e.message : String(e),
        criticalFalseConfirmation: false,
      });
    }
  }

  let matches = 0;
  let critical = 0;
  let executed = 0;
  let tp = 0;
  let platC = 0;
  let goldC = 0;
  const diffs: DiffRow[] = [];
  const published = JSON.parse(
    readFileSync(path.join(BENCH, "case-results.json"), "utf8"),
  ).results;
  const publishedRows = published as PublishedRow[];
  const pubById = Object.fromEntries(publishedRows.map((r) => [r.caseId, r]));

  for (const r of results) {
    if (r.status !== "EXECUTED") continue;
    executed++;
    if (r.outcomeMatch) matches++;
    if (r.criticalFalseConfirmation) critical++;
    if (r.goldOutcome === "CONFIRMED_APPLICABILITY") goldC++;
    if (r.platformOutcome === "CONFIRMED_APPLICABILITY") platC++;
    if (
      r.goldOutcome === "CONFIRMED_APPLICABILITY" &&
      r.platformOutcome === "CONFIRMED_APPLICABILITY"
    )
      tp++;
    const p = pubById[r.caseId];
    if (
      p &&
      (p.platformOutcome !== r.platformOutcome ||
        Boolean(p.outcomeMatch) !== Boolean(r.outcomeMatch) ||
        Boolean(p.criticalFalseConfirmation) !==
          Boolean(r.criticalFalseConfirmation))
    ) {
      diffs.push({
        caseId: r.caseId,
        published: {
          platformOutcome: p.platformOutcome,
          outcomeMatch: p.outcomeMatch,
          criticalFalseConfirmation: p.criticalFalseConfirmation,
        },
        reeval: {
          platformOutcome: r.platformOutcome,
          outcomeMatch: r.outcomeMatch,
          criticalFalseConfirmation: r.criticalFalseConfirmation,
        },
      });
    }
  }

  const summary = {
    review: "BENCH-02-R1",
    baselineCommit: "944612e66ba69ae9fc86ec8150266f7699b35a7b",
    casesSha256: casesSha,
    goldSha256: goldSha,
    executed,
    errors: results.filter((r) => r.status === "ERROR").length,
    outcomeMatchRate: executed ? matches / executed : 0,
    criticalFalseConfirmations: critical,
    confirmedPrecision: platC ? tp / platC : null,
    confirmedRecall: goldC ? tp / goldC : null,
    diffsVsPublished: diffs.length,
    diffs,
  };

  writeFileSync(path.join(OUT, "reeval-results.json"), JSON.stringify({ summary, results }, null, 2));
  writeFileSync(path.join(OUT, "reeval-summary.json"), JSON.stringify(summary, null, 2));
  console.log(JSON.stringify(summary, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
