/**
 * Model B collector — PKCS#12 (`.p12` / `.pfx`) public-certificate extract.
 *
 * CRI-DISCOVERY-PKCS12-01 Phase B. Sibling of `certificates` (not CERT_EXT).
 * Empty-password-only MVP. Refuse private-key / secret / unknown bags per
 * Phase A S1–S8 + bag doctrine + Phase B gate (IR-O5 strict).
 *
 * Does **not**:
 * - emit private-key bytes / PBE passwords
 * - open JKS (follow-on)
 * - use dual parsers / openssl CLI / tls.createSecureContext PFX load
 * - invent dependsOn / runtime / CONFIRMED from P12 alone
 * - merge Model A/B (ADR 0002)
 */

import { createHash, createPublicKey, X509Certificate } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { applyClassification, familyOf } from "../classify";
import { calibrateConfidence, confidenceNotes } from "../confidence";
import { fingerprintBytes } from "../identity";
import { withPkcs12ProvenanceOverlay } from "../pkcs12-provenance";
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
import { extractSignatureAlgorithm } from "./certificates";
import {
  parsePkcs12PublicCerts,
  type Pkcs12BagCounts,
} from "./pkcs12-parse";

const P12_EXT = new Set([".p12", ".pfx"]);

async function walkPkcs12Candidates(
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
          const ext = path.extname(e.name).toLowerCase();
          if (P12_EXT.has(ext)) out.push(full);
        }
      } catch {
        /* skip */
      }
    }
  }
  await walk(root, 0);
  return out;
}

