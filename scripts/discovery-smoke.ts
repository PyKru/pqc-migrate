import path from "node:path";
import { discoveryInventoryToCbom, runDiscovery } from "../discovery";

async function main() {
  const root = path.resolve("examples/discovery-lab");
  const inv = await runDiscovery({
    filesystemRoots: [root],
    includeCollectors: [
      "certificates",
      "source-code",
      "dependencies",
      "ssh",
    ],
  });
  console.log(
    JSON.stringify(
      {
        summary: inv.summary,
        failureCodes: inv.failures.map((f) => f.code),
        sample: inv.assets.map((a) => ({
          type: a.assetType,
          alg: a.algorithm,
          kind: a.observationKind,
          q: a.quantumClassification,
          prio: a.migrationPriority,
        })),
        cbomComponents: discoveryInventoryToCbom(inv).components.length,
      },
      null,
      2,
    ),
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
