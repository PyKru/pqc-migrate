/**
 * Explicit research source registry. Arbitrary URLs are never fetchable.
 */

import type { ResearchPublicationType, ResearchSourceType } from "../types";

export interface RegisteredSource {
  id: string;
  name: string;
  sourceType: ResearchSourceType;
  publicationType: ResearchPublicationType;
  organizationOrAuthor: string;
  /** Host allowlist for remote adapters (empty for local-only). */
  allowedHosts: string[];
  /** Relative roots under repo for local fixture adapters. */
  localRoots: string[];
  enabled: boolean;
  notes: string[];
}

const REGISTRY: RegisteredSource[] = [
  {
    id: "src-local-synthetic",
    name: "Local synthetic intelligence lab",
    sourceType: "synthetic-lab",
    publicationType: "synthetic",
    organizationOrAuthor: "PQC-Migrate synthetic lab (FICTIONAL)",
    allowedHosts: [],
    localRoots: ["examples/intelligence-lab/research", "tests/fixtures/intelligence"],
    enabled: true,
    notes: [
      "All documents under this source are synthetic and must be labeled as such.",
      "Not attributable to real researchers or organizations.",
    ],
  },
  {
    id: "src-nist-csrc",
    name: "NIST CSRC (allowlisted remote — not enabled in v1 runtime)",
    sourceType: "standards-advisory",
    publicationType: "standards-notice",
    organizationOrAuthor: "NIST",
    allowedHosts: ["csrc.nist.gov", "www.nist.gov"],
    localRoots: [],
    enabled: false,
    notes: [
      "Registered for future allowlisted remote ingestion.",
      "Disabled in v1 — use local fixtures or explicit future remote adapter.",
    ],
  },
  {
    id: "src-cisa",
    name: "CISA advisories (allowlisted remote — not enabled in v1 runtime)",
    sourceType: "government-guidance",
    publicationType: "security-advisory",
    organizationOrAuthor: "CISA",
    allowedHosts: ["www.cisa.gov", "cisa.gov"],
    localRoots: [],
    enabled: false,
    notes: ["Disabled until a dedicated remote adapter with SSRF controls ships."],
  },
  {
    id: "src-nvd",
    name: "NVD / CVE (allowlisted remote — not enabled in v1 runtime)",
    sourceType: "vulnerability-database",
    publicationType: "cve",
    organizationOrAuthor: "NIST NVD",
    allowedHosts: ["nvd.nist.gov", "cve.mitre.org", "www.cve.org"],
    localRoots: [],
    enabled: false,
    notes: ["Disabled in v1. Local CVE-shaped fixtures use the synthetic lab source."],
  },
  {
    id: "src-iacr-eprint",
    name: "IACR ePrint (allowlisted remote — not enabled in v1 runtime)",
    sourceType: "academic-cryptanalysis",
    publicationType: "original-research",
    organizationOrAuthor: "IACR",
    allowedHosts: ["eprint.iacr.org"],
    localRoots: [],
    enabled: false,
    notes: ["Disabled in v1. Academic-shaped fixtures are synthetic."],
  },
];

export function listRegisteredSources(): RegisteredSource[] {
  return REGISTRY.map((s) => ({
    ...s,
    allowedHosts: [...s.allowedHosts],
    localRoots: [...s.localRoots],
    notes: [...s.notes],
  }));
}

export function getRegisteredSource(id: string): RegisteredSource | undefined {
  return listRegisteredSources().find((s) => s.id === id);
}

export function isHostAllowlisted(sourceId: string, hostname: string): boolean {
  const src = getRegisteredSource(sourceId);
  if (!src || !src.enabled) return false;
  const host = hostname.toLowerCase();
  return src.allowedHosts.some((h) => h.toLowerCase() === host);
}
