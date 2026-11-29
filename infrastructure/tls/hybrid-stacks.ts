export type HybridSupport =
  | "supported"
  | "experimental"
  | "unsupported"
  | "unknown";

export interface TlsStackProfile {
  id: string;
  product: string;
  minVersionHint: string;
  hybridKex: HybridSupport;
  notes: string[];
  references: string[];
}

/** Conservative matrix — operators must validate against their exact builds. */
export const TLS_STACK_MATRIX: TlsStackProfile[] = [
  {
    id: "openssl-3.2+",
    product: "OpenSSL",
    minVersionHint: "3.2+",
    hybridKex: "experimental",
    notes: [
      "Provider-based PQC experiments exist; production hybrid KEX depends on build/providers.",
    ],
    references: ["https://openssl.org/"],
  },
  {
    id: "nginx-mainline",
    product: "nginx",
    minVersionHint: "mainline with OpenSSL provider",
    hybridKex: "unknown",
    notes: [
      "Typically inherits OpenSSL capabilities; do not assume hybrid KEX without testing.",
    ],
    references: ["https://nginx.org/"],
  },
  {
    id: "haproxy-2.8+",
    product: "HAProxy",
    minVersionHint: "2.8+",
    hybridKex: "unknown",
    notes: ["Confirm linked TLS library and cipher/KEX availability in your build."],
    references: ["https://www.haproxy.org/"],
  },
  {
    id: "boringssl",
    product: "BoringSSL",
    minVersionHint: "recent",
    hybridKex: "experimental",
    notes: ["Google has published hybrid experiments; verify the exact revision you ship."],
    references: ["https://boringssl.googlesource.com/boringssl/"],
  },
  {
    id: "go-crypto-tls",
    product: "Go crypto/tls",
    minVersionHint: "1.21+",
    hybridKex: "unsupported",
    notes: [
      "Standard library does not provide a general ML-KEM hybrid KEX switch for operators yet.",
    ],
    references: ["https://pkg.go.dev/crypto/tls"],
  },
  {
    id: "jdk-tls",
    product: "Java JSSE",
    minVersionHint: "17+",
    hybridKex: "unsupported",
    notes: ["PQ TLS depends on provider plugins / future JSSE updates — assess per distribution."],
    references: ["https://openjdk.org/"],
  },
];

export interface TlsHybridAssessment {
  createdAt: string;
  findingsLinked: number;
  stackProfiles: TlsStackProfile[];
  recommendations: string[];
  disclaimer: string;
}

export function assessHybridTlsStacks(findingCount = 0): TlsHybridAssessment {
  return {
    createdAt: new Date().toISOString(),
    findingsLinked: findingCount,
    stackProfiles: TLS_STACK_MATRIX,
    recommendations: [
      "Prefer standardized hybrid key exchange only where the terminating stack documents support.",
      "Pilot hybrid KEX in a canary listener before estate-wide enablement.",
      "Do not invent custom TLS negotiation or modify handshake messages outside specs.",
      `${findingCount} local TLS configuration finding(s) should be mapped to exact binary versions.`,
    ],
    disclaimer:
      "Support labels are conservative guidance, not a certification of your deployed binaries.",
  };
}

export function lookupStack(product: string): TlsStackProfile | undefined {
  const q = product.toLowerCase();
  return TLS_STACK_MATRIX.find(
    (s) => s.product.toLowerCase() === q || s.id.includes(q),
  );
}
