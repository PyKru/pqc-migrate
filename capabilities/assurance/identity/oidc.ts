/**
 * Provider-neutral OIDC relying party — validation via jose (maintained library).
 * Does not hand-roll JWT signature verification.
 
 *
 * SoT after CRI-TRANSFORM-01-B72 directory extract (TX-P6-ASR multi-file).
 * Extracted from `cvr/identity/` (compat re-export retained at old path).
 * Does not weaken evidence isolation / identity / auth, rewrite verdicts,
 * reopen CRI-00 EXTERNAL_HOLD, or invent ACCEPTED_RISK owners.
*/
import {
  createLocalJWKSet,
  createRemoteJWKSet,
  jwtVerify,
  type JWTPayload,
} from "jose";
import { createHash, randomBytes } from "node:crypto";
import type { OidcConfig, ReviewerSession, StableIdentity } from "./types";
import { identityKey } from "./types";

export interface OidcAuthStart {
  state: string;
  nonce: string;
  codeVerifier: string;
  codeChallenge: string;
  authorizationUrl: string;
}

export interface PendingOidcAuth {
  state: string;
  nonce: string;
  codeVerifier: string;
  createdAt: number;
  redirectUri: string;
}

function b64url(buf: Buffer): string {
  return buf
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export function createPkcePair(): { codeVerifier: string; codeChallenge: string } {
  const codeVerifier = b64url(randomBytes(32));
  const codeChallenge = b64url(
    createHash("sha256").update(codeVerifier).digest(),
  );
  return { codeVerifier, codeChallenge };
}

export class OidcRelyingParty {
  private pending = new Map<string, PendingOidcAuth>();
  private jwks:
    | ReturnType<typeof createLocalJWKSet>
    | ReturnType<typeof createRemoteJWKSet>;

  constructor(private readonly config: OidcConfig) {
    if (!config.trustedIssuers.includes(config.issuer)) {
      throw new Error("issuer must be in trustedIssuers");
    }
    if (config.staticJwks) {
      this.jwks = createLocalJWKSet(config.staticJwks);
    } else if (config.jwksUrl) {
      // Refuse arbitrary untrusted discovery URLs — jwksUrl must match trusted issuer host
      const jwksHost = new URL(config.jwksUrl).hostname;
      const issuerHost = new URL(config.issuer).hostname;
      if (jwksHost !== issuerHost) {
        throw new Error("jwksUrl host must match trusted issuer host");
      }
      this.jwks = createRemoteJWKSet(new URL(config.jwksUrl));
    } else {
      throw new Error("OidcConfig requires staticJwks or jwksUrl");
    }
  }

  startAuthorization(authorizationEndpoint: string): OidcAuthStart {
    const { codeVerifier, codeChallenge } = createPkcePair();
    const state = b64url(randomBytes(24));
    const nonce = b64url(randomBytes(24));
    this.pending.set(state, {
      state,
      nonce,
      codeVerifier,
      createdAt: Date.now(),
      redirectUri: this.config.redirectUri,
    });
    const url = new URL(authorizationEndpoint);
    url.searchParams.set("response_type", "code");
    url.searchParams.set("client_id", this.config.clientId);
    url.searchParams.set("redirect_uri", this.config.redirectUri);
    url.searchParams.set("scope", this.config.scopes.join(" "));
    url.searchParams.set("state", state);
    url.searchParams.set("nonce", nonce);
    url.searchParams.set("code_challenge", codeChallenge);
    url.searchParams.set("code_challenge_method", "S256");
    return {
      state,
      nonce,
      codeVerifier,
      codeChallenge,
      authorizationUrl: url.toString(),
    };
  }

  /**
   * Validate an ID token after code exchange (caller supplies token from token endpoint).
   * Enforces issuer, audience, nonce, exp, iat, signature.
   */
  async validateIdToken(
    idToken: string,
    expected: { state: string; nonce?: string },
  ): Promise<{
    identity: StableIdentity;
    payload: JWTPayload;
    email?: string;
    emailVerified?: boolean;
  }> {
    const pending = this.pending.get(expected.state);
    if (!pending) {
      throw Object.assign(new Error("invalid or unknown state"), {
        code: "INVALID_STATE",
      });
    }
    if (Date.now() - pending.createdAt > 600_000) {
      this.pending.delete(expected.state);
      throw Object.assign(new Error("authorization state expired"), {
        code: "INVALID_STATE",
      });
    }
    this.pending.delete(expected.state);

    const { payload, protectedHeader } = await jwtVerify(idToken, this.jwks, {
      issuer: this.config.issuer,
      audience: this.config.clientId,
      clockTolerance: this.config.clockSkewSeconds,
    });

    if (!protectedHeader.alg || protectedHeader.alg === "none") {
      throw Object.assign(new Error("unsigned tokens refused"), {
        code: "INVALID_SIGNATURE",
      });
    }
    if (!this.config.trustedIssuers.includes(String(payload.iss))) {
      throw Object.assign(new Error("issuer not trusted"), {
        code: "INVALID_ISSUER",
      });
    }
    const nonce = expected.nonce ?? pending.nonce;
    if (payload.nonce !== nonce) {
      throw Object.assign(new Error("nonce mismatch"), {
        code: "INVALID_NONCE",
      });
    }
    if (!payload.sub || typeof payload.sub !== "string") {
      throw Object.assign(new Error("missing subject"), {
        code: "INVALID_TOKEN",
      });
    }
    if (payload.azp != null && payload.azp !== this.config.clientId) {
      throw Object.assign(new Error("azp mismatch"), {
        code: "INVALID_AZP",
      });
    }

    const email =
      typeof payload.email === "string" ? payload.email : undefined;
    const emailVerified =
      payload.email_verified === true || payload.email_verified === "true";
    if (this.config.requireVerifiedEmail && email && !emailVerified) {
      throw Object.assign(new Error("email not verified"), {
        code: "EMAIL_UNVERIFIED",
      });
    }

    return {
      identity: { issuer: String(payload.iss), subject: payload.sub },
      payload,
      email,
      emailVerified,
    };
  }

  /**
   * Validate redirect_uri exactly — refuse manipulation.
   */
  assertRedirectUri(candidate: string): void {
    if (candidate !== this.config.redirectUri) {
      throw Object.assign(new Error("redirect_uri mismatch"), {
        code: "INVALID_REDIRECT",
      });
    }
  }

  /**
   * PKCE: verify code_verifier produces expected challenge (S256).
   */
  verifyPkce(codeVerifier: string, expectedChallenge: string): void {
    const challenge = b64url(
      createHash("sha256").update(codeVerifier).digest(),
    );
    if (challenge !== expectedChallenge) {
      throw Object.assign(new Error("PKCE verification failed"), {
        code: "PKCE_FAILURE",
      });
    }
  }

  createSession(
    identity: StableIdentity,
    opts?: {
      email?: string;
      emailVerified?: boolean;
      roles?: ReviewerSession["roles"];
    },
  ): ReviewerSession {
    const now = Date.now();
    return {
      sessionId: b64url(randomBytes(16)),
      identity,
      email: opts?.email,
      emailVerified: opts?.emailVerified,
      assurance: "OIDC_AUTHENTICATED",
      oidcAuthenticatedAt: new Date(now).toISOString(),
      expiresAt: new Date(
        now + this.config.sessionMaxAgeSeconds * 1000,
      ).toISOString(),
      idleExpiresAt: new Date(
        now + this.config.sessionIdleTimeoutSeconds * 1000,
      ).toISOString(),
      roles: opts?.roles ?? [],
      disabled: false,
    };
  }

  refreshIdle(session: ReviewerSession): ReviewerSession {
    if (session.disabled) {
      return { ...session, assurance: "AUTHENTICATION_INVALID" };
    }
    const now = Date.now();
    if (
      now > Date.parse(session.expiresAt) ||
      now > Date.parse(session.idleExpiresAt)
    ) {
      return { ...session, assurance: "SESSION_EXPIRED" };
    }
    return {
      ...session,
      idleExpiresAt: new Date(
        now + this.config.sessionIdleTimeoutSeconds * 1000,
      ).toISOString(),
    };
  }
}

export { identityKey };
