#!/usr/bin/env npx tsx
/**
 * Child-process crash worker for migration assurance.
 * Completes stages up to --crash-after, persists durable state, then exits 77.
 *
 * Parent recovers via resumeAssuranceRun / rollbackAssuranceRun — proving
 * durable rollback across a real process boundary (not an in-process call).
 */
import {
  runAssuranceMigration,
  WORKER_EXIT_CRASH,
} from "../migration/assurance/run";
import type { AssuranceStage } from "../migration/assurance/types";

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(name);
  if (i < 0) return undefined;
  return process.argv[i + 1];
}

const storePath = arg("--store");
const runId = arg("--run-id");
const operationId = arg("--operation-id");
const plaintext = arg("--plaintext");
const crashAfter = arg("--crash-after") as AssuranceStage | undefined;

if (!storePath || !runId || !operationId || !crashAfter) {
  console.error(
    "usage: assurance-crash-worker --store <path> --run-id <id> --operation-id <id> --crash-after <stage> [--plaintext <text>]",
  );
  process.exit(2);
}

const result = runAssuranceMigration({
  storePath,
  runId,
  operationId,
  plaintext,
  crashAfterStage: crashAfter,
  workerMode: true,
  actor: "assurance-crash-worker",
});

if (result.status === "crashed" || result.crashSignal) {
  console.log(
    JSON.stringify({
      status: "crashed",
      stage: result.crashSignal ?? result.evidence.stage,
      storePath: result.storePath,
      operationId: result.operationId,
      runId: result.runId,
    }),
  );
  process.exit(WORKER_EXIT_CRASH);
}

console.error(
  JSON.stringify({
    unexpected: true,
    status: result.status,
    stage: result.evidence.stage,
  }),
);
process.exit(1);
