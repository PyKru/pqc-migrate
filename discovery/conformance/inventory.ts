/**
 * CRI-COLLECT-04 — Registered Discovery collector inventory (tip SoT).
 */

import { listCollectors } from "../../capabilities/discovery/orchestrator";
import {
  REGISTERED_COLLECTOR_IDS,
  type RegisteredCollectorId,
} from "./matrix";

export type CollectorInventoryEntry = {
  id: string;
  version: string;
  inDefaultCollectors: boolean;
  notes: string;
};

const DEFAULT_COLLECTORS = new Set<string>([
  "certificates",
  "pkcs12",
  "jwks",
  "tls-endpoint",
  "source-code",
  "dependencies",
  "ssh",
  "kubernetes-tls",
  "tls-config",
  "apache-tls",
]);

const NOTES: Record<RegisteredCollectorId, string> = {
  certificates:
    "Filesystem X.509 vertical; COLLECT-01 Option A provenance overlay.",
  pkcs12:
    "PKCS#12 (.p12/.pfx) public certBag extract; empty-password MVP; key/secret/unknown bags refused; Option A overlay.",
  jwks:
    "Static JWKS/JWK public-parameter inventory; private fields refused; no jwks_uri/OIDC fetch; Option A overlay.",
  "tls-endpoint":
    "Authorized live TLS probe only; conformance uses shape-double (no network).",
  "source-code":
    "Static partitioned patterns; PARSED_FROM_SOURCE; no Option A overlay yet.",
  dependencies:
    "Manifest inference only; INFERRED; no Option A overlay yet.",
  ssh: "Host keys + ssh_config; refuses private key PEM; provenance overlay.",
  "kubernetes-tls":
    "Filesystem Secret manifests only (not live K8s API); COLLECT-02.",
  "tls-config":
    "nginx/HAProxy config parse; COLLECT-03; never opens cert path refs.",
  "apache-tls":
    "Apache/httpd SSL config parse; K3-04; bounded Include; never opens key path refs.",
  "passive-network":
    "Local telemetry only; not in defaultCollectors unless passiveTelemetryRoots set.",
};

/**
 * Inventory collectors actually registered via orchestrator listCollectors().
 * Throws if tip registry drifts from the documented REGISTERED_COLLECTOR_IDS set.
 */
export function inventoryRegisteredCollectors(): CollectorInventoryEntry[] {
  const listed = listCollectors();
  const listedIds = listed.map((c) => c.id).sort();
  const expected = [...REGISTERED_COLLECTOR_IDS].sort();
  if (listedIds.join(",") !== expected.join(",")) {
    throw new Error(
      `Collector registry drift: listed=[${listedIds.join(",")}] expected=[${expected.join(",")}]`,
    );
  }
  return listed.map((c) => {
    const id = c.id as RegisteredCollectorId;
    return {
      id: c.id,
      version: c.version,
      inDefaultCollectors: DEFAULT_COLLECTORS.has(c.id),
      notes: NOTES[id] ?? "Registered collector.",
    };
  });
}
