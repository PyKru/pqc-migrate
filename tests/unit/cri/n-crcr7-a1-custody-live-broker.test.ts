/**
 * N-CRCR7-A1-CUSTODY — live broker verification advance (not A1 complete).
 */
import { afterEach, describe, expect, it } from "vitest";
import {
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
  readFileSync,
  existsSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  attachBrokerCustodyProvenanceMarkers,
  attachLiveBrokerVerifiedCustody,
  buildNCrcr7A1CustodyEvidence,
  createCriStore,
  CriDomainError,
  elevateSourceTrust,
  elevateSourceTrustWithLiveBrokerVerify,
  ingestResearchSource,
  issueBrokerCustodyReceipt,
  LAB_BROKER_MARKER_ACK,
  N_CRCR7_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE,
  N_CRCR7_A1_CUSTODY_STATUS,
  nCrcr7A1CustodyDigest,
  sourceHasBrokerCustody,
  sourceHasLiveBrokerVerifiedCustody,
  verifyBrokerCustodyReceipt,
  verifyLiveBrokerCustody,
} from "../../../cri";
import {
  startEvidenceBroker,
  EvidenceBrokerClient,
} from "../../../cvr/evidence-broker";

const REPO = path.resolve(__dirname, "../../..");
const BROKER_TOKEN = "a1-custody-test-token-32chars!!";
const ARTIFACT_DIR = path.join(REPO, ".cri-store", "a1-custody-artifacts");

function writeArt(name: string, body: unknown): string {
  mkdirSync(ARTIFACT_DIR, { recursive: true });
  const rel = path.join(".cri-store", "a1-custody-artifacts", `${name}.json`);
  writeFileSync(path.join(REPO, rel), JSON.stringify(body));
  return rel;
}

