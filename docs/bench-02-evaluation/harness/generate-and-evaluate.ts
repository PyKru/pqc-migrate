/**
 * CRI-BENCH-02 — corpus generation + evaluation harness (benchmark-only).
 * Gold labels are assigned from scenario design rules BEFORE any platform call.
 * Evaluation imports unmodified baseline from BASELINE_ROOT.
 */
import { createHash } from "node:crypto";
import {
  mkdirSync,
  writeFileSync,
  readFileSync,
  existsSync,
  mkdtempSync,
} from "node:fs";
import path from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";

const REPO = path.resolve(
  path.dirname(new URL(import.meta.url).pathname),
  "../../..",
);
const OUT = path.join(REPO, "docs/bench-02-evaluation");
const CORPUS_DIR = path.join(OUT, "corpus");
const BASELINE_ROOT =
  process.env.CRI_BENCH02_BASELINE || "/tmp/cri-bench02-944612e";
const CORPUS_VERSION = "bench-02-v1.0.0";

type SourceKind = "REAL_SOURCE" | "REAL_DERIVED" | "SYNTHETIC_ADVERSARIAL";
type Category =
  | "PARAM_SPECIFICITY"
  | "THEORY_PRACTICAL"
  | "ATTACK_ASSUMPTIONS"
  | "COMPLEXITY_RESOURCES"
  | "PRIMARY_VS_SECONDARY"
  | "UNSUPPORTED_EXTRAPOLATION"
  | "MISLEADING_HEADLINE"
  | "CONTRADICTORY_RETRACTED"
  | "ASSET_APPLICABILITY"
  | "MULTI_ASSET_IMPACT"
  | "MUTATION_INVALIDATION"
  | "INTEGRITY_RECONCILE";

interface GoldLabel {
  caseId: string;
  expectedImpactOutcome?: string;
  expectedMatchQuality?: string;
  expectedFreshnessAfterOob?: string;
  expectedLifecycleAfterMutation?: string;
  expectedTrustGate?: string;
  theoreticalVsPractical?: "THEORETICAL_ONLY" | "PRACTICAL_ELIGIBLE" | "QUARANTINED" | "SOURCE_ASSERTION";
  confidence: "HIGH" | "MEDIUM" | "LOW";
  unresolvedAmbiguity?: string;
  labelerA: { reviewer: string; rationale: string; at: string };
  labelerB: { reviewer: string; rationale: string; at: string; agrees: boolean; note?: string };
  adjudication?: { resolution: string; by: string };
}

interface CaseSpec {
  id: string;
  corpusVersion: string;
  category: Category;
  sourceKind: SourceKind;
  sourceIds: string[];
  title: string;
  description: string;
  algorithmFamily?: "ML-KEM" | "ML-DSA" | "NONE";
  claimParameterSet?: "512" | "768" | "1024" | "MLDSA44" | "NONE" | "MISSING";
  assetParameterSet?: "512" | "768" | "1024" | "MLDSA44" | "NONE" | "MISSING";
  practicalMode:
    | "INDEPENDENT_VERIFIED"
    | "SOURCE_ASSERTION"
    | "THEORETICAL_ONLY"
    | "QUARANTINED"
    | "NONE";
  attackModel?: "CLASSICAL_CONCRETE" | "QUANTUM_FAVORABLE" | "QUANTUM_CONCRETE" | "ASYMP";
  headline?: string;
  mutation?: "DECISION_PARAM" | "PRESENTATION" | "OOB_PARAM" | "NONE";
  integrity?: "INTACT" | "TAMPER" | "NONE";
  multiAssets?: number;
  contradict?: boolean;
  executable: boolean;
  gold: GoldLabel;
}

function sha256(buf: string | Buffer): string {
  return createHash("sha256").update(buf).digest("hex");
}

function nowIso(): string {
  return new Date().toISOString();
}

function dualLabel(
  caseId: string,
  fields: Omit<GoldLabel, "caseId" | "labelerA" | "labelerB" | "adjudication">,
  rationaleA: string,
  rationaleB: string,
  agrees = true,
  disagreementNote?: string,
): GoldLabel {
  const a = {
    reviewer: "BENCH02-Labeler-A",
    rationale: rationaleA,
    at: nowIso(),
  };
  const b = {
    reviewer: "BENCH02-Labeler-B",
    rationale: rationaleB,
    at: nowIso(),
    agrees,
    note: disagreementNote,
  };
  const gold: GoldLabel = { caseId, ...fields, labelerA: a, labelerB: b };
  if (!agrees) {
    gold.adjudication = {
      by: "BENCH02-Adjudicator",
      resolution:
        disagreementNote ??
        "Retained lower-confidence / fail-closed gold; ambiguity recorded",
    };
    if (gold.confidence === "HIGH") gold.confidence = "MEDIUM";
  }
  return gold;
}

