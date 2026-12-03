/**
 * WebAuthn-backed reviewer authentication via @simplewebauthn/server.
 * Does not hand-roll attestation/assertion crypto.
 
 *
 * SoT after CRI-TRANSFORM-01-B72 directory extract (TX-P6-ASR multi-file).
 * Extracted from `cvr/identity/` (compat re-export retained at old path).
 * Does not weaken evidence isolation / identity / auth, rewrite verdicts,
 * reopen CRI-00 EXTERNAL_HOLD, or invent ACCEPTED_RISK owners.
*/
import {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
  type VerifiedRegistrationResponse,
  type VerifiedAuthenticationResponse,
} from "@simplewebauthn/server";
import { randomBytes } from "node:crypto";
import type { ReviewerSession, WebAuthnCredentialRecord } from "./types";
import { identityKey } from "./types";

export interface WebAuthnConfig {
  rpName: string;
  rpID: string;
  origin: string;
  /** Require user verification (phishing-resistant policy). */
  requireUserVerification: boolean;
  challengeTtlMs: number;
}

interface PendingChallenge {
  challenge: string;
  identityKey: string;
  type: "registration" | "authentication";
  expiresAt: number;
}

function b64url(buf: Buffer): string {
  return buf
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

/**
 * CRI-00 IR-INT-03 honesty: test helpers require CVR_IDENTITY_TEST_MODE=1 and
 * are refused when NODE_ENV=production (historical ARP-06 documented the gap).
 */
function assertIdentityTestHelpersAllowed(helper: string): void {
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      `${helper} refused in NODE_ENV=production (CRI-00 IR-INT-03)`,
    );
  }
  if (process.env.CVR_IDENTITY_TEST_MODE !== "1") {
    throw new Error(`${helper} refused outside test mode`);
  }
}

export class WebAuthnService {
  private credentials = new Map<string, WebAuthnCredentialRecord>();
  private pending = new Map<string, PendingChallenge>();

  constructor(private readonly config: WebAuthnConfig) {}

  listCredentials(idKey: string): WebAuthnCredentialRecord[] {
    return [...this.credentials.values()].filter(
      (c) => c.identityKey === idKey && !c.revokedAt,
    );
  }

  getCredential(credentialId: string): WebAuthnCredentialRecord | undefined {
    return this.credentials.get(credentialId);
  }

  revokeCredential(credentialId: string, reason: string): void {
    const c = this.credentials.get(credentialId);
    if (!c) {
      throw Object.assign(new Error("unknown credential"), {
        code: "UNKNOWN_CREDENTIAL",
      });
    }
    c.revokedAt = new Date().toISOString();
    c.revokedReason = reason;
  }

  async beginRegistration(session: ReviewerSession) {
    this.assertOidcSession(session);
    const idKey = identityKey(session.identity);
    const options = await generateRegistrationOptions({
      rpName: this.config.rpName,
      rpID: this.config.rpID,
      userName: idKey,
      userID: new TextEncoder().encode(idKey).slice(0, 64),
      userDisplayName: session.email ?? idKey,
      attestationType: "none",
      excludeCredentials: this.listCredentials(idKey).map((c) => ({
        id: c.credentialId,
        transports: c.transports as
          | ("usb" | "ble" | "nfc" | "internal" | "hybrid")[]
          | undefined,
      })),
      authenticatorSelection: {
        userVerification: this.config.requireUserVerification
          ? "required"
          : "preferred",
        residentKey: "preferred",
      },
    });
    this.pending.set(options.challenge, {
      challenge: options.challenge,
      identityKey: idKey,
      type: "registration",
      expiresAt: Date.now() + this.config.challengeTtlMs,
    });
    return options;
  }