function rolesFromKeyUsage(keyUsage: string[]): CryptographicRole[] {
  const roles = new Set<CryptographicRole>();
  const lower = keyUsage.map((k) => k.toLowerCase());
  if (
    lower.some(
      (k) => k.includes("digital signature") || k.includes("digitalsignature"),
    )
  ) {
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
  if (
    lower.some(
      (k) => k.includes("key agreement") || k.includes("keyagreement"),
    )
  ) {
    roles.add("key-establishment");
  }
  if (
    lower.some(
      (k) =>
        k.includes("key encipherment") || k.includes("data encipherment"),
    )
  ) {
    roles.add("bulk-encryption");
  }
  if (roles.size === 0) {
    roles.add("certificate-authentication");
  }
  return [...roles];
}

function summarizeBagCounts(counts: Pkcs12BagCounts): string {
  return Object.entries(counts)
    .filter(([, n]) => n > 0)
    .map(([k, n]) => `${k}=${n}`)
    .join(",") || "bags=none";
}

function observationFromCertDer(
  sourcePath: string,
  containerFingerprint: string,
  certDer: Buffer,
  ctx: CollectorContext,
  extras: { keyBagPresent: boolean; bagSummary: string },
): DiscoveryObservation | null {
  try {
    const cert = new X509Certificate(certDer);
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
      collectorId: "pkcs12",
      observationKind: "DIRECTLY_OBSERVED",
      method: "pkcs12-cert-bag-parse",
      extraBasis: [
        "Parsed from PKCS#12 public certBag only; private-key bags refused; not runtime",
      ],
    });

    const observationId = fingerprintBytes(
      `pkcs12|${fp}|${signatureAlgorithm}|${sourcePath}`,
    ).slice(0, 32);

    const notes = [
      ...confidenceNotes(cal),
      "Parsed X.509 from PKCS#12 certBag; private-key bags never emitted",
      `containerFingerprint=${containerFingerprint}`,
      `certificateDerFingerprint=${fp}`,
      `subjectPublicKeyAlgorithm=${publicKeyAlgorithm}`,
      `certificateSignatureAlgorithm=${signatureAlgorithm}`,
      keyUsage.length ? `keyUsage=${keyUsage.join(",")}` : "keyUsage=unspecified",
      `bagSummary:${extras.bagSummary}`,
    ];
    if (extras.keyBagPresent) {
      notes.push("PRIVATE_KEY_BAG_PRESENT:key material refused (no key bytes)");
    }

    const baseEvidence: DiscoveryEvidence = {
      collectorId: "pkcs12",
      collectorVersion: COLLECTOR_VERSION,
      runId: ctx.runId,
      observedAt: ctx.nowIso,
      scopeId: ctx.scope.scopeId,
      method: "pkcs12-cert-bag-parse",
      observationKind: "DIRECTLY_OBSERVED",
      sourceReference: sourcePath,
      // Bind INV-CUST / C3 to container file bytes (cert DER fp recorded in notes/asset).
      contentFingerprint: containerFingerprint,
      confidence: cal.confidence,
      confidenceBand: cal.band,
      confidenceBasis: cal.basis,
      notes,
    };
    const evidence = withPkcs12ProvenanceOverlay(baseEvidence, observationId);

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
      discoverySources: ["pkcs12"],
      observationKind: "DIRECTLY_OBSERVED" as const,
      quantumClassification: "UNKNOWN" as const,
      migrationPriority: 0,
      classificationReasons: [] as string[],
      evidence: [evidence],
      metadata: {
        keyUsage: keyUsage.join(",") || "unspecified",
        pkcs12ContainerFingerprint: containerFingerprint,
        certificateDerFingerprint: fp,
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

function looksLikePemPrivateKey(raw: Buffer): boolean {
  const head = raw.subarray(0, Math.min(raw.byteLength, 256)).toString("utf8");
  return /-----BEGIN ([A-Z0-9]+ )?PRIVATE KEY-----/.test(head);
}

export const pkcs12Collector: DiscoveryCollector = {
  id: "pkcs12",
  version: COLLECTOR_VERSION,
  async collect(ctx): Promise<CollectorResult> {
    const observations: DiscoveryObservation[] = [];
    const failures: CollectorResult["failures"] = [];
    let candidatesSeen = 0;

    for (const root of ctx.scope.filesystemRoots) {
      const files = await walkPkcs12Candidates(
        root,
        ctx.scope.maxDepth,
        ctx.scope.maxFiles,
      );
      for (const file of files) {
        candidatesSeen++;
        try {
          assertPathInScope(ctx.scope, file);
          let raw: Buffer;
          try {
            raw = (await readFileNoFollow(file, {
              maxBytes: ctx.scope.maxFileBytes,
            })) as Buffer;
          } catch (err) {
            if (
              err instanceof DiscoveryFsError &&
              err.code === "FILE_TOO_LARGE"
            ) {
              failures.push({
                collectorId: "pkcs12",
                status: "partial",
                code: "FILE_TOO_LARGE",
                message: "skipped oversized PKCS#12 candidate",
                retriable: false,
              });
              continue;
            }
            if (
              err instanceof DiscoveryFsError &&
              err.code === "SYMLINK_REFUSED"
            ) {
              continue;
            }
            throw err;
          }

          // AC-P12-10: PEM private key renamed .p12 — refuse, never emit key.
          if (looksLikePemPrivateKey(raw)) {
            failures.push({
              collectorId: "pkcs12",
              status: "partial",
              code: "PRIVATE_KEY_MATERIAL_REFUSED",
              message:
                "candidate looks like PEM private-key material — refused as PKCS#12 inventory",
              retriable: false,
            });
            continue;
          }

          const containerFingerprint = fingerprintBytes(raw);
          const parsed = await parsePkcs12PublicCerts(
            new Uint8Array(raw.buffer, raw.byteOffset, raw.byteLength),
          );

          // Drop raw reference promptly (S6) — parse already copied needed cert DERs.
          raw = Buffer.alloc(0);

          if (!parsed.ok) {
            failures.push({
              collectorId: "pkcs12",
              status: "partial",
              code: parsed.code,
              message: parsed.message,
              retriable: false,
            });
            continue;
          }

          const bagSummary = summarizeBagCounts(parsed.bagCounts);
          let emitted = 0;
          for (const certDer of parsed.certDers) {
            const obs = observationFromCertDer(
              file,
              containerFingerprint,
              certDer,
              ctx,
              {
                keyBagPresent: parsed.keyBagPresent,
                bagSummary,
              },
            );
            if (obs) {
              observations.push(obs);
              emitted++;
            } else {
              failures.push({
                collectorId: "pkcs12",
                status: "partial",
                code: "MALFORMED_CERT",
                message: `certBag DER failed X.509 parse in ${file}`,
                retriable: false,
              });
            }
          }

          if (parsed.keyBagPresent) {
            failures.push({
              collectorId: "pkcs12",
              status: "partial",
              code: "PRIVATE_KEY_BAG_REFUSED",
              message:
                "PKCS#12 contains private-key bag(s); public certs extracted when unambiguous; key bytes not emitted",
              retriable: false,
            });
          }
          if (parsed.secretBagPresent) {
            failures.push({
              collectorId: "pkcs12",
              status: "partial",
              code: "SECRET_BAG_REFUSED",
              message:
                "PKCS#12 contains secretBag; secret bytes not emitted",
              retriable: false,
            });
          }
          if (parsed.crlSkipped) {
            failures.push({
              collectorId: "pkcs12",
              status: "partial",
              code: "CRL_BAG_SKIPPED",
              message: "CRL bag skipped — out of MVP inventory scope",
              retriable: false,
            });
          }
          if (emitted === 0 && parsed.certDers.length > 0) {
            failures.push({
              collectorId: "pkcs12",
              status: "partial",
              code: "MALFORMED_CERT",
              message: "all certBag DERs failed X.509 parse",
              retriable: false,
            });
          }
        } catch (err) {
          failures.push({
            collectorId: "pkcs12",
            status: "partial",
            code: "PARSE_OR_SCOPE",
            message: err instanceof Error ? err.message : String(err),
            retriable: false,
          });
        }
      }
    }

    if (candidatesSeen === 0 && ctx.scope.filesystemRoots.length > 0) {
      failures.push({
        collectorId: "pkcs12",
        status: "ok",
        code: "NO_FILES",
        message: "no PKCS#12 candidates under scope",
        retriable: false,
      });
    }

    return { collectorId: "pkcs12", observations, failures };
  },
};