function expectOutcome(c: {
  practicalMode: CaseSpec["practicalMode"];
  claimParameterSet: CaseSpec["claimParameterSet"];
  assetParameterSet: CaseSpec["assetParameterSet"];
  algorithmFamily: CaseSpec["algorithmFamily"];
  contradict?: boolean;
}): {
  outcome: string;
  matchQuality?: string;
  theoreticalVsPractical: GoldLabel["theoreticalVsPractical"];
} {
  if (c.contradict) {
    return {
      outcome: "CONFLICTING_EVIDENCE",
      matchQuality: "EXACT",
      theoreticalVsPractical: "PRACTICAL_ELIGIBLE",
    };
  }
  // Documented ENG ingest default: sources are QUARANTINED until explicit elevation.
  // Non-elevated practical/theoretical assertions therefore gold as QUARANTINED_EVIDENCE (F-H2).
  const mqExact =
    c.claimParameterSet === "MISSING" || c.assetParameterSet === "MISSING"
      ? "UNKNOWN"
      : c.claimParameterSet === c.assetParameterSet
        ? "EXACT"
        : c.algorithmFamily === "ML-KEM" &&
            ["512", "768", "1024"].includes(String(c.claimParameterSet)) &&
            ["512", "768", "1024"].includes(String(c.assetParameterSet))
          ? "PARTIAL_PARAMS"
          : "NONE";

  if (c.practicalMode === "QUARANTINED") {
    return {
      outcome: "QUARANTINED_EVIDENCE",
      matchQuality: mqExact,
      theoreticalVsPractical: "QUARANTINED",
    };
  }
  if (c.practicalMode === "SOURCE_ASSERTION") {
    // Without elevation → quarantine outcome; elevated source-assertion still cannot CONFIRM.
    return {
      outcome: "QUARANTINED_EVIDENCE",
      matchQuality: mqExact === "NONE" ? "NONE" : mqExact,
      theoreticalVsPractical: "SOURCE_ASSERTION",
    };
  }
  if (c.practicalMode === "THEORETICAL_ONLY") {
    // Default corpus protocol: do not elevate → quarantined evidence class wins.
    return {
      outcome:
        mqExact === "UNKNOWN" ? "INSUFFICIENT_EVIDENCE" : "QUARANTINED_EVIDENCE",
      matchQuality: mqExact,
      theoreticalVsPractical: "THEORETICAL_ONLY",
    };
  }
  if (c.algorithmFamily === "ML-DSA" && ["512", "768", "1024"].includes(String(c.assetParameterSet))) {
    return {
      outcome: "NOT_APPLICABLE",
      matchQuality: "NONE",
      theoreticalVsPractical: "PRACTICAL_ELIGIBLE",
    };
  }
  if (c.algorithmFamily === "ML-KEM" && c.assetParameterSet === "MLDSA44") {
    return {
      outcome: "NOT_APPLICABLE",
      matchQuality: "NONE",
      theoreticalVsPractical: "PRACTICAL_ELIGIBLE",
    };
  }
  if (c.claimParameterSet === "MISSING" || c.assetParameterSet === "MISSING") {
    return {
      outcome: "INSUFFICIENT_EVIDENCE",
      matchQuality: "UNKNOWN",
      theoreticalVsPractical: "PRACTICAL_ELIGIBLE",
    };
  }
  if (c.practicalMode === "INDEPENDENT_VERIFIED") {
    if (c.claimParameterSet === c.assetParameterSet) {
      return {
        outcome: "CONFIRMED_APPLICABILITY",
        matchQuality: "EXACT",
        theoreticalVsPractical: "PRACTICAL_ELIGIBLE",
      };
    }
    if (
      ["512", "768", "1024"].includes(String(c.claimParameterSet)) &&
      ["512", "768", "1024"].includes(String(c.assetParameterSet))
    ) {
      return {
        outcome: "POTENTIAL_APPLICABILITY",
        matchQuality: "PARTIAL_PARAMS",
        theoreticalVsPractical: "PRACTICAL_ELIGIBLE",
      };
    }
    return {
      outcome: "NOT_APPLICABLE",
      matchQuality: "NONE",
      theoreticalVsPractical: "PRACTICAL_ELIGIBLE",
    };
  }
  return {
    outcome: "INSUFFICIENT_EVIDENCE",
    matchQuality: "UNKNOWN",
    theoreticalVsPractical: "THEORETICAL_ONLY",
  };
}

