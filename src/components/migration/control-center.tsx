"use client";

import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  assertDiscoveryHonestyPanelSafe,
  buildDiscoveryPlanRequestBody,
  buildDiscoveryReassessRequestBody,
  buildDiscoveryRiRequestBody,
  DISCOVERY_HONESTY_DASHBOARD_PATH,
  summarizeDiscoveryPlanResponse,
  summarizeDiscoveryReassessResponse,
  summarizeDiscoveryRiResponse,
  type DiscoveryHonestyPlanPanel,
  type DiscoveryHonestyReassessPanel,
  type DiscoveryHonestyRiPanel,
} from "@/lib/discovery-honesty-dashboard";
import {
  assertCustodyHonestyPanelSafe,
  CUSTODY_HONESTY_API_PATH,
  summarizeCustodyStatusResponse,
  type CustodyHonestyPanel,
} from "@/lib/custody-honesty-dashboard";
import {
  assertOpenSslHonestyPanelSafe,
  OPENSSL_HONESTY_API_PATH,
  summarizeOpenSslProbeResponse,
  type OpenSslHonestyPanel,
} from "@/lib/openssl-honesty-dashboard";

type MigrationPhase =
  | "rsa-legacy"
  | "hybrid-dual"
  | "pq-primary"
  | "pq-only";

interface StatusResponse {
  version?: string;
  phase: MigrationPhase;
  keyring: {
    id: string;
    createdAt: string;
    rsaBits: number;
    kemId: string;
    signatureId: string;
    rsaPublicKeyPem: string;
  };
  envelopeCount: number;
  signatureCount: number;
  recentEvents: Array<{ id: string; at: string; kind: string; detail: string }>;
  phases: Array<{
    id: MigrationPhase;
    label: string;
    summary: string;
    protectsAgainstQuantum: boolean;
    mayBreakRsaOnlyClients: boolean;
    active: boolean;
  }>;
  compatibility: {
    canDecryptWithRsa: boolean;
    canDecryptWithPq: boolean;
    breaksExistingClients: boolean;
    notes: string[];
  };
  lastDiscovery?: {
    summary: {
      total: number;
      rsaCount: number;
      eccCount: number;
      tlsHints: number;
      highPriority: number;
    };
    top: Array<{
      algorithm: string;
      purpose: string;
      sourcePath: string;
      migrationPriority: number;
      dataSensitivity: string;
    }>;
  };
  lastAssessment?: {
    organizationScore: number;
    quantumReadiness: number;
    disclaimer: string;
  };
}

const PHASE_ORDER: MigrationPhase[] = [
  "rsa-legacy",
  "hybrid-dual",
  "pq-primary",
  "pq-only",
];

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data as T;
}

