/**
 * LIMITATIONS depth scope — residual IDs for live KMS / CAVP / org soak.
 *
 * Scopes follow-on Worker assignment IDs without reopening landed L-* slices
 * and without fabricating live soak or CAVP evidence.
 *
 * Measurement posture for each depth residual: NOT_MEASURED + EXTERNAL.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

export const LIMITATIONS_DEPTH_ENGINEERING_SLICE =
  "LIMITATIONS-DEPTH" as const;

/** Scoping complete — does not mean depth gaps are measured or closed. */
export const LIMITATIONS_DEPTH_SCOPE_STATUS =
  "LIMITATIONS_DEPTH_SCOPE_COMPLETE" as const;

/** Per-residual measurement posture until real evidence lands. */
export const LIMITATIONS_DEPTH_MEASUREMENT = "NOT_MEASURED" as const;

/** Evidence class — requires operator/lab/external supply, not Worker invent. */
export const LIMITATIONS_DEPTH_EVIDENCE_CLASS = "EXTERNAL" as const;

export const LIMITATIONS_DEPTH_RESIDUAL_IDS = [
  "L-DEPTH-01",
  "L-DEPTH-02",
  "L-DEPTH-03",
] as const;

export type LimitationsDepthResidualId =
  (typeof LIMITATIONS_DEPTH_RESIDUAL_IDS)[number];

export const LIMITATIONS_DEPTH_WORKER_IDS = [
  "L-DEPTH-KMS-LIVE",
  "L-DEPTH-CAVP",
  "L-DEPTH-ORG-SOAK",
] as const;

export type LimitationsDepthWorkerId =
  (typeof LIMITATIONS_DEPTH_WORKER_IDS)[number];

export interface LimitationsDepthResidual {
  residualId: LimitationsDepthResidualId;
  workerId: LimitationsDepthWorkerId;
  parentLimitationId: "L-HSM-02" | "L-PQC-01" | "L-RT-03";
  track: 1 | 2 | 3;
  gate: string;
  title: string;
  measurement: typeof LIMITATIONS_DEPTH_MEASUREMENT;
  evidenceClass: typeof LIMITATIONS_DEPTH_EVIDENCE_CLASS;
  requiredEvidence: string[];
  promotionBlockedUntil: string;
  sameIdReopen: false;
}

/**
 * New residual IDs — not same-ID reopen of L-PQC-01/02, L-HSM-01/02, L-RT-01/03.
 */
export const LIMITATIONS_DEPTH_RESIDUALS: readonly LimitationsDepthResidual[] =
  [
    {
      residualId: "L-DEPTH-01",
      workerId: "L-DEPTH-KMS-LIVE",
      parentLimitationId: "L-HSM-02",
      track: 3,
      gate: "gates/hsm-kms",
      title: "Live cloud-KMS soak evidence on disk",
      measurement: LIMITATIONS_DEPTH_MEASUREMENT,
      evidenceClass: LIMITATIONS_DEPTH_EVIDENCE_CLASS,
      requiredEvidence: [
        "docs/evidence/cloud-kms-soak-latest.json with live:true and roundTripOk:true",
        "GATE product version promotion to 0.2.0-cloud only after soak on disk",
      ],
      promotionBlockedUntil:
        "Honest AWS or LocalStack soak JSON recorded (not fixture-mock)",
      sameIdReopen: false,
    },
    {
      residualId: "L-DEPTH-02",
      workerId: "L-DEPTH-CAVP",
      parentLimitationId: "L-PQC-01",
      track: 1,
      gate: "gates/pqc-correctness",
      title: "NIST CAVP / independent FIPS module vector packs",
      measurement: LIMITATIONS_DEPTH_MEASUREMENT,
      evidenceClass: LIMITATIONS_DEPTH_EVIDENCE_CLASS,
      requiredEvidence: [
        "Operator-supplied NIST CAVP (or validated-module) vector packs",
        "Independent module lineage distinct from noble deterministic KATs",
      ],
      promotionBlockedUntil:
        "Operator/lab wires CAVP packs — deterministic KATs alone never promote",
      sameIdReopen: false,
    },
    {
      residualId: "L-DEPTH-03",
      workerId: "L-DEPTH-ORG-SOAK",
      parentLimitationId: "L-RT-03",
      track: 2,
      gate: "gates/runtime-visibility",
      title: "Org soak for runtime TLS assessment",
      measurement: LIMITATIONS_DEPTH_MEASUREMENT,
      evidenceClass: LIMITATIONS_DEPTH_EVIDENCE_CLASS,
      requiredEvidence: [
        "Organization-authorized soak against real endpoints under budget policy",
        "runtime-visibility GATE 1.0.0 org-soak criterion satisfied",
      ],
      promotionBlockedUntil:
        "Org soak evidence recorded — dictionary metrics alone never promote",
      sameIdReopen: false,
    },
  ] as const;

