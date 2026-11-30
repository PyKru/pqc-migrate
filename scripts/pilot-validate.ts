#!/usr/bin/env tsx
import path from "node:path";
import { runPilotValidation } from "../migration/pilot/validate";

async function main() {
  const estate =
    process.argv[2] ||
    path.join(__dirname, "../examples/pilot-estate");
  const result = await runPilotValidation(estate);
  console.log(JSON.stringify(result, null, 2));
  if (!result.passed) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
