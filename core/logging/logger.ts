export type LogLevel = "debug" | "info" | "warn" | "error";

export interface LogRecord {
  level: LogLevel;
  msg: string;
  at: string;
  context?: Record<string, string | number | boolean | undefined>;
}

let minLevel: LogLevel = "info";
let quiet = false;

const ORDER: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

export function configureLogger(options: {
  level?: LogLevel;
  quiet?: boolean;
}) {
  if (options.level) minLevel = options.level;
  if (options.quiet !== undefined) quiet = options.quiet;
}

export function log(
  level: LogLevel,
  msg: string,
  context?: LogRecord["context"],
) {
  if (quiet && level !== "error") return;
  if (ORDER[level] < ORDER[minLevel]) return;
  const record: LogRecord = {
    level,
    msg,
    at: new Date().toISOString(),
    context,
  };
  const line = JSON.stringify(record);
  if (level === "error") console.error(line);
  else console.error(line); // structured logs on stderr; stdout reserved for CLI payloads
}
