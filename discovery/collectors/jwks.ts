/**
 * Model B collector — static JWKS / OIDC keyset public-JWK inventory.
 *
 * CRI-DISCOVERY-JWKS-01 Phase B. Sibling of `certificates` / `pkcs12`
 * (not CERT_EXT, not PKCS creep, not CVR OIDC fetch).
 *
 * Does **not**:
 * - emit private JWK fields (`d`, CRT, `k`)
 * - fetch `jwks_uri` / `x5u` / OIDC discovery
 * - invent dependsOn / runtime / CONFIRMED from JWKS alone
 * - merge Model A/B (ADR 0002)
 * - reopen CL-06
 */

import { promises as fs } from "node:fs";
import path from "node:path";
import { applyClassification, familyOf } from "../classify";
import { calibrateConfidence, confidenceNotes } from "../confidence";
import { fingerprintBytes } from "../identity";
import { withJwksProvenanceOverlay } from "../jwks-provenance";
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
  looksLikeJwksOrJwk,
  parseJwksPublicKeys,
  type PublicJwkObservation,
} from "./jwks-parse";

const JWKS_EXT = new Set([".jwks", ".json"]);

async function walkJwksCandidates(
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
          if (JWKS_EXT.has(ext)) out.push(full);
        }
      } catch {
        /* skip */
      }
    }
  }
  await walk(root, 0);
  return out;
}

function looksLikePemPrivateKey(raw: Buffer): boolean {
  const head = raw.subarray(0, Math.min(raw.byteLength, 256)).toString("utf8");
  return /-----BEGIN ([A-Z0-9]+ )?PRIVATE KEY-----/.test(head);
}

function algorithmLabel(jwk: PublicJwkObservation): string {
  if (jwk.kty === "RSA") return "RSA";
  if (jwk.kty === "EC") return `EC-${jwk.crv ?? "unknown"}`;
  if (jwk.kty === "OKP") return jwk.crv ?? "OKP";
  return jwk.kty;
}

function rolesFromJwk(jwk: PublicJwkObservation): CryptographicRole[] {
  const roles = new Set<CryptographicRole>();
  if (jwk.use === "sig") roles.add("digital-signature");
  if (jwk.use === "enc") roles.add("key-establishment");
  for (const op of jwk.keyOps ?? []) {
    const o = op.toLowerCase();
    if (o === "sign" || o === "verify") roles.add("digital-signature");
    if (o === "encrypt" || o === "decrypt" || o === "wrapkey" || o === "unwrapkey") {
      roles.add("bulk-encryption");
    }
    if (o === "derivekey" || o === "derivebits") roles.add("key-establishment");
  }
  if (roles.size === 0) roles.add("digital-signature");
  return [...roles];
}

function observationFromPublicJwk(
  sourcePath: string,
  fileFingerprint: string,
  jwk: PublicJwkObservation,
  ctx: CollectorContext,
  form: "jwks" | "single-jwk",
): DiscoveryObservation {
  const algorithm = algorithmLabel(jwk);
  const cal = calibrateConfidence({
    collectorId: "jwks",
    observationKind: "DIRECTLY_OBSERVED",
    method: "jwks-public-parse",
    extraBasis: [
      "Parsed from local JWKS public parameters only",
      "Private JWK fields refused; not live OIDC",
      form === "single-jwk"
        ? "Single-JWK object form (IR-O5)"
        : "JWKS keys[] form",
    ],
  });

  const idSeed = [
    "jwks",
    jwk.jwkThumbprint ?? jwk.kid ?? algorithm,
    jwk.alg ?? "",
    sourcePath,
    fileFingerprint,
  ].join("|");
  const observationId = fingerprintBytes(idSeed).slice(0, 32);

  const notes: string[] = [
    ...confidenceNotes(cal),
    `jwksForm=${form}`,
    `kty=${jwk.kty}`,
  ];
  if (jwk.kid) notes.push(`kid=${jwk.kid}`);
  if (jwk.alg !== undefined) notes.push(`algDeclared=${jwk.alg}`);
  if (jwk.alg === "none" || jwk.alg === "") {
    notes.push("algHonesty:declared-none-or-empty-no-upgrade");
  }
  if (jwk.algKtyMismatch) notes.push("ALG_KTY_MISMATCH");
  if (jwk.crv) notes.push(`crv=${jwk.crv}`);
  if (jwk.keySize) notes.push(`keySizeBits=${jwk.keySize}`);
  if (jwk.jwkThumbprint) notes.push(`jwkThumbprintSha256=${jwk.jwkThumbprint}`);
  if (jwk.x5u) notes.push(`x5uRecorded=${jwk.x5u}`); // string only — never fetched
  if (jwk.x5cCount !== undefined) notes.push(`x5cCount=${jwk.x5cCount}`);
  if (jwk.x5cLeaf) {
    notes.push(`x5cLeafFingerprint=${jwk.x5cLeaf.fingerprintSha256}`);
    if (jwk.x5cLeaf.signatureAlgorithm) {
      notes.push(`x5cLeafSignatureAlgorithm=${jwk.x5cLeaf.signatureAlgorithm}`);
    }
  }
  notes.push(
    "contentFingerprint binds source file bytes for INV-CUST; jwkThumbprint identifies public JWK (RFC 7638)",
  );

  const metadata: Record<string, string> = {
    kty: jwk.kty,
  };
  if (jwk.kid) metadata.kid = jwk.kid;
  if (jwk.alg !== undefined) metadata.algDeclared = jwk.alg;
  if (jwk.algKtyMismatch) metadata.algKtyMismatch = "true";
  if (jwk.crv) metadata.crv = jwk.crv;
  if (jwk.jwkThumbprint) metadata.jwkThumbprint = jwk.jwkThumbprint;
  if (jwk.x5u) metadata.x5u = jwk.x5u;
  if (jwk.x5cCount !== undefined) metadata.x5cCount = String(jwk.x5cCount);
  if (jwk.x5cLeaf) {
    metadata.x5cLeafFingerprint = jwk.x5cLeaf.fingerprintSha256;
  }

  const baseEvidence: DiscoveryEvidence = {
    collectorId: "jwks",
    collectorVersion: COLLECTOR_VERSION,
    runId: ctx.runId,
    observedAt: ctx.nowIso,
    scopeId: ctx.scope.scopeId,
    method: "jwks-public-parse",
    observationKind: "DIRECTLY_OBSERVED",
    sourceReference: sourcePath,
    contentFingerprint: fileFingerprint,
    confidence: cal.confidence,
    confidenceBand: cal.band,
    confidenceBasis: cal.basis,
    notes,
  };

  const evidence = withJwksProvenanceOverlay(baseEvidence, observationId);

  const draft = applyClassification({
    assetType: "public-key" as const,
    algorithm,
    algorithmFamily: familyOf(algorithm),
    keySize: jwk.keySize,
    roles: rolesFromJwk(jwk),
    publicKeyFingerprint: jwk.jwkThumbprint,
    fingerprintSha256: jwk.jwkThumbprint
      ? undefined
      : fileFingerprint.slice(0, 64),
    sourceLocation: sourcePath,
    discoverySources: ["jwks"],
    observationKind: "DIRECTLY_OBSERVED" as const,
    quantumClassification: "UNKNOWN" as const,
    migrationPriority: 0,
    classificationReasons: [] as string[],
    evidence: [evidence],
    metadata,
  });

  return {
    observationId,
    provisionalId: observationId.slice(0, 16),
    asset: draft,
  };
}

