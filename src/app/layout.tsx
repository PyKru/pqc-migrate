import type { Metadata } from "next";
import type { ReactNode } from "react";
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
    default:
      "PQC Migrate — Infrastructure visibility and PQC migration planning",
    template: "%s · PQC Migrate",
  },
  description:
    "Local-first discovery and migration-planning for a safe transition to NIST ML-KEM / ML-DSA. Not an RSA drop-in replacement and not a claim that RSA-2048 is obsolete today. SoftHSM fixture included — not a FIPS product claim.",
  metadataBase: new URL("http://localhost:3457"),
  openGraph: {
    title: "PQC Migrate",
    description:
      "See cryptographic exposure and plan a safe PQC transition — visibility and migration planning, not overnight RSA retirement.",
    images: [{ url: "/og.jpg", width: 1200, height: 675, alt: "PQC Migrate social preview" }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "PQC Migrate",
    description:
      "Infrastructure visibility and migration planning toward NIST PQC — local-first.",
    images: ["/og.jpg"],
  },
};

/** Plain ReactNode props — avoids depending on generated `.next/types` LayoutProps for bare `tsc --noEmit`. */
export default function RootLayout({ children }: { children: ReactNode }) {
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
