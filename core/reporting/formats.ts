/**
 * Report exporters for Discovery & Assessment (Foundation Release).
 * Formats: JSON (via JSON.stringify), YAML, HTML, CSV.
 */

export function toYaml(value: unknown, indent = 0): string {
  const pad = "  ".repeat(indent);
  if (value === null || value === undefined) return `${pad}null`;
  if (typeof value === "string") {
    if (/[:#\n"'{}[\],&*?|<>=!%@`]/.test(value) || value === "") {
      return `${pad}"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
    }
    return `${pad}${value}`;
  }
  if (typeof value === "number" || typeof value === "boolean") {
    return `${pad}${String(value)}`;
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return `${pad}[]`;
    return value
      .map((item) => {
        if (item !== null && typeof item === "object") {
          const body = toYaml(item, indent + 1);
          return `${pad}-\n${body}`;
        }
        return `${pad}- ${toYaml(item, 0).trim()}`;
      })
      .join("\n");
  }
  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>);
    if (entries.length === 0) return `${pad}{}`;
    return entries
      .map(([k, v]) => {
        if (v !== null && typeof v === "object") {
          return `${pad}${k}:\n${toYaml(v, indent + 1)}`;
        }
        return `${pad}${k}: ${toYaml(v, 0).trim()}`;
      })
      .join("\n");
  }
  return `${pad}${String(value)}`;
}

function csvEscape(cell: string): string {
  if (/[",\n]/.test(cell)) return `"${cell.replace(/"/g, '""')}"`;
  return cell;
}

export function assetsToCsv(
  rows: Array<Record<string, string | number | undefined>>,
): string {
  if (rows.length === 0) return "id,algorithm,purpose,score,path\n";
  const headers = Object.keys(rows[0]!);
  const lines = [headers.join(",")];
  for (const row of rows) {
    lines.push(headers.map((h) => csvEscape(String(row[h] ?? ""))).join(","));
  }
  return lines.join("\n") + "\n";
}

export function toHtmlReport(options: {
  title: string;
  subtitle?: string;
  sections: Array<{ heading: string; html: string }>;
}): string {
  const body = options.sections
    .map(
      (s) =>
        `<section><h2>${escapeHtml(s.heading)}</h2>${s.html}</section>`,
    )
    .join("\n");
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<title>${escapeHtml(options.title)}</title>
<style>
  :root { color-scheme: light; }
  body { font-family: "Source Sans 3", "Segoe UI", sans-serif; margin: 0; background: #f3f1ec; color: #1a1a1a; }
  header { background: linear-gradient(135deg, #0f3d2e, #1a5c45); color: #f5f7f4; padding: 2rem 1.5rem; }
  header p { opacity: 0.9; max-width: 52rem; }
  main { max-width: 56rem; margin: 0 auto; padding: 1.5rem; }
  section { background: #fff; border: 1px solid #d9d4c8; padding: 1.25rem 1.5rem; margin-bottom: 1rem; }
  h1 { margin: 0 0 0.5rem; font-size: 1.75rem; }
  h2 { margin-top: 0; font-size: 1.15rem; color: #0f3d2e; }
  table { width: 100%; border-collapse: collapse; font-size: 0.92rem; }
  th, td { text-align: left; padding: 0.45rem 0.5rem; border-bottom: 1px solid #e8e4da; vertical-align: top; }
  th { color: #445; font-weight: 600; }
  .meta { font-size: 0.85rem; color: #555; }
  .pill { display: inline-block; background: #e7f2ec; color: #0f3d2e; padding: 0.15rem 0.55rem; font-size: 0.8rem; }
  footer { text-align: center; color: #666; font-size: 0.8rem; padding: 2rem; }
</style>
</head>
<body>
<header>
  <h1>${escapeHtml(options.title)}</h1>
  ${options.subtitle ? `<p>${escapeHtml(options.subtitle)}</p>` : ""}
</header>
<main>
${body}
</main>
<footer>PQC Migrate — discovery &amp; assessment report. Maturity levels are not NIST certification.</footer>
</body>
</html>`;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function tableHtml(
  headers: string[],
  rows: string[][],
): string {
  const head = headers.map((h) => `<th>${escapeHtml(h)}</th>`).join("");
  const body = rows
    .map(
      (r) =>
        `<tr>${r.map((c) => `<td>${escapeHtml(c)}</td>`).join("")}</tr>`,
    )
    .join("");
  return `<table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
}
