/**
 * CVR-01 Phase 2 TBEAR — trust-boundary elimination adversarial suite.
 * Covers TB1–TB8 / E / I / W / A / S / X identifiers (see docs pack matrix).
 */
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
} from "vitest";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  writeFileSync,
  chmodSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawnSync as spawnSyncChild } from "node:child_process";
import {
  CvrCaseService,
  CvrCaseStore,
} from "../../../cvr";
import {
  ingestResearchArtifact,
  extractClaimsFromDisclosure,
  assessClaim,
  completeExpertReview,
  describeExpertReviewAttestation,
  isExpertReviewCurrent,
} from "../../../cvr/research";
import {
  startEvidenceBroker,
  EvidenceBrokerClient,
  EvidenceObjectStore,
} from "../../../cvr/evidence-broker";
import {
  OidcRelyingParty,
  WebAuthnService,
  ReviewerAuthorizationService,
  ReviewSigningKeyStore,
  ReviewAttestationService,
  completeAuthenticatedExpertReview,
  randomCredentialId,
  buildReviewSubject,
  identityKey,
} from "../../../cvr/identity";
import { createTestIdp } from "../../../cvr/identity/test-idp";
import { createConnection } from "node:net";

const REPO = path.resolve(__dirname, "../../..");
const FIX = "tests/fixtures/cvr-phase2";
const BROKER_TOKEN = "test-broker-token-32chars-minimum!";

process.env.CVR_IDENTITY_TEST_MODE = "1";

