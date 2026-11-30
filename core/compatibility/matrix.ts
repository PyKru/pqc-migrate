import type { MigrationPhase } from "../policy-engine";
import { PHASE_META } from "../policy-engine";

export type ClientProfile =
  | "rsa-only"
  | "ecc-tls"
  | "hybrid-aware"
  | "pq-only"
  | "jwt-rs256"
  | "ssh-rsa";

export interface CompatibilityCell {
  client: ClientProfile;
  phase: MigrationPhase;
  status: "compatible" | "degraded" | "breaking";
  notes: string;
}

const CLIENTS: ClientProfile[] = [
  "rsa-only",
  "ecc-tls",
  "hybrid-aware",
  "pq-only",
  "jwt-rs256",
  "ssh-rsa",
];

/** Protocol/application compatibility matrix for migration planning. */
export function buildCompatibilityMatrix(): CompatibilityCell[] {
  const cells: CompatibilityCell[] = [];
  for (const phase of Object.keys(PHASE_META) as MigrationPhase[]) {
    const meta = PHASE_META[phase];
    for (const client of CLIENTS) {
      let status: CompatibilityCell["status"] = "compatible";
      let notes = meta.summary;
      if (client === "rsa-only" || client === "jwt-rs256" || client === "ssh-rsa") {
        if (phase === "pq-only") {
          status = "breaking";
          notes = "RSA-only clients break when RSA wrap/path is removed.";
        } else if (phase === "pq-primary") {
          status = "degraded";
          notes = "Works if RSA path retained; monitor unwrap preference.";
        }
      }
      if (client === "pq-only" && phase === "rsa-legacy") {
        status = "breaking";
        notes = "PQ-only clients cannot consume RSA-legacy envelopes.";
      }
      if (client === "hybrid-aware") {
        status =
          phase === "rsa-legacy" ? "degraded" : "compatible";
        notes =
          phase === "rsa-legacy"
            ? "Hybrid clients idle on PQ path until hybrid-dual enabled."
            : "Hybrid-aware clients exercise both paths.";
      }
      if (client === "ecc-tls") {
        status = phase === "pq-only" ? "degraded" : "compatible";
        notes =
          "TLS ECC remains classical; plan hybrid KEX separately from app envelopes.";
      }
      cells.push({ client, phase, status, notes });
    }
  }
  return cells;
}

export interface IntegrationAdapter {
  id: string;
  stack: string;
  interface: string;
  tested: boolean;
  notes: string;
}

export const INTEGRATION_ADAPTERS: IntegrationAdapter[] = [
  {
    id: "http-json",
    stack: "Any HTTP client",
    interface: "/api/* JSON",
    tested: true,
    notes: "Primary integration surface; see api-contract.json",
  },
  {
    id: "sdk-typescript",
    stack: "TypeScript/Node",
    interface: "integrations/typescript",
    tested: true,
    notes: "Typed client wrapper",
  },
  {
    id: "sdk-python",
    stack: "Python 3",
    interface: "integrations/python",
    tested: true,
    notes: "HTTP client module",
  },
  {
    id: "sdk-go",
    stack: "Go",
    interface: "integrations/go",
    tested: true,
    notes: "HTTP client package",
  },
  {
    id: "sdk-java",
    stack: "Java 17+",
    interface: "integrations/java",
    tested: true,
    notes: "HTTP client",
  },
  {
    id: "sdk-dotnet",
    stack: ".NET",
    interface: "integrations/dotnet",
    tested: true,
    notes: "HTTP client",
  },
  {
    id: "openssl-cli",
    stack: "OpenSSL 3.x",
    interface: "integrations/openssl",
    tested: true,
    notes: "Classical RSA/cert mint + provider probe",
  },
  {
    id: "c-ffi-headers",
    stack: "C/C++",
    interface: "integrations/c",
    tested: true,
    notes: "Header-only HTTP helper for gateways",
  },
];
