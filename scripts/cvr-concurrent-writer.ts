/**
 * Helper for CVR-P1-07 — attempt one save from a frozen revision snapshot.
 * Args: <rootDir> <snapshotJsonPath> <label>
 */
import { readFileSync } from "node:fs";
import { CvrCaseStore } from "../cvr/store";
import type { CvrCaseAggregate } from "../cvr/types";

const root = process.argv[2];
const snapshotPath = process.argv[3];
const label = process.argv[4];
if (!root || !snapshotPath || !label) {
  console.error("usage: cvr-concurrent-writer <root> <snapshot> <label>");
  process.exit(1);
}

const snap = JSON.parse(readFileSync(snapshotPath, "utf8")) as {
  expectedRevision: number;
  aggregate: CvrCaseAggregate;
};

const store = new CvrCaseStore(root);
const agg = structuredClone(snap.aggregate) as CvrCaseAggregate;
agg.case.label = label;
try {
  store.save(agg, { expectedRevision: snap.expectedRevision });
  process.stdout.write("OK\n");
} catch (e) {
  const err = e as { code?: string; message?: string };
  process.stdout.write(`ERR:${err?.code || err?.message || String(e)}\n`);
  process.exit(2);
}