describe("Phase 2 TBEAR — evidence broker (TB1–TB3 / E*)", () => {
  let root: string;
  let sock: string;
  let broker: ReturnType<typeof startEvidenceBroker>;
  let client: EvidenceBrokerClient;

  beforeEach(() => {
    root = mkdtempSync(path.join(tmpdir(), "cvr-broker-"));
    sock = path.join(root, "run", "broker.sock");
    mkdirSync(path.dirname(sock), { recursive: true });
    broker = startEvidenceBroker({
      rootDir: root,
      socketPath: sock,
      brokerToken: BROKER_TOKEN,
      maxStageBytes: 1024 * 1024,
      mode: "dev",
    });
    client = new EvidenceBrokerClient(sock, BROKER_TOKEN);
  });

  afterEach(async () => {
    await broker.close();
  });

  it("TB2/E4: forged IPC MAC is rejected", async () => {
    const bad = new EvidenceBrokerClient(sock, "wrong-token-xxxxxxxxxxxx");
    const stage = path.join(root, "incoming.txt");
    writeFileSync(stage, "hello");
    await expect(bad.stageEvidence(stage)).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
  });

  it("TB2/E5: malformed frame without MAC rejected", async () => {
    const result = await new Promise<string>((resolve, reject) => {
      const s = createConnection(sock);
      let buf = "";
      s.on("connect", () => s.write('{"op":"inspectEvidence"}\n'));
      s.on("data", (d) => {
        buf += d.toString();
      });
      s.on("end", () => resolve(buf));
      s.on("error", reject);
    });
    const res = JSON.parse(result.trim());
    expect(res.ok).toBe(false);
    expect(res.code).toBe("UNAUTHORIZED");
  });

  it("TB3: stage→commit→openVerifiedSnapshot returns exact bytes", async () => {
    const stage = path.join(root, "artifact.bin");
    const bytes = Buffer.from("exact-evidence-bytes-v1");
    writeFileSync(stage, bytes);
    const staged = await client.stageEvidence(stage);
    const manifest = await client.commitEvidence(
      staged.stagingId,
      staged.digest,
    );
    expect(manifest.immutable).toBe(true);
    const snap = await client.openVerifiedSnapshot(manifest.evidenceId);
    expect(snap.digest).toBe(staged.digest);
    expect(snap.bytes!.equals(bytes)).toBe(true);
  });

  it("TB3-R1/E9: replace staging after commit does not change committed object", async () => {
    const stage = path.join(root, "artifact.bin");
    writeFileSync(stage, "original-v1");
    const staged = await client.stageEvidence(stage);
    const manifest = await client.commitEvidence(staged.stagingId);
    writeFileSync(stage, "substituted-v2-same?");
    const snap = await client.openVerifiedSnapshot(manifest.evidenceId);
    expect(snap.bytes!.toString()).toBe("original-v1");
  });

  it("TB3-R2/E2: overwrite of content-addressed object denied (idempotent same bytes)", async () => {
    const store = new EvidenceObjectStore(root);
    const stage = path.join(root, "a.bin");
    writeFileSync(stage, "same-bytes");
    const s1 = store.stageFromPath(stage);
    const m1 = store.commit(s1.stagingId);
    writeFileSync(stage, "same-bytes");
    const s2 = store.stageFromPath(stage);
    const m2 = store.commit(s2.stagingId);
    expect(m2.evidenceId).toBe(m1.evidenceId);
    // Different bytes → different object id
    writeFileSync(stage, "different-bytes!!");
    const s3 = store.stageFromPath(stage);
    const m3 = store.commit(s3.stagingId);
    expect(m3.evidenceId).not.toBe(m1.evidenceId);
  });

  it("TB3-R10/E16: digest mismatch on verify fails closed", async () => {
    const stage = path.join(root, "b.bin");
    writeFileSync(stage, "payload");
    const staged = await client.stageEvidence(stage);
    const m = await client.commitEvidence(staged.stagingId);
    await expect(
      client.verifyEvidence(m.evidenceId, "0".repeat(64)),
    ).rejects.toMatchObject({ code: "INTEGRITY" });
  });

  it("TB1-R2/E7: path traversal outside root denied", () => {
    const store = new EvidenceObjectStore(root);
    expect(() =>
      store.stageFromPath("/etc/passwd"),
    ).not.toThrow(); // staging reads external input — OK
    // But commit/object paths stay inside root
    const outside = path.join(root, "..", "escape");
    writeFileSync(path.join(root, "staging", "bad"), "x");
    // Invalid staging id format
    expect(() => store.commit("../escape")).toThrow();
    expect(existsSync(outside)).toBe(false);
  });

  it("TB1-R6/E6: crash before rename leaves no committed manifest", () => {
    const store = new EvidenceObjectStore(root);
    const stage = path.join(root, "c.bin");
    writeFileSync(stage, "partial");
    const s = store.stageFromPath(stage);
    // Simulate interrupt: staging exists, commit not called
    expect(existsSync(path.join(root, "staging", s.stagingId))).toBe(true);
    expect(
      existsSync(path.join(root, "manifests", `evd-${s.digest.slice(0, 32)}.json`)),
    ).toBe(false);
  });

  it("TB3-R5/E13: manifest substitution detected by verify", async () => {
    const stage = path.join(root, "d.bin");
    writeFileSync(stage, "manifest-test");
    const staged = await client.stageEvidence(stage);
    const m = await client.commitEvidence(staged.stagingId);
    const metaPath = path.join(root, "manifests", `${m.evidenceId}.json`);
    // Attempt mutate (may succeed if test runs as store owner — broker UID boundary is real protection)
    try {
      chmodSync(metaPath, 0o600);
      const forged = { ...m, digest: "f".repeat(64) };
      writeFileSync(metaPath, JSON.stringify(forged));
      await expect(
        client.verifyEvidence(m.evidenceId, m.digest),
      ).rejects.toMatchObject({ code: "INTEGRITY" });
    } catch (e) {
      // If OS denied write, that is the stronger TB1 property
      if ((e as NodeJS.ErrnoException).code === "EACCES") {
        expect(true).toBe(true);
      } else {
        throw e;
      }
    }
  });
});

