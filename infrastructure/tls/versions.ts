import type { TlsFinding } from "./assess";

export interface TlsVersionAssessment {
  tls12: "present" | "absent" | "unknown";
  tls13: "present" | "absent" | "unknown";
  advice: string[];
}

export function assessTlsVersions(finding: TlsFinding): TlsVersionAssessment {
  const protocols = finding.protocols.map((p) => p.toUpperCase());
  const tls12 = protocols.some((p) => p.includes("1.2"))
    ? "present"
    : protocols.length
      ? "absent"
      : "unknown";
  const tls13 = protocols.some((p) => p.includes("1.3"))
    ? "present"
    : protocols.length
      ? "absent"
      : "unknown";
  const advice: string[] = [];
  if (tls12 === "present") {
    advice.push("TLS 1.2 detected — plan classical continuity; hybrid KEX may be limited.");
  }
  if (tls13 === "present") {
    advice.push(
      "TLS 1.3 detected — prefer stacks with documented hybrid KEX before enabling PQ.",
    );
  }
  if (tls12 === "absent" && tls13 === "absent") {
    advice.push("No explicit TLS 1.2/1.3 markers — confirm runtime configuration separately.");
  }
  if (finding.classicalOnlyTermination) {
    advice.push("Classical-only termination likely — do not force unsupported hybrid KEX.");
  }
  return { tls12, tls13, advice };
}

export function summarizeTlsVersions(findings: TlsFinding[]) {
  return findings.map((f) => ({
    sourcePath: f.sourcePath,
    ...assessTlsVersions(f),
  }));
}
