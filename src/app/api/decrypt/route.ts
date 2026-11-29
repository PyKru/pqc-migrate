import { NextResponse } from "next/server";
import {
  CryptoMigrationError,
  decryptHybrid,
  utf8Decode,
  type HybridEnvelope,
} from "@/lib/crypto";
import { getMigrationState, recordEvent } from "@/lib/migration-store";


export async function POST(request: Request) {
  const body = (await request.json()) as {
    envelope?: HybridEnvelope;
    prefer?: "rsa" | "pq" | "auto";
  };

  if (!body.envelope) {
    return NextResponse.json({ error: "envelope is required" }, { status: 400 });
  }

  const state = getMigrationState();

  try {
    const plaintext = decryptHybrid({
      envelope: body.envelope,
      keyring: state.keyring,
      prefer: body.prefer ?? "auto",
    });
    const text = utf8Decode(plaintext);
    recordEvent(
      "decrypt",
      `Decrypted envelope via prefer=${body.prefer ?? "auto"} (${text.length} chars)`,
    );
    return NextResponse.json({
      plaintext: text,
      prefer: body.prefer ?? "auto",
      mode: body.envelope.mode,
    });
  } catch (error) {
    const message =
      error instanceof CryptoMigrationError
        ? error.message
        : "Decryption failed";
    recordEvent("decrypt", `Decrypt failed: ${message}`);
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
