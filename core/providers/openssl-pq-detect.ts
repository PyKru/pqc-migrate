import { spawnSync } from "node:child_process";

export function runOpenSslCli(args: string[]): { ok: boolean; out: string } {
  const res = spawnSync("openssl", args, { encoding: "utf8" });
  return {
    ok: res.status === 0,
    out: `${res.stdout || ""}${res.stderr || ""}`.trim(),
  };
}

export interface OpenSslPqModuleDetection {
  present: boolean;
  providerName: string | null;
  modulePath: string | null;
  notes: string[];
}

/** Detect oqsprovider / env-configured OpenSSL PQ modules without claiming execution. */
export function detectOpenSslPqModule(
  providerNames?: string[],
): OpenSslPqModuleDetection {
  const notes: string[] = [];
  const envPath =
    process.env.PQC_OPENSSL_PROVIDER_MODULE ||
    process.env.OPENSSL_MODULES ||
    null;
  let names = providerNames;
  if (!names) {
    const providers = runOpenSslCli(["list", "-providers"]);
    names =
      providers.out
        .split("\n")
        .map((l) => l.trim())
        .filter((l) => l.startsWith("name:"))
        .map((l) => l.replace(/^name:\s*/, "")) || [];
  }
  const match =
    names.find((n) => /oqs|openquantum|pqprovider|pq-provider/i.test(n)) ??
    null;
  if (match) {
    notes.push(`Provider list includes PQ-capable name: ${match}`);
    return {
      present: true,
      providerName: match,
      modulePath: envPath,
      notes,
    };
  }
  if (envPath) {
    notes.push(
      `External module path hinted (${envPath}) but openssl list -providers did not name an OQS/PQ provider — cell remains skipped until detectable.`,
    );
  } else {
    notes.push(
      "No OQS/OpenSSL PQ provider detected — optional noble↔OpenSSL-PQ interop cell soft-skips.",
    );
  }
  return {
    present: false,
    providerName: null,
    modulePath: envPath,
    notes,
  };
}