export const LIMITATIONS_DEPTH_NON_CLAIMS = [
  "not_live_kms_soak_fabricated",
  "not_cavp_results_fabricated",
  "not_org_soak_fabricated",
  "not_gate_0_2_0_cloud_promoted",
  "not_fips_module_validated",
  "not_runtime_1_0_0_promoted",
  "not_same_id_reopen_of_L_PQC_01_02_L_HSM_01_02_L_RT_01_03",
  "not_self_approved",
] as const;

export const LIMITATIONS_DEPTH_PACK_DOCUMENTS = [
  "docs/limitations-depth/README.md",
  "docs/limitations-depth/residual-ids.md",
  "docs/limitations-depth/limitations.md",
  "docs/limitations-depth/scope-status.json",
  "docs/evidence/limitations-depth-scope.json",
] as const;

export const LIMITATIONS_DEPTH_LIVE_SOAK_PATH =
  "docs/evidence/cloud-kms-soak-latest.json" as const;

export const LIMITATIONS_DEPTH_EVIDENCE_PATH =
  "docs/evidence/limitations-depth-scope.json" as const;

export interface LimitationsDepthScopeEvidence {
  engineeringSlice: typeof LIMITATIONS_DEPTH_ENGINEERING_SLICE;
  scopeStatus: typeof LIMITATIONS_DEPTH_SCOPE_STATUS;
  measurementDefault: typeof LIMITATIONS_DEPTH_MEASUREMENT;
  evidenceClassDefault: typeof LIMITATIONS_DEPTH_EVIDENCE_CLASS;
  selfCheck: "NOT APPROVED";
  residuals: typeof LIMITATIONS_DEPTH_RESIDUALS;
  workerIds: typeof LIMITATIONS_DEPTH_WORKER_IDS;
  nonClaims: typeof LIMITATIONS_DEPTH_NON_CLAIMS;
  packDocuments: typeof LIMITATIONS_DEPTH_PACK_DOCUMENTS;
  liveSoakArtifactPresent: boolean;
  cavpPacksPresent: false;
  orgSoakEvidencePresent: false;
  gateCloudPromoted: false;
  gateRuntimePromotedTo1: false;
  parentPartialsRetained: readonly [
    "L-PQC-01",
    "L-HSM-02",
    "L-RT-03",
  ];
  evidenceDigest: string;
}

function repoRoot(): string {
  return process.cwd();
}

function liveSoakPresent(root = repoRoot()): boolean {
  return existsSync(path.join(root, LIMITATIONS_DEPTH_LIVE_SOAK_PATH));
}

function digestPayload(
  payload: Omit<LimitationsDepthScopeEvidence, "evidenceDigest">,
): string {
  return createHash("sha256")
    .update(
      JSON.stringify({
        engineeringSlice: payload.engineeringSlice,
        scopeStatus: payload.scopeStatus,
        residualIds: payload.residuals.map((r) => r.residualId),
        workerIds: [...payload.workerIds],
        measurementDefault: payload.measurementDefault,
        evidenceClassDefault: payload.evidenceClassDefault,
        liveSoakArtifactPresent: payload.liveSoakArtifactPresent,
        cavpPacksPresent: payload.cavpPacksPresent,
        orgSoakEvidencePresent: payload.orgSoakEvidencePresent,
        nonClaims: [...payload.nonClaims],
      }),
    )
    .digest("hex");
}

