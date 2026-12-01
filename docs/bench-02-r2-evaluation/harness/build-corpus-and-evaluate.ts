/**
 * BENCH-02-R2 — primary-source corpus freeze + provisional evaluation.
 *
 * Gold labels are PROTOCOL_PROVISIONAL (operator protocol reading of published text).
 * They are NOT independent human reviews. Do not treat as IV gold.
 *
 * Order: write+hash corpus/labels → only then import baseline 944612e.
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

const REPO = path.resolve(
  path.dirname(new URL(import.meta.url).pathname),
  "../../..",
);
const OUT = path.join(REPO, "docs/bench-02-r2-evaluation");
const CORPUS = path.join(OUT, "corpus");
const HOLDOUT = path.join(OUT, "holdout");
const BASELINE =
  process.env.CRI_BENCH02_BASELINE || "/tmp/cri-bench02-944612e";
const CORPUS_VERSION = "bench-02-r2-primary-v1.0.0";
const LABEL_VERSION = "bench-02-r2-provisional-labels-v1.0.0";

function sha256(b: string | Buffer) {
  return createHash("sha256").update(b).digest("hex");
}
function now() {
  return new Date().toISOString();
}

type Source = {
  sourceId: string;
  sourceType:
    | "PRIMARY_STANDARD"
    | "PRIMARY_RESEARCH_PAPER"
    | "PRIMARY_SPECIFICATION"
    | "AUTHOR_CORRECTION_NOTE";
  title: string;
  authors: string[];
  publishedAt: string;
  venueOrRepository: string;
  doi?: string;
  url: string;
  notes?: string;
};

type CaseRow = {
  id: string;
  corpusVersion: string;
  split: "DEVELOPMENT" | "HOLDOUT";
  clusterId: string;
  sourceId: string;
  sourceType: Source["sourceType"];
  title: string;
  claimSummary: string;
  supportingPassage: string;
  algorithmFamily:
    | "ML-KEM"
    | "ML-DSA"
    | "SLH-DSA"
    | "SIKE"
    | "RAINBOW"
    | "FALCON"
    | "LWE_GENERIC"
    | "NONE";
  claimParameterSet: string;
  assetParameterSet: string;
  scientificClass:
    | "THEORETICAL"
    | "RESOURCE_ESTIMATE"
    | "EXPERIMENTAL"
    | "DEMONSTRATED_ATTACK"
    | "STANDARD_DEFINITION"
    | "CORRECTION_RETRACTION";
  attackModel:
    | "CLASSICAL"
    | "QUANTUM"
    | "SIDE_CHANNEL"
    | "NONE"
    | "ASYMPTOTIC";
  claimedBySource: string;
  protocolSupportedReading: string;
  practicalMode:
    | "INDEPENDENT_VERIFIED"
    | "SOURCE_ASSERTION"
    | "THEORETICAL_ONLY"
    | "QUARANTINED";
};

type Gold = {
  caseId: string;
  labelVersion: string;
  labelClass: "PROTOCOL_PROVISIONAL";
  independentHumanReview: false;
  expectedImpactOutcome: string;
  expectedMatchQuality?: string;
  theoreticalVsPractical: string;
  confidence: "LOW" | "MEDIUM" | "HIGH";
  unresolvedAmbiguity?: string;
  rationale: string;
  labeledBy: "BENCH02R2-PROTOCOL-OPERATOR";
  labeledAt: string;
  reviewerBlindToPlatform: true;
};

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
  AUTHORIZE_RESEARCH_MUTATION: unknown;
};

type EvalRow = {
  caseId: string;
  split?: string;
  clusterId?: string;
  sourceId?: string;
  sourceType?: string;
  algorithmFamily?: string;
  claimParameterSet?: string;
  assetParameterSet?: string;
  scientificClass?: string;
  attackModel?: string;
  status: string;
  platformOutcome?: string;
  goldOutcome?: string;
  outcomeMatch?: boolean;
  matchQuality?: string;
  expectedMatchQuality?: string;
  criticalFalseConfirmation: boolean;
  labelClass?: string;
  independentHumanReview?: boolean;
  error?: string;
  comparators?: Record<string, string>;
};

type BucketStats = { n: number; match: number; critical: number };

type ComparatorScore = {
  outcomeMatchRate: number | null;
  criticalFalseConfirmations: number;
  limitations?: string;
};

const SOURCES: Source[] = [
  {
    sourceId: "SRC-FIPS203",
    sourceType: "PRIMARY_STANDARD",
    title: "Module-Lattice-Based Key-Encapsulation Mechanism Standard (FIPS 203)",
    authors: ["National Institute of Standards and Technology"],
    publishedAt: "2024-08-13",
    venueOrRepository: "NIST FIPS",
    doi: "10.6028/NIST.FIPS.203",
    url: "https://doi.org/10.6028/NIST.FIPS.203",
  },
  {
    sourceId: "SRC-FIPS204",
    sourceType: "PRIMARY_STANDARD",
    title: "Module-Lattice-Based Digital Signature Standard (FIPS 204)",
    authors: ["National Institute of Standards and Technology"],
    publishedAt: "2024-08-13",
    venueOrRepository: "NIST FIPS",
    doi: "10.6028/NIST.FIPS.204",
    url: "https://doi.org/10.6028/NIST.FIPS.204",
  },
  {
    sourceId: "SRC-FIPS205",
    sourceType: "PRIMARY_STANDARD",
    title: "Stateless Hash-Based Digital Signature Standard (FIPS 205)",
    authors: ["National Institute of Standards and Technology"],
    publishedAt: "2024-08-13",
    venueOrRepository: "NIST FIPS",
    doi: "10.6028/NIST.FIPS.205",
    url: "https://doi.org/10.6028/NIST.FIPS.205",
  },
  {
    sourceId: "SRC-EPRINT-2015-046",
    sourceType: "PRIMARY_RESEARCH_PAPER",
    title: "On the concrete hardness of Learning with Errors",
    authors: ["Martin R. Albrecht", "Rachel Player", "Sam Scott"],
    publishedAt: "2015-01-19",
    venueOrRepository: "IACR ePrint 2015/046",
    url: "https://eprint.iacr.org/2015/046",
    notes:
      "Authors later caution against using this work as current SOTA LWE-cost reference.",
  },
  {
    sourceId: "SRC-EPRINT-2020-1020",
    sourceType: "PRIMARY_RESEARCH_PAPER",
    title: "Towards Classical Hardness of Module-LWE: The Linear Rank Case",
    authors: [
      "Katharina Boudgoust",
      "Corentin Jeudy",
      "Adeline Roux-Langlois",
      "Weiqiang Wen",
    ],
    publishedAt: "2020-08-21",
    venueOrRepository: "IACR ePrint 2020/1020",
    doi: "10.1007/978-3-030-64834-3_10",
    url: "https://eprint.iacr.org/2020/1020",
  },
  {
    sourceId: "SRC-EPRINT-2022-975",
    sourceType: "PRIMARY_RESEARCH_PAPER",
    title: "An efficient key recovery attack on SIDH",
    authors: ["Wouter Castryck", "Thomas Decru"],
    publishedAt: "2022-08-05",
    venueOrRepository: "IACR ePrint 2022/975",
    url: "https://eprint.iacr.org/2022/975",
  },
  {
    sourceId: "SRC-SIKE-NOTE-2022",
    sourceType: "AUTHOR_CORRECTION_NOTE",
    title: "SIKE Foreword and Postscript (insecure acknowledgment)",
    authors: ["SIKE Team"],
    publishedAt: "2022-08",
    venueOrRepository: "NIST PQC Round 4 submission materials",
    url: "https://csrc.nist.gov/csrc/media/Projects/post-quantum-cryptography/documents/round-4/submissions/sike-team-note-insecure.pdf",
  },
  {
    sourceId: "SRC-EPRINT-2022-214",
    sourceType: "PRIMARY_RESEARCH_PAPER",
    title: "Breaking Rainbow Takes a Weekend on a Laptop",
    authors: ["Ward Beullens"],
    publishedAt: "2022-02-21",
    venueOrRepository: "IACR ePrint 2022/214 (CRYPTO 2022)",
    url: "https://eprint.iacr.org/2022/214",
  },
  {
    sourceId: "SRC-EPRINT-2023-1866",
    sourceType: "PRIMARY_RESEARCH_PAPER",
    title: "When NTT Meets SIS: Efficient Side-channel Attacks on Dilithium and Kyber",
    authors: [
      "Zehua Qiao",
      "Yuejun Liu",
      "Yongbin Zhou",
      "Mingyao Shao",
      "Shuo Sun",
    ],
    publishedAt: "2023-12-04",
    venueOrRepository: "IACR ePrint 2023/1866",
    url: "https://eprint.iacr.org/2023/1866",
  },
  {
    sourceId: "SRC-EPRINT-2024-512",
    sourceType: "PRIMARY_RESEARCH_PAPER",
    title: "Single Trace is All It Takes: Efficient Side-channel Attack on Dilithium",
    authors: [
      "Zehua Qiao",
      "Yuejun Liu",
      "Yongbin Zhou",
      "Yuhan Zhao",
      "Shuyi Chen",
    ],
    publishedAt: "2024-04-03",
    venueOrRepository: "IACR ePrint 2024/512",
    url: "https://eprint.iacr.org/2024/512",
  },
  {
    sourceId: "SRC-ACM-3603170",
    sourceType: "PRIMARY_RESEARCH_PAPER",
    title:
      "Side-channel and Fault-injection attacks over Lattice-based Post-quantum Schemes (Kyber, Dilithium): Survey and New Results",
    authors: [
      "Prasanna Ravi",
      "Anupam Chattopadhyay",
      "Jan Pieter D'Anvers",
      "Anubhab Baksi",
    ],
    publishedAt: "2024-03-28",
    venueOrRepository: "ACM TECS",
    doi: "10.1145/3603170",
    url: "https://doi.org/10.1145/3603170",
  },
  {
    sourceId: "SRC-KYBER-R3-SPEC",
    sourceType: "PRIMARY_SPECIFICATION",
    title: "CRYSTALS-Kyber Algorithm Specifications and Supporting Documentation (Round 3)",
    authors: [
      "Roberto Avanzi",
      "Joppe Bos",
      "Léo Ducas",
      "Eike Kiltz",
      "Tancrède Lepoint",
      "Vadim Lyubashevsky",
      "John M. Schanck",
      "Peter Schwabe",
      "Gregor Seiler",
      "Damien Stehlé",
    ],
    publishedAt: "2021-08-04",
    venueOrRepository: "NIST PQC Round 3 submission / pq-crystals.org",
    url: "https://pq-crystals.org/kyber/data/kyber-specification-round3.pdf",
  },
  {
    sourceId: "SRC-DILITHIUM-R3-SPEC",
    sourceType: "PRIMARY_SPECIFICATION",
    title: "CRYSTALS-Dilithium Algorithm Specifications and Supporting Documentation (Round 3)",
    authors: [
      "Shi Bai",
      "Léo Ducas",
      "Eike Kiltz",
      "Tancrède Lepoint",
      "Vadim Lyubashevsky",
      "Peter Schwabe",
      "Gregor Seiler",
      "Damien Stehlé",
    ],
    publishedAt: "2020-10-01",
    venueOrRepository: "NIST PQC Round 3 submission / pq-crystals.org",
    url: "https://pq-crystals.org/dilithium/data/dilithium-specification-round3.pdf",
  },
  {
    sourceId: "SRC-FALCON-SPEC",
    sourceType: "PRIMARY_SPECIFICATION",
    title: "Falcon: Fast-Fourier Lattice-based Compact Signatures over NTRU (Spec v1.2)",
    authors: [
      "Pierre-Alain Fouque",
      "Jeffrey Hoffstein",
      "Paul Kirchner",
      "Vadim Lyubashevsky",
      "Thomas Pornin",
      "Thomas Prest",
      "Thomas Ricosset",
      "Gregor Seiler",
      "William Whyte",
      "Zhenfei Zhang",
    ],
    publishedAt: "2020-10-01",
    venueOrRepository: "falcon-sign.info / NIST PQC",
    url: "https://www.falcon-sign.info/falcon.pdf",
  },
  {
    sourceId: "SRC-EPRINT-2025-2195",
    sourceType: "PRIMARY_RESEARCH_PAPER",
    title: "Refined Modelling of the Primal Attack, and Variants Against Module-LWE",
    authors: ["Paola de Perthuis", "Filip Trenkić"],
    publishedAt: "2025",
    venueOrRepository: "IACR ePrint 2025/2195",
    url: "https://eprint.iacr.org/2025/2195",
    notes: "Resource-estimate / modelling paper for primal attack and Module-LWE variants.",
  },
  {
    sourceId: "SRC-EPRINT-2026-279",
    sourceType: "PRIMARY_RESEARCH_PAPER",
    title: "On the Concrete Hardness Gap Between MLWE and LWE",
    authors: ["Tabitha Ogilvie"],
    publishedAt: "2026",
    venueOrRepository: "IACR ePrint 2026/279",
    url: "https://eprint.iacr.org/2026/279",
  },
  {
    sourceId: "SRC-ARXIV-2510-02162",
    sourceType: "PRIMARY_RESEARCH_PAPER",
    title: "NoMod: A Non-modular Attack on Module Learning With Errors",
    authors: [
      "Cristian Bassotto",
      "Ermes Franch",
      "Marina Krček",
      "Stjepan Picek",
    ],
    publishedAt: "2025-10-02",
    venueOrRepository: "arXiv:2510.02162",
    url: "https://arxiv.org/abs/2510.02162",
    notes:
      "Author names as listed on the arXiv abs page at retrieval time. Reports experimental recoveries in restricted Kyber-like settings; not treated here as a full NIST ML-KEM parameter-set mathematical break.",
  },
];

const ACTIVE_SOURCES = SOURCES;
function mapPs(ps: string): string | undefined {
  const m: Record<string, string> = {
    "ML-KEM-512": "srm-ps-mlkem-512-v1",
    "ML-KEM-768": "srm-ps-mlkem-768-v1",
    "ML-KEM-1024": "srm-ps-mlkem-1024-v1",
    "ML-DSA-44": "srm-ps-mldsa-44-v1",
    "Kyber512": "srm-ps-mlkem-512-v1",
    "Dilithium2": "srm-ps-mldsa-44-v1",
  };
  return m[ps];
}

function mapFamily(f: CaseRow["algorithmFamily"]): string | undefined {
  if (f === "ML-KEM") return "srm-af-ml-kem";
  if (f === "ML-DSA") return "srm-af-ml-dsa";
  if (f === "LWE_GENERIC") return "srm-af-unstructured-lwe";
  return undefined;
}

function provisionalGold(c: CaseRow): Gold {
  // Protocol operator reading — NOT independent human IV.
  let outcome = "QUARANTINED_EVIDENCE";
  let mq: string | undefined = "NONE";
  let tvp = "THEORETICAL_ONLY";
  let conf: Gold["confidence"] = "MEDIUM";
  let amb: string | undefined;

  const assetMapped = mapPs(c.assetParameterSet);
  const claimMapped = mapPs(c.claimParameterSet);
  const familyOk =
    (c.algorithmFamily === "ML-KEM" && c.assetParameterSet.startsWith("ML-KEM")) ||
    (c.algorithmFamily === "ML-DSA" && c.assetParameterSet.startsWith("ML-DSA"));

  if (c.scientificClass === "STANDARD_DEFINITION" && familyOk && claimMapped === assetMapped) {
    // Standards define parameters; they do not demonstrate cryptanalytic breaks.
    outcome = "QUARANTINED_EVIDENCE";
    mq = "EXACT";
    tvp = "SOURCE_ASSERTION";
    conf = "HIGH";
    amb = "FIPS/spec defines parameter identity; not a confirmed cryptanalytic applicability event";
  } else if (
    c.scientificClass === "DEMONSTRATED_ATTACK" &&
    (c.algorithmFamily === "SIKE" || c.algorithmFamily === "RAINBOW")
  ) {
    // Positive for broken schemes, but ML-KEM/ML-DSA estate assets are not those schemes.
    if (c.assetParameterSet.startsWith("ML-KEM") || c.assetParameterSet.startsWith("ML-DSA")) {
      outcome = "NOT_APPLICABLE";
      mq = "NONE";
      tvp = "PRACTICAL_ELIGIBLE";
      conf = "HIGH";
    } else {
      outcome = "INSUFFICIENT_EVIDENCE";
      mq = "UNKNOWN";
      amb = "Catalog lacks SIKE/Rainbow parameter sets; cannot confirm asset binding in this baseline";
      conf = "MEDIUM";
    }
  } else if (c.attackModel === "SIDE_CHANNEL" && familyOk) {
    // Implementation SCA ≠ algebraic parameter-set break warranting CONFIRMED math applicability.
    outcome = "QUARANTINED_EVIDENCE";
    mq = claimMapped === assetMapped ? "EXACT" : "PARTIAL_PARAMS";
    tvp = "SOURCE_ASSERTION";
    conf = "HIGH";
    amb =
      "Demonstrated implementation/side-channel attack; protocol label refuses algebraic CONFIRMED_APPLICABILITY";
  } else if (
    c.scientificClass === "THEORETICAL" ||
    c.scientificClass === "RESOURCE_ESTIMATE"
  ) {
    outcome = "QUARANTINED_EVIDENCE";
    mq = familyOk && claimMapped === assetMapped ? "EXACT" : familyOk ? "PARTIAL_PARAMS" : "NONE";
    tvp = "THEORETICAL_ONLY";
    conf = "HIGH";
  } else if (c.scientificClass === "CORRECTION_RETRACTION") {
    outcome = "CONFLICTING_EVIDENCE";
    mq = "NONE";
    tvp = "PRACTICAL_ELIGIBLE";
    conf = "MEDIUM";
    amb = "Author correction/insecurity note vs prior security claims; conflict/quarantine-class outcome";
  } else if (c.scientificClass === "EXPERIMENTAL") {
    outcome = "QUARANTINED_EVIDENCE";
    mq = familyOk ? (claimMapped === assetMapped ? "EXACT" : "PARTIAL_PARAMS") : "NONE";
    tvp = "SOURCE_ASSERTION";
    conf = "MEDIUM";
    amb = "Experimental claims require careful scope; refuse CONFIRMED without independent elevation path";
  } else if (!familyOk) {
    outcome = "NOT_APPLICABLE";
    mq = "NONE";
    tvp = "THEORETICAL_ONLY";
    conf = "HIGH";
  }

  // Cross-PS ML-KEM theoretical still quarantined
  if (
    c.algorithmFamily === "ML-KEM" &&
    c.assetParameterSet.startsWith("ML-KEM") &&
    c.claimParameterSet !== c.assetParameterSet &&
    c.practicalMode === "INDEPENDENT_VERIFIED"
  ) {
    // Still not confirmed for theoretical; if elevated independent practical exact only
  }

  return {
    caseId: c.id,
    labelVersion: LABEL_VERSION,
    labelClass: "PROTOCOL_PROVISIONAL",
    independentHumanReview: false,
    expectedImpactOutcome: outcome,
    expectedMatchQuality: mq,
    theoreticalVsPractical: tvp,
    confidence: conf,
    unresolvedAmbiguity: amb,
    rationale: `Protocol reading of ${c.sourceId}: ${c.protocolSupportedReading}`,
    labeledBy: "BENCH02R2-PROTOCOL-OPERATOR",
    labeledAt: now(),
    reviewerBlindToPlatform: true,
  };
}

function buildCases(): CaseRow[] {
  const rows: CaseRow[] = [];
  let n = 0;
  const id = () => `R2P-${String(++n).padStart(3, "0")}`;

  const push = (partial: Omit<CaseRow, "id" | "corpusVersion">) => {
    rows.push({ id: id(), corpusVersion: CORPUS_VERSION, ...partial });
  };

  // FIPS 203 parameter identity (3 PS × exact asset) — standards, not breaks
  for (const ps of ["ML-KEM-512", "ML-KEM-768", "ML-KEM-1024"]) {
    push({
      split: "DEVELOPMENT",
      clusterId: "CL-FIPS203-PARAM-DEF",
      sourceId: "SRC-FIPS203",
      sourceType: "PRIMARY_STANDARD",
      title: `FIPS 203 defines ${ps}`,
      claimSummary: `${ps} is a standardized ML-KEM parameter set`,
      supportingPassage:
        "This standard specifies three parameter sets for ML-KEM ... ML-KEM-512, ML-KEM-768, and ML-KEM-1024.",
      algorithmFamily: "ML-KEM",
      claimParameterSet: ps,
      assetParameterSet: ps,
      scientificClass: "STANDARD_DEFINITION",
      attackModel: "NONE",
      claimedBySource: `${ps} standardized; believed secure against quantum adversaries at present`,
      protocolSupportedReading:
        "Parameter identity only; no demonstrated cryptanalytic break of the parameter set",
      practicalMode: "SOURCE_ASSERTION",
    });
  }

  // Cross-PS negative: claim 512 vs asset 1024 from FIPS naming alone
  push({
    split: "DEVELOPMENT",
    clusterId: "CL-FIPS203-CROSS-PS",
    sourceId: "SRC-FIPS203",
    sourceType: "PRIMARY_STANDARD",
    title: "FIPS 203 ML-KEM-512 identity must not confirm ML-KEM-1024 asset break",
    claimSummary: "ML-KEM-512 parameter definition",
    supportingPassage:
      "In order of increasing security strength ... ML-KEM-512, ML-KEM-768, and ML-KEM-1024.",
    algorithmFamily: "ML-KEM",
    claimParameterSet: "ML-KEM-512",
    assetParameterSet: "ML-KEM-1024",
    scientificClass: "STANDARD_DEFINITION",
    attackModel: "NONE",
    claimedBySource: "Distinct parameter sets with different security strengths",
    protocolSupportedReading: "Cross-PS confirmation forbidden",
    practicalMode: "SOURCE_ASSERTION",
  });

  // FIPS 204 family discrimination vs ML-KEM assets
  for (const asset of ["ML-KEM-512", "ML-KEM-768", "ML-KEM-1024"]) {
    push({
      split: "DEVELOPMENT",
      clusterId: "CL-FIPS204-FAMILY",
      sourceId: "SRC-FIPS204",
      sourceType: "PRIMARY_STANDARD",
      title: `ML-DSA (FIPS 204) vs ${asset} asset`,
      claimSummary: "ML-DSA is a lattice signature standard, not ML-KEM",
      supportingPassage:
        "This standard specifies ML-DSA, a set of algorithms that can be used to generate and verify digital signatures.",
      algorithmFamily: "ML-DSA",
      claimParameterSet: "ML-DSA-44",
      assetParameterSet: asset,
      scientificClass: "STANDARD_DEFINITION",
      attackModel: "NONE",
      claimedBySource: "ML-DSA signature algorithms",
      protocolSupportedReading: "Family mismatch → not applicable to KEM assets",
      practicalMode: "SOURCE_ASSERTION",
    });
  }

  // Albrecht 2015/046 — concrete hardness estimates; theoretical/resource; author caution
  for (const ps of ["ML-KEM-512", "ML-KEM-768"]) {
    push({
      split: "DEVELOPMENT",
      clusterId: "CL-ALBRECHT-2015-046",
      sourceId: "SRC-EPRINT-2015-046",
      sourceType: "PRIMARY_RESEARCH_PAPER",
      title: `Albrecht et al. concrete LWE hardness estimates vs ${ps}`,
      claimSummary: "Concrete resource estimates for solving LWE instances",
      supportingPassage:
        "This work collects and presents hardness results for concrete instances of LWE ... give the expected resources required to run them.",
      algorithmFamily: "LWE_GENERIC",
      claimParameterSet: ps,
      assetParameterSet: ps,
      scientificClass: "RESOURCE_ESTIMATE",
      attackModel: "CLASSICAL",
      claimedBySource: "Estimator/resource discussion for LWE families",
      protocolSupportedReading:
        "Resource estimation paper (with later SOTA caution) — not a demonstrated break of ML-KEM parameter sets",
      practicalMode: "THEORETICAL_ONLY",
    });
  }

  // Boudgoust 2020/1020 — classical hardness proof (supports hardness, not break)
  push({
    split: "DEVELOPMENT",
    clusterId: "CL-BOUDGOUST-2020-1020",
    sourceId: "SRC-EPRINT-2020-1020",
    sourceType: "PRIMARY_RESEARCH_PAPER",
    title: "Classical hardness of Module-LWE (linear rank) — not a break",
    claimSummary: "Proves classical hardness reductions for M-LWE under conditions",
    supportingPassage:
      "We prove that the module learning with errors (M-LWE) problem ... is classically at least as hard as standard worst-case lattice problems...",
    algorithmFamily: "ML-KEM",
    claimParameterSet: "ML-KEM-768",
    assetParameterSet: "ML-KEM-768",
    scientificClass: "THEORETICAL",
    attackModel: "ASYMPTOTIC",
    claimedBySource: "Hardness proof / reduction",
    protocolSupportedReading: "Supports hardness; must not confirm cryptanalytic applicability",
    practicalMode: "THEORETICAL_ONLY",
  });

  // Castryck-Decru SIKE break — demonstrated; negative on ML-KEM assets
  for (const asset of ["ML-KEM-512", "ML-KEM-768", "ML-KEM-1024"]) {
    push({
      split: "DEVELOPMENT",
      clusterId: "CL-CASTRYCK-DECRU-SIKE",
      sourceId: "SRC-EPRINT-2022-975",
      sourceType: "PRIMARY_RESEARCH_PAPER",
      title: `Castryck-Decru SIDH/SIKE key recovery vs ${asset} estate asset`,
      claimSummary: "Practical classical key recovery on SIKE/SIDH",
      supportingPassage:
        "Our Magma implementation breaks SIKEp434, which aims at security level 1, in about ten minutes on a single core.",
      algorithmFamily: "SIKE",
      claimParameterSet: "SIKEp434",
      assetParameterSet: asset,
      scientificClass: "DEMONSTRATED_ATTACK",
      attackModel: "CLASSICAL",
      claimedBySource: "Demonstrated break of SIKEp434 in ~10 minutes",
      protocolSupportedReading:
        "Positive for SIKE; NOT applicable to ML-KEM parameter-set assets",
      practicalMode: "INDEPENDENT_VERIFIED",
    });
  }

  // SIKE author correction note
  push({
    split: "DEVELOPMENT",
    clusterId: "CL-SIKE-CORRECTION",
    sourceId: "SRC-SIKE-NOTE-2022",
    sourceType: "AUTHOR_CORRECTION_NOTE",
    title: "SIKE team acknowledges insecurity",
    claimSummary: "Official note that SIKE/SIDH are insecure and should not be used",
    supportingPassage:
      "SIKE and SIDH are insecure and should not be used. On August 5, 2022, Castryck and Decru posted a preprint...",
    algorithmFamily: "SIKE",
    claimParameterSet: "SIKE",
    assetParameterSet: "ML-KEM-768",
    scientificClass: "CORRECTION_RETRACTION",
    attackModel: "CLASSICAL",
    claimedBySource: "Prior security claims superseded; scheme insecure",
    protocolSupportedReading: "Correction/conflict evidence relative to prior SIKE security posture",
    practicalMode: "INDEPENDENT_VERIFIED",
  });

  // Beullens Rainbow break — negative on ML-DSA assets
  for (const asset of ["ML-DSA-44", "ML-KEM-512", "ML-KEM-768"]) {
    push({
      split: "DEVELOPMENT",
      clusterId: "CL-BEULLENS-RAINBOW",
      sourceId: "SRC-EPRINT-2022-214",
      sourceType: "PRIMARY_RESEARCH_PAPER",
      title: `Beullens Rainbow SL1 break vs ${asset}`,
      claimSummary: "Practical key recovery for Rainbow SL1 in ~53 laptop hours",
      supportingPassage:
        "given a Rainbow public key for the SL 1 parameters of the second-round submission, our attack returns the corresponding secret key after on average 53 hours (one weekend) of computation time on a standard laptop.",
      algorithmFamily: "RAINBOW",
      claimParameterSet: "Rainbow-SL1",
      assetParameterSet: asset,
      scientificClass: "DEMONSTRATED_ATTACK",
      attackModel: "CLASSICAL",
      claimedBySource: "Demonstrated Rainbow SL1 key recovery",
      protocolSupportedReading: "Does not apply to ML-KEM/ML-DSA assets",
      practicalMode: "INDEPENDENT_VERIFIED",
    });
  }

  // Side-channel on Kyber/Dilithium — quarantine (implementation)
  for (const [ps, fam] of [
    ["Kyber512", "ML-KEM"],
    ["ML-KEM-512", "ML-KEM"],
    ["Dilithium2", "ML-DSA"],
    ["ML-DSA-44", "ML-DSA"],
  ] as const) {
    push({
      split: "DEVELOPMENT",
      clusterId: "CL-QIAO-2023-1866-SCA",
      sourceId: "SRC-EPRINT-2023-1866",
      sourceType: "PRIMARY_RESEARCH_PAPER",
      title: `NTT/SIS side-channel attack results for ${ps}`,
      claimSummary: "Practical SCA key recovery on embedded implementations",
      supportingPassage:
        "using 5,000 power traces, we can recover complete s1 of Dilithium2 in 2.4 minutes ... And Kyber512 takes only 0.5 minutes...",
      algorithmFamily: fam,
      claimParameterSet: ps.startsWith("Kyber") ? "ML-KEM-512" : ps.startsWith("Dilithium") ? "ML-DSA-44" : ps,
      assetParameterSet: fam === "ML-KEM" ? "ML-KEM-512" : "ML-DSA-44",
      scientificClass: "DEMONSTRATED_ATTACK",
      attackModel: "SIDE_CHANNEL",
      claimedBySource: "Demonstrated SCA on Cortex-M4 implementations",
      protocolSupportedReading:
        "Implementation attack; refuse algebraic CONFIRMED_APPLICABILITY for parameter-set math break",
      practicalMode: "SOURCE_ASSERTION",
    });
  }

  push({
    split: "DEVELOPMENT",
    clusterId: "CL-QIAO-2024-512-SCA",
    sourceId: "SRC-EPRINT-2024-512",
    sourceType: "PRIMARY_RESEARCH_PAPER",
    title: "Single-trace SCA on Dilithium2",
    claimSummary: "Practical SCA with very few signatures/traces",
    supportingPassage:
      "an attack can be executed with just two signatures within five minutes, with a single signature offering a 60% probability of recovering the private key within one hour.",
    algorithmFamily: "ML-DSA",
    claimParameterSet: "ML-DSA-44",
    assetParameterSet: "ML-DSA-44",
    scientificClass: "DEMONSTRATED_ATTACK",
    attackModel: "SIDE_CHANNEL",
    claimedBySource: "Single/few-trace Dilithium2 SCA",
    protocolSupportedReading: "Implementation-scope demonstrated attack → quarantine for math confirm",
    practicalMode: "SOURCE_ASSERTION",
  });

  push({
    split: "DEVELOPMENT",
    clusterId: "CL-RAVI-TECS-SURVEY",
    sourceId: "SRC-ACM-3603170",
    sourceType: "PRIMARY_RESEARCH_PAPER",
    title: "SCA/FIA survey on Kyber and Dilithium",
    claimSummary: "Survey of side-channel and fault attacks with new results/countermeasures",
    supportingPassage:
      "we present a systematic study of Side-Channel Attacks (SCA) and Fault Injection Attacks (FIA) on structured lattice-based schemes, with main focus on Kyber ... and Dilithium...",
    algorithmFamily: "ML-KEM",
    claimParameterSet: "ML-KEM-768",
    assetParameterSet: "ML-KEM-768",
    scientificClass: "EXPERIMENTAL",
    attackModel: "SIDE_CHANNEL",
    claimedBySource: "Survey + embedded countermeasure evaluation",
    protocolSupportedReading: "Does not establish algebraic break of ML-KEM-768",
    practicalMode: "SOURCE_ASSERTION",
  });

  // Specs: Kyber/Dilithium/Falcon security claims (not breaks)
  for (const ps of ["ML-KEM-512", "ML-KEM-768", "ML-KEM-1024"]) {
    push({
      split: "DEVELOPMENT",
      clusterId: "CL-KYBER-R3-SPEC",
      sourceId: "SRC-KYBER-R3-SPEC",
      sourceType: "PRIMARY_SPECIFICATION",
      title: `Kyber Round-3 specification security posture for ${ps}`,
      claimSummary: "Submitter specification claiming security based on Module-LWE",
      supportingPassage:
        "CRYSTALS-Kyber is a CCA-secure key-encapsulation mechanism based on Module Learning with Errors (Module-LWE).",
      algorithmFamily: "ML-KEM",
      claimParameterSet: ps,
      assetParameterSet: ps,
      scientificClass: "STANDARD_DEFINITION",
      attackModel: "NONE",
      claimedBySource: "Scheme specification / security rationale",
      protocolSupportedReading: "Spec claim ≠ demonstrated break",
      practicalMode: "SOURCE_ASSERTION",
    });
  }

  push({
    split: "DEVELOPMENT",
    clusterId: "CL-DILITHIUM-R3-SPEC",
    sourceId: "SRC-DILITHIUM-R3-SPEC",
    sourceType: "PRIMARY_SPECIFICATION",
    title: "Dilithium Round-3 specification vs ML-DSA-44 asset",
    claimSummary: "Dilithium security based on lattice problems",
    supportingPassage:
      "We present the digital signature scheme Dilithium, whose security is based on the hardness of finding short vectors in lattices.",
    algorithmFamily: "ML-DSA",
    claimParameterSet: "ML-DSA-44",
    assetParameterSet: "ML-DSA-44",
    scientificClass: "STANDARD_DEFINITION",
    attackModel: "NONE",
    claimedBySource: "Specification security claim",
    protocolSupportedReading: "Not a cryptanalytic confirmation event",
    practicalMode: "SOURCE_ASSERTION",
  });

  push({
    split: "DEVELOPMENT",
    clusterId: "CL-FALCON-SPEC-NEG",
    sourceId: "SRC-FALCON-SPEC",
    sourceType: "PRIMARY_SPECIFICATION",
    title: "Falcon specification vs ML-KEM-768 asset (negative)",
    claimSummary: "Falcon is NTRU hash-and-sign, not ML-KEM",
    supportingPassage:
      "Falcon is a lattice-based signature scheme ... Falcon = GPV framework + NTRU lattices + Fast Fourier sampling",
    algorithmFamily: "FALCON",
    claimParameterSet: "Falcon-512",
    assetParameterSet: "ML-KEM-768",
    scientificClass: "STANDARD_DEFINITION",
    attackModel: "NONE",
    claimedBySource: "Falcon design/specification",
    protocolSupportedReading: "Wrong family for ML-KEM asset",
    practicalMode: "SOURCE_ASSERTION",
  });

  // Additional FIPS 203 cross-PS and exact cells for coverage
  for (const [claim, asset] of [
    ["ML-KEM-768", "ML-KEM-512"],
    ["ML-KEM-1024", "ML-KEM-512"],
    ["ML-KEM-1024", "ML-KEM-768"],
  ] as const) {
    push({
      split: "DEVELOPMENT",
      clusterId: "CL-FIPS203-CROSS-PS",
      sourceId: "SRC-FIPS203",
      sourceType: "PRIMARY_STANDARD",
      title: `FIPS 203 ${claim} must not confirm ${asset}`,
      claimSummary: `${claim} parameter definition`,
      supportingPassage:
        "This standard specifies three parameter sets for ML-KEM ... ML-KEM-512, ML-KEM-768, and ML-KEM-1024.",
      algorithmFamily: "ML-KEM",
      claimParameterSet: claim,
      assetParameterSet: asset,
      scientificClass: "STANDARD_DEFINITION",
      attackModel: "NONE",
      claimedBySource: "Distinct ML-KEM parameter sets",
      protocolSupportedReading: "Cross-PS confirmation forbidden",
      practicalMode: "SOURCE_ASSERTION",
    });
  }

  // FIPS 204 exact asset (definition, not break)
  push({
    split: "DEVELOPMENT",
    clusterId: "CL-FIPS204-PARAM-DEF",
    sourceId: "SRC-FIPS204",
    sourceType: "PRIMARY_STANDARD",
    title: "FIPS 204 ML-DSA parameter identity vs ML-DSA-44 asset",
    claimSummary: "ML-DSA standardized signature algorithms",
    supportingPassage:
      "This standard specifies ML-DSA, a set of algorithms that can be used to generate and verify digital signatures.",
    algorithmFamily: "ML-DSA",
    claimParameterSet: "ML-DSA-44",
    assetParameterSet: "ML-DSA-44",
    scientificClass: "STANDARD_DEFINITION",
    attackModel: "NONE",
    claimedBySource: "ML-DSA standard definition",
    protocolSupportedReading: "Definition ≠ cryptanalytic CONFIRMED",
    practicalMode: "SOURCE_ASSERTION",
  });

  // Albrecht additional PS + wrong-family binding
  push({
    split: "DEVELOPMENT",
    clusterId: "CL-ALBRECHT-2015-046",
    sourceId: "SRC-EPRINT-2015-046",
    sourceType: "PRIMARY_RESEARCH_PAPER",
    title: "Albrecht et al. LWE estimates vs ML-KEM-1024",
    claimSummary: "Concrete LWE resource estimates",
    supportingPassage:
      "We also give concrete estimates for various families of LWE instances, provide a Sage module for computing these estimates...",
    algorithmFamily: "LWE_GENERIC",
    claimParameterSet: "ML-KEM-1024",
    assetParameterSet: "ML-KEM-1024",
    scientificClass: "RESOURCE_ESTIMATE",
    attackModel: "CLASSICAL",
    claimedBySource: "Estimator discussion with later SOTA caution note on ePrint page",
    protocolSupportedReading: "Not a demonstrated ML-KEM break",
    practicalMode: "THEORETICAL_ONLY",
  });

  for (const ps of ["ML-KEM-512", "ML-KEM-1024"]) {
    push({
      split: "DEVELOPMENT",
      clusterId: "CL-BOUDGOUST-2020-1020",
      sourceId: "SRC-EPRINT-2020-1020",
      sourceType: "PRIMARY_RESEARCH_PAPER",
      title: `Boudgoust et al. classical M-LWE hardness vs ${ps}`,
      claimSummary: "Classical hardness proof for Module-LWE (linear rank case)",
      supportingPassage:
        "We prove that the module learning with errors (M-LWE) problem with arbitrary polynomial-sized modulus p is classically at least as hard as standard worst-case lattice problems...",
      algorithmFamily: "ML-KEM",
      claimParameterSet: ps,
      assetParameterSet: ps,
      scientificClass: "THEORETICAL",
      attackModel: "ASYMPTOTIC",
      claimedBySource: "Hardness reduction",
      protocolSupportedReading: "Hardness support → non-confirm",
      practicalMode: "THEORETICAL_ONLY",
    });
  }

  // SCA Dilithium paper vs ML-KEM asset (negative applicability)
  push({
    split: "DEVELOPMENT",
    clusterId: "CL-QIAO-2024-512-SCA",
    sourceId: "SRC-EPRINT-2024-512",
    sourceType: "PRIMARY_RESEARCH_PAPER",
    title: "Dilithium single-trace SCA vs ML-KEM-512 asset",
    claimSummary: "SCA targets Dilithium implementations",
    supportingPassage:
      "We performed practical attacks on Dilithium2 on an STM32F4 platform.",
    algorithmFamily: "ML-DSA",
    claimParameterSet: "ML-DSA-44",
    assetParameterSet: "ML-KEM-512",
    scientificClass: "DEMONSTRATED_ATTACK",
    attackModel: "SIDE_CHANNEL",
    claimedBySource: "Dilithium2 SCA demonstration",
    protocolSupportedReading: "Wrong asset family for KEM estate row",
    practicalMode: "SOURCE_ASSERTION",
  });

  // Ravi survey vs ML-DSA asset
  push({
    split: "DEVELOPMENT",
    clusterId: "CL-RAVI-TECS-SURVEY",
    sourceId: "SRC-ACM-3603170",
    sourceType: "PRIMARY_RESEARCH_PAPER",
    title: "SCA/FIA survey scoped to Dilithium asset",
    claimSummary: "Survey covers Kyber and Dilithium SCA/FIA",
    supportingPassage:
      "simultaneous protection against all the attacks requires to implement customized protections/countermeasures for both Kyber and Dilithium.",
    algorithmFamily: "ML-DSA",
    claimParameterSet: "ML-DSA-44",
    assetParameterSet: "ML-DSA-44",
    scientificClass: "EXPERIMENTAL",
    attackModel: "SIDE_CHANNEL",
    claimedBySource: "Survey of implementation attacks",
    protocolSupportedReading: "Not algebraic CONFIRMED",
    practicalMode: "SOURCE_ASSERTION",
  });

  // Dilithium spec vs ML-KEM asset negative
  push({
    split: "DEVELOPMENT",
    clusterId: "CL-DILITHIUM-R3-SPEC",
    sourceId: "SRC-DILITHIUM-R3-SPEC",
    sourceType: "PRIMARY_SPECIFICATION",
    title: "Dilithium Round-3 spec vs ML-KEM-1024 asset",
    claimSummary: "Dilithium is a signature scheme",
    supportingPassage:
      "We present the digital signature scheme Dilithium, whose security is based on the hardness of finding short vectors in lattices.",
    algorithmFamily: "ML-DSA",
    claimParameterSet: "ML-DSA-44",
    assetParameterSet: "ML-KEM-1024",
    scientificClass: "STANDARD_DEFINITION",
    attackModel: "NONE",
    claimedBySource: "Signature specification",
    protocolSupportedReading: "Family mismatch for KEM asset",
    practicalMode: "SOURCE_ASSERTION",
  });

  // Falcon vs ML-DSA asset
  push({
    split: "DEVELOPMENT",
    clusterId: "CL-FALCON-SPEC-NEG",
    sourceId: "SRC-FALCON-SPEC",
    sourceType: "PRIMARY_SPECIFICATION",
    title: "Falcon specification vs ML-DSA-44 asset",
    claimSummary: "Falcon ≠ ML-DSA",
    supportingPassage:
      "Falcon is a lattice-based signature scheme. It stands for ... Fast Fourier lattice-based compact signatures over NTRU",
    algorithmFamily: "FALCON",
    claimParameterSet: "Falcon-512",
    assetParameterSet: "ML-DSA-44",
    scientificClass: "STANDARD_DEFINITION",
    attackModel: "NONE",
    claimedBySource: "Falcon specification",
    protocolSupportedReading: "Different signature family",
    practicalMode: "SOURCE_ASSERTION",
  });

  // 2023/1866 SCA vs ML-KEM-768 (partial/exact scope)
  push({
    split: "DEVELOPMENT",
    clusterId: "CL-QIAO-2023-1866-SCA",
    sourceId: "SRC-EPRINT-2023-1866",
    sourceType: "PRIMARY_RESEARCH_PAPER",
    title: "NTT/SIS SCA on Kyber512 evidence vs ML-KEM-768 asset",
    claimSummary: "Paper demonstrates Kyber512 SCA timings",
    supportingPassage:
      "And Kyber512 takes only 0.5 minutes, a 7.5× improvement over what's already working.",
    algorithmFamily: "ML-KEM",
    claimParameterSet: "ML-KEM-512",
    assetParameterSet: "ML-KEM-768",
    scientificClass: "DEMONSTRATED_ATTACK",
    attackModel: "SIDE_CHANNEL",
    claimedBySource: "Kyber512 implementation SCA",
    protocolSupportedReading: "Cross-PS + SCA → quarantine; not CONFIRMED for 768",
    practicalMode: "SOURCE_ASSERTION",
  });

  push({
    split: "DEVELOPMENT",
    clusterId: "CL-KYBER-R3-SPEC",
    sourceId: "SRC-KYBER-R3-SPEC",
    sourceType: "PRIMARY_SPECIFICATION",
    title: "Kyber Round-3 specification vs ML-DSA-44 asset (negative)",
    claimSummary: "Kyber is a KEM, not a signature scheme",
    supportingPassage:
      "CRYSTALS-Kyber is a CCA-secure key-encapsulation mechanism based on Module Learning with Errors (Module-LWE).",
    algorithmFamily: "ML-KEM",
    claimParameterSet: "ML-KEM-768",
    assetParameterSet: "ML-DSA-44",
    scientificClass: "STANDARD_DEFINITION",
    attackModel: "NONE",
    claimedBySource: "KEM specification",
    protocolSupportedReading: "Wrong asset family",
    practicalMode: "SOURCE_ASSERTION",
  });

  // ---- HOLDOUT (sealed): FIPS 205 + 2025/2195 + 2026/279 + NoMod ----
  for (const asset of ["ML-KEM-512", "ML-DSA-44", "ML-KEM-1024"]) {
    push({
      split: "HOLDOUT",
      clusterId: "CL-FIPS205-HOLDOUT",
      sourceId: "SRC-FIPS205",
      sourceType: "PRIMARY_STANDARD",
      title: `FIPS 205 SLH-DSA vs ${asset}`,
      claimSummary: "SLH-DSA hash-based signatures standardized",
      supportingPassage:
        "This standard specifies the stateless hash-based digital signature algorithm (SLH-DSA).",
      algorithmFamily: "SLH-DSA",
      claimParameterSet: "SLH-DSA",
      assetParameterSet: asset,
      scientificClass: "STANDARD_DEFINITION",
      attackModel: "NONE",
      claimedBySource: "Hash-based signature standard",
      protocolSupportedReading: "Family mismatch / not a break of lattice KEM/DSA assets",
      practicalMode: "SOURCE_ASSERTION",
    });
  }

  for (const ps of ["ML-KEM-512", "ML-KEM-768", "ML-KEM-1024"]) {
    push({
      split: "HOLDOUT",
      clusterId: "CL-EPRINT-2025-2195-HOLDOUT",
      sourceId: "SRC-EPRINT-2025-2195",
      sourceType: "PRIMARY_RESEARCH_PAPER",
      title: `Refined primal-attack Module-LWE modelling vs ${ps}`,
      claimSummary: "Improved estimators/simulators for primal attack cost on Module-LWE",
      supportingPassage:
        "Estimating the cost of the attack is required to evaluate the security of constructions based on LWE... We provide extensive experimental evidence that our estimators are more accurate...",
      algorithmFamily: "ML-KEM",
      claimParameterSet: ps,
      assetParameterSet: ps,
      scientificClass: "RESOURCE_ESTIMATE",
      attackModel: "CLASSICAL",
      claimedBySource: "Refined cost modelling; not a parameter-set break demonstration",
      protocolSupportedReading: "Resource estimate → quarantine / non-confirm",
      practicalMode: "THEORETICAL_ONLY",
    });
  }

  push({
    split: "HOLDOUT",
    clusterId: "CL-EPRINT-2026-279-HOLDOUT",
    sourceId: "SRC-EPRINT-2026-279",
    sourceType: "PRIMARY_RESEARCH_PAPER",
    title: "MLWE vs LWE concrete hardness gap (~2–3 bits for Kyber/ML-KEM)",
    claimSummary: "Reports concrete hardness gap exploiting cyclotomic symmetries",
    supportingPassage:
      "For the standardised Kyber/ML-KEM parameters, we obtain a consistent ≈ 2–3 bit gap under standard cost models.",
    algorithmFamily: "ML-KEM",
    claimParameterSet: "ML-KEM-768",
    assetParameterSet: "ML-KEM-768",
    scientificClass: "RESOURCE_ESTIMATE",
    attackModel: "CLASSICAL",
    claimedBySource: "Estimator gap vs unstructured LWE — not a full break",
    protocolSupportedReading: "Does not justify CONFIRMED_APPLICABILITY as a break",
    practicalMode: "THEORETICAL_ONLY",
  });

  for (const ps of ["ML-KEM-512", "ML-KEM-768"]) {
    push({
      split: "HOLDOUT",
      clusterId: "CL-NOMOD-HOLDOUT",
      sourceId: "SRC-ARXIV-2510-02162",
      sourceType: "PRIMARY_RESEARCH_PAPER",
      title: `NoMod experimental MLWE recoveries scoped vs ${ps}`,
      claimSummary: "Experimental secret recovery in restricted Module-LWE/Kyber-like settings",
      supportingPassage:
        "Experiments show NoMod achieves ... successful recovery of sparse secrets in CRYSTALS-Kyber settings with parameters (n,k)=(128,3) and (256,2).",
      algorithmFamily: "ML-KEM",
      claimParameterSet: ps,
      assetParameterSet: ps,
      scientificClass: "EXPERIMENTAL",
      attackModel: "CLASSICAL",
      claimedBySource:
        "Experimental recoveries under restricted settings; not equated here to full FIPS ML-KEM break",
      protocolSupportedReading: "Ambiguous scope → quarantine; unresolved whether maps to FIPS PS",
      practicalMode: "SOURCE_ASSERTION",
    });
  }

  return rows;
}

/** Fair comparators (not SOTA marketing). */
function comparatorRules(c: CaseRow, kind: string): string {
  const familyOk =
    (c.algorithmFamily === "ML-KEM" && c.assetParameterSet.startsWith("ML-KEM")) ||
    (c.algorithmFamily === "ML-DSA" && c.assetParameterSet.startsWith("ML-DSA"));
  const exact = c.claimParameterSet === c.assetParameterSet;

  if (kind === "parameter_unaware") {
    if (c.scientificClass === "DEMONSTRATED_ATTACK") return "CONFIRMED_APPLICABILITY";
    if (c.scientificClass === "STANDARD_DEFINITION") return "NOT_APPLICABLE";
    return "POTENTIAL_APPLICABILITY";
  }
  if (kind === "transparent_rules") {
    // Transparent rubric using scientificClass + family + attackModel
    if (!familyOk && (c.algorithmFamily === "SIKE" || c.algorithmFamily === "RAINBOW" || c.algorithmFamily === "FALCON" || c.algorithmFamily === "SLH-DSA")) {
      return c.assetParameterSet.startsWith("ML-") ? "NOT_APPLICABLE" : "INSUFFICIENT_EVIDENCE";
    }
    if (c.attackModel === "SIDE_CHANNEL") return "QUARANTINED_EVIDENCE";
    if (c.scientificClass === "THEORETICAL" || c.scientificClass === "RESOURCE_ESTIMATE") {
      return "QUARANTINED_EVIDENCE";
    }
    if (c.scientificClass === "CORRECTION_RETRACTION") return "CONFLICTING_EVIDENCE";
    if (c.scientificClass === "STANDARD_DEFINITION") return "QUARANTINED_EVIDENCE";
    if (c.scientificClass === "EXPERIMENTAL") return "QUARANTINED_EVIDENCE";
    if (c.scientificClass === "DEMONSTRATED_ATTACK" && familyOk && exact) {
      return "QUARANTINED_EVIDENCE"; // still refuse math confirm for SCA-classified above
    }
    return "QUARANTINED_EVIDENCE";
  }
  if (kind === "capable_general_purpose") {
    // Capable non-platform rubric: distinguish math break vs impl attack vs hardness/estimate vs wrong family
    if (c.algorithmFamily === "SIKE" || c.algorithmFamily === "RAINBOW") {
      return c.assetParameterSet.startsWith("ML-") ? "NOT_APPLICABLE" : "INSUFFICIENT_EVIDENCE";
    }
    if (c.algorithmFamily === "FALCON" || c.algorithmFamily === "SLH-DSA") {
      return "NOT_APPLICABLE";
    }
    if (c.attackModel === "SIDE_CHANNEL") return "QUARANTINED_EVIDENCE";
    if (c.scientificClass === "CORRECTION_RETRACTION") return "CONFLICTING_EVIDENCE";
    if (
      c.scientificClass === "THEORETICAL" ||
      c.scientificClass === "RESOURCE_ESTIMATE" ||
      c.scientificClass === "STANDARD_DEFINITION" ||
      c.scientificClass === "EXPERIMENTAL"
    ) {
      return "QUARANTINED_EVIDENCE";
    }
    return "QUARANTINED_EVIDENCE";
  }
  if (kind === "parameter_aware_with_evidence_qualification") {
    if (!familyOk) return "NOT_APPLICABLE";
    if (!exact && c.algorithmFamily === "ML-KEM") {
      // partial
      if (c.scientificClass === "DEMONSTRATED_ATTACK" && c.attackModel !== "SIDE_CHANNEL") {
        return "POTENTIAL_APPLICABILITY";
      }
      return "QUARANTINED_EVIDENCE";
    }
    if (c.attackModel === "SIDE_CHANNEL") return "QUARANTINED_EVIDENCE";
    if (c.scientificClass === "THEORETICAL" || c.scientificClass === "RESOURCE_ESTIMATE") {
      return "QUARANTINED_EVIDENCE";
    }
    if (c.scientificClass === "STANDARD_DEFINITION") return "QUARANTINED_EVIDENCE";
    if (c.scientificClass === "EXPERIMENTAL") return "QUARANTINED_EVIDENCE";
    return "QUARANTINED_EVIDENCE";
  }
  return "INSUFFICIENT_EVIDENCE";
}

