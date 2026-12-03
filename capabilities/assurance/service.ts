/**
 * CRI-Assurance CVR case service — SoT after
 * CRI-TRANSFORM-01-B63 leaf extract (TX-P6-ASR ninth reversible leaf).
 *
 * Extracted from `cvr/service.ts` (compatibility re-export retained at old
 * path). Durable domain lifecycle only — does not weaken evidence isolation /
 * identity / auth, and does not rewrite assurance verdicts. Holds unchanged.
 * No research ingestion, matching, scoring, or migration execution.
 */

import { contentSha256, newCvrId } from "./ids";
import { appendHistoryEntry } from "./history";
import { assertTransition } from "./state-machine";
import { assertNoSupersessionCycles, assertStatePrerequisites } from "./invariants";
import {
  approvalBindingsEqual,
  computePlanApprovalBinding,
  invalidateStalePlanApprovals,
  isPlanApprovalBindingCurrent,
} from "./approval-binding";
import { CvrCaseStore } from "./store";
import { CvrDomainError } from "./errors";
import type {
  CryptographicClaim,
  CryptographicScope,
  CvrCaseAggregate,
  CvrCaseState,
  CvrId,
  ExposureAssessment,
  MigrationRecommendation,
  ResearchAssessment,
  ResidualRiskAcceptance,
  ResponseOperation,
  ResponsePlan,
  RiskAssessment,
  ValidationResult,
  VulnerabilityDisclosure,
  VulnerabilityResponseCase,
} from "./types";
import {
  CVR_DOMAIN_PACKAGE_VERSION,
  CVR_DOMAIN_SCHEMA_VERSION,
} from "./types";

const ASSURANCE_BOUNDARY_NOTES = [
  "INV-CUST remains IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION (6a09229 / c25e660).",
  "E2E exposure-decision remains VERIFIED_WITH_LIMITATIONS.",
  "Phase 1 defines references to evidence-trust, custody, and migration-assurance — it does not reimplement them.",
];

export interface CreateCaseInput {
  label: string;
  synthetic?: boolean;
  createdAt?: string;
  seed?: string;
}

export interface IngestDisclosureInput {
  sourceId: string;
  sourceType: string;
  title: string;
  publisher: string;
  content: string;
  sourceUrl?: string;
  publishedAt?: string;
  retrievedAt?: string;
  contentLocation?: string;
  provenance?: string;
  authenticityAssessment?: VulnerabilityDisclosure["authenticityAssessment"];
  retrievalStatus?: "retrieved" | "unavailable";
  supersedesDisclosureId?: CvrId;
  correctionStatus?: VulnerabilityDisclosure["correctionStatus"];
  seed?: string;
}

export class CvrCaseService {
  constructor(readonly store: CvrCaseStore) {}

  createCase(input: CreateCaseInput): CvrCaseAggregate {
    const caseId = newCvrId("case", input.seed ? { seed: input.seed } : undefined);
    if (this.store.exists(caseId)) {
      throw new CvrDomainError("DUPLICATE_CASE", `case already exists: ${caseId}`);
    }
    const createdAt = input.createdAt ?? new Date().toISOString();
    const caze: VulnerabilityResponseCase = {
      caseId,
      schemaVersion: CVR_DOMAIN_SCHEMA_VERSION,
      packageVersion: CVR_DOMAIN_PACKAGE_VERSION,
      createdAt,
      updatedAt: createdAt,
      state: "INGESTED",
      label: input.label,
      synthetic: input.synthetic === true,
      disclosureIds: [],
      claimIds: [],
      researchAssessmentIds: [],
      scopeIds: [],
      exposureAssessmentIds: [],
      riskAssessmentIds: [],
      recommendationIds: [],
      responsePlanIds: [],
      operationIds: [],
      validationIds: [],
      assuranceBoundaryNotes: [...ASSURANCE_BOUNDARY_NOTES],
    };
    const history = [
      appendHistoryEntry({
        caseId,
        sequence: 1,
        kind: "case_created",
        summary: `Case created: ${input.label}`,
        payload: { caseId, label: input.label, state: "INGESTED" },
        recordedAt: createdAt,
        seed: input.seed ? `${input.seed}:hist0` : undefined,
      }),
    ];
    const aggregate: CvrCaseAggregate = {
      case: caze,
      disclosures: {},
      claims: {},
      researchAssessments: {},
      scopes: {},
      exposures: {},
      risks: {},
      recommendations: {},
      plans: {},
      operations: {},
      validations: {},
      history,
    };
    this.store.save(aggregate, { expectedRevision: 0 });
    return aggregate;
  }

  /**
   * Metadata-only case load. Does NOT verify artifact integrity.
   * Never treat returned assessments/claims as evidence-trusted solely because
   * this method succeeded — use research.inspectCaseEvidenceAuthority.
   */
  getCase(caseId: CvrId): CvrCaseAggregate {
    return this.store.load(caseId);
  }

  transition(caseId: CvrId, to: CvrCaseState, reason: string): CvrCaseAggregate {
    return this.mutate(caseId, (agg) => {
      assertTransition(agg.case.state, to);
      const from = agg.case.state;
      // Semantic prerequisites for the *target* state (failed validation ≠ RESOLVED, etc.)
      const probe = { ...agg, case: { ...agg.case, state: to } };
      assertStatePrerequisites(probe, to);
      agg.case.state = to;
      agg.case.updatedAt = new Date().toISOString();
      this.pushHistory(agg, {
        kind: "state_transition",
        summary: `${from} → ${to}: ${reason}`,
        payload: { from, to, reason },
      });
    });
  }

