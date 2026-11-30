/**
 * Independent SEM-01 / SEM-02 re-verification probe.
 * Adversarial verification only — does not remediate production code.
 *
 * Verdict vocabulary:
 *   SEM_INDEPENDENTLY_VERIFIED | SEM_READY_AFTER_REMEDIATION | SEM_NOT_VERIFIED | BLOCKED
 */
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  runDiscovery,
  discoveryInventoryToCbom,
  ingestPassiveTelemetryRoots,
  deduplicateAssets,
} from "../discovery";
import { correlatePassiveEvents } from "../discovery/collectors/passive-network/correlate";
import { correlatedToObservations } from "../discovery/collectors/passive-network/to-observations";
import { matchFindingsToInventory } from "../intelligence/match";
import type { CryptographicFinding } from "../intelligence/types";
import { KNOWLEDGE_BASE_VERSION } from "../intelligence/types";

type Result = "PASS" | "FAIL" | "PARTIAL";

interface Case {
  id: string;
  title: string;
  expected: string;
  actual: string;
  result: Result;
  severityIfFailed: "Critical" | "High" | "Medium" | "Low";
  evidence: string;
}

const cases: Case[] = [];

async function withTemp(
  files: Record<string, string>,
  fn: (dir: string) => Promise<void>,
): Promise<void> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "sem-ind-"));
  try {
    for (const [rel, body] of Object.entries(files)) {
      const full = path.join(dir, rel);
      await fs.mkdir(path.dirname(full), { recursive: true });
      await fs.writeFile(full, body, "utf8");
    }
    await fn(dir);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
}

function finding(
  id: string,
  title: string,
  relationships: CryptographicFinding["relationships"],
): CryptographicFinding {
  return {
    id,
    title,
    summary: title,
    sourceReferences: [],
    findingType: "standards-deprecation",
    attackModel: {
      classicalAttacker: true,
      quantumAttacker: false,
      passive: true,
      active: false,
      offline: true,
      online: false,
      asymptotic: false,
      concrete: true,
      demonstrated: false,
      complexityNotes: [],
    },
    securityImpact: "lab",
    relationships,
    applicabilityConditions: [],
    status: "SOURCE_VERIFIED",
    confidence: { level: "medium", rationale: ["independent-review"] },
    knowledgeBaseVersion: KNOWLEDGE_BASE_VERSION,
    synthetic: true,
  };
}

