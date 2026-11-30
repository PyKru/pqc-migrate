/**
 * Cryptographic knowledge model — primitives, assumptions, parameter sets.
 * Explicit relationships; no name-only matching.
 */

import type {
  AssumptionReference,
  ParameterSetReference,
  PrimitiveReference,
} from "../types";
import { KNOWLEDGE_BASE_VERSION } from "../types";

export interface PrimitiveRecord extends PrimitiveReference {
  primitiveType:
    | "kem"
    | "signature"
    | "key-exchange"
    | "public-key-encryption"
    | "hash"
    | "mac"
    | "symmetric"
    | "hybrid";
  standardizedName: string;
  standard?: string;
  quantumClass: "classical" | "post-quantum" | "hybrid" | "unknown";
  intendedProperties: string[];
  assumptionIds: string[];
  parameterSetIds: string[];
  notes: string[];
}

export interface AssumptionRecord extends AssumptionReference {
  category:
    | "lattice"
    | "hash"
    | "number-theoretic"
    | "elliptic-curve"
    | "symmetric"
    | "other";
  relatedAssumptionIds: string[];
}

const ASSUMPTIONS: AssumptionRecord[] = [
  {
    assumptionId: "assump-mlwe",
    name: "Module Learning With Errors (MLWE)",
    description:
      "Hardness of Module-LWE problems underlying ML-KEM and related lattice KEMs.",
    category: "lattice",
    relatedAssumptionIds: ["assump-lwe"],
  },
  {
    assumptionId: "assump-lwe",
    name: "Learning With Errors (LWE)",
    description: "Standard Learning With Errors assumption.",
    category: "lattice",
    relatedAssumptionIds: ["assump-mlwe"],
  },
  {
    assumptionId: "assump-msis",
    name: "Module Short Integer Solution (MSIS)",
    description: "Module-SIS hardness used in ML-DSA constructions.",
    category: "lattice",
    relatedAssumptionIds: ["assump-sis"],
  },
  {
    assumptionId: "assump-sis",
    name: "Short Integer Solution (SIS)",
    description: "Short Integer Solution hardness.",
    category: "lattice",
    relatedAssumptionIds: ["assump-msis"],
  },
  {
    assumptionId: "assump-hash-preimage",
    name: "Hash preimage resistance",
    description: "Preimage resistance of the underlying hash function family.",
    category: "hash",
    relatedAssumptionIds: ["assump-hash-collision"],
  },
  {
    assumptionId: "assump-hash-collision",
    name: "Hash collision resistance",
    description: "Collision resistance of the underlying hash function family.",
    category: "hash",
    relatedAssumptionIds: ["assump-hash-preimage"],
  },
  {
    assumptionId: "assump-if",
    name: "Integer factorization",
    description: "Hardness of factoring large composite integers (RSA).",
    category: "number-theoretic",
    relatedAssumptionIds: [],
  },
  {
    assumptionId: "assump-dlp",
    name: "Discrete logarithm",
    description: "Hardness of discrete logarithms in finite fields.",
    category: "number-theoretic",
    relatedAssumptionIds: [],
  },
  {
    assumptionId: "assump-ecdlp",
    name: "Elliptic-curve discrete logarithm",
    description: "Hardness of ECDLP on the named curve group.",
    category: "elliptic-curve",
    relatedAssumptionIds: [],
  },
];

const PARAMETER_SETS: ParameterSetReference[] = [
  { parameterSetId: "ps-ml-kem-512", primitiveId: "prim-ml-kem", name: "ML-KEM-512", securityCategory: "1" },
  { parameterSetId: "ps-ml-kem-768", primitiveId: "prim-ml-kem", name: "ML-KEM-768", securityCategory: "3" },
  { parameterSetId: "ps-ml-kem-1024", primitiveId: "prim-ml-kem", name: "ML-KEM-1024", securityCategory: "5" },
  { parameterSetId: "ps-ml-dsa-44", primitiveId: "prim-ml-dsa", name: "ML-DSA-44", securityCategory: "2" },
  { parameterSetId: "ps-ml-dsa-65", primitiveId: "prim-ml-dsa", name: "ML-DSA-65", securityCategory: "3" },
  { parameterSetId: "ps-ml-dsa-87", primitiveId: "prim-ml-dsa", name: "ML-DSA-87", securityCategory: "5" },
  { parameterSetId: "ps-slh-dsa-sha2-128s", primitiveId: "prim-slh-dsa", name: "SLH-DSA-SHA2-128s", securityCategory: "1" },
  { parameterSetId: "ps-slh-dsa-sha2-192s", primitiveId: "prim-slh-dsa", name: "SLH-DSA-SHA2-192s", securityCategory: "3" },
  { parameterSetId: "ps-slh-dsa-sha2-256s", primitiveId: "prim-slh-dsa", name: "SLH-DSA-SHA2-256s", securityCategory: "5" },
  { parameterSetId: "ps-rsa-2048", primitiveId: "prim-rsa", name: "RSA-2048" },
  { parameterSetId: "ps-rsa-3072", primitiveId: "prim-rsa", name: "RSA-3072" },
  { parameterSetId: "ps-rsa-4096", primitiveId: "prim-rsa", name: "RSA-4096" },
  { parameterSetId: "ps-p256", primitiveId: "prim-ecdsa", name: "P-256" },
  { parameterSetId: "ps-p384", primitiveId: "prim-ecdsa", name: "P-384" },
  { parameterSetId: "ps-ed25519", primitiveId: "prim-eddsa", name: "Ed25519" },
  { parameterSetId: "ps-x25519", primitiveId: "prim-ecdh", name: "X25519" },
];