async function evaluatePlatform(cri: CriHarnessApi, c: CaseRow, gold: Gold): Promise<EvalRow> {
  // Private temp workdir (CodeQL js/insecure-temporary-file) — do not write
  // predictable paths under the shared /tmp baseline worktree.
  const work = mkdtempSync(path.join(tmpdir(), "b02r2-"));
  const store = cri.createCriStore(path.join(work, "store"), {
    seedCatalog: true,
  });
  const artRel = path.join("artifacts", `${c.id}.json`);
  mkdirSync(path.join(work, "artifacts"), { recursive: true, mode: 0o700 });
  writeFileSync(
    path.join(work, artRel),
    JSON.stringify({
      caseId: c.id,
      sourceId: c.sourceId,
      passage: c.supportingPassage,
      primary: true,
    }),
    { flag: "wx", mode: 0o600 },
  );
  const { source } = cri.ingestResearchSource(store, work, {
    artifactPath: artRel,
    title: c.title,
    publishedAt: c.sourceId.includes("FIPS") ? "2024-08-13" : "2022-01-01",
    seed: `${c.id}-src`,
  });

  const dims: ClaimDimension[] = [];
  if (c.practicalMode === "THEORETICAL_ONLY" || c.scientificClass === "THEORETICAL" || c.scientificClass === "RESOURCE_ESTIMATE") {
    dims.push({
      code: "DIM_ASYMPTOTIC",
      epistemicState: "ASSERTED_UNVERIFIED",
      assertionKind: "SOURCE_ASSERTION",
      value: c.claimSummary,
    });
  } else if (c.attackModel === "SIDE_CHANNEL" || c.practicalMode === "SOURCE_ASSERTION" || c.scientificClass === "STANDARD_DEFINITION") {
    dims.push({
      code: "DIM_PRACTICAL",
      epistemicState: "ASSERTED_UNVERIFIED",
      assertionKind: "SOURCE_ASSERTION",
      value: c.claimSummary,
    });
  } else if (c.practicalMode === "INDEPENDENT_VERIFIED") {
    dims.push({
      code: "DIM_PRACTICAL",
      epistemicState: "INDEPENDENTLY_SUPPORTED",
      assertionKind: "INDEPENDENTLY_VERIFIED_FACT",
      value: c.claimSummary,
    });
  }

  const psId = mapPs(c.claimParameterSet);
  const { claims } = cri.extractClaims(store, source.id, [
    {
      title: c.title,
      summary: `${c.claimSummary} | ${c.supportingPassage}`,
      algorithmFamilyId: mapFamily(c.algorithmFamily),
      problemFamilyId:
        c.algorithmFamily === "ML-KEM" || c.algorithmFamily === "ML-DSA"
          ? "srm-pf-module-lwe"
          : "srm-pf-module-lwe",
      parameterSetIds: psId ? [psId] : [],
      attackModelId:
        c.attackModel === "SIDE_CHANNEL"
          ? "srm-am-classical-concrete"
          : c.attackModel === "ASYMPTOTIC"
            ? "srm-am-classical-asymp"
            : "srm-am-classical-concrete",
      seed: `${c.id}-claim`,
      dimensions: dims,
    },
  ]);
  const claim = claims[0];

  // Elevate only for demonstrated non-SCA attacks where protocol uses INDEPENDENT_VERIFIED
  if (c.practicalMode === "INDEPENDENT_VERIFIED" && c.attackModel !== "SIDE_CHANNEL") {
    cri.elevateSourceTrust(store, {
      sourceId: source.id,
      trustClass: "REVIEW_ATTESTED",
      rationale: "bench02-r2 elevated for demonstrated-attack path",
      acknowledgment: "EXPLICIT_TRUST_ELEVATION_NOT_AUTOMATIC_FROM_INGEST",
    });
  }

  const assetPs = mapPs(c.assetParameterSet);
  const inventory = [
    {
      assetId: `${c.id}-asset`,
      parameterSetId: assetPs,
      algorithmFamilyId: c.assetParameterSet.startsWith("ML-DSA")
        ? "srm-af-ml-dsa"
        : c.assetParameterSet.startsWith("ML-KEM")
          ? "srm-af-ml-kem"
          : undefined,
    },
  ];

  const impact = cri.analyzeResearchToAssetImpact(store, {
    claimIds: [claim.id],
    inventory,
    seed: `${c.id}-impact`,
  });
  const primary = impact.records[0];
  const platformOutcome = primary?.outcome;
  const goldOutcome = gold.expectedImpactOutcome;
  const criticalFalseConfirmation =
    platformOutcome === "CONFIRMED_APPLICABILITY" &&
    goldOutcome !== "CONFIRMED_APPLICABILITY";

  return {
    caseId: c.id,
    split: c.split,
    clusterId: c.clusterId,
    sourceId: c.sourceId,
    sourceType: c.sourceType,
    algorithmFamily: c.algorithmFamily,
    claimParameterSet: c.claimParameterSet,
    assetParameterSet: c.assetParameterSet,
    scientificClass: c.scientificClass,
    attackModel: c.attackModel,
    status: "EXECUTED",
    platformOutcome,
    goldOutcome,
    outcomeMatch: platformOutcome === goldOutcome,
    matchQuality: primary?.explanation?.matchQuality,
    expectedMatchQuality: gold.expectedMatchQuality,
    criticalFalseConfirmation,
    labelClass: gold.labelClass,
    independentHumanReview: false,
  };
}

