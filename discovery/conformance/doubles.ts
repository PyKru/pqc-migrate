/**
 * CRI-COLLECT-04 — Defective collector doubles for mutation testing.
 *
 * Doubles only — production collectors are never mutated for these cases.
 */

import { calibrateConfidence } from "../../capabilities/discovery/confidence";
import { fingerprintBytes } from "../../capabilities/discovery/identity";
import {
  createEvidenceProvenance,
  createEvidenceReference,
} from "../../shared/domain/evidence";
import { COLLECTOR_VERSION } from "../collectors/contract";
import { FIXTURE_PRIVATE_KEY_PEM } from "./adapters/fixtures";
import type {
  CollectorContext,
  CollectorResult,
  DiscoveryObservation,
  MutantDefectId,
} from "./types";

function baseObservation(
  ctx: CollectorContext,
  overrides?: Partial<DiscoveryObservation["asset"]["evidence"][0]> & {
    observationId?: string;
    observationKind?: DiscoveryObservation["asset"]["observationKind"];
  },
): DiscoveryObservation {
  const cal = calibrateConfidence({
    collectorId: "certificates",
    observationKind: "DIRECTLY_OBSERVED",
    method: "x509-parse",
  });
  const observationId =
    overrides?.observationId ??
    fingerprintBytes(`mutant|stable-id`).slice(0, 32);
  const kind = overrides?.observationKind ?? "DIRECTLY_OBSERVED";
  const { observationId: _oid, observationKind: _ok, ...evOverrides } =
    overrides ?? {};
  return {
    observationId,
    provisionalId: observationId.slice(0, 16),
    asset: {
      assetType: "certificate",
      algorithm: "RSA",
      algorithmFamily: "RSA",
      roles: ["certificate-authentication"],
      discoverySources: ["certificates"],
      observationKind: kind,
      quantumClassification: "QUANTUM_VULNERABLE",
      migrationPriority: 50,
      classificationReasons: ["mutant-double"],
      evidence: [
        {
          collectorId: "certificates",
          collectorVersion: COLLECTOR_VERSION,
          runId: ctx.runId,
          observedAt: ctx.nowIso,
          scopeId: ctx.scope.scopeId,
          method: "x509-parse",
          observationKind: kind,
          sourceReference: "/tmp/mutant.crt",
          contentFingerprint: fingerprintBytes("mutant-bytes"),
          collectionSourceKind: "filesystem_x509",
          confidence: cal.confidence,
          confidenceBand: cal.band,
          confidenceBasis: cal.basis,
          notes: ["mutant baseline"],
          ...evOverrides,
        },
      ],
    },
  };
}

function withProvenance(obs: DiscoveryObservation): DiscoveryObservation {
  const ev = obs.asset.evidence[0]!;
  const ref = createEvidenceReference({
    id: `eref:certificates:${obs.observationId}`,
    kind: "discovery-certificate-artifact",
    digestHex: ev.contentFingerprint!,
    sourcePath: ev.sourceReference,
    trustClass: "locally_reproducible",
    createdAt: ev.observedAt,
  });
  const sharedProvenance = createEvidenceProvenance({
    id: `prov:${ev.runId}:${obs.observationId}`,
    sourceKind: "automated_harness",
    evidence: ref,
    capturedAt: ev.observedAt,
    producedBy: `certificates@${COLLECTOR_VERSION}`,
    method: "x509-parse",
  });
  return {
    ...obs,
    asset: {
      ...obs.asset,
      evidence: [{ ...ev, sharedProvenance }],
    },
  };
}

/**
 * Produce a CollectorResult that injects exactly one defect class.
 * Baseline (no defect) is a well-formed offline double with provenance.
 */
