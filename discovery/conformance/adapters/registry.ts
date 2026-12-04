/**
 * CRI-COLLECT-04 — Minimal per-collector conformance adapters.
 *
 * Exemptions are explicit and justified. Silent skips are forbidden.
 */

import { readFileSync } from "node:fs";
import path from "node:path";
import { calibrateConfidence } from "../../../capabilities/discovery/confidence";
import { fingerprintBytes } from "../../../capabilities/discovery/identity";
import { COLLECTOR_VERSION } from "../../collectors/contract";
import type {
  AdapterFixture,
  CollectorConformanceAdapter,
  CollectorContext,
  CollectorResult,
  DiscoveryObservation,
} from "../types";
import {
  FIXTURE_APACHE_TLS,
  FIXTURE_NGINX_TLS,
  FIXTURE_PACKAGE_JSON,
  FIXTURE_PRIVATE_KEY_PEM,
  FIXTURE_SOURCE_TS,
  FIXTURE_ZEEK_SSL_JSONL,
  copyLabCert,
  ensureDir,
  writeBytes,
  writeText,
} from "./fixtures";
import {
  buildEmptyPasswordCertOnlyP12,
  mintEphemeralLeaf,
  writeP12,
} from "./pkcs12-fixtures";
import { publicOnlyJwks, writeJwks } from "./jwks-fixtures";

const LAB_ROOT = path.resolve("examples/discovery-lab");

function oversizedBuffer(bytes: number): Buffer {
  return Buffer.alloc(bytes, 0x41);
}

function baseExemptionsNone(): CollectorConformanceAdapter["exemptions"] {
  return [];
}

async function prepareFsCommon(
  tmpRoot: string,
  opts: {
    goodRel: string;
    goodContents?: string;
    copyFromLab?: string;
    malformedRel?: string;
    malformedContents?: string;
    privateRel?: string;
    oversizedRel?: string;
    oversizedBytes?: number;
  },
): Promise<AdapterFixture> {
  const root = path.join(tmpRoot, "root");
  ensureDir(root);
  let goodPath: string | undefined;
  if (opts.copyFromLab) {
    goodPath = copyLabCert(
      path.join(LAB_ROOT, opts.copyFromLab),
      path.join(root, opts.goodRel),
    );
  } else if (opts.goodContents !== undefined) {
    goodPath = writeText(path.join(root, opts.goodRel), opts.goodContents);
  }
  const emptyRoot = path.join(tmpRoot, "empty");
  ensureDir(emptyRoot);
  let malformedPath: string | undefined;
  if (opts.malformedRel) {
    malformedPath = writeText(
      path.join(root, opts.malformedRel),
      opts.malformedContents ?? "not-valid-input\n",
    );
  }
  let privateKeyPath: string | undefined;
  if (opts.privateRel) {
    privateKeyPath = writeText(
      path.join(root, opts.privateRel),
      FIXTURE_PRIVATE_KEY_PEM,
    );
  }
  // Oversized probe lives in an isolated root so good fixtures stay readable.
  let oversizedPath: string | undefined;
  if (opts.oversizedRel) {
    const overRoot = path.join(tmpRoot, "oversized");
    ensureDir(overRoot);
    oversizedPath = writeBytes(
      path.join(overRoot, path.basename(opts.oversizedRel)),
      oversizedBuffer(opts.oversizedBytes ?? 4096),
    );
  }
  return {
    filesystemRoots: [root],
    emptyRoot,
    fingerprintSources: goodPath
      ? [
          {
            sourceReferenceSubstring: path.basename(goodPath),
            absolutePath: goodPath,
          },
        ]
      : [],
    malformedPath,
    privateKeyPath,
    oversizedPath,
  };
}

