import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Documentation — PQC Migrate",
  description:
    "Install, discover, assess, and migrate to NIST ML-KEM / ML-DSA. Local-first documentation for PQC Migrate.",
};

const sections = [
  {
    title: "Getting started",
    links: [
      { path: "docs/getting-started/install.md", label: "Clean install + verify matrix" },
      { path: "docs/getting-started/api-reference.md", label: "API reference" },
      { path: "docs/media/README.md", label: "Demo visuals & walkthrough" },
    ],
  },
  {
    title: "Design",
    links: [
      { path: "docs/design/architecture.md", label: "Architecture" },
      { path: "docs/design/threat-model.md", label: "Threat model" },
      { path: "docs/design/roadmap.md", label: "Roadmap" },
      { path: "CONTRACTS.md", label: "Normative contracts" },
    ],
  },
  {
    title: "Pilot & security",
    links: [
      { path: "docs/pilot/pilot-readiness.md", label: "Pilot readiness" },
      { path: "docs/pilot/progress-enterprise-readiness.md", label: "Enterprise progress" },
      { path: "docs/pilot/enterprise-pilot-acceptance.md", label: "Pilot acceptance" },
      { path: "docs/security/certification-readiness.md", label: "Certification readiness" },
      { path: "LIMITATIONS.md", label: "Limitations (gate-locked)" },
    ],
  },
] as const;

export default function DocsLandingPage() {
  return (
    <main className="relative min-h-full overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(1200px 600px at 10% -10%, color-mix(in oklab, var(--teal) 28%, transparent), transparent 55%), radial-gradient(900px 500px at 90% 0%, color-mix(in oklab, var(--citrus) 18%, transparent), transparent 50%), linear-gradient(165deg, var(--foam), var(--mist) 45%, #d7ebe4)",
        }}
      />

      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 pt-8">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[var(--teal-deep)] text-xs font-semibold tracking-tight text-[#ecfdf8]">
            PQC
          </div>
          <div>
            <p className="font-[family-name:var(--font-display)] text-xl tracking-tight text-[var(--ink)]">
              PQC Migrate
            </p>
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--slate-soft)]">
              Documentation
            </p>
          </div>
        </Link>
        <Link
          href="/"
          className="rounded-md border border-[color-mix(in_oklab,var(--teal)_30%,white)] bg-white/70 px-3 py-1.5 text-sm text-[var(--teal-deep)] backdrop-blur transition hover:bg-white"
        >
          Open dashboard
        </Link>
      </header>

      <section className="mx-auto flex min-h-[70vh] w-full max-w-5xl flex-col justify-center gap-8 px-6 pb-16 pt-16">
        <p className="font-[family-name:var(--font-display)] text-5xl leading-[1.05] tracking-tight text-[var(--ink)] md:text-7xl">
          PQC Migrate
        </p>
        <p className="max-w-2xl text-lg text-[var(--slate-soft)] md:text-xl">
          Local-first infrastructure visibility and migration planning for a
          safe transition toward NIST ML-KEM / ML-DSA. Not an RSA drop-in
          replacement, and not a claim that RSA-2048 is obsolete today —
          without false FIPS claims.
        </p>
        <div className="flex flex-wrap gap-3">
          <a
            href="#quick-start"
            className="rounded-md bg-[var(--teal-deep)] px-4 py-2.5 text-sm font-medium text-[#ecfdf8] transition hover:opacity-90"
          >
            Quick Start
          </a>
          <a
            href="#demo"
            className="rounded-md border border-[color-mix(in_oklab,var(--teal)_35%,white)] bg-white/60 px-4 py-2.5 text-sm font-medium text-[var(--teal-deep)] backdrop-blur transition hover:bg-white"
          >
            Watch demo
          </a>
        </div>
        <p className="text-sm text-[var(--slate-soft)]">
          SoftHSM ≠ physical HSM · mock cloud ≠ live KMS · KATs ≠ FIPS validation
        </p>
      </section>

      <section id="quick-start" className="mx-auto w-full max-w-5xl scroll-mt-24 px-6 pb-16">
        <h2 className="font-[family-name:var(--font-display)] text-3xl tracking-tight text-[var(--ink)]">
          Quick Start
        </h2>
        <p className="mt-2 max-w-2xl text-[var(--slate-soft)]">
          From a clean machine — lockfile install, then discover and assess the sample estate.
        </p>
        <pre className="mt-6 overflow-x-auto rounded-lg bg-[var(--ink)] p-5 text-sm leading-relaxed text-[#d1fae5]">
{`npm ci
npm run pqc -- discover --path ./examples/sample-estate
npm run pqc -- assess --path ./examples/sample-estate
npm run pqc -- report --path ./examples/sample-estate --format html --out /tmp/pqc-report.html
npm run dev -- --port 3457`}
        </pre>
        <p className="mt-3 text-sm text-[var(--slate-soft)]">
          Full verify matrix:{" "}
          <code className="rounded bg-white/70 px-1.5 py-0.5 text-[var(--ink)]">
            docs/getting-started/install.md
          </code>
          . Docs index:{" "}
          <code className="rounded bg-white/70 px-1.5 py-0.5 text-[var(--ink)]">
            docs/README.md
          </code>
          .
        </p>
      </section>

      <section id="demo" className="mx-auto w-full max-w-5xl scroll-mt-24 px-6 pb-16">
        <h2 className="font-[family-name:var(--font-display)] text-3xl tracking-tight text-[var(--ink)]">
          Demonstration
        </h2>
        <p className="mt-2 max-w-2xl text-[var(--slate-soft)]">
          Discover → assess → hybrid coexist → migrate with rollback → validate.
        </p>
        <video
          className="mt-6 w-full overflow-hidden rounded-lg border border-[color-mix(in_oklab,var(--teal)_25%,white)] bg-[var(--ink)] shadow-sm"
          controls
          playsInline
          preload="metadata"
          poster="/og.jpg"
        >
          <source src="/design-partner-demo.mp4" type="video/mp4" />
          <source src="/demo-workflow.mp4" type="video/mp4" />
        </video>
        <p className="mt-3 text-sm text-[var(--slate-soft)]">
          ~3–4 min narrated synthetic walkthrough (
          <code className="rounded bg-white/70 px-1.5 py-0.5 text-[var(--ink)]">
            docs/media/design-partner-demo.mp4
          </code>
          ). Assets under{" "}
          <code className="rounded bg-white/70 px-1.5 py-0.5 text-[var(--ink)]">
            docs/media/
          </code>
          .
        </p>
      </section>

      <section className="mx-auto w-full max-w-5xl px-6 pb-24">
        <h2 className="font-[family-name:var(--font-display)] text-3xl tracking-tight text-[var(--ink)]">
          Documentation map
        </h2>
        <p className="mt-2 max-w-2xl text-[var(--slate-soft)]">
          Authoritative docs ship in-repo. Paths below match the tree on{" "}
          <code className="rounded bg-white/70 px-1.5 py-0.5 text-[var(--ink)]">main</code>.
        </p>
        <div className="mt-8 grid gap-10 md:grid-cols-3">
          {sections.map((section) => (
            <div key={section.title}>
              <h3 className="font-[family-name:var(--font-display)] text-lg text-[var(--ink)]">
                {section.title}
              </h3>
              <ul className="mt-4 space-y-4">
                {section.links.map((link) => (
                  <li key={link.path}>
                    <p className="text-sm font-medium text-[var(--teal-deep)]">{link.label}</p>
                    <p className="font-mono text-xs text-[var(--slate-soft)]">{link.path}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
