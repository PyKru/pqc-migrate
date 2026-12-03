import { createHash, createPublicKey, X509Certificate } from "node:crypto";
import { spawnSync } from "node:child_process";
import { promises as fs } from "node:fs";
import path from "node:path";
import { applyClassification, familyOf } from "../classify";
import { calibrateConfidence, confidenceNotes } from "../confidence";
import { withCertificatesProvenanceOverlay } from "../certificates-provenance";
import { fingerprintBytes } from "../identity";
import { DiscoveryFsError, readFileNoFollow } from "../safe-fs";
import { assertPathInScope } from "../scope";
import type {
  CryptographicRole,
  DiscoveryEvidence,
  DiscoveryObservation,
} from "../types";
import {
  COLLECTOR_VERSION,
  type CollectorContext,
  type CollectorResult,
  type DiscoveryCollector,
} from "./contract";

const CERT_EXT = new Set([".pem", ".crt", ".cer", ".der"]);

async function walkFiles(
  root: string,
  maxDepth: number,
  maxFiles: number,
): Promise<string[]> {
  const out: string[] = [];
  async function walk(dir: string, depth: number) {
    if (out.length >= maxFiles || depth > maxDepth) return;
    let entries;
    try {
      entries = await fs.readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (out.length >= maxFiles) return;
      if (e.name === "node_modules" || e.name === ".git" || e.name === "private")
        continue;
      const full = path.join(dir, e.name);
      try {
        const st = await fs.lstat(full);
        if (st.isSymbolicLink()) continue;
        if (st.isDirectory()) await walk(full, depth + 1);
        else if (st.isFile()) out.push(full);
      } catch {
        /* skip */
      }
    }
  }
  await walk(root, 0);
  return out;
}

/** Independent of subject public-key algorithm (ADV-DISC-002). */
export function extractSignatureAlgorithm(der: Buffer): string {
  const r = spawnSync(
    "openssl",
    ["x509", "-inform", "DER", "-noout", "-text"],
    { input: der, encoding: "utf8" },
  );
  if (r.status !== 0 || !r.stdout) return "unknown";
  const m = r.stdout.match(/Signature Algorithm:\s*([A-Za-z0-9_.-]+)/);
  return m?.[1] ?? "unknown";
}

function rolesFromKeyUsage(keyUsage: string[]): CryptographicRole[] {
  const roles = new Set<CryptographicRole>();
  const lower = keyUsage.map((k) => k.toLowerCase());
  if (lower.some((k) => k.includes("digital signature") || k.includes("digitalSignature"))) {
    roles.add("digital-signature");
  }
  if (
    lower.some(
      (k) =>
        k.includes("key cert sign") ||
        k.includes("keyCertSign") ||
        k.includes("crl sign"),
    )
  ) {
    roles.add("certificate-authentication");
  }
  if (lower.some((k) => k.includes("key agreement") || k.includes("keyAgreement"))) {
    roles.add("key-establishment");
  }
  if (lower.some((k) => k.includes("key encipherment") || k.includes("data encipherment"))) {
    roles.add("bulk-encryption");
  }
  // TLS server certs often have digitalSignature + keyEncipherment / keyAgreement
  if (roles.size === 0) {
    roles.add("certificate-authentication");
  }
  return [...roles];
}

