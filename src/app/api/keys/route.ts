import { NextResponse } from "next/server";
import { publicKeyringView } from "@/lib/crypto";
import {
  getMigrationState,
  resetMigrationState,
  rotateKeyring,
  statusSnapshot,
} from "@/lib/migration-store";


export async function GET() {
  const state = getMigrationState();
  return NextResponse.json({
    keyring: publicKeyringView(state.keyring),
    phase: state.phase,
  });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    action?: "rotate" | "reset";
  };

  if (body.action === "reset") {
    resetMigrationState();
  } else {
    rotateKeyring();
  }

  return NextResponse.json(statusSnapshot());
}
