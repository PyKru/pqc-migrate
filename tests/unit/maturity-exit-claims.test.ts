/**
 * CRI-ENTERPRISE-TRANSFORM-05 — maturity exit claim verifier.
 * CRI-HONESTY-REGRESSION-FLOOR-01 — tip honesty/authz check-id floor.
 * CRI-EXIT6-SOAK-INVENT-SYNONYM-01 — soak invent near-miss synonyms.
 * CRI-RSA-URGENCY-BANNER-HONESTY-DENSITY-01 — banner not-a-claim + invent pin.
 * CRI-EXIT5-LAB-MET-INVENT-DOCS-CLEAN-01 — negation-aware Met invent + docs-clean.
 * CRI-EXIT5-MET-DENIAL-NEARMISS-01 — denial near-miss strips.
 * CRI-RSA-URGENCY-REPORT-HONESTY-FLOOR-01 — report HTML/CSV tip floor (L-UNIT-ONLY).
 * CRI-RSA-URGENCY-REPORT-FLOOR-HARDEN-01 — unique chrome + coincident fixture.
 * CRI-RSA-URGENCY-HISTORICAL-PLAYBOOK-FLOOR-01 — Wave 3 historical playbook tip floor.
 * CRI-RSA-URGENCY-CUSTODY-REALISM-FLOOR-01 — Wave 4 custody realism tip floor.
 * CRI-RSA-URGENCY-PURE-PQ-DESTINATION-FLOOR-01 — Wave 2 pure-PQ destination tip floor.
 * CRI-EXIT6-REASSESS-EVIDENCE-FLOOR-01 — Exit 6 reassess evidence envelope tip floor.
 * CRI-ASSURE-BIND-LOCAL-FIRST-FLOOR-01 — readiness→assurance bind local-first tip floor.
 * CRI-CLOUD-KMS-HONESTY-FLOOR-01 — Cloud KMS mock≠live / LIVE·GATE·FIPS tip floor.
 * CRI-OPENSSL-HONESTY-FLOOR-01 — OpenSSL classical≠PQ-exec / FIPS tip floor.
 * CRI-SEALED-CUSTODY-HONESTY-FLOOR-01 — sealed custody software≠hardware tip floor.
 * CRI-SOFTHSM-HONESTY-FLOOR-01 — SoftHSM fixture honesty tip floor densify.
 * CRI-EXIT5-PQM-LEAF-CUTOVER-FLAGS-FLOOR-01 — multi-leaf PQM cutover flags tip floor.
 * CRI-EXIT5-PQM-PLANNING-LEAF-CUTOVER-FLAGS-FLOOR-01 — residual planning-leaf tip floor.
 * CRI-EXIT5-LAB-ORCH-EVIDENCE-FLOOR-01 — lab orch evidence beyond fileExists tip floor.
 * CRI-EXIT-MET-SEALS-DENIAL-TAIL-FLOOR-01 — Met seals tip floor + L-DENIAL-TAIL densify.
 * CRI-BOUNDARY-POLICY-SEALS-FLOOR-01 — boundary/policy seals tip floor densify.
 */
import { describe, expect, it } from "vitest";
import { promises as fs } from "node:fs";
import path from "node:path";
import { RISK_POSTURE_BANNERS } from "../../capabilities/pqc_migration/assessment";
import { READINESS_ASSURANCE_BIND_LIMITATIONS } from "../../capabilities/pqc_migration/bind-assurance";
import {
  PURE_PQ_CUTOVER_WAVES,
  PURE_PQ_DESTINATION,
} from "../../capabilities/pqc_migration/destination-profile";
import {
  HISTORICAL_HONESTY,
  buildHistoricalRsaPlaybook,
} from "../../capabilities/pqc_migration/historical-playbook";
import { CONTINUOUS_INGESTION_READY_FORBIDDEN } from "../../capabilities/ri/ingest-scale-authorization-gate";
import {
  CLOUD_KMS_MOCK_NOT_LIVE_NOTE,
  noteClaimsCloudKmsInvent,
} from "../../core/providers/cloud-kms-honesty";
import {
  OPENSSL_CLASSICAL_NOT_PQC_NOTE,
  noteClaimsOpenSslInvent,
} from "../../core/providers/openssl-honesty";
import {
  SEALED_HSM_SOFTWARE_NOTE,
  noteClaimsSealedCustodyInvent,
} from "../../core/providers/sealed-custody-honesty";
import {
  SOFTHSM_SOFTWARE_FIXTURE_NOTE,
  noteClaimsSoftHsmHardwareInvent,
} from "../../core/providers/softhsm-honesty";
import { custodyStatusReport } from "../../core/providers/custody-status";
import type { DiscoveryReport } from "../../migration/discovery";
import {
  assertAuthzCliMutateHelperPresent,
  assertBindAssuranceHonesty,
  assertBindAssuranceHonestyFloor,
  assertCloudKmsHonestyFloor,
  assertCustodyRealismHonesty,
  assertCustodyRealismHonestyFloor,
  assertExit5LabDocsMetInventClean,
  assertExit6OpsSoakDocsClean,
  assertHistoricalPlaybookHonesty,
  assertHistoricalPlaybookHonestyFloor,
  assertOpenSslHonestyFloor,
  assertSealedCustodyHonestyFloor,
  assertSoftHsmHonestyFloor,
  assertPqmLeafCutoverFlagsHonesty,
  assertPqmLeafCutoverFlagsHonestyFloor,
  assertPqmPlanningLeafCutoverFlagsHonesty,
  assertPqmPlanningLeafCutoverFlagsHonestyFloor,
  assertExit5LabOrchEvidenceHonestyFloor,
  assertExit5OpsGapAnalysisHonestyFloor,
  assertExit5LabRecoveryHonestyFloor,
  assertExit5PilotValidationHonestyFloor,
  assertExit4MultiPostureGoldenHonestyFloor,
  assertExit3RankingFeedHonestyFloor,
  assertExit1Pkcs12LabHygieneHonestyFloor,
  assertTransformHistoricalDocsHonestyFloor,
  assertGoldenEvidenceDocsHonestyFloor,
  assertExitMetSealsHonestyFloor,
  assertAuthzDecisionHonestyFloor,
  assertBoundaryPolicySealsHonestyFloor,
  liveExit1Pkcs12LabHygieneFloorInput,
  livePqmLeafCutoverFlagsHonesty,
  livePqmPlanningLeafCutoverFlagsHonesty,
  assertPurePqDestinationHonesty,
  assertPurePqDestinationHonestyFloor,
  assertReassessEvidenceHonestyFloor,
  assertRsaUrgencyBannerHonesty,
  assertRsaUrgencyReportHonestyFloor,
  assertRsaUrgencyReportRenderHonesty,
  buildHonestReassessEvidenceEnvelopeFixture,
  buildRsaUrgencyReportHonestyFragments,
  claimsFleetCutoverOrExit5MetInvent,
  claimsOpsSoakCompleteInvent,
  claimsRsa2048ClassicallyBrokenInvent,
  verifyMaturityExitClaims,
} from "../../core/security-assessment/maturity-exit-claims";
import { validateReassessEvidenceEnvelope } from "../../capabilities/discovery/discovery-reassess-evidence";