async function main(): Promise<void> {
  const reviewedCommit = process.env.REVIEW_COMMIT ?? "unknown";
  const startedAt = new Date().toISOString();

  // --- Challenge A: Hybrid negotiated KEX + RSA certificate ---
  await withTemp(
    {
      "zeek/ssl.jsonl":
        JSON.stringify({
          uid: "Chyb",
          version: "TLSv13",
          cipher: "TLS_AES_128_GCM_SHA256",
          curve: "X25519MLKEM768",
          server_name: "hyb-rsa.example",
          established: true,
          server_key_alg: "rsaEncryption",
          server_sig_alg: "sha256WithRSAEncryption",
          "id.resp_h": "10.70.1.1",
          "id.resp_p": 443,
        }) + "\n",
    },
    async (dir) => {
      const inv = await runDiscovery({
        filesystemRoots: [],
        passiveTelemetryRoots: [dir],
        includeCollectors: ["passive-network"],
      });
      const a = inv.assets.find((x) => (x.endpoint ?? "").includes("hyb-rsa.example"));
      const kexOk =
        Boolean(a?.negotiatedKeyExchange?.match(/ML-KEM|X25519/i)) &&
        !/rsa/i.test(a?.negotiatedKeyExchange ?? "");
      const certOk = /rsa/i.test(a?.certificatePublicKeyAlgorithm ?? "");
      const algOk =
        Boolean(a?.algorithm?.match(/ML-KEM|X25519/i)) && !/rsa/i.test(a?.algorithm ?? "");
      const familyOk = a?.algorithmFamily === "ML-KEM";
      cases.push({
        id: "SEM-IND-01",
        title: "Hybrid negotiated KEX with RSA certificate",
        expected:
          "negotiatedKeyExchange hybrid/PQC; certificatePublicKeyAlgorithm RSA; algorithm≠RSA; quantum follows KEX",
        actual: `alg=${a?.algorithm}; kex=${a?.negotiatedKeyExchange}; certPk=${a?.certificatePublicKeyAlgorithm}; family=${a?.algorithmFamily}; q=${a?.quantumClassification}`,
        result: kexOk && certOk && algOk && familyOk ? "PASS" : "FAIL",
        severityIfFailed: "High",
        evidence: "runDiscovery inventory fields after Zeek ingest",
      });
    },
  );

  // --- Challenge B: Classical KEX + RSA cert ---
  await withTemp(
    {
      "zeek/ssl.jsonl":
        JSON.stringify({
          uid: "Cclass",
          version: "TLSv12",
          cipher: "TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256",
          curve: "x25519",
          server_name: "class-rsa.example",
          established: true,
          server_key_alg: "rsaEncryption",
          "id.resp_h": "10.70.2.1",
          "id.resp_p": 443,
        }) + "\n",
    },
    async (dir) => {
      const inv = await runDiscovery({
        filesystemRoots: [],
        passiveTelemetryRoots: [dir],
        includeCollectors: ["passive-network"],
      });
      const a = inv.assets.find((x) => (x.endpoint ?? "").includes("class-rsa.example"));
      const noRsaKex = !/rsa/i.test(a?.negotiatedKeyExchange ?? "");
      const classical =
        /x25519|ecdhe/i.test(a?.negotiatedKeyExchange ?? "") ||
        /x25519|ecdhe/i.test(a?.algorithm ?? "");
      cases.push({
        id: "SEM-IND-02",
        title: "Classical negotiated KEX with RSA certificate",
        expected: "Classical KEX recorded; RSA cert separate; no RSA key-exchange inference",
        actual: `alg=${a?.algorithm}; kex=${a?.negotiatedKeyExchange}; certPk=${a?.certificatePublicKeyAlgorithm}`,
        result:
          classical && noRsaKex && /rsa/i.test(a?.certificatePublicKeyAlgorithm ?? "")
            ? "PASS"
            : "FAIL",
        severityIfFailed: "High",
        evidence: "TLS 1.2 ECDHE + rsaEncryption certificate",
      });
    },
  );

  // --- Challenge C: Hybrid offered, classical selected ---
  await withTemp(
    {
      "zeek/ssl.jsonl":
        JSON.stringify({
          uid: "Coffer",
          version: "TLSv13",
          cipher: "TLS_AES_128_GCM_SHA256",
          client_supported_groups: "x25519,X25519MLKEM768,secp256r1",
          curve: "x25519",
          server_name: "offer-class.example",
          established: true,
          "id.resp_h": "10.70.3.1",
          "id.resp_p": 443,
        }) + "\n",
    },
    async (dir) => {
      const ingested = await ingestPassiveTelemetryRoots([dir], {
        maxFileBytes: 1_000_000,
        maxRecords: 50,
        ingestedAt: "2026-06-02T00:00:00.000Z",
      });
      const ev = ingested.events.find((e) => e.tls?.serverName === "offer-class.example");
      const inv = await runDiscovery({
        filesystemRoots: [],
        passiveTelemetryRoots: [dir],
        includeCollectors: ["passive-network"],
      });
      const a = inv.assets.find((x) => (x.endpoint ?? "").includes("offer-class.example"));
      const offersVisible =
        (ev?.tls?.advertisedKeyExchangeGroups?.some((g) => /MLKEM/i.test(g)) ?? false) &&
        (a?.offeredKeyExchangeGroups?.some((g) => /MLKEM/i.test(g)) ?? false);
      const noNegHybrid = !/ML-KEM|MLKEM/i.test(a?.negotiatedKeyExchange ?? "");
      const selectedClassical = /x25519/i.test(a?.selectedKeyExchangeGroup ?? "");
      cases.push({
        id: "SEM-IND-03",
        title: "Hybrid offered but classical selected",
        expected: "Offers retained; selected classical; no negotiated hybrid/PQC claim",
        actual: `offers=${JSON.stringify(a?.offeredKeyExchangeGroups)}; selected=${a?.selectedKeyExchangeGroup}; kex=${a?.negotiatedKeyExchange}`,
        result: offersVisible && noNegHybrid && selectedClassical ? "PASS" : "FAIL",
        severityIfFailed: "High",
        evidence: "adapter advertisedKeyExchangeGroups + inventory offeredKeyExchangeGroups",
      });
    },
  );

  // --- Challenge D: Hybrid offered, incomplete handshake ---
  await withTemp(
    {
      "zeek/ssl.jsonl":
        JSON.stringify({
          uid: "Cinc",
          version: "TLSv13",
          cipher: "",
          client_supported_groups: "x25519,X25519MLKEM768",
          server_name: "offer-inc.example",
          established: false,
          history: "Sh",
          "id.resp_h": "10.70.4.1",
          "id.resp_p": 443,
        }) + "\n",
    },
    async (dir) => {
      const inv = await runDiscovery({
        filesystemRoots: [],
        passiveTelemetryRoots: [dir],
        includeCollectors: ["passive-network"],
      });
      const a = inv.assets.find((x) => (x.endpoint ?? "").includes("offer-inc.example"));
      const offers = a?.offeredKeyExchangeGroups?.some((g) => /MLKEM/i.test(g)) ?? false;
      const noKex = a?.negotiatedKeyExchange === undefined;
      const incomplete = a?.handshakeCompleteness === "incomplete";
      const noPqClass = a?.quantumClassification !== "QUANTUM_RESISTANT";
      cases.push({
        id: "SEM-IND-04",
        title: "Hybrid offered with incomplete handshake",
        expected: "Offers only; selected/negotiated unknown; incomplete; no PQC-negotiated claim",
        actual: `offers=${JSON.stringify(a?.offeredKeyExchangeGroups)}; kex=${a?.negotiatedKeyExchange}; hs=${a?.handshakeCompleteness}; q=${a?.quantumClassification}`,
        result: offers && noKex && incomplete && noPqClass ? "PASS" : "FAIL",
        severityIfFailed: "High",
        evidence: "established=false, empty cipher → incomplete",
      });
    },
  );

  // --- Challenge E: Certificate-only (TLS 1.3 cipher, RSA cert, no group) ---
  await withTemp(
    {
      "zeek/ssl.jsonl":
        JSON.stringify({
          uid: "Ccerto",
          version: "TLSv13",
          cipher: "TLS_AES_128_GCM_SHA256",
          server_name: "cert-only.example",
          established: true,
          server_key_alg: "rsaEncryption",
          server_sig_alg: "sha256WithRSAEncryption",
          "id.resp_h": "10.70.5.1",
          "id.resp_p": 443,
        }) + "\n",
    },
    async (dir) => {
      const inv = await runDiscovery({
        filesystemRoots: [],
        passiveTelemetryRoots: [dir],
        includeCollectors: ["passive-network"],
      });
      const a = inv.assets.find((x) => (x.endpoint ?? "").includes("cert-only.example"));
      cases.push({
        id: "SEM-IND-05",
        title: "Certificate-only evidence (no selected group)",
        expected: "Cert PK/sig recorded; negotiated KEX unknown; no invented KEX from cipher",
        actual: `kex=${a?.negotiatedKeyExchange}; selected=${a?.selectedKeyExchangeGroup}; certPk=${a?.certificatePublicKeyAlgorithm}; meaning=${a?.metadata?.algorithmMeaning}`,
        result:
          a?.negotiatedKeyExchange === undefined &&
          a?.selectedKeyExchangeGroup === undefined &&
          /rsa/i.test(a?.certificatePublicKeyAlgorithm ?? "") &&
          a?.metadata?.algorithmMeaning === "certificate-public-key"
            ? "PASS"
            : "FAIL",
        severityIfFailed: "High",
        evidence: "TLS 1.3 cipher without curve",
      });
    },
  );

  // --- Challenge F: Conflicting observations ---
  await withTemp(
    {
      "zeek/ssl.jsonl":
        [
          {
            uid: "Cconf1",
            version: "TLSv13",
            cipher: "TLS_AES_128_GCM_SHA256",
            curve: "x25519",
            server_name: "conflict.example",
            established: true,
            server_key_alg: "rsaEncryption",
            cert_chain_fps:
              "dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd",
            "id.resp_h": "10.70.6.1",
            "id.resp_p": 443,
            sensor: "s1",
          },
          {
            uid: "Cconf2",
            version: "TLSv13",
            cipher: "TLS_AES_128_GCM_SHA256",
            curve: "X25519MLKEM768",
            server_name: "conflict.example",
            established: true,
            server_key_alg: "id-ecPublicKey",
            cert_chain_fps:
              "dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd",
            "id.resp_h": "10.70.6.1",
            "id.resp_p": 443,
            sensor: "s2",
          },
        ]
          .map((r) => JSON.stringify(r))
          .join("\n") + "\n",
    },
    async (dir) => {
      const inv = await runDiscovery({
        filesystemRoots: [],
        passiveTelemetryRoots: [dir],
        includeCollectors: ["passive-network"],
      });
      const a = inv.assets.find((x) => (x.endpoint ?? "").includes("conflict.example"));
      const hasConflict = (a?.conflicts?.length ?? 0) > 0;
      cases.push({
        id: "SEM-IND-06",
        title: "Conflicting observations surfaced",
        expected: "conflicts[] non-empty for differing KEX/cert PK; no silent single-value collapse without record",
        actual: `conflicts=${JSON.stringify(a?.conflicts)}; kex=${a?.negotiatedKeyExchange}; certPk=${a?.certificatePublicKeyAlgorithm}`,
        result: hasConflict ? "PASS" : "FAIL",
        severityIfFailed: "High",
        evidence: "deduplicateAssets SCALAR_CONFLICT_KEYS",
      });
    },
  );

  // --- Challenge G: Stale — no silent overwrite ---
  {
    const older = {
      observationId: "obs-old",
      provisionalId: "p",
      asset: {
        assetType: "tls-endpoint" as const,
        algorithm: "x25519",
        negotiatedKeyExchange: "x25519",
        certificatePublicKeyAlgorithm: "rsaEncryption",
        roles: ["tls" as const],
        fingerprintSha256:
          "eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee",
        endpoint: "stale.example:443",
        discoverySources: ["passive-network:zeek"],
        evidence: [
          {
            collectorId: "passive-network",
            collectorVersion: "0.1.0",
            runId: "r",
            observedAt: "2026-01-01T00:00:00.000Z",
            scopeId: "passive-telemetry",
            method: "zeek:tls-handshake",
            observationKind: "PARSED_FROM_TELEMETRY" as const,
            sourceReference: "/old",
            confidence: 0.8,
            notes: [],
          },
        ],
        observationKind: "PARSED_FROM_TELEMETRY" as const,
        quantumClassification: "QUANTUM_VULNERABLE" as const,
        migrationPriority: 70,
        classificationReasons: [],
        relatedAssetIds: [] as string[],
      },
    };
    const newer = {
      observationId: "obs-new",
      provisionalId: "p",
      asset: {
        ...older.asset,
        algorithm: "X25519+ML-KEM",
        negotiatedKeyExchange: "X25519+ML-KEM",
        certificatePublicKeyAlgorithm: "id-ecPublicKey",
        evidence: [
          {
            ...older.asset.evidence[0]!,
            observedAt: "2026-06-01T00:00:00.000Z",
            sourceReference: "/new",
          },
        ],
      },
    };
    const merged = deduplicateAssets([older, newer], "2026-06-02T00:00:00.000Z");
    const a = merged[0];
    const preserved = a?.negotiatedKeyExchange === "x25519";
    const conflicted = a?.conflicts?.some((c) => /negotiatedKeyExchange/i.test(c)) ?? false;
    cases.push({
      id: "SEM-IND-07",
      title: "Stale/conflicting merge — no silent overwrite",
      expected: "First-established scalar retained; conflict recorded for differing newer value",
      actual: `kex=${a?.negotiatedKeyExchange}; conflicts=${JSON.stringify(a?.conflicts)}`,
      result: preserved && conflicted ? "PASS" : "FAIL",
      severityIfFailed: "Medium",
      evidence: "identity.ts fill-missing + SCALAR_CONFLICT_KEYS (no recency winner)",
    });
  }

  // --- Challenge H: CBOM semantic preservation ---
  await withTemp(
    {
      "zeek/ssl.jsonl":
        JSON.stringify({
          uid: "Ccbom",
          version: "TLSv13",
          cipher: "TLS_AES_128_GCM_SHA256",
          curve: "X25519MLKEM768",
          client_supported_groups: "x25519,X25519MLKEM768",
          server_name: "cbom.example",
          established: true,
          server_key_alg: "rsaEncryption",
          server_sig_alg: "sha256WithRSAEncryption",
          "id.resp_h": "10.70.8.1",
          "id.resp_p": 443,
        }) + "\n",
    },
    async (dir) => {
      const inv = await runDiscovery({
        filesystemRoots: [],
        passiveTelemetryRoots: [dir],
        includeCollectors: ["passive-network"],
      });
      const bom = discoveryInventoryToCbom(inv);
      const comp = bom.components.find((c) =>
        (c.externalReferences ?? []).some((r) => r.url.includes("cbom.example")),
      );
      const props = Object.fromEntries((comp?.properties ?? []).map((p) => [p.name, p.value]));
      const kexProp = props["pqcmigrate:negotiatedKeyExchange"];
      const certProp =
        props["pqcmigrate:certificatePublicKeyAlgorithm"] ??
        props["pqcmigrate:publicKeyAlgorithm"];
      const offers = props["pqcmigrate:offeredKeyExchangeGroups"];
      const pkIsCert = /rsa/i.test(certProp ?? "") && !/ML-KEM/i.test(certProp ?? "");
      const kexIsHybrid = /ML-KEM/i.test(kexProp ?? "");
      cases.push({
        id: "SEM-IND-08",
        title: "CBOM semantic preservation",
        expected:
          "negotiatedKeyExchange hybrid; publicKey/certificatePublicKeyAlgorithm RSA; offers present; no KEX in publicKeyAlgorithm",
        actual: `kex=${kexProp}; cert=${certProp}; offers=${offers}; meaning=${props["pqcmigrate:algorithmMeaning"]}`,
        result: kexIsHybrid && pkIsCert && /MLKEM/i.test(offers ?? "") ? "PASS" : "FAIL",
        severityIfFailed: "High",
        evidence: "discoveryInventoryToCbom properties",
      });
    },
  );

  // --- Challenge I: Intelligence dimension matching ---
  await withTemp(
    {
      "zeek/ssl.jsonl":
        JSON.stringify({
          uid: "Cintel",
          version: "TLSv13",
          cipher: "TLS_AES_128_GCM_SHA256",
          curve: "X25519MLKEM768",
          server_name: "intel.example",
          established: true,
          server_key_alg: "rsaEncryption",
          "id.resp_h": "10.70.9.1",
          "id.resp_p": 443,
        }) + "\n",
    },
    async (dir) => {
      const inv = await runDiscovery({
        filesystemRoots: [],
        passiveTelemetryRoots: [dir],
        includeCollectors: ["passive-network"],
      });
      const asset = inv.assets.find((x) => (x.endpoint ?? "").includes("intel.example"))!;
      const hybridOnKex = finding("f-hyb", "hybrid on KEX", [
        {
          strength: "MAY_AFFECT",
          targetKind: "primitive",
          targetId: "prim-hybrid-kem",
          rationale: "KEX only",
          evidenceRefs: [],
          inventoryProperty: "negotiatedKeyExchange",
        },
      ]);
      const rsaOnCert = finding("f-rsa-cert", "RSA on cert PK", [
        {
          strength: "DIRECTLY_AFFECTS",
          targetKind: "primitive",
          targetId: "prim-rsa",
          rationale: "cert PK",
          evidenceRefs: [],
          inventoryProperty: "certificatePublicKeyAlgorithm",
        },
      ]);
      const rsaOnKex = finding("f-rsa-kex", "RSA wrongly on KEX", [
        {
          strength: "DIRECTLY_AFFECTS",
          targetKind: "primitive",
          targetId: "prim-rsa",
          rationale: "must miss",
          evidenceRefs: [],
          inventoryProperty: "negotiatedKeyExchange",
        },
      ]);
      const m1 = matchFindingsToInventory([hybridOnKex], [asset]);
      const m2 = matchFindingsToInventory([rsaOnCert], [asset]);
      const m3 = matchFindingsToInventory([rsaOnKex], [asset]).filter(
        (m) => m.relationshipStrength !== "NOT_APPLICABLE",
      );
      cases.push({
        id: "SEM-IND-09",
        title: "Intelligence matches correct cryptographic dimension",
        expected: "Hybrid↔KEX hit; RSA↔cert PK hit; RSA↔KEX miss",
        actual: `hybridHits=${m1.length}; rsaCertHits=${m2.length}; rsaKexHits=${m3.length}`,
        result: m1.length >= 1 && m2.length >= 1 && m3.length === 0 ? "PASS" : "FAIL",
        severityIfFailed: "High",
        evidence: "inventoryProperty scoping in intelligence/match.ts",
      });
    },
  );

  // --- Challenge J: Suricata path — hybrid + RSA (cross-adapter) ---
  await withTemp(
    {
      "suricata/eve.jsonl":
        JSON.stringify({
          event_type: "tls",
          timestamp: "2026-06-02T00:00:00.000Z",
          src_ip: "10.0.0.1",
          dest_ip: "10.70.10.1",
          dest_port: 443,
          tls: {
            sni: "suri-hyb.example",
            version: "TLS 1.3",
            cipher: "TLS_AES_128_GCM_SHA256",
            curve: "X25519MLKEM768",
            certificate_key_alg: "rsaEncryption",
            certificate_sig_alg: "sha256WithRSAEncryption",
            client_supported_groups: "x25519,X25519MLKEM768",
          },
        }) + "\n",
    },
    async (dir) => {
      const inv = await runDiscovery({
        filesystemRoots: [],
        passiveTelemetryRoots: [dir],
        includeCollectors: ["passive-network"],
      });
      const a = inv.assets.find((x) => (x.endpoint ?? "").includes("suri-hyb.example"));
      const ok =
        /ML-KEM/i.test(a?.negotiatedKeyExchange ?? "") &&
        /rsa/i.test(a?.certificatePublicKeyAlgorithm ?? "") &&
        (a?.offeredKeyExchangeGroups?.some((g) => /MLKEM/i.test(g)) ?? false);
      cases.push({
        id: "SEM-IND-10",
        title: "Suricata adapter preserves SEM separation",
        expected: "Same SEM-01/02 semantics on Suricata EVE as Zeek",
        actual: `kex=${a?.negotiatedKeyExchange}; certPk=${a?.certificatePublicKeyAlgorithm}; offers=${JSON.stringify(a?.offeredKeyExchangeGroups)}`,
        result: ok ? "PASS" : "FAIL",
        severityIfFailed: "High",
        evidence: "suricata.ts extractOfferedGroupsFromRecord + to-observations",
      });
    },
  );

  // --- Challenge K: Offers must not enter default intelligence tokens ---
  await withTemp(
    {
      "zeek/ssl.jsonl":
        JSON.stringify({
          uid: "Ccap",
          version: "TLSv13",
          cipher: "TLS_AES_128_GCM_SHA256",
          client_supported_groups: "X25519MLKEM768,x25519",
          curve: "x25519",
          server_name: "cap-only.example",
          established: true,
          "id.resp_h": "10.70.11.1",
          "id.resp_p": 443,
        }) + "\n",
    },
    async (dir) => {
      const inv = await runDiscovery({
        filesystemRoots: [],
        passiveTelemetryRoots: [dir],
        includeCollectors: ["passive-network"],
      });
      const asset = inv.assets.find((x) => (x.endpoint ?? "").includes("cap-only.example"))!;
      const hybridFinding = finding("f-offer-hyb", "hybrid via offer only", [
        {
          strength: "DIRECTLY_AFFECTS",
          targetKind: "primitive",
          targetId: "prim-hybrid-kem",
          rationale: "must not match via offers alone under default tokens",
          evidenceRefs: [],
          // unconstrained — default token set
        },
      ]);
      const hits = matchFindingsToInventory([hybridFinding], [asset]).filter(
        (m) => m.relationshipStrength !== "NOT_APPLICABLE",
      );
      // negotiated is classical x25519 → hybrid primitive should NOT match
      cases.push({
        id: "SEM-IND-11",
        title: "Offered hybrid does not satisfy hybrid finding via default tokens",
        expected: "No hybrid match when only offers contain ML-KEM and selected is classical",
        actual: `kex=${asset.negotiatedKeyExchange}; offers=${JSON.stringify(asset.offeredKeyExchangeGroups)}; hits=${hits.length}`,
        result: hits.length === 0 ? "PASS" : "FAIL",
        severityIfFailed: "High",
        evidence: "assetAlgoTokens excludes offeredKeyExchangeGroups",
      });
    },
  );

  // --- Challenge L: Selected group present but handshake incomplete → no negotiated ---
  await withTemp(
    {
      "zeek/ssl.jsonl":
        JSON.stringify({
          uid: "Cselinc",
          version: "TLSv13",
          cipher: "TLS_AES_128_GCM_SHA256",
          curve: "X25519MLKEM768",
          server_name: "sel-inc.example",
          established: false,
          "id.resp_h": "10.70.12.1",
          "id.resp_p": 443,
        }) + "\n",
    },
    async (dir) => {
      const ingested = await ingestPassiveTelemetryRoots([dir], {
        maxFileBytes: 1_000_000,
        maxRecords: 50,
        ingestedAt: "2026-06-02T00:00:00.000Z",
      });
      const ev = ingested.events.find((e) => e.tls?.serverName === "sel-inc.example");
      const inv = await runDiscovery({
        filesystemRoots: [],
        passiveTelemetryRoots: [dir],
        includeCollectors: ["passive-network"],
      });
      const a = inv.assets.find((x) => (x.endpoint ?? "").includes("sel-inc.example"));
      // With cipher present + established=false → handshakeStatus failed (not incomplete)
      const noNeg = a?.negotiatedKeyExchange === undefined;
      const selectedSeen = Boolean(ev?.tls?.selectedKeyExchangeGroup);
      cases.push({
        id: "SEM-IND-12",
        title: "Selected group without established handshake → no negotiated KEX",
        expected: "selected may be present; negotiatedKeyExchange remains unset unless established",
        actual: `hs=${ev?.tls?.handshakeStatus}; selected=${ev?.tls?.selectedKeyExchangeGroup}; kex=${a?.negotiatedKeyExchange}; assetHs=${a?.handshakeCompleteness}`,
        result: selectedSeen && noNeg ? "PASS" : "FAIL",
        severityIfFailed: "High",
        evidence: "to-observations requires handshakeStatus===established",
      });
    },
  );

  const pass = cases.filter((c) => c.result === "PASS").length;
  const fail = cases.filter((c) => c.result === "FAIL").length;
  const partial = cases.filter((c) => c.result === "PARTIAL").length;
  const highFails = cases.filter((c) => c.result === "FAIL" && c.severityIfFailed === "High");

  let verdict: string;
  if (fail === 0 && partial === 0) {
    verdict = "SEM_INDEPENDENTLY_VERIFIED";
  } else if (highFails.length === 0 && fail === 0) {
    verdict = "SEM_INDEPENDENTLY_VERIFIED"; // only PARTIALs of non-blocking — still require zero FAIL
  } else if (highFails.length > 0) {
    verdict = "SEM_READY_AFTER_REMEDIATION";
  } else {
    verdict = "SEM_NOT_VERIFIED";
  }
  // Strict: any FAIL → not independently verified for SEM
  if (fail > 0) {
    verdict =
      highFails.length > 0 ? "SEM_READY_AFTER_REMEDIATION" : "SEM_NOT_VERIFIED";
  }

  const outDir = path.resolve("docs/evidence/discovery/passive-network-sem-reverification");
  await fs.mkdir(outDir, { recursive: true });
  const payload = {
    kind: "pqc-migrate-sem-independent-reverification",
    reviewedCommit,
    packageVersion: "0.1.0",
    startedAt,
    finishedAt: new Date().toISOString(),
    verdict,
    summary: { pass, fail, partial, total: cases.length },
    cases,
  };
  await fs.writeFile(path.join(outDir, "results.json"), JSON.stringify(payload, null, 2));

  const md = [
    `# SEM-01 / SEM-02 Independent Re-verification`,
    ``,
    `**Verdict:** \`${verdict}\``,
    `**Reviewed commit:** \`${reviewedCommit}\``,
    `**Package:** 0.1.0`,
    `**Finished:** ${payload.finishedAt}`,
    ``,
    `## Summary`,
    ``,
    `PASS=${pass} FAIL=${fail} PARTIAL=${partial} TOTAL=${cases.length}`,
    ``,
    `| ID | Result | Title |`,
    `|----|--------|-------|`,
    ...cases.map((c) => `| ${c.id} | **${c.result}** | ${c.title} |`),
    ``,
    ...cases.flatMap((c) => [
      `### ${c.id} — ${c.result}`,
      `- Expected: ${c.expected}`,
      `- Actual: ${c.actual}`,
      `- Evidence: ${c.evidence}`,
      ``,
    ]),
  ].join("\n");
  await fs.writeFile(path.join(outDir, "results.md"), md);

  console.log(md);
  console.log(`\nWrote ${outDir}/results.{json,md}`);
  console.log(`VERDICT=${verdict}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
