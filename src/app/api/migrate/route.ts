import { NextResponse } from "next/server";
import {
  buildCompatibilityReport,
  CryptoMigrationError,
  MIGRATION_PHASES,
  type MigrationPhase,
  utf8Encode,
} from "@/lib/crypto";
import {
  migrateLegacyBlob,
  sealLegacyRsaDemo,
} from "@migration/execution";
import { roundTripProof } from "@migration/validation";
import {
  getMigrationState,
  recordEnvelope,
  recordEvent,
  setPhase,
  statusSnapshot,
} from "@/lib/migration-store";


export async function POST(request: Request) {
  const body = (await request.json()) as {
    action?: "set-phase" | "rewrap-demo" | "proof";
    phase?: MigrationPhase;
    plaintext?: string;
    authorize?: boolean;
  };

  const action = body.action ?? "set-phase";
  const state = getMigrationState();

  if (action === "set-phase") {
    if (!body.phase || !MIGRATION_PHASES.includes(body.phase)) {
      return NextResponse.json({ error: "valid phase is required" }, { status: 400 });
    }
    if (body.phase === "pq-only" && !body.authorize) {
      return NextResponse.json(
        {
          error:
            "pq-only may break RSA-only clients — pass authorize:true after inventory clearance",
        },
        { status: 403 },
      );
    }
    setPhase(body.phase);
    return NextResponse.json({
      ...statusSnapshot(),
      compatibility: buildCompatibilityReport(body.phase),
    });
  }

  if (action === "proof") {
    const proof = roundTripProof(
      state.keyring,
      state.phase,
      body.plaintext ?? "hello-pq",
    );
    recordEvent(
      "migrate-legacy",
      `Round-trip proof phase=${state.phase} ok=${proof.ok} rsa=${proof.rsaOnlyOk} pq=${proof.pqOnlyOk}`,
    );
    return NextResponse.json(proof);
  }

  if (action === "rewrap-demo") {
    const plaintext = utf8Encode(
      body.plaintext ??
        "Payroll export sealed under RSA-2048 before migration",
    );
    const legacy = sealLegacyRsaDemo(plaintext, state.keyring);
    const targetPhase: MigrationPhase =
      state.phase === "rsa-legacy" ? "hybrid-dual" : state.phase;

    try {
      const simulated = migrateLegacyBlob({
        legacy,
        keyring: state.keyring,
        targetPhase,
        authorize: false,
        dryRun: true,
        actor: "dashboard",
      });

      if (!body.authorize) {
        recordEvent(
          "migrate-legacy",
          simulated.job.detail,
        );
        return NextResponse.json({
          dryRun: true,
          job: simulated.job,
          recovered: simulated.plaintext,
          hint: "Re-post with authorize:true to emit a hybrid envelope without deleting the legacy blob.",
        });
      }

      const executed = migrateLegacyBlob({
        legacy,
        keyring: state.keyring,
        targetPhase,
        authorize: true,
        dryRun: false,
        actor: "dashboard",
      });
      if (executed.envelope) {
        recordEnvelope(
          executed.envelope,
          `Authorized re-wrap into ${targetPhase}; legacy RSA blob retained`,
        );
      }
      return NextResponse.json({
        dryRun: false,
        job: executed.job,
        envelope: executed.envelope,
        recovered: executed.plaintext,
        targetPhase,
        compatibility: buildCompatibilityReport(
          targetPhase,
          executed.envelope,
        ),
      });
    } catch (error) {
      const message =
        error instanceof CryptoMigrationError
          ? error.message
          : "Migration failed";
      return NextResponse.json({ error: message }, { status: 400 });
    }
  }

  return NextResponse.json({ error: "unknown action" }, { status: 400 });
}
