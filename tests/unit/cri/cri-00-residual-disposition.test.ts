/**
 * CRI-00 residual disposition honesty — machine evidence + IR-INT gates.
 */
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, afterEach, describe, expect, it } from "vitest";
import {
  CRI_00_ENGINEERING_DISPOSITION_STATUS,
  CRI_00_FINDING_IDS,
  CRI_00_INDEPENDENT_REVIEW_TIP,
  CRI_00_INDEPENDENT_VERDICT,
  CRI_00_PACK_DOCUMENTS,
  CRI_00_RESIDUAL_DISPOSITION_STATUS,
  CRI_00_TRACKING_STATUS,
  assertCri00DispositionEvidenceConsistent,
  buildCri00ResidualDispositionEvidence,
  cri00ResidualDispositionDigest,
} from "../../../cri/cri-00-residual-disposition";
import {
  attachBrokerCustodyProvenanceMarkers,
  BROKER_EVIDENCE_ID_NOTE_RE,
  createCriStore,
  elevateSourceTrust,
  ingestResearchSource,
  LAB_BROKER_MARKER_ACK,
  sourceHasBrokerCustody,
} from "../../../cri";
import { CriDomainError } from "../../../cri/errors";
import { CvrCaseService, CvrCaseStore } from "../../../cvr";
import { ingestResearchArtifact } from "../../../cvr/research";
import { WebAuthnService, randomCredentialId } from "../../../cvr/identity";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const FIX = "tests/fixtures/cvr-phase2";
const ARTIFACT_DIR = path.join(REPO, ".cri-store", "cri00-honesty-artifacts");

afterAll(() => {
  if (existsSync(ARTIFACT_DIR)) {
    rmSync(ARTIFACT_DIR, { recursive: true, force: true });
  }
});

function readRepo(rel: string): string {
  return readFileSync(path.join(REPO, rel), "utf8");
}

function writeArt(name: string, body: unknown): string {
  mkdirSync(ARTIFACT_DIR, { recursive: true });
  const rel = path.join(".cri-store", "cri00-honesty-artifacts", `${name}.json`);
  writeFileSync(path.join(REPO, rel), JSON.stringify(body));
  return rel;
}