describe("Phase 2 TBEAR — OS identity isolation (TB1 / E1/E3/X2)", () => {
  /**
   * Portable fixture for the production OS boundary (see evidence-custody.md):
   * objects/ mode 0700 owned by cvr-evidence. Does not require /var/lib layout;
   * passwordless sudo is required to create users (if absent) and chown.
   * Fail closed — never skipIf — so CI cannot green-wash a missing boundary.
   */
  let storeRoot: string;
  let objectsDir: string;

  function sudo(
    args: string[],
  ): ReturnType<typeof spawnSyncChild> {
    return spawnSyncChild("sudo", ["-n", ...args], { encoding: "utf8" });
  }

  function requirePasswordlessSudo(): void {
    const r = sudo(["true"]);
    if (r.status !== 0) {
      throw new Error(
        "OS identity isolation requires passwordless sudo to establish cvr-evidence ownership (tests fail closed; not skipped).",
      );
    }
  }

  function ensureOsUser(name: string): void {
    if (spawnSyncChild("id", [name], { encoding: "utf8" }).status === 0) {
      return;
    }
    const created = sudo([
      "useradd",
      "-r",
      "-s",
      "/usr/sbin/nologin",
      "-M",
      name,
    ]);
    if (created.status !== 0) {
      throw new Error(
        `Failed to create OS user ${name}: ${created.stderr || created.stdout}`,
      );
    }
  }

  beforeAll(() => {
    requirePasswordlessSudo();
    ensureOsUser("cvr-evidence");
    ensureOsUser("cvr-worker");
    storeRoot = mkdtempSync(path.join(tmpdir(), "cvr-os-isol-"));
    objectsDir = path.join(storeRoot, "objects");
    mkdirSync(objectsDir, { recursive: true });
    // Parent traversable by others (0755) so denial can be observed; objects 0700
    // matches production exclusive-write boundary for cvr-evidence.
    const owned = sudo(["chown", "-R", "cvr-evidence:cvr-evidence", storeRoot]);
    if (owned.status !== 0) {
      throw new Error(`chown fixture failed: ${owned.stderr || owned.stdout}`);
    }
    const modeRoot = sudo(["chmod", "0755", storeRoot]);
    const modeObj = sudo(["chmod", "0700", objectsDir]);
    if (modeRoot.status !== 0 || modeObj.status !== 0) {
      throw new Error("chmod fixture failed for OS isolation store");
    }
  });

  afterAll(() => {
    if (!storeRoot) return;
    // Root-owned tree — remove with sudo; fall back to best-effort.
    const removed = sudo(["rm", "-rf", storeRoot]);
    if (removed.status !== 0) {
      try {
        rmSync(storeRoot, { recursive: true, force: true });
      } catch {
        /* fixture cleanup best-effort */
      }
    }
  });

  it("E1/TB1-R1: application UID cannot write protected objects dir", () => {
    const probe = path.join(objectsDir, "app-write-probe");
    const r = spawnSyncChild("bash", ["-c", `echo pwned > '${probe}'`], {
      encoding: "utf8",
    });
    expect(r.status).not.toBe(0);
    expect(existsSync(probe)).toBe(false);
  });

  it("E3/TB1-R4: cvr-worker cannot write objects", () => {
    const probe = path.join(objectsDir, "worker-write-probe");
    const r = spawnSyncChild(
      "sudo",
      ["-n", "-u", "cvr-worker", "bash", "-c", `echo pwned > '${probe}'`],
      { encoding: "utf8" },
    );
    expect(r.status).not.toBe(0);
    expect(existsSync(probe)).toBe(false);
  });

  it("X2: same-UID sibling cannot mutate when store owned by cvr-evidence", () => {
    const probe = path.join(objectsDir, `sibling-${process.pid}`);
    const r = spawnSyncChild(
      "bash",
      ["-c", `echo sibling > '${probe}'`],
      { encoding: "utf8" },
    );
    expect(r.status).not.toBe(0);
    // cvr-evidence (TCB owner) can create — expected residual, not a bypass
    const ok = spawnSyncChild(
      "sudo",
      [
        "-n",
        "-u",
        "cvr-evidence",
        "bash",
        "-c",
        `echo ok > '${probe}' && rm -f '${probe}'`,
      ],
      { encoding: "utf8" },
    );
    expect(ok.status).toBe(0);
  });
});

