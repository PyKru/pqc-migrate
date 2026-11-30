#!/usr/bin/env npx tsx
/**
 * Child-process crash worker for migration assurance.
 * Completes work up to the requested crash window, persists what the window
 * allows, then exits 77 so the parent can resume/rollback across a real
 * process boundary.
 */
import {
  runAssuranceMigration,
  WORKER_EXIT_CRASH,
} from "../migration/assurance/run";
import type { AssuranceStage } from "../migration/assurance/types";
import type { CrashWindow } from "../migration/assurance/faults";
import {
  normalizeSubjectBinding,
  type AssuranceSubjectBinding,
} from "../migration/assurance/subject-binding";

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
const crashWindow = (arg("--crash-window") as CrashWindow | undefined) ??
  "after-persist";
const subjectBindingRaw = arg("--subject-binding-json");

if (!storePath || !runId || !operationId || !crashAfter || !subjectBindingRaw) {
  console.error(
    "usage: assurance-crash-worker --store <path> --run-id <id> --operation-id <id> --crash-after <stage> --subject-binding-json <json> [--crash-window before-persist|during-checkpoint-write|after-persist] [--plaintext <text>]",
  );
  process.exit(2);
}

let subjectBinding: AssuranceSubjectBinding;
try {
  subjectBinding = normalizeSubjectBinding(
    JSON.parse(subjectBindingRaw) as AssuranceSubjectBinding,
  );
} catch (err) {
  console.error(
    err instanceof Error ? err.message : "invalid subject-binding-json",
  );
  process.exit(2);
}

const result = runAssuranceMigration({
  storePath,
  runId,
  operationId,
  plaintext,
  crashPlan: { stage: crashAfter, window: crashWindow },
  workerMode: true,
  actor: "assurance-crash-worker",
  subjectBinding,
});

if (result.status === "crashed" || result.crashSignal) {
  console.log(
    JSON.stringify({
      status: "crashed",
      stage: result.crashSignal ?? result.evidence.stage,
      window: result.crashWindow ?? crashWindow,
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
