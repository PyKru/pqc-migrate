/**
 * CRI-PQM historical RSA ciphertext playbook — SoT after
 * CRI-TRANSFORM-01-B45 leaf extract (TX-P5-PQM third reversible leaf).
 *
 * Extracted from `migration/planning/historical-playbook.ts` (compatibility
 * re-export retained at old path). Planning / break-glass guidance only —
 * urgency rewrap does not un-leak past harvests; ML-KEM alone cannot decrypt
 * historical RSA ciphertext; not a claim RSA-2048 is classically broken.
 * Uses `classifyRsaUsage` from migration/execution for classification only —
 * does not re-export execution/cutover APIs. Planning ≠ execution ≠ cutover.
 * Holds unchanged.
 */

import type {
  DiscoveryReport,
  DiscoveredDependency,
} from "../../migration/discovery";
import {
  classifyRsaUsage,
  type RsaUsageAssessment,
  type RsaUsageClass,
} from "../../migration/execution/direct-rsa";

/**
 * Wave 3 — historical ciphertext & recovery honesty.
 * Urgency rewrap reduces *future* exposure; it does not un-leak past harvests.
 */

export interface ClassifiedRsaFinding {
  dependencyId: string;
  algorithm: string;
  purpose: string;
  path: string;
  classification: RsaUsageClass;
  canMigrateWithMlKemAlone: false;
  guidance: string[];
}

export interface BreakGlassChecklistItem {
  id: string;
  action: string;
  why: string;
}

export interface HistoricalRsaPlaybook {
  title: "Break glass while keys still work";
  honesty: string;
  checklist: BreakGlassChecklistItem[];
  classifiedFindings: ClassifiedRsaFinding[];
  recoveryNotes: string[];
}

export const BREAK_GLASS_CHECKLIST: BreakGlassChecklistItem[] = [
  {
    id: "custody-inventory",
    action: "Inventory RSA private-key custody (HSM/KMS/filesystem) without extracting secrets into reports.",
    why: "Rewrap and decrypt-once paths only work while private keys remain usable and authorized.",
  },
  {
    id: "long-retention",
    action: "Prioritize long-retention backups, DB wraps, and archive envelopes for hybrid/PQ rewrap pilots.",
    why: "Harvest-now-decrypt-later and classical pressure hit long-lived ciphertext first.",
  },
  {
    id: "restore-drills",
    action: "Run restore drills after rewrap; retain legacy blobs until validation passes.",
    why: "Checkpoints and dual-path proof prevent irreversible cutover mistakes.",
  },
  {
    id: "hndl-assumption",
    action:
      "Assume recorded ciphertext may already be lost if private keys leaked or HNDL copies exist — rewrap does not un-leak past harvests.",
    why: "ML-KEM cannot decrypt historical RSA-OAEP ciphertext; migration protects future exposure only.",
  },
];

export const HISTORICAL_HONESTY =
  "Urgency rewrap reduces future exposure while private keys still work. It does not un-leak past harvests or decrypt historical RSA ciphertext with ML-KEM alone. This playbook is not a claim that RSA-2048 is classically broken today.";

function hintForDep(dep: DiscoveredDependency): {
  purpose?: string;
  hasNestedSymmetric?: boolean;
} {
  const wrapLike =
    dep.purpose === "key-transport" ||
    dep.purpose === "backup-encryption" ||
    dep.purpose === "database-encryption" ||
    dep.purpose === "data-encryption" ||
    /OAEP|envelope|wrap|KEK|backup/i.test(dep.algorithm) ||
    /backup|historical|archive|envelope|wrap|kek|tde/i.test(dep.sourcePath);

  if (
    dep.purpose === "digital-signature" ||
    dep.purpose === "code-signing" ||
    dep.purpose === "api-authentication"
  ) {
    return { purpose: "digital-signature" };
  }
  if (
    dep.purpose === "certificate-auth" ||
    dep.purpose === "tls" ||
    dep.purpose === "ca-infrastructure"
  ) {
    return { purpose: "certificate-auth" };
  }
  if (wrapLike) {
    return { purpose: dep.purpose, hasNestedSymmetric: true };
  }
  return { purpose: dep.purpose };
}

export function classifyDiscoveryRsaFindings(
  discovery: DiscoveryReport,
): ClassifiedRsaFinding[] {
  return discovery.dependencies
    .filter((d) => /RSA/i.test(d.algorithm))
    .map((dep) => {
      const assessment: RsaUsageAssessment = classifyRsaUsage(hintForDep(dep));
      return {
        dependencyId: dep.id,
        algorithm: dep.algorithm,
        purpose: dep.purpose,
        path: dep.sourcePath,
        classification: assessment.classification,
        canMigrateWithMlKemAlone: false as const,
        guidance: assessment.guidance,
      };
    });
}

export function buildHistoricalRsaPlaybook(
  discovery: DiscoveryReport,
): HistoricalRsaPlaybook {
  return {
    title: "Break glass while keys still work",
    honesty: HISTORICAL_HONESTY,
    checklist: [...BREAK_GLASS_CHECKLIST],
    classifiedFindings: classifyDiscoveryRsaFindings(discovery),
    recoveryNotes: [
      "Use createMigrationCheckpoint / restoreFromCheckpoint — retain legacy RSA blobs until round-trip validation passes.",
      "Authorize mutate paths with --authorize YES; dry-run first.",
      "Signatures and certificates follow dual-sign / PKI paths — not ML-KEM envelope rewrap.",
      "Direct RSA data: authorized decrypt-once + re-encrypt under hybrid/PQ AEAD; keep the original ciphertext.",
    ],
  };
}
