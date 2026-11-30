import path from "node:path";
import { NextResponse } from "next/server";
import { assessDiscovery, loadRiskWeights } from "@migration/assessment";
import { discoverCryptoEstate } from "@migration/discovery";
import { assessMaturity } from "../../../../engines/risk/maturity";
import { createHybridKeyring } from "@/lib/crypto";
import { roundTripProof } from "@migration/validation";
import { getMigrationState } from "@/lib/migration-store";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { path?: string };
  const root = path.resolve(
    /* turbopackIgnore: true */ process.cwd(),
    body.path || "examples/sample-estate",
  );
  if (!root.startsWith(process.cwd())) {
    return NextResponse.json({ error: "Path escape" }, { status: 400 });
  }
  const discovery = await discoverCryptoEstate(root);
  const weights = await loadRiskWeights(
    path.resolve(
      /* turbopackIgnore: true */ process.cwd(),
      "examples/config/risk-weights.json",
    ),
  );
  const assessment = assessDiscovery(discovery, weights);
  const proof = roundTripProof(createHybridKeyring(), "hybrid-dual");
  const state = getMigrationState();
  const maturity = assessMaturity({
    discovery,
    assessment,
    hasMigrationPlan: true,
    hasPqcRoundTripProof: proof.ok,
    activePhase: state.phase,
  });
  return NextResponse.json({ maturity, assessmentSummary: {
    organizationScore: assessment.organizationScore,
    quantumReadiness: assessment.quantumReadiness,
  }});
}