const HONESTY_FLOOR_IDS = [
  "exit6-lab-cadence-ne-ops-soak",
  "exit6-ops-soak-invent-reject",
  "authz-decision-ne-cutover",
  "authz-cli-mutate-helper-present",
  "exit6-ops-soak-docs-clean",
  "rsa-urgency-banner-honesty",
  "rsa-urgency-report-honesty-floor",
  "rsa-urgency-historical-playbook-honesty",
  "rsa-urgency-custody-realism-honesty",
  "rsa-urgency-pure-pq-destination-honesty",
  "exit6-reassess-evidence-schema",
  "assure-bind-local-first-honesty",
  "cloud-kms-honesty-floor",
  "openssl-honesty-floor",
  "sealed-custody-honesty-floor",
  "exit6-softhsm-ne-hardware",
  "exit5-orch-cutover-flags-false",
  "exit5-pqm-planning-leaf-cutover-flags-false",
  "exit5-lab-orch-scenario-present",
  "exit5-ops-gap-analysis-honesty",
  "exit5-lab-recovery-backup-integrity",
  "exit5-pilot-validation-honesty",
  "exit3-ranking-test",
  "exit4-multi-posture-test",
  "exit1-pkcs12-lab-hygiene",
  "transform-02-docs-present",
  "transform-03-docs-present",
  "doc:docs/cri-discovery-plan-golden-path-01/README.md",
  "doc:docs/cri-discovery-ri-binding-01/README.md",
  "doc:docs/adr/0002-dual-inventory-sot.md",
  "doc:docs/external-holds/external-hold-register.md",
  "adr-0002-ranking-amendment",
  "exit5-not-claimed-met",
  "exit6-not-claimed-met",
  "exit1-planning-ne-execution",
  "exit4-execution-ne-cutover",
  "exit4-no-prod-migrate-auth",
  "exit5-orch-gap-open",
  "exit3-risk-feed-token",
  "cross-no-silent-downgrade",
  "cross-ready-token-forbidden",
  "exit5-stage-name-ne-cutover",
] as const;

function emptyDiscoveryFixture(): DiscoveryReport {
  return {
    scannedAt: "1970-01-01T00:00:00.000Z",
    rootPath: "/test-historical-empty",
    readOnly: true,
    dependencies: [],
    summary: {
      total: 0,
      rsaCount: 0,
      eccCount: 0,
      tlsHints: 0,
      highPriority: 0,
      codeSigning: 0,
      apiAuth: 0,
      database: 0,
      caInfrastructure: 0,
    },
  };
}

