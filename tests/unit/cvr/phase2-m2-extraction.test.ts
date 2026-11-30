/**
 * CVR-01 Phase 2 M2 — structured claim extraction.
 */
import { describe, expect, it, beforeEach } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  CvrCaseService,
  CvrCaseStore,
  CvrDomainError,
} from "../../../cvr";
import {
  ingestResearchArtifact,
  extractClaimsFromDisclosure,
} from "../../../cvr/research";

const REPO = path.resolve(__dirname, "../../..");
const FIX = "tests/fixtures/cvr-phase2";

describe("Phase 2 M2 — claim extraction", () => {
  let store: CvrCaseStore;
  let service: CvrCaseService;
  let caseId: string;

  beforeEach(() => {
    store = new CvrCaseStore(mkdtempSync(path.join(tmpdir(), "cvr-p2-m2-")));
    service = new CvrCaseService(store);
    caseId = service.createCase({
      label: "m2",
      synthetic: true,
      seed: "m2-case",
    }).case.caseId;
  });

  function ingest(name: string, seed: string) {
    return ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/${name}`,
        sourceId: "src-cvr-synthetic",
        seed,
      },
      { repoRoot: REPO },
    );
  }

  it("1. multiple claims in one disclosure", () => {
    const d = ingest("multi-claim.json", "m2-multi");
    const r = extractClaimsFromDisclosure(
      service,
      caseId,
      d.disclosure.disclosureId,
    );
    expect(r.claims).toHaveLength(2);
    expect(r.claims.map((c) => c.algorithmFamily).sort()).toEqual([
      "ECDH",
      "RSA",
    ]);
  });

  it("2. missing parameter sets remain unknown", () => {
    const d = ingest("missing-params.json", "m2-miss");
    const r = extractClaimsFromDisclosure(
      service,
      caseId,
      d.disclosure.disclosureId,
    );
    expect(r.claims[0]!.parameterSetKnown).toBe(false);
    expect(r.claims[0]!.parameterSet).toBeUndefined();
  });

  it("3. contradictory parameters — treated as unknown with warning", () => {
    const d = ingest("plain.txt", "m2-contra-d");
    const r = extractClaimsFromDisclosure(
      service,
      caseId,
      d.disclosure.disclosureId,
      {
        structuredClaims: [
          {
            seed: "contra",
            primitive: "ML-KEM",
            parameterSet: "ML-KEM-512",
            parameterSetKnown: false,
            evidenceReferences: ["manual"],
          },
        ],
      },
    );
    expect(r.claims[0]!.parameterSetKnown).toBe(false);
    expect(r.warnings.some((w) => /contradictory/i.test(w))).toBe(true);
  });

  it("4. abstract versus technical-body extraction warning", () => {
    const d = ingest("sensational-pq-break.json", "m2-abs");
    const r = extractClaimsFromDisclosure(
      service,
      caseId,
      d.disclosure.disclosureId,
    );
    expect(r.warnings.some((w) => /abstract|headline|body/i.test(w))).toBe(
      true,
    );
    expect(r.claims[0]!.parameterSet).toBe("ML-KEM-512");
  });

  it("5. model-assisted uncertainty kept low confidence", () => {
    const d = ingest("plain.txt", "m2-model-d");
    const r = extractClaimsFromDisclosure(
      service,
      caseId,
      d.disclosure.disclosureId,
      {
        defaultOrigin: "MODEL_ASSISTED",
        refuseHumanReviewedLabel: true,
        structuredClaims: [
          {
            seed: "model-1",
            primitive: "Kyber",
            claimedOutcome: "unclear",
            evidenceReferences: ["model"],
          },
        ],
      },
    );
    expect(r.claims[0]!.extractionOrigin).toBe("MODEL_ASSISTED");
    expect(r.claims[0]!.extractionConfidence).toBe("low");
    expect(r.claims[0]!.expertReviewState).toBe("REQUIRED");
  });

  it("6. unsupported claims — headline-only refuses invention", () => {
    const d = ingest("headline-only.json", "m2-head");
    expect(() =>
      extractClaimsFromDisclosure(service, caseId, d.disclosure.disclosureId),
    ).toThrow(/no extractable structured claims/i);
  });

  it("7. false human-review labeling refused", () => {
    const d = ingest("plain.txt", "m2-human-d");
    expect(() =>
      extractClaimsFromDisclosure(service, caseId, d.disclosure.disclosureId, {
        refuseHumanReviewedLabel: true,
        structuredClaims: [
          {
            seed: "fake-human",
            extractionOrigin: "HUMAN_REVIEWED",
            evidenceReferences: ["x"],
            primitive: "AES",
          },
        ],
      }),
    ).toThrow(/HUMAN_REVIEWED/i);
  });

  it("8. cross-case claim substitution refused", () => {
    const other = service.createCase({
      label: "other",
      synthetic: true,
      seed: "m2-other",
    }).case.caseId;
    const d = ingest("plain.txt", "m2-xcase-d");
    expect(() =>
      extractClaimsFromDisclosure(service, caseId, d.disclosure.disclosureId, {
        structuredClaims: [
          {
            seed: "xcase",
            evidenceReferences: [`case:${other}:claim:xyz`],
            primitive: "AES",
          },
        ],
      }),
    ).toThrow(CvrDomainError);
    try {
      extractClaimsFromDisclosure(service, caseId, d.disclosure.disclosureId, {
        structuredClaims: [
          {
            seed: "xcase2",
            evidenceReferences: [`case:${other}:claim:xyz`],
            primitive: "AES",
          },
        ],
      });
    } catch (e) {
      expect((e as CvrDomainError).code).toBe("CROSS_CASE_ISOLATION");
    }
  });
});