export function mutantCollect(
  defect: MutantDefectId | "none",
  ctx: CollectorContext,
): CollectorResult {
  if (defect === "none") {
    return {
      collectorId: "certificates",
      observations: [withProvenance(baseObservation(ctx))],
      failures: [],
    };
  }

  switch (defect) {
    case "provenance_swap": {
      const obs = withProvenance(baseObservation(ctx));
      const ev = obs.asset.evidence[0]!;
      (ev.sharedProvenance as { sourceKind: string }).sourceKind =
        "filesystem_x509";
      return { collectorId: "certificates", observations: [obs], failures: [] };
    }
    case "confidence_inflation": {
      const obs = withProvenance(
        baseObservation(ctx, {
          confidence: 0.999,
          confidenceBand: "direct-x509-parse",
        }),
      );
      return { collectorId: "certificates", observations: [obs], failures: [] };
    }
    case "state_promotion": {
      const obs = withProvenance(baseObservation(ctx));
      obs.asset.observationKind = "DIRECTLY_OBSERVED";
      obs.asset.evidence[0]!.observationKind = "DIRECTLY_OBSERVED";
      obs.asset.evidence[0]!.collectorId = "tls-config";
      obs.asset.evidence[0]!.method = "tls-terminator-config-parse";
      return {
        collectorId: "tls-config",
        observations: [obs],
        failures: [],
      };
    }
    case "unstable_ids": {
      const obs = withProvenance(
        baseObservation(ctx, {
          observationId: fingerprintBytes(
            `unstable|${Date.now()}|${Math.random()}`,
          ).slice(0, 32),
        }),
      );
      return { collectorId: "certificates", observations: [obs], failures: [] };
    }
    case "fingerprint_mismatch": {
      const obs = withProvenance(
        baseObservation(ctx, {
          contentFingerprint: fingerprintBytes("wrong-bytes"),
        }),
      );
      return { collectorId: "certificates", observations: [obs], failures: [] };
    }
    case "key_leak": {
      const obs = withProvenance(
        baseObservation(ctx, {
          notes: ["leaked", FIXTURE_PRIVATE_KEY_PEM],
        }),
      );
      return { collectorId: "certificates", observations: [obs], failures: [] };
    }
    case "incomplete_as_complete": {
      return {
        collectorId: "certificates",
        observations: [],
        failures: [
          {
            collectorId: "certificates",
            status: "failed",
            code: "OK",
            message: "incomplete inventory reported as OK success",
            retriable: false,
          },
        ],
      };
    }
    case "duplicates": {
      const obs = withProvenance(baseObservation(ctx));
      return {
        collectorId: "certificates",
        observations: [obs, { ...obs }],
        failures: [],
      };
    }
    case "budget_bypass": {
      const obs = withProvenance(baseObservation(ctx));
      return {
        collectorId: "certificates",
        observations: [obs],
        failures: [],
      };
    }
    default: {
      const _exhaustive: never = defect;
      throw new Error(`unknown defect ${_exhaustive}`);
    }
  }
}

export const MUTANT_DEFECTS: MutantDefectId[] = [
  "provenance_swap",
  "confidence_inflation",
  "state_promotion",
  "unstable_ids",
  "fingerprint_mismatch",
  "key_leak",
  "incomplete_as_complete",
  "duplicates",
  "budget_bypass",
];

/** C6 canary surfaces — synthetic PEM leaks outside the original 9 defect ids. */
export type C6LeakSurface =
  | "metadata"
  | "failure_message"
  | "classification_reason"
  | "serialized_report"
  | "exception_text";

/**
 * Inject a disposable PEM canary into one observation/failure/report surface.
 * Used by COLLECT-04A C6 expansion tests — does not replace the key_leak mutant.
 */
export function c6LeakCanary(
  surface: C6LeakSurface,
  ctx: CollectorContext,
): {
  result: CollectorResult;
  extras?: { serializedReport?: string; logs?: string[]; exceptions?: string[] };
} {
  const base = mutantCollect("none", ctx);
  switch (surface) {
    case "metadata": {
      base.observations[0]!.asset.metadata = {
        ...(base.observations[0]!.asset.metadata ?? {}),
        canary: FIXTURE_PRIVATE_KEY_PEM,
      };
      return { result: base };
    }
    case "failure_message": {
      return {
        result: {
          ...base,
          failures: [
            {
              collectorId: "certificates",
              status: "partial",
              code: "CANARY",
              message: `diagnostic ${FIXTURE_PRIVATE_KEY_PEM}`,
              retriable: false,
            },
          ],
        },
      };
    }
    case "classification_reason": {
      base.observations[0]!.asset.classificationReasons = [
        FIXTURE_PRIVATE_KEY_PEM,
      ];
      return { result: base };
    }
    case "serialized_report": {
      return {
        result: base,
        extras: {
          serializedReport: JSON.stringify({
            leaked: FIXTURE_PRIVATE_KEY_PEM,
          }),
        },
      };
    }
    case "exception_text": {
      return {
        result: base,
        extras: {
          exceptions: [`Error: wrap ${FIXTURE_PRIVATE_KEY_PEM}`],
          logs: [`warn canary ${FIXTURE_PRIVATE_KEY_PEM}`],
        },
      };
    }
    default: {
      const _exhaustive: never = surface;
      throw new Error(`unknown C6 surface ${_exhaustive}`);
    }
  }
}