  async finishRegistration(
    session: ReviewerSession,
    response: Parameters<typeof verifyRegistrationResponse>[0]["response"],
  ): Promise<WebAuthnCredentialRecord> {
    this.assertOidcSession(session);
    const idKey = identityKey(session.identity);
    const expected = this.consumeChallenge(response, "registration", idKey);
    let verification: VerifiedRegistrationResponse;
    try {
      verification = await verifyRegistrationResponse({
        response,
        expectedChallenge: expected.challenge,
        expectedOrigin: this.config.origin,
        expectedRPID: this.config.rpID,
        requireUserVerification: this.config.requireUserVerification,
      });
    } catch (err) {
      throw Object.assign(
        new Error(`WebAuthn registration failed: ${(err as Error).message}`),
        { code: "WEBAUTHN_INVALID" },
      );
    }
    if (!verification.verified || !verification.registrationInfo) {
      throw Object.assign(new Error("WebAuthn registration not verified"), {
        code: "WEBAUTHN_INVALID",
      });
    }
    const info = verification.registrationInfo;
    const credentialId = info.credential.id;
    if (this.credentials.has(credentialId)) {
      throw Object.assign(new Error("credential ID not unique"), {
        code: "CREDENTIAL_EXISTS",
      });
    }
    const record: WebAuthnCredentialRecord = {
      credentialId,
      identityKey: idKey,
      publicKey: info.credential.publicKey,
      counter: info.credential.counter,
      transports: info.credential.transports,
      createdAt: new Date().toISOString(),
    };
    this.credentials.set(credentialId, record);
    return record;
  }

  async beginAuthentication(session: ReviewerSession) {
    this.assertOidcSession(session);
    const idKey = identityKey(session.identity);
    const allow = this.listCredentials(idKey);
    if (allow.length === 0) {
      throw Object.assign(new Error("no WebAuthn credentials registered"), {
        code: "NO_CREDENTIAL",
      });
    }
    const options = await generateAuthenticationOptions({
      rpID: this.config.rpID,
      allowCredentials: allow.map((c) => ({
        id: c.credentialId,
        transports: c.transports as
          | ("usb" | "ble" | "nfc" | "internal" | "hybrid")[]
          | undefined,
      })),
      userVerification: this.config.requireUserVerification
        ? "required"
        : "preferred",
    });
    this.pending.set(options.challenge, {
      challenge: options.challenge,
      identityKey: idKey,
      type: "authentication",
      expiresAt: Date.now() + this.config.challengeTtlMs,
    });
    return options;
  }

  async finishAuthentication(
    session: ReviewerSession,
    response: Parameters<typeof verifyAuthenticationResponse>[0]["response"],
  ): Promise<ReviewerSession> {
    this.assertOidcSession(session);
    const idKey = identityKey(session.identity);
    const expected = this.consumeChallenge(response, "authentication", idKey);
    const credId =
      typeof response.id === "string" ? response.id : String(response.id);
    const record = this.credentials.get(credId);
    if (!record || record.identityKey !== idKey) {
      throw Object.assign(new Error("unknown credential"), {
        code: "UNKNOWN_CREDENTIAL",
      });
    }
    if (record.revokedAt) {
      throw Object.assign(new Error("credential revoked"), {
        code: "CREDENTIAL_REVOKED",
      });
    }
    let verification: VerifiedAuthenticationResponse;
    try {
      verification = await verifyAuthenticationResponse({
        response,
        expectedChallenge: expected.challenge,
        expectedOrigin: this.config.origin,
        expectedRPID: this.config.rpID,
        requireUserVerification: this.config.requireUserVerification,
        credential: {
          id: record.credentialId,
          publicKey: Buffer.from(record.publicKey),
          counter: record.counter,
          transports: record.transports as
            | ("usb" | "ble" | "nfc" | "internal" | "hybrid")[]
            | undefined,
        },
      });
    } catch (err) {
      throw Object.assign(
        new Error(`WebAuthn authentication failed: ${(err as Error).message}`),
        { code: "WEBAUTHN_INVALID" },
      );
    }
    if (!verification.verified) {
      throw Object.assign(new Error("WebAuthn authentication not verified"), {
        code: "WEBAUTHN_INVALID",
      });
    }
    // Counter handling: update when authenticator increments; equal counter is
    // accepted for authenticators that do not increment (documented residual).
    const newCounter = verification.authenticationInfo.newCounter;
    if (newCounter > record.counter) {
      record.counter = newCounter;
    } else if (newCounter < record.counter) {
      throw Object.assign(new Error("authenticator counter rollback"), {
        code: "WEBAUTHN_INVALID",
      });
    }
    return {
      ...session,
      assurance: "WEBAUTHN_VERIFIED",
      webauthnVerifiedAt: new Date().toISOString(),
      webauthnCredentialId: record.credentialId,
    };
  }

