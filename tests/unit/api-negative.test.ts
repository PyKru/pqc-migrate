import { describe, expect, it } from "vitest";
import { POST as encryptPost } from "../../src/app/api/encrypt/route";
import { POST as decryptPost } from "../../src/app/api/decrypt/route";
import { POST as migratePost } from "../../src/app/api/migrate/route";
import { POST as discoverPost } from "../../src/app/api/discover/route";
import { POST as verifyPost } from "../../src/app/api/verify/route";
import { resetMigrationState } from "../../src/lib/migration-store";
import {
  createHybridKeyring,
  signHybrid,
  utf8Encode,
} from "../../core/crypto";

function jsonRequest(body: unknown) {
  return new Request("http://localhost/api", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("negative / edge: API routes", () => {
  it("encrypt rejects missing plaintext", async () => {
    resetMigrationState();
    const res = await encryptPost(jsonRequest({}));
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toMatch(/plaintext/i);
  });

  it("encrypt rejects invalid phase", async () => {
    resetMigrationState();
    const res = await encryptPost(
      jsonRequest({ plaintext: "x", phase: "not-a-phase" }),
    );
    expect(res.status).toBe(400);
  });

  it("decrypt rejects missing envelope", async () => {
    resetMigrationState();
    const res = await decryptPost(jsonRequest({}));
    expect(res.status).toBe(400);
  });

  it("decrypt returns 400 for tampered envelope", async () => {
    resetMigrationState();
    const sealed = await encryptPost(
      jsonRequest({ plaintext: "api-edge", phase: "hybrid-dual" }),
    );
    const { envelope } = await sealed.json();
    const raw = Buffer.from(envelope.ciphertext, "base64");
    raw[0] ^= 0xff;
    envelope.ciphertext = raw.toString("base64");

    const res = await decryptPost(
      jsonRequest({ envelope, prefer: "auto" }),
    );
    expect(res.status).toBe(400);
  });

  it("migrate set-phase rejects pq-only without authorize", async () => {
    resetMigrationState();
    const res = await migratePost(
      jsonRequest({ action: "set-phase", phase: "pq-only" }),
    );
    expect(res.status).toBe(403);
  });

  it("migrate rejects unknown action", async () => {
    resetMigrationState();
    const res = await migratePost(jsonRequest({ action: "nope" }));
    expect(res.status).toBe(400);
  });

  it("discover rejects path outside workspace", async () => {
    resetMigrationState();
    const res = await discoverPost(
      jsonRequest({ path: "../outside-workspace" }),
    );
    // ../ may still resolve under cwd depending on path; force absolute escape
    const escape = await discoverPost(
      jsonRequest({ path: "/tmp" }),
    );
    expect([res.status, escape.status].some((s) => s === 400)).toBe(true);
  });

  it("verify rejects missing fields and fails on bad signature", async () => {
    resetMigrationState();
    const missing = await verifyPost(jsonRequest({ message: "x" }));
    expect(missing.status).toBe(400);

    const keyring = createHybridKeyring();
    // Use store keyring by encrypting first so status keyring exists — verify uses store keyring
    await encryptPost(jsonRequest({ plaintext: "warm" }));
    const message = "signed";
    // Sign with a throwaway keyring — store keyring won't match → valid false
    const foreign = signHybrid({
      message: utf8Encode(message),
      keyring,
      phase: "hybrid-dual",
    });
    const res = await verifyPost(
      jsonRequest({ message, signature: foreign, require: "any" }),
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.valid).toBe(false);
  });
});
