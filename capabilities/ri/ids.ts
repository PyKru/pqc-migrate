/**
 * CRI-RI SRM identifiers — SoT after CRI-TRANSFORM-01-B19 leaf extract.
 *
 * Extracted from `cri/ids.ts` (compatibility re-export retained at old path).
 * IDs are assigned once and never reused for a different meaning.
 * Does not expand CRI-01/02 assurance claims.
 */

import { createHash, randomUUID } from "node:crypto";

const PREFIX = {
  foundation: "srm-mf",
  problemFamily: "srm-pf",
  problem: "srm-pi",
  structure: "srm-as",
  assumption: "srm-sa",
  algorithmFamily: "srm-af",
  algorithm: "srm-av",
  parameterSet: "srm-ps",
  attackModel: "srm-am",
  source: "srm-rs",
  claim: "srm-rcl",
  dimension: "srm-cd",
  evidence: "srm-ev",
  evidenceLink: "srm-el",
  complexity: "srm-cx",
  resource: "srm-re",
  experiment: "srm-xd",
  practicality: "srm-pa",
  applicability: "srm-app",
  binding: "srm-ib",
  correction: "srm-corr",
  event: "srm-evt",
  foundationAnalysis: "srm-fa",
  complexityAnalysis: "srm-ca",
  resourceAssumptions: "srm-ras",
  impactRun: "srm-iar",
  impactRecord: "srm-air",
  reconciliationRun: "srm-ror",
  diversityAnalysis: "srm-da",
  hybridAssuranceAnalysis: "srm-ha",
  agilityAnalysis: "srm-ag",
  ingestCycle: "srm-ic",
  scaleTier: "srm-st",
  scaleReport: "srm-sr",
} as const;

export type SrmIdKind = keyof typeof PREFIX;

export function deterministicToken(seed: string): string {
  return createHash("sha256").update(seed).digest("hex").slice(0, 32);
}

export function newSrmId(kind: SrmIdKind, options?: { seed?: string }): string {
  const token = options?.seed
    ? deterministicToken(options.seed)
    : randomUUID().replace(/-/g, "");
  return `${PREFIX[kind]}-${token}`;
}

export function contentSha256(content: string | Buffer): string {
  return createHash("sha256").update(content).digest("hex");
}

export function canonicalJson(value: unknown): string {
  return JSON.stringify(sortKeys(value));
}

function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(value as object).sort()) {
      out[key] = sortKeys((value as Record<string, unknown>)[key]);
    }
    return out;
  }
  return value;
}

export function digestCanonical(value: unknown): string {
  return contentSha256(canonicalJson(value));
}

/** ParameterSet identity hash from family + name + numeric tuple. */
export function parameterTupleHash(tuple: {
  algorithmFamilyId: string;
  publishedName: string;
  ringDegree?: number | null;
  moduleRank?: number | null;
  modulusQ?: string | number | null;
  errorDistribution?: unknown;
  structureClass?: string | null;
  extra?: Record<string, unknown>;
}): string {
  return digestCanonical({
    algorithmFamilyId: tuple.algorithmFamilyId,
    publishedName: tuple.publishedName,
    ringDegree: tuple.ringDegree ?? null,
    moduleRank: tuple.moduleRank ?? null,
    modulusQ:
      tuple.modulusQ === undefined || tuple.modulusQ === null
        ? null
        : String(tuple.modulusQ),
    errorDistribution: tuple.errorDistribution ?? null,
    structureClass: tuple.structureClass ?? null,
    extra: tuple.extra ?? null,
  });
}