describe("Phase 2 TBEAR — OIDC (I*)", () => {
  const issuer = "https://identity.test.local";
  const clientId = "cvr-review";

  it("I1–I7: issuer/audience/nonce/state/PKCE/signature/exp validations", async () => {
    const idp = await createTestIdp(issuer, clientId);
    const rp = new OidcRelyingParty({
      enabled: true,
      issuer,
      clientId,
      redirectUri: "https://cvr.test.local/auth/callback",
      scopes: ["openid", "profile", "email"],
      requireVerifiedEmail: true,
      sessionMaxAgeSeconds: 3600,
      sessionIdleTimeoutSeconds: 900,
      clockSkewSeconds: 60,
      trustedIssuers: [issuer],
      staticJwks: idp.jwks,
    });

    const start = rp.startAuthorization(
      "https://identity.test.local/authorize",
    );
    expect(start.codeChallenge).toMatch(/^[A-Za-z0-9_-]+$/);

    // Happy path
    const token = await idp.mintIdToken({
      sub: "user-1",
      nonce: start.nonce,
      email: "rev@example.com",
    });
    const ok = await rp.validateIdToken(token, {
      state: start.state,
      nonce: start.nonce,
    });
    expect(ok.identity.subject).toBe("user-1");
    expect(ok.identity.issuer).toBe(issuer);

    // I6 invalid state
    const start2 = rp.startAuthorization(
      "https://identity.test.local/authorize",
    );
    const t2 = await idp.mintIdToken({ sub: "u2", nonce: start2.nonce });
    await expect(
      rp.validateIdToken(t2, { state: "forged-state", nonce: start2.nonce }),
    ).rejects.toMatchObject({ code: "INVALID_STATE" });

    // I5 invalid nonce
    const start3 = rp.startAuthorization(
      "https://identity.test.local/authorize",
    );
    const t3 = await idp.mintIdToken({ sub: "u3", nonce: "wrong-nonce" });
    await expect(
      rp.validateIdToken(t3, { state: start3.state }),
    ).rejects.toMatchObject({ code: "INVALID_NONCE" });

    // I1 invalid issuer
    const start4 = rp.startAuthorization(
      "https://identity.test.local/authorize",
    );
    const t4 = await idp.mintIdToken({
      sub: "u4",
      nonce: start4.nonce,
      iss: "https://evil.example",
    });
    await expect(
      rp.validateIdToken(t4, { state: start4.state }),
    ).rejects.toThrow();

    // I2 invalid audience
    const start5 = rp.startAuthorization(
      "https://identity.test.local/authorize",
    );
    const t5 = await idp.mintIdToken({
      sub: "u5",
      nonce: start5.nonce,
      aud: "other-client",
    });
    await expect(
      rp.validateIdToken(t5, { state: start5.state }),
    ).rejects.toThrow();

    // I4 expired
    const start6 = rp.startAuthorization(
      "https://identity.test.local/authorize",
    );
    const t6 = await idp.mintIdToken({
      sub: "u6",
      nonce: start6.nonce,
      expOffsetSeconds: -120,
    });
    await expect(
      rp.validateIdToken(t6, { state: start6.state }),
    ).rejects.toThrow();

    // I7 PKCE
    expect(() =>
      rp.verifyPkce("not-the-verifier", start.codeChallenge),
    ).toThrow();
    rp.verifyPkce(start.codeVerifier, start.codeChallenge);

    // I8 redirect
    expect(() =>
      rp.assertRedirectUri("https://evil.example/callback"),
    ).toThrow();
  });

  it("I9: malicious discovery/jwks URL host mismatch refused", () => {
    expect(
      () =>
        new OidcRelyingParty({
          enabled: true,
          issuer: "https://identity.test.local",
          clientId: "cvr-review",
          redirectUri: "https://cvr.test.local/auth/callback",
          scopes: ["openid"],
          requireVerifiedEmail: false,
          sessionMaxAgeSeconds: 3600,
          sessionIdleTimeoutSeconds: 900,
          clockSkewSeconds: 60,
          trustedIssuers: ["https://identity.test.local"],
          jwksUrl: "https://evil.example/jwks",
        }),
    ).toThrow(/jwksUrl host/);
  });

  it("I12: email collision does not merge identities", async () => {
    const idp = await createTestIdp(issuer, clientId);
    const rp = new OidcRelyingParty({
      enabled: true,
      issuer,
      clientId,
      redirectUri: "https://cvr.test.local/auth/callback",
      scopes: ["openid", "email"],
      requireVerifiedEmail: true,
      sessionMaxAgeSeconds: 3600,
      sessionIdleTimeoutSeconds: 900,
      clockSkewSeconds: 60,
      trustedIssuers: [issuer],
      staticJwks: idp.jwks,
    });
    const s1 = rp.startAuthorization("https://identity.test.local/authorize");
    const t1 = await idp.mintIdToken({
      sub: "sub-a",
      nonce: s1.nonce,
      email: "same@example.com",
    });
    const a = await rp.validateIdToken(t1, { state: s1.state });
    const s2 = rp.startAuthorization("https://identity.test.local/authorize");
    const t2 = await idp.mintIdToken({
      sub: "sub-b",
      nonce: s2.nonce,
      email: "same@example.com",
    });
    const b = await rp.validateIdToken(t2, { state: s2.state });
    expect(identityKey(a.identity)).not.toBe(identityKey(b.identity));
    expect(a.email).toBe(b.email);
  });

  it("I14: session expiration", async () => {
    const idp = await createTestIdp(issuer, clientId);
    const rp = new OidcRelyingParty({
      enabled: true,
      issuer,
      clientId,
      redirectUri: "https://cvr.test.local/auth/callback",
      scopes: ["openid"],
      requireVerifiedEmail: false,
      sessionMaxAgeSeconds: 1,
      sessionIdleTimeoutSeconds: 1,
      clockSkewSeconds: 60,
      trustedIssuers: [issuer],
      staticJwks: idp.jwks,
    });
    const session = rp.createSession({ issuer, subject: "exp-user" });
    session.expiresAt = new Date(Date.now() - 1000).toISOString();
    const refreshed = rp.refreshIdle(session);
    expect(refreshed.assurance).toBe("SESSION_EXPIRED");
  });
});