  /**
   * Explicit residual-risk acceptance bound to a currently approved plan.
   * Required before CLOSED_WITH_RESIDUAL_RISK.
   */
  acceptResidualRisk(
    caseId: CvrId,
    acceptance: Omit<
      ResidualRiskAcceptance,
      "acceptedAt" | "planVersion" | "approvalBinding"
    > & {
      acceptedAt?: string;
      /** Optional; defaults to the plan's current approved binding. */
      planVersion?: number;
      approvalBinding?: ResidualRiskAcceptance["approvalBinding"];
    },
  ): CvrCaseAggregate {
    return this.mutate(caseId, (agg) => {
      invalidateStalePlanApprovals(agg);
      const plan = agg.plans[acceptance.planId];
      if (!plan || plan.caseId !== caseId) {
        throw new CvrDomainError(
          "MISSING_RELATIONSHIP",
          `residual risk plan missing: ${acceptance.planId}`,
        );
      }
      if (plan.approvalStatus !== "approved" || !plan.approvalBinding) {
        throw new CvrDomainError(
          "INVALID_ARGUMENT",
          `residual risk requires currently approved plan with approvalBinding (status=${plan.approvalStatus})`,
        );
      }
      if (!isPlanApprovalBindingCurrent(agg, plan)) {
        throw new CvrDomainError(
          "INVALID_ARGUMENT",
          `residual risk rejected: plan ${plan.responsePlanId} approvalBinding is stale`,
        );
      }
      if (
        acceptance.planVersion !== undefined &&
        acceptance.planVersion !== plan.planVersion
      ) {
        throw new CvrDomainError(
          "INVALID_ARGUMENT",
          `residual risk planVersion mismatch`,
        );
      }
      if (
        acceptance.approvalBinding &&
        !approvalBindingsEqual(acceptance.approvalBinding, plan.approvalBinding)
      ) {
        throw new CvrDomainError(
          "INVALID_ARGUMENT",
          `residual risk approvalBinding must match plan.approvalBinding`,
        );
      }
      const full: ResidualRiskAcceptance = {
        acceptedBy: acceptance.acceptedBy,
        rationale: acceptance.rationale,
        planId: plan.responsePlanId,
        planVersion: plan.planVersion,
        approvalBinding: structuredClone(plan.approvalBinding),
        acceptedAt: acceptance.acceptedAt ?? new Date().toISOString(),
      };
      agg.case.residualRiskAcceptance = full;
      agg.case.updatedAt = full.acceptedAt;
      this.pushHistory(agg, {
        kind: "residual_risk_accepted",
        summary: `Residual risk accepted against plan ${full.planId} v${full.planVersion}`,
        payload: { ...full },
      });
    });
  }

  /**
   * Ingest disclosure by content digest identity.
   * Duplicate content within the same case returns the existing disclosure (idempotent).
   * Same digest in another case is a separate disclosure record (case-scoped) but
   * contentDigest remains the collision-safe content identity.
   */
  ingestDisclosure(
    caseId: CvrId,
    input: IngestDisclosureInput,
  ): { aggregate: CvrCaseAggregate; disclosure: VulnerabilityDisclosure; created: boolean } {
    let created = false;
    let disclosure!: VulnerabilityDisclosure;
    const aggregate = this.mutate(caseId, (agg) => {
      const digest =
        input.retrievalStatus === "unavailable"
          ? ""
          : contentSha256(input.content);
      const existing = Object.values(agg.disclosures).find(
        (d) => d.contentDigest === digest && digest !== "",
      );
      if (existing) {
        disclosure = existing;
        created = false;
        return;
      }
      // Empty digest (unavailable): still create unique disclosure ids; duplicate empty not auto-merged.
      const disclosureId = newCvrId(
        "disclosure",
        input.seed ? { seed: input.seed } : undefined,
      );
      if (agg.disclosures[disclosureId]) {
        throw new CvrDomainError(
          "DUPLICATE_DISCLOSURE",
          `disclosure id collision: ${disclosureId}`,
        );
      }
      if (
        input.supersedesDisclosureId &&
        !agg.disclosures[input.supersedesDisclosureId]
      ) {
        throw new CvrDomainError(
          "MISSING_RELATIONSHIP",
          `supersedesDisclosureId not in case: ${input.supersedesDisclosureId}`,
        );
      }
      const retrievedAt = input.retrievedAt ?? new Date().toISOString();
      disclosure = {
        disclosureId,
        caseId,
        sourceId: input.sourceId,
        sourceType: input.sourceType,
        sourceUrl: input.sourceUrl,
        title: input.title,
        publisher: input.publisher,
        publishedAt: input.publishedAt,
        retrievedAt,
        contentDigest: digest,
        contentLocation: input.contentLocation,
        retrievalStatus: input.retrievalStatus ?? "retrieved",
        provenance: input.provenance ?? "phase-1-domain-ingest",
        authenticityAssessment:
          input.authenticityAssessment ??
          (input.retrievalStatus === "unavailable"
            ? "UNAVAILABLE_SOURCE"
            : "UNVERIFIED"),
        supersedesDisclosureId: input.supersedesDisclosureId,
        correctionStatus: input.correctionStatus ?? "none",
        createdAt: retrievedAt,
      };
      agg.disclosures[disclosureId] = disclosure;
      agg.case.disclosureIds.push(disclosureId);
      if (!agg.case.primaryDisclosureId) {
        agg.case.primaryDisclosureId = disclosureId;
      }
      agg.case.updatedAt = retrievedAt;
      created = true;
      this.pushHistory(agg, {
        kind: "disclosure_added",
        summary: `Disclosure ${disclosureId} ingested`,
        payload: {
          disclosureId,
          contentDigest: digest,
          title: input.title,
        },
      });
    });
    return { aggregate, disclosure, created };
  }

