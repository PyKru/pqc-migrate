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
  title: "PQC Migrate — Quantum's coming. Your RSA stack isn't ready.",
  description:
    "Find quantum risk in your estate, flip to hybrid NIST crypto, and migrate without breaking apps. Local SoftHSM demo included.",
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