const PRIMITIVES: PrimitiveRecord[] = [
  {
    primitiveId: "prim-ml-kem",
    name: "ML-KEM",
    family: "ML-KEM",
    aliases: ["Kyber", "CRYSTALS-Kyber", "mlkem", "MLKEM"],
    primitiveType: "kem",
    standardizedName: "ML-KEM",
    standard: "FIPS 203",
    quantumClass: "post-quantum",
    intendedProperties: ["IND-CCA2 key encapsulation"],
    assumptionIds: ["assump-mlwe"],
    parameterSetIds: ["ps-ml-kem-512", "ps-ml-kem-768", "ps-ml-kem-1024"],
    notes: ["Parameter sets do not share identical security margins."],
  },
  {
    primitiveId: "prim-ml-dsa",
    name: "ML-DSA",
    family: "ML-DSA",
    aliases: ["Dilithium", "CRYSTALS-Dilithium", "mldsa", "MLDSA"],
    primitiveType: "signature",
    standardizedName: "ML-DSA",
    standard: "FIPS 204",
    quantumClass: "post-quantum",
    intendedProperties: ["EUF-CMA signatures"],
    assumptionIds: ["assump-mlwe", "assump-msis"],
    parameterSetIds: ["ps-ml-dsa-44", "ps-ml-dsa-65", "ps-ml-dsa-87"],
    notes: [],
  },
  {
    primitiveId: "prim-slh-dsa",
    name: "SLH-DSA",
    family: "SLH-DSA",
    aliases: ["SPHINCS+", "SPHINCSPlus", "slhdsa", "SLHDSA"],
    primitiveType: "signature",
    standardizedName: "SLH-DSA",
    standard: "FIPS 205",
    quantumClass: "post-quantum",
    intendedProperties: ["stateless hash-based signatures"],
    assumptionIds: ["assump-hash-preimage", "assump-hash-collision"],
    parameterSetIds: [
      "ps-slh-dsa-sha2-128s",
      "ps-slh-dsa-sha2-192s",
      "ps-slh-dsa-sha2-256s",
    ],
    notes: ["Security tied to hash assumptions, not lattices."],
  },
  {
    primitiveId: "prim-rsa",
    name: "RSA",
    family: "RSA",
    aliases: ["rsaEncryption", "RSASSA-PSS", "sha256WithRSAEncryption"],
    primitiveType: "public-key-encryption",
    standardizedName: "RSA",
    quantumClass: "classical",
    intendedProperties: ["encryption / signatures depending on scheme"],
    assumptionIds: ["assump-if"],
    parameterSetIds: ["ps-rsa-2048", "ps-rsa-3072", "ps-rsa-4096"],
    notes: ["Certificate signature algorithm names are aliases, not subject keys."],
  },
  {
    primitiveId: "prim-ecdsa",
    name: "ECDSA",
    family: "ECC",
    aliases: ["ecdsa-with-SHA256", "ecdsa-with-SHA384", "EC"],
    primitiveType: "signature",
    standardizedName: "ECDSA",
    quantumClass: "classical",
    intendedProperties: ["EUF-CMA signatures on elliptic curves"],
    assumptionIds: ["assump-ecdlp"],
    parameterSetIds: ["ps-p256", "ps-p384"],
    notes: [],
  },
  {
    primitiveId: "prim-ecdh",
    name: "ECDH",
    family: "ECC",
    aliases: ["X25519", "ECDHE", "P-256-ECDH"],
    primitiveType: "key-exchange",
    standardizedName: "ECDH",
    quantumClass: "classical",
    intendedProperties: ["key agreement"],
    assumptionIds: ["assump-ecdlp"],
    parameterSetIds: ["ps-x25519", "ps-p256"],
    notes: [],
  },
  {
    primitiveId: "prim-eddsa",
    name: "EdDSA",
    family: "ECC",
    aliases: ["Ed25519", "Ed448"],
    primitiveType: "signature",
    standardizedName: "EdDSA",
    quantumClass: "classical",
    intendedProperties: ["EUF-CMA signatures"],
    assumptionIds: ["assump-ecdlp"],
    parameterSetIds: ["ps-ed25519"],
    notes: [],
  },
  {
    primitiveId: "prim-hybrid-kem",
    name: "Hybrid KEM",
    family: "HYBRID",
    aliases: ["X25519+ML-KEM", "hybrid-kem", "X25519Kyber768"],
    primitiveType: "hybrid",
    standardizedName: "Hybrid KEM (classical + PQC)",
    quantumClass: "hybrid",
    intendedProperties: ["combined key establishment"],
    assumptionIds: ["assump-mlwe", "assump-ecdlp"],
    parameterSetIds: ["ps-ml-kem-768", "ps-x25519"],
    notes: ["Both component assumptions may independently matter."],
  },
  {
    primitiveId: "prim-hawk",
    name: "HAWK",
    family: "HAWK",
    aliases: ["Hawk", "hawk-signature"],
    primitiveType: "signature",
    standardizedName: "HAWK (NIST PQC signature candidate)",
    quantumClass: "post-quantum",
    intendedProperties: ["EUF-CMA lattice signatures (candidate)"],
    assumptionIds: ["assump-msis"],
    parameterSetIds: [],
    notes: [
      "Not a FIPS standardized algorithm.",
      "Prior public cryptanalysis (e.g. Anthropic HAWK work) targeted this candidate; production impact depends on deployment, not announcement headlines.",
    ],
  },
];