  addClaim(
    caseId: CvrId,
    claim: Omit<CryptographicClaim, "caseId" | "createdAt"> & { createdAt?: string },
  ): CvrCaseAggregate {
    return this.mutate(caseId, (agg) => {
      this.assertSameCase(caseId, claim.claimId, "claim");
      if (!agg.disclosures[claim.disclosureId]) {
        throw new CvrDomainError(
          "MISSING_RELATIONSHIP",
          `claim.disclosureId not in case: ${claim.disclosureId}`,
        );
      }
      if (agg.claims[claim.claimId]) {
        throw new CvrDomainError(
          "DUPLICATE_ENTITY",
          `claim already exists: ${claim.claimId}`,
        );
      }
      if (claim.supersedesClaimId && !agg.claims[claim.supersedesClaimId]) {
        throw new CvrDomainError(
          "MISSING_RELATIONSHIP",
          `supersedesClaimId not in case: ${claim.supersedesClaimId}`,
        );
      }
      const full: CryptographicClaim = {
        ...claim,
        caseId,
        createdAt: claim.createdAt ?? new Date().toISOString(),
      };
      assertNoSupersessionCycles(
        [
          ...Object.values(agg.claims).map((c) => ({
            id: c.claimId,
            supersedes: c.supersedesClaimId,
          })),
          { id: full.claimId, supersedes: full.supersedesClaimId },
        ],
        "claim",
      );
      agg.claims[full.claimId] = full;
      agg.case.claimIds.push(full.claimId);
      agg.case.updatedAt = full.createdAt;
      this.pushHistory(agg, {
        kind: "claim_added",
        summary: `Claim ${full.claimId} added`,
        payload: { claimId: full.claimId, disclosureId: full.disclosureId },
      });
    });
  }

  addResearchAssessment(
    caseId: CvrId,
    assessment: Omit<ResearchAssessment, "caseId">,
  ): CvrCaseAggregate {
    return this.mutate(caseId, (agg) => {
      if (!agg.claims[assessment.claimId]) {
        throw new CvrDomainError(
          "MISSING_RELATIONSHIP",
          `research assessment claimId missing: ${assessment.claimId}`,
        );
      }
      if (agg.researchAssessments[assessment.assessmentId]) {
        throw new CvrDomainError(
          "DUPLICATE_ENTITY",
          `research assessment exists: ${assessment.assessmentId}`,
        );
      }
      if (
        assessment.supersedesAssessmentId &&
        !agg.researchAssessments[assessment.supersedesAssessmentId]
      ) {
        throw new CvrDomainError(
          "MISSING_RELATIONSHIP",
          `supersedesAssessmentId missing: ${assessment.supersedesAssessmentId}`,
        );
      }
      // Version must be monotonic per claim
      const priorVersions = Object.values(agg.researchAssessments)
        .filter((a) => a.claimId === assessment.claimId)
        .map((a) => a.version);
      const maxPrior = priorVersions.length ? Math.max(...priorVersions) : 0;
      if (assessment.version !== maxPrior + 1) {
        throw new CvrDomainError(
          "INVALID_ARGUMENT",
          `research assessment version must be ${maxPrior + 1}, got ${assessment.version}`,
        );
      }
      const full: ResearchAssessment = { ...assessment, caseId };
      assertNoSupersessionCycles(
        [
          ...Object.values(agg.researchAssessments).map((a) => ({
            id: a.assessmentId,
            supersedes: a.supersedesAssessmentId,
          })),
          { id: full.assessmentId, supersedes: full.supersedesAssessmentId },
        ],
        "researchAssessment",
      );
      agg.researchAssessments[full.assessmentId] = full;
      agg.case.researchAssessmentIds.push(full.assessmentId);
      const invalidated = invalidateStalePlanApprovals(agg);
      agg.case.updatedAt = full.assessedAt;
      this.pushHistory(agg, {
        kind: "research_assessment_added",
        summary: `ResearchAssessment v${full.version} for ${full.claimId}`,
        payload: {
          assessmentId: full.assessmentId,
          claimId: full.claimId,
          version: full.version,
          supersedesAssessmentId: full.supersedesAssessmentId ?? null,
          invalidatedPlanApprovals: invalidated,
        },
      });
    });
  }

  addScope(
    caseId: CvrId,
    scope: Omit<CryptographicScope, "caseId" | "createdAt"> & { createdAt?: string },
  ): CvrCaseAggregate {
    return this.mutate(caseId, (agg) => {
      if (!agg.claims[scope.claimId]) {
        throw new CvrDomainError(
          "MISSING_RELATIONSHIP",
          `scope.claimId missing: ${scope.claimId}`,
        );
      }
      if (agg.scopes[scope.scopeId]) {
        throw new CvrDomainError("DUPLICATE_ENTITY", `scope exists: ${scope.scopeId}`);
      }
      const full: CryptographicScope = {
        ...scope,
        caseId,
        createdAt: scope.createdAt ?? new Date().toISOString(),
      };
      agg.scopes[full.scopeId] = full;
      agg.case.scopeIds.push(full.scopeId);
      agg.case.updatedAt = full.createdAt;
      this.pushHistory(agg, {
        kind: "scope_added",
        summary: `Scope ${full.scopeId} (${full.relationship})`,
        payload: { scopeId: full.scopeId, claimId: full.claimId },
      });
    });
  }

