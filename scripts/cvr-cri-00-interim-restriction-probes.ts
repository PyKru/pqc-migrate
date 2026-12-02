/**
 * CRI-00-ENFORCEMENT-ESCALATION-01 — isolated adversarial probes for IR-INT-01…03.
 * Review/assurance only. No production systems. No destructive host changes.
 *
 * Does NOT claim PRODUCTION_VERIFIED. Results are local-lab evidence only.
 */
import {
  closeSync,
  ftruncateSync,
  mkdirSync,
  mkdtempSync,
  openSync,
  writeFileSync,
  writeSync,
  readSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { CvrCaseService, CvrCaseStore } from "../cvr";
import { ingestResearchArtifact } from "../cvr/research";
import {
  WebAuthnService,
  ReviewerAuthorizationService,
  randomCredentialId,
  identityKey,
} from "../cvr/identity";
import type { ReviewerSession } from "../cvr/identity";

const REPO = path.resolve(__dirname, "..");
const FIX = "tests/fixtures/cvr-phase2";
const OUT_DIR = path.join(
  REPO,
  "docs/cvr-01/cri-00/probes",
);
const results: Array<Record<string, unknown>> = [];

function record(r: {
  id: string;
  restriction: string;
  title: string;
  preconditions: string;
  expected: string;
  actual: string;
  pass: boolean;
  failureClassification: string;
  remediationOrRestriction: string;
  evidenceArtifact: string;
}) {
  results.push(r);
  const mark = r.pass ? "PASS" : "FAIL";
  console.log(`[${mark}] ${r.id} ${r.title}`);
  console.log(`  actual: ${r.actual}`);
}

function session(partial: Partial<ReviewerSession> = {}): ReviewerSession {
  const identity = {
    issuer: "https://test-idp.example",
    subject: "probe-user",
  };
  const now = Date.now();
  return {
    sessionId: "probe-session",
    identity,
    email: "probe@example.com",
    roles: [],
    assurance: "OIDC_AUTHENTICATED",
    oidcAuthenticatedAt: new Date(now).toISOString(),
    expiresAt: new Date(now + 3600_000).toISOString(),
    idleExpiresAt: new Date(now + 1800_000).toISOString(),
    disabled: false,
    ...partial,
  };
}

async function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  const work = mkdtempSync(path.join(tmpdir(), "cri00-ir-probe-"));
  const envSnapshot = {
    CVR_BROKER_REQUIRE: process.env.CVR_BROKER_REQUIRE,
    CVR_EVIDENCE_BROKER_SOCK: process.env.CVR_EVIDENCE_BROKER_SOCK,
    CVR_IDENTITY_TEST_MODE: process.env.CVR_IDENTITY_TEST_MODE,
  };

  try {
    // ——— IR-INT-01 / F-TB-IR-04: integrity-trusted on non-broker local ———
    {
      delete process.env.CVR_BROKER_REQUIRE;
      delete process.env.CVR_EVIDENCE_BROKER_SOCK;
      const store = new CvrCaseStore(path.join(work, "int01"));
      const service = new CvrCaseService(store);
      const caseId = service.createCase({
        label: "ir-int-01",
        synthetic: true,
        seed: "cri00-int01",
      }).case.caseId;
      const ing = ingestResearchArtifact(
        service,
        store,
        caseId,
        {
          artifactPath: `${FIX}/reduced-round.json`,
          sourceId: "src-cvr-synthetic",
          seed: "cri00-int01-a",
        },
        { repoRoot: REPO },
      );
      const localPath = ing.artifactStoredPath!;
      const isLocal = !localPath.startsWith("broker:");
      let mutated = false;
      if (isLocal) {
        // Same-fd open/truncate/write/read — avoids existsSync→write/read TOCTOU.
        try {
          const fd = openSync(localPath, "r+");
          try {
            const payload = Buffer.from(
              '{"tampered":true,"probe":"IR-INT-01"}',
            );
            ftruncateSync(fd, 0);
            writeSync(fd, payload, 0, payload.length, 0);
            const buf = Buffer.alloc(payload.length);
            const n = readSync(fd, buf, 0, payload.length, 0);
            mutated = buf
              .subarray(0, n)
              .toString("utf8")
              .includes('"tampered":true');
          } finally {
            closeSync(fd);
          }
        } catch {
          mutated = false;
        }
      }
      // There is no runtime gate that marks this path "untrusted" or blocks
      // treating it as integrity-trusted — documentation-only restriction.
      record({
        id: "ARP-01",
        restriction: "IR-INT-01",
        title:
          "Non-broker sync ingest yields app-mutable local artifact (no integrity-trusted hard gate)",
        preconditions:
          "Isolated temp store; CVR_BROKER_REQUIRE unset; CVR_EVIDENCE_BROKER_SOCK unset",
        expected:
          "Local mutable path available; no code blocks 'integrity-trusted' labeling",
        actual: `local=${isLocal} mutable=${mutated} path=${localPath}`,
        pass: isLocal && mutated,
        failureClassification:
          "RESTRICTION_GAP — local sync path remains; INTEGRITY_VERIFIED elevation gated separately (see elevateSourceTrust / CRI-00 honesty)",
        remediationOrRestriction:
          "IR-INT-01: non-broker local artifacts remain writable; INTEGRITY_VERIFIED elevation refuses without broker or CRI_IR_INT_01_LAB_OVERRIDE=1",
        evidenceArtifact: "ARP-01 local mutate in isolated store",
      });
    }

    // ——— IR-INT-02 / F-TB-IR-01: REQUIRE alone vs SOCK∧REQUIRE ———
    {
      const store = new CvrCaseStore(path.join(work, "int02"));
      const service = new CvrCaseService(store);
      const caseA = service.createCase({
        label: "ir-int-02a",
        synthetic: true,
        seed: "cri00-int02a",
      }).case.caseId;

      process.env.CVR_BROKER_REQUIRE = "1";
      delete process.env.CVR_EVIDENCE_BROKER_SOCK;
      let requireAloneBlocked = false;
      try {
        ingestResearchArtifact(
          service,
          store,
          caseA,
          {
            artifactPath: `${FIX}/sensational-pq-break.json`,
            sourceId: "src-cvr-synthetic",
            seed: "cri00-int02-req",
          },
          { repoRoot: REPO },
        );
      } catch (e) {
        requireAloneBlocked = /broker custody required/i.test(
          (e as Error).message,
        );
      }
      record({
        id: "ARP-02",
        restriction: "IR-INT-02",
        title:
          "REQUIRE=1 alone blocks sync ingest (CRI-00 IR-INT-02 fail-closed remediation)",
        preconditions: "CVR_BROKER_REQUIRE=1; SOCK unset",
        expected:
          "Sync ingest rejected — REQUIRE alone fails closed (historical F-TB-IR-01 at ff9682c preserved)",
        actual: requireAloneBlocked
          ? "blocked"
          : "ALLOWED — REQUIRE-alone bypass still present",
        pass: requireAloneBlocked,
        failureClassification: requireAloneBlocked
          ? "NONE — remediated under CRI-00 disposition honesty"
          : "MISCONFIGURATION_BYPASS — REQUIRE-alone insufficient",
        remediationOrRestriction:
          "IR-INT-02: CVR_BROKER_REQUIRE=1 fails closed; use broker custody API",
        evidenceArtifact: "ARP-02 require-alone block",
      });

      const caseB = service.createCase({
        label: "ir-int-02b",
        synthetic: true,
        seed: "cri00-int02b",
      }).case.caseId;
      process.env.CVR_EVIDENCE_BROKER_SOCK = path.join(
        work,
        "nonexistent-broker.sock",
      );
      process.env.CVR_BROKER_REQUIRE = "1";
      let bothBlocked = false;
      let bothMsg = "";
      try {
        ingestResearchArtifact(
          service,
          store,
          caseB,
          {
            artifactPath: `${FIX}/sensational-pq-break.json`,
            sourceId: "src-cvr-synthetic",
            seed: "cri00-int02-both",
          },
          { repoRoot: REPO },
        );
      } catch (e) {
        bothMsg = (e as Error).message;
        bothBlocked = /broker custody required/i.test(bothMsg);
      }
      record({
        id: "ARP-03",
        restriction: "IR-INT-02",
        title: "SOCK + REQUIRE blocks sync local ingest (fail closed on sync path)",
        preconditions:
          "CVR_BROKER_REQUIRE=1; CVR_EVIDENCE_BROKER_SOCK=nonexistent path",
        expected: "Sync ingest rejected with broker custody required",
        actual: bothBlocked ? `blocked: ${bothMsg}` : "ALLOWED",
        pass: bothBlocked,
        failureClassification: bothBlocked
          ? "NONE"
          : "ENFORCEMENT_FAILURE",
        remediationOrRestriction:
          "Ops must set both vars; monitor config drift (not implemented)",
        evidenceArtifact: "ARP-03 SOCK+REQUIRE block",
      });

      // Fail-open when broker "required" but only SOCK missing already covered.
      // Downgrade: clear REQUIRE while SOCK set — sync allowed again.
      process.env.CVR_EVIDENCE_BROKER_SOCK = path.join(
        work,
        "nonexistent-broker.sock",
      );
      delete process.env.CVR_BROKER_REQUIRE;
      const caseC = service.createCase({
        label: "ir-int-02c",
        synthetic: true,
        seed: "cri00-int02c",
      }).case.caseId;
      let downgradeAllowed = false;
      try {
        const ing = ingestResearchArtifact(
          service,
          store,
          caseC,
          {
            artifactPath: `${FIX}/reduced-round.json`,
            sourceId: "src-cvr-synthetic",
            seed: "cri00-int02-down",
          },
          { repoRoot: REPO },
        );
        downgradeAllowed = !!ing.artifactStoredPath;
      } catch {
        downgradeAllowed = false;
      }
      record({
        id: "ARP-04",
        restriction: "IR-INT-02",
        title:
          "Config downgrade (clear REQUIRE, keep SOCK) re-opens sync local ingest",
        preconditions: "SOCK set; REQUIRE cleared",
        expected: "Sync ingest allowed (documents fail-open on restriction removal)",
        actual: downgradeAllowed ? "ALLOWED after downgrade" : "blocked",
        pass: downgradeAllowed,
        failureClassification:
          "CONFIG_DOWNGRADE — no sticky/enforced broker-required mode",
        remediationOrRestriction:
          "Treat REQUIRE removal as restriction violation; needs ops monitoring",
        evidenceArtifact: "ARP-04 downgrade allow",
      });
    }

    // ——— IR-INT-03 / F-TB-IR-05: test-mode in "production-like" config ———
    {
      const wa = new WebAuthnService({
        rpName: "CRI-00 probe",
        rpID: "localhost",
        origin: "http://localhost",
        requireUserVerification: true,
        challengeTtlMs: 60_000,
      });

      delete process.env.CVR_IDENTITY_TEST_MODE;
      let refusedOutside = false;
      try {
        wa.injectVerifiedCredentialForTest({
          credentialId: randomCredentialId(),
          identityKey: identityKey({
            issuer: "https://test-idp.example",
            subject: "probe-user",
          }),
          publicKey: Buffer.alloc(32),
          counter: 0,
          transports: [],
          createdAt: new Date().toISOString(),
        });
      } catch (e) {
        refusedOutside = /refused outside test mode/i.test(
          (e as Error).message,
        );
      }
      record({
        id: "ARP-05",
        restriction: "IR-INT-03",
        title: "Test credential injection refused when TEST_MODE unset",
        preconditions: "CVR_IDENTITY_TEST_MODE unset (simulates non-test)",
        expected: "injectVerifiedCredentialForTest throws",
        actual: refusedOutside ? "refused" : "allowed",
        pass: refusedOutside,
        failureClassification: refusedOutside ? "NONE" : "HELPER_BYPASS",
        remediationOrRestriction: "Keep helpers gated; do not set TEST_MODE in prod",
        evidenceArtifact: "ARP-05 helper refuse",
      });

      // Simulate production misconfig: NODE_ENV=production + TEST_MODE=1
      // NODE_ENV is typed read-only on ProcessEnv — mutate via mutable view for probe only.
      const envMut = process.env as NodeJS.ProcessEnv & {
        NODE_ENV?: string;
        CVR_IDENTITY_TEST_MODE?: string;
      };
      const prevNodeEnv = envMut.NODE_ENV;
      envMut.NODE_ENV = "production";
      envMut.CVR_IDENTITY_TEST_MODE = "1";
      let allowedInFakeProd = false;
      try {
        wa.injectVerifiedCredentialForTest({
          credentialId: randomCredentialId(),
          identityKey: identityKey({
            issuer: "https://test-idp.example",
            subject: "probe-user",
          }),
          publicKey: Buffer.alloc(32),
          counter: 0,
          transports: [],
          createdAt: new Date().toISOString(),
        });
        allowedInFakeProd = true;
      } catch {
        allowedInFakeProd = false;
      }
      record({
        id: "ARP-06",
        restriction: "IR-INT-03",
        title:
          "TEST_MODE=1 refused when NODE_ENV=production (CRI-00 IR-INT-03 fail-closed)",
        preconditions:
          "Isolated process; NODE_ENV=production; CVR_IDENTITY_TEST_MODE=1 (NOT a real production host)",
        expected:
          "Injection refused under NODE_ENV=production (historical ARP-06 gap remediated; ff9682c preserved)",
        actual: allowedInFakeProd
          ? "ALLOWED under NODE_ENV=production + TEST_MODE=1"
          : "refused under NODE_ENV=production",
        pass: !allowedInFakeProd,
        failureClassification: allowedInFakeProd
          ? "POLICY_ONLY_PRODUCTION_BAN — no NODE_ENV fail-closed"
          : "NONE — remediated under CRI-00 disposition honesty",
        remediationOrRestriction:
          "IR-INT-03: helpers refuse in NODE_ENV=production; production still not inventory-verified",
        evidenceArtifact: "ARP-06 prod-like misconfig refuse",
      });
      if (prevNodeEnv === undefined) {
        Reflect.deleteProperty(envMut, "NODE_ENV");
      } else {
        envMut.NODE_ENV = prevNodeEnv;
      }
      Reflect.deleteProperty(envMut, "CVR_IDENTITY_TEST_MODE");
    }

    // ——— Authz / OIDC-related probes (restriction-adjacent) ———
    {
      const authz = new ReviewerAuthorizationService();
      let missingOidcBlocked = false;
      try {
        // WebAuthn begin requires OIDC session
        const wa = new WebAuthnService({
          rpName: "CRI-00 probe",
          rpID: "localhost",
          origin: "http://localhost",
          requireUserVerification: true,
          challengeTtlMs: 60_000,
        });
        await wa.beginRegistration(
          session({ assurance: "CLAIMED_UNAUTHENTICATED" as never }),
        );
      } catch (e) {
        missingOidcBlocked = /OIDC session required/i.test(
          (e as Error).message,
        );
      }
      // CLAIMED_UNAUTHENTICATED may not be a valid assurance enum cast — check types
      record({
        id: "ARP-07",
        restriction: "IR-INT-03 / authn chain",
        title: "WebAuthn registration without OIDC-authenticated session denied",
        preconditions: "Session assurance not OIDC_AUTHENTICATED/WEBAUTHN_VERIFIED",
        expected: "OIDC session required error",
        actual: missingOidcBlocked ? "denied" : "allowed or other error",
        pass: missingOidcBlocked,
        failureClassification: missingOidcBlocked ? "NONE" : "AUTHN_GAP",
        remediationOrRestriction: "Preserve OIDC precondition before WebAuthn",
        evidenceArtifact: "ARP-07 OIDC required",
      });

      let unauthzBlocked = false;
      let unauthzCode = "";
      try {
        authz.authorizeReviewApproval({
          session: session({
            assurance: "WEBAUTHN_VERIFIED",
            webauthnVerifiedAt: new Date().toISOString(),
            webauthnCredentialId: "cred-probe",
          }),
          caseId: "case-none",
        });
      } catch (e) {
        unauthzCode = String((e as { code?: string }).code ?? (e as Error).message);
        unauthzBlocked =
          unauthzCode === "UNAUTHORIZED" ||
          unauthzCode === "UNAUTHORIZED_CASE" ||
          /no reviewer roles|no case-level/i.test(unauthzCode);
      }
      record({
        id: "ARP-08",
        restriction: "authz boundary",
        title: "WebAuthn-verified session without provisioned roles/case authz denied",
        preconditions: "assurance=WEBAUTHN_VERIFIED; no role grants; no case auth",
        expected: "UNAUTHORIZED / UNAUTHORIZED_CASE",
        actual: unauthzBlocked ? `denied:${unauthzCode}` : "authorized",
        pass: unauthzBlocked,
        failureClassification: unauthzBlocked ? "NONE" : "AUTHZ_BYPASS",
        remediationOrRestriction: "Keep server-side role + case grants required",
        evidenceArtifact: "ARP-08 authz deny",
      });
    }

    // ——— Broker unavailable under SOCK∧REQUIRE: sync fails closed; async needs broker ———
    {
      process.env.CVR_BROKER_REQUIRE = "1";
      process.env.CVR_EVIDENCE_BROKER_SOCK = path.join(
        work,
        "down-broker.sock",
      );
      const store = new CvrCaseStore(path.join(work, "broker-down"));
      const service = new CvrCaseService(store);
      const caseId = service.createCase({
        label: "broker-down",
        synthetic: true,
        seed: "cri00-broker-down",
      }).case.caseId;
      let syncFailClosed = false;
      try {
        ingestResearchArtifact(
          service,
          store,
          caseId,
          {
            artifactPath: `${FIX}/reduced-round.json`,
            sourceId: "src-cvr-synthetic",
            seed: "cri00-broker-down",
          },
          { repoRoot: REPO },
        );
      } catch (e) {
        syncFailClosed = /broker custody required/i.test((e as Error).message);
      }
      record({
        id: "ARP-09",
        restriction: "IR-INT-02",
        title:
          "When SOCK∧REQUIRE set and broker socket absent, sync ingest fails closed",
        preconditions: "SOCK path nonexistent; REQUIRE=1; no broker process",
        expected: "Sync path rejected (does not silently write local trusted path)",
        actual: syncFailClosed ? "fail-closed" : "fail-open local write",
        pass: syncFailClosed,
        failureClassification: syncFailClosed ? "NONE" : "FAIL_OPEN",
        remediationOrRestriction:
          "Keep SOCK∧REQUIRE pairing; note async custody API separately needs live broker",
        evidenceArtifact: "ARP-09 broker-down sync",
      });
    }

    // Production inventory probe — unavailable
    record({
      id: "ARP-10",
      restriction: "IR-INT-01…03",
      title: "Production deployment inventory / live config scan",
      preconditions: "Access to production hosts, env, and monitoring",
      expected: "N/A in this assignment — must not fabricate",
      actual:
        "UNAVAILABLE — no linked production environment; cloud run environment=null; no prod probes executed",
      pass: true,
      failureClassification: "EVIDENCE_UNAVAILABLE",
      remediationOrRestriction:
        "Org must supply production config audit before PRODUCTION_VERIFIED",
      evidenceArtifact: "ARP-10 unavailable",
    });
  } finally {
    // restore env
    for (const [k, v] of Object.entries(envSnapshot)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
    try {
      rmSync(work, { recursive: true, force: true });
    } catch {
      /* ignore */
    }
  }

  const outJson = path.join(OUT_DIR, "adversarial-restriction-probe-results.json");
  const payload = {
    assignment: "CRI-00-ENFORCEMENT-ESCALATION-01",
    executedAt: new Date().toISOString(),
    scope: "isolated-local-lab",
    productionProbes: false,
    results,
    summary: {
      total: results.length,
      pass: results.filter((r) => r.pass).length,
      fail: results.filter((r) => !r.pass).length,
    },
  };
  writeFileSync(outJson, JSON.stringify(payload, null, 2));
  console.log(`\nWrote ${outJson}`);
  if (payload.summary.fail > 0) process.exitCode = 1;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