export function getKnowledgeBaseVersion(): string {
  return KNOWLEDGE_BASE_VERSION;
}

export function listAssumptions(): AssumptionRecord[] {
  return ASSUMPTIONS.map((a) => ({ ...a }));
}

export function listPrimitives(): PrimitiveRecord[] {
  return PRIMITIVES.map((p) => ({ ...p, aliases: [...p.aliases] }));
}

export function listParameterSets(): ParameterSetReference[] {
  return PARAMETER_SETS.map((p) => ({ ...p }));
}

export function getAssumption(id: string): AssumptionRecord | undefined {
  return ASSUMPTIONS.find((a) => a.assumptionId === id);
}

export function getPrimitive(id: string): PrimitiveRecord | undefined {
  return PRIMITIVES.find((p) => p.primitiveId === id);
}

export function getParameterSet(id: string): ParameterSetReference | undefined {
  return PARAMETER_SETS.find((p) => p.parameterSetId === id);
}

/** Normalize tokens for alias matching (not a security proof). */
export function normalizeAlgoToken(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "")
    .trim();
}

export function resolvePrimitiveByName(name: string): PrimitiveRecord | undefined {
  const token = normalizeAlgoToken(name);
  if (!token) return undefined;
  let best: { prim: PrimitiveRecord; score: number } | undefined;
  for (const p of PRIMITIVES) {
    const candidates = [p.name, p.standardizedName, p.family, ...p.aliases];
    for (const c of candidates) {
      const n = normalizeAlgoToken(c);
      if (!n) continue;
      let score = 0;
      if (n === token) score = 1000 + n.length;
      else if (token.includes(n)) score = 100 + n.length; // prefer longer substring (hybrid over x25519)
      else if (n.includes(token)) score = 50 + token.length;
      else continue;
      if (!best || score > best.score) best = { prim: p, score };
    }
  }
  return best?.prim;
}

export function resolveParameterSet(
  primitiveId: string,
  nameOrCategory?: string
): ParameterSetReference | undefined {
  if (!nameOrCategory) return undefined;
  const token = normalizeAlgoToken(nameOrCategory);
  const sets = PARAMETER_SETS.filter((p) => p.primitiveId === primitiveId);
  return sets.find((p) => {
    const n = normalizeAlgoToken(p.name);
    const cat = p.securityCategory ? normalizeAlgoToken(p.securityCategory) : "";
    return n === token || token.includes(n) || n.includes(token) || (cat && cat === token);
  });
}

export function assumptionsForPrimitive(primitiveId: string): AssumptionRecord[] {
  const prim = getPrimitive(primitiveId);
  if (!prim) return [];
  return prim.assumptionIds
    .map((id) => getAssumption(id))
    .filter((a): a is AssumptionRecord => Boolean(a));
}