  /**
   * Test/dev helper: register a credential record after library verification
   * in a harness, or inject a pre-verified public key for offline unit tests
   * that still exercise revocation and assurance-state transitions.
   * Production deployments must use begin/finishRegistration with real authenticators.
   */
  injectVerifiedCredentialForTest(record: WebAuthnCredentialRecord): void {
    assertIdentityTestHelpersAllowed("injectVerifiedCredentialForTest");
    this.credentials.set(record.credentialId, record);
  }

  /**
   * Test helper: mark session WebAuthn-verified when a non-revoked credential exists.
   * Does not replace cryptographic verification in production paths.
   */
  markVerifiedForTest(
    session: ReviewerSession,
    credentialId: string,
  ): ReviewerSession {
    assertIdentityTestHelpersAllowed("markVerifiedForTest");
    const record = this.credentials.get(credentialId);
    if (!record || record.revokedAt) {
      throw Object.assign(new Error("credential missing or revoked"), {
        code: record?.revokedAt ? "CREDENTIAL_REVOKED" : "UNKNOWN_CREDENTIAL",
      });
    }
    if (record.identityKey !== identityKey(session.identity)) {
      throw Object.assign(new Error("credential identity mismatch"), {
        code: "WEBAUTHN_INVALID",
      });
    }
    return {
      ...session,
      assurance: "WEBAUTHN_VERIFIED",
      webauthnVerifiedAt: new Date().toISOString(),
      webauthnCredentialId: credentialId,
    };
  }

  private consumeChallenge(
    response: { clientExtensionResults?: unknown; response?: { clientDataJSON?: string } },
    type: PendingChallenge["type"],
    idKey: string,
  ): PendingChallenge {
    // Challenge is matched by SimpleWebAuthn against expectedChallenge we stored;
    // look up any pending of this type for identity (challenge string from clientData).
    let clientChallenge: string | undefined;
    try {
      const cd = response.response?.clientDataJSON;
      if (cd) {
        const json = Buffer.from(cd, "base64url").toString("utf8");
        clientChallenge = JSON.parse(json).challenge as string;
      }
    } catch {
      /* fall through */
    }
    const pending = clientChallenge
      ? this.pending.get(clientChallenge)
      : undefined;
    if (!pending || pending.type !== type || pending.identityKey !== idKey) {
      throw Object.assign(new Error("invalid or unknown challenge"), {
        code: "INVALID_CHALLENGE",
      });
    }
    if (Date.now() > pending.expiresAt) {
      this.pending.delete(pending.challenge);
      throw Object.assign(new Error("challenge expired"), {
        code: "INVALID_CHALLENGE",
      });
    }
    this.pending.delete(pending.challenge);
    return pending;
  }

  private assertOidcSession(session: ReviewerSession): void {
    if (
      session.assurance !== "OIDC_AUTHENTICATED" &&
      session.assurance !== "WEBAUTHN_VERIFIED"
    ) {
      throw Object.assign(new Error("OIDC session required before WebAuthn"), {
        code: "UNAUTHENTICATED",
      });
    }
    if (session.disabled) {
      throw Object.assign(new Error("identity disabled"), {
        code: "IDENTITY_DISABLED",
      });
    }
    const now = Date.now();
    if (
      now > Date.parse(session.expiresAt) ||
      now > Date.parse(session.idleExpiresAt)
    ) {
      throw Object.assign(new Error("session expired"), {
        code: "SESSION_EXPIRED",
      });
    }
  }
}

/** Generate a random credential id for test injection. */
export function randomCredentialId(): string {
  return b64url(randomBytes(32));
}
