import path from "node:path";
import { NextResponse } from "next/server";
import { assessDiscovery } from "@migration/assessment";
import { discoverCryptoEstate } from "@migration/discovery";
import { isPathInsideWorkspace } from "@/lib/discovery-honesty-api";
import { getMigrationState, recordEvent } from "@/lib/migration-store";


export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    path?: string;
  };

  const root = path.resolve(
    /* turbopackIgnore: true */ process.cwd(),
    body.path || "examples/sample-estate",
  );

  // Constrain discovery to the workspace for the demo dashboard
  // (path.relative boundary — not naive startsWith(cwd)).
  if (!isPathInsideWorkspace(root)) {
    return NextResponse.json(
      { error: "Discovery path must remain inside the workspace" },
      { status: 400 },
    );
  }

  const discovery = await discoverCryptoEstate(root);
  const assessment = assessDiscovery(discovery);
  const state = getMigrationState();
  state.lastDiscovery = {
    summary: discovery.summary,
    scannedAt: discovery.scannedAt,
    rootPath: discovery.rootPath,
    top: discovery.dependencies.slice(0, 12),
  };
  state.lastAssessment = {
    organizationScore: assessment.organizationScore,
    quantumReadiness: assessment.quantumReadiness,
    disclaimer: assessment.disclaimer,
    topAssets: assessment.assets.slice(0, 8),
  };

  recordEvent(
    "discover",
    `Read-only scan of ${discovery.rootPath}: ${discovery.summary.total} dependencies (${discovery.summary.rsaCount} RSA)`,
  );
  recordEvent(
    "assess",
    `Org risk score ${assessment.organizationScore}; quantum-readiness ${assessment.quantumReadiness} (not a security guarantee)`,
  );

  return NextResponse.json({ discovery, assessment });
}
