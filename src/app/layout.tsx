import type { Metadata } from "next";
import { IBM_Plex_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

const display = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
});

const mono = IBM_Plex_Mono({
  variable: "--font-geist-mono",
  weight: ["400", "500"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "PQC Migrate — Quantum-ready migration without breaking your estate",
    template: "%s · PQC Migrate",
  },
  description:
    "Local-first post-quantum discovery, assessment, and hybrid→pure-PQ migration with NIST ML-KEM / ML-DSA. SoftHSM fixture included — not a FIPS product claim.",
  metadataBase: new URL("http://localhost:3457"),
  openGraph: {
    title: "PQC Migrate",
    description:
      "Quantum-ready migration without breaking your estate. Discover → assess → hybrid → migrate → validate.",
    images: [{ url: "/og.jpg", width: 1200, height: 675, alt: "PQC Migrate social preview" }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "PQC Migrate",
    description:
      "Local-first post-quantum migration toolkit — NIST ML-KEM / ML-DSA.",
    images: ["/og.jpg"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col text-[var(--ink)]">
        {children}
      </body>
    </html>
  );
}