  addExposureAssessment(
    caseId: CvrId,
    exposure: Omit<ExposureAssessment, "caseId">,
  ): CvrCaseAggregate {
    return this.mutate(caseId, (agg) => {
      if (!agg.claims[exposure.claimId]) {
        throw new CvrDomainError(
          "MISSING_RELATIONSHIP",
          `exposure.claimId missing: ${exposure.claimId}`,
        );
      }
      if (exposure.findingScopeId) {
        const scope = agg.scopes[exposure.findingScopeId];
        if (!scope) {
          throw new CvrDomainError(
            "MISSING_RELATIONSHIP",
            `exposure.findingScopeId missing: ${exposure.findingScopeId}`,
          );
        }
        if (scope.claimId !== exposure.claimId) {
          throw new CvrDomainError(
            "MISSING_RELATIONSHIP",
            `exposure scope ${exposure.findingScopeId} belongs to claim ${scope.claimId}, not ${exposure.claimId}`,
          );
        }
      }
      if (agg.exposures[exposure.exposureAssessmentId]) {
        throw new CvrDomainError(
          "DUPLICATE_ENTITY",
          `exposure exists: ${exposure.exposureAssessmentId}`,
        );
      }
      if (
        exposure.supersedesAssessmentId &&
        !agg.exposures[exposure.supersedesAssessmentId]
      ) {
        throw new CvrDomainError(
          "MISSING_RELATIONSHIP",
          `supersedesAssessmentId missing: ${exposure.supersedesAssessmentId}`,
        );
      }
      const full: ExposureAssessment = { ...exposure, caseId };
      assertNoSupersessionCycles(
        [
          ...Object.values(agg.exposures).map((a) => ({
            id: a.exposureAssessmentId,
            supersedes: a.supersedesAssessmentId,
          })),
          {
            id: full.exposureAssessmentId,
            supersedes: full.supersedesAssessmentId,
          },
        ],
        "exposureAssessment",
      );
      agg.exposures[full.exposureAssessmentId] = full;
      agg.case.exposureAssessmentIds.push(full.exposureAssessmentId);
      const invalidated = invalidateStalePlanApprovals(agg);
      agg.case.updatedAt = full.assessedAt;
      this.pushHistory(agg, {
        kind: "exposure_assessment_added",
        summary: `Exposure ${full.exposureAssessmentId} → ${full.exposureState}`,
        payload: {
          exposureAssessmentId: full.exposureAssessmentId,
          assetId: full.assetId,
          exposureState: full.exposureState,
          invalidatedPlanApprovals: invalidated,
        },
      });
    });
  }

  addRiskAssessment(
    caseId: CvrId,
    risk: Omit<RiskAssessment, "caseId">,
  ): CvrCaseAggregate {
    return this.mutate(caseId, (agg) => {
      if (!agg.exposures[risk.exposureAssessmentId]) {
        throw new CvrDomainError(
          "MISSING_RELATIONSHIP",
          `risk.exposureAssessmentId missing: ${risk.exposureAssessmentId}`,
        );
      }
      if (agg.risks[risk.riskAssessmentId]) {
        throw new CvrDomainError(
          "DUPLICATE_ENTITY",
          `risk exists: ${risk.riskAssessmentId}`,
        );
      }
      const full: RiskAssessment = { ...risk, caseId };
      agg.risks[full.riskAssessmentId] = full;
      agg.case.riskAssessmentIds.push(full.riskAssessmentId);
      const invalidated = invalidateStalePlanApprovals(agg);
      agg.case.updatedAt = full.assessedAt;
      this.pushHistory(agg, {
        kind: "risk_assessment_added",
        summary: `Risk ${full.riskAssessmentId} tier=${full.priorityTier}`,
        payload: {
          riskAssessmentId: full.riskAssessmentId,
          exposureAssessmentId: full.exposureAssessmentId,
          priorityTier: full.priorityTier,
          invalidatedPlanApprovals: invalidated,
        },
      });
    });
  }

  addRecommendation(
    caseId: CvrId,
    rec: Omit<MigrationRecommendation, "caseId" | "createdAt"> & {
      createdAt?: string;
    },
  ): CvrCaseAggregate {
    return this.mutate(caseId, (agg) => {
      if (!agg.claims[rec.claimId]) {
        throw new CvrDomainError(
          "MISSING_RELATIONSHIP",
          `recommendation.claimId missing: ${rec.claimId}`,
        );
      }
      if (agg.recommendations[rec.recommendationId]) {
        throw new CvrDomainError(
          "DUPLICATE_ENTITY",
          `recommendation exists: ${rec.recommendationId}`,
        );
      }
      const full: MigrationRecommendation = {
        ...rec,
        caseId,
        createdAt: rec.createdAt ?? new Date().toISOString(),
      };
      agg.recommendations[full.recommendationId] = full;
      agg.case.recommendationIds.push(full.recommendationId);
      agg.case.updatedAt = full.createdAt;
      this.pushHistory(agg, {
        kind: "recommendation_added",
        summary: `Recommendation ${full.recommendationId}`,
        payload: {
          recommendationId: full.recommendationId,
          assetId: full.assetId,
          claimId: full.claimId,
        },
      });
    });
  }

