import path from "node:path";
import { NextResponse } from "next/server";
import { assessDiscovery, loadRiskWeights } from "@migration/assessment";
import { assessEncryptedData, discoverCryptoEstate } from "@migration/discovery";
import { buildSequencingReport } from "@migration/planning/dependency-map";
import { inventoryCertificates } from "../../../../infrastructure/certificates/inventory";
import { assessTlsConfigs } from "../../../../infrastructure/tls/assess";
import {
  createDefaultPolicy,
  enforceNegotiation,
  evaluateSlhDsa,
  generateHybridKemKeyPair,
  hybridKemDecapsulate,
  hybridKemEncapsulate,
  hsmProvisionKey,
  hsmPublicMaterial,
  kmsCreateKey,
  kmsDecapsulate,
  kmsEncapsulate,
  toBase64,
} from "@/lib/crypto";
import { getMigrationState, recordEvent } from "@/lib/migration-store";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    path?: string;
    weightsPath?: string;
    includePhase3Demo?: boolean;
  };

  const root = path.resolve(
    /* turbopackIgnore: true */ process.cwd(),
    body.path || "examples/sample-estate",
  );
  if (!root.startsWith(process.cwd())) {
    return NextResponse.json(
      { error: "Path must remain inside the workspace" },
      { status: 400 },
    );
  }

  const weights = await loadRiskWeights(
    path.resolve(
      /* turbopackIgnore: true */ process.cwd(),
      body.weightsPath || "examples/config/risk-weights.json",
    ),
  );

  const discovery = await discoverCryptoEstate(root);
  const encrypted = await assessEncryptedData(root);
  const certificates = await inventoryCertificates(root);
  const tls = await assessTlsConfigs(root);
  const assessment = assessDiscovery(discovery, weights, encrypted);
  const sequencing = buildSequencingReport({
    discovery,
    assessment,
    certificates,
    tls,
    encrypted,
  });

  const state = getMigrationState();
  state.lastDiscovery = {
    summary: discovery.summary,
    scannedAt: discovery.scannedAt,
    rootPath: discovery.rootPath,
    top: discovery.dependencies.slice(0, 12),
  };
  state.lastAssessment = {
    organizationScore: assessment.organizationScore,
    quantumReadiness: assessment.quantumReadiness,
    disclaimer: assessment.disclaimer,
    topAssets: assessment.assets.slice(0, 8),
    weights: assessment.weights,
    encryptedDataOverlay: assessment.encryptedDataOverlay,
  };

  recordEvent(
    "assess",
    `Phase 2 report: risk=${assessment.organizationScore}, encrypted HNDL high=${encrypted.summary.highHndl}, TLS classical=${tls.summary.classicalOnly}`,
  );

  let phase3 = null;
  if (body.includePhase3Demo !== false) {
    const slh = evaluateSlhDsa();
    const hybridKeys = generateHybridKemKeyPair("ML-KEM-768");
    const enc = hybridKemEncapsulate({
      recipientEcdhPublicKey: hybridKeys.ecdhPublicKey,
      recipientMlkemPublicKey: hybridKeys.mlkemPublicKey,
      kemId: "ML-KEM-768",
    });
    const dec = hybridKemDecapsulate({
      ciphertext: enc.ciphertext,
      recipientEcdhSecretKey: hybridKeys.ecdhSecretKey,
      recipientMlkemSecretKey: hybridKeys.mlkemSecretKey,
    });

    const handle = hsmProvisionKey("pilot-slot");
    const hsmPub = hsmPublicMaterial(handle);
    const alias = `alias/pilot-${Date.now()}`;
    kmsCreateKey(alias);
    const kmsEnc = kmsEncapsulate(alias);
    const kmsShared = kmsDecapsulate(alias, kmsEnc.cipherText);

    const policy = createDefaultPolicy();
    const denied = enforceNegotiation(policy, {
      requested: "ML-KEM-768",
      negotiated: "RSA-OAEP-SHA256",
      actor: "dashboard",
    });
    policy.allowExplicitDowngrade = true;
    policy.allowedDowngrades.push({
      from: "ML-KEM-768",
      to: "ML-KEM-512",
    });
    const allowed = enforceNegotiation(policy, {
      requested: "ML-KEM-768",
      negotiated: "ML-KEM-512",
      actor: "dashboard",
      reason: "Pilot client only supports ML-KEM-512",
    });

    const hybridOk = Buffer.from(enc.sharedSecret).equals(Buffer.from(dec));
    phase3 = {
      slhDsa: slh,
      hybridKem: {
        algorithm: "X25519+ML-KEM-768",
        roundTripOk: hybridOk,
        ciphertext: enc.ciphertext,
      },
      hsm: {
        handle: hsmPub.handle,
        label: hsmPub.label,
        kemId: hsmPub.kemId,
        kemPublicKeyB64: toBase64(hsmPub.kemPublicKey),
        provider: "hsm-sealed" as const,
        hardwareBacked: false as const,
        live: false as const,
        honestyBanners: [
          "hsm-sealed is a software sealed-handle HSM — not hardware-backed, not HARDWARE-VERIFIED, not FIPS token certification",
        ],
      },
      kms: {
        alias,
        encapsulateOk: kmsShared.length === 32,
        provider: "local-sealed-kms" as const,
        live: false as const,
        liveServiceVerified: false as const,
        honestyBanners: [
          "local-sealed-kms is a local sealed KMS API shape — not a cloud vendor KMS, not LIVE-SERVICE-VERIFIED, not FIPS whole-product",
        ],
      },
      policy: {
        deniedDowngrade: denied,
        allowedExplicitDowngrade: allowed,
        auditLog: policy.auditLog,
      },
    };

    recordEvent(
      "assess",
      `Phase 3 demo: SLH-DSA ok=${slh.roundTripOk}; hybrid KEM ok=${hybridOk}; HSM/KMS adapters exercised`,
    );
  }

  return NextResponse.json({
    discovery: { summary: discovery.summary },
    encrypted: {
      summary: encrypted.summary,
      assets: encrypted.assets.slice(0, 10),
    },
    certificates: {
      summary: certificates.summary,
      certificates: certificates.certificates.slice(0, 10),
    },
    tls: { summary: tls.summary, findings: tls.findings },
    assessment: {
      organizationScore: assessment.organizationScore,
      quantumReadiness: assessment.quantumReadiness,
      disclaimer: assessment.disclaimer,
      weights: assessment.weights,
      topAssets: assessment.assets.slice(0, 10),
      encryptedDataOverlay: assessment.encryptedDataOverlay,
    },
    sequencing: {
      executiveSummary: sequencing.executiveSummary,
      waves: sequencing.waves,
      nodeCount: sequencing.map.nodes.length,
      edgeCount: sequencing.map.edges.length,
      planCheckpoints: sequencing.plan.checkpoints,
    },
    phase3,
  });
}
