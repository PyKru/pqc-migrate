import { writeFileSync } from "node:fs";
import {
  buildBenchAuthGateEvidence,
  benchAuthGateDigest,
} from "../bench/authorization-gate";
import {
  buildBenchRequestAbDecisionPackEvidence,
  benchRequestAbDecisionPackDigest,
} from "../bench/request-ab-decision-pack";
import {
  buildBench03WorkloadEvidence,
  bench03WorkloadDigest,
} from "../bench/bench-03-workloads";

const gate = buildBenchAuthGateEvidence();
writeFileSync(
  "docs/evidence/bench/authorization-gate.json",
  `${JSON.stringify({ ...gate, digest: benchAuthGateDigest(gate) }, null, 2)}\n`,
);

const ab = buildBenchRequestAbDecisionPackEvidence();
writeFileSync(
  "docs/evidence/bench/request-ab-decision-pack.json",
  `${JSON.stringify({ ...ab, digest: benchRequestAbDecisionPackDigest(ab) }, null, 2)}\n`,
);

const b3 = buildBench03WorkloadEvidence();
writeFileSync(
  "docs/evidence/bench/bench-03-workloads.json",
  `${JSON.stringify({ ...b3, digest: bench03WorkloadDigest(b3) }, null, 2)}\n`,
);

console.log(
  JSON.stringify(
    {
      gate: benchAuthGateDigest(gate),
      ab: benchRequestAbDecisionPackDigest(ab),
      b3: bench03WorkloadDigest(b3),
    },
    null,
    2,
  ),
);