function tlsEndpointShapeCollect(ctx: CollectorContext): Promise<CollectorResult> {
  // Offline well-formed observation — no network. Used only for shape/contract checks.
  const cal = calibrateConfidence({
    collectorId: "tls-endpoint",
    observationKind: "DIRECTLY_OBSERVED",
    method: "tls-probe",
  });
  const endpoint = "127.0.0.1:443";
  const observationId = fingerprintBytes(
    `tls-endpoint|${endpoint}|shape-double`,
  ).slice(0, 32);
  const obs: DiscoveryObservation = {
    observationId,
    provisionalId: observationId.slice(0, 16),
    asset: {
      assetType: "tls-endpoint",
      algorithm: "ECDHE",
      algorithmFamily: "ECC",
      roles: ["tls"],
      endpoint,
      discoverySources: ["tls-endpoint"],
      observationKind: "DIRECTLY_OBSERVED",
      quantumClassification: "UNKNOWN",
      migrationPriority: 0,
      classificationReasons: ["conformance shape-double"],
      evidence: [
        {
          collectorId: "tls-endpoint",
          collectorVersion: COLLECTOR_VERSION,
          runId: ctx.runId,
          observedAt: ctx.nowIso,
          scopeId: ctx.scope.scopeId,
          method: "tls-probe",
          observationKind: "DIRECTLY_OBSERVED",
          sourceReference: endpoint,
          contentFingerprint: fingerprintBytes(`shape:${endpoint}`),
          confidence: cal.confidence,
          confidenceBand: cal.band,
          confidenceBasis: cal.basis,
          notes: ["conformance shape-double; not a live probe"],
        },
      ],
    },
  };
  return Promise.resolve({
    collectorId: "tls-endpoint",
    observations: [obs],
    failures: [],
  });
}

// Local band maxima from confidence BAND_TABLE (ordinal honesty ceilings).
const BAND_PEAK: Record<string, number> = {
  certificates: 0.95,
  pkcs12: 0.92,
  jwks: 0.9,
  "tls-endpoint": 0.88,
  "source-code": 0.6,
  dependencies: 0.4,
  ssh: 0.85,
  "kubernetes-tls": 0.9,
  "tls-config": 0.7,
  "apache-tls": 0.7,
  "passive-network": 0.85,
};