function parseCert(
  sourcePath: string,
  raw: Buffer,
  ctx: CollectorContext,
): DiscoveryObservation | null {
  try {
    const cert = new X509Certificate(raw);
    const pub =
      typeof cert.publicKey === "string" || Buffer.isBuffer(cert.publicKey)
        ? createPublicKey(cert.publicKey)
        : cert.publicKey;
    const details = pub.asymmetricKeyDetails;
    const keySize = details?.modulusLength;
    const namedCurve =
      typeof details?.namedCurve === "string" ? details.namedCurve : undefined;
    const publicKeyAlgorithm =
      pub.asymmetricKeyType === "rsa"
        ? "RSA"
        : pub.asymmetricKeyType === "ec"
          ? `EC-${namedCurve ?? "unknown"}`
          : pub.asymmetricKeyType === "ed25519"
            ? "Ed25519"
            : String(pub.asymmetricKeyType ?? "unknown");
    const signatureAlgorithm = extractSignatureAlgorithm(cert.raw);
    const fp = createHash("sha256").update(cert.raw).digest("hex");
    const pubFp = createHash("sha256")
      .update(pub.export({ type: "spki", format: "der" }))
      .digest("hex");
    const keyUsage = [...(cert.keyUsage ?? [])];
    const roles = rolesFromKeyUsage(keyUsage);
    const cal = calibrateConfidence({
      collectorId: "certificates",
      observationKind: "DIRECTLY_OBSERVED",
      method: "x509-parse",
    });

    const contentFingerprint = fingerprintBytes(raw);
    const observationId = fingerprintBytes(
      `certificates|${fp}|${signatureAlgorithm}|${sourcePath}`,
    ).slice(0, 32);

    const baseEvidence: DiscoveryEvidence = {
      collectorId: "certificates",
      collectorVersion: COLLECTOR_VERSION,
      runId: ctx.runId,
      observedAt: ctx.nowIso,
      scopeId: ctx.scope.scopeId,
      method: "x509-parse",
      observationKind: "DIRECTLY_OBSERVED",
      sourceReference: sourcePath,
      contentFingerprint,
      confidence: cal.confidence,
      confidenceBand: cal.band,
      confidenceBasis: cal.basis,
      notes: [
        ...confidenceNotes(cal),
        "Parsed X.509 certificate bytes; private keys never read",
        `subjectPublicKeyAlgorithm=${publicKeyAlgorithm}`,
        `certificateSignatureAlgorithm=${signatureAlgorithm}`,
        keyUsage.length ? `keyUsage=${keyUsage.join(",")}` : "keyUsage=unspecified",
      ],
    };
    // Optional shared provenance overlay (CRI-COLLECT-01 Option A).
    const evidence = withCertificatesProvenanceOverlay(
      baseEvidence,
      observationId,
    );

    const draft = applyClassification({
      assetType: "certificate" as const,
      algorithm: publicKeyAlgorithm,
      signatureAlgorithm,
      algorithmFamily: familyOf(publicKeyAlgorithm),
      keySize: keySize ?? undefined,
      parameterSet: namedCurve,
      roles,
      subject: cert.subject,
      issuer: cert.issuer,
      serialNumber: cert.serialNumber,
      validFrom: new Date(cert.validFrom).toISOString(),
      validTo: new Date(cert.validTo).toISOString(),
      fingerprintSha256: fp,
      publicKeyFingerprint: pubFp,
      san:
        typeof cert.subjectAltName === "string"
          ? cert.subjectAltName.split(",").map((s) => s.trim())
          : [],
      sourceLocation: sourcePath,
      discoverySources: ["certificates"],
      observationKind: "DIRECTLY_OBSERVED" as const,
      quantumClassification: "UNKNOWN" as const,
      migrationPriority: 0,
      classificationReasons: [] as string[],
      evidence: [evidence],
      metadata: {
        keyUsage: keyUsage.join(",") || "unspecified",
      },
    });

    return {
      observationId,
      provisionalId: fp.slice(0, 16),
      asset: {
        ...draft,
        roles: [...draft.roles],
        evidence: draft.evidence as DiscoveryEvidence[],
        classificationReasons: [...draft.classificationReasons],
        discoverySources: [...draft.discoverySources],
      },
    };
  } catch {
    return null;
  }
}

export const certificatesCollector: DiscoveryCollector = {
  id: "certificates",
  version: COLLECTOR_VERSION,
  async collect(ctx): Promise<CollectorResult> {
    const observations: DiscoveryObservation[] = [];
    const failures: CollectorResult["failures"] = [];
    let filesSeen = 0;

    for (const root of ctx.scope.filesystemRoots) {
      const files = await walkFiles(
        root,
        ctx.scope.maxDepth,
        ctx.scope.maxFiles,
      );
      for (const file of files) {
        filesSeen++;
        const ext = path.extname(file).toLowerCase();
        if (!CERT_EXT.has(ext) && !file.toLowerCase().includes("cert")) continue;
        try {
          assertPathInScope(ctx.scope, file);
          let raw: Buffer;
          try {
            raw = (await readFileNoFollow(file, {
              maxBytes: ctx.scope.maxFileBytes,
            })) as Buffer;
          } catch (err) {
            if (err instanceof DiscoveryFsError && err.code === "FILE_TOO_LARGE") {
              failures.push({
                collectorId: "certificates",
                status: "partial",
                code: "FILE_TOO_LARGE",
                message: `skipped oversized file`,
                retriable: false,
              });
              continue;
            }
            if (err instanceof DiscoveryFsError && err.code === "SYMLINK_REFUSED") {
              continue;
            }
            throw err;
          }
          const obs = parseCert(file, raw, ctx);
          if (obs) {
            observations.push(obs);
          } else {
            failures.push({
              collectorId: "certificates",
              status: "partial",
              code: "MALFORMED_CERT",
              message: `candidate file is not a parseable X.509 certificate: ${file}`,
              retriable: false,
            });
          }
        } catch (err) {
          failures.push({
            collectorId: "certificates",
            status: "partial",
            code: "PARSE_OR_SCOPE",
            message: err instanceof Error ? err.message : String(err),
            retriable: false,
          });
        }
      }
    }

    if (filesSeen === 0 && ctx.scope.filesystemRoots.length > 0) {
      failures.push({
        collectorId: "certificates",
        status: "ok",
        code: "NO_FILES",
        message: "no certificate candidates under scope",
        retriable: false,
      });
    }

    return { collectorId: "certificates", observations, failures };
  },
};
