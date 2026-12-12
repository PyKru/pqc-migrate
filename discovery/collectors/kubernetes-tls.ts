/**
 * Model B collector — Kubernetes TLS Secret **filesystem manifests**.
 *
 * CRI-COLLECT-02 (SEC-REVIEW Stage 2) vertical. Parses local YAML/JSON Secret
 * documents of type `kubernetes.io/tls`, decodes **tls.crt** public material,
 * and emits certificate observations. Does **not**:
 * - call the Kubernetes API (ADV-DISC-009 live/cloud permission model deferred)
 * - read or inventory `tls.key` / private-key PEM
 * - claim SoftHSM or hardware HSM
 * - merge Model A/B inventories (ADR 0002)
 */

import { createHash, createPublicKey, X509Certificate } from "node:crypto";
import { spawnSync } from "node:child_process";
import { promises as fs } from "node:fs";
import path from "node:path";
import { applyClassification, familyOf } from "../classify";
import { calibrateConfidence, confidenceNotes } from "../confidence";
import { fingerprintBytes } from "../identity";
import { withK8sTlsProvenanceOverlay } from "../k8s-tls-provenance";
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
import {
  assertTlsDeclaredHonesty,
  tlsDeclaredHonestyMetadata,
  tlsDeclaredHonestyNotes,
} from "./tls-declared-honesty";

const YAML_EXT = new Set([".yaml", ".yml", ".json"]);

async function walkSecretCandidates(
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
        else if (st.isFile()) {
          const lower = e.name.toLowerCase();
          const ext = path.extname(lower);
          if (
            YAML_EXT.has(ext) ||
            lower.includes("secret") ||
            lower.endsWith(".secret.yaml") ||
            lower.endsWith(".secret.yml")
          ) {
            out.push(full);
          }
        }
      } catch {
        /* skip */
      }
    }
  }
  await walk(root, 0);
  return out;
}

