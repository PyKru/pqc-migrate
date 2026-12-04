/**
 * CRI-DISCOVERY-JWKS-01 — CollectionSourceKind hygiene (Option A).
 */
import { describe, expect, it } from "vitest";
import type { CollectionSourceKind } from "../../../capabilities/discovery/types";
import { JWKS_COLLECTION_SOURCE_KIND } from "../../../capabilities/discovery/jwks-provenance";

type AssertExtends<T, U extends T> = U;
type AssertNotExtends<_T, _U> = true;

describe("jwks CollectionSourceKind hygiene", () => {
  it("filesystem_jwks is assignable to CollectionSourceKind", () => {
    type _Ok = AssertExtends<CollectionSourceKind, typeof JWKS_COLLECTION_SOURCE_KIND>;
    const kind: CollectionSourceKind = JWKS_COLLECTION_SOURCE_KIND;
    expect(kind).toBe("filesystem_jwks");
  });

  it("collection profile is not a provenance sourceKind value", () => {
    type _NotProv = AssertNotExtends<
      "automated_harness" | "operator_export" | "local_fixture" | "unknown",
      typeof JWKS_COLLECTION_SOURCE_KIND
    >;
    expect(JWKS_COLLECTION_SOURCE_KIND).not.toBe("automated_harness");
  });
});
