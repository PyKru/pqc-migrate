/**
 * CVR-01 Phase 2 TBEAR — identity, authorization, and attestation types.
 
 *
 * SoT after CRI-TRANSFORM-01-B72 directory extract (TX-P6-ASR multi-file).
 * Extracted from `cvr/identity/` (compat re-export retained at old path).
 * Does not weaken evidence isolation / identity / auth, rewrite verdicts,
 * reopen CRI-00 EXTERNAL_HOLD, or invent ACCEPTED_RISK owners.
*/

export type AuthenticationAssuranceState =
  | "UNAUTHENTICATED"
  | "OIDC_AUTHENTICATED"
  | "WEBAUTHN_VERIFIED"
  | "SESSION_EXPIRED"
  | "CREDENTIAL_REVOKED"
  | "AUTHENTICATION_INVALID";

export type ReviewerRole =
  | "RESEARCH_REVIEWER"
  | "SENIOR_RESEARCH_REVIEWER"
  | "REVIEW_APPROVER"
  | "REVIEW_ADMIN"
  | "READ_ONLY_AUDITOR";

export type AttestationVerificationResult =
  | "VALID_CURRENT"
  | "VALID_AT_SIGNING_TIME"
  | "STALE_SUBJECT"
  | "REVOKED_IDENTITY"
  | "REVOKED_CREDENTIAL"
  | "REVOKED_SIGNING_KEY"
  | "INVALID_SIGNATURE"
  | "UNKNOWN_KEY"
  | "UNKNOWN_IDENTITY_STATUS"
  | "INVALID_SUBJECT_BINDING";

/** Stable identity key: issuer + subject (never email alone). */
export interface StableIdentity {
  issuer: string;
  subject: string;
}

export function identityKey(id: StableIdentity): string {
  return `${id.issuer}::${id.subject}`;
}

export interface OidcConfig {
  enabled: boolean;
  issuer: string;
  clientId: string;
  redirectUri: string;
  scopes: string[];
  requireVerifiedEmail: boolean;
  sessionMaxAgeSeconds: number;
  sessionIdleTimeoutSeconds: number;
  clockSkewSeconds: number;
  /** Allowed issuers — never accept arbitrary client-supplied issuers. */
  trustedIssuers: string[];
  /** JWKS URL derived from discovery, or explicit for tests. */
  jwksUrl?: string;
  /** Static JWKS for local/test IdP (jose JSON). */
  staticJwks?: import("jose").JSONWebKeySet;
}

export interface ReviewerSession {
  sessionId: string;
  identity: StableIdentity;
  email?: string;
  emailVerified?: boolean;
  assurance: AuthenticationAssuranceState;
  oidcAuthenticatedAt: string;
  webauthnVerifiedAt?: string;
  webauthnCredentialId?: string;
  expiresAt: string;
  idleExpiresAt: string;
  roles: ReviewerRole[];
  disabled: boolean;
}

export interface ReviewerQualification {
  qualificationId: string;
  identityKey: string;
  specialty: string;
  issuingAuthority: string;
  /** Administratively asserted — not independently certified. */
  administrativelyAsserted: true;
  validFrom: string;
  validUntil: string;
  verificationState: "ASSERTED" | "REVOKED";
}

export interface WebAuthnCredentialRecord {
  credentialId: string;
  identityKey: string;
  publicKey: Uint8Array;
  counter: number;
  transports?: string[];
  createdAt: string;
  revokedAt?: string;
  revokedReason?: string;
}

export interface ReviewSubject {
  schemaVersion: 1;
  caseId: string;
  reviewId: string;
  evidenceObjectIds: string[];
  evidenceDigests: string[];
  sourceProvenanceIds: string[];
  claimId: string;
  claimVersion: number;
  assessmentId: string;
  assessmentVersion: number;
  normalizationVersion?: string;
  technicalScopeVersion?: number;
  correctionStatus: string;
  policyVersion: string;
  reviewSchemaVersion: 1;
}

export interface SignedReviewAttestation {
  schemaVersion: 1;
  attestationId: string;
  caseId: string;
  reviewId: string;
  subject: {
    digestAlgorithm: "SHA-256";
    subjectDigest: string;
    artifactDigests: string[];
    claimVersion: number;
    assessmentVersion: number;
  };
  reviewer: {
    issuer: string;
    subject: string;
    authenticationMethod: "OIDC+WebAuthn";
    authenticatedAt: string;
    authorizationPolicyVersion: number;
    reviewerRole: ReviewerRole;
  };
  decision: "APPROVED" | "REJECTED" | "NEEDS_REVISION";
  decisionReasonDigest: string;
  createdAt: string;
  expiresAt: string | null;
  signature: {
    algorithm: "Ed25519";
    keyId: string;
    value: string;
  };
}

export interface SigningKeyRecord {
  keyId: string;
  algorithm: "Ed25519";
  publicKeyBase64: string;
  /** Private key present only in signing service / key store — never logged. */
  privateKeyBase64?: string;
  createdAt: string;
  revokedAt?: string;
  revokedReason?: string;
  hardwareBacked: false;
}