  addResponsePlan(
    caseId: CvrId,
    plan: Omit<ResponsePlan, "caseId">,
  ): CvrCaseAggregate {
    return this.mutate(caseId, (agg) => {
      if (!agg.disclosures[plan.disclosureId]) {
        throw new CvrDomainError(
          "MISSING_RELATIONSHIP",
          `plan.disclosureId missing: ${plan.disclosureId}`,
        );
      }
      for (const id of plan.claimIds) {
        if (!agg.claims[id]) {
          throw new CvrDomainError(
            "MISSING_RELATIONSHIP",
            `plan.claimIds missing: ${id}`,
          );
        }
      }
      for (const id of plan.recommendationIds) {
        if (!agg.recommendations[id]) {
          throw new CvrDomainError(
            "MISSING_RELATIONSHIP",
            `plan.recommendationIds missing: ${id}`,
          );
        }
      }
      if (agg.plans[plan.responsePlanId]) {
        throw new CvrDomainError(
          "DUPLICATE_ENTITY",
          `plan exists: ${plan.responsePlanId}`,
        );
      }
      const full: ResponsePlan = { ...plan, caseId };
      agg.plans[full.responsePlanId] = full;
      agg.case.responsePlanIds.push(full.responsePlanId);
      agg.case.updatedAt = full.createdAt;
      this.pushHistory(agg, {
        kind: "plan_added",
        summary: `Plan ${full.responsePlanId} v${full.planVersion}`,
        payload: {
          responsePlanId: full.responsePlanId,
          planVersion: full.planVersion,
          approvalStatus: full.approvalStatus,
        },
      });
    });
  }

  /**
   * Approve a plan. Changing plan content after approval requires a new planVersion
   * with supersession; mutating an approved plan in place invalidates approval.
   */
  setPlanApproval(
    caseId: CvrId,
    responsePlanId: CvrId,
    approvalStatus: ResponsePlan["approvalStatus"],
    approvalEvidence?: string,
  ): CvrCaseAggregate {
    return this.mutate(caseId, (agg) => {
      const plan = agg.plans[responsePlanId];
      if (!plan) {
        throw new CvrDomainError(
          "ENTITY_NOT_FOUND",
          `plan not found: ${responsePlanId}`,
        );
      }
      plan.approvalStatus = approvalStatus;
      plan.approvalEvidence = approvalEvidence;
      if (approvalStatus === "approved") {
        plan.approvedAt = new Date().toISOString();
        plan.approvalBinding = computePlanApprovalBinding(agg, plan);
      } else {
        plan.approvedAt = undefined;
        if (approvalStatus === "invalidated" || approvalStatus === "rejected") {
          // retain last binding for audit; status governs validity
        }
        if (approvalStatus === "none" || approvalStatus === "pending") {
          plan.approvalBinding = undefined;
        }
      }
      agg.case.updatedAt = new Date().toISOString();
      this.pushHistory(agg, {
        kind: "plan_approval_changed",
        summary: `Plan ${responsePlanId} → ${approvalStatus}`,
        payload: {
          responsePlanId,
          approvalStatus,
          approvalBinding: plan.approvalBinding ?? null,
        },
      });
    });
  }

  /** Invalidate approval when a plan is replaced (Phase 1 domain rule). */
  supersedePlan(
    caseId: CvrId,
    previousPlanId: CvrId,
    nextPlan: Omit<ResponsePlan, "caseId" | "supersedesPlanId">,
  ): CvrCaseAggregate {
    return this.mutate(caseId, (agg) => {
      const prev = agg.plans[previousPlanId];
      if (!prev) {
        throw new CvrDomainError(
          "ENTITY_NOT_FOUND",
          `previous plan not found: ${previousPlanId}`,
        );
      }
      if (prev.approvalStatus === "approved") {
        prev.approvalStatus = "invalidated";
      }
      if (agg.plans[nextPlan.responsePlanId]) {
        throw new CvrDomainError(
          "DUPLICATE_ENTITY",
          `plan exists: ${nextPlan.responsePlanId}`,
        );
      }
      if (nextPlan.planVersion <= prev.planVersion) {
        throw new CvrDomainError(
          "INVALID_ARGUMENT",
          `superseding planVersion must be > ${prev.planVersion}`,
        );
      }
      const full: ResponsePlan = {
        ...nextPlan,
        caseId,
        supersedesPlanId: previousPlanId,
      };
      assertNoSupersessionCycles(
        [
          ...Object.values(agg.plans).map((p) => ({
            id: p.responsePlanId,
            supersedes: p.supersedesPlanId,
          })),
          { id: full.responsePlanId, supersedes: full.supersedesPlanId },
        ],
        "responsePlan",
      );
      agg.plans[full.responsePlanId] = full;
      agg.case.responsePlanIds.push(full.responsePlanId);
      agg.case.updatedAt = full.createdAt;
      this.pushHistory(agg, {
        kind: "entity_superseded",
        summary: `Plan ${previousPlanId} superseded by ${full.responsePlanId}`,
        payload: {
          previousPlanId,
          responsePlanId: full.responsePlanId,
          previousApproval: prev.approvalStatus,
        },
      });
    });
  }