export const jwksCollector: DiscoveryCollector = {
  id: "jwks",
  version: COLLECTOR_VERSION,
  async collect(ctx): Promise<CollectorResult> {
    const observations: DiscoveryObservation[] = [];
    const failures: CollectorResult["failures"] = [];
    let candidatesSeen = 0;

    for (const root of ctx.scope.filesystemRoots) {
      const files = await walkJwksCandidates(
        root,
        ctx.scope.maxDepth,
        ctx.scope.maxFiles,
      );
      for (const file of files) {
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
              candidatesSeen++;
              failures.push({
                collectorId: "jwks",
                status: "partial",
                code: "FILE_TOO_LARGE",
                message: "skipped oversized JWKS candidate",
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

          // AC-JWKS-11: PEM private key renamed .jwks/.json — refuse.
          if (looksLikePemPrivateKey(raw)) {
            candidatesSeen++;
            failures.push({
              collectorId: "jwks",
              status: "partial",
              code: "PRIVATE_KEY_MATERIAL_REFUSED",
              message:
                "candidate looks like PEM private-key material — refused as JWKS inventory",
              retriable: false,
            });
            continue;
          }

          const text = raw.toString("utf8");
          // Content classification required (IR-O5 / L3) — extension never enough.
          if (!looksLikeJwksOrJwk(text)) {
            // Not a JWKS candidate after sniff — skip silently.
            continue;
          }
          candidatesSeen++;

          const fileFingerprint = fingerprintBytes(raw);
          const parsed = parseJwksPublicKeys(text);

          // Drop raw promptly (J6).
          raw = Buffer.alloc(0);

          if (!parsed.ok) {
            failures.push({
              collectorId: "jwks",
              status: "partial",
              code: parsed.code,
              message: parsed.message,
              retriable: false,
            });
            continue;
          }

          for (const jwk of parsed.publicKeys) {
            observations.push(
              observationFromPublicJwk(
                file,
                fileFingerprint,
                jwk,
                ctx,
                parsed.form,
              ),
            );
          }

          if (parsed.refusedPrivateCount + parsed.refusedOctCount > 0) {
            const kidHint =
              parsed.refusedKids.length > 0
                ? ` kids=${parsed.refusedKids.join(",")}`
                : "";
            failures.push({
              collectorId: "jwks",
              status: "partial",
              code: "PRIVATE_JWK_REFUSED",
              message: `refused private/secret JWK members count=${parsed.refusedPrivateCount + parsed.refusedOctCount}${kidHint}; private field values not emitted`,
              retriable: false,
            });
          }
          if (parsed.unsupportedKtyCount > 0) {
            failures.push({
              collectorId: "jwks",
              status: "partial",
              code: "UNSUPPORTED_KTY",
              message: `skipped unsupported kty members count=${parsed.unsupportedKtyCount}`,
              retriable: false,
            });
          }
        } catch (err) {
          candidatesSeen++;
          failures.push({
            collectorId: "jwks",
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
        collectorId: "jwks",
        status: "ok",
        code: "NO_FILES",
        message: "no JWKS candidates under scope",
        retriable: false,
      });
    }

    return { collectorId: "jwks", observations, failures };
  },
};