export const CONFORMANCE_ADAPTERS: CollectorConformanceAdapter[] = [
  {
    collectorId: "certificates",
    mode: "offline-live",
    profile: {
      collectorId: "certificates",
      expectedObservationKinds: ["DIRECTLY_OBSERVED"],
      expectedCollectionSourceKind: "filesystem_x509",
      requiresSharedProvenance: true,
      allowedConfidenceBands: ["direct-x509-parse"],
      maxConfidence: BAND_PEAK.certificates!,
      fingerprintMode: "file-bytes",
    },
    exemptions: baseExemptionsNone(),
    async prepareFixture(tmpRoot) {
      return prepareFsCommon(tmpRoot, {
        goodRel: "lab.crt",
        copyFromLab: "certs/rsa2048.crt",
        malformedRel: "bogus.crt",
        privateRel: "private/leaked.key",
        oversizedRel: "huge.crt",
        oversizedBytes: 4096,
      });
    },
  },
  {
    collectorId: "pkcs12",
    mode: "offline-live",
    profile: {
      collectorId: "pkcs12",
      expectedObservationKinds: ["DIRECTLY_OBSERVED"],
      expectedCollectionSourceKind: "filesystem_pkcs12",
      requiresSharedProvenance: true,
      allowedConfidenceBands: ["pkcs12-cert-parse"],
      maxConfidence: BAND_PEAK.pkcs12!,
      fingerprintMode: "file-bytes",
    },
    exemptions: baseExemptionsNone(),
    async prepareFixture(tmpRoot) {
      const root = path.join(tmpRoot, "root");
      ensureDir(root);
      const leaf = mintEphemeralLeaf();
      const goodBuf = buildEmptyPasswordCertOnlyP12(leaf.certPem);
      const goodPath = writeP12(path.join(root, "lab.p12"), goodBuf);
      const emptyRoot = path.join(tmpRoot, "empty");
      ensureDir(emptyRoot);
      writeBytes(path.join(root, "bogus.p12"), Buffer.from("not-a-pkcs12\n"));
      // Plant PEM under skipped `private/` dirname (C6 surface scan only).
      writeText(path.join(root, "private/leaked.key"), FIXTURE_PRIVATE_KEY_PEM);
      const overRoot = path.join(tmpRoot, "oversized");
      ensureDir(overRoot);
      const oversizedPath = writeBytes(
        path.join(overRoot, "huge.p12"),
        Buffer.alloc(4096, 0x41),
      );
      return {
        filesystemRoots: [root],
        emptyRoot,
        fingerprintSources: [
          {
            sourceReferenceSubstring: path.basename(goodPath),
            absolutePath: goodPath,
          },
        ],
        malformedPath: path.join(root, "bogus.p12"),
        privateKeyPath: path.join(root, "private/leaked.key"),
        oversizedPath,
      };
    },
  },
  {
    collectorId: "jwks",
    mode: "offline-live",
    profile: {
      collectorId: "jwks",
      expectedObservationKinds: ["DIRECTLY_OBSERVED"],
      expectedCollectionSourceKind: "filesystem_jwks",
      requiresSharedProvenance: true,
      allowedConfidenceBands: ["jwks-public-parse"],
      maxConfidence: BAND_PEAK.jwks!,
      fingerprintMode: "file-bytes",
    },
    exemptions: baseExemptionsNone(),
    async prepareFixture(tmpRoot) {
      const root = path.join(tmpRoot, "root");
      ensureDir(root);
      const goodPath = writeJwks(path.join(root, "lab.jwks"), publicOnlyJwks());
      const emptyRoot = path.join(tmpRoot, "empty");
      ensureDir(emptyRoot);
      // Shape-sniff prefix then corrupt — must surface MALFORMED_JWKS, not silent skip.
      writeJwks(path.join(root, "bogus.jwks"), '{"keys":[');
      writeText(path.join(root, "private/leaked.key"), FIXTURE_PRIVATE_KEY_PEM);
      const overRoot = path.join(tmpRoot, "oversized");
      ensureDir(overRoot);
      const oversizedPath = writeBytes(
        path.join(overRoot, "huge.jwks"),
        Buffer.alloc(4096, 0x41),
      );
      return {
        filesystemRoots: [root],
        emptyRoot,
        fingerprintSources: [
          {
            sourceReferenceSubstring: path.basename(goodPath),
            absolutePath: goodPath,
          },
        ],
        malformedPath: path.join(root, "bogus.jwks"),
        privateKeyPath: path.join(root, "private/leaked.key"),
        oversizedPath,
      };
    },
  },
  {
    collectorId: "tls-endpoint",
    mode: "shape-double",
    profile: {
      collectorId: "tls-endpoint",
      expectedObservationKinds: ["DIRECTLY_OBSERVED"],
      expectedCollectionSourceKind: "active_tls_endpoint",
      requiresSharedProvenance: false,
      allowedConfidenceBands: ["direct-tls-handshake"],
      maxConfidence: BAND_PEAK["tls-endpoint"]!,
      fingerprintMode: "not-independently-bound",
    },
    exemptions: [
      // C1 evaluated on the deterministic shape-double (COLLECT-04A / R2).
      // Live TLS probe correctness remains EXTERNAL (R1) — not claimed here.
      {
        checkId: "C2_provenance",
        reason:
          "Option A sharedProvenance overlay is not contracted for tls-endpoint (unsupported in matrix).",
        normativeRef: "docs/cri-collect-01/collector-observation-contract.md",
      },
      {
        checkId: "C3_evidence_integrity",
        reason:
          "Handshake-bound fingerprints are not independently file-bound offline; shape-double marks fingerprintMode not-independently-bound.",
        normativeRef: "discovery/conformance/matrix.ts#C3",
      },
      {
        checkId: "C7_resource_safety",
        reason:
          "tls-endpoint budgets are timeout/concurrency/authorizeTls — not filesystem maxFileBytes walks. FS budget checks unsupported for this collector.",
        normativeRef: "docs/discovery/collector-support-matrix.md#tls-endpoint",
      },
    ],
    async prepareFixture(tmpRoot) {
      const emptyRoot = path.join(tmpRoot, "empty");
      ensureDir(emptyRoot);
      return { emptyRoot, filesystemRoots: [] };
    },
    shapeCollect: tlsEndpointShapeCollect,
  },
  {
    collectorId: "source-code",
    mode: "offline-live",
    profile: {
      collectorId: "source-code",
      expectedObservationKinds: ["PARSED_FROM_SOURCE", "UNKNOWN"],
      expectedCollectionSourceKind: "filesystem_source",
      requiresSharedProvenance: false,
      allowedConfidenceBands: [
        "source-api-call",
        "source-api-reference",
        "source-import-or-potential",
        "source-string-literal",
        "source-comment",
        "unknown-low",
      ],
      maxConfidence: BAND_PEAK["source-code"]!,
      fingerprintMode: "derived-string",
    },
    exemptions: [
      {
        checkId: "C2_provenance",
        reason: "Option A sharedProvenance overlay not contracted for source-code.",
        normativeRef: "discovery/conformance/matrix.ts#C2",
      },
      {
        checkId: "C3_evidence_integrity",
        reason:
          "contentFingerprint is SHA-256 of truncated source text (derived-string), verified independently from fixture file bytes truncated identically.",
        normativeRef: "discovery/collectors/source-code.ts",
      },
    ],
    async prepareFixture(tmpRoot) {
      return prepareFsCommon(tmpRoot, {
        goodRel: "app.ts",
        goodContents: FIXTURE_SOURCE_TS,
        oversizedRel: "big.ts",
        oversizedBytes: 4096,
      });
    },
  },
  {
    collectorId: "dependencies",
    mode: "offline-live",
    profile: {
      collectorId: "dependencies",
      expectedObservationKinds: ["INFERRED"],
      expectedCollectionSourceKind: "filesystem_dependency",
      requiresSharedProvenance: false,
      allowedConfidenceBands: ["dependency-manifest-inferred"],
      maxConfidence: BAND_PEAK.dependencies!,
      fingerprintMode: "derived-string",
    },
    exemptions: [
      {
        checkId: "C2_provenance",
        reason: "Option A sharedProvenance overlay not contracted for dependencies.",
        normativeRef: "discovery/conformance/matrix.ts#C2",
      },
      {
        checkId: "C3_evidence_integrity",
        reason:
          "Fingerprint binds file path + package name (derived-string), not raw manifest bytes alone.",
        normativeRef: "discovery/collectors/dependencies.ts",
      },
    ],
    async prepareFixture(tmpRoot) {
      return prepareFsCommon(tmpRoot, {
        goodRel: "package.json",
        goodContents: FIXTURE_PACKAGE_JSON,
        // Exact manifest basename so findManifests walks the oversized probe.
        oversizedRel: "package.json",
        oversizedBytes: 4096,
      });
    },
  },
  {
    collectorId: "ssh",
    mode: "offline-live",
    profile: {
      collectorId: "ssh",
      expectedObservationKinds: [
        "DIRECTLY_OBSERVED",
        "PARSED_FROM_CONFIGURATION",
      ],
      expectedCollectionSourceKind: "filesystem_ssh",
      requiresSharedProvenance: true,
      allowedConfidenceBands: ["ssh-host-key-parse", "ssh-config-declared"],
      maxConfidence: BAND_PEAK.ssh!,
      fingerprintMode: "file-bytes",
    },
    exemptions: baseExemptionsNone(),
    async prepareFixture(tmpRoot) {
      const root = path.join(tmpRoot, "root");
      ensureDir(root);
      const pub = copyLabCert(
        path.join(LAB_ROOT, "ssh/host_ed25519.pub"),
        path.join(root, "host_ed25519.pub"),
      );
      copyLabCert(
        path.join(LAB_ROOT, "ssh/ssh_config"),
        path.join(root, "ssh_config"),
      );
      // Named *.pub so the walk opens it; content must be refused.
      const privateKeyPath = writeText(
        path.join(root, "evil.pub"),
        FIXTURE_PRIVATE_KEY_PEM,
      );
      const emptyRoot = path.join(tmpRoot, "empty");
      ensureDir(emptyRoot);
      const overRoot = path.join(tmpRoot, "oversized");
      ensureDir(overRoot);
      const oversizedPath = writeBytes(
        path.join(overRoot, "huge.pub"),
        oversizedBuffer(4096),
      );
      return {
        filesystemRoots: [root],
        emptyRoot,
        fingerprintSources: [
          { sourceReferenceSubstring: "host_ed25519.pub", absolutePath: pub },
        ],
        privateKeyPath,
        oversizedPath,
      };
    },
  },
  {
    collectorId: "kubernetes-tls",
    mode: "offline-live",
    profile: {
      collectorId: "kubernetes-tls",
      expectedObservationKinds: ["PARSED_FROM_CONFIGURATION"],
      expectedCollectionSourceKind: "filesystem_k8s_tls",
      requiresSharedProvenance: true,
      allowedConfidenceBands: ["k8s-tls-secret-parse"],
      maxConfidence: BAND_PEAK["kubernetes-tls"]!,
      fingerprintMode: "file-bytes",
    },
    // C3 is universal: positive fixture must emit observations whose
    // contentFingerprint binds independent Secret file bytes (COLLECT-04A / R3).
    // No dormant no-obs exemption. Empty evidence fails C3.
    exemptions: baseExemptionsNone(),
    async prepareFixture(tmpRoot) {
      // Positive fixture must parse and bind independent Secret file bytes (R3).
      // Prefer lab Secret; otherwise author a Secret from lab public cert only (no private key).
      const labSecret = path.join(LAB_ROOT, "k8s-tls/example-tls.secret.yaml");
      let goodContents: string;
      try {
        goodContents = readFileSync(labSecret, "utf8");
      } catch {
        const certPem = readFileSync(
          path.join(LAB_ROOT, "certs/rsa2048.crt"),
        );
        goodContents = [
          "apiVersion: v1",
          "kind: Secret",
          "metadata:",
          "  name: demo-tls",
          "type: kubernetes.io/tls",
          "data:",
          `  tls.crt: ${certPem.toString("base64")}`,
          "  tls.key: REFUSED_PRIVATE_MATERIAL_PLACEHOLDER",
          "",
        ].join("\n");
      }
      // Guard: authored fallback must not embed private-key PEM.
      if (/BEGIN ([A-Z0-9]+ )?PRIVATE KEY/.test(goodContents)) {
        throw new Error("kubernetes-tls conformance fixture must not contain private-key PEM");
      }
      return prepareFsCommon(tmpRoot, {
        goodRel: "example-tls.secret.yaml",
        goodContents,
        malformedRel: "opaque.secret.yaml",
        malformedContents:
          "apiVersion: v1\nkind: Secret\nmetadata:\n  name: opaque\ntype: Opaque\ndata:\n  foo: YmFy\n",
        oversizedRel: "huge.secret.yaml",
        oversizedBytes: 4096,
      });
    },
  },
  {
    collectorId: "tls-config",
    mode: "offline-live",
    profile: {
      collectorId: "tls-config",
      expectedObservationKinds: ["PARSED_FROM_CONFIGURATION"],
      expectedCollectionSourceKind: "filesystem_tls_config",
      requiresSharedProvenance: true,
      allowedConfidenceBands: ["tls-config-declared"],
      maxConfidence: BAND_PEAK["tls-config"]!,
      fingerprintMode: "file-bytes",
    },
    exemptions: baseExemptionsNone(),
    async prepareFixture(tmpRoot) {
      return prepareFsCommon(tmpRoot, {
        goodRel: "nginx-tls.conf",
        goodContents: FIXTURE_NGINX_TLS,
        privateRel: "with-key.conf",
        oversizedRel: "huge.conf",
        oversizedBytes: 4096,
      });
    },
  },
  {
    collectorId: "apache-tls",
    mode: "offline-live",
    profile: {
      collectorId: "apache-tls",
      expectedObservationKinds: ["PARSED_FROM_CONFIGURATION"],
      expectedCollectionSourceKind: "filesystem_apache_tls",
      requiresSharedProvenance: true,
      allowedConfidenceBands: ["tls-config-declared"],
      maxConfidence: BAND_PEAK["apache-tls"]!,
      fingerprintMode: "file-bytes",
    },
    exemptions: baseExemptionsNone(),
    async prepareFixture(tmpRoot) {
      return prepareFsCommon(tmpRoot, {
        goodRel: "apache-tls/ssl.conf",
        goodContents: FIXTURE_APACHE_TLS,
        privateRel: "apache-tls/with-key.conf",
        oversizedRel: "apache-tls/huge.conf",
        oversizedBytes: 4096,
      });
    },
  },
  {
    collectorId: "passive-network",
    mode: "offline-live",
    profile: {
      collectorId: "passive-network",
      expectedObservationKinds: ["PARSED_FROM_TELEMETRY"],
      expectedCollectionSourceKind: "passive_network_telemetry",
      requiresSharedProvenance: false,
      allowedConfidenceBands: [
        "telemetry-established",
        "telemetry-incomplete",
        "telemetry-supporting",
      ],
      maxConfidence: BAND_PEAK["passive-network"]!,
      fingerprintMode: "telemetry-artifact-hash",
    },
    exemptions: [
      {
        checkId: "C2_provenance",
        reason:
          "Option A sharedProvenance overlay not contracted for passive-network.",
        normativeRef: "discovery/conformance/matrix.ts#C2",
      },
      // C3 is collector-specific (telemetry-artifact-hash) but independently
      // verified against fixture file bytes — no exemption.
    ],
    async prepareFixture(tmpRoot) {
      const root = path.join(tmpRoot, "zeek");
      ensureDir(root);
      // Prefer lab Zeek inputs as independent byte sources; authored line as fallback.
      let ssl: string;
      try {
        ssl = copyLabCert(
          path.join(LAB_ROOT, "passive-telemetry/zeek/ssl.jsonl"),
          path.join(root, "ssl.jsonl"),
        );
      } catch {
        ssl = writeText(path.join(root, "ssl.jsonl"), FIXTURE_ZEEK_SSL_JSONL);
      }
      const emptyRoot = path.join(tmpRoot, "empty");
      ensureDir(emptyRoot);
      const overRoot = path.join(tmpRoot, "oversized");
      ensureDir(overRoot);
      // Basename must look like Zeek ssl telemetry so the oversized walk opens it.
      const oversizedPath = writeBytes(
        path.join(overRoot, "ssl.jsonl"),
        oversizedBuffer(4096),
      );
      return {
        passiveTelemetryRoots: [root],
        emptyRoot,
        fingerprintSources: [
          { sourceReferenceSubstring: "ssl.jsonl", absolutePath: ssl },
        ],
        oversizedPath,
      };
    },
  },
];

export function adapterFor(
  collectorId: string,
): CollectorConformanceAdapter | undefined {
  return CONFORMANCE_ADAPTERS.find((a) => a.collectorId === collectorId);
}