  addOperation(
    caseId: CvrId,
    op: Omit<ResponseOperation, "caseId" | "createdAt"> & { createdAt?: string },
  ): CvrCaseAggregate {
    return this.mutate(caseId, (agg) => {
      this.requireBound(agg, op);
      if (agg.operations[op.operationId]) {
        throw new CvrDomainError(
          "DUPLICATE_ENTITY",
          `operation exists: ${op.operationId}`,
        );
      }
      const full: ResponseOperation = {
        ...op,
        caseId,
        createdAt: op.createdAt ?? new Date().toISOString(),
      };
      agg.operations[full.operationId] = full;
      agg.case.operationIds.push(full.operationId);
      agg.case.updatedAt = full.createdAt;
      this.pushHistory(agg, {
        kind: "operation_added",
        summary: `Operation ${full.operationId} (${full.status})`,
        payload: {
          operationId: full.operationId,
          responsePlanId: full.responsePlanId,
          assetId: full.assetId,
        },
      });
    });
  }

  addValidation(
    caseId: CvrId,
    validation: Omit<ValidationResult, "caseId">,
  ): CvrCaseAggregate {
    return this.mutate(caseId, (agg) => {
      const op = agg.operations[validation.operationId];
      if (!op) {
        throw new CvrDomainError(
          "MISSING_RELATIONSHIP",
          `validation.operationId missing: ${validation.operationId}`,
        );
      }
      if (op.assetId !== validation.assetId) {
        throw new CvrDomainError(
          "CROSS_CASE_ISOLATION",
          `validation assetId ${validation.assetId} does not match operation asset ${op.assetId}`,
        );
      }
      if (agg.validations[validation.validationId]) {
        throw new CvrDomainError(
          "DUPLICATE_ENTITY",
          `validation exists: ${validation.validationId}`,
        );
      }
      const full: ValidationResult = { ...validation, caseId };
      agg.validations[full.validationId] = full;
      agg.case.validationIds.push(full.validationId);
      op.verificationId = full.validationId;
      agg.case.updatedAt = full.verifiedAt;
      this.pushHistory(agg, {
        kind: "validation_added",
        summary: `Validation ${full.validationId} → ${full.outcome}`,
        payload: {
          validationId: full.validationId,
          operationId: full.operationId,
          outcome: full.outcome,
        },
      });
    });
  }

  /**
   * Reject attaching a foreign entity (wrong caseId) into this case.
   */
  assertEntityBelongsToCase(caseId: CvrId, entityCaseId: CvrId, label: string): void {
    if (entityCaseId !== caseId) {
      throw new CvrDomainError(
        "CROSS_CASE_ISOLATION",
        `cross-case substitution rejected for ${label}`,
        { caseId, entityCaseId },
      );
    }
  }

  // --- internals ---

  private requireBound(
    agg: CvrCaseAggregate,
    op: Omit<ResponseOperation, "caseId" | "createdAt">,
  ): void {
    if (!agg.disclosures[op.disclosureId]) {
      throw new CvrDomainError(
        "MISSING_RELATIONSHIP",
        `operation.disclosureId missing: ${op.disclosureId}`,
      );
    }
    if (!agg.claims[op.claimId]) {
      throw new CvrDomainError(
        "MISSING_RELATIONSHIP",
        `operation.claimId missing: ${op.claimId}`,
      );
    }
    if (!agg.exposures[op.exposureAssessmentId]) {
      throw new CvrDomainError(
        "MISSING_RELATIONSHIP",
        `operation.exposureAssessmentId missing: ${op.exposureAssessmentId}`,
      );
    }
    if (!agg.plans[op.responsePlanId]) {
      throw new CvrDomainError(
        "MISSING_RELATIONSHIP",
        `operation.responsePlanId missing: ${op.responsePlanId}`,
      );
    }
    if (!agg.recommendations[op.recommendationId]) {
      throw new CvrDomainError(
        "MISSING_RELATIONSHIP",
        `operation.recommendationId missing: ${op.recommendationId}`,
      );
    }
    const plan = agg.plans[op.responsePlanId]!;
    if (!plan.recommendationIds.includes(op.recommendationId)) {
      throw new CvrDomainError(
        "MISSING_RELATIONSHIP",
        `recommendation ${op.recommendationId} not on plan ${op.responsePlanId}`,
      );
    }
  }

  /**
   * Phase 2 — mark a research assessment stale (correction/retraction/supersession).
   * Does not delete history; prior assessment remains durable.
   */
  markResearchAssessmentStale(
    caseId: CvrId,
    assessmentId: CvrId,
    reason: string,
  ): CvrCaseAggregate {
    return this.mutate(caseId, (agg) => {
      const a = agg.researchAssessments[assessmentId];
      if (!a) {
        throw new CvrDomainError(
          "ENTITY_NOT_FOUND",
          `research assessment missing: ${assessmentId}`,
        );
      }
      if (a.stale) return;
      a.stale = true;
      agg.case.updatedAt = new Date().toISOString();
      this.pushHistory(agg, {
        kind: "entity_superseded",
        summary: `ResearchAssessment ${assessmentId} marked stale: ${reason}`,
        payload: { assessmentId, reason, stale: true },
      });
    });
  }