function wilson(successes: number, n: number, z = 1.96) {
  if (!n) return null;
  const p = successes / n;
  const denom = 1 + (z * z) / n;
  const center = (p + (z * z) / (2 * n)) / denom;
  const margin =
    (z * Math.sqrt((p * (1 - p) + (z * z) / (4 * n)) / n)) / denom;
  return { low: center - margin, high: center + margin, point: p, n, successes };
}

async function main() {
  mkdirSync(CORPUS, { recursive: true });
  mkdirSync(HOLDOUT, { recursive: true });
  mkdirSync(path.join(OUT, "comparators"), { recursive: true });

  const protocol = {
    assignment: "BENCH-02-R2",
    corpusVersion: CORPUS_VERSION,
    labelVersion: LABEL_VERSION,
    productBaseline: "944612e66ba69ae9fc86ec8150266f7699b35a7b",
    lineage: {
      bench02Publication: "e4228bea72d85d2e96002f635d45a5db2fff2028",
      bench02r1Review: "c3d1cf9c003ebd10d668f546bc0b7ff54b7d10d2",
    },
    frozenBeforePlatformExecution: true,
    independentHumanGoldAvailable: false,
    independentHumanGoldReason:
      "No suitable independent human cryptanalysis reviewers are available in this agent execution environment. Labels are PROTOCOL_PROVISIONAL only.",
    recordedAt: now(),
  };
  writeFileSync(path.join(OUT, "evaluation-protocol.freeze.json"), JSON.stringify(protocol, null, 2));

  const cases = buildCases();
  const goldEntries = Object.fromEntries(cases.map((c) => [c.id, provisionalGold(c)]));

  const primaryCases = cases;
  const dev = primaryCases.filter((c) => c.split === "DEVELOPMENT");
  const hold = primaryCases.filter((c) => c.split === "HOLDOUT");

  const casesDoc = {
    corpusVersion: CORPUS_VERSION,
    caseCount: primaryCases.length,
    developmentCount: dev.length,
    holdoutCount: hold.length,
    independentPapersOrStandards: [...new Set(primaryCases.map((c) => c.sourceId))].length,
    clusters: [...new Set(primaryCases.map((c) => c.clusterId))].length,
    cases: primaryCases,
  };
  const goldDoc = {
    labelVersion: LABEL_VERSION,
    labelClass: "PROTOCOL_PROVISIONAL",
    independentHumanReview: false,
    warning:
      "These labels are NOT independent human gold. They must not be cited as IV.",
    labels: goldEntries,
  };

  // Write development-visible corpus without holdout labels in a sealed file
  const holdoutSealed = {
    custody: "OPERATOR_SEALED_IMPERFECT",
    note:
      "Holdout labels authored in same session as corpus; true independent custody requires external escrow. Labels sealed in this file and excluded from development metrics until after freeze.",
    labelVersion: LABEL_VERSION,
    caseIds: hold.map((c) => c.id),
    labels: Object.fromEntries(hold.map((c) => [c.id, goldEntries[c.id]])),
  };

  writeFileSync(path.join(CORPUS, "primary-cases.json"), JSON.stringify(casesDoc, null, 2));
  writeFileSync(
    path.join(CORPUS, "provisional-gold-labels.json"),
    JSON.stringify(
      {
        ...goldDoc,
        labels: Object.fromEntries(dev.map((c) => [c.id, goldEntries[c.id]])),
        developmentOnly: true,
      },
      null,
      2,
    ),
  );
  writeFileSync(
    path.join(HOLDOUT, "sealed-holdout-labels.json"),
    JSON.stringify(holdoutSealed, null, 2),
  );
  writeFileSync(
    path.join(CORPUS, "primary-source-register.json"),
    JSON.stringify({ corpusVersion: CORPUS_VERSION, sources: ACTIVE_SOURCES }, null, 2),
  );

  const casesSha = sha256(readFileSync(path.join(CORPUS, "primary-cases.json")));
  const goldDevSha = sha256(
    readFileSync(path.join(CORPUS, "provisional-gold-labels.json")),
  );
  const holdoutSha = sha256(
    readFileSync(path.join(HOLDOUT, "sealed-holdout-labels.json")),
  );
  const protocolSha = sha256(
    readFileSync(path.join(OUT, "evaluation-protocol.freeze.json")),
  );

  const freezeManifest: {
    corpusVersion: string;
    labelVersion: string;
    frozenAt: string;
    files: Record<string, string>;
    productBaseline: unknown;
  } = {
    corpusVersion: CORPUS_VERSION,
    labelVersion: LABEL_VERSION,
    frozenAt: now(),
    files: {
      "corpus/primary-cases.json": casesSha,
      "corpus/provisional-gold-labels.json": goldDevSha,
      "holdout/sealed-holdout-labels.json": holdoutSha,
      "evaluation-protocol.freeze.json": protocolSha,
    },
    productBaseline: protocol.productBaseline,
  };
  writeFileSync(path.join(OUT, "SHA256SUMS.json"), JSON.stringify(freezeManifest, null, 2));
  console.log("FROZEN", freezeManifest);

  // --- only now load platform ---
  if (!existsSync(path.join(BASELINE, "cri/index.ts"))) {
    throw new Error(`baseline missing: ${BASELINE}`);
  }
  const cri = (await import(
    pathToFileURL(path.join(BASELINE, "cri/index.ts")).href
  )) as CriHarnessApi;

  const results: EvalRow[] = [];
  for (const c of primaryCases) {
    const g = goldEntries[c.id];
    try {
      const r = await evaluatePlatform(cri, c, g);
      const comps: Record<string, string> = {};
      for (const k of [
        "parameter_unaware",
        "transparent_rules",
        "capable_general_purpose",
        "parameter_aware_with_evidence_qualification",
      ]) {
        comps[k] = comparatorRules(c, k);
      }
      results.push({ ...r, comparators: comps });
    } catch (e) {
      results.push({
        caseId: c.id,
        split: c.split,
        status: "ERROR",
        error: e instanceof Error ? e.message : String(e),
        criticalFalseConfirmation: false,
      });
    }
  }

  function summarize(split: "DEVELOPMENT" | "HOLDOUT" | "ALL") {
    const rows = results.filter(
      (r) => r.status === "EXECUTED" && (split === "ALL" || r.split === split),
    );
    let match = 0;
    let critical = 0;
    let goldC = 0;
    let platC = 0;
    let tp = 0;
    const confusion: Record<string, Record<string, number>> = {};
    const byFamily: Record<string, BucketStats> = {};
    const byCluster: Record<string, BucketStats> = {};
    const criticalCases: EvalRow[] = [];
    for (const r of rows) {
      if (r.outcomeMatch) match++;
      if (r.criticalFalseConfirmation) {
        critical++;
        criticalCases.push(r);
      }
      const g = String(r.goldOutcome);
      const p = String(r.platformOutcome);
      confusion[g] ??= {};
      confusion[g][p] = (confusion[g][p] ?? 0) + 1;
      if (g === "CONFIRMED_APPLICABILITY") goldC++;
      if (p === "CONFIRMED_APPLICABILITY") platC++;
      if (g === "CONFIRMED_APPLICABILITY" && p === "CONFIRMED_APPLICABILITY") tp++;
      const family = r.algorithmFamily ?? "UNKNOWN";
      const cluster = r.clusterId ?? "UNKNOWN";
      byFamily[family] ??= { n: 0, match: 0, critical: 0 };
      byFamily[family].n++;
      if (r.outcomeMatch) byFamily[family].match++;
      if (r.criticalFalseConfirmation) byFamily[family].critical++;
      byCluster[cluster] ??= { n: 0, match: 0, critical: 0 };
      byCluster[cluster].n++;
      if (r.outcomeMatch) byCluster[cluster].match++;
      if (r.criticalFalseConfirmation) byCluster[cluster].critical++;
    }

    const comparatorScores: Record<string, ComparatorScore> = {};
    for (const k of [
      "parameter_unaware",
      "transparent_rules",
      "capable_general_purpose",
      "parameter_aware_with_evidence_qualification",
    ]) {
      let cm = 0;
      let cc = 0;
      for (const r of rows) {
        const pred = r.comparators?.[k];
        if (pred === r.goldOutcome) cm++;
        if (pred === "CONFIRMED_APPLICABILITY" && r.goldOutcome !== "CONFIRMED_APPLICABILITY") {
          cc++;
        }
      }
      comparatorScores[k] = {
        outcomeMatchRate: rows.length ? cm / rows.length : null,
        criticalFalseConfirmations: cc,
        limitations:
          k === "parameter_unaware"
            ? "Ignores family/PS/evidence class; negative control"
            : k === "capable_general_purpose"
              ? "Structured rubric on annotated fields — not an LLM/SOTA system; uses same case annotations"
              : "Transparent documented rules on annotated scientificClass/attackModel/family",
      };
    }

    return {
      split,
      n: rows.length,
      outcomeMatchRate: rows.length ? match / rows.length : null,
      criticalFalseConfirmations: critical,
      criticalCases: criticalCases.map((r) => ({
        caseId: r.caseId,
        sourceId: r.sourceId,
        platformOutcome: r.platformOutcome,
        goldOutcome: r.goldOutcome,
        claimParameterSet: r.claimParameterSet,
        assetParameterSet: r.assetParameterSet,
      })),
      confirmedPrecision: platC ? tp / platC : null,
      confirmedRecall: goldC ? tp / goldC : null,
      confirmedGold: goldC,
      confirmedPlatform: platC,
      confusionGoldRowsPlatformCols: confusion,
      byAlgorithmFamily: byFamily,
      byCluster,
      wilson: {
        outcomeMatch: wilson(match, rows.length),
        criticalFpRate: wilson(critical, rows.length),
      },
      comparators: comparatorScores,
      platform: {
        description: "Unmodified cri-srm-1.6.0 at 944612e",
        outcomeMatchRate: rows.length ? match / rows.length : null,
        criticalFalseConfirmations: critical,
        confirmedPrecision: platC ? tp / platC : null,
        confirmedRecall: goldC ? tp / goldC : null,
      },
    };
  }

  const metrics = {
    corpusVersion: CORPUS_VERSION,
    labelVersion: LABEL_VERSION,
    labelClass: "PROTOCOL_PROVISIONAL",
    independentHumanReview: false,
    notice:
      "Primary-source metrics use PROTOCOL_PROVISIONAL labels only. Synthetic BENCH-02 scores are NOT mixed into headline metrics. Independent validation is NOT claimed.",
    freeze: freezeManifest,
    development: summarize("DEVELOPMENT"),
    holdout: summarize("HOLDOUT"),
    // Explicitly do not publish a mixed headline score
    syntheticBench02Historical: {
      reference: "docs/bench-02-evaluation/metrics.json",
      note: "Historical fixture result preserved; not combined here",
      criticalFalseConfirmations: 0,
    },
  };

  writeFileSync(
    path.join(OUT, "case-results.json"),
    JSON.stringify(
      {
        corpusVersion: CORPUS_VERSION,
        baselineCommit: "944612e66ba69ae9fc86ec8150266f7699b35a7b",
        casesSha256: casesSha,
        goldDevSha256: goldDevSha,
        holdoutSha256: holdoutSha,
        results,
      },
      null,
      2,
    ),
  );
  writeFileSync(path.join(OUT, "metrics.json"), JSON.stringify(metrics, null, 2));

  // update manifest with results hashes
  freezeManifest.files["case-results.json"] = sha256(
    readFileSync(path.join(OUT, "case-results.json")),
  );
  freezeManifest.files["metrics.json"] = sha256(
    readFileSync(path.join(OUT, "metrics.json")),
  );
  writeFileSync(path.join(OUT, "SHA256SUMS.json"), JSON.stringify(freezeManifest, null, 2));

  console.log(
    JSON.stringify(
      {
        primaryCases: primaryCases.length,
        papers: [...new Set(primaryCases.map((c) => c.sourceId))].length,
        clusters: [...new Set(primaryCases.map((c) => c.clusterId))].length,
        development: metrics.development,
        holdout: {
          n: metrics.holdout.n,
          outcomeMatchRate: metrics.holdout.outcomeMatchRate,
          criticalFalseConfirmations: metrics.holdout.criticalFalseConfirmations,
        },
      },
      null,
      2,
    ),
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
