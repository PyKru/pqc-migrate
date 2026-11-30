#!/usr/bin/env npx tsx
/**
 * Production-grade migration assurance demo (v0.1.0).
 * Exercises happy path + process-crash rollback without a full orchestrator.
 */
import { mkdtempSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  runAssuranceMigration,
  runAssuranceWithProcessCrash,
  WORKER_EXIT_CRASH,
} from "../migration/assurance/run";
import { verifyAssuranceStore } from "../migration/assurance/verify";
import { labSubjectBinding } from "../migration/assurance/subject-binding";

const out = process.argv.includes("--out")
  ? process.argv[process.argv.indexOf("--out") + 1]!
  : mkdtempSync(path.join(tmpdir(), "pqc-assurance-demo-"));
mkdirSync(out, { recursive: true });
const root = mkdtempSync(path.join(out, "runs-"));

const steps: Array<{ id: string; ok: boolean; detail: string }> = [];

function step(id: string, ok: boolean, detail: string) {
  steps.push({ id, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${id} — ${detail}`);
}

const happy = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
  root,
  operationId: "demo-op-happy",
  plaintext: "assurance-demo-payload",
});
const happyVerify = verifyAssuranceStore({
  storePath: happy.storePath,
  expectedOperationId: "demo-op-happy",
});
step(
  "happy-path-bound-evidence",
  happy.status === "completed" && happyVerify.outcome === "verification_true",
  `status=${happy.status} verify=${happyVerify.outcome}`,
);

const outage = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
  root,
  plaintext: "outage-demo",
  providerOutage: { duringExecution: true },
});
step(
  "provider-outage-during",
  outage.status === "failed" &&
    Boolean(outage.providerOutageDetail?.includes("weaker classical")),
  outage.providerOutageDetail ?? outage.status,
);

const downgrade = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
  root,
  plaintext: "downgrade-demo",
  attemptWeakerFallback: true,
});
step(
  "reject-weaker-fallback",
  downgrade.status === "failed" && Boolean(downgrade.downgradeRejected),
  downgrade.downgradeRejected ?? downgrade.status,
);

const crashed = runAssuranceWithProcessCrash({
      subjectBinding: labSubjectBinding(),
  root,
  crashAfterStage: "migrate-hybrid",
  plaintext: "demo-crash-rollback",
  operationId: "demo-op-crash-rollback",
  recovery: "rollback",
});
step(
  "process-crash-durable-rollback",
  crashed.childCrashed &&
    crashed.childExitCode === WORKER_EXIT_CRASH &&
    crashed.status === "rolled-back" &&
    crashed.rollback?.matchesCheckpoint === true,
  `exit=${crashed.childExitCode} status=${crashed.status}`,
);

const crashVerify = verifyAssuranceStore({
  storePath: crashed.storePath,
  expectedOperationId: "demo-op-crash-rollback",
});
step(
  "post-crash-independent-verify",
  crashVerify.outcome === "verification_true",
  crashVerify.detail,
);

const passed = steps.filter((s) => s.ok).length;
const failed = steps.filter((s) => !s.ok).length;
const report = {
  ok: failed === 0,
  packageVersion: "0.1.0",
  kind: "migration-assurance-demo",
  out,
  passed,
  failed,
  steps,
};
writeFileSync(path.join(out, "report.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
process.exit(failed === 0 ? 0 : 1);
