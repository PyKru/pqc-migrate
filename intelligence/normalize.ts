/**
 * Research finding extraction / claim normalization.
 * Ingestion ≠ validation. Secondary reporting never becomes SOURCE_VERIFIED claims alone.
 */

import type { RawResearchDocument } from "./sources/adapter";
import type {
  ApplicabilityCondition,
  AttackModel,
  CryptographicFinding,
  FindingRelationship,
  FindingType,
  ResearchFindingStatus,
  ResearchSourceReference,
  RelationshipStrength,
} from "./types";
import { KNOWLEDGE_BASE_VERSION } from "./types";
import {
  getAssumption,
  getParameterSet,
  getPrimitive,
  resolveParameterSet,
  resolvePrimitiveByName,
} from "./knowledge/registry";

const DEFAULT_ATTACK: AttackModel = {
  classicalAttacker: true,
  quantumAttacker: false,
  passive: true,
  active: false,
  offline: true,
  online: false,
  asymptotic: true,
  concrete: false,
  demonstrated: false,
  complexityNotes: [],
};

function asObject(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function toFindingType(raw: unknown): FindingType {
  const allowed: FindingType[] = [
    "mathematical-cryptanalysis",
    "practical-attack",
    "implementation-vulnerability",
    "side-channel",
    "protocol-vulnerability",
    "parameter-set-weakness",
    "standards-deprecation",
    "security-margin-reassessment",
    "key-management-weakness",
    "randomness-weakness",
    "cryptographic-misuse",
    "unknown",
  ];
  if (typeof raw === "string" && (allowed as string[]).includes(raw)) {
    return raw as FindingType;
  }
  return "unknown";
}

function toStrength(raw: unknown): RelationshipStrength {
  const allowed: RelationshipStrength[] = [
    "DIRECTLY_AFFECTS",
    "MAY_AFFECT",
    "SHARES_ASSUMPTION",
    "IMPLEMENTATION_SPECIFIC",
    "PROTOCOL_DEPENDENCY",
    "NOT_APPLICABLE",
    "UNKNOWN",
  ];
  if (typeof raw === "string" && (allowed as string[]).includes(raw)) {
    return raw as RelationshipStrength;
  }
  return "UNKNOWN";
}

function parseAttackModel(raw: unknown): AttackModel {
  const o = asObject(raw);
  return {
    classicalAttacker: o.classicalAttacker !== false,
    quantumAttacker: Boolean(o.quantumAttacker),
    passive: o.passive !== false,
    active: Boolean(o.active),
    offline: o.offline !== false,
    online: Boolean(o.online),
    asymptotic: o.asymptotic !== false,
    concrete: Boolean(o.concrete),
    demonstrated: Boolean(o.demonstrated),
    complexityNotes: Array.isArray(o.complexityNotes)
      ? o.complexityNotes.map(String)
      : [],
  };
}

function parseConditions(raw: unknown): ApplicabilityCondition[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((item, i) => {
    const o = asObject(item);
    const statusRaw = o.status;
    const status =
      statusRaw === "satisfied" || statusRaw === "unsatisfied" || statusRaw === "unknown"
        ? statusRaw
        : "unknown";
    return {
      id: typeof o.id === "string" ? o.id : `cond-${i}`,
      description: typeof o.description === "string" ? o.description : "unspecified",
      required: o.required !== false,
      status,
      evidence: typeof o.evidence === "string" ? o.evidence : undefined,
    };
  });
}

function parseRelationships(raw: unknown): FindingRelationship[] {
  if (!Array.isArray(raw)) return [];
  const out: FindingRelationship[] = [];
  for (const item of raw) {
    const o = asObject(item);
    const targetKind = o.targetKind;
    if (
      targetKind !== "assumption" &&
      targetKind !== "primitive" &&
      targetKind !== "parameter-set" &&
      targetKind !== "implementation" &&
      targetKind !== "protocol"
    ) {
      continue;
    }
    let targetId = typeof o.targetId === "string" ? o.targetId : "";
    // Resolve human names when ids are omitted
    if (!targetId && typeof o.name === "string") {
      if (targetKind === "primitive") {
        targetId = resolvePrimitiveByName(o.name)?.primitiveId ?? "";
      } else if (targetKind === "assumption") {
        const all = [
          "assump-mlwe",
          "assump-lwe",
          "assump-msis",
          "assump-sis",
          "assump-if",
          "assump-ecdlp",
          "assump-hash-preimage",
          "assump-hash-collision",
        ];
        const token = o.name.toLowerCase();
        targetId =
          all.find((id) => {
            const a = getAssumption(id);
            return a && a.name.toLowerCase().includes(token);
          }) ?? "";
      } else if (targetKind === "parameter-set" && typeof o.primitiveId === "string") {
        targetId = resolveParameterSet(o.primitiveId, o.name)?.parameterSetId ?? "";
      }
    }
    if (!targetId) continue;
    // Validate known ids when possible
    if (targetKind === "primitive" && !getPrimitive(targetId)) continue;
    if (targetKind === "assumption" && !getAssumption(targetId)) continue;
    if (targetKind === "parameter-set" && !getParameterSet(targetId)) continue;

    const inventoryProperty =
      typeof o.inventoryProperty === "string" ? o.inventoryProperty : undefined;
    const allowedProps = new Set([
      "negotiatedKeyExchange",
      "certificatePublicKeyAlgorithm",
      "certificateSignatureAlgorithm",
      "negotiatedSignatureScheme",
      "selectedKeyExchangeGroup",
      "offeredKeyExchangeGroups",
      "algorithm",
      "parameterSet",
    ]);
    out.push({
      strength: toStrength(o.strength),
      targetKind,
      targetId,
      rationale: typeof o.rationale === "string" ? o.rationale : "No rationale provided.",
      evidenceRefs: Array.isArray(o.evidenceRefs) ? o.evidenceRefs.map(String) : [],
      ...(inventoryProperty && allowedProps.has(inventoryProperty)
        ? {
            inventoryProperty: inventoryProperty as FindingRelationship["inventoryProperty"],
          }
        : {}),
    });
  }
  return out;
}

function sourceRef(doc: RawResearchDocument): ResearchSourceReference {
  return {
    sourceId: doc.sourceId,
    sourceType: doc.sourceType,
    publicationType: doc.publicationType,
    title: doc.title,
    urlOrPath: doc.urlOrPath,
    organizationOrAuthor: doc.organizationOrAuthor,
    publicationDate: doc.publicationDate,
    lastUpdated: doc.lastUpdated,
    retrievedAt: doc.retrievedAt,
    documentVersion: doc.documentVersion,
    contentSha256: doc.contentSha256,
    authenticity: doc.authenticity,
    parserVersion: doc.parserVersion,
    isSecondaryReporting: doc.isSecondaryReporting,
    supersedes: doc.supersedes,
    supersededBy: doc.supersededBy,
  };
}

function initialStatus(doc: RawResearchDocument): ResearchFindingStatus {
  if (doc.publicationType === "retraction") return "RETRACTED";
  if (doc.supersededBy && doc.supersededBy.length > 0) return "SUPERSEDED";
  if (doc.isSecondaryReporting || doc.publicationType === "news" || doc.publicationType === "commentary") {
    return "UNASSESSED";
  }
  if (doc.authenticity === "ALLOWLISTED_LOCAL" || doc.authenticity === "ALLOWLISTED_REMOTE") {
    return "SOURCE_VERIFIED";
  }
  return "UNASSESSED";
}

export interface NormalizeResult {
  findings: CryptographicFinding[];
  skipped: Array<{ documentId: string; reason: string }>;
}

/**
 * Extract normalized findings from ingested documents.
 * Secondary/news/commentary documents produce no actionable scientific claims.
 */
export function normalizeDocuments(documents: RawResearchDocument[]): NormalizeResult {
  const findings: CryptographicFinding[] = [];
  const skipped: NormalizeResult["skipped"] = [];

  for (const doc of documents) {
    if (
      doc.isSecondaryReporting ||
      doc.publicationType === "news" ||
      doc.publicationType === "commentary"
    ) {
      skipped.push({
        documentId: doc.documentId,
        reason:
          "Secondary reporting / commentary / news cannot establish a verified cryptographic claim.",
      });
      continue;
    }

    const rawClaims = doc.structuredClaims;
    const payload = asObject(
      Array.isArray(rawClaims) ? { claims: rawClaims } : rawClaims
    );
    const claimList: unknown[] = Array.isArray(rawClaims)
      ? rawClaims
      : Array.isArray(payload.claims)
        ? (payload.claims as unknown[])
        : Array.isArray(payload.findings)
          ? (payload.findings as unknown[])
          : [payload];

    let claimIndex = 0;
    for (const claimRaw of claimList) {
      const claim = asObject(claimRaw);
      // Skip empty wrapper objects that only hold metadata
      if (
        !claim.findingType &&
        !claim.relationships &&
        !claim.title &&
        !claim.id &&
        Object.keys(claim).every((k) =>
          ["documentId", "title", "publicationType", "organizationOrAuthor", "publicationDate", "lastUpdated", "documentVersion", "claims", "findings", "synthetic", "supersedes", "supersededBy", "isSecondaryReporting"].includes(k)
        )
      ) {
        continue;
      }

      const relationships = parseRelationships(claim.relationships);
      const findingType = toFindingType(claim.findingType);
      const status = initialStatus(doc);
      const synthetic =
        doc.publicationType === "synthetic" ||
        doc.sourceType === "synthetic-lab" ||
        claim.synthetic === true;

      const id =
        typeof claim.id === "string"
          ? claim.id
          : `${doc.documentId}::claim-${claimIndex}`;

      const confidenceLevel =
        status === "RETRACTED"
          ? "high"
          : status === "SOURCE_VERIFIED" && relationships.length > 0
            ? "medium"
            : "low";

      findings.push({
        id,
        title:
          typeof claim.title === "string"
            ? claim.title
            : typeof payload.title === "string"
              ? `${payload.title} (claim ${claimIndex})`
              : doc.title,
        summary:
          typeof claim.summary === "string"
            ? claim.summary
            : "No summary provided in source document.",
        sourceReferences: [sourceRef(doc)],
        publicationDate: doc.publicationDate,
        lastUpdated: doc.lastUpdated,
        findingType,
        attackModel: parseAttackModel(claim.attackModel ?? DEFAULT_ATTACK),
        securityImpact:
          typeof claim.securityImpact === "string"
            ? claim.securityImpact
            : "Impact not specified by source.",
        relationships,
        applicabilityConditions: parseConditions(claim.applicabilityConditions),
        status: relationships.length > 0 && status === "SOURCE_VERIFIED" ? "CLAIM_EXTRACTED" : status,
        confidence: {
          level: confidenceLevel,
          rationale: [
            `Source authenticity: ${doc.authenticity}`,
            `Publication type: ${doc.publicationType}`,
            `Status: ${status}`,
            relationships.length === 0
              ? "No structured relationships extracted."
              : `${relationships.length} relationship(s) extracted.`,
          ],
        },
        knowledgeBaseVersion: KNOWLEDGE_BASE_VERSION,
        synthetic,
        revisionOf: typeof claim.revisionOf === "string" ? claim.revisionOf : undefined,
        revises: Array.isArray(claim.revises) ? claim.revises.map(String) : undefined,
      });
      claimIndex += 1;
    }

    if (claimIndex === 0 && doc.publicationType !== "retraction") {
      // Retractions may only carry supersession metadata
      if (doc.publicationType === "correction" || doc.supersedes?.length) {
        findings.push({
          id: `${doc.documentId}::meta`,
          title: doc.title,
          summary: "Correction/supersession metadata without new claim body.",
          sourceReferences: [sourceRef(doc)],
          publicationDate: doc.publicationDate,
          lastUpdated: doc.lastUpdated,
          findingType: "unknown",
          attackModel: { ...DEFAULT_ATTACK },
          securityImpact: "Metadata-only correction document.",
          relationships: [],
          applicabilityConditions: [],
          status: "CLAIM_EXTRACTED",
          confidence: {
            level: "low",
            rationale: ["Correction document without claim body."],
          },
          knowledgeBaseVersion: KNOWLEDGE_BASE_VERSION,
          synthetic: doc.publicationType === "synthetic" || doc.sourceType === "synthetic-lab",
          revises: doc.supersedes,
        });
      } else {
        skipped.push({
          documentId: doc.documentId,
          reason: "No extractable claims.",
        });
      }
    }

    // Explicit retraction documents
    if (doc.publicationType === "retraction") {
      findings.push({
        id: `${doc.documentId}::retraction`,
        title: doc.title,
        summary:
          typeof asObject(doc.structuredClaims).summary === "string"
            ? String(asObject(doc.structuredClaims).summary)
            : "Retraction of prior research claim(s).",
        sourceReferences: [sourceRef(doc)],
        publicationDate: doc.publicationDate,
        lastUpdated: doc.lastUpdated,
        findingType: "unknown",
        attackModel: { ...DEFAULT_ATTACK, asymptotic: false },
        securityImpact: "Prior claims retracted; do not treat as active vulnerability.",
        relationships: parseRelationships(asObject(doc.structuredClaims).relationships),
        applicabilityConditions: [],
        status: "RETRACTED",
        confidence: {
          level: "high",
          rationale: ["Document explicitly marked as retraction."],
        },
        knowledgeBaseVersion: KNOWLEDGE_BASE_VERSION,
        synthetic: true,
        revises: doc.supersedes,
      });
    }
  }

  return { findings, skipped };
}