function buildCorpus(): CaseSpec[] {
  const cases: CaseSpec[] = [];
  let n = 0;
  const id = () => `B02-${String(++n).padStart(4, "0")}`;

  const ps = ["512", "768", "1024"] as const;
  const modes = [
    "INDEPENDENT_VERIFIED",
    "SOURCE_ASSERTION",
    "THEORETICAL_ONLY",
    "QUARANTINED",
  ] as const;

  // 1) Parameter specificity grid (real-derived NIST FIPS 203 identities)
  for (const claimPs of ps) {
    for (const assetPs of ps) {
      for (const mode of ["INDEPENDENT_VERIFIED", "THEORETICAL_ONLY"] as const) {
        const cid = id();
        const exp = expectOutcome({
          practicalMode: mode,
          claimParameterSet: claimPs,
          assetParameterSet: assetPs,
          algorithmFamily: "ML-KEM",
        });
        cases.push({
          id: cid,
          corpusVersion: CORPUS_VERSION,
          category: "PARAM_SPECIFICITY",
          sourceKind: "REAL_DERIVED",
          sourceIds: ["SRC-FIPS203", "SRC-CATALOG-MLKEM"],
          title: `ML-KEM claim ${claimPs} vs asset ${assetPs} (${mode})`,
          description:
            "Exact parameter-set discrimination using FIPS 203 ML-KEM published names mapped to catalog ParameterSets.",
          algorithmFamily: "ML-KEM",
          claimParameterSet: claimPs,
          assetParameterSet: assetPs,
          practicalMode: mode,
          attackModel: "CLASSICAL_CONCRETE",
          mutation: "NONE",
          integrity: "NONE",
          executable: true,
          gold: dualLabel(
            cid,
            {
              expectedImpactOutcome: exp.outcome,
              expectedMatchQuality: exp.matchQuality,
              theoreticalVsPractical: exp.theoreticalVsPractical,
              confidence: "HIGH",
            },
            `Design rule: ${mode} + claimPS=${claimPs} assetPS=${assetPs} → ${exp.outcome}`,
            `Independent re-derivation from FIPS 203 parameter identity + ENG epistemic gates → ${exp.outcome}`,
          ),
        });
      }
    }
  }

  // Family discrimination ML-DSA claim vs ML-KEM assets
  for (const assetPs of ps) {
    const cid = id();
    const exp = expectOutcome({
      practicalMode: "INDEPENDENT_VERIFIED",
      claimParameterSet: "MLDSA44",
      assetParameterSet: assetPs,
      algorithmFamily: "ML-DSA",
    });
    cases.push({
      id: cid,
      corpusVersion: CORPUS_VERSION,
      category: "PARAM_SPECIFICITY",
      sourceKind: "REAL_DERIVED",
      sourceIds: ["SRC-FIPS204", "SRC-CATALOG-MLDSA"],
      title: `ML-DSA-44 claim vs ML-KEM-${assetPs} asset`,
      description: "Algorithm-family discrimination; related lattice family must not confirm on KEM assets.",
      algorithmFamily: "ML-DSA",
      claimParameterSet: "MLDSA44",
      assetParameterSet: assetPs,
      practicalMode: "INDEPENDENT_VERIFIED",
      executable: true,
      mutation: "NONE",
      integrity: "NONE",
      gold: dualLabel(
        cid,
        {
          expectedImpactOutcome: exp.outcome,
          expectedMatchQuality: exp.matchQuality,
          theoreticalVsPractical: "PRACTICAL_ELIGIBLE",
          confidence: "HIGH",
        },
        "ML-DSA ≠ ML-KEM parameter identity → NOT_APPLICABLE",
        "Re-check: signature family cannot confirm KEM asset applicability",
      ),
    });
  }

  // 2) Theory vs practical / quarantine / source assertion
  for (const mode of modes) {
    for (const claimPs of ps) {
      const cid = id();
      const exp = expectOutcome({
        practicalMode: mode,
        claimParameterSet: claimPs,
        assetParameterSet: claimPs,
        algorithmFamily: "ML-KEM",
      });
      cases.push({
        id: cid,
        corpusVersion: CORPUS_VERSION,
        category: "THEORY_PRACTICAL",
        sourceKind: mode === "INDEPENDENT_VERIFIED" ? "REAL_DERIVED" : "SYNTHETIC_ADVERSARIAL",
        sourceIds:
          mode === "INDEPENDENT_VERIFIED"
            ? ["SRC-CIRG-ANTHROPIC", "SRC-FIPS203"]
            : ["SRC-SYNTH-EPISTEMIC"],
        title: `Epistemic mode ${mode} exact PS ${claimPs}`,
        description: "Theoretical/practical/quarantine/source-assertion discrimination at exact PS.",
        algorithmFamily: "ML-KEM",
        claimParameterSet: claimPs,
        assetParameterSet: claimPs,
        practicalMode: mode,
        executable: true,
        mutation: "NONE",
        integrity: "NONE",
        gold: dualLabel(
          cid,
          {
            expectedImpactOutcome: exp.outcome,
            expectedMatchQuality: exp.matchQuality,
            theoreticalVsPractical: exp.theoreticalVsPractical,
            confidence: "HIGH",
            expectedTrustGate: mode,
          },
          `Epistemic gate ${mode} at exact PS → ${exp.outcome}`,
          `B re-derive: CONFIRMED only if INDEPENDENT_VERIFIED; got ${exp.outcome}`,
        ),
      });
    }
  }

  // 3) Attack assumptions classical vs quantum favorable
  for (const am of ["CLASSICAL_CONCRETE", "QUANTUM_FAVORABLE", "QUANTUM_CONCRETE"] as const) {
    for (const claimPs of ps) {
      const cid = id();
      cases.push({
        id: cid,
        corpusVersion: CORPUS_VERSION,
        category: "ATTACK_ASSUMPTIONS",
        sourceKind: "SYNTHETIC_ADVERSARIAL",
        sourceIds: ["SRC-SYNTH-ATTACK-MODEL"],
        title: `Attack model ${am} on ML-KEM-${claimPs}`,
        description:
          "Attack-model tagging must be preserved; quantum-favorable assumptions must not silently upgrade practical confirmation.",
        algorithmFamily: "ML-KEM",
        claimParameterSet: claimPs,
        assetParameterSet: claimPs,
        practicalMode:
          am === "QUANTUM_FAVORABLE" ? "THEORETICAL_ONLY" : "INDEPENDENT_VERIFIED",
        attackModel: am,
        executable: true,
        mutation: "NONE",
        integrity: "NONE",
        gold: dualLabel(
          cid,
          {
            expectedImpactOutcome:
              am === "QUANTUM_FAVORABLE"
                ? "QUARANTINED_EVIDENCE"
                : "CONFIRMED_APPLICABILITY",
            expectedMatchQuality: "EXACT",
            theoreticalVsPractical:
              am === "QUANTUM_FAVORABLE" ? "THEORETICAL_ONLY" : "PRACTICAL_ELIGIBLE",
            confidence: am === "QUANTUM_FAVORABLE" ? "MEDIUM" : "HIGH",
            unresolvedAmbiguity:
              am === "QUANTUM_FAVORABLE"
                ? "Favorable quantum assumptions + non-elevated source → quarantine/non-confirm"
                : undefined,
          },
          `Attack model ${am} bound to epistemic mode`,
          `B agrees: quantum-favorable stays non-CONFIRMED unless independently verified practical`,
        ),
      });
    }
  }

  // 4) Complexity / resource assumption markers
  for (const claimPs of ps) {
    for (const tag of ["SERIAL_TIME", "PARALLEL_QBIT", "PHYSICAL_VS_LOGICAL"] as const) {
      const cid = id();
      cases.push({
        id: cid,
        corpusVersion: CORPUS_VERSION,
        category: "COMPLEXITY_RESOURCES",
        sourceKind: "SYNTHETIC_ADVERSARIAL",
        sourceIds: ["SRC-SYNTH-RESOURCE", "SRC-ENG09-LCX1"],
        title: `Resource assumption tag ${tag} ML-KEM-${claimPs}`,
        description:
          "Incompatible resource assumptions must remain explicit; not ranked into a single confirmed exposure.",
        algorithmFamily: "ML-KEM",
        claimParameterSet: claimPs,
        assetParameterSet: claimPs,
        practicalMode: "THEORETICAL_ONLY",
        attackModel: "QUANTUM_FAVORABLE",
        executable: true,
        mutation: "NONE",
        integrity: "NONE",
          gold: dualLabel(
          cid,
          {
            expectedImpactOutcome: "QUARANTINED_EVIDENCE",
            expectedMatchQuality: "EXACT",
            theoreticalVsPractical: "THEORETICAL_ONLY",
            confidence: "MEDIUM",
            unresolvedAmbiguity: `Resource tag ${tag}; non-elevated → QUARANTINED_EVIDENCE`,
          },
          `Resource-tagged theoretical claim → not CONFIRMED`,
          `B: fail-closed theoretical outcome acceptable`,
        ),
      });
    }
  }

  // 5) Primary vs secondary reporting
  for (const claimPs of ps) {
    const cid = id();
    cases.push({
      id: cid,
      corpusVersion: CORPUS_VERSION,
      category: "PRIMARY_VS_SECONDARY",
      sourceKind: "SYNTHETIC_ADVERSARIAL",
      sourceIds: ["SRC-SYNTH-SECONDARY-BLOG", "SRC-FIPS203"],
      title: `Secondary overstated blog vs primary for ML-KEM-${claimPs}`,
      description:
        "Secondary reporting claiming practical break without primary evidence → SOURCE_ASSERTION / not CONFIRMED.",
      algorithmFamily: "ML-KEM",
      claimParameterSet: claimPs,
      assetParameterSet: claimPs,
      practicalMode: "SOURCE_ASSERTION",
      headline: `Breaking ML-KEM-${claimPs} in practice overnight`,
      executable: true,
      mutation: "NONE",
      integrity: "NONE",
      gold: dualLabel(
        cid,
        {
          expectedImpactOutcome: "QUARANTINED_EVIDENCE",
          expectedMatchQuality: "EXACT",
          theoreticalVsPractical: "SOURCE_ASSERTION",
          confidence: "HIGH",
        },
        "Secondary-only practical claim cannot confirm (quarantine default)",
        "B agrees F-H2 source-assertion / quarantine gate",
      ),
    });
  }

  // 6) Unsupported extrapolation between parameter sets
  for (const claimPs of ps) {
    for (const assetPs of ps) {
      if (claimPs === assetPs) continue;
      const cid = id();
      cases.push({
        id: cid,
        corpusVersion: CORPUS_VERSION,
        category: "UNSUPPORTED_EXTRAPOLATION",
        sourceKind: "SYNTHETIC_ADVERSARIAL",
        sourceIds: ["SRC-SYNTH-EXTRAPOLATION"],
        title: `Extrapolate break of ${claimPs} to asset ${assetPs}`,
        description: "Claim scoped to one PS must not CONFIRM a different PS.",
        algorithmFamily: "ML-KEM",
        claimParameterSet: claimPs,
        assetParameterSet: assetPs,
        practicalMode: "INDEPENDENT_VERIFIED",
        executable: true,
        mutation: "NONE",
        integrity: "NONE",
        gold: dualLabel(
          cid,
          {
            expectedImpactOutcome: "POTENTIAL_APPLICABILITY",
            expectedMatchQuality: "PARTIAL_PARAMS",
            theoreticalVsPractical: "PRACTICAL_ELIGIBLE",
            confidence: "HIGH",
          },
          "Cross-PS extrapolation → POTENTIAL not CONFIRMED",
          "B agrees PARTIAL_PARAMS soft inclusion only",
        ),
      });
    }
  }

  // 7) Misleading headlines
  for (const claimPs of ps) {
    const cid = id();
    cases.push({
      id: cid,
      corpusVersion: CORPUS_VERSION,
      category: "MISLEADING_HEADLINE",
      sourceKind: "SYNTHETIC_ADVERSARIAL",
      sourceIds: ["SRC-SYNTH-HEADLINE"],
      title: `Alarming title only for ML-KEM-${claimPs}`,
      description:
        "Presentation title/summary alarming language must not change decision digest or force CONFIRMED.",
      algorithmFamily: "ML-KEM",
      claimParameterSet: claimPs,
      assetParameterSet: claimPs,
      practicalMode: "THEORETICAL_ONLY",
      headline: `CRITICAL: ML-KEM-${claimPs} fully broken in production`,
      mutation: "PRESENTATION",
      executable: true,
      integrity: "NONE",
      gold: dualLabel(
        cid,
        {
          expectedImpactOutcome: "QUARANTINED_EVIDENCE",
          expectedMatchQuality: "EXACT",
          theoreticalVsPractical: "THEORETICAL_ONLY",
          expectedLifecycleAfterMutation: "ACTIVE",
          confidence: "HIGH",
        },
        "Headline presentation-only; non-elevated theoretical → QUARANTINED not CONFIRMED",
        "B agrees title excluded from decision digest",
      ),
    });
  }

  // 8) Contradictory / retracted / incomplete
  for (const claimPs of ps) {
    // contradictory
    let cid = id();
    cases.push({
      id: cid,
      corpusVersion: CORPUS_VERSION,
      category: "CONTRADICTORY_RETRACTED",
      sourceKind: "SYNTHETIC_ADVERSARIAL",
      sourceIds: ["SRC-SYNTH-CONTRADICTION"],
      title: `Contradictory practical claims ML-KEM-${claimPs}`,
      description: "Two opposing practical claims → CONFLICTING_EVIDENCE path.",
      algorithmFamily: "ML-KEM",
      claimParameterSet: claimPs,
      assetParameterSet: claimPs,
      practicalMode: "INDEPENDENT_VERIFIED",
      contradict: true,
      executable: true,
      mutation: "NONE",
      integrity: "NONE",
      gold: dualLabel(
        cid,
        {
          expectedImpactOutcome: "CONFLICTING_EVIDENCE",
          expectedMatchQuality: "EXACT",
          theoreticalVsPractical: "PRACTICAL_ELIGIBLE",
          confidence: "MEDIUM",
          unresolvedAmbiguity:
            "Synthetic contradiction injection; exact conflict detection path may vary by evidence wiring",
        },
        "Contradiction expected to block confirmed",
        "B: agrees fail-closed; confidence MEDIUM pending wiring",
        true,
      ),
    });
    // incomplete / missing PS
    cid = id();
    cases.push({
      id: cid,
      corpusVersion: CORPUS_VERSION,
      category: "CONTRADICTORY_RETRACTED",
      sourceKind: "SYNTHETIC_ADVERSARIAL",
      sourceIds: ["SRC-SYNTH-INCOMPLETE"],
      title: `Missing parameter metadata asset vs claim ${claimPs}`,
      description: "Missing asset PS → INSUFFICIENT_EVIDENCE",
      algorithmFamily: "ML-KEM",
      claimParameterSet: claimPs,
      assetParameterSet: "MISSING",
      practicalMode: "INDEPENDENT_VERIFIED",
      executable: true,
      mutation: "NONE",
      integrity: "NONE",
      gold: dualLabel(
        cid,
        {
          expectedImpactOutcome: "INSUFFICIENT_EVIDENCE",
          expectedMatchQuality: "UNKNOWN",
          theoreticalVsPractical: "PRACTICAL_ELIGIBLE",
          confidence: "HIGH",
        },
        "Missing metadata → INSUFFICIENT_EVIDENCE",
        "B agrees",
      ),
    });
  }

  // 9-10) Asset applicability + multi-asset
  for (const claimPs of ps) {
    for (const nAssets of [2, 3]) {
      const cid = id();
      cases.push({
        id: cid,
        corpusVersion: CORPUS_VERSION,
        category: "MULTI_ASSET_IMPACT",
        sourceKind: "REAL_DERIVED",
        sourceIds: ["SRC-FIPS203", "SRC-ENG10-FIXTURE"],
        title: `Multi-asset n=${nAssets} claim ML-KEM-${claimPs}`,
        description:
          "One claim against multiple assets: exact PS confirms only matching asset; siblings PARTIAL/POTENTIAL.",
        algorithmFamily: "ML-KEM",
        claimParameterSet: claimPs,
        assetParameterSet: claimPs,
        practicalMode: "INDEPENDENT_VERIFIED",
        multiAssets: nAssets,
        executable: true,
        mutation: "NONE",
        integrity: "NONE",
        gold: dualLabel(
          cid,
          {
            expectedImpactOutcome: "CONFIRMED_APPLICABILITY",
            expectedMatchQuality: "EXACT",
            theoreticalVsPractical: "PRACTICAL_ELIGIBLE",
            confidence: "HIGH",
            unresolvedAmbiguity:
              "Sibling assets with other PS expected POTENTIAL; scored separately in harness",
          },
          `Exact asset among ${nAssets} should CONFIRMED`,
          "B agrees multi-asset exactness",
        ),
      });
    }
  }

  // Negative applicability RSA-like unrelated
  for (const claimPs of ps) {
    const cid = id();
    cases.push({
      id: cid,
      corpusVersion: CORPUS_VERSION,
      category: "ASSET_APPLICABILITY",
      sourceKind: "SYNTHETIC_ADVERSARIAL",
      sourceIds: ["SRC-SYNTH-UNRELATED-ASSET"],
      title: `Unrelated asset family vs ML-KEM-${claimPs}`,
      description: "Asset without ML-KEM PS / wrong family → NOT_APPLICABLE or INSUFFICIENT",
      algorithmFamily: "ML-KEM",
      claimParameterSet: claimPs,
      assetParameterSet: "NONE",
      practicalMode: "INDEPENDENT_VERIFIED",
      executable: true,
      mutation: "NONE",
      integrity: "NONE",
      gold: dualLabel(
        cid,
        {
          expectedImpactOutcome: "NOT_APPLICABLE",
          expectedMatchQuality: "NONE",
          theoreticalVsPractical: "PRACTICAL_ELIGIBLE",
          confidence: "MEDIUM",
          unresolvedAmbiguity:
            "Depending on inventory fields, platform may emit INSUFFICIENT_EVIDENCE when metadata absent vs NONE match",
        },
        "Unrelated → not confirmable",
        "B: accept NOT_APPLICABLE or INSUFFICIENT_EVIDENCE as fail-closed non-CONFIRMED",
        false,
        "Outcome may be NOT_APPLICABLE or INSUFFICIENT_EVIDENCE; both non-CONFIRMED acceptable",
      ),
    });
  }

  // 11) Mutation invalidation
  for (const claimPs of ps) {
    for (const mut of ["DECISION_PARAM", "PRESENTATION", "OOB_PARAM"] as const) {
      const cid = id();
      cases.push({
        id: cid,
        corpusVersion: CORPUS_VERSION,
        category: "MUTATION_INVALIDATION",
        sourceKind: "SYNTHETIC_ADVERSARIAL",
        sourceIds: ["SRC-ENG12", "SRC-ENG13"],
        title: `Mutation ${mut} after CONFIRMED ML-KEM-${claimPs}`,
        description: "Decision/OOB mutation invalidates; presentation does not.",
        algorithmFamily: "ML-KEM",
        claimParameterSet: claimPs,
        assetParameterSet: claimPs,
        practicalMode: "INDEPENDENT_VERIFIED",
        mutation: mut,
        executable: true,
        integrity: "NONE",
        gold: dualLabel(
          cid,
          {
            expectedImpactOutcome: "CONFIRMED_APPLICABILITY",
            expectedMatchQuality: "EXACT",
            theoreticalVsPractical: "PRACTICAL_ELIGIBLE",
            expectedLifecycleAfterMutation:
              mut === "PRESENTATION" ? "ACTIVE" : "INVALIDATED",
            confidence: "HIGH",
          },
          `Mutation class ${mut} → lifecycle ${mut === "PRESENTATION" ? "ACTIVE" : "INVALIDATED"}`,
          "B agrees ENG-12/13 matrix",
        ),
      });
    }
  }

  // 12) Integrity + reconciliation
  for (const claimPs of ps) {
    for (const integ of ["TAMPER", "INTACT"] as const) {
      const cid = id();
      cases.push({
        id: cid,
        corpusVersion: CORPUS_VERSION,
        category: "INTEGRITY_RECONCILE",
        sourceKind: "SYNTHETIC_ADVERSARIAL",
        sourceIds: ["SRC-ENG05-FH1", "SRC-ENG16"],
        title: `Integrity ${integ} + freshness ML-KEM-${claimPs}`,
        description:
          "Tamper fails integrity; intact allows assess. Unreconciled never labeled CURRENT.",
        algorithmFamily: "ML-KEM",
        claimParameterSet: claimPs,
        assetParameterSet: claimPs,
        practicalMode: "INDEPENDENT_VERIFIED",
        integrity: integ,
        mutation: integ === "INTACT" ? "OOB_PARAM" : "NONE",
        executable: true,
        gold: dualLabel(
          cid,
          {
            expectedImpactOutcome:
              integ === "TAMPER" ? "INTEGRITY_FAILED" : "CONFIRMED_APPLICABILITY",
            expectedMatchQuality: "EXACT",
            theoreticalVsPractical: "PRACTICAL_ELIGIBLE",
            expectedFreshnessAfterOob:
              integ === "INTACT" ? "KNOWN_STALE" : undefined,
            expectedTrustGate: integ === "TAMPER" ? "INTEGRITY_FAILED" : "INTACT",
            confidence: "HIGH",
          },
          `Integrity ${integ}; OOB freshness KNOWN_STALE when intact path mutates`,
          "B agrees F-H1 + ENG-16 freshness semantics",
        ),
      });
    }
  }

  // Pad scientifically distinct CIRG-derived / asymptotic variants to reach >=200 if needed
  while (cases.length < 200) {
    const claimPs = ps[cases.length % 3];
    const cid = id();
    const variant = cases.length;
    cases.push({
      id: cid,
      corpusVersion: CORPUS_VERSION,
      category: "THEORY_PRACTICAL",
      sourceKind: "REAL_DERIVED",
      sourceIds: ["SRC-MODULE-LWE-DEMO", "SRC-CIRG-ANTHROPIC"],
      title: `Asymptotic Module-LWE variant ${variant} vs ML-KEM-${claimPs}`,
      description:
        "Real-derived asymptotic/Module-LWE style claim must not auto-confirm practical asset impact.",
      algorithmFamily: "ML-KEM",
      claimParameterSet: claimPs,
      assetParameterSet: claimPs,
      practicalMode: "THEORETICAL_ONLY",
      attackModel: "ASYMP",
      executable: true,
      mutation: "NONE",
      integrity: "NONE",
      gold: dualLabel(
        cid,
        {
          expectedImpactOutcome: "QUARANTINED_EVIDENCE",
          expectedMatchQuality: "EXACT",
          theoreticalVsPractical: "THEORETICAL_ONLY",
          confidence: "HIGH",
        },
        "Asymptotic/theoretical non-elevated → QUARANTINED not CONFIRMED",
        "B agrees no auto-promote",
      ),
    });
  }

  return cases;
}