export function ControlCenter() {
  const [status, setStatus] = useState<StatusResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [plaintext, setPlaintext] = useState(
    "Customer PII vault record — keep readable during cutover",
  );
  const [lastEnvelope, setLastEnvelope] = useState<unknown>(null);
  const [role, setRole] = useState<"viewer" | "operator" | "approver" | "admin">(
    "approver",
  );
  const [maturity, setMaturity] = useState<{
    level: number;
    label: string;
    why: string[];
    gaps: string[];
    nextActions: string[];
    blockingSystems: string[];
    disclaimer: string;
  } | null>(null);
  const [decryptPrefer, setDecryptPrefer] = useState<"auto" | "rsa" | "pq">(
    "auto",
  );
  const [decryptResult, setDecryptResult] = useState<string | null>(null);
  const [signMessage, setSignMessage] = useState(
    "API release attestation for payment gateway v4",
  );
  const [lastSignature, setLastSignature] = useState<unknown>(null);
  const [verifyResult, setVerifyResult] = useState<string | null>(null);
  const [migrateResult, setMigrateResult] = useState<string | null>(null);
  const [proofResult, setProofResult] = useState<string | null>(null);
  const [authorizePqOnly, setAuthorizePqOnly] = useState(false);
  const [phaseReport, setPhaseReport] = useState<{
    executiveSummary?: string[];
    encryptedSummary?: { total: number; highHndl: number };
    tlsSummary?: { total: number; classicalOnly: number };
    waves?: Array<{ wave: number; title: string; rationale: string }>;
    phase3?: {
      slhDsa?: { roundTripOk: boolean; algorithm: string };
      hybridKem?: { roundTripOk: boolean; algorithm: string };
      policy?: { deniedDowngrade: { ok: boolean }; allowedExplicitDowngrade: { ok: boolean } };
    };
  } | null>(null);
  const [enterpriseReport, setEnterpriseReport] = useState<{
    certSummary?: Record<string, number>;
    tlsStacks?: number;
    orchestratorStatus?: string;
    securityPass?: number;
    securityPartial?: number;
  } | null>(null);
  const [planHonesty, setPlanHonesty] =
    useState<DiscoveryHonestyPlanPanel | null>(null);
  const [riHonesty, setRiHonesty] = useState<DiscoveryHonestyRiPanel | null>(
    null,
  );
  const [reassessHonesty, setReassessHonesty] =
    useState<DiscoveryHonestyReassessPanel | null>(null);
  const [custodyHonesty, setCustodyHonesty] =
    useState<CustodyHonestyPanel | null>(null);
  const [openSslHonesty, setOpenSslHonesty] =
    useState<OpenSslHonestyPanel | null>(null);

  const refresh = useCallback(() => {
    startTransition(async () => {
      try {
        setStatus(await api<StatusResponse>("/api/status"));
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load status");
      }
    });
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const activeMeta = useMemo(
    () => status?.phases.find((p) => p.active),
    [status],
  );

  const setPhase = (phase: MigrationPhase) => {
    startTransition(async () => {
      try {
        await api("/api/migrate", {
          method: "POST",
          body: JSON.stringify({
            action: "set-phase",
            phase,
            authorize: phase === "pq-only" ? authorizePqOnly : false,
          }),
        });
        refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Phase change failed");
      }
    });
  };

  const runDiscover = () => {
    startTransition(async () => {
      try {
        await api("/api/discover", {
          method: "POST",
          body: JSON.stringify({ path: "examples/sample-estate" }),
        });
        refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Discovery failed");
      }
    });
  };

  const runDiscoveryPlanHonesty = () => {
    startTransition(async () => {
      try {
        const data = await api<Parameters<
          typeof summarizeDiscoveryPlanResponse
        >[0]>("/api/discovery/plan", {
          method: "POST",
          body: JSON.stringify(buildDiscoveryPlanRequestBody()),
        });
        const panel = summarizeDiscoveryPlanResponse(data);
        assertDiscoveryHonestyPanelSafe(panel);
        setPlanHonesty(panel);
        setError(null);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Discovery plan honesty failed",
        );
      }
    });
  };

  const runDiscoveryRiHonesty = () => {
    startTransition(async () => {
      try {
        const data = await api<Parameters<
          typeof summarizeDiscoveryRiResponse
        >[0]>("/api/discovery/ri", {
          method: "POST",
          body: JSON.stringify(buildDiscoveryRiRequestBody()),
        });
        const panel = summarizeDiscoveryRiResponse(data);
        assertDiscoveryHonestyPanelSafe(panel);
        setRiHonesty(panel);
        setError(null);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Discovery RI honesty failed",
        );
      }
    });
  };

  /** L-CC-YES (RI): exact-YES feed path; default RI button stays unauthorized. */
  const runDiscoveryRiHonestyWithYesFeed = () => {
    startTransition(async () => {
      try {
        const data = await api<Parameters<
          typeof summarizeDiscoveryRiResponse
        >[0]>("/api/discovery/ri", {
          method: "POST",
          body: JSON.stringify(
            buildDiscoveryRiRequestBody({ authorizeRiFeed: "YES" }),
          ),
        });
        const panel = summarizeDiscoveryRiResponse(data);
        assertDiscoveryHonestyPanelSafe(panel);
        setRiHonesty(panel);
        setError(null);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Discovery RI YES-feed honesty failed",
        );
      }
    });
  };

  const runDiscoveryReassessHonesty = () => {
    startTransition(async () => {
      try {
        const data = await api<Parameters<
          typeof summarizeDiscoveryReassessResponse
        >[0]>("/api/discovery/reassess", {
          method: "POST",
          body: JSON.stringify(
            buildDiscoveryReassessRequestBody({ includeRi: true }),
          ),
        });
        const panel = summarizeDiscoveryReassessResponse(data);
        assertDiscoveryHonestyPanelSafe(panel);
        setReassessHonesty(panel);
        setError(null);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Discovery reassess honesty failed",
        );
      }
    });
  };

  /** L-CC-YES: explicit exact-YES feed path; default reassess button stays unauthorized. */
  const runDiscoveryReassessHonestyWithYesFeed = () => {
    startTransition(async () => {
      try {
        const data = await api<Parameters<
          typeof summarizeDiscoveryReassessResponse
        >[0]>("/api/discovery/reassess", {
          method: "POST",
          body: JSON.stringify(
            buildDiscoveryReassessRequestBody({
              includeRi: true,
              authorizeRiFeed: "YES",
            }),
          ),
        });
        const panel = summarizeDiscoveryReassessResponse(data);
        assertDiscoveryHonestyPanelSafe(panel);
        setReassessHonesty(panel);
        setError(null);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Discovery reassess YES-feed honesty failed",
        );
      }
    });
  };

  const runCustodyHonesty = () => {
    startTransition(async () => {
      try {
        const data = await api<Parameters<
          typeof summarizeCustodyStatusResponse
        >[0]>(CUSTODY_HONESTY_API_PATH, { method: "GET" });
        const panel = summarizeCustodyStatusResponse(data);
        assertCustodyHonestyPanelSafe(panel);
        setCustodyHonesty(panel);
        setError(null);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Custody honesty failed",
        );
      }
    });
  };

  const runOpenSslHonesty = () => {
    startTransition(async () => {
      try {
        const data = await api<Parameters<
          typeof summarizeOpenSslProbeResponse
        >[0]>(OPENSSL_HONESTY_API_PATH, { method: "GET" });
        const panel = summarizeOpenSslProbeResponse(data);
        assertOpenSslHonestyPanelSafe(panel);
        setOpenSslHonesty(panel);
        setError(null);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "OpenSSL honesty failed",
        );
      }
    });
  };

  const runPhaseReport = () => {
    startTransition(async () => {
      try {
        const result = await api<{
          sequencing: {
            executiveSummary: string[];
            waves: Array<{ wave: number; title: string; rationale: string }>;
          };
          encrypted: { summary: { total: number; highHndl: number } };
          tls: { summary: { total: number; classicalOnly: number } };
          phase3: {
            slhDsa: { roundTripOk: boolean; algorithm: string };
            hybridKem: { roundTripOk: boolean; algorithm: string };
            policy: {
              deniedDowngrade: { ok: boolean };
              allowedExplicitDowngrade: { ok: boolean };
            };
          };
        }>("/api/report", {
          method: "POST",
          body: JSON.stringify({
            path: "examples/sample-estate",
            includePhase3Demo: true,
          }),
        });
        setPhaseReport({
          executiveSummary: result.sequencing.executiveSummary,
          encryptedSummary: result.encrypted.summary,
          tlsSummary: result.tls.summary,
          waves: result.sequencing.waves,
          phase3: result.phase3,
        });
        refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Phase report failed");
      }
    });
  };

  const runEnterprise = () => {
    startTransition(async () => {
      try {
        const result = await api<{
          certificateLifecycle?: { summary: Record<string, number> };
          tlsHybrid?: { stackProfiles: unknown[] };
          orchestrator?: { completedView: { status: string } };
          securityAssessment?: { scorecard: { pass: number; partial: number } };
        }>("/api/enterprise", {
          method: "POST",
          body: JSON.stringify({ action: "all", path: "examples/sample-estate" }),
        });
        setEnterpriseReport({
          certSummary: result.certificateLifecycle?.summary,
          tlsStacks: result.tlsHybrid?.stackProfiles.length,
          orchestratorStatus: result.orchestrator?.completedView.status,
          securityPass: result.securityAssessment?.scorecard.pass,
          securityPartial: result.securityAssessment?.scorecard.partial,
        });
        refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Enterprise report failed");
      }
    });
  };

  const runMaturity = () => {
    startTransition(async () => {
      try {
        const result = await api<{
          maturity: {
            level: number;
            label: string;
            why: string[];
            gaps: string[];
            nextActions: string[];
            blockingSystems: string[];
            disclaimer: string;
          };
        }>("/api/maturity", {
          method: "POST",
          body: JSON.stringify({ path: "examples/sample-estate" }),
        });
        setMaturity(result.maturity);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Maturity failed");
      }
    });
  };

  const runEncrypt = () => {
    startTransition(async () => {
      try {
        const result = await api<{ envelope: unknown }>("/api/encrypt", {
          method: "POST",
          body: JSON.stringify({ plaintext }),
        });
        setLastEnvelope(result.envelope);
        setDecryptResult(null);
        refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Encrypt failed");
      }
    });
  };

  const runDecrypt = () => {
    if (!lastEnvelope) return;
    startTransition(async () => {
      try {
        const result = await api<{ plaintext: string }>("/api/decrypt", {
          method: "POST",
          body: JSON.stringify({ envelope: lastEnvelope, prefer: decryptPrefer }),
        });
        setDecryptResult(result.plaintext);
        refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Decrypt failed");
      }
    });
  };

  const runSign = () => {
    startTransition(async () => {
      try {
        const result = await api<{ signature: unknown }>("/api/sign", {
          method: "POST",
          body: JSON.stringify({ message: signMessage }),
        });
        setLastSignature(result.signature);
        setVerifyResult(null);
        refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Sign failed");
      }
    });
  };

  const runVerify = () => {
    if (!lastSignature) return;
    startTransition(async () => {
      try {
        const result = await api<{
          valid: boolean;
          rsaValid: boolean | null;
          pqValid: boolean | null;
        }>("/api/verify", {
          method: "POST",
          body: JSON.stringify({
            message: signMessage,
            signature: lastSignature,
            require: "any",
          }),
        });
        setVerifyResult(
          `valid=${result.valid} · rsa=${String(result.rsaValid)} · pq=${String(result.pqValid)}`,
        );
        refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Verify failed");
      }
    });
  };

  const runRewrap = (authorize: boolean) => {
    startTransition(async () => {
      try {
        const result = await api<{
          dryRun?: boolean;
          recovered?: string;
          targetPhase?: string;
          envelope?: unknown;
          job?: { detail: string };
          hint?: string;
        }>("/api/migrate", {
          method: "POST",
          body: JSON.stringify({
            action: "rewrap-demo",
            authorize,
            plaintext:
              "Legacy RSA-2048 payroll blob that must survive the cutover",
          }),
        });
        if (result.envelope) setLastEnvelope(result.envelope);
        setMigrateResult(
          result.dryRun
            ? `${result.job?.detail ?? "Simulated"}${result.hint ? ` — ${result.hint}` : ""}`
            : `Authorized re-wrap under ${result.targetPhase}: “${result.recovered}”`,
        );
        refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Rewrap failed");
      }
    });
  };

  const runProof = () => {
    startTransition(async () => {
      try {
        const result = await api<{
          ok: boolean;
          rsaOnlyOk: boolean | null;
          pqOnlyOk: boolean | null;
        }>("/api/migrate", {
          method: "POST",
          body: JSON.stringify({ action: "proof", plaintext: "hello-pq" }),
        });
        setProofResult(
          `ok=${result.ok} · RSA-only path=${String(result.rsaOnlyOk)} · PQ-only path=${String(result.pqOnlyOk)}`,
        );
        refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Proof failed");
      }
    });
  };

  const rotateKeys = () => {
    startTransition(async () => {
      try {
        await api("/api/keys", {
          method: "POST",
          body: JSON.stringify({ action: "rotate" }),
        });
        setLastEnvelope(null);
        setLastSignature(null);
        refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Rotate failed");
      }
    });
  };

  return (
    <div className="relative">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 pt-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[var(--teal-deep)] text-xs font-semibold tracking-tight text-[#ecfdf8]">
            PQC
          </div>
          <div>
            <p className="font-[family-name:var(--font-display)] text-xl tracking-tight text-[var(--ink)]">
              PQC Migrate
            </p>
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--slate-soft)]">
              Local quantum-ready toolkit
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="/docs"
            className="rounded-md border border-[color-mix(in_oklab,var(--teal)_30%,white)] bg-white/70 px-3 py-1.5 text-sm text-[var(--teal-deep)] transition hover:bg-white"
          >
            Docs
          </a>
          <Badge className="rounded-md bg-[var(--citrus)] text-[var(--citrus-ink)] hover:bg-[var(--citrus)]">
            NIST ready
          </Badge>
          <Button variant="outline" size="sm" onClick={refresh} disabled={pending}>
            Refresh
          </Button>
        </div>
      </header>

      <section className="mx-auto grid w-full max-w-6xl gap-10 px-6 pb-8 pt-14 md:grid-cols-[1.15fr_0.85fr] md:items-end">
        <div className="space-y-6">
          <div className="pqc-rise flex flex-wrap gap-2">
            <Badge className="rounded-md bg-[var(--teal-deep)] text-[#ecfdf8] hover:bg-[var(--teal-deep)]">
              Runs on your machine
            </Badge>
            <Badge
              variant="outline"
              className="rounded-md border-[color-mix(in_oklab,var(--teal)_35%,white)] text-[var(--teal-deep)]"
            >
              Pilot-ready · v{status?.version ?? "0.1.0"}
            </Badge>
          </div>
          <p className="pqc-rise font-[family-name:var(--font-display)] text-5xl leading-[0.95] tracking-tight text-[var(--ink)] md:text-7xl">
            PQC Migrate
          </p>
          <h1 className="pqc-rise-delay max-w-xl font-[family-name:var(--font-display)] text-2xl leading-snug text-[var(--teal-deep)] md:text-3xl">
            See your estate. Plan the PQC transition safely.
          </h1>
          <p className="max-w-lg text-base leading-relaxed text-[var(--slate-soft)]">
            Infrastructure visibility and migration planning toward NIST
            ML-KEM / ML-DSA — not an RSA drop-in replacement, and not a claim
            that RSA-2048 is obsolete today. SoftHSM demo included for local labs.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              className="pqc-cta border-0"
              onClick={runDiscover}
              disabled={pending}
            >
              Scan the sample estate
            </Button>
            <Button
              variant="outline"
              className="border-[color-mix(in_oklab,var(--teal)_40%,white)]"
              onClick={runPhaseReport}
              disabled={pending}
            >
              Get the full report
            </Button>
            <Button
              className="bg-[var(--citrus)] text-[var(--citrus-ink)] hover:bg-[color-mix(in_oklab,var(--citrus)_85%,black)]"
              onClick={runEnterprise}
              disabled={pending}
            >
              Run enterprise pack
            </Button>
          </div>
        </div>

        <div className="pqc-phase-card relative overflow-hidden rounded-2xl border border-transparent p-6">
          <p className="text-xs uppercase tracking-[0.2em] text-teal-100/80">
            Where you are right now
          </p>
          <p className="mt-3 font-[family-name:var(--font-display)] text-3xl tracking-tight text-[#ecfdf8]">
            {activeMeta?.label ?? "Loading…"}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-teal-50/80">
            {activeMeta?.summary ?? "Spinning up your hybrid keyring…"}
          </p>
          <div className="mt-6 space-y-2">
            <div className="flex items-center justify-between text-xs text-teal-100/70">
              <span>Cutover progress</span>
              <span>
                {status ? `${PHASE_ORDER.indexOf(status.phase) + 1}/4` : "—"}
              </span>
            </div>
            <Progress
              value={
                status
                  ? ((PHASE_ORDER.indexOf(status.phase) + 1) / 4) * 100
                  : 0
              }
              className="h-2 bg-white/15"
            />
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg bg-white/10 p-3">
              <p className="text-xs text-teal-100/70">RSA path</p>
              <p className="mt-1 font-medium text-[#ecfdf8]">
                {status?.compatibility.canDecryptWithRsa ? "Still live" : "Retired"}
              </p>
            </div>
            <div className="rounded-lg bg-white/10 p-3">
              <p className="text-xs text-teal-100/70">Quantum path</p>
              <p className="mt-1 font-medium text-[#ecfdf8]">
                {status?.compatibility.canDecryptWithPq ? "On" : "Not yet"}
              </p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-xs text-teal-100/70">Role</span>
            <Select
              value={role}
              onValueChange={(v) =>
                setRole(v as "viewer" | "operator" | "approver" | "admin")
              }
            >
              <SelectTrigger className="h-8 w-[130px] border-white/15 bg-white/10 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="viewer">viewer</SelectItem>
                <SelectItem value="operator">operator</SelectItem>
                <SelectItem value="approver">approver</SelectItem>
                <SelectItem value="admin">admin</SelectItem>
              </SelectContent>
            </Select>
            <Button
              size="sm"
              className="bg-[var(--citrus)] text-[var(--citrus-ink)] hover:bg-[color-mix(in_oklab,var(--citrus)_85%,black)]"
              disabled={pending || role === "viewer"}
              onClick={runMaturity}
            >
              Check maturity
            </Button>
          </div>
          {status?.lastAssessment ? (
            <div className="mt-4 rounded-lg bg-white/10 p-3 text-sm text-[#ecfdf8]">
              <p className="text-xs text-teal-100/70">Sample scan score</p>
              <p className="mt-1">
                Risk {status.lastAssessment.organizationScore} · Readiness{" "}
                {status.lastAssessment.quantumReadiness}
              </p>
              <p className="mt-1 text-xs text-teal-100/60">
                {status.lastAssessment.disclaimer}
              </p>
            </div>
          ) : null}
          {maturity ? (
            <div className="mt-4 rounded-lg bg-[color-mix(in_oklab,var(--citrus)_18%,transparent)] p-3 text-sm text-[#ecfdf8]">
              <p className="font-medium">
                Level {maturity.level} — {maturity.label}
              </p>
              <p className="mt-1 text-xs text-teal-50/80">{maturity.disclaimer}</p>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-teal-50/90">
                {maturity.why.slice(0, 3).map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </section>

      {error ? (
        <div className="mx-auto mb-6 w-full max-w-6xl px-6">
          <div className="rounded-lg border border-[color-mix(in_oklab,var(--coral)_35%,white)] bg-[color-mix(in_oklab,var(--coral)_12%,white)] px-4 py-3 text-sm text-[var(--ink)]">
            {error}
          </div>
        </div>
      ) : null}

      <main className="mx-auto grid w-full max-w-6xl gap-8 px-6 pb-20 lg:grid-cols-[0.9fr_1.1fr]">
        <aside className="min-w-0 space-y-6">
          <div className="pqc-panel rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-[family-name:var(--font-display)] text-xl text-[var(--ink)]">
                Migration phases
              </h2>
              <Badge variant="outline" className="rounded-md">
                go slow
              </Badge>
            </div>
            <p className="mt-2 text-sm text-[var(--slate-soft)]">
              Hybrid dual is the safe default. PQ-only needs a yes after you
              clear the inventory.
            </p>
            <label className="mt-4 flex items-center gap-2 text-sm text-[var(--ink)]">
              <input
                type="checkbox"
                checked={authorizePqOnly}
                onChange={(e) => setAuthorizePqOnly(e.target.checked)}
              />
              Allow PQ-only (can break RSA-only clients)
            </label>
            <div className="mt-5 space-y-3">
              {(status?.phases ?? []).map((phase, index) => (
                <button
                  key={phase.id}
                  type="button"
                  onClick={() => setPhase(phase.id)}
                  disabled={pending}
                  className={`w-full rounded-xl border px-4 py-3 text-left transition ${
                    phase.active
                      ? "border-[var(--teal)] bg-[var(--mist)]"
                      : "border-[color-mix(in_oklab,var(--teal)_14%,white)] bg-[var(--foam)] hover:border-[color-mix(in_oklab,var(--teal)_35%,white)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-medium text-[var(--ink)]">
                      {index + 1}. {phase.label}
                    </span>
                    {phase.protectsAgainstQuantum ? (
                      <Badge className="rounded-md bg-[var(--teal-deep)] text-[#ecfdf8]">
                        Quantum-safe
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="rounded-md">
                        Old-school
                      </Badge>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--slate-soft)]">
                    {phase.summary}
                  </p>
                </button>
              ))}
            </div>
            <Separator className="my-5" />
            <div className="space-y-2 text-sm text-[var(--slate-soft)]">
              {(status?.compatibility.notes ?? []).map((note) => (
                <p key={note} className="leading-relaxed">
                  · {note}
                </p>
              ))}
            </div>
          </div>

          <div className="pqc-panel rounded-2xl p-5">
            <h2 className="font-[family-name:var(--font-display)] text-xl text-[var(--ink)]">
              Your hybrid keys
            </h2>
            <p className="mt-2 text-sm text-[var(--slate-soft)]">
              IDs only — private keys never show up here.
            </p>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-[var(--slate-soft)]">Keyring ID</dt>
                <dd className="font-mono text-xs text-[var(--ink)]">
                  {status?.keyring.id ?? "…"}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--slate-soft)]">Stack</dt>
                <dd className="text-[var(--ink)]">
                  RSA-{status?.keyring.rsaBits ?? 2048} ·{" "}
                  {status?.keyring.kemId ?? "ML-KEM-768"} ·{" "}
                  {status?.keyring.signatureId ?? "ML-DSA-65"}
                </dd>
              </div>
            </dl>
            <Button
              variant="outline"
              className="mt-4 border-[color-mix(in_oklab,var(--teal)_30%,white)]"
              onClick={rotateKeys}
              disabled={pending}
            >
              Rotate keys (you asked for it)
            </Button>
          </div>
        </aside>

        <section className="min-w-0 space-y-6 overflow-hidden">
          <Tabs
            defaultValue="discover"
            className="pqc-panel rounded-2xl p-5"
          >
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="discover">Find risk</TabsTrigger>
              <TabsTrigger value="encrypt">Lock data</TabsTrigger>
              <TabsTrigger value="sign">Prove it</TabsTrigger>
              <TabsTrigger value="migrate">Move over</TabsTrigger>
            </TabsList>

            <TabsContent value="discover" className="mt-5 space-y-4">
              <p className="text-sm leading-relaxed text-[var(--slate-soft)]">
                Read-only scan of{" "}
                <code className="rounded bg-[var(--mist)] px-1">examples/sample-estate</code>
                . Spots RSA keys, certs, TLS vibes, and SSH refs — touches
                nothing. R1/R2 honesty surfaces use{" "}
                <code className="rounded bg-[var(--mist)] px-1">
                  {DISCOVERY_HONESTY_DASHBOARD_PATH}
                </code>{" "}
                (planning ≠ execution; lab RI only).
              </p>
              <div className="flex flex-wrap gap-3">
                <Button
                  className="pqc-cta border-0"
                  onClick={runDiscover}
                  disabled={pending}
                >
                  Scan + score risk
                </Button>
                <Button
                  variant="outline"
                  onClick={runDiscoveryPlanHonesty}
                  disabled={pending}
                >
                  Discovery plan (honesty)
                </Button>
                <Button
                  variant="outline"
                  onClick={runDiscoveryRiHonesty}
                  disabled={pending}
                >
                  Discovery RI (honesty)
                </Button>
                <Button
                  variant="outline"
                  onClick={runDiscoveryRiHonestyWithYesFeed}
                  disabled={pending}
                  title="authorizeRiFeed exact token YES — display-only RI feed; never READY/CONFIRMED"
                >
                  Discovery RI + YES feed (honesty)
                </Button>
                <Button
                  variant="outline"
                  onClick={runDiscoveryReassessHonesty}
                  disabled={pending}
                >
                  Discovery reassess (honesty)
                </Button>
                <Button
                  variant="outline"
                  onClick={runDiscoveryReassessHonestyWithYesFeed}
                  disabled={pending}
                  title="authorizeRiFeed exact token YES — display-only RI feed; never READY/CONFIRMED"
                >
                  Discovery reassess + YES feed (honesty)
                </Button>
                <Button
                  variant="outline"
                  onClick={runCustodyHonesty}
                  disabled={pending}
                >
                  Custody status (honesty)
                </Button>
                <Button
                  variant="outline"
                  onClick={runOpenSslHonesty}
                  disabled={pending}
                >
                  OpenSSL probe (honesty)
                </Button>
                <Button variant="outline" onClick={runPhaseReport} disabled={pending}>
                  Full migration report
                </Button>
                <Button variant="outline" onClick={runEnterprise} disabled={pending}>
                  Enterprise checklist
                </Button>
              </div>
              {planHonesty ? (
                <div className="space-y-2 rounded-xl border border-[color-mix(in_oklab,var(--teal)_16%,white)] bg-[var(--mist)] p-4 text-sm text-[var(--ink)]">
                  <p className="font-medium">Discovery → plan (R1 honesty)</p>
                  <ul className="space-y-1 text-[var(--slate-soft)]">
                    {planHonesty.honestyBanners.map((line) => (
                      <li key={line}>· {line}</li>
                    ))}
                  </ul>
                  <p>
                    {planHonesty.goldenPathId} · assets {planHonesty.assetCount}{" "}
                    / correlated {planHonesty.correlatedAssetCount} / waves{" "}
                    {planHonesty.planWaveCount} · posture{" "}
                    {planHonesty.riskPosture} · org score{" "}
                    {planHonesty.organizationScore}
                  </p>
                  <p>
                    mergesDualInventory=
                    {String(planHonesty.mergesDualInventory)};
                    planningImpliesExecution=
                    {String(planHonesty.planningImpliesExecution)}
                  </p>
                  <ul className="space-y-1 text-xs text-[var(--slate-soft)]">
                    {planHonesty.limitations.map((line) => (
                      <li key={line}>· {line}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {riHonesty ? (
                <div className="space-y-2 rounded-xl border border-[color-mix(in_oklab,var(--teal)_16%,white)] bg-[var(--mist)] p-4 text-sm text-[var(--ink)]">
                  <p className="font-medium">Discovery → RI (R2 honesty)</p>
                  <ul className="space-y-1 text-[var(--slate-soft)]">
                    {riHonesty.honestyBanners.map((line) => (
                      <li key={line}>· {line}</li>
                    ))}
                  </ul>
                  <p>
                    {riHonesty.bindingId} · assets {riHonesty.assetCount} /
                    determinations {riHonesty.determinationCount} · trust{" "}
                    {riHonesty.sourceTrustClass}
                  </p>
                  <p>
                    riskFeedAuthorized={String(riHonesty.riskFeedAuthorized)}{" "}
                    (exact YES only) · riFeedAttached=
                    {String(riHonesty.riFeedAttached)} · promotesToConfirmed=
                    {String(riHonesty.promotesToConfirmed)} ·
                    continuousIngestionReady=
                    {String(riHonesty.continuousIngestionReady)} ·
                    organizationalConfirmed=
                    {String(riHonesty.organizationalConfirmed)} ·
                    readinessClaim={String(riHonesty.readinessClaim)}
                  </p>
                  {riHonesty.riFeedDisclaimer ? (
                    <p className="text-xs text-[var(--slate-soft)]">
                      Feed disclaimer (display-only): {riHonesty.riFeedDisclaimer}
                    </p>
                  ) : null}
                  <ul className="space-y-1 text-xs text-[var(--slate-soft)]">
                    {riHonesty.limitations.map((line) => (
                      <li key={line}>· {line}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {reassessHonesty ? (
                <div className="space-y-2 rounded-xl border border-[color-mix(in_oklab,var(--teal)_16%,white)] bg-[var(--mist)] p-4 text-sm text-[var(--ink)]">
                  <p className="font-medium">Discovery reassess (R7 honesty)</p>
                  <ul className="space-y-1 text-[var(--slate-soft)]">
                    {reassessHonesty.honestyBanners.map((line) => (
                      <li key={line}>· {line}</li>
                    ))}
                  </ul>
                  <p>
                    {reassessHonesty.reassessId} · {reassessHonesty.goldenPathId}{" "}
                    · assets {reassessHonesty.assetCount} / correlated{" "}
                    {reassessHonesty.correlatedAssetCount} / waves{" "}
                    {reassessHonesty.planWaveCount}
                  </p>
                  <p>
                    includeRi={String(reassessHonesty.includeRi)} · riBindingId=
                    {String(reassessHonesty.riBindingId)} · riskFeedAuthorized=
                    {String(reassessHonesty.riskFeedAuthorized)} (exact YES only)
                    · riFeedAttached=
                    {String(reassessHonesty.riFeedAttached)} ·
                    continuousIngestionReady=
                    {String(reassessHonesty.continuousIngestionReady)} ·
                    reassessmentImpliesIngestionReady=
                    {String(reassessHonesty.reassessmentImpliesIngestionReady)} ·
                    forbidden={reassessHonesty.forbiddenReadinessToken}
                  </p>
                  {reassessHonesty.riFeedDisclaimer ? (
                    <p className="text-xs text-[var(--slate-soft)]">
                      Feed disclaimer (display-only):{" "}
                      {reassessHonesty.riFeedDisclaimer}
                    </p>
                  ) : null}
                  <ul className="space-y-1 text-xs text-[var(--slate-soft)]">
                    {reassessHonesty.limitations.map((line) => (
                      <li key={line}>· {line}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {custodyHonesty ? (
                <div className="space-y-2 rounded-xl border border-[color-mix(in_oklab,var(--teal)_16%,white)] bg-[var(--mist)] p-4 text-sm text-[var(--ink)]">
                  <p className="font-medium">Custody status (R10 honesty)</p>
                  <ul className="space-y-1 text-[var(--slate-soft)]">
                    {custodyHonesty.honestyBanners.map((line) => (
                      <li key={line}>· {line}</li>
                    ))}
                  </ul>
                  <p>
                    {custodyHonesty.honestyId} · release{" "}
                    {custodyHonesty.hardwareCloudRelease} · adapter{" "}
                    {custodyHonesty.prioritizedAdapterStatus}
                  </p>
                  <p>
                    softHsmHardwareBacked=
                    {String(custodyHonesty.softHsmHardwareBacked)} ·
                    sealedHsmHardwareBacked=
                    {String(custodyHonesty.sealedHsmHardwareBacked)} ·
                    localSealedKmsLive=
                    {String(custodyHonesty.localSealedKmsLive)} ·
                    cloudKmsLiveServiceVerified=
                    {String(custodyHonesty.cloudKmsLiveServiceVerified)} ·
                    cloudKmsGatePromoted=
                    {String(custodyHonesty.cloudKmsGatePromoted)} ·
                    wholeProductFips=
                    {String(custodyHonesty.wholeProductFips1403Claimed)} ·
                    autoReplace=
                    {String(custodyHonesty.autoReplaceProductionCerts)}
                  </p>
                </div>
              ) : null}
              {openSslHonesty ? (
                <div className="space-y-2 rounded-xl border border-[color-mix(in_oklab,var(--teal)_16%,white)] bg-[var(--mist)] p-4 text-sm text-[var(--ink)]">
                  <p className="font-medium">OpenSSL probe (R10 honesty)</p>
                  <ul className="space-y-1 text-[var(--slate-soft)]">
                    {openSslHonesty.honestyBanners.map((line) => (
                      <li key={line}>· {line}</li>
                    ))}
                  </ul>
                  <p>
                    {openSslHonesty.honestyId} · pqcBackend=
                    {openSslHonesty.pqcBackend} · classicalOk=
                    {String(openSslHonesty.classicalOk)} · oqsDetected=
                    {String(openSslHonesty.oqsDetected)}
                  </p>
                  <p>
                    fips1403ModuleValidated=
                    {String(openSslHonesty.fips1403ModuleValidated)} ·
                    oqsDetectionChangesDispatch=
                    {String(openSslHonesty.oqsDetectionChangesDispatch)}
                  </p>
                </div>
              ) : null}
              {enterpriseReport ? (
                <div className="space-y-2 rounded-xl border border-[color-mix(in_oklab,var(--teal)_16%,white)] bg-[var(--mist)] p-4 text-sm text-[var(--ink)]">
                  <p className="font-medium">Enterprise checklist</p>
                  {enterpriseReport.certSummary ? (
                    <p>
                      Certificate lifecycle (non-forced):{" "}
                      {Object.entries(enterpriseReport.certSummary)
                        .map(([k, v]) => `${k}=${v}`)
                        .join(", ") || "no certs in sample estate"}
                    </p>
                  ) : null}
                  <p>TLS hybrid stack profiles: {enterpriseReport.tlsStacks ?? 0}</p>
                  <p>Orchestrator dry-run status: {enterpriseReport.orchestratorStatus}</p>
                  <p>
                    Security self-assessment: {enterpriseReport.securityPass} pass /{" "}
                    {enterpriseReport.securityPartial} partial (not an external audit)
                  </p>
                </div>
              ) : null}
              {phaseReport ? (
                <div className="space-y-3 rounded-xl border border-[color-mix(in_oklab,var(--teal)_22%,white)] bg-[var(--mist)] p-4 text-sm text-[var(--ink)]">
                  <p className="font-medium">What to do next</p>
                  <ul className="space-y-1">
                    {(phaseReport.executiveSummary ?? []).map((line) => (
                      <li key={line}>· {line}</li>
                    ))}
                  </ul>
                  {phaseReport.encryptedSummary ? (
                    <p>
                      Encrypted-data assets: {phaseReport.encryptedSummary.total}{" "}
                      (high/critical HNDL: {phaseReport.encryptedSummary.highHndl})
                    </p>
                  ) : null}
                  {phaseReport.tlsSummary ? (
                    <p>
                      TLS findings: {phaseReport.tlsSummary.total} (classical-only:{" "}
                      {phaseReport.tlsSummary.classicalOnly})
                    </p>
                  ) : null}
                  {(phaseReport.waves ?? []).map((wave) => (
                    <p key={wave.wave}>
                      Wave {wave.wave}: {wave.title} — {wave.rationale}
                    </p>
                  ))}
                  {phaseReport.phase3 ? (
                    <div className="border-t border-[color-mix(in_oklab,var(--teal)_25%,white)] pt-3">
                      <p className="font-medium">Extra crypto checks</p>
                      <p>
                        {phaseReport.phase3.slhDsa?.algorithm}: ok=
                        {String(phaseReport.phase3.slhDsa?.roundTripOk)}
                      </p>
                      <p>
                        {phaseReport.phase3.hybridKem?.algorithm}: ok=
                        {String(phaseReport.phase3.hybridKem?.roundTripOk)}
                      </p>
                      <p>
                        Policy denied silent downgrade=
                        {String(!(phaseReport.phase3.policy?.deniedDowngrade.ok ?? true))}
                        ; explicit allowlist ok=
                        {String(
                          phaseReport.phase3.policy?.allowedExplicitDowngrade.ok,
                        )}
                      </p>
                    </div>
                  ) : null}
                </div>
              ) : null}
              {status?.lastDiscovery ? (
                <div className="space-y-3">
                  <p className="text-sm text-[var(--ink)]">
                    {status.lastDiscovery.summary.total} deps ·{" "}
                    {status.lastDiscovery.summary.rsaCount} RSA ·{" "}
                    {status.lastDiscovery.summary.tlsHints} TLS hints ·{" "}
                    {status.lastDiscovery.summary.highPriority} high priority
                  </p>
                  <ul className="space-y-2">
                    {status.lastDiscovery.top.map((dep) => (
                      <li
                        key={`${dep.sourcePath}-${dep.algorithm}-${dep.purpose}`}
                        className="rounded-lg border border-[color-mix(in_oklab,var(--teal)_14%,white)] bg-[var(--foam)] px-3 py-2 text-sm"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-medium text-[var(--ink)]">
                            {dep.algorithm} · {dep.purpose}
                          </span>
                          <Badge variant="outline" className="rounded-md">
                            priority {dep.migrationPriority}
                          </Badge>
                        </div>
                        <p className="mt-1 font-mono text-xs text-[var(--slate-soft)]">
                          {dep.sourcePath.includes("sample-estate")
                            ? dep.sourcePath.slice(
                                dep.sourcePath.indexOf("sample-estate"),
                              )
                            : dep.sourcePath}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="text-sm text-[var(--slate-soft)]">
                  Nothing scanned yet. Hit the button — finding risk is step one.
                </p>
              )}
            </TabsContent>

            <TabsContent value="encrypt" className="mt-5 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="plaintext">Stuff to lock up</Label>
                <Textarea
                  id="plaintext"
                  value={plaintext}
                  onChange={(e) => setPlaintext(e.target.value)}
                  className="min-h-28"
                />
              </div>
              <div className="flex flex-wrap gap-3">
                <Button
                  className="pqc-cta border-0"
                  onClick={runEncrypt}
                  disabled={pending}
                >
                  Seal it (this phase)
                </Button>
                <Select
                  value={decryptPrefer}
                  onValueChange={(v) =>
                    setDecryptPrefer(v as "auto" | "rsa" | "pq")
                  }
                >
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Prefer path" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="auto">Auto-pick path</SelectItem>
                    <SelectItem value="rsa">Force RSA</SelectItem>
                    <SelectItem value="pq">Force quantum</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  variant="outline"
                  onClick={runDecrypt}
                  disabled={pending || !lastEnvelope}
                >
                  Unlock
                </Button>
              </div>
              {decryptResult ? (
                <p className="rounded-lg bg-[var(--mist)] px-3 py-2 text-sm text-[var(--ink)]">
                  Got it back: {decryptResult}
                </p>
              ) : null}
              {lastEnvelope ? (
                <pre className="max-h-64 max-w-full overflow-x-auto overflow-y-auto break-all whitespace-pre-wrap rounded-xl bg-[var(--ink)] p-4 text-xs leading-relaxed text-[var(--citrus)]">
                  {JSON.stringify(lastEnvelope, null, 2)}
                </pre>
              ) : null}
            </TabsContent>

            <TabsContent value="sign" className="mt-5 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="sign-message">Message to vouch for</Label>
                <Input
                  id="sign-message"
                  value={signMessage}
                  onChange={(e) => setSignMessage(e.target.value)}
                />
              </div>
              <div className="flex flex-wrap gap-3">
                <Button
                  className="pqc-cta border-0"
                  onClick={runSign}
                  disabled={pending}
                >
                  Dual-sign
                </Button>
                <Button
                  variant="outline"
                  onClick={runVerify}
                  disabled={pending || !lastSignature}
                >
                  Check (either path OK)
                </Button>
              </div>
              {verifyResult ? (
                <p className="rounded-lg bg-[var(--mist)] px-3 py-2 text-sm text-[var(--ink)]">
                  {verifyResult}
                </p>
              ) : null}
              {lastSignature ? (
                <pre className="max-h-64 max-w-full overflow-x-auto overflow-y-auto break-all whitespace-pre-wrap rounded-xl bg-[var(--ink)] p-4 text-xs leading-relaxed text-[var(--citrus)]">
                  {JSON.stringify(lastSignature, null, 2)}
                </pre>
              ) : (
                <p className="text-sm text-[var(--slate-soft)]">
                  Signing moves on its own track from encryption. Different vibe,
                  same endgame.
                </p>
              )}
            </TabsContent>

            <TabsContent value="migrate" className="mt-5 space-y-4">
              <p className="text-sm leading-relaxed text-[var(--slate-soft)]">
                Practice first, then green-light the real move. Old RSA blobs
                stick around until you retire them on purpose.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button
                  variant="outline"
                  onClick={() => runRewrap(false)}
                  disabled={pending}
                >
                  Dry-run re-wrap
                </Button>
                <Button
                  className="pqc-cta border-0"
                  onClick={() => runRewrap(true)}
                  disabled={pending}
                >
                  Do the re-wrap
                </Button>
                <Button variant="outline" onClick={runProof} disabled={pending}>
                  Prove both unlock paths
                </Button>
              </div>
              {migrateResult ? (
                <p className="rounded-lg bg-[var(--mist)] px-3 py-2 text-sm text-[var(--ink)]">
                  {migrateResult}
                </p>
              ) : null}
              {proofResult ? (
                <p className="rounded-lg bg-[var(--foam)] px-3 py-2 text-sm text-[var(--ink)]">
                  {proofResult}
                </p>
              ) : null}
            </TabsContent>
          </Tabs>

          <div className="pqc-panel rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-[family-name:var(--font-display)] text-xl text-[var(--ink)]">
                What just happened
              </h2>
              <span className="text-xs text-[var(--slate-soft)]">
                {status?.envelopeCount ?? 0} envelopes ·{" "}
                {status?.signatureCount ?? 0} signatures
              </span>
            </div>
            <ul className="mt-4 space-y-3">
              {(status?.recentEvents ?? []).length === 0 ? (
                <li className="text-sm text-[var(--slate-soft)]">
                  Quiet so far. Run a scan or seal something.
                </li>
              ) : (
                status?.recentEvents.map((event) => (
                  <li
                    key={event.id}
                    className="flex gap-3 rounded-lg border border-[color-mix(in_oklab,var(--teal)_14%,white)] bg-[var(--foam)] px-3 py-2"
                  >
                    <Badge variant="outline" className="h-fit rounded-md capitalize">
                      {event.kind}
                    </Badge>
                    <div>
                      <p className="text-sm text-[var(--ink)]">{event.detail}</p>
                      <p className="text-xs text-[var(--slate-soft)]">
                        {new Date(event.at).toLocaleString()}
                      </p>
                    </div>
                  </li>
                ))
              )}
            </ul>
          </div>
        </section>
      </main>
    </div>
  );
}
