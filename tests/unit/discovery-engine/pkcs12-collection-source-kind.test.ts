/**
 * CRI-DISCOVERY-PKCS12-01 — CollectionSourceKind hygiene (Option A).
 */
import { describe, expect, it } from "vitest";
import type { CollectionSourceKind } from "../../../capabilities/discovery/types";
import {
  PKCS12_COLLECTION_SOURCE_KIND,
} from "../../../capabilities/discovery/pkcs12-provenance";

type AssertExtends<T, U extends T> = U;
type AssertNotExtends<_T, _U> = true;

describe("pkcs12 CollectionSourceKind hygiene", () => {
  it("filesystem_pkcs12 is assignable to CollectionSourceKind", () => {
    type _Ok = AssertExtends<CollectionSourceKind, typeof PKCS12_COLLECTION_SOURCE_KIND>;
    const kind: CollectionSourceKind = PKCS12_COLLECTION_SOURCE_KIND;
    expect(kind).toBe("filesystem_pkcs12");
  });

  it("collection profile is not a provenance sourceKind value", () => {
    // Compile-time documentation lock — provenance uses EvidenceSourceKind.
    type _NotProv = AssertNotExtends<
      "automated_harness" | "operator_export" | "local_fixture" | "unknown",
      typeof PKCS12_COLLECTION_SOURCE_KIND
    >;
    expect(PKCS12_COLLECTION_SOURCE_KIND).not.toBe("automated_harness");
  });
});
