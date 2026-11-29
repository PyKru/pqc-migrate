import { NextResponse } from "next/server";
import {
  encryptHybrid,
  inspectEnvelopePaths,
  utf8Encode,
  type MigrationPhase,
  MIGRATION_PHASES,
} from "@/lib/crypto";
import { getMigrationState, recordEnvelope } from "@/lib/migration-store";


export async function POST(request: Request) {
  const body = (await request.json()) as {
    plaintext?: string;
    phase?: MigrationPhase;
    aad?: string;
  };

  if (!body.plaintext || typeof body.plaintext !== "string") {
    return NextResponse.json({ error: "plaintext is required" }, { status: 400 });
  }

  const state = getMigrationState();
  const phase = body.phase ?? state.phase;
  if (!MIGRATION_PHASES.includes(phase)) {
    return NextResponse.json({ error: "invalid phase" }, { status: 400 });
  }

  const envelope = encryptHybrid({
    plaintext: utf8Encode(body.plaintext),
    keyring: state.keyring,
    phase,
    aad: body.aad ?? "api/encrypt",
  });

  const paths = inspectEnvelopePaths(envelope);
  recordEnvelope(
    envelope,
    `Encrypted ${body.plaintext.length} chars in ${phase} (RSA=${paths.hasRsaPath}, PQ=${paths.hasPqPath})`,
  );

  return NextResponse.json({ envelope, paths, phase });
}
