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

type MigrationPhase =
  | "rsa-legacy"
  | "hybrid-dual"
  | "pq-primary"
  | "pq-only";

interface StatusResponse {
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
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-24 top-0 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle_at_center,rgba(15,118,110,0.18),transparent_65%)] blur-2xl animate-[pulse_8s_ease-in-out_infinite]" />
        <div className="absolute right-0 top-40 h-[360px] w-[360px] rounded-full bg-[radial-gradient(circle_at_center,rgba(14,116,144,0.14),transparent_70%)] blur-2xl animate-[pulse_10s_ease-in-out_infinite]" />
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(15,23,42,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(15,23,42,0.04) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
            maskImage:
              "radial-gradient(ellipse at top, black 30%, transparent 75%)",
          }}
        />
      </div>

      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 pt-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-teal-800 text-xs font-semibold tracking-tight text-teal-50 shadow-[0_10px_30px_rgba(15,118,110,0.35)]">
            PQC
          </div>
          <div>
            <p className="font-[family-name:var(--font-display)] text-xl tracking-tight text-slate-900">
              PQC Migrate
            </p>
            <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
              Post-quantum migration framework
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="rounded-md">
            FIPS 203 · 204
          </Badge>
          <Button variant="outline" size="sm" onClick={refresh} disabled={pending}>
            Refresh
          </Button>
        </div>
      </header>

      <section className="mx-auto grid w-full max-w-6xl gap-10 px-6 pb-8 pt-16 md:grid-cols-[1.15fr_0.85fr] md:items-end">
        <div className="space-y-6">
          <p className="font-[family-name:var(--font-display)] text-5xl leading-[0.95] tracking-tight text-slate-900 md:text-6xl">
            PQC Migrate
          </p>
          <h1 className="max-w-xl text-2xl leading-snug text-slate-700 md:text-3xl">
            Protect RSA estates, adopt NIST PQC, and migrate without ripping out
            certificates, APIs, or integrations.
          </h1>
          <p className="max-w-lg text-base leading-relaxed text-slate-600">
            RSA-2048 remains widely deployed and is{" "}
            <span className="text-slate-800">
              vulnerable to sufficiently capable quantum computers
            </span>
            . This framework inventories that risk, adds ML-KEM / ML-DSA beside
            existing RSA paths, and retires classical dependencies only after
            explicit validation.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              className="bg-teal-800 text-teal-50 hover:bg-teal-700"
              onClick={runDiscover}
              disabled={pending}
            >
              Discover sample estate
            </Button>
            <Button variant="outline" onClick={runPhaseReport} disabled={pending}>
              Run Phase 2–3 report
            </Button>
            <Button variant="outline" onClick={runEnterprise} disabled={pending}>
              Run Phase 4–5 enterprise
            </Button>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-br from-slate-900 via-slate-800 to-teal-950 p-6 text-slate-100 shadow-[0_30px_80px_rgba(15,23,42,0.25)]">
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-teal-400/20 blur-2xl" />
          <p className="text-xs uppercase tracking-[0.2em] text-teal-200/80">
            Live migration phase
          </p>
          <p className="mt-3 font-[family-name:var(--font-display)] text-3xl tracking-tight">
            {activeMeta?.label ?? "Loading…"}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            {activeMeta?.summary ?? "Provisioning hybrid keyring…"}
          </p>
          <div className="mt-6 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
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
              className="h-2 bg-slate-700"
            />
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg bg-white/5 p-3">
              <p className="text-xs text-slate-400">RSA path</p>
              <p className="mt-1 font-medium">
                {status?.compatibility.canDecryptWithRsa ? "Available" : "Retired"}
              </p>
            </div>
            <div className="rounded-lg bg-white/5 p-3">
              <p className="text-xs text-slate-400">PQ path</p>
              <p className="mt-1 font-medium">
                {status?.compatibility.canDecryptWithPq ? "Active" : "Not yet"}
              </p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-xs text-slate-400">Role</span>
            <Select
              value={role}
              onValueChange={(v) =>
                setRole(v as "viewer" | "operator" | "approver" | "admin")
              }
            >
              <SelectTrigger className="h-8 w-[130px] border-white/10 bg-white/5 text-white">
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
              variant="secondary"
              disabled={pending || role === "viewer"}
              onClick={runMaturity}
            >
              Assess maturity
            </Button>
          </div>
          {status?.lastAssessment ? (
            <div className="mt-4 rounded-lg bg-white/5 p-3 text-sm">
              <p className="text-xs text-slate-400">Readiness (sample scan)</p>
              <p className="mt-1">
                Risk {status.lastAssessment.organizationScore} · Readiness{" "}
                {status.lastAssessment.quantumReadiness}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {status.lastAssessment.disclaimer}
              </p>
            </div>
          ) : null}
          {maturity ? (
            <div className="mt-4 rounded-lg bg-emerald-500/10 p-3 text-sm">
              <p className="font-medium">
                Maturity Level {maturity.level} — {maturity.label}
              </p>
              <p className="mt-1 text-xs text-slate-300">{maturity.disclaimer}</p>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-200">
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
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        </div>
      ) : null}

      <main className="mx-auto grid w-full max-w-6xl gap-8 px-6 pb-20 lg:grid-cols-[0.9fr_1.1fr]">
        <aside className="min-w-0 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white/80 p-5 backdrop-blur">
            <div className="flex items-center justify-between">
              <h2 className="font-[family-name:var(--font-display)] text-xl text-slate-900">
                Migration phases
              </h2>
              <Badge variant="outline" className="rounded-md">
                gradual
              </Badge>
            </div>
            <p className="mt-2 text-sm text-slate-600">
              Hybrid dual is the safe default. PQ-only requires explicit
              authorization after inventory clearance.
            </p>
            <label className="mt-4 flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={authorizePqOnly}
                onChange={(e) => setAuthorizePqOnly(e.target.checked)}
              />
              Authorize PQ-only (may break RSA-only clients)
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
                      ? "border-teal-700 bg-teal-50 shadow-sm"
                      : "border-slate-200 bg-slate-50/60 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-medium text-slate-900">
                      {index + 1}. {phase.label}
                    </span>
                    {phase.protectsAgainstQuantum ? (
                      <Badge className="rounded-md bg-teal-800 text-teal-50">
                        PQ-ready
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="rounded-md">
                        Classical
                      </Badge>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {phase.summary}
                  </p>
                </button>
              ))}
            </div>
            <Separator className="my-5" />
            <div className="space-y-2 text-sm text-slate-600">
              {(status?.compatibility.notes ?? []).map((note) => (
                <p key={note} className="leading-relaxed">
                  · {note}
                </p>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white/80 p-5 backdrop-blur">
            <h2 className="font-[family-name:var(--font-display)] text-xl text-slate-900">
              Hybrid keyring
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Public identifiers only — private keys never appear in the
              dashboard.
            </p>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-slate-500">Keyring ID</dt>
                <dd className="font-mono text-xs text-slate-800">
                  {status?.keyring.id ?? "…"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Algorithms</dt>
                <dd className="text-slate-800">
                  RSA-{status?.keyring.rsaBits ?? 2048} ·{" "}
                  {status?.keyring.kemId ?? "ML-KEM-768"} ·{" "}
                  {status?.keyring.signatureId ?? "ML-DSA-65"}
                </dd>
              </div>
            </dl>
            <Button
              variant="outline"
              className="mt-4"
              onClick={rotateKeys}
              disabled={pending}
            >
              Rotate keyring (explicit)
            </Button>
          </div>
        </aside>

        <section className="min-w-0 space-y-6 overflow-hidden">
          <Tabs
            defaultValue="discover"
            className="rounded-2xl border border-slate-200 bg-white/80 p-5 backdrop-blur"
          >
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="discover">Discover</TabsTrigger>
              <TabsTrigger value="encrypt">Encrypt</TabsTrigger>
              <TabsTrigger value="sign">Sign</TabsTrigger>
              <TabsTrigger value="migrate">Migrate</TabsTrigger>
            </TabsList>

            <TabsContent value="discover" className="mt-5 space-y-4">
              <p className="text-sm leading-relaxed text-slate-600">
                Read-only discovery against{" "}
                <code className="rounded bg-slate-100 px-1">examples/sample-estate</code>
                . Findings include RSA key sizes, certificates, TLS hints, and
                SSH references — without modifying anything.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button
                  className="bg-teal-800 text-teal-50 hover:bg-teal-700"
                  onClick={runDiscover}
                  disabled={pending}
                >
                  Run discovery + assessment
                </Button>
                <Button variant="outline" onClick={runPhaseReport} disabled={pending}>
                  Phase 2–3 full report
                </Button>
                <Button variant="outline" onClick={runEnterprise} disabled={pending}>
                  Phase 4–5 enterprise
                </Button>
              </div>
              {enterpriseReport ? (
                <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-800">
                  <p className="font-medium">Phase 4–5 enterprise</p>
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
                <div className="space-y-3 rounded-xl border border-teal-100 bg-teal-50/60 p-4 text-sm text-slate-800">
                  <p className="font-medium">Sequencing summary</p>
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
                    <div className="border-t border-teal-200 pt-3">
                      <p className="font-medium">Phase 3 checks</p>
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
                  <p className="text-sm text-slate-800">
                    {status.lastDiscovery.summary.total} dependencies ·{" "}
                    {status.lastDiscovery.summary.rsaCount} RSA ·{" "}
                    {status.lastDiscovery.summary.tlsHints} TLS hints ·{" "}
                    {status.lastDiscovery.summary.highPriority} high priority
                  </p>
                  <ul className="space-y-2">
                    {status.lastDiscovery.top.map((dep) => (
                      <li
                        key={`${dep.sourcePath}-${dep.algorithm}-${dep.purpose}`}
                        className="rounded-lg border border-slate-100 bg-slate-50/80 px-3 py-2 text-sm"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-medium text-slate-900">
                            {dep.algorithm} · {dep.purpose}
                          </span>
                          <Badge variant="outline" className="rounded-md">
                            priority {dep.migrationPriority}
                          </Badge>
                        </div>
                        <p className="mt-1 font-mono text-xs text-slate-500">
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
                <p className="text-sm text-slate-500">
                  No scan yet. Discovery is the first deliverable of this
                  migration platform.
                </p>
              )}
            </TabsContent>

            <TabsContent value="encrypt" className="mt-5 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="plaintext">Application payload</Label>
                <Textarea
                  id="plaintext"
                  value={plaintext}
                  onChange={(e) => setPlaintext(e.target.value)}
                  className="min-h-28"
                />
              </div>
              <div className="flex flex-wrap gap-3">
                <Button
                  className="bg-teal-800 text-teal-50 hover:bg-teal-700"
                  onClick={runEncrypt}
                  disabled={pending}
                >
                  Seal with current phase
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
                    <SelectItem value="auto">Prefer auto</SelectItem>
                    <SelectItem value="rsa">Force RSA path</SelectItem>
                    <SelectItem value="pq">Force PQ path</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  variant="outline"
                  onClick={runDecrypt}
                  disabled={pending || !lastEnvelope}
                >
                  Decrypt
                </Button>
              </div>
              {decryptResult ? (
                <p className="rounded-lg bg-teal-50 px-3 py-2 text-sm text-teal-900">
                  Recovered: {decryptResult}
                </p>
              ) : null}
              {lastEnvelope ? (
                <pre className="max-h-64 max-w-full overflow-x-auto overflow-y-auto break-all whitespace-pre-wrap rounded-xl bg-slate-950 p-4 text-xs leading-relaxed text-teal-100">
                  {JSON.stringify(lastEnvelope, null, 2)}
                </pre>
              ) : null}
            </TabsContent>

            <TabsContent value="sign" className="mt-5 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="sign-message">Message to attest</Label>
                <Input
                  id="sign-message"
                  value={signMessage}
                  onChange={(e) => setSignMessage(e.target.value)}
                />
              </div>
              <div className="flex flex-wrap gap-3">
                <Button
                  className="bg-teal-800 text-teal-50 hover:bg-teal-700"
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
                  Verify (accept either)
                </Button>
              </div>
              {verifyResult ? (
                <p className="rounded-lg bg-teal-50 px-3 py-2 text-sm text-teal-900">
                  {verifyResult}
                </p>
              ) : null}
              {lastSignature ? (
                <pre className="max-h-64 max-w-full overflow-x-auto overflow-y-auto break-all whitespace-pre-wrap rounded-xl bg-slate-950 p-4 text-xs leading-relaxed text-teal-100">
                  {JSON.stringify(lastSignature, null, 2)}
                </pre>
              ) : (
                <p className="text-sm text-slate-500">
                  Signature migration is separate from encryption migration.
                </p>
              )}
            </TabsContent>

            <TabsContent value="migrate" className="mt-5 space-y-4">
              <p className="text-sm leading-relaxed text-slate-600">
                Non-destructive by default: simulate first, then authorize
                execution. Original RSA blobs are retained until you retire them
                under a separate, approved process.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button
                  variant="outline"
                  onClick={() => runRewrap(false)}
                  disabled={pending}
                >
                  Simulate re-wrap
                </Button>
                <Button
                  className="bg-teal-800 text-teal-50 hover:bg-teal-700"
                  onClick={() => runRewrap(true)}
                  disabled={pending}
                >
                  Authorize re-wrap
                </Button>
                <Button variant="outline" onClick={runProof} disabled={pending}>
                  Prove both decrypt paths
                </Button>
              </div>
              {migrateResult ? (
                <p className="rounded-lg bg-teal-50 px-3 py-2 text-sm text-teal-900">
                  {migrateResult}
                </p>
              ) : null}
              {proofResult ? (
                <p className="rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-800">
                  {proofResult}
                </p>
              ) : null}
            </TabsContent>
          </Tabs>

          <div className="rounded-2xl border border-slate-200 bg-white/80 p-5 backdrop-blur">
            <div className="flex items-center justify-between">
              <h2 className="font-[family-name:var(--font-display)] text-xl text-slate-900">
                Audit activity
              </h2>
              <span className="text-xs text-slate-500">
                {status?.envelopeCount ?? 0} envelopes ·{" "}
                {status?.signatureCount ?? 0} signatures
              </span>
            </div>
            <ul className="mt-4 space-y-3">
              {(status?.recentEvents ?? []).length === 0 ? (
                <li className="text-sm text-slate-500">No events yet.</li>
              ) : (
                status?.recentEvents.map((event) => (
                  <li
                    key={event.id}
                    className="flex gap-3 rounded-lg border border-slate-100 bg-slate-50/80 px-3 py-2"
                  >
                    <Badge variant="outline" className="h-fit rounded-md capitalize">
                      {event.kind}
                    </Badge>
                    <div>
                      <p className="text-sm text-slate-800">{event.detail}</p>
                      <p className="text-xs text-slate-500">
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
