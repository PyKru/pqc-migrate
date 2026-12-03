/**
 * CRI-DISCOVERY-OPERATOR-SOT-01 — lightweight doc honesty lock.
 * Docs/operator SoT only: matrix ⊇ tip registry; K8s live vs FS wording;
 * discovery CBOM path documents per-evidence confidence policy.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { REGISTERED_COLLECTOR_IDS } from "../../../discovery/conformance/matrix";
import { CBOM_CONFIDENCE_POLICY } from "../../../capabilities/discovery/cbom-aggregation";

const REPO = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../..",
);

function readRepo(rel: string): string {
  return readFileSync(path.join(REPO, rel), "utf8");
}

describe("CRI-DISCOVERY-OPERATOR-SOT-01 tip honesty", () => {
  it("collector support matrix lists every registered collector id", () => {
    const matrix = readRepo("docs/discovery/collector-support-matrix.md");
    for (const id of REGISTERED_COLLECTOR_IDS) {
      expect(matrix).toContain(id);
    }
    expect(matrix).toMatch(/filesystem_k8s_tls/);
    expect(matrix).toMatch(/filesystem_tls_config/);
    expect(matrix).toMatch(/Not implemented/);
    expect(matrix).toMatch(/ADV-DISC-009/);
  });

  it("known-limitations distinguish live K8s API from filesystem kubernetes-tls", () => {
    const limitations = readRepo("docs/discovery/known-limitations.md");
    expect(limitations).toMatch(/live.*Kubernetes API|live K8s API/i);
    expect(limitations).toContain("kubernetes-tls");
    expect(limitations).toContain("tls-config");
    expect(limitations).toMatch(/ADV-DISC-009/);
    expect(limitations).not.toMatch(
      /Load balancers \/ ACM \/ K8s not implemented \(ADV-DISC-009\)/,
    );
  });

  it("cbom interop docs discovery path as per-evidence-only", () => {
    const interop = readRepo("docs/cbom-interoperability.md");
    expect(interop).toContain(CBOM_CONFIDENCE_POLICY);
    expect(interop).toMatch(/per-evidence/);
    expect(interop).toMatch(/discoveryInventoryToCbom|discovery inventory/i);
    expect(interop).toMatch(/confidence ≠ completeness ≠ integrity/i);

    const contract = readRepo(
      "docs/discovery-operator-sot-01/cbom-confidence-contract.md",
    );
    expect(contract).toContain(CBOM_CONFIDENCE_POLICY);
    expect(contract).toMatch(/\*\*Confidence\*\*/);
    expect(contract).toMatch(/\*\*Completeness\*\*/);
    expect(contract).toMatch(/\*\*Integrity\*\*/);
    expect(contract).toMatch(/\*\*Status\*\*/);
    expect(contract).toMatch(/\*\*Identity\*\*/);
    expect(contract).toMatch(/\*\*Assurance\*\*/);
  });

  it("mission pack baseline records tip match and leaves IR blank slot", () => {
    const baseline = readRepo("docs/discovery-operator-sot-01/baseline.md");
    expect(baseline).toContain(
      "91f33efccad52ffbb49a6f0b97053c2f770d9b59",
    );
    expect(baseline).toMatch(/\*\*MATCH\*\*/);
    expect(baseline).toMatch(/OBJECTIVE_ALREADY_SATISFIED/);
    expect(baseline).toMatch(/CL-06/);

    const k8s = readRepo(
      "docs/discovery-operator-sot-01/k8s-capability-contract.md",
    );
    expect(k8s).toMatch(/Resource \/ config inspection/);
    expect(k8s).toMatch(/Live endpoint probe/);
    expect(k8s).toMatch(/Negotiation observation/);
    expect(k8s).toMatch(/Cloud \/ live cluster inventory/);
  });
});