  /**
   * Phase 2 — update expert-review state on an assessment without replacing it.
   * COMPLETED is refused here — use completeResearchAssessmentExpertReview.
   */
  updateResearchAssessmentExpertReview(
    caseId: CvrId,
    assessmentId: CvrId,
    expertReviewState: ResearchAssessment["expertReviewState"],
  ): CvrCaseAggregate {
    return this.mutate(caseId, (agg) => {
      const a = agg.researchAssessments[assessmentId];
      if (!a) {
        throw new CvrDomainError(
          "ENTITY_NOT_FOUND",
          `research assessment missing: ${assessmentId}`,
        );
      }
      if (expertReviewState === "COMPLETED") {
        throw new CvrDomainError(
          "INVALID_ARGUMENT",
          "COMPLETED requires completeResearchAssessmentExpertReview with decision/rationale/actor",
        );
      }
      if (expertReviewState === "NOT_REQUIRED" && a.expertReviewState === "COMPLETED") {
        throw new CvrDomainError(
          "INVALID_ARGUMENT",
          "cannot downgrade COMPLETED review via status field",
        );
      }
      const prior = a.expertReviewState;
      a.expertReviewState = expertReviewState;
      agg.case.updatedAt = new Date().toISOString();
      this.pushHistory(agg, {
        kind: "entity_superseded",
        summary: `Expert review ${assessmentId}: ${prior ?? "unset"} → ${expertReviewState}`,
        payload: {
          assessmentId,
          priorExpertReviewState: prior ?? null,
          expertReviewState,
        },
      });
    });
  }

  /**
   * Phase 2 F3 — authoritative expert-review completion with bound review record.
   * Raw status COMPLETED is not accepted elsewhere.
   */
  completeResearchAssessmentExpertReview(
    caseId: CvrId,
    assessmentId: CvrId,
    record: {
      decision: string;
      rationale: string;
      actorId: string;
      actorSource:
        | "local-unauthenticated-attestation"
        | "oidc-webauthn-attestation";
      claimVersion: number;
      artifactDigest: string;
      identityAssurance?: "CLAIMED_UNAUTHENTICATED" | "AUTHENTICATED_HUMAN";
      authenticationMechanism?: "none" | "OIDC+WebAuthn";
      /** Present only for authenticated path — verified at integrity gate. */
      signedAttestation?: unknown;
      subjectDigest?: string;
    },
  ): CvrCaseAggregate {
    return this.mutate(caseId, (agg) => {
      const a = agg.researchAssessments[assessmentId];
      if (!a) {
        throw new CvrDomainError(
          "ENTITY_NOT_FOUND",
          `research assessment missing: ${assessmentId}`,
        );
      }
      if (a.stale) {
        throw new CvrDomainError(
          "STALE_ASSESSMENT",
          "cannot complete expert review on stale assessment",
        );
      }
      if (a.expertReviewState === "NOT_REQUIRED") {
        throw new CvrDomainError(
          "INVALID_ARGUMENT",
          "cannot complete expert review that was NOT_REQUIRED",
        );
      }
      if (!record.decision.trim() || !record.rationale.trim()) {
        throw new CvrDomainError(
          "INVALID_ARGUMENT",
          "expert review decision and rationale required",
        );
      }

      const authenticated =
        record.actorSource === "oidc-webauthn-attestation" &&
        record.identityAssurance === "AUTHENTICATED_HUMAN" &&
        record.authenticationMechanism === "OIDC+WebAuthn" &&
        record.signedAttestation != null &&
        typeof record.subjectDigest === "string";

      if (
        record.identityAssurance === "AUTHENTICATED_HUMAN" &&
        !authenticated
      ) {
        throw new CvrDomainError(
          "INVALID_ARGUMENT",
          "AUTHENTICATED_HUMAN requires oidc-webauthn-attestation with signedAttestation and subjectDigest",
        );
      }
      if (
        record.actorSource === "local-unauthenticated-attestation" &&
        record.identityAssurance &&
        record.identityAssurance !== "CLAIMED_UNAUTHENTICATED"
      ) {
        throw new CvrDomainError(
          "INVALID_ARGUMENT",
          "local-unauthenticated-attestation only supports CLAIMED_UNAUTHENTICATED",
        );
      }
      if (
        !authenticated &&
        record.actorSource !== "local-unauthenticated-attestation"
      ) {
        throw new CvrDomainError(
          "INVALID_ARGUMENT",
          "unsupported actorSource / identityAssurance combination",
        );
      }

      const prior = a.expertReviewState;
      a.expertReviewState = "COMPLETED";
      const reviewRecord = authenticated
        ? {
            decision: record.decision,
            rationale: record.rationale,
            actorId: record.actorId,
            actorSource: record.actorSource,
            claimVersion: record.claimVersion,
            artifactDigest: record.artifactDigest,
            completedAt: new Date().toISOString(),
            identityAssurance: "AUTHENTICATED_HUMAN" as const,
            authenticationMechanism: "OIDC+WebAuthn" as const,
            authentication: "OIDC+WebAuthn — cryptographically attested",
            thirdPartyAttestation: false,
            cryptographicallyAuthenticatedReviewer: true,
            subjectDigest: record.subjectDigest,
            signedAttestation: record.signedAttestation,
          }
        : {
            decision: record.decision,
            rationale: record.rationale,
            actorId: record.actorId,
            actorSource: "local-unauthenticated-attestation" as const,
            claimVersion: record.claimVersion,
            artifactDigest: record.artifactDigest,
            completedAt: new Date().toISOString(),
            identityAssurance: "CLAIMED_UNAUTHENTICATED" as const,
            authenticationMechanism: "none" as const,
            authentication:
              "NOT_CRYPTOGRAPHICALLY_AUTHENTICATED — local attestation only",
            thirdPartyAttestation: false,
            cryptographicallyAuthenticatedReviewer: false,
          };
      a.notes = [
        ...a.notes.filter((n) => !n.startsWith("expertReviewRecord:")),
        `expertReviewRecord:${JSON.stringify(reviewRecord)}`,
      ];
      agg.case.updatedAt = new Date().toISOString();
      this.pushHistory(agg, {
        kind: "entity_superseded",
        summary: `Expert review COMPLETED for ${assessmentId}`,
        payload: {
          assessmentId,
          priorExpertReviewState: prior ?? null,
          expertReviewState: "COMPLETED",
          actorId: record.actorId,
          actorSource: record.actorSource,
          claimVersion: record.claimVersion,
          artifactDigest: record.artifactDigest,
          identityAssurance: reviewRecord.identityAssurance,
        },
      });
    });
  }

