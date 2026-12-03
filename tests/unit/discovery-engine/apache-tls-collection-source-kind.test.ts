/**
 * R5 hygiene — compile-time lock that `filesystem_apache_tls` is a
 * `CollectionSourceKind` member and remains distinct from provenance
 * `EvidenceSourceKind` (never written to `EvidenceProvenance.sourceKind`).
 *
 * Narrow typing regression only — does not reopen COLLECT-05 aggregation.
 */
import { describe, expect, it } from "vitest";
import {
  APACHE_TLS_COLLECTION_SOURCE_KIND,
} from "../../../capabilities/discovery/apache-tls-provenance";
import type { CollectionSourceKind } from "../../../capabilities/discovery/types";
import type { EvidenceSourceKind } from "../../../shared/domain/evidence";

type AssertExtends<T, U extends T> = U;
type AssertNotExtends<T, U> = U extends T ? never : true;

/** Compile-time: constant is assignable to CollectionSourceKind. */
type _ApacheTlsInCollectionUnion = AssertExtends<
  CollectionSourceKind,
  typeof APACHE_TLS_COLLECTION_SOURCE_KIND
>;

/** Compile-time: collection profile label is not a provenance sourceKind. */
type _ApacheTlsNotProvenanceSourceKind = AssertNotExtends<
  EvidenceSourceKind,
  "filesystem_apache_tls"
>;

const _compileLocks: [
  _ApacheTlsInCollectionUnion,
  _ApacheTlsNotProvenanceSourceKind,
] = [APACHE_TLS_COLLECTION_SOURCE_KIND, true];

describe("apache-tls CollectionSourceKind hygiene (R5)", () => {
  it("assigns filesystem_apache_tls to CollectionSourceKind without cast", () => {
    const kind: CollectionSourceKind = APACHE_TLS_COLLECTION_SOURCE_KIND;
    expect(kind).toBe("filesystem_apache_tls");
    expect(_compileLocks[0]).toBe("filesystem_apache_tls");
    expect(_compileLocks[1]).toBe(true);
  });

  it("keeps provenance EvidenceSourceKind free of filesystem_apache_tls", () => {
    const provenanceKinds: readonly EvidenceSourceKind[] = [
      "local_fixture",
      "operator_export",
      "automated_harness",
      "external_attestation",
      "unknown",
    ];
    expect(provenanceKinds).not.toContain("filesystem_apache_tls");
    expect(APACHE_TLS_COLLECTION_SOURCE_KIND).not.toBe(
      "automated_harness" satisfies EvidenceSourceKind,
    );
  });
});
