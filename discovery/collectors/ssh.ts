import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { applyClassification, familyOf } from "../classify";
import { calibrateConfidence, confidenceNotes } from "../confidence";
import { fingerprintBytes } from "../identity";
import { DiscoveryFsError, readFileNoFollow } from "../safe-fs";
import { assertPathInScope } from "../scope";
import { withSshProvenanceOverlay } from "../ssh-provenance";
import type { DiscoveryEvidence, DiscoveryObservation } from "../types";
import {
  COLLECTOR_VERSION,
  type CollectorResult,
  type DiscoveryCollector,
} from "./contract";

const PUB_LINE =
  /^(ssh-rsa|ssh-ed25519|ecdsa-sha2-nistp256|ecdsa-sha2-nistp384|ecdsa-sha2-nistp521|sk-ssh-ed25519@openssh\.com)\s+(\S+)/;

function algFromSshType(t: string): { algorithm: string; keySize?: number } {
  if (t === "ssh-rsa") return { algorithm: "RSA", keySize: undefined };
  if (t === "ssh-ed25519" || t.startsWith("sk-ssh-ed25519"))
    return { algorithm: "Ed25519" };
  if (t.includes("nistp256")) return { algorithm: "ECDSA", keySize: 256 };
  if (t.includes("nistp384")) return { algorithm: "ECDSA", keySize: 384 };
  if (t.includes("nistp521")) return { algorithm: "ECDSA", keySize: 521 };
  return { algorithm: t };
}

async function walkSshCandidates(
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
      if (e.name === "node_modules" || e.name === ".git") continue;
      // Never open private key filenames
      if (/id_rsa$|id_ed25519$|id_ecdsa$|\.pem$/i.test(e.name) && !e.name.endsWith(".pub"))
        continue;
      const full = path.join(dir, e.name);
      try {
        const st = await fs.lstat(full);
        if (st.isSymbolicLink()) continue;
        if (st.isDirectory()) await walk(full, depth + 1);
        else if (
          st.isFile() &&
          (e.name.endsWith(".pub") ||
            e.name === "known_hosts" ||
            e.name === "ssh_config" ||
            e.name === "config")
        ) {
          out.push(full);
        }
      } catch {
        /* skip */
      }
    }
  }
  await walk(root, 0);
  return out;
}