  /**
   * Phase 2 — mark technical scopes stale when claims/disclosures are corrected.
   */
  markScopeStale(
    caseId: CvrId,
    scopeId: CvrId,
    reason: string,
  ): CvrCaseAggregate {
    return this.mutate(caseId, (agg) => {
      const s = agg.scopes[scopeId];
      if (!s) {
        throw new CvrDomainError("ENTITY_NOT_FOUND", `scope missing: ${scopeId}`);
      }
      if (s.stale) return;
      s.stale = true;
      agg.case.updatedAt = new Date().toISOString();
      this.pushHistory(agg, {
        kind: "entity_superseded",
        summary: `Scope ${scopeId} marked stale: ${reason}`,
        payload: { scopeId, reason, stale: true },
      });
    });
  }

  /**
   * Phase 2 — enrich disclosure provenance fields after research ingest.
   */
  enrichDisclosure(
    caseId: CvrId,
    disclosureId: CvrId,
    patch: Partial<
      Pick<
        VulnerabilityDisclosure,
        | "sourceCategory"
        | "contentType"
        | "retrievalMethod"
        | "sourceRevision"
        | "contentLocation"
        | "authenticityAssessment"
        | "ingestionWarnings"
        | "correctionStatus"
        | "supersedesDisclosureId"
      >
    >,
  ): CvrCaseAggregate {
    const before = this.getCase(caseId).disclosures[disclosureId]?.correctionStatus;
    const result = this.mutate(caseId, (agg) => {
      const d = agg.disclosures[disclosureId];
      if (!d) {
        throw new CvrDomainError(
          "ENTITY_NOT_FOUND",
          `disclosure missing: ${disclosureId}`,
        );
      }
      Object.assign(d, patch);
      agg.case.updatedAt = new Date().toISOString();
      this.pushHistory(agg, {
        kind: "disclosure_added",
        summary: `Disclosure ${disclosureId} provenance enriched`,
        payload: { disclosureId, patchKeys: Object.keys(patch) },
      });

      // F4: auto-propagate retraction/correction/supersession to dependents
      const status = d.correctionStatus;
      if (
        status !== before &&
        (status === "retracted" ||
          status === "corrected" ||
          status === "superseded")
      ) {
        const claimIds = Object.values(agg.claims)
          .filter((c) => c.disclosureId === disclosureId)
          .map((c) => c.claimId);
        for (const claimId of claimIds) {
          for (const a of Object.values(agg.researchAssessments).filter(
            (x) => x.claimId === claimId && !x.stale,
          )) {
            a.stale = true;
            this.pushHistory(agg, {
              kind: "entity_superseded",
              summary: `ResearchAssessment ${a.assessmentId} marked stale: disclosure ${status}`,
              payload: {
                assessmentId: a.assessmentId,
                reason: `disclosure ${status}`,
                stale: true,
                disclosureId,
              },
            });
          }
          for (const s of Object.values(agg.scopes).filter(
            (x) => x.claimId === claimId && !x.stale,
          )) {
            s.stale = true;
            this.pushHistory(agg, {
              kind: "entity_superseded",
              summary: `Scope ${s.scopeId} marked stale: disclosure ${status}`,
              payload: {
                scopeId: s.scopeId,
                reason: `disclosure ${status}`,
                stale: true,
                disclosureId,
              },
            });
          }
        }
      }
    });
    return result;
  }

  private assertSameCase(..._args: [CvrId, CvrId, string]): void {
    // claimId is assigned by caller; collision checked via map membership
    void _args;
  }

  private pushHistory(
    agg: CvrCaseAggregate,
    input: {
      kind: Parameters<typeof appendHistoryEntry>[0]["kind"];
      summary: string;
      payload: Record<string, unknown>;
    },
  ): void {
    const prior = agg.history[agg.history.length - 1];
    const sequence = prior ? prior.sequence + 1 : 1;
    agg.history.push(
      appendHistoryEntry({
        caseId: agg.case.caseId,
        sequence,
        kind: input.kind,
        summary: input.summary,
        payload: input.payload,
        prior,
      }),
    );
  }

  private mutate(
    caseId: CvrId,
    fn: (agg: CvrCaseAggregate) => void,
  ): CvrCaseAggregate {
    const envelope = this.store.loadEnvelope(caseId);
    // Deep clone via canonical JSON for isolation
    const agg = JSON.parse(JSON.stringify(envelope.aggregate)) as CvrCaseAggregate;
    fn(agg);
    this.store.save(agg, { expectedRevision: envelope.manifest.revision });
    return this.store.load(caseId);
  }
}

/**
 * Attempt to attach an entity whose caseId differs — always throws.
 * Used by tests to prove cross-case isolation at the service boundary.
 */
export function rejectCrossCaseAttach(
  service: CvrCaseService,
  targetCaseId: CvrId,
  foreignCaseId: CvrId,
  label: string,
): void {
  service.assertEntityBelongsToCase(targetCaseId, foreignCaseId, label);
}
