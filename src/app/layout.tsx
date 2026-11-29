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
  title: "PQC Migrate — Post-Quantum Migration Framework",
  description:
    "Protect existing RSA infrastructure, adopt NIST ML-KEM/ML-DSA, and migrate gradually without breaking certificates, APIs, or integrations.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[oklch(0.985_0.01_200)] text-slate-900">
        {children}
      </body>
    </html>
  );
}
