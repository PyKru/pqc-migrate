import { createDefaultPolicy, type CryptographicPolicy } from "./index";

export type PolicyPackId =
  | "default"
  | "finance-strict"
  | "healthcare-hndl"
  | "hybrid-pilot"
  | "pq-cutover";

export interface PolicyPack {
  id: PolicyPackId;
  label: string;
  description: string;
  policy: CryptographicPolicy;
  certificatePolicy: {
    autoReplace: false;
    requireAuthorization: true;
    allowPqLeafWithoutPilot: false;
  };
  algorithmRetirement: {
    denySilentDowngrade: true;
    rsa2048RetirementRequiresHybridEvidence: boolean;
  };
}

export function loadPolicyPack(id: PolicyPackId = "default"): PolicyPack {
  const base = createDefaultPolicy();
  const certificatePolicy = {
    autoReplace: false as const,
    requireAuthorization: true as const,
    allowPqLeafWithoutPilot: false as const,
  };

  switch (id) {
    case "finance-strict":
      return {
        id,
        label: "Finance strict",
        description: "No explicit downgrades; hybrid required before RSA retirement.",
        policy: {
          ...base,
          allowExplicitDowngrade: false,
          minKem: "ML-KEM-768",
          minSignature: "ML-DSA-65",
        },
        certificatePolicy,
        algorithmRetirement: {
          denySilentDowngrade: true,
          rsa2048RetirementRequiresHybridEvidence: true,
        },
      };
    case "healthcare-hndl":
      return {
        id,
        label: "Healthcare HNDL",
        description: "Prioritize long-lived confidentiality; ML-KEM-1024 preferred.",
        policy: {
          ...base,
          allowExplicitDowngrade: false,
          minKem: "ML-KEM-1024",
          minSignature: "ML-DSA-65",
        },
        certificatePolicy,
        algorithmRetirement: {
          denySilentDowngrade: true,
          rsa2048RetirementRequiresHybridEvidence: true,
        },
      };
    case "hybrid-pilot":
      return {
        id,
        label: "Hybrid pilot",
        description: "Allow documented explicit downgrades for lab pilots only.",
        policy: {
          ...base,
          allowExplicitDowngrade: true,
          allowedDowngrades: [{ from: "ML-KEM-768", to: "ML-KEM-512" }],
        },
        certificatePolicy,
        algorithmRetirement: {
          denySilentDowngrade: true,
          rsa2048RetirementRequiresHybridEvidence: false,
        },
      };
    case "pq-cutover":
      return {
        id,
        label: "PQ cutover",
        description: "PQ-only writes require prior hybrid evidence and authorization.",
        policy: {
          ...base,
          allowExplicitDowngrade: false,
          minKem: "ML-KEM-768",
          minSignature: "ML-DSA-65",
        },
        certificatePolicy,
        algorithmRetirement: {
          denySilentDowngrade: true,
          rsa2048RetirementRequiresHybridEvidence: true,
        },
      };
    default:
      return {
        id: "default",
        label: "Default",
        description: "Safe defaults for Foundation Release.",
        policy: base,
        certificatePolicy,
        algorithmRetirement: {
          denySilentDowngrade: true,
          rsa2048RetirementRequiresHybridEvidence: true,
        },
      };
  }
}

export function listPolicyPacks(): Array<{ id: PolicyPackId; label: string }> {
  return (
    [
      "default",
      "finance-strict",
      "healthcare-hndl",
      "hybrid-pilot",
      "pq-cutover",
    ] as PolicyPackId[]
  ).map((id) => ({ id, label: loadPolicyPack(id).label }));
}
