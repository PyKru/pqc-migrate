/**
 * Provider-neutral research source adapter contract.
 */

import type {
  ResearchPublicationType,
  ResearchSourceType,
  SourceAuthenticity,
} from "../types";

export interface RawResearchDocument {
  documentId: string;
  sourceId: string;
  sourceType: ResearchSourceType;
  publicationType: ResearchPublicationType;
  title: string;
  organizationOrAuthor: string;
  urlOrPath: string;
  publicationDate?: string;
  lastUpdated?: string;
  documentVersion?: string;
  content: string;
  contentSha256: string;
  retrievedAt: string;
  authenticity: SourceAuthenticity;
  parserVersion: string;
  isSecondaryReporting: boolean;
  supersedes?: string[];
  supersededBy?: string[];
  /** Structured claim payload when source provides JSON findings. */
  structuredClaims?: unknown;
}

export interface ResearchSourceResult {
  documents: RawResearchDocument[];
  nextCursor?: string;
  failures: Array<{ code: string; message: string; retriable: boolean }>;
}

export interface ResearchSourceAdapter {
  id: string;
  sourceType: ResearchSourceType;
  fetchUpdates(cursor?: string): Promise<ResearchSourceResult>;
}

export const PARSER_VERSION = "intel-parser-1.0.0";
export const MAX_DOCUMENT_BYTES = 2_000_000;
export const DEFAULT_TIMEOUT_MS = 10_000;