describe("Phase 2 TBEAR — WebAuthn policy (W*)", () => {
  const wa = new WebAuthnService({
    rpName: "CVR Review",
    rpID: "cvr.test.local",
    origin: "https://cvr.test.local",
    requireUserVerification: true,
    challengeTtlMs: 60_000,
  });

  it("W6/W7: unknown and revoked credentials rejected", () => {
    const session = {
      sessionId: "s1",
      identity: {
        issuer: "https://identity.test.local",
        subject: "wa-user",
      },
      assurance: "OIDC_AUTHENTICATED" as const,
      oidcAuthenticatedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 3600_000).toISOString(),
      idleExpiresAt: new Date(Date.now() + 900_000).toISOString(),
      roles: [],
      disabled: false,
    };
    const credId = randomCredentialId();
    expect(() => wa.markVerifiedForTest(session, credId)).toThrow();
    wa.injectVerifiedCredentialForTest({
      credentialId: credId,
      identityKey: identityKey(session.identity),
      publicKey: new Uint8Array(32),
      counter: 0,
      createdAt: new Date().toISOString(),
    });
    const verified = wa.markVerifiedForTest(session, credId);
    expect(verified.assurance).toBe("WEBAUTHN_VERIFIED");
    wa.revokeCredential(credId, "lost device");
    expect(() => wa.markVerifiedForTest(session, credId)).toThrow(
      /revoked|CREDENTIAL_REVOKED/,
    );
  });

  it("W1: invalid challenge rejected at consume", async () => {
    const session = {
      sessionId: "s2",
      identity: {
        issuer: "https://identity.test.local",
        subject: "wa-user-2",
      },
      assurance: "OIDC_AUTHENTICATED" as const,
      oidcAuthenticatedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 3600_000).toISOString(),
      idleExpiresAt: new Date(Date.now() + 900_000).toISOString(),
      roles: [],
      disabled: false,
    };
    await expect(
      wa.finishAuthentication(session, {
        id: "nope",
        rawId: "nope",
        response: {
          clientDataJSON: Buffer.from(
            JSON.stringify({
              type: "webauthn.get",
              challenge: "unknown-challenge",
              origin: "https://cvr.test.local",
            }),
          ).toString("base64url"),
          authenticatorData: "AA",
          signature: "AA",
        },
        clientExtensionResults: {},
        type: "public-key",
      }),
    ).rejects.toMatchObject({ code: "INVALID_CHALLENGE" });
  });
});

