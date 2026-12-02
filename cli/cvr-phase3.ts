/**
 * CVR-01 Phase 3 CLI — organizational exposure demo (lab/non-authoritative).
 */
import path from "node:path";
import { CvrDomainError } from "../cvr";
import { runSyntheticPhase3Demo } from "../cvr/exposure/demo";

function argValue(args: string[], name: string): string | undefined {
  const idx = args.indexOf(name);
  if (idx === -1) return undefined;
  return args[idx + 1];
}

function errPayload(err: unknown): Record<string, unknown> {
  if (err instanceof CvrDomainError) {
    return {
      ok: false,
      error: { code: err.code, message: err.message, details: err.details },
    };
  }
  return {
    ok: false,
    error: {
      code: "INVALID_ARGUMENT",
      message: err instanceof Error ? err.message : String(err),
    },
  };
}

/**
 * Dispatch `pqc cvr phase3 …` commands.
 */
export async function dispatchCvrPhase3Command(
  args: string[],
): Promise<Record<string, unknown>> {
  const action = args[2];
  try {
    if (action === "demo") {
      const repoRoot = path.resolve(argValue(args, "--repo") || process.cwd());
      const storeRoot = argValue(args, "--store");
      const demo = runSyntheticPhase3Demo({ repoRoot, storeRoot });
      return {
        ok: true,
        command: "cvr phase3 demo",
        demo,
        organizationalAlertAuthoritative: false,
      };
    }

    return {
      ok: false,
      error: {
        code: "INVALID_ARGUMENT",
        message: "usage: pqc cvr phase3 demo [--store <dir>] [--repo <dir>]",
      },
    };
  } catch (err) {
    return errPayload(err);
  }
}
