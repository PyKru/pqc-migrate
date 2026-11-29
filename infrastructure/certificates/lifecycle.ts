import type { CertificateInventoryReport, CertificateRecord } from "./inventory";

export type CertLifecycleAction =
  | "monitor"
  | "renew-classical"
  | "assess-pq-issuance"
  | "pilot-hybrid-chain"
  | "defer-pq";

export interface CertificateLifecycleItem {
  certificateId: string;
  subject: string;
  action: CertLifecycleAction;
  priority: number;
  rationale: string[];
  /** Never auto-applied — requires explicit operator approval. */
  requiresAuthorization: true;
  autoReplace: false;
}

export interface CertificateLifecyclePlan {
  createdAt: string;
  nonForced: true;
  items: CertificateLifecycleItem[];
  summary: {
    monitor: number;
    renewClassical: number;
    assessPq: number;
    pilotHybrid: number;
    deferPq: number;
  };
  notes: string[];
}

function planForCert(cert: CertificateRecord): CertificateLifecycleItem {
  const rationale: string[] = [...cert.notes];
  let action: CertLifecycleAction = "monitor";
  let priority = 30;

  if (cert.daysUntilExpiry <= 30) {
    action = "renew-classical";
    priority = 95;
    rationale.push("Expires within 30 days — renew on the existing classical path first.");
  } else if (cert.daysUntilExpiry <= 90) {
    action = "renew-classical";
    priority = 80;
    rationale.push("Expires within 90 days — schedule classical renewal; PQ is optional add-on.");
  } else if (cert.publicKeyAlgorithm.startsWith("RSA") && (cert.keySize ?? 0) <= 2048) {
    action = "assess-pq-issuance";
    priority = 60;
    rationale.push(
      "RSA-2048 (or smaller) leaf — assess CA/client PQ certificate support before any cutover.",
    );
  } else if (!cert.pqCertificateLikelySupported) {
    action = "defer-pq";
    priority = 40;
    rationale.push(
      "PQ certificates not assumed supported in this trust chain — defer forced issuance.",
    );
  }

  if (action === "assess-pq-issuance" && cert.daysUntilExpiry > 180) {
    // Long-lived certs are candidates for a non-production hybrid pilot only.
    action = "pilot-hybrid-chain";
    priority = 55;
    rationale.push(
      "Candidate for a non-production hybrid/PQ certificate pilot after interoperability tests.",
    );
  }

  return {
    certificateId: cert.id,
    subject: cert.subject,
    action,
    priority,
    rationale,
    requiresAuthorization: true,
    autoReplace: false,
  };
}

/**
 * Non-forced certificate lifecycle planning.
 * Never invalidates or replaces certificates automatically.
 */
export function planCertificateLifecycle(
  inventory: CertificateInventoryReport,
): CertificateLifecyclePlan {
  const items = inventory.certificates
    .map(planForCert)
    .sort((a, b) => b.priority - a.priority);

  const count = (action: CertLifecycleAction) =>
    items.filter((i) => i.action === action).length;

  return {
    createdAt: new Date().toISOString(),
    nonForced: true,
    items,
    summary: {
      monitor: count("monitor"),
      renewClassical: count("renew-classical"),
      assessPq: count("assess-pq-issuance"),
      pilotHybrid: count("pilot-hybrid-chain"),
      deferPq: count("defer-pq"),
    },
    notes: [
      "This plan never auto-replaces or invalidates certificates.",
      "PQ certificate rollout requires confirmed CA and client support.",
      "Classical renewals preserve operational continuity during migration.",
    ],
  };
}
