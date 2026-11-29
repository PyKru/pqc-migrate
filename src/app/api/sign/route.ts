import { NextResponse } from "next/server";
import {
  MIGRATION_PHASES,
  signHybrid,
  utf8Encode,
  type MigrationPhase,
} from "@/lib/crypto";
import { getMigrationState, recordSignature } from "@/lib/migration-store";


export async function POST(request: Request) {
  const body = (await request.json()) as {
    message?: string;
    phase?: MigrationPhase;
  };

  if (!body.message) {
    return NextResponse.json({ error: "message is required" }, { status: 400 });
  }

  const state = getMigrationState();
  const phase = body.phase ?? state.phase;
  if (!MIGRATION_PHASES.includes(phase)) {
    return NextResponse.json({ error: "invalid phase" }, { status: 400 });
  }

  const signature = signHybrid({
    message: utf8Encode(body.message),
    keyring: state.keyring,
    phase,
  });
  recordSignature(
    signature,
    `Signed message in ${phase} (RSA=${Boolean(signature.rsaSignature)}, PQ=${Boolean(signature.pqSignature)})`,
  );

  return NextResponse.json({ signature, phase });
}