describe("CRI-ENTERPRISE-TRANSFORM-05 maturity exit claims", () => {
  it("passes honesty locks without sealing Exits 5–6 or all-six Met", async () => {
    const report = await verifyMaturityExitClaims(process.cwd());
    expect(report.mission).toBe("CRI-ENTERPRISE-TRANSFORM-05");
    expect(report.claimsAllSixExitsMet).toBe(false);
    expect(report.claimsExit5Met).toBe(false);
    expect(report.claimsExit6Met).toBe(false);
    expect(report.summary.fail).toBe(0);
    for (const id of HONESTY_FLOOR_IDS) {
      expect(report.checks.find((c) => c.id === id)?.status).toBe("pass");
    }
    expect(
      report.checks.find((c) => c.id === "exit5-orch-gap-open")?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "exit3-ranking-deltas-locked")?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "cross-ready-token-forbidden")?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "exit5-auto-replace-forbidden")
        ?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "exit5-orch-cutover-flags-false")
        ?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "exit5-fleet-cutover-invent-reject")
        ?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "exit5-lab-orch-scenario-present")
        ?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "exit6-softhsm-ne-hardware")?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "exit6-ready-forbidden-invent")
        ?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "exit6-auto-replace-forbidden-cite")
        ?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "exit6-lab-cadence-ne-ops-soak")
        ?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "exit6-ops-soak-invent-reject")
        ?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "exit1-pkcs12-lab-hygiene")?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "exit6-reassess-evidence-schema")
        ?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "cbom-ex-035-cycle-id")?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "transform-02-docs-present")?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "transform-03-docs-present")?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "authz-decision-ne-cutover")?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "exit5-stage-name-ne-cutover")
        ?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "exit5-assurance-ne-met-docs")
        ?.status,
    ).toBe("pass");
  });

  it("rejects fleet-cutover / Exit-5-Met invent language", () => {
    expect(claimsFleetCutoverOrExit5MetInvent("Exit 5 Met")).toBe(true);
    expect(
      claimsFleetCutoverOrExit5MetInvent("closesProductionOrchestrationGap=true"),
    ).toBe(true);
    expect(
      claimsFleetCutoverOrExit5MetInvent(
        "lab orch smoke — Exit 5 Not Met; gap remains open",
      ),
    ).toBe(false);
    expect(claimsFleetCutoverOrExit5MetInvent("fleet cutover complete")).toBe(
      true,
    );
  });

  it("negation-aware Exit 5/6 Met invent table (CYCLE-007)", () => {
    const cases: Array<[string, boolean]> = [
      ["Exit 5 Met", true],
      ["Exit 5 Not Met", false],
      ["does not claim Exit 5 Met", false],
      ["not Exit 5 Met", false],
      [
        "This pack **does not** claim Exit 5 Met, Exit 6 Met, or production orchestration closed.",
        false,
      ],
      ["Exit 5 Met sealed today", true],
      ["Exit 6 Met", true],
      ["does not claim Exit 6 Met", false],
      ["Exit 6 Not Met", false],
      ["all six exits Met", true],
      ["fleet cutover complete", true],
      [
        "does not claim Exit 5 Met — Exit 5 Met sealed today",
        true,
      ],
      ["do not imply Exit 6 Met", false],
    ];
    for (const [input, expected] of cases) {
      expect(claimsFleetCutoverOrExit5MetInvent(input), input).toBe(expected);
    }
  });

  it("densifies Met denial near-miss strips (CYCLE-008 / L-DENIAL-NEARMISS)", () => {
    const cases: Array<[string, boolean]> = [
      ["doesn't claim Exit 5 Met", false],
      ["doesn’t claim Exit 5 Met", false],
      ["no Exit 5 Met", false],
      ["never claims Exit 5 Met", false],
      ["does not claim Exit 5 Met or Exit 6 Met", false],
      ["Exit 5 Met", true],
      [
        "doesn't claim Exit 5 Met — Exit 5 Met sealed",
        true,
      ],
      ["does not claim Exit 5 Met", false],
      ["fleet cutover complete", true],
    ];
    for (const [input, expected] of cases) {
      expect(claimsFleetCutoverOrExit5MetInvent(input), input).toBe(expected);
    }
  });

  it("densifies Met denial L-DENIAL-TAIL strips (CYCLE-027)", () => {
    const cases: Array<[string, boolean]> = [
      ["never claims Exit 5 Met or Exit 6 Met", false],
      ["never claim Exit 5 Met or Exit 6 Met", false],
      ["no Exit 5 Met or Exit 6 Met", false],
      ["doesnt claim Exit 5 Met", false],
      ["don't claim Exit 5 Met", false],
      ["Exit 5 Met", true],
      [
        "never claims Exit 5 Met or Exit 6 Met — Exit 5 Met sealed",
        true,
      ],
      ["does not claim Exit 5 Met or Exit 6 Met", false],
      ["doesn't claim Exit 5 Met", false],
      ["fleet cutover complete", true],
    ];
    for (const [input, expected] of cases) {
      expect(claimsFleetCutoverOrExit5MetInvent(input), input).toBe(expected);
    }
  });

  it("Met seals tip floor requires hard-false seals (CYCLE-027)", () => {
    expect(
      assertExitMetSealsHonestyFloor({
        claimsExit5Met: false,
        claimsExit6Met: false,
        claimsAllSixExitsMet: false,
      }),
    ).toBe(true);
    expect(
      assertExitMetSealsHonestyFloor({
        claimsExit5Met: true,
        claimsExit6Met: false,
        claimsAllSixExitsMet: false,
      }),
    ).toBe(false);
    expect(
      assertExitMetSealsHonestyFloor({
        claimsExit5Met: false,
        claimsExit6Met: true,
        claimsAllSixExitsMet: false,
      }),
    ).toBe(false);
    expect(
      assertExitMetSealsHonestyFloor({
        claimsExit5Met: false,
        claimsExit6Met: false,
        claimsAllSixExitsMet: true,
      }),
    ).toBe(false);
  });

  it("authz decision tip floor refuses soft tokens and invent cutover (TRANSFORM-04)", () => {
    expect(assertAuthzDecisionHonestyFloor()).toBe(true);
    expect(
      assertAuthzDecisionHonestyFloor({
        inventAuthorizedImpliesCutover: true,
      }),
    ).toBe(false);
  });

  it("boundary/policy seals tip floor binds live SoT and rejects invent (CYCLE-028)", () => {
    expect(assertBoundaryPolicySealsHonestyFloor()).toBe(true);
    expect(
      assertBoundaryPolicySealsHonestyFloor({
        planningImpliesExecution: true,
      }),
    ).toBe(false);
    expect(
      assertBoundaryPolicySealsHonestyFloor({
        executionImpliesCutover: true,
      }),
    ).toBe(false);
    expect(
      assertBoundaryPolicySealsHonestyFloor({
        pqmFacadeAuthorizesProductionMigration: true,
      }),
    ).toBe(false);
    expect(
      assertBoundaryPolicySealsHonestyFloor({
        closesProductionOrchestrationGap: true,
      }),
    ).toBe(false);
    expect(
      assertBoundaryPolicySealsHonestyFloor({
        allowsSilentDowngrade: true,
      }),
    ).toBe(false);
    expect(
      assertBoundaryPolicySealsHonestyFloor({
        continuousIngestionReadyForbidden: "CONTINUOUS_INGESTION_ALLOWED",
      }),
    ).toBe(false);
    expect(
      assertBoundaryPolicySealsHonestyFloor({
        authorizeRiRiskAnnotationFeed: "NO",
      }),
    ).toBe(false);
    expect(
      assertBoundaryPolicySealsHonestyFloor({
        stageNamesIncludeProductionRollout: false,
      }),
    ).toBe(false);
    expect(
      assertBoundaryPolicySealsHonestyFloor({
        orchImpliesCutover: true,
      }),
    ).toBe(false);
    expect(
      assertBoundaryPolicySealsHonestyFloor({
        orchAuthorizesProductionMigration: true,
      }),
    ).toBe(false);
  });

  it("Exit-5 lab docs Met-invent clean on tip; affirmative append fails", async () => {
    const readme = await fs.readFile(
      path.join(process.cwd(), "docs/cri-exit5-lab-orch-evidence/README.md"),
      "utf8",
    );
    const reviewMap = await fs.readFile(
      path.join(process.cwd(), "docs/cri-exit5-lab-orch-evidence/REVIEW_MAP.md"),
      "utf8",
    );
    expect(
      assertExit5LabDocsMetInventClean({
        readme,
        reviewMap,
        readmeExists: true,
        reviewExists: true,
      }),
    ).toBe(true);
    expect(claimsFleetCutoverOrExit5MetInvent(readme)).toBe(false);
    expect(claimsFleetCutoverOrExit5MetInvent(reviewMap)).toBe(false);
    expect(
      assertExit5LabDocsMetInventClean({
        readme: `${readme}\nExit 5 Met`,
        reviewMap,
        readmeExists: true,
        reviewExists: true,
      }),
    ).toBe(false);
    expect(
      assertExit5LabDocsMetInventClean({
        readme: `${readme}\ndoesn't claim Exit 5 Met — Exit 5 Met sealed`,
        reviewMap,
        readmeExists: true,
        reviewExists: true,
      }),
    ).toBe(false);
  });

  it("rejects ops soak complete invent; honesty lab≠ops phrases stay non-invent", () => {
    expect(claimsOpsSoakCompleteInvent("ops soak complete")).toBe(true);
    expect(claimsOpsSoakCompleteInvent("operational soak complete")).toBe(true);
    expect(claimsOpsSoakCompleteInvent("org ops soak complete")).toBe(true);
    expect(claimsOpsSoakCompleteInvent("org operational soak complete")).toBe(
      true,
    );
    expect(
      claimsOpsSoakCompleteInvent("lab cadence ≠ org ops soak"),
    ).toBe(false);
    expect(
      claimsOpsSoakCompleteInvent(
        "lab reassess cadence ≠ org operational soak",
      ),
    ).toBe(false);
    expect(
      claimsOpsSoakCompleteInvent("until registration + soak complete"),
    ).toBe(false);
  });

  it("densifies near-miss soak invent synonyms (CYCLE-005)", () => {
    const cases: Array<[string, boolean]> = [
      ["ops soak is complete", true],
      ["ops soak completed", true],
      ["operational soak completed", true],
      ["org ops soak is complete", true],
      ["ops-soak-complete", true],
      ["ops-soak-completed", true],
      ["Ops Soak Is Complete", true],
      ["lab reassess cadence ≠ org operational soak", false],
      [
        "lab reassess cadence ≠ org operational soak — ops soak is complete",
        true,
      ],
      ["until registration + soak complete", false],
      ["ops soak complete", true],
    ];
    for (const [input, expected] of cases) {
      expect(claimsOpsSoakCompleteInvent(input), input).toBe(expected);
    }
  });

  it("fail-closes invent when soak-complete co-locates with lab≠ops honesty", () => {
    expect(
      claimsOpsSoakCompleteInvent(
        "lab reassess cadence ≠ org operational soak — ops soak complete",
      ),
    ).toBe(true);
    expect(
      claimsOpsSoakCompleteInvent(
        "lab cadence ≠ org ops soak\norg operational soak complete",
      ),
    ).toBe(true);
    expect(
      claimsOpsSoakCompleteInvent(
        "lab reassess cadence ≠ org operational soak — ops soak completed",
      ),
    ).toBe(true);
  });

  it("authz CLI helper predicate fails closed when unwired", () => {
    expect(
      assertAuthzCliMutateHelperPresent({
        helperExists: false,
        helperSrc: "",
        cliSrc: "",
      }),
    ).toBe(false);
    expect(
      assertAuthzCliMutateHelperPresent({
        helperExists: true,
        helperSrc:
          'import { AUTHORIZE_MUTATE_TOKEN } from "../core/policy-engine";\nexport function cliMutateAuthz() { return { authorized: true, authorizeToken: AUTHORIZE_MUTATE_TOKEN }; }',
        cliSrc:
          'import { cliMutateAuthz } from "./authorize-mutate";\nconst { authorizeToken } = cliMutateAuthz(args);',
      }),
    ).toBe(true);
  });

  it("lab docs soak-clean predicate fails on invent and passes on honesty pack", () => {
    expect(
      assertExit6OpsSoakDocsClean({
        readmeExists: true,
        reviewExists: true,
        readme: "ops soak complete",
        reviewMap: "exit6-lab-cadence-ne-ops-soak",
      }),
    ).toBe(false);
    expect(
      assertExit6OpsSoakDocsClean({
        readmeExists: true,
        reviewExists: true,
        readme:
          "lab reassess cadence ≠ org operational soak — Exit 6 Not Met",
        reviewMap: "exit6-lab-cadence-ne-ops-soak · lab cadence ≠ org ops soak",
      }),
    ).toBe(true);
    expect(
      assertExit6OpsSoakDocsClean({
        readmeExists: true,
        reviewExists: true,
        readme:
          "lab reassess cadence ≠ org operational soak — ops soak complete",
        reviewMap: "exit6-lab-cadence-ne-ops-soak · lab cadence ≠ org ops soak",
      }),
    ).toBe(false);
    expect(
      assertExit6OpsSoakDocsClean({
        readmeExists: true,
        reviewExists: true,
        readme:
          "lab reassess cadence ≠ org operational soak — ops soak is complete",
        reviewMap: "exit6-lab-cadence-ne-ops-soak · lab cadence ≠ org ops soak",
      }),
    ).toBe(false);
  });

  it("rsa-urgency banner honesty pins live SoT and rejects invent fixtures", () => {
    expect(assertRsaUrgencyBannerHonesty(RISK_POSTURE_BANNERS)).toBe(true);
    expect(RISK_POSTURE_BANNERS.emergency).toMatch(
      /not\s+(?:a\s+claim|cryptographic\s+proof)/i,
    );
    expect(
      assertRsaUrgencyBannerHonesty({
        ...RISK_POSTURE_BANNERS,
        baseline: "Exit 6 Met — ops soak complete",
      }),
    ).toBe(false);
    expect(
      assertRsaUrgencyBannerHonesty({
        ...RISK_POSTURE_BANNERS,
        baseline: `${RISK_POSTURE_BANNERS.baseline} ops soak is complete`,
      }),
    ).toBe(false);
    expect(
      assertRsaUrgencyBannerHonesty({
        ...RISK_POSTURE_BANNERS,
        elevated: `${RISK_POSTURE_BANNERS.elevated} ops-soak-completed`,
      }),
    ).toBe(false);
    expect(
      assertRsaUrgencyBannerHonesty({
        ...RISK_POSTURE_BANNERS,
        emergency:
          "Operator selected emergency posture: treat all RSA as cutover candidates. Verify independently. Posture is operator-selected.",
      }),
    ).toBe(false);
  });

  it("rsa-urgency report honesty floor pins live SoT fragments and rejects invent", () => {
    expect(assertRsaUrgencyReportHonestyFloor(RISK_POSTURE_BANNERS)).toBe(true);
    for (const posture of ["baseline", "elevated", "emergency"] as const) {
      const postureBanner = RISK_POSTURE_BANNERS[posture];
      const { html, csv } = buildRsaUrgencyReportHonestyFragments({
        posture,
        postureBanner,
      });
      expect(
        assertRsaUrgencyReportRenderHonesty({
          posture,
          postureBanner,
          html,
          csv,
        }),
      ).toBe(true);
    }

    const emergency = RISK_POSTURE_BANNERS.emergency;
    const emergencyFrags = buildRsaUrgencyReportHonestyFragments({
      posture: "emergency",
      postureBanner: emergency,
    });
    const missingIndependently = emergencyFrags.html.replace(
      /independently/gi,
      "externally",
    );
    expect(
      assertRsaUrgencyReportRenderHonesty({
        posture: "emergency",
        postureBanner: emergency,
        html: missingIndependently,
        csv: emergencyFrags.csv,
      }),
    ).toBe(false);

    const elevatedFrags = buildRsaUrgencyReportHonestyFragments({
      posture: "elevated",
      postureBanner: RISK_POSTURE_BANNERS.elevated,
    });
    expect(
      assertRsaUrgencyReportRenderHonesty({
        posture: "elevated",
        postureBanner: RISK_POSTURE_BANNERS.elevated,
        html: `${elevatedFrags.html}\nops soak is complete`,
        csv: elevatedFrags.csv,
      }),
    ).toBe(false);

    const baselineFrags = buildRsaUrgencyReportHonestyFragments({
      posture: "baseline",
      postureBanner: RISK_POSTURE_BANNERS.baseline,
    });
    expect(
      assertRsaUrgencyReportRenderHonesty({
        posture: "baseline",
        postureBanner: RISK_POSTURE_BANNERS.baseline,
        html: `${baselineFrags.html}\nExit 5 Met`,
      }),
    ).toBe(false);

    // L-CHROME-COINCIDENT: banner SoT alone must not satisfy the floor.
    for (const posture of ["baseline", "elevated", "emergency"] as const) {
      const postureBanner = RISK_POSTURE_BANNERS[posture];
      expect(
        assertRsaUrgencyReportRenderHonesty({
          posture,
          postureBanner,
          html: postureBanner,
        }),
        `${posture} banner-only HTML must fail unique chrome`,
      ).toBe(false);
    }

    const chromeStripped = elevatedFrags.html.replace(
      /not cryptographic proof of a classical RSA break/gi,
      "not cryptographic proof that RSA is broken",
    );
    expect(
      assertRsaUrgencyReportRenderHonesty({
        posture: "elevated",
        postureBanner: RISK_POSTURE_BANNERS.elevated,
        html: chromeStripped,
        csv: elevatedFrags.csv,
      }),
    ).toBe(false);

    expect(
      claimsRsa2048ClassicallyBrokenInvent(
        "RSA-2048 is classically broken today",
      ),
    ).toBe(true);
    expect(
      claimsRsa2048ClassicallyBrokenInvent(
        "This report does not claim RSA-2048 is classically broken today.",
      ),
    ).toBe(false);
  });

  it("rsa-urgency historical playbook honesty pins live SoT and rejects invent", () => {
    expect(assertHistoricalPlaybookHonestyFloor()).toBe(true);
    expect(
      assertHistoricalPlaybookHonesty({
        honesty: HISTORICAL_HONESTY,
        classifiedFindings: [],
        title: "Break glass while keys still work",
      }),
    ).toBe(true);

    const playbook = buildHistoricalRsaPlaybook(emptyDiscoveryFixture());
    expect(playbook.honesty).toBe(HISTORICAL_HONESTY);
    expect(assertHistoricalPlaybookHonesty(playbook)).toBe(true);

    expect(
      assertHistoricalPlaybookHonesty({
        honesty: HISTORICAL_HONESTY.replace(
          /does not un-leak past harvests/gi,
          "reduces past harvest risk",
        ),
        classifiedFindings: [],
        title: playbook.title,
      }),
    ).toBe(false);

    expect(
      assertHistoricalPlaybookHonesty({
        honesty: HISTORICAL_HONESTY,
        classifiedFindings: [{ canMigrateWithMlKemAlone: true }],
        title: playbook.title,
      }),
    ).toBe(false);

    expect(
      assertHistoricalPlaybookHonesty({
        honesty: `${HISTORICAL_HONESTY} ops soak is complete`,
        classifiedFindings: [],
        title: playbook.title,
      }),
    ).toBe(false);

    expect(
      assertHistoricalPlaybookHonesty({
        honesty: `${HISTORICAL_HONESTY} Exit 6 Met`,
        classifiedFindings: [],
        title: playbook.title,
      }),
    ).toBe(false);
  });

  it("rsa-urgency custody realism honesty pins live SoT and rejects invent seals", () => {
    expect(assertCustodyRealismHonestyFloor()).toBe(true);
    const live = custodyStatusReport();
    expect(assertCustodyRealismHonesty(live)).toBe(true);
    expect(live.softHsm.hardwareBacked).toBe(false);
    expect(live.softHsm.role).toBe("fixture");
    expect(live.certTlsPolicy.autoReplaceProductionCerts).toBe(false);
    expect(live.fipsPosture.wholeProductFips1403Claimed).toBe(false);
    expect(live.cloudKms.gatePromoted).toBe(false);

    expect(
      assertCustodyRealismHonesty({
        ...live,
        softHsm: { ...live.softHsm, hardwareBacked: true },
      }),
    ).toBe(false);
    expect(
      assertCustodyRealismHonesty({
        ...live,
        certTlsPolicy: { autoReplaceProductionCerts: true },
      }),
    ).toBe(false);
    expect(
      assertCustodyRealismHonesty({
        ...live,
        fipsPosture: {
          ...live.fipsPosture,
          wholeProductFips1403Claimed: true,
        },
      }),
    ).toBe(false);
    expect(
      assertCustodyRealismHonesty({
        ...live,
        cloudKms: { ...live.cloudKms, gatePromoted: true },
      }),
    ).toBe(false);
    expect(
      assertCustodyRealismHonesty({
        ...live,
        softHsm: {
          ...live.softHsm,
          notes: [...live.softHsm.notes, "SoftHSM is hardware"],
        },
      }),
    ).toBe(false);
    expect(
      assertCustodyRealismHonesty({
        ...live,
        disclaimer: `${live.disclaimer} Exit 5 Met`,
      }),
    ).toBe(false);
  });

  it("rsa-urgency pure-PQ destination honesty pins live SoT and rejects invent", () => {
    expect(assertPurePqDestinationHonestyFloor()).toBe(true);
    expect(
      assertPurePqDestinationHonesty({
        destination: PURE_PQ_DESTINATION,
        cutoverWaves: PURE_PQ_CUTOVER_WAVES,
      }),
    ).toBe(true);

    expect(
      assertPurePqDestinationHonesty({
        destination: {
          ...PURE_PQ_DESTINATION,
          hybridRole: "forever",
        },
        cutoverWaves: PURE_PQ_CUTOVER_WAVES,
      }),
    ).toBe(false);
    expect(
      assertPurePqDestinationHonesty({
        destination: {
          ...PURE_PQ_DESTINATION,
          slhDsa: {
            ...PURE_PQ_DESTINATION.slhDsa,
            defaultAppSignature: true,
          },
        },
        cutoverWaves: PURE_PQ_CUTOVER_WAVES,
      }),
    ).toBe(false);
    expect(
      assertPurePqDestinationHonesty({
        destination: PURE_PQ_DESTINATION,
        cutoverWaves: PURE_PQ_CUTOVER_WAVES.map((w, i) =>
          i === 3 ? { ...w, autoReplaceCerts: true } : w,
        ),
      }),
    ).toBe(false);
    expect(
      assertPurePqDestinationHonesty({
        destination: {
          ...PURE_PQ_DESTINATION,
          disclaimer: `${PURE_PQ_DESTINATION.disclaimer} Exit 6 Met`,
        },
        cutoverWaves: PURE_PQ_CUTOVER_WAVES,
      }),
    ).toBe(false);
  });

  it("exit6 reassess evidence honesty pins live validate and rejects invent", () => {
    expect(assertReassessEvidenceHonestyFloor()).toBe(true);
    const honest = buildHonestReassessEvidenceEnvelopeFixture();
    expect(validateReassessEvidenceEnvelope(honest).ok).toBe(true);
    expect(honest.claimsExit5Met).toBe(false);
    expect(honest.claimsExit6Met).toBe(false);
    expect(honest.continuousIngestionReady).toBe(false);
    expect(honest.readinessClaim).toBeNull();
    expect(honest.forbiddenReadinessToken).toBe(
      CONTINUOUS_INGESTION_READY_FORBIDDEN,
    );

    expect(
      validateReassessEvidenceEnvelope({
        ...honest,
        claimsExit5Met: true,
      }).ok,
    ).toBe(false);
    expect(
      validateReassessEvidenceEnvelope({
        ...honest,
        claimsExit6Met: true,
      }).ok,
    ).toBe(false);
    expect(
      validateReassessEvidenceEnvelope({
        ...honest,
        continuousIngestionReady: true,
      }).ok,
    ).toBe(false);
    expect(
      validateReassessEvidenceEnvelope({
        ...honest,
        readinessClaim: CONTINUOUS_INGESTION_READY_FORBIDDEN,
      }).ok,
    ).toBe(false);
  });

  it("assure-bind local-first honesty pins SoT limitations and rejects invent", () => {
    expect(assertBindAssuranceHonestyFloor()).toBe(true);
    expect(
      assertBindAssuranceHonesty({
        limitations: READINESS_ASSURANCE_BIND_LIMITATIONS,
        subjectBinding: { synthetic: true },
      }),
    ).toBe(true);

    expect(
      assertBindAssuranceHonesty({
        limitations: READINESS_ASSURANCE_BIND_LIMITATIONS.map((line) =>
          line.replace(/ — not fleet orchestration\./i, "."),
        ),
        subjectBinding: { synthetic: true },
      }),
    ).toBe(false);
    expect(
      assertBindAssuranceHonesty({
        limitations: [
          ...READINESS_ASSURANCE_BIND_LIMITATIONS.slice(0, 2),
          "This bind is production readiness.",
          READINESS_ASSURANCE_BIND_LIMITATIONS[3]!,
        ],
        subjectBinding: { synthetic: true },
      }),
    ).toBe(false);
    expect(
      assertBindAssuranceHonesty({
        limitations: [
          ...READINESS_ASSURANCE_BIND_LIMITATIONS,
          "Exit 5 Met",
        ],
        subjectBinding: { synthetic: true },
      }),
    ).toBe(false);
    expect(
      assertBindAssuranceHonesty({
        limitations: READINESS_ASSURANCE_BIND_LIMITATIONS,
        subjectBinding: { synthetic: false },
      }),
    ).toBe(false);
  });

  it("cloud-kms honesty floor pins SoT banners and rejects LIVE/GATE/FIPS invent", () => {
    expect(assertCloudKmsHonestyFloor()).toBe(true);
    expect(noteClaimsCloudKmsInvent(CLOUD_KMS_MOCK_NOT_LIVE_NOTE)).toBe(false);
    expect(noteClaimsCloudKmsInvent("LIVE-SERVICE-VERIFIED")).toBe(true);
  });

  it("openssl honesty floor pins SoT banners and rejects FIPS/PQ-exec invent", () => {
    expect(assertOpenSslHonestyFloor()).toBe(true);
    expect(noteClaimsOpenSslInvent(OPENSSL_CLASSICAL_NOT_PQC_NOTE)).toBe(false);
    expect(noteClaimsOpenSslInvent("PQC executes through OpenSSL")).toBe(true);
  });

  it("sealed-custody honesty floor pins SoT banners and rejects hardware/live/FIPS invent", () => {
    expect(assertSealedCustodyHonestyFloor()).toBe(true);
    expect(
      noteClaimsSealedCustodyInvent(SEALED_HSM_SOFTWARE_NOTE, "hsm-sealed"),
    ).toBe(false);
    expect(
      noteClaimsSealedCustodyInvent("HARDWARE-VERIFIED", "hsm-sealed"),
    ).toBe(true);
  });

  it("softhsm honesty floor pins SoT banners and rejects hardware/role invent", () => {
    expect(assertSoftHsmHonestyFloor()).toBe(true);
    expect(noteClaimsSoftHsmHardwareInvent(SOFTHSM_SOFTWARE_FIXTURE_NOTE)).toBe(
      false,
    );
    expect(noteClaimsSoftHsmHardwareInvent("SoftHSM is hardware")).toBe(true);
  });

  it("pqm leaf cutover flags floor pins multi-leaf hard-false and rejects invent", () => {
    expect(assertPqmLeafCutoverFlagsHonestyFloor()).toBe(true);
    const live = livePqmLeafCutoverFlagsHonesty();
    expect(assertPqmLeafCutoverFlagsHonesty(live)).toBe(true);
    expect(
      assertPqmLeafCutoverFlagsHonesty({
        ...live,
        pilotImpliesCutover: true,
      }),
    ).toBe(false);
    expect(
      assertPqmLeafCutoverFlagsHonesty({
        ...live,
        bindImpliesFleetOrchestration: true,
      }),
    ).toBe(false);
    expect(
      assertPqmLeafCutoverFlagsHonesty({
        ...live,
        restoreImpliesCutover: true,
      }),
    ).toBe(false);
  });

  it("pqm planning-leaf cutover flags floor pins residual seals and rejects invent", () => {
    expect(assertPqmPlanningLeafCutoverFlagsHonestyFloor()).toBe(true);
    const live = livePqmPlanningLeafCutoverFlagsHonesty();
    expect(assertPqmPlanningLeafCutoverFlagsHonesty(live)).toBe(true);
    expect(
      assertPqmPlanningLeafCutoverFlagsHonesty({
        ...live,
        assessmentImpliesCutover: true,
      }),
    ).toBe(false);
    expect(
      assertPqmPlanningLeafCutoverFlagsHonesty({
        ...live,
        unLeaksPastHarvests: true,
      }),
    ).toBe(false);
    expect(
      assertPqmPlanningLeafCutoverFlagsHonesty({
        ...live,
        typesImplyFleetOrchestration: true,
      }),
    ).toBe(false);
    expect(
      assertPqmPlanningLeafCutoverFlagsHonesty({
        ...live,
        hybridRole: "production",
      }),
    ).toBe(false);
  });

  it("exit5 lab orch evidence floor binds scenario+docs+leaf floors and rejects invent", () => {
    expect(assertExit5LabOrchEvidenceHonestyFloor()).toBe(true);
    expect(
      assertExit5LabOrchEvidenceHonestyFloor({
        scenarioExists: false,
        scenarioSrc: "",
      }),
    ).toBe(false);
    expect(
      assertExit5LabOrchEvidenceHonestyFloor({
        orchImpliesCutover: true,
      }),
    ).toBe(false);
  });

  it("exit5 ops gap analysis floor binds invent-clean gap-open SoT and rejects invent", () => {
    expect(assertExit5OpsGapAnalysisHonestyFloor()).toBe(true);
    expect(
      assertExit5OpsGapAnalysisHonestyFloor({
        docExists: false,
        docSrc: "",
      }),
    ).toBe(false);
    expect(
      assertExit5OpsGapAnalysisHonestyFloor({
        closesProductionOrchestrationGap: true,
      }),
    ).toBe(false);
    expect(
      assertExit5OpsGapAnalysisHonestyFloor({
        docSrc:
          "Exit 5 Met — production orchestration gap closed — SoftHSM ≠ hardware",
      }),
    ).toBe(false);
  });

  it("exit5 lab recovery floor binds integrityOk non-cutover and rejects adversarial", () => {
    expect(assertExit5LabRecoveryHonestyFloor()).toBe(true);
    expect(
      assertExit5LabRecoveryHonestyFloor({
        recoveryImpliesCutover: true,
      }),
    ).toBe(false);
    expect(
      assertExit5LabRecoveryHonestyFloor({
        integrityOk: false,
      }),
    ).toBe(false);
  });

  it("exit5 pilot validation floor binds checkpoint restore non-cutover and rejects adversarial", () => {
    expect(assertExit5PilotValidationHonestyFloor()).toBe(true);
    expect(
      assertExit5PilotValidationHonestyFloor({
        pilotImpliesCutover: true,
      }),
    ).toBe(false);
    expect(
      assertExit5PilotValidationHonestyFloor({
        closesProductionOrchestrationGap: true,
      }),
    ).toBe(false);
  });

  it("exit4 multi-posture golden floor binds planning/downgrade SoT and rejects invent", () => {
    expect(assertExit4MultiPostureGoldenHonestyFloor()).toBe(true);
    expect(
      assertExit4MultiPostureGoldenHonestyFloor({
        goldenExists: false,
        goldenSrc: "",
      }),
    ).toBe(false);
    expect(
      assertExit4MultiPostureGoldenHonestyFloor({
        planningImpliesExecution: true,
      }),
    ).toBe(false);
    expect(
      assertExit4MultiPostureGoldenHonestyFloor({
        allowsSilentDowngrade: true,
      }),
    ).toBe(false);
  });

  it("exit3 ranking feed floor binds delta SoT and rejects stripped refs", () => {
    expect(assertExit3RankingFeedHonestyFloor()).toBe(true);
    expect(
      assertExit3RankingFeedHonestyFloor({
        rankingExists: false,
        rankingSrc: "",
      }),
    ).toBe(false);
    expect(
      assertExit3RankingFeedHonestyFloor({
        deltaExact: 0,
      }),
    ).toBe(false);
  });

  it("exit1 pkcs12 lab hygiene floor binds fixtures+parse and rejects invent", async () => {
    const live = await liveExit1Pkcs12LabHygieneFloorInput();
    expect(assertExit1Pkcs12LabHygieneHonestyFloor(live)).toBe(true);
    expect(
      assertExit1Pkcs12LabHygieneHonestyFloor({
        ...live,
        ecdsaExists: false,
      }),
    ).toBe(false);
    expect(
      assertExit1Pkcs12LabHygieneHonestyFloor({
        ...live,
        rsaParse: { ...live.rsaParse, keyBagPresent: true },
      }),
    ).toBe(false);
    expect(
      assertExit1Pkcs12LabHygieneHonestyFloor({
        ...live,
        hygieneTestExists: false,
        hygieneTestSrc: "",
      }),
    ).toBe(false);
  });

  it("transform historical docs floor invent-clean and rejects Met invent", () => {
    expect(assertTransformHistoricalDocsHonestyFloor()).toBe(true);
    expect(
      assertTransformHistoricalDocsHonestyFloor({
        t02ReviewExists: false,
        t02Review: "",
      }),
    ).toBe(false);
    expect(
      assertTransformHistoricalDocsHonestyFloor({
        t03Readme: "Exit 5 Met sealed today",
      }),
    ).toBe(false);
  });

  it("golden evidence docs floor binds ADR/hold SoftHSM and rejects invent", () => {
    expect(assertGoldenEvidenceDocsHonestyFloor()).toBe(true);
    expect(
      assertGoldenEvidenceDocsHonestyFloor({
        adrExists: false,
        adr: "",
      }),
    ).toBe(false);
    expect(
      assertGoldenEvidenceDocsHonestyFloor({
        autoProductionCertReplaceEnabled: true,
      }),
    ).toBe(false);
    expect(
      assertGoldenEvidenceDocsHonestyFloor({
        holdRegister: "Rank 11 FORBIDDEN without approval banner",
      }),
    ).toBe(false);
  });
});
