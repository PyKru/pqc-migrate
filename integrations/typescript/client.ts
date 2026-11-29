export interface PqcMigrateClientOptions {
  baseUrl: string;
  fetchImpl?: typeof fetch;
}

export class PqcMigrateClient {
  private readonly baseUrl: string;
  private readonly fetchImpl: typeof fetch;

  constructor(options: PqcMigrateClientOptions) {
    this.baseUrl = options.baseUrl.replace(/\/$/, "");
    this.fetchImpl = options.fetchImpl ?? fetch;
  }

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await this.fetchImpl(`${this.baseUrl}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ?? {}),
      },
    });
    const body = await res.json();
    if (!res.ok) {
      throw new Error(body.error || `HTTP ${res.status}`);
    }
    return body as T;
  }

  status() {
    return this.request<Record<string, unknown>>("/api/status");
  }

  encrypt(plaintext: string, phase?: string) {
    return this.request<{ envelope: unknown }>("/api/encrypt", {
      method: "POST",
      body: JSON.stringify({ plaintext, phase }),
    });
  }

  decrypt(envelope: unknown, prefer: "auto" | "rsa" | "pq" = "auto") {
    return this.request<{ plaintext: string }>("/api/decrypt", {
      method: "POST",
      body: JSON.stringify({ envelope, prefer }),
    });
  }

  report(path = "examples/sample-estate") {
    return this.request<Record<string, unknown>>("/api/report", {
      method: "POST",
      body: JSON.stringify({ path }),
    });
  }
}
