import path from "node:path";
import { NextResponse } from "next/server";
import { inventoryCertificates } from "../../../../infrastructure/certificates/inventory";
import { planCertificateLifecycle } from "../../../../infrastructure/certificates/lifecycle";
import { assessTlsConfigs } from "../../../../infrastructure/tls/assess";
import { assessHybridTlsStacks } from "../../../../infrastructure/tls/hybrid-stacks";
import {
  advanceOrchestrator,
  createOrchestratorJob,
  orchestratorStatusView,
  rollbackOrchestrator,
} from "../../../../migration/orchestration/orchestrator";
import { runSecurityAssessment } from "../../../../core/security-assessment";
import { recordEvent } from "@/lib/migration-store";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    action?:
      | "cert-lifecycle"
      | "tls-hybrid"
      | "orchestrate"
      | "security-assessment"
      | "all";
    path?: string;
    authorize?: boolean;
    dryRun?: boolean;
  };

  const action = body.action ?? "all";
  const root = path.resolve(
    /* turbopackIgnore: true */ process.cwd(),
    body.path || "examples/sample-estate",
  );
  if (!root.startsWith(process.cwd())) {
    return NextResponse.json({ error: "Path must remain inside workspace" }, { status: 400 });
  }

  const result: Record<string, unknown> = {};

  if (action === "cert-lifecycle" || action === "all") {
    const inventory = await inventoryCertificates(root);
    result.certificateLifecycle = planCertificateLifecycle(inventory);
  }

  if (action === "tls-hybrid" || action === "all") {
    const tls = await assessTlsConfigs(root);
    result.tlsHybrid = assessHybridTlsStacks(tls.summary.total);
    result.tlsFindings = tls.summary;
  }

  if (action === "orchestrate" || action === "all") {
    const dryRun = body.dryRun ?? true;
    let job = createOrchestratorJob({
      targetPhase: "hybrid-dual",
      dryRun,
      authorize: body.authorize ?? false,
      actor: "dashboard",
      canaryPercent: 5,
    });
    // Advance through all stages (including final completion transition).
    for (let i = 0; i < 16 && job.status === "active"; i++) {
      job = advanceOrchestrator(job);
    }
    const rolled = rollbackOrchestrator({ ...job });
    result.orchestrator = {
      completedView: orchestratorStatusView(job),
      rollbackDemo: orchestratorStatusView(rolled),
    };
  }

  if (action === "security-assessment" || action === "all") {
    result.securityAssessment = runSecurityAssessment();
  }

  recordEvent(
    "assess",
    `Phase 4/5 enterprise action=${action}`,
  );

  return NextResponse.json(result);
}
