/**
 * Evidence Storage Broker daemon — Unix domain socket + HMAC request auth.
 * OS identity boundary is directory ownership (cvr-evidence); IPC MAC authenticates callers
 * that possess the deployment token (not a forged identity string).
 *
 * SoT after CRI-TRANSFORM-01-B71 directory extract (TX-P6-ASR multi-file).
 * Extracted from `cvr/evidence-broker/server.ts` (compat re-export retained).
 * Does not weaken evidence isolation / identity / auth or rewrite verdicts.
 */
import { createServer, type Socket } from "node:net";
import { existsSync, unlinkSync, mkdirSync, appendFileSync, chmodSync } from "node:fs";
import path from "node:path";
import { verifyBrokerRequest } from "./auth";
import { EvidenceObjectStore } from "./store";
import type {
  BrokerConfig,
  BrokerRequest,
  BrokerResponse,
} from "./types";

function audit(auditPath: string, entry: Record<string, unknown>): void {
  appendFileSync(
    auditPath,
    JSON.stringify({ ...entry, at: new Date().toISOString() }) + "\n",
  );
}

export function startEvidenceBroker(config: BrokerConfig): {
  close: () => Promise<void>;
  store: EvidenceObjectStore;
  socketPath: string;
} {
  if (
    config.mode === "production" &&
    config.requiredBrokerUid != null &&
    process.getuid?.() !== config.requiredBrokerUid
  ) {
    throw new Error(
      `broker must run as uid ${config.requiredBrokerUid}, got ${process.getuid?.()}`,
    );
  }
  if (!config.brokerToken || config.brokerToken.length < 16) {
    throw new Error("brokerToken must be at least 16 characters");
  }

  mkdirSync(path.dirname(config.socketPath), { recursive: true, mode: 0o750 });
  mkdirSync(config.rootDir, { recursive: true, mode: 0o700 });
  if (existsSync(config.socketPath)) unlinkSync(config.socketPath);

  const store = new EvidenceObjectStore(config.rootDir, config.maxStageBytes);
  const auditPath = path.join(config.rootDir, "broker-audit.jsonl");

  const server = createServer((socket) => {
    let buf = Buffer.alloc(0);
    socket.on("data", (chunk) => {
      buf = Buffer.concat([buf, chunk]);
      if (buf.length > 8 * 1024 * 1024) {
        socket.end(
          JSON.stringify({
            ok: false,
            requestId: "unknown",
            code: "TOO_LARGE",
            message: "request too large",
          }) + "\n",
        );
        return;
      }
      const nl = buf.indexOf(0x0a);
      if (nl < 0) return;
      const line = buf.subarray(0, nl).toString("utf8");
      buf = buf.subarray(nl + 1);
      handleLine(socket, line);
    });
  });

  function handleLine(socket: Socket, line: string): void {
    const parts = line.split("\t");
    if (parts.length < 3) {
      respond(socket, {
        ok: false,
        requestId: "unknown",
        code: "UNAUTHORIZED",
        message: "malformed frame",
      });
      return;
    }
    const [ts, mac, body] = [parts[0]!, parts[1]!, parts.slice(2).join("\t")];
    if (!verifyBrokerRequest(config.brokerToken, body, ts, mac)) {
      respond(socket, {
        ok: false,
        requestId: "unknown",
        code: "UNAUTHORIZED",
        message: "invalid request MAC or timestamp",
      });
      audit(auditPath, { result: "UNAUTHORIZED", reason: "bad-mac" });
      return;
    }

    let req: BrokerRequest;
    let requestId = "unknown";
    try {
      req = JSON.parse(body) as BrokerRequest;
      requestId = req.requestId ?? "unknown";
    } catch {
      respond(socket, {
        ok: false,
        requestId,
        code: "INVALID_ARGUMENT",
        message: "invalid JSON",
      });
      return;
    }

    try {
      const result = dispatch(store, req);
      respond(socket, { ok: true, requestId, result });
      audit(auditPath, {
        op: req.op,
        requestId,
        result: "ok",
        evidenceId:
          (result as { evidenceId?: string }).evidenceId ??
          (result as { stagingId?: string }).stagingId ??
          null,
      });
    } catch (err) {
      const raw = (err as { code?: string }).code;
      const code =
        raw === "UNAUTHORIZED" ||
        raw === "INVALID_ARGUMENT" ||
        raw === "NOT_FOUND" ||
        raw === "INTEGRITY" ||
        raw === "FORBIDDEN_PATH" ||
        raw === "TOO_LARGE" ||
        raw === "COLLISION"
          ? raw
          : "INTERNAL";
      respond(socket, {
        ok: false,
        requestId,
        code,
        message: (err as Error).message,
      });
      audit(auditPath, {
        op: req.op,
        requestId,
        result: "error",
        message: (err as Error).message,
      });
    }
  }

  function respond(socket: Socket, body: BrokerResponse): void {
    socket.end(JSON.stringify(body) + "\n");
  }

  function dispatch(store: EvidenceObjectStore, req: BrokerRequest): unknown {
    switch (req.op) {
      case "stageEvidence":
        return store.stageFromPath(req.stagingPath, req.contentType);
      case "commitEvidence":
        return store.commit(req.stagingId, req.expectedDigest);
      case "inspectEvidence":
      case "getEvidenceManifest":
        return store.getManifest(req.evidenceId);
      case "verifyEvidence":
        return store.verify(req.evidenceId, req.expectedDigest);
      case "openVerifiedSnapshot": {
        const snap = store.openVerifiedSnapshot(
          req.evidenceId,
          req.maxInlineBytes,
        );
        return {
          evidenceId: snap.evidenceId,
          digest: snap.digest,
          byteLength: snap.byteLength,
          immutable: true as const,
          bytesBase64: snap.bytes ? snap.bytes.toString("base64") : undefined,
          snapshotPath: snap.snapshotPath,
        };
      }
      default:
        throw Object.assign(new Error("unknown op"), {
          code: "INVALID_ARGUMENT",
        });
    }
  }

  server.listen(config.socketPath);
  try {
    chmodSync(config.socketPath, 0o660);
  } catch {
    /* ignore */
  }

  return {
    store,
    socketPath: config.socketPath,
    close: () =>
      new Promise((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
        try {
          if (existsSync(config.socketPath)) unlinkSync(config.socketPath);
        } catch {
          /* ignore */
        }
      }),
  };
}