/** Minimal extract of Kubernetes Secret tls.crt without a YAML library. */
export function extractKubernetesTlsCrt(
  text: string,
): { crtBase64: string; secretName?: string; isTlsType: boolean } | null {
  if (!/\bkind\s*:\s*Secret\b/i.test(text) && !/"kind"\s*:\s*"Secret"/i.test(text)) {
    return null;
  }
  const isTlsType =
    /type\s*:\s*["']?kubernetes\.io\/tls["']?/i.test(text) ||
    /"type"\s*:\s*"kubernetes\.io\/tls"/i.test(text);
  const nameMatch =
    text.match(/name\s*:\s*["']?([A-Za-z0-9][A-Za-z0-9_.-]*)["']?/) ??
    text.match(/"name"\s*:\s*"([^"]+)"/);
  // data.tls.crt (base64) — single-line preferred for lab manifests
  const dataCrt =
    text.match(/(?:^|\n)\s*tls\.crt\s*:\s*([A-Za-z0-9+/=\s]+?)(?=\n\s*[\w."']|\n\S|$)/) ??
    text.match(/"tls\.crt"\s*:\s*"([A-Za-z0-9+/=]+)"/);
  // stringData.tls.crt (PEM) — convert to base64 of PEM bytes later
  const stringDataPem = text.match(
    /(?:^|\n)\s*tls\.crt\s*:\s*\|\s*\n((?:\s{2,}.*\n)+)/,
  );
  if (dataCrt) {
    const crtBase64 = dataCrt[1]!.replace(/\s+/g, "");
    if (!crtBase64) return null;
    // Require tls type OR presence of tls.crt under a Secret
    if (!isTlsType && !/tls\.crt/.test(text)) return null;
    return {
      crtBase64,
      secretName: nameMatch?.[1],
      isTlsType: isTlsType || true,
    };
  }
  if (stringDataPem) {
    const pem = stringDataPem[1]!
      .split("\n")
      .map((l) => l.replace(/^\s{2,}/, ""))
      .join("\n")
      .trim();
    if (!pem.includes("BEGIN CERTIFICATE")) return null;
    return {
      crtBase64: Buffer.from(pem, "utf8").toString("base64"),
      secretName: nameMatch?.[1],
      isTlsType: isTlsType || true,
    };
  }
  return null;
}

function extractSignatureAlgorithm(der: Buffer): string {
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
  if (lower.some((k) => k.includes("digital signature") || k.includes("digitalsignature"))) {
    roles.add("digital-signature");
  }
  if (
    lower.some(
      (k) =>
        k.includes("key cert sign") ||
        k.includes("keycertsign") ||
        k.includes("crl sign"),
    )
  ) {
    roles.add("certificate-authentication");
  }
  if (lower.some((k) => k.includes("key agreement") || k.includes("keyagreement"))) {
    roles.add("key-establishment");
  }
  if (lower.some((k) => k.includes("key encipherment") || k.includes("data encipherment"))) {
    roles.add("bulk-encryption");
  }
  roles.add("tls");
  if (roles.size === 1) {
    roles.add("certificate-authentication");
  }
  return [...roles];
}

function parseDecodedCert(
  sourcePath: string,
  fileBytes: Buffer,
  certRaw: Buffer,
  ctx: CollectorContext,
  secretName?: string,
): DiscoveryObservation | null {
  try {
    const cert = new X509Certificate(certRaw);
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
      collectorId: "kubernetes-tls",
      observationKind: "PARSED_FROM_CONFIGURATION",
      method: "k8s-tls-secret-x509-parse",
    });

    // INV-CUST / provenance bind the **Secret manifest file bytes** (SSH R1 lesson).
    const contentFingerprint = fingerprintBytes(fileBytes);
    const observationId = fingerprintBytes(
      `kubernetes-tls|${fp}|${signatureAlgorithm}|${sourcePath}`,
    ).slice(0, 32);

    const baseEvidence: DiscoveryEvidence = {
      collectorId: "kubernetes-tls",
      collectorVersion: COLLECTOR_VERSION,
      runId: ctx.runId,
      observedAt: ctx.nowIso,
      scopeId: ctx.scope.scopeId,
      method: "k8s-tls-secret-x509-parse",
      observationKind: "PARSED_FROM_CONFIGURATION",
      sourceReference: sourcePath,
      contentFingerprint,
      confidence: cal.confidence,
      confidenceBand: cal.band,
      confidenceBasis: cal.basis,
      notes: [
        ...confidenceNotes(cal),
        ...tlsDeclaredHonestyNotes("kubernetes-tls"),
        "Parsed kubernetes.io/tls Secret filesystem manifest; tls.crt public material only",
        "Not a live Kubernetes API inventory (ADV-DISC-009 deferred)",
        "tls.key / private-key material never decoded",
        `subjectPublicKeyAlgorithm=${publicKeyAlgorithm}`,
        `certificateSignatureAlgorithm=${signatureAlgorithm}`,
        secretName ? `k8sSecretName=${secretName}` : "k8sSecretName=unknown",
        keyUsage.length ? `keyUsage=${keyUsage.join(",")}` : "keyUsage=unspecified",
      ],
    };
    const evidence = withK8sTlsProvenanceOverlay(baseEvidence, observationId);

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
      discoverySources: ["kubernetes-tls"],
      observationKind: "PARSED_FROM_CONFIGURATION" as const,
      quantumClassification: "UNKNOWN" as const,
      migrationPriority: 0,
      classificationReasons: [] as string[],
      evidence: [evidence],
      metadata: {
        keyUsage: keyUsage.join(",") || "unspecified",
        k8sSecretType: "kubernetes.io/tls",
        ...(secretName ? { k8sSecretName: secretName } : {}),
        collectionProfile: "filesystem_k8s_tls",
        ...tlsDeclaredHonestyMetadata(),
      },
    });

    const asset = {
      ...draft,
      roles: [...draft.roles],
      evidence: draft.evidence as DiscoveryEvidence[],
      classificationReasons: [...draft.classificationReasons],
      discoverySources: [...draft.discoverySources],
    };
    assertTlsDeclaredHonesty({
      collectorId: "kubernetes-tls",
      discoverySources: asset.discoverySources,
      observationKind: asset.observationKind,
      metadata: asset.metadata,
      notes: asset.evidence.flatMap((e) => e.notes ?? []),
    });

    return {
      observationId,
      provisionalId: fp.slice(0, 16),
      asset,
    };
  } catch {
    return null;
  }
}

export const kubernetesTlsCollector: DiscoveryCollector = {
  id: "kubernetes-tls",
  version: COLLECTOR_VERSION,
  async collect(ctx): Promise<CollectorResult> {
    const observations: DiscoveryObservation[] = [];
    const failures: CollectorResult["failures"] = [];
    let candidates = 0;

    for (const root of ctx.scope.filesystemRoots) {
      const files = await walkSecretCandidates(
        root,
        ctx.scope.maxDepth,
        ctx.scope.maxFiles,
      );
      for (const file of files) {
        candidates++;
        try {
          assertPathInScope(ctx.scope, file);
          let text: string;
          let fileBytes: Buffer;
          try {
            fileBytes = (await readFileNoFollow(file, {
              maxBytes: ctx.scope.maxFileBytes,
            })) as Buffer;
            text = fileBytes.toString("utf8");
          } catch (err) {
            if (
              err instanceof DiscoveryFsError &&
              (err.code === "FILE_TOO_LARGE" || err.code === "SYMLINK_REFUSED")
            ) {
              if (err.code === "FILE_TOO_LARGE") {
                failures.push({
                  collectorId: "kubernetes-tls",
                  status: "partial",
                  code: "FILE_TOO_LARGE",
                  message: "skipped oversized Secret candidate",
                  retriable: false,
                });
              }
              continue;
            }
            throw err;
          }

          // Hard refuse: never treat private-key PEM as an observation source.
          if (/BEGIN ([A-Z0-9]+ )?PRIVATE KEY/.test(text) && !/tls\.crt/.test(text)) {
            failures.push({
              collectorId: "kubernetes-tls",
              status: "partial",
              code: "PRIVATE_KEY_REFUSED",
              message: "refused file that looks like private-key material without tls.crt",
              retriable: false,
            });
            continue;
          }

          const extracted = extractKubernetesTlsCrt(text);
          if (!extracted) {
            continue;
          }

          let certRaw: Buffer;
          try {
            certRaw = Buffer.from(extracted.crtBase64, "base64");
            if (certRaw.length === 0) throw new Error("empty tls.crt");
          } catch {
            failures.push({
              collectorId: "kubernetes-tls",
              status: "partial",
              code: "MALFORMED_TLS_CRT",
              message: `tls.crt base64 decode failed: ${file}`,
              retriable: false,
            });
            continue;
          }

          // Guard: decoded material must not be a private key.
          const decodedText = certRaw.toString("utf8");
          if (/BEGIN ([A-Z0-9]+ )?PRIVATE KEY/.test(decodedText)) {
            failures.push({
              collectorId: "kubernetes-tls",
              status: "partial",
              code: "PRIVATE_KEY_REFUSED",
              message: "refused tls.crt payload that contains private-key PEM",
              retriable: false,
            });
            continue;
          }

          const obs = parseDecodedCert(
            file,
            fileBytes,
            certRaw,
            ctx,
            extracted.secretName,
          );
          if (obs) {
            observations.push(obs);
          } else {
            failures.push({
              collectorId: "kubernetes-tls",
              status: "partial",
              code: "MALFORMED_CERT",
              message: `tls.crt is not a parseable X.509 certificate: ${file}`,
              retriable: false,
            });
          }
        } catch (err) {
          failures.push({
            collectorId: "kubernetes-tls",
            status: "partial",
            code: "PARSE_OR_SCOPE",
            message: err instanceof Error ? err.message : String(err),
            retriable: false,
          });
        }
      }
    }

    if (candidates === 0 && ctx.scope.filesystemRoots.length > 0) {
      failures.push({
        collectorId: "kubernetes-tls",
        status: "ok",
        code: "NO_FILES",
        message: "no Kubernetes Secret candidates under scope",
        retriable: false,
      });
    }

    return { collectorId: "kubernetes-tls", observations, failures };
  },
};
