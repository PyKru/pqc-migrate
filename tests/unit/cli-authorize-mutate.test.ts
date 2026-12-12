/**
 * CRI-AUTHZ-MUTATE-EDGE-DENSITY-01 — CLI exact-token helper unit.
 */
import { describe, expect, it } from "vitest";
import { AUTHORIZE_MUTATE_TOKEN } from "../../core/policy-engine";
import { cliMutateAuthz } from "../../cli/authorize-mutate";

describe("cliMutateAuthz exact-token parity", () => {
  it("passes authorizeToken YES only for exact --authorize YES", () => {
    const yes = cliMutateAuthz(["--authorize", "YES"]);
    expect(yes.authorized).toBe(true);
    expect(yes.authorizeToken).toBe(AUTHORIZE_MUTATE_TOKEN);
  });

  it("refuses soft / fuzzy authorize argv values", () => {
    for (const soft of ["yes", "Yes", "true", "1", " YES "]) {
      const d = cliMutateAuthz(["--authorize", soft]);
      expect(d.authorized).toBe(false);
      expect(d.authorizeToken).toBeUndefined();
    }
  });

  it("defaults unauthorized when flag absent", () => {
    const d = cliMutateAuthz([]);
    expect(d.authorized).toBe(false);
    expect(d.authorizeToken).toBeUndefined();
  });
});
