/**
 * CVR-01 Phase 2 M3 — claim normalization / parameter-set precision.
 */
import { describe, expect, it, beforeEach } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { CvrCaseService, CvrCaseStore, newCvrId } from "../../../cvr";
import { normalizeClaim } from "../../../cvr/research";

describe("Phase 2 M3 — normalization", () => {
  let service: CvrCaseService;
  let caseId: string;
  let disclosureId: string;

  beforeEach(() => {
    const store = new CvrCaseStore(
      mkdtempSync(path.join(tmpdir(), "cvr-p2-m3-")),
    );
    service = new CvrCaseService(store);
    caseId = service.createCase({
      label: "m3",
      synthetic: true,
      seed: "m3-case",
    }).case.caseId;
    disclosureId = service.ingestDisclosure(caseId, {
      sourceId: "src-cvr-synthetic",
      sourceType: "synthetic-lab",
      title: "norm",
      publisher: "lab",
      content: "norm-body",
      seed: "m3-disc",
    }).disclosure.disclosureId;
  });

  function add(partial: Record<string, unknown>, seed: string) {
    const claimId = newCvrId("claim", { seed });
    service.addClaim(caseId, {
      claimId,
      disclosureId,
      claimType: "test",
      evidenceReferences: ["t"],
      extractionMethod: "test",
      expertReviewStatus: "pending",
      confidence: "medium",
      limitations: [],
      ...partial,
    } as never);
    return claimId;
  }

  it("1. parameter-set isolation ML-KEM-512", () => {
    const id = add(
      {
        algorithmFamily: "ML-KEM",
        parameterSet: "ML-KEM-512",
        parameterSetKnown: true,
        outcomeCategory: "PARAMETER_SET_SPECIFIC_RESULT",
      },
      "m3-ps",
    );
    const n = normalizeClaim(service, caseId, id);
    expect(n.parameterSet).toBe("ML-KEM-512");
    expect(n.outOfScope).toEqual(
      expect.arrayContaining(["ML-KEM-768", "ML-KEM-1024"]),
    );
  });

  it("2. reduced-round isolation", () => {
    const id = add(
      {
        algorithmFamily: "AES",
        parameterSet: "AES-128",
        parameterSetKnown: true,
        outcomeCategory: "REDUCED_ROUND_RESULT",
        experimentalConditions: "r=4",
      },
      "m3-rr",
    );
    const n = normalizeClaim(service, caseId, id);
    expect(n.reducedRound).toBe(true);
    expect(n.outOfScope).toEqual(
      expect.arrayContaining(["full-round / full-parameter cryptanalysis"]),
    );
  });

  it("3. RSA operation distinction", () => {
    const sign = add(
      {
        algorithmFamily: "RSA",
        construction: "RSA-PSS",
        claimType: "signature-cryptanalysis",
        parameterSetKnown: true,
        parameterSet: "RSA-2048",
      },
      "m3-rsa-s",
    );
    const kt = add(
      {
        algorithmFamily: "RSA",
        construction: "RSA-OAEP",
        parameterSetKnown: true,
        parameterSet: "RSA-2048",
      },
      "m3-rsa-k",
    );
    expect(normalizeClaim(service, caseId, sign).primitiveCategory).toBe(
      "RSA_SIGNATURES",
    );
    expect(normalizeClaim(service, caseId, kt).primitiveCategory).toBe(
      "RSA_KEY_TRANSPORT",
    );
  });

  it("4. ECDH/ECDSA distinction", () => {
    const ecdh = add(
      { algorithmFamily: "ECDH", parameterSetKnown: true, parameterSet: "P-256" },
      "m3-ecdh",
    );
    const ecdsa = add(
      {
        algorithmFamily: "ECDSA",
        parameterSetKnown: true,
        parameterSet: "P-256",
      },
      "m3-ecdsa",
    );
    expect(normalizeClaim(service, caseId, ecdh).primitiveCategory).toBe("ECDH");
    expect(normalizeClaim(service, caseId, ecdsa).primitiveCategory).toBe(
      "ECDSA",
    );
  });

  it("5. KEM/signature distinction", () => {
    const kem = add(
      {
        algorithmFamily: "ML-KEM",
        parameterSet: "ML-KEM-768",
        parameterSetKnown: true,
      },
      "m3-kem",
    );
    const sig = add(
      {
        algorithmFamily: "ML-DSA",
        parameterSet: "ML-DSA-65",
        parameterSetKnown: true,
      },
      "m3-sig",
    );
    expect(normalizeClaim(service, caseId, kem).primitiveCategory).toBe(
      "POST_QUANTUM_KEM",
    );
    expect(normalizeClaim(service, caseId, sig).primitiveCategory).toBe(
      "POST_QUANTUM_SIGNATURE",
    );
  });

  it("6. TLS cipher-suite versus negotiated KEX", () => {
    const id = add(
      {
        algorithmFamily: "TLS_AES_128_GCM_SHA256",
        protocolContext: "TLS 1.3 cipher suite",
        parameterSetKnown: false,
      },
      "m3-tls",
    );
    const n = normalizeClaim(service, caseId, id);
    expect(
      n.warnings.some((w) => /cipher-suite|negotiated KEX/i.test(w)),
    ).toBe(true);
  });

  it("7. theoretical versus practical", () => {
    const id = add(
      {
        algorithmFamily: "ML-KEM",
        parameterSet: "ML-KEM-512",
        parameterSetKnown: true,
        outcomeCategory: "THEORETICAL_CRYPTOANALYSIS",
        claimedOutcome: "theoretical asymptotic note",
      },
      "m3-th",
    );
    const n = normalizeClaim(service, caseId, id);
    expect(n.theoreticalOnly).toBe(true);
    expect(n.outOfScope).toEqual(
      expect.arrayContaining(["practical deployment compromise"]),
    );
  });

  it("8. implementation side-channel versus mathematical break", () => {
    const id = add(
      {
        algorithmFamily: "ECDH",
        parameterSetKnown: true,
        parameterSet: "P-256",
        outcomeCategory: "IMPLEMENTATION_SIDE_CHANNEL",
      },
      "m3-sc",
    );
    const n = normalizeClaim(service, caseId, id);
    expect(n.implementationSideChannel).toBe(true);
    expect(n.outOfScope).toEqual(
      expect.arrayContaining([
        "mathematical break of the underlying primitive",
      ]),
    );
  });

  it("9. unknown scope preservation", () => {
    const id = add(
      { algorithmFamily: "ML-KEM", parameterSetKnown: false },
      "m3-unk",
    );
    const n = normalizeClaim(service, caseId, id);
    expect(n.parameterSetKnown).toBe(false);
    expect(n.warnings.some((w) => /unknown/i.test(w))).toBe(true);
  });

  it("10. conflicting research sources stay claim-local", () => {
    const a = add(
      {
        algorithmFamily: "ML-KEM",
        parameterSet: "ML-KEM-512",
        parameterSetKnown: true,
        outcomeCategory: "ASYMPTOTIC_RESULT",
      },
      "m3-c1",
    );
    const b = add(
      {
        algorithmFamily: "ML-KEM",
        parameterSet: "ML-KEM-512",
        parameterSetKnown: true,
        outcomeCategory: "PRACTICAL_ATTACK_DEMONSTRATED",
        counterevidence: ["conflicts with asymptotic-only peer"],
      },
      "m3-c2",
    );
    expect(normalizeClaim(service, caseId, a).outcomeCategory).toBe(
      "ASYMPTOTIC_RESULT",
    );
    expect(normalizeClaim(service, caseId, b).outcomeCategory).toBe(
      "PRACTICAL_ATTACK_DEMONSTRATED",
    );
  });

  it("11. scope broadening refused without new evidence (normalization view)", () => {
    const id = add(
      {
        algorithmFamily: "ML-KEM",
        parameterSet: "ML-KEM-512",
        parameterSetKnown: true,
      },
      "m3-br",
    );
    const n = normalizeClaim(service, caseId, id);
    expect(n.outOfScope).not.toContain("ML-KEM-512");
    expect(n.outOfScope).toEqual(
      expect.arrayContaining(["ML-KEM-768", "ML-KEM-1024"]),
    );
  });
});
