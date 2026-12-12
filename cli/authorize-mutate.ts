/**
 * CRI-AUTHZ-MUTATE-EDGE-DENSITY-01 — CLI exact-token mutate parity helper.
 *
 * When `--authorize YES` is present, leaf mutate APIs receive both
 * `authorize: true` and `authorizeToken: AUTHORIZE_MUTATE_TOKEN` so CLI and
 * programmatic Decision doctrine stay aligned. Soft argv values never
 * authorize (`=== "YES"` only). Authorized never implies production cutover.
 */
import { AUTHORIZE_MUTATE_TOKEN } from "../core/policy-engine";

function argValue(args: string[], name: string): string | undefined {
  const idx = args.indexOf(name);
  if (idx === -1) return undefined;
  return args[idx + 1];
}

export function cliMutateAuthz(args: string[]): {
  authorized: boolean;
  authorizeToken?: typeof AUTHORIZE_MUTATE_TOKEN;
} {
  const authorized = argValue(args, "--authorize") === "YES";
  return authorized
    ? { authorized: true, authorizeToken: AUTHORIZE_MUTATE_TOKEN }
    : { authorized: false };
}