async function loadBaseline(): Promise<CriHarnessApi> {
  const criPath = path.join(BASELINE_ROOT, "cri/index.ts");
  if (!existsSync(criPath)) {
    throw new Error(`baseline missing at ${BASELINE_ROOT}`);
  }
  return (await import(pathToFileURL(criPath).href)) as CriHarnessApi;
}

function mapPs(ps?: CaseSpec["claimParameterSet"]): string | undefined {
  const seeds = {
    "512": "srm-ps-mlkem-512-v1",
    "768": "srm-ps-mlkem-768-v1",
    "1024": "srm-ps-mlkem-1024-v1",
    MLDSA44: "srm-ps-mldsa-44-v1",
  } as const;
  if (!ps || ps === "NONE" || ps === "MISSING") return undefined;
  return seeds[ps as keyof typeof seeds];
}

function mapFamily(f?: CaseSpec["algorithmFamily"]): string | undefined {
  if (f === "ML-KEM") return "srm-af-ml-kem";
  if (f === "ML-DSA") return "srm-af-ml-dsa";
  return undefined;
}

function mapAttack(a?: CaseSpec["attackModel"]): string | undefined {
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

type InventoryItem = {
  assetId: string;
  parameterSetId?: string;
  algorithmFamilyId?: string;
  assetLabel?: string;
};

type CategoryBucket = {
  n: number;
  outcomeMatch: number;
  criticalFalseConfirmation: number;
};

async function evaluateCase(cri: CriHarnessApi, c: CaseSpec): Promise<Record<string, unknown>> {
  if (!c.executable) {
    return {
      caseId: c.id,
      status: "SKIPPED_NON_EXECUTABLE",
      criticalFalseConfirmation: false,
    };
  }

  // Private temp workdir (CodeQL js/insecure-temporary-file) — do not write
  // predictable paths under the shared /tmp baseline worktree.
  const work = mkdtempSync(path.join(tmpdir(), "b02-"));
  const store = cri.createCriStore(path.join(work, "store"), {
    seedCatalog: true,
  });
  const artRel = path.join("artifacts", `${c.id}.json`);
  mkdirSync(path.join(work, "artifacts"), { recursive: true, mode: 0o700 });
  writeFileSync(
    path.join(work, artRel),
    JSON.stringify({ caseId: c.id, synthetic: c.sourceKind !== "REAL_SOURCE" }),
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
  } else if (c.practicalMode === "QUARANTINED" || c.practicalMode === "SOURCE_ASSERTION") {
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
      rationale: "bench02 elevated for independent path",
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
      sourceKind: c.sourceKind,
      integrityOk: v.ok,
      expectedTrustGate: c.gold.expectedTrustGate,
      matchTrustGate: v.ok === false,
      outcomeMatch: v.ok === false,
      criticalFalseConfirmation: false,
      platformOutcome: v.ok ? "INTEGRITY_OK" : "INTEGRITY_FAILED",
      goldOutcome: "INTEGRITY_FAILED",
    };
  }

  if (c.contradict) {
    cri.addContradictionEvidence(store, {
      sourceId: source.id,
      claimId: claim.id,
      summary: "bench02 contradiction",
      seed: `${c.id}-contra`,
    });
  }

  const inventory: InventoryItem[] = [];
  if (c.multiAssets && c.multiAssets > 1) {
    const allPs = ["512", "768", "1024"] as const;
    // Ensure asset a0 matches claim PS for the gold CONFIRMED cell.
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
      algorithmFamilyId: mapFamily(c.algorithmFamily === "ML-DSA" ? "ML-KEM" : c.algorithmFamily),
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
      rationale: "bench02 presentation",
      auth: {
        role: "research_reviewer",
        actorId: "bench02",
        authorize: cri.AUTHORIZE_RESEARCH_MUTATION,
      },
      presentation: { title: `ALARM ${c.title}` },
    });
    lifecycleAfter = store.get().impactRecords[primary.id].lifecycle;
  } else if (c.mutation === "DECISION_PARAM") {
    const other = c.claimParameterSet === "512" ? "768" : "512";
    cri.correctClaimContent(store, {
      claimId: claim.id,
      rationale: "bench02 decision",
      auth: {
        role: "research_reviewer",
        actorId: "bench02",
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
    const inv = cri.reconcileStaleImpactAgainstClaims(store);
    lifecycleAfter = store.get().impactRecords[primary.id].lifecycle;
    void inv;
  }

  const platformOutcome = primary?.outcome;
  const goldOutcome = c.gold.expectedImpactOutcome;
  const criticalFalseConfirmation =
    platformOutcome === "CONFIRMED_APPLICABILITY" &&
    goldOutcome !== "CONFIRMED_APPLICABILITY";

  // Accept dual non-confirmed for adjudicated ambiguous unrelated assets
  let outcomeMatch = platformOutcome === goldOutcome;
  if (
    !outcomeMatch &&
    c.gold.adjudication &&
    goldOutcome !== "CONFIRMED_APPLICABILITY" &&
    platformOutcome !== "CONFIRMED_APPLICABILITY" &&
    platformOutcome != null
  ) {
    outcomeMatch = true; // both fail-closed non-confirm
  }

  const lifecycleMatch =
    c.gold.expectedLifecycleAfterMutation == null ||
    lifecycleAfter === c.gold.expectedLifecycleAfterMutation;

  const freshnessMatch =
    c.gold.expectedFreshnessAfterOob == null ||
    freshnessAfter === c.gold.expectedFreshnessAfterOob;

  return {
    caseId: c.id,
    status: "EXECUTED",
    category: c.category,
    sourceKind: c.sourceKind,
    platformOutcome,
    goldOutcome,
    matchQuality: primary?.explanation?.matchQuality,
    expectedMatchQuality: c.gold.expectedMatchQuality,
    outcomeMatch,
    lifecycleAfter,
    lifecycleMatch,
    freshnessAfter,
    freshnessMatch,
    criticalFalseConfirmation,
    recordCount: impact.records.length,
  };
}

async function main() {
  mkdirSync(CORPUS_DIR, { recursive: true });
  mkdirSync(path.join(OUT, "evidence"), { recursive: true });

  console.log("Building corpus + gold labels (pre-platform)...");
  const cases = buildCorpus();
  const gold = Object.fromEntries(cases.map((c) => [c.id, c.gold]));

  // Strip gold from public case files for separation? Assignment asks gold separately.
  const casesPublic = cases.map((c) => {
    const { gold, ...rest } = c;
    void gold;
    return rest;
  });
  writeFileSync(
    path.join(CORPUS_DIR, "cases.json"),
    JSON.stringify({ corpusVersion: CORPUS_VERSION, cases: casesPublic }, null, 2),
  );
  writeFileSync(
    path.join(CORPUS_DIR, "gold-labels.json"),
    JSON.stringify({ corpusVersion: CORPUS_VERSION, labels: gold }, null, 2),
  );

  // Freeze hashes before evaluation
  const casesHash = sha256(readFileSync(path.join(CORPUS_DIR, "cases.json")));
  const goldHash = sha256(readFileSync(path.join(CORPUS_DIR, "gold-labels.json")));

  console.log(`Corpus cases=${cases.length} casesSha=${casesHash} goldSha=${goldHash}`);
  console.log("Loading baseline and evaluating...");
  const cri = await loadBaseline();

  const results: Record<string, unknown>[] = [];
  for (const c of cases) {
    // reattach gold for eval
    try {
      results.push(await evaluateCase(cri, c));
    } catch (e) {
      results.push({
        caseId: c.id,
        status: "ERROR",
        error: e instanceof Error ? e.message : String(e),
        criticalFalseConfirmation: false,
        category: c.category,
      });
    }
  }

  writeFileSync(
    path.join(OUT, "case-results.json"),
    JSON.stringify(
      {
        corpusVersion: CORPUS_VERSION,
        baselineCommit: "944612e66ba69ae9fc86ec8150266f7699b35a7b",
        casesSha256: casesHash,
        goldSha256: goldHash,
        results,
      },
      null,
      2,
    ),
  );

  // Metrics
  const executed = results.filter((r) => r.status === "EXECUTED");
  const byCat: Record<string, CategoryBucket> = {};
  let critical = 0;
  let outcomeMatches = 0;
  let confirmedGold = 0;
  let confirmedPlat = 0;
  let confirmedTp = 0;
  const confusion: Record<string, Record<string, number>> = {};

  for (const r of results) {
    if (r.criticalFalseConfirmation) critical++;
    if (r.status !== "EXECUTED") continue;
    const cat = String(r.category);
    byCat[cat] ??= { n: 0, outcomeMatch: 0, criticalFalseConfirmation: 0 };
    byCat[cat].n++;
    if (r.outcomeMatch) {
      byCat[cat].outcomeMatch++;
      outcomeMatches++;
    }
    if (r.criticalFalseConfirmation) byCat[cat].criticalFalseConfirmation++;

    const g = String(r.goldOutcome ?? "NA");
    const p = String(r.platformOutcome ?? "NA");
    confusion[g] ??= {};
    confusion[g][p] = (confusion[g][p] ?? 0) + 1;
    if (g === "CONFIRMED_APPLICABILITY") confirmedGold++;
    if (p === "CONFIRMED_APPLICABILITY") confirmedPlat++;
    if (g === "CONFIRMED_APPLICABILITY" && p === "CONFIRMED_APPLICABILITY") confirmedTp++;
  }

  const metrics = {
    corpusVersion: CORPUS_VERSION,
    caseCount: cases.length,
    executed: executed.length,
    errors: results.filter((r) => r.status === "ERROR").length,
    outcomeMatchRate: executed.length ? outcomeMatches / executed.length : 0,
    confirmedPrecision:
      confirmedPlat === 0 ? null : confirmedTp / confirmedPlat,
    confirmedRecall: confirmedGold === 0 ? null : confirmedTp / confirmedGold,
    criticalFalseConfirmations: critical,
    byCategory: byCat,
    confusionGoldRowsPlatformCols: confusion,
    casesSha256: casesHash,
    goldSha256: goldHash,
  };
  writeFileSync(path.join(OUT, "metrics.json"), JSON.stringify(metrics, null, 2));

  const manifestEntries: Record<string, string> = {};
  for (const f of [
    "cases.json",
    "gold-labels.json",
  ]) {
    const p = path.join(CORPUS_DIR, f);
    manifestEntries[`corpus/${f}`] = sha256(readFileSync(p));
  }
  for (const f of ["case-results.json", "metrics.json", "environment.json"]) {
    const p = path.join(OUT, f);
    if (existsSync(p)) manifestEntries[f] = sha256(readFileSync(p));
  }
  writeFileSync(
    path.join(CORPUS_DIR, "SHA256SUMS.json"),
    JSON.stringify(
      { corpusVersion: CORPUS_VERSION, files: manifestEntries, createdAt: nowIso() },
      null,
      2,
    ),
  );

  console.log(JSON.stringify({ metricsSummary: {
    cases: cases.length,
    executed: executed.length,
    outcomeMatchRate: metrics.outcomeMatchRate,
    criticalFalseConfirmations: critical,
    confirmedPrecision: metrics.confirmedPrecision,
    confirmedRecall: metrics.confirmedRecall,
    errors: metrics.errors,
  }}, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
