import { createHash, createPublicKey, X509Certificate } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { applyClassification, familyOf } from "../classify";
import { fingerprintBytes } from "../identity";
import { assertPathInScope } from "../scope";
import type { DiscoveryObservation } from "../types";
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
    const keySize =
      details?.modulusLength ??
      (typeof details?.namedCurve === "string" ? undefined : undefined);
    const namedCurve =
      typeof details?.namedCurve === "string" ? details.namedCurve : undefined;
    const alg =
      pub.asymmetricKeyType === "rsa"
        ? "RSA"
        : pub.asymmetricKeyType === "ec"
          ? `EC-${namedCurve ?? "unknown"}`
          : pub.asymmetricKeyType === "ed25519"
            ? "Ed25519"
            : String(pub.asymmetricKeyType ?? "unknown");
    const fp = createHash("sha256").update(cert.raw).digest("hex");
    const pubFp = createHash("sha256")
      .update(pub.export({ type: "spki", format: "der" }))
      .digest("hex");

    const draft = applyClassification({
      assetType: "certificate" as const,
      algorithm: alg,
      algorithmFamily: familyOf(alg),
      keySize: keySize ?? (namedCurve ? undefined : undefined),
      parameterSet: namedCurve,
      roles: ["certificate-authentication", "digital-signature"] as const,
      subject: cert.subject,
      issuer: cert.issuer,
      serialNumber: cert.serialNumber,
      validFrom: new Date(cert.validFrom).toISOString(),
      validTo: new Date(cert.validTo).toISOString(),
      fingerprintSha256: fp,
      publicKeyFingerprint: pubFp,
      san: typeof cert.subjectAltName === "string"
        ? cert.subjectAltName.split(",").map((s) => s.trim())
        : [],
      sourceLocation: sourcePath,
      discoverySources: ["certificates"],
      observationKind: "DIRECTLY_OBSERVED" as const,
      quantumClassification: "UNKNOWN" as const,
      migrationPriority: 0,
      classificationReasons: [] as string[],
      evidence: [
        {
          collectorId: "certificates",
          collectorVersion: COLLECTOR_VERSION,
          runId: ctx.runId,
          observedAt: ctx.nowIso,
          scopeId: ctx.scope.scopeId,
          method: "x509-parse",
          observationKind: "DIRECTLY_OBSERVED",
          sourceReference: sourcePath,
          contentFingerprint: fingerprintBytes(raw),
          confidence: 0.95,
          notes: ["Parsed X.509 certificate bytes; private keys never read"],
        },
      ],
      metadata: {},
    });

    return {
      provisionalId: fp.slice(0, 16),
      asset: {
        ...draft,
        roles: [...draft.roles],
        evidence: [...draft.evidence],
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
          const st = await fs.lstat(file);
          if (st.isSymbolicLink()) continue;
          if (st.size > ctx.scope.maxFileBytes) {
            failures.push({
              collectorId: "certificates",
              status: "partial",
              code: "FILE_TOO_LARGE",
              message: `skipped oversized file`,
              retriable: false,
            });
            continue;
          }
          const raw = await fs.readFile(file);
          const obs = parseCert(file, raw, ctx);
          if (obs) observations.push(obs);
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
