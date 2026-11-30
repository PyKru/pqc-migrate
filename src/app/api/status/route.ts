import { NextResponse } from "next/server";
import {
  ALGORITHM_REGISTRY,
  buildCompatibilityReport,
  MIGRATION_PHASES,
  PHASE_META,
  listProviders,
} from "@/lib/crypto";
import { statusSnapshot } from "@/lib/migration-store";


export async function GET() {
  const status = statusSnapshot();
  return NextResponse.json({
    ...status,
    version: "0.1.0",
    phases: MIGRATION_PHASES.map((phase) => ({
      id: phase,
      ...PHASE_META[phase],
      active: phase === status.phase,
      protectsAgainstQuantum: PHASE_META[phase].emitsPqWrap,
    })),
    compatibility: buildCompatibilityReport(status.phase),
    algorithms: ALGORITHM_REGISTRY,
    providers: listProviders().map((p) => ({ id: p.id, label: p.label })),
  });
}