export function buildLimitationsDepthScopeEvidence(
  root = repoRoot(),
): LimitationsDepthScopeEvidence {
  const soakPresent = liveSoakPresent(root);
  const base = {
    engineeringSlice: LIMITATIONS_DEPTH_ENGINEERING_SLICE,
    scopeStatus: LIMITATIONS_DEPTH_SCOPE_STATUS,
    measurementDefault: LIMITATIONS_DEPTH_MEASUREMENT,
    evidenceClassDefault: LIMITATIONS_DEPTH_EVIDENCE_CLASS,
    selfCheck: "NOT APPROVED" as const,
    residuals: LIMITATIONS_DEPTH_RESIDUALS,
    workerIds: LIMITATIONS_DEPTH_WORKER_IDS,
    nonClaims: LIMITATIONS_DEPTH_NON_CLAIMS,
    packDocuments: LIMITATIONS_DEPTH_PACK_DOCUMENTS,
    liveSoakArtifactPresent: soakPresent,
    cavpPacksPresent: false as const,
    orgSoakEvidencePresent: false as const,
    gateCloudPromoted: false as const,
    gateRuntimePromotedTo1: false as const,
    parentPartialsRetained: ["L-PQC-01", "L-HSM-02", "L-RT-03"] as const,
  };
  return {
    ...base,
    evidenceDigest: digestPayload(base),
  };
}

export function limitationsDepthScopeDigest(root = repoRoot()): string {
  return buildLimitationsDepthScopeEvidence(root).evidenceDigest;
}

/**
 * Fail-closed honesty: scoping may complete while depth remains NOT_MEASURED.
 * Never treat absent soak / CAVP / org soak as measured.
 */
export function assertLimitationsDepthScopeHonest(root = repoRoot()): void {
  const evidence = buildLimitationsDepthScopeEvidence(root);
  if (evidence.scopeStatus !== LIMITATIONS_DEPTH_SCOPE_STATUS) {
    throw new Error("LIMITATIONS depth scope status mismatch");
  }
  for (const r of evidence.residuals) {
    if (r.measurement !== "NOT_MEASURED") {
      throw new Error(`${r.residualId} must remain NOT_MEASURED without evidence`);
    }
    if (r.evidenceClass !== "EXTERNAL") {
      throw new Error(`${r.residualId} evidence class must be EXTERNAL`);
    }
    if (r.sameIdReopen !== false) {
      throw new Error(`${r.residualId} must not reopen parent L-* IDs`);
    }
  }
  if (evidence.cavpPacksPresent) {
    throw new Error("CAVP packs must not be fabricated as present");
  }
  if (evidence.orgSoakEvidencePresent) {
    throw new Error("Org soak must not be fabricated as present");
  }
  if (evidence.gateCloudPromoted) {
    throw new Error("GATE 0.2.0-cloud must not be claimed promoted without soak");
  }
  if (evidence.gateRuntimePromotedTo1) {
    throw new Error("runtime-visibility 1.0.0 must not be claimed without org soak");
  }
  if (evidence.selfCheck !== "NOT APPROVED") {
    throw new Error("Implementer must not self-approve LIMITATIONS depth scope");
  }

  const gateHsm = readFileSync(path.join(root, "gates/hsm-kms/GATE.md"), "utf8");
  if (/^\*\*Product version:\*\* `0\.2\.0-cloud`/m.test(gateHsm)) {
    throw new Error("hsm-kms GATE prematurely promoted to 0.2.0-cloud");
  }
  if (
    !existsSync(path.join(root, LIMITATIONS_DEPTH_LIVE_SOAK_PATH)) &&
    /LIVE-SERVICE-VERIFIED/.test(
      readFileSync(
        path.join(root, "docs/migration/provider-compatibility.md"),
        "utf8",
      ),
    ) === false
  ) {
    // provider-compat may mention the term as a negative; presence of soak is the measure
  }
  if (existsSync(path.join(root, LIMITATIONS_DEPTH_LIVE_SOAK_PATH))) {
    const soak = JSON.parse(
      readFileSync(path.join(root, LIMITATIONS_DEPTH_LIVE_SOAK_PATH), "utf8"),
    ) as { live?: boolean };
    if (soak.live !== true) {
      throw new Error("cloud-kms-soak-latest.json present but live!==true");
    }
  }
}
