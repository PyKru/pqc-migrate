/**
 * Phase 2 research source registry — allowlisted sources only.
 * Reputation ≠ scientific validity.
 
 *
 * SoT after CRI-TRANSFORM-01-B74 directory extract (TX-P6-ASR multi-file).
 * Extracted from `cvr/research/` (compat re-export retained at old path).
 * Does not weaken evidence isolation / identity / auth, rewrite verdicts,
 * reopen CRI-00 EXTERNAL_HOLD, invent ACCEPTED_RISK owners, or expand Phase 3 scope.
*/
import type { ResearchSourceCategory } from "../types";

export interface CvrResearchSource {
  id: string;
  name: string;
  category: ResearchSourceCategory;
  organization: string;
  /** Host allowlist for future remote adapters (empty = local-only). */
  allowedHosts: string[];
  /** Relative roots under repo for local fixtures. */
  localRoots: string[];
  enabled: boolean;
  notes: string[];
}

const REGISTRY: CvrResearchSource[] = [
  {
    id: "src-cvr-synthetic",
    name: "CVR Phase 2 synthetic research lab",
    category: "synthetic-lab",
    organization: "PQC-Migrate synthetic lab (FICTIONAL)",
    allowedHosts: [],
    localRoots: [
      "tests/fixtures/cvr-phase2",
      "examples/cvr-phase2",
    ],
    enabled: true,
    notes: [
      "All documents are synthetic/fictional.",
      "Not attributable to real researchers or organizations.",
      "Allowlisting ≠ scientific validity.",
    ],
  },
  {
    id: "src-nist-csrc",
    name: "NIST CSRC",
    category: "nist",
    organization: "NIST",
    allowedHosts: ["csrc.nist.gov", "www.nist.gov"],
    localRoots: [],
    enabled: false,
    notes: ["Registered; remote adapter disabled in Phase 2."],
  },
  {
    id: "src-cisa",
    name: "CISA advisories",
    category: "cisa",
    organization: "CISA",
    allowedHosts: ["www.cisa.gov", "cisa.gov"],
    localRoots: [],
    enabled: false,
    notes: ["Registered; remote adapter disabled in Phase 2."],
  },
  {
    id: "src-nsa",
    name: "NSA cybersecurity",
    category: "nsa",
    organization: "NSA",
    allowedHosts: ["www.nsa.gov", "media.defense.gov"],
    localRoots: [],
    enabled: false,
    notes: ["Registered; remote adapter disabled in Phase 2."],
  },
  {
    id: "src-iacr",
    name: "IACR",
    category: "iacr",
    organization: "IACR",
    allowedHosts: ["www.iacr.org", "iacr.org"],
    localRoots: [],
    enabled: false,
    notes: ["Registered; remote adapter disabled in Phase 2."],
  },
  {
    id: "src-eprint",
    name: "IACR ePrint",
    category: "eprint",
    organization: "IACR ePrint Archive",
    allowedHosts: ["eprint.iacr.org"],
    localRoots: [],
    enabled: false,
    notes: ["Registered; remote adapter disabled in Phase 2."],
  },
  {
    id: "src-cve-nvd",
    name: "CVE/NVD",
    category: "cve-nvd",
    organization: "NIST NVD",
    allowedHosts: ["nvd.nist.gov", "cve.mitre.org"],
    localRoots: [],
    enabled: false,
    notes: ["Registered; remote adapter disabled in Phase 2."],
  },
  {
    id: "src-vendor",
    name: "Vendor security advisories (template)",
    category: "vendor-advisory",
    organization: "Vendor (allowlist per deployment)",
    allowedHosts: [],
    localRoots: [],
    enabled: false,
    notes: ["Enable only with explicit host allowlist."],
  },
  {
    id: "src-library-maintainer",
    name: "Cryptographic library maintainers (template)",
    category: "library-maintainer",
    organization: "Library maintainers",
    allowedHosts: [],
    localRoots: [],
    enabled: false,
    notes: ["Enable only with explicit host allowlist."],
  },
];

export function listResearchSources(): CvrResearchSource[] {
  return REGISTRY.map((s) => ({ ...s, notes: [...s.notes] }));
}

export function getResearchSource(id: string): CvrResearchSource | undefined {
  return REGISTRY.find((s) => s.id === id);
}

export function assertSourceEnabled(id: string): CvrResearchSource {
  const s = getResearchSource(id);
  if (!s) {
    throw Object.assign(new Error(`Unknown research source: ${id}`), {
      code: "UNKNOWN_SOURCE",
    });
  }
  if (!s.enabled) {
    throw Object.assign(new Error(`Research source disabled: ${id}`), {
      code: "SOURCE_DISABLED",
    });
  }
  return s;
}
