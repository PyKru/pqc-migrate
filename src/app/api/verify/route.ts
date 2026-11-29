import { NextResponse } from "next/server";
import {
  utf8Encode,
  verifyHybrid,
  type HybridSignature,
} from "@/lib/crypto";
import { getMigrationState, recordEvent } from "@/lib/migration-store";


export async function POST(request: Request) {
  const body = (await request.json()) as {
    message?: string;
    signature?: HybridSignature;
    require?: "any" | "rsa" | "pq" | "both";
  };

  if (!body.message || !body.signature) {
    return NextResponse.json(
      { error: "message and signature are required" },
      { status: 400 },
    );
  }

  const state = getMigrationState();
  const result = verifyHybrid({
    message: utf8Encode(body.message),
    signature: body.signature,
    keyring: state.keyring,
    require: body.require ?? "any",
  });

  recordEvent(
    "verify",
    `Verify require=${body.require ?? "any"} → valid=${result.valid} rsa=${result.rsaValid} pq=${result.pqValid}`,
  );

  return NextResponse.json(result);
}
