/**
 * Evidence broker client — authenticated IPC (HMAC token + UDS).
 *
 * SoT after CRI-TRANSFORM-01-B71 directory extract (TX-P6-ASR multi-file).
 * Extracted from `cvr/evidence-broker/client.ts` (compat re-export retained).
 * Does not weaken evidence isolation / identity / auth or rewrite verdicts.
 */
import { createConnection } from "node:net";
import { randomUUID } from "node:crypto";
import { signBrokerRequest } from "./auth";
import type {
  BrokerRequest,
  BrokerResponse,
  EvidenceManifest,
  VerifiedSnapshot,
} from "./types";

export class EvidenceBrokerClient {
  constructor(
    private readonly socketPath: string,
    private readonly token: string,
  ) {}

  private call<T>(req: BrokerRequest): Promise<T> {
    const body = JSON.stringify(req);
    const ts = String(Date.now());
    const mac = signBrokerRequest(this.token, body, ts);
    const frame = `${ts}\t${mac}\t${body}\n`;
    return new Promise((resolve, reject) => {
      const sock = createConnection(this.socketPath);
      let buf = "";
      sock.on("connect", () => sock.write(frame));
      sock.on("data", (d) => {
        buf += d.toString("utf8");
      });
      sock.on("end", () => {
        try {
          const res = JSON.parse(buf.trim()) as BrokerResponse<T>;
          if (!res.ok) {
            const err = new Error(res.message) as Error & {
              code?: string;
              broker?: boolean;
            };
            // Explicit fields only — avoid Object.assign mass-assignment pattern.
            err.code = res.code;
            err.broker = true;
            reject(err);
          } else {
            resolve(res.result);
          }
        } catch (e) {
          reject(e);
        }
      });
      sock.on("error", reject);
    });
  }

  stageEvidence(stagingPath: string, contentType?: string) {
    return this.call<{
      stagingId: string;
      digest: string;
      byteLength: number;
    }>({
      op: "stageEvidence",
      requestId: randomUUID(),
      stagingPath,
      contentType,
    });
  }

  commitEvidence(stagingId: string, expectedDigest?: string) {
    return this.call<EvidenceManifest>({
      op: "commitEvidence",
      requestId: randomUUID(),
      stagingId,
      expectedDigest,
    });
  }

  getEvidenceManifest(evidenceId: string) {
    return this.call<EvidenceManifest>({
      op: "getEvidenceManifest",
      requestId: randomUUID(),
      evidenceId,
    });
  }

  verifyEvidence(evidenceId: string, expectedDigest: string) {
    return this.call<EvidenceManifest>({
      op: "verifyEvidence",
      requestId: randomUUID(),
      evidenceId,
      expectedDigest,
    });
  }

  async openVerifiedSnapshot(
    evidenceId: string,
    maxInlineBytes?: number,
  ): Promise<VerifiedSnapshot & { bytes?: Buffer }> {
    const r = await this.call<VerifiedSnapshot>({
      op: "openVerifiedSnapshot",
      requestId: randomUUID(),
      evidenceId,
      maxInlineBytes,
    });
    return {
      ...r,
      bytes: r.bytesBase64 ? Buffer.from(r.bytesBase64, "base64") : undefined,
    };
  }
}
