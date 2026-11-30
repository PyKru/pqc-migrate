/**
 * Multi-file durability commit marker.
 * Written LAST after checkpoint / evidence / manifest so recovery can detect
 * incomplete multi-file persists.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { atomicWrite, rawFileSha256 } from "./store";

export const COMMIT_FILE = "durable-commit.json";

export interface DurableCommit {
  kind: "migration-assurance-durable-commit";
  v: 1;
  operationId: string;
  runId: string;
  at: string;
  stage: string;
  status: string;
  hashes: {
    "evidence.json": string;
    "manifest.json": string;
    "checkpoint.json"?: string;
  };
  evidenceContentSha256: string;
}

export function writeDurableCommit(
  storePath: string,
  commit: Omit<DurableCommit, "kind" | "v" | "hashes"> & {
    hashes?: DurableCommit["hashes"];
  },
): DurableCommit {
  const hashes: DurableCommit["hashes"] = {
    "evidence.json": rawFileSha256(path.join(storePath, "evidence.json")),
    "manifest.json": rawFileSha256(path.join(storePath, "manifest.json")),
  };
  const cp = path.join(storePath, "checkpoint.json");
  if (existsSync(cp)) {
    hashes["checkpoint.json"] = rawFileSha256(cp);
  }
  const body: DurableCommit = {
    kind: "migration-assurance-durable-commit",
    v: 1,
    operationId: commit.operationId,
    runId: commit.runId,
    at: commit.at,
    stage: commit.stage,
    status: commit.status,
    hashes,
    evidenceContentSha256: commit.evidenceContentSha256,
  };
  atomicWrite(path.join(storePath, COMMIT_FILE), JSON.stringify(body, null, 2));
  return body;
}

export function readDurableCommit(storePath: string): DurableCommit | null {
  const p = path.join(storePath, COMMIT_FILE);
  if (!existsSync(p)) return null;
  return JSON.parse(readFileSync(p, "utf8")) as DurableCommit;
}

export function verifyDurableCommit(storePath: string): {
  ok: boolean;
  detail: string;
  commit: DurableCommit | null;
} {
  const commit = readDurableCommit(storePath);
  if (!commit) {
    return { ok: false, detail: "durable-commit.json missing", commit: null };
  }
  for (const [name, declared] of Object.entries(commit.hashes)) {
    const filePath = path.join(storePath, name);
    if (!existsSync(filePath)) {
      return {
        ok: false,
        detail: `commit references missing ${name}`,
        commit,
      };
    }
    const actual = rawFileSha256(filePath);
    if (actual !== declared) {
      return {
        ok: false,
        detail: `commit hash mismatch for ${name}`,
        commit,
      };
    }
  }
  return { ok: true, detail: "durable commit hashes match", commit };
}
