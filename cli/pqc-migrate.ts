#!/usr/bin/env node
/**
 * pqc-migrate — enterprise CLI for post-quantum migration operations.
 * Destructive / mutating commands require --authorize YES.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { assessDiscovery } from "../migration/assessment";
import { discoverCryptoEstate } from "../migration/discovery";
import {
  migrateLegacyBlob,
  sealLegacyRsaDemo,
  simulateNewWrite,
} from "../migration/execution";
import { roundTripProof } from "../migration/validation";
import { createHybridKeyring, utf8Encode } from "../core/crypto";
import { MIGRATION_PHASES, type MigrationPhase } from "../core/policy-engine";
import { ALGORITHM_REGISTRY } from "../core/algorithm-registry";
import { listProviders } from "../core/providers";

type Format = "json" | "text";

function argValue(args: string[], name: string): string | undefined {
  const idx = args.indexOf(name);
  if (idx === -1) return undefined;
  return args[idx + 1];
}

function hasFlag(args: string[], name: string): boolean {
  return args.includes(name);
}

function print(data: unknown, format: Format) {
  if (format === "json") {
    console.log(JSON.stringify(data, null, 2));
  } else if (typeof data === "string") {
    console.log(data);
  } else {
    console.log(JSON.stringify(data, null, 2));
  }
}

function usage() {
  return `pqc-migrate — Post-Quantum Migration Framework CLI

Commands:
  discover --path <dir>
  inventory --path <dir>
  assess --path <dir>
  report --path <dir>
  compatibility
  algorithms
  providers
  migration simulate [--message <text>] [--phase <phase>]
  migration execute --message <text> --authorize YES [--phase <phase>]
  migration proof [--phase <phase>]

Global:
  --format json|text
  --authorize YES   required for mutating execute paths

Phases: ${MIGRATION_PHASES.join(", ")}
`;
}

async function main() {
  const args = process.argv.slice(2);
  const format = (argValue(args, "--format") as Format) || "text";
  const cmd = args[0];
  const sub = args[1];

  if (!cmd || cmd === "help" || cmd === "--help") {
    console.log(usage());
    return;
  }

  if (cmd === "algorithms") {
    print(ALGORITHM_REGISTRY, format);
    return;
  }

  if (cmd === "providers") {
    print(
      listProviders().map((p) => ({ id: p.id, label: p.label })),
      format,
    );
    return;
  }

  if (cmd === "compatibility") {
    const { buildCompatibilityReport } = await import("../core/compatibility");
    print(
      MIGRATION_PHASES.map((phase) => buildCompatibilityReport(phase)),
      format,
    );
    return;
  }

  if (cmd === "discover" || cmd === "inventory" || cmd === "assess" || cmd === "report") {
    const root = argValue(args, "--path") || "./examples/sample-estate";
    const discovery = await discoverCryptoEstate(root);
    if (cmd === "discover" || cmd === "inventory") {
      print(discovery, format);
      return;
    }
    const assessment = assessDiscovery(discovery);
    if (cmd === "assess") {
      print(assessment, format);
      return;
    }
    print({ discovery, assessment }, format);
    return;
  }

  if (cmd === "migration") {
    const phase = (argValue(args, "--phase") as MigrationPhase) || "hybrid-dual";
    const message = argValue(args, "--message") || "pilot record";
    const authorize = argValue(args, "--authorize") === "YES";

    if (sub === "simulate") {
      const result = simulateNewWrite(message, phase);
      print(
        {
          dryRun: true,
          ok: result.ok,
          phase,
          recovered: result.recovered,
          envelopeMode: result.envelope.mode,
          hasRsa: Boolean(result.envelope.rsaWrappedDek),
          hasPq: Boolean(result.envelope.pqCiphertext),
          keyringId: result.keyring.id,
        },
        format,
      );
      return;
    }

    if (sub === "proof") {
      const keyring = createHybridKeyring();
      print(roundTripProof(keyring, phase, message), format);
      return;
    }

    if (sub === "execute") {
      if (!authorize) {
        console.error("Refusing execute without --authorize YES (non-destructive still requires explicit approval).");
        process.exitCode = 2;
        return;
      }
      const keyring = createHybridKeyring();
      const legacy = sealLegacyRsaDemo(utf8Encode(message), keyring);
      const result = migrateLegacyBlob({
        legacy,
        keyring,
        targetPhase: phase === "rsa-legacy" ? "hybrid-dual" : phase,
        authorize: true,
        dryRun: false,
        actor: "cli",
      });
      print(
        {
          job: result.job,
          recovered: result.plaintext,
          // Never print private keys
          keyringId: keyring.id,
        },
        format,
      );
      return;
    }

    if (sub === "status") {
      print(
        {
          note: "Use the dashboard /api/status for live session state; CLI is stateless by default.",
        },
        format,
      );
      return;
    }
  }

  console.error(usage());
  process.exitCode = 1;
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