export const sshCollector: DiscoveryCollector = {
  id: "ssh",
  version: COLLECTOR_VERSION,
  async collect(ctx): Promise<CollectorResult> {
    const observations: DiscoveryObservation[] = [];
    const failures: CollectorResult["failures"] = [];

    for (const root of ctx.scope.filesystemRoots) {
      const files = await walkSshCandidates(
        root,
        ctx.scope.maxDepth,
        ctx.scope.maxFiles,
      );
      for (const file of files) {
        try {
          assertPathInScope(ctx.scope, file);
          let text: string;
          try {
            text = (await readFileNoFollow(file, {
              maxBytes: ctx.scope.maxFileBytes,
              encoding: "utf8",
            })) as string;
          } catch (err) {
            if (
              err instanceof DiscoveryFsError &&
              (err.code === "FILE_TOO_LARGE" || err.code === "SYMLINK_REFUSED")
            ) {
              if (err.code === "FILE_TOO_LARGE") {
                failures.push({
                  collectorId: "ssh",
                  status: "partial",
                  code: "FILE_TOO_LARGE",
                  message: `skipped oversized SSH candidate: ${file}`,
                  retriable: false,
                });
              }
              continue;
            }
            throw err;
          }
          // Refuse content that looks like a private key
          if (/BEGIN .*PRIVATE KEY/.test(text)) {
            failures.push({
              collectorId: "ssh",
              status: "partial",
              code: "PRIVATE_KEY_REFUSED",
              message: "refused file containing private key marker",
              retriable: false,
            });
            continue;
          }

          if (path.basename(file) === "ssh_config" || path.basename(file) === "config") {
            const hostKeyAlgs = text.match(/HostKeyAlgorithms\s+(\S+)/i)?.[1];
            const kex = text.match(/KexAlgorithms\s+(\S+)/i)?.[1];
            if (hostKeyAlgs || kex) {
              const observationId = fingerprintBytes(`ssh-config|${file}`).slice(
                0,
                32,
              );
              const cal = calibrateConfidence({
                collectorId: "ssh",
                observationKind: "PARSED_FROM_CONFIGURATION",
                method: "ssh-config-parse",
              });
              const baseEvidence: DiscoveryEvidence = {
                collectorId: "ssh",
                collectorVersion: COLLECTOR_VERSION,
                runId: ctx.runId,
                observedAt: ctx.nowIso,
                scopeId: ctx.scope.scopeId,
                method: "ssh-config-parse",
                observationKind: "PARSED_FROM_CONFIGURATION",
                sourceReference: file,
                contentFingerprint: fingerprintBytes(text),
                confidence: cal.confidence,
                confidenceBand: cal.band,
                confidenceBasis: cal.basis,
                notes: [
                  ...confidenceNotes(cal),
                  "SSH config declares algorithms; not a negotiated session",
                  kex ? `KexAlgorithms=${kex}` : "",
                ].filter(Boolean),
              };
              // CRI-COLLECT-02 Option A overlay (extends COLLECT-01 contracts).
              const evidence = withSshProvenanceOverlay(
                baseEvidence,
                observationId,
              );
              const draft = applyClassification({
                assetType: "ssh-config" as const,
                algorithm: hostKeyAlgs?.split(",")[0] ?? "ssh-config",
                algorithmFamily: familyOf(hostKeyAlgs),
                roles: ["ssh-authentication"] as const,
                sourceLocation: file,
                discoverySources: ["ssh"],
                observationKind: "PARSED_FROM_CONFIGURATION" as const,
                quantumClassification: "UNKNOWN" as const,
                migrationPriority: 0,
                classificationReasons: [] as string[],
                evidence: [evidence],
                metadata: {},
              });
              observations.push({
                observationId,
                provisionalId: observationId.slice(0, 16),
                asset: {
                  ...draft,
                  roles: [...draft.roles],
                  evidence: draft.evidence as DiscoveryEvidence[],
                  classificationReasons: [...draft.classificationReasons],
                  discoverySources: [...draft.discoverySources],
                },
              });
            }
            continue;
          }

          for (const line of text.split("\n")) {
            const trimmed = line.trim();
            if (!trimmed || trimmed.startsWith("#")) continue;
            // known_hosts may have host prefixes
            const body = trimmed.includes(" ")
              ? trimmed.replace(/^(@cert-authority\s+|\|1\|[^\s]+\s+|[^\s]+\s+)/, "")
              : trimmed;
            const m = body.match(PUB_LINE) ?? trimmed.match(PUB_LINE);
            if (!m) continue;
            const sshType = m[1]!;
            const keyData = m[2]!;
            const { algorithm, keySize } = algFromSshType(sshType);
            const pubFp = createHash("sha256")
              .update(Buffer.from(keyData, "base64"))
              .digest("hex");
            const observationId = fingerprintBytes(
              `ssh-pub|${pubFp}|${file}`,
            ).slice(0, 32);
            const cal = calibrateConfidence({
              collectorId: "ssh",
              observationKind: "PARSED_FROM_CONFIGURATION",
              method: "ssh-host-key-parse",
            });
            // R1: contentFingerprint must bind raw *file* bytes (INV-CUST /
            // provenance sourcePath honesty). Key-material identity stays on
            // publicKeyFingerprint — do not hash parsed base64 keyData here.
            const baseEvidence: DiscoveryEvidence = {
              collectorId: "ssh",
              collectorVersion: COLLECTOR_VERSION,
              runId: ctx.runId,
              observedAt: ctx.nowIso,
              scopeId: ctx.scope.scopeId,
              method: "ssh-public-key-parse",
              observationKind: "PARSED_FROM_CONFIGURATION",
              sourceReference: file,
              contentFingerprint: fingerprintBytes(text),
              confidence: cal.confidence,
              confidenceBand: cal.band,
              confidenceBasis: cal.basis,
              notes: [
                ...confidenceNotes(cal),
                "Public key material only — private keys never collected",
                "contentFingerprint binds source file bytes for INV-CUST; publicKeyFingerprint identifies key material",
              ],
            };
            // CRI-COLLECT-02 Option A overlay (extends COLLECT-01 contracts).
            const evidence = withSshProvenanceOverlay(
              baseEvidence,
              observationId,
            );
            const draft = applyClassification({
              assetType: "ssh-host-key" as const,
              algorithm,
              algorithmFamily: familyOf(algorithm),
              keySize,
              roles: ["ssh-authentication"] as const,
              publicKeyFingerprint: pubFp,
              sourceLocation: file,
              discoverySources: ["ssh"],
              observationKind: "PARSED_FROM_CONFIGURATION" as const,
              quantumClassification: "UNKNOWN" as const,
              migrationPriority: 0,
              classificationReasons: [] as string[],
              evidence: [evidence],
              metadata: { sshKeyType: sshType },
            });
            observations.push({
              observationId,
              provisionalId: observationId.slice(0, 16),
              asset: {
                ...draft,
                roles: [...draft.roles],
                evidence: draft.evidence as DiscoveryEvidence[],
                classificationReasons: [...draft.classificationReasons],
                discoverySources: [...draft.discoverySources],
              },
            });
          }
        } catch (err) {
          failures.push({
            collectorId: "ssh",
            status: "partial",
            code: "SSH_PARSE",
            message: err instanceof Error ? err.message : String(err),
            retriable: false,
          });
        }
      }
    }

    return { collectorId: "ssh", observations, failures };
  },
};
