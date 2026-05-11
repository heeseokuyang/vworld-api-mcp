import { parseVworldError, VworldApiError } from "./error-handler.js";
import { RateLimiter } from "./rate-limiter.js";

export interface VworldClientOptions {
  apiKey: string;
  domain: string;
  dailyLimit?: number;
}

export class VworldClient {
  private limiter: RateLimiter;
  private apiKey: string;
  private domain: string;

  constructor(opts: VworldClientOptions) {
    this.apiKey = opts.apiKey;
    this.domain = opts.domain;
    this.limiter = new RateLimiter({ dailyLimit: opts.dailyLimit ?? 30000 });
  }

  buildPublicUrl(base: string, params: Record<string, string | number | undefined>): string {
    const url = new URL(base);
    url.searchParams.set("key", this.apiKey);
    url.searchParams.set("domain", this.domain);
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== "") {
        url.searchParams.set(k, String(v));
      }
    }
    return url.toString();
  }

  private buildUrl(base: string, params: Record<string, string | number | undefined>): string {
    const url = new URL(base);
    url.searchParams.set("key", this.apiKey);
    url.searchParams.set("domain", this.domain);
    url.searchParams.set("format", "json");
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== "") {
        url.searchParams.set(k, String(v));
      }
    }
    return url.toString();
  }

  private redact(s: string): string {
    return s.replaceAll(this.apiKey, "***");
  }

  async requestJson<T = unknown>(base: string, params: Record<string, string | number | undefined>): Promise<T> {
    if (!this.limiter.canCall()) {
      throw new Error(`Rate limit exceeded: ${JSON.stringify(this.limiter.usage())}`);
    }

    const url = this.buildUrl(base, params);
    let res: Response;
    try {
      res = await fetch(url);
    } catch (e) {
      throw new Error(this.redact(`v-world fetch failed: ${(e as Error).message}`));
    }

    this.limiter.record();
    const text = await res.text();
    let body: unknown;
    try {
      body = JSON.parse(text);
    } catch {
      throw new Error(`v-world response parse failed (status=${res.status}): ${text.slice(0, 200)}`);
    }

    const apiError = parseVworldError(body);
    if (apiError) {
      throw apiError;
    }
    return body as T;
  }

  async requestText(base: string, params: Record<string, string | number | undefined>): Promise<{ status: number; body: string }> {
    if (!this.limiter.canCall()) {
      throw new Error(`Rate limit exceeded: ${JSON.stringify(this.limiter.usage())}`);
    }
    const url = this.buildUrl(base, params);
    const res = await fetch(url);
    this.limiter.record();
    return { status: res.status, body: await res.text() };
  }

  usage() {
    return this.limiter.usage();
  }
}

export { VworldApiError };