describe("N-CRCR7-A1 live broker custody", () => {
  const dirs: string[] = [];
  const brokers: Array<ReturnType<typeof startEvidenceBroker>> = [];

  afterEach(async () => {
    for (const b of brokers.splice(0)) {
      try {
        await b.close();
      } catch {
        /* ignore */
      }
    }
    for (const d of dirs.splice(0)) {
      try {
        rmSync(d, { recursive: true, force: true });
      } catch {
        /* ignore */
      }
    }
    if (existsSync(ARTIFACT_DIR)) {
      try {
        rmSync(ARTIFACT_DIR, { recursive: true, force: true });
      } catch {
        /* ignore */
      }
    }
  });

  it("status lock: advanced not complete + evidence digest matches", () => {
    expect(N_CRCR7_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE).toBe(false);
    expect(N_CRCR7_A1_CUSTODY_STATUS).toBe(
      "N_CRCR7_A1_LIVE_BROKER_VERIFY_ADVANCED_NOT_COMPLETE",
    );
    const evidence = buildNCrcr7A1CustodyEvidence();
    expect(evidence.cryptographicCustodyComplete).toBe(false);
    expect(evidence.selfCheck).toBe("NOT_APPROVED");
    expect(evidence.nonClaims).toContain("not_a1_cryptographic_custody_complete");
    const onDisk = JSON.parse(
      readFileSync(
        path.join(REPO, "docs/evidence/cri/n-crcr7-a1-custody.json"),
        "utf8",
      ),
    );
    expect(onDisk.digest).toBe(nCrcr7A1CustodyDigest());
    expect(onDisk.status).toBe(N_CRCR7_A1_CUSTODY_STATUS);
  });

  it("receipt MAC verifies; forged mac fails", () => {
    const evidenceId = `evd-${"c".repeat(32)}`;
    const digest = "d".repeat(64);
    const issuedAt = "2026-12-02T00:00:00.000Z";
    const mac = issueBrokerCustodyReceipt(
      BROKER_TOKEN,
      evidenceId,
      digest,
      issuedAt,
    );
    expect(
      verifyBrokerCustodyReceipt(BROKER_TOKEN, {
        evidenceId,
        digest,
        issuedAt,
        receiptMac: mac,
      }),
    ).toBe(true);
    expect(
      verifyBrokerCustodyReceipt(BROKER_TOKEN, {
        evidenceId,
        digest,
        issuedAt,
        receiptMac: "0".repeat(64),
      }),
    ).toBe(false);
    expect(
      verifyBrokerCustodyReceipt("wrong-token-xxxxxxxxxxxxxxx", {
        evidenceId,
        digest,
        issuedAt,
        receiptMac: mac,
      }),
    ).toBe(false);
  });

  it("lab marker attach is not live-verified custody", () => {
    const root = mkdtempSync(path.join(tmpdir(), "a1-lab-"));
    dirs.push(root);
    const store = createCriStore(path.join(root, "store"), { seedCatalog: true });
    const artifact = writeArt("a1-lab", { probe: "lab-only" });
    const { source } = ingestResearchSource(store, REPO, {
      artifactPath: artifact,
      title: "A1 lab markers",
      publishedAt: "2024-01-01",
      seed: "a1-lab",
    });
    const id = `evd-${"e".repeat(32)}`;
    attachBrokerCustodyProvenanceMarkers(store, {
      sourceId: source.id,
      evidenceId: id,
      acknowledgment: LAB_BROKER_MARKER_ACK,
    });
    expect(sourceHasBrokerCustody(store.get().sources[source.id]!)).toBe(true);
    expect(
      sourceHasLiveBrokerVerifiedCustody(
        store.get().sources[source.id]!,
        BROKER_TOKEN,
      ),
    ).toBe(false);
  });

  it("live verify → attach receipt → INTEGRITY_VERIFIED elevation", async () => {
    const root = mkdtempSync(path.join(tmpdir(), "a1-live-"));
    dirs.push(root);
    const sock = path.join(root, "run", "broker.sock");
    mkdirSync(path.dirname(sock), { recursive: true });
    const broker = startEvidenceBroker({
      rootDir: path.join(root, "evidence"),
      socketPath: sock,
      brokerToken: BROKER_TOKEN,
      maxStageBytes: 1024 * 1024,
      mode: "dev",
    });
    brokers.push(broker);
    const client = new EvidenceBrokerClient(sock, BROKER_TOKEN);
    const stage = path.join(root, "payload.bin");
    writeFileSync(stage, "a1-custody-live-bytes");
    const staged = await client.stageEvidence(stage);
    const manifest = await client.commitEvidence(
      staged.stagingId,
      staged.digest,
    );

    const store = createCriStore(path.join(root, "store"), { seedCatalog: true });
    const artifact = writeArt("a1-live", { probe: "live-verify" });
    const { source } = ingestResearchSource(store, REPO, {
      artifactPath: artifact,
      title: "A1 live",
      publishedAt: "2024-01-01",
      seed: "a1-live",
    });

    const prevSock = process.env.CVR_EVIDENCE_BROKER_SOCK;
    const prevToken = process.env.CVR_BROKER_TOKEN;
    const prevOverride = process.env.CRI_IR_INT_01_LAB_OVERRIDE;
    process.env.CVR_EVIDENCE_BROKER_SOCK = sock;
    process.env.CVR_BROKER_TOKEN = BROKER_TOKEN;
    delete process.env.CRI_IR_INT_01_LAB_OVERRIDE;
    try {
      const verified = await elevateSourceTrustWithLiveBrokerVerify(store, {
        sourceId: source.id,
        evidenceId: manifest.evidenceId,
        expectedDigest: manifest.digest,
        rationale: "live broker verified custody",
        acknowledgment: "EXPLICIT_TRUST_ELEVATION_NOT_AUTOMATIC_FROM_INGEST",
        socketPath: sock,
        token: BROKER_TOKEN,
      });
      expect(verified.liveRoundTrip).toBe(true);
      expect(verified.digest).toBe(manifest.digest);
      expect(store.get().sources[source.id]!.trustClass).toBe(
        "INTEGRITY_VERIFIED",
      );
      expect(
        sourceHasLiveBrokerVerifiedCustody(
          store.get().sources[source.id]!,
          BROKER_TOKEN,
        ),
      ).toBe(true);
    } finally {
      if (prevSock === undefined) delete process.env.CVR_EVIDENCE_BROKER_SOCK;
      else process.env.CVR_EVIDENCE_BROKER_SOCK = prevSock;
      if (prevToken === undefined) delete process.env.CVR_BROKER_TOKEN;
      else process.env.CVR_BROKER_TOKEN = prevToken;
      if (prevOverride === undefined) delete process.env.CRI_IR_INT_01_LAB_OVERRIDE;
      else process.env.CRI_IR_INT_01_LAB_OVERRIDE = prevOverride;
    }
  });

  it("forged receipt notes without valid MAC refuse elevation", async () => {
    const root = mkdtempSync(path.join(tmpdir(), "a1-forge-"));
    dirs.push(root);
    const store = createCriStore(path.join(root, "store"), { seedCatalog: true });
    const artifact = writeArt("a1-forge", { probe: "forge" });
    const { source } = ingestResearchSource(store, REPO, {
      artifactPath: artifact,
      title: "A1 forge",
      publishedAt: "2024-01-01",
      seed: "a1-forge",
    });
    const evidenceId = `evd-${"f".repeat(32)}`;
    store.mutate((s) => {
      s.sources[source.id]!.provenance = {
        ...s.sources[source.id]!.provenance,
        retrievalMethod: "evidence-broker-custody",
        notes: [
          `brokerEvidenceId=${evidenceId}`,
          `brokerCustodyDigest=${"a".repeat(64)}`,
          "brokerCustodyIssuedAt=2026-12-02T00:00:00.000Z",
          `brokerCustodyReceipt=v1:${"b".repeat(64)}`,
        ],
      };
    });
    const prevToken = process.env.CVR_BROKER_TOKEN;
    const prevOverride = process.env.CRI_IR_INT_01_LAB_OVERRIDE;
    process.env.CVR_BROKER_TOKEN = BROKER_TOKEN;
    delete process.env.CRI_IR_INT_01_LAB_OVERRIDE;
    try {
      expect(
        sourceHasLiveBrokerVerifiedCustody(
          store.get().sources[source.id]!,
          BROKER_TOKEN,
        ),
      ).toBe(false);
      expect(() =>
        elevateSourceTrust(store, {
          sourceId: source.id,
          trustClass: "INTEGRITY_VERIFIED",
          rationale: "forged receipt",
          acknowledgment: "EXPLICIT_TRUST_ELEVATION_NOT_AUTOMATIC_FROM_INGEST",
        }),
      ).toThrow(CriDomainError);
    } finally {
      if (prevToken === undefined) delete process.env.CVR_BROKER_TOKEN;
      else process.env.CVR_BROKER_TOKEN = prevToken;
      if (prevOverride === undefined) delete process.env.CRI_IR_INT_01_LAB_OVERRIDE;
      else process.env.CRI_IR_INT_01_LAB_OVERRIDE = prevOverride;
    }
  });

  it("unknown evidenceId fails live verify closed", async () => {
    const root = mkdtempSync(path.join(tmpdir(), "a1-miss-"));
    dirs.push(root);
    const sock = path.join(root, "run", "broker.sock");
    mkdirSync(path.dirname(sock), { recursive: true });
    const broker = startEvidenceBroker({
      rootDir: path.join(root, "evidence"),
      socketPath: sock,
      brokerToken: BROKER_TOKEN,
      maxStageBytes: 1024 * 1024,
      mode: "dev",
    });
    brokers.push(broker);
    await expect(
      verifyLiveBrokerCustody(`evd-${"0".repeat(32)}`, {
        socketPath: sock,
        token: BROKER_TOKEN,
      }),
    ).rejects.toMatchObject({ code: "INTEGRITY_FAILED" });
  });

  it("honesty docs refuse A1-complete claims", () => {
    const honesty = readFileSync(
      path.join(REPO, "docs/cvr-01/cri-00/engineering-disposition-honesty.md"),
      "utf8",
    );
    expect(honesty).toMatch(/N-CRCR7-A1/);
    expect(honesty).toMatch(/LIVE_BROKER_VERIFY_ADVANCED_NOT_COMPLETE|not complete/i);
    expect(honesty).not.toMatch(
      /A1 cryptographic custody\s*\*\*complete\*\*|cryptographic custody \/ A1 complete\s*\|\s*\*\*Yes\*\*/i,
    );
    expect(
      existsSync(path.join(REPO, "docs/cvr-01/cri-00/a1-custody-live-broker.md")),
    ).toBe(true);
    const design = readFileSync(
      path.join(REPO, "docs/cvr-01/cri-00/a1-custody-live-broker.md"),
      "utf8",
    );
    expect(design).toMatch(/NOT APPROVED|NOT_APPROVED/);
    expect(design).toMatch(/cryptographicCustodyComplete.*false|not complete/i);
  });

  it("attachLiveBrokerVerifiedCustody writes verifiable receipt notes", async () => {
    const root = mkdtempSync(path.join(tmpdir(), "a1-attach-"));
    dirs.push(root);
    const sock = path.join(root, "run", "broker.sock");
    mkdirSync(path.dirname(sock), { recursive: true });
    const broker = startEvidenceBroker({
      rootDir: path.join(root, "evidence"),
      socketPath: sock,
      brokerToken: BROKER_TOKEN,
      maxStageBytes: 1024 * 1024,
      mode: "dev",
    });
    brokers.push(broker);
    const client = new EvidenceBrokerClient(sock, BROKER_TOKEN);
    const stage = path.join(root, "payload.bin");
    writeFileSync(stage, "attach-receipt-bytes");
    const staged = await client.stageEvidence(stage);
    const manifest = await client.commitEvidence(staged.stagingId);

    const store = createCriStore(path.join(root, "store"), { seedCatalog: true });
    const artifact = writeArt("a1-attach", { probe: "attach" });
    const { source } = ingestResearchSource(store, REPO, {
      artifactPath: artifact,
      title: "A1 attach",
      publishedAt: "2024-01-01",
      seed: "a1-attach",
    });

    await attachLiveBrokerVerifiedCustody(store, {
      sourceId: source.id,
      evidenceId: manifest.evidenceId,
      socketPath: sock,
      token: BROKER_TOKEN,
    });
    const src = store.get().sources[source.id]!;
    expect(sourceHasBrokerCustody(src)).toBe(true);
    expect(sourceHasLiveBrokerVerifiedCustody(src, BROKER_TOKEN)).toBe(true);
    expect(src.provenance.notes?.some((n) => /^brokerCustodyReceipt=v1:/i.test(n))).toBe(
      true,
    );
  });
});