describe("CRI-00 residual disposition honesty lock", () => {
  it("keeps organizational disposition incomplete and zero acceptances", () => {
    const evidence = buildCri00ResidualDispositionEvidence();
    expect(evidence.residualDispositionStatus).toBe(
      "CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE",
    );
    expect(evidence.residualDispositionStatus).toBe(
      CRI_00_RESIDUAL_DISPOSITION_STATUS,
    );
    expect(evidence.engineeringStatus).toBe(
      "CRI_00_ENGINEERING_DISPOSITION_HONESTY_COMPLETE",
    );
    expect(evidence.engineeringStatus).toBe(
      CRI_00_ENGINEERING_DISPOSITION_STATUS,
    );
    expect(evidence.trackingStatus).toBe(CRI_00_TRACKING_STATUS);
    expect(evidence.acceptedRiskCount).toBe(0);
    expect(evidence.ownerVerifiedCount).toBe(0);
    expect(evidence.findingsPendingAuthority).toEqual([...CRI_00_FINDING_IDS]);
    expect(evidence.independentReviewTip).toBe(CRI_00_INDEPENDENT_REVIEW_TIP);
    expect(evidence.independentVerdict).toBe(CRI_00_INDEPENDENT_VERDICT);
    expect(evidence.nonClaims).toContain("not_organizational_disposition_complete");
    expect(evidence.nonClaims).toContain("not_self_approved");
  });

  it("evidence JSON matches module exports and digest", () => {
    const onDisk = assertCri00DispositionEvidenceConsistent(REPO);
    expect(onDisk.digest).toBe(cri00ResidualDispositionDigest());
    expect(onDisk.digest).toMatch(/^[a-f0-9]{64}$/);
  });

  it("pack documents exist and preserve incomplete disposition + honesty status", () => {
    for (const rel of CRI_00_PACK_DOCUMENTS) {
      const full = path.join(REPO, rel);
      expect(existsSync(full), rel).toBe(true);
      const body = readRepo(rel);
      expect(body).toContain("CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE");
    }
    const honesty = readRepo(
      "docs/cvr-01/cri-00/engineering-disposition-honesty.md",
    );
    expect(honesty).toContain(CRI_00_ENGINEERING_DISPOSITION_STATUS);
    expect(honesty).toContain("NOT APPROVED");
    expect(honesty).not.toMatch(/ACCEPTED_RISK[^\\n]*recorded/i);
    expect(honesty).toContain("L-CRCR3-02");
    expect(honesty).toContain("L-CRCR3-03");
    expect(honesty).toContain("L-CRCR3-04");
    expect(honesty).toMatch(/evidence-broker-custody/);
    expect(honesty).toMatch(/module-private|non-exported|not exported/i);
    expect(honesty).toMatch(/not suite-wide|opt-in per test|file-local/i);
    expect(honesty).toMatch(/N-CRCR7-02/);
    expect(honesty).toMatch(/N-CRCR7-03/);
    expect(honesty).toMatch(/evd-\[0-9a-f\]\{32\}|evd-\[hex32\]|broker-shaped/i);
    // Historical 39/3 skip residual closed for suite skips; tip locks 42/0.
    expect(honesty).toMatch(/42\s+pass(?:ed)?\s*\/\s*0\s+skip/i);
  });

  it("L-CRCR3-04: package.json does not suite-wide set LAB_OVERRIDE", () => {
    const pkg = JSON.parse(readRepo("package.json")) as {
      scripts: Record<string, string>;
    };
    for (const key of ["test", "test:coverage", "test:cri"] as const) {
      expect(pkg.scripts[key], key).not.toMatch(/CRI_IR_INT_01_LAB_OVERRIDE/);
    }
  });

  it("F-CRCR3-01: decision-facing pack current-tense matches post-remediation tip", () => {
    const decisionFacing = [
      "docs/cvr-01/cri-00/canonical-evidence-index.md",
      "docs/cvr-01/cri-00/decision-dossiers.md",
      "docs/cvr-01/cri-00/decision-execution-register.md",
      "docs/cvr-01/cri-00/organizational-decision-readiness.md",
      "docs/cvr-01/cri-00/rpqm-77-escalation-package.md",
      "docs/cvr-01/cri-00/approval-readiness.md",
      "docs/cvr-01/cri-00/interim-restriction-assurance.md",
      "docs/cvr-01/cri-00/executive-decision-sheet.md",
      "docs/cvr-01/cri-00/external-handoff-record.md",
      "docs/cvr-01/cri-00/external-decision-monitoring.md",
      "docs/cvr-01/cri-00/engineering-disposition-honesty.md",
    ];

    // Stale *current-tense* assertions that must not reappear as tip reality.
    // Historical @ ff9682c labels may still say documentation-only.
    const staleCurrent = [
      /IR-INT-01[^\n]*`DOCUMENTED_ONLY`/,
      /IR-INT-01 — `DOCUMENTED_ONLY`/,
      // Prose Documentation-only as IR-INT-01 *current* status (truth tables / status cells).
      /\| IR-INT-01 \| Documentation-only \|/i,
      /IR-INT-01\s*[|:—\-]\s*Documentation-only(?!\s+IR-INT-01 posture)/i,
      /assurance:\s*\*\*documentation only\*\*/i,
      /Gate is `SOCK && REQUIRE`; REQUIRE-alone allows sync ingest/,
      /Probe-confirmed: REQUIRE alone allows local write/,
      /ARP-06: TEST_MODE works under NODE_ENV=production/,
      /No runtime integrity-trusted gate/,
      /prod ban policy-only/,
      /Helpers gated on TEST_MODE; no NODE_ENV fail-closed/,
      /lines: SOCK && REQUIRE throw/,
    ];

    for (const rel of decisionFacing) {
      const body = readRepo(rel);
      // Strip historical-labeled segments so ff9682c documentation-only prose is allowed.
      const currentTense = body
        .split("\n")
        .filter((line) => !/historical\s*@\s*`?ff9682c`?/i.test(line))
        .join("\n");
      for (const re of staleCurrent) {
        expect(currentTense, `${rel} matches stale ${re}`).not.toMatch(re);
      }
    }

    // Positive current-tip anchors.
    const dossiers = readRepo("docs/cvr-01/cri-00/decision-dossiers.md");
    expect(dossiers).toContain("Current tip technical state");
    expect(dossiers).toMatch(/CVR_BROKER_REQUIRE=1`? alone fails closed|fails closed on sync/);
    expect(dossiers).toMatch(/NODE_ENV=production/);

    const index = readRepo("docs/cvr-01/cri-00/canonical-evidence-index.md");
    expect(index).toContain("PARTIALLY_TECHNICALLY_ENFORCED");
    expect(index).toMatch(/fails closed on sync ingest/);
    expect(index).toMatch(/IR-INT-01 \| Lab partial/);

    const monitoring = readRepo(
      "docs/cvr-01/cri-00/external-decision-monitoring.md",
    );
    expect(monitoring).toMatch(/IR-INT-01 \| Lab partial/);
    expect(monitoring).toContain("PARTIALLY_TECHNICALLY_ENFORCED");

    const rpqm = readRepo("docs/cvr-01/cri-00/rpqm-77-escalation-package.md");
    expect(rpqm).not.toMatch(/IR-INT-01 \| F-TB-IR-04 \| `DOCUMENTED_ONLY`/);
    expect(rpqm).toMatch(/PARTIALLY_TECHNICALLY_ENFORCED/);
  });

  it("preserves historical Phase-2 IR verdict language", () => {
    const findings = readRepo(
      "docs/cvr-01/phase-2-trust-boundary-independent-review/findings-and-limitations.md",
    );
    expect(findings).toContain("F-TB-IR-01");
    expect(findings).toContain("CVR_BROKER_REQUIRE=1");
    const boundary = readRepo("docs/evidence/external/ASSURANCE-BOUNDARY.md");
    expect(boundary).toMatch(/not third-party certification/i);
  });
});

describe("CRI-00 IR-INT honesty controls", () => {
  const dirs: string[] = [];
  afterEach(() => {
    for (const d of dirs.splice(0)) {
      try {
        rmSync(d, { recursive: true, force: true });
      } catch {
        /* ignore */
      }
    }
  });

  it("IR-INT-01: refuses INTEGRITY_VERIFIED without broker or lab override", () => {
    const root = mkdtempSync(path.join(tmpdir(), "cri00-ir01-"));
    dirs.push(root);
    const store = createCriStore(path.join(root, "store"), { seedCatalog: true });
    const artifact = writeArt("ir-int-01", { probe: "cri00", n: 1 });
    const { source } = ingestResearchSource(store, REPO, {
      artifactPath: artifact,
      title: "IR-INT-01 lab",
      publishedAt: "2024-01-01",
      seed: "cri00-ir01",
    });
    expect(sourceHasBrokerCustody(source)).toBe(false);

    const envMut = process.env as NodeJS.ProcessEnv & {
      NODE_ENV?: string;
      CRI_IR_INT_01_LAB_OVERRIDE?: string;
    };
    const prevOverride = envMut.CRI_IR_INT_01_LAB_OVERRIDE;
    const prevNode = envMut.NODE_ENV;
    delete envMut.CRI_IR_INT_01_LAB_OVERRIDE;
    // L-CRCR3-04: NODE_ENV=test must NOT auto-allow elevation.
    envMut.NODE_ENV = "test";
    try {
      let code: string | undefined;
      try {
        elevateSourceTrust(store, {
          sourceId: source.id,
          trustClass: "INTEGRITY_VERIFIED",
          rationale: "must refuse",
          acknowledgment: "EXPLICIT_TRUST_ELEVATION_NOT_AUTOMATIC_FROM_INGEST",
        });
      } catch (e) {
        expect(e).toBeInstanceOf(CriDomainError);
        code = (e as CriDomainError).code;
      }
      expect(code).toBe("PROMOTION_REFUSED");
    } finally {
      if (prevOverride === undefined) delete envMut.CRI_IR_INT_01_LAB_OVERRIDE;
      else envMut.CRI_IR_INT_01_LAB_OVERRIDE = prevOverride;
      if (prevNode === undefined) {
        delete (envMut as { NODE_ENV?: string }).NODE_ENV;
      } else envMut.NODE_ENV = prevNode;
    }
  });

  it("L-CRCR3-02 / N-CRCR7-02: soft / non-broker-shaped ids refuse; broker-shaped markers work", () => {
    const root = mkdtempSync(path.join(tmpdir(), "cri00-l02-"));
    dirs.push(root);
    const store = createCriStore(path.join(root, "store"), { seedCatalog: true });
    const artifact = writeArt("l-crcr3-02", { probe: "soft-broker", n: 2 });
    const { source } = ingestResearchSource(store, REPO, {
      artifactPath: artifact,
      title: "L-CRCR3-02",
      publishedAt: "2024-01-01",
      seed: "cri00-l02",
    });

    // Soft substring spoof (historical L-CRCR3-02 weakness) must fail.
    store.mutate((s) => {
      s.sources[source.id].provenance = {
        ...s.sources[source.id].provenance,
        retrievalMethod: "local-file",
        notes: [
          "this looks like broker custody",
          "brokerEvidenceId=", // empty / malformed
        ],
      };
    });
    expect(sourceHasBrokerCustody(store.get().sources[source.id])).toBe(false);

    store.mutate((s) => {
      s.sources[source.id].provenance = {
        ...s.sources[source.id].provenance,
        retrievalMethod: "local-file",
        notes: ["brokerEvidenceId=spoofed12345678"],
      };
    });
    // Method must be exact evidence-broker-custody — note alone insufficient.
    expect(sourceHasBrokerCustody(store.get().sources[source.id])).toBe(false);

    // N-CRCR7-02: non-broker-shaped id refused even with correct method.
    store.mutate((s) => {
      s.sources[source.id].provenance = {
        ...s.sources[source.id].provenance,
        retrievalMethod: "evidence-broker-custody",
        notes: ["brokerEvidenceId=labEvidence9abc"],
      };
    });
    expect(sourceHasBrokerCustody(store.get().sources[source.id])).toBe(false);
    expect(BROKER_EVIDENCE_ID_NOTE_RE.test("brokerEvidenceId=labEvidence9abc")).toBe(
      false,
    );

    expect(() =>
      attachBrokerCustodyProvenanceMarkers(store, {
        sourceId: source.id,
        evidenceId: "labEvidence9abc",
        acknowledgment: LAB_BROKER_MARKER_ACK,
      }),
    ).toThrow(/broker-shaped|evd-/i);

    const labBrokerId = `evd-${"a".repeat(32)}`;
    attachBrokerCustodyProvenanceMarkers(store, {
      sourceId: source.id,
      evidenceId: labBrokerId,
      acknowledgment: LAB_BROKER_MARKER_ACK,
    });
    expect(sourceHasBrokerCustody(store.get().sources[source.id])).toBe(true);

    // N-CRCR7-A1: structured markers alone no longer unlock INTEGRITY_VERIFIED.
    const envMut = process.env as NodeJS.ProcessEnv & {
      CRI_IR_INT_01_LAB_OVERRIDE?: string;
      CVR_BROKER_TOKEN?: string;
    };
    const prevOverride = envMut.CRI_IR_INT_01_LAB_OVERRIDE;
    const prevToken = envMut.CVR_BROKER_TOKEN;
    delete envMut.CRI_IR_INT_01_LAB_OVERRIDE;
    delete envMut.CVR_BROKER_TOKEN;
    try {
      let code: string | undefined;
      try {
        elevateSourceTrust(store, {
          sourceId: source.id,
          trustClass: "INTEGRITY_VERIFIED",
          rationale: "markers alone must refuse under A1",
          acknowledgment: "EXPLICIT_TRUST_ELEVATION_NOT_AUTOMATIC_FROM_INGEST",
        });
      } catch (e) {
        code = (e as { code?: string }).code;
      }
      expect(code).toBe("PROMOTION_REFUSED");
      expect(store.get().sources[source.id].trustClass).not.toBe(
        "INTEGRITY_VERIFIED",
      );
    } finally {
      if (prevOverride === undefined) delete envMut.CRI_IR_INT_01_LAB_OVERRIDE;
      else envMut.CRI_IR_INT_01_LAB_OVERRIDE = prevOverride;
      if (prevToken === undefined) delete envMut.CVR_BROKER_TOKEN;
      else envMut.CVR_BROKER_TOKEN = prevToken;
    }
  });

  it("N-CRCR7-02: attach helper requires lab acknowledgment", () => {
    const root = mkdtempSync(path.join(tmpdir(), "cri00-n-crcr7-02-ack-"));
    dirs.push(root);
    const store = createCriStore(path.join(root, "store"), { seedCatalog: true });
    const artifact = writeArt("n-crcr7-02-ack", { probe: "ack", n: 1 });
    const { source } = ingestResearchSource(store, REPO, {
      artifactPath: artifact,
      title: "N-CRCR7-02 ack",
      publishedAt: "2024-01-01",
      seed: "cri00-n02-ack",
    });
    expect(() =>
      attachBrokerCustodyProvenanceMarkers(store, {
        sourceId: source.id,
        evidenceId: `evd-${"b".repeat(32)}`,
        acknowledgment: "WRONG_ACK" as typeof LAB_BROKER_MARKER_ACK,
      }),
    ).toThrow(/LAB_ONLY_NOT_CRYPTOGRAPHIC_CUSTODY/i);
  });

  it("N-CRCR7-03: related TBEAR + medium-hardening packs re-run (42 pass / 0 skip)", () => {
    // Soft-note close: lock the related CVR packs that prior IR did not re-run.
    // OS-isolation cases no longer skipIf — sudo fixture; tip is 29+13=42 / 0 skip.
    expect(
      existsSync(
        path.join(REPO, "tests/unit/cvr/phase2-trust-boundary-elimination.test.ts"),
      ),
    ).toBe(true);
    expect(
      existsSync(
        path.join(REPO, "tests/unit/cvr/phase2-medium-residual-hardening.test.ts"),
      ),
    ).toBe(true);
    const tbear = readRepo(
      "tests/unit/cvr/phase2-trust-boundary-elimination.test.ts",
    );
    expect(tbear).not.toMatch(/it\.skipIf\s*\(\s*!hasOsUsers/);
    expect(tbear).toMatch(/cvr-evidence/);
    expect(tbear).toMatch(/passwordless sudo|fail closed/i);
    const honesty = readRepo(
      "docs/cvr-01/cri-00/engineering-disposition-honesty.md",
    );
    expect(honesty).toMatch(/N-CRCR7-03/);
    expect(honesty).toMatch(/42\s+pass(?:ed)?\s*\/\s*0\s+skip/i);
    expect(honesty).toMatch(
      /phase2-trust-boundary-elimination|test:cvr:tbear/i,
    );
    expect(honesty).toMatch(/phase2-medium-residual-hardening/i);
  });

  it("L-CRCR3-03: public sync ingest options do not expose allowDespiteBrokerRequire", () => {
    const ingestSrc = readRepo("capabilities/assurance/research/ingest.ts");
    expect(ingestSrc).toMatch(
      /export interface IngestResearchOptions \{[^}]*repoRoot\?: string;[^}]*\}/,
    );
    expect(ingestSrc).not.toMatch(
      /export interface IngestResearchOptions \{[^}]*allowDespiteBrokerRequire/,
    );
    expect(ingestSrc).toContain("ingestResearchArtifactInternal");
    expect(ingestSrc).toContain("BrokerStagingIngestOptions");
    // N-CRCR7-01: public path must rebuild an allowlisted options object.
    expect(ingestSrc).toMatch(
      /repoRoot:\s*options\.repoRoot/,
    );
  });

  it("N-CRCR7-01: smuggled allowDespiteBrokerRequire is ignored on public ingest", () => {
    const root = mkdtempSync(path.join(tmpdir(), "cri00-n-crcr7-01-"));
    dirs.push(root);
    const store = new CvrCaseStore(path.join(root, "cvr"));
    const service = new CvrCaseService(store);
    const caseId = service.createCase({
      label: "n-crcr7-01",
      synthetic: true,
      seed: "cri00-n-crcr7-01",
    }).case.caseId;

    const prevReq = process.env.CVR_BROKER_REQUIRE;
    const prevSock = process.env.CVR_EVIDENCE_BROKER_SOCK;
    process.env.CVR_BROKER_REQUIRE = "1";
    delete process.env.CVR_EVIDENCE_BROKER_SOCK;
    try {
      const smuggled = {
        repoRoot: REPO,
        allowDespiteBrokerRequire: true,
      } as unknown as { repoRoot?: string };
      expect(() =>
        ingestResearchArtifact(
          service,
          store,
          caseId,
          {
            artifactPath: `${FIX}/sensational-pq-break.json`,
            sourceId: "src-cvr-synthetic",
            seed: "cri00-n-crcr7-01-smuggle",
          },
          smuggled,
        ),
      ).toThrow(/broker custody required/i);
    } finally {
      if (prevReq === undefined) delete process.env.CVR_BROKER_REQUIRE;
      else process.env.CVR_BROKER_REQUIRE = prevReq;
      if (prevSock === undefined) delete process.env.CVR_EVIDENCE_BROKER_SOCK;
      else process.env.CVR_EVIDENCE_BROKER_SOCK = prevSock;
    }
  });

  it("IR-INT-02: REQUIRE=1 alone blocks sync ingest", () => {
    const root = mkdtempSync(path.join(tmpdir(), "cri00-ir02-"));
    dirs.push(root);
    const store = new CvrCaseStore(path.join(root, "cvr"));
    const service = new CvrCaseService(store);
    const caseId = service.createCase({
      label: "ir-int-02",
      synthetic: true,
      seed: "cri00-ir02",
    }).case.caseId;

    const prevReq = process.env.CVR_BROKER_REQUIRE;
    const prevSock = process.env.CVR_EVIDENCE_BROKER_SOCK;
    process.env.CVR_BROKER_REQUIRE = "1";
    delete process.env.CVR_EVIDENCE_BROKER_SOCK;
    try {
      expect(() =>
        ingestResearchArtifact(
          service,
          store,
          caseId,
          {
            artifactPath: `${FIX}/sensational-pq-break.json`,
            sourceId: "src-cvr-synthetic",
            seed: "cri00-ir02-req",
          },
          { repoRoot: REPO },
        ),
      ).toThrow(/broker custody required/i);
    } finally {
      if (prevReq === undefined) delete process.env.CVR_BROKER_REQUIRE;
      else process.env.CVR_BROKER_REQUIRE = prevReq;
      if (prevSock === undefined) delete process.env.CVR_EVIDENCE_BROKER_SOCK;
      else process.env.CVR_EVIDENCE_BROKER_SOCK = prevSock;
    }
  });

  it("IR-INT-03: test helpers refuse under NODE_ENV=production", () => {
    const wa = new WebAuthnService({
      rpName: "test",
      rpID: "localhost",
      origin: "http://localhost",
      requireUserVerification: false,
      challengeTtlMs: 60_000,
    });
    const envMut = process.env as NodeJS.ProcessEnv & {
      NODE_ENV?: string;
      CVR_IDENTITY_TEST_MODE?: string;
    };
    const prevNode = envMut.NODE_ENV;
    const prevTest = envMut.CVR_IDENTITY_TEST_MODE;
    envMut.NODE_ENV = "production";
    envMut.CVR_IDENTITY_TEST_MODE = "1";
    try {
      expect(() =>
        wa.injectVerifiedCredentialForTest({
          credentialId: randomCredentialId(),
          identityKey: "issuer|sub",
          publicKey: Buffer.alloc(32),
          counter: 0,
          transports: [],
          createdAt: new Date().toISOString(),
        }),
      ).toThrow(/NODE_ENV=production/i);
    } finally {
      if (prevNode === undefined) {
        delete (envMut as { NODE_ENV?: string }).NODE_ENV;
      } else envMut.NODE_ENV = prevNode;
      if (prevTest === undefined) delete envMut.CVR_IDENTITY_TEST_MODE;
      else envMut.CVR_IDENTITY_TEST_MODE = prevTest;
    }
  });
});
