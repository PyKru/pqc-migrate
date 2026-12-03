/**
 * Local standards-compliant test identity provider helpers (jose).
 * Not a production IdP — used for adversarial OIDC tests only.
 
 *
 * SoT after CRI-TRANSFORM-01-B72 directory extract (TX-P6-ASR multi-file).
 * Extracted from `cvr/identity/` (compat re-export retained at old path).
 * Does not weaken evidence isolation / identity / auth, rewrite verdicts,
 * reopen CRI-00 EXTERNAL_HOLD, or invent ACCEPTED_RISK owners.
*/
import {
  exportJWK,
  generateKeyPair,
  SignJWT,
  type JWK,
} from "jose";

export async function createTestIdp(issuer: string, clientId: string) {
  const { privateKey, publicKey } = await generateKeyPair("RS256");
  const jwk = await exportJWK(publicKey);
  jwk.kid = "test-idp-key-1";
  jwk.alg = "RS256";
  jwk.use = "sig";

  return {
    issuer,
    clientId,
    jwks: { keys: [jwk as JWK] },
    privateKey,
    async rotate() {
      const next = await generateKeyPair("RS256");
      const nextJwk = await exportJWK(next.publicKey);
      nextJwk.kid = "test-idp-key-2";
      nextJwk.alg = "RS256";
      nextJwk.use = "sig";
      return {
        privateKey: next.privateKey,
        jwks: { keys: [nextJwk as JWK, jwk as JWK] },
        revokedJwks: { keys: [nextJwk as JWK] }, // old key removed
      };
    },
    async mintIdToken(claims: {
      sub: string;
      nonce: string;
      email?: string;
      email_verified?: boolean;
      azp?: string;
      expOffsetSeconds?: number;
      iss?: string;
      aud?: string;
      kid?: string;
    }) {
      const now = Math.floor(Date.now() / 1000);
      return new SignJWT({
        nonce: claims.nonce,
        email: claims.email,
        email_verified: claims.email_verified ?? true,
        azp: claims.azp ?? clientId,
      })
        .setProtectedHeader({
          alg: "RS256",
          kid: claims.kid ?? "test-idp-key-1",
        })
        .setIssuer(claims.iss ?? issuer)
        .setAudience(claims.aud ?? clientId)
        .setSubject(claims.sub)
        .setIssuedAt(now)
        .setExpirationTime(now + (claims.expOffsetSeconds ?? 3600))
        .sign(privateKey);
    },
  };
}