describe("Phase 2 TBEAR — authorization + attestations (A*/S*/X*)", () => {
  let store: CvrCaseStore;
  let service: CvrCaseService;
  let caseId: string;
  let authz: ReviewerAuthorizationService;
  let keys: ReviewSigningKeyStore;
  let attestations: ReviewAttestationService;
  let wa: WebAuthnService;

  const identity = {
    issuer: "https://identity.test.local",
    subject: "reviewer-1",
  };

  function verifiedSession() {
    const credId = randomCredentialId();
    wa.injectVerifiedCredentialForTest({
      credentialId: credId,
      identityKey: identityKey(identity),
      publicKey: new Uint8Array(32),
      counter: 0,
      createdAt: new Date().toISOString(),
    });
    return wa.markVerifiedForTest(
      {
        sessionId: "sess",
        identity,
        assurance: "OIDC_AUTHENTICATED",
        oidcAuthenticatedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 3600_000).toISOString(),
        idleExpiresAt: new Date(Date.now() + 900_000).toISOString(),
        roles: [],
        disabled: false,
      },
      credId,
    );
  }

  beforeEach(() => {
    store = new CvrCaseStore(mkdtempSync(path.join(tmpdir(), "cvr-tbear-")));
    service = new CvrCaseService(store);
    caseId = service.createCase({
      label: "tbear",
      synthetic: true,
      seed: "tbear-case",
    }).case.caseId;
    authz = new ReviewerAuthorizationService();
    keys = new ReviewSigningKeyStore();
    keys.generateKey("review-signing-key-1");
    attestations = new ReviewAttestationService(keys);
    wa = new WebAuthnService({
      rpName: "CVR",
      rpID: "cvr.test.local",
      origin: "https://cvr.test.local",
      requireUserVerification: true,
      challengeTtlMs: 60_000,
    });
  });

  function prepareAssessment(seed: string) {
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/reduced-round.json`,
        sourceId: "src-cvr-synthetic",
        seed: `${seed}-d`,
      },
      { repoRoot: REPO },
    );
    const ex = extractClaimsFromDisclosure(
      service,
      caseId,
      ing.disclosure.disclosureId,
    );
    const a = assessClaim(service, caseId, {
      claimId: ex.claims[0]!.claimId,
      seed: `${seed}-a`,
      expertReviewState: "REQUIRED",
    });
    return { ing, a };
  }

  it("A1: authenticated but unauthorized reviewer denied", () => {
    const session = verifiedSession();
    // No roles provisioned
    expect(() =>
      authz.authorizeReviewApproval({ session, caseId }),
    ).toThrow(/UNAUTHORIZED|no reviewer/);
  });

  it("A2: unauthorized case access denied", () => {
    const session = verifiedSession();
    authz.provisionRoles(identity, ["SENIOR_RESEARCH_REVIEWER"]);
    try {
      authz.authorizeReviewApproval({ session, caseId });
      expect.unreachable("should throw");
    } catch (e) {
      expect((e as { code?: string }).code).toBe("UNAUTHORIZED_CASE");
    }
  });

  it("A3: role escalation via session.roles ignored", () => {
    const session = {
      ...verifiedSession(),
      roles: ["REVIEW_APPROVER" as const],
    };
    // Server grants empty — session roles must not authorize
    expect(() =>
      authz.authorizeReviewApproval({ session, caseId }),
    ).toThrow();
  });

  it("A7: REVIEW_ADMIN alone cannot approve", () => {
    const session = verifiedSession();
    authz.provisionRoles(identity, ["REVIEW_ADMIN"]);
    authz.grantCaseAccess(caseId, identity, ["REVIEW_ADMIN"]);
    expect(() =>
      authz.authorizeReviewApproval({ session, caseId }),
    ).toThrow(/not authorized/);
  });

  it("S1/X4: raw COMPLETED forgery without attestation is not authenticated", () => {
    const { a } = prepareAssessment("s1");
    completeExpertReview(service, caseId, {
      assessmentId: a.assessment.assessmentId,
      decision: "ok",
      rationale: "ok",
      actor: {
        actorId: "forged@evil",
        actorSource: "local-unauthenticated-attestation",
        acknowledgment:
          "REVIEWER_IDENTITY_NOT_CRYPTOGRAPHICALLY_AUTHENTICATED",
      },
    });
    const att = describeExpertReviewAttestation(
      service,
      caseId,
      a.assessment.assessmentId,
    );
    expect(att.identityAssurance).toBe("CLAIMED_UNAUTHENTICATED");
    expect(att.cryptographicallyAuthenticatedReviewer).toBe(false);
  });

  it("S2–S8/X5: signed attestation happy path + replay + unauthorized", () => {
    const { a, ing } = prepareAssessment("s2");
    const session = verifiedSession();
    authz.provisionRoles(identity, ["SENIOR_RESEARCH_REVIEWER"]);
    authz.grantCaseAccess(caseId, identity, ["SENIOR_RESEARCH_REVIEWER"]);
    authz.assertQualification({
      qualificationId: "qual-1",
      identityKey: identityKey(identity),
      specialty: "PQC cryptanalysis",
      issuingAuthority: "CVR admin (administratively asserted)",
      administrativelyAsserted: true,
      validFrom: new Date(Date.now() - 1000).toISOString(),
      validUntil: new Date(Date.now() + 86400_000).toISOString(),
      verificationState: "ASSERTED",
    });

    const result = completeAuthenticatedExpertReview(
      service,
      caseId,
      {
        assessmentId: a.assessment.assessmentId,
        decision: "APPROVED",
        rationale: "Assessment limitations preserved; claim scoped correctly",
        session,
      },
      { authorization: authz, attestations },
    );
    expect(result.attestation.signature.algorithm).toBe("Ed25519");
    const v = attestations.verify(result.attestation, {
      expectedCaseId: caseId,
      expectedReviewId: result.attestation.reviewId,
      expectedSubject: result.subject,
      liveClaimVersion: result.subject.claimVersion,
      liveAssessmentVersion: result.subject.assessmentVersion,
    });
    expect(v.result).toBe("VALID_CURRENT");

    const desc = describeExpertReviewAttestation(
      service,
      caseId,
      a.assessment.assessmentId,
    );
    expect(desc.identityAssurance).toBe("AUTHENTICATED_HUMAN");
    expect(desc.cryptographicallyAuthenticatedReviewer).toBe(true);

    // S7 cross-case replay
    const otherSubject = buildReviewSubject({
      ...result.subject,
      caseId: "cvr-case-other",
    });
    expect(
      attestations.assertNotReplayable(result.attestation, otherSubject),
    ).toBe(true);

    // S3 subject digest modification
    const tampered = {
      ...result.attestation,
      subject: {
        ...result.attestation.subject,
        subjectDigest: "0".repeat(64),
      },
    };
    expect(attestations.verify(tampered).result).toBe("INVALID_SIGNATURE");

    // X5: revoke authz then deny new approval on a fresh case
    authz.revokeRoles(identity);
    const case2 = service.createCase({
      label: "tbear-x5",
      synthetic: true,
      seed: "tbear-x5-case",
    }).case.caseId;
    const ing2 = ingestResearchArtifact(
      service,
      store,
      case2,
      {
        artifactPath: `${FIX}/reduced-round.json`,
        sourceId: "src-cvr-synthetic",
        seed: "x5-d",
      },
      { repoRoot: REPO },
    );
    const ex2 = extractClaimsFromDisclosure(
      service,
      case2,
      ing2.disclosure.disclosureId,
    );
    const a2 = assessClaim(service, case2, {
      claimId: ex2.claims[0]!.claimId,
      seed: "x5-a",
      expertReviewState: "REQUIRED",
    });
    expect(() =>
      completeAuthenticatedExpertReview(
        service,
        case2,
        {
          assessmentId: a2.assessment.assessmentId,
          decision: "APPROVED",
          rationale: "should fail",
          session,
        },
        { authorization: authz, attestations },
      ),
    ).toThrow();

    void ing;
  });

  it("S6/S9/X6/X9: key revocation and stale assessment", () => {
    const { a } = prepareAssessment("s6");
    const session = verifiedSession();
    authz.provisionRoles(identity, ["REVIEW_APPROVER"]);
    authz.grantCaseAccess(caseId, identity, ["REVIEW_APPROVER"]);
    const result = completeAuthenticatedExpertReview(
      service,
      caseId,
      {
        assessmentId: a.assessment.assessmentId,
        decision: "APPROVED",
        rationale: "approved",
        session,
      },
      { authorization: authz, attestations },
    );

    // X6 stale assessment version
    const staleCheck = attestations.verify(result.attestation, {
      liveAssessmentVersion: result.subject.assessmentVersion + 1,
    });
    expect(staleCheck.result).toBe("STALE_SUBJECT");

    // X9 revoke signing key
    keys.revoke("review-signing-key-1", "compromise");
    const afterRevoke = attestations.verify(result.attestation, {
      requireCurrentKeys: true,
    });
    expect(afterRevoke.result).toBe("REVOKED_SIGNING_KEY");
  });

  it("S10/X7: retraction invalidates review currency", () => {
    const { a, ing } = prepareAssessment("s10");
    const session = verifiedSession();
    authz.provisionRoles(identity, ["SENIOR_RESEARCH_REVIEWER"]);
    authz.grantCaseAccess(caseId, identity, ["SENIOR_RESEARCH_REVIEWER"]);
    completeAuthenticatedExpertReview(
      service,
      caseId,
      {
        assessmentId: a.assessment.assessmentId,
        decision: "APPROVED",
        rationale: "ok",
        session,
      },
      { authorization: authz, attestations },
    );
    expect(
      isExpertReviewCurrent(service, caseId, a.assessment.assessmentId)
        .current,
    ).toBe(true);

    // Retract disclosure
    service.enrichDisclosure(caseId, ing.disclosure.disclosureId, {
      correctionStatus: "retracted",
    });
    expect(
      isExpertReviewCurrent(service, caseId, a.assessment.assessmentId)
        .current,
    ).toBe(false);
  });

  it("X1: forged AUTHENTICATED_HUMAN without attestation structure is INVALID", () => {
    const { a } = prepareAssessment("x1");
    // Bypass completeExpertReview and write forged note via status path refusal —
    // attempt service completion with incomplete authenticated fields
    expect(() =>
      service.completeResearchAssessmentExpertReview(
        caseId,
        a.assessment.assessmentId,
        {
          decision: "APPROVED",
          rationale: "forged",
          actorId: "attacker",
          actorSource: "oidc-webauthn-attestation",
          claimVersion: 1,
          artifactDigest: "abc",
          identityAssurance: "AUTHENTICATED_HUMAN",
          authenticationMechanism: "OIDC+WebAuthn",
          // missing signedAttestation
        },
      ),
    ).toThrow(/signedAttestation/);
  });

  it("S12: key rotation preserves historical verification distinction", () => {
    keys.generateKey("review-signing-key-1");
    const subject = buildReviewSubject({
      schemaVersion: 1,
      caseId: "cvr-case-x",
      reviewId: "review-1",
      evidenceObjectIds: ["d1"],
      evidenceDigests: ["aabb"],
      sourceProvenanceIds: [],
      claimId: "c1",
      claimVersion: 1,
      assessmentId: "a1",
      assessmentVersion: 1,
      correctionStatus: "none",
      policyVersion: "p1",
      reviewSchemaVersion: 1,
    });
    const session = verifiedSession();
    authz.provisionRoles(identity, ["REVIEW_APPROVER"]);
    authz.grantCaseAccess("cvr-case-x", identity, ["REVIEW_APPROVER"]);
    const att = attestations.sign({
      caseId: "cvr-case-x",
      reviewId: "review-1",
      subject,
      session,
      role: "REVIEW_APPROVER",
      authorizationPolicyVersion: 1,
      decision: "APPROVED",
      decisionReason: "ok",
    });
    keys.rotate();
    // Old key still present and not revoked → VALID_CURRENT
    expect(attestations.verify(att).result).toBe("VALID_CURRENT");
    keys.revoke(att.signature.keyId, "rotated-off");
    expect(attestations.verify(att).result).toBe("REVOKED_SIGNING_KEY");
  });

  it("S14: unsupported algorithm rejected", () => {
    const subject = buildReviewSubject({
      schemaVersion: 1,
      caseId: "c",
      reviewId: "r",
      evidenceObjectIds: ["e"],
      evidenceDigests: ["d"],
      sourceProvenanceIds: [],
      claimId: "cl",
      claimVersion: 1,
      assessmentId: "as",
      assessmentVersion: 1,
      correctionStatus: "none",
      policyVersion: "p",
      reviewSchemaVersion: 1,
    });
    const session = verifiedSession();
    const att = attestations.sign({
      caseId: "c",
      reviewId: "r",
      subject,
      session,
      role: "REVIEW_APPROVER",
      authorizationPolicyVersion: 1,
      decision: "APPROVED",
      decisionReason: "ok",
    });
    const bad = {
      ...att,
      signature: { ...att.signature, algorithm: "HS256" as "Ed25519" },
    };
    expect(attestations.verify(bad).result).toBe("INVALID_SIGNATURE");
  });
});
